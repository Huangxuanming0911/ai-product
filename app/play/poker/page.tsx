"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Card } from "poker-ts/dist/facade/poker";
import { deal, names } from "./game";

function Face({card,hidden}:{card?:Card;hidden?:boolean}) {
  const symbols = {clubs:"♣",diamonds:"♦",hearts:"♥",spades:"♠"};
  if(hidden || !card) return <span className={hidden?"face reverse":"face empty"} aria-label={hidden?"暗牌":"未发牌"}/>;
  return <span className={"face "+card.suit}>{card.rank==="T"?"10":card.rank}<b>{symbols[card.suit]}</b></span>;
}

export default function Poker(){
  const [g,set]=useState<ReturnType<typeof deal>>();
  const [amount,size]=useState(0);
  useEffect(()=>{set(deal())},[]);
  useEffect(()=>{
    if(!g?.ai) return;
    const timer=setTimeout(()=>set(g.bot()),560);
    return ()=>clearTimeout(timer);
  },[g]);
  const range=g?.legal.chipRange;
  const target=range?Math.max(range.min,Math.min(range.max,amount)):0;
  return <section className="tableLab">
    <header><h1>德扑单挑</h1><Link prefetch={false} href="/work/poker-ai/">项目介绍</Link></header>
    {g ? <>
      <div className="dealInfo"><span>第 {g.number} 手 · {g.street}</span><span>虚拟筹码 · 盲注 5 / 10</span></div>
      <div className="felt">
        <strong>AI · {g.seats[1].stack}</strong>
        <div>{g.hands[1].map((card,i)=><Face key={i} card={card} hidden={!g.result||g.folded}/>)}</div>
        <span>底池 {g.pot}</span>
        <div>{Array.from({length:5},(_,i)=><Face key={i} card={g.board[i]}/>)}</div>
        <div>{g.hands[0].map((card,i)=><Face key={i} card={card}/>)}</div>
        <strong>你 · {g.seats[0].stack}</strong>
      </div>
      <div className="turn" aria-live="polite">{g.result || (g.ai?"AI 思考中…":(g.log.at(-1)||"轮到你行动"))}</div>
      <div className="moves">
        {g.result ? <button onClick={()=>set(g.next())}>{g.seats.some(s=>s.stack<10)?"重新开局":"下一手"}</button> :
          !g.ai && <>
          {range && <label>目标金额 {target}<input type="range" aria-label="目标金额" min={range.min} max={range.max} value={target} onChange={e=>size(+e.target.value)}/><button onClick={()=>size(range.max)}>全下</button></label>}
          {g.legal.actions.map(a=><button key={a} onClick={()=>{set(g.act(a,a==="raise"||a==="bet"?target:undefined));size(0)}}>
            {names[a]}{a==="call"?" "+g.cost:a==="raise"||a==="bet"?"至 "+target:""}
          </button>)}
        </>}
      </div>
      <details><summary>本手记录 · {g.log.length}</summary>{g.log.map((x,i)=><p key={i}>{x}</p>)}</details>
    </>:<p>正在洗牌…</p>}
  </section>;
}
