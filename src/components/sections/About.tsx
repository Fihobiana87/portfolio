import Image from "next/image";
import { about, ui, type Lang } from "@/lib/content";
import { SectionHeader } from "@/components/ui/SectionHeader";

/** Three overlapping orbits — marketing, commerce, AI — around one goal. */
function TriadDiagram({ lang }: { lang: Lang }) {
  const [a, b, c] = about.triad.map((t) => t[lang]);
  return (
    <figure className="triad" data-reveal>
      <svg viewBox="0 0 400 300" role="img" aria-labelledby="triad-caption">
        <g className="triad__orbits" fill="none" strokeWidth="1">
          <ellipse cx="160" cy="130" rx="105" ry="105" />
          <ellipse cx="240" cy="130" rx="105" ry="105" />
          <ellipse cx="200" cy="195" rx="105" ry="105" />
        </g>
        <circle className="triad__core" cx="200" cy="152" r="5" />
        <circle className="triad__pulse" cx="200" cy="152" r="5" />
        <text x="100" y="105" className="triad__label">{a}</text>
        <text x="300" y="105" className="triad__label" textAnchor="end">{b}</text>
        <text x="200" y="262" className="triad__label" textAnchor="middle">{c}</text>
      </svg>
      <figcaption id="triad-caption" className="t-mono">{about.triadCaption[lang]}</figcaption>
    </figure>
  );
}

export function About({ lang }: { lang: Lang }) {
  return (
    <section id="about" className="section about" aria-labelledby="about-title">
      <div className="container">
        <SectionHeader id="about" lang={lang} title={about.headline[lang]} />

        <div className="about__grid">
          <div className="about__visual">
            <div className="about__horizon" aria-hidden="true" />
            <Image
              className="about__portrait"
              src="/images/photos/portrait-observatory.webp"
              alt={about.portraitAlt[lang]}
              width={896}
              height={1200}
              sizes="(max-width: 900px) 80vw, 40vw"
              data-reveal
            />
          </div>

          <div className="about__text">
            <p className="t-lede" data-reveal>{about.profile[lang]}</p>
            <p className="t-body" data-reveal>{about.method[lang]}</p>

            <TriadDiagram lang={lang} />

            <h3 className="t-mono about__subhead" data-reveal>{ui.values[lang]}</h3>
            <ol className="values" data-reveal-group>
              {about.values.map((v, i) => (
                <li key={v.title.fr} className="values__item">
                  <span className="t-mono values__index">0{i + 1}</span>
                  <h4 className="values__title">{v.title[lang]}</h4>
                  <p className="values__text">{v.text[lang]}</p>
                </li>
              ))}
            </ol>

            <div className="about__facts" data-reveal>
              <div>
                <h3 className="t-mono about__subhead">{ui.languages[lang]}</h3>
                <ul className="facts">
                  {about.languages.map((l) => (
                    <li key={l.name.fr}>
                      <span>{l.name[lang]}</span>
                      <span className="facts__value">{l.level[lang]}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="t-mono about__subhead">{ui.interests[lang]}</h3>
                <ul className="facts">
                  {about.interests.map((x) => (
                    <li key={x.fr}>{x[lang]}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        <blockquote className="about__quote" data-reveal>
          <p>{lang === "fr" ? `« ${about.quote.fr} »` : `“${about.quote.en}”`}</p>
          <footer className="t-mono">— Fihobiana Razafindraibe</footer>
        </blockquote>
      </div>
    </section>
  );
}
