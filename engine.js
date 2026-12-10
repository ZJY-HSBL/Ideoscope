export const SCALE=[-3,-2,-1,0,1,2,3];
export function buildQuiz(dimensions,perAxis,random=Math.random){
  if(!Number.isInteger(perAxis)||perAxis<1||perAxis>3)throw Error("Invalid mode");
  const result=dimensions.flatMap(d=>{const items=d.items;const selected=perAxis===1?[items[Math.floor(random()*items.length)]]:items.slice(0,perAxis);return selected.map(q=>({...q,dimension:d.id,group:d.group}));});
  for(let i=result.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}return result;
}
export function score(dimensions,questions,answers){
  return dimensions.map(d=>{
    const assigned=questions.filter(q=>q.dimension===d.id);
    const answered=assigned.filter(q=>typeof answers[q.id]==="number"&&SCALE.includes(answers[q.id]));
    // -3 = strongly agree; +3 = strongly disagree. Agreement with a right-oriented item moves right.
    const total=answered.reduce((sum,q)=>sum-answers[q.id]*q.direction,0);
    return {...d,asked:assigned.length,answered:answered.length,score:answered.length?Math.round(100*total/(3*answered.length)):null};
  });
}
export function validSession(s,dimensions){
  if(!s||!["quick","standard","deep"].includes(s.mode)||!Array.isArray(s.questions)||!s.answers||typeof s.answers!=="object")return false;
  const count={quick:1,standard:2,deep:3}[s.mode],byId=new Map(dimensions.flatMap(d=>d.items.map(q=>[q.id,{...q,dimension:d.id,group:d.group}])));
  if(s.questions.length!==dimensions.length*count||new Set(s.questions.map(q=>q.id)).size!==s.questions.length)return false;
  if(!s.questions.every(q=>byId.has(q.id)&&["text","direction","dimension","group"].every(k=>q[k]===byId.get(q.id)[k])))return false;
  if(!dimensions.every(d=>s.questions.filter(q=>q.dimension===d.id).length===count))return false;
  if(!Number.isInteger(s.index)||s.index<0||s.index>s.questions.length)return false;
  return Object.entries(s.answers).every(([id,v])=>s.questions.some(q=>q.id===id)&&(v===null||SCALE.includes(v)));
}