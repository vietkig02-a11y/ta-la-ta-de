// THĂNG CẤP bản Online: cảnh giới cộng chỉ số, tâm pháp (kỹ năng bị động), Song Bội Kinh Nghiệm Đan, tốc độ kinh nghiệm,
// màn ăn mừng lên cấp / đột phá cảnh giới, quà mốc cấp (5·10·15·20·25·30), bảng Thăng cấp (phím L).
import { W, H, bus, input, assets, gfx } from './core.js?v=236079';
import { addText, pfx } from './combat.js?v=236079';
import { ui, button, toast, note, FONT } from './ui.js?v=236079';
import { save } from './quest.js?v=236079';
import { PK_RED } from './olpk.js?v=236079';
import { OL_MAXLV, olCap, OL_RULE, olSkills, OL_PASSIVES, olPas, OL_BRLV, OL_REALMS, OL_LVGIFT, OL_ITEMS, olExpNeed, olTitle, OL_SKTOP } from './oldata.js?v=236079';
import { ogMake, ogState, ogReq, OG_Q, ogName } from './olgear.js?v=236079';
import { giveGem, GEMS } from './olextra.js?v=236079';
import { play, cell } from './olart.js?v=236079';

const GOLD = '#d9b56a', INK = '#f3e9d2', DIM = '#b9ab8e';
const fmt = n => Math.round(n).toLocaleString('vi-VN');
function text(ctx, s, x, y, sz = 14, col = INK, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 4; ctx.fillText(s, x, y, o.max); ctx.shadowBlur = 0; }
function box(ctx, x, y, w, h, r = 10, fill = 'rgba(255,255,255,0.05)') { ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); }
const G = () => globalThis.__tldGame;
export const realmOf = lv => { let r = OL_REALMS[0]; for (const R of OL_REALMS) if (lv >= R.lv) r = R; return r; };

// ---------- chỉ số cộng: tâm pháp + cảnh giới (online.js olStats gộp vào) ----------
globalThis.__olLvBonus = st => {
  const o = st.ol, b = {}; if (!o) return b;
  (OL_PASSIVES[o.cls] ? olPas(o) : []).forEach((ps, i) => { const n0 = (o.pas || [])[i] || 0, n = n0 ? Math.min(OL_SKTOP, n0 + ((o.gb && o.gb.skDf) || 0)) : 0; if (n) for (const [k, v] of Object.entries(ps.b)) b[k] = (b[k] || 0) + v * n; });   // dây Hộ Đạo cộng cấp cho tâm pháp
  for (const [k, v] of Object.entries(realmOf(o.lv).b)) b[k] = (b[k] || 0) + v;
  return b;
};

// ---------- Song Bội Kinh Nghiệm Đan: đếm ngược theo thời gian chơi ----------
export function useDbl(game) {
  const o = game.state.ol, p = game.player; if (!(o.items.dbl > 0)) { toast('Hết Song Bội Kinh Nghiệm Đan.', false); return false; }
  o.items.dbl--; o.dblMs = (o.dblMs || 0) + 30 * 60 * 1000; if (p) { addText(p.x, p.y - 160, 'Song bội kinh nghiệm!', '#ffd76a', 20); pfx('g_tim', p.x, p.y - 30, { s: 0.8, world: true }); }
  bus.emit('sfx', 'upgrade'); save(game.state); return true;
}
globalThis.__olUseDbl = useDbl;
// tốc độ kinh nghiệm: cộng dồn trong 5 phút gần nhất
const RATE = []; bus.on('ol_exp', v => RATE.push([performance.now(), v]));
export function expRate() { const now = performance.now(); while (RATE.length && now - RATE[0][0] > 300000) RATE.shift(); if (!RATE.length) return 0;
  const span = Math.max(60000, now - RATE[0][0]); return RATE.reduce((a, r) => a + r[1], 0) / span * 3600000; }
export function levelTick(game, dt) { const o = game.state.ol; if (o && o.dblMs > 0) o.dblMs = Math.max(0, o.dblMs - dt * 1000); }

// ---------- màn ăn mừng lên cấp ----------
const FX = []; let fxLv = 0;
bus.on('ol_level', lv => {
  const game = G(), o = game && game.state && game.state.ol; if (!o) return;
  const lines = [`+${OL_RULE.ptsLv} điểm tiềm năng`, `+${OL_RULE.skLv} điểm kỹ năng`, 'Hồi đầy khí huyết, chân khí'];
  olSkills(o).forEach(s => { if (s.lv === lv) lines.push(`Mở chiêu mới: ${s.name}`); });
  olPas(o).forEach(s => { if (s.lv === lv) lines.push(`Mở tâm pháp: ${s.name}`); });
  if (lv === OL_BRLV && !o.br) { lines.push('Mở chọn CHÍNH ĐẠO · MA ĐẠO'); o.brAsk = 1; }
  if (OL_LVGIFT.some(g => g.lv === lv)) lines.push('Có Quà thăng cấp (phím L)');
  const R = OL_REALMS.find(r => r.lv === lv && r.lv > 1);
  // lên nhiều cấp một lúc: gộp vào màn chưa hiện để không phải xem lần lượt
  const last = FX[FX.length - 1];
  if (last && last.t === 0) { last.lv = lv; last.n = (last.n || 1) + 1; last.lines = [`+${OL_RULE.ptsLv * last.n} điểm tiềm năng`, `+${OL_RULE.skLv * last.n} điểm kỹ năng`, ...new Set([...last.lines.slice(2), ...lines.slice(2)])].slice(0, 7);
    if (R) { last.realm = olTitle(lv); last.rnote = R.note; last.dur = 4.2; } }
  else FX.push({ lv, t: 0, dur: R ? 4.4 : 3.4, lines, realm: R ? olTitle(lv) : null, rnote: R ? R.note : '' });
  if (R) { const p = game.player; if (p) pfx('g_tim', p.x, p.y - 30, { s: 1.4, world: true }); bus.emit('sfx', 'boss'); }
});
globalThis.__olLvFxBusy = () => FX.length > 0;
// liên hoa nở dưới chân → cột kim quang, kim long cuộn → hoa sen lớn tỏa sáng → cánh hoa rơi (olu_fxlv, tranh AI vẽ). Lớp sau vẽ dưới chân người, lớp trước phủ nhẹ lên người.
const LK = t => Math.min(1, t / 2.7), petals = (ctx, x, y, t, col) => { for (let i = 0; i < 26; i++) { const u = (t * 0.55 + i * 0.137) % 1, a = i * 2.39 + t * 1.6, r = 26 + 74 * Math.sin(u * 3.14), px = x + Math.cos(a) * r, py = y - 8 - u * 250 + Math.sin(a) * r * 0.32; ctx.save(); ctx.translate(px, py); ctx.rotate(a * 1.7); ctx.globalAlpha = Math.sin(u * Math.PI) * Math.min(1, t * 2, Math.max(0, 3 - t)); ctx.fillStyle = `rgb(${col.join(',')})`; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.quadraticCurveTo(0, -4.5, 7, 0); ctx.quadraticCurveTo(0, 3.5, -6, 0); ctx.fill(); ctx.restore(); } };
globalThis.__olLvBack = (ctx, p) => {   // olvk.js gọi ngay trước khi vẽ người chơi
  const F = FX[0]; if (!F || p.hidden || F.t <= 0) return; const t = F.t, k = LK(t); ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++) { const u = (t - 0.15 - i * 0.28) / 0.9; if (u > 0 && u < 1) { ctx.strokeStyle = F.realm ? `rgba(230,170,255,${(1 - u) * 0.8})` : `rgba(255,220,120,${(1 - u) * 0.8})`; ctx.lineWidth = 9 * (1 - u) + 1; ctx.beginPath(); ctx.ellipse(p.x, p.y, 40 + u * 230, (40 + u * 230) * 0.42, 0, 0, 7); ctx.stroke(); } }
  if (k < 1) { ctx.globalCompositeOperation = 'source-over'; play(ctx, 'olu_fxlv', 4, 2, k, p.x, p.y + 10, 250 * (F.realm ? 1.25 : 1), { py: 0.925 }); ctx.globalCompositeOperation = 'lighter'; } petals(ctx, p.x, p.y, t, F.realm ? [240, 190, 255] : [255, 226, 140]); ctx.restore();
};
export function drawLevelFx(ctx, game, dt) {
  const F = FX[0]; if (!F) return; F.t += dt || 1 / 60; if (F.t > F.dur) { FX.shift(); return; }
  const a = Math.min(1, F.t * 4, (F.dur - F.t) * 2), cx = W / 2, cy = H * 0.2, z = Math.min(1, F.t * 3.2), s = 0.6 + 0.4 * z + 0.18 * Math.sin(Math.min(1, F.t * 3.2) * Math.PI), p = game.player, sc = game.scene;
  if (p && sc && sc.toScreen && !p.hidden) { const [px, py] = sc.toScreen(p.x, p.y), k = LK(F.t); if (k < 1) { ctx.save(); play(ctx, 'olu_fxlv', 4, 2, k, px, py + 10, 250 * (F.realm ? 1.25 : 1), { add: 1, py: 0.925, a: 0.16 }); ctx.restore(); } }
  ctx.save(); ctx.globalAlpha = a; const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, 330); g.addColorStop(0, F.realm ? 'rgba(120,60,150,0.5)' : 'rgba(110,64,10,0.5)'); g.addColorStop(1, 'rgba(30,16,4,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy + 20, 340, 130, 0, 0, 7); ctx.fill();
  // hai dải vàng vút sang hai bên tên cấp
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const q of [-1, 1]) { const w = 330 * Math.min(1, F.t * 2.2), gr = ctx.createLinearGradient(cx, 0, cx + q * w, 0); gr.addColorStop(0, 'rgba(255,225,140,0)'); gr.addColorStop(0.35, F.realm ? 'rgba(235,170,255,0.9)' : 'rgba(255,215,120,0.9)'); gr.addColorStop(1, 'rgba(255,215,120,0)'); ctx.fillStyle = gr; ctx.fillRect(Math.min(cx, cx + q * w), cy - 34, w, 2.5); ctx.fillRect(Math.min(cx, cx + q * w), cy + 42, w, 2.5); } ctx.restore();
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); text(ctx, F.realm ? 'ĐỘT PHÁ CẢNH GIỚI' : 'THĂNG CẤP', 0, -46, 23, F.realm ? '#ffc8ff' : '#ffe9a8', { align: 'center', bold: true });
  ctx.font = `bold 66px ${FONT}`; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 8; ctx.strokeStyle = '#4a2606'; const T = F.realm || `Cấp ${F.lv}`; ctx.strokeText(T, 0, 26); const gr = ctx.createLinearGradient(0, -28, 0, 28); gr.addColorStop(0, '#fffbe0'); gr.addColorStop(0.55, '#ffd76a'); gr.addColorStop(1, '#d98a20'); ctx.fillStyle = gr; ctx.fillText(T, 0, 26);
  const q = (F.t * 0.8) % 1.4; if (q < 1) { const w = ctx.measureText(T).width; ctx.save(); ctx.globalCompositeOperation = 'source-atop'; ctx.restore(); ctx.save(); ctx.beginPath(); ctx.rect(-w / 2 + w * q - 26, -30, 40, 60); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillText(T, 0, 26); ctx.restore(); } ctx.restore();
  const L = F.realm ? [F.rnote, ...F.lines] : F.lines; { const lh = L.length * 25 + 14, bw = 500, g2 = ctx.createLinearGradient(cx - bw / 2, 0, cx + bw / 2, 0); g2.addColorStop(0, 'rgba(24,12,4,0)'); g2.addColorStop(0.2, 'rgba(24,12,4,0.62)'); g2.addColorStop(0.8, 'rgba(24,12,4,0.62)'); g2.addColorStop(1, 'rgba(24,12,4,0)'); ctx.globalAlpha = a * Math.min(1, F.t * 3); ctx.fillStyle = g2; ctx.fillRect(cx - bw / 2, cy + 50, bw, lh); }
  L.forEach((l, i) => { const yy = cy + 72 + i * 25, k = Math.min(1, Math.max(0, (F.t - 0.3 - i * 0.12) * 4)); ctx.globalAlpha = a * k; text(ctx, l, cx, yy + (1 - k) * 8, 17, i === 0 && F.realm ? '#ffc8ff' : '#fff2c8', { align: 'center', bold: true }); }); ctx.restore();
}

// ---------- quà thăng cấp ----------
function giftText(G0) {
  const out = [`${fmt(G0.gold)} bạc`];
  for (const [id, n] of Object.entries(G0.items || {})) out.push(`${OL_ITEMS[id].name} ×${n}`);
  if (G0.gear) out.push(`1 trang bị bậc ${G0.gear[0]} phẩm ${OG_Q[G0.gear[1]].name}`);
  if (G0.gems) out.push(`${G0.gems[1]} ngọc cấp ${G0.gems[0]}`);
  if (G0.pts) out.push(`+${G0.pts} điểm tiềm năng`); if (G0.sk) out.push(`+${G0.sk} điểm kỹ năng`);
  return out.join(' · ');
}
function claim(game, G0) {
  const st = game.state, o = st.ol; if (o.lv < G0.lv || o.lvGift[G0.lv]) return;
  if (G0.gear && ogState(st).bag.length >= 80) return toast('Túi đầy: phân giải bớt trang bị rồi nhận.', false);
  o.lvGift[G0.lv] = 1; o.gold += G0.gold; for (const [id, n] of Object.entries(G0.items || {})) o.items[id] = (o.items[id] || 0) + n;
  o.pts += G0.pts || 0; o.skPts += G0.sk || 0;
  if (G0.gear) { const it = ogMake(st, null, G0.gear[0], G0.gear[1]); ogState(st).bag.push(it); note(`Nhận ${ogName(it)}`, [255, 220, 140]); }
  if (G0.gems) for (let i = 0; i < G0.gems[1]; i++) giveGem(st, GEMS[Math.floor(Math.random() * GEMS.length)].id + G0.gems[0], 1);
  toast(`Nhận Quà thăng cấp ${G0.lv}: ${giftText(G0)}`, true); bus.emit('sfx', 'upgrade'); save(st);
}
export const giftReady = st => OL_LVGIFT.some(g => st.ol.lv >= g.lv && !st.ol.lvGift[g.lv]);

// ---------- BẢNG THĂNG CẤP (L) ----------
export function drawLevelPanel(ctx, game) {
  const st = game.state, o = st.ol, w = 1040, h = 640, x = W / 2 - w / 2, y = H / 2 - h / 2 - 6;
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H);
  box(ctx, x, y, w, h, 14, 'rgba(24,16,10,0.97)'); ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.stroke();
  text(ctx, 'Thăng Cấp', x + w / 2, y + 34, 23, GOLD, { align: 'center', bold: true });
  button(ctx, '✕', x + w - 46, y + 10, 34, 30, () => { ui.panel = null; ui.lvPg = undefined; }, { size: 14 });
  // --- trái: cấp, kinh nghiệm, cảnh giới
  const lx = x + 24, lw = 470;
  box(ctx, lx, y + 56, lw, 150, 12, 'rgba(255,220,140,0.07)');
  ctx.fillStyle = '#e0a030'; ctx.beginPath(); ctx.arc(lx + 66, y + 130, 48, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff2c0'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, String(o.lv), lx + 66, y + 146, 40, '#2a170a', { align: 'center', bold: true }); text(ctx, 'CẤP', lx + 66, y + 104, 11, '#2a170a', { align: 'center', bold: true });
  text(ctx, olTitle(o.lv), lx + 130, y + 92, 20, '#ffcf6a', { bold: true });
  const need = olExpNeed(o.lv), k = o.lv >= OL_MAXLV ? 1 : Math.min(1, o.exp / need), cap = olCap(o);
  box(ctx, lx + 130, y + 106, 320, 14, 7, 'rgba(255,255,255,0.1)'); box(ctx, lx + 130, y + 106, 320 * k, 14, 7, '#e6c36a');
  text(ctx, o.lv >= OL_MAXLV ? `Đã đạt cấp tối đa ${OL_MAXLV}` : o.lv >= cap && k >= 1 ? 'Đầy kinh nghiệm — cần độ kiếp đột phá' : `${fmt(o.exp)} / ${fmt(need)} (${(k * 100).toFixed(1)}%)`, lx + 290, y + 140, 12, INK, { align: 'center' });
  if ((o.lv >= 40 && !o.dp) || (o.lv >= 80 && +o.dp === 1)) button(ctx, '⚡ Đột phá', lx + lw - 116, y + 66, 104, 28, () => { ui.panel = 'olbreak'; }, { size: 12, primary: o.lv >= cap && k >= 1 });
  const rate = expRate(), eta = rate > 0 && o.lv < cap ? (need - o.exp) / rate * 60 : 0;
  text(ctx, `Tốc độ: ${rate ? fmt(rate) + ' kinh nghiệm/giờ' : 'chưa có (đánh quái để đo)'}`, lx + 130, y + 166, 12, DIM);
  text(ctx, eta ? `Lên cấp sau khoảng ${eta < 60 ? Math.ceil(eta) + ' phút' : (eta / 60).toFixed(1) + ' giờ'}` : '', lx + 130, y + 186, 12, DIM);
  // song bội
  const dbl = o.dblMs > 0, mm = Math.floor(o.dblMs / 60000), ss = Math.floor(o.dblMs / 1000) % 60;
  box(ctx, lx, y + 214, lw, 58, 10, dbl ? 'rgba(255,210,90,0.12)' : 'rgba(255,255,255,0.05)');
  if (globalThis.__olPotIcon) globalThis.__olPotIcon(ctx, OL_ITEMS.dbl, lx + 8, y + 218, 50);
  text(ctx, dbl ? `Song bội kinh nghiệm: còn ${mm}:${String(ss).padStart(2, '0')}` : 'Song Bội Kinh Nghiệm Đan: kinh nghiệm đánh quái ×2 trong 30 phút', lx + 64, y + 238, 13, dbl ? '#ffd76a' : INK, { bold: dbl, max: 290 });
  text(ctx, `Có ${o.items.dbl || 0} viên · mua ${OL_ITEMS.dbl.price} bạc ở Dược sư`, lx + 64, y + 260, 11, DIM);
  button(ctx, 'Dùng', lx + lw - 84, y + 228, 72, 30, () => useDbl(game), { size: 12, primary: (o.items.dbl || 0) > 0 });
  // mỗi cấp được gì
  text(ctx, 'Mỗi lần lên cấp', lx, y + 298, 15, GOLD, { bold: true });
  [`+${OL_RULE.ptsLv} điểm tiềm năng (C) · +${OL_RULE.skLv} điểm kỹ năng (K) · hồi đầy khí huyết, chân khí`, 'Kinh nghiệm quái: lệch 0–1 cấp cao nhất, lệch 5 cấp còn một nửa, quá 10 cấp gần như không có',
    'Quái hơn ngươi tối đa 2 cấp trở xuống: đánh gần như không đau · hơn 10 cấp: gần như không đánh nổi, mà nó đánh cực đau', `Gục ngã không mất kinh nghiệm, trừ khi điểm đồ sát từ ${PK_RED} trở lên`]
    .forEach((l, i) => text(ctx, '• ' + l, lx + 4, y + 322 + i * 21, 12, INK, { max: lw - 8 }));
  // cảnh giới
  text(ctx, 'Cảnh giới', lx, y + 424, 15, GOLD, { bold: true });
  const cw = (lw - 8) / 2, short = n => n.replace('Công lực, khí huyết', 'Công, máu').replace('giảm sát thương', 'giảm thương');
  OL_REALMS.forEach((R, i) => { const cx = lx + (i >> 2) * (cw + 8), yy = y + 434 + (i % 4) * 48, cur = realmOf(o.lv) === R, done = o.lv >= R.lv;
    box(ctx, cx, yy, cw, 44, 8, cur ? 'rgba(255,200,255,0.15)' : 'rgba(255,255,255,0.045)'); if (cur) { ctx.strokeStyle = '#ffc8ff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(cx, yy, cw, 44, 8); ctx.stroke(); }
    text(ctx, R.lv > 1 ? olTitle(R.lv) : 'Phàm thể', cx + 10, yy + 18, 13.5, cur ? '#ffc8ff' : done ? INK : DIM, { bold: true }); text(ctx, R.lv > 1 ? `từ cấp ${R.lv}` : 'cấp 1–9', cx + cw - 10, yy + 18, 11, DIM, { align: 'right' });
    text(ctx, short(R.note), cx + 10, yy + 35, 11, done ? '#9fe68a' : DIM, { max: cw - 20 }); });
  // --- phải: quà thăng cấp
  const rx = x + 520, rw = w - 544;
  const NP = 7, pages = Math.ceil(OL_LVGIFT.length / NP), ready = OL_LVGIFT.filter(g => o.lv >= g.lv && !o.lvGift[g.lv]), first = OL_LVGIFT.indexOf(ready[0]);
  const pg = Math.max(0, Math.min(pages - 1, ui.lvPg ?? Math.floor((first >= 0 ? first : Math.max(0, OL_LVGIFT.findIndex(g => g.lv > o.lv))) / NP)));
  text(ctx, 'Quà thăng cấp', rx, y + 78, 16, GOLD, { bold: true });
  if (ready.length > 1) button(ctx, `Nhận hết (${ready.length})`, rx + rw - 132, y + 54, 132, 32, () => { for (const G0 of ready) claim(game, G0); }, { size: 13, primary: true });
  OL_LVGIFT.slice(pg * NP, pg * NP + NP).forEach((G0, i) => { const yy = y + 94 + i * 70, got = !!o.lvGift[G0.lv], can = o.lv >= G0.lv && !got;
    box(ctx, rx, yy, rw, 64, 10, can ? 'rgba(255,220,140,0.12)' : 'rgba(255,255,255,0.04)');
    ctx.globalAlpha = got ? 0.4 : 1; cell(ctx, 'olu_vat', 7, 1, 5, rx + 33, yy + 32, 52); ctx.globalAlpha = 1;
    text(ctx, `Cấp ${G0.lv}`, rx + 66, yy + 20, 15, can ? '#ffcf6a' : got ? DIM : INK, { bold: true });
    { const parts = giftText(G0).split(' · '), h2 = Math.ceil(parts.length / 2);
      text(ctx, parts.slice(0, h2).join(' · '), rx + 66, yy + 39, 12, got ? DIM : INK, { max: rw - 186 }); text(ctx, parts.slice(h2).join(' · '), rx + 66, yy + 56, 12, got ? DIM : INK, { max: rw - 186 }); }
    if (got) text(ctx, '✓ Đã nhận', rx + rw - 64, yy + 37, 13, '#9fe68a', { align: 'center', bold: true });
    else button(ctx, can ? 'Nhận' : `Cấp ${G0.lv}`, rx + rw - 112, yy + 16, 96, 32, () => claim(game, G0), { size: 13, primary: can }); });
  for (let k = 0; k < pages; k++) { const a0 = OL_LVGIFT[k * NP].lv, b0 = OL_LVGIFT[Math.min(OL_LVGIFT.length, k * NP + NP) - 1].lv; button(ctx, `Cấp ${a0}–${b0}`, rx + rw / 2 - pages * 66 + k * 132 + 4, y + h - 48, 124, 34, () => { ui.lvPg = k; }, { size: 13, primary: k === pg }); }
}
globalThis.__olGiftReady = o => OL_LVGIFT.some(g => o.lv >= g.lv && !(o.lvGift || {})[g.lv]);
