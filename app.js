import {dimensions,modes,ideologies,people} from "./data.js";
import {buildQuiz,score,validSession} from "./engine.js";
const app=document.querySelector("#app"),key="ideoscope.v0.1.session";
const choices=["非常同意","比较同意","略微同意","中立","略微反对","比较反对","非常反对","不了解 / 无法判断"];
let session=null,view="home";
try{const saved=JSON.parse(localStorage.getItem(key));if(validSession(saved,dimensions))session=saved;}catch{}
function save(){try{if(session)localStorage.setItem(key,JSON.stringify(session));else localStorage.removeItem(key);}catch{}}
function node(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}
function button(text,action,cls="outline"){const b=node("button",cls,text);b.type="button";b.onclick=action;return b}
function clear(v){view=v;app.replaceChildren();window.scrollTo(0,0)}
function home(){clear("home");const hero=node("section","hero");hero.append(node("div","eyebrow","IDEOSCOPE / MULTIDIMENSIONAL VALUES"),node("h1","","思想，不止一条轴。"),node("p","","通过具体政策与价值判断，观察你在经济、制度、权利、文化、国家、外交、社会发展和政治哲学上的观点分布。"));app.append(hero);const grid=node("div","grid");for(const m of modes){const b=button(" ",()=>start(m),"tile");b.replaceChildren(node("strong","",m.title),node("span","",m.perAxis*dimensions.length+" 道题 · 48 个维度"),node("small","",m.description+" →"));grid.append(b)}app.append(grid);if(session){const a=node("div","actions");a.append(button(session.index>=session.questions.length?"查看上次结果":"继续上次测试",()=>session.index>=session.questions.length?results():quiz(),"primary"),button("清除本地记录",()=>{session=null;save();home()},"quiet"));app.append(a)}const section=node("section","section");section.append(node("h2","","八大主题"));for(const group of new Set(dimensions.map(d=>d.group)))section.append(node("span","pill",group));section.append(node("div","note","本问卷为未经心理测量验证的探索性工具。结果仅汇总你的回答，不代表政治身份、人格或正式诊断。答题数据仅保存在当前浏览器，不上传。"));const nav=node("div","actions");nav.append(button("浏览政治思想资料库",()=>library(false),"primary"),button("浏览历史人物档案",()=>figures(false)));section.append(nav);app.append(section)}
function start(mode){if(session&&session.index<session.questions.length&&!confirm("开始新测试将替换本地未完成记录。继续？"))return;session={mode:mode.id,questions:buildQuiz(dimensions,mode.perAxis),answers:{},index:0};save();quiz()}
function quiz(){if(!session)return home();if(session.index>=session.questions.length)return results();clear("quiz");const q=session.questions[session.index],wrap=node("section","quiz"),meta=node("div","meta");meta.append(node("span","eyebrow",q.group),node("span","muted",(session.index+1)+" / "+session.questions.length));const progress=node("div","progress"),bar=node("i");bar.style.width=(session.index/session.questions.length*100)+"%";progress.setAttribute("role","progressbar");progress.setAttribute("aria-valuenow",String(session.index));progress.setAttribute("aria-valuemax",String(session.questions.length));progress.append(bar);wrap.append(meta,progress,node("h2","prompt",q.text));const list=node("div","answers");choices.forEach((label,i)=>{const value=i===7?null:i-3,b=button("",()=>answer(value),"answer");b.append(node("span","",label),node("kbd","",String(i+1)));if(Object.hasOwn(session.answers,q.id)&&session.answers[q.id]===value)b.classList.add("selected");list.append(b)});const actions=node("div","actions"),back=button("← 上一题",()=>{session.index--;save();quiz()});back.disabled=session.index===0;actions.append(back,button("保存并返回首页",home,"quiet"));wrap.append(list,actions);app.append(wrap)}
function answer(value){if(view!=="quiz"||!session||session.index>=session.questions.length)return;session.answers[session.questions[session.index].id]=value;session.index++;save();quiz()}
function results(){if(!session)return home();clear("results");const r=score(dimensions,session.questions,session.answers),answered=r.reduce((n,d)=>n+d.answered,0);app.append(node("div","eyebrow","RESULTS / 自我报告"),node("h1","","你的价值观分布"),node("p","",answered+" 道有效回答 / "+session.questions.length+" 道题 · 未知选项不计分"),node("div","note","分数为答题方向的描述性汇总，范围 −100 至 +100。两端并非价值优劣，0 表示回答净方向平衡或中立；未作答与中立分开。每轴 1–6 道题，不宜据此确定政治身份。"));const grid=node("div","result-grid");for(const group of new Set(r.map(d=>d.group))){const p=node("section","panel");p.append(node("h2","",group));for(const d of r.filter(d=>d.group===group)){const a=node("div","axis"),h=node("div","axis-head");h.append(node("span","",d.name),node("span","muted",d.answered+"/"+d.asked+" 题"));a.append(h);if(d.score===null){a.append(node("div","empty","资料不足"));}else{const track=node("div","track"),fill=node("div","fill"+(d.score>0?" right":""));fill.style.left=(d.score<0?50+d.score/2:50)+"%";fill.style.width=Math.abs(d.score)/2+"%";track.setAttribute("aria-label",d.name+" "+d.score);track.append(fill);const labels=node("div","axis-label");labels.append(node("span","",d.left),node("span","",String(d.score)),node("span","",d.right));a.append(track,labels);if(d.dispersion!==null){a.append(node('div','muted axis-detail','回答离散度：'+d.dispersion+'/100（仅描述回答差异）'));}}p.append(a)}grid.append(p)}app.append(grid);const actions=node("div","actions");actions.append(button("返回首页",home),button("浏览思想资料及议题对照",()=>library(true),"primary"),button("浏览历史人物观点",()=>figures(true)),button("打印 / 保存 PDF",()=>window.print(),"primary"),button("导出匿名结果",()=>{const data={version:"0.4.0",results:r.map(({id,group,name,left,right,score,asked,answered,dispersion})=>({id,group,name,left,right,score,asked,answered,dispersion}))};const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));const link=node("a");link.href=url;link.download="ideoscope-results.json";link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}));app.append(actions)}
function library(fromResults=false){
 clear("library");
 const complete=session&&session.index>=session.questions.length;
 const own=complete?new Map(score(dimensions,session.questions,session.answers).map(d=>[d.id,d])):null;
 app.append(node("div","eyebrow","LIBRARY / 思想资料"),node("h1","","政治思想资料库"),node("p","","26 个思想传统与分支 · 按名称或议题浏览。资料为概述而非流派的标准答案。"));
 const controls=node("div","library-controls"),search=node("input","library-input"),select=node("select","library-input");
 search.type="search";search.placeholder="搜索流派、英文名、议题";search.setAttribute("aria-label","搜索流派");
 select.setAttribute("aria-label","思想类别");
 for(const family of ["全部类别",...new Set(ideologies.map(e=>e.family))]){const opt=node("option","",family);opt.value=family;select.append(opt)}
 controls.append(search,select);
 const note=node("div","note",own?"可展开条目查看相关维度的个人答题汇总。并列展示不代表认同、相似度、思想归类或推荐。":"不必答题即可浏览。完成测试后可并列查看相关议题上的个人回答。");
 const count=node("p","muted"),list=node("div","library-list");
 app.append(controls,note,count,list);
 function draw(){const term=search.value.trim().toLocaleLowerCase(),family=select.value;const filtered=ideologies.filter(e=>(family==="全部类别"||e.family===family)&&[e.name,e.en,e.family,e.summary,...e.topics.map(id=>dimensions.find(d=>d.id===id).name)].join(" ").toLocaleLowerCase().includes(term));
 count.textContent=filtered.length+" / "+ideologies.length+" 条资料";list.replaceChildren();
 for(const e of filtered){const detail=node("details","panel library-entry"),summary=node("summary","library-title");summary.append(node("strong","",e.name),node("span","muted",e.en+" · "+e.family));detail.append(summary,node("p","muted",e.period),node("p","",e.summary),node("div","note",e.caveat));
 const link=node("a","source",e.source.title+" · 阅读来源");link.href=e.source.url;link.target="_blank";link.rel="noopener noreferrer";detail.append(link,node("h3","library-topic-title","相关测试议题（编辑关联）"));
 for(const id of e.topics){const d=dimensions.find(x=>x.id===id),row=node("div","topic-row");row.append(node("strong","",d.name),node("span","muted",d.left+" — "+d.right));if(own){const a=own.get(id);row.append(node("span","topic-value",a.score===null?"你的回答：资料不足":"你的回答： "+(a.score>0?"+":"")+a.score+"（"+a.answered+"/"+a.asked+" 道有效回答）"));}detail.append(row)}
 list.append(detail)}
 if(!filtered.length)list.append(node("p","muted","未找到相关资料。"))}
 search.addEventListener("input",draw);select.addEventListener("change",draw);draw();app.append(button(fromResults&&complete?"返回测试结果":"返回首页",fromResults&&complete?results:home));
}
function figures(fromResults=false){
 clear("figures");
 const complete=session&&session.index>=session.questions.length;
 const own=complete?new Map(score(dimensions,session.questions,session.answers).map(d=>[d.id,d])):null;
 app.append(node("div","eyebrow","FIGURES / 历史思想"),node("h1","","政治思想人物"),node("p","",people.length+" 位历史思想家 · 著作、观点、历史背景及研究来源。"));
 const controls=node("div","library-controls"),search=node("input","library-input"),select=node("select","library-input");
 search.type="search";search.placeholder="搜索姓名、著作、政治议题";search.setAttribute("aria-label","搜索人物");
 select.setAttribute("aria-label","历史范围");
 for(const region of ["全部范围",...new Set(people.map(p=>p.region))]){const opt=node("option","",region);opt.value=region;select.append(opt)}
 controls.append(search,select);
 const count=node("p","muted"),list=node("div","library-list");
 app.append(controls,node("div","note","人物观点是带历史语境的文献摘要，并非人物实际填写过本问卷。相关议题仅用于并列阅读，不计算人物相似度、排名或政治身份。"),count,list);
 function draw(){const term=search.value.trim().toLocaleLowerCase(),region=select.value;
 const filtered=people.filter(p=>(region==="全部范围"||p.region===region)&&[p.name,p.en,p.region,p.period,p.work,...p.claims.flatMap(c=>[c.summary,dimensions.find(d=>d.id===c.axis).name])].join(" ").toLocaleLowerCase().includes(term));
 count.textContent=filtered.length+" / "+people.length+" 位人物";list.replaceChildren();
 for(const p of filtered){const card=node("details","panel library-entry"),head=node("summary","library-title");head.append(node("strong","",p.name),node("span","muted",p.en+" · "+p.period));card.append(head,node("p","muted",p.region+" · 相关著作："+p.work));
 for(const c of p.claims){const d=dimensions.find(x=>x.id===c.axis),row=node("div","topic-row");row.append(node("strong","",d.name),node("p","figure-statement",c.summary));
 if(own){const a=own.get(d.id);row.append(node("span","muted","现代测试议题："+d.left+" — "+d.right),node("span","topic-value",a.score===null?"你的回答：资料不足":"你的回答： "+(a.score>0?"+":"")+a.score+"（"+a.answered+"/"+a.asked+" 道有效回答）"))}card.append(row)}
 card.append(node("div","note",p.caveat));const link=node("a","source",p.source.title+" · 阅读研究来源");link.href=p.source.url;link.target="_blank";link.rel="noopener noreferrer";card.append(link);list.append(card)}
 if(!filtered.length)list.append(node("p","muted","未找到相关人物。"))}
 search.addEventListener("input",draw);select.addEventListener("change",draw);draw();app.append(button(fromResults&&complete?"返回测试结果":"返回首页",fromResults&&complete?results:home));
}
function about(){clear("about");app.append(node("div","eyebrow","METHOD / PRIVACY"),node("h1","","测量说明"),node("p","","当前包含 8 个主题、48 条测量轴、288 道原创试测陈述。采用七级同意量表和独立的无法判断选项。"));const p=node("section","panel");p.append(node("h2","","方法"),node("p","","每项陈述标注方向，反向题转换后，按每轴有效回答计算均值并映射至 −100 至 +100。轴之间不合并为整体左右翼分数。题目方向与两端定义均可在开源数据文件中查看。"),node("p","","当前尚无代表性样本、信度或效度验证；每轴题量有限。标准、深度和完整模式使用等量的双向题目；离散度为方向转换后的回答标准差，不是置信度或信度。思想资料库提供文献摘要、相关议题和历史局限；不计算流派相似度、不自动判定身份。历史人物档案提供分议题著作观点、研究来源与历史局限，不为人物编造现代问卷答案。题目源自项目原创撰写，参考题库设计方向见开源仓库的 SOURCES.md。"),node("h2","","隐私"),node("p","","网站没有账号、后端、分析追踪或外部脚本。测试进度只存本地，可在首页清除。"));app.append(p,button("返回首页",home))}
document.querySelector("#about").onclick=about;document.querySelector("#library").onclick=()=>library(false);document.querySelector("#figures").onclick=()=>figures(false);document.querySelector(".brand").onclick=e=>{e.preventDefault();home()};
document.addEventListener("keydown",e=>{if(view==="quiz"&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&/^[1-8]$/.test(e.key)&&!e.repeat){e.preventDefault();const i=Number(e.key)-1;answer(i===7?null:i-3)}});
home();