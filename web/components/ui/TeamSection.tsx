"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import gsap from "gsap";

const MEMBERS = [
  {
    id: 1,
    name: "Trần Nguyễn Ngọc Ánh",
    role: "HS186559",
    desc: "Thành viên nhóm thực hiện dự án Hai mặt của một thế giới",
    avatar: "/team/anh.png",
    color: "#ffc64b",
    initials: "Á",
  },
  {
    id: 2,
    name: "Vũ Tiến Lộc",
    role: "HS173064",
    desc: "Thành viên nhóm thực hiện dự án Hai mặt của một thế giới",
    avatar: "/team/loc.png",
    color: "#5b8cff",
    initials: "L",
  },
  {
    id: 3,
    name: "Đặng Nhật Minh",
    role: "HE194478",
    desc: "Thành viên nhóm thực hiện dự án Hai mặt của một thế giới",
    avatar: "/team/minh.png",
    color: "#5dd66a",
    initials: "M",
  },
  {
    id: 4,
    name: "Nguyễn Mạnh Tiến",
    role: "HS186495",
    desc: "Thành viên nhóm thực hiện dự án Hai mặt của một thế giới",
    avatar: "/team/tien.png",
    color: "#ff7eb3",
    initials: "T",
  },
  {
    id: 5,
    name: "Bùi Xuân Hòa",
    role: "HE173029",
    desc: "Thành viên nhóm thực hiện dự án Hai mặt của một thế giới",
    avatar: "/team/hoa.png",
    color: "#ff9e3d",
    initials: "H",
  },
  {
    id: 6,
    name: "Nguyễn Tuấn Thanh",
    role: "HS160722",
    desc: "Thành viên nhóm thực hiện dự án Hai mặt của một thế giới",
    avatar: "/team/thanh.png",
    color: "#b06bff",
    initials: "T",
  },
  {
    id: 7,
    name: "Phạm Minh Đức",
    role: "HS180139",
    desc: "Thành viên nhóm thực hiện dự án Hai mặt của một thế giới",
    avatar: "/team/duc.png",
    color: "#54c8ff",
    initials: "Đ",
  },
];

const R = 170; // orbit radius in px
const CARD_W = 280; // info-card width

export default function TeamSection() {
  const [selected, setSelected] = useState<number | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const prevSelected = useRef<number | null>(null);

  /* ── GSAP animate card in / out ───────────────────────────────────────────── */
  const animateCard = useCallback((show: boolean, instant = false) => {
    const el = cardRef.current;
    if (!el) return;
    if (show) {
      gsap.killTweensOf(el);
      gsap.fromTo(
        el,
        { opacity: 0, scale: 0.82, y: 18 },
        { opacity: 1, scale: 1, y: 0, duration: instant ? 0 : 0.42, ease: "back.out(1.5)" }
      );
    } else {
      gsap.killTweensOf(el);
      gsap.to(el, { opacity: 0, scale: 0.88, y: 10, duration: 0.25, ease: "power2.in" });
    }
  }, []);

  useEffect(() => {
    if (selected !== null) {
      const reopen = prevSelected.current !== null && prevSelected.current !== selected;
      animateCard(true, reopen);
    } else {
      animateCard(false);
    }
    prevSelected.current = selected;
  }, [selected, animateCard]);

  const member = selected !== null ? MEMBERS[selected - 1] : null;

  return (
    <section className="relative mx-auto max-w-5xl px-6 pb-28 pt-20">
      {/* ── heading ─────────────────────────────────────────────── */}
      <div className="mb-14 text-center">
        <p className="text-[11px] uppercase tracking-[0.4em] text-white/50">
          Dự án môn MLN111
        </p>
        <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
          <span className="gradient-title">Thành viên nhóm</span>
        </h2>
        <p className="mt-3 text-sm text-white/55">
          Bấm vào từng thành viên để xem thông tin
        </p>
      </div>

      {/* ── orbit diagram + card ─────────────────────────────────── */}
      <div className="flex flex-col items-center gap-10 lg:flex-row lg:justify-center lg:items-center lg:gap-16">
        {/* SVG orbit */}
        <div
          className="relative flex-shrink-0"
          style={{ width: R * 2 + 88, height: R * 2 + 88 }}
        >
          <OrbitSVG selected={selected} />

          {/* center yin-yang / logo */}
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 grid place-items-center rounded-full border border-white/20 bg-white/5"
            style={{ width: 64, height: 64 }}
          >
            <span className="text-2xl select-none">☯</span>
          </div>

          {/* member nodes */}
          {MEMBERS.map((m, i) => {
            const angle = (i / MEMBERS.length) * 2 * Math.PI - Math.PI / 2;
            const cx = R * Math.cos(angle);
            const cy = R * Math.sin(angle);
            const active = selected === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setSelected(active ? null : m.id)}
                aria-label={m.name}
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transition-transform duration-200 hover:scale-110 focus:outline-none"
                style={{ transform: `translate(calc(-50% + ${cx}px), calc(-50% + ${cy}px)) scale(${active ? 1.14 : 1})` }}
              >
                <NodeCircle member={m} active={active} />
              </button>
            );
          })}
        </div>

        {/* info card */}
        <div style={{ width: CARD_W, minHeight: 220 }} className="relative">
          {member ? (
            <div
              ref={cardRef}
              key={member.id}
              className="glass-strong rounded-3xl p-6"
              style={{ opacity: 0 }} /* GSAP takes over */
            >
              {/* avatar + name */}
              <div className="flex items-center gap-4 mb-4">
                <AvatarCircle member={member} size={62} />
                <div>
                  <p
                    className="text-xs font-semibold uppercase tracking-[0.18em]"
                    style={{ color: member.color }}
                  >
                    MSSV · {member.role}
                  </p>
                  <p className="text-lg font-bold text-white leading-tight">
                    {member.name}
                  </p>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-white/70">{member.desc}</p>
              <button
                onClick={() => setSelected(null)}
                className="mt-4 text-[11px] uppercase tracking-widest text-white/35 hover:text-white/70 transition"
              >
                Đóng ✕
              </button>
            </div>
          ) : (
            <div className="flex h-full items-center justify-center">
              <p className="text-sm text-white/25 text-center leading-relaxed">
                Chọn một thành viên<br />để xem thông tin
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ─── SVG orbit ring + spokes + node rings ─────────────────────────────────── */
function OrbitSVG({ selected }: { selected: number | null }) {
  const size = R * 2 + 88;
  const cx = size / 2;
  const cy = size / 2;

  const nodePositions = MEMBERS.map((_, i) => {
    const angle = (i / MEMBERS.length) * 2 * Math.PI - Math.PI / 2;
    return { x: cx + R * Math.cos(angle), y: cy + R * Math.sin(angle) };
  });

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      width={size}
      height={size}
      className="absolute inset-0 pointer-events-none"
      aria-hidden
    >
      {/* outer orbit ring */}
      <circle
        cx={cx}
        cy={cy}
        r={R}
        fill="none"
        stroke="rgba(255,255,255,0.12)"
        strokeWidth="1.5"
        strokeDasharray="4 6"
      />
      {/* spokes from center to each node */}
      {nodePositions.map((p, i) => (
        <line
          key={i}
          x1={cx}
          y1={cy}
          x2={p.x}
          y2={p.y}
          stroke={
            selected === MEMBERS[i].id
              ? MEMBERS[i].color
              : "rgba(255,255,255,0.08)"
          }
          strokeWidth={selected === MEMBERS[i].id ? 1.8 : 1}
          style={{ transition: "stroke 0.3s, stroke-width 0.3s" }}
        />
      ))}
      {/* connecting ring segments between adjacent nodes */}
      {nodePositions.map((p, i) => {
        const next = nodePositions[(i + 1) % nodePositions.length];
        return (
          <line
            key={"seg" + i}
            x1={p.x}
            y1={p.y}
            x2={next.x}
            y2={next.y}
            stroke="rgba(255,255,255,0.09)"
            strokeWidth="1"
          />
        );
      })}
    </svg>
  );
}

/* ─── Single node circle ───────────────────────────────────────────────────── */
function NodeCircle({
  member,
  active,
}: {
  member: (typeof MEMBERS)[0];
  active: boolean;
}) {
  return (
    <div
      className="relative rounded-full transition-all duration-200"
      style={{
        width: 72,
        height: 72,
        boxShadow: active
          ? `0 0 0 3px ${member.color}, 0 0 22px ${member.color}66`
          : "0 0 0 2px rgba(255,255,255,0.18)",
      }}
    >
      <AvatarCircle member={member} size={72} />
      {/* name label below */}
      <div
        className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-semibold leading-tight text-white/70"
        style={{ textShadow: "0 1px 6px rgba(0,0,0,0.9)" }}
      >
        {member.name.split(" ").pop()}
      </div>
      {/* active indicator dot */}
      {active && (
        <span
          className="absolute -top-1 -right-1 h-3 w-3 rounded-full border-2 border-[#05060f]"
          style={{ background: member.color }}
        />
      )}
    </div>
  );
}

/* ─── Avatar with fallback to colored initial ──────────────────────────────── */
function AvatarCircle({
  member,
  size,
}: {
  member: (typeof MEMBERS)[0];
  size: number;
}) {
  const [imgOk, setImgOk] = useState(false);
  return (
    <div
      className="relative overflow-hidden rounded-full"
      style={{ width: size, height: size }}
    >
      {/* gradient fallback */}
      <div
        className="absolute inset-0 flex items-center justify-center rounded-full text-white font-bold select-none"
        style={{
          background: `radial-gradient(circle at 35% 35%, ${member.color}cc, ${member.color}55)`,
          fontSize: size * 0.38,
        }}
      >
        {!imgOk && member.initials}
      </div>
      {/* real photo if available */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={member.avatar}
        alt={member.name}
        className="absolute inset-0 w-full h-full object-cover rounded-full transition-opacity duration-300"
        style={{ opacity: imgOk ? 1 : 0 }}
        onLoad={() => setImgOk(true)}
        onError={() => setImgOk(false)}
      />
    </div>
  );
}
