import test from "node:test";
import assert from "node:assert/strict";
import {dimensions,ideologies,people,ideologyProfiles,issueProfiles,thinkerProfiles} from "../data.js";
import {buildKnowledgeIndex} from "../engine.js";
test("knowledge index covers all entries and reciprocal shared topics",()=>{
 const index=buildKnowledgeIndex(ideologies,people,ideologyProfiles,issueProfiles,thinkerProfiles),axes=new Set(dimensions.map(d=>d.id));
 assert.equal(index.traditions.length,54);assert.equal(index.figures.length,100);
 for(const a of index.traditions){assert.ok(a.axes.every(id=>axes.has(id)));for(const b of a.figures){const f=index.figures.find(x=>x.id===b.id);assert.deepEqual([...f.traditions.find(x=>x.id===a.id).shared].sort(),[...b.shared].sort());assert.ok(b.shared.every(id=>a.axes.includes(id)&&f.axes.includes(id)))}for(const b of a.related){assert.notEqual(a.id,b.id);assert.ok(index.traditions.find(x=>x.id===b.id).related.some(x=>x.id===a.id))}}
});
test("no links between disjoint issue sets",()=>{const i=buildKnowledgeIndex([{id:"a",topics:["x"]}],[{id:"b",claims:[{axis:"y"}]}]);assert.deepEqual(i.traditions[0].figures,[]);assert.deepEqual(i.figures[0].traditions,[])});
