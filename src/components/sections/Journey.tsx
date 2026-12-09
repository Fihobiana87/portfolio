import { journey, ui, type Lang } from "@/lib/content";
import { SectionHeader } from "@/components/ui/SectionHeader";

export function Journey({ lang }: { lang: Lang }) {
  return (
    <section id="journey" className="section journey" aria-labelledby="journey-title">
      <div className="container">
        <SectionHeader id="journey" lang={lang} title={ui.journeyHeadline[lang]} />
        <div className="trajectory" data-trajectory>
          <span className="trajectory__track" aria-hidden="true">
            <span className="trajectory__progress" />
          </span>
          <ol>
          {journey.map((step, i) => (
            <li key={i} className="trajectory__step" data-reveal data-last={i === journey.length - 1 ? "true" : undefined}>
              <span className="trajectory__node" aria-hidden="true" />
              <p className="t-mono trajectory__period">{step.period[lang]}</p>
              <div className="trajectory__content">
                <p className="t-mono trajectory__kind">{step.kind[lang]}</p>
                <h3 className="trajectory__title">{step.title[lang]}</h3>
                {step.place && <p className="trajectory__place">{step.place}</p>}
                {step.text && <p className="trajectory__text">{step.text[lang]}</p>}
              </div>
            </li>
          ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
