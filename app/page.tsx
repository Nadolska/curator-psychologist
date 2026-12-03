import { redirect } from "next/navigation";
import { currentUser } from "@/lib/users";
import AuthPanel from "./AuthPanel";
import Hero from "./Hero";

export const dynamic = "force-dynamic";

export default async function Home() {
  if (await currentUser()) redirect("/journal");
  return (
    <main className="wrap stack">
      <div className="brand">🕯️ Кураторська кушетка</div>
      <Hero />
      <AuthPanel />
      <div className="privacy">
        <span aria-hidden>🔒</span>
        <span>
          Твої записи бачиш лише ти — ні колеги, ні керівництво. Вони шифруються в базі окремим ключем для кожного
          акаунта. Анонімний акаунт не зберігає про тебе жодних даних.
        </span>
      </div>
    </main>
  );
}
