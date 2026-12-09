import { ArrowUpRight, FileDown, Mail, MessageCircle, Phone } from "lucide-react";
import { GithubIcon } from "@/components/ui/GithubIcon";
import { contact, identity, ui, type Lang } from "@/lib/content";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { CopyButton } from "@/components/ui/CopyButton";

export function Contact({ lang }: { lang: Lang }) {
  const channels = [
    { icon: MessageCircle, label: "WhatsApp", value: identity.phone.display, href: identity.whatsapp, external: true },
    { icon: Phone, label: lang === "fr" ? "Téléphone" : "Phone", value: identity.phone.display, href: identity.phone.href, external: false },
    { icon: GithubIcon, label: "GitHub", value: `@${identity.githubHandle}`, href: identity.github, external: true },
    { icon: FileDown, label: "CV", value: ui.downloadCv[lang], href: identity.cv, external: false, download: true },
  ];

  return (
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <div className="beacon" aria-hidden="true">
        <span />
        <span />
        <span />
        <i />
      </div>
      <div className="container">
        <SectionHeader id="contact" lang={lang} title={contact.headline[lang]}>
          <p className="t-body">{contact.lede[lang]}</p>
        </SectionHeader>

        <div className="contact__primary" data-reveal>
          <a className="contact__email" href={`mailto:${identity.email}`}>
            <Mail aria-hidden="true" size={22} strokeWidth={1.4} />
            <span className="contact__email-text">{identity.email}</span>
            <span className="sr-only"> — {ui.writeEmail[lang]}</span>
          </a>
          <div className="contact__actions">
            <a className="btn btn-primary" href={`mailto:${identity.email}`}>
              {ui.writeEmail[lang]}
              <ArrowUpRight aria-hidden="true" size={18} strokeWidth={1.6} />
            </a>
            <CopyButton value={identity.email} label={ui.copy[lang]} done={ui.copied[lang]} />
          </div>
        </div>

        <ul className="channels" data-reveal-group>
          {channels.map((c) => (
            <li key={c.label}>
              <a
                href={c.href}
                {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                {...(c.download ? { download: "" } : {})}
                className="channel"
              >
                <c.icon aria-hidden="true" size={18} strokeWidth={1.5} />
                <span className="t-mono channel__label">{c.label}</span>
                <span className="channel__value">{c.value}</span>
                {c.external && <span className="sr-only"> {ui.newTab[lang]}</span>}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
