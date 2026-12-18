-- Chọn đúng database trong Workbench trước khi chạy. Sao lưu trước.

-- Bổ sung cột ghi chú cho bảng BCH đã tồn tại từ phiên bản cũ.
SET @bch_sql = IF(EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='executive_members' AND COLUMN_NAME='note'), 'SELECT 1', 'ALTER TABLE executive_members ADD COLUMN note TEXT NULL');
PREPARE bch_fix FROM @bch_sql; EXECUTE bch_fix; DEALLOCATE PREPARE bch_fix;
