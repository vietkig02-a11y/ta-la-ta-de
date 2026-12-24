// ============================================================
// NGOẠI TRANG (bản Online)
//  1) THẦN BINH LƠ LỬNG sau lưng: mỗi nhân vật một món riêng, chính đạo / ma đạo khác nhau (assets/ol_vk.webp, 6 cột × 2 hàng)
//     trễ nhịp theo bước chạy, bay lên trước khi thi triển, hào quang theo cấp cường hóa của vũ khí
//  2) TRANG PHỤC THEO ĐỒ: Y phục nhuộm áo, Hạ y nhuộm váy / quần, Đai lưng nhuộm đai và viền; phẩm Huyền trở lên có hoa văn thêu
//     (trọng số vùng vải: assets/hc_<hm|hf>_<mã>.webp, dựng một lần khi đổi đồ, chia nhỏ để không khựng)
// ============================================================
import { assets, gfx } from './core.js?v=107756';
import { atlases } from './entities.js?v=107756';
import { Atlas } from './sprites.js?v=107756';
import { olBranch } from './oldata.js?v=107756';
import { ogState, ofTier, OF_TCOL, OG_MAT } from './olgear.js?v=107756';
import { RigAtlas } from './olkhung.js?v=107756';

const CLS = ['tadiem', 'nguykhisuong', 'tantamtu', 'covandao', 'duchongnhan', 'tadaouan'];
const CW = 224, CH = 288, now = () => performance.now() / 1000;
// kiểu: st = dựng nghiêng sau vai · pair = hai chiếc hai bên · halo = vầng sau đầu · float = lơ lửng cạnh vai; h = cao trên màn hình
export const VK = {
  tadiem: { p: { n: 'Kim Long Hoàn', k: 'halo', h: 128, y: -66, v: 0.45, col: [255, 205, 90] }, m: { n: 'Ma Long Cốt Hoàn', k: 'halo', h: 128, y: -66, v: -0.45, col: [170, 90, 255] } },
  nguykhisuong: { p: { n: 'Vấn Đạo Tiên Kiếm', k: 'st', h: 126, col: [120, 205, 255] }, m: { n: 'Huyết Ma Cự Kiếm', k: 'st', h: 122, col: [255, 60, 60] } },
  tantamtu: { p: { n: 'Đào Hoa Song Nhận', k: 'float', h: 78, col: [255, 160, 200] }, m: { n: 'Bỉ Ngạn Liêm', k: 'st', h: 124, col: [235, 40, 70] } },
  covandao: { p: { n: 'Tinh Hà Cung', k: 'st', h: 112, col: [130, 170, 255] }, m: { n: 'Hắc Tinh Luân', k: 'halo', h: 84, col: [160, 80, 255] } },
  duchongnhan: { p: { n: 'Phượng Hoàng Trượng', k: 'st', h: 124, col: [255, 150, 60] }, m: { n: 'Nghiệp Hỏa Liên Đăng', k: 'float', h: 78, col: [190, 90, 255] } },
  tadaouan: { p: { n: 'Huyền Băng Cổ Cầm', k: 'st', h: 100, col: [150, 225, 255] }, m: { n: 'Hắc Băng Tán', k: 'st', h: 112, col: [120, 190, 230] } },
};
export const vkOf = (cls, br) => (VK[cls] || VK.tadiem)[br === 'm' ? 'm' : 'p'];
// theo hướng nhìn: [lệch ngang, góc nghiêng, vẽ trước người]
const POSE = [[9, 0.52, 0], [15, 0.46, 0], [25, 0.26, 0], [9, -0.42, 1], [0, -0.58, 1], [-9, 0.42, 1], [-25, -0.26, 0], [-15, -0.46, 0]];
const GL = new Map();
function glow(cls, br, col) {   // bóng sáng dựng sẵn theo hình vũ khí
  const key = cls + br + col.join(); let c = GL.get(key); if (c) return c; const im = assets.real('ol_vk'); if (!im) return null;
  c = document.createElement('canvas'); c.width = CW / 2 + 40; c.height = CH / 2 + 40; const g = c.getContext('2d'); g.shadowColor = `rgb(${col.join(',')})`; g.shadowBlur = 16; const sx = CLS.indexOf(cls) * CW, sy = br === 'm' ? CH : 0;
  for (let i = 0; i < 2; i++) g.drawImage(im, sx, sy, CW, CH, 20, 20, CW / 2, CH / 2); g.globalCompositeOperation = 'destination-out'; g.shadowBlur = 0; g.globalAlpha = 0.85; g.drawImage(im, sx, sy, CW, CH, 20, 20, CW / 2, CH / 2);
  GL.set(key, c); if (GL.size > 40) GL.delete(GL.keys().next().value); return c;
}
// a: đối tượng giữ nhịp (người chơi / người khác / bảng); o: { cls, br, tier (0–5 hào quang), cast 0..1, front, face (đứng yên trong bảng) }
export function drawVk(ctx, a, x, y, dir, sc, o) {
  const im = assets.real('ol_vk'); if (!im) { if (!drawVk.req) { drawVk.req = 1; assets.lazy('ol_vk').catch(() => { drawVk.req = 0; }); } return; }
  const V = vkOf(o.cls, o.br), P = POSE[dir & 7], fr = V.k === 'halo' ? P[2] : P[2]; if (!!fr !== !!o.front) return;
  const t = now() + (a._vkS ?? (a._vkS = Math.random() * 9)), S = sc / 0.85, k = V.h * S / CH * 1.02, i = CLS.indexOf(o.cls), sx = (i < 0 ? 0 : i) * CW, sy = o.br === 'm' ? CH : 0;
  // trễ nhịp theo bước chạy
  if (!o.still) { const n = performance.now(), dt = Math.min(0.1, (n - (a._vkT || n)) / 1000); a._vkT = n; if (a._vkx == null || Math.abs(a._vkx - x) > 300 || Math.abs(a._vky - y) > 300) { a._vkx = x; a._vky = y; } const e = 1 - Math.exp(-dt * 11); a._vkx += (x - a._vkx) * e; a._vky += (y - a._vky) * e; }
  const lite = o.lite || gfx.low, lx = o.still ? 0 : Math.max(-20, Math.min(20, a._vkx - x)), ly = o.still ? 0 : Math.max(-12, Math.min(12, a._vky - y)), cast = o.cast || 0, up = Math.sin(Math.min(1, cast) * Math.PI);
  const bob = Math.sin(t * 2.1) * 3.2 * S, tier = o.tier || 0, col = tier ? OF_TCOL[tier] : V.col, G = glow(o.cls, o.br, col), pu = 0.42 + 0.16 * Math.sin(t * 3) + 0.08 * tier + up * 0.4;
  const one = (dx, dy, rot, s0, s1, al = 1) => {   // vẽ một phần ngang [s0,s1] của ô
    ctx.save(); ctx.translate(x + dx * S + lx, y + dy * S + ly + bob - up * 20 * S); ctx.rotate(rot); const w = CW * k * (s1 - s0), h = CH * k; ctx.imageSmoothingQuality = lite ? 'low' : 'high';
    if (G && !lite) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, pu) * al; const gw = G.width, gh = G.height, f = 2 * k; ctx.drawImage(G, 20 + CW / 2 * s0 - (s0 ? 0 : 20), 0, CW / 2 * (s1 - s0) + (s0 && s1 === 1 || !s0 && s1 < 1 ? 20 : 40), gh, -w / 2 - (s0 ? 0 : 20 * f), -h / 2 - 20 * f, (CW / 2 * (s1 - s0) + (s0 && s1 === 1 || !s0 && s1 < 1 ? 20 : 40)) * f, gh * f); ctx.globalCompositeOperation = 'source-over'; }
    ctx.globalAlpha = al; ctx.drawImage(im, sx + CW * s0, sy, CW * (s1 - s0), CH, -w / 2, -h / 2, w, h); ctx.restore(); };
  const sway = Math.sin(t * 1.3) * 0.05, al = 1;
  if (V.k === 'st') one(P[0], -66, P[1] * (1 - up) + sway - up * 0.02, 0, 1, al);
  else if (V.k === 'pair') { const sp = [40, 38, 22, 38, 40, 38, 22, 38][dir & 7]; one(-sp, -64 - Math.sin(t * 2.6) * 2, -0.12 + sway, 0, 0.5); one(sp, -64 + Math.sin(t * 2.6) * 2, 0.12 - sway, 0.5, 1); }
  else if (V.k === 'halo') { ctx.save(); one(P[0] * 0.5, V.y ?? -88, t * (V.v ?? 0.7), 0, 1); ctx.restore(); }
  else { const s = dir >= 1 && dir <= 3 ? 1 : dir >= 5 ? -1 : 1; one((dir === 0 || dir === 4 ? 40 : 34) * s, -84, sway * 2, 0, 1); }
  // tinh điểm bay quanh (tính theo thời gian, không cấp phát)
  if (!lite) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgb(${col.join(',')})`; const n = 3 + tier;
    for (let q = 0; q < n; q++) { const u = (t * (0.35 + q * 0.05) + q * 0.37) % 1, an = q * 2.4 + t * 0.6, r = (16 + q * 5) * S; ctx.globalAlpha = (1 - u) * 0.85; const s = (2.6 - 1.6 * u) * S; ctx.fillRect(x + lx + P[0] * S + Math.cos(an) * r - s / 2, y - (46 + u * 62) * S + Math.sin(an * 1.7) * 7 * S, s, s); } ctx.restore(); }
}
const wornOf = st => { const g = ogState(st), r = {}; for (const [s, u] of Object.entries(g.on)) { const it = g.bag.find(b => b.uid === u); if (it) r[s] = it; } return r; };
export function vkInfo(st) { const w = wornOf(st).vukhi; return { cls: st.ol.cls, br: olBranch(st.ol), tier: w ? ofTier(w.lv || 0) : 0 }; }
// lớp sau / trước nhân vật của người chơi
export function vkPlayer(ctx, p, front) {
  if (!front && globalThis.__olLvBack && p.state && p.state.online) globalThis.__olLvBack(ctx, p);
  { const s = p.state; if (s && s.online && s.ol && !p.hidden && !p.dead && p.form !== 'soul' && globalThis.__olOrbit) globalThis.__olOrbit(ctx, s.ol.cls, olBranch(s.ol), p.x, p.y - (p._lift || 0) - (p._thuUp || 0), p.scale || 0.85, front, s.ol); }
  const st = p.state; if (!st || !st.online || !st.ol || st.ol.noVk || p.hidden || p.dead || p.form === 'soul') return; const I = p._vkI && performance.now() - p._vkIt < 1000 ? p._vkI : (p._vkIt = performance.now(), p._vkI = vkInfo(st)), hp = p.heroPose;
  drawVk(ctx, p, p.x, p.y - (p._lift || 0) - (p._thuUp || 0) + (p._onMount ? (p._sit || 0) : 0), p.dir, p.scale || 0.85, { ...I, front, cast: hp ? hp.t / hp.dur : 0 });
}
globalThis.__olVk = vkPlayer;

// ---------- TRANG PHỤC THEO ĐỒ ----------
// màu vải theo chất liệu (19 bậc); bậc 1 giữ màu gốc của nhân vật
export const MAT_COL = [null, [112, 122, 144], [58, 142, 128], [88, 134, 190], [166, 178, 204], [56, 170, 108], [112, 196, 238], [214, 54, 38], [140, 70, 210], [232, 172, 52], [230, 216, 190], [240, 100, 58], [56, 72, 164], [50, 70, 82], [206, 30, 54], [240, 240, 250], [28, 154, 168], [84, 84, 104], [104, 44, 134]];
const VREF = { tadiem: [72, 235, 105], nguykhisuong: [178, 225, 92], tantamtu: [240, 240, 130], covandao: [232, 215, 96], duchongnhan: [170, 48, 200], tadaouan: [242, 232, 150] }, EXP = { tantamtu: 1.7, covandao: 1.5, tadaouan: 1.8 };
const AT = { tadiem: ['tadiem', 'hf_tadiem'], nguykhisuong: ['nv_nguykhisuong', 'cb_nguykhisuong'], tantamtu: ['tantamtu', 'tantamtu2'], covandao: ['covandao', 'm_cvd'], duchongnhan: ['duchongnhan', 'm_dhn1'], tadaouan: ['nv_tadaouan', 'cb_tadaouan'] };
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
// mô tả trang phục từ đồ đang mặc → chuỗi ngắn "áo.quần.đai.phẩm" (gửi được cho người khác)
// Tạ Diệm dựng bằng khung xương: mỗi món mặc vào đổi hẳn kiểu dáng ("k|" + 6 số: mũ áo hộ uyển quần giày đai).
// Mặc trang phục (Vạn Hóa Tiên Y) thì "k|c": nhân vật nào cũng dùng khung xương với bộ riêng của mình
const KS = ['mu', 'ao', 'hoyen', 'quan', 'giay', 'dai'], KP = ['mu', 'ao', 'tay', 'quan', 'giay', 'dai'], KT = t => t > 8 ? 5 : t > 6 ? 4 : t > 4 ? 3 : t > 2 ? 2 : t > 0 ? 1 : 0;
export const COSRIG = { tadiem: 'td6', nguykhisuong: 'nks6', tantamtu: 'ttt6', covandao: 'cvd6', duchongnhan: 'dhn6', tadaouan: 'tdu6' };
export function outfitCode(st) {
  if (!st || !st.ol) return ''; const o = st.ol, c = o.cos; if (c && c.on && c.own && c.own[c.on] && COSRIG[o.cls]) return 'k|c';
  const w = o.noOutfit ? {} : wornOf(st), t = s => w[s] ? w[s].t : 0; if (o.cls === 'tadiem') return 'k|' + KS.map(s => KT(t(s))).join('');
  if (o.noOutfit) return ''; const a = t('ao'), q = t('quan'), d = t('dai'); return a > 1 || q > 1 || d > 1 ? [a, q, d, w.ao ? w.ao.q : 0].join('.') : ''; }
const RIG = new Map();
function rigOf(cls, code) {
  const key = cls + '|' + code; let e = RIG.get(key);
  if (!e) { const L = {}, c = code.slice(2); KP.forEach((p, i) => { L[p] = c === 'c' ? COSRIG[cls] || 'td6' : 'td' + (+c[i] || 0); }); const R = new RigAtlas(L, atlases[(AT[cls] || AT.tadiem)[0]]); e = { cls, code, walk: R, fight: R, rig: 1 }; RIG.set(key, e); if (RIG.size > 14) for (const [k, v] of RIG) { if (RIG.size <= 14) break; if (v !== e && performance.now() - v.t > 9000) RIG.delete(k); } }
  e.t = performance.now(); return e.walk.ready() ? e : null;
}
globalThis.__olLook = o => { if (!o || !o.cls) return null; let c = ''; try { c = outfitCode({ ol: o }); } catch (e) {} const e = c[0] === 'k' ? rigOf(o.cls, c) : null; return e ? e.walk : null; };
function lut(col, ref, ex) {   // độ sáng gốc → màu vải mới, giữ khối sáng tối
  const L = new Uint8ClampedArray(256 * 3), d = [col[0] * 0.2, col[1] * 0.17, col[2] * 0.26];
  for (let v = 0; v < 256; v++) { let l = v / ref; if (l < 1) l = Math.pow(l, ex); for (let i = 0; i < 3; i++) L[v * 3 + i] = l < 1 ? d[i] + (col[i] - d[i]) * Math.pow(l, 1.25) : col[i] + (255 - col[i]) * Math.min(0.8, (l - 1) * 0.85); } return L; }
let PAT = null;
function pattern() {   // hoa văn thêu: mây cuộn và hoa bốn cánh, ô 48×48
  if (PAT) return PAT; const c = document.createElement('canvas'); c.width = c.height = 48; const g = c.getContext('2d', { willReadFrequently: true }); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 2; g.lineCap = 'round';
  const cloud = (x, y) => { g.beginPath(); g.arc(x, y, 5, 0.4, 5.4); g.stroke(); g.beginPath(); g.arc(x + 8, y + 2, 3.6, 3.4, 7.6); g.stroke(); g.beginPath(); g.moveTo(x - 9, y + 6); g.quadraticCurveTo(x, y + 10, x + 12, y + 6); g.stroke(); };
  const flower = (x, y) => { for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(x + Math.cos(i * 1.571) * 3.6, y + Math.sin(i * 1.571) * 3.6, 2.6, 2.6, 0, 0, 7); g.fill(); } }; cloud(13, 11); flower(37, 12); flower(13, 36); cloud(36, 35);
  const d = g.getImageData(0, 0, 48, 48).data; PAT = new Uint8Array(48 * 48); for (let i = 0; i < PAT.length; i++) PAT[i] = d[i * 4 + 3]; return PAT; }
const nap = () => new Promise(r => setTimeout(r, 0));
const CA = new Map();   // mã trang phục → { walk, fight, ready }
async function dye(srcName, maskName, cls, code) {
  const A = atlases[srcName]; if (!A) return null; if (A.lazyName) { A.need(); const t0 = Date.now(); while (A.lazyName && Date.now() - t0 < 20000) await new Promise(r => setTimeout(r, 120)); if (A.lazyName) return null; }
  const M = await assets.lazy(maskName), im = A.img, w = im.width, h = im.height, [a, q, d, ph] = code.split('.').map(Number), hi = ph >= 3, gold = [255, 214, 110];
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  const mc = document.createElement('canvas'); mc.width = w; mc.height = Math.min(h, 256); const mg = mc.getContext('2d', { willReadFrequently: true });
  const ex = EXP[cls] || 1, R = VREF[cls], dk = cls === 'duchongnhan' ? 0.42 : 1, ca = MAT_COL[(a || 1) - 1], cq = q > 1 ? MAT_COL[q - 1] : ca, cd = MAT_COL[(d || 1) - 1];
  const L0 = ca ? lut(ca, R[0], ex) : null, L1 = cq ? lut(mix(cq, [255, 255, 255], dk < 1 ? 0 : 0.55).map(v => v * dk), R[1], ex) : null, L2 = hi ? lut(gold, R[2], 1) : cd ? lut(mix(cd, [255, 255, 255], 0.18), R[2], 1) : null, P = hi ? pattern() : null, pc = ph >= 4 ? gold : ca ? mix(ca, [255, 255, 255], 0.5) : gold, pk = ph >= 4 ? 0.62 : 0.4;
  // ô của từng khung để hoa văn đứng yên theo thân, không trôi khi đổi khung
  const cell = []; if (P) for (const D of Object.values(A.m.anims)) for (const e of Object.values(D)) if (!e.fl && e.w) cell.push(e);
  const org = P ? new Int16Array(w * 2) : null;
  for (let y0 = 0; y0 < h; y0 += 256) {
    const hh = Math.min(256, h - y0); mg.clearRect(0, 0, w, 256); mg.drawImage(M, 0, y0, w, hh, 0, 0, w, hh); const D = g.getImageData(0, y0, w, hh), px = D.data, mk = mg.getImageData(0, 0, w, hh).data;
    for (let y = 0; y < hh; y++) {
      if (P) { org.fill(0); for (const e of cell) { const Y = y0 + y; if (Y < e.y || Y >= e.y + e.h) continue; for (let i = 0; i < e.n; i++) { const ox = e.x + i * e.w + e.ax; for (let x = e.x + i * e.w, xe = x + e.w; x < xe && x < w; x++) { org[x * 2] = ox; org[x * 2 + 1] = e.y + e.ay; } } } }
      for (let x = 0, p = y * w * 4; x < w; x++, p += 4) {
        const w0 = mk[p], w1 = mk[p + 1], w2 = mk[p + 2]; if (w0 + w1 + w2 < 10 || px[p + 3] < 8) continue; const v = Math.max(px[p], px[p + 1], px[p + 2]) * 3, k0 = L0 ? w0 / 255 : 0, k1 = L1 ? w1 / 255 : 0, k2 = L2 ? w2 / 255 : 0, kb = Math.max(0, 1 - k0 - k1 - k2);
        let pt = 0; if (P && k0 + k1 > 0.86) pt = P[((y0 + y - org[x * 2 + 1] + 960) % 48) * 48 + ((x - org[x * 2] + 960) % 48)] / 255 * pk;
        for (let i = 0; i < 3; i++) { let o = px[p + i] * kb + (k0 ? L0[v + i] * k0 : 0) + (k1 ? L1[v + i] * k1 : 0) + (k2 ? L2[v + i] * k2 : 0); if (pt) o += (pc[i] * (v / 3 / Math.max(120, R[0]) > 1 ? 1 : v / 3 / Math.max(120, R[0])) - o) * pt; px[p + i] = o; }
      } }
    g.putImageData(D, 0, y0); await nap();
  }
  mc.width = mc.height = 0; delete assets.img[maskName]; delete assets._lz[maskName];   // trả bộ nhớ mặt nạ
  const B = new Atlas(c, A.m); return B;
}
let busy = false; const QU = [];
async function work() { if (busy) return; busy = true; while (QU.length) { const e = QU.shift(); try { const [w, f] = AT[e.cls]; e.walk = await dye(w, 'hc_hm_' + e.cls, e.cls, e.code); if (e.full) e.fight = await dye(f, 'hc_hf_' + e.cls, e.cls, e.code); e.ready = !!e.walk; } catch (er) { e.fail = 1; } } busy = false; }
export function dressOf(cls, code, full) {   // trả model đã nhuộm, hoặc null khi đang dựng
  if (!code || !AT[cls]) return null; if (code[0] === 'k') return rigOf(cls, code); const key = cls + '|' + code; let e = CA.get(key);
  if (!e) { e = { cls, code, full, t: 0 }; CA.set(key, e); QU.push(e); work(); const lim = gfx.low ? 3 : 5; if (CA.size > lim) for (const [k, v] of CA) { if (CA.size <= lim) break; if (v !== e && !v.mine && performance.now() - v.t > 8000) CA.delete(k); } }
  else if (full && !e.full) { e.full = true; if (e.ready) { e.ready = false; QU.push(e); work(); } }
  e.t = performance.now(); return e.ready ? e : null;
}
// gọi mỗi khung: người chơi mặc đúng bộ đồ đang trang bị
export function outfitTick(game) {
  const p = game.player, st = game.state; if (!p || !st || !st.online || !st.ol || p.form === 'soul') return; const n = performance.now(); if (n - (p._ofT || 0) < 400) return; p._ofT = n;
  const cls = st.ol.cls, base = AT[cls]; if (!base || !atlases[base[0]]) return; const code = outfitCode(st);
  if (!code) { if (p._of) { p.atlas = atlases[base[0]]; p.fightAtlas = atlases[base[1]]; p._of = ''; } return; }
  const e = dressOf(cls, code, true); if (!e) return; for (const v of CA.values()) v.mine = v === e;
  if (p.atlas !== e.walk) p.atlas = e.walk; if (e.fight && p.fightAtlas !== e.fight) p.fightAtlas = e.fight; p._of = code;
}
export const matName = t => OG_MAT[t - 1] || '';
