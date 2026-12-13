'use strict';
const $=s=>document.querySelector(s),app=$('#app');
let composing=false,deferred=false,lastTyping=0,typingTimer;
function showTyping(r,ch){
 const line=$('#typing');if(!line||!(ch===channel||ch===String(V.r)&&channel===String(r)))return;
 line.textContent='　'+R[r]+' 正在输入…';line.hidden=false;
 clearTimeout(typingTimer);typingTimer=setTimeout(()=>line.hidden=true,2800);
}
document.addEventListener('compositionstart',()=>composing=true);
document.addEventListener('compositionend',()=>{composing=false;if(deferred){deferred=false;setTimeout(()=>render(),30)}});
document.addEventListener('input',e=>{
 if(offline||e.target.id!=='message'||Date.now()-lastTyping<1300)return;
 lastTyping=Date.now();
 const m={kind:'typing',epoch:room.epoch,channel};
 if(channel==='all')Object.keys(links).forEach(i=>sendPacket(i,m));
 else if(channel!=='club')sendPacket(V.roleSeats.indexOf(+channel),m);
});
const esc=t=>String(t??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const btn=(op,title,cls='',key='',dis=false)=>'<button type="button" data-op="'+op+'" data-key="'+esc(key)+'" class="'+cls+'" '+(dis?'disabled':'')+'>'+esc(title)+'</button>';
const paper=(body,cls='')=>'<section class="paper stack '+cls+'">'+body+'</section>';
const row=body=>'<div class="row">'+body+'</div>',wrap=body=>'<div class="wrap">'+body+'</div>';
const colors=['#3c7064','#465c79','#af7255','#9d8a41','#9e687e','#5c7480'];
const avatar=i=>'<div class="avatar" style="background:'+colors[i]+'">'+R[i][0]+'</div>';
const art=a=>'art/'+a+(a===3?'.jpg':'.png');
const tag=t=>'<span class="tag">'+esc(t)+'</span>';
let tab=0,channel='all',bookNo=0,toastTimer,form={},lastRoom='',selection=[],flashRead={},diary={},unread={},lastCount=0,dmQuote='',roomCode=new URLSearchParams(location.search).get('room')||'',cachedTitle='';
const navLabels=['当幕','群聊','角色本','搜证','行动'];
const paths=['M3 4h18v15H3z M7 8h10 M7 12h6 M8 22h8','M3 5q0-2 2-2h14q2 0 2 2v11q0 2-2 2H9l-5 4v-4H3z M7 9h10 M7 13h6','M12 6Q7 2 2 4v15q5-2 10 2 5-4 10-2V4Q17 2 12 6v15','M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6','M5 3h14v18H5z M8 8l1 1 2-2 M13 8h3 M8 14l1 1 2-2 M13 14h3'];
const icon=i=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[i]+'"/></svg>';
function toast(t){$('#notice').textContent=t;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#notice').textContent='',3400)}
function popup(title,html,close=true){$('#modal').hidden=false;$('#modal').innerHTML=paper('<div class="between"><h2>'+esc(title)+'</h2>'+(close?btn('close','关闭','lite'):'')+'</div>'+html)}
function hide(){$('#modal').hidden=true;$('#modal').innerHTML=''}
function savedPractice(){
 try{const x=JSON.parse(sessionStorage.getItem(refreshKey));return x?.state?.practice?x:null}catch{return null}
}
function home(){
 const file=location.protocol==='file:';
 const install=typeof mobileInstallEnabled==='function'&&mobileInstallEnabled()?btn('install','安装到手机桌面','clear lite'):'';
 return '<section class="cover"><header class="between"><span class="brand">日常速通群　/　六人本</span>'+btn('rules','玩法须知','lite ghost')+'</header><div class="coverInner"><div class="welcome"><div class="kicker">CAMPUS ARCHIVE　 /　 400 DAYS</div><h1>接梗</h1><p class="quote">每个人都在讲一个故事。<br>你相信谁？</p></div><div class="start stack"><div class="between"><h2>今晚，群里见。</h2><span class="seal">五幕一夜</span></div>'+
 (file?'<p class="muted">切换六人视角，摘录群聊，写下每一幕的判断。用「下一阶段」推进到复盘。</p>'+btn('solo','开始单机排练','main')+btn('lan','与朋友联机',''):'<label>你的昵称<input class="name" id="name" maxlength="12" placeholder="仅在候场时显示" autocomplete="off"></label><select id="speed" aria-label="开房节奏"><option value="quick">快演局　·　约 15 分钟</option><option value="full">沉浸局　·　约 4 小时</option></select>'+btn('create','创建六人房间','main')+'<div class="row"><input id="roomNo" inputmode="numeric" maxlength="6" value="'+esc(roomCode)+'" placeholder="输入 6 位房间码">'+btn('join','加入房间')+'</div><div class="line"></div>'+btn('solo','一个人先排练　→','clear lite'))+
 (savedPractice()?btn('continueSolo','继续上次排练','lite'):'')+
 (!file&&readTable()?btn('stored','查看本机存档','lite'):'')+install+'<div class="sub">角色与玩家两清。复盘冲角色，不冲人。</div></div></div><footer class="between"><span>六名玩家　·　无需主持</span><span>校园群聊悬疑剧　02</span></footer></section>';
}
function lobby(){
 const people=room.people,me=people[seat.id],n=people.filter(p=>p?.ready&&p.live).length;
 const linksOK=people.filter((p,i)=>p?.live&&(i===seat.id||connected(i))).length;
 return '<section class="stage"><div class="room stack"><div class="between"><h2>开演前的教室</h2>'+tag(room.quick?'快演局':'沉浸局')+'</div><div class="between"><div><small>房间码</small><div class="bigcode">'+seat.code+'</div></div>'+btn('invite','扫码加入')+'</div><div class="grid">'+R.map((_,i)=>{const p=people[i];return '<div class="person"><div class="avatar" style="background:'+(!p?'#abb6ad':colors[i])+'">0'+(i+1)+'</div><div class="grow"><strong style="display:block;font-size:14px">'+(p?esc(p.name)+(i===seat.id?' · 我':''):'等待同学')+'</strong><span class="sub">'+(!p?'空位':(i===room.host?'主机 · ':'')+(!p.live?'离线':p.ready?'已准备':'待准备'))+'</span></div></div>'}).join('')+'</div><div class="sub">已准备 '+n+'/6　·　设备连通 '+linksOK+'/6</div><div class="call small">所有角色均为虚构。任何人都可以暂停。群聊将进入复盘，私聊只记双方和时间。直连失败时入口转发密文。请使用昵称，避免发送真实隐私。'+btn('rules','完整须知','clear lite')+'</div>'+
 (room.started?'<div>等待主机同步剧本…</div>':btn('ready',me.ready?'取消准备':'我已读完，准备好了',me.ready?'':'main')+(isHost()?btn('start','六人到齐，随机抽角','main','',n!==6||linksOK!==6):''))+
 (!room.started&&isHost()&&readTable()?btn('restore','按原昵称恢复存档','soft','',n!==6||linksOK!==6):'')+
 btn('exit','离开房间','clear lite')+'</div></section>';
}
function md(t){return '<article class="book">'+t.split('\n').filter(x=>x.trim()&&x.trim()!=='>'&&!/^\|[\s|:-]+$/.test(x)).map(x=>{
 x=esc(x);if(/^#+ /.test(x))return '<h3>'+x.replace(/^#+ /,'')+'</h3>';
 if(x.startsWith('&gt;'))return '<blockquote>'+x.replace(/^&gt; ?/,'')+'</blockquote>';
 if(x.startsWith('|'))return '<div class="sheet">'+x.split('|').filter(y=>y.trim()).join(' · ')+'</div>';
 return '<p>'+x.replace(/^\* /,'· ')+'</p>';
 }).join('')+'</article>'}
function hero(){return '<div class="hero" style="background-image:url('+art(V.a)+')"><div class="kicker">第 '+[7,9,14,18,21][V.a-1]+' 天　 /　 第 '+V.a+' 幕</div><h2>'+acts[V.a-1]+'</h2><p class="small">'+esc(STORY.times[V.a-1])+'</p></div>'}
const hints={'读本':'先读开场与本幕任务，留意只有你知道的事。','群聊':'用自己的话接梗。你也可以什么都不说。','搜证':'沈以可以调查现场，其余同学继续商量或完成自己的行动。','私聊':'切到群聊，选择一个头像，单独递一句话。','幕间':'核对本幕发生的事，在行动页自查。','考古':'在搜证页逐词查找旧记录，别人看不到你查了什么。','图书馆':'三楼角落还有三件东西。要不要把真相递给她？','对峙':'现在是公开发言的最后一轮。无人发言两分钟或有人申请，即进入游说。','游说':'最后的私聊时间。投票只代表你的立场。','投票':'各自表态。票型一起公布，动议进入复盘。','反证':'沈以当众回应一条对自己最不利的证据。','拍板':'最后的认定权属于沈以。其他人可回看摘录，在手记里写下自己的答案。','黎朝回应':'喧嚣落定，两小时后。黎朝有一次回应机会。','江梨确认':'知情、被回应、去留，分别由江梨自己决定。','判词':'让判词说完。现在所有人静读。','复盘':'故事到这里结束。请把角色留在群里。'};
function verdictControls(){
 const l=V.phase,r=V.r;
 if(l==='投票'||l==='拍板'&&r===0){
  if(V.myVote&&l==='投票')return paper('已投 · '+options[V.myVote.v]);
  return paper('<h3>'+(l==='投票'?'你的选择':'只有你能看到 · 最终认定')+'</h3>'+(l==='投票'?'<input id="motion" maxlength="100" placeholder="附加动议（可选）">':'<p class="small">确认后不可更改。超时默认不认定。</p>')+options.map((v,i)=>btn(l==='投票'?'vote':'verdict',v,'',i)).join(''));
 }
 if(l==='反证'&&r===0)return paper('<textarea id="speech" placeholder="对我的判断最不利的证据是……"></textarea>'+btn('speech','当众回应并进入拍板','main'));
 if(l==='黎朝回应'&&r===5)return btn('skill','回应「算。」','main','reply');
 if(l==='江梨确认'&&r===2)return paper(['我已经知情','我已被回应','我的去留'].map((t,i)=>'<label>'+t+'<select id="j'+i+'">'+(i===2?['未选','离开','留下']:['未选','是','否']).map(x=>'<option>'+x+'</option>').join('')+'</select></label>').join('')+btn('confirm','确认并封存','main'));
 return '';
}
const questions=[
 ['谁最先替新人下了定义？','两个人转述同一句话，有什么出入？','展示里的分工，有什么能查证？','哪条材料最可能推翻你的判断？','如果认定错了，谁会承担后果？'],
 ['一句玩笑被接住之后，它还属于谁？','两段私聊放在一起，会读出什么？','谁看到了你没说完的那句话？','哪句话离开上下文会变味？','现在还有谁愿意听你的解释？'],
 ['你接住的第一句玩笑，原本想怎么回？','谁问过你真正想做什么？','你做的哪件事没有被看见？','有没有一句话，你想自己说完？','什么才算真正回应了你？'],
 ['你接梗时，最希望谁笑？','你听到的是原话还是转述？','大家一起说，和你单独说有何不同？','如果没人接下一句，会怎样？','你的记忆和群史有哪处不同？'],
 ['谁的反应让你多看了一眼？','你留意到的事，和别人说的一样吗？','你记得谁先换了话题？','转述时你省掉了哪一段？','哪件事你能以亲眼所见作证？'],
 ['群里谁一直没插上话？','如果单独问一句，你会问谁？','哪次沉默让你印象最深？','有哪句话当时没来得及说？','谁还在等你的回答？']
];
const journal={};
const impressions=['我还在观察','我相信听到的解释','有些地方对不上','我改变了看法'];
function bookmarks(){
 if(!V.stars?.length)return '';
 return '<details><summary>摘下的群聊 · '+V.stars.length+' / 30</summary>'+V.stars.map(m=>'<div class="excerpt"><small>第 '+m.a+' 幕　'+R[m.r]+'</small><p class="txt">'+esc(m.text)+'</p>'+(V.phase==='复盘'?'':btn('bookmark','移除','lite',m.id))+'</div>').join('')+'</details>';
}
function mayResume(){
 return offline||V.by===V.r||(isHost()&&!room.people[V.roleSeats.indexOf(V.by)]?.live);
}
function notebook(){
 const key=V.r+'-'+V.a;
 return '<section class="paper stack journal"><div class="between"><h3>我的手记</h3>'+tag('第 '+V.a+' 幕 · 仅本页')+'</div><p>'+questions[V.r][V.a-1]+'</p><textarea rows="2" maxlength="500" id="memo" placeholder="写下一处疑点，或一句没说出口的话…">'+esc(journal[key]||'')+'</textarea><small>不会发给其他人，刷新后清除。</small>'+
 (V.idx<24?'<details><summary>这一幕，我的判断'+(V.p.forecasts?.[V.a]!=null?' · '+impressions[V.p.forecasts[V.a]]:'')+'</summary><p class="small">本幕内可修改，正式投票开始后封存。不同于正式投票，判断随主机存档。</p><div class="stack">'+impressions.map((o,i)=>btn('forecast',o,V.p.forecasts?.[V.a]===i?'main':'',i)).join('')+'</div></details>':'')+bookmarks()+'</section>';
}
function recap(){
 return paper('<div class="between"><h3>'+R[V.r]+'的五幕回看</h3>'+tag('个人视角')+'</div>'+acts.map((name,i)=>{
  const a=i+1,opinion=V.p.forecasts?.[a],memo=journal[V.r+'-'+a];
  const messages=V.chat.filter(m=>m.a===a&&m.r===V.r&&!m.deleted);
  return '<details><summary>'+a+'　'+name+' · 发言 '+messages.length+' 次</summary><p>'+esc(opinion==null?'没有记录判断':impressions[opinion])+'</p>'+(memo?'<blockquote>'+esc(memo)+'</blockquote>':'')+messages.map(m=>'<p class="txt">'+esc(m.text)+'</p>').join('')+'</details>'
 }).join('')+'<p>我的投票　'+esc(V.myVote?options[V.myVote.v]:'未投票')+'</p><p>最终认定　'+esc(V.verdict)+'</p>'+bookmarks());
}
function compass(){
 const l=V.phase,r=V.r,open=V.agenda.filter(([k])=>!V.p.used.includes('scene'+k));
 const investigate=l==='考古'||(!r&&['搜证','图书馆'].includes(l));
 const opt=l==='读本'?btn('chapter','读本幕任务','main'):investigate?btn('tab','去搜证','main',3):btn('tab','进入群聊','main',1);
 return '<section class="paper stack compass"><div class="between"><h3>'+l+' · '+R[r]+'</h3>'+tag(open.length?'待自查 '+open.length+' 场':'个人视角')+'</div><p>'+hints[l]+'</p>'+
 (V.actions.length&&V.idx<24?'<div class="signal">'+esc(V.actions[0][1])+(V.actions.length>1?' 等 '+V.actions.length+' 项可选行动':'')+'</div>':'')+
 wrap(opt+btn('tab','我的行动'+(V.actions.length?' · '+V.actions.length:''),'',4)+btn('notes','手记'+(V.stars?.length?' · '+V.stars.length:''),'lite'))+'</section>';
}
function current(){
 const l=V.phase,r=V.r;
 if(l==='判词'||l==='复盘'){
  const z=V.result;
  return (z?.cold?paper('这个群和以前一样,有你和没你好像没什么区别。'):'')+'<div class="kicker">第 21 天　 /　 '+l+'</div><h2>本局认定 · '+esc(V.verdict)+'</h2>'+
  (z?paper('<p>江梨 · '+(z.know===true?'知情':z.know===false?'未知情':'未确认知情')+' / '+(z.heard===true?'已被回应':z.heard===false?'未被回应':'未确认回应')+' / '+esc(z.leave||'未选')+'</p><p>'+(z.betray?'有人反水':'无人反水')+(z.cold?' · 冷局':'')+'</p>'):'')+
  (z?recap():'')+(z?V.order:V.order.slice(-1)).map(([i,t])=>'<section class="endcard"><small>'+(i<0?'':R[i]+'　/　个人判词')+'</small><p>'+esc(t)+'</p></section>').join('')+
  (z?paper('<h3>这一夜的记录</h3><details><summary>公开发言与票型</summary>'+V.chat.map(m=>'<p class="txt">'+(R[m.r]||'系统')+'　'+esc(m.deleted?'已撤回':m.text)+'</p>').join('')+'</details><details><summary>证据流向与行动记录</summary>'+V.log.map(([a,t])=>'<p>第 '+a+' 幕 · '+esc(t)+'</p>').join('')+'</details><details><summary>幕后 · 五幕事件索引</summary>'+V.events.map(e=>'<p>'+esc(e.join('　'))+'</p>').join('')+'</details><details><summary>隐藏条件</summary>前四幕使用顾晏句式，当众回敬顾晏本人两次。只在复盘揭示，不替玩家判断话术。</details>'+btn('exit','结束本局','main')):'');
 }
 const flash=V.flash&&!V.flash.answered?'<div class="call stack"><div class="between"><b>'+esc(V.flash.title)+'</b><b id="flash"></b></div>'+wrap(V.flash.choices.map(x=>btn('flash',x,'lite',x)).join(''))+'</div>':'';
 const last=V.p.notes.slice(-3);
 const scene=V.agenda.length?paper('<div class="between"><h3>我的场次</h3>'+tag('剧中时间')+'</div>'+V.agenda.map(([id,t,title])=>'<div class="between"><div class="grow"><small>'+esc(t)+'</small><p>'+esc(title)+'</p></div>'+btn('mark',V.p.used.includes('scene'+id)?'已记录':'我演过了','lite',id,V.p.used.includes('scene'+id))+'</div>').join('')+'<small>只记录你的自查。递话、交证等操作请到行动或搜证页完成。</small>'):'';
 const brief=V.phase==='读本'?paper('<div class="between"><h3>本幕导读</h3>'+tag('私人阅读')+'</div><p>'+esc(V.book[V.a].split('\n').find((x,i)=>i>0&&x.trim().length>5)?.slice(0,116)||'')+'</p>'+btn('bookIntro','重看角色开场 →','lite')):'';
 return hero()+'<div class="dots">'+acts.map((_,i)=>'<i class="'+(V.a>i?'on':'')+'"></i>').join('')+'</div>'+flash+
 compass()+
 verdictControls()+brief+scene+(l==='读本'?'':notebook())+(V.votes?paper('<details><summary>查看票型与动议</summary>'+V.votes.map((p,i)=>'<p>'+R[i]+'　'+(p?options[p.v]+' '+esc(p.motion):'未投')+'</p>').join('')+'</details>'):'')+
 (last.length?paper('<h3>个人情报</h3>'+last.map(([a,t])=>'<p class="small">第 '+a+' 幕 · '+esc(t)+'</p>').join('')):'')+
 (l==='幕间'?paper('<h3>本幕小结</h3><p>公开消息 '+V.publicCounts.reduce((x,y)=>x+y,0)+' 条</p><p>私藏 · '+(Object.values(V.p.bag).map(x=>esc(x[0])).join('、')||'暂无')+'</p><p>下一幕 · '+acts[V.a]+'</p>'):'')+
 (V.idx<24?btn(V.done.includes(r)?'unready':'done',V.done.includes(r)?'取消准备 · '+V.done.length+'/6':'本阶段完成 · 全员准备后继续 '+V.done.length+'/6','full','',false):'');
}
function channels(){
 return '<div class="sections">'+['all',...(V.club?['club']:[]),...R.map((_,i)=>String(i)).filter(i=>+i!==V.r)].map(k=>btn('channel',(k==='all'?'日常速通群':k==='club'?'速通plus':R[k])+(unread[k]?' •':''),k===channel?'active':'',k)).join('')+'</div>';
}
function chat(){
 const r=V.r,dm=Number.isInteger(Number(channel));
 const msgs=channel==='all'?V.chat:channel==='club'?V.club:dms.filter(x=>x.from===r&&x.to===+channel||x.from===+channel&&x.to===r).map(x=>({...x,r:x.from}));
 const pin=channel==='all'&&msgs.find(m=>m.id===V.pin);
 return (pin?'<div class="call small">置顶 · '+esc(pin.deleted?'消息已撤回':pin.text)+'</div>':'')+
 (dm?'<div class="system">仅你与'+R[channel]+'可见 · 退出后不保留正文 '+btn('tap','拍一拍','lite clear')+'</div>':'')+
 (msgs||[]).map(m=>{
  const mine=m.r===r;
  if(m.r===-1||m.deleted)return '<div class="system">'+(m.deleted?R[m.r]+' 撤回了一条消息':esc(m.text))+'</div>';
  return '<div class="msg '+(mine?'mine':'')+'">'+avatar(m.r)+'<div class="msgbody"><small>'+R[m.r]+'　'+new Date(m.t).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false})+(dm&&mine?(m.ok?' · 已送达':' · 待送达'):'')+'</small><div class="bubble '+(m.kind==='evidence'?'evidence':'')+'">'+esc(m.text)+'</div><div class="btns">'+(mine&&Date.now()-m.t<30000?btn('recall','撤回','',m.id):'')+(!dm?btn('quote','引用','',m.id):'')+(channel==='all'&&!['判词','复盘'].includes(V.phase)?btn('bookmark',V.p.stars?.includes(m.id)?'已摘录':'摘录','',m.id):'')+(r===3&&channel==='all'&&!V.pin?btn('pin','置顶','',m.id):'')+'</div></div></div>';
 }).join('')+(!msgs?.length?'<p class="muted">这里还没有人说话。</p>':'');
}
function reader(){
 return '<div class="between"><h2>'+R[V.r]+'的剧本</h2>'+tag('私人阅读')+'</div>'+wrap(V.book.map((_,i)=>btn('book',i?'第 '+i+' 幕':'开场',i===bookNo?'lite main':'lite',i)).join(''))+paper(md(V.book[bookNo]||V.book[0]));
}
function clues(){
 const p=V.p,a=V.a,r=V.r,open=(V.phase==='搜证'||V.phase==='图书馆')&&r===0;
 let top=open?'<div class="clue" style="background-image:url('+art(a)+')">'+places[a].map(([k,t],i)=>'<button class="spot" data-op="get" data-key="'+k+'" aria-label="'+esc(t)+'" style="left:'+([24,68,49,82][i])+'%;top:'+([63,36,78,65][i])+'%">'+(i+1)+'</button>').join('')+'</div>'+wrap(places[a].map(([k,t],i)=>btn('get',(i+1)+' · '+t,'lite',k)).join('')):paper('<p>'+(r?'现场搜证由沈以负责。你收到的材料会出现在下方。':'现场在搜证和图书馆阶段开放。')+'</p>');
 if(a===5)top=paper('<h3>群聊考古 · 400 天</h3><form id="search" class="row"><input id="keyword" placeholder="输入一个词，如土豆丝" maxlength="22"><button class="main">检索</button></form>'+Object.entries(p.search).reverse().map(([k,t])=>'<details open><summary>'+esc(k)+'</summary>'+esc(t)+'</details>').join(''))+top;
 const cards=Object.entries(p.bag);
 return '<div class="between"><h2>现场与证据</h2>'+tag(cards.length+' 份私藏')+'</div>'+top+(r===0&&cards.length>1?btn('compare','对比选中材料 · '+selection.length+'/2','main','',selection.length!==2):'')+
 cards.reverse().map(([k,[title,t]])=>{let gray=V.gray&&['2','10'].includes(k);return paper('<div class="between"><h3>'+esc(title)+'</h3>'+tag(gray?'已失效':isNaN(+k)?'私藏':'#'+k)+'</div><p class="txt">'+esc(gray?'截图还在，但源头没了。':t)+'</p>'+(!gray?wrap((r===0?btn('pick',selection.includes(k)?'取消对比':'加入对比','lite',k):'')+btn('share',p.used.includes('share'+k)?'已公开':'丢进大群','lite soft',k,p.used.includes('share'+k))):''))}).join('')+
 (p.notes.length?paper('<h3>发现记录</h3>'+p.notes.slice(-6).map(x=>'<p class="small">'+esc(x[1])+'</p>').join('')):'');
}
function actions(){
 const p=V.p,r=V.r;
 return '<div class="between"><h2>'+R[r]+'的行动</h2>'+tag('第 '+V.a+' 幕')+'</div>'+
 (V.special?btn('special',r===3?'阅读觉醒卡':'🔒 有东西解锁了','main'):'')+
 paper('<p class="small">点击后立即执行。只有明确使用系统工具的动作才会触发对应剧情。</p>'+(V.actions.length?V.actions.map(([k,t])=>btn('skill',t,'full',k)).join(''):'<p>当前没有待执行的特殊行动。可以读本、聊天，或等待下一阶段。</p>'))+
 (r===2&&p.mono.length?paper('<h3>独白卡 · 第 '+p.mono.length+' 幕</h3>'+md(p.mono.at(-1))+'<textarea id="diary" rows="3" placeholder="写给自己，仅留在本页内存">'+esc(diary[p.mono.length]||'')+'</textarea>'+wrap(btn('erase','销毁本页独白','lite')+(V.a===5?btn('reveal','公开这页','lite soft'):''))):'')+
 paper('<h3>个人记录</h3>'+([...p.notes].reverse().map(([a,t])=>'<p>第 '+a+' 幕 · '+esc(t)+'</p>').join('')||'<p class="muted">尚未收到情报。</p>'))+
 btn('pause',V.paused?'继续游戏':'这段先暂停','soft');
}
function updateClock(){
 if(!V)return;
 const fmt=x=>{const v=Math.max(0,Math.ceil(x/1000));return (''+Math.floor(v/60)).padStart(2,'0')+':'+(''+v%60).padStart(2,'0')};
 const t=V.paused?0:Date.now()-receivedAt,bad=!offline&&(!netOK||!isHost()&&!connected(room.host));
 if($('#clock'))$('#clock').textContent=bad?'重连中':V.phase==='复盘'?'终':V.paused?'暂停':fmt(V.remaining-t);
 if($('#flash'))$('#flash').textContent=fmt(V.flash.remain-t);
}
function render(reset=false){
 if(composing&&!reset&&!V?.paused){deferred=true;return}
 if(!V){
  if(!room){app.innerHTML=home();return}
  const html=lobby();if(html!==lastRoom){app.innerHTML=html;lastRoom=html}return;
 }
 if(!V.club&&channel==='club'||+channel===V.r)channel='all';
 const pane=$('.content'),prev=pane?.scrollTop||0,atEnd=!pane||pane.scrollHeight-prev-pane.clientHeight<85;
 const open=reset?[]:[...document.querySelectorAll('details[open]')].map(n=>n.querySelector('summary')?.textContent);
 const active=document.activeElement?.id,start=document.activeElement?.selectionStart,end=document.activeElement?.selectionEnd;
 const fields=reset?[]:[...app.querySelectorAll('input[id],textarea[id],select[id]')].filter(n=>n.id!=='role').map(n=>[n.id,n.value]);
 const prior=$('.sections')?.scrollLeft||0;
 let strip=offline?'<div class="strip between"><span>单机排练</span><select id="role" aria-label="切换视角">'+R.map((n,i)=>'<option value="'+i+'" '+(i===soloRole?'selected':'')+'>'+n+'</option>').join('')+'</select>'+btn('skip','下一阶段 →','main','',V.phase==='复盘')+'</div>':
 '<div class="strip between"><span>'+seat.code+'　·　'+(isHost()?'本机开服':'已入座')+'　'+room.people.filter(p=>p?.live).length+'/6 在线</span>'+btn('room','房间','clear')+'</div>';
 let body=V.paused?paper('<h2>这一幕暂停了</h2><p>先休息一下，无需解释。恢复后从暂停时的倒计时继续。</p>'+(mayResume()?btn('pause','恢复本局','main'):'请等待发起人恢复。')+(!offline&&isHost()?btn('saveTable','保存到本机 · 跨天续局','soft'):'') ):[current,chat,reader,clues,actions][tab]();
 const chatOpen=tab===1&&!V.paused;
 app.innerHTML='<section class="stage"><div class="device"><header class="top between"><div><small>接梗　/　'+R[V.r]+'</small><h3>第 '+V.a+' 幕　·　'+V.phase+'</h3></div><div class="row"><span id="clock" class="clock"></span>'+btn('pause',V.paused?'恢复':'暂停','', '',V.phase==='复盘'||V.paused&&!mayResume())+btn('menu','•••')+'</div></header>'+strip+
 (chatOpen?channels()+'<div id="typing" class="small" hidden></div>':'')+'<div class="content"><div class="'+(chatOpen?'bubbles':'stack')+'">'+body+'</div></div>'+
 (chatOpen&&!['判词','复盘'].includes(V.phase)?'<form class="compose" id="compose"><input autocomplete="off" id="message" maxlength="600" placeholder="'+(channel==='all'?'发到日常速通群':channel==='club'?'发到小群':'私信'+R[channel])+'"><button class="main">发送</button></form>':'')+
 '<nav class="nav">'+navLabels.map((t,i)=>'<button data-op="tab" data-key="'+i+'" class="'+(i===tab?'active':'')+'">'+icon(i)+'<span>'+t+(i===0&&V.flash?.choices.length&&!V.flash.answered?' •':'')+(i===4&&V.actions.length?' · '+V.actions.length:'')+(i===1&&Object.values(unread).some(Boolean)?' •':'')+'</span></button>').join('')+'</nav></div></section>';
 for(let [id,value] of fields)if($('#'+id))$('#'+id).value=value;
 if(active&&document.getElementById(active)){const n=document.getElementById(active);n.focus({preventScroll:true});if(n.setSelectionRange&&start!==null)n.setSelectionRange(start,end)}
 if(!reset)document.querySelectorAll('details').forEach(n=>{if(open.includes(n.querySelector('summary')?.textContent))n.open=true});
 const sc=$('.content');sc.scrollTop=chatOpen&&(reset||atEnd)?sc.scrollHeight:reset?0:prev;
 if($('.sections')){$('.sections').scrollLeft=prior;if(reset)$('.sections .active')?.scrollIntoView({block:'nearest',inline:'nearest'})}
 updateClock();
}
function onView(old){
 const changed=!old||old.idx!==V.idx||old.r!==V.r;
 if(changed){hide();tab=0;channel='all';selection=[];bookNo=V.a===1?0:V.a;unread={}}
 if(!changed&&old.chat.at(-1)?.id!==V.chat.at(-1)?.id&&(tab!==1||channel!=='all'))unread.all=true;
 if(!changed&&V.club?.at(-1)?.id!==old.club?.at(-1)?.id&&(tab!==1||channel!=='club'))unread.club=true;
 if(V.paused&&!old?.paused)hide();
 render(changed);
 if(!changed&&V.flash?.choices.length&&!V.flash.answered&&V.flash.title!==old.flash?.title&&tab!==0)toast('限时回应已到，请回当幕查看。');
 if(V.special&&!old?.special&&!V.paused){if(V.r===3)popup('觉醒卡',md(V.special));else toast('🔒 有东西解锁了，去行动页查看。')}
 else if(!changed&&V.p.notes.length>(lastCount||0)&&!V.paused)toast(V.p.notes.at(-1)[1].slice(0,55));
 lastCount=V.p.notes.length;
}
function onDM(who,ack=false){if(tab===1&&+channel===who)render();else if(!ack){unread[who]=true;toast(R[who]+'发来一条私聊');render()}}
const rules='<p>六位同学，五幕故事。开房者也会随机抽角。读自己的剧本，去大群说话，也可以切到其他人的名字悄悄聊天。</p><p>投票只是表态，最后由沈以认定。每个人都能在大群摘录发言，在当幕写手记或记录判断。手记刷新后清除，摘录和判断随主机存档。暂停后主机可保存，六人请使用不同昵称。任何人都可以暂停。角色与玩家两清，尤其反派位，演得越像越该夸。</p><p>请让手机保持前台。现场和群聊进入回放，私聊仅在双方内存里，关页后丢失。试玩包包含完整素材，只建议熟人局，不能防拆包。</p><p>单人排练可以切换六个角色并手动推进，会看到剧透。联机开局需六人准备，所有人都可以提前结束普通阶段。</p>';
const how='<p>电脑双击“启动六人联机.cmd”，让六部手机连上同一 Wi-Fi，浏览器打开窗口给出的地址。任一手机建房，其他人输入房间码。</p><p>入口只协助加载页面、联机和转发密文。安卓安装包也能开启入口。异地联机需先部署带 HTTPS 的房间服务及中继。</p>';
function showRoom(){popup('房间 '+seat.code,paper(room.people.map((p,i)=>'<div class="between"><span>'+R[V.roleSeats[i]]+' · '+esc(p.name)+'</span>'+tag((room.host===i?'主机 / ':'')+(p.live?'在线':'离线'))+'</div>').join(''))+(isHost()?btn('transfer','移交主机','main'):'')+'<p class="small">'+(Object.values(links).some(l=>l.relay)?'部分连接使用加密转发。':'使用 WebRTC 数据通道。')+'主机可暂停后保存到本机。原浏览器打开同一地址，再用相同模式与六个原昵称建房续局。</p>')}
function gotoTab(n){tab=n;if(n===1)unread[channel]=false;render(true)}
document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-op]');if(!el||el.disabled)return;
 const k=el.dataset.key,op=el.dataset.op;
 switch(op){
 case 'saveTable':return saveTable();
 case 'restore':return planRestore();
 case 'stored':{
  const x=readTable();if(!x)return;
  return popup('本机存档', '<p>'+new Date(x.time).toLocaleString()+' · 第 '+x.state.a+' 幕 · '+esc(x.state.phase)+'</p><p>'+esc(x.names.join('、'))+'</p><p>创建'+(x.state.quick?'快演局':'沉浸局')+'，六人按原昵称入座并准备后，点「按原昵称恢复存档」。</p>'+btn('forget','删除这份存档','soft'))}
 case 'forget':if(confirm('永久删除本机六人存档？')){localStorage.removeItem(saveKey);hide();render()}return;
 case 'continueSolo':{
  const x=savedPractice();if(!x)return;
  offline=true;soloRole=x.soloRole;state=x.state;
  if(!state.paused)shiftTimers(state,Date.now()-(x.savedAt||Date.now()));
  broadcast();return}
 case 'forecast':hide();return submit('forecast',{v:+k});
 case 'notes':if($('#memo'))return $('#memo').scrollIntoView({block:'center',behavior:'smooth'});return popup('第 '+V.a+' 幕 · '+R[V.r],notebook());
 case 'unready':return submit(op);
 case 'close':return hide();
 case 'rules':return popup('开演须知',rules);
 case 'install':return installJiegeng().catch(()=>toast('请在浏览器菜单中添加到主屏幕。'));
 case 'lan':if(navigator.userAgent.includes('JieGengMobile/')){location.href='jiegeng://menu';return}return popup('六人联机',how);
 case 'menu':return popup('接梗 · 六人版',rules+(offline?'':btn('room','房间信息'))+btn('exit','离开游戏','soft'));
 case 'exit':
  if(V&&!confirm('离开后本机私聊与未公开的独白将清除。确定离开？'))return;
  sessionStorage.removeItem(refreshKey);stopped=true;if(seat&&!room?.started)await sendAPI('leave').catch(()=>{});sessionStorage.removeItem('jg-seat');location.replace(location.pathname);return;
 case 'solo':return rehearse();
 case 'create':case 'join':{
  const code=$('#roomNo').value.trim();if(op==='join'&&!/^\d{6}$/.test(code))return toast('请输入 6 位数字房间码。');
  if(form.enter)return;form.enter=true;await enter(op,$('#name').value.trim(),code,$('#speed').value==='quick');form.enter=false;return;
 }
 case 'ready':return poll('ready',{ready:!room.people[seat.id].ready});
 case 'start':restorePlan=null;return poll('start');
 case 'room':return showRoom();
 case 'transfer':hide();await poll('transfer');return toast(isHost()?'备用机同步中，请稍后重试。':'主机已移交。');
 case 'invite':{
  const base=room.sharePath?location.origin+room.sharePath:room.lan||location.origin+'/';
  const url=base+'?room='+seat.code;
  const directions=room.sharePath?'用手机的 Safari 或 Chrome 打开，房间码会自动填好。':'用手机浏览器打开下方地址，房间码会自动填好。局域网试玩需要连同一 Wi-Fi。';
  popup('邀请同学','<canvas id="qr" style="width:min(100%,235px);align-self:center"></canvas><p class="small">'+directions+'</p><input id="inviteText" readonly value="'+esc(url)+'">'+btn('copy','复制邀请','main'));
  const qr=new QRCode(-1,0);qr.addData(url);qr.make();
  const n=qr.getModuleCount(),cv=$('#qr');cv.width=cv.height=(n+8)*8;const ctx=cv.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,cv.width,cv.height);ctx.fillStyle='#103b36';
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(qr.isDark(i,j))ctx.fillRect((j+4)*8,(i+4)*8,8,8);return}
 case 'copy':{let url=$('#inviteText').value;try{await navigator.clipboard.writeText('《接梗》六人局 '+seat.code+' '+url);toast('邀请已复制。')}catch{popup('邀请同学','<p>长按复制地址，发给朋友。</p><input readonly value="'+esc(url)+'">')}return}
 case 'tab':return gotoTab(+k);
 case 'bookIntro':bookNo=0;return gotoTab(2);
 case 'chapter':bookNo=V.a;return gotoTab(2);
 case 'mark':return submit('mark',{key:k});
 case 'tap':if(offline||sendPacket(V.roleSeats.indexOf(+channel),{kind:'tap'}))toast('你拍了拍'+R[channel]);else toast('对方不在线。');return;
 case 'channel':channel=k;unread[k]=false;return render(true);
 case 'book':bookNo=+k;return render(true);
 case 'special':return popup(V.r===3?'觉醒卡':'动摇卡',md(V.special));
 case 'done':
  if(V.flash?.choices.length&&!V.flash.answered)return popup('限时行动尚未处理','<p>提前推进可能错过回应机会。</p>'+btn('close','回去看看')+btn('forceDone','仍然准备'));
  if(V.agenda.some(([id])=>!V.p.used.includes('scene'+id)))return popup('还有场次未自查','<p>演绎可自由取舍。交证、递话需要单独执行，勾选场次不会代为执行。</p>'+btn('close','回去核对')+btn('forceDone','仍然准备'));
  return submit('done');
 case 'forceDone':hide();return submit('done');
 case 'pause':case 'skip':return submit(op);
 case 'flash':return submit('flash',{text:k});
 case 'skill':return submit('skill',{key:k});
 case 'bookmark':{
  if(!V.p.stars?.includes(k)&&V.p.stars?.length>=30)return toast('已摘录 30 条，请在手记里移除旧摘录。');
  hide();return submit('bookmark',{key:k})}
 case 'quote':{const m=(channel==='club'?V.club:V.chat).find(x=>x.id===k);$('#message').value='「'+R[m.r]+'：'+m.text.slice(0,60)+'」 ';$('#message').focus();return}
 case 'pin':return submit('pin',{mid:k});
 case 'recall':if(['club','all'].includes(channel))return submit('recall',{mid:k});
  {let m=dms.find(x=>x.id===k);if(!m||m.from!==V.r||Date.now()-m.t>30000)return toast('已超过撤回时间。');if(!offline&&!sendPacket(V.roleSeats.indexOf(m.to),{kind:'erase',id:k}))return toast('对方不在线。');m.deleted=true;m.text='';return render()}
 case 'get':return submit('get',{key:k});
 case 'pick':if(selection.includes(k))selection=selection.filter(x=>x!==k);else selection=[...selection.slice(-1),k];return render();
 case 'compare':{
  const key=selection.slice().sort((a,b)=>a-b).join('-');let answer=({'1-15':'两张票据出自同一家药店。她在变重，不是变好。','5-9':V.p.bag[9]?.[1].includes('红笔')?'同一只手。字迹不能单独证明动机。':null,'10-11':'10:05 与 10:20。只能锁定时间窗口，不能锁定操作者。','12-16':'同一句话出现在两个地方，只能算一份来源。'})[key]||'没有足够的信息自动连线。把疑问留给当事人。';
  return popup('时间线对比',selection.map(x=>paper('<b>'+esc(V.p.bag[x][0])+'</b><p>'+esc(V.p.bag[x][1])+'</p>')).join('')+'<p>'+answer+'</p>')}
 case 'share':return popup('公开证据','<p>全群都能看到《'+esc(V.p.bag[k][0])+'》，复盘会保留记录。</p>'+btn('publish','确认发到大群','main',k));
 case 'publish':hide();return submit('share',{key:k});
 case 'erase':delete diary[V.p.mono.length];$('#diary').value='';return toast('这一页的私人文字已清除。');
 case 'reveal':if($('#diary').value.trim()&&confirm('确定公开这页文字？公开后会进入群聊记录。'))submit('chat',{text:$('#diary').value});return;
 case 'vote':return submit('vote',{v:+k,text:$('#motion').value});
 case 'speech':if(!$('#speech').value.trim())return toast('请先写下反证回应。');return submit('speech',{text:$('#speech').value});
 case 'verdict':return popup('锁定公共认定','<p>'+esc(options[k])+'</p><p>确认后不能更改。</p>'+btn('lock','确认拍板','main',k));
 case 'lock':hide();return submit('verdict',{v:+k});
 case 'confirm':{const val=i=>[null,true,false][$('#j'+i).selectedIndex];return submit('confirm',{know:val(0),heard:val(1),leave:$('#j2').value})}
 }
});
document.addEventListener('input',e=>{if(e.target.id==='memo'){journal[V.r+'-'+V.a]=e.target.value;for(const n of document.querySelectorAll('#memo'))n.value=e.target.value}if(e.target.id==='diary')diary[V.p.mono.length]=e.target.value});
document.addEventListener('change',e=>{if(e.target.id==='role'&&offline){soloRole=+e.target.value;hide();broadcast()}});
document.addEventListener('submit',e=>{
 e.preventDefault();if(!V)return;
 if(e.target.id==='search'){const text=$('#keyword').value.trim();if(!Object.hasOwn(historyText,text))return toast('没有找到对应记录。');$('#keyword').value='';return submit('search',{text})}
 const input=$('#message');if(!input||!input.value.trim())return;
 const text=input.value.trim();
 if(channel!=='all'&&channel!=='club'){if(!whisper(+channel,text))return toast('私聊尚未连通，消息未发送。');input.value='';render()}
 else{input.value='';submit('chat',{text,small:channel==='club',named:text.includes('@宋璐')?4:undefined})}
 if($('#message'))$('#message').focus({preventScroll:true});
});
render();
if(location.protocol!=='file:'&&sessionStorage.getItem('jg-seat')){
 seat=JSON.parse(sessionStorage.getItem('jg-seat'));poll('resume')
}
