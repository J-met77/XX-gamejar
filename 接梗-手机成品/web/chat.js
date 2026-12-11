const $=id=>document.getElementById(id), find=s=>document.querySelector(s)
const intro=$('intro'), log=$('chat-log'), lock=$('phone-lock'), toast=$('wechat-toast')
const speedChip=$('speed-chip'), actions=find('.assignment-actions'), foodActions=find('.food-actions')
const phone=$('phone'), hint=$('phone-continue'), back=$('chat-back')
const foodStats={接梗值:0,反串值:0,信任值:0,警觉值:0}
let counterPlays=0, playSpeed=1, drag=null
const foodSpeakers={吴迪:['迪','#6e9c78'],黎朝:['黎','#75878c'],宋璐:['璐','#c28e9c'],顾晏:['晏','#b08b6e'],江梨:['梨','#9c8aaf'],沈以:['以','#7691ad']};

const names={group:'日常速通群',dm:'江梨',song:'宋璐',wudi:'吴迪',guyan:'顾晏',li:'黎朝',plus:'速通plus'}
const groupChat=id=>id===group||id==='plus'
const threads={}, group='group', me='沈以'
const entries=Object.entries
const wait=ms=>new Promise(done=>setTimeout(done,Math.max(16,Math.round(ms/playSpeed))))
const setTime=time=>$('phone-status-time').textContent=time
const scrollEnd=()=>log.scrollTop=log.scrollHeight
const photo=text=>/^@\S+\.(png|jpe?g|webp|gif)$/i.test(text)
const stickerLabels={
  '005.gif':'奶龙挥手','018.png':'眼镜奶龙比耶','267.webp':'黑衣奶龙抱臂',
  '030.gif':'拍桌大笑','257.png':'淡定的奶龙','035.png':'小朋友比耶',
  '112.png':'奶龙切换战斗模式','033.png':'西装男士欢快庆祝',
  '106.gif':'奶龙若无其事地摸鼻子','017.png':'小黑猫端碗求奶茶'
}
const stickerText=text=>text.startsWith('@stickers/')||text==='@sticker-shen.webp'||text==='__STICKER__'
let current=group, pending, skip, advance, promptBox, promptThread, canBack=false

function element(tag,cls='',text=''){
  const el=document.createElement(tag)
  el.className=cls
  el.textContent=text
  return el
}
function button(text,onclick,cls=''){
  return Object.assign(element('button',cls,text),{type:'button',onclick})
}
for(const [id,name] of entries(names)){
  let row=$('contact-'+(id==='dm'?'jiangli':id))
  if(!row){
    const [letter,color]=id==='plus'?['＋','#455951']:foodSpeakers[name]
    row=button('',null,'contact-row')
    row.id='contact-'+(id==='li'?'lichao':id)
    row.hidden=true
    row.innerHTML=`<span class="contact-avatar" style="background:${color}">${letter}</span>
      <span class="contact-info"><b>${name}</b><small>点击查看聊天</small></span>`
    if(id!=='li')row.insertAdjacentHTML('beforeend',`<span class="contact-unread" id="${id}-unread" hidden></span>`)
    $('contacts-list').append(row)
  }
  row.onclick=()=>openThread(id)
  threads[id]={row,preview:row.querySelector('small'),badge:row.querySelector('.contact-unread'),unread:0,rows:[]}
  unread(id,0)
}
function unread(id,count=threads[id].unread+1){
  const t=threads[id]
  t.unread=count
  if(t.badge){
    t.badge.hidden=!count
    t.badge.textContent=count>9?'9+':count
  }
}
// 剧情每行一条消息，只在第一个全角冒号处分隔，保留正文中的标点。
function dialogue(text){
  return text.trim().split(/\r?\n/).map(line=>{
    const i=line.indexOf('：')
    return [line.slice(0,i),line.slice(i+1)]
  })
}
function chatRow([name,text]){
  if(!name)return element('div','withdrawn-line',text)
  const [letter,color]=foodSpeakers[name], self=name===me
  const row=element('div','chat-row'+(self?' self':'')), avatar=element('div','chat-avatar',letter)
  const content=element('div','chat-content'),bubble=element('div','chat-bubble')
  avatar.style.background=color
  if(!self)content.append(element('div','chat-name',name))
  if(photo(text)||text==='__SHENYI_PHOTO__'){
    const selfie=text==='__SHENYI_PHOTO__', sticker=stickerText(text)
    const img=element('img',selfie?'chat-photo':'meal-photo'+(sticker?' sticker-img':''))
    if(selfie)bubble.classList.add('image-bubble')
    if(sticker)bubble.classList.add('sticker')
    img.alt=selfie?'沈以的照片':sticker?stickerLabels[text.split('/').pop()]||'表情包':name+'的餐盘'
    img.onload=()=>{if(log.contains(img))scrollEnd()}
    img.src=selfie?'沈以.webp':text.slice(1)
    bubble.append(img)
  }else if(text==='__STICKER__'){
    bubble.classList.add('sticker')
    bubble.append(element('span','sticker-emoji','🐶'))
  }else bubble.textContent=text
  content.append(bubble)
  row.append(avatar,content)
  return row
}
// 每个会话独立保存记录。前台、后台和选章预置共用同一个气泡模板。
function append(id,row){
  threads[id].rows.push(row)
  if(current===id){log.append(row);scrollEnd()}
}
function stamp(id,time){append(id,element('div','chat-time',time))}
function say(id,name,text){
  append(id,chatRow([name,text]))
  if(!name)return
  const preview=stickerText(text)?'[表情包]':photo(text)||text==='__SHENYI_PHOTO__'?'[图片]':text
  threads[id].preview.textContent=(groupChat(id)?name+'：':'')+preview
  if(current!==id)unread(id)
}
function setTitle(typing=false){
  $('chat-title').textContent=!current?'联系人':current===group?'日常速通群（6）':names[current]+(typing&&!groupChat(current)?' 正在输入…':'')
}
function refreshPrompt(){
  const active=promptBox&&current===promptThread
  if(promptBox)promptBox.hidden=!active
  $('phone-input').hidden=!current||!!active&&promptBox!==actions
}
function openThread(id){
  current=id
  if(!promptBox)actions.hidden=true
  back.style.visibility=id?'visible':'hidden'
  $('contacts-list').hidden=!!id
  log.hidden=!id
  $('back-unread').hidden=toast.hidden=true
  setTitle()
  refreshPrompt()
  if(!id)return
  unread(id,0)
  log.replaceChildren(...threads[id].rows)
  scrollEnd()
  if(pending?.id===id){pending.resolve();pending=null}
  if(id==='li'&&!liAsked&&!promptBox)askLi()
}
back.onclick=()=>{if(canBack)openThread(null)}
function notify(id,text,time,ms=3500){
  const t=threads[id]
  if(time)setTime(time)
  t.row.hidden=false
  t.preview.textContent=toast.querySelector('small').textContent=text
  toast.querySelector('b').textContent=names[id]
  unread(id)
  $('back-unread').hidden=toast.hidden=false
  wait(ms).then(()=>{if(pending?.id===id)toast.hidden=true})
  return new Promise(resolve=>pending={id,resolve})
}
speedChip.onclick=()=>{
  playSpeed=playSpeed===4?1:playSpeed*2
  speedChip.textContent='▶ '+playSpeed+'x'
}
document.addEventListener('click',e=>{
  if(!e.target.closest('button,input,.meal-photo')&&!$('meal-view').open)skip?.()
})
log.onclick=e=>{
  if(!e.target.matches('.meal-photo:not(.sticker-img)'))return
  $('meal-enlarged').src=e.target.src
  $('meal-view').showModal()
}
$('meal-close').onclick=()=>$('meal-view').close()

// 仅对剧情延时加速。选项及指认共用真实秒钟。
function countdown(seconds,render,done){
  render(seconds)
  const timer=setInterval(()=>{
    render(--seconds)
    if(!seconds){clearInterval(timer);done()}
  },1000)
  return timer
}
async function play(id,rows,pace){
  for(const [index,[name,text,time]] of rows.entries()){
    if(time){stamp(id,time);setTime(time)}
    say(id,name,text)
    if(current===id&&rows[index+1]&&rows[index+1][0]!==me)setTitle(true)
    const ms=pace?pace(text,index):stickerText(text)?1500:photo(text)?3000:Math.max(1500,Math.min(3600,text.length*85))
    await new Promise(resolve=>{
      const timer=setTimeout(resolve,Math.round(ms/playSpeed))
      skip=()=>{clearTimeout(timer);resolve()}
    })
    skip=null
    while(!pace&&current===id&&($('meal-view').open||log.scrollHeight-log.clientHeight-log.scrollTop>100))await wait(400)
    setTitle()
  }
}
function choose(id,box,attr,fallback,clock){
  promptBox=box
  promptThread=id
  refreshPrompt()
  if(current===id)scrollEnd()
  return new Promise(resolve=>{
    function finish(value){
      clearInterval(timer)
      box.onclick=null
      box.hidden=true
      promptBox=null
      refreshPrompt()
      resolve(value)
    }
    const timer=clock&&countdown(10,n=>$(clock).textContent=n+' 秒',()=>finish(fallback))
    box.onclick=e=>{
      const b=e.target.closest('button')
      if(b)finish(b.getAttribute('data-'+attr))
    }
  })
}
function choices(id,attr,clock,labels,fallback){
  actions.innerHTML=`<span class="countdown" id="${clock}-clock"></span>`
  for(const [value,label] of entries(labels)){
    const b=button(label)
    b.setAttribute('data-'+attr,value)
    actions.append(b)
  }
  return choose(id,actions,attr,fallback,clock+'-clock')
}
async function reply(id,label,buttonId='reply-thanks'){
  const quick=buttonId==='reply-thanks'
  if(quick)$(buttonId).textContent=label
  else actions.replaceChildren(Object.assign(button(label),{id:buttonId}))
  await choose(id,quick?$('quick-reply'):actions)
  say(id,me,label)
}
function continueWith(fn){
  advance=()=>{advance=null;fn()}
}
function nextScene(fn,label='继续剧情'){
  hint.textContent=label+' ›'
  hint.classList.add('show')
  continueWith(()=>{hint.classList.remove('show');fn()})
}
function advanceStory(e){
  if(advance&&!e.target.closest('#intro-phone'))advance()
}
intro.onclick=advanceStory
document.addEventListener('keydown',e=>{
  if(intro.classList.contains('show')&&!find('dialog[open]')&&!e.target.closest?.('button,input')&&['Enter',' '].includes(e.key)){
    e.preventDefault()
    advanceStory(e)
  }
})
function phoneView(){
  intro.classList.add('show')
  $('intro-dialogue').style.display='none'
  for(const el of intro.querySelectorAll('.intro-person'))el.style.opacity='0'
  $('intro-phone').classList.add('show')
}
function lockPhone(locked){
  lock.hidden=!locked
  $('phone-chat').hidden=locked
}
async function transition(scene,date,time,id,preview,stampText,delays=[600,2100,3200]){
  const [change,raise,unlock]=delays
  const raised=wait(raise),unlocked=wait(unlock)
  canBack=false
  actions.hidden=true
  $('intro-phone').classList.add('lowered')
  if(change)await wait(change)
  intro.className='intro show '+scene
  if(date)lock.querySelector('.lock-date').textContent=date
  lock.querySelector('.lock-time').textContent=time
  lock.querySelector('strong').textContent=names[id]+'收到一条新消息'
  lock.querySelector('p').textContent=preview
  lock.querySelector('small').textContent='微信　现在'
  setTime(time)
  lockPhone(true)
  await raised
  $('intro-phone').classList.remove('lowered')
  await unlocked
  lockPhone(false)
  canBack=true
  openThread(id)
  stamp(id,stampText||time)
}
function counter(alert=true){
  foodStats.反串值++
  counterPlays++
  if(alert)foodStats.警觉值++
}

// 保留本地模拟手机的输入、拖动与放大操作。
function message(name,text){
  const row=element('div','msg'+(name===me?' self':''))
  row.append(element('small','',name),element('p','',text))
  $('messages').append(row)
  $('messages').scrollTop=$('messages').scrollHeight
}
function closePhone(){phone.classList.remove('open');$('launch').hidden=false}
$('close').onclick=closePhone
$('expand').onclick=()=>phone.classList.toggle('full')

$('compose').onsubmit=e=>{
  e.preventDefault()
  const draft=$('draft')
  if(draft.value.trim()){
    message(me,draft.value.trim())
    draft.value=''
  }
}
const handle=$('handle')
handle.onpointerdown=e=>{
  if(e.target.closest('button')||phone.classList.contains('full'))return
  const r=phone.getBoundingClientRect()
  drag={x:e.clientX-r.left,y:e.clientY-r.top}
  handle.setPointerCapture(e.pointerId)
}
handle.onpointermove=e=>{
  if(!drag)return
  phone.style.left=Math.max(0,Math.min(innerWidth-phone.offsetWidth,e.clientX-drag.x))+'px'
  phone.style.top=Math.max(0,Math.min(innerHeight-phone.offsetHeight,e.clientY-drag.y))+'px'
  phone.style.right=phone.style.bottom='auto'
}
handle.onpointerup=handle.onpointercancel=()=>drag=null
addEventListener('resize',()=>phone.style.inset='')
addEventListener('keydown',e=>{if(e.key==='Escape')closePhone()})

// 可选背景载入失败时，保留样式表中的原始场景。
for(const [selector,file] of entries({
  '.intro.at-dorm .assignment-bg':'hallway-bulletin.webp',
  '.intro.at-aftermath-dorm.rainy':'dorm-corridor-rain.webp',
  '.scene.library':'library-corner.webp'
})){
  const image=new Image()
  image.onload=()=>{
    const background=selector==='.scene.library'
      ?`--library-art:url("${file}");background-image:var(--library-art)`
      :`background-image:url("${file}")`
    document.head.append(element('style','',`${selector}{${background}}`))
  }
  image.src=file
}
