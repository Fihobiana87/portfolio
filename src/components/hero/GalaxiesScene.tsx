"use client";

import { ModelProp } from "./ModelProp";

export function GalaxiesScene() {
  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[2, 3, 2]} intensity={1.5} color="#f5f3ff" />
      <pointLight position={[-2, -1, 2]} intensity={3.5} color="#ff4fc3" />
      <ModelProp url="/models/nasa/explorer/explorer.glb" targetSize={1.5} position={[0, 0, 0]} rotationSpeed={0.12} floatSpeed={0.6} floatIntensity={1.4} wander={0.5} />
    </>
  );
}
