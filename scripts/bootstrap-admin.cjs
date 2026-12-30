const fs = require('node:fs');
const crypto = require('node:crypto');
const { promisify } = require('node:util');
const mysql = require('mysql2/promise');

const scrypt = promisify(crypto.scrypt);

function loadLocalEnv() {
  const file = fs.readFileSync('.env.local', 'utf8');
  for (const line of file.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)=(.*)\s*$/);
    if (!match || process.env[match[1]] !== undefined) continue;
    process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2');
  }
}

async function main() {
  loadLocalEnv();
  const { MYSQL_HOST, MYSQL_PORT, MYSQL_USER, MYSQL_PASSWORD, MYSQL_DATABASE, ADMIN_USERNAME, ADMIN_PASSWORD } = process.env;
  if (!MYSQL_HOST || !MYSQL_USER || !MYSQL_DATABASE || !ADMIN_USERNAME || !ADMIN_PASSWORD) {
    throw new Error('Set MySQL and ADMIN_USERNAME/ADMIN_PASSWORD values in .env.local first.');
  }
  if (ADMIN_PASSWORD.length < 16) throw new Error('ADMIN_PASSWORD must be at least 16 characters.');

  const salt = crypto.randomBytes(16).toString('base64url');
  const derived = await scrypt(ADMIN_PASSWORD, salt, 64);
  const passwordHash = `scrypt$${salt}$${Buffer.from(derived).toString('base64url')}`;
  const connection = await mysql.createConnection({
    host: MYSQL_HOST,
    port: Number(MYSQL_PORT || 3306),
    user: MYSQL_USER,
    password: MYSQL_PASSWORD || '',
    database: MYSQL_DATABASE,
  });
  try {
    await connection.execute(
      "INSERT INTO users (username, password_hash, role, is_active) VALUES (?, ?, 'admin', 1) ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), role = 'admin', is_active = 1",
      [ADMIN_USERNAME, passwordHash],
    );
    console.log(`Admin user '${ADMIN_USERNAME}' is ready in ${MYSQL_DATABASE}.users.`);
  } finally {
    await connection.end();
  }
}

main().catch(error => {
  console.error(`Admin seed failed: ${error.message}`);
  process.exitCode = 1;
});
