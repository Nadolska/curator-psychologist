import { handle, json } from "@/lib/http";
import { createAnon, startSession } from "@/lib/users";

export async function POST() {
  return handle(async () => {
    const { user, recoveryKey } = await createAnon();
    await startSession(user.id);
    return json({ user, recoveryKey });
  });
}
