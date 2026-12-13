const path=require('path'),assert=require('node:assert/strict'),fs=require('fs');
const {chromium}=require('playwright');
const server=require('./server.cjs');
const log=(...args)=>console.log(...args);
const out=path.resolve(__dirname,'../tmp/qa');fs.mkdirSync(out,{recursive:true});
let browser,apple;
(async()=>{
 const online=process.env.JG_TEST_ENTRY||(process.env.JG_TEST_ENTRY_FILE?fs.readFileSync(process.env.JG_TEST_ENTRY_FILE,'utf8').trim().replace(/^\uFEFF/,''):'');
 if(!online)await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const url=online||'http://127.0.0.1:'+server.address().port;
 const chromiumHosts=process.env.JG_HOST_ENGINE==='chromium';
 browser=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 if(process.env.MIXED)apple=await require('playwright').webkit.launch({headless:true});
 const errors=[];
 async function make(i,entry=url){
  const engine=apple&&(i%2===(chromiumHosts?1:0))?apple:browser;
  const mobile={viewport:{width:i%2?375:412,height:i%2?812:890},isMobile:true,hasTouch:true};
  if(process.env.JG_TEST_APP_SHELL==='1'){
   const ua=engine===apple
    ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15'
    : 'Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 Chrome/125.0.0.0 Mobile';
   mobile.userAgent=ua+' JieGengMobile/1.0';
  }
  const context=await engine.newContext(mobile);const p=await context.newPage();
  p.on('pageerror',e=>{console.error('PAGE ERROR',i,e.message,e.stack);errors.push(e.message)});
  p.on('console',m=>{if(m.type()==='warning')console.log(i,m.text().slice(0,120))});
  p.on('response',r=>{if(new URL(r.url()).pathname==='/api'&&!r.ok())console.error('API',i,r.status())});
  await p.goto(entry,{waitUntil:'domcontentloaded'});return p
 }
 const click=(p,op,k)=>p.locator('[data-op="'+op+'"]'+(k===undefined?'':'[data-key="'+k+'"]')).first().click({timeout:4500});
 const shot=(p,name)=>p.screenshot({path:path.join(out,name+'.png')});
 if(!online){
 const solo=await make(0);
 if(!apple)await solo.goto(require('url').pathToFileURL(path.resolve(__dirname,'web/index.html')).href);
 await shot(solo,'home');await click(solo,'solo');await shot(solo,'act');
 await click(solo,'tab',2);await shot(solo,'book');await click(solo,'skip');await click(solo,'skip');await click(solo,'tab',3);await shot(solo,'search');await click(solo,'get',1);
 await solo.waitForFunction(()=>!!V.p.bag[1]);
 await solo.selectOption('#role','1');await click(solo,'tab',4);await click(solo,'skill','meal');
 await solo.selectOption('#role','0');await click(solo,'tab',3);await click(solo,'get',2);
 await solo.waitForFunction(()=>!!V.p.bag[2]);await solo.evaluate(()=>{while(state.phase!=='复盘')advance(state);broadcast()});await shot(solo,'recap');
 log('PASS solo and mobile screenshots');await solo.close();
 }
 const host=await make(0);await host.fill('#name','同学1');await click(host,'create');
 await host.waitForSelector('.bigcode',{timeout:15000}).catch(async error=>{
  console.error('开房失败状态',await host.locator('#notice').textContent());
  throw error;
 });
 log('PASS room created',chromiumHosts?'Chrome':'default host');
 const code=await host.locator('.bigcode').textContent();
 await click(host,'invite');await host.waitForSelector('#qr');
 if(!online)await shot(host,'invite');
 const invite=await host.locator('#inviteText').inputValue();
 const expectedInvite=new URL(url);
 expectedInvite.searchParams.set('room',code);
 assert.equal(invite,expectedInvite.href,'邀请链接应保留同一个入口并携带房间码');
 if(process.env.JG_TEST_APP_SHELL==='1'){
  assert.equal(await host.evaluate(()=>location.origin+room.sharePath+'?room='+seat.code),invite);
 }
 await click(host,'close');
 const pp=[host,...await Promise.all(Array.from({length:5},(_,i)=>make(i+1,invite)))];
 await Promise.all(pp.slice(1).map(async(p,i)=>{await p.fill('#name','同学'+(i+2));assert.equal(await p.locator('#roomNo').inputValue(),code);await click(p,'join');await p.waitForSelector('.bigcode')}));
 log('PASS five fresh browsers joined with invitation');
 await Promise.all(pp.map(p=>click(p,'ready')));
 await host.waitForFunction(()=>document.querySelector('[data-op=start]')?.disabled===false,undefined,{timeout:30000});
 await shot(host,'lobby');await click(host,'start');await Promise.all(pp.map(p=>p.waitForFunction(()=>!!V,undefined,{timeout:12000})));
 const byR=[],byS=[];for(const p of pp){let v=await p.evaluate(()=>[V.r,seat.id,V.book.length,V.club!==null]);byR[v[0]]=p;byS[v[1]]=p;assert.equal(v[2],2);assert.equal(v[3],[1,3,4].includes(v[0]))}
 assert.equal(byR.filter(Boolean).length,6);log('PASS six connected and unique roles');
 console.log('Host transport',await host.evaluate(()=>Object.values(links).map(l=>l.relay?'sealed':'rtc')));
 assert(await host.evaluate(()=>isHost()&&seat.id===0&&!!state));
 assert(await pp[2].evaluate(()=>!isHost()&&state===null));
 if(apple&&!chromiumHosts&&!online)assert(await host.evaluate(()=>Object.values(links).every(l=>l.relay)));
 if(online)await host.evaluate(()=>{state.end=Date.now()+240000;state.rev++;broadcast()});
 if(process.env.JG_TEST_OPEN_ONLY==='1'){
  const guest=pp[1];
  await guest.evaluate(()=>submit('chat',{text:'跨浏览器开房测试'}));
  await Promise.all(pp.map(p=>p.waitForFunction(()=>V.chat.some(m=>m.text==='跨浏览器开房测试'))));
  assert.equal(errors.length,0);
  log('PASS browser host authority and cross-browser message');
  return;
 }
 if(!online&&!apple){
  await host.evaluate(()=>{submit('forecast',{v:2});submit('pause')});
  await host.waitForSelector('[data-op=saveTable]');
  host.once('dialog',d=>d.accept());
  await click(host,'saveTable');
  assert(await host.evaluate(()=>!!readTable()));
  await host.reload();
  await host.waitForFunction(()=>V?.paused&&isHost(),undefined,{timeout:12000});
  assert.equal(await host.evaluate(()=>V.p.forecasts[1]),2);
  await host.evaluate(()=>submit('pause'));
  await Promise.all(pp.map(p=>p.waitForFunction(()=>V&&!V.paused&&connected(room.host)||isHost()&&!!V&&!V.paused)));
  log('PASS host refresh and local checkpoint');
 }
 await byS[3].reload();await byS[3].waitForFunction(()=>!!V,undefined,{timeout:15000});
 assert.equal(await byS[3].evaluate(()=>V.r),byR.indexOf(byS[3]));log('PASS ordinary reload retains role');
 await byR[3].evaluate(()=>submit('chat',{text:'日常群可见'}));
 await Promise.all(pp.map(p=>p.waitForFunction(()=>V.chat.some(m=>m.text==='日常群可见'))));
 await byR[1].evaluate(()=>submit('chat',{text:'小群专属',small:true}));
 await byR[3].waitForFunction(()=>V.club.some(m=>m.text==='小群专属'));
 await byR[4].waitForFunction(()=>connected(V.roleSeats.indexOf(2)));
 assert(await byR[4].evaluate(()=>whisper(2,'只在这两部手机')));
 await byR[2].waitForFunction(()=>dms.length>0);
 await host.waitForFunction(()=>state.log.some(l=>l[1].includes('私聊')));
 assert(await host.evaluate(()=>!JSON.stringify(state).includes('只在这两部手机')));
 await click(byR[0],'tab',1);await shot(byR[0],'group');
 await byR[3].evaluate(()=>submit('pause'));await host.waitForFunction(()=>V.paused);await byR[3].waitForFunction(()=>V.paused);await byR[3].evaluate(()=>submit('pause'));await host.waitForFunction(()=>!V.paused);
 log('PASS public, private, club, pause');
 const jump=async idx=>{
  await host.evaluate(idx=>{if(location.protocol==='https:')state.quick=false;while(state.idx<idx)advance(state);state.rev++;state.end=Date.now()+45000;broadcast()},idx);
  await Promise.all(pp.map(p=>p.waitForFunction(i=>V.idx===i,idx,{timeout:online?20000:9000})));
 };
 await jump(13);
 await byR[1].evaluate(()=>submit('skill',{key:'half'}));await byR[1].waitForFunction(()=>V.actions.some(([k])=>k==='recallHalf'));
 await byR[1].evaluate(()=>submit('skill',{key:'recallHalf'}));
 await byR[4].waitForFunction(()=>!!V.p.bag[12]);
 await jump(17);await byR[0].evaluate(()=>submit('get',{key:16}));await byR[0].waitForFunction(()=>!!V.p.bag[16]);
 await byR[0].evaluate(()=>submit('skill',{key:'zoom'}));await byR[0].waitForFunction(()=>!!V.p.bag[12]);
 await jump(24);await shot(byR[2],'vote');
 await Promise.all(pp.map(p=>p.evaluate(()=>submit('vote',{v:2,text:'动议'}))));
 await byR[0].waitForFunction(()=>V.phase==='反证');
 await byR[0].evaluate(()=>submit('speech',{text:'反证回应'}));
 await Promise.all(pp.map(p=>p.waitForFunction(()=>V.phase==='拍板')));
 assert.equal(await byR[1].locator('[data-op=verdict]').count(),0);
 assert.equal(await byR[0].locator('[data-op=verdict]').count(),4);
 await click(byR[0],'verdict',1);await click(byR[0],'lock',1);
 await byR[5].waitForFunction(()=>V.phase==='黎朝回应');
 await click(byR[5],'skill','reply');await byR[2].waitForFunction(()=>V.phase==='江梨确认');
 await byR[2].selectOption('#j0','是');await byR[2].selectOption('#j1','是');await byR[2].selectOption('#j2','留下');await click(byR[2],'confirm');
 await Promise.all(pp.map(p=>p.waitForFunction(()=>V.phase==='判词')));
 await jump(30);
 for(const p of pp){assert.equal(await p.evaluate(()=>V.result.v),1);assert.equal(await p.evaluate(()=>V.order.length),6)}
 log('PASS 6 clients evidence, votes, private decision, 2 locks, ending');
 if(!online&&!apple){
  const fresh=await host.context().newPage();
  await fresh.goto(url);await fresh.fill('#name','同学1');await click(fresh,'create');await fresh.waitForSelector('.bigcode');
  const newCode=await fresh.locator('.bigcode').textContent();
  const others=await Promise.all([6,5,4,3,2].map(async n=>{
   const p=await make(n);await p.fill('#name','同学'+n);await p.fill('#roomNo',newCode);await click(p,'join');await p.waitForSelector('.bigcode');return p;
  }));
  const peers=[fresh,...others];
  await Promise.all(peers.map(p=>click(p,'ready')));
  fresh.once('dialog',d=>d.accept());await fresh.locator('[data-op=restore]').click({timeout:25000});
  await Promise.all(peers.map(p=>p.waitForFunction(()=>V?.paused)));
  for(const p of peers)assert(await p.evaluate(expected=>room.people[seat.id].name===expected,'同学'+(pp.indexOf(byR[await p.evaluate(()=>V.r)])+1)));
  await click(fresh,'pause');await Promise.all(peers.map(p=>p.waitForFunction(()=>!V.paused)));
  await Promise.all(peers.map(p=>p.close()));log('PASS new room, reordered seats, saved roles and resume');
 }
 await host.evaluate(()=>{state=game(true);state.rev=200;broadcast()});
 await Promise.all(pp.map(p=>p.waitForFunction(()=>V.idx===0)));
 await host.waitForFunction(()=>room.people.some((p,i)=>i!==room.host&&p.rev===state.rev),undefined,{timeout:12000});
 await host.close();await Promise.all(pp.slice(1).map(p=>p.waitForFunction(()=>room.epoch===2,undefined,{timeout:23000})));
 const next=(await Promise.all(pp.slice(1).map(async p=>await p.evaluate(()=>isHost())?p:null))).find(Boolean);
 assert(next);await next.evaluate(()=>submit('chat',{text:'主机迁移成功'}));
 await Promise.all(pp.slice(1).map(p=>p.waitForFunction(()=>V.chat.some(m=>m.text==='主机迁移成功'),undefined,{timeout:8000})));
 log('PASS host closed, standby elected, all 5 views consistent');
 assert.equal(errors.length,0);
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{await apple?.close();await browser?.close();server.closeAllConnections();server.close()});
