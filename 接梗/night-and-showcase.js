const cgLines=['前两部分顺利。轮到第三块：江梨翻页比预想快，有几页低头看备注，明显在念稿子。','讲到误差模型时，台下有人小声笑。她停了两秒，跳过了那页。','下课铃响，掌声礼貌。群里一直都很安静。'];
const NIGHT_JIANG_ROWS=dialogue(`
江梨：还没睡呀？
江梨：刚才看宋璐在群里说“对的对的”，突然想起来以前我俩也老这么接话。
江梨：那时候我们还经常一起吃饭。最近好像都没怎么说话了，怪不习惯的哈哈。
江梨：可能大家都忙吧。顾晏倒是还会问我第三块做得怎么样。
江梨：哎呀，怎么突然跟你聊起这个。晚安～
`)
const NIGHT_GUYAN_ROWS=dialogue(`
顾晏：新人报到～我是顾晏，群里的“大人”哈哈。当大人也是要提供情绪价值的。
顾晏：群里都是玩笑，别往心里去。这个群关系很简单，就梨……那个人，你多观察就知道啦 🙂
顾晏：对了，转专业的课落下不少吧？我把笔记给你整理一份，一会儿发你。
沈以：好嘞，多谢晏神
顾晏：哈哈别叫晏神，见外了
顾晏：[文件] 转专业补课笔记
`)
const fridayOpening=dialogue(`
吴迪：#接龙 今天下午展示 给梨加个油 接龙的扣1
吴迪：1. 梨讲砸了我现场表演吞餐盘
宋璐：2. 哈哈哈 接！（先把梨的好运接走一半 😊）
吴迪：3. 下午谁来数数梨说了几个“那个”？我赌三个起步哈哈
顾晏：4. 别逗她，梨准备得很充分的 🙂 大家把干劲留给下午
`)
const fridayJoin=dialogue(`
沈以：5. 梨加油！讲完请你喝奶茶
吴迪：奶茶+1 我也要 xswl
吴迪：@stickers/017.png
顾晏：小伙子很上道 🙂
`)
const fridayThanks=['江梨','哈哈哈谢谢大家！！下午加油 🫶']
const celebrationFirst=dialogue(`
顾晏：今天大家辛苦了！整体效果很棒，尤其是梨，今天简直夯爆了哈！
顾晏：平时话最少的梨，今天讲得比谁都顺，反差萌 🙂
江梨：哈哈哈没有啦，运气好。
吴迪：确实没想到！你平时感觉……算了哈哈哈。
宋璐：真的假的？！梨你今天也太稳了吧
吴迪：说实话前面那几页，我以为要现场答辩了 xswl
吴迪：开香槟咯！！今晚食堂三楼我请，一个个都给我敬自己一杯，我说话算话
宋璐：接！香槟我先帮梨接了 😊
宋璐：@stickers/035.png
`)
const celebrationLast=dialogue(`
顾晏：吴迪别瞎说哈，梨本来就不差的。
江梨：哈哈哈没关系，我知道，你们串着玩嘛。
黎朝：。
吴迪：晏神上午不见人，下午夸得倒比谁都快哈哈
顾晏：谁不见人了，我十点半就到啦。前面拷课件那阵没赶上，下午展示我可看全了 🙂
吴迪：晏神今天也稳定营业
`)
let nightJiangPlayed=false, guYanNightPlayed=false, nightGuyanChoice
const nightReplies={
  join:NIGHT_GUYAN_ROWS.slice(3,5),
  ask:[[me,'她怎么了？'],['顾晏','没什么，她最近有点内耗，敏感期，新来的多担待 🙂']]
}
async function startNightStage(){
  canBack=true
  if(foodStats.信任值>=1){
    await notify('dm',NIGHT_JIANG_ROWS[0][1],'23:10')
    nightJiangPlayed=true
    stamp('dm','23:10')
    await play('dm',NIGHT_JIANG_ROWS)
    await wait(1800)
  }
  await notify('guyan','新人报到～我是顾晏','23:50')
  guYanNightPlayed=true
  stamp('guyan','23:50')
  await play('guyan',[...NIGHT_GUYAN_ROWS.slice(0,3),['顾晏','有什么不懂的随时问我，我基本都在。']])
  nightGuyanChoice=await choices('guyan','night-answer','night',{
    mark:'先不回复，记下“多观察她”',join:nightReplies.join[0][1],ask:nightReplies.ask[0][1]
  },'mark')
  if(nightGuyanChoice!=='mark'){
    if(nightGuyanChoice==='join')foodStats.接梗值++
    else counter()
    const [sent,received]=nightReplies[nightGuyanChoice]
    say('guyan',...sent)
    await wait(1100)
    say('guyan',...received)
    await wait(1900)
  }else await wait(1100)
  setTime('03:12')
  stamp('guyan','03:12')
  say('guyan',...NIGHT_GUYAN_ROWS[5])
  nextScene(startFridayTransition,'进入展示日')
}
const fridayReplies={
  join:fridayJoin,
  deflect:[[me,'记这么清楚，你上辈子是提词器吧'],['吴迪','xswl 被你整破防了'],['顾晏','哈哈哈开玩笑也要有度哈']],
  silent:[['吴迪','5. 我接力 梨加油！！看到没我最有诚意哈哈']]
}
async function startFridayTransition(){
  const black=find('.chapter-black')
  black.classList.add('visible')
  wait(3650).then(()=>black.classList.remove('visible'))
  await transition('at-showcase','星期五 · 9月13日','09:10',group,
    '吴迪：#接龙 今天下午展示 给梨加个油','周五 09:10',[2100,4000,5000])
  await play(group,fridayOpening)
  const key=await choices(group,'friday','friday',{
    join:fridayReplies.join[0][1],deflect:fridayReplies.deflect[0][1],silent:'不接龙'
  },'silent')
  if(key==='join')foodStats.接梗值++
  if(key==='deflect')counter(false)
  const rows=fridayReplies[key]
  if(key!=='silent')say(group,...rows[0])
  await play(group,[...rows.slice(key==='silent'?0:1),fridayThanks])
  nextScene(showcase,'继续展示课')
}
async function showcase(){
  canBack=false
  $('intro-phone').classList.add('lowered')
  await wait(650)
  intro.classList.add('at-showcase-cg')
  const narration=find('.cg-narration')
  function show(index){
    if(index===cgLines.length){
      narration.hidden=true
      startCelebrationScene()
      return
    }
    narration.replaceChildren(element('div','',cgLines[index]),element('small','','点击任意处继续 ›'))
    narration.hidden=false
    continueWith(()=>show(index+1))
  }
  show(0)
}
async function startCelebrationScene(){
  await transition('at-showcase','星期五 · 9月13日','18:20',group,'顾晏：今天大家辛苦了！','周五 18:20',[0,650,2250])
  await play(group,celebrationFirst)
  await wait(5000)
  await play(group,celebrationLast)
  nextScene(recruit,'查看顾晏的私聊')
}

const recruitRows=dialogue(`
顾晏：吴迪就这德行，你别往心里去。梨其实心态挺好的，就是平时底子薄，很容易自我怀疑。
顾晏：对了，你跟梨走得近。她要是有什么情况——情绪不对、说奇怪的话——跟我说一声。她有事都憋着，我不放心她。
`)
const recruitOptions={accept:'行，我留意着',neutral:'我就是普通同学',question:'你怎么什么都知道？'}
const recruitReply={neutral:'也对哈哈，刚来嘛，管好自己就行。',question:'组长嘛，习惯照顾每个人哈哈。你别多想。'}
const halfMessage='@吴迪 那句“你平时感觉……”下次别说了，太急。要让她自己……'
const plusRows=[
  ['顾晏','今天大家表现很好，一周了没人说错话。'],['吴迪','稳得很哈哈 放心'],['宋璐','对的对的~'],
  ['顾晏',halfMessage],[null,'“顾晏”撤回了一条消息'],
  ['顾晏','哈哈手滑了。总之大家稳着点，别替她把话说满。'],['吴迪','收到 xswl 晏神上课了'],['宋璐','接！']
]
let undercover=false, halfWithdrawn=false
async function recruit(){
  threads.guyan.row.hidden=false
  await transition('at-dorm','星期五 · 9月13日','21:40','guyan',recruitRows[0][1])
  await play('guyan',recruitRows)
  const key=await choices('guyan','recruit','recruit',recruitOptions,'silent')
  if(key!=='silent')say('guyan',me,recruitOptions[key])
  if(key==='question'){foodStats.反串值++;foodStats.警觉值+=2}
  if(key==='accept'){
    foodStats.接梗值++
    foodStats.信任值--
    undercover=true
    await wait(1100)
    setTime('23:30')
    const invite=$('plus-invite')
    invite.showModal()
    await new Promise(done=>invite.onclose=done)
    threads.plus.row.hidden=false
    openThread('plus')
    stamp('plus','周五 23:50')
    setTime('23:50')
    await play('plus',plusRows)
    say('plus',null,'已存档 · 半句口供')
  }else if(recruitReply[key]){
    await wait(950)
    say('guyan','顾晏',recruitReply[key])
  }
  // 小群的撤回发生在同一晚。未入群时，只有后续泄露截图能提供这条线索。
  halfWithdrawn=true
  nextScene(beginAbsence,'进入下一幕')
}
