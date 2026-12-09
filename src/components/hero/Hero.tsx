import { ArrowDownRight, ArrowRight } from "lucide-react";
import { identity, ui, type Lang } from "@/lib/content";
import { HeroStage } from "./HeroStage";

const figure = {
  fr: "Fig. 01 — Planète procédurale, calculée en temps réel",
  en: "Fig. 01 — Procedural planet, rendered in real time",
};

export function Hero({ lang }: { lang: Lang }) {
  return (
    <section id="top" className="hero" aria-labelledby="hero-title">
      <HeroStage heroId="top" />
      <div className="hero-veil" aria-hidden="true" />

      <div className="container hero-inner">
        <p className="t-mono hero-kicker hero-in" style={{ "--d": "0ms" } as React.CSSProperties}>
          <span className="status-dot" aria-hidden="true" />
          {identity.available[lang]} <span aria-hidden="true">·</span> {identity.location}
        </p>

        <h1 id="hero-title" className="hero-title">
          <span className="hero-line hero-in" style={{ "--d": "80ms" } as React.CSSProperties}>
            {identity.firstName}
          </span>
          <span className="hero-line hero-line--italic hero-in" style={{ "--d": "160ms" } as React.CSSProperties}>
            {identity.lastName}
          </span>
        </h1>

        <p className="hero-role hero-in" style={{ "--d": "260ms" } as React.CSSProperties}>
          {identity.role[lang]}
        </p>
        <p className="hero-intro hero-in" style={{ "--d": "320ms" } as React.CSSProperties}>
          {identity.intro[lang]}
        </p>

        <div className="hero-actions hero-in" style={{ "--d": "400ms" } as React.CSSProperties}>
          <a className="btn btn-primary" href="#projects">
            {ui.exploreProjects[lang]}
            <ArrowDownRight aria-hidden="true" size={18} strokeWidth={1.6} />
          </a>
          <a className="btn btn-ghost" href="#contact">
            {ui.contactMe[lang]}
            <ArrowRight aria-hidden="true" size={18} strokeWidth={1.6} />
          </a>
        </div>
      </div>

      <div className="container hero-foot">
        <span className="t-mono">{identity.disciplines[lang]}</span>
        <a className="scroll-cue t-mono" href="#about">
          <span className="scroll-cue__track" aria-hidden="true">
            <span className="scroll-cue__dot" />
          </span>
          {ui.scroll[lang]}
        </a>
        <span className="t-mono hero-figure">{figure[lang]}</span>
      </div>
    </section>
  );
}
