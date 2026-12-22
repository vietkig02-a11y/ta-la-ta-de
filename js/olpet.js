// Bản Online · LINH THÚ, TỌA KỴ, DANH HIỆU (lối Hiệp Sĩ Online). Model 8 hướng mượn của bản cốt truyện (assets/pets, assets/mounts).
// · Linh thú: nở từ trứng (boss, tinh anh rơi; mua ở bảng Linh thú), đi theo đánh quái, lên cấp theo số quái hạ, cộng chỉ số cho chủ
// · Tọa kỵ: mua bằng bạc theo cấp, phím ` (hoặc nút) để cưỡi/xuống, tăng tốc chạy
// · Danh hiệu: đạt thành tích thì mở, đeo một danh hiệu để nhận chỉ số và hiện trên đầu (người chơi khác cũng thấy)
import { W, H, bus, input } from './core.js?v=963330';
import { addText, addFx, pfx, fitS, PFX, applyStatus } from './combat.js?v=963330';
import { ui, button, toast, note, FONT } from './ui.js?v=963330';
import { save } from './quest.js?v=963330';
import { PETS, PET_Q, EGGS, MOUNTS, drawPet, mountAtlas } from './pets.js?v=963330';
import { olState } from './online.js?v=963330';

const GOLD = '#d9b56a', INK = '#f3e9d2', DIM = '#b9ab8e';
const rgb = (c, a = 1) => `rgba(${c.join(',')},${a})`;
function text(ctx, s, x, y, sz = 16, col = INK, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 4; ctx.fillText(s, x, y, o.max); ctx.shadowBlur = 0; }
const G = () => globalThis.__tldGame;
const PB = Object.fromEntries(PETS.map((p, i) => [p.id, { ...p, i }]));
export const PET_MAXLV = 30;
const petNeed = lv => Math.round(40 * lv ** 1.5);
const EGG_PRICE = [500, 2000, 6000, 15000];
// tọa kỵ bán bằng bạc (cấp cần · giá · tốc chạy)
export const OL_MOUNTS = [
  { id: 'xetrau', lv: 5, price: 1500, spd: 1.2 }, { id: 'tuanma', lv: 10, price: 4000, spd: 1.35 }, { id: 'xengua', lv: 15, price: 8000, spd: 1.4 },
  { id: 'moto', lv: 20, price: 15000, spd: 1.5 }, { id: 'thuyenrong', lv: 25, price: 25000, spd: 1.55 }, { id: 'ngukiem', lv: 30, price: 40000, spd: 1.6 },
];
const MB = Object.fromEntries(MOUNTS.map((m, i) => [m.id, { ...m, i }]));
// danh hiệu: điều kiện · chỉ số khi đeo
export const TITLES = [
  { id: 'tanthu', name: 'Tân Thủ Giang Hồ', req: 'Đạt cấp 5', ok: o => o.lv >= 5, b: { hp: 0.02 } },
  { id: 'bachquai', name: 'Bách Quái Sát', req: 'Hạ 500 quái', ok: o => o.kills >= 500, b: { atk: 0.02 } },
  { id: 'thienquai', name: 'Thiên Quái Đồ', req: 'Hạ 3000 quái', ok: o => o.kills >= 3000, b: { atk: 0.04, crit: 1 } },
  { id: 'dolong', name: 'Đồ Long Hiệp', req: 'Hạ 10 boss', ok: o => (o.ach.boss || 0) >= 10, b: { atk: 0.03, crit: 2 } },
  { id: 'thuluyen', name: 'Thử Luyện Giả', req: 'Vượt Ải Thử Luyện 5 lần', ok: o => (o.ach.dg || 0) >= 5, b: { red: 0.03, hp: 0.02 } },
  { id: 'hauthien', name: 'Hậu Thiên Cao Thủ', req: 'Đạt cấp 20', ok: o => o.lv >= 20, b: { hp: 0.04, atk: 0.02 } },
  { id: 'tamtrong', name: 'Hậu Thiên Tam Trọng', req: 'Đạt cấp 30', ok: o => o.lv >= 30, b: { atk: 0.05, hp: 0.05 } },
  { id: 'tydau', name: 'Tỷ Đấu Vương', req: 'Thắng 10 trận PK', ok: o => (o.ach.pk || 0) >= 10, b: { atk: 0.04, dodge: 0.02 } },
  { id: 'phuho', name: 'Phú Hộ Vân Sơn', req: 'Có 50.000 bạc', ok: o => o.gold >= 50000, b: { qi: 30 } },
  { id: 'thuvuong', name: 'Ngự Thú Sư', req: 'Linh thú đạt cấp 20', ok: o => (o.pets.list || []).some(p => p.lv >= 20), b: { atk: 0.02, hp: 0.02 } },
];
const TB = Object.fromEntries(TITLES.map(t => [t.id, t]));
const tOk = (o, t) => !!(o.titlesU[t.id] || (t.ok(o) && (o.titlesU[t.id] = 1)));
const statTxt = b => Object.entries(b).map(([k, v]) => ({ atk: 'Công', hp: 'Máu', red: 'Thủ', crit: 'Chí mạng', dodge: 'Né', qi: 'Chân khí', spd: 'Tốc chạy', def: 'Thủ' }[k] + ' +' + (k === 'qi' ? v : k === 'crit' ? v + '%' : Math.round(v * 1000) / 10 + '%'))).join(', ');

function pstate(st) { const o = olState(st); o.pets = o.pets || { list: [], active: null, eggs: [0, 0, 0, 0], seq: 1 }; o.mounts = o.mounts || {}; o.ach = o.ach || {}; o.titlesU = o.titlesU || {}; return o; }
// chỉ số cộng (online.js olStats đọc)
globalThis.__olBonus = st => {
  const o = pstate(st), b = {};
  const a = o.pets.list.find(x => x.uid === o.pets.active); if (a && PB[a.id]) { const k = 0.25 + 0.75 * a.lv / PET_MAXLV; for (const [s, v] of Object.entries(PB[a.id].stat)) { const kk = s === 'def' ? 'red' : s; b[kk] = (b[kk] || 0) + v * k; } }
  const t = TB[o.title]; if (t && tOk(o, t)) for (const [s, v] of Object.entries(t.b)) b[s] = (b[s] || 0) + v;
  return b;
};
export const mountSpd = st => { const o = pstate(st); const M = o.mountOn && OL_MOUNTS.find(m => m.id === o.mount); return M ? M.spd : 1; };

// ---------- trứng, nở, cho ăn ----------
function hatch(game, tier) {
  const o = pstate(game.state); if (!(o.pets.eggs[tier] > 0)) return; if (o.pets.list.length >= 12) { toast('Chuồng linh thú đã đầy (12).', false); return; }
  o.pets.eggs[tier]--; let r = Math.random() * 100, q = 0; for (let i = 0; i < EGGS[tier].odds.length; i++) if ((r -= EGGS[tier].odds[i]) < 0) { q = i; break; }
  const pool = PETS.filter(p => p.q === q), P = pool[Math.floor(Math.random() * pool.length)] || PETS[0];
  const pet = { uid: o.pets.seq++, id: P.id, lv: 1, exp: 0 }; o.pets.list.push(pet); if (!o.pets.active) o.pets.active = pet.uid;
  toast(`Trứng nở: ${P.name} · ${PET_Q[P.q].name} phẩm!`, true); bus.emit('sfx', 'upgrade'); refresh(game); save(game.state);
}
function petGain(game, pet, n) { if (pet.lv >= PET_MAXLV) return; pet.exp += n; while (pet.lv < PET_MAXLV && pet.exp >= petNeed(pet.lv)) { pet.exp -= petNeed(pet.lv); pet.lv++; note(`${PB[pet.id].name} lên cấp ${pet.lv}`, PET_Q[PB[pet.id].q].col); refresh(game); } }
function refresh(game) { if (globalThis.__olRefresh) globalThis.__olRefresh(); }
bus.on('enemy_dead', ({ e }) => {
  const game = G(); if (!game || !game.state || !game.state.online || !e || e.olLv == null || e._petDone) return; e._petDone = true;
  const o = pstate(game.state), kind = e.olKind || 'mob';
  if (kind === 'boss') o.ach.boss = (o.ach.boss || 0) + 1;
  const pet = o.pets.list.find(x => x.uid === o.pets.active); if (pet) petGain(game, pet, kind === 'boss' ? 150 : kind === 'elite' ? 35 : 6 + Math.floor(e.olLv / 3));
  const ch = kind === 'boss' ? 0.3 : kind === 'elite' ? 0.04 : 0.002;
  if (Math.random() < ch) { const tier = kind === 'boss' ? (Math.random() < 0.3 ? 2 : 1) : 0; o.pets.eggs[tier]++; note(`Nhặt được ${EGGS[tier].name}! (U để ấp)`, [255, 230, 160]); }
});
bus.on('ol_dg_win', () => { const g = G(); if (g && g.state) { const o = pstate(g.state); o.ach.dg = (o.ach.dg || 0) + 1; } });
bus.on('ol_pk_win', () => { const g = G(); if (g && g.state) { const o = pstate(g.state); o.ach.pk = (o.ach.pk || 0) + 1; } });

// ---------- linh thú đi theo, đánh quái ----------
const RT = { a: null };
export function petActors() { return RT.a && !RT.a.hidden ? [RT.a] : []; }
export function olPetTick(game, dt) {
  const st = game.state, p = game.player; if (!st || !st.online || !p) { RT.a = null; return; }
  const o = pstate(st);
  RT.tT = (RT.tT || 0) - dt; if (RT.tT <= 0) { RT.tT = 2; for (const t of TITLES) if (!o.titlesU[t.id] && t.ok(o)) { o.titlesU[t.id] = 1; note(`Mở danh hiệu 「${t.name}」 (Y để đeo)`, [255, 207, 106]); } }
  // tọa kỵ
  if (input.hit('`') && !ui.panel && !ui.dialog) toggleMount(game);
  const M = o.mountOn && MB[o.mount]; p.mount = M || null;
  if (M) { const moving = p.anim === 'run'; p._mRun = moving; if (moving) { p.anim = 'walk'; p.frame = 0; } }
  if (p.dead && o.mountOn) o.mountOn = false;
  // linh thú
  const pet = o.pets.list.find(x => x.uid === o.pets.active); if (!pet || !PB[pet.id]) { RT.a = null; return; }
  let a = RT.a; if (!a || a.pet !== pet) a = RT.a = { isPet: true, pet, x: p.x - 70, y: p.y + 20, cd: 1, t: 0, face: 1, hop: 0, dir: 0, draw(ctx) { drawPet(ctx, this); } };
  const P = PB[pet.id], Q = PET_Q[P.q]; a.t += dt; a.cd -= dt; a.hidden = !!(p.hidden || game.cutscene);
  let tg = null, bd = 450; for (const e of game.enemies) { if (e.dead || e.friendly || e.yielded) continue; const d = Math.hypot(e.x - p.x, e.y - p.y); if (d < bd) { bd = d; tg = e; } }
  const tx = tg ? tg.x + (a.x < tg.x ? -60 : 60) : p.x - 70, ty = tg ? tg.y + 6 : p.y + 24, dx = tx - a.x, dy = ty - a.y, l = Math.hypot(dx, dy), sp = Math.max(280, p.speed * 1.1);
  if (l > 8) { const k = Math.min(l, sp * dt * (l > 500 ? 3 : 1)); a.x += dx / l * k; a.y += dy / l * k; if (Math.abs(dx) > 3) a.face = dx < 0 ? -1 : 1; a.dir = dir8(dx, dy); a.hop += dt * 10; a.movT = 0.15; }
  a.movT = (a.movT || 0) - dt; if (l > 900) { a.x = p.x - 60; a.y = p.y + 20; }
  if (tg && a.cd <= 0 && Math.hypot(tg.x - a.x, (tg.y - a.y) * 1.3) < 95) {
    a.cd = 1.2; a.lunge = 0.18; a.dir = dir8(tg.x - a.x, tg.y - a.y);
    globalThis.__olDmg(tg, 0, p, { olK: (0.15 + 0.012 * pet.lv) * Q.k, stagger: 0.15 });
    if (P.st && Math.random() < (P.stp ?? 0.25)) applyStatus(tg, P.st, P.st === 'choang' ? 0.6 : 2.5);
    if (P.el && PFX[P.el]) pfx(P.el, tg.x, tg.y - 45, { s: fitS(P.el, 80 + 10 * P.q), world: true, speed: 1.3 });
  }
  if (a.lunge > 0) a.lunge -= dt;
}
const dir8 = (dx, dy) => { const a = Math.atan2(dy, dx); return [6, 7, 0, 1, 2, 3, 4, 5][((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8]; };
export function toggleMount(game) { const o = pstate(game.state), p = game.player; if (!o.mount) { toast('Chưa có tọa kỵ: mua ở bảng Linh thú (U) → Tọa kỵ.', false); return; } o.mountOn = !o.mountOn; addFx('ring', p.x, p.y - 20, { color: '#ffe7a8', life: 0.5 }); bus.emit('sfx', o.mountOn ? 'dash' : 'pop'); refresh(game); save(game.state); }

// ---------- BẢNG LINH THÚ & TỌA KỴ (U) ----------
function frame(ctx, title, w = 920, h = 560) {
  const x = W / 2 - w / 2, y = H / 2 - h / 2 - 10;
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(24,16,10,0.97)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, title, x + w / 2, y + 36, 24, GOLD, { align: 'center', bold: true });
  button(ctx, '✕', x + w - 46, y + 12, 34, 30, () => { ui.panel = null; }, { size: 14 });
  return [x, y, w, h];
}
function petPreview(ctx, id, lv, x, y, s) { const a = { isPet: true, pet: { id, lv }, x, y, face: 1, hop: performance.now() / 120, dir: Math.floor(performance.now() / 1200) % 8, t: 0, movT: 0.1 }; ctx.save(); drawPet(ctx, a); ctx.restore(); }
export function drawPetPanel(ctx, game) {
  const st = game.state, o = pstate(st), view = ui.olPetView || 0;
  const [x, y, w] = frame(ctx, view ? 'Tọa Kỵ' : 'Linh Thú');
  button(ctx, 'Linh thú', x + 24, y + 14, 110, 30, () => { ui.olPetView = 0; }, { primary: !view, size: 13 });
  button(ctx, 'Tọa kỵ', x + 140, y + 14, 110, 30, () => { ui.olPetView = 1; }, { primary: view === 1, size: 13 });
  text(ctx, `Bạc ${o.gold}`, x + w - 70, y + 64, 14, '#ffd76a', { align: 'right', bold: true });
  if (view === 1) {
    OL_MOUNTS.forEach((m, i) => { const M = MB[m.id], cx = x + 24 + (i % 3) * 292, cy = y + 74 + Math.floor(i / 3) * 210, own = !!o.mounts[m.id], cur = o.mount === m.id;
      ctx.fillStyle = cur ? 'rgba(255,220,140,0.12)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(cx, cy, 282, 200, 10); ctx.fill(); if (cur) { ctx.strokeStyle = GOLD; ctx.stroke(); }
      const A = mountAtlas('mo_' + m.id); if (A) A.draw(ctx, 'walk', Math.floor(performance.now() / 900) % 8, performance.now() / 120, cx + 70, cy + 150, 110 / (118 * (A.m.res || 1)));
      text(ctx, M.name, cx + 140, cy + 30, 15, rgb(M.col), { bold: true, max: 136 }); text(ctx, `Tốc chạy ×${m.spd}`, cx + 140, cy + 54, 13, INK); text(ctx, `Cần cấp ${m.lv}`, cx + 140, cy + 74, 12, o.lv >= m.lv ? DIM : '#ff9a7a');
      if (!own) button(ctx, `Mua · ${m.price} bạc`, cx + 136, cy + 150, 136, 34, () => { if (o.lv < m.lv) return toast(`Cần cấp ${m.lv}.`, false); if (o.gold < m.price) return toast('Không đủ bạc.', false); o.gold -= m.price; o.mounts[m.id] = 1; o.mount = m.id; o.mountOn = true; bus.emit('sfx', 'upgrade'); refresh(game); save(st); }, { size: 12, primary: o.lv >= m.lv && o.gold >= m.price });
      else button(ctx, cur ? (o.mountOn ? 'Xuống (`)' : 'Cưỡi (`)') : 'Chọn', cx + 136, cy + 150, 136, 34, () => { if (!cur) { o.mount = m.id; o.mountOn = true; } else o.mountOn = !o.mountOn; refresh(game); save(st); }, { size: 12, primary: cur }); });
    return;
  }
  // linh thú
  const act = o.pets.list.find(p => p.uid === o.pets.active);
  if (act) { const P = PB[act.id]; petPreview(ctx, act.id, act.lv, x + 110, y + 230, 120);
    text(ctx, P.name, x + 200, y + 110, 20, rgb(PET_Q[P.q].col), { bold: true }); text(ctx, `${PET_Q[P.q].name} phẩm · cấp ${act.lv}/${PET_MAXLV}`, x + 200, y + 134, 14, INK);
    text(ctx, `Kinh nghiệm ${act.exp}/${petNeed(act.lv)} · lên cấp khi chủ hạ quái`, x + 200, y + 156, 12, DIM);
    const k = 0.25 + 0.75 * act.lv / PET_MAXLV, sb = {}; for (const [s, v] of Object.entries(P.stat)) sb[s] = Math.round(v * k * 1000) / 1000;
    text(ctx, `Cộng cho chủ: ${statTxt(sb)}`, x + 200, y + 180, 13, '#9fe68a', { max: 460 }); text(ctx, P.d || '', x + 200, y + 204, 12, DIM, { max: 640 });
    text(ctx, `Đòn đánh: ${Math.round((0.15 + 0.012 * act.lv) * PET_Q[P.q].k * 100)}% công lực của chủ`, x + 200, y + 228, 12, INK); }
  else text(ctx, 'Chưa có linh thú xuất chiến. Ấp trứng bên dưới để có linh thú đầu tiên.', x + 40, y + 140, 15, DIM);
  // danh sách
  o.pets.list.forEach((pt, i) => { const P = PB[pt.id]; if (!P) return; const cx = x + 24 + (i % 6) * 146, cy = y + 270 + Math.floor(i / 6) * 74, on = pt.uid === o.pets.active;
    ctx.fillStyle = on ? 'rgba(255,220,140,0.14)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(cx, cy, 138, 66, 8); ctx.fill();
    text(ctx, P.name, cx + 8, cy + 22, 12, rgb(PET_Q[P.q].col), { bold: true, max: 124 }); text(ctx, `Cấp ${pt.lv}${on ? ' · xuất chiến' : ''}`, cx + 8, cy + 42, 11, on ? GOLD : DIM);
    if (!on) button(ctx, 'Xuất chiến', cx + 8, cy + 46, 70, 18, () => { o.pets.active = pt.uid; refresh(game); save(st); }, { size: 9 });
    button(ctx, 'Thả', cx + 86, cy + 46, 44, 18, () => { if (confirm(`Thả ${P.name} về rừng?`)) { o.pets.list = o.pets.list.filter(x => x !== pt); if (on) o.pets.active = null; refresh(game); save(st); } input.keys.clear(); }, { size: 9 }); });
  // trứng
  const ey = y + 430; text(ctx, 'Trứng linh thú (boss, tinh anh có thể rơi trứng):', x + 24, ey, 13, GOLD, { bold: true });
  EGGS.forEach((E, t) => { const cx = x + 24 + t * 222, n = o.pets.eggs[t] || 0;
    ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(cx, ey + 10, 214, 96, 8); ctx.fill();
    text(ctx, `${E.name} · có ${n}`, cx + 10, ey + 32, 13, INK, { bold: true, max: 196 }); text(ctx, `Phẩm: ${E.odds.map((v, i) => v ? PET_Q[i].name + ' ' + v + '%' : '').filter(Boolean).join(' · ')}`, cx + 10, ey + 52, 10, DIM, { max: 196 });
    if (n) button(ctx, 'Ấp', cx + 10, ey + 64, 70, 30, () => hatch(game, t), { primary: true, size: 12 });
    button(ctx, `Mua ${EGG_PRICE[t]} bạc`, cx + 86, ey + 64, 118, 30, () => { if (o.gold < EGG_PRICE[t]) return toast('Không đủ bạc.', false); o.gold -= EGG_PRICE[t]; o.pets.eggs[t] = (o.pets.eggs[t] || 0) + 1; bus.emit('sfx', 'ding'); save(st); }, { size: 11 }); });
}
// ---------- BẢNG DANH HIỆU (Y) ----------
export function drawTitlePanel(ctx, game) {
  const st = game.state, o = pstate(st);
  const [x, y, w] = frame(ctx, 'Danh Hiệu', 820, 520);
  text(ctx, 'Đạt điều kiện để mở danh hiệu. Chỉ đeo được một danh hiệu: nhận chỉ số và hiện trên đầu.', x + 30, y + 70, 13, DIM);
  TITLES.forEach((t, i) => { const cx = x + 24 + (i % 2) * 390, cy = y + 86 + Math.floor(i / 2) * 80, ok = tOk(o, t), on = o.title === t.id;
    ctx.fillStyle = on ? 'rgba(255,220,140,0.14)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(cx, cy, 380, 72, 8); ctx.fill(); if (on) { ctx.strokeStyle = GOLD; ctx.stroke(); }
    text(ctx, `「${t.name}」`, cx + 12, cy + 26, 16, ok ? '#ffcf6a' : DIM, { bold: true }); text(ctx, `${t.req} · ${statTxt(t.b)}`, cx + 12, cy + 52, 12, ok ? INK : DIM, { max: 260 });
    if (ok) button(ctx, on ? 'Tháo' : 'Đeo', cx + 290, cy + 20, 76, 32, () => { o.title = on ? '' : t.id; refresh(game); save(st); }, { size: 13, primary: !on }); else text(ctx, 'Chưa đạt', cx + 328, cy + 42, 12, DIM, { align: 'center' }); });
}
export const titleName = st => { const o = pstate(st); return TB[o.title] && tOk(o, TB[o.title]) ? TB[o.title].name : ''; };
globalThis.__olMountSpd = mountSpd;
globalThis.__olTitleName = titleName;
globalThis.__olPetId = st => { const o = pstate(st), a = o.pets.list.find(x => x.uid === o.pets.active); return a ? a.id : ''; };
globalThis.__olDrawPet = (ctx, a) => drawPet(ctx, a);
// danh hiệu trên đầu chính mình
export function drawOwnTitle(ctx, game) {
  const p = game.player, sc = game.scene; if (!p || !sc || p.hidden) return; const t = titleName(game.state); if (!t) return;
  const lift = p.mount ? 60 : 0, [sx, sy] = sc.toScreen(p.x, p.y - 150 * sc.scaleAt(p.y) - lift);
  text(ctx, `「${t}」`, sx, sy, 13, '#ffcf6a', { align: 'center', bold: true });
}
globalThis.__olToggleMount = toggleMount;
