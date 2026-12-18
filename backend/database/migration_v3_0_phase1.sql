-- Chạy trên database hiện tại, sau khi sao lưu; không xóa dữ liệu.
USE qldv_cscd;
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

-- Bổ sung cột ghi chú cho bảng BCH đã tồn tại từ phiên bản cũ.
SET @bch_sql = IF(EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='executive_members' AND COLUMN_NAME='note'), 'SELECT 1', 'ALTER TABLE executive_members ADD COLUMN note TEXT NULL');
PREPARE bch_fix FROM @bch_sql; EXECUTE bch_fix; DEALLOCATE PREPARE bch_fix;
