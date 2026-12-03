import { handle, json } from "@/lib/http";
import { currentUser, deleteUser, endSession } from "@/lib/users";

export async function GET() {
  return handle(async () => json({ user: await currentUser() }));
}

/** Видалити акаунт і всі записи назавжди. */
export async function DELETE() {
  return handle(async () => {
    const user = await currentUser();
    if (!user) return json({ error: "Не авторизовано" }, 401);
    await deleteUser(user);
    await endSession();
    return json({ ok: true });
  });
}
