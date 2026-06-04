"use client";

import { useStore, type Focus } from "@/lib/store";

const INFO: Record<
  Exclude<Focus, "overview">,
  { tag: string; title: string; body: string; accent: string }
> = {
  day: {
    tag: "Mặt Trời · Ban Ngày",
    title: "Ngày — Hoạt động & Sản xuất",
    body: "Ban ngày tượng trưng cho hoạt động, lao động, tăng trưởng và sản xuất. Ánh sáng Mặt Trời nuôi dưỡng sự sống, thúc đẩy con người làm việc và sáng tạo. Đây là mặt 'dương' trong cặp đối lập Ngày – Đêm.",
    accent: "#ffc64b",
  },
  earth: {
    tag: "Trái Đất",
    title: "Thống nhất của các mặt đối lập",
    body: "Ngày và Đêm cùng tồn tại trên một Trái Đất duy nhất. Chúng đối lập nhưng không thể tách rời: mặt này là điều kiện tồn tại của mặt kia. Chính sự thống nhất và đấu tranh giữa chúng tạo nên chuyển động xoay vần không ngừng của Trái Đất.",
    accent: "#9bc2ff",
  },
  night: {
    tag: "Mặt Trăng · Ban Đêm",
    title: "Đêm — Nghỉ ngơi & Chuẩn bị",
    body: "Ban đêm tượng trưng cho sự nghỉ ngơi, hồi phục và chuẩn bị cho một chu kỳ mới. Trong tĩnh lặng, sự sống tích lũy năng lượng. Đây là mặt 'âm' — đối lập nhưng bổ sung cho ban ngày.",
    accent: "#5b8cff",
  },
  farmer: {
    tag: "Người nông dân",
    title: "Lao động sinh ra giá trị",
    body: "Người nông dân cày cấy dưới ánh Mặt Trời là hình ảnh của lao động và sản xuất. Hoạt động ban ngày tạo ra của cải; nghỉ ngơi ban đêm phục hồi sức lực — hai mặt đối lập cùng vận hành một vòng đời.",
    accent: "#ffd97a",
  },
};

export default function InfoPanel() {
  const info = useStore((s) => s.info);
  const setInfo = useStore((s) => s.setInfo);
  if (!info || info === "overview") return null;
  const data = INFO[info];

  return (
    <div className="pointer-events-auto absolute left-1/2 top-[26%] z-20 w-[90vw] max-w-md -translate-x-1/2 sm:left-6 sm:translate-x-0 md:max-w-sm">
      <div
        key={info}
        className="glass-strong rounded-2xl p-5"
        style={{ animation: "floatUp 0.5s ease both" }}
      >
        <div className="mb-2 flex items-center justify-between">
          <span
            className="text-[11px] font-semibold uppercase tracking-[0.2em]"
            style={{ color: data.accent }}
          >
            {data.tag}
          </span>
          <button
            onClick={() => setInfo(null)}
            className="grid h-7 w-7 place-items-center rounded-full border border-white/15 bg-white/5 text-white/70 transition hover:bg-white/15"
            aria-label="Đóng"
          >
            ✕
          </button>
        </div>
        <h3 className="text-lg font-bold text-white">{data.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-white/75">{data.body}</p>
      </div>
    </div>
  );
}
