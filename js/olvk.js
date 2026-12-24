// ============================================================
// NGOẠI TRANG (bản Online)
//  1) THẦN BINH LƠ LỬNG sau lưng: mỗi nhân vật một món riêng, chính đạo / ma đạo khác nhau (assets/ol_vk.webp, 6 cột × 2 hàng)
//     trễ nhịp theo bước chạy, bay lên trước khi thi triển, hào quang theo cấp cường hóa của vũ khí
//  2) TRANG PHỤC THEO ĐỒ: mũ, áo, hộ uyển, quần, giày, đai là mảnh rời mặc lên người (js/olkhung.js, assets/olr_*.webp)
// ============================================================
import { phuDraw } from './olphu.js?v=150556';
import { pbPlayer } from './olphapbao.js?v=150556';
import { assets, gfx } from './core.js?v=150556';
import { atlases } from './entities.js?v=150556';
import { Atlas } from './sprites.js?v=150556';
import { olBranch } from './oldata.js?v=150556';
import { ogState, ofTier, OF_TCOL, OG_MAT, ogLook } from './olgear.js?v=150556';
import { RigAtlas, bakeOf, wlCol } from './olkhung.js?v=150556';
import { art } from './olart.js?v=150556';
import { drawAura } from './combat.js?v=150556';
import { tinyAtlas } from './pets.js?v=150556';

const CLS = ['tadiem', 'nguykhisuong', 'tantamtu', 'covandao', 'duchongnhan', 'tadaouan'];
const CW = 224, CH = 288, now = () => performance.now() / 1000;
// kiểu: st = dựng nghiêng sau vai · pair = hai chiếc hai bên · halo = vầng sau đầu · float = lơ lửng cạnh vai; h = cao trên màn hình
export const VK = {
  tadiem: { p: { n: 'Kim Long Hoàn', k: 'halo', h: 128, y: -66, v: 0.45, col: [255, 205, 90] }, m: { n: 'Ma Long Cốt Hoàn', k: 'halo', h: 128, y: -66, v: -0.45, col: [170, 90, 255] } },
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
// BINH KHÍ YỂM PHÙ / KHẢM NGỌC: vệt sáng quấn quanh binh khí, vài giây lóe một lần (ol_wphu: phù lửa quấn · ol_wngoc: ngọc quang), 4×4 khung, Gemini vẽ
const CALM = [11, 12, 13, 14, 15, 0, 1, 2, 3];
function wpnShine(ctx, name, V, h, t, lite) {   // đang ở hệ tọa độ của binh khí: gốc ở giữa, mũi hướng lên
  const im = art(name); if (!im) return; const u = t % 3.3, fl = u < 0.75, f = fl ? 4 + Math.min(6, Math.floor(u / 0.75 * 7)) : CALM[Math.min(8, Math.floor((u - 0.75) / 2.55 * 9))]; if (lite && !fl) return; const c = im.width / 4;
  const put = (dx, dy, rot, s) => { ctx.save(); ctx.translate(dx, dy); if (rot) ctx.rotate(rot); ctx.globalAlpha = 0.95; ctx.drawImage(im, (f % 4) * c, (f >> 2) * c, c, c, -s / 2, -s / 2, s, s); if (fl && !lite) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6; ctx.drawImage(im, (f % 4) * c, (f >> 2) * c, c, c, -s / 2, -s / 2, s, s); } ctx.restore(); };
  if (V.k === 'halo') for (let i = 0; i < 3; i++) { ctx.save(); ctx.rotate(i * Math.PI * 2 / 3); put(0, -h * 0.4, Math.PI / 2, h * 0.74); ctx.restore(); }
  else if (V.k === 'board') for (const s of [-1, 1]) put(s * h * 0.36, 0, s * 0.08, h * 1.02);
  else put(0, 0, 0, h * 1.13);
}
// a: đối tượng giữ nhịp (người chơi / người khác / bảng); o: { cls, br, tier (0–5 hào quang), ph, gm (binh khí đã yểm phù, khảm ngọc), cast 0..1, front, face (đứng yên trong bảng) }
export function drawVk(ctx, a, x, y, dir, sc, o) {
  const V = vkOf(o.cls, o.br), P = POSE[dir & 7], im = art(V.w ? 'ol_wpn_' + o.cls : 'ol_vk'), cw = V.w ? 200 : CW, ch = V.w ? 360 : CH; if (!im) return; const fr = V.k === 'halo' ? P[2] : P[2]; if (!!fr !== !!o.front) return;
  const t = now() + (a._vkS ?? (a._vkS = Math.random() * 9)), S = sc / 0.85, k = V.h * S / ch * 1.02, i = CLS.indexOf(o.cls), sx = V.w ? wlCol(o.wl) * cw : (i < 0 ? 0 : i) * CW, sy = !V.w && o.br === 'm' ? CH : 0;
  // trễ nhịp theo bước chạy
  if (!o.still) { const n = performance.now(), dt = Math.min(0.1, (n - (a._vkT || n)) / 1000); a._vkT = n; if (a._vkx == null || Math.abs(a._vkx - x) > 300 || Math.abs(a._vky - y) > 300) { a._vkx = x; a._vky = y; } const e = 1 - Math.exp(-dt * 11); a._vkx += (x - a._vkx) * e; a._vky += (y - a._vky) * e; }
  const lite = o.lite || gfx.low, lx = o.still ? 0 : Math.max(-20, Math.min(20, a._vkx - x)), ly = o.still ? 0 : Math.max(-12, Math.min(12, a._vky - y)), cast = o.cast || 0, up = Math.sin(Math.min(1, cast) * Math.PI);
  const bob = Math.sin(t * 2.1) * 3.2 * S, tier = o.tier || 0, col = tier ? OF_TCOL[tier] : V.col, G = glow(V.w ? 'w' + o.cls + wlCol(o.wl) : o.cls + o.br, im, sx, sy, cw, ch, col), pu = 0.42 + 0.16 * Math.sin(t * 3) + 0.08 * tier + up * 0.4;
  const one = (dx, dy, rot, s0, s1, al = 1, qx = 1) => {   // vẽ một phần ngang [s0,s1] của ô
    ctx.save(); ctx.translate(x + dx * S + lx, y + dy * S + ly + bob - up * 20 * S); ctx.rotate(rot); if (qx !== 1) ctx.scale(qx, 1); const w = cw * k * (s1 - s0), h = ch * k; ctx.imageSmoothingQuality = lite ? 'low' : 'high';
    if (G && !lite) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, pu) * al; const gw = G.width, gh = G.height, f = 2 * k; ctx.drawImage(G, -w / 2 - 20 * f, -h / 2 - 20 * f, gw * f, gh * f); ctx.globalCompositeOperation = 'source-over'; }
    ctx.globalAlpha = al; ctx.drawImage(im, sx, sy, cw, ch, -w / 2, -h / 2, w, h); if (o.gm) wpnShine(ctx, 'ol_wngoc', V, h, t + 1.6, lite); if (o.ph) wpnShine(ctx, 'ol_wphu', V, h, t, lite); ctx.restore(); };
  const sway = Math.sin(t * 1.3) * 0.05, al = 1;
  if (V.k === 'st') one(P[0], -66, P[1] * (1 - up) + sway - up * 0.02, 0, 1, al);
  else if (V.k === 'board') one(P[0] * 0.3, -76 + Math.sin(t * 1.7) * 2, sway * 1.5 * (1 - up) - up * 0.12, 0, 1, al, dir === 2 || dir === 6 ? 0.66 : 1);
  else if (V.k === 'halo') { ctx.save(); one(P[0] * 0.5, V.y ?? -88, t * (V.v ?? 0.7), 0, 1); ctx.restore(); }
  else { const s = dir >= 1 && dir <= 3 ? 1 : dir >= 5 ? -1 : 1, d = (dir === 0 || dir === 4 ? 36 : 31) * s; if (V.w) { one(d, -82, 0.55 + sway * 2, 0, 1); one(d, -82, -0.55 + sway * 2, 0, 1); } else one(d, -84, sway * 2, 0, 1); }
  // tinh điểm bay quanh (tính theo thời gian, không cấp phát)
  if (!lite) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgb(${col.join(',')})`; const n = 3 + tier;
    for (let q = 0; q < n; q++) { const u = (t * (0.35 + q * 0.05) + q * 0.37) % 1, an = q * 2.4 + t * 0.6, r = (16 + q * 5) * S; ctx.globalAlpha = (1 - u) * 0.85; const s = (2.6 - 1.6 * u) * S; ctx.fillRect(x + lx + P[0] * S + Math.cos(an) * r - s / 2, y - (46 + u * 62) * S + Math.sin(an * 1.7) * 7 * S, s, s); } ctx.restore(); }
}
const wornOf = st => { const g = ogState(st), r = {}; for (const [s, u] of Object.entries(g.on)) { const it = g.bag.find(b => b.uid === u); if (it) r[s] = it; } return r; };
export function vkInfo(st) { const w = wornOf(st).vukhi; return { cls: st.ol.cls, br: olBranch(st.ol), tier: w ? ofTier(w.lv || 0) : 0, wl: w ? ogLook(w) : 0, ph: w && (w.ph || []).some(Boolean) ? 1 : 0, gm: w && (w.gems || []).some(Boolean) ? 1 : 0 }; }
export const wlOf = code => { const c = (code || '').slice(2); return +((code || '')[0] === 't' || c[0] === 'c' ? c[(code || '')[0] === 't' ? 0 : 1] : c[6]) || 0; };   // kiểu vũ khí ghi trong mô tả trang phục
export const vkHeld = (cls, br) => !!vkOf(cls, br).w;   // vật lơ lửng chính là vũ khí: ra đòn thì cầm vào tay
// model gốc: Ngụy Khi Sương rút kiếm khi đánh và thi triển, Dục Hồng Nhan cầm trượng khi đánh thường → vật lơ lửng sau lưng tạm ẩn
const DHELD = { nguykhisuong: { attack: 1, cast: 1, ult: 1 }, duchongnhan: { attack: 1 } };
export const inHand = (cls, F, anim) => !!(F && (F.weapon ? F.weapon(anim) : DHELD[cls] && DHELD[cls][anim]));
// lớp sau / trước nhân vật của người chơi
export function vkPlayer(ctx, p, front) {
  if (!front && globalThis.__olLvBack && p.state && p.state.online) globalThis.__olLvBack(ctx, p);
  if (!front && p.state && p.state.online && p.state.ol && !p.hidden && !p.dead && p.form !== 'soul' && !p.state.ol.noAura && globalThis.__ofTierNow) { const T = globalThis.__ofTierNow(); if (T.s) setAura(ctx, p.state.ol.cls, olBranch(p.state.ol), T.s.q + 1, p.x, p.y - (p._lift || 0) - (p._thuUp || 0) + 6, p.scale || 0.85); }
  if (p._phr) phuDraw(ctx, p, front);
  if (p.state && p.state.online && p.state.ol && !p.hidden && !p.dead && p.form !== 'soul') pbPlayer(ctx, p, front);
  { const s = p.state; if (s && s.online && s.ol && !p.hidden && !p.dead && p.form !== 'soul' && globalThis.__olOrbit) globalThis.__olOrbit(ctx, s.ol.cls, olBranch(s.ol), p.x, p.y - (p._lift || 0) - (p._thuUp || 0), p.scale || 0.85, front, s.ol); }
  const st = p.state; if (!st || !st.online || !st.ol || st.ol.noVk || p.hidden || p.dead || p.form === 'soul') return; const I = p._vkI && performance.now() - p._vkIt < 1000 ? p._vkI : (p._vkIt = performance.now(), p._vkI = vkInfo(st)), hp = p.heroPose; if ((hp || p.combo) && vkHeld(I.cls, I.br) && inHand(I.cls, p.fightAtlas, hp ? hp.anim : 'attack')) return;   // đã cầm trong tay
  drawVk(ctx, p, p.x, p.y - (p._lift || 0) - (p._thuUp || 0) + (p._onMount ? (p._sit || 0) : 0), p.dir, p.scale || 0.85, { ...I, front, cast: hp ? hp.t / hp.dur : 0 });
}
globalThis.__olVk = vkPlayer;
// HÀO QUANG BỘ ĐỒ (đủ 10 món cùng bậc): dùng lại tranh hào quang của bản truyện, mỗi nhân vật và nhánh tu một kiểu; phẩm càng cao càng rực
const AUR = { tadiem: ['long', 'tim', [255, 190, 80], [205, 90, 255]], nguykhisuong: ['kiem', 'huyet', [255, 235, 170], [255, 60, 60]], tantamtu: ['hoa', 'hacam', [255, 140, 185], [220, 50, 60]], covandao: ['tinh', 'loi', [130, 150, 255], [150, 100, 255]], duchongnhan: ['phuong', 'ma', [255, 130, 50], [190, 80, 230]], tadaouan: ['bang', 'thuy', [120, 200, 255], [90, 190, 230]] };
export function setAura(ctx, cls, br, q, x, y, sc, k = 1) { const A = AUR[cls]; if (!A || !(q > 0)) return; const m = br === 'm' ? 1 : 0; drawAura(ctx, { x, y, scale: sc, dk: 0.92 + q * 0.035 }, A[2 + m], (0.42 + q * 0.11) * k, A[m]); }

// ---------- TRANG PHỤC THEO ĐỒ ----------
const AT = { tadiem: ['tadiem', 'hf_tadiem'], nguykhisuong: ['nv_nguykhisuong', 'cb_nguykhisuong'], tantamtu: ['tantamtu', 'tantamtu2'], covandao: ['covandao', 'm_cvd'], duchongnhan: ['duchongnhan', 'm_dhn1'], tadaouan: ['nv_tadaouan', 'cb_tadaouan'] };
// mô tả trang phục từ đồ đang mặc → "k|" + 6 số (kiểu của mũ, áo, hộ uyển, quần, giày, đai; 7 = bộ đặc thù) + 1 số kiểu vũ khí, gửi được cho người khác.
// Cả sáu nhân vật đều dựng bằng khung xương: thân người riêng, mỗi món đồ là mảnh rời mặc lên người, đổi món nào thì đúng món đó đổi kiểu dáng.
// Mặc trang phục (Vạn Hóa Tiên Y) thì "k|c" + kiểu vũ khí. Tắt "Đổi hình theo trang bị" thì trả về hình gốc của nhân vật
const KS = ['mu', 'ao', 'hoyen', 'quan', 'giay', 'dai'], KP = ['mu', 'ao', 'tay', 'quan', 'giay', 'dai'], KT = it => it ? ogLook(it) : 0;
const KSET = { tadiem: 'td', nguykhisuong: 'nks', tantamtu: 'ttt', covandao: 'cvd', duchongnhan: 'dhn', tadaouan: 'tdu' };   // tờ mảnh trang phục của từng nhân vật (bộ 0–5)
export const COSRIG = { tadiem: 'td6', nguykhisuong: 'nks6', tantamtu: 'ttt6', covandao: 'cvd6', duchongnhan: 'dhn6', tadaouan: 'tdu6' };
// Mặc định hiện MODEL GỐC của nhân vật; bật "Đổi hình theo trang bị" (o.lookG) mới dựng hình theo đồ. Tiên Y có bộ hoạt ảnh vẽ riêng: "t|" + kiểu vũ khí
export function outfitCode(st) {
  if (!st || !st.ol) return ''; const o = st.ol, c = o.cos; if (c && c.on && !c.hide && c.own && c.own[c.on]) return 't|' + KT(wornOf(st).vukhi);
  if (!o.lookG) return ''; const w = wornOf(st); return 'k|' + KS.map(s => KT(w[s])).join('') + KT(w.vukhi); }
const RIG = new Map();
function rigOf(cls, code) {
  const key = cls + '|' + code; let e = RIG.get(key);
  if (!e) { const L = {}, c = code.slice(2); KP.forEach((p, i) => { L[p] = c[0] === 'c' ? COSRIG[cls] || 'td6' : (KSET[cls] || 'td') + (+c[i] || 0); }); const R = new RigAtlas(L, atlases[(AT[cls] || AT.tadiem)[0]], { cls, wl: wlOf(code) }); e = { cls, code, walk: R, fight: R, rig: 1, get bake() { return bakeOf(R); } }; RIG.set(key, e); if (RIG.size > 14) for (const [k, v] of RIG) { if (RIG.size <= 14) break; if (v !== e && performance.now() - v.t > 9000) RIG.delete(k); } }
  e.t = performance.now(); return e.walk.ready() ? e : null;
}
// VẠN HÓA TIÊN Y: bộ hoạt ảnh vẽ riêng từng khung như model gốc (assets/tiny: ty_* đứng, đi · tf_* đánh thường, thi triển)
const TY = {}, HELD = { nguykhisuong: { attack: 1, cast: 1 }, duchongnhan: { attack: 1, cast: 1 } };   // dáng đã vẽ sẵn binh khí trong tay
class TyAtlas {
  constructor(cls, A, F) { this.cls = cls; this.A = A; this.F = F; this.img = A.img; this.m = { ...A.m, anims: { ...A.m.anims, ...F.m.anims, ult: F.m.anims.cast } }; }
  pick(a) { return a === 'ult' ? [this.F, 'cast'] : this.F.m.anims[a] ? [this.F, a] : [this.A, a]; }
  draw(ctx, anim, dir, frame, x, y, scale, opts) { const [S, a] = this.pick(anim); S.draw(ctx, a, dir, frame, x, y, scale, opts); }
  frames(a) { const [S, n] = this.pick(a); return S.frames(n); }
  box(a, d) { return this.A.box(a, d); }
  source(t) { return this.A.source(t); }
  topH() { return this.A.topH(); }
  headBox() { return this.A.headBox(); }
  weapon(a) { const H = HELD[this.cls]; return H && H[a === 'ult' ? 'cast' : a] ? 1 : null; }
  drawIdle() { return false; }
  need() {} ready() { return true; }
}
function tyOf(cls) { if (TY[cls]) return TY[cls]; const A = tinyAtlas('ty_' + cls), F = tinyAtlas('tf_' + cls); if (!A || !F) return null; const T = new TyAtlas(cls, A, F); return (TY[cls] = { cls, walk: T, fight: T, bake: T, ty: 1 }); }
globalThis.__olLook = o => { if (!o || !o.cls) return null; let c = ''; try { c = outfitCode({ ol: o }); } catch (e) {} const e = dressOf(o.cls, c); return e ? e.walk : null; };
// trả bộ hình đang mặc, hoặc null khi tờ mảnh chưa tải xong. Người khác thì dùng bản chụp sẵn (e.bake) cho nhẹ máy
export function dressOf(cls, code) { return !code || !AT[cls] ? null : code[0] === 't' ? tyOf(cls) : code[0] === 'k' ? rigOf(cls, code) : null; }
// gọi mỗi khung: người chơi mặc đúng bộ đồ đang trang bị
export function outfitTick(game) {
  const p = game.player, st = game.state; if (!p || !st || !st.online || !st.ol || p.form === 'soul') return; const n = performance.now(); if (n - (p._ofT || 0) < 400) return; p._ofT = n;
  const cls = st.ol.cls, base = AT[cls]; if (!base || !atlases[base[0]]) return; const code = outfitCode(st);
  if (!code) { if (p._of) { p.atlas = atlases[base[0]]; p.fightAtlas = atlases[base[1]]; p._of = ''; } return; }
  const e = dressOf(cls, code); if (!e) return; e.mine = n; e.walk.br = olBranch(st.ol); e.walk.noW = !!st.ol.noVk;
  if (p.atlas !== e.walk) p.atlas = e.walk; if (e.fight && p.fightAtlas !== e.fight) p.fightAtlas = e.fight; p._of = code;
}
export const matName = t => OG_MAT[t - 1] || '';
