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
