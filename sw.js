// دفتر الآجل — service worker
// بيخزّن هيكل الصفحة بس (HTML + الأيقونات + المانيفست) عشان تفتح بسرعة ومن غير نت.
// أي طلب على Supabase أو على أي دومين تاني بيعدّي على الشبكة ومش بيتخزن أبدًا.
const CACHE = 'fursan-shell-v2';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  // بيانات Supabase: شبكة دايمًا، ولا تخرين ولا تدخّل
  if (/(^|\.)supabase\.(co|io|in)$/.test(u.hostname)) return;
  // أي دومين برّه (خطوط، CDN): شبكة بس
  if (u.origin !== self.location.origin) return;
  e.respondWith(
    fetch(req)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(req).then(hit => hit || caches.match('./index.html')))
  );
});
