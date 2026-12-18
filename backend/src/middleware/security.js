export function sameOriginGuard(req, res, next) {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) return next();
  const origin = req.get('origin');
  const expected = process.env.APP_ORIGIN;
  if (!origin || !expected || origin !== expected) return res.status(403).json({ message: 'Nguồn truy cập không hợp lệ.' });
  next();
}
