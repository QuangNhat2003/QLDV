USE qldv_cscd;
-- Run with application stopped, after backup. Requires V1.9.
CREATE TABLE IF NOT EXISTS blood_donations (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 member_id BIGINT UNSIGNED NOT NULL,
 donation_date DATE NULL,
 quantity INT UNSIGNED NOT NULL DEFAULT 1,
 note VARCHAR(500) NULL,
 recorded_by BIGINT UNSIGNED NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(member_id) REFERENCES members(id) ON DELETE CASCADE,
 FOREIGN KEY(recorded_by) REFERENCES users(id) ON DELETE SET NULL,
 INDEX idx_blood_member_date(member_id,donation_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT INTO blood_donations(member_id,donation_date,quantity,note)
SELECT m.id,NULL,m.donation_count,'Số lượt chuyển từ V1.9; chưa rõ ngày' FROM members m
WHERE m.donation_count>0 AND NOT EXISTS(SELECT 1 FROM blood_donations h WHERE h.member_id=m.id);
