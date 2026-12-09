import { identity, sections, ui, type Lang } from "@/lib/content";

export function SiteFooter({ lang }: { lang: Lang }) {
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <p className="site-footer__name">
          {identity.firstName} <em>{identity.lastName}</em>
        </p>
        <nav aria-label={lang === "fr" ? "Pied de page" : "Footer"}>
          <ul className="site-footer__links">
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`}>{s.label[lang]}</a>
              </li>
            ))}
            <li>
              <a href={lang === "fr" ? "/en" : "/"} hrefLang={lang === "fr" ? "en" : "fr"}>
                {ui.switchLang[lang]}
              </a>
            </li>
          </ul>
        </nav>
        <p className="t-mono site-footer__legal">
          © 2026 {identity.name} — {identity.location}
          <a href="#top">{ui.backToTop[lang]} ↑</a>
        </p>
      </div>
    </footer>
  );
}
