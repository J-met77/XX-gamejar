const cachePrefix = 'jiegeng:' + self.registration.scope + ':'
const cacheName = cachePrefix + '__VERSION__'
const gameFiles = __GAME_FILES__
const entry = new URL('index.html', self.registration.scope).href
const urls = new Set(gameFiles.map(path => new URL(path, self.registration.scope).href))

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll([...urls].map(url => new Request(url, {cache: 'reload'})))))
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(cachePrefix) && name !== cacheName) await caches.delete(name)
    }
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const {request} = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  url.search = ''
  const key = url.href === self.registration.scope && request.mode === 'navigate' ? entry : url.href
  if (!urls.has(key)) return
  event.respondWith((async () => {
    const cache = await caches.open(cacheName)
    return await cache.match(key) || fetch(request)
  })())
})
