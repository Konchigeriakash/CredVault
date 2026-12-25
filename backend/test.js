const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createDatabase } = require('./src/db');
const { createServer } = require('./src/server');

async function request(baseUrl, method, urlPath, { body, token } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}${urlPath}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  return { status: res.status, data };
}

async function run() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'credvault-test-'));
  const dbPath = path.join(tmpDir, 'test.db');
  const db = createDatabase(dbPath);
  const server = createServer(db);

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // Health check
    const health = await request(baseUrl, 'GET', '/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.data.status, 'ok');
    console.log('PASS: GET /api/health');

    // Validation errors on POST /api/applications
    const badReq = await request(baseUrl, 'POST', '/api/applications', {
      body: { name: '', phone: '123', gender: 'Invalid', city: '', state: '' },
    });
    assert.equal(badReq.status, 400);
    assert.equal(badReq.data.success, false);
    assert.ok(badReq.data.errors.name);
    assert.ok(badReq.data.errors.phone);
    assert.ok(badReq.data.errors.gender);
    assert.ok(badReq.data.errors.city);
    assert.ok(badReq.data.errors.state);
    console.log('PASS: POST /api/applications rejects invalid input (400)');

    // 1. Create application for approval
    const created1 = await request(baseUrl, 'POST', '/api/applications', {
      body: {
        name: 'Vikram Patel',
        phone: '9898123456',
        gender: 'Male',
        city: 'Ahmedabad',
        state: 'Gujarat',
      },
    });
    assert.equal(created1.status, 201);
    assert.equal(created1.data.success, true);
    assert.equal(created1.data.status, 'Pending');
    assert.match(created1.data.applicationId, /^APP-\d{4}$/);
    const approveAppId = created1.data.applicationId;
    console.log(`PASS: POST /api/applications created ${approveAppId}`);

    // Create second application for rejection
    const created2 = await request(baseUrl, 'POST', '/api/applications', {
      body: {
        name: 'Kavya Rao',
        phone: '9740112233',
        gender: 'Female',
        city: 'Mysuru',
        state: 'Karnataka',
      },
    });
    assert.equal(created2.status, 201);
    const rejectAppId = created2.data.applicationId;

    // 2. Track existing application (with and without encoded #)
    const track1 = await request(baseUrl, 'GET', `/api/applications/track/${approveAppId}`);
    assert.equal(track1.status, 200);
    assert.equal(track1.data.applicationId, approveAppId);
    assert.equal(track1.data.name, 'Vikram Patel');
    assert.equal(track1.data.status, 'Pending');
    assert.ok(track1.data.submittedAt);

    const trackEncoded = await request(baseUrl, 'GET', `/api/applications/track/%23${approveAppId}`);
    assert.equal(trackEncoded.status, 200);
    assert.equal(trackEncoded.data.applicationId, approveAppId);

    const trackMissing = await request(baseUrl, 'GET', '/api/applications/track/APP-9999');
    assert.equal(trackMissing.status, 404);
    console.log('PASS: GET /api/applications/track/:applicationId (200 & 404)');

    // Protected routes reject missing/bad tokens
    const unauth = await request(baseUrl, 'GET', '/api/admin/applications');
    assert.equal(unauth.status, 401);
    const badToken = await request(baseUrl, 'GET', '/api/admin/certificates', {
      token: 'not.a.real.token',
    });
    assert.equal(badToken.status, 401);
    console.log('PASS: Admin routes reject missing/invalid token (401)');

    // 4. Admin login (invalid + valid)
    const badLogin = await request(baseUrl, 'POST', '/api/admin/login', {
      body: { username: 'admin', password: 'wrong' },
    });
    assert.equal(badLogin.status, 401);

    const login = await request(baseUrl, 'POST', '/api/admin/login', {
      body: { username: 'admin', password: 'admin' },
    });
    assert.equal(login.status, 200);
    assert.equal(login.data.success, true);
    assert.ok(login.data.token);
    const token = login.data.token;
    console.log('PASS: POST /api/admin/login (401 & 200)');

    // 5. Admin list applications
    const appsList = await request(baseUrl, 'GET', '/api/admin/applications', { token });
    assert.equal(appsList.status, 200);
    assert.ok(Array.isArray(appsList.data.applications));
    assert.ok(appsList.data.applications.some((a) => a.applicationId === approveAppId));
    console.log('PASS: GET /api/admin/applications');

    // 6. Admin approve application -> creates certificate
    const approved = await request(
      baseUrl,
      'PATCH',
      `/api/admin/applications/${approveAppId}/approve`,
      { token }
    );
    assert.equal(approved.status, 200);
    assert.equal(approved.data.status, 'Approved');
    assert.match(approved.data.certificateId, /^CERT-\d{4}-\d{3}$/);
    const certId = approved.data.certificateId;

    // Double approval rejected with 409
    const doubleApprove = await request(
      baseUrl,
      'PATCH',
      `/api/admin/applications/${approveAppId}/approve`,
      { token }
    );
    assert.equal(doubleApprove.status, 409);
    console.log(`PASS: PATCH /api/admin/applications/:id/approve -> ${certId}`);

    // 3. Public verify certificate (Valid & 404)
    const verified = await request(baseUrl, 'GET', `/api/certificates/verify/${certId}`);
    assert.equal(verified.status, 200);
    assert.equal(verified.data.certificateId, certId);
    assert.equal(verified.data.name, 'Vikram Patel');
    assert.equal(verified.data.phone, '9898123456');
    assert.equal(verified.data.status, 'Valid');
    assert.ok(verified.data.issuedOn);

    const verifyMissing = await request(baseUrl, 'GET', '/api/certificates/verify/CERT-0000');
    assert.equal(verifyMissing.status, 404);
    console.log('PASS: GET /api/certificates/verify/:certificateId (200 & 404)');

    // 7. Admin reject application with optional reason
    const rejected = await request(
      baseUrl,
      'PATCH',
      `/api/admin/applications/${rejectAppId}/reject`,
      { token, body: { reason: 'Document mismatch' } }
    );
    assert.equal(rejected.status, 200);
    assert.equal(rejected.data.status, 'Rejected');
    assert.equal(rejected.data.reason, 'Document mismatch');

    const trackedRejected = await request(baseUrl, 'GET', `/api/applications/track/${rejectAppId}`);
    assert.equal(trackedRejected.status, 200);
    assert.equal(trackedRejected.data.status, 'Rejected');
    assert.equal(trackedRejected.data.rejectionReason, 'Document mismatch');
    console.log('PASS: PATCH /api/admin/applications/:id/reject');

    // 8. Admin list certificates
    const certsList = await request(baseUrl, 'GET', '/api/admin/certificates', { token });
    assert.equal(certsList.status, 200);
    assert.ok(Array.isArray(certsList.data.certificates));
    assert.ok(certsList.data.certificates.some((c) => c.certificateId === certId));
    console.log('PASS: GET /api/admin/certificates');

    // 9. Admin revoke certificate (original application stays Approved!)
    const revoked = await request(
      baseUrl,
      'GET',
      `/api/admin/certificates/${certId}/revoke`,
      { token }
    );
    assert.equal(revoked.status, 200);
    assert.equal(revoked.data.certificateId, certId);
    assert.equal(revoked.data.status, 'Revoked');

    const verifyAfterRevoke = await request(baseUrl, 'GET', `/api/certificates/verify/${certId}`);
    assert.equal(verifyAfterRevoke.status, 200);
    assert.equal(verifyAfterRevoke.data.status, 'Revoked');

    const trackAfterRevoke = await request(baseUrl, 'GET', `/api/applications/track/${approveAppId}`);
    assert.equal(trackAfterRevoke.status, 200);
    assert.equal(trackAfterRevoke.data.status, 'Approved');

    const doubleRevoke = await request(
      baseUrl,
      'GET',
      `/api/admin/certificates/${certId}/revoke`,
      { token }
    );
    assert.equal(doubleRevoke.status, 409);
    console.log('PASS: GET /api/admin/certificates/:id/revoke (application stays Approved)');

    console.log('\nAll backend tests passed.');
  } finally {
    await new Promise((resolve) => server.close(resolve));
    db.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

run().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
