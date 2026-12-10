import {dimensions,modes,ideologies,people,translate,locales} from "./data.js";
import {buildQuiz,score,validSession,summarizeResults,answerDetails,sessionScope,buildSpecial,followupQuestions} from "./engine.js";
const app=document.querySelector("#app"),key="ideoscope.v0.1.session";
const choices=["非常同意","比较同意","略微同意","中立","略微反对","比较反对","非常反对","不了解 / 无法判断"];
let session=null,view="home",locale="zh-CN",returnToResults=false;
try{const saved=localStorage.getItem("ideoscope.locale");if(locales.includes(saved))locale=saved}catch{}
const tr=value=>translate(value,locale);
const originalNotice="英文界面预览：题目、著作与资料正文尚未译完，保留简体中文原文。";
try{const saved=JSON.parse(localStorage.getItem(key));if(validSession(saved,dimensions))session=saved;}catch{}
function save(){try{if(session)localStorage.setItem(key,JSON.stringify(session));else localStorage.removeItem(key);}catch{}}
function node(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=tr(text);return n}
function button(text,action,cls="outline"){const b=node("button",cls,text);b.type="button";b.onclick=action;return b}
function clear(v){view=v;app.replaceChildren();window.scrollTo(0,0);if(locale==="en")app.append(node("div","note language-notice",originalNotice))}
function home(){clear("home");const hero=node("section","hero");hero.append(node("div","eyebrow","IDEOSCOPE / MULTIDIMENSIONAL VALUES"),node("h1","","思想，不止一条轴。"),node("p","","通过具体政策与价值判断，观察你在经济、制度、权利、文化、国家、外交、社会发展和政治哲学上的观点分布。"));app.append(hero);const grid=node("div","grid");for(const m of modes){const b=button(" ",()=>start(m),"tile");b.replaceChildren(node("strong","",m.title),node("span","",m.perAxis*dimensions.length+" 道题 · 48 个维度"),node("small","",m.description+" →"));grid.append(b)}app.append(grid);const special=node("section","section");special.append(node("h2","","专项测试"),node("p","","选择单个主题，每组6个维度、24题。"));const topics=node("div","grid special-grid");for(const group of new Set(dimensions.map(d=>d.group))){const b=button("",()=>startSpecial(group),"tile");b.append(node("strong","",group),node("span","","24 道题 · 6 个维度"));topics.append(b)}special.append(topics);app.append(special);if(session){const a=node("div","actions");a.append(button(session.index>=session.questions.length?"查看上次结果":"继续上次测试",()=>session.index>=session.questions.length?results():quiz(),"primary"),button("清除本地记录",()=>{session=null;save();home()},"quiet"));app.append(a)}const section=node("section","section");section.append(node("h2","","八大主题"));for(const group of new Set(dimensions.map(d=>d.group)))section.append(node("span","pill",group));section.append(node("div","note","本问卷为未经心理测量验证的探索性工具。结果仅汇总你的回答，不代表政治身份、人格或正式诊断。答题数据仅保存在当前浏览器，不上传。"));const nav=node("div","actions");nav.append(button("浏览政治思想资料库",()=>library(false),"primary"),button("浏览历史人物档案",()=>figures(false)));section.append(nav);app.append(section)}
function start(mode){if(session&&session.index<session.questions.length&&!confirm(tr("开始新测试将替换本地未完成记录。继续？")))return;session={mode:mode.id,questions:buildQuiz(dimensions,mode.perAxis),answers:{},index:0};save();quiz()}
function startSpecial(group){
 if(session&&session.index<session.questions.length&&!confirm(tr("开始专项测试将替换本地未完成记录。继续？")))return;
 session={mode:"special",group,questions:buildSpecial(dimensions,group),answers:{},index:0};save();quiz();
}
function extendSession(extra){
 if(!session||session.index!==session.questions.length||!extra.length)return;
 session={...session,baseLength:session.baseLength??session.questions.length,questions:[...session.questions,...extra]};save();quiz();
}
function quiz(){if(!session)return home();if(session.index>=session.questions.length)return results();clear("quiz");const q=session.questions[session.index],wrap=node("section","quiz"),meta=node("div","meta");meta.append(node("span","eyebrow",q.group),node("span","muted",(session.index+1)+" / "+session.questions.length));const progress=node("div","progress"),bar=node("i");bar.style.width=(session.index/session.questions.length*100)+"%";progress.setAttribute("role","progressbar");progress.setAttribute("aria-valuenow",String(session.index));progress.setAttribute("aria-valuemax",String(session.questions.length));progress.append(bar);wrap.append(meta,progress,node("h2","prompt",q.text));const list=node("div","answers");choices.forEach((label,i)=>{const value=i===7?null:i-3,b=button("",()=>answer(value),"answer");b.append(node("span","",label),node("kbd","",String(i+1)));if(Object.hasOwn(session.answers,q.id)&&session.answers[q.id]===value)b.classList.add("selected");list.append(b)});const actions=node("div","actions"),back=button("← 上一题",()=>{session.index--;save();quiz()});back.disabled=session.index===0;actions.append(back,button("保存并返回首页",home,"quiet"));wrap.append(list,actions);app.append(wrap)}
function answer(value){if(view!=="quiz"||!session||session.index>=session.questions.length)return;session.answers[session.questions[session.index].id]=value;session.index++;save();quiz()}
function signed(n){return n===null?"—":(n>0?"+":"")+n}
function downloadFile(blob,name){
 const url=URL.createObjectURL(blob),a=node("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function renderAxis(d){
 const a=node("div","axis report-axis"),head=node("div","axis-head");
 head.append(node("strong","",d.name),node("span","muted",d.answered+"/"+d.asked+" 题"));a.append(head);
 if(d.score===null){a.append(node("div","empty","资料不足 · 无有效回答"));return a;}
 const labels=node("div","axis-label");labels.append(node("span","",d.left),node("span","axis-score",signed(d.score)),node("span","",d.right));
 const track=node("div","track report-track"),fill=node("div","fill"+(d.score>0?" right":""));fill.style.left=(d.score<0?50+d.score/2:50)+"%";fill.style.width=Math.abs(d.score)/2+"%";track.setAttribute("role","img");track.setAttribute("aria-label",d.name+" "+signed(d.score)+"；负值偏向"+d.left+"，正值偏向"+d.right);
 const dot=node("i","axis-dot");dot.style.left=(50+d.score/2)+"%";track.append(fill,dot);a.append(labels,track);
 if(d.dispersion!==null)a.append(node("div","muted axis-detail","回答离散度 "+d.dispersion+"/100"));
 return a;
}
function exportImage(r){
 const W=1120,H=260+summarizeResults(r).length*420+112,canvas=document.createElement("canvas");canvas.width=W;canvas.height=H;
 const c=canvas.getContext("2d");if(!c){alert(tr("此浏览器无法生成图片，请使用打印功能。"));return}
 c.fillStyle="#f5f4f0";c.fillRect(0,0,W,H);
 function txt(t,x,y,size=20,color="#20342f",weight="400",align="left"){c.font=weight+" "+size+"px system-ui, sans-serif";c.textAlign=align;c.fillStyle=color;c.fillText(tr(t),x,y,align==="left"?W-x-48:x-48);}
 txt("IDEOSCOPE / RESULTS",48,68,20,"#52786d","700");txt("我的政治价值观分布",48,132,48,"#20342f","700");
 const total=r.reduce((n,d)=>n+d.asked,0),valid=r.reduce((n,d)=>n+d.answered,0);
 txt(valid+" / "+total+" 道有效回答 · "+r.length+" 维度 · v0.9.0",48,179,23,"#52645d");
 txt("负值与正值分别对应各轴两端；不代表价值优劣。",48,215,19,"#52645d");
 const groups=summarizeResults(r);
 groups.forEach((g,gi)=>{
  const y=260+gi*420;c.fillStyle="#fffefa";c.fillRect(40,y,W-80,400);txt(g.group,64,y+39,28,"#20342f","700");txt("有效回答 "+g.answered+"/"+g.asked,1056,y+39,20,"#52645d","400","right");
  r.filter(d=>d.group===g.group).forEach((d,i)=>{
   const yy=y+84+i*51;txt(d.name,64,yy,21,"#20342f","600");txt(d.left,320,yy-4,17,"#52645d","400","right");txt(d.right,920,yy-4,17,"#52645d");
   const x=340,w=560;c.fillStyle="#e3e7e1";c.fillRect(x,yy-13,w,12);c.fillStyle="#a5b0a8";c.fillRect(x+w/2,yy-15,1,16);
   if(d.score!==null){const xx=x+w/2+d.score*w/200;c.fillStyle=d.score>0?"#b09662":"#54776b";c.fillRect(Math.min(x+w/2,xx),yy-13,Math.abs(xx-(x+w/2)),12);c.fillStyle="#20342f";c.beginPath();c.arc(xx,yy-7,5,0,Math.PI*2);c.fill();}
   txt(d.score===null?"—":signed(d.score),1056,yy,22,"#20342f","700","right");
  });
 });
 txt("探索性自我报告 · 未经信效度验证 · 缺失回答不计分",48,H-56,20,"#52645d");txt("ideoscope.haishengbulang.cn",48,H-24,19,"#52645d");
 canvas.toBlob(blob=>{if(blob)downloadFile(blob,"ideoscope-report.png");else alert(tr("图片导出失败，请使用打印功能。"))},"image/png");
}
function results(){
 if(!session||session.index<session.questions.length)return home();clear("results");
 const r=score(sessionScope(dimensions,session),session.questions,session.answers),groups=summarizeResults(r),answered=r.reduce((n,d)=>n+d.answered,0),total=session.questions.length,available=r.filter(d=>d.score!==null).length;
 app.append(node("div","eyebrow","RESULTS / 自我报告"),node("h1","","你的价值观分布"),node("p","",groups.length+" 个主题、"+r.length+" 条测量轴。各轴方向仅表示回答倾向，不合成为整体政治立场。"));
 const stats=node("div","report-stats");
 for(const [label,value] of [["有效回答",answered+"/"+total],["有结果的维度",available+"/"+r.length],["未计分回答",String(total-answered)]]){const p=node("div","panel report-stat");p.append(node("span","muted",label),node("strong","",value));stats.append(p)}
 app.append(stats,node("div","note","范围 −100 至 +100；0 表示方向平衡或中立，不等同于没有回答。每轴 1–10 道题，不能据此确定政治身份。"));
 const nav=node("div","actions report-actions");nav.append(button("导出 PNG 长图",()=>exportImage(r),"primary"),button("打印 / 保存 PDF",()=>window.print()),button("导出结果 JSON",()=>downloadFile(new Blob([JSON.stringify({version:"0.9.0",locale,scope:session.mode==="special"?session.group:"all",groups,results:r.map(({id,group,name,left,right,score,asked,answered,dispersion})=>({id,group,name,left,right,score,asked,answered,dispersion}))},null,2)],{type:"application/json"}),"ideoscope-results.json")));app.append(nav);
 const extra=followupQuestions(dimensions,session);
 if(extra.length){const panel=node("section","panel followup-panel");panel.append(node("h2","","可选补测"),node("p","","优先补充有效回答不足或回答离散度较高的议题。本轮追加 "+extra.length+" 道未答题，覆盖 "+new Set(extra.map(q=>q.dimension)).size+" 个维度。这不是置信度评估，原结果仍可直接使用。"),button("追加 "+extra.length+" 道题",()=>extendSession(extra),"primary"));app.append(panel)}
 app.append(node("h2","report-heading","主题总览"));
 const summary=node("div","report-overview");
 const sectionIds=new Map(groups.map((g,i)=>[g.group,"result-group-"+i]));
 for(const g of groups){const b=button("",()=>document.getElementById(sectionIds.get(g.group))?.scrollIntoView({behavior:"smooth",block:"start"}),"tile overview-tile");const meter=node("div","coverage-track"),bar=node("i");bar.style.width=(g.coverage??0)+"%";meter.append(bar);
 b.append(node("strong","",g.group),node("span","",g.available+"/"+g.total+" 轴有结果 · "+g.answered+"/"+g.asked+" 题有效"),meter);summary.append(b)}
 app.append(summary,node("p","muted","总览仅展示回答覆盖情况，不计算主题总体倾向。点击主题查看对应维度。"),node("h2","report-heading",r.length+" 维度详细报告"));
 const grid=node("div","result-grid");const details=answerDetails(session.questions,session.answers);
 for(const g of groups){
  const p=node("section","panel report-group");p.id=sectionIds.get(g.group);p.append(node("h2","",g.group));
  for(const d of r.filter(d=>d.group===g.group)){
   const a=renderAxis(d),detail=node("details","answer-detail"),head=node("summary","muted","查看本轴回答");
   detail.append(head);
   for(const q of details.filter(q=>q.dimension===d.id)){const item=node("div","answer-record");item.append(node("p","",q.text),node("span","muted",q.value===undefined?"未作答":q.value===null?"不了解 / 无法判断":choices[q.value+3]));detail.append(item)}
   a.append(detail);p.append(a);
  }grid.append(p)
 }app.append(grid);
 const actions=node("div","actions");actions.append(button("返回首页",home),button("浏览思想资料及议题对照",()=>library(true),"primary"),button("浏览历史人物观点",()=>figures(true)),button("检查或修改最后一题",()=>{session.index=session.questions.length-1;save();quiz()}));app.append(actions);
}
function axisFilter(){
 const select=node("select","library-input");select.setAttribute("aria-label",tr("相关测试议题"));
 const all=node("option","","全部议题");all.value="";select.append(all);
 for(const group of new Set(dimensions.map(d=>d.group))){const optgroup=node("optgroup");optgroup.label=tr(group);
 for(const d of dimensions.filter(d=>d.group===group)){const opt=node("option","",d.name);opt.value=d.id;optgroup.append(opt)}select.append(optgroup)}
 return select;
}
function library(fromResults=false){
 clear("library");returnToResults=fromResults;
 const complete=session&&session.index>=session.questions.length;
 const own=complete?new Map(score(dimensions,session.questions,session.answers).map(d=>[d.id,d])):null;
 app.append(node("div","eyebrow","LIBRARY / 思想资料"),node("h1","","政治思想资料库"),node("p","",ideologies.length+" 个思想传统与分支 · 按名称或议题浏览。资料为概述而非流派的标准答案。"));
 const controls=node("div","library-controls"),search=node("input","library-input"),select=node("select","library-input");
 search.type="search";search.placeholder=tr("搜索流派、英文名、议题");search.setAttribute("aria-label",tr("搜索流派"));
 select.setAttribute("aria-label",tr("思想类别"));
 for(const family of ["全部类别",...new Set(ideologies.map(e=>e.family))]){const opt=node("option","",family);opt.value=family;select.append(opt)}
 const topicFilter=axisFilter();controls.append(search,select,topicFilter);
 const note=node("div","note",own?"可展开条目查看相关维度的个人答题汇总。并列展示不代表认同、相似度、思想归类或推荐。":"不必答题即可浏览。完成测试后可并列查看相关议题上的个人回答。");
 const count=node("p","muted"),list=node("div","library-list");
 app.append(controls,note,count,list);
 function draw(){const term=search.value.trim().toLocaleLowerCase(),family=select.value;const filtered=ideologies.filter(e=>(family==="全部类别"||e.family===family)&&(!topicFilter.value||e.topics.includes(topicFilter.value))&&[e.name,e.en,e.family,e.summary,...e.topics.map(id=>dimensions.find(d=>d.id===id).name)].map(s=>s+" "+tr(s)).join(" ").toLocaleLowerCase().includes(term));
 count.textContent=tr(filtered.length+" / "+ideologies.length+" 条资料");list.replaceChildren();
 for(const e of filtered){const detail=node("details","panel library-entry"),summary=node("summary","library-title");summary.append(node("strong","",locale==="en"?e.en:e.name),node("span","muted",(locale==="en"?e.name:e.en)+" · "+tr(e.family)));detail.append(summary,node("p","muted",e.period),node("p","",e.summary),node("div","note",e.caveat));
 const link=node("a","source",e.source.title+" · 阅读来源");link.href=e.source.url;link.target="_blank";link.rel="noopener noreferrer";detail.append(link,node("h3","library-topic-title","相关测试议题（编辑关联）"));
 for(const id of e.topics){const d=dimensions.find(x=>x.id===id),row=node("div","topic-row");row.append(node("strong","",d.name),node("span","muted",d.left+" — "+d.right));if(own){const a=own.get(id);row.append(node("span","topic-value",a.score===null?"你的回答：资料不足":"你的回答： "+(a.score>0?"+":"")+a.score+"（"+a.answered+"/"+a.asked+" 道有效回答）"));}detail.append(row)}
 list.append(detail)}
 if(!filtered.length)list.append(node("p","muted","未找到相关资料。"))}
 search.addEventListener("input",draw);select.addEventListener("change",draw);topicFilter.addEventListener("change",draw);draw();app.append(button(fromResults&&complete?"返回测试结果":"返回首页",fromResults&&complete?results:home));
}
function figures(fromResults=false){
 clear("figures");returnToResults=fromResults;
 const complete=session&&session.index>=session.questions.length;
 const own=complete?new Map(score(dimensions,session.questions,session.answers).map(d=>[d.id,d])):null;
 app.append(node("div","eyebrow","FIGURES / 历史思想"),node("h1","","政治思想人物"),node("p","",people.length+" 位历史思想家 · 著作、观点、历史背景及研究来源。"));
 const controls=node("div","library-controls"),search=node("input","library-input"),select=node("select","library-input");
 search.type="search";search.placeholder=tr("搜索姓名、著作、政治议题");search.setAttribute("aria-label",tr("搜索人物"));
 select.setAttribute("aria-label",tr("历史范围"));
 for(const region of ["全部范围",...new Set(people.map(p=>p.region))]){const opt=node("option","",region);opt.value=region;select.append(opt)}
 const topicFilter=axisFilter();controls.append(search,select,topicFilter);
 const count=node("p","muted"),list=node("div","library-list");
 app.append(controls,node("div","note","人物观点是带历史语境的文献摘要，并非人物实际填写过本问卷。相关议题仅用于并列阅读，不计算人物相似度、排名或政治身份。"),count,list);
 function draw(){const term=search.value.trim().toLocaleLowerCase(),region=select.value;
 const filtered=people.filter(p=>(region==="全部范围"||p.region===region)&&(!topicFilter.value||p.claims.some(c=>c.axis===topicFilter.value))&&[p.name,p.en,p.region,p.period,p.work,...p.claims.flatMap(c=>[c.summary,dimensions.find(d=>d.id===c.axis).name])].map(s=>s+" "+tr(s)).join(" ").toLocaleLowerCase().includes(term));
 count.textContent=tr(filtered.length+" / "+people.length+" 位人物");list.replaceChildren();
 for(const p of filtered){const card=node("details","panel library-entry"),head=node("summary","library-title");head.append(node("strong","",locale==="en"?p.en:p.name),node("span","muted",(locale==="en"?p.name:p.en)+" · "+tr(p.period)));card.append(head,node("p","muted",p.region+" · 相关著作："+p.work));
 for(const c of p.claims){const d=dimensions.find(x=>x.id===c.axis),row=node("div","topic-row");row.append(node("strong","",d.name),node("p","figure-statement",c.summary));
 if(own){const a=own.get(d.id);row.append(node("span","muted","现代测试议题："+d.left+" — "+d.right),node("span","topic-value",a.score===null?"你的回答：资料不足":"你的回答： "+(a.score>0?"+":"")+a.score+"（"+a.answered+"/"+a.asked+" 道有效回答）"))}card.append(row)}
 card.append(node("div","note",p.caveat));const link=node("a","source",p.source.title+" · 阅读研究来源");link.href=p.source.url;link.target="_blank";link.rel="noopener noreferrer";card.append(link);list.append(card)}
 if(!filtered.length)list.append(node("p","muted","未找到相关人物。"))}
 search.addEventListener("input",draw);select.addEventListener("change",draw);topicFilter.addEventListener("change",draw);draw();app.append(button(fromResults&&complete?"返回测试结果":"返回首页",fromResults&&complete?results:home));
}
function about(){clear("about");app.append(node("div","eyebrow","METHOD / PRIVACY"),node("h1","","测量说明"),node("p","","当前包含 8 个主题、48 条测量轴、480 道原创试测陈述。采用七级同意量表和独立的无法判断选项。"));const p=node("section","panel");p.append(node("h2","","方法"),node("p","","每项陈述标注方向，反向题转换后，按每轴有效回答计算均值并映射至 −100 至 +100。轴之间不合并为整体左右翼分数。题目方向与两端定义均可在开源数据文件中查看。"),node("p","","当前尚无代表性样本、信度或效度验证；每轴题量有限。标准、深度和完整模式使用等量的双向题目；离散度为方向转换后的回答标准差，不是置信度或信度。思想资料库提供文献摘要、相关议题和历史局限；不计算流派相似度、不自动判定身份。历史人物档案提供分议题著作观点、研究来源与历史局限，不为人物编造现代问卷答案。专项测试只覆盖一个主题。可选补测按有效回答数和离散度排序，优先补足正反向题；这是规则式选题而非 IRT 测量。题目源自项目原创撰写，参考题库设计方向见开源仓库的 SOURCES.md。"),node("h2","","隐私"),node("p","","网站没有账号、后端、分析追踪或外部脚本。测试进度只存本地，可在首页清除。"));app.append(p,button("返回首页",home))}
function applyLocale(){
 document.documentElement.lang=locale;
 document.title="Ideoscope · "+tr("政治价值观测试");
 for(const [id,label] of [["library","思想资料"],["figures","人物"],["about","测量说明"]])document.getElementById(id).textContent=tr(label);
 document.getElementById("footer-label").textContent="Ideoscope / v0.9.0 · "+tr("开源测试")+" · ";
 const picker=document.getElementById("locale");picker.value=locale;picker.setAttribute("aria-label",tr("语言"));
}
document.getElementById("locale").addEventListener("change",e=>{
 if(!locales.includes(e.target.value))return;
 locale=e.target.value;try{localStorage.setItem("ideoscope.locale",locale)}catch{}
 applyLocale();
 if(view==="quiz")quiz();else if(view==="results")results();else if(view==="library")library(returnToResults);else if(view==="figures")figures(returnToResults);else if(view==="about")about();else home();
});
applyLocale();
document.querySelector("#about").onclick=about;document.querySelector("#library").onclick=()=>library(false);document.querySelector("#figures").onclick=()=>figures(false);document.querySelector(".brand").onclick=e=>{e.preventDefault();home()};
document.addEventListener("keydown",e=>{if(view==="quiz"&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&/^[1-8]$/.test(e.key)&&!e.repeat){e.preventDefault();const i=Number(e.key)-1;answer(i===7?null:i-3)}});
home();