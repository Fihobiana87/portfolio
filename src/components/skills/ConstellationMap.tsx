"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { withGsap } from "@/lib/gsap";
import { skillGroups, skills, ui, type Lang, type SkillGroupId } from "@/lib/content";
import { computeLayout, VIEW } from "./layout";

type Filter = SkillGroupId | "all";

export function ConstellationMap({ lang }: { lang: Lang }) {
  const root = useRef<HTMLDivElement>(null);
  const { placed, edges, centers } = useMemo(() => computeLayout(), []);
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");

  const byId = useMemo(() => Object.fromEntries(skills.map((s) => [s.id, s])), []);
  const posById = useMemo(() => Object.fromEntries(placed.map((p) => [p.id, p])), [placed]);
  const neighbours = useMemo(() => {
    const m: Record<string, Set<string>> = {};
    for (const e of edges) {
      (m[e.a] ??= new Set()).add(e.b);
      (m[e.b] ??= new Set()).add(e.a);
    }
    return m;
  }, [edges]);

  // Only explicit, meaningful links are listed as "connected to"; the chain
  // edges that draw each constellation's outline are purely visual.
  const related = useMemo(() => {
    const m: Record<string, string[]> = {};
    for (const e of edges)
      if (e.kind === "link") {
        (m[e.a] ??= []).push(e.b);
        (m[e.b] ??= []).push(e.a);
      }
    return m;
  }, [edges]);

  const focus = hovered ?? selected;
  const focusSet = focus ? new Set([focus, ...(neighbours[focus] ?? [])]) : null;
  const detail = focus ? byId[focus] : null;

  const nodeState = (id: string) => {
    const inFilter = filter === "all" || byId[id].group === filter;
    if (focusSet) return focusSet.has(id) ? (id === focus ? "focus" : "near") : "dim";
    return inFilter ? "idle" : "dim";
  };
  const edgeState = (a: string, b: string) => {
    if (focus) return a === focus || b === focus ? "on" : "off";
    if (filter !== "all") return byId[a].group === filter && byId[b].group === filter ? "on" : "off";
    return "idle";
  };

  // Draw the constellation once, when it scrolls into view.
  useEffect(
    () =>
      withGsap(({ gsap }) => {
        const el = root.current;
        if (!el) return;
        const mm = gsap.matchMedia();
        mm.add("(prefers-reduced-motion: no-preference)", () => {
          // Already on screen or above it: leave it as it is.
          if (el.getBoundingClientRect().top < window.innerHeight * 0.75) return;
          const lines = gsap.utils.toArray<SVGLineElement>(el.querySelectorAll(".constellation__lines line"));
          lines.forEach((l) => {
            const len = Math.hypot(+l.getAttribute("x2")! - +l.getAttribute("x1")!, +l.getAttribute("y2")! - +l.getAttribute("y1")!);
            gsap.set(l, { strokeDasharray: len, strokeDashoffset: len });
          });
          const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 75%", once: true } });
          tl.from(el.querySelectorAll(".constellation__star"), {
            scale: 0,
            opacity: 0,
            duration: 0.6,
            ease: "back.out(2)",
            stagger: { each: 0.025, from: "random" },
          }).to(
            lines,
            { strokeDashoffset: 0, duration: 1.1, ease: "power2.inOut", stagger: 0.012, clearProps: "strokeDasharray,strokeDashoffset" },
            0.25,
          );
        });
        return () => mm.revert();
      }),
    [],
  );

  const lines = (mode: "wide" | "tall") => (
    <svg
      className={`constellation__lines constellation__lines--${mode}`}
      viewBox={`0 0 ${VIEW[mode].w} ${VIEW[mode].h}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {edges.map((e) => {
        const a = posById[e.a][mode];
        const b = posById[e.b][mode];
        return <line key={`${e.a}-${e.b}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} data-kind={e.kind} data-state={edgeState(e.a, e.b)} />;
      })}
    </svg>
  );

  const groupName = (g: SkillGroupId) => skillGroups.find((x) => x.id === g)!.name[lang];

  return (
    <div className="constellation" ref={root} onKeyDown={(e) => e.key === "Escape" && (setSelected(null), setHovered(null))}>
      <div className="constellation__filters" role="group" aria-label={lang === "fr" ? "Filtrer par domaine" : "Filter by area"}>
        <button type="button" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
          {ui.allGroups[lang]}
        </button>
        {skillGroups.map((g) => (
          <button key={g.id} type="button" aria-pressed={filter === g.id} onClick={() => setFilter(g.id)}>
            {g.name[lang]}
          </button>
        ))}
      </div>

      <div className="constellation__body">
        <div className="constellation__sky" onPointerLeave={() => setHovered(null)}>
          {lines("wide")}
          {lines("tall")}

          {skillGroups.map((g) => (
            <span
              key={`label-${g.id}`}
              className="constellation__group"
              data-dim={filter !== "all" && filter !== g.id ? "true" : undefined}
              aria-hidden="true"
              style={
                {
                  "--x": `${(centers[g.id].wide[0] / VIEW.wide.w) * 100}%`,
                  "--y": `${(centers[g.id].wide[1] / VIEW.wide.h) * 100}%`,
                  "--mx": `${(centers[g.id].tall[0] / VIEW.tall.w) * 100}%`,
                  "--my": `${(centers[g.id].tall[1] / VIEW.tall.h) * 100}%`,
                } as React.CSSProperties
              }
            >
              {g.name[lang]}
            </span>
          ))}

          {skillGroups.map((g) => (
            <div key={g.id} className="constellation__cluster">
              <h3 className="sr-only">{g.name[lang]}</h3>
              <ul>
                {placed
                  .filter((p) => p.group === g.id)
                  .map((p) => {
                    const s = byId[p.id];
                    return (
                      <li
                        key={p.id}
                        className="constellation__node"
                        style={
                          {
                            "--x": `${(p.wide[0] / VIEW.wide.w) * 100}%`,
                            "--y": `${(p.wide[1] / VIEW.wide.h) * 100}%`,
                            "--mx": `${(p.tall[0] / VIEW.tall.w) * 100}%`,
                            "--my": `${(p.tall[1] / VIEW.tall.h) * 100}%`,
                            "--mag": p.mag,
                          } as React.CSSProperties
                        }
                      >
                        <button
                          type="button"
                          data-state={nodeState(p.id)}
                          aria-pressed={selected === p.id}
                          onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(p.id)}
                          onFocus={() => setHovered(p.id)}
                          onBlur={() => setHovered(null)}
                          onClick={() => setSelected((cur) => (cur === p.id ? null : p.id))}
                        >
                          <span className="constellation__star" aria-hidden="true" />
                          <span className="constellation__name">{s.name[lang]}</span>
                        </button>
                      </li>
                    );
                  })}
              </ul>
            </div>
          ))}
        </div>

        <aside id="constellation-detail" className="constellation__detail" aria-live="polite">
          {detail ? (
            <>
              <p className="t-mono">{groupName(detail.group)}</p>
              <p className="constellation__detail-name">{detail.name[lang]}</p>
              {detail.evidence && (
                <p className="constellation__detail-row">
                  <span className="t-mono">{ui.usedIn[lang]}</span>
                  <span>{detail.evidence[lang]}</span>
                </p>
              )}
              {related[detail.id] && (
                <div className="constellation__detail-row">
                  <span className="t-mono">{ui.connectedTo[lang]}</span>
                  <ul className="tags tags--small">
                    {related[detail.id].map((n) => (
                      <li key={n}>{byId[n].name[lang]}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <p className="constellation__hint">{ui.selectSkill[lang]}</p>
          )}
        </aside>
      </div>
    </div>
  );
}
