// Read the roster locally in the browser. No external services or formula execution.
// Supports normal, unencrypted, non-ZIP64 .xlsx files with standard OOXML worksheets.
const MAX_FILE = 10 * 1024 * 1024, MAX_XML = 16 * 1024 * 1024;
const normal = (s:string) => s.normalize('NFC').trim().replace(/\s+/g,' ').toLowerCase();
const elements = (node:Document|Element, name:string) => Array.from(node.getElementsByTagNameNS('*',name));
const direct = (node:Element,name:string) => Array.from(node.children).find(x=>x.localName===name);
const textNodes = (node:Element) => elements(node,'t').map(t=>t.textContent||'').join('');
const csvCell = (v:string) => '"'+v.replace(/"/g,'""')+'"';
const dateHeaders = new Set(['ngày sinh','ngày vào cand','ngày vào đảng','ngày vào đoàn']);

async function zipReader(file:File) {
  if(file.size>MAX_FILE) throw new Error('File Excel vượt quá 10 MB.');
  const buffer=await file.arrayBuffer(), bytes=new Uint8Array(buffer), dv=new DataView(buffer);
  let end=-1;
  for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65557);i--) {
    if(dv.getUint32(i,true)===0x06054b50 && i+22+dv.getUint16(i+20,true)===bytes.length){end=i;break;}
  }
  if(end<0) throw new Error('File không đúng định dạng Excel .xlsx.');
  const total=dv.getUint16(end+10,true);let pos=dv.getUint32(end+16,true);
  const size=dv.getUint32(end+12,true);
  if(dv.getUint16(end+4,true)!==0||dv.getUint16(end+6,true)!==0||total>3000||pos+size>end)throw new Error('Định dạng ZIP của file Excel không được hỗ trợ.');
  const files=new Map<string,{offset:number,compressed:number,uncompressed:number,method:number,flags:number}>();
  const decoder=new TextDecoder();
  for(let i=0;i<total;i++){
    if(pos+46>end||dv.getUint32(pos,true)!==0x02014b50)throw new Error('Danh mục file Excel bị lỗi.');
    const n=dv.getUint16(pos+28,true), extra=dv.getUint16(pos+30,true), comment=dv.getUint16(pos+32,true);
    if(pos+46+n+extra+comment>end)throw new Error('Danh mục file Excel bị lỗi.');
    const name=decoder.decode(bytes.subarray(pos+46,pos+46+n));
    files.set(name,{offset:dv.getUint32(pos+42,true),compressed:dv.getUint32(pos+20,true),uncompressed:dv.getUint32(pos+24,true),method:dv.getUint16(pos+10,true),flags:dv.getUint16(pos+8,true)});
    pos+=46+n+extra+comment;
  }
  async function xml(name:string,optional=false):Promise<Document|null>{
    const entry=files.get(name);if(!entry){if(optional)return null;throw new Error('File Excel thiếu '+name);}
    const {offset,compressed,uncompressed,method,flags}=entry;
    if(flags&1||uncompressed>MAX_XML||offset+30>bytes.length||dv.getUint32(offset,true)!==0x04034b50)throw new Error('File Excel mã hóa, quá lớn hoặc bị lỗi.');
    const start=offset+30+dv.getUint16(offset+26,true)+dv.getUint16(offset+28,true);
    if(start+compressed>bytes.length)throw new Error('Dữ liệu Excel bị lỗi.');
    const raw=bytes.slice(start,start+compressed);let data:Uint8Array=raw;
    if(method===8){
      if(typeof DecompressionStream==='undefined')throw new Error('Trình duyệt chưa hỗ trợ đọc XLSX. Hãy dùng CSV UTF-8.');
      const reader=new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw' as CompressionFormat)).getReader();
      const chunks:Uint8Array[]=[];let length=0;
      try{while(true){const {done,value}=await reader.read();if(done)break;length+=value.length;if(length>MAX_XML||length>uncompressed)throw new Error('File Excel giải nén vượt giới hạn.');chunks.push(value);}}finally{await reader.cancel().catch(()=>{});}
      data=new Uint8Array(length);let n=0;for(const c of chunks){data.set(c,n);n+=c.length;}
    }else if(method!==0)throw new Error('Phương thức nén Excel không được hỗ trợ.');
    if(data.length!==uncompressed)throw new Error('Kích thước dữ liệu Excel không hợp lệ.');
    const source=decoder.decode(data);if(/<!DOCTYPE|<!ENTITY/i.test(source))throw new Error('XML của file Excel không hợp lệ.');
    const doc=new DOMParser().parseFromString(source,'application/xml');
    if(elements(doc,'parsererror').length)throw new Error('Không đọc được XML của file Excel.');return doc;
  }
  return xml;
}

type Cell={value:string,numeric:boolean};
function colIndex(ref:string){let n=0;for(const c of ref.match(/^[A-Z]+/i)?.[0].toUpperCase()||'')n=n*26+c.charCodeAt(0)-64;return n-1;}
function serialDate(v:string,base1904:boolean){
  const n=Number(v);if(!Number.isFinite(n)||n<0||n>2958465||(!base1904&&Math.floor(n)===60))throw new Error('Ngày Excel không hợp lệ: '+v);
  const epoch=base1904?Date.UTC(1904,0,1):Date.UTC(1899,11,n<60?31:30);
  const iso=new Date(epoch+Math.floor(n)*86400000).toISOString();if(!/^\d{4}-\d{2}-\d{2}T/.test(iso))throw new Error('Ngày Excel nằm ngoài phạm vi hỗ trợ.');return iso.slice(0,10);
}
export async function memberXlsxToCsv(file:File):Promise<string>{
  const xml=await zipReader(file), book=(await xml('xl/workbook.xml'))!, rels=(await xml('xl/_rels/workbook.xml.rels'))!;
  const props=elements(book,'workbookPr')[0];const base1904=['1','true'].includes(props?.getAttribute('date1904')||'');
  const first=elements(book,'sheet')[0];if(!first)throw new Error('File Excel không có trang tính.');
  const rid=first.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id')||first.getAttribute('r:id');
  const rel=elements(rels,'Relationship').find(r=>r.getAttribute('Id')===rid);
  if(!rel||rel.getAttribute('TargetMode')==='External')throw new Error('Trang tính Excel không hợp lệ.');
  const target=rel.getAttribute('Target')||'';
  const path=target.startsWith('/')?target.slice(1):'xl/'+target;
  if(!/^xl\/worksheets\/[^/]+\.xml$/.test(path))throw new Error('Đường dẫn trang tính Excel không được hỗ trợ.');
  const sheet=(await xml(path))!, sharedDoc=await xml('xl/sharedStrings.xml',true);
  const shared=sharedDoc?elements(sharedDoc,'si').map(textNodes):[];
  const rows=elements(sheet,'row').map(row=>{
    const cells:Cell[]=[];for(const c of Array.from(row.children).filter(x=>x.localName==='c')){
      const i=colIndex(c.getAttribute('r')||'');if(i<0||i>=256)continue;
      const t=c.getAttribute('t')||'n', raw=direct(c,'v')?.textContent||'';
      let value=t==='s'?(shared[Number(raw)]||''):t==='inlineStr'?textNodes(c):raw;
      if(t==='e')value='';cells[i]={value,numeric:t==='n'&&raw!==''};
    }return {number:Number(row.getAttribute('r')),cells};
  });
  const headIndex=rows.findIndex((r,i)=>i<30&&r.cells.some(c=>normal(c?.value||'')==='họ và tên')&&r.cells.some(c=>normal(c?.value||'')==='ngày sinh'));
  if(headIndex<0)throw new Error('Không tìm thấy tiêu đề Họ và tên / Ngày sinh trong trang tính đầu tiên.');
  const top=rows[headIndex], child=rows[headIndex+1];let dataStart=headIndex+1;
  const width=Math.max(top.cells.length,child?.cells.length||0,19);const headers=Array.from({length:width},(_,i)=>normal(top.cells[i]?.value||''));
  if(headers.includes('ngày vào')||headers.includes('đối với đoàn viên csnv')){
    if(!child)throw new Error('File thiếu hàng tiêu đề phụ.');
    const k=headers.indexOf('ngày vào'), p=headers.indexOf('đối với đoàn viên csnv');
    if(k>=0){if(normal(child.cells[k]?.value||'')!=='đảng'||normal(child.cells[k+1]?.value||'')!=='đoàn')throw new Error('Hàng tiêu đề Ngày vào phải có Đảng và Đoàn.');headers[k]='ngày vào đảng';headers[k+1]='ngày vào đoàn';}
    if(p>=0){for(let i=0;i<3;i++)headers[p+i]=normal(child.cells[p+i]?.value||'');}
    dataStart++;
  }
  const cols=headers.map((h,i)=>({h,i})).filter(c=>c.h);
  const nameIdx=headers.indexOf('họ và tên');const unitIdx=headers.indexOf('chi đoàn');
  if(unitIdx<0)throw new Error('File Excel thiếu cột Chi đoàn.');
  const result=[cols.map(c=>c.h)];
  for(const row of rows.slice(dataStart)){
    const values=cols.map(({i})=>row.cells[i]?.value||'');
    if(!values.some((v,i)=>v.trim()&&cols[i].h!=='stt'))continue;
    if(!row.cells[nameIdx]?.value.trim()){
      if(values.some(v=>normal(v)==='tm. chi đoàn'))break;
      throw new Error('Dòng '+row.number+' chưa có họ và tên.');
    }
    result.push(cols.map(({h,i})=>{const cell=row.cells[i];return cell?(dateHeaders.has(h)&&cell.numeric?serialDate(cell.value,base1904):cell.value):'';}));
    if(result.length>1001)throw new Error('Mỗi lần chỉ nhập tối đa 1.000 đoàn viên.');
  }
  if(result.length===1)throw new Error('File chưa có dữ liệu đoàn viên.');
  return result.map(r=>r.map(csvCell).join(',')).join('\r\n');
}
