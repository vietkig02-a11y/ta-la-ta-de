// ============================================================
// KHÍ THỂ THIÊN ĐỊA · NGŨ HÀNH CÔNG PHÁP (bản Online, từ cấp 60)
//  · Năm công pháp Kim · Mộc · Thủy · Hỏa · Thổ, mỗi quyển 10 cấp, tham ngộ bằng nguyên liệu của các hoạt động lớn nhất
//  · Lắp năm công pháp vào năm ô chiêu 2 · 4 · 5 · 7 · 8: chiêu đánh trúng để lại KHÍ của hành đó trên mục tiêu trong 9 giây. Chiêu 1 và đánh thường không mang hành, không làm tan khí
//  · Chiêu sau mang hành khác đánh vào khí đang bám thì hai chiêu PHẢN ỨNG với nhau:
//      tương sinh (Mộc → Hỏa → Thổ → Kim → Thủy → Mộc): nổ mạnh, mỗi mắt xích nối tiếp mạnh thêm 12%, đủ bốn mắt xích thì Ngũ Hành Viên Mãn nổ lan
//      tương khắc: nổ yếu, khí tan, chuỗi đứt · ngược chiều sinh: chỉ thay khí, chuỗi đứt · cùng hành: giữ khí thêm 9 giây
//  · THẾ TRẬN: xét vòng ô 2 → 4 → 5 → 7 → 8 → 2, mỗi cặp liền nhau tương sinh là một mắt xích; 0 mắt xích phản ứng còn 50%, đủ 5 mắt xích thành 125%
//    → phải lắp đúng thứ tự và tung đúng thứ tự mới mạnh nhất. Đánh người chỉ còn một nửa.
//  · Cấp 100: NGŨ HÀNH QUY NGUYÊN, đánh 7 mục tiêu, năm nhát theo trận đồ tự xếp; xếp đúng vòng tương sinh mới có nhát quy nguyên. Đặt vào ô 5 trở đi.
//  o.nh = { cp: { hành: cấp }, g: { ô: hành }, td: [5 hành], ult: cấp chiêu, au: tự chiêu theo vòng sinh }
//  Ảnh: olu_nh (biểu tượng) · pfx_x16_nh_<hành>, nh_khac, nh_quy (hiệu ứng) · olu_nhtran (trận đồ) · olu_nhbg (nền) — Gemini vẽ
// ============================================================
import { W, H, bus, gfx } from './core.js?v=634233';
import { addText, addFx, pfx } from './combat.js?v=634233';
import { ui, button, toast, FONT } from './ui.js?v=634233';
import { save } from './quest.js?v=634233';
import { panel, txt, GOLD, INK, DIM } from './olui.js?v=634233';
import { art, cell, cover } from './olart.js?v=634233';
import { OL_CLASSES, olSkills } from './oldata.js?v=634233';
import { olSkillOf, thuanDmg, NODMG } from './online.js?v=634233';
import { giveNg, ngmOf, useNg, setSlot, slotIx, ngmIcon } from './olng.js?v=634233';
import { NG_MATS } from './olngd.js?v=634233';
import { extIcon } from './olngui.js?v=634233';
import { skIcon } from './olcity.js?v=634233';
import { skStrike, skImg } from './olskfx.js?v=634233';
import { phuVal } from './olphu.js?v=634233';
import { HX } from './olx.js?v=634233';
import { tach } from './olngu.js?v=634233';

const now = () => performance.now(), G = () => globalThis.__tldGame, rgb = (c, a = 1) => `rgba(${c.join(',')},${a})`, fmt = n => Math.round(n).toLocaleString('vi-VN'), pc = v => (Math.round(v * 1000) / 10).toLocaleString('vi-VN') + '%';
export const NH_LV = 60, NH_ULT = 100, CP_MAX = 10, KHI_T = 9000;
export const HANH = {
  moc: { n: 'Mộc', cp: 'Ất Mộc Thanh Đế Công', ic: 1, orb: 6, col: [126, 230, 130] }, hoa: { n: 'Hỏa', cp: 'Ly Hỏa Phần Thiên Kinh', ic: 3, orb: 8, col: [255, 122, 78] }, tho: { n: 'Thổ', cp: 'Mậu Thổ Hậu Thiên Quyết', ic: 4, orb: 9, col: [230, 188, 104] },
  kim: { n: 'Kim', cp: 'Canh Kim Kiếm Khí Quyết', ic: 0, orb: 5, col: [255, 240, 190] }, thuy: { n: 'Thủy', cp: 'Nhâm Thủy Huyền Minh Lục', ic: 2, orb: 7, col: [104, 184, 255] },
};
export const HID = Object.keys(HANH);   // đúng thứ tự vòng tương sinh
export const SINH = { moc: 'hoa', hoa: 'tho', tho: 'kim', kim: 'thuy', thuy: 'moc' }, KHAC = { moc: 'tho', tho: 'thuy', thuy: 'hoa', hoa: 'kim', kim: 'moc' };
export const quanHe = (a, b) => !a || !b ? '' : a === b ? 'dong' : SINH[a] === b ? 'sinh' : KHAC[a] === b || KHAC[b] === a ? 'khac' : 'nghich';
// phản ứng tương sinh theo hành của chiêu đánh tới
export const PU = {
  hoa: { n: 'Liệu Nguyên', d: 'Gỗ gặp lửa cháy lan đồng cỏ: phản ứng lan 40% sang 2 kẻ địch gần nhất.' }, tho: { n: 'Địa Hỏa Thành Nham', d: 'Lửa ngấm xuống đất hóa nham thạch: 0,7 giây sau nổ thêm một lần bằng 35% phản ứng.' },
  kim: { n: 'Khai Sơn Xuất Kim', d: 'Núi nứt, kim khí vọt ra: lên boss và tinh anh phản ứng mạnh thêm một phần tư nữa.' }, thuy: { n: 'Kim Thủy Triều Sinh', d: 'Kim loại chảy thành sóng: mọi chiêu đang hồi nhanh thêm 0,5 giây.' }, moc: { n: 'Vạn Mộc Hồi Xuân', d: 'Nước tưới cây đâm chồi: hộ thể đang bật kéo dài thêm 1 giây.' },
};
const KN = { 'moc|tho': 'Mộc Phá Thổ', 'tho|thuy': 'Thổ Yểm Thủy', 'hoa|thuy': 'Thủy Diệt Hỏa', 'hoa|kim': 'Hỏa Luyện Kim', 'kim|moc': 'Kim Phạt Mộc' };
export const khacTen = (a, b) => KN[[a, b].sort().join('|')] || '';
const NATAL = { tadiem: 'tho', nguykhisuong: 'kim', tantamtu: 'moc', covandao: 'kim', duchongnhan: 'hoa', tadaouan: 'thuy' };

// ---------- trạng thái ----------
export function nhOf(o) { const q = o.nh || (o.nh = {}); q.cp = q.cp || {}; q.g = q.g || {}; if (!Array.isArray(q.td) || q.td.length !== 5) q.td = ['kim', 'moc', 'thuy', 'hoa', 'tho']; q.ult = q.ult || 0; if (q.au == null) q.au = 1; if (o.lv >= NH_LV && !Object.keys(q.cp).length) q.cp[NATAL[o.cls] || 'kim'] = 1; return q; }
export const cpLv = (o, h) => o.lv >= NH_LV ? nhOf(o).cp[h] || 0 : 0;
export const laCong = (o, i) => { const s = olSkills(o)[i]; return !!s && !NODMG.has(s.t); };   // ô chiêu tấn công
export function hanhCua(o, i) { if (!o || o.lv < NH_LV || !o.nh) return null; const h = nhOf(o).g[i]; if (!h || !(o.nh.cp[h] > 0) || !laCong(o, i) || (o.slot && o.slot[i] === 'h0')) return null; return h; }
export const cpCost = n => ({ nguyenkhi: 8 * n, tantrang: 2 * n, tinhphach: n >= 4 ? (n - 3) * 2 : 0, gold: 60000 * n * n });
export const ultCost = n => n <= 1 ? { hondon: 1, nguyenkhi: 120, tinhphach: 25, gold: 5000000 } : { hondon: Math.ceil(n / 3), nguyenkhi: 60 + 20 * n, tinhphach: 10 + 3 * n, gold: 1000000 * n };
const lack = (o, C) => Object.entries(C).filter(([k, n]) => n && (k === 'gold' ? o.gold < n : (ngmOf(o)[k] || 0) < n)).map(([k]) => k === 'gold' ? 'bạc' : NG_MATS[k].name);
const pay = (o, C) => { for (const [k, n] of Object.entries(C)) if (n) { if (k === 'gold') o.gold -= n; else useNg(o, k, n); } };
export function cpUp(game, h) { const o = game.state.ol, q = nhOf(o), n = (q.cp[h] || 0) + 1; if (o.lv < NH_LV) return toast(`Ngũ hành mở ở cấp ${NH_LV}.`, false); if (n > CP_MAX) return; const C = cpCost(n), L = lack(o, C); if (L.length) return toast(`Còn thiếu ${L.join(', ')}.`, false); pay(o, C); q.cp[h] = n; ui.nhFx = { h, t: now() }; toast(n === 1 ? `Lĩnh ngộ ${HANH[h].cp}. Lắp vào ô chiêu để dùng.` : `${HANH[h].cp} lên cấp ${n}`, true); bus.emit('sfx', 'hoc_chieu'); save(game.state); }
export function ultUp(game) { const o = game.state.ol, q = nhOf(o), n = q.ult + 1; if (o.lv < NH_ULT) return toast(`Nhân vật cấp ${NH_ULT} mới lĩnh ngộ được.`, false); if (HID.some(h => !(q.cp[h] > 0))) return toast('Phải lĩnh ngộ đủ năm công pháp trước.', false); if (n > CP_MAX) return; const C = ultCost(n), L = lack(o, C); if (L.length) return toast(`Còn thiếu ${L.join(', ')}.`, false); pay(o, C); q.ult = n; const p = game.player; if (p) pfx('g_rong', p.x, p.y - 40, { s: 1.2, world: true }); toast(n === 1 ? 'Lĩnh ngộ Ngũ Hành Quy Nguyên! Chọn một ô từ ô 5 trở đi để đặt chiêu.' : `Ngũ Hành Quy Nguyên lên cấp ${n}`, true); bus.emit('sfx', 'ngu_hanh'); save(game.state); }

// ---------- PHẢN ỨNG ----------
export const sinhK = lv => 0.4 + 0.045 * (Math.max(1, lv) - 1), khacK = lv => 0.12 + 0.012 * (Math.max(1, lv) - 1);
// thế trận: số mắt xích tương sinh giữa các ô liền nhau → hệ số của mọi phản ứng
export const TOI = [1, 3, 4, 6, 7];   // năm ô chiêu mang hành
export function theTran(o) { let n = 0; const L = TOI.map(i => o.slot && o.slot[i] === 'h0' && o.nh && o.nh.ult ? '*' : hanhCua(o, i)); L.forEach((h, j) => { const k = L[(j + 1) % 5]; if (h && k && (h === '*' || k === '*' || SINH[h] === k)) n++; });   // chiêu cấp 100 đủ cả năm hành: nối được với mọi ô bên cạnh
  return [n, 0.5 + 0.15 * n]; }
export const tang = st => 1 + (((st.ol.gb || {}).nhd) || 0) + phuVal(st, 'nh');   // trang sức Ngũ Hành, Ngũ Hành Phù
const khiCon = t => t && t._khi && t._khi.end > now() ? t._khi : null;
// đòn chiêu vừa trúng n sát thương (online.js __olDmg gọi, mỗi lần ra chiêu một lần cho mỗi mục tiêu)
HX.hit.push((game, p, t, n, o, D) => { const h = o.sk && o.roll && o.roll._h; if (h && n > 0) phanUng(game, p, t, n * Math.max(1, Math.min(14, (o.roll._k || 1) / (o.olK || 1))), h, D, o.roll); });
function phanUng(game, p, t, n, h, D, r) {
  const T = now(), K = khiCon(t), q = K ? quanHe(K.h, h) : '', ol = game.state.ol; if (t.lmach && t.lmach.no) return;
  if (q !== 'sinh' && q !== 'khac') { t._khi = { h, end: T + KHI_T, c: q === 'dong' ? K.c : 0, t0: T }; return; }
  const man = !!D.man, nb = tang(game.state) * (man ? 0.5 : 1) * (r._tt || (r._tt = theTran(ol)[1])), lv = cpLv(ol, h), s = (t.scale || 0.85) / 0.85, show = (r._nv = (r._nv || 0) + 1) <= (gfx.touch || gfx.low || gfx.many ? 2 : 4), cu = show && r._nv <= 2;
  const no = (key, size, v, sau) => { if (show) skStrike(key, { p, tg: t, size, HT: 0.22, tail: 0.5, col: HANH[h].col, shake: 2, snd: 'qihit', onHit: () => { thuanDmg(game, p, t, v); if (sau) sau(); } }); else setTimeout(() => { thuanDmg(game, p, t, v); if (sau) sau(); }, 220); };
  if (q === 'khac') { t._khi = null; if (cu) addText(t.x, t.y - 165 * s, khacTen(K.h, h), '#c9b3ff', 15); no('nh_khac', 138, n * khacK(lv) * nb); return; }
  const c = Math.min(4, (K.c || 0) + 1); let v = n * sinhK(lv) * (1 + 0.12 * (c - 1)) * nb; if (D.mob === 'boss' || D.mob === 'elite' || D.mob === 'world') v *= h === 'kim' ? 1.6 : 1.3;   // một mục tiêu máu dày: phản ứng mạnh hơn, bù cho chiêu lan không có ai để lan
  t._khi = { h, end: T + KHI_T, c: c >= 4 ? 0 : c, t0: T }; if (cu) addText(t.x, t.y - 165 * s, `${PU[h].n}${c > 1 ? ` ×${c}` : ''}`, rgb(HANH[h].col), 16 + c);
  const near = (R, m) => [...game.enemies, ...(globalThis.__olPvpList ? globalThis.__olPvpList() : [])].filter(e => e !== t && !e.dead && !e.friendly && !e.yielded && !e.hidden && Math.hypot(e.x - t.x, (e.y - t.y) * 1.25) < R).sort((a, b) => Math.hypot(a.x - t.x, a.y - t.y) - Math.hypot(b.x - t.x, b.y - t.y)).slice(0, m);
  no('nh_' + h, 156, v, () => {
    if (h === 'hoa') for (const e of near(240, 2)) { addFx('ring', e.x, e.y - 30, { color: '#ff9a5a', life: 0.4 }); thuanDmg(game, p, e, v * 0.4); }
    if (h === 'tho') setTimeout(() => { if (!t.dead) { addFx('shock', t.x, t.y, { life: 0.35, R: 70, col: HANH.tho.col, world: true }); thuanDmg(game, p, t, v * 0.35); } }, 700);
  });
  if (!r._once) { r._once = 1; if (h === 'thuy') for (const k in p.cd) if (k.startsWith('sk') && p.cd[k] > 0) p.cd[k] = Math.max(0, p.cd[k] - 0.5); if (h === 'moc') { for (const B of Object.values(p.olBufs || {})) B.t += 1; if (p.olPB) p.olPB.t += 1; } }
  if (c >= 4) { addText(t.x, t.y - 196 * s, 'Ngũ Hành Viên Mãn!', '#fff1b8', 22); const L = [t, ...near(300, 5)]; skStrike('nh_quy', { p, tg: t, size: 250, HT: 0.4, delay: 0.2, tail: 0.6, col: [255, 240, 190], shake: 8, onHit: () => L.forEach(e => thuanDmg(game, p, e, v * 1.4)) }); }
}
// hành nên đánh tiếp vào mục tiêu này (tự chiêu, viền sáng nút chiêu)
export const canHanh = (o, t) => { const K = khiCon(t); return K && o.lv >= NH_LV && o.nh ? SINH[K.h] : null; };
export const tuTheoVong = o => o.lv >= NH_LV && !!o.nh && o.nh.au !== 0;
// xếp lại thứ tự ra chiêu khi tự đánh: chiêu nối được chuỗi đánh trước; chiêu nối sắp hồi xong thì để dành, chỉ đánh thường, chiêu 1, hộ thể cho khỏi đứt chuỗi
export function thuTu(o, p, foe, OD) {
  if (!tuTheoVong(o)) return OD; const w = canHanh(o, foe); if (!w) return OD; const K = foe._khi, cdOf = i => Math.max(0, p.cd['sk' + i] || 0), W = OD.filter(i => hanhCua(o, i) === w); if (!W.length) return OD;
  const s = W.filter(i => !cdOf(i)); if (s.length) return [...s, ...OD.filter(i => !s.includes(i))]; const cho = Math.min(...W.map(cdOf)); if (cho < Math.min(2.4, (K.end - now()) / 1000 - 0.3)) return OD.filter(i => { const h = hanhCua(o, i); return !h || h === K.h; }); return OD;
}

// ---------- CHIÊU CẤP 100: NGŨ HÀNH QUY NGUYÊN ----------
const ULT = { name: 'Ngũ Hành Quy Nguyên', t: 'hit', ext: 1, hanh: 1, lv: 1, oart: true, fxs: 170, art: 'x16_nh_quy', xi: 'nh_quy', ic: ['olu_nh', 4, 4, 13], m: 7, k: 8, up: 0.55, mp: 90, cd: 36, hitT: 0.5, shake: 10, tr: {}, desc: 'Năm hành lần lượt giáng xuống theo trận đồ, thuận vòng tương sinh thì càng về sau càng mạnh và kết bằng nhát quy nguyên. 7 mục tiêu.' };
globalThis.__olHanhExt = o => { const q = o.nh; return q && q.ult > 0 && o.lv >= NH_ULT ? { s: ULT, lv: q.ult, code: 'h0' } : null; };
// trọng số năm nhát theo trận đồ: thuận sinh thì mạnh dần, sai thứ tự thì tụt về 0,8
export function trongSo(td) { const w = [1]; let c = 0; for (let i = 1; i < 5; i++) { if (quanHe(td[i - 1], td[i]) === 'sinh') { c++; w.push(1 + 0.3 * c); } else { c = 0; w.push(0.8); } } const full = td.every((h, i) => !i || SINH[td[i - 1]] === h) && new Set(td).size === 5; return { w, full, sum: w.reduce((a, b) => a + b, 0) + (full ? 2 : 0) }; }
const TRAN = [];
globalThis.__olHanhCast = (p, s, list, k, hitOne) => {
  const g = G(), o = g.state.ol, td = nhOf(o).td, Z = trongSo(td), k1 = k / 5, few = gfx.touch || gfx.low || gfx.many, man = e => e.isHero || e.isPlayer || e._net ? 0.6 : 1; for (const h of HID) skImg('nh_' + h); art('olu_nhtran');
  TRAN.push({ x: p.x, y: p.y, t0: now(), T: 2700 }); if (TRAN.length > 3) TRAN.shift(); bus.emit('sfx', 'ngu_hanh'); addText(p.x, p.y - 190, td.map(h => HANH[h].n).join(' · '), '#fff1b8', 15);
  list.forEach((e, j) => {
    td.forEach((h, i) => { const T0 = 0.28 + i * 0.25 + j * 0.03; if (j < (few ? 1 : 3)) skStrike('nh_' + h, { p, tg: e, size: 150 + i * 6, HT: 0.2, tail: 0.32, delay: T0, col: HANH[h].col, shake: j ? 0 : 3, snd: 'qihit', onHit: t => hitOne(t, k1 * Z.w[i] * man(t)) }); else setTimeout(() => { if (!e.dead) { addFx('ring', e.x, e.y - 30, { color: rgb(HANH[h].col), life: 0.3 }); hitOne(e, k1 * Z.w[i] * man(e)); } }, (T0 + 0.2) * 1000); });
    if (Z.full) { const T1 = 0.28 + 5 * 0.25 + j * 0.04; if (j < (few ? 3 : 7)) skStrike('nh_quy', { p, tg: e, size: j ? 190 : 270, HT: 0.4, tail: 0.6, delay: T1, col: [255, 240, 190], shake: j ? 2 : 10, onHit: t => { hitOne(t, k1 * 2 * man(t)); if (t && !t.dead) t._khi = { h: td[4], end: now() + KHI_T, c: 2, t0: now() }; } }); else setTimeout(() => { if (!e.dead) { hitOne(e, k1 * 2 * man(e)); if (!e.dead) e._khi = { h: td[4], end: now() + KHI_T, c: 2, t0: now() }; } }, (T1 + 0.4) * 1000); }
  }); return true;
};
// trận đồ xoay dưới chân khi tung chiêu cấp 100
HX.ground.push(g => { if (!TRAN.length) return; const T = now(), im = art('olu_nhtran'); for (let i = TRAN.length - 1; i >= 0; i--) { const q = TRAN[i], k = (T - q.t0) / q.T; if (k >= 1) { TRAN.splice(i, 1); continue; } if (!im) continue; const a = Math.min(1, k * 6, (1 - k) * 4), r = 300 * (0.7 + 0.3 * Math.min(1, k * 5)); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * 0.9; g.translate(q.x, q.y + 6); g.scale(1, 0.5); g.rotate(k * 1.6); g.drawImage(im, -r, -r, r * 2, r * 2); g.restore(); } });
// khí đang bám trên mục tiêu: viên châu của hành đó cạnh đầu, chấm vàng là số mắt xích đã nối
HX.top.push((g, game) => { const o = game.state.ol; if (!o || o.lv < NH_LV || !o.nh) return; const T = now(); let n = 0; for (const e of [...game.enemies, ...(globalThis.__olPvpList ? globalThis.__olPvpList() : [])]) { const K = e._khi; if (!K || e.dead || K.end < T || ++n > 16) continue; const s = (e.scale || 0.85) / 0.85, x = e.x + 40 * Math.min(1.6, s), y = e.y - 104 * s + Math.sin(T / 300 + e.x) * 3, z = 24 * Math.min(1.25, s), a = Math.min(1, (K.end - T) / 900); cell(g, 'olu_nh', 4, 4, HANH[K.h].orb, x, y, z, { a }); for (let i = 0; i < K.c; i++) { g.fillStyle = `rgba(255,226,130,${a})`; g.beginPath(); g.arc(x - 8 + i * 7, y + z * 0.62, 2.4, 0, 7); g.fill(); } } });

// ---------- NGUYÊN LIỆU TỪ CÁC HOẠT ĐỘNG LỚN NHẤT ----------
const LUOT = { lien: 3, son: 3, mach: 10, world: 5, than: 4, war: 3 }, TENH = { lien: 'Đại Chiến Liên Server', son: 'Công Sơn · Thủ Sơn', mach: 'Chiếm Linh Mạch', world: 'Yêu Đế thế giới', than: 'Khiêu chiến thần minh', war: 'Bang chiến' };
globalThis.__olKhiThuong = (game, k, d = 0, x, y) => {
  const o = game.state.ol, q = nhOf(o), L = [], R = Math.random, D = new Date().toLocaleDateString('en-CA'); if (o.lv < NH_LV) return L; if (!q.day || q.day.d !== D) q.day = { d: D }; const n = q.day[k] = (q.day[k] || 0) + 1, f = n > (LUOT[k] || 3) ? 0.3 : 1, a = (id, v) => { const m = Math.floor(v * f) + (R() < (v * f) % 1 ? 1 : 0), r = giveNg(game, id, m, x, y, true); if (r) L.push(r); };
  if (k === 'lien') { a('nguyenkhi', d === 1 ? 30 : d <= 3 ? 24 : d <= 10 ? 18 : d <= 25 ? 12 : 8); a('tinhphach', d === 1 ? 8 : d <= 3 ? 6 : d <= 10 ? 4 : d <= 25 ? 2 : 1); if (d === 1 || (d <= 3 && R() < 0.4)) a('hondon', 1); }
  if (k === 'son') { a('nguyenkhi', d ? 18 : 9); a('tinhphach', d ? 4 : 2); if (d && R() < 0.12) a('hondon', 1); } if (k === 'mach') { a('nguyenkhi', 4); a('tinhphach', 1); }
  if (k === 'world') { a('nguyenkhi', 10); a('tinhphach', 2); if (R() < 0.12) a('hondon', 1); } if (k === 'than') { a('nguyenkhi', 6 + 3 * d); a('tinhphach', 1 + d); if (d >= 3 && R() < 0.1 * (d - 2)) a('hondon', 1); } if (k === 'war') { a('nguyenkhi', d ? 8 : 4); a('tinhphach', d ? 2 : 1); }
  return L;
};
globalThis.__olHanhHot = o => { if (o.lv < NH_LV) return false; const q = nhOf(o); return (Object.keys(q.cp).length > 1 && !Object.keys(q.g).length) || HID.some(h => (q.cp[h] || 0) < CP_MAX && !lack(o, cpCost((q.cp[h] || 0) + 1)).length); };
// mã thử: đủ học hết năm công pháp và chiêu cấp 100
export function hanhQua(game) { for (const [k, n] of Object.entries({ nguyenkhi: 5000, tinhphach: 800, hondon: 40, tantrang: 700 })) giveNg(game, k, n, null, null, true); }

// ---------- BẢNG NGŨ HÀNH ----------
const box = (ctx, x, y, w, h, f, s, r = 10) => { ctx.fillStyle = f || 'rgba(10,12,18,0.74)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); if (s) { ctx.strokeStyle = s; ctx.lineWidth = 1.6; ctx.stroke(); } };
function wrap(ctx, s, x, y, w, sz, lh, col, n = 4) { ctx.font = `${sz}px ${FONT}`; let l = '', i = 0; const put = q => { if (i < n) txt(ctx, q, x, y + i * lh, sz, col, { max: w }); i++; }; for (const k of tach(s)) { const q = l ? l + ' ' + k : k; if (ctx.measureText(q).width > w * 0.98 && l) { put(l); l = k; } else l = q; } if (l) put(l); return Math.min(n, i) * lh; }
const orb = (ctx, h, x, y, s, a = 1) => cell(ctx, 'olu_nh', 4, 4, HANH[h].orb, x, y, s, { a });
const QH = { sinh: ['tương sinh', '#8ff08a'], khac: ['tương khắc', '#ff9a8a'], nghich: ['ngược khí', '#c8b89a'], dong: ['cùng hành', '#c8b89a'], '': ['', '#8a7e69'] };
function costRow(ctx, o, C, x, y) { let cx = x; for (const [k, n] of Object.entries(C)) { if (!n) continue; const have = k === 'gold' ? o.gold : ngmOf(o)[k] || 0, ok = have >= n; box(ctx, cx, y, 40, 40, 'rgba(16,11,8,0.92)', ok ? 'rgba(159,230,138,0.6)' : 'rgba(255,140,110,0.55)', 7); if (k === 'gold') cell(ctx, 'olu_moi', 4, 3, 9, cx + 20, y + 20, 38); else ngmIcon(ctx, k, cx + 1, y + 1, 38); txt(ctx, k === 'gold' ? (n >= 1e6 ? n / 1e6 + 'tr' : Math.round(n / 1000) + 'k') : `${have > 9999 ? '9999+' : have}/${n}`, cx + 20, y + 55, 12, ok ? '#9fe68a' : '#ff9a7a', { align: 'center', bold: true, max: 66 }); cx += 70; } return cx; }
export function lapTotNhat(game) { const o = game.state.ol, q = nhOf(o), own = HID.filter(h => q.cp[h] > 0); if (own.length < 2) return toast('Cần ít nhất hai công pháp để tạo phản ứng.', false); let best = own[0], bl = 0; for (const h of own) { let c = 1, k = h; while (c < 5 && q.cp[SINH[k]] > 0) { k = SINH[k]; c++; } if (c > bl) { bl = c; best = h; } } let k = best; q.g = {}; TOI.forEach(i => { q.g[i] = k; k = q.cp[SINH[k]] > 0 ? SINH[k] : best; }); bus.emit('sfx', 'ding'); toast(bl >= 5 ? 'Đã lắp đủ vòng: tung chiêu lần lượt 2 → 4 → 5 → 7 → 8 rồi lặp lại.' : 'Đã lắp theo vòng tương sinh từ những công pháp đang có.', true); save(game.state); }
export function drawHanhPanel(ctx, game) {
  const st = game.state, o = st.ol, q = nhOf(o), w = 1236, h = 692, x = W / 2 - w / 2, y = H / 2 - h / 2, t = now() / 1000, open = o.lv >= NH_LV, C = OL_CLASSES[o.cls]; ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 1 }); ctx.save(); ctx.beginPath(); ctx.roundRect(x + 4, y + 4, w - 8, h - 8, 12); ctx.clip(); cover(ctx, 'olu_nhbg', x + 4, y + 4, w - 8, h - 8, { fy: 0.5 }); ctx.fillStyle = 'rgba(8,10,16,0.42)'; ctx.fillRect(x, y, w, h); ctx.restore();
  txt(ctx, 'Khí Thể Thiên Địa · Ngũ Hành Công Pháp', x + 24, y + 40, 23, '#fff1c8', { bold: true, stroke: 4 }); txt(ctx, `Bạc ${fmt(o.gold)}`, x + w - 74, y + 39, 15, '#ffd76a', { align: 'right', bold: true, stroke: 3 }); button(ctx, '✕', x + w - 58, y + 14, 42, 38, () => { ui.panel = null; }, { size: 17 });
  if (!open) txt(ctx, `Mở ở cấp ${NH_LV}. Xem trước cách vận hành bên dưới.`, x + 560, y + 40, 15, '#ffb890', { bold: true, stroke: 3 });
  // ===== trái: vòng ngũ hành + công pháp đang chọn =====
  const lx = x + 16, ly = y + 58, lw = 372; box(ctx, lx, ly, lw, 618); const cx = lx + lw / 2, cy = ly + 166, R = 112, sel = HANH[ui.nhSel] ? ui.nhSel : 'moc', P = i => [cx + Math.cos(-Math.PI / 2 + i * Math.PI * 0.4) * R, cy + Math.sin(-Math.PI / 2 + i * Math.PI * 0.4) * R];
  { const im = art('olu_nhtran'); if (im) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.2; ctx.translate(cx, cy); ctx.rotate(t * 0.08); ctx.drawImage(im, -158, -158, 316, 316); ctx.restore(); } }
  for (let i = 0; i < 5; i++) { const [a, b] = P(i), [c, d] = P((i + 2) % 5); ctx.strokeStyle = 'rgba(255,120,100,0.35)'; ctx.lineWidth = 1.4; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); ctx.setLineDash([]); }
  for (let i = 0; i < 5; i++) { const a0 = -Math.PI / 2 + i * Math.PI * 0.4 + 0.36, a1 = a0 + Math.PI * 0.4 - 0.72; ctx.strokeStyle = 'rgba(150,240,140,0.85)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, R, a0, a1); ctx.stroke(); const ex = cx + Math.cos(a1) * R, ey = cy + Math.sin(a1) * R, n = a1 + Math.PI / 2; ctx.fillStyle = '#a6f59a'; ctx.beginPath(); ctx.moveTo(ex + Math.cos(n) * 10, ey + Math.sin(n) * 10); ctx.lineTo(ex + Math.cos(n + 2.4) * 9, ey + Math.sin(n + 2.4) * 9); ctx.lineTo(ex + Math.cos(n - 2.4) * 9, ey + Math.sin(n - 2.4) * 9); ctx.fill(); const u = (t * 0.45 + i * 0.2) % 1, g0 = a0 + (a1 - a0) * u; ctx.fillStyle = '#eaffdf'; ctx.beginPath(); ctx.arc(cx + Math.cos(g0) * R, cy + Math.sin(g0) * R, 3, 0, 7); ctx.fill(); }
  HID.forEach((k, i) => { const [a, b] = P(i), lv = q.cp[k] || 0, on = sel === k, z = on ? 76 : 64; if (on) { const g = ctx.createRadialGradient(a, b, 4, a, b, 48); g.addColorStop(0, rgb(HANH[k].col, 0.55)); g.addColorStop(1, rgb(HANH[k].col, 0)); ctx.fillStyle = g; ctx.fillRect(a - 48, b - 48, 96, 96); } cell(ctx, 'olu_nh', 4, 4, HANH[k].ic, a, b, z, { a: lv ? 1 : 0.42 }); txt(ctx, `${HANH[k].n}${lv ? ' ' + lv : ''}`, a, b + z / 2 + 10, 14.5, lv ? rgb(HANH[k].col) : '#a99c84', { align: 'center', bold: true, stroke: 4 }); ui.buttons.push({ x: a - 36, y: b - 36, w: 72, h: 80, onClick: () => { ui.nhSel = k; } }); });
  txt(ctx, 'vòng xanh: tương sinh', cx, cy - 4, 12, '#a6f59a', { align: 'center', stroke: 3 }); txt(ctx, 'nét đứt: tương khắc', cx, cy + 14, 12, '#ff9a8a', { align: 'center', stroke: 3 });
  { const HH = HANH[sel], lv = q.cp[sel] || 0, by = ly + 338, truoc = HID.find(k => SINH[k] === sel); txt(ctx, HH.cp, lx + 16, by, 18, rgb(HH.col), { bold: true, max: lw - 110 }); txt(ctx, lv ? `cấp ${lv}/${CP_MAX}` : 'chưa lĩnh ngộ', lx + lw - 16, by, 14, lv ? '#ffe28a' : '#ff9a7a', { align: 'right', bold: true }); let yy = by + 24; txt(ctx, `${HANH[truoc].n} → ${HH.n}: ${PU[sel].n}`, lx + 16, yy, 15, '#a6f59a', { bold: true }); yy += 20; yy += wrap(ctx, PU[sel].d, lx + 16, yy, lw - 32, 13.5, 18, INK, 3) + 4; const L1 = Math.max(1, lv), B = tang(st) * theTran(o)[1];
    txt(ctx, `Phản ứng tương sinh +${pc(sinhK(L1) * B)} sát thương chiêu${lv && lv < CP_MAX ? ` → ${pc(sinhK(L1 + 1) * B)}` : ''}`, lx + 16, yy, 13.5, '#ffe9a0', { max: lw - 32 }); txt(ctx, `Phản ứng tương khắc +${pc(khacK(L1) * B)} · đã tính thế trận${tang(st) > 1 ? ', trang sức, phù' : ''}`, lx + 16, yy + 19, 13, '#e2c9b8', { max: lw - 32 });
    if (lv < CP_MAX) { costRow(ctx, o, cpCost(lv + 1), lx + 16, ly + 484); button(ctx, lv ? `Nâng lên cấp ${lv + 1}` : 'Lĩnh ngộ', lx + 16, ly + 560, lw - 32, 46, () => cpUp(game, sel), { size: 17, primary: open && !lack(o, cpCost(lv + 1)).length }); } else txt(ctx, 'Đã viên mãn', cx, ly + 540, 20, '#ffe28a', { align: 'center', bold: true }); }
  // ===== giữa: lắp công pháp vào chiêu =====
  const mx = x + 398, mw = 400; box(ctx, mx, ly, mw, 618); txt(ctx, 'Lắp công pháp vào ô chiêu', mx + 16, ly + 28, 17, GOLD, { bold: true }); txt(ctx, 'Lắp thuận vòng tương sinh từ trên xuống, ô 8 nối lại về ô 2.', mx + 16, ly + 48, 12.5, DIM, { max: mw - 30 });
  const SL = TOI; SL.forEach((i, j) => { const ry = ly + 64 + j * 82, X = olSkillOf(st, i), k = o.slot && o.slot[i] === 'h0' ? null : q.g[i] && q.cp[q.g[i]] > 0 ? q.g[i] : null, pk = j ? (o.slot && o.slot[SL[j - 1]] === 'h0' ? null : q.g[SL[j - 1]]) : null, rel = j ? quanHe(pk && q.cp[pk] > 0 ? pk : null, k) : ''; 
    box(ctx, mx + 10, ry + 8, mw - 20, 58, k ? rgb(HANH[k].col, 0.13) : 'rgba(255,255,255,0.05)', k ? rgb(HANH[k].col, 0.55) : null); if (j) { ctx.fillStyle = 'rgba(8,10,16,0.92)'; ctx.beginPath(); ctx.roundRect(mx + 132, ry - 6, 136, 18, 9); ctx.fill(); txt(ctx, rel ? (rel === 'sinh' ? '▼ tương sinh ✓' : '▼ ' + QH[rel][0]) : '▼ chưa nối', mx + 200, ry + 8, 12.5, QH[rel][1], { align: 'center', bold: true }); }
    ctx.fillStyle = '#120c16'; ctx.beginPath(); ctx.arc(mx + 42, ry + 37, 24, 0, 7); ctx.fill(); if (X.s.ext) extIcon(ctx, X.s, mx + 42, ry + 37, 23); else skIcon(ctx, o.cls, i, mx + 42, ry + 37, 23, !X.lv, X.s.oart && X.s.art); ctx.strokeStyle = '#e0b566'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(mx + 42, ry + 37, 24, 0, 7); ctx.stroke(); txt(ctx, `${i + 1}`, mx + 62, ry + 58, 13, '#ffe28a', { align: 'center', bold: true, stroke: 3 });
    txt(ctx, X.s.name, mx + 76, ry + 33, 14.5, X.lv ? rgb(C.col) : DIM, { bold: true, max: 118 }); txt(ctx, X.s.hanh ? 'theo trận đồ riêng' : `${X.s.m} mục tiêu`, mx + 76, ry + 53, 12, DIM, { max: 118 });
    if (!X.s.hanh) HID.forEach((e, n) => { const ox = mx + 214 + n * 37, own = q.cp[e] > 0, on = k === e; if (on) { ctx.fillStyle = rgb(HANH[e].col, 0.4); ctx.beginPath(); ctx.arc(ox, ry + 37, 20, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff6d0'; ctx.lineWidth = 2.4; ctx.stroke(); } orb(ctx, e, ox, ry + 37, 33, own ? (on ? 1 : 0.72) : 0.2); ui.buttons.push({ x: ox - 18, y: ry + 14, w: 36, h: 46, onClick: () => { if (!own) { ui.nhSel = e; return toast(`Chưa lĩnh ngộ ${HANH[e].cp}.`, false); } if (on) delete q.g[i]; else q.g[i] = e; ui.nhSel = e; bus.emit('sfx', 'ding'); save(st); } }); }); });
  { const h8 = hanhCua(o, 7), h2 = hanhCua(o, 1), r = h8 && h2 ? quanHe(h8, h2) : ''; ctx.fillStyle = 'rgba(8,10,16,0.92)'; ctx.beginPath(); ctx.roundRect(mx + 110, ly + 466, 180, 18, 9); ctx.fill(); txt(ctx, r ? `↺ về ô 2: ${QH[r][0]}${r === 'sinh' ? ' ✓' : ''}` : '↺ về ô 2: chưa nối', mx + 200, ly + 480, 12.5, QH[r][1], { align: 'center', bold: true }); }
  { const by = ly + 512; { const TT = theTran(o); txt(ctx, `Thế trận ${TT[0]}/5 mắt xích: mọi phản ứng mạnh ${Math.round(TT[1] * 100)}%`, mx + 16, by + 6, 14.5, TT[0] >= 5 ? '#a6f59a' : TT[0] >= 3 ? '#ffe9a0' : '#ffb08a', { bold: true, max: mw - 30 }); } button(ctx, 'Lắp theo vòng tương sinh', mx + 12, by + 16, 252, 42, () => lapTotNhat(game), { size: 14.5, primary: open }); button(ctx, 'Gỡ hết', mx + 270, by + 16, 118, 42, () => { q.g = {}; save(st); }, { size: 14.5 }); button(ctx, `${q.au !== 0 ? '✓' : '○'} Tự chiêu ưu tiên chiêu nối tiếp vòng sinh`, mx + 12, by + 62, mw - 24, 36, () => { q.au = q.au !== 0 ? 0 : 1; save(st); }, { size: 14, primary: q.au !== 0 }); }
  // ===== phải: bảng phản ứng / chiêu cấp 100 =====
  const rx = x + 808, rw = w - 824, tab = ui.nhTab || 'bang'; box(ctx, rx, ly, rw, 618); button(ctx, 'Bảng phản ứng', rx + 10, ly + 10, rw / 2 - 14, 36, () => { ui.nhTab = 'bang'; }, { size: 14.5, tab: true, primary: tab === 'bang' }); button(ctx, 'Chiêu cấp 100', rx + rw / 2 + 4, ly + 10, rw / 2 - 14, 36, () => { ui.nhTab = 'ult'; }, { size: 14.5, tab: true, primary: tab === 'ult' });
  if (tab === 'bang') bang(ctx, o, q, rx, ly + 54, rw); else ultTab(ctx, game, o, q, rx, ly + 54, rw);
}
function bang(ctx, o, q, x, y, w) {
  const S = 56, x0 = x + 78, y0 = y + 48; txt(ctx, 'chiêu đánh tới →', x0 + 2.5 * S, y + 8, 12.5, DIM, { align: 'center' }); ctx.save(); ctx.translate(x + 16, y0 + 2.5 * S); ctx.rotate(-Math.PI / 2); txt(ctx, 'khí đang bám →', 0, 0, 12.5, DIM, { align: 'center' }); ctx.restore(); HID.forEach((h, i) => { orb(ctx, h, x0 + (i + 0.5) * S, y + 30, 34); orb(ctx, h, x + 48, y0 + (i + 0.5) * S, 34); });
  const P = ui.nhO && ui.nhO.length === 2 ? ui.nhO : ['moc', 'hoa']; HID.forEach((a, r) => HID.forEach((b, c) => { const k = quanHe(a, b), cx = x0 + c * S, cy = y0 + r * S, on = P[0] === a && P[1] === b; box(ctx, cx + 1.5, cy + 1.5, S - 3, S - 3, k === 'sinh' ? 'rgba(80,190,90,0.42)' : k === 'khac' ? 'rgba(200,80,60,0.3)' : 'rgba(255,255,255,0.05)', on ? '#fff6d0' : null, 7); txt(ctx, k === 'sinh' ? '◎' : k === 'khac' ? '✕' : k === 'dong' ? '＝' : '–', cx + S / 2, cy + S / 2 + 8, k === 'sinh' ? 24 : 18, QH[k][1], { align: 'center', bold: true }); ui.buttons.push({ x: cx, y: cy, w: S, h: S, onClick: () => { ui.nhO = [a, b]; if (HANH[b]) ui.nhSel = b; } }); }));
  const k = quanHe(P[0], P[1]), by = y0 + 5 * S + 10; box(ctx, x + 10, by, w - 20, 122, 'rgba(255,255,255,0.06)', QH[k][1] === '#8a7e69' ? null : rgb(k === 'sinh' ? [143, 240, 138] : k === 'khac' ? [255, 154, 138] : [200, 184, 154], 0.5)); orb(ctx, P[0], x + 36, by + 28, 34); txt(ctx, '→', x + 62, by + 34, 18, INK, { align: 'center', bold: true }); orb(ctx, P[1], x + 88, by + 28, 34); txt(ctx, k === 'sinh' ? PU[P[1]].n : k === 'khac' ? khacTen(P[0], P[1]) : QH[k][0], x + 114, by + 26, 16.5, QH[k][1], { bold: true, max: w - 136 }); txt(ctx, k === 'sinh' ? 'tương sinh · chuỗi +1' : k === 'khac' ? 'tương khắc · chuỗi đứt' : k === 'dong' ? 'không phản ứng' : 'không phản ứng · chuỗi đứt', x + 114, by + 45, 12.5, DIM);
  const lv = Math.max(1, q.cp[P[1]] || 0); wrap(ctx, k === 'sinh' ? `${PU[P[1]].d} Gây thêm ${pc(sinhK(lv))} sát thương của chiêu, mỗi mắt xích nối tiếp mạnh thêm 12%.` : k === 'khac' ? `Hai khí phá nhau: gây thêm ${pc(khacK(lv))} sát thương của chiêu rồi khí tan hết, phải bắt đầu chuỗi mới.` : k === 'dong' ? 'Khí cùng loại chồng lên nhau, bám thêm 9 giây, giữ nguyên chuỗi.' : 'Đi ngược vòng sinh: khí mới thế khí cũ, không nổ.', x + 24, by + 68, w - 48, 13.5, 18, INK, 4);
  const yy = by + 140; txt(ctx, 'Thứ tự mạnh nhất', x + 16, yy, 14.5, GOLD, { bold: true }); HID.concat('moc').forEach((h, i) => { orb(ctx, h, x + 34 + i * 60, yy + 26, 34); if (i < 5) txt(ctx, '→', x + 64 + i * 60, yy + 32, 16, '#a6f59a', { align: 'center', bold: true }); }); txt(ctx, 'Bốn mắt xích liên tiếp: Ngũ Hành Viên Mãn nổ lan 6 mục tiêu.', x + 16, yy + 60, 13, '#ffe9a0', { max: w - 30 }); txt(ctx, 'Đánh người chơi: phản ứng chỉ còn một nửa.', x + 16, yy + 77, 12.5, DIM, { max: w - 30 });
}
function ultTab(ctx, game, o, q, x, y, w) {
  const Z = trongSo(q.td), cx = x + w / 2; cell(ctx, 'olu_nh', 4, 4, 13, x + 52, y + 44, 84); txt(ctx, ULT.name, x + 104, y + 28, 18, '#fff1b8', { bold: true, max: w - 116 }); txt(ctx, q.ult ? `cấp ${q.ult}/${CP_MAX} · ô ${slotIx(o, 'h0') >= 0 ? slotIx(o, 'h0') + 1 : 'chưa đặt'}` : `lĩnh ngộ ở cấp ${NH_ULT}`, x + 104, y + 50, 13.5, q.ult ? '#ffe28a' : '#ffb890', { bold: true }); txt(ctx, `${ULT.m} mục tiêu · ${ULT.mp} chân khí · hồi ${ULT.cd} giây`, x + 104, y + 70, 13, DIM, { max: w - 116 });
  txt(ctx, 'Trận đồ năm nhát (bấm một ô để đổi hành)', x + 16, y + 106, 13.5, GOLD, { bold: true, max: w - 30 }); const S = (w - 24) / 5; q.td.forEach((h, i) => { const ox = x + 12 + (i + 0.5) * S, oy = y + 146; if (i) { const k = quanHe(q.td[i - 1], h); ctx.strokeStyle = QH[k][1]; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ox - S + 26, oy); ctx.lineTo(ox - 26, oy); ctx.stroke(); } box(ctx, ox - 26, oy - 26, 52, 52, rgb(HANH[h].col, 0.2), rgb(HANH[h].col, 0.8), 26); orb(ctx, h, ox, oy, 46); txt(ctx, `${HANH[h].n} ×${Z.w[i].toLocaleString('vi-VN')}`, ox, oy + 42, 12.5, Z.w[i] > 1 ? '#a6f59a' : Z.w[i] < 1 ? '#ff9a8a' : INK, { align: 'center', bold: true }); ui.buttons.push({ x: ox - 28, y: oy - 28, w: 56, h: 76, onClick: () => { const n = HID[(HID.indexOf(h) + 1) % 5], j = q.td.indexOf(n); q.td[i] = n; if (j >= 0) q.td[j] = h; bus.emit('sfx', 'ding'); save(game.state); } }); });
  const lv = Math.max(1, q.ult), K = (ULT.k + ULT.up * (lv - 1)) / 5 * Z.sum, BK = (ULT.k + ULT.up * (lv - 1)) / 5 * trongSo(HID).sum; box(ctx, x + 10, y + 206, w - 20, 74, Z.full ? 'rgba(90,190,90,0.2)' : 'rgba(255,255,255,0.06)', Z.full ? 'rgba(143,240,138,0.6)' : null); txt(ctx, `Tổng ${Math.round(K * 100)}% công mỗi mục tiêu`, cx, y + 234, 17, Z.full ? '#a6f59a' : '#ffe9a0', { align: 'center', bold: true }); txt(ctx, Z.full ? 'Đúng vòng tương sinh, có nhát quy nguyên' : `Xếp đúng vòng tương sinh được ${Math.round(BK * 100)}%`, cx, y + 260, 13.5, Z.full ? '#dffbd8' : '#ffb890', { align: 'center' });
  if (q.ult < CP_MAX) { txt(ctx, q.ult ? `Lên cấp ${q.ult + 1}` : 'Lĩnh ngộ cần đủ năm công pháp và', x + 16, y + 306, 14, GOLD, { bold: true }); costRow(ctx, o, ultCost(q.ult + 1), x + 16, y + 316); button(ctx, o.lv < NH_ULT ? `Mở ở cấp ${NH_ULT}` : q.ult ? 'Nâng cấp' : 'Lĩnh ngộ', x + 12, y + 388, w - 24, 44, () => ultUp(game), { size: 17, primary: o.lv >= NH_ULT && !lack(o, ultCost(q.ult + 1)).length }); }
  txt(ctx, 'Đặt vào ô (thế chỗ chiêu đang có)', x + 16, y + 458, 14, GOLD, { bold: true }); const at = slotIx(o, 'h0'), L = [4, 5, 6, 7, 8].filter(i => i < olSkills(o).length); L.forEach((i, j) => button(ctx, at === i ? `✓ Ô ${i + 1}` : `Ô ${i + 1}`, x + 12 + j * ((w - 24) / L.length), y + 468, (w - 24) / L.length - 6, 42, () => { if (!q.ult) return toast('Chưa lĩnh ngộ chiêu này.', false); setSlot(game, i, at === i ? null : 'h0'); }, { size: 15, primary: at === i })); wrap(ctx, 'Cả năm nhát tính là một chiêu: chí mạng, né chỉ xét một lần. Để lại khí của nhát cuối kèm 2 mắt xích. Đặt ở ô mang hành thì nối được với cả hai ô bên cạnh. Lên người chơi còn 60%.', x + 16, y + 528, w - 32, 12.5, 15.5, DIM, 3);
}
void TENH;
