USE regaldental;

CREATE TABLE IF NOT EXISTS dentist_profile_settings (
  id TINYINT UNSIGNED NOT NULL,
  published TINYINT(1) NOT NULL DEFAULT 0,
  full_name VARCHAR(160) NOT NULL DEFAULT '',
  qualifications VARCHAR(255) NOT NULL DEFAULT '',
  pmdc_registration VARCHAR(80) NOT NULL DEFAULT '',
  years_experience SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  specializations TEXT NOT NULL,
  introduction TEXT NOT NULL,
  photo_url VARCHAR(1000) NOT NULL DEFAULT '',
  photo_alt VARCHAR(200) NOT NULL DEFAULT '',
  intro_video_url VARCHAR(1000) NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB;

INSERT IGNORE INTO dentist_profile_settings
  (id, published, full_name, qualifications, pmdc_registration, years_experience, specializations, introduction, photo_url, photo_alt, intro_video_url)
VALUES (1, 0, '', '', '', 0, '[]', '', '', '', NULL);
