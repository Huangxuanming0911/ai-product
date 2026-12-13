"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowClockwise, ArrowUpRight, CaretLeft, CaretRight, ChartBar, ClockCounterClockwise, Cpu, Spade, User, X } from "@phosphor-icons/react";
import type { Card } from "poker-ts/dist/facade/poker";
import { deal, formatMove, names, streets } from "./game";
import { describe, type Level, type Move } from "./strategy";
import "./poker.css";

type Game = ReturnType<typeof deal>;
const symbols = {clubs:"♣",diamonds:"♦",hearts:"♥",spades:"♠"};
const pct=(v:number)=>Math.round(v*100)+"%";
const num=(v:number)=>v.toLocaleString("en-US");

function Face({card,hidden,index}:{card?:Card;hidden?:boolean;index:number}) {
  if(hidden) return <span className="playingCard reverse" aria-label="暗牌">♠</span>;
  if(!card) return <span className="playingCard placeholder" aria-label="未发牌">◇</span>;
  const rank=card.rank==="T"?"10":card.rank;
  return <span className={"playingCard "+card.suit} style={{animationDelay:(index%3)*60+"ms"}} aria-label={rank+symbols[card.suit]}>
    <b>{rank}</b><i>{symbols[card.suit]}</i><b>{rank}</b>
  </span>;
}

function Seat({g,id,replay}:{g:Game;id:number;replay?:Move}){
  const ai=id===1;
  const Icon=ai?Cpu:User;
  const active=!g.result && g.ai===ai;
  const last=g.moves.at(-1);
  const stack=replay?.stacks[id]??g.seats[id].stack;
  const hideCards=ai && (!g.result || (g.folded && !replay));
  return <div className={"seat "+(ai?"villain":"heroSeat")+(active?" active":"")}>
    <div className="playerName">
      <span><Icon size={22} weight="duotone"/></span>
      <div>{ai?"Atlas AI":"你"}<strong>{num(stack)}</strong></div>
      {id===g.button && <b title="庄位 · 小盲">D</b>}
    </div>
    <div className="pocket" key={g.number}>
      {g.hands[id].map((c,i)=><Face index={i} key={c.rank+c.suit} card={c} hidden={hideCards}/>)}
    </div>
    <div className="wager">
      {!g.result && <>{g.seats[id].betSize>0 && <i className="chip"/>}
        {last?.actor===id && last.boardSize===g.board.length?formatMove(last):
          g.seats[id].betSize?(id===g.button?"小盲 5":"大盲 10"):null}</>}
    </div>
  </div>;
}

function History({g,step,review}:{g:Game;step:number;review:(n:number)=>void}){
  const [profile,show]=useState(false);
  const list=useRef<HTMLDivElement>(null);
  const s=g.stats;
  useEffect(()=>{
    if(list.current && step<0) list.current.scrollTop=list.current.scrollHeight;
  },[g.moves.length,step,profile]);
  const metrics=[
    ["主动入池 VPIP",s.hands?pct(s.entered/s.hands):"–"],
    ["翻牌前加注 PFR",s.hands?pct(s.raised/s.hands):"–"],
    ["翻牌后激进度 AF",s.calls?(s.aggressive/s.calls).toFixed(2):s.aggressive?"∞":"–"],
    ["面对持续下注弃牌",s.faced?pct(s.folded/s.faced):"–"]
  ];
  return <aside className="tracker">
    <div className="logTabs">
      <button aria-pressed={!profile} onClick={()=>show(false)}><ClockCounterClockwise/>牌局记录</button>
      <button aria-pressed={profile} onClick={()=>show(true)}><ChartBar/>我的画像</button>
    </div>
    {profile?<div className="metrics">
      <h3>本场已完成 {s.hands} 手</h3>
      {metrics.map(([key,value])=><div key={key}>{key}<strong>{value}</strong></div>)}
      <p>{g.level==="basic"?"基础 AI 仅估算随机对手胜率。":s.hands<20?"高级 AI 根据每轮下注判断范围，累计 20 手后还会参考你的历史打法。":"高级 AI 已开始根据你的入池率、激进度与弃牌倾向调整策略。"}</p>
    </div>:<div className="events" ref={list}>
      <h3>翻牌前</h3>
      <div><span>{g.button?"Atlas AI":"你"} · 小盲</span><strong>5</strong></div>
      <div><span>{g.button?"你":"Atlas AI"} · 大盲</span><strong>10</strong></div>
      {g.moves.map((m,i)=><div className="logEvent" key={i}>
        {m.boardSize!==(g.moves[i-1]?.boardSize??0) && <h3>{streets[m.boardSize]}</h3>}
        <button disabled={!g.result} aria-pressed={step===i} onClick={()=>review(i)}>
          <span>{m.actor?"Atlas AI":"你"}</span><strong>{formatMove(m)}</strong>
        </button>
      </div>)}
      {!g.result && <>
        {g.board.length!==(g.moves.at(-1)?.boardSize??0) && <h3>{g.street}</h3>}
        <p className="live">{g.ai?"Atlas AI 思考中…":"轮到你行动"}</p>
      </>}
      {g.result && <p className="live">{g.result}</p>}
    </div>}
  </aside>;
}

export default function Poker(){
  const [g,set]=useState<Game>();
  const [amount,size]=useState("");
  const [step,review]=useState(-1);
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{set(deal())},[]);
  useEffect(()=>{
    if(!g?.ai) return;
    const timer=setTimeout(()=>set(g.bot()),780);
    return ()=>clearTimeout(timer);
  },[g]);
  const change=(state:Game)=>{review(-1);size("");set(state)};
  const start=(level:Level)=>{dialog.current?.close();change(deal(level))};
  if(!g) return <section className="pokerDesk">正在洗牌…</section>;
  const range=g.legal.chipRange;
  const clamp=(v:number)=>range?Math.max(range.min,Math.min(range.max,Math.round(v))):0;
  const target=clamp(Number(amount));
  const presets=!g.board.length && g.highest===10?[["2.5 BB",25],["3 BB",30],["4 BB",40]] as const:
    [["半池",g.highest+(g.pot+g.cost)*.5],["¾ 池",g.highest+(g.pot+g.cost)*.75],["满池",g.highest+g.pot+g.cost]] as const;
  const move=g.moves[step];
  const cards=move?g.board.slice(0,move.boardSize):g.board;
  const over=g.seats.some(s=>s.stack<10);
  const last=g.moves.at(-1);
  return <section className="pokerDesk">
    <header className="bar">
      <Link href="/" title="返回工作室" aria-label="返回工作室"><ArrowLeft size={20}/></Link>
      <h1><Spade weight="fill"/>Heads Up</h1>
      <Link prefetch={false} href="/work/poker-ai/">项目介绍 <ArrowUpRight/></Link>
      <button onClick={()=>dialog.current?.showModal()}><ArrowClockwise size={18}/>新对局</button>
    </header>
    <div className="arena">
      <div className="pit">
        <div className="statusLine">
          <span>第 {g.number} 手<i/> {move?streets[move.boardSize]:g.street}</span>
          <span>盲注 5 / 10<i/>{g.level==="advanced"?"高级 AI":"基础 AI"}</span>
        </div>
        <div className="stage">
          <div className="rail"><div className="cloth"/></div>
          <Seat g={g} id={1} replay={move}/>
          <div className="boardZone">
            <div className="pool" key={move?.pot??g.pot}><i className="chip"/>底池 <b>{num(move?.pot??g.pot)}</b></div>
            <div className="community">{Array.from({length:5},(_,i)=>{
              const c=cards[i];
              return <Face index={i} key={c?c.rank+c.suit:i} card={c}/>;
            })}</div>
            <div className="hint" aria-live="polite">{move?(move.actor?"AI":"你")+" · "+formatMove(move):
              g.result || (g.ai?"Atlas AI 思考中…":last?.actor===1?"AI "+formatMove(last)+" · 轮到你":"轮到你行动")}</div>
          </div>
          <Seat g={g} id={0} replay={move}/>
          {!!cards.length && <div className="made">{describe([...g.hands[0],...cards])}</div>}
        </div>
        <div className="console">
          {g.result?<div className="handEnd">
            {move?<><div className="scrub">
              <button aria-label="上一步" disabled={step===0} onClick={()=>review(step-1)}><CaretLeft/></button>
              <span>{step+1} / {g.moves.length}</span>
              <button aria-label="下一步" disabled={step===g.moves.length-1} onClick={()=>review(step+1)}><CaretRight/></button>
              <button onClick={()=>review(-1)}>退出复盘</button>
            </div><p>{move.reason?<>AI 估算胜率 {pct(move.equity!)} · 跟注门槛 {pct(move.odds!)}<br/>{move.reason}</>:"你的行动 · "+formatMove(move)+"，行动前底池 "+move.pot}</p></>:
            <div className="endActions"><button onClick={()=>review(Math.max(0,g.moves.findIndex(m=>m.actor===1)))}>本手复盘</button>
            <button className="gold" onClick={()=>change(g.next())}>{over?"重新开局":"下一手"} <CaretRight/></button></div>}
          </div>:<>
            <div className="sizing">
              <div className="preset">
                {presets.map(([text,v])=><button key={text} aria-pressed={!!amount && target===clamp(v)} disabled={g.ai||!range} onClick={()=>size(String(clamp(v)))}>{text}</button>)}
                <button disabled={g.ai||!range} onClick={()=>size(String(range!.max))}>全下</button>
              </div>
              <input aria-label="加注滑杆" type="range" min={range?.min??0} max={range?.max??0} value={target} disabled={!range||g.ai} onChange={e=>size(e.target.value)}/>
              <input aria-label="目标筹码" type="number" inputMode="numeric" min={range?.min} max={range?.max} value={g.ai?"":amount||target} disabled={!range||g.ai}
                onChange={e=>size(e.target.value)} onBlur={()=>size(String(target))} onFocus={e=>e.target.select()}/>
            </div>
            <div className="decisions">
              {(["fold",g.cost?"call":"check",g.highest?"raise":"bet"] as const).map(a=>{
                const aggressive=a==="bet"||a==="raise";
                return <button key={a} disabled={g.ai||!g.legal.actions.includes(a)} className={aggressive?"gold":a}
                  onClick={()=>change(g.act(a,aggressive?target:undefined))}>
                  {names[a]}{!g.ai && (a==="call"?" "+num(g.cost):aggressive&&range?"至 "+num(target):"")}
                </button>;
              })}
            </div>
          </>}
        </div>
      </div>
      <History g={g} step={step} review={review}/>
    </div>
    <dialog ref={dialog}>
      <div><h2>新对局</h2><button aria-label="关闭" onClick={()=>dialog.current?.close()}><X/></button></div>
      <p>双方各 1,000 枚虚拟筹码。开始后会重置本场记录和画像。</p>
      <button className="gold" onClick={()=>start("advanced")}>高级 AI · 范围与对手建模</button>
      <button onClick={()=>start("basic")}>基础 AI · 随机对手估算</button>
    </dialog>
  </section>;
}
