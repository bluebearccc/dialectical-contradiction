"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CenterModel } from "./Model";
import Glow from "./Glow";
import Hotspot from "./Hotspot";
import { MOON_POS, MOON_SCALE } from "@/lib/layout";

export default function Moon() {
  const spin = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (spin.current) spin.current.rotation.y += dt * 0.05;
  });
  return (
    <group position={MOON_POS}>
      <group ref={spin}>
        <CenterModel name="moon" scale={MOON_SCALE} />
      </group>
      <Glow color="#9fb8ff" radius={MOON_SCALE} scale={1.18} power={2.6} intensity={1.1} />
      <Hotspot position={[0, MOON_SCALE + 1.2, 0]} label="Mặt Trăng · Đêm" target="night" />
    </group>
  );
}
