"use client";

import { motion } from "framer-motion";
import type { Bi } from "@/lib/content";
import { useLang } from "@/lib/i18n";

export function SectionHeading({ index, title, headline }: { index: string; title: Bi; headline: Bi }) {
  const { t } = useLang();
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, ease: [0.16, 0.84, 0.26, 1] as [number, number, number, number] }}
      className="mb-10 max-w-2xl"
    >
      <span className="font-mono text-xs uppercase tracking-[0.2em] text-lavender">
        {index} — {t(title)}
      </span>
      <h2 className="mt-3 font-display text-3xl font-bold leading-tight sm:text-4xl">{t(headline)}</h2>
    </motion.div>
  );
}
