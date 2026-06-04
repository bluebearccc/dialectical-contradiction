"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { GroundModel } from "./Model";
import { NIGHT_CENTER } from "@/lib/layout";

/* ---- spiral galaxy particles ---- */
function Galaxy({ count = 2600 }) {
  const ref = useRef<THREE.Points>(null);
  const { positions, colors } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const inside = new THREE.Color("#ffdca6");
    const outside = new THREE.Color("#5b73ff");
    const arms = 3;
    const radiusMax = 6.5;
    for (let i = 0; i < count; i++) {
      const r = Math.pow(Math.random(), 0.65) * radiusMax;
      const branch = ((i % arms) / arms) * Math.PI * 2;
      const spin = r * 0.62;
      const scatter = () =>
        Math.pow(Math.random(), 3) *
        (Math.random() < 0.5 ? 1 : -1) *
        (r * 0.16 + 0.2);
      const x = Math.cos(branch + spin) * r + scatter();
      const z = Math.sin(branch + spin) * r + scatter();
      const y = scatter() * 0.5;
      positions.set([x, y, z], i * 3);
      const col = inside.clone().lerp(outside, r / radiusMax);
      colors.set([col.r, col.g, col.b], i * 3);
    }
    return { positions, colors };
  }, [count]);

  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.045;
  });

  return (
    <points ref={ref} position={[2, 8.5, -9]} rotation={[1.15, 0, 0.3]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.07}
        sizeAttenuation
        depthWrite={false}
        vertexColors
        transparent
        opacity={0.95}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function Sleeper() {
  const bed = useRef<THREE.Group>(null);
  useFrame((s) => {
    const b = 1 + Math.sin(s.clock.elapsedTime * 1.1) * 0.022; // breathing
    if (bed.current) bed.current.scale.y = b;
  });
  return (
    <group position={[-1.4, 0, 1.0]} rotation={[0, -0.5, 0]}>
      <group ref={bed}>
        <GroundModel name="bed" scale={1.35} />
      </group>
    </group>
  );
}

export default function NightSide() {
  return (
    <group position={NIGHT_CENTER}>
      {/* platform */}
      <mesh receiveShadow position={[0, -0.25, 0]}>
        <cylinderGeometry args={[5.4, 5.7, 0.5, 56]} />
        <meshStandardMaterial color="#23304f" roughness={1} />
      </mesh>
      <mesh position={[0, -0.8, 0]}>
        <cylinderGeometry args={[5.2, 5.5, 0.7, 56]} />
        <meshStandardMaterial color="#16203a" roughness={1} />
      </mesh>

      {/* tree with perched owl */}
      <GroundModel name="tree" scale={1.15} position={[3.2, 0, -1.6]} />
      <GroundModel
        name="owl"
        scale={0.95}
        position={[2.35, 1.95, -0.5]}
        rotation={[0, 2.2, 0]}
      />

      <Sleeper />

      {/* floating fireflies / dust */}
      <Sparkles
        count={70}
        scale={[10, 6, 10]}
        position={[0, 3, 0]}
        size={4}
        speed={0.35}
        color="#bcd2ff"
        opacity={0.8}
      />
      <Galaxy />
    </group>
  );
}
