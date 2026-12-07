export class ConfigurationError extends Error {
  readonly missingVariables: string[];
  readonly statusCode: number;

  constructor(message: string, missingVariables: string[] = [], statusCode = 503) {
    super(message);
    this.name = "ConfigurationError";
    this.missingVariables = missingVariables;
    this.statusCode = statusCode;
  }
}

export interface RuntimeConfigReport {
  environment: "vercel-production" | "vercel-preview" | "local";
  isRemoteRequired: boolean;
  ok: boolean;
  missingVariables: string[];
  issues: string[];
  databaseMode: "postgres" | "pglite" | "unconfigured";
  storageMode: "vercel-blob" | "s3" | "local" | "unconfigured";
  publicBaseUrl: string;
  publicBaseUrlSource: "NEXT_PUBLIC_APP_URL" | "VERCEL_URL" | "localhost";
}

/**
 * Returns true when running on Vercel (Preview or Production) or when
 * REQUIRE_REMOTE_PERSISTENCE="true" is explicitly enabled.
 * In these environments, local PGlite / local filesystem uploads / default dev auth
 * MUST be rejected for real events.
 */
export function isRemotePersistenceRequired(): boolean {
  if (process.env.REQUIRE_REMOTE_PERSISTENCE === "true") return true;
  if (process.env.VERCEL === "1") return true;
  const vercelEnv = process.env.VERCEL_ENV?.trim().toLowerCase();
  return vercelEnv === "preview" || vercelEnv === "production";
}

export function resolvePublicAppBaseUrl(requestOrigin?: string): {
  url: string;
  source: "NEXT_PUBLIC_APP_URL" | "VERCEL_URL" | "localhost";
} {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/+$/, "");
  const vercelUrl = process.env.VERCEL_URL?.trim().replace(/^https?:\/\//, "").replace(/\/+$/, "");
  const vercelEnv = process.env.VERCEL_ENV?.trim().toLowerCase();

  // On Vercel Preview, prefer the current preview deployment URL if NEXT_PUBLIC_APP_URL
  // is unset or points to localhost so WhatsApp links always point to the Preview URL.
  if (vercelEnv === "preview") {
    if (configured && !configured.includes("localhost") && !configured.includes("127.0.0.1")) {
      return { url: configured, source: "NEXT_PUBLIC_APP_URL" };
    }
    if (vercelUrl) {
      return { url: `https://${vercelUrl}`, source: "VERCEL_URL" };
    }
  }

  if (configured) {
    return { url: configured, source: "NEXT_PUBLIC_APP_URL" };
  }

  if (vercelUrl) {
    return { url: `https://${vercelUrl}`, source: "VERCEL_URL" };
  }

  if (requestOrigin) {
    return { url: requestOrigin.replace(/\/+$/, ""), source: "localhost" };
  }

  return { url: "http://localhost:3000", source: "localhost" };
}

/**
 * Inspects required configuration WITHOUT exposing any secret values.
 */
export function inspectRuntimeConfiguration(): RuntimeConfigReport {
  const vercelEnv = process.env.VERCEL_ENV?.trim().toLowerCase();
  const environment: RuntimeConfigReport["environment"] =
    vercelEnv === "production"
      ? "vercel-production"
      : vercelEnv === "preview" || process.env.VERCEL === "1"
        ? "vercel-preview"
        : "local";

  const isRemoteRequired = isRemotePersistenceRequired();
  const missing = new Set<string>();
  const issues: string[] = [];

  // 1. Database check (Neon / PostgreSQL)
  const dbUrl = process.env.DATABASE_URL?.trim() || "";
  let databaseMode: RuntimeConfigReport["databaseMode"] = "unconfigured";

  if (dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://")) {
    databaseMode = "postgres";
  } else if (dbUrl.startsWith("pglite://") || (!dbUrl && !isRemoteRequired)) {
    databaseMode = "pglite";
  }

  if (isRemoteRequired) {
    if (!dbUrl) {
      missing.add("DATABASE_URL");
      issues.push(
        "Banco PostgreSQL/Neon ausente: configure DATABASE_URL com uma string postgresql:// de homologação/produção."
      );
    } else if (dbUrl.startsWith("pglite://") || !dbUrl.startsWith("postgres")) {
      missing.add("DATABASE_URL");
      issues.push(
        "Persistência local (pglite) não é permitida em ambiente Preview/Produção na Vercel. Configure DATABASE_URL apontando para o PostgreSQL no Neon."
      );
    }
  }

  // 2. Object Storage check (Vercel Blob or S3 / Cloudflare R2)
  const storageDriver = process.env.STORAGE_DRIVER?.trim().toLowerCase() || "";
  const hasVercelBlobToken = Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
  const s3Vars = [
    "S3_BUCKET",
    "S3_ACCESS_KEY_ID",
    "S3_SECRET_ACCESS_KEY",
    "S3_PUBLIC_URL",
  ] as const;

  let storageMode: RuntimeConfigReport["storageMode"] = "unconfigured";
  if (
    (storageDriver === "vercel-blob" || !storageDriver) &&
    hasVercelBlobToken
  ) {
    storageMode = "vercel-blob";
  } else if (storageDriver === "s3") {
    storageMode = "s3";
  } else if (storageDriver === "local" || (!storageDriver && !isRemoteRequired)) {
    storageMode = "local";
  }

  if (isRemoteRequired) {
    if (storageMode === "vercel-blob") {
      // Valid remote object storage via Vercel Blob
    } else if (storageDriver === "s3") {
      for (const key of s3Vars) {
        if (!process.env[key]?.trim()) {
          missing.add(key);
        }
      }
      if (s3Vars.some((k) => !process.env[k]?.trim())) {
        issues.push(
          "Variáveis de armazenamento S3/R2 incompletas (verifique S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY, S3_PUBLIC_URL e S3_ENDPOINT para R2)."
        );
      }
    } else {
      missing.add("BLOB_READ_WRITE_TOKEN");
      issues.push(
        'Armazenamento local não é permitido em Preview/Produção na Vercel. Conecte o Vercel Blob (BLOB_READ_WRITE_TOKEN) ou configure STORAGE_DRIVER="s3" com credenciais S3/R2.'
      );
    }
  }

  // 3. Authentication check
  if (isRemoteRequired) {
    if (!process.env.OPERATOR_EMAIL?.trim()) {
      missing.add("OPERATOR_EMAIL");
    }
    if (!process.env.OPERATOR_PASSWORD?.trim()) {
      missing.add("OPERATOR_PASSWORD");
    }
    const secret = process.env.SESSION_SECRET?.trim() || "";
    if (secret.length < 32) {
      missing.add("SESSION_SECRET");
      issues.push(
        "SESSION_SECRET deve estar definida com pelo menos 32 caracteres aleatórios em Preview/Produção."
      );
    }
    if (!process.env.OPERATOR_EMAIL?.trim() || !process.env.OPERATOR_PASSWORD?.trim()) {
      issues.push(
        "Defina OPERATOR_EMAIL e OPERATOR_PASSWORD no ambiente Preview/Produção (credenciais padrão locais são bloqueadas)."
      );
    }
  }

  const baseUrlInfo = resolvePublicAppBaseUrl();

  return {
    environment,
    isRemoteRequired,
    ok: missing.size === 0 && issues.length === 0,
    missingVariables: Array.from(missing),
    issues,
    databaseMode,
    storageMode,
    publicBaseUrl: baseUrlInfo.url,
    publicBaseUrlSource: baseUrlInfo.source,
  };
}
