"use client";
import Link from "next/link";
import {useState} from "react";
import {Shoupai,Util} from "@kobalab/majiang-core";
import {ArrowCounterClockwise, Trash} from "@phosphor-icons/react";

const example="m2 m3 m4 m4 m5 m6 p2 p3 p4 s2 s2 s6 s7".split(" ");
const suits=["m","p","s","z"];
const honors="东南西北白发中";
const tiles=suits.map(s=>Array.from({length:s==="z"?7:9},(_,i)=>s+(i+1)));
const nameOf=(t:string)=>t[0]==="z"?honors[+t[1]-1]:t[1]+"万筒条"[suits.indexOf(t[0])];

export default function Mingfan(){
  const [hand,put]=useState(example);
  const [seat,changeSeat]=useState(1);
  const [wind,changeWind]=useState(0);
  const [ron,setRon]=useState(false);
  const [riichi,declare]=useState(false);
  const [indicator,flip]=useState("");
  const count=(t:string)=>hand.filter(x=>x===t).length;
  const full=hand.length===14;
  const last=hand[13];
  const base=new Shoupai(hand.slice(0,13));
  const waits=hand.length===13 && Util.xiangting(base)===0?Util.tingpai(base):[];
  const score=full?Util.hule(ron?base:base.zimo(last),ron?last+"+":null,Util.hule_param({
    menfeng:seat,zhuangfeng:wind,lizhi:riichi?1:0,baopai:indicator?[indicator]:[]
  })):null;
  const visible=hand.map((t,i)=>({t,i})).sort((a,b)=>full&&(a.i===13||b.i===13)?a.i-b.i:a.t.localeCompare(b.t));
  const add=(t:string)=>put([...hand,t]);
  const off=(t:string)=>count(t)+Number(t===indicator)>=4;
  return <section className="fanLab">
    <header><h1>明番 · 日麻</h1><Link prefetch={false} href="/work/mingfan-mahjong/">项目介绍</Link></header>
    <div className="options">
      {[wind,seat].map((v,i)=><label key={i}>{i?"自风":"场风"}
        <select value={v} onChange={e=>(i?changeSeat:changeWind)(+e.target.value)}>{Array.from("东南西北").map((w,n)=><option key={w} value={n}>{w}</option>)}</select>
      </label>)}
      <label>宝牌指示<select value={indicator} onChange={e=>flip(e.target.value)}><option value="">无</option>{tiles.flat().map(t=><option key={t} value={t} disabled={count(t)===4}>{nameOf(t)}</option>)}</select></label>
      <label><input type="checkbox" checked={riichi} onChange={e=>declare(e.target.checked)}/>立直</label>
      <div>{["自摸","荣和"].map((label,i)=><button key={i} aria-pressed={ron===!!i} onClick={()=>setRon(!!i)}>{label}</button>)}</div>
    </div>
    <div className="rack">
      <div className="dealInfo"><strong>门清手牌 {hand.length} / 14</strong>
        <button onClick={()=>{put(example);flip("");setRon(false);declare(false);changeSeat(1);changeWind(0)}}>示例牌</button>
        <button disabled={!hand.length} aria-label="撤销" title="撤销" onClick={()=>put(hand.slice(0,-1))}><ArrowCounterClockwise size={20}/></button>
        <button disabled={!hand.length} aria-label="清空" title="清空" onClick={()=>put([])}><Trash size={20}/></button>
      </div>
      <div className="tiles chosen">{visible.map(({t,i})=><button key={i} className={t[0]} aria-label={"移除"+nameOf(t)} onClick={()=>put(hand.filter((_,n)=>n!==i))}>{nameOf(t)}</button>)}</div>
      <div className="scoring" aria-live="polite">
        {full?score?.hupai?<>
          <strong>{score.damanguan?score.damanguan+" 倍役满":score.fanshu+" 番 "+score.fu+" 符"} · {score.defen} 点</strong>
          <span>{score.hupai.map(y=>y.name+" "+y.fanshu).join(" / ")}</span>
          <span>{ron?"放铳者支付 "+score.defen:score.fenpei.map((v,i)=>v<0?honors[i]+"家付 "+(-v):"").filter(Boolean).join(" · ")}</span>
        </>:score?"无役，不能和牌":"未组成和牌牌型":
        waits.length?<>待牌 {waits.map(t=><button key={t} disabled={off(t)} onClick={()=>add(t)}>{nameOf(t)}</button>)}</>:hand.length===13?"尚未听牌":"还差 "+(14-hand.length)+" 张"}
      </div>
    </div>
    {tiles.map((row,i)=><div className="tiles" key={i}>{row.map(t=><button className={t[0]} key={t} onClick={()=>add(t)} disabled={full||off(t)}>{nameOf(t)}</button>)}</div>)}
    <p>第 14 张为和牌张。此版按门清、零本场、无供托试算，未计赤牌、里宝牌及特殊和牌情境。</p>
  </section>;
}
