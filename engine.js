export const SCALE=[-3,-2,-1,0,1,2,3];
export function shuffled(list,random=Math.random){const copy=[...list];for(let i=copy.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}return copy;}
/** Minimize within-cluster pair counts over same-direction subsets. Random tie order.
 * Editorial hints only; all items remain eligible, including in full-bank mode. */
export function diverseSubset(pool,count,clusters=[],already=[],random=Math.random){
 if(!Number.isInteger(count)||count<0||count>pool.length)throw Error("Invalid subset size");
 const ordered=shuffled(pool,random);
 if(count===0)return [];
 if(count===pool.length)return ordered;
 const byId=new Map(clusters.flatMap((ids,i)=>ids.map(id=>[id,i]))),used=new Map();
 for(const q of already){const c=byId.get(q.id);if(c!==undefined)used.set(c,(used.get(c)||0)+1)}
 let best=null,bestCost=Infinity;
 function search(start,chosen,cost){
  if(chosen.length===count){if(cost<bestCost){best=[...chosen];bestCost=cost}return}
  if(cost>=bestCost)return;
  for(let i=start;i<=ordered.length-(count-chosen.length);i++){
   const q=ordered[i],c=byId.get(q.id),n=c===undefined?0:(used.get(c)||0);
   if(c!==undefined)used.set(c,n+1);
   chosen.push(q);search(i+1,chosen,cost+n);chosen.pop();
   if(c!==undefined){if(n)used.set(c,n);else used.delete(c)}
  }
 }
 search(0,[],0);return best;
}
export function buildQuiz(dimensions,perAxis,random=Math.random){
 if(![1,2,4,6,10].includes(perAxis))throw Error("Invalid mode");
 const result=dimensions.flatMap(d=>{
   const left=shuffled(d.items.filter(q=>q.direction===-1),random),right=shuffled(d.items.filter(q=>q.direction===1),random);
   const selected=perAxis===1?[random()<0.5?left[0]:right[0]]:[...diverseSubset(left,perAxis/2,d.redundancyClusters??[],[],random),...diverseSubset(right,perAxis/2,d.redundancyClusters??[],[],random)];
   if(selected.length!==perAxis||selected.some(q=>!q))throw Error("Insufficient balanced items: "+d.id);
   return selected.map(q=>({...q,dimension:d.id,group:d.group}));
 });
 return shuffled(result,random);
}
export function score(dimensions,questions,answers){
 return dimensions.map(d=>{
   const assigned=questions.filter(q=>q.dimension===d.id);
   const answered=assigned.filter(q=>typeof answers[q.id]==="number"&&SCALE.includes(answers[q.id]));
   const oriented=answered.map(q=>-answers[q.id]*q.direction);
   const mean=oriented.length?oriented.reduce((a,b)=>a+b,0)/oriented.length:null;
   const dispersion=oriented.length>=2?Math.round(Math.sqrt(oriented.reduce((s,v)=>s+(v-mean)**2,0)/oriented.length)*100/3):null;
   return {...d,asked:assigned.length,answered:answered.length,score:mean===null?null:Math.round(100*mean/3),dispersion};
 });
}
export function sessionScope(dimensions,s){
 return s.mode==="special"?dimensions.filter(d=>d.group===s.group):dimensions;
}
export function buildSpecial(dimensions,group,random=Math.random){
 const scope=dimensions.filter(d=>d.group===group);
 if(!scope.length)throw Error("Unknown theme");
 return buildQuiz(scope,4,random);
}
/** Expand a completed specialist session to a four-item-per-axis general test.
 * Keep the original base items first and any answered supplements at the end. */
export function expandSpecialSession(dimensions,s,random=Math.random){
 if(!s||s.mode!=="special"||!validSession(s,dimensions)||s.index!==s.questions.length||quizProgress(s).remaining!==0)return null;
 const scope=sessionScope(dimensions,s),baseLength=scope.length*4,base=s.questions.slice(0,baseLength),supplements=s.questions.slice(baseLength);
 if(!scope.every(d=>[-1,1].every(direction=>base.filter(q=>q.dimension===d.id&&q.direction===direction).length===2)))return null;
 const added=buildQuiz(dimensions.filter(d=>d.group!==s.group),4,random);
 const result={...measurementVersion(),...(s.attemptId?{attemptId:s.attemptId}:{}),mode:"deep",baseLength:dimensions.length*4,questions:[...base,...added,...supplements],answers:{...s.answers},index:base.length};
 return validSession(result,dimensions)?result:null;
}
export function followupQuestions(dimensions,s,random=Math.random,maxAxes=6){
 if(s.index!==s.questions.length||!Number.isInteger(maxAxes)||maxAxes<1||maxAxes>6)return [];
 const scope=sessionScope(dimensions,s),used=new Set(s.questions.map(q=>q.id));
 const candidates=score(scope,s.questions,s.answers).filter(d=>d.items.some(q=>!used.has(q.id))&&(d.answered<4||(d.dispersion!==null&&d.dispersion>=50))).sort((a,b)=>a.answered-b.answered||(b.dispersion??0)-(a.dispersion??0)||a.id.localeCompare(b.id));
 return shuffled(candidates.slice(0,maxAxes).flatMap(d=>{
  const prev=s.questions.filter(q=>q.dimension===d.id),left=prev.filter(q=>q.direction===-1).length,right=prev.length-left;
  const pool=d.items.filter(q=>!used.has(q.id));
  return (left<right?[-1]:right<left?[1]:[-1,1]).flatMap(v=>{const eligible=pool.filter(q=>q.direction===v);return eligible.length?diverseSubset(eligible,1,d.redundancyClusters??[],prev,random):[]}).map(q=>({...q,dimension:d.id,group:d.group}));
 }),random);
}
export function validSession(s,dimensions,version=measurementVersion()){
 if(!s||!["quick","standard","deep","full","exhaustive","special"].includes(s.mode)||!Array.isArray(s.questions)||!s.answers||typeof s.answers!=="object"||Array.isArray(s.answers))return false;
 if(!compatibleMeasurement(s,version)||!validAttemptId(s))return false;
 if(s.mode==="special"&&!dimensions.some(d=>d.group===s.group))return false;
 const scope=sessionScope(dimensions,s),counts={quick:[1],standard:[2],deep:[3,4],full:[6],exhaustive:[10],special:[4]},base=s.baseLength??s.questions.length;
 if(!Number.isInteger(base)||!counts[s.mode].includes(base/scope.length)||base>s.questions.length||s.questions.length>scope.reduce((n,d)=>n+d.items.length,0))return false;
 const byId=new Map(scope.flatMap(d=>d.items.map(q=>[q.id,{...q,dimension:d.id,group:d.group}])));
 if(new Set(s.questions.map(q=>q?.id)).size!==s.questions.length||!s.questions.every(q=>q&&byId.has(q.id)&&["text","direction","dimension","group"].every(k=>q[k]===byId.get(q.id)[k])))return false;
 if(!scope.every(d=>s.questions.slice(0,base).filter(q=>q.dimension===d.id).length===base/scope.length))return false;
 if(!Number.isInteger(s.index)||s.index<0||s.index>s.questions.length||!s.questions.slice(0,s.index).every(q=>Object.hasOwn(s.answers,q.id)))return false;
 return Object.entries(s.answers).every(([id,v])=>byId.has(id)&&s.questions.some(q=>q.id===id)&&(v===null||SCALE.includes(v)));
}
export function summarizeResults(results){
 return [...new Set(results.map(d=>d.group))].map(group=>{
  const axes=results.filter(d=>d.group===group);
  const asked=axes.reduce((s,d)=>s+d.asked,0),answered=axes.reduce((s,d)=>s+d.answered,0);
  return {group,asked,answered,available:axes.filter(d=>d.score!==null).length,total:axes.length,coverage:asked?Math.round(answered/asked*100):null};
 });
}
export function answerDetails(questions,answers){
 return questions.map(q=>({id:q.id,dimension:q.dimension,text:q.text,direction:q.direction,value:Object.hasOwn(answers,q.id)?answers[q.id]:undefined}));
}

/** Display transform of the existing signed score; never a probability. */
export function endpointScores(score){
 if(score===null)return null;
 if(!Number.isFinite(score)||score<-100||score>100)throw Error("Invalid axis score");
 const right=Math.round((100+score)*5)/10;
 return {left:Math.round((100-right)*10)/10,right};
}

/** Compare only voluntarily answered questionnaire axes to editorial reference directions.
 * Equal eight-anchor profiles; neutral axis = 50 directional agreement; missing is excluded.
 * A low or nearly neutral response is not forced into an ideological label.
 */
export function matchIdeologies(results,profiles,{special=false}={}){
 const valid=results.filter(d=>Number.isFinite(d.score)&&d.score>=-100&&d.score<=100);
 if(special||valid.length<24||new Set(valid.map(d=>d.group)).size<4)return {status:special?"special":"insufficient",matches:[]};
 const byId=new Map(valid.map(d=>[d.id,d]));
 const ranked=profiles.flatMap(p=>{
  const evidence=p.anchors.filter(a=>byId.has(a.axis)).map(a=>{const d=byId.get(a.axis);return {axis:a.axis,direction:a.direction,score:d.score,alignment:d.score*a.direction}});
  if(evidence.length<6)return [];
  const core=p.core??[];
  if(core.some(id=>!evidence.some(e=>e.axis===id&&e.alignment>=25)))return [];
  // Unanswered non-core anchors contribute zero directional alignment, not positive evidence.
  const value=evidence.reduce((s,e)=>s+e.alignment,0)/p.anchors.length;
  const agreement=Math.round((100+value)/2);
  return [{id:p.id,agreement,coverage:evidence.length,total:p.anchors.length,evidence,core,value}];
 }).filter(m=>m.value>=20).sort((a,b)=>b.value-a.value||b.coverage-a.coverage||a.id.localeCompare(b.id));
 if(!ranked.length)return {status:"insufficient",matches:[]};
 const coLeaders=ranked.filter(m=>ranked[0].value-m.value<=6).map(m=>m.id);
 const matches=ranked.map(({value,...m})=>m);
 return {status:"matched",close:coLeaders.length>1,coLeaders,matches:matches.slice(0,Math.max(3,coLeaders.length)),allMatches:matches};
}

/** Historical comparison is deliberately restricted to three fully observed,
 * explicitly documented analogues per thinker. No inferred missing answers.
 */
export function compareThinkers(results,profiles,{special=false}={}){
 const valid=results.filter(d=>Number.isFinite(d.score)&&d.score>=-100&&d.score<=100);
 if(special||valid.length<24||new Set(valid.map(d=>d.group)).size<4)return {status:special?"special":"insufficient",matches:[]};
 const byId=new Map(valid.map(d=>[d.id,d]));
 const ranked=profiles.flatMap(p=>{
  if(p.anchors.length!==3||!p.anchors.every(a=>byId.has(a.axis)))return [];
  const evidence=p.anchors.map(a=>({...a,score:byId.get(a.axis).score,alignment:byId.get(a.axis).score*a.direction}));
  const aligned=evidence.filter(e=>e.alignment>=25).length,opposed=evidence.filter(e=>e.alignment<=-25).length;
  const mean=evidence.reduce((s,e)=>s+e.alignment,0)/3;
  if(aligned<2||mean<25)return [];
  return [{id:p.id,aligned,opposed,total:3,mean,evidence}];
 }).sort((a,b)=>b.aligned-a.aligned||a.opposed-b.opposed||b.mean-a.mean||a.id.localeCompare(b.id));
 if(!ranked.length)return {status:"insufficient",matches:[]};
 const best=ranked[0],tied=ranked.filter(x=>x.aligned===best.aligned&&x.opposed===best.opposed&&Math.abs(x.mean-best.mean)<=5);
 return {status:"matched",close:tied.length>1,coLeaders:tied.map(x=>x.id),matches:ranked.slice(0,Math.max(3,tied.length)),allMatches:ranked};
}

/** Issue references deliberately have no aggregate score or ranking. */
export function compareIssues(results,profiles){
 const byId=new Map(results.filter(d=>Number.isFinite(d.score)&&d.score>=-100&&d.score<=100).map(d=>[d.id,d]));
 return profiles.map(p=>({id:p.id,scope:p.scope,evidence:p.anchors.map(a=>{const d=byId.get(a.axis);const score=d?.score??null;return {...a,score,status:score===null?"missing":score*a.direction>=25?"aligned":score*a.direction<=-25?"opposed":"neutral"}})}));
}

/** Local, explicitly saved summaries. Bump schema/bank when items or scoring change. */
export const HISTORY_BANK="pilot-480-v1", SCORING_VERSION="signed-mean-v1", HISTORY_LIMIT=20;
export const BANK_FINGERPRINT="2f4b1143";
// Non-cryptographic change detector for the canonical item and axis definitions.
export function bankFingerprint(dimensions){
 const canonical=JSON.stringify(dimensions.map(({id,group,name,left,right,items})=>({id,group,name,left,right,items:items.map(({id,text,direction})=>({id,text,direction}))})));
 let hash=2166136261;for(let i=0;i<canonical.length;i++)hash=Math.imul(hash^canonical.charCodeAt(i),16777619)>>>0;
 return hash.toString(16).padStart(8,"0");
}
export function measurementVersion(){return {bank:HISTORY_BANK,scoring:SCORING_VERSION}}
export function compatibleMeasurement(record,version=measurementVersion()){
 return (!Object.hasOwn(record,"bank")||record.bank===version.bank)&&(!Object.hasOwn(record,"scoring")||record.scoring===version.scoring);
}
function validAttemptId(record){return !Object.hasOwn(record,"attemptId")||(typeof record.attemptId==="string"&&/^[a-zA-Z0-9_-]{16,100}$/.test(record.attemptId))}
export function makeHistoryRecord(dimensions,s,id,createdAt,version=measurementVersion()){
 if(!validSession(s,dimensions,version)||s.index!==s.questions.length||typeof id!=="string"||!id||!Number.isFinite(createdAt))throw Error("Invalid completed test");
 const axes=score(sessionScope(dimensions,s),s.questions,s.answers).map(({id,score,asked,answered})=>({id,score,asked,answered}));
 return {id,createdAt,...version,...(s.attemptId?{attemptId:s.attemptId}:{}),mode:s.mode,group:s.mode==="special"?s.group:null,baseLength:s.baseLength??s.questions.length,axes};
}
export function validHistoryRecord(record,dimensions,version=measurementVersion()){
 if(!record||typeof record.id!=="string"||!record.id||record.id.length>100||!Number.isSafeInteger(record.createdAt)||record.createdAt<0||record.createdAt>8640000000000000||record.bank!==version.bank||!compatibleMeasurement(record,version)||!["quick","standard","deep","full","exhaustive","special"].includes(record.mode)||!Array.isArray(record.axes))return false;
 if(!validAttemptId(record)||Object.hasOwn(record,"updatedAt")&&(!Number.isSafeInteger(record.updatedAt)||record.updatedAt<record.createdAt||record.updatedAt>8640000000000000))return false;
 if(record.mode!=="special"&&record.group!==null)return false;
 const scope=sessionScope(dimensions,record),counts={quick:[1],standard:[2],deep:[3,4],full:[6],exhaustive:[10],special:[4]};
 if(!scope.length||record.axes.length!==scope.length||!counts[record.mode].includes(record.baseLength/scope.length))return false;
 const byId=new Map(scope.map(d=>[d.id,d]));
 if(new Set(record.axes.map(a=>a?.id)).size!==scope.length)return false;
 return record.axes.every(a=>a&&byId.has(a.id)&&Number.isInteger(a.asked)&&a.asked>=record.baseLength/scope.length&&a.asked<=byId.get(a.id).items.length&&Number.isInteger(a.answered)&&a.answered>=0&&a.answered<=a.asked&&(a.answered===0?a.score===null:Number.isInteger(a.score)&&a.score>=-100&&a.score<=100));
}
export function readHistory(raw,dimensions){
 if(raw===null)return [];
 const parsed=JSON.parse(raw);
 if(parsed?.schema!==1||!Array.isArray(parsed.records)||parsed.records.length>HISTORY_LIMIT||!parsed.records.every(r=>validHistoryRecord(r,dimensions))||new Set(parsed.records.map(r=>r.id)).size!==parsed.records.length)throw Error("Invalid history");
 return parsed.records;
}
/** An attempt can have one specialist and one general report. Never infer identity from scores. */
export function upsertHistory(records,record,dimensions){
 if(!Array.isArray(records)||!records.every(r=>validHistoryRecord(r,dimensions))||!validHistoryRecord(record,dimensions))throw Error("Invalid history");
 const index=record.attemptId?records.findIndex(r=>r.attemptId===record.attemptId&&r.bank===record.bank&&(r.scoring??SCORING_VERSION)===(record.scoring??SCORING_VERSION)&&r.mode===record.mode&&r.group===record.group&&r.baseLength===record.baseLength):-1;
 if(index>=0){
  const previous=records[index],byId=new Map(previous.axes.map(a=>[a.id,a]));
  const same=record.axes.every(a=>{const b=byId.get(a.id);return b&&a.score===b.score&&a.asked===b.asked&&a.answered===b.answered});
  if(same)return {status:"unchanged",records,id:previous.id};
  const updated={...record,id:previous.id,createdAt:previous.createdAt,updatedAt:Math.max(previous.updatedAt??previous.createdAt,record.createdAt)};
  if(!validHistoryRecord(updated,dimensions))throw Error("Invalid updated history");
  return {status:"updated",records:records.map((r,i)=>i===index?updated:r),id:previous.id};
 }
 if(records.length>=HISTORY_LIMIT)return {status:"full",records};
 if(records.some(r=>r.id===record.id))throw Error("Duplicate archive ID");
 return {status:"created",records:[record,...records],id:record.id};
}
export function compareHistory(previous,current,dimensions,version=measurementVersion()){
 if(!validHistoryRecord(previous,dimensions,version)||!validHistoryRecord(current,dimensions,version)||previous.id===current.id||previous.bank!==current.bank||previous.mode!==current.mode||previous.group!==current.group||previous.baseLength!==current.baseLength)return null;
 const old=new Map(previous.axes.map(a=>[a.id,a])),now=new Map(current.axes.map(a=>[a.id,a]));
 return sessionScope(dimensions,current).map(d=>{
  const a=old.get(d.id),b=now.get(d.id);
  return {id:d.id,group:d.group,name:d.name,previous:a.score,current:b.score,previousAnswered:a.answered,currentAnswered:b.answered,delta:a.score===null||b.score===null?null:b.score-a.score};
 });
}

/** Descriptive comparison only; a changed response count is not a confidence estimate. */
export function historyComparisonSummary(previous,current,dimensions){
 const rows=compareHistory(previous,current,dimensions);if(!rows)return null;
 const old=new Map(previous.axes.map(a=>[a.id,a])),now=new Map(current.axes.map(a=>[a.id,a]));
 const counts={comparable:0,changed:0,unchanged:0,missing:0,coverageChanged:0};
 const axes=rows.map(row=>{const a=old.get(row.id),b=now.get(row.id),coverageChanged=a.asked!==b.asked||a.answered!==b.answered;
  if(coverageChanged)counts.coverageChanged++;
  if(row.delta===null)counts.missing++;else{counts.comparable++;if(row.delta===0)counts.unchanged++;else counts.changed++}
  return {...row,previousAsked:a.asked,currentAsked:b.asked,coverageChanged};
 });
 return {counts,axes};
}
/** History points have no interpolated scores. Only the selected comparable cohort is included. */
export function historyAxisSeries(records,current,axisId,dimensions){
 if(!validHistoryRecord(current,dimensions)||!current.axes.some(a=>a.id===axisId))return [];
 const cohort=new Map([[current.id,current]]);
 for(const r of records)if(compareHistory(r,current,dimensions)!==null)cohort.set(r.id,r);
 return [...cohort.values()].sort((a,b)=>a.createdAt-b.createdAt||a.id.localeCompare(b.id)).map(r=>{
  const a=r.axes.find(a=>a.id===axisId);return {id:r.id,createdAt:r.createdAt,score:a.score,asked:a.asked,answered:a.answered,selected:r.id===current.id};
 });
}

/** Navigation counts include explicit unsure responses, but valid answers do not. */
export function quizProgress(session){
 const total=session.questions.length;
 let answered=0,valid=0,unsure=0,firstUnanswered=-1;
 session.questions.forEach((q,i)=>{
  if(!Object.hasOwn(session.answers,q.id)){if(firstUnanswered<0)firstUnanswered=i;return}
  const value=session.answers[q.id];
  if(value===null){answered++;unsure++}else if(SCALE.includes(value)){answered++;valid++}
 });
 return {total,answered,valid,unsure,remaining:total-answered,percent:total?Math.floor(answered*100/total):0,firstUnanswered};
}

/** Question navigation is derived from the actual responses, never from a guessed progress count. */
export function questionNavigation(session){
 const p=quizProgress(session);
 const limit=p.firstUnanswered<0?p.total-1:p.firstUnanswered;
 return session.questions.map((q,index)=>({index,state:!Object.hasOwn(session.answers,q.id)?"pending":session.answers[q.id]===null?"unsure":"answered",reachable:index<=limit,current:index===session.index}));
}

/** Descriptive overview only: coverage is not confidence, and axes are not aggregated. */
export function reportOverview(results){
 const groups=summarizeResults(results);
 return {asked:groups.reduce((n,g)=>n+g.asked,0),answered:groups.reduce((n,g)=>n+g.answered,0),
  available:groups.reduce((n,g)=>n+g.available,0),total:results.length,
  groups:groups.map(g=>({...g,axes:results.filter(d=>d.group===g.group).map(d=>({
   id:d.id,name:d.name,left:d.left,right:d.right,score:d.score,asked:d.asked,answered:d.answered
  }))}))};
}

/** Compare editorial models on their union of stated anchors. Absence is not opposition. */
export function contrastProfiles(results,first,second){
 const scores=new Map(results.filter(d=>Number.isFinite(d.score)&&d.score>=-100&&d.score<=100).map(d=>[d.id,d.score]));
 const a=new Map(first.anchors.map(x=>[x.axis,x.direction])),b=new Map(second.anchors.map(x=>[x.axis,x.direction]));
 const rows=[...new Set([...a.keys(),...b.keys()])].sort().map(axis=>{
  const left=a.get(axis)??null,right=b.get(axis)??null,score=scores.get(axis)??null;
  const relation=left===null?"second-only":right===null?"first-only":left===right?"shared":"opposed";
  return {axis,first:left,second:right,score,relation,firstCore:(first.core??[]).includes(axis),secondCore:(second.core??[]).includes(axis)};
 });
 const counts=Object.fromEntries(["shared","opposed","first-only","second-only"].map(k=>[k,rows.filter(row=>row.relation===k).length]));
 return {first:first.id,second:second.id,counts,rows,observedOpposed:rows.filter(row=>row.relation==="opposed"&&row.score!==null).length,near:counts.shared>=5&&counts.opposed===0};
}
/** Diagnostic status separates missing, neutral, and contrary evidence. Ranking unchanged. */
export function modelEvidence(results,profile){
 const scores=new Map(results.filter(d=>Number.isFinite(d.score)&&d.score>=-100&&d.score<=100).map(d=>[d.id,d.score]));
 const rows=profile.anchors.map(a=>{
  const score=scores.get(a.axis)??null,alignment=score===null?null:score*a.direction,core=(profile.core??[]).includes(a.axis);
  return {axis:a.axis,direction:a.direction,score,alignment,core,status:alignment===null?"missing":alignment>=25?"aligned":alignment<=-25?"opposed":"neutral"};
 });
 const counts=Object.fromEntries(["aligned","opposed","neutral","missing"].map(k=>[k,rows.filter(row=>row.status===k).length]));
 const coverage=rows.length-counts.missing,value=rows.reduce((sum,row)=>sum+(row.alignment??0),0)/rows.length;
 const corePassed=rows.every(row=>!row.core||row.status==="aligned");
 return {id:profile.id,rows,counts,coverage,total:rows.length,corePassed,passes:coverage>=6&&corePassed&&value>=20};
}

/** Educational cross-index: shared editorial issue references, not intellectual descent. */
export function buildKnowledgeIndex(ideologies,people,ideologyProfiles=[],issueProfiles=[],thinkerProfiles=[]){
 const models=new Map([...ideologyProfiles,...issueProfiles].map(p=>[p.id,p])),thinkers=new Map(thinkerProfiles.map(p=>[p.id,p]));
 const traditions=ideologies.map(e=>({id:e.id,axes:[...new Set([...e.topics,...(models.get(e.id)?.anchors??[]).map(a=>a.axis)])]}));
 const figures=people.map(p=>({id:p.id,axes:[...new Set([...p.claims.map(c=>c.axis),...(thinkers.get(p.id)?.anchors??[]).map(a=>a.axis)])]}));
 const related=(entry,pool)=>pool.filter(x=>x.id!==entry.id).map(x=>({id:x.id,shared:entry.axes.filter(a=>x.axes.includes(a))})).filter(x=>x.shared.length).sort((a,b)=>b.shared.length-a.shared.length||a.id.localeCompare(b.id));
 return {traditions:traditions.map(e=>({...e,related:related(e,traditions),figures:related(e,figures)})),figures:figures.map(e=>({...e,traditions:related(e,traditions)}))};
}

/** Full catalog view. Context claims have no directional interpretation unless explicitly anchored.
 * Missing or out-of-scope scores never become neutral answers. No ranking or aggregate score. */
export function thinkerIssueEvidence(results,people,rankedProfiles=[],limitedProfiles=[]){
 const scores=new Map(results.filter(d=>Number.isFinite(d.score)&&d.score>=-100&&d.score<=100).map(d=>[d.id,d.score]));
 const ranked=new Map(rankedProfiles.map(p=>[p.id,p])),limited=new Map(limitedProfiles.map(p=>[p.id,p]));
 return people.map(p=>{
  const profile=ranked.get(p.id)??limited.get(p.id),tier=ranked.has(p.id)?"ranked":limited.has(p.id)?"limited":"context";
  const anchors=new Map((profile?.anchors??[]).map(a=>[a.axis,a])),claims=new Map(p.claims.map(c=>[c.axis,c.summary]));
  const rows=[...new Set([...claims.keys(),...anchors.keys()])].map(axis=>{
   const score=scores.get(axis)??null,anchor=anchors.get(axis),direction=anchor?.direction??null,alignment=direction===null||score===null?null:score*direction;
   return {axis,score,direction,claim:claims.get(axis)??null,note:anchor?.note??null,status:score===null?"missing":direction===null?"context":alignment>=25?"aligned":alignment<=-25?"opposed":"neutral"};
  });
  return {id:p.id,tier,scope:profile?.scope??null,source:profile?.source??p.source,observed:rows.filter(row=>row.score!==null).length,total:rows.length,rows};
 });
}

/** Filter documented historical practice; no user score or inferred stance. */
export function filterStatespeople(entries,{query="",region="",era="",axis="",localize=value=>value}={}){
 const q=query.trim().toLocaleLowerCase();return entries.filter(p=>(!region||p.region===region)&&(!era||p.era===era)&&(!axis||p.events.some(e=>e.axis===axis))&&(!q||[p.name,p.en,p.region,p.era,p.period,p.role,p.context,p.caveat,...p.events.map(e=>e.summary)].map(localize).join(" ").toLocaleLowerCase().includes(q))).sort((a,b)=>a.year-b.year||a.id.localeCompare(b.id));
}

// Public links never serialize sessions, answers, scores, archives or arbitrary user input.
export function publicRoute(params,collections){
 const language=params.get("lang"),locale=["zh-CN","zh-TW","en"].includes(language)?language:null;
 const requested=params.get("view"),view=["home","library","figures","states","about","atlas"].includes(requested)?requested:"home";
 const id=params.get("id"),entry=collections[view]?.find(x=>x.id===id);
 return {locale,view,id:entry?.id??null};
}
export function publicQuery(route,collections){
 const candidate=new URLSearchParams();candidate.set("lang",route.locale??"zh-CN");candidate.set("view",route.view??"home");if(route.id)candidate.set("id",route.id);
 const safe=publicRoute(candidate,collections),out=new URLSearchParams();if(safe.locale)out.set("lang",safe.locale);if(safe.view!=="home")out.set("view",safe.view);if(safe.id)out.set("id",safe.id);return out.toString();
}

/** Version dispatch keeps each questionnaire's own axis definitions, items and scoring.
 * Only register approved editions in production. Unknown IDs never fall back. */
export function createMeasurementEdition(dimensions,version){
 if(!Array.isArray(dimensions)||!dimensions.length||typeof version?.bank!=="string"||!version.bank||version.scoring!==SCORING_VERSION)throw Error("Unsupported measurement edition");
 const meta=Object.freeze({bank:version.bank,scoring:version.scoring});
 return Object.freeze({version:meta,
  validSession:s=>validSession(s,dimensions,meta),
  validRecord:r=>validHistoryRecord(r,dimensions,meta),
  scoreSession:s=>score(sessionScope(dimensions,s),s.questions,s.answers),
  archive:(s,id,at)=>makeHistoryRecord(dimensions,s,id,at,meta),
  compare:(a,b)=>compareHistory(a,b,dimensions,meta)});
}
export function createMeasurementRegistry(editions,{legacyBank=HISTORY_BANK,activeBank=HISTORY_BANK}={}){
 const byBank=new Map();
 for(const edition of editions){const id=edition.version.bank;if(byBank.has(id))throw Error("Duplicate measurement edition");byBank.set(id,edition)}
 if(!byBank.has(legacyBank)||!byBank.has(activeBank))throw Error("Missing measurement edition");
 function resolve(record){
  if(!record||typeof record!=="object")return null;
  const bank=Object.hasOwn(record,"bank")?record.bank:legacyBank,edition=byBank.get(bank);
  if(!edition)return null;
  if(Object.hasOwn(record,"scoring"))return record.scoring===edition.version.scoring?edition:null;
  return bank===legacyBank?edition:null;
 }
 function validateSession(s){const edition=resolve(s);return Boolean(edition&&edition.validSession(s))}
 function validateRecord(r){const edition=resolve(r);return Boolean(edition&&edition.validRecord(r))}
 function scoreSession(s){const edition=resolve(s);return edition&&edition.validSession(s)?edition.scoreSession(s):null}
 function archive(s,id,at){const edition=resolve(s);return edition&&edition.validSession(s)&&s.index===s.questions.length?edition.archive(s,id,at):null}
 function compare(a,b){const first=resolve(a),second=resolve(b);return first&&first===second&&first.validRecord(a)&&second.validRecord(b)?first.compare(a,b):null}
 function readArchive(raw){
  if(raw===null)return [];
  const parsed=JSON.parse(raw);
  if(parsed?.schema!==1||!Array.isArray(parsed.records)||parsed.records.length>HISTORY_LIMIT||!parsed.records.every(validateRecord)||new Set(parsed.records.map(r=>r.id)).size!==parsed.records.length)throw Error("Invalid history");
  return parsed.records;
 }
 return Object.freeze({active:byBank.get(activeBank).version,resolve,validateSession,validateRecord,scoreSession,archive,compare,readArchive});
}
