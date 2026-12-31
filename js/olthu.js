// Bản Online · TỌA KỴ
//  · Phi kiếm: thứ duy nhất mua được bằng bạc của mình (cấp 30).
//  · Thú cưỡi bang hội: Tiên Hạc, Nguyệt Hoa Thần Lộc, Kim Mao Sư Tử, Cửu Vĩ Hồ, Hỏa Phượng Hoàng, Ma Diễm Kỳ Lân, Thủy Mặc Long, Kim Dực Cùng Kỳ, Thương Hải Thần Quy, U Minh Côn Bằng. Mở cho cả bang bằng tiên thạch của mình hoặc bạc trong quỹ bang; ở trong bang mới cưỡi được.
//  · THÚ và NGƯỜI là hai lớp tranh: thú có hoạt ảnh bay / chạy và ra đòn riêng (assets/mounts/tk_<thú>.webp, 5 hướng vẽ + 3 hướng lật gương),
//    người chỉ một dáng ngồi thiền ghép lên chỗ đệm (ng_<nhân vật>.webp hình gốc · _t Vạn Hóa Tiên Y · _m Thủy Mặc Huyền Y · _h Huyết Mặc Tà Y · _q Kỳ Bào / Ma Tướng · _s Kiếm Tiên · _d Học Phủ · _x hình ma tu · đang hiện trang bị thì dùng bộ khung mặc đồ).
//  · Cận chiến: đánh thường là đòn của thú, người vẫn ngồi yên, tầm xa hơn một chút (thuDanh). Đánh xa: người phóng đạn từ lưng thú.
//  · Tung chiêu: người niệm chiêu hoặc vung binh khí trên lưng thú, thú vẫn bay / chạy. Quyền sư thủ quyền ngang hông rồi tung quyền.
import { KIN } from './hk.js?v=724349';
import { W, H, bus, input, gfx } from './core.js?v=724349';
import { addFx } from './combat.js?v=724349';
import { ui, button, toast, note } from './ui.js?v=724349';
import { save } from './quest.js?v=724349';
import { mountAtlas, dropMount } from './pets.js?v=724349';
import { panel, txt, GOLD, INK, DIM } from './olui.js?v=724349';
import { linhIcon, cell, art } from './olart.js?v=724349';
import { tach } from './olngu.js?v=724349';
import { askBox } from './olbao.js?v=724349';
import { OL_CLASSES } from './oldata.js?v=724349';
import { showFx } from './olshow.js?v=724349';
import { nhMa } from './olnhuom.js?v=724349';
import { dressOf } from './olvk.js?v=724349';
import { veDuoi, duoiTruoc, nhipDuoi, dauChan, loLung } from './olduoi.js?v=724349';

const vn = n => Math.round(n).toLocaleString('vi-VN'), rgb = (c, a = 1) => `rgba(${c.join(',')},${a})`;
export const THU = [
  { id: 'ngukiem', name: 'Ngự Kiếm Phi Hành', spd: 1.4, fly: 30, lv: 30, gold: 12000, col: [150, 220, 255], d: 'Ngồi phi kiếm lướt gió, mua bằng bạc của mình, dùng mãi mãi.' },
  { id: 'hac', name: 'Tiên Hạc', ic: 'hac', spd: 1.55, fly: 40, blv: 2, tt: 200, fund: 400000, col: [220, 240, 255], d: 'Bạch hạc cánh dài, sải cánh êm như mây.' },
  { id: 'loc', name: 'Nguyệt Hoa Thần Lộc', ic: 'loc', spd: 1.6, blv: 3, tt: 300, fund: 800000, col: [172, 208, 255], rg: 420, wd: 84, ta: 0.5, xem: 0.8, dx: 10, d: 'Hươu thần của nguyệt cung, sừng băng đọng ánh trăng, móng chạm đâu hoa sương nở đó.' },
  { id: 'sutu', name: 'Kim Mao Sư Tử', ic: 'sutu', spd: 1.65, blv: 4, tt: 400, fund: 1200000, col: [255, 205, 110], d: 'Sư tử bờm vàng, phi nước đại vang động núi rừng.' },
  { id: 'ho', name: 'Cửu Vĩ Hồ', ic: 'ho', spd: 1.72, blv: 5, tt: 550, fund: 2000000, col: [255, 168, 196], rg: 460, wd: 88, ta: 0.46, xem: 0.7, dx: 26, d: 'Linh hồ hồng trắng, chín đuôi bồng bềnh như mây, mỗi bước nở một đóa hồ hỏa.' },
  { id: 'phuong', name: 'Hỏa Phượng Hoàng', ic: 'phuong', spd: 1.8, fly: 42, blv: 6, tt: 700, fund: 3000000, col: [255, 130, 70], d: 'Phượng hoàng lửa, cánh quạt đến đâu tàn lửa rơi đến đó.' },
  { id: 'lan', name: 'Ma Diễm Kỳ Lân', ic: 'lan', spd: 1.88, blv: 7, tt: 850, fund: 4000000, col: [255, 96, 84], rg: 420, wd: 96, xem: 0.72, dx: 34, ta: 0.46, d: 'Kỳ lân sa vào ma đạo: vảy sắt nứt lửa, sừng huyết tinh, bờm đuôi rực ma diễm.' },
  { id: 'rong', name: 'Thủy Mặc Long', ic: 'rong', spd: 1.95, fly: 46, blv: 8, tt: 1000, fund: 5000000, col: [186, 176, 255], hz: [0.95, 0.5], rg: 440, wd: 124, xem: 0.72, d: 'Rồng mực bước ra từ tranh thủy mặc, uốn mình lướt mây, vảy đen ánh tím.' },
  { id: 'cungky', name: 'Kim Dực Cùng Kỳ', ic: 'cungky', spd: 2.02, blv: 9, tt: 1250, fund: 7000000, col: [255, 196, 88], rg: 470, wd: 100, ta: 0.44, xem: 0.72, d: 'Hung thú mình hổ cánh vàng trong tứ hung, gầm một tiếng trăm thú phục, vỗ cánh là gió bão nổi.' },
  { id: 'quy', name: 'Thương Hải Thần Quy', ic: 'quy', spd: 2.06, fly: 50, blv: 10, tt: 1400, fund: 8000000, col: [112, 226, 206], hz: [0.7, 0.46], rg: 500, wd: 140, ta: 0.36, xem: 0.62, d: 'Rùa thần vạn năm của biển xanh, mai ngọc bích viền vàng, quạt vây bơi giữa tầng mây.' },
  { id: 'bang', name: 'U Minh Côn Bằng', ic: 'bang', spd: 2.1, fly: 58, blv: 10, tt: 1500, fund: 9000000, col: [186, 122, 255], hz: [0.84, 0.56], rg: 500, wd: 150, xem: 0.58, ta: 0.34, d: 'Nửa cá nửa chim, cánh che kín trời, mỗi nhịp vỗ cuộn lên một vùng tà khí.' },
];
const IC_RIENG = new Set(['rong', 'ho', 'lan', 'bang', 'loc', 'cungky', 'quy']);
export const veThuIc = (c, M, x, y, s) => { if (!IC_RIENG.has(M.ic)) return linhIcon(c, M.ic, x, y, s); const im = art('olu_ic_' + M.ic); if (im) c.drawImage(im, x, y, s, s); };
const TB = Object.fromEntries(THU.map(t => [t.id, t]));
export const MOUNT_LV = 30;   // dưới cấp này chưa cưỡi được con nào
export const thuOf = id => TB[id] || null;
const has = (o, id) => id === 'ngukiem' ? !!(o.mounts && o.mounts.ngukiem) : !!(o.bang && o.bang.mo && o.bang.mo[id]);
// tọa kỵ của bản trước (trâu, ngựa, xe, thuyền, mô tô): đổi lại thành bạc đúng giá đã mua
const OLD = { xetrau: 1500, tuanma: 4000, xengua: 8000, moto: 15000, thuyenrong: 25000 };
function migrate(o) { if (o.thuV) return; o.thuV = 1; let v = 0; for (const k of Object.keys(o.mounts || {})) if (OLD[k]) { v += OLD[k]; delete o.mounts[k]; } if (v) { o.gold += v; note(`Tọa kỵ cũ đã đổi lại thành ${vn(v)} bạc`, [255, 226, 138]); } if (!has(o, o.mount)) { o.mount = o.mounts && o.mounts.ngukiem ? 'ngukiem' : null; o.mountOn = false; } }
export const thuNow = o => o.lv >= MOUNT_LV && has(o, o.mount) ? o.mount : null;   // tọa kỵ đang chọn, dù đang cưỡi hay không
export const curThu = o => o.lv >= MOUNT_LV && o.mountOn && TB[o.mount] && has(o, o.mount) ? TB[o.mount] : null;
// DÒNG PHỤ: mỗi tọa kỵ một dòng, bốc ngẫu nhiên khi nhận chủ, đổi dòng bằng bạc. Con nào đang được chọn thì dòng của nó có tác dụng, cưỡi hay đi bộ đều tính (tốc chạy chỉ tính lúc cưỡi)
// Không có dòng nào liên quan tới chiến đấu: chỉ kinh nghiệm, bạc, tỉ lệ rơi, kinh nghiệm linh thú, tốc chạy, danh vọng
export const DONG = { exp: ['Kinh nghiệm nhận được', 0.04, 0.12, 3], gold: ['Bạc nhận được', 0.08, 0.25, 3], luck: ['Tỉ lệ rơi đồ', 0.05, 0.15, 3], petx: ['Kinh nghiệm linh thú', 0.1, 0.3, 2], spd: ['Tốc chạy khi cưỡi', 0.04, 0.12, 2], danh: ['Danh vọng, sát nghiệp nhận được', 0.1, 0.3, 1] };
const DOI = { atk: ['exp', 0.015, 0.045], hp: ['gold', 0.02, 0.06], defp: ['luck', 0.03, 0.08], lost: ['petx', 0.01, 0.03], cdr: ['spd', 0.01, 0.03] };   // dòng chiến đấu của bản trước: đổi sang dòng mới, giữ nguyên độ tốt
const DG_PHI = { ngukiem: 200000 }, DG_COL = ['#d8d2c4', '#7fe08a', '#6fb6ff', '#c88cff', '#ffb347'];
const pcD = v => (Math.round(v * 1000) / 10).toLocaleString('vi-VN') + '%';
export function bocDong(id) { const K = Object.keys(DONG), S = K.reduce((a, k) => a + DONG[k][3], 0); let r = Math.random() * S, k = K[0]; for (const q of K) if ((r -= DONG[q][3]) < 0) { k = q; break; } const D = DONG[k], u = Math.random() ** (id === 'ngukiem' ? 1.5 : 1.15); return { k, v: Math.round((D[1] + (D[2] - D[1]) * u) * 1000) / 1000 }; }
export const dongOf = (o, id) => { const T = o.thuD || (o.thuD = {}), c = T[id] && DOI[T[id].k]; if (c) { const D = DONG[c[0]], u = Math.max(0, Math.min(1, (T[id].v - c[1]) / (c[2] - c[1]))); T[id] = { k: c[0], v: Math.round((D[1] + (D[2] - D[1]) * u) * 1000) / 1000 }; } return T[id] && DONG[T[id].k] ? T[id] : (T[id] = bocDong(id)); };
const sao = q => Math.max(0, Math.min(4, Math.floor((q.v - DONG[q.k][1]) / (DONG[q.k][2] - DONG[q.k][1]) * 4.99))), dongTx = q => `${DONG[q.k][0]} +${pcD(q.v)}`;
export const thuDong = o => o && o.lv >= MOUNT_LV && TB[o.mount] && has(o, o.mount) ? dongOf(o, o.mount) : null;
KIN.__olThuDong = thuDong;
export const thuK = (o, k) => { const q = thuDong(o); return q && q.k === k ? 1 + q.v : 1; };   // hệ số của một dòng: 1 nếu tọa kỵ đang chọn không có dòng đó
function doiDong(game, id) {
  const o = game.state.ol, phi = DG_PHI[id] || 500000; if (o.gold < phi) return toast(`Cần ${vn(phi)} bạc.`, false); o.gold -= phi; const cu = dongOf(o, id), moi = bocDong(id); save(game.state);
  askBox({ title: `${TB[id].name} · dòng phụ mới`, icon: (c, x, y, s) => cell(c, 'olu_phai', 4, 4, 7, x + s / 2, y + s / 2, s), lines: [['Dòng đang có:'], [dongTx(cu) + ' ' + '★'.repeat(sao(cu) + 1), DG_COL[sao(cu)], true], ['Dòng vừa bốc được:'], [dongTx(moi) + ' ' + '★'.repeat(sao(moi) + 1), DG_COL[sao(moi)], true], [`Phí đổi dòng ${vn(phi)} bạc đã trừ.`, '#b9ab8e']], no: 'Giữ dòng cũ', btn: 'Nhận dòng mới', fn: () => { o.thuD[id] = moi; bus.emit('sfx', 'hoc_chieu'); if (KIN.__olRefresh) KIN.__olRefresh(); save(game.state); } });
}
// mã admin10: dòng phụ của mọi tọa kỵ đang có lên mức cao nhất
KIN.__olThuMax = o => { o.mounts = o.mounts || {}; o.mounts.ngukiem = 1; if (!o.mount || !has(o, o.mount)) o.mount = 'ngukiem'; const K = ['exp', 'gold', 'luck', 'petx']; let n = 0; THU.forEach((M, i) => { if (!has(o, M.id)) return; const k = K[i % 4]; (o.thuD = o.thuD || {})[M.id] = { k, v: DONG[k][2] }; n++; }); return `${n} tọa kỵ có dòng phụ tối đa`; };
export const mountSpd = st => { const M = st && st.ol && curThu(st.ol); return M ? M.spd * thuK(st.ol, 'spd') : 1; };
export function toggleMount(game) {
  const o = game.state.ol, p = game.player; if (o.lv < MOUNT_LV) return toast(`Cấp ${MOUNT_LV} mới cưỡi được tọa kỵ.`, false); migrate(o); if (!o.mount || !has(o, o.mount)) { const m = THU.filter(t => has(o, t.id)).pop(); if (!m) { ui.panel = 'olthu'; return toast('Chưa có tọa kỵ: phi kiếm mua bằng bạc, thú cưỡi khác do bang hội mở.', false); } o.mount = m.id; o.mountOn = false; }
  o.mountOn = !o.mountOn; addFx('ring', p.x, p.y - 20, { color: rgb(TB[o.mount].col), life: 0.5 }); bus.emit('sfx', o.mountOn ? { hac: 'hac', phuong: 'phuong_keu', sutu: 'su_tu', rong: 'rong_gam', ngukiem: 'kiem_vung', ho: 'ho_ly', lan: 'ky_lan', bang: 'con_bang', cungky: 'su_tu' }[o.mount] || 'luot' : 'luot'); if (KIN.__olRefresh) KIN.__olRefresh(); save(game.state);
}
export function mountTick(game, dt, o) {
  const p = game.player; migrate(o); if (input.hit('`') && !ui.panel && !ui.dialog) toggleMount(game); if (o.mountOn && !curThu(o)) { o.mountOn = false; if (KIN.__olRefresh) KIN.__olRefresh(); } 
  const M = p.dead ? null : curThu(o);   // gục ngã: chỉ tạm ẩn thú, đứng dậy vẫn ngồi trên lưng thú
  p.mount = M ? { ...M, ol: 1, fly: !!M.fly, lift: 30 } : null; if (M) { const mv = p.anim === 'run'; p._mRun = mv; if (mv) { p.anim = 'walk'; p.frame = 0; } p._thu = M; p._thuCls = o.cls; } else { p._thu = null; p._thuUp = 0; }
  p.olXa = M && !(OL_CLASSES[o.cls] || {}).ranged ? XA : 1; if (o.mount && has(o, o.mount)) thuReady(o.cls, o.mount, true, p._of);   // tải sẵn tờ của tọa kỵ đang chọn
}

// ---------- TỜ TRANH: thú và người ngồi, tải khi cần, lâu không dùng thì trả bộ nhớ ----------
export const UP = { v: 0 }, XA = 1.26;   // UP: đỉnh đầu người trên lưng thú cao hơn lúc đứng đất bao nhiêu (đặt tên, hào quang, vũ khí lơ lửng) · XA: tầm đánh thường khi cưỡi thú so với đi bộ
const USE = [new Map(), new Map()];   // [thú, người ngồi]: tờ → lần dùng gần nhất
function to(n, i, mine) {   // mine: của mình (luôn tải); người khác thì có hạn mức để điện thoại không hết bộ nhớ
  const U = USE[i], now = performance.now(), cap = gfx.touch ? [2, 4][i] : [4, 12][i]; if (!U.has(n) && !mine && U.size >= cap) { let old = null; for (const [k, v] of U) if (now - v > 20000 && (!old || v < old[1])) old = [k, v]; if (!old || !dropMount(old[0])) return null; U.delete(old[0]); }
  U.set(n, now); return mountAtlas(n);
}
const thuTo = (id, mine) => { const A = to('tk_' + id, 0, mine); return A && A.m && A.m.d ? A : null; };
// người ngồi: { A } tờ vẽ sẵn, hoặc { R } bộ khung đang mặc đúng trang bị
function nguoiNgoi(cls, of, mine) {
  if (of && of[0] === 'k' && KIN.__olRigSit) { const R = KIN.__olRigSit(cls, of, mine); if (R && R.kiet) return { R, top: 82 }; }
  if (of && of[0] === 'j') { const e = dressOf(cls, of); return e && e.walk.A.m.anims.sit ? { A: e.walk.A, top: e.walk.A.m.top || 82, mot: 1 } : null; }   // áo nghề: dáng ngồi nằm sẵn trong tờ áo
  const n = 'ng_' + cls, t = of && 'tmhxqvsdabcefgilrnopuwy123456789ABCD'.includes(of[0]) ? to(n + '_' + (/[A-D]/.test(of[0]) ? of[0].toLowerCase() + 2 : of[0]), 1, mine) : null, A = t || to(n, 1, mine); return A && A.m && A.m.anims.sit ? { A, top: A.m.top, mot: A.m.anims.sit[0].n === 1 ? 1 : 0 } : null;   // mot: tờ chỉ có dáng ngồi, đánh trên lưng thú vẫn ngồi yên
}
export const thuReady = (cls, id, mine, of) => { const a = thuTo(id, mine), b = nguoiNgoi(cls, of, mine); return !!(a && b); };
export const ngoiSan = (cls, of) => !!nguoiNgoi(cls, of, true);
// ngồi thiền dưới đất (olvital.js): cùng tờ người ngồi, hình gốc và Tiên Y
export function veNgoi(ctx, cls, of, x, y, sc, a = 1) { const N = nguoiNgoi(cls, of, true); if (!N) return false; if (N.R) return N.R.kiet(ctx, 0, x, y, sc, a, false, null); N.A.draw(ctx, 'sit', 0, 0, x, y, sc, { alpha: a, breath: performance.now() / 900 }); return true; }

// ---------- VẼ: trả -1 khi đã vẽ trọn người lẫn thú, 0 khi tờ hình chưa tải xong (người vẽ như đi bộ) ----------
const VEC = [[0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7], [1, 0], [0.7, 0.7]], STUB = { A: { draw() {} }, f: 0, bob: 0, ol: 1 };
const DON = [0, 0.1, 0.22, 0.4, 0.58, 0.8];   // mốc sáu khung ra đòn của thú: thu mình, lấy đà, vồ / quạt / mổ, theo đòn, hồi thế
const manh = (g, T, r, ox, oy, X, Y, s, fl) => { g.save(); g.translate(X, Y); if (fl) g.scale(-1, 1); g.drawImage(T.img, r[0], r[1], r[2], r[3], ox * s, oy * s, r[2] * s, r[3] * s); g.restore(); };
// một khung hoàn chỉnh: thú, người ngồi trên đệm, mảnh đầu thú đứng trước người. v = { fr: khung thú, ng: khung người 0–3, act: chiêu cho bộ khung mặc đồ, moving, tho }
function veBo(g, T, N, dir, X, Y, sc, alpha, v) {
  const fl = dir > 4, D = T.m.d[fl ? 8 - dir : dir], e = D.f[v.fr], res = T.m.res, s = res * sc, k = fl ? -1 : 1, sx = X + e[3] * s * k, sy = Y + e[4] * s + (v.tho || 0); g.imageSmoothingQuality = 'high'; if (alpha < 1) { g.save(); g.globalAlpha *= alpha; }
  const nguoi = () => { const r = e[5] * k * Math.PI / 180; if (r) { g.save(); g.translate(sx, sy); g.rotate(r); g.translate(-sx, -sy); } if (N.R) N.R.kiet(g, dir, sx, sy, sc * 1.15, 1, v.moving, v.act); else N.A.draw(g, 'sit', dir, N.mot ? 0 : v.ng, sx, sy, sc, v.ng || v.moving ? {} : { breath: v.t * 1.6 }); if (r) g.restore(); };
  const du = v.dn && T.m.duoi, dt = du && duoiTruoc(fl ? 8 - dir : dir, T); if (du && !dt) veDuoi(g, T, fl ? 8 - dir : dir, fl, X, Y, s, e, v.dn);
  if (e[6]) nguoi(); const im = T.img; if (im && im.width) { if (v.tho0) { g.save(); g.translate(X, Y); g.scale(1 - 0.006 * v.tho0, 1 + 0.014 * v.tho0); g.translate(-X, -Y); } manh(g, T, e[0], e[1], e[2], X, Y, s, fl); if (v.tho0) g.restore(); } if (!e[6]) nguoi(); if (e[7]) manh(g, T, e[7], e[8], e[9], X, Y, s, fl); if (dt) veDuoi(g, T, fl ? 8 - dir : dir, fl, X, Y, s, e, v.dn); if (alpha < 1) g.restore();
}
// TÀN ẢNH: khi chạy, cứ 62 phần nghìn giây chụp lại bóng người và thú (nhuộm màu của thú), để lại phía sau rồi tan trong nửa giây
const TA_N = 7, TA_T = 0.062, TA_L = 0.5;
function tanAnh(ctx, M, w, X, Y, sc, t, moving, alpha, ve) {
  const Q = w._ta || (w._ta = { L: [], n: 0, t: 0, x: X, y: Y }), S = (M.rg || 330) * sc / 0.85, far = Math.hypot(X - Q.x, Y - Q.y) > 13;
  if (Q.L.length && Math.hypot(X - Q.x, Y - Q.y) > 400) { for (const q of Q.L) q.t = -9; Q.x = X; Q.y = Y; }   // vừa dịch chuyển
  if (moving && far && (t - Q.t > TA_T || t < Q.t)) {
    Q.t = t; Q.x = X; Q.y = Y; let q = Q.L[Q.n % TA_N]; Q.n++; if (!q) { q = { c: document.createElement('canvas') }; Q.L.push(q); } const px = gfx.touch ? 200 : 280; if (q.c.width !== px) q.c.width = q.c.height = px; const g = q.c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, px, px); g.setTransform(px / S, 0, 0, px / S, px / 2, px * 0.7);
    ve(g); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = rgb(M.col.map(v => Math.round(v * 0.8 + 40)), 0.62); g.fillRect(0, 0, px, px); q.x = X; q.y = Y; q.t = t; }
  if (!Q.L.length) return; ctx.save(); for (const q of [...Q.L].sort((a, b) => a.t - b.t)) { const k = (t - q.t) / TA_L; if (k < 0.03 || k >= 1) continue; ctx.globalAlpha = (M.ta || 0.6) * (1 - k) ** 1.15 * alpha; const s = S * (1 - 0.05 * k); ctx.drawImage(q.c, q.x - s / 2, q.y - s * 0.7, s, s); } ctx.restore();
}
// act: { k: 0–1, loai: 'thu' đòn của thú · 'ban' người phóng đạn đánh thường · 'chieu' tung chiêu · 'buff' niệm chiêu hộ thể, anim }
export function drawMounted(ctx, M, cls, x, y, dir, sc, { moving = false, t = performance.now() / 1000, alpha = 1, act = null, mine = false, who = null, of = '' } = {}) {
  const T = thuTo(M.id, mine), N = nguoiNgoi(cls, of, mine); if (!T || !N) return 0; const kiem = M.id === 'ngukiem', wd = kiem ? 60 : M.wd || 96, hov = M.fly ? M.fly + Math.sin(t * (moving ? 5 : 2.6)) * (kiem ? 4 : 2) : 0, d5 = dir > 4 ? 8 - dir : dir, D = T.m.d[d5], V = VEC[dir];
  ctx.save(); ctx.fillStyle = `rgba(0,0,0,${M.fly ? 0.2 : 0.3})`; ctx.beginPath(); ctx.ellipse(x, y + 2, wd * sc * (M.fly ? 0.8 : dir % 4 ? 0.98 : 0.6), wd * sc * 0.2, 0, 0, 7); ctx.fill();
  if (M.fly && !gfx.low && !gfx.many) { ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y - hov, 4, x, y - hov, wd * sc * 1.3); g.addColorStop(0, rgb(M.col, moving ? 0.3 : 0.2)); g.addColorStop(1, rgb(M.col, 0)); ctx.fillStyle = g; ctx.fillRect(x - wd * 1.4 * sc, y - hov - wd * sc, wd * 2.8 * sc, wd * 1.6 * sc);
    if (moving) { const bx = -V[0], by = -V[1] * 0.6; for (let i = 0; i < 9; i++) { const u = (t * 1.7 + i / 9) % 1, a = (1 - u) * 0.75, px = x + bx * (20 + u * 120) * sc + Math.sin(i * 7 + t * 9) * 9, py = y - hov * 0.7 + by * (20 + u * 120) * sc + Math.cos(i * 5 + t * 7) * 6; ctx.fillStyle = rgb(M.col, a); ctx.beginPath(); ctx.arc(px, py, (1 - u) * 4.6 * sc + 0.6, 0, 7); ctx.fill(); } } }
  ctx.restore();
  // thú ra đòn: thu mình, lao tới theo hướng đòn rồi lùi về; người niệm chiêu: giữ thế thu chiêu thêm một chút cho kịp nhìn
  const thu = act && act.loai === 'thu', k = act ? Math.max(0, Math.min(0.999, act.k)) : 0, L = thu ? (k < 0.24 ? -5 * Math.sin(k / 0.24 * 1.571) : -5 + 27 * Math.sin(Math.min(1, (k - 0.24) / 0.2) * 1.571) - (k > 0.62 ? 22 * (k - 0.62) / 0.38 : 0)) * sc : 0;
  let ng = 0, S = null; if (act) { ng = act.loai === 'buff' ? 1 : k < (thu ? 0.24 : 0.32) ? 1 : k < (thu ? 0.62 : 0.74) ? 2 : 3; S = { anim: thu ? 'attack' : act.anim || 'cast', f: k * 7.99 }; if (who) who._ngT = t; } else if (!act && who && t - (who._ngT ?? -9) < 0.16 && t >= who._ngT) { ng = 3; S = { anim: 'cast', f: 7.6 }; }
  let fr; if (thu) { let i = DON.length - 1; while (i && DON[i] > k) i--; fr = D.a[Math.min(D.a.length - 1, i)]; } else if (moving || M.fly) { const n = D.m.length, hz = M.hz ? M.hz[moving ? 0 : 1] : kiem ? 1.5 : moving ? (M.fly ? 1.35 : 1.75) : 0.85; fr = D.m[Math.floor((t * hz + (who && who.fr0 || 0)) % 1 * n)]; } else fr = D.i[0];
  const X = x + V[0] * L, Y = y - hov + V[1] * L * 0.6, v = { fr, ng, act: S, moving: moving && !act, t, tho0: !act && !moving && !M.fly ? Math.sin(t * 2) : 0, dn: T.m.duoi ? Object.assign(nhipDuoi(who, t, moving && !act, thu), { it: mine || !gfx.war ? 9 : 5 }) : null }, vui = mine || !(gfx.low || gfx.many);
  if (vui) { dauChan(ctx, M.id, who, x, y, sc, t, moving && !act, alpha); loLung(ctx, M.id, X, Y, sc, t, 0, alpha); }
  if (who && vui) tanAnh(ctx, M, who, X, Y, sc, t, moving && !act, alpha, g => veBo(g, T, N, dir, 0, 0, sc, 1, v));
  veBo(ctx, T, N, dir, X, Y, sc, alpha, v); if (vui) loLung(ctx, M.id, X, Y, sc, t, 1, alpha); UP.v = Math.max(0, T.m.seat + N.top - 118) * sc + hov; return -1;
}
// đánh thường của thú: vuốt sư tử, cánh hạc, móng lửa phượng hoàng, vuốt mực và sóng mực của rồng, kiếm khí (hai kiểu luân phiên). Trả true khi đã diễn
export function thuDon(id, x, y, a, i = 0, w = 236, nh = '') { if (!TB[id]) return false; showFx({ art: 'olu_tk_' + id, x, y, w, nh, dur: 0.44, n: 8, f0: i & 1 ? 8 : 0, rot: a, fy: Math.cos(a) < 0 }); return true; }
KIN.__olThuDanh = (p, c) => { const M = p._thu; if (!M || !p.olXa || p.olXa === 1 || !thuReady(p._thuCls, M.id, true, p._of)) return false; const h = (p._lift || 0) + 34 + (M.fly || 0) * 0.5; return thuDon(M.id, p.x + Math.cos(c.ang) * 96, p.y - h + Math.sin(c.ang) * 62, Math.atan2(Math.sin(c.ang) * 0.8, Math.cos(c.ang)), c.i, 236, nhMa(p._of, p._thuCls)); };
{ KIN.__mountDraw = (ctx, p) => {
  p._rider = null; p._sit = 0; if (!p.mount || !p.mount.ol) return 0; if (!p.isPlayer || p.hidden || !p._thu || !thuReady(p._thuCls, p._thu.id, true, p._of)) { p._thuUp = 0; return 0; }
  const hp = p.heroPose, c = p.combo, act = hp ? { k: hp.t / hp.dur, loai: hp.buff ? 'buff' : hp.anim === 'attack' ? 'ban' : 'chieu', anim: hp.anim } : c && c.step ? { k: c.t / 0.55, loai: 'thu' } : null;
  if (KIN.__olVk) KIN.__olVk(ctx, p, false);   // hào quang, vũ khí lơ lửng nằm sau người và thú
  drawMounted(ctx, p._thu, p._thuCls, p.x, p.y, p.dir, p.scale || 0.85, { moving: !!p._mRun, alpha: p.invuln > 0 ? 0.6 : 1, act, mine: true, who: p, of: p._of }); p._thuUp = UP.v; p._rider = STUB; return 0; }; }

// ---------- BẢNG TỌA KỴ ----------
function haiDong(ctx, s, cx, y, w) { ctx.font = '13px sans-serif'; const L = ['']; for (const k of tach(s)) { const q = L[L.length - 1], n = q ? q + ' ' + k : k; if (ctx.measureText(n).width > w && q && L.length < 2) L.push(k); else L[L.length - 1] = n; } L.forEach((q, i) => txt(ctx, q, cx, y + i * 17, 13, DIM, { align: 'center', max: w })); }
export function drawThuPanel(ctx, game) {
  const o = game.state.ol, w = 1180, h = 640, x = W / 2 - w / 2, y = H / 2 - h / 2, t = performance.now() / 1000, B = o.bang; migrate(o); ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.98 });
  txt(ctx, 'Tọa Kỵ', x + 28, y + 42, 26, GOLD, { bold: true }); button(ctx, 'Linh thú', x + 140, y + 16, 108, 36, () => { ui.panel = 'olpet'; }, { size: 15 }); button(ctx, 'Bang hội', x + 254, y + 16, 108, 36, () => { ui.panel = 'olclan'; }, { size: 15 });
  const MT = 4, soT = Math.ceil(THU.length / MT); if (ui.thuPg == null) ui.thuPg = Math.max(0, Math.floor(THU.findIndex(M => M.id === o.mount && has(o, M.id)) / MT)); const pg = Math.min(soT - 1, ui.thuPg);
  button(ctx, '‹', x + 376, y + 16, 44, 36, () => { ui.thuPg = (pg + soT - 1) % soT; }, { size: 20 }); txt(ctx, `Trang ${pg + 1}/${soT}`, x + 466, y + 40, 15, INK, { align: 'center', bold: true }); button(ctx, '›', x + 512, y + 16, 44, 36, () => { ui.thuPg = (pg + 1) % soT; }, { size: 20 });
  txt(ctx, `Bạc ${vn(o.gold)} · tiên thạch ${vn(o.tt || 0)}${B ? ` · quỹ bang ${vn(B.fund || 0)} bạc, ${vn(B.tt || 0)} tiên thạch` : ''}`, x + w - 76, y + 41, 15.5, '#ffd76a', { align: 'right', bold: true, max: 530 }); button(ctx, '✕', x + w - 58, y + 14, 40, 36, () => { ui.panel = null; }, { size: 16 });
  const cw = 284, L4 = THU.slice(pg * MT, pg * MT + MT), x4 = x + (w - L4.length * 290 + 6) / 2; L4.forEach((M, i) => { const cx = x4 + i * 290, cy = y + 66, own = has(o, M.id), cur = o.mount === M.id && own; ctx.fillStyle = cur ? 'rgba(255,214,130,0.16)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(cx, cy, cw, 524, 12); ctx.fill(); if (cur) { ctx.strokeStyle = '#ffe28a'; ctx.lineWidth = 2; ctx.stroke(); }
    const g = ctx.createRadialGradient(cx + cw / 2, cy + 170, 10, cx + cw / 2, cy + 170, 150); g.addColorStop(0, rgb(M.col, 0.32)); g.addColorStop(1, rgb(M.col, 0)); ctx.fillStyle = g; ctx.fillRect(cx, cy, cw, 300); ctx.save(); ctx.beginPath(); ctx.rect(cx + 2, cy + 2, cw - 4, 296); ctx.clip(); const d = [1, 2, 1, 0, 7, 6, 7, 0][Math.floor(t * 0.45 + i) % 8], u = (t * 0.45 + i) % 1, near = !(OL_CLASSES[o.cls] || {}).ranged, r = drawMounted(ctx, M, o.cls, cx + cw / 2 + VEC[d][0] * (M.dx || 0), cy + (M.fly && M.xem ? 236 : 266), d, M.xem || 0.86, { moving: true, t, mine: true, of: (game.player || {})._of, act: u > 0.7 ? { k: (u - 0.7) / 0.3, loai: Math.floor(t * 0.45 + i) % 3 === 2 ? 'chieu' : near ? 'thu' : 'ban' } : null }); if (!r) txt(ctx, 'Đang tải…', cx + cw / 2, cy + 170, 15, DIM, { align: 'center' }); ctx.restore();
    txt(ctx, M.name, cx + cw / 2, cy + 322, 18, rgb(M.col), { align: 'center', bold: true, max: cw - 14 }); txt(ctx, `Tốc chạy ×${String(M.spd).replace('.', ',')}`, cx + cw / 2, cy + 346, 16, '#9fe68a', { align: 'center', bold: true }); haiDong(ctx, M.d, cx + cw / 2, cy + 366, cw - 18);
    if (own) { const q = dongOf(o, M.id), s = sao(q), phi = DG_PHI[M.id] || 500000; ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.beginPath(); ctx.roundRect(cx + 6, cy + 398, cw - 12, 32, 8); ctx.fill(); cell(ctx, 'olu_phai', 4, 4, 7, cx + 22, cy + 414, 26); txt(ctx, `${dongTx(q)} ${'★'.repeat(s + 1)}`, cx + 38, cy + 419, 13, DG_COL[s], { bold: true, max: cw - 48 }); button(ctx, `Đổi dòng · ${vn(phi)} bạc`, cx + 14, cy + 484, cw - 28, 32, () => doiDong(game, M.id), { size: 13 }); }
    if (own) { button(ctx, o.lv < MOUNT_LV ? `Cưỡi được từ cấp ${MOUNT_LV}` : cur ? (o.mountOn ? 'Xuống' : 'Cưỡi') : 'Chọn và cưỡi', cx + 14, cy + 436, cw - 28, 46, () => { if (o.lv < MOUNT_LV) return toast(`Cấp ${MOUNT_LV} mới cưỡi được tọa kỵ.`, false); if (cur) o.mountOn = !o.mountOn; else { o.mount = M.id; o.mountOn = true; } if (KIN.__olRefresh) KIN.__olRefresh(); save(game.state); }, { size: 17, primary: true }); return; }
    if (M.id === 'ngukiem') { txt(ctx, `Cần cấp ${M.lv}`, cx + cw / 2, cy + 420, 14.5, o.lv >= M.lv ? INK : '#ff9a7a', { align: 'center' }); button(ctx, `Mua · ${vn(M.gold)} bạc`, cx + 14, cy + 436, cw - 28, 46, () => { if (o.lv < M.lv) return toast(`Cần cấp ${M.lv}.`, false); if (o.gold < M.gold) return toast('Không đủ bạc.', false); o.gold -= M.gold; o.mounts.ngukiem = 1; o.mount = 'ngukiem'; o.mountOn = true; bus.emit('sfx', 'nhat_hiem'); toast('Phi kiếm nhận chủ!', true); if (KIN.__olRefresh) KIN.__olRefresh(); save(game.state); }, { size: 16, primary: o.lv >= M.lv && o.gold >= M.gold }); return; }
    const lk = !B || B.lv < M.blv; txt(ctx, !B ? 'Thú cưỡi của bang hội' : lk ? `Cần bang cấp ${M.blv}` : 'Mở cho cả bang bằng một trong hai:', cx + cw / 2, cy + 412, 13, lk ? '#ff9a7a' : INK, { align: 'center', max: cw - 12 });
    const open = () => { B.mo = B.mo || {}; B.mo[M.id] = 1; o.mount = M.id; o.mountOn = true; bus.emit('sfx', 'nhat_hiem'); note(`Bang ${B.n} đã có ${M.name}! Mọi người trong bang đều cưỡi được.`, M.col); if (KIN.__olRefresh) KIN.__olRefresh(); save(game.state); };
    if (lk) { button(ctx, B ? 'Xem bang hội' : 'Vào bang hội', cx + 14, cy + 436, cw - 28, 46, () => { ui.panel = 'olclan'; }, { size: 16 }); return; }
    const kho = !!B.lead && (B.tt || 0) >= M.tt; veThuIc(ctx, M, cx + 8, cy + 8, 40); button(ctx, `${vn(M.tt)} tiên thạch${kho ? ' trong kho bang' : ''}`, cx + 14, cy + 424, cw - 28, 38, () => { if (kho) B.tt -= M.tt; else { if ((o.tt || 0) < M.tt) return toast('Không đủ tiên thạch.', false); o.tt -= M.tt; } open(); }, { size: 15, primary: kho || (o.tt || 0) >= M.tt }); button(ctx, `${vn(M.fund)} bạc quỹ bang`, cx + 14, cy + 470, cw - 28, 38, () => { if (!B.lead) return toast('Chỉ bang chủ được dùng quỹ bang. Có thể mở bằng tiên thạch.', false); if ((B.fund || 0) < M.fund) return toast(`Quỹ bang chưa đủ (${vn(B.fund || 0)}). Quyên góp trong mục Bang hội.`, false); B.fund -= M.fund; open(); }, { size: 15, primary: !!B.lead && (B.fund || 0) >= M.fund }); });
  txt(ctx, 'Vào trận, vào hoạt động hay gục ngã rồi hồi sinh vẫn ngồi trên lưng thú, chỉ xuống khi tự bấm Xuống. Dòng phụ của con đang chọn luôn có tác dụng.', x + w / 2, y + 608, 15, '#ffe9b0', { align: 'center', max: w - 40 }); txt(ctx, 'Quỹ bang do cả bang góp. Rời bang thì không cưỡi được thú của bang. Bấm phím ` hoặc mục Cưỡi thú để lên xuống.', x + w / 2, y + 630, 13.5, DIM, { align: 'center', max: w - 40 });
}
