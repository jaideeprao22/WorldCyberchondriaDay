// Cache only immutable public resources and clean, query-free site routes.
const VERSION = "3171cee430ce6e33"
const FILES = [
  "",
  "assets/class.css",
  "assets/class.js",
  "assets/fonts/dm-sans.woff2",
  "assets/fonts/newsreader-italic.woff2",
  "assets/fonts/newsreader.woff2",
  "assets/fonts/plex-mono.woff2",
  "assets/heart-1254.webp",
  "assets/heart-480.webp",
  "assets/heart-800.webp",
  "assets/home.css",
  "assets/home.js",
  "assets/mark.svg",
  "assets/note.css",
  "assets/note.js",
  "assets/open.js",
  "assets/practice.css",
  "assets/practice.js",
  "assets/print.css",
  "assets/print.js",
  "assets/site.css",
  "assets/visit.svg",
  "class/",
  "note/",
  "practice/",
  "print/",
  "privacy/"
]
const scope = self.registration.scope
const prefix = 'wcd-' + scope + '-'
const nameOfCache = prefix + VERSION
const publicFiles = new Set(FILES.map(path => new URL(path, scope).href))

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(nameOfCache)
    await cache.addAll([...publicFiles].map(url => new Request(url, {
      cache: 'reload', credentials: 'omit', referrerPolicy: 'no-referrer'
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
      return await caches.match(url.href, { cacheName: nameOfCache }) || response
    } catch {
      const saved = await caches.match(url.href, { cacheName: nameOfCache })
      return saved || Response.error()
    }
  })())
})
