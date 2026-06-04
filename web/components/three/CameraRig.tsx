"use client";

import { useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useStore, VIEWS } from "@/lib/store";

export default function CameraRig() {
  const camera = useThree((s) => s.camera);
  const controls = useThree((s) => s.controls) as
    | { target: { x: number; y: number; z: number }; update: () => void }
    | null;
  const focus = useStore((s) => s.focus);
  const first = useRef(true);

  useEffect(() => {
    if (!controls) return;
    const v = VIEWS[focus];
    const duration = first.current ? 0 : 1.7;
    first.current = false;

    gsap.killTweensOf(camera.position);
    gsap.killTweensOf(controls.target);

    gsap.to(camera.position, {
      x: v.pos[0],
      y: v.pos[1],
      z: v.pos[2],
      duration,
      ease: "power3.inOut",
      onUpdate: () => controls.update(),
    });
    gsap.to(controls.target, {
      x: v.target[0],
      y: v.target[1],
      z: v.target[2],
      duration,
      ease: "power3.inOut",
      onUpdate: () => controls.update(),
    });
  }, [focus, controls, camera]);

  return null;
}
