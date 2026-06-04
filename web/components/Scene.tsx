"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, Stars, AdaptiveDpr, Preload } from "@react-three/drei";
import { Suspense, useEffect, useRef, useState } from "react";
import * as THREE from "three";

import Earth from "./three/Earth";
import Sun from "./three/Sun";
import Moon from "./three/Moon";
import OrbitArrows from "./three/OrbitArrows";
import DaySide from "./three/DaySide";
import NightSide from "./three/NightSide";
import CameraRig from "./three/CameraRig";
import Effects from "./three/Effects";
import { preloadModels } from "./three/Model";
import { SUN_POS, MOON_POS } from "@/lib/layout";

preloadModels();

/**
 * Fixes the "scene only animates after I open DevTools / resize the window" bug.
 * R3F (and especially the postprocessing EffectComposer) sometimes mounts before
 * the canvas has been measured, leaving the render loop idle until a `resize`
 * event arrives. Opening F12 fires that resize — so we fire it ourselves right
 * after mount (and once more after assets/Suspense settle) to kick the loop.
 */
function KickRenderLoop() {
  const invalidate = useThree((s) => s.invalidate);
  const setSize = useThree((s) => s.setSize);
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    const kick = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      setSize(w, h);
      gl.setSize(w, h, false);
      window.dispatchEvent(new Event("resize"));
      invalidate();
    };
    const raf = requestAnimationFrame(kick);
    const t1 = setTimeout(kick, 250);
    const t2 = setTimeout(kick, 800);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [invalidate, setSize, gl]);
  return null;
}

function Lights() {
  const sun = useRef<THREE.DirectionalLight>(null);
  return (
    <>
      <ambientLight intensity={0.32} color="#4a5578" />
      <hemisphereLight args={["#9fb4ff", "#26341c", 0.5]} />
      {/* Warm sun — lights Earth's day hemisphere and casts the diorama shadows */}
      <directionalLight
        ref={sun}
        position={SUN_POS}
        intensity={2.7}
        color="#ffd7a0"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
      >
        <orthographicCamera attach="shadow-camera" args={[-24, 24, 24, -24, 1, 90]} />
      </directionalLight>
      {/* Cool moonlight from the night side */}
      <directionalLight position={MOON_POS} intensity={0.8} color="#7d9bff" />
      <directionalLight position={[0, 9, 20]} intensity={0.22} color="#ffffff" />
    </>
  );
}

export default function Scene() {
  const [sun, setSun] = useState<THREE.Mesh | null>(null);

  return (
    <Canvas
      shadows="percentage"
      frameloop="always"
      dpr={[1, 1.8]}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 8, 30], fov: 42, near: 0.1, far: 220 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.0;
      }}
    >
      <color attach="background" args={["#05060f"]} />
      <fog attach="fog" args={["#070912", 44, 95]} />

      <Lights />
      <Stars radius={130} depth={60} count={6500} factor={4} saturation={0} fade speed={0.5} />

      <Suspense fallback={null}>
        <Earth />
        <Sun onReady={setSun} />
        <Moon />
        <OrbitArrows />
        <DaySide />
        <NightSide />
        <Preload all />
      </Suspense>

      <OrbitControls
        makeDefault
        enablePan
        enableDamping
        dampingFactor={0.08}
        minDistance={5}
        maxDistance={70}
        maxPolarAngle={Math.PI * 0.92}
        target={[0, 2.5, 0]}
      />
      <CameraRig />
      <Effects sun={sun} />
      <AdaptiveDpr />
      <KickRenderLoop />
    </Canvas>
  );
}
