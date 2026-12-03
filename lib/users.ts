import { cookies } from "next/headers";
import { db } from "./db";
import { hashPassword, randomId, sha256, sign, unsign, verifyPassword } from "./crypto";
import { randomAnonName } from "./names";

export type User = {
  id: string;
  kind: "profile" | "anon";
  nickname: string;
  createdAt: number;
};

type StoredUser = User & { passHash?: string; anonKeyHash?: string };

const COOKIE = "psy_sid";
const SESSION_DAYS = 60;

/* ---------- Сесія ---------- */
export async function startSession(userId: string) {
  const exp = Date.now() + SESSION_DAYS * 864e5;
  (await cookies()).set(COOKIE, sign({ uid: userId, exp }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function currentUser(): Promise<User | null> {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  const s = unsign<{ uid: string; exp: number }>(raw);
  if (!s || s.exp < Date.now()) return null;
  return getUser(s.uid);
}

/* ---------- Користувачі ---------- */
async function getUser(id: string): Promise<User | null> {
  const raw = await db().get(`user:${id}`);
  if (!raw) return null;
  const { passHash: _p, anonKeyHash: _a, ...u } = JSON.parse(raw) as StoredUser;
  return u;
}

const NICK_RE = /^[\p{L}\p{N}_.\- ]{3,32}$/u;

export async function registerProfile(nickname: string, password: string): Promise<User> {
  nickname = nickname.trim();
  if (!NICK_RE.test(nickname)) throw new UserError("Нікнейм: 3–32 символи (літери, цифри, пробіл, _ . -)");
  if (password.length < 8) throw new UserError("Пароль має бути щонайменше 8 символів");
  const id = randomId();
  const claimed = await db().set(`login:${nickname.toLowerCase()}`, id, { nx: true });
  if (!claimed) throw new UserError("Такий нікнейм уже зайнятий");
  const user: StoredUser = { id, kind: "profile", nickname, createdAt: Date.now(), passHash: hashPassword(password) };
  await db().set(`user:${id}`, JSON.stringify(user));
  return getUser(id) as Promise<User>;
}

export async function loginProfile(nickname: string, password: string): Promise<User> {
  const id = await db().get(`login:${nickname.trim().toLowerCase()}`);
  const raw = id ? await db().get(`user:${id}`) : null;
  const u = raw ? (JSON.parse(raw) as StoredUser) : null;
  if (!u?.passHash || !verifyPassword(password, u.passHash)) throw new UserError("Невірний нікнейм або пароль");
  return getUser(u.id) as Promise<User>;
}

/** Анонімний акаунт: жодних даних про людину, лише випадкове ім'я + ключ відновлення. */
export async function createAnon(): Promise<{ user: User; recoveryKey: string }> {
  const id = randomId();
  const recoveryKey = `psy-${randomId(18)}`;
  const anonKeyHash = sha256(recoveryKey);
  const user: StoredUser = { id, kind: "anon", nickname: randomAnonName(), createdAt: Date.now(), anonKeyHash };
  await db().set(`user:${id}`, JSON.stringify(user));
  await db().set(`anonkey:${anonKeyHash}`, id);
  return { user: (await getUser(id))!, recoveryKey };
}

export async function recoverAnon(recoveryKey: string): Promise<User> {
  const id = await db().get(`anonkey:${sha256(recoveryKey.trim())}`);
  const u = id ? await getUser(id) : null;
  if (!u) throw new UserError("Ключ не знайдено");
  return u;
}

export async function deleteUser(user: User) {
  const raw = await db().get(`user:${user.id}`);
  const stored = raw ? (JSON.parse(raw) as StoredUser) : null;
  const keys = [`user:${user.id}`, `entries:${user.id}`];
  if (user.kind === "profile") keys.push(`login:${user.nickname.toLowerCase()}`);
  if (stored?.anonKeyHash) keys.push(`anonkey:${stored.anonKeyHash}`);
  await db().del(...keys);
}

export class UserError extends Error {}
