"use client";

export default function Header() {
  return (
    <header className="pointer-events-none relative z-20 flex flex-col items-center px-4 pt-6 text-center sm:pt-9">
      <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10px] uppercase tracking-[0.35em] text-white/60 backdrop-blur">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
        Triết học · Phép biện chứng
        <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
      </div>
      <h1 className="gradient-title text-3xl font-extrabold leading-[1.05] tracking-tight drop-shadow-[0_2px_30px_rgba(0,0,0,0.6)] sm:text-5xl md:text-6xl">
        MÂU THUẪN BIỆN CHỨNG
      </h1>
      <p className="mt-2 max-w-xl text-sm font-light text-white/70 sm:text-base">
        Sự Thống Nhất Và Đấu Tranh Giữa Các Mặt Đối Lập
      </p>
    </header>
  );
}
