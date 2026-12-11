const cachePrefix = 'jiegeng:' + self.registration.scope + ':'
const cacheName = cachePrefix + 'e3f2083b281abe1e'
const gameFiles = ["aftermath-scene.js", "archaeology-flow.js", "assignment-scene.js", "cafeteria.webp", "campus-map.webp", "chapter-select.js", "chat.js", "classroom.jpg", "dorm-corridor-rain.webp", "dorm-corridor.webp", "dorm-lobby.webp", "food-scene.js", "game.css", "generated_images/exec-08d09365-6580-4fc2-953b-32c4e698fde9.webp", "generated_images/exec-59831ceb-ec96-449f-ab3b-3edc9107e172.webp", "hallway-bulletin.webp", "icon-180.png", "icon-192.png", "icon-512.png", "index.html", "investigation-flow.js", "jiangli-meal.webp", "library-corner.webp", "library.webp", "manifest.webmanifest", "mobile.css", "night-and-showcase.js", "opening.webp", "pwa.js", "sticker-shen.webp", "stickers/005.gif", "stickers/017.png", "stickers/018.png", "stickers/030.gif", "stickers/033.png", "stickers/035.png", "stickers/106.gif", "stickers/112.png", "stickers/257.png", "stickers/267.webp", "wudi-meal.webp", "\u5bbf\u7ba1.webp", "\u6c88\u4ee5.webp"]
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
