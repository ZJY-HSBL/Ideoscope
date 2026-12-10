import {chromium} from "playwright";
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile,mkdir} from "node:fs/promises";
import {fileURLToPath} from "node:url";
import path from "node:path";
const root=fileURLToPath(new URL("../",import.meta.url));
const mime={".html":"text/html",".js":"text/javascript",".css":"text/css",".svg":"image/svg+xml"};
const server=createServer(async(req,res)=>{try{const url=new URL(req.url,"http://localhost"),name=url.pathname==="/"?"index.html":url.pathname.slice(1);if(!["index.html","style.css","app.js","engine.js","data.js","logo.svg"].includes(name)){res.writeHead(404).end();return}const bytes=await readFile(path.join(root,name));res.writeHead(200,{"Content-Type":mime[path.extname(name)]});res.end(bytes)}catch{res.writeHead(500).end()}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));const url="http://127.0.0.1:"+server.address().port;
let browser;
try{
 browser=await chromium.launch({headless:true});const page=await browser.newPage({viewport:{width:1280,height:900},acceptDownloads:true}),errors=[];page.on("pageerror",e=>errors.push(e.message));
 await mkdir(path.join(root,"ui-checks"),{recursive:true});
 await page.goto(url);await page.locator(".atlas-topic").first().waitFor();assert.equal(await page.locator(".atlas-topic").count(),8);assert.equal(await page.locator(".mode-row").count(),5);
 await page.screenshot({path:path.join(root,"ui-checks/home-desktop.png"),fullPage:true});
 await page.selectOption("#theme","dark");assert.equal(await page.locator("html").getAttribute("data-theme"),"dark");await page.screenshot({path:path.join(root,"ui-checks/home-dark.png"),fullPage:true});await page.selectOption("#theme","light");
 await page.locator(".atlas-topic").first().click();await page.locator(".answer").first().waitFor();assert.equal(await page.locator(".answer").count(),8);
 await page.screenshot({path:path.join(root,"ui-checks/quiz.png"),fullPage:true});
 for(let n=0;n<24;n++)await page.locator(".answer").nth(3).click();
 await page.locator(".report-axis").first().waitFor();assert.equal(await page.locator(".report-axis").count(),6);assert.equal(await page.locator(".spectrum-bar").count(),6);assert.equal(await page.locator(".endpoint-number").first().textContent(),"50%");assert.equal(await page.locator(".match-report h2").textContent(),"匹配不足");
 const [download]=await Promise.all([page.waitForEvent("download"),page.getByRole("button",{name:"导出 PNG 长图",exact:true}).click()]);assert.equal(download.suggestedFilename(),"ideoscope-report.png");await download.saveAs(path.join(root,"ui-checks/report-export.png"));
 await page.screenshot({path:path.join(root,"ui-checks/results.png"),fullPage:true});
 await page.locator(".brand").click();await page.on("dialog",d=>d.accept());await page.locator('input[value="quick"]').check();await page.locator(".start-test").click();for(let n=0;n<48;n++)await page.locator(".answer").nth(n%8).click();await page.locator(".spectrum-bar").first().waitFor();assert.equal(await page.locator(".spectrum-bar").count(),48);assert.equal(await page.locator(".spectrum-missing").count(),6);await page.screenshot({path:path.join(root,"ui-checks/full-results.png"),fullPage:true});
 await page.evaluate(async()=>{const {ideologyProfiles}=await import("/data.js");const profile=ideologyProfiles.find(p=>p.id==="social-democracy");const target=new Map(profile.anchors.map(a=>[a.axis,a.direction]));const key="ideoscope.v0.1.session",s=JSON.parse(localStorage.getItem(key));for(const q of s.questions)s.answers[q.id]=target.has(q.dimension)?-3*target.get(q.dimension)*q.direction:0;localStorage.setItem(key,JSON.stringify(s))});await page.reload();await page.getByRole("button",{name:"查看上次结果",exact:true}).click();await page.locator(".match-name").waitFor();assert.equal(await page.locator(".match-name").textContent(),"社会民主主义");await page.screenshot({path:path.join(root,"ui-checks/ideology-match.png"),fullPage:true});await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));await page.screenshot({path:path.join(root,"ui-checks/results-mobile.png"),fullPage:true});await page.setViewportSize({width:1280,height:900});await page.locator("#figures").click();await page.locator(".catalog-item").first().waitFor();assert.equal(await page.locator(".catalog-item").count(),30);await page.locator(".catalog-item").nth(1).click();assert.equal(await page.locator(".catalog-item").nth(1).getAttribute("aria-pressed"),"true");assert.equal(await page.locator(".dossier-head h2").textContent(),"孟子");await page.screenshot({path:path.join(root,"ui-checks/figures.png"),fullPage:true});
 await page.locator("#library").click();assert.equal(await page.locator(".catalog-item").count(),48);await page.locator(".library-input[type=search]").fill("马克思");assert.ok(await page.locator(".catalog-item").count()>0);
 await page.locator(".brand").click();await page.setViewportSize({width:390,height:844});await page.selectOption("#locale","zh-TW");assert.equal(await page.locator("html").getAttribute("lang"),"zh-TW");await page.screenshot({path:path.join(root,"ui-checks/home-mobile.png"),fullPage:true});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));assert.deepEqual(errors,[]);console.log("Browser smoke passed.");
}finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
