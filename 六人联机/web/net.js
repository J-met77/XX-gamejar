'use strict';
let seat=null,room=null,offline=false,soloRole=0,state=null,snapshot=null,V=null,receivedAt=0,netOK=true;
let lastPoll=0,stopped=false,pollTimer,links={},dms=[],pending=new Map(),lastEpoch=0,lastViewEpoch=0;
const isHost=()=>offline||!!(room&&seat&&room.host===seat.id);
const connected=i=>!!links[i]?.relay||links[i]?.ch?.readyState==='open';
const keys=nacl.box.keyPair(),b64=bytes=>btoa(String.fromCharCode(...bytes)),un64=s=>Uint8Array.from(atob(s),a=>a.charCodeAt(0));
const helloKeys={pk:b64(keys.publicKey),rtc:typeof RTCPeerConnection!=='undefined'};
// 受限 WebView 或打洞失败时，仅把认证加密后的分片交给房间服务。
async function sendBox(i,link,json,epoch){
 const bytes=new TextEncoder().encode(json),id=uid();
 for(let k=0;k<bytes.length;k+=24000){
  if(links[i]!==link||epoch!==room?.epoch)return;
  const nonce=nacl.randomBytes(24);
  const head=new TextEncoder().encode(id+':'+k+':'+bytes.length+':');
  const part=bytes.subarray(k,k+24000),plain=new Uint8Array(head.length+part.length);
  plain.set(head);plain.set(part,head.length);
  const sealed=nacl.box.after(plain,nonce,link.shared);
  const envelope={to:i,kind:'box',value:[b64(nonce),b64(sealed)],gen:link.gen};
  for(let attempt=0;;attempt++){
   try{await sendAPI('signal',envelope);break}
   catch(error){
    if(attempt===2||![429,503].includes(error.status))throw error;
    await new Promise(resolve=>setTimeout(resolve,200*(attempt+1)));
    if(links[i]!==link||epoch!==room?.epoch)return;
   }
  }
 }
}
function enqueueBox(i,link,kind,json){
 const item={kind,json,epoch:room.epoch};
 // A newer full snapshot replaces any snapshot of the same kind still waiting.
 const replaceable=['view','backup','typing'].includes(kind);
 const waiting=replaceable?link.outbox.findIndex(previous=>previous.kind===kind):-1;
 if(waiting>=0)link.outbox[waiting]=item;
 else link.outbox.push(item);
 if(!link.sending)drainBoxes(i,link);
 return true;
}
async function drainBoxes(i,link){
 link.sending=true;
 try{
  while(links[i]===link&&link.outbox.length){
   const {json,epoch}=link.outbox.shift();
   try{await sendBox(i,link,json,epoch)}catch{netOK=false}
  }
 }finally{link.sending=false}
}
function openBox(i,l,data){
 const plain=nacl.box.open.after(un64(data[1]),un64(data[0]),l.shared);if(!plain)return;
 const header=/^([a-f0-9]{32}):(\d+):(\d+):/.exec(new TextDecoder().decode(plain.subarray(0,64)));
 if(!header)return;
 const [,id,offset,total]=header;
 if(+total>4000000||l.recent.includes(id))return;
 if(+offset===0)l.incoming={id,n:0,bytes:new Uint8Array(+total)};
 const item=l.incoming;
 if(!item||item.id!==id||item.n!==+offset)return;
 const block=plain.subarray(header[0].length);
 item.bytes.set(block,item.n);item.n+=block.length;
 if(item.n===+total){
  l.incoming=null;l.recent.push(id);if(l.recent.length>200)l.recent.shift();
  packet(i,JSON.parse(new TextDecoder().decode(item.bytes)));
 }
}
const backup=()=>room?.people.findIndex((p,i)=>p?.live&&i!==room.host&&connected(i));
const sendAPI=async(op,extra={})=>{
 const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),6500);
 try{let res=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...seat,...helloKeys,op,...extra}),signal:ctrl.signal});
 if(!res.ok)throw Object.assign(Error('联机服务未响应'),{status:res.status});let info=await res.json();if(info.error)throw Error(info.error);return info}finally{clearTimeout(timeout)}
};
function applyView(v){
 if(!v.book)v.book=STORY.books[R[v.r]].slice(0,v.a+1);
 const previous=V;V=isHost()?JSON.parse(JSON.stringify(v)):v;receivedAt=Date.now();onView(previous);
}
function submit(type,data={}){
 if(!V)return;
 const c={type,...data,idx:V.idx,id:uid()};
 if(!offline&&(!netOK||!isHost()&&!connected(room.host)))return toast('连接正在恢复，稍后再试。');
 if(isHost())processCommand(offline?soloRole:state.roles[seat.id],c);
 else{pending.set(c.id,c);sendPacket(room.host,{kind:'cmd',c,epoch:room.epoch})}
}
function processCommand(r,c,from){
 if(!state||!c||typeof c!=='object'||typeof c.id!=='string')return;
 if(!state.practice&&tick(state)){state.rev++;broadcast()}
 // Let the host resume if the player who paused has actually disconnected.
 if(c.type==='pause'&&state.paused&&!offline&&from===undefined&&c.idx===state.idx&&
    !state.seen.includes(c.id)&&!room.people[state.roles.indexOf(state.by)]?.live)state.by=r;
 const ok=state.seen.includes(c.id)||act(state,r,c);
 if(ok)broadcast();else if(from===undefined)toast('行动已过期或条件未满足。');
 if(from!==undefined)sendPacket(from,{kind:'ack',id:c.id,ok,epoch:room.epoch});
}

// Refresh recovery stays in this tab. Long-term saves are explicitly requested.
let restorePlan=null,cacheWarning=false;
const saveKey='jg-table-v1',refreshKey='jg-refresh-v1';
function shiftTimers(g,delta){
 g.end+=delta;g.start+=delta;g.spoke+=delta;
 if(g.flash)g.flash.end+=delta;
 if(g.flags.due)g.flags.due+=delta;
}
function checkpoint(){
 if(!offline&&!room?.started)return;
 try{
  sessionStorage.setItem(refreshKey,JSON.stringify({code:seat?.code,epoch:room?.epoch,state,soloRole,savedAt:Date.now()}));
 }catch{if(!cacheWarning){cacheWarning=true;toast('本页无法保存刷新进度，请保持页面开启。')}}
}
function readTable(){
 try{
  const x=JSON.parse(localStorage.getItem(saveKey));
  if(x?.state?.paused&&x.names?.length===6&&x.state.roles?.length===6)return x;
 }catch{}
 return null;
}
function saveTable(){
 if(!isHost()||offline||!state.paused)return;
 const names=room.people.map(p=>p.name);
 if(new Set(names).size!==6)return toast('昵称重复，无法唯一对应角色。请保持本局在线。');
 if(!confirm('在本机保存本局并覆盖上次存档？含所有角色秘密和小群记录，不含私聊正文与私人手记。仅在可信设备上保存。'))return;
 try{
  localStorage.setItem(saveKey,JSON.stringify({names,state,time:Date.now()}));
  toast('已保存。下次在同一网址建房，六人使用原昵称。');
 }catch{toast('保存失败，请检查浏览器存储空间。')}
}
function planRestore(){
 const x=readTable(),names=room.people.map(p=>p?.name);
 if(!x||!isHost()||room.started||x.state.quick!==room.quick||new Set(names).size!==6||!names.every(n=>x.names.includes(n)))
  return toast('请使用与存档相同的模式及六个原昵称。');
 if(!confirm('请六人核对昵称，确认都是原玩家后恢复。昵称仅用于分配角色，无法验证身份。'))return;
 restorePlan=x;
 poll('start');
}
function openTable(){
 const x=restorePlan;restorePlan=null;
 if(!x)return game(room.quick);
 const g=x.state;
 g.roles=room.people.map(p=>g.roles[x.names.indexOf(p.name)]);
 if(new Set(g.roles).size!==6||g.roles.includes(undefined))return game(room.quick);
 g.by=g.roles[seat.id];g.rev++;
 return g;
}
function broadcast(only){
 if(!state||!isHost())return;
 if(only===undefined)checkpoint();
 if(offline){applyView(view(state,soloRole));return}
 const spare=backup();
 if(spare>=0&&(only===undefined||only===spare))
  sendPacket(spare,{kind:'backup',epoch:room.epoch,state,left:state.end-(state.paused||Date.now())});
 for(let i=0;i<6;i++){
  if(only!==undefined&&only!==i)continue;
  if(i===seat.id)applyView(view(state,state.roles[i]));
  else if(connected(i)){
   const playerView=view(state,state.roles[i]);
   // Every browser already loaded the script. Reveal the current act through the view.
   delete playerView.book;
   sendPacket(i,{kind:'view',epoch:room.epoch,v:playerView});
  }
 }
}
function packet(from,p){
 if(!room||!room.started)return;
 if(p.kind==='typing'&&V&&p.epoch===room.epoch&&!V.paused&&!['判词','复盘'].includes(V.phase)){
  const who=V.roleSeats[from];
  if(p.channel==='all'||p.channel==='club'&&V.club||p.channel===String(V.r))showTyping(who,p.channel);
  return;
 }
 if(p.kind==='tap'&&V&&!V.paused&&!['判词','复盘'].includes(V.phase)){toast(R[V.roleSeats[from]]+'拍了拍你');return}
 if(p.kind==='private'){
  if(!V||['判词','复盘'].includes(V.phase)||V.paused||typeof p.text!=='string')return;
  const who=V.roleSeats[from];
  dms.push({from:who,to:V.r,text:p.text.slice(0,600),t:Date.now(),id:p.id});sendPacket(from,{kind:'delivered',id:p.id});onDM(who);return;
 }
 if(p.kind==='erase'){let m=dms.find(m=>m.id===p.id&&m.from===V?.roleSeats[from]);if(m&&Date.now()-m.t<35000){m.deleted=true;m.text='';onDM(m.from)}return}
 if(p.kind==='delivered'){let m=dms.find(x=>x.id===p.id&&x.to===V?.roleSeats[from]);if(m&&!m.ok){m.ok=true;submit('dm',{to:m.to});onDM(m.to,true)}return}
 if(p.epoch!==room.epoch)return;
 if(p.kind==='hello'&&isHost()&&state){broadcast(from);return}
 if(p.kind==='cmd'&&isHost()&&state&&netOK)processCommand(state.roles[from],p.c,from);
 if(from!==room.host)return;
 if(p.kind==='backup'&&!isHost()){snapshot=p.state;snapshot.restoreLeft=p.left}
 if(p.kind==='view'&&!isHost()){
  if(lastViewEpoch===p.epoch&&V&&p.v.rev<V.rev)return;
  lastViewEpoch=p.epoch;
  applyView(p.v);
  for(const [k,c] of pending)if(c.idx!==V.idx)pending.delete(k);
 }
 if(p.kind==='ack'){pending.delete(p.id);if(!p.ok)toast('行动被拒绝，请核对当前阶段。')}
}
function whisper(to,text){
 const dest=V.roleSeats.indexOf(to),msg={from:V.r,to,id:uid(),text,t:Date.now(),ok:offline};
 if(!offline&&!sendPacket(dest,{kind:'private',id:msg.id,text}))return false;
 dms.push(msg);if(offline)submit('dm',{to});return true;
}
function sendPacket(i,p){
 const link=links[i];if(!connected(i))return false;
 try{
  let json=JSON.stringify(p);
  if(link.relay)return enqueueBox(i,link,p.kind,json);
  if(link.ch.bufferedAmount>3000000){drop(i);return false}
  for(let k=0;k<json.length;k+=8000)link.ch.send(JSON.stringify([k+8000>=json.length,json.slice(k,k+8000)]));
  return true;
 }catch{return false}
}
function drop(i){const l=links[i];if(l){delete links[i];l.pc?.close()}}
function signal(i,kind,value){
 const l=links[i];if(!l)return;
 l.queue=l.queue.then(()=>links[i]===l&&sendAPI('signal',{to:i,kind,value,gen:l.gen})).catch(()=>{if(kind==='box')netOK=false});
}
function bind(i,l,ch){
 l.ch=ch;let buf='';
 ch.onmessage=e=>{try{const [end,s]=JSON.parse(e.data);buf+=s;if(buf.length>4e6){drop(i);return}if(end){const str=buf;buf='';packet(i,JSON.parse(str))}}catch{buf=''}};
 ch.onopen=()=>{if(isHost()&&state)broadcast(i);if(!V)render();if(room?.host===i)for(const c of pending.values())sendPacket(i,{kind:'cmd',c,epoch:room.epoch})};
 ch.onclose=()=>{if(links[i]===l)drop(i)};
}
async function make(i,gen){
 drop(i);const peer=room.people[i],l=links[i]={gen,queue:Promise.resolve(),outbox:[],early:[],born:Date.now(),recent:[],shared:nacl.box.before(un64(peer.pk),keys.secretKey)};
 if(!helloKeys.rtc||!peer.rtc){l.relay=true;return l}
 let pc;try{pc=l.pc=new RTCPeerConnection({iceServers:room.ice})}catch{l.relay=true;signal(i,'fallback',null);return l}
 pc.onicecandidate=e=>{if(e.candidate&&links[i]===l)signal(i,'candidate',e.candidate.toJSON())};
 pc.ondatachannel=e=>bind(i,l,e.channel);
 if(seat.id<i){bind(i,l,pc.createDataChannel('group'));let d=await pc.createOffer();await pc.setLocalDescription(d);signal(i,'offer',d)}
 return l;
}
async function exchange(info){
 for(let i=0;i<6;i++){
  let m=info.people[i];if(i===seat.id)continue;
  if(!m?.live||!m.pk){drop(i);continue}
  let l=links[i];
  if(l&&l.gen!==m.gen){drop(i);l=null}
  if(l&&!connected(i)&&(l.pc?.connectionState==='failed'||Date.now()-l.born>8500)){l.relay=true;signal(i,'fallback',null);if(isHost()&&state)broadcast(i)}
  if(!l)await make(i,m.gen);
 }
 for(const sig of info.signals){
  const i=sig.from;if(info.people[i]?.gen!==sig.gen)continue;
  let l=links[i];if(!l)continue;
  try{
   if(sig.kind==='box'){l.relay=true;openBox(i,l,sig.value);continue}
   if(sig.kind==='fallback'){l.relay=true;if(isHost()&&state)broadcast(i);continue}
   if(l.relay)continue;
   if(sig.kind==='retry'){if(seat.id<i)await make(i,sig.gen);continue}
   if(sig.kind==='offer'&&l.pc.remoteDescription)l=await make(i,sig.gen);
   const pc=l.pc;
   if(sig.kind==='candidate'){if(!pc.remoteDescription)l.early.push(sig.value);else await pc.addIceCandidate(sig.value);continue}
   await pc.setRemoteDescription(sig.value);
   for(const item of l.early)await pc.addIceCandidate(item);l.early=[];
   if(sig.kind==='offer'){const d=await pc.createAnswer();await pc.setLocalDescription(d);signal(i,'answer',d)}
  }catch(err){console.warn('连接协商重试',i,err.name)}
 }
}
async function poll(op='poll',extra={}){
 if(stopped||offline||!seat)return;
 clearTimeout(pollTimer);
 if(poll.busy){poll.next=[op,extra];return}
 poll.busy=true;
 try{
  const prev=room, info=await sendAPI(op,{...extra,rev:state?.rev??snapshot?.rev??-1,epoch:room?.epoch});
  if(stopped)return;
  room=info;netOK=true;lastPoll=Date.now();
  if(lastEpoch!==info.epoch){
   lastEpoch=info.epoch;
   if(!isHost()){state=null;sessionStorage.removeItem(refreshKey)}
   else if(room.started&&op==='resume'){
    try{
     const x=JSON.parse(sessionStorage.getItem(refreshKey));
     if(x?.code===seat.code&&x.epoch===room.epoch&&!x.state.practice){
      state=x.state;broadcast();
     }
    }catch{}
   }
   else if(snapshot&&room.started){
    state=snapshot;snapshot=null;const delta=Date.now()+state.restoreLeft-state.end;shiftTimers(state,delta);
    if(state.paused)state.paused=Date.now();
    say(state,'连接恢复 · 已由另一部手机接管本局。');state.rev++;broadcast()
   }
  }
  await exchange(info);
  if(room.started&&isHost()&&!state&&room.epoch===1&&op==='start'){state=openTable();broadcast()}
  if(room.started&&isHost()&&!state&&op!=='start'&&op!=='recover')poll.next=['recover',{}];
  const hostLink=links[room.host];
  if(room.started&&!isHost()&&connected(room.host)&&(!V||lastViewEpoch!==room.epoch||V.rev<room.people[room.host].rev)
     &&Date.now()-(hostLink.lastSyncRequest||0)>1800){
   hostLink.lastSyncRequest=Date.now();
   sendPacket(room.host,{kind:'hello',epoch:room.epoch});
  }
  if(!V)render();
  if(V?.paused&&isHost()&&prev?.people[V.roleSeats.indexOf(V.by)]?.live!==room.people[V.roleSeats.indexOf(V.by)]?.live)render();
  if(state&&isHost()&&JSON.stringify(prev?.people.map(p=>p?.live))!==JSON.stringify(room.people.map(p=>p?.live)))broadcast();
 }catch(e){netOK=false;if(!V)toast(e.message);if(e.message.includes('座位已失效')){stopped=true;sessionStorage.removeItem('jg-seat');seat=null;room=null;render()}}
 finally{poll.busy=false;if(poll.next){const args=poll.next;poll.next=null;poll(...args)}else if(!stopped)pollTimer=setTimeout(poll,Object.values(links).some(l=>l.relay)?320:V?1300:520)}
}
async function enter(op,name,code,quick){
 if(location.protocol==='file:')return toast('联机请运行“启动六人联机”，用浏览器打开显示的地址。');
 try{seat=await sendAPI(op,{name,code,quick});sessionStorage.setItem('jg-seat',JSON.stringify(seat));stopped=false;await poll()}catch(e){toast(e.message)}
}
function rehearse(){offline=true;soloRole=0;state=game(true,true);broadcast()}
setInterval(()=>{
 if(!offline&&V)netOK=Date.now()-lastPoll<6500;
 if(isHost()&&state&&(offline||netOK)&&tick(state)){state.rev++;broadcast()}
 if(V)updateClock()
},300);
setInterval(()=>{
 if(!offline&&state&&netOK&&isHost()&&state.phase!=='复盘'){const i=backup();if(i>=0)sendPacket(i,{kind:'backup',state,left:state.end-(state.paused||Date.now()),epoch:room.epoch})}
},4500);
