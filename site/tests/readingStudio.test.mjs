import test from "node:test";
import assert from "node:assert/strict";
import {existsSync, readFileSync} from "node:fs";
import {axes, keys, base, order} from "../src/lib/studio/settings.js";
import {fit, pair} from "../src/lib/studio/model.js";
import {fontRules, fontUrl, licenses} from "../src/lib/studio/fonts.js";
import fonts from "../src/lib/studio/fonts.json" with {type:"json"};

test("Reading Studio starts with the article's profile and empty rankings", ()=>{
  assert.equal(keys.length, 53);
  assert.deepEqual(new Set(order), new Set(keys));
  assert.deepEqual([base.h1,base.h2,base.h3,base.bodyOpsz], [27,23.25,12,12]);
  assert.deepEqual([base.titleSize,base.h2Size,base.h3Size,base.bodySize],[36,24.8,20,16]);
  for (const key of keys) {
    assert.deepEqual(fit(key, []), {winner:null, value:base[key], total:0, ranking:[]});
    const a=pair(key,[],0), b=pair(key,[],1);
    assert.notEqual(a.A,a.B);
    assert.equal(a.A,b.B);
    assert.equal(a.B,b.A);
    assert.equal(fit(key,[{...a,choice:"A"}]).winner,a.A);
    assert.equal(fit(key,[{...a,choice:"B"}]).winner,a.B);
    assert.equal(fit(key,[{...a,choice:"Same"}]).winner,null);
    assert.equal(fit(key,[{...a,choice:"Skip"}]).total,0);
    assert.equal(fit(key,[{...a,choice:"A"},{...a,choice:"B"}]).winner,null);
    if(axes[key].required) assert.ok(axes[key].sample.includes(axes[key].required));
    for(const name of axes[key].files || []) assert.ok(fonts[name],name);
  }
});
test("All studio fonts and notices are served by this site", ()=>{
  for (const path of [...Object.keys(fonts).map(fontUrl),...Object.values(licenses)]) {
    assert.ok(existsSync(new URL("../public"+path,import.meta.url)),path);
  }
  assert.doesNotMatch(fontRules(), /base64|https?:|TT Norms/i);
  const html = readFileSync(new URL("../src/pages/reading-studio.astro",import.meta.url),"utf8");
  assert.match(html,/href="\/blog\/learning-my-taste\/"/);
  assert.doesNotMatch(html,/optical-votes|family-votes|exportedAt|\/Users\//);
});
