"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUpRight, Info, Lock } from "lucide-react";
import { projects } from "@/lib/content";
import { useLang } from "@/lib/i18n";
import { SectionHeading } from "./SectionHeading";
import { MiniCanvas } from "@/components/MiniCanvas";
import { GalaxiesScene } from "@/components/hero/GalaxiesScene";

export function Galaxies() {
  const { t } = useLang();

  return (
    <section id="galaxies" className="relative mx-auto max-w-6xl px-6 py-28">
      <MiniCanvas className="pointer-events-none absolute right-0 top-10 hidden h-80 w-80 opacity-80 lg:block" camera={{ position: [0, 0, 6] }}>
        <GalaxiesScene />
      </MiniCanvas>

      <div className="relative z-10">
      <SectionHeading
        index="03"
        title={{ fr: "Projets", en: "Projects" }}
        headline={{ fr: "Quatre mondes, une même logique.", en: "Four worlds, one logic." }}
      />

      <div className="grid gap-6 md:grid-cols-2">
        {projects.map((p, i) => (
          <motion.article
            key={p.slug}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6, delay: i * 0.06 }}
            className="flex flex-col overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-white/[0.06] to-transparent"
          >
            {p.gallery?.[0] && (
              <div className="relative aspect-[16/9]">
                <Image src={p.gallery[0]} alt={p.name} fill className="object-cover" sizes="(min-width:768px) 48vw, 100vw" />
              </div>
            )}
            <div className="flex flex-1 flex-col p-6">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-xl font-bold">{p.name}</h3>
                <span className="whitespace-nowrap rounded-full border border-line px-3 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-lavender">
                  {t(p.badge)}
                </span>
              </div>
              <p className="mt-2 text-sm text-starlight/75">{t(p.summary)}</p>

              <div className="mt-3 flex flex-wrap gap-2">
                {p.tags.map((tag) => (
                  <span key={tag} className="rounded-full border border-line px-2.5 py-1 font-mono text-[11px] text-muted">
                    {tag}
                  </span>
                ))}
              </div>

              {p.features && (
                <ul className="mt-4 space-y-1.5 text-sm text-starlight/70">
                  {p.features.map((f) => (
                    <li key={f.fr} className="flex gap-2">
                      <span className="mt-1.5 h-1 w-1 flex-none rounded-full bg-aurora" />
                      {t(f)}
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-auto pt-5">
                {p.links && (
                  <div className="flex flex-wrap gap-3">
                    {p.links.map((l) => (
                      <a
                        key={l.href}
                        href={l.href}
                        target="_blank"
                        rel="noopener"
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-starlight transition hover:text-lavender"
                      >
                        {t(l.label)} <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    ))}
                  </div>
                )}
                {p.note && (
                  <p className="mt-3 flex items-start gap-2 font-mono text-[11px] text-muted">
                    {p.slug === "nuklear" ? <Lock className="h-3.5 w-3.5 flex-none text-lavender" /> : <Info className="h-3.5 w-3.5 flex-none text-lavender" />}
                    {t(p.note)}
                  </p>
                )}
              </div>
            </div>
          </motion.article>
        ))}
      </div>
      </div>
    </section>
  );
}
