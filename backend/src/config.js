const path = require('node:path');
const crypto = require('node:crypto');

const PORT = Number.parseInt(process.env.PORT || '5000', 10);
const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'credvault.db');
const TOKEN_SECRET = process.env.TOKEN_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_SECONDS = Number.parseInt(process.env.TOKEN_TTL_SECONDS || '86400', 10);
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin';
const SEED_SAMPLE_DATA = process.env.SEED_SAMPLE_DATA !== 'false';
const MAX_BODY_BYTES = 1024 * 1024;

module.exports = {
  PORT,
  DB_PATH,
  TOKEN_SECRET,
  TOKEN_TTL_SECONDS,
  ADMIN_USERNAME,
  ADMIN_PASSWORD,
  SEED_SAMPLE_DATA,
  MAX_BODY_BYTES,
};
