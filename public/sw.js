const CACHE_NAME = 'study-tracker-shell-v2'

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        cache.addAll(
          ['./', './index.html', './favicon.svg'].map(
            (path) => new Request(path, { cache: 'no-cache' }),
          ),
        ),
      )
      .catch(() => undefined)
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return

  const url = new URL(req.url)
  // Only cache same-origin static assets & navigation; never intercept Supabase API calls
  if (url.origin !== self.location.origin) return

  // HTML navigation: network-first bypassing HTTP max-age cache so updates arrive immediately
  if (req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/')) {
    event.respondWith(
      fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' })
        .then((res) => {
          if (res.ok) {
            const copy = res.clone()
            void caches.open(CACHE_NAME).then((cache) => cache.put(req.url, copy))
          }
          return res
        })
        .catch(() =>
          caches
            .match(req.url)
            .then((cached) => cached || caches.match('./index.html')),
        ),
    )
    return
  }

  // Hashed Vite JS/CSS chunks & icons: cache-first with background fill
  if (url.pathname.includes('/assets/') || url.pathname.endsWith('.svg')) {
    event.respondWith(
      caches.match(req).then(
        (cached) =>
          cached ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone()
              void caches.open(CACHE_NAME).then((cache) => cache.put(req, copy))
            }
            return res
          }),
      ),
    )
  }
})
