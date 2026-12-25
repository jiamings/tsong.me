// node --experimental-strip-types --test tests/typeStudy.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { exportStudy, firstPass, keys, nextPair, results, settings, parseStudy, previewCSS, styleText, baseline, inTopic } from "../src/lib/typeStudy.ts";

const weight = keys.indexOf("weight");
const first = nextPair([], () => 0, "type", "weight");
const vote = choice => ({ ...first, choice });

test("a single win solves the penalized Bradley–Terry equation regardless of side", () => {
  const a = results([vote("a")]).rankings[weight];
  const b = results([{...nextPair([], () => 1, "type", "weight"), choice:"b"}]).rankings[weight];
  assert.deepEqual(a, b);
  assert.equal(a.leader.value, "380");
  const [x,y,z] = a.options.map(o => o.score);
  assert.ok(Math.abs(x - 1 / (1 + Math.exp(x-y))) < 1e-7);
  assert.equal(x, -y);
  assert.equal(z, 0);
});

test("tie and skip contribute different evidence, neither creates an instruction", () => {
  const skipped = exportStudy([vote("skip")]);
  const tied = exportStudy([vote("tie")]);
  assert.equal(skipped.rankings[weight].count, 0);
  assert.equal(tied.rankings[weight].count, 1);
  assert.equal(tied.rankings[weight].options[0].ties, 1);
  assert.equal(skipped.prompt, null);
  assert.equal(tied.prompt, null);
  assert.equal(exportStudy([vote("a"), vote("b")]).prompt, null);
  const mixed = exportStudy([vote("a"), vote("tie")]);
  assert.ok(mixed.rankings[weight].leader.score < results([vote("a")]).rankings[weight].leader.score);
  assert.match(mixed.prompt, /380/);
  assert.doesNotMatch(mixed.prompt, /Inter|16px|1\.575/);
});

test("first pass covers every setting, later passes adapt and explore every option", () => {
  const rows = [];
  const passes = Math.max(...keys.map(key=>settings[key].values.length-1));
  for (let i = 0; i < firstPass*passes; i++) {
    const pair = nextPair(rows, () => 0);
    assert.notEqual(pair.a, pair.b);
    assert.equal(pair.key, keys[i % keys.length]);
    if (i>=keys.length && Math.floor(i/keys.length)<settings[pair.key].values.length-1)
      assert.equal(pair.a,rows[i-keys.length].b);
    rows.push({ ...pair, choice: Math.floor(i/keys.length)<settings[pair.key].values.length-1?"b":"a" });
  }
  const report = exportStudy(rows);
  for (const ranking of report.rankings) {
    assert.ok(ranking.options.every(o => o.seen));
    assert.equal(ranking.leader.value, settings[ranking.key].values.at(-1));
    assert.ok(report.prompt.includes(ranking.leader.value));
  }
  assert.deepEqual(report.votes, rows);
  assert.equal(report.decided, firstPass*passes);
});

test("focused rounds use real variants in both themes and skip the new passage",()=>{
  assert.equal(keys.length,28);
  assert.equal(inTopic("math").length,3);
  assert.deepEqual(inTopic("colors"),["paper","accent","ink"]);
  for(const k of keys){
    const {topic,options}=settings[k];
    const pair=nextPair([],()=>1,topic,k);
    assert.equal(pair.key,k);
    assert.ok(pair.sample<3);
    assert.ok(inTopic(topic).includes(nextPair([],()=>1,topic).key));
    for(const theme of ["light","dark"]){
      const variants=options.map((_,i)=>styleText({...baseline,[k]:i},theme));
      assert.equal(new Set(variants).size,variants.length,k);
      assert.ok(variants.every(s=>!s.includes("undefined")));
    }
  }
});
test("a scoped style can be reproduced from the backup, invalid options are rejected",()=>{
  const pair=nextPair([],()=>0,"colors");
  const vote={...pair,choice:"b",theme:"dark",width:370};
  const result=exportStudy([vote]);
  assert.match(result.prompt,/Warm.*#f9f2e6.*#211c19/);
  const css=previewCSS(result.style);
  assert.match(css,/\.reading-page/);
  assert.match(css,/#f9f2e6/);
  assert.match(css,/#211c19/);
  assert.doesNotMatch(result.prompt,/Syntax colors|JetBrains/);
  const imported=parseStudy(JSON.stringify(result));
  assert.deepEqual(imported,[vote]);
  assert.deepEqual(exportStudy(imported),result);
  for(const bad of [{choice:"yes"},{a:vote.b},{sample:3},{a:-1},{theme:"blue"},{base:{}},{key:"__proto__"}]){
    assert.throws(()=>parseStudy(JSON.stringify({...result,votes:[{...vote,...bad}]})));
  }
});
