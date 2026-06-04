"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { EARTH_POS } from "@/lib/layout";

function Arrow({
  radius,
  start,
  sweep,
  color,
}: {
  radius: number;
  start: number;
  sweep: number;
  color: string;
}) {
  const { tubeGeo, tipPos, tipQuat } = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const N = 20;
    for (let i = 0; i <= N; i++) {
      const th = start + sweep * (i / N);
      pts.push(new THREE.Vector3(Math.cos(th) * radius, 0, Math.sin(th) * radius));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tubeGeo = new THREE.TubeGeometry(curve, 50, 0.085, 10, false);
    const thEnd = start + sweep;
    const tipPos = new THREE.Vector3(
      Math.cos(thEnd) * radius,
      0,
      Math.sin(thEnd) * radius
    );
    const tangent = new THREE.Vector3(
      -Math.sin(thEnd),
      0,
      Math.cos(thEnd)
    ).normalize();
    const tipQuat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      tangent
    );
    return { tubeGeo, tipPos, tipQuat };
  }, [radius, start, sweep]);

  return (
    <group>
      <mesh geometry={tubeGeo}>
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1.7}
          roughness={0.35}
          metalness={0.1}
          toneMapped={false}
        />
      </mesh>
      <mesh position={tipPos} quaternion={tipQuat}>
        <coneGeometry args={[0.22, 0.55, 18]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1.7}
          roughness={0.35}
          metalness={0.1}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

export default function OrbitArrows() {
  const ring = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (ring.current) ring.current.rotation.y += dt * 0.45;
  });
  const R = 4.4;
  return (
    <group position={EARTH_POS}>
      <group rotation={[0.4, 0, 0.14]}>
        {/* faint orbit path */}
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[R, 0.012, 8, 140]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.16} />
        </mesh>
        <group ref={ring}>
          <Arrow radius={R} start={0} sweep={2.15} color="#ffc64b" />
          <Arrow radius={R} start={Math.PI} sweep={2.15} color="#5b8cff" />
        </group>
      </group>
    </group>
  );
}
