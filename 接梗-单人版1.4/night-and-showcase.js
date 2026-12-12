// Conditional Sunday night chats and Friday morning relay.
const nightStyle=document.createElement('style');nightStyle.textContent='.intro.at-showcase{background-image:url("classroom.jpg")} .chapter-black{position:absolute;inset:0;z-index:12;background:#101513;color:#f4f2e9;display:grid;place-content:center;text-align:center;gap:16px;opacity:0;pointer-events:none;transition:opacity .7s}.chapter-black.visible{opacity:1;pointer-events:auto}.chapter-black strong{font-size:26px;letter-spacing:.12em}.chapter-black small{font-size:15px;color:#aebbb3}#contact-guyan[hidden]{display:none!important}.showcase-cg{position:absolute;inset:0;z-index:2;background:url("generated_images/exec-59831ceb-ec96-449f-ab3b-3edc9107e172.png") center/cover no-repeat;opacity:0;transition:opacity 1.8s;pointer-events:none}.intro.at-showcase-cg .showcase-cg{opacity:1}.cg-narration{position:absolute;z-index:6;left:50%;bottom:4%;transform:translateX(-50%);width:min(870px,90vw);min-height:112px;padding:18px 25px;color:#283b34;background:#f4f0e5ed;border:1px solid #ffffffb8;border-radius:16px;box-shadow:0 12px 35px #0004;line-height:1.75;font-size:19px;cursor:pointer}.cg-narration[hidden]{display:none}.cg-narration small{display:block;margin-top:8px;text-align:right;color:#677d6e;font-size:12px}@media(max-width:600px){.cg-narration{font-size:16px;padding:14px 17px;bottom:3%}}';document.head.append(nightStyle);
const showcaseCG=document.createElement('div');showcaseCG.className='showcase-cg';$('intro').prepend(showcaseCG);const cgNarration=document.createElement('div');cgNarration.className='cg-narration';cgNarration.hidden=true;$('intro').append(cgNarration);
const cgLines=[
 '下午两点二十。教室坐满。江梨站在讲台边，手里捏着翻页笔。',
 '你的手机在桌肚里，屏幕朝上。群里很安静。',
 '前两部分顺利。',
 '轮到第三块。她翻页比预想快，有几页低头看备注，明显在念稿子。',
 '讲到误差模型时，后排有人笑了一声。',
 '她停了两秒。'
];
let cgIndex=0,stageDecision='',stageTimer,celebrationPending=false,fridayDone=false;
const stageResults={
 dm:'她看了一眼讲台上的手机，停两秒，翻回第三页，直接讲结论。后两分钟顺下来了，掌声比前面暖。',
 group:'教室里的笑声停了，但她后半段手一直在抖。',
 silent:'她跳过了那页。下课铃响，掌声礼貌。群里一直很安静。'
};
function stageNarrate(text){
 cgNarration.innerHTML='<div>'+text+'</div><small>点击任意处继续 ›</small>';
 cgNarration.hidden=false;
}
function startShowcaseCG(){
 introReady=false;fridayDone=false;introMode='stage-transition';
 $('phone-continue').classList.remove('show');
 saveThread();$('intro-phone').classList.add('lowered');
 setTimeout(()=>{
   $('intro').classList.add('at-showcase-cg');
   cgIndex=0;introMode='showcase-cg';stageNarrate(cgLines[cgIndex]);
 },750);
}
function stageAdvance(e){
 if(!['showcase-cg','stage-result'].includes(introMode))return;
 if(e.type==='keydown'&&!['Enter',' '].includes(e.key))return;
 e.preventDefault();e.stopImmediatePropagation();
 if(e.repeat)return;
 if(introMode==='stage-result')return startCelebrationScene();
 if(++cgIndex<cgLines.length)return stageNarrate(cgLines[cgIndex]);
 cgNarration.hidden=true;introMode='stage-transition';
 currentThread='group';
 $('chat-log').innerHTML=groupHistory;
 $('chat-log').hidden=false;$('contacts-list').hidden=true;
 $('chat-title').textContent='日常速通群（6）';
 $('phone-status-time').textContent='14:20';
 $('chat-back').style.visibility='hidden';
 $('quick-reply').hidden=true;$('phone-input').hidden=false;
 $('chat-log').scrollTop=$('chat-log').scrollHeight;
 $('intro-phone').classList.remove('lowered');
 setTimeout(stageChoices,750);
}
$('intro').addEventListener('click',stageAdvance,true);
document.addEventListener('keydown',stageAdvance,true);
let stageDeadline=0;
function stageChoices(){
 introMode='stage-choice';
 $('phone-input').hidden=true;assignmentActions.hidden=false;
 assignmentActions.innerHTML='<span class="countdown">15 秒</span><button data-stage="dm">私聊江梨「第三页跳过，直接讲结论。」</button><button data-stage="group">群里发「别笑了，让她讲完。」</button><button data-stage="silent">什么都不做。</button>';
 $('chat-log').scrollTop=$('chat-log').scrollHeight;
 for(const btn of assignmentActions.querySelectorAll('button'))btn.onclick=()=>stageAnswer(btn.dataset.stage);
 stageDeadline=performance.now()+15000;
 stageTimer=setInterval(()=>{
   const left=Math.ceil((stageDeadline-performance.now())/1000);
   if(left<=0)return stageAnswer('silent');
   assignmentActions.firstChild.textContent=left+' 秒';
 },100);
}
function stageAnswer(kind){
 if(introMode!=='stage-choice')return;
 if(performance.now()>=stageDeadline)kind='silent';
 clearInterval(stageTimer);stageDecision=kind;introMode='stage-answer';
 assignmentActions.hidden=true;$('phone-input').hidden=false;
 if(kind==='silent')return lowerStagePhone();
 if(kind==='dm'){
   currentThread='dm';$('chat-title').textContent='江梨';$('chat-log').innerHTML=dmHistory;
   assignmentStamp('周五 14:20');foodMessage('沈以','第三页跳过，直接讲结论。');
   return setTimeout(lowerStagePhone,1600);
 }
 assignmentStamp('周五 14:20');foodMessage('沈以','别笑了，让她讲完。');
 const retort={'高冷':'高冷哥今天怎么不高冷了。','玩得起':'玩得起的人今天玩不起了？','潜水怪':'潜水怪今天浮上来了啊。'};
 foodStats.玩不起=true;
 setTimeout(()=>playFoodLines([['吴迪','开个玩笑嘛。'],['宋璐','对的对的。'],['吴迪',retort[welcomeLabel]||retort.潜水怪]],lowerStagePhone,'group'),10000);
}
function lowerStagePhone(){
 saveThread();introMode='stage-transition';$('intro-phone').classList.add('lowered');
 setTimeout(()=>{introMode='stage-result';stageNarrate(stageResults[stageDecision])},750);
}

const chapterBlack=document.createElement('div');chapterBlack.className='chapter-black';chapterBlack.innerHTML='<small>四天后</small><strong>9 月 13 日 · 周五</strong><small>课程展示日</small>';$('intro').append(chapterBlack);
const guyanContact=document.createElement('button');guyanContact.className='contact-row';guyanContact.id='contact-guyan';guyanContact.hidden=true;guyanContact.innerHTML='<span class="contact-avatar" style="background:#b08b6e">晏</span><span class="contact-info"><b>顾晏</b><small>新人报到～我是顾晏</small></span><span class="contact-unread" id="guyan-unread">1</span>';$('contacts-list').append(guyanContact);
let nightStage='pending',nightJiangHistory='',guYanNightHistory='',nightJiangUnread=false,guYanNightUnread=false,nightJiangPlayed=false,guYanNightPlayed=false,morningStarted=false,morningTimer=null,morningSeconds=10,nightGuyanChoice=null;
let nightToastTimer;
function nightHint(label){showEndHint();$('phone-continue').textContent=label}
function nightNotify(who,preview){clearTimeout(nightToastTimer);$('chat-back').style.visibility='visible';$('back-unread').hidden=false;if(who==='顾晏')bumpUnread('guyan');else if(who==='江梨')bumpUnread('dm');$('wechat-toast').querySelector('b').textContent=who;$('wechat-toast').querySelector('small').textContent=preview;$('wechat-toast').hidden=false;nightToastTimer=setTimeout(()=>$('wechat-toast').hidden=true,3500)}
const jiangNightLines=[["江梨", "睡了吗？"], ["江梨", "今天分活的时候，黎朝说第三块最难。"], ["江梨", "其实我去年就问过顾晏这块怎么做。他说他忘了。"], ["江梨", "可能是真忘了吧。"], ["江梨", "以前我跟宋璐一起吃饭的。现在她不太跟我说话了。"], ["江梨", "顾晏倒还会问我第三块做得怎么样。"], ["江梨", "晚安。"]];
const guNightLines=[["顾晏", "新人报到～我是顾晏，群里的\"大人\"哈哈。当大人也是要提供情绪价值的。"], ["顾晏", "群里都是玩笑，别往心里去。这个群关系很简单，就梨……那个人，你多观察就知道啦 🙂"], ["顾晏", "对了，转专业的课落下不少吧？我把笔记给你整理一份，一会儿发你。"], ["顾晏", "有什么不懂的随时问我，我基本都在。"]];
function startNightStage(){
 introReady=false;$('phone-continue').classList.remove('show');
 introMode='unread';nightStage=foodStats.信任值>=1?'jiang':'recall';
 nightJiangUnread=jiangLiReceived=true;
 const preview=nightStage==='jiang'?'睡了吗？':'对方撤回了一条消息';
 $('phone-status-time').textContent=nightStage==='jiang'?'23:10':'23:40';
 $('contact-jiangli').hidden=false;
 document.querySelector('#contact-jiangli small').textContent=preview;
 nightNotify('江梨',preview);
}
function continueNightStage(){
 introReady=false;saveThread();
 nightStage='guyan';introMode='unread';guYanNightUnread=true;guyanContact.hidden=false;
 $('phone-status-time').textContent='23:50';
 nightNotify('顾晏','新人报到～我是顾晏');
}
function jiangChoices(labels,answer){
 assignmentActions.hidden=false;
 $('phone-input').hidden=true;
 const clock=document.createElement('span');clock.className='countdown';
 clock.textContent='10 秒';
 let left=10;
 function choose(i){
   if(assignmentActions.hidden)return;
   clearInterval(assignmentTimer);assignmentActions.hidden=true;
   $('phone-input').hidden=false;
   if(i!==labels.length-1)foodMessage('沈以',labels[i]);
   answer(i);
 }
 assignmentActions.replaceChildren(clock,...labels.map((label,i)=>{
   const b=document.createElement('button');b.textContent=label;b.onclick=()=>choose(i);return b;
 }));
 $('chat-log').scrollTop=$('chat-log').scrollHeight;
 assignmentTimer=setInterval(()=>{clock.textContent=--left+' 秒';if(!left)choose(labels.length-1)},1000);
}
function firstRecall(){
 $('phone-status-time').textContent='23:40';assignmentStamp('23:40');
 const line=document.createElement('div');line.className='withdrawn-line';
 line.textContent='对方撤回了一条消息。';$('chat-log').append(line);
 document.querySelector('#contact-jiangli small').textContent=line.textContent;
 jiangChoices(['你撤回了什么？','不发'],i=>{
   if(i)return continueNightStage();
   const text=foodStats.信任值>=2?'……没什么。就是突然想说，谢谢你还问我。':'发错了哈哈。早点睡吧。';
   setTimeout(()=>{foodMessage('江梨',text);setTimeout(continueNightStage,1500)},900);
 });
}
function nightJiangDialogue(){
 nightJiangPlayed=true;introMode='night-jiang';
 $('chat-back').style.visibility='hidden';$('quick-reply').hidden=true;$('phone-input').hidden=false;
 if(nightStage==='recall')return firstRecall();
 assignmentStamp('23:10');
 playFoodLines(jiangNightLines,()=>jiangChoices(['宋璐为什么突然不理你？','顾晏是不是忘了，你自己心里有数。','晚安。','不回'],i=>{
   if(i===3)return setTimeout(firstRecall,1100);
   if(i<2)foodStats.信任值++;
   if(i===0)foodStats.警觉值++;
   if(i===1){foodStats.反串值++;counterPlays++;$('chat-title').textContent='江梨 正在输入（5秒）'}
   setTimeout(()=>{
     $('chat-title').textContent='江梨';
     foodMessage('江梨',['……可能我也有问题吧。','哈哈，你说话好像他。','晚安。'][i]);
     setTimeout(firstRecall,1700);
   },1200);
 }),'dm');
}
function guYanNightDialogue(){
 guYanNightPlayed=true;introMode='night-guyan';$('chat-back').style.visibility='hidden';
 assignmentStamp('23:50');playFoodLines(guNightLines,guYanNightChoices,'guyan');
}
let nightClock=null,nightSeconds=10;
function startNightClock(){stopNightClock();nightSeconds=10;const c=$('night-clock');if(c){c.hidden=false;c.textContent='10 秒'}nightClock=setInterval(()=>{nightSeconds--;const c=$('night-clock');if(c)c.textContent=nightSeconds+' 秒';if(nightSeconds<=0)stopNightClock(true)},1000)}
function stopNightClock(auto){clearInterval(nightClock);nightClock=null;const c=$('night-clock');if(c)c.hidden=true;if(auto)answerGuYanNight('mark')}
function guYanNightChoices(){introMode='night-guyan-choice';assignmentActions.hidden=false;assignmentActions.innerHTML='<span class="countdown" id="night-clock">10 秒</span><button data-night-answer="mark">先不回复，记下“多观察她”</button><button data-night-answer="join">好嘞，多谢晏神</button><button data-night-answer="ask">她怎么了？</button>';assignmentActions.querySelectorAll('[data-night-answer]').forEach(b=>b.onclick=()=>answerGuYanNight(b.dataset.nightAnswer));startNightClock()}
function answerGuYanNight(choice){if(introMode!=='night-guyan-choice')return;stopNightClock();nightGuyanChoice=choice;assignmentActions.hidden=true;introMode='night-guyan-answer';if(choice==='mark')foodMarks.push('顾晏：这个群关系很简单，就梨……那个人，你多观察就知道啦 🙂');if(choice==='join')foodStats.接梗值++;if(choice==='ask'){foodStats.反串值++;foodStats.警觉值++;counterPlays++}const replies={join:['好嘞，多谢晏神','客气 🙂'],ask:['她怎么了？','没什么，她最近有点内耗，敏感期，新来的多担待 🙂']};if(replies[choice]){foodMessage('沈以',replies[choice][0]);setTimeout(()=>{storyMessage('guyan','顾晏',replies[choice][1]);if(choice==='ask')collectEvidenceId('E04')},1100)}setTimeout(()=>{assignmentStamp('03:12');$('phone-status-time').textContent='03:12';storyMessage('guyan','顾晏','[文件] 转专业补课笔记');saveThread();$('chat-back').style.visibility='visible';nightStage='guyan-done';introMode='night-guyan-review';nightHint('点击手机外，继续下一段')},replies[choice]?3000:1100)}
const nightOpenThread=openThread;openThread=function(thread){if(thread==='guyan'){if(introMode!=='contacts'||!guYanNightUnread)return;currentThread='guyan';$('contacts-list').hidden=true;$('chat-log').hidden=false;$('chat-title').textContent='顾晏';$('chat-back').style.visibility='visible';$('guyan-unread').style.display='none';$('back-unread').hidden=true;$('chat-log').innerHTML=guYanNightHistory;clearUnread('guyan');$('quick-reply').hidden=true;$('phone-input').hidden=false;if(!guYanNightPlayed)guYanNightDialogue();else introMode='night-guyan-review';return}nightOpenThread(thread);if(thread==='dm'&&nightJiangUnread){clearUnread('dm');$('back-unread').hidden=!(guYanNightUnread&&!guYanNightPlayed);if(!nightJiangPlayed)nightJiangDialogue();else introMode='night-jiang-review'}};guyanContact.onclick=()=>openThread('guyan');
const nightSaveThread=saveThread;saveThread=function(){if(currentThread==='guyan')guYanNightHistory=$('chat-log').innerHTML;else nightSaveThread()};
const nightShowContacts=showContacts;showContacts=function(){nightShowContacts();guyanContact.hidden=!guYanNightUnread};
const nightBack=$('chat-back').onclick;$('chat-back').onclick=()=>{if(['night-guyan','night-guyan-review','night-jiang','night-jiang-review','friday-review'].includes(introMode))showContacts();else nightBack()};
function startFridayTransition(){introReady=false;nightStage='friday';$('phone-continue').classList.remove('show');$('intro-phone').classList.add('lowered');chapterBlack.classList.add('visible');setTimeout(()=>{$('intro').classList.remove('at-dorm','at-food');$('intro').classList.add('at-showcase');$('phone-lock').querySelector('.lock-date').textContent='星期五 · 9月13日';$('phone-lock').querySelector('.lock-time').textContent='09:10';$('phone-status-time').textContent='09:10';$('phone-lock').querySelector('strong').textContent='日常速通群收到一条新消息';$('phone-lock').querySelector('p').textContent='吴迪：#接龙 今天下午展示 给梨加个油';$('phone-chat').hidden=true;$('phone-lock').hidden=false;},2100);setTimeout(()=>chapterBlack.classList.remove('visible'),3650);setTimeout(()=>$('intro-phone').classList.remove('lowered'),4000);window.queueLockNoticeAdvance(beginFridayChat,5000)}
function beginFridayChat(){morningStarted=true;currentThread='group';$('chat-log').innerHTML=groupHistory;$('chat-title').textContent='日常速通群（6）';$('phone-lock').hidden=true;$('phone-chat').hidden=false;$('contacts-list').hidden=true;$('chat-log').hidden=false;$('phone-input').hidden=false;$('chat-back').style.visibility='visible';$('back-unread').hidden=true;$('chat-back').style.visibility='hidden';introMode='friday-chat';assignmentStamp('周五 09:10');playFoodLines([['吴迪','#接龙 今天下午展示 给梨加个油 接龙的扣1'],['吴迪','1. 梨讲砸了我现场表演吞餐盘'],['宋璐','2. 哈哈哈 接！（先把梨的好运接走一半 😊）'],['吴迪','3. 下午谁来数数梨说了几个“那个”？我赌三个起步哈哈'],['顾晏','4. 别逗她，梨准备得很充分的 🙂 大家把干劲留给下午']],fridayChoice)}
function fridayChoice(){introMode='friday-choice';morningSeconds=10;assignmentActions.hidden=false;assignmentActions.innerHTML='<span class="countdown" id="friday-clock">10 秒</span><button data-friday="join">5. 梨加油！讲完请你喝奶茶</button><button data-friday="deflect">记这么清楚，你上辈子是提词器吧</button><button data-friday="silent">不接龙</button>';assignmentActions.querySelectorAll('[data-friday]').forEach(b=>b.onclick=()=>answerFriday(b.dataset.friday));morningTimer=setInterval(()=>{morningSeconds--;$('friday-clock').textContent=morningSeconds+' 秒';if(morningSeconds<=0)answerFriday('silent')},1000)}
function answerFriday(choice){if(introMode!=='friday-choice')return;clearInterval(morningTimer);assignmentActions.hidden=true;introMode='friday-answer';const endings={join:{reply:'5. 梨加油！讲完请你喝奶茶',lines:[['吴迪','奶茶+1 我也要 xswl'],['顾晏','小伙子很上道 🙂']]},deflect:{reply:'记这么清楚，你上辈子是提词器吧',lines:[['吴迪','xswl 被你整破防了'],['顾晏','哈哈哈开玩笑也要有度哈']]},silent:{lines:[['吴迪','5. 我接力 梨加油！！看到没我最有诚意哈哈']]}};if(choice==='join')foodStats.接梗值++;if(choice==='deflect'){foodStats.反串值++;counterPlays++}const ending=endings[choice];if(ending.reply)foodMessage('沈以',ending.reply);setTimeout(()=>playFoodLines(ending.lines,()=>{saveThread();introMode='friday-review';$('phone-input').hidden=false;$('chat-back').style.visibility='visible';$('back-unread').hidden=true;fridayDone=true;nightHint('点击手机外，继续展示课')},'group'),850)}
const nightAdvanceIntro=advanceIntro;advanceIntro=function(){if(introReady&&morningStarted&&fridayDone){startShowcaseCG();return}if(introReady&&assignmentStarted&&!morningStarted){if(nightStage==='pending'){startNightStage();return}if(nightStage==='jiang-done'){continueNightStage();return}if(nightStage==='guyan-done'){startNotesClass();return}}nightAdvanceIntro()};

let celebrationStarted=false;
const celebrationRows=[
 ['顾晏','今天大家辛苦了！整体效果很棒，尤其是梨，今天简直夯爆了哈！'],
 ['吴迪','说实话前面那几页，我以为要现场答辩了 xswl'],
 ['顾晏','平时话最少的梨，今天讲得比谁都顺，反差萌 🙂'],
 ['江梨','哈哈哈没有啦，运气好。'],
 ['吴迪','晏神上午不见人，下午夸得倒比谁都快哈哈'],
 ['顾晏','谁不见人了，我十点半就到啦。前面拷课件那阵没赶上，下午展示我可看全了 🙂'],
 ['吴迪','晏神今天也稳定营业。']
];
function startCelebrationScene(){if(celebrationStarted)return;celebrationStarted=true;introMode='celebration-transition';introReady=false;cgNarration.hidden=true;$('intro').classList.remove('at-showcase-cg');$('intro-phone').classList.add('lowered');$('phone-status-time').textContent='18:20';$('phone-lock').querySelector('.lock-time').textContent='18:20';$('phone-lock').querySelector('.lock-date').textContent='星期五 · 9月13日';$('phone-lock').querySelector('strong').textContent='日常速通群收到一条新消息';$('phone-lock').querySelector('p').textContent='顾晏：今天大家辛苦了！';$('phone-chat').hidden=true;$('phone-lock').hidden=false;setTimeout(()=>$('intro-phone').classList.remove('lowered'),650);window.queueLockNoticeAdvance(beginCelebrationChat,2250)}
function beginCelebrationChat(){currentThread='group';$('chat-log').innerHTML=groupHistory;$('chat-title').textContent='日常速通群（6）';$('phone-lock').hidden=true;$('phone-chat').hidden=false;$('contacts-list').hidden=true;$('chat-log').hidden=false;$('phone-input').hidden=false;$('chat-back').style.visibility='visible';$('back-unread').hidden=true;introMode='celebration-chat';assignmentStamp('周五 18:20');$('chat-back').style.visibility='hidden';
 const lines=celebrationRows.slice();
 if(stageDecision==='dm')lines.splice(4,0,['顾晏','刚才谁给她发消息了？']);
 playFoodLines(lines,()=>{
   saveThread();$('chat-back').style.visibility='visible';
   const msg={dm:'今天谢谢你。',group:'今天对不起，让你替我说话。'}[stageDecision];
   if(!msg)return finishCelebration();
   celebrationPending=true;jiangLiReceived=true;
   dmHistory+='<div class="chat-time">周五 18:20</div>'+buildRows([['江梨',msg]]);
   $('contact-jiangli').hidden=false;
   document.querySelector('#contact-jiangli small').textContent=msg;
   introMode='unread';nightNotify('江梨',msg);
 },'group');
}
function finishCelebration(){
 celebrationPending=false;introMode='celebration-review';
 nightHint('点击手机外，进入下一幕');
}
const openCelebrationThread=openThread;
openThread=function(thread){
 openCelebrationThread(thread);
 if(celebrationPending&&thread==='dm'&&currentThread==='dm'){
   $('chat-log').scrollTop=$('chat-log').scrollHeight;
   finishCelebration();
 }
};
const celebrationBack=$('chat-back').onclick;$('chat-back').onclick=()=>{if(introMode==='celebration-review')showContacts();else celebrationBack()};

const classNarration=[
 '上课的时候，老师点你回答问题，你答不上来。手机在桌肚里亮了一下。',
 '你翻开顾晏的笔记，正好是这道题。连老师上节课随口提过的问题，都标了出来。'
];
function startNotesClass(){
 introReady=false;
 nightStage='notes';
 introMode='notes-transition';
 $('phone-continue').classList.remove('show');
 $('intro-phone').classList.add('lowered');
 setTimeout(()=>{
   $('intro').classList.remove('at-dorm','at-food');
   $('intro').classList.add('at-showcase');
   showClassLine(0);
 },750);
}
function showClassLine(index){
 introMode=index?'notes-second':'notes-first';
 cgNarration.hidden=false;
 cgNarration.innerHTML='<div>'+classNarration[index]+'</div><small>点击任意处继续　›</small>';
}
function openNotesChat(){
 cgNarration.hidden=true;
 introMode='notes-transition';
 currentThread='group';
 $('phone-lock').hidden=true;
 $('phone-chat').hidden=false;
 $('contacts-list').hidden=true;
 $('chat-log').hidden=false;
 $('chat-log').innerHTML=groupHistory;
 $('chat-title').textContent='日常速通群（6）';
 $('phone-status-time').textContent='10:10';
 $('chat-back').style.visibility='hidden';
 $('quick-reply').hidden=true;
 $('phone-input').hidden=false;
 assignmentStamp('9月9日 周一 10:10');
 $('intro-phone').classList.remove('lowered');
 setTimeout(()=>{
   introMode='choice';
   jiangChoices(['谢谢晏神，笔记救我一命','晏神笔记做得比课件还细，连老师问什么都知道，太体贴了 🙂','不谢'],i=>{
     introMode='notes-reply';
     if(i===2)return finishNotesChat();
     if(i===0)foodStats.接梗值++;
     else {foodStats.反串值++;counterPlays++}
     const lines=i===0?[['顾晏','应该的 🙂'],['吴迪','晏神排面']]:[['顾晏','……哈哈，过奖。'],['吴迪','？这话怎么听着这么耳熟']];
     setTimeout(()=>playFoodLines(lines,finishNotesChat,'group'),900);
   });
 },750);
}
function finishNotesChat(){
 saveThread();
 introMode='notes-transition';
 $('intro-phone').classList.add('lowered');
 setTimeout(()=>{
   introMode='notes-thought';
   document.querySelector('.intro-person.student').style.opacity='1';
   $('intro-speaker').textContent='沈以（内心）';
   $('intro-text').textContent='他整理得好仔细……';
   $('intro-dialogue').style.display='';
 },750);
}
function advanceNotes(e){
 if(!['notes-first','notes-second','notes-thought','notes-last'].includes(introMode))return;
 if(e.type==='keydown'&&!['Enter',' '].includes(e.key))return;
 e.preventDefault();e.stopImmediatePropagation();
 if(e.repeat)return;
 if(introMode==='notes-first')return showClassLine(1);
 if(introMode==='notes-second')return openNotesChat();
 if(introMode==='notes-thought'){
   introMode='notes-last';
   $('intro-text').textContent='不像随手整理的。';
   return;
 }
 introMode='friday-transition';
 $('intro-dialogue').style.display='none';
 document.querySelector('.intro-person.student').style.opacity='0';
 startFridayTransition();
}
$('intro').addEventListener('click',advanceNotes,true);
document.addEventListener('keydown',advanceNotes,true);
