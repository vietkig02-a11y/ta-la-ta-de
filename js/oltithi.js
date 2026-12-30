// ============================================================
// THÁCH ĐẤU GIỮA HAI NGƯỜI CHƠI THẬT (bản Online)
//  · Chạm vào một người rồi chọn Thách đấu: bên kia đồng ý thì cả hai lên võ đài Luận Võ, một hiệp, ba phút, ai gục trước là thua; hết giờ thì so phần trăm khí huyết
//  · Đấu cho vui: không điểm, không tiền cược, không tính đồ sát. Đang mặc áo nghề vẫn đấu được, chỉ số và hình áo tính như ngoài trời (olnghe.js)
//  · Mỗi máy tự lo khí huyết của mình, đòn đánh đi qua oldon.js: hai bên thấy cùng một con số sát thương và cùng số khí huyết còn lại
//  · Tin: tm mời { ph } · tk trả lời { ph, ok } · tr mình gục / hết giờ { ph, kq: kết quả cho người nhận }
// ============================================================
import { bus } from './core.js?v=598844';
import { toast, portrait } from './ui.js?v=598844';
import { panel, txt, gbar } from './olui.js?v=598844';
import { skPreload } from './olskfx.js?v=598844';
import { OL_CLASSES } from './oldata.js?v=598844';
import { instKit } from './olinst.js?v=598844';
import { NET, onNet, toOne, moi, peer } from './olnet.js?v=598844';

const { MODE, begin, finish, banner, versus, mmss, ARENA } = instKit(), T0 = MODE.duel, now = () => performance.now(), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), GIO = 180, vn = n => Math.max(0, Math.round(n)).toLocaleString('vi-VN');
const oD = g => { const D = g && g._inst; return D && D.kind === 'duel' && D.nid ? D : null; }, G = () => globalThis.__tldGame, ban = g => !!(g._inst || g._dg || g._kiep || (g.player && g.player.dead));
let MOI = null;
export function thachDau(game, id) {
  const p = peer(id); if (!p) return toast('Người đó không còn trên mạng.', false); if (ban(game)) return toast('Đang bận, chưa thách đấu được.', false); if (MOI && now() - MOI.t < 6000) return toast('Vừa gửi lời thách đấu, chờ trả lời.', false);
  const ph = 'u' + Math.random().toString(36).slice(2, 8); MOI = { id, ph, t: now() }; toOne(id, 'tm', { ph }, () => { MOI = null; toast(`${p.i.n} không trả lời.`, false); }); toast(`Đã thách đấu ${p.i.n}, chờ trả lời.`, true);
}
globalThis.__olThachDau = (game, id) => thachDau(game, id);
const the = p => ({ n: p.i.n, cls: OL_CLASSES[p.i.c] ? p.i.c : 'tadiem', br: p.i.br, lv: p.i.lv, pw: p.i.lc || 0 });
const vao = (game, p, ph, trai) => begin(game, { kind: 'duel', scene: 'ol_luanvo', phong: ph, pkNet: 1, nid: p.id, h: the(p), trai, t: GIO, cd: 3.6, ph: 'cho', cho: 0, mat: 0 });
onNet('tm', ({ from, d, game, p }) => { const ph = String((d && d.ph) || '').slice(0, 12); if (!ph) return; if (ban(game)) return toOne(from, 'tk', { ph, ok: 0 }); moi({ k: 'tithi', from, col: '#ff8a6a', s: `${p.i.n} (cấp ${p.i.lv}) thách đấu ngươi`, ok: () => { if (ban(game)) { toOne(from, 'tk', { ph, ok: 0 }); return toast('Đang bận, chưa nhận lời được.', false); } toOne(from, 'tk', { ph, ok: 1 }); vao(game, p, ph, false); }, no: () => toOne(from, 'tk', { ph, ok: 0 }) }); });
onNet('tk', ({ from, d, game, p }) => { if (!MOI || MOI.id !== from || !d || d.ph !== MOI.ph) return; const ph = MOI.ph; MOI = null; if (!d.ok) return toast(`${p.i.n} đang bận hoặc từ chối.`, false); if (ban(game)) return; vao(game, p, ph, true); });
onNet('tr', ({ from, d, game }) => { const D = oD(game); if (!D || D.done || D.nid !== from || !d || d.ph !== D.phong) return; xong(game, D, d.kq === 'w' ? 1 : d.kq === 'h' ? 2 : 0, '', 1); });

function xong(game, D, kq, ly, nhan) {   // kq: 1 thắng · 0 thua · 2 hòa
  if (D.done || D.ph === 'het') return; D.ph = 'het'; if (!nhan) toOne(D.nid, 'tr', { ph: D.phong, kq: kq === 2 ? 'h' : kq ? 'l' : 'w' });
  finish(game, kq > 0, kq === 2 ? 'BẤT PHÂN THẮNG BẠI' : kq ? 'THẮNG TRẬN' : 'BẠI TRẬN', ly || (kq === 2 ? 'Hai bên ngang tài' : kq ? `Hạ ${D.h.n} trong ${Math.round(GIO - D.t)} giây` : `${D.h.n} đã thắng trận này`), [['Đấu giao hữu, không tính điểm và không mất gì', '#d8cbb0']]);
}
MODE.duel = { ...T0,
  start(game, D) {
    if (!D.nid) return T0.start.call(this, game, D); const p = game.player, [cx, cy] = ARENA; D.x0 = cx + (D.trai ? -300 : 300); D.y0 = cy + 40; p.x = D.x0; p.y = D.y0; p.dir = D.trai ? 6 : 2; p.hp = p.maxHp; p.qi = p.maxQi; p.cd = {}; game.npcs = game.npcs.filter(n => Math.hypot(n.x - cx, n.y - cy) > 850); game.projectiles = []; skPreload(D.h.cls, D.h.br); if (game.scene.snap) game.scene.snap(p);
  },
  tick(game, D, dt, p) {
    if (!D.nid) return T0.tick.call(this, game, D, dt, p); if (D.ph === 'het') return; const q = peer(D.nid), r = NET.remotes.get(D.nid), co = q && NET.ph && q.i.s === NET.ph.s && r && !r.first;
    if (D.ph === 'cho') { p.invuln = Math.max(p.invuln, 0.05); D.cho += dt; if (co) { D.ph = 'cd'; bus.emit('sfx', 'boss'); } else if (D.cho > 25) { toast(`${D.h.n} không tới.`, false); return xong(game, D, 2, 'Đối thủ không tới', 0); } return; }
    if (co) D.mat = 0; else if ((D.mat += dt) > 7) return xong(game, D, 1, `${D.h.n} đã rời đài`, 1);
    if (D.ph === 'cd') { const c0 = Math.ceil(D.cd); D.cd -= dt; p.invuln = Math.max(p.invuln, 0.05); p.x = D.x0; p.y = D.y0; if (p.anim === 'run') p.anim = 'walk'; globalThis.__autoMove = null; if (Math.ceil(D.cd) !== c0 && D.cd > 0) bus.emit('sfx', 'click'); if (D.cd <= 0) { D.ph = 'dau'; banner(D, 'KHAI CHIẾN!', '', '#ffd76a', 1); bus.emit('sfx', 'boss'); } return; }
    D.t -= dt; if (p.dead) return xong(game, D, 0); if (D.t <= 0 && D.trai) { const a = p.hp / p.maxHp, b = r ? r.hp / r.maxHp : 0; return xong(game, D, Math.abs(a - b) < 0.01 ? 2 : a > b ? 1 : 0, 'Hết giờ, xét theo phần trăm khí huyết còn lại'); }
  },
  hud(ctx, game, D, { cx, quit }) {
    if (!D.nid) return T0.hud ? T0.hud(ctx, game, D, { cx, quit }) : undefined; const r = NET.remotes.get(D.nid), w = 340, y = 10, hp = r ? clamp(r.hp / r.maxHp, 0, 1) : 1; panel(ctx, cx - w / 2 - 20, y, w + 40, 60, { alpha: 0.85, col: '#ff8a6a' }); portrait(ctx, D.h.cls, cx - w / 2 + 4, y + 30, 40, 'diamond_ink'); txt(ctx, `${D.h.n} · ${OL_CLASSES[D.h.cls].name} cấp ${D.h.lv}`, cx + 16, y + 21, 14, '#ffb8a0', { align: 'center', bold: true, max: 260 }); gbar(ctx, cx - w / 2 + 32, y + 29, w - 32, 19, hp, '#ff8a6a', '#8a1a12', r ? `${vn(r.hp)} / ${vn(r.maxHp)} (${Math.ceil(hp * 100)}%)` : '…'); txt(ctx, D.ph === 'cho' ? 'Chờ đối thủ lên đài…' : mmss(D.t), cx, y + 82, 17, D.t < 20 ? '#ff8a7a' : '#ffe9b0', { align: 'center', bold: true, stroke: 4 }); quit(cx + w / 2 + 30, y + 14);
  },
  over(ctx, game, D) { if (D.nid && D.ph === 'cd') versus(ctx, game, { cd: D.cd, h: D.h }); },
};
// kênh đánh nhau: chỉ hai người trong trận đánh được nhau, và chỉ lúc đã khai chiến
{ const a = globalThis.__olVdDoi, b = globalThis.__olVdR; globalThis.__olVdDoi = () => { const D = oD(G()); return D ? D.ph === 'dau' ? D.nid : '' : a ? a() : undefined; }; globalThis.__olVdR = () => { const D = oD(G()); if (!D) return b ? b() : null; const r = D.ph === 'dau' ? NET.remotes.get(D.nid) : null; return r && !r.dead && !r.first ? r : null; }; }
