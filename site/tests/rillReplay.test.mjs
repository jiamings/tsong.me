import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { tally, selections, exportBallot } from "../src/lib/rillVotes.ts";
import history from "../src/lib/rillHistory.json" with {type:"json"};

const {rounds,fonts}=history;
const picks=Object.fromEntries(rounds.map(r=>[r.id,r.pick]));
test("the full A/B/Same sequence preserves order and the two controls",()=>{
  const log=rounds.map(r=>r.pick[0]).join("");
  assert.equal(log,["BBBBASBAAASBSBA","SSBABA","AAAAABBBABABBAB","BAAA","AABSBSBA"].join(""));
  assert.deepEqual(rounds.filter(r=>r.sameFont).map(r=>r.id),[44,46]);
  assert.deepEqual(tally(rounds,picks),{answered:48,A:21,B:20,same:7,sameOnDifferent:5,
    identical:2,sameOnIdentical:2,matchedAuthor:46,compared:46});
  for(const [i,r] of rounds.entries()){
    assert.equal(r.id,i+1);
    assert.ok(fonts[r.a.font]&&fonts[r.b.font]);
    assert.equal(r.sameFont,r.a.font===r.b.font&&r.a.opsz===r.b.opsz);
    if (r.feature.includes(" · ")) {
      const pair=r.feature.split(" · ")[1];
      assert.ok(r.word.includes(pair));
      if(r.mode==="detail")assert.ok(r.text.includes(pair));
    }
  }
});
test("the named winners and split decisions match the post",()=>{
  const byStage=i=>rounds.filter(r=>r.stage===i);
  const chosen=r=>r.pick==="Same"?"Same":r[r.pick.toLowerCase()].label;
  assert.equal(byStage(1).filter(r=>chosen(r)==="Inter").length,1);
  assert.equal(byStage(1).filter(r=>chosen(r)==="Same").length,2);
  assert.ok(byStage(3).every(r=>chosen(r)==="Rill 02"));
  const family=byStage(2).map(chosen);
  assert.equal(family.filter(c=>c.startsWith("+")).length,9);
  assert.equal(family.filter(c=>c==="Separate").length,4);
  assert.equal(family.filter(c=>c==="Display, size 28").length,2);
  for(const pair of ["In","Im"]){
    const changes=byStage(4).filter(r=>!r.sameFont&&r.feature.endsWith(pair));
    assert.equal(changes.length,3);
    assert.ok(changes.every(r=>chosen(r)==="+0.675px"));
  }
});
test("reader votes stay independent, identical pairs and ties create no preference",()=>{
  const rows=selections({1:"Same",44:"B",46:"A",88:"B",4:"invalid"},rounds);
  assert.deepEqual(rows,{1:"Same",44:"B",46:"A"});
  assert.match(exportBallot(rounds,rows).prompt,/No preference between One storey and Two storeys/);
  assert.equal(exportBallot(rounds,{44:"B",46:"Same"}).prompt,null);
  assert.match(exportBallot(rounds,{6:"Same",11:"Same"}).prompt,/Footed and Swept \(2 picks\)/);
  assert.equal(exportBallot(rounds,rows).counts.sameOnIdentical,0);
  const single=exportBallot(rounds,{...rows,1:"A"});
  assert.match(single.prompt,/One storey/);
  assert.doesNotMatch(single.prompt,/Original|Two storeys/);
  assert.equal(picks[1],"B");
});
test("all replay assets are present and the final font matches the vote export",()=>{
  for(const [key,file] of Object.entries(fonts)){
    const raw=readFileSync(new URL("../public/assets/fonts/type-study/"+file,import.meta.url));
    assert.equal(raw.toString("ascii",0,4),"wOF2");
    if(key==="InIm64")assert.equal(createHash("sha256").update(raw).digest("hex"),
      "b5569a735f00344df824a9f36312cafba672340a4e382be77f3116d9fe84b381");
  }
});
