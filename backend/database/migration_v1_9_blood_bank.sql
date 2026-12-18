-- Run once on an existing database, after backing it up.
ALTER TABLE members ADD COLUMN blood_group VARCHAR(3) NULL,
 ADD COLUMN donation_count INT UNSIGNED NOT NULL DEFAULT 0;
