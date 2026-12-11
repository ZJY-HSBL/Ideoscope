function researchSource(source){const u=new URL(source.url);return u.protocol==="https:"&&["plato.stanford.edu","afe.easia.columbia.edu","www.cmcarchive.org","academic.oup.com","api.sci.gov.in","baws.in","www.lse.ac.uk","nationalconservatism.org","eur-lex.europa.eu","oyc.yale.edu","www.imf.org","www.cambridge.org","www.richmondfed.org","www.hoover.org","victorianfboos.studio.uiowa.edu","www.open.edu","iep.utm.edu","cup.columbia.edu","english.scio.gov.cn","learninglink.oup.com"].includes(u.hostname)&&typeof source.title==="string"&&source.title.length>0;}
import test from "node:test";import assert from "node:assert/strict";import {dimensions,modes} from "../data.js";import {buildQuiz,score,validSession} from "../engine.js";
test("48 axes, 480 distinct original items, balanced directions and provenance",()=>{assert.equal(dimensions.length,48);const qs=dimensions.flatMap(d=>d.items);assert.equal(qs.length,480);assert.equal(new Set(qs.map(q=>q.id)).size,480);assert.equal(new Set(qs.map(q=>q.text)).size,480);assert.equal(new Set(dimensions.map(d=>d.group)).size,8);for(const d of dimensions){assert.equal(d.items.filter(q=>q.direction===1).length,5);assert.equal(d.items.filter(q=>q.direction===-1).length,5);assert.ok(d.items.every(q=>q.source.startsWith("original-"))) }});
for(const m of modes)test("balanced "+m.id,()=>{const n=m.perAxis,qs=buildQuiz(dimensions,n,()=>0.5);assert.equal(qs.length,48*n);assert.equal(new Set(qs.map(q=>q.id)).size,qs.length);for(const d of dimensions){const list=qs.filter(q=>q.dimension===d.id);assert.equal(list.length,n);if(n>1)assert.equal(list.filter(q=>q.direction===1).length,n/2)}});
test("direction, missing data and dispersion",()=>{const qs=buildQuiz(dimensions,6,()=>0.5);const right=Object.fromEntries(qs.map(q=>[q.id,-3*q.direction]));const left=Object.fromEntries(qs.map(q=>[q.id,3*q.direction]));assert.ok(score(dimensions,qs,right).every(d=>d.score===100&&d.dispersion===0));assert.ok(score(dimensions,qs,left).every(d=>d.score===-100));assert.ok(score(dimensions,qs,{}).every(d=>d.score===null&&d.dispersion===null));assert.ok(score(dimensions,qs,Object.fromEntries(qs.map(q=>[q.id,0]))).every(d=>d.score===0));assert.ok(score(dimensions,qs,Object.fromEntries(qs.map(q=>[q.id,null]))).every(d=>d.score===null));assert.ok(score(dimensions,qs,Object.fromEntries(qs.map(q=>[q.id,-3]))).every(d=>d.score===0&&d.dispersion===100));});
test("new and legacy resume validation",()=>{const questions=buildQuiz(dimensions,2,()=>0.5);const s={mode:"standard",questions,answers:{[questions[0].id]:0},index:1};assert.equal(validSession(s,dimensions),true);assert.equal(validSession({...s,index:999},dimensions),false);assert.equal(validSession({...s,answers:{bad:3}},dimensions),false);assert.equal(validSession({...s,answers:{}},dimensions),false);const legacy=dimensions.flatMap(d=>d.items.slice(0,3).map(({source,...q})=>({...q,dimension:d.id,group:d.group})));assert.equal(validSession({mode:"deep",questions:legacy,answers:{},index:0},dimensions),true);});
test("sampling does not mutate bank and randomizes selection",()=>{const before=JSON.stringify(dimensions);const a=buildQuiz(dimensions,2,()=>0.01),b=buildQuiz(dimensions,2,()=>0.99);assert.notDeepEqual(a.map(q=>q.id),b.map(q=>q.id));assert.equal(JSON.stringify(dimensions),before);assert.throws(()=>buildQuiz(dimensions,3));});

import {ideologies} from "../data.js";
test("ideology library references, unique IDs and no synthetic rankings",()=>{assert.equal(ideologies.length,54);assert.equal(new Set(ideologies.map(e=>e.id)).size,54);for(const e of ideologies){assert.ok(e.summary&&e.caveat&&e.period);assert.ok(researchSource(e.source));assert.ok(e.topics.length>=2);assert.equal(new Set(e.topics).size,e.topics.length);assert.ok(e.topics.every(id=>dimensions.some(d=>d.id===id)));assert.equal(Object.hasOwn(e,"score"),false);assert.equal(Object.hasOwn(e,"weights"),false)}});

import {people} from "../data.js";
test("historical profiles contain sources, contextual caveats and valid topic IDs",()=>{assert.equal(people.length,100);assert.equal(new Set(people.map(p=>p.id)).size,100);assert.equal(people.reduce((n,p)=>n+p.claims.length,0),200);for(const p of people){assert.ok(p.name&&p.en&&p.period&&p.region&&p.work&&p.caveat);assert.ok(researchSource(p.source));assert.equal(new Set(p.claims.map(c=>c.axis)).size,p.claims.length);assert.ok(p.claims.every(c=>c.summary&&dimensions.some(d=>d.id===c.axis)));assert.equal(Object.hasOwn(p,"score"),false);assert.equal(Object.hasOwn(p,"answers"),false)}});

import {summarizeResults,answerDetails} from "../engine.js";
test("coverage is descriptive and missing answers are not neutral",()=>{
 const qs=buildQuiz(dimensions,2,()=>0.5),a={[qs[0].id]:0,[qs[1].id]:null},r=score(dimensions,qs,a),groups=summarizeResults(r);
 assert.equal(groups.length,8);assert.equal(groups.reduce((n,g)=>n+g.asked,0),96);assert.equal(groups.reduce((n,g)=>n+g.answered,0),1);
 assert.equal(groups.reduce((n,g)=>n+g.available,0),1);assert.ok(groups.every(g=>g.total===6&&!Object.hasOwn(g,"score")));
 const details=answerDetails(qs,a);assert.equal(details[0].value,0);assert.equal(details[1].value,null);assert.equal(details[2].value,undefined);
});
test("coverage complete and empty",()=>{const qs=buildQuiz(dimensions,6,()=>0.5);assert.ok(summarizeResults(score(dimensions,qs,{})).every(g=>g.coverage===0));assert.ok(summarizeResults(score(dimensions,qs,Object.fromEntries(qs.map(q=>[q.id,0])))).every(g=>g.coverage===100&&g.available===6));});

import {sessionScope,buildSpecial,followupQuestions} from "../engine.js";
test("specialist quizzes scoped and balanced",()=>{
 for(const group of new Set(dimensions.map(d=>d.group))){
  const questions=buildSpecial(dimensions,group,()=>0.5),s={mode:"special",group,questions,answers:{},index:0};
  assert.equal(questions.length,24);assert.equal(sessionScope(dimensions,s).length,6);assert.ok(questions.every(q=>q.group===group));assert.ok(validSession(s,dimensions));assert.equal(validSession({...s,group:"invalid"},dimensions),false);
  for(const d of sessionScope(dimensions,s))assert.equal(questions.filter(q=>q.dimension===d.id&&q.direction===1).length,2);
  assert.equal(summarizeResults(score(sessionScope(dimensions,s),questions,{})).length,1);
 }assert.throws(()=>buildSpecial(dimensions,"invalid"));
});
test("followup selects unused balanced questions and preserves records",()=>{
 const questions=buildQuiz(dimensions,1,()=>0.5),answers=Object.fromEntries(questions.map(q=>[q.id,0])),s={mode:"quick",questions,answers,index:questions.length};
 const extra=followupQuestions(dimensions,s,()=>0.5);assert.equal(extra.length,6);
 assert.ok(extra.every(q=>!questions.some(p=>p.id===q.id)&&questions.find(p=>p.dimension===q.dimension).direction===-q.direction));
 const next={...s,baseLength:questions.length,questions:[...questions,...extra]};assert.ok(validSession(next,dimensions));assert.equal(followupQuestions(dimensions,next).length,0);assert.equal(validSession({...next,baseLength:47},dimensions),false);assert.equal(validSession({...next,questions:[...next.questions,extra[0]]},dimensions),false);
});
test("specialist followups stay in scope and stop at exhaustion",()=>{
 const group=dimensions[0].group,questions=buildSpecial(dimensions,group,()=>0.5),answers=Object.fromEntries(questions.map(q=>[q.id,null])),s={mode:"special",group,questions,answers,index:questions.length};
 const extra=followupQuestions(dimensions,s,()=>0.5);assert.equal(extra.length,12);assert.ok(extra.every(q=>q.group===group));const combined=[...questions,...extra],next={...s,baseLength:questions.length,questions:combined,index:combined.length,answers:Object.fromEntries(combined.map(q=>[q.id,null]))};assert.ok(validSession(next,dimensions));const more=followupQuestions(dimensions,next,()=>0.5);assert.equal(more.length,12);assert.ok(more.every(q=>!combined.some(p=>p.id===q.id)));const all=[...combined,...more];const last=followupQuestions(dimensions,{...next,questions:all,index:all.length,answers:Object.fromEntries(all.map(q=>[q.id,null]))},()=>0.5);assert.equal(last.length,12);const done=[...all,...last];assert.equal(done.length,60);assert.equal(followupQuestions(dimensions,{...next,questions:done,index:done.length,answers:Object.fromEntries(done.map(q=>[q.id,null]))}).length,0);
});

test("v0.7 legacy item IDs and full test expansion",()=>{const legacy=dimensions.map(d=>({...d,items:d.items.slice(0,6)}));const questions=buildQuiz(legacy,6,()=>0.5);assert.equal(questions.length,288);assert.ok(validSession({mode:"full",questions,answers:{},index:0},dimensions));const all=buildQuiz(dimensions,10,()=>0.5);assert.equal(all.length,480);assert.ok(validSession({mode:"exhaustive",questions:all,answers:{},index:0},dimensions));assert.ok(dimensions.every(d=>d.items.slice(6).every(q=>q.source==="original-v0.7")));});

test("expanded regional coverage and explicit environmental category",()=>{for(const region of ["中国近现代","南亚思想","非洲思想","拉丁美洲思想"])assert.ok(people.some(p=>p.region===region));for(const family of ["生态与发展","中国近现代思想","亚洲与反殖民思想","非洲与反殖民思想","拉丁美洲思想"])assert.ok(ideologies.some(e=>e.family===family));});

import {translate,locales} from "../data.js";
test("locale changes are presentation only",()=>{
 assert.deepEqual(locales,["zh-CN","zh-TW","en"]);
 assert.equal(translate("政治价值观测试","zh-TW"),"政治價值觀測試");
 assert.equal(translate("非常同意","en"),"Strongly agree");
 assert.equal(translate("48 道题 · 48 个维度","en"),"48 questions · 48 dimensions");
 const before=JSON.stringify(dimensions);
 for(const d of dimensions){assert.notEqual(translate(d.name,"en"),d.name);assert.ok(translate(d.left,"en"));assert.ok(translate(d.right,"en"));for(const q of d.items){assert.ok(translate(q.text,"zh-TW"));assert.notEqual(translate(q.text,"en"),q.text);assert.ok(!/\p{Script=Han}/u.test(translate(q.text,"en")));}}
 assert.equal(JSON.stringify(dimensions),before);
 const q=buildQuiz(dimensions,2,()=>0.5);assert.ok(validSession({mode:"standard",questions:q,answers:{},index:0},dimensions));
});

import {readFileSync} from "node:fs";
test("v0.10 UI hooks and translations",()=>{
 const html=readFileSync(new URL("../index.html",import.meta.url),"utf8"),css=readFileSync(new URL("../style.css",import.meta.url),"utf8"),app=readFileSync(new URL("../app.js",import.meta.url),"utf8");
 for(const id of ["theme","locale","app","library","figures","about","footer-label"])assert.ok(html.includes('id="'+id+'"'));
 assert.ok(css.includes("prefers-color-scheme:dark"));assert.ok(css.includes("prefers-reduced-motion"));assert.ok(css.includes("@media print"));
 assert.equal(translate("题号导航","en"),"Question navigator");assert.equal(translate("题号导航","zh-TW"),"題號導航");assert.equal(translate("浅色","zh-TW"),"淺色");
 assert.ok(app.includes('ideoscope.theme'));assert.ok(app.includes('question-grid'));assert.ok(app.includes('navigator')||app.includes('question-map'));
});

test("home contains direct test navigation without promotional copy",()=>{const app=readFileSync(new URL("../app.js",import.meta.url),"utf8");assert.ok(app.includes("mode-list"));assert.ok(app.includes("topic-list"));assert.ok(!app.includes("思想，不止一条轴"));assert.ok(!app.includes("ATLAS OF VALUES"));assert.ok(!app.includes("hero-art"));});

test("atlas and dossier UI hooks preserve core navigation",()=>{const app=readFileSync(new URL("../app.js",import.meta.url),"utf8");for(const hook of ["atlas-topic","catalog-index","catalog-reader","start-test","groupTone"])assert.ok(app.includes(hook));assert.ok(!app.includes("ATLAS OF VALUES"));});

import {endpointScores} from "../engine.js";
test("endpoint display transformation preserves direction, neutrality and missingness",()=>{
 assert.deepEqual(endpointScores(-100),{left:100,right:0});assert.deepEqual(endpointScores(100),{left:0,right:100});assert.deepEqual(endpointScores(0),{left:50,right:50});assert.equal(endpointScores(null),null);assert.deepEqual(endpointScores(33),{left:33.5,right:66.5});
 for(let s=-100;s<=100;s++){const x=endpointScores(s);assert.equal(x.left+x.right,100);assert.equal(x.right-x.left,s)}
 assert.throws(()=>endpointScores(101));
});

import {ideologyProfiles} from "../data.js";
import {matchIdeologies} from "../engine.js";
test("reference profiles are explicit, fixed-size and linked to catalog",()=>{
 assert.equal(ideologyProfiles.length,24);for(const p of ideologyProfiles){assert.ok(ideologies.some(e=>e.id===p.id));assert.equal(p.anchors.length,8);assert.equal(new Set(p.anchors.map(a=>a.axis)).size,8);assert.ok(p.anchors.every(a=>dimensions.some(d=>d.id===a.axis)&&[-1,1].includes(a.direction)))}
});
test("ideology reference matching handles ties, neutral, missing and topic tests",()=>{
 const p=ideologyProfiles.find(e=>e.id==="social-democracy"),target=new Map(p.anchors.map(a=>[a.axis,a.direction]));const result=dimensions.map(d=>({...d,score:target.has(d.id)?100*target.get(d.id):0}));
 const m=matchIdeologies(result,ideologyProfiles);assert.equal(m.status,"matched");assert.equal(m.matches[0].id,p.id);assert.equal(m.matches[0].agreement,100);assert.equal(m.matches[0].coverage,8);
 assert.equal(matchIdeologies(result,ideologyProfiles,{special:true}).status,"special");
 assert.equal(matchIdeologies(result.map(d=>({...d,score:0})),ideologyProfiles).status,"insufficient");
 assert.equal(matchIdeologies(result.map(d=>({...d,score:null})),ideologyProfiles).status,"insufficient");
 assert.ok(m.matches.every(m=>m.agreement>=0&&m.agreement<=100));
 const tied=matchIdeologies(result,[p,{...p,id:"tie"}]);assert.equal(tied.close,true);
});

import {thinkerProfiles} from "../data.js";
import {compareThinkers} from "../engine.js";
test("historical profiles use three documented anchors and abstain for missing data",()=>{
 assert.equal(thinkerProfiles.length,24);
 for(const p of thinkerProfiles){assert.ok(people.some(x=>x.id===p.id));assert.equal(p.anchors.length,3);assert.equal(new Set(p.anchors.map(a=>a.axis)).size,3);assert.ok(p.source.url.startsWith("https://"));assert.ok(p.anchors.every(a=>dimensions.some(d=>d.id===a.axis)&&[-1,1].includes(a.direction)&&a.note.length>0))}
 const p=thinkerProfiles.find(x=>x.id==="hanfei"),map=new Map(p.anchors.map(a=>[a.axis,a.direction]));const r=dimensions.map(d=>({...d,score:map.has(d.id)?100*map.get(d.id):0}));
 const x=compareThinkers(r,thinkerProfiles);assert.equal(x.status,"matched");assert.equal(x.matches[0].id,p.id);assert.equal(x.matches[0].aligned,3);
 assert.equal(compareThinkers(r,thinkerProfiles,{special:true}).status,"special");
 assert.equal(compareThinkers(r.map(d=>({...d,score:0})),thinkerProfiles).status,"insufficient");
 assert.equal(compareThinkers(r.map(d=>({...d,score:d.id===p.anchors[0].axis?null:d.score})),[p]).status,"insufficient");
 const tied=compareThinkers(r,[p,{...p,id:"tie"}]);assert.equal(tied.close,true);assert.equal(tied.coLeaders.length,2);
});

test("v0.15 design guardrails",()=>{const app=readFileSync(new URL("../app.js",import.meta.url),"utf8"),css=readFileSync(new URL("../style.css",import.meta.url),"utf8");assert.ok(app.includes("general-test"));assert.ok(app.includes("result-conclusions"));assert.ok(!app.includes('node("span","atlas-no"'));assert.ok(!css.includes("Georgia,serif"));assert.ok(css.includes("repeat(7,minmax(0,1fr))"));});

test("core issues prevent missing or contradictory answers from inflating a match",()=>{const p=ideologyProfiles.find(p=>p.id==="democratic-planning");const target=new Map(p.anchors.map(a=>[a.axis,a.direction]));const r=dimensions.map(d=>({...d,score:target.has(d.id)?100*target.get(d.id):0}));assert.equal(matchIdeologies(r,[p]).matches[0].agreement,100);assert.equal(matchIdeologies(r.map(d=>d.id===p.core[0]?{...d,score:null}:d),[p]).status,"insufficient");assert.equal(matchIdeologies(r.map(d=>d.id===p.core[0]?{...d,score:-d.score}:d),[p]).status,"insufficient");const nonCore=p.anchors.find(a=>!p.core.includes(a.axis)).axis;assert.equal(matchIdeologies(r.map(d=>d.id===nonCore?{...d,score:null}:d),[p]).matches[0].agreement,94);for(const p of ideologyProfiles){assert.ok(p.core.length>=2);assert.ok(p.core.every(id=>p.anchors.some(a=>a.axis===id)))}});

test("release assets use a coherent version key and local backup controls",()=>{const html=readFileSync(new URL("../index.html",import.meta.url),"utf8"),app=readFileSync(new URL("../app.js",import.meta.url),"utf8");const {version}=JSON.parse(readFileSync(new URL("../package.json",import.meta.url),"utf8"));assert.match(version,/^\d+\.\d+\.\d+$/);assert.ok(html.includes("app.js?v="+version+'"'));assert.ok(html.includes("style.css?v="+version+'"'));assert.ok(app.includes("data.js?v="+version+'"'));assert.ok(app.includes("engine.js?v="+version+'"'));assert.ok(app.includes('measurements.validateSession(backup.session)'));assert.ok(html.includes("rel=\"canonical\""));assert.ok(html.includes("<noscript>"));assert.ok(app.includes("exportShareCard"));});

test("report filter is separate from complete export and print",()=>{const app=readFileSync(new URL("../app.js",import.meta.url),"utf8"),css=readFileSync(new URL("../style.css",import.meta.url),"utf8");assert.ok(app.includes("function applyFilter()"));assert.ok(app.includes("el.hidden=!show"));assert.ok(app.includes("()=>customizeShare(r)"));assert.ok(app.includes("()=>exportShareCard(r,options)"));assert.ok(!app.includes("()=>exportShareCard(r)"));assert.ok(app.includes("()=>exportImage(r)"));assert.ok(css.includes(".spectrum-group[hidden],.report-axis[hidden]{display:block!important}"));});

test("all new thinker models are reachable in synthetic exact-anchor tests",()=>{for(const id of ["mozi","hobbes","wollstonecraft","arendt"]){const p=thinkerProfiles.find(x=>x.id===id);assert.ok(p);const map=new Map(p.anchors.map(a=>[a.axis,a.direction]));const r=dimensions.map(d=>({...d,score:map.has(d.id)?100*map.get(d.id):0}));const m=compareThinkers(r,thinkerProfiles);assert.equal(m.status,"matched");assert.ok(m.allMatches.some(x=>x.id===id&&x.aligned===3));assert.ok(m.coLeaders.includes(id));}});

import {portraits} from "../data.js";
test("all comparable figures have distinct original 64px pixel illustrations",()=>{assert.equal(Object.keys(portraits).length,people.length);assert.equal(new Set(Object.values(portraits).map(p=>p.src)).size,people.length);for(const p of people){const a=portraits[p.id];assert.ok(a,p.id);assert.ok(a.src.startsWith("data:image/svg+xml,"));assert.equal(a.size,64);assert.ok(a.source.startsWith("https://"));assert.ok(a.note);assert.ok(["interpretation","portrait-inspired"].includes(a.kind));assert.ok(decodeURIComponent(a.src).includes('shape-rendering="crispEdges"'));}for(const id of ["confucius","hanfei","mozi","mencius","xunzi","plato","aristotle"])assert.equal(portraits[id].kind,"interpretation");});

test("new historical catalog coverage and comparison boundaries",()=>{for(const id of ["montesquieu","tocqueville","bentham","engels","lenin","keynes"]){assert.ok(people.some(p=>p.id===id));assert.ok(portraits[id]);}for(const id of ["engels","lenin","keynes"])assert.ok(!thinkerProfiles.some(p=>p.id===id));for(const id of ["montesquieu","tocqueville","bentham","gandhi","smith"]){const p=thinkerProfiles.find(x=>x.id===id);const map=new Map(p.anchors.map(a=>[a.axis,a.direction]));const r=dimensions.map(d=>({...d,score:map.has(d.id)?100*map.get(d.id):0}));assert.equal(compareThinkers(r,[p]).matches[0].aligned,3);}});

import {issueProfiles} from "../data.js";
import {compareIssues} from "../engine.js";
test("narrow references remain separate and compare observed issues without identity scores",()=>{assert.equal(issueProfiles.length,8);assert.equal(new Set(issueProfiles.map(p=>p.id)).size,8);for(const p of issueProfiles){assert.ok(ideologies.some(e=>e.id===p.id));assert.ok(!ideologyProfiles.some(e=>e.id===p.id));assert.ok(researchSource(p.source));assert.ok(p.scope&&p.caveat);assert.ok(p.anchors.length>=1&&p.anchors.length<=3);assert.equal(new Set(p.anchors.map(a=>a.axis)).size,p.anchors.length);assert.ok(p.anchors.every(a=>dimensions.some(d=>d.id===a.axis)&&[-1,1].includes(a.direction)&&a.note));const a=p.anchors[0];for(const [score,status] of [[100*a.direction,"aligned"],[-100*a.direction,"opposed"],[0,"neutral"],[null,"missing"]]){const out=compareIssues([{id:a.axis,score}],[p])[0];assert.equal(out.evidence[0].status,status);assert.ok(!Object.hasOwn(out,"agreement"));assert.ok(!Object.hasOwn(out,"rank"));}}});

test("new literature comparisons are reachable without changing thresholds",()=>{for(const id of ["spinoza","paine","popper","habermas"]){const p=thinkerProfiles.find(x=>x.id===id),byAxis=new Map(p.anchors.map(a=>[a.axis,a.direction]));const r=dimensions.map(d=>({...d,score:byAxis.has(d.id)?100*byAxis.get(d.id):0}));const m=compareThinkers(r,thinkerProfiles);assert.ok(m.coLeaders.includes(id));assert.ok(m.allMatches.some(x=>x.id===id&&x.aligned===3));}});

test("new illustrative portraits explicitly distinguish context links from portrait references",()=>{for(const id of ["zhuangzi","huang-zongxi","al-farabi","ibn-khaldun","beauvoir","zhu-xi","wang-yangming","grotius","berlin","foucault","shang-yang","wang-anshi","hume","jefferson","saint-simon","fourier","owen","gramsci","schmitt","oakeshott","sen"]){const a=portraits[id];assert.equal(a.kind,"interpretation");assert.ok(["image-context","dossier-context"].includes(a.referenceKind));assert.ok(a.note.includes("不保证真实容貌"));}});
