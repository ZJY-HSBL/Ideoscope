import test from "node:test";
import assert from "node:assert/strict";
import {quizProgress} from "../engine.js";
const questions=Array.from({length:3},(_,i)=>({id:String(i)}));
test("quiz progress distinguishes completed, valid, unsure and first unanswered",()=>{
 assert.deepEqual(quizProgress({questions,answers:{}}),{total:3,answered:0,valid:0,unsure:0,remaining:3,percent:0,firstUnanswered:0});
 assert.deepEqual(quizProgress({questions,answers:{"0":0,"1":null,unknown:3}}),{total:3,answered:2,valid:1,unsure:1,remaining:1,percent:66,firstUnanswered:2});
 assert.deepEqual(quizProgress({questions,answers:{"0":0,"1":null,"2":3}}),{total:3,answered:3,valid:2,unsure:1,remaining:0,percent:100,firstUnanswered:-1});
});
test("review cursor does not change completion",()=>{
 assert.deepEqual(quizProgress({questions,answers:{"0":-3},index:0}),quizProgress({questions,answers:{"0":-3},index:1}));
});
