import { redirect } from "next/navigation";
import { currentUser } from "@/lib/users";
import AuthPanel from "./AuthPanel";

export const dynamic = "force-dynamic";

export default async function Home() {
  if (await currentUser()) redirect("/journal");
  return (
    <main className="wrap stack">
      <div>
        <h1>🛋️ Кураторська кушетка</h1>
        <p className="muted">
          Тут можна виговоритись про проблемного студента, непорозуміння з командою чи просто важкий тиждень.
          Віддаєш проблему — отримуєш мудрість. Від Йоди, з пабліка або від бабусі.
        </p>
      </div>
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
