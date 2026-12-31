// ============================================================
// THÔNG BÁO TOÀN SERVER và HỘP XÁC NHẬN dùng chung (bản Online)
//  · serverNews(chữ, { col, tap }): dải chữ chạy ngang mép trên màn hình, xếp hàng, đang mở bảng cũng thấy
//  · askBox({ title, art, lines, btn, fn }): hộp hỏi lại trước khi làm việc không quay lại được
//  · Yêu Đế thế giới: mỗi con mỗi lần chỉ giáng thế ở MỘT khu, giáng thế theo giờ trong ollich.js; bị hạ thì đợt sau hiện lại ở khu khác; lúc hiện báo toàn server kèm địa điểm và khu
// ============================================================
import { KIN } from './hk.js?v=703103';
import { W, H, bus } from './core.js?v=703103';
import { ui, button, FONT } from './ui.js?v=703103';
import { cell } from './olart.js?v=703103';
import { OL_BOSSMAP } from './oldata.js?v=703103';
import { SCENES } from './data.js?v=703103';
import { tach } from './olngu.js?v=703103';
import { dot } from './ollich.js?v=703103';
import { gioSv } from './olgio.js?v=703103';

// ---------- DẢI THÔNG BÁO ----------
const Q = []; let cur = null;
export function serverNews(msg, o = {}) { if (Q.length > 7 || Q.some(q => q.msg === msg) || (cur && cur.msg === msg)) return; Q.push({ msg, col: '#ffe28a', ...o }); }
// tin của một người cho cả server cùng thấy: máy mình hiện ngay, máy khác nhận qua máy chủ (olnet.js)
export function loanTin(msg, col = '#ffd76a') { serverNews(msg, { col }); if (KIN.__olLoan) KIN.__olLoan(msg, col); }
KIN.__olServerNews = serverNews;
export const newsOn = () => !!cur;
export function drawNews(ctx, game) { if (ui.olMenu) return;   // đang mở bảng chức năng: không che hàng nút đầu
  const n = performance.now(); if (game._inst) { if (cur) { Q.unshift(cur); cur = null; } return; }   // đang trong trận riêng (luận võ, phó bản, bang chiến): để dành, ra ngoài mới báo
  if (!cur) { if (!Q.length || game.mode !== 'play' || game.cutscene || ui.dialog) return; cur = Q.shift(); cur.t0 = n; bus.emit('sfx', 'nv_nhan'); }
  const pn = !!ui.panel || ui.map, w = pn ? 620 : 640, h = pn ? 26 : 32, x = W / 2 - w / 2, y = pn ? 0 : (game._bossHud || 0) > n - 250 || (game._vlHud || 0) > n - 250 ? 158 : 88, t = (n - cur.t0) / 1000;
  ctx.save(); ctx.font = `bold ${pn ? 15 : 17}px ${FONT}`; const tw = ctx.measureText(cur.msg).width, run = w - 70, sp = 118, T = Math.max(7, (run + tw) / sp + 2.4), a = Math.min(1, t * 3, (T - t) * 2);
  if (t > T) { cur = null; ctx.restore(); return; }
  ctx.globalAlpha = a; const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, 'rgba(120,16,14,0)'); g.addColorStop(0.09, 'rgba(120,16,14,0.92)'); g.addColorStop(0.5, 'rgba(64,10,20,0.94)'); g.addColorStop(0.91, 'rgba(120,16,14,0.92)'); g.addColorStop(1, 'rgba(120,16,14,0)');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h); ctx.fillStyle = 'rgba(255,214,120,0.85)'; ctx.fillRect(x + 36, y, w - 72, 1.5); ctx.fillRect(x + 36, y + h - 1.5, w - 72, 1.5);
  // cái loa
  { const lx = x + 34, ly = y + h / 2, q = 1 + 0.12 * Math.sin(n / 110); ctx.fillStyle = '#ffd76a'; ctx.beginPath(); ctx.moveTo(lx - 7, ly - 3); ctx.lineTo(lx - 2, ly - 3); ctx.lineTo(lx + 5, ly - 8); ctx.lineTo(lx + 5, ly + 8); ctx.lineTo(lx - 2, ly + 3); ctx.lineTo(lx - 7, ly + 3); ctx.fill(); ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 1.8; for (const r of [5, 9]) { ctx.beginPath(); ctx.arc(lx + 6, ly, r * q, -0.8, 0.8); ctx.stroke(); } }
  ctx.beginPath(); ctx.rect(x + 54, y, w - 90, h); ctx.clip(); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const X = tw <= w - 100 ? Math.max(x + w / 2 - tw / 2, x + w - 40 - t * 620) : x + w - 40 - t * sp; ctx.fillStyle = 'rgba(0,0,0,0.85)'; ctx.fillText(cur.msg, X + 1, y + h / 2 + 2); ctx.fillStyle = cur.col; ctx.fillText(cur.msg, X, y + h / 2 + 1); ctx.restore();
  if (cur.tap && !pn && !ui.ask) { const f = cur.tap; ui.buttons.push({ x: x + 30, y, w: w - 60, h, onClick: () => { cur = null; f(); } }); }
}

// ---------- HỘP XÁC NHẬN ----------
export function askBox(o) { ui.ask = { ...o, t0: performance.now() }; bus.emit('sfx', 'ui_mo'); }
function text(ctx, s, x, y, sz, col, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.textAlign = o.align || 'left'; ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.fillText(s, x + 1, y + 1.5, o.max); ctx.fillStyle = col; ctx.fillText(s, x, y, o.max); }
function lines(ctx, s, w, sz) { ctx.font = `${sz}px ${FONT}`; const L = []; let l = ''; for (const k of tach(s)) { const q = l ? l + ' ' + k : k; if (ctx.measureText(q).width > w && l) { L.push(l); l = k; } else l = q; } if (l) L.push(l); return L; }
export function drawAsk(ctx, game) {
  const A = ui.ask; if (!A) return; const w = 620, tx = 176, tw = w - tx - 30, B = (typeof A.lines === 'function' ? A.lines() : A.lines).flatMap(q => { const [s, col, bold] = Array.isArray(q) ? q : [q]; return lines(ctx, s, tw, 16).map(l => [l, col || '#f3e9d2', bold]); }), h = Math.max(232, 78 + B.length * 23 + 74), x = W / 2 - w / 2, y = H / 2 - h / 2 - 6;
  ui.buttons = []; ctx.fillStyle = 'rgba(4,3,4,0.72)'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(26,17,11,0.985)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.strokeStyle = '#d9b56a'; ctx.lineWidth = 2; ctx.stroke();
  ui.buttons.push({ x: 0, y: 0, w: W, h: H, onClick: () => {} });
  text(ctx, A.title, x + w / 2, y + 40, 22, '#e6c27a', { align: 'center', bold: true, max: w - 90 }); const cy = y + 62 + 62; { const g = ctx.createRadialGradient(x + 92, cy, 8, x + 92, cy, 76); g.addColorStop(0, 'rgba(255,220,140,0.28)'); g.addColorStop(1, 'rgba(255,220,140,0)'); ctx.fillStyle = g; ctx.fillRect(x + 14, cy - 78, 156, 156); } if (A.art != null) cell(ctx, 'olu_dan2', 3, 1, A.art, x + 92, cy, 124); if (A.icon) A.icon(ctx, x + 36, cy - 56, 112);
  B.forEach(([s, c, b], i) => text(ctx, s, x + tx, y + 78 + i * 23, 16, c, { bold: b, max: tw + 8 }));
  const btn = typeof A.btn === 'function' ? A.btn() : A.btn; button(ctx, A.no || 'Thôi', x + 30, y + h - 60, A.no ? 200 : 150, 42, () => { ui.ask = null; }, { size: 16 }); button(ctx, btn, x + w - (A.no ? 310 : 330), y + h - 60, A.no ? 280 : 300, 42, () => { const f = A.fn; if (f && f() === false) return; if (ui.ask === A) ui.ask = null; }, { size: 16, primary: true });
}

// ---------- YÊU ĐẾ THẾ GIỚI: khu giáng thế, báo tin ----------
const KHU = [1, 3, 4, 5, 6];   // khu 2 phải mua vé nên không dùng
export const wbKey = (sid, i) => `${sid}~w#${i}`;
export const wbTiep = () => dot('wb').ke;   // bị hạ lúc này thì giáng thế lại vào đợt kế trong lịch
export const wbLeft = (o, sid, i) => Math.max(0, Math.ceil((((o.bt || {})[wbKey(sid, i)] || 0) - gioSv()) / 1000));
export function wbKhu(o, sid, i) { const t = Math.floor(((o.bt || {})[wbKey(sid, i)] || 0) / 1000); let h = (t ^ ([...sid].reduce((a, c) => Math.imul(a, 31) + c.charCodeAt(0) | 0, i * 7919 + 101))) >>> 0; h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489917) >>> 0; const K = KIN.__olNghe && KIN.__olNghe.laTuyen(sid) ? KHU.slice(0, 4) : KHU; return K[((h ^ (h >>> 16)) >>> 0) % K.length]; }   // Khu 6 của đường buôn không có boss
// Yêu Đế đứng phía nào của bản đồ
export function wbSide(x, y, w = 3072, h = 2048) { const a = y < h * 0.36 ? 'Bắc' : y > h * 0.64 ? 'Nam' : '', b = x < w * 0.36 ? 'Tây' : x > w * 0.64 ? 'Đông' : ''; return a || b ? 'phía ' + [b, a].filter(Boolean).join(' ') : 'chính giữa'; }
export function wbList(o) { const L = []; for (const [sid, M] of Object.entries(OL_BOSSMAP)) M.list.forEach(([t, nm, lv, x, y], i) => L.push({ sid, i, t, nm, lv, x, y, map: M.name, khu: wbKhu(o, sid, i), left: wbLeft(o, sid, i), side: wbSide(x, y, (SCENES[sid] || {}).w, (SCENES[sid] || {}).h) })); return L; }
const openBoss = () => { ui.actTab = 'wb'; ui.panel = 'olact'; };
export const wbNews = b => serverNews(`【Toàn server】 Yêu Đế ${b.nm} (cấp ${b.lv}) giáng thế tại ${b.map}, ${b.side} · Khu ${b.khu}!`, { col: '#ffd76a', tap: openBoss });
let S = null, wait = 0;
export function wbTick(game, dt) {
  const o = game.state && game.state.ol; if (!o || !o.cls || game.mode !== 'play' || game._kiep || game.cutscene) return; if ((wait -= dt) > 0) return; wait = 1;
  const L = wbList(o); if (!S || S.o !== o) { S = { o, up: {}, t: 0 }; for (const b of L) S.up[b.sid + b.i] = null; }
  if ((S.t += 1) < 5) return;   // vào game vài giây rồi mới báo
  const say = []; for (const b of L) { const k = b.sid + b.i, up = b.left <= 0, tm = (o.bt || {})[wbKey(b.sid, b.i)] || 0, was = S.up[k]; S.up[k] = up; if (!up) continue;
    if (was === false) { say.push(b); (o.wbSay || (o.wbSay = {}))[k] = tm; } else if (was === null && (o.wbSay || {})[k] !== tm && Math.abs(b.lv - o.lv) <= 10) { say.push(b); (o.wbSay || (o.wbSay = {}))[k] = tm; } }
  say.sort((a, b) => Math.abs(a.lv - o.lv) - Math.abs(b.lv - o.lv)).forEach(wbNews);
}
