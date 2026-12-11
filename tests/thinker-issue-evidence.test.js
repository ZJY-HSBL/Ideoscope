import test from "node:test";
import assert from "node:assert/strict";
import {people,dimensions,thinkerProfiles,limitedThinkerProfiles} from "../data.js";
import {thinkerIssueEvidence,compareThinkers} from "../engine.js";
test("all dossiers are indexed with explicit evidence tiers",()=>{
 const out=thinkerIssueEvidence([],people,thinkerProfiles,limitedThinkerProfiles);
 assert.equal(out.length,100);assert.deepEqual(Object.fromEntries(["ranked","limited","context"].map(t=>[t,out.filter(x=>x.tier===t).length])),{ranked:24,limited:8,context:68});
 const ids=new Set(dimensions.map(d=>d.id));for(const p of out){assert.ok(p.rows.length>=2);assert.ok(p.rows.every(r=>ids.has(r.axis)&&r.score===null&&r.status==="missing"));assert.ok(!Object.hasOwn(p,"agreement")&&!Object.hasOwn(p,"rank"));if(p.tier==="context")assert.ok(p.rows.every(r=>r.direction===null))}
 for(const p of limitedThinkerProfiles){assert.ok(p.anchors.length>=1&&p.anchors.length<=2);assert.ok(!thinkerProfiles.some(x=>x.id===p.id));assert.ok(p.source.url.startsWith("https://"));assert.equal(new Set(p.anchors.map(a=>a.axis)).size,p.anchors.length);assert.ok(p.anchors.every(a=>[-1,1].includes(a.direction)&&a.note&&ids.has(a.axis)))}
});
test("missing, neutral, opposed and contextual scores remain distinct",()=>{
 const p=limitedThinkerProfiles.find(x=>x.id==="keynes"),ref=people.filter(x=>x.id==="keynes");
 for(const [v,status] of [[-100,"aligned"],[100,"opposed"],[0,"neutral"],[null,"missing"]]){
  const x=thinkerIssueEvidence([{id:"d16",score:v},{id:"d12",score:100}],ref,[],[p])[0];
  assert.equal(x.rows.find(r=>r.axis==="d16").status,status);assert.equal(x.rows.find(r=>r.axis==="d12").status,"context");assert.equal(x.rows.find(r=>r.axis==="d12").direction,null);
 }
});
test("specialty scope and ranking are not expanded by limited references",()=>{
 const out=thinkerIssueEvidence([{id:"d16",score:-100}],people,thinkerProfiles,limitedThinkerProfiles);assert.equal(out.find(x=>x.id==="keynes").observed,1);
 assert.equal(compareThinkers(dimensions.map(d=>({...d,score:100})),limitedThinkerProfiles).status,"insufficient");
});
