// SẢNH bản Online: mỗi nhân vật một cảnh riêng (olu_sanh_<hệ>, tranh AI vẽ), nhân vật đứng thở giữa sảnh cùng thần binh
//  · Chọn nhân vật: 3 ô bên trái, thông tin bên phải · Tạo nhân vật: 6 hệ ở dưới, đặt tên rồi vào game
import { W, H } from './core.js?v=210184';
import { ui, button, portrait } from './ui.js?v=210184';
import { panel, txt, GOLD, INK, DIM } from './olui.js?v=210184';
import { art } from './olart.js?v=210184';
import { atlases } from './entities.js?v=210184';
import { idlePose } from './sprites.js?v=210184';
import { OL_CLASSES, OL_CLASS_IDS, OL_SKILLS, OL_SECT, OL_HOME, OL_BRANCH, olTitle } from './oldata.js?v=210184';
import { ROLE, ROLE_OF, MELEE_K, isMelee } from './olluat.js?v=210184';
import { drawVk, vkInfo } from './olvk.js?v=210184';
import { askName } from './olnhap.js?v=210184';

const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`, WALK = { tadiem: 'tadiem', duchongnhan: 'duchongnhan', tantamtu: 'tantamtu', tadaouan: 'nv_tadaouan', nguykhisuong: 'nv_nguykhisuong', covandao: 'covandao' };
const BG = { cur: null, prev: null, t: 0 };
function hall(ctx, cls) {
  if (BG.cur !== cls) { BG.prev = BG.cur; BG.cur = cls; BG.t = performance.now(); } const k = Math.min(1, (performance.now() - BG.t) / 420), draw = (c, a) => { const im = art('olu_sanh_' + c); if (!im) return false; ctx.save(); ctx.globalAlpha = a; ctx.drawImage(im, 0, 0, W, H); ctx.restore(); return true; };
  ctx.fillStyle = '#3a2f28'; ctx.fillRect(0, 0, W, H); if (BG.prev && k < 1) draw(BG.prev, 1); draw(cls, BG.prev ? k : 1);
  // chỉ làm dịu hai bên để đọc chữ, giữa sảnh giữ nguyên độ sáng
  for (const [x0, x1] of [[0, 330], [W, W - 360]]) { const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, 'rgba(18,12,10,0.62)'); g.addColorStop(1, 'rgba(18,12,10,0)'); ctx.fillStyle = g; ctx.fillRect(Math.min(x0, x1), 0, Math.abs(x1 - x0), H); }
  const g = ctx.createLinearGradient(0, H - 150, 0, H); g.addColorStop(0, 'rgba(18,12,10,0)'); g.addColorStop(1, 'rgba(18,12,10,0.66)'); ctx.fillStyle = g; ctx.fillRect(0, H - 150, W, 150);
}
const FIG = { S: {} };
function hero(ctx, cls, x, y, sc, o) {
  const C = OL_CLASSES[cls], t = performance.now() / 1000, U = FIG[cls] = FIG[cls] || {};
  ctx.save(); ctx.fillStyle = 'rgba(10,6,4,0.34)'; ctx.beginPath(); ctx.ellipse(x, y + 4, 46 * sc, 11 * sc, 0, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createRadialGradient(x, y - 60 * sc, 10, x, y - 60 * sc, 110 * sc); gr.addColorStop(0, rgb(C.col, 0.2)); gr.addColorStop(1, rgb(C.col, 0)); ctx.fillStyle = gr; ctx.fillRect(x - 120 * sc, y - 180 * sc, 240 * sc, 240 * sc); ctx.restore();
  const lk = globalThis.__olLook ? globalThis.__olLook(o || { cls, noOutfit: true }) : null, A = lk || atlases[WALK[cls]] || atlases.tadiem; if (A.need) A.need(); const vk = f => { if (!(o && o.noVk)) drawVk(ctx, U, x, y, 0, sc, { ...(o ? vkInfo({ ol: o }) : { cls, br: 'p', tier: 0 }), front: f, still: 1 }); };
  if (globalThis.__olOrbit) globalThis.__olOrbit(ctx, cls, (o && o.br) || 'p', x, y, sc, false, o); vk(false); if (A.m && A.m.anims) { if (A.m.anims.idle) { const q = idlePose(A, U, 0); A.draw(ctx, q[0], 0, q[1], x, y, sc); } else A.draw(ctx, 'walk', 0, 0, x, y + Math.sin(t * 2) * 1.5, sc); } vk(true); if (globalThis.__olOrbit) globalThis.__olOrbit(ctx, cls, (o && o.br) || 'p', x, y, sc, true, o);
  for (let i = 0; i < 16; i++) { const u = (t * 0.07 + i * 0.137) % 1, px = x + Math.sin(i * 5.1 + t * 0.3) * 260, py = y + 30 - u * 460; ctx.fillStyle = rgb(C.col, 0.75 * Math.sin(u * 3.14)); ctx.beginPath(); ctx.arc(px, py, 1.4 + (i % 3) * 0.7, 0, 7); ctx.fill(); }
}
const title = (ctx, s, y = 58) => { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 12; txt(ctx, s, W / 2, y, 34, '#ffe9b0', { align: 'center', bold: true }); ctx.restore(); };
function bars(ctx, cls, x, y, w) {
  const R = ROLE[ROLE_OF[cls]], m = isMelee(cls) ? MELEE_K : 1, L = [['Sát thương', R.atk * m / 1.5], ['Khí huyết', R.hp * m / 1.45], ['Phòng thủ', R.def / 1.4], ['Chí mạng', 0.25 + R.crit / 20], ['Né đòn', 0.1 + R.dodge / 14], ['Phản đòn', 0.05 + R.counter / 18]];
  L.forEach(([n, v], i) => { const yy = y + i * 24; txt(ctx, n, x, yy + 12, 14, INK); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.roundRect(x + 92, yy + 2, w - 92, 11, 5); ctx.fill(); ctx.fillStyle = rgb(OL_CLASSES[cls].col, 0.95); ctx.beginPath(); ctx.roundRect(x + 92, yy + 2, (w - 92) * Math.max(0.06, Math.min(1, v)), 11, 5); ctx.fill(); });
}
export function drawOlChars(ctx, game, chars, { acc, onPlay, onCreate, onDelete, onBack, onRename }) {
  const S = ui.olChars; if (S.sel == null || !chars[S.sel]) S.sel = Math.max(0, chars.findIndex(Boolean)); const s = chars[S.sel], o = s && s.ol, C = o && OL_CLASSES[o.cls], cls = C ? o.cls : OL_CLASS_IDS[S.sel % 6];
  hall(ctx, cls); title(ctx, 'Chọn nhân vật'); txt(ctx, acc ? 'Tài khoản ' + acc : 'Chơi không tài khoản', W / 2, 86, 15, '#f3e3c0', { align: 'center' });
  if (C) hero(ctx, cls, W / 2, 566, 3.35, o); else { ctx.save(); ctx.globalAlpha = 0.9; txt(ctx, 'Ô trống', W / 2, 390, 30, '#ffe9b0', { align: 'center', bold: true }); ctx.restore(); }
  // ba ô nhân vật
  chars.forEach((q, i) => { const x = 28, y = 128 + i * 134, w = 300, h = 122, p = q && q.ol, K = p && OL_CLASSES[p.cls], on = i === S.sel; panel(ctx, x, y, w, h, { alpha: on ? 0.93 : 0.7 }); if (on) { ctx.strokeStyle = '#ffe28a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.stroke(); }
    if (K) { portrait(ctx, p.cls, x + 60, y + 60, 104, 'diamond_ink'); txt(ctx, p.nm || K.who, x + 122, y + 42, 19, rgb(K.col), { bold: true, max: 168 }); txt(ctx, `${K.name} · cấp ${p.lv}`, x + 122, y + 68, 15, INK); txt(ctx, olTitle(p.lv), x + 122, y + 92, 13, DIM, { max: 168 }); }
    else { txt(ctx, '+', x + 60, y + 78, 50, 'rgba(255,226,150,0.8)', { align: 'center' }); txt(ctx, 'Tạo nhân vật mới', x + 122, y + 68, 16, '#ffe28a', { bold: true }); }
    ui.buttons.push({ x, y, w, h, onClick: () => { S.sel = i; S.ask = -1; if (!q) onCreate(i); } }); });
  // thông tin bên phải
  if (C) { const x = W - 352, y = 128, w = 324; panel(ctx, x, y, w, 414, { alpha: 0.86 }); txt(ctx, o.nm || C.who, x + 22, y + 42, 24, rgb(C.col), { bold: true, max: w - 44 }); txt(ctx, `${C.name} · ${C.role}`, x + 22, y + 68, 14.5, INK, { max: w - 44 });
    const sect = OL_SECT[OL_HOME[o.cls]], info = [['Cấp', `${o.lv}`], ['Tu vi', olTitle(o.lv)], ['Tông môn', sect ? sect[0] : ''], ['Nhánh', o.br ? OL_BRANCH[o.br].name : 'chưa chọn'], ['Bang hội', (o.bang && o.bang.n) || 'chưa có'], ['Bạc', (o.gold || 0).toLocaleString('vi-VN')]];
    info.forEach(([a, b], i) => { const yy = y + 86 + i * 27; ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.07)'; ctx.fillRect(x + 14, yy, w - 28, 26); txt(ctx, a, x + 24, yy + 18, 14, DIM); txt(ctx, String(b), x + w - 24, yy + 18, 14.5, INK, { align: 'right', bold: true, max: 200 }); });
    bars(ctx, o.cls, x + 22, y + 258, w - 44); const ask = S.ask === S.sel && S.askT > performance.now();
    button(ctx, 'Đổi tên', x, y + 426, 156, 40, () => askName(o.nm || C.who, v => onRename && onRename(S.sel, v)), { size: 15 }); button(ctx, ask ? 'Bấm lại để XÓA' : 'Xóa', x + 168, y + 426, 156, 40, () => { if (ask) { S.ask = -1; onDelete(S.sel); } else { S.ask = S.sel; S.askT = performance.now() + 3000; } }, { size: 15 });
    button(ctx, 'VÀO GAME', W / 2 - 150, H - 96, 300, 62, () => onPlay(S.sel), { primary: true, size: 24 }); }
  else button(ctx, 'TẠO NHÂN VẬT', W / 2 - 150, H - 96, 300, 62, () => onCreate(S.sel), { primary: true, size: 22 });
  button(ctx, 'Quay lại', 28, H - 74, 160, 44, onBack, { size: 16 });
}
export function drawOlCreate(ctx, game, onDone, onBack) {
  const S = ui.olCreate = ui.olCreate || { sel: 'tadiem' }, C = OL_CLASSES[S.sel]; hall(ctx, S.sel); title(ctx, 'Tạo nhân vật'); hero(ctx, S.sel, W / 2, 520, 3.05, null);
  // trái: vai trò
  panel(ctx, 28, 108, 336, 372, { alpha: 0.86 }); txt(ctx, C.name, 50, 152, 28, rgb(C.col), { bold: true }); txt(ctx, `${ROLE[ROLE_OF[S.sel]].name} · ${isMelee(S.sel) ? 'cận chiến' : 'tầm xa'}`, 50, 178, 15, '#ffe28a', { bold: true }); wrap(ctx, C.desc, 50, 204, 292, 15, 20, INK); bars(ctx, S.sel, 50, 312, 292);
  // phải: bộ chiêu
  { const x = W - 364, L = OL_SKILLS[S.sel]; panel(ctx, x, 108, 336, 372, { alpha: 0.86 }); txt(ctx, 'Bộ chiêu chính đạo', x + 22, 142, 17, GOLD, { bold: true }); L.slice(0, 9).forEach((s, i) => { const yy = 155 + i * 29.5; ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.beginPath(); ctx.roundRect(x + 14, yy, 308, 26, 6); ctx.fill(); txt(ctx, `${i + 1}`, x + 30, yy + 18, 14, '#ffd98a', { align: 'center', bold: true }); txt(ctx, s.name, x + 46, yy + 18, 14.5, INK, { max: 190 }); txt(ctx, `cấp ${s.lv}`, x + 312, yy + 18, 13, DIM, { align: 'right' }); }); txt(ctx, 'Cấp 10 chọn thêm chính đạo hoặc ma đạo', x + 22, 442, 13.5, '#d9a8ff', { max: 300 }); const h = OL_SECT[OL_HOME[S.sel]]; txt(ctx, `Tông môn: ${h ? h[0] : ''}`, x + 22, 464, 13.5, DIM); }
  // sáu hệ
  const cw = 108, x0 = W / 2 - cw * 3; panel(ctx, x0 - 16, 544, cw * 6 + 32, 104, { alpha: 0.82 }); OL_CLASS_IDS.forEach((id, i) => { const x = x0 + i * cw, on = S.sel === id, K = OL_CLASSES[id]; if (on) { ctx.fillStyle = rgb(K.col, 0.28); ctx.beginPath(); ctx.roundRect(x + 4, 550, cw - 8, 92, 8); ctx.fill(); ctx.strokeStyle = '#ffe28a'; ctx.lineWidth = 2; ctx.stroke(); } portrait(ctx, id, x + cw / 2, 586, 74, 'diamond_ink'); txt(ctx, K.name, x + cw / 2, 636, 14, on ? '#ffe9b0' : INK, { align: 'center', bold: on }); ui.buttons.push({ x, y: 546, w: cw, h: 100, onClick: () => { S.sel = id; } }); });
  const nm = S.nm || ''; button(ctx, nm ? `Tên: ${nm}  ✎` : '✎  Đặt tên nhân vật', W / 2 - 316, H - 62, 300, 48, () => askName(nm, v => { S.nm = v; }), { size: 17 });
  button(ctx, 'VÀO GAME', W / 2 + 16, H - 62, 300, 48, () => { if (!S.nm) return askName('', v => { S.nm = v; onDone(S.sel, v); }); onDone(S.sel, S.nm); }, { primary: true, size: 20 }); button(ctx, 'Quay lại', 28, H - 62, 160, 48, onBack, { size: 16 });
}
function wrap(ctx, s, x, y, w, sz, lh, col) { ctx.font = `${sz}px sans-serif`; let l = '', k = 0; for (const q of s.split(' ')) { const n = l ? l + ' ' + q : q; if (ctx.measureText(n).width > w && l) { txt(ctx, l, x, y + k++ * lh, sz, col); l = q; } else l = n; } if (l) txt(ctx, l, x, y + k * lh, sz, col); }
