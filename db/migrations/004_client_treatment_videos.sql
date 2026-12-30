USE regaldental;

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
