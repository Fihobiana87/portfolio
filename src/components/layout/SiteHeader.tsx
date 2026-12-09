"use client";

import { useEffect, useRef, useState } from "react";
import { identity, sections, ui, type Lang, type SectionId } from "@/lib/content";
import { LocalTime } from "./LocalTime";

export function SiteHeader({ lang }: { lang: Lang }) {
  const [active, setActive] = useState<SectionId | null>(null);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  // Active section: the one crossing the middle band of the viewport.
  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id)).filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id as SectionId);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    const top = document.getElementById("top");
    const topIo = new IntersectionObserver(([e]) => e.isIntersecting && setActive(null), { rootMargin: "-45% 0px -50% 0px" });
    if (top) topIo.observe(top);
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      topIo.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Mobile menu: escape to close, keep focus inside, lock page scroll.
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const main = document.getElementById("main");
    const button = menuButton.current;
    main?.setAttribute("inert", "");
    panel.current?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key !== "Tab" || !panel.current) return;
      const focusables = panel.current.querySelectorAll<HTMLElement>("a, button");
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      main?.removeAttribute("inert");
      document.removeEventListener("keydown", onKey);
      button?.focus();
    };
  }, [open]);

  const otherLang: Lang = lang === "fr" ? "en" : "fr";
  const otherHref = otherLang === "fr" ? "/" : "/en";

  return (
    <header className="site-header" data-scrolled={scrolled ? "true" : "false"} data-open={open ? "true" : "false"}>
      <div className="container site-header__bar">
        <a className="brand" href="#top" aria-label={`${identity.name} — ${ui.backToTop[lang]}`}>
          <span className="brand__mark" aria-hidden="true" />
          <span className="brand__name">
            Fihobiana<span className="brand__last"> Razafindraibe</span>
          </span>
        </a>

        <nav className="site-nav" aria-label={ui.mainNav[lang]}>
          <ol>
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} aria-current={active === s.id ? "location" : undefined} className="site-nav__link">
                  <span className="site-nav__orbit" aria-hidden="true">
                    <span />
                  </span>
                  <span className="site-nav__meta" aria-hidden="true">
                    {s.index} {s.metaphor[lang]}
                  </span>
                  <span className="site-nav__label">{s.label[lang]}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="site-header__tools">
          <LocalTime lang={lang} className="site-header__time" />
          <a className="lang-switch" href={otherHref} hrefLang={otherLang} lang={otherLang}>
            <span aria-hidden="true">{otherLang.toUpperCase()}</span>
            <span className="sr-only">{ui.switchLang[lang]}</span>
          </a>
          <button
            ref={menuButton}
            type="button"
            className="menu-toggle"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="menu-toggle__lines" aria-hidden="true" />
            <span className="sr-only">{open ? ui.close[lang] : ui.menu[lang]}</span>
          </button>
        </div>
      </div>

      <div id="mobile-menu" ref={panel} className="mobile-menu" hidden={!open}>
        <nav aria-label={ui.mainNav[lang]}>
          <ol>
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} onClick={() => setOpen(false)} aria-current={active === s.id ? "location" : undefined}>
                  <span className="t-mono">
                    {s.index} · {s.metaphor[lang]}
                  </span>
                  <span className="mobile-menu__label">{s.label[lang]}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="mobile-menu__foot">
          <a className="t-mono" href={`mailto:${identity.email}`}>
            {identity.email}
          </a>
          <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>
            {ui.close[lang]}
          </button>
        </div>
      </div>
    </header>
  );
}
