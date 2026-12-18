import 'dotenv/config';
import argon2 from 'argon2';
import { pool } from './config/db.js';

const username = String(process.env.ADMIN_USERNAME || '').trim();
const password = process.env.ADMIN_PASSWORD || '';

try {
  if (!username || username.length < 3 || username.length > 80) {
    throw new Error('ADMIN_USERNAME phải có từ 3 đến 80 ký tự.');
  }
  if (!password || password.includes('CHANGE_ME') || password.length < 14) {
    throw new Error('Hãy cấu hình ADMIN_PASSWORD tối thiểu 14 ký tự, không dùng giá trị mẫu.');
  }
  const passwordHash = await argon2.hash(password, { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 });
  await pool.execute(
    `INSERT INTO users(username,password_hash,display_name,role,is_active)
     VALUES(?,?,?,'admin',1)
     ON DUPLICATE KEY UPDATE password_hash=VALUES(password_hash), display_name=VALUES(display_name), role='admin', is_active=1`,
    [username, passwordHash, 'Quản trị hệ thống']
  );
  console.log(`Đã tạo/cập nhật tài khoản quản trị: ${username}`);
} catch (error) {
  console.error(`[seed-admin] ${error.message}`);
  process.exitCode = 1;
} finally {
  await pool.end();
}
