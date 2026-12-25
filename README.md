# CredVault

Frontend for CredVault, a certificate issuing and verification web app built with React, TypeScript, Vite, and Tailwind CSS.

Citizens can request a certificate, track an application using its ID, and verify issued certificates. Admins can sign in to approve/reject requests and revoke certificates. No backend is connected yet, so everything runs with dummy data stored in `localStorage`.

## Running locally

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
npm run preview
```

## Demo login and sample IDs

Admin login (`/admin/login`):
- Username: `admin`
- Password: `admin`

Sample IDs you can try:
- Applications (`/track`): `#APP-0001` (Pending), `#APP-0002` (Approved), `#APP-0003` (Rejected), `#APP-0004` (Pending)
- Certificates (`/verify`): `#CERT-2026-001` (Valid), `#CERT-2026-002` (Revoked), `#CERT-2026-003` (Valid)

Submitting a new request adds it to `localStorage` so it shows up on both `/track` and `/admin/applications`. Issuing an application automatically creates a valid certificate under `/admin/certificates`. There's a **Reset Demo Data** button in the admin footer if you want to restore the seed data.

## Screenshots

### Home (`/`)
![Home](./screenshots/01-home.png)

### Request Certificate (`/request`)
![Request Certificate](./screenshots/02-request-certificate.png)

### Track Application (`/track`)
![Track Application](./screenshots/03-track-application.png)

### Verify Certificate (`/verify`)
![Verify Certificate](./screenshots/04-verify-certificate.png)

### Admin Login (`/admin/login`)
![Admin Login](./screenshots/05-admin-login.png)

### Admin Applications (`/admin/applications`)
![Admin Applications](./screenshots/06-admin-applications.png)

### Admin Certificates (`/admin/certificates`)
![Admin Certificates](./screenshots/07-admin-certificates.png)

## Notes

All read/write logic lives in `src/services/credVaultService.ts`, so hooking up a real API later only requires updating the methods there.

## Backend

The Node.js + SQLite backend API lives in [`backend/`](./backend). See [`backend/README.md`](./backend/README.md) for setup, schema, and endpoints.

```bash
cd backend
npm start
npm test
```
