const mysql = require('mysql2/promise');
require('dotenv').config();

(async function run() {
  const host = process.env.DB_HOST || '127.0.0.1';
  const user = process.env.DB_USER || 'root';
  const password = process.env.DB_PASS || '';

  const conn = await mysql.createConnection({ host, user, password });
  console.log(`Connected to MySQL at ${host}`);

  try {
    await conn.query('DROP DATABASE IF EXISTS brands');
    console.log('Dropped database brands (if existed)');
    await conn.query("CREATE DATABASE brands CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
    console.log('Created database brands');
  } catch (e) {
    console.error('DB recreate failed:', e.message);
    process.exitCode = 1;
  } finally {
    await conn.end();
  }
})();
