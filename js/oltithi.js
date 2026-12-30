// ============================================================
// THÁCH ĐẤU GIỮA HAI NGƯỜI CHƠI THẬT (bản Online)
//  · Chạm vào một người rồi chọn Thách đấu: bên kia đồng ý thì cả hai lên võ đài Luận Võ, một hiệp, ba phút, ai gục trước là thua; hết giờ thì so phần trăm khí huyết
//  · Rủ từ bảng Người chơi là đấu giao hữu: không điểm, không tiền cược, không tính đồ sát.
//  · Rủ từ thẻ Luận Võ (__olDuelThat) thì hai bên cùng đặt cược và tính điểm luận võ, mỗi ngày ba trận đầu với cùng một người mới có điểm.
//    Tiền cược trừ lúc lên đài, ghi tạm ở o.cuocGiu { b, dau }: chưa kịp khai chiến mà rớt mạng thì trả lại, đã khai chiến mà bỏ đi là thua
//  · Đang mặc áo nghề vẫn đấu được, chỉ số và hình áo tính như ngoài trời (olnghe.js)
//  · Mỗi máy tự lo khí huyết của mình, đòn đánh đi qua oldon.js: hai bên thấy cùng một con số sát thương và cùng số khí huyết còn lại
//  · Tin: tm mời { ph, b: tiền cược } · tk trả lời { ph, ok } · tr mình gục / hết giờ { ph, kq: kết quả cho người nhận }
// ============================================================
import { bus } from './core.js?v=639639';
import { ui, button, toast, portrait } from './ui.js?v=639639';
import { panel, txt, gbar, INK, DIM } from './olui.js?v=639639';
import { save } from './quest.js?v=639639';
import { HX } from './olx.js?v=639639';
import { skPreload } from './olskfx.js?v=639639';
import { OL_CLASSES } from './oldata.js?v=639639';
import { instKit, rankOf, betOf, BET } from './olinst.js?v=639639';
import { NET, onNet, toOne, moi, peer, peers, noiO, lcMinh, netOn } from './olnet.js?v=639639';

const { MODE, begin, finish, banner, versus, mmss, ARENA } = instKit(), T0 = MODE.duel, now = () => performance.now(), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), GIO = 180, vn = n => Math.max(0, Math.round(n)).toLocaleString('vi-VN');
const oD = g => { const D = g && g._inst; return D && D.kind === 'duel' && D.nid ? D : null; }, G = () => globalThis.__tldGame, ban = g => !!(g._inst || g._dg || g._kiep || (g.player && g.player.dead));
let MOI = null, TR = null; const day = () => new Date().toLocaleDateString('en-CA'), TINH = 3;
export function thachDau(game, id, b = 0) {   // b: tiền cược, 0 là giao hữu
  const p = peer(id); if (!p) return toast('Người đó không còn trên mạng.', false); if (ban(game)) return toast('Đang bận, chưa thách đấu được.', false); if (MOI && now() - MOI.t < 6000) return toast('Vừa gửi lời thách đấu, chờ trả lời.', false); if (b && game.state.ol.gold < b) return toast(`Không đủ ${vn(b)} bạc để đặt cược.`, false);
  const ph = 'u' + Math.random().toString(36).slice(2, 8); MOI = { id, ph, t: now(), b }; toOne(id, 'tm', { ph, ...(b ? { b } : {}) }, () => { MOI = null; toast(`${p.i.n} không trả lời.`, false); }); toast(`Đã thách đấu ${p.i.n}${b ? `, cược ${vn(b)} bạc` : ''}, chờ trả lời.`, true);
}
globalThis.__olThachDau = (game, id) => thachDau(game, id);
const the = p => ({ n: p.i.n, cls: OL_CLASSES[p.i.c] ? p.i.c : 'tadiem', br: p.i.br, lv: p.i.lv, pw: p.i.lc || 0 });
const vao = (game, p, ph, trai, b = 0) => {
  const o = game.state.ol, D = { kind: 'duel', scene: 'ol_luanvo', phong: ph, pkNet: 1, nid: p.id, h: the(p), trai, t: GIO, cd: 3.6, ph: 'cho', cho: 0, mat: 0, cuoc: b }; if (!begin(game, D)) return false; TR = D; if (b) { o.gold -= b; o.cuocGiu = { b }; save(game.state); } return true;
};
onNet('tm', ({ from, d, game, p }) => { const ph = String((d && d.ph) || '').slice(0, 12), b = d && d.b ? clamp(Math.round(+d.b) || 0, 0, BET[1]) : 0, khong = s => { toOne(from, 'tk', { ph, ok: 0 }); if (s) toast(s, false); }; if (!ph) return; if (ban(game)) return khong(); moi({ k: 'tithi', from, col: '#ff8a6a', s: `${p.i.n} (cấp ${p.i.lv}) thách đấu ngươi`, s2: b ? `Luận Võ · mỗi bên cược ${vn(b)} bạc` : 'Đấu giao hữu', ok: () => { if (ban(game)) return khong('Đang bận, chưa nhận lời được.'); if (b && game.state.ol.gold < b) return khong(`Không đủ ${vn(b)} bạc để đặt cược.`); if (!vao(game, p, ph, false, b)) return khong(); toOne(from, 'tk', { ph, ok: 1 }); }, no: () => toOne(from, 'tk', { ph, ok: 0 }) }); });
onNet('tk', ({ from, d, game, p }) => { if (!MOI || MOI.id !== from || !d || d.ph !== MOI.ph) return; const { ph, b } = MOI, huy = () => toOne(from, 'tr', { ph, kq: 'h' }); MOI = null; if (!d.ok) return toast(`${p.i.n} đang bận hoặc từ chối.`, false); if (ban(game)) return huy(); if (b && game.state.ol.gold < b) { toast('Không còn đủ bạc đặt cược, trận đấu bị hủy.', false); return huy(); } if (!vao(game, p, ph, true, b)) huy(); });
onNet('tr', ({ from, d, game }) => { const D = oD(game); if (!D || D.done || D.nid !== from || !d || d.ph !== D.phong) return; xong(game, D, d.kq === 'w' ? 1 : d.kq === 'h' ? 2 : 0, '', 1); });

// sổ sách sau trận có đặt cược: tiền cược, điểm luận võ, số trận thắng
function so(game, D, kq) {
  const o = game.state.ol, b = D.cuoc || 0, L = []; delete o.cuocGiu; if (!b) return [['Đấu giao hữu, không tính điểm và không mất gì', '#d8cbb0']]; o.ach = o.ach || {};
  if (kq === 2) { o.gold += b; L.push([`Trả lại tiền cược +${vn(b)} bạc`, '#ffe9b0']); } else if (kq) { o.gold += b * 2; L.push([`Thắng cược +${vn(b)} bạc`, '#ffd76a']); } else L.push([`Thua cược −${vn(b)} bạc`, '#ff9a7a']);
  if (kq !== 2) {
    const q = o.lvN && o.lvN.d === day() ? o.lvN : (o.lvN = { d: day(), m: {} }), n = q.m[D.nid] || 0;
    if (n < TINH) { q.m[D.nid] = n + 1; const g = clamp((D.h.pw - lcMinh()) / 4000, -8, 12), dp = kq ? Math.round(18 + g) : -Math.round(12 - g * 0.6); o.lvd = Math.max(0, (o.lvd || 1000) + dp); const r = rankOf(o.lvd); L.push([`Điểm luận võ ${dp > 0 ? '+' : ''}${dp} → ${o.lvd} · hạng ${r[1]}`, r[2]]); if (kq) { o.ach.duel = (o.ach.duel || 0) + 1; bus.emit('ol_duel_win'); } } else L.push([`Hôm nay đã tính điểm ${TINH} trận với người này`, '#d8cbb0']);
  }
  save(game.state); return L;
}
// rời đài giữa chừng thì báo ngay cho bên kia · còn tiền cược treo từ lần chơi trước thì xử nốt
HX.tick.push(game => {
  const o = game.state && game.state.ol; if (!o) return; const D = oD(game);
  if (TR && TR !== D) { const T = TR; TR = null; if (T.ph !== 'het') { const thua = T.ph !== 'cho'; T.ph = 'het'; toOne(T.nid, 'tr', { ph: T.phong, kq: thua ? 'w' : 'h' }); const L = so(game, T, thua ? 0 : 2); if (T.cuoc) toast(thua ? `Rời đài giữa trận, tính là thua. ${L[0][0]}` : 'Trận đấu chưa bắt đầu, đã trả lại tiền cược.', !thua); } }
  if (o.cuocGiu && !D) { const q = o.cuocGiu; delete o.cuocGiu; if (!q.dau) { o.gold += q.b; toast(`Trận thách đấu trước chưa bắt đầu, trả lại ${vn(q.b)} bạc tiền cược.`, true); } save(game.state); }
});

function xong(game, D, kq, ly, nhan) {   // kq: 1 thắng · 0 thua · 2 hòa
  if (D.done || D.ph === 'het') return; D.ph = 'het'; if (TR === D) TR = null; if (!nhan) toOne(D.nid, 'tr', { ph: D.phong, kq: kq === 2 ? 'h' : kq ? 'l' : 'w' });
  finish(game, kq > 0, kq === 2 ? 'BẤT PHÂN THẮNG BẠI' : kq ? 'THẮNG TRẬN' : 'BẠI TRẬN', ly || (kq === 2 ? 'Hai bên ngang tài' : kq ? `Hạ ${D.h.n} trong ${Math.round(GIO - D.t)} giây` : `${D.h.n} đã thắng trận này`), so(game, D, kq), D.cuoc && peer(D.nid) ? ['Đấu lại', () => { const g = G(); globalThis.__olRoiPhong(g); setTimeout(() => thachDau(G(), D.nid, D.cuoc), 80); }] : undefined);
}
MODE.duel = { ...T0,
  start(game, D) {
    if (!D.nid) return T0.start.call(this, game, D); const p = game.player, [cx, cy] = ARENA; D.x0 = cx + (D.trai ? -300 : 300); D.y0 = cy + 40; p.x = D.x0; p.y = D.y0; p.dir = D.trai ? 6 : 2; p.hp = p.maxHp; p.qi = p.maxQi; p.cd = {}; game.npcs = game.npcs.filter(n => Math.hypot(n.x - cx, n.y - cy) > 850); game.projectiles = []; skPreload(D.h.cls, D.h.br); if (game.scene.snap) game.scene.snap(p);
  },
  tick(game, D, dt, p) {
    if (!D.nid) return T0.tick.call(this, game, D, dt, p); if (D.ph === 'het') return; const q = peer(D.nid), r = NET.remotes.get(D.nid), co = q && NET.ph && q.i.s === NET.ph.s && r && !r.first;
    if (D.ph === 'cho') { p.invuln = Math.max(p.invuln, 0.05); D.cho += dt; if (co) { D.ph = 'cd'; bus.emit('sfx', 'boss'); const o = game.state.ol; if (o.cuocGiu) { o.cuocGiu.dau = 1; save(game.state); } } else if (D.cho > 25) { toast(`${D.h.n} không tới.`, false); return xong(game, D, 2, 'Đối thủ không tới', 0); } return; }
    if (co) D.mat = 0; else if ((D.mat += dt) > 7) return xong(game, D, 1, `${D.h.n} đã rời đài`, 1);
    if (D.ph === 'cd') { const c0 = Math.ceil(D.cd); D.cd -= dt; p.invuln = Math.max(p.invuln, 0.05); p.x = D.x0; p.y = D.y0; if (p.anim === 'run') p.anim = 'walk'; globalThis.__autoMove = null; if (Math.ceil(D.cd) !== c0 && D.cd > 0) bus.emit('sfx', 'click'); if (D.cd <= 0) { D.ph = 'dau'; banner(D, 'KHAI CHIẾN!', '', '#ffd76a', 1); bus.emit('sfx', 'boss'); } return; }
    D.t -= dt; if (p.dead) return xong(game, D, 0); if (D.t <= 0 && D.trai) { const a = p.hp / p.maxHp, b = r ? r.hp / r.maxHp : 0; return xong(game, D, Math.abs(a - b) < 0.01 ? 2 : a > b ? 1 : 0, 'Hết giờ, xét theo phần trăm khí huyết còn lại'); }
  },
  hud(ctx, game, D, { cx, quit }) {
    if (!D.nid) return T0.hud ? T0.hud(ctx, game, D, { cx, quit }) : undefined; const r = NET.remotes.get(D.nid), w = 340, y = 10, hp = r ? clamp(r.hp / r.maxHp, 0, 1) : 1; panel(ctx, cx - w / 2 - 20, y, w + 40, 60, { alpha: 0.85, col: '#ff8a6a' }); portrait(ctx, D.h.cls, cx - w / 2 + 4, y + 30, 40, 'diamond_ink'); txt(ctx, `${D.h.n} · ${OL_CLASSES[D.h.cls].name} cấp ${D.h.lv}`, cx + 16, y + 21, 14, '#ffb8a0', { align: 'center', bold: true, max: 260 }); gbar(ctx, cx - w / 2 + 32, y + 29, w - 32, 19, hp, '#ff8a6a', '#8a1a12', r ? `${vn(r.hp)} / ${vn(r.maxHp)} (${Math.ceil(hp * 100)}%)` : '…'); txt(ctx, D.ph === 'cho' ? 'Chờ đối thủ lên đài…' : `${mmss(D.t)}${D.cuoc ? ` · cược ${vn(D.cuoc)}` : ''}`, cx, y + 82, 17, D.t < 20 ? '#ff8a7a' : '#ffe9b0', { align: 'center', bold: true, stroke: 4 }); quit(cx + w / 2 + 30, y + 14);
  },
  over(ctx, game, D) { if (D.nid && D.ph === 'cd') versus(ctx, game, { cd: D.cd, h: D.h }); },
};
// ---------- thẻ Luận Võ: người chơi thật đang trên mạng, sức gần mình đứng trước (olinst.js VIEW.duel) ----------
let DS = null; const dsDoi = my => { const t = now(); if (DS && t - DS.t < 1500) return DS.L; const L = peers().filter(p => !p.i.hid).map(p => ({ id: p.id, d: Math.max(1, p.i.lc || 1) / Math.max(1, my) })).sort((a, b) => Math.abs(Math.log(a.d)) - Math.abs(Math.log(b.d))); DS = { t, L }; return L; };
globalThis.__olDuelThat = (ctx, game, x, y, w, h, my) => {
  const o = game.state.ol, bet = betOf(o), L = dsDoi(my).filter(q => peer(q.id)), per = 5, np = Math.max(1, Math.ceil(L.length / per)), pg = Math.min(ui.duelPg || 0, np - 1), hop = (yy, hh) => { ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(x, yy, w, hh, 10); ctx.fill(); };
  if (!L.length) { hop(y, 220); txt(ctx, netOn() ? 'Chưa có ai khác trên mạng' : 'Chưa nối được server', x + w / 2, y + 84, 20, INK, { align: 'center', bold: true }); txt(ctx, 'Có người chơi khác vào cùng server là hiện ở đây, sức gần bằng ngươi đứng trước.', x + w / 2, y + 114, 14.5, DIM, { align: 'center', max: w - 60 }); button(ctx, 'Xem người chơi', x + w / 2 - 110, y + 142, 220, 44, () => { if (globalThis.__olMoBan) globalThis.__olMoBan('ng'); }, { size: 16 }); return; }
  L.slice(pg * per, pg * per + per).forEach((q, i) => {
    const p = peer(q.id), b = p.i, cy = y + i * 72, C = OL_CLASSES[b.c] || OL_CLASSES.tadiem, d = q.d, ban1 = !!b.ph || String(b.s || '')[1] === ':', n = o.lvN && o.lvN.d === day() ? o.lvN.m[q.id] || 0 : 0; hop(cy, 67); portrait(ctx, b.c, x + 44, cy + 34, 58, 'diamond_ink'); txt(ctx, b.n, x + 88, cy + 30, 17, INK, { bold: true, max: 290 }); txt(ctx, `${C.name} · cấp ${b.lv} · ${b.br === 'm' ? 'ma đạo' : 'chính đạo'}${b.cl ? ' · ' + b.cl : ''}`, x + 88, cy + 53, 12.5, `rgb(${C.col.join(',')})`, { max: 296 });
    txt(ctx, noiO(b.s), x + 400, cy + 32, 13.5, ban1 ? '#ffb060' : INK, { max: 155 }); txt(ctx, n >= TINH ? 'đủ trận tính điểm hôm nay' : `còn ${TINH - n} trận tính điểm`, x + 400, cy + 52, 12.5, DIM, { max: 155 }); txt(ctx, `Lực chiến ${vn(b.lc)}`, x + 566, cy + 32, 13.5, '#ffd76a', { bold: true, max: 124 }); txt(ctx, d < 0.85 ? 'dễ' : d < 1.1 ? 'ngang sức' : d < 1.35 ? 'khó' : 'rất khó', x + 566, cy + 52, 12.5, d < 0.85 ? '#9fe68a' : d < 1.1 ? '#ffe28a' : '#ff9a7a');
    button(ctx, 'Xem', x + w - 198, cy + 20, 70, 32, () => { if (globalThis.__olXemThat) globalThis.__olXemThat(q.id); }, { size: 13 }); button(ctx, ban1 ? 'Đang bận' : 'Thách đấu', x + w - 122, cy + 18, 112, 36, () => { if (ban1) return toast(`${b.n} đang ở trong phòng riêng, đợi họ ra đã.`, false); ui.panel = null; thachDau(game, q.id, bet); }, { size: 14, primary: !ban1 });
  });
  if (np > 1) { button(ctx, '◀', x + w / 2 - 100, y + h - 38, 56, 34, () => { ui.duelPg = Math.max(0, pg - 1); }); txt(ctx, `${pg + 1}/${np}`, x + w / 2, y + h - 15, 15, INK, { align: 'center' }); button(ctx, '▶', x + w / 2 + 44, y + h - 38, 56, 34, () => { ui.duelPg = Math.min(np - 1, pg + 1); }); }
};
// kênh đánh nhau: chỉ hai người trong trận đánh được nhau, và chỉ lúc đã khai chiến
{ const a = globalThis.__olVdDoi, b = globalThis.__olVdR; globalThis.__olVdDoi = () => { const D = oD(G()); return D ? D.ph === 'dau' ? D.nid : '' : a ? a() : undefined; }; globalThis.__olVdR = () => { const D = oD(G()); if (!D) return b ? b() : null; const r = D.ph === 'dau' ? NET.remotes.get(D.nid) : null; return r && !r.dead && !r.first ? r : null; }; }
