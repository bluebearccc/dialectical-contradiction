"use client";

import { useStore, type Focus } from "@/lib/store";

const BUTTONS: { label: string; target: Focus }[] = [
  { label: "☀ Khám phá Ngày", target: "day" },
  { label: "🌍 Khám phá Trái Đất", target: "earth" },
  { label: "🌙 Khám phá Đêm", target: "night" },
  { label: "🧑‍🌾 Người nông dân", target: "farmer" },
];

export default function Controls() {
  const focus = useStore((s) => s.focus);
  const setFocus = useStore((s) => s.setFocus);

  return (
    <div className="pointer-events-auto relative z-20 mx-auto mb-6 flex max-w-[94vw] flex-wrap items-center justify-center gap-2 px-3">
      <div className="glass flex flex-wrap items-center justify-center gap-2 rounded-full p-2">
        {BUTTONS.map((b) => (
          <button
            key={b.target}
            className="pill-btn"
            data-active={focus === b.target}
            onClick={() => setFocus(b.target)}
          >
            {b.label}
          </button>
        ))}
        <button
          className="pill-btn"
          data-active={focus === "overview"}
          onClick={() => setFocus("overview")}
        >
          ⟲ Tổng quan
        </button>
      </div>
    </div>
  );
}
