// KHÍ HUYẾT & CHÂN KHÍ cho bản Online (lối Hiệp Sĩ Online)
// · Hồi tự nhiên theo nhịp 5 giây (chỉ số Hồi khí huyết / Hồi chân khí mỗi 5 giây: Thể chất, Tinh thần, cấp, trang bị)
// · Thoát chiến (5 giây không đánh và không bị đánh): mỗi nhịp hồi thêm 3% khí huyết, 4% chân khí
// · Trong thành: hồi mỗi giây 4% · Thiền định (X, đứng yên ngoài giao chiến): hồi mỗi giây 3% và tích lũy một chút kinh nghiệm
// · Đan dược hồi dần trong 3 giây, mỗi loại hồi chiêu riêng, tự chọn bậc vừa đủ · Tiên Lộ Hoàn hồi ngay 30%
// · Đánh thường hồi 1.5% chân khí mỗi đòn trúng · Hút chân khí và hồi theo % khí huyết đã mất từ trang bị
// · Huyết đan hồi theo % khí huyết tối đa (có mức tối thiểu)
import { W, H, bus, input, assets } from './core.js?v=136064';
import { addText, addFx } from './combat.js?v=136064';
import { ui, button, toast, FONT } from './ui.js?v=136064';
import { save } from './quest.js?v=136064';
import { dtHeal } from './oldt.js?v=136064';
import { OL_ITEMS, OL_VITAL as V, OL_SAFE, olMobExp, olCap } from './oldata.js?v=136064';
import { olGainExp } from './online.js?v=136064';
import { cell } from './olart.js?v=136064';
import { dressOf } from './olvk.js?v=136064';
import { phuNoHeal } from './olphu.js?v=136064';
import { petPot } from './olpetd.js?v=136064';

const GOLD = '#d9b56a', INK = '#f3e9d2', DIM = '#b9ab8e';
const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
function text(ctx, s, x, y, sz = 16, col = INK, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.fillText(s, x + 1, y + 1.5, o.max); ctx.fillStyle = col; ctx.fillText(s, x, y, o.max); }
const TIERS = { hp: ['hp1', 'hp2', 'hp3'], mp: ['mp1', 'mp2', 'mp3'] };
const HP_AT = [0.3, 0.45, 0.6, 0.75], MP_AT = [0.15, 0.25, 0.4, 0.6];
// lượng hồi của một viên: huyết đan lấy mức lớn hơn giữa số cố định và % khí huyết tối đa
const potAmt = (p, I, kd) => kd === 'hp' ? Math.max(I.hp, Math.round(p.maxHp * (I.pct || 0))) : I.mp;

const vs = p => p._v = p._v || { ct: 99, tick: 0, sit: false, hot: {}, last: p.hp };
export const inCombat = p => !!p && vs(p).ct < V.outT;
// gọi khi người chơi gây sát thương (online.js __olDmg)
export function vitalHit(p) { if (p) { const v = vs(p); v.ct = 0; v.sit = false; } }

// ---------- THIỀN ĐỊNH: mỗi 10 giây nhận chừng sáu phần mười kinh nghiệm của một con quái cùng cấp (rất ít so với đi săn) ----------
const THIEN_T = 10;
export const thienExp = o => o.lv >= olCap(o) ? 0 : Math.max(1, Math.round(olMobExp(o.lv) * 0.6));
export function thienToggle(game) {
  const p = game.player; if (!p || p.dead) return; const v = vs(p); if (v.sit) { v.sit = false; return; }
  if (game._inst || game._dg || game._kiep) return addText(p.x, p.y - 140, 'Trong trận không thể thiền định', '#ff9a7a', 15); if (v.ct < V.outT) return addText(p.x, p.y - 140, 'Đang giao chiến, không thể thiền định', '#ff9a7a', 15);
  if (game.state.autoFight) game.state.autoFight = false; globalThis.__autoMove = null; game._olRoute = null; v.sit = true; v.tick = 0; v.med = 0; v.st = performance.now(); addText(p.x, p.y - 150, 'Thiền định', '#bfe3ff', 18); bus.emit('sfx', 'soul');
}

// ---------- mỗi khung hình (olPlayerUpdate gọi, S = olStats) ----------
export function vitalUpdate(game, p, dt, S) {
  const v = vs(p);
  if (p.dead) { v.hot = {}; v.sit = false; v.last = 0; return; }
  if (p.hp < v.last - 0.5) { v.ct = 0; v.sit = false; }   // vừa mất máu = đang giao chiến
  v.ct += dt;
  const safe = !!(game.scene && OL_SAFE[game.scene.id]), out = v.ct >= V.outT;
  // thiền định: X để ngồi / đứng dậy; tự đứng dậy khi di chuyển, ra đòn, bị đánh
  if (input.hit('x')) thienToggle(game);
  if (v.sit && (p.anim === 'run' || p.combo || p.atkT > 0 || p.dashT > 0 || !out || game._inst || game._dg)) v.sit = false;
  if (v.sit) { v.med = (v.med || 0) + dt; if (v.med >= THIEN_T) { v.med -= THIEN_T; const g = thienExp(game.state.ol); if (g > 0) { olGainExp(game, g, true); addText(p.x, p.y - 172, `+${g.toLocaleString('vi-VN')} kinh nghiệm`, '#ffe9a0', 14); } } }
  // nhịp hồi
  const fast = safe || v.sit, iv = fast ? 1 : V.tick;
  v.tick += dt;
  if (v.tick >= iv) { v.tick -= iv;
    const k = iv / V.tick; let hp = (S.hpReg + Math.max(0, p.maxHp - p.hp) * (S.lost || 0)) * k, mp = S.mpReg * k;
    if (safe) { hp += p.maxHp * V.townP; mp += p.maxQi * V.townP; }
    else if (v.sit) { hp += p.maxHp * V.sitP; mp += p.maxQi * V.sitP; }
    else if (out) { hp += p.maxHp * V.outHp; mp += p.maxQi * V.outMp; }
    mp += Math.max(0, p.maxQi - p.qi) * (S.lostM || 0) * k; if (p._dt) { const q = dtHeal(p); hp *= q; mp *= q; }   // hồi theo phần đã mất (trang bị) · Huyết Mạch Nghịch Lưu làm hồi kém đi
    if (!safe && phuNoHeal(game.state)) hp = 0;   // Hóa Huyết Phù chưa tinh luyện: mất tự hồi phục
    const dh = Math.min(p.maxHp - p.hp, hp), dm = Math.min(p.maxQi - p.qi, mp);
    p.hp += Math.max(0, dh); p.qi += Math.max(0, dm);
    if (!fast || v.sit) { if (dh >= 1) addText(p.x - 26, p.y - 120, '+' + Math.round(dh), '#9ff0b0', 13); if (dm >= 1) addText(p.x + 26, p.y - 120, '+' + Math.round(dm), '#9fc8ff', 13); }
    if (v.sit && (dh >= 1 || dm >= 1)) addFx('heal', p.x, p.y, {});
  }
  // đan dược hồi dần
  for (const kd of ['hp', 'mp']) { const h = v.hot[kd]; if (!h) continue; h.t -= dt;
    while (h.t <= 0 && h.n > 0) { h.t += 0.5; h.n--; const per = h.per * (p._dt ? dtHeal(p) : 1), add = kd === 'hp' ? Math.min(p.maxHp - p.hp, per) : Math.min(p.maxQi - p.qi, per);
      if (kd === 'hp') p.hp += add; else p.qi += add; if (add >= 1) addText(p.x + (kd === 'hp' ? -10 : 10), p.y - 135, '+' + Math.round(add), kd === 'hp' ? '#7dff9a' : '#8fd0ff', 15); }
    if (h.n <= 0) delete v.hot[kd]; }
  p.hp = Math.min(p.hp, p.maxHp); p.qi = Math.min(p.qi, p.maxQi); v.last = p.hp;
}

// ---------- dùng thuốc ----------
const has = (o, id) => (o.items[id] || 0) > 0 && o.lv >= OL_ITEMS[id].lv;
export function potCount(o, kd) { return (kd === 'tl' ? ['tienlo'] : TIERS[kd]).reduce((a, id) => a + (o.items[id] || 0), 0); }
export function usePot(game, kd, auto) {
  const st = game.state, o = st.ol, p = game.player; if (!p || p.dead) return false;
  if ((p.cd['pot_' + kd] || 0) > 0) { if (!auto) addText(p.x, p.y - 130, `Chờ ${Math.ceil(p.cd['pot_' + kd])} giây`, '#c9b8d8', 14); return false; }
  if ((kd === 'hp' || kd === 'tl') && phuNoHeal(st)) { if (!auto || !(p._nhT > performance.now())) { p._nhT = performance.now() + 8000; addText(p.x, p.y - 130, 'Hóa Huyết Phù chưa tinh luyện: không dùng được bình máu', '#ff9a8a', 14); } return false; }
  if (kd === 'dbl') return globalThis.__olUseDbl ? globalThis.__olUseDbl(game) : false;
  if (kd === 'tl') {
    if (!has(o, 'tienlo')) { if (!auto) addText(p.x, p.y - 130, 'Hết Tiên Lộ Hoàn', '#c9b8d8', 15); return false; }
    o.items.tienlo--; const I = OL_ITEMS.tienlo, dh = Math.round(p.maxHp * I.hpP), dm = Math.round(p.maxQi * I.mpP);
    p.hp = Math.min(p.maxHp, p.hp + dh); p.qi = Math.min(p.maxQi, p.qi + dm); p.cd.pot_tl = V.tlCd;
    addText(p.x, p.y - 140, `Tiên Lộ +${dh} · +${dm}`, '#fff2c0', 19); addFx('heal', p.x, p.y, {}); addFx('ring', p.x, p.y - 30, { color: '#fff2c0', life: 0.6 }); bus.emit('sfx', 'upgrade'); return true;
  }
  const cur = kd === 'hp' ? p.hp : p.qi, mx = kd === 'hp' ? p.maxHp : p.maxQi, need = mx - cur; if (need < 1) return false;
  const ids = TIERS[kd].filter(id => has(o, id)); if (!ids.length) { if (!auto) addText(p.x, p.y - 130, kd === 'hp' ? 'Hết Huyết Đan' : 'Hết Hồi Khí Đan', '#c9b8d8', 15); p.cd['pot_' + kd] = 2; return false; }
  // bậc nhỏ nhất đủ bù ~80% lượng thiếu, không thì bậc lớn nhất đang có
  const id = ids.find(i => potAmt(p, OL_ITEMS[i], kd) >= need * 0.8) || ids[ids.length - 1], I = OL_ITEMS[id];
  o.items[id]--; const n = Math.round(V.potT / 0.5);
  vs(p).hot[kd] = { id, per: potAmt(p, I, kd) * petPot(o) / n, n, t: 0 }; p.cd['pot_' + kd] = V.potCd;
  addText(p.x, p.y - 150, I.name, rgb(I.col), 15); bus.emit('sfx', 'ding'); return true;
}
// tự dùng thuốc (online.js gọi khi bật o.auto.pot)
export function autoPot(game) {
  const o = game.state.ol, p = game.player, A = o.auto; if (!A || !A.pot || !p || p.dead) return;
  if (A.tl && p.hp < p.maxHp * 0.2) usePot(game, 'tl', true);
  if (p.hp < p.maxHp * A.hpAt && !vs(p).hot.hp) usePot(game, 'hp', true);
  if (p.qi < p.maxQi * A.mpAt && !vs(p).hot.mp) usePot(game, 'mp', true);
}
// hồi sinh: một nửa khí huyết, chân khí
export function vitalRevive(p) { p.hp = Math.max(1, p.maxHp * V.revive); p.qi = p.maxQi * V.revive; const v = vs(p); v.hot = {}; v.ct = 99; v.last = p.hp; }

// ---------- HUD ----------
function potIcon(ctx, id, x, y, s) {
  const I = OL_ITEMS[id], im = assets.img.ui_dan; if (!I) return;
  if (I.glow) { const g = ctx.createRadialGradient(x, y, 2, x, y, s * 0.7); g.addColorStop(0, rgb(I.glow, 0.55)); g.addColorStop(1, rgb(I.glow, 0)); ctx.fillStyle = g; ctx.fillRect(x - s, y - s, s * 2, s * 2); }
  if (im) ctx.drawImage(im, I.ic * 128, 0, 128, 128, x - s / 2, y - s / 2, s, s);
}
// ô thuốc: số lượng, hồi chiêu dạng quạt, viền sáng khi đang hồi dần
export function potSlot(ctx, game, x, y, kd, key) {
  const o = game.state.ol, p = game.player, v = vs(p), n = potCount(o, kd);
  const id = kd === 'tl' ? 'tienlo' : (TIERS[kd].filter(i => has(o, i)).pop() || TIERS[kd][0]);
  { const g = ctx.createLinearGradient(0, y - 24, 0, y + 24); g.addColorStop(0, '#3a2814'); g.addColorStop(1, '#120b06'); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.roundRect(x - 23, y - 21, 48, 48, 10); ctx.fill();
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x - 24, y - 24, 48, 48, 10); ctx.fill(); ctx.strokeStyle = '#a87a32'; ctx.lineWidth = 2; ctx.stroke(); ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(x - 22, y - 22, 44, 44, 8); }
  ctx.strokeStyle = v.hot[kd] ? (kd === 'hp' ? '#7dff9a' : '#8fd0ff') : GOLD; ctx.lineWidth = v.hot[kd] ? 3 : 1; ctx.stroke(); ctx.lineWidth = 1;
  ctx.globalAlpha = n ? 1 : 0.35; potIcon(ctx, id, x, y, 38); ctx.globalAlpha = 1;
  const cd = Math.max(0, p.cd['pot_' + kd] || 0), cdm = kd === 'tl' ? V.tlCd : V.potCd;
  if (cd > 0) { ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, 21, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * cd / cdm); ctx.closePath(); ctx.fill(); if (cd > 1) text(ctx, String(Math.ceil(cd)), x, y + 6, 15, '#fff', { align: 'center', bold: true }); }
  text(ctx, String(n), x + 20, y + 19, 12, '#fff', { align: 'right', bold: true }); text(ctx, key, x - 19, y - 8, 11, '#ffe28a', { bold: true });
  ui.buttons.push({ x: x - 22, y: y - 22, w: 44, h: 44, onClick: () => usePot(game, kd) });
}
// trạng thái cạnh khung nhân vật: giao chiến / thoát chiến / đả tọa / thuốc đang hồi
let RED = null;
export function drawVitalHud(ctx, game, x, y, noChips) {
  const p = game.player; if (!p) return; const v = vs(p), st = game.state, safe = game.scene && OL_SAFE[game.scene.id], chips = [];
  if (p.dead) return;
  chips.push(v.sit ? ['☯ Thiền định · hồi 3%/giây', '#bfe3ff'] : safe ? ['☘ Trong thành · hồi nhanh', '#9fe68a'] : v.ct < V.outT ? ['⚔ Đang giao chiến', '#ff9a7a'] : ['☯ Thoát chiến · X thiền định', '#d8f0c0']);
  for (const kd of ['hp', 'mp']) { const h = v.hot[kd]; if (h) chips.push([`${OL_ITEMS[h.id].name} ${(h.n * 0.5).toFixed(1)}s`, kd === 'hp' ? '#7dff9a' : '#8fd0ff']); }
  if ((p.cd.pot_tl || 0) > 0) chips.push([`Tiên Lộ chờ ${Math.ceil(p.cd.pot_tl)}s`, '#e8dcc0']);
  ctx.font = `bold 12px ${FONT}`;
  if (!noChips) chips.forEach(([s, c], i) => { const w = ctx.measureText(s).width + 16, yy = y + i * 22;
    ctx.fillStyle = 'rgba(12,8,6,0.72)'; ctx.beginPath(); ctx.roundRect(x, yy, w, 19, 9); ctx.fill(); text(ctx, s, x + 8, yy + 14, 12, c, { bold: true }); });
  // dưới 25% khí huyết: viền đỏ nhấp nháy
  const k = p.hp / p.maxHp; if (k < 0.25) { const a = (0.25 - k) * 1.6 * (0.6 + 0.4 * Math.sin(performance.now() / 160));
    if (!RED) { RED = document.createElement('canvas'); RED.width = W / 8; RED.height = H / 8; const r = RED.getContext('2d'); r.scale(0.125, 0.125); const g = r.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.85); g.addColorStop(0, 'rgba(160,0,0,0)'); g.addColorStop(1, 'rgba(170,0,0,1)'); r.fillStyle = g; r.fillRect(0, 0, W, H); }
    ctx.globalAlpha = Math.min(0.5, a); ctx.drawImage(RED, 0, 0, W, H); ctx.globalAlpha = 1; }
}
// người đang thiền: ngồi kiết già lơ lửng trên đài sen linh khí (assets/olu_sen.webp, 4 × 4 khung, tâm đài ở 50% / 77%). Trả về true khi đã vẽ thay hình thường
export function drawThien(ctx, p) {
  const v = p && p._v; if (!v || !v.sit || p.hidden || p.dead || !p.state || !p.state.ol) return false; const o = p.state.ol, n = performance.now(), t = n / 1000, k = Math.min(1, (n - (v.st || 0)) / 450), e = k * (2 - k), D = dressOf(o.cls, p._of ? (p._of[0] === 't' ? 'k|c' + (p._of[2] || 0) : p._of) : 'k|0000000'), R = D && D.walk; if (!R || !R.thien) return false;
  const sc = p.scale || 0.85, h = (16 + Math.sin(t * 1.5) * 3) * e, x = p.x, y = p.y; ctx.save(); { const g = ctx.createRadialGradient(x, y / 0.42, 6, x, y / 0.42, 84); g.addColorStop(0, 'rgba(6,16,38,0.62)'); g.addColorStop(0.6, 'rgba(6,16,38,0.34)'); g.addColorStop(1, 'rgba(6,16,38,0)'); ctx.scale(1, 0.42); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y / 0.42, 84, 0, 7); ctx.fill(); } ctx.restore();
  cell(ctx, 'olu_sen', 4, 4, Math.floor(t * 11) % 16, x, y - h, 214 * sc * (0.55 + 0.45 * e), { py: 0.77, a: e }); const ok = R.thien(ctx, x, y - h - 7, sc, t); return ok;
}

// ---------- BẢNG HỒI PHỤC (nút trên HUD) ----------
export function drawVitalPanel(ctx, game) {
  const st = game.state, o = st.ol, A = o.auto, p = game.player, S = globalThis.__olStats(st, p);
  const w = 760, h = 520, x = W / 2 - w / 2, y = H / 2 - h / 2 - 10;
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(24,16,10,0.97)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'Hồi Phục · Đan Dược', x + w / 2, y + 36, 24, GOLD, { align: 'center', bold: true });
  button(ctx, '✕', x + w - 46, y + 12, 34, 30, () => { ui.panel = null; }, { size: 14 });
  const L = [`Hồi khí huyết: ${Math.round(S.hpReg)} mỗi 5 giây · Hồi chân khí: ${Math.round(S.mpReg)} mỗi 5 giây`,
    `Thoát chiến (5 giây không giao chiến): mỗi nhịp hồi thêm 3% khí huyết, 4% chân khí`,
    `Thiền định (X): ngồi yên ngoài giao chiến, hồi 3% mỗi giây, mỗi 10 giây thêm ${thienExp(o).toLocaleString('vi-VN')} kinh nghiệm · Trong thành: hồi 4% mỗi giây`,
    `Đánh thường trúng địch hồi ${Math.round(V.basicMp * 1000) / 10}% chân khí${S.lost ? ` · mỗi nhịp hồi thêm ${(S.lost * 100).toFixed(1)}% khí huyết đã mất` : ''}`,
    `Đan dược hồi dần trong 3 giây, mỗi loại chờ 3 giây; bậc cao cần đủ cấp. Tử vong hồi sinh với 50%.`];
  L.forEach((s, i) => text(ctx, s, x + 30, y + 74 + i * 22, 13, i ? DIM : INK, { max: w - 60 }));
  // tự dùng thuốc
  let yy = y + 198; text(ctx, 'Tự dùng thuốc', x + 30, yy, 16, GOLD, { bold: true });
  button(ctx, A.pot ? '◉ Bật' : '○ Tắt', x + 170, yy - 20, 80, 28, () => { A.pot = !A.pot; save(st); }, { size: 12, primary: !!A.pot });
  yy += 30; text(ctx, 'Huyết Đan khi khí huyết dưới', x + 30, yy + 4, 13, INK);
  HP_AT.forEach((t, i) => button(ctx, Math.round(t * 100) + '%', x + 260 + i * 66, yy - 16, 60, 28, () => { A.hpAt = t; save(st); }, { size: 12, primary: Math.abs(A.hpAt - t) < 0.01 }));
  yy += 36; text(ctx, 'Hồi Khí Đan khi chân khí dưới', x + 30, yy + 4, 13, INK);
  MP_AT.forEach((t, i) => button(ctx, Math.round(t * 100) + '%', x + 260 + i * 66, yy - 16, 60, 28, () => { A.mpAt = t; save(st); }, { size: 12, primary: Math.abs(A.mpAt - t) < 0.01 }));
  yy += 36; text(ctx, 'Tiên Lộ Hoàn khi khí huyết dưới 20%', x + 30, yy + 4, 13, INK);
  button(ctx, A.tl ? '◉ Bật' : '○ Tắt', x + 260, yy - 16, 80, 28, () => { A.tl = !A.tl; save(st); }, { size: 12, primary: !!A.tl });
  // túi thuốc
  yy += 32; text(ctx, 'Túi đan dược (mua ở Dược sư, Thương nhân)', x + 30, yy + 6, 14, GOLD, { bold: true });
  Object.entries(OL_ITEMS).filter(([, I]) => !I.nb).forEach(([id, I], i) => { const cx = x + 30 + (i % 4) * 176, cy = yy + 18 + Math.floor(i / 4) * 62, ok = o.lv >= I.lv;
    ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(cx, cy, 168, 56, 8); ctx.fill();
    ctx.globalAlpha = ok ? 1 : 0.4; potIcon(ctx, id, cx + 28, cy + 28, 44); ctx.globalAlpha = 1;
    text(ctx, I.name, cx + 56, cy + 22, 12, ok ? rgb(I.col) : DIM, { bold: true, max: 108 }); text(ctx, ok ? `có ${o.items[id] || 0}` : `cần cấp ${I.lv}`, cx + 56, cy + 42, 12, ok ? INK : '#ff9a7a'); });
}
