import {dimensions,modes,ideologies,people,translate,locales,ideologyProfiles,thinkerProfiles,portraits,issueProfiles,limitedThinkerProfiles,statespeople} from "./data.js?v=0.57.0";
import {buildQuiz,score,validSession,summarizeResults,answerDetails,sessionScope,buildSpecial,followupQuestions,endpointScores,matchIdeologies,compareThinkers,compareIssues,makeHistoryRecord,readHistory,compareHistory,HISTORY_LIMIT,quizProgress,reportOverview,contrastProfiles,modelEvidence,buildKnowledgeIndex,thinkerIssueEvidence,filterStatespeople,publicRoute,publicQuery,measurementVersion,expandSpecialSession,historyComparisonSummary,historyAxisSeries,upsertHistory,questionNavigation,createMeasurementEdition,createMeasurementRegistry} from "./engine.js?v=0.57.0";
const measurements=createMeasurementRegistry([createMeasurementEdition(dimensions,measurementVersion())]);
const app=document.querySelector("#app"),key="ideoscope.v0.1.session";
const historyKey="ideoscope.history.v1";
let historySelected=null;
const choices=["非常同意","比较同意","略微同意","中立","略微反对","比较反对","非常反对","不了解 / 无法判断"];
let session=null,view="home",locale="zh-CN",returnToResults=false,theme="system",showQuestionMap=false,storageOK=true;
try{const saved=localStorage.getItem("ideoscope.locale");if(locales.includes(saved))locale=saved}catch{}
try{const saved=localStorage.getItem("ideoscope.theme");if(["system","light","dark"].includes(saved))theme=saved}catch{}
const collections={library:ideologies,figures:people,states:statespeople};
const initialRoute=publicRoute(new URLSearchParams(location.search),collections);
let restoringRoute=true;
if(initialRoute.locale)locale=initialRoute.locale;
const tr=value=>translate(value,locale);
const searchText=value=>[value,translate(value,"en"),translate(value,"zh-TW")].filter(Boolean).join(" ");
const originalNotice="英文测评和资料提供英文译文；外部文献链接可能使用原始语言。翻译尚未经独立双语校订及跨语言测量验证。";
function newAttemptId(){return crypto.randomUUID?.()??Array.from(crypto.getRandomValues(new Uint32Array(4)),v=>v.toString(16).padStart(8,"0")).join("")}
function identifySession(s){return s.attemptId?s:{...s,attemptId:newAttemptId()}}
let blockedSessionRaw=null;
try{const raw=localStorage.getItem(key);if(raw!==null){blockedSessionRaw=raw;const saved=JSON.parse(raw);if(measurements.validateSession(saved)){session=identifySession(saved);blockedSessionRaw=null;if(!saved.attemptId)save()}}}catch{}
try{localStorage.setItem("ideoscope.storage-check","1");localStorage.removeItem("ideoscope.storage-check")}catch{storageOK=false}
function save(){try{if(session)localStorage.setItem(key,JSON.stringify(session));else localStorage.removeItem(key);storageOK=true;blockedSessionRaw=null;return true}catch{storageOK=false;return false}}
function backupSession(){if(!session)return;downloadFile(new Blob([JSON.stringify({format:"ideoscope-session",schema:1,session},null,2)],{type:"application/json"}),"ideoscope-backup.json")}
function chooseBackup(){
 const input=node("input");input.type="file";input.accept=".json,application/json";
 input.addEventListener("change",async()=>{const file=input.files?.[0];if(!file)return;
  try{
   if(file.size>1024*1024)throw Error("size");
   const backup=JSON.parse(await file.text());
   if(backup.format!=="ideoscope-session"||backup.schema!==1||!measurements.validateSession(backup.session))throw Error("format");
   if((session||blockedSessionRaw!==null)&&!confirm(tr("恢复备份将替换当前答题记录。继续？")))return;
   session=identifySession(backup.session);showQuestionMap=false;save();if(session.index===session.questions.length)results();else quiz();
  }catch{alert(tr("无法恢复：文件不是有效的 Ideoscope 答题备份。当前记录未被替换。"))}
 });input.click();
}
function storageWarning(){const n=node("div","storage-warning");n.setAttribute("role","status");n.append(node("p","","浏览器无法保存答题记录。关闭或刷新页面可能丢失进度。"));if(session)n.append(button("备份答题记录",backupSession,"outline"));return n}
function getHistory(){try{return measurements.readArchive(localStorage.getItem(historyKey))}catch{return null}}
function writeHistory(records){try{if(records.length)localStorage.setItem(historyKey,JSON.stringify({schema:1,records}));else localStorage.removeItem(historyKey);return true}catch{return false}}
function recordTitle(record){return record.mode==="special"?tr(record.group):tr(modes.find(m=>m.id===record.mode)?.title??"综合测试")}
function dateLabel(value){return new Intl.DateTimeFormat(locale,{dateStyle:"medium",timeStyle:"short"}).format(value)}
function totals(record){return record.axes.reduce((acc,a)=>({asked:acc.asked+a.asked,answered:acc.answered+a.answered}),{asked:0,answered:0})}
function historySave(control,status){
 const records=getHistory();
 if(records===null){status.textContent=tr("无法读取本地档案，请检查浏览器存储或在测评档案中清除损坏记录。");return}
 try{
  const record=measurements.archive(session,newAttemptId(),Date.now());if(!record)throw Error("Invalid completed test");const result=upsertHistory(records,record,dimensions);
  if(result.status==="full"){status.textContent=tr("档案已满（20份），请先删除不需要的记录。");return}
  if(result.status!=="unchanged"&&!writeHistory(result.records))throw Error("storage");
  historySelected=result.id;control.disabled=true;status.textContent=tr(result.status==="unchanged"?"本次测评已保存，无需重复保存。":result.status==="updated"?"已更新本次测评档案。":"已保存至本机测评档案。");
 }catch{status.textContent=tr("保存失败，当前测试结果未受影响。")}
}
function historyPage(){
 clear("history");const head=node("div","page-title");head.append(node("h1","","测评档案"),node("p","muted","仅本机保存的分数摘要；不含逐题答案，不上传服务器。"));app.append(head);
 const records=getHistory(),panel=node("section","panel history-panel");
 const clearAll=()=>{if(!confirm(tr("确定删除全部测评档案？此操作不可撤销。")))return;if(writeHistory([])){historySelected=null;historyPage()}else alert(tr("无法删除本地档案。"))};
 if(records===null){panel.append(node("p","","无法读取本地档案，请检查浏览器存储或在测评档案中清除损坏记录。"),button("导出原始档案",()=>{try{const raw=localStorage.getItem(historyKey);if(raw!==null)downloadFile(new Blob([raw],{type:"application/json"}),"ideoscope-history-raw.json")}catch{alert(tr("无法读取本地档案。"))}},"outline"),button("清除全部档案",clearAll));app.append(panel,button("返回首页",home));return}
 const top=node("div","history-head");top.append(node("h2","","已保存的测试"),node("span","muted",String(records.length)+" / "+HISTORY_LIMIT));
 if(records.length)top.append(button("导出测评档案",()=>{const latest=getHistory();if(latest!==null)downloadFile(new Blob([JSON.stringify({schema:1,records:latest},null,2)],{type:"application/json"}),"ideoscope-history.json");else alert(tr("无法读取本地档案。"))},"outline"),button("清除全部档案",clearAll,"quiet"));panel.append(top);
 if(!records.length){panel.append(node("p","muted","暂无档案。完成测试后，可在结果页主动保存。"));app.append(panel,button("返回首页",home));return}
 const list=node("div","history-list"),detail=node("section","panel history-detail");
 const selectRecord=id=>{historySelected=id;drawDetail();for(const row of list.querySelectorAll(".history-open"))row.setAttribute("aria-pressed",String(row.dataset.id===id))};
 for(const record of records){
  const row=node("div","history-row"),open=button("",()=>selectRecord(record.id),"history-open");open.dataset.id=record.id;
  const count=totals(record);open.append(node("strong","",recordTitle(record)),node("span","muted",dateLabel(record.createdAt)+" · "+count.answered+"/"+count.asked));
  row.append(open,button("删除",()=>{if(confirm(tr("确定删除这份测评档案？"))){const latest=getHistory();if(latest&&writeHistory(latest.filter(r=>r.id!==record.id))){historySelected=null;historyPage()}else alert(tr("无法删除本地档案。"))}},"quiet"));list.append(row);
 }
 function drawDetail(){
  const record=records.find(r=>r.id===historySelected)||records[0];historySelected=record.id;detail.replaceChildren();
  detail.append(node("h2","",recordTitle(record)),node("p","muted",tr("首次保存")+" · "+dateLabel(record.createdAt)),...(record.updatedAt!==undefined?[node("p","muted",tr("最后更新")+" · "+dateLabel(record.updatedAt))]:[]),node("p","small-print",tr("题库版本")+" "+record.bank+" · "+tr("计分版本")+" "+(record.scoring??measurementVersion().scoring)),node("p","small-print","分数范围 −100 至 +100；空缺表示没有有效回答。"));
  const select=node("select","library-input");select.setAttribute("aria-label",tr("选择对比档案"));
  const empty=node("option","","不对比");empty.value="";select.append(empty);
  for(const previous of records.filter(r=>r.createdAt<=record.createdAt&&compareHistory(r,record,dimensions)!==null)){const o=node("option","",dateLabel(previous.createdAt)+" · "+recordTitle(previous));o.value=previous.id;select.append(o)}
  const rows=node("div","history-axes"),label=node("label","history-compare");label.append(node("span","","选择对比档案"),select);
  const summary=node("div","history-compare-summary"),filter=node("select","library-input history-change-filter");filter.setAttribute("aria-label",tr("对比筛选"));
  for(const [v,t] of [["all","全部维度"],["changed","分数有变化"],["coverage","回答覆盖有差异"],["missing","任一记录无有效回答"]]){const o=node("option","",t);o.value=v;filter.append(o)}
  const trend=node("details","history-trend"),trendSelect=node("select","library-input"),trendRows=node("div","history-trend-rows");trend.append(node("summary","","单维度历史记录"),node("p","small-print","仅展示同一测评范围与基础题量的实际记录，不插值，不预测趋势。"));trendSelect.setAttribute("aria-label",tr("选择历史维度"));
  for(const d of sessionScope(dimensions,record)){const o=node("option","",d.name);o.value=d.id;trendSelect.append(o)}
  function drawTrend(){trendRows.replaceChildren();const d=dimensions.find(d=>d.id===trendSelect.value);if(!d)return;trendRows.append(node("p","muted",tr(d.left)+" / "+tr(d.right)));
   for(const point of historyAxisSeries(records,record,d.id,dimensions)){const row=node("div","history-trend-row"),meta=node("div","history-trend-meta"),track=node("div","history-score-track");
    meta.append(node("span","",dateLabel(point.createdAt)),node("strong","",signed(point.score)),node("span","muted",point.answered+"/"+point.asked));if(point.selected)row.classList.add("is-selected");
    if(point.score!==null){const dot=node("i","history-score-dot");dot.style.left=(point.score+100)/2+"%";track.append(dot)}else track.classList.add("is-missing");
    track.setAttribute("aria-hidden","true");row.append(meta,track);trendRows.append(row)
   }}
  trendSelect.onchange=drawTrend;trend.append(trendSelect,trendRows);drawTrend();
  detail.append(label,node("p","small-print","仅比较相同题库、测试模式、范围与基础题量。随机抽题、补测和回答数量差异均可能影响分数，不代表真实观念变化。"),summary,filter,trend,rows);
  function drawAxes(){
   rows.replaceChildren();summary.replaceChildren();const previous=records.find(r=>r.id===select.value),comparison=previous?historyComparisonSummary(previous,record,dimensions):null;
   filter.hidden=!comparison;
   if(comparison){for(const [t,v] of [["可比较维度",comparison.counts.comparable],["分数有变化",comparison.counts.changed],["回答覆盖有差异",comparison.counts.coverageChanged],["任一记录无有效回答",comparison.counts.missing]]){const cell=node("div");cell.append(node("strong","",String(v)),node("span","muted",t));summary.append(cell)}}
   const byId=new Map(record.axes.map(a=>[a.id,a])),diff=new Map((comparison?.axes??[]).map(a=>[a.id,a]));
   const visible=d=>{const c=diff.get(d.id);return !comparison||filter.value==="all"||(filter.value==="changed"&&c.delta!==null&&c.delta!==0)||(filter.value==="coverage"&&c.coverageChanged)||(filter.value==="missing"&&c.delta===null)};
   for(const group of groupNames){const axes=dimensions.filter(d=>d.group===group&&byId.has(d.id)&&visible(d));if(!axes.length)continue;
    const section=node("div","history-group");section.append(node("h3","",group));
    for(const d of axes){const a=byId.get(d.id),c=diff.get(d.id),row=node("div","history-axis"),identity=node("div");identity.append(node("strong","",d.name),node("span","muted",tr(d.left)+" / "+tr(d.right)));
     const value=node("div","history-values");value.append(node("strong","",signed(a.score)),node("span","muted",a.answered+"/"+a.asked));
     if(c){const delta=node("div","history-delta");delta.append(node("span","muted",signed(c.previous)+" → "+signed(c.current)),node("strong","",c.delta===null?"—":signed(c.delta)),node("span","muted",c.previousAnswered+"/"+c.previousAsked+" → "+c.currentAnswered+"/"+c.currentAsked));if(c.coverageChanged)delta.append(node("span","history-coverage-label","回答覆盖有差异"));value.append(delta)}
     row.append(identity,value);section.append(row);
    }rows.append(section)
   }
   if(!rows.childElementCount)rows.append(node("p","muted","没有符合筛选条件的维度。"));
  }
  select.onchange=()=>{filter.value="all";drawAxes()};filter.onchange=drawAxes;drawAxes();
 }
 panel.append(list);app.append(panel,detail,button("返回首页",home));selectRecord(historySelected||records[0].id);
}
function recordControls(){const line=node("div","record-controls");if(session)line.append(button("备份答题记录",backupSession,"text-button"));line.append(button("恢复答题备份",chooseBackup,"text-button"),button("测评档案",historyPage,"text-button"));return line}

function node(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=tr(text);return n}
function button(text,action,cls="outline"){const b=node("button",cls,text);b.type="button";b.onclick=action;return b}
const pageTitles={home:"政治价值观测试",library:"政治思想资料库",figures:"政治思想人物",states:"历史政治人物",about:"测量说明",atlas:"思想索引",quiz:"答题进度",results:"测试结果",history:"测评档案"};
const pageDescriptions={home:"免费政治价值观测试，48个维度、480道原创题目。无需注册，答题数据不上传。",library:"浏览54种政治思想流派的定义、文献与相关议题。",figures:"阅读100位思想家的著作、文献观点与历史背景。",states:"浏览17位历史政治人物的制度实践与历史争议。",about:"了解问卷计分、文献对照、适用限制和隐私规则。",atlas:"按政治议题、历史时期和思想流派浏览资料。"};
function routeURL(v,id=null){const u=new URL(location.pathname,location.origin),q=publicQuery({view:v,id,locale},collections);u.search=q;return u}
function routeMeta(v,id=null,action="replace"){
 const safe=publicRoute(new URL(routeURL(v,id)).searchParams,collections),entry=collections[safe.view]?.find(p=>p.id===safe.id);
 const label=entry?referenceName(entry):tr(pageTitles[v]??pageTitles.home);
 document.title=label+" · Ideoscope";
 const description=entry?tr(entry.summary??entry.context??entry.caveat):tr(pageDescriptions[v]??pageDescriptions.home);
 for(const [selector,value] of [['meta[name="description"]',description],['meta[property="og:title"]',document.title],['meta[property="og:description"]',description],['meta[property="og:url"]',routeURL(safe.view,safe.id).href]])document.querySelector(selector)?.setAttribute("content",value);
 // Canonical remains the crawlable static root. Query routes are for human navigation.
 try{
  const url=routeURL(safe.view,safe.id),state={ideoscopeView:v};
  if(action==="push"&&!restoringRoute&&(location.href!==url.href||history.state?.ideoscopeView!==v))history.pushState(state,"",url);
  else history.replaceState(state,"",url);
 }catch{}
}
function publicLink(v,id=null){const wrap=node("div","public-link"),input=node("input","library-input"),status=node("span","muted");input.type="url";input.readOnly=true;input.value=routeURL(v,id).href;input.setAttribute("aria-label",tr("公开页面链接"));status.setAttribute("role","status");
 const copy=button("复制链接",async()=>{try{await navigator.clipboard.writeText(input.value);status.textContent=tr("链接已复制。")}catch{input.focus();input.select();status.textContent=tr("请手动复制选中的链接。")}},"outline");
 wrap.append(node("label","public-link-label","公开页面链接"),input,copy,status);return wrap;
}
function clear(v,id=null){const previous=view;view=v;routeMeta(v,id,previous!==v||id?"push":"replace");document.body.dataset.view=v;const active=v==="atlas"?"library":v==="states"?"figures":v;for(const id of ["library","figures","history","about"]){const b=document.getElementById(id);if(id===active)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")}app.replaceChildren();window.scrollTo(0,0);if(locale==="en")app.append(node("div","note language-notice",originalNotice));if(!storageOK)app.append(storageWarning());queueMicrotask(()=>{const target=app.querySelector(v==="quiz"?".prompt":"h1");if(target){target.tabIndex=-1;target.focus({preventScroll:true})}})}
const groupColors=["#a65f42","#656b9b","#387c92","#8b6487","#8d793c","#477b6b","#a26977","#746b59"];
const groupNames=[...new Set(dimensions.map(d=>d.group))];
function groupColor(group){return groupColors[groupNames.indexOf(group)]||groupColors[0]}
function groupTone(el,group){el.style.setProperty("--group-color",groupColor(group));return el}
function home(){
 clear("home");
 if(blockedSessionRaw!==null){const warning=node("section","note incompatible-session");warning.append(node("p","","本地答题记录无法兼容当前题库或格式，原始记录尚未删除。建议先导出备份。"),button("导出原始答题记录",()=>downloadFile(new Blob([blockedSessionRaw],{type:"application/json"}),"ideoscope-session-raw.json"),"outline"));app.append(warning)}
 const intro=node("section","home-intro"),title=node("div","home-title");
 const introCopy=node("div","home-copy");introCopy.append(node("h1","","政治价值观测试"),node("p","home-description","选择综合测试或专项测试，完成后可查看各维度得分、思想流派及历史人物对照。"));title.append(introCopy);
 const stats=node("div","home-stats");
 for(const [number,label] of [[groupNames.length,"主题"],[dimensions.length,"维度"],[dimensions.reduce((sum,d)=>sum+d.items.length,0),"题目"]]){
  const stat=node("div","home-stat");stat.append(node("strong","",String(number)),node("span","",label));stats.append(stat);
 }
 const trust=node("div","home-trust");trust.append(node("span","","无需注册"),node("span","","答题数据不上传"),button("测量说明",about,"text-button"));introCopy.append(trust);title.append(stats);intro.append(title);
 if(session){
  const resume=node("section","resume-panel"),copy=node("div");
  const progress=quizProgress(session),complete=progress.remaining===0,resumeTrack=node("div","resume-track"),resumeFill=node("i");resumeFill.style.width=progress.percent+"%";resumeTrack.setAttribute("role","progressbar");resumeTrack.setAttribute("aria-label",tr("答题进度"));resumeTrack.setAttribute("aria-valuemin","0");resumeTrack.setAttribute("aria-valuemax",String(progress.total));resumeTrack.setAttribute("aria-valuenow",String(progress.answered));resumeTrack.append(resumeFill);
  copy.append(node("strong","",complete?"查看上次结果":"继续上次测试"),node("p","muted",recordTitle(session)+" · "+progress.answered+" / "+progress.total),resumeTrack);
  const actions=node("div","actions");actions.append(button(complete?"查看上次结果":"继续上次测试",()=>{if(complete){session.index=progress.total;save();results()}else quiz()},"primary"),button("清除本地记录",()=>{if(confirm(tr("确定清除本地答题记录？"))){const previous=session;session=null;if(!save()){session=previous;alert(tr("清除失败：浏览器拒绝修改本地记录。"))}home()}},"quiet"));resume.append(copy,actions);app.append(resume);
 }
 const general=node("section","general-test");const generalHead=node("div","home-test-head");generalHead.append(node("h2","","综合测试"),node("p","muted","选择测试长度，所有模式均覆盖48个维度。"));general.append(generalHead);
 const modeList=node("fieldset","mode-list"),modeOptions=node("div","mode-options");modeList.append(node("legend","sr-only","选择测试长度"),modeOptions);
 let chosen=modes.find(m=>m.id==="standard")||modes[0];
 const startBtn=button("开始测试",()=>start(chosen),"primary start-test"),selection=node("p","mode-selection");
 const updateSelection=()=>{selection.textContent=tr(chosen.title)+" · "+(chosen.perAxis*dimensions.length)+" "+tr("题");};
 updateSelection();
 for(const m of modes){
  const label=node("label","mode-row"),input=node("input");input.type="radio";input.name="test-length";input.value=m.id;input.checked=m.id===chosen.id;
  input.addEventListener("change",()=>{if(input.checked){chosen=m;updateSelection()}});
  const name=node("span","mode-name"),modeTitle=node("span","mode-title");modeTitle.append(node("strong","",m.title));if(m.id==="standard")modeTitle.append(node("span","mode-recommended","推荐"));name.append(modeTitle,node("span","muted",m.description.replace(/\s*→$/,"")));
  const count=node("span","mode-count");count.append(node("strong","mode-quantity",String(m.perAxis*dimensions.length)),node("span","mode-unit","题"));
  label.append(input,name,count);modeOptions.append(label);
 }
 const control=node("div","general-control");control.append(selection,startBtn);general.append(modeList,control,node("p","home-local-note",storageOK?"答题记录仅保存在当前浏览器。":"本次答题暂存在页面中。"));intro.append(general);
 app.append(intro);
 const main=node("section","home-main");const topicHead=node("div","section-title");topicHead.append(node("h2","","专项测试"),node("p","muted","每项24题，覆盖6个维度。"));main.append(topicHead);
 const topics=node("div","topic-list atlas");
 for(const group of groupNames){
  const b=groupTone(button("",()=>startSpecial(group),"atlas-topic"),group),heading=node("div","atlas-heading");
  heading.append(node("span","topic-color"),node("strong","",group),node("span","topic-enter","→"));
  const axes=node("div","atlas-axes");
  for(const d of dimensions.filter(d=>d.group===group))axes.append(node("span","",d.name));
  b.append(heading,axes,node("span","topic-duration","24 "+tr("题")+" · "+tr("专项测试")));topics.append(b);
 }
 main.append(topics);app.append(main);
 const reference=node("div","reference-list"),savedRecords=getHistory();
 for(const [title,description,count,action] of [
  ["政治思想资料库","阅读流派定义、来源与议题",ideologies.length,()=>library(false)],
  ["政治思想人物","查阅人物档案与思想观点",people.length,()=>figures(false)],
  ["历史政治人物","浏览历史制度实践与争议",statespeople.length,()=>statesPage()],
  ["测评档案","查看与对比",savedRecords===null?tr("存储不可用"):String(savedRecords.length)+" / "+HISTORY_LIMIT,historyPage]
 ]){
  const b=button("",action,"reference-row"),copy=node("span","reference-copy");copy.append(node("strong","",title),node("span","muted",description));b.append(copy,node("span","reference-count",String(count)),node("span","reference-enter","→"));reference.append(b)
 }
 const side=node("section","home-reference");side.append(node("h2","","资料与记录"),reference);app.append(side);
 const notes=node("div","home-notes");notes.append(node("p","small-print","本测试未经心理测量验证，结果仅供参考。"),recordControls(),publicLink("home"));app.append(notes);
}
function start(mode){if((session||blockedSessionRaw!==null)&&!confirm(tr("开始新测试将替换上次本地记录。继续？")))return;showQuestionMap=false;session={...measurementVersion(),attemptId:newAttemptId(),mode:mode.id,questions:buildQuiz(dimensions,mode.perAxis),answers:{},index:0};save();quiz()}
function startSpecial(group){
 if((session||blockedSessionRaw!==null)&&!confirm(tr("开始新测试将替换上次本地记录。继续？")))return;showQuestionMap=false;
 session={...measurementVersion(),attemptId:newAttemptId(),mode:"special",group,questions:buildSpecial(dimensions,group),answers:{},index:0};save();quiz();
}
function extendSession(extra){
 if(!session||session.index!==session.questions.length||!extra.length)return;
 session={...session,baseLength:session.baseLength??session.questions.length,questions:[...session.questions,...extra]};save();quiz();
}
function gotoQuestion(index){
 if(view!=="quiz"||!session||!Number.isInteger(index)||index<0||index>session.questions.length)return;
 const p=quizProgress(session);
 if(index>(p.firstUnanswered<0?p.total:p.firstUnanswered))return;
 session.index=index;save();quiz();
}
function quiz(){
 if(!session)return home();if(session.index>=session.questions.length)return results();clear("quiz");
 const q=session.questions[session.index],p=quizProgress(session),wrap=node("section","quiz"),meta=node("div","meta"),total=p.total;
 groupTone(wrap,q.group);
 const identity=node("div","quiz-identity");identity.append(node("span","quiz-mode",recordTitle(session)),node("span","quiz-topic",q.group));meta.append(identity,node("span","question-number",(session.index+1)+" / "+total));
 const progress=node("div","progress"),bar=node("i");bar.style.width=(p.answered/total*100)+"%";progress.setAttribute("role","progressbar");progress.setAttribute("aria-label",tr("答题进度"));progress.setAttribute("aria-valuemin","0");progress.setAttribute("aria-valuenow",String(p.answered));progress.setAttribute("aria-valuemax",String(total));progress.append(bar);
 const caption=node("div","quiz-caption");caption.append(node("span","",tr("已答")+" "+p.answered+" / "+total),node("strong","quiz-percent",p.percent+"%"));
 const header=node("div","quiz-progress-header");header.append(meta,progress,caption);
 const question=node("div","quiz-question"),reviewing=Object.hasOwn(session.answers,q.id);question.dataset.review=String(reviewing);
 const instruction=node("p","quiz-instruction",reviewing?"正在复核已答题，可重新选择或前往下一题。":"请选择与你的看法最接近的选项。");
 question.append(node("h2","prompt",q.text),instruction);
 const stage=node("div","quiz-stage");stage.append(question);wrap.append(header,stage);
 const list=node("div","answers");list.setAttribute("role","group");list.setAttribute("aria-label",tr("回答选项"));
 choices.forEach((label,k)=>{const value=k===7?null:k-3,b=button("",()=>answer(value),"answer "+(k===7?"answer-unsure":"answer-"+k));b.append(node("span","answer-indicator"),node("span","answer-label",label),node("kbd","",String(k+1)));const selected=Object.hasOwn(session.answers,q.id)&&session.answers[q.id]===value;b.setAttribute("aria-pressed",String(selected));b.setAttribute("aria-label",tr(label));if(selected)b.classList.add("selected");list.append(b)});
 const actions=node("div","actions quiz-actions"),nav=node("div","quiz-nav"),back=button("← 上一题",()=>gotoQuestion(session.index-1)),next=button("下一题 →",()=>gotoQuestion(session.index+1));back.disabled=session.index===0;next.disabled=!Object.hasOwn(session.answers,q.id);nav.append(back,next);if(p.remaining===0)nav.append(button("返回测试结果",()=>gotoQuestion(total),"primary quiz-return-result"));else if(reviewing&&p.firstUnanswered>session.index+1)nav.append(button("继续未答题",()=>gotoQuestion(p.firstUnanswered),"outline quiz-resume-unanswered"));
 const pause=button(storageOK?"保存并返回首页":"返回首页",()=>{if(storageOK)save();home()},"quiet");actions.append(nav,pause);
 const jump=node("details","question-map");jump.open=showQuestionMap;
 const summary=node("summary","","题号导航");jump.append(summary);
 const mapBody=node("div","question-map-body"),map=node("div","question-grid");
 const first=p.firstUnanswered,items=questionNavigation(session),pageSize=40;let page=Math.floor(session.index/pageSize),filterValue="all";
 const controls=node("div","question-map-controls"),filter=node("select","library-input question-map-filter");
 filter.setAttribute("aria-label",tr("题号筛选"));
 for(const [value,label] of [["all","全部题目"],["answered","已有有效回答"],["unsure","无法判断"],["pending","未答"]]){const o=node("option","",label);o.value=value;filter.append(o)}
 const jumpInput=node("input","library-input question-number-input");jumpInput.type="number";jumpInput.min="1";jumpInput.max=String(total);jumpInput.step="1";jumpInput.inputMode="numeric";jumpInput.placeholder=tr("题号");jumpInput.setAttribute("aria-label",tr("输入题号"));
 const jumpStatus=node("p","muted question-jump-status");jumpStatus.setAttribute("role","status");
 function jumpNumber(){const n=Number(jumpInput.value);if(!jumpInput.value.trim()||!Number.isInteger(n)||n<1||n>total){jumpStatus.textContent=tr("请输入有效题号。");return}if(!items[n-1].reachable){jumpStatus.textContent=tr("请先完成前面的未答题。");return}gotoQuestion(n-1)}
 const jumpBtn=button("跳转",jumpNumber,"outline");jumpInput.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();jumpNumber()}});controls.append(filter,jumpInput,jumpBtn);
 const pager=node("div","question-pages"),previous=button("←",()=>{page--;drawPage()},"quiet"),following=button("→",()=>{page++;drawPage()},"quiet"),range=node("span","muted");
 previous.setAttribute("aria-label",tr("上一组题号"));following.setAttribute("aria-label",tr("下一组题号"));pager.append(previous,range,following);
 function drawPage(){
  map.replaceChildren();const shown=filterValue==="all"?items:items.filter(item=>item.state===filterValue),pages=Math.max(1,Math.ceil(shown.length/pageSize));page=Math.max(0,Math.min(page,pages-1));
  const begin=page*pageSize,end=Math.min(shown.length,begin+pageSize);
  range.textContent=shown.length?(begin+1)+"–"+end+" / "+shown.length:"0 / 0";previous.disabled=page===0;following.disabled=page>=pages-1;
  for(const item of shown.slice(begin,end)){const k=item.index,b=button(String(k+1),()=>gotoQuestion(k),"question-chip");
   if(item.state!=="pending")b.classList.add(item.state==="unsure"?"is-unsure":"is-answered");
   if(item.current){b.classList.add("is-current");b.setAttribute("aria-current","step")}
   b.setAttribute("aria-label",String(k+1)+" · "+tr(item.state==="unsure"?"无法判断":item.state==="answered"?"已答":"未答"));b.disabled=!item.reachable;map.append(b);
  }
  if(!shown.length)map.append(node("p","muted question-map-empty","没有符合条件的题目。"));
 }
 const legend=node("div","question-legend");for(const [label,cls] of [["已答","is-answered"],["无法判断","is-unsure"],["未答",""]]){const entry=node("span","legend-entry"),swatch=node("i","question-chip "+cls);entry.append(swatch,node("span","",label));legend.append(entry)}
 const go=button(first<0?"返回测试结果":"继续未答题",()=>gotoQuestion(first<0?total:first),"primary");
 filter.onchange=()=>{filterValue=filter.value;page=0;drawPage()};
 mapBody.append(node("p","muted","已答题可随时修改，未答题按顺序进行。"),legend,controls,jumpStatus,pager,map,go);jump.append(mapBody);
 function syncMap(){if(!jump.isConnected)return;showQuestionMap=jump.open;if(jump.open){if(!map.childElementCount)drawPage()}else map.replaceChildren()}
 summary.addEventListener("click",e=>{e.preventDefault();jump.open=!jump.open;syncMap()});jump.addEventListener("toggle",syncMap);if(jump.open)drawPage();
 const status=node("div","quiz-status"),saveIndicator=node("span","quiz-save-indicator",storageOK?"进度已保存在本机":"进度尚未写入本机");saveIndicator.dataset.saved=String(storageOK);status.append(saveIndicator,node("span","quiz-shortcuts","数字键 1–8 作答 · ← → 切换已答题"));
 stage.append(list);const utility=node("div","quiz-utility");utility.append(actions,status,jump,recordControls());wrap.append(utility);app.append(wrap);
}
function answer(value){if(view!=="quiz"||!session||session.index>=session.questions.length)return;
 const id=session.questions[session.index].id,reviewing=Object.hasOwn(session.answers,id);
 session.answers[id]=value;session.index++;
 if(!reviewing)while(session.index<session.questions.length&&Object.hasOwn(session.answers,session.questions[session.index].id))session.index++;
 save();quiz()
}

function signed(n){return n===null?"—":(n>0?"+":"")+n}
function downloadFile(blob,name){
 const url=URL.createObjectURL(blob),a=node("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function renderAxis(d,details){
 const axis=node("div","axis report-axis"),head=node("div","spectrum-title"),pair=endpointScores(d.score);
 head.append(node("strong","",d.name),node("span","muted",d.answered+"/"+d.asked+" 题"));axis.append(head);
 const labels=node("div","spectrum-labels");
 const left=node("div","endpoint left-end"),right=node("div","endpoint right-end");
 left.append(node("span","",d.left),node("strong","endpoint-number",pair?pair.left+"%":"—"));
 right.append(node("span","",d.right),node("strong","endpoint-number",pair?pair.right+"%":"—"));labels.append(left,right);axis.append(labels);
 const track=node("div","spectrum-bar"+(pair?"":" spectrum-missing"));
 track.setAttribute("role","img");track.setAttribute("aria-label",pair?tr(d.left)+" "+pair.left+"%; "+tr(d.right)+" "+pair.right+"%":tr("资料不足 · 无有效回答"));
 if(pair){const a=node("span","spectrum-left"),b=node("span","spectrum-right");a.style.width=pair.left+"%";b.style.width=pair.right+"%";track.append(a,b)}
 else track.append(node("span","missing-label","资料不足 · 无有效回答"));
 axis.append(track);
 const detail=node("details","answer-detail"),summary=node("summary","muted","查看本轴回答");detail.append(summary);
 if(d.dispersion!==null)detail.append(node("p","muted","回答离散度 "+d.dispersion+"/100"));
 for(const q of details.filter(q=>q.dimension===d.id)){const item=node("div","answer-record");item.append(node("p","",q.text),node("span","muted",q.value===undefined?"未作答":q.value===null?"不了解 / 无法判断":choices[q.value+3]));detail.append(item)}
 axis.append(detail);return axis;
}
function exportImage(r){
 const match=matchIdeologies(r,ideologyProfiles,{special:session.mode==="special"}),comparison=compareThinkers(r,thinkerProfiles,{special:session.mode==="special"}),groups=summarizeResults(r),cols=groups.length>1?2:1,cell=690,gap=30,pad=44,baseHeader=match.status==="matched"?270:160,header=baseHeader+(comparison.status==="matched"?100:0),block=476;
 const W=pad*2+cell*cols+gap*(cols-1),H=header+Math.ceil(groups.length/cols)*block+86,canvas=document.createElement("canvas");canvas.width=W;canvas.height=H;
 const c=canvas.getContext("2d");if(!c){alert(tr("此浏览器无法生成图片，请使用打印功能。"));return}
 const ink="#1d2635",muted="#5e6978",line="#d8dee7",leftColor="#3567a8",rightColor="#ad513f";
 c.fillStyle="#fff";c.fillRect(0,0,W,H);
 function txt(t,x,y,size=22,color=ink,weight="400",align="left",max=620){c.font=weight+" "+size+"px system-ui, sans-serif";c.textAlign=align;c.fillStyle=color;c.fillText(tr(t),x,y,max)}
 txt("Ideoscope",pad,55,36,ink,"700");txt("测试结果",W-pad,55,28,ink,"600","right",400);
 const total=r.reduce((n,d)=>n+d.asked,0),valid=r.reduce((n,d)=>n+d.answered,0);
 txt(locale==="en"?valid+" / "+total+" valid answers · "+r.length+" axes · v0.57.0":valid+" / "+total+" 道有效回答 · "+r.length+" 维度 · v0.57.0",pad,96,21,muted,"400","left",W-pad*2);
 txt("端点分值为归一化得分，不是概率或支持率。",pad,125,18,muted,"400","left",W-pad*2);
 c.fillStyle=line;c.fillRect(pad,140,W-pad*2,1);
 if(match.status==="matched"){const best=match.matches[0],e=ideologies.find(x=>x.id===best.id);txt("最接近的意识形态",pad,173,20,muted,"500");txt(match.close?match.coLeaders.map(id=>referenceName(ideologies.find(x=>x.id===id))).join(" / "):referenceName(e),pad,216,34,ink,"700","left",W-pad*2-180);txt(matchRange(match),W-pad,216,30,ink,"700","right",180);txt("参考匹配并非政治身份判定。",pad,249,17,muted,"400","left",W-pad*2);}
 if(comparison.status==="matched"){const best=comparison.matches[0],names=comparison.coLeaders.map(id=>referenceName(people.find(x=>x.id===id))).join(" / ");txt("历史思想人物对照",pad,baseHeader+24,19,muted,"500");txt(names,pad,baseHeader+59,25,ink,"700","left",W-pad*2);txt("历史人物并未填写本问卷。仅对照所列三个议题，不代表完整思想相似度。",pad,baseHeader+84,16,muted,"400","left",W-pad*2);}
 groups.forEach((g,gi)=>{
  const x=pad+(gi%cols)*(cell+gap),y=header+Math.floor(gi/cols)*block;
  c.fillStyle=groupColor(g.group);c.fillRect(x,y+3,5,29);txt(g.group,x+15,y+26,25,ink,"700","left",cell-180);
  txt(g.answered+"/"+g.asked,W-pad-(cols-1-gi%cols)*(cell+gap),y+26,17,muted,"500","right",120);
  r.filter(d=>d.group===g.group).forEach((d,k)=>{
   const yy=y+54+k*66,pair=endpointScores(d.score);
   txt(d.name,x+cell/2,yy,17,ink,"650","center",cell-30);
   txt(tr(d.left)+(pair?" "+pair.left+"%":" —"),x,yy+22,17,leftColor,"600","left",cell/2-10);
   txt((pair?pair.right+"% ":"— ")+tr(d.right),x+cell,yy+22,17,rightColor,"600","right",cell/2-10);
   const by=yy+31,bh=12;c.fillStyle=line;c.fillRect(x,by,cell,bh);
   if(pair){c.fillStyle=leftColor;c.fillRect(x,by,cell*pair.left/100,bh);c.fillStyle=rightColor;c.fillRect(x+cell*pair.left/100,by,cell*pair.right/100,bh);}
   else{c.save();c.beginPath();c.rect(x,by,cell,bh);c.clip();c.strokeStyle="#a7adb5";for(let n=-bh;n<cell+bh;n+=12){c.beginPath();c.moveTo(x+n,by+bh);c.lineTo(x+n+bh,by);c.stroke()}c.restore();}
  });
 });
 c.fillStyle=line;c.fillRect(pad,H-72,W-pad*2,1);
 txt("探索性自我报告 · 未经信效度验证 · 缺失回答不计分",pad,H-43,17,muted,"400","left",W-pad*2);
 txt("ideoscope.haishengbulang.cn",pad,H-18,16,muted);
 canvas.toBlob(blob=>{if(blob)downloadFile(blob,"ideoscope-report.png");else alert(tr("图片导出失败，请使用打印功能。"))},"image/png");
}
function referenceName(entry){return locale==="en"?entry.en:entry.name}
function pixelPortrait(person,kind="small"){
 const asset=portraits[person.id],frame=node("span","pixel-portrait pixel-"+kind);
 frame.dataset.portrait=asset?"original":"missing";
 function fallback(){
  frame.dataset.portrait="missing";frame.replaceChildren();frame.setAttribute("aria-label",tr("暂无原创肖像"));frame.setAttribute("role","img");
  frame.append(node("span","pixel-placeholder"));frame.title=tr("暂无原创肖像");
 }
 if(!asset){fallback();return frame}
 const img=node("img","pixel-image");img.src=asset.src;img.alt="";img.width=64;img.height=64;img.decoding="async";img.addEventListener("error",fallback,{once:true});frame.append(img);return frame;
}
function portraitCredit(person){
 const wrap=node("div","portrait-credit"),asset=portraits[person.id];
 if(!asset){wrap.append(node("p","muted","肖像暂缺，显示通用占位图。"));return wrap}
 const a=node("a","source",asset.referenceKind==="dossier-context"?"人物研究资料（非肖像来源）":"历史图像参考");a.href=asset.source;a.target="_blank";a.rel="noopener noreferrer";
 wrap.append(node("p","muted","原创像素肖像"),node("p","muted",asset.note),a,node("p","muted",asset.kind==="interpretation"?"艺术化演绎，非历史实像。":"根据历史肖像特征创作，并非照片滤镜。"));return wrap;
}
function matchRange(match){const values=match.matches.filter(m=>match.coLeaders.includes(m.id)).map(m=>m.agreement);return values.length>1&&Math.min(...values)!==Math.max(...values)?Math.min(...values)+"–"+Math.max(...values)+"%":match.matches[0].agreement+"%"}
function exportShareCard(r,options={ideology:false,thinker:false,axes:false},preview=false){
 const special=session.mode==="special",match=options.ideology?matchIdeologies(r,ideologyProfiles,{special}):null,comparison=options.thinker?compareThinkers(r,thinkerProfiles,{special}):null;
 const canvas=document.createElement("canvas"),W=1080,H=options.format==="portrait"?1350:1080;canvas.width=W;canvas.height=H;const c=canvas.getContext("2d");if(!c){alert(tr("此浏览器无法生成图片，请使用打印功能。"));return}
 const ink="#1d2635",muted="#4f5c6d",line="#d8dee7",left="#3567a8",right="#ad513f",brand="#183e3a",paper="#fff",pad=56,inner=W-2*pad;
 c.fillStyle=paper;c.fillRect(0,0,W,H);c.fillStyle=brand;c.fillRect(0,0,W,12);
 function txt(t,x,y,size=24,color=ink,weight="400",align="left",max=inner){c.font=weight+" "+size+"px system-ui,sans-serif";c.fillStyle=color;c.textAlign=align;c.fillText(tr(t),x,y,max)}
 function rule(y){c.fillStyle=line;c.fillRect(pad,y,inner,2)}
 function names(ids,entries){const labels=ids.map(id=>referenceName(entries.find(e=>e.id===id)));return labels.length<=3?labels.join(" / "):labels.slice(0,3).join(" / ")+" · +"+(labels.length-3)}
 txt("Ideoscope",pad,77,40,brand,"700");txt("测试结果",W-pad,77,28,ink,"600","right",430);rule(105);
 const blocks=[];
 if(options.ideology)blocks.push({height:126,draw(y){
  txt(match?.close?"共同最接近的意识形态":"最接近的意识形态",pad,y+25,23,muted);
  if(match?.status==="matched"){txt(names(match.coLeaders,ideologies),pad,y+76,39,ink,"700","left",inner-200);txt(matchRange(match),W-pad,y+76,34,brand,"650","right",190);txt("方向一致度",W-pad,y+105,19,muted,"400","right",190)}
  else txt("匹配不足",pad,y+76,34,ink,"600");
 }});
 if(options.thinker)blocks.push({height:126,draw(y){
  txt("历史思想人物对照",pad,y+25,23,muted);
  if(comparison?.status==="matched"){txt(names(comparison.coLeaders,people),pad,y+76,36,ink,"700","left",inner-200);txt(comparison.matches[0].aligned+"/3 "+tr("相近"),W-pad,y+76,27,brand,"650","right",190);txt("仅对照所列三个议题",pad,y+104,19,muted)}
  else txt("当前没有足够明确的历史人物对照结果。",pad,y+72,25,muted);
 }});
 if(options.axes){
  const strongest=r.filter(d=>d.score!==null).sort((a,b)=>Math.abs(b.score)-Math.abs(a.score)||a.id.localeCompare(b.id)).slice(0,4);
  blocks.push({height:strongest.length?70+strongest.length*100:126,draw(y){
   txt("主要倾向（按绝对轴分排序）",pad,y+26,23,ink,"650");txt(special?session.group:"综合测试",W-pad,y+26,21,muted,"400","right",290);
   if(!strongest.length)txt("资料不足 · 无有效回答",pad,y+77,26,muted);
   strongest.forEach((d,i)=>{const top=y+65+i*100,pair=endpointScores(d.score);txt(d.name,pad,top,24,ink,"650");txt(tr(d.left)+" "+pair.left+"%",pad,top+30,22,left,"600","left",inner/2-12);txt(pair.right+"% "+tr(d.right),W-pad,top+30,22,right,"600","right",inner/2-12);c.fillStyle=left;c.fillRect(pad,top+44,inner*pair.left/100,17);c.fillStyle=right;c.fillRect(pad+inner*pair.left/100,top+44,inner*pair.right/100,17)});
  }});
 }
 const bottom=H-116;
 if(!blocks.length){txt("政治价值观测试",W/2,H/2-35,44,ink,"650","center");txt("所有测评结果均未公开",W/2,H/2+20,26,muted,"400","center")}
 else{
  const blockHeight=blocks.reduce((n,b)=>n+b.height,0),gap=Math.min(36,Math.max(12,Math.floor((bottom-130-blockHeight)/Math.max(1,blocks.length-1))));
  let y=124+Math.max(0,Math.floor((bottom-130-blockHeight-gap*(blocks.length-1))/2));
  blocks.forEach((block,i)=>{block.draw(y);y+=block.height;if(i<blocks.length-1){rule(y+gap/2);y+=gap}});
 }
 rule(bottom);txt("探索性自我报告 · 未经信效度验证",pad,H-76,21,muted);
 txt("ideoscope.haishengbulang.cn",pad,H-34,23,brand,"600");txt("v0.57.0",W-pad,H-34,20,muted,"400","right",150);
 if(preview)return canvas;
 canvas.toBlob(blob=>{if(blob)downloadFile(blob,"ideoscope-share.png");else alert(tr("图片导出失败，请使用打印功能。"))},"image/png");
}

function customizeShare(r){
 const dialog=node("dialog","share-dialog"),heading=node("h2","","自定义分享卡片");dialog.setAttribute("aria-label",tr("自定义分享卡片"));const options={ideology:false,thinker:false,axes:false,format:"square"},controls=node("div","share-options"),preview=node("div","share-preview");
 const format=node("select","library-input share-format");format.setAttribute("aria-label",tr("图片比例"));
 for(const [v,label] of [["square","方形 1:1"],["portrait","竖版 4:5"]]){const o=node("option","",label);o.value=v;format.append(o)}
 const previewLabel=node("p","share-preview-size");previewLabel.setAttribute("role","status");
 function draw(){preview.replaceChildren();const canvas=exportShareCard(r,options,true);if(canvas){canvas.setAttribute("role","img");canvas.setAttribute("aria-label",tr("分享卡片预览"));preview.append(canvas);previewLabel.textContent=canvas.width+" × "+canvas.height+" px"}}
 format.onchange=()=>{options.format=format.value;draw()};
 for(const [key,label] of [["ideology","公开意识形态参考结果"],["thinker","公开历史人物对照"],["axes","公开主要维度得分"]]){const input=node("input");input.type="checkbox";input.checked=false;input.onchange=()=>{options[key]=input.checked;draw()};const row=node("label");row.append(input,node("span","",label));controls.append(row)}
 const settings=node("div","share-settings");settings.append(node("h3","","分享内容"),controls,node("h3","","图片比例"),format);
 const panel=node("div","share-preview-panel");panel.append(preview,previewLabel);
 const layout=node("div","share-layout");layout.append(settings,panel);
 const actions=node("div","actions");actions.append(button("取消",()=>{dialog.close();dialog.remove()},"quiet"),button("保存分享卡片",()=>exportShareCard(r,options),"primary"));
 dialog.append(heading,node("p","muted","默认隐藏所有政治观点。图片在本地生成，保存后请自行决定是否公开。"),layout,actions);dialog.addEventListener("close",()=>dialog.remove(),{once:true});app.append(dialog);dialog.showModal();draw();
}
function renderIssueReferences(r){
 const section=node("details","issue-reference-section match-evidence");section.append(node("summary","","展开议题对照"),node("h3","","议题思想对照"),node("p","muted","仅展示文献涉及的议题，不参与综合排名。"));
 const comparisons=compareIssues(r,issueProfiles),byId=new Map(dimensions.map(d=>[d.id,d]));
 for(const c of comparisons){const p=issueProfiles.find(x=>x.id===c.id),entry=ideologies.find(x=>x.id===c.id),card=node("article","issue-reference-card");card.append(node("h4","",referenceName(entry)),node("p","muted",p.scope));
 for(const e of c.evidence){const d=byId.get(e.axis),row=node("div","issue-reference-row"),target=e.direction===1?d.right:d.left,status={aligned:"同向",opposed:"反向",neutral:"中间倾向",missing:"资料不足"}[e.status];row.append(node("strong","",d.name),node("span","muted",tr("文献方向")+"："+tr(target)),node("span","issue-state",status));card.append(row)}
 card.append(button("查看思想资料",()=>library(true,entry.id),"text-button"));section.append(card)}
 return section;
}
function renderModelContrast(r,match){
 const details=node("details","model-contrast match-evidence");details.append(node("summary","","候选流派逐议题对照"));
 const byId=new Map(r.map(d=>[d.id,d])),byProfile=new Map(ideologyProfiles.map(p=>[p.id,p]));
 const eligible=match.allMatches??match.matches;
 const first=byProfile.get(eligible[0].id),select=node("select","library-input");select.setAttribute("aria-label",tr("选择对照流派"));
 for(const m of eligible.slice(1)){const o=node("option","",referenceName(ideologies.find(e=>e.id===m.id)));o.value=m.id;select.append(o)}
 const panel=node("div","contrast-panel");details.append(node("p","muted","比较的是模型已声明的议题方向；未设定方向不等于反对。"),select,panel);
 function draw(){
  panel.replaceChildren();const second=byProfile.get(select.value);if(!second)return;
  const c=contrastProfiles(r,first,second),names=[first,second].map(p=>referenceName(ideologies.find(e=>e.id===p.id)));
  const counts=node("div","contrast-counts");for(const [label,v] of [["同向议题",c.counts.shared],["反向议题",c.counts.opposed],["仅前者设定",c.counts["first-only"]],["仅后者设定",c.counts["second-only"]]]){const item=node("div");item.append(node("strong","",String(v)),node("span","muted",label));counts.append(item)}panel.append(counts);
  if(c.near)panel.append(node("p","muted","这两个参考模型高度重叠；分数接近不表示存在两个独立的身份结论。"));
  const table=node("table","contrast-table"),thead=node("thead"),head=node("tr");
  for(const label of ["议题",names[0],names[1],"你的回答"]){const th=node("th","",label);th.scope="col";head.append(th)}thead.append(head);table.append(thead);const body=node("tbody");
  for(const row of [...c.rows].sort((a,b)=>Number(a.relation==="shared")-Number(b.relation==="shared"))){
   const d=byId.get(row.axis);if(!d)continue;
   const trEl=node("tr"),label=node("th","",d.name);label.scope="row";trEl.append(label);
   for(const [dir,core] of [[row.first,row.firstCore],[row.second,row.secondCore]]){const cell=node("td");cell.append(node("span","",dir===null?"未设定":dir===-1?d.left:d.right));if(core)cell.append(node("span","contrast-core","核心"));trEl.append(cell)}
   const value=node("td","",row.score===null?"无有效回答":row.score===0?"中立":tr(row.score<0?d.left:d.right)+" "+signed(row.score));trEl.append(value);body.append(trEl);
  }
  table.append(body);panel.append(table,node("p","small-print","没有反向议题的模型可能主要在关注议题范围上有差异；不能据此证明实际流派完全一致。"));
 }
 select.onchange=draw;draw();return details;
}
function renderMatch(r,match){
 const section=node("section","match-report");
 if(match.status!=="matched"){section.append(node("h2","","匹配不足"),node("p","",match.status==="special"?"专项测试仅覆盖一个主题，请完成综合测试后查看意识形态结论。":"当前有效回答未满足流派参考模型的核心议题与一致度要求，暂不输出流派结论。"));if(match.status==="special")section.append(button("查看综合测试选项",()=>{const panel=document.getElementById("report-expand");if(panel){panel.scrollIntoView({block:"start"});panel.querySelector("button")?.focus({preventScroll:true})}else home()},"outline"));section.append(renderIssueReferences(r));return section}
 const best=match.matches[0],entry=ideologies.find(e=>e.id===best.id),head=node("div","match-heading"),name=node("div");
 name.append(node("span","match-label",match.close?"共同最接近的意识形态":"最接近的意识形态"),node("h2","match-name",match.close?match.coLeaders.map(id=>referenceName(ideologies.find(e=>e.id===id))).join(" / "):referenceName(entry)),node("p","muted",match.close?"":locale==="en"?entry.name:entry.en));
 const metric=node("div","match-metric");metric.append(node("strong","",matchRange(match)),node("span","muted","方向一致度"));if(!match.close)metric.append(node("span","muted",best.coverage+"/"+best.total+" "+tr("对照议题")));head.append(name,metric);section.append(head,node("p","match-summary",match.close?referenceName(entry)+": "+tr(entry.summary):entry.summary));
 if(match.close)section.append(node("p","muted","并列接近"));
 const other=node("div","match-alternatives"),alternatives=match.close?match.matches:match.matches.slice(1);
 if(alternatives.length){other.append(node("h3","",match.close?"各候选流派":"其他接近的流派"));
 for(const m of alternatives){const e=ideologies.find(x=>x.id===m.id),row=node("div","match-row match-chart-row"),track=node("div","match-chart-track"),fill=node("i","match-chart-fill");fill.style.width=Math.max(0,Math.min(100,m.agreement))+"%";track.setAttribute("aria-hidden","true");track.append(fill);row.append(node("strong","",referenceName(e)),node("span","match-chart-value",m.agreement+"%"),node("span","muted",m.coverage+"/"+m.total),track);other.append(row)}
 section.append(other);}

 if(match.allMatches.length>1)section.append(renderModelContrast(r,match));
 if(match.allMatches.length>match.matches.length){const all=node("details","match-evidence");all.append(node("summary","","查看全部匹配结果"));for(const m of match.allMatches){const row=node("div","match-row");row.append(node("strong","",referenceName(ideologies.find(e=>e.id===m.id))),node("span","",m.agreement+"%"),node("span","muted",m.coverage+"/"+m.total));all.append(row)}section.append(all)}
 const explanation=node("details","match-evidence");explanation.append(node("summary","","匹配依据"));
 const sorted=[...best.evidence].sort((a,b)=>b.alignment-a.alignment),byId=new Map(r.map(d=>[d.id,d]));
 const diagnostic=modelEvidence(r,ideologyProfiles.find(p=>p.id===best.id));
 const evidenceCounts=node("div","contrast-counts");for(const [label,value] of [["吻合",diagnostic.counts.aligned],["分歧",diagnostic.counts.opposed],["中间倾向",diagnostic.counts.neutral],["无有效回答",diagnostic.counts.missing]]){const cell=node("div");cell.append(node("strong","",String(value)),node("span","muted",label));evidenceCounts.append(cell)}explanation.append(evidenceCounts);
 for(const [title,items,empty] of [["主要吻合议题",sorted.filter(e=>e.alignment>=25).slice(0,4),"无明显吻合"],["主要分歧议题",sorted.filter(e=>e.alignment<=-25).reverse().slice(0,4),"无明显分歧"]]){
  explanation.append(node("h3","",title));if(!items.length)explanation.append(node("p","muted",empty));
  for(const e of items){const d=byId.get(e.axis),row=node("div","match-row"),target=e.direction===1?d.right:d.left,pair=endpointScores(d.score);row.append(node("strong","",d.name),node("span","",target),node("span","muted",(e.direction===1?pair.right:pair.left)+"%"));explanation.append(row)}
 }
 const coreText=best.core.map(id=>byId.get(id)?.name).filter(Boolean).map(tr).join("、");explanation.append(node("h3","","核心议题"),node("p","",coreText),node("p","muted","核心议题必须达到同向阈值；缺失、中间倾向或反向均不通过。未答议题不增加匹配分。"),node("p","muted","流派匹配基于人工设定的八个方向性议题，未经过人群样本验证。百分数不是身份概率；同一流派内部存在不同观点。"));
 const link=node("a","source",entry.source.title);link.href=entry.source.url;link.target="_blank";link.rel="noopener noreferrer";explanation.append(link);section.append(explanation,button("查看流派资料",()=>library(true,entry.id),"text-button"),node("p","match-disclaimer","参考匹配并非政治身份判定。"),renderIssueReferences(r));return section;
}
function allThinkerIssues(r){
 const section=node("details","thinker-catalog-comparison panel");section.append(node("summary","","全部人物文献对照"),node("p","muted","按人物阅读文献观点与自己的有效维度结果。三议题参考模型参与既有排名，限定方向模型仅逐项对照，其他档案不推断人物方向。"));
 const controls=node("div","library-controls"),search=node("input","library-input"),tier=node("select","library-input"),select=node("select","library-input"),output=node("div","thinker-catalog-detail"),count=node("p","muted");
 search.type="search";search.placeholder=tr("搜索人物");search.setAttribute("aria-label",tr("搜索对照人物"));tier.setAttribute("aria-label",tr("人物参考类型"));select.setAttribute("aria-label",tr("选择对照人物"));
 const labels={ranked:"三议题参考模型",limited:"限定方向对照",context:"文献背景对照"};
 for(const [v,t] of [["all","全部人物"],["ranked",labels.ranked],["limited",labels.limited],["context",labels.context]]){const o=node("option","",t);o.value=v;tier.append(o)}
 const evidence=thinkerIssueEvidence(r,people,thinkerProfiles,limitedThinkerProfiles),byId=new Map(people.map(p=>[p.id,p])),byAxis=new Map(dimensions.map(d=>[d.id,d]));let selected="";
 function drawDetail(){output.replaceChildren();const x=evidence.find(x=>x.id===select.value);if(!x)return;selected=x.id;const p=byId.get(x.id),header=node("div","thinker-catalog-head");header.append(pixelPortrait(p,"medium"),node("div","",referenceName(p)));output.append(header,node("p","muted",tr(labels[x.tier])+" · "+x.observed+"/"+x.total+" "+tr("有效维度")));
 if(x.scope)output.append(node("p","",x.scope));
 for(const row of x.rows){const d=byAxis.get(row.axis),part=node("div","topic-row");part.append(node("strong","",d.name));if(row.claim)part.append(node("p","figure-statement",row.claim));if(row.direction!==null)part.append(node("span","muted",tr("文献方向")+"："+tr(row.direction<0?d.left:d.right)),node("p","",row.note));else part.append(node("span","muted","不推定人物方向"));
 if(row.score===null)part.append(node("span","topic-value","你的回答：资料不足"));else{const pair=endpointScores(row.score);part.append(node("span","topic-value",tr("你的回答")+"："+tr(d.left)+" "+pair.left+"% / "+tr(d.right)+" "+pair.right+"%"));if(row.direction!==null)part.append(node("span","muted",{aligned:"相近",opposed:"分歧",neutral:"中间倾向"}[row.status]))}output.append(part)}
 output.append(node("p","small-print",p.caveat));const link=node("a","source",x.source.title);link.href=x.source.url;link.target="_blank";link.rel="noopener noreferrer";output.append(link,button("查看人物档案",()=>figures(true,p.id),"text-button"));
 }
 function draw(){const term=search.value.trim().toLocaleLowerCase(),filtered=evidence.filter(x=>{const p=byId.get(x.id);return (tier.value==="all"||tier.value===x.tier)&&[p.name,p.en,p.work,p.region,p.period,...p.claims.map(c=>c.summary)].map(searchText).join(" ").toLocaleLowerCase().includes(term)});select.replaceChildren();for(const x of filtered){const o=node("option","",referenceName(byId.get(x.id)));o.value=x.id;select.append(o)}count.textContent=filtered.length+" / "+people.length;select.disabled=!filtered.length;if(filtered.some(x=>x.id===selected))select.value=selected;drawDetail();if(!filtered.length)output.append(node("p","muted","未找到相关人物。"))}
 controls.append(search,tier,select);section.append(controls,count,output);search.oninput=draw;tier.onchange=draw;select.onchange=drawDetail;let initialized=false;section.addEventListener("toggle",()=>{if(section.open&&!initialized){initialized=true;draw()}});return section;
}
function renderThinkers(r,comparison){
 const section=node("section","thinker-report");section.append(node("h2","","历史思想人物对照"));
 if(comparison.status!=="matched"){section.append(node("p","muted",comparison.status==="special"?"专项测试不进行跨主题人物对照。":"当前没有足够明确的历史人物对照结果。"));return section}
 const leadIds=new Set(comparison.coLeaders),byId=new Map(r.map(d=>[d.id,d]));
 const list=node("div","thinker-results");
 for(const m of comparison.matches){
  const p=people.find(x=>x.id===m.id),profile=thinkerProfiles.find(x=>x.id===m.id),lead=leadIds.has(m.id),card=node("article","thinker-result"+(lead?" thinker-lead":""));
  const head=node("div","thinker-result-head"),name=node("div");
  name.append(node("span","muted",lead?(comparison.close?"并列接近":"选定议题最接近"):"其他接近人物"),node("h3","thinker-name",referenceName(p)),node("p","muted",p.period+" · "+p.region));
  const metric=node("div","thinker-count");metric.append(node("strong","",m.aligned+"/"+m.total),node("span","muted","相近"));head.append(pixelPortrait(p,lead?"lead":"medium"),name,metric);card.append(head,node("p","thinker-work",profile.scope));const alignedLabels=m.evidence.filter(e=>e.alignment>=25).map(e=>tr(byId.get(e.axis).name));if(alignedLabels.length)card.append(node("p","thinker-aligned",tr("相近")+"："+alignedLabels.join("、")));
  const evidence=node("details","thinker-evidence");evidence.open=false;evidence.append(node("summary","","人物对照依据"));
  for(const e of m.evidence){const d=byId.get(e.axis),pair=endpointScores(d.score),row=node("div","thinker-issue"),top=node("div","thinker-issue-head"),label=e.alignment>=25?"相近":e.alignment<=-25?"分歧":"中间倾向";
   top.append(node("strong","",tr(d.name)+" · "+tr(e.direction===1?d.right:d.left)),node("span","muted",label+" · "+(e.direction===1?pair.right:pair.left)+"%"));row.append(top,node("p","",e.note));evidence.append(row)}
  evidence.append(node("p","muted",p.caveat));const source=node("a","source",profile.source.title);source.href=profile.source.url;source.target="_blank";source.rel="noopener noreferrer";evidence.append(source);card.append(evidence,button("查看人物档案",()=>figures(true,p.id),"text-button"));list.append(card);
 }
 section.append(list);
 if(comparison.allMatches.length>comparison.matches.length){const more=node("details","thinker-evidence");more.append(node("summary","","查看全部人物对照"));for(const m of comparison.allMatches.slice(comparison.matches.length)){const p=people.find(x=>x.id===m.id),row=node("div","thinker-other-row");row.append(button(referenceName(p),()=>figures(true,p.id),"text-button"),node("span","muted",m.aligned+"/"+m.total+" "+tr("相近")));more.append(row)}section.append(more)}
 section.append(node("p","muted","历史人物并未填写本问卷。仅对照所列三个议题，不代表完整思想相似度。"));return section;
}
function reportSnapshot(overview,onGroup){
 const section=node("section","report-overview"),header=node("div","section-title");header.append(node("h2","","主题概览"),node("p","muted","点击主题查看详细维度"));section.append(header);
 const grid=node("div","overview-grid");
 for(const group of overview.groups){
  const card=groupTone(button("",()=>onGroup(group.group),"overview-topic"),group.group);
  const title=node("span","overview-topic-head");title.append(node("span","topic-color"),node("strong","",group.group),node("span","overview-coverage",group.available+"/"+group.total));
  const plots=node("span","overview-axes");
  for(const d of group.axes){
   const row=node("span","overview-axis"),name=node("span","overview-axis-name",d.name),track=node("span","overview-track"+(d.score===null?" is-missing":"")),value=node("span","overview-value",signed(d.score));
   if(d.score!==null){const bar=node("i","overview-direction"+(d.score<0?" is-left":" is-right"));bar.style.left=(d.score<0?50+d.score/2:50)+"%";bar.style.width=Math.abs(d.score)/2+"%";track.append(bar);const mid=node("i","overview-center");track.append(mid)}
   row.append(name,track,value);row.title=tr(d.left)+" / "+tr(d.right)+" · "+signed(d.score)+" · "+d.answered+"/"+d.asked;plots.append(row);
  }
  card.append(title,plots);card.setAttribute("aria-label",tr(group.group)+" · "+group.available+"/"+group.total+" · "+tr("查看详细维度"));grid.append(card);
 }
 section.append(grid,node("p","small-print","每条短线对应独立维度，左负右正，中央为0；— 表示无有效回答。主题内分数不合并。"));return section;
}
function results(){
 if(!session||session.index<session.questions.length)return home();clear("results");
 const r=measurements.scoreSession(session);if(!r)return home();const groups=summarizeResults(r),answered=r.reduce((n,d)=>n+d.answered,0),total=session.questions.length,available=r.filter(d=>d.score!==null).length;
 const overview=reportOverview(r),title=node("div","result-heading"),caption=node("div","report-title");
 caption.append(node("h1","","测试结果"),node("p","muted",recordTitle(session)+" · "+tr("个人价值观报告")));
 const metrics=node("div","report-metrics");
 for(const [label,value] of [["有效回答",answered+"/"+total],["无法判断",String(total-answered)],["有效维度",available+"/"+r.length]]){const m=node("div","report-metric");m.append(node("span","muted",label),node("strong","",value));metrics.append(m)}
 caption.append(metrics);
 const nav=node("div","report-tools"),more=node("details","report-export-menu"),moreOptions=node("div","report-export-options");more.append(node("summary","","更多导出"));nav.append(button("自定义分享",()=>customizeShare(r),"primary"));moreOptions.append(button("导出 PNG 长图",()=>exportImage(r)),button("打印 / 保存 PDF",()=>window.print()),button("导出结果 JSON",()=>downloadFile(new Blob([JSON.stringify({version:"0.57.0",...measurementVersion(),locale,ideologyMatch:matchIdeologies(r,ideologyProfiles,{special:session.mode==="special"}),thinkerComparison:compareThinkers(r,thinkerProfiles,{special:session.mode==="special"}),thinkerIssueComparison:thinkerIssueEvidence(r,people,thinkerProfiles,limitedThinkerProfiles),scope:session.mode==="special"?session.group:"all",scopeLabel:session.mode==="special"?tr(session.group):tr("综合测试"),groups:groups.map(g=>({...g,label:tr(g.group)})),referenceLabels:{traditions:Object.fromEntries(ideologies.map(p=>[p.id,referenceName(p)])),thinkers:Object.fromEntries(people.map(p=>[p.id,referenceName(p)]))},results:r.map(({id,group,name,left,right,score,asked,answered,dispersion})=>({id,group,name,left,right,labels:{group:tr(group),name:tr(name),left:tr(left),right:tr(right)},score,asked,answered,dispersion,endpoints:endpointScores(score)}))},null,2)],{type:"application/json"}),"ideoscope-results.json")));more.append(moreOptions);
 const saveStatus=node("p","history-status");saveStatus.setAttribute("role","status");const saveResult=button("保存至测评档案",()=>historySave(saveResult,saveStatus),"outline");nav.append(saveResult,more);const toolArea=node("div","report-tool-area");toolArea.append(nav,saveStatus);title.append(caption,toolArea);const match=matchIdeologies(r,ideologyProfiles,{special:session.mode==="special"});const conclusions=node("div","result-conclusions");conclusions.id="report-comparisons";conclusions.append(renderMatch(r,match),renderThinkers(r,compareThinkers(r,thinkerProfiles,{special:session.mode==="special"})));
 const reportNav=node("nav","report-section-nav");reportNav.setAttribute("aria-label",tr("报告导航"));
 function jumpReport(target){const section=document.getElementById(target);if(!section)return;const heading=section.querySelector("h2");if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}section.scrollIntoView({block:"start"})}
 for(const [id,label] of [["report-overview","主题概览"],["report-details","维度详情"],["report-comparisons","流派与人物对照"]]){reportNav.append(button(label,()=>jumpReport(id),"outline report-section-link"))}
 app.append(title,reportNav);
 const review=node("details","report-review panel"),reviewSummary=node("summary","","复核答题记录"),reviewBody=node("div","report-review-body"),reviewList=node("div","report-review-list"),reviewFilter=node("select","library-input");
 const unsure=session.questions.filter(q=>session.answers[q.id]===null).length;
 const reviewMeta=node("span","muted report-review-count",unsure+" "+tr("道无法判断"));
 reviewSummary.append(reviewMeta);review.append(reviewSummary);reviewFilter.setAttribute("aria-label",tr("复核范围"));
 for(const [value,label] of [["unsure","仅无法判断的题目"],["all","全部已答题"]]){const opt=node("option","",label);opt.value=value;reviewFilter.append(opt)}
 reviewFilter.value=unsure?"unsure":"all";
 function drawReview(){reviewList.replaceChildren();for(const [index,q] of session.questions.entries()){const value=session.answers[q.id];if(reviewFilter.value==="unsure"&&value!==null)continue;const row=button("",()=>{session.index=index;save();quiz()},"report-review-row"),copy=node("span","report-review-copy");copy.append(node("strong","",String(index+1)+". "+tr(q.text)),node("span","muted",value===null?"不了解 / 无法判断":choices[value+3]));row.append(copy,node("span","report-review-arrow","→"));reviewList.append(row)}if(!reviewList.childElementCount)reviewList.append(node("p","muted","没有符合条件的题目。"))}
 reviewFilter.onchange=drawReview;
 function syncReview(){if(review.open&&!reviewList.childElementCount)drawReview()}
 reviewSummary.addEventListener("click",e=>{e.preventDefault();review.open=!review.open;syncReview()});review.addEventListener("toggle",syncReview);
 reviewBody.append(reviewFilter,reviewList);review.append(reviewBody);
 const extra=followupQuestions(dimensions,session),nextSteps=node("section","report-next-steps");
 nextSteps.append(review);
 if(extra.length){const panel=node("section","panel followup-panel");panel.append(node("h2","","可选补测"),node("p","","优先补充有效回答不足或回答离散度较高的议题。本轮追加 "+extra.length+" 道未答题，覆盖 "+new Set(extra.map(q=>q.dimension)).size+" 个维度。这不是置信度评估，原结果仍可直接使用。"),button("追加 "+extra.length+" 道题",()=>extendSession(extra),"outline"));nextSteps.append(panel)}
 const filter=node("section","report-filter"),filterHead=node("div","report-filter-head");filter.id="report-details";
 filterHead.append(node("h2","","维度详情"));
 const controls=node("div","report-filter-controls"),search=node("input","library-input"),status=node("select","library-input");
 search.type="search";search.placeholder=tr("搜索维度或端点");search.setAttribute("aria-label",tr("搜索结果维度"));
 status.setAttribute("aria-label",tr("回答状态"));
 for(const [value,label] of [["all","全部维度"],["valid","有有效回答"],["missing","无有效回答"]]){const opt=node("option","",label);opt.value=value;status.append(opt)}
 const count=node("p","muted report-filter-count");count.setAttribute("role","status");
 const jump=node("nav","result-jump");jump.setAttribute("aria-label",tr("主题筛选"));let selectedGroup="";
 const chips=[];
 if(groups.length>1){
  for(const group of ["",...groups.map(g=>g.group)]){const b=button(group||"全部主题",()=>{selectedGroup=group;applyFilter()},"result-jump-button");b.setAttribute("aria-pressed",String(group===""));chips.push({group,b});jump.append(b)}
 }
 const grid=node("div","result-grid spectrum-grid"),details=answerDetails(session.questions,session.answers),sections=[];
 for(const g of groups){
  const p=groupTone(node("section","report-group spectrum-group"),g.group);
  const head=node("header","spectrum-group-heading");head.append(node("h2","",g.group),node("span","muted",g.answered+"/"+g.asked+" 题"));p.append(head);
  const axes=[];for(const d of r.filter(d=>d.group===g.group)){const el=renderAxis(d,details);p.append(el);axes.push({d,el})}
  sections.push({group:g.group,p,axes});grid.append(p)
 }
 const empty=node("div","report-empty", "没有符合筛选条件的维度。");empty.hidden=true;
 function applyFilter(){
  const term=search.value.trim().toLocaleLowerCase();let visible=0;
  for(const section of sections){let n=0;for(const {d,el} of section.axes){const labels=[d.name,d.left,d.right,d.group].map(searchText).join(" ").toLocaleLowerCase();const show=(!selectedGroup||selectedGroup===section.group)&&(!term||labels.includes(term))&&(status.value==="all"||(status.value==="valid"?d.score!==null:d.score===null));el.hidden=!show;if(show)n++}section.p.hidden=n===0;visible+=n}
  for(const {group,b} of chips)b.setAttribute("aria-pressed",String(group===selectedGroup));
  empty.hidden=visible!==0;count.textContent=tr("显示维度")+" "+visible+" / "+r.length;
 }
 const reset=button("重置筛选",()=>{selectedGroup="";search.value="";status.value="all";applyFilter()},"quiet");
 const snapshot=reportSnapshot(overview,group=>{selectedGroup=group;search.value="";status.value="all";applyFilter();jumpReport("report-details")});snapshot.id="report-overview";app.append(snapshot);
 if(session.mode==="special"){
  const expanded=expandSpecialSession(dimensions,session);
  if(expanded){
   const expand=node("section","panel report-expand");expand.id="report-expand";
   const copy=node("div","report-expand-copy");copy.append(node("h2","","继续综合测试"),node("p","muted","保留本次专项测试的全部答案，补齐其他主题，形成深度综合测试。"));
   const counts=node("div","report-expand-counts");
   for(const [label,value] of [["已完成",total],["新增题目",expanded.questions.length-total],["合计题目",expanded.questions.length]]){const cell=node("div");cell.append(node("strong","",String(value)),node("span","muted",label));counts.append(cell)}
   const start=button("继续答题",()=>{if(!confirm(tr("继续综合测试将替换当前独立专项报告，但保留所有已答题目。如需单独保留专项结果，请先保存档案或导出备份。继续？")))return;session=expanded;showQuestionMap=false;save();quiz()},"primary");
   expand.append(copy,counts,start,node("p","small-print","如需保留独立专项报告，请先保存至测评档案。"));app.append(expand)
  }
 }
 app.append(nextSteps,conclusions,allThinkerIssues(r));
 controls.append(search,status,reset);filterHead.append(count);filter.append(filterHead,controls);if(groups.length>1)filter.append(jump);
 filter.append(node("p","muted filter-note","筛选仅改变当前页面展示，导出仍包含完整报告。"));search.addEventListener("input",applyFilter);status.addEventListener("change",applyFilter);app.append(filter,empty);applyFilter();
 app.append(grid,node("p","result-method","端点分值为归一化得分，不是概率或支持率。"),node("p","result-method","50% / 50% 表示中立或两端平衡；没有有效回答的维度以 — 标记。各维度不合并为单一政治身份。"));
 const actions=node("div","actions");actions.append(button("返回首页",home),button("浏览思想资料及议题对照",()=>library(true)),button("浏览历史人物观点",()=>figures(true)),button("检查或修改最后一题",()=>{session.index=session.questions.length-1;save();quiz()}));app.append(actions,recordControls(),node("p","small-print","分享图片可能包含敏感的个人观点，请自行决定是否公开。"));
}
function axisFilter(){
 const select=node("select","library-input");select.setAttribute("aria-label",tr("相关测试议题"));
 const all=node("option","","全部议题");all.value="";select.append(all);
 for(const group of new Set(dimensions.map(d=>d.group))){const optgroup=node("optgroup");optgroup.label=tr(group);
 for(const d of dimensions.filter(d=>d.group===group)){const opt=node("option","",d.name);opt.value=d.id;optgroup.append(opt)}select.append(optgroup)}
 return select;
}
const knowledge=buildKnowledgeIndex(ideologies,people,ideologyProfiles,issueProfiles,[...thinkerProfiles,...limitedThinkerProfiles]);
const knowledgeTraditions=new Map(knowledge.traditions.map(e=>[e.id,e])),knowledgeFigures=new Map(knowledge.figures.map(e=>[e.id,e]));
function knowledgeLinks(title,links,entries,action){
 const part=node("section","knowledge-links");part.append(node("h3","library-topic-title",title));
 const list=node("div","knowledge-link-list");
 for(const item of links){const entry=entries.find(e=>e.id===item.id);if(!entry)continue;const b=button("",()=>action(entry.id),"knowledge-link");b.append(node("strong","",referenceName(entry)),node("span","muted",item.shared.map(id=>tr(dimensions.find(d=>d.id===id).name)).join(" · ")));list.append(b)}
 if(!links.length)list.append(node("p","muted","暂无共同议题索引。"));part.append(list);return part;
}
let atlasMode="topics",atlasTopic=null,atlasFirst=null,atlasSecond=null;
function atlas(fromResults=false,mode=atlasMode){
 clear("atlas");returnToResults=fromResults;atlasMode=mode;
 const h=node("div","page-title");h.append(node("h1","","思想索引"),node("p","muted","按共同议题、历史时期或流派资料浏览。共同议题不表示思想传承、认同或影响关系。"));app.append(h);
 const tabs=node("div","figure-view-switch");for(const [id,label] of [["topics","议题索引"],["timeline","历史时期"],["compare","流派比较"]]){const b=button(label,()=>atlas(fromResults,id),"outline");b.setAttribute("aria-pressed",String(id===mode));tabs.append(b)}app.append(tabs);
 if(mode==="topics"){
  const layout=node("div","catalog-layout atlas-index-layout"),index=node("div","catalog-index"),reader=node("article","catalog-reader");layout.append(index,reader);
  function open(d){atlasTopic=d.id;reader.replaceChildren();const h=node("header","dossier-head");h.append(node("p","dossier-meta",d.group),node("h2","",d.name),node("p","muted",tr(d.left)+" / "+tr(d.right)));reader.append(h);
   const links=pool=>pool.filter(e=>e.axes.includes(d.id)).map(e=>({id:e.id,shared:[d.id]}));
   reader.append(knowledgeLinks("相关思想流派",links(knowledge.traditions),ideologies,id=>library(fromResults,id)),knowledgeLinks("相关历史人物",links(knowledge.figures),people,id=>figures(fromResults,id)));
   for(const b of index.children)b.setAttribute("aria-pressed",String(b.dataset.id===d.id));
  }
  for(const d of dimensions){const b=button("",()=>open(d),"catalog-item");b.dataset.id=d.id;b.append(node("strong","",d.name),node("span","muted",d.group));index.append(b)}open(dimensions.find(d=>d.id===atlasTopic)??dimensions[0]);app.append(layout);
 }else if(mode==="timeline"){
  const periods=[["古代",["confucius","mozi","plato","aristotle","mencius","xunzi","hanfei","laozi","zhuangzi","cicero","shang-yang","socrates","epicurus","seneca","marcus-aurelius","kautilya"]],["古代晚期至中世纪",["augustine","al-farabi","aquinas","ibn-khaldun","zhu-xi","wang-anshi","chen-liang","ye-shi","marsilius"]],["文艺复兴与明代",["machiavelli","wang-yangming","bodin","thomas-more"]],["17世纪",["hobbes","locke","huang-zongxi","grotius","spinoza","gu-yanwu","wang-fuzhi","pufendorf"]],["18世纪",["montesquieu","rousseau","smith","burke","wollstonecraft","kant","hume","paine","condorcet","diderot"]],["18世纪末至19世纪",["bentham","tocqueville","mill","marx","engels","hegel","proudhon","bakunin","jefferson","saint-simon","fourier","owen","humboldt","nietzsche","godwin"]],["19世纪末至20世纪",["dubois","sun-yat-sen","liang-qichao","gandhi","lenin","mariategui","keynes","ambedkar","hayek","arendt","rawls","fanon","nozick","nkrumah","nyerere","kropotkin","luxemburg","weber","friedman","beauvoir","berlin","popper","foucault","gramsci","schmitt","oakeshott","dewey","rothbard","kang-youwei","hu-shi","chen-duxiu","yan-fu","mao-zedong","goldman"]],["20世纪后期至21世纪",["dussel","habermas","sen","ostrom"]]];
  const line=node("div","knowledge-timeline");line.append(node("p","muted","依据现有人物档案中的宽泛活动时期编排，组内不按出生年份精确排序。"));
  for(const [label,ids] of periods){const section=node("section","timeline-period"),entries=node("div","timeline-entries");section.append(node("h2","",label));for(const id of ids){const p=people.find(e=>e.id===id);if(!p)continue;const b=button("",()=>figures(fromResults,id),"timeline-person");b.dataset.id=id;b.append(pixelPortrait(p),node("strong","",referenceName(p)),node("span","muted",p.period));entries.append(b)}section.append(entries);line.append(section)}app.append(line);
 }else{
  const controls=node("div","library-controls"),first=node("select","library-input"),second=node("select","library-input"),output=node("div","knowledge-compare");
  first.setAttribute("aria-label",tr("选择前者流派"));second.setAttribute("aria-label",tr("选择后者流派"));
  for(const e of ideologies){for(const select of [first,second]){const o=node("option","",referenceName(e));o.value=e.id;select.append(o)}}
  first.value=atlasFirst??ideologies[0].id;second.value=atlasSecond??ideologies[1].id;
  function draw(){atlasFirst=first.value;atlasSecond=second.value;output.replaceChildren();if(first.value===second.value){output.append(node("p","muted","请选择两个不同流派。"));return}const a=ideologies.find(e=>e.id===first.value),b=ideologies.find(e=>e.id===second.value);
   const pair=node("div","knowledge-pair");for(const e of [a,b]){const col=node("article","panel");col.append(node("h2","",referenceName(e)),node("p","muted",e.period+" · "+e.family),node("p","",e.summary),node("p","small-print",e.caveat),button("查看流派资料",()=>library(fromResults,e.id),"text-button"));pair.append(col)}output.append(pair);
   const x=knowledgeTraditions.get(a.id),y=knowledgeTraditions.get(b.id),sets=[["共同议题",x.axes.filter(id=>y.axes.includes(id))],["仅前者索引",x.axes.filter(id=>!y.axes.includes(id))],["仅后者索引",y.axes.filter(id=>!x.axes.includes(id))]];
   const summary=node("section","panel");for(const [label,ids] of sets){summary.append(node("h3","",label+" · "+ids.length));const row=node("div","knowledge-axis-list");for(const id of ids){const d=dimensions.find(d=>d.id===id);row.append(button(d.name,()=>{atlasTopic=id;atlas(fromResults,"topics")},"outline"))}if(!ids.length)row.append(node("span","muted","暂无共同议题索引。"));summary.append(row)}output.append(summary);
   const profiles=[...ideologyProfiles,...issueProfiles],p=profiles.find(e=>e.id===a.id),q=profiles.find(e=>e.id===b.id);
   if(p&&q){const c=contrastProfiles([],p,q),section=node("section","panel");section.append(node("h2","","参考模型方向对照"),node("p","muted","未设定方向不等于反对。"));for(const row of c.rows){const d=dimensions.find(d=>d.id===row.axis),item=node("div","knowledge-model-row");item.append(node("strong","",d.name),node("span","",row.first===null?"未设定":row.first<0?d.left:d.right),node("span","",row.second===null?"未设定":row.second<0?d.left:d.right));section.append(item)}output.append(section)}
  }
  first.onchange=draw;second.onchange=draw;controls.append(first,second);app.append(controls,output);draw();
 }
 app.append(button(fromResults&&session?.index===session?.questions.length?"返回测试结果":"返回首页",fromResults&&session?.index===session?.questions.length?results:home));
}
function library(fromResults=false,preferredId=null){
 clear("library",preferredId);returnToResults=fromResults;
 const complete=session&&session.index>=session.questions.length;
 const own=complete?new Map(score(dimensions,session.questions,session.answers).map(d=>[d.id,d])):null;
 app.append(node("h1","","政治思想资料库"),node("p","",ideologies.length+" 个思想传统与分支 · 按名称或议题浏览。资料为概述而非流派的标准答案。"));
 const controls=node("div","library-controls"),search=node("input","library-input"),select=node("select","library-input");
 search.type="search";search.placeholder=tr("搜索流派、英文名、议题");search.setAttribute("aria-label",tr("搜索流派"));
 select.setAttribute("aria-label",tr("思想类别"));
 for(const family of ["全部类别",...new Set(ideologies.map(e=>e.family))]){const opt=node("option","",family);opt.value=family;select.append(opt)}
 const topicFilter=axisFilter(),modelFilter=node("select","library-input");modelFilter.setAttribute("aria-label",tr("模型类型"));for(const [value,label] of [["all","全部模型类型"],["general","综合参考模型"],["issue","议题参考模型"],["none","仅资料档案"]]){const opt=node("option","",label);opt.value=value;modelFilter.append(opt)}const generalMap=new Map(ideologyProfiles.map(p=>[p.id,p])),issueMap=new Map(issueProfiles.map(p=>[p.id,p]));const modelType=e=>generalMap.has(e.id)?"general":issueMap.has(e.id)?"issue":"none";const modelLabel=e=>({general:"综合参考模型",issue:"议题参考模型",none:"仅资料档案"}[modelType(e)]);controls.append(search,select,topicFilter,modelFilter);
 const note=node("div","note",own?"相关议题显示本次测试回答；资料库可独立浏览，不代表认同或推荐。":"不必答题即可浏览。完成测试后可并列查看相关议题上的个人回答。");
 const count=node("p","muted"),catalog=node("div","catalog-layout"),list=node("div","catalog-index"),reader=node("article","catalog-reader");catalog.append(list,reader);let selectedId=preferredId;
 app.append(button("思想索引",()=>atlas(fromResults),"outline"),controls,note,count,catalog);
 function draw(){const term=search.value.trim().toLocaleLowerCase(),family=select.value;const filtered=ideologies.filter(e=>{const ids=[...new Set([...e.topics,...(generalMap.get(e.id)?.anchors??[]).map(a=>a.axis),...(issueMap.get(e.id)?.anchors??[]).map(a=>a.axis)])];return (modelFilter.value==="all"||modelType(e)===modelFilter.value)&&(family==="全部类别"||e.family===family)&&(!topicFilter.value||ids.includes(topicFilter.value))&&[e.name,e.en,e.family,e.summary,...ids.map(id=>dimensions.find(d=>d.id===id).name)].map(searchText).join(" ").toLocaleLowerCase().includes(term)});
 count.textContent=tr(filtered.length+" / "+ideologies.length+" 条资料");list.replaceChildren();reader.replaceChildren();
 function open(e,action="replace"){selectedId=e.id;routeMeta("library",e.id,action);reader.replaceChildren();const detail=node("div","dossier"),summary=node("header","dossier-head");summary.append(node("p","dossier-meta",e.family),node("h2","",locale==="en"?e.en:e.name),node("p","muted",(locale==="en"?e.name:e.en)+" · "+tr(e.period)));detail.append(summary,node("p","",e.summary),node("div","note",e.caveat));
 const link=node("a","source",e.source.title+" · 阅读来源");link.href=e.source.url;link.target="_blank";link.rel="noopener noreferrer";detail.append(link,node("h3","library-topic-title","相关测试议题（编辑关联）"));
 for(const id of e.topics){const d=dimensions.find(x=>x.id===id),row=node("div","topic-row");row.append(node("strong","",d.name),node("span","muted",d.left+" — "+d.right));if(own){const a=own.get(id),pair=endpointScores(a.score);row.append(node("span","topic-value",pair===null?"你的回答：资料不足":tr("你的回答")+"："+tr(d.left)+" "+pair.left+"% / "+tr(d.right)+" "+pair.right+"%"));}detail.append(row)}
 const profile=generalMap.get(e.id)??issueMap.get(e.id);detail.append(node("h3","library-topic-title","模型对照议题"),node("p","muted",modelLabel(e)));if(profile){if(profile.scope)detail.append(node("p","",profile.scope));if(profile.caveat)detail.append(node("p","muted",profile.caveat));for(const a of profile.anchors){const d=dimensions.find(x=>x.id===a.axis),row=node("div","topic-row");row.append(node("strong","",d.name),node("span","muted",tr("文献方向")+"："+tr(a.direction===1?d.right:d.left)));if(profile.core)row.append(node("span","muted",profile.core.includes(a.axis)?"核心议题":"非核心议题"));if(a.note)row.append(node("p","",a.note));detail.append(row)}if(profile.source){const src=node("a","source",profile.source.title);src.href=profile.source.url;src.target="_blank";src.rel="noopener noreferrer";detail.append(src)}}const related=knowledgeTraditions.get(e.id);if(related){detail.append(knowledgeLinks("相关思想流派",related.related.slice(0,6),ideologies,id=>{search.value="";select.value="全部类别";topicFilter.value="";modelFilter.value="all";routeMeta("library",id,"push");selectedId=id;draw()}),knowledgeLinks("相关历史人物",related.figures.slice(0,6),people,id=>figures(fromResults,id)),node("p","small-print","共同议题为编辑索引，不代表思想传承或历史影响。"));}detail.append(button("比较此流派",()=>{atlasFirst=e.id;atlasSecond=ideologies.find(x=>x.id!==e.id).id;atlas(fromResults,"compare")},"outline"));detail.append(publicLink("library",e.id));reader.append(detail);for(const b of list.children){b.setAttribute("aria-pressed",String(b.dataset.id===e.id))}}
 for(const e of filtered){const b=button("",()=>open(e,"push"),"catalog-item");b.dataset.id=e.id;b.append(node("strong","",locale==="en"?e.en:e.name),node("span","muted",e.family),node("span","catalog-model-status",modelLabel(e)));list.append(b)}
 if(filtered.length)open(filtered.find(e=>e.id===selectedId)||filtered[0]);
 if(!filtered.length)list.append(node("p","muted","未找到相关资料。"))}
 search.addEventListener("input",draw);select.addEventListener("change",draw);topicFilter.addEventListener("change",draw);modelFilter.addEventListener("change",draw);draw();app.append(button(fromResults&&complete?"返回测试结果":"返回首页",fromResults&&complete?results:home));
}
let statesSelected=null,statesSecond=null,statesMode="browse";
function statesPage(preferredId=null,mode=statesMode){
 clear("states",preferredId);statesMode=mode;if(preferredId)statesSelected=preferredId;
 const title=node("div","page-title");title.append(node("h1","","历史政治人物"),node("p","muted","独立的施政记录图鉴：按历史背景、制度实践及争议阅读，不推定政治人格或参与测评排名。"));app.append(title);
 const tabs=node("div","figure-view-switch");for(const [id,label] of [["browse","浏览档案"],["compare","施政比较"]]){const b=button(label,()=>statesPage(null,id),"outline");b.setAttribute("aria-pressed",String(id===mode));tabs.append(b)}tabs.append(button("思想家图鉴",()=>figures(false),"outline"));app.append(tabs);
 const byAxis=new Map(dimensions.map(d=>[d.id,d]));
 function dossier(p){const card=node("article","dossier state-dossier"),head=node("header","dossier-head");head.append(node("p","dossier-meta",p.region+" · "+p.era),node("h2","",referenceName(p)),node("p","muted",p.period+" · "+p.role));card.append(head,node("h3","library-topic-title","历史背景"),node("p","",p.context),node("h3","library-topic-title","制度实践"));
 for(const e of p.events){const row=node("div","topic-row");row.append(node("strong","",byAxis.get(e.axis).name),node("span","muted",e.date),node("p","",e.summary));card.append(row)}
 card.append(node("h3","library-topic-title","历史限制与争议"),node("div","note",p.caveat),node("h3","library-topic-title","参考资料"));
 for(const src of p.sources){const a=node("a","source state-source",src.title);a.href=src.url;a.target="_blank";a.rel="noopener noreferrer";card.append(a)}
 if(p.thinkerId)card.append(button("查看思想文献档案",()=>figures(false,p.thinkerId),"text-button"));card.append(node("p","small-print","议题标签仅用于索引历史实践，不代表现代问卷答案。"));return card}
 if(mode==="compare"){const controls=node("div","library-controls"),a=node("select","library-input"),b=node("select","library-input"),out=node("div","knowledge-pair");a.setAttribute("aria-label",tr("选择第一位政治人物"));b.setAttribute("aria-label",tr("选择第二位政治人物"));for(const p of filterStatespeople(statespeople)){for(const s of [a,b]){const o=node("option","",referenceName(p));o.value=p.id;s.append(o)}}a.value=statesSelected??statespeople[0].id;b.value=statesSecond??statespeople.find(p=>p.id!==a.value).id;
 function draw(){statesSelected=a.value;statesSecond=b.value;out.replaceChildren();if(a.value===b.value){out.append(node("p","muted","请选择两位不同人物。"));return}for(const id of [a.value,b.value])out.append(dossier(statespeople.find(p=>p.id===id)))}a.onchange=draw;b.onchange=draw;controls.append(a,b);app.append(controls,out);draw();
 }else{const controls=node("div","library-controls"),search=node("input","library-input"),region=node("select","library-input"),era=node("select","library-input"),axis=axisFilter(),count=node("p","muted"),layout=node("div","catalog-layout"),list=node("div","catalog-index"),reader=node("div","catalog-reader");search.type="search";search.placeholder=tr("搜索历史政治人物");search.setAttribute("aria-label",tr("搜索历史政治人物"));region.setAttribute("aria-label",tr("政治人物地区"));era.setAttribute("aria-label",tr("政治人物时期"));for(const [s,values,label] of [[region,[...new Set(statespeople.map(p=>p.region))],"全部地区"],[era,[...new Set(statespeople.map(p=>p.era))],"全部时期"]]){const o=node("option","",label);o.value="";s.append(o);for(const v of values){const o=node("option","",v);o.value=v;s.append(o)}}controls.append(search,region,era,axis);layout.append(list,reader);app.append(controls,count,layout);
 function open(p,action="replace"){statesSelected=p.id;routeMeta("states",p.id,action);reader.replaceChildren(dossier(p),publicLink("states",p.id));for(const b of list.children)b.setAttribute("aria-pressed",String(b.dataset.id===p.id))}
 function draw(){const filtered=filterStatespeople(statespeople,{query:search.value,region:region.value,era:era.value,axis:axis.value,localize:searchText});count.textContent=filtered.length+" / "+statespeople.length;list.replaceChildren();reader.replaceChildren();for(const p of filtered){const b=button("",()=>open(p,"push"),"catalog-item state-item");b.dataset.id=p.id;b.append(node("strong","",referenceName(p)),node("span","muted",p.period+" · "+p.region));list.append(b)}if(filtered.length)open(filtered.find(p=>p.id===statesSelected)??filtered[0]);else reader.append(node("p","muted","未找到相关人物。"))}
 search.oninput=draw;region.onchange=draw;era.onchange=draw;axis.onchange=draw;draw()}
 app.append(button("返回首页",home));
}
function figures(fromResults=false,preferredId=null){
 clear("figures",preferredId);returnToResults=fromResults;
 const rankedIds=new Set(thinkerProfiles.map(p=>p.id)),limitedIds=new Set(limitedThinkerProfiles.map(p=>p.id)),profileById=new Map([...thinkerProfiles,...limitedThinkerProfiles].map(p=>[p.id,p]));
 const complete=session&&session.index>=session.questions.length;
 const own=complete?new Map(score(dimensions,session.questions,session.answers).map(d=>[d.id,d])):null;
 app.append(node("h1","","政治思想人物"),node("p","",people.length+" 位历史思想家 · 著作、观点、历史背景及研究来源。"));
 const controls=node("div","library-controls"),search=node("input","library-input"),select=node("select","library-input");
 search.type="search";search.placeholder=tr("搜索姓名、著作、政治议题");search.setAttribute("aria-label",tr("搜索人物"));
 select.setAttribute("aria-label",tr("历史范围"));
 for(const region of ["全部范围",...new Set(people.map(p=>p.region))]){const opt=node("option","",region);opt.value=region;select.append(opt)}
 const topicFilter=axisFilter(),modelFilter=node("select","library-input");modelFilter.setAttribute("aria-label",tr("可参与结果对照"));for(const [v,t] of [["all","全部人物"],["matched","三议题参考模型"],["limited","限定方向对照"],["context","文献背景对照"]]){const opt=node("option","",t);opt.value=v;modelFilter.append(opt)}controls.append(search,select,topicFilter,modelFilter);
 const count=node("p","muted"),catalog=node("div","catalog-layout"),list=node("div","catalog-index"),reader=node("article","catalog-reader"),gallery=node("div","figure-gallery");catalog.append(list,reader);let selectedId=preferredId,displayMode="list";
 const switcher=node("div","figure-view-switch");const listMode=button("列表",()=>setMode("list"),"outline"),galleryMode=button("图鉴",()=>setMode("gallery"),"outline");switcher.append(listMode,galleryMode);
 function setMode(mode){displayMode=mode;listMode.setAttribute("aria-pressed",String(mode==="list"));galleryMode.setAttribute("aria-pressed",String(mode==="gallery"));catalog.hidden=mode!=="list";gallery.hidden=mode!=="gallery";}setMode("list");
 app.append(button("历史时期",()=>atlas(fromResults,"timeline"),"outline"),button("历史政治人物",()=>statesPage(),"outline"),controls,node("div","note","人物观点是带历史语境的文献摘要，并非人物实际填写过本问卷。相关议题用于有限的文献观点对照，不计算完整人物思想相似度或政治身份。"),switcher,count,gallery,catalog);
 function draw(){const term=search.value.trim().toLocaleLowerCase(),region=select.value;
 const filtered=people.filter(p=>{const anchors=profileById.get(p.id)?.anchors??[];const axes=[...p.claims.map(c=>c.axis),...anchors.map(a=>a.axis)];return (modelFilter.value==="all"||(modelFilter.value==="matched"&&rankedIds.has(p.id))||(modelFilter.value==="limited"&&limitedIds.has(p.id))||(modelFilter.value==="context"&&!profileById.has(p.id)))&&(region==="全部范围"||p.region===region)&&(!topicFilter.value||axes.includes(topicFilter.value))&&[p.name,p.en,p.region,p.period,p.work,...p.claims.map(c=>c.summary),...anchors.map(a=>a.note),...axes.map(id=>dimensions.find(d=>d.id===id).name)].map(searchText).join(" ").toLocaleLowerCase().includes(term)});
 count.textContent=tr(filtered.length+" / "+people.length+" 位人物");list.replaceChildren();reader.replaceChildren();gallery.replaceChildren();
 function open(p,action="replace"){selectedId=p.id;routeMeta("figures",p.id,action);reader.replaceChildren();const card=node("div","dossier"),head=node("header","dossier-head");const identity=node("div","portrait-identity");identity.append(node("p","dossier-meta",p.region),node("h2","",locale==="en"?p.en:p.name),node("p","muted",(locale==="en"?p.name:p.en)+" · "+tr(p.period)));head.classList.add("dossier-portrait-head");head.append(pixelPortrait(p,"large"),identity);card.append(head,portraitCredit(p),node("p","dossier-work",p.work));
 for(const c of p.claims){const d=dimensions.find(x=>x.id===c.axis),row=node("div","topic-row");row.append(node("strong","",d.name),node("p","figure-statement",c.summary));
 if(own){const a=own.get(d.id);row.append(node("span","muted","现代测试议题："+d.left+" — "+d.right),node("span","topic-value",a.score===null?"你的回答：资料不足":tr("你的回答")+"："+tr(d.left)+" "+endpointScores(a.score).left+"% / "+tr(d.right)+" "+endpointScores(a.score).right+"%"))}card.append(row)}
 const profile=profileById.get(p.id);card.append(node("h3","library-topic-title","文献对照议题"));if(profile){card.append(node("p","muted",rankedIds.has(p.id)?"三议题参考模型":"限定方向对照（不参与排名）"),node("p","dossier-work",profile.scope));for(const a of profile.anchors){const d=dimensions.find(x=>x.id===a.axis),row=node("div","topic-row");row.append(node("strong","",tr(d.name)+" · "+tr(a.direction===1?d.right:d.left)),node("p","figure-statement",a.note));if(own){const s=own.get(a.axis).score;row.append(node("span","topic-value",s===null?"你的回答：资料不足":tr("你的回答")+"："+tr(s*a.direction>=25?"相近":s*a.direction<=-25?"分歧":"中间倾向")))}card.append(row)}const src=node("a","source",profile.source.title+" · "+tr("阅读研究来源"));src.href=profile.source.url;src.target="_blank";src.rel="noopener noreferrer";card.append(src,node("p","muted","人物对照仅覆盖列出的议题。"));}else card.append(node("p","muted","仅并列展示文献观点与相关维度的本人回答，不推定人物方向，不参与排序。"));card.append(node("div","note",p.caveat));const link=node("a","source",p.source.title+" · 阅读研究来源");link.href=p.source.url;link.target="_blank";link.rel="noopener noreferrer";card.append(link);const related=knowledgeFigures.get(p.id);if(related)card.append(knowledgeLinks("相关思想流派",related.traditions.slice(0,8),ideologies,id=>library(fromResults,id)),node("p","small-print","共同议题为编辑索引，不代表思想传承或历史影响。"));for(const state of statespeople.filter(s=>s.thinkerId===p.id))card.append(button("查看历史施政档案",()=>statesPage(state.id,"browse"),"outline"));card.append(publicLink("figures",p.id));reader.append(card);for(const b of list.children){b.setAttribute("aria-pressed",String(b.dataset.id===p.id))}}
 for(const p of filtered){const b=button("",()=>open(p,"push"),"catalog-item");b.dataset.id=p.id;const info=node("span","catalog-person-info");info.append(node("strong","",locale==="en"?p.en:p.name),node("span","muted",p.period),node("span","catalog-model-status",rankedIds.has(p.id)?"三议题参考模型":limitedIds.has(p.id)?"限定方向对照":"文献背景对照"));b.classList.add("catalog-person");b.append(pixelPortrait(p),info);list.append(b);const tile=button("",()=>{open(p,"push");setMode("list");reader.scrollIntoView({block:"nearest"})},"figure-gallery-tile");tile.append(pixelPortrait(p,"large"),node("strong","",referenceName(p)),node("span","muted",p.period));tile.dataset.id=p.id;gallery.append(tile)}
 if(filtered.length)open(filtered.find(p=>p.id===selectedId)||filtered[0]);
 if(!filtered.length){list.append(node("p","muted","未找到相关人物。"));gallery.append(node("p","muted","未找到相关人物。"))}}
 search.addEventListener("input",draw);select.addEventListener("change",draw);topicFilter.addEventListener("change",draw);modelFilter.addEventListener("change",draw);draw();app.append(button(fromResults&&complete?"返回测试结果":"返回首页",fromResults&&complete?results:home));
}
function about(){clear("about");app.append(node("h1","","测量说明"),node("p","","当前包含 8 个主题、48 条测量轴、480 道原创试测陈述。采用七级同意量表和独立的无法判断选项。"));const p=node("section","panel");p.append(node("h2","","方法"),node("p","","每项陈述标注方向，反向题转换后，按每轴有效回答计算均值并映射至 −100 至 +100。轴之间不合并为整体左右翼分数。题目方向与两端定义均可在开源数据文件中查看。"),node("p","","当前尚无代表性样本、信度或效度验证；每轴题量有限。标准、深度和完整模式使用等量的双向题目；离散度为方向转换后的回答标准差，不是置信度或信度。综合测试按人工方向模型展示流派参考，不判定政治身份。人物对照分为三议题参考、限定方向和文献背景三类；历史人物没有填写过本问卷，结果不代表完整思想相似度。专项测试只覆盖一个主题。补测按有效回答数和离散度排序，优先补足正反向题，是规则式选题而非IRT测量。题目为原创，设计参考见SOURCES.md。"),node("p","","抽题优先覆盖不同政策情境，尽量减少同向近义陈述重复出现；完整题库仍包含全部题目。该规则基于编辑复核，不是统计区分度验证。"),node("h2","","隐私"),node("p","","答题、计分和报告生成均在浏览器内完成。网站不要求账号，不将答题记录发送到服务器，也不使用分析追踪或第三方脚本。普通访问请求仍可能产生服务器访问日志。当前答题记录保存在本机，可在首页清除或手动导出备份。测评档案仅在主动保存时记录分数摘要，最多20份，可逐份或全部删除；清除当前答题记录不会删除独立档案。备份包含完整答题记录，请妥善保管；分享卡片仅包含所选结果摘要。点击外部文献链接后适用相应网站的隐私规则。"));app.append(p,publicLink("about"),button("返回首页",home))}
function applyTheme(){document.documentElement.dataset.theme=theme;document.getElementById("theme").value=theme;}
document.getElementById("theme").addEventListener("change",e=>{if(!["system","light","dark"].includes(e.target.value))return;theme=e.target.value;try{localStorage.setItem("ideoscope.theme",theme)}catch{}applyTheme()});
function applyLocale(){
 document.documentElement.lang=locale;
 document.querySelector(".skip-link").textContent=tr("跳至主要内容");
 document.title="Ideoscope · "+tr("政治价值观测试");
 for(const [id,label] of [["library","思想资料"],["figures","人物"],["history","档案"],["about","测量说明"]])document.getElementById(id).textContent=tr(label);
 document.getElementById("footer-label").textContent="Ideoscope / v0.57.0 · "+tr("开源测试")+" · ";
 const themePicker=document.getElementById("theme");themePicker.setAttribute("aria-label",tr("外观"));for(const opt of themePicker.options)opt.textContent=tr(({system:"跟随系统",light:"浅色",dark:"深色"})[opt.value]);
 const picker=document.getElementById("locale");picker.value=locale;picker.setAttribute("aria-label",tr("语言"));
}
document.getElementById("locale").addEventListener("change",e=>{
 if(!locales.includes(e.target.value))return;
 const selected=app.querySelector(".catalog-index .catalog-item[aria-pressed=\"true\"]")?.dataset.id??null;
 locale=e.target.value;try{localStorage.setItem("ideoscope.locale",locale)}catch{}
 applyLocale();
 restoringRoute=true;
 try{if(view==="quiz")quiz();else if(view==="results")results();else if(view==="library")library(returnToResults,selected);else if(view==="figures")figures(returnToResults,selected);else if(view==="about")about();else if(view==="history")historyPage();else if(view==="atlas")atlas(returnToResults);else if(view==="states")statesPage();else home();}finally{restoringRoute=false}
});
applyTheme();applyLocale();
document.querySelector("#history").onclick=historyPage;document.querySelector("#about").onclick=about;document.querySelector("#library").onclick=()=>library(false);document.querySelector("#figures").onclick=()=>figures(false);document.querySelector(".brand").onclick=e=>{e.preventDefault();home()};
document.addEventListener("keydown",e=>{if(e.target instanceof HTMLElement&&e.target.closest("input,select,textarea,[contenteditable],button,summary"))return;if(!e.defaultPrevented&&!e.isComposing&&view==="quiz"&&session&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey&&!e.repeat){if(/^[1-8]$/.test(e.key)){e.preventDefault();const i=Number(e.key)-1;answer(i===7?null:i-3)}else if(e.key==="ArrowLeft"&&session.index>0){e.preventDefault();gotoQuestion(session.index-1)}else if(e.key==="ArrowRight"&&Object.hasOwn(session.answers,session.questions[session.index]?.id)){e.preventDefault();gotoQuestion(session.index+1)}}});
function restoreRoute(route,privateView=null){
 restoringRoute=true;
 try{
  if(route.locale){locale=route.locale;applyLocale()}
  switch(route.view){
   case "library":library(false,route.id);break;
   case "figures":figures(false,route.id);break;
   case "states":statesSelected=route.id;statesPage(route.id,"browse");break;
   case "about":about();break;
   case "atlas":atlas(false,"topics");break;
   default:
    if(privateView==="quiz"&&session)quiz();
    else if(privateView==="results"&&session&&session.index===session.questions.length)results();
    else if(privateView==="history")historyPage();
    else home();
  }
 }finally{restoringRoute=false}
}
window.addEventListener("popstate",e=>restoreRoute(publicRoute(new URLSearchParams(location.search),collections),e.state?.ideoscopeView));
restoreRoute(initialRoute);
