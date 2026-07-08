import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Noto_Serif_SC } from "next/font/google";
import "./globals.css";

const notoSerif = Noto_Serif_SC({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
  variable: "--font-noto-serif",
});

export const metadata: Metadata = {
  title: "我们的恋爱纪念册 · Our Love Story",
  description: "记录属于我们两个人的每一个甜蜜瞬间。",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN" className={notoSerif.variable}>
      <body className="text-[#5c3a48] antialiased">{children}</body>
    </html>
  );
}
