import test from "node:test";
import assert from "node:assert/strict";
import {dimensions,translate} from "../data.js";
import {screenBilingual} from "../scripts/audit-bilingual.mjs";
test("all source items retain balanced bilingual structural coverage",()=>{
 const r=screenBilingual(dimensions,translate);
 assert.equal(r.questions,480);assert.equal(r.axes.length,48);
 for(const field of ["missing","duplicates","duplicateIds","unbalancedAxes"])assert.deepEqual(r[field],[]);
 assert.ok(r.axes.every(a=>a.left===5&&a.right===5&&a.validEnglish===10));
 assert.ok(r.wordingCandidates.some(q=>q.id==="d25-6"));
});
test("lexical screening flags possible missing negation and normalized duplicates without modifying items",()=>{
 const bank=[{id:"sample",items:[{id:"a",text:"不得直接执行。",direction:-1},{id:"b",text:"必须独立执行。",direction:1}]}];
 const before=JSON.stringify(bank);
 const r=screenBilingual(bank,z=>z==="不得直接执行。"?"Execution is allowed.":"Execution is allowed!");
 assert.deepEqual(r.duplicates,[["a","b"]]);
 assert.ok(r.markerCandidates.find(q=>q.id==="a").flags.includes("negation"));
 assert.ok(r.markerCandidates.find(q=>q.id==="b").flags.includes("obligation"));
 assert.equal(JSON.stringify(bank),before);
});
test("editorial corrections preserve original IDs and direction",()=>{
 const items=new Map(dimensions.flatMap(a=>a.items).map(q=>[q.id,q]));
 for(const [id,direction,wording] of [["d12-1",-1,"Governments should establish binding production plans for key industries."],["d12-9",-1,"To secure basic food supplies, public institutions may centrally arrange some production and distribution tasks."],["d14-5",-1,"Higher-value real estate not occupied by its owner may be subject to higher property taxes."],["d25-6",1,"Good long-term governance outcomes can be more convincing than merely formal authorization procedures."]]){
  const q=items.get(id);assert.equal(q.direction,direction);assert.equal(translate(q.text,"en"),wording);
 }
});
