(() => {
  const lock = document.querySelector('#phone-lock .lock-notice');
  const toast = document.getElementById('wechat-toast');
  let pending = null;
  let serial = 0;
  window.queueLockNoticeAdvance = (callback, delay) => {
    const id = ++serial;
    const run = () => {
      if (!pending || pending.id !== id) return;
      pending = null;
      callback();
    };
    pending = {id, run};
    setTimeout(run, delay);
  };
  lock.setAttribute('role', 'button');
  lock.setAttribute('tabindex', '0');
  lock.style.cursor = 'pointer';
  lock.addEventListener('click', e => {
    if (!pending || document.getElementById('phone-lock').hidden) return;
    e.stopPropagation(); pending.run();
  });
  lock.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault(); lock.click();
  });
  toast.setAttribute('role', 'button');
  toast.setAttribute('tabindex', '0');
  toast.style.cursor = 'pointer';
  toast.addEventListener('click', e => {
    if (toast.hidden) return;
    e.stopPropagation();
    const who = toast.querySelector('.toast-copy b')?.textContent?.trim();
    const target = {'江梨':'contact-jiangli','吴迪':'contact-wudi','顾晏':'contact-guyan','宋璐':'contact-song','黎朝':'contact-lichao'}[who];
    toast.hidden = true;
    if (typeof showContacts === 'function') showContacts();
    if (target) document.getElementById(target)?.click();
  });
  toast.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault(); toast.click();
  });
})();
