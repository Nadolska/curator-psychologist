import { Redis } from "@upstash/redis";

/**
 * Мінімальне KV-сховище. На Vercel — Upstash Redis (змінні KV_REST_API_* або
 * UPSTASH_REDIS_REST_*). Локально без них — пам'ять процесу (дані зникають
 * після перезапуску).
 */
export interface Store {
  get(key: string): Promise<string | null>;
  /** Повертає false, якщо nx=true і ключ уже існує. */
  set(key: string, value: string, opts?: { nx?: boolean }): Promise<boolean>;
  del(...keys: string[]): Promise<void>;
  hset(key: string, field: string, value: string): Promise<void>;
  hget(key: string, field: string): Promise<string | null>;
  hgetall(key: string): Promise<Record<string, string>>;
  hdel(key: string, field: string): Promise<void>;
  /** Інкремент лічильника з TTL (для rate-limit). */
  incrWindow(key: string, ttlSeconds: number): Promise<number>;
}

function redisStore(url: string, token: string): Store {
  const r = new Redis({ url, token, automaticDeserialization: false });
  return {
    async get(key) {
      return (await r.get<string>(key)) ?? null;
    },
    async set(key, value, opts) {
      const res = opts?.nx ? await r.set(key, value, { nx: true }) : await r.set(key, value);
      return res === "OK";
    },
    async del(...keys) {
      if (keys.length) await r.del(...keys);
    },
    async hset(key, field, value) {
      await r.hset(key, { [field]: value });
    },
    async hget(key, field) {
      return (await r.hget<string>(key, field)) ?? null;
    },
    async hgetall(key) {
      // Без автодесеріалізації Upstash повертає HGETALL як плоский масив [field, value, ...].
      const raw = (await r.hgetall(key)) as unknown;
      if (!raw) return {};
      if (Array.isArray(raw)) {
        const out: Record<string, string> = {};
        for (let i = 0; i + 1 < raw.length; i += 2) out[String(raw[i])] = String(raw[i + 1]);
        return out;
      }
      return raw as Record<string, string>;
    },
    async hdel(key, field) {
      await r.hdel(key, field);
    },
    async incrWindow(key, ttl) {
      const n = await r.incr(key);
      if (n === 1) await r.expire(key, ttl);
      return n;
    },
  };
}

function memoryStore(): Store {
  const g = globalThis as unknown as {
    __mem?: { kv: Map<string, string>; h: Map<string, Map<string, string>>; exp: Map<string, number> };
  };
  g.__mem ??= { kv: new Map(), h: new Map(), exp: new Map() };
  const { kv, h, exp } = g.__mem;
  const alive = (key: string) => {
    const e = exp.get(key);
    if (e && e < Date.now()) {
      kv.delete(key);
      exp.delete(key);
    }
  };
  return {
    async get(key) {
      alive(key);
      return kv.get(key) ?? null;
    },
    async set(key, value, opts) {
      alive(key);
      if (opts?.nx && kv.has(key)) return false;
      kv.set(key, value);
      return true;
    },
    async del(...keys) {
      keys.forEach((k) => {
        kv.delete(k);
        h.delete(k);
      });
    },
    async hset(key, field, value) {
      if (!h.has(key)) h.set(key, new Map());
      h.get(key)!.set(field, value);
    },
    async hget(key, field) {
      return h.get(key)?.get(field) ?? null;
    },
    async hgetall(key) {
      return Object.fromEntries(h.get(key) ?? []);
    },
    async hdel(key, field) {
      h.get(key)?.delete(field);
    },
    async incrWindow(key, ttl) {
      alive(key);
      const n = Number(kv.get(key) ?? 0) + 1;
      kv.set(key, String(n));
      if (n === 1) exp.set(key, Date.now() + ttl * 1000);
      return n;
    },
  };
}

let store: Store | null = null;

export function db(): Store {
  if (store) return store;
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    store = redisStore(url, token);
  } else {
    if (process.env.VERCEL) {
      throw new Error("Не налаштовано Redis: додайте Upstash for Redis у Vercel Storage.");
    }
    console.warn("[db] Redis не налаштовано — використовую пам'ять (лише для локальної розробки).");
    store = memoryStore();
  }
  return store;
}
