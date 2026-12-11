import test from "node:test";
import assert from "node:assert/strict";
import {dimensions,redundancyClusters} from "../data.js";
import {diverseSubset,buildQuiz,validSession,followupQuestions} from "../engine.js";
test("editorial overlap groups are nonoverlapping, same-axis and same-direction",()=>{
 const byId=new Map(dimensions.flatMap(d=>d.items.map(q=>[q.id,{...q,axis:d.id}]))),used=new Set();
 for(const c of redundancyClusters){assert.ok(c.ids.length>=2);const qs=c.ids.map(id=>byId.get(id));assert.ok(qs.every(q=>q&&q.axis===c.axis&&q.direction===qs[0].direction));for(const id of c.ids){assert.ok(!used.has(id));used.add(id)}}
 assert.equal(redundancyClusters.length,67);
});
test("diverse subset minimizes repeated contexts and accounts for prior items",()=>{
 const p=["a","b","c","d","e"].map(id=>({id})),groups=[["a","b","c"],["d","e"]];
 const rng=()=>0.999;
 const ids=diverseSubset(p,2,groups,[],rng).map(q=>q.id);assert.equal(ids.filter(id=>groups[0].includes(id)).length,1);
 const ids3=diverseSubset(p,3,groups,[],rng).map(q=>q.id);const n=ids3.filter(id=>groups[0].includes(id)).length;assert.ok(n===1||n===2);
 assert.ok(groups[1].includes(diverseSubset(p.slice(1),1,groups,[p[0]],rng)[0].id));
 assert.equal(diverseSubset(p,5,groups,[],rng).length,5);
});
test("all modes preserve balance, size and stored-session validation",()=>{
 for(const k of [1,2,4,6,10]){const q=buildQuiz(dimensions,k,()=>0.42);assert.equal(q.length,48*k);assert.equal(new Set(q.map(x=>x.id)).size,q.length);
 for(const d of dimensions){const chosen=q.filter(x=>x.dimension===d.id);assert.equal(chosen.length,k);if(k>1)assert.equal(chosen.filter(x=>x.direction===1).length,k/2)}
 assert.ok(validSession({mode:({1:"quick",2:"standard",4:"deep",6:"full",10:"exhaustive"})[k],questions:q,index:0,answers:{}},dimensions))}
});
test("follow-up prefers unused contexts while maintaining direction balance",()=>{
 const d=dimensions.find(x=>x.id==="d54"),q=d.items.filter(x=>["d54-5","d54-6"].includes(x.id)).map(x=>({...x,dimension:d.id,group:d.group}));
 const extra=followupQuestions([d],{mode:"standard",questions:q,index:2,answers:Object.fromEntries(q.map(x=>[x.id,null]))},()=>0.999);
 assert.equal(extra.length,2);assert.ok(!extra.some(x=>["d54-7","d54-10","d54-5","d54-6"].includes(x.id)));
});
