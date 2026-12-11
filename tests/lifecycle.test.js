import test from "node:test";
import assert from "node:assert/strict";
import {dimensions,modes} from "../data.js";
import {buildQuiz,buildSpecial,validSession,quizProgress,score,sessionScope,followupQuestions,makeHistoryRecord,validHistoryRecord,matchIdeologies,compareThinkers} from "../engine.js";
import {ideologyProfiles,thinkerProfiles} from "../data.js";
function seeded(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
const groups=[...new Set(dimensions.map(d=>d.group))];
const entries=[...modes.map(m=>({mode:m.id,length:48*m.perAxis,build:r=>buildQuiz(dimensions,m.perAxis,r)})),...groups.map(group=>({mode:"special",group,length:24,build:r=>buildSpecial(dimensions,group,r)}))];
const roundtrip=s=>JSON.parse(JSON.stringify(s));
for(const [i,entry] of entries.entries())test("lifecycle: "+(entry.group??entry.mode),()=>{
 const random=seeded(i+41),questions=entry.build(random),s={mode:entry.mode,...(entry.group?{group:entry.group}:{}),questions,answers:{},index:0};
 assert.equal(questions.length,entry.length);assert.ok(validSession(s,dimensions));assert.equal(quizProgress(s).remaining,entry.length);
 for(let n=0;n<questions.length;n++){const q=questions[n];s.answers[q.id]=n%5===0?null:-3*q.direction;s.index=n+1;if(n===Math.floor(questions.length/2)){assert.ok(validSession(roundtrip(s),dimensions));assert.equal(quizProgress(s).answered,n+1)}}
 assert.ok(validSession(roundtrip(s),dimensions));const progress=quizProgress(s);assert.equal(progress.percent,100);assert.equal(progress.valid+progress.unsure,entry.length);
 const scope=sessionScope(dimensions,s),result=score(scope,questions,s.answers);assert.equal(result.length,entry.group?6:48);assert.ok(result.every(d=>d.score===100||d.score===null));assert.equal(result.reduce((a,d)=>a+d.answered,0),progress.valid);
 const archived=makeHistoryRecord(dimensions,s,"fixture-"+i,1000+i);assert.ok(validHistoryRecord(roundtrip(archived),dimensions));assert.equal(archived.axes.length,scope.length);assert.ok(!Object.hasOwn(archived,"answers")&&!Object.hasOwn(archived,"questions"));
 s.index=0;assert.ok(validSession(s,dimensions));assert.equal(quizProgress(s).remaining,0);s.answers[questions[0].id]=0;s.index=questions.length;assert.equal(quizProgress(s).unsure,progress.unsure-1);assert.equal(quizProgress(s).valid,progress.valid+1);
 const previous=roundtrip(s),extra=followupQuestions(dimensions,s,random);assert.ok(extra.length<=12);assert.ok(extra.every(q=>!questions.some(old=>old.id===q.id)&&scope.some(d=>d.id===q.dimension)));
 if(entry.mode==="exhaustive")assert.equal(extra.length,0);
 if(extra.length){s.baseLength=questions.length;s.questions=[...questions,...extra];assert.ok(validSession(roundtrip(s),dimensions));assert.deepEqual(s.answers,previous.answers);assert.equal(quizProgress(s).remaining,extra.length);for(const q of extra)s.answers[q.id]=null;s.index=s.questions.length;assert.ok(validSession(s,dimensions));assert.ok(validHistoryRecord(makeHistoryRecord(dimensions,s,"supplement-"+i,2000+i),dimensions));}
 const unsure=Object.fromEntries(questions.map(q=>[q.id,null])),empty=score(scope,questions,unsure);assert.ok(empty.every(d=>d.score===null&&d.answered===0));assert.notEqual(matchIdeologies(empty,ideologyProfiles,{special:entry.mode==="special"}).status,"matched");assert.notEqual(compareThinkers(empty,thinkerProfiles,{special:entry.mode==="special"}).status,"matched");
});
