// THĂNG CẤP bản Online: cảnh giới cộng chỉ số, tâm pháp (kỹ năng bị động), Song Bội Kinh Nghiệm Đan, tốc độ kinh nghiệm,
// màn ăn mừng lên cấp / đột phá cảnh giới, quà mốc cấp (5·10·15·20·25·30), bảng Thăng cấp (phím L).
import { W, H, bus, input, assets, gfx } from './core.js?v=064077';
import { addText, pfx } from './combat.js?v=064077';
import { ui, button, toast, note, FONT } from './ui.js?v=064077';
import { save } from './quest.js?v=064077';
import { OL_MAXLV, olCap, OL_RULE, olSkills, OL_PASSIVES, olPas, OL_BRLV, OL_REALMS, OL_LVGIFT, OL_ITEMS, olExpNeed, olTitle, olStage, OL_STAGE } from './oldata.js?v=064077';
import { ogMake, ogState, ogReq, OG_Q, ogName } from './olgear.js?v=064077';
import { giveGem, GEMS } from './olextra.js?v=064077';

const GOLD = '#d9b56a', INK = '#f3e9d2', DIM = '#b9ab8e';
const fmt = n => Math.round(n).toLocaleString('vi-VN');
function text(ctx, s, x, y, sz = 14, col = INK, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 4; ctx.fillText(s, x, y, o.max); ctx.shadowBlur = 0; }
function box(ctx, x, y, w, h, r = 10, fill = 'rgba(255,255,255,0.05)') { ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); }
const G = () => globalThis.__tldGame;
export const realmOf = lv => { let r = OL_REALMS[0]; for (const R of OL_REALMS) if (lv >= R.lv) r = R; return r; };

// ---------- chỉ số cộng: tâm pháp + cảnh giới (online.js olStats gộp vào) ----------
globalThis.__olLvBonus = st => {
  const o = st.ol, b = {}; if (!o) return b;
  (OL_PASSIVES[o.cls] ? olPas(o) : []).forEach((ps, i) => { const n = (o.pas || [])[i] || 0; if (n) for (const [k, v] of Object.entries(ps.b)) b[k] = (b[k] || 0) + v * n; });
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
  if (OL_LVGIFT.some(g => g.lv === lv)) lines.push(`Có Quà thăng cấp ${lv} (phím L)`);
  const R = OL_REALMS.find(r => r.lv === lv && r.lv > 1);
  // lên nhiều cấp một lúc: gộp vào màn chưa hiện để không phải xem lần lượt
  const last = FX[FX.length - 1];
  if (last && last.t === 0) { last.lv = lv; last.n = (last.n || 1) + 1; last.lines = [`+${OL_RULE.ptsLv * last.n} điểm tiềm năng`, `+${OL_RULE.skLv * last.n} điểm kỹ năng`, ...new Set([...last.lines.slice(2), ...lines.slice(2)])].slice(0, 7);
    if (R) { last.realm = olTitle(lv); last.rnote = R.note; last.dur = 4.2; } }
  else FX.push({ lv, t: 0, dur: R ? 4.2 : 3.2, lines, realm: R ? olTitle(lv) : null, rnote: R ? R.note : '' });
  if (R) { const p = game.player; if (p) { pfx('g_rong', p.x, p.y - 40, { s: 1.6, world: true }); pfx('g_tim', p.x, p.y - 30, { s: 1.4, world: true }); } bus.emit('sfx', 'boss'); }
});
globalThis.__olLvFxBusy = () => FX.length > 0;
export function drawLevelFx(ctx, game, dt) {
  const F = FX[0]; if (!F) return; F.t += dt || 1 / 60; if (F.t > F.dur) { FX.shift(); return; }
  const a = Math.min(1, F.t * 4, (F.dur - F.t) * 2), cx = W / 2, cy = H * 0.3, s = 1 + Math.max(0, 0.25 - F.t) * 2;
  ctx.save(); ctx.globalAlpha = a;
  // cột sáng + vầng hào quang
  const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, 300); g.addColorStop(0, F.realm ? 'rgba(255,200,255,0.35)' : 'rgba(255,220,120,0.35)'); g.addColorStop(1, 'rgba(255,200,80,0)');
  ctx.fillStyle = g; ctx.fillRect(cx - 320, cy - 200, 640, 400);
  for (let i = 0; i < 10; i++) { const an = F.t * 0.8 + i * Math.PI / 5; ctx.strokeStyle = `rgba(255,230,150,${0.18 * a})`; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(an) * 340, cy + Math.sin(an) * 200); ctx.stroke(); }
  ctx.translate(cx, cy); ctx.scale(s, s);
  text(ctx, F.realm ? 'ĐỘT PHÁ CẢNH GIỚI' : 'THĂNG CẤP', 0, -40, 22, F.realm ? '#ffc8ff' : '#ffe9a8', { align: 'center', bold: true });
  ctx.font = `bold 64px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = 7; ctx.strokeStyle = '#5a3008'; ctx.strokeText(F.realm || `Cấp ${F.lv}`, 0, 26);
  const gr = ctx.createLinearGradient(0, -24, 0, 26); gr.addColorStop(0, '#fff6c8'); gr.addColorStop(1, '#e0a030'); ctx.fillStyle = gr; ctx.fillText(F.realm || `Cấp ${F.lv}`, 0, 26);
  ctx.setTransform(gfx.ss, 0, 0, gfx.ss, 0, 0); ctx.globalAlpha = a;
  const L = F.realm ? [F.rnote, ...F.lines] : F.lines;
  L.forEach((l, i) => { const yy = cy + 64 + i * 24, k = Math.min(1, Math.max(0, (F.t - 0.25 - i * 0.12) * 4)); ctx.globalAlpha = a * k; text(ctx, l, cx, yy, 16, i === 0 && F.realm ? '#ffc8ff' : '#fff2c8', { align: 'center', bold: true }); });
  ctx.restore();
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
  button(ctx, '✕', x + w - 46, y + 10, 34, 30, () => { ui.panel = null; }, { size: 14 });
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
  const im = assets.img.ui_dan; if (im) ctx.drawImage(im, 2 * 128, 0, 128, 128, lx + 10, y + 220, 46, 46);
  text(ctx, dbl ? `Song bội kinh nghiệm: còn ${mm}:${String(ss).padStart(2, '0')}` : 'Song Bội Kinh Nghiệm Đan: kinh nghiệm đánh quái ×2 trong 30 phút', lx + 64, y + 238, 13, dbl ? '#ffd76a' : INK, { bold: dbl, max: 290 });
  text(ctx, `Có ${o.items.dbl || 0} viên · mua ${OL_ITEMS.dbl.price} bạc ở Dược sư`, lx + 64, y + 260, 11, DIM);
  button(ctx, 'Dùng', lx + lw - 84, y + 228, 72, 30, () => useDbl(game), { size: 12, primary: (o.items.dbl || 0) > 0 });
  // mỗi cấp được gì
  text(ctx, 'Mỗi lần lên cấp', lx, y + 298, 15, GOLD, { bold: true });
  [`+${OL_RULE.ptsLv} điểm tiềm năng (C) · +${OL_RULE.skLv} điểm kỹ năng (K) · hồi đầy khí huyết, chân khí`, 'Kinh nghiệm quái: cao hơn mình +5%/cấp (tối đa +30%) · thấp hơn 5 cấp còn 50%, 8 cấp còn 15%',
    'Tổ đội: thành viên cùng bản đồ được thêm 40% kinh nghiệm con quái đồng đội hạ', 'Tử vong mất 5% kinh nghiệm (thua tỷ đấu PK thì không mất)']
    .forEach((l, i) => text(ctx, '• ' + l, lx + 4, y + 322 + i * 21, 12, INK, { max: lw - 8 }));
  // cảnh giới
  text(ctx, 'Cảnh giới', lx, y + 424, 15, GOLD, { bold: true });
  OL_REALMS.forEach((R, i) => { const yy = y + 436 + i * 37, cur = realmOf(o.lv) === R, done = o.lv >= R.lv;
    box(ctx, lx, yy, lw, 34, 8, cur ? 'rgba(255,200,255,0.12)' : 'rgba(255,255,255,0.04)');
    text(ctx, OL_STAGE(olStage(R.lv)), lx + 12, yy + 15, 13, cur ? '#ffc8ff' : done ? INK : DIM, { bold: true }); text(ctx, R.lv > 1 ? `từ cấp ${R.lv}` : `cấp 1–9`, lx + 12, yy + 29, 10, DIM);
    text(ctx, R.note, lx + lw - 12, yy + 22, 11, done ? '#9fe68a' : DIM, { align: 'right', max: 290 }); });
  // --- phải: quà thăng cấp
  const rx = x + 520, rw = w - 544;
  text(ctx, 'Quà thăng cấp', rx, y + 74, 16, GOLD, { bold: true });
  OL_LVGIFT.forEach((G0, i) => { const yy = y + 86 + i * 68, got = !!o.lvGift[G0.lv], can = o.lv >= G0.lv && !got;
    box(ctx, rx, yy, rw, 62, 10, can ? 'rgba(255,220,140,0.12)' : 'rgba(255,255,255,0.04)');
    if (im) { ctx.globalAlpha = got ? 0.4 : 1; ctx.drawImage(im, 7 * 128, 0, 128, 128, rx + 8, yy + 8, 46, 46); ctx.globalAlpha = 1; }
    text(ctx, `Cấp ${G0.lv}`, rx + 66, yy + 20, 15, can ? '#ffcf6a' : got ? DIM : INK, { bold: true });
    { const parts = giftText(G0).split(' · '), h2 = Math.ceil(parts.length / 2);
      text(ctx, parts.slice(0, h2).join(' · '), rx + 66, yy + 38, 11, got ? DIM : INK, { max: rw - 186 }); text(ctx, parts.slice(h2).join(' · '), rx + 66, yy + 55, 11, got ? DIM : INK, { max: rw - 186 }); }
    if (got) text(ctx, '✓ Đã nhận', rx + rw - 64, yy + 36, 13, '#9fe68a', { align: 'center', bold: true });
    else button(ctx, can ? 'Nhận' : `Cấp ${G0.lv}`, rx + rw - 112, yy + 16, 96, 30, () => claim(game, G0), { size: 13, primary: can }); });
}
globalThis.__olGiftReady = o => OL_LVGIFT.some(g => o.lv >= g.lv && !(o.lvGift || {})[g.lv]);
