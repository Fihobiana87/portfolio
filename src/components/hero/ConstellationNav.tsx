"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { clampDelta } from "@/lib/clampDelta";
import { destinations } from "@/lib/content";
import { RingedPlanet } from "./RingedPlanet";
import { GalaxyDisc } from "./GalaxyDisc";
import { MiniCluster } from "./MiniCluster";
import { Mars } from "./Mars";
import { OrbitLabel } from "./OrbitLabel";

const VISUALS: Record<string, (reduceMotion: boolean) => React.ReactNode> = {
  orbit: (r) => <RingedPlanet radius={0.22} reduceMotion={r} />,
  galaxies: (r) => <GalaxyDisc size={1.1} reduceMotion={r} />,
  constellation: (r) => <MiniCluster size={0.55} reduceMotion={r} />,
  destination: (r) => <Mars radius={0.32} reduceMotion={r} />,
};

const HOVER_ENTER_PX = 70;
const HOVER_EXIT_PX = 92;
// Hard per-frame cap on the hover scale-up, same rationale as the
// InteractiveGroup rotation cap: guarantees the pop can never read as an
// instant snap, whatever triggered the hover transition.
const MAX_SCALE_STEP = 0.03;

function goToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  history.pushState(null, "", `#${id}`);
}

function OrbitNode({ id, children }: { id: string; children: React.ReactNode }) {
  const scaleGroup = useRef<THREE.Group>(null);
  const hovered = useRef(false);
  const { camera, pointer, size } = useThree();
  const worldPos = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    if (!scaleGroup.current) return;

    // Re-evaluate proximity every frame instead of relying on R3F's native
    // pointerover/out: those only refire on a real mousemove, so a node that
    // drifts away from a stationary cursor (ambient spin, or the whole
    // constellation turning to follow the pointer) never un-hovers and the
    // scale-up + pointer cursor stay stuck "on".
    scaleGroup.current.getWorldPosition(worldPos.current);
    const projected = worldPos.current.project(camera);
    const dxPx = (projected.x - pointer.x) * 0.5 * size.width;
    const dyPx = (projected.y - pointer.y) * 0.5 * size.height;
    const dist = Math.hypot(dxPx, dyPx);
    const inFront = projected.z < 1;

    if (!hovered.current && dist < HOVER_ENTER_PX && inFront) {
      hovered.current = true;
      document.body.style.cursor = "pointer";
    } else if (hovered.current && (dist > HOVER_EXIT_PX || !inFront)) {
      hovered.current = false;
      document.body.style.cursor = "auto";
    }

    const target = hovered.current ? 1.18 : 1;
    const s = scaleGroup.current.scale;
    const damped = THREE.MathUtils.damp(s.x, target, 8, clampDelta(delta));
    const step = THREE.MathUtils.clamp(damped - s.x, -MAX_SCALE_STEP, MAX_SCALE_STEP);
    s.setScalar(s.x + step);
  });

  return (
    <group
      ref={scaleGroup}
      onClick={(e) => {
        e.stopPropagation();
        goToSection(id);
      }}
    >
      {children}
    </group>
  );
}

export function ConstellationNav({ reduceMotion, mobile }: { reduceMotion: boolean; mobile?: boolean }) {
  const group = useRef<THREE.Group>(null);
  const radius = mobile ? 2.8 : 4;

  useFrame((_, delta) => {
    if (reduceMotion || !group.current) return;
    group.current.rotation.y += clampDelta(delta) * 0.025;
  });

  return (
    <group ref={group} rotation={[0.22, 0, 0.08]}>
      {destinations.map((d, i) => {
        const angle = (i / destinations.length) * Math.PI * 2 + Math.PI / destinations.length;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const y = Math.sin(angle * 1.7) * 0.3;
        const visual = VISUALS[d.id];
        return (
          <group key={d.id} position={[x, y, z]}>
            <OrbitNode id={d.id}>{visual?.(reduceMotion)}</OrbitNode>
            {!mobile && (
              // zIndexRange capped well below the fixed ConstellationDock's
              // z-40: without this, drei's default range (up to ~16.7M)
              // makes a 3D-anchored label win every stacking fight, so as
              // the constellation orbits, a label periodically paints over
              // and garbles the dock's text instead of passing behind it.
              <Html center distanceFactor={10} zIndexRange={[20, 0]} className="pointer-events-auto select-none">
                <OrbitLabel id={d.id} index={d.index} title={d.title} />
              </Html>
            )}
          </group>
        );
      })}
    </group>
  );
}
