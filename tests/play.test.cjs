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

// The Pages runner uses Node 20, which cannot import the TypeScript module directly.
const source = fs.readFileSync("app/play/poker/game.ts", "utf8");
const game = {};
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
});
new Function("require", "exports", compiled.outputText)(require, game);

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
