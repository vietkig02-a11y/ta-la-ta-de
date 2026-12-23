// LÒ RÈN · ĐẬP ĐỒ (lối Hiệp Sĩ Online): cường hóa trang bị +1 … +15 ở Thợ rèn.
//  · Mỗi lần đập tốn Đá cường hóa + bạc. Tỉ lệ thành công giảm dần theo cấp (OF_RATE trong olgear.js).
//  · Thất bại: dưới +5 giữ cấp · +5…+8 tụt 1 cấp · từ +9 tụt 2 cấp. Bùa bảo hộ giữ nguyên cấp khi thất bại.
//  · Mốc bảo hiểm +6 và +11: đã đạt mốc nào thì không bao giờ tụt xuống dưới mốc đó.
//  · Đá may mắn: +10% mỗi viên (tối đa 3 viên một lần). Tích lũy may mắn: mỗi lần thất bại +3% cho lần sau của chính món đó (tối đa +30%).
//  · Chỉ số: chính +8%/cấp, dòng phụ +3%/cấp. Hào quang toàn thân: đủ 10 món, món thấp nhất từ +5 trở lên được cộng thêm.
//  · Chuyển cường hóa: chuyển cấp từ món cũ sang món mới cùng ô (mất 1 cấp).
//  · Hào quang theo cấp vũ khí đổi màu và làm chiêu thức sáng hơn (olfx.js): +4 lục · +7 lam · +10 tử · +13 kim · +15 xích diệm.
import { W, H, bus } from './core.js?v=059014';
import { ui, button, toast, note, FONT } from './ui.js?v=059014';
import { save } from './quest.js?v=059014';
import { OG_SLOTS, OG_Q, OG_STAT, OG_MAXLV, OF_RATE, OF_TCOL, OF_TNAME, ofTier, ogState, ogIcon, ogName, ogStats, ogRecalc, ogPct, ogMain, ogCost, ogGoldCost } from './olgear.js?v=059014';

const GOLD = '#d9b56a', INK = '#f3e9d2', DIM = '#b9ab8e';
const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const fmt = n => Math.round(n).toLocaleString('vi-VN');
function text(ctx, s, x, y, sz = 14, col = INK, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.fillText(s, x + 1, y + 1.5, o.max); ctx.fillStyle = col; ctx.fillText(s, x, y, o.max); }
function box(ctx, x, y, w, h, r = 10, fill = 'rgba(255,255,255,0.05)', stroke) { ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); } }

export const OF_MAX = OG_MAXLV;
export const OF_LUCK = 0.1, OF_LUCK_MAX = 3, OF_PITY = 0.03, OF_PITY_MAX = 0.3;
export const ofDrop = lv => lv < 5 ? 0 : lv < 9 ? 1 : 2;
export const OF_SAFE = [6, 11];
export const ofFloor = lv => OF_SAFE.reduce((f, s) => lv >= s ? s : f, 0);
export const ofRisk = lv => Math.min(ofDrop(lv), lv - ofFloor(lv));   // số cấp thật sự có thể tụt
export const ofChance = (it, luck = 0) => { const b = OF_RATE[it.lv] ?? 0; return b >= 1 ? 1 : Math.min(0.95, b + luck * OF_LUCK + Math.min(OF_PITY_MAX, it.luck || 0)); };
// vật liệu đập đồ (lưu ở o.items)
export const OF_MATS = {
  da_mm: { name: 'Đá may mắn', desc: 'Đập đồ: +10% tỉ lệ thành công mỗi viên (tối đa 3 viên một lần). Rơi từ boss, tinh anh; mua ở Thợ rèn hoặc Kỳ Trân Các.', col: [120, 255, 160] },
  bua_bh: { name: 'Bùa bảo hộ', desc: 'Đập đồ: thất bại vẫn giữ nguyên cấp cường hóa. Mất bùa sau mỗi lần dùng. Rơi từ boss; đổi ở Kỳ Trân Các.', col: [255, 210, 90] },
};
// hào quang cường hóa toàn thân: món thấp nhất trong 10 món đang mặc
export const OF_SET = [
  [5, { atk: 0.03, hp: 0.03 }, 'Công, máu +3%'],
  [7, { atk: 0.06, hp: 0.06, dodge: 0.01 }, 'Công, máu +6% · né +1%'],
  [10, { atk: 0.1, hp: 0.1, dodge: 0.01, crit: 2 }, 'Công, máu +10% · né +1% · chí mạng +2%'],
  [12, { atk: 0.15, hp: 0.15, dodge: 0.015, crit: 3, pen: 0.02 }, 'Công, máu +15% · né +1.5% · chí mạng +3% · xuyên giáp +2%'],
  [15, { atk: 0.25, hp: 0.25, dodge: 0.02, crit: 5, pen: 0.04, dmg: 0.05 }, 'Công, máu +25% · né +2% · chí mạng +5% · xuyên giáp +4% · sát thương +5%'],
];
const wornOf = st => { const g = ogState(st); return OG_SLOTS.map(([sl]) => g.bag.find(b => b.uid === g.on[sl])).filter(Boolean); };
export function ofBodyLv(st) { const w = wornOf(st); return w.length < OG_SLOTS.length ? 0 : Math.min(...w.map(it => it.lv || 0)); }
export function ofWeaponTier(st) { const g = ogState(st), it = g.bag.find(b => b.uid === g.on.vukhi); return it ? ofTier(it.lv || 0) : 0; }
globalThis.__ofSet = (worn, b) => { if (worn.length < OG_SLOTS.length) return; const m = Math.min(...worn.map(it => it.lv || 0)); let cur = null; for (const s of OF_SET) if (m >= s[0]) cur = s; if (cur) for (const k in cur[1]) b[k] = (b[k] || 0) + cur[1][k]; };
// olfx.js đọc: cấp sáng vũ khí + cấp hào quang toàn thân của người chơi (đệm 0.3 giây)
let tc = { t: 0, w: 0, b: 0 };
// bộ đồng nhất: đủ 10 món cùng bậc → hào quang bộ (màu theo phẩm thấp nhất trong bộ, độ lớn theo bậc)
export function ofSetInfo(st) { const w = wornOf(st); if (w.length < OG_SLOTS.length || !w.every(it => it.t === w[0].t)) return null; const q = Math.min(...w.map(it => it.q)); return { t: w[0].t, q, col: OG_Q[q].rgb, name: OG_Q[q].name }; }
globalThis.__ofTierNow = () => { const now = performance.now(); if (now - tc.t > 300) { const g = globalThis.__tldGame, ok = g && g.state && g.state.online && g.state.ol; tc = { t: now, w: ok ? ofWeaponTier(g.state) : 0, b: ok ? ofTier(ofBodyLv(g.state)) : 0, s: ok ? ofSetInfo(g.state) : null }; } return tc; };

// rơi vật liệu: boss 60% đá may mắn (1–2), 15% bùa · tinh anh 10% đá · quái thường 0.6% đá
bus.on('enemy_dead', ({ e }) => {
  const game = globalThis.__tldGame; if (!game || !game.state || !game.state.online || !e || e.olLv == null || e._ofDrop) return; e._ofDrop = true;
  const o = game.state.ol, k = e.olKind || 'mob', take = (id, n) => { o.items[id] = (o.items[id] || 0) + n; note(`Nhặt được ${OF_MATS[id].name} ×${n}`, OF_MATS[id].col); }, give = (id, n) => { if (globalThis.__olLoot) globalThis.__olLoot({ cat: 'other', col: OF_MATS[id].col, x: e.x, y: e.y, give: () => take(id, n), icon: (c, x, y, s) => ofMatIcon(c, id, x, y, s) }); else take(id, n); };
  if (k === 'boss') { if (Math.random() < 0.6) give('da_mm', 1 + (Math.random() < 0.4 ? 1 : 0)); if (Math.random() < 0.15) give('bua_bh', 1); }
  else if (k === 'elite') { if (Math.random() < 0.1) give('da_mm', 1); }
  else if (Math.random() < 0.006) give('da_mm', 1);
});

// biểu tượng vật liệu (vẽ bằng nét)
export function ofMatIcon(ctx, id, x, y, s) {
  const M = OF_MATS[id]; box(ctx, x, y, s, s, 7, 'rgba(16,11,8,0.92)'); ctx.strokeStyle = rgb(M.col, 0.8); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(x + 1, y + 1, s - 2, s - 2, 7); ctx.stroke();
  const cx = x + s / 2, cy = y + s / 2, r = s * 0.3, t = performance.now() / 1000;
  ctx.save(); const gl = ctx.createRadialGradient(cx, cy, 1, cx, cy, s * 0.55); gl.addColorStop(0, rgb(M.col, 0.35)); gl.addColorStop(1, rgb(M.col, 0)); ctx.fillStyle = gl; ctx.fillRect(x, y, s, s);
  if (id === 'da_mm') { // tinh thể xanh lục
    ctx.fillStyle = '#3fbf6a'; ctx.strokeStyle = '#0f3a1c'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx, cy - r * 1.25); ctx.lineTo(cx + r * 0.8, cy - r * 0.2); ctx.lineTo(cx + r * 0.5, cy + r); ctx.lineTo(cx - r * 0.5, cy + r); ctx.lineTo(cx - r * 0.8, cy - r * 0.2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#b8ffd0'; ctx.beginPath(); ctx.moveTo(cx, cy - r * 1.1); ctx.lineTo(cx + r * 0.35, cy - r * 0.2); ctx.lineTo(cx, cy + r * 0.3); ctx.lineTo(cx - r * 0.25, cy - r * 0.2); ctx.closePath(); ctx.fill();
    const k = 0.5 + 0.5 * Math.sin(t * 4 + x); ctx.fillStyle = `rgba(255,255,255,${0.6 * k})`; ctx.beginPath(); ctx.arc(cx + r * 0.6, cy - r * 0.9, 2 + 2 * k, 0, 7); ctx.fill();
  } else { // bùa giấy vàng dấu đỏ
    ctx.translate(cx, cy); ctx.rotate(-0.12); ctx.fillStyle = '#f2d27a'; ctx.strokeStyle = '#6a4210'; ctx.lineWidth = 1.5; ctx.fillRect(-r * 0.6, -r * 1.2, r * 1.2, r * 2.4); ctx.strokeRect(-r * 0.6, -r * 1.2, r * 1.2, r * 2.4);
    ctx.strokeStyle = '#b3241a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -r * 0.95); ctx.lineTo(0, r * 0.6); ctx.moveTo(-r * 0.35, -r * 0.5); ctx.lineTo(r * 0.35, -r * 0.5); ctx.moveTo(-r * 0.3, 0); ctx.quadraticCurveTo(0, r * 0.3, r * 0.3, 0); ctx.stroke();
    ctx.fillStyle = '#c8281e'; ctx.beginPath(); ctx.arc(0, r * 0.85, r * 0.22, 0, 7); ctx.fill(); }
  ctx.restore();
}

// ---------- đập ----------
const F = () => (ui.forge = ui.forge || { tab: 'on', page: 0, luck: 0, prot: false, auto: 0, autoTo: 10, log: [], parts: [], anim: null, lt: performance.now() });
function refresh(game) { const st = game.state; ogRecalc(st); const p = game.player; if (p && p.applySoul) { const k = p.maxHp ? p.hp / p.maxHp : 1; p.applySoul(false); p.hp = p.maxHp * k; } save(st); }
function canForge(game, it, quiet) {
  const st = game.state, o = st.ol, g = ogState(st), f = F();
  if (it.lv >= OF_MAX) { if (!quiet) toast('Đã cường hóa tối đa +15.', false); return false; }
  if (g.stone < ogCost(it)) { if (!quiet) toast(`Thiếu đá cường hóa (cần ${ogCost(it)}).`, false); return false; }
  if (o.gold < ogGoldCost(it)) { if (!quiet) toast(`Thiếu bạc (cần ${fmt(ogGoldCost(it))}).`, false); return false; }
  if (f.luck > (o.items.da_mm || 0)) { if (!quiet) toast('Không đủ Đá may mắn đã chọn.', false); return false; }
  if (f.prot && ofRisk(it.lv) > 0 && !(o.items.bua_bh > 0)) { if (!quiet) toast('Hết Bùa bảo hộ.', false); return false; }
  return true;
}
function resolve(game, it) {
  const st = game.state, o = st.ol, g = ogState(st), f = F();
  const luck = f.luck, prot = f.prot && ofRisk(it.lv) > 0;   // bùa chỉ tiêu khi có nguy cơ tụt cấp
  g.stone -= ogCost(it); o.gold -= ogGoldCost(it); if (luck) o.items.da_mm -= luck; if (prot) o.items.bua_bh--;
  const ch = ofChance(it, luck), ok = Math.random() < ch, from = it.lv;
  if (ok) { it.lv++; it.luck = 0; } else { it.luck = Math.min(OF_PITY_MAX, (it.luck || 0) + OF_PITY); it.lv = Math.max(ofFloor(from), it.lv - (prot ? 0 : ofDrop(from))); }
  f.log.unshift({ name: ogName({ ...it, lv: 0 }).trim(), from, to: it.lv, ok, prot, ch }); f.log.length = Math.min(f.log.length, 7);
  if (ok && it.lv >= 10) note(`Đập thành công ${ogName(it)}!`, OF_TCOL[ofTier(it.lv)]);
  refresh(game); return { ok, from, to: it.lv, prot };
}
function start(game, it) { const f = F(); if (f.anim || !canForge(game, it)) return; f.anim = { uid: it.uid, t: 0, dur: f.auto ? 0.7 : 1.35, hits: 0, res: null, rt: 0, lv: it.lv }; f.fx = []; }
function transfer(game, src, dst) {
  const st = game.state, o = st.ol, g = ogState(st), stone = src.lv * 4, gold = 500 * src.lv;
  if (g.stone < stone || o.gold < gold) return toast(`Chuyển cường hóa cần ${stone} đá và ${fmt(gold)} bạc.`, false);
  g.stone -= stone; o.gold -= gold; const nl = Math.max(dst.lv || 0, src.lv - 1); dst.lv = nl; src.lv = 0; src.luck = 0;
  toast(`Đã chuyển: ${ogName(dst)}`, true); bus.emit('sfx', 'upgrade'); burst(F(), 0, 0, OF_TCOL[ofTier(nl)] || [255, 220, 150], 26, true); refresh(game);
}

// ---------- tia sét / vết nứt gấp khúc ----------
export function zigzag(ctx, x1, y1, x2, y2, disp, rnd = Math.random) {
  const pts = [[x1, y1], [x2, y2]];
  for (let d = disp; d > 3; d *= 0.55) for (let i = pts.length - 2; i >= 0; i--) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], nx = -(by - ay), ny = bx - ax, L = Math.hypot(nx, ny) || 1, o = (rnd() - 0.5) * d * 2;
    pts.splice(i + 1, 0, [(ax + bx) / 2 + nx / L * o, (ay + by) / 2 + ny / L * o]); }
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke(); return pts;
}
const seeded = s => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647;
const addFx2 = (f, type, life, o) => (f.fx || (f.fx = [])).push({ type, t: 0, life, ...o });
function sparks(f, x, y, n) { for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 3.4, v = 280 + Math.random() * 420; f.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 0.3 + Math.random() * 0.35, col: Math.random() < 0.5 ? [255, 220, 130] : [255, 160, 60], s: 2, streak: true }); } }
function shards(f, x, y, n) { for (let i = 0; i < n; i++) f.parts.push({ x: x + (Math.random() - 0.5) * 70, y: y + (Math.random() - 0.5) * 70, vx: (Math.random() - 0.5) * 320, vy: -80 - Math.random() * 220, t: 0, life: 0.7 + Math.random() * 0.5, col: Math.random() < 0.5 ? [150, 150, 165] : [190, 70, 60], s: 3 + Math.random() * 5, shard: true }); }
// các lớp hiệu ứng lớn: cột sáng, tia tỏa, vòng sóng, phù văn, vết nứt
function drawForgeFx(ctx, f, mx, my, mw, mh, cx, cy) {
  const A = f.anim;
  ctx.save(); ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 12); ctx.clip(); ctx.globalCompositeOperation = 'lighter';
  if (A && !A.res) { const k = Math.min(1, A.t / A.dur), tr = ofTier(A.lv || 0), col = OF_TCOL[tr] || [255, 190, 90];
    const g = ctx.createRadialGradient(cx, cy - 10, 5, cx, cy - 10, 60 + 90 * k); g.addColorStop(0, rgb([255, 220, 150], 0.35 * k)); g.addColorStop(0.5, rgb(col, 0.25 * k)); g.addColorStop(1, rgb(col, 0)); ctx.fillStyle = g; ctx.fillRect(cx - 160, cy - 170, 320, 320);
    // hơi nóng hội tụ
    for (let i = 0; i < 12; i++) { const a = i * 0.52 + A.t * 3, r = 150 * (1 - ((A.t * 1.8 + i * 0.083) % 1)); ctx.fillStyle = rgb(col, 0.5 * k); ctx.fillRect(cx + Math.cos(a) * r - 2, cy - 10 + Math.sin(a) * r * 0.7 - 2, 4, 4); }
    if (A.lv >= 7 && k > 0.3) for (let i = 0; i < 2 + tr; i++) { const a = Math.random() * 6.28, b = a + 1.2 + Math.random(); ctx.strokeStyle = rgb(col, 0.9); ctx.lineWidth = 3; ctx.shadowColor = rgb(col, 1); ctx.shadowBlur = 12;
      zigzag(ctx, cx + Math.cos(a) * 66, cy - 10 + Math.sin(a) * 62, cx + Math.cos(b) * 66, cy - 10 + Math.sin(b) * 62, 22); ctx.shadowBlur = 0; } }
  for (const e of f.fx || []) { const k = e.t / e.life, q = 1 - k;
    if (e.type === 'ring') { const r = e.r * (1 - q * q * q); ctx.strokeStyle = rgb(e.col, q * 0.9); ctx.lineWidth = 2 + 8 * q; ctx.beginPath(); ctx.ellipse(e.x, e.y, r, r * (e.flat || 0.75), 0, 0, 7); ctx.stroke(); }
    else if (e.type === 'flare') { const g = ctx.createRadialGradient(e.x, e.y, 2, e.x, e.y, 130); g.addColorStop(0, `rgba(255,255,230,${q})`); g.addColorStop(1, 'rgba(255,200,90,0)'); ctx.fillStyle = g; ctx.fillRect(e.x - 130, e.y - 130, 260, 260);
      ctx.fillStyle = `rgba(255,240,200,${q * 0.8})`; ctx.fillRect(e.x - 220 * q, e.y - 2, 440 * q, 4); }
    else if (e.type === 'pillar') { const w = 130 * Math.min(1, k * 6) * (k > 0.6 ? (1 - k) / 0.4 : 1), g = ctx.createLinearGradient(e.x - w / 2, 0, e.x + w / 2, 0); g.addColorStop(0, rgb(e.col, 0)); g.addColorStop(0.5, `rgba(255,250,220,${0.75 * Math.min(1, q * 2)})`); g.addColorStop(1, rgb(e.col, 0));
      ctx.fillStyle = g; ctx.fillRect(e.x - w / 2, my, w, e.y - my); ctx.fillStyle = rgb(e.col, 0.45 * q); ctx.beginPath(); ctx.ellipse(e.x, e.y, w * 0.9, w * 0.2, 0, 0, 7); ctx.fill();
      for (let i = 0; i < 18; i++) { const u = (e.t * (0.9 + (i % 5) * 0.14) + i * 0.137) % 1; ctx.fillStyle = `rgba(255,240,180,${q * (1 - u)})`; ctx.fillRect(e.x + Math.sin(i * 7.3) * w * 0.42, e.y - u * 300, 3, 8); } }
    else if (e.type === 'rays') { ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.t * 0.7); const R = 120 + 190 * (1 - q * q);
      for (let i = 0; i < 16; i++) { ctx.rotate(Math.PI / 8); const g = ctx.createLinearGradient(0, 0, R, 0); g.addColorStop(0, rgb(e.col, 0.5 * q)); g.addColorStop(1, rgb(e.col, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(R, i % 2 ? -5 : -13); ctx.lineTo(R, i % 2 ? 5 : 13); ctx.closePath(); ctx.fill(); }
      ctx.restore(); }
    else if (e.type === 'runes') { const G = ['乾', '兌', '離', '震', '巽', '坎', '艮', '坤'], R = 70 + 90 * Math.min(1, k * 2.5); ctx.font = `bold 22px serif`; ctx.textAlign = 'center';
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + e.t * 1.6; ctx.fillStyle = rgb(e.col, Math.min(1, q * 1.6)); ctx.shadowColor = rgb(e.col, 1); ctx.shadowBlur = 10; ctx.fillText(G[i], e.x + Math.cos(a) * R, e.y + Math.sin(a) * R * 0.62 + 8); } ctx.shadowBlur = 0; }
    else if (e.type === 'crack') { const rnd = seeded(Math.floor(e.seed) + 7), grow = Math.min(1, e.t * 5); ctx.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 9; i++) { const a = i * 0.7 + rnd() * 0.4, L = (60 + rnd() * 110) * grow; ctx.strokeStyle = `rgba(20,4,4,${Math.min(1, q * 2)})`; ctx.lineWidth = 5; const s = Math.floor(rnd() * 1e6) + 1; zigzag(ctx, e.x, e.y, e.x + Math.cos(a) * L, e.y + Math.sin(a) * L, 26, seeded(s));
        ctx.strokeStyle = `rgba(255,80,50,${Math.min(1, q * 1.5)})`; ctx.lineWidth = 2; zigzag(ctx, e.x, e.y, e.x + Math.cos(a) * L, e.y + Math.sin(a) * L, 26, seeded(s)); }
      ctx.globalCompositeOperation = 'lighter'; }
    else if (e.type === 'dim') { ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = `rgba(60,0,0,${0.32 * Math.sin(Math.PI * Math.min(1, k))})`; ctx.fillRect(mx, my, mw, mh); ctx.globalCompositeOperation = 'lighter'; }
    else if (e.type === 'banner') { const a = Math.min(1, k * 8, q * 3), sc = 1 + Math.max(0, 0.18 - k) * 3; ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.translate(cx, my + 74); ctx.scale(sc, sc);
      const g = ctx.createLinearGradient(-220, 0, 220, 0); g.addColorStop(0, rgb(e.col, 0)); g.addColorStop(0.5, `rgba(20,10,4,${0.85 * a})`); g.addColorStop(1, rgb(e.col, 0)); ctx.fillStyle = g; ctx.fillRect(-220, -18, 440, 36);
      ctx.fillStyle = rgb(e.col, a); ctx.fillRect(-190, -19, 380, 2); ctx.fillRect(-190, 17, 380, 2); text(ctx, e.txt, 0, 7, 20, `rgba(255,245,215,${a})`, { align: 'center', bold: true }); ctx.restore(); } }
  ctx.restore();
}

// ---------- hạt hiệu ứng trong bảng ----------
function burst(f, x, y, col, n, up) { for (let i = 0; i < n; i++) { const a = up ? -Math.PI / 2 + (Math.random() - 0.5) * 2.6 : Math.random() * 6.28, v = 120 + Math.random() * 320;
  f.parts.push({ x: x || f.ax, y: y || f.ay, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (up ? 80 : 0), t: 0, life: 0.5 + Math.random() * 0.5, col, s: 1.5 + Math.random() * 2.5 }); } }
function smoke(f, x, y) { for (let i = 0; i < 14; i++) f.parts.push({ x: x + (Math.random() - 0.5) * 60, y: y + (Math.random() - 0.5) * 20, vx: (Math.random() - 0.5) * 60, vy: -40 - Math.random() * 60, t: 0, life: 0.9 + Math.random() * 0.6, col: [110, 100, 95], s: 8 + Math.random() * 10, smoke: true }); }
function tick(game, f, dt) {
  for (const p of f.parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (!p.smoke) p.vy += 620 * dt; else { p.vx *= 0.98; p.s += 14 * dt; } }
  f.parts = f.parts.filter(p => p.t < p.life);
  f.fx = (f.fx || []).filter(e => (e.t += dt) < e.life);
  const A = f.anim; if (!A) return; const g = ogState(game.state), it = g.bag.find(b => b.uid === A.uid); if (!it) { f.anim = null; return; }
  A.t += dt; const strikes = [0.28, 0.58, 0.86].map(k => k * A.dur);
  while (A.hits < 3 && A.t >= strikes[A.hits]) { A.hits++; burst(f, 0, 0, [255, 190, 90], 10 + A.hits * 4, true); bus.emit('sfx', A.hits < 3 ? 'crash' : 'qihit'); f.shake = 4 + A.hits * 2;
    addFx2(f, 'ring', 0.4, { x: f.ax, y: f.ay + 52, r: 70 + A.hits * 26, flat: 0.3, col: [255, 180, 80] }); sparks(f, f.ax, f.ay + 20, 14 + A.hits * 8); if (A.hits === 3) addFx2(f, 'flare', 0.35, { x: f.ax, y: f.ay }); }
  if (!A.res && A.t >= A.dur) { A.res = resolve(game, it); A.rt = 0;
    if (A.res.ok) { const c = OF_TCOL[ofTier(A.res.to)] || [255, 220, 140]; burst(f, 0, 0, c, 70, true); burst(f, 0, 0, [255, 245, 200], 34); sparks(f, f.ax, f.ay, 40); bus.emit('sfx', 'upgrade'); f.flash = 1; f.shake = 8;
      addFx2(f, 'pillar', 1.5, { x: f.ax, y: f.ay + 60, col: c }); addFx2(f, 'rays', 1.6, { x: f.ax, y: f.ay, col: c }); addFx2(f, 'ring', 0.7, { x: f.ax, y: f.ay, r: 190, col: c }); addFx2(f, 'ring', 0.9, { x: f.ax, y: f.ay, r: 260, col: [255, 240, 190] });
      addFx2(f, 'runes', 1.5, { x: f.ax, y: f.ay, col: c });
      if (ofTier(A.res.to) > ofTier(A.res.from) || OF_SAFE.includes(A.res.to)) { addFx2(f, 'banner', 1.6, { txt: OF_SAFE.includes(A.res.to) ? `ĐẠT MỐC BẢO HIỂM +${A.res.to}` : `HÀO QUANG ${(OF_TNAME[ofTier(A.res.to)] || '').toUpperCase()}`, col: c }); bus.emit('sfx', 'boss'); } }
    else { smoke(f, f.ax, f.ay + 10); shards(f, f.ax, f.ay, 26); bus.emit('sfx', 'hurt'); f.shake = 14; addFx2(f, 'crack', 1.2, { x: f.ax, y: f.ay, seed: Math.random() * 1000 }); addFx2(f, 'dim', 1.1, {}); } }
  if (A.res) { A.rt += dt; const hold = f.auto ? 0.55 : 1.6;
    if (A.rt > hold) { const r = A.res; f.anim = null;
      if (f.auto) { if (it.lv >= f.autoTo || it.lv >= OF_MAX) { f.auto = 0; toast(`Đã đập tới +${it.lv}.`, true); } else if (!canForge(game, it, true)) { f.auto = 0; toast('Dừng tự đập: hết vật liệu hoặc bạc.', false); } else start(game, it); } } }
  if (f.flash) f.flash = Math.max(0, f.flash - dt * 2.2); if (f.shake) f.shake = Math.max(0, f.shake - dt * 30);
}

// ---------- vẽ ----------
function drawAnvil(ctx, f, cx, cy, it, now) {
  // đe sắt + lò lửa phía sau
  const fire = ctx.createRadialGradient(cx, cy + 40, 10, cx, cy + 40, 230); fire.addColorStop(0, 'rgba(255,120,40,0.35)'); fire.addColorStop(0.5, 'rgba(160,50,20,0.15)'); fire.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = fire; ctx.fillRect(cx - 240, cy - 200, 480, 420);
  ctx.save(); ctx.translate(cx, cy + 74);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(0, 62, 150, 18, 0, 0, 7); ctx.fill();
  const gm = ctx.createLinearGradient(0, -10, 0, 60); gm.addColorStop(0, '#5a5e66'); gm.addColorStop(1, '#23252a'); ctx.fillStyle = gm; ctx.strokeStyle = '#121316'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-120, -10); ctx.lineTo(95, -10); ctx.quadraticCurveTo(150, -8, 170, -22); ctx.quadraticCurveTo(140, 10, 80, 14); ctx.lineTo(45, 18); ctx.lineTo(60, 56); ctx.lineTo(-70, 56); ctx.lineTo(-50, 18); ctx.lineTo(-100, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(-118, -10, 210, 4);
  const hot = f.anim ? 0.5 + 0.5 * Math.sin(now * 20) : 0.25; ctx.fillStyle = `rgba(255,140,60,${0.25 * hot})`; ctx.fillRect(-60, -14, 120, 6);
  ctx.restore();
  // món đồ lơ lửng trên đe với hào quang theo cấp
  const tr = ofTier(it.lv || 0), col = OF_TCOL[tr] || [255, 230, 170], bob = Math.sin(now * 2) * 4, S = 112, ix = cx - S / 2, iy = cy - S / 2 + bob - 10;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const gl = ctx.createRadialGradient(cx, cy - 10, 10, cx, cy - 10, 110 + tr * 14); gl.addColorStop(0, rgb(col, 0.25 + tr * 0.07)); gl.addColorStop(1, rgb(col, 0)); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(cx, cy - 10, 130 + tr * 14, 0, 7); ctx.fill();
  if (tr >= 3) { ctx.translate(cx, cy - 10); ctx.rotate(now * 0.6); for (let i = 0; i < 10; i++) { ctx.rotate(Math.PI / 5); ctx.fillStyle = rgb(col, 0.1 + 0.05 * tr); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(150, -9); ctx.lineTo(150, 9); ctx.closePath(); ctx.fill(); } }
  ctx.restore();
  ogIcon(ctx, it, ix, iy, S);
  // búa: nhấc lên rồi giáng xuống 3 nhịp
  const A = f.anim; let ang = -0.9;
  if (A && !A.res) { const ph = (A.t / A.dur * 3) % 1; ang = ph < 0.7 ? -0.2 - 1.3 * (ph / 0.7) : -1.5 + 1.9 * ((ph - 0.7) / 0.3); }
  { ctx.save(); ctx.translate(cx + 175, cy - 30); ctx.rotate(ang);
    ctx.fillStyle = '#6b4424'; ctx.strokeStyle = '#2a170a'; ctx.lineWidth = 2; ctx.fillRect(-140, -6, 140, 12); ctx.strokeRect(-140, -6, 140, 12);
    const hg = ctx.createLinearGradient(-150, -26, -150, 26); hg.addColorStop(0, '#8a8f98'); hg.addColorStop(1, '#3a3d44'); ctx.fillStyle = hg; ctx.fillRect(-168, -26, 44, 52); ctx.strokeRect(-168, -26, 44, 52); ctx.restore(); }
}
export function drawForge(ctx, game) {
  const st = game.state, o = st.ol, g = ogState(st), f = F(), now = performance.now() / 1000;
  const dt = Math.min(0.05, (performance.now() - f.lt) / 1000); f.lt = performance.now(); tick(game, f, dt);
  const w = 1200, h = 660, x = W / 2 - w / 2, y = H / 2 - h / 2;
  ctx.fillStyle = 'rgba(0,0,0,0.62)'; ctx.fillRect(0, 0, W, H);
  ctx.save(); if (f.shake) ctx.translate((Math.random() - 0.5) * f.shake, (Math.random() - 0.5) * f.shake);
  ctx.fillStyle = 'rgba(22,15,10,0.97)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'Lò Rèn · Đập Đồ', x + w / 2, y + 34, 24, GOLD, { align: 'center', bold: true });
  button(ctx, '✕', x + w - 46, y + 10, 34, 30, () => { if (!f.anim) { ui.panel = null; f.auto = 0; } }, { size: 14 });
  text(ctx, `Đá cường hóa ${fmt(g.stone)} · Bạc ${fmt(o.gold)} · Đá may mắn ${o.items.da_mm || 0} · Bùa bảo hộ ${o.items.bua_bh || 0}`, x + 24, y + 34, 13, '#9fe6ff', { bold: true });

  // ===== trái: chọn món =====
  const lx = x + 18, ly = y + 56, lw = 290;
  button(ctx, 'Đang mặc', lx, ly, 140, 28, () => { f.tab = 'on'; f.page = 0; }, { tab: true, primary: f.tab === 'on', size: 12 });
  button(ctx, 'Hành trang', lx + 146, ly, 140, 28, () => { f.tab = 'bag'; f.page = 0; }, { tab: true, primary: f.tab === 'bag', size: 12 });
  const list = f.tab === 'on' ? OG_SLOTS.map(([sl]) => g.bag.find(b => b.uid === g.on[sl])).filter(Boolean)
    : g.bag.filter(b => g.on[b.slot] !== b.uid).sort((a, b) => (b.lv || 0) - (a.lv || 0) || b.q - a.q || b.t - a.t);
  const CS = 62, cols = 4, rows = 7, per = cols * rows, pages = Math.max(1, Math.ceil(list.length / per)), pg = Math.min(f.page, pages - 1);
  if (!ui.forgeSel || !g.bag.find(b => b.uid === ui.forgeSel)) ui.forgeSel = list[0] && list[0].uid;
  list.slice(pg * per, pg * per + per).forEach((it, i) => { const cx = lx + (i % cols) * (CS + 9), cy = ly + 38 + Math.floor(i / cols) * (CS + 8); ogIcon(ctx, it, cx, cy, CS);
    if (ui.forgeSel === it.uid) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(cx - 2, cy - 2, CS + 4, CS + 4); }
    const u = it.uid; ui.buttons.push({ x: cx, y: cy, w: CS, h: CS, onClick: () => { if (!f.anim) { ui.forgeSel = u; f.auto = 0; } } }); });
  if (!list.length) text(ctx, f.tab === 'on' ? 'Chưa mặc trang bị nào.' : 'Hành trang trống.', lx, ly + 60, 13, DIM);
  if (pages > 1) { const py = ly + 38 + rows * (CS + 8); button(ctx, '◀', lx, py, 40, 24, () => { f.page = Math.max(0, pg - 1); }, { size: 12 }); text(ctx, `${pg + 1}/${pages}`, lx + 70, py + 17, 12, INK, { align: 'center' }); button(ctx, '▶', lx + 100, py, 40, 24, () => { f.page = Math.min(pages - 1, pg + 1); }, { size: 12 }); }

  // ===== giữa: đe rèn =====
  const it = g.bag.find(b => b.uid === ui.forgeSel), mx = x + 330, mw = 500, cx = mx + mw / 2, cy = y + 196; f.ax = cx; f.ay = cy - 10;
  box(ctx, mx, y + 56, mw, h - 72, 12, 'rgba(255,255,255,0.03)');
  if (!it) { text(ctx, 'Chọn một món trang bị bên trái.', cx, cy, 15, DIM, { align: 'center' }); ctx.restore(); return; }
  drawAnvil(ctx, f, cx, cy, it, now);
  // hạt
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const p of f.parts) { const a = 1 - p.t / p.life; if (p.smoke) { ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = rgb(p.col, 0.35 * a); ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'lighter'; }
    else if (p.streak) { ctx.strokeStyle = rgb(p.col, a); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035); ctx.stroke(); }
    else if (p.shard) { ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = rgb(p.col, a); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.t * 9 + p.s); ctx.beginPath(); ctx.moveTo(-p.s, 0); ctx.lineTo(0, -p.s * 0.6); ctx.lineTo(p.s, p.s * 0.3); ctx.closePath(); ctx.fill(); ctx.restore(); ctx.globalCompositeOperation = 'lighter'; }
    else { ctx.fillStyle = rgb(p.col, a); ctx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); } }
  if (f.flash) { const gl = ctx.createRadialGradient(cx, cy, 10, cx, cy, 300); gl.addColorStop(0, `rgba(255,240,200,${0.6 * f.flash})`); gl.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = gl; ctx.fillRect(mx, y + 56, mw, h - 72); }
  ctx.restore();
  drawForgeFx(ctx, f, mx, y + 56, mw, h - 72, cx, cy);
  const Q = OG_Q[it.q], tr = ofTier(it.lv || 0);
  text(ctx, ogName(it), cx, y + 82, 18, Q.col, { align: 'center', bold: true, max: mw - 20 });
  text(ctx, `${Q.name} phẩm · ${OG_SLOTS.find(a => a[0] === it.slot)[1]}${tr ? ' · ' + OF_TNAME[tr] : ''}`, cx, y + 102, 12, tr ? rgb(OF_TCOL[tr]) : DIM, { align: 'center' });
  // kết quả
  const A = f.anim;
  if (A && A.res) { const k = Math.min(1, A.rt * 5), sc = 1 + (1 - k) * 0.6; ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(mx + 10, cy - 12, mw - 20, 52); ctx.translate(cx, cy + 26); ctx.scale(sc, sc);
    if (A.res.ok) text(ctx, `THÀNH CÔNG  +${A.res.to}`, 0, 0, 34, rgb(OF_TCOL[ofTier(A.res.to)] || [255, 230, 120]), { align: 'center', bold: true });
    else text(ctx, A.res.prot ? 'THẤT BẠI · bùa giữ cấp' : A.res.to < A.res.from ? `THẤT BẠI · tụt xuống +${A.res.to}` : 'THẤT BẠI · giữ cấp', 0, 0, 30, '#ff7a6a', { align: 'center', bold: true });
    ctx.restore(); }
  // thông tin lần đập
  const iy = y + 352;
  if (it.lv >= OF_MAX) text(ctx, 'Đã đạt +15 tối đa', cx, iy + 30, 18, '#ffcf5a', { align: 'center', bold: true });
  else {
    const ch = ofChance(it, f.luck), base = OF_RATE[it.lv], d = ofRisk(it.lv);
    text(ctx, `+${it.lv}  →  +${it.lv + 1}`, cx, iy + 8, 22, '#ffe7a8', { align: 'center', bold: true });
    text(ctx, `Tỉ lệ thành công ${Math.round(ch * 100)}%`, cx, iy + 34, 17, ch >= 0.6 ? '#9fe68a' : ch >= 0.3 ? '#ffd76a' : '#ff9a7a', { align: 'center', bold: true });
    text(ctx, `gốc ${Math.round(base * 100)}%${f.luck ? ` · đá may mắn +${f.luck * 10}%` : ''}${it.luck ? ` · tích lũy +${Math.round(Math.min(OF_PITY_MAX, it.luck) * 100)}%` : ''}`, cx, iy + 54, 12, DIM, { align: 'center' });
    text(ctx, `Tốn ${ogCost(it)} đá cường hóa · ${fmt(ogGoldCost(it))} bạc`, cx, iy + 76, 13, g.stone >= ogCost(it) && o.gold >= ogGoldCost(it) ? INK : '#ff8a7a', { align: 'center' });
    text(ctx, d ? (f.prot ? 'Thất bại: Bùa bảo hộ giữ nguyên cấp' : `Thất bại: tụt ${d} cấp`) : ofDrop(it.lv) ? `Thất bại: giữ cấp · đang ở mốc bảo hiểm +${ofFloor(it.lv)}` : 'Thất bại: giữ nguyên cấp', cx, iy + 96, 12, d && !f.prot ? '#ff9a7a' : '#9fe68a', { align: 'center' });
    // thanh mốc bảo hiểm
    for (let i = 0; i < OF_MAX; i++) { const bx = cx - 150 + i * 20, on = i < it.lv, safe = OF_SAFE.includes(i + 1); ctx.fillStyle = on ? rgb(OF_TCOL[ofTier(i + 1)] || [220, 200, 150]) : 'rgba(255,255,255,0.12)'; ctx.fillRect(bx, iy - 18, 17, safe ? 9 : 6); if (safe) text(ctx, '◆', bx + 8, iy - 21, 11, i < it.lv ? '#9fe68a' : '#ffd76a', { align: 'center' }); }
    // đá may mắn
    const by = iy + 108; text(ctx, `Đá may mắn (có ${o.items.da_mm || 0})`, mx + 30, by + 19, 13, '#9fffc0');
    for (let n = 0; n <= OF_LUCK_MAX; n++) button(ctx, n ? `+${n}` : '0', mx + 210 + n * 44, by, 40, 28, () => { if (!f.anim) f.luck = n; }, { size: 12, primary: f.luck === n });
    ofMatIcon(ctx, 'da_mm', mx + mw - 64, by - 2, 32);
    button(ctx, (f.prot ? '◉ ' : '○ ') + `Dùng Bùa bảo hộ (có ${o.items.bua_bh || 0})`, mx + 30, by + 36, 290, 28, () => { if (!f.anim) f.prot = !f.prot; }, { size: 12, primary: f.prot });
    ofMatIcon(ctx, 'bua_bh', mx + mw - 64, by + 34, 32);
    // nút đập
    const ok = canForge(game, it, true) && !f.anim;
    button(ctx, f.anim && !f.auto ? 'Đang đập…' : '⚒  ĐẬP', cx - 110, by + 70, 220, 42, () => { f.auto = 0; start(game, it); }, { size: 18, primary: ok });
    button(ctx, '–', mx + 30, by + 118, 30, 28, () => { f.autoTo = Math.max(it.lv + 1, f.autoTo - 1); }, { size: 13 });
    text(ctx, `+${Math.max(it.lv + 1, f.autoTo)}`, mx + 82, by + 138, 15, '#ffe7a8', { align: 'center', bold: true });
    button(ctx, '+', mx + 104, by + 118, 30, 28, () => { f.autoTo = Math.min(OF_MAX, Math.max(it.lv + 1, f.autoTo) + 1); }, { size: 13 });
    button(ctx, f.auto ? '■ Dừng tự đập' : '⟳ Tự đập tới mốc này', mx + 142, by + 118, 200, 28, () => { if (f.auto) { f.auto = 0; return; } f.autoTo = Math.max(it.lv + 1, f.autoTo); f.auto = 1; start(game, it); if (!f.anim) f.auto = 0; }, { size: 12, primary: !!f.auto });
  }
  // nhật ký
  let gy = y + h - 18 - Math.min(2, f.log.length) * 16;
  for (const L of f.log.slice(0, 2)) { text(ctx, `${L.ok ? '✓' : '✕'} ${L.name}: +${L.from} → +${L.to}${L.prot && !L.ok ? ' (bùa)' : ''} · ${Math.round(L.ch * 100)}%`, mx + 16, gy, 12, L.ok ? '#9fe68a' : '#ff9a7a', { max: mw - 30 }); gy += 17; }

  // ===== phải: chỉ số + hào quang + chuyển cường hóa =====
  const rx = x + 850, rw = w - 868; let ry = y + 64;
  box(ctx, rx - 6, y + 56, rw + 12, h - 72, 12, 'rgba(255,255,255,0.03)');
  text(ctx, 'Chỉ số khi lên cấp', rx, ry + 12, 15, GOLD, { bold: true }); ry += 34;
  const s0 = ogStats(it), s1 = it.lv < OF_MAX ? ogStats({ ...it, lv: it.lv + 1 }) : s0;
  for (const k of [...Object.keys(ogMain(it)), ...(s1.skUp ? ['skUp'] : [])]) { text(ctx, OG_STAT[k], rx, ry, 12, DIM); text(ctx, `${ogPct(k, s0[k] - 0)}  →  ${ogPct(k, s1[k])}`, rx + rw, ry, 12, '#9fe68a', { align: 'right', bold: true }); ry += 19; }
  text(ctx, `Dòng phụ ×${(1 + 0.03 * it.lv).toFixed(2)} → ×${(1 + 0.03 * Math.min(OF_MAX, it.lv + 1)).toFixed(2)}`, rx, ry, 12, '#9fd0ff'); ry += 26;
  // hào quang toàn thân
  const bl = ofBodyLv(st), worn = wornOf(st).length;
  text(ctx, 'Hào quang toàn thân', rx, ry + 4, 15, GOLD, { bold: true }); ry += 22;
  text(ctx, worn < OG_SLOTS.length ? `Cần mặc đủ 10 món (đang ${worn}/10)` : `Món thấp nhất: +${bl}`, rx, ry + 4, 12, worn < OG_SLOTS.length ? '#ff9a7a' : INK); ry += 20;
  for (const [lv, , desc] of OF_SET) { const on = worn >= OG_SLOTS.length && bl >= lv, c = OF_TCOL[ofTier(lv)];
    box(ctx, rx - 2, ry - 2, rw + 4, 38, 6, on ? rgb(c, 0.16) : 'rgba(255,255,255,0.03)', on ? rgb(c, 0.7) : null);
    text(ctx, `Toàn thân +${lv}`, rx + 6, ry + 14, 12, on ? rgb(c) : DIM, { bold: true }); text(ctx, desc, rx + 6, ry + 30, 10, on ? INK : DIM, { max: rw - 12 }); ry += 42; }
  // chuyển cường hóa: từ món cùng ô có cấp cao hơn
  const src = g.bag.filter(b => b !== it && b.slot === it.slot && (b.lv || 0) > (it.lv || 0) + 1).sort((a, b) => b.lv - a.lv).slice(0, 2);
  ry += 6; text(ctx, 'Chuyển cường hóa sang món này', rx, ry + 4, 13, GOLD, { bold: true }); ry += 14;
  if (!src.length) text(ctx, 'Không có món cùng ô cấp cao hơn.', rx, ry + 16, 11, DIM);
  for (const sI of src) { button(ctx, `Từ ${ogName(sI)} → +${sI.lv - 1} · ${sI.lv * 4} đá`, rx, ry + 4, rw, 26, () => { if (!f.anim) transfer(game, sI, it); }, { size: 10 }); ry += 30; }
  ctx.restore();
}
