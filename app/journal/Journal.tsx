"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Category, Entry, Style } from "@/lib/entries";
import type { User } from "@/lib/users";
import { Avatar, PERSONAS, PersonaPicker, usePersona } from "../Persona";

type Props = {
  user: User;
  initialEntries: Entry[];
  categories: Record<Category, string>;
  styles: Record<Style, string>;
  aiEnabled: boolean;
};

const STYLE_ICON: Record<Style, string> = { yoda: "🟢", vk: "🐺", folk: "🌾", cat: "🐈", granny: "👵", bot: "🤖", random: "🎲" };

async function api(url: string, method: string, data?: object) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 30_000);
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: data ? JSON.stringify(data) : undefined,
      signal: ctrl.signal,
    });
  } catch {
    throw new Error("Сервер не відповів. Перевір інтернет і спробуй ще раз.");
  } finally {
    clearTimeout(timer);
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error ?? "Помилка");
  return json;
}

const fmt = (t: number) =>
  new Date(t).toLocaleString("uk-UA", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

export default function Journal({ user, initialEntries, categories, styles, aiEnabled }: Props) {
  const router = useRouter();
  const [entries, setEntries] = useState(initialEntries);
  const [category, setCategory] = useState<Category>("student");
  const [style, setStyle] = useState<Style>("random");
  const [text, setText] = useState("");
  const [shareWithAi, setShareWithAi] = useState(true);
  const [fresh, setFresh] = useState<Entry | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [persona, setPersona] = usePersona();
  const P = PERSONAS[persona];

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy("new");
    try {
      const { entry } = await api("/api/entries", "POST", { text, category, style, shareWithAi });
      setEntries((list) => [entry, ...list]);
      setFresh(entry);
      setText("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(null);
    }
  }

  async function again(entry: Entry) {
    setBusy(entry.id);
    try {
      const { entry: upd } = await api(`/api/entries/${entry.id}`, "POST", { style, shareWithAi });
      setEntries((list) => list.map((x) => (x.id === upd.id ? upd : x)));
      if (fresh?.id === upd.id) setFresh(upd);
    } catch (err) {
      alert((err as Error).message);
    } finally {
      setBusy(null);
    }
  }

  async function remove(entry: Entry) {
    if (!confirm("Видалити цей запис назавжди?")) return;
    await api(`/api/entries/${entry.id}`, "DELETE");
    setEntries((list) => list.filter((x) => x.id !== entry.id));
    if (fresh?.id === entry.id) setFresh(null);
  }

  async function logout() {
    if (user.kind === "anon" && !confirm("Без ключа відновлення повернутися в цей анонімний акаунт буде неможливо. Вийти?"))
      return;
    await api("/api/auth/logout", "POST");
    router.replace("/");
  }

  async function deleteAccount() {
    if (!confirm("Видалити акаунт і ВСІ записи назавжди? Це не можна скасувати.")) return;
    await api("/api/auth/me", "DELETE");
    router.replace("/");
  }

  return (
    <main className="wrap stack">
      <div className="row spread topbar">
        <div className="row" style={{ gap: 12 }}>
          <Avatar id={persona} size={44} />
          <div>
          <div className="muted small">Привіт,</div>
          <div className="row">
            <b>{user.nickname}</b>
            <span className="badge">{user.kind === "anon" ? "анонім" : "профіль"}</span>
          </div>
          </div>
        </div>
        <button className="ghost" onClick={logout}>
          Вийти
        </button>
      </div>

      <form className="card stack" onSubmit={submit}>
        <div className="row" style={{ gap: 12, alignItems: "flex-start" }}>
          <Avatar id={persona} size={52} />
          <div className="bubble">
            <b>{P.name}:</b> Що сталося? Розкажи — {persona === "myra" ? "я вся увага" : "я уважно слухаю"}, і ніхто, крім тебе, цього не
            побачить.
          </div>
        </div>
        <details className="switch">
          <summary>Змінити психолога</summary>
          <PersonaPicker value={persona} onChange={setPersona} />
        </details>
        <div className="row" role="group" aria-label="Тема">
          {(Object.keys(categories) as Category[]).map((c) => (
            <button type="button" key={c} className="chip" aria-pressed={category === c} onClick={() => setCategory(c)}>
              {categories[c]}
            </button>
          ))}
        </div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={4000}
          placeholder="Виговорись. Тут ніхто не осудить і ніхто, крім тебе, не прочитає."
        />
        {category === "personal" && (
          <p className="muted small">
            💛 Особисте бачиш лише ти. Якщо зовсім важко — поговори з близькими або подзвони на безкоштовну лінію
            підтримки 7333 (Lifeline Ukraine).
          </p>
        )}
        <div>
          <label>Хто відповість</label>
          <div className="row" role="group" aria-label="Стиль мудрості">
            {(Object.keys(styles) as Style[]).map((s) => (
              <button type="button" key={s} className="chip" aria-pressed={style === s} onClick={() => setStyle(s)}>
                {STYLE_ICON[s]} {styles[s]}
              </button>
            ))}
          </div>
        </div>
        {aiEnabled && (
          <label className="check">
            <input type="checkbox" checked={!shareWithAi} onChange={(e) => setShareWithAi(!e.target.checked)} />
            <span>Не показувати текст ШІ — мудрість буде лише за темою, без деталей</span>
          </label>
        )}
        <div className="row spread">
          <span className="muted small">{text.length}/4000</span>
          <button className="primary" disabled={busy === "new" || text.trim().length < 5}>
            {busy === "new" ? P.thinking : "Віддати біду → отримати пророцтво 🔮"}
          </button>
        </div>
        {error && <p className="error">{error}</p>}
      </form>

      {fresh && (
        <div className="card stack wisdom-hero" aria-live="polite">
          <div className="row" style={{ gap: 12, alignItems: "flex-start" }}>
            <Avatar id={persona} size={56} />
            <div style={{ flex: 1 }}>
              <div className="muted small">
                {P.says} у стилі «{STYLE_ICON[fresh.style]} {styles[fresh.style]}»:
              </div>
              <div className="wisdom">{fresh.wisdom}</div>
            </div>
          </div>
          <div className="row">
            <button disabled={busy === fresh.id} onClick={() => again(fresh)}>
              {busy === fresh.id ? "…" : "🎲 Ще одну"}
            </button>
            <button
              className="ghost"
              onClick={() => navigator.clipboard.writeText(fresh.wisdom)}
              title="Скопіювати лише фразу (без твого тексту)"
            >
              Скопіювати фразу
            </button>
          </div>
        </div>
      )}

      <hr />
      <h2>Книга таємниць {entries.length > 0 && <span className="muted">· {entries.length}</span>}</h2>
      {entries.length === 0 && <p className="muted">Сторінки ще порожні. І це теж добрий знак 🕯️</p>}
      {entries.map((e) => (
        <article key={e.id} className="card">
          <div className="row spread small muted">
            <span>
              {categories[e.category]} · {fmt(e.createdAt)}
            </span>
            <span>{STYLE_ICON[e.style]}</span>
          </div>
          <div className="wisdom" style={{ marginTop: 10 }}>
            {e.wisdom}
          </div>
          <details style={{ marginTop: 10 }}>
            <summary>Моя історія</summary>
            <div className="entry-text">{e.text}</div>
          </details>
          <div className="row" style={{ marginTop: 10 }}>
            <button className="ghost" disabled={busy === e.id} onClick={() => again(e)}>
              {busy === e.id ? "…" : "🎲 Інша мудрість"}
            </button>
            <button className="ghost danger" onClick={() => remove(e)}>
              Видалити
            </button>
          </div>
        </article>
      ))}

      <hr />
      <div className="privacy">
        <span aria-hidden>🔒</span>
        <span>
          Записи бачиш лише ти. Текст зберігається зашифрованим.{" "}
          {aiEnabled && shareWithAi
            ? "Для генерації фрази текст передається моделі Claude (Anthropic) і ніде не публікується."
            : "Текст нікуди не передається — мудрість підбирається з нашої колекції."}{" "}
          <button className="ghost danger small" onClick={deleteAccount} style={{ padding: 0 }}>
            Видалити акаунт
          </button>
        </span>
      </div>
    </main>
  );
}
