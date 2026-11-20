"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Compass, Zap, Handshake, Layers } from "lucide-react";
import { orbit } from "@/lib/content";
import { useLang } from "@/lib/i18n";
import { SectionHeading } from "./SectionHeading";
import { MiniCanvas } from "@/components/MiniCanvas";
import { OrbitTokenScene } from "@/components/hero/OrbitToken";

const icons = { compass: Compass, bolt: Zap, handshake: Handshake, layers: Layers };

export function Orbit() {
  const { t } = useLang();

  return (
    <section id="orbit" className="relative mx-auto max-w-6xl px-6 py-28">
      <MiniCanvas className="pointer-events-none absolute right-0 top-4 hidden h-72 w-72 opacity-90 md:block" camera={{ position: [0, 0.4, 5] }}>
        <OrbitTokenScene />
      </MiniCanvas>

      <div className="relative z-10">
      <SectionHeading index="02" title={{ fr: "À propos", en: "About" }} headline={orbit.headline} />

      <p className="max-w-xl font-sans text-base text-starlight/75">{t(orbit.lede)}</p>

      <div className="mt-12 grid grid-cols-2 gap-4 border-t border-line pt-8 md:grid-cols-4">
        {orbit.values.map((v, i) => {
          const Icon = icons[v.icon as keyof typeof icons];
          return (
            <motion.div
              key={v.icon}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.07 }}
            >
              <Icon className="h-5 w-5 text-violet" />
              <h3 className="mt-3 font-display text-sm font-bold">{t(v.title)}</h3>
              <p className="mt-1 text-sm text-muted">{t(v.text)}</p>
            </motion.div>
          );
        })}
      </div>

      <div className="mt-16 grid gap-10 md:grid-cols-[1fr_1.1fr]">
        <div className="relative border-l border-line pl-6">
          {orbit.timeline.map((step, i) => (
            <motion.div
              key={step.title.fr}
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.06 }}
              className="relative pb-8 last:pb-0"
            >
              <span className="absolute -left-[1.95rem] top-1 h-2 w-2 rounded-full bg-violet shadow-[0_0_0_4px_rgba(132,87,255,0.18)]" />
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-lavender">{t(step.tag)}</span>
              <p className="mt-1 text-sm text-starlight/85">{t(step.title)}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-3">
          {orbit.gallery.map((g) => (
            <figure key={g.caption} className="overflow-hidden rounded-lg border border-line bg-white/5">
              <div className="relative aspect-square">
                <Image src={g.image} alt={g.caption} fill className="object-contain p-3 opacity-90" sizes="200px" />
              </div>
              <figcaption className="px-3 pb-3">
                <strong className="block text-xs font-bold">{g.caption}</strong>
                <span className="text-[11px] text-muted">{t(g.sub)}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
      </div>
    </section>
  );
}
