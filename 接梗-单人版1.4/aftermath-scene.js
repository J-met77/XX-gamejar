// The last uninterrupted chat chapter, before free investigation.
const aftermathStyle=document.createElement('style');aftermathStyle.textContent='.intro.at-aftermath{background-image:url("classroom.jpg")}.intro.at-aftermath-dorm{background-image:url("dorm-corridor.png")}.intro.at-aftermath .assignment-bg,.intro.at-aftermath-dorm .assignment-bg{opacity:0}.intro.at-aftermath::before,.intro.at-aftermath-dorm::before{opacity:0}.intro.at-aftermath .showcase-cg,.intro.at-aftermath-dorm .showcase-cg{opacity:0}#contact-lichao[hidden]{display:none!important}.withdrawn-line{margin:12px auto;text-align:center;color:#89938d;font-size:12px}';document.head.append(aftermathStyle);
const lichaoRow=document.createElement('button');lichaoRow.className='contact-row';lichaoRow.id='contact-lichao';lichaoRow.hidden=true;lichaoRow.innerHTML='<span class="contact-avatar" style="background:#75878c">黎</span><span class="contact-info"><b>黎朝</b><small>点击查看聊天</small></span>';$('contacts-list').append(lichaoRow);
let aftermathStage='idle',liHistory='',liAsked=false,guyanAfterHistory='',guyanAfterUnread=false,guyanAfterOpened=false,withdrawStarted=false,withdrawChoiceDone=false,withdrawTimer=null,withdrawSeconds=10,jiangAfterHistory='',afterFinish=false;
// 沈以的狗头表情包：有 sticker-shen.png 用真图，没有则用内置狗头 emoji 贴纸。
let stickerShenLoaded=false;(function(){const im=new Image();im.onload=()=>stickerShenLoaded=true;im.src='sticker-shen.png'})();
function aftermathTransition(scene,date,time,who,preview,callback){assignmentActions.hidden=true;introReady=false;$('phone-continue').classList.remove('show');introMode='aftermath-transition';saveThread();$('intro-phone').classList.add('lowered');setTimeout(()=>{$('intro').classList.remove('at-showcase','at-showcase-cg','at-dorm','at-food','at-aftermath','at-aftermath-dorm','rainy');$('intro').classList.add(scene);if(aftermathStage==='withdraw')$('intro').classList.add('rainy');$('phone-lock').querySelector('small').textContent='微信　'+time;$('phone-lock').querySelector('.lock-date').textContent=date;$('phone-lock').querySelector('.lock-time').textContent=time;$('phone-status-time').textContent=time;$('phone-lock').querySelector('strong').textContent=who+'收到一条新消息';$('phone-lock').querySelector('p').textContent=preview;$('phone-chat').hidden=true;$('phone-lock').hidden=false},600);setTimeout(()=>$('intro-phone').classList.remove('lowered'),2100);window.queueLockNoticeAdvance(callback,3200)}
const absenceStart=[
 [
  "吴迪",
  "梨今天怎么没来上课？"
 ],
 [
  "顾晏",
  "她说身体不太舒服，让她好好休息吧。"
 ],
 [
  "宋璐",
  "哎对，就是这样子！"
 ],
 [
  "吴迪",
  "哦哦这样啊。"
 ],
 [
  "江梨",
  "哈哈没事 就是低烧 退烧贴战士而已 大家别管我"
 ],
 [
  "吴迪",
  "药罐子实锤了哈哈 开玩笑 病号最大"
 ],
 [
  "江梨",
  "其实第三块的数据我改到第四版了，并没有大家想的那么简单……"
 ],
 [
  "吴迪",
  "急了急了哈哈 不急不急"
 ],
 [
  "顾晏",
  "看吧，梨最在意的就是大家的看法。梨，好好休息，别多想，没人觉得你不好 🙂"
 ],
 [
  "黎朝",
  "她说过自己在意这个？"
 ],
 [
  "顾晏",
  "我跟她认识这么久，还能不了解她吗。梨，别管我们了，好好休息 🙂"
 ],
 [
  "江梨",
  "哈哈好。谢谢大家。"
 ]
];
const absenceCare=[
 [
  "顾晏",
  "对了，梨最近不舒服，咱们一人一句给她发点关心的话吧，真心的。"
 ],
 [
  "吴迪",
  "早日康复，回来三楼我请。"
 ],
 [
  "宋璐",
  "对的对的，梨你好好休息 😊"
 ],
 [
  "黎朝",
  "第三块的数据，你改到第几版了。"
 ],
 [
  "顾晏",
  "别多想，没人觉得你不好 🙂"
 ],
 [
  "顾晏",
  "@沈以 新同学也说一句？"
 ]
];
const absenceEnd=[
 [
  "吴迪",
  "她是不是有点太敏感了 🙂 梨就是戏多。"
 ],
 [
  "顾晏",
  "吴迪。"
 ],
 [
  "吴迪",
  "开玩笑开玩笑。"
 ],
 [
  "吴迪",
  "话说谁给梨买的药啊 这么勤"
 ],
 [
  "宋璐",
  "顾晏让买的，我顺路帮带过去滴~"
 ],
 [
  "顾晏",
  "顺手的事。她一个人住，没人照应不行 🙂"
 ]
];
const absenceDM=[
 [
  "顾晏",
  "今天梨的事你别放在心上。"
 ],
 [
  "顾晏",
  "她这个人就是想太多。松弛点，对她好 🙂 多担待。"
 ]
];

let absenceTimer;
const absenceOptions={
 group:[
  ['好好休息。展示那天你讲得挺好的。','看，大家都这么想 🙂'],
  ['她是不是有点太敏感了 🙂','也别这么说，她只是需要时间 🙂'],
  ['第三块不是最简单的，大家都知道。','黎朝说的是完整版，新人别跟着起哄 🙂'],
  ['沉默','新同学慢热，没事 🙂']
 ],
 guyan:[
  ['嗯。','乖 🙂'],
  ['你觉得她为什么想太多？','女孩子嘛，敏感。你别学她。'],
  ['不回','早点休息 🙂']
 ]
};
evidence.E06={t:'E06 · 敏感',d:'9 月 16 日 18:40 · 顾晏私聊「女孩子嘛，敏感。你别学她。」',tag:'guyan'};
function aftermathGroup(){
 currentThread='group';
 $('chat-log').innerHTML=groupHistory;
 $('chat-title').textContent='日常速通群（6）';
 $('phone-lock').hidden=true;$('phone-chat').hidden=false;
 $('contacts-list').hidden=true;$('chat-log').hidden=false;
 $('phone-input').hidden=false;$('chat-back').style.visibility='hidden';
 $('back-unread').hidden=true;introMode='aftermath-group';
 assignmentStamp('周一 11:35');
 playFoodLines(absenceStart,()=>{
   $('phone-status-time').textContent='11:52';
   assignmentStamp('11:52');
   playFoodLines(absenceCare,()=>absenceChoice('group'),'group');
 },'group');
}
function absenceChoice(thread){
 const choices=absenceOptions[thread],silent=choices.length-1;
 introMode='absence-choice';
 $('phone-input').hidden=true;
 assignmentActions.hidden=false;
 assignmentActions.style.maxHeight='55%';
 assignmentActions.style.overflowY='auto';
 assignmentActions.innerHTML='<span class="countdown">10 秒</span>'+choices.map(([label])=>'<button type="button">'+label+'</button>').join('');
 assignmentActions.scrollTop=0;
 $('chat-log').scrollTop=$('chat-log').scrollHeight;
 const deadline=performance.now()+10000;
 function choose(index){
   if(introMode!=='absence-choice'||currentThread!==thread)return;
   introMode='absence-answer';clearInterval(absenceTimer);
   if(performance.now()>=deadline)index=silent;
   assignmentActions.hidden=true;
   assignmentActions.style.maxHeight=assignmentActions.style.overflowY='';
   $('phone-input').hidden=false;
   const [text,reply]=choices[index];
   const group=thread==='group';
   if(index!==silent)foodMessage('沈以',text);
   if(index===0)foodStats.接梗值++;
   if(group&&index===1){
     foodStats.接梗值++;foodStats.共谋++;
     const flash=document.createElement('div');
     flash.style.cssText='position:absolute;inset:0;z-index:20;background:#111b19db;display:grid;place-items:center;color:#263a36';
     flash.append($('prologue-image-view').firstElementChild.cloneNode(true));
     $('intro-phone').append(flash);
     setTimeout(()=>flash.remove(),500);
   }
   if(group&&index===silent)foodStats.共谋--;
   if(index===silent-1){foodStats.反串值++;foodStats.警觉值++;counterPlays++}
   const lines=[['顾晏',reply]];
   if(group){
     if(foodStats.玩不起)lines.push(['吴迪','@沈以 你也玩不起了？']);
     lines.push(...absenceEnd);
   }
   setTimeout(()=>playFoodLines(lines,()=>{
     if(!group&&index===1)collectEvidenceId('E06');
     saveThread();liRowVisible();
     $('chat-back').style.visibility='visible';
     introMode=group?'aftermath-group-review':'aftermath-guyan-review';
     nightHint(group?'点击手机外，继续剧情':'点击手机外，进入深夜');
   },thread),group&&index===2?8000:850);
 }
 assignmentActions.querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>choose(i));
 absenceTimer=setInterval(()=>{
   const left=Math.ceil((deadline-performance.now())/1000);
   if(left<=0)return choose(silent);
   assignmentActions.firstChild.textContent=left+' 秒';
 },100);
}
function liRowVisible(){lichaoRow.hidden=false}
function beginAbsence(){if(aftermathStage!=='idle')return;aftermathStage='group';aftermathTransition('at-aftermath','星期一 · 9月16日','11:35','日常速通群','吴迪：梨今天怎么没来上课？',aftermathGroup)}
function beginAfterGuYan(){aftermathStage='guyan';aftermathTransition('at-aftermath-dorm','星期一 · 9月16日','18:40','顾晏','今天梨的事你别放在心上。',()=>{guyanAfterUnread=true;guyanContact.hidden=false;document.querySelector('#contact-guyan small').textContent='今天梨的事你别放在心上。';$('phone-lock').hidden=true;$('phone-chat').hidden=false;openAfterGuYan()})}
function openAfterGuYan(){guyanAfterOpened=true;currentThread='guyan';$('contacts-list').hidden=true;$('chat-log').hidden=false;$('chat-title').textContent='顾晏';$('chat-back').style.visibility='visible';$('guyan-unread').style.display='none';clearUnread('guyan');$('back-unread').hidden=true;$('chat-log').innerHTML=guyanAfterHistory||guYanNightHistory;$('phone-input').hidden=false;introMode='aftermath-guyan-chat';$('chat-back').style.visibility='hidden';
 assignmentStamp('18:40');
 playFoodLines(absenceDM,()=>absenceChoice('guyan'),'guyan')}
const withdrawFragment='你也觉得是我太敏…';
const withdrawDeep=[
 ['江梨','没什么，刚才突然想到展示那天的事。'],
 ['江梨','我那时候想说第三块没那么简单，可是又怕大家觉得我急了。'],
 ['江梨','他上次跟我说，你上次不也这么说宋璐吗。'],
 ['江梨','我没法反驳。'],
 ['江梨','所以你先别替我说，行吗？']
];
evidence.E07={t:'E07 · 撤回预览',d:'9 月 17 日 01:15 · 江梨：'+withdrawFragment,tag:'guyan'};
let withdrawUntil=0,withdrawDeadline=0;
function beginWithdrawal(){
 if(withdrawStarted)return;
 withdrawStarted=true;aftermathStage='withdraw';
 aftermathTransition('at-aftermath-dorm','星期二 · 9月17日','01:15','江梨','你觉得顾晏这个人怎么样？',()=>{
   currentThread='dm';
   $('chat-log').innerHTML=dmHistory;
   $('chat-title').textContent='江梨';
   $('phone-lock').hidden=true;$('phone-chat').hidden=false;
   $('contacts-list').hidden=true;$('chat-log').hidden=false;
   $('quick-reply').hidden=true;$('phone-input').hidden=false;
   $('chat-back').style.visibility='hidden';$('back-unread').hidden=true;
   introMode='aftermath-withdraw';
   assignmentStamp('01:15');
   storyMessage('dm','江梨','你觉得顾晏这个人怎么样？');
   setTimeout(showWithdrawPreview,2000);
 });
}
function showWithdrawPreview(){
 if(introMode!=='aftermath-withdraw')return;
 introMode='withdraw-preview';
 const lock=$('phone-lock');
 lock.querySelector('strong').textContent='江梨';
 lock.querySelector('p').textContent=withdrawFragment;
 $('phone-chat').hidden=true;lock.hidden=false;
 withdrawUntil=performance.now()+3000;
 window.queueLockNoticeAdvance(()=>{
   if(introMode!=='withdraw-preview')return;
   if(performance.now()>=withdrawUntil)return expireWithdrawal();
   lock.hidden=true;$('phone-chat').hidden=false;
   const preview=document.createElement('div');
   preview.id='withdraw-live';preview.className='lock-notice';
   preview.textContent='江梨：'+withdrawFragment;
   $('chat-log').append(preview);
   $('chat-log').scrollTop=$('chat-log').scrollHeight;
 },3000);
 setTimeout(expireWithdrawal,3000);
}
function expireWithdrawal(){
 if(introMode!=='withdraw-preview')return;
 $('withdraw-live')?.remove();
 $('phone-lock').querySelector('p').textContent='对方撤回了一条消息。';
 $('phone-lock').hidden=true;$('phone-chat').hidden=false;
 const line=document.createElement('div');
 line.className='withdrawn-line';line.textContent='对方撤回了一条消息。';
 $('chat-log').append(line);saveThread();withdrawChoices();
}
function withdrawChoices(){
 introMode='aftermath-withdraw-choice';withdrawSeconds=10;
 $('phone-input').hidden=true;assignmentActions.hidden=false;
 assignmentActions.innerHTML='<span class="countdown" id="withdraw-clock">10 秒</span><button data-withdraw="ask">怎么撤回了？</button><button data-withdraw="emoji" aria-label="发表情包">'+(stickerShenLoaded?'<img alt="狗头" style="height:38px;vertical-align:middle" src="sticker-shen.png">':'🐶')+'</button><button data-withdraw="silent">沉默</button>';
 assignmentActions.querySelectorAll('[data-withdraw]').forEach(b=>b.onclick=()=>answerWithdrawal(b.dataset.withdraw));
 $('chat-log').scrollTop=$('chat-log').scrollHeight;
 withdrawDeadline=performance.now()+10000;
 withdrawTimer=setInterval(()=>{
   withdrawSeconds=Math.ceil((withdrawDeadline-performance.now())/1000);
   if(withdrawSeconds<=0)return answerWithdrawal('silent');
   $('withdraw-clock').textContent=withdrawSeconds+' 秒';
 },100);
}
function answerWithdrawal(choice){
 if(introMode!=='aftermath-withdraw-choice')return;
 if(performance.now()>=withdrawDeadline)choice='silent';
 clearInterval(withdrawTimer);withdrawChoiceDone=true;
 assignmentActions.hidden=true;$('phone-input').hidden=false;introMode='aftermath-withdraw-answer';
 if(choice==='silent')return finishWithdrawal();
 const ask=choice==='ask',deep=ask&&foodStats.信任值>=1;
 foodMessage('沈以',ask?'怎么撤回了？':stickerShenLoaded?'@sticker-shen.png':'__STICKER__');
 const replies=deep?withdrawDeep:[['江梨',ask?'没事，发错了哈哈。早点睡吧。':'哈哈早点睡。']];
 setTimeout(()=>playFoodLines(replies,deep?withdrawThought:finishWithdrawal,'dm'),1100);
}
function finishWithdrawal(){
 saveThread();$('chat-back').style.visibility='visible';
 introMode='aftermath-withdraw-review';nightHint('点击手机外，进入次日');
}
function withdrawThought(){
 saveThread();introReady=false;introMode='withdraw-lowering';
 $('intro-phone').classList.add('lowered');
 setTimeout(()=>{
   introMode='withdraw-thought';
   document.querySelector('.intro-person.student').style.opacity='1';
   $('intro-speaker').textContent='沈以（内心）';
   $('intro-text').textContent='宋璐。';
   $('intro-dialogue').style.display='';
 },750);
}
function advanceWithdrawThought(e){
 if(!['withdraw-thought','withdraw-last'].includes(introMode))return;
 if(e.type==='keydown'&&!['Enter',' '].includes(e.key))return;
 e.preventDefault();e.stopImmediatePropagation();
 if(e.repeat)return;
 if(introMode==='withdraw-thought'){
   introMode='withdraw-last';
   $('intro-text').textContent='这两个字，她第一次说得这么轻。';
   return;
 }
 $('intro-dialogue').style.display='none';
 document.querySelector('.intro-person.student').style.opacity='0';
 beginAfterMorning();
}
$('intro').addEventListener('click',advanceWithdrawThought,true);
document.addEventListener('keydown',advanceWithdrawThought,true);
function beginAfterMorning(){aftermathStage='morning';aftermathTransition('at-aftermath-dorm','星期二 · 9月17日','08:20','日常速通群','吴迪：[图片]',()=>{currentThread='group';$('chat-log').innerHTML=groupHistory;$('chat-title').textContent='日常速通群（6）';$('phone-lock').hidden=true;$('phone-chat').hidden=false;$('contacts-list').hidden=true;$('chat-log').hidden=false;$('phone-input').hidden=false;$('chat-back').style.visibility='hidden';introMode='aftermath-morning';assignmentStamp('周二 08:20');playFoodLines([['吴迪','@generated_images/exec-08d09365-6580-4fc2-953b-32c4e698fde9.png'],['吴迪','像不像某同学 xswl 偷感好重'],['江梨','昨晚睡迷糊了，手机乱点哈哈'],['吴迪','哈哈哈你这属于梦游上网'],['江梨','那咋了']],()=>{saveThread();$('chat-back').style.visibility='visible';introMode='aftermath-morning-review';afterFinish=true;nightHint('点击手机外，开始自由搜证')},'group')})}
const afterSave=saveThread;saveThread=function(){if(currentThread==='li')liHistory=$('chat-log').innerHTML;else if(currentThread==='guyan'&&guyanAfterOpened)guyanAfterHistory=$('chat-log').innerHTML;else afterSave()};
const afterContacts=showContacts;showContacts=function(){afterContacts();lichaoRow.hidden=aftermathStage==='idle'};
const afterOpen=openThread;openThread=function(thread){if(thread==='li'){if(introMode!=='contacts'||aftermathStage==='idle')return;currentThread='li';$('contacts-list').hidden=true;$('chat-log').hidden=false;$('chat-title').textContent='黎朝';$('chat-back').style.visibility='visible';$('chat-log').innerHTML=liHistory;$('phone-input').hidden=true;$('quick-reply').hidden=true;introMode='aftermath-li';if(!liAsked){assignmentActions.hidden=false;assignmentActions.innerHTML='<button id="ask-li">你觉得顾晏是什么样的人呀</button>';$('ask-li').onclick=()=>{liAsked=true;assignmentActions.hidden=true;foodMessage('沈以','你觉得顾晏是什么样的人呀');setTimeout(()=>playFoodLines([['黎朝','……你去过贴吧吗。'],['黎朝','串子。先做兄弟，再递话。刀让别人递，锅让别人背。'],['黎朝','他每次都是最后一个说话的。你去数。']],()=>{saveThread();introMode='aftermath-li'},'li'),900)}}return}if(thread==='guyan'&&guyanAfterUnread){if(introMode!=='contacts')return;if(!guyanAfterOpened){openAfterGuYan();return}currentThread='guyan';$('contacts-list').hidden=true;$('chat-log').hidden=false;$('chat-title').textContent='顾晏';$('chat-back').style.visibility='visible';$('chat-log').innerHTML=guyanAfterHistory;$('phone-input').hidden=false;introMode='aftermath-guyan-review';return}afterOpen(thread);if(thread==='dm'&&withdrawChoiceDone&&introMode==='dm'){$('chat-log').innerHTML=jiangAfterHistory||dmHistory;introMode='aftermath-withdraw-review'}};lichaoRow.onclick=()=>openThread('li');guyanContact.onclick=()=>openThread('guyan');
const afterBack=$('chat-back').onclick;$('chat-back').onclick=()=>{if(['aftermath-group-review','aftermath-guyan-pending','aftermath-guyan-review','aftermath-withdraw-review','aftermath-morning-review','aftermath-li'].includes(introMode)){assignmentActions.hidden=true;showContacts()}else afterBack()};
const afterAdvance=advanceIntro;advanceIntro=function(){if(introReady&&celebrationStarted&&aftermathStage==='idle'){beginAbsence();return}if(introReady&&aftermathStage==='group'){beginAfterGuYan();return}if(introReady&&aftermathStage==='guyan'&&guyanAfterOpened){beginWithdrawal();return}if(introReady&&aftermathStage==='withdraw'&&withdrawChoiceDone){beginAfterMorning();return}if(introReady&&aftermathStage==='morning'&&afterFinish){afterAdvance();return}if(aftermathStage!=='idle')return;afterAdvance()};
