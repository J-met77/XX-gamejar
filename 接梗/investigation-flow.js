const evidence={
e1:{t:'药店小票',d:'校医院/药店 17:42 · 胃药×2、止痛药×1。\n止痛药。她连吃药都挑最便宜的买法。',tag:'none'},
e2:{t:'吴迪手机锁屏',d:'横幅【顾晏】：“一会儿吃饭别提评优的事”。\n“评优”——为什么不能提？（本幕无指向，答案在后面。）',tag:'none'},
e3:{t:'顾晏三层定性',d:'“她每顿都这样。我说了她很多次，对自己好一点，她非不听 🙂”\n表面是关心，结构是定性：她“不听劝”。措辞全部正确，全部无害。',tag:'guyan'},
e4:{t:'评优名单 + 复核通知',d:'去年名单上，江梨排在顾晏前面一位。\n泛黄的匿名复核通知，无名无署名，只有日期。\n（考古关键词【复核】【评优】已解锁，五幕激活。）',tag:'guyan'},
e5:{t:'便签“老规矩”',d:'顾晏字迹：“分工你来定，老规矩🙂”\n照顾，还是安排？——无名，双读。操作证据（弱）。',tag:'guyan'},
e6:{t:'江梨证词卡',d:'受害者亲笔的证词：坏人宋璐，好人顾晏。\n她的地图是真的——她只是看不见小群。',tag:'none'},
e7:{t:'顾晏递话私聊',d:'“就梨……那个人，你多观察就知道啦🙂”\n我认识她第 2 天，他已经开始告诉我“她是什么人”。\n传播证据·递话。',tag:'guyan'},
e8:{t:'补课笔记 03:12',d:'“转专业补课笔记 · 顾晏整理 · 03:12”\n终局甩证据时，会想起这份人情债。',tag:'none'},
e9:{t:'柜筒草稿 ×3',d:'页脚打印时间 02:47。第 1 张＝原始分工表打印件，红笔“黎朝”→“江梨”，字迹＝二幕便签同一只手；第 2、3 张＝数据推演批注。\n表是拍照打印的。拍给她的人，不想卷进去。',tag:'guyan'},
e10:{t:'U盘记录',d:'10:20 接入 · 卷标【情绪价值】 · 《第三部分_江梨.ppt》备注页 6–12 设为隐藏。',tag:'guyan'},
e11:{t:'冰美式杯套',d:'半杯冰美式，杯套写着宋璐的名字，取餐单时间 10:05。\n仅在场线索，不作连线。',tag:'none'},
e12:{t:'半句口供',d:'速通plus · 顾晏撤回了“要让她自己……”\n让她自己缓过来，还是让她自己认输？\n传播证据 · 读法待定。',tag:'guyan'},
e13:{t:'宋璐手机草稿',d:'备忘录横幅“梨你还好吗”——草稿 · 已编辑 27 次，发送 0 次。',tag:'none',alert:2},
e14:{t:'顾晏话术词典',d:'“她这个人就是想太多。松弛点，对她好🙂”\n认真＝急；敏感＝想太多；生病＝松弛点就好。他的词典里，她的一切症状都有名字——整套都是预制话术，加热三十秒就能上桌。',tag:'guyan'},
e15:{t:'外卖袋急送单',d:'药店急送 17:30（傍晚送达），与一幕 17:42 小票同一家店。备注：“放门口就行，别按门铃，她睡了。”\n一周前的单子里就搭着一盒止痛药，这回是高浓度装，外加退烧贴。她在变重，不是变好。',tag:'guyan'},
e16:{t:'速通plus泄露截图',d:'宋璐朋友圈的班群照片角落，一条未读条【速通plus】顾晏：“她估计又是抗压能力不行……”\n传播证据（泄露）。',tag:'guyan'},
e17:{t:'门缝的灯',d:'凌晨 0:40。凌晨一点，她还醒着。',tag:'none'},
e18:{t:'转宿舍申请表',d:'涂改三次，最后只剩“作息差异较大，申请调换。”侧光下有铅笔凹痕：“……对我的方式”“我不想再接了”。\n她试过三次说真话。第三行，她只敢写作息。',tag:'none',hand:true},
e19:{t:'日期便签',d:'10 月 16 日 18:41 小群点名，18:44 大群接梗。\n12 月 2 日 20:10 吴迪先开玩笑，20:12 小群才提醒。\n次年 1 月 23 日 22:16 宋璐截断回复，22:19 黎朝存下原文。\n间隔 47 天、52 天。像疗程。定期复查。',tag:'guyan'},
e20:{t:'借阅单',d:'《实验数据处理》，借于周二晚——病倒前最后一个在校的晚上。\n那块“新手友好型”，她自学到最后一天。',tag:'none'}
};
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
const investigationIntro=find('.investigation-intro'), judgement=find('.judgement-screen'), ending=find('.ending-screen')
const collectedEvidence=new Set(), spots=document.querySelectorAll('button[id^="ev"]')
let investigationActive=false, selected, chosenAccusation=null, judgeTimer
function updateEvidenceCount(){
  $('investigation-evidence').textContent=`已收集证据（${collectedEvidence.size}）`
}
function collectEvidenceId(id){
  if(evidence[id])collectedEvidence.add(id)
  updateEvidenceCount()
}
function chainReady(){
  return [...collectedEvidence].filter(id=>evidence[id].tag==='guyan').length>=3
}
function greyedEvidence(id){
  return foodStats.警觉值>=5&&(id==='e2'||id==='e10')
}
async function showInvestigationIntro(){
  const credits={e3:foodChoiceKind==='mark',e6:nightJiangPlayed,e7:nightGuyanChoice==='mark',
    e8:guYanNightPlayed,e12:undercover&&halfWithdrawn,e14:guyanAfterOpened,e16:afterFinish}
  for(const [id,earned] of entries(credits))if(earned)collectEvidenceId(id)
  $('intro-phone').classList.add('lowered')
  const extra=collectedEvidence.size?`你在聊天里标记与收到的证词已自动存入证据板（${collectedEvidence.size} 项）。<br>`:''
  $('investigation-intro-text').innerHTML='回看聊天，走访地点，寻找证据。<br>'+extra+'场里有光点的地方都可以调查；点右下角的<b>手机图标</b>可随时回看聊天记录，<b>群聊考古</b>与<b>证据连线板</b>在下方工具栏（连线结论会成为新的证据卡）。<br>看完之后，做出你的判断。'
  await wait(600)
  intro.classList.remove('show')
  investigationIntro.hidden=false
}
function showMap(){
  $('map').classList.add('show')
  hideJudgement()
}
function enterInvestigation(){
  investigationIntro.hidden=investigationActive=speedChip.hidden=true
  find('.investigation-ui').hidden=false
  showMap()
  updateEvidenceCount()
  refreshSpots()
}
function refreshSpots(){
  for(const el of spots)el.classList.toggle('spot-expired',greyedEvidence('e'+el.id.slice(2)))
}
const places={
  教室:['','教学楼 · 302 教室'],食堂:['cafeteria','食堂 · 一楼'],
  宿舍走廊:['dorm','宿舍楼 · 三层走廊'],图书馆:['library','图书馆 · 三楼角落']
}
$('mobile-chat').onclick=()=>$('launch').click()
for(const b of document.querySelectorAll('[data-place]'))b.onclick=()=>{
  const place=b.dataset.place,[scene,desc]=places[place]
  $('map').classList.remove('show')
  find('.heading h1').textContent=scene?place:'展示结束以后'
  find('.heading p').textContent=desc
  find('.scene').className='scene '+scene
  for(const el of document.querySelectorAll('.hotspot'))el.style.display=scene?'none':''
  const spotClass=scene?scene+'-spot':'hotspot'
  const roomSpots=document.querySelectorAll(`.scene-art .${spotClass}`)
  $('scene-items').replaceChildren(...[...roomSpots].map(spot=>button(spot.textContent,()=>spot.click())))
}
function showCard(id,onsite=false){
  const ev=evidence[id], expired=onsite&&greyedEvidence(id), available=onsite&&!expired
  selected=available?id:null
  $('title').textContent=ev.t
  $('description').textContent=expired?'⚠ 文件已过期\n'+(id==='e2'?'截图还在，但源头没了。源消息已被删除。':'机房日志每周一凌晨自动清空，上周五的调取记录已经没了。\n但群聊考古不受影响——搜索记录不会撒谎。'):ev.d
  $('inspect-leak').hidden=id!=='e16'||!halfWithdrawn||collectedEvidence.has('e12')
  $('share').hidden=!available
  $('hand-shot').hidden=!(available&&ev.hand&&chainReady())
  $('dismiss').textContent=available?'放回原处':'关闭'
  $('detail').showModal()
}
for(const el of spots)el.onclick=()=>showCard('e'+el.id.slice(2),true)
$('dismiss').onclick=()=>$('detail').close()
$('inspect-leak').onclick=()=>{
  collectEvidenceId('e12')
  $('inspect-leak').hidden=true
  $('description').textContent+='\n\n截图角落还露出了周五 23:50 的撤回残影。\n'+evidence.e12.d+'\n已存档 · 半句口供'
  renderLinkPool()
}
$('share').onclick=()=>{
  if(!selected)return
  collectEvidenceId(selected)
  foodStats.警觉值+=evidence[selected].alert||0
  refreshSpots()
  $('detail').close()
}
$('hand-shot').onclick=()=>{
  window.screenshotHanded=$('hand-shot').hidden=true
  $('description').textContent+='\n\n她收下了截图，看了很久。\n“……我以为的‘不对劲’，算不算数？”\n你说：“算。”'
}

function hideJudgement(){
  judgement.hidden=true
  clearInterval(judgeTimer)
}
function showJudgement(){
  if(!investigationActive)return
  const list=$('judgement-evidence')
  list.replaceChildren()
  $('evidence-count').textContent=collectedEvidence.size
  if(!collectedEvidence.size)list.append(element('li','muted','目前还没有收集证据。你仍可提交判断。'))
  for(const id of collectedEvidence){
    const li=element('li'), {t,d}=evidence[id]
    li.append(element('strong','',t),element('div','',d))
    list.append(li)
  }
  judgement.hidden=false
  clearInterval(judgeTimer)
  const pad=n=>String(n).padStart(2,'0')
  judgeTimer=countdown(120,n=>{
    $('judgement-clock').textContent='⏱ '+pad(Math.floor(n/60))+':'+pad(n%60)
  },()=>showEnding('timeout'))
}
function computeEndingKey(){
  const join=foodStats.接梗值>=foodStats.反串值
  if(chosenAccusation==='jiang')return join?'ne':'ce'
  if(chosenAccusation!=='guyan')return join?'we':'be'
  if(join)return 'de'
  return chainReady()&&window.screenshotHanded&&counterPlays>=2?'he':'te'
}
function showEnding(key){
  hideJudgement()
  window.gameHandoff={accusation:key==='timeout'?null:chosenAccusation,evidenceIds:[...collectedEvidence],
    hiddenValues:{...foodStats},counterPlays,ending:key,screenshotHanded:!!window.screenshotHanded}
  const data=ENDINGS[key]
  ending.classList.toggle('he',key==='he')
  $('ending-kind').textContent=data.kind
  $('ending-title').textContent=data.title
  for(const part of ['body','mono'])$('ending-'+part).replaceChildren(...data[part].map(line=>element('p','',line)))
  ending.hidden=false
}
$('door').onclick=$('investigation-map').onclick=showMap
$('investigation-start').onclick=enterInvestigation
$('investigation-evidence').onclick=$('investigation-judge').onclick=showJudgement
$('judgement-back').onclick=hideJudgement
const accusations=judgement.querySelectorAll('[data-accuse]')
for(const option of accusations)option.onclick=()=>{
  chosenAccusation=option.dataset.accuse
  for(const b of accusations)b.setAttribute('aria-pressed',b===option)
  $('judgement-submit').disabled=false
}
$('judgement-submit').onclick=()=>showEnding(computeEndingKey())
$('ending-back').onclick=()=>{ending.hidden=true;showJudgement()}
$('ending-restart').onclick=()=>location.reload()
