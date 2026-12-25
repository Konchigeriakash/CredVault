const http = require('node:http');
const { PORT, MAX_BODY_BYTES } = require('./config');
const { createDatabase } = require('./db');
const { verifyPassword, createToken, verifyToken, extractBearerToken } = require('./auth');
const {
  normalizeId,
  validateApplicationInput,
  validateLoginInput,
} = require('./validation');

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;

    req.on('data', (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY_BYTES) {
        const err = new Error('Request body too large');
        err.statusCode = 413;
        req.destroy(err);
        reject(err);
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        const err = new Error('Invalid JSON payload');
        err.statusCode = 400;
        reject(err);
      }
    });

    req.on('error', reject);
  });
}

function requireAdmin(req, res) {
  const token = extractBearerToken(req);
  if (!token) {
    sendJson(res, 401, { success: false, message: 'Missing Authorization Bearer token' });
    return null;
  }
  const payload = verifyToken(token);
  if (!payload) {
    sendJson(res, 401, { success: false, message: 'Invalid or expired token' });
    return null;
  }
  return payload;
}

function createServer(db) {
  return http.createServer(async (req, res) => {
    const method = req.method || 'GET';
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname.replace(/\/+$/, '') || '/';

    if (method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      });
      res.end();
      return;
    }

    try {
      // Health check
      if (method === 'GET' && pathname === '/api/health') {
        sendJson(res, 200, { status: 'ok', database: 'sqlite' });
        return;
      }

      // 1. Request Certificate
      if (method === 'POST' && pathname === '/api/applications') {
        const body = await readJsonBody(req);
        const { valid, errors, data } = validateApplicationInput(body);
        if (!valid) {
          sendJson(res, 400, {
            success: false,
            message: 'Validation failed',
            errors,
          });
          return;
        }

        const created = db.createApplication(data);
        sendJson(res, 201, {
          success: true,
          message: 'Application submitted successfully',
          applicationId: created.applicationId,
          status: created.status,
        });
        return;
      }

      // 2. Track Application
      const trackMatch = pathname.match(/^\/api\/applications\/track\/([^/]+)$/);
      if (method === 'GET' && trackMatch) {
        const applicationId = normalizeId(trackMatch[1]);
        const record = db.trackApplication(applicationId);
        if (!record) {
          sendJson(res, 404, {
            success: false,
            message: `Application "${applicationId}" not found`,
          });
          return;
        }
        sendJson(res, 200, {
          applicationId: record.applicationId,
          name: record.name,
          status: record.status,
          submittedAt: record.submittedAt,
          ...(record.rejectionReason ? { rejectionReason: record.rejectionReason } : {}),
        });
        return;
      }

      // 3. Verify Certificate
      const verifyMatch = pathname.match(/^\/api\/certificates\/verify\/([^/]+)$/);
      if (method === 'GET' && verifyMatch) {
        const certificateId = normalizeId(verifyMatch[1]);
        const record = db.verifyCertificate(certificateId);
        if (!record) {
          sendJson(res, 404, {
            success: false,
            message: `Certificate "${certificateId}" not found`,
          });
          return;
        }
        sendJson(res, 200, {
          certificateId: record.certificateId,
          name: record.name,
          phone: record.phone,
          issuedOn: record.issuedOn,
          status: record.status,
        });
        return;
      }

      // 4. Admin Login
      if (method === 'POST' && pathname === '/api/admin/login') {
        const body = await readJsonBody(req);
        const { valid, errors, data } = validateLoginInput(body);
        if (!valid) {
          sendJson(res, 400, {
            success: false,
            message: 'Validation failed',
            errors,
          });
          return;
        }

        const admin = db.findAdmin(data.username);
        if (!admin || !verifyPassword(data.password, admin.password)) {
          sendJson(res, 401, {
            success: false,
            message: 'Invalid username or password',
          });
          return;
        }

        const token = createToken(admin.username);
        sendJson(res, 200, {
          success: true,
          message: 'Login successful',
          token,
        });
        return;
      }

      // 5. Admin List Applications
      if (method === 'GET' && pathname === '/api/admin/applications') {
        if (!requireAdmin(req, res)) return;
        const applications = db.listApplications();
        sendJson(res, 200, { success: true, applications });
        return;
      }

      // 6. Admin Approve Application
      const approveMatch = pathname.match(/^\/api\/admin\/applications\/([^/]+)\/approve$/);
      if (method === 'PATCH' && approveMatch) {
        if (!requireAdmin(req, res)) return;
        const applicationId = normalizeId(approveMatch[1]);
        const result = db.approveApplication(applicationId);

        if (result.error === 'NOT_FOUND') {
          sendJson(res, 404, {
            success: false,
            message: `Application "${applicationId}" not found`,
          });
          return;
        }
        if (result.error === 'INVALID_STATE') {
          sendJson(res, 409, {
            success: false,
            message: `Application "${applicationId}" is already ${result.status}`,
          });
          return;
        }

        sendJson(res, 200, {
          success: true,
          message: 'Application approved and certificate issued',
          applicationId: result.applicationId,
          status: result.status,
          certificateId: result.certificateId,
        });
        return;
      }

      // 7. Admin Reject Application
      const rejectMatch = pathname.match(/^\/api\/admin\/applications\/([^/]+)\/reject$/);
      if (method === 'PATCH' && rejectMatch) {
        if (!requireAdmin(req, res)) return;
        const body = await readJsonBody(req);
        const applicationId = normalizeId(rejectMatch[1]);
        const result = db.rejectApplication(applicationId, body?.reason);

        if (result.error === 'NOT_FOUND') {
          sendJson(res, 404, {
            success: false,
            message: `Application "${applicationId}" not found`,
          });
          return;
        }
        if (result.error === 'INVALID_STATE') {
          sendJson(res, 409, {
            success: false,
            message: `Application "${applicationId}" is already ${result.status}`,
          });
          return;
        }

        sendJson(res, 200, {
          success: true,
          message: 'Application rejected',
          applicationId: result.applicationId,
          status: result.status,
          ...(result.reason ? { reason: result.reason } : {}),
        });
        return;
      }

      // 8. Admin List Certificates
      if (method === 'GET' && pathname === '/api/admin/certificates') {
        if (!requireAdmin(req, res)) return;
        const certificates = db.listCertificates();
        sendJson(res, 200, { success: true, certificates });
        return;
      }

      // 9. Admin Revoke Certificate
      const revokeMatch = pathname.match(/^\/api\/admin\/certificates\/([^/]+)\/revoke$/);
      if (method === 'GET' && revokeMatch) {
        if (!requireAdmin(req, res)) return;
        const certificateId = normalizeId(revokeMatch[1]);
        const result = db.revokeCertificate(certificateId);

        if (result.error === 'NOT_FOUND') {
          sendJson(res, 404, {
            success: false,
            message: `Certificate "${certificateId}" not found`,
          });
          return;
        }
        if (result.error === 'ALREADY_REVOKED') {
          sendJson(res, 409, {
            success: false,
            message: `Certificate "${certificateId}" is already revoked`,
          });
          return;
        }

        sendJson(res, 200, {
          success: true,
          message: 'Certificate revoked',
          certificateId: result.certificateId,
          status: result.status,
        });
        return;
      }

      sendJson(res, 404, { success: false, message: 'Route not found' });
    } catch (err) {
      const status = err && typeof err.statusCode === 'number' ? err.statusCode : 500;
      const message = status < 500 ? err.message : 'Internal server error';
      if (status >= 500) {
        console.error(err);
      }
      sendJson(res, status, { success: false, message });
    }
  });
}

if (require.main === module) {
  const db = createDatabase();
  const server = createServer(db);

  server.listen(PORT, () => {
    console.log(`CredVault backend listening on http://localhost:${PORT}`);
  });

  const shutdown = () => {
    server.close(() => {
      db.close();
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

module.exports = { createServer };
