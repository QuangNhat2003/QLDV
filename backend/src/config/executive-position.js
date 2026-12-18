// Nhiệm kỳ BCH là nguồn ưu tiên cho chức vụ hiện tại; ngày kết thúc tính cả ngày đó.
const today = "DATE(UTC_TIMESTAMP() + INTERVAL 7 HOUR)";
export const activePosition = (m='m') => `(SELECT e.position_name FROM executive_members e WHERE e.member_id=${m}.id AND e.chi_doan_id=${m}.chi_doan_id AND ${m}.status='Đang sinh hoạt' AND (e.start_date IS NULL OR e.start_date<=${today}) AND (e.end_date IS NULL OR e.end_date>=${today}) ORDER BY e.start_date DESC,e.id DESC LIMIT 1)`;
export const effectivePosition = (m='m') => `COALESCE(${activePosition(m)},CASE WHEN EXISTS(SELECT 1 FROM executive_members h WHERE h.member_id=${m}.id AND h.chi_doan_id=${m}.chi_doan_id AND h.position_name=${m}.position_name AND h.end_date<${today}) THEN 'Đoàn viên' ELSE ${m}.position_name END)`;
export async function syncExecutivePosition(conn,memberId){
  await conn.execute(`UPDATE members m SET position_name=${effectivePosition()} WHERE m.id=?`,[memberId]);
}
