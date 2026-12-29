// Giao diện: HUD, hội thoại, thông báo Hệ thống, bảng Hệ thống, bản đồ, màn tiêu đề.
import { W, H, assets, input, bus, gfx, keymap, KEY_ACTIONS } from './core.js?v=562033';
import { audio } from './sfx.js?v=562033';
import { CHARACTERS, SPEAKERS, ITEMS } from './data.js?v=562033';
import './quest.js?v=562033';
import { atlases } from './entities.js?v=562033';
import './combat.js?v=562033';
import './pets.js?v=562033';
import { label as stamp } from './nhe.js?v=562033';
import { tach, PHONG, NGU, dich } from './olngu.js?v=562033';

export const FONT = PHONG + '"Palatino Linotype","Book Antiqua",Georgia,"Times New Roman",serif';
const GOLD = '#d9b56a', INK = '#f3e9d2', DIM = '#b9ab8e';

export const ui = { hideMenu: (() => { try { return localStorage.getItem('tld_hide_menu') === '1'; } catch (e) { return false; } })(), hideQuest: (() => { try { return localStorage.getItem('tld_hide_q') === '1'; } catch (e) { return false; } })(), guide: (() => { try { return localStorage.getItem('tld_guide') !== '0'; } catch (e) { return true; } })(), menu: null, skipping: false, buttons: [], toasts: [], notes: [], scroll: 0, branch: 0, pickSlot: null, quiz: null, clipY: null, dialog: null, panel: null, tab: 0, map: false, hideSkills: (() => { try { return localStorage.getItem('tld_hide_skills') === '1'; } catch (e) { return false; } })() };

function font(sz, bold) { return `${bold ? 'bold ' : ''}${sz}px ${FONT}`; }
function text(ctx, s, x, y, sz = 16, col = INK, opt = {}) {
  ctx.font = font(sz, opt.bold); ctx.textAlign = opt.align || 'left'; ctx.textBaseline = 'alphabetic';
  if (opt.shadow !== false) { ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillText(s, x + 1, y + 2); }
  ctx.fillStyle = col; ctx.fillText(s, x, y); ctx.textAlign = 'left';
}
function wrap(ctx, s, maxW, sz) {
  ctx.font = font(sz); const words = tach(s), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}
function img(ctx, name, x, y, w, h) { const im = assets.img[name]; if (im) ctx.drawImage(im, x, y, w, h); }
function panelBox(ctx, x, y, w, h, a = 0.78) {
  const r = assets.img['uk/uk_row']; if (r && h <= 120) { ctx.save(); ctx.globalAlpha *= Math.min(1, a + 0.15); slice3(ctx, r, x, y, w, h, 0.5); ctx.restore(); return; }
  ctx.fillStyle = `rgba(18,14,10,${a})`; ctx.strokeStyle = GOLD; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill(); ctx.stroke();
}

// bộ giao diện đồng nhất (ChatGPT vẽ): gỗ sơn mài đỏ nâu + viền vàng chạm mây, có chiều sâu 3D
const UK = n => assets.img['uk/uk_' + n];
// kéo giãn 3 khúc theo chiều ngang: giữ nguyên hai đầu chạm trổ
export function slice3(ctx, im, x, y, w, h, capK = 0.6) {
  const sh = im.height, sw = im.width, cs = Math.min(sw * 0.45, sh * capK), cd = Math.min(w / 2, cs * h / sh);
  ctx.drawImage(im, 0, 0, cs, sh, x, y, cd, h); ctx.drawImage(im, sw - cs, 0, cs, sh, x + w - cd, y, cd, h);
  if (w - 2 * cd > 0) ctx.drawImage(im, cs, 0, sw - 2 * cs, sh, x + cd, y, w - 2 * cd, h);
}
// kéo giãn 9 khúc: bốn góc giữ nguyên tỉ lệ
export function slice9(ctx, im, x, y, w, h, cx, cy, k = 1) {
  const sw = im.width, sh = im.height, dx = cx * k, dy = cy * k, mw = sw - 2 * cx, mh = sh - 2 * cy, dw = w - 2 * dx, dh = h - 2 * dy;
  const P = [[0, cx, 0, dx], [cx, mw, dx, dw], [sw - cx, cx, w - dx, dx]], Q = [[0, cy, 0, dy], [cy, mh, dy, dh], [sh - cy, cy, h - dy, dy]];
  for (const [sx, ssw, ddx, ddw] of P) for (const [sy, ssh, ddy, ddh] of Q) if (ddw > 0 && ddh > 0) ctx.drawImage(im, sx, sy, ssw, ssh, x + ddx, y + ddy, ddw, ddh);
}
export function button(ctx, label, x, y, w, h, onClick, opts = {}) {
  const hov = input.mouse.x > x && input.mouse.x < x + w && input.mouse.y > y && input.mouse.y < y + h;
  const skin = opts.tab ? UK(opts.primary ? 'tab_on' : 'tab') : UK(opts.primary ? 'btn_on' : 'btn');
  // chữ dài hơn phần lòng nút: dùng khung trơn để hoa văn hai đầu không đè lên chữ
  let flat = !!opts.tron; if (!flat && skin && !opts.tab && h >= 16) { ctx.font = `bold ${opts.size || 17}px ${FONT}`; flat = ctx.measureText(label).width > w - h * 1.2; }
  if (flat) {
    ctx.save(); if (opts.disabled) ctx.globalAlpha = 0.55; const g = ctx.createLinearGradient(0, y, 0, y + h), P = opts.primary; g.addColorStop(0, P ? (hov ? '#c8392a' : '#ab2a1e') : hov ? '#6b4526' : '#4f321b'); g.addColorStop(1, P ? '#5c0f0a' : '#23150b'); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x + 1, y + 1, w - 2, h - 2, Math.min(9, h * 0.3)); ctx.fill(); ctx.strokeStyle = opts.danger ? '#e65a50' : '#c99a45'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.strokeStyle = 'rgba(255,232,170,0.22)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(x + 3.5, y + 3.5, w - 7, h - 7, Math.min(7, h * 0.24)); ctx.stroke(); ctx.restore();
  } else if (skin && h >= 16) {
    const ck = opts.tab ? 0.4 : 0.6; ctx.save(); if (opts.disabled) ctx.globalAlpha = 0.55; slice3(ctx, skin, x, y, w, h, ck);
    if (hov && !opts.disabled) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.18; slice3(ctx, skin, x, y, w, h, ck); }
    if (opts.danger) { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.strokeStyle = 'rgba(230,90,80,0.8)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(x + 2, y + 2, w - 4, h - 4, 6); ctx.stroke(); }
    ctx.restore();
  } else {
  ctx.fillStyle = opts.primary ? (hov ? '#a8344a' : '#8a2a3d') : (hov ? 'rgba(80,60,35,0.95)' : 'rgba(40,30,20,0.9)');
  ctx.strokeStyle = opts.disabled ? '#6b5d45' : opts.danger ? '#d0605a' : GOLD; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 6); ctx.fill(); ctx.stroke(); }
  text(ctx, label, x + w / 2, y + h / 2 + 6, opts.size || 17, opts.disabled ? '#8d806a' : opts.col || INK, { align: 'center', bold: true, max: w - 4 });
  if (!opts.disabled && !(ui.clipY && (y < ui.clipY[0] || y + h > ui.clipY[1]))) ui.buttons.push({ x, y, w, h, onClick });
}
export function handleClicks() {
  if (!input.mouse.clicked || ui.dialog) return false;
  for (let i = ui.buttons.length - 1; i >= 0; i--) {
    const b = ui.buttons[i], m = input.mouse;
    if (m.x > b.x && m.x < b.x + b.w && m.y > b.y && m.y < b.y + b.h) { bus.emit('sfx', 'click'); b.onClick(); input.mouse.clicked = false; return true; }
  }
  return false;
}

// dòng thông báo nhỏ (nhặt vật phẩm, học công pháp...)
export function note(msg, col = [243, 233, 210]) { ui.notes.push({ msg, col, t0: performance.now() }); if (ui.notes.length > 6) ui.notes.shift(); }
export function drawNotes(ctx) {
  const now = performance.now(); ui.notes = ui.notes.filter(n => now - n.t0 < 3800); if (ui.olMenu) return; const y0 = gfx.touch ? H - 332 : H - 238;   // lưới chức năng đang mở thì nhường chỗ; điện thoại thì nằm trên nút di chuyển
  ui.notes.forEach((n, i) => {
    const age = (now - n.t0) / 1000, a = Math.min(1, age * 5, (3.8 - age) * 1.5), k = ui.notes.length - 1 - i;
    const y = y0 - k * 24 - Math.max(0, 0.2 - age) * 60;
    ctx.save(); ctx.globalAlpha = a; ctx.font = font(14, true); const w = ctx.measureText(n.msg).width + 26;
    ctx.fillStyle = 'rgba(14,10,8,0.62)'; ctx.beginPath(); ctx.roundRect(16, y - 16, w, 22, 5); ctx.fill();
    ctx.fillStyle = `rgb(${n.col.join(',')})`; ctx.fillRect(16, y - 16, 3, 22);
    text(ctx, n.msg, 28, y, 14, `rgb(${n.col.map(v => Math.min(255, v + 30)).join(',')})`, { bold: true });
    ctx.restore();
  });
}
// bảng chọn (Truyền Tống Trận...)
export function drawMenu(ctx, game) {
  const m = ui.menu; if (!m) return;
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H);
  const w = 720, n = m.items.length, rowH = 44, h = 130 + Math.ceil(n / 2) * rowH, x = W / 2 - w / 2, y = H / 2 - h / 2;
  panelBox(ctx, x, y, w, h, 0.93);
  text(ctx, m.title, x + 30, y + 40, 22, GOLD, { bold: true });
  if (m.hint) fitText(ctx, m.hint, x + 30, y + 66, 13, DIM, w - 60);
  m.items.forEach((it, i) => {
    const bx = x + 30 + (i % 2) * ((w - 70) / 2 + 10), by = y + 84 + Math.floor(i / 2) * rowH, bw = (w - 70) / 2;
    button(ctx, it.label, bx, by, bw, 36, it.onPick, { size: 15, primary: !it.done });
    text(ctx, it.sub, bx + bw - 8, by + 34, 10, '#e8d7b0', { align: 'right' });
  });
  text(ctx, 'Nhấp để chọn · Esc đóng', W / 2, y + h - 14, 12, DIM, { align: 'center' });
}
export function toast(msg, sys = true) { if (sys) bus.emit('sfx', 'ding'); ui.toasts.push({ msg, sys, t: 0 }); if (ui.toasts.length > 4) ui.toasts.shift(); }

export function portrait(ctx, charId, x, y, size, frame = 'ui_b_1', tint = null) {
  const ch = CHARACTERS[charId], ink = frame === 'diamond_ink';
  if (ink) img(ctx, frame, x - size / 2, y - size * 0.5, size, size * 390 / 355);
  else img(ctx, frame, x - size / 2, y - size / 2, size, size * 263 / 247);
  // khung kim cương: tâm và bán kính lòng khung đo theo ảnh khung
  const cy = ink ? y + size * 0.01 : y + size * 0.015, r = size * (ink ? 0.355 : 0.37);
  ctx.save(); ctx.beginPath();
  ctx.moveTo(x, cy - r); ctx.lineTo(x + r, cy); ctx.lineTo(x, cy + r); ctx.lineTo(x - r, cy); ctx.closePath(); ctx.clip();
  const g = ctx.createRadialGradient(x, cy - r * 0.2, 0, x, cy, r); g.addColorStop(0, '#5a4630'); g.addColorStop(1, '#221a12');
  ctx.fillStyle = g; ctx.fillRect(x - r, cy - r, r * 2, r * 2);
  const pim = ch && !tint && ch.portrait && assets.img[ch.portrait];
  if (pim) { ctx.imageSmoothingQuality = 'high'; ctx.drawImage(pim, x - r * 1.02, cy - r * 0.9, r * 2.04, r * 2.04); }
  else if (ch && atlases[ch.atlas]) atlases[ch.atlas].portrait(ctx, x, cy + r * 0.12, r * 2.05, tint || ch.tint);
  else { img(ctx, 'ic_lotus', x - r * 0.9, cy - r * 0.9, r * 1.8, r * 1.8); }
  ctx.restore();
}

// biểu tượng đan dược (ảnh Gemini ui_dan: 8 ô 128px), không có ảnh thì vẽ bình đan
globalThis.__drawDan = (...a) => drawDan(...a);
export function drawDan(ctx, id, x, y, sz) {
  const it = ITEMS[id], im = assets.img['ui_dan'];
  if (im && it && it.ic != null) { ctx.drawImage(im, it.ic * 128, 0, 128, 128, x - sz / 2, y - sz / 2, sz, sz); return; }
  ctx.fillStyle = `rgb(${it.col.join(',')})`; ctx.strokeStyle = '#2a1408'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(x, y + 3, sz * 0.22, sz * 0.24, 0, 0, 7); ctx.fill(); ctx.stroke();
}

export function drawToasts(ctx, y0 = 96, step = 40, only = 0) {   // only: đang mở bảng, chỉ hiện dòng mới nhất ở mép trên trong chốc lát
  // thông báo Hệ thống
  ui.toasts = ui.toasts.filter(t => t.t < 4.5); const end = only ? 2.4 : 4.5;
  (only ? ui.toasts.slice(-only).filter(t => t.t < end) : ui.toasts).forEach((t, i) => {
    const a = Math.min(1, t.t * 4, (end - t.t) * 2);
    ctx.globalAlpha = a;
    const y = y0 + i * step;
    ctx.font = font(16); const w = ctx.measureText(t.msg).width + 60;
    panelBox(ctx, W / 2 - w / 2, y, w, 32, only ? 0.97 : 0.8);
    text(ctx, (t.sys ? '◈ ' : '') + t.msg, W / 2, y + 22, 16, t.sys ? '#ffe7a8' : INK, { align: 'center' });
    ctx.globalAlpha = 1;
  });
}

export function drawPrompt(ctx, game, x, y, label, key = 'E') {
  const [sx, sy] = game.scene.toScreen(x, y);
  ctx.font = font(15); const w = ctx.measureText(label).width + (key ? 46 : 28);
  panelBox(ctx, sx - w / 2, sy - 16, w, 30, 0.8);
  if (key) { text(ctx, key, sx - w / 2 + 16, sy + 5, 15, GOLD, { bold: true }); text(ctx, label, sx - w / 2 + 32, sy + 5, 15); if (key.length === 1 && !ui.panel) ui.buttons.push({ x: sx - w / 2 - 6, y: sy - 24, w: w + 12, h: 46, onClick: () => { input.pressed.add(key.toLowerCase()); } }); }   // chạm thẳng vào dòng nhắc cũng được
  else text(ctx, label, sx, sy + 5, 15, INK, { align: 'center' });
}

export function drawLabel(ctx, game, x, y, label, col = INK) {
  const [sx, sy] = game.scene.toScreen(x, y); if (sx < -160 || sx > W + 160 || sy < -20 || sy > H + 30) return;
  stamp(ctx, label, sx, sy, { font: font(14, true), sz: 14, col, shadow: [1, 2, 'rgba(0,0,0,0.65)'], align: 'center' });
}

// ---------------- hội thoại ----------------
// Dòng thoại có thể là mảng [người nói, lời, kiểu] hoặc đối tượng lấy từ file kịch bản JSON.
const trCau = s => !s ? '' : NGU === 'vi' ? s : '\u2060' + dich(s);   // tiếng khác: dịch trọn câu trước rồi mới hiện dần từng chữ
export function normLine(l) {
  if (Array.isArray(l)) return { who: l[0], text: trCau(l[1]), type: l[2] || (l[0] === null ? 'system' : l[0] === 'narrator' ? 'narration' : 'dialogue'), nm: l[3] };
  const who = l.speaker in SPEAKERS ? SPEAKERS[l.speaker] : l.speaker;
  let type = l.type || 'dialogue';
  if (who === 'narrator') type = 'narration';
  if (who === null && type === 'dialogue') type = 'system';
  return { who, text: trCau(l.text), type, form: l.form, id: l.id };
}
export function startDialog(lines, done, ask) { ui.dialog = { lines: lines.map(normLine), i: 0, t: 0, done, ask }; }
// lựa chọn ở câu cuối (nhiệm vụ Online): ask = [{ tx, fn }]
const askRects = d => d.ask.map((_, i) => ({ x: W / 2 - 330, y: H - 206 - (d.ask.length - i) * 58, w: 660, h: 50 }));
const asking = d => d.ask && d.i === d.lines.length - 1 && d.t * 60 >= d.lines[d.i].text.length;
function advance(d) { d.i++; d.t = 0; bus.emit('sfx', 'blip'); if (d.i >= d.lines.length) { ui.dialog = null; d.done && d.done(); } }
export function updateDialog(dt) {
  const d = ui.dialog; if (!d) return;
  d.t += dt;
  const L = d.lines[d.i], line = L.text;
  const m = input.mouse, sr = SKIP_RECT, onl = isOnline();
  // Bản Online không có nút Bỏ qua: chạm để đọc tiếp
  // Bỏ qua (Esc / nút): kết thúc ngay đoạn hội thoại đang mở như mọi game, không tua nhanh cả cảnh phim
  if (!onl && (input.hit('escape') || (m.clicked && m.x > sr.x && m.x < sr.x + sr.w && m.y > sr.y && m.y < sr.y + sr.h))) { m.clicked = false; bus.emit('sfx', 'click');
    if (!ui.ffwd) { ui.ffwd = { t0: performance.now() }; bus.emit('ffwd_start'); return; }
    ui.skipScene = true; ui.dialog = null; d.done && d.done(); return; }
  // đang tua nhanh: hiện trọn câu rồi tự sang câu sau
  if (ui.ffwd) { if (L.type === 'sfx' ? d.t > 0.3 : d.t > 0.45) advance(d); return; }
  if (asking(d)) { const R = askRects(d); let k = -1; if (m.clicked) k = R.findIndex(r => m.x > r.x && m.x < r.x + r.w && m.y > r.y && m.y < r.y + r.h); d.ask.forEach((o, i) => { if (input.hit(String(i + 1))) k = i; });
    if (k >= 0) { m.clicked = false; const o = d.ask[k]; ui.dialog = null; bus.emit('sfx', 'ding'); if (o.fn) o.fn(); } return; }
  const adv = input.hit('e') || input.hit(' ') || input.hit('enter') || input.mouse.clicked;
  if (L.type === 'sfx') { if (d.t > (line ? 1.0 : 0.55) || (adv && d.t > 0.25)) advance(d); return; }
  if (adv) {
    if (d.t * 60 < line.length) d.t = 999;
    else advance(d);
  }
}
function speakerName(L) {
  if (L.nm) return L.nm;
  if (L.who === null) return 'Hệ thống';
  const ch = CHARACTERS[L.who];
  let n = ch ? ch.name : (L.who || '');
  if (L.who === 'tadiem' && L.form === 'soul') n += ' · linh hồn';
  return n;
}
const SKIP_RECT = { x: W - 300, y: H - 236, w: 156, h: 36 };
const isOnline = () => !!(globalThis.__tldGame && globalThis.__tldGame.state && globalThis.__tldGame.state.online);
function drawSkip(ctx) {
  const r = SKIP_RECT;
  img(ctx, 'ui_a_5', r.x, r.y, r.w, r.h);
  text(ctx, ui.ffwd ? 'Bỏ hẳn  ⏭' : 'Bỏ qua  ▶▶', r.x + r.w / 2, r.y + 23, 14, INK, { align: 'center', bold: true });
  text(ctx, ui.ffwd ? 'Esc · đang tua ×5' : 'Esc', r.x + r.w + 8, r.y + 23, 12, ui.ffwd ? '#ffd27a' : DIM);
}
export function drawDialog(ctx) {
  const d = ui.dialog; if (!d) return;
  if (!isOnline()) drawSkip(ctx);
  const L = d.lines[d.i], line = L.text, who = L.who;
  const shown = line.slice(0, Math.floor(d.t * 60));
  if (L.type === 'sfx') {
    if (!line) return;
    // chữ hiệu ứng kiểu truyện tranh, bật ra giữa màn hình
    const k = Math.min(1, d.t / 0.14), sc = 0.6 + 0.4 * k + Math.max(0, 0.15 - Math.abs(d.t - 0.14)) * 2;
    const big = line.length <= 4 ? 88 : 62;
    ctx.save(); ctx.translate(W / 2, H * 0.42); ctx.scale(sc, sc); ctx.rotate(-0.06);
    ctx.font = `bold ${big}px ${FONT}`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.globalAlpha = Math.min(1, (1.0 - d.t) * 4 + 0.2);
    ctx.lineWidth = 14; ctx.strokeStyle = '#1a0d08'; ctx.strokeText(line, 0, 0);
    const g = ctx.createLinearGradient(0, -big, 0, 10); g.addColorStop(0, '#fff3c4'); g.addColorStop(1, '#e8a43c');
    ctx.fillStyle = g; ctx.fillText(line, 0, 0); ctx.restore();
    return;
  }
  if (L.type === 'narration') {
    const g = ctx.createLinearGradient(0, H - 210, 0, H); g.addColorStop(0, 'rgba(8,5,4,0)'); g.addColorStop(0.35, 'rgba(8,5,4,0.82)'); g.addColorStop(1, 'rgba(8,5,4,0.92)');
    ctx.fillStyle = g; ctx.fillRect(0, H - 210, W, 210);
    ctx.font = `italic 18px ${FONT}`;
    wrap(ctx, shown, W - 360, 18).forEach((l, i) => { ctx.font = `italic 18px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillText(l, W / 2 + 1, H - 104 + i * 26 + 2); ctx.fillStyle = '#efe3c8'; ctx.fillText(l, W / 2, H - 104 + i * 26); ctx.textAlign = 'left'; });
    if (d.t * 60 >= line.length) text(ctx, 'E / Space', W - 60, H - 26, 13, DIM, { align: 'right' });
    return;
  }
  const sys = L.type === 'system', thought = L.type === 'thought';
  const x = 120, y = H - 186, w = W - 240, h = 166;
  img(ctx, sys ? 'ui_b_7' : 'ui_a_6', x, y, w, h);
  const pw = who === 'tadiem' && L.form === 'vanson' ? 'tadiem_vs' : who === 'tadiem' && L.form === 'canminh' ? 'tadiem_cm' : who === 'tadiem' && L.form === 'quanhung' ? 'tadiem_qh' : who;
  // chân dung lớn, cố định bên trái khung thoại, nhô lên trên mép khung
  if (!sys) portrait(ctx, pw, x + 96, y + 46, 200, who === 'tadiem' ? 'diamond_ink' : 'ui_b_1', L.form === 'soul' ? 'rgba(90,200,255,0.55)' : null);
  else portrait(ctx, null, x + 96, y + 46, 200, 'ui_b_1');
  const tx = x + 214;
  text(ctx, speakerName(L) + (thought ? '  (suy nghĩ)' : ''), tx, y + 50, 19, sys ? '#9fe6ff' : GOLD, { bold: true });
  const col = sys ? '#cfefff' : thought ? '#cfe3ff' : INK;
  const lines = wrap(ctx, shown, w - 300, 17);
  lines.forEach((l, i) => {
    if (thought) { ctx.font = `italic 17px ${FONT}`; ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillText(l, tx + 1, y + 82 + i * 24); ctx.fillStyle = col; ctx.fillText(l, tx, y + 80 + i * 24); }
    else text(ctx, l, tx, y + 80 + i * 24, 17, col);
  });
  if (asking(d)) askRects(d).forEach((r, i) => { const hot = input.mouse.x > r.x && input.mouse.x < r.x + r.w && input.mouse.y > r.y && input.mouse.y < r.y + r.h;
    ctx.fillStyle = hot ? 'rgba(92,58,22,0.97)' : 'rgba(34,22,13,0.96)'; ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 10); ctx.fill(); ctx.strokeStyle = GOLD; ctx.lineWidth = hot ? 2.5 : 1.5; ctx.stroke();
    text(ctx, `${i + 1}`, r.x + 28, r.y + 32, 18, GOLD, { align: 'center', bold: true }); text(ctx, d.ask[i].tx, r.x + 54, r.y + 32, 17, INK, { bold: true }); });
  else if (d.t * 60 >= line.length) { const bob = Math.sin(performance.now() / 180) * 4; img(ctx, 'ui_a_8', x + w - 96, y + h - 54 + bob, 30, 23); text(ctx, 'E / Space', x + w - 104, y + h - 36, 12, DIM, { align: 'right' }); }
}

// chữ dài quá thì thu nhỏ cỡ chữ cho vừa khung (không tràn ra ngoài bảng)
function fitText(ctx, s, x, y, sz, col, maxW, bold = false) {
  let z = sz; ctx.font = font(z, bold);
  while (z > 10 && ctx.measureText(s).width > maxW) { z -= 0.5; ctx.font = font(z, bold); }
  if (ctx.measureText(s).width > maxW) { while (s.length > 4 && ctx.measureText(s + '…').width > maxW) s = s.slice(0, -1); s += '…'; }
  text(ctx, s, x, y, z, col, { bold });
}
// khung giao diện chung (Gemini, cùng bộ với bảng Trang bị): nền 1280×720, biển tiêu đề giữa, dải tab, ô nội dung tối
export function frame2(ctx, title, onClose) {
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H);
  const fr = UK('frame'), pl = UK('plaque'), cl = UK('close');
  if (fr) {
    slice9(ctx, fr, 48, 34, W - 96, H - 52, 250, 190, 0.62);
    if (pl) ctx.drawImage(pl, 640 - 200, 8, 400, 400 * pl.height / pl.width);
    text(ctx, title, 640, 8 + 200 * pl.height / pl.width + 8, 22, '#ffe7a8', { align: 'center', bold: true });
    if (onClose) { if (cl) ctx.drawImage(cl, 1196, 22, 52, 52); ui.buttons.push({ x: 1196, y: 22, w: 52, h: 52, onClick: onClose }); }
  } else {
  if (assets.img.ui_panel2) ctx.drawImage(assets.img.ui_panel2, 0, 0, W, H); else img(ctx, 'ui_b_0', 140, 70, 1000, 570);
  text(ctx, title, 640, 58, 22, '#5a2a12', { align: 'center', bold: true, shadow: false });
  if (onClose) button(ctx, '✕', 1210, 26, 40, 40, onClose, { size: 16 }); }
}

// ---------------- tiêu đề ----------------
export function drawTitle(ctx, hasSave, onNew, onContinue, onHero, heroName, menu) {
  const t = performance.now() / 1000;
  // ảnh bìa người dùng gửi, trôi chậm
  const bg = assets.img.title_bg, k = Math.max(W / bg.width, H / bg.height) * 1.06;
  const ox = Math.sin(t * 0.07) * 18, oy = -Math.min(bg.height * k - H, 140) * (0.25 + 0.15 * Math.sin(t * 0.05));
  ctx.drawImage(bg, W - bg.width * k + 20 + ox, oy, bg.width * k, bg.height * k);
  // phủ tối viền để chữ dễ đọc
  let g = ctx.createLinearGradient(0, 0, 0, 160); g.addColorStop(0, 'rgba(10,4,12,0.6)'); g.addColorStop(1, 'rgba(10,4,12,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 160);
  g = ctx.createLinearGradient(0, 0, 620, 0); g.addColorStop(0, 'rgba(10,4,12,0.9)'); g.addColorStop(0.6, 'rgba(10,4,12,0.55)'); g.addColorStop(1, 'rgba(10,4,12,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 620, H);
  g = ctx.createLinearGradient(0, H - 120, 0, H); g.addColorStop(0, 'rgba(10,4,12,0)'); g.addColorStop(1, 'rgba(10,4,12,0.8)');
  ctx.fillStyle = g; ctx.fillRect(0, H - 120, W, 120);
  // logo
  const lg = assets.img.logo_title, lw = 440, lh = lw * lg.height / lg.width, a = Math.min(1, t * 0.8);
  ctx.save(); ctx.globalAlpha = a; ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 22;
  ctx.drawImage(lg, 40, 60 + Math.sin(t * 1.2) * 3, lw, lh); ctx.restore();
  text(ctx, 'Hệ thống · Vạn giới · Nguyên điểm', 40 + lw / 2, 60 + lh + 30, 17, '#f4dfae', { align: 'center' });
  // menu dọc bên trái, dùng khung UI của bộ giao diện
  const mx = 110, my = 330;
  const item = (label, y, fn, on = true, primary = false) => {
    const hov = on && input.mouse.x > mx && input.mouse.x < mx + 300 && input.mouse.y > y && input.mouse.y < y + 54;
    ctx.save(); if (!on) ctx.globalAlpha = 0.45; if (hov) ctx.filter = 'brightness(1.25)';
    img(ctx, primary ? 'ui_b_2' : 'ui_a_5', mx + (hov ? 8 : 0), y - (primary ? 6 : 0), 300, primary ? 66 : 54);
    ctx.restore();
    text(ctx, label, mx + 150 + (hov ? 8 : 0), y + 34, 21, on ? (hov || primary ? '#ffe7a8' : INK) : DIM, { align: 'center', bold: true });
    if (on) ui.buttons.push({ x: mx, y, w: 300, h: 54, onClick: fn });
  };
  if (menu) {   // trang Online: chỉ các nút được truyền vào
    menu.forEach(([label, fn, primary], i) => item(label, my - 10 + (i ? 66 + (i - 1) * 60 : 0), fn, true, !!primary));
    text(ctx, 'Bản Online', 70, H - 30, 14, '#e8d6ad');
    text(ctx, `Âm thanh: ${audio.muted ? 'tắt' : 'bật'} (N)`, W - 30, H - 30, 14, '#e8d6ad', { align: 'right' });
    return;
  }
  item('Chơi mới', my - 10, onNew, true, true);
  item('Tiếp tục', my + 56, onContinue, hasSave);
  item('Nhân vật: ' + (heroName || 'Tạ Diệm'), my + 116, onHero || (() => {}), hasSave && !!onHero);
  item('Thư mục lưu', my + 176, () => { ui.saves = { mode: 'load' }; });
  item(ui.showKeys ? 'Ẩn hướng dẫn' : 'Hướng dẫn phím', my + 236, () => { ui.showKeys = !ui.showKeys; });
  item('Cài phím', my + 296, () => { ui.keys = {}; ui.showKeys = false; });
  if (ui.showKeys) {
    const px = 460, py = 330;
    img(ctx, 'ui_a_6', px, py, 520, 330);
    const keys = [['WASD', 'Di chuyển'], ['J · chuột', 'Quyền cước'], ['Space', 'Né'], ['L', 'Niết Bàn Chỉ'], ['E', 'Nói chuyện'], ['Esc', 'Bỏ qua hội thoại'], ['Biểu tượng cuộn', 'Lưu trữ'], ['Tab', 'Hệ thống'], ['M', 'Bản đồ'], ['H', 'Ẩn chiêu thức'], ['N', 'Âm thanh']];
    keys.forEach(([kk, v], i) => {
      const col = i % 2, row = Math.floor(i / 2);
      text(ctx, kk, px + 60 + col * 230, py + 70 + row * 42, 15, GOLD, { bold: true });
      text(ctx, v, px + 150 + col * 230, py + 70 + row * 42, 15, INK);
    });
  }
  text(ctx, 'Bản chơi thử · Chương 1–15', 70, H - 30, 14, '#e8d6ad');
  text(ctx, `Âm thanh: ${audio.muted ? 'tắt' : 'bật'} (N)`, W - 30, H - 30, 14, '#e8d6ad', { align: 'right' });
}

// ---------------- cài phím ----------------
export function drawKeys(ctx, game) {
  ui.buttons = [];
  const x = 140, y = 50, w = 1000, h = 620;
  frame2(ctx, 'Cài phím', () => { ui.keys = null; input.capture = null; });
  const wait = ui.keys && ui.keys.wait;
  text(ctx, wait ? 'Bấm phím mới cho: ' + (KEY_ACTIONS.find(a => a[0] === wait) || [, ''])[1] + '  (Esc để hủy)' : 'Nhấp vào một ô rồi bấm phím muốn dùng. Phím trùng sẽ được gỡ khỏi hành động cũ.', W / 2, y + 156, 15, wait ? '#ffd27a' : GOLD, { align: 'center' });
  const cols = 3, cw = 286, rh = 34, gx = x + 74, gy = y + 176;
  KEY_ACTIONS.forEach(([act, name], i) => {
    const cx = gx + (i % cols) * (cw + 10), cy = gy + Math.floor(i / cols) * (rh + 4);
    const on = wait === act, k = keymap.of(act), changed = k !== act;
    ctx.fillStyle = on ? 'rgba(255,200,110,0.28)' : 'rgba(20,12,8,0.55)'; ctx.strokeStyle = on ? '#ffd27a' : changed ? '#9fe0a8' : 'rgba(220,190,120,0.45)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(cx, cy, cw, rh, 6); ctx.fill(); ctx.stroke();
    text(ctx, name, cx + 12, cy + 23, 14, INK);
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.roundRect(cx + cw - 96, cy + 5, 86, rh - 10, 5); ctx.fill();
    text(ctx, on ? '…' : keymap.label(k), cx + cw - 53, cy + 23, 14, changed ? '#bff5c4' : '#ffe7a8', { align: 'center', bold: true });
    ui.buttons.push({ x: cx, y: cy, w: cw, h: rh, onClick: () => {
      ui.keys = { wait: act };
      input.capture = raw => { if (raw !== 'escape') { keymap.set(act, raw); toast(name + ': ' + keymap.label(raw), false); } ui.keys = {}; };
    } });
  });
  button(ctx, 'Khôi phục mặc định', W / 2 - 110, y + h - 92, 220, 38, () => { keymap.reset(); toast('Đã khôi phục phím mặc định', false); }, { size: 15 });
  text(ctx, isOnline() ? 'Chuột trái: đánh thường · Chuột phải: đi, nói chuyện, tới đánh quái' : 'Phím số 1–7 và chuột vẫn dùng được như cũ.', W / 2, y + h - 30, 13, DIM, { align: 'center' });
}

