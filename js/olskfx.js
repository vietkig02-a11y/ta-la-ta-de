// Bản Online · CHIÊU THỨC HOẠT ẢNH 16 KHUNG (Gemini vẽ, 4×4 ô, 384px/khung, có kênh trong suốt)
//  Mỗi chiêu là một kịch bản theo thời gian: gồng → lao (nhanh dần) → khựng một nhịp ngay trước khi chạm → nổ (rung, lõm đất).
//  Ảnh assets/pfx/pfx_x16_<mã>.webp chỉ tải khi cần (theo nhân vật đang chơi) để điện thoại không nặng.
import { assets, bus, gfx, bitmap, coAvif } from './core.js?v=489853';
import { fx, particle, addFx, PFX } from './combat.js?v=489853';
import { OL_SKILLS_MA } from './oldata.js?v=489853';
import { OL_SKILLS2 } from './olsk2.js?v=489853';
import { crater } from './olfx.js?v=489853';
import { nhuom, nhMa } from './olnhuom.js?v=489853';

// điểm neo trong khung (tỉ lệ): chiêu bay neo giữa khung, chiêu chạm đất neo tại mặt đất
const A = {
  td1: [0.5, 0.5], td2: [0.5, 0.91], td4: [0.55, 0.5], td5: [0.5, 0.9], td6: [0.5, 0.88], td7: [0.5, 0.88], 
  nks2: [0.5, 0.5], nks3: [0.5, 0.73], nks5: [0.5, 0.89], nks6: [0.5, 0.68], nks7: [0.5, 0.5], nks8a: [0.5, 0.5], 
  nks_ult: [0.5, 0.867], tdj: [0.5, 0.5], tdk: [0.5, 0.5],
  tttj: [0.5, 0.5], ttt1: [0.5, 0.5], ttt3: [0.5, 0.84], ttt6: [0.5, 0.76], ttt8: [0.5, 0.74],
  dhn2: [0.5, 0.5], dhn3: [0.5, 0.82], dhn5: [0.5, 0.84], dhn6: [0.5, 0.78], dhn8: [0.5, 0.5],
  dhnj: [0.5, 0.5], dhn1: [0.5, 0.5], cvdj: [0.5, 0.5], tdqj: [0.5, 0.5], tdq3: [0.5, 0.75], tdq6: [0.5, 0.8], tdq8: [0.5, 0.84],
  td3: [0.5, 0.85], nks2h: [0.5, 0.5], nks7h: [0.5, 0.85], nks8d: [0.5, 0.88], 
  ttt2c: [0.5, 0.5], ttt9: [0.5, 0.88], cvd7b: [0.5, 0.85], cvd8m: [0.5, 0.86], dhn7b: [0.5, 0.85], 
  ttt4b: [0.5, 0.5], ttt5b: [0.5, 0.5], tdq1: [0.5, 0.84], tdq4b: [0.5, 0.5], 
  nks4d: [0.5, 0.86],
};
// đăng ký vào PFX để biểu tượng và ảnh minh hoạ trong bảng Kỹ năng dùng chính hoạt ảnh mới (ic = khung đẹp nhất)
const IC = { nks_ult: 6, dhnj: 4, dhn1: 2, td1: 5, td2: 4, td4: 9, td5: 2, td6: 6, td7: 9, nks2: 6, nks3: 6, nks5: 6, nks6: 7, nks7: 6, nks8a: 7, tttj: 6, ttt1: 3, ttt3: 6, ttt6: 6, ttt8: 9, dhn2: 3, dhn3: 5, dhn5: 9, dhn6: 6, dhn8: 6, cvdj: 3, tdqj: 3, tdq3: 7, tdq6: 6, tdq8: 7, td3: 6, nks2h: 5, nks7h: 9, nks8d: 6, ttt4b: 7, ttt5b: 6, tdq1: 6, tdq4b: 11, ttt2c: 7, ttt9: 9, cvd7b: 6, cvd8m: 8, dhn7b: 9, nks4d: 9 };
// MA ĐẠO: mỗi chiêu một tờ riêng; vai trò (bay · nện tại chỗ · trồi lên · giáng xuống · hộ thể) lấy từ dữ liệu chiêu
const MA = {};   // mã tờ → { cls, role }
for (const [cls, L] of Object.entries(OL_SKILLS_MA)) for (const s of L) if (!s.troi) MA[s.art.slice(4)] = { cls, role: s.t === 'buff' ? 'buff' : s.anim.slice(3) };
const MA_ANCHOR = { bolt: [0.5, 0.5], stamp: [0.5, 0.5], clap: [0.5, 0.5], rise: [0.5, 0.88], fall: [0.5, 0.86], buff: [0.5, 0.87], rifts: [0.5, 0.5], erupt: [0.5, 0.74] };
// khung mạnh nhất (nện / bùng nổ) của từng tờ
const MA_PEAK = { ma_td2: 6, ma_td7: 9, ma_nks2: 6, ma_nks7: 6, ma_cvd4: 9, ma_cvd7: 10, ma_ttt7: 8, ma_dhn7: 10, ma_tdq7: 8, ma_td4: 5, ma_nks4: 3, ma_ttt4: 8, ma_ttt5: 7, ma_dhn4: 8, ma_tdq4: 10, ma_tdq5: 7 };
for (const [k, m] of Object.entries(MA)) { A[k] = MA_ANCHOR[m.role]; IC[k] = MA_PEAK[k] ?? { bolt: 5, stamp: 8, rise: 7, fall: 6, buff: 6, rifts: 6, erupt: 9 }[m.role]; }
Object.assign(A, { ma_td4: [0.5, 0.86], ma_td7: [0.5, 0.5], ma_nks4: [0.5, 0.81], ma_nks8: [0.5, 0.9], ma_cvd4: [0.5, 0.5], ma_cvd7: [0.5, 0.5], ma_cvd8: [0.5, 0.5], ma_tdq5: [0.5, 0.5], ma_tdq7: [0.5, 0.5], ma_ttt5: [0.52, 0.85], ma_dhn7: [0.5, 0.5],
  ma_cvd4b: [0.5, 0.5], ma_cvd8b: [0.5, 0.86], tdq5c: [0.5, 0.85], tdq7c: [0.7, 0.88], cvd3c: [0.5, 0.86], cvd6e: [0.5, 0.85] });
Object.assign(IC, { ma_td4: 6, ma_td7: 7, ma_nks4: 6, ma_nks8: 8, ma_cvd2: 5, ma_cvd4: 6, ma_cvd7: 6, ma_cvd8: 7, ma_tdq2: 4, ma_tdq5: 5, ma_tdq7: 6, ma_dhn7: 8, ma_ttt5: 6, ma_ttt7: 5, ma_cvd4b: 6, ma_cvd8b: 4, tdq5c: 7, tdq7c: 8, cvd3c: 6, cvd6e: 6 });
for (const c of ['td', 'nks', 'ttt', 'cvd', 'dhn', 'tdq']) for (const m of ['', 'm']) { A['tr_' + m + c] = [0.5, 0.8]; IC['tr_' + m + c] = 6; }   // chiêu trói chân cấp 90
// CHIÊU NGHỀ ẨN · THẾ LỰC · THẦN MINH: tờ 16 khung diễn trọn tại mục tiêu; XPK = khung chạm mạnh nhất (khung gây sát thương)
const XPK = { tl_cp1: 9, tl_cp2: 7, tl_cp3: 7, tl_td1: 9, tl_td2: 10, tl_td3: 11, tl_dp1: 10, tl_dp2: 10, tl_dp3: 10, tl_tt1: 7, tl_tt2: 9, tl_tt3: 7, tl_gh1: 8, tl_gh2: 12, tl_gh3: 6, ng_dan1: 9, ng_tran1: 12, ng_phu1: 9, tm_yen1: 7, tm_yen2: 8, tm_dao1: 7, tm_dao2: 10, tm_ydt1: 10, tm_ydt2: 8,
  pb_tdp: 6, pb_tdm: 8, pb_ksp: 8, pb_ksm: 9, pb_asp: 7, pb_asm: 9, pb_txp: 7, pb_txm: 10, pb_hpp: 10, pb_hpm: 8, pb_btp: 6, pb_btm: 7,   // pb_: chiêu của pháp bảo (olphapbao.js)
  nh_hoa: 6, nh_tho: 6, nh_kim: 6, nh_thuy: 6, nh_moc: 6, nh_khac: 5, nh_quy: 7, nh_hoan: 6 };   // nh_: phản ứng ngũ hành (olhanh.js), nh_hoan: pháo hoa tán thưởng (oltuong.js)
for (const k of Object.keys(XPK)) { A[k] = k.startsWith('tm_') ? [0.5, 0.74] : [0.5, 0.82]; IC[k] = XPK[k]; }
Object.assign(A, { nh_hoa: [0.5, 0.86], nh_tho: [0.5, 0.84], nh_kim: [0.5, 0.79], nh_thuy: [0.5, 0.81], nh_moc: [0.5, 0.87], nh_khac: [0.5, 0.8], nh_quy: [0.5, 0.76], nh_hoan: [0.5, 0.81] });
for (const k of ['tl_cp4', 'tl_td4', 'tl_dp4', 'tl_tt4', 'tl_gh4', 'ng_dan2', 'ng_tran2', 'ng_phu2']) { A[k] = [0.5, 0.86]; IC[k] = 7; }
const maCls = k => k.slice(3).replace(/\d+$/, '');
const MA_COL = { td: [255, 60, 80], nks: [255, 55, 85], ttt: [190, 120, 255], cvd: [235, 70, 150], dhn: [205, 110, 255], tdq: [150, 175, 255] };
const MA_TAIL = { td: 1, nks: 1, ttt: 3, cvd: 1, dhn: 3, tdq: 5 };
// BÍ KỸ (olsk2.js): 108 tờ b_<nhánh><số>, điểm neo và khung biểu tượng theo vai của chiêu
const BK = {}, BK_ANC = { B: [0.5, 0.5], S: [0.5, 0.5], F: [0.5, 0.86], V: [0.5, 0.86], R: [0.5, 0.88], Q: [0.5, 0.82], N: [0.5, 0.64], H: [0.5, 0.87] }, BK_IC = { B: 5, S: 6, F: 6, V: 5, R: 7, Q: 5, N: 7, H: 6 };
for (const [cls, q] of Object.entries(OL_SKILLS2)) for (const [br, L] of Object.entries(q)) for (const s of L) if (!s.pt) { const k = s.art.slice(4); BK[k] = { cls, br, vai: s.vai }; A[k] = BK_ANC[s.vai]; IC[k] = BK_IC[s.vai]; }
const bkG = k => k.slice(2).replace(/\d+$/, '');   // b_mtd3 → mtd
for (const k of Object.keys(IC)) PFX['x16_' + k] = { fw: 384, fh: 384, cols: 4, n: 16, fps: 14, pivot: [384 * A[k][0], 384 * A[k][1]], add: false, ic: IC[k], smooth: true };
const SETS = { tadiem: ['tdj', 'tdk', 'td1', 'td2', 'td3', 'td4', 'td5', 'td6', 'td7'], nguykhisuong: ['nks2', 'nks2h', 'nks3', 'nks4d', 'nks5', 'nks6', 'nks7', 'nks7h', 'nks8a', 'nks8d'],
  covandao: ['cvd3c', 'cvdj', 'cvd6e', 'cvd7b', 'cvd8m'], duchongnhan: ['dhnj', 'dhn1', 'dhn2', 'dhn3', 'dhn5', 'dhn6', 'dhn7b', 'dhn8'], tantamtu: ['tttj', 'ttt1', 'ttt2c', 'ttt3', 'ttt4b', 'ttt5b', 'ttt6', 'ttt8', 'ttt9'], tadaouan: ['tdq1', 'tdqj', 'tdq3', 'tdq4b', 'tdq5c', 'tdq6', 'tdq7c', 'tdq8'] };
const REQ = {};
// khung của biểu tượng / ảnh minh hoạ tính theo cỡ thật của tờ ảnh
function fitMeta(k, im) { const m = PFX['x16_' + k], w = im.width / 4; if (m && m.fw !== w && w > 0) { m.fw = m.fh = w; m.pivot = [w * A[k][0], w * A[k][1]]; } }
// cỡ tờ: máy tính dùng tờ gốc 1536 · điện thoại dùng m16_ (1024) · chiêu của người khác khi đông dùng s16_ (512, nhẹ hơn 9 lần). Ảnh giải mã sẵn ở luồng phụ.
const SM = new Map(), SMR = {};
export function skSmall(k) {
  let v = SM.get(k); if (v) { v.u = performance.now(); return v.im; }
  const u = assets.skUrl && assets.skUrl['pfx/s16_' + k]; if (!u) return skImg(k);
  if (!SMR[k]) { SMR[k] = 1; bitmap(u).then(im => { SM.set(k, { im, u: performance.now() }); while (SM.size > (gfx.touch ? 64 : 110)) { let o = null; for (const [q, x] of SM) if (!o || x.u < o[1].u) o = [q, x]; SM.delete(o[0]); SMR[o[0]] = 0; } }, () => { SMR[k] = 2; setTimeout(() => { SMR[k] = 0; }, 8000); }); }
  return assets.real('pfx/pfx_x16_' + k);
}
export function skImg(k) {
  const key = 'pfx/pfx_x16_' + k, have = assets.img[key]; if (have) { fitMeta(k, have); return have; }
  const U = assets.skUrl, u = U && ((gfx.touch && U['pfx/m16_' + k]) || U[key] || U['pfx/m16_' + k]);   // tờ chỉ có cỡ nhỏ (rồng kiểu cũ cho máy yếu) thì máy tính cũng dùng cỡ nhỏ
  if (!u) return null;
  if (!REQ[key]) { REQ[key] = 1; if (FILM.test(k)) film(k, key, u); else assets.loadBmp(key, u).then(im => fitMeta(k, im), () => { REQ[key] = 0; }); }
  return null;
}
// tranh của đoạn đột phá (dùng cả cho WebGL): giữ thẻ ảnh thường; điện thoại thu tờ 1536 về 1024 ngay lúc tải
const FILM = /^(bt|kp|dt|tm|kd|kf|kq|kr|dm|gq|lk)_/;
async function film(k, key, u) {
  if (/\.avif/.test(u) && !(await coAvif())) return bitmap(u).then(v => { assets.img[key] = v; fitMeta(k, v); }, () => { REQ[key] = 0; });
  const im = new Image(); im.src = u;
  const slim = () => { if (!gfx.touch || im.naturalWidth <= 1024 || im.naturalWidth !== im.naturalHeight) return im; const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); if (!g) return im; g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, 1024, 1024); return c; };
  const done = () => { const v = slim(); assets.img[key] = v; fitMeta(k, v); };
  const plain = () => { if (im.complete && im.naturalWidth) done(); else { im.onload = done; im.onerror = () => { REQ[key] = 0; }; } };
  if (im.decode) im.decode().then(done, plain); else plain();
}
const SETS_MA = {}; for (const [k, m] of Object.entries(MA)) (SETS_MA[m.cls] || (SETS_MA[m.cls] = [])).push(k);
SETS_MA.covandao.push('ma_cvd4b', 'ma_cvd8b', 'ma_riftc');   // tờ phụ: chòm sao quanh thân, thiên thạch, khe nứt không gian
SETS_MA.nguykhisuong?.push('ma_nks8r'); SETS_MA.tadaouan?.push('ma_rifti');   // trận đồ dưới chân · khe nứt băng
// nạp trước tờ nhỏ cho mọi người trong trận (bang chiến, tổ đội, trợ chiến boss) để lúc tung chiêu không phải chờ
export function skPreloadFar(list) { const S = new Set(); for (const h of list) S.add(h.cls + (h.br === 'm' ? 'm' : 'p')); for (const q of S) { const cls = q.slice(0, -1), br = q.slice(-1), basic = (SETS[cls] || []).filter(k => /j$|^tdk/.test(k)); for (const k of br === 'm' ? [...basic, ...(SETS_MA[cls] || [])] : SETS[cls] || []) skSmall(k); } }
export function skPreload(cls, br) {
  const basic = (SETS[cls] || []).filter(k => /j$|^tdk/.test(k));   // đạn / đòn đánh thường dùng chung hai đạo
  for (const k of br === 'm' ? [...basic, ...(SETS_MA[cls] || [])] : SETS[cls] || []) skImg(k);
  if (cls === 'tadiem' && br !== 'm') { assets.img['pfx/pfx_g_rong']; assets.img['pfx/pfx_g_rong_b']; }   // long trảo của bản offline (chiêu 8)
}

// bí kỹ: chỉ nạp những chiêu đã học
export function skPreload2(L) { for (const s of L) if (s && s.pt) { if (globalThis.__olPTTai) globalThis.__olPTTai(s.art.slice(3)); } else if (s && s.art) skImg(s.art.replace(/^x16_/, '')); }
const laBk = (key, cls, br) => { const b = BK[key.slice(12)]; return !!b && b.cls === cls && b.br === (br === 'm' ? 'm' : 'p'); };

// 'high' bắt máy dựng cả chuỗi ảnh thu nhỏ cho từng tờ: điện thoại dùng 'low' (tờ đã được thu sẵn đúng cỡ)
const SMOOTH = () => gfx.touch ? 'low' : 'high';
// ---------- vẽ một khung: (x, y) là điểm neo, size = cạnh ô trên màn hình (đơn vị thế giới) ----------
let LITE = false;   // đang vẽ chiêu của người khác giữa đám đông
function cell(g, k, f, x, y, size, o = {}) {
  const im0 = LITE ? skSmall(k) : skImg(k); if (!im0 || size <= 0) return; const im = o.nh ? nhuom((LITE ? 's_' : '') + k, o.nh, im0) || im0 : im0;   // nh: màu theo trang phục (đánh thường)
  { const V = gfx.view, m = size * 1.1; if (V && (x < V[0] - m || x > V[2] + m || y < V[1] - m || y > V[3] + m)) return; }   // ngoài màn hình
  const fw = im.width / 4, fh = im.height / 4, a = A[k] || [0.5, 0.5], al = o.alpha ?? 1; if (al <= 0) return;
  f = Math.max(0, Math.min(15, f | 0));
  g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); if (o.flip) g.scale(1, -1); if (o.sx || o.sy) g.scale(o.sx || 1, o.sy || 1);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = SMOOTH(); g.globalAlpha = al;
  const sx = (f % 4) * fw, sy = ((f / 4) | 0) * fh, dx = -a[0] * size, dy = -a[1] * size;
  g.drawImage(im, sx, sy, fw, fh, dx, dy, size, size);
  const glow = LITE ? 0 : o.glow ?? 0.28; if (glow > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * glow; g.drawImage(im, sx, sy, fw, fh, dx, dy, size, size); }
  g.restore();
}

// ---------- đuôi sáng cho vật đang bay (tờ 6 dải Gemini: vàng, đỏ, hồng, tím sao, lửa, băng) ----------
const TAIL_P = { td: 0, nks: 1, ttt: 2, cvd: 3, dhn: 4, tdq: 5 };
export const TAIL_ROW = k => k.startsWith('b_') ? (g => TAIL_P[g] ?? MA_TAIL[g.slice(1)])(bkG(k)) : k.startsWith('ma_') ? MA_TAIL[maCls(k)] : k.startsWith('tdq') ? 5 : k.startsWith('td') ? 0 : k.startsWith('nks') ? 1 : k.startsWith('ttt') ? 2 : k.startsWith('cvd') ? 3 : 4;
// tờ có đầu đạn và đuôi vẽ liền một hình (đầu nằm lệch về phía trước ô): không chắp thêm dải đuôi
const WHOLE = new Set(['dhnj', 'tdqj', 'cvdj', 'dhn1']), HEAD = 0.2;
export function tail(g, row, x, y, ang, len, h, al = 1) {
  const im = assets.img['pfx/pfx_tails']; if (!im || len < 8 || al <= 0.02) return; { const V = gfx.view; if (V && (x < V[0] - 160 || x > V[2] + 160 || y < V[1] - 160 || y > V[3] + 160)) return; }
  const rh = im.height / 6, hh = h * (1 + 0.14 * Math.sin(performance.now() / 28 + x * 0.07));
  g.save(); g.translate(x, y); g.rotate(ang); if (Math.cos(ang) < 0) g.scale(1, -1);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.globalAlpha = al * 0.95;
  g.drawImage(im, 0, row * rh, im.width, rh, -len + hh * 0.25, -hh / 2, len, hh);
  if (!LITE) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * 0.35; g.drawImage(im, 0, row * rh, im.width, rh, -len + hh * 0.25, -hh / 2, len, hh); }
  g.restore();
}

// màu chiêu → dải đuôi cùng tông (không có tông gần thì trả -1, vd. độc xanh)
const TAIL_COL = [[255, 205, 110], [255, 80, 90], [255, 140, 180], [180, 150, 255], [255, 130, 60], [170, 225, 255]];
export function tailRowOf(c) { if (!c) return -1; let b = -1, bd = 95; TAIL_COL.forEach((t, i) => { const d = Math.hypot(t[0] - c[0], t[1] - c[1], t[2] - c[2]); if (d < bd) { bd = d; b = i; } }); return b; }
function colTail(g, c, x, y, ang, len, h, al) { const r = tailRowOf(c); if (r < 0) return false; tail(g, r, x, y, ang, len, h, al); return true; }

// ---------- hàng đợi hiệu ứng ----------
let E = [];
export function skClear() { E = []; }
let NEW = null;   // các hiệu ứng vừa tạo bởi lần thi triển hiện tại (để chỉnh nhịp cho đúng thời gian trúng đòn chung)
const add = (o) => { if (E.length > (gfx.touch ? 60 : 90)) { const i = E.findIndex(e => e.far && !e.buff); E.splice(i < 0 ? 0 : i, 1); } o.t = -(o.delay || 0); E.push(o); if (NEW) NEW.push(o); return o; };
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v, lerp = (a, b, k) => a + (b - a) * k;
const inQ = k => k * k * k, outQ = k => 1 - (1 - k) ** 3;
const shake = v => { fx.shake = Math.max(fx.shake, v); };
const va = k => bus.emit('sfx', { n: 'va', k });   // tiếng va chạm
const thud = (v = 6) => { shake(v); va('crash'); };
const tap = () => va('qihit');
function debris(x, y, col, n = 8, v = 220) { if (QUIET) n = gfx.touch || gfx.low ? 0 : Math.min(3, n); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = v * (0.35 + Math.random() * 0.65);
  particle(x, y - 4, { vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.45 - 140 - Math.random() * 120, g: 820, life: 0.45 + Math.random() * 0.3, size: 2 + Math.random() * 3, col, shape: 'sq' }); } }
// khung theo thời gian: list = [[khung, giây], ...]
function at(list, t) { for (const [f, d] of list) { if (t < d) return { f, k: t / d }; t -= d; } return null; }
const dur = list => list.reduce((a, s) => a + s[1], 0);
const run = (a, b, d) => { const L = [], n = Math.abs(b - a) + 1; for (let i = 0; i < n; i++) L.push([a + (b >= a ? i : -i), d]); return L; };
// bám theo mục tiêu còn sống
const track = e => { if (e.tg && !e.tg.dead) { e.x = e.tg.x; e.y = e.tg.y; } };
const body = tg => 44 * (tg.scale || 1);

// ---- diễn tại chỗ: chạy list khung ở (x, y) hoặc bám mục tiêu; hitAt = giây gây sát thương ----
function stamp(k, o) {
  const T = dur(o.list);
  return add({ k, ...o, hit0: o.onHit ? o.hitAt ?? 0 : null, upd(e) { track(e); if (!e.done && e.t >= (e.hitAt ?? 0)) { e.done = true; if (e.onHit) e.onHit(e); } return e.t < T; },
    draw(g, e) { const s = at(e.list, e.t); if (!s) return; const al = Math.min(1, e.t * 14 + 0.2);
      const d = e.fo && e.fo(s.f); cell(g, k, s.f, e.x + (e.ox || 0) + (d ? d[0] * e.size : 0), e.y + (e.oy || 0) + (d ? d[1] * e.size : 0), e.size, { alpha: al * (e.alpha ?? 1), rot: e.rot, glow: e.glow, nh: e.nh }); } });
}

// ---- TỪ TRỜI GIÁNG XUỐNG: treo trên cao → lao nhanh dần → khựng một nhịp sát đích → nện ----
function fall(k, o) {
  const tg = o.tg, H0 = o.h, P = o.p || {}; // p: { hover:[khung…], fall:[khung…], slow: khung, hit:[[khung, giây]…] }
  const tH = P.th ?? 0.18, tF = P.tf ?? 0.2, tS = P.ts ?? 0.13, T = tH + tF + tS + dur(P.hit);
  return add({ tg, x: tg.x, y: tg.y, delay: o.delay, off: 0, hit0: o.onHit ? tH + tF + tS : null, upd(e) {
      track(e);
      if (!e.done && e.t >= tH + tF + tS) { e.done = true; if (o.nhe) { shake(o.shake || 2); if (o.tieng) va(o.tieng); } else thud(o.shake || 7); crater(e.x, e.y + 4, o.cr || 34, o.col); debris(e.x, e.y, o.col || [255, 210, 140], o.deb || 8); if (o.onHit) o.onHit(e); }
      return e.t < T; },
    draw(g, e) {
      const t = e.t; let f, off = 0, al = Math.min(1, t * 12 + 0.15), sx = 1, sy = 1;
      if (t < tH) { const q = t / tH; f = P.hover[Math.min(P.hover.length - 1, (q * P.hover.length) | 0)]; off = H0 * (1 + 0.06 * Math.sin(q * Math.PI)); }
      else if (t < tH + tF) { const q = (t - tH) / tF; f = P.fall[Math.min(P.fall.length - 1, (q * P.fall.length) | 0)]; off = lerp(H0, H0 * 0.16, inQ(q)); sy = 1 + 0.16 * q; sx = 1 - 0.07 * q; }
      else if (t < tH + tF + tS) { const q = (t - tH - tF) / tS; f = P.slow; off = lerp(H0 * 0.16, 0, outQ(q)); sy = 1.16 - 0.16 * q; sx = 0.93 + 0.07 * q; }
      else { const s = at(P.hit, t - tH - tF - tS); if (!s) return; f = s.f; }
      if (o.clip) { g.save(); g.beginPath(); g.rect(e.x - o.size, e.y - o.clip, o.size * 2, o.clip + o.size * 2); g.clip(); }   // chui ra từ khe nứt: phần trên khe bị che
      // vệt gió phía sau khi đang lao
      if (t >= tH && t < tH + tF && off > 40) { g.save(); g.globalCompositeOperation = 'lighter'; const c = o.col || [255, 220, 160];
        for (let i = -1; i <= 1; i++) { const x = e.x + i * o.size * 0.13, y1 = e.y - off - o.size * 0.55, gr = g.createLinearGradient(0, y1 - 120, 0, y1 + 40);
          gr.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},0)`); gr.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0.45)`); g.fillStyle = gr; g.fillRect(x - 2.5, y1 - 120, 5, 160); }
        g.restore(); }
      cell(g, k, f, e.x, e.y + (o.dy || 0) - off, o.size, { alpha: al, sx, sy });
      if (o.clip) g.restore();
    },
    ground(g, e) { if (e.done) return; const q = clamp01(e.t / (tH + tF + tS)); g.save(); g.globalAlpha = 0.18 + 0.34 * q; g.fillStyle = '#000'; g.beginPath(); g.ellipse(e.x, e.y + 4, o.size * 0.22 * (0.45 + 0.55 * q), o.size * 0.09 * (0.45 + 0.55 * q), 0, 0, 6.29); g.fill(); g.restore(); } });
}

// ---- KIẾM TỪ HƯ KHÔNG: khe nứt mở chéo phía trên → kiếm trườn ra → phóng chéo xuống → nổ; khe khép lại ----
//  tờ: 0–3 khe mở, 4–7 kiếm ló ra (khe lệch trái dần → bù RIFT_DX cho khe đứng yên), 8–11 bay, 12–15 trúng đòn
const RIFT_DX = [0.06, 0.07, 0.16, 0.26];
function rift(k, o) {
  const tg = o.tg, tO = o.tO ?? 0.2, tS = o.tS ?? 0.18, tF = o.tF ?? 0.16, H = [[12, 0.07], [13, 0.08], [14, 0.07], [15, 0.06]], T = tO + tS + tF + dur(H), s = o.size, DX = o.dx || RIFT_DX, TR = o.tail ?? TAIL_ROW(k);
  return add({ tg, delay: o.delay, tx: tg.x, ty: tg.y - body(tg), hit0: o.onHit ? tO + tS + tF : null, upd(e) {
      if (!e.done && e.tg && !e.tg.dead) { e.tx = e.tg.x; e.ty = e.tg.y - body(e.tg); }
      if (!e.out && e.t >= tO + tS) { e.out = true; if (o.snd) va('dash'); }
      if (!e.done && e.t >= tO + tS + tF) { e.done = true; tap(); shake(5); debris(e.tx, e.ty + 30, o.col, 6, 210); if (o.onHit) o.onHit(e); }
      return e.t < T; },
    draw(g, e) {
      const t = e.t, a = Math.atan2(e.ty - o.y, e.tx - o.x), cx = Math.cos(a), cy = Math.sin(a), flip = cx < 0;
      const put = (f, x, y, al = 1) => cell(g, k, f, x, y, s, { rot: a, flip, alpha: al, glow: o.glow });
      if (t < tO) { put(Math.min(3, (t / tO * 4) | 0), o.x, o.y, Math.min(1, t * 14 + 0.2)); return; }
      if (t < tO + tS) { const i = Math.min(3, ((t - tO) / tS * 4) | 0); put(4 + i, o.x + cx * DX[i] * s, o.y + cy * DX[i] * s); return; }
      const tc = t - tO - tS; if (tc < 0.2) put(3 - Math.min(2, (tc / 0.2 * 3) | 0), o.x, o.y, 1 - tc / 0.2);   // khe khép lại
      if (tc < tF) { const q = Math.pow(tc / tF, 1.5), x = lerp(o.x + cx * 0.28 * s, e.tx - cx * 0.28 * s, q), y = lerp(o.y + cy * 0.28 * s, e.ty - cy * 0.28 * s, q);
        tail(g, TR, x - cx * s * 0.2, y - cy * s * 0.2, a, Math.min(s * 1.5, Math.hypot(x - o.x, y - o.y)), s * 0.34, 1); put(8 + ((t * 24 | 0) % 4), x, y); return; }
      const h = at(H, tc - tF); if (!h) return; const back = h.f === 12 ? (o.back ?? 0.28) * s : 0; put(h.f, e.tx - cx * back, e.ty - cy * back);
    } });
}

// ---- KHE NỨT KHÔNG GIAN: xé toạc (0–5) → mở rộng (6–10 lặp) → khép (11–15) ----
function portal(k, o) { const tO = o.tO ?? 0.2, tH = o.tH ?? 0.3, tC = o.tC ?? 0.22, T = tO + tH + tC;
  return add({ delay: o.delay, x: o.x, y: o.y, upd: e => e.t < T,
    draw(g, e) { const t = e.t, f = t < tO ? Math.min(5, (t / tO * 6) | 0) : t < tO + tH ? 6 + ((t * 14 | 0) % 5) : 11 + Math.min(4, ((t - tO - tH) / tC * 5) | 0);
      cell(g, k, f, e.x, e.y, o.size, { rot: o.rot, alpha: Math.min(1, t * 10), glow: 0.35 }); } }); }

// ---- TỪ DƯỚI TRỒI LÊN: nứt đất chậm → bùng cực nhanh → treo một nhịp → tan ----
function rise(k, o) {
  const tg = o.tg, L = o.list, T = dur(L);
  return add({ tg, x: tg.x, y: tg.y, delay: o.delay, hit0: o.onHit ? o.hitAt : null, upd(e) {
      if (!e.done) track(e);   // đất đã nổ thì đứng yên tại chỗ
      if (o.preAt != null && !e.pre && e.t >= o.preAt) { e.pre = true; o.pre(e); }
      if (!e.done && e.t >= o.hitAt) { e.done = true; thud(o.shake || 7); crater(e.x, e.y + 5, o.cr || 36, o.col); debris(e.x, e.y, o.col || [255, 210, 140], o.deb || 12, 280); if (o.onHit) o.onHit(e); }
      return e.t < T; },
    draw(g, e) { paint(g, e, false); }, ground(g, e) { paint(g, e, true); } });
  // o.under(khung) = đúng: khung đó vẽ ở lớp mặt đất (dưới chân quái, không đè lên người)
  function paint(g, e, low) { const s = at(L, e.t); if (!s || !!(o.under && o.under(s.f)) !== low) return;
      let sy = 1, sx = 1; const q = e.t - o.hitAt; if (q >= 0 && q < 0.16) { const p = 1 - q / 0.16; sy = 1 + 0.18 * p; sx = 1 - 0.08 * p; }
      if (o.popAt != null) { const p = (e.t - o.popAt) / 0.16; if (p >= 0 && p < 1) { sy = p < 0.55 ? 0.55 + 0.7 * (p / 0.55) : 1.25 - 0.25 * ((p - 0.55) / 0.45); sx = p < 0.55 ? 1.12 - 0.17 * (p / 0.55) : 0.95 + 0.05 * ((p - 0.55) / 0.45); } }
      cell(g, k, s.f, e.x, e.y + 6, o.size, { alpha: Math.min(1, e.t * 14 + 0.2), sx: o.flipX ? -sx : sx, sy }); }
}

// ---- BAY THEO ĐƯỜNG CONG tới mục tiêu: form (hiện hình tại chỗ) → loop (bay, nhanh dần) → hit (nổ) ----
function missile(k, o) {
  const tg = o.tg, tF = o.tForm ?? 0.12, tv = o.tFly ?? 0.3, H = o.hit || [], T = tF + tv + dur(H);
  return add({ tg, delay: o.delay, x0: o.x0, y0: o.y0, tx: tg.x, ty: tg.y - body(tg), rot: 0, hit0: o.onHit ? tF + tv : null, upd(e) {
      if (e.tg && !e.tg.dead) { e.tx = e.tg.x; e.ty = e.tg.y - body(e.tg); }
      if (!e.done && e.t >= tF + tv) { e.done = true; e.hx = e.tx; e.hy = e.ty; tap(); shake(o.shake || 3); if (o.col) debris(e.hx, e.hy + 30, o.col, 5, 180); if (o.onHit) o.onHit(e); }
      return e.t < T; },
    draw(g, e) {
      const t = e.t;
      if (t >= tF + tv) { const s = at(H, t - tF - tv); if (!s) return; cell(g, o.hitArt || k, s.f, e.hx, e.hy, o.hitSize || o.size, { sx: e.left ? -1 : 1, nh: o.nh }); return; }
      const a = [e.tx, e.ty];
      const cx = o.cx != null ? o.cx : (e.x0 + a[0]) / 2, cy = o.cy != null ? o.cy : (e.y0 + a[1]) / 2;
      let x = e.x0, y = e.y0, ang = Math.atan2(cy - e.y0, cx - e.x0), f, al = 1;
      if (t < tF) { const q = t / tF; f = o.form[Math.min(o.form.length - 1, (q * o.form.length) | 0)]; al = 0.4 + 0.6 * q; x -= Math.cos(ang) * 10 * (1 - q); y -= Math.sin(ang) * 10 * (1 - q); }
      else { const q0 = (t - tF) / tv, q = Math.pow(q0, o.ease || 1.9), u = 1 - q;
        x = u * u * e.x0 + 2 * u * q * cx + q * q * a[0]; y = u * u * e.y0 + 2 * u * q * cy + q * q * a[1];
        const dx = 2 * u * (cx - e.x0) + 2 * q * (a[0] - cx), dy = 2 * u * (cy - e.y0) + 2 * q * (a[1] - cy); ang = Math.atan2(dy, dx);
        f = o.loop[((t - tF) * 20 | 0) % o.loop.length]; }
      const flip = e.left = Math.cos(ang) < 0;
      if (WHOLE.has(k)) { if (t >= tF) { x -= Math.cos(ang) * o.size * HEAD; y -= Math.sin(ang) * o.size * HEAD; } }
      else if (t >= tF && BK[k]) tail(g, TAIL_ROW(k), x - Math.cos(ang) * o.size * 0.3, y - Math.sin(ang) * o.size * 0.3, ang, Math.min(o.size * 1.05, Math.hypot(x - e.x0, y - e.y0)), o.size * 0.3, al * 0.6);
      else if (t >= tF) tail(g, TAIL_ROW(k), x - Math.cos(ang) * o.size * 0.12, y - Math.sin(ang) * o.size * 0.12, ang, Math.min(o.size * 1.5, Math.hypot(x - e.x0, y - e.y0)), o.size * 0.4, al);
      cell(g, k, f, x, y, o.size, { rot: ang, flip, alpha: al, nh: o.nh });
    } });
}

// ---- QUANH THÂN: hiện hình, xoay vòng quanh người, rồi lần lượt phóng tới quái ----
function orbitThenFly(k, o) {
  const p = o.p, n = o.n, list = o.list;
  for (let j = 0; j < n; j++) {
    const tg = list[j % list.length], g0 = j / n * 6.283, tF = 0.2, hold = 0.34 + j * 0.085, tv = 0.24, H = run(11, 15, 0.045), T = hold + tv + dur(H);
    add({ tg, delay: j * 0.035, hit0: hold + tv, upd(e) {
        if (e.tg && !e.tg.dead) { e.tx = e.tg.x; e.ty = e.tg.y - body(e.tg); }
        if (e.t >= hold && e.x0 == null) { e.x0 = e.px; e.y0 = e.py; va('dash'); }
        if (!e.done && e.t >= hold + tv) { e.done = true; tap(); shake(3); if (o.onHit) o.onHit(j, tg); }
        return e.t < T; },
      tx: tg.x, ty: tg.y - body(tg), px: p.x, py: p.y - 50,
      draw(g, e) {
        const t = e.t;
        if (t >= hold + tv) { const s = at(H, t - hold - tv); if (s) cell(g, 'td1', s.f, e.tx, e.ty, o.size * 1.45, {}); return; }
        if (t < hold) { const a = g0 + t * 5.2, r = 52 * outQ(clamp01(t / tF)); e.px = p.x + Math.cos(a) * r; e.py = p.y - 52 + Math.sin(a) * r * 0.55;
          const f = Math.min(6, (t / tF * 6) | 0), ang = Math.atan2(e.ty - e.py, e.tx - e.px);
          cell(g, k, t < tF ? f : 7 + ((t * 16 | 0) % 4), e.px, e.py, o.size, { rot: ang, flip: Math.cos(ang) < 0, alpha: clamp01(t / 0.1) }); return; }
        const q = inQ((t - hold) / tv) * 0.7 + ((t - hold) / tv) * 0.3, x = lerp(e.x0 ?? e.px, e.tx, q), y = lerp(e.y0 ?? e.py, e.ty, q), ang = Math.atan2(e.ty - y, e.tx - x);
        tail(g, TAIL_ROW(k), x - Math.cos(ang) * o.size * 0.15, y - Math.sin(ang) * o.size * 0.15, ang, Math.min(o.size * 1.6, Math.hypot(x - (e.x0 ?? e.px), y - (e.y0 ?? e.py))), o.size * 0.45);
        cell(g, k, 8 + ((t * 24 | 0) % 8), x, y, o.size * 1.08, { rot: ang, flip: Math.cos(ang) < 0 });
      } });
  }
}

// ---- VÚT THẲNG LÊN TRỜI: hiện tại chỗ → phóng thẳng đứng, nhanh dần → khuất ----
function soar(k, o) {
  const tF = o.tF ?? 0.14, tv = o.tv ?? 0.3, T = tF + tv;
  return add({ delay: o.delay, upd(e) { if (!e.snd && e.t >= tF) { e.snd = true; if (Math.random() < 0.3) va('dash'); } return e.t < T; },
    draw(g, e) { const t = e.t, q = t < tF ? 0 : inQ((t - tF) / tv), y = o.y - q * 460, f = o.frames[(t * 20 | 0) % o.frames.length];
      const al = t < tF ? t / tF : 1 - clamp01((q - 0.55) / 0.45);
      if (q > 0.01) tail(g, TAIL_ROW(k), o.x, y + o.size * 0.18, -Math.PI / 2, Math.min(o.size * 2, q * 460), o.size * 0.46, al);
      cell(g, k, f, o.x, y, o.size, { rot: -Math.PI / 2, alpha: al }); } });
}

// ---- HỘ THỂ: hiện → vòng lặp bám người suốt thời gian buff → tan ----
export function skBuff(k, who, secs, size) {
  E = E.filter(e => !(e.buff && e.who === who));
  const open = k === 'nks6' ? run(0, 4, 0.16) : k === 'nks3' ? run(0, 2, 0.267) : run(0, 3, 0.2), tO = dur(open);
  const loop = k === 'nks6' ? [5, 6, 7, 8, 9, 10, 11] : k === 'nks3' ? [3, 4, 5, 6, 7, 8, 9, 10, 11] : [4, 5, 6, 7, 8, 9, 10, 11], tC = 0.4, T = Math.max(tO + tC + 0.6, secs || 6);
  const orbit = k === 'cvd6e' || k === 'tdq6', spiral = k === 'cvd3c';   // sao xoay quanh thân / dải ngân hà xoắn: giữ rõ suốt thời gian buff
  const keep = orbit ? 0.92 : spiral || k === 'td3' ? 0.7 : 0.5, front = orbit ? 0.7 : spiral ? 0.5 : k === 'td3' ? 0.32 : 0.2;
  const big = k === 'cvd6e' || k === 'cvd3c' ? 1.18 : 1;
  const e = add({ buff: true, far: !(who && who.isPlayer), who, upd(e) { return e.t < T && who && !who.dead; }, frame(e) {
      if (e.t < tO) { const s = at(open, e.t); return s ? s.f : loop[0]; }
      if (e.t > T - tC) return 12 + Math.min(3, ((e.t - (T - tC)) / tC * 4) | 0);
      return loop[((e.t - tO) * 12 | 0) % loop.length]; },
    // sau 1,6 giây vòng hộ thể mờ bớt để không che tầm nhìn
    al(e) { return e.t < 2 ? 1 : Math.max(keep, 1 - (e.t - 2) * 1.2); },
    // hộ thể sao của Cơ Vân Đào: to và rực hơn (cộng sáng mạnh) để không bị chìm vào nền cỏ
    ground(g, e) { cell(g, k, e.frame(e), who.x, who.y + 4, size * big, { alpha: e.al(e), glow: big > 1 ? 0.75 : undefined }); },
    draw(g, e) { if (LITE) return; cell(g, k, e.frame(e), who.x, who.y + 4, size * big, { alpha: (e.t < 2 ? Math.max(0.42, front) : front), glow: big > 1 ? 0.3 : 0 }); } });
  shake(4); return e;
}

// chiêu diễn tại chỗ: khung 0…chạm vừa đúng HT giây, phần còn lại tan dần
export function skStrike(k, o) {   // o: p (người ra chiêu), tg hoặc x,y, size, HT, delay, onHit, shake, tail (giây phần sau)
  const pk = XPK[k] ?? 8, HT = o.HT || 0.6, tg = o.tg, hit = () => { shake(o.shake ?? 5); va(o.snd || 'crash'); if (tg) crater(tg.x, tg.y + 4, o.cr || 30, o.col); if (o.onHit) o.onHit(tg); };
  skImg(k); if (!tg && o.x == null) return null;
  return stamp(k, { tg, x: tg ? tg.x : o.x, y: tg ? tg.y : o.y, delay: o.delay || 0, size: o.size || 170, far: !!(o.p && !o.p.isPlayer), list: [...run(0, pk - 1, HT / pk), ...run(pk, 15, (o.tail || 0.5) / (16 - pk))], hitAt: HT, onHit: hit });
}
// chiêu cường hóa: hiện ra quanh người, xoay hai vòng rồi nhập vào thân
export function skAround(k, who, size) { skImg(k); const L = [...run(0, 3, 0.075), ...run(4, 11, 0.07), ...run(4, 11, 0.07), ...run(12, 15, 0.09)], T = dur(L);
  return add({ far: !(who && who.isPlayer), upd: e => e.t < T && who && !who.dead, draw(g, e) { const s = at(L, e.t); if (s) cell(g, k, s.f, who.x, who.y + 6, size || 180, { alpha: Math.min(1, e.t * 10 + 0.2) }); } }); }

// ---- LONG TRẢO (ảnh g_rong của bản offline) ----
function rongCell(g, i, x, y, size, rot, flip, al) {
  const m = PFX.g_rong, im = assets.img['pfx/pfx_g_rong'], bold = assets.img['pfx/pfx_g_rong_b']; if (!m || !im || al <= 0) return;
  const s = size / m.fw, sx = (i % m.cols) * m.fw, sy = Math.floor(i / m.cols) * m.fh, dx = -m.pivot[0] * s, dy = -m.pivot[1] * s;
  g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (flip) g.scale(-1, 1); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.globalAlpha = al;
  if (bold) { g.drawImage(bold, sx, sy, m.fw, m.fh, dx, dy, m.fw * s, m.fh * s); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * 0.2; }
  else g.globalCompositeOperation = 'screen';
  g.drawImage(im, sx, sy, m.fw, m.fh, dx, dy, m.fw * s, m.fh * s); g.restore();
}
//  vuốt hiện ra ngay trên đầu quái (khung 0 xoáy sáng) → vồ chéo xuống, nhanh dần (1–2) → nện, cào nát đất (3–6) → vết nứt tàn dần
function rong(o) {
  const tg = o.tg, tA = 0.34, tP = 0.14, H = [[3, 0.08], [4, 0.07], [5, 0.07], [6, 0.08], ...run(7, 12, 0.055), [13, 0.05]], T = tA + tP + dur(H);
  const S = o.size, side = o.side;   // side = 1: vồ từ trên bên trái xuống · -1: từ trên bên phải (lật ảnh)
  const goal = e => [e.gx - side * S * 0.04, e.gy + 4 - S * 0.25];   // tâm khung lúc chạm: vết cào nằm đúng chân quái
  return add({ tg, delay: o.delay, gx: tg.x, gy: tg.y, hit0: o.onHit ? tA + tP : null, upd(e) {
      if (!e.done && e.tg && !e.tg.dead) { e.gx = e.tg.x; e.gy = e.tg.y; }
      if (!e.done && e.t >= tA + tP) { e.done = true; thud(o.big ? 10 : 6); crater(e.gx, e.gy + 5, o.big ? 48 : 34, GOLD); debris(e.gx, e.gy - 6, GOLD, o.big ? 14 : 8, 260); if (o.onHit) o.onHit(e); }
      return e.t < T; },
    draw(g, e) { const t = e.t, [x1, y1] = goal(e), x0 = x1 - side * S * 0.55, y0 = e.gy - body(e.tg) * 2 - S * 0.72;
      if (t < tA) { const q = t / tA, k = 0.55 + 0.45 * outQ(Math.min(1, q * 1.6)), lift = Math.sin(Math.min(1, q) * Math.PI) * 10;   // rướn lên lấy đà trước khi vồ
        rongCell(g, q < 0.7 ? 0 : 1, x0 - side * lift * 0.4, y0 - lift, S * k, 0, side < 0, Math.min(1, q * 2.6) * o.al); return; }
      if (t < tA + tP) { const q = (t - tA) / tP, x = lerp(x0, x1, outQ(q) * 0.55 + q * 0.45), y = lerp(y0, y1, q * q * q * 0.7 + q * 0.3);
        rongCell(g, q < 0.45 ? 1 : 2, x, y, S, (1 - q) * -0.18 * side, side < 0, o.al); return; }
      const h = at(H, t - tA - tP); if (h) rongCell(g, h.f, x1, y1, S * (h.f === 3 ? 1.06 : 1), 0, side < 0, o.al); } });
}

// ---- ĐÁNH THƯỜNG (nút J) của Tạ Diệm: hoạt ảnh quyền · cước 16 khung, cỡ vừa nắm tay nhân vật ----
//  i = đòn thứ mấy trong chuỗi 5 đòn: 0, 1 đấm thẳng · 2 quét cước trước sau · 3 cước hất lên · 4 đấm kết liễu (to hơn 1,2 lần)
const JAB = [[0, 0.025], [1, 0.03], [2, 0.04], [3, 0.05], [4, 0.05], [5, 0.045], ...run(6, 8, 0.035), ...run(9, 12, 0.03)];
const ARC = [[0, 0.02], [1, 0.025], [2, 0.025], [3, 0.03], [4, 0.03], [5, 0.035], [6, 0.045], [7, 0.04], ...run(8, 11, 0.032), [12, 0.03], [13, 0.03]];
const clsOf = p => p && p.state && p.state.ol ? p.state.ol.cls : p && p.h && p.h.cls;
const mauCua = p => p && !(p.h && (p.h.of || '')[0] === 'x') ? nhMa(p.h ? p.h.of : p._of, clsOf(p)) : '';   // màu đánh thường theo trang phục đang mặc
export function hasBasic(p) { const c = clsOf(p); return c === 'tadiem' || c === 'tantamtu'; }
// Tần Tâm Từ: vầng trăng cánh đào vung ra phía trước, lồi về phía mục tiêu, đổi chiều nghiêng mỗi đòn (0–1 vung · 2–8 lướt tới · 9–13 tan thành cánh hoa)
const SLASH = [[0, 0.022], [1, 0.026], ...run(2, 5, 0.03), ...run(6, 8, 0.034), ...run(9, 13, 0.034)];
function basicPetal(p, ang, i, s) {
  const nh = mauCua(p), cx = Math.cos(ang), cy = Math.sin(ang), left = cx < -0.01, odd = i % 2 === 1, size = s.knock ? 164 : 138, x0 = p.x, y0 = p.y - 50, rot = ang + (odd ? 0.3 : -0.3);
  return add({ far: !p.isPlayer, upd: e => e.t < dur(SLASH), draw(g, e) { const f = at(SLASH, e.t); if (!f) return; const r = lerp(14, 66, outQ(clamp01(e.t / 0.28))); cell(g, 'tttj', f.f, x0 + cx * r, y0 + cy * r * 0.72, size, { rot, flip: left !== odd, glow: 0.2, nh }); } });
}
export const skDon = (h, ang, i) => clsOf(h) === 'tadiem' ? skBasic(h, ang, i % 5, { knock: i % 5 === 4 }) : basicPetal(h, ang, i, {});
// dựng sẵn tranh đánh thường theo màu trang phục của mình; trả đúng khi đã xong
export function nhSan(cls, of) { const ma = nhMa(of, cls); if (!ma) return true; let ok = true; for (const k of (SETS[cls] || []).filter(q => /j$|^tdk/.test(q))) { const im = skImg(k); if (!im || !nhuom(k, ma, im)) ok = false; } return ok; }
export function skShot(k, h, tg, size, onHit) {
  if (!skSmall(k)) return false; const a = Math.atan2(tg.y - h.y, tg.x - h.x), d = Math.hypot(tg.x - h.x, tg.y - h.y);
  missile(k, { tg, x0: h.x + Math.cos(a) * 30, y0: h.y - 45 + Math.sin(a) * 20, size, form: [0, 1], loop: [2, 3, 4, 5, 6, 7, 8, 9], tForm: 0.06, tFly: Math.max(0.12, d / 760), ease: 1, hit: run(10, 15, 0.045), hitSize: size * 0.86, shake: 0.1, onHit, nh: mauCua(h) }).far = true; return true;
}
// đạn đánh thường của hệ tầm xa bay theo Projectile: khung 0–1 tụ lại, 2–9 lặp khi bay, 10–15 nổ khi trúng
export function skFly(g, pj) { if (!skImg(pj.skk)) return false; const age = pj.age || 0, sz = pj.sksize || 100, al = Math.min(1, pj.life * 9);
  if (WHOLE.has(pj.skk)) { const f = age < 0.03 ? 0 : age < 0.07 ? 1 : 2 + ((age * 20 | 0) % 8), b = f < 2 ? 0 : sz * HEAD; cell(g, pj.skk, f, pj.x - Math.cos(pj.ang) * b, pj.y - Math.sin(pj.ang) * b, sz, { rot: pj.ang, flip: Math.cos(pj.ang) < 0, alpha: al, nh: pj.nh }); return true; }
  tail(g, TAIL_ROW(pj.skk), pj.x - Math.cos(pj.ang) * sz * 0.14, pj.y - Math.sin(pj.ang) * sz * 0.14, pj.ang, Math.min(sz * 1.35, age * (pj.speed || 800)), sz * 0.36, Math.min(1, pj.life * 9));
  cell(g, pj.skk, age < 0.05 ? 1 : 3 + ((age * 22 | 0) % 7), pj.x, pj.y, pj.sksize || 100, { rot: pj.ang, flip: Math.cos(pj.ang) < 0, alpha: Math.min(1, pj.life * 9), nh: pj.nh }); return true; }
export function skBurst(k, x, y, ang, size, nh) { if (!skImg(k)) return false; stamp(k, { x, y, nh, size: size * (WHOLE.has(k) ? 0.86 : 1), rot: Math.cos(ang) < 0 ? ang - Math.PI : ang, list: run(10, 15, 0.045) }); return true; }
export function skBasic(p, ang, i, s) {
  if (clsOf(p) === 'tantamtu') return basicPetal(p, ang, i, s);
  const nh = mauCua(p), x0 = p.x, y0 = p.y - 54, cx = Math.cos(ang), cy = Math.sin(ang), left = cx < -0.01;
  const jab = (size, dy = 0) => add({ upd: e => e.t < dur(JAB), draw(g, e) { const f = at(JAB, e.t); if (!f) return;
    const r = lerp(24, 50, outQ(clamp01(e.t / 0.12)));   // lao ra từ tay rồi nổ ở đầu đòn
    cell(g, 'tdj', f.f, x0 + cx * r, y0 + dy + cy * r * 0.62, size, { rot: ang, flip: left, glow: 0.22, nh }); } });
  const arc = (a, size, delay = 0, dy = 0) => add({ delay, upd: e => e.t < dur(ARC), draw(g, e) { const f = at(ARC, e.t); if (!f) return;
    const l = Math.cos(a) < -0.01;
    cell(g, 'tdk', f.f, x0 + Math.cos(a) * 22, y0 + 6 + dy + Math.sin(a) * 14, size, { rot: a, flip: l, glow: 0.2, nh }); } });
  if (s.spin) { arc(ang, 118); arc(ang + Math.PI, 104, 0.07); }
  else if (i === 3) arc(ang + (left ? 0.75 : -0.75), 118);
  else jab(s.knock ? 154 : 128, i === 1 ? 7 : 0);
}

// ======================================================================
//  CHIÊU:  skCast(mã, { p, list, size, hit(e, kk), k, a })
// ======================================================================
const PINK = [255, 140, 180], ICE = [170, 225, 255], GOLD = [255, 205, 110], RED = [255, 80, 90], VIOLET = [190, 140, 255], FIRE = [255, 140, 60], STAR = [160, 190, 255];
const CAST = {
  // Tạ Diệm 1 · một nắm đấm bắn ra
  td_fist(c) { for (const [j, tg] of c.list.entries()) missile('td1', { tg, delay: j * 0.07, x0: c.p.x + Math.cos(c.a) * 34, y0: c.p.y - 48 + Math.sin(c.a) * 16, size: c.size * 0.82, form: [0, 1, 2], loop: [3, 4, 5, 6, 7, 8, 9, 10], tForm: 0.13, tFly: 0.24, ease: 1.7, hit: run(11, 15, 0.05), hitSize: c.size * 0.95, shake: 5, col: GOLD, onHit: () => c.hit(tg, c.k) }); },
  // Tạ Diệm 2 · quyền từ trên trời giáng xuống
  td_skyfist(c) { for (const [j, tg] of c.list.entries()) fall('td2', { tg, delay: j * 0.07, h: 250, size: c.size * 1.05, col: GOLD, cr: 34, shake: 8, onHit: () => c.hit(tg, c.k),
    p: { hover: [0, 1], fall: [2, 3, 4], slow: 5, th: 0.16, tf: 0.2, ts: 0.13, hit: [[6, 0.08], ...run(7, 12, 0.05), ...run(13, 15, 0.06)] } }); },
  // Tạ Diệm 4 · loạt quyền quanh thân rồi phóng tới quái
  td_orbit(c) { const n = Math.max(6, c.list.length * 2), per = {}; for (let j = 0; j < n; j++) per[j % c.list.length] = (per[j % c.list.length] || 0) + 1;
    orbitThenFly('td4', { p: c.p, n, list: c.list, size: c.size * 0.64, onHit: (j, tg) => c.hit(tg, c.k / per[j % c.list.length]) }); },
  // Tạ Diệm 5 · Thanh Giao Xung Thiên Quyền: long quyền từ trời nện xuống
  td_dragon(c) { for (const [j, tg] of c.list.entries()) fall('td5', { tg, delay: j * 0.07, h: 190, size: c.size * 1.12, col: GOLD, cr: 40, shake: 9, deb: 12, onHit: () => c.hit(tg, c.k),
    p: { hover: [0, 1, 2, 3, 4], fall: [5, 6], slow: 6, th: 0.3, tf: 0.16, ts: 0.13, hit: [[7, 0.09], ...run(8, 11, 0.07), ...run(12, 15, 0.06)] } }); },
  // Tạ Diệm 7 · nắm đấm từ dưới đất trồi lên
  td_uppercut(c) { for (const [j, tg] of c.list.entries()) rise('td7', { tg, delay: j * 0.07, size: c.size * 1.1, col: GOLD, cr: 40, shake: 9, hitAt: 0.36,
    list: [...run(0, 3, 0.09), [4, 0.035], [5, 0.035], [6, 0.05], [7, 0.07], [8, 0.11], [9, 0.11], [10, 0.08], ...run(11, 15, 0.055)], onHit: () => c.hit(tg, c.k) }); },
  // Tạ Diệm 8 · Song Giao Xuất Hải (đúng hiệu ứng bản offline): hai long trảo vàng hiện trên đầu quái, vồ chéo xuống từ hai phía
  td_claw(c) { const p = c.p; for (const [j, tg] of c.list.entries()) { const side = tg.x >= p.x ? 1 : -1;
    rong({ tg, delay: j * 0.07, side, size: c.size * 1.2, al: 1, big: true, onHit: () => c.hit(tg, c.k) });
    if (c.list.length === 1) rong({ tg, delay: 0.14, side: -side, size: c.size * 1.02, al: 0.9 }); } },   // một mục tiêu: thêm vuốt thứ hai (song giao)

  // Ngụy Khi Sương 1 · kiếm trời rơi từ rất cao, gần chạm thì chậm lại, lõm đất
  nks_fall(c) { for (const [j, tg] of c.list.entries()) fall('nks_ult', { tg, delay: j * 0.07, h: 430, size: c.size * 1.28, col: RED, cr: 36, shake: 8, onHit: () => c.hit(tg, c.k),
    p: { hover: [1, 2], fall: [2], slow: 2, th: 0.14, tf: 0.24, ts: 0.18, hit: [...run(3, 8, 0.055), ...run(9, 15, 0.06)] } }); },
  // Ngụy Khi Sương 2 · phi kiếm
  nks_fly(c) { for (const [j, tg] of c.list.entries()) missile('nks2', { tg, delay: j * 0.07, x0: c.p.x + Math.cos(c.a) * 30, y0: c.p.y - 50, size: c.size * 0.9, form: [0, 1, 2, 3], loop: [4, 5, 6, 7, 8, 9, 10, 11], tForm: 0.2, tFly: 0.24, ease: 2.1, hitArt: 'nks2h', hit: run(0, 15, 0.032), hitSize: c.size * 1.4, shake: 6, col: RED, onHit: () => c.hit(tg, c.k) }); },
  // Ngụy Khi Sương 4 · Huyết Liên Kiếm Trận: sen kiếm huyết sắc nở dưới chân, muôn lưỡi kiếm đâm ngược lên
  nks_lotus(c) { for (const [j, tg] of c.list.entries()) rise('nks4d', { tg, delay: j * 0.07, size: c.size * 1.15, col: RED, cr: 36, shake: 8, deb: 10, hitAt: 0.58,
    list: [...run(0, 3, 0.06), ...run(4, 6, 0.08), [7, 0.1], [8, 0.07], [9, 0.09], ...run(10, 15, 0.055)], onHit: () => c.hit(tg, c.k) }); },
  // Ngụy Khi Sương 5 · đại kiếm treo trên đầu quái rồi giáng sấm tím
  nks_great(c) { for (const [j, tg] of c.list.entries()) fall('nks5', { tg, delay: j * 0.07, h: 105, size: c.size * 1.3, col: VIOLET, cr: 46, shake: 10, deb: 12, onHit: () => c.hit(tg, c.k),
    p: { hover: [0, 1, 2, 3, 4, 5, 6, 7], fall: [7], slow: 8, th: 0.55, tf: 0.09, ts: 0.08, hit: [...run(9, 12, 0.085), ...run(13, 15, 0.08)] } }); },
  // Ngụy Khi Sương 7 · ma kiếm vút thẳng lên trời rồi cắm xuống
  nks_swarm(c) { const p = c.p;
    for (let j = 0; j < 12; j++) { const a = j / 12 * 6.283; soar('nks7', { x: p.x + Math.cos(a) * 76, y: p.y - 40 + Math.sin(a) * 38, delay: (j % 4) * 0.025, tF: 0.42, tv: 0.4, size: c.size * 0.55, frames: [4, 5, 6, 7, 8, 9, 10, 11] }); }
    for (const [j, tg] of c.list.entries()) { const d = 0.66 + j * 0.07;
      fall('nks7h', { tg, delay: d, h: 260, size: c.size * 1.2, col: VIOLET, cr: 34, shake: 7, onHit: () => c.hit(tg, c.k),
        p: { hover: [0, 1], fall: [2, 3, 4, 5], slow: 5, th: 0.1, tf: 0.22, ts: 0.1, hit: [[6, 0.05], ...run(7, 11, 0.07), ...run(12, 15, 0.065)] } }); } },
  // Ngụy Khi Sương 8 · vạn kiếm quanh thân bay thẳng lên → mỗi mục tiêu một đại kiếm cắm xuống
  nks_myriad(c) { const p = c.p;
    add({ x: p.x, y: p.y, upd(e) { return e.t < 0.75; }, draw(g, e) { const t = e.t, f = t < 0.25 ? (t / 0.05) | 0 : t < 0.55 ? 5 + (((t - 0.25) * 18 | 0) % 7) : 12 + Math.min(3, ((t - 0.55) / 0.05) | 0);
        cell(g, 'nks8a', f, p.x, p.y - 46, c.size * 0.95, { alpha: Math.min(1, t * 8) }); } });
    for (let j = 0; j < 10; j++) { const a0 = j / 10 * 6.283;
      soar('nks2', { x: p.x + Math.cos(a0) * 52, y: p.y - 46 + Math.sin(a0) * 26, delay: 0.22 + (j % 5) * 0.03, size: c.size * 0.34, frames: [6] }); }
    for (const [j, tg] of c.list.entries()) fall('nks8d', { tg, delay: 0.55 + j * 0.07, h: 380, size: c.size * 1.25, col: RED, cr: 44, shake: 9, deb: 10, onHit: () => c.hit(tg, c.k),
      p: { hover: [0, 1], fall: [2, 3, 4], slow: 4, th: 0.12, tf: 0.22, ts: 0.12, hit: [[5, 0.06], [6, 0.08], ...run(7, 11, 0.07), ...run(12, 15, 0.065)] } }); },

  // Cơ Vân Đào 7 · Vô Cực Hóa Kình: cự thủ tinh quang quấn sét vỗ xuống
  cvd_bolt(c) { for (const [j, tg] of c.list.entries()) stamp('cvd7b', { tg, x: tg.x, y: tg.y, oy: 6, delay: j * 0.07, size: c.size * 1.45, hitAt: 0.36, list: [...run(0, 4, 0.06), [5, 0.06], [6, 0.05], [7, 0.08], ...run(8, 11, 0.065), ...run(12, 15, 0.055)],
    onHit: e => { thud(8); crater(e.x, e.y + 5, 36, STAR); debris(e.x, e.y, STAR, 8, 260); c.hit(tg, c.k); } }); },
  // Cơ Vân Đào 8 · Uyên Thông Thiên Đế: đại tinh kiếm từ trời cắm xuống giữa trận sao
  cvd_sword(c) { for (const [j, tg] of c.list.entries()) fall('cvd8m', { tg, delay: j * 0.07, h: 380, size: c.size * 1.45, col: STAR, cr: 48, shake: 11, deb: 14, onHit: () => c.hit(tg, c.k),
    p: { hover: [0, 1], fall: [2, 3, 4], slow: 4, th: 0.2, tf: 0.22, ts: 0.16, hit: [[5, 0.06], ...run(6, 11, 0.07), ...run(12, 15, 0.07)] } }); },
  // Tần Tâm Từ 1 · kiếm chỉ đào hoa: mũi khí mảnh phóng thẳng
  ttt_dart(c) { for (const [j, tg] of c.list.entries()) missile('ttt1', { tg, delay: j * 0.07, x0: c.p.x + Math.cos(c.a) * 30, y0: c.p.y - 50, size: c.size * 0.86, form: [0, 1], loop: [2, 3, 4, 5, 6, 7, 8, 9], tForm: 0.1, tFly: 0.2, ease: 1.6, hit: run(10, 15, 0.05), hitSize: c.size * 0.82, shake: 3, col: PINK, onHit: () => c.hit(tg, c.k) }); },
  // Tần Tâm Từ 2 · phi nhận hoa đào: xoáy vòng cung hai bên tới từng kẻ
  ttt_flower(c) { const p = c.p; for (const [j, tg] of c.list.entries()) { const side = j % 2 ? 1 : -1, x0 = p.x + Math.cos(c.a) * 28, y0 = p.y - 52;
    missile('ttt2c', { tg, delay: j * 0.07, x0, y0, cx: (x0 + tg.x) / 2 - Math.sin(c.a) * side * 90, cy: (y0 + tg.y - body(tg)) / 2 + Math.cos(c.a) * side * 50 - 30, size: c.size * 1.0, form: [0, 1, 2], loop: [3, 4, 5, 6, 7, 8, 9], tForm: 0.14, tFly: 0.3, ease: 1.5, hit: run(10, 15, 0.06), hitSize: c.size * 1.15, shake: 3, col: PINK, onHit: () => c.hit(tg, c.k) }); } },
  // Tần Tâm Từ 4 · lốc cánh đào sắc xoáy quanh mục tiêu
  ttt_whirl(c) { for (const [j, tg] of c.list.entries()) stamp('ttt4b', { tg, x: tg.x, y: tg.y, oy: -body(tg), delay: j * 0.07, size: c.size * 1.05, hitAt: 0.28, list: [...run(0, 4, 0.045), ...run(5, 9, 0.06), ...run(10, 15, 0.055)], onHit: () => { tap(); shake(4); c.hit(tg, c.k); debris(tg.x, tg.y - 10, PINK, 5, 190); } }); },
  // Tần Tâm Từ 5 · hai vết cắt xé toạc không gian hình chữ thập rồi khép sập
  ttt_cross(c) { for (const [j, tg] of c.list.entries()) stamp('ttt5b', { tg, x: tg.x, y: tg.y, oy: -body(tg), delay: j * 0.07, size: c.size * 1.25, hitAt: 0.42,
    list: [[0, 0.1], [1, 0.1], [2, 0.07], [3, 0.07], [4, 0.08], [5, 0.08], ...run(6, 9, 0.065), [10, 0.07], [11, 0.07], ...run(12, 15, 0.055)], onHit: () => { thud(6); c.hit(tg, c.k); debris(tg.x, tg.y - 20, PINK, 6, 200); } }); },

  // Tần Tâm Từ 7 · đại đào hoa nở dưới chân rồi hóa lưỡi dao bung lên
  ttt_bloom(c) { for (const [j, tg] of c.list.entries()) rise('ttt8', { tg, delay: j * 0.07, size: c.size * 1.12, col: PINK, cr: 34, shake: 8, deb: 8, hitAt: 0.58,
    list: [...run(0, 3, 0.07), ...run(4, 7, 0.075), [8, 0.1], [9, 0.12], ...run(10, 15, 0.055)], onHit: () => c.hit(tg, c.k) }); },

  // Tần Tâm Từ 8 · Cực Lạc Bồ Tát: mỗi mục tiêu một pho tượng giáng từ trời xuống
  ttt_buddha(c) { for (const [j, tg] of c.list.entries()) fall('ttt9', { tg, delay: j * 0.09, h: 300, size: c.size * 1.0, col: [220, 170, 255], cr: 40, shake: 8, deb: 10, dy: 8,
    p: { hover: [0, 1], fall: [2, 3, 4, 5], slow: 5, th: 0.2, tf: 0.24, ts: 0.16, hit: [[6, 0.08], [7, 0.1], ...run(8, 11, 0.1), ...run(12, 15, 0.08)] },
    onHit: () => { addFx('shock', tg.x, tg.y, { life: 0.45, R: 80, col: [235, 180, 255], world: true }); c.hit(tg, c.k); debris(tg.x, tg.y - 10, PINK, 6, 200); } }); },

  // Dục Hồng Nhan 1 · Hồng Liên Hỏa Đạn: lửa tụ trong lòng tay, nở thành đóa hồng liên rồi phóng tới, chạm địch thì nổ tung
  dhn_hongLien(c) { for (const [j, tg] of c.list.entries()) missile('dhn1', { tg, delay: j * 0.07, x0: c.p.x + Math.cos(c.a) * 40, y0: c.p.y - 56 + Math.sin(c.a) * 14, size: c.size * 1.15, form: [0, 0, 1, 2, 2], loop: [3, 4, 5, 6, 7, 8, 9], tForm: 0.26, tFly: 0.27, ease: 1.7, hit: [[10, 0.05], [11, 0.065], [12, 0.075], ...run(13, 15, 0.06)], hitSize: c.size * 1.35, shake: 7, col: FIRE, onHit: () => c.hit(tg, c.k) }); },
  // Dục Hồng Nhan 2 · hỏa phượng bay ra từ thân, lao tới từng kẻ
  dhn_fly(c) { for (const [j, tg] of c.list.entries()) missile('dhn2', { tg, delay: j * 0.07, x0: c.p.x + Math.cos(c.a) * 26, y0: c.p.y - 56, size: c.size * 1.05, form: [0, 1, 2], loop: [3, 4, 5, 6, 7, 8], tForm: 0.24, tFly: 0.32, ease: 1.8, hit: run(9, 15, 0.055), hitSize: c.size * 1.05, shake: 6, col: FIRE, onHit: () => c.hit(tg, c.k) }); },
  // Dục Hồng Nhan 5 · phượng hoàng từ trời bổ nhào
  dhn_dive(c) { for (const [j, tg] of c.list.entries()) fall('dhn5', { tg, delay: j * 0.07, h: 250, size: c.size * 1.14, col: FIRE, cr: 36, shake: 8, onHit: () => c.hit(tg, c.k),
    p: { hover: [0, 1, 2, 3], fall: [4, 5], slow: 6, th: 0.24, tf: 0.2, ts: 0.12, hit: [...run(7, 9, 0.08), ...run(10, 15, 0.055)] } }); },
  // Dục Hồng Nhan 8 · phượng hoàng cuốn quanh thân quái rồi lao thẳng vào
  dhn_coil(c) { for (const [j, tg] of c.list.entries()) stamp('dhn8', { tg, x: tg.x, y: tg.y, oy: -body(tg), delay: j * 0.07, size: c.size * 1.25, hitAt: 0.52, list: [...run(0, 6, 0.06), ...run(7, 8, 0.05), ...run(9, 15, 0.055)],
    onHit: () => { thud(8); c.hit(tg, c.k); crater(tg.x, tg.y + 5, 32, FIRE); debris(tg.x, tg.y - 20, FIRE, 8, 240); } }); },
  // Dục Hồng Nhan 7 · Hỏa Long Lân Thiên: hỏa long cuộn từ đất lên, gầm rồi nổ
  dhn_lotus(c) { for (const [j, tg] of c.list.entries()) rise('dhn7b', { tg, delay: j * 0.07, size: c.size * 1.3, col: FIRE, cr: 40, shake: 9, deb: 12, hitAt: 0.65,
    list: [...run(0, 2, 0.07), ...run(3, 7, 0.07), [8, 0.09], [9, 0.1], ...run(10, 11, 0.07), ...run(12, 15, 0.06)], onHit: () => c.hit(tg, c.k) }); },
  // Tạ Đạo Uẩn 1 · hàn diễm Tu La bùng lên từ đất
  tdq_flame(c) { for (const [j, tg] of c.list.entries()) stamp('tdq1', { tg, x: tg.x, y: tg.y, oy: 6, delay: j * 0.07, size: c.size * 1.2, hitAt: 0.3, list: [...run(0, 5, 0.05), ...run(6, 10, 0.065), ...run(11, 15, 0.05)], onHit: () => { tap(); shake(4); c.hit(tg, c.k); } }); },
  // Tạ Đạo Uẩn 4 · tia băng bay ra, chạm địch thì vỡ thành băng kiếm tỏa tròn
  tdq_beam(c) { for (const [j, tg] of c.list.entries()) missile('tdq4b', { tg, delay: j * 0.07, x0: c.p.x + Math.cos(c.a) * 40, y0: c.p.y - 52, size: c.size * 1.05, form: [0, 1], loop: [2, 3, 4, 5, 6, 7, 8, 9], tForm: 0.14, tFly: 0.2, ease: 1.5, hit: run(10, 15, 0.06), hitSize: c.size * 1.12, shake: 5, col: ICE, onHit: () => c.hit(tg, c.k) }); },
  // Tạ Đạo Uẩn 8 · băng kiếm rơi từ trên đầu: treo một nhịp → lao nhanh dần → khựng sát đích → cắm, nổ băng
  tdq_sword(c) { for (const [j, tg] of c.list.entries()) fall('tdq8', { tg, delay: j * 0.07, h: 440, size: c.size * 1.34, col: ICE, cr: 40, shake: 9, deb: 10, onHit: () => c.hit(tg, c.k),
    p: { hover: [2, 3], fall: [4, 5], slow: 6, th: 0.2, tf: 0.2, ts: 0.16, hit: [[7, 0.06], ...run(8, 11, 0.07), ...run(12, 15, 0.06)] } }); },
  // ===== MA ĐẠO =====
  ma_bolt(c) { const col = MA_COL[maCls(c.art)]; for (const [j, tg] of c.list.entries()) missile(c.art, { tg, delay: j * 0.07, x0: c.p.x + Math.cos(c.a) * 30, y0: c.p.y - 50, size: c.size * 0.95, form: [0, 1, 2], loop: [3, 4, 5, 6, 7, 8], tForm: 0.14, tFly: 0.24, ease: 1.7, hit: run(9, 15, 0.05), hitSize: c.size * 1.1, shake: 5, col, onHit: () => c.hit(tg, c.k) }); },
  ma_stamp(c) { const k = c.art, col = MA_COL[maCls(k)], pk = MA_PEAK[k] ?? 8; for (const [j, tg] of c.list.entries()) stamp(k, { tg, x: tg.x, y: tg.y, oy: -body(tg), delay: j * 0.07, size: c.size * 1.15, hitAt: 4 * 0.05 + (pk - 4) * 0.055,
    list: [...run(0, 3, 0.05), ...run(4, pk, 0.055), ...run(pk + 1, 15, 0.05)], onHit: () => { thud(6); c.hit(tg, c.k); debris(tg.x, tg.y - 10, col, 7, 220); } }); },
  // Quyền sư ma 2 · Huyết Ma Hợp Chưởng: hai ma thủ xé hư không thò ra hai bên, khép chưởng nghiền nát mục tiêu
  ma_clap(c) { const col = MA_COL.td; for (const [j, tg] of c.list.entries()) stamp('ma_td2', { tg, x: tg.x, y: tg.y, oy: -body(tg) - 4, delay: j * 0.07, size: c.size * 1.36, glow: 0.1, hitAt: 0.345, list: [[0, 0.05], [1, 0.05], [2, 0.06], [3, 0.07], [4, 0.07], [5, 0.045], [6, 0.07], [7, 0.1], [8, 0.08], [9, 0.07], [10, 0.065], ...run(11, 15, 0.05)],
    onHit: () => { thud(9); addFx('shock', tg.x, tg.y - 10, { life: 0.4, R: 84, col: [255, 70, 80], world: true }); c.hit(tg, c.k); debris(tg.x - 26, tg.y - 20, col, 6, 260); debris(tg.x + 26, tg.y - 20, col, 6, 260); } }); },
  ma_rise(c) { const k = c.art, col = MA_COL[maCls(k)], pk = MA_PEAK[k] ?? 6, sw = k === 'ma_nks4';   // tờ kiếm trồi: kiếm đứng lâu hơn rồi mới vỡ
    for (const [j, tg] of c.list.entries()) rise(k, { tg, delay: j * 0.07, size: c.size * (sw ? 1.22 : 1.15), col, cr: 36, shake: 8, deb: 10, hitAt: 3 * 0.07 + (pk - 3) * 0.06,
      list: sw ? [...run(0, 2, 0.07), [3, 0.06], [4, 0.09], ...run(5, 10, 0.07), ...run(11, 15, 0.055)] : [...run(0, 2, 0.07), ...run(3, pk, 0.06), ...run(pk + 1, 15, 0.06)], onHit: () => c.hit(tg, c.k) }); },
  // Kiếm sư ma 7 · Thập Phương Ma Kiếm: năm khe hư không mở chéo phía trên, mỗi khe phóng một thanh kiếm
  ma_rifts(c) { const p = c.p, k = c.art, col = MA_COL[maCls(k)], n = c.list.length, N = 5;
    const gx = c.list.reduce((a, t) => a + t.x, 0) / n, gy = c.list.reduce((a, t) => a + t.y - body(t), 0) / n, side = gx >= p.x ? 1 : -1;
    const bx = gx - side * 165, by = gy - 140, qx = -0.707 * side, qy = 0.707;   // hàng khe nứt vuông góc với đường bay chéo
    const order = [...c.list].sort((u, v) => (u.x * qx + u.y * qy) - (v.x * qx + v.y * qy)), to = [], per = new Map();
    for (let j = 0; j < N; j++) { const tg = order[Math.floor(j * n / N)] || order[j % n]; to.push(tg); per.set(tg, (per.get(tg) || 0) + 1); }
    for (let j = 0; j < N; j++) { const tg = to[j], d = j - (N - 1) / 2;
      rift(k, { tg, delay: j * 0.06, x: bx + qx * d * 76, y: by + qy * d * 76 - Math.abs(d) * 6, size: c.size * 1.18, col, snd: j % 2 === 0, onHit: () => { c.hit(tg, c.k / per.get(tg)); if (j === 0) va('doom'); } }); }
    va('doom'); },
  // Kiếm sư ma 8 · Tru Tiên Ma Trận: trận đồ hiện dưới chân, xích và lôi buộc lại, đại ma kiếm trồi ngược lên
  ma_erupt(c) { const k = c.art, col = MA_COL[maCls(k)]; for (const [j, tg] of c.list.entries()) rise(k, { tg, delay: j * 0.07, size: c.size * 1.5, col, cr: 52, shake: 11, deb: 16, hitAt: 0.45,
    list: [...run(0, 2, 0.07), ...run(3, 5, 0.08), [6, 0.07], [7, 0.08], ...run(8, 11, 0.075), ...run(12, 15, 0.075)], onHit: () => c.hit(tg, c.k) }); },
  ma_fall(c) { const k = c.art, col = MA_COL[maCls(k)], zs = k === 'ma_td8' ? 0.94 : 1.2; for (const [j, tg] of c.list.entries()) fall(k, { tg, delay: j * 0.07, h: 300, size: c.size * zs, col, cr: 40, shake: 9, deb: 12, onHit: () => c.hit(tg, c.k),
    p: { hover: [0, 1], fall: [2, 3, 4], slow: 4, th: 0.2, tf: 0.2, ts: 0.13, hit: [[5, 0.06], ...run(6, 11, 0.07), ...run(12, 15, 0.065)] } }); },
};
// ===== CHIÊU LÀM LẠI · mỗi tờ một kịch bản riêng (nhịp chạm đúng bằng thời gian chung của ô chiêu) =====
const rnd = s => { const v = Math.sin(s * 12.9898) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };
// tia sét gãy khúc từ (x0, y0) xuống (x1, y1); seed đổi theo thời gian để sét nhấp nháy
function bolt(g, x0, y0, x1, y1, seed, w, col) {
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round'; g.lineCap = 'round';
  const P = []; for (let i = 0; i <= 11; i++) { const q = i / 11; P.push([lerp(x0, x1, q) + (i && i < 11 ? rnd(seed + i * 7.1) * w * 4.5 : 0), lerp(y0, y1, q)]); }
  for (const [lw, c] of [[w * 3.4, `rgba(${col},0.26)`], [w * 1.4, `rgba(${col},0.75)`], [w * 0.5, 'rgba(255,255,255,0.95)']]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }
  g.restore();
}

// mảnh băng rơi chéo cắm vào người rồi vỡ
function shard(o) { const tg = o.tg, tF = 0.3, tS = 0.12, H = run(11, 15, 0.045), D0 = o.d0 || 330, T = tF + tS + dur(H), a = o.ang, cx = Math.cos(a), cy = Math.sin(a), flip = cx < 0;
  add({ tg, delay: o.delay, hit0: o.onHit ? tF : null, tx: tg.x + o.ox, ty: tg.y - body(tg) + o.oy,
    upd(e) { if (!e.done && tg && !tg.dead) { e.tx = tg.x + o.ox; e.ty = tg.y - body(tg) + o.oy; }
      if (!e.done && e.t >= tF) { e.done = true; if (o.snd) { tap(); shake(3); } debris(e.tx, e.ty + 16, ICE, 2, 130); if (o.onHit) o.onHit(); } return e.t < T; },
    draw(g, e) { const t = e.t;
      if (t < tF) { const q = Math.pow(t / tF, 1.4), d = D0 * (1 - q) + o.size * 0.3, grow = Math.min(1, 0.55 + t / 0.1 * 0.45);   // vừa chui ra khỏi khe: ngắn rồi dài dần
        cell(g, 'ma_tdq5', 3 + ((t * 20 | 0) % 8), e.tx - cx * d, e.ty - cy * d, o.size * grow, { rot: a, flip, alpha: Math.min(1, t * 12), glow: 0.3 }); return; }
      if (t < tF + tS) { cell(g, 'ma_tdq5', 4, e.tx - cx * o.size * 0.26, e.ty - cy * o.size * 0.26, o.size * 0.92, { rot: a, flip, glow: 0.35 }); return; }
      const h = at(H, t - tF - tS); if (h) cell(g, 'ma_tdq5', h.f, e.tx, e.ty, o.size * 0.95, { glow: 0.3 }); } });
}

// kiếm băng từ khe hư không, phóng chéo XUYÊN qua người
function iceSword(o) { const tg = o.tg, k = 'ma_tdq7', tO = 0.24, tE = 0.2, tF = 0.36, H = run(13, 15, 0.075), D = 150, beyond = 115, s = o.size;
  const ux = Math.cos(o.dir), uy = Math.sin(o.dir) * 0.8, a = Math.atan2(-uy, -ux), flip = Math.cos(a) < 0, qc = D / (D + beyond), tHit = tO + tE + tF * Math.pow(qc, 1 / 1.5), T = tO + tE + tF + dur(H);
  add({ tg, delay: o.delay, x: tg.x, y: tg.y - body(tg), hit0: o.onHit ? tHit : null,
    upd(e) { if (!e.done && tg && !tg.dead) { e.x = tg.x; e.y = tg.y - body(tg); }
      if (!e.done && e.t >= tHit) { e.done = true; tap(); shake(5); debris(e.x, e.y + 10, ICE, 5, 200); if (o.onHit) o.onHit(); } return e.t < T; },
    draw(g, e) { const t = e.t, px = e.x + ux * D, py = e.y + uy * D, put = (f, x, y, al = 1) => cell(g, k, f, x, y, s, { rot: a, flip, alpha: al, glow: 0.3 });
      if (t < tO) { put(Math.min(3, (t / tO * 4) | 0), px, py, Math.min(1, t * 10)); return; }
      if (t < tO + tE) { put(4 + Math.min(3, ((t - tO) / tE * 4) | 0), px, py); return; }
      const tc = t - tO - tE; if (tc < 0.18) put(3 - Math.min(3, (tc / 0.18 * 4) | 0), px, py, 1 - tc / 0.18);
      if (tc < tF) { const q = Math.pow(tc / tF, 1.5), x = lerp(px, e.x - ux * beyond, q), y = lerp(py, e.y - uy * beyond, q), al = q > qc ? 1 - (q - qc) / (1 - qc) * 0.85 : 1;
        tail(g, TAIL_ROW(k), x - Math.cos(a) * s * 0.2, y - Math.sin(a) * s * 0.2, a, Math.min(s * 1.3, Math.hypot(x - px, y - py)), s * 0.26, al); put(8 + ((t * 24 | 0) % 4), x, y, al); }
      if (t >= tHit) { const h = at(H, t - tHit); if (h) cell(g, k, h.f, e.x, e.y, s * 0.85, { rot: a, glow: 0.35 }); } } });
}

// đại lưỡi liềm: ngưng tụ trước người → lao tới, cắt XUYÊN qua quái
function crescent(o) { const tg = o.tg, k = 'ma_ttt7', tF = 0.42, tv = 0.56, tH = tF + tv / 2, H = run(9, 15, 0.055), T = Math.max(tF + tv + 0.1, tH + dur(H)), col = [255, 90, 120], R = o.reach || 175;
  add({ tg, delay: o.delay, a: o.a, tx: tg.x, ty: tg.y - body(tg), hit0: o.onHit ? tH : null,
    upd(e) { if (!e.done && tg && !tg.dead) { e.tx = tg.x; e.ty = tg.y - body(tg); } if (!e.done && e.t >= tH) { e.done = true; thud(8); debris(e.tx, e.ty + 20, col, 11, 290); if (o.onHit) o.onHit(); } return e.t < T; },
    draw(g, e) { const t = e.t, a = e.a, flip = Math.cos(a) < 0, s = o.size, cx = Math.cos(a), cy = Math.sin(a), pos = q => -R * Math.cos(Math.PI * q);   // chậm – vụt qua người – chậm
      const put = (f, d, al, sc = 1) => cell(g, k, f, e.tx + cx * d, e.ty + cy * d, s * sc, { rot: a, flip, alpha: al, glow: 0.35 });
      if (t < tF) { const q = t / tF; put(Math.min(2, (q * 3) | 0), -R - 14 * Math.sin(q * 3.1), Math.min(1, t * 7), 0.55 + 0.45 * q); return; }
      const q = (t - tF) / tv;
      if (q < 1) { const al = q > 0.7 ? 1 - (q - 0.7) / 0.3 : 1, f = 3 + ((t * 24 | 0) % 6);
        for (const [lag, ga] of [[0.16, 0.2], [0.08, 0.4]]) if (q - lag > 0) put(f, pos(q - lag), al * ga);
        put(f, pos(q), al); }
      if (t >= tH) { const h = at(H, t - tH); if (h) put(h.f, 0, 1, 0.92); } } });
}

// vuốt rồng cào: vuốt hiện trên cao phía chéo → quào nhanh xuống → vết cào rực lên đúng lúc trúng
function claw(o) { const tg = o.tg, L = [...run(0, 2, 0.15), ...run(3, 5, 0.08), [6, 0.01], [7, 0.07], [8, 0.1], ...run(9, 12, 0.065), ...run(13, 15, 0.06)], T = dur(L), tH = 0.69, sd = o.flip ? -1 : 1;
  add({ tg, delay: o.delay, x: tg.x, y: tg.y - body(tg), hit0: o.onHit ? tH : null,
    upd(e) { if (!e.done && tg && !tg.dead) { e.x = tg.x; e.y = tg.y - body(tg); }
      if (!e.done && e.t >= tH) { e.done = true; if (o.onHit) { thud(9); crater(e.x, tg.y + 5, 36, o.col); o.onHit(); } else tap(); debris(e.x, e.y + 10, o.col, 11, 280); } return e.t < T; },
    draw(g, e) { const s = at(L, e.t); if (!s) return; let ox = 0, oy = 0;
      if (e.t < 0.45) { const q = e.t / 0.45; ox = 0.2 + 0.05 * Math.sin(q * 6); oy = -0.2 - 0.05 * Math.sin(q * 6); }
      else if (e.t < tH) { const q = inQ((e.t - 0.45) / (tH - 0.45)); ox = lerp(0.2, -0.06, q); oy = lerp(-0.2, 0.06, q); }
      cell(g, 'ma_dhn7', s.f, e.x + sd * ox * o.size, e.y + oy * o.size, o.size, { alpha: Math.min(1, e.t * 8), glow: 0.3, sx: sd, sy: 1 }); } });   // truyền tọa độ thật: cell() tự bỏ qua hình nằm ngoài khung nhìn, tính theo gốc tạm là mất hẳn vuốt rồng
}

// ===== BÍ KỸ: một kịch bản cho mỗi vai, tranh riêng từng chiêu =====
const BK_COL = { td: GOLD, nks: RED, ttt: PINK, cvd: STAR, dhn: FIRE, tdq: ICE }, bkCol = k => { const g = bkG(k); return BK_COL[g] || MA_COL[g.slice(1)]; };
// chạy sát đất: hiện trước người → lướt tới chân mục tiêu, bụi đất bắn hai bên → vỡ tung; tranh luôn đứng thẳng, chỉ lật trái phải
function wave(k, o) {
  const tg = o.tg, tF = 0.15, tv = o.tFly ?? 0.3, H = run(9, 15, 0.058), T = tF + tv + dur(H), left = tg.x < o.p.x, d0 = Math.hypot(tg.x - o.p.x, tg.y - o.p.y) || 1, r0 = Math.min(46, d0 * 0.4), x0 = o.p.x + (tg.x - o.p.x) / d0 * r0, y0 = o.p.y + (tg.y - o.p.y) / d0 * r0;
  return add({ tg, delay: o.delay, tx: tg.x, ty: tg.y, hit0: o.onHit ? tF + tv : null, upd(e) {
      if (!e.done && e.tg && !e.tg.dead) { e.tx = e.tg.x; e.ty = e.tg.y; }
      if (!e.done && e.t >= tF + tv) { e.done = true; if (o.nhe) shake(2); else thud(o.shake || 7); crater(e.tx, e.ty + 4, o.cr || 32, o.col); debris(e.tx, e.ty, o.col, o.deb || 9, 260); if (o.onHit) o.onHit(e); }
      else if (!e.done && e.t > tF && (e.bui = (e.bui || 0) + 1) % 3 === 0) { const q = Math.pow((e.t - tF) / tv, 1.35); debris(lerp(x0, e.tx, q) - (left ? -18 : 18), lerp(y0, e.ty, q), o.col, 1, 130); }
      return e.t < T; },
    draw(g, e) { const t = e.t, sx = left ? -1 : 1; let f, x = x0, y = y0, al = Math.min(1, t * 12 + 0.15);
      if (t < tF) f = Math.min(2, (t / tF * 3) | 0);
      else if (t < tF + tv) { const q = Math.pow((t - tF) / tv, 1.35); x = lerp(x0, e.tx, q); y = lerp(y0, e.ty, q); f = 3 + ((t * 21 | 0) % 6); }
      else { const h = at(H, t - tF - tv); if (!h) return; f = h.f; x = e.tx; y = e.ty; }
      cell(g, k, f, x, y + 6, o.size, { sx, alpha: al }); } });
}
// vòng nổ nằm trên mặt đất: nửa sau vẽ dưới chân, nửa trước vẽ đè lên người cho ra vòng bao quanh
function ringOut(k, o) {
  const tg = o.tg, L = [...run(0, 2, 0.06), ...run(3, 5, 0.05), [6, 0.09], ...run(7, 10, 0.075), ...run(11, 15, 0.055)], T = dur(L), tH = 0.33;
  // nửa sau vẽ dưới chân, nửa trước vẽ đè lên người; chỗ giáp nhau chuyển dần bằng vài dải mỏng cho khỏi thấy đường cắt
  const n = gfx.touch || gfx.low ? 4 : 6, d = o.size * 0.13, h = d * 2 / n, dai = (g, e, s, y0, cao, al) => { if (al < 0.02) return; g.save(); g.beginPath(); g.rect(e.x - o.size, y0, o.size * 2, cao); g.clip(); cell(g, k, s.f, e.x, e.y + 4, o.size, { alpha: al }); g.restore(); };
  const half = (g, e, front) => { const s = at(L, e.t); if (!s) return; const a = Math.min(1, e.t * 14 + 0.2), y = Math.round(e.y + 4); if (front) dai(g, e, s, y + d, o.size, a); else dai(g, e, s, y - d - o.size, o.size, a); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; dai(g, e, s, y - d + i * h, h, a * (front ? u : 1 - u)); } };
  return add({ tg, x: tg.x, y: tg.y, delay: o.delay, hit0: o.onHit ? tH : null, upd(e) { if (!e.done) track(e);
      if (!e.done && e.t >= tH) { e.done = true; if (o.nhe) shake(2); else thud(o.shake || 7); crater(e.x, e.y + 4, o.cr || 36, o.col); debris(e.x, e.y, o.col, o.deb || 10, 270); if (o.onHit) o.onHit(e); } return e.t < T; },
    ground(g, e) { half(g, e, false); }, draw(g, e) { half(g, e, true); } });
}
const nhoDan = (L, a, b) => L.length > 5 ? b : a;   // đông mục tiêu thì mỗi hiệu ứng nhỏ lại một chút
Object.assign(CAST, {
  b_bay(c) { const col = bkCol(c.art); for (const [j, tg] of c.list.entries()) missile(c.art, { tg, delay: j * 0.07, x0: c.p.x + Math.cos(c.a) * 34, y0: c.p.y - 52 + Math.sin(c.a) * 14, size: c.size * 1.2, form: [0, 1, 2], loop: [3, 4, 5, 6, 7, 8], tForm: 0.17, tFly: 0.25, ease: 1.8, hit: run(9, 15, 0.055), hitSize: c.size * 1.35, shake: 7, col, onHit: () => { c.hit(tg, c.k); va('crash'); } }); },
  b_nen(c) { const k = c.art, col = bkCol(k), big = c.size > 140; for (const [j, tg] of c.list.entries()) stamp(k, { tg, x: tg.x, y: tg.y, oy: -body(tg), delay: j * 0.07, size: c.size * nhoDan(c.list, 1.32, 1.2), hitAt: 0.42,
    list: [...run(0, 3, 0.05), ...run(4, 7, 0.055), [8, 0.08], ...run(9, 15, 0.055)], onHit: () => { if (j) { tap(); shake(3); } else thud(big ? 11 : 7); if (big) addFx('shock', tg.x, tg.y - 10, { life: 0.45, R: 96, col, world: true }); c.hit(tg, c.k); debris(tg.x, tg.y - 14, col, j ? 5 : 9, 240); } }); },
  b_roi(c) { const k = c.art, col = bkCol(k), big = c.size > 140; for (const [j, tg] of c.list.entries()) fall(k, { tg, delay: j * 0.07, h: big ? 380 : 320, size: c.size * nhoDan(c.list, 1.42, 1.28), col, cr: big ? 52 : 44, shake: j ? 5 : big ? 13 : 10, deb: j > 3 ? 6 : 12, onHit: () => { if (big) addFx('shock', tg.x, tg.y, { life: 0.5, R: 110, col, world: true }); c.hit(tg, c.k); },
    p: { hover: [0, 1], fall: [2, 3, 4], slow: 4, th: 0.2, tf: 0.2, ts: 0.12, hit: [[5, 0.06], ...run(6, 11, 0.075), ...run(12, 15, 0.065)] } }); },
  b_mua(c) { const k = c.art, col = bkCol(k), n = (gfx.touch || gfx.low ? 2 : 3) + (c.list.length <= 2 ? 1 : 0); for (const [j, tg] of c.list.entries()) for (let i = 0; i < n; i++) { const a = i / n * 6.283 + j, r = i ? 34 + (i * 17) % 22 : 0;
    fall(k, { tg: { get x() { return tg.x + Math.cos(a) * r; }, get y() { return tg.y + Math.sin(a) * r * 0.45; }, get dead() { return tg.dead; }, scale: tg.scale }, delay: j * 0.05 + i * 0.11, h: 300, size: c.size * (i ? 0.82 : 0.98), col, cr: 24, nhe: 1, tieng: i ? (j ? '' : 'qihit') : j > 1 ? 'qihit' : 'crash', shake: i ? 2 : 5, deb: 3, onHit: () => c.hit(tg, c.k / n),
      p: { hover: [0, 1], fall: [2, 3, 4], slow: 4, th: 0.12, tf: 0.2, ts: 0.07, hit: [[5, 0.05], ...run(6, 11, 0.06), ...run(12, 15, 0.05)] } }); } },
  b_dat(c) { const k = c.art, col = bkCol(k); for (const [j, tg] of c.list.entries()) wave(k, { p: c.p, tg, delay: j * 0.07, size: c.size * nhoDan(c.list, 1.3, 1.2), col, nhe: j > 1, onHit: () => { if (j > 1) tap(); c.hit(tg, c.k); } }); },
  b_vong(c) { const k = c.art, col = bkCol(k); for (const [j, tg] of c.list.entries()) ringOut(k, { tg, delay: j * 0.07, size: c.size * nhoDan(c.list, 1.42, 1.3), col, nhe: j > 1, onHit: () => { if (j > 1) tap(); c.hit(tg, c.k); } }); },
  b_troi(c) { const k = c.art, col = bkCol(k); for (const [j, tg] of c.list.entries()) rise(k, { tg, delay: j * 0.07, size: c.size * nhoDan(c.list, 1.4, 1.28), col, cr: 42, shake: j ? 5 : 10, deb: j > 3 ? 6 : 13, hitAt: 0.4, popAt: 0.3, under: f => f < 2,
    list: [[0, 0.09], [1, 0.09], [2, 0.06], ...run(3, 5, 0.045), [6, 0.1], ...run(7, 10, 0.08), ...run(11, 15, 0.058)], onHit: () => c.hit(tg, c.k) }); },
});
const CAST_ART = {
  // Quyền sư ma 4 · Phệ Hồn Trảo: đất nứt, trảo quỷ bật lên rồi bóp nát
  ma_td4(c) { const col = MA_COL.td; for (const [j, tg] of c.list.entries()) rise('ma_td4', { tg, delay: j * 0.07, size: c.size * 1.2, col, cr: 38, shake: 9, deb: 8, hitAt: 0.55,
    preAt: 0.33, pre: e => { shake(4); debris(e.x, e.y, col, 9, 260); crater(e.x, e.y + 5, 30, col); },
    list: [...run(0, 2, 0.11), [3, 0.04], [4, 0.05], [5, 0.05], [6, 0.05], [7, 0.03], [8, 0.1], ...run(9, 12, 0.07), ...run(13, 15, 0.06)], onHit: () => c.hit(tg, c.k) }); },
  // Quyền sư ma 7 · Tu La Loạn Vũ: quyền từ hư không chui ra rồi phóng vào đánh
  ma_td7(c) { const col = [190, 80, 255], n = c.list.length, m = n === 1 ? 4 : n <= 2 ? 3 : 2, DIR = { 2: [-150, -30], 3: [-158, -90, -22], 4: [-168, -122, -58, -12] }[m];
    for (const [j, tg] of c.list.entries()) DIR.forEach((deg, i) => { const a = deg * Math.PI / 180, D = 132;
      rift('ma_td7', { tg, delay: j * 0.05 + i * 0.07, x: tg.x + Math.cos(a) * D, y: tg.y - body(tg) + Math.sin(a) * D * 0.85, size: c.size * 1.08, col, snd: i === 0, dx: [0.015, 0.045, 0.06, 0.08], back: 0, tO: 0.25, tS: 0.25, tF: 0.2, glow: 0.45, tail: 3, onHit: () => c.hit(tg, c.k / m) }); }); },
  // Kiếm sư ma 4 · Địa Ngục Kiếm: nứt đất → một thanh đại kiếm đâm vọt từ dưới lòng đất lên
  ma_nks4(c) { const col = MA_COL.nks; for (const [j, tg] of c.list.entries()) rise('ma_nks4', { tg, delay: j * 0.07, size: c.size * 1.45, col, cr: 40, shake: 11, deb: 16, hitAt: 0.55, popAt: 0.48, under: f => f < 2,
    list: [[0, 0.24], [1, 0.24], [2, 0.06], [3, 0.05], [4, 0.06], [5, 0.09], ...run(6, 11, 0.075), [12, 0.09], ...run(13, 15, 0.07)], onHit: () => c.hit(tg, c.k) }); },
  // Kiếm sư ma 8 · Tru Tiên Ma Trận: trận đồ hiện DƯỚI CHÂN quái → sét giáng xuống cùng lúc đại kiếm trồi lên
  ma_nks8(c) { const col = MA_COL.nks; for (const [j, tg] of c.list.entries()) { const size = c.size * 1.45, d = j * 0.05;
    add({ tg, delay: d, x: tg.x, y: tg.y, upd(e) { if (e.t < 0.8) track(e); return e.t < 1.75; }, ground(g, e) { const im = skImg('ma_nks8r'); if (!im) return; const t = e.t;
        const al = Math.min(1, t * 4) * (t > 1.35 ? Math.max(0, 1 - (t - 1.35) / 0.4) : 1), w = size * (0.72 + 0.36 * outQ(Math.min(1, t / 0.4))), h = w / 2, q = 0.435;
        g.save(); g.translate(e.x, e.y + 4); g.scale(1, q); g.rotate(t * 0.7); g.scale(1, 1 / q);   // xoay trong mặt phẳng đất
        g.globalAlpha = al; g.drawImage(im, -w / 2, -h / 2, w, h); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * 0.3; g.drawImage(im, -w / 2, -h / 2, w, h); g.restore(); } });
    rise('ma_nks8', { tg, delay: d, size, col, cr: 52, shake: 13, deb: 16, hitAt: 0.8, under: f => f < 3,
      list: [[0, 0.24], [1, 0.26], [2, 0.3], [3, 0.05], [4, 0.06], [5, 0.07], ...run(6, 10, 0.07), [11, 0.09], [12, 0.09], ...run(13, 15, 0.07)], onHit: () => { c.hit(tg, c.k); if (!j) va('thunder'); } });
    add({ tg, delay: d, x: tg.x, y: tg.y, upd(e) { if (e.t < 0.8) track(e); return e.t < 1.2; }, draw(g, e) { const t = e.t - 0.8; if (t < 0 || t > 0.38) return; const top = e.y - size * 0.82, al = 1 - t / 0.38, seed = (e.t * 22 | 0) * 13 + j;
        g.save(); g.globalAlpha = al; bolt(g, e.x + rnd(seed) * 40, e.y - 620, e.x, top, seed, 5, '190,160,255'); bolt(g, e.x + rnd(seed + 5) * 90, e.y - 600, e.x + rnd(seed + 9) * 26, top + 46, seed + 31, 2.4, '190,160,255');
        if (!j && t < 0.14) { g.fillStyle = `rgba(215,205,255,${0.3 * (1 - t / 0.14)})`; g.fillRect(e.x - 1600, e.y - 1200, 3200, 2400); } g.restore(); } }); } },
  // Ảnh sát ma 2 · U Minh Điệp: điệp nhận bay lượn hai bên tới từng kẻ
  ma_ttt2(c) { const col = MA_COL.ttt; for (const [j, tg] of c.list.entries()) { const x0 = c.p.x + Math.cos(c.a) * 28, y0 = c.p.y - 54, sd = j % 2 ? -1 : 1;
    missile('ma_ttt2', { tg, delay: j * 0.07, x0, y0, cx: (x0 + tg.x) / 2 - Math.sin(c.a) * sd * 80, cy: (y0 + tg.y - body(tg)) / 2 + Math.cos(c.a) * sd * 50 - 40, size: c.size * 1.15, form: [0, 1, 2], loop: [3, 4, 5, 6, 7, 8], tForm: 0.15, tFly: 0.3, ease: 1.45, hit: run(9, 15, 0.055), hitSize: c.size * 1.2, shake: 4, col, onHit: () => c.hit(tg, c.k) }); } },
  // Ảnh sát ma 5 · Vạn Độc Xà Ảnh: cự xà chui thẳng từ lòng đất, há miệng rộng rồi đớp chặt
  ma_ttt5(c) { const col = [150, 90, 220]; for (const [j, tg] of c.list.entries()) rise('ma_ttt5', { tg, delay: j * 0.08, size: c.size * 1.5, col, cr: 36, shake: 9, deb: 12, hitAt: 0.565, flipX: tg.x < c.p.x, under: f => f < 2,
    list: [[0, 0.1], [1, 0.1], ...run(2, 4, 0.055), [5, 0.08], [6, 0.12], [7, 0.07], [8, 0.08], [9, 0.09], [10, 0.09], ...run(11, 15, 0.06)], onHit: () => c.hit(tg, c.k) }); },
  // Hỏa sư ma 7 · Hỏa Ma Giáng Lâm: vuốt rồng lửa cào xuống, để lại vết cào rực cháy
  ma_dhn7(c) { const col = [255, 130, 50], one = c.list.length === 1;
    for (const [j, tg] of c.list.entries()) { claw({ tg, delay: j * 0.07, size: c.size * 1.45, flip: false, col, onHit: () => c.hit(tg, c.k) });
      if (one) claw({ tg, delay: 0.16, size: c.size * 1.2, flip: true, col }); } },
  // Băng tâm chính 7 · Băng Long Xuất Uyên: băng long chui từ dưới đất lên rồi bổ xuống cắn
  tdq7c(c) { for (const [j, tg] of c.list.entries()) rise('tdq7c', { tg, delay: j * 0.08, size: c.size * 1.6, col: ICE, cr: 40, shake: 10, deb: 14, hitAt: 0.7, preAt: 0.12, pre: e => { shake(4); debris(e.x - (tg.x < c.p.x ? -1 : 1) * c.size * 0.6, e.y, ICE, 8, 240); }, flipX: tg.x < c.p.x,
    list: [...run(0, 2, 0.08), ...run(3, 6, 0.07), [7, 0.09], [8, 0.09], [9, 0.09], ...run(10, 13, 0.07), [14, 0.07], [15, 0.07]], onHit: () => c.hit(tg, c.k) }); },
  // Ảnh sát ma 7 · Quỷ Ảnh Liên Trảm: đại lưỡi liềm cắt xuyên qua người
  ma_ttt7(c) { for (const [j, tg] of c.list.entries()) { const side = j % 2 ? 1 : -1;
    const a = Math.atan2(tg.y - body(tg) - (c.p.y - 56), tg.x - c.p.x) + (j ? side * 0.16 : 0);   // chém theo hướng từ người đánh tới mục tiêu
    crescent({ tg, delay: j * 0.07, a, size: c.size * 1.35, reach: 130, onHit: () => c.hit(tg, c.k) }); } },
  // Tinh xạ ma 2 · Toái Tinh Đạn: thiên thạch xé hư không lao xuống
  ma_cvd2(c) { const col = MA_COL.cvd; for (const [j, tg] of c.list.entries()) { const sd = tg.x >= c.p.x ? 1 : -1;
    missile('ma_cvd2', { tg, delay: j * 0.08, x0: tg.x - sd * (190 + (j % 3) * 30), y0: tg.y - body(tg) - 210 - (j % 2) * 40, cx: tg.x - sd * 85, cy: tg.y - body(tg) - 135, size: c.size * 1.15, form: [0, 1, 2], loop: [3, 4, 5, 6, 7, 8], tForm: 0.18, tFly: 0.27, ease: 1.7, hit: run(9, 15, 0.06), hitSize: c.size * 1.3, shake: 8, col, onHit: () => { c.hit(tg, c.k); crater(tg.x, tg.y + 5, 34, col); va('crash'); } }); } },
  // Tinh xạ ma 4 · Hắc Động Thôn Phệ: hố đen mở dưới chân, chòm sao Bắc Đẩu (tông đỏ tím) bùng quanh thân
  ma_cvd4(c) { const col = MA_COL.cvd; for (const [j, tg] of c.list.entries()) { const S = c.size * 1.25, L = [...run(0, 3, 0.07), ...run(4, 11, 0.06), ...run(12, 14, 0.09)], STARS = [...run(0, 7, 0.055), ...run(8, 10, 0.06), ...run(11, 15, 0.07)];
    add({ tg, x: tg.x, y: tg.y, delay: j * 0.06, hit0: 0.55, upd(e) { track(e); if (!e.done && e.t >= 0.55) { e.done = true; thud(7); debris(e.x, e.y - body(tg), col, 10, 260); c.hit(tg, c.k); } return e.t < Math.max(dur(L), dur(STARS)); },
      ground(g, e) { const s = at(L, e.t); if (!s) return; const k = Math.min(1, e.t / 0.25) * (s.f >= 12 ? 1 - (s.f - 12) / 3 : 1);
        g.save(); g.translate(e.x, e.y + 3); g.scale(1, 0.48); const gr = g.createRadialGradient(0, 0, 0, 0, 0, S * 0.24); gr.addColorStop(0, `rgba(6,0,10,${0.95 * k})`); gr.addColorStop(0.7, `rgba(20,2,30,${0.82 * k})`); gr.addColorStop(1, 'rgba(20,2,30,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, S * 0.24, 0, 6.29); g.fill(); g.restore();
        cell(g, 'ma_cvd4', s.f, e.x, e.y + 3, S, { glow: 0.35 }); },
      draw(g, e) { const s = at(STARS, e.t); if (s) cell(g, 'ma_cvd4b', s.f, e.x, e.y - body(tg) - 4, c.size * 1.12, { glow: 0.4 }); } }); } },
  // Tinh xạ ma 7 · Thiên Long Sát Tinh: điểm sao nối thành chòm rồng, hoá tinh long cắn nát
  ma_cvd7(c) { const col = MA_COL.cvd; for (const [j, tg] of c.list.entries()) stamp('ma_cvd7', { tg, x: tg.x, y: tg.y, oy: -body(tg), delay: j * 0.07, size: c.size * 1.35, hitAt: 0.85,
    list: [[0, 0.1], [1, 0.12], [2, 0.14], [3, 0.09], [4, 0.09], ...run(5, 8, 0.06), [9, 0.07], [10, 0.08], [11, 0.08], ...run(12, 15, 0.07)],
    onHit: () => { thud(9); c.hit(tg, c.k); debris(tg.x, tg.y - 30, col, 14, 300); } }); },
  // Tinh xạ ma 8 · Cửu Tinh Diệt Thế: trên đầu mỗi mục tiêu một khe nứt không gian, một thiên thạch lao ra giáng xuống
  ma_cvd8(c) { const col = MA_COL.cvd, H = 230, S = c.size * 1.1;
    for (const [j, tg] of c.list.entries()) { const d = j * 0.07;
      portal('ma_riftc', { x: tg.x, y: tg.y - H - S * 0.21, delay: d, size: c.size * 1.05, tO: 0.18, tH: 0.34, tC: 0.22 });
      fall('ma_cvd8b', { tg, delay: d + 0.12, h: H, size: S, col, cr: 44, shake: 9, deb: 12, clip: H + S * 0.21 + 4, onHit: () => c.hit(tg, c.k),
        p: { hover: [0, 1], fall: [2, 3, 4], slow: 5, th: 0.2, tf: 0.22, ts: 0.08, hit: [[6, 0.07], ...run(7, 11, 0.07), ...run(12, 15, 0.07)] } }); } },
  // Băng tâm ma 2 · U Hồn Băng Linh: phượng hoàng băng sải cánh lao tới cắm vào người
  ma_tdq2(c) { for (const [j, tg] of c.list.entries()) { const x0 = c.p.x + Math.cos(c.a) * 30, y0 = c.p.y - 58;
    missile('ma_tdq2', { tg, delay: j * 0.08, x0, y0, cx: (x0 + tg.x) / 2, cy: Math.min(y0, tg.y - body(tg)) - 70 - (j % 2) * 30, size: c.size * 1.2, form: [0, 1, 2], loop: [3, 4, 5, 6, 7, 8], tForm: 0.17, tFly: 0.28, ease: 1.6, hit: run(9, 15, 0.06), hitSize: c.size * 1.2, shake: 6, col: ICE, onHit: () => c.hit(tg, c.k) }); } },
  // Băng tâm ma 5 · Cửu U Băng Trận: không gian bị xé toạc trên cao, tia băng từ khe nứt phóng xuống cắm vào người
  ma_tdq5(c) { const L = c.list, per = Math.max(5, Math.min(9, Math.round(30 / L.length))), D0 = 225;
    for (const [j, tg] of L.entries()) { const sd = tg.x >= c.p.x ? 1 : -1, ang = sd > 0 ? Math.PI * 0.32 : Math.PI * 0.68, every = Math.ceil(per / 3), hits = Math.ceil(per / every), R = D0 + c.size * 0.22;
      portal('ma_rifti', { x: tg.x - Math.cos(ang) * R, y: tg.y - body(tg) - Math.sin(ang) * R, rot: ang - Math.PI / 2, delay: j * 0.04, size: c.size * 1.25, tO: 0.26, tH: 0.78, tC: 0.24 });
      for (let i = 0; i < per; i++) { const hitter = i % every === 0;
        shard({ tg, ang, d0: D0, delay: 0.24 + j * 0.04 + i * (0.55 / per) + (i ? Math.random() * 0.04 : 0), ox: (Math.random() - 0.5) * 50, oy: (Math.random() - 0.5) * 36, size: c.size * (0.62 + Math.random() * 0.2), snd: hitter, onHit: hitter ? () => c.hit(tg, c.k / hits) : null }); } } },
  // Băng tâm ma 7 · Thiên Ma Tuyết Bạo: kiếm băng từ bốn phía hư không phóng chéo xuyên người
  ma_tdq7(c) { const L = c.list, m = L.length <= 3 ? 4 : 2;
    for (const [j, tg] of L.entries()) for (let i = 0; i < m; i++) { const deg = m === 4 ? [-135, -45, 45, 135][i] : [[-135, 45], [-45, 135]][j % 2][i];
      iceSword({ tg, dir: deg * Math.PI / 180, delay: j * 0.05 + i * 0.045, size: c.size * (m === 4 ? 0.95 : 1.05), onHit: () => c.hit(tg, c.k / m) }); } },
  // Băng tâm chính 5 · Trấn Hồn Băng Liên: ấn băng mở dưới chân → sen băng nở, khép lại giam → vỡ tung
  tdq5c(c) { for (const [j, tg] of c.list.entries()) stamp('tdq5c', { tg, x: tg.x, y: tg.y, oy: 6, delay: j * 0.07, size: c.size * 1.3, hitAt: 0.6, list: [...run(0, 2, 0.07), ...run(3, 7, 0.055), [8, 0.06], [9, 0.055], [10, 0.1], ...run(11, 15, 0.075)],
    onHit: () => { thud(7); c.hit(tg, c.k); debris(tg.x, tg.y - 20, ICE, 10, 250); } }); },
};
export function skCast(id, c) { const f = CAST_ART[c.art] || CAST[id]; if (!f) return false; NEW = []; try { f(c); } finally {
    // đòn đầu tiên gây sát thương đúng c.T giây sau khi thi triển, hệ nào cũng vậy (co giãn cả loạt hoạt ảnh theo cùng một nhịp)
    const nat = Math.min(...NEW.filter(e => e.hit0 != null).map(e => (e.delay || 0) + e.hit0));
    if (c.T && isFinite(nat) && nat > 0) { const sp = Math.max(0.45, Math.min(2.4, nat / c.T)); for (const e of NEW) { e.sp = sp; e.t = -(e.delay || 0) / sp; } }
    if (c.p && !c.p.isPlayer) for (const e of NEW) e.far = true;   // chiêu của người máy: rung nhẹ, tiếng nhỏ hơn
    NEW = null; } return true; }

let QUIET = false;   // đang chạy chiêu của người khác giữa đám đông: bớt mảnh vụn
export function skUpdate(dt) { if (!E.length) return; for (const e of E) { e.t += e.t < 0 ? dt : dt * (e.sp || 1); if (e.t < 0) continue; const s0 = fx.shake; QUIET = !!e.far && gfx.many; if (e.far) globalThis.__sfxQuiet = true;
    if (e.upd(e) === false) e.gone = true; QUIET = false; if (e.far) { globalThis.__sfxQuiet = false; if (fx.shake > s0) fx.shake = Math.max(s0, Math.min(fx.shake * 0.3, 3)); } } E = E.filter(e => !e.gone); }
// rời phòng có nhiều hệ khác: bỏ các tờ chiêu không thuộc hệ đang chơi cho nhẹ bộ nhớ
// xong cảnh đột phá: thả bộ tranh của cảnh đó khỏi bộ nhớ
export function skDropFilm() { for (const key of Object.keys(REQ)) if (key.startsWith('pfx/pfx_x16_') && /^(bt|kp|dt|dm|tm|kf|kq|kr)_/.test(key.slice(12))) { REQ[key] = 0; try { delete assets.img[key]; } catch (e) {} } }
export function skTrim(cls, br) { const keep = new Set([...(globalThis.__olExtArt ? globalThis.__olExtArt() : []), ...(SETS[cls] || []).filter(k => br !== 'm' || /j$|^tdk/.test(k)), ...(br === 'm' ? SETS_MA[cls] || [] : [])].map(k => 'pfx/pfx_x16_' + k));
  for (const key of Object.keys(REQ)) if (key.startsWith('pfx/pfx_x16_') && !keep.has(key) && !laBk(key, cls, br)) { REQ[key] = 0; try { delete assets.img[key]; } catch (e) {} }
  SM.clear(); for (const k in SMR) SMR[k] = 0; }
// chiêu của người khác khi đông: tờ nhỏ, không chồng lớp phát sáng
// (đấu 1 chọi 1 thì đối thủ vẫn dùng tờ nét)
const paintAll = (g, f) => { if (!E.length) return; const D = globalThis.__tldGame && globalThis.__tldGame._inst, lite = gfx.many || (gfx.low && !(D && (D.kind === 'duel' || D.kind === 'vodai'))); try { for (const e of E) if (e.t >= 0 && e[f]) { LITE = lite && !!e.far; e[f](g, e); } } finally { LITE = false; } };
export function skDrawGround(g) { paintAll(g, 'ground'); }
export function skDraw(g) { paintAll(g, 'draw'); }
globalThis.__olSk = { list: () => E, img: skImg, cast: skCast, basic: skBasic, hasBasic, fly: skFly, burst: skBurst, colTail };
