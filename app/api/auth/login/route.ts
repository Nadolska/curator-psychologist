import { db } from "@/lib/db";
import { sha256 } from "@/lib/crypto";
import { body, handle, json } from "@/lib/http";
import { loginProfile, startSession, UserError } from "@/lib/users";

export async function POST(req: Request) {
  return handle(async () => {
    const { nickname = "", password = "" } = await body<{ nickname: string; password: string }>(req);
    const attempts = await db().incrWindow(`rl:login:${sha256(String(nickname).toLowerCase())}`, 900);
    if (attempts > 10) throw new UserError("Забагато спроб. Зачекай 15 хвилин.");
    const user = await loginProfile(String(nickname), String(password));
    await startSession(user.id);
    return json({ user });
  });
}
