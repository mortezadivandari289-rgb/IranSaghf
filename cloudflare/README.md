# Cloudflare backend (staging)

- D1 database: `iran-saghf-test`
- Worker: `iransaghf-api`
- Worker URL: `https://iransaghf-api.mortezadivandari289.workers.dev`
- Migrations: `migrations/001_initial_schema.sql`, `migrations/002_authentication.sql`

## Implemented API

- `GET /v1/health`
- `GET /v1/auth/admin/bootstrap-status`
- `POST /v1/auth/admin/bootstrap` (one-time, requires the Worker secret `ADMIN_BOOTSTRAP_KEY`)
- `POST /v1/auth/admin/login`
- `POST /v1/auth/admin/create` (owner-only manager creation)
- `POST /v1/auth/admin/transfer-ownership` (owner-only, password re-authentication; revokes old owner's sessions)
- `POST /v1/auth/customer/register`
- `POST /v1/auth/customer/login`
- `GET /v1/auth/me`
- `POST /v1/auth/logout`

Passwords are hashed in the Worker using PBKDF2-SHA-256. Session tokens are random, stored only as SHA-256 hashes in D1, and expire after 30 days. Login failures are rate-limited per account and source IP. The mobile app stores the session token in Expo SecureStore.

## First administrator setup

1. In Cloudflare, open Workers & Pages → `iransaghf-api` → Settings → Variables and Secrets.
2. Add a **Secret** named `ADMIN_BOOTSTRAP_KEY` with a long random value (at least 32 random bytes; do not use a normal password).
3. Redeploy the Worker after adding the secret if Cloudflare asks.
4. Open the app's seller panel. The one-time “راه‌اندازی اولین مدیر سامانه” action appears while no administrator exists.
5. Enter the secret, the owner's phone number, full name, and a strong password. The endpoint closes permanently after the first administrator is created. The first account is the owner. The owner can create manager accounts and transfer ownership from the app's seller panel. After transfer, the previous owner's sessions are revoked. Never share the bootstrap secret in chat or source control.

Never put this secret in GitHub, source code, or a normal text variable. Do not share it in chat.

## Security and staging limitations

- Customer registration currently does **not** verify phone ownership because no SMS provider has been configured. The API marks `phone_verified=0`; do not treat the number as verified.
- No real customer or order records have been imported.
- Customer/order business routes and cross-device synchronization are not implemented yet; the app's order flow remains local.
- Do not use this staging database for real customer data until backup export/restore has been tested independently.
