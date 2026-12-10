import test from "node:test";
import assert from "node:assert/strict";
import {dimensions} from "../data.js";
import {buildQuiz,buildSpecial,makeHistoryRecord,validHistoryRecord,readHistory,compareHistory} from "../engine.js";
function completed(questions,mode="quick",group,answer=0){return {mode,group,questions,index:questions.length,answers:Object.fromEntries(questions.map(q=>[q.id,answer]))}}
test("explicit summary contains no raw answers, and reads validated archive",()=>{
 const s=completed(buildQuiz(dimensions,1,()=>0.5));const record=makeHistoryRecord(dimensions,s,"a",123);
 assert.equal(record.axes.length,48);assert.ok(record.axes.every(a=>a.score===0&&a.answered===1));assert.equal(Object.hasOwn(record,"answers"),false);assert.equal(Object.hasOwn(record,"questions"),false);
 assert.ok(validHistoryRecord(record,dimensions));assert.deepEqual(readHistory(JSON.stringify({schema:1,records:[record]}),dimensions),[record]);assert.deepEqual(readHistory(null,dimensions),[]);
 assert.throws(()=>readHistory(JSON.stringify({schema:1,records:[record,record]}),dimensions));assert.throws(()=>readHistory("broken",dimensions));assert.throws(()=>makeHistoryRecord(dimensions,{...s,index:1},"b",1));
});
test("same-mode comparison preserves missing values and rejects incompatible scopes",()=>{
 const q=buildQuiz(dimensions,1,()=>0.5);const a=makeHistoryRecord(dimensions,completed(q),"a",1);const b=makeHistoryRecord(dimensions,completed(q,"quick",undefined,null),"b",2);
 const differences=compareHistory(a,b,dimensions);assert.equal(differences.length,48);assert.ok(differences.every(x=>x.delta===null&&x.current===null&&x.previous===0));
 const c=makeHistoryRecord(dimensions,completed(buildSpecial(dimensions,dimensions[0].group),"special",dimensions[0].group),"c",3);
 assert.equal(compareHistory(a,c,dimensions),null);assert.equal(compareHistory(a,a,dimensions),null);assert.equal(validHistoryRecord({...a,axes:a.axes.map(x=>({...x,score:101}))},dimensions),false);
});
