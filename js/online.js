// BẢN ONLINE — game riêng kiểu Hiệp Sĩ Online (chỉ mượn model + hiệu ứng của bản cốt truyện).
// · Tạo nhân vật: chọn 1 trong 6 hệ · đánh quái lấy kinh nghiệm · lên cấp +5 tiềm năng, +1 điểm kỹ năng
// · Chỉ số, sát thương, kỹ năng, giao diện, phím tắt đều riêng: không dùng cảnh giới / công pháp / thuốc / trang bị của bản cốt truyện
// · Tên cảnh giới chỉ là danh hiệu theo cấp (Phàm thể → Hậu Thiên nhất/nhị/tam trọng)
import { W, H, bus, input, assets, dir8 } from './core.js?v=840596';
import { ENEMIES, SCENES, DIALOGUE } from './data.js?v=840596';
import { Enemy, Player } from './entities.js?v=840596';
import { addText, pfx, pfxDir, fitS, PFX, Projectile, applyStatus, tickStatus, isStunned, addFx, fx } from './combat.js?v=840596';
import { ui, button, toast, note, FONT, portrait, startDialog } from './ui.js?v=840596';
import { save } from './quest.js?v=840596';
import { ogRecalc, ogState } from './olgear.js?v=840596';
import { oqState } from './olquest.js?v=840596';
import { omState, omTick, drawOmTracker, omMarker, omTalk, omRoute } from './olmain.js?v=840596';
import { dgTick, drawDgHud, giftTick } from './olextra.js?v=840596';
import { navSteer, navClear, spreadPoints, navGrid } from './olnav.js?v=840596';
import { vitalUpdate, vitalHit, usePot, autoPot, vitalRevive, potSlot, drawVitalHud, drawSitAura } from './olvital.js?v=840596';
import { OL_MAXLV, olTitle, olStage, olExpNeed, olMobStat, OL_RULE, OL_ATTR, OL_CLASSES, OL_CLASS_IDS, OL_SKILLS, OL_SKMAX, olSkNeed, olSkGold, OL_PASSIVES, olPasNeed, OL_MAPS, OL_LOCKED, OL_BOSS_RESPAWN, OL_SAFE, OL_ITEMS, OL_VITAL } from './oldata.js?v=840596';

const GOLD = '#d9b56a', INK = '#f3e9d2', DIM = '#b9ab8e', SYS = '#9fe6ff';
function text(ctx, s, x, y, sz = 16, col = INK, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 4; ctx.fillText(s, x, y, o.max); ctx.shadowBlur = 0; }
const fmt = v => v >= 100000 ? (v / 1000).toFixed(0) + 'k' : v >= 10000 ? (v / 1000).toFixed(1) + 'k' : String(Math.round(v));
const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const rand = (a, b) => a + Math.random() * (b - a);
export const olOn = game => !!(game && game.state && game.state.online);
const G = () => globalThis.__tldGame;

// ---------- trạng thái ----------
export function olState(st) {
  const o = st.ol = st.ol || {};
  o.cls = OL_CLASSES[o.cls] ? o.cls : (OL_CLASSES[st.hero] ? st.hero : 'tadiem');
  o.lv = o.lv || 1; o.exp = o.exp || 0; o.pts = o.pts || 0; o.skPts = o.skPts || 0; o.gold = o.gold ?? 50;
  o.attr = o.attr || { str: 0, agi: 0, vit: 0, int: 0 };
  o.sk = o.sk || [1, 0, 0, 0, 0]; o.items = o.items || { hp1: 10, mp1: 5 }; o.qitems = o.qitems || {};
  o.auto = o.auto || { pot: true, hpAt: 0.45, mpAt: 0.25, skill: true }; o.kills = o.kills || 0;
  while (o.sk.length < OL_SKILLS[o.cls].length) o.sk.push(0);
  o.pas = o.pas || [0, 0, 0]; o.lvGift = o.lvGift || {}; o.dblMs = o.dblMs || 0;
  // điểm kỹ năng mỗi cấp tăng 1 → 2: bù cho nhân vật cũ
  if (o.skv !== 2) { o.skPts += Math.max(0, o.lv - 1); o.skv = 2; }
  return o;
}
export function newOlState(cls) {
  return { v: 3, online: true, freeRoam: true, scene: 'ol_matinh', spawn: 'start', hero: cls, auraOff: true, autoFight: false,
    flags: { prologue_done: true, system_on: true, ol_start: true }, done: {}, bag: {}, learned: {}, skills: {}, points: 0, realm: 0,
    ol: { ver: 2, cls, lv: 1, exp: 0, pts: 0, skPts: 0, gold: 50, attr: { str: 0, agi: 0, vit: 0, int: 0 }, sk: [1, 0, 0, 0, 0], items: { hp1: 10, mp1: 5 }, qitems: {} } };
}

// ---------- chỉ số ----------
const buffs = p => (p && p.olBuf) || {};
export function olStats(st, p) {
  const o = olState(st), C = OL_CLASSES[o.cls], L = o.lv, a = o.attr, b = C.base, B = buffs(p); let g = o.gb || {};
  const A = k => (a[k] || 0) + (b[k] || 0), X = { ...(globalThis.__olBonus ? globalThis.__olBonus(st) : {}) }, X2 = globalThis.__olLvBonus ? globalThis.__olLvBonus(st) : {}, cb = globalThis.__olClanBonus ? globalThis.__olClanBonus() : 0;
  g = { ...g }; for (const [k, v] of Object.entries(X)) g[k] = (g[k] || 0) + v; for (const [k, v] of Object.entries(X2)) g[k] = (g[k] || 0) + v; g.atk = (g.atk || 0) + cb; g.hp = (g.hp || 0) + cb;
  const mainV = A(C.main), off = C.main === 'str' ? A('agi') * 0.5 : C.main === 'agi' ? A('str') * 0.5 : A('agi') * 0.3;
  let atk = 10 + L * C.atkG * 2.2 + mainV * (C.main === 'int' ? 2.4 : 2.2) + off;
  let hp = 110 + L * C.hpG + A('vit') * 14 + A('str') * 3;
  let mp = 50 + L * C.mpG + A('int') * 8;
  let def = 2 + L * C.defG + A('vit') * 0.6;
  let crit = Math.min(60, C.crit + A('agi') * 0.15 + (B.crit || 0) + (g.crit || 0));
  let dodge = Math.min(30, 2 + A('agi') * 0.1 + (g.dodge || 0) * 100);
  atk *= (1 + (g.atk || 0)) * (1 + (B.atk || 0)); hp *= 1 + (g.hp || 0); mp += (g.qi || 0) * 2;
  def = def * (1 + (B.def || 0)) + (g.red || 0) * 100 * (1 + L * 0.05);
  return { atk: Math.round(atk), hp: Math.round(hp), mp: Math.round(mp), def: Math.round(def), crit: Math.round(crit * 10) / 10, dodge: Math.round(dodge * 10) / 10,
    spd: 250 * C.spd * (1 + Math.min(0.3, (g.spd || 0))) * (globalThis.__olMountSpd ? globalThis.__olMountSpd(st) : 1), aspd: 1 + Math.min(0.5, A('agi') * 0.004),
    // hồi phục mỗi 5 giây (lối Hiệp Sĩ Online) · hút máu / hút chân khí theo sát thương gây ra
    hpReg: (5 + L * 1.5 + A('vit') * 0.8 + A('str') * 0.2 + (g.hpReg || 0)) * (1 + (B.reg || 0)), mpReg: (5 + L * 0.8 + A('int') * 0.8 + (g.mpReg || 0)) * (1 + (B.reg || 0)),
    ls: Math.min(0.15, g.ls || 0), ms: Math.min(0.1, g.ms || 0) };
}
function applyStats(game, full) {
  const p = game.player; if (!p) return; const S = olStats(game.state, p), kh = p.maxHp ? p.hp / p.maxHp : 1, kq = p.maxQi ? p.qi / p.maxQi : 1;
  p.maxHp = S.hp; p.maxQi = S.mp; p.speed = Math.round(S.spd);
  p.hp = full ? S.hp : Math.max(1, Math.min(S.hp, S.hp * kh)); p.qi = full ? S.mp : Math.min(S.mp, S.mp * kq);
}
export function olRefresh(game, full) { ogRecalc(game.state); applyStats(game, full); }
globalThis.__olStats = (st, p) => olStats(st, p);
globalThis.__olRefresh = () => { const g = G(); if (olOn(g)) olRefresh(g); };

// Player: ở bản Online bỏ mọi hệ số sức mạnh của bản cốt truyện
{
  const P = Player.prototype;
  const draw0 = P.draw; P.draw = function (ctx, ...a) { if (this.state && this.state.online) drawSitAura(ctx, this); return draw0.call(this, ctx, ...a); };
  const soul0 = P.applySoul; P.applySoul = function (soul) { soul0.call(this, soul); if (this.state && this.state.online && !soul) { const S = olStats(this.state, this); this.maxHp = S.hp; this.maxQi = S.mp; this.speed = Math.round(S.spd); } };
  const mul0 = P.dmgMul; P.dmgMul = function () { return this.state && this.state.online ? 1 : mul0.call(this); };
  const upd0 = P.update; P.update = function (dt, game) { if (this.state && this.state.online && !this.locked) return olPlayerUpdate(this, dt, game); return upd0.call(this, dt, game); };
}

// ---------- SÁT THƯƠNG (combat.damage gọi trước mọi hệ số của bản cốt truyện) ----------
globalThis.__olDmg = (t, amount, src, o = {}) => {
  const game = G(); if (!olOn(game) || !t) return undefined;
  if (t.dead || t.invuln > 0) return false;
  let n, crit = false;
  if (src && src.isPlayer && !t.isPlayer) {
    const S = olStats(game.state, src), k = o.olK ?? amount / 14;
    let d = S.atk * k; crit = Math.random() * 100 < S.crit; if (crit) d *= 1.6;
    d = Math.max(d * 0.15, d - (t.olDef || 0) * 0.8) * rand(0.92, 1.08); n = Math.max(1, Math.round(d));
    if (o.olDrain) { const h = Math.min(src.maxHp - src.hp, n * o.olDrain); if (h >= 1) { src.hp += h; addText(src.x, src.y - 150, '+' + Math.round(h), '#9ff0b0', 16); } }
    vitalHit(src); if (o.olK == null) src.qi = Math.min(src.maxQi, src.qi + src.maxQi * OL_VITAL.basicMp);
    if (S.ls) src.hp = Math.min(src.maxHp, src.hp + n * S.ls); if (S.ms) src.qi = Math.min(src.maxQi, src.qi + n * S.ms);
  } else if (t.isPlayer && src && !src.isPlayer) {
    const S = olStats(game.state, t);
    if (Math.random() * 100 < S.dodge) { addText(t.x, t.y - 120, 'Né', '#9fd8ff', 18); return false; }
    const kE = src.olAtk ? Math.max(0.6, Math.min(2.2, amount / Math.max(1, (src.d && src.d.dmg) || amount))) : 1;
    let d = (src.olAtk || amount) * kE; d = Math.max(d * 0.18, d - S.def * 0.9) * rand(0.9, 1.1); n = Math.max(1, Math.round(d));
  } else return undefined;
  if (crit) addText(t.x, t.y - 165 * (t.scale || 1), 'Chí mạng!', '#ff6a4a', 18);
  t.hurt(n, src, o);
  if (!o.projectile) bus.emit('sfx', t.isPlayer ? 'hurt' : 'hit');
  return true;
};

// ---------- ĐIỀU KHIỂN NHÂN VẬT ----------
const ready = (p, id) => !(p.cd[id] > 0);
function aimAng(p, game) { const tg = nearestFoe(game, p, 900); if (tg) return Math.atan2(tg.y - p.y, tg.x - p.x); return p.aim(game); }
function nearestFoe(game, p, R = 900, skip) { let b = null, bd = R, now = performance.now(); for (const e of game.enemies) { if (e.dead || e.friendly || e.yielded || (skip && e._olSkip > now)) continue; const d = Math.hypot(e.x - p.x, (e.y - p.y) * 1.2); if (d < bd) { bd = d; b = e; } } return b; }
function olPlayerUpdate(p, dt, game) {
  if (p.heroPose) { p.heroPose.t += dt; if (p.heroPose.t >= p.heroPose.dur) p.heroPose = null; }
  for (const k in p.cd) p.cd[k] -= dt;
  p.comboGap -= dt; p.invuln -= dt; p.flash -= dt; p.stagger -= dt; p.atkT -= dt;
  { const B = p.olBuf; if (B) { B.t -= dt; if (B.t <= 0) p.olBuf = null; } }
  const st = game.state, S = olStats(st, p);
  vitalUpdate(game, p, dt, S);
  tickStatus(p, dt);
  if (p.dead) { p.deadT += dt; return; }
  if (isStunned(p)) { p.combo = null; p.anim = 'walk'; p.frame = 0; p.move(0, 0, 0, dt, game.scene); return; }
  let mx = 0, my = 0;
  if (input.down('a') || input.down('arrowleft')) mx -= 1; if (input.down('d') || input.down('arrowright')) mx += 1;
  if (input.down('w') || input.down('arrowup')) my -= 1; if (input.down('s') || input.down('arrowdown')) my += 1;
  { const A = globalThis.__autoMove; if (A && !mx && !my) { mx = A[0]; my = A[1]; } }
  const l = Math.hypot(mx, my); if (l) { mx /= l; my /= l; }
  if (p.combo) { if (input.hit(' ') && ready(p, 'dodge')) { p.combo = null; } else { p.updateCombo(dt * S.aspd, game); return; } }
  if (p.dashT > 0) { p.dashT -= dt; p.move(p.dashV[0], p.dashV[1], p.dashSp || 760, dt, game.scene); p.anim = 'run'; p.stepAnim(dt * 2); if (p.olDash) olDashHit(p, game); return; }
  p.olDash = null;
  // né lướt
  if (input.hit(' ') && ready(p, 'dodge')) { const v = l ? [mx, my] : [Math.cos(p.aim(game)), Math.sin(p.aim(game))]; p.dashV = v; p.dashT = 0.2; p.dashSp = 900; p.invuln = 0.28; p.cd.dodge = 1.6; addFx('mist', p.x, p.y - 40, { life: 0.4 }); bus.emit('sfx', 'dash'); return; }
  // bình thuốc
  if (input.hit('q')) usePot(game, 'hp'); if (input.hit('f')) usePot(game, 'mp'); if (input.hit('r')) usePot(game, 'tl');
  // kỹ năng 1–5
  for (let i = 0; i < 7; i++) if (input.hit(String(i + 1))) olCast(game, i);
  // đánh thường
  if ((input.hit('j') || input.mouse.clicked) && p.dashT <= 0) {
    const C = OL_CLASSES[st.ol.cls];
    if (C.ranged) { if (ready(p, 'basic')) basicShot(game, p, S); }
    else { p.startCombo(game); p.updateCombo(0, game); return; }
  }
  if (p.atkT > 0) { p.move(mx, my, p.speed * 0.3, dt, game.scene); p.stepAnim(dt); return; }
  if (l) { p.dir = dir8(mx, my); p.anim = 'run'; p.animSpeed = 14; p.stepT = (p.stepT || 0) - dt; if (p.stepT <= 0) { p.stepT = 0.3; bus.emit('sfx', 'step'); } p.move(mx, my, p.speed, dt, game.scene); }
  else { p.anim = 'walk'; p.animSpeed = 5; p.move(0, 0, 0, dt, game.scene); p.stepAnim(dt); }
}
function basicShot(game, p, S) {
  const st = game.state, cls = st.ol.cls, s0 = OL_SKILLS[cls][0], a = aimAng(p, game);
  p.cd.basic = 0.62 / S.aspd; p.atkT = 0.24; p.dir = dir8(Math.cos(a), Math.sin(a)); p.heroPose = { anim: 'cast', t: 0, dur: 0.28 };
  const pj = new Projectile(p.x + Math.cos(a) * 30, p.y - 45 + Math.sin(a) * 20, a, { dmg: 14, life: 0.85, owner: p, speed: 860 });
  pj.heroArt = PFX[s0.art] ? s0.art : 'nguyetnha'; pj.heroHit = s0.hit && PFX[s0.hit] ? s0.hit : pj.heroArt; pj.heroCol = OL_CLASSES[cls].col; pj.vscale = 0.62; pj.bloom = false;
  game.projectiles.push(pj); bus.emit('sfx', 'swing');
}

// ---------- KỸ NĂNG ----------
export function olSkillOf(st, i) { const o = olState(st), s = OL_SKILLS[o.cls][i], lv = o.sk[i] || 0; return { s, lv }; }
const skK = (s, lv) => s.k + s.up * (lv - 1);
export function olCast(game, i, quiet) {
  const st = game.state, o = olState(st), p = game.player, { s, lv } = olSkillOf(st, i); if (!s) return false;
  const id = 'sk' + i;
  if (!lv) { if (!quiet) addText(p.x, p.y - 130, o.lv < s.lv ? `Cấp ${s.lv} mới học được` : 'Chưa học kỹ năng này (K)', '#c9b8d8', 15); return false; }
  if (p.cd[id] > 0 || p.combo || p.dashT > 0) return false;
  if (p.qi < s.mp) { if (!quiet) addText(p.x, p.y - 130, 'Không đủ chân khí', '#9fc8ff', 16); return false; }
  p.qi -= s.mp; p.cd[id] = s.cd * (1 - 0.02 * (lv - 1));
  const C = OL_CLASSES[o.cls], col = C.col, a = aimAng(p, game), k = skK(s, lv), art = PFX[s.art] ? s.art : 'g_slash';
  p.dir = dir8(Math.cos(a), Math.sin(a)); p.atkT = 0.32; p.heroPose = { anim: s.t === 'strike' && s.k > 4 ? 'ult' : 'cast', t: 0, dur: 0.4 };
  addText(p.x, p.y - 150, s.name, rgb(col), 17); bus.emit('sfx', s.t === 'proj' ? 'hgkc' : 'soul');
  const hitArea = (cx, cy, r, kk, opt = {}) => { let n = 0; for (const e of game.enemies) { if (e.dead || e.friendly || e.yielded) continue; if (Math.hypot(e.x - cx, (e.y - cy) * 1.3) > r + 20) continue;
      n++; globalThis.__olDmg(e, 0, p, { olK: kk, olDrain: s.drain, stagger: 0.5, ...opt });
      if (s.st && (!s.stP || Math.random() < s.stP)) applyStatus(e, s.st, s.stDur || 2);
      if (s.knock || opt.knock) { const g = Math.atan2(e.y - cy, e.x - cx); e.kx = Math.cos(g) * 420; e.ky = Math.sin(g) * 300; } }
    if (globalThis.__olPvp) n += globalThis.__olPvp(cx, cy, r, kk) || 0;
    return n; };
  const R = s.r * (1 + 0.02 * (lv - 1));
  if (s.t === 'proj') {
    const n = s.n || 1;
    for (let j = 0; j < n; j++) { const aa = a + (j - (n - 1) / 2) * 0.22;
      const pj = new Projectile(p.x + Math.cos(aa) * 30, p.y - 45 + Math.sin(aa) * 20, aa, { dmg: k * 14, pierce: !!s.pierce, life: 1, owner: p, speed: 820 });
      pj.heroArt = art; pj.heroHit = s.hit && PFX[s.hit] ? s.hit : art; pj.heroCol = col; pj.heroSt = s.st && (!s.stP || Math.random() < s.stP) ? s.st : null; pj.vscale = 0.8 * (s.big || 1); pj.bloom = false;
      game.projectiles.push(pj); }
  } else if (s.t === 'cone') {
    const cx = p.x + Math.cos(a) * R * 0.55, cy = p.y + Math.sin(a) * R * 0.4;
    pfxDir(art, p.x + Math.cos(a) * 20, p.y - 50, a, { s: Math.min(3, fitS(art, R * 1.9)), speed: 1.4, world: true });
    if (s.hit && PFX[s.hit]) pfx(s.hit, cx, cy - 40, { s: Math.min(3, fitS(s.hit, R)), speed: 1.4, world: true });
    hitArea(cx, cy, R * 0.75, k); fx.shake = Math.max(fx.shake, 5);
  } else if (s.t === 'nova') {
    pfx(art, p.x, p.y - 20, { s: Math.min(3, fitS(art, R * 2.2)), speed: 1.2, world: true }); addFx('shock', p.x, p.y, { life: 0.5, R, col, world: true });
    setTimeout(() => { hitArea(p.x, p.y, R, k); fx.shake = Math.max(fx.shake, 8); }, 180);
    if (s.heal) heal(p, p.maxHp * s.heal);
    if (s.buffDef) p.olBuf = { def: s.buffDef, t: s.dur || 6 };
  } else if (s.t === 'strike') {
    const tg = nearestFoe(game, p, 650), cx = tg ? tg.x : p.x + Math.cos(a) * 170, cy = tg ? tg.y : p.y + Math.sin(a) * 115;
    pfx(art, cx, cy - 20, { s: Math.min(3, fitS(art, R * 2.2)), speed: 1.1, world: true });
    setTimeout(() => { hitArea(cx, cy, R, k); fx.shake = Math.max(fx.shake, s.shake || 8); }, 300);
  } else if (s.t === 'rain') {
    const tg = nearestFoe(game, p, 650), cx = tg ? tg.x : p.x + Math.cos(a) * 170, cy = tg ? tg.y : p.y + Math.sin(a) * 115, n = s.n || 3;
    for (let j = 0; j < n; j++) setTimeout(() => {
      const x = s.spread ? cx + rand(-s.spread, s.spread) * 0.5 : cx, y = s.spread ? cy + rand(-s.spread, s.spread) * 0.35 : cy;
      pfx(art, x, y - 20, { s: Math.min(3, fitS(art, R * 2.1)), speed: 1.3, world: true });
      if (s.pull) for (const e of game.enemies) if (!e.dead && Math.hypot(e.x - cx, e.y - cy) < R + 60) { const g = Math.atan2(cy - e.y, cx - e.x); e.kx = Math.cos(g) * 300; e.ky = Math.sin(g) * 220; }
      hitArea(x, y, R, k); fx.shake = Math.max(fx.shake, 6);
    }, 260 + j * (s.spread ? 110 : 330));
  } else if (s.t === 'dash') {
    const v = [Math.cos(a), Math.sin(a)]; p.dashV = v; p.dashT = R / 1100; p.dashSp = 1100; p.invuln = p.dashT + 0.1; p.olDash = { k, hit: new Set(), art };
    pfxDir(art, p.x, p.y - 44, a, { s: 1.2, speed: 1.3, world: true });
  } else if (s.t === 'buff' || s.t === 'heal') {
    pfx(art, p.x, p.y - 10, { s: Math.min(3, fitS(art, 200)), speed: 1.2, world: true });
    if (s.heal) heal(p, p.maxHp * (s.heal + (s.t === 'heal' ? 0.01 * (lv - 1) : 0)));
    p.olBuf = { t: s.dur || 6, def: s.def ? s.def + 0.03 * (lv - 1) : 0, atk: s.atk ? s.atk + 0.02 * (lv - 1) : 0, crit: s.crit || 0 };
    toast(`${s.name}: ${s.def ? 'phòng thủ +' + Math.round(p.olBuf.def * 100) + '% ' : ''}${s.atk ? 'công +' + Math.round(p.olBuf.atk * 100) + '% ' : ''}${s.crit ? 'chí mạng +' + s.crit + '%' : ''}`, false);
  }
  return true;
}
function olDashHit(p, game) { const D = p.olDash; for (const e of game.enemies) if (!e.dead && !D.hit.has(e) && Math.hypot(e.x - p.x, (e.y - p.y) * 1.3) < 80) { D.hit.add(e); globalThis.__olDmg(e, 0, p, { olK: D.k, stagger: 0.5 }); pfx(D.art, e.x, e.y - 50, { s: 0.8, speed: 1.4, world: true }); } }
function heal(p, v) { const h = Math.round(Math.min(p.maxHp - p.hp, v)); if (h > 0) { p.hp += h; addText(p.x, p.y - 130, '+' + h, '#9ff0b0', 20); } }

// ---------- CẤP ĐỘ ----------
globalThis.__olGainExp = (g, v, q) => olGainExp(g, v, q);
export function olGainExp(game, v, quiet) {
  const st = game.state, o = olState(st), p = game.player;
  if (o.lv >= OL_MAXLV) { o.exp = Math.min(o.exp + v, olExpNeed(o.lv)); return; }
  o.exp += Math.round(v); bus.emit('ol_exp', Math.round(v)); if (!quiet) addText(p.x + rand(-20, 20), p.y - 175, `+${fmt(v)} kinh nghiệm`, SYS, 14);
  while (o.lv < OL_MAXLV && o.exp >= olExpNeed(o.lv)) {
    o.exp -= olExpNeed(o.lv); const st0 = olStage(o.lv); o.lv++; o.pts += OL_RULE.ptsLv; o.skPts += OL_RULE.skLv;
    olRefresh(game, true); addText(p.x, p.y - 190, `Lên cấp ${o.lv}!`, '#ffe28a', 26); pfx('g_rong', p.x, p.y - 40, { s: 0.8, world: true }); bus.emit('sfx', 'upgrade');
    
    if (olStage(o.lv) > st0) pfx('g_rong', p.x, p.y - 40, { s: 1.4, world: true });
    bus.emit('ol_level', o.lv);
  }
  if (o.lv >= OL_MAXLV) o.exp = Math.min(o.exp, olExpNeed(o.lv));
}
export function addAttr(game, id, n) { const o = olState(game.state); n = Math.min(n, o.pts); if (n <= 0) return; o.attr[id] = (o.attr[id] || 0) + n; o.pts -= n; olRefresh(game); save(game.state); }
function learnSk(game, i) { const o = olState(game.state), s = OL_SKILLS[o.cls][i], n = (o.sk[i] || 0) + 1, need = olSkNeed(s, n), cost = olSkGold(s, n);
  if (n > OL_SKMAX) return; if (o.lv < need) { toast(`${n > 1 ? 'Nâng lên cấp ' + n : 'Học'} ${s.name} cần nhân vật cấp ${need}.`, false); return; }
  if (o.skPts <= 0) { toast('Hết điểm kỹ năng: lên cấp để có thêm.', false); return; } if (o.gold < cost) { toast(`Cần ${cost} bạc.`, false); return; }
  o.skPts--; o.gold -= cost; o.sk[i] = n; const p = game.player; if (p) { addText(p.x, p.y - 160, `${s.name} cấp ${n}`, '#ffe28a', 18); pfx('g_tim', p.x, p.y - 40, { s: 0.7, world: true }); }
  bus.emit('sfx', 'upgrade'); save(game.state); }

// ---------- BÃI QUÁI ----------
function inPoly(poly, x, y) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [x1, y1] = poly[i], [x2, y2] = poly[j]; if ((y1 > y) !== (y2 > y) && x < x1 + (y - y1) * (x2 - x1) / (y2 - y1)) c = !c; } return c; }
function freeSpot(def, p, far = 420) {
  const polys = (def.walk || []).filter(w => Array.isArray(w[0]));
  for (let k = 0; k < 60; k++) {
    const x = 80 + Math.random() * (def.w - 160), y = 120 + Math.random() * (def.h - 200);
    if (polys.length && !polys.some(w => inPoly(w, x, y))) continue;
    if ((def.blocks || []).some(([a, b, c, d]) => x > a - 40 && x < c + 40 && y > b - 40 && y < d + 40)) continue;
    if ((def.portals || []).some(g => Math.hypot(g.x - x, g.y - y) < 320)) continue;
    if (Object.values(def.spawn || {}).some(([sx, sy]) => Math.hypot(sx - x, sy - y) < 300)) continue;
    if (p && Math.hypot(p.x - x, p.y - y) < far) continue;
    return [x, y];
  }
  return null;
}
export function spawnMob(game, type, name, L, x, y, kind) {
  const d = ENEMIES[type]; if (!d) return null;
  const e = new Enemy(type, x, y, 'ol'), S = olMobStat(L, kind);
  e.olLv = L; e.olKind = kind; e.st = 'idle'; e.olAtk = S.atk; e.olDef = S.def; e.olExp = S.exp; e.olGold = S.gold; e.olType = type;
  e.maxHp = e.hp = S.hp; e.realmL = 0; e.gearK = 1; e.dmgK = 1; e.arK = 0;
  if (kind === 'elite') e.scale = (e.scale || 0.85) * 1.15;
  e.d = Object.create(d); e.olAggro = e.d.sight = game._dg ? 2600 : OL_AGGRO[kind] || OL_AGGRO.mob; e.olHome = game._dg ? null : [x, y]; e.home = [x, y];   // phó bản: quái lao vào ngay
  e.olName = `${kind === 'boss' ? '【Boss】' : kind === 'elite' ? '【Tinh anh】' : ''}${name} · Cấp ${L}`;
  game.enemies.push(e); return e;
}
function pickMob(m, lv) {
  const W = m.mobs.map(([, , a, b]) => { const mid = (a + b) / 2, d = Math.abs(lv - mid); return d < 3 ? 6 : d < 6 ? 3 : 1; });
  let r = Math.random() * W.reduce((a, b) => a + b, 0); for (let i = 0; i < W.length; i++) { r -= W[i]; if (r < 0) return m.mobs[i]; } return m.mobs[0];
}
// Bãi quái (lối Hiệp Sĩ Online): điểm quái cố định rải đều khắp vùng đi được, mỗi điểm một con, chết thì hồi lại ĐÚNG chỗ đó.
// Quái cấp thấp gần lối vào, càng vào sâu cấp càng cao; tinh anh ở các điểm xa; boss ở điểm xa nhất.
const OL_GAP = 330, OL_MAXPTS = 28, OL_RESPAWN = [9, 14];
function mapAnchors(game, m) {
  const sc = game.scene, def = sc.def, R = game._ol; if (R.anc && R.anc.sid === sc.id) return R.anc;
  const entry = def.spawn.start || Object.values(def.spawn)[0] || [def.w / 2, def.h / 2];
  const avoid = [...(def.portals || []).map(g => [g.x, g.y]), ...Object.values(def.spawn || {})];
  let pts = spreadPoints(sc, OL_GAP, avoid, 300, entry);
  if (pts.length > OL_MAXPTS) { const k = pts.length / OL_MAXPTS; pts = pts.filter((_, i) => Math.floor(i / k) !== Math.floor((i - 1) / k) || i === 0).slice(0, OL_MAXPTS); }
  pts.sort((a, b) => Math.hypot(a[0] - entry[0], a[1] - entry[1]) - Math.hypot(b[0] - entry[0], b[1] - entry[1]));
  const n = pts.length, mobs = [...m.mobs].sort((a, b) => a[2] - b[2]);
  const list = pts.map((q, i) => ({ x: q[0], y: q[1], e: null, t: 0.2 + i * 0.12, mob: mobs[Math.min(mobs.length - 1, Math.floor(i / n * mobs.length))], elite: i >= n - 3 && i < n - 1 }));
  return (R.anc = { sid: sc.id, list, boss: pts[n - 1] || entry });
}
function tickMaps(game, dt) {
  const sid = game.scene && game.scene.id, m = OL_MAPS[sid], R = game._ol; if (!m) return;
  if (R.sid !== sid) { R.sid = sid; R.anc = null; R.bossAt = R.bossAt || {}; R.bossT = R.bossAt[sid] ? Math.max(0, (R.bossAt[sid] - Date.now()) / 1000) : 25; }
  const A = mapAnchors(game, m), p = game.player;
  for (const a of A.list) {
    if (a.e && !a.e.dead && game.enemies.includes(a.e)) continue;
    if (a.e) { a.e = null; a.t = OL_RESPAWN[0] + Math.random() * (OL_RESPAWN[1] - OL_RESPAWN[0]); }
    a.t -= dt; if (a.t > 0) continue;
    if (p && Math.hypot(p.x - a.x, p.y - a.y) < 160) { a.t = 1; continue; }   // không mọc ngay dưới chân người chơi
    const el = a.elite && Math.random() < 0.35, [t, nm, lo, hi] = a.mob;
    a.e = el ? spawnMob(game, m.elite[0], m.elite[1], m.elite[2], a.x, a.y, 'elite') : spawnMob(game, t, nm, lo + Math.floor(Math.random() * (hi - lo + 1)), a.x, a.y, 'mob');
    if (a.e) addFx('ring', a.x, a.y - 20, { color: '#d9c7a0', life: 0.45 });
  }
  R.bossT -= dt;
  if (R.bossT <= 0 && !game.enemies.some(e => !e.dead && e.group === 'ol' && e.olKind === 'boss')) {
    R.bossT = 1e9; const [bx, by] = A.boss, b = spawnMob(game, m.boss[0], m.boss[1], m.boss[2], bx + 40, by + 20, 'boss');
    if (b) { toast(`${m.boss[1]} (cấp ${m.boss[2]}) xuất hiện ở ${m.name}!`, false); pfx('g_rong', b.x, b.y - 40, { s: 1.2, world: true }); } else R.bossT = 5;
  }
}
// Quái chủ động vừa phải: chỉ đánh khi người chơi lại gần (tầm phát hiện nhỏ) hoặc khi bị đánh trước;
// bị kéo xa nhà quá thì bỏ đuổi, chạy về và hồi đầy máu.
export const OL_AGGRO = { mob: 150, elite: 200, boss: 260, provoke: 720, provokeT: 9, leash: 760 };
function olMobAI(E) {
  const P = E.prototype, up0 = P.update, hurt0 = P.hurt;
  P.hurt = function (n, src, o) {
    if (this.group === 'ol' && !this.dead && src && (src.isPlayer || src === G()?.player)) { this._olProv = OL_AGGRO.provokeT; if (!this._olRet) { this.d.sight = OL_AGGRO.provoke; this.st = this.st === 'idle' ? 'chase' : this.st; } }
    return hurt0.call(this, n, src, o);
  };
  P.update = function (dt, game, ...a) {
    if (this.group === 'ol' && !this.dead && this.olHome) {
      const [hx, hy] = this.olHome, dh = Math.hypot(this.x - hx, this.y - hy);
      if (this._olProv > 0) { this._olProv -= dt; if (this._olProv <= 0) this.d.sight = this.olAggro; }
      if (!this._olRet && dh > OL_AGGRO.leash) { this._olRet = true; this._olProv = 0; this.d.sight = 0; this.st = 'idle'; this.wanderTo = [hx, hy]; this.idleT = 9; }
      if (this._olRet) { this.hp = Math.min(this.maxHp, this.hp + this.maxHp * 0.25 * dt); this.wanderTo = [hx, hy]; this.idleT = Math.max(this.idleT || 0, 1); this.st = 'idle';
        if (dh < 50) { this._olRet = false; this.d.sight = this.olAggro; this.hp = this.maxHp; this.wanderTo = null; } }
      else if (this.st === 'idle' && dh > 120 && !this.wanderTo) this.wanderTo = [hx + (Math.random() - 0.5) * 80, hy + (Math.random() - 0.5) * 40];
    }
    return up0.call(this, dt, game, ...a);
  };
}
olMobAI(Enemy);
bus.on('enemy_dead', ({ e }) => {
  const game = G(); if (!olOn(game) || !e || e.olLv == null || e._olPaid) return; e._olPaid = true;
  const st = game.state, o = olState(st), diff = e.olLv - o.lv;
  const dk = diff <= -8 ? 0.15 : diff <= -5 ? 0.5 : diff < 0 ? 1 + diff * 0.06 : Math.min(1.3, 1 + diff * 0.05);
  olGainExp(game, Math.max(1, Math.round(e.olExp * dk * (o.dblMs > 0 ? 2 : 1))));
  const gd = Math.round(e.olGold * rand(0.7, 1.3)); o.gold += gd; addText(e.x, e.y - 150, `+${gd} bạc`, '#ffd76a', 14); o.kills++;
  // thỉnh thoảng rơi thuốc
  const pr = e.olKind === 'boss' ? 1 : e.olKind === 'elite' ? 0.5 : 0.06;
  if (Math.random() < pr) { const id = o.lv >= 15 ? (Math.random() < 0.5 ? 'hp2' : 'mp2') : (Math.random() < 0.6 ? 'hp1' : 'mp1'), n = e.olKind === 'boss' ? 5 : 1; o.items[id] = (o.items[id] || 0) + n; note(`Nhặt được ${OL_ITEMS[id].name} ×${n}`, OL_ITEMS[id].col); }
  if (e.olKind === 'boss') { const R = game._ol || {}; R.bossAt = R.bossAt || {}; R.bossAt[game.scene.id] = Date.now() + OL_BOSS_RESPAWN * 1000; R.bossT = OL_BOSS_RESPAWN; note(`Đã hạ ${e.olName} · boss xuất hiện lại sau ${OL_BOSS_RESPAWN / 60} phút`, [255, 210, 120]); }
  if (o.kills % 15 === 0) save(st);
});

// ---------- TỰ ĐÁNH (treo máy khi đang online) ----------
function mapCenter(def) { const polys = (def.walk || []).filter(w => Array.isArray(w[0])); if (!polys.length) return [def.w / 2, def.h / 2];
  const P = polys.reduce((a, b) => a.length > b.length ? a : b); let x = 0, y = 0; for (const q of P) { x += q[0]; y += q[1]; } x /= P.length; y /= P.length;
  return inPoly(P, x, y) ? [x, y] : [def.w / 2, def.h / 2]; }
export function olAuto(game, dt) {
  const st = game.state, p = game.player; if (!olOn(game) || !p || p.dead || game.mode !== 'play' || ui.dialog || ui.panel || game.cutscene) return;
  const o = olState(st), A = game._olA = game._olA || { t: 0 };
  // tự uống thuốc
  autoPot(game);
  // đang tự tìm đường làm nhiệm vụ
  if (game._olRoute) { const r = omRoute(game, dt); if (r === 'fight') {} else return; }
  if (!st.autoFight) return;
  const foe = nearestFoe(game, p, OL_MAPS[game.scene.id] || game._dg ? 2600 : 700, true); if (!foe) return;
  const manual = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].some(k => input.down(k)); if (manual) return;
  const C = OL_CLASSES[o.cls], fd = Math.hypot(foe.x - p.x, (foe.y - p.y) * 1.2), reach = C.ranged ? 520 : 100, a = Math.atan2(foe.y - p.y, foe.x - p.x);
  if (game.scene && game.scene.toScreen) { const [sx, sy] = game.scene.toScreen(p.x, p.y - 40); input.mouse.x = sx + Math.cos(a) * 140; input.mouse.y = sy + Math.sin(a) * 140; input.mouse.moved = performance.now(); }
  // tới gần quái theo đường tìm được (vòng qua cầu, mô hình); không có đường thì bỏ con này, đánh con khác
  if (fd > reach) { const v = navSteer(game, 'foe', foe.x, foe.y, dt, reach * 0.8);
    if (v === 'fail') { foe._olSkip = performance.now() + 8000; navClear(game, 'foe'); globalThis.__autoMove = null; return; }
    globalThis.__autoMove = Array.isArray(v) ? v : null; return; }
  navClear(game, 'foe'); globalThis.__autoMove = null;

  if (fd < reach + 30) {
    input.pressed.add('j');
    if (o.auto.skill) { A.t -= dt; if (A.t <= 0) { for (let i = OL_SKILLS[o.cls].length - 1; i >= 0; i--) { const { s, lv } = olSkillOf(st, i); if (!lv || p.cd['sk' + i] > 0 || p.qi < s.mp + 6) continue; if ((s.t === 'heal' || s.t === 'buff') && p.hp > p.maxHp * 0.7 && s.t === 'heal') continue; if (olCast(game, i, true)) { A.t = 0.6; break; } } } }
  }
}

// ---------- VÒNG CẬP NHẬT ----------
export function updateOnline(game, dt) {
  if (!olOn(game) || game.mode !== 'play') return;
  const st = game.state, o = olState(st), p = game.player; if (!p) return;
  const R = game._ol = game._ol && game._ol.st === st ? game._ol : { st, sid: null, spawnT: 0, bossT: 25, saveT: 20 };
  if (!R.init) { R.init = true; st.flags = st.flags || {}; st.flags.system_on = true; st.auraOff = true; ogState(st); oqState(st); omState(st); olRefresh(game, true); save(st); }
  tickMaps(game, dt); omTick(game, dt); dgTick(game, dt); giftTick(game, dt);
  // bảng nhiệm vụ ngày trong thành
  { const bd = (game.scene.props || []).find(q => /ol_bangnv/.test(q.img0 || q.img || ''));
    R.nearBoard = !!(bd && Math.hypot(bd.x - p.x, bd.y + 40 - p.y) < 170);
    if (R.nearBoard && input.hit('e') && !ui.dialog) { ui.panel = 'olquest'; return; } }
  // hồi phục chậm khi không giao chiến
  // tử vong: về thành Vân Sơn, mất 5% kinh nghiệm cấp hiện tại
  if (p.dead && p.deadT > 2.5 && !R.reviving && !(game._dg && game._dg.state !== 'end')) {
    R.reviving = true; const pvpD = !!game._olPvpDeath; game._olPvpDeath = null; const loss = pvpD ? 0 : Math.round(o.exp * OL_RULE.deathExp); o.exp -= loss;
    toast(pvpD ? 'Bại trận khi tỷ thí · không mất kinh nghiệm · hồi sinh ở Thành Vân Sơn' : `Trọng thương ngã xuống · mất ${fmt(loss)} kinh nghiệm · hồi sinh ở Thành Vân Sơn`, false);
    setTimeout(() => { R.reviving = false; const g = G(); if (!g || !g.player) return; globalThis.__tldLoadScene('ol_vanson', 'start'); setTimeout(() => { const q = G().player; if (q) { q.dead = false; q.deadT = 0; vitalRevive(q); q.anim = 'walk'; q.frame = 0; q.invuln = 3; } }, 300); }, 600);
  }
  R.saveT -= dt; if (R.saveT <= 0) { R.saveT = 20; save(st); }
}
// cổng sang bản đồ chưa mở
globalThis.__olPortal = g => { const game = G(); if (!olOn(game)) return true; if (OL_LOCKED[g.to]) { const p = game.player; addText(p.x, p.y - 140, `${OL_LOCKED[g.to]} · cần cấp 31 (sắp mở)`, '#ffb08a', 18); if (p) { const a = Math.atan2(p.y - g.y, p.x - g.x); p.x = g.x + Math.cos(a) * (g.r + 60); p.y = g.y + Math.sin(a) * (g.r + 60); } return false; } return true; };
// nói chuyện với NPC: nhiệm vụ chính trước, rồi cửa hàng / lời thoại thường
globalThis.__olTalk = n => { const game = G(); if (!olOn(game)) return false; if (omTalk(game, n)) return true;
  const id = n.def && n.def.id; if (id === 'ol_thuongnhan' || id === 'ol_duocsu' || id === 'tieunhi') { ui.panel = 'olshop'; ui.olShop = id; return true; }
  if (n.def && n.def.talk && DIALOGUE[n.def.talk]) { startDialog(DIALOGUE[n.def.talk]); return true; } return false; };

// ---------- PHÍM TẮT (bản Online thay toàn bộ phím của bản cốt truyện) ----------
// C nhân vật · I trang bị · K kỹ năng · N nhiệm vụ · M bản đồ · Esc đóng
export function olKeys(game) {
  if (input.hit('escape')) { if (ui.panel || ui.map) { ui.panel = null; ui.map = false; return true; } }
  const tg = id => { ui.panel = ui.panel === id ? null : id; ui.map = false; };
  if (input.hit('c')) { ui.bagTab = 'attr'; tg('olbag'); } if (input.hit('i')) { ui.bagTab = 'bag'; tg('olbag'); } if (input.hit('k')) tg('olskill'); if (input.hit('n')) tg('olmain');
  if (input.hit('g')) tg('olgem'); if (input.hit('p')) tg('oldg'); if (input.hit('o')) tg('olgift');
  if (input.hit('l')) tg('ollevel'); if (input.hit('t')) tg('olparty'); if (input.hit('b')) tg('olclan'); if (input.hit('u')) tg('olpet'); if (input.hit('y')) tg('oltitle');
  if (input.hit('enter') && !ui.dialog && !ui.panel && globalThis.__olOpenChat) { globalThis.__olOpenChat(); return true; }
  if (input.hit('m')) { ui.map = !ui.map; ui.panel = null; }
  if (input.hit('h')) { game.state.autoFight = !game.state.autoFight; if (!game.state.autoFight) globalThis.__autoMove = null; toast(game.state.autoFight ? 'Bật tự đánh' : 'Tắt tự đánh', false); }
  return !!(ui.panel || ui.map);
}

// ---------- GIAO DIỆN ----------
function bar(ctx, x, y, w, h, k, c1, c2, label) {
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, c1); g.addColorStop(1, c2);
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x + 1, y + 1, Math.max(0, (w - 2) * Math.max(0, Math.min(1, k))), h - 2, (h - 2) / 2); ctx.fill();
  ctx.strokeStyle = 'rgba(217,181,106,0.75)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.stroke();
  if (label) text(ctx, label, x + w / 2, y + h - 3, h - 3, '#fff', { align: 'center', bold: true });
}
const skBtn = [];
// ---------- NÚT CHỨC NĂNG (thu gọn, bấm để mở lưới chức năng) ----------
const MENU = [
  ['Hành trang', 'I', '🎒', g => { ui.bagTab = 'bag'; ui.panel = 'olbag'; }], ['Nhân vật', 'C', '👤', g => { ui.bagTab = 'attr'; ui.panel = 'olbag'; }, o => o.pts > 0],
  ['Thăng cấp', 'L', '⬆', g => { ui.panel = 'ollevel'; }, o => !!globalThis.__olGiftReady && globalThis.__olGiftReady(o)], ['Kỹ năng', 'K', '✦', g => { ui.panel = 'olskill'; }, o => o.skPts > 0], ['Nhiệm vụ', 'N', '📜', g => { ui.panel = 'olmain'; }], ['Khảm ngọc', 'G', '💎', g => { ui.panel = 'olgem'; }],
  ['Phó bản', 'P', '⛩', g => { ui.panel = 'oldg'; }], ['Quà', 'O', '🎁', g => { ui.panel = 'olgift'; }, (o, g) => !!g._giftReady], ['Hồi phục', '', '⚕', g => { ui.panel = 'olvital'; }],
  ['Tổ đội', 'T', '👥', g => { ui.panel = 'olparty'; }], ['Bang hội', 'B', '🏯', g => { ui.panel = 'olclan'; }], ['Linh thú', 'U', '🐾', g => { ui.panel = 'olpet'; }], ['Danh hiệu', 'Y', '🏅', g => { ui.panel = 'oltitle'; }],
  ['Trò chuyện', '↵', '💬', g => { if (globalThis.__olOpenChat) globalThis.__olOpenChat(); }],
  [o => o.pk ? 'PK: bật' : 'PK: tắt', '', '⚔', g => { const o = g.state.ol; if (o.lv < 10) return toast('Cấp 10 mới được bật PK.', false); o.pk = !o.pk; toast(o.pk ? 'Bật PK: đánh được người chơi khác ngoài thành (trừ tổ đội, bang hội)' : 'Tắt PK', false); }, o => !!o.pk],
  [o => o.mountOn ? 'Xuống ngựa' : 'Cưỡi ngựa', '`', '🐎', g => { if (globalThis.__olToggleMount) globalThis.__olToggleMount(g); }, o => !!o.mountOn],
];
function drawOlMenu(ctx, game, o) {
  const net = !!globalThis.__olNetOn && globalThis.__olNetOn(), open = !!ui.olMenu, hotAny = MENU.some(m => m[4] && m[4](o, game));
  if (input.hit('z') && !ui.panel && !ui.dialog) ui.olMenu = !open;
  const bx = 14, by = H - 70, R = 28;
  // lưới chức năng
  if (open) { const cols = 5, tw = 100, th = 64, gw = cols * (tw + 6) + 10, gh = Math.ceil(MENU.length / cols) * (th + 6) + 10, gx = bx - 4, gy = by - 14 - gh;
    ctx.fillStyle = 'rgba(20,13,8,0.94)'; ctx.beginPath(); ctx.roundRect(gx, gy, gw, gh, 12); ctx.fill(); ctx.strokeStyle = GOLD; ctx.lineWidth = 1.5; ctx.stroke();
    MENU.forEach(([nm, key, ic, fn, hot], i) => { const x = gx + 8 + (i % cols) * (tw + 6), y = gy + 8 + Math.floor(i / cols) * (th + 6), h = hot && hot(o, game), label = typeof nm === 'function' ? nm(o) : nm;
      const hv = input.mouse.x > x && input.mouse.x < x + tw && input.mouse.y > y && input.mouse.y < y + th;
      ctx.fillStyle = hv ? 'rgba(255,220,140,0.18)' : 'rgba(255,255,255,0.06)'; ctx.beginPath(); ctx.roundRect(x, y, tw, th, 9); ctx.fill(); if (h) { ctx.strokeStyle = '#ffcf6a'; ctx.stroke(); }
      text(ctx, ic, x + tw / 2, y + 30, 22, INK, { align: 'center' }); text(ctx, label, x + tw / 2, y + 52, 12, h ? '#ffcf6a' : INK, { align: 'center', bold: true, max: tw - 8 });
      if (key) text(ctx, key, x + tw - 7, y + 15, 10, '#ffe28a', { align: 'right', bold: true }); if (h) { ctx.fillStyle = '#ff5a4a'; ctx.beginPath(); ctx.arc(x + 9, y + 9, 4, 0, 7); ctx.fill(); }
      ui.buttons.push({ x, y, w: tw, h: th, onClick: () => { ui.olMenu = false; fn(game); } }); });
  }
  // nút tròn
  const cx = bx + R, cy = by + R / 2 + 8, g = ctx.createRadialGradient(cx - 8, cy - 8, 4, cx, cy, R);
  g.addColorStop(0, open ? '#ffe3a0' : '#e2b867'); g.addColorStop(1, open ? '#9a6a26' : '#6b4416'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill(); ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, open ? '✕' : '☰', cx, cy + 8, 24, '#2a170a', { align: 'center', bold: true });
  if (hotAny && !open) { ctx.fillStyle = '#ff5a4a'; ctx.beginPath(); ctx.arc(cx + R * 0.7, cy - R * 0.7, 6, 0, 7); ctx.fill(); }
  ui.buttons.push({ x: cx - R, y: cy - R, w: R * 2, h: R * 2, onClick: () => { ui.olMenu = !ui.olMenu; } });
  text(ctx, 'Chức năng (Z)', cx + R + 8, cy - 2, 12, GOLD, { bold: true }); text(ctx, net ? '● Đang online' : '○ Chơi một mình', cx + R + 8, cy + 15, 11, net ? '#9fe68a' : DIM, { bold: true });
}
export function drawOnlineHud(ctx, game) {
  if (!olOn(game) || game.mode !== 'play' || game.cutscene) return;
  const st = game.state, o = olState(st), p = game.player, C = OL_CLASSES[o.cls], S = olStats(st, p);
  // khung nhân vật (trái trên)
  ctx.fillStyle = 'rgba(12,8,6,0.72)'; ctx.beginPath(); ctx.roundRect(10, 10, 330, 96, 12); ctx.fill(); ctx.strokeStyle = rgb(C.col, 0.8); ctx.lineWidth = 1.5; ctx.stroke();
  portrait(ctx, o.cls, 58, 58, 84, 'diamond_ink');
  text(ctx, `${C.who} · ${C.name}`, 106, 32, 15, rgb(C.col), { bold: true, max: 170 }); text(ctx, `Cấp ${o.lv}`, 330, 32, 15, '#ffe28a', { bold: true, align: 'right' });
  text(ctx, olTitle(o.lv), 106, 50, 12, DIM, { max: 220 });
  bar(ctx, 106, 58, 224, 17, p.hp / p.maxHp, '#ff7a6a', '#a82a22', `${Math.round(p.hp)} / ${p.maxHp}`);
  bar(ctx, 106, 80, 224, 15, p.qi / p.maxQi, '#7ab6ff', '#244c9a', `${Math.round(p.qi)} / ${p.maxQi}`);
  // thanh kinh nghiệm dưới đáy
  { const need = olExpNeed(o.lv), k = o.lv >= OL_MAXLV ? 1 : o.exp / need; ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(0, H - 10, W, 10); ctx.fillStyle = '#e8c15a'; ctx.fillRect(0, H - 9, W * k, 8);
    text(ctx, o.lv >= OL_MAXLV ? 'Đã đạt cấp tối đa của bản thử nghiệm (30)' : `Kinh nghiệm ${fmt(o.exp)} / ${fmt(need)} (${(k * 100).toFixed(1)}%)`, W / 2, H - 13, 11, '#ffe9b0', { align: 'center' }); }
  // bản đồ nhỏ + tên vùng (phải trên)
  { const sc = game.scene, mm = sc.mini, mw = 210, mh = 140, x = W - mw - 12, y = 12;
    ctx.fillStyle = 'rgba(12,8,6,0.75)'; ctx.beginPath(); ctx.roundRect(x - 4, y - 4, mw + 8, mh + 34, 10); ctx.fill();
    if (mm) { ctx.drawImage(mm, x, y, mw, mh); const px = x + p.x / sc.def.w * mw, py = y + p.y / sc.def.h * mh;
      for (const e of game.enemies) if (!e.dead) { ctx.fillStyle = e.olKind === 'boss' ? '#ff4040' : '#ff9a6a'; ctx.fillRect(x + e.x / sc.def.w * mw - 1.5, y + e.y / sc.def.h * mh - 1.5, 3, 3); }
      for (const n of game.npcs || []) { const mk = omMarker(game, n); if (mk) { ctx.fillStyle = '#ffe14a'; ctx.fillRect(x + n.x / sc.def.w * mw - 2.5, y + n.y / sc.def.h * mh - 2.5, 5, 5); } }
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px, py, 4, 0, 7); ctx.fill(); }
    ctx.strokeStyle = GOLD; ctx.lineWidth = 1.2; ctx.strokeRect(x, y, mw, mh);
    const m = OL_MAPS[sc.id]; text(ctx, sc.def.name, x + mw / 2, y + mh + 14, 13, GOLD, { align: 'center', bold: true, max: mw });
    text(ctx, m ? `Quái cấp ${m.lv[0]}–${m.lv[1]}` : OL_SAFE[sc.id] ? 'Vùng an toàn' : '', x + mw / 2, y + mh + 27, 11, m ? '#ffcf9a' : '#9fe68a', { align: 'center' }); }
  // nút treo máy + bạc
  { const x = W - 222, y = 190;
    button(ctx, (st.autoFight ? '◉ ' : '○ ') + 'Tự đánh (H)', x, y, 106, 28, () => { st.autoFight = !st.autoFight; if (!st.autoFight) globalThis.__autoMove = null; }, { size: 12, primary: !!st.autoFight });
    button(ctx, (o.auto.skill ? '◉ ' : '○ ') + 'Tự dùng chiêu', x + 110, y, 106, 28, () => { o.auto.skill = !o.auto.skill; }, { size: 11, primary: !!o.auto.skill });
    text(ctx, `Bạc ${fmt(o.gold)}`, x + 216, y + 46, 13, '#ffd76a', { align: 'right', bold: true });
    button(ctx, `⚕ Thuốc tự động ${o.auto.pot ? Math.round(o.auto.hpAt * 100) + '%·' + Math.round(o.auto.mpAt * 100) + '%' : 'tắt'}`, x, y + 56, 216, 26, () => { ui.panel = 'olvital'; }, { size: 11, primary: !!o.auto.pot }); }
  drawVitalHud(ctx, game, 348, 14);
  // nhiệm vụ chính (trái)
  drawOmTracker(ctx, game, 12, 118);
  // menu chức năng (trái dưới)
  drawDgHud(ctx, game);
  drawOlMenu(ctx, game, o);
  // thanh kỹ năng (phải dưới): đánh thường + 5 chiêu + 2 bình thuốc
  skBtn.length = 0;
  { const R0 = 34, cx0 = W - 70, cy0 = H - 92;
    roundBtn(ctx, cx0, cy0, 42, 'J', 'Đánh', C.col, 0, () => { input.pressed.add('j'); });
    const pos = [[-96, 10], [-90, -74], [-24, -128], [-178, -36], [-178, 34], [-166, -112], [-256, -4]];
    OL_SKILLS[o.cls].forEach((s, i) => { const lv = o.sk[i] || 0, [dx, dy] = pos[i], cd = Math.max(0, p.cd['sk' + i] || 0), cdm = s.cd;
      roundBtn(ctx, cx0 + dx, cy0 + dy, R0 * 0.82, String(i + 1), lv ? s.name.split(' ').slice(0, 2).join(' ') : o.lv < s.lv ? `Cấp ${s.lv}` : 'Chưa học', C.col, lv ? cd / cdm : 1, () => olCast(game, i), !lv || p.qi < s.mp); });
    const it = o.items;
    potSlot(ctx, game, W - 470, H - 40, 'hp', 'Q'); potSlot(ctx, game, W - 420, H - 40, 'mp', 'F'); potSlot(ctx, game, W - 445, H - 92, 'tl', 'R'); }
  if (game._ol && game._ol.nearBoard) text(ctx, 'E · Xem Bảng nhiệm vụ ngày', W / 2, H - 150, 18, '#ffe28a', { align: 'center', bold: true });
  if (p.olBuf) text(ctx, `Hộ thể ${Math.ceil(p.olBuf.t)}s`, 340 + 10, 100, 12, '#ffe08a');
}
function roundBtn(ctx, x, y, r, key, label, col, cdK, fn, dim) {
  ctx.save(); ctx.globalAlpha = dim ? 0.55 : 1;
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 2, x, y, r); g.addColorStop(0, rgb(col, 0.9)); g.addColorStop(1, 'rgba(30,18,12,0.92)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
  if (cdK > 0) { ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * cdK); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  text(ctx, key, x, y + 4, r > 36 ? 20 : 15, '#fff', { align: 'center', bold: true });
  text(ctx, label, x, y + r + 12, 10, INK, { align: 'center', max: r * 2.6 });
  ui.buttons.push({ x: x - r, y: y - r, w: r * 2, h: r * 2, onClick: fn });
}
function potBtn(ctx, x, y, key, n, ic, fn) {
  const im = assets.img.ui_dan; ctx.fillStyle = 'rgba(12,8,6,0.75)'; ctx.beginPath(); ctx.roundRect(x - 22, y - 22, 44, 44, 8); ctx.fill(); ctx.strokeStyle = GOLD; ctx.stroke();
  if (im) ctx.drawImage(im, ic * 128, 0, 128, 128, x - 20, y - 20, 40, 40);
  text(ctx, String(n), x + 20, y + 19, 12, '#fff', { align: 'right', bold: true }); text(ctx, key, x - 19, y - 8, 11, '#ffe28a', { bold: true });
  ui.buttons.push({ x: x - 22, y: y - 22, w: 44, h: 44, onClick: fn });
}
// nhãn quái và dấu nhiệm vụ trên đầu NPC
export function olLabel(e) { return e.olName || (e.d && e.d.name) || ''; }

// ---------- BẢNG NHÂN VẬT (C) ----------
function frame(ctx, title, w = 900, h = 560) {
  const x = W / 2 - w / 2, y = H / 2 - h / 2 - 10;
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(24,16,10,0.97)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, title, x + w / 2, y + 36, 24, GOLD, { align: 'center', bold: true });
  button(ctx, '✕', x + w - 46, y + 12, 34, 30, () => { ui.panel = null; }, { size: 14 });
  return [x, y, w, h];
}
export function drawOlChar(ctx, game) {
  const st = game.state, o = olState(st), C = OL_CLASSES[o.cls], p = game.player, S = olStats(st, p);
  const [x, y] = frame(ctx, 'Nhân Vật');
  portrait(ctx, o.cls, x + 100, y + 140, 130, 'diamond_ink');
  text(ctx, `${C.who}`, x + 190, y + 100, 22, rgb(C.col), { bold: true }); text(ctx, `Hệ ${C.name} · ${C.role}`, x + 190, y + 124, 14, INK);
  text(ctx, `Cấp ${o.lv} · ${olTitle(o.lv)}`, x + 190, y + 148, 15, '#ffe28a', { bold: true });
  text(ctx, `Kinh nghiệm ${fmt(o.exp)} / ${fmt(olExpNeed(o.lv))} · Bạc ${fmt(o.gold)} · đã hạ ${o.kills} quái`, x + 190, y + 170, 12, DIM, { max: 260 });
  const rows = [['Công lực', S.atk], ['Phòng thủ', S.def], ['Khí huyết', S.hp], ['Chân khí', S.mp], ['Chí mạng', S.crit + '%'], ['Né tránh', S.dodge + '%'], ['Tốc đánh', '×' + S.aspd.toFixed(2)], ['Tốc chạy', Math.round(S.spd)], ['Hồi khí huyết · chân khí', `${Math.round(S.hpReg)} · ${Math.round(S.mpReg)} /5 giây`], ['Hút máu · hút chân khí', `${(S.ls * 100).toFixed(1)}% · ${(S.ms * 100).toFixed(1)}%`]];
  rows.forEach(([a, b], i) => { const yy = y + 222 + i * 30; ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.07)'; ctx.fillRect(x + 30, yy - 19, 380, 28); text(ctx, a, x + 44, yy, 15, DIM); text(ctx, String(b), x + 396, yy, 15, INK, { align: 'right', bold: true }); });
  // tiềm năng
  const rx = x + 470; let ry = y + 100;
  text(ctx, `Điểm tiềm năng: ${o.pts}`, rx, ry, 18, o.pts ? '#ffe28a' : INK, { bold: true }); ry += 16;
  for (const a of OL_ATTR) {
    const v = (o.attr[a.id] || 0) + (C.base[a.id] || 0), main = a.id === C.main;
    ctx.fillStyle = main ? 'rgba(255,220,140,0.09)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(rx - 8, ry, 410, 74, 8); ctx.fill();
    text(ctx, a.name + (main ? ' · chủ' : ''), rx + 4, ry + 26, 17, a.col, { bold: true }); text(ctx, String(v), rx + 196, ry + 26, 19, INK, { bold: true, align: 'right' });
    text(ctx, a.desc, rx + 4, ry + 52, 11, DIM, { max: 240 });
    button(ctx, '+1', rx + 254, ry + 10, 42, 30, () => addAttr(game, a.id, 1), { size: 13, primary: o.pts > 0 });
    button(ctx, '+5', rx + 300, ry + 10, 42, 30, () => addAttr(game, a.id, 5), { size: 13, primary: o.pts >= 5 });
    button(ctx, 'Hết', rx + 346, ry + 10, 48, 30, () => addAttr(game, a.id, o.pts), { size: 12 });
    ry += 84;
  }
  text(ctx, `Hệ ${C.name} tăng công lực theo ${OL_ATTR.find(a => a.id === C.main).name}. Mỗi cấp +${OL_RULE.ptsLv} điểm tiềm năng.`, rx, ry + 16, 12, DIM, { max: 410 });
}
// ---------- BẢNG KỸ NĂNG (K) ----------
export function drawOlSkill(ctx, game) {
  const st = game.state, o = olState(st), C = OL_CLASSES[o.cls], tab = ui.skTab || 'act';
  const [x, y, w, h] = frame(ctx, `Kỹ Năng · ${C.name}`, 980, 650);
  button(ctx, 'Chiêu thức', x + 24, y + 14, 120, 30, () => { ui.skTab = 'act'; }, { tab: true, primary: tab === 'act', size: 13 });
  button(ctx, 'Tâm pháp (bị động)', x + 150, y + 14, 170, 30, () => { ui.skTab = 'pas'; }, { tab: true, primary: tab === 'pas', size: 13 });
  text(ctx, `Điểm kỹ năng: ${o.skPts}`, x + 30, y + 72, 17, o.skPts ? '#ffe28a' : INK, { bold: true });
  text(ctx, `Bạc ${fmt(o.gold)}`, x + 230, y + 72, 15, '#ffd76a', { bold: true });
  text(ctx, `Mỗi cấp nhân vật +${OL_RULE.skLv} điểm. Nâng chiêu cấp n cần nhân vật cấp (mở + n − 1); tâm pháp cần (mở + 2(n − 1)).`, x + w - 30, y + 72, 12, DIM, { align: 'right', max: 560 });
  const reset = () => { const cost = 150 * o.lv, back = o.sk.reduce((a, v) => a + v, 0) - 1 + o.pas.reduce((a, v) => a + v, 0);
    if (back <= 0) return toast('Chưa cộng điểm nào.', false); if (o.gold < cost) return toast(`Tẩy điểm kỹ năng cần ${cost} bạc.`, false);
    o.gold -= cost; o.skPts += back; o.sk = o.sk.map((_, i) => i === 0 ? 1 : 0); o.pas = o.pas.map(() => 0); olRefresh(game); save(st); toast(`Đã tẩy điểm: hoàn ${back} điểm kỹ năng (−${cost} bạc)`, true); };
  button(ctx, `Tẩy điểm · ${fmt(150 * o.lv)} bạc`, x + w - 220, y + 14, 170, 30, reset, { size: 12 });
  if (tab === 'pas') {
    OL_PASSIVES[o.cls].forEach((ps, i) => { const lv = o.pas[i] || 0, yy = y + 96 + i * 150, n = lv + 1, need = olPasNeed(ps, n), cost = olSkGold(ps, n) * 2;
      ctx.fillStyle = lv ? 'rgba(255,220,140,0.08)' : 'rgba(255,255,255,0.04)'; ctx.beginPath(); ctx.roundRect(x + 24, yy, w - 48, 140, 10); ctx.fill();
      text(ctx, '☯', x + 70, yy + 82, 46, lv ? rgb(C.col) : DIM, { align: 'center' });
      text(ctx, ps.name, x + 124, yy + 32, 19, lv ? rgb(C.col) : DIM, { bold: true }); text(ctx, lv ? `Cấp ${lv}/${OL_SKMAX}` : o.lv >= ps.lv ? 'Chưa học' : `Mở ở cấp ${ps.lv}`, x + 124 + 300, yy + 32, 14, lv ? '#ffe28a' : DIM);
      text(ctx, ps.desc, x + 124, yy + 56, 13, INK, { max: 600 });
      const show = l => Object.entries(ps.b).map(([k, v]) => `${PAS_NAME[k]} +${fmtB(k, v * l)}`).join(' · ');
      text(ctx, lv ? `Hiện tại: ${show(lv)}` : `Cấp 1: ${show(1)}`, x + 124, yy + 82, 13, '#9fe68a', { max: 600 });
      if (lv && lv < OL_SKMAX) text(ctx, `Cấp ${n}: ${show(n)}`, x + 124, yy + 104, 12, DIM, { max: 600 });
      if (lv < OL_SKMAX) { text(ctx, `Cần cấp ${need} · ${cost} bạc · 1 điểm`, x + w - 46, yy + 104, 12, o.lv >= need ? DIM : '#ff9a7a', { align: 'right' });
        button(ctx, lv ? 'Nâng cấp' : 'Học', x + w - 170, yy + 40, 124, 36, () => learnPas(game, i), { size: 14, primary: o.lv >= need && o.skPts > 0 && o.gold >= cost }); } });
    return;
  }
  const order = OL_SKILLS[o.cls].map((s, i) => i).sort((a, b) => OL_SKILLS[o.cls][a].lv - OL_SKILLS[o.cls][b].lv);
  order.forEach((i, r) => { const s = OL_SKILLS[o.cls][i], lv = o.sk[i] || 0, yy = y + 90 + r * 76, n = lv + 1, need = olSkNeed(s, n), cost = olSkGold(s, n), ok = o.lv >= need;
    ctx.fillStyle = lv ? 'rgba(255,220,140,0.07)' : 'rgba(255,255,255,0.04)'; ctx.beginPath(); ctx.roundRect(x + 24, yy, w - 48, 70, 10); ctx.fill();
    roundBtn(ctx, x + 60, yy + 35, 24, String(i + 1), '', C.col, 0, () => {}, !lv);
    text(ctx, s.name, x + 98, yy + 24, 17, lv ? rgb(C.col) : DIM, { bold: true });
    text(ctx, lv ? `Cấp ${lv}/${OL_SKMAX}` : o.lv >= s.lv ? 'Chưa học' : `Mở ở cấp ${s.lv}`, x + 330, yy + 24, 13, lv ? '#ffe28a' : DIM);
    text(ctx, TYPE_NAME[s.t] || '', x + 440, yy + 24, 12, '#c9b48a');
    text(ctx, s.desc, x + 98, yy + 44, 12, INK, { max: 600 });
    const L = Math.max(1, lv), line = l => { const k = skK(s, l), parts = [];
      if (s.t !== 'buff' && s.t !== 'heal') parts.push(`${Math.round(k * 100)}% công${s.n > 1 ? ` × ${s.n}` : ''}`);
      parts.push(`${s.mp} chân khí`, `hồi ${(s.cd * (1 - 0.02 * (l - 1))).toFixed(1)}s`); if (s.r && s.t !== 'proj' && s.t !== 'buff' && s.t !== 'heal') parts.push(`tầm ${Math.round(s.r * (1 + 0.02 * (l - 1)))}`); return parts.join(' · '); };
    text(ctx, line(L) + (lv && lv < OL_SKMAX ? `   →  cấp ${n}: ${line(n)}` : ''), x + 98, yy + 62, 11, DIM, { max: 640 });
    if (lv < OL_SKMAX) { button(ctx, lv ? 'Nâng cấp' : 'Học', x + w - 170, yy + 10, 124, 30, () => learnSk(game, i), { size: 13, primary: ok && o.skPts > 0 && o.gold >= cost });
      text(ctx, `cấp ${need} · ${cost} bạc`, x + w - 108, yy + 58, 11, ok ? DIM : '#ff9a7a', { align: 'center' }); }
    else text(ctx, 'Tối đa', x + w - 108, yy + 40, 14, '#ffcf6a', { align: 'center', bold: true }); });
  text(ctx, 'Phím 1–7 dùng chiêu · J đánh thường · Space lướt né · Tự dùng chiêu ưu tiên chiêu mạnh', x + w / 2, y + h - 14, 12, DIM, { align: 'center' });
}
const TYPE_NAME = { proj: 'Phóng xa', cone: 'Chém quạt', nova: 'Quanh thân', strike: 'Giáng điểm', rain: 'Nhiều đợt', dash: 'Lướt chém', buff: 'Hộ thể', heal: 'Hồi phục' };
const PAS_NAME = { atk: 'Công lực', hp: 'Khí huyết', red: 'Giảm sát thương', crit: 'Chí mạng', dodge: 'Né tránh', spd: 'Tốc chạy', ls: 'Hút máu', ms: 'Hút khí', qi: 'Chân khí', hpReg: 'Hồi máu/5s', mpReg: 'Hồi khí/5s' };
const fmtB = (k, v) => k === 'crit' ? (Math.round(v * 10) / 10) + '%' : k === 'qi' || k === 'hpReg' || k === 'mpReg' ? Math.round(v) : (Math.round(v * 1000) / 10) + '%';
function learnPas(game, i) { const o = olState(game.state), ps = OL_PASSIVES[o.cls][i], n = (o.pas[i] || 0) + 1, need = olPasNeed(ps, n), cost = olSkGold(ps, n) * 2;
  if (n > OL_SKMAX) return; if (o.lv < need) return toast(`${ps.name} cấp ${n} cần nhân vật cấp ${need}.`, false);
  if (o.skPts <= 0) return toast('Hết điểm kỹ năng.', false); if (o.gold < cost) return toast(`Cần ${cost} bạc.`, false);
  o.skPts--; o.gold -= cost; o.pas[i] = n; olRefresh(game); bus.emit('sfx', 'upgrade'); save(game.state); }
// ---------- CỬA HÀNG (Thương nhân / Dược sư / Tiểu nhị) ----------
export function drawOlShop(ctx, game) {
  const st = game.state, o = olState(st), list = Object.entries(OL_ITEMS);
  const [x, y, w] = frame(ctx, ui.olShop === 'ol_duocsu' ? 'Dược Phòng' : 'Cửa Hàng', 640, 110 + list.length * 68);
  text(ctx, `Bạc: ${fmt(o.gold)}`, x + w / 2, y + 64, 16, '#ffd76a', { align: 'center', bold: true });
  list.forEach(([id, it], i) => {
    const yy = y + 80 + i * 68, im = assets.img.ui_dan, ok = o.lv >= (it.lv || 1);
    ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(x + 24, yy, w - 48, 62, 8); ctx.fill();
    if (it.glow) { const g = ctx.createRadialGradient(x + 60, yy + 31, 2, x + 60, yy + 31, 34); g.addColorStop(0, rgb(it.glow, 0.5)); g.addColorStop(1, rgb(it.glow, 0)); ctx.fillStyle = g; ctx.fillRect(x + 26, yy, 70, 62); }
    if (im) { ctx.globalAlpha = ok ? 1 : 0.45; ctx.drawImage(im, it.ic * 128, 0, 128, 128, x + 34, yy + 5, 52, 52); ctx.globalAlpha = 1; }
    text(ctx, `${it.name} · có ${o.items[id] || 0}`, x + 100, yy + 26, 16, rgb(it.col), { bold: true }); text(ctx, `${it.desc} · ${it.price} bạc${it.lv > 1 ? ` · cấp ${it.lv}` : ''}`, x + 100, yy + 47, 12, ok ? DIM : '#ff9a7a', { max: 330 });
    const buy = n => { const c = it.price * n; if (o.gold < c) { toast('Không đủ bạc.', false); return; } o.gold -= c; o.items[id] = (o.items[id] || 0) + n; bus.emit('sfx', 'ding'); save(st); };
    button(ctx, 'Mua 1', x + w - 200, yy + 15, 76, 32, () => buy(1), { size: 13 }); button(ctx, 'Mua 10', x + w - 118, yy + 15, 84, 32, () => buy(10), { size: 13, primary: o.gold >= it.price * 10 });
  });
}
// ---------- TẠO NHÂN VẬT ----------
export function drawOlCreate(ctx, game, onDone, onBack) {
  const S = ui.olCreate = ui.olCreate || { sel: 'tadiem' };
  ctx.fillStyle = '#0d0907'; ctx.fillRect(0, 0, W, H);
  const bg = assets.img.px_ol_mt_ground || assets.img.ol_mt_ground; if (bg) { ctx.globalAlpha = 0.3; ctx.drawImage(bg, 0, 0, W, H); ctx.globalAlpha = 1; }
  text(ctx, 'Tạo Nhân Vật · Bản Online', W / 2, 54, 30, GOLD, { align: 'center', bold: true });
  text(ctx, 'Chọn một trong 6 hệ. Hệ quyết định chỉ số và bộ kỹ năng; model tạm dùng nhân vật của bản cốt truyện.', W / 2, 82, 14, DIM, { align: 'center' });
  const cw = 190, gap = 12, x0 = W / 2 - (cw * 6 + gap * 5) / 2, y0 = 110, ch = 250, t = performance.now() / 1000;
  OL_CLASS_IDS.forEach((id, i) => {
    const C = OL_CLASSES[id], x = x0 + i * (cw + gap), on = S.sel === id;
    ctx.fillStyle = on ? rgb(C.col, 0.18) : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(x, y0, cw, ch, 12); ctx.fill(); ctx.strokeStyle = on ? rgb(C.col) : 'rgba(217,181,106,0.4)'; ctx.lineWidth = on ? 3 : 1; ctx.stroke();
    portrait(ctx, id, x + cw / 2, y0 + 92, 130, 'diamond_ink');
    text(ctx, C.name, x + cw / 2, y0 + 190, 20, rgb(C.col), { align: 'center', bold: true }); text(ctx, C.who, x + cw / 2, y0 + 212, 13, INK, { align: 'center' });
    text(ctx, C.role, x + cw / 2, y0 + 234, 11, DIM, { align: 'center', max: cw - 10 });
    ui.buttons.push({ x, y: y0, w: cw, h: ch, onClick: () => { S.sel = id; } });
  });
  const C = OL_CLASSES[S.sel], by = y0 + ch + 24;
  ctx.fillStyle = 'rgba(24,16,10,0.9)'; ctx.beginPath(); ctx.roundRect(W / 2 - 520, by, 1040, 200, 12); ctx.fill(); ctx.strokeStyle = GOLD; ctx.lineWidth = 1.2; ctx.stroke();
  text(ctx, `${C.name} · ${C.who}`, W / 2 - 496, by + 34, 22, rgb(C.col), { bold: true }); text(ctx, C.desc, W / 2 - 496, by + 62, 14, INK, { max: 980 });
  text(ctx, 'Kỹ năng: ' + OL_SKILLS[S.sel].map(s => `${s.name} (cấp ${s.lv})`).join(' · '), W / 2 - 496, by + 92, 13, '#ffe9b0', { max: 980 });
  const b = C.base; text(ctx, `Khởi đầu: Sức mạnh ${b.str} · Thân pháp ${b.agi} · Thể chất ${b.vit} · Tinh thần ${b.int} · ${C.ranged ? 'đánh thường tầm xa' : 'đánh thường cận chiến'}`, W / 2 - 496, by + 120, 13, DIM, { max: 980 });
  text(ctx, 'Lưu ý: bản Online là game riêng, tiến trình lưu riêng, không ảnh hưởng bản cốt truyện.', W / 2 - 496, by + 150, 12, DIM);
  button(ctx, 'Vào game', W / 2 + 20, H - 70, 220, 46, () => onDone(S.sel), { primary: true, size: 18 });
  button(ctx, 'Quay lại', W / 2 - 240, H - 70, 200, 46, onBack, { size: 16 });
}
