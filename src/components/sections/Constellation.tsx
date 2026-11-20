"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { skills } from "@/lib/content";
import { useLang } from "@/lib/i18n";
import { SectionHeading } from "./SectionHeading";

const WIDTH = 640;
const HEIGHT = 420;
const CX = WIDTH / 2;
const CY = HEIGHT / 2 - 10;
const HUB_RADIUS = 130;

type Node = { x: number; y: number; label: string; isHub: boolean; group: string };

export function Constellation() {
  const { t } = useLang();
  const [active, setActive] = useState<{ group: string; skill?: string } | null>(null);

  const { nodes, links } = useMemo(() => {
    const nodes: Node[] = [];
    const links: { x1: number; y1: number; x2: number; y2: number; group: string }[] = [];
    const angleStep = (Math.PI * 2) / skills.length;

    skills.forEach((g, gi) => {
      const angle = angleStep * gi - Math.PI / 2;
      const hx = CX + Math.cos(angle) * HUB_RADIUS;
      const hy = CY + Math.sin(angle) * HUB_RADIUS * 0.82;
      nodes.push({ x: hx, y: hy, label: t(g.group), isHub: true, group: t(g.group) });
      links.push({ x1: CX, y1: CY, x2: hx, y2: hy, group: t(g.group) });

      const spread = Math.min(0.95, 0.24 * g.items.length);
      g.items.forEach((skill, si) => {
        const tFrac = g.items.length > 1 ? si / (g.items.length - 1) - 0.5 : 0;
        const skillAngle = angle + tFrac * spread;
        const r = HUB_RADIUS + 72;
        const sx = CX + Math.cos(skillAngle) * r;
        const sy = CY + Math.sin(skillAngle) * r * 0.82;
        nodes.push({ x: sx, y: sy, label: skill, isHub: false, group: t(g.group) });
        links.push({ x1: hx, y1: hy, x2: sx, y2: sy, group: t(g.group) });
      });
    });

    return { nodes, links };
  }, [t]);

  return (
    <section id="constellation" className="relative mx-auto max-w-6xl overflow-hidden px-6 py-28">
      <div className="relative z-10">
      <SectionHeading
        index="04"
        title={{ fr: "Compétences", en: "Skills" }}
        headline={{ fr: "Ma constellation de compétences.", en: "My skill constellation." }}
      />

      <motion.svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="w-full max-w-3xl"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
      >
        <g>
          {links.map((l, i) => (
            <line
              key={i}
              x1={l.x1}
              y1={l.y1}
              x2={l.x2}
              y2={l.y2}
              stroke={active?.group === l.group ? "var(--violet)" : "var(--line)"}
              strokeWidth={1}
              opacity={active?.group === l.group ? 0.7 : 0.5}
            />
          ))}
        </g>
        <g>
          {nodes.map((n, i) => {
            const isActiveGroup = active?.group === n.group;
            return (
              <g
                key={i}
                transform={`translate(${n.x}, ${n.y})`}
                className="cursor-pointer"
                tabIndex={0}
                role="button"
                aria-label={n.label}
                onMouseEnter={() => setActive({ group: n.group, skill: n.isHub ? undefined : n.label })}
                onFocus={() => setActive({ group: n.group, skill: n.isHub ? undefined : n.label })}
              >
                <circle
                  r={n.isHub ? 5 : 3.2}
                  fill={isActiveGroup ? "var(--violet)" : "var(--aurora)"}
                  opacity={n.isHub ? 1 : 0.85}
                />
                <text
                  x={n.x > CX ? 9 : -9}
                  y={4}
                  textAnchor={n.x > CX ? "start" : "end"}
                  className={n.isHub ? "font-sans text-[11px] font-bold" : "font-sans text-[10px]"}
                  fill={isActiveGroup ? "var(--starlight)" : "var(--muted)"}
                >
                  {n.label}
                </text>
              </g>
            );
          })}
        </g>
      </motion.svg>

      <p className="mt-4 min-h-6 font-mono text-xs text-muted">
        {active ? (
          <>
            <strong className="text-starlight">{active.group}</strong>
            {active.skill ? ` — ${active.skill}` : ""}
          </>
        ) : (
          t({ fr: "Survolez un point pour en savoir plus.", en: "Hover a node to learn more." })
        )}
      </p>
      </div>
    </section>
  );
}
