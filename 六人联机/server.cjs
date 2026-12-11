// Node 18+，提供静态文件、临时座位、WebRTC 连接协商及加密包转发。无第三方依赖。
const http=require('http'),fs=require('fs'),path=require('path'),os=require('os'),crypto=require('crypto');
const rooms=new Map(), limits=new Map(),root=path.join(__dirname,'web');
const nonce=()=>crypto.randomBytes(24).toString('hex');
const ice=JSON.parse(process.env.ICE_SERVERS||'[]');
const shareToken=process.env.JG_SHARE_TOKEN||'';
if(shareToken&&!/^[a-f0-9]{48}$/.test(shareToken))throw Error('JG_SHARE_TOKEN 格式不正确。');
const sharePath=shareToken?'/play/'+shareToken:'';
const shareCookie='__Host-jg-share';
const now=()=>Date.now(),live=p=>!!p&&now()-p.last<9500;
function api(b,ip){
 const fail=error=>({error});if(!/^[A-Za-z0-9+/]{43}=$/.test(b.pk))return fail('设备密钥无效');let room=rooms.get(b.code);
 if(b.op==='create'||b.op==='join'){
  let key=ip+Math.floor(now()/60000), n=(limits.get(key)||0)+1;limits.set(key,n);
  if(n>90||rooms.size>=500)return fail('请求过于频繁，稍后再试。');
  if(b.op==='create'){
   let code;do{code=String(crypto.randomInt(100000,1000000))}while(rooms.has(code));
   room={code,people:[],quick:b.quick===true,host:0,epoch:1,started:false,changed:now()};rooms.set(code,room);
  }
  if(!room)return fail('房间不存在或已结束。');
  if(room.started)return fail('已开演，请用原来的浏览器回到座位。');
  let id=room.people.findIndex(p=>!p);if(id<0)id=room.people.length;
  if(id>5)return fail('六个座位都有人了。');
  const token=nonce();room.people[id]={token,pk:b.pk,rtc:!!b.rtc,ready:false,last:now(),gen:nonce(),name:String(b.name||'同学').trim().slice(0,12)||'同学',q:[],rev:-1};
  return {code:room.code,token,id};
 }
 const me=room?.people[b.id];
 if(!me||me.token!==b.token||!Number.isInteger(b.id))return fail('座位已失效，请重新入场。');
 me.last=room.changed=now();
 if(b.op==='resume'){me.pk=b.pk;me.rtc=!!b.rtc;me.gen=nonce();me.q=[];me.rev=-1}
 if(b.op==='leave'&&!room.started){room.people[b.id]=null;if(b.id===room.host)rooms.delete(room.code);return {ok:true}}
 if(b.op==='ready'&&!room.started)me.ready=!!b.ready;
 if(b.op==='start'&&b.id===room.host&&!room.started&&room.people.filter(p=>live(p)&&p.ready).length===6)room.started=true;
 if(b.op==='signal'){
  const to=room.people[b.to];if(to&&to.gen===b.gen&&to.q.length<200&&b.to!==b.id&&['offer','answer','candidate','retry','fallback','box'].includes(b.kind))to.q.push({from:b.id,gen:me.gen,kind:b.kind,value:b.value});
  return {ok:true};
 }
 if(Number.isInteger(b.rev)&&b.epoch===room.epoch)me.rev=b.rev;
 const active=room.people.map((p,i)=>[i,p]).filter(([i,p])=>live(p)&&i!==room.host&&p.rev>=0).sort((a,b)=>b[1].rev-a[1].rev);
 if(room.started&&(!live(room.people[room.host])||['transfer','recover'].includes(b.op)&&b.id===room.host)&&active.length){
  const [id,p]=active[0],old=room.people[room.host];
  if(p.rev>=old.rev){room.host=id;room.epoch++;room.people.forEach(m=>{m.rev=-1})}
 }
 return {quick:room.quick,host:room.host,epoch:room.epoch,started:room.started,people:room.people.map(p=>p&&({name:p.name,pk:p.pk,rtc:p.rtc,ready:p.ready,live:live(p),gen:p.gen,rev:p.rev})),signals:me.q.splice(0),ice,sharePath};
}
const server=http.createServer(async(req,res)=>{
 const send=(status,body,type='application/json')=>{res.writeHead(status,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow, noarchive','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"});res.end(body)};
 try{
  const url=new URL(req.url,'http://localhost');
  if(shareToken){
   if(req.method==='GET'&&url.pathname===sharePath){
    const roomCode=url.searchParams.get('room');
    const location=/^\d{6}$/.test(roomCode||'')?'/?room='+roomCode:'/';
    res.writeHead(303,{
     Location:location,
     'Set-Cookie':shareCookie+'='+shareToken+'; Path=/; Secure; HttpOnly; SameSite=Lax',
     'Cache-Control':'no-store',
     'Referrer-Policy':'no-referrer',
     'X-Robots-Tag':'noindex, nofollow, noarchive'
    });
    return res.end();
   }
   const allowed=(req.headers.cookie||'').split(';').some(value=>value.trim()===shareCookie+'='+shareToken);
   if(!allowed)return send(404,'请使用好友发来的《接梗》完整邀请链接。','text/plain');
  }
  if(req.method==='POST'&&url.pathname==='/api'){
   if(!req.headers['content-type']?.startsWith('application/json')||req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)return send(403,'{}');
   let s='';req.setEncoding('utf8');for await(const chunk of req){s+=chunk;if(s.length>50000)return send(413,'{}')}
   const result=api(JSON.parse(s),req.socket.remoteAddress);
   if(result.people&&process.env.HOST==='0.0.0.0'&&/^(localhost|127\.0\.0\.1):/.test(req.headers.host)){
    const nic=Object.values(os.networkInterfaces()).flat().find(x=>!x.internal&&x.family==='IPv4'&&/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(x.address));
    if(nic)result.lan='http://'+nic.address+':'+req.socket.localPort+'/';
   }
   return send(200,JSON.stringify(result));
  }
  const file=url.pathname.slice(1)||'index.html';
  if(req.method!=='GET'||!/^(index\.html|style\.css|(?:game|story|net|ui|qr|nacl)\.js|art\/[0-5]\.(?:jpg|png))$/.test(file))return send(404,'{}');
  const content=await fs.promises.readFile(path.join(root,file));
  send(200,content,({js:'text/javascript',css:'text/css',html:'text/html',jpg:'image/jpeg',png:'image/png'})[file.split('.').pop()]);
 }catch{send(400,'{"error":"请求无效"}')}
});
setInterval(()=>{for(let [k,v] of rooms){if(now()-v.changed>3600000)rooms.delete(k);else if(!v.started)v.people.forEach((p,i)=>{if(p&&i!==v.host&&now()-p.last>60000)v.people[i]=null})}limits.clear()},120000).unref();
if(require.main===module){
 const port=Number(process.env.PORT||8765);
 server.on('error',e=>console.error(e.code==='EADDRINUSE'?'端口已使用，检查之前的窗口，或设置其他 PORT。':e.message));
 server.listen(port,process.env.HOST||'127.0.0.1',()=>{
  console.log('《接梗》六人联机 / 本机打开 http://127.0.0.1:'+port);
  if(process.env.HOST==='0.0.0.0')for(let n of Object.values(os.networkInterfaces()).flat())if(!n.internal&&n.family==='IPv4')console.log('同一 Wi-Fi 手机浏览器打开 http://'+n.address+':'+port);
  console.log('保持此窗口开启。按 Ctrl+C 停止。');
 });
}
module.exports=server;
