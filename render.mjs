#!/usr/bin/env node
// Render film Bayangan Mbut Lepas Part 1 57,4 dtk, 1080x1920, 24fps, 1378 frame.
// Workflow lama 15 job: matrix start -> indeks chunk, PER=108 frame.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
const root = path.dirname(fileURLToPath(import.meta.url));
const starts = [117,214,311,408,505,704,804,904,1004,1104,1295,1396,1497,1598,1699];
const idx = starts.indexOf(parseInt(process.argv[2] ?? '117', 10));
if (idx < 0) { console.error('start tidak dikenal'); process.exit(2); }
const FPS=24, W=1080, H=1920, TOTAL=1378, PER=108;
const start=idx*PER, end=Math.min(TOTAL,start+PER);
const outDir=path.resolve(process.argv[4] ?? path.join(root,'out'));
fs.mkdirSync(outDir,{recursive:true});
const chromePath=[process.env.CHROME_PATH,'/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser'].find(p=>p&&fs.existsSync(p));
if(!chromePath){console.error('Chrome tidak ketemu');process.exit(2);}
console.log('chunk',idx,'frame',start,'-',end);
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json'};
const server=http.createServer((req,res)=>{
  const p=decodeURIComponent(new URL(req.url,'http://x').pathname);
  const file=p==='/scene.html'?path.join(root,'bayangan/scene.html'):path.join(root,p);
  if(!file.startsWith(root)||!fs.existsSync(file)||fs.statSync(file).isDirectory()){res.writeHead(404);res.end();return;}
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});
  fs.createReadStream(file).pipe(res);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url=`http://127.0.0.1:${server.address().port}/scene.html`;
let browser=null;
async function launch(){ if(browser){try{await browser.close()}catch{}}
  browser=await puppeteer.launch({executablePath:chromePath,headless:'new',protocolTimeout:300000,
    args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--hide-scrollbars','--disable-extensions','--mute-audio']});}
async function openPage(){ const page=await browser.newPage();
  page.on('pageerror',e=>console.log('PAGEERROR',e.message));
  await page.setViewport({width:W,height:H});
  await page.goto(url,{waitUntil:'networkidle0',timeout:180000});
  await page.waitForFunction(()=>document.title==='READY',{timeout:180000});
  return page;}
const fp=i=>path.join(outDir,`f${String(i).padStart(5,'0')}.jpg`);
const okF=i=>fs.existsSync(fp(i))&&fs.statSync(fp(i)).size>8000;
try{
  await launch(); let page=await openPage(); const t0=Date.now(); let done=0;
  for(let pass=1;pass<=3;pass++){
    const todo=[]; for(let i=start;i<end;i++) if(!okF(i)) todo.push(i);
    if(!todo.length) break;
    console.log(`pass ${pass}: ${todo.length} frame`);
    for(const i of todo){
      let ok=false;
      for(let a=1;a<=3&&!ok;a++){
        try{ await page.evaluate(t=>window.setSceneTime(t),i/FPS);
          await page.screenshot({path:fp(i),type:'jpeg',quality:90,timeout:120000});
          ok=okF(i);
        }catch(e){ console.log(`frame ${i} gagal: ${e.message}`);
          try{await page.close()}catch{}
          try{page=await openPage()}catch{await launch();page=await openPage();} }
      }
      if(ok&&++done%24===0) console.log(`chunk ${idx}: ${done}/${end-start} ${((Date.now()-t0)/1000).toFixed(0)}s`);
    }
  }
  const missing=[]; for(let i=start;i<end;i++) if(!okF(i)) missing.push(i);
  console.log(`SELESAI chunk ${idx} ${end-start-missing.length}/${end-start}`);
  if(missing.length) console.log('HILANG:',missing.join(','));
}catch(e){console.error('FATAL (exit 0)',e);}
finally{ try{if(browser)await browser.close()}catch{} server.close(); }
