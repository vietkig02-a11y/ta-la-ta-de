// BIẾN THÂN · 3 tầng (dựng theo khuôn Trường Sinh Bá Quyền: Kình Thể bị động · Điểm Ý Chí chủ động đốt máu · Tuyệt Cảnh tự bùng).
// Áp dụng cho cả 6 nhân vật điều khiển được. Không đổi model: mỗi nhân vật có hiệu ứng quanh thân độc quyền (assets/bta_<id>.webp), to và đậm dần theo tầng.
//  Tầng 1 · Hóa Hình   (phím 8 / nút): giữ trạng thái, hao 2 chân khí/giây · công +15%, nhận sát thương −15%.
//  Tầng 2 · Bộc Phát   (bấm 8 lần nữa): 12 giây · công +45%, miễn khống chế · đốt 1,2% khí huyết/giây · hồi 40 giây.
//  Tầng 3 · Tuyệt Cảnh (tự bùng khi khí huyết dưới 30% lúc đang biến thân): 8 giây · nhận sát thương −50%, hồi 3% khí huyết/giây, chấn lui · hồi 60 giây.
//  Phím 9 / nút: giải biến thân.
import { W, input, bus } from './core.js?v=625701';
import { CHARACTERS } from './data.js?v=625701';
import { atlases } from './entities.js?v=625701';
import { STATUS, applyStatus, addText, addFx, pfx, fitS, fx, PFX } from './combat.js?v=625701';
import { ui, button, toast } from './ui.js?v=625701';

export const BT = { drain1: 2, dur2: 12, cd2: 40, burn2: 0.012, dur3: 8, cd3: 60, at3: 0.3 };
export const BT_TIER = [null,
  { name: 'Hóa Hình', col: [255, 200, 120], st: 'bt1' },
  { name: 'Bộc Phát', col: [255, 90, 90], st: 'bt2' },
  { name: 'Tuyệt Cảnh', col: [255, 225, 140], st: 'bt3' }];
// model từng tầng của mỗi nhân vật: [atlas, nhuộm] · atlas đầu tiên có thật sẽ được dùng, không có thì nhuộm model đang dùng
export const BT_FORMS = {
  tadiem:       [[['bt_td1', 'tdtt'], null], [['bt_td2', 'tdtt'], null], [['bt_td3', 'tdtt'], 'rgba(255,170,60,0.22)']],   // ảnh truyện ch189 (Trường Sinh Bá Quyền), ch189 (Càng Long), ch191 (Tuyệt Cảnh)
  duchongnhan:  [[['m_dhn2'], null], [['m_dhn3'], null], [['m_dhn4'], null]],
  tantamtu:     [[['ttt_tc'], null], [['ttt_ct'], null], [['ttt_tk'], null]],     // 3 model Tần Tâm Từ anh gửi: Tấn công · Chiêu thức · Tuyệt kỹ
  tadaouan:     [[['nv_tadaouan'], 'rgba(140,210,255,0.25)'], [['bt_tdu2', 'nv_tadaouan'], null], [['bt_tdu2', 'nv_tadaouan'], 'rgba(255,225,140,0.3)']],   // ch83: Tiên Thiên
  nguykhisuong: [[['nv_nguykhisuong'], 'rgba(255,60,80,0.25)'], [['bt_nks2', 'nv_nguykhisuong'], null], [['bt_nks3', 'bt_nks2', 'nv_nguykhisuong'], null]],   // tranh anh gửi: kiếm khí thủy mặc đỏ
  covandao:     [[['covandao'], 'rgba(170,140,255,0.25)'], [['bt_cvd2', 'covandao'], null], [['bt_cvd3', 'covandao'], null]],   // ch82: Bắc Đẩu Thất Tú · Trung Thiên Tử Vi Chân Quyết
};
STATUS.bt1 = { name: 'Biến thân · Hóa Hình', buff: true, col: [255, 200, 120], atk: 1.15, taken: 0.85, g: 'Bt' };
STATUS.bt2 = { name: 'Biến thân · Bộc Phát', buff: true, col: [255, 90, 90], atk: 1.45, g: 'Bp' };
STATUS.bt3 = { name: 'Biến thân · Tuyệt Cảnh', buff: true, col: [255, 225, 140], taken: 0.5, g: 'Tc' };
{ const prev = globalThis.__daoNoStun; globalThis.__daoNoStun = (a, id) => !!(a && a.isPlayer && a.bt && a.bt.tier >= 2 && STATUS[id] && !STATUS[id].buff && (STATUS[id].stun || STATUS[id].speed)) || (prev ? prev(a, id) : false); }

const heroKey = p => p.heroId && BT_FORMS[p.heroId] ? p.heroId : 'tadiem';
function tinted(A, tint) { if (!A || !tint) return A; const T = Object.create(A); T.img = A.source(tint); T._btTint = tint; return T; }
function formAtlas(p, tier) {
  const F = BT_FORMS[heroKey(p)][tier - 1]; if (!F) return null; const [names, tint] = F;
  const base = p.bt.base;
  for (const n of names) { const A = atlases[n]; if (A && A.m && A.m.anims && A.m.anims.walk) return tinted(A, tint); }
  return tinted(base, tint || 'rgba(255,200,120,0.3)');
}
function setTier(p, game, tier) {
  const b = p.bt;
  if (tier === b.tier) return;
  b.tier = tier; b.t = tier === 2 ? BT.dur2 : tier === 3 ? BT.dur3 : 0;
  if (!tier) return;
  const T = BT_TIER[tier], c = T.col;
  addText(p.x, p.y - 200, `【Biến thân · ${T.name}】`, `rgb(${c.join(',')})`, tier === 3 ? 28 : 24);
  addFx('shock', p.x, p.y, { life: 0.6, R: 200 + tier * 50, col: c, world: true });
  const art = PFX.g_rong ? 'g_rong' : PFX.g_thaicuc ? 'g_thaicuc' : null; if (art) pfx(art, p.x, p.y - 30, { s: fitS(art, 220 + tier * 60), world: true });
  fx.shake = Math.max(fx.shake, 6 + tier * 3); bus.emit('sfx', 'soul');
  if (tier === 3) for (const e of game.enemies) { const d = Math.hypot(e.x - p.x, e.y - p.y) || 1; if (!e.dead && d < 280) e.kv = [(e.x - p.x) / d * 520, (e.y - p.y) / d * 320]; }
}
export function btActivate(game) {
  const p = game.player; if (!p || p.dead || p.form === 'soul' || p.soul || game.cutscene) return;
  const b = p.bt = p.bt || { tier: 0, cd2: 0, cd3: 0 };
  if (!b.tier) { if (p.qi < 10) { addText(p.x, p.y - 140, 'Không đủ chân khí để biến thân', '#9fc8ff', 15); return; } p.qi -= 10; setTier(p, game, 1); }
  else if (b.tier === 1) { if (b.cd2 > 0) { addText(p.x, p.y - 140, `Bộc Phát hồi lại sau ${Math.ceil(b.cd2)}s`, '#c9b8d8', 15); return; } b.cd2 = BT.cd2; setTier(p, game, 2); }
}
export function btRelease(game) { const p = game.player; if (p && p.bt && p.bt.tier) { setTier(p, game, 0); addText(p.x, p.y - 140, 'Giải biến thân', '#d9c9a8', 15); } }

export function updateBienThan(game, dt) {
  const p = game.player; if (!p) return; const b = p.bt; const st = game.state;
  if (game.mode === 'play' && !game.cutscene && !ui.panel && !ui.dialog) { if ((!st.admin && input.hit('8')) || input.hit('`')) btActivate(game); if (!st.admin && input.hit('9')) btRelease(game); }
  if (!b) return;
  b.cd2 = Math.max(0, (b.cd2 || 0) - dt); b.cd3 = Math.max(0, (b.cd3 || 0) - dt);
  if (!b.tier) return;
  if (p.dead || p.form === 'soul' || p.soul) { setTier(p, game, 0); return; }
  applyStatus(p, BT_TIER[b.tier].st, 0.6, { quiet: true });
  if (b.tier >= 1) applyStatus(p, 'bt1', 0.6, { quiet: true });
  if (b.tier === 1) { p.qi -= BT.drain1 * dt; if (p.qi <= 0) { p.qi = 0; setTier(p, game, 0); addText(p.x, p.y - 140, 'Cạn chân khí · giải biến thân', '#9fc8ff', 15); return; } }
  if (b.tier === 2) { p.hp = Math.max(1, p.hp - p.maxHp * BT.burn2 * dt); b.t -= dt; if (b.t <= 0) setTier(p, game, 1); }
  if (b.tier === 3) { p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.03 * dt); b.t -= dt; if (b.t <= 0) setTier(p, game, 1); }
  if (b.tier && b.tier < 3 && p.hp < p.maxHp * BT.at3 && b.cd3 <= 0) { b.cd3 = BT.cd3; setTier(p, game, 3); toast('Tuyệt Cảnh: khí huyết dưới 30%, biến thân tầng 3 tự bùng!', false); }
}
// Hiệu ứng quanh thân độc quyền mỗi nhân vật (Gemini vẽ: 4 cột x 4 hàng = 16 khung, nền đen, cộng sáng).
// Biến thân không đổi model; tầng càng cao hiệu ứng càng to và đậm hơn hào quang thường.
const BT_FX = {}; const BT_FXS = [null, { s: 1, a: 0.85 }, { s: 1.3, a: 1 }, { s: 1.6, a: 1, twice: true }];
function fxImg(id) {
  if (BT_FX[id] !== undefined) return BT_FX[id];
  const im = new Image(); BT_FX[id] = null; im.onload = () => { BT_FX[id] = im; }; im.onerror = () => { BT_FX[id] = false; }; im.src = `assets/bta_${id}.webp?v=${(import.meta.url.split('v=')[1] || '')}`; return null;
}
function drawBtFx(ctx, p, tier, t) {
  const im = fxImg(heroKey(p)); if (!im) return false;
  const S = BT_FXS[tier], fw = im.width / 4, fh = im.height / 4, f = Math.floor(t * 12) % 16, sx = (f % 4) * fw, sy = Math.floor(f / 4) * fh;
  const h = 250 * S.s * (p.scale || 1), w = h * fw / fh;
  ctx.save(); const X = p.x - w / 2, Y = p.y - h * 0.86;
  ctx.globalAlpha = S.a; ctx.drawImage(im, sx, sy, fw, fh, X, Y, w, h);                       // lớp màu đậm
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = S.twice ? 0.45 : 0.22; ctx.drawImage(im, sx, sy, fw, fh, X, Y, w, h);   // lớp phát sáng
  ctx.restore(); return true;
}
// hiệu ứng thân + vòng sáng + nhãn tầng dưới chân
export function btActor(game) {
  const p = game && game.player; if (!p || !p.bt || !p.bt.tier || p.dead) return null; const b = p.bt, T = BT_TIER[b.tier];
  return { x: p.x, y: p.y - 0.4, draw(ctx) {
    const t = performance.now() / 1000, c = T.col.join(','), r = 70 + b.tier * 14 + Math.sin(t * 4) * 4;
    drawBtFx(ctx, p, b.tier, t);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(p.x, p.y - 60, 8, p.x, p.y - 60, r * 1.6); g.addColorStop(0, `rgba(${c},${0.18 + 0.08 * b.tier})`); g.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = g; ctx.fillRect(p.x - r * 1.7, p.y - 60 - r * 1.7, r * 3.4, r * 3.4);
    ctx.strokeStyle = `rgba(${c},0.75)`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(p.x, p.y, r, r * 0.38, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.globalCompositeOperation = 'source-over'; ctx.font = 'bold 12px serif'; ctx.textAlign = 'center';
    const lab = `${T.name}${b.t > 0 ? ' ' + Math.ceil(b.t) + 's' : ''}`; ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(p.x - 46, p.y + 30, 92, 16); ctx.fillStyle = `rgb(${c})`; ctx.fillText(lab, p.x, p.y + 42);
    ctx.restore(); } };
}
// nút trên màn hình (dưới 2 nút Tự đánh / Tự dùng chiêu)
export function drawBtBtn(ctx, game) {
  const p = game.player, st = game.state; if (!p || game.mode !== 'play' || game.cutscene || !(st.flags && st.flags.system_on)) return;
  const b = p.bt || { tier: 0, cd2: 0 }, x = W - 224 - 112, y = 78;
  const lab = !b.tier ? 'Biến thân (8)' : b.tier === 1 ? (b.cd2 > 0 ? `Bộc Phát ${Math.ceil(b.cd2)}s` : 'Bộc Phát (8)') : BT_TIER[b.tier].name;
  button(ctx, lab, x, y, 104, 28, () => btActivate(game), { size: 11, primary: !!b.tier, col: '#ffcf7a' });
  if (b.tier) button(ctx, 'Giải (9)', x, y + 32, 104, 24, () => btRelease(game), { size: 11 });
}
