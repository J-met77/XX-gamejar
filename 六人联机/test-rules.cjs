'use strict';
require('./web/story.js');
const {game,act,view,tick,advance,phases,skills,R,uid}=require('./web/game.js'),assert=require('node:assert/strict');
let count=0;
function send(s,r,type,extra={},ok=true){
 const c={idx:s.idx,id:uid(),type,...extra};
 assert.equal(act(s,r,c),ok,JSON.stringify([r,s.phase,type,extra]));count++;return c;
}
const skill=(s,r,key,ok=true)=>send(s,r,'skill',{key},ok);
function go(s,i){let n=0;while(s.idx<i&&n++<50)advance(s);assert.equal(s.idx,i)}
assert.equal(new Set(STORY.events.map(x=>x[0])).size,52);
assert.equal(Object.keys(STORY.evidence).length,20);
assert.deepEqual(STORY.times.length,5);
for(let n of R)assert.equal(STORY.books[n].length,6);
let s=game();
assert.equal(new Set(s.roles).size,6);
for(let r=0;r<6;r++){
 const v=view(s,r);assert.equal(v.book.length,2);assert.equal(!!v.club,[1,3,4].includes(r));
 assert(!v.book.join('').includes('### 第二幕'));assert(!v.special);assert(!v.votes);
}
send(s,2,'chat',{small:true,text:'越权'},false);send(s,1,'skip',{},false);
send(s,3,'pause');assert(s.paused);send(s,4,'pause',{},false);send(s,3,'pause');
const msg=send(s,4,'chat',{text:'本局测试'});assert(!act(s,4,msg));
send(s,3,'pin',{mid:s.chat.at(-1).id});send(s,3,'pin',{mid:s.chat.at(-1).id},false);
skill(s,1,'meal');go(s,2);send(s,0,'get',{key:2});assert(s.people[0].bag[2]);send(s,1,'get',{key:1},false);
send(s,0,'get',{key:1});send(s,0,'share',{key:'1'});go(s,8);
skill(s,1,'watch');skill(s,4,'reply2暂缓');assert(s.people[4].special);skill(s,5,'photo');
go(s,11);skill(s,2,'drawer');skill(s,1,'invite');skill(s,0,'jointrue');assert(view(s,0).club);
go(s,12);send(s,0,'get',{key:9});assert(s.people[0].bag[9][1].includes('红笔'));
go(s,13);skill(s,1,'half');skill(s,1,'recallHalf');assert(s.people[0].bag[12]);assert(!s.people[2].bag[12]);
go(s,16);skill(s,1,'order3');skill(s,1,'order4',false);assert(s.people[3].special);assert(view(s,0).gray);
send(s,0,'share',{key:'2'},false);go(s,17);send(s,0,'get',{key:16});assert(s.people[0].bag[16][1].includes('要让她自己'));
go(s,18);assert(!s.flash);skill(s,2,'night');send(s,0,'flash',{text:'追问'});assert(s.flags.pursue);
go(s,20);send(s,5,'search',{text:'公道话'});assert(!view(s,1).p.search['公道话']);skill(s,5,'ledger');
go(s,24);send(s,2,'vote',{v:1,text:'动议'});assert(!view(s,3).myVote&&!view(s,0).votes);
send(s,2,'vote',{v:2},false);
for(let i of [0,1,3,4,5])send(s,i,'vote',{v:2});
assert.equal(s.phase,'反证');assert.equal(view(s,4).votes[2].motion,'动议');
send(s,4,'speech',{text:'冒名'},false);send(s,0,'speech',{text:'一条对我不利的证据'});
send(s,4,'verdict',{v:2},false);send(s,0,'verdict',{v:1});assert.equal(view(s,2).verdict,null);
assert.equal(s.phase,'黎朝回应');skill(s,5,'reply');send(s,2,'confirm',{know:true,heard:true,leave:'留下'});
assert.equal(s.phase,'判词');assert.equal(s.result.v,1);send(s,1,'chat',{text:'禁言测试'},false);go(s,30);
assert.deepEqual(s.order.map(x=>x[0]),[2,3,4,5,0,1]);assert(!s.result.cold);assert.equal(view(s,4).events.length,52);
for(let rec of [true,false]){
 const g=game();go(g,13);if(rec){skill(g,1,'half');skill(g,1,'recallHalf')}
 go(g,17);send(g,0,'get',{key:16});skill(g,0,'zoom',rec);
 assert.equal(!!g.people[0].bag[12],rec);assert.equal(g.people[0].bag[16][1].includes('要让她自己'),rec);
}
for(let missing=0;missing<6;missing++){
 const g=game();go(g,24);
 for(let i=0;i<6;i++)if(i!==missing)send(g,i,'vote',{v:0});
 while(g.phase!=='复盘'){g.end=0;assert(tick(g))}
 assert.equal(g.result.v,3);assert(g.result.cold);assert.equal(g.order[0][1],'');assert.equal(g.order.length,7);
}
s=game();go(s,20);skill(s,3,'confess');go(s,30);assert(!s.result.cold);assert(s.result.betray);
s=game();go(s,20);send(s,3,'search',{text:'结巴'});assert(s.people[3].special);
s=game();go(s,8);skill(s,1,'watch');s.flags.due=1;tick(s);assert.equal(s.flags.answer,'暂缓');assert(s.people[4].special);
const found=new Set();s=game();s.flags.photo=s.flags.night=s.flags.pursue=true;
while(s.phase!=='复盘'){for(let r=0;r<6;r++)for(const [id] of view(s,r).agenda)found.add(id);advance(s)}
assert.equal(found.size,52);console.log('PASS',count,'commands, 52 agenda IDs, 30 act cards, conditional evidence, 6 absent roles, 2-stage finale, cold & non-cold endings');
s=game();
send(s,1,'chat',{text:'摘录测试'});
const message=s.chat.at(-1).id;
send(s,2,'bookmark',{key:message});
assert.equal(view(s,2).stars.length,1);
assert.equal(view(s,0).stars.length,0);
send(s,1,'recall',{mid:message});
assert.equal(view(s,2).stars.length,0);
send(s,3,'done');send(s,3,'unready');assert.deepEqual(s.done,[]);
send(s,2,'forecast',{v:2});assert.equal(view(s,2).p.forecasts[1],2);
assert(!view(s,1).p.forecasts);
send(s,2,'chat',{text:'没事哈哈，我最近状态不太好！'});
assert(s.flags.farewell);
go(s,24);send(s,2,'forecast',{v:0},false);
console.log('PASS bookmarks, recall, unready, role isolation, punctuation, forecast lock');
