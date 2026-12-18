USE qldv_cscd;
-- Nâng cấp quy trình giao hoạt động - chi đoàn báo cáo - Đoàn cơ sở xác nhận.
DELIMITER $$
DROP PROCEDURE IF EXISTS qldv_v13_add_column$$
CREATE PROCEDURE qldv_v13_add_column(IN tbl VARCHAR(64), IN col VARCHAR(64), IN definition TEXT)
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME=tbl AND COLUMN_NAME=col) THEN
    SET @q=CONCAT('ALTER TABLE `',tbl,'` ADD COLUMN `',col,'` ',definition);
    PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;
  END IF;
END$$
DROP PROCEDURE IF EXISTS qldv_v13_add_fk$$
CREATE PROCEDURE qldv_v13_add_fk(IN tbl VARCHAR(64), IN cname VARCHAR(64), IN definition TEXT)
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME=tbl AND CONSTRAINT_NAME=cname) THEN
    SET @q=CONCAT('ALTER TABLE `',tbl,'` ADD CONSTRAINT `',cname,'` ',definition);
    PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;
  END IF;
END$$
DELIMITER ;
CALL qldv_v13_add_column('activities','review_status',"VARCHAR(40) NOT NULL DEFAULT 'Chờ chi đoàn thực hiện'");
CALL qldv_v13_add_column('activities','review_note','VARCHAR(1000) NULL');
CALL qldv_v13_add_column('activities','submitted_at','DATETIME NULL');
CALL qldv_v13_add_column('activities','reviewed_at','DATETIME NULL');
CALL qldv_v13_add_column('activities','reviewed_by','BIGINT UNSIGNED NULL');
CALL qldv_v13_add_fk('activities','fk_activities_reviewer','FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL');
DROP PROCEDURE qldv_v13_add_column;
DROP PROCEDURE qldv_v13_add_fk;
SET @idx_exists=(SELECT COUNT(*) FROM information_schema.STATISTICS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='activities' AND INDEX_NAME='idx_activities_review_status');
SET @idx_sql=IF(@idx_exists=0,'CREATE INDEX idx_activities_review_status ON activities(review_status)','SELECT 1');
PREPARE idx_stmt FROM @idx_sql; EXECUTE idx_stmt; DEALLOCATE PREPARE idx_stmt;
