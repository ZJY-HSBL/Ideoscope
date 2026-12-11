import test from "node:test";import assert from "node:assert/strict";
import {dimensions} from "../data.js";
import {buildSpecial,expandSpecialSession,validSession,quizProgress,score,followupQuestions,makeHistoryRecord,validHistoryRecord,measurementVersion} from "../engine.js";
const groups=[...new Set(dimensions.map(d=>d.group))],rng=()=>.37;
function specialist(group){const questions=buildSpecial(dimensions,group,rng);return {mode:"special",group,questions,index:questions.length,answers:Object.fromEntries(questions.map((q,i)=>[q.id,i%3===0?null:-3*q.direction]))}}
for(const group of groups)test("specialist continuation: "+group,()=>{
 for(const supplement of [false,true]){
  const old=specialist(group);
  if(supplement){const extra=followupQuestions(dimensions,old,rng);assert.ok(extra.length);old.baseLength=24;old.questions.push(...extra);for(const q of extra)old.answers[q.id]=0;old.index=old.questions.length}
  const before=JSON.stringify(old),s=expandSpecialSession(dimensions,old,rng);assert.ok(s);assert.equal(JSON.stringify(old),before);assert.equal(s.mode,"deep");assert.equal(s.baseLength,192);assert.equal(s.index,24);assert.equal(s.questions.length,old.questions.length+168);assert.deepEqual(s.answers,old.answers);assert.equal(quizProgress(s).remaining,168);assert.equal(new Set(s.questions.map(q=>q.id)).size,s.questions.length);assert.ok(validSession(JSON.parse(JSON.stringify(s)),dimensions));
  assert.deepEqual(s.questions.slice(0,24),old.questions.slice(0,24));assert.deepEqual(s.questions.slice(192),old.questions.slice(24));assert.ok(s.questions.slice(24,192).every(q=>q.group!==group));
  for(const d of dimensions)for(const direction of [-1,1])assert.equal(s.questions.slice(0,192).filter(q=>q.dimension===d.id&&q.direction===direction).length,2);
  const oldScores=score(dimensions.filter(d=>d.group===group),old.questions,old.answers);assert.deepEqual(score(dimensions,s.questions,s.answers).filter(d=>d.group===group),oldScores);
  for(const q of s.questions.slice(24,192))s.answers[q.id]=0;s.index=s.questions.length;assert.ok(validSession(s,dimensions));assert.equal(quizProgress(s).remaining,0);assert.ok(validHistoryRecord(makeHistoryRecord(dimensions,s,"test-"+group,1),dimensions));
 }
});
test("continuation rejects partial, incompatible and non-specialist sessions",()=>{const s=specialist(groups[0]);assert.ok(expandSpecialSession(dimensions,{...s,...measurementVersion()},rng));assert.equal(expandSpecialSession(dimensions,{...s,index:1},rng),null);assert.equal(expandSpecialSession(dimensions,{...s,bank:"future"},rng),null);assert.equal(expandSpecialSession(dimensions,{...s,mode:"deep"},rng),null);assert.equal(expandSpecialSession(dimensions,null,rng),null)});
