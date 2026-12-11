const chapters=[
  ['序幕 · 进群与爆照','9月6日晚 · 欢迎仪式与第一课：每一秒都在要你表态（选项可自由尝试）'],
  ['一幕 · 食堂晚饭（土豆丝回合）','19:30 食堂 · 顾晏的第一次完整演出：先定义 → 再打圆场'],
  ['二幕 · 周日分工与私聊试探','20:00 分工宣布 · 22:40 吴迪私聊试探（10 秒限时）'],
  ['二幕 · 夜间私聊 23:10 / 23:50','江梨的另一份证词 · 顾晏的幕末钩子（10 秒限时）'],
  ['三幕 · 早间接龙与展示日','#接龙 给梨加个油（10 秒限时）→ 展示课演出'],
  ['三幕 · 庆功局与收编','18:20 食堂三楼 · 21:40 顾晏有件事想请你帮忙（10 秒限时）'],
  ['四幕 · 缺席审判（周二）','11:35 大群 · 梨没来上课'],
  ['四幕 · 顾晏回访与深夜撤回','18:40 话术回访 · 01:15 撤回 10 秒抉择'],
  ['四幕 · 次日余波','08:20 偷看的猫 · 之后进入自由搜证'],
  ['五幕 · 自由搜证','回访四个现场 · 群聊考古 · 证据连线板（聊天证词已自动入板）'],
  ['终局 · 指认与结局','自带完整证据链与反串线，直接进入限时指认（②+反串可触发隐藏结局）']
];
// 选章只在开屏时发生。按顺序补齐此前各幕的典型路线，重新开始由页面重载完成。
function seed(id,rows){
  const t=threads[id]
  t.rows.push(...rows.map(chatRow))
  t.row.hidden=false
}
const presets=[
  ()=>{
    seed(group,[...chatBeats,...OPENING_BRANCH.dive])
    seed('dm',[['江梨',welcomeDM]])
    foodStats.接梗值++
    foodStats.信任值++
  },
  ()=>{
    foodChoiceKind='join'
    foodStats.接梗值++
    foodStats.信任值++
    seed(group,[...foodLines,...FOOD_APPEND])
  },
  ()=>{
    counter()
    seed(group,[...assignmentLines,...assignmentFollowup])
    const [text,lines]=assignmentReplies.probe
    seed('wudi',[...wudiRows(wudiIntro),[me,text],...wudiRows(lines)])
  },
  ()=>{
    nightJiangPlayed=guYanNightPlayed=true
    nightGuyanChoice='mark'
    seed('guyan',NIGHT_GUYAN_ROWS)
    seed('dm',NIGHT_JIANG_ROWS)
  },
  ()=>{foodStats.接梗值++;seed(group,[...fridayOpening,...fridayJoin,fridayThanks])},
  ()=>{
    seed(group,[...celebrationFirst,...celebrationLast])
    seed('guyan',[...recruitRows,[me,recruitOptions.neutral],['顾晏',recruitReply.neutral]])
    halfWithdrawn=true
  },
  ()=>{seed(group,ABSENCE_ROWS);threads.li.row.hidden=false},
  ()=>{guyanAfterOpened=true;seed('guyan',GUYANAFTER_ROWS);seed('dm',WITHDRAW_ROWS)},
  ()=>{afterFinish=liAsked=true;seed(group,MORNING_ROWS);seed('li',LI_ROWS)}
]
function finale(){
  for(const id of ['e1','e4','e5','e9','e10','e11','e13','e15','e16','e17','e18','e19','e20','k_tudousi','k_mingan','k_gongdaohua','k_yanshen','k_rangtaziji','k_zongjie'])collectedEvidence.add(id)
  foodStats.接梗值=1
  foodStats.反串值=3
  counterPlays=2
  window.screenshotHanded=true
  enterInvestigation()
  showJudgement()
}
const starts=[opening,startFoodScene,startAssignmentScene,startNightStage,startFridayTransition,
  startCelebrationScene,beginAbsence,beginAfterGuYan,beginAfterMorning,showInvestigationIntro,finale]
const chapterPanel=find('.chapter-panel')
function start(index){
  chapterPanel.hidden=$('splash').hidden=true
  speedChip.hidden=false
  for(const apply of presets.slice(0,index))apply()
  if(index===0)intro.classList.add('show')
  else if(index<9){
    phoneView()
    lockPhone(false)
    openThread(group)
  }
  starts[index]()
}
chapters.forEach(([label,desc],i)=>{
  const b=button('',()=>start(i))
  b.append(element('b','',label),element('small','',desc))
  $('chapter-list').append(b)
})
$('start').onclick=()=>start(0)
$('chapter-open').onclick=()=>chapterPanel.hidden=false
$('chapter-close').onclick=()=>chapterPanel.hidden=true
