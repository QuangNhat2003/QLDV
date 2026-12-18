import { Router } from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { allowRoles } from '../middleware/auth.js';
import { pool } from '../config/db.js';
const router = Router();
router.get('/', allowRoles('admin'), async (req,res,next)=>{
  try {
    const limit = Math.min(Math.max(Number(req.query.limit)||200,1),500);
    const [items] = await pool.execute(`SELECT id,user_id,username,actor_role,chi_doan_id,chi_doan_name,action,method,route,status_code,ip_address,created_at FROM audit_logs ORDER BY id DESC LIMIT ${limit}`);
    res.json({items});
  } catch(e){ next(e); }
});
router.get('/file', allowRoles('admin'), async (req,res,next)=>{
  try {
    const today = new Date();
    const localDay = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
    const day = String(req.query.date || localDay);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return res.status(400).json({message:'Ngày không hợp lệ.'});
    const file = path.resolve(process.env.AUDIT_LOG_DIR || './logs', `audit-${day}.jsonl`);
    await fs.access(file);
    res.download(file, `audit-${day}.jsonl`);
  } catch(e){ if(e.code==='ENOENT') return res.status(404).json({message:'Chưa có file log của ngày này.'}); next(e); }
});
export default router;
