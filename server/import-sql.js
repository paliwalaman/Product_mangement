import "dotenv/config";
import fs from "fs/promises";
import mysql from "mysql2/promise";

const filePath = process.argv[2] || process.env.SQL_FILE;
if (!filePath) {
  console.error("Usage: node import-sql.js <path-to-sql-file>");
  process.exit(2);
}

const host = process.env.DB_HOST || "127.0.0.1";
const port = Number(process.env.DB_PORT || 3306);
const user = process.env.DB_USER || "root";
const password = process.env.DB_PASSWORD || "";
const database = process.env.DB_NAME || "brands";

try {
  const sql = await fs.readFile(filePath, "utf8");
  let conn = await mysql.createConnection({
    host,
    port,
    user,
    password,
    multipleStatements: true
  });
  console.log(`Connected to MySQL at ${host}:${port}`);

  // Ensure target DB exists
  await conn.query(
    `CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
  );
  await conn.query(`USE \`${database}\`;`);

  console.log(`Running SQL file: ${filePath}`);
  try {
    // Try running whole file first
    await conn.query(sql);
    console.log("SQL import completed successfully (single query).");
    await conn.end();
    process.exit(0);
  } catch (err) {
    console.warn(
      "Single-query import failed, attempting chunked import:",
      err.message || err
    );
    // ensure the connection is reset before continuing
    try {
      await conn.end();
    } catch (_) {}
    // create a fresh connection for chunked execution
    conn = await mysql.createConnection({
      host,
      port,
      user,
      password,
      multipleStatements: true
    });
    await conn.query(`USE \`${database}\`;`);
    // Remove mysql-specific DELIMITER statements (if any)
    const cleaned = sql.replace(/DELIMITER\s+[^\n]+\n/g, "");
    const statements = cleaned
      .split(/;\s*\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    console.log("Parsed", statements.length, "statements from SQL file");

    // Helper to execute an array of SQL strings sequentially
    async function execSequential(arr) {
      for (const stmt of arr) {
        if (!stmt) continue;
        await conn.query(stmt);
      }
    }

    // Ensure common timestamp columns exist to match dump expectations
    try {
      await conn.query(
        "ALTER TABLE brands ADD COLUMN IF NOT EXISTS created_at TIMESTAMP NOT NULL DEFAULT current_timestamp()"
      );
      await conn.query(
        "ALTER TABLE categories ADD COLUMN IF NOT EXISTS created_at TIMESTAMP NOT NULL DEFAULT current_timestamp()"
      );
      await conn.query(
        "ALTER TABLE models ADD COLUMN IF NOT EXISTS created_at TIMESTAMP NOT NULL DEFAULT current_timestamp()"
      );
      await conn.query(
        "ALTER TABLE products ADD COLUMN IF NOT EXISTS created_at TIMESTAMP NOT NULL DEFAULT current_timestamp()"
      );
      await conn.query(
        "ALTER TABLE product_categories ADD COLUMN IF NOT EXISTS id INT NULL"
      );
    } catch (e) {
      console.warn(
        "Could not alter tables to add created_at columns (may be fine):",
        e.message?.slice(0, 200)
      );
    }

    // Disable foreign key checks during import to allow out-of-order inserts
    try {
      await conn.query("SET FOREIGN_KEY_CHECKS=0");
    } catch (e) {
      /* ignore */
    }

    // Process statements, splitting large multi-row INSERTs if necessary
    let processed = 0;
    let stmtIndex = 0;
    for (const stmt of statements) {
      if (/^INSERT INTO\s+`[^`]+`/i.test(stmt) && /\)\s*,\s*\(/.test(stmt)) {
        const headerMatch = stmt.match(
          /^INSERT INTO\s+`[^`]+`\s*\([^\)]+\)\s*VALUES\s*/i
        );
        if (!headerMatch) {
          await conn.query(stmt + ";");
          processed++;
          continue;
        }
        const header = headerMatch[0];
        const body = stmt.slice(header.length);
        // split rows on '),(' separators (robust to whitespace)
        const rows = body
          .replace(/\)\s*,\s*\(/g, ")\n--SPLIT--\n(")
          .split("--SPLIT--")
          .map((r) => r.trim())
          .filter(Boolean);
        const rowBatch = 200; // rows per INSERT
        for (let i = 0; i < rows.length; i += rowBatch) {
          const batchRows = rows.slice(i, i + rowBatch).join(",\n");
          const q = header + batchRows + ";";
          try {
            await conn.query(q);
          } catch (e) {
            if (
              e &&
              (e.code === "ER_TABLE_EXISTS_ERROR" ||
                /already exists/i.test(e.message) ||
                /Duplicate entry/i.test(e.message))
            ) {
              console.warn(
                "Non-fatal error during INSERT batch (ignored):",
                e.message?.slice(0, 200)
              );
              continue;
            }
            console.error(
              "Failed on INSERT batch at statement",
              stmtIndex,
              "snippet:",
              q.slice(0, 200)
            );
            throw e;
          }
        }
        processed++;
      } else {
        try {
          await conn.query(stmt + ";");
        } catch (e) {
          if (
            e &&
            (e.code === "ER_TABLE_EXISTS_ERROR" ||
              /already exists/i.test(e.message) ||
              /Duplicate entry/i.test(e.message) ||
              /multiple primary key/i.test(e.message))
          ) {
            console.warn(
              "Non-fatal error during statement (ignored):",
              e.message?.slice(0, 200)
            );
            stmtIndex++;
            processed++;
            continue;
          }
          console.error(
            "Failed on statement",
            stmtIndex,
            "snippet:",
            (stmt + ";").slice(0, 200)
          );
          throw e;
        }
        processed++;
      }
      stmtIndex++;
      if (processed % 20 === 0)
        console.log(`Imported ${processed} statements so far...`);
    }
    console.log(`Imported ${processed} statements in total.`);
    try {
      await conn.query("SET FOREIGN_KEY_CHECKS=1");
    } catch (e) {
      /* ignore */
    }
    console.log("SQL import completed successfully (chunked).");
  }
  await conn.end();
  process.exit(0);
} catch (err) {
  console.error("SQL import failed:", err.message || err);
  process.exit(1);
}
