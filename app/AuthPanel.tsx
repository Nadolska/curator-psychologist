"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Tab = "anon" | "login" | "register";

async function post(url: string, data?: object) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: data ? JSON.stringify(data) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error ?? "Помилка");
  return json;
}

export default function AuthPanel() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("anon");
  const [nickname, setNickname] = useState("");
  const [password, setPassword] = useState("");
  const [key, setKey] = useState("");
  const [newKey, setNewKey] = useState<{ key: string; name: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(fn: () => Promise<void>) {
    setError("");
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (newKey) {
    return (
      <div className="card stack">
        <h2>Вітаємо, {newKey.name}! 🥷</h2>
        <p>
          Це твій <b>ключ відновлення</b>. Ми не знаємо, хто ти, тож лише за ним можна повернутися до своїх записів з
          іншого пристрою чи після виходу. Збережи його в надійному місці — показуємо один раз.
        </p>
        <div className="keybox">{newKey.key}</div>
        <div className="row">
          <button
            onClick={async () => {
              await navigator.clipboard.writeText(newKey.key);
              setCopied(true);
            }}
          >
            {copied ? "Скопійовано ✓" : "Скопіювати"}
          </button>
          <button className="primary" onClick={() => router.replace("/journal")}>
            Зберіг(ла), далі →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="card stack">
      <div className="tabs" role="tablist">
        {(
          [
            ["anon", "Анонімно"],
            ["login", "Увійти"],
            ["register", "Профіль"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => {
              setTab(id);
              setError("");
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "anon" && (
        <div className="stack">
          <p className="muted small">
            Без імені, пошти й пароля. Отримаєш випадковий псевдонім і секретний ключ для повернення.
          </p>
          <button
            className="primary"
            disabled={busy}
            onClick={() =>
              run(async () => {
                const r = await post("/api/auth/anon");
                setNewKey({ key: r.recoveryKey, name: r.user.nickname });
              })
            }
          >
            Стати анонімом 🥷
          </button>
          <details>
            <summary>У мене вже є ключ відновлення</summary>
            <form
              className="stack"
              style={{ marginTop: 12 }}
              onSubmit={(e) => {
                e.preventDefault();
                run(async () => {
                  await post("/api/auth/recover", { key });
                  router.replace("/journal");
                });
              }}
            >
              <input type="text" placeholder="psy-…" value={key} onChange={(e) => setKey(e.target.value)} />
              <button disabled={busy || !key}>Повернутися</button>
            </form>
          </details>
        </div>
      )}

      {(tab === "login" || tab === "register") && (
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            run(async () => {
              await post(tab === "login" ? "/api/auth/login" : "/api/auth/register", { nickname, password });
              router.replace("/journal");
            });
          }}
        >
          {tab === "register" && (
            <p className="muted small">
              Профіль — щоб заходити за нікнеймом і паролем. Нікнейм бачиш лише ти, справжнє ім'я не потрібне.
            </p>
          )}
          <div>
            <label htmlFor="nick">Нікнейм</label>
            <input
              id="nick"
              type="text"
              autoComplete="username"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="pass">Пароль</label>
            <input
              id="pass"
              type="password"
              autoComplete={tab === "login" ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button className="primary" disabled={busy}>
            {tab === "login" ? "Увійти" : "Створити профіль"}
          </button>
        </form>
      )}

      {error && <p className="error">{error}</p>}
    </div>
  );
}
