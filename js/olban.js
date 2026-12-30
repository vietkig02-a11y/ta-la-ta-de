// ============================================================
// GIANG HỒ (bản Online): người chơi thật đang trên mạng, trò chuyện, tổ đội
//  · Bảng olban, ba thẻ: Người chơi · Trò chuyện · Tổ đội (tối đa 5 người; bật bot thì thêm đạo hữu máy đi phó bản)
//  · Bấm vào người trên bản đồ: xem đồ, mời đội, giao dịch, đạo lữ, nhắn riêng · lời mời hiện giữa màn hình
//  · Vài dòng trò chuyện mới nhất hiện mờ trên màn hình, tự tắt
// ============================================================
import { W, H, bus, gfx } from './core.js?v=639639';
import { ui, button, toast, portrait } from './ui.js?v=639639';
import { panel, txt, gbar, GOLD, INK, DIM } from './olui.js?v=639639';
import { NET, netOn, peers, peer, mates, isMate, say, noiO, toFast, phong, myId, chatPush } from './olnet.js?v=639639';
import { OL_CLASSES } from './oldata.js?v=639639';
import { teamOf, teamToggle, autoTeam, inspectBot } from './olbot.js?v=639639';
import { openAct } from './olinst.js?v=639639';
import { askLine } from './olnhap.js?v=639639';
import { moSv, svNow, svTen } from './olsv.js?v=639639';
import { save } from './quest.js?v=639639';
import { cell } from './olart.js?v=639639';
import { toi, ketDuyen, khacGioi } from './olyen.js?v=639639';
import { moGiaoDich } from './olgd.js?v=639639';
import { thachDau } from './oltithi.js?v=639639';
import { coBot } from './olcfg.js?v=639639';

const fmt = n => Math.round(n).toLocaleString('vi-VN'), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rgb = c => `rgb(${c.join(',')})`;
export const CH = { w: ['Thế giới', '#f3e9d2'], c: ['Bang', '#9fe68a'], p: ['Đội', '#9fd8ff'], m: ['Riêng', '#ffb0e0'], s: ['Tin', '#ffe28a'] };
const box = (ctx, x, y, w, h, on, col) => { ctx.fillStyle = on ? 'rgba(255,215,120,0.16)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill(); if (on || col) { ctx.strokeStyle = col || '#ffd76a'; ctx.lineWidth = 1.5; ctx.stroke(); } };
export const icMoi = (ctx, i, x, y, s) => cell(ctx, 'olu_icmoi', 4, 4, i, x + s / 2, y + s / 2, s);

// ---------- việc làm với một người ----------
export function xemNguoi(id) { const p = peer(id); if (!p) return toast('Người đó không còn trên mạng.', false); toFast(id, 'ci', 0); ui.olInsp = { back: ui.panel && ui.panel !== 'olinsp' ? ui.panel : null, name: p.i.n, wait: true, t: performance.now() }; ui.panel = 'olinsp'; }
export function moiDoi(id) { const P = phong(), p = peer(id); if (!P || !p) return; const e = P.invite(id); toast(e || `Đã mời ${p.i.n} vào tổ đội.`, !e); }
export function nhanRieng(id) { const p = peer(id); if (!p) return; askLine({ title: `Nhắn ${p.i.n}`, max: 120, ok: 'Gửi' }, v => { if (v) say('m', v, id); }); }
export function viec(game, id) {   // các nút cho một người chơi thật: [nhãn, việc, nổi bật]
  const p = peer(id), o = game.state.ol; if (!p) return []; const dl = o.dl && o.dl.id === id, L = [['Xem thông tin', () => xemNguoi(id), 1], [isMate(id) ? 'Cùng tổ đội' : 'Mời tổ đội', () => isMate(id) ? 0 : moiDoi(id)], ['Thách đấu', () => thachDau(game, id)], ['Giao dịch', () => moGiaoDich(game, { id, n: p.i.n, cls: p.i.c, lv: p.i.lv })], ['Nhắn riêng', () => nhanRieng(id)]];
  if (o.bang && !p.i.cl && globalThis.__olMoiBang) L.push(['Mời bang', () => globalThis.__olMoiBang(game, id)]); else if (!o.bang && p.i.gid && globalThis.__olXinBang) L.push(['Vào bang', () => globalThis.__olXinBang(game, p.i.gid)]);
  if (dl) L.push(['Tới chỗ đạo lữ', () => toi(game)]); else if (!o.dl && khacGioi(o.cls, p.i.c)) L.push(['Kết duyên', () => ketDuyen(game, { id, n: p.i.n, cls: p.i.c, br: p.i.br, lv: p.i.lv })]); return L;
}

globalThis.__olXemThat = xemNguoi;
globalThis.__olBotViec = (game, h) => { const o = game.state.ol, d = o.dl, L = [['Giao dịch', () => moGiaoDich(game, { bot: h })]]; if (d && d.b === h.id) L.push(['Đạo lữ', () => { ui.panel = 'olyen'; }]); else if (!d && khacGioi(o.cls, h.cls)) L.push(['Kết duyên', () => ketDuyen(game, { b: h.id, id: 'b' + h.id, n: h.n, cls: h.cls, br: h.br, lv: h.lv })]); return L; };   // việc làm với đạo hữu máy

// ---------- lớp trên màn hình chơi ----------
// lời mời của người chơi khác: hiện giữa phía trên, đang mở bảng thì nằm đè lên bảng
export function drawMoi(ctx, y0) {
  NET.invites.slice(-2).forEach((v, i) => { const bx = W / 2 - 250, by = y0 + i * 74; panel(ctx, bx, by, 500, 66, { alpha: 0.96, col: v.col || '#ffd76a' }); txt(ctx, v.s, bx + 18, by + 30, 15.5, INK, { bold: true, max: 288 }); txt(ctx, `${v.s2 ? v.s2 + ' · ' : ''}còn ${Math.max(0, Math.ceil(30 - (Date.now() - v.t) / 1000))} giây`, bx + 18, by + 51, v.s2 ? 13 : 12, v.s2 ? '#ffe28a' : DIM, { max: 288 });
    const bo = () => { NET.invites = NET.invites.filter(q => q !== v); }; button(ctx, 'Đồng ý', bx + 312, by + 14, 88, 38, () => { bo(); v.ok(); }, { primary: true, size: 15 }); button(ctx, 'Từ chối', bx + 406, by + 14, 82, 38, () => { bo(); if (v.no) v.no(); }, { size: 14 }); });
}
export function drawChat(ctx, game) {
  const now = performance.now(), hudY = 268;
  // tin mới: tối đa 4 dòng, mỗi dòng 9 giây
  const L = NET.chat.filter(l => now - l.t9 < 9000 && !(l.ch === 's' && now - l.t9 > 5000)).slice(-4); if (L.length && !ui.olMenu) L.forEach((l, i) => { const [nm, col] = CH[l.ch] || CH.w, a = Math.min(1, (9000 - (now - l.t9)) / 1200), s = `${l.ch === 's' ? '' : `[${nm}] ${l.me ? 'Ngươi' : l.n}${l.to ? ' → ' + l.to : ''}: `}${l.m}`; ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.font = 'bold 14px serif'; const w = Math.min(420, ctx.measureText(s).width + 18); ctx.fillStyle = 'rgba(10,6,4,0.5)'; ctx.beginPath(); ctx.roundRect(12, hudY + i * 25, w, 22, 6); ctx.fill(); txt(ctx, s, 20, hudY + 16 + i * 25, 14, col, { max: 404, stroke: 3 }); ctx.restore(); });
  drawMoi(ctx, 150);
  // khung đồng đội thật
  const M = NET.party.mem.filter(m => !m.me); if (M.length && !game._inst) M.forEach((m, i) => { const y = hudY + 104 + i * 36; ctx.fillStyle = 'rgba(12,8,6,0.62)'; ctx.beginPath(); ctx.roundRect(12, y, 190, 32, 7); ctx.fill(); portrait(ctx, m.c, 28, y + 16, 27, 'diamond_ink'); txt(ctx, `${m.id === NET.party.lead ? '★ ' : ''}${m.n} · ${m.lv}`, 47, y + 14, 12, m.off ? DIM : m.s === (phong() || {}).s ? '#9fe68a' : INK, { bold: true, max: 148 }); gbar(ctx, 47, y + 19, 146, 7, clamp(m.hp / m.mh, 0, 1), '#8fe08a', '#2a6a34'); });
  menu(ctx, game);
}
function menu(ctx, game) {
  const c = ui.olCtx; if (!c || ui.panel) return; const p = peer(c.id); if (!p) { ui.olCtx = null; return; } const L = [...viec(game, c.id), ['Đóng', () => {}]], x = clamp(c.x + 24, 8, W - 200), y = clamp(c.y, 60, H - 70 - L.length * 36);
  ctx.fillStyle = 'rgba(16,10,6,0.97)'; ctx.beginPath(); ctx.roundRect(x, y, 190, 56 + L.length * 36, 10); ctx.fill(); ctx.strokeStyle = GOLD; ctx.lineWidth = 1.5; ctx.stroke(); txt(ctx, p.i.n, x + 95, y + 22, 15.5, '#ffe28a', { align: 'center', bold: true, max: 176 }); txt(ctx, `${(OL_CLASSES[p.i.c] || {}).name || ''} · cấp ${p.i.lv} · người chơi thật`, x + 95, y + 40, 11, '#9fe68a', { align: 'center', max: 176 });
  L.forEach(([s, f, hi], i) => button(ctx, s, x + 12, y + 48 + i * 36, 166, 31, () => { ui.olCtx = null; f(); }, { size: 13.5, primary: !!hi }));
}

// ---------- BẢNG GIANG HỒ ----------
const TABS = [['ng', 'Người chơi'], ['chat', 'Trò chuyện'], ['doi', 'Tổ đội']];
export const moBan = t => { ui.banTab = t; ui.panel = 'olban'; };
globalThis.__olOpenChat = () => { moBan('chat'); gui(); };
globalThis.__olXemNguoi = xemNguoi; globalThis.__olMoBan = moBan; globalThis.__olViec = viec;
export function drawBanPanel(ctx, game) {
  const w = 1080, h = 620, x = W / 2 - w / 2, y = H / 2 - h / 2, tab = ui.panel === 'olparty' ? 'doi' : ui.banTab || 'ng', n = peers().length, on = netOn(), o = game.state.ol; ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.97 });
  txt(ctx, 'Người Chơi', x + 28, y + 42, 24, GOLD, { bold: true }); TABS.forEach(([id, nm], i) => button(ctx, id === 'ng' ? `${nm} · ${n + (on ? 1 : 0)}` : nm, x + 190 + i * 168, y + 14, 160, 40, () => { ui.panel = 'olban'; ui.banTab = id; }, { size: 15.5, primary: tab === id })); button(ctx, '✕', x + w - 50, y + 14, 36, 34, () => { ui.panel = null; }, { size: 14 });
  const c = on ? '#6fe08a' : o.noNet ? '#b9ab8e' : '#ffb060'; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + 722, y + 34, 6, 0, 7); ctx.fill(); txt(ctx, o.noNet ? 'Đang chơi một mình' : svTen(svNow()), x + 736, y + (on || o.noNet ? 39 : 31), 14, c, { bold: true, max: 156 }); if (!on && !o.noNet) txt(ctx, 'đang nối…', x + 736, y + 48, 12, c); button(ctx, 'Đổi server', x + 896, y + 17, 126, 34, () => moSv(), { size: 14.5, primary: !!o.noNet });
  VE[tab](ctx, game, x + 24, y + 70, w - 48, h - 92);
}
const boDau = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
const VE = {
  ng(ctx, game, x, y, w, h) {
    const T0 = peers(), tim = ui.banTim ? boDau(ui.banTim) : '', L = (tim ? T0.filter(p => boDau(p.i.n).includes(tim)) : T0).sort((a, b) => (isMate(b.id) - isMate(a.id)) || (b.i.s === (phong() || {}).s) - (a.i.s === (phong() || {}).s) || b.i.lv - a.i.lv), me = game.state.ol, per = 6, np = Math.max(1, Math.ceil(L.length / per)), pg = Math.min(ui.banPg || 0, np - 1);
    if (T0.length > per || tim) { button(ctx, tim ? `Đang tìm: ${ui.banTim}` : 'Tìm theo tên', x, y + h - 38, 220, 34, () => askLine({ title: 'Tìm người chơi theo tên', def: ui.banTim || '', max: 24, ok: 'Tìm' }, v => { ui.banTim = String(v || '').trim(); ui.banPg = 0; }), { size: 14, primary: !!tim }); if (tim) button(ctx, 'Bỏ tìm', x + 228, y + h - 38, 90, 34, () => { ui.banTim = ''; ui.banPg = 0; }, { size: 14 }); }
    if (tim && !L.length) { txt(ctx, `Không có ai tên “${ui.banTim}” đang trên mạng.`, x + w / 2, y + 180, 18, DIM, { align: 'center', max: w - 60 }); return; }
    if (!L.length) { box(ctx, x, y, w, 250); icMoi(ctx, 12, x + w / 2 - 60, y + 22, 120); txt(ctx, netOn() ? 'Chưa có ai khác trên mạng' : 'Chưa nối được server', x + w / 2, y + 172, 20, INK, { align: 'center', bold: true }); txt(ctx, `Gửi đường dẫn game cho bạn bè, bảo họ chọn ${svTen(svNow())}. Vào nhân vật xong là hiện ở đây, điện thoại hay máy tính đều được.`, x + w / 2, y + 202, 14.5, DIM, { align: 'center', max: w - 60 });
      button(ctx, 'Chép đường dẫn game', x + w / 2 - 120, y + 264, 240, 46, () => { const u = location.origin + location.pathname; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => toast('Đã chép đường dẫn, dán gửi cho bạn bè.', true)).catch(() => askLine({ title: 'Đường dẫn game', def: u, max: 200, ok: 'Xong' }, () => {})); }, { size: 16, primary: true }); return; }
    L.slice(pg * per, pg * per + per).forEach((p, i) => { const ry = y + i * 82, q = p.i, C = OL_CLASSES[q.c] || OL_CLASSES.tadiem, mate = isMate(p.id), yeu = me.dl && me.dl.id === p.id; box(ctx, x, ry, w, 75, 0, yeu ? '#ff9ab8' : mate ? 'rgba(120,230,140,0.7)' : null); portrait(ctx, q.c, x + 42, ry + 37, 62, 'diamond_ink'); txt(ctx, `${yeu ? '❤ ' : ''}${q.n}`, x + 84, ry + 30, 18, yeu ? '#ffb0c8' : '#ffe9b0', { bold: true, max: 220 }); txt(ctx, `${C.name} · cấp ${q.lv}${q.lc ? ` · lực chiến ${fmt(q.lc)}` : ''}`, x + 84, ry + 54, 13.5, rgb(C.col), { max: 260 });
      txt(ctx, q.hid ? 'đang để nền' : noiO(q.s), x + 350, ry + 30, 14.5, q.s === (phong() || {}).s ? '#9fe68a' : INK, { max: 180 }); txt(ctx, [q.cl && `bang ${q.cl}`, mate && 'cùng đội'].filter(Boolean).join(' · ') || 'chưa vào bang', x + 350, ry + 54, 13, DIM, { max: 180 });
      const V = viec(game, p.id), bw = Math.min(92, (w - 540) / V.length); V.forEach(([s, f, hi], j) => button(ctx, s === 'Xem thông tin' ? 'Thông tin' : s, x + w - (V.length - j) * bw, ry + 19, bw - 5, 38, f, { size: 11.5, primary: !!hi })); });
    if (np > 1) { button(ctx, '◀', x + w / 2 - 90, y + h - 38, 50, 34, () => { ui.banPg = Math.max(0, pg - 1); }); txt(ctx, `${pg + 1}/${np}`, x + w / 2, y + h - 15, 15, INK, { align: 'center' }); button(ctx, '▶', x + w / 2 + 40, y + h - 38, 50, 34, () => { ui.banPg = Math.min(np - 1, pg + 1); }); }
  },
  chat(ctx, game, x, y, w, h) {
    NET.unread = 0; const f = ui.chF || 'all', L = NET.chat.filter(l => f === 'all' || l.ch === f), n = 17; [['all', 'Tất cả'], ...Object.entries(CH).map(([k, v]) => [k, v[0]])].forEach(([k, s], i) => button(ctx, s, x + i * 112, y, 106, 34, () => { ui.chF = k; }, { size: 14, primary: f === k })); box(ctx, x, y + 44, w, h - 104);
    ctx.save(); ctx.beginPath(); ctx.rect(x, y + 44, w, h - 104); ctx.clip(); if (!L.length) txt(ctx, 'Chưa có lời nào. Bấm "Nói" để chào mọi người.', x + w / 2, y + h / 2, 16, DIM, { align: 'center' });
    L.slice(-n).forEach((l, i) => { const [nm, col] = CH[l.ch] || CH.w, ry = y + 70 + i * 24, d = new Date(l.t); txt(ctx, `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`, x + 14, ry, 12.5, DIM); txt(ctx, `[${nm}]`, x + 60, ry, 13.5, col, { bold: true }); txt(ctx, `${l.ch === 's' ? '' : (l.me ? 'Ngươi' : l.n) + (l.to ? ' → ' + l.to : '') + ': '}${l.m}`, x + 140, ry, 15, l.ch === 's' ? DIM : INK, { max: w - 160 }); if (l.from && peer(l.from)) ui.buttons.push({ x: x + 60, y: ry - 17, w: w - 80, h: 23, onClick: () => { ui.chK = 'm'; ui.chTo = l.from; gui(); } }); }); ctx.restore();
    const k = ui.chK || 'w', K = [['w', 'Thế giới'], ['c', 'Bang'], ['p', 'Đội']]; txt(ctx, 'Nói ở', x, y + h - 22, 15, GOLD, { bold: true }); K.forEach(([q, s], i) => button(ctx, s, x + 56 + i * 104, y + h - 46, 98, 40, () => { ui.chK = q; }, { size: 14.5, primary: k === q })); button(ctx, 'Nói…', x + 384, y + h - 48, 260, 44, () => gui(), { size: 18, primary: true }); txt(ctx, 'Bấm vào lời của ai để nhắn riêng người đó. Phím Enter mở nhanh.', x + 660, y + h - 20, 13, DIM, { max: w - 664 });
  },
  doi(ctx, game, x, y, w, h) {
    const P = NET.party, o = game.state.ol, real = P.mem.length ? P.mem : [{ id: myId(), n: o.nm || 'Ngươi', lv: o.lv, c: o.cls, me: 1, hp: 1, mh: 1 }], lead = P.lead === myId(), T = teamOf(game);
    txt(ctx, `${coBot() ? 'Người thật' : 'Tổ đội của ngươi'} · ${real.length}/5`, x, y + 20, 17, GOLD, { bold: true }); for (let i = 0; i < 5; i++) { const m = real[i], ry = y + 32 + i * 62; box(ctx, x, ry, 500, 56); if (!m) { txt(ctx, 'còn trống · mời ở thẻ Người chơi', x + 250, ry + 34, 14, DIM, { align: 'center' }); continue; } portrait(ctx, m.c, x + 34, ry + 28, 46, 'diamond_ink'); txt(ctx, `${m.id === P.lead ? '★ ' : ''}${m.n}`, x + 66, ry + 24, 16, m.me ? '#ffe28a' : INK, { bold: true, max: 180 }); txt(ctx, `${(OL_CLASSES[m.c] || {}).name || ''} · cấp ${m.lv}${m.me ? '' : ' · ' + (m.off ? 'rớt mạng' : noiO(m.s))}`, x + 66, ry + 44, 12.5, DIM, { max: 250 }); if (!m.me) gbar(ctx, x + 326, ry + 14, 160, 9, clamp(m.hp / m.mh, 0, 1), '#8fe08a', '#2a6a34'); if (lead && !m.me) button(ctx, 'Mời ra', x + 406, ry + 27, 80, 25, () => phong().kick(m.id), { size: 11.5 }); }
    if (P.mem.length) button(ctx, 'Rời tổ đội', x, y + 350, 160, 40, () => phong().leave(), { size: 15 });
    ['Cùng bản đồ: đánh chung một đàn quái, chung máu trùm, hạ quái chia thêm 40% kinh nghiệm.', 'Chiêu hộ thể truyền cho đồng đội đứng gần. Đồng đội không đánh trúng nhau khi bật PK.', `Vào Hoạt động chung thì cả nhóm nhận được lời mời${coBot() ? ', chỗ trống do đạo hữu máy lấp' : ''}.`].forEach((s, i) => txt(ctx, s, x, y + 420 + i * 24, 13.5, '#bfe8c0', { max: 500 }));
    const rx = x + 526, rw = w - 526; if (!coBot()) moiVao(ctx, rx, y, rw); else { txt(ctx, `Đạo hữu máy · ${T.length}/3`, rx, y + 20, 17, GOLD, { bold: true }); for (let i = 0; i < 3; i++) { const b = T[i], ry = y + 32 + i * 76; box(ctx, rx, ry, rw, 70); if (!b) { txt(ctx, 'còn trống', rx + rw / 2, ry + 41, 14, DIM, { align: 'center' }); continue; } portrait(ctx, b.cls, rx + 38, ry + 35, 56, 'diamond_ink'); txt(ctx, b.n, rx + 76, ry + 30, 16, INK, { bold: true, max: 190 }); txt(ctx, `${OL_CLASSES[b.cls].name} · cấp ${b.lv} · lực chiến ${fmt(b.pw)}`, rx + 76, ry + 52, 12.5, rgb(OL_CLASSES[b.cls].col), { max: 240 }); button(ctx, 'Xem', rx + rw - 152, ry + 18, 64, 34, () => inspectBot(b), { size: 13 }); button(ctx, 'Mời ra', rx + rw - 82, ry + 18, 72, 34, () => { teamToggle(game, b); save(game.state); }, { size: 13 }); }
    button(ctx, 'Ghép đội nhanh', rx, y + 268, 200, 42, () => { autoTeam(game); save(game.state); }, { size: 15, primary: T.length < 3 }); button(ctx, 'Phó bản tổ đội', rx + rw - 210, y + 268, 210, 42, openAct('team'), { size: 15, primary: T.length > 0 }); ['Đạo hữu máy đi cùng vào Phó bản tổ đội, Bang chiến, Tình Cốc.', 'Bấm vào họ trong thành để mời.'].forEach((s, i) => txt(ctx, s, rx, y + 338 + i * 21, 13.5, DIM, { max: rw })); }
    { const co = real.length > 1; txt(ctx, co ? 'Đánh chung ngay với cả nhóm' : coBot() ? 'Có từ hai người thật là đánh chung ngay được' : 'Đủ hai người trở lên là đánh chung ngay được', rx, y + 398, 16, co ? '#9fe68a' : GOLD, { bold: true, max: rw }); [['lien', 'Liên Server'], ['son', 'Công · Thủ Sơn'], ['war', 'Bang chiến'], ['vdai', 'Võ Đài'], ['than', 'Thần Minh'], ['lm', 'Linh Mạch']].forEach(([k, s], i) => button(ctx, s, rx + (i % 3) * ((rw + 10) / 3), y + 410 + (i / 3 | 0) * 48, (rw - 20) / 3, 41, openAct(k), { size: 14.5, primary: co })); }
  },
};
// cột bên phải thẻ Tổ đội lúc tắt bot: người đang trên mạng chưa vào đội mình, cùng bản đồ và gần cấp đứng trước
function moiVao(ctx, x, y, w) {
  const o = NET.st.ol, s = (phong() || {}).s, L = peers().filter(p => !isMate(p.id) && !p.i.hid).sort((a, b) => (b.i.s === s) - (a.i.s === s) || Math.abs(a.i.lv - o.lv) - Math.abs(b.i.lv - o.lv)); txt(ctx, `Đang trên mạng · ${L.length} người`, x, y + 20, 17, GOLD, { bold: true });
  for (let i = 0; i < 3; i++) { const p = L[i], ry = y + 32 + i * 76; box(ctx, x, ry, w, 70); if (!p) { txt(ctx, i || !netOn() ? (netOn() ? '' : 'chưa nối được server') : 'chưa có ai khác, gửi đường dẫn game rủ bạn bè vào', x + w / 2, ry + 41, 14, DIM, { align: 'center', max: w - 30 }); continue; } const q = p.i, C = OL_CLASSES[q.c] || OL_CLASSES.tadiem; portrait(ctx, q.c, x + 38, ry + 35, 56, 'diamond_ink'); txt(ctx, q.n, x + 76, ry + 30, 16, INK, { bold: true, max: 200 }); txt(ctx, `${C.name} · cấp ${q.lv} · ${noiO(q.s)}`, x + 76, ry + 52, 12.5, rgb(C.col), { max: 250 }); button(ctx, 'Xem', x + w - 176, ry + 18, 64, 34, () => xemNguoi(p.id), { size: 13 }); button(ctx, 'Mời vào đội', x + w - 106, ry + 18, 98, 34, () => moiDoi(p.id), { size: 13, primary: true }); }
  button(ctx, 'Xem tất cả người chơi', x, y + 268, 240, 42, () => moBan('ng'), { size: 15 }); button(ctx, 'Phó bản tổ đội', x + w - 210, y + 268, 210, 42, openAct('team'), { size: 15, primary: true }); ['Người chưa có tổ đội nhận lời là vào đội của ngươi ngay.', 'Phó bản tổ đội đi một mình cũng được, càng ít người quái càng ít máu.'].forEach((t, i) => txt(ctx, t, x, y + 338 + i * 21, 13.5, DIM, { max: w }));
}
function gui() { const k = ui.chK || 'w', to = ui.chTo, p = k === 'm' && peer(to); askLine({ title: k === 'm' ? `Nhắn ${p ? p.i.n : '…'}` : `Nói với ${{ w: 'cả giang hồ', c: 'bang hội', p: 'tổ đội' }[k]}`, max: 140, ok: 'Gửi' }, v => { if (k === 'm') ui.chK = 'w'; if (v) say(k, v, to); }); }
void bus; void gfx; void mates; void chatPush;
