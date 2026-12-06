import fs from "node:fs";
import path from "node:path";
import { Pool } from "pg";
import { PGlite } from "@electric-sql/pglite";
import {
  ConfigurationError,
  isRemotePersistenceRequired,
} from "@/lib/env-check";

export interface QueryResultRow {
  [column: string]: unknown;
}

export interface DbClient {
  query<T extends QueryResultRow = QueryResultRow>(
    sql: string,
    params?: unknown[]
  ): Promise<{ rows: T[]; rowCount: number }>;
  exec(sql: string): Promise<void>;
  close(): Promise<void>;
  readonly driver: "postgres" | "pglite";
}

function getDatabaseUrl(): string {
  const configured = process.env.DATABASE_URL?.trim() || "";
  if (isRemotePersistenceRequired()) {
    if (!configured || configured.startsWith("pglite://") || !configured.startsWith("postgres")) {
      throw new ConfigurationError(
        "Configuração inválida para Preview/Produção: persistência local (pglite) não é permitida para eventos reais na Vercel. Configure DATABASE_URL apontando para o PostgreSQL no Neon.",
        ["DATABASE_URL"],
        503
      );
    }
    return configured;
  }

  if (configured) return configured;
  return "pglite://./.data/konnexy-pg";
}

function createPgPoolClient(connectionString: string): DbClient {
  const isNeon = connectionString.includes("neon.tech");
  const pool = new Pool({
    connectionString,
    ssl: isNeon || connectionString.includes("sslmode=require")
      ? { rejectUnauthorized: false }
      : undefined,
    max: 10,
  });

  return {
    driver: "postgres",
    async query<T extends QueryResultRow = QueryResultRow>(
      sql: string,
      params: unknown[] = []
    ) {
      const res = await pool.query<T>(sql, params);
      return { rows: res.rows, rowCount: res.rowCount ?? res.rows.length };
    },
    async exec(sql: string) {
      await pool.query(sql);
    },
    async close() {
      await pool.end();
    },
  };
}

function createPgliteClient(url: string): DbClient {
  const target = url.replace(/^pglite:\/\//, "").trim();
  let instance: PGlite;
  if (!target || target === "memory" || target === ":memory:") {
    instance = new PGlite();
  } else {
    const resolvedDir = path.isAbsolute(target)
      ? target
      : path.resolve(process.cwd(), target);
    fs.mkdirSync(resolvedDir, { recursive: true });
    instance = new PGlite(resolvedDir);
  }

  return {
    driver: "pglite",
    async query<T extends QueryResultRow = QueryResultRow>(
      sql: string,
      params: unknown[] = []
    ) {
      const res = await instance.query<T>(sql, params);
      return {
        rows: res.rows,
        rowCount: res.affectedRows ?? res.rows.length,
      };
    },
    async exec(sql: string) {
      await instance.exec(sql);
    },
    async close() {
      await instance.close();
    },
  };
}

export async function runMigrationsOnClient(client: DbClient): Promise<string[]> {
  const migrationsDir = path.resolve(process.cwd(), "db", "migrations");
  if (!fs.existsSync(migrationsDir)) {
    return [];
  }

  await client.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  const appliedRes = await client.query<{ version: string }>(
    "SELECT version FROM schema_migrations ORDER BY version ASC"
  );
  const applied = new Set(appliedRes.rows.map((r) => r.version));

  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  const newlyApplied: string[] = [];

  for (const file of files) {
    if (applied.has(file)) continue;
    const sql = fs.readFileSync(path.join(migrationsDir, file), "utf8");
    await client.exec(sql);
    await client.query(
      "INSERT INTO schema_migrations (version) VALUES ($1) ON CONFLICT (version) DO NOTHING",
      [file]
    );
    newlyApplied.push(file);
  }

  return newlyApplied;
}

interface GlobalDbCache {
  client?: DbClient;
  url?: string;
  migrated?: Promise<void>;
}

const globalForDb = globalThis as unknown as { __konnexyDb?: GlobalDbCache };

export async function getDb(): Promise<DbClient> {
  const url = getDatabaseUrl();
  if (!globalForDb.__konnexyDb) {
    globalForDb.__konnexyDb = {};
  }

  const cache = globalForDb.__konnexyDb;
  if (!cache.client || cache.url !== url) {
    if (cache.client) {
      await cache.client.close().catch(() => undefined);
    }
    cache.client = url.startsWith("pglite://")
      ? createPgliteClient(url)
      : createPgPoolClient(url);
    cache.url = url;
    cache.migrated = undefined;
  }

  if (!cache.migrated) {
    const client = cache.client;
    cache.migrated = runMigrationsOnClient(client).then(() => undefined);
  }

  await cache.migrated;
  return cache.client;
}

export async function resetDbForTests(): Promise<void> {
  const cache = globalForDb.__konnexyDb;
  if (cache?.client) {
    await cache.client.close().catch(() => undefined);
  }
  globalForDb.__konnexyDb = undefined;
}
