"use client";

import { useLang } from "@/lib/i18n";
import type { Bi } from "@/lib/content";

export function OrbitLabel({ id, index, title }: { id: string; index: string; title: Bi }) {
  const { t } = useLang();

  return (
    <a
      href={`#${id}`}
      className="-mt-14 flex flex-col items-center gap-0.5 whitespace-nowrap text-center transition-colors"
    >
      <span className="font-mono text-[9px] tracking-[0.2em] text-violet-soft/80">{index}</span>
      <span className="font-sans text-[11px] font-bold uppercase tracking-[0.1em] text-starlight drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
        {t(title)}
      </span>
    </a>
  );
}
