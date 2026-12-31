// ============================================================
// NGOẠI TRANG (bản Online)
//  1) THẦN BINH LƠ LỬNG sau lưng: mỗi nhân vật một món riêng, chính đạo / ma đạo khác nhau (assets/ol_vk.webp, 6 cột × 2 hàng)
//     trễ nhịp theo bước chạy, bay lên trước khi thi triển, hào quang theo cấp cường hóa của vũ khí
//  2) TRANG PHỤC THEO ĐỒ: mũ, áo, hộ uyển, quần, giày, đai là mảnh rời mặc lên người (js/olkhung.js, assets/olr_*.webp)
// ============================================================
import { KIN } from './hk.js?v=728222';
import { mucAura, mucOn, mucSau } from './olmuc.js?v=728222';
import { phuDraw } from './olphu.js?v=728222';
import { pbPlayer } from './olphapbao.js?v=728222';
import { gfx } from './core.js?v=728222';
import { atlases } from './entities.js?v=728222';
import './sprites.js?v=728222';
import { olBranch } from './oldata.js?v=728222';
import { ogState, ofTier, OF_TCOL, ogLook } from './olgear.js?v=728222';
import { RigAtlas, bakeOf, wlCol } from './olkhung.js?v=728222';
import { art } from './olart.js?v=728222';
import { drawAura } from './combat.js?v=728222';
import { tinyAtlas, dropTiny } from './pets.js?v=728222';
import { nhSan } from './olskfx.js?v=728222';

const CLS = ['tadiem', 'nguykhisuong', 'tantamtu', 'covandao', 'duchongnhan', 'tadaouan'];
const CW = 224, CH = 288, now = () => performance.now() / 1000;
// kiểu: st = dựng nghiêng sau vai · pair = hai chiếc hai bên · halo = vầng sau đầu · float = lơ lửng cạnh vai; h = cao trên màn hình
export const VK = {
  tadiem: { p: { n: 'Cửu Long Pháp Luân', k: 'halo', luan: 'olu_luan_p', h: 141, y: -70, v: 0.32, col: [255, 205, 90] }, m: { n: 'Ma Long Pháp Luân', k: 'halo', luan: 'olu_luan_m', h: 141, y: -70, v: -0.32, col: [190, 90, 255] } },
  nguykhisuong: { p: { n: 'Kiếm đang mặc', k: 'st', h: 126, w: 1, col: [120, 205, 255] }, m: { n: 'Huyết Ma Cự Kiếm', k: 'st', h: 122, col: [255, 60, 60] } },
  tantamtu: { p: { n: 'Song nhận đang mặc', k: 'float', h: 88, w: 1, col: [255, 160, 200] }, m: { n: 'Bỉ Ngạn Liêm', k: 'st', h: 124, col: [235, 40, 70] } },
  covandao: { p: { n: 'Tinh La Kỳ Bàn', k: 'board', h: 98, col: [130, 170, 255] }, m: { n: 'Hắc Tinh Luân', k: 'halo', h: 84, col: [160, 80, 255] } },
  duchongnhan: { p: { n: 'Trượng đang mặc', k: 'st', h: 130, w: 1, col: [255, 150, 60] }, m: { n: 'Nghiệp Hỏa Liên Đăng', k: 'float', h: 78, col: [190, 90, 255] } },
  tadaouan: { p: { n: 'Cổ cầm đang mặc', k: 'st', h: 106, w: 1, col: [150, 225, 255] }, m: { n: 'Hắc Băng Tán', k: 'st', h: 112, col: [120, 190, 230] } },
};
export const vkOf = (cls, br) => (VK[cls] || VK.tadiem)[br === 'm' ? 'm' : 'p'];
// theo hướng nhìn: [lệch ngang, góc nghiêng, vẽ trước người]
const POSE = [[9, 0.52, 0], [15, 0.46, 0], [25, 0.26, 0], [9, -0.42, 1], [0, -0.58, 1], [-9, 0.42, 1], [-25, -0.26, 0], [-15, -0.46, 0]];
const GL = new Map();
function glow(id, im, sx, sy, cw, ch, col) {   // bóng sáng dựng sẵn theo hình
  const key = id + col.join(); let c = GL.get(key); if (c) return c;
  c = document.createElement('canvas'); c.width = cw / 2 + 40; c.height = ch / 2 + 40; const g = c.getContext('2d'); if (!g) return null; g.shadowColor = `rgb(${col.join(',')})`; g.shadowBlur = 16;
  for (let i = 0; i < 2; i++) g.drawImage(im, sx, sy, cw, ch, 20, 20, cw / 2, ch / 2); g.globalCompositeOperation = 'destination-out'; g.shadowBlur = 0; g.globalAlpha = 0.85; g.drawImage(im, sx, sy, cw, ch, 20, 20, cw / 2, ch / 2);
  GL.set(key, c); if (GL.size > 40) GL.delete(GL.keys().next().value); return c;
}
// BINH KHÍ YỂM PHÙ / KHẢM NGỌC: mỗi phái, mỗi nhánh một bộ ánh sáng vẽ đúng theo dáng binh khí của mình (olu_w_<nhân vật>_<p|m>.webp, 4×4 khung nền đen, vẽ cộng sáng, Gemini vẽ)
// hàng 1–2: phù quấn quanh, chạy không ngừng · hàng 3–4: ngọc lóe sáng, ba giây một lần. WF: cạnh ô so với chiều cao binh khí [chính, ma]
const WF = { tadiem: [1.45, 1.45], nguykhisuong: [1.16, 1.22], tantamtu: [1.16, 1.22], covandao: [1.36, 1.42], duchongnhan: [1.16, 1.22], tadaouan: [1.16, 1.22] }, WT = 3.1, WL = 0.85;
function wpnShine(ctx, o, h, t, lite) {   // đang ở hệ tọa độ của binh khí: gốc ở giữa, mũi hướng lên
  const m = o.br === 'm' ? 1 : 0, im = art(`olu_w_${o.cls}_${m ? 'm' : 'p'}`); if (!im) return; const c = im.width / 4, s = h * (WF[o.cls] || WF.nguykhisuong)[m], u = t % WT, put = (f, a) => { if (a < 0.04) return; ctx.globalAlpha = Math.min(1, a); ctx.drawImage(im, (f % 4) * c, (f >> 2) * c, c, c, -s / 2, -s / 2, s, s); };
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (o.ph) { const f = (t * 7) % 8, i = Math.floor(f), k = f - i; if (lite) put(i, 0.9); else { put(i, 1 - k); put((i + 1) % 8, k); } }
  if (o.gm && u < WL) { const f = u / WL * 7.6, i = Math.floor(f), k = f - i; put(8 + i, lite ? 1 : 1 - k * 0.6); if (!lite && i < 7) put(9 + i, k); }
  ctx.restore();
}
// pháp luân ba tầng: vành ngoài, vành giữa, lõi — xoay ngược chiều, nghiêng nhẹ như đĩa thật, tia sáng tỏa sau vành, đốm sáng chạy quanh mép
const LUAN = { olu_luan_p: [[0, 0, 560, 1], [562, 0, 392, 0.7], [964, 0, 221, 0.395]], olu_luan_m: [[0, 0, 560, 1], [562, 0, 364, 0.65], [964, 0, 206, 0.368]] }, HALO = new Map();
function haloOf(col) { const key = col.join(); let c = HALO.get(key); if (c) return c; c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d'), r = g.createRadialGradient(80, 80, 8, 80, 80, 80), q = a => `rgba(${key},${a})`; r.addColorStop(0, q(0.5)); r.addColorStop(0.42, q(0.16)); r.addColorStop(0.72, q(0.5)); r.addColorStop(0.8, q(0.34)); r.addColorStop(1, q(0)); g.fillStyle = r; g.fillRect(0, 0, 160, 160); HALO.set(key, c); return c; }
function luan(ctx, name, V, h, t, up, col, lite, o) {
  const im = art(name), P = LUAN[name]; if (!im) return false; const v = V.v, D = h * (1 + 0.16 * up), pu = 0.5 + 0.5 * Math.sin(t * 2.2), tilt = 0.965 + 0.035 * Math.sin(t * 0.7), hi = [col[0] * 0.4 + 153, col[1] * 0.4 + 153, col[2] * 0.4 + 153].map(Math.round).join(); ctx.scale(tilt, 1);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 + 0.22 * pu + 0.3 * up; const H1 = D * 1.32; ctx.drawImage(haloOf(col), -H1 / 2, -H1 / 2, H1, H1);
  if (!lite) { ctx.rotate(t * v * 0.5); for (let i = 0; i < 8; i++) { ctx.rotate(Math.PI / 4); const L = D * (0.6 + 0.09 * Math.sin(t * 1.7 + i * 1.9)) * (1 + 0.25 * up), w = D * 0.05, g = ctx.createLinearGradient(0, -D * 0.3, 0, -L); g.addColorStop(0, `rgba(${hi},0.5)`); g.addColorStop(1, `rgba(${col.join()},0)`); ctx.globalAlpha = 0.5 + 0.3 * up; ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-w, -D * 0.3); ctx.lineTo(0, -L); ctx.lineTo(w, -D * 0.3); ctx.fill(); } } ctx.restore();
  const put = ([sx, sy, s, k], rot, z = 1) => { const d = D * k * z; ctx.save(); ctx.rotate(rot); ctx.drawImage(im, sx, sy, s, s, -d / 2, -d / 2, d, d); ctx.restore(); }, r0 = t * v + up * 1.2 * Math.sign(v), r1 = -t * v * 1.9, r2 = t * v * 0.8;
  put(P[0], r0); put(P[1], r1); put(P[2], r2, 1 + 0.05 * pu); if (lite) { if (o.ph || o.gm) wpnShine(ctx, o, D, t, lite); return true; }
  // ánh sáng quét một vòng trên vành ngoài, lõi rực theo nhịp thở
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.16 + 0.24 * pu + 0.4 * up; put(P[2], r2, 1 + 0.05 * pu); ctx.globalAlpha = 0.12 + 0.3 * up; put(P[0], r0); const sw = t * 1.5; ctx.globalAlpha = 0.9; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { ctx.strokeStyle = `rgba(${hi},${0.55 - i * 0.16})`; ctx.lineWidth = D * (0.02 + 0.016 * i); ctx.beginPath(); ctx.arc(0, 0, D * 0.455, sw - 0.5 - i * 0.16, sw); ctx.stroke(); }
  for (let i = 0; i < 6; i++) { const a = -t * v * 2.4 + i * 1.0472, r = D * (0.5 + 0.02 * Math.sin(t * 3 + i)), s = D * (0.013 + 0.008 * Math.sin(t * 4 + i * 2)); ctx.globalAlpha = 0.9; ctx.fillStyle = `rgb(${hi})`; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, Math.max(0.6, s), 0, 7); ctx.fill(); } ctx.restore();
  if (o.ph || o.gm) wpnShine(ctx, o, D, t, lite); return true;
}
// a: đối tượng giữ nhịp (người chơi / người khác / bảng); o: { cls, br, tier (0–5 hào quang), ph, gm (binh khí đã yểm phù, khảm ngọc), cast 0..1, front, face (đứng yên trong bảng) }
export function drawVk(ctx, a, x, y, dir, sc, o) {
  const V = vkOf(o.cls, o.br), P = POSE[dir & 7], im = art(V.w ? 'ol_wpn_' + o.cls : 'ol_vk'), cw = V.w ? 200 : CW, ch = V.w ? 360 : CH; if (!im) return; const fr = V.k === 'halo' ? 0 : P[2]; if (!!fr !== !!o.front) return;   // pháp luân to bằng cả người: luôn nằm sau lưng, quay mặt đi cũng không che mất người
  const t = now() + (a._vkS ?? (a._vkS = Math.random() * 9)), S = sc / 0.85, k = V.h * S / ch * 1.02, i = CLS.indexOf(o.cls), sx = V.w ? wlCol(o.wl) * cw : (i < 0 ? 0 : i) * CW, sy = !V.w && o.br === 'm' ? CH : 0;
  // trễ nhịp theo bước chạy
  if (!o.still) { const n = performance.now(), dt = Math.min(0.1, (n - (a._vkT || n)) / 1000); a._vkT = n; if (a._vkx == null || Math.abs(a._vkx - x) > 300 || Math.abs(a._vky - y) > 300) { a._vkx = x; a._vky = y; } const e = 1 - Math.exp(-dt * 11); a._vkx += (x - a._vkx) * e; a._vky += (y - a._vky) * e; }
  const lite = o.lite || gfx.low, lx = o.still ? 0 : Math.max(-20, Math.min(20, a._vkx - x)), ly = o.still ? 0 : Math.max(-12, Math.min(12, a._vky - y)), cast = o.cast || 0, up = Math.sin(Math.min(1, cast) * Math.PI);
  const bob = Math.sin(t * 2.1) * 3.2 * S, tier = o.tier || 0, col = tier ? OF_TCOL[tier] : V.col, G = glow(V.w ? 'w' + o.cls + wlCol(o.wl) : o.cls + o.br, im, sx, sy, cw, ch, col), pu = 0.42 + 0.16 * Math.sin(t * 3) + 0.08 * tier + up * 0.4;
  const one = (dx, dy, rot, s0, s1, al = 1, qx = 1) => {   // vẽ một phần ngang [s0,s1] của ô
    ctx.save(); ctx.translate(x + dx * S + lx, y + dy * S + ly + bob - up * 20 * S); ctx.rotate(rot); if (qx !== 1) ctx.scale(qx, 1); const w = cw * k * (s1 - s0), h = ch * k; ctx.imageSmoothingQuality = lite ? 'low' : 'high';
    if (G && !lite) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, pu) * al; const gw = G.width, gh = G.height, f = 2 * k; ctx.drawImage(G, -w / 2 - 20 * f, -h / 2 - 20 * f, gw * f, gh * f); ctx.globalCompositeOperation = 'source-over'; }
    ctx.globalAlpha = al; ctx.drawImage(im, sx, sy, cw, ch, -w / 2, -h / 2, w, h); if (o.ph || o.gm) wpnShine(ctx, o, h, t, lite); ctx.restore(); };
  const sway = Math.sin(t * 1.3) * 0.05, al = 1;
  if (V.k === 'st') one(P[0], -66, P[1] * (1 - up) + sway - up * 0.02, 0, 1, al);
  else if (V.k === 'board') one(P[0] * 0.3, -76 + Math.sin(t * 1.7) * 2, sway * 1.5 * (1 - up) - up * 0.12, 0, 1, al, dir === 2 || dir === 6 ? 0.66 : 1);
  else if (V.luan && (() => { ctx.save(); ctx.translate(x + P[0] * 0.5 * S + lx, y + V.y * S + ly + bob * 0.6 - up * 14 * S); ctx.imageSmoothingQuality = lite ? 'low' : 'high'; const ok = luan(ctx, V.luan, V, V.h * S, t, up, col, lite, o); ctx.restore(); return ok; })()) { /* đã vẽ pháp luân */ }
  else if (V.k === 'halo') { ctx.save(); one(P[0] * 0.5, V.y ?? -88, t * (V.v ?? 0.7), 0, 1); ctx.restore(); }
  else { const s = dir >= 1 && dir <= 3 ? 1 : dir >= 5 ? -1 : 1, d = (dir === 0 || dir === 4 ? 36 : 31) * s; if (V.w) { one(d, -82, 0.55 + sway * 2, 0, 1); one(d, -82, -0.55 + sway * 2, 0, 1); } else one(d, -84, sway * 2, 0, 1); }
  // tinh điểm bay quanh (tính theo thời gian, không cấp phát)
  if (!lite) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgb(${col.join(',')})`; const n = 3 + tier;
    for (let q = 0; q < n; q++) { const u = (t * (0.35 + q * 0.05) + q * 0.37) % 1, an = q * 2.4 + t * 0.6, r = (16 + q * 5) * S; ctx.globalAlpha = (1 - u) * 0.85; const s = (2.6 - 1.6 * u) * S; ctx.fillRect(x + lx + P[0] * S + Math.cos(an) * r - s / 2, y - (46 + u * 62) * S + Math.sin(an * 1.7) * 7 * S, s, s); } ctx.restore(); }
}
const wornOf = st => { const g = ogState(st), r = {}; for (const [s, u] of Object.entries(g.on)) { const it = g.bag.find(b => b.uid === u); if (it) r[s] = it; } return r; };
export function vkInfo(st) { const w = wornOf(st).vukhi; return { cls: st.ol.cls, br: olBranch(st.ol), tier: w ? ofTier(w.lv || 0) : 0, wl: w ? ogLook(w) : 0, ph: w && (w.ph || []).some(Boolean) ? 1 : 0, gm: w && (w.gems || []).some(Boolean) ? 1 : 0 }; }
const MA = { tienyi: 't', thuymac: 'm', huyetmac: 'h', kybao: 'q', matuong: 'v', kiemtien: 's', hocduong: 'd', thuphong: 'a', kimo: 'a', kimdiep: 'a', bachloc: 'a', tinhha: 'a', tuvi: 'a', nguyetlien: 'b', bichdao: 'b', bangtieu: 'b', tinhhoan: 'b', langkhach: 'b', ngocmai: 'e', yenvu: 'f', dayen: 'f', linhho: 'f', truckim: 'f', tuyetho: 'g', bichhai: 'i', longthan: 'l', thanhloan: 'r', satlap: 'r', lamtinh: 'r', tratien: 'n', phithien: 'r', thiennga: 'n', khongtuoc: 'o', suonghoa: 'n', thienquang: 'n', sanho: 'o', daoyen: 'o', hacvu: 'o', camly: 'p', haiduong: 'p', nganguyet: 'g', nganlang: 'i', thienky: 'p', tudang: 'g', hongphong: 'i', lehoa: 'u', thientam: 'w', danthanh: 'y', dothi: 'l', kimlien: 'g', thuonglan: 'i', xichvan: 'g', hongtran: '1', mackim: '2', tinhlo: 'p', kimlinh: 'u', kimhanh: 'w', ulan: 'l', daanh: 'w', lamdiep: '3', huyetdiep: '4', vanthuy: '5', honglang: '6', vanmong: 'u', lamdao: 'e', yenchi: '7', trieuca: '3', giangson: '8', tuyetphien: '9', huyenlan: 'A', daomong: 'B', thienxung: 'C', luuly: 'D' };   // trang phục → chữ đầu của mã ngoại hình
export const maCos = (id, cls) => id === 'bichdao' && cls !== 'tadaouan' || id === 'nguyetlien' && cls === 'tadaouan' ? 'c' : MA[id];   // Bích Đào của ba nữ, Tố Nguyệt của Tạ Đạo Uẩn nằm ở tờ riêng (chữ c)
export const laCos = code => !!code && 'tmhqvsdabcefgilrnopuwy123456789ABCDxj'.includes(code[0]);   // hình có bộ hoạt ảnh vẽ riêng: trang phục (t, m, h, q, v, s, d, a, b, c, e, f, g, i, l, r, n, o, p, u, w, y, 1, 2, 3, 4, 5, 6, 7, 8, 9, A, B, C, D; chữ k là đồ nghề ghép rời), hình ma tu (x), áo nghề đường buôn (j)
export const wlOf = code => { const c = (code || '').slice(2); return +(laCos(code) ? c[0] : c[6]) || 0; };   // kiểu vũ khí ghi trong mô tả trang phục
export const vkHeld = (cls, br) => !!vkOf(cls, br).w;   // vật lơ lửng chính là vũ khí: ra đòn thì cầm vào tay
// model gốc: Ngụy Khi Sương rút kiếm khi đánh và thi triển, Dục Hồng Nhan cầm trượng khi đánh thường → vật lơ lửng sau lưng tạm ẩn
const DHELD = { nguykhisuong: { attack: 1, cast: 1, ult: 1 }, duchongnhan: { attack: 1 } };
export const inHand = (cls, F, anim) => !!(F && (F.weapon ? F.weapon(anim) : DHELD[cls] && DHELD[cls][anim]));
// vật lơ lửng sau lưng người chơi
function vatSau(ctx, p, front) {
  const st = p.state; if (!st || !st.online || !st.ol || st.ol.noVk || p.hidden || p.dead || p.form === 'soul') return; const I = p._vkI && performance.now() - p._vkIt < 1000 ? p._vkI : (p._vkIt = performance.now(), p._vkI = vkInfo(st)), hp = p.heroPose; if ((hp || p.combo) && vkHeld(I.cls, I.br) && inHand(I.cls, p.fightAtlas, hp ? hp.anim : 'attack')) return;   // đã cầm trong tay
  drawVk(ctx, p, p.x, p.y - (p._lift || 0) - (p._thuUp || 0) + (p._onMount ? (p._sit || 0) : 0), p.dir, p.scale || 0.85, { ...I, front, cast: hp ? hp.t / hp.dur : 0 });
}
// lớp sau / trước nhân vật của người chơi
export function vkPlayer(ctx, p, front) {
  if (!front && p._pt && !p.hidden && KIN.__olPT) KIN.__olPT(ctx, p, p.x, p.y - (p._lift || 0) - (p._thuUp || 0), p.scale || 0.85);   // pháp tướng nằm sau cùng
  if (!front && KIN.__olLvBack && p.state && p.state.online) KIN.__olLvBack(ctx, p);
  if (!front && p.state && p.state.online && p.state.ol && !p.hidden && !p.dead && p.form !== 'soul' && !p.state.ol.noAura && KIN.__ofTierNow) { const T = KIN.__ofTierNow(); if (T.s) setAura(ctx, p.state.ol.cls, olBranch(p.state.ol), T.s.q + 1, p.x, p.y - (p._lift || 0) - (p._thuUp || 0) + 6, p.scale || 0.85); }
  const sau = !front && mucSau(mucOn((p.state || {}).ol)) && (p._of || '')[0] !== 'j'; if (sau) vatSau(ctx, p, front);   // Ma Tướng, Tử Vi, Long Thần, Lãng Khách: tranh sau lưng nằm trước pháp luân, kỳ bàn cho rõ
  { const s = p.state; if (s && s.online && mucOn(s.ol) && !p.hidden && !p.dead && p.form !== 'soul') mucAura(ctx, p.x, p.y - (p._lift || 0) - (p._thuUp || 0), p.scale || 0.85, front, gfx.war ? 1 : 0, 0, mucOn(s.ol), p.dir, s.ol.cls, !!p._mRun || p.anim === 'run'); }   // Thủy Mặc: mặc long quấn thân · Huyết Mặc: huyết long sau lưng
  if (p._phr) phuDraw(ctx, p, front);
  if (p.state && p.state.online && p.state.ol && !p.hidden && !p.dead && p.form !== 'soul') pbPlayer(ctx, p, front);
  if ((p._of || '')[0] === 'j') return;   // mặc áo nghề: binh khí của nghề đã vẽ trong tay, thần binh tạm cất
  { const s = p.state; if (s && s.online && s.ol && !p.hidden && !p.dead && p.form !== 'soul' && KIN.__olOrbit) KIN.__olOrbit(ctx, s.ol.cls, olBranch(s.ol), p.x, p.y - (p._lift || 0) - (p._thuUp || 0), p.scale || 0.85, front, s.ol); }
  if (!sau) vatSau(ctx, p, front);
}
KIN.__olVk = vkPlayer;
// HÀO QUANG BỘ ĐỒ (đủ 10 món cùng bậc): dùng lại tranh hào quang của bản truyện, mỗi nhân vật và nhánh tu một kiểu; phẩm càng cao càng rực
const AUR = { tadiem: ['long', 'tim', [255, 190, 80], [205, 90, 255]], nguykhisuong: ['kvc', 'huyet', [120, 190, 255], [255, 60, 60]], tantamtu: ['hoa', 'hacam', [255, 140, 185], [220, 50, 60]], covandao: ['tinh', 'loi', [130, 150, 255], [150, 100, 255]], duchongnhan: ['phuong', 'ma', [255, 130, 50], [190, 80, 230]], tadaouan: ['bang', 'thuy', [120, 200, 255], [90, 190, 230]] };
export const SA_T = 3, SA_ON = 1.9;   // cứ 3 giây dâng lên một lần, mỗi lần 8 khung chạy trong 1,9 giây (chậm hơn trước hơn hai lần) rồi tan
export function setAura(ctx, cls, br, q, x, y, sc, k = 1, off = 0) {
  const A = AUR[cls]; if (!A || !(q > 0)) return; const u = (now() + off) % SA_T; if (u > SA_ON) return; const m = br === 'm' ? 1 : 0, e = Math.min(1, u / 0.35, (SA_ON - u) / 0.55), rise = 1 + 0.06 * Math.sin(u / SA_ON * Math.PI);
  drawAura(ctx, { x, y, scale: sc * rise, dk: 0.92 + q * 0.035 }, A[2 + m], (0.5 + q * 0.12) * k * e, A[m], u / SA_ON * 7.99);
}

// ---------- TRANG PHỤC THEO ĐỒ ----------
const AT = { tadiem: ['tadiem', 'hf_tadiem'], nguykhisuong: ['nv_nguykhisuong', 'cb_nguykhisuong'], tantamtu: ['tantamtu', 'tantamtu2'], covandao: ['covandao', 'm_cvd'], duchongnhan: ['duchongnhan', 'm_dhn1'], tadaouan: ['nv_tadaouan', 'cb_tadaouan'] };
// mô tả trang phục từ đồ đang mặc → "k|" + 6 số (kiểu của mũ, áo, hộ uyển, quần, giày, đai; 7 = bộ đặc thù) + 1 số kiểu vũ khí, gửi được cho người khác.
// Cả sáu nhân vật đều dựng bằng khung xương: thân người riêng, mỗi món đồ là mảnh rời mặc lên người, đổi món nào thì đúng món đó đổi kiểu dáng.
// Ở Khu 6 của đường buôn thì hiện áo nghề "j|" + nghề, nam nữ, cấp giáp (olnghe.js) · theo ma đạo, không mặc trang phục thì hiện hình ma tu "x|" + kiểu vũ khí
// Mặc trang phục thì "t|" (Vạn Hóa Tiên Y), "m|" (Thủy Mặc Huyền Y) hoặc "h|" (Huyết Mặc Tà Y), q, v, s, d, a, b (các bộ sau) + kiểu vũ khí. Tắt "Đổi hình theo trang bị" thì trả về hình gốc của nhân vật
const KS = ['mu', 'ao', 'hoyen', 'quan', 'giay', 'dai'], KP = ['mu', 'ao', 'tay', 'quan', 'giay', 'dai'], KT = it => it ? ogLook(it) : 0;
const KSET = { tadiem: 'td', nguykhisuong: 'nks', tantamtu: 'ttt', covandao: 'cvd', duchongnhan: 'dhn', tadaouan: 'tdu' };   // tờ mảnh trang phục của từng nhân vật (bộ 0–5)
// Mặc định hiện MODEL GỐC của nhân vật; bật "Đổi hình theo trang bị" (o.lookG) mới dựng hình theo đồ. Tiên Y có bộ hoạt ảnh vẽ riêng: "t|" + kiểu vũ khí
export function outfitCode(st) {
  if (!st || !st.ol) return ''; const ng = KIN.__olNgheOf ? KIN.__olNgheOf(st) : ''; if (ng) return ng; const o = st.ol, c = o.cos; if (c && c.on && !c.hide && c.own && c.own[c.on] && MA[c.on]) return maCos(c.on, o.cls) + '|' + KT(wornOf(st).vukhi);
  if (!o.lookG) return olBranch(o) === 'm' && !o.noMa ? 'x|' + KT(wornOf(st).vukhi) : ''; const w = wornOf(st); return 'k|' + KS.map(s => KT(w[s])).join('') + KT(w.vukhi); }
const RIG = new Map();
function rigOf(cls, code) {
  const key = cls + '|' + code; let e = RIG.get(key);
  if (!e) { const L = {}, c = code.slice(2); KP.forEach((p, i) => { L[p] = (KSET[cls] || 'td') + (+c[i] || 0); }); const R = new RigAtlas(L, atlases[(AT[cls] || AT.tadiem)[0]], { cls, wl: wlOf(code) }); e = { cls, code, walk: R, fight: R, rig: 1, get bake() { return bakeOf(R); } }; RIG.set(key, e); if (RIG.size > 14) for (const [k, v] of RIG) { if (RIG.size <= 14) break; if (v !== e && performance.now() - v.t > 9000) RIG.delete(k); } }
  e.t = performance.now(); return e.walk.ready() ? e : null;
}
// TRANG PHỤC: bộ hoạt ảnh vẽ riêng từng khung như model gốc (assets/tiny) · Vạn Hóa Tiên Y: ty_* đứng, đi, tf_* đánh thường, thi triển · Thủy Mặc Huyền Y: tm_*, tn_* · Huyết Mặc Tà Y: th_*, tg_* · Kỳ Bào, Ma Tướng: tk_*, tl_* · Kiếm Tiên: ks_*, kt_* · Học Phủ: hs_*, ht_* · tám bộ riêng từng nhân vật: ra_*, rb_* (a), rc_*, rd_* (b) · hình ma tu: tx_*, tz_* · áo nghề: jb_* (một tờ đủ mọi dáng)
const TY = {}, HELD = { t: { nguykhisuong: { attack: 1, cast: 1 }, duchongnhan: { attack: 1, cast: 1 } }, m: { nguykhisuong: { attack: 1, cast: 1 }, duchongnhan: { attack: 1 } }, h: { nguykhisuong: { attack: 1, cast: 1 }, duchongnhan: { attack: 1 } }, x: { nguykhisuong: { attack: 1, cast: 1 }, duchongnhan: { attack: 1 } }, q: { nguykhisuong: { attack: 1, cast: 1 }, duchongnhan: { attack: 1 } }, v: {} };   // dáng đã vẽ sẵn binh khí trong tay
class TyAtlas {
  constructor(cls, A, ma) { this.cls = cls; this.ma = ma; this.lon = ma === 'j' ? '' : tyFile(ma + cls)[0]; this.A = A; this.F = null; this.img = A.img; this.m = { ...A.m }; }
  nap() { if (this.F) return true; const F = tinyAtlas(tyFile(this.ma + this.cls)[1]); if (!F) return false; this.F = F; this.m = { ...this.A.m, anims: { ...this.A.m.anims, ...F.m.anims, ult: F.m.anims.cast } }; return true; }   // tờ đánh, thi triển nặng hơn: chỉ tải khi mình mặc hoặc người mặc ra tay
  pick(a) { if (!this.F && (a === 'ult' || !this.A.m.anims[a])) this.nap(); const F = this.F; return F && a === 'ult' ? [F, 'cast'] : F && F.m.anims[a] ? [F, a] : [this.A, this.A.m.anims[a] ? a : 'walk']; }
  draw(ctx, anim, dir, frame, x, y, scale, opts) { const [S, a] = this.pick(anim); S.draw(ctx, a, dir, frame, x, y, scale, opts); }
  frames(a) { const [S, n] = this.pick(a); return S.frames(n); }
  box(a, d) { return this.A.box(a, d); }
  source(t) { return this.A.source(t); }
  topH() { return this.A.topH(); }
  headBox() { return this.A.headBox(); }
  weapon(a) { const H = (HELD[this.ma] || HELD.m)[this.cls]; return H && H[a === 'ult' ? 'cast' : a] ? 1 : null; }
  drawIdle() { return false; }
  need() {} ready() { return true; }
}
// áo nghề: cùng một tờ cho đứng, đi, ra đòn, ngồi; niệm chiêu dùng dáng ra đòn, binh khí của nghề luôn ở trong tay
class AoAtlas extends TyAtlas {
  constructor(k, A) { super(k, A, 'j'); this.F = A; const a = A.m.anims; this.m = { ...A.m, anims: { ...a, cast: a.attack, ult: a.attack } }; }
  nap() { return true; }
  pick(a) { const M = this.A.m.anims; return [this.A, M[a] ? a : a === 'cast' || a === 'ult' ? 'attack' : 'walk']; }
  weapon() { return 1; }
}
const TYF = { t: ['ty_', 'tf_'], m: ['tm_', 'tn_'], h: ['th_', 'tg_'], x: ['tx_', 'tz_'], q: ['tk_', 'tl_'], v: ['tk_', 'tl_'], s: ['ks_', 'kt_'], d: ['hs_', 'ht_'], a: ['ra_', 'rb_'], b: ['rc_', 'rd_'], c: ['re_', 'rf_'], l: ['rg_', 'rh_'], e: ['ri_', 'rj_'], f: ['rk_', 'rl_'], g: ['rm_', 'rn_'], i: ['ro_', 'rp_'], r: ['rq_', 'rr_'], n: ['rs_', 'rt_'], o: ['ru_', 'rv_'], p: ['rw_', 'rx_'], u: ['sa_', 'sb_'], w: ['sc_', 'sd_'], y: ['se_', 'sf_'], 1: ['sg_', 'sh_'], 2: ['si_', 'sj_'], 3: ['sk_', 'sl_'], 4: ['sm_', 'sn_'], 5: ['so_', 'sp_'], 6: ['sq_', 'sr_'], 7: ['ss_', 'st_'], 8: ['su_', 'sv_'], 9: ['sw_', 'sx_'], A: ['sy_', 'sz_'], B: ['ta_', 'tb_'], C: ['tc_', 'td_'], D: ['to_', 'tp_'] }, tyFile = k => k[0] === 'j' ? ['jb_' + k.slice(1)] : (TYF[k[0]] || TYF.t).map(q => q + k.slice(1));
const maMinh = () => { const g = KIN.__tldGame, st = g && g.state, c = st && st.ol ? outfitCode(st) : ''; return c[0] === 'j' ? 'j' + c.slice(2) : (c[0] || '') + (st && st.ol ? st.ol.cls : ''); };
function tyOf(cls, ma) {
  const k = ma + cls, n = performance.now(); if (TY[k]) { TY[k].t = n; return TY[k]; } const mk = maMinh(); if (ma === 'x' && k !== mk && Object.keys(TY).length >= (gfx.touch ? 4 : 8)) return null;   // hình ma tu của người khác: đủ hạn mức rồi thì để hình gốc, khỏi tốn bộ nhớ
  const A = tinyAtlas(tyFile(k)[0]); if (!A) return null; const T = ma === 'j' ? new AoAtlas(cls, A) : new TyAtlas(cls, A, ma); TY[k] = { cls, walk: T, fight: T, bake: T, ty: 1, t: n };
  if (k === mk) T.nap(); const L = Object.entries(TY).filter(e => e[0] !== mk).sort((x, y) => x[1].t - y[1].t);   // bộ của người khác lâu không thấy thì bỏ bớt, giữ bộ mình đang mặc
  for (const [q, e] of L) { if (Object.keys(TY).length <= (gfx.touch ? 4 : 7) || n - e.t < 15000) break; delete TY[q]; tyFile(q).forEach(dropTiny); } return TY[k];
}
KIN.__olLook = o => { if (!o || !o.cls) return null; let c = ''; try { c = outfitCode({ ol: o }); } catch (e) {} const e = dressOf(o.cls, c); return e ? e.walk : null; };
// trả bộ hình đang mặc, hoặc null khi tờ mảnh chưa tải xong. Người khác thì dùng bản chụp sẵn (e.bake) cho nhẹ máy
KIN.__olRigSit = (cls, code, mine) => { const e = dressOf(cls, code); return e && !e.ty ? (mine ? e.walk : e.bake) : null; };   // người ngồi trên lưng thú mặc đúng trang bị (olthu.js)
export function dressOf(cls, code) { return !code || !AT[cls] ? null : code[0] === 'j' ? /^j\|[ctb][fm][123]$/.test(code) ? tyOf(code.slice(2), 'j') : null : laCos(code) ? tyOf(cls, code[0]) : code[0] === 'k' ? rigOf(cls, code) : null; }
// gọi mỗi khung: người chơi mặc đúng bộ đồ đang trang bị
export function outfitTick(game) {
  const p = game.player, st = game.state; if (!p || !st || !st.online || !st.ol || p.form === 'soul') return; const n = performance.now(); if (n - (p._ofT || 0) < 400) return; p._ofT = n;
  const cls = st.ol.cls, base = AT[cls]; if (!base || !atlases[base[0]]) return; const code = outfitCode(st);
  if (!code) { if (p._of) { p.atlas = atlases[base[0]]; p.fightAtlas = atlases[base[1]]; p._of = ''; } return; }
  const e = dressOf(cls, code); if (!e) return; if (e.ty) e.walk.nap(); e.mine = n; e.walk.br = olBranch(st.ol); e.walk.noW = !!st.ol.noVk;
  if (e.ty && p._nhk !== cls + code && nhSan(cls, code)) p._nhk = cls + code;   // tranh đánh thường nhuộm sẵn theo màu trang phục
  if (p.atlas !== e.walk) p.atlas = e.walk; if (e.fight && p.fightAtlas !== e.fight) p.fightAtlas = e.fight; p._of = code;
}
