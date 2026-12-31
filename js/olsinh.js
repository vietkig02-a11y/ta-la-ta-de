// HỒI SINH: gục ngã thì để lại bia mộ, vẫn đưa mắt quan sát được (olmo.js); bấm nút Hồi sinh mới hiện bảng này
//                              · Hồi sinh tại chỗ (1 Phượng Vũ hoặc bạc, tụ hồn 10 giây, không mất kinh nghiệm)
//                              · Về làng (miễn phí, đi ngay)
// Khu 6 ngoài thành (đường buôn): hồi sinh tại chỗ chỉ bằng Phượng Vũ, không trả bạc được
// Gục ngã không mất kinh nghiệm, trừ khi điểm đồ sát từ 5 trở lên (olpk.js)
// Treo máy tự đánh: có Phượng Vũ thì tự dùng (tắt được), không có thì nằm chờ, quá 90 giây mới tự về làng.
import { KIN } from './hk.js?v=703548';
import { W, H, bus } from './core.js?v=703548';
import { ui, button, toast, note } from './ui.js?v=703548';
import { save } from './quest.js?v=703548';
import { addFx } from './combat.js?v=703548';
import { OL_SAFE, olMobGold } from './oldata.js?v=703548';
import { karma, karmaLoss } from './olpk.js?v=703548';
import { olCity } from './online.js?v=703548';
import { vitalRevive } from './olvital.js?v=703548';
import { dgItemIcon, dgQuit } from './olextra.js?v=703548';
import { txt, panel, GOLD, INK, DIM } from './olui.js?v=703548';
import { art, cell } from './olart.js?v=703548';

export const RZ_WAIT = 10;
export const AUTO_TOWN = 90; const G = () => KIN.__tldGame, fmt = n => Math.round(n).toLocaleString('vi-VN');
// bạc hồi sinh: chừng 60 con quái cùng cấp
export const reviveCost = L => Math.max(200, Math.round(olMobGold(L) * 0.6) * 100);

export function reviveTick(game, dt) {
  const p = game.player, st = game.state, o = st.ol; let S = game._sinh;
  if (!p || !p.dead) { if (S && !S.go) { game._sinh = null; if (ui.panel === 'olsinh') ui.panel = null; } return; }
  if (game._inst || game._kiep) return;   // luận võ, phó bản tổ đội, bang chiến, độ kiếp: có luật riêng
  if (!S) { if (p.deadT < (p._klN ? 1.5 : 0.9)) return; const kl = p._klN; p._klN = null; const pvp = !!game._olPvpDeath; game._olPvpDeath = null; const by = p._by;
    S = game._sinh = { t: 0, RZ: RZ_WAIT, TOWN: AUTO_TOWN, pick: null, pvp, kl, by: by ? (by.h && by.h.n) || String(by.olName || by.name || '').replace(/^【[^】]*】/, '').replace(/ · Cấp.*$/, '') : '', loss: Math.round(o.exp * karmaLoss(o)), kar: karma(o), ve: !!game._veLang, cost: reviveCost(o.lv), auto: !!st.autoFight, dg: !!game._dg, k6: !!(KIN.__olKhu6N && KIN.__olKhu6N(game)) }; game._veLang = 0; if (S.loss) { o.exp = Math.max(0, o.exp - S.loss); save(st); }
    ui.map = false; ui.olMenu = false; ui.panel = null; KIN.__autoMove = null; }
  if (S.go) return; S.t += dt;
  if (S.ve) { if (S.auto && S.t > 5) toTown(game); return; }   // gục vì linh mạch bùng nổ: chỉ còn cách về làng
  if (S.auto && !S.pick) { if (S.t > 3 && o.sinhTu !== false && (o.items.phuongvu || 0) > 0) S.pick = 'vu'; else if (S.t > AUTO_TOWN) return toTown(game); }
  if (S.pick && S.t >= RZ_WAIT) rise(game, S);
}
function rise(game, S) {
  if (S.dg && !game._dg) return toTown(game);   // ải đã hết giờ trong lúc nằm xuống
  const p = game.player, st = game.state, o = st.ol;
  if (S.pick === 'vu') { if (!((o.items.phuongvu || 0) > 0)) { S.pick = null; return toast('Hết Phượng Vũ.', false); } o.items.phuongvu--; }
  else { if (S.k6) { S.pick = null; return; } if (o.gold < S.cost) { S.pick = null; return toast(`Cần ${fmt(S.cost)} bạc để hồi sinh tại chỗ.`, false); } o.gold -= S.cost; }
  game._sinh = null; if (ui.panel === 'olsinh') ui.panel = null; raise(p); rezFx(p.x, p.y);
  note(S.pick === 'vu' ? 'Phượng Vũ hóa lửa, niết bàn trùng sinh' : `Hồi sinh tại chỗ · −${fmt(S.cost)} bạc`, [255, 214, 130]); save(st);
}
function raise(p, k = 1) { p.dead = false; p.deadT = 0; p._by = null; vitalRevive(p); p.hp = Math.round(p.maxHp * k); p.qi = p.maxQi * k; p.anim = 'walk'; p.frame = 0; p.invuln = 3; p.combo = null; p.heroPose = null; if (p._v) p._v.last = p.hp; }
export function toTown(game) {
  const S = game._sinh, st = game.state, o = st.ol; if (!S || S.go) return; S.go = true; if (ui.panel === 'olsinh') ui.panel = null;
  const c = olCity(o); toast(`Về ${OL_SAFE[c]} dưỡng thương`, false);
  if (game._dg && game._dg.state !== 'end') dgQuit(game);
  setTimeout(() => { const g = G(); if (!g || !g.player) return; g._dg = null; KIN.__tldLoadScene(c, 'start'); setTimeout(() => { const h = G(); h._sinh = null; if (h.player) { raise(h.player, 0.5); save(h.state); } }, 300); }, 250);
}
// ---------- phượng hoàng niết bàn tại chỗ đứng dậy ----------
const RZ = [];
export function rezFx(x, y) { RZ.push({ x, y }); if (RZ.length > 4) RZ.shift(); art('olu_ph_rez'); addFx('shock', x, y, { life: 0.7, R: 190, col: [255, 190, 90], world: true }); addFx('heal', x, y, {}); bus.emit('sfx', 'hoi_sinh'); }
export function rezDraw(ctx) { if (!RZ.length) return; const now = performance.now(); for (let i = RZ.length - 1; i >= 0; i--) { const q = RZ[i]; q.t0 = q.t0 || now; const k = (now - q.t0) / 1350; if (k >= 1) { RZ.splice(i, 1); continue; }
    const f = k * 7, a = Math.min(1, (1 - k) * 4), b = Math.floor(f), m = f - b, o = { add: true, py: 0.86 }; cell(ctx, 'olu_ph_rez', 4, 2, b, q.x, q.y + 26, 420, { ...o, a: a * (1 - m) }); if (b < 7) cell(ctx, 'olu_ph_rez', 4, 2, b + 1, q.x, q.y + 26, 420, { ...o, a: a * m }); } }
// ---------- gục vì linh mạch bùng nổ: chỉ có thể về làng ----------
function veLang(ctx, game, S) {
  const w = 560, h = 250, x = W / 2 - w / 2, y = H / 2 - h / 2; panel(ctx, x, y, w, h, { alpha: 0.96, col: 'rgba(140,240,220,0.9)' }); xemTiep(ctx, x + w, y);
  txt(ctx, 'Linh mạch bùng nổ', x + w / 2, y + 44, 26, '#aef6ec', { align: 'center', bold: true }); ['Linh khí cuồng bạo quét qua cả khu, ai không cùng bang với người đánh nổ mạch đều gục ngã.', 'Chỉ có thể về làng dưỡng thương, sau đó quay lại tranh mạch.'].forEach((s, i) => txt(ctx, s, x + w / 2, y + 78 + i * 26, 14.5, i ? '#ffe9b0' : INK, { align: 'center', max: w - 40 }));
  button(ctx, 'Về làng', x + w / 2 - 130, y + 134, 260, 52, () => toTown(game), { size: 20, primary: true }); txt(ctx, `Dưỡng thương ở ${OL_SAFE[olCity(o_(game))]}${S.auto ? ` · đang treo máy, ${Math.max(0, Math.ceil(5 - S.t))} giây nữa tự về` : ''}`, x + w / 2, y + 216, 13.5, DIM, { align: 'center', max: w - 40 });
}
const o_ = game => game.state.ol, xemTiep = (ctx, r, y) => button(ctx, 'Quan sát tiếp', r - 138, y + 12, 124, 30, () => { ui.panel = null; }, { size: 13 });
// ---------- bảng chọn ----------
export function drawSinhPanel(ctx, game) {
  const S = game._sinh, o = game.state.ol; if (!S || S.go) return; if (S.ve) return veLang(ctx, game, S); const w = 620, h = 366, x = W / 2 - w / 2, y = H / 2 - h / 2 - 6, left = Math.max(0, RZ_WAIT - S.t), n = o.items.phuongvu || 0, T = performance.now() / 1000;
  panel(ctx, x, y, w, h, { alpha: 0.96, col: 'rgba(255,150,90,0.9)' }); xemTiep(ctx, x + w, y);
  txt(ctx, 'Trọng thương ngã xuống', x + w / 2, y + 40, 25, '#ffb08a', { align: 'center', bold: true }); txt(ctx, (S.kl ? `Trúng tuyệt sát ${S.kl}${S.by ? ' của ' + S.by : ''} · thấy vòng đỏ hãy chạy ra ngoài` : S.by ? `Bị ${S.by} đánh gục` : 'Hồn phách còn quanh thân, vẫn có thể sống lại') + (S.loss ? ` · điểm đồ sát ${S.kar}: đã mất ${fmt(S.loss)} kinh nghiệm` : ''), x + w / 2, y + 64, 14, S.loss ? '#ff9a8a' : DIM, { align: 'center', max: w - 40 });
  // đồng hồ tụ hồn
  const cx = x + 86, cy = y + 142, k = Math.min(1, S.t / RZ_WAIT); ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(cx, cy, 46, 0, 7); ctx.stroke(); ctx.strokeStyle = k >= 1 ? '#ffe28a' : '#ff9a5a'; ctx.beginPath(); ctx.arc(cx, cy, 46, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke();
  dgItemIcon(ctx, 'phuongvu', cx - 26, cy - 26 + Math.sin(T * 2.4) * 2, 52); txt(ctx, left > 0 ? `${Math.ceil(left)} giây` : 'đã tụ hồn', cx, cy + 72, 15, left > 0 ? '#ffd0a0' : '#9fe68a', { align: 'center', bold: true });
  const bx = x + 168, bw = w - 192, wait = s => left > 0 ? `Đang tụ hồn… ${Math.ceil(left)} giây` : s, pick = v => () => { S.pick = S.pick === v ? null : v; bus.emit('sfx', 'ding'); };
  txt(ctx, 'Hồi sinh tại chỗ', bx, y + 98, 16, GOLD, { bold: true }); txt(ctx, 'đầy khí huyết, 3 giây bất bại', bx + 134, y + 98, 12.5, DIM, { max: bw - 134 });
  button(ctx, S.pick === 'vu' ? wait('Hồi sinh') : `Dùng 1 Phượng Vũ · đang có ${n}`, bx, y + 108, bw, 42, () => { if (!n) return toast('Chưa có Phượng Vũ. Rơi trong Phó bản, đổi bằng Thí Luyện Lệnh.', false); pick('vu')(); }, { size: 16, primary: S.pick === 'vu', col: n ? INK : '#8d806a' });
  if (S.k6) txt(ctx, 'Ở Khu 6 chỉ Phượng Vũ mới hồi sinh tại chỗ được.', bx + bw / 2, y + 183, 14.5, '#ffd0a0', { align: 'center', max: bw }); else button(ctx, S.pick === 'bac' ? wait('Hồi sinh') : `Trả ${fmt(S.cost)} bạc · đang có ${fmt(o.gold)}`, bx, y + 156, bw, 42, () => { if (o.gold < S.cost) return toast('Không đủ bạc.', false); pick('bac')(); }, { size: 16, primary: S.pick === 'bac', col: o.gold >= S.cost ? INK : '#8d806a' });
  ctx.fillStyle = 'rgba(217,181,106,0.25)'; ctx.fillRect(x + 24, y + 216, w - 48, 1);
  button(ctx, S.dg ? 'Rời ải, về làng' : 'Về làng', x + 24, y + 232, 220, 46, () => toTown(game), { size: 17 }); txt(ctx, 'Miễn phí, đi ngay · hồi một nửa khí huyết', x + 258, y + 252, 14, '#9fe68a', { max: w - 280 }); txt(ctx, `Dưỡng thương ở ${OL_SAFE[olCity(o)]}${S.dg ? ' · vẫn nhận phần thưởng các tầng đã vượt' : ''}`, x + 258, y + 272, 12.5, DIM, { max: w - 280 });
  const on = o.sinhTu !== false; button(ctx, `${on ? '✓' : '○'}  Treo máy: tự hồi sinh bằng Phượng Vũ`, x + 24, y + 302, 330, 36, () => { o.sinhTu = !on; save(game.state); }, { size: 13.5 }); if (S.auto && !S.pick) txt(ctx, `Đang treo máy · ${Math.max(0, Math.ceil(AUTO_TOWN - S.t))} giây nữa tự về làng`, x + 370, y + 325, 12.5, DIM, { max: 230 });
}
