import { db } from "./db";
import { decrypt, encrypt, randomId } from "./crypto";

export const CATEGORIES = {
  student: "Проблемний студент",
  team: "Непорозуміння з командою",
  workload: "Завал і вигорання",
  communication: "Складна комунікація",
  personal: "Щось особисте",
  other: "Щось інше",
} as const;

export const STYLES = {
  yoda: "Майстер Йода",
  vk: "Цитатки з пабліків",
  folk: "Народна мудрість",
  cat: "Котик-терапевт",
  granny: "Бабуся з під'їзду",
  bot: "Корпоративний бот-оптиміст",
  random: "Здивуй мене",
} as const;

export type Category = keyof typeof CATEGORIES;
export type Style = keyof typeof STYLES;

export type Entry = {
  id: string;
  category: Category;
  text: string;
  wisdom: string;
  style: Exclude<Style, "random">;
  createdAt: number;
};

/** У сховищі текст і фраза лежать лише в зашифрованому вигляді. */
type StoredEntry = Omit<Entry, "text" | "wisdom"> & { text: string; wisdom: string };

const key = (userId: string) => `entries:${userId}`;

export async function listEntries(userId: string): Promise<Entry[]> {
  const all = await db().hgetall(key(userId));
  return Object.values(all)
    .map((raw) => {
      const e = JSON.parse(raw) as StoredEntry;
      try {
        return { ...e, text: decrypt(userId, e.text), wisdom: decrypt(userId, e.wisdom) };
      } catch {
        return null; // змінили ENCRYPTION_KEY — запис нечитабельний
      }
    })
    .filter((e): e is Entry => e !== null)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export async function getEntry(userId: string, id: string): Promise<Entry | null> {
  const raw = await db().hget(key(userId), id);
  if (!raw) return null;
  const e = JSON.parse(raw) as StoredEntry;
  return { ...e, text: decrypt(userId, e.text), wisdom: decrypt(userId, e.wisdom) };
}

export async function saveEntry(userId: string, e: Omit<Entry, "id" | "createdAt"> & Partial<Pick<Entry, "id" | "createdAt">>) {
  const entry: Entry = { id: e.id ?? randomId(9), createdAt: e.createdAt ?? Date.now(), ...e } as Entry;
  const stored: StoredEntry = { ...entry, text: encrypt(userId, entry.text), wisdom: encrypt(userId, entry.wisdom) };
  await db().hset(key(userId), entry.id, JSON.stringify(stored));
  return entry;
}

export async function deleteEntry(userId: string, id: string) {
  await db().hdel(key(userId), id);
}
