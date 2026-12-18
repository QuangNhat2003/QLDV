import { Router } from 'express';
import { requireAuth, allowRoles } from '../middleware/auth.js';
import { pool } from '../config/db.js';
import { z } from 'zod';
import { unitScope, requireUnitAssignment } from '../middleware/scope.js';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const router = Router();
const uploadDir = path.resolve(process.env.PRIVATE_UPLOAD_DIR || './private-uploads');
const adminSchema = z.object({
  activity_type: z.enum(["Chưa phân loại","Sinh hoạt Đoàn","Hoạt động phong trào","Tình nguyện","Công trình thanh niên","Phần việc thanh niên","Giáo dục chính trị","Hiến máu tình nguyện","Khác"]).optional(),
  title: z.string().trim().min(3).max(200),
  event_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  location: z.string().max(200).optional().nullable(),
  organizer: z.string().max(150).optional().nullable(),
  summary: z.string().max(5000).optional().nullable(),
  status: z.enum(['Dự kiến','Đang thực hiện','Hoàn thành','Tạm hoãn']).optional(),
  participant_count: z.coerce.number().int().min(0).max(100000).optional(),
  chi_doan_id: z.coerce.number().int().positive()
});
const unitSchema = z.object({
  status: z.enum(['Dự kiến','Đang thực hiện','Hoàn thành','Tạm hoãn']),
  summary: z.string().max(5000).optional().nullable(),
  participant_count: z.coerce.number().int().min(0).max(100000).optional(),
  location: z.string().max(200).optional().nullable(),
  organizer: z.string().max(150).optional().nullable()
});
const unitFilter = (user, alias = 'a') => user?.role === 'admin' ? '' : ` AND ${alias}.chi_doan_id = ${Number(user?.chiDoanId)||0}`;
let documentStorageColumn;
async function getDocumentStorageColumn() {
  if (documentStorageColumn) return documentStorageColumn;
  const [cols] = await pool.execute(`SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='activity_documents' AND COLUMN_NAME IN ('storage_name','stored_path')`);
  const names = cols.map(x => x.COLUMN_NAME);
  documentStorageColumn = names.includes('storage_name') ? 'storage_name' : names.includes('stored_path') ? 'stored_path' : null;
  if (!documentStorageColumn) throw new Error('Bảng activity_documents thiếu cột storage_name/stored_path.');
  return documentStorageColumn;
}
async function getActivity(id, user) {
  const [rows] = await pool.execute(`SELECT a.* FROM activities a WHERE a.id=? ${unitFilter(user)}`, [id]);
  return rows[0] || null;
}

router.get('/', requireAuth, requireUnitAssignment, async (req,res,next) => {
  try {
    const [items] = await pool.execute(`
      SELECT a.id,a.activity_type,a.title,a.event_date,a.end_date,a.location,a.organizer,a.participant_count,
        a.status,a.summary,a.chi_doan_id,c.name chi_doan_name,a.review_status,a.review_note,
        a.submitted_at,a.reviewed_at,
        (SELECT COUNT(*) FROM activity_documents d WHERE d.activity_id=a.id) document_count
      FROM activities a LEFT JOIN chi_doans c ON c.id=a.chi_doan_id
      WHERE 1=1 ${unitFilter(req.session.user)}
      ORDER BY a.event_date DESC,a.id DESC LIMIT 1000`, []);
    res.json({items});
  } catch(e){next(e);}
});

router.post('/', allowRoles('admin'), async(req,res,next)=>{
  let c;
  try {
    const raw = req.body?.assignments ?? [req.body];
    const p=z.array(adminSchema).min(1).max(100).refine(a=>new Set(a.map(x=>x.chi_doan_id)).size===a.length).safeParse(raw);
    if(!p.success)return res.status(400).json({message:'Dữ liệu giao hoạt động không hợp lệ hoặc trùng chi đoàn.'});
    if(p.data.some(d=>d.end_date<d.event_date))return res.status(400).json({message:'Ngày kết thúc không được trước ngày bắt đầu.'});
    c=await pool.getConnection(); await c.beginTransaction();
    const ids=[];
    for(const d of p.data){
      const [[unit]]=await c.execute('SELECT id FROM chi_doans WHERE id=?',[d.chi_doan_id]);
      if(!unit){await c.rollback();return res.status(400).json({message:'Chi đoàn không tồn tại.'});}
      const [r]=await c.execute(`INSERT INTO activities
        (title,event_date,end_date,location,organizer,participant_count,summary,status,created_by,chi_doan_id,review_status,activity_type)
        VALUES(?,?,?,?,?,?,?,?,?,?,'Chờ chi đoàn thực hiện',?)`,
        [d.title,d.event_date,d.end_date,d.location||null,d.organizer||null,d.participant_count||0,d.summary||null,d.status||'Dự kiến',req.session.user.id,d.chi_doan_id,d.activity_type||"Chưa phân loại"]);
      ids.push(r.insertId);
    }
    await c.commit();
    res.status(201).json({id:ids[0],ids,message:`Đã giao hoạt động cho ${ids.length} chi đoàn.`});
  } catch(e){if(c)await c.rollback();next(e);}finally{if(c)c.release();}
});

router.put('/:id', allowRoles('admin','unit_secretary'), requireUnitAssignment, async(req,res,next)=>{
  try{
    const id=Number(req.params.id),u=req.session.user;
    if(!Number.isSafeInteger(id)||id<1)return res.status(400).json({message:'Mã hoạt động không hợp lệ.'});
    const old=await getActivity(id,u);
    if(!old)return res.status(404).json({message:'Không tìm thấy hoạt động.'});
    if(u.role==='admin'){
      const p=adminSchema.safeParse(req.body);
      if(!p.success)return res.status(400).json({message:'Dữ liệu hoạt động không hợp lệ.'});
      const d=p.data;
      if(d.end_date<d.event_date)return res.status(400).json({message:'Ngày kết thúc không được trước ngày bắt đầu.'});
      const [updated]=await pool.execute(`UPDATE activities SET title=?,event_date=?,end_date=?,location=?,organizer=?,participant_count=IF(EXISTS(SELECT 1 FROM activity_attendance t WHERE t.activity_id=activities.id),(SELECT COUNT(*) FROM activity_attendance t WHERE t.activity_id=activities.id AND t.attendance_status IN ('Có mặt','Muộn')),?),summary=?,status=?,chi_doan_id=?,activity_type=COALESCE(?,activity_type) WHERE id=? AND (chi_doan_id <=> ? OR NOT EXISTS(SELECT 1 FROM activity_attendance t WHERE t.activity_id=activities.id))`,
        [d.title,d.event_date,d.end_date,d.location||null,d.organizer||null,d.participant_count||0,d.summary||null,d.status||'Dự kiến',d.chi_doan_id,d.activity_type??null,id,d.chi_doan_id]);
      if(!updated.affectedRows)return res.status(409).json({message:"Không thể đổi chi đoàn của hoạt động đã có điểm danh."});
      return res.json({message:'Đã cập nhật nội dung và thời hạn giao hoạt động.'});
    }
    const p=unitSchema.safeParse(req.body);
    if(!p.success)return res.status(400).json({message:'Dữ liệu cập nhật tiến độ không hợp lệ.'});
    if(old.review_status==='Đã xác nhận')return res.status(403).json({message:'Báo cáo đã được Admin xác nhận. Liên hệ Admin nếu cần điều chỉnh.'});
    const d=p.data;
    await pool.execute(`UPDATE activities SET status=?,summary=?,participant_count=IF(EXISTS(SELECT 1 FROM activity_attendance t WHERE t.activity_id=activities.id),(SELECT COUNT(*) FROM activity_attendance t WHERE t.activity_id=activities.id AND t.attendance_status IN ('Có mặt','Muộn')),?),location=?,organizer=?,
      review_status='Chờ xác nhận',submitted_at=NOW(),review_note=NULL,reviewed_by=NULL,reviewed_at=NULL WHERE id=?`,
      [d.status,d.summary||null,d.participant_count||0,d.location||null,d.organizer||null,id]);
    return res.json({message:'Đã cập nhật trạng thái thực hiện và gửi báo cáo để Admin xem xét.'});
  }catch(e){next(e);}
});

router.post('/:id/review', allowRoles('admin'), async(req,res,next)=>{
  try{
    const id=Number(req.params.id);
    const p=z.object({decision:z.enum(['Đã xác nhận','Yêu cầu bổ sung']),note:z.string().max(1000).optional().nullable()}).safeParse(req.body);
    if(!Number.isSafeInteger(id)||id<1||!p.success)return res.status(400).json({message:'Thông tin xác nhận không hợp lệ.'});
    const [rows]=await pool.execute('SELECT id,review_status FROM activities WHERE id=?',[id]);
    if(!rows.length)return res.status(404).json({message:'Không tìm thấy hoạt động.'});
    if(rows[0].review_status!=='Chờ xác nhận')return res.status(409).json({message:'Chi đoàn chưa gửi báo cáo để Admin xác nhận.'});
    await pool.execute(`UPDATE activities SET review_status=?,review_note=?,reviewed_by=?,reviewed_at=NOW() WHERE id=?`,
      [p.data.decision,p.data.note||null,req.session.user.id,id]);
    res.json({message:p.data.decision==='Đã xác nhận'?'Admin đã xác nhận báo cáo.':'Đã yêu cầu chi đoàn bổ sung báo cáo.'});
  }catch(e){next(e);}
});

router.post('/:id/reopen', allowRoles('admin'), async(req,res,next)=>{
  try{
    const id=Number(req.params.id);
    const [r]=await pool.execute(`UPDATE activities SET review_status='Yêu cầu bổ sung',review_note='Admin mở lại báo cáo để tiếp tục cập nhật.',reviewed_by=NULL,reviewed_at=NULL,submitted_at=NULL WHERE id=?`,[id]);
    if(!r.affectedRows)return res.status(404).json({message:'Không tìm thấy hoạt động.'});
    res.json({message:'Đã mở lại báo cáo để chi đoàn tiếp tục cập nhật.'});
  }catch(e){next(e);}
});

router.delete('/:id', allowRoles('admin'), async(req,res,next)=>{
  try{const [r]=await pool.execute('DELETE FROM activities WHERE id=? AND NOT EXISTS(SELECT 1 FROM activity_attendance t WHERE t.activity_id=activities.id)',[Number(req.params.id)]);if(!r.affectedRows)return res.status(409).json({message:'Hoạt động không tồn tại hoặc đã có điểm danh, không thể xóa.'});res.json({message:'Đã xóa hoạt động.'});}
  catch(e){next(e);}
});

router.post('/:id/documents', allowRoles('admin','unit_secretary'), requireUnitAssignment, async(req,res,next)=>{
  let savedPath=null;
  try{
    const id=Number(req.params.id),u=req.session.user;
    const a=await getActivity(id,u);
    if(!a)return res.status(404).json({message:'Không tìm thấy hoạt động.'});
    if(u.role==='unit_secretary'&&a.review_status==='Đã xác nhận')return res.status(403).json({message:'Báo cáo đã được Admin xác nhận. Không thể tải thêm tệp.'});
    const p=z.object({file_name:z.string().trim().min(1).max(180),mime_type:z.string().max(120),data_base64:z.string().min(1).max(12_000_000)}).safeParse(req.body);
    if(!p.success)return res.status(400).json({message:'Tệp không hợp lệ hoặc vượt quá dung lượng cho phép (8 MB).'});
    const allowed=['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','image/png','image/jpeg'];
    if(!allowed.includes(p.data.mime_type))return res.status(400).json({message:'Chỉ nhận PDF, Word, Excel, PNG hoặc JPG.'});
    const buffer=Buffer.from(p.data.data_base64,'base64');
    if(!buffer.length||buffer.length>8*1024*1024)return res.status(400).json({message:'Dung lượng tệp tối đa 8 MB.'});
    await fs.mkdir(uploadDir,{recursive:true});
    const storage=crypto.randomUUID();savedPath=path.join(uploadDir,storage);
    await fs.writeFile(savedPath,buffer,{flag:'wx'});
    const col=await getDocumentStorageColumn();
    const [r]=await pool.execute(`INSERT INTO activity_documents(activity_id,file_name,\`${col}\`,mime_type,file_size,uploaded_by) VALUES(?,?,?,?,?,?)`,
      [id,path.basename(p.data.file_name),storage,p.data.mime_type,buffer.length,u.id]);
    res.status(201).json({id:r.insertId,message:'Đã tải tệp lên hoạt động.'});
  }catch(e){if(savedPath)await fs.unlink(savedPath).catch(()=>{});next(e);}
});

router.get('/:id/documents', requireAuth, requireUnitAssignment, async(req,res,next)=>{
  try{
    const id=Number(req.params.id),u=req.session.user;
    const a=await getActivity(id,u);if(!a)return res.status(404).json({message:'Không tìm thấy hoạt động.'});
    const [items]=await pool.execute(`SELECT d.id,d.file_name,d.mime_type,d.file_size,d.created_at,d.uploaded_by
      FROM activity_documents d WHERE d.activity_id=? ORDER BY d.created_at DESC`,[id]);
    res.json({items});
  }catch(e){next(e);}
});
router.get('/:id/documents/:docId', requireAuth, requireUnitAssignment, async(req,res,next)=>{
  try{
    const id=Number(req.params.id),u=req.session.user,a=await getActivity(id,u);
    if(!a)return res.status(404).json({message:'Không tìm thấy hoạt động.'});
    const [rows]=await pool.execute('SELECT * FROM activity_documents WHERE id=? AND activity_id=?',[Number(req.params.docId),id]);
    if(!rows.length)return res.status(404).json({message:'Không tìm thấy tệp.'});
    const f=rows[0],col=await getDocumentStorageColumn(),file=await fs.readFile(path.join(uploadDir,f[col]));
    res.setHeader('Content-Type',f.mime_type||'application/octet-stream');
    res.setHeader('Content-Disposition',`attachment; filename*=UTF-8''${encodeURIComponent(f.file_name)}`);
    res.send(file);
  }catch(e){next(e);}
});
export default router;
