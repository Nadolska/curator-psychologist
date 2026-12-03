import { body, handle, json } from "@/lib/http";
import { recoverAnon, startSession } from "@/lib/users";

export async function POST(req: Request) {
  return handle(async () => {
    const { key = "" } = await body<{ key: string }>(req);
    const user = await recoverAnon(String(key));
    await startSession(user.id);
    return json({ user });
  });
}
