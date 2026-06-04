"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import TeamSection from "@/components/ui/TeamSection";

const STAGES = [
  {
    no: "01",
    kicker: "Chính đề · Thesis",
    title: "Ngày và đêm là hai mặt đối lập",
    body: "Trong một thể thống nhất là Trái Đất, ngày và đêm tồn tại như hai mặt trái ngược: sáng – tối, hoạt động – nghỉ ngơi, dương – âm. Chúng là hai cực không thể đồng nhất.",
    from: "#ffc64b",
    to: "#ff9e3d",
  },
  {
    no: "02",
    kicker: "Phản đề · Antithesis",
    title: "Chúng thay thế và phủ định lẫn nhau",
    body: "Ngày qua đi nhường chỗ cho đêm; đêm tàn lại mở ra ngày mới. Mỗi mặt phủ định mặt kia, nhưng đồng thời lại là điều kiện để mặt kia tồn tại. Đấu tranh giữa chúng diễn ra không ngừng.",
    from: "#5b8cff",
    to: "#7d5bff",
  },
  {
    no: "03",
    kicker: "Hợp đề · Synthesis",
    title: "Sự thống nhất và đấu tranh tạo nên vận động",
    body: "Chính sự thống nhất và đấu tranh giữa hai mặt đối lập tạo nên sự vận động liên tục của Trái Đất — vòng quay ngày đêm bất tận. Mâu thuẫn không phá vỡ sự vật, mà là nguồn gốc nội tại của mọi phát triển.",
    from: "#ffc64b",
    to: "#5b8cff",
  },
];

export default function Content() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".reveal").forEach((el) => {
        gsap.from(el, {
          opacity: 0,
          y: 70,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 82%" },
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={root}
      className="relative bg-gradient-to-b from-transparent via-[#05060f]/90 to-[#05060f] pb-24"
    >
      {/* intro */}
      <section className="mx-auto max-w-3xl px-6 pt-24 text-center">
        <p className="reveal text-xs uppercase tracking-[0.4em] text-white/50">
          Vận dụng quy luật triết học
        </p>
        <h2 className="reveal mt-4 text-3xl font-bold leading-tight sm:text-4xl">
          Quy luật{" "}
          <span className="gradient-title">thống nhất và đấu tranh</span>
          <br />
          giữa các mặt đối lập
        </h2>
        <p className="reveal mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/65">
          Mô hình ngày &amp; đêm là một minh họa sống động cho phép biện chứng:
          hai mặt đối lập vừa loại trừ, vừa nương tựa vào nhau, và chính mâu
          thuẫn ấy là động lực của mọi sự vận động và phát triển.
        </p>
      </section>

      {/* three dialectical stages */}
      <section className="mx-auto mt-20 grid max-w-6xl gap-6 px-6 md:grid-cols-3">
        {STAGES.map((s) => (
          <article
            key={s.no}
            className="reveal glass group relative overflow-hidden rounded-3xl p-7"
          >
            <div
              className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-30 blur-2xl transition group-hover:opacity-60"
              style={{
                background: `radial-gradient(circle, ${s.from}, transparent 70%)`,
              }}
            />
            <div
              className="text-5xl font-black"
              style={{
                background: `linear-gradient(120deg, ${s.from}, ${s.to})`,
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
              }}
            >
              {s.no}
            </div>
            <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/55">
              {s.kicker}
            </p>
            <h3 className="mt-2 text-xl font-bold leading-snug text-white">
              {s.title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-white/70">{s.body}</p>
          </article>
        ))}
      </section>

      {/* closing quote */}
      <section className="mx-auto mt-24 max-w-3xl px-6 text-center">
        <blockquote className="reveal glass-strong rounded-3xl px-8 py-12">
          <p className="text-2xl font-light leading-relaxed text-white/90 sm:text-3xl">
            &ldquo;Không có mâu thuẫn thì không có thế giới.
            <br />
            <span className="gradient-title font-semibold">
              Đấu tranh giữa các mặt đối lập là nguồn gốc của mọi vận động và
              phát triển.&rdquo;
            </span>
          </p>
        </blockquote>
      </section>

      {/* divider */}
      <div className="mx-auto mt-20 max-w-4xl px-6">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-white/15 to-transparent" />
      </div>

      {/* team members */}
      <TeamSection />
    </div>
  );
}
