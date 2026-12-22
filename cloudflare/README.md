# Cloudflare backend (initial staging)

- D1 database: `iran-saghf-test`
- Worker: `iransaghf-api`
- D1 schema migration: `migrations/001_initial_schema.sql`
- Health endpoint: `GET /v1/health`

The initial schema is deployed to the empty staging D1 database. It contains no customer or order records. The Worker currently exposes only the health endpoint; all business API routes remain intentionally unavailable until authentication, authorization, validation, and backup/restore are implemented.

## Required bindings

| Binding | Type | Resource |
|---|---|---|
| `DB` | D1 | `iran-saghf-test` |

Do not add real customer data until independent export/restore has been tested. Never put API tokens, password secrets, or service credentials in the mobile app or this repository.
