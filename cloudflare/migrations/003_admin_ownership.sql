-- Ownership and controlled admin delegation.
ALTER TABLE admins ADD COLUMN is_owner INTEGER NOT NULL DEFAULT 0 CHECK(is_owner IN (0,1));
CREATE UNIQUE INDEX IF NOT EXISTS idx_admins_single_owner ON admins(is_owner) WHERE is_owner = 1;
INSERT OR IGNORE INTO schema_migrations(version) VALUES ('003_admin_ownership');
