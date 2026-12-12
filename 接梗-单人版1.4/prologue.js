(() => {
  const $ = id => document.getElementById(id);
  let stage = 'scene';
  const lines = [
    ['顾晏', '梨最近压力比较大，大家给她一点空间 🙂', '晏', '#b08b6e'],
    ['吴迪', 'cat', '迪', '#6e9c78'],
    ['宋璐', '对的对的', '璐', '#c28e9c'],
    ['黎朝', '。', '黎', '#75878c'],
    ['system'],
    ['顾晏', '她对自己要求太高了。其实没有人说她什么。', '晏', '#b08b6e']
  ];
  let timers = [];
  let viewedScreenshot = false;
  const later = (fn, delay) => timers.push(setTimeout(fn, delay));
  function showDialogue(text, next) {
    stage = next;
    $('prologue-phone').classList.remove('show');
    $('prologue-dim').classList.add('show');
    $('prologue-person').classList.add('show');
    $('prologue-text').textContent = text;
    $('prologue-dialogue').classList.add('show');
  }
  function hideDialogue() {
    $('prologue-dialogue').classList.remove('show');
    $('prologue-person').classList.remove('show');
    $('prologue-dim').classList.remove('show');
  }
  function showPhone() {
    hideDialogue();
    const phone = $('prologue-phone');
    phone.classList.remove('put-down');
    phone.classList.add('show', 'pick-up');
  }
  function showToast() {
    stage = 'toast';
    showPhone();
    $('prologue-profile').classList.remove('show');
    $('prologue-toast').classList.add('show');
  }
  function addLine(line) {
    const log = $('prologue-chat-log');
    if (line[0] === 'system') {
      const notice = document.createElement('div');
      notice.className = 'chat-time';
      const name = document.createElement('button');
      name.type = 'button';
      name.className = 'prologue-name';
      name.textContent = '江梨';
      name.addEventListener('click', e => {
        e.stopPropagation();
        if (stage !== 'chat-ready') return;
        stage = 'profile';
        $('prologue-profile').classList.add('show');
      });
      notice.append(name, document.createTextNode(' 已退出群聊'));
      log.append(notice);
    } else {
      const row = document.createElement('div'); row.className = 'chat-row';
      const avatar = document.createElement('div'); avatar.className = 'chat-avatar';
      avatar.style.background = line[3]; avatar.textContent = line[2];
      const content = document.createElement('div'); content.className = 'chat-content';
      const name = document.createElement('div'); name.className = 'chat-name'; name.textContent = line[0];
      const bubble = document.createElement('div'); bubble.className = 'chat-bubble';
      if (line[1] === 'cat') {
        const picture = document.createElement('img'); picture.src = 'cat-meme.svg';
        picture.alt = '猫咪表情图'; picture.className = 'prologue-cat';
        bubble.append(picture, document.createTextNode('像不像她那天那个表情 xswl'));
      } else bubble.textContent = line[1];
      content.append(name, bubble); row.append(avatar, content); log.append(row);
    }
    log.scrollTop = log.scrollHeight;
  }
  $('start').onclick = () => { $('splash').hidden = true; $('prologue').classList.add('show'); };
  $('prologue-paper').onclick = e => {
    e.stopPropagation(); stage = 'form';
    $('prologue-paper').hidden = true; $('prologue-caption').hidden = true;
    $('prologue-form-screen').classList.add('show');
  };
  $('prologue-form-screen').onclick = () => {
    if (stage !== 'form') return;
    stage = 'lock';
    $('prologue-form-screen').classList.add('put-down');
    later(() => { $('prologue-form-screen').classList.remove('show', 'put-down'); showPhone(); }, 340);
  };
  $('prologue-lock-notice').onclick = e => {
    e.stopPropagation();
    if (stage !== 'lock') return;
    stage = 'chat'; $('prologue-lock').style.display = 'none';
    $('prologue-chat-screen').classList.add('show');
    lines.forEach((line, i) => later(() => {
      if (stage !== 'chat') return;
      addLine(line);
      if (i === lines.length - 1) later(() => { if (stage === 'chat') stage = 'chat-ready'; }, 550);
    }, 250 + i * 950));
  };
  $('prologue-profile-back').onclick = e => {
    e.stopPropagation();
    $('prologue-profile').classList.remove('show'); stage = 'chat-ready';
  };
  $('prologue-screenshot').onclick = e => {
    e.stopPropagation();
    if (stage !== 'profile') return;
    stage = 'image-view'; viewedScreenshot = true;
    $('prologue-image-view').hidden = false;
  };
  $('prologue-image-view').onclick = e => {
    e.stopPropagation();
    if (stage !== 'image-view') return;
    $('prologue-image-view').hidden = true; stage = 'profile';
  };
  $('prologue-screenshot').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('prologue-screenshot').click(); } };
  $('prologue').onclick = e => {
    if (stage === 'profile' && viewedScreenshot && !e.target.closest('#prologue-phone')) {
      $('prologue-phone').classList.add('put-down');
      stage = 'transition';
      later(() => showDialogue('他认得这个空格。', 'space'), 340);
    } else if (stage === 'chat-ready' && !e.target.closest('#prologue-profile')) {
      $('prologue-phone').classList.add('put-down');
      stage = 'transition';
      later(() => showDialogue('她为什么要走？', 'why'), 340);
    } else if (stage === 'why' || stage === 'space') showToast();
    else if (stage === 'toast') {
      $('prologue-toast').classList.remove('show');
      showDialogue('怎么是昨天的消息？', 'yesterday');
      later(() => {
        if (stage !== 'yesterday') return;
        stage = 'fading'; $('prologue-black').classList.add('show');
        later(() => {
          hideDialogue(); $('prologue').classList.remove('show');
          $('prologue-black').classList.remove('show');
          $('intro').classList.add('show'); renderIntroBeat(); stage = 'finished';
        }, 700);
      }, 1000);
    }
  };
})();
