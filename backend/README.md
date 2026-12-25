# CredVault Backend

Backend REST API for CredVault built with Node.js (`node:http`, `node:crypto`) and SQLite (`node:sqlite`, zero external packages).

## Stack

- Runtime: Node.js (`>= 22.5.0`)
- Server: `node:http`
- Database: SQLite (`backend/data/credvault.db`)
- Auth: HMAC-SHA256 Bearer token (salted SHA-256 admin password hash)

## Running locally

```bash
cd backend
npm start
```

The server listens on `http://localhost:5000` by default (override with `PORT`). On first run it creates the SQLite tables, seeds the admin account (`admin` / `admin`), and inserts a few sample rows (set `SEED_SAMPLE_DATA=false` to skip sample rows).

## Tests

```bash
cd backend
npm test
```

## Environment variables

All optional:
- `PORT` (default: `5000`)
- `DB_PATH` (default: `backend/data/credvault.db`)
- `TOKEN_SECRET` (default: random secret per startup)
- `TOKEN_TTL_SECONDS` (default: `86400`)
- `ADMIN_USERNAME` (default: `admin`)
- `ADMIN_PASSWORD` (default: `admin`)
- `SEED_SAMPLE_DATA` (default: `true`)

## Database tables

- `Applications`: `applicationId` (PK), `name`, `phone`, `gender`, `city`, `state`, `status` (`Pending` | `Approved` | `Rejected`), `rejectionReason`, `submittedAt`
- `Certificates`: `certificateId` (PK), `applicationId` (UNIQUE FK -> `Applications`), `issuedOn`, `status` (`Valid` | `Revoked`)
- `Admins`: `username` (PK), `password`

## Endpoints

- `GET /api/health` - server health check
- `POST /api/applications` - create a certificate request (`name`, `phone`, `gender`, `city`, `state`)
- `GET /api/applications/track/:applicationId` - check application status (`Pending`, `Approved`, `Rejected`)
- `GET /api/certificates/verify/:certificateId` - verify certificate (`Valid`, `Revoked`)
- `POST /api/admin/login` - login with `username` and `password`, returns Bearer `token`
- `GET /api/admin/applications` - list all applications (admin auth required)
- `PATCH /api/admin/applications/:applicationId/approve` - approve and issue a certificate in one transaction (admin auth required)
- `PATCH /api/admin/applications/:applicationId/reject` - reject with optional `{ reason }` (admin auth required)
- `GET /api/admin/certificates` - list all issued certificates (admin auth required)
- `GET /api/admin/certificates/:certificateId/revoke` - revoke certificate without changing its application record (admin auth required)
