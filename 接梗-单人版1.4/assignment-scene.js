// Sunday assignment chat. The investigation map opens after the later chat chapters.
const assignmentStyle=document.createElement('style');assignmentStyle.textContent='.assignment-bg{position:absolute;inset:0;background:url("dorm-corridor.png") center/cover no-repeat;opacity:0;transition:opacity 1.6s;pointer-events:none}.intro.at-dorm .assignment-bg{opacity:1}.assignment-actions{display:grid;gap:7px;padding:12px;background:#eef0eb;flex:none}.assignment-actions[hidden]{display:none}.assignment-actions button{padding:8px 10px;border:1px solid #d5dcd2;border-radius:8px;background:#fff;color:#304239;text-align:left;font:13px system-ui}.assignment-actions .countdown{color:#637866;text-align:right;font:13px system-ui}#contact-wudi[hidden]{display:none!important}';document.head.append(assignmentStyle);
const assignmentBg=document.createElement('div');assignmentBg.className='assignment-bg';$('intro').prepend(assignmentBg);
let assignmentStarted=false,assignmentUnread=false,wudiHistory='',assignmentTimer=null,assignmentRemaining=10,assignmentAnswer=null;
const assignmentLines=[
['吴迪','来了来了 一周一度分活大会 xswl'],
['顾晏','@所有人 下周课程展示，我分了一下工。其他块都不动，就第三块重新平衡了一下——梨，你负责第三块吧，内容最简单，不费事。'],
['顾晏','那块是新手友好型的，梨做起来没压力 🙂 我去年做过类似的，有问题随时问我。'],
['江梨','好呀，没问题。'],
['吴迪','哈哈梨捡了个大漏，两页PPT就能搞定吧！'],
['吴迪','还没开工就赢麻了，直接赢在起跑线哈哈'],
['江梨','哈哈就会水这个，那咋了'],
['吴迪','那咋了 行，梨最大 xswl'],
['宋璐','真的假的？！梨这是白捡的呀'],
['宋璐','对的对的，新手友好型，白捡的谁不想要 😊'],
['吴迪','宋璐你复制粘贴呢哈哈'],
['江梨','嗯嗯，那我加油！'],
['吴迪','好卷！向梨学习 🫡'],
['黎朝','……第三块的数据模型其实最难搭。'],
['吴迪','？大神视角是吧 🐶'],
['顾晏','黎朝说的是完整版哈哈。梨你按自己节奏来，不用给自己太大压力。'],
['宋璐','对的对的，梨你别有压力 😊'],
['江梨','嗯，谢谢，我尽力。']
];
const wudiRow=document.createElement('button');wudiRow.id='contact-wudi';wudiRow.className='contact-row';wudiRow.hidden=true;wudiRow.innerHTML='<span class="contact-avatar" style="background:#6e9c78">迪</span><span class="contact-info"><b>吴迪</b><small>诶，黎朝刚说第三块最难搭？</small></span><span class="contact-unread" id="wudi-unread">1</span>';$('contacts-list').append(wudiRow);
const assignmentActions=document.createElement('div');assignmentActions.className='assignment-actions';assignmentActions.hidden=true;$('phone-input').before(assignmentActions);
function assignmentStamp(text){const stamp=document.createElement('div');stamp.className='chat-time';stamp.textContent=text;$('chat-log').append(stamp);$('chat-log').scrollTop=$('chat-log').scrollHeight}
function beginAssignmentChat(){currentThread='group';$('chat-title').textContent='日常速通群（6）';$('chat-log').innerHTML=groupHistory;$('chat-log').hidden=false;$('contacts-list').hidden=true;$('phone-chat').hidden=false;$('phone-lock').hidden=true;$('phone-input').hidden=false;$('chat-back').style.visibility='visible';introMode='assignment-chat';assignmentStamp('周日 20:00');$('phone-status-time').textContent='20:00';$('chat-back').style.visibility='hidden';
 const playPart=i=>{
   if(i===assignmentParts.length){
     saveThread();
     setTimeout(notifyAssignmentDM,1800);
     return;
   }
   const [time,lines]=assignmentParts[i];
   if(i){assignmentStamp(time);$('phone-status-time').textContent=time}
   playFoodLines(lines,()=>playPart(i+1),'group');
 };
 playPart(0);
}
const assignmentCat='<img src="cat-meme.svg" width="140" style="max-width:100%;vertical-align:middle;border-radius:6px" alt="猫咪">';
const assignmentParts=[
 ['周日 20:00',assignmentLines.slice(0,13)],
 ['20:30',assignmentLines.slice(13)],
 ['20:31',[['吴迪','@cat-meme.svg']]],
 ['20:32',[['宋璐','？']]]
];
function startAssignmentScene(){if(assignmentStarted)return;assignmentStarted=true;if(currentThread==='group')saveThread();introMode='assignment-transition';$('phone-continue').classList.remove('show');$('intro-phone').classList.add('lowered');setTimeout(()=>$('intro').classList.add('at-dorm'),500);setTimeout(()=>{$('phone-status-time').textContent='20:00';$('phone-lock').querySelector('.lock-time').textContent='20:00';$('phone-lock').querySelector('.lock-date').textContent='星期日 · 9月8日';$('phone-lock').querySelector('strong').textContent='日常速通群收到一条新消息';$('phone-lock').querySelector('p').textContent='吴迪：来了来了 一周一度分活大会 xswl';$('phone-chat').hidden=true;$('phone-lock').hidden=false;$('intro-phone').classList.remove('lowered')},2300);window.queueLockNoticeAdvance(beginAssignmentChat,4300)}
function notifyAssignmentDM(){$('chat-back').style.visibility='visible';assignmentUnread=true;introMode='unread';$('phone-status-time').textContent='22:40';wudiRow.hidden=false;bumpUnread('wudi');$('back-unread').hidden=false;$('wechat-toast').querySelector('b').textContent='吴迪';$('wechat-toast').querySelector('small').textContent='诶，黎朝刚说第三块最难搭？';$('wechat-toast').hidden=false;setTimeout(()=>$('wechat-toast').hidden=true,3500)}
function assignmentPrompt(){assignmentActions.hidden=false;$('phone-input').hidden=false;assignmentActions.innerHTML='<button id="assignment-first">我刚转来这个专业，还没摸清课程内容。第三块我也看不太懂。</button>';$('assignment-first').onclick=()=>{assignmentActions.hidden=true;foodMessage('沈以','我刚转来这个专业，还没摸清课程内容。第三块我也看不太懂。');introMode='assignment-dialogue';setTimeout(()=>playFoodLines([['吴迪','哦……好吧，刚刚梨回那个“我尽力”，感觉不太像她平时说话。'],['吴迪','她应该是真没事吧，话说你觉得她怎么样']],assignmentChoices,'wudi'),950)}}
function assignmentChoices(){introMode='assignment-choice';assignmentRemaining=10;assignmentActions.hidden=false;assignmentActions.innerHTML='<span class="countdown" id="assignment-clock">10 秒</span><button data-answer="good">挺好的呀</button><button data-answer="probe">你好像很在意她？</button><button data-answer="unsure">还行，刚来不熟</button>';assignmentActions.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>answerAssignment(b.dataset.answer));assignmentTimer=setInterval(()=>{assignmentRemaining--;$('assignment-clock').textContent=assignmentRemaining+' 秒';if(assignmentRemaining<=0)answerAssignment('unsure')},1000)}
function answerAssignment(answer){if(introMode!=='assignment-choice')return;clearInterval(assignmentTimer);assignmentAnswer=answer;if(answer==='good')foodStats.接梗值++;if(answer==='probe'){foodStats.反串值++;foodStats.警觉值++;counterPlays++}assignmentActions.hidden=true;introMode='assignment-answer';const options={good:['挺好的呀',['那就好。我看她刚才回“我尽力”，还以为我说过头了……看来是我想多了哈哈。']],probe:['你好像很在意她？',['啊？我就是怕刚才嘴快说错话，你别乱想啊。','第三块要真难，我明天问问她需不需要帮忙。']],unsure:['还行，刚来不熟',['也是，你才来几天。','算了，猜来猜去的，我明天直接问她。']]};const [reply,lines]=options[answer];foodMessage('沈以',reply);setTimeout(()=>playFoodLines(lines.map(line=>['吴迪',line]),()=>{introMode='assignment-review';$('chat-back').style.visibility='visible';$('phone-input').hidden=false;wudiHistory=$('chat-log').innerHTML;setTimeout(startNightStage,1800)},'wudi'),850)}
const assignmentShowContacts=showContacts;showContacts=function(){assignmentShowContacts();wudiRow.hidden=!assignmentUnread};
const assignmentOpenThread=openThread;openThread=function(thread){if(thread!=='wudi')return assignmentOpenThread(thread);if(introMode!=='contacts'||!assignmentUnread)return;introMode='assignment-dm';currentThread='wudi';$('contacts-list').hidden=true;$('chat-log').hidden=false;$('chat-title').textContent='吴迪';$('chat-back').style.visibility='visible';$('wudi-unread').style.display='none';clearUnread('wudi');$('chat-log').innerHTML=wudiHistory;$('quick-reply').hidden=true;$('phone-input').hidden=false;if(!wudiHistory){$('chat-back').style.visibility='hidden';assignmentStamp('22:40');foodMessage('吴迪','诶，黎朝刚说第三块最难搭？');setTimeout(()=>{foodMessage('吴迪','我前面说两页 PPT 就能搞定，是不是说早了……你看得懂那块吗？');assignmentPrompt()},1400)}else $('chat-log').scrollTop=$('chat-log').scrollHeight};wudiRow.onclick=()=>openThread('wudi');
const assignmentSaveThread=saveThread;saveThread=function(){if(currentThread==='wudi')wudiHistory=$('chat-log').innerHTML;else assignmentSaveThread()};
const assignmentBack=$('chat-back').onclick;$('chat-back').onclick=()=>{if(['assignment-dm','assignment-review'].includes(introMode))showContacts();else assignmentBack()};
