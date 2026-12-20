// Bản Online · hệ thống Tu Luyện (treo máy đánh quái thăng cấp)
// · Cấp 1–190, mỗi 10 cấp một tiểu cảnh giới (Phàm thể → Hậu Thiên 1–9 trọng → Tiên Thiên 1–9 trọng)
// · Đánh quái nhận nguyên điểm → tiêu nguyên điểm để thăng cấp / đột phá (đột phá có tỉ lệ, thất bại mất phí, lần sau dễ hơn)
// · Mỗi cấp +5 điểm tiềm năng cộng vào Lực / Thể / Thân / Khí
// · Bãi quái hồi sinh liên tục, boss 5 phút; chết thì hồi sinh tại chỗ; treo máy offline tối đa 12 giờ
import { W, H, bus, input } from './core.js?v=793135';
import { ENEMIES, SKILLS } from './data.js?v=793135';
import { Enemy, Player } from './entities.js?v=793135';
import { addText, pfx } from './combat.js?v=793135';
import { ui, button, toast, note, FONT } from './ui.js?v=793135';
import { save } from './quest.js?v=793135';
import { ogRecalc, ogState } from './olgear.js?v=793135';
import { oqState } from './olquest.js?v=793135';
import { OL_MAXLV, OL_STAGE, olStage, OL_RULE, olReward, olLvCost, olBreakCost, olBreakRate, OL_BREAK_FAIL, OL_PITY, OL_ATTR, olMods, OL_UNLOCK, OL_MAPS, OL_BOSS_RESPAWN } from './oldata.js?v=793135';

const GOLD = '#d9b56a', INK = '#f3e9d2', DIM = '#b9ab8e', SYS = '#9fe6ff';
function text(ctx, s, x, y, sz = 16, col = INK, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 4; ctx.fillText(s, x, y, o.max); ctx.shadowBlur = 0; }
const r1 = v => Math.round(v * 10) / 10;
const fmt = v => v >= 10000 ? (v / 1000).toFixed(1) + 'k' : String(r1(v));
export const olOn = game => !!(game && game.state && game.state.online);
export function olState(st) {
  const o = st.ol = st.ol || { lv: 1, pts: 0, attr: { luc: 0, the: 0, than: 0, khi: 0 }, kills: 0, pity: 0, autoLv: true, autoBreak: false, seen: Date.now() };
  o.attr = o.attr || { luc: 0, the: 0, than: 0, khi: 0 }; return o;
}
const atCap = o => o.lv % 10 === 0 && o.lv < OL_MAXLV && olStage(o.lv + 1) > olStage(o.lv);
// đồng bộ cảnh giới + võ học theo cấp
function syncRealm(st) {
  const o = olState(st), s = olStage(o.lv); st.realm = s - 1;
  st.learned = st.learned || {}; st.skills = st.skills || {};
  const setLv = (id, lv) => { const L = SKILLS[id] && SKILLS[id].levels; st.skills[id] = L ? Math.max(0, Math.min(L.length - (id === 'td.cdc' ? 0 : 1), lv)) : lv; };
  for (const [need, id] of OL_UNLOCK) if (s >= need) { st.learned[id] = true;
    if (id === 'td.hgkc') setLv(id, Math.floor((s - 1) / 2)); else if (id === 'td.cdc') setLv(id, Math.ceil(s / 2));
    else if (id === 'td.tmcl') setLv(id, 1 + Math.floor((s - 5) / 3)); else if (id === 'td.nbc') setLv(id, Math.floor((s - 10) / 2)); }
}
function refresh(game) { const p = game.player; if (!p) return; const k = p.maxHp ? p.hp / p.maxHp : 1; p.applySoul(false); p.hp = Math.max(1, p.maxHp * Math.max(k, 0.6)); }

// ---------- chỉ số của người chơi (chỉ áp ở bản Online) ----------
{
  const P = Player.prototype;
  const atkD = Object.getOwnPropertyDescriptor(P, 'atkK');
  Object.defineProperty(P, 'atkK', { configurable: true, get() { const b = atkD.get.call(this); return this.state && this.state.online ? b * olMods(this.state.ol).atk : b; } });
  const soul0 = P.applySoul;
  P.applySoul = function (soul) {
    soul0.call(this, soul);
    if (soul || !this.state || !this.state.online) return;
    const m = olMods(olState(this.state));
    this.maxHp = Math.round(this.maxHp * m.hp); this.maxQi = Math.round(this.maxQi + m.qi);
    this.speed = Math.round(this.speed * m.spd);
    this.hp = this.maxHp; this.qi = this.maxQi;
  };
  const mul0 = P.dmgMul;
  P.dmgMul = function () { const m = mul0.call(this); return this.state && this.state.online ? m * (1 - olMods(this.state.ol).red) : m; };
  const hurt0 = P.hurt;
  P.hurt = function (n, src, opts = {}) {
    if (this.state && this.state.online && src && !src.isPlayer && !opts.pvp && Math.random() < olMods(this.state.ol).dodge) {
      addText(this.x, this.y - 120, 'Né', '#9fd8ff', 18); return false;
    }
    return hurt0.call(this, n, src, opts);
  };
}

// ---------- thăng cấp / đột phá / cộng điểm ----------
export function olLevelUp(game, quiet) {
  const st = game.state, o = olState(st);
  if (o.lv >= OL_MAXLV) { if (!quiet) toast('Đã đạt cấp tối đa.', false); return false; }
  if (atCap(o)) { if (!quiet) toast(`Cấp ${o.lv}: cần đột phá cảnh giới mới lên tiếp.`, false); return false; }
  const c = olLvCost(o.lv); if (st.points < c) { if (!quiet) toast(`Cần ${c} nguyên điểm để thăng cấp.`, false); return false; }
  st.points = r1(st.points - c); o.lv++; o.pts += OL_RULE.ptsLv;
  refresh(game); const p = game.player;
  addText(p.x, p.y - 150, `Thăng cấp ${o.lv}!`, '#ffe28a', 24); pfx('g_rong', p.x, p.y - 40, { s: 0.7, world: true }); bus.emit('sfx', 'upgrade');
  save(st); return true;
}
export function olBreak(game) {
  const st = game.state, o = olState(st);
  if (!atCap(o)) { toast('Chưa tới bình cảnh: thăng đủ 10 cấp của cảnh giới này trước.', false); return false; }
  const s = olStage(o.lv), c = olBreakCost(s), rate = olBreakRate(s, o.pity || 0);
  if (st.points < c) { toast(`Cần ${c} nguyên điểm để đột phá.`, false); return false; }
  const p = game.player;
  if (Math.random() < rate) {
    st.points = r1(st.points - c); o.lv++; o.pity = 0; o.pts += OL_RULE.ptsLv + OL_RULE.ptsBreak; syncRealm(st); refresh(game);
    toast(`Đột phá thành công: ${OL_STAGE(olStage(o.lv))}!`, true); note(`+${OL_RULE.ptsLv + OL_RULE.ptsBreak} điểm tiềm năng`, [255, 226, 138]);
    for (const [need, , nm] of OL_UNLOCK) if (need === olStage(o.lv)) note(`Lĩnh ngộ võ học: ${nm}`, [159, 230, 255]);
    pfx('g_rong', p.x, p.y - 40, { s: 1.3, world: true }); bus.emit('sfx', 'boss');
  } else {
    const loss = Math.round(c * OL_BREAK_FAIL); st.points = r1(st.points - loss); o.pity = r1((o.pity || 0) + OL_PITY);
    toast(`Đột phá thất bại, chân khí nghịch loạn: mất ${loss} nguyên điểm. Lần sau +${Math.round(o.pity * 100)}% tỉ lệ.`, false);
    addText(p.x, p.y - 140, 'Đột phá thất bại', '#ff8a7a', 22); bus.emit('sfx', 'hurt');
  }
  save(st); return true;
}
function addAttr(game, id, n) { const o = olState(game.state); n = Math.min(n, o.pts); if (n <= 0) return; o.attr[id] = (o.attr[id] || 0) + n; o.pts -= n; refresh(game); save(game.state); }
function respec(game) {
  const st = game.state, o = olState(st), c = OL_RULE.respec * Math.max(1, olStage(o.lv));
  const used = Object.values(o.attr).reduce((a, b) => a + b, 0); if (!used) { toast('Chưa cộng điểm nào.', false); return; }
  if (st.points < c) { toast(`Tẩy điểm cần ${c} nguyên điểm.`, false); return; }
  st.points = r1(st.points - c); o.pts += used; for (const k in o.attr) o.attr[k] = 0; refresh(game); save(st); toast('Đã tẩy điểm tiềm năng.', false);
}

// ---------- bãi quái ----------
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
function spawnMob(game, type, L, x, y, kind) {
  const d = ENEMIES[type]; if (!d) return null;
  const s = olStage(L), sub = (L - 1) % 10, keep = d.realm;
  const pl0 = globalThis.__tldPL; d.realm = s; globalThis.__tldPL = s;
  const e = new Enemy(type, x, y, 'ol'); d.realm = keep; globalThis.__tldPL = pl0;
  e.olLv = L; e.olKind = kind; e.st = 'idle';
  const k = 1 + OL_RULE.sub * sub; e.maxHp = e.hp = Math.round(e.maxHp * k * (kind === 'elite' ? 2.5 : 1)); e.dmgK = (e.dmgK || 1) * (1 + 0.03 * sub) * (kind === 'elite' ? 1.3 : 1);
  if (kind === 'elite') e.scale = (e.scale || 0.85) * 1.12;
  e.olName = `${kind === 'boss' ? '【Boss】' : kind === 'elite' ? '【Tinh anh】' : ''}Cấp ${L}`;
  game.enemies.push(e); return e;
}
const pickLv = (m, lv, plus = 0) => Math.max(m.lv[0], Math.min(m.lv[1], lv + plus + Math.floor(Math.random() * 5) - 3));
function tickMaps(game, dt) {
  const sid = game.scene && game.scene.id, m = OL_MAPS[sid], R = game._ol; if (!m) return;
  if (R.sid !== sid) { R.sid = sid; R.spawnT = 0.3; R.bossT = R.bossAt && R.bossAt[sid] ? Math.max(0, (R.bossAt[sid] - Date.now()) / 1000) : 20; }
  const o = olState(game.state), p = game.player, alive = game.enemies.filter(e => !e.dead && e.group === 'ol');
  R.spawnT -= dt;
  if (R.spawnT <= 0 && alive.filter(e => e.olKind !== 'boss').length < m.n) {
    R.spawnT = alive.length < m.n / 2 ? 0.4 : 2.2;
    const sp = freeSpot(game.scene.def, p); if (sp) { const elite = Math.random() < 0.12; spawnMob(game, elite ? m.elite : m.mob[Math.floor(Math.random() * m.mob.length)], pickLv(m, o.lv), sp[0], sp[1], elite ? 'elite' : 'mob'); }
  }
  R.bossT -= dt;
  if (R.bossT <= 0 && !alive.some(e => e.olKind === 'boss')) {
    R.bossT = 1e9; const sp = freeSpot(game.scene.def, p, 600);
    if (sp) { const b = spawnMob(game, m.boss, pickLv(m, o.lv, 4), sp[0], sp[1], 'boss'); if (b) { toast(`${b.d.name} (cấp ${b.olLv}) xuất hiện ở ${m.name}!`, false); pfx('g_rong', b.x, b.y - 40, { s: 1.2, world: true }); } }
    else R.bossT = 5;
  }
}
bus.on('enemy_dead', ({ e }) => {
  const game = globalThis.__tldGame; if (!olOn(game) || !e || e.olLv == null || e._olPaid) return; e._olPaid = true;
  const st = game.state, o = olState(st), mul = e.olKind === 'boss' ? 25 : e.olKind === 'elite' ? 4 : 1;
  const diff = e.olLv - o.lv, dk = diff < -10 ? 0.3 : diff < -5 ? 0.7 : Math.min(1.5, 1 + Math.max(0, diff) * 0.05);
  const r = r1(olReward(e.olLv) * mul * dk); st.points = r1(st.points + r); o.kills = (o.kills || 0) + 1;
  addText(e.x, e.y - 150, `+${fmt(r)} nguyên điểm`, SYS, 15);
  if (e.olKind === 'boss') { const R = game._ol || {}; R.bossAt = R.bossAt || {}; R.bossAt[game.scene.id] = Date.now() + OL_BOSS_RESPAWN * 1000; R.bossT = OL_BOSS_RESPAWN; note(`Hạ ${e.d.name} · +${fmt(r)} nguyên điểm · boss xuất hiện lại sau 5 phút`, [255, 210, 120]); }
  if (o.kills % 15 === 0) save(st);
});

// ---------- vòng cập nhật ----------
export function updateOnline(game, dt) {
  if (!olOn(game) || game.mode !== 'play') return;
  const st = game.state, o = olState(st), p = game.player; if (!p) return;
  const R = game._ol = game._ol && game._ol.st === st ? game._ol : { st, sid: null, spawnT: 0, bossT: 20, saveT: 20, autoT: 0, regenT: 0 };
  // lần đầu vào: chuẩn hóa bản lưu cũ + nhận phần treo máy offline
  if (!R.init) {
    R.init = true; st.flags = st.flags || {}; st.flags.system_on = true; ogRecalc(st); oqState(st); syncRealm(st); refresh(game); p.hp = p.maxHp;
    const away = Math.min(OL_RULE.offlineH * 3600, (Date.now() - (o.seen || Date.now())) / 1000);
    if (away > 300) { const g = r1(olReward(o.lv) * OL_RULE.killsMin * (away / 60) * OL_RULE.offlineK); st.points = r1(st.points + g);
      toast(`Treo máy offline ${Math.floor(away / 3600)} giờ ${Math.floor(away % 3600 / 60)} phút: nhận ${fmt(g)} nguyên điểm.`, true); }
    o.seen = Date.now(); save(st);
  }
  if (input.hit('u') && !ui.dialog) { ui.panel = 'ol'; return; }
  tickMaps(game, dt);
  // bảng nhiệm vụ đặt trong thành: đứng gần bấm E để mở
  { const bd = (game.scene.props || []).find(q => /ol_bangnv/.test(q.img0 || q.img || ''));
    R.nearBoard = !!(bd && Math.hypot(bd.x - p.x, bd.y + 40 - p.y) < 170);
    if (R.nearBoard && input.hit('e') && !ui.dialog) { ui.panel = 'olquest'; return; } }
  // tự thăng cấp / tự đột phá
  R.autoT -= dt;
  if (R.autoT <= 0) { R.autoT = 0.5;
    if (o.autoLv && !atCap(o) && o.lv < OL_MAXLV && st.points >= olLvCost(o.lv)) olLevelUp(game, true);
    else if (o.autoBreak && atCap(o) && st.points >= olBreakCost(olStage(o.lv))) olBreak(game); }
  // hồi phục khi không giao chiến
  const near = game.enemies.some(e => !e.dead && e.group === 'ol' && Math.hypot(e.x - p.x, e.y - p.y) < 450);
  if (!p.dead && !near) { p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.03 * dt); p.qi = Math.min(p.maxQi, p.qi + 6 * dt); }
  // tử vong: hồi sinh tại chỗ sau 3 giây, mất 5% nguyên điểm
  if (p.dead && p.deadT > 3) {
    const loss = r1(st.points * OL_RULE.deathLoss); st.points = r1(st.points - loss);
    p.dead = false; p.deadT = 0; p.hp = p.maxHp; p.qi = p.maxQi; p.anim = 'walk'; p.frame = 0; p.invuln = 3;
    for (const e of game.enemies) if (!e.dead && Math.hypot(e.x - p.x, e.y - p.y) < 300) { const a = Math.atan2(e.y - p.y, e.x - p.x); e.x += Math.cos(a) * 260; e.y += Math.sin(a) * 260; }
    toast(`Trọng thương được hồi sinh · mất ${fmt(loss)} nguyên điểm.`, false);
  }
  R.saveT -= dt; if (R.saveT <= 0) { R.saveT = 20; o.seen = Date.now(); save(st); }
}

// ---------- giao diện ----------
export function drawOnlineHud(ctx, game) {
  if (!olOn(game) || game.mode !== 'play' || game.cutscene) return;
  const st = game.state, o = olState(st), s = olStage(o.lv), m = OL_MAPS[game.scene && game.scene.id];
  const x = W / 2 - 210, y = 8, w = 420;
  ctx.fillStyle = 'rgba(10,6,4,0.62)'; ctx.beginPath(); ctx.roundRect(x, y, w, 52, 10); ctx.fill(); ctx.strokeStyle = 'rgba(217,181,106,0.7)'; ctx.lineWidth = 1.2; ctx.stroke();
  text(ctx, `Cấp ${o.lv} · ${OL_STAGE(s)}`, x + 12, y + 20, 15, GOLD, { bold: true, max: 250 });
  text(ctx, m ? `${m.name} · quái cấp ${m.lv[0]}–${m.lv[1]}` : 'Vùng an toàn', x + w - 12, y + 20, 12, m ? '#ffcf9a' : '#9fe68a', { align: 'right', max: 160 });
  const cap = atCap(o), need = o.lv >= OL_MAXLV ? 1 : cap ? olBreakCost(s) : olLvCost(o.lv), k = Math.min(1, st.points / need);
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x + 12, y + 30, w - 120, 12);
  ctx.fillStyle = cap ? '#ffb060' : '#6fd0ff'; ctx.fillRect(x + 12, y + 30, (w - 120) * k, 12);
  text(ctx, `${fmt(st.points)} / ${fmt(need)} nguyên điểm${cap ? ' · đột phá' : ''}`, x + 12 + (w - 120) / 2, y + 40, 11, INK, { align: 'center', max: w - 124 });
  { const g = ogState(st), Q = oqState(st), done = Q.list.filter(q => !q.claimed && q.have >= q.need).length;
    button(ctx, 'Trang bị (I)', x + 8, y + 56, 130, 26, () => { ui.panel = 'olgear'; }, { size: 12 });
    button(ctx, `Nhiệm vụ${done ? ' · ' + done + ' xong' : ''}`, x + 144, y + 56, 150, 26, () => { ui.panel = 'olquest'; }, { size: 12, primary: done > 0 });
    text(ctx, `Đá ${g.stone}`, x + 302, y + 74, 12, '#bfe3ff'); }
  if (game._ol && game._ol.nearBoard) text(ctx, 'E · Xem Bảng nhiệm vụ', W / 2, H - 150, 18, '#ffe28a', { align: 'center', bold: true });
  button(ctx, `Tu luyện (U)${o.pts ? ' · ' + o.pts : ''}`, x + w - 102, y + 27, 94, 20, () => { ui.panel = 'ol'; }, { size: 11, primary: !!o.pts || (cap && st.points >= need) });
}
export function drawOlPanel(ctx, game) {
  const st = game.state, o = olState(st), s = olStage(o.lv), cap = atCap(o);
  const x = W / 2 - 430, y = 70, w = 860, h = 560;
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(24,16,10,0.96)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'Tu Luyện', x + w / 2, y + 36, 24, GOLD, { align: 'center', bold: true });
  button(ctx, '✕', x + w - 46, y + 12, 34, 30, () => { ui.panel = null; }, { size: 14 });
  // cột trái: cấp, cảnh giới, thăng cấp, đột phá
  const lx = x + 30; let ly = y + 80;
  text(ctx, `Cấp ${o.lv} / ${190}`, lx, ly, 20, INK, { bold: true }); ly += 30;
  text(ctx, OL_STAGE(s), lx, ly, 18, s >= 10 ? '#ffcf7a' : SYS, { bold: true }); ly += 28;
  text(ctx, `Nguyên điểm: ${fmt(st.points)} · đã hạ ${o.kills || 0} quái`, lx, ly, 14, DIM); ly += 34;
  if (o.lv >= OL_MAXLV) text(ctx, 'Đã đạt đỉnh Tiên Thiên cửu trọng.', lx, ly, 15, GOLD);
  else if (!cap) {
    const c = olLvCost(o.lv);
    button(ctx, `Thăng cấp ${o.lv + 1} · ${fmt(c)} nguyên điểm`, lx, ly, 360, 40, () => olLevelUp(game), { primary: st.points >= c, size: 14 }); ly += 50;
    text(ctx, `Còn ${10 - (o.lv % 10)} cấp tới bình cảnh ${OL_STAGE(s)}.`, lx, ly, 13, DIM);
  } else {
    const c = olBreakCost(s), r = olBreakRate(s, o.pity || 0);
    button(ctx, `Đột phá ${OL_STAGE(s + 1)} · ${fmt(c)} điểm`, lx, ly, 360, 40, () => olBreak(game), { primary: st.points >= c, size: 14, col: '#ffcf7a' }); ly += 50;
    text(ctx, `Tỉ lệ thành công ${Math.round(r * 100)}%${o.pity ? ` (đã cộng ${Math.round(o.pity * 100)}% từ lần thất bại)` : ''}. Thất bại mất ${Math.round(OL_BREAK_FAIL * 100)}% phí.`, lx, ly, 12, DIM, { max: 380 });
  }
  ly = y + 300;
  button(ctx, (o.autoLv ? '◉ ' : '○ ') + 'Tự thăng cấp', lx, ly, 176, 32, () => { o.autoLv = !o.autoLv; save(st); }, { primary: !!o.autoLv, size: 13 });
  button(ctx, (o.autoBreak ? '◉ ' : '○ ') + 'Tự đột phá', lx + 184, ly, 176, 32, () => { o.autoBreak = !o.autoBreak; save(st); }, { primary: !!o.autoBreak, size: 13 });
  ly += 40;
  button(ctx, (st.autoFight ? '◉ ' : '○ ') + 'Tự đánh (treo máy)', lx, ly, 176, 32, () => { st.autoFight = !st.autoFight; if (!st.autoFight) globalThis.__autoMove = null; save(st); }, { primary: !!st.autoFight, size: 13 });
  button(ctx, (st.autoSkill ? '◉ ' : '○ ') + 'Tự dùng chiêu', lx + 184, ly, 176, 32, () => { st.autoSkill = !st.autoSkill; save(st); }, { primary: !!st.autoSkill, size: 13 });
  ly += 52;
  text(ctx, 'Bãi luyện cấp', lx, ly, 15, GOLD, { bold: true }); ly += 22;
  for (const m of Object.values(OL_MAPS)) { const ok = o.lv >= m.lv[0] - 5 && o.lv <= m.lv[1]; text(ctx, `${m.name} · cấp ${m.lv[0]}–${m.lv[1]}`, lx, ly, 13, ok ? '#9fe68a' : DIM); ly += 18; }
  text(ctx, 'Vân Đài: trái → Hậu Sơn, phải → Luận Võ Đài, xuống bậc → Vân Sơn. Vân Sơn: tây → Quần Hùng → U Minh Trạch, đông → Hải Giác → Hỏa Diệm Sơn, nam → Vạn Thú Lâm.', lx, ly + 6, 11, DIM, { max: 390 });
  // cột phải: điểm tiềm năng
  const rx = x + 450; let ry = y + 80;
  text(ctx, `Điểm tiềm năng: ${o.pts}`, rx, ry, 18, o.pts ? '#ffe28a' : INK, { bold: true });
  button(ctx, `Tẩy điểm · ${OL_RULE.respec * Math.max(1, s)}`, rx + 250, ry - 22, 130, 28, () => respec(game), { size: 12 });
  ry += 22;
  for (const a of OL_ATTR) {
    ry += 16; const v = o.attr[a.id] || 0;
    ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(rx - 8, ry - 4, 396, 74, 8); ctx.fill();
    text(ctx, `${a.name} · ${a.full}`, rx, ry + 18, 16, a.col, { bold: true }); text(ctx, String(v), rx + 210, ry + 18, 18, INK, { bold: true, align: 'right' });
    text(ctx, a.desc, rx, ry + 42, 11, DIM, { max: 240 });
    button(ctx, '+1', rx + 252, ry + 4, 40, 28, () => addAttr(game, a.id, 1), { size: 13, primary: o.pts > 0 });
    button(ctx, '+5', rx + 296, ry + 4, 40, 28, () => addAttr(game, a.id, 5), { size: 13, primary: o.pts >= 5 });
    button(ctx, 'Hết', rx + 340, ry + 4, 44, 28, () => addAttr(game, a.id, o.pts), { size: 12 });
    ry += 70;
  }
  const md = olMods(o), p = game.player;
  ry += 14; text(ctx, `Khí huyết ${Math.round(p.maxHp)} · chân khí ${Math.round(p.maxQi)} · công lực ×${md.atk.toFixed(2)}`, rx, ry, 13, INK, { max: 390 });
  ry += 20; text(ctx, `Tốc chạy +${Math.round((md.spd - 1) * 100)}% · né ${Math.round(md.dodge * 100)}% · giảm sát thương ${Math.round(md.red * 100)}%`, rx, ry, 13, INK, { max: 390 });
  ry += 26; text(ctx, `Treo máy offline: tối đa ${OL_RULE.offlineH} giờ, nhận ${Math.round(OL_RULE.offlineK * 100)}% nguyên điểm so với tự đánh.`, rx, ry, 11, DIM, { max: 390 });
  ry += 16; text(ctx, `Mỗi cấp +${OL_RULE.ptsLv} điểm, đột phá +${OL_RULE.ptsBreak} điểm. Chết mất ${Math.round(OL_RULE.deathLoss * 100)}% nguyên điểm đang có.`, rx, ry, 11, DIM, { max: 390 });
}
