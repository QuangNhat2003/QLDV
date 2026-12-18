USE qldv_cscd;
-- MySQL 8.0: migration có thể chạy nhiều lần, không xóa dữ liệu hiện có.
DELIMITER $$
DROP PROCEDURE IF EXISTS qldv_add_column_if_missing$$
CREATE PROCEDURE qldv_add_column_if_missing(IN tbl VARCHAR(64), IN col VARCHAR(64), IN definition TEXT)
BEGIN
 IF NOT EXISTS (SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME=tbl AND COLUMN_NAME=col) THEN
  SET @q=CONCAT('ALTER TABLE `',REPLACE(tbl,'`','``'),'` ADD COLUMN `',REPLACE(col,'`','``'),'` ',definition);
  PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;
 END IF;
END$$
DROP PROCEDURE IF EXISTS qldv_add_fk_if_missing$$
CREATE PROCEDURE qldv_add_fk_if_missing(IN tbl VARCHAR(64), IN cname VARCHAR(64), IN definition TEXT)
BEGIN
 IF NOT EXISTS (SELECT 1 FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME=tbl AND CONSTRAINT_NAME=cname) THEN
  SET @q=CONCAT('ALTER TABLE `',tbl,'` ADD CONSTRAINT `',cname,'` ',definition);
  PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;
 END IF;
END$$
DELIMITER ;
CALL qldv_add_column_if_missing('users','chi_doan_id','BIGINT UNSIGNED NULL');
CALL qldv_add_column_if_missing('users','updated_at','TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP');
CALL qldv_add_fk_if_missing('users','fk_users_chidoan','FOREIGN KEY (chi_doan_id) REFERENCES chi_doans(id) ON DELETE SET NULL');
CALL qldv_add_column_if_missing('members','phone','VARCHAR(30) NULL');
CALL qldv_add_column_if_missing('members','email','VARCHAR(150) NULL');
CALL qldv_add_column_if_missing('members','position_name','VARCHAR(150) NULL');
CALL qldv_add_column_if_missing('members','notes','TEXT NULL');
CALL qldv_add_column_if_missing('activities','end_date','DATE NULL');
CALL qldv_add_column_if_missing('activities','organizer','VARCHAR(150) NULL');
CALL qldv_add_column_if_missing('activities','participant_count','INT UNSIGNED NOT NULL DEFAULT 0');
CALL qldv_add_column_if_missing('activities','chi_doan_id','BIGINT UNSIGNED NULL');
CALL qldv_add_fk_if_missing('activities','fk_activities_chidoan','FOREIGN KEY (chi_doan_id) REFERENCES chi_doans(id) ON DELETE SET NULL');
DROP PROCEDURE qldv_add_column_if_missing;
DROP PROCEDURE qldv_add_fk_if_missing;
CREATE TABLE IF NOT EXISTS executive_members (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, chi_doan_id BIGINT UNSIGNED NOT NULL, member_id BIGINT UNSIGNED NOT NULL,
 position_name VARCHAR(100) NOT NULL,start_date DATE NULL,end_date DATE NULL,is_current TINYINT(1) NOT NULL DEFAULT 1,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,CONSTRAINT fk_exec_unit FOREIGN KEY(chi_doan_id) REFERENCES chi_doans(id) ON DELETE CASCADE,
 CONSTRAINT fk_exec_member FOREIGN KEY(member_id) REFERENCES members(id) ON DELETE CASCADE,INDEX idx_exec_current(chi_doan_id,is_current)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS activity_attendance (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,activity_id BIGINT UNSIGNED NOT NULL,member_id BIGINT UNSIGNED NOT NULL,
 attendance_status ENUM('Có mặt','Vắng mặt','Có phép','Muộn') NOT NULL DEFAULT 'Có mặt',note VARCHAR(500) NULL,recorded_by BIGINT UNSIGNED NULL,
 recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,CONSTRAINT fk_att_activity FOREIGN KEY(activity_id) REFERENCES activities(id) ON DELETE CASCADE,
 CONSTRAINT fk_att_member FOREIGN KEY(member_id) REFERENCES members(id) ON DELETE CASCADE,CONSTRAINT fk_att_user FOREIGN KEY(recorded_by) REFERENCES users(id) ON DELETE SET NULL,
 UNIQUE KEY uq_activity_member(activity_id,member_id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS member_evaluations (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,member_id BIGINT UNSIGNED NOT NULL,evaluation_period VARCHAR(30) NOT NULL,
 rating ENUM('Xuất sắc','Tốt','Khá','Trung bình','Yếu') NOT NULL,comment TEXT NULL,evaluated_by BIGINT UNSIGNED NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,CONSTRAINT fk_eval_member FOREIGN KEY(member_id) REFERENCES members(id) ON DELETE CASCADE,
 CONSTRAINT fk_eval_user FOREIGN KEY(evaluated_by) REFERENCES users(id) ON DELETE SET NULL,UNIQUE KEY uq_member_period(member_id,evaluation_period)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS commendations (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,member_id BIGINT UNSIGNED NOT NULL,record_type ENUM('Khen thưởng','Kỷ luật') NOT NULL,
 title VARCHAR(200) NOT NULL,decision_no VARCHAR(100) NULL,decision_date DATE NULL,description TEXT NULL,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT fk_record_member FOREIGN KEY(member_id) REFERENCES members(id) ON DELETE CASCADE,INDEX idx_record_member(member_id,record_type)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS documents (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,title VARCHAR(200) NOT NULL,document_type VARCHAR(100) NULL,document_no VARCHAR(100) NULL,
 issued_date DATE NULL,summary TEXT NULL,file_name VARCHAR(255) NULL,created_by BIGINT UNSIGNED NULL,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT fk_document_user FOREIGN KEY(created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS activity_documents (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,activity_id BIGINT UNSIGNED NOT NULL,file_name VARCHAR(180) NOT NULL,
 storage_name VARCHAR(80) NOT NULL UNIQUE,mime_type VARCHAR(120) NOT NULL,file_size INT UNSIGNED NOT NULL,uploaded_by BIGINT UNSIGNED NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,CONSTRAINT fk_activity_document FOREIGN KEY(activity_id) REFERENCES activities(id) ON DELETE CASCADE,
 CONSTRAINT fk_activity_document_user FOREIGN KEY(uploaded_by) REFERENCES users(id) ON DELETE SET NULL,INDEX idx_activity_document(activity_id)
) ENGINE=InnoDB;
