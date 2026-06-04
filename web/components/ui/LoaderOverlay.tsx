"use client";

import { useProgress } from "@react-three/drei";
import { useEffect, useState } from "react";

export default function LoaderOverlay() {
  const { progress, active } = useProgress();
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (!active && progress >= 100) {
      const t = setTimeout(() => setHidden(true), 700);
      return () => clearTimeout(t);
    }
  }, [active, progress]);

  if (hidden) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#05060f] transition-opacity duration-700"
      style={{ opacity: !active && progress >= 100 ? 0 : 1 }}
    >
      <div className="mb-6 text-center">
        <div className="gradient-title text-2xl font-extrabold tracking-tight sm:text-3xl">
          MÂU THUẪN BIỆN CHỨNG
        </div>
        <div className="mt-1 text-xs uppercase tracking-[0.4em] text-white/50">
          Ngày &amp; Đêm
        </div>
      </div>
      <div className="h-[3px] w-56 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-gradient-to-r from-amber-300 to-blue-400 transition-[width] duration-300"
          style={{ width: `${Math.min(100, progress).toFixed(0)}%` }}
        />
      </div>
      <div className="mt-3 text-xs tabular-nums text-white/40">
        {Math.min(100, progress).toFixed(0)}%
      </div>
    </div>
  );
}
