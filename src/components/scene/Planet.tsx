"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { simplexNoise } from "./noise.glsl";

// A procedural gas giant: no textures to download, every detail computed on
// the GPU. Soft latitudinal bands distorted by fbm, a sharp crescent
// terminator, and a thin lavender scattering band along the day/night edge.

const planetVertex = /* glsl */ `
varying vec3 vObjPos;
varying vec3 vWorldNormal;
varying vec3 vWorldPos;
void main() {
  vObjPos = position;
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const planetFragment = /* glsl */ `
uniform vec3 uSun;
uniform float uTime;
uniform float uLight;
varying vec3 vObjPos;
varying vec3 vWorldNormal;
varying vec3 vWorldPos;
${simplexNoise}
void main() {
  vec3 p = normalize(vObjPos);
  float drift = uTime * 0.012;
  float warp = fbm(p * 2.2 + vec3(drift, 0.0, -drift));
  float lat = p.y + warp * 0.22;
  float bands = sin(lat * 15.0 + fbm(p * 5.0) * 1.6) * 0.5 + 0.5;
  float fine = fbm(p * vec3(2.5, 14.0, 2.5) + warp) * 0.5 + 0.5;
  float storm = smoothstep(0.55, 0.9, fbm(p * 3.4 + 4.0));

  vec3 deep = vec3(0.04, 0.035, 0.075);
  vec3 cosmic = vec3(0.12, 0.07, 0.24);
  vec3 violet = vec3(0.22, 0.19, 0.37);
  vec3 dust = vec3(0.49, 0.55, 0.67);
  vec3 col = mix(deep, cosmic, bands);
  col = mix(col, violet, fine * 0.45);
  col = mix(col, dust * 0.6, smoothstep(0.45, 0.95, bands * fine) * 0.5);
  col += vec3(0.77, 0.71, 0.99) * storm * 0.06;

  vec3 n = normalize(vWorldNormal);
  vec3 sun = normalize(uSun);
  vec3 viewDir = normalize(cameraPosition - vWorldPos);
  float ndl = dot(n, sun);
  float day = smoothstep(-0.08, 0.35, ndl) * uLight;
  float terminator = smoothstep(-0.12, 0.05, ndl) * (1.0 - smoothstep(0.05, 0.3, ndl));
  float fresnel = pow(1.0 - max(dot(n, viewDir), 0.0), 3.0);

  vec3 lit = col * (0.025 + day * 1.35);
  lit += vec3(0.77, 0.71, 0.99) * terminator * 0.18 * uLight;
  lit += vec3(0.77, 0.71, 0.99) * fresnel * smoothstep(-0.25, 0.4, ndl) * 0.55 * uLight;
  lit += vec3(0.25, 0.3, 0.55) * fresnel * 0.05;
  gl_FragColor = vec4(lit, 1.0);
}
`;

const atmosphereVertex = /* glsl */ `
varying vec3 vWorldNormal;
varying vec3 vWorldPos;
void main() {
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const atmosphereFragment = /* glsl */ `
uniform vec3 uSun;
uniform vec3 uColor;
uniform float uLight;
varying vec3 vWorldNormal;
varying vec3 vWorldPos;
void main() {
  vec3 n = normalize(vWorldNormal);
  vec3 viewDir = normalize(cameraPosition - vWorldPos);
  // Back faces: d is 0 on the shell's silhouette and about -0.3 where the
  // shell meets the planet's limb, so the glow fades to nothing outwards.
  float d = dot(n, viewDir);
  float glow = pow(smoothstep(0.0, 0.3, -d), 2.2);
  float lit = smoothstep(-0.35, 0.6, dot(n, normalize(uSun)));
  float a = glow * (0.03 + lit * 0.97) * uLight * 0.75;
  gl_FragColor = vec4(uColor * a, a);
}
`;

const ringVertex = /* glsl */ `
varying vec3 vWorldPos;
varying float vRadius;
void main() {
  vRadius = length(position.xy);
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const ringFragment = /* glsl */ `
uniform vec3 uSun;
uniform vec3 uCenter;
uniform float uPlanetRadius;
uniform float uInner;
uniform float uOuter;
uniform float uLight;
varying vec3 vWorldPos;
varying float vRadius;
float hash(float n){ return fract(sin(n) * 43758.5453123); }
float bandNoise(float x){
  float i = floor(x); float f = fract(x);
  return mix(hash(i), hash(i + 1.0), smoothstep(0.0, 1.0, f));
}
void main() {
  float t = (vRadius - uInner) / (uOuter - uInner);
  float edge = smoothstep(0.0, 0.06, t) * (1.0 - smoothstep(0.82, 1.0, t));
  float b = bandNoise(t * 60.0) * 0.6 + bandNoise(t * 170.0) * 0.4;
  float gap = 1.0 - smoothstep(0.0, 0.025, abs(t - 0.62)) * 0.85;
  float density = edge * gap * (0.25 + b * 0.75);

  // Planet shadow: is this point behind the planet as seen from the sun?
  vec3 L = normalize(uSun);
  vec3 rel = vWorldPos - uCenter;
  float along = dot(rel, L);
  float dist = length(rel - L * along);
  float shadow = along < 0.0 ? smoothstep(uPlanetRadius * 0.92, uPlanetRadius * 1.04, dist) : 1.0;

  vec3 col = mix(vec3(0.49, 0.55, 0.67), vec3(0.77, 0.71, 0.99), b);
  float alpha = density * 0.55 * uLight * (0.15 + 0.85 * shadow);
  gl_FragColor = vec4(col * (0.35 + 0.65 * shadow), alpha);
}
`;

export const PLANET_RADIUS = 1.6;

type PlanetProps = {
  sun: THREE.Vector3;
  segments: number;
  octaves: number;
  animate: boolean;
  /** 0..1, drives the "sunrise" lighting ramp of the intro. */
  lightRef: React.RefObject<number>;
};

export function Planet({ sun, segments, octaves, animate, lightRef }: PlanetProps) {
  const body = useRef<THREE.Mesh>(null);
  const group = useRef<THREE.Group>(null);
  const planetMat = useRef<THREE.ShaderMaterial>(null);
  const atmosphereMat = useRef<THREE.ShaderMaterial>(null);
  const ringMat = useRef<THREE.ShaderMaterial>(null);
  const scratch = useRef(new THREE.Vector3());

  const planetUniforms = useMemo(
    () => ({ uSun: { value: sun }, uTime: { value: 0 }, uLight: { value: 0 } }),
    [sun],
  );
  const atmosphereUniforms = useMemo(
    () => ({ uSun: { value: sun }, uColor: { value: new THREE.Color("#C4B5FD") }, uLight: { value: 0 } }),
    [sun],
  );
  const ringUniforms = useMemo(
    () => ({
      uSun: { value: sun },
      uCenter: { value: new THREE.Vector3() },
      uPlanetRadius: { value: PLANET_RADIUS },
      uInner: { value: PLANET_RADIUS * 1.38 },
      uOuter: { value: PLANET_RADIUS * 2.25 },
      uLight: { value: 0 },
    }),
    [sun],
  );
  const defines = useMemo(() => ({ OCTAVES: octaves }), [octaves]);

  useFrame((state, delta) => {
    const light = lightRef.current ?? 1;
    const planet = planetMat.current;
    const atmosphere = atmosphereMat.current;
    const ring = ringMat.current;
    if (!planet || !atmosphere || !ring) return;
    planet.uniforms.uLight.value = light;
    atmosphere.uniforms.uLight.value = light;
    ring.uniforms.uLight.value = light;
    if (group.current) {
      group.current.getWorldPosition(ring.uniforms.uCenter.value);
      ring.uniforms.uPlanetRadius.value = PLANET_RADIUS * group.current.getWorldScale(scratch.current).x;
    }
    if (!animate) return;
    planet.uniforms.uTime.value = state.clock.elapsedTime;
    if (body.current) body.current.rotation.y += Math.min(delta, 1 / 20) * 0.035;
  });

  return (
    <group ref={group}>
      <mesh ref={body} rotation={[0.18, 0, 0.08]}>
        <sphereGeometry args={[PLANET_RADIUS, segments, segments]} />
        <shaderMaterial
          ref={planetMat}
          vertexShader={planetVertex}
          fragmentShader={planetFragment}
          uniforms={planetUniforms}
          defines={defines}
        />
      </mesh>
      <mesh scale={1.05}>
        <sphereGeometry args={[PLANET_RADIUS, 64, 64]} />
        <shaderMaterial
          ref={atmosphereMat}
          vertexShader={atmosphereVertex}
          fragmentShader={atmosphereFragment}
          uniforms={atmosphereUniforms}
          transparent
          depthWrite={false}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2 + 0.32, 0.22, 0]} renderOrder={2}>
        <ringGeometry args={[PLANET_RADIUS * 1.38, PLANET_RADIUS * 2.25, 192, 1]} />
        <shaderMaterial
          ref={ringMat}
          vertexShader={ringVertex}
          fragmentShader={ringFragment}
          uniforms={ringUniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
