"use client";

import { PersonaPicker, usePersona } from "./Persona";

export default function Hero() {
  const [persona, setPersona] = usePersona();
  return (
    <section className="hero stack">
      <span className="eyebrow">Психологічна кушетка для кураторів</span>
      <h1>
        Виговорись. <span className="grad">Отримай мудрість.</span>
      </h1>
      <p className="muted lead">
        Проблемний студент, непорозуміння з командою чи щось особисте — розкажи, а у відповідь отримаєш влучну й
        смішну фразу: від Йоди, з пабліка, від бабусі з під&apos;їзду чи котика-терапевта.
      </p>
      <div>
        <div className="label">Хто тебе вислухає?</div>
        <PersonaPicker value={persona} onChange={setPersona} />
      </div>
    </section>
  );
}
