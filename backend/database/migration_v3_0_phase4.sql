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
