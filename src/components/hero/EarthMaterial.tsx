"use client";

import { shaderMaterial } from "@react-three/drei";
import { extend } from "@react-three/fiber";
import * as THREE from "three";

export const EarthMaterial = shaderMaterial(
  {
    dayTexture: null,
    nightTexture: null,
    cloudsTexture: null,
    specularTexture: null,
    sunDirection: new THREE.Vector3(-0.5, 0.4, 0.7),
  },
  /* vertex */ `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vWorldPosition;
    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      vec4 worldPos = modelMatrix * vec4(position, 1.0);
      vWorldPosition = worldPos.xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  /* fragment */ `
    uniform sampler2D dayTexture;
    uniform sampler2D nightTexture;
    uniform sampler2D cloudsTexture;
    uniform sampler2D specularTexture;
    uniform vec3 sunDirection;
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vWorldPosition;

    void main() {
      vec3 normal = normalize(vNormal);
      vec3 sun = normalize(sunDirection);
      float sunDot = dot(normal, sun);
      float dayMix = smoothstep(-0.2, 0.15, sunDot);

      vec3 dayColor = texture2D(dayTexture, vUv).rgb;
      vec3 nightColor = texture2D(nightTexture, vUv).rgb;
      float cloud = texture2D(cloudsTexture, vUv).r;

      vec3 surface = mix(nightColor * 1.5, dayColor, dayMix);
      surface = mix(surface, vec3(1.0), cloud * dayMix * 0.8);

      float oceanMask = texture2D(specularTexture, vUv).r;
      vec3 viewDir = normalize(cameraPosition - vWorldPosition);
      vec3 halfDir = normalize(sun + viewDir);
      float spec = pow(max(dot(normal, halfDir), 0.0), 34.0) * oceanMask * dayMix;

      float rim = pow(1.0 - max(dot(normal, viewDir), 0.0), 2.4) * dayMix * 0.25;

      vec3 color = surface + vec3(0.95, 0.97, 1.0) * spec * 1.4 + vec3(0.55, 0.65, 1.0) * rim;
      gl_FragColor = vec4(color, 1.0);
    }
  `
);

extend({ EarthMaterial });

declare module "@react-three/fiber" {
  interface ThreeElements {
    earthMaterial: Record<string, unknown>;
  }
}
