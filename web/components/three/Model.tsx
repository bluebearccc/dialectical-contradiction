"use client";

import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import { useMemo } from "react";
import { clone as skeletonClone } from "three/examples/jsm/utils/SkeletonUtils.js";

const MODELS = [
  "earth",
  "sun",
  "moon",
  "farmer",
  "buffalo",
  "plow",
  "owl",
  "bird",
  "tree",
  "bed",
  "cloud",
  "flower",
  "rice",
] as const;

export type ModelName = (typeof MODELS)[number];
// Bump when assets are re-exported so the browser fetches fresh GLBs.
const MODEL_VERSION = 4;
export const url = (n: ModelName) => `/models/${n}.glb?v=${MODEL_VERSION}`;

export function preloadModels() {
  MODELS.forEach((n) => useGLTF.preload(url(n)));
}

/** Returns an independent clone with shadows enabled + the Y offset that puts
 *  the model's lowest point at local y = 0 (so it can sit on the ground). */
function useGroundedClone(name: ModelName) {
  const { scene } = useGLTF(url(name));
  return useMemo(() => {
    const obj = skeletonClone(scene) as THREE.Object3D;
    obj.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = true;
      }
    });
    const box = new THREE.Box3().setFromObject(obj);
    const offsetY = -box.min.y;
    const size = box.getSize(new THREE.Vector3());
    return { obj, offsetY, size };
  }, [scene]);
}

type CommonProps = {
  name: ModelName;
  scale?: number;
} & React.ComponentProps<"group">;

/** A model grounded so its base rests at the group origin. */
export function GroundModel({ name, scale = 1, children, ...props }: CommonProps) {
  const { obj, offsetY } = useGroundedClone(name);
  return (
    <group {...props}>
      <group scale={scale}>
        <primitive object={obj} position={[0, offsetY, 0]} />
      </group>
      {children}
    </group>
  );
}

/** A model kept centered on its own origin (for spinning bodies). */
export function CenterModel({ name, scale = 1, children, ...props }: CommonProps) {
  const { scene } = useGLTF(url(name));
  const obj = useMemo(() => {
    const c = skeletonClone(scene) as THREE.Object3D;
    c.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = true;
      }
    });
    // recentre on geometric centre
    const box = new THREE.Box3().setFromObject(c);
    const center = box.getCenter(new THREE.Vector3());
    c.position.sub(center);
    return c;
  }, [scene]);
  return (
    <group {...props}>
      <group scale={scale}>
        <primitive object={obj} />
      </group>
      {children}
    </group>
  );
}
