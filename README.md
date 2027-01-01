# Regal Dental Clinic

Next.js website with a MySQL-backed patient before/after gallery, a separate homepage preview manager, and staff admin panel.

## MySQL setup

Create the database, admin users table, patient gallery table, and homepage preview table:

```sh
mysql -u root -p < db/schema.sql
```

If the existing database is already set up, add only the separate homepage preview table:

```sh
mysql -u root -p < db/migrations/001_smile_previews.sql
```

For an existing database, apply each newer feature migration as well:

```sh
mysql -u root -p < db/migrations/002_appointments.sql
mysql -u root -p < db/migrations/003_home_hero_content.sql
mysql -u root -p < db/migrations/004_client_treatment_videos.sql
mysql -u root -p < db/migrations/005_services.sql
mysql -u root -p < db/migrations/007_dentist_profile.sql
mysql -u root -p < db/migrations/009_clinic_complete_profile.sql
mysql -u root -p < db/migrations/010_dental_blogs.sql
```

Create a dedicated app user in MySQL and grant it access only to this database:

```sql
CREATE USER 'regal_app'@'localhost' IDENTIFIED BY 'use-a-unique-strong-password';
GRANT SELECT, INSERT, UPDATE, DELETE ON regaldental.* TO 'regal_app'@'localhost';
FLUSH PRIVILEGES;
```

Copy `.env.example` to `.env.local` and set the MySQL connection values, a bootstrap admin username/password, and an `ADMIN_SESSION_SECRET` with at least 32 random characters. Keep `.env.local` private. Seed the first admin account into `regaldental.users`:

```sh
npm run admin:seed
```

The seed script stores a salted scrypt password hash in the `users` table. Both uploaded images are stored as MySQL `LONGBLOB`s in `regaldental`; the public gallery image routes read them from MySQL.

## Run locally

```sh
npm install
npm run dev
```

The public patient gallery is at `/before-after`; staff sign in at `/admin`. The dentist profile is managed at `/admin/dentist` and is only shown on the homepage after it is published. Staff can upload a portrait and edit qualifications, PMDC registration, experience, specializations, introduction, and an optional MP4/WebM, YouTube, or Vimeo introduction video.

The hero copy and image URLs are editable at `/admin/hero`. Treatment videos are managed at `/admin/videos` and displayed on the separate `/treatment-videos` page; uploaded MP4 and WebM files up to 50 MB are stored in MySQL and require explicit permission confirmation before publishing. MySQL `max_allowed_packet` must be at least 64 MB for those uploads. Set it for new connections with `SET GLOBAL max_allowed_packet = 67108864;` if it resets after a MySQL restart.

Services are managed at `/admin/services`. Each published service appears in the homepage care menu and opens a detail page at `/services/<slug>`.

Three.js animates the hero tooth, GSAP powers motion, and service photography/fonts are externally hosted. For production, use HTTPS and a MySQL account limited to the required database operations.
