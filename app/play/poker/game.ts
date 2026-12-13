import { Table } from "poker-ts";
import type { Action } from "poker-ts/dist/facade/poker";
import { evaluateCardCodes } from "phe";
import { code, decide, describe, emptyStats, observe, type Level, type Move } from "./strategy";

export const streets = ["翻牌前","","","翻牌","转牌","河牌"];
export const names = {fold:"弃牌",check:"过牌",call:"跟注",bet:"下注",raise:"加注"};
export const formatMove=(m:Move)=>names[m.action]+(m.amount?(m.action==="call"?" ":"至 ")+m.amount:"");

export function deal(level:Level="advanced", number=1, stats=emptyStats, starting=[1000,1000]){
  const table = new Table({smallBlind:5,bigBlind:10},2);
  const button=(number-1)%2;
  starting.forEach((stack,i)=>table.sitDown(i,stack));
  table.startHand(button);
  const hands=table.holeCards().slice(0,2).map(h=>h!);
  const moves:Move[]=[];

  function advance(){
    while(!table.areBettingRoundsCompleted()){
      if(!table.isBettingRoundInProgress()){
        table.endBettingRound();
        continue;
      }
      // A blind can already be all-in. Nobody can bet into an empty side pot.
      if(table.seats().some(s=>s?.stack===0) && table.legalActions().actions.includes("check")){
        table.actionTaken("check");
        continue;
      }
      break;
    }
    const board=table.communityCards();
    const done=table.areBettingRoundsCompleted();
    const folded=moves.at(-1)?.action==="fold";
    const seats=table.seats().map(s=>s!);
    const actor=done?0:table.playerToAct();
    const self=seats[actor], other=seats[1-actor];
    const cost=Math.min(self.stack,Math.max(0,other.betSize-self.betSize));
    const highest=Math.max(self.betSize,other.betSize);
    const effective=Math.min(self.totalChips,other.totalChips);
    let pot=table.pots().reduce((a,b)=>a+b.size,0)+seats[0].betSize+seats[1].betSize;
    let result="";
    if(done){
      // Heads-up has just one contested pot. Return unmatched chips and use
      // the same evaluator as the AI (including two trips and quads kickers).
      const stake=Math.min(...seats.map((s,i)=>starting[i]-s.stack));
      const values=folded?[]:hands.map(h=>evaluateCardCodes([...h,...board].map(code)));
      const winner=folded?1-moves.at(-1)!.actor:values[0]===values[1]?-1:values[0]<values[1]?0:1;
      const delta=winner<0?0:winner===0?stake:-stake;
      pot=stake*2;
      seats.forEach((s,i)=>{s.stack=s.totalChips=starting[i]+(i===0?delta:-delta);s.betSize=0});
      const outcome=delta===0?"平分底池":delta>0?"你赢了 +"+delta:"AI 获胜 · 你 −"+stake;
      result=outcome+" · "+(folded?(winner?"你弃牌":"AI 弃牌"):describe([...hands[Math.max(0,winner)],...board]));
    }
    const legal=done?{actions:[] as Action[],chipRange:undefined}:table.legalActions();
    if(!done && (other.stack===0 || !legal.actions.some(a=>a==="bet"||a==="raise"))){
      legal.actions=legal.actions.filter(a=>a!=="raise" && a!=="bet");
      legal.chipRange=undefined;
    }
    const record=[...moves];
    const updated=done?observe(stats,record):stats;
    const next=()=>seats.some(s=>s.stack<10)?deal(level,1,updated):deal(level,number+1,updated,seats.map(s=>s.stack));
    const act=(action:Action,size?:number,decision?:ReturnType<typeof decide>)=>{
      if(done || moves.length!==record.length) throw new Error("此操作已过期");
      const amount=size??(action==="call"?cost:0);
      table.actionTaken(action,size);
      moves.push({actor,action,amount,ratio:Math.max(0,(size??0)-highest)/(pot+cost),
        boardSize:board.length,pot,stacks:seats.map(s=>s.stack),equity:decision?.equity,odds:decision?.odds,
        reason:decision?.reason,samples:decision?.samples});
      return advance();
    };
    const bot=()=>{
      if(done || actor!==1) throw new Error("尚未轮到 AI");
      const decision=decide({hand:hands[1],board,moves:record,stats,button:button===1,
        level,pot:pot-Math.max(0,other.betSize-self.totalChips),cost,highest,
        current:self.betSize,effective,range:legal.chipRange});
      return act(decision.action,decision.size,decision);
    };
    return {level,stats:updated,button,highest,seats,board,pot,number,result,hands,
      moves:record,folded,cost,legal,act,bot,next,ai:actor===1,street:done?"结算":streets[board.length]};
  }
  return advance();
}
