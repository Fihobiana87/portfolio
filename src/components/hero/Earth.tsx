"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { clampDelta } from "@/lib/clampDelta";
import { Atmosphere } from "./Atmosphere";
import "./EarthMaterial";

export const SUN_DIRECTION = new THREE.Vector3(-0.55, 0.35, 0.75).normalize();

export function Earth({ reduceMotion }: { reduceMotion: boolean }) {
  const [day, specular, clouds, lights] = useTexture([
    "/textures/earth/earth_atmos_2048.jpg",
    "/textures/earth/earth_specular_2048.jpg",
    "/textures/earth/earth_clouds_1024.png",
    "/textures/earth/earth_lights_2048.png",
  ]);

  const earthRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (reduceMotion || !earthRef.current) return;
    earthRef.current.rotation.y += clampDelta(delta) * 0.045;
  });

  return (
    <group>
      <mesh ref={earthRef}>
        <sphereGeometry args={[1.7, 64, 64]} />
        {/* eslint-disable-next-line @typescript-eslint/ban-ts-comment */}
        {/* @ts-ignore — custom shader material registered via extend() */}
        <earthMaterial
          dayTexture={day}
          nightTexture={lights}
          cloudsTexture={clouds}
          specularTexture={specular}
          sunDirection={SUN_DIRECTION}
        />
      </mesh>
      <Atmosphere radius={1.85} color="#8fb8ff" power={2.4} strength={0.85} />
    </group>
  );
}
