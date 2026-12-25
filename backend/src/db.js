const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const {
  DB_PATH,
  ADMIN_USERNAME,
  ADMIN_PASSWORD,
  SEED_SAMPLE_DATA,
} = require('./config');
const { hashPassword } = require('./auth');

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function createDatabase(dbPath = DB_PATH) {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);

  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA journal_mode = WAL;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS Applications (
      applicationId TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      gender TEXT NOT NULL CHECK (gender IN ('Male', 'Female', 'Other')),
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected')),
      rejectionReason TEXT,
      submittedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS Certificates (
      certificateId TEXT PRIMARY KEY,
      applicationId TEXT NOT NULL UNIQUE,
      issuedOn TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Valid' CHECK (status IN ('Valid', 'Revoked')),
      FOREIGN KEY (applicationId) REFERENCES Applications(applicationId)
    );

    CREATE TABLE IF NOT EXISTS Admins (
      username TEXT PRIMARY KEY,
      password TEXT NOT NULL
    );
  `);

  const existingAdmin = db
    .prepare('SELECT username FROM Admins WHERE username = ?')
    .get(ADMIN_USERNAME);

  if (!existingAdmin) {
    db.prepare('INSERT INTO Admins (username, password) VALUES (?, ?)').run(
      ADMIN_USERNAME,
      hashPassword(ADMIN_PASSWORD)
    );
  }

  if (SEED_SAMPLE_DATA) {
    const { count } = db.prepare('SELECT COUNT(*) AS count FROM Applications').get();
    if (count === 0) {
      seedSampleRecords(db);
    }
  }

  function nextApplicationId() {
    const rows = db.prepare('SELECT applicationId FROM Applications').all();
    let maxNum = 0;
    for (const row of rows) {
      const match = String(row.applicationId).match(/(\d+)$/);
      if (match) maxNum = Math.max(maxNum, Number.parseInt(match[1], 10));
    }
    return `APP-${String(maxNum + 1).padStart(4, '0')}`;
  }

  function nextCertificateId() {
    const year = new Date().getFullYear();
    const rows = db.prepare('SELECT certificateId FROM Certificates').all();
    let maxNum = 0;
    for (const row of rows) {
      const match = String(row.certificateId).match(/(\d+)$/);
      if (match) maxNum = Math.max(maxNum, Number.parseInt(match[1], 10));
    }
    return `CERT-${year}-${String(maxNum + 1).padStart(3, '0')}`;
  }

  return {
    raw: db,

    findAdmin(username) {
      return db
        .prepare('SELECT username, password FROM Admins WHERE username = ?')
        .get(username);
    },

    createApplication({ name, phone, gender, city, state }) {
      const applicationId = nextApplicationId();
      const submittedAt = todayISO();
      db.prepare(
        `INSERT INTO Applications
          (applicationId, name, phone, gender, city, state, status, rejectionReason, submittedAt)
         VALUES (?, ?, ?, ?, ?, ?, 'Pending', NULL, ?)`
      ).run(applicationId, name, phone, gender, city, state, submittedAt);

      return {
        applicationId,
        name,
        phone,
        gender,
        city,
        state,
        status: 'Pending',
        rejectionReason: null,
        submittedAt,
      };
    },

    trackApplication(applicationId) {
      return db
        .prepare(
          `SELECT applicationId, name, status, rejectionReason, submittedAt
           FROM Applications
           WHERE applicationId = ?`
        )
        .get(applicationId);
    },

    verifyCertificate(certificateId) {
      return db
        .prepare(
          `SELECT c.certificateId, a.name, a.phone, c.issuedOn, c.status
           FROM Certificates c
           INNER JOIN Applications a ON a.applicationId = c.applicationId
           WHERE c.certificateId = ?`
        )
        .get(certificateId);
    },

    listApplications() {
      return db
        .prepare(
          `SELECT applicationId, name, phone, gender, city, state, status, rejectionReason, submittedAt
           FROM Applications
           ORDER BY submittedAt DESC, applicationId DESC`
        )
        .all();
    },

    approveApplication(applicationId) {
      db.exec('BEGIN IMMEDIATE');
      try {
        const app = db
          .prepare('SELECT applicationId, status FROM Applications WHERE applicationId = ?')
          .get(applicationId);

        if (!app) {
          db.exec('ROLLBACK');
          return { error: 'NOT_FOUND' };
        }
        if (app.status !== 'Pending') {
          db.exec('ROLLBACK');
          return { error: 'INVALID_STATE', status: app.status };
        }

        const certificateId = nextCertificateId();
        const issuedOn = todayISO();

        db.prepare(
          `UPDATE Applications
           SET status = 'Approved', rejectionReason = NULL
           WHERE applicationId = ?`
        ).run(applicationId);

        db.prepare(
          `INSERT INTO Certificates (certificateId, applicationId, issuedOn, status)
           VALUES (?, ?, ?, 'Valid')`
        ).run(certificateId, applicationId, issuedOn);

        db.exec('COMMIT');
        return { applicationId, status: 'Approved', certificateId, issuedOn };
      } catch (err) {
        try {
          db.exec('ROLLBACK');
        } catch {
          // ignore rollback error
        }
        throw err;
      }
    },

    rejectApplication(applicationId, reason = null) {
      const app = db
        .prepare('SELECT applicationId, status FROM Applications WHERE applicationId = ?')
        .get(applicationId);

      if (!app) return { error: 'NOT_FOUND' };
      if (app.status !== 'Pending') return { error: 'INVALID_STATE', status: app.status };

      const cleanReason =
        typeof reason === 'string' && reason.trim().length > 0 ? reason.trim() : null;

      db.prepare(
        `UPDATE Applications
         SET status = 'Rejected', rejectionReason = ?
         WHERE applicationId = ?`
      ).run(cleanReason, applicationId);

      return { applicationId, status: 'Rejected', reason: cleanReason };
    },

    listCertificates() {
      return db
        .prepare(
          `SELECT c.certificateId, c.applicationId, a.name, a.phone, a.city, a.state, c.issuedOn, c.status
           FROM Certificates c
           INNER JOIN Applications a ON a.applicationId = c.applicationId
           ORDER BY c.issuedOn DESC, c.certificateId DESC`
        )
        .all();
    },

    revokeCertificate(certificateId) {
      const cert = db
        .prepare('SELECT certificateId, status FROM Certificates WHERE certificateId = ?')
        .get(certificateId);

      if (!cert) return { error: 'NOT_FOUND' };
      if (cert.status === 'Revoked') return { error: 'ALREADY_REVOKED' };

      db.prepare("UPDATE Certificates SET status = 'Revoked' WHERE certificateId = ?").run(
        certificateId
      );

      return { certificateId, status: 'Revoked' };
    },

    close() {
      db.close();
    },
  };
}

function seedSampleRecords(db) {
  const insertApp = db.prepare(
    `INSERT INTO Applications
      (applicationId, name, phone, gender, city, state, status, rejectionReason, submittedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const insertCert = db.prepare(
    `INSERT INTO Certificates (certificateId, applicationId, issuedOn, status)
     VALUES (?, ?, ?, ?)`
  );

  db.exec('BEGIN IMMEDIATE');
  try {
    insertApp.run('APP-0001', 'Aarav Sharma', '9876543210', 'Male', 'Bengaluru', 'Karnataka', 'Approved', null, '2026-12-16');
    insertApp.run('APP-0002', 'Priya Nair', '9845011223', 'Female', 'Kochi', 'Kerala', 'Approved', null, '2026-12-17');
    insertApp.run('APP-0003', 'Rohan Verma', '9711223344', 'Male', 'Jaipur', 'Rajasthan', 'Rejected', 'Incomplete address details', '2026-12-18');
    insertApp.run('APP-0004', 'Ananya Deshmukh', '9822334455', 'Female', 'Pune', 'Maharashtra', 'Pending', null, '2026-12-22');

    insertCert.run('CERT-2026-001', 'APP-0001', '2026-12-18', 'Valid');
    insertCert.run('CERT-2026-002', 'APP-0002', '2026-12-19', 'Revoked');
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

module.exports = { createDatabase };
