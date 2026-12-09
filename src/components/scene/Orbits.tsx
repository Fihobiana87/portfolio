"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// Thin orbital paths with a single small body travelling on each: the
// "instrument" layer of the observatory. Restrained on purpose.

type OrbitSpec = { a: number; b: number; tilt: [number, number, number]; speed: number; phase: number; size: number; opacity: number };

const ORBITS: OrbitSpec[] = [
  { a: 4.3, b: 3.9, tilt: [1.2, 0.1, -0.35], speed: 0.06, phase: 0.6, size: 0.075, opacity: 0.22 },
  { a: 5.6, b: 5.1, tilt: [1.36, -0.25, 0.2], speed: -0.035, phase: 2.4, size: 0.05, opacity: 0.14 },
  { a: 3.4, b: 3.2, tilt: [1.05, 0.45, 0.5], speed: 0.09, phase: 4.1, size: 0.04, opacity: 0.12 },
];

function Orbit({ spec, animate }: { spec: OrbitSpec; animate: boolean }) {
  const body = useRef<THREE.Mesh>(null);
  const angle = useRef(spec.phase);

  const line = useMemo(() => {
    const curve = new THREE.EllipseCurve(0, 0, spec.a, spec.b, 0, Math.PI * 2, false, 0);
    const pts = curve.getPoints(256).map((p) => new THREE.Vector3(p.x, p.y, 0));
    const geometry = new THREE.BufferGeometry().setFromPoints(pts);
    const material = new THREE.LineBasicMaterial({ color: "#C4B5FD", transparent: true, opacity: spec.opacity, depthWrite: false });
    return new THREE.LineLoop(geometry, material);
  }, [spec]);

  useEffect(
    () => () => {
      line.geometry.dispose();
      (line.material as THREE.Material).dispose();
    },
    [line],
  );

  const place = () => {
    if (!body.current) return;
    body.current.position.set(Math.cos(angle.current) * spec.a, Math.sin(angle.current) * spec.b, 0);
  };

  useFrame((_, delta) => {
    if (animate) angle.current += Math.min(delta, 1 / 20) * spec.speed;
    place();
  });

  return (
    <group rotation={spec.tilt}>
      <primitive object={line} />
      <mesh ref={body}>
        <sphereGeometry args={[spec.size, 24, 24]} />
        <meshStandardMaterial color="#d9d4ee" roughness={0.85} metalness={0} emissive="#24104F" emissiveIntensity={0.4} />
      </mesh>
    </group>
  );
}

export function Orbits({ count, animate }: { count: number; animate: boolean }) {
  return (
    <group>
      {ORBITS.slice(0, count).map((spec, i) => (
        <Orbit key={i} spec={spec} animate={animate} />
      ))}
    </group>
  );
}
