CREATE DATABASE IF NOT EXISTS regaldental
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE regaldental;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  username VARCHAR(64) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin', 'editor') NOT NULL DEFAULT 'admin',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  last_login_at TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_username (username),
  KEY idx_users_role_active (role, is_active)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS before_after_cases (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  title VARCHAR(160) NOT NULL,
  treatment VARCHAR(120) NOT NULL,
  summary TEXT NOT NULL,
  before_image LONGBLOB NOT NULL,
  before_mime VARCHAR(32) NOT NULL,
  after_image LONGBLOB NOT NULL,
  after_mime VARCHAR(32) NOT NULL,
  consent_confirmed TINYINT(1) NOT NULL DEFAULT 0,
  consented_at TIMESTAMP NULL DEFAULT NULL,
  published TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_before_after_published_created (published, created_at)
) ENGINE=InnoDB;

-- Homepage's interactive comparison previews are managed separately from
-- the patient before/after gallery above.
CREATE TABLE IF NOT EXISTS smile_previews (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  label VARCHAR(80) NOT NULL,
  title VARCHAR(160) NOT NULL,
  description TEXT NOT NULL,
  before_image LONGBLOB NOT NULL,
  before_mime VARCHAR(32) NOT NULL,
  after_image LONGBLOB NOT NULL,
  after_mime VARCHAR(32) NOT NULL,
  step_one VARCHAR(180) NOT NULL,
  step_two VARCHAR(180) NOT NULL,
  step_three VARCHAR(180) NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 0,
  sort_order INT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_smile_previews_active_order (is_active, sort_order, id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS site_hero_settings (
  id TINYINT UNSIGNED NOT NULL,
  kicker VARCHAR(100) NOT NULL,
  location VARCHAR(100) NOT NULL,
  headline_first VARCHAR(100) NOT NULL,
  headline_second VARCHAR(100) NOT NULL,
  headline_emphasis VARCHAR(100) NOT NULL,
  intro TEXT NOT NULL,
  primary_label VARCHAR(100) NOT NULL,
  primary_url VARCHAR(500) NOT NULL,
  secondary_label VARCHAR(100) NOT NULL,
  secondary_url VARCHAR(500) NOT NULL,
  footnote_title VARCHAR(100) NOT NULL,
  footnote_text VARCHAR(180) NOT NULL,
  immersive_kicker VARCHAR(160) NOT NULL,
  immersive_first VARCHAR(100) NOT NULL,
  immersive_second VARCHAR(100) NOT NULL,
  hero_image_url VARCHAR(1000) NOT NULL,
  immersive_image_url VARCHAR(1000) NOT NULL,
  floating_label VARCHAR(100) NOT NULL,
  floating_first VARCHAR(100) NOT NULL,
  floating_second VARCHAR(100) NOT NULL,
  floating_link_label VARCHAR(100) NOT NULL,
  floating_link_url VARCHAR(500) NOT NULL,
  side_note_first VARCHAR(100) NOT NULL,
  side_note_second VARCHAR(100) NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB;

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

CREATE TABLE IF NOT EXISTS appointments (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  full_name VARCHAR(120) NOT NULL,
  phone VARCHAR(60) NOT NULL,
  email VARCHAR(120) NULL,
  treatment VARCHAR(120) NOT NULL,
  appointment_date DATE NOT NULL,
  time_slot VARCHAR(60) NOT NULL,
  notes TEXT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_appointments_date_status (appointment_date, status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS client_treatment_videos (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  title VARCHAR(160) NOT NULL,
  treatment VARCHAR(120) NOT NULL,
  description TEXT NULL,
  video_data LONGBLOB NOT NULL,
  video_mime VARCHAR(32) NOT NULL,
  original_filename VARCHAR(255) NOT NULL,
  consent_confirmed TINYINT(1) NOT NULL DEFAULT 0,
  consented_at TIMESTAMP NULL DEFAULT NULL,
  published TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_client_videos_published_created (published, created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS services (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  slug VARCHAR(180) NOT NULL,
  code VARCHAR(100) NOT NULL,
  title VARCHAR(160) NOT NULL,
  description VARCHAR(700) NOT NULL,
  details LONGTEXT NOT NULL,
  tags TEXT NOT NULL,
  tone VARCHAR(24) NOT NULL DEFAULT 'sage',
  symbol VARCHAR(12) NOT NULL DEFAULT '✳',
  image_url VARCHAR(1000) NOT NULL,
  image_alt VARCHAR(200) NOT NULL,
  sort_order INT UNSIGNED NOT NULL DEFAULT 0,
  published TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_services_slug (slug),
  KEY idx_services_published_order (published, sort_order, id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS contact_messages (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  phone VARCHAR(60) NOT NULL,
  message TEXT NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'unread',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_contact_messages_status (status)
) ENGINE=InnoDB;

