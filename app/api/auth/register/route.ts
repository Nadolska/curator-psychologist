import { body, handle, json } from "@/lib/http";
import { registerProfile, startSession } from "@/lib/users";

export async function POST(req: Request) {
  return handle(async () => {
    const { nickname = "", password = "" } = await body<{ nickname: string; password: string }>(req);
    const user = await registerProfile(String(nickname), String(password));
    await startSession(user.id);
    return json({ user });
  });
}
