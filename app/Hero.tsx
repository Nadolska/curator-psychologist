"use client";

import { PersonaPicker, usePersona } from "./Persona";

export default function Hero() {
  const [persona, setPersona] = usePersona();
  return (
    <section className="hero stack">
      <span className="eyebrow">✦ Таємна кушетка для кураторів ✦</span>
      <h1>
        Довір свої біди темряві. <span className="grad">Отримай мудрість.</span>
      </h1>
      <p className="muted lead">
        Проблемний студент, непорозуміння з командою чи щось особисте — прошепочи це при світлі свічок, а у відповідь
        отримаєш влучне й смішне пророцтво: від Йоди, з пабліка, від бабусі з під&apos;їзду чи котика-терапевта.
      </p>
      <div>
        <div className="label">Хто вислухає твою сповідь?</div>
        <PersonaPicker value={persona} onChange={setPersona} />
      </div>
    </section>
  );
}
