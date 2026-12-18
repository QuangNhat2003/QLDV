-- ============================================================
-- QLDV-CSCD: DATABASE TONG HOP - MySQL 8.0+
-- He thong quan ly doan vien co so
--
-- FILE NAY DUNG DE KHOI TAO DATABASE MOI.
-- Neu database qldv_cscd da ton tai va co du lieu, KHONG DROP DATABASE
-- va khong chay file nay de mong no tu dong bo sung cot vao bang cu.
-- Hay sao luu va doi chieu schema truoc khi nang cap database hien tai.
--
-- Backend can bam mat khau bang bcrypt/argon2; khong luu mat khau ro.
-- Phan quyen theo chi_doan phai duoc kiem tra tai backend/API.
-- ============================================================

CREATE DATABASE IF NOT EXISTS qldv_cscd
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE qldv_cscd;
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. CHI DOAN
CREATE TABLE IF NOT EXISTS chi_doans (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  description VARCHAR(500) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_chi_doans_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. TAI KHOAN
CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(80) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  display_name VARCHAR(150) NOT NULL,
  role ENUM('admin','secretary','unit_secretary','member') NOT NULL DEFAULT 'member',
  chi_doan_id BIGINT UNSIGNED NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_users_username (username),
  KEY idx_users_chi_doan (chi_doan_id),
  KEY idx_users_role (role),
  CONSTRAINT fk_users_chi_doan FOREIGN KEY (chi_doan_id)
    REFERENCES chi_doans(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. DOAN VIEN (12 TRUONG IMPORT EXCEL)
CREATE TABLE IF NOT EXISTS members (
  hometown TEXT NULL,
  permanent_address TEXT NULL,
  service_rank_position VARCHAR(255) NULL,
  police_join_date DATE NULL,
  education_level VARCHAR(255) NULL,
  political_level VARCHAR(255) NULL,
  it_language VARCHAR(255) NULL,
  party_join_date DATE NULL,
  talents TEXT NULL,
  csnv_exam VARCHAR(255) NULL,
  csnv_graduation VARCHAR(255) NULL,
  csnv_aspiration TEXT NULL,

  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  blood_group VARCHAR(3) NULL,
  donation_count INT UNSIGNED NOT NULL DEFAULT 0,
  member_code VARCHAR(30) NULL,
  full_name VARCHAR(150) NOT NULL,
  date_of_birth DATE NULL,
  gender ENUM('Nam','Nữ','Khác') NULL,
  unit_name VARCHAR(150) NULL,
  chi_doan_id BIGINT UNSIGNED NULL,
  union_join_date DATE NULL,
  status ENUM('Đang sinh hoạt','Chuyển sinh hoạt')
    NOT NULL DEFAULT 'Đang sinh hoạt',
  phone VARCHAR(30) NULL,
  email VARCHAR(150) NULL,
  position_name VARCHAR(150) NULL,
  notes TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_members_member_code (member_code),
  KEY idx_members_full_name (full_name),
  KEY idx_members_status (status),
  KEY idx_members_chi_doan (chi_doan_id),
  CONSTRAINT fk_members_chi_doan FOREIGN KEY (chi_doan_id)
    REFERENCES chi_doans(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. BAN CHAP HANH / CHUC VU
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

-- 5. HOAT DONG DOAN VA QUY TRINH DUYET
CREATE TABLE IF NOT EXISTS activities (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  activity_type VARCHAR(80) NOT NULL DEFAULT 'Chưa phân loại',
  event_date DATE NOT NULL,
  end_date DATE NULL,
  location VARCHAR(200) NULL,
  summary TEXT NULL,
  organizer VARCHAR(200) NULL,
  participant_count INT UNSIGNED NULL DEFAULT 0,
  chi_doan_id BIGINT UNSIGNED NULL,
  status ENUM('Dự kiến','Đang thực hiện','Hoàn thành','Tạm hoãn')
    NOT NULL DEFAULT 'Dự kiến',
  review_status VARCHAR(40) NOT NULL DEFAULT 'Chờ chi đoàn thực hiện',
  review_note TEXT NULL,
  submitted_at DATETIME NULL,
  reviewed_at DATETIME NULL,
  reviewed_by BIGINT UNSIGNED NULL,
  created_by BIGINT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_activities_event_date (event_date),
  KEY idx_activities_chi_doan (chi_doan_id),
  KEY idx_activities_status (status),
  KEY idx_activities_review_status (review_status),
  KEY idx_activities_reviewer (reviewed_by),
  KEY idx_activities_creator (created_by),
  CONSTRAINT fk_activities_chi_doan FOREIGN KEY (chi_doan_id)
    REFERENCES chi_doans(id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_activities_reviewer FOREIGN KEY (reviewed_by)
    REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_activities_creator FOREIGN KEY (created_by)
    REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. MINH CHUNG HOAT DONG
CREATE TABLE IF NOT EXISTS activity_documents (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  activity_id BIGINT UNSIGNED NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  stored_path VARCHAR(500) NOT NULL,
  mime_type VARCHAR(150) NULL,
  file_size BIGINT UNSIGNED NULL,
  uploaded_by BIGINT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_activity_documents_activity (activity_id),
  KEY idx_activity_documents_uploader (uploaded_by),
  CONSTRAINT fk_activity_documents_activity FOREIGN KEY (activity_id)
    REFERENCES activities(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_activity_documents_uploader FOREIGN KEY (uploaded_by)
    REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. DIEM DANH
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

-- 8. DANH GIA DOAN VIEN
CREATE TABLE IF NOT EXISTS member_evaluations (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  member_id BIGINT UNSIGNED NOT NULL,
  chi_doan_id BIGINT UNSIGNED NULL,
  evaluation_period VARCHAR(50) NOT NULL,
  result VARCHAR(100) NOT NULL,
  comments TEXT NULL,
  evaluated_by BIGINT UNSIGNED NULL,
  evaluated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_evaluations_member (member_id),
  KEY idx_evaluations_chi_doan (chi_doan_id),
  KEY idx_evaluations_period (evaluation_period),
  CONSTRAINT fk_evaluations_member FOREIGN KEY (member_id)
    REFERENCES members(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_evaluations_chi_doan FOREIGN KEY (chi_doan_id)
    REFERENCES chi_doans(id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_evaluations_user FOREIGN KEY (evaluated_by)
    REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. KHEN THUONG
CREATE TABLE IF NOT EXISTS commendations (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  member_id BIGINT UNSIGNED NULL,
  chi_doan_id BIGINT UNSIGNED NULL,
  title VARCHAR(200) NOT NULL,
  decision_number VARCHAR(100) NULL,
  decision_date DATE NULL,
  issuing_authority VARCHAR(200) NULL,
  content TEXT NULL,
  created_by BIGINT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_commendations_member (member_id),
  KEY idx_commendations_chi_doan (chi_doan_id),
  CONSTRAINT fk_commendations_member FOREIGN KEY (member_id)
    REFERENCES members(id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_commendations_chi_doan FOREIGN KEY (chi_doan_id)
    REFERENCES chi_doans(id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_commendations_creator FOREIGN KEY (created_by)
    REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. TAI LIEU CHUNG
CREATE TABLE IF NOT EXISTS documents (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  chi_doan_id BIGINT UNSIGNED NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT NULL,
  file_name VARCHAR(255) NOT NULL,
  stored_path VARCHAR(500) NOT NULL,
  mime_type VARCHAR(150) NULL,
  file_size BIGINT UNSIGNED NULL,
  uploaded_by BIGINT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_documents_chi_doan (chi_doan_id),
  KEY idx_documents_uploader (uploaded_by),
  CONSTRAINT fk_documents_chi_doan FOREIGN KEY (chi_doan_id)
    REFERENCES chi_doans(id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_documents_uploader FOREIGN KEY (uploaded_by)
    REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. NHAT KY HE THONG
CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NULL,
  username VARCHAR(80) NULL,
  action VARCHAR(150) NOT NULL,
  method VARCHAR(10) NOT NULL,
  route VARCHAR(250) NOT NULL,
  status_code SMALLINT UNSIGNED NOT NULL,
  ip_address VARCHAR(45) NULL,
  actor_role VARCHAR(40) NULL,
  chi_doan_id BIGINT UNSIGNED NULL,
  chi_doan_name VARCHAR(150) NULL,
  details JSON NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_audit_created (created_at),
  KEY idx_audit_user (user_id),
  KEY idx_audit_action (action),
  CONSTRAINT fk_audit_user FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Schema khoi tao hoan tat. Khong tao tai khoan mau / du lieu doan vien.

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

-- Phase 3: Ren luyen doan vien
-- Chọn đúng database DB_NAME; chạy sau migration phase2. Không xóa dữ liệu.
CREATE TABLE IF NOT EXISTS training_programs (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 year SMALLINT UNSIGNED NOT NULL, title VARCHAR(200) NOT NULL,
 description TEXT NULL, status ENUM('draft','open','closed') NOT NULL DEFAULT 'draft',
 created_by BIGINT UNSIGNED NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 KEY idx_training_year(year)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS training_criteria (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, program_id BIGINT UNSIGNED NOT NULL,
 title VARCHAR(200) NOT NULL, description TEXT NULL,
 FOREIGN KEY(program_id) REFERENCES training_programs(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS training_registrations (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, program_id BIGINT UNSIGNED NOT NULL,
 member_id BIGINT UNSIGNED NOT NULL, registered_unit_id BIGINT UNSIGNED NOT NULL,
 status ENUM('draft','submitted','approved','returned') NOT NULL DEFAULT 'draft',
 review_note VARCHAR(1000) NULL, created_by BIGINT UNSIGNED NULL,
 reviewed_by BIGINT UNSIGNED NULL, reviewed_at DATETIME NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, submitted_at DATETIME NULL,
 UNIQUE KEY uq_training_registration(program_id,member_id),
 FOREIGN KEY(program_id) REFERENCES training_programs(id) ON DELETE RESTRICT,
 FOREIGN KEY(member_id) REFERENCES members(id) ON DELETE RESTRICT,
 FOREIGN KEY(registered_unit_id) REFERENCES chi_doans(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS training_results (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, registration_id BIGINT UNSIGNED NOT NULL,
 criterion_id BIGINT UNSIGNED NOT NULL,
 status ENUM('pending','in_progress','completed','not_completed') NOT NULL DEFAULT 'pending',
 note TEXT NULL, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 UNIQUE KEY uq_training_result(registration_id,criterion_id),
 FOREIGN KEY(registration_id) REFERENCES training_registrations(id) ON DELETE RESTRICT,
 FOREIGN KEY(criterion_id) REFERENCES training_criteria(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS training_documents (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, result_id BIGINT UNSIGNED NOT NULL,
 file_name VARCHAR(180) NOT NULL, mime_type VARCHAR(120) NOT NULL,
 file_size INT UNSIGNED NOT NULL, content MEDIUMBLOB NOT NULL,
 uploaded_by BIGINT UNSIGNED NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(result_id) REFERENCES training_results(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Phase 4
-- MySQL 8+. Chọn DB_NAME, chạy sau phase3. Không xóa hoặc sửa dữ liệu cũ.
CREATE TABLE IF NOT EXISTS evaluation_periods (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 title VARCHAR(150) NOT NULL, year SMALLINT UNSIGNED NOT NULL,
 start_date DATE NOT NULL, end_date DATE NOT NULL,
 status ENUM('open','closed') NOT NULL DEFAULT 'open',
 created_by BIGINT UNSIGNED NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 UNIQUE KEY uq_eval_period(title,year)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
-- Bảng v4 riêng để không đụng đến member_evaluations cũ (nếu có dữ liệu).
CREATE TABLE IF NOT EXISTS member_evaluations_v4 (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 period_id BIGINT UNSIGNED NOT NULL, member_id BIGINT UNSIGNED NOT NULL,
 chi_doan_id BIGINT UNSIGNED NOT NULL,
 result VARCHAR(100) NOT NULL, comments TEXT NULL,
 status ENUM('draft','submitted','approved','returned') NOT NULL DEFAULT 'draft',
 evaluated_by BIGINT UNSIGNED NULL, reviewed_by BIGINT UNSIGNED NULL,
 review_note VARCHAR(1000) NULL, reviewed_at DATETIME NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 UNIQUE KEY uq_eval_member(period_id,member_id), KEY idx_eval_unit(chi_doan_id,period_id),
 FOREIGN KEY(period_id) REFERENCES evaluation_periods(id) ON DELETE RESTRICT,
 FOREIGN KEY(member_id) REFERENCES members(id) ON DELETE RESTRICT,
 FOREIGN KEY(chi_doan_id) REFERENCES chi_doans(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS chi_doan_evaluations (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 period_id BIGINT UNSIGNED NOT NULL, chi_doan_id BIGINT UNSIGNED NOT NULL,
 result VARCHAR(100) NOT NULL, comments TEXT NULL,
 status ENUM('draft','submitted','approved','returned') NOT NULL DEFAULT 'draft',
 evaluated_by BIGINT UNSIGNED NULL, reviewed_by BIGINT UNSIGNED NULL,
 review_note VARCHAR(1000) NULL, reviewed_at DATETIME NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 UNIQUE KEY uq_eval_unit(period_id,chi_doan_id), KEY idx_unit_eval_scope(chi_doan_id,period_id),
 FOREIGN KEY(period_id) REFERENCES evaluation_periods(id) ON DELETE RESTRICT,
 FOREIGN KEY(chi_doan_id) REFERENCES chi_doans(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
