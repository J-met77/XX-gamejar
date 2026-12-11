const {webkit,devices}=require('playwright'),path=require('path'),assert=require('node:assert/strict'),server=require('./server.cjs');
require('node:fs').mkdirSync(path.resolve(__dirname,'../tmp/qa'),{recursive:true});
let browser;
(async()=>{
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const url='http://127.0.0.1:'+server.address().port;
 browser=await webkit.launch({headless:true});
 const page=await browser.newPage({...devices['iPhone 13'],locale:'zh-CN'}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));await page.goto(url);
 console.log('WebKit RTC:',await page.evaluate(()=>typeof RTCPeerConnection));
 const shot=name=>page.screenshot({path:path.resolve(__dirname,'../tmp/qa/wk-'+name+'.png')});
 const touch=(op,k)=>page.locator('[data-op="'+op+'"]'+(k===undefined?'':'[data-key="'+k+'"]')).first().tap({timeout:4500});
 await shot('home');await touch('solo');await touch('tab',2);await touch('book',1);await shot('book');
 await touch('skip');await touch('tab',1);await page.fill('#message','测试一下接梗');await page.locator('#compose button').tap();
 await page.getByText('测试一下接梗',{exact:true}).waitFor({timeout:4000});await touch('skip');await touch('tab',3);await touch('get',1);
 await page.waitForFunction(()=>!!V.p.bag[1]);await shot('clue');
 for(let i=0;i<5;i++){await touch('tab',i);assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth&&document.querySelector('.content').scrollWidth<=document.querySelector('.content').clientWidth+2))}
 await page.evaluate(()=>{while(state.phase!=='投票')advance(state);broadcast()});await touch('vote',2);await touch('skip');await page.fill('#speech','这条证据对我不利。');await touch('speech');await touch('verdict',1);await touch('lock',1);
 await page.selectOption('#role','5');await touch('skill','reply');await page.selectOption('#role','2');await page.selectOption('#j2','离开');await touch('confirm');
 assert(await page.evaluate(()=>state.phase==='判词'&&state.result.v===1));assert.deepEqual(errors,[]);
 console.log('PASS WebKit mobile: cover, reading, chat, scene, layout, voting, adjudication, reply and confirmation');
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{await browser?.close();server.closeAllConnections();server.close()});
