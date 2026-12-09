import type { ReactNode } from "react";
import { sections, type Lang, type SectionId } from "@/lib/content";

export function SectionHeader({ id, lang, title, children }: { id: SectionId; lang: Lang; title: ReactNode; children?: ReactNode }) {
  const s = sections.find((x) => x.id === id)!;
  return (
    <header className="section-head">
      <p className="t-mono section-head__meta" data-reveal>
        <span className="section-head__index">{s.index}</span>
        <span>{s.metaphor[lang]}</span>
        <span aria-hidden="true" className="section-head__rule" />
        <span>{s.label[lang]}</span>
      </p>
      <h2 id={`${id}-title`} className="t-h2 section-head__title" data-reveal>
        {title}
      </h2>
      {children && (
        <div className="section-head__lede" data-reveal>
          {children}
        </div>
      )}
    </header>
  );
}
