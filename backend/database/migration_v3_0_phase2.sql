-- Chọn database theo DB_NAME trong backend/.env trước khi chạy toàn bộ file.
-- Tự bổ sung migration giai đoạn 1 nếu còn thiếu.
-- Chạy trên database hiện tại, sau khi sao lưu; không xóa dữ liệu.

SET @sql = IF(EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='activities' AND COLUMN_NAME='activity_type'), 'SELECT 1', 'ALTER TABLE activities ADD COLUMN activity_type VARCHAR(80) NOT NULL DEFAULT ''Chưa phân loại''');
PREPARE phase1 FROM @sql; EXECUTE phase1; DEALLOCATE PREPARE phase1;
CREATE TABLE IF NOT EXISTS executive_members (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  member_id BIGINT UNSIGNED NOT NULL,
  chi_doan_id BIGINT UNSIGNED NOT NULL,
  position_name VARCHAR(150) NOT NULL,
  start_date DATE NULL,
  end_date DATE NULL,
  note TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_executive_member (member_id),
  KEY idx_executive_chi_doan (chi_doan_id),
  CONSTRAINT fk_executive_member FOREIGN KEY (member_id)
    REFERENCES members(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_executive_chi_doan FOREIGN KEY (chi_doan_id)
    REFERENCES chi_doans(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Chọn đúng database trước khi chạy. Chạy sau migration phase1. Không xóa dữ liệu.
CREATE TABLE IF NOT EXISTS member_transfers (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 member_id BIGINT UNSIGNED NOT NULL,
 from_chi_doan_id BIGINT UNSIGNED NULL,
 to_chi_doan_id BIGINT UNSIGNED NULL,
 from_name VARCHAR(200) NULL,
 to_name VARCHAR(200) NOT NULL,
 transfer_type ENUM('internal','outgoing','incoming') NOT NULL,
 previous_status VARCHAR(40) NOT NULL,
 transfer_date DATE NOT NULL,
 reason VARCHAR(1000) NOT NULL,
 decision_number VARCHAR(100) NULL,
 review_status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
 review_note VARCHAR(500) NULL,
 created_by BIGINT UNSIGNED NULL,
 reviewed_by BIGINT UNSIGNED NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 reviewed_at DATETIME NULL,
 KEY idx_transfer_member(member_id), KEY idx_transfer_from(from_chi_doan_id), KEY idx_transfer_to(to_chi_doan_id),
 FOREIGN KEY(member_id) REFERENCES members(id) ON DELETE RESTRICT,
 FOREIGN KEY(from_chi_doan_id) REFERENCES chi_doans(id) ON DELETE RESTRICT,
 FOREIGN KEY(to_chi_doan_id) REFERENCES chi_doans(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS activity_attendance (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  activity_id BIGINT UNSIGNED NOT NULL,
  member_id BIGINT UNSIGNED NOT NULL,
  attendance_status ENUM('Có mặt','Vắng mặt','Có phép','Muộn')
    NOT NULL DEFAULT 'Có mặt',
  note VARCHAR(500) NULL,
  recorded_by BIGINT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_activity_attendance (activity_id, member_id),
  KEY idx_attendance_member (member_id),
  KEY idx_attendance_recorder (recorded_by),
  CONSTRAINT fk_attendance_activity FOREIGN KEY (activity_id)
    REFERENCES activities(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_attendance_member FOREIGN KEY (member_id)
    REFERENCES members(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_attendance_recorder FOREIGN KEY (recorded_by)
    REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Chỉ thu hẹp ENUM khi không có hồ sơ mang trạng thái lịch sử.
-- Nếu có, giữ nguyên dữ liệu; API không cho tạo mới các trạng thái đó.
SET @sql = IF(EXISTS(SELECT 1 FROM members WHERE status NOT IN ('Đang sinh hoạt','Chuyển sinh hoạt')), 'SELECT ''Giữ nguyên trạng thái lịch sử'' AS migration_note', 'ALTER TABLE members MODIFY COLUMN status ENUM(''Đang sinh hoạt'',''Chuyển sinh hoạt'') NOT NULL DEFAULT ''Đang sinh hoạt''');
PREPARE phase2 FROM @sql; EXECUTE phase2; DEALLOCATE PREPARE phase2;

-- Bổ sung cột ghi chú cho bảng BCH đã tồn tại từ phiên bản cũ.
SET @bch_sql = IF(EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='executive_members' AND COLUMN_NAME='note'), 'SELECT 1', 'ALTER TABLE executive_members ADD COLUMN note TEXT NULL');
PREPARE bch_fix FROM @bch_sql; EXECUTE bch_fix; DEALLOCATE PREPARE bch_fix;
