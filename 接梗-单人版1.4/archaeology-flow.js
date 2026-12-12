// 群聊考古（终局取证）、证据连线板（时间线校验）与聊天记录查看器。加载于 investigation-flow.js 之后。
// 规则口径：《新/证据总表.md》第三节（考古关键词总表）与第四节（意图环）。
const archStyle=document.createElement('style');archStyle.textContent=`
.arch-panel,.link-panel,.phone-panel{position:fixed;inset:0;z-index:19;background:#141d1af0;color:#eeeae0;display:flex;align-items:center;justify-content:center;padding:22px}
.arch-panel[hidden],.link-panel[hidden],.phone-panel[hidden]{display:none!important}
.arch-card{width:min(860px,96vw);max-height:92vh;overflow:auto;background:#1d2925;border:1px solid #3d5247;border-radius:14px;padding:22px}
.arch-card h2{font:24px serif;margin:0 0 6px}.arch-note{color:#93a29a;font-size:13px;line-height:1.6;margin:0 0 14px}
.arch-chips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}
.arch-chips button{padding:7px 12px;border:1px solid #4c6457;border-radius:999px;background:#243430;color:#d7e0d6;font-size:14px;cursor:pointer}
.arch-chips button:disabled{opacity:.38;cursor:not-allowed}
.arch-chips button.used{background:#3c5a48;color:#fff}
.arch-search{display:flex;gap:8px;margin-bottom:16px}
.arch-search input{flex:1;min-width:0;padding:10px;border:1px solid #4c6457;border-radius:8px;background:#f4f3e9;color:#263b34;font:15px system-ui}
.arch-search button{padding:10px 16px;border:0;border-radius:8px;background:#456e55;color:#fff;cursor:pointer}
.arch-results{display:flex;flex-direction:column;gap:14px}
.arch-block{background:#f4f2e7;color:#2c3f36;border-radius:10px;padding:14px 16px}
.arch-block h4{margin:0 0 10px;font:16px serif;color:#527660}
.arch-line{display:flex;gap:10px;margin:8px 0;font-size:14px;line-height:1.65;align-items:baseline}
.arch-line b{flex:none;color:#7c8a7f;font-weight:600;font-size:12px;min-width:104px}
.arch-line.sys{color:#6d7d71;font-style:italic}
.arch-block.locked{background:#2a332f;color:#93a29a}
.arch-conclusion{background:#2c2313;color:#e9d08a;border:1px solid #6b5a2c;border-radius:10px;padding:14px 16px;font-size:15px;line-height:1.8}
.arch-close,.link-close{margin-top:16px;padding:9px 18px;border:1px solid #bdc9bb;background:#f4f3e9;border-radius:8px;color:#304a3c;cursor:pointer}
.link-card{width:min(780px,96vw);max-height:92vh;overflow:auto;background:#f5f2e9;color:#263b34;border-radius:14px;padding:22px}
.link-card h2{font:24px serif;margin:0 0 6px}.link-card .arch-note{color:#66776d}
.link-progress{float:right;font:14px system-ui;color:#456e55;font-weight:600}
.link-pool{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}
.link-pool .ev-chip{display:inline-flex;align-items:stretch;border:1px solid #a8bdac;border-radius:8px;background:#fff;overflow:hidden}
.link-pool .ev-chip>button:first-child{border:0;background:none;color:#284638;font-size:13px;cursor:pointer;text-align:left;padding:6px 9px}
.link-pool .ev-chip>button:first-child small{display:block;color:#87948a;font-size:11px;font-weight:400}
.link-pool .ev-chip>button:first-child[aria-pressed=true]{background:#e9f0e8;font-weight:600;color:#2f5c44}
.link-pool .ev-info{border:0;border-left:1px solid #d8e2d6;background:#f2f5ee;color:#456e55;padding:4px 8px;cursor:pointer;font-size:12px}
.link-pool .ev-info:hover{background:#e3efdb}
.link-pool .arch-note{align-self:center}
.link-slots{min-height:46px;border:1px dashed #a8bdac;border-radius:8px;padding:9px 12px;margin-bottom:12px;color:#66776d;font-size:14px;line-height:1.7}
.link-actions{display:flex;gap:10px;flex-wrap:wrap}
.link-actions button{padding:10px 16px;border:1px solid #a8bdac;border-radius:8px;background:#fff;color:#284638;cursor:pointer}
.link-actions button.primary{background:#456e55;color:#fff;border-color:#456e55}
.link-actions button:disabled{opacity:.45;cursor:not-allowed}
.link-result{margin-top:14px;font-size:15px;line-height:1.8;white-space:pre-line;color:#4a5a50}
.link-result.ok{color:#2f5c44;font-weight:600}
.phone-panel{padding:22px}
.phone-card{width:min(430px,94vw);height:min(86vh,760px);background:#f5f5f2;color:#273c34;border:9px solid #263a36;border-radius:30px;box-shadow:0 18px 60px #0008;display:flex;flex-direction:column;overflow:hidden}
.phone-tabs{flex:none;display:flex;gap:4px;padding:12px 10px 0;flex-wrap:wrap;background:#e9ede6}
.phone-tabs button{padding:7px 10px;border:1px solid #d5dcd2;border-radius:8px;background:#fff;color:#304239;font:13px system-ui;cursor:pointer}
.phone-tabs button[aria-pressed=true]{background:#456e55;color:#fff;border-color:#456e55}
#phone-thread-view{flex:1;min-height:0;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:10px}
.phone-foot{flex:none;padding:10px 14px;background:#e9ede6;display:flex;justify-content:space-between;align-items:center;gap:10px}
.phone-foot small{color:#687b6c;font-size:12px}
@media(max-width:600px){.arch-card,.link-card{padding:16px}.arch-line b{min-width:84px}.phone-card{border-width:7px}}`;
document.head.append(archStyle);
function archPanelEl(cls,html){const el=document.createElement('section');el.className=cls;el.innerHTML=html;el.hidden=true;document.body.append(el);return el}
const archPanel=archPanelEl('arch-panel','<div class="arch-card"><h2>群聊考古</h2><p class="arch-note">会话可以撤回，搜索记录不会撒谎。搜一个梗＝找它的“第一现场”（最早说这句话的人＋时间戳）。逐词检索，互不自动互证——每条原始定义单独看都无害。</p><div class="arch-chips" id="arch-chips"></div><div class="arch-search"><input id="arch-input" maxlength="12" placeholder="输入关键词…"><button id="arch-go" type="button">检索</button></div><div class="arch-results" id="arch-results"></div><button class="arch-close" type="button" id="arch-close">收起</button></div>');
const linkPanel=archPanelEl('link-panel','<div class="link-card"><h2>证据连线板<span class="link-progress" id="link-progress">已验证 0 条</span></h2><p class="arch-note">挑两到三条记录比对时间、笔迹或说法。成立的结论会存入证据板。可以先试着找出三条有关联的记录，再决定是否继续调查；无需集齐全部连线。提示会先给方向，再给具体组合。</p><div class="link-slots" id="link-slots">（尚未放入记录）</div><div class="link-pool" id="link-pool"></div><div class="link-actions"><button type="button" class="primary" id="link-check" disabled>校验时间线</button><button type="button" id="link-hint">提示连线</button><button type="button" id="link-clear">清空</button><button type="button" class="link-close" id="link-close">收起</button></div><div class="link-result" id="link-result"></div></div>');
const phonePanel=archPanelEl('phone-panel','<div class="phone-card"><div class="phone-tabs" id="phone-tabs"></div><div id="phone-thread-view"></div><div class="phone-foot"><small>聊天记录只读。会话可以撤回，但你看到的都还在。</small><button class="arch-close" type="button" id="phone-close" style="margin-top:0">收起</button></div></div>');
// ---- 群聊考古关键词数据（解锁条件与核心事实见《新/证据总表.md》第三节）----
const kaoguData={
'土豆丝':{need:null,lines:[['去年 · 10月14日','顾晏','梨中午又吃土豆丝了，我说了她好多次🙂'],['两天后','吴迪','梨你又吃土豆丝啊哈哈哈，全宿舍楼最能将就的人'],['系统','检索结果','关键词此后被玩梗 23 次。第一现场：第一条。说这句话的人，不是吴迪。']],card:['考古·土豆丝','最早去年 10 月 14 日——顾晏：“梨中午又吃土豆丝了，我说了她好多次🙂”。两天后吴迪才开始玩梗。'],tag:'guyan'},
'超发挥':{need:null,lines:[['去年 · 公示周','顾晏','梨上次超发挥，这次能不能稳定点哈哈'],['系统','检索结果','单独看，这是一句夸奖。和评优公示放在一起看，就不是了。']],card:['考古·超发挥','去年同月顾晏：“梨上次超发挥，这次能不能稳定点哈哈”——单独看是夸奖。'],tag:'guyan'},
'敏感':{need:null,lines:[['去年 · 3月','顾晏','她有点敏感，大家说话注意点🙂'],['去年 · 4月','宋璐','对的对的，她真的有点敏感 😊'],['去年 · 5月','江梨','我是不是真的太敏感了哈哈'],['系统','检索结果','三段记录间隔一个月：他造词 → 全群复读 → 她自认。']],card:['考古·敏感','三段记录间隔一个月：他造词 → 全群复读 → 她自认（“我是不是真的太敏感了哈哈”）。'],tag:'guyan'},
'公道话':{need:null,lines:[['去年 · 6月','顾晏','笑黎朝干嘛，他数据没错。'],['9月16日 · 12:12','顾晏','好了好了，玩笑到此为止，梨别多想 🙂'],['系统','检索结果','四条“公道话”里，三条都落在玩笑落地 30 秒内。上面第二条是唯一例外——时机规律一刀切不了，要逐条判断。']],card:['考古·公道话','四条公道话，三条都在玩笑落地 30 秒内；去年 6 月护黎朝那条是唯一例外。'],tag:'guyan'},
'复核':{need:'e4',lines:[['系统','检索结果','关键词“复核”在群聊中的结果：0 条。有人不让它能被搜到。'],['去年 · 11月','顾晏','复核的事我作证。流程没问题。'],['公示日','顾晏','恭喜大家，都辛苦了 🙂'],['系统','检索结果','去年复核最凶的那阵，他是全群唯一公开护她的人。']],card:['考古·复核','群里搜不到“复核”——有人不让它能被搜到。去年 11 月复核最凶时，他“我作证”＝全群唯一公开护她。'],tag:'guyan'},
'评优':{need:'e4',lines:[['去年 · 公示日','顾晏','恭喜大家，都辛苦了 🙂'],['9月6日 · 撤回残影','顾晏','一会儿吃饭别提评优的事'],['系统','检索结果','“评优”在群聊里几乎没有正经讨论，只剩一条撤回残影。']],card:['考古·评优','公示日他只发“恭喜大家”；群里只剩一条“别提评优”的撤回残影。'],tag:'guyan'},
'晏神':{need:null,lines:[['去年 · 3月','吴迪','晏神又帮梨说话了！晏神最好了哈哈哈'],['去年 · 3月','顾晏','对啊，我装的。装了好多年了，累死了哈哈'],['系统','检索结果','真相他用玩笑说过。说过，就永久无效。']],card:['考古·晏神','去年 3 月他自嘲：“对啊，我装的。装了好多年了，累死了哈哈”——真相他用玩笑说过，说过就永久无效。'],tag:'guyan'},
'串':{need:'li',lines:[['去年 · 5月','吴迪','咱群里不会真有串子吧哈哈'],['去年 · 5月','顾晏','站中间的人算不算🙂'],['系统','检索结果','这条回复，可以原样奉还。']],card:['考古·串','去年 5 月吴迪：“咱群里不会真有串子吧”→顾晏：“站中间的人算不算🙂”。HE 可引用奉还。'],tag:'guyan'},
'让她自己':{need:null,lines:[['去年 · 2月','顾晏','这事先让她自己觉得吧'],['去年 · 9月','顾晏','让她自己选就行，别逼她 🙂'],['9月17日 · 01:16','顾晏','（撤回）要让她自己……'],['系统','检索结果','三次使用，结构完全相同：“让她自己＋动词”。你见过的那半句撤回，在这里找到了语法。']],card:['考古·让她自己','顾晏用过三次“让她自己觉得/选/说”——结构相同，正是撤回半句的语法。'],tag:'guyan'},
'药罐子':{need:null,alias:['结巴','将就','捡漏'],lines:[['去年 · 4月','吴迪','梨你就是太将就了！捡漏达人哈哈哈'],['去年 · 7月','吴迪','她说话有点结巴哎哈哈'],['9月16日 · 12:10','吴迪','药罐子实锤了哈哈 开玩笑 病号最大'],['系统','检索结果','响词组（药罐子/结巴/将就/捡漏）的第一现场全部是吴迪，时间链自洽、首尾闭合——《吴迪霸凌考据》一篇就能写成。但第一现场只证明他开过枪，没证明谁递的子弹。']],card:['考古·响词组','药罐子/结巴/将就/捡漏的第一现场全部是吴迪，时间链首尾闭合→BE《吴迪霸凌考据》可成文。'],tag:'wudi'}
};
const kaoguIdMap={'土豆丝':'k_tudousi','超发挥':'k_chaofahui','敏感':'k_mingan','公道话':'k_gongdaohua','复核':'k_fuhe','评优':'k_pingyou','晏神':'k_yanshen','串':'k_chuan','让她自己':'k_rangtaziji','药罐子':'k_yaoguanzi'};
for(const [word,id] of Object.entries(kaoguIdMap)){const def=kaoguData[word];evidence[id]={t:def.card[0],d:def.card[1],tag:def.tag}}
evidence.k_zongjie={t:'考古·终极结论',d:'把轻词并排放进对比槽才看得到——每个梗的第一现场，都是同一个人。单搜任何一个词，你都看不到它。',tag:'guyan'};
const searched=new Set();let conclusionShown=false;
function kaoguLocked(word){const def=kaoguData[word];if(searched.has(kaoguIdMap[word]))return false;if(def.need==='e4')return !collectedEvidence.has('e4');if(def.need==='li')return !liAsked;return false}
function renderArchChips(){const box=$('arch-chips');box.replaceChildren();for(const word of Object.keys(kaoguData)){const b=document.createElement('button');b.type='button';b.textContent=word+(searched.has(kaoguIdMap[word])?' ✓':'');b.disabled=kaoguLocked(word);b.title=kaoguLocked(word)?'现在还搜不动':word;b.onclick=()=>doSearch(word);box.append(b)}}
function archAppend(node){$('arch-results').append(node);node.scrollIntoView({behavior:'smooth',block:'nearest'})}
function doSearch(word){if(!investigationActive)return;const def=kaoguData[word];const aliasHit=def.alias&&def.alias.includes(word);const name=aliasHit?'响词组（'+word+' 等）':word;if(kaoguLocked(word)&&!searched.has(kaoguIdMap[word])){const b=document.createElement('div');b.className='arch-block locked';b.textContent='「'+name+'」现在还搜不动。'+(def.need==='e4'?'——先去现场找到能解锁它的材料。':'——先去听听有人怎么说他。');archAppend(b);return}
const id=kaoguIdMap[word];if(searched.has(id))return;searched.add(id);window.collectEvidenceId(id);const b=document.createElement('div');b.className='arch-block';const h=document.createElement('h4');h.textContent='「'+name+'」· 检索结果';b.append(h);for(const [time,who,text] of def.lines){const line=document.createElement('div');if(who==='系统'){line.className='arch-line sys';line.textContent=text}else{line.className='arch-line';const t=document.createElement('b');t.textContent=time;const body=document.createElement('span');body.textContent=who+'：'+text;line.append(t,body)}b.append(line)}
archAppend(b);
if(!conclusionShown&&searched.size>=6){conclusionShown=true;const c=document.createElement('div');c.className='arch-conclusion';c.textContent='把轻词并排放进对比槽才看得到——每个梗的第一现场，都是同一个人。单搜任何一个词，你都看不到它。';archAppend(c);window.collectEvidenceId('k_zongjie')}
renderArchChips()}
$('arch-open').onclick=()=>{if(!investigationActive)return;renderArchChips();archPanel.hidden=false};
$('arch-go').onclick=()=>{const word=$('arch-input').value.trim();if(!word)return;$('arch-input').value='';if(kaoguData[word])doSearch(word);else{for(const [w,def] of Object.entries(kaoguData))if(def.alias&&def.alias.includes(word)){doSearch(w);return}const b=document.createElement('div');b.className='arch-block locked';b.textContent='「'+word+'」没有可追溯的记录。换一个群里说过的词试试。';archAppend(b)}};
$('arch-input').addEventListener('keydown',e=>{if(e.key==='Enter')$('arch-go').click()});
$('arch-close').onclick=()=>archPanel.hidden=true;
// ---- 聊天记录查看器（搜证阶段只读回看）----
const THREADS=[
{id:'board',label:'证据板',get html(){
 return [...collectedEvidence].map(id=>'<article style="margin:12px 0;padding:14px;background:#fff;border-radius:6px;line-height:1.7"><b>'+evidence[id].t+'</b><div style="white-space:pre-line">'+(evidence[id].d||'')+'</div></article>').join('')||'<div class="chat-time">暂未收集证据</div>';
}},
{id:'group',label:'日常速通群',get html(){return groupHistory}},
{id:'dm',label:'江梨',get html(){return dmHistory}},
{id:'song',label:'宋璐',get html(){return songReceived?songHistory:''}},
{id:'wudi',label:'吴迪',get html(){return wudiHistory}},
{id:'guyan',label:'顾晏',get html(){return guyanAfterHistory||guYanNightHistory||''},show(){return guYanNightPlayed||guyanAfterOpened}},
{id:'li',label:'黎朝',get html(){return liHistory},show(){return !!liHistory}}
];
let threadCurrent='group';
function renderThreadTabs(){const box=$('phone-tabs');box.replaceChildren();const list=THREADS.filter(t=>!t.show||t.show());if(!list.length){box.textContent='（还没有聊天记录）';return}
if(!list.some(t=>t.id===threadCurrent))threadCurrent=list[0].id;
for(const t of list){const b=document.createElement('button');b.type='button';b.textContent=t.label;b.setAttribute('aria-pressed',String(t.id===threadCurrent));b.onclick=()=>{threadCurrent=t.id;renderThreadTabs()};box.append(b)}
const cur=list.find(t=>t.id===threadCurrent);$('phone-thread-view').innerHTML=cur.html||'<div class="chat-time">（暂无记录）</div>';$('phone-thread-view').scrollTop=0}
// 搜证阶段：右下角手机图标 = 回看聊天记录（符合操作习惯；剧情阶段仍开旧演示手机）。
const baseLaunch=$('launch').onclick;$('launch').onclick=()=>{if(investigationActive){renderThreadTabs();phonePanel.hidden=false;return}if(baseLaunch)baseLaunch()};
$('phone-close').onclick=()=>phonePanel.hidden=true;
// 返回按钮统一行为：剧情聊天播放/会话浏览中随时可返回联系人列表（开场教学与转场锁屏除外）。
const chainedBack=$('chat-back').onclick;$('chat-back').onclick=()=>{if(investigationActive)return;const m=introMode||'';if(m==='dialogue'||m==='finished'||m==='showcase-cg'||m==='chat'||m==='choice'||m==='branch'||/transition$/.test(m))return;showContacts()};
// ---- 证据连线板：key 为排序后的证据 id 组合 ----
const evTimes={e1:'9月6日 17:42',e2:'9月6日 19:04',e3:'9月6日 晚',e4:'9月8日 周日',e5:'9月8日 周日',e6:'9月8日 23:10',e7:'9月8日 23:50',e8:'9月9日 03:12',e9:'打印 02:47',e10:'9月13日 10:20',e11:'9月13日 10:05',e13:'9月16日 课前',e14:'9月16日 18:40',e15:'9月16日 23:10',e16:'9月16-17日',e17:'9月17日 0:40',e18:'9月21日 傍晚',e19:'跨 47 / 52 天',e20:'9月10日 周二晚',k_gongdaohua:'考古档案',k_chuan:'考古档案'};
const linkRules=[
{k:'e1+e15',v:'时间线成立：17:42 小票 × 23:10 急送单，同一家药店。她在变重，不是变好。',n:'连线·她在变重',tag:'none'},
{k:'e15+e17',v:'双读：急送单备注“别按门铃，她睡了”——他连她几点睡都掌握。也可能只是外卖员顺手。连线板只校验时间：两条记录都是真的。',n:'连线·深夜双读',tag:'none'},
{k:'e5+e9',v:'字迹线①成立：“同一只手。”——但红笔只证明是他改的，不证明为什么。',n:'连线·字迹线①',tag:'guyan'},
{k:'e2+e4',v:'接上了：“别提评优的事”× 公示栏。为什么不能提？——去年名单，她排在他前面一位。',n:'连线·评优动机',tag:'guyan'},
{k:'e16+e6',v:'两条口径打架：她的证词说“好人顾晏”，泄露现场说“抗压能力不行”。她的地图是真的——她只是看不见小群。',n:'连线·口径打架',tag:'guyan'},
{k:'e7+e8',v:'同一夜的两副面孔：23:50 让你“多观察她”，03:12 给你送笔记。好人与观察者并存。',n:'连线·双面夜',tag:'guyan'},
{k:'e10+e14',v:'操作与定性互相咬合：10:20 隐藏的备注页 × “想太多/松弛点”词典。',n:'连线·操作咬合',tag:'guyan'},
{k:'e16+e19',v:'起哄日期与泄露时间完全重合。递话的链条，补上了最后一环。',n:'连线·递话链',tag:'guyan'},
{k:'e11+e19+k_gongdaohua',v:'意图环（三重比对）：起哄日期 × 公道话时机 × 10:05 在场。排班规律成立——这不是运气。',n:'连线·意图环',tag:'guyan'},
{k:'e16+k_chuan',v:'“站中间的人算不算🙂”× 泄露截图——他早用玩笑给这台戏写过台词。',n:'连线·台词奉还',tag:'guyan'}
];
const whereToFind={e11:'教室·后排垃圾桶',e19:'图书馆·笔记本夹层',k_gongdaohua:'群聊考古搜「公道话」',k_chuan:'问过黎朝后考古搜「串」',e16:'余波之后自动入板'};
const linkPicks=new Set();const linkFound=new Set();
function updateLinkProgress(){$('link-progress').textContent='已验证 '+linkFound.size+' 条'}
function viewEvidenceCard(id){const ev=evidence[id];$('title').textContent=ev.t;$('description').textContent=ev.d;$('share').hidden=true;$('hand-shot').hidden=true;$('dismiss').textContent='关闭';$('detail').showModal()}
window.renderLinkPool=function(){const pool=$('link-pool');pool.replaceChildren();for(const id of collectedEvidence){const chip=document.createElement('span');chip.className='ev-chip';const b=document.createElement('button');b.type='button';const tt=document.createElement('span');tt.textContent=evidence[id].t;const sub=document.createElement('small');sub.textContent=evTimes[id]||'记录';b.append(tt,sub);b.setAttribute('aria-pressed',String(linkPicks.has(id)));b.onclick=()=>{if(linkPicks.has(id))linkPicks.delete(id);else{if(linkPicks.size>=3)return;linkPicks.add(id)}window.renderLinkPool();renderLinkSlots()};const info=document.createElement('button');info.type='button';info.className='ev-info';info.textContent='详情';info.title='查看证据卡全文';info.onclick=()=>viewEvidenceCard(id);chip.append(b,info);pool.append(chip)}
if(!collectedEvidence.size){const s=document.createElement('span');s.className='arch-note';s.textContent='证据板还是空的——先去现场和考古里找材料。';pool.append(s)}};
function renderLinkSlots(){const slots=$('link-slots');if(!linkPicks.size){slots.textContent='（尚未放入记录）'}else{slots.textContent=[...linkPicks].map(id=>evidence[id].t+(evTimes[id]?'（'+evTimes[id]+'）':'')).join('　✕　')}$('link-check').disabled=linkPicks.size<2}
function subsetComboHit(picks){for(let r=Math.min(3,picks.length);r>=2;r--){const stack=[[[],0]];while(stack.length){const [cur,idx]=stack.pop();if(cur.length===r){const k=cur.slice().sort().join('+');const rule=linkRules.find(x=>x.k===k);if(rule)return{rule,combo:cur}}else{for(let i=idx;i<picks.length;i++)stack.push([cur.concat(picks[i]),i+1])}}}return null}
$('link-check').onclick=()=>{const picks=[...linkPicks];const key=picks.sort().join('+');const rule=linkRules.find(r=>r.k===key);const res=$('link-result');if(rule){res.className='link-result ok';res.textContent='✔ '+rule.v;if(!evidence['l_'+key]){evidence['l_'+key]={t:rule.n,d:rule.v,tag:rule.tag};window.collectEvidenceId('l_'+key)}linkFound.add(key);updateLinkProgress();window.renderLinkPool();return}
res.className='link-result';
const sub=subsetComboHit(picks);if(sub){res.textContent='这几条里混进了不相干的记录。把它们拆开——试试只校验：'+sub.combo.map(id=>'「'+evidence[id].t+'」').join(' × ')+'。';return}
for(const r of linkRules){if(linkFound.has(r.k))continue;const need=r.k.split('+');const inside=need.filter(id=>linkPicks.has(id));const extra=picks.filter(p=>!need.includes(p));if(inside.length>=1&&inside.length===need.length-1&&extra.length===1){const miss=need.find(id=>!linkPicks.has(id));res.textContent='方向对了——还差一块材料：「'+evidence[miss].t+'」'+(whereToFind[miss]?'（'+whereToFind[miss]+'）。':'。');return}}
res.textContent='时间逻辑对不上。也可能还缺一块材料——拿不准就点「提示连线」。'};
const linkDirections=['比一比两次购药的日期和内容。','深夜的两份记录，谁知道她当时的状态？','分工纸张上有谁的笔迹？','把不能提的事和旧名单放在一起看。','对照她的说法与泄露时的说法。','同一晚的私聊语气有没有变化？','操作痕迹和事后的定性是否吻合？','找出起哄与消息外流的时间关系。','对照在场时间、起哄规律和公开发言。','群里的玩笑与泄露内容是否互相呼应。'];let hintKey='',hintStage=0;
$('link-hint').onclick=()=>{const res=$('link-result');res.className='link-result';const avail=linkRules.filter(r=>!linkFound.has(r.k)&&r.k.split('+').every(id=>collectedEvidence.has(id)));
if(avail.length){const selected=avail.find(r=>[...linkPicks].some(id=>r.k.split('+').includes(id)))||avail[0];if(hintKey===selected.k)hintStage++;else{hintKey=selected.k;hintStage=1}const ids=selected.k.split('+');res.textContent=hintStage===1?'方向：'+linkDirections[linkRules.indexOf(selected)]+'（再点一次可看具体记录）':'试试把 '+ids.map(id=>'「'+evidence[id].t+'」').join(' × ')+' 放进对比槽。';return}
const partial=linkRules.filter(r=>!linkFound.has(r.k)&&r.k.split('+').some(id=>collectedEvidence.has(id)));
if(partial.length){const need=partial[0].k.split('+').find(id=>!collectedEvidence.has(id));res.textContent='线索还没找齐。有些连线在等：「'+(evidence[need]?evidence[need].t:'考古关键词')+'」'+(whereToFind[need]?'（'+whereToFind[need]+'）。':'。');return}
res.textContent='证据板上能验证的连线，都已经验证完了。'};
$('link-clear').onclick=()=>{linkPicks.clear();window.renderLinkPool();renderLinkSlots();const res=$('link-result');res.textContent='';res.className='link-result'};
$('link-close').onclick=()=>linkPanel.hidden=true;
