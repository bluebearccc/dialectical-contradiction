import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";

const display = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-display",
});

export const metadata: Metadata = {
  title: "Mâu Thuẫn Biện Chứng — Ngày & Đêm",
  description:
    "Trải nghiệm 3D tương tác về quy luật thống nhất và đấu tranh giữa các mặt đối lập, qua mối quan hệ giữa Ngày và Đêm.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" className={`${display.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#05060f] text-white">{children}</body>
    </html>
  );
}
