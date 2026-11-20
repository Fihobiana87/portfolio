"use client";

import { useRef } from "react";
import { motion, type Variants } from "framer-motion";
import { HeroScene } from "@/components/hero/HeroScene";
import { identity, stats } from "@/lib/content";
import { useLang } from "@/lib/i18n";
import { useMagnetic } from "@/lib/useMagnetic";

const EASE_OUT: [number, number, number, number] = [0.16, 0.84, 0.26, 1];

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.7, delay: 0.15 + i * 0.09, ease: EASE_OUT } }),
};

const textShadow = { textShadow: "0 2px 18px rgba(0,0,0,0.85), 0 1px 3px rgba(0,0,0,0.9)" };

export function Universe() {
  const { t } = useLang();
  const projectsCtaRef = useRef<HTMLAnchorElement>(null);
  const journeyCtaRef = useRef<HTMLAnchorElement>(null);
  const githubRef = useRef<HTMLAnchorElement>(null);
  const emailRef = useRef<HTMLAnchorElement>(null);
  useMagnetic(projectsCtaRef, 70, 0.35);
  useMagnetic(journeyCtaRef, 70, 0.35);
  useMagnetic(githubRef, 50, 0.4);
  useMagnetic(emailRef, 50, 0.4);

  return (
    <section id="universe" className="relative flex min-h-screen flex-col overflow-hidden">
      <HeroScene heroId="universe" />
      <div
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{ background: "linear-gradient(100deg, rgba(3,2,12,0.82) 0%, rgba(3,2,12,0.55) 32%, transparent 62%)" }}
      />

      <div className="pointer-events-none relative z-[2] flex flex-1 flex-col justify-center px-6 pt-24 pb-6 sm:px-12">
        <div className="pointer-events-auto max-w-lg">
          <motion.span
            custom={0}
            initial="hidden"
            animate="show"
            variants={fadeUp}
            className="inline-flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-[0.14em] text-lavender"
            style={textShadow}
          >
            <i className="h-2 w-2 rounded-full bg-violet shadow-[0_0_0_4px_rgba(132,87,255,0.22)]" />
            {t(identity.role)}
          </motion.span>

          <motion.h1
            custom={1}
            initial="hidden"
            animate="show"
            variants={fadeUp}
            className="mt-3 font-display text-4xl font-bold leading-[1.02] sm:text-6xl"
            style={{ filter: "drop-shadow(0 2px 16px rgba(0,0,0,0.85))" }}
          >
            <span style={textShadow}>Fihobiana</span>
            <span className="mt-1 block text-gradient">Razafindraibe</span>
          </motion.h1>

          <motion.p custom={2} initial="hidden" animate="show" variants={fadeUp} className="mt-4 max-w-md font-sans text-base text-starlight" style={textShadow}>
            {t(identity.bio)}
          </motion.p>

          <motion.div
            custom={3}
            initial="hidden"
            animate="show"
            variants={fadeUp}
            className="mt-5 flex flex-wrap items-center gap-4 font-mono text-xs uppercase tracking-[0.1em] text-starlight/80"
            style={textShadow}
          >
            <span>{identity.location}</span>
            <span className="h-1 w-1 rounded-full bg-violet" />
            <span>{t(identity.available)}</span>
          </motion.div>

          <motion.div custom={4} initial="hidden" animate="show" variants={fadeUp} className="mt-7 flex flex-wrap items-center gap-4">
            <a
              ref={projectsCtaRef}
              href="#galaxies"
              className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white shadow-[0_14px_30px_-10px_rgba(132,87,255,0.55)] transition hover:shadow-[0_18px_36px_-10px_rgba(132,87,255,0.7)]"
              style={{ background: "linear-gradient(100deg, var(--violet), #7a5cff)" }}
            >
              {t({ fr: "Découvrir mes projets", en: "Discover my projects" })}
              <span aria-hidden>→</span>
            </a>
            <a
              ref={journeyCtaRef}
              href="#orbit"
              className="inline-flex items-center gap-2 rounded-full border border-line bg-void/50 px-6 py-3 text-sm font-bold text-starlight backdrop-blur-sm transition hover:border-lavender"
            >
              {t({ fr: "Voir mon parcours", en: "See my journey" })}
            </a>
          </motion.div>

          <motion.div custom={5} initial="hidden" animate="show" variants={fadeUp} className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-2">
            {stats.map((s) => (
              <div key={s.label.fr}>
                <strong className="block font-display text-2xl font-bold text-gradient">{s.value}</strong>
                <span className="text-xs text-starlight/70" style={textShadow}>
                  {t(s.label)}
                </span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      <div className="pointer-events-none relative z-[2] flex items-center justify-between px-6 pb-6 font-mono text-[11px] uppercase tracking-[0.14em] text-starlight/70" style={textShadow}>
        <span className="pointer-events-auto">{t({ fr: "Scroll pour explorer", en: "Scroll to explore" })}</span>
        <div className="pointer-events-auto flex gap-2">
          <a ref={githubRef} href={identity.github} target="_blank" rel="noopener" aria-label="GitHub" className="grid h-9 w-9 place-items-center rounded-full border border-line bg-void/40 transition hover:border-lavender">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M12 .5A11.5 11.5 0 0 0 .5 12c0 5.1 3.29 9.43 7.86 10.96.57.1.78-.25.78-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.18 1.18a11.06 11.06 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.77.12 3.06.74.8 1.18 1.83 1.18 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.07.78 2.16v3.2c0 .32.21.67.79.56A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5Z" /></svg>
          </a>
          <a ref={emailRef} href="mailto:razafindraibe.fihobiana877@gmail.com" aria-label="Email" className="grid h-9 w-9 place-items-center rounded-full border border-line bg-void/40 transition hover:border-lavender">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M2 5.5A1.5 1.5 0 0 1 3.5 4h17A1.5 1.5 0 0 1 22 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-17A1.5 1.5 0 0 1 2 18.5v-13Zm2.2.2 7.3 5.6a.8.8 0 0 0 1 0l7.3-5.6H4.2Z" /></svg>
          </a>
        </div>
      </div>
    </section>
  );
}
