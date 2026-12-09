import { ui, type Lang } from "@/lib/content";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ConstellationMap } from "@/components/skills/ConstellationMap";

export function Skills({ lang }: { lang: Lang }) {
  return (
    <section id="skills" className="section skills" aria-labelledby="skills-title">
      <div className="container">
        <SectionHeader id="skills" lang={lang} title={ui.skillsHeadline[lang]}>
          <p className="t-body">{ui.skillsIntro[lang]}</p>
        </SectionHeader>
        <ConstellationMap lang={lang} />
      </div>
    </section>
  );
}
