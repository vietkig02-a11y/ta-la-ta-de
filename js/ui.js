// Giao diện: HUD, hội thoại, thông báo Hệ thống, bảng Hệ thống, bản đồ, màn tiêu đề.
import { drawSectPanel } from './sect.js?v=302278';
import { W, H, assets, input, bus, keymap, KEY_ACTIONS, gfx } from './core.js?v=302278';
import { audio, toggleMute } from './sfx.js?v=302278';
import { heroCls, CLS_STATS, CHARACTERS, SKILLS, QUESTS, SCENES, REALMS, SPEAKERS, realmName, fmtPts, CM_RANKS, realmHp, realmAtk, REALM_RULE, SIDE, SIDE_KEYS, ITEMS, SIDE_MAX, sideCost, storyReserve, skillBonus, SKILL_STATS, sideOk, sideClsName, SIDE_CLS } from './data.js?v=302278';
import { currentQuest, listSlots, SLOTS } from './quest.js?v=302278';
import { atlases } from './entities.js?v=302278';
import { DIFF, DIFF_NAME, setDiff, STATUS, drawStatusIcons } from './combat.js?v=302278';
import { drawEquip } from './equip.js?v=302278';
import { drawArenaPanel } from './arena.js?v=302278';
import { drawPvpPanel } from './pvp.js?v=302278';
import { drawBCPanel } from './bicanh.js?v=302278';
import { drawCDPanel } from './chedo.js?v=302278';
import { drawTDCPanel } from './dienkich.js?v=302278';
import { drawDQPanel } from './doiquyet.js?v=302278';
import { drawVGPanel } from './vangioi.js?v=302278';
import { drawDaoPanel, drawSheetUI } from './dao.js?v=302278';
import { drawPetPanel } from './pets.js?v=302278';
import { label as stamp } from './nhe.js?v=302278';
import { tach, PHONG, NGU, dich } from './olngu.js?v=302278';

export const FONT = PHONG + '"Palatino Linotype","Book Antiqua",Georgia,"Times New Roman",serif';
const GOLD = '#d9b56a', INK = '#f3e9d2', DIM = '#b9ab8e';

export const ui = { hideMenu: (() => { try { return localStorage.getItem('tld_hide_menu') === '1'; } catch (e) { return false; } })(), hideQuest: (() => { try { return localStorage.getItem('tld_hide_q') === '1'; } catch (e) { return false; } })(), guide: (() => { try { return localStorage.getItem('tld_guide') !== '0'; } catch (e) { return true; } })(), menu: null, skipping: false, buttons: [], toasts: [], notes: [], scroll: 0, branch: 0, pickSlot: null, quiz: null, clipY: null, dialog: null, panel: null, tab: 0, map: false, hideSkills: (() => { try { return localStorage.getItem('tld_hide_skills') === '1'; } catch (e) { return false; } })() };

// thẻ kĩ năng xám / mờ: tạo sẵn một lần thay vì ctx.filter mỗi khung hình
const cardCache = new Map();
function cardVariant(src, mode) {
  const k = mode + (src.src || src.width + 'x' + src.height) + (src._id || (src._id = Math.random()));
  if (cardCache.has(k)) return cardCache.get(k);
  const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const g = c.getContext('2d');
  g.filter = mode === 'off' ? 'grayscale(1) brightness(0.45)' : 'saturate(0.3) brightness(0.7)'; g.drawImage(src, 0, 0);
  cardCache.set(k, c); return c;
}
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
export const WP_ORDER = ['kiem', 'dao', 'thuong', 'cung', 'phien', 'tien', 'chuy', 'con', 'trao', 'cam'];
export function skIcon(ctx, id, x, y, sz, ring) {
  const im = assets.img['ic_' + id];
  if (!im) { const wi = WP_ORDER.indexOf(String(id).replace(/^w[up]_/, '')), ws = assets.img.wp_icons; if (wi < 0 || !ws || !/^w[up]_/.test(id)) return false;
    ctx.save(); ctx.fillStyle = 'rgba(20,14,10,0.9)'; ctx.beginPath(); ctx.arc(x + sz / 2, y + sz / 2, sz / 2, 0, 7); ctx.fill(); ctx.clip(); ctx.drawImage(ws, (wi % 5) * 128, Math.floor(wi / 5) * 128, 128, 128, x + sz * 0.06, y + sz * 0.06, sz * 0.88, sz * 0.88); ctx.restore();
    ctx.strokeStyle = ring || GOLD; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + sz / 2, y + sz / 2, sz / 2, 0, 7); ctx.stroke(); return true; }
  ctx.save(); ctx.beginPath(); ctx.arc(x + sz / 2, y + sz / 2, sz / 2, 0, 7); ctx.clip(); ctx.drawImage(im, x, y, sz, sz); ctx.restore();
  ctx.strokeStyle = ring || GOLD; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + sz / 2, y + sz / 2, sz / 2, 0, 7); ctx.stroke(); return true;
}
function img(ctx, name, x, y, w, h) { const im = assets.img[name]; if (im) ctx.drawImage(im, x, y, w, h); }
function panelBox(ctx, x, y, w, h, a = 0.78) {
  const r = assets.img['uk/uk_row']; if (r && h <= 120) { ctx.save(); ctx.globalAlpha = Math.min(1, a + 0.15); slice3(ctx, r, x, y, w, h, 0.5); ctx.restore(); return; }
  ctx.fillStyle = `rgba(18,14,10,${a})`; ctx.strokeStyle = GOLD; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill(); ctx.stroke();
}
function bar(ctx, x, y, w, h, k, col, label) {
  ctx.fillStyle = 'rgba(10,8,6,0.85)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
  ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x + 2, y + 2, Math.max(0, (w - 4) * k), h - 4, (h - 4) / 2); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.stroke();
  if (label) text(ctx, label, x + w / 2, y + h - 4, h - 4, '#fff', { align: 'center' });
}
// thanh máu/chân khí dùng khung trang trí trong bộ giao diện
function obar(ctx, name, x, y, w, h, k, label) {
  img(ctx, name, x, y, w, h);
  const ix = x + w * 0.085, iw = w * 0.83, iy = y + h * 0.27, ih = h * 0.46;
  ctx.fillStyle = 'rgba(14,10,8,0.82)';
  ctx.fillRect(ix + iw * Math.max(0, Math.min(1, k)), iy, iw * (1 - Math.max(0, Math.min(1, k))), ih);
  if (label) text(ctx, label, x + w / 2, y + h / 2 + 5, 13, '#fff', { align: 'center', bold: true });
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
  let flat = !!opts.tron; if (!flat && skin && window.__OL_ONLY && !opts.tab && h >= 16) { ctx.font = `bold ${opts.size || 17}px ${FONT}`; flat = ctx.measureText(label).width > w - h * 1.2; }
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

// tên cảnh giới đang hiển thị: ở Càn Minh là cấp Thần Quyền của thân thể nguyên chủ
function realmLabel(game) {
  const st = game.state;
  if (game.scene && game.scene.def.world === 'canminh' && st.cm) return `Thần Quyền · ${CM_RANKS[st.cm.tq]} (LV${st.cm.tq})`;
  if (game.scene && game.scene.def.world === 'quanhung') return realmName(((st.qh && st.qh.realm) || 3) - 1) + ' · thân Quần Hùng';
  return realmName(st.realm);
}
// dòng thông báo nhỏ (nhặt vật phẩm, học công pháp...)
export function note(msg, col = [243, 233, 210]) { ui.notes.push({ msg, col, t0: performance.now() }); if (ui.notes.length > 6) ui.notes.shift(); }
export function drawNotes(ctx) {
  const now = performance.now(); ui.notes = ui.notes.filter(n => now - n.t0 < 3800);
  ui.notes.forEach((n, i) => {
    const age = (now - n.t0) / 1000, a = Math.min(1, age * 5, (3.8 - age) * 1.5), k = ui.notes.length - 1 - i;
    const y = H - 238 - k * 24 - Math.max(0, 0.2 - age) * 60;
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
// ô câu đố ở bia đá
export function drawQuiz(ctx, game) {
  const q = ui.quiz; if (!q) return;
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(0, 0, W, H);
  const w = 760, x = W / 2 - w / 2, lines = wrap(ctx, q.q, w - 80, 20), h = 150 + lines.length * 28 + q.opts.length * 52, y = H / 2 - h / 2;
  panelBox(ctx, x, y, w, h, 0.92);
  text(ctx, q.title, x + 30, y + 38, 22, GOLD, { bold: true }); text(ctx, q.step, x + w - 30, y + 38, 15, DIM, { align: 'right' });
  lines.forEach((l, i) => text(ctx, l, x + 40, y + 82 + i * 28, 20, INK));
  const oy = y + 100 + lines.length * 28;
  q.opts.forEach((o, i) => button(ctx, `${i + 1}.  ${o}`, x + 60, oy + i * 52, w - 120, 42, () => q.pick(i), { size: 17 }));
  text(ctx, 'Bấm 1–4 hoặc nhấp chuột để trả lời · sai sẽ khởi động cơ quan · Esc bỏ qua', W / 2, y + h - 16, 13, DIM, { align: 'center' });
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
  const pim = ch && !tint && ((ch.latePortrait && globalThis.__tldLate && globalThis.__tldLate(ch) && assets.img[ch.latePortrait]) || (ch.portrait && assets.img[ch.portrait]));
  if (pim) { ctx.imageSmoothingQuality = 'high'; ctx.drawImage(pim, x - r * 1.02, cy - r * 0.9, r * 2.04, r * 2.04); }
  else if (ch && (atlases[ch.atlas] || atlases[ch.fb])) (atlases[ch.atlas] || atlases[ch.fb]).portrait(ctx, x, cy + r * 0.12, r * 2.05, tint || ch.tint);
  else { img(ctx, 'ic_lotus', x - r * 0.9, cy - r * 0.9, r * 1.8, r * 1.8); }
  ctx.restore();
}

// ---------------- HUD ----------------
export function drawHUD(ctx, game) {
  const st = game.state;
  if (game.cutscene) { drawToasts(ctx); drawNotes(ctx); return; }
  if (!st.flags.system_on) { drawQuest(ctx, game, 12); drawToasts(ctx); drawNotes(ctx); return; }
  if (game.freeRoam) {
    const n = (game.chests || []).length;
    button(ctx, `Tiếp tục cốt truyện ▶  (còn ${n} rương · Enter)`, W / 2 - 170, 104, 340, 38, () => { game.freeRoam.done = true; }, { primary: true, size: 14 });
    if (input.hit('enter')) game.freeRoam.done = true;
  }
  const reveal = Math.min(1, (game.hudT || 9) / 1.2);
  ctx.save(); ctx.globalAlpha = reveal; if (reveal < 1) ctx.translate(0, (1 - reveal) * 30);
  drawMinimap(ctx, game);
  drawQuest(ctx, game, 196);
  hudRest(ctx, game);
  ctx.restore();
  drawToasts(ctx); drawNotes(ctx);
}

// bản đồ nhỏ góc trên phải
function drawMinimap(ctx, game) {
  const sc = game.scene, mini = sc.mini, k = sc.miniK, bw = 210, bh = 162, bx = W - bw - 14, by = 12;
  panelBox(ctx, bx, by, bw, bh, 0.85);
  const ox = bx + (bw - mini.width) / 2, oy = by + 6 + (bh - 34 - mini.height) / 2;
  ctx.save(); ctx.beginPath(); ctx.roundRect(bx + 4, by + 4, bw - 8, bh - 34, 6); ctx.clip();
  ctx.fillStyle = '#16110c'; ctx.fillRect(bx, by, bw, bh);
  ctx.globalAlpha = 0.92; ctx.drawImage(mini, ox, oy); ctx.globalAlpha = 1;
  // khung nhìn của camera
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1;
  ctx.strokeRect(ox + sc.cam.x * k, oy + sc.cam.y * k, W / sc.zoom * k, H / sc.zoom * k);
  const dot = (x, y, col, r = 3) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(ox + x * k, oy + y * k, r, 0, Math.PI * 2); ctx.fill(); };
  for (const e of game.enemies) if (!e.dead) dot(e.x, e.y, e.d.boss ? '#ff5a5a' : '#e0464f', e.d.boss ? 4.5 : 3);
  for (const n of game.npcs) dot(n.x, n.y, '#8fe0a0', 3);
  for (const a of game.allies) dot(a.x, a.y, '#8fb8ff', 3);
  for (const pt of sc.def.portals) dot(pt.x, pt.y, '#c79bff', 3.5);
  const qt = game.questTarget && game.questTarget();
  if (qt) { const pulse = 4 + Math.sin(performance.now() / 200) * 2; ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ox + qt.x * k, oy + qt.y * k, pulse + 2, 0, Math.PI * 2); ctx.stroke(); }
  const p = game.player, v = [[0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7], [1, 0], [0.7, 0.7]][p.dir];
  const px = ox + p.x * k, py = oy + p.y * k, a = Math.atan2(v[1], v[0]);
  ctx.fillStyle = '#ffd36a'; ctx.strokeStyle = '#2a1a0a'; ctx.lineWidth = 1.5; ctx.beginPath();
  ctx.moveTo(px + Math.cos(a) * 7, py + Math.sin(a) * 7); ctx.lineTo(px + Math.cos(a + 2.5) * 5, py + Math.sin(a + 2.5) * 5); ctx.lineTo(px + Math.cos(a - 2.5) * 5, py + Math.sin(a - 2.5) * 5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  text(ctx, sc.def.name, bx + bw / 2, by + bh - 11, 14, INK, { align: 'center', bold: true });
}

export function toggleQuestBar() { ui.hideQuest = !ui.hideQuest; try { localStorage.setItem('tld_hide_q', ui.hideQuest ? '1' : '0'); } catch (e) {} }
function drawQuest(ctx, game, y0) {
  const st = game.state, cq = currentQuest(st);
  if (!cq) return;
  // thanh nhiệm vụ & chỉ đường đã ẩn: chỉ còn một nút nhỏ để mở lại (phím U)
  if (ui.hideQuest) { button(ctx, '◂ Nhiệm vụ (U)', W - 140, y0 + 4, 128, 26, toggleQuestBar, { size: 12 }); return; }
  const lines = wrap(ctx, cq.step.text + (cq.step.count ? ` (${st.counts[cq.step.count]}/${cq.step.of})` : ''), 270, 14);
  const bh = 30 + lines.length * 20;
  ctx.save(); ctx.globalAlpha = 0.93; img(ctx, 'ui_b_7', W - 318, y0 + 26, 304, bh); ctx.restore();
  img(ctx, 'ui_b_2', W - 330, y0 - 4, 332, 50);
  text(ctx, `${cq.q.chapter} · ${cq.q.title}`, W - 164, y0 + 25, 13, '#ffe7a8', { bold: true, align: 'center' });
  lines.forEach((l, i) => { text(ctx, '◆', W - 298, y0 + 60 + i * 20, 11, GOLD); text(ctx, l, W - 282, y0 + 60 + i * 20, 14, INK); });
  // nút chỉ đường: vẽ lối đi phát sáng tới mục tiêu nhiệm vụ (phím Y)
  button(ctx, (ui.guide ? '◉ ' : '○ ') + 'Chỉ đường (Y)', W - 166, y0 + 32 + bh, 150, 28, () => { ui.guide = !ui.guide; }, { size: 13, primary: !!ui.guide });
  button(ctx, 'Ẩn ▸ (U)', W - 262, y0 + 32 + bh, 90, 28, toggleQuestBar, { size: 13 });
}

// dải trạng thái của Tạ Diệm: biểu tượng + giây còn lại, viền vàng = buff, đỏ = debuff
function drawStatusStrip(ctx, a, x, y) {
  if (!a.st2) return;
  const ids = Object.keys(a.st2).filter(id => a.st2[id].t > 0 && STATUS[id]); if (!ids.length) return;
  ids.sort((A, B) => (STATUS[B].buff ? 1 : 0) - (STATUS[A].buff ? 1 : 0));
  const sz = 26; let cx = x;
  for (const id of ids) {
    const S = STATUS[id], s2 = a.st2[id], k = s2.t / s2.dur, c = S.col.join(',');
    ctx.save();
    ctx.fillStyle = 'rgba(14,9,6,0.85)'; ctx.beginPath(); ctx.roundRect(cx, y, sz, sz, 5); ctx.fill();
    ctx.fillStyle = `rgba(${c},0.85)`; ctx.fillRect(cx + 2, y + 2 + (sz - 4) * (1 - k), sz - 4, (sz - 4) * k);
    ctx.strokeStyle = S.buff ? '#ffd76e' : '#ff5a5a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.roundRect(cx, y, sz, sz, 5); ctx.stroke();
    ctx.font = 'bold 13px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#1a0f08'; ctx.fillText(S.g, cx + sz / 2, y + sz / 2 + 1);
    ctx.font = 'bold 10px sans-serif'; ctx.fillStyle = '#fff3d6'; ctx.fillText(Math.ceil(s2.t) + 's', cx + sz / 2, y + sz + 7);
    if (input.mouse && Math.abs(input.mouse.x - cx - sz / 2) < sz / 2 && Math.abs(input.mouse.y - y - sz / 2) < sz / 2) {
      ctx.font = 'bold 13px sans-serif'; const w = ctx.measureText(S.name).width + 14; ctx.fillStyle = 'rgba(14,9,6,0.92)'; ctx.fillRect(cx, y + sz + 14, w, 20); ctx.fillStyle = `rgb(${c})`; ctx.textAlign = 'left'; ctx.fillText(S.name, cx + 7, y + sz + 24);
    }
    ctx.restore(); cx += sz + 5;
  }
}

// biểu tượng đan dược (ảnh Gemini ui_dan: 8 ô 128px), không có ảnh thì vẽ bình đan
globalThis.__drawDan = (...a) => drawDan(...a);
export function drawDan(ctx, id, x, y, sz) {
  const it = ITEMS[id], im = assets.img['ui_dan'];
  if (im && it && it.ic != null) { ctx.drawImage(im, it.ic * 128, 0, 128, 128, x - sz / 2, y - sz / 2, sz, sz); return; }
  ctx.fillStyle = `rgb(${it.col.join(',')})`; ctx.strokeStyle = '#2a1408'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(x, y + 3, sz * 0.22, sz * 0.24, 0, 0, 7); ctx.fill(); ctx.stroke();
}

function hudRest(ctx, game) {
  const p = game.player, st = game.state, sc = game.scene.def;
  // nhân vật: khung kim cương mực, bảng tên, thanh máu và chân khí trang trí
  portrait(ctx, p.hero ? p.heroId : sc.world === 'vanson' ? 'tadiem_vs' : sc.world === 'canminh' ? 'tadiem_cm' : sc.world === 'quanhung' ? 'tadiem_qh' : sc.world === 'chien_than' ? 'tadiem_ct' : 'tadiem', 86, 82, 150, 'diamond_ink');
  const bx0 = 166, bw0 = 268;
  img(ctx, 'ui_a_5', bx0, 12, bw0, 50);
  text(ctx, sc.soul ? 'Tạ Diệm · nhập hồn' : p.hero ? p.hero.name : 'Tạ Diệm', bx0 + bw0 / 2, 44, 18, INK, { bold: true, align: 'center' });
  obar(ctx, 'bar_red', bx0, 62, bw0, 34, p.hp / p.maxHp, `Khí huyết ${Math.ceil(p.hp)} / ${p.maxHp}`);
  obar(ctx, 'ui_a_4', bx0, 94, bw0, 32, p.qi / p.maxQi, `Chân khí ${Math.ceil(p.qi)} / ${p.maxQi}`);
  const ih = p.tqtLv ? 64 : 46;
  if (ui.showRealm) {   // bảng cảnh giới / nguyên điểm dưới thanh máu: ẩn (xem ở Tab › Trang chủ)
  panelBox(ctx, bx0 + 8, 130, bw0 - 16, ih, 0.66);
  text(ctx, realmLabel(game), bx0 + 20, 149, 14, GOLD, { bold: true });
  if (p.tqtLv) text(ctx, sc.world === 'quanhung' ? 'Thái Cực Chân Thiên · LV6 đặc cách' : `Thiên Quan Thủ · hộ thể LV${p.tqtLv}${st.flags.tqt_fused && sc.world !== 'canminh' ? ' · dung hợp' : ''}`, bx0 + 20, 168, 13, '#ffe7a8');
  const py = p.tqtLv ? 187 : 169;
  text(ctx, 'Nguyên điểm', bx0 + 20, py, 13, DIM); text(ctx, fmtPts(st.points), bx0 + bw0 - 20, py, 15, '#9fe6ff', { align: 'right', bold: true });
  }
  drawStatusStrip(ctx, p, bx0 + 10, !ui.showRealm ? 140 : (p.tqtLv ? 187 : 169) + 30);

  // boss
  const boss = game.arena && game.arena.e && !game.arena.e.dead ? game.arena.e : game.enemies.find(e => e.d.boss && !e.dead && !(e.ch && e.ch.hidden));
  if (boss && st.flags.boss_started) {
    const x = W / 2 - 210;
    img(ctx, 'ui_a_5', x, 10, 420, 46);
    text(ctx, boss.dispName || boss.d.name || 'Phan Uy · Con trai vị diện', x + 210, 40, 17, INK, { bold: true, align: 'center' });
    if (boss.ptT > 0) text(ctx, `${boss.ptName} · ${Math.ceil(boss.ptT)}s${boss.btT > 0 ? ' · Biến thân' : ''}`, x + 10, 26, 11, `rgb(${(boss.ptCol || [255, 210, 120]).join(',')})`, { bold: true });
    if (boss.arch) text(ctx, boss.arch.name + (boss.subW ? ' · tiểu thế giới' : ''), x + 410, 26, 11, boss.arch.id === 'atk' ? '#ff9a8a' : boss.arch.id === 'def' ? '#9fd0ff' : boss.arch.id === 'hp' ? '#a8f0a0' : boss.arch.id === 'spd' ? '#9ff0e8' : boss.arch.id === 'phap' ? '#d8a8ff' : '#e8dcc0', { align: 'right', bold: true });
    obar(ctx, 'bar_red', x, 54, 420, 34, boss.hp / boss.maxHp);
    // vạch giai đoạn máu + số máu
    if (boss.d.phases) { ctx.save(); ctx.fillStyle = 'rgba(255,230,160,0.9)'; for (const ph of boss.d.phases.slice(1)) ctx.fillRect(x + 22 + (420 - 44) * ph.hp - 1, 60, 3, 22); ctx.restore(); }
    text(ctx, `${Math.max(0, Math.ceil(boss.hp)).toLocaleString('vi-VN')} / ${Math.round(boss.maxHp).toLocaleString('vi-VN')}`, x + 210, 76, 12, '#fff3d6', { bold: true, align: 'center' });
    drawStatusIcons(ctx, boss, x + 210, boss.d.name ? 100 : 140, 18);
    if (!boss.d.name) {
      obar(ctx, 'ui_a_3', x + 40, 86, 340, 24, boss.shield / 0.9);
      text(ctx, boss.shield > 0 ? `Khí Vận hộ thể −${Math.round(boss.shield * 100)}% sát thương` : 'Khí Vận đã vỡ', x + 210, 124, 13, '#f0cf7a', { align: 'center' });
    }
  }
  // băng rôn tuyệt kĩ boss
  if (game.ultCast && game.ultCast.length) {
    game.ultCast = game.ultCast.filter(u => (u.t -= game.dt || 1 / 60) > 0);
    const u = game.ultCast[game.ultCast.length - 1];
    if (u) {
      const k = Math.min(1, u.t / 0.4, (2.2 - u.t) / 0.25), y = 170, c = u.col.join(',');
      ctx.save(); ctx.globalAlpha = Math.max(0, k);
      const g = ctx.createLinearGradient(W / 2 - 340, 0, W / 2 + 340, 0); g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(0.5, `rgba(20,8,8,0.85)`); g.addColorStop(1, `rgba(${c},0)`);
      ctx.fillStyle = g; ctx.fillRect(W / 2 - 340, y - 30, 680, 60);
      ctx.fillStyle = `rgba(${c},0.9)`; ctx.fillRect(W / 2 - 300, y - 30, 600, 2); ctx.fillRect(W / 2 - 300, y + 28, 600, 2);
      text(ctx, 'TUYỆT KĨ', W / 2, y - 12, 13, `rgb(${c})`, { align: 'center', bold: true });
      text(ctx, u.name, W / 2 + (1 - k) * 40, y + 16, 28, '#ffe7a8', { align: 'center', bold: true });
      ctx.restore();
    }
  }

  // thẻ kỹ năng: chỉ quyền cước và né lúc đầu, các thẻ khác khóa đến khi học
  const L = st.learned, cmw = sc.world === 'canminh';
  const HK = (k, d) => globalThis.__heroKeyName ? globalThis.__heroKeyName(st, k, d, true) : d;
  const HR = p.hero && st.hero && st.hero !== 'tadiem' ? p.hero : null, HCD = globalThis.__heroCD || {};
  // nhân vật khác: đúng 5 ô · 1 nhất thức (K) · 2 nhị thức (L) · 3 tam thức (F) · 4 né · 5 tuyệt kĩ (G); đánh thường J không cần ô
  const cards = HR ? [
    ['hero.k', HK('k', 'Nhất thức'), 'K', true, HR.k && HR.k.art], ['hero.l', HK('l', 'Nhị thức'), 'L', true, HR.l && HR.l.art], ['hero.f', HK('f', 'Tam thức'), 'F', true, HR.f && HR.f.art],
    ['td.dodge', 'Né', 'Space', true, null], ['hero.g', HK('g', 'Tuyệt kĩ'), 'G', true, HR.g && HR.g.art],
  ] : cmw ? [
    ['td.basic', 'Thần Quyền', 'J', true], ['tq.kick', 'Xuyên Đồi', 'K', true], ['td.nbc', 'Niết Bàn', 'L', !!L['td.nbc']],
    ['pt', 'Pháp tướng', 'R', true], ['td.dodge', 'Né', 'Space', true], ['tq.shoulder', 'Thiết Sơn', 'F', true],
  ] : [
    ['td.basic', HK('j', 'Quyền cước'), 'J', true], ['td.hgkc', HK('k', 'Kiếm Chỉ'), 'K', !!L['td.hgkc']], ['td.nbc', HK('l', 'Niết Bàn'), 'L', !!L['td.nbc']],
    st.hero && st.hero !== 'tadiem' ? ['hero.g', HK('g', 'Tuyệt kĩ'), 'G', true] : L['td.tmcl'] ? ['td.tmcl', 'Cực Lạc', 'G', true] : ['pt', 'Pháp tướng', 'R', true], [L['td.khd'] ? 'td.khd' : 'td.dodge', L['td.khd'] ? 'Lướt' : 'Né', 'Space', true],
    sc.world === 'quanhung' ? ['td.tqct', 'Thái Cực', 'F', true] : ['td.tqct', st.flags.tqt_fused ? 'Đỡ·Phản' : 'Đỡ', 'F', !!L['td.tqct']],
  ];
  // thanh chiêu thức nằm sát góc trái dưới, có nút thu gọn (H)
  const cw = HR ? 60 : 70, chh = HR ? 60 : 96, gap = 6, x0 = 22, y0 = H - chh - 30;   // ô chiêu của nhân vật khác gọn hơn (vuông, chỉ có hình)
  if (!ui.hideSkills && ui.branch === 1) { drawBranch2(ctx, game, cw, chh, gap, x0, y0); }
  else if (ui.hideSkills) {
    button(ctx, '▶ Chiêu thức (H)', 18, H - 52, 150, 34, () => { ui.hideSkills = false; try { localStorage.setItem('tld_hide_skills', '0'); } catch (e) {} }, { size: 13 });
  } else {
    const n = cards.length;
    panelBox(ctx, x0 - 10, y0 + chh + 1, n * (cw + gap) + 12, 32, 0.66);
    cards.forEach(([id, label, key, on, hart], i) => {
      const x = x0 + i * (cw + gap);
      const s = id && (id === 'pt' ? { cd: 90 } : HCD[id] || SKILLS[id] || { cd: id === 'tq.kick' ? 1.1 : 2.4, cost: id === 'tq.kick' ? 15 : 22 }), cd = on && id ? (id === 'pt' ? Math.max(0, p.ptCd || 0) : (p.cd[id] || 0)) : 0;
      { const mode = !on ? 'off' : s.cost && p.qi < s.cost ? 'dim' : null, src = assets.img['card_' + (i + 1)];
        if (HR) {   // nhân vật khác: thẻ chiêu vẽ bằng hiệu ứng riêng của nàng, không dùng hình chiêu của Tạ Diệm
          ctx.save(); ctx.fillStyle = 'rgba(24,14,16,0.92)'; ctx.beginPath(); ctx.roundRect(x, y0, cw, chh, 8); ctx.fill();
          ctx.strokeStyle = `rgba(${HR.col.join(',')},0.85)`; ctx.lineWidth = 2; ctx.stroke(); ctx.beginPath(); ctx.roundRect(x + 2, y0 + 2, cw - 4, chh - 4, 7); ctx.clip();
          if (mode) ctx.globalAlpha = 0.45;
          { const ic = id === 'td.dodge' ? null : heroIcon(st.hero, id === 'td.basic' ? 'j' : String(id).replace('hero.', '')); if (ic) ctx.drawImage(ic, x + 3, y0 + 3, cw - 6, chh - 6); else if (hart) { try { drawSheetUI(ctx, hart, x + cw / 2, y0 + chh / 2, cw * 1.05, 0.45, false, 1); } catch (e) {} } else img(ctx, 'ic_lotus', x + 10, y0 + (chh - cw + 20) / 2, cw - 20, cw - 20); }
          ctx.restore();
        } else if (src) ctx.drawImage(mode ? cardVariant(src, mode) : src, x, y0, cw, chh); }
      if (!on) text(ctx, 'Chưa học', x + cw / 2, y0 + chh / 2 + 5, 12, '#d8cdb8', { align: 'center', bold: true });
      if (s && cd > 0 && s.cd) {
        const k = Math.min(1, cd / s.cd);
        ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x + 4, y0 + 4 + (chh - 8) * (1 - k), cw - 8, (chh - 8) * k);
      }
      text(ctx, label, x + cw / 2, y0 + chh + 15, 12, on ? INK : DIM, { align: 'center', bold: true });
      text(ctx, key, x + cw / 2, y0 + chh + 28, 10, GOLD, { align: 'center' });
    });
    // nút thu gọn
    const bx = x0 + n * (cw + gap) + 6;
    button(ctx, '◀', bx, y0 + chh - 34, 34, 34, () => { ui.hideSkills = true; try { localStorage.setItem('tld_hide_skills', '1'); } catch (e) {} }, { size: 15 });
    text(ctx, 'H', bx + 17, y0 + chh + 15, 10, GOLD, { align: 'center' });
    button(ctx, '⇄', bx, y0 + chh - 74, 34, 34, () => { ui.branch = 1; }, { size: 15, primary: Object.keys(st.side || {}).length > 0 });
    text(ctx, 'B', bx + 17, y0 + chh - 80, 10, GOLD, { align: 'center' });
  }
  // nút menu · có thể ẩn cả thanh menu lẫn bảng cảnh giới / nguyên điểm
  const setHideMenu = v => { ui.hideMenu = v; try { localStorage.setItem('tld_hide_menu', v ? '1' : '0'); } catch (e) {} };
  globalThis.__toggleMenu = () => setHideMenu(!ui.hideMenu);
  if (ui.hideMenu) { button(ctx, '▲ Hiện menu', W - 128, H - 44, 112, 30, () => setHideMenu(false), { size: 12 }); }
  else {
  button(ctx, '▼', W - 70 - 8 * 54 - 52, H - 66, 30, 30, () => setHideMenu(true), { size: 13 });
  text(ctx, 'Ẩn', W - 70 - 8 * 54 - 37, H - 22, 10, GOLD, { align: 'center' });
  const mb = [['ic_gate', 'Trang chủ', () => game.goHome()], ['ic_scroll', 'Lưu', () => { ui.saves = { mode: 'save' }; }], ['ic_char', 'Tab', () => openPanel(game, 0)], ['ic_book', '', () => openPanel(game, 1)], ['ic_bag', '', () => openPanel(game, 2)], ['ic_quest', '', () => openPanel(game, 3)], ['ic_map', 'M', () => { ui.map = true; }], ['ic_compass', 'Phím', () => { ui.keys = {}; }], ['ic_settings', 'Cài đặt', () => openPanel(game, 7)]];
  // độ khó (bấm để đổi; có hiệu lực với kẻ địch xuất hiện sau đó)
  button(ctx, 'Độ khó: ' + DIFF_NAME[DIFF.i], W - 170, H - 116, 150, 28, () => { setDiff(DIFF.i + 1); toast('Độ khó: ' + DIFF_NAME[DIFF.i] + (DIFF.i === 3 ? ' · boss có thêm nhiều chiêu ngoài truyện' : ''), false); }, { size: 13, primary: DIFF.i === 3 });
  mb.forEach(([ic, k, fn], i) => {
    const x = W - 70 - (mb.length - 1 - i) * 54, y = H - 74;
    img(ctx, ic, x, y, 50, 50); ui.buttons.push({ x, y, w: 50, h: 50, onClick: fn });
    if (k) text(ctx, k, x + 25, y + 64, 11, GOLD, { align: 'center' });
  });
  }
}

// nhánh 2 của thanh chiêu thức: kỹ năng phụ (Z X C V). Nhấp vào ô để đổi kỹ năng lắp vào.
function sideCard(ctx, id, x, y, w, h, p) {
  const s = SIDE[id];
  const g = ctx.createLinearGradient(x, y, x, y + h);
  if (s) { g.addColorStop(0, `rgba(${s.col.join(',')},0.55)`); g.addColorStop(1, 'rgba(20,12,8,0.92)'); } else { g.addColorStop(0, 'rgba(60,50,40,0.6)'); g.addColorStop(1, 'rgba(20,14,10,0.9)'); }
  ctx.fillStyle = g; ctx.strokeStyle = s && s.ult ? '#ffd27a' : GOLD; ctx.lineWidth = s && s.ult ? 2.5 : 1.5; ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill(); ctx.stroke();
  if (s) {
    const isz = Math.min(w - 16, h * 0.42); if (!skIcon(ctx, id, x + (w - isz) / 2, y + h * 0.35 - isz / 2, isz, s.ult ? '#ffd27a' : `rgb(${s.col.join(',')})`)) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const r = ctx.createRadialGradient(x + w / 2, y + h * 0.38, 2, x + w / 2, y + h * 0.38, w * 0.42); r.addColorStop(0, `rgba(${s.col.join(',')},0.9)`); r.addColorStop(1, `rgba(${s.col.join(',')},0)`); ctx.fillStyle = r; ctx.beginPath(); ctx.arc(x + w / 2, y + h * 0.38, w * 0.42, 0, 7); ctx.fill(); ctx.restore(); }
    const nm = s.short.split(' ');
    nm.forEach((t, i) => text(ctx, t, x + w / 2, y + h * 0.66 + i * 15, 13, INK, { align: 'center', bold: true }));
    const st0 = globalThis.__tldGame && globalThis.__tldGame.state; if (st0 && !sideOk(st0, id)) { ctx.fillStyle = 'rgba(10,6,4,0.62)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill(); text(ctx, '🔒 ' + sideClsName(id), x + w / 2, y + 14, 9, '#ffb0a0', { align: 'center', bold: true, max: w - 4 }); }
    else if (SIDE_CLS[id]) text(ctx, sideClsName(id), x + w / 2, y + 14, 9, '#ffd27a', { align: 'center', max: w - 4 });
    const cd = p && p.cd ? (p.cd['s.' + id] || 0) : 0;
    if (cd > 0) { const k = Math.min(1, cd / s.cd); ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x + 3, y + 3 + (h - 6) * (1 - k), w - 6, (h - 6) * k); text(ctx, cd.toFixed(1), x + w / 2, y + h / 2, 14, '#fff', { align: 'center', bold: true }); }
    else if (p && p.qi < s.cost) { ctx.fillStyle = 'rgba(0,0,30,0.45)'; ctx.fillRect(x + 3, y + 3, w - 6, h - 6); }
  } else text(ctx, 'Trống', x + w / 2, y + h / 2 + 5, 12, DIM, { align: 'center' });
}
function drawBranch2(ctx, game, cw, chh, gap, x0, y0) {
  const st = game.state, p = game.player, slots = st.sideSlots = st.sideSlots || [null, null, null, null], learned = Object.keys(st.side || {}).filter(k => SIDE[k]);
  const n = 4;
  panelBox(ctx, x0 - 10, y0 + chh + 1, n * (cw + gap) + 12, 32, 0.66);
  text(ctx, 'Nhánh 2 · Kĩ năng phụ', x0, y0 - 10, 13, GOLD, { bold: true });
  for (let i = 0; i < n; i++) {
    const x = x0 + i * (cw + gap);
    sideCard(ctx, slots[i], x, y0, cw, chh, p);
    if (ui.pickSlot === i) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(x - 2, y0 - 2, cw + 4, chh + 4); }
    ui.buttons.push({ x, y: y0, w: cw, h: chh, onClick: () => { ui.pickSlot = ui.pickSlot === i ? null : i; } });
    text(ctx, slots[i] ? SIDE[slots[i]].short : '—', x + cw / 2, y0 + chh + 15, 11, slots[i] ? INK : DIM, { align: 'center', bold: true });
    text(ctx, SIDE_KEYS[i], x + cw / 2, y0 + chh + 28, 10, GOLD, { align: 'center' });
  }
  const bx = x0 + n * (cw + gap) + 6;
  button(ctx, '⇄', bx, y0 + chh - 74, 34, 34, () => { ui.branch = 0; ui.pickSlot = null; }, { size: 15 });
  text(ctx, 'B', bx + 17, y0 + chh - 80, 10, GOLD, { align: 'center' });
  button(ctx, '◀', bx, y0 + chh - 34, 34, 34, () => { ui.hideSkills = true; }, { size: 15 });
  // bảng chọn kỹ năng cho ô đang chọn
  if (ui.pickSlot != null) {
    const list = [...learned, null], cols = 5, pw = 70, ph = 86, px = x0, py = y0 - 40 - Math.ceil(list.length / cols) * (ph + 6);
    panelBox(ctx, px - 10, py - 30, cols * (pw + 6) + 14, Math.ceil(list.length / cols) * (ph + 6) + 38, 0.9);
    text(ctx, `Chọn kỹ năng cho ô ${SIDE_KEYS[ui.pickSlot]}${learned.length ? '' : ' · chưa học công pháp phụ nào'}`, px, py - 10, 13, GOLD, { bold: true });
    list.forEach((id, k) => {
      const x = px + (k % cols) * (pw + 6), y = py + Math.floor(k / cols) * (ph + 6);
      sideCard(ctx, id, x, y, pw, ph, null);
      const at = slots.indexOf(id); if (id && at >= 0) text(ctx, SIDE_KEYS[at], x + pw - 10, y + 16, 12, '#ffe08a', { align: 'center', bold: true });
      ui.buttons.push({ x, y, w: pw, h: ph, onClick: () => { const i = ui.pickSlot, old = slots[i]; const j = id ? slots.indexOf(id) : -1; if (j >= 0) slots[j] = old; slots[i] = id; ui.pickSlot = null; } });
    });
  }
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

// ---------------- bảng Hệ thống ----------------
export function openPanel(game, tab) { ui.panel = true; ui.tab = tab; bus.emit('panel_open', tab); }

// biểu tượng chiêu do Gemini vẽ (assets/xpack/nks/hk): hk_<nhân vật>_<phím>, x = biểu tượng hệ tu
export const heroIcon = (id, key) => assets.img[`hk/hk_${id}_${key}`] || (key === 'x' && id === 'nguykhisuong' ? assets.img['hk/hk_nguykhisuong_r'] : null);
function drawIcon(ctx, im, x, y, sz, dim) { if (!im) return false; ctx.save(); if (dim) ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.roundRect(x, y, sz, sz, sz * 0.14); ctx.clip(); ctx.drawImage(im, x, y, sz, sz); ctx.restore(); return true; }
// khung HỆ TU: bảng đầy đủ chỉ số (xanh = mạnh, đỏ = yếu), chữ to dễ đọc
function drawClsBlock(ctx, C, x, y, icon) {
  const h = 150; ctx.fillStyle = `rgba(${C.col.join(',')},0.16)`; ctx.beginPath(); ctx.roundRect(x, y, 860, h, 8); ctx.fill();
  ctx.strokeStyle = `rgba(${C.col.join(',')},0.6)`; ctx.lineWidth = 1.5; ctx.stroke();
  drawIcon(ctx, icon, x + 8, y + 8, 48);
  text(ctx, `Hệ tu · ${C.name}`, x + 66, y + 28, 20, `rgb(${C.col.join(',')})`, { bold: true });
  text(ctx, 'xanh: mạnh hơn bình thường · đỏ: yếu hơn', x + 66, y + 48, 12, DIM);
  const L = CLS_STATS.filter(([k]) => C[k] != null), cols = 4, cw = 212;
  L.forEach(([k, n, hi], i) => { const v = C[k], good = v === 1 ? null : (v > 1) === !!hi, cx2 = x + 12 + (i % cols) * cw, cy2 = y + 74 + Math.floor(i / cols) * 16;
    text(ctx, n, cx2, cy2, 13, '#d8ccb0', { max: 150 }); text(ctx, '×' + v, cx2 + 196, cy2, 13, good == null ? '#bfb49a' : good ? '#8ff09a' : '#ff8f80', { align: 'right', bold: true }); });
  return h;
}
// chiêu của Tạ Diệm có ảnh minh họa mới (Gemini) thay cho hiệu ứng tối; các chiêu còn lại giữ ảnh cũ
const PREFER_SK = new Set(['td_lientram', 'td_ngaquy', 'td_phattien', 'td_baoluan', 'td_hongquang', 'td_nguyenlinh']);
const SIDE_ART = {"luutinh": "sd_luutinh", "thanhanh": "sd_thanhanh", "baoviem": "g_fire", "hanbang": "g_ice", "loiquang": "sd_loiquang", "kimchung": "kimchung", "hapthu": "sd_hapthu", "phonglong": "sd_phonglong", "vanxa": "g_doc", "thienla": "sd_thienla", "huyetsat": "sd_huyetsat", "thanhtam": "sd_thanhtam", "loiquyen": "loiquyen", "tcquyen": "tc_xoay", "tckiem": "tc_kiem", "nguyetnha": "nguyetnha", "bangthuong": "bangthuong", "phongquyen": "phongquyen", "hacdiem": "hacdiem", "thaicuc": "thaicuc", "thienloi": "thienloi", "tinhlac": "tinhlac", "hoalong": "hoalong", "vankiem": "kiemvu", "cuuduong": "sd_cuuduong"};
// phóng to khung nhân vật một lần (nội suy cao + làm nét nhẹ), lưu đệm
const _sharp = new Map();
function sharpFrame(A, dir, fr, k) {
  const id = (A._sid = A._sid || Math.random().toString(36).slice(2)) + ':' + dir + ':' + fr + ':' + k;
  if (_sharp.has(id)) return _sharp.get(id);
  const m = A.m, s = k * (m.res || 1), w = Math.ceil(m.cellW * s), h = Math.ceil(m.cellH * s);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  A.draw(g, 'walk', dir, fr, m.ax * s, m.ay * s, k);
  try { const d = g.getImageData(0, 0, w, h), a = d.data, o = new Uint8ClampedArray(a), K = 0.45;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = (y * w + x) * 4; if (!a[i + 3]) continue;
      for (let c = 0; c < 3; c++) { const C = a[i + c], nb = j => a[j + 3] ? a[j + c] : C; o[i + c] = C * (1 + 4 * K) - K * (nb(i - 4) + nb(i + 4) + nb(i - w * 4) + nb(i + w * 4)); } }
    d.data.set(o); g.putImageData(d, 0, 0); } catch (e) {}
  const r = { cv, ax: m.ax * s, ay: m.ay * s }; _sharp.set(id, r); if (_sharp.size > 64) _sharp.delete(_sharp.keys().next().value); return r;
}
// Trang chủ hệ thống: bố cục theo bảng hệ thống trong truyện (cấp bậc, họ tên, trình độ, kĩ năng, nguyên điểm, số lần vào vạn giới)
const SYS = '#9fe6ff', SYSD = '#5fb8d8';
function sysBox(ctx, x, y, w, h) {
  const g = ctx.createLinearGradient(x, y, x, y + h); g.addColorStop(0, 'rgba(10,40,70,0.88)'); g.addColorStop(1, 'rgba(6,22,44,0.9)');
  ctx.fillStyle = g; ctx.strokeStyle = 'rgba(120,220,255,0.75)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill(); ctx.stroke();
}
// chữ dài quá thì thu nhỏ cỡ chữ cho vừa khung (không tràn ra ngoài bảng)
function fitText(ctx, s, x, y, sz, col, maxW, bold = false) {
  let z = sz; ctx.font = font(z, bold);
  while (z > 10 && ctx.measureText(s).width > maxW) { z -= 0.5; ctx.font = font(z, bold); }
  if (ctx.measureText(s).width > maxW) { while (s.length > 4 && ctx.measureText(s + '…').width > maxW) s = s.slice(0, -1); s += '…'; }
  text(ctx, s, x, y, z, col, { bold });
}
// mục kĩ năng phụ trong bảng Kĩ năng: lắp vào ô Z X C V của nhánh 2
const STAT_NAME = { hp: 'khí huyết', atk: 'công lực', def: 'giảm sát thương', qi: 'chân khí', spd: 'thân pháp' };
export const fmtStat = o => Object.entries(o || {}).filter(([, v]) => v).map(([k, v]) => k === 'qi' ? `+${Math.round(v)} ${STAT_NAME[k]}` : `+${Math.round(v * 1000) / 10}% ${STAT_NAME[k]}`).join(', ');
function drawSideSection(ctx, game, cx, y0) {
  const st = game.state, slots = st.sideSlots = st.sideSlots || [null, null, null, null], all = Object.keys(SIDE), learned = all.filter(k => st.side && st.side[k]);
  const b = skillBonus(st);
  text(ctx, `Nhánh 2 · Kĩ năng phụ (${learned.length}/${all.length})`, cx, y0 + 18, 18, GOLD, { bold: true });
  button(ctx, 'Hiệu ứng là gì?', cx + 700, y0 + 2, 160, 28, () => { ui.stGloss = true; }, { size: 12 });
  text(ctx, `Chỉ số từ chiêu thức: ${fmtStat(b) || 'chưa có'} · Giữ lại ${fmtPts(storyReserve(st))} nguyên điểm cho nhiệm vụ cốt truyện.`, cx, y0 + 38, 12, SYSD);
  let yy = y0 + 50;
  for (const id of all) {
    const s = SIDE[id], lv = (st.side && st.side[id]) || 0, have = lv > 0;
    ctx.fillStyle = have ? 'rgba(40,60,90,0.35)' : 'rgba(40,40,40,0.28)'; ctx.beginPath(); ctx.roundRect(cx, yy, 860, 58, 6); ctx.fill();
    ctx.fillStyle = `rgb(${s.col.join(',')})`; ctx.fillRect(cx, yy, 4, 58);
    // hình mô tả: biểu tượng + hiệu ứng chiêu đang chạy
    ctx.save(); if (!have) ctx.globalAlpha = 0.55; skIcon(ctx, id, cx + 10, yy + 6, 46, s.ult ? '#ffd27a' : `rgb(${s.col.join(',')})`); ctx.restore();
    { const P0 = globalThis.__PFX || {}, pref = PREFER_SK.has(id) && assets.img['sk/sk_' + id], own = pref ? null : SIDE_ART[id] || (s.art && P0[s.art] ? s.art : null), skim = own ? null : assets.img['sk/sk_' + id], art = own || s.fb; ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.beginPath(); ctx.roundRect(cx + 430, yy + 4, 66, 50, 6); ctx.fill(); ctx.clip();
      if (skim) { if (!have) ctx.globalAlpha = 0.6; ctx.drawImage(skim, 0, skim.height * 0.12, skim.width, skim.height * 0.76, cx + 430, yy + 4, 66, 50); }
      else if (art) { try { drawSheetUI(ctx, art, cx + 463, yy + 29, 62, (performance.now() / 1000 + yy * 0.013) % 3, true, have ? 1 : 0.5); } catch (e) {} } ctx.restore(); }
    text(ctx, s.name + (s.ult ? ' · tuyệt kĩ' : '') + (have ? ` · LV${lv}/${SIDE_MAX}` : ' · chưa học'), cx + 66, yy + 24, 16, have ? INK : DIM, { bold: true, max: 360 });
    fitText(ctx, `${s.desc} Mỗi cấp: uy lực +25%, ${fmtStat(s.stat)}. Tốn ${s.cost} chân khí, hồi ${s.cd}s.`, cx + 66, yy + 44, 12, DIM, 358);
    text(ctx, 'ⓘ chi tiết', cx + 424, yy + 24, 11, '#9fe6ff', { align: 'right' });
    { const sid = id, ry = yy; if (!ui.clipY || (ry + 58 > ui.clipY[0] && ry < ui.clipY[1])) ui.buttons.push({ x: cx, y: Math.max(ry, ui.clipY ? ui.clipY[0] : 0), w: 500, h: 58, onClick: () => { ui.sideInfo = sid; } }); }
    // nút học / nâng cấp bằng nguyên điểm
    if (!have) text(ctx, 'Nhặt thần thông', cx + 566, yy + 33, 12, DIM, { align: 'center' });
    else if (lv < SIDE_MAX) { const c = sideCost(id, lv), ok = st.points - c >= storyReserve(st); button(ctx, `Nâng · ${fmtPts(c)}`, cx + 504, yy + 4, 124, 28, () => game.sideUp && game.sideUp(id), { primary: ok, size: 13 }); }
    else text(ctx, 'Tối đa', cx + 566, yy + 22, 13, GOLD, { align: 'center', bold: true });
    // quên chiêu: bấm hai lần để xác nhận, hoàn lại một nửa nguyên điểm đã nâng cấp
    if (have) { const ask = ui.forgetAsk === id; button(ctx, ask ? 'Bấm lần nữa để quên' : '✕ Quên chiêu', cx + 504, yy + 35, 124, 20, () => {
      if (!ask) { ui.forgetAsk = id; return; } ui.forgetAsk = null; game.sideForget && game.sideForget(id); }, { size: 10, danger: true }); }
    if (have) SIDE_KEYS.forEach((k, i) => button(ctx, k, cx + 640 + i * 52, yy + 12, 44, 34, () => { const j = slots.indexOf(id), old = slots[i]; if (j >= 0) slots[j] = old; slots[i] = slots[i] === id ? null : id; }, { primary: slots[i] === id, size: 15 }));
    yy += 64;
  }
  return yy;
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
export function drawPanel(ctx, game) {
  const st = game.state, p = game.player;
  if (ui.tab === 4) { drawEquip(ctx, game); return; }
  const x = 140, y = 70, w = 1000, h = 622;
  const tabs = ['Trang chủ', 'Kĩ năng', 'Túi đồ', 'Nhiệm vụ', 'Trang bị', 'Thiên Kiêu', 'Tu Luyện', 'Cài đặt', 'Linh Sủng', 'Đồ Phổ', 'Tông môn'];
  frame2(ctx, tabs[ui.tab] || 'Hệ thống', () => { ui.panel = null; });
  tabs.forEach((t, i) => button(ctx, t, 168 + i * 86, 98, 84, 36, () => { ui.tab = i; ui.scroll = 0; bus.emit('panel_open', i); }, { primary: ui.tab === i, size: 12, tab: true }));
  if (ui.tab !== 0) text(ctx, `Nguyên điểm: ${fmtPts(st.points)}`, 1188, 166, 15, SYS, { align: 'right', bold: true });
  // vùng nội dung cuộn được (lăn chuột), chữ không tràn khỏi bảng
  if (ui.tab !== ui._lastTab) { ui._lastTab = ui.tab; ui.scroll = 0; }
  const view = ui._view = [y + 140, y + h - 52], scrollable = ui.tab !== 0 && ui.tab !== 5 && ui.tab !== 6 && ui.tab !== 7 && ui.tab !== 8 && ui.tab !== 9 && ui.tab !== 10;
  ui.scroll = scrollable ? Math.min(ui.scroll || 0, ui._maxScroll || 0) : 0;
  const cx = x + 70, cy = y + 156 - (scrollable ? ui.scroll : 0);
  ctx.save();
  if (scrollable) { ctx.beginPath(); ctx.rect(x + 40, view[0], w - 80, view[1] - view[0]); ctx.clip(); ui.clipY = view; }
  ui._contentEnd = cy;
  if (ui.tab === 5) {
    button(ctx, 'Đấu trường', cx + 538, cy - 16, 96, 30, () => { ui.arView = 0; }, { primary: !ui.arView, size: 12 });
    button(ctx, 'Đấu 1 vs 1', cx + 638, cy - 16, 88, 30, () => { ui.arView = 2; }, { primary: ui.arView === 2, size: 12 });
    button(ctx, 'Ngũ Hành', cx + 730, cy - 16, 84, 30, () => { ui.arView = 1; }, { primary: ui.arView === 1, size: 12 });
    button(ctx, 'Vạn Giới', cx + 450, cy - 16, 84, 30, () => { ui.arView = 3; }, { primary: ui.arView === 3, size: 12, col: '#ffcf7a' });
    button(ctx, 'Đối Quyết', cx + 258, cy - 16, 92, 30, () => { ui.arView = 6; }, { primary: ui.arView === 6, size: 12, col: '#ff9a7a' });
    button(ctx, 'Chế độ mới', cx + 354, cy - 16, 92, 30, () => { ui.arView = 4; }, { primary: ui.arView === 4, size: 12, col: '#9fe6ff' });
    button(ctx, 'Diễn Cục', cx + 818, cy - 16, 98, 30, () => { ui.arView = 5; }, { primary: ui.arView === 5, size: 12, col: '#ffb0d8' });
    if (ui.arView === 6) drawDQPanel(ctx, game, cx, cy - 10); else if (ui.arView === 5) drawTDCPanel(ctx, game, cx, cy - 10); else if (ui.arView === 4) drawCDPanel(ctx, game, cx, cy - 10); else if (ui.arView === 3) drawVGPanel(ctx, game, cx, cy - 10); else if (ui.arView === 1) drawBCPanel(ctx, game, cx, cy - 10); else if (ui.arView === 2) drawPvpPanel(ctx, game, cx, cy - 10); else drawArenaPanel(ctx, game, cx, cy - 10);
  } else if (ui.tab === 6) {
    drawDaoPanel(ctx, game, cx, cy - 10);
  } else if (ui.tab === 8) {
    drawPetPanel(ctx, game, cx, cy - 10);
  } else if (ui.tab === 10) {
    drawSectPanel(ctx, game, cx, cy - 10);
  } else if (ui.tab === 9) {
    if (globalThis.__drawCodex) globalThis.__drawCodex(ctx, game, cx, cy - 10);
} else if (ui.tab === 7) {
    drawSettings(ctx, game, cx, cy - 10);
  } else if (ui.tab === 0) {
    img(ctx, 'ui_a_2', cx, cy - 6, 230, 352);
    // nhân vật đang điều khiển (Tạ Diệm: thân thể ở thế giới hiện tại): phóng to sẵn một lần bằng nội suy chất lượng cao + làm nét, đỡ mờ hơn phóng thẳng lúc vẽ
    { const A = p.atlas || atlases.tadiem, fr = Math.floor(performance.now() / 200) % (A.m.anims.walk['0'].n || 1), c = sharpFrame(A, 0, fr, 1.9);
      if (c) ctx.drawImage(c.cv, cx + 115 - c.ax, cy + 318 - c.ay); }
    // ---- bảng bên phải: chia 3 mục theo thứ tự đọc: thân phận & tu vi → hệ thống → chư thiên vạn giới ----
    const X = cx + 262, WW = 598, half = (WW - 8) / 2, rowArt = assets.img['uk/uk_row'], div = assets.img['uk/uk_divider'];
    const card = (x, y, w, h, label, val, col = INK, o = {}) => {
      if (rowArt) { ctx.save(); ctx.globalAlpha = 0.95; slice3(ctx, rowArt, x, y, w, h, 0.45); ctx.restore(); }
      else { ctx.fillStyle = 'rgba(30,20,14,0.8)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 6); ctx.fill(); }
      text(ctx, label, x + 22, y + 16, 11, '#c9b48a');
      text(ctx, val, x + 22, y + h - 9, o.sz || 16, col, { bold: true, max: w - 44 - (o.pad || 0) });
    };
    const head = (y, t, col = GOLD) => { if (div) ctx.drawImage(div, X + WW / 2 - 150, y - 4, 300, 300 * div.height / div.width); text(ctx, t, X, y + 8, 14, col, { bold: true }); };
    const cdc = SKILLS['td.cdc'], lv = st.skills['td.cdc'], next = cdc.levels[lv], L0 = p.realmL;
    let Y = cy - 6;
    head(Y, 'Thân phận · tu vi'); Y += 20;
    card(X, Y, half, 44, 'Họ tên', p.hero ? p.hero.name : 'Tạ Diệm'); card(X + half + 8, Y, half, 44, 'Trình độ', realmLabel(game), '#ffe7a8'); Y += 50;
    card(X, Y, half, 44, 'Khí huyết tối đa', String(p.maxHp), '#ff9a8a'); card(X + half + 8, Y, half, 44, 'Công lực', L0 != null ? '×' + realmAtk(L0).toFixed(2) : '—', '#ffcf7a'); Y += 50;
    { const qh = st.titles && st.titles.quochon === true; card(X, Y, WW, 44, 'Danh xưng', st.titles ? (qh ? 'Quốc Hồn · kỹ năng phòng ngự −90% tiêu hao' + (st.flags.quochon2 ? ', uy năng ×2' : '') : 'Quốc Hồn (chưa mở khóa · ký chủ tự tìm hiểu)') : 'Chưa có', qh ? '#ffe7a8' : DIM, { sz: 14 }); } Y += 56;
    head(Y, 'Hệ thống', SYS); Y += 20;
    card(X, Y, half, 44, 'Cấp bậc hệ thống', `LV${st.sysLv}`, SYS); card(X + half + 8, Y, half, 44, 'Nguyên điểm', fmtPts(st.points), SYS); Y += 50;
    card(X, Y, WW, 44, 'Kĩ năng nắm vững', `Cố Dương Công LV${lv}${lv ? ` (${cdc.levels[lv - 1].tag})` : ''}`, INK, { pad: 90 });
    if (next) button(ctx, '+ Nâng', X + WW - 104, Y + 9, 86, 28, () => game.upgradeCdc(), { size: 13, primary: true }); else text(ctx, 'tối đa', X + WW - 60, Y + 28, 12, DIM, { align: 'center' });
    Y += 56;
    head(Y, 'Chư thiên vạn giới'); Y += 20;
    card(X, Y, 150, 44, 'Số lần tiến vào', String(st.worlds), '#9fe6ff');
    { let msg = 'Đã mở · mỗi lần ngẫu nhiên tìm một thế giới, chi phí tùy thế giới.', col = DIM, btn = null;
      if (st.sysLv < 1) msg = 'Chưa mở · cần thăng cấp hệ thống lên LV1 (mảnh vỡ hệ thống).';
      else if (game.scene.def.world === 'vanson') msg = 'Đang ở thế giới Vân Sơn · hoàn thành thế giới để trở về.';
      else if (game.scene.def.world === 'quanhung') msg = 'Đang ở Quần Hùng · hoàn thành tâm nguyện nguyên chủ để trở về.';
      else if (st.flags.c32_cross && !st.flags.ch33_start) { msg = 'Đã tìm thấy: Quần Hùng thế giới.'; col = SYS; btn = true; }
      card(X + 158, Y, WW - 158, 44, 'Chuyển đổi vạn giới', msg, col, { sz: 13, pad: btn ? 170 : 0 });
      if (btn) button(ctx, 'Xuyên giới · 50 điểm', X + WW - 186, Y + 8, 168, 28, () => { if (st.points < 50) toast('Nguyên điểm không đủ.'); else { ui.panel = false; bus.emit('cross_qh'); } }, { primary: true, size: 12 }); }
    Y += 54;
    if (L0 != null) text(ctx, `Quy tắc tầng: mỗi tầng khí huyết ×${REALM_RULE.hp}, công lực ×${REALM_RULE.atk} · đánh kẻ thấp tầng gây ×${REALM_RULE.up}, đánh kẻ cao tầng chỉ gây ×${REALM_RULE.down}`, X, Y + 4, 11, '#a99878', { max: WW });
  } else if (ui.tab === 1 && p.hero && st.hero && st.hero !== 'tadiem') {
    // nhân vật khác: hệ tu + bộ chiêu thứ nhất (độc quyền) kèm chỉ số; bộ chiêu thứ hai (kĩ năng phụ) ở bên dưới
    const C = heroCls(st), rows = globalThis.__heroKitRows ? globalThis.__heroKitRows(p) : [], O = drawClsBlock(ctx, C, cx, cy - 4, heroIcon(st.hero, 'x')) + 8;
    ui._nrows = rows.length + 3;
    rows.forEach(([n, chips, stt], i) => {
      const yy = cy - 4 + O + i * 58, H = p.hero, key = 'jklfgr'[i];
      ctx.fillStyle = 'rgba(70,28,36,0.75)'; ctx.beginPath(); ctx.roundRect(cx, yy, 860, 52, 6); ctx.fill();
      drawIcon(ctx, heroIcon(st.hero, key), cx + 4, yy + 4, 44);
      text(ctx, n, cx + 58, yy + 21, 17, INK, { bold: true, max: 640 });
      text(ctx, chips.join('   ·   '), cx + 58, yy + 43, 14, '#ffe3b0', { max: 700 });
      text(ctx, stt, cx + 850, yy + 21, 13, '#ffcf7a', { align: 'right' });
    });
  } else if (ui.tab === 1 && game.scene.def.world === 'quanhung') {
    const rows = [
      ['Thái Cực Chân Thiên (thân nguyên chủ)', `LV6 đặc cách · bị động dội lại 40% đòn cận chiến; F dựng khiên thái cực dội lại ${st.flags.quochon ? '200% (Quốc Hồn)' : '100%'}.`, 'Đã học'],
      ['Hoa Gian Kiếm Chỉ', st.flags.qh_hgkc ? `LV${st.skills['td.hgkc'] || 0} · luyện lại ở thân này (K).` : 'Thân này chưa luyện. Cần giai nhân bên cạnh và nguyên điểm.', st.flags.qh_hgkc ? 'Đã học' : 'Chưa học'],
      ['Niết Bàn Chỉ', `LV${st.skills['td.nbc'] || 0} · Pháp tiên đạo khắc vào linh hồn, dùng được ở mọi thế giới (L).`, 'Đã học'],
      ['Thiên Ma Cực Lạc công', st.learned['td.tmcl'] ? 'LV1 · bản đủ. G: kẻ luyện công này mà cảnh giới không cao hơn bị ma công phản phệ.' : 'Bản khuyết hạng Phong, kẹt ở LV0. Cần Ngọc Giác suy diễn.', st.learned['td.tmcl'] ? 'Đã học' : 'Chưa học'],
      ['Thiên Quan Thủ (thế giới chủ)', 'Không dùng được ở thế giới này.', 'Bị phong ấn'],
    ];
    ui._nrows = rows.length;
    rows.forEach(([n, d, stt], i) => {
      const yy = cy - 4 + i * 58, on = stt === 'Đã học';
      ctx.fillStyle = on ? 'rgba(120,40,55,0.45)' : 'rgba(30,24,18,0.6)'; ctx.beginPath(); ctx.roundRect(cx, yy, 860, 50, 6); ctx.fill();
      text(ctx, n, cx + 16, yy + 22, 17, on ? INK : DIM, { bold: true });
      fitText(ctx, d, cx + 16, yy + 42, 12, on ? DIM : '#8d806a', 600);
      text(ctx, stt, cx + 844, yy + 30, 13, on ? '#ffe7a8' : '#8d806a', { align: 'right' });
    });
  } else if (ui.tab === 1 && game.scene.def.world === 'canminh' && st.cm) {
    const cm = st.cm, TQC = { 3: 2, 4: 4 }, TTC = { 2: 2, 3: 3, 4: 4, 5: 5, 6: 6 };
    const rows = [
      ['Thần Quyền (thân thể nguyên chủ)', `LV${cm.tq} · ${CM_RANKS[cm.tq]}. Khí huyết, sức mạnh, nhanh nhẹn theo cấp. J đánh, K Xuyên Đồi Thoái, F Thiết Sơn Kháo.`, TQC[cm.tq + 1] ? 'tq_up' : (cm.tq >= 4 ? 'Thần võ cần cơ duyên' : 'Đã tối đa')],
      ['Thiên Quan Thủ (luyện lại cho thân này)', cm.tqt ? `LV${cm.tqt}: giảm ${Math.round(Math.min(0.7, cm.tqt * 0.11) * 100)}% sát thương phải nhận.${cm.tqt >= 5 ? ' Chặn 85% sát thương đạn súng.' : ''}${st.flags.quochon ? ' Quốc Hồn: chặn 95% đạn.' : ''}` : 'Chưa nhập môn. Phải tự vận công luyện thành (F) mới nâng bằng nguyên điểm được.', cm.tqt && TTC[cm.tqt + 1] ? 'tqt_up' : (cm.tqt ? 'Đã tối đa' : 'Chưa học')],
      ['Niết Bàn Chỉ', `LV${st.skills['td.nbc'] || 0} · Pháp tiên đạo khắc vào linh hồn, dùng được ở mọi thế giới (L).`, 'Đã học'],
      ['Cố Dương Công', 'Công pháp của thân thể ở thế giới chủ. Không dùng được ở thế giới này.', 'Bị phong ấn'],
      ['Thiên Quan Thủ (thế giới chủ)', 'Không dùng được ở thế giới này.', 'Bị phong ấn'],
    ];
    ui._nrows = rows.length;
    rows.forEach(([n, d, stt], i) => {
      const yy = cy - 4 + i * 58, on = !stt.startsWith('Bị') && stt !== 'Chưa học';
      ctx.fillStyle = on ? 'rgba(120,40,55,0.45)' : 'rgba(30,24,18,0.6)'; ctx.beginPath(); ctx.roundRect(cx, yy, 860, 50, 6); ctx.fill();
      text(ctx, n, cx + 16, yy + 22, 17, on ? INK : DIM, { bold: true });
      fitText(ctx, d, cx + 16, yy + 42, 12, on ? DIM : '#8d806a', 610);
      if (stt === 'tq_up') button(ctx, `Thăng LV${cm.tq + 1} (${TQC[cm.tq + 1]} điểm)`, cx + 640, yy + 8, 206, 34, () => game.upgradeTq(), { primary: true, size: 14 });
      else if (stt === 'tqt_up') button(ctx, `Thăng LV${cm.tqt + 1} (${TTC[cm.tqt + 1]} điểm)`, cx + 640, yy + 8, 206, 34, () => game.upgradeCmTqt(), { primary: true, size: 14 });
      else text(ctx, stt, cx + 844, yy + 30, 13, on ? '#ffe7a8' : '#8d806a', { align: 'right' });
    });
  } else if (ui.tab === 1) {
    const L = st.learned, lv = st.skills['td.cdc'], NB = SKILLS['td.nbc'], nlv = st.skills['td.nbc'] || 0;
    const C0 = heroCls(st), O0 = drawClsBlock(ctx, C0, cx, cy - 4, heroIcon('tadiem', 'x')) + 8;
    const rows = [
      ['Quyền cước cơ bản', `Chuỗi 5 đòn quyền cước (J) · sát thương ×${C0.basic} theo hệ tu, đánh lén ×${C0.assassin}.`, 'Đã nắm vững'],
      ['Cố Dương Công', lv ? SKILLS['td.cdc'].levels[lv - 1].desc : 'Bổ thận sinh tinh, có chút công hiệu tráng dương.', `Bị động · LV${lv}`],
      ['Niết Bàn Chỉ', L['td.nbc'] ? `LV${nlv} · Y thuật tiên đạo. Hồi ${NB.levels[nlv].heal} khí huyết, tốn ${NB.cost} chân khí (L).` : 'Truyền thừa tiên đạo trong ngọc điệp Tạ gia (thế giới Vân Sơn).', L['td.nbc'] ? (NB.levels[nlv + 1] ? 'nbc_up' : 'Đã học') : 'Chưa học'],
      (() => { const H = SKILLS['td.hgkc'], hl = st.skills['td.hgkc'] || 0, cur = H.levels[hl - 1];
        if (!L['td.hgkc']) return ['Hoa Gian Kiếm Chỉ', st.flags.c25_book ? 'Đã chọn ở Tàng Kim Lâu. Muốn nhập môn phải ở cạnh giai nhân, chân khí hóa hoa gian chân khí.' : 'Tiên Thiên công pháp do Ôn Đình Quân sáng tạo.', st.flags.c25_book ? 'Chưa nhập môn' : 'Chưa học'];
        return ['Hoa Gian Kiếm Chỉ', `LV${hl}${cur ? ' · ' + cur.move + '. ' + cur.desc : ' · mới nhập môn: hoa gian chân khí (công lực ×1.56), chưa ép ra kiếm mang.'} (K)`, H.levels[hl] ? 'hgkc_up' : 'Đã học']; })(),
      ['Kinh Hồng độn', 'Thân pháp lướt nhanh, né đòn (Space).', L['td.khd'] ? 'Đã học' : 'Chưa học'],
      ['Thiên Quan Thủ', st.tqt ? `Hộ thể LV${st.tqt}: giảm ${Math.round(Math.min(0.7, st.tqt * 0.11) * 100)}% sát thương. F dựng khiên chuông vàng ${(SKILLS['td.tqct'].dur + SKILLS['td.tqct'].durLv * st.tqt).toFixed(2)}s: chặn 70% đòn cận chiến, 85% đạn; đỡ ngay đầu khiên thì phản chấn.` : 'Công pháp phòng thủ của Ma Tình Tông: đỡ đúng lúc để dội ngược sát thương (F). Chưa nhập môn.', st.tqt ? `Bị động · LV${st.tqt}` : L['td.tqct'] ? 'Đã học' : 'Chưa học'],
    ];
    if (st.flags.tqt_fused) { const r = rows.find(x => x[0] === 'Thiên Quan Thủ'); if (r) { r[0] = 'Thiên Quan Thủ · dung hợp Thái Cực'; r[1] = r[1].replace('đỡ ngay đầu khiên thì phản chấn.', 'khiên dội lại 50% lực đánh.'); } }
    if (st.learned['td.tmcl']) rows.shift(), rows.push(['Thiên Ma Cực Lạc công', 'Bản đủ (suy diễn nhờ Ngọc Giác). G: kẻ luyện ma công này mà cảnh giới không cao hơn bị phản phệ, trọng thương.', 'Đã học']);
    // chỉ số mà mỗi chiêu đang cộng cho Tạ Diệm (tăng theo cấp)
    { const SID = { 'Niết Bàn Chỉ': 'td.nbc', 'Hoa Gian Kiếm Chỉ': 'td.hgkc', 'Kinh Hồng độn': 'td.khd', 'Thiên Ma Cực Lạc công': 'td.tmcl' };
      rows.forEach(r => { const id = SID[r[0]] || (r[0].startsWith('Thiên Quan Thủ') ? 'td.tqct' : null); if (!id) return; const lvx = id === 'td.tqct' ? (st.tqt || 0) : (st.skills[id] || 0); if (!(L[id] || (id === 'td.tqct' && lvx))) return; const t = fmtStat(SKILL_STATS[id](lvx)); if (t) r[3] = t; }); }
    ui._nrows = rows.length + 3;
    rows.forEach(([n, d, stt, sb], i) => {
      const yy = cy - 4 + O0 + i * 58, on = stt.startsWith('Đã') || stt.startsWith('Bị') || stt === 'nbc_up' || stt === 'hgkc_up';
      ctx.fillStyle = on ? 'rgba(120,40,55,0.45)' : 'rgba(30,24,18,0.6)'; ctx.beginPath(); ctx.roundRect(cx, yy, 860, 50, 6); ctx.fill();
      const ik = n.startsWith('Hệ tu') ? 'x' : n.startsWith('Quyền cước') ? 'j' : n.startsWith('Hoa Gian') ? 'k' : n.startsWith('Niết Bàn') ? 'l' : n.startsWith('Thiên Quan') ? 'f' : n.startsWith('Thiên Ma') ? 'g' : n.startsWith('Cố Dương') ? 'cdc' : n.startsWith('Kinh Hồng') ? 'khd' : null, hasI = ik && drawIcon(ctx, heroIcon('tadiem', ik), cx + 6, yy + 3, 44, !on), tx = hasI ? cx + 60 : cx + 16;
      text(ctx, n, tx, ik === 'x' ? yy + 19 : yy + 22, ik === 'x' ? 16 : 17, on ? INK : DIM, { bold: true });
      if (sb) { ctx.font = `bold 17px ${FONT}`; text(ctx, '▲ ' + sb, tx + 14 + ctx.measureText(n).width, yy + 21, 12, SYS); }
      if (ik === 'x') { fitText(ctx, 'Mạnh: ' + C0.pros.join(' · '), tx, yy + 36, 11, '#bfe8b0', 700); fitText(ctx, 'Yếu: ' + C0.cons.join(' · '), tx, yy + 48, 11, '#ffaa9a', 700); }
      else fitText(ctx, d, tx, yy + 42, 13, on ? DIM : '#8d806a', hasI ? 566 : 610);
      if (stt === 'nbc_up') button(ctx, `Thăng LV${nlv + 1} (${NB.levels[nlv + 1].cost} điểm)`, cx + 640, yy + 8, 206, 34, () => game.upgradeNbc(), { primary: true, size: 14 });
      else if (stt === 'hgkc_up') { const hl = st.skills['td.hgkc'] || 0; button(ctx, `Thăng LV${hl + 1} (${SKILLS['td.hgkc'].levels[hl].cost} điểm)`, cx + 640, yy + 8, 206, 34, () => game.upgradeHgkc(), { primary: true, size: 14 }); }
      else text(ctx, stt, cx + 844, yy + 30, 13, on ? '#ffe7a8' : '#8d806a', { align: 'right' });
    });
  } else if (ui.tab === 2) {
    // balo: tiền tệ + vật phẩm dùng được
    const bag = st.bag || {};
    text(ctx, 'Balo', cx, cy + 14, 22, INK, { bold: true });
    text(ctx, `Nguyên điểm ${fmtPts(st.points)}  ·  Linh thạch 0  ·  Bạc Vân Sơn 0`, cx + 860, cy + 14, 14, SYS, { align: 'right' });
    text(ctx, 'Q: dùng nhanh Hồi Xuân Đan · I: mở/đóng balo · nhặt đồ: đi ngang qua vật phẩm rơi', cx, cy + 38, 13, DIM);
    const ids = Object.keys(ITEMS);
    ids.forEach((id, k) => {
      const it = ITEMS[id], n = bag[id] || 0, yy = cy + 56 + k * 64;
      ctx.fillStyle = n ? 'rgba(120,40,55,0.4)' : 'rgba(30,24,18,0.55)'; ctx.beginPath(); ctx.roundRect(cx, yy, 860, 56, 6); ctx.fill();
      // bình đan
      const ix = cx + 34, iy = yy + 30;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gl = ctx.createRadialGradient(ix, iy, 2, ix, iy, 28); gl.addColorStop(0, `rgba(${it.col.join(',')},${n ? 0.45 : 0.12})`); gl.addColorStop(1, `rgba(${it.col.join(',')},0)`); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(ix, iy, 28, 0, 7); ctx.fill(); ctx.restore();
      ctx.save(); if (!n) ctx.globalAlpha = 0.45; drawDan(ctx, id, ix, iy, 50); ctx.restore();
      text(ctx, it.name, cx + 70, yy + 24, 17, n ? INK : DIM, { bold: true });
      fitText(ctx, it.desc, cx + 70, yy + 45, 13, DIM, 560);
      text(ctx, '×' + n, cx + 720, yy + 34, 18, n ? '#ffe7a8' : '#8d806a', { align: 'right', bold: true });
      button(ctx, 'Dùng', cx + 740, yy + 10, 100, 36, () => game.useItem && game.useItem(id), { primary: n > 0, disabled: !n, size: 15 });
      ui._contentEnd = yy + 64;
    });
  } else {
    let yy = cy - 6;
    // bỏ qua 10 chương: bấm là đi luôn, không hỏi lại
    { const cn = game.chapterNow ? (game.chapterNow() ?? (game.earlyChapter ? game.earlyChapter() : null)) : null;
      if (cn != null) { button(ctx, `Bỏ qua 10 chương (đang ở ch.${cn})`, cx + 560, yy - 2, 290, 32, () => { ui.panel = null; game.skipChapters(10); }, { size: 13 }); }
      else text(ctx, 'Bỏ qua chương: mở từ chương 17', cx + 850, yy + 16, 12, DIM, { align: 'right' }); }
    for (const q of QUESTS) {
      const done = q.steps.every(s => st.flags[s.flag]), cur = !done && q.steps.some(s => st.flags[s.flag]) || (currentQuest(st) || {}).q === q;
      if (!done && !cur) continue;
      fitText(ctx, `${done ? '✓' : '◆'}  ${q.chapter} · ${q.title}`, cx, yy + 20, 18, done ? '#8fc79a' : '#ffe7a8', 850, true); yy += 30;
      if (!done) for (const s of q.steps) {
        const ok = st.flags[s.flag];
        const ls = wrap(ctx, `${ok ? '✓' : '○'}  ${s.text}${s.count ? ` (${st.counts[s.count]}/${s.of})` : ''}`, 820, 15);
        ls.forEach((l, li) => text(ctx, (li ? '     ' : '') + l, cx + 24, yy + 16 + li * 21, 15, ok ? DIM : INK)); yy += 25 + (ls.length - 1) * 21;
      }
      yy += 8;
    }
    ui._contentEnd = yy;
  }
  if (ui.tab === 1) ui._contentEnd = drawSideSection(ctx, game, cx, cy - 4 + (ui._nrows || 5) * 58 + 16);
  ctx.restore(); ui.clipY = null;
  // thanh cuộn
  const full = ui._contentEnd + (scrollable ? ui.scroll : 0) - (y + 156), vh = view[1] - view[0] - 16;
  ui._maxScroll = scrollable ? Math.max(0, full - vh) : 0;
  if (ui._maxScroll > 0) {
    const tx = x + w - 52, th = view[1] - view[0], kh = Math.max(40, th * vh / full), ky = view[0] + (th - kh) * (ui.scroll / ui._maxScroll);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(tx, view[0], 6, th); ctx.fillStyle = GOLD; ctx.beginPath(); ctx.roundRect(tx - 1, ky, 8, kh, 4); ctx.fill();
    text(ctx, 'Lăn chuột để xem thêm', x + w - 64, view[1] + 14, 12, DIM, { align: 'right' });
  }
  text(ctx, 'Tab / Esc · đóng', 640, 688, 13, DIM, { align: 'center' });
  if (ui.sideInfo && globalThis.__sect) globalThis.__sect.drawSideInfo(ctx, game, ui.sideInfo);
  else if (ui.stGloss && globalThis.__sect) globalThis.__sect.drawStatusGlossary(ctx, game);
}

// ---------------- bản đồ thế giới ----------------
export function drawMap(ctx, game) {
  img(ctx, 'worldmap', 0, 0, W, H);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, 0, W, H);
  img(ctx, 'ui_b_2', W / 2 - 220, 16, 440, 100);
  text(ctx, 'Bản đồ thế giới', W / 2, 74, 26, INK, { align: 'center', bold: true });
  const marks = [['matinh', 470, 470], ['vanson', 860, 360]];
  for (const [id, x, y] of marks) {
    const cur = game.scene.id === id;
    ctx.fillStyle = cur ? '#c43c4f' : '#d9b56a'; ctx.beginPath(); ctx.arc(x, y, cur ? 12 : 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    panelBox(ctx, x - 90, y + 18, 180, 50, 0.8);
    text(ctx, SCENES[id].name, x, y + 40, 17, INK, { align: 'center', bold: true });
    text(ctx, (cur ? 'Bạn đang ở đây · ' : '') + SCENES[id].chapter, x, y + 60, 12, DIM, { align: 'center' });
  }
  panelBox(ctx, W / 2 - 300, H - 70, 600, 40, 0.8);
  text(ctx, 'Đi giữa các thế giới qua Cổng Xuyên Giới. M / Esc · đóng', W / 2, H - 44, 15, INK, { align: 'center' });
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

// ---------------- thư mục lưu ----------------
// ui.saves = { mode: 'save' | 'load' }; game.saveTo(i), game.loadFrom(i), game.exportSave(), game.importSave()
export function drawSaves(ctx, game) {
  const mode = ui.saves.mode, slots = listSlots();
  ui.buttons = [];
  const x = 140, y = 60, w = 1000, h = 600;
  frame2(ctx, mode === 'save' ? 'Lưu trữ' : 'Tải game', () => { ui.saves = null; });
  text(ctx, mode === 'save' ? 'Chọn ô để ghi' : 'Chọn ô để tải', W / 2, 172, 18, '#ffe7a8', { align: 'center', bold: true });
  const cw = 404, chh = 104, gx = x + 86, gy = y + 160;
  for (let i = 0; i < SLOTS; i++) {
    const sx = gx + (i % 2) * (cw + 24), sy = gy + Math.floor(i / 2) * (chh + 14), s = slots[i];
    const hov = input.mouse.x > sx && input.mouse.x < sx + cw && input.mouse.y > sy && input.mouse.y < sy + chh;
    const usable = mode === 'save' || !!s;
    ctx.save(); if (hov && usable) ctx.filter = 'brightness(1.2)'; if (!usable) ctx.globalAlpha = 0.5;
    img(ctx, 'ui_a_6', sx, sy, cw, chh); ctx.restore();
    text(ctx, `Ô ${i + 1}`, sx + 30, sy + 36, 18, GOLD, { bold: true });
    if (s) {
      const m = s.meta || {}, d = new Date(s.time);
      const ts = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
      text(ctx, m.chapter || '', sx + 92, sy + 36, 16, INK, { bold: true });
      text(ctx, `${m.place || ''} · ${m.realm || ''}`, sx + 30, sy + 60, 13, DIM);
      text(ctx, `Nguyên điểm ${m.points || ''}`, sx + 30, sy + 80, 13, '#9fe6ff');
      text(ctx, ts, sx + cw - 30, sy + 60, 13, DIM, { align: 'right' });
    } else text(ctx, 'Trống', sx + 92, sy + 36, 16, DIM);
    if (usable) ui.buttons.push({ x: sx, y: sy, w: cw, h: chh, onClick: () => mode === 'save' ? game.saveTo(i) : game.loadFrom(i) });
  }
  const by = y + h - 92;
  button(ctx, 'Xuất tệp lưu', x + 200, by, 180, 38, () => game.exportSave(), { size: 15, disabled: mode === 'load' && !game.state });
  button(ctx, 'Nhập tệp lưu', x + 400, by, 180, 38, () => game.importSave(), { size: 15 });
  button(ctx, 'Đóng', x + 600, by, 180, 38, () => { ui.saves = null; }, { size: 15, primary: true });
  text(ctx, 'Ô lưu nằm trong trình duyệt này. Xuất tệp để giữ bản lưu ra máy hoặc chuyển sang máy khác.', W / 2, by + 62, 13, DIM, { align: 'center' });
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
  text(ctx, 'Phím số 1–7 và chuột vẫn dùng được như cũ.', W / 2, y + h - 30, 13, DIM, { align: 'center' });
}

// ---------------- Cài đặt ----------------
function drawSettings(ctx, game, x0, y0) {
  const st = game.state, row = (label, y) => text(ctx, label, x0, y + 22, 15, INK, { bold: true });
  text(ctx, 'Cài đặt', x0, y0 + 14, 22, INK, { bold: true });
  let y = y0 + 40;
  row('Âm thanh', y); button(ctx, audio.muted ? 'Đang tắt · bật lên' : 'Đang bật · tắt đi', x0 + 220, y, 220, 32, () => toggleMute(), { size: 13 }); y += 44;
  row('Độ khó', y); button(ctx, 'Độ khó: ' + DIFF_NAME[DIFF.i], x0 + 220, y, 220, 32, () => setDiff(DIFF.i + 1), { size: 13 }); y += 44;
  row('Đồ họa', y); { const M = { auto: 'Tự động', high: 'Cao', low: 'Thấp (mượt)' }, nx = { auto: 'high', high: 'low', low: 'auto' }; button(ctx, `Đồ họa: ${M[gfx.mode]}${gfx.mode === 'auto' ? (gfx.low ? ' · đang thấp' : ' · đang cao') : ''}${gfx.ss > 1 ? ' · nét ' + gfx.ss + '×' : ''}`, x0 + 220, y, 220, 32, () => gfx.set(nx[gfx.mode]), { size: 13 }); text(ctx, 'Thấp: bớt hào quang quái thường, bớt hạt thời tiết/hiệu ứng. Tự động hạ khi máy giật hoặc dùng điện thoại.', x0 + 450, y + 21, 11, DIM, { max: 420 }); } y += 44;
  row('Nhân vật điều khiển', y); { const H0 = globalThis.__heroName ? globalThis.__heroName(st.hero) : (st.hero || 'Tạ Diệm'); button(ctx, 'Nhân vật: ' + H0 + ' · đổi', x0 + 220, y, 260, 32, () => { ui.panel = null; ui.heroSel = { mode: 'game', sel: st.hero || 'tadiem' }; }, { size: 13 });
    text(ctx, 'Đổi ngay, không cần chơi lại. Cốt truyện vẫn của Tạ Diệm.', x0 + 500, y + 21, 12, DIM, { max: 360 }); } y += 44;
  row('Phím điều khiển', y); button(ctx, 'Cài phím', x0 + 220, y, 220, 32, () => { ui.panel = null; ui.keys = {}; }, { size: 13 }); y += 44;
  row('Thế giới', y);
  button(ctx, 'Quay về thế giới ban đầu', x0 + 220, y, 220, 32, () => game.returnMain && game.returnMain(), { primary: true, size: 13 });
  button(ctx, 'Tiếp tục mạch truyện', x0 + 450, y, 200, 32, () => game.continueStory && game.continueStory(), { size: 13 });
  button(ctx, 'Tới Sân Luận Kiếm', x0 + 660, y, 196, 32, () => { if (game.arena || game.pocket || game.pvp) return toast('Rời đấu trường / bí cảnh trước đã.', false); if (game.returnMain) game.returnMain(); ui.panel = null; globalThis.__tldLoadScene('san_luankiem', 'start'); toast('Đã tới Sân Luận Kiếm (bản đồ thử). Cổng phía dưới để về Ma Tình Tông.', false); }, { size: 13 });
  text(ctx, st.freeRoam ? 'Đang tự do ở Ma Tình Tông · mạch truyện tạm dừng' : 'Về Ma Tình Tông (thế giới chính), mạch truyện tạm dừng tới khi bấm tiếp tục.', x0 + 220, y + 50, 12, DIM, { max: 640 }); y += 62;
  row('Thử nghiệm', y);
  button(ctx, 'Nhận quà thử nghiệm', x0 + 220, y, 220, 32, () => game.testGift && game.testGift(), { size: 13 });
  text(ctx, '+1000 nguyên điểm, +300 đá, +60 mỗi loại linh tài, +10 lượt Bảo Khố: thử ngay trang bị, Vạn Đạo, Bảo Khố, Thiên Kiêu.', x0 + 220, y + 50, 12, DIM, { max: 640 }); y += 62;
  row('Lưu trữ', y); button(ctx, 'Lưu game', x0 + 220, y, 140, 32, () => { ui.panel = null; ui.saves = { mode: 'save' }; }, { size: 13 }); button(ctx, 'Về màn tiêu đề', x0 + 370, y, 160, 32, () => game.goHome(), { size: 13 });
  button(ctx, 'Xuất mã lưu', x0 + 545, y, 130, 32, () => globalThis.__sect && globalThis.__sect.openExport(game), { size: 13, primary: true }); button(ctx, 'Nhập mã lưu', x0 + 685, y, 130, 32, () => globalThis.__sect && globalThis.__sect.openImport(game), { size: 13 });
}
