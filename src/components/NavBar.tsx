"use client";

import { useRef } from "react";
import { useLang } from "@/lib/i18n";
import { useMagnetic } from "@/lib/useMagnetic";

export function NavBar() {
  const { lang, setLang } = useLang();
  const frRef = useRef<HTMLButtonElement>(null);
  const enRef = useRef<HTMLButtonElement>(null);
  useMagnetic(frRef, 45, 0.35);
  useMagnetic(enRef, 45, 0.35);

  return (
    <>
      <a
        href="#universe"
        className="fixed left-6 top-6 z-50 font-display text-lg font-bold drop-shadow-[0_2px_8px_rgba(4,3,16,0.8)]"
      >
        Fiho<span className="rounded bg-violet px-1 text-void">biana</span>
      </a>
      <div className="fixed right-6 top-6 z-50 flex items-center gap-1 rounded-full border border-line bg-void/40 p-1 backdrop-blur-md">
        <button
          ref={frRef}
          onClick={() => setLang("fr")}
          className={`rounded-full px-3 py-1 text-xs font-bold transition ${
            lang === "fr" ? "bg-violet text-white" : "text-starlight/50"
          }`}
          aria-pressed={lang === "fr"}
        >
          FR
        </button>
        <button
          ref={enRef}
          onClick={() => setLang("en")}
          className={`rounded-full px-3 py-1 text-xs font-bold transition ${
            lang === "en" ? "bg-violet text-white" : "text-starlight/50"
          }`}
          aria-pressed={lang === "en"}
        >
          EN
        </button>
      </div>
    </>
  );
}
