(() => {
  const $ = id => document.getElementById(id);
  const phone = $('intro-phone');
  const chat = $('chat-log');
  const tip = document.createElement('div');
  tip.className = 'guide-tip'; tip.hidden = true; phone.append(tip);
  const panel = document.createElement('div'); panel.className = 'guide-panel';
  panel.innerHTML = '<div class="guide-panel-head"><b>保存记录</b><button type="button" aria-label="返回聊天">返回</button></div><div class="guide-list"></div>';
  phone.append(panel);
  panel.querySelector('button').onclick = () => panel.classList.remove('show');
  $('guide-records').onclick = e => { e.stopPropagation(); renderRecords(); panel.classList.add('show'); };
  const records = [];
  Object.assign(evidence,{
    E01:{t:'E01 · 校医室小票',d:'校医室小票上的日期是 9 月 6 日。'},
    E02:{t:'E02 · 申请表一角',d:'餐盘旁对折的纸上露出日期 9 月 18 日。'},
    E03:{t:'E03 · 带饭',d:'顾晏：她每顿都这样。我给她带过饭，她不要。'},
    E04:{t:'E04 · 内耗',d:'顾晏：没什么，她最近有点内耗，敏感期，新来的多担待 🙂',tag:'guyan'},
    E05:{t:'E05 · 十点半',d:'顾晏：谁不见人了，我十点半就到啦。前面拷课件那阵没赶上，下午展示我可看全了 🙂',tag:'guyan'}
  });
  let firstCapturePrompt = false;
  let resume = null;
  let waitingForTap = false;
  function updateCount() {
    $('guide-count').hidden = !records.length;
    $('guide-count').textContent = String(records.length);
  }
  function saveMessage(bubble) {
    const row = bubble.closest('.chat-row');
    if (!row) return;
    if (resume && !bubble.textContent.includes('新人进来了！！沈以，快爆照！')) return;
    const who = row.querySelector('.chat-name')?.textContent || '沈以';
    const content = bubble.textContent.trim() || '[图片]';
    if (!records.some(r => r.type === 'message' && r.who === who && r.content === content)) {
      records.push({type:'message',who,content,time:$('phone-status-time').textContent});
      updateCount();
    }
    if(who==='顾晏'&&content.includes('我给她带过饭，她不要'))collectEvidenceId('E03');
    if(who==='顾晏'&&content.includes('我十点半就到啦'))collectEvidenceId('E05');
    bubble.classList.add('guide-saved');
    if (resume) {
      waitingForTap = true;
      tip.innerHTML = '已记住这句话。<br><button type="button">点击空白处继续</button>';
      tip.hidden = false;
      tip.querySelector('button').onclick = e => { e.stopPropagation(); continueChat(); };
    }
  }
  function continueChat() {
    if (!waitingForTap || !resume) return;
    tip.hidden = true; waitingForTap = false;
    const next = resume; resume = null; next();
  }
  window.beginNewPlayerGuide = next => {
    resume = next;
    tip.innerHTML = '长按这条消息，记住这句话。<br>电脑端可右键。';
    tip.hidden = false;
  };
  chat.addEventListener('contextmenu', e => {
    const bubble = e.target.closest('.chat-bubble');
    if (!bubble) return;
    e.preventDefault(); saveMessage(bubble);
  });
  let hold = null, holdStart = null;
  chat.addEventListener('pointerdown', e => {
    const bubble = e.target.closest('.chat-bubble');
    if (!bubble || e.pointerType === 'mouse') return;
    holdStart = {x:e.clientX,y:e.clientY};
    hold = setTimeout(() => { hold = null; saveMessage(bubble); }, 600);
  });
  chat.addEventListener('pointermove', e => {
    if (hold && holdStart && Math.hypot(e.clientX-holdStart.x,e.clientY-holdStart.y)>12) { clearTimeout(hold); hold=null; }
  });
  for (const type of ['pointerup','pointercancel','scroll']) chat.addEventListener(type, () => { if(hold)clearTimeout(hold); hold=null; });
  phone.addEventListener('click', e => { if (waitingForTap && !e.target.closest('.guide-tip,.chat-row,.guide-toolbar')) continueChat(); });
  function showCaptureTip() {
    if ($('meal-view').querySelector('.guide-photo-help')) return;
    const view = $('meal-view');
    const hint = document.createElement('div'); hint.className = 'guide-photo-help';
    hint.textContent = firstCapturePrompt?'':'可以截图留存当前照片。';firstCapturePrompt=true;
    const button = document.createElement('button'); button.type = 'button';
    button.textContent = '截图'; button.setAttribute('aria-label','截取放大的照片');
    button.onclick = e => {
      e.stopPropagation();
      const image = $('meal-enlarged');
      if(!image.complete||!image.naturalWidth){button.textContent='请稍后重试';return}
      if(image.src.endsWith('/jiangli-meal.png')){
        collectEvidenceId('E01');collectEvidenceId('E02');
      }
      records.push({type:'photo',time:$('phone-status-time').textContent,src:image.src});
      updateCount(); hint.textContent = '照片已保存。';
      button.remove();
    };
    button.style.position='static'; hint.append(button); view.append(hint);
    view.addEventListener('close', () => hint.remove(), {once:true});
  }
  const mealView = $('meal-view');
  new MutationObserver(() => {
    if (mealView.open) showCaptureTip();
  }).observe(mealView, {attributes:true,attributeFilter:['open']});
  $('guide-camera').onclick = e => {
    e.stopPropagation();
    if(introMode==='withdraw-preview'&&performance.now()>=withdrawUntil)expireWithdrawal();
    const source = !$('phone-lock').hidden ? $('phone-lock') :
      !chat.hidden ? chat : $('contacts-list');
    const clone = source.cloneNode(true);
    if(introMode==='withdraw-preview'){
      const fragment=source===chat?$('withdraw-live'):source.querySelector('p');
      const bounds=fragment?.getBoundingClientRect(),area=source.getBoundingClientRect();
      if(bounds&&bounds.height>0&&bounds.top>=area.top&&bounds.bottom<=area.bottom&&
         !panel.classList.contains('show')&&fragment.textContent.includes(withdrawFragment)&&performance.now()<withdrawUntil){
        collectEvidenceId('E07');
      }
    }
    if(source===chat){
      const area=chat.getBoundingClientRect();
      Array.from(chat.children).forEach((row,i)=>{
        const box=row.getBoundingClientRect();
        if(box.bottom<=area.top||box.top>=area.bottom)clone.children[i].hidden=true;
      });
      Array.from(clone.children).filter(row=>row.hidden).forEach(row=>row.remove());
    }
    clone.removeAttribute('id');
    clone.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
    records.push({type:'snapshot',time:$('phone-status-time').textContent,html:clone.outerHTML});
    updateCount();
  };
  function renderRecords() {
    const list = panel.querySelector('.guide-list'); list.replaceChildren();
    if (!records.length) { list.textContent = '还没有保存的记录。'; return; }
    records.forEach(r => {
      const item = document.createElement('div'); item.className = 'guide-item';
      const meta = document.createElement('small'); meta.textContent = r.time + ' · ' + (r.type==='message'?'聊天收藏':'截图');
      item.append(meta);
      if (r.type==='message') { const p=document.createElement('div');p.textContent=r.who+'：'+r.content;item.append(p); }
      else if (r.type==='photo') { const image=document.createElement('img');image.src=r.src;image.className='guide-photo-record';image.alt='保存的照片';item.append(image); }
      else { const shot=document.createElement('div');shot.className='guide-snapshot';shot.innerHTML=r.html;shot.style.overflowY='auto';
        const lock=shot.querySelector('.phone-lock');
        if(lock){lock.style.cssText='height:auto;padding:6px';lock.querySelector('.lock-time').style.fontSize='18px';lock.querySelector('.lock-notice').style.padding='8px';}
        item.append(shot); }
      list.append(item);
    });
  }
})();
