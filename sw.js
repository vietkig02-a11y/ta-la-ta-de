// Lưu đệm tài nguyên trên trang GitHub: ảnh có mã băm (?h=) và mã nguồn có số phiên bản (?v=) không bao giờ đổi nội dung
// → lấy thẳng từ bộ đệm (lần sau vào game gần như tức thì, chơi được cả khi mất mạng).
// Các tệp không có mã phiên bản (index.html, manifest.json, meta.json…) luôn hỏi mạng trước, mất mạng mới dùng bản đệm.
const CACHE = 'tld-v1';
let trimmed = '';
// dọn bộ đệm: bỏ mã nguồn của các phiên bản cũ và ảnh đã có bản mới hơn (keys() trả theo thứ tự lưu, bản sau là bản mới)
async function trim(c, v) {
  const last = new Map();
  for (const k of await c.keys()) {
    const u = new URL(k.url), q = u.searchParams, w = q.get('v') || '';
    if (q.has('t') || q.has('g')) await c.delete(k);
    else if (/^\d{6}$/.test(w)) { if (w !== v) await c.delete(k); }
    else if (w || q.has('h')) { const o = last.get(u.pathname); if (o) await c.delete(o); last.set(u.pathname, k); }
  }
  // ảnh, âm thanh của bản cũ mà bản này không còn dùng: xóa cho nhẹ máy
  const r = await fetch('assets/manifest.json?v=' + v).catch(() => null), m = r && r.ok ? await r.json().catch(() => null) : null; if (!m || !m.images || !m.packs) return;
  const con = new Set([...m.images, ...m.packs.map(p => p.src), ...(m.le || [])]);
  for (const k of await c.keys()) { const p = new URL(k.url).pathname.split('/assets/')[1]; if (!p || con.has(p) || !/\.(webp|avif|jpg|png|mp3|ogg|wav|bin)$/.test(p) || (/^(tiny|mounts|pets|sfx|me|lang|fonts|lib)\//.test(p) && !/^mounts\/m[or]_/.test(p) && !(m.le && /^(tiny|mounts|pets)\//.test(p)))) continue; await c.delete(k); }
}
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || /[?&][tg]=/.test(url.search)) return;
  const immutable = /[?&](h|v)=/.test(url.search), v = url.searchParams.get('v');
  if (v && v !== trimmed && /\/js\/(main|game)\.js$/.test(url.pathname)) { trimmed = v; e.waitUntil(caches.open(CACHE).then(c => trim(c, v)).catch(() => {})); }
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
