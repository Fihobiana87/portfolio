"use client";

import { useEffect, useRef, useState } from "react";
import { destinations } from "@/lib/content";
import { useLang } from "@/lib/i18n";

export function ConstellationDock() {
  const { t } = useLang();
  const [active, setActive] = useState("universe");
  const ticking = useRef(false);

  useEffect(() => {
    const sections = destinations
      .map((d) => document.getElementById(d.id))
      .filter((el): el is HTMLElement => !!el);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !ticking.current) {
            setActive(entry.target.id);
          }
        });
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );
    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <nav
      aria-label="Constellation"
      className="fixed right-6 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-5 rounded-2xl border border-line bg-void/35 py-5 pl-6 pr-5 backdrop-blur-md sm:flex"
    >
      <span className="absolute right-[1.65rem] top-5 bottom-5 w-px bg-gradient-to-b from-transparent via-violet/60 to-transparent" />
      {destinations.map((d) => {
        const isActive = active === d.id;
        return (
          <a key={d.id} href={`#${d.id}`} className="group relative flex items-center gap-3" aria-current={isActive}>
            <span
              className={`font-mono text-[11px] uppercase tracking-[0.12em] transition-colors duration-300 ${
                isActive ? "text-starlight" : "text-lavender/55 group-hover:text-lavender"
              }`}
            >
              {t(d.nav)}
            </span>
            <span
              className="relative h-2.5 w-2.5 flex-none rounded-full border transition-all duration-300"
              style={
                isActive
                  ? { background: "var(--aurora)", borderColor: "var(--aurora)", boxShadow: "0 0 0 6px rgba(45,212,255,0.25), 0 0 16px rgba(45,212,255,0.9)" }
                  : { background: "var(--void)", borderColor: "rgba(245,243,255,0.45)" }
              }
            />
          </a>
        );
      })}
    </nav>
  );
}
