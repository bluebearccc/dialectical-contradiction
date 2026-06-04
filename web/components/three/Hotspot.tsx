"use client";

import { Html } from "@react-three/drei";
import { useStore, type Focus } from "@/lib/store";

export default function Hotspot({
  position,
  label,
  target,
}: {
  position: [number, number, number];
  label: string;
  target: Focus;
}) {
  const setFocus = useStore((s) => s.setFocus);
  const active = useStore((s) => s.focus === target);
  return (
    <Html
      position={position}
      center
      distanceFactor={14}
      zIndexRange={[30, 0]}
      style={{ pointerEvents: "auto" }}
    >
      <button
        className="hotspot"
        style={active ? { borderColor: "#ffd36b" } : undefined}
        onClick={(e) => {
          e.stopPropagation();
          setFocus(target);
        }}
        aria-label={label}
      >
        <span className="hotspot-dot" />
        <span className="hotspot-label">{label}</span>
      </button>
    </Html>
  );
}
