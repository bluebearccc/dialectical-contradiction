"use client";

import { useCallback, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CenterModel } from "./Model";
import Hotspot from "./Hotspot";
import { SUN_POS, SUN_SCALE } from "@/lib/layout";

export default function Sun({
  onReady,
}: {
  onReady?: (mesh: THREE.Mesh | null) => void;
}) {
  const pulse = useRef<THREE.Group>(null);

  useFrame((s) => {
    const t = s.clock.elapsedTime;
    const k = 1 + Math.sin(t * 1.6) * 0.045; // pulse
    if (pulse.current) {
      pulse.current.scale.setScalar(k);
      pulse.current.rotation.y = t * 0.08;
    }
  });

  // Bright disc that doubles as the god-rays light source.
  const registerCore = useCallback(
    (m: THREE.Mesh | null) => onReady?.(m),
    [onReady]
  );

  return (
    <group position={SUN_POS}>
      <group ref={pulse}>
        <CenterModel name="sun" scale={SUN_SCALE} />
        <mesh ref={registerCore} scale={SUN_SCALE * 0.95}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshBasicMaterial color="#ffd874" toneMapped={false} />
        </mesh>
      </group>
      <Hotspot position={[0, SUN_SCALE + 1.6, 0]} label="Mặt Trời · Ngày" target="day" />
    </group>
  );
}
