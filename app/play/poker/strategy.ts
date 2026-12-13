import { evaluateCardCodes as evaluate, handRank } from "phe";
import type { Action, Card } from "poker-ts/dist/facade/poker";
import { params as defaults, preflop } from "./model.json";

export const ranks = "23456789TJQKA";
export const rankNames = ["高牌","一对","两对","三条","顺子","同花","葫芦","四条","同花顺"];
const suits = ["spades","hearts","diamonds","clubs"];
export const code = (c:Card) => ranks.indexOf(c.rank)*4+suits.indexOf(c.suit);
export function describe(cards:Card[]) {
  if(cards.length<5) return "";
  const value=evaluate(cards.map(code));
  return value===1?"皇家同花顺":rankNames[8-handRank(value)];
}

export type Move = {
  actor:number; action:Action; amount:number; ratio:number; boardSize:number; pot:number; stacks:number[];
  reason?:string; equity?:number; odds?:number; samples?:number;
};
export type Level="advanced"|"basic";
export const emptyStats={hands:0, entered:0, raised:0, aggressive:0, calls:0, faced:0, folded:0};
export type Stats=typeof emptyStats;
export function observe(previous:Stats, moves:Move[]) {
  const stats={...previous,hands:previous.hands+1};
  const pre=moves.filter(m=>!m.boardSize);
  const aggressive=(m:Move)=>m.action==="raise"||m.action==="bet";
  if(pre.some(m=>!m.actor && (aggressive(m)||m.action==="call"))) stats.entered++;
  if(pre.some(m=>!m.actor && aggressive(m))) stats.raised++;
  const post=moves.filter(m=>m.boardSize && !m.actor);
  stats.aggressive+=post.filter(aggressive).length;
  stats.calls+=post.filter(m=>m.action==="call").length;
  const flop=moves.filter(m=>m.boardSize===3);
  const bet=flop.findIndex(aggressive);
  if(pre.filter(aggressive).at(-1)?.actor===1 && bet>=0 && flop[bet].actor===1 && flop[bet+1]){
    stats.faced++;
    if(flop[bet+1].action==="fold") stats.folded++;
  }
  return stats;
}

export function profile(s:Stats) {
  const p={...defaults};
  let adjust=1;
  if(s.hands>=20){
    const vpip=(s.entered+2)/(s.hands+4);
    if((s.folded+2)/(s.faced+4)>.6) p.bluff_execute_freq*=1.3;
    if(vpip>.7){
      adjust=1.4;
      p.bluff_execute_freq*=.4;
      p.value_2x_threshold-=.05;
      p.value_3x_threshold-=.05;
    } else if(vpip<.2){
      adjust=.75;
      p.bluff_execute_freq*=1.2;
    }
    if(s.aggressive/Math.max(1,s.calls)>2.5) p.slowplay_freq*=1.5;
  }
  return {p,adjust};
}

function strength(a:number,b:number,board:number[]) {
  if(!board.length){
    const hi=Math.max(a,b)>>2, lo=Math.min(a,b)>>2;
    const key=ranks[hi]+ranks[lo]+(hi===lo?"":a%4===b%4?"s":"o");
    return preflop[key as keyof typeof preflop];
  }
  const value=evaluate([...board,a,b]);
  // Preserve the Python category scale; break ties by the evaluator's ordinal.
  return (8-handRank(value))/8+.08*(1-value/7463);
}

type Spot={
  hand:Card[]; board:Card[]; moves:Move[]; stats:Stats; button:boolean;
  pot:number; cost:number; current:number; highest:number; effective:number;
  range?:{min:number;max:number}; level:Level;
};

// Weights use the public board at each action, never a later turn or river.
export function estimate(spot:Spot, random=Math.random) {
  const {p,adjust}=profile(spot.stats);
  const hand=spot.hand.map(code), board=spot.board.map(code);
  const known=new Set([...hand,...board]);
  const deck=Array.from({length:52},(_,i)=>i).filter(i=>!known.has(i));
  const history=spot.level==="basic"?[]:spot.moves.filter(m=>!m.actor);
  const combos:{a:number;b:number;weight:number;end:number;score:number}[]=[];
  let total=0;
  for(let i=0;i<deck.length;i++) for(let j=0;j<i;j++){
    const a=deck[i], b=deck[j];
    let weight=1;
    const scores:number[]=[];
    for(const m of history){
      const n=m.boardSize;
      const score=scores[n]??=strength(a,b,board.slice(0,n));
      if(m.action==="bet"||m.action==="raise"){
        const ratio=Math.min(3,m.ratio);
        // A hard cutoff can discard *all* value hands on a dry board.
        // Tilt relative weights smoothly as the bet grows instead.
        const center=n ? .15 : .48;
        const spread=n ? .15 : .17;
        const relative=Math.max(-1.5,Math.min(1.5,(score-center)/spread));
        weight*=Math.exp((.45+ratio*1.55)*(relative-1.5));
      } else if(m.action==="call" && score<(n ? .13 : .45)) weight*=n ? .25 : .20;
      else if(m.action==="check" && n && score>=.18) weight*=.7;
    }
    if(weight<1) weight=Math.min(1,weight*adjust);
    total+=weight;
    combos.push({a,b,weight,end:total,score:scores[board.length]??strength(a,b,board)});
  }
  const compare=(a:number,b:number,run:number[])=>{
    const diff=evaluate([...hand,...run])-evaluate([a,b,...run]);
    return diff<0?1:diff===0?.5:0;
  };
  function sample(){
    let l=0,r=combos.length-1;
    const draw=random()*total;
    while(l<r){
      const mid=(l+r)>>1;
      if(combos[mid].end<draw) l=mid+1;
      else r=mid;
    }
    const {a,b}=combos[l];
    const run=[...board];
    while(run.length<5){
      const c=deck[Math.floor(random()*deck.length)];
      if(c!==a && c!==b && !run.includes(c)) run.push(c);
    }
    return compare(a,b,run);
  }
  const odds=spot.cost/(spot.pot+spot.cost);
  let equity=0, samples=0;
  if(board.length===5){
    for(const c of combos) equity+=compare(c.a,c.b,board)*c.weight/total;
    samples=combos.length;
  } else {
    const batch=spot.level==="basic"?240:600;
    for(let i=0;i<batch;i++) equity+=sample();
    samples=batch;
    if(spot.level==="advanced" && [odds,p.value_2x_threshold,p.value_3x_threshold].some(t=>Math.abs(equity/batch-t)<.08)){
      for(let i=0;i<batch;i++) equity+=sample();
      samples+=batch;
    }
    equity/=samples;
  }
  function foldRate(bet:number){
    const cutoff=Math.min(.55,p.opp_calling_threshold*(1+.6*bet/(spot.pot+spot.cost)));
    return combos.reduce((s,c)=>s+(c.score<cutoff?c.weight:0),0)/total;
  }
  return {equity,odds,samples,foldRate,p};
}

export function decide(spot:Spot, random=Math.random){
  const {equity,odds,samples,p,foldRate}=estimate(spot,random);
  const {pot,cost,highest,current,effective,range,button,board}=spot;
  const passive:Action=cost?"call":"check";
  const move=(action:Action,reason:string,size?:number)=>({action,reason,size,equity,odds,samples});
  const increase=(size:number,reason:string)=>move(highest?"raise":"bet",reason,size);
  const clamp=(target:number)=>Math.min(range!.max,Math.max(range!.min,Math.round(target)));
  if(spot.level==="basic"){
    if(range && equity>.59 && random()<equity && range.min<=Math.max(30,pot*2))
      return increase(clamp(.7*pot),"基础策略按随机手牌估算后下注");
    return move(equity+.04>=odds?passive:"fold","基础策略比较胜率与跟注门槛");
  }
  const pre=!board.length;
  const target=(large:boolean)=>clamp(pre
    ? highest===10?(large?35:25):highest*(large?3:2.2)
    : highest+(pot+cost)*(large?1:.66));
  if(range){
    const jam=effective<=80?equity>=p.short_stack_jam_threshold && random()<p.allin_value_freq
      :effective<=150?equity>=p.medium_stack_jam_threshold
      :effective<=250 && effective/pot<=p.spr_commit_threshold && equity>=p.value_3x_threshold;
    if(jam) return increase(clamp(effective),"有效筹码较浅，强牌直接施压");
    if(equity>=p.value_3x_threshold && random()<p.slowplay_freq)
      return move(passive,"强牌慢打，保留对手继续下注的机会");
    if(equity>=p.value_2x_threshold && equity>odds+.05){
      const large=equity>=p.value_3x_threshold?random()>=p.sizing_mix_freq:random()<p.sizing_mix_freq*.5;
      return increase(target(large),"对当前手牌范围占优，主动争取价值");
    }
    if(pre && button && highest===10 && equity<.43 && random()<p.bluff_base_freq*p.in_position_aggression)
      return increase(target(false),"利用庄位偶尔用弱牌开局加注");
    if(!pre && equity<.5 && (!cost || (button && board.length<5 && cost<=50 && equity<odds))){
      const choices=[target(false),target(true)].map(size=>{
        const chips=size-current;
        const fold=foldRate(chips);
        return {size,ev:fold*pot-(1-fold)*chips};
      });
      const best=choices[0].ev>choices[1].ev?choices[0]:choices[1];
      if(best.ev>p.min_bluff_ev_bb*10 && random()<p.bluff_execute_freq)
        return increase(best.size,"估计对手可能弃牌，尝试诈唬");
    }
  }
  if(!cost) return move("check","无需补筹码，选择过牌");
  if(pre && equity<(button?p.sb_open_threshold-.03:p.bb_defend_threshold))
    return move("fold","牌力低于当前位置的入池门槛");
  if(equity>=odds) return move("call","估算胜率足以覆盖跟注成本");
  if(cost<=30 && equity*(pot+cost)-cost>=10*p.call_ev_threshold)
    return move("call","跟注成本低，接受小幅负期望");
  return move("fold","对手的下注让跟注代价过高");
}
