import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getDb } from "./db";

const DEFAULT_ADMIN_USERNAME = process.env.ADMIN_USER || "admin";
const DEFAULT_ADMIN_PASSWORD = process.env.ADMIN_PASS || "NewPoliticalEra@2026";
const AUTH_SECRET = process.env.AUTH_SECRET || "npe-editorial-secret-key-2026-change-in-prod";
export const SESSION_COOKIE_NAME = "npe_admin_session";

function signPayload(payload: string): string {
  return crypto.createHmac("sha256", AUTH_SECRET).update(payload).digest("hex");
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPasswordHash(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const hashBuf = Buffer.from(hash, "hex");
  if (derived.length !== hashBuf.length) return false;
  return crypto.timingSafeEqual(derived, hashBuf);
}

export function getStoredAdminUsername(): string {
  try {
    const db = getDb();
    const row = db
      .prepare("SELECT value FROM admin_settings WHERE key = 'admin_username'")
      .get() as { value: string } | undefined;
    return row?.value || DEFAULT_ADMIN_USERNAME;
  } catch {
    return DEFAULT_ADMIN_USERNAME;
  }
}

export function verifyCredentials(username: string, password: string): boolean {
  const expectedUser = getStoredAdminUsername();
  if (username !== expectedUser) return false;

  try {
    const db = getDb();
    const row = db
      .prepare("SELECT value FROM admin_settings WHERE key = 'admin_password_hash'")
      .get() as { value: string } | undefined;

    if (row?.value) {
      return verifyPasswordHash(password, row.value);
    }
  } catch {
    // fallback to default if DB read fails
  }

  return password === DEFAULT_ADMIN_PASSWORD;
}

export function updateAdminCredentials(
  currentPassword: string,
  newPassword: string,
  newUsername?: string
): { ok: boolean; error?: string; username?: string } {
  const currentUser = getStoredAdminUsername();
  if (!verifyCredentials(currentUser, currentPassword)) {
    return { ok: false, error: "Current password is incorrect." };
  }

  if (newPassword.length < 8) {
    return { ok: false, error: "New password must be at least 8 characters long." };
  }

  const finalUsername = (newUsername || "").trim() || currentUser;
  const db = getDb();
  const upsert = db.prepare(
    "INSERT INTO admin_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
  );

  const tx = db.transaction(() => {
    upsert.run("admin_username", finalUsername);
    upsert.run("admin_password_hash", hashPassword(newPassword));
  });
  tx();

  return { ok: true, username: finalUsername };
}

export function createSessionToken(username: string): string {
  const expiresAt = Date.now() + 1000 * 60 * 60 * 24 * 7; // 7 days
  const payload = `${username}:${expiresAt}`;
  const signature = signPayload(payload);
  return Buffer.from(`${payload}:${signature}`).toString("base64url");
}

export function verifySessionToken(token: string | undefined): { valid: boolean; username?: string } {
  if (!token) return { valid: false };
  try {
    const decoded = Buffer.from(token, "base64url").toString("utf8");
    const parts = decoded.split(":");
    if (parts.length !== 3) return { valid: false };
    const [username, expiresStr, signature] = parts;
    const expiresAt = Number(expiresStr);
    if (!username || Number.isNaN(expiresAt) || Date.now() > expiresAt) {
      return { valid: false };
    }
    const expectedSig = signPayload(`${username}:${expiresStr}`);
    const validSig = crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSig));
    return validSig ? { valid: true, username } : { valid: false };
  } catch {
    return { valid: false };
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token).valid;
}
