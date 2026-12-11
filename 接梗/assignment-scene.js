const assignmentLines=dialogue(`
吴迪：来了来了 一周一度分活大会 xswl
顾晏：@所有人 下周课程展示，我分了一下工。其他块都不动，就第三块重新平衡了一下——梨，你负责第三块吧，内容最简单，不费事。
顾晏：那块是新手友好型的，梨做起来没压力 🙂
江梨：好呀，没问题。
吴迪：哈哈梨捡了个大漏，两页PPT就能搞定吧！
吴迪：还没开工就赢麻了，直接赢在起跑线哈哈
吴迪：@stickers/033.png
江梨：哈哈就会水这个，那咋了
吴迪：那咋了 行，梨最大 xswl
宋璐：真的假的？！梨这是白捡的呀
宋璐：对的对的，新手友好型，白捡的谁不想要 😊
吴迪：宋璐你复制粘贴呢哈哈
宋璐：@stickers/106.gif
江梨：嗯嗯，那我加油！
吴迪：好卷！向梨学习 🫡
`)
const assignmentFollowup=dialogue(`
黎朝：……第三块的数据模型其实最难搭。
吴迪：？大神视角是吧 🐶
吴迪：而且我问过豆包了，第三块就是最简单的，信 AI 还是信你 xswl
宋璐：对的对的，豆包说的总不会错 😊
黎朝：……你连豆包的话都只捡想听的听。
黎朝：@stickers/257.png
顾晏：黎朝说的是完整版哈哈。梨你按自己节奏来，不用给自己太大压力。
宋璐：对的对的，梨你别有压力 😊
江梨：嗯，谢谢，我尽力。
`)
const assignmentReplies={good:['挺好的呀',['那就好。我看她刚才回“我尽力”，还以为我说过头了……看来是我想多了哈哈。']],probe:['你好像很在意她？',['啊？我就是怕刚才嘴快说错话，你别乱想啊。','第三块要真难，我明天问问她需不需要帮忙。']],unsure:['还行，刚来不熟',['也是，你才来几天。','算了，猜来猜去的，我明天直接问她。']]};
const wudiIntro=['诶，黎朝刚说第三块最难搭？','我前面说两页 PPT 就能搞定，是不是说早了……你看得懂那块吗？']
const wudiRows=lines=>lines.map(text=>['吴迪',text])

async function startAssignmentScene(){
  await transition('at-food at-dorm','星期日 · 9月8日','20:00',group,
    '吴迪：来了来了 一周一度分活大会 xswl','周日 20:00',[500,2300,4300])
  await play(group,assignmentLines)
  await wait(1900)
  stamp(group,'20:30')
  setTime('20:30')
  await play(group,assignmentFollowup)
  await wait(1800)
  await notify('wudi',wudiIntro[0],'22:40')
  say('wudi','吴迪',wudiIntro[0])
  await wait(1400)
  say('wudi','吴迪',wudiIntro[1])
  await reply('wudi','我刚转来这个专业，还没摸清课程内容。第三块我也看不太懂','assignment-first')
  await wait(950)
  await play('wudi',wudiRows(['哦……好吧，刚刚梨回那个“我尽力”，感觉不太像她平时说话。','她应该是真没事吧，话说你觉得她怎么样']))
  const labels=Object.fromEntries(entries(assignmentReplies).map(([key,[text]])=>[key,text]))
  const answer=await choices('wudi','answer','assignment',labels,'unsure')
  if(answer==='good')foodStats.接梗值++
  if(answer==='probe')counter()
  const [text,lines]=assignmentReplies[answer]
  say('wudi',me,text)
  await wait(850)
  await play('wudi',wudiRows(lines))
  await wait(1800)
  startNightStage()
}
