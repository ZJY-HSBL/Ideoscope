import test from "node:test";
import assert from "node:assert/strict";
import {ideologyProfiles} from "../data.js";
import {contrastProfiles,modelEvidence} from "../engine.js";
test("all model pairs retain audited structural counts",()=>{
 let pairs=0,near=0,opposed=0,identical=0;
 for(let i=0;i<ideologyProfiles.length;i++)for(let j=i+1;j<ideologyProfiles.length;j++){
  const c=contrastProfiles([],ideologyProfiles[i],ideologyProfiles[j]);pairs++;near+=Number(c.near);opposed+=Number(c.counts.opposed>0);identical+=Number(c.counts.shared===8);assert.equal(c.observedOpposed,0);
 }
 assert.deepEqual({pairs,near,opposed,identical},{pairs:276,near:14,opposed:89,identical:0});
});
test("contrast distinguishes missing answers and unspecified anchors",()=>{
 const a={id:"a",anchors:[{axis:"x",direction:1},{axis:"y",direction:-1}],core:["x"]},b={id:"b",anchors:[{axis:"x",direction:-1},{axis:"z",direction:1}]};
 const c=contrastProfiles([{id:"x",score:0},{id:"y",score:-50}],a,b);
 assert.deepEqual(c.counts,{shared:0,opposed:1,"first-only":1,"second-only":1});assert.equal(c.observedOpposed,1);assert.equal(c.rows[0].firstCore,true);assert.equal(c.rows[1].second,null);assert.equal(c.rows[2].score,null);
});
test("diagnostics preserve core gate and evidence distinctions",()=>{
 const p=ideologyProfiles[0],scores=p.anchors.map(a=>({id:a.axis,score:100*a.direction}));assert.ok(modelEvidence(scores,p).passes);
 const s=scores.map((d,i)=>({...d,score:i===0?0:i===1?null:i===2?-d.score:d.score}));const e=modelEvidence(s,p);assert.deepEqual(e.counts,{aligned:5,opposed:1,neutral:1,missing:1});assert.equal(e.corePassed,false);assert.equal(e.passes,false);
});
