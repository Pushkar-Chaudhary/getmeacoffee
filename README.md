# GetMeChiya

A Next.js creator-support platform for Nepal. Creators publish a profile and personal eSewa QR; supporters transfer directly and submit a transaction reference for creator verification.

## Requirements

- Node.js 22 or newer
- MongoDB Atlas or another MongoDB replica set
- Gmail SMTP credentials for email verification and password recovery
- A stable public HTTPS URL for the deployed app

Copy `.env.example` to `.env.local` for local development and fill in the values. Never commit environment files or production credentials.

## Local development

```bash
npm install
npm run dev
```

## Checks and production build

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm start
```

The production build downloads its self-hosted fonts during the build, so the build environment needs access to Google Fonts. The running application does not fetch fonts from Google.

## Production configuration

Set these environment variables in the hosting provider:

| Variable | Required | Purpose |
| --- | --- | --- |
| `APP_URL` | Yes | Canonical public HTTPS origin, such as `https://getmechiya.example` |
| `MONGODB_URI` | Yes | MongoDB connection string; use a dedicated database user with least privilege |
| `AUTH_SECRET` | Yes | Random secret of at least 32 bytes for signing sessions |
| `GMAIL_USER` | Yes | SMTP sender account |
| `GMAIL_APP_PASSWORD` | Yes | Gmail app password |
| `EMAIL_FROM` | No | Verified sender name and address; defaults to `GetMeChiya <GMAIL_USER>` |
| `AUTH_GOOGLE_ID` | No | Google OAuth client ID |
| `AUTH_GOOGLE_SECRET` | No | Google OAuth client secret |
| `GOOGLE_SITE_VERIFICATION` | No | Search Console verification value |

Set the same `APP_URL` as the NextAuth callback origin. Add `/api/auth/callback/google` to the Google OAuth client if Google sign-in is enabled. Configure MongoDB Atlas network access for the application host and enable automated backups.

The app stores rate-limit counters in MongoDB with a TTL index and stores uploaded QR images, profile photos, and payment screenshots in a shared GridFS bucket. The database user therefore needs read/write access and permission to create indexes. Per-instance local disk is used only for local development without `MONGODB_URI`; do not mount it as production media storage.

Before moving an existing deployment, set `MONGODB_URI` to the production database in the migration process, then migrate files from its `storage/uploads/qr`, `storage/uploads/avatars`, and `storage/uploads/screenshots` directories:

```bash
npm run migrate:uploads
```

The migration copies files and keeps the originals, so it can be rerun safely. Do not deploy until the migration completes and existing profile QR images and contribution screenshots are available from the new deployment.

## Scaling notes

- MongoDB-backed limits are consistent across app instances. Keep the app and database in nearby regions and monitor Atlas connections and storage growth.
- At high request volume, move the fixed-window limiter to a dedicated Redis service to reduce write pressure on MongoDB.
- Image uploads are limited to 2 MB and are shared across instances through GridFS. For high image traffic or large media volume, move the storage adapter to object storage and a CDN before increasing the upload limit.
- Creator/project directory endpoints cap each response at 48 entries. Add cursor pagination before growing the directory beyond that cap.
- eSewa transfers are direct personal transfers. The app records pending confirmations and relies on creators to verify them; it does not process or automatically reconcile payments.

## Deployment

Deploy the `donation` directory as a Node.js Next.js application. Set the production environment variables before serving traffic, run the production build in CI, and keep MongoDB backups enabled. After deployment, verify `/api/health`, registration email delivery, Google OAuth if enabled, QR upload/display, contribution submission, and creator verification against the live environment.
