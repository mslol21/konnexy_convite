import crypto from "node:crypto";
import { cookies } from "next/headers";
import {
  ConfigurationError,
  isRemotePersistenceRequired,
} from "@/lib/env-check";

export const OPERATOR_COOKIE_NAME = "konnexy_operator_session";
export const HOST_COOKIE_NAME = "konnexy_host_session";

const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface OperatorSession {
  role: "operator";
  email: string;
  exp: number;
}

export interface HostSession {
  role: "host";
  eventId: string;
  slug: string;
  exp: number;
}

type SessionPayload = OperatorSession | HostSession;

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET?.trim() || "";
  if (isRemotePersistenceRequired()) {
    if (secret.length < 32) {
      throw new ConfigurationError(
        "Configuração de autenticação ausente na Vercel: defina SESSION_SECRET com pelo menos 32 caracteres.",
        ["SESSION_SECRET"],
        503
      );
    }
    return secret;
  }

  if (secret.length >= 16) return secret;
  return "konnexy-dev-local-session-secret-32chars";
}

export function getOperatorCredentials(): { email: string; password: string } {
  if (isRemotePersistenceRequired()) {
    const email = process.env.OPERATOR_EMAIL?.trim().toLowerCase() || "";
    const password = process.env.OPERATOR_PASSWORD?.trim() || "";
    const missing: string[] = [];
    if (!email) missing.push("OPERATOR_EMAIL");
    if (!password) missing.push("OPERATOR_PASSWORD");
    if (missing.length > 0) {
      throw new ConfigurationError(
        `Credenciais do operador ausentes na Vercel: configure ${missing.join(", ")}.`,
        missing,
        503
      );
    }
    return { email, password };
  }

  return {
    email: (process.env.OPERATOR_EMAIL?.trim() || "operador@konnexy.com.br").toLowerCase(),
    password: process.env.OPERATOR_PASSWORD?.trim() || "konnexy2026",
  };
}

export function verifyOperatorCredentials(email: string, password: string): boolean {
  const expected = getOperatorCredentials();
  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail !== expected.email) return false;

  const a = Buffer.from(password);
  const b = Buffer.from(expected.password);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function hashSecret(plain: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(plain, salt, 32).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

export function verifySecret(plain: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, hexHash] = parts;
  try {
    const derived = crypto.scryptSync(plain, salt, 32);
    const expected = Buffer.from(hexHash, "hex");
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function generateGuestToken(): string {
  // 256-bit cryptographically random URL-safe token (~43 chars)
  return crypto.randomBytes(32).toString("base64url");
}

export function generateHostAccessCode(): string {
  // Human-shareable 8-character uppercase code (no ambiguous chars 0/O/1/I/L)
  const alphabet = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
  const bytes = crypto.randomBytes(8);
  let raw = "";
  for (let i = 0; i < 8; i += 1) {
    raw += alphabet[bytes[i] % alphabet.length];
  }
  return `${raw.slice(0, 4)}-${raw.slice(4)}`;
}

function signPayload(payload: SessionPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

function verifyToken<T extends SessionPayload>(
  token: string | undefined,
  expectedRole: T["role"]
): T | null {
  if (!token) return null;
  const dotIndex = token.indexOf(".");
  if (dotIndex <= 0) return null;

  const encoded = token.slice(0, dotIndex);
  const sig = token.slice(dotIndex + 1);
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");

  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as T;
    if (!parsed || parsed.role !== expectedRole) return null;
    if (typeof parsed.exp !== "number" || Date.now() / 1000 > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function createOperatorToken(email: string): string {
  return signPayload({
    role: "operator",
    email: email.trim().toLowerCase(),
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  });
}

export function createHostToken(eventId: string, slug: string): string {
  return signPayload({
    role: "host",
    eventId,
    slug,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  });
}

export function verifyOperatorToken(token: string | undefined): OperatorSession | null {
  return verifyToken<OperatorSession>(token, "operator");
}

export function verifyHostToken(token: string | undefined): HostSession | null {
  return verifyToken<HostSession>(token, "host");
}

export async function getOperatorSession(): Promise<OperatorSession | null> {
  const store = await cookies();
  return verifyOperatorToken(store.get(OPERATOR_COOKIE_NAME)?.value);
}

export async function getHostSession(): Promise<HostSession | null> {
  const store = await cookies();
  return verifyHostToken(store.get(HOST_COOKIE_NAME)?.value);
}

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_APP_URL?.startsWith("https://"),
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}
