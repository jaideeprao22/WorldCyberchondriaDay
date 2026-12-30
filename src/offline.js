// Cache only public resources and clean, query-free site routes.
const VERSION = /* version */
const FILES = /* files */
const scope = self.registration.scope
const prefix = 'wcd-' + scope + '-'
const nameOfCache = prefix + VERSION
const publicFiles = new Set(FILES.map(path => new URL(path, scope).href))
// One image per scene is enough for the offline edition. Do not make phones
// download an extra set of wide images just to prepare the offline cache.
const offlineCopy = url => /\/art\/[^/]+\.webp$/.test(url) && !url.endsWith('-sm.webp')
  ? url.replace(/\.webp$/, '-sm.webp') : url
const essentials = [...publicFiles].filter(url => offlineCopy(url) === url)

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(nameOfCache)
    await cache.addAll(essentials.map(url => new Request(url, {
      cache: 'no-cache', mode: 'same-origin', credentials: 'same-origin', referrerPolicy: 'no-referrer'
    })))
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    await Promise.all(names.filter(name => name.startsWith(prefix) && name !== nameOfCache)
      .map(name => caches.delete(name)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return
  const url = new URL(event.request.url)
  if (!url.href.startsWith(scope) || url.search) return
  if (event.request.mode === 'navigate') {
    url.pathname = url.pathname.replace(/index\.html$/, '').replace(/\/?$/, '/')
  }
  if (!publicFiles.has(url.href)) return
  event.respondWith((async () => {
    try {
      const response = await fetch(event.request)
      if (response.ok || response.redirected) return response
      return await caches.match(offlineCopy(url.href), { cacheName: nameOfCache }) || response
    } catch {
      const saved = await caches.match(offlineCopy(url.href), { cacheName: nameOfCache })
      return saved || Response.error()
    }
  })())
})
