const introBeats=[['宿管','沈以，欢迎来到我们专业。我刚刚把你的微信推给你们宿舍长了，她等会儿拉你进你们宿舍群。','manager'],['沈以','谢谢宿管老师。','student']];
const chatBeats=[
['吴迪','新人进来了！！沈以，快爆照！','19:02'],
['沈以','刚转专业过来，大家多关照。'],
['顾晏','欢迎欢迎，这群人都挺好说话的。'],
['宋璐','对的对的 😊'],
['黎朝','……'],
['江梨','哈哈欢迎！','19:15'],
['吴迪','就回一句“多关照”？不行，重来！'],
['吴迪','快爆照！不爆就发语音清唱哈哈哈哈'],
['吴迪','@stickers/005.gif'],
['吴迪','@stickers/018.png'],
['吴迪','@stickers/267.webp'],
['吴迪','再不爆照，我就把奶龙刷成群头像 xswl'],
['吴迪','xswl 我先说好，我墙裂要求'],
['宋璐','真的假的？！刚来就这样呀'],
['宋璐','对的对的，发一张嘛 😊'],
['顾晏','吴迪，别吓新人。'],
['顾晏','沈以随意就好，不习惯发照，发个表情代替也可以 🙂'],
['黎朝','。']
];
const OPENING_BRANCH={
dive:[['沈以','刚转来的，先潜水分'],['吴迪','潜水分是吧，孤狼啊哈哈哈'],['顾晏','慢热挺好，群里都挺好相处的'],['江梨','哈哈别怕吴迪他就那样！欢迎新人呀']],
silent:[['吴迪','已读不回？新来的有点高冷啊哈哈'],['顾晏','别吓新人哈，转专业第一周课都听不完，让他缓缓'],['黎朝','乐'],['江梨','哈哈别怕吴迪他就那样！欢迎新人呀']],
photo:[['沈以','__SHENYI_PHOTO__'],['吴迪','可以啊新兄弟！xswl 这滤镜给我也整一个'],['顾晏','欢迎 🙂']]};
const foodLines=dialogue(`
吴迪：家人们谁懂啊，今天食堂阿姨手不抖了，三大勺肉！绝绝子
吴迪：@wudi-meal.webp
黎朝：这梗几年了
吴迪：？绝绝子怎么了，血洗我贴吧是吧
宋璐：真的假的？！阿姨居然给肉了
顾晏：阿姨看你瘦，偷偷给你加的量吧。下次带我去，我也装瘦 🙂
吴迪：晏神又开始了？真的假的
江梨：哈哈哈吴迪你运气用完了，明天阿姨会把肉抖回去的
吴迪：？梨你咒我？
吴迪：@stickers/112.png
江梨：哈哈哈那咋了
吴迪：xswl 行行行，你赢了
吴迪：刚刷到灭霸他爸居然叫灭建国，那黎朝你爸是不是叫黎建国
黎朝：你扎啤吧
江梨：哈哈哈不行 黎建国听着也太真了
江梨：@stickers/030.gif
吴迪：梨你今天吃的什么呀
江梨：@jiangli-meal.webp
吴迪：梨你今天又吃土豆丝配蛋汤啊？全宿舍楼最能将就的人就是你！
江梨：哈哈哈是的，省钱嘛，那咋了
顾晏：她每顿都这样。我说了她很多次，对自己好一点，她非不听 🙂
江梨：没有啦，我自己喜欢吃。
顾晏：好好，自己喜欢就行 🙂
宋璐：对的对的 🙂
黎朝：。
`)
const FOOD_APPEND=[['沈以','哈哈土豆丝确实好吃'],['吴迪','你也爱吃土豆丝呀，和梨口味有点像哈哈']];
const welcomeDM='哈哈潜水分是潜不久的，这个群没人憋得住'
const foodReplies={
  join:[FOOD_APPEND[0][1],FOOD_APPEND.slice(1),'dm','哈哈你也爱吃土豆丝？明天拼桌'],
  deflect:['可能是肠胃不舒服才吃清淡的吧',[['顾晏','应该不是吧，她就是节俭习惯了']],'song','哈哈刚来就这么关注梨呀？转专业认识新朋友很积极嘛 🙂'],
  receipt:['梨，照片边上是校医室的胃药小票吗',[
    ['吴迪','梨你胃药都囤上了？药罐子哈哈'],['顾晏','别乱说，她就是肠胃弱。梨，以后少吃凉的啊'],['江梨','哈哈没事啦']
  ],'dm','真没什么事。明天要不要一起吃饭？']
}
let foodChoiceKind

function opening(index=0){
  if(index===introBeats.length)return openingChat()
  const [name,text,who]=introBeats[index]
  $('intro-speaker').textContent=name
  $('intro-text').textContent=text
  for(const el of intro.querySelectorAll('.intro-person'))el.style.opacity=el.classList.contains(who)?1:0
  continueWith(()=>opening(index+1))
}
async function openingChat(){
  phoneView()
  await wait(1250)
  lockPhone(false)
  await wait(240)
  await play(group,chatBeats,(text,i)=>i===4?1000:Math.max(900,Math.min(1900,Array.from(text).length*52)))
  const card=$('action-card')
  card.classList.add('show')
  const key=await choose(group,card,'choice','silent','action-clock')
  card.classList.remove('show')
  const rows=OPENING_BRANCH[key]
  if(key!=='silent')foodStats.接梗值++
  await play(group,rows.slice(0,3),()=>850)
  canBack=true
  if(key==='silent'){
    setTime('19:16')
    say(group,...rows[3])
    await wait(900)
  }else if(key==='dive'){
    foodStats.信任值++
    await notify('dm',welcomeDM,'19:16',2300)
    say('dm','江梨',welcomeDM)
    await reply('dm','谢谢')
  }
  nextScene(startFoodScene,'继续下一场景')
}

async function startFoodScene(){
  await transition('at-food',null,'19:30',group,'吴迪：家人们谁懂啊，今天食堂阿姨手不抖了',null,[550,2300,4200])
  await play(group,foodLines)
  foodChoiceKind=await choose(group,foodActions,'food','mark','food-clock')
  if(foodChoiceKind==='mark'){
    const bubble=threads.group.rows.map(row=>row.querySelector('.chat-bubble'))
      .find(el=>el?.textContent.startsWith('她每顿都这样。'))
    bubble.classList.add('marked-message')
    bubble.title='已标记'
  }else{
    const [text,rows,id,dm]=foodReplies[foodChoiceKind]
    if(foodChoiceKind==='join'){foodStats.接梗值++;foodStats.信任值++}
    else if(foodChoiceKind==='deflect')counter()
    else foodStats.警觉值++
    await wait(1100)
    say(group,me,text)
    await wait(foodChoiceKind==='receipt'?3900:1100)
    await play(group,rows)
    await wait(1500)
    await notify(id,dm,id==='song'?'22:30':null)
    say(id,names[id],dm)
    await reply(id,id==='song'?'没有啦，就是关心一下同学':'好啊~')
  }
  nextScene(startAssignmentScene,'继续下一段')
}
