"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { clone as skeletonClone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { GroundModel, CenterModel, url } from "./Model";
import Hotspot from "./Hotspot";
import { DAY_CENTER } from "@/lib/layout";

/** A bird whose body is recoloured to a given tint (belly kept lighter, beak kept). */
function ColoredBird({ color, scale = 0.95 }: { color: string; scale?: number }) {
  const { scene } = useGLTF(url("bird"));
  const obj = useMemo(() => {
    const c = skeletonClone(scene) as THREE.Object3D;
    const tint = new THREE.Color(color);
    const belly = tint.clone().lerp(new THREE.Color("#ffffff"), 0.55);
    c.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.castShadow = true;
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      const recoloured = mats.map((mat) => {
        const nm = (mat as THREE.MeshStandardMaterial).clone();
        const name = (mat.name || "").toLowerCase();
        if (name.includes("beak") || name.includes("eye")) {
          /* keep the beak / eye colour */
        } else if (name.includes("belly")) {
          nm.color = belly;
        } else {
          nm.color = tint.clone();
        }
        return nm;
      });
      m.material = Array.isArray(m.material) ? recoloured : recoloured[0];
    });
    const box = new THREE.Box3().setFromObject(c);
    c.position.sub(box.getCenter(new THREE.Vector3()));
    return c;
  }, [scene, color]);
  return (
    <group scale={scale}>
      <primitive object={obj} />
    </group>
  );
}

const RAINBOW_COLORS = [
  "#ff5a5a",
  "#ff9e3d",
  "#ffe14d",
  "#5dd66a",
  "#54c8ff",
  "#5b7bff",
  "#b06bff",
];

/* ---- instanced grass blades ---- */
function Grass({ count = 340, radius = 5 }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const items = useMemo(() => {
    const arr: {
      p: [number, number, number];
      r: number;
      s: number;
      lean: number;
      tone: number;
    }[] = [];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = Math.sqrt(Math.random()) * radius;
      arr.push({
        p: [Math.cos(a) * d, 0, Math.sin(a) * d],
        r: Math.random() * Math.PI,
        s: 0.7 + Math.random() * 0.9,
        lean: (Math.random() - 0.5) * 0.32,
        tone: Math.random(),
      });
    }
    return arr;
  }, [count, radius]);

  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const d = new THREE.Object3D();
    const cA = new THREE.Color("#3f9a32");
    const cB = new THREE.Color("#82d84e");
    items.forEach((it, i) => {
      d.position.set(it.p[0], 0.27 * it.s, it.p[2]);
      d.rotation.set(it.lean, it.r, it.lean * 0.5);
      d.scale.set(it.s, it.s, it.s);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
      m.setColorAt(i, cA.clone().lerp(cB, it.tone));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [items]);

  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, count]}
      castShadow
      receiveShadow
    >
      <coneGeometry args={[0.05, 0.55, 4]} />
      <meshStandardMaterial roughness={0.82} />
    </instancedMesh>
  );
}

/* ---- floating clouds ---- */
function Clouds() {
  const refs = useRef<THREE.Group[]>([]);
  const bases = useMemo(
    () =>
      [
        [-2.5, 5.2, -1.5],
        [2.2, 6.1, -2.2],
        [0.2, 5.6, 1.8],
      ] as [number, number, number][],
    []
  );
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    refs.current.forEach((g, i) => {
      if (!g) return;
      g.position.x = bases[i][0] + Math.sin(t * 0.25 + i) * 1.1;
      g.position.y = bases[i][1] + Math.sin(t * 0.6 + i * 2) * 0.18;
    });
  });
  return (
    <>
      {bases.map((b, i) => (
        <group
          key={i}
          ref={(el) => {
            if (el) refs.current[i] = el;
          }}
          position={b}
        >
          <CenterModel name="cloud" scale={1.1 + i * 0.15} />
        </group>
      ))}
    </>
  );
}

/* ---- rainbow arc ---- */
function Rainbow() {
  return (
    <group position={[0, 0.2, -3.6]} rotation={[0, 0.25, 0]}>
      {RAINBOW_COLORS.map((c, i) => (
        <mesh key={i} rotation={[0, 0, 0]}>
          <torusGeometry args={[3.2 + i * 0.22, 0.1, 10, 64, Math.PI]} />
          <meshStandardMaterial
            color={c}
            emissive={c}
            emissiveIntensity={0.5}
            transparent
            opacity={0.78}
            roughness={0.5}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

/* ---- three flying birds ---- */
function Birds() {
  const refs = useRef<THREE.Group[]>([]);
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    for (let i = 0; i < 3; i++) {
      const g = refs.current[i];
      if (!g) continue;
      const ph = t * 0.6 + (i * Math.PI * 2) / 3;
      const x = Math.cos(ph) * 3.4;
      const z = Math.sin(ph) * 2.2;
      const y = 4.6 + Math.sin(t * 1.4 + i) * 0.35;
      g.position.set(x, y, z);
      g.rotation.y = -ph + Math.PI / 2;
      g.rotation.z = Math.sin(t * 6 + i) * 0.25; // flap-like banking
    }
  });
  const colors = ["#ff5a5a", "#36c2ff", "#ffd24d"]; // each bird its own colour
  return (
    <>
      {colors.map((c, i) => (
        <group
          key={i}
          ref={(el) => {
            if (el) refs.current[i] = el;
          }}
        >
          <ColoredBird color={c} scale={1.0} />
        </group>
      ))}
    </>
  );
}

/* ---- farmer + buffalo + plow working the field ---- */
function FieldWorkers() {
  const team = useRef<THREE.Group>(null);
  const farmer = useRef<THREE.Group>(null);
  const buffalo = useRef<THREE.Group>(null);
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    if (team.current) team.current.position.x = -0.2 + Math.sin(t * 0.4) * 0.8; // walking the row
    if (farmer.current) {
      farmer.current.rotation.x = 0.18 + Math.sin(t * 2.2) * 0.22; // hoeing
      farmer.current.position.y = Math.abs(Math.sin(t * 2.2)) * 0.05;
    }
    if (buffalo.current) {
      buffalo.current.position.y = Math.abs(Math.sin(t * 3.0)) * 0.06; // plod
      buffalo.current.rotation.z = Math.sin(t * 3.0) * 0.03;
    }
  });
  return (
    <group ref={team} position={[0, 0, -1.4]}>
      <group ref={buffalo} position={[1.7, 0, 0]}>
        <GroundModel name="buffalo" scale={1.0} />
      </group>
      <GroundModel name="plow" scale={1.0} position={[0.3, 0, 0]} rotation={[0, Math.PI, 0]} />
      <group ref={farmer} position={[-0.7, 0, 0]}>
        <GroundModel name="farmer" scale={1.0} rotation={[0, 0.35, 0]} />
      </group>
      <Hotspot position={[-0.7, 2.3, 0]} label="Người nông dân · Lao động" target="farmer" />
    </group>
  );
}

export default function DaySide() {
  // scattered flowers + rice
  const flowers = useMemo(
    () =>
      Array.from({ length: 10 }).map(() => {
        const a = Math.random() * Math.PI * 2;
        const d = 1.5 + Math.random() * 3.5;
        return [Math.cos(a) * d, 0, Math.sin(a) * d] as [number, number, number];
      }),
    []
  );
  const rice = useMemo(
    () =>
      Array.from({ length: 12 }).map((_, i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        return [2.0 + col * 0.7, 0, 1.6 + row * 0.7] as [number, number, number];
      }),
    []
  );

  return (
    <group position={DAY_CENTER}>
      {/* platform */}
      <mesh receiveShadow position={[0, -0.25, 0]}>
        <cylinderGeometry args={[5.4, 5.7, 0.5, 56]} />
        <meshStandardMaterial color="#3f8a36" roughness={1} />
      </mesh>
      <mesh position={[0, -0.8, 0]}>
        <cylinderGeometry args={[5.2, 5.5, 0.7, 56]} />
        <meshStandardMaterial color="#5d3f24" roughness={1} />
      </mesh>

      {/* tilled field rows under the plough */}
      {[-1.9, -1.4, -0.9].map((z, i) => (
        <mesh key={i} position={[0, 0.02, z]} receiveShadow>
          <boxGeometry args={[7, 0.08, 0.34]} />
          <meshStandardMaterial color="#6b4a2c" roughness={1} />
        </mesh>
      ))}

      <Grass />
      {flowers.map((p, i) => (
        <GroundModel key={i} name="flower" scale={0.9} position={p} rotation={[0, Math.random() * 6, 0]} />
      ))}
      {rice.map((p, i) => (
        <GroundModel key={i} name="rice" scale={0.9} position={p} />
      ))}

      <FieldWorkers />
      <Clouds />
      <Rainbow />
      <Birds />
    </group>
  );
}
