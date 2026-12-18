// Mỗi tài khoản chi đoàn chỉ được truy cập dữ liệu thuộc chi đoàn được gán. Admin là vai trò duy nhất xem toàn hệ thống.
export function unitScope(req, alias = 'm') {
  const user = req.session?.user;
  if (user?.role === 'admin') return { denied: false, sql: '', params: [] };
  const id = Number(user?.chiDoanId ?? user?.chi_doan_id);
  if (!Number.isSafeInteger(id) || id < 1) return { denied: true, sql: ' AND 1=0', params: [] };
  return { denied: false, sql: ` AND ${alias}.chi_doan_id = ?`, params: [id] };
}
export function requireUnitAssignment(req, res, next) {
  const user = req.session?.user;
  if (user?.role === 'admin') return next();
  const id = Number(user?.chiDoanId ?? user?.chi_doan_id);
  if (!Number.isSafeInteger(id) || id < 1) return res.status(403).json({ message: 'Tài khoản chưa được gán chi đoàn. Vui lòng liên hệ Admin.' });
  next();
}
export function assertOwnUnit(user, chiDoanId) {
  return user?.role === 'admin' || Number(user?.chiDoanId ?? user?.chi_doan_id) === Number(chiDoanId);
}
