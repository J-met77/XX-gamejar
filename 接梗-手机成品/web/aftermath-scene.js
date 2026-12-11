const ABSENCE_ROWS=dialogue(`
吴迪：梨今天怎么没来上课？
顾晏：她说身体不太舒服，让她好好休息吧。
宋璐：哎对，就是这样子！
吴迪：哦哦这样啊。
江梨：哈哈没事 就是低烧 退烧贴战士而已 大家别管我
吴迪：药罐子实锤了哈哈 开玩笑 病号最大
江梨：其实第三块的数据我改到第四版了，并没有大家想的那么简单……
吴迪：急了急了哈哈 不急不急
顾晏：看吧，梨最在意的就是大家的看法。梨，好好休息，别多想，没人觉得你不好 🙂
黎朝：她说过自己在意这个？
顾晏：我跟她认识这么久，还能不了解她吗。梨，别管我们了，好好休息 🙂
江梨：哈哈好。谢谢大家。
吴迪：话说谁给梨买的药啊 这么勤
宋璐：顾晏让买的，我顺路帮带过去滴~
顾晏：顺手的事。她一个人住，没人照应不行 🙂
`)
const GUYANAFTER_ROWS=dialogue(`
顾晏：今天梨的事你别放在心上。
顾晏：她这个人就是想太多。松弛点，对她好 🙂 多担待。
`)
const WITHDRAW_ROWS=[['江梨','你觉得顾晏这个人怎么样？'],[null,'“江梨”撤回了一条消息'],
['沈以','[表情包]'],
['江梨','没事，发错了哈哈。早点睡吧。']];
const MORNING_ROWS=dialogue(`
吴迪：@generated_images/exec-08d09365-6580-4fc2-953b-32c4e698fde9.webp
吴迪：像不像某新同学 xswl 偷感好重
江梨：昨晚睡迷糊了，手机乱点哈哈。
吴迪：哈哈哈你这属于梦游上网
江梨：那咋了
`)
const LI_ROWS=dialogue(`
沈以：你觉得顾晏是什么样的人呀
黎朝：……你去过贴吧吗。
黎朝：串子。先做兄弟，再递话。刀让别人递，锅让别人背。
黎朝：他每次都是最后一个说话的。你去数。
`)
let liAsked=false, guyanAfterOpened=false, afterFinish=false
const sticker=new Image()
sticker.src='sticker-shen.webp'

function askLi(){
  const ask=button(LI_ROWS[0][1],async()=>{
    liAsked=true
    actions.hidden=true
    say('li',...LI_ROWS[0])
    await wait(900)
    await play('li',LI_ROWS.slice(1))
  })
  ask.id='ask-li'
  actions.replaceChildren(ask)
  actions.hidden=false
  $('phone-input').hidden=true
}
async function beginAbsence(){
  await transition('at-aftermath','星期二 · 9月17日','11:35',group,'吴迪：梨今天怎么没来上课？','周二 11:35')
  await play(group,ABSENCE_ROWS.slice(0,4))
  stamp(group,'12:10')
  await play(group,ABSENCE_ROWS.slice(4))
  threads.li.row.hidden=false
  nextScene(beginAfterGuYan)
}
async function beginAfterGuYan(){
  await transition('at-aftermath-dorm','星期二 · 9月17日','18:40','guyan',GUYANAFTER_ROWS[0][1])
  guyanAfterOpened=true
  threads.guyan.row.hidden=false
  await play('guyan',GUYANAFTER_ROWS)
  nextScene(undercover?plusLeak:beginWithdrawal,undercover?'查看小群消息':'进入深夜')
}
async function plusLeak(){
  await transition('at-aftermath-dorm rainy','星期二 · 9月17日','23:30','plus','宋璐：刚才是不是露出来了？！')
  await play('plus',[
    ['顾晏','她估计又是抗压能力不行……'],['宋璐','刚才是不是露出来了？！'],['顾晏','没事，他们看不懂。'],
    ['顾晏','@吴迪 发下那张猫图。玩笑口气，别过头。'],['吴迪','收到 xswl']
  ])
  if(foodStats.警觉值>=5)await play('plus',[['顾晏','@宋璐 沈以最近拍照有点勤。课上多看着他点。'],['宋璐','接！']])
  nextScene(beginWithdrawal,'进入深夜')
}
async function beginWithdrawal(){
  await transition('at-aftermath-dorm','星期三 · 9月18日','01:15','dm',WITHDRAW_ROWS[0][1])
  intro.classList.add('rainy')
  threads.dm.row.hidden=false
  await wait(1000)
  say('dm',...WITHDRAW_ROWS[0])
  await wait(2000)
  say('dm',...WITHDRAW_ROWS[1])
  const ask='怎么撤回了？'
  const choice=await choices('dm','withdraw','withdraw',{ask,emoji:'发个表情包'},'silent')
  if(choice==='ask'){
    say('dm',me,ask)
    if(foodStats.信任值>=1){
      const lines=[
        ['江梨','上周我想说第三块其实很难，话打到一半就删了。……你们会说我急了。急了就输了，我输不起第二次。'],
        ['江梨','我以为的“不对劲”，算不算数？']
      ]
      if(undercover){
        foodStats.信任值--
        lines.push(['江梨','宋璐说，你也在那个群里。……没关系，我懂的。你现在是我唯一还能说话的人。'])
      }
      await play('dm',[...lines,['江梨','求你别管。你越帮我，我越难做。']])
    }
    else{
      await wait(1400)
      say('dm',...WITHDRAW_ROWS[3])
    }
  }else{
    if(choice==='emoji')say('dm',me,sticker.naturalWidth?'@sticker-shen.webp':'__STICKER__')
    await wait(choice==='emoji'?1200:350)
  }
  nextScene(beginAfterMorning,'进入次日')
}
async function beginAfterMorning(){
  await transition('at-aftermath-dorm','星期三 · 9月18日','08:20',group,'吴迪：[一只偷看的猫]','周三 08:20')
  await play(group,MORNING_ROWS)
  afterFinish=true
  nextScene(showInvestigationIntro,'开始自由搜证')
}
