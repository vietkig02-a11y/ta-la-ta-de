// SẢNH bản Online: mỗi nhân vật một cảnh riêng (olu_sanh_<hệ>, tranh AI vẽ), nhân vật đứng thở giữa sảnh cùng thần binh
//  · Chọn nhân vật: 3 ô bên trái, thông tin bên phải · Tạo nhân vật: sáu người trên sáu ngọn núi, chạm để lại gần, đặt tên rồi vào game
import { W, H, input } from './core.js?v=570622';
import { ui, button, portrait, FONT } from './ui.js?v=570622';
import { panel, txt, GOLD, INK, DIM } from './olui.js?v=570622';
import { art } from './olart.js?v=570622';
import { atlases } from './entities.js?v=570622';
import { idlePose } from './sprites.js?v=570622';
import { lonVe } from './ollon.js?v=570622';
import { OL_CLASSES, OL_CLASS_IDS, OL_SKILLS, OL_SECT, OL_HOME, OL_BRANCH, olTitle } from './oldata.js?v=570622';
import { ROLE, ROLE_OF, MELEE_K, isMelee } from './olluat.js?v=570622';
import { drawVk, vkInfo } from './olvk.js?v=570622';
import { askName } from './olnhap.js?v=570622';
import { skImg } from './olskfx.js?v=570622';
import { tach } from './olngu.js?v=570622';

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
function hero(ctx, cls, x, y, sc, o, nhe) {
  const C = OL_CLASSES[cls], t = performance.now() / 1000, U = FIG[cls] = FIG[cls] || {};
  ctx.save(); ctx.fillStyle = 'rgba(10,6,4,0.34)'; ctx.beginPath(); ctx.ellipse(x, y + 4, 46 * sc, 11 * sc, 0, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createRadialGradient(x, y - 60 * sc, 10, x, y - 60 * sc, 110 * sc); gr.addColorStop(0, rgb(C.col, 0.2)); gr.addColorStop(1, rgb(C.col, 0)); ctx.fillStyle = gr; ctx.fillRect(x - 120 * sc, y - 180 * sc, 240 * sc, 240 * sc); ctx.restore();
  const lk = globalThis.__olLook ? globalThis.__olLook(o || { cls, noOutfit: true }) : null, A = lk || (o ? atlases[WALK[cls]] : atlases['hn_' + cls] || atlases[WALK[cls]]) || atlases.tadiem; if (A.need) A.need(); const vk = f => { if (!(o && o.noVk)) drawVk(ctx, U, x, y, 0, sc, { ...(o ? vkInfo({ ol: o }) : { cls, br: 'p', tier: 0 }), front: f, still: 1 }); };
  const mu = o && globalThis.__olMucOn && globalThis.__olMucOn(o); if (mu) { globalThis.__olMucVong(ctx, x, y, sc, 1, mu); globalThis.__olMucAura(ctx, x, y, sc, false, 0, 0, mu, 0, cls); globalThis.__olMucAura(ctx, x, y, sc, true, 0, 0, mu, 0, cls); }   // cả hai lớp hào quang nằm sau lưng: bộ đồ hiện rõ
  if (globalThis.__olOrbit) globalThis.__olOrbit(ctx, cls, (o && o.br) || 'p', x, y, sc, false, o); vk(false); if (!lonVe(ctx, A, 0, x, y, sc, t) && A.m && A.m.anims) { if (A.m.anims.idle) { const q = idlePose(A, U, 0); A.draw(ctx, q[0], 0, q[1], x, y, sc); } else A.draw(ctx, 'walk', 0, 0, x, y + Math.sin(t * 2) * 1.5, sc); } vk(true); if (globalThis.__olOrbit) globalThis.__olOrbit(ctx, cls, (o && o.br) || 'p', x, y, sc, true, o);
  if (!nhe) for (let i = 0; i < 16; i++) { const u = (t * 0.07 + i * 0.137) % 1, px = x + Math.sin(i * 5.1 + t * 0.3) * 260, py = y + 30 - u * 460; ctx.fillStyle = rgb(C.col, 0.75 * Math.sin(u * 3.14)); ctx.beginPath(); ctx.arc(px, py, 1.4 + (i % 3) * 0.7, 0, 7); ctx.fill(); }
}
const title = (ctx, s, y = 58) => { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 12; txt(ctx, s, W / 2, y, 34, '#ffe9b0', { align: 'center', bold: true }); ctx.restore(); };
function bars(ctx, cls, x, y, w) {
  const R = ROLE[ROLE_OF[cls]], m = isMelee(cls) ? MELEE_K : 1, L = [['Sát thương', R.atk * m / 1.5], ['Khí huyết', R.hp * m / 1.45], ['Phòng thủ', R.def / 1.4], ['Chí mạng', 0.25 + R.crit / 20], ['Né đòn', 0.1 + R.dodge / 14], ['Phản đòn', 0.05 + R.counter / 18]];
  L.forEach(([n, v], i) => { const yy = y + i * 24; txt(ctx, n, x, yy + 12, 14, INK); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.roundRect(x + 92, yy + 2, w - 92, 11, 5); ctx.fill(); ctx.fillStyle = rgb(OL_CLASSES[cls].col, 0.95); ctx.beginPath(); ctx.roundRect(x + 92, yy + 2, (w - 92) * Math.max(0.06, Math.min(1, v)), 11, 5); ctx.fill(); });
}
export function drawOlChars(ctx, game, chars, { acc, onPlay, onCreate, onDelete, onBack, onRename, sv, onSv }) {
  const S = ui.olChars; if (S.sel == null || !chars[S.sel]) S.sel = Math.max(0, chars.findIndex(Boolean)); const s = chars[S.sel], o = s && s.ol, C = o && OL_CLASSES[o.cls], cls = C ? o.cls : OL_CLASS_IDS[S.sel % 6];
  hall(ctx, cls); title(ctx, 'Chọn nhân vật'); txt(ctx, acc ? 'Tài khoản ' + acc : 'Chơi không tài khoản', W / 2, 86, 15, '#f3e3c0', { align: 'center' });
  if (C) hero(ctx, cls, W / 2, 566, 3.35, o); else { ctx.save(); ctx.globalAlpha = 0.9; txt(ctx, 'Ô trống', W / 2, 390, 30, '#ffe9b0', { align: 'center', bold: true }); ctx.restore(); }
  if (sv) button(ctx, `${sv}  ⇄`, 28, 72, 300, 44, onSv, { size: 16 });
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
// ---------- TẠO NHÂN VẬT: sáu người đứng trên sáu ngọn núi thủy mặc (tranh olu_nui), chạm vào ai thì máy quay lại gần người đó ----------
const NUI = { tadiem: [126, 460], nguykhisuong: [331, 351], tantamtu: [535, 504], covandao: [743, 392], duchongnhan: [949, 507], tadaouan: [1157, 369] };   // điểm đứng trên từng đỉnh núi (khung 1280×720)
const SAU = Object.keys(NUI), XA_GAN = [...SAU].sort((a, b) => NUI[a][1] - NUI[b][1]), CAN = 2.35, DICH = [W / 2, 566], CAO = 1.34;
let PUFF = null;
function suong(ctx, x, y, w, h, a) { if (!PUFF) { PUFF = document.createElement('canvas'); PUFF.width = 128; PUFF.height = 64; const g = PUFF.getContext('2d'); g.scale(1, 0.5); const r = g.createRadialGradient(64, 64, 2, 64, 64, 64); r.addColorStop(0, 'rgba(244,240,232,1)'); r.addColorStop(0.5, 'rgba(244,240,232,0.55)'); r.addColorStop(1, 'rgba(244,240,232,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); } ctx.globalAlpha = a; ctx.drawImage(PUFF, x - w / 2, y - h / 2, w, h); }
function chuMuc(ctx, s, x, y, sz, col = '#2a201b', al = 'center') { ctx.save(); ctx.font = `bold ${sz}px ${FONT}`; ctx.textAlign = al; ctx.lineJoin = 'round'; ctx.lineWidth = sz * 0.22; ctx.strokeStyle = 'rgba(250,246,238,0.9)'; ctx.strokeText(s, x, y); ctx.fillStyle = col; ctx.fillText(s, x, y); ctx.restore(); }
export function drawOlCreate(ctx, game, onDone, onBack) {
  const S = ui.olCreate = ui.olCreate || {}, n = performance.now(), t = n / 1000; if (S.z == null) { S.z = 0; S.f = [W / 2, 430]; S.t1 = n; } const dt = Math.min(0.05, (n - (S.t0 || n)) / 1000); S.t0 = n; if (S.sel && !NUI[S.sel]) S.sel = null;
  // máy quay: lại gần người được chọn, đổi người thì lướt ngang qua các đỉnh núi
  S.z += ((S.sel ? 1 : 0) - S.z) * Math.min(1, dt * 5.2); if (Math.abs((S.sel ? 1 : 0) - S.z) < 0.004) S.z = S.sel ? 1 : 0; if (S.sel) { const g = NUI[S.sel], q = S.z < 0.06 ? 1 : Math.min(1, dt * 5.6); S.f[0] += (g[0] - S.f[0]) * q; S.f[1] += (g[1] - S.f[1]) * q; }
  const e = S.z * S.z * (3 - 2 * S.z), k = 1 + (CAN - 1) * e, px = S.f[0] + (DICH[0] - S.f[0]) * e, py = S.f[1] + (DICH[1] - S.f[1]) * e, X = x => px + (x - S.f[0]) * k, Y = y => py + (y - S.f[1]) * k, im = art('olu_nui');
  ctx.fillStyle = '#e4ded1'; ctx.fillRect(0, 0, W, H); if (!im) { chuMuc(ctx, 'Đang mở tranh…', W / 2, H / 2, 22); return button(ctx, 'Quay lại', 28, H - 70, 170, 50, onBack, { size: 16 }); }
  ctx.save(); ctx.imageSmoothingQuality = 'high'; const x0 = X(0), y0 = Y(0), w = W * k, h = H * k; ctx.drawImage(im, x0, y0, w, h); if (x0 > 0) { ctx.save(); ctx.translate(x0 * 2, 0); ctx.scale(-1, 1); ctx.drawImage(im, x0, y0, w, h); ctx.restore(); } if (x0 + w < W) { ctx.save(); ctx.translate((x0 + w) * 2, 0); ctx.scale(-1, 1); ctx.drawImage(im, x0, y0, w, h); ctx.restore(); }
  // hạc bay xa xa, sương trôi quanh lưng núi
  { const hc = skImg('dt_hac'); if (hc) { const fw = hc.width / 4, fh = hc.height / 2; for (let i = 0; i < 5; i++) { const u = (t * 0.021 + i * 0.045 + (i > 2 ? 0.42 : 0)) % 1, x = W * 1.12 - u * W * 1.3, y = 150 + (i % 3) * 22 + (i > 2 ? 46 : 0) + Math.sin(t * 0.8 + i) * 7, f = Math.floor(t * 7 + i * 2.3) % 8, z = (0.2 + (i % 3) * 0.035) * k; ctx.globalAlpha = 0.82 * (1 - e * 0.5); ctx.drawImage(hc, (f % 4) * fw, (f >> 2) * fh, fw, fh, X(x) - fw * z / 2, Y(y) - fh * z / 2, fw * z, fh * z); } } }
  for (let i = 0; i < 7; i++) { const x = ((i * 211 + t * (7 + i % 3 * 4)) % (W + 520)) - 260; suong(ctx, X(x), Y(612 + (i * 37) % 86), (430 + (i % 3) * 110) * k, (92 + (i % 2) * 40) * k, 0.62); } ctx.restore();
  // sáu người: ai đứng xa vẽ trước; lại gần một người thì những người kia mờ đi
  for (const c of XA_GAN) { const [nx, ny] = NUI[c], sx = X(nx), sy = Y(ny), on = S.sel === c; if ((!on && e > 0.34) || sx < -260 || sx > W + 260) continue; hero(ctx, c, sx, sy, CAO * k, null, !on || e < 0.5); }
  if (e < 0.98) {   // nhìn toàn cảnh
    const a = Math.max(0, 1 - e * 2.2); ctx.save(); ctx.globalAlpha = a; chuMuc(ctx, 'Chọn nhân vật', W / 2, 62, 40); chuMuc(ctx, 'Chạm vào một người để lại gần, xem chỉ số và bộ chiêu', W / 2, 94, 17, '#5a4438');
    for (const c of SAU) { const [nx, ny] = NUI[c], sx = X(nx), sy = Y(ny), C = OL_CLASSES[c], mw = 164, hv = !S.sel && Math.abs(input.mouse.x - sx) < 84 && input.mouse.y > sy - 200 && input.mouse.y < sy + 80; ctx.fillStyle = hv ? 'rgba(70,34,20,0.94)' : 'rgba(26,20,18,0.84)'; ctx.beginPath(); ctx.roundRect(sx - mw / 2, sy + 22, mw, 54, 10); ctx.fill(); ctx.strokeStyle = rgb(C.col, hv ? 1 : 0.7); ctx.lineWidth = hv ? 2.5 : 1.5; ctx.stroke(); txt(ctx, C.name, sx, sy + 45, 20, rgb(C.col), { align: 'center', bold: true, max: mw - 12 }); txt(ctx, C.who, sx, sy + 65, 14.5, '#f3e9d6', { align: 'center', max: mw - 12 });
      if (!S.sel) ui.buttons.push({ x: sx - 86, y: sy - 196, w: 172, h: 276, onClick: () => { S.sel = c; S.f = [...NUI[c]]; } }); }
    ctx.restore(); if (!S.sel) button(ctx, 'Quay lại', 28, H - 70, 170, 50, onBack, { size: 16 });
  }
  const p = Math.max(0, Math.min(1, (S.z - 0.5) / 0.5)); if (!S.sel || p <= 0) return;
  // lại gần: vai trò và chỉ số bên trái, bộ chiêu bên phải
  const C = OL_CLASSES[S.sel], off = (1 - p) * 70, i0 = SAU.indexOf(S.sel), qua = d => { S.sel = SAU[(i0 + d + 6) % 6]; }; ctx.save(); ctx.globalAlpha = p;
  { const x = 28 - off; panel(ctx, x, 84, 348, 470, { alpha: 0.9 }); txt(ctx, C.name, x + 24, 132, 31, rgb(C.col), { bold: true }); txt(ctx, C.who, x + 24, 158, 17, '#ffe9c0', { bold: true }); txt(ctx, `${ROLE[ROLE_OF[S.sel]].name} · ${isMelee(S.sel) ? 'cận chiến' : 'tầm xa'}`, x + 24, 182, 15.5, '#ffe28a', { bold: true }); wrap(ctx, C.desc, x + 24, 210, 300, 15.5, 21, INK); bars(ctx, S.sel, x + 24, 330, 300); const hh = OL_SECT[OL_HOME[S.sel]]; txt(ctx, `Tông môn: ${hh ? hh[0] : ''}`, x + 24, 504, 15, INK); txt(ctx, 'Cấp 10 chọn tu chính đạo hoặc ma đạo', x + 24, 530, 14.5, '#d9a8ff', { max: 304 }); }
  { const x = W - 376 + off, L = OL_SKILLS[S.sel]; panel(ctx, x, 84, 348, 470, { alpha: 0.9 }); txt(ctx, 'Bộ chiêu chính đạo', x + 24, 124, 20, GOLD, { bold: true }); txt(ctx, '+9 bí kỹ từ cấp 30', x + 330, 122, 12.5, DIM, { align: 'right' }); const L9 = L.slice(0, 9), g = 420 / L9.length; L9.forEach((s, i) => { const yy = 138 + i * Math.min(46, g); ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.beginPath(); ctx.roundRect(x + 14, yy, 320, Math.min(41, g - 5), 7); ctx.fill(); const cy = yy + Math.min(41, g - 5) / 2 + 5; txt(ctx, `${i + 1}`, x + 32, cy, 16, '#ffd98a', { align: 'center', bold: true }); txt(ctx, s.name, x + 50, cy, 15.5, INK, { max: 206 }); txt(ctx, `cấp ${s.lv}`, x + 322, cy, 14, DIM, { align: 'right' }); }); }
  button(ctx, '◀ Xem cả sáu người', 28 - off, 24, 230, 46, () => { S.sel = null; }, { size: 16 }); button(ctx, '◀', W / 2 - 236, 372, 56, 72, () => qua(-1), { size: 24 }); button(ctx, '▶', W / 2 + 180, 372, 56, 72, () => qua(1), { size: 24 });
  const nm = S.nm || ''; button(ctx, nm ? `Tên: ${nm}  ✎` : '✎  Đặt tên nhân vật', W / 2 - 320, H - 78, 300, 56, () => askName(nm, v => { S.nm = v; }), { size: 18 }); button(ctx, 'VÀO GAME', W / 2 + 20, H - 78, 300, 56, () => { if (!S.nm) return askName('', v => { S.nm = v; onDone(S.sel, v); }); onDone(S.sel, S.nm); }, { primary: true, size: 22 }); ctx.restore();
}
function wrap(ctx, s, x, y, w, sz, lh, col) { ctx.font = `${sz}px sans-serif`; let l = '', k = 0; for (const q of tach(s)) { const n = l ? l + ' ' + q : q; if (ctx.measureText(n).width > w && l) { txt(ctx, l, x, y + k++ * lh, sz, col); l = q; } else l = n; } if (l) txt(ctx, l, x, y + k * lh, sz, col); }
