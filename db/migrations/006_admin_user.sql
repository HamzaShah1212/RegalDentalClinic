-- Migration 006: Insert default admin user
-- Username: regaladmin
-- Password: 187YGMqQJkSFxWw46O6PAi0q (hashed using scrypt)
INSERT INTO users (username, password_hash, role, is_active)
VALUES ('regaladmin', 'scrypt$0PQmiibq4ave7JmxcAa_AA$THlSzo0kTvI3fOGxHpCj2-750EbN5J5PsYWbgVdK_Hntihl9kMAAIcj0DcVqQzfgFS0OeQrMwigMeQ1i_KwWgA', 'admin', 1)
ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), role = 'admin', is_active = 1;
