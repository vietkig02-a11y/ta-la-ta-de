// ============================================================
// CHỈ SỐ CHUYÊN SÂU (bản Online): mọi con số đang có tác dụng lên nhân vật, kể cả những dòng không hiện ở bảng Hành trang
//  · Bốn cột: tiềm năng và lực chiến · tấn công · phòng thủ · hồi phục, vận may
//  · Chạm một dòng: dòng đó nghĩa là gì, trần bao nhiêu, và từng nguồn góp bao nhiêu (tính bằng cách bỏ thử nguồn đó ra rồi so lại)
//  Số lấy từ đúng những hàm mà trận đấu dùng (olluat.calc, olphu, olnc, olpetd), không tính lại công thức riêng
// ============================================================
import { W, H } from './core.js?v=302278';
import { ui, button, FONT } from './ui.js?v=302278';
import { panel, txt, GOLD, INK, DIM } from './olui.js?v=302278';
import { OL_CLASSES, OL_ATTR, olBranch } from './oldata.js?v=302278';
import { olStats } from './online.js?v=302278';
import { powerOf, armOf, CAP, TRAN, TRAN_HOI, TRAN_SPD, CRIT_K, REFLECT, roleOf } from './olluat.js?v=302278';
import { phuVal, phuOf, phuHeal } from './olphu.js?v=302278';
import { ncCrit, ncPot } from './olnc.js?v=302278';
import { petExp, petGold, petPot, petLuck } from './olpetd.js?v=302278';
import { tach } from './olngu.js?v=302278';

const fmt = n => Math.round(n).toLocaleString('vi-VN'), p1 = v => (Math.round(v * 1000) / 10).toLocaleString('vi-VN') + '%', now = () => performance.now();
const cong = v => (v >= 0 ? '+' : '') + p1(v), n1 = v => (Math.round(v * 10) / 10).toLocaleString('vi-VN');
// bốn điểm tiềm năng cuối cùng: gốc của phái + đã cộng + linh thú + trang bị
function tiemNang(st) {
  const o = st.ol, C = OL_CLASSES[o.cls], g = { ...(o.gb || {}) }, b = globalThis.__olBonus ? globalThis.__olBonus(st) : {}, t = globalThis.__olPetAttr ? globalThis.__olPetAttr(o) : null, R = {};
  for (const A of OL_ATTR) { const k = A.id, a = o.attr[k] || 0, z = C.base[k] || 0, e = (g[k] || 0) + (b[k] || 0), m = t ? t[k] || 0 : 0; R[k] = { n: A.name, a, z, e, m, s: Math.round((a + z + e + m) * (k === C.main ? 1 + (g.attrP || 0) : 1)), main: k === C.main }; } return R;
}
// mọi dòng: [khóa, tên, cột, giá trị số, chữ hiện, trần, giải thích]
export function dongSau(st, p) {
  const o = st.ol, S = olStats(st, p), g = o.gb || {}, P = phuOf(st) || {}, chinh = olBranch(o) === 'm' ? 'Ma đạo' : 'Chính đạo', cm = CRIT_K * (1 + phuVal(st, 'st') + ncCrit()), xg = 1 + phuVal(st, 'xg'), dmg = 1 + (S.dmg || 0), arm = armOf(S.def, o.lv), crit = Math.min(CAP.crit, S.crit) / 100, ne = Math.min(CAP.dodge, S.dodge) / 100, nh = (g.nhd || 0) + phuVal(st, 'nh'), pd = REFLECT * (1 + phuVal(st, 'nl')), hoi = phuHeal(st), luck = globalThis.__olPhuLuck ? globalThis.__olPhuLuck(st) : 1;
  return { S, L: [
    ['atk', 'Công lực', 1, S.atk, fmt(S.atk), '', 'Sức đánh gốc. Mọi đòn, mọi chiêu đều nhân từ con số này.'],
    ['dmg', `Tăng sát thương ${chinh}`, 1, S.dmg, cong(S.dmg), '', `Cộng vào mọi sát thương gây ra. Chỉ tính các dòng đúng đường ${chinh} đang tu.`],
    ['crit', 'Tỉ lệ chí mạng', 1, S.crit, n1(S.crit) + '%', CAP.crit + '%', 'Cơ hội mỗi đòn hoặc chiêu thành chí mạng.'],
    ['cm', 'Sát thương chí mạng', 1, cm, p1(cm), '', 'Đòn chí mạng gây gấp chừng này sát thương thường. Gốc 200%, thêm từ Sát Thần Phù và nội công.'],
    ['pen', 'Tỉ lệ xuyên giáp', 1, S.pen, n1(S.pen) + '%', CAP.pen + '%', 'Cơ hội đòn đánh bỏ qua toàn bộ giáp của địch.'],
    ['xg', 'Sát thương khi xuyên giáp', 1, xg, p1(xg), '', 'Đòn đã xuyên giáp còn mạnh thêm nhờ Liệt Giáp Phù.'],
    ['chuan', 'Sát thương chuẩn mỗi đòn', 1, (P.pn && P.pn.v) || 0, '+' + fmt((P.pn && P.pn.v) || 0), '', 'Từ Phàm Nhân Phù. Đòn nào cũng kèm, không giáp hay né nào chặn được.'],
    ['nh', 'Phản ứng ngũ hành', 1, nh, cong(nh), '', 'Tăng sát thương khi các công pháp ngũ hành phản ứng với nhau.'],
    ['skUp', 'Kĩ năng tấn công', 1, S.skUp || 0, `+${S.skUp || 0} cấp`, '+10', 'Cộng cấp cho mọi chiêu tấn công, vượt được mốc cấp 10.'],
    ['cdr', 'Chiêu hồi nhanh hơn', 1, S.cdr, p1(S.cdr), p1(TRAN), 'Rút ngắn thời gian chờ của mọi chiêu.'],
    ['tb', 'Trung bình một đòn', 1, S.atk * dmg * (1 + crit * (cm - 1)), fmt(S.atk * dmg * (1 + crit * (cm - 1))), '', 'Một đòn hệ số 1, đã tính tăng sát thương và chí mạng, chưa trừ giáp của địch.'],
    ['hp', 'Khí huyết', 2, S.hp, fmt(S.hp), '', 'Máu tối đa.'],
    ['def', 'Phòng thủ', 2, S.def, fmt(S.def), '', 'Càng cao càng chặn được nhiều sát thương.'],
    ['arm', 'Giáp chặn được', 2, arm, p1(arm), p1(TRAN), `Phần sát thương giáp chặn được trước đòn của kẻ cùng cấp ${o.lv}. Đòn xuyên giáp thì không chặn được.`],
    ['red', 'Giảm sát thương nhận', 2, S.red, p1(S.red), p1(TRAN), 'Trừ tiếp sau khi đã qua giáp, kể cả đòn xuyên giáp.'],
    ['rsP', 'Kháng Chính Đạo', 2, S.rsP, p1(S.rsP), p1(TRAN), 'Giảm sát thương nhận từ người theo Chính Đạo.'],
    ['rsM', 'Kháng Ma Đạo', 2, S.rsM, p1(S.rsM), p1(TRAN), 'Giảm sát thương nhận từ người theo Ma Đạo và quái.'],
    ['dodge', 'Tỉ lệ né đòn', 2, S.dodge, n1(S.dodge) + '%', CAP.dodge + '%', 'Né là tránh trọn cả đòn, chiêu nhiều nhát cũng tránh hết.'],
    ['counter', 'Tỉ lệ phản đòn', 2, S.counter, n1(S.counter) + '%', CAP.counter + '%', 'Cơ hội dội sát thương lại kẻ vừa đánh mình.'],
    ['pd', 'Sát thương phản lại', 2, pd, p1(pd), '', 'Phần sát thương của đòn bị dội lại. Gốc 50%, thêm từ Nghịch Lân Phù.'],
    ['skDf', 'Kĩ năng phòng thủ', 2, S.skDf || 0, `+${S.skDf || 0} cấp`, '+10', 'Cộng cấp cho chiêu hộ thể và tâm pháp.'],
    ['quy', 'Sức chịu đòn', 2, S.hp / Math.max(0.02, (1 - arm) * (1 - S.red) * (1 - ne)), fmt(S.hp / Math.max(0.02, (1 - arm) * (1 - S.red) * (1 - ne))), '', 'Máu quy đổi sau giáp, giảm sát thương và né đòn: tổng sát thương kẻ cùng cấp phải gây ra mới hạ được.'],
    ['mp', 'Chân khí', 3, S.mp, fmt(S.mp), '', 'Dùng để tung chiêu.'],
    ['hpReg', 'Hồi khí huyết mỗi 5 giây', 3, S.hpReg * hoi, '+' + fmt(S.hpReg * hoi), '', 'Lượng máu tự hồi theo nhịp 5 giây, đã nhân hiệu quả hồi phục.'],
    ['lost', 'Hồi máu đã mất mỗi 5 giây', 3, S.lost, p1(S.lost), p1(TRAN_HOI), 'Mỗi 5 giây hồi thêm chừng này của phần máu đang thiếu.'],
    ['mpReg', 'Hồi chân khí mỗi 5 giây', 3, S.mpReg * hoi, '+' + fmt(S.mpReg * hoi), '', 'Lượng chân khí tự hồi theo nhịp 5 giây.'],
    ['lostM', 'Hồi khí đã mất mỗi 5 giây', 3, S.lostM, p1(S.lostM), p1(TRAN_HOI), 'Mỗi 5 giây hồi thêm chừng này của phần chân khí đang thiếu.'],
    ['hoi', 'Hiệu quả hồi phục', 3, hoi, p1(hoi), '115%', P.hx ? `Nhân vào mọi lượng hồi của bản thân. Hồi Xuân Phù: ${p1(P.hx.ch)} mỗi lần tự hồi hoặc uống đan sẽ kích hoạt, 6 giây tăng ${p1(P.hx.k)}.` : 'Nhân vào mọi lượng hồi của bản thân. Yểm Hồi Xuân Phù thì có lúc tăng tới 15%.'],
    ['duoc', 'Dược lực đan dược', 3, petPot(o) * (1 + ncPot()) * hoi, p1(petPot(o) * (1 + ncPot()) * hoi), '', 'Bình máu, bình khí hồi được chừng này so với ghi trên bình.'],
    ['spd', 'Tốc chạy', 3, S.spd, fmt(S.spd), '', `Tăng từ trang bị tối đa ${p1(TRAN_SPD)}, cưỡi thú thì nhân thêm tốc của thú.`],
    ['exp', 'Kinh nghiệm nhận được', 3, petExp(o) * (o.dblMs > 0 ? 2 : 1), p1(petExp(o) * (o.dblMs > 0 ? 2 : 1)), '', 'Linh thú, tọa kỵ, đan lực, thẻ nhân đôi. Chưa tính khu 2, tổ đội, đạo lữ.'],
    ['gold', 'Bạc nhận được', 3, petGold(o), p1(petGold(o)), '', 'Bạc từ quái. Thêm từ linh thú, tọa kỵ, thế lực.'],
    ['luck', 'Tỉ lệ rơi đồ', 3, luck, p1(luck), '', 'Nhân vào tỉ lệ rơi đồ và vật phẩm. Thêm từ Phúc Vận Phù, linh thú, tọa kỵ, quẻ bói.'],
  ] };
}
// từng nguồn góp bao nhiêu cho một dòng: bỏ thử nguồn đó rồi tính lại
const NGUON = [['Tiềm năng đã cộng', o => ({ ...o, attr: { str: 0, agi: 0, vit: 0, int: 0 } })], ['Trang bị, ngọc, pháp bảo', o => ({ ...o, gb: {} })], ['Linh thú', o => ({ ...o, pets: o.pets ? { ...o.pets, active: null } : o.pets })], ['Danh hiệu', o => ({ ...o, title: null })], ['Tâm pháp', o => ({ ...o, pas: [0, 0, 0, 0] })], ['Bang hội', o => ({ ...o, bang: null })], ['Áo nghề', o => ({ ...o, buon: null })]];
let NC = { k: '', t: 0, L: [] };
// những dòng không đi qua công thức chung: kể thẳng nguồn
const RIENG = {
  cm: st => [['Gốc', CRIT_K], ['Sát Thần Phù', CRIT_K * phuVal(st, 'st')], ['Nội công', CRIT_K * ncCrit()]], xg: st => [['Gốc', 1], ['Liệt Giáp Phù', phuVal(st, 'xg')]], pd: st => [['Gốc', REFLECT], ['Nghịch Lân Phù', REFLECT * phuVal(st, 'nl')]],
  hoi: st => [['Gốc', 1], ['Hồi Xuân Phù đang bật', phuHeal(st) - 1]], nh: st => [['Trang sức Ngũ Hành', (st.ol.gb || {}).nhd || 0], ['Ngũ Hành Phù', phuVal(st, 'nh')]], chuan: st => [['Phàm Nhân Phù', ((phuOf(st) || {}).pn || {}).v || 0]],
  duoc: st => [['Gốc', 1], ['Linh thú, thế lực, nghề ẩn', petPot(st.ol) - 1], ['Nội công', ncPot()], ['Hồi Xuân Phù đang bật', phuHeal(st) - 1]], luck: st => { const a = globalThis.__olPhuLuck ? globalThis.__olPhuLuck(st) : 1, p = phuVal(st, 'pv'), t = petLuck(st.ol); return [['Gốc', 1], ['Phúc Vận Phù', p], ['Linh thú, tọa kỵ, thế lực', t], ['Sát nghiệp, quẻ bói', a - 1 - p - t]]; },
  exp: st => [['Gốc', 1], ['Linh thú, tọa kỵ, đan lực', petExp(st.ol) - 1], ['Thẻ nhân đôi', st.ol.dblMs > 0 ? petExp(st.ol) : 0]], gold: st => [['Gốc', 1], ['Linh thú, tọa kỵ, thế lực', petGold(st.ol) - 1]],
};
function nguon(st, p, k) {
  if (NC.k === k && now() - NC.t < 1500) return NC.L; if (RIENG[k]) { NC = { k, t: now(), L: RIENG[k](st).filter(q => Math.abs(q[1]) > 1e-6) }; return NC.L; } const lay = (s, q) => { try { const d = dongSau(s, q).L.find(z => z[0] === k); return d ? d[3] : 0; } catch (e) { return null; } }, full = lay(st, p), L = [];
  for (const [n, f] of NGUON) { const v = lay({ ...st, ol: f(st.ol) }, p); if (v != null && Math.abs(full - v) > 1e-6) L.push([n, full - v]); } if (p) { const v = lay(st, null); if (v != null && Math.abs(full - v) > 1e-6) L.push(['Hộ thể đang bật', full - v]); }
  NC = { k, t: now(), L: L.sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])) }; return NC.L;
}
const PT = { dmg: 1, cm: 1, xg: 1, nh: 1, cdr: 1, arm: 1, red: 1, rsP: 1, rsM: 1, pd: 1, lost: 1, lostM: 1, hoi: 1, duoc: 1, exp: 1, gold: 1, luck: 1 }, PC = { crit: 1, pen: 1, dodge: 1, counter: 1 }, chu = (k, v) => (v >= 0 ? '+' : '−') + (PT[k] ? p1(Math.abs(v)) : PC[k] ? n1(Math.abs(v)) + '%' : fmt(Math.abs(v)));
function wrap(ctx, s, x, y, w, sz, lh, col, n = 4) { ctx.font = `${sz}px ${FONT}`; let l = '', i = 0; const put = q => { if (i < n) txt(ctx, q, x, y + i * lh, sz, col, { max: w }); i++; }; for (const k of tach(s)) { const q = l ? l + ' ' + k : k; if (ctx.measureText(q).width > w * 0.98 && l) { put(l); l = k; } else l = q; } if (l) put(l); return Math.min(n, i) * lh; }
export function drawSauPanel(ctx, game) {
  const st = game.state, o = st.ol, p = game.player, w = 1240, h = 692, x = W / 2 - w / 2, y = H / 2 - h / 2; ctx.fillStyle = 'rgba(0,0,0,0.64)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.985 }); const { S, L } = dongSau(st, p), R = roleOf(o.cls), T = tiemNang(st), sel = ui.sauSel || 'cm', C = OL_CLASSES[o.cls];
  txt(ctx, 'Chỉ số chuyên sâu', x + 24, y + 40, 24, GOLD, { bold: true }); txt(ctx, 'Chạm một dòng để xem ý nghĩa và từng nguồn góp bao nhiêu.', x + 250, y + 39, 14.5, DIM, { max: 480 }); button(ctx, 'Hành trang', x + w - 330, y + 15, 118, 36, () => { ui.panel = 'olbag'; ui.bagTab = 'bag'; }, { size: 14.5 }); button(ctx, 'Tiềm năng', x + w - 204, y + 15, 118, 36, () => { ui.panel = 'olbag'; ui.bagTab = 'attr'; }, { size: 14.5 }); button(ctx, '✕', x + w - 62, y + 15, 42, 36, () => { ui.panel = null; }, { size: 16 });
  const cw = 294, gx = 8, cx = i => x + 18 + i * (cw + gx), top = y + 62, box = (X, Y, W1, H1, a = 0.045) => { ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.beginPath(); ctx.roundRect(X, Y, W1, H1, 10); ctx.fill(); };
  // cột 1: nhân vật, bốn tiềm năng, dòng đang xem
  box(cx(0), top, cw, 88); txt(ctx, `${C.name} · ${R.name}`, cx(0) + 14, top + 27, 17, '#ffe9b0', { bold: true, max: cw - 28 }); txt(ctx, `Cấp ${o.lv} · ${olBranch(o) === 'm' ? 'Ma đạo' : 'Chính đạo'}`, cx(0) + 14, top + 49, 14, INK); txt(ctx, 'Lực chiến', cx(0) + 14, top + 74, 14, DIM); txt(ctx, fmt(powerOf(S)), cx(0) + cw - 14, top + 75, 20, '#ffd76a', { align: 'right', bold: true });
  Object.values(T).forEach((q, i) => { const Y = top + 96 + i * 50; box(cx(0), Y, cw, 46, q.main ? 0.09 : 0.045); txt(ctx, q.n, cx(0) + 14, Y + 20, 15, q.main ? '#ffe28a' : INK, { bold: true }); txt(ctx, fmt(q.s), cx(0) + cw - 14, Y + 28, 20, q.main ? '#ffe28a' : '#fff', { align: 'right', bold: true }); txt(ctx, `gốc ${q.z} · cộng ${q.a} · đồ ${Math.round(q.e)} · thú ${q.m}`, cx(0) + 14, Y + 38, 12.5, DIM, { max: cw - 90 }); });
  { const Y = top + 302, H1 = h - 62 - 302 - 14, d = L.find(z => z[0] === sel) || L[0], N = nguon(st, p, d[0]); box(cx(0), Y, cw, H1, 0.07); txt(ctx, d[1], cx(0) + 14, Y + 26, 16, '#ffe28a', { bold: true, max: cw - 28 }); txt(ctx, d[4], cx(0) + 14, Y + 52, 20, '#fff', { bold: true }); if (d[5]) txt(ctx, `trần ${d[5]}`, cx(0) + cw - 14, Y + 51, 14, '#ffb890', { align: 'right' }); let yy = Y + 74 + wrap(ctx, d[6], cx(0) + 14, Y + 74, cw - 28, 13.5, 18, INK, 5) + 4;
    if (N.length) { txt(ctx, 'Từng nguồn góp:', cx(0) + 14, yy + 6, 13, DIM); yy += 26; N.slice(0, Math.floor((Y + H1 - yy) / 20) + 1).forEach(([n, v]) => { txt(ctx, n, cx(0) + 14, yy, 13.5, INK, { max: cw - 120 }); txt(ctx, chu(d[0], v), cx(0) + cw - 14, yy, 13.5, v >= 0 ? '#9fe68a' : '#ff9a7a', { align: 'right', bold: true }); yy += 20; }); } }
  // ba cột chỉ số
  [['Tấn công', '#ff9a7a'], ['Phòng thủ', '#9fc8ff'], ['Hồi phục · vận may', '#9df0b4']].forEach(([nm, col], i) => { const X = cx(i + 1), Q = L.filter(z => z[2] === i + 1), HH = h - 62 - 14, rh = (HH - 40) / 11; box(X, top, cw, HH); txt(ctx, nm, X + 14, top + 26, 17, col, { bold: true });
    Q.forEach((d, j) => { const Y = top + 36 + j * rh, on = d[0] === sel, day = d[5] && d[4] === d[5]; ctx.fillStyle = on ? 'rgba(255,214,130,0.2)' : j % 2 ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.065)'; ctx.beginPath(); ctx.roundRect(X + 6, Y, cw - 12, rh - 4, 7); ctx.fill(); if (on) { ctx.strokeStyle = '#ffe28a'; ctx.lineWidth = 1.6; ctx.stroke(); }
      txt(ctx, d[1], X + 16, Y + (d[5] ? rh / 2 - 3 : rh / 2 + 3), 14.5, INK, { max: cw - 122 }); if (d[5]) txt(ctx, day ? 'đã chạm trần' : `trần ${d[5]}`, X + 16, Y + rh / 2 + 14, 11.5, day ? '#ffb890' : '#8f846c'); txt(ctx, d[4], X + cw - 16, Y + rh / 2 + 4, 17, on ? '#fff1c8' : '#fff', { align: 'right', bold: true, max: 104 }); ui.buttons.push({ x: X + 6, y: Y, w: cw - 12, h: rh - 4, onClick: () => { ui.sauSel = d[0]; } }); }); });
}
