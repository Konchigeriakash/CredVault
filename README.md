# CredVault

Full-stack certificate issuing and verification platform built with React, TypeScript, Vite, Tailwind CSS, Node.js, and SQLite.

Citizens can submit certificate requests, track applications by Application ID, and verify issued certificates publicly. Admins can sign in to view applications, approve or reject requests, and revoke issued certificates. All data comes from the SQLite database through the backend REST API (`backend/`).

## Running locally

Start the backend API first (runs on `http://localhost:5000`):

```bash
cd backend
npm start
```

In a second terminal, start the frontend dev server (Vite proxies `/api` requests to port `5000`):

```bash
npm install
npm run dev
```

To run backend tests or build the frontend:

```bash
npm run test:backend
npm run build
```

## Admin login and seeded records

Admin login (`/admin/login`):
- Username: `admin`
- Password: `admin`

Seeded SQLite rows created on first backend boot (set `SEED_SAMPLE_DATA=false` to skip):
- Applications: `APP-0001` (Approved), `APP-0002` (Approved), `APP-0003` (Rejected), `APP-0004` (Pending)
- Certificates: `CERT-2026-001` (Valid), `CERT-2026-002` (Revoked)

## API integration

- `POST /api/applications` - submit a certificate request from `/request`
- `GET /api/applications/track/:applicationId` - track status on `/track`
- `GET /api/certificates/verify/:certificateId` - verify a certificate on `/verify`
- `POST /api/admin/login` - authenticate admin and store Bearer token in `sessionStorage`
- `GET /api/admin/applications` - list all applications on `/admin/applications`
- `PATCH /api/admin/applications/:applicationId/approve` - approve and issue a certificate
- `PATCH /api/admin/applications/:applicationId/reject` - reject an application with optional reason
- `GET /api/admin/certificates` - list issued certificates on `/admin/certificates`
- `GET /api/admin/certificates/:certificateId/revoke` - revoke a certificate without changing its application

See [`backend/README.md`](./backend/README.md) for backend details and environment variables.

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
