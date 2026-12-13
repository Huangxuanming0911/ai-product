"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Shoupai, Util } from "@kobalab/majiang-core";
import { ArrowCounterClockwise, Plus, Trash } from "@phosphor-icons/react";
import { withSiteBasePath } from "../../utils/site-path";

const suits = ["m", "p", "s"];
const honors = "东南西北白发中";
const rows = ["s", "p", "m"].map(s => Array.from({length:9}, (_,i) => s+(i+1)));
rows.push(["z1","z2","z3","z4","z7","z6","z5"]);
const example = { hand:"m2 m3 m4 m4 m5 m6 p2 p3 p4 s2 s2 s6 s7".split(" "), win:"", indicator:"", ura:"" };
const empty = { hand:[] as string[], win:"", indicator:"", ura:"" };
const modes = { hand:"暗牌", win:"和牌张", indicator:"表宝指示牌", ura:"里宝指示牌" };
type Mode = keyof typeof modes;

function nameOf(t:string) {
  return t[0]==="z" ? honors[+t[1]-1] : t[1]+"万筒条"[suits.indexOf(t[0])];
}

function Tile({tile,label,disabled,onClick}:{
  tile:string; label:string; disabled?:boolean; onClick:()=>void;
}) {
  // The scoring engine uses z1..z7 for east, south, west, north, white, green, red.
  const file = tile[0]==="z" ? "ESWNPFC"[+tile[1]-1] : tile[1]+tile[0];
  const title=label+nameOf(tile);
  return <button type="button" className="mjTile" aria-label={title} title={title} disabled={disabled} onClick={onClick}>
    <Image src={withSiteBasePath("/images/mingfan/tiles/"+file+".svg")} alt="" width={80} height={110} unoptimized loading="eager" draggable={false}/>
  </button>;
}

export default function Mingfan(){
  const [history,save]=useState([example]);
  const [mode,select]=useState<Mode>("win");
  const [seat,changeSeat]=useState(1);
  const [wind,changeWind]=useState(0);
  const [ron,setRon]=useState(false);
  const [riichi,declare]=useState(false);
  const state=history[history.length-1];
  const {hand,win,indicator,ura}=state;
  const full=hand.length===13 && !!win;
  const base=new Shoupai(hand);
  const waits=hand.length===13 && !win && Util.xiangting(base)===0 ? Util.tingpai(base) : [];
  const score=full ? Util.hule(ron?base:base.zimo(win),ron?win+"+":null,Util.hule_param({
    menfeng:seat,zhuangfeng:wind,lizhi:riichi?1:0,baopai:indicator?[indicator]:[],
    fubaopai:riichi && indicator && ura?[ura]:[]
  })) : null;
  const visible=hand.map((t,i)=>({t,i})).sort((a,b)=>a.t.localeCompare(b.t));
  const nextMode:Mode=hand.length===13?"win":"hand";
  const active=mode==="ura" && (!riichi || !indicator) ? nextMode : mode;
  function edit(next:typeof state){
    save([...history.slice(-49),next]);
    select(next.hand.length===13?"win":"hand");
  }
  function count(t:string,exclude:Mode){
    return hand.filter(x=>x===t).length+Number(exclude!=="win" && win===t)
      +Number(exclude!=="indicator" && indicator===t)
      +Number(exclude!=="ura" && ura===t);
  }
  function choose(tile:string,target=active){
    if(target==="hand") edit({...state,hand:[...hand,tile]});
    else edit({...state,[target]:tile});
  }
  function reset(){
    save([example]); select("win"); setRon(false); declare(false); changeSeat(1); changeWind(0);
  }
  return <section className="fanLab">
    <header><h1>明番 · 日麻</h1><Link prefetch={false} href="/work/mingfan-mahjong/">项目介绍</Link></header>
    <div className="options">
      {[wind,seat].map((v,i)=><label key={i}>{i?"自风":"场风"}
        <select value={v} onChange={e=>(i?changeSeat:changeWind)(+e.target.value)}>{Array.from("东南西北").map((w,n)=><option key={w} value={n}>{w}</option>)}</select>
      </label>)}
      <label><input type="checkbox" checked={riichi} onChange={e=>{
        declare(e.target.checked);
        if(!e.target.checked && ura) edit({...state,ura:""});
      }}/>立直</label>
      <div>{["自摸","荣和"].map((label,i)=><button key={i} aria-pressed={ron===!!i} onClick={()=>setRon(!!i)}>{label}</button>)}</div>
    </div>
    <div className="rack">
      <div className="dealInfo"><strong>暗牌 {hand.length} / 13</strong>
        <button onClick={reset}>示例牌</button>
        <button disabled={history.length===1} aria-label="撤销" title="撤销" onClick={()=>{
          const previous=history.at(-2)!;
          save([...history.slice(0,-2),riichi?previous:{...previous,ura:""}]);
          select(previous.hand.length===13?"win":"hand");
        }}><ArrowCounterClockwise size={20}/></button>
        <button aria-label="清空" title="清空" onClick={()=>edit(empty)}><Trash size={20}/></button>
      </div>
      <div className="chosen">
        {visible.map(({t,i})=><Tile key={i} tile={t} label="移除" onClick={()=>edit({...state,hand:hand.filter((_,n)=>n!==i)})}/>)}
        {hand.length<13 && <button className="addTile" aria-label="录入暗牌" aria-pressed={active==="hand"} onClick={()=>select("hand")}><Plus/></button>}
      </div>
      <div className="specials">
        {(["win","indicator","ura"] as const).map(k=>{
          if(k==="ura" && (!riichi || !indicator)) return null;
          return <div key={k}><span>{modes[k]}</span>
            {state[k]?<Tile tile={state[k]} label={"移除"+modes[k]} onClick={()=>edit({...state,[k]:"",...(k==="indicator"?{ura:""}:{})})}/>:
             <button className="addTile" aria-label={"录入"+modes[k]} aria-pressed={active===k} onClick={()=>select(k)}><Plus/></button>}
          </div>;
        })}
      </div>
    </div>
    <div className="entryModes">
      {(Object.keys(modes) as Mode[]).map(k=><button key={k} aria-pressed={active===k}
        disabled={(k==="hand" && hand.length===13) || (k==="ura" && (!riichi||!indicator))}
        onClick={()=>select(k)}>{modes[k]}</button>)}
    </div>
    <div className="tileTray">
      {rows.map((row,i)=><div className="tiles" key={i}>{row.map(t=>
        <Tile key={t} tile={t} label={modes[active]+" · "} onClick={()=>choose(t)}
          disabled={count(t,active)>=4 || (active!=="hand" && state[active]===t)}/>
      )}</div>)}
    </div>
    <div className="scoring" aria-live="polite">
      {full?score?.hupai?<div className="points">
        <strong>{score.damanguan?score.damanguan+" 倍役满":score.fanshu+" 番 "+score.fu+" 符"} · {score.defen} 点</strong>
        <span>{score.hupai.map(y=>y.name.replace("裏ドラ","里宝牌").replace("ドラ","宝牌")+" "+y.fanshu).join(" / ")}</span>
        <span>{ron?"放铳者支付 "+score.defen:score.fenpei.map((v,i)=>v<0?honors[i]+"家付 "+(-v):"").filter(Boolean).join(" · ")}</span>
      </div>:score?"无役，不能和牌":"未组成和牌牌型":
      waits.length?<><strong>待牌</strong>{waits.map(t=><Tile key={t} tile={t} label="待牌 · " disabled={count(t,"win")>=4} onClick={()=>choose(t,"win")}/>)}</>:
      hand.length===13?"尚未听牌":"还差 "+(13-hand.length+Number(!win))+" 张"}
    </div>
    <p>门清试算 · 零本场、无供托，不计赤牌及特殊和牌情境。立直并选定表宝指示牌后可录入里宝指示牌。</p>
  </section>;
}
