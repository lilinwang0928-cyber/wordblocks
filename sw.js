/* 單字練習室：離線快取（網頁本體與圖示）。一點通積木與 Kokoro 語音仍需連網。 */
const CACHE = 'wordblocks-v7';
const CORE = ['./', './index.html', './morph.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-180.png', './icons/icon-32.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const isPage = e.request.mode === 'navigate' || /\/$|\.html$/.test(u.pathname);
  if (isPage) {
    // 網頁：先抓最新版，連不上才用快取（練習室、變形記各自存）
    const key = u.pathname.endsWith('morph.html') ? './morph.html' : './index.html';
    e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(key, cp)); return r; })
      .catch(() => caches.match(key)));
  } else {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
  }
});
