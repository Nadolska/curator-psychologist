import { db } from "./db";
import { UserError, type User } from "./users";

/** Не більше 30 генерацій мудрості на годину на користувача. */
export async function wisdomRateLimit(user: User) {
  const n = await db().incrWindow(`rl:wisdom:${user.id}`, 3600);
  if (n > 30) throw new UserError("Оракул втомився. Повертайся за годинку 🙏");
}
