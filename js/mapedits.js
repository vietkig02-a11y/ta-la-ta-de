// CHỈNH TAY BẢN ĐỒ ONLINE (trình sửa: mapedit.html): ô chặn / ô đi được vẽ tay + mô hình thêm vào hoặc ẩn đi + viền
//  · Bản đang sửa trên máy này: localStorage 'tld_me_<mã bản đồ>' { v, t (lúc sửa), np, tm, cw, ch, e: ảnh PNG (đỏ = chặn, xanh lá = đi được), props, hide, ol }
//  · Bản đã đăng cho mọi người: assets/me/<mã>.json (ô nén thành dãy đoạn: r) · danh mục assets/me/ds.json { v: { <mã>: [phiên bản, có mô hình hay viền] } }
//    Trình sửa tự đăng thẳng lên kho game khi chủ game đã bật "Tự lưu vào game" (medang.js)
//  · Hai bản cùng có thì bản sửa sau được dùng
import { KIN } from './hk.js?v=688513';
import { colReset } from './olcol.js?v=688513';
import { navReset } from './olnav.js?v=688513';

export const ME_KEY = id => 'tld_me_' + id, ME_DIR = 'assets/me/';
export const bam = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
let DS = null; const PUB = new Map(), CHO = new Map();
export const danhMuc = () => DS;
const cucBo = id => { try { const s = localStorage.getItem(ME_KEY(id)); return s ? JSON.parse(s) : null; } catch (e) { return null; } };
// bản có hiệu lực: sửa sau thắng; bản cũ trong máy chưa ghi giờ mà giống hệt bản đã đăng thì dùng bản đã đăng
export function mapEdit(id) { const L = cucBo(id), P = PUB.get(id) || null; if (!L || !P) return L || P; if (L.t) return (P.t || 0) >= L.t ? P : L; return P.g === bam(L.e || '') ? P : L; }

// ---------- NÉN Ô: dãy đoạn (giá trị 0/1/2, độ dài) ghi dạng số độ dài đổi, base64 ----------
export function nenO(a) { const B = []; for (let i = 0; i < a.length;) { const v = a[i]; let n = 1; while (i + n < a.length && a[i + n] === v) n++; let q = n * 4 + v; while (q > 127) { B.push(q % 128 + 128); q = Math.floor(q / 128); } B.push(q); i += n; } let s = ''; for (let i = 0; i < B.length; i += 8192) s += String.fromCharCode(...B.slice(i, i + 8192)); return btoa(s); }
export function giaiO(r, n) { const a = new Uint8Array(n), s = atob(r); let p = 0; for (let i = 0; i < s.length && p < n;) { let q = 0, k = 1, c; do { c = s.charCodeAt(i++); q += (c & 127) * k; k *= 128; } while (c > 127); const v = q % 4, m = Math.floor(q / 4); if (v) a.fill(v, p, p + m); p += m; } return a; }
// bản sửa trong máy → bản đăng
export function goi(S, a) { const P = { v: 2, t: S.t || Date.now(), np: S.np, ...(S.tm ? { tm: S.tm } : {}), cw: S.cw, ch: S.ch, ...(S.e ? { g: bam(S.e) } : {}), ...(a && a.some(v => v) ? { r: nenO(a) } : {}) }; if (S.props && S.props.length) P.props = S.props; if (S.hide && S.hide.length) P.hide = S.hide; if (S.ol) P.ol = S.ol; return P; }

// giải ảnh ô chỉnh tay → mảng 0/1/2
const grids = {};
export function decodeEdit(E) {
  return new Promise(res => {
    if (E && E.r) return res({ cw: E.cw, ch: E.ch, a: giaiO(E.r, E.cw * E.ch) }); if (!E || !E.e) return res(null);
    const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = E.cw; c.height = E.ch; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; g.drawImage(im, 0, 0);
      const d = g.getImageData(0, 0, E.cw, E.ch).data, a = new Uint8Array(E.cw * E.ch);
      for (let k = 0; k < a.length; k++) if (d[k * 4 + 3] > 127) a[k] = d[k * 4] > 127 ? 1 : d[k * 4 + 1] > 127 ? 2 : 0;
      res({ cw: E.cw, ch: E.ch, a }); };
    im.onerror = () => res(null); im.src = E.e; });
}
export function encodeEdit(a, cw, ch) {
  const c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d'), I = g.createImageData(cw, ch);
  for (let k = 0; k < a.length; k++) if (a[k]) { I.data[k * 4] = a[k] === 1 ? 255 : 0; I.data[k * 4 + 1] = a[k] === 2 ? 255 : 0; I.data[k * 4 + 3] = 255; }
  g.putImageData(I, 0, 0); return c.toDataURL('image/png');
}
function load(id) { const E = mapEdit(id); if (!E || !(E.e || E.r)) { if (grids[id]) { delete grids[id]; colReset(id); navReset(id); } return Promise.resolve(); } return decodeEdit(E).then(G => { if (G) { G.tm = E.tm; grids[id] = G; colReset(id); navReset(id); } }); }
// ---------- BẢN ĐÃ ĐĂNG ----------
export function taiDang(id) { const q = DS && DS[id]; if (!q) return Promise.resolve(null); if (PUB.has(id)) return Promise.resolve(PUB.get(id)); if (CHO.has(id)) return CHO.get(id); const p = fetch(ME_DIR + id + '.json?v=' + q[0]).then(r => r.ok ? r.json() : null).catch(() => null).then(async j => { CHO.delete(id); if (j) { PUB.set(id, j); await load(id); } return j; }); CHO.set(id, p); return p; }
export const meSan = fetch(ME_DIR + 'ds.json?t=' + Math.floor(Date.now() / 60000), { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null).then(j => { DS = (j && j.v) || {}; const g = KIN.__tldGame, id = g && g.scene && g.scene.id; for (const k in DS) if (DS[k][1] || k === id) taiDang(k); return DS; });
KIN.__mapEditPre = id => { if (DS) taiDang(id); };   // vừa sang bản đồ: tải bản sửa của nó (màn tải còn che)
try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('tld_me_')) load(k.slice(7)); } } catch (e) {}
KIN.__mapEditGrid = (scene, cw, ch) => { const G = grids[scene.id]; return G && G.cw === cw && G.ch === ch && !(scene.def && scene.def.tileMap && G.tm !== scene.def.tileMap) ? G.a : null; };
KIN.__mapEditOl = id => { const E = mapEdit(id); return (E && E.ol) || null; };   // viền tự chọn trong trình sửa
KIN.__mapEditProps = id => { const E = mapEdit(id); return E && ((E.props && E.props.length) || (E.hide && E.hide.length)) ? E : null; };
