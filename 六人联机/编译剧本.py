"""从项目定稿构建本地剧情包。仅在修改剧本后运行。"""
from pathlib import Path
import re,json,shutil
here=Path(__file__).parent
root=here.parent
src=root/'剧本'/'六人版'
out=here/'web'
out.mkdir(exist_ok=True)
(out/'art').mkdir(exist_ok=True)
def read(p):
    return p.read_text(encoding='utf-8-sig')
def clean(s):
    return re.sub(r'(?m)^---+\s*$', '',s.replace('**','').replace('🃏','')).strip()
books={}
cards={}
for name in ['沈以','顾晏','江梨','吴迪','宋璐','黎朝']:
    s=read(src/'六人本'/(name+'本.md'))
    s=re.split('(?m)^## (?:你的)?个人判词',s)[0]
    intro,s=s.split('## 分幕任务卡')
    intro=re.sub(r'(?ms)^## 你的任务与算分.*?(?=^## 你的工具)','',intro)
    intro=re.sub(r'(?m)^# .*','',intro)
    if name=='顾晏':
        intro=intro.split('### 工具一')[0]+'每幕可进行一次暗中操作。选择删除自己的发言、发出指令或销毁一件现场物证，三项共用一次机会。'
    acts=re.split(r'(?m)(?=^### 第[一二三四五]幕)',s)[1:]
    assert len(acts)==5,name
    if name=='宋璐':
        acts[3],card=acts[3].split('## 🃏 动摇卡')
        cards[name]=clean(card.split('### 动摇卡正文')[-1])
    if name=='吴迪':
        acts[3],card=acts[3].split('**【小群 · 你的觉醒时刻】')
        cards[name]=clean(card.split('> ### 🃏 觉醒卡')[-1])
    if name=='江梨':
        cards[name]=[]
        for i in range(4):
            acts[i],card=acts[i].split('**【独白卡 · ',1)
            cards[name].append(clean(card[card.index('\n'):]))
        cards[name].append('我以为的“不对劲”，算不算数？')
    books[name]=[clean(intro)]+[clean(a) for a in acts]
ev=read(src/'主持与测试'/'必然事件脚本(多人版).md')
events=[]
for line in ev.splitlines():
    if re.match(r'^\| \d-\d+',line):
        k,tm,title,who,guard,fallback=[clean(a) for a in line.strip('|').split('|')]
        events.append([k,tm,title,who,guard,fallback])
times=re.findall(r'(?m)^⏰ (.+)',ev)
assert len(events)==52 and len(times)==5
table=read(root/'剧本'/'单人版'/'证据总表.md')
evidence={}
for line in table.splitlines():
    if re.match(r'^\| \d+ \|',line):
        k,title,way,desc,other=[clean(a) for a in line.strip('|').split('|')]
        evidence[k]=[title.replace('🔒','').replace('⚠️','').strip(),desc.split('；警觉值')[0]]
assert len(evidence)==20
evidence['9'][1]='页脚打印时间 02:47。原始分工表上，红笔把“黎朝”换成了“江梨”。另两张是数据推演批注。'
evidence['12'][1]='“要让她自己……” 消息被撤回了。'
evidence['16'][1]='顾晏：“她估计又是抗压能力不行……”'
evidence['19'][1]='10/16 18:41 小群点名，18:44 大群接梗。12/2 20:10 吴迪先开玩笑，20:12 小群才提醒。1/23 22:16 宋璐截断回复，22:19 黎朝存档原文。'
data=dict(books=books,cards=cards,events=events,times=times,evidence=evidence)
(out/'story.js').write_text('globalThis.STORY='+json.dumps(data,ensure_ascii=False)+';\n',encoding='utf-8')
for i,f in enumerate(['opening.png','cafeteria.png','hallway-bulletin.png','classroom.jpg','dorm-corridor-rain.png','library-corner.png']):
    shutil.copyfile(root/'接梗'/f,out/'art'/(str(i)+Path(f).suffix))
print('六本 / 30 张幕卡 /',len(events),'条事件 /',len(evidence),'张证据')
