USE regaldental;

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
