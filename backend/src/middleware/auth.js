export function requireAuth(req, res, next) {
  if (!req.session?.user) return res.status(401).json({ message: 'Vui lòng đăng nhập.' });
  next();
}

export function allowRoles(...roles) {
  return (req, res, next) => {
    if (!req.session?.user) return res.status(401).json({ message: 'Vui lòng đăng nhập.' });
    if (!roles.includes(req.session.user.role)) return res.status(403).json({ message: 'Bạn không có quyền thực hiện thao tác này.' });
    next();
  };
}
