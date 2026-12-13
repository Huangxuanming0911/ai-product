import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import "./play.css";
import { withSiteBasePath } from "../utils/site-path";

export default function PlayLayout({children}: {children: React.ReactNode}) {
  return <main className="playLab">
    <nav><Link href="/"><ArrowLeft size={16} weight="bold" /> HXM LAB</Link><Link href="/#work">作品目录</Link></nav>
    {children}
    <footer>HXM LAB · 本机计算 · 仅供学习与模拟 <a href={withSiteBasePath("/licenses.txt")}>开源许可</a></footer>
  </main>;
}
