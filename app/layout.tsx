import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "WB AI PM — 王彪 AI产品经理",
  description: "AI 产品经理的项目实验、产品思考、AI 工具与信息雷达。",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN"><body>{children}</body></html>;
}
