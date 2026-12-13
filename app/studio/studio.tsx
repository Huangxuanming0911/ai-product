"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, ArrowClockwise, ArrowCounterClockwise, Cube, Spade, Desktop, DiceFive } from "@phosphor-icons/react";
import "./studio.css";

const projects = [
  { title: "明番算番", url: "/play/mingfan/", Icon: DiceFive },
  { title: "德扑单挑", url: "/play/poker/", Icon: Spade },
  { title: "种草 Copilot", url: "/work/seeding-copilot/", Icon: Desktop }
];

export function Studio({name, english, resume}: {name:string; english:string; resume:string}) {
  const frame = useRef<HTMLDivElement>(null);
  const scene = useRef<ReturnType<typeof import("./scene").mount> | null>(null);
  const [ready, setReady] = useState(false);
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    let stopped = false;
    import("./scene").then(({mount}) => {
      if (stopped || !frame.current) return;
      scene.current = mount(frame.current);
      setReady(true);
    }).catch(() => { if (!stopped) setFallback(true); });
    return () => {
      stopped = true;
      scene.current?.dispose();
    };
  }, []);

  return <section className="studio">
    <nav>
      <a href="#top" id="top"><Cube weight="duotone" size={28}/>HXM LAB</a>
      <a href="#work">作品</a><Link prefetch={false} href={resume}>简历</Link><a href="#about">联系我 <ArrowUpRight/></a>
    </nav>
    <div className="studioBody">
      <div className="identity">
        <h1>{name}<span>{english}</span></h1>
        <p>做产品，也写代码。<br/>最近在研究 AI 如何做决策。</p>
      </div>
      <div className={"atelier"+(ready?" loaded":fallback?" fallback":"")} ref={frame}>
        <canvas aria-label="黄炫铭的三维工作室"/>
        {projects.map(({title,url})=><Link className="pin" prefetch={false} key={url} href={url}>{title}<ArrowUpRight weight="bold"/></Link>)}
        {ready && <div className="turnRoom">
          {[-1,1].map(dir=>{
            const Icon=dir<0?ArrowCounterClockwise:ArrowClockwise;
            const label=dir<0?"向左转动房间":"向右转动房间";
            return <button key={dir} onClick={()=>scene.current?.rotate(dir)} title={label} aria-label={label}><Icon size={21}/></button>
          })}
        </div>}
      </div>
      <div className="shortcuts">
        {projects.map(({title,url,Icon})=><Link prefetch={false} href={url} key={url}><Icon weight="duotone" size={22}/>{title}<ArrowUpRight size={16}/></Link>)}
      </div>
    </div>
    <a className="workJump" href="#work">全部作品 <ArrowDown weight="bold"/></a>
  </section>;
}
