import { Router } from 'express';
import argon2 from 'argon2';
import { z } from 'zod';
import { pool } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const loginSchema = z.object({ username: z.string().trim().min(3).max(80), password: z.string().min(1).max(200) });

router.post('/login', async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: 'Thông tin đăng nhập không hợp lệ.' });
    const [rows] = await pool.execute('SELECT id, username, password_hash, display_name, role, is_active, chi_doan_id FROM users WHERE username = ? LIMIT 1', [parsed.data.username]);
    const user = rows[0];
    const valid = user && user.is_active && await argon2.verify(user.password_hash, parsed.data.password).catch(() => false);
    if (!valid) return res.status(401).json({ message: 'Tên đăng nhập hoặc mật khẩu không đúng.' });
    req.session.regenerate((err) => {
      if (err) return next(err);
      req.session.user = { id: user.id, username: user.username, displayName: user.display_name, role: user.role, chiDoanId: user.chi_doan_id };
      req.session.save((saveErr) => {
        if (saveErr) return next(saveErr);
        res.json({ user: req.session.user });
      });
    });
  } catch (err) { next(err); }
});

router.post('/logout', requireAuth, (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie('qldv.sid');
    res.json({ message: 'Đã đăng xuất.' });
  });
});

router.get('/me', (req, res) => res.json({ user: req.session?.user || null }));
export default router;
