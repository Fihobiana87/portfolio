"use client";

import { useEffect, useState } from "react";
import { destinations, identity } from "@/lib/content";
import { useLang } from "@/lib/i18n";

export function Footer() {
  const { t } = useLang();
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="border-t border-line px-6 py-10">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
        <span>
          © {year ?? ""} {identity.name}
        </span>
        <div className="flex flex-wrap gap-5">
          {destinations.map((d) => (
            <a key={d.id} href={`#${d.id}`} className="transition hover:text-starlight">
              {t(d.nav)}
            </a>
          ))}
        </div>
        <span>{identity.location}</span>
      </div>
      <div className="mx-auto mt-4 max-w-6xl font-mono text-[10px] normal-case tracking-normal text-muted/60">
        Textures Mars &amp; Saturne par{" "}
        <a href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noopener" className="underline hover:text-muted">
          Solar System Scope
        </a>{" "}
        (CC BY 4.0) · Modèles 3D NASA (domaine public)
      </div>
    </footer>
  );
}
