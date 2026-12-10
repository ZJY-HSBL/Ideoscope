export const SCALE=[-3,-2,-1,0,1,2,3];
export function shuffled(list,random=Math.random){const copy=[...list];for(let i=copy.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}return copy;}
export function buildQuiz(dimensions,perAxis,random=Math.random){
 if(![1,2,4,6].includes(perAxis))throw Error("Invalid mode");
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
export function validSession(s,dimensions){
 if(!s||!["quick","standard","deep","full"].includes(s.mode)||!Array.isArray(s.questions)||!s.answers||typeof s.answers!=="object"||Array.isArray(s.answers))return false;
 const counts={quick:[1],standard:[2],deep:[3,4],full:[6]},count=s.questions.length/dimensions.length;
 const byId=new Map(dimensions.flatMap(d=>d.items.map(q=>[q.id,{...q,dimension:d.id,group:d.group}])));
 if(!counts[s.mode].includes(count)||new Set(s.questions.map(q=>q?.id)).size!==s.questions.length)return false;
 if(!s.questions.every(q=>q&&byId.has(q.id)&&["text","direction","dimension","group"].every(k=>q[k]===byId.get(q.id)[k])))return false;
 if(!dimensions.every(d=>s.questions.filter(q=>q.dimension===d.id).length===count))return false;
 if(!Number.isInteger(s.index)||s.index<0||s.index>s.questions.length)return false;
 if(!s.questions.slice(0,s.index).every(q=>Object.hasOwn(s.answers,q.id)))return false;
 return Object.entries(s.answers).every(([id,v])=>s.questions.some(q=>q.id===id)&&(v===null||SCALE.includes(v)));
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
