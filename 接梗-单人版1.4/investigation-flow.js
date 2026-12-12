// Investigation handoff: story -> exploration -> accusation -> ending matrix.
// 结局矩阵口径：《新/技术路线.md》第五节（行为倾向 × 最终判断 → 六结局）+ 隐藏 HE + 超时结局。
// 全部结局文案取自《新/剧情(1)_v1.1.md》第六节原文。
const investigationStyle=document.createElement('style');investigationStyle.textContent=`
.investigation-intro,.judgement-screen,.ending-screen{position:fixed;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;padding:24px;background:#101715;color:#eeeae0}
.investigation-intro[hidden],.judgement-screen[hidden],.ending-screen[hidden],.investigation-ui[hidden]{display:none!important}
.investigation-intro .investigation-card{text-align:center;max-width:560px;animation:pop-in .7s both}
.investigation-card h2{font:clamp(26px,4vw,46px) serif;letter-spacing:.08em}.investigation-card p{font-size:17px;line-height:1.8;color:#d3d9d0}
.investigation-card p b{color:#e9d08a;font-weight:600}
.investigation-intro button,.judgement-screen button,.ending-screen button,.investigation-ui button{cursor:pointer;font:15px system-ui}
.investigation-card button,.ending-screen button{margin-top:28px;padding:11px 22px;background:#e6e9dc;border:0;border-radius:8px;color:#263d35}
.investigation-ui{position:fixed;z-index:8;left:20px;bottom:18px;display:flex;gap:8px;flex-wrap:wrap;max-width:calc(100vw - 40px)}
.investigation-ui button{border:1px solid #bdc9bb;background:#f4f3e9ed;border-radius:8px;color:#304a3c;padding:9px 13px;box-shadow:0 4px 15px #1115}
.judgement-screen{background:#202d29f2;overflow:auto}.judgement-layout{width:min(1030px,100%);max-height:94vh;overflow:auto;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:22px}
.judgement-panel{background:#f5f2e9;color:#263b34;border-radius:14px;padding:24px;box-shadow:0 12px 35px #0005}.judgement-panel h2{font:27px serif;margin:0 0 8px}.judgement-panel h3{font:20px serif;margin:0 0 12px}.judgement-panel p{color:#66776d;line-height:1.6}.accusation-option{display:block;width:100%;margin:9px 0;padding:13px;text-align:left;border:1px solid #cbd7cd;border-radius:9px;background:#fff;color:#293e35}.accusation-option[aria-pressed=true]{border:2px solid #527660;background:#e9f0e8}.judgement-panel ul{padding-left:22px;line-height:1.7;max-height:45vh;overflow:auto}.judgement-panel li{margin:8px 0}.judgement-panel .muted{color:#87948a}.judgement-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}.judgement-actions button{padding:10px 14px;border:1px solid #a8bdac;border-radius:8px;background:#fff;color:#284638}.judgement-actions button.primary{background:#456e55;color:white;border-color:#456e55}.judgement-actions button:disabled{opacity:.45;cursor:not-allowed}
.judgement-clock{float:right;font:15px system-ui;color:#a35d3f;font-variant-numeric:tabular-nums;font-weight:600}
.judgement-layout{width:min(1400px,100%);max-height:94dvh;grid-template-columns:minmax(0,1.15fr) minmax(330px,.85fr)}
.judgement-screen .link-panel{position:static;inset:auto;z-index:auto;background:none;color:inherit;display:block;padding:0;min-width:0}
.judgement-screen .link-card{width:100%;max-height:94dvh}
.judgement-screen .link-close{display:none}
.judgement-panel{max-height:94dvh;overflow:auto}
@media(max-width:800px){.judgement-layout{grid-template-columns:1fr;max-height:94dvh}.judgement-screen .link-card,.judgement-panel{max-height:none}}
.ending-screen{text-align:center;overflow:auto}.ending-screen .investigation-card{max-width:660px}
.ending-kind{letter-spacing:.22em;color:#b3c2b5;font-size:14px}
.ending-body{margin-top:16px;text-align:left;font-size:16px;line-height:1.95;color:#d8ded3}
.ending-body p{margin:8px 0}
.ending-mono{margin-top:20px;text-align:left;border-left:3px solid #4e6b57;padding-left:14px}
.ending-mono p{margin:7px 0;font-family:serif;font-size:17px;line-height:1.8;color:#f0e9d8}
.ending-actions{display:flex;gap:10px;justify-content:center;margin-top:26px;flex-wrap:wrap}
.ending-screen.he .investigation-card h2{color:#e9d08a}
.ending-screen small{color:#b3c2b5}
@media(max-width:680px){.judgement-layout{grid-template-columns:1fr}.judgement-panel{padding:18px}.investigation-ui{bottom:12px;left:12px;max-width:calc(100vw - 24px)}}
.investigation-intro{background:#000;overflow:auto}
.investigation-intro .investigation-card{max-width:780px;margin:auto;animation:visitFade .65s both}
.investigation-intro strong{display:block;font:600 clamp(18px,2.35vw,30px)/1.65 serif;letter-spacing:.045em;margin:0 0 1em;animation:visitFade .6s both}
.investigation-intro strong:nth-child(2){animation-delay:.35s}
.investigation-intro strong:nth-child(3){animation-delay:.7s}
.investigation-intro strong:nth-child(4){animation-delay:1.05s}
.investigation-intro small{display:block;color:#b6beb8;font:14px/1.95 system-ui;animation:visitFade .6s 1.35s both}
@keyframes visitFade{from{opacity:0}to{opacity:1}}
.visit-layer{position:fixed;inset:0;z-index:6;cursor:pointer;outline:none;background:linear-gradient(transparent 55%,#101c193d);animation:visitFade .4s both}
.visit-layer[hidden],.exploring .bottom,.exploring #badge,.visiting .investigation-ui button,.visiting .heading{display:none}
.visit-layer .intro-dialogue{bottom:max(6%,105px);display:block;text-align:left}
#visit-name{display:block;color:#387053;font-weight:700;margin-bottom:8px}
#visit-name:empty{display:none}
#visit-line{font-size:clamp(17px,2vw,21px);line-height:1.75}
.visit-layer small{display:block;text-align:right;margin-top:10px;color:#62786d}
.exploring #launch{z-index:9;right:16px;bottom:16px}
.exploring .investigation-ui{max-width:calc(100vw - 110px);align-items:center}
.investigation-ui time{background:#233d35;color:#fff;padding:9px 14px;border-radius:7px;font:600 16px system-ui;font-variant-numeric:tabular-nums}
.exploring .map{bottom:88px;height:auto;padding:0;box-shadow:0 100px #243b33}
.exploring .places button small{display:block;font:12px system-ui;margin-top:3px;color:#536957}
.exploring .places button[data-place="宿舍走廊"]{top:76%}
.exploring .places button[data-place="食堂"]{top:74%}
.exploring .places button{max-width:30%}
.exploring .places button[data-place="教室"]{max-width:40%}
.exploring .map h2{top:calc(3% + 30px)}
.exploring .map.show~#launch{display:block}
@media(max-width:680px),(max-height:540px){
 .exploring .map{bottom:135px;box-shadow:0 145px #243b33}
 .exploring .places{gap:9px}
 .exploring .places button{padding:6px;min-height:0;white-space:normal}
 .exploring .places button small{font-size:10px}
 .exploring .places button[data-place="图书馆"]{max-width:40%}
 .exploring .investigation-ui{gap:5px;max-width:calc(100vw - 94px)}
 .exploring .investigation-ui button,.investigation-ui time{font-size:13px;padding:7px}
 .exploring #launch{right:10px;bottom:12px;width:52px;height:64px}
 .visit-layer .intro-dialogue{bottom:85px}
}
@media(max-height:540px){
 .exploring .map{bottom:82px}
 .exploring .places button small,.exploring .map>small{display:none}
 .exploring .map h2{top:3%;font-size:17px}
 .exploring .investigation-ui{gap:3px}
 .exploring .investigation-ui button{font-size:12px;padding:5px}
}
@media(prefers-reduced-motion:reduce){.visit-layer,.investigation-intro .investigation-card,.investigation-intro strong,.investigation-intro small{animation:none}}
.judgement-screen .final-phone{height:min(820px,92dvh);max-height:none;display:flex;flex-direction:column;padding:0;overflow:hidden;border:7px solid #263a36;border-radius:26px;background:#f5f5f2}
.final-phone header{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:17px 14px;border-bottom:1px solid #dbdfd8}
.final-phone header time{font:600 13px system-ui}
.final-phone header strong{font-size:16px}
.final-phone header strong span{font-size:14px;color:#63796c;animation:typingPulse 1.8s ease-in-out infinite alternate}
@keyframes typingPulse{to{opacity:.55}}
.final-phone .judgement-clock{text-align:right}
#final-log{background:#ebeeeb;padding:16px 12px;min-height:0;overflow-y:auto}
#final-log .chat-time{text-align:center;color:#68766f;font-size:12px;line-height:1.6}
#final-log .chat-row{flex:none}
#final-log .chat-row.history{animation:none}
#final-choices{border-top:1px solid #d5ddd6;padding:10px 14px}
#final-choices .accusation-option{margin:0 0 6px;padding:9px 12px;border-radius:7px}
#final-choices .accusation-option[aria-pressed=true]{background:#d9efcc;border:1px solid #65905b}
#final-choices .judgement-actions{margin:4px 0 0;justify-content:space-between}
#final-choices #judgement-silent{border:none;background:transparent;color:#62776b}
#judgement-submit{min-width:90px}
#final-next{padding:16px;background:#f6f7f4;color:#365d47;border:none;border-top:1px solid #d5ddd6}
#final-next[hidden],#final-choices[hidden]{display:none}
@media(max-width:800px){.judgement-screen{padding:10px}.judgement-screen .final-phone{grid-row:1;height:88dvh}}
@media(max-height:520px){#final-choices{padding:4px 10px}#final-choices .accusation-option{padding:4px;margin-bottom:3px}.final-phone header{padding:6px 12px}}
`;
document.head.append(investigationStyle);
function flowElement(tag,className,html){const el=document.createElement(tag);el.className=className;el.innerHTML=html;document.body.append(el);return el}
const investigationIntro=flowElement('section','investigation-intro','<div class="investigation-card"><strong>9 月 18 日，15:00。</strong><strong>距离教务处下班，还有两个小时。</strong><strong>她已经把表填好了。</strong><strong>你还有两个小时，找到能让她不交的理由。</strong><small>每去一个地点推进 20 分钟（每个地点只计一次）。也可随时点「去图书馆找她」，直接跳到 16:40；16:40 自动进入终局。</small><small>可随时打开手机回看群聊、私聊、证据板。</small><button type="button" id="investigation-start">开始搜证</button></div>');investigationIntro.hidden=true;
const investigationUI=flowElement('div','investigation-ui','<button type="button" id="investigation-map">返回地图</button><button type="button" id="investigation-observe">观察周围</button><button type="button" id="investigation-evidence">已收集证据（0）</button><button type="button" id="arch-open">群聊考古</button><button type="button" id="investigation-judge">去图书馆找她</button>');investigationUI.hidden=true;
const judgement=flowElement('section','judgement-screen',`
<div class="judgement-layout">
 <div id="terminal-link-slot"></div>
 <section class="judgement-panel final-phone">
  <header><time>16:55</time><strong id="final-contact">江梨 <span>正在输入…</span></strong><span class="judgement-clock" id="judgement-clock">05:00</span></header>
  <div id="final-log" class="chat-log" aria-live="polite"></div>
  <div id="final-choices">
   <button class="accusation-option" type="button" data-accuse="jiang">可能真的是你想多了。</button>
   <button class="accusation-option" type="button" data-accuse="guyan">是顾晏。从头到尾都是他。</button>
   <button class="accusation-option" type="button" data-accuse="wudi-song">是吴迪和宋璐。</button>
   <div class="judgement-actions"><button type="button" id="judgement-silent">保持沉默</button><button type="button" class="primary" id="judgement-submit" disabled>发送</button></div>
  </div>
  <button type="button" id="final-next" hidden>继续　›</button>
 </section>
</div>`);judgement.hidden=true;
const evidencePreview=document.createElement('dialog');evidencePreview.innerHTML='<h2>已收集证据</h2><ul id="evidence-preview-list"></ul><button type="button" id="evidence-preview-close">关闭</button>';document.body.append(evidencePreview);$('evidence-preview-close').onclick=()=>evidencePreview.close();
const ending=flowElement('section','ending-screen','<div class="investigation-card"><small class="ending-kind" id="ending-kind"></small><h2 id="ending-title"></h2><div class="ending-body" id="ending-body"></div><div class="ending-mono" id="ending-mono"></div><div class="ending-actions"><button type="button" id="ending-back">回到指认</button><button type="button" id="ending-restart">重新开始</button></div></div>');ending.hidden=true;
const collectedEvidence=new Set();let investigationActive=false,chosenAccusation=null,judgeTimer=null,judgeSeconds=300,terminalStarted=false;
// ---- 证据板辅助（archaeology-flow.js 与热点弹窗都会用到）----
function collectEvidenceId(id){if(!evidence[id])return;collectedEvidence.add(id);updateEvidenceCount();if(terminalStarted)renderEvidence()}
function chainReady(){let n=0;for(const id of collectedEvidence)if(evidence[id]&&evidence[id].tag==='guyan')n++;return n>=3}
function updateEvidenceCount(){$('investigation-evidence').textContent=`已收集证据（${collectedEvidence.size}）`}
window.collectEvidenceId=collectEvidenceId;window.chainReady=chainReady;
// 反侦察演出：警觉值过高 → 两张关键截图“变灰失效”。考古不受影响。
window.greyedEvidence=id=>foodStats.警觉值>=5&&(id==='e2'||id==='e10');
function renderEvidence(){if(terminalStarted&&window.renderLinkPool)window.renderLinkPool()}
// ---- 剧情来源的证据，按章节旗标自动入板（沉默标记/私聊截图来源，见证据总表）----
function autoCreditStoryEvidence(){const add=id=>collectEvidenceId(id);if(foodChoiceKind==='mark')add('e3');if(nightJiangPlayed)add('e6');if(nightGuyanChoice==='mark')add('e7');if(guYanNightPlayed)add('e8');if(guyanAfterOpened)add('e14');if(afterFinish)add('e16')}
const visitLines={
 教室:[
  ['','第三排靠窗的座位。桌肚里有一盒胃药，和一张揉皱的草稿纸。'],
  ['','草稿纸上写着：「第三块，第四版，还是不对。」'],
  ['','黑板旁边贴着展示顺序表。第三块在最后一个。'],
  ['','后排两个同学在小声说话。'],
  ['后排一个同学','她那天是不是哭了？'],
  ['后排另一个同学','不知道，反正讲完就下去了。']
 ],
 食堂:[
  ['食堂阿姨','那个天天吃土豆丝的姑娘啊，最近都不来了。'],
  ['食堂阿姨','她上次还问我，胃药能不能刷饭卡。']
 ],
 宿舍走廊:[
  ['','江梨门口贴着一张搬寝条，日期空着。'],
  ['','宋璐从楼梯口上来，看见你，停了一下。'],
  ['宋璐','你也要搬？'],
  ['沈以','不是。你知道江梨要交表吗？'],
  ['宋璐','……知道。'],
  ['宋璐','她去年也是这么看我的。'],
  ['宋璐','算了。你别管了。'],
  ['','宋璐回宿舍，关门。没有更多解释。']
 ],
 图书馆:[
  ['','江梨坐在靠窗的位置。'],
  ['','桌上摊着那张表，签名栏空着。'],
  ['','她低头看着手机，屏幕上是群聊输入框。'],
  ['','16:40。']
 ]
};
const visitHistory=new Set();
let visitMinutes=900,visitPlace='',visitIndex=0;
const visitLayer=flowElement('section','visit-layer','<div class="intro-dialogue"><b id="visit-name"></b><div id="visit-line" aria-live="polite"></div><small>点击继续　›</small></div>');
visitLayer.hidden=true;
const visitClock=document.createElement('time');
investigationUI.prepend(visitClock);
const libraryButton=document.querySelector('[data-place="图书馆"]');
const placeCards=document.querySelectorAll('#map [data-place]');
function updateVisitClock(){
 visitClock.textContent=Math.floor(visitMinutes/60)+':'+String(visitMinutes%60).padStart(2,'0');
 for(const card of placeCards){
   const place=card.dataset.place;
   card.querySelector('small').textContent=place==='图书馆'?'去图书馆找她 · 16:40':visitHistory.has(place)?'已到访 · 不再计时':'首次到访 · 20 分钟';
 }
}
function resetVisits(){
 visitHistory.clear();visitMinutes=900;visitPlace='';visitLayer.hidden=true;
 document.body.classList.remove('exploring','visiting');
 updateVisitClock();
}
function showInvestigationIntro(){
 resetVisits();introReady=false;introMode='investigation-intro';autoCreditStoryEvidence();
 $('phone-continue').classList.remove('show');$('intro-phone').classList.add('lowered');
 setTimeout(()=>{$('intro').classList.remove('show');investigationIntro.hidden=false;$('investigation-start').focus()},600);
}
function renderVisitLine(){
 const [name,text]=visitLines[visitPlace][visitIndex];
 $('visit-name').textContent=name;
 $('visit-line').textContent=text;
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
   $('visit-line').animate?.([{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:240});
}
function advanceVisit(){
 if(visitLayer.hidden||!phonePanel.hidden||!archPanel.hidden||evidencePreview.open)return;
 if(++visitIndex<visitLines[visitPlace].length)return renderVisitLine();
 visitLayer.hidden=true;document.body.classList.remove('visiting');
 if(visitMinutes>=1000){
   document.body.classList.remove('exploring');
   investigationUI.hidden=true;showJudgement();
 }else $('investigation-map').focus({preventScroll:true});
}
visitLayer.onclick=advanceVisit;
document.addEventListener('keydown',e=>{
 if(visitLayer.hidden||!phonePanel.hidden||!archPanel.hidden||evidencePreview.open||!['Enter',' '].includes(e.key)||e.target.closest('button'))return;
 e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)advanceVisit();
},true);
for(const card of placeCards){
 const openPlace=card.onclick;
 card.onclick=()=>{
   if(!investigationActive||terminalStarted||!visitLayer.hidden)return;
   openPlace.call(card);
   const place=card.dataset.place;
   document.querySelector('.heading h1').textContent=place;
   document.querySelector('.heading small').textContent='9 月 18 日';
   document.querySelector('.scene').classList.remove('show-clues');
   if(visitHistory.has(place))return;
   visitHistory.add(place);
   visitMinutes=place==='图书馆'?1000:Math.min(1000,visitMinutes+20);
   updateVisitClock();
   visitPlace=place;visitIndex=0;visitLayer.hidden=false;
   document.body.classList.add('visiting');
   visitLayer.tabIndex=-1;visitLayer.focus({preventScroll:true});renderVisitLine();
 };
}
function enterInvestigation(){resetVisits();document.body.classList.add('exploring');$('launch').hidden=false;investigationIntro.hidden=true;investigationActive=true;$('map').classList.add('show');investigationUI.hidden=false;updateEvidenceCount();for(const el of document.querySelectorAll('.hotspot,.cafeteria-spot,.dorm-spot,.library-spot')){const cardId='e'+el.id.slice(2);if(window.greyedEvidence&&window.greyedEvidence(cardId))el.classList.add('spot-expired')}}
function showJudgement(){if(!investigationActive)return;renderEvidence();$('terminal-link-slot').append(linkPanel);linkPanel.hidden=false;if(window.renderLinkPool)window.renderLinkPool();renderLinkSlots();updateLinkProgress();judgement.hidden=false;if(!terminalStarted){terminalStarted=true;startFinalChat();startJudgeClock()}}
const finalChats={
 ne:[['沈以','可能真的是你想多了。'],['江梨','……'],['江梨','嗯。'],['江梨','我也觉得。'],[null,'（她把手机放回口袋。）'],['江梨','谢谢你啊，沈以。'],['江梨','你是这个群里，唯一一个还愿意跟我说这些的人。']],
 ce:[['沈以','就这？她就是太敏感了，你们也差不多 🙂'],[null,'（群里安静了很久。）'],['吴迪','？'],['宋璐','……'],['顾晏','新同学今天心情不好，大家别在意 🙂']],
 de:[['沈以','是顾晏。从头到尾都是他。'],['江梨','……'],['江梨','你为什么现在才说？'],[null,'（你打了很多字，又删掉。）'],['江梨','算了。'],['江梨','谢谢你。真的。'],[null,'（她走向教务处。）'],['顾晏','你都知道了？'],[null,'顾晏邀请你加入群聊「速通plus」。']],
 te:[['沈以','是顾晏。从头到尾都是他。'],[null,'（群里安静了 10 秒。）'],['吴迪','？'],['宋璐','你有证据吗？'],['顾晏','新同学，话不能乱说 🙂'],[null,'（江梨低头看着手机，没有抬头。）'],[null,'你思考了一会，退出了群聊。']],
 he:[['沈以','是顾晏。从头到尾都是他。'],[null,'（群里安静了很久。）'],['顾晏','……新同学是不是误会了什么 🙂'],[null,'十分钟后'],[null,'顾晏退出群聊。']],
 we:[['沈以','是吴迪和宋璐。'],['江梨','……'],['江梨','吴迪是嘴欠。宋璐……'],['江梨','宋璐以前是我最好的朋友。'],[null,'（她低头看着屏幕，很久。）'],['江梨','你说得对。是他们。'],[null,'（她低头，看了一眼包里的表。）']],
 be:[['沈以','是吴迪和宋璐。一个起头，一个递话。'],['吴迪','？'],['宋璐','我递什么了？'],[null,'（群里乱起来。江梨看着屏幕，没有再看你。）']],
 timeout:[[null,'17:00。'],[null,'教务处关门。'],['江梨','没事哈哈，我最近状态不太好。'],[null,'（她退出了群聊。）'],[null,'（手机屏幕暗下去。）'],[null,'（再亮起来的时候，是 19:02。）'],[null,'9 月 6 日，周五。'],[null,'你已被拉入新群聊。']]
};
let finalTimer,finalSent=false,finalDeadline=0;
function isFinalGroup(key){return ['ce','te','he','be'].includes(key)}
function loadFinalLog(history){
 const log=$('final-log');log.innerHTML=history;
 log.querySelectorAll('.chat-row').forEach(row=>row.classList.add('history'));
 log.scrollTop=log.scrollHeight;
}
function appendFinalLine([name,text]){
 const log=$('final-log');
 if(name)log.insertAdjacentHTML('beforeend',buildRows([[name,text]]));
 else{
  const note=document.createElement('div');note.className='chat-time';note.textContent=text;log.append(note);
 }
 log.scrollTop=log.scrollHeight;
}
function startFinalChat(){
 clearTimeout(finalTimer);finalSent=false;chosenAccusation=null;
 $('final-choices').hidden=false;$('final-next').hidden=true;
 $('judgement-submit').disabled=true;
 judgement.querySelectorAll('[data-accuse]').forEach(b=>b.setAttribute('aria-pressed','false'));
 $('final-contact').innerHTML='江梨 <span>正在输入…</span>';
 judgement.querySelector('time').textContent='16:55';
 loadFinalLog(dmHistory);
 appendFinalLine([null,'9 月 18 日　16:55']);
 appendFinalLine([null,'（已经三分钟了。她打好了，又删掉。）']);
 appendFinalLine([null,'（她不是在等你劝她。她是在等一个不发的理由。）']);
}
function sendFinalChat(key){
 if(finalSent)return;
 if(performance.now()>=finalDeadline)key='timeout';
 finalSent=true;clearInterval(judgeTimer);
 const silent=key==='timeout',group=isFinalGroup(key);
 window.gameHandoff={accusation:silent?null:chosenAccusation,evidenceIds:[...collectedEvidence],hiddenValues:{...foodStats},counterPlays,ending:key,screenshotHanded:!!window.screenshotHanded};
 $('final-choices').hidden=true;
 $('final-contact').textContent=group?'日常速通群（6）':'江梨';
 if(group){loadFinalLog(groupHistory);appendFinalLine([null,'9 月 18 日　16:55'])}
 if(silent){$('judgement-clock').textContent='00:00';judgement.querySelector('time').textContent='17:00'}
 let i=0;
 function next(){
  const line=finalChats[key][i++];
  if(key==='timeout'&&i===7)judgement.querySelector('time').textContent='19:02';
  if(key==='de'&&line[0]==='顾晏'){
    $('final-contact').textContent='顾晏';loadFinalLog(guyanAfterHistory||guYanNightHistory);
    appendFinalLine([null,'9 月 18 日　16:55']);
  }
  appendFinalLine(line);
  if(i<finalChats[key].length)finalTimer=setTimeout(next,Math.min(2800,Math.max(1300,line[1].length*100)));
  else{
    const saved=endingCollection.unlock(key);
    if(silent&&saved){
      finalTimer=setTimeout(()=>{if(!repeatInvitation())showEnding(key)},1800);
      return;
    }
    $('final-next').hidden=false;$('final-next').onclick=()=>showEnding(key);
    const log=$('final-log');log.scrollTop=log.scrollHeight;
  }
 }
 next();
}
function startJudgeClock(){
 clearInterval(judgeTimer);judgeSeconds=300;
 finalDeadline=performance.now()+300000;
 function tick(){
   judgeSeconds=Math.max(0,Math.ceil((finalDeadline-performance.now())/1000));
   $('judgement-clock').textContent=String(Math.floor(judgeSeconds/60)).padStart(2,'0')+':'+String(judgeSeconds%60).padStart(2,'0');
   if(!judgeSeconds)sendFinalChat('timeout');
 }
 tick();judgeTimer=setInterval(tick,250);
}
// ---- 结局矩阵：倾向（接梗值≥反串值 → 顺从；否则反串）× 最终判断 ----
// 1.4 §5.1。只计指向顾晏的不同证据，避免旧版同名小写编号混入。
function computeEndingKey(){
 const join=foodStats.接梗值>=foodStats.反串值;
 if(chosenAccusation==='jiang')return join?'ne':'ce';
 if(chosenAccusation==='wudi-song')return join?'we':'be';
 if(join)return 'de';
 const count=['E04','E05','E06','E07','E08','E09'].filter(id=>collectedEvidence.has(id)).length;
 return count>=3&&foodStats.共谋===1?'he':'te';
}
// 结局文案（第六节原文）
const ENDINGS={
ne:{kind:'normal ending',title:'同化',body:['江梨退群后，沈以被拉进了速通plus。顾晏在群里发了江梨的朋友圈截图，温和地叹气：“其实她对自己要求太低，融入不进来也没办法。”输入框弹出，无论你打什么字，都会变成群里的一声附和。三个月后，有人问起江梨，沈以回答：“认识，退群了，不太熟。”'],mono:['“上课的时候我抬头看，会发现她坐在教室前排，很认真。”','“不知道什么时候……我们好像生疏了……或许是她退群以后吧。”','“我好像还记得当时在群里打闹的日子，但如今，我好像已经不记得她说话的声音了。”','“我好像被同化了……变成了接梗的一员……变成了一个……串子。”']},
be:{kind:'bad ending',title:'抓错',body:['沈以私信质问吴迪，吴迪沉默良久后认真道歉：“我确实嘴欠，以后改。”江梨搬去了新宿舍。顾晏在群里温柔号召：“梨搬走了，大家有空去看看她，别让她觉得被孤立。”你解决了看得见的噪音，但制造噪音的人依然站在阳光里。'],mono:['“我好像做了一件好事，但内心深处总是会问起自己……这是真的吗？”','“谁能区分谁是无心之失？或是蓄意而为？”','“亦或是真心玩笑，还是刻意反串？”','“我抓的……真的是真正的串子吗？”']},
te:{kind:'true ending',title:'清醒止损',body:['江梨看着时间线截图沉默了很久，轻声说：“我知道的……只是我不知道，我以为的‘不对劲’算不算数。”沈以说：“算。”江梨折起申请表放进包里，和沈以一起退出了群聊。当晚，顾晏在群里说：“两个人都退了，可能有什么误会，我去问问。”黎朝发了一个“。”。没有人追问，她们只是不在那里了。'],mono:['“这个群体，冷漠、伤人、用花言巧语包裹刀子串起来刺向他人。”','“我厌恶，我感到恶心。”','“所以我和她一起离开了。”','“我们不再委曲求全，我们不再接梗。”','“或许以后……在不远的未来……我们可以融入一个真正温暖的集体。”']},
he:{kind:'happy ending · 隐藏',title:'反串破局',body:['沈以在群里发出整理好的时间线截图，又用顾晏最惯用的温柔口吻写道：“梨最近压力确实大，多亏顾晏每次都提前替她把退路铺好，连草稿纸和展示顺序都操心到了，大家以后也多向顾晏学习怎么‘体贴’人吧。”群聊陷入长达一分钟的死寂，没有一个人敢接这个梗。吴迪第一次没有用哈哈结尾，只发了一句：“这些话，原来都是你先跟我们说的。”宋璐随后把速通plus的聊天截图发进大群。顾晏反复显示“正在输入”，却始终没有发出消息。片刻后，系统提示：“顾晏”退出了群聊。江梨没有退群。'],mono:['“他离开了，那个用钝器一点一点磨破他人皮肤的串子。”','“从那天起……群里也渐渐变得冷寂……大家各有各的朋友，却不再愿意在群里发言。”','“或许这就是最后的好结局吗……我不知道。”']},
ce:{kind:'clown ending',title:'哗众取宠',body:['你像往常一样在群里拆别人的台，但是渐渐的顾晏会选择性的忽视你的消息，江梨和吴迪也不爱和你说话了。没有人反驳，也没有人接梗。群聊停在你的最后一条消息上。后来你才发现，他们建立了一个没有你的新群。你赢了每一次争论，却再也没有人和你说话了，你只好默默退了群。'],mono:['“为什么，我像他们一样说话，为什么不理我？”','“为什么不挽留我？”','“难道这不都是开玩笑吗……为什么要骂我是串子。”','“你们……又比我干净到哪呢？”']},
we:{kind:'wrong ending',title:'张冠李戴',body:['你发现了这个群的暗潮汹涌，却没有发现真正的串子，只能盲目的被真正的幕后黑手牵着鼻子走。在江梨退群的第二天，吴迪把你拉进了速通plus的群，里面顾晏温柔的替江梨开脱。你听着、看着、加入着。'],mono:['“这个集体好像终于接纳我了，虽然我总是觉得哪里不对。”','“吴迪和宋璐……真的是带头的人吗？”','“我不知道。”','“但是跟着他们，或许才会把我们的友谊延续下去。”','“就算是张冠李戴，那又有什么所谓？”']},
de:{kind:'dark ending',title:'狼狈为奸',body:['你好像发现了幕后黑手是谁，但是为时已晚，顾晏也看见了你眼中的答案。他没有解释，只向你发来了速通plus的邀请。这一次，你没有拒绝。你已经被卷入这个漩涡，只能和他……狼狈为奸。'],mono:['“我们好像画了一个圈，把她拦在了圈外。”','“我当然知道顾晏把我们当做提线木偶，但这又有什么关系呢？”','“毕竟，我满身淤泥，近墨者黑，我早已是他们的一部分。”','“至于那个女孩的命运……和我有什么关系呢？”','“祝她好运。”']},
timeout:{kind:'？？？ ending',title:'沉默',body:['沈以看着群里的聊天，但是什么都说不出口，他不知道谁是对的，谁又是错的。他看着群里沉默了很久很久……最终江梨像往常一样玩笑似的打出“没事哈哈，我最近状态不太好。”这个群和以前一样，有你和没你好像没什么区别，你觉得这就是一个普通而又正常的群聊。'],mono:['“难道有什么不对的吗，为什么要逼我做出选择呢。”','“我们相互之间的玩笑、打闹不应该的友谊的象征吗？为什么会觉得不舒服？”','“什么排挤，什么敏感，什么串……不都是我们的玩笑吗？”','“难道我早已是行凶的一人？或者受害的一员？”','“这不可能。”']}
};
function showEnding(key){clearInterval(judgeTimer);judgement.hidden=true;const data=ENDINGS[key]||ENDINGS.timeout;ending.classList.toggle('he',key==='he');$('ending-kind').textContent=data.kind;$('ending-title').textContent=data.title;const body=$('ending-body');body.replaceChildren();for(const p of data.body){const el=document.createElement('p');el.textContent=p;body.append(el)}const mono=$('ending-mono');mono.replaceChildren();for(const line of data.mono){const p=document.createElement('p');p.textContent=line;mono.append(p)}ending.hidden=false}
$('investigation-start').onclick=enterInvestigation;$('investigation-map').onclick=()=>{$('map').classList.add('show')};let observeTimer;$('investigation-observe').onclick=()=>{if(!investigationActive||$('map').classList.contains('show'))return;const scene=document.querySelector('.scene');scene.classList.add('show-clues');clearTimeout(observeTimer);observeTimer=setTimeout(()=>scene.classList.remove('show-clues'),5000)};$('investigation-evidence').onclick=()=>{if(!investigationActive)return;renderEvidence();showJudgementEvidencePreview()};$('investigation-judge').onclick=()=>libraryButton.click();
function showJudgementEvidencePreview(){const list=$('evidence-preview-list');list.replaceChildren();for(const id of collectedEvidence){const li=document.createElement('li');li.textContent=evidence[id]?.t||id;list.append(li)}if(!list.children.length){const li=document.createElement('li');li.textContent='目前尚未收集证据。';list.append(li)}evidencePreview.showModal()}
judgement.querySelectorAll('[data-accuse]').forEach(button=>button.onclick=()=>{chosenAccusation=button.dataset.accuse;
 const draft=finalChats[computeEndingKey()][0][1];
 $('judgement-submit').title=draft;
 judgement.querySelectorAll('[data-accuse]').forEach(b=>{
   if(!b.dataset.original)b.dataset.original=b.textContent;
   b.textContent=b===button?draft:b.dataset.original;
 });
 judgement.querySelectorAll('[data-accuse]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));$('judgement-submit').textContent=isFinalGroup(computeEndingKey())?'发送到群聊':'发送给江梨';$('judgement-submit').disabled=false});
$('judgement-submit').onclick=()=>{if(chosenAccusation)sendFinalChat(computeEndingKey())};
$('judgement-silent').onclick=()=>sendFinalChat('timeout');
$('ending-back').hidden=true;$('ending-restart').onclick=()=>location.reload();
// 接管旧演示动作：玩家收下线索，而不是发进群里。宋璐手机草稿拍照会让警觉值 +2（反侦察代价）。
$('share').textContent='收集这条证据';$('share').onclick=()=>{if(selected&&evidence[selected]){collectEvidenceId(selected);if(evidence[selected].alert)foodStats.警觉值+=evidence[selected].alert}$('detail').close()};
$('hand-shot').onclick=()=>{window.screenshotHanded=true;$('hand-shot').hidden=true;$('description').textContent+='\n\n她收下了截图，看了很久。\n“……我以为的‘不对劲’，算不算数？”\n你说：“算。”'};
const investigationAdvance=advanceIntro;advanceIntro=function(){if(introReady&&aftermathStage==='morning'&&afterFinish){showInvestigationIntro();return}investigationAdvance()};
