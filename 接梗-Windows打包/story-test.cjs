const {chromium}=require('playwright')
const path=require('path'), fs=require('fs'), assert=require('node:assert/strict')
const root=path.join(__dirname,'..'), out=path.join(root,'试玩截图','单人版v1.2')
const url=require('url').pathToFileURL(path.join(root,'接梗','explore.html')).href
const errors=[]
const shots=[
  [0,'再不爆照，我就把奶龙刷成群头像','01-吴迪-奶龙三连','序幕　吴迪催爆照','005.gif  /  018.png  /  267.webp'],
  [1,'030.gif','02-江梨-黎建国','一幕　江梨笑场'],
  [2,'257.png','03-黎朝-豆包','二幕　黎朝回敬吴迪'],
  [5,'035.png','04-宋璐-庆功局','三幕　宋璐接香槟'],
  [1,'112.png','05-吴迪-切换战斗模式','一幕　吴迪切换战斗模式'],
  [2,'033.png','06-吴迪-赢在起跑线','二幕　吴迪提前庆祝'],
  [2,'106.gif','07-宋璐-复制粘贴','二幕　宋璐装没听见'],
  [4,'017.png','08-吴迪-奶茶加一','三幕　吴迪端碗求奶茶']
]
// 用可控的计时器停在目标消息，所有对白与 UI 均由游戏自身渲染。
function clock(){
  let time=0,id=0
  const timers=new Map()
  window.setTimeout=(fn,delay)=>{timers.set(++id,{fn,at:time+delay});return id}
  window.setInterval=(fn,ms)=>{timers.set(++id,{fn,at:time+ms,ms});return id}
  window.clearInterval=window.clearTimeout=i=>timers.delete(i)
  window.el=s=>document.querySelector(s)
  window.hit=s=>{const item=el(s);if(!item||!item.getClientRects().length)throw Error('Not visible: '+s);item.click()}
  window.next=async test=>{
    for(let i=0;i<500;i++){
      for(let n=0;n<15;n++)await Promise.resolve()
      if(typeof test==='string'?el(test)?.getClientRects().length:test())return
      const [id,t]=[...timers].sort((a,b)=>a[1].at-b[1].at)[0]||[]
      if(!t)throw Error('No timer for '+test+' '+el('#chat-log').innerText.slice(-100))
      time=t.at
      if(t.ms)t.at+=t.ms
      else timers.delete(id)
      t.fn()
    }
    throw Error('Timeout: '+test)
  }
  window.scene=async()=>{await next('#phone-continue');hit('#intro')}
  window.pick=async (key,option)=>{const selector='[data-'+key+'="'+option+'"]';await next(selector);hit(selector)}
}
async function load(p,i){
  await p.goto(url)
  await p.evaluate(i=>{
    hit('#chapter-open')
    hit('#chapter-list button:nth-child('+(i+1)+')')
    if(i===0){hit('#intro');hit('#intro')}
  },i)
}
async function capture(p,name){
  await p.evaluate(async()=>{
    await document.fonts.ready
    await Promise.all([...document.querySelectorAll('#chat-log img')].map(img=>img.decode()))
  })
  await p.waitForTimeout(800)
  const rect=await p.locator('#intro-phone').boundingBox()
  await p.screenshot({path:path.join(out,name+'.png'),clip:{x:rect.x-30,y:rect.y-25,width:rect.width+60,height:rect.height+50}})
}
async function gallery(browser,items,filename){
  const sheet=await browser.newPage({viewport:{width:1084,height:1900},deviceScaleFactor:1.25})
  const cards=items.map(([,marker,name,caption,files=marker])=>{
    const png=fs.readFileSync(path.join(out,name+'.png')).toString('base64')
    return '<article><div><b>'+caption+'</b><small>'+files+'</small></div><img src="data:image/png;base64,'+png+'"></article>'
  })
  await sheet.setContent(`<!doctype html><meta charset="utf-8"><style>
    *{box-sizing:border-box}body{margin:0;background:#142f2b;color:#f6f1df;font-family:"Microsoft YaHei",sans-serif}
    main{padding:32px 36px 36px}header,article div{display:flex;align-items:baseline;justify-content:space-between}
    header{font-size:32px;font-weight:700;border-bottom:1px solid #507066;padding-bottom:20px}
    header span{color:#d1dbcc;font-size:18px;font-weight:400}section{display:grid;grid-template-columns:1fr 1fr;gap:6px 28px}
    article div{margin:22px 0 13px}b{font-size:21px}small{font:15px Consolas;color:#eccd87}
    img{width:100%;display:block;border-radius:14px}</style>
    <main><header>接梗　<span>单人版 v1.2　·　群聊表情实机截图</span></header><section>${cards.join('')}</section></main>`)
  await sheet.locator('main').screenshot({path:path.join(out,filename)})
  await sheet.close()
}
async function main(){
  fs.mkdirSync(out,{recursive:true})
  const browser=await chromium.launch({channel:'chrome',headless:true})
  try{
    const p=await browser.newPage({viewport:{width:1366,height:1000},deviceScaleFactor:1.5})
    p.on('pageerror',e=>errors.push(e.message))
    await p.addInitScript(clock)
    for(const [i,marker,name] of shots){
      await load(p,i)
      if(i===4)await p.evaluate(()=>pick('friday','join'))
      await p.evaluate(async marker=>{
        await next(()=>el('#chat-log').textContent.includes(marker)||[...document.querySelectorAll('#chat-log img')].some(img=>img.src.endsWith(marker)))
      },marker)
      await capture(p,name)
      if(i===4){
        await p.evaluate(async()=>await next('#phone-continue'))
        assert.match(await p.locator('#chat-log').innerText(),/小伙子很上道[\s\S]*哈哈哈谢谢大家/)
      }
      console.log('PASS',name)
      if(i===1){
        await p.evaluate(async()=>{await pick('food','mark');await next('#phone-continue')})
        assert.match(await p.locator('.marked-message').innerText(),/^她每顿都这样/)
      }
    }
    await gallery(browser,shots.slice(0,4),'00-表情位置总览.png')
    await gallery(browser,shots.slice(4),'00-新增四张表情.png')
    for(const option of ['silent','deflect']){
      await load(p,4)
      await p.evaluate(async key=>{await pick('friday',key);await next('#phone-continue')},option)
      assert.equal(await p.locator('#chat-log img[src="stickers/017.png"]').count(),0)
      assert.match(await p.locator('#chat-log').innerText(),/哈哈哈谢谢大家/)
    }
    console.log('PASS tea sticker limited to Friday join')
    await load(p,9)
    await p.evaluate(async()=>{
      await next('#investigation-start')
      hit('#investigation-start'); hit('#launch')
    })
    const names=await p.locator('#phone-thread-view img[src^="stickers/"]').evaluateAll(imgs=>imgs.map(img=>img.getAttribute('src').split('/').pop()))
    assert.deepEqual(names.sort(),fs.readdirSync(path.join(root,'接梗','stickers')).filter(n=>/\.(gif|png|webp)$/i.test(n)).sort())
    assert.equal(await p.getByRole('button',{name:'速通plus',exact:true}).count(),0)
    await p.evaluate(()=>{
      hit('#phone-close');hit('[data-place="宿舍走廊"]');hit('#ev4');hit('#share');hit('#arch-open')
      el('#arch-input').value='复核'; hit('#arch-go')
    })
    assert.match(await p.locator('#arch-results').innerText(),/两条发言/)
    await p.evaluate(()=>{
      hit('#arch-close');hit('#link-board')
      const card=Array.from(document.querySelectorAll('.ev-chip')).find(e=>e.innerText.includes('泄露截图'))
      card.querySelector('.ev-info').click();hit('#inspect-leak')
    })
    assert.equal(await p.evaluate(()=>collectedEvidence.has('e12')),true)
    console.log('PASS seeded history, muted mark, review search, non-member evidence')
    for(const choice of ['accept','neutral','question','silent']){
      await load(p,5)
      const result=await p.evaluate(async choice=>{
        await scene()
        await next('[data-recruit]')
        const before={...foodStats}
        if(choice!=='silent')await pick('recruit',choice)
        if(choice==='accept'){
          await next('#plus-enter')
          const closed=new Promise(done=>el('#plus-invite').addEventListener('close',done,{once:true}))
          hit('#plus-enter')
          await closed
        }
        await scene()
        await scene()
        await scene()
        if(choice==='accept')await scene()
        await pick('withdraw','ask')
        await scene();await scene();await next('#investigation-start');hit('#investigation-start');hit('#launch')
        const plusButton=[...document.querySelectorAll('#phone-tabs button')].find(b=>b.textContent==='速通plus')
        plusButton?.click()
        return {
          joined:!!plusButton,card:collectedEvidence.has('e12'), history:el('#phone-thread-view').innerText,
          trust:foodStats.信任值-before.信任值,join:foodStats.接梗值-before.接梗值,
          counter:foodStats.反串值-before.反串值, alert:foodStats.警觉值-before.警觉值,
          dm:threads.dm.rows.map(r=>r.textContent).join('')
        }
      },choice)
      const joined=choice==='accept'
      assert.equal(result.joined,joined);assert.equal(result.card,joined)
      assert.equal(result.join,Number(joined));assert.equal(result.trust,joined?-2:0)
      assert.equal(result.counter,Number(choice==='question'));assert.equal(result.alert,choice==='question'?2:0)
      if(joined){assert.match(result.history,/要让她自己/);assert.match(result.history,/刚才是不是露出来了/);assert.match(result.dm,/你也在那个群里/)}
      console.log('PASS recruit → investigation',choice)
    }
    await load(p,0)
    const endings=await p.evaluate(async()=>{
      const dm=async name=>{
        await next('#wechat-toast')
        hit('#chat-back');hit('#contact-'+name)
      }
      await pick('choice','dive');await dm('jiangli');await next('#reply-thanks');hit('#reply-thanks')
      await scene();await pick('food','join');await dm('jiangli');await next('#reply-thanks');hit('#reply-thanks')
      await scene();await dm('wudi');await next('#assignment-first');hit('#assignment-first')
      await pick('answer','probe');await dm('jiangli');await dm('guyan')
      await pick('night-answer','ask');await scene();await pick('friday','deflect');await scene()
      await next('.cg-narration');for(let i=0;i<3;i++)hit('.cg-narration')
      await scene();await pick('recruit','neutral')
      await scene();await scene();await scene();await pick('withdraw','emoji')
      await scene();await scene();await next('#investigation-start');hit('#investigation-start')
      hit('[data-place="宿舍走廊"]');hit('#ev4');hit('#share');hit('#door')
      if(!chainReady())throw Error('Expected three clues after collecting the notice')
      hit('[data-place="图书馆"]');hit('#ev18');hit('#hand-shot');hit('#share')
      hit('#investigation-judge')
      const submit=who=>{
        hit('[data-accuse="'+who+'"]');hit('#judgement-submit')
        const result=gameHandoff.ending
        hit('#ending-back')
        return result
      }
      const results=[submit('guyan')]
      window.screenshotHanded=false
      for(const score of [0,8]){
        foodStats.反串值=score
        for(const who of ['jiang','guyan','wudi-song'])results.push(submit(who))
      }
      await next('.ending-screen')
      results.push(gameHandoff.ending)
      return results
    })
    assert.deepEqual(endings,['he','ne','de','we','ce','te','be','timeout'])
    console.log('PASS continuous opening → HE, ending matrix and timeout')
    assert.deepEqual(errors,[])
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
