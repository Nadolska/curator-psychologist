"use client";

import { useEffect, useState } from "react";

export type PersonaId = "myra" | "max";

export const PERSONAS: Record<
  PersonaId,
  { name: string; role: string; tagline: string; thinking: string; says: string }
> = {
  myra: {
    name: "Параска",
    role: "психологиня з Темного лісу",
    tagline: "Слухаю без осуду при світлі свічок. Сідай ближче — я вся увага 🕯️",
    thinking: "Параска зазирає в кришталеву кулю…",
    says: "Параска каже",
  },
  max: {
    name: "Мефодій",
    role: "психолог із вежі",
    tagline: "Розкажи все. Таємниці я бережу надійніше за древній склеп 😏",
    thinking: "Мефодій гортає древній фоліант…",
    says: "Мефодій каже",
  },
};

const KEY = "psy_persona";

export function usePersona(): [PersonaId, (p: PersonaId) => void] {
  const [p, setP] = useState<PersonaId>("myra");
  useEffect(() => {
    try {
      const v = localStorage.getItem(KEY);
      if (v === "myra" || v === "max") setP(v);
    } catch {}
  }, []);
  const set = (v: PersonaId) => {
    setP(v);
    try {
      localStorage.setItem(KEY, v);
    } catch {}
  };
  return [p, set];
}

export function Avatar({ id, size = 64 }: { id: PersonaId; size?: number }) {
  return id === "myra" ? <Myra size={size} /> : <Max size={size} />;
}

function Myra({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label="Параска, психологиня" className="avatar">
      <defs>
        <linearGradient id="myra-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7a1020" />
          <stop offset="1" stopColor="#1a0a12" />
        </linearGradient>
        <clipPath id="myra-clip">
          <circle cx="60" cy="60" r="60" />
        </clipPath>
      </defs>
      <g clipPath="url(#myra-clip)">
        <rect width="120" height="120" fill="url(#myra-bg)" />
        {/* волосся ззаду */}
        <path
          d="M34 54 C30 30 46 18 62 18 C82 18 92 34 88 56 C92 70 96 84 90 98 L30 98 C24 84 30 70 34 54 Z"
          fill="#4a1626"
        />
        {/* плечі */}
        <path d="M10 124 C14 100 36 92 60 92 C84 92 106 100 110 124 Z" fill="#f2c4a8" />
        {/* топ */}
        <path d="M22 124 C26 108 40 102 48 101 L60 114 L72 101 C80 102 94 108 98 124 Z" fill="#16121f" />
        <rect x="52" y="74" width="16" height="22" rx="7" fill="#e8b496" />
        {/* обличчя */}
        <ellipse cx="60" cy="58" rx="20" ry="23" fill="#f6cdb2" />
        {/* чубчик */}
        <path d="M39 56 C38 36 50 28 64 30 C74 31 82 38 82 48 C74 40 62 38 52 44 C46 47 42 52 39 56 Z" fill="#5c1d31" />
        <path d="M80 46 C84 52 84 64 82 72 C86 66 88 56 84 46 Z" fill="#5c1d31" />
        {/* сережки */}
        <circle cx="40" cy="70" r="3.2" fill="none" stroke="#f3c45a" strokeWidth="1.6" />
        <circle cx="80" cy="70" r="3.2" fill="none" stroke="#f3c45a" strokeWidth="1.6" />
        {/* брови */}
        <path d="M46 50 Q52 47 57 50" stroke="#4a1626" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <path d="M63 50 Q68 47 74 50" stroke="#4a1626" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        {/* окуляри */}
        <circle cx="52" cy="59" r="7" fill="rgba(255,255,255,0.18)" stroke="#e0ad4d" strokeWidth="1.6" />
        <circle cx="68" cy="59" r="7" fill="rgba(255,255,255,0.18)" stroke="#e0ad4d" strokeWidth="1.6" />
        <path d="M59 58 Q60 56.5 61 58" stroke="#e0ad4d" strokeWidth="1.4" fill="none" />
        {/* очі з віями */}
        <path d="M48.5 60 Q52 57.5 55.5 60" stroke="#2a1420" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <path d="M64.5 60 Q68 57.5 71.5 60" stroke="#2a1420" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <path d="M48.5 60 L47 58.6 M71.5 60 L73 58.6" stroke="#2a1420" strokeWidth="1.3" strokeLinecap="round" />
        {/* рум'янець */}
        <ellipse cx="46" cy="67" rx="4" ry="2.4" fill="#ff8fa3" opacity="0.45" />
        <ellipse cx="74" cy="67" rx="4" ry="2.4" fill="#ff8fa3" opacity="0.45" />
        {/* родимка */}
        <circle cx="70.5" cy="72" r="0.9" fill="#4a1626" />
        {/* губи */}
        <path d="M53.5 72.5 Q57 70.5 60 71.8 Q63 70.5 66.5 72.5 Q60 78.5 53.5 72.5 Z" fill="#e0245e" />
        <path d="M54.5 72.7 Q60 74.6 65.5 72.7" stroke="#a3123f" strokeWidth="0.8" fill="none" />
      </g>
    </svg>
  );
}

function Max({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label="Мефодій, психолог" className="avatar">
      <defs>
        <linearGradient id="max-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1f3d3a" />
          <stop offset="1" stopColor="#0b0f14" />
        </linearGradient>
        <clipPath id="max-clip">
          <circle cx="60" cy="60" r="60" />
        </clipPath>
      </defs>
      <g clipPath="url(#max-clip)">
        <rect width="120" height="120" fill="url(#max-bg)" />
        {/* светр-гольф */}
        <path d="M6 124 C10 100 34 90 60 90 C86 90 110 100 114 124 Z" fill="#141019" />
        <rect x="47" y="76" width="26" height="22" rx="9" fill="#1d1724" />
        <path d="M48 84 H72 M48 89 H72" stroke="#2c2436" strokeWidth="1.4" />
        <rect x="52" y="70" width="16" height="12" rx="5" fill="#d8a37f" />
        {/* вуха */}
        <ellipse cx="40.5" cy="58" rx="3.6" ry="5.5" fill="#dfa983" />
        <ellipse cx="79.5" cy="58" rx="3.6" ry="5.5" fill="#dfa983" />
        <circle cx="80.5" cy="62.5" r="1.1" fill="#e5e7eb" />
        {/* обличчя */}
        <path d="M41 52 C41 36 50 30 60 30 C70 30 79 36 79 52 C79 66 72 78 60 78 C48 78 41 66 41 52 Z" fill="#e8b590" />
        {/* щетина */}
        <path
          d="M43.5 62 C45 71 51 77.5 60 77.5 C69 77.5 75 71 76.5 62 C73 68 67 73 60 73 C53 73 47 68 43.5 62 Z"
          fill="#3b2a22"
          opacity="0.16"
        />
        {/* зачіска з чубом */}
        <path
          d="M39 52 C36 34 46 22 60 21 C70 20 80 24 82 34 C84 40 82 48 80 52 C79 42 75 35 68 33 C60 31 52 32 46 36 C43 39 41 44 40 50 Z"
          fill="#2a1c16"
        />
        <path d="M50 30 C58 18 76 18 82 30 C74 26 62 26 50 30 Z" fill="#3a2820" />
        {/* брови */}
        <path d="M46 49 Q51 46.5 56 48.5" stroke="#2a1c16" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        <path d="M64 48 Q69 45 74 47.5" stroke="#2a1c16" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        {/* очі (одне підморгує) */}
        <ellipse cx="51.5" cy="56" rx="2.2" ry="2.5" fill="#1f1512" />
        <circle cx="52.2" cy="55.2" r="0.7" fill="#fff" />
        <path d="M65 56.5 Q68.5 54 72 56.5" stroke="#1f1512" strokeWidth="2" fill="none" strokeLinecap="round" />
        {/* ніс */}
        <path d="M60 58 Q58 64 60.5 65" stroke="#b9805e" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        {/* усмішка */}
        <path d="M53 70 Q60 73 67.5 68.5" stroke="#7a3b2c" strokeWidth="2" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function PersonaPicker({ value, onChange }: { value: PersonaId; onChange: (p: PersonaId) => void }) {
  return (
    <div className="persona-picker" role="radiogroup" aria-label="Хто тебе вислухає">
      {(Object.keys(PERSONAS) as PersonaId[]).map((id) => (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={value === id}
          className="persona-card"
          onClick={() => onChange(id)}
        >
          <Avatar id={id} size={72} />
          <span>
            <b>{PERSONAS[id].name}</b>
            <span className="muted small"> · {PERSONAS[id].role}</span>
            <span className="persona-tag small">{PERSONAS[id].tagline}</span>
          </span>
        </button>
      ))}
    </div>
  );
}
