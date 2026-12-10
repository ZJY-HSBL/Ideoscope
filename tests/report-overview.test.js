import test from "node:test";
import assert from "node:assert/strict";
import {reportOverview} from "../engine.js";
test("overview keeps missing, neutral and opposite scores independent",()=>{
 const results=[{id:"a",group:"A",name:"a",left:"l",right:"r",asked:2,answered:0,score:null},{id:"b",group:"A",name:"b",left:"l",right:"r",asked:2,answered:2,score:0},{id:"c",group:"B",name:"c",left:"l",right:"r",asked:2,answered:1,score:-100},{id:"d",group:"B",name:"d",left:"l",right:"r",asked:2,answered:2,score:100}];
 const r=reportOverview(results);assert.equal(r.asked,8);assert.equal(r.answered,5);assert.equal(r.available,3);assert.equal(r.total,4);assert.deepEqual(r.groups.map(g=>g.axes.map(a=>a.score)),[[null,0],[-100,100]]);assert.ok(r.groups.every(g=>!Object.hasOwn(g,"score")));
});
