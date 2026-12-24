// ============================================================
// NGOẠI TRANG (bản Online)
//  1) THẦN BINH LƠ LỬNG sau lưng: mỗi nhân vật một món riêng, chính đạo / ma đạo khác nhau (assets/ol_vk.webp, 6 cột × 2 hàng)
//     trễ nhịp theo bước chạy, bay lên trước khi thi triển, hào quang theo cấp cường hóa của vũ khí
//  2) TRANG PHỤC THEO ĐỒ: mũ, áo, hộ uyển, quần, giày, đai là mảnh rời mặc lên người (js/olkhung.js, assets/olr_*.webp)
// ============================================================
import { assets, gfx } from './core.js?v=115872';
import { atlases } from './entities.js?v=115872';
import { Atlas } from './sprites.js?v=115872';
import { olBranch } from './oldata.js?v=115872';
import { ogState, ofTier, OF_TCOL, OG_MAT } from './olgear.js?v=115872';
import { RigAtlas, bakeOf } from './olkhung.js?v=115872';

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
  const st = p.state; if (!st || !st.online || !st.ol || st.ol.noVk || p.hidden || p.dead || p.form === 'soul') return; const I = p._vkI && performance.now() - p._vkIt < 1000 ? p._vkI : (p._vkIt = performance.now(), p._vkI = vkInfo(st)), hp = p.heroPose; if ((hp || p.combo) && p.fightAtlas && p.fightAtlas.weapon && p.fightAtlas.weapon(hp ? hp.anim : 'attack')) return;   // đã cầm trong tay
  drawVk(ctx, p, p.x, p.y - (p._lift || 0) - (p._thuUp || 0) + (p._onMount ? (p._sit || 0) : 0), p.dir, p.scale || 0.85, { ...I, front, cast: hp ? hp.t / hp.dur : 0 });
}
globalThis.__olVk = vkPlayer;

// ---------- TRANG PHỤC THEO ĐỒ ----------
const AT = { tadiem: ['tadiem', 'hf_tadiem'], nguykhisuong: ['nv_nguykhisuong', 'cb_nguykhisuong'], tantamtu: ['tantamtu', 'tantamtu2'], covandao: ['covandao', 'm_cvd'], duchongnhan: ['duchongnhan', 'm_dhn1'], tadaouan: ['nv_tadaouan', 'cb_tadaouan'] };
// mô tả trang phục từ đồ đang mặc → "k|" + 6 số (bộ của mũ, áo, hộ uyển, quần, giày, đai), gửi được cho người khác.
// Cả sáu nhân vật đều dựng bằng khung xương: thân người riêng, mỗi món đồ là mảnh rời mặc lên người, đổi món nào thì đúng món đó đổi kiểu dáng.
// Mặc trang phục (Vạn Hóa Tiên Y) thì "k|c". Tắt "Đổi hình theo trang bị" thì trả về hình gốc của nhân vật
const KS = ['mu', 'ao', 'hoyen', 'quan', 'giay', 'dai'], KP = ['mu', 'ao', 'tay', 'quan', 'giay', 'dai'], KT = t => t > 8 ? 5 : t > 6 ? 4 : t > 4 ? 3 : t > 2 ? 2 : t > 0 ? 1 : 0;
const KSET = { tadiem: 'td', nguykhisuong: 'nks', tantamtu: 'ttt', covandao: 'cvd', duchongnhan: 'dhn', tadaouan: 'tdu' };   // tờ mảnh trang phục của từng nhân vật (bộ 0–5)
export const COSRIG = { tadiem: 'td6', nguykhisuong: 'nks6', tantamtu: 'ttt6', covandao: 'cvd6', duchongnhan: 'dhn6', tadaouan: 'tdu6' };
export function outfitCode(st) {
  if (!st || !st.ol) return ''; const o = st.ol, c = o.cos; if (c && c.on && c.own && c.own[c.on] && COSRIG[o.cls]) return 'k|c';
  if (o.noOutfit && o.cls !== 'tadiem') return ''; const w = o.noOutfit ? {} : wornOf(st); return 'k|' + KS.map(s => KT(w[s] ? w[s].t : 0)).join(''); }
const RIG = new Map();
function rigOf(cls, code) {
  const key = cls + '|' + code; let e = RIG.get(key);
  if (!e) { const L = {}, c = code.slice(2); KP.forEach((p, i) => { L[p] = c === 'c' ? COSRIG[cls] || 'td6' : (KSET[cls] || 'td') + (+c[i] || 0); }); const R = new RigAtlas(L, atlases[(AT[cls] || AT.tadiem)[0]], { cls }); e = { cls, code, walk: R, fight: R, rig: 1, get bake() { return bakeOf(R); } }; RIG.set(key, e); if (RIG.size > 14) for (const [k, v] of RIG) { if (RIG.size <= 14) break; if (v !== e && performance.now() - v.t > 9000) RIG.delete(k); } }
  e.t = performance.now(); return e.walk.ready() ? e : null;
}
globalThis.__olLook = o => { if (!o || !o.cls) return null; let c = ''; try { c = outfitCode({ ol: o }); } catch (e) {} const e = c[0] === 'k' ? rigOf(o.cls, c) : null; return e ? e.walk : null; };
// trả bộ hình đang mặc, hoặc null khi tờ mảnh chưa tải xong. Người khác thì dùng bản chụp sẵn (e.bake) cho nhẹ máy
export function dressOf(cls, code) { return code && AT[cls] && code[0] === 'k' ? rigOf(cls, code) : null; }
// gọi mỗi khung: người chơi mặc đúng bộ đồ đang trang bị
export function outfitTick(game) {
  const p = game.player, st = game.state; if (!p || !st || !st.online || !st.ol || p.form === 'soul') return; const n = performance.now(); if (n - (p._ofT || 0) < 400) return; p._ofT = n;
  const cls = st.ol.cls, base = AT[cls]; if (!base || !atlases[base[0]]) return; const code = outfitCode(st);
  if (!code) { if (p._of) { p.atlas = atlases[base[0]]; p.fightAtlas = atlases[base[1]]; p._of = ''; } return; }
  const e = dressOf(cls, code); if (!e) return; e.mine = n; e.walk.br = olBranch(st.ol); e.walk.noW = !!st.ol.noVk;
  if (p.atlas !== e.walk) p.atlas = e.walk; if (e.fight && p.fightAtlas !== e.fight) p.fightAtlas = e.fight; p._of = code;
}
export const matName = t => OG_MAT[t - 1] || '';
