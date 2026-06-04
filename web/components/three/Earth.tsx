"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CenterModel } from "./Model";
import Glow from "./Glow";
import Hotspot from "./Hotspot";
import { EARTH_POS, EARTH_SCALE } from "@/lib/layout";

export default function Earth() {
  const spin = useRef<THREE.Group>(null);

  useFrame((_, dt) => {
    if (spin.current) spin.current.rotation.y += dt * 0.12; // slow rotation
  });

  return (
    <group position={EARTH_POS}>
      <group ref={spin}>
        <CenterModel name="earth" scale={EARTH_SCALE} />
      </group>
      {/* Atmospheric rim glow — warm toward the sun side, cool toward night */}
      <Glow color="#7fb2ff" radius={EARTH_SCALE} scale={1.08} power={3.2} intensity={1.4} />
      <Glow color="#bcd7ff" radius={EARTH_SCALE} scale={1.16} power={5.0} intensity={0.7} />
      <Hotspot position={[0, EARTH_SCALE + 1.1, 0]} label="Trái Đất" target="earth" />
    </group>
  );
}
