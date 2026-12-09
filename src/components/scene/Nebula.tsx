"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { simplexNoise } from "./noise.glsl";

// A very faint, slowly drifting nebula painted on the inside of a far sphere.
// It is lit from the same side as the sun so the whole frame shares one light.

const vertex = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const fragment = /* glsl */ `
uniform float uTime;
uniform vec3 uSun;
varying vec3 vDir;
${simplexNoise}
void main() {
  vec3 d = normalize(vDir);
  float t = uTime * 0.004;
  float n = fbm(d * 1.6 + vec3(t, -t, 0.0));
  float m = fbm(d * 3.1 + n * 0.8 + 11.0);
  float towardSun = smoothstep(-0.2, 1.0, dot(d, normalize(uSun)));
  float cloud = smoothstep(-0.15, 0.75, n) * (0.35 + 0.65 * smoothstep(-0.3, 0.6, m));
  vec3 cosmic = vec3(0.141, 0.063, 0.31);
  vec3 blue = vec3(0.30, 0.36, 0.52);
  vec3 lav = vec3(0.77, 0.71, 0.99);
  vec3 col = mix(cosmic, blue, smoothstep(0.0, 0.8, m));
  col = mix(col, lav, towardSun * cloud * 0.25);
  float a = cloud * (0.10 + towardSun * 0.22);
  gl_FragColor = vec4(col * a, 1.0);
}
`;

export function Nebula({ sun, animate }: { sun: THREE.Vector3; animate: boolean }) {
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uSun: { value: sun } }), [sun]);
  const defines = useMemo(() => ({ OCTAVES: 4 }), []);
  const material = useRef<THREE.ShaderMaterial>(null);
  useFrame((state) => {
    if (animate && material.current) material.current.uniforms.uTime.value = state.clock.elapsedTime;
  });
  return (
    <mesh renderOrder={-1} frustumCulled={false}>
      <sphereGeometry args={[140, 48, 32]} />
      <shaderMaterial
        ref={material}
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        defines={defines}
        side={THREE.BackSide}
        depthWrite={false}
      />
    </mesh>
  );
}
