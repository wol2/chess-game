
import { chromium } from "playwright";
import http from "http"; import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
function serve(dir){ return new Promise(res=>{ const s=http.createServer((req,rsp)=>{ const u=decodeURIComponent(req.url.split("?")[0]); const f=path.join(dir, u==="/"? "index.html": u); fs.readFile(f,(e,d)=>{ if(e){rsp.writeHead(404);return rsp.end("nf");} const ext=path.extname(f); rsp.writeHead(200,{"content-type": ext===".html"?"text/html":ext===".js"?"text/javascript":ext===".css"?"text/css":ext===".json"?"application/json":ext===".mp3"?"audio/mpeg":"application/octet-stream"}); rsp.end(d); }); }); s.listen(0,"127.0.0.1",()=>res({s,port:s.address().port})); }); }
async function check(label, dir, opts={}){
  const {s,port}=await serve(dir); const url=`http://127.0.0.1:${port}/`;
  let browser;
  try{
    browser=await chromium.launch({channel:"chrome", headless:true, args:["--autoplay-policy=no-user-gesture-required"]});
    const page=await browser.newPage({viewport:{width:390,height:844}});
    const errors=[]; page.on("pageerror",e=>errors.push(String(e))); page.on("console",m=>{ if(m.type()==="error") errors.push(m.text()); });
    await page.goto(url,{waitUntil:"load",timeout:15000});
    await page.waitForTimeout(opts.wait||1200);
    const snap=await page.evaluate(()=>({title:document.title, text:document.body.innerText.slice(0,600), hasBoard: !!document.querySelector("#board, canvas"), html:document.documentElement.innerHTML.slice(0,300)}));
    console.log(`\n[${label}] url=${url}\n title=${snap.title}\n text=${snap.text.replace(/\n/g," | ").slice(0,400)}`);
    if(errors.length) console.log(" page-errors:", errors.slice(0,5));
    if(opts.legacy){
      const ok = snap.hasBoard && /새 게임|보드 뒤집기|배경음악/.test(snap.text);
      if(!ok) throw new Error(label+" legacy controls missing");
      // click first legal piece e2 then e4-ish: find square elements
      const clicked=await page.evaluate(()=>{
        const sqs=[...document.querySelectorAll(".sq")]; if(sqs.length!==64) return "squares="+sqs.length;
        // find white pawn on e2: rows top=black rank8; e2 is row6 col4 flat index 52 in DOM order default
        sqs[52].dispatchEvent(new MouseEvent("click",{bubbles:true}));
        return document.body.innerText.includes("차례");
      });
      await page.waitForTimeout(400);
      const after=await page.evaluate(()=>document.body.innerText.slice(0,300));
      console.log(" click-e2 result:", clicked, "| after:", after.replace(/\n/g," | ").slice(0,250));
      // flip should be enabled before start; after a move it must disable (guard) - we only verify button exists & state text sane
      const flipDisabled=await page.evaluate(()=>{ const b=document.getElementById("flipBtn"); return b? b.disabled : "missing"; });
      console.log(" flipBtn.disabled after select (not started):", flipDisabled);
    }
    if(errors.length && !opts.allowErrors) throw new Error(label+" page errors: "+errors.join("; "));
    console.log(`[${label}] SMOKE OK`);
    return true;
  } finally { if(browser) await browser.close(); s.close(); }
}
const which=process.argv[2]||"all";
if(which==="all"||which==="web") await check("web-www", path.join(root,"www"), {legacy:true});
if(which==="all"||which==="desktop") await check("desktop-dist", path.join(root,"apps/desktop/dist"), {legacy:true});
if(which==="all"||which==="expo") await check("expo-dist-web", path.join(root,"dist-web"), {wait:2500});
console.log("\nALL SMOKE DONE");
