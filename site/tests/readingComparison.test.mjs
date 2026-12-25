import test from "node:test";
import assert from "node:assert/strict";
import { pair, agentPrompt } from "../src/lib/readingComparison.ts";

const sites = [["Substack", "Spectral", 19, 30.4], ["X", "Chirp", 17, 24], ["LinkedIn", "System", 14, 20]];
for(const [site, face, size, line] of sites){
  test(site+" starts with its reference typography and carries each winning choice forward",()=>{
    const original = pair(site,[]).left;
    assert.equal(original.face,face);
    assert.equal(original.size,size);
    assert.equal(Number((size*original.leading).toFixed(1)),line);
    const choices=[];
    for(const key of ["face","size","leading","counts","above","replies"]){
      const {left,right,round}=pair(site,choices);
      assert.equal(round.key,key);
      assert.deepEqual(Object.keys(left).filter(k=>left[k]!==right[k]),[key]);
      assert.deepEqual(pair(site,[...choices,"Same"]).current,left);
      assert.deepEqual(pair(site,[...choices,"Skip"]).current,left);
      assert.deepEqual(pair(site,[...choices,"A"]).current,left);
      choices.push("B");
      assert.deepEqual(pair(site,choices).current,right);
    }
    const final=pair(site,choices);
    assert.equal(final.round,undefined);
    assert.deepEqual(final.left,original);
    assert.deepEqual(final.right,final.current);
    assert.deepEqual(pair(site,[]).current,original);
  });
}
test("the midpoint interpolates line height, and the agent prompt excludes skipped and indifferent votes",()=>{
  const votes=["Same","B","Halfway","B","Skip","A"];
  const {left,right}=pair("X",votes.slice(0,2));
  assert.equal(pair("X",votes).current.leading,(left.leading+right.leading)/2);
  const prompt=agentPrompt("X",votes);
  assert.match(prompt,/19 px/);
  assert.match(prompt,/Hide engagement counts/);
  assert.match(prompt,/reply preview/);
  assert.doesNotMatch(prompt,/typeface|action bar|Substack|LinkedIn/);
});
test("the exported brief keeps changes visual and preserves the site's controls",()=>{
  for(const [site] of sites){
    for(const pick of ["A","B"]){
      const choices=["Skip","Skip","Skip","B","B",pick];
      const brief=agentPrompt(site,choices);
      assert.match(brief,/local CSS/);
      assert.match(brief,/existing behavior, controls/);
      assert.match(brief,pair(site,choices).current.replies ? /existing reply preview/ : /already has a way to open replies/);
    }
  }
});

test("the Substack typeface choice includes the title and body through the final comparison and export",()=>{
  const picks=["B", "A", "Halfway", "B", "Same", "B"];
  const {left, right}=pair("Substack",picks);
  assert.equal(left.face,"Spectral");
  assert.equal(right.face,"Rill");
  const prompt=agentPrompt("Substack",picks);
  assert.match(prompt,/Rill Optical.*title .*500, "opsz" 27.*body .*400, "opsz" 12/);
  assert.match(agentPrompt("Substack",["A"]),/Keep the existing article title and body typefaces/);
  for(const answer of ["Skip","Same"]){
    assert.doesNotMatch(agentPrompt("Substack",[answer,"B"]),/title|Rill Optical/);
  }
  for(const site of ["X","LinkedIn"]){
    assert.doesNotMatch(agentPrompt(site,picks),/title/);
  }
});
