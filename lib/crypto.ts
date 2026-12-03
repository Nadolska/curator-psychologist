import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  hkdfSync,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";

function secret(name: "SESSION_SECRET" | "ENCRYPTION_KEY"): Buffer {
  const v = process.env[name];
  if (!v) {
    if (process.env.VERCEL) {
      throw new Error(`Змінна ${name} не задана`);
    }
    // Локальна розробка: фіксований dev-ключ.
    return createHash("sha256").update(`dev-only-${name}`).digest();
  }
  return createHash("sha256").update(v).digest();
}

export const randomId = (bytes = 12) => randomBytes(bytes).toString("base64url");
export const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

/* ---------- Паролі ---------- */
export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 64);
  return `${salt.toString("base64")}:${hash.toString("base64")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [s, h] = stored.split(":");
  if (!s || !h) return false;
  const expected = Buffer.from(h, "base64");
  const actual = scryptSync(password, Buffer.from(s, "base64"), expected.length);
  return timingSafeEqual(expected, actual);
}

/* ---------- Підписані токени сесії ---------- */
export function sign(payload: object): string {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const mac = createHmac("sha256", secret("SESSION_SECRET")).update(body).digest("base64url");
  return `${body}.${mac}`;
}

export function unsign<T>(token: string): T | null {
  const [body, mac] = token.split(".");
  if (!body || !mac) return null;
  const expected = createHmac("sha256", secret("SESSION_SECRET")).update(body).digest();
  const given = Buffer.from(mac, "base64url");
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  try {
    return JSON.parse(Buffer.from(body, "base64url").toString()) as T;
  } catch {
    return null;
  }
}

/* ---------- Шифрування записів (AES-256-GCM, окремий ключ на користувача) ---------- */
function userKey(userId: string): Buffer {
  return Buffer.from(hkdfSync("sha256", secret("ENCRYPTION_KEY"), userId, "entries-v1", 32));
}

export function encrypt(userId: string, plain: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", userKey(userId), iv);
  const enc = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), enc].map((b) => b.toString("base64")).join(".");
}

export function decrypt(userId: string, payload: string): string {
  const [iv, tag, enc] = payload.split(".").map((p) => Buffer.from(p, "base64"));
  const decipher = createDecipheriv("aes-256-gcm", userKey(userId), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(enc), decipher.final()]).toString("utf8");
}
