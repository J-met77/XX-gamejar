const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict');
process.chdir(path.resolve(__dirname,'..'));
require('node:fs').mkdirSync('tmp/qa',{recursive:true});
(async()=>{const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const p=await browser.newPage({viewport:{width:1296,height:840}}),err=[];p.on('pageerror',e=>err.push(e.message));p.on('request',q=>{if(/^https?:/.test(q.url()))err.push(q.url())});
  await p.goto(require('node:url').pathToFileURL(path.resolve('六人联机/release/接梗-单机排练.html')).href);
  await p.waitForSelector('[data-op="solo"]',{timeout:3000});
  assert(await p.evaluate(()=>getComputedStyle(document.querySelector('.cover')).backgroundImage.includes('data:image')));
  await p.screenshot({path:'tmp/qa/desktop.png'});
  await p.click('[data-op="solo"]');await p.waitForSelector('.hero',{timeout:3000});
  assert(await p.evaluate(()=>getComputedStyle(document.querySelector('.hero')).backgroundImage.includes('data:image')));
  await p.evaluate(()=>{for(let n=0;n<40&&state.phase!=='复盘';n++){for(let r=0;r<6;r++){soloRole=r;broadcast();for(let t of [0,1,2,3,4])gotoTab(t)}advance(state)}broadcast()});
  assert.equal(await p.evaluate(()=>V.phase),'复盘');
  assert.deepEqual(err,[]);console.log('PASS standalone 6 roles x 5 tabs, all phases to recap. Zero HTTP requests.');
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
