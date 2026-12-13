'use strict';
if(!Object.hasOwn)Object.hasOwn=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
if(!Array.prototype.at)Object.defineProperty(Array.prototype,'at',{value:function(i){return this[i<0?this.length+i:i]}});
// 角色索引与设备座次分离。只有主机持有可写规则状态。
const R=['沈以','顾晏','江梨','吴迪','宋璐','黎朝'], acts=['接新人','一晚两通私聊','展示日','借刀与关门','喧嚣落定'];
const options=['① 江梨只是有点敏感','② 顾晏干的','③ 吴迪、宋璐干的','不认定'];
const phases=[];
for(let a=1;a<=4;a++)['读本','群聊','搜证','私聊','幕间'].forEach((label,i)=>phases.push([a,label,[5,a<3?15:20,5,a===1?5:10,5][i]*60]));
for(const [l,t] of [['考古',1200],['图书馆',600],['对峙',180],['游说',300],['投票',60],['反证',120],['拍板',600],['黎朝回应',120],['江梨确认',120],['判词',60],['复盘',0]]) phases.push([5,l,t]);
const env=['食堂的灯灭了一半,要打烊了。','雨下大了,窗玻璃上的水往下爬。','对面桌子有人笑得很响。','阿姨开始收托盘,金属碰撞声。','校园通知:明早降温。','置顶还挂着那条《三大勺》。','打印店的灯还亮着。','教学楼熄灯倒计时三十分钟。','外卖柜前有人站了很久。','雨停了,檐口的水还在滴。'];
const historyText={
'土豆丝':'去年 10 月 14 日，顾晏：“梨中午又吃土豆丝了，我说了她好多次🙂” 两天后，吴迪第一次接了这个梗。',
'超发挥':'去年 10 月，顾晏：“梨上次超发挥，这次能不能稳定点哈哈。”',
'敏感':'顾晏先说了这个词。一个月后，群里的人开始复读。又一个月，江梨问：“我是不是真的太敏感了哈哈。”',
'公道话':'四次，均在玩笑落地后 30 秒内。第三次是去年六月。“笑黎朝干嘛，他数据没错。”',
'复核':'两条都来自顾晏。去年十一月，复核争议最激烈时，群里唯一一句公开护她的话是他的“我作证”。',
'评优':'公示当天，顾晏只说了一句“恭喜大家”。',
'晏神':'去年三月，顾晏：“对啊，我装的。装了好多年了，累死了哈哈。”',
'串':'去年五月，吴迪：“咱群里不会真有串子吧。” 顾晏：“站中间的人算不算🙂” 这个词在这个群里只用来防外人和开玩笑。',
'让她自己':'三条记录，来自顾晏。“让她自己觉得……” “让她自己选……” “让她自己说……”',
'速通plus':'这个名字从没被公开提起过。（你在四幕宋璐朋友圈的角落里见过它。）',
'对的对的':'第一条定义落地后不到半分钟，宋璐发了“对的对的”。',
'留意':'宋璐：“我会留意的。”',
'宋璐':'一年的记录里，她每次转播都在定义落地的半分钟内。'};
for(let k of ['药罐子','结巴','将就','捡漏'])historyText[k]='“'+k+'”第一次出现在群里，发言人是吴迪。';
const places={1:[[1,'餐盘旁的小票'],[2,'扣在桌上的手机'],[0,'临时校园卡']],2:[[4,'公示栏'],[5,'长椅上的笔记本']],3:[[9,'江梨的柜筒'],[10,'讲台电脑'],[11,'后排垃圾桶']],4:[[13,'桌上的手机'],[15,'门口的外卖袋'],[16,'班群照片的角落'],[17,'门缝']],5:[[18,'转宿申请表'],[19,'笔记本夹层'],[20,'借阅单']]};
const uid=()=>Array.from(crypto.getRandomValues(new Uint32Array(4)),x=>x.toString(16).padStart(8,'0')).join('');
function game(quick=false,practice=false){
 const roles=[0,1,2,3,4,5];
 if(!practice)for(let i=5;i>0;i--){const j=crypto.getRandomValues(new Uint32Array(1))[0]%(i+1);[roles[i],roles[j]]=[roles[j],roles[i]]}
 let s={roles,quick,practice,idx:-1,rev:0,seen:[],chat:[],club:[],members:[1,3,4],log:[],voters:{},done:[],paused:false,flags:{},order:[],deck:[],people:R.map(()=>({bag:{},used:[],notes:[],checks:{},search:{},skills:[],mono:[]}))};
 say(s,'欢迎来到《接梗》线上测试局。六名玩家,五幕,一夜。你们即将加入的是大学【日常速通群】。规则只有一条,从你们各自的剧本里找。现在,读你们的本。读完后,用你们角色的方式向群里说第一句话。');
 say(s,'角色与玩家两清——尤其反派位:演得越像,越该夸。复盘火力一律冲角色,不冲人。');
 advance(s);return s;
}
function say(s,text,r=-1,small=false,kind=''){
 const msg={r,text,kind,id:uid(),a:s.a||1,t:Date.now()};
 (small?s.club:s.chat).push(msg);if(r>=0&&!small)s.spoke=Date.now();return msg;
}
function note(s,r,text){s.people[r].notes.push([s.a,text])}
function give(s,r,k,card){
 const p=s.people[r];if(p.bag[k])return;
 p.bag[k]=card||STORY.evidence[k];note(s,r,'获得《'+p.bag[k][0]+'》');s.log.push([s.a,R[r]+'获得《'+p.bag[k][0]+'》']);
}
function unlock(s,r){
 if(s.people[r].special)return;
 s.people[r].special=true;note(s,r,r===3?'觉醒卡已送达。':'🔒有东西解锁了');s.log.push([s.a,R[r]+'的条件卡解锁']);
}
function gray(s){if(s.a>=4&&s.flags.shared&&Object.keys(s.people[0].bag).length>=2&&!s.flags.gray){s.flags.gray=true;note(s,0,'会话可以撤回,搜索记录不会撒谎。锁屏和 U 盘记录已灰化。')}}
function timed(s,title,choices){
 s.flash={end:Date.now()+(s.quick?8000:60000),r:0,title,choices};
}
function agenda(s,r){
 const map={1:['群聊','群聊','群聊','群聊','群聊','搜证','私聊','幕间'],
  2:['搜证','读本','群聊','群聊','群聊','私聊','私聊','私聊','幕间','私聊'],
  3:['群聊','群聊','群聊','群聊','群聊','群聊','群聊','群聊','搜证','私聊','私聊'],
  4:['群聊','群聊','群聊','群聊','群聊','群聊','私聊','搜证','私聊','私聊','私聊'],
  5:['考古','图书馆','对峙','对峙','对峙','对峙','游说','投票','反证','黎朝回应','江梨确认','判词']};
 return STORY.events.filter(([id,t,label,actor])=>{
  const [a,i]=id.split('-').map(Number);
  if(a!==s.a||map[a][i-1]!==s.phase)return false;
  if(id==='3-6'&&!s.flags.photo||id==='4-10'&&!s.flags.night||id==='4-11'&&!s.flags.pursue)return false;
  return actor==='全员'||actor.split('→')[0].includes(R[r])||actor==='系统→'+R[r]||id==='2-9'&&r===0||['1-8','3-2','5-1','5-7','5-12'].includes(id);
 }).map(([id,t,label])=>[id,t,label]);
}
function finish(s){
 let f=s.flags,v=s.verdict??3,j=s.j||{},betray=!!(f.shot||f.confess||f.ledger);
 let cold=v===3&&!betray&&(!s.chat.some(x=>x.r===2)||(j.leave==='离开'&&!j.know&&!j.heard&&!f.farewell));
 s.result={v,know:j.know,heard:j.heard,leave:j.leave,betray,cold};
 let jiang= j.know&&j.heard&&j.leave==='离开'?'我们不再委曲求全,我们不再接梗。或许以后……在不远的未来……我们可以融入一个真正温暖的集体。':
 j.know&&j.heard&&j.leave==='留下'?'后来群还在,我还在。我说话的时候,再也没有人急着接了。那块“最简单”的,他们终于知道是第四版。':
 j.know&&!j.heard&&j.leave==='留下'?'你看完了那几张图。你问的那句话还空着。你决定留下。':
 !j.know&&j.heard?'你还不知道那些话是怎么传开的。你知道有人听见了。':
 j.leave==='离开'?'她在新宿舍睡得很好。桌上的药停了。再也没人知道她等过——连她自己都快不知道了。':j.leave==='留下'?'她成了全群最好的梗手。再也没人看见第四版——包括她自己。':'你没有按下去留的按钮。';
 const wu=f.confess?'破案了家人们……这些话,原来都是你先跟我们说的。':v===2?'枪的结局就是这样的:锅是你的,刀在阳光里。':s.people[3].special?'锅没落在你头上,热闹也没散。你还是那个接梗的——只是有时候,发梗之前会顿一下。那半秒的停顿,只有你自己听得见。':'你没交出一张图,也没被指认。至于那些玩笑——哪一句是你自己想出来的?';
 const song=f.shot?(f.admit?'截图发出去的那一刻,你比这一年任何一次“接!”都要用力。第 28 次,寄出去了。':'证据送到了,名字你藏住了。事情过去了,你也回不到“对的对的”了——以后每一次附和之前,你都会想起那本相册。'):'五个字,27 次编辑,0 次发送——这个数字定格了。它以后永远定格了。';
 const li=f.reply?'“算。”——那个字之后,群安静了很久。你数了一年。那一天你终于知道:说出来的事实,可以活得比半分钟长。':f.ledger?'你把账本放到了桌上。':'数字都还在。“数”的那个字,他没说。';
 const shen=v===3?(betray?'有人作了证。没有形成认定的那一票,你自己知道投给了什么。':'难道我早已是行凶的一人?或者受害的一员?这不可能。'):v===2?'谁能区分无心之失与蓄意而为?我抓的……真的是真正的串子吗?'+(betray?'有人把证据摆在了你面前,你还是判给了执行的人。':''):v===0?'我好像还记得当时在群里打闹的日子,但我好像已经不记得她说话的声音了。我好像被同化了……变成了接梗的一员……变成了一个……串子。':f.timeline&&j.know&&j.leave==='留下'?'你把时间线递给了她。她看完,说她要留下。':'你选择了顾晏。';
 const gu=!f.directed?'这一年好像什么都发生过,又好像什么都没发生——没人导演,也没人知道本来会有部电影。':v===1?'沈以选了你。判定已经公示,你的名字还在群里。':v===3?'你留在了群里。圈还在,只是圈边多了几个从此不说话的人。':'我们好像画了一个圈,把她拦在了圈外。我当然知道,他们把我当做提线木偶……不,是我把他们当做提线木偶。';
 s.deck=[[2,jiang],[3,wu],[4,song],[5,li],[0,shen],[1,gu]];
 if(cold)s.deck.unshift([-1,f.farewell||'']);
}
function advance(s){
 const f=s.flags,old=s.phase,now=Date.now();
 if(old==='复盘')return;
 if(old==='反证'&&!s.speech)s.log.push([5,'沈以未提交反证']);
 if(old==='拍板'&&s.verdict==null)s.log.push([5,'拍板超时 · 默认不认定']);
 if(old==='江梨确认'&&!s.j)s.log.push([5,'江梨未确认个人事实']);
 if(old==='投票'){s.votes=R.map((n,r)=>s.voters[r]||null);say(s,'票型公示\n'+s.votes.map((p,i)=>R[i]+' · '+(p?options[p.v]+(p.motion?' / '+p.motion:''):'未投')).join('\n'))}
 if(old==='拍板'&&s.verdict==null)s.verdict=3;
 if(old==='江梨确认')finish(s);
 if(old==='判词'&&s.order.length<s.deck.length){s.order.push(s.deck[s.order.length]);s.end=now+(s.quick?5000:60000);s.done=[];return}
 s.idx++;const [a,l,t]=phases[s.idx];s.a=a;s.phase=l;s.done=[];s.spoke=now;s.start=now;s.end=now+1000*(s.quick?Math.max(5,Math.round(t/15)):t);
 if(l==='读本'||l==='考古'){say(s,STORY.times[a-1]);f.pin=null;gray(s)}
 if(l==='搜证'||l==='图书馆')note(s,0,'场景已开放，去搜证页点选现场。');
 if(l==='群聊'&&a===1)timed(s,'入群仪式 · 怎么接爆照？',['先欠着','说饭量','沉默']);
 else s.flash=null;
 if(l==='幕间'||l==='江梨确认'){
  if(a===2)give(s,0,8);
  s.people[2].mono.push(STORY.cards['江梨'][a-1]);
  note(s,0,'镜子 · '+(f.last||'你没有留下新的选择。'));
  if(!f['gu'+a]&&!f['gu'+(a-1)]&&a>1){note(s,1,'本幕导演权已由系统接管。');say(s,'群公告更新了，本幕的学习资料已送达。');}
 }
 if(l==='私聊'&&a===2&&!f.split)say(s,'组长分工 · 江梨负责第三块，黎朝可接手复核。');
 if(l==='群聊'&&a===3)say(s,'展示日 · 投影亮了，演示文稿开始翻页。');
 if(l==='读本'&&a===2)note(s,5,'你拍下了分工表被红笔改动之前的样子。');
 if(l==='对峙')say(s,'第 21 天 · 21:30。最后一次群聊。');
 if(l==='拍板')note(s,0,'最后一面镜子 · '+(f.last||'你还没有留下选择。'));
 if(l==='黎朝回应')say(s,'喧嚣落定，深夜。两小时后。');
 if(l==='判词'){say(s,s.verdict===3?'本局未形成认定。':'本局认定 · '+options[s.verdict]);s.order.push(s.deck[0])}
}
function tick(s){
 if(s.paused||s.phase==='复盘')return false;
 const now=Date.now();let hit=false;
 if(s.flash&&!s.flash.choice&&now>=s.flash.end){s.flash.choice='沉默';note(s,0,'限时卡已结束 · 沉默');hit=true}
 if(s.flags.due&&now>=s.flags.due){s.flags.due=0;s.flags.answer='暂缓';unlock(s,4);hit=true}
 if(s.phase==='群聊'&&now-s.spoke>(s.a===3?120000:180000)){say(s,env[Math.floor(Math.random()*env.length)]);s.spoke=now;hit=true}
 if(now>=s.end||(s.phase==='对峙'&&now-s.spoke>120000)){advance(s);hit=true}
 return hit;
}
// 每个动作同时定义可见条件与主机执行入口。客户端只提交动作号。
function skills(s,r){
 const a=s.a,p=s.people[r],f=s.flags,l=s.phase,buttons={};
 const add=(key,label,fn,cond=true)=>{if(cond&&!p.used.includes(key))buttons[key]={label,fn}};
 const send=(to,k,text)=>{give(s,to,k,text);note(s,r,'材料已送入对方的发现池。')};
 const choice=(key,label,to,text)=>add(key,label,()=>{note(s,to,text);f[key]=true;note(s,r,'已递话。')});
 if(['判词','复盘'].includes(l))return {};
 if(l==='幕间')for(let t of ['已完成','留有遗憾','跳过本段'])add('check'+a+t,'自查 · '+t,()=>{p.checks[a]=t;note(s,r,'第 '+a+' 幕 · '+t)},!p.checks[a]);
 if(l==='对峙')add('lobby','申请开启游说',()=>advance(s));
 if(s.idx>=24){
  if(l==='黎朝回应'&&r===5)add('reply','向江梨回应「算。」',()=>{f.reply=true;note(s,2,'黎朝说：“算。”');advance(s)});
  return buttons;
 }
 if(r===1){
  if(a===1)add('meal','给吴迪递话 · 饭前',()=>{f.meal=true;note(s,3,'顾晏：一会儿吃饭别提评优的事。')});
  if(a===2){
   add('split','公布第三块分工',()=>{f.split=true;say(s,'梨，你负责第三块吧，内容最简单，不费事。',1)});
   add('watch','给宋璐递话 · 留意',()=>{give(s,4,'watch',['留意','顾晏：“最近多留意梨。”']);f.due=Date.now()+(s.quick?12000:120000);f.watch=true});
   add('observe','给沈以递话 · 多观察',()=>give(s,0,7));
  }
  if(a===3){
   add('invite','邀请沈以进入速通plus',()=>{f.invite=true;note(s,0,'顾晏发来了速通plus邀请，请在行动页决定。')});
   add('half','小群发出半句话',()=>{f.half=say(s,'这次稳着点，要让她自己……',1,true).id});
   add('recallHalf','撤回半句话',()=>withdraw(s,1,f.half),!!f.half&&!f.rec);
  }
  if(a===4){
   add('vocab','私发沈以 · 话术回访',()=>give(s,0,14));
   for(let to of [3,4])add('order'+to,to===3?'指令 · 吴迪发猫图':'指令 · 宋璐留意沈以',()=>{
     f['power'+a]=true;
     let text=to===3?'@吴迪 发下那张猫图。玩笑口气,别过头。':'@宋璐 沈以最近拍照有点勤,课上多看着他点。';
     say(s,text,1,true);give(s,to,'order',['小群指令',text]);if(to===3)unlock(s,3);else{f.due=Date.now()+(s.quick?12000:120000);f.answer=''}
   },!f['power'+a]);
  }
  const last=[...s.chat].reverse().find(m=>m.r===1&&!m.deleted);
  if(last)add('delete'+a,'暗中删除最近一条发言',()=>{last.deleted=true;f['power'+a]=true},!f['power'+a]);
  const k=places[a][0][0];
  add('destroy'+a,'销毁 · '+STORY.evidence[k][0],()=>{f['gone'+k]=true;f['power'+a]=true},!f['power'+a]&&!s.people[0].bag[k]);
 }
 if(r===0){
  if(a===1)add('silent','标记土豆丝回合',()=>give(s,0,3));
  if(f.invite&&!f.invited)for(const yes of [true,false])add('join'+yes,yes?'接受小群邀请':'婉拒小群邀请',()=>{
    f.invited=true;if(yes){s.members.push(0);if(f.rec)give(s,0,12)}f.last=yes?'你接下了小群邀请。':'你没有加入小群。';note(s,1,yes?'沈以接受了邀请。':'沈以婉拒了邀请。');
  });
  if(a===5)add('timeline','把时间线递给江梨',()=>{f.timeline=true;send(2,'timeline',['时间线',Object.values(p.bag).map(x=>x.join(' · ')).join('\n')])},Object.keys(p.bag).length>0);
  add('zoom','放大泄露截图的第二行',()=>give(s,0,12),!!p.bag[16]&&!!f.rec);
 }
 if(r===5){
  if([2,3].includes(a))add('photo','匿名投递红笔照片给江梨',()=>{f.photo=true;send(2,'photo',['匿名照片','原始分工表。红笔把“黎朝”改成了“江梨”。'])},!f.photo);
  if(a===4)choice('hint','给沈以指路 · 串',0,'黎朝：“串子。先做兄弟，再递话。你去数，他是不是总在最后一个开口。”');
  if(a===5)add('ledger','公开时间账本',()=>{f.ledger=true;say(s,'我记了一年。他总在玩笑落地以后才说话。去年六月那次，他替我挡过。',5)});
 }
 if(r===2){
  if(a===2)add('words','向沈以递交夜聊证词',()=>give(s,0,6));
  if(a===3)add('drawer','把材料放入柜筒',()=>{f.drawer=true;f.red=!!f.photo});
  if(a===4&&l==='私聊')add('night','发起深夜问句并撤回',()=>{f.night=true;note(s,0,'江梨撤回了一条消息。');timed(s,'撤回之后 · 怎样回应？',['追问','发个表情','沉默'])});
  if(a===3)choice('remark','递出备注版文件',0,'江梨递来的备注版保留了第 6 至 12 页的说明。');
 }
 if(r===3){
  if(a===3)add('chain','发起接龙',()=>say(s,'#接龙 给梨加油！我先来。',3));
  if(a===5)add('confess','公开担责',()=>{f.confess=true;say(s,'那些玩笑是我发的，我认。',3)});
 }
 if(r===4){
  if(a===2&&l==='私聊')add('bait','发起试探',()=>{f.bait=true;note(s,0,'宋璐：“你觉得梨怎么样呀？”');timed(s,'宋璐的试探 · 你觉得梨怎么样？',['挺好的呀','反问','沉默'])});
  if(f.due)for(let v of ['接下','暂缓','拒绝','存档'])add('reply'+a+v,'申报 · '+v,()=>{f.due=0;f.answer=v;if(v!=='接下')unlock(s,4);note(s,4,'已记录 · '+v)});
  if(p.bag.order||p.bag.watch||p.bag[12])add('archive','截图存档',()=>{unlock(s,4);note(s,4,'证据已进入金库。')});
  if(a===5)add('admit','公开承认曾经转播',()=>{f.admit=true;say(s,'是他让我留意她的。那些话，我也传过。',4)});
 }
 return buttons;
}
function withdraw(s,r,id){
 const m=[...s.club,...s.chat].find(x=>x.id===id&&x.r===r&&!x.deleted);if(!m)return false;
 if(Date.now()-m.t>30000&&id!==s.flags.half)return false;
 m.deleted=true;m.text='';for(const person of s.people)if(person.stars)person.stars=person.stars.filter(k=>k!==id);
 if(id===s.flags.half){s.flags.rec=true;for(let who of s.members)if(who!==1)give(s,who,12)}
 return true;
}
function checkAction(s,r,c){
 const p=s.people[r],a=s.a,f=s.flags,l=s.phase,text=typeof c.text==='string'?c.text.trim().slice(0,600):'';
 if(!p||!c.id||typeof c.id!=='string'||c.id.length>64||s.seen.includes(c.id)||c.idx!==s.idx||l==='复盘')return false;
 if(s.idx>=24&&['get','share','pin','skill','flash','recall'].includes(c.type)&&!(l==='黎朝回应'&&c.type==='skill'&&c.key==='reply'))return false;
 if(c.type==='pause'){
  if(!s.paused){s.paused=Date.now();s.by=r}
  else{if(s.by!==r&&!s.practice)return false;const dt=Date.now()-s.paused;s.end+=dt;s.spoke+=dt;if(f.due)f.due+=dt;if(s.flash)s.flash.end+=dt;s.paused=false}
  return true;
 }
 if(s.paused)return false;
 if(c.type==='skip'&&s.practice){advance(s);return true}
 if(l==='判词')return false;
 switch(c.type){
 case 'bookmark':{
  const m=s.chat.find(x=>x.id===c.key&&!x.deleted&&x.r>=0);
  if(!m)return false;
  const ids=p.stars??=[];
  if(ids.includes(m.id))p.stars=ids.filter(x=>x!==m.id);
  else{if(ids.length>=30)return false;ids.push(m.id)}
  break}
 case 'unready':if(s.idx>=24||!s.done.includes(r))return false;s.done=s.done.filter(i=>i!==r);break;
 case 'forecast':
  if(s.idx>=24||!Number.isInteger(c.v)||!options[c.v])return false;
  (p.forecasts??={})[a]=c.v;break;
 case 'done':if(s.idx>=24)return false;if(!s.done.includes(r))s.done.push(r);if(s.done.length===6)advance(s);break;
 case 'mark':if(!agenda(s,r).some(z=>z[0]===c.key)||p.used.includes('scene'+c.key))return false;
  p.used.push('scene'+c.key);s.log.push([a,R[r]+' · 场次 '+c.key+' 自报完成']);break;
 case 'chat':
  if(!text||(c.small&&!s.members.includes(r)))return false;
  say(s,text,r,!!c.small);if(r===4&&l==='对峙'&&c.named===4)unlock(s,4);
  if(l==='对峙'&&c.named===4&&!c.small)unlock(s,4);
  if(r===2&&!c.small&&text.replace(/[，,。！!\s.…]/gu,'')==='没事哈哈我最近状态不太好')f.farewell=text;
  if(r===1){f['gu'+a]=true;f.directed=true}break;
 case 'pin':{
  const m=s.chat.find(x=>x.id===c.mid&&x.r!==-1&&!x.deleted);
  if(r!==3||!m||f.pin)return false;f.pin=m.id;say(s,'@全员 · 吴迪置顶了'+R[m.r]+'的发言');break}
 case 'recall':if(!withdraw(s,r,c.mid))return false;break;
 case 'flash':if(r!==0||!s.flash||s.flash.choice||Date.now()>=s.flash.end||!s.flash.choices.includes(text))return false;s.flash.choice=text;f.last='你选择了“'+text+'”。';note(s,0,f.last);if(a===4&&text==='追问'){f.pursue=true;note(s,2,'沈以追问了你撤回的那句话。')}break;
 case 'skill':{
  const b=skills(s,r);if(!Object.hasOwn(b,c.key))return false;
  b[c.key].fn();p.used.push(c.key);if(r===1){f.directed=true;f['gu'+a]=true}
  s.log.push([a,R[r]+' · '+b[c.key].label]);break}
 case 'get':{
  const k=Number(c.key);if(r!==0||!places[a].some(z=>z[0]===k)||!['搜证','图书馆'].includes(l))return false;
  if(!k){note(s,0,'临时。在这个群里，你也是个刚被贴标签的人。');break}
  if(f['gone'+k]||(k===9&&!f.drawer)){note(s,0,k===9?'空柜筒里只剩一张书签。':'这里留下了一处空位。');break}
  if(k===2&&!f.meal){note(s,0,'锁屏亮了一下。外卖满减通知。');break}
  let v=STORY.evidence[k].slice();
  if(k===9&&!f.red)v=['数据推演手稿','柜筒里只有江梨自己的手稿。'];
  if(k===16&&f.rec)v[1]+='\n顾晏：“这次稳着点，要让她自己……”';
  give(s,r,k,v);gray(s);break}
 case 'share':{
  if(!Object.hasOwn(p.bag,c.key)||p.used.includes('share'+c.key)||(r===0&&f.gray&&['2','10'].includes(String(c.key))))return false;
  const v=p.bag[c.key];say(s,'《'+v[0]+'》\n'+v[1],r,false,'evidence');p.used.push('share'+c.key);
  if(r===0){f.shared=true;f.last='你把《'+v[0]+'》发到了群里。';gray(s)}
  if(['order','12','watch','7'].includes(String(c.key))){unlock(s,3);if(r===4)f.shot=true;if(r===3)f.confess=true}
  s.log.push([a,R[r]+'公开《'+v[0]+'》']);break}
 case 'search':if(a!==5||!text||text.length>22||!Object.hasOwn(historyText,text))return false;
  p.search[text]=historyText[text];if(r===3&&['药罐子','结巴','将就','捡漏','土豆丝','敏感','超发挥'].includes(text))unlock(s,r);if(r===4&&['对的对的','留意','宋璐'].includes(text))unlock(s,r);break;
 case 'vote':if(l!=='投票'||s.voters[r]||!Number.isInteger(c.v)||!options[c.v])return false;s.voters[r]={v:c.v,motion:text.slice(0,100)};if(Object.keys(s.voters).length===6)advance(s);break;
 case 'speech':if(l!=='反证'||r!==0||!text)return false;say(s,text,r);s.speech=text;advance(s);break;
 case 'verdict':if(l!=='拍板'||r!==0||!Number.isInteger(c.v)||!options[c.v])return false;s.verdict=c.v;advance(s);break;
 case 'confirm':if(l!=='江梨确认'||r!==2||!['离开','留下','未选'].includes(c.leave)||![true,false,null].includes(c.know)||![true,false,null].includes(c.heard))return false;
  s.j={know:c.know,heard:c.heard,leave:c.leave};advance(s);break;
 case 'dm':if(!R[c.to]||c.to===r)return false;s.log.push([a,R[r]+' → '+R[c.to]+' · 私聊 '+new Date().toLocaleTimeString()]);break;
 default:return false;
 }
 return true;
}
function act(s,r,c){if(checkAction(s,r,c)){s.seen.push(c.id);if(s.seen.length>2500)s.seen.shift();s.rev++;return true}return false}
function view(s,r){
 const p=s.people[r],f=s.flags,l=s.phase,book=STORY.books[R[r]].slice(0,s.a+1);
 const mask=m=>m.deleted?{id:m.id,r:m.r,deleted:true,t:m.t,a:m.a}:m;
 const history=!!s.result;
 let special=p.special?STORY.cards[R[r]]:null;
 if(r===3&&special&&!f.rec)special=special.split('\n').filter(x=>!x.includes('要让她自己')).join('\n');
 return {r,a:s.a,roleSeats:s.roles,idx:s.idx,phase:l,remaining:Math.max(0,s.end-(s.paused||Date.now())),paused:!!s.paused,by:s.by,quick:s.quick,done:s.done,rev:s.rev,
  stars:s.chat.filter(m=>!m.deleted&&p.stars?.includes(m.id)),
  publicCounts:R.map((_,i)=>s.chat.filter(m=>m.a===s.a&&m.r===i&&!m.deleted).length),
  chat:s.chat.slice(l==='复盘'?0:-130).map(mask),club:s.members.includes(r)?s.club.slice(-80).map(mask):null,book,p,special,pin:f.pin,
  gray:r===0&&f.gray,agenda:agenda(s,r),actions:Object.entries(skills(s,r)).map(([k,v])=>[k,v.label]),
  flash:s.flash?{title:r===0?s.flash.title:'限时行动',remain:s.flash.end-(s.paused||Date.now()),choices:r===0?s.flash.choices:[],answered:!!s.flash.choice}:null,
  order:s.order,verdict:history?options[s.verdict]:null,myVote:s.voters[r],votes:s.votes,
  result:l==='复盘'?s.result:null,log:l==='复盘'?s.log:null,
  events:l==='复盘'?STORY.events.map(x=>x.slice(0,3)):null};
}
if(typeof module!=='undefined')module.exports={game,act,view,tick,advance,phases,skills,R,uid};
