-- QLDV-CSCD v1.8: activity workflow updates
-- Run after backing up qldv_cscd. No table or data is dropped.
-- review_status values are strings; this migration only adds indexes if absent.
USE qldv_cscd;
-- The application uses the existing activity_documents table and stored_path/storage_name.
-- Ensure end_date exists for administrator-assigned deadline:
SET @has_end_date := (SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='activities' AND COLUMN_NAME='end_date');
SET @sql := IF(@has_end_date=0,
  'ALTER TABLE activities ADD COLUMN end_date DATE NULL AFTER event_date',
  'SELECT ''activities.end_date already exists'' AS migration_note');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
-- Add review metadata columns only if missing.
SET @has_review_status := (SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='activities' AND COLUMN_NAME='review_status');
SET @sql := IF(@has_review_status=0,
  'ALTER TABLE activities ADD COLUMN review_status VARCHAR(40) NOT NULL DEFAULT ''Chờ chi đoàn thực hiện''',
  'SELECT ''activities.review_status already exists'' AS migration_note');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @has_review_note := (SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='activities' AND COLUMN_NAME='review_note');
SET @sql := IF(@has_review_note=0,
  'ALTER TABLE activities ADD COLUMN review_note TEXT NULL',
  'SELECT ''activities.review_note already exists'' AS migration_note');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @has_submitted_at := (SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='activities' AND COLUMN_NAME='submitted_at');
SET @sql := IF(@has_submitted_at=0,
  'ALTER TABLE activities ADD COLUMN submitted_at DATETIME NULL',
  'SELECT ''activities.submitted_at already exists'' AS migration_note');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @has_reviewed_at := (SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='activities' AND COLUMN_NAME='reviewed_at');
SET @sql := IF(@has_reviewed_at=0,
  'ALTER TABLE activities ADD COLUMN reviewed_at DATETIME NULL',
  'SELECT ''activities.reviewed_at already exists'' AS migration_note');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @has_reviewed_by := (SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='activities' AND COLUMN_NAME='reviewed_by');
SET @sql := IF(@has_reviewed_by=0,
  'ALTER TABLE activities ADD COLUMN reviewed_by BIGINT UNSIGNED NULL',
  'SELECT ''activities.reviewed_by already exists'' AS migration_note');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
