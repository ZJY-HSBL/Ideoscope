import {dimensions,translate} from "../data.js";
import {pathToFileURL} from "node:url";

const normalize=text=>text.normalize("NFKC").toLowerCase().replace(/[\p{P}\p{Z}\s]/gu,"");
const markerRules=[
 ["concession",/即使|哪怕/,/\b(?:even|despite|regardless|although)\b/i],
 ["restriction",/只有/,/\bonly\b/i],
 ["obligation",/必须|不得/,/\b(?:must|required|mandatory|have to|necessary|shall|may not|prohibited|cannot|not be allowed)\b/i],
 ["negation",/不应|不得|不宜|无需|不必|没有必要/,/\b(?:not|no|never|without|avoid|needn't|unnecessary|unjustified|rather than|cannot)\b/i]
];
const wordingRules=[
 ["absolute-marker",/绝对|一律|任何情况下|无论何时|始终|永远|完全禁止|全部禁止|唯一|不惜一切/],
 ["evaluative-marker",/形式上|程序形式|所谓|盲目|落后|先进|邪恶|愚蠢|理所当然|显然/],
 ["compound-marker",/同时应|并且应|还应|且应|并应/]
];
export function screenBilingual(bank,localize){
 const missing=[],duplicates=[],duplicateIds=[],unbalancedAxes=[],markerCandidates=[],wordingCandidates=[],axes=[],seen=new Map(),ids=new Set();
 let questions=0;
 for(const axis of bank){
  const counts={id:axis.id,left:0,right:0,validEnglish:0};
  for(const item of axis.items){
   questions++;if(ids.has(item.id))duplicateIds.push(item.id);ids.add(item.id);
   if(item.direction===-1)counts.left++;else if(item.direction===1)counts.right++;
   const zh=item.text,en=localize(zh,"en");
   if(typeof en!=="string"||en.trim().length<=10||/\p{Script=Han}/u.test(en)||en===zh){missing.push(item.id);continue}
   counts.validEnglish++;
   const key=normalize(en);
   if(seen.has(key))duplicates.push([seen.get(key),item.id]);else seen.set(key,item.id);
   const markers=markerRules.filter(([,z,e])=>z.test(zh)&&!e.test(en)).map(([name])=>name);
   const wording=wordingRules.filter(([,z])=>z.test(zh)).map(([name])=>name);
   const row={id:item.id,axis:axis.id,direction:item.direction,zh,en};
   if(markers.length)markerCandidates.push({...row,flags:markers});
   if(wording.length)wordingCandidates.push({...row,flags:wording});
  }
  if(counts.left!==5||counts.right!==5||axis.items.length!==10)unbalancedAxes.push(axis.id);
  axes.push(counts);
 }
 return {questions,axes,missing,duplicates,duplicateIds,unbalancedAxes,markerCandidates,wordingCandidates,notice:"Lexical editorial screening only; no semantic, neutrality or psychometric certification."};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const report=screenBilingual(dimensions,translate);console.log(JSON.stringify(report,null,2));
 if(report.missing.length||report.duplicates.length||report.duplicateIds.length||report.unbalancedAxes.length)process.exitCode=1;
}
