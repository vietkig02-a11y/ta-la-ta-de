// Lưu đệm tài nguyên trên trang GitHub: ảnh có mã băm (?h=) và mã nguồn có số phiên bản (?v=) không bao giờ đổi nội dung
// → lấy thẳng từ bộ đệm (lần sau vào game gần như tức thì, chơi được cả khi mất mạng).
// Các tệp không có mã phiên bản (index.html, manifest.json, meta.json…) luôn hỏi mạng trước, mất mạng mới dùng bản đệm.
const CACHE = 'tld-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  const immutable = /[?&](h|v)=/.test(url.search);
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    if (immutable) {
      const hit = await c.match(req); if (hit) return hit;
      const r = await fetch(req); if (r.ok) c.put(req, r.clone()); return r;
    }
    try { const r = await fetch(req); if (r.ok) c.put(req, r.clone()); return r; }
    catch (err) { const hit = await c.match(req); if (hit) return hit; throw err; }
  })());
});
