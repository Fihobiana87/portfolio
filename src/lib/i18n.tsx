"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Bi } from "./content";

export type Lang = "fr" | "en";

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (b: Bi) => string };

const LangContext = createContext<Ctx>({ lang: "fr", setLang: () => {}, t: (b) => b.fr });

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("fr");

  useEffect(() => {
    const saved = window.localStorage.getItem("site-lang");
    if (saved === "en" || saved === "fr") setLangState(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (l: Lang) => {
    setLangState(l);
    window.localStorage.setItem("site-lang", l);
  };

  return (
    <LangContext.Provider value={{ lang, setLang, t: (b) => b[lang] }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  return useContext(LangContext);
}
