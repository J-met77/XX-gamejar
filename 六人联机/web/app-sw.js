'use strict';
self.addEventListener('fetch', event => {
  if (event.request.mode !== 'navigate') return;
  event.respondWith(fetch(event.request).catch(() => new Response(
    '《接梗》需要联网才能开房或加入。恢复网络后，请重新打开应用。',
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
  )));
});
