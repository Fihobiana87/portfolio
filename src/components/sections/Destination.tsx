"use client";

import { useRef, useState, type FormEvent } from "react";
import { Mail, Phone, Download, MessageCircle } from "lucide-react";
import { contact, identity } from "@/lib/content";
import { useLang } from "@/lib/i18n";
import { useMagnetic } from "@/lib/useMagnetic";
import { SectionHeading } from "./SectionHeading";
import { MiniCanvas } from "@/components/MiniCanvas";
import { DestinationScene } from "@/components/hero/DestinationScene";

export function Destination() {
  const { t, lang } = useLang();
  const [status, setStatus] = useState<string | null>(null);
  const submitRef = useRef<HTMLButtonElement>(null);
  useMagnetic(submitRef, 70, 0.35);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    for (const field of ["name", "email", "subject", "message"]) {
      if (!String(data.get(field) ?? "").trim()) {
        setStatus(lang === "en" ? "Please fill in all fields." : "Merci de compléter tous les champs.");
        return;
      }
    }
    const subject = encodeURIComponent(String(data.get("subject")));
    const body = encodeURIComponent(`Nom: ${data.get("name")}\nEmail: ${data.get("email")}\n\n${data.get("message")}`);
    setStatus(lang === "en" ? "Opening your email app…" : "Ouverture de votre application email…");
    window.location.href = `mailto:${identity.email}?subject=${subject}&body=${body}`;
    form.reset();
  }

  return (
    <section id="destination" className="relative mx-auto max-w-6xl px-6 py-28">
      <MiniCanvas className="pointer-events-none absolute right-0 top-6 hidden h-72 w-72 opacity-85 lg:block" camera={{ position: [0, 0, 5.5] }}>
        <DestinationScene />
      </MiniCanvas>

      <div className="relative z-10">
      <SectionHeading index="05" title={{ fr: "Contact", en: "Contact" }} headline={contact.headline} />
      <p className="max-w-xl text-sm text-starlight/75">{t(contact.lede)}</p>

      <div className="mt-12 grid gap-12 md:grid-cols-2">
        <div className="flex flex-col divide-y divide-line border-y border-line">
          <a href={`mailto:${identity.email}`} className="flex items-center justify-between py-4 font-display text-lg font-bold transition hover:text-lavender">
            <span className="flex items-center gap-3"><Mail className="h-4 w-4 text-violet" />Email</span>
            <span className="font-mono text-[11px] uppercase text-muted">{t({ fr: "Écrire", en: "Write" })}</span>
          </a>
          <div className="flex items-center justify-between py-4">
            <div className="flex flex-col gap-1 font-display text-base font-bold">
              {identity.phones.map((p) => (
                <a key={p} href={`tel:${p.replace(/\s/g, "")}`} className="transition hover:text-lavender">
                  {p}
                </a>
              ))}
            </div>
            <span className="flex items-center gap-2 font-mono text-[11px] uppercase text-muted"><Phone className="h-3.5 w-3.5" />{t({ fr: "Téléphone", en: "Phone" })}</span>
          </div>
          <a href={identity.whatsapp} target="_blank" rel="noopener" className="flex items-center justify-between py-4 font-display text-lg font-bold transition hover:text-lavender">
            <span className="flex items-center gap-3"><MessageCircle className="h-4 w-4 text-[#25d366]" />WhatsApp</span>
            <span className="font-mono text-[11px] uppercase text-muted">{t({ fr: "Discuter", en: "Chat" })}</span>
          </a>
          <a href={identity.cv} download className="flex items-center justify-between py-4 font-display text-lg font-bold transition hover:text-lavender">
            <span>CV</span>
            <span className="flex items-center gap-2 font-mono text-[11px] uppercase text-muted"><Download className="h-3.5 w-3.5" />{t({ fr: "Télécharger", en: "Download" })}</span>
          </a>
        </div>

        <form onSubmit={onSubmit} className="grid grid-cols-2 gap-5">
          <div className="col-span-1">
            <label htmlFor="name" className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
              {t({ fr: "Nom", en: "Name" })}
            </label>
            <input id="name" name="name" required className="w-full border-b border-line bg-transparent pb-2 text-sm outline-none focus:border-violet" />
          </div>
          <div className="col-span-1">
            <label htmlFor="email" className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
              Email
            </label>
            <input id="email" name="email" type="email" required className="w-full border-b border-line bg-transparent pb-2 text-sm outline-none focus:border-violet" />
          </div>
          <div className="col-span-2">
            <label htmlFor="subject" className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
              {t({ fr: "Sujet", en: "Subject" })}
            </label>
            <input id="subject" name="subject" required className="w-full border-b border-line bg-transparent pb-2 text-sm outline-none focus:border-violet" />
          </div>
          <div className="col-span-2">
            <label htmlFor="message" className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
              Message
            </label>
            <textarea id="message" name="message" rows={4} required className="w-full border-b border-line bg-transparent pb-2 text-sm outline-none focus:border-violet" />
          </div>
          <div className="col-span-2 mt-2 flex items-center gap-4">
            <button
              ref={submitRef}
              type="submit"
              className="rounded-full px-6 py-3 text-sm font-bold text-white"
              style={{ background: "linear-gradient(100deg, var(--violet), #7a5cff)" }}
            >
              {t({ fr: "Envoyer le message", en: "Send message" })}
            </button>
            {status && <p className="font-mono text-xs text-lavender" aria-live="polite">{status}</p>}
          </div>
        </form>
      </div>
      </div>
    </section>
  );
}
