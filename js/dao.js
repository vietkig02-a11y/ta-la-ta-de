// Vạn Đạo: 10 con đường tu luyện phụ (Cổ Trùng, Hồn Tu, Ngự Thú, Luyện Thi, Trận Pháp, Luyện Đan, Phù Lục, Kiếm Tu, Huyết Mạch, Thiên Cơ).
// Phần chạy trong trận: đạo kỹ (phím T / P), phi kiếm hộ thân, linh thú, âm thi, trận pháp, hút máu, bạo kích, né tránh.
import { W, H, assets, bus, input } from './core.js?v=294766';
import { DAO, DAO_BY, DAO_MAX, daoInit, daoLv, daoUnlockCost, daoLvCost, fmtPts, storyReserve, realmName, AURA_CLS, AURA_NAME, auraCls, DAO_TAL, DAO_CRAFT, daoTal, ITEMS, makeEquip, rollQuality, eqName, EQ_Q, CLS_SET, clsMastery, gearMods, LEGEND, QUYEN, quyenOf, SIDE, SIDE_CLS, sideOk, sideClsName, CLS_MOVES, EX_EQ, EX_BY, makeEx, exTier, eqInit, eqRoll, EQ_SLOTS, BINH, sideCost } from './data.js?v=294766';
import { Ally, atlases } from './entities.js?v=294766';
import { damage, addText, addFx, pfx, fitS, applyStatus, clearDebuffs, sparks, particle, fx, setWeather, drawAura, PFX, drawPhapTuong, lifesteal } from './combat.js?v=294766';
import { ui, button, toast, note, FONT, skIcon } from './ui.js?v=294766';
import { drawNCPanel } from './noicong.js?v=294766';
import { save } from './quest.js?v=294766';
import { drawEqIcon } from './arena.js?v=294766';
import { equipItem, exText } from './equip.js?v=294766';
import { adminDo, ADMIN_TOGGLES } from './gear.js?v=294766';
import { drawAdminExtra, adminTab, allPT, playerPT, myPT } from './admin.js?v=294766';
import { tach } from './olngu.js?v=294766';

const GOLD = '#d9b56a', INK = '#f3e9d2', DIM = '#b9ab8e';
const rgb = (c, a = 1) => `rgba(${c.join(',')},${a})`;
// biểu tượng lưu phái (Gemini vẽ) · không có thì vẽ quầng màu
function lpIcon(ctx, id, col, x, y, s) { const im = assets.img['lp/lp_' + id]; if (im) { ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, s, s, 6); ctx.clip(); ctx.drawImage(im, x, y, s, s); ctx.restore(); return; }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x + s / 2, y + s / 2, 2, x + s / 2, y + s / 2, s * 0.45); g.addColorStop(0, rgb(col, 0.9)); g.addColorStop(1, rgb(col, 0)); ctx.fillStyle = g; ctx.fillRect(x, y, s, s); ctx.restore(); }
function text(ctx, s, x, y, sz = 16, col = INK, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 4; ctx.fillText(s, x, y, o.max); ctx.shadowBlur = 0; ctx.textAlign = 'left'; }
function wrapText(ctx, s, x, y, maxW, sz, col, lh) { ctx.font = `${sz}px ${FONT}`; let line = '', yy = y; for (const w of tach(s)) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { text(ctx, line, x, yy, sz, col); line = w; yy += lh; } else line = t; } if (line) text(ctx, line, x, yy, sz, col); return yy + lh; }
const alive = game => game.enemies.filter(e => !e.dead && !e.yielded && !(e.ch && e.ch.hidden) && e.group !== 'rock');
const nearest = (game, x, y, r, n = 1) => alive(game).map(e => [e, Math.hypot(e.x - x, (e.y - y) * 1.3)]).filter(a => a[1] < r).sort((a, b) => a[1] - b[1]).slice(0, n).map(a => a[0]);
const D = () => (globalThis.__tldDao = globalThis.__tldDao || { swords: [], beasts: [], zones: [], swarms: [], tals: [], rain: [], thi: [], buff: {} });
// ---------- hiệu ứng lưu phái (võ lưu) & nghề ----------
// ảnh Gemini lp_<phái> / cr_<nghề>; chưa có ảnh thì dùng hiệu ứng có sẵn cùng hệ
export const LP_FB = { kiemkhach: 'g_slash', matu: 'g_huyet', phaptu: 'sigil', thetu: 'g_quyen', docsu: 'g_doc', phattu: 'mv_ph_phatquang', hoatu: 'g_fire', bangtu: 'g_ice', loitu: 'mv_lt_loixa', phongtu: 'mv_pg_phongnhan', amduong: 'g_thaicuc' };
export const CR_FB = { co: 'daotrung', hon: 'kientamma', thu: 'daothu', thi: 'bachquy', tran: 'daotran', dan: 'g_nbc', phu: 'daophu', kiem: 'kiemvu', huyet: 'huyetlien', co_van: 'tinhlac' };
const artOf = (n, fb) => (PFX[n] && assets.img['pfx/pfx_' + n]) ? n : (PFX[fb] && assets.img['pfx/pfx_' + fb]) ? fb : null;
export function lpFx(id, x, y, w = 140, o = {}) { const n = artOf('lp_' + id, LP_FB[id]); if (n) pfx(n, x, y, { s: fitS(n, w), world: true, ...o }); }
// vẽ một tấm sheet trong giao diện (toạ độ màn hình), cộng sáng
export function drawSheetUI(ctx, name, cx, cy, size, t, loop = true, alpha = 1) {
  const m = PFX[name], im = assets.img['pfx/pfx_' + name]; if (!m || !im) return false;
  let i = Math.floor(t * m.fps); if (loop) i %= m.n; else if (i >= m.n) return false;
  const sx = (i % m.cols) * m.fw, sy = Math.floor(i / m.cols) * m.fh, k = size / Math.max(m.fw, m.fh), bold = assets.img['pfx/pfx_' + name + '_b'];
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.globalAlpha = alpha;
  if (bold) ctx.drawImage(bold, sx, sy, m.fw, m.fh, cx - m.fw * k / 2, cy - m.fh * k / 2, m.fw * k, m.fh * k);
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = alpha * (bold ? 0.6 : 1);
  ctx.drawImage(im, sx, sy, m.fw, m.fh, cx - m.fw * k / 2, cy - m.fh * k / 2, m.fw * k, m.fh * k); ctx.restore(); return true;
}

// ---------- móc vào hệ thống sát thương ----------
globalThis.__daoHit = (target, amount, source, opts) => {
  const g = globalThis.__tldGame; if (!g) return amount; const st = g.state;
  // Thiên Cơ: né tránh đòn của địch
  if (target && target.isPlayer && source && !source.isPlayer) {
    const L = daoLv(st, 'co_van'), b = D().buff, T = daoTal(st, 'co_van'), ch = (L ? (2 + 0.8 * L + T.dodge) / 100 : 0) + (b.thienco > 0 ? 0.3 : 0);
    if (ch > 0 && Math.random() < ch) { addText(target.x, target.y - 130, 'Thiên cơ né!', '#d9b0ff', 18); return false; }
  }
  // lưu phái: đạo kỹ cùng phái mạnh thêm 25%
  if (source && source.isPlayer && opts && opts.dao) { amount *= 0.7; const c = auraCls(st); if (c && c.dao.includes(opts.dao)) amount *= 1.25; const xd = gearMods(st)['dao_' + opts.dao]; if (xd) amount *= 1 + xd; }
  // Thiên Cơ: bạo kích của Tạ Diệm
  if (source && source.isPlayer && target && !target.isPlayer) {
    const L = daoLv(st, 'co_van'), b = D().buff, T = daoTal(st, 'co_van');
    if ((L && Math.random() < (4 + 1.5 * L + T.crit) / 100) || b.thienco > 0) { amount *= T.critDmg; addText(target.x + 20, target.y - 160, 'Bạo kích!', '#ffd36e', 18); }
  }
  return amount;
};
globalThis.__daoAfter = (target, amount, source, opts) => {
  if (source && source.thiPoison && target && !target.isPlayer) applyStatus(target, 'doc', 3);
  const g = globalThis.__tldGame; if (!g || !source || !source.isPlayer || !target || target.isPlayer || opts.dao) return; const st = g.state;
  const cl = auraCls(st);
  if (cl) {
    { const z = D(), now = performance.now(); if (!z.lpT || now - z.lpT > 380) { z.lpT = now; lpFx(cl.id, target.x, target.y - 55, 110 + Math.min(70, amount * 1.5)); } }
    if (cl.id === 'matu') lifesteal(source, target, amount * 0.02, amount);
    else if (cl.id === 'docsu' && Math.random() < 0.12) applyStatus(target, 'doc', 4);
    else if (cl.id === 'hoatu' && Math.random() < 0.12) applyStatus(target, 'bong', 3);
    else if (cl.id === 'bangtu' && Math.random() < 0.15) applyStatus(target, 'cham', 2);
    else if (cl.id === 'loitu' && Math.random() < 0.1) { const o = alive(g).filter(e => e !== target && Math.hypot(e.x - target.x, e.y - target.y) < 260)[0]; if (o) { damage(o, amount * 0.4, source, { dao: 'loi', stagger: 0.15, final: true }); addFx('crescent', o.x, o.y - 60, { life: 0.3, ang: 1.57, R: 40, w: 8, col: [200, 180, 255] }); sparks(o.x, o.y - 50, -1.57, [200, 180, 255], 8, 380); } }
  }
  const hv = daoLv(st, 'huyet');
  if (hv) { const k = (1 + 0.4 * hv + daoTal(st, 'huyet').steal) / 100 * (D().buff.huyet > 0 ? 3 : 1), h = amount * k; if (h > 0.5) lifesteal(source, target, h, amount); }
  const co = daoLv(st, 'co');
  if (co && Math.random() < (8 + 2 * co + daoTal(st, 'co').poison) / 100) { applyStatus(target, 'doc', 4); particle(target.x, target.y - 60, { vx: 0, vy: -40, life: 0.6, size: 5, col: [120, 230, 110] }); }
  if (target.hp <= 0 && !target._thiTried) { target._thiTried = true; const tv = daoLv(st, 'thi'); if (tv && Math.random() < (10 + 3 * tv) / 100) raiseThi(g, target.x, target.y, tv, 15); }
};
globalThis.__daoNoStun = (a, id) => a && a.isPlayer && id === 'choang' && globalThis.__tldGame && daoLv(globalThis.__tldGame.state, 'hon') >= 5;

// ---------- đạo kỹ ----------
export function castDao(game, slot) {
  const st = game.state, d = daoInit(st), id = d.keys[slot], p = game.player;
  if (!id) { addText(p.x, p.y - 130, `Chưa gán đạo kỹ (Tab → Tu Luyện)`, '#d9c6a0', 15); return; }
  const def = DAO_BY[id], L = daoLv(st, id), sk = def.sk, key = 'dao.' + id, T = daoTal(st, id);
  if (!L) return;
  if (!p.ready(key)) { addText(p.x, p.y - 130, `${sk.name}: hồi ${Math.ceil(p.cd[key])}s`, '#d9c6a0', 15); return; }
  if (sk.cost && p.qi < sk.cost) { addText(p.x, p.y - 130, 'Không đủ chân khí', '#9fc8ff', 16); return; }
  const hpCost = sk.hpCost && !T.noHpCost ? sk.hpCost : 0;
  if (hpCost && p.hp < p.maxHp * 0.15) { addText(p.x, p.y - 130, 'Khí huyết quá thấp', '#ff9a9a', 16); return; }
  p.qi -= sk.cost || 0; if (hpCost) p.hp -= Math.round(p.hp * hpCost);
  { const c = auraCls(st); p.cd[key] = sk.cd * T.cd * (c && c.id === 'phaptu' ? 0.85 : 1); }
  const a0 = p.aim ? p.aim(game) : 0, z = D();
  addText(p.x, p.y - 150, '【' + sk.name + '】', rgb(def.col), 20); p.atkT = Math.max(p.atkT || 0, 0.25); p.anim = 'attack'; p.frame = 2;
  bus.emit('sfx', 'soul');
  const hit = (e, n, o = {}) => damage(e, n, p, { dao: id, stagger: 0.3, ...o });
  switch (id) {
    case 'co': { const ts = nearest(game, p.x, p.y, 650, 2 + Math.floor(L / 2) + T.cnt); if (!ts.length) addText(p.x, p.y - 120, 'Không có mục tiêu', DIM, 14);
      for (const e of ts) z.swarms.push({ x: p.x, y: p.y - 60, e, n: 3 + T.ticks, t: 0, dmg: (18 + 6 * L) * T.dmg, heal: 0.02 / 3 * T.heal, f: pfx('daotrung', p.x, p.y - 60, { s: fitS('daotrung', 110), loop: true, world: true, fb: null }) });
      setWeather('fog', 4); break; }
    case 'hon': { const ts = nearest(game, p.x, p.y, 700, 1 + T.cnt); if (!ts.length) { addText(p.x, p.y - 120, 'Không có mục tiêu', DIM, 14); break; }
      for (const e of ts) {
        addFx('crescent', e.x, e.y - 60, { life: 0.5, ang: 1.57, R: 70, w: 14, col: [140, 200, 255] }); pfx('kientamma', e.x, e.y - 40, { s: fitS('kientamma', 150), world: true });
        let n = (40 + 15 * L) * T.dmg; if (T.execute) { if (e.d && e.d.boss) n *= 1.6; else if (e.hp < e.maxHp * T.execute) n = e.hp + 1; }
        const sh = e.shield; e.shield = 0; hit(e, n, { stagger: 0.8 }); e.shield = sh; applyStatus(e, 'choang', 1.2 * T.stun);
      }
      if (T.qiBack) p.qi = Math.min(p.maxQi, p.qi + T.qiBack); fx.shake = Math.max(fx.shake, 6); break; }
    case 'thu': { const n = (L >= 6 ? 2 : 1) + T.cnt; for (let i = 0; i < n; i++) z.beasts.push({ x: p.x - 60 + i * 70, y: p.y + 30 + (i % 2) * 30, t: 25 * T.dur, cd: 0.5 + i * 0.15, dmg: (10 + 4 * L) * T.dmg, freeze: !!T.freeze, f: pfx('daothu', p.x, p.y, { s: fitS('daothu', 150), loop: true, world: true }) });
      addFx('shock', p.x, p.y, { life: 0.6, R: 160, col: [140, 220, 255], world: true }); break; }
    case 'thi': { const n = 1 + Math.floor(L / 3) + T.cnt; for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.6; raiseThi(game, p.x + Math.cos(a) * 140, p.y + Math.sin(a) * 90, L, 20 * T.dur, T); } break; }
    case 'tran': { const r = (160 + 10 * L) * T.r, x = p.x + Math.cos(a0) * 120, y = p.y + Math.sin(a0) * 80;
      z.zones.push({ x, y, r, t: (6 + 0.5 * L) * T.dur, tick: 0, dmg: (6 + 2 * L) * T.dmg, L, heal: T.heal, f: pfx('daotran', x, y, { s: fitS('daotran', r * 2), loop: true, world: true }) });
      if (T.stunOpen) for (const e of alive(game)) if (Math.hypot(e.x - x, (e.y - y) * 1.4) < r) applyStatus(e, 'choang', 1.5);
      addFx('shock', x, y, { life: 0.7, R: r, col: [255, 215, 110], world: true }); bus.emit('sfx', 'upgrade'); break; }
    case 'dan': { const h = Math.round(Math.min(p.maxHp - p.hp, p.maxHp * (8 + L) / 100 * T.heal)); p.hp += h; clearDebuffs(p); addFx('heal', p.x, p.y, {}); addText(p.x, p.y - 125, '+' + h, '#9ff0b0', 20);
      if (T.qiBack) p.qi = Math.min(p.maxQi, p.qi + T.qiBack); if (T.kien) applyStatus(p, 'kien', T.kien);
      pfx('g_fire', p.x, p.y - 30, { s: 0.6, world: true });
      if (Math.random() < (30 + 5 * L + T.craft) / 100) { st.bag = st.bag || {}; st.bag.hoixuan = (st.bag.hoixuan || 0) + 1; note('Đan thành: +1 Hồi Xuân Đan', [255, 170, 110]); } bus.emit('sfx', 'heal'); break; }
    case 'phu': { const n = 3 + Math.floor(L / 2) + T.cnt, sp = n > 6 ? 0.14 : 0.22; for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * sp; z.tals.push({ x: p.x + Math.cos(a) * 30, y: p.y - 55, vx: Math.cos(a) * 620, vy: Math.sin(a) * 620 * 0.7, t: 0.75, dmg: (20 + 6 * L) * T.dmg, r: 90 * (1 + 0.05 * L) * T.r, stun: !!T.stunHit, slow: !!T.slow }); } break; }
    case 'kiem': { const tx = p.x + Math.cos(a0) * 220, ty = p.y + Math.sin(a0) * 140, n = 8 + L + T.cnt; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, rr = Math.random() * 170; z.rain.push({ x: tx + Math.cos(a) * rr, y: ty + Math.sin(a) * rr * 0.7, t: -i * 0.06, dmg: (14 + 5 * L) * T.dmg }); }
      pfx('kiemvu', tx, ty, { s: fitS('kiemvu', 320), world: true }); break; }
    case 'huyet': { const du = 8 * T.dur; z.buff.huyet = du; applyStatus(p, 'cuong', du); if (T.kien) applyStatus(p, 'kien', T.kien); pfx('huyetlien', p.x, p.y, { s: fitS('huyetlien', 200), world: true }); setWeather('blood', 6); fx.shake = Math.max(fx.shake, 6); break; }
    case 'co_van': { z.buff.thienco = 6 * T.dur; addFx('ring', p.x, p.y - 40, { color: '#d9b0ff', life: 0.7 }); pfx('tinhlac', p.x, p.y, { s: fitS('tinhlac', 200), world: true }); setWeather('sparkle', 6); break; }
  }
}
function raiseThi(game, x, y, L, life, T) {
  T = T || daoTal(game.state, 'thi');
  const z = D(); if (z.thi.filter(t => !t.a.dead).length >= 2 + Math.floor(L / 3) + T.cnt) return;
  const a = new Ally(x, y, 'quyam', (8 + 3 * L) * T.dmg, game.player.realmL); a.hp = a.maxHp = (120 + 40 * L) * T.zhp; a.thi = true; a.thiPoison = T.poison > 0;
  game.allies.push(a); z.thi.push({ a, t: life });
  pfx('bachquy', x, y - 40, { s: 0.8, world: true }); addText(x, y - 120, 'Âm thi!', '#c9a0ff', 16); particle(x, y - 20, { vx: 0, vy: -60, life: 0.8, size: 8, col: [150, 100, 220] });
}

// ---------- cập nhật mỗi khung ----------
export function updateDao(game, dt) {
  globalThis.__tldGame = game;
  const st = game.state, p = game.player, z = D(); if (!p || !st) return;
  for (const k in z.buff) z.buff[k] -= dt;
  { const c = auraCls(st); globalThis.__auraDodgeK = c && c.id === 'phongtu' ? 0.75 : 1; if (c && c.id === 'phattu' && p.inCombat && !p.dead) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.005 * dt); }
  // phi kiếm hộ thân (Kiếm Tu)
  const kv = daoLv(st, 'kiem'), KT = daoTal(st, 'kiem'), ns = kv ? Math.min(6, 1 + Math.floor(kv / 3) + KT.swords) : 0;
  while (z.swords.length < ns) z.swords.push({ a: z.swords.length * 1.57, cd: 0, atk: null });
  z.swords.length = ns;
  for (const s of z.swords) {
    s.cd -= dt;
    if (s.atk) { s.atk.t += dt * 3; const e = s.atk.e; if (s.atk.t >= 1) { if (!e.dead) { damage(e, (6 + 2 * kv) * KT.swordDmg, p, { dao: 'kiem', stagger: 0.1 }); sparks(e.x, e.y - 50, 0, [200, 230, 255], 5, 300); } s.atk = null; } }
    else { s.a += dt * 2.2; if (s.cd <= 0 && !game.cutscene) { const e = nearest(game, p.x, p.y, 420)[0]; if (e) { s.atk = { e, t: 0 }; s.cd = 1.2 * KT.swordCd; } } }
  }
  // bầy cổ trùng bay theo mục tiêu
  z.swarms = z.swarms.filter(w => {
    w.t += dt; const e = w.e; if (!e || e.dead) { if (w.f) w.f.life = 0; return false; }
    const dx = e.x - w.x, dy = e.y - 50 - w.y, l = Math.hypot(dx, dy) || 1; const sp = 520;
    if (l > 30) { w.x += dx / l * Math.min(l, sp * dt); w.y += dy / l * Math.min(l, sp * dt); }
    else if (w.t > 0.45) { w.t = 0; w.n--; damage(e, w.dmg, p, { dao: 'co', stagger: 0.2 }); applyStatus(e, 'doc', 4); lifesteal(p, e, p.maxHp * (w.heal || 0.02 / 3)); }
    if (w.f) { w.f.x = w.x; w.f.y = w.y + 40; }
    if (w.n <= 0) { if (w.f) w.f.life = 0; return false; } return true;
  });
  // linh thú băng lang
  z.beasts = z.beasts.filter(b => {
    b.t -= dt; b.cd -= dt;
    const e = nearest(game, b.x, b.y, 900)[0];
    let tx = p.x - 70, ty = p.y + 30; if (e) { tx = e.x + (b.x < e.x ? -50 : 50); ty = e.y; }
    const dx = tx - b.x, dy = ty - b.y, l = Math.hypot(dx, dy) || 1, sp = 330;
    if (l > 12) { b.x += dx / l * Math.min(l, sp * dt); b.y += dy / l * Math.min(l, sp * dt); if (Math.abs(dx) > 4) b.flip = dx < 0; }
    if (e && b.cd <= 0 && Math.hypot(e.x - b.x, e.y - b.y) < 80) { b.cd = 0.9; damage(e, b.dmg, p, { dao: 'thu', stagger: 0.25 }); applyStatus(e, b.freeze ? 'bang' : 'cham', 2); sparks(e.x, e.y - 40, 0, [160, 220, 255], 6, 300); }
    if (b.f) { b.f.x = b.x; b.f.y = b.y + 10; b.f.flip = !!b.flip; }
    if (b.t <= 0) { if (b.f) b.f.life = 0; pfx('snow', b.x, b.y, { s: 1, world: true }); return false; } return true;
  });
  // âm thi hết thời gian thì tan
  z.thi = z.thi.filter(o => { o.t -= dt; if (o.t <= 0 || o.a.dead) { o.a.dead = true; o.a.deadT = 99; return false; } return true; });
  game.allies = game.allies.filter(a => !(a.thi && a.dead));
  // trận pháp
  z.zones = z.zones.filter(q => {
    q.t -= dt; q.tick -= dt;
    if (q.tick <= 0) { q.tick = 1;
      for (const e of alive(game)) if (Math.hypot(e.x - q.x, (e.y - q.y) * 1.4) < q.r) { damage(e, q.dmg, p, { dao: 'tran', stagger: 0.05 }); applyStatus(e, 'cham', 1.2); }
      if (Math.hypot(p.x - q.x, (p.y - q.y) * 1.4) < q.r) { const h = p.maxHp * (1 + 0.2 * q.L) / 100 * (q.heal || 1); p.hp = Math.min(p.maxHp, p.hp + h); applyStatus(p, 'kien', 1.2); }
    }
    if (q.t <= 0) { if (q.f) q.f.life = 0; return false; } return true;
  });
  // phù lục bay rồi nổ
  z.tals = z.tals.filter(t => {
    t.t -= dt; t.x += t.vx * dt; t.y += t.vy * dt;
    const e = alive(game).find(e => Math.hypot(e.x - t.x, (e.y - 50 - t.y) * 1.2) < 45);
    if (e || t.t <= 0) {
      pfx('daophu', t.x, t.y + 40, { s: fitS('daophu', t.r * 2.2), world: true, fb: 'g_fire', fbS: fitS('g_fire', t.r * 2) }); fx.shake = Math.max(fx.shake, 4); bus.emit('sfx', 'crash');
      for (const o of alive(game)) if (Math.hypot(o.x - t.x, (o.y - 50 - t.y) * 1.3) < t.r) { damage(o, t.dmg, p, { dao: 'phu', stagger: 0.35 }); applyStatus(o, 'bong', 3); if (t.stun) applyStatus(o, 'choang', 0.8); if (t.slow) applyStatus(o, 'cham', 3); }
      return false;
    } return true;
  });
  // kiếm vũ
  z.rain = z.rain.filter(r => { r.t += dt; if (r.t >= 0.35 && !r.hit) { r.hit = true; sparks(r.x, r.y - 10, -1.57, [210, 235, 255], 6, 360); for (const o of alive(game)) if (Math.hypot(o.x - r.x, (o.y - r.y) * 1.4) < 70) damage(o, r.dmg, p, { dao: 'kiem', stagger: 0.2 }); } return r.t < 0.6; });
  // phím đạo kỹ
  if (!game.cutscene && !ui.dialog && !ui.panel && !game.noAttack) { if (input.hit('t')) castDao(game, 0); if (input.hit('p')) castDao(game, 1); }
}
// vẽ trong thế giới (dưới nhân vật)
export function drawDaoWorld(g, game) {
  const z = D(), p = game.player, t = performance.now() / 1000; if (!p) return;
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const s of z.swords) {
    let x = p.x + Math.cos(s.a) * 70, y = p.y - 70 + Math.sin(s.a) * 26, ang = s.a + 1.57;
    if (s.atk) { const e = s.atk.e, k = s.atk.t < 0.5 ? s.atk.t * 2 : 2 - s.atk.t * 2; x += (e.x - x) * k; y += (e.y - 50 - y) * k; ang = Math.atan2(e.y - 50 - y, e.x - x); }
    g.save(); g.translate(x, y); g.rotate(ang);
    const gr = g.createLinearGradient(-26, 0, 26, 0); gr.addColorStop(0, 'rgba(160,210,255,0)'); gr.addColorStop(0.6, 'rgba(200,235,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,1)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(-26, -3); g.lineTo(22, -2); g.lineTo(30, 0); g.lineTo(22, 2); g.lineTo(-26, 3); g.fill();
    g.fillStyle = 'rgba(255,220,140,0.9)'; g.fillRect(-28, -6, 4, 12); g.restore();
  }
  for (const r of z.rain) { if (r.t < 0) continue; const k = Math.min(1, r.t / 0.35), y = r.y - 420 * (1 - k); g.strokeStyle = `rgba(210,235,255,${0.9 - Math.max(0, r.t - 0.35) * 3})`; g.lineWidth = 4; g.beginPath(); g.moveTo(r.x, y - 70); g.lineTo(r.x, y); g.stroke(); }
  for (const tl of z.tals) { g.save(); g.translate(tl.x, tl.y); g.rotate(t * 10); g.fillStyle = 'rgba(255,220,110,0.95)'; g.fillRect(-9, -14, 18, 28); g.fillStyle = 'rgba(220,40,30,0.9)'; g.fillRect(-2, -10, 4, 20); g.restore(); }
  for (const q of z.zones) if (!q.f || !q.f.name) { g.strokeStyle = `rgba(255,215,110,${0.4 + 0.2 * Math.sin(t * 4)})`; g.lineWidth = 3; g.beginPath(); g.ellipse(q.x, q.y, q.r, q.r * 0.55, 0, 0, 7); g.stroke(); }
  for (const b of z.beasts) if (!b.f) { g.fillStyle = 'rgba(150,220,255,0.6)'; g.beginPath(); g.ellipse(b.x, b.y - 30, 34, 22, 0, 0, 7); g.fill(); }
  for (const w of z.swarms) if (!w.f) for (let i = 0; i < 10; i++) { g.fillStyle = 'rgba(120,230,110,0.8)'; g.fillRect(w.x + Math.sin(t * 9 + i) * 26, w.y + Math.cos(t * 7 + i * 2) * 18, 3, 3); }
  g.restore();
}
// HUD: hai ô đạo kỹ (T, P)
export function drawDaoHud(ctx, game) {
  const st = game.state, d = st && st.dao, p = game.player; if (!d || !p || !d.keys.some(Boolean)) return;
  d.keys.forEach((id, i) => {
    const x = 560 + i * 66, y = 626, def = id && DAO_BY[id];
    ctx.fillStyle = 'rgba(15,10,8,0.75)'; ctx.beginPath(); ctx.arc(x, y, 26, 0, 7); ctx.fill();
    if (def) { ctx.strokeStyle = rgb(def.col, 0.9); ctx.lineWidth = 2; ctx.stroke(); drawDaoIcon(ctx, DAO.indexOf(def), x - 22, y - 22, 44);
      const cd = p.cd['dao.' + id] || 0; if (cd > 0) { ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, 26, -1.57, -1.57 + 6.283 * cd / def.sk.cd); ctx.fill(); text(ctx, String(Math.ceil(cd)), x, y + 6, 16, '#fff', { align: 'center', bold: true }); } }
    text(ctx, i ? 'P' : 'T', x + 18, y + 26, 12, '#ffe9b0', { bold: true });
  });
}
export function drawDaoIcon(ctx, i, x, y, s) {
  const im = assets.img.dao_icons, def = DAO[i];
  if (im) { const cw = im.width / 5, ch = im.height / 2; ctx.drawImage(im, (i % 5) * cw, Math.floor(i / 5) * ch, cw, ch, x, y, s, s); }
  else { ctx.fillStyle = rgb(def.col, 0.8); ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2, s * 0.35, 0, 7); ctx.fill(); text(ctx, def.name[0], x + s / 2, y + s * 0.62, s * 0.4, '#1a120c', { align: 'center', bold: true }); }
}

// ---------- rơi linh tài ----------
export function daoDrop(game, e, mult = 1) {
  if (game && game.state && game.state.online) return;   // bản Online không dùng hệ Vạn Đạo
  const st = game.state, d = daoInit(st), open = DAO.filter(x => d.lv[x.id]);
  const pool = open.length ? open : DAO;
  const n = (e && e.d && e.d.boss ? 3 + Math.floor(Math.random() * 3) : Math.random() < 0.35 * (1 + daoTal(st, 'co_van').loot / 100) ? 1 : 0) * mult;
  for (let i = 0; i < n; i++) { const x = pool[Math.floor(Math.random() * pool.length)]; d.res[x.id] = (d.res[x.id] || 0) + 1; if (e) addText(e.x - 30 + i * 12, e.y - 80 - i * 14, '+1 ' + x.res, rgb(x.col), 13); }
}

// ---------- bảng Tu Luyện (tab trong bảng Hệ thống) ----------
export function drawDaoPanel(ctx, game, x0, y0) {
  button(ctx, 'Vạn Đạo', x0 + 610, y0 - 6, 110, 30, () => { ui.daoView = 0; }, { primary: !ui.daoView, size: 13 });
  button(ctx, 'Lưu Phái · Hào Quang', x0 + 724, y0 - 6, 150, 30, () => { ui.daoView = 1; }, { primary: ui.daoView === 1, size: 12 });
  button(ctx, 'Quyền pháp', x0 + 510, y0 - 6, 96, 30, () => { ui.daoView = 4; }, { primary: ui.daoView === 4, size: 12 });
  button(ctx, 'Bảo Khí', x0 + 422, y0 - 6, 84, 30, () => { ui.daoView = 5; }, { primary: ui.daoView === 5, size: 12, col: '#ffcf7a' });
  if (game.state.auraTest) button(ctx, 'Thử hào quang', x0 + 244, y0 + 26, 82, 24, () => { ui.daoView = 2; }, { primary: ui.daoView === 2, size: 11 });
  button(ctx, 'Nội công', x0 + 240, y0 - 6, 86, 30, () => { ui.daoView = 7; }, { primary: ui.daoView === 7, size: 12, col: '#ffd27a' });
  if (game.state.admin) button(ctx, 'Admin', x0 + 172, y0 - 6, 64, 30, () => { ui.daoView = 3; }, { primary: ui.daoView === 3, size: 12, col: '#9fe6ff' });
  button(ctx, 'Pháp tướng', x0 + 330, y0 - 6, 88, 30, () => { ui.daoView = 6; }, { primary: ui.daoView === 6, size: 12, col: '#e6b8ff' });
  if (ui.daoView === 6) return drawPTPanel(ctx, game, x0, y0);
  if (ui.daoView === 7) return drawNCPanel(ctx, game, x0, y0);
  if (ui.daoView) return ui.daoView === 5 ? drawBaoKhi(ctx, game, x0, y0) : ui.daoView === 4 ? drawQuyen(ctx, game, x0, y0) : ui.daoView === 3 ? drawAdmin(ctx, game, x0, y0) : ui.daoView === 2 ? drawAuraTest(ctx, game, x0, y0) : drawAuraPanel(ctx, game, x0, y0);
  const st = game.state, d = daoInit(st), p = game.player, sel = ui.daoSel ?? 0, def = DAO[sel], L = d.lv[def.id] || 0;
  text(ctx, 'Vạn Đạo · tu luyện phụ', x0, y0 + 14, 22, INK, { bold: true });
  text(ctx, 'Hệ thống truyền thừa 10 con đường. Nhập môn bằng nguyên điểm, lên tầng bằng linh tài (kẻ địch, rương báu, Thiên Kiêu).', x0, y0 + 36, 12, DIM, { max: 860 });
  // danh sách 10 đạo
  DAO.forEach((x, i) => {
    const c = i % 2, r = Math.floor(i / 2), bx = x0 + c * 196, by = y0 + 48 + r * 60, lv = d.lv[x.id] || 0, on = i === sel;
    ctx.fillStyle = on ? 'rgba(150,50,60,0.6)' : 'rgba(30,24,18,0.6)'; ctx.beginPath(); ctx.roundRect(bx, by, 188, 56, 8); ctx.fill();
    if (on) { ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke(); }
    drawDaoIcon(ctx, i, bx + 4, by + 4, 48);
    text(ctx, x.name, bx + 58, by + 22, 14, lv ? INK : DIM, { bold: true, max: 126 });
    text(ctx, lv ? `Tầng ${lv} · ${x.tiers[lv - 1]}` : 'Chưa nhập môn', bx + 58, by + 40, 11, lv ? rgb(x.col) : DIM, { max: 126 });
    text(ctx, `${x.res}: ${d.res[x.id] || 0}`, bx + 58, by + 53, 10, DIM, { max: 126 });
    ui.buttons.push({ x: bx, y: by, w: 188, h: 56, onClick: () => { ui.daoSel = i; } });
  });
  // chi tiết
  const rx = x0 + 400, ry = y0 + 50, rw = 460;
  const sub = ui.daoSub || 0;
  const subBtns = () => ['Tổng quan', 'Đạo tâm', 'Nghề'].forEach((t, k) => button(ctx, t, rx + rw - 218 + k * 70, ry + 8, 66, 24, () => { ui.daoSub = k; }, { primary: sub === k, size: 12 }));
  if (sub === 1) { drawTalents(ctx, game, def, L, rx, ry, rw); return subBtns(); }
  if (sub === 2) { drawCraft(ctx, game, def, L, rx, ry, rw); return subBtns(); }
  ui._daoSubBtns = subBtns;
  ctx.fillStyle = 'rgba(30,24,18,0.72)'; ctx.beginPath(); ctx.roundRect(rx, ry, rw, 250, 10); ctx.fill(); ctx.strokeStyle = rgb(def.col, 0.6); ctx.lineWidth = 1.5; ctx.stroke();
  drawDaoIcon(ctx, sel, rx + 12, ry + 12, 72);
  text(ctx, def.name, rx + 96, ry + 34, 20, rgb(def.col), { bold: true, max: rw - 96 - 226 });
  text(ctx, L ? `Tầng ${L}/${DAO_MAX} · ${def.tiers[L - 1]}` : 'Chưa nhập môn', rx + 96, ry + 56, 14, INK, { bold: true });
  text(ctx, `Linh tài: ${def.res} × ${d.res[def.id] || 0}`, rx + 96, ry + 76, 12, DIM);
  let yy = wrapText(ctx, def.desc, rx + 14, ry + 104, rw - 28, 12, INK, 16);
  const st1 = Object.entries(def.stat).map(([k, v]) => ({ hp: 'Khí huyết', atk: 'Công lực', def: 'Hộ thể', qi: 'Chân khí', spd: 'Thân pháp' }[k] + ' ' + (k === 'qi' ? '+' + v * Math.max(1, L) : '+' + Math.round(v * Math.max(1, L) * 1000) / 10 + '%'))).join(', ');
  text(ctx, `Thuộc tính${L ? '' : ' (tầng 1)'}: ${st1}`, rx + 14, yy + 4, 12, '#9fe6ff', { max: rw - 28 }); yy += 22;
  text(ctx, 'Bị động: ' + def.pass(Math.max(1, L)), rx + 14, yy, 12, '#bfe8a8', { max: rw - 28 }); yy += 22;
  text(ctx, `Đạo kỹ · ${def.sk.name} (${def.sk.hpCost ? '10% khí huyết' : def.sk.cost + ' chân khí'}, hồi ${def.sk.cd}s)`, rx + 14, yy, 13, '#ffd27a', { bold: true, max: rw - 28 }); yy += 4;
  yy = wrapText(ctx, def.sk.desc(Math.max(1, L)), rx + 14, yy + 16, rw - 28, 12, INK, 16);
  // nút
  const by = ry + 258;
  if (!L) {
    const c = daoUnlockCost(sel), ok = st.points >= c;
    button(ctx, `Nhập môn · ${c} nguyên điểm`, rx, by, 230, 38, () => { if (!ok) { toast('Nguyên điểm không đủ.', false); return; } st.points = Math.round((st.points - c) * 1000) / 1000; d.lv[def.id] = 1; d.res[def.id] = d.res[def.id] || 0; if (!d.keys[0]) d.keys[0] = def.id; else if (!d.keys[1]) d.keys[1] = def.id; note(`Hệ thống: nhập môn ${def.name}`, def.col); bus.emit('sfx', 'upgrade'); refresh(game); save(st); }, { primary: ok, size: 15 });
    const hr = d.res[def.id] || 0; button(ctx, `Nhập môn · 5 ${def.res} (${hr})`, rx + 240, by, 220, 38, () => { if (hr < 5) { toast(`Cần 5 ${def.res}.`, false); return; } d.res[def.id] = hr - 5; d.lv[def.id] = 1; if (!d.keys[0]) d.keys[0] = def.id; else if (!d.keys[1]) d.keys[1] = def.id; note(`Hệ thống: nhập môn ${def.name}`, def.col); bus.emit('sfx', 'upgrade'); refresh(game); save(st); }, { primary: hr >= 5, size: 14 });
  } else if (L < DAO_MAX) {
    const c = daoLvCost(L), have = d.res[def.id] || 0, ok = have >= c.res && st.points >= c.pts;
    button(ctx, `Đột phá tầng ${L + 1} · ${c.res} ${def.res}${c.pts ? ' + ' + c.pts + ' điểm' : ''}`, rx, by, 290, 38, () => { if (!ok) { toast(`Cần ${c.res} ${def.res}${c.pts ? ' và ' + c.pts + ' nguyên điểm' : ''}.`, false); return; } d.res[def.id] = have - c.res; st.points = Math.round((st.points - c.pts) * 1000) / 1000; d.lv[def.id] = L + 1; note(`${def.name} đột phá: ${def.tiers[L]}`, def.col); bus.emit('sfx', 'upgrade'); refresh(game); save(st); }, { primary: ok, size: 14 });
  } else text(ctx, 'Đã viên mãn', rx + 60, by + 26, 16, GOLD, { bold: true });
  if (L) ['T', 'P'].forEach((k, i) => button(ctx, (d.keys[i] === def.id ? '✓ ' : '') + 'Gán ' + k, rx + 300 + i * 80, by, 74, 38, () => { const j = d.keys.indexOf(def.id); if (j >= 0) d.keys[j] = null; if (j !== i) d.keys[i] = def.id; save(st); }, { primary: d.keys[i] === def.id, size: 14 }));
  // TỪ BỎ đạo: bấm 2 lần để xác nhận · về "chưa nhập môn", gỡ phím T/P, xóa đạo tâm, hoàn lại một nửa linh tài đã dùng để đột phá
  if (L) { const armed = ui.daoQuit && ui.daoQuit.id === def.id && performance.now() - ui.daoQuit.t < 4000;
    let back = 0; for (let l = 1; l < L; l++) back += daoLvCost(l).res; back = Math.floor(back / 2);
    button(ctx, armed ? 'Xác nhận?' : 'Từ bỏ đạo', x0 + 306, y0 + 352, 88, 28, () => {
      if (!armed) { ui.daoQuit = { id: def.id, t: performance.now() }; toast(`Bấm lần nữa để từ bỏ ${def.name} (hoàn ${back} ${def.res}).`, false); return; }
      ui.daoQuit = null; delete d.lv[def.id]; d.keys = d.keys.map(k => k === def.id ? null : k); if (d.tal) delete d.tal[def.id];
      d.res[def.id] = (d.res[def.id] || 0) + back; note(`Đã từ bỏ ${def.name}${back ? ` · hoàn ${back} ${def.res}` : ''}`, [200, 160, 150]); bus.emit('sfx', 'hurt'); refresh(game); save(st);
    }, { size: 12, col: armed ? '#ff8a7a' : '#d9a090' }); }
  // hoán đổi: 1 nguyên điểm → 2 linh tài của đạo đang chọn
  const ok2 = st.points >= 1;
  button(ctx, `Hệ thống hoán đổi: 1 điểm → 2 ${def.res}`, x0, y0 + 352, 300, 28, () => { if (!ok2) { toast('Nguyên điểm không đủ.', false); return; } st.points = Math.round((st.points - 1) * 1000) / 1000; d.res[def.id] = (d.res[def.id] || 0) + 2; bus.emit('sfx', 'ding'); save(st); }, { size: 13 });
  text(ctx, `Đạo kỹ: T = ${d.keys[0] ? DAO_BY[d.keys[0]].sk.name : '—'} · P = ${d.keys[1] ? DAO_BY[d.keys[1]].sk.name : '—'}`, x0 + 400, y0 + 372, 13, GOLD, { max: 460 });
  subBtns();
}
function refresh(game) { const p = game.player; if (!p || !p.applySoul) return; const hk = p.hp / p.maxHp, qk = p.qi / p.maxQi; p.applySoul(!!game.scene.def.soul); p.hp = Math.max(1, Math.round(p.maxHp * hk)); p.qi = p.maxQi * qk; }

// ---------- Lưu Phái · Hào Quang ----------
function drawAuraPanel(ctx, game, x0, y0) {
  const st = game.state, p = game.player, cur = st.aura || null, sel = ui.auraSel ?? Math.max(0, AURA_CLS.findIndex(c => cur && c.id === cur.cls)), c = AURA_CLS[sel];
  text(ctx, 'Lưu phái · hào quang', x0, y0 + 14, 22, INK, { bold: true });
  text(ctx, 'Chọn hướng build: mỗi phái có chỉ số, hiệu ứng đánh thường riêng, đạo kỹ cùng phái +25% sát thương. Lắp hào quang tùy thích.', x0, y0 + 36, 12, DIM, { max: 860 });
  AURA_CLS.forEach((k, i) => {
    const cx = i % 2, r = Math.floor(i / 2), bx = x0 + cx * 196, by = y0 + 48 + r * 50, on = i === sel, mine = cur && cur.cls === k.id;
    ctx.fillStyle = on ? 'rgba(150,50,60,0.6)' : 'rgba(30,24,18,0.6)'; ctx.beginPath(); ctx.roundRect(bx, by, 188, 44, 8); ctx.fill();
    if (on || mine) { ctx.strokeStyle = mine ? rgb(k.col) : GOLD; ctx.lineWidth = 2; ctx.stroke(); }
    lpIcon(ctx, k.id, k.col, bx + 4, by + 4, 36);
    text(ctx, k.name, bx + 48, by + 19, 14, INK, { bold: true, max: 135 });
    text(ctx, mine ? 'Đang theo' : k.auras.map(a => AURA_NAME[a]).join(' · '), bx + 48, by + 36, 10, mine ? rgb(k.col) : DIM, { max: 135 });
    ui.buttons.push({ x: bx, y: by, w: 188, h: 44, onClick: () => { ui.auraSel = i; ui.auraKind = null; } });
  });
  // xem trước: Tạ Diệm đứng trong hào quang đang chọn
  const rx = x0 + 400, ry = y0 + 48, rw = 460, kind = ui.auraKind || (cur && cur.cls === c.id ? cur.kind : c.auras[0]);
  ctx.fillStyle = 'rgba(12,8,6,0.8)'; ctx.beginPath(); ctx.roundRect(rx, ry, rw, 300, 10); ctx.fill(); ctx.strokeStyle = rgb(c.col, 0.6); ctx.lineWidth = 1.5; ctx.stroke();
  const dummy = { x: rx + 90, y: ry + 210, scale: 0.85, dk: 1 };
  ctx.save(); ctx.beginPath(); ctx.rect(rx + 4, ry + 4, 176, 292); ctx.clip();
  drawAura(ctx, dummy, c.col, 0.95, kind); try { (p.atlas || atlases.tadiem).draw(ctx, 'walk', 0, 0, dummy.x, dummy.y, 0.85); } catch (e) {}
  { const t = performance.now() / 1000, n = artOf('lp_' + c.id, LP_FB[c.id]); if (n) drawSheetUI(ctx, n, rx + 92, ry + 140, 150, t % 2.4, false, 0.9); }
  ctx.restore();
  text(ctx, c.name, rx + 196, ry + 30, 20, rgb(c.col), { bold: true });
  const statTxt = Object.entries(c.stat).map(([k, v]) => ({ hp: 'Khí huyết', atk: 'Công lực', def: 'Hộ thể', qi: 'Chân khí', spd: 'Thân pháp' }[k] + (k === 'qi' ? ' +' + v : ' +' + Math.round(v * 1000) / 10 + '%'))).join(', ');
  let yy = wrapText(ctx, c.eff, rx + 196, ry + 56, 250, 12, INK, 16);
  text(ctx, statTxt, rx + 196, yy + 4, 12, '#9fe6ff', { max: 255 }); yy += 24;
  text(ctx, 'Đạo cùng phái (+25%): ' + c.dao.map(d => DAO_BY[d].name).join(', '), rx + 196, yy, 11, '#ffd27a', { max: 255 }); yy += 22;
  text(ctx, 'Kiểu hào quang:', rx + 196, yy, 12, INK, { bold: true }); yy += 8;
  c.auras.forEach((a, i) => button(ctx, (a === kind ? '✓ ' : '') + AURA_NAME[a], rx + 196 + i * 86, yy, 82, 28, () => { ui.auraKind = a; }, { primary: a === kind, size: 12 }));
  const mine = cur && cur.cls === c.id && cur.kind === kind;
  button(ctx, mine ? 'Đang dùng' : `Theo ${c.name}`, rx + 196, ry + 250, 150, 38, () => { st.aura = { cls: c.id, kind }; ui.lpPick = { id: c.id, t0: performance.now() }; if (p) lpFx(c.id, p.x, p.y - 60, 260); note(`Lưu phái: ${c.name} · ${AURA_NAME[kind]}`, c.col); bus.emit('sfx', 'upgrade'); refresh(game); save(st); }, { primary: !mine, size: 14 });
  if (cur) button(ctx, 'Bỏ lưu phái', rx + 354, ry + 250, 100, 38, () => { st.aura = null; refresh(game); save(st); }, { size: 12 });
  button(ctx, 'Nhập code', x0, y0 + 352, 140, 28, () => askCode(game), { size: 12 });
  // tu vi phái + bộ Phái Ấn + Truyền Thừa hợp phái
  { const m = clsMastery(st, c.id), g = cur && cur.cls === c.id ? gearMods(st) : null, marks = g ? g.marks : 0, eff = marks + (m.L >= 5 ? 1 : 0) + (m.L >= 10 ? 1 : 0), by = ry + 312;
    text(ctx, `Tu vi ${c.name}: tầng ${m.L}/10${m.next ? ` (${m.x}/${m.next})` : ' · viên mãn'} · +${(1.5 * m.L).toFixed(1)}% hiệu ứng phái${m.L >= 5 ? ' · tính thêm ' + (m.L >= 10 ? 2 : 1) + ' ấn' : ''}`, rx, by, 12, '#ffd27a', { bold: true, max: rw });
    text(ctx, `Bộ Phái Ấn ${c.name}: ${g ? eff : '—'}/6${g ? '' : ' (theo phái này để kích hoạt)'} · hạ địch khi theo phái để tăng tu vi`, rx, by + 17, 11, DIM, { max: rw });
    (CLS_SET[c.id] || []).forEach((b, i) => { const on = g && eff >= (i + 1) * 2; text(ctx, `${on ? '✓' : '○'} ${(i + 1) * 2} ấn: ${b.d}`, rx + (i % 2) * 232, by + 36 + Math.floor(i / 2) * 16, 11, on ? rgb(c.col) : '#8d806a', { bold: on, max: 228 }); });
    const legs = LEGEND.filter(l => l.cls === c.id).map(l => '★ ' + l.n).join(' · '); text(ctx, `Truyền Thừa hợp phái (+30%): ${legs}`, rx, by + 70, 11, '#ffb347', { max: rw }); }
}

// ---------- Đạo tâm (nhánh ở tầng 3/6/9) ----------
function drawTalents(ctx, game, def, L, rx, ry, rw) {
  const st = game.state, d = daoInit(st), pick = d.tal[def.id] = d.tal[def.id] || [-1, -1, -1];
  ctx.fillStyle = 'rgba(30,24,18,0.72)'; ctx.beginPath(); ctx.roundRect(rx, ry, rw, 300, 10); ctx.fill(); ctx.strokeStyle = rgb(def.col, 0.6); ctx.lineWidth = 1.5; ctx.stroke();
  text(ctx, `${def.name} · Đạo tâm`, rx + 14, ry + 24, 16, rgb(def.col), { bold: true });
  text(ctx, 'Tầng 3, 6, 9 mở một ngã rẽ: chọn một nhánh, đổi lại bất cứ lúc nào.', rx + 14, ry + 42, 11, DIM, { max: rw - 28 });
  DAO_TAL[def.id].forEach((pair, i) => {
    const need = (i + 1) * 3, open = L >= need, y = ry + 56 + i * 80;
    text(ctx, `Tầng ${need}`, rx + 14, y + 22, 13, open ? GOLD : DIM, { bold: true });
    pair.forEach((o, k) => {
      const x = rx + 74 + k * 190, on = pick[i] === k;
      ctx.fillStyle = on ? rgb(def.col, 0.28) : 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(x, y, 182, 72, 8); ctx.fill();
      ctx.strokeStyle = on ? rgb(def.col) : 'rgba(200,170,120,0.35)'; ctx.lineWidth = on ? 2 : 1; ctx.stroke();
      text(ctx, (on ? '✓ ' : '') + o.n, x + 8, y + 20, 13, open ? INK : DIM, { bold: true, max: 166 });
      wrapText(ctx, o.d, x + 8, y + 38, 166, 11, open ? '#cfe6ff' : DIM, 14);
      if (open) ui.buttons.push({ x, y, w: 182, h: 72, onClick: () => { pick[i] = on ? -1 : k; bus.emit('sfx', 'ding'); save(st); } });
    });
  });
}
// ---------- Nghề phụ (chế tác) ----------
export function craft(game, id, times = 1) {
  const st = game.state, d = daoInit(st), c = DAO_CRAFT[id], L = d.lv[id] || 0, p = game.player; let made = 0;
  if (!L) { toast('Chưa nhập môn đạo này.', false); return; }
  st.bag = st.bag || {}; st.eq = st.eq || { bag: [], on: {}, seq: 1, stone: 0 };
  for (let k = 0; k < times; k++) {
    if ((d.res[id] || 0) < c.res) break; d.res[id] -= c.res; made++;
    const nRep = Math.random() < (gearMods(st)['craft_' + id] || 0) ? 2 : 1;
    for (let rep = 0; rep < nRep; rep++) {
      if (rep) { made++; note('Pháp khí nghề: chế tác thêm một phần!', DAO_BY[id].col); }
    if (ITEMS[c.out]) st.bag[c.out] = (st.bag[c.out] || 0) + 1;
    else if (c.out === 'stone3') st.eq.stone += 3;
    else if (c.out === 'hoixuan2') st.bag.hoixuan = (st.bag.hoixuan || 0) + (L >= 5 ? 3 : 2) + (Math.random() < daoTal(st, 'dan').craft / 100 ? 1 : 0);
    else if (c.out === 'luck') st.eq.luck = (st.eq.luck || 0) + 1;
    else if (c.out === 'gacha') st.eq.freePull = (st.eq.freePull || 0) + 1;
    else if (c.out === 'weapon') { const q = Math.min(4, Math.max(rollQuality((p.realmL ?? 0) + 1, false), Math.floor((L - 1) / 2))), it = makeEquip(st, q, 'vukhi', Math.max(1, Math.min(12, (p.realmL ?? 0) + 1))); note(`Rèn được: ${eqName(it)} · ${EQ_Q[q].name} phẩm`, EQ_Q[q].rgb); }
    }
  }
  if (!made) { toast(`Cần ${c.res} ${DAO_BY[id].res}.`, false); return; }
  ui.craftFx = { id, t0: performance.now() }; { const pl = game.player; if (pl && !ui.panel) pfx(artOf('cr_' + id, CR_FB[id]) || 'g_nbc', pl.x, pl.y - 70, { s: 1, world: true }); }
  note(`${c.name} ×${made}`, DAO_BY[id].col); bus.emit('sfx', 'upgrade'); save(st);
}
function drawCraft(ctx, game, def, L, rx, ry, rw) {
  const st = game.state, d = daoInit(st), c = DAO_CRAFT[def.id], have = d.res[def.id] || 0;
  ctx.fillStyle = 'rgba(30,24,18,0.72)'; ctx.beginPath(); ctx.roundRect(rx, ry, rw, 300, 10); ctx.fill(); ctx.strokeStyle = rgb(def.col, 0.6); ctx.lineWidth = 1.5; ctx.stroke();
  text(ctx, `${def.name} · nghề phụ`, rx + 14, ry + 24, 16, rgb(def.col), { bold: true });
  drawDaoIcon(ctx, DAO.indexOf(def), rx + 14, ry + 40, 64);
  { const t = performance.now() / 1000, n = artOf('cr_' + def.id, CR_FB[def.id]), f = ui.craftFx;
    if (n) { if (f && f.id === def.id && t - f.t0 / 1000 < 3) { if (!drawSheetUI(ctx, n, rx + 46, ry + 72, 190, t - f.t0 / 1000, false)) ui.craftFx = null; }
      else drawSheetUI(ctx, n, rx + rw - 70, ry + 70, 110, t, true, 0.55); } }
  text(ctx, c.name, rx + 92, ry + 62, 18, GOLD, { bold: true });
  text(ctx, c.desc, rx + 92, ry + 84, 12, INK, { max: rw - 106 });
  text(ctx, `Đang có: ${have} ${def.res}`, rx + 92, ry + 104, 12, DIM);
  if (!L) text(ctx, 'Nhập môn đạo này để mở nghề.', rx + 14, ry + 150, 14, '#ff9a8a');
  else {
    button(ctx, 'Chế tác ×1', rx + 14, ry + 130, 140, 36, () => craft(game, def.id, 1), { primary: have >= c.res, size: 14 });
    button(ctx, 'Chế tác ×5', rx + 164, ry + 130, 140, 36, () => craft(game, def.id, 5), { size: 14 });
    button(ctx, 'Hết linh tài', rx + 314, ry + 130, 130, 36, () => craft(game, def.id, 99), { size: 14 });
  }
  text(ctx, 'Mọi nghề:', rx + 14, ry + 196, 12, GOLD, { bold: true });
  DAO.forEach((x, i) => text(ctx, `· ${DAO_CRAFT[x.id].desc}`, rx + 14 + (i % 2) * 226, ry + 214 + Math.floor(i / 2) * 16, 10, d.lv[x.id] ? INK : DIM, { max: 220 }));
}

// ---------- Nhập code thử toàn bộ hào quang ----------
export const AURA_CODE = 'HAOQUANG';
function applyCode(game, c) {
  c = String(c || '').trim().toUpperCase().replace(/\s+/g, '');
  const st = game.state;
  if (c === AURA_CODE) { st.auraTest = true; ui.daoView = 2; note('Code đúng: mở thử toàn bộ hào quang', [255, 220, 140]); bus.emit('sfx', 'upgrade'); save(st); }
  else if (c === 'ADMIN') { st.admin = st.admin || {}; st.auraTest = true; ui.daoView = 3; note('Đã mở bảng Admin thử nghiệm', [160, 230, 255]); bus.emit('sfx', 'upgrade'); save(st); }
  else if (c === 'TATHAOQUANG') { st.auraTest = false; ui.daoView = 1; note('Đã tắt chế độ thử hào quang', [200, 200, 200]); save(st); }
  else if (c) toast('Code không đúng.', false);
}
// ô nhập code (thẻ input thật nổi trên canvas, dùng được cả trên điện thoại)
function askCode(game) {
  if (document.getElementById('tld_code')) return;
  const box = document.createElement('div'); box.id = 'tld_code';
  box.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.55)';
  box.innerHTML = '<div style="background:#2a1a12;border:2px solid #d9b56a;border-radius:12px;padding:18px 20px;min-width:280px;font-family:serif;color:#f3e9d2;text-align:center">'
    + '<div style="font-size:18px;font-weight:bold;margin-bottom:10px">Nhập code</div>'
    + '<input id="tld_code_in" autocomplete="off" style="width:220px;font-size:18px;padding:6px 8px;border-radius:6px;border:1px solid #d9b56a;background:#140c08;color:#ffe7a8;text-align:center">'
    + '<div style="margin-top:12px;display:flex;gap:10px;justify-content:center"><button id="tld_code_ok" style="font-size:15px;padding:6px 18px;background:#8a2a3a;color:#fff;border:1px solid #d9b56a;border-radius:6px">Xác nhận</button>'
    + '<button id="tld_code_no" style="font-size:15px;padding:6px 18px;background:#3a2a20;color:#ddd;border:1px solid #7a6a50;border-radius:6px">Hủy</button></div></div>';
  document.body.appendChild(box);
  const inp = box.querySelector('#tld_code_in'), close = () => box.remove();
  const stop = e => e.stopPropagation(); for (const ev of ['keydown', 'keyup', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'wheel']) box.addEventListener(ev, stop);
  box.querySelector('#tld_code_ok').onclick = () => { applyCode(game, inp.value); close(); };
  box.querySelector('#tld_code_no').onclick = close;
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { applyCode(game, inp.value); close(); } else if (e.key === 'Escape') close(); });
  setTimeout(() => inp.focus(), 30);
}
function drawAuraTest(ctx, game, x0, y0) {
  const st = game.state, p = game.player, kinds = Object.keys(AURA_NAME), cur = st.aura && st.aura.kind;
  text(ctx, 'Thử toàn bộ hào quang', x0, y0 + 14, 22, INK, { bold: true });
  text(ctx, `${kinds.length} kiểu. Bấm một ô để lắp ngay (giữ nguyên lưu phái đang theo nếu có).`, x0, y0 + 36, 12, DIM, { max: 860 });
  kinds.forEach((k, i) => {
    const cx = x0 + (i % 8) * 108, cy = y0 + 50 + Math.floor(i / 8) * 104, on = cur === k;
    ctx.fillStyle = on ? 'rgba(150,50,60,0.55)' : 'rgba(12,8,6,0.7)'; ctx.beginPath(); ctx.roundRect(cx, cy, 102, 98, 8); ctx.fill();
    if (on) { ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.save(); ctx.beginPath(); ctx.rect(cx + 2, cy + 2, 98, 76); ctx.clip();
    const cl = AURA_CLS.find(c => c.auras.includes(k)), col = cl ? cl.col : [255, 220, 160];
    drawAura(ctx, { x: cx + 51, y: cy + 72, scale: 0.42, dk: 1 }, col, 0.95, k);
    try { (p.atlas || atlases.tadiem).draw(ctx, 'walk', 0, 0, cx + 51, cy + 74, 0.42); } catch (e) {}
    ctx.restore();
    text(ctx, AURA_NAME[k], cx + 51, cy + 92, 12, on ? GOLD : INK, { align: 'center', bold: on, max: 96 });
    ui.buttons.push({ x: cx, y: cy, w: 102, h: 98, onClick: () => { const cls = st.aura && st.aura.cls || (cl && cl.id) || null; st.aura = { cls, kind: k }; bus.emit('sfx', 'ding'); save(st); } });
  });
}

// ---------- Bảng Admin thử nghiệm (code ADMIN) ----------
function drawAdmin(ctx, game, x0, y0) {
  const st = game.state, A = st.admin || {};
  if (drawAdminExtra(ctx, game, x0, y0)) return;
  text(ctx, 'Admin thử nghiệm', x0, y0 + 14, 22, '#9fe6ff', { bold: true });
  text(ctx, 'Chỉ để thử nghiệm. Mở kĩ năng, dựng mộc nhân đo sát thương, tạo đồ Truyền Thừa. Đóng bảng (Tab) rồi đánh thử.', x0, y0 + 36, 12, DIM, { max: 860 });
  const acts = [['skills', 'Mở mọi kĩ năng chính + mọi lộ quyền'], ['side', 'Mở mọi kĩ năng phụ + võ học lưu phái'], ['dao', 'Mở 10 Vạn Đạo tầng 9'], ['gear', 'Bộ Thiên phẩm +10 Truyền Thừa'], ['legs', 'Tạo đủ 20 món Truyền Thừa'], ['mastery', 'Tu vi phái hiện tại tầng 10'], ['dummy', 'Dựng 3 hình nhân Cơ Vân Đạo'], ['dummyBoss', 'Dựng hình nhân boss Cơ Vân Đạo'], ['clear', 'Dọn hình nhân']];
  button(ctx, 'Chiêu boss (học mọi chiêu) · 7 8 9', x0 + 290, y0 + 2, 280, 30, () => adminTab(1), { size: 12, primary: true });
  button(ctx, 'Mọi pháp tướng · phím O', x0 + 580, y0 + 2, 135, 30, () => adminTab(2), { size: 11, primary: true });
  button(ctx, 'Bắt đầu chương lớn', x0 + 725, y0 + 2, 135, 30, () => adminTab(3), { size: 11, primary: true });
  acts.forEach(([id, l], i) => button(ctx, l, x0 + (i % 3) * 290, y0 + 56 + Math.floor(i / 3) * 46, 280, 38, () => { adminDo(game, id); if (/dummy/.test(id)) ui.panel = null; save(st); }, { size: 13, primary: /dummy|skills/.test(id) }));
  text(ctx, 'Bật / tắt', x0, y0 + 216, 15, INK, { bold: true });
  ADMIN_TOGGLES.forEach(([id, l], i) => button(ctx, `${A[id] ? '✓ ' : ''}${l}`, x0 + i * 290, y0 + 230, 280, 36, () => { adminDo(game, id); save(st); }, { primary: !!A[id], size: 13 }));
  button(ctx, 'Thử toàn bộ hào quang', x0, y0 + 286, 280, 34, () => { st.auraTest = true; ui.daoView = 2; }, { size: 13 });
  button(ctx, 'Tắt Admin', x0 + 290, y0 + 286, 280, 34, () => { st.admin = null; ui.daoView = 1; save(st); }, { size: 13 });
  button(ctx, st.scene === 'admin_san' ? 'Rời sân thử chiêu' : 'Đến sân thử chiêu riêng', x0 + 580, y0 + 286, 280, 34, () => { adminDo(game, 'san'); ui.panel = null; save(st); }, { size: 13, primary: true });
  text(ctx, 'Code: ADMIN (bảng này) · HAOQUANG (thử hào quang) · TATHAOQUANG (tắt thử hào quang)', x0, y0 + 346, 11, DIM, { max: 860 });
}

// ---------- Quyền pháp: thay quyền cước cơ bản (J) bằng các lộ quyền khác; Thái Cực bí lục (chiêu quyền/kiếm Thái Cực) ----------
// ---------- PHÁP TƯỚNG: tự chọn pháp tướng, chỉnh cỡ / độ đậm / độ cao, bật tắt bóng khi đánh thường và hào quang ----------
export const ptCfg = st => { const c = st.ptCfg = st.ptCfg || {}; if (c.size == null) c.size = 1; if (c.alpha == null) c.alpha = 1; if (c.dy == null) c.dy = 0; return c; };
function drawPTPanel(ctx, game, x0, y0) {
  const st = game.state, p = game.player, C = ptCfg(st), L = allPT(), cur = myPT(game), per = 21, pages = Math.ceil(L.length / per), pg = Math.min(pages - 1, ui.ptPage || 0);
  const sel = L.find(P => P.art === ui.ptSel) || cur;
  text(ctx, 'Pháp tướng', x0, y0 + 14, 22, INK, { bold: true });
  text(ctx, 'Chọn pháp tướng hiện thân (phím O / R / 4), chỉnh cỡ, độ đậm, độ cao. Lưu vĩnh viễn vào bản lưu.', x0, y0 + 36, 12, DIM, { max: 500 });
  L.slice(pg * per, pg * per + per).forEach((P, i) => {
    const bx = x0 + (i % 3) * 166, by = y0 + 48 + Math.floor(i / 3) * 38, on = sel && P.art === sel.art, mine = cur && P.art === cur.art, ok = !!PFX[P.art];
    ctx.fillStyle = on ? 'rgba(150,50,90,0.65)' : 'rgba(30,24,18,0.6)'; ctx.beginPath(); ctx.roundRect(bx, by, 160, 34, 6); ctx.fill();
    if (on || mine) { ctx.strokeStyle = mine ? `rgb(${(P.col || [255, 210, 140]).join(',')})` : GOLD; ctx.lineWidth = 2; ctx.stroke(); }
    text(ctx, (mine ? '✓ ' : '') + P.name.replace(' Pháp Tướng', ''), bx + 6, by + 15, 11, ok ? INK : DIM, { bold: true, max: 148 });
    text(ctx, P.who || P.kind, bx + 6, by + 29, 9, DIM, { max: 148 });
    ui.buttons.push({ x: bx, y: by, w: 160, h: 34, onClick: () => { ui.ptSel = P.art; } });
  });
  button(ctx, '◀', x0, y0 + 318, 40, 26, () => { ui.ptPage = Math.max(0, pg - 1); }, { size: 13 });
  text(ctx, `Trang ${pg + 1}/${pages} · ${L.length} pháp tướng`, x0 + 50, y0 + 336, 12, DIM);
  button(ctx, '▶', x0 + 200, y0 + 318, 40, 26, () => { ui.ptPage = Math.min(pages - 1, pg + 1); }, { size: 13 });
  // xem trước
  const rx = x0 + 506, ry = y0 + 44, rw = 366, rh = 178;
  ctx.fillStyle = 'rgba(12,8,6,0.85)'; ctx.beginPath(); ctx.roundRect(rx, ry, rw, rh, 10); ctx.fill(); ctx.strokeStyle = `rgba(${(sel && sel.col || [255, 210, 140]).join(',')},0.7)`; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.rect(rx + 2, ry + 2, rw - 4, rh - 4); ctx.clip();
  if (sel && PFX[sel.art]) drawPhapTuong(ctx, { x: rx + rw / 2, y: ry + rh - 18, scale: 0.36, dk: 1, ptArt: sel.art, ptT: 9, ptMax: 10, ptCol: sel.col, isPlayer: true, state: st });
  else text(ctx, 'Chưa có ảnh pháp tướng này', rx + rw / 2, ry + 90, 13, DIM, { align: 'center' });
  if (!st.auraOff) { const au = st.aura, cl = au && AURA_CLS.find(c => c.id === au.cls); drawAura(ctx, { x: rx + rw / 2, y: ry + rh - 18, scale: 0.5, dk: 1 }, cl ? cl.col : [255, 190, 220], 0.9, (au && au.kind) || 'hoa'); }
  try { (p.atlas || atlases.tadiem).draw(ctx, 'walk', 0, 0, rx + rw / 2, ry + rh - 18, 0.5); } catch (e) {}
  ctx.restore();
  text(ctx, sel ? sel.name : '—', rx + 8, ry + 18, 14, `rgb(${(sel && sel.col || [255, 210, 140]).join(',')})`, { bold: true, max: rw - 16 });
  // tuỳ chỉnh
  const row = (lab, val, y, dec, inc) => { text(ctx, lab, rx, y + 18, 13, INK, { bold: true }); button(ctx, '−', rx + 96, y, 34, 26, dec, { size: 15 }); text(ctx, val, rx + 180, y + 18, 13, GOLD, { align: 'center' }); button(ctx, '+', rx + 230, y, 34, 26, inc, { size: 15 }); };
  const S = () => save(st), cl = (v, a, b) => Math.round(Math.max(a, Math.min(b, v)) * 100) / 100;
  row('Kích cỡ', Math.round(C.size * 100) + '%', ry + rh + 6, () => { C.size = cl(C.size - 0.1, 0.5, 1.8); S(); }, () => { C.size = cl(C.size + 0.1, 0.5, 1.8); S(); });
  row('Độ đậm', Math.round(C.alpha * 100) + '%', ry + rh + 36, () => { C.alpha = cl(C.alpha - 0.1, 0.3, 1); S(); }, () => { C.alpha = cl(C.alpha + 0.1, 0.3, 1); S(); });
  row('Độ cao', (C.dy > 0 ? '+' : '') + C.dy, ry + rh + 66, () => { C.dy = Math.max(-160, C.dy - 20); S(); }, () => { C.dy = Math.min(160, C.dy + 20); S(); });
  button(ctx, 'Bóng khi đánh: ' + (C.ghost ? 'Bật' : 'Tắt'), rx + 272, ry + rh + 6, 94, 26, () => { C.ghost = !C.ghost; S(); }, { size: 10, primary: !!C.ghost });
  button(ctx, 'Hào quang: ' + (st.auraOff ? 'Tắt' : 'Bật'), rx + 272, ry + rh + 36, 94, 26, () => { st.auraOff = !st.auraOff; toast(st.auraOff ? 'Đã tắt hào quang nhân vật (lưu vĩnh viễn).' : 'Đã bật hào quang nhân vật.', true); S(); }, { size: 10, primary: !st.auraOff, col: '#ffd27a' });
  button(ctx, 'Mặc định', rx + 272, ry + rh + 66, 94, 26, () => { st.ptCfg = { size: 1, alpha: 1, dy: 0, ghost: false }; ui.ptSel = null; S(); }, { size: 11 });
  const isCur = sel && cur && sel.art === cur.art;
  button(ctx, isCur ? 'Đang dùng' : 'Dùng pháp tướng này', rx, ry + rh + 100, 180, 34, () => { if (!sel || !PFX[sel.art]) { toast('Pháp tướng này chưa có ảnh.', false); return; } C.art = sel.art; note('Pháp tướng: ' + sel.name, sel.col || [255, 210, 140]); bus.emit('sfx', 'upgrade'); S(); }, { primary: !isCur, size: 13 });
  button(ctx, 'Hiện thân thử', rx + 188, ry + rh + 100, 120, 34, () => { if (!p || p.dead) return; if (p.ptT > 0) p.ptT = Math.min(p.ptT, 1); else if (!(p.ptCd > 0) || st.admin) { ui.panel = null; if (playerPT(game, myPT(game))) p.ptCd = 90; } else toast(`Pháp tướng hồi lại sau ${Math.ceil(p.ptCd)}s`, false); }, { size: 12 });
}
function drawQuyen(ctx, game, x0, y0) {
  button(ctx, 'Lộ quyền', x0 + 574, y0 + 24, 86, 22, () => { ui.qView = 0; }, { primary: !ui.qView, size: 12 });
  button(ctx, 'Võ học lưu phái', x0 + 664, y0 + 24, 120, 22, () => { ui.qView = 1; }, { primary: ui.qView === 1, size: 12 });
  button(ctx, 'Binh khí', x0 + 788, y0 + 24, 86, 22, () => { ui.qView = 2; }, { primary: ui.qView === 2, size: 12, col: '#ffcf7a' });
  if (ui.qView === 2) return drawBinh(ctx, game, x0, y0);
  if (ui.qView) return drawVoHoc(ctx, game, x0, y0);
  const st = game.state, q = st.quyen = st.quyen || { cur: 'coban', own: { coban: 1 } }, cur = quyenOf(st);
  text(ctx, 'Quyền pháp', x0, y0 + 14, 22, INK, { bold: true });
  text(ctx, `Đang dùng: ${cur.name}. Lắp lộ quyền mới là tháo hẳn bộ đòn cũ, thay bằng bộ đòn riêng của lộ đó. Mua một lần, đổi bất cứ lúc nào. Nguyên điểm: ${fmtPts(st.points)}`, x0, y0 + 36, 12, DIM, { max: 560 });
  const NC = QUYEN.length > 8 ? 5 : 4, CW = NC === 5 ? 172 : 216, BW = CW - 8;
  QUYEN.forEach((k, i) => {
    const bx = x0 + (i % NC) * CW, by = y0 + 48 + Math.floor(i / NC) * 132, own = !!q.own[k.id], on = cur.id === k.id;
    ctx.fillStyle = on ? 'rgba(150,50,60,0.6)' : k.excl ? 'rgba(20,40,70,0.78)' : 'rgba(30,24,18,0.72)'; ctx.beginPath(); ctx.roundRect(bx, by, BW, 124, 8); ctx.fill(); if (on || k.excl) { ctx.strokeStyle = on ? GOLD : '#7fc4ff'; ctx.lineWidth = on ? 2 : 1; ctx.stroke(); }
    skIcon(ctx, k.id, bx + BW - 42, by + 6, 36, on ? GOLD : null);
    text(ctx, k.name, bx + 10, by + 20, NC === 5 ? 13 : 14, on ? GOLD : k.excl ? '#9fd4ff' : INK, { bold: true, max: BW - 56 });
    wrapText(ctx, k.excl ? 'Độc quyền · ' + k.d : k.d, bx + 10, by + 38, BW - 18, 11, DIM, 13);
    text(ctx, k.combo ? `Bộ ${k.combo.length} đòn riêng · kết: ${k.combo[k.combo.length - 1].name}` : 'Bộ 5 đòn quyền cước nguyên bản', bx + 10, by + 90, 10, '#9fe6ff', { max: BW - 18 });
    if (on) text(ctx, 'Đang dùng', bx + BW / 2, by + 114, 12, GOLD, { align: 'center', bold: true });
    else if (k.excl && !own && !st.admin) text(ctx, 'Lĩnh ngộ ở chương 153 (nhập môn Thiên Kình)', bx + BW / 2, by + 114, 10, '#9fb8d0', { align: 'center', max: BW - 12 });
    else button(ctx, own || k.excl ? 'Dùng lộ quyền này' : `Học · ${k.cost} điểm`, bx + 10, by + 96, BW - 20, 24, () => {
      if (k.excl && !own && globalThis.__tsLearn) globalThis.__tsLearn(game);
      else if (!own) { if (st.points < k.cost) { toast(`Cần ${k.cost} nguyên điểm.`, false); return; } st.points = Math.round((st.points - k.cost) * 1000) / 1000; q.own[k.id] = 1; note(`Học được ${k.name}`, [255, 220, 140]); }
      q.cur = k.id; bus.emit('sfx', 'upgrade'); save(st); }, { primary: !own && st.points >= k.cost, size: 12 });
  });
  // Thái Cực bí lục: hai chiêu thức kĩ năng phụ
  const by = y0 + 320; text(ctx, 'Thái Cực bí lục · chiêu thức (lắp vào nhánh 2: Z X C V)', x0, by, 15, INK, { bold: true });
  ['tcquyen', 'tckiem'].forEach((id, i) => {
    const S = SIDE[id], lv = (st.side || {})[id] || 0, bx = x0 + i * 432, ok = sideOk(st, id), cost = 50;
    skIcon(ctx, id, bx - 2, by + 6, 40, '#ffd27a');
    text(ctx, `${S.name}${lv ? ' · LV' + lv : ''}`, bx + 44, by + 22, 13, ok ? '#e8f0ff' : '#c9a0a0', { bold: true, max: 220 });
    text(ctx, `${S.desc} Phái: ${sideClsName(id)}.`, bx + 44, by + 38, 11, DIM, { max: 380 });
    button(ctx, lv ? (lv >= 5 ? 'Đã tối đa' : `Lĩnh ngộ thêm · ${cost} điểm`) : `Học · ${cost} điểm`, bx + 270, by + 4, 150, 26, () => {
      if (lv >= 5) return; if (st.points < cost) { toast(`Cần ${cost} nguyên điểm.`, false); return; }
      st.points = Math.round((st.points - cost) * 1000) / 1000; game.learnSide && game.learnSide(id); save(st); }, { size: 12, primary: lv < 5 && st.points >= cost });
  });
}

// ---------- Võ học lưu phái: mỗi phái có chiêu riêng, chỉ phái đó vận được ----------
function drawVoHoc(ctx, game, x0, y0) {
  const st = game.state, mine = st.aura && st.aura.cls, sel = ui.vhCls || mine || AURA_CLS[0].id;
  text(ctx, `Võ học lưu phái · nguyên điểm ${fmtPts(st.points)}${mine ? '' : ' · chưa theo phái nào (vào Lưu Phái để chọn)'}`, x0, y0 + 46, 13, DIM, { max: 560 });
  AURA_CLS.forEach((c, i) => {
    const by = y0 + 58 + i * 31, on = c.id === sel, n = CLS_MOVES.filter(id => (SIDE_CLS[id] || []).includes(c.id) && (st.side || {})[id]).length, tot = CLS_MOVES.filter(id => (SIDE_CLS[id] || []).includes(c.id)).length;
    ctx.fillStyle = on ? 'rgba(150,50,60,0.6)' : 'rgba(30,24,18,0.6)'; ctx.beginPath(); ctx.roundRect(x0, by, 200, 27, 6); ctx.fill();
    if (c.id === mine) { ctx.strokeStyle = rgb(c.col); ctx.lineWidth = 1.5; ctx.stroke(); }
    lpIcon(ctx, c.id, c.col, x0 + 4, by + 2, 23);
    text(ctx, c.name + (c.id === mine ? ' ★' : ''), x0 + 32, by + 18, 13, rgb(c.col), { bold: true });
    text(ctx, `${n}/${tot}`, x0 + 190, by + 18, 11, DIM, { align: 'right' });
    ui.buttons.push({ x: x0, y: by, w: 200, h: 27, onClick: () => { ui.vhCls = c.id; } });
  });
  const C = AURA_CLS.find(c => c.id === sel), list = CLS_MOVES.filter(id => (SIDE_CLS[id] || []).includes(sel));
  text(ctx, `${C.name} · ${list.length} chiêu`, x0 + 220, y0 + 76, 18, rgb(C.col), { bold: true });
  list.forEach((id, i) => {
    const S = SIDE[id], cost = S.ult ? 100 : 50, lv = (st.side || {})[id] || 0, bx = x0 + 220 + (i % 2) * 322, by = y0 + 88 + Math.floor(i / 2) * 86, ok = sideOk(st, id);
    ctx.fillStyle = 'rgba(20,14,10,0.78)'; ctx.beginPath(); ctx.roundRect(bx, by, 314, 82, 8); ctx.fill(); ctx.strokeStyle = rgb(S.col, S.ult ? 1 : 0.6); ctx.lineWidth = S.ult ? 2.5 : 1.5; ctx.stroke();
    if (!skIcon(ctx, id, bx + 6, by + 8, 46, rgb(S.col))) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(bx + 28, by + 30, 2, bx + 28, by + 30, 24); g.addColorStop(0, rgb(S.col, 0.9)); g.addColorStop(1, rgb(S.col, 0)); ctx.fillStyle = g; ctx.fillRect(bx + 4, by + 6, 50, 50); ctx.restore(); }
    text(ctx, S.name + (lv ? ` · LV${lv}` : '') + (S.ult ? ' · tuyệt kĩ' : ''), bx + 58, by + 19, 13, INK, { bold: true, max: 250 });
    text(ctx, `Khí ${S.cost} · hồi ${S.cd}s · ${sideClsName(id)}`, bx + 58, by + 34, 10, '#9fe6ff', { max: 250 });
    text(ctx, S.desc, bx + 58, by + 50, 10, DIM, { max: 250 });
    const at = (st.sideSlots || []).indexOf(id);
    button(ctx, lv ? (lv >= 5 ? 'Đã tối đa' : `Lĩnh ngộ · ${cost}`) : `Học · ${cost} điểm`, bx + 58, by + 56, 124, 22, () => {
      if (lv >= 5) return; if (st.points < cost) { toast(`Cần ${cost} nguyên điểm.`, false); return; }
      st.points = Math.round((st.points - cost) * 1000) / 1000; game.learnSide && game.learnSide(id); save(st); }, { size: 11, primary: lv < 5 && st.points >= cost });
    if (lv) button(ctx, at >= 0 ? `Phím ${'ZXCV'[at]}` : 'Lắp nhánh 2', bx + 188, by + 56, 116, 22, () => {
      const sl = st.sideSlots = st.sideSlots || [null, null, null, null]; if (sl.includes(id)) return; let k = sl.findIndex(x => !x || !sideOk(st, x)); if (k < 0) k = 3; sl[k] = id; note(`${S.short} → phím ${'ZXCV'[k]}`, S.col); save(st); }, { size: 11, primary: at < 0 && ok });
    if (!ok) text(ctx, '🔒', bx + 304, by + 19, 12, '#ffb0a0', { align: 'right' });
  });
}

// ---------- BẢO KHÍ ĐỘC QUYỀN: rèn trang bị riêng của lưu phái / nghề ----------
const exHave = (st, id) => (st.eq && st.eq.bag || []).find(it => it.ex === id);
export function forgeEx(game, x) {
  const st = game.state, e = eqInit(st), p = game.player, adm = !!st.admin, d = daoInit(st);
  if (!adm) {
    if (x.kind === 'cls') { const L = clsMastery(st, x.own).L; if (L < x.need) { toast(`Cần tu vi lưu phái tầng ${x.need} (đang ${L}).`, false); return; } }
    else { const L = d.lv[x.own] || 0; if (L < x.need) { toast(`Cần ${DAO_BY[x.own].name} tầng ${x.need} (đang ${L}).`, false); return; } if ((d.res[x.own] || 0) < x.res) { toast(`Cần ${x.res} ${DAO_BY[x.own].res}.`, false); return; } }
    if (e.stone < x.cost) { toast(`Cần ${x.cost} đá cường hóa (đang có ${e.stone}).`, false); return; }
    e.stone -= x.cost; if (x.kind === 'dao') d.res[x.own] -= x.res;
  }
  const it = makeEx(st, x.id, exTier(p && p.realmL)); ui.exFx = { id: x.id, t0: performance.now() };
  note(`Rèn thành bảo khí: ${x.name} (cấp ${it.t})`, [255, 200, 110]); bus.emit('sfx', 'upgrade'); save(st);
}
function reforgeEx(game, it) {
  const st = game.state, e = eqInit(st), x = EX_BY[it.ex], t = exTier(game.player && game.player.realmL), c = Math.ceil(x.cost / 2);
  if (!st.admin) { if (e.stone < c) { toast(`Cần ${c} đá cường hóa.`, false); return; } e.stone -= c; }
  it.t = t; eqRoll(it); ui.exFx = { id: x.id, t0: performance.now() }; note(`Tái luyện ${x.name} lên cấp ${t}`, [255, 200, 110]); bus.emit('sfx', 'upgrade'); refresh(game); save(st);
}
function drawBaoKhi(ctx, game, x0, y0) {
  const st = game.state, e = eqInit(st), d = daoInit(st), p = game.player, tab = ui.bkTab || 0;
  text(ctx, 'Bảo Khí độc quyền', x0, y0 + 14, 22, INK, { bold: true });
  text(ctx, 'Mỗi lưu phái 3 món, mỗi nghề 2 món. Chỉ mặc được khi theo đúng phái / đã nhập môn đúng đạo. Món rèn ra là Thiên phẩm, cấp theo cảnh giới.', x0, y0 + 36, 12, DIM, { max: 860 });
  button(ctx, 'Lưu phái', x0, y0 + 48, 90, 26, () => { ui.bkTab = 0; ui.bkSel = 0; }, { primary: tab === 0, size: 12 });
  button(ctx, 'Nghề', x0 + 96, y0 + 48, 90, 26, () => { ui.bkTab = 1; ui.bkSel = 0; }, { primary: tab === 1, size: 12 });
  const owners = tab ? DAO.map(x => ({ id: x.id, name: x.name, col: x.col, i: DAO.indexOf(x) })) : AURA_CLS.map(c => ({ id: c.id, name: c.name, col: c.col }));
  const sel = Math.min(ui.bkSel ?? (tab ? 0 : Math.max(0, AURA_CLS.findIndex(c => st.aura && c.id === st.aura.cls))), owners.length - 1), o = owners[sel];
  owners.forEach((w, i) => {
    const cx = i % 2, r = Math.floor(i / 2), bx = x0 + cx * 196, by = y0 + 82 + r * 48, on = i === sel;
    const items = EX_EQ.filter(x => x.own === w.id), got = items.filter(x => exHave(st, x.id)).length;
    ctx.fillStyle = on ? 'rgba(150,50,60,0.6)' : 'rgba(30,24,18,0.6)'; ctx.beginPath(); ctx.roundRect(bx, by, 188, 44, 8); ctx.fill();
    if (on) { ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke(); }
    if (tab) drawDaoIcon(ctx, w.i, bx + 4, by + 4, 36); else lpIcon(ctx, w.id, w.col, bx + 4, by + 4, 36);
    text(ctx, w.name, bx + 46, by + 19, 13, INK, { bold: true, max: 136 });
    text(ctx, `Bảo khí ${got}/${items.length}`, bx + 46, by + 36, 11, got ? rgb(w.col) : DIM, { max: 136 });
    ui.buttons.push({ x: bx, y: by, w: 188, h: 44, onClick: () => { ui.bkSel = i; } });
  });
  // chi tiết
  const rx = x0 + 400, ry = y0 + 48, rw = 460, items = EX_EQ.filter(x => x.own === o.id), t = performance.now() / 1000;
  ctx.fillStyle = 'rgba(12,8,6,0.82)'; ctx.beginPath(); ctx.roundRect(rx, ry, rw, 84 + items.length * 110, 10); ctx.fill(); ctx.strokeStyle = rgb(o.col, 0.6); ctx.lineWidth = 1.5; ctx.stroke();
  const okNow = tab ? (d.lv[o.id] || 0) >= 1 || st.admin : (st.aura && st.aura.cls === o.id) || st.admin;
  text(ctx, o.name, rx + 14, ry + 28, 19, rgb(o.col), { bold: true });
  const prog = tab ? `Tầng đạo ${d.lv[o.id] || 0} · ${DAO_BY[o.id].res}: ${d.res[o.id] || 0}` : `Tu vi phái tầng ${clsMastery(st, o.id).L}`;
  text(ctx, `${prog} · Đá: ${e.stone}`, rx + 14, ry + 48, 12, DIM, { max: 300 });
  text(ctx, okNow ? 'Đang dùng được' : tab ? 'Chưa nhập môn: rèn được nhưng chưa mặc được' : 'Chưa theo phái này: rèn được nhưng chưa mặc được', rx + 14, ry + 66, 11, okNow ? '#9ff0b0' : '#ff9a8a', { max: 430 });
  items.forEach((x, k) => {
    const y = ry + 78 + k * 110, have = exHave(st, x.id), it = have || { slot: x.slot, q: 4, t: exTier(p && p.realmL), lv: 0, v: 1, ex: x.id, mark: tab ? null : x.own };
    ctx.fillStyle = 'rgba(40,30,22,0.7)'; ctx.beginPath(); ctx.roundRect(rx + 8, y, rw - 16, 104, 8); ctx.fill();
    ctx.save(); if (!have) ctx.globalAlpha = 0.55; drawEqIcon(ctx, it, rx + 16, y + 12, 80); ctx.restore();
    const f = ui.exFx; if (f && f.id === x.id && t - f.t0 / 1000 < 1.2) { const n = tab ? 'cr_' + x.own : 'lp_' + x.own; drawSheetUI(ctx, PFX[n] ? n : 'g_nbc', rx + 56, y + 52, 150, t - f.t0 / 1000, false); }
    text(ctx, x.name, rx + 108, y + 20, 16, have ? '#ffcf7a' : INK, { bold: true, max: 230 });
    text(ctx, `${EQ_SLOTS.find(s => s[0] === x.slot)[1]} · Thiên phẩm${have ? ` · cấp ${have.t}${have.lv ? ' · +' + have.lv : ''}` : ''}`, rx + 108, y + 35, 11, DIM, { max: 230 });
    text(ctx, x.d, rx + 108, y + 51, 11, INK, { max: 335 });
    text(ctx, exText(x.g, have ? have.lv : 0), rx + 108, y + 67, 11, '#ffd27a', { max: 335 });
    if (!tab && x.slot === 'vukhi') { const L = LEGEND.find(l => l.cls === x.own); if (L) text(ctx, `★ Truyền Thừa: ${L.n}`, rx + 108, y + 83, 10, '#ffb347', { max: 210 }); }
    const need = tab ? `Cần tầng ${x.need} · ${x.res} ${DAO_BY[x.own].res} · ${x.cost} đá` : `Cần tu vi phái ${x.need} · ${x.cost} đá`;
    if (!have) { text(ctx, st.admin ? 'Admin: rèn miễn phí' : need, rx + 108, y + 97, 10, DIM, { max: 230 }); button(ctx, 'Rèn', rx + rw - 96, y + 74, 80, 26, () => forgeEx(game, x), { primary: true, size: 13 }); }
    else {
      const on = st.eq.on[x.slot] === have.uid, tt = exTier(p && p.realmL);
      button(ctx, on ? 'Đang mặc' : 'Mặc', rx + rw - 96, y + 74, 80, 26, () => { if (!on) equipItem(game, have); }, { primary: !on, size: 12 });
      if (have.t < tt) button(ctx, `Tái luyện → cấp ${tt}`, rx + rw - 230, y + 74, 130, 26, () => reforgeEx(game, have), { size: 11 });
    }
  });
}

// ---------- BINH KHÍ PHÁP: 10 hệ vũ khí, mỗi hệ bộ đòn riêng + tuyệt chiêu (chỉ dùng khi đang cầm vũ khí đó) ----------
function drawBinh(ctx, game, x0, y0) {
  const st = game.state, q = st.quyen = st.quyen || { cur: 'coban', own: { coban: 1 } }, cur = quyenOf(st), ws = assets.img.wp_icons, t = performance.now() / 1000;
  text(ctx, `Binh khí pháp · đang dùng: ${cur.wp ? cur.weapon + ' (' + cur.name + ')' : cur.name} · nguyên điểm ${fmtPts(st.points)}`, x0, y0 + 46, 13, DIM, { max: 560 });
  if (cur.wp) button(ctx, 'Tháo binh khí', x0 + 600, y0 + 30, 120, 26, () => { q.cur = 'coban'; bus.emit('sfx', 'click'); note('Đã tháo binh khí · đánh tay không', [220, 220, 220]); save(st); }, { size: 12 });
  if (ui.binhForget) text(ctx, 'Bấm "Bỏ học" lần nữa để xóa binh khí pháp (hoàn 50% nguyên điểm).', x0 + 730, y0 + 46, 10, '#ff9a8a', { max: 140 });
  BINH.forEach((k, i) => {
    const bx = x0 + (i % 5) * 174, by = y0 + 56 + Math.floor(i / 5) * 214, own = !!q.own[k.id], on = cur.id === k.id, U = SIDE[k.ult], lv = (st.side || {})[k.ult] || 0;
    ctx.fillStyle = on ? 'rgba(150,50,60,0.65)' : 'rgba(30,24,18,0.75)'; ctx.beginPath(); ctx.roundRect(bx, by, 168, 208, 8); ctx.fill();
    ctx.strokeStyle = on ? GOLD : rgb(k.col, 0.5); ctx.lineWidth = on ? 2 : 1; ctx.stroke();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(bx + 38, by + 38, 2, bx + 38, by + 38, 36); g.addColorStop(0, rgb(k.col, 0.45)); g.addColorStop(1, rgb(k.col, 0)); ctx.fillStyle = g; ctx.fillRect(bx + 2, by + 2, 72, 72); ctx.restore();
    if (ws) { ctx.save(); const bob = on ? Math.sin(t * 2 + i) * 3 : 0; ctx.globalAlpha = own ? 1 : 0.7; ctx.drawImage(ws, (k.icon % 5) * 128, Math.floor(k.icon / 5) * 128, 128, 128, bx + 4, by + 4 + bob, 68, 68); ctx.restore(); }
    text(ctx, k.weapon, bx + 76, by + 20, 12, on ? GOLD : INK, { bold: true, max: 88 });
    text(ctx, k.name, bx + 76, by + 36, 10, rgb(k.col), { max: 88 });
    text(ctx, own ? (on ? 'Đang cầm' : 'Đã học') : `${k.cost} nguyên điểm`, bx + 76, by + 52, 10, own ? '#9ff0b0' : DIM, { max: 88 });
    { ctx.font = `10px ${FONT}`; let line = '', yy = by + 88; for (const w of tach(k.d)) { const tt = line ? line + ' ' + w : w; if (ctx.measureText(tt).width > 156 && line) { text(ctx, line, bx + 6, yy, 10, DIM); line = w; yy += 12; if (yy > by + 112) break; } else line = tt; } if (line && yy <= by + 112) text(ctx, line, bx + 6, yy, 10, DIM); }
    text(ctx, `${k.combo.length} đòn · kết: ${k.combo[k.combo.length - 1].name}`, bx + 6, by + 132, 10, '#9fe6ff', { max: 156 });
    text(ctx, `Tuyệt chiêu: ${U.name}${lv ? ' · LV' + lv : ''}`, bx + 6, by + 148, 10, '#ffd27a', { max: 156 });
    text(ctx, `${U.desc.split('.')[0]}.`, bx + 6, by + 162, 9, DIM, { max: 156 });
    if (on) text(ctx, 'Đang dùng', bx + 44, by + 190, 12, GOLD, { align: 'center', bold: true });
    if (own && k.id !== 'coban') button(ctx, ui.binhForget === k.id ? 'Xác nhận' : 'Bỏ học', bx + 112, by + 46, 52, 18, () => {
      if (ui.binhForget !== k.id) { ui.binhForget = k.id; return; } ui.binhForget = null;
      delete q.own[k.id]; if (q.cur === k.id) q.cur = 'coban'; if (!st.admin) st.points = Math.round((st.points + k.cost * 0.5) * 1000) / 1000;
      const sl = st.sideSlots || []; sl.forEach((x, j) => { if (x === k.ult) sl[j] = null; });
      note(`Đã bỏ ${k.name}`, k.col); bus.emit('sfx', 'click'); save(st); }, { size: 9, danger: true });
    else button(ctx, own ? 'Cầm' : `Học · ${k.cost}`, bx + 6, by + 176, 76, 24, () => {
      if (!own) { if (st.points < k.cost && !st.admin) { toast(`Cần ${k.cost} nguyên điểm.`, false); return; } if (!st.admin) st.points = Math.round((st.points - k.cost) * 1000) / 1000; q.own[k.id] = 1; note(`Học được ${k.name} · ${k.weapon}`, k.col); }
      q.cur = k.id; bus.emit('sfx', 'upgrade'); save(st); }, { primary: !own && st.points >= k.cost, size: 11 });
    const at = (st.sideSlots || []).indexOf(k.ult), uc = sideCost(k.ult, lv);
    button(ctx, !lv ? `Tuyệt chiêu · ${uc}` : at >= 0 ? `Phím ${'ZXCV'[at]}` : lv < 5 ? 'Lắp phím' : 'Lắp phím', bx + 86, by + 176, 76, 24, () => {
      if (!lv) { if (!own) { toast('Học binh khí pháp này trước.', false); return; } if (st.points < uc && !st.admin) { toast(`Cần ${uc} nguyên điểm.`, false); return; } if (!st.admin) st.points = Math.round((st.points - uc) * 1000) / 1000; game.learnSide && game.learnSide(k.ult); save(st); return; }
      const sl = st.sideSlots = st.sideSlots || [null, null, null, null]; if (sl.includes(k.ult)) return; let j = sl.findIndex(x => !x || !sideOk(st, x)); if (j < 0) j = 3; sl[j] = k.ult; note(`${U.short} → phím ${'ZXCV'[j]}`, U.col); save(st); }, { size: 10, primary: !lv && own });
  });
}
