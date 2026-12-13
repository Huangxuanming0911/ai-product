import { Table } from "poker-ts";
import type { Action, Card } from "poker-ts/dist/facade/poker";
import Hand from "poker-ts/dist/lib/hand";
import PlayingCard from "poker-ts/dist/lib/card";

const ranks = "23456789TJQKA";
const suits = ["clubs","diamonds","hearts","spades"];
const ranking = ["高牌","一对","两对","三条","顺子","同花","葫芦","四条","同花顺","皇家同花顺"];
const streets = {preflop:"翻牌前",flop:"翻牌",turn:"转牌",river:"河牌"};
export const names = {fold:"弃牌",check:"过牌",call:"跟注",bet:"下注",raise:"加注"};
type Game = InstanceType<typeof Table>;

// The opponent samples unknown cards without receiving the player's hand.
function equity(known: Card[]) {
  const cards = known.map(c=>new PlayingCard(ranks.indexOf(c.rank),suits.indexOf(c.suit)));
  const deck = Array.from({length:52},(_,i)=>new PlayingCard(i%13,Math.floor(i/13)))
    .filter(c=>!cards.some(k=>k.rank===c.rank && k.suit===c.suit));
  let won = 0;
  const samples = 240;
  for(let i=0;i<samples;i++){
    for(let j=0;j<9-cards.length;j++){
      const k=j+Math.floor(Math.random()*(deck.length-j));
      [deck[j],deck[k]]=[deck[k],deck[j]];
    }
    const board = [...cards.slice(2), ...deck.slice(2,9-cards.length)];
    const diff = Hand.compare(Hand.of([...cards.slice(0,2),...board]), Hand.of([...deck.slice(0,2),...board]));
    won += diff<0 ? 1 : diff===0 ? 0.5 : 0;
  }
  return won/samples;
}

export function deal(previous?: Game, number=1) {
  const table = previous ?? new Table({smallBlind:5,bigBlind:10},2);
  if(!previous){
    table.sitDown(0,1000);
    table.sitDown(1,1000);
  }
  table.startHand((number-1)%2);
  const hands = table.holeCards().slice(0,2).map(h=>h!);
  const before = table.seats()[0]!.totalChips;
  const log:string[]=[];
  let folded=false;

  function act(action:Action, size?:number) {
    const actor=table.playerToAct();
    const street=streets[table.roundOfBetting()];
    table.actionTaken(action,size);
    folded = action==="fold";
    log.push(street+" · "+(actor?"AI ":"你 ")+names[action]+(size?"至 "+size:""));
    return advance();
  }

  function advance() {
    while(!table.isBettingRoundInProgress() && !table.areBettingRoundsCompleted()) table.endBettingRound();
    const board=table.communityCards();
    const done=table.areBettingRoundsCompleted();
    const pot=table.pots().reduce((a,b)=>a+b.size,0)+table.seats().reduce((a,b)=>a+(b?.betSize??0),0);
    let result="";
    if(done){
      table.showdown();
      // poker-ts removes a busted player from the table at showdown.
      const delta=(table.seats()[0]?.stack??0)-before;
      const win=table.winners()[0]?.[0];
      result=(delta===0?"平分底池":delta>0?"你赢了 +"+delta:"AI 获胜 "+delta)
        +(!folded && win?" · "+ranking[win[1].ranking]:"");
    }
    const seats=table.seats().map(s=>s??{stack:0,totalChips:0,betSize:0});
    const legal=done?{actions:[] as Action[],chipRange:undefined}:table.legalActions();
    const actor=done?0:table.playerToAct();
    if(!done && seats[1-actor].stack===0){
      legal.actions=legal.actions.filter(a=>a!=="raise" && a!=="bet");
      legal.chipRange=undefined;
    }
    const cost=Math.min(seats[actor].stack,Math.max(0,seats[1-actor].betSize-seats[actor].betSize));
    const next=()=>seats.some(s=>s.stack<10)?deal():deal(table,number+1);
    const bot=()=>{
      const chance=equity([...hands[1],...board]);
      const range=legal.chipRange;
      if(range && chance>0.59 && Math.random()<chance && range.min<=Math.max(30,pot*2)){
        return act(legal.actions.includes("raise")?"raise":"bet",Math.min(range.max,Math.max(range.min,Math.round(pot*0.7))));
      }
      if(legal.actions.includes("check")) return act("check");
      return act(chance+0.04>=cost/(pot+cost)?"call":"fold");
    };
    return {seats, board, pot, number, result, hands, log:[...log], folded, cost, legal, act, bot, next,
      ai:actor===1, street:done?"结算":streets[table.roundOfBetting()]};
  }
  return advance();
}
