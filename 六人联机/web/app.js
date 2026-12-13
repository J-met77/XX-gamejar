'use strict';
let installPrompt;
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installPrompt = event;
});

function isInstalled() {
  return navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
}

function mobileInstallEnabled() {
  return !isInstalled() && location.protocol === 'https:' &&
    !navigator.userAgent.includes('JieGengMobile/') &&
    !!document.querySelector('link[rel="manifest"]');
}

async function installJiegeng() {
  if (installPrompt) {
    const prompt = installPrompt;
    installPrompt = null;
    await prompt.prompt();
    return;
  }
  const apple = /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  popup('安装到手机桌面', apple
    ? '<p>请用 Safari 打开，点「分享」→「添加到主屏幕」。如果看到「作为网页 App 打开」，请开启它。</p><p>第一次从图标打开时，如出现邀请框，粘贴朋友发来的完整链接即可。</p>'
    : '<p>在 Chrome 中打开，点右上角菜单，选择「安装应用」或「添加到主屏幕」。</p>');
}

const formInvite = document.querySelector('#open-invite');
if (formInvite) {
  formInvite.addEventListener('submit', event => {
    event.preventDefault();
    const input = document.querySelector('#invite-link');
    const error = document.querySelector('#invite-error');
    const raw = input.value.trim();
    try {
      const link = new URL(raw.match(/https:\/\/[^\s]+/)?.[0] || raw, location.origin);
      if (link.origin !== location.origin || !/^\/play\/[a-f0-9]{48}$/.test(link.pathname)) throw Error();
      location.assign(link.pathname + link.search);
    } catch {
      error.hidden = false;
      error.textContent = '请粘贴同一站点的完整邀请链接。';
    }
  });
}

if (location.protocol === 'https:' && 'serviceWorker' in navigator &&
    !navigator.userAgent.includes('JieGengMobile/')) {
  navigator.serviceWorker.register('/app-sw.js').catch(() => {});
}
