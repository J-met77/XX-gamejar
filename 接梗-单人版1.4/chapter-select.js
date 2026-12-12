// 与剧情和终局共用的聊天气泡。
function buildRows(rows){return rows.map(([name,text])=>{if(name===null)return '<div class="withdrawn-line">'+text+'</div>';const self=name==='沈以';const [initial,color]=foodSpeakers[name]||['？','#888888'];const photo=/^@[^\s]+\.(?:png|jpe?g|webp)$/i.test(text);const nameHtml=self?'':'<div class="chat-name">'+name+'</div>';const inner=photo?'<img class="meal-photo" src="'+text.slice(1)+'" alt="照片">':text;return '<div class="chat-row'+(self?' self':'')+'"><div class="chat-avatar" style="background:'+color+'">'+initial+'</div><div class="chat-content">'+nameHtml+'<div class="chat-bubble">'+inner+'</div></div></div>'}).join('')}

const endingCollection=(()=>{
 const storageKey='jiegeng.endings.v1';
 const keys=['ne','ce','de','te','he','we','be','timeout'];
 let saved=true;
 const unlocked=new Set();
 function read(){
   try{
     const list=JSON.parse(localStorage.getItem(storageKey)||'[]');
     if(Array.isArray(list))for(const key of list)if(keys.includes(key))unlocked.add(key);
   }catch{saved=false}
 }
 read();
 const style=document.createElement('style');
 style.textContent=`
 .splash button.secondary{margin-left:12px;background:#12282699;color:#e9e4d7;border:1px solid #e4decb66}
 #ending-gallery{width:min(680px,94vw);max-height:90dvh;overflow:auto;background:#172821;color:#f2eddf;padding:clamp(16px,4vw,34px);border:1px solid #586f60;border-radius:12px}
 #ending-gallery::backdrop{background:#091410da}
 #ending-gallery header{display:flex;align-items:center;justify-content:space-between;gap:10px}
 #ending-gallery h2{font:25px serif;margin:0}
 #ending-gallery output{font:15px system-ui;color:#d6c59d;margin-right:auto}
 #ending-gallery button{background:transparent;color:inherit;border:1px solid #587163;padding:8px 14px;cursor:pointer;border-radius:6px}
 #ending-slots{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:22px}
 #ending-slots button{padding:16px;text-align:left;background:#243e33}
 #ending-slots button:disabled{background:#192e26;color:#85958b;border-color:#35493e;cursor:default}
 #ending-slots button:enabled:hover{background:#325544}
 #ending-slots small{display:block;font:12px system-ui;color:#b5beae;margin-bottom:7px}
 #ending-slots b{font:19px serif}
 #ending-gallery [hidden]{display:none}
 #ending-replay{font:16px/1.9 system-ui;white-space:pre-line}
 #ending-replay h3{color:#e7d3a1;font:23px serif}
 #ending-replay blockquote{margin:20px 0;padding-left:16px;border-left:2px solid #6a8c76;color:#ccd8ce}
 #ending-storage-note{font:13px system-ui;color:#e9c995}
 @media(max-width:420px){#ending-slots button{padding:12px}#ending-slots b{font-size:16px}}
 `;
 document.head.append(style);
 const gallery=document.createElement('dialog');
 gallery.id='ending-gallery';
 gallery.setAttribute('aria-labelledby','gallery-title');
 gallery.innerHTML='<header><h2 id="gallery-title">结局收集</h2><output></output><button type="button">关闭</button></header><p id="ending-storage-note" hidden>浏览器无法保存进度，本次解锁仅在当前页面有效。</p><div id="ending-slots"></div><article id="ending-replay" hidden></article>';
 document.body.append(gallery);
 const slots=$('ending-slots'),detail=$('ending-replay'),close=gallery.querySelector('button');
 function list(){
   read();slots.replaceChildren();slots.hidden=false;detail.hidden=true;close.textContent='关闭';
   $('ending-storage-note').hidden=saved;
   gallery.querySelector('output').textContent=unlocked.size+' / '+keys.length;
   keys.forEach((key,i)=>{
     const item=document.createElement('button'),label=document.createElement('small'),title=document.createElement('b');
     item.type='button';item.disabled=!unlocked.has(key);
     label.textContent='0'+(i+1)+(item.disabled?'':'　'+(key==='timeout'?'???':key.toUpperCase()));
     title.textContent=item.disabled?'未解锁':ENDINGS[key].title;
     item.append(label,title);slots.append(item);
     item.onclick=()=>{
       if(!unlocked.has(key))return;
       const data=ENDINGS[key];detail.replaceChildren();slots.hidden=true;detail.hidden=false;close.textContent='返回';
       for(const [tag,text] of [['h3',data.title],...data.body.map(t=>['p',t]),['blockquote',data.mono.join('\n')]]){
         const el=document.createElement(tag);el.textContent=text;detail.append(el);
       }
       gallery.scrollTop=0;close.focus();
     };
   });
 }
 close.onclick=()=>detail.hidden?gallery.close():list();
 gallery.oncancel=e=>{if(!detail.hidden){e.preventDefault();list()}};
 function open(){list();gallery.showModal();gallery.scrollTop=0}
 $('chapter-open').onclick=open;
 $('ending-back').hidden=false;$('ending-back').textContent='结局收集';$('ending-back').onclick=open;
 $('ending-restart').textContent='再试一次';
 function unlock(key){
   if(!keys.includes(key))return false;
   read();unlocked.add(key);
   try{localStorage.setItem(storageKey,JSON.stringify([...unlocked]));saved=true}catch{saved=false}
   return saved;
 }
 return {unlock};
})();

// 只在沉默结局的下一次加载使用，刷新普通页面不会误进剧情。
const returnToInvitation='jiegeng.invitation.once';
function repeatInvitation(){
 try{sessionStorage.setItem(returnToInvitation,'1')}catch{return false}
 location.reload();
 return true;
}
try{
 if(sessionStorage.getItem(returnToInvitation)==='1'){
   sessionStorage.removeItem(returnToInvitation);
   $('splash').hidden=true;
   $('intro').classList.add('show');
   startChatSequence();
 }
}catch{}
