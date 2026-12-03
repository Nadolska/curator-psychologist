import { CATEGORIES, STYLES, listEntries, saveEntry, type Category, type Style } from "@/lib/entries";
import { wisdomRateLimit } from "@/lib/guard";
import { body, handle, json } from "@/lib/http";
import { currentUser, UserError } from "@/lib/users";
import { generateWisdom, resolveStyle } from "@/lib/wisdom";

export const maxDuration = 60;

export async function GET() {
  return handle(async () => {
    const user = await currentUser();
    if (!user) return json({ error: "Не авторизовано" }, 401);
    return json({ entries: await listEntries(user.id) });
  });
}

export async function POST(req: Request) {
  return handle(async () => {
    const user = await currentUser();
    if (!user) return json({ error: "Не авторизовано" }, 401);

    const b = await body<{ text: string; category: string; style: string; shareWithAi: boolean }>(req);
    const text = String(b.text ?? "").trim();
    const category = (b.category && b.category in CATEGORIES ? b.category : "other") as Category;
    const style = (b.style && b.style in STYLES ? b.style : "random") as Style;
    if (text.length < 5) throw new UserError("Розкажи трохи детальніше 🙂");
    if (text.length > 4000) throw new UserError("Задовго: до 4000 символів");

    const t0 = Date.now();
    await wisdomRateLimit(user);
    const concrete = resolveStyle(style);
    const { wisdom, source } = await generateWisdom({
      style: concrete,
      category,
      text: b.shareWithAi === false ? null : text,
      avoid: (await listEntries(user.id)).slice(0, 40).map((e) => e.wisdom),
    });
    const entry = await saveEntry(user.id, { text, category, style: concrete, wisdom });
    console.log(`[entries] created source=${source} ms=${Date.now() - t0}`);
    return json({ entry, source });
  });
}
