import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "XPM — AI Product Manager",
  description: "AI 产品经理的项目实验、产品思考、AI 工具与信息雷达。",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN"><body>{children}</body></html>;
}
