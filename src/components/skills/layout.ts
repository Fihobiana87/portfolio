import { skillGroups, skills, type SkillGroupId } from "@/lib/content";

// Deterministic constellation layout, computed at build time on the server
// and identical on the client (no hydration mismatch, no layout shift).

export const VIEW = {
  wide: { w: 1000, h: 620 },
  tall: { w: 400, h: 1300 },
};

const CENTERS: Record<SkillGroupId, { wide: [number, number]; tall: [number, number] }> = {
  marketing: { wide: [170, 195], tall: [200, 165] },
  product: { wide: [500, 185], tall: [200, 415] },
  web: { wide: [830, 200], tall: [200, 665] },
  design: { wide: [320, 480], tall: [200, 915] },
  work: { wide: [690, 480], tall: [200, 1165] },
};

const RADIUS = { wide: 92, tall: 76 };

function seeded(i: number) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export type PlacedSkill = {
  id: string;
  group: SkillGroupId;
  wide: [number, number];
  tall: [number, number];
  mag: number;
};

export type Edge = { a: string; b: string; kind: "chain" | "link" };

export function computeLayout() {
  const placed: PlacedSkill[] = [];
  let k = 0;
  for (const g of skillGroups) {
    const members = skills.filter((s) => s.group === g.id);
    const n = members.length;
    const offset = seeded(k + 3) * Math.PI * 2;
    members.forEach((s, i) => {
      const angle = offset + (i / n) * Math.PI * 2;
      const jitter = 0.92 + seeded(k + 11) * 0.16;
      const pos = (mode: "wide" | "tall"): [number, number] => {
        const [cx, cy] = CENTERS[g.id][mode];
        const r = RADIUS[mode] * jitter;
        return [Math.round(cx + Math.cos(angle) * r * 1.15), Math.round(cy + Math.sin(angle) * r * 0.82)];
      };
      placed.push({ id: s.id, group: g.id, wide: pos("wide"), tall: pos("tall"), mag: s.evidence ? 1 : 0.7 });
      k++;
    });
  }

  const edges: Edge[] = [];
  const seen = new Set<string>();
  const add = (a: string, b: string, kind: Edge["kind"]) => {
    const key = [a, b].sort().join("|");
    if (seen.has(key) || a === b) return;
    seen.add(key);
    edges.push({ a, b, kind });
  };
  for (const g of skillGroups) {
    const ids = skills.filter((s) => s.group === g.id).map((s) => s.id);
    for (let i = 0; i < ids.length - 1; i++) add(ids[i], ids[i + 1], "chain");
  }
  for (const s of skills) for (const l of s.links ?? []) add(s.id, l, "link");

  // Group names sit just above their cluster, never inside it.
  const label = (g: SkillGroupId, mode: "wide" | "tall"): [number, number] => {
    const [cx, cy] = CENTERS[g][mode];
    return [cx, Math.round(cy - RADIUS[mode] * 0.82 * 1.08 - (mode === "wide" ? 36 : 34))];
  };
  const centers = Object.fromEntries(
    skillGroups.map((g) => [g.id, { wide: label(g.id, "wide"), tall: label(g.id, "tall") }]),
  ) as typeof CENTERS;
  return { placed, edges, centers };
}
