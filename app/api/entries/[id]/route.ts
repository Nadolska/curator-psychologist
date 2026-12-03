import { STYLES, deleteEntry, getEntry, listEntries, saveEntry, type Style } from "@/lib/entries";
import { wisdomRateLimit } from "@/lib/guard";
import { body, handle, json } from "@/lib/http";
import { currentUser } from "@/lib/users";
import { generateWisdom, resolveStyle } from "@/lib/wisdom";

export const maxDuration = 60;

type Ctx = { params: Promise<{ id: string }> };

export async function DELETE(_req: Request, ctx: Ctx) {
  return handle(async () => {
    const user = await currentUser();
    if (!user) return json({ error: "Не авторизовано" }, 401);
    await deleteEntry(user.id, (await ctx.params).id);
    return json({ ok: true });
  });
}

/** Ще одна мудрість для існуючого запису. */
export async function POST(req: Request, ctx: Ctx) {
  return handle(async () => {
    const user = await currentUser();
    if (!user) return json({ error: "Не авторизовано" }, 401);
    const entry = await getEntry(user.id, (await ctx.params).id);
    if (!entry) return json({ error: "Запис не знайдено" }, 404);

    const b = await body<{ style: string; shareWithAi: boolean }>(req);
    const style = resolveStyle((b.style && b.style in STYLES ? b.style : "random") as Style);
    await wisdomRateLimit(user);
    const { wisdom, source } = await generateWisdom({
      style,
      category: entry.category,
      text: b.shareWithAi === false ? null : entry.text,
      avoid: [entry.wisdom, ...(await listEntries(user.id)).slice(0, 40).map((e) => e.wisdom)],
    });
    const updated = await saveEntry(user.id, { ...entry, style, wisdom });
    return json({ entry: updated, source });
  });
}
