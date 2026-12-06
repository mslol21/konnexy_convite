import fs from "node:fs";
import path from "node:path";
import { Pool } from "pg";
import { PGlite } from "@electric-sql/pglite";

const migrationsDir = path.resolve(process.cwd(), "db", "migrations");
const url = (process.env.DATABASE_URL || "pglite://./.data/konnexy-pg").trim();

async function main() {
  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  if (url.startsWith("pglite://")) {
    const target = url.replace(/^pglite:\/\//, "").trim() || "./.data/konnexy-pg";
    const resolved = path.isAbsolute(target) ? target : path.resolve(process.cwd(), target);
    fs.mkdirSync(resolved, { recursive: true });
    const db = new PGlite(resolved);
    try {
      await db.exec(
        "CREATE TABLE IF NOT EXISTS schema_migrations (version TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW());"
      );
      const { rows } = await db.query("SELECT version FROM schema_migrations");
      const applied = new Set(rows.map((r) => r.version));
      for (const file of files) {
        if (applied.has(file)) continue;
        const sql = fs.readFileSync(path.join(migrationsDir, file), "utf8");
        await db.exec(sql);
        await db.query("INSERT INTO schema_migrations (version) VALUES ($1)", [file]);
        console.log(`[pglite] Applied migration: ${file}`);
      }
      console.log("[pglite] Migrations up to date.");
    } finally {
      await db.close();
    }
    return;
  }

  const pool = new Pool({
    connectionString: url,
    ssl:
      url.includes("neon.tech") || url.includes("sslmode=require")
        ? { rejectUnauthorized: false }
        : undefined,
  });

  try {
    await pool.query(
      "CREATE TABLE IF NOT EXISTS schema_migrations (version TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW());"
    );
    const { rows } = await pool.query("SELECT version FROM schema_migrations");
    const applied = new Set(rows.map((r) => r.version));
    for (const file of files) {
      if (applied.has(file)) continue;
      const sql = fs.readFileSync(path.join(migrationsDir, file), "utf8");
      await pool.query(sql);
      await pool.query("INSERT INTO schema_migrations (version) VALUES ($1)", [file]);
      console.log(`[postgres] Applied migration: ${file}`);
    }
    console.log("[postgres] Migrations up to date.");
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
