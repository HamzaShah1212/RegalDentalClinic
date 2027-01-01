USE regaldental;

ALTER TABLE dentist_profile_settings
  ADD COLUMN IF NOT EXISTS designation VARCHAR(160) NOT NULL DEFAULT '' AFTER full_name,
  ADD COLUMN IF NOT EXISTS graduation_university VARCHAR(180) NOT NULL DEFAULT '' AFTER pmdc_registration,
  ADD COLUMN IF NOT EXISTS graduation_year SMALLINT UNSIGNED NOT NULL DEFAULT 0 AFTER graduation_university,
  ADD COLUMN IF NOT EXISTS additional_qualifications TEXT NOT NULL AFTER graduation_year,
  ADD COLUMN IF NOT EXISTS personal_story TEXT NOT NULL AFTER introduction,
  ADD COLUMN IF NOT EXISTS awards TEXT NOT NULL AFTER personal_story,
  ADD COLUMN IF NOT EXISTS professional_memberships TEXT NOT NULL AFTER awards,
  ADD COLUMN IF NOT EXISTS clinic_tour_video_url VARCHAR(1000) NOT NULL DEFAULT '' AFTER intro_video_url,
  ADD COLUMN IF NOT EXISTS certificate_urls TEXT NOT NULL AFTER clinic_tour_video_url;

CREATE TABLE IF NOT EXISTS clinic_profile_settings (
  id TINYINT UNSIGNED NOT NULL,
  published TINYINT(1) NOT NULL DEFAULT 1,
  establishment_year SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  clinic_history TEXT NOT NULL,
  mission TEXT NOT NULL,
  vision TEXT NOT NULL,
  usp TEXT NOT NULL,
  official_email VARCHAR(180) NOT NULL DEFAULT '',
  team_members TEXT NOT NULL,
  equipment TEXT NOT NULL,
  sterilization TEXT NOT NULL,
  emergency_services TEXT NOT NULL,
  consultation_fee VARCHAR(180) NOT NULL DEFAULT '',
  payment_methods TEXT NOT NULL,
  installment_options TEXT NOT NULL,
  parking TEXT NOT NULL,
  google_reviews_url VARCHAR(1000) NOT NULL DEFAULT '',
  testimonials TEXT NOT NULL,
  gallery_images TEXT NOT NULL,
  clinic_blogs TEXT NOT NULL,
  privacy_policy TEXT NOT NULL,
  cancellation_policy TEXT NOT NULL,
  tiktok_url VARCHAR(1000) NOT NULL DEFAULT '',
  interior_photo_url VARCHAR(1000) NOT NULL DEFAULT '',
  exterior_photo_url VARCHAR(1000) NOT NULL DEFAULT '',
  team_photo_url VARCHAR(1000) NOT NULL DEFAULT '',
  equipment_photo_url VARCHAR(1000) NOT NULL DEFAULT '',
  sterilization_photo_url VARCHAR(1000) NOT NULL DEFAULT '',
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB;

INSERT IGNORE INTO clinic_profile_settings (id) VALUES (1);

ALTER TABLE services
  ADD COLUMN IF NOT EXISTS treatment_price VARCHAR(180) NOT NULL DEFAULT '' AFTER details,
  ADD COLUMN IF NOT EXISTS treatment_duration VARCHAR(180) NOT NULL DEFAULT '' AFTER treatment_price,
  ADD COLUMN IF NOT EXISTS required_visits VARCHAR(180) NOT NULL DEFAULT '' AFTER treatment_duration,
  ADD COLUMN IF NOT EXISTS aftercare TEXT NOT NULL AFTER required_visits,
  ADD COLUMN IF NOT EXISTS warranty_policy TEXT NOT NULL AFTER aftercare;
