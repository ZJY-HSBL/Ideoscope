export const SCALE=[-3,-2,-1,0,1,2,3];
export function shuffled(list,random=Math.random){const copy=[...list];for(let i=copy.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}return copy;}
export function buildQuiz(dimensions,perAxis,random=Math.random){
 if(![1,2,4,6,10].includes(perAxis))throw Error("Invalid mode");
 const result=dimensions.flatMap(d=>{
   const left=shuffled(d.items.filter(q=>q.direction===-1),random),right=shuffled(d.items.filter(q=>q.direction===1),random);
   const selected=perAxis===1?[random()<0.5?left[0]:right[0]]:[...left.slice(0,perAxis/2),...right.slice(0,perAxis/2)];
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
export function followupQuestions(dimensions,s,random=Math.random,maxAxes=6){
 if(s.index!==s.questions.length||!Number.isInteger(maxAxes)||maxAxes<1||maxAxes>6)return [];
 const scope=sessionScope(dimensions,s),used=new Set(s.questions.map(q=>q.id));
 const candidates=score(scope,s.questions,s.answers).filter(d=>d.items.some(q=>!used.has(q.id))&&(d.answered<4||(d.dispersion!==null&&d.dispersion>=50))).sort((a,b)=>a.answered-b.answered||(b.dispersion??0)-(a.dispersion??0)||a.id.localeCompare(b.id));
 return shuffled(candidates.slice(0,maxAxes).flatMap(d=>{
  const prev=s.questions.filter(q=>q.dimension===d.id),left=prev.filter(q=>q.direction===-1).length,right=prev.length-left;
  const pool=shuffled(d.items.filter(q=>!used.has(q.id)),random);
  return (left<right?[-1]:right<left?[1]:[-1,1]).map(v=>pool.find(q=>q.direction===v)).filter(Boolean).map(q=>({...q,dimension:d.id,group:d.group}));
 }),random);
}
export function validSession(s,dimensions){
 if(!s||!["quick","standard","deep","full","exhaustive","special"].includes(s.mode)||!Array.isArray(s.questions)||!s.answers||typeof s.answers!=="object"||Array.isArray(s.answers))return false;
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
