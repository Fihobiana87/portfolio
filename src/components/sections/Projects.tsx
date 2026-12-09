import Image from "next/image";
import { designWork, projects, ui, type Lang, type Project } from "@/lib/content";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { TiltFrame } from "@/components/ui/TiltFrame";

function ProjectMeta({ p, lang }: { p: Project; lang: Lang }) {
  return (
    <p className="t-mono project__meta" data-reveal>
      <span className="project__code">{p.code}</span>
      <span>{p.kind[lang]}</span>
      <span className="project__status">
        <span className="sr-only">{ui.status[lang]} : </span>
        {p.status[lang]}
      </span>
    </p>
  );
}

function Details({ p, lang }: { p: Project; lang: Lang }) {
  return (
    <>
      {p.features && (
        <div data-reveal>
          <h4 className="t-mono project__label">{ui.features[lang]}</h4>
          <ul className="project__features">
            {p.features.map((f) => (
              <li key={f.fr}>{f[lang]}</li>
            ))}
          </ul>
        </div>
      )}
      <div data-reveal>
        <h4 className="t-mono project__label">{ui.stack[lang]}</h4>
        <ul className="tags">
          {p.tags.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
      {p.note && (
        <p className="project__note" data-reveal>
          <span className="t-mono">{ui.noteLabel[lang]}</span> {p.note[lang]}
        </p>
      )}
      {p.links && (
        <div className="project__links" data-reveal>
          {p.links.map((l, i) => (
            <ExternalLink key={l.href} href={l.href} lang={lang} className={i === 0 ? "btn btn-primary" : "btn btn-ghost"}>
              {l.label[lang]}
            </ExternalLink>
          ))}
        </div>
      )}
    </>
  );
}

function Nouvaka({ p, lang }: { p: Project; lang: Lang }) {
  const [main, ...rest] = p.images ?? [];
  return (
    <article className="project project--flagship" aria-labelledby={`${p.slug}-name`}>
      <ProjectMeta p={p} lang={lang} />
      <h3 id={`${p.slug}-name`} className="project__name project__name--xl" data-reveal>
        {p.name}
      </h3>
      <div className="project__flagship-grid">
        <div className="project__media" data-reveal>
          {main && (
            <TiltFrame className="screen">
              <Image src={main.src} alt={main.alt[lang]} width={main.width} height={main.height} sizes="(max-width: 1000px) 92vw, 60vw" />
            </TiltFrame>
          )}
          <div className="project__thumbs">
            {rest.map((img) => (
              <div className="screen screen--small" key={img.src}>
                <Image src={img.src} alt={img.alt[lang]} width={img.width} height={img.height} sizes="(max-width: 1000px) 45vw, 28vw" />
              </div>
            ))}
          </div>
        </div>
        <div className="project__body">
          <p className="t-lede" data-reveal>{p.summary[lang]}</p>
          <Details p={p} lang={lang} />
        </div>
      </div>
    </article>
  );
}

function MadaDocs({ p, lang }: { p: Project; lang: Lang }) {
  const docs = lang === "fr" ? ["CV", "Lettre", "Facture"] : ["CV", "Letter", "Invoice"];
  return (
    <article className="project project--split" aria-labelledby={`${p.slug}-name`}>
      <div className="project__body">
        <ProjectMeta p={p} lang={lang} />
        <h3 id={`${p.slug}-name`} className="project__name" data-reveal>{p.name}</h3>
        <p className="t-lede" data-reveal>{p.summary[lang]}</p>
        <Details p={p} lang={lang} />
      </div>
      <figure className="doc-stack" data-reveal>
        <div className="doc-stack__sheets" aria-hidden="true">
          {docs.map((d, i) => (
            <div key={d} className="doc-sheet" style={{ "--i": i } as React.CSSProperties}>
              <span className="t-mono">{d}</span>
              <span className="doc-sheet__lines" />
            </div>
          ))}
        </div>
        <figcaption className="t-mono">
          {ui.docTypes[lang]} : {docs.join(" · ")}
        </figcaption>
      </figure>
    </article>
  );
}

function Dashboard({ p, lang }: { p: Project; lang: Lang }) {
  return (
    <article className="project project--statement" aria-labelledby={`${p.slug}-name`}>
      <div className="statement" data-reveal aria-hidden="true">
        <span className="statement__num">5</span>
        <span className="statement__unit">min</span>
      </div>
      <div className="project__body">
        <ProjectMeta p={p} lang={lang} />
        <h3 id={`${p.slug}-name`} className="project__name" data-reveal>{p.name}</h3>
        <p className="t-lede" data-reveal>{p.summary[lang]}</p>
        <Details p={p} lang={lang} />
      </div>
    </article>
  );
}

function EKata({ p, lang }: { p: Project; lang: Lang }) {
  return (
    <article className="project project--strip" aria-labelledby={`${p.slug}-name`}>
      <div className="project__strip-head">
        <div>
          <ProjectMeta p={p} lang={lang} />
          <h3 id={`${p.slug}-name`} className="project__name" data-reveal>{p.name}</h3>
        </div>
        <p className="t-lede" data-reveal>{p.summary[lang]}</p>
      </div>
      <div className="strip" role="region" aria-label={`${p.name} — ${ui.gallery[lang]}`} tabIndex={0} data-reveal>
        <ul>
          {p.images?.map((img) => (
            <li key={img.src} className="screen">
              <Image src={img.src} alt={img.alt[lang]} width={img.width} height={img.height} sizes="(max-width: 700px) 85vw, 46vw" />
            </li>
          ))}
        </ul>
      </div>
      <div className="project__strip-details">
        <Details p={p} lang={lang} />
      </div>
    </article>
  );
}

function DesignWork({ lang }: { lang: Lang }) {
  return (
    <div className="design-work">
      <div className="design-work__head">
        <h3 className="project__name" data-reveal>{designWork.title[lang]}</h3>
        <p className="t-body" data-reveal>{designWork.lede[lang]}</p>
      </div>
      <ul className="design-work__grid" data-reveal-group>
        {designWork.items.map((it) => (
          <li key={it.caption}>
            <figure>
              <div className={`design-work__frame${it.light ? " design-work__frame--light" : ""}`}>
                <Image src={it.src} alt={`${it.caption} — ${it.sub[lang]}`} width={it.width} height={it.height} sizes="(max-width: 700px) 90vw, 30vw" />
              </div>
              <figcaption>
                <span className="design-work__caption">{it.caption}</span>
                <span className="t-mono">{it.sub[lang]}</span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Projects({ lang }: { lang: Lang }) {
  const by = (slug: Project["slug"]) => projects.find((p) => p.slug === slug)!;
  return (
    <section id="projects" className="section projects" aria-labelledby="projects-title">
      <div className="container">
        <SectionHeader id="projects" lang={lang} title={projectsHeadline(lang)} />
        <div className="projects__list">
          <Nouvaka p={by("nouvaka")} lang={lang} />
          <MadaDocs p={by("madadocs")} lang={lang} />
          <Dashboard p={by("dashboard-seo")} lang={lang} />
          <EKata p={by("e-kata")} lang={lang} />
          <DesignWork lang={lang} />
        </div>
      </div>
    </section>
  );
}

function projectsHeadline(lang: Lang) {
  return ui.projectsHeadline[lang];
}
