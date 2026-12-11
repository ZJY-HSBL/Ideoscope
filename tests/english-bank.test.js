import test from "node:test";
import assert from "node:assert/strict";
import {dimensions,translate} from "../data.js";
import {buildQuiz,score,validSession} from "../engine.js";
test("all 480 source items have unique English translations without Han characters",()=>{const items=dimensions.flatMap(d=>d.items);const en=items.map(q=>translate(q.text,"en"));assert.equal(en.length,480);assert.equal(new Set(en).size,480);assert.ok(en.every(t=>t.length>10&&!/\p{Script=Han}/u.test(t)));});
test("localization leaves source quiz and answer scoring unchanged",()=>{const q=buildQuiz(dimensions,2,()=>0.5);const snapshot=JSON.stringify(q);for(const item of q)translate(item.text,"en");assert.equal(JSON.stringify(q),snapshot);const answers=Object.fromEntries(q.map(x=>[x.id,0]));const session={mode:"standard",questions:q,answers,index:q.length};assert.ok(validSession(session,dimensions));assert.ok(score(dimensions,q,answers).every(d=>d.score===0));});
