import "server-only";
import {
  createHash,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";

const SCRYPT_PREFIX = "scrypt$";

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${SCRYPT_PREFIX}${salt}$${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash) return false;

  if (storedHash.startsWith(SCRYPT_PREFIX)) {
    const parts = storedHash.split("$");
    if (parts.length !== 3) return false;
    const [, salt, expectedHex] = parts;
    const derived = scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, "hex");
    if (derived.length !== expected.length) return false;
    return timingSafeEqual(derived, expected);
  }

  // Support legacy 64-char hex SHA-256 hashes from db_peminjaman_alat.sql
  if (/^[a-f0-9]{64}$/i.test(storedHash)) {
    const sha = createHash("sha256").update(password).digest("hex");
    return timingSafeEqual(
      Buffer.from(sha.toLowerCase(), "utf8"),
      Buffer.from(storedHash.toLowerCase(), "utf8"),
    );
  }

  return false;
}
