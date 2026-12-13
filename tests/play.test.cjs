const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");
const path = require("node:path");

test("the exported Copilot has its own local scripts and styles", () => {
  const dir = "out/play/copilot";
  const html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
  const assets = [...html.matchAll(/(?:src|href)="(\.\/assets\/[^"]+)"/g)];
  assert.ok(assets.length >= 2);
  for (const [, file] of assets) assert.ok(fs.existsSync(path.join(dir, file)));
});
const { Shoupai, Util } = require("@kobalab/majiang-core");

test("Mingfan exports all 34 original tiles and renders the full picker", () => {
  const html = fs.readFileSync("out/play/mingfan/index.html", "utf8");
  const suited = ["s","p","m"].flatMap(s => Array.from({length:9}, (_,i) => (i+1)+s));
  for (const tile of [...suited, ..."ESWNCFP"]) {
    const src = "/images/mingfan/tiles/" + tile + ".svg";
    assert.ok(fs.existsSync("out"+src), src);
    assert.ok(html.includes('src="'+src+'"'), src);
  }
});

// The Pages runner uses Node 20, which cannot import the TypeScript module directly.
const pokerRequire = require("node:module").createRequire(path.resolve("app/play/poker/game.ts"));
function load(name) {
  const source = fs.readFileSync("app/play/poker/" + name + ".ts", "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
  });
  const mod = {};
  new Function("require", "exports", compiled.outputText)(id => id === "./strategy" ? strategy : pokerRequire(id), mod);
  return mod;
}
const strategy = load("strategy");
const game = load("game");

test("river decisions respond to the opponent's sizing, not hidden cards", () => {
  const card = c => ({rank:c[0],suit:{c:"clubs",h:"hearts",d:"diamonds",s:"spades"}[c[1]]});
  const spot = {
    level:"advanced", hand:["As","7c"].map(card), board:["Ah","Ks","4c","6d","9d"].map(card),
    button:false, stats:strategy.emptyStats, pot:150, cost:50, effective:500, highest:50, current:0
  };
  const bet = ratio => [{actor:0,action:"bet",boardSize:5,ratio}];
  const small = strategy.decide({...spot,moves:bet(.5)});
  const large = strategy.decide({...spot,moves:bet(2),cost:200,highest:200,pot:300});
  assert.equal(small.samples,990);
  assert.ok(large.equity < small.equity);
  assert.equal(small.action,"call");
  assert.equal(large.action,"fold");
});

test("a consistent loose player changes the advanced policy after 20 completed hands", () => {
  const stats = {...strategy.emptyStats, hands:19, entered:19};
  const next = strategy.observe(stats,[{actor:0,boardSize:0,action:"raise"}]);
  assert.equal(strategy.profile(stats).adjust,1);
  assert.ok(strategy.profile(next).adjust>1);
  assert.ok(strategy.profile(next).p.bluff_execute_freq < strategy.profile(stats).p.bluff_execute_freq);
});

test("short-stack all-ins return unmatched chips; replay stores pre-action stacks", () => {
  const g = game.deal("advanced",1,strategy.emptyStats,[1800,200]);
  const raised = g.act("raise",1800);
  assert.deepEqual(raised.moves[0].stacks,[1795,190]);
  const end = raised.act("call");
  assert.equal(end.pot,400);
  assert.ok(end.seats[0].stack>=1600);
  assert.equal(end.seats[0].stack+end.seats[1].stack,2000);
});

test("exact blind stack cannot raise even when the engine returns a zero range", () => {
  const g = game.deal("advanced",2,strategy.emptyStats,[1990,10]);
  assert.equal(g.legal.chipRange,undefined);
  assert.ok(g.bot().result);
});

test("all-in showdown preserves virtual chips and permits a new hand", () => {
  const hand = game.deal();
  const raised = hand.act("raise", hand.legal.chipRange.max);
  assert.ok(!raised.legal.actions.includes("raise"));
  const result = raised.act("call");
  assert.ok(result.result);
  assert.equal(result.board.length, 5);
  assert.equal(result.seats[0].stack + result.seats[1].stack, 2000);
  assert.equal(result.next().pot, 15);
});

test("folding conceals cards and rotates the blinds", () => {
  const hand = game.deal().act("fold");
  assert.ok(hand.folded);
  assert.equal(hand.seats[0].stack, 995);
  assert.equal(hand.next().ai, true);
});

test("example hand has two waits and different self-draw and ron payments", () => {
  const hand = new Shoupai("m2 m3 m4 m4 m5 m6 p2 p3 p4 s2 s2 s6 s7".split(" "));
  assert.deepEqual(Util.tingpai(hand), ["s5", "s8"]);
  const param = Util.hule_param({ menfeng: 1, zhuangfeng: 0 });
  assert.equal(Util.hule(hand, "s8+", param).defen, 2000);
  assert.deepEqual(Util.hule(hand.zimo("s8"), null, param).fenpei, [-1300,2700,-700,-700]);
});
