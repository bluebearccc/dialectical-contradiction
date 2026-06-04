"use client";

import dynamic from "next/dynamic";
import Header from "@/components/ui/Header";
import Controls from "@/components/ui/Controls";
import InfoPanel from "@/components/ui/InfoPanel";
import Content from "@/components/ui/Content";
import LoaderOverlay from "@/components/ui/LoaderOverlay";

// The WebGL scene must only run on the client.
const Scene = dynamic(() => import("@/components/Scene"), {
  ssr: false,
  loading: () => null,
});

export default function Experience() {
  return (
    <>
      <LoaderOverlay />

      {/* Fixed full-viewport 3D canvas behind the page content */}
      <div className="canvas-layer">
        <Scene />
      </div>

      {/* Scrolling foreground */}
      <main className="relative z-10">
        {/* Hero: transparent so the canvas shows through & stays interactive.
            pointer-events-none lets drags reach the canvas; UI re-enables them. */}
        <section className="pointer-events-none relative flex h-screen flex-col">
          <Header />
          <div className="flex-1" />
          <Controls />
          <InfoPanel />
          <div className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 text-center text-[11px] uppercase tracking-[0.3em] text-white/40">
          </div>
        </section>

        <Content />
      </main>
    </>
  );
}
