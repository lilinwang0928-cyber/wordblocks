/* 單字練習室：離線快取。網頁與探索館資料先抓最新版；Kokoro 錄音檔聽過就存起來。一點通積木仍需連網。 */
const CACHE = 'wordblocks-v31';
const CORE = ['./', './index.html', './morph.html', './chunk.html', './chunk-data.js', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-180.png', './icons/icon-32.png'];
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
    const key = u.pathname.endsWith('morph.html') ? './morph.html' : u.pathname.endsWith('chunk.html') ? './chunk.html' : './index.html';
    e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(key, cp)); return r; })
      .catch(() => caches.match(key)));
  } else if (u.pathname.endsWith('.json')) {
    // 探索館資料：先抓最新版，連不上才用快取
    e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); return r; })
      .catch(() => caches.match(e.request)));
  } else if (u.pathname.includes('/audio/')) {
    // Kokoro 錄音：檔名固定，聽過一次就存起來
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); } return res; })));
  } else {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
  }
});
