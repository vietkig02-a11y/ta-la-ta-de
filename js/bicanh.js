// Bí cảnh Ngũ Hành: vào như một "khoảng không riêng" (cất nguyên trạng cảnh và mạch truyện), đi lại giữa 6 bản đồ,
// quái hồi sinh liên tục, rương mở lại sau 5 phút, trang bị rơi xuống đất để nhặt.
import { W, H, assets, bus } from './core.js?v=985969';
import { ENEMIES, BC_MAPS, SCENES, makeEquip, rollQuality, eqName, EQ_Q, EQ_SLOTS, eqVariant, eqRarity } from './data.js?v=985969';
import { Enemy, Player, atlases } from './entities.js?v=985969';
import { Scene } from './world.js?v=985969';
import { addText, pfx, fx, clearLoops, setBaseWeather } from './combat.js?v=985969';
import { ui, button, toast, note, FONT } from './ui.js?v=985969';
import { save } from './quest.js?v=985969';

const KEEP = ['scene', 'player', 'npcs', 'enemies', 'allies', 'projectiles', 'eproj', 'chests', 'items', 'pzones', 'zones', 'camFocus', 'extras', 'crowd', 'spot', 'near', 'inPortal'];
const GOLD = '#d9b56a', INK = '#f3e9d2', DIM = '#b9ab8e';
function text(ctx, s, x, y, sz = 16, col = INK, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 4; ctx.fillText(s, x, y, o.max); ctx.shadowBlur = 0; ctx.textAlign = 'left'; }
const mapOf = id => BC_MAPS.find(m => m.id === id);
const bcState = st => { st.bc = st.bc || { ch: {}, kills: 0, best: 0 }; st.bc.ch = st.bc.ch || {}; return st.bc; };
export const bcLevel = (game, m) => Math.max(1, (game.player.realmL ?? 0) + m.off);

export function enterBC(game, id = 'bc_trung') {
  if (game.pocket || game.arena || game.cutscene || game.mode !== 'play' || game.player.dead) return;
  const stash = {}; for (const k of KEEP) stash[k] = game[k];
  game.pocket = { stash, map: null, kills: 0, t: 0, respawn: 0, bossT: 0, hp: game.player.hp, qi: game.player.qi };
  ui.panel = null;
  loadBC(game, id, 'start');
  toast('Vào Bí cảnh Ngũ Hành. Quái hồi sinh liên tục, trang bị rơi xuống đất: bước qua để nhặt.', false);
}
function spawnAt(game, type, x, y, lv) {
  const d = ENEMIES[type]; d.realm = lv; globalThis.__tldPL = game.player.realmL;
  const e = new Enemy(type, x, y, 'bc'); e.st = 'idle'; e.bcType = type; return e;
}
function loadBC(game, id, spawn) {
  const st = game.state, m = mapOf(id), prev = game.player, P = game.pocket;
  clearLoops();
  const sc = game.scene = new Scene(id), def = sc.def, sp = def.spawn[spawn] || def.spawn.start;
  const q = game.player = new Player(sp[0], sp[1], st); q.world = 'main'; q.soul = false; q.applySoul(false);
  q.atlas = P.stash.player.atlas; { const o = P.stash.player; if (o.hero) { q.hero = o.hero; q.heroId = o.heroId; q.fightAtlas = o.fightAtlas; q.atlas = o.atlas; } }   // nhân vật đang điều khiển giữ bộ chiêu riêng q.hp = Math.min(q.maxHp, prev === P.stash.player ? q.maxHp : prev.hp); q.qi = prev === P.stash.player ? q.maxQi : Math.min(q.maxQi, prev.qi);
  Object.assign(game, { npcs: [], allies: [], projectiles: [], eproj: [], items: [], pzones: [], zones: null, camFocus: null, extras: [], crowd: null, spot: null, near: null, inPortal: null });
  // rương: mở lại sau 5 phút
  const bc = bcState(st), now = Date.now();
  game.chests = (def.chests || []).filter(c => !(bc.ch[c.id] > now)).map(c => { delete st.chests[c.id]; delete (st.chestFree || {})[c.id]; return { ...c, guards: null }; });
  // quái: 6 thường + 2 tinh anh + boss
  const lv = bcLevel(game, m), S = def.spots, es = [];
  ['m1', 'm2', 'm3', 'm4', 'm5', 'm6'].forEach((k, i) => es.push(spawnAt(game, m.mob[i % m.mob.length], S[k][0], S[k][1], lv)));
  es.push(spawnAt(game, m.elite, S.m7[0], S.m7[1], lv + 1), spawnAt(game, m.elite, S.m8[0], S.m8[1], lv + 1));
  if (!(P.bossDead && P.bossDead[id] > performance.now())) es.push(spawnAt(game, m.boss, S.boss[0], S.boss[1], lv + 1));
  game.enemies = es;
  setBaseWeather(m.weather, 0.4);
  sc.setZoom((def.zoom || 1) * (game.zoomMul || 1)); sc.snap(q);
  P.map = id; P.respawn = 6; P.inPortal = 'start';
  bus.emit('music', 'boss'); pfx('portal_open', q.x, q.y + 10, { s: 1.2, world: true });
  game.inPortal = (def.portals.find(g => Math.hypot(g.x - q.x, g.y - q.y) < g.r) || {}).id || null;
}
export function bcPortal(game, g) {
  if (!game.pocket) return false;
  if (g.to === 'exit') { leaveBC(game); return true; }
  bus.emit('sfx', 'door'); loadBC(game, g.to, g.at || 'start'); return true;
}
export function leaveBC(game) {
  const P = game.pocket; if (!P) return;
  game.pocket = null; clearLoops();
  for (const k of KEEP) game[k] = P.stash[k];
  const def = game.scene.def;
  for (const [x, y, s] of def.fires || []) pfx('campfire', x, y, { loop: true, s: s || 1.4 });
  setBaseWeather(def.weather, def.weatherK || 0.7);
  game.scene.setZoom((def.zoom || 1) * (game.zoomMul || 1)); game.scene.snap(game.player);
  bus.emit('music', game.scene.id); save(game.state);
  toast(`Rời bí cảnh · hạ ${P.kills} quái.`, false);
}
// rơi trang bị xuống đất (bước qua để nhặt). Mỗi bản đồ ưu tiên một nhóm ô
function dropBC(game, e) {
  const m = mapOf(game.pocket.map), lv = bcLevel(game, m), boss = !!(e.d && e.d.boss), elite = !boss && e.bcType === m.elite;
  const n = boss ? 1 + (Math.random() < 0.6 ? 1 : 0) + (Math.random() < 0.25 ? 1 : 0) : Math.random() < (elite ? 0.3 : 0.08) ? 1 : 0;
  for (let i = 0; i < n; i++) {
    const slot = m.slots && Math.random() < 0.7 ? m.slots[Math.floor(Math.random() * m.slots.length)] : EQ_SLOTS[Math.floor(Math.random() * 6)][0];
    let q = rollQuality(lv + 1 + (boss ? 2 : elite ? 1 : 0), boss); if (boss) q = Math.max(q, 2);
    const t = Math.max(1, Math.min(12, lv + 1 + (Math.random() < 0.25 ? 1 : 0) - (Math.random() < 0.2 ? 1 : 0)));
    const v = eqVariant(q, t); game.items.push({ eq: { q: eqRarity(t, v), v, t, slot }, x: e.x + (Math.random() - 0.5) * 90, y: e.y + (Math.random() - 0.5) * 40, t: 0 });
  }
}
export function updateBC(game, dt) {
  const P = game.pocket; if (!P) return;
  P.t += dt; if (game.mode === 'dead') game.mode = 'play';
  const p = game.player, m = mapOf(P.map), st = game.state, bc = bcState(st);
  // gục ngã: hồi lại ở điểm vào bản đồ, không mất gì
  if (p.dead || p.hp <= 0) { p.dead = false; p.deadT = 0; p.hp = Math.round(p.maxHp * 0.6); const s = game.scene.def.spawn.start; p.x = s[0]; p.y = s[1]; p.invuln = 2; game.scene.snap(p); toast('Trọng thương · hồi phục ở điểm vào bản đồ.', false); }
  for (const e of game.enemies) if (e.dead && !e._bc) {
    e._bc = true; P.kills++; bc.kills = (bc.kills || 0) + 1; dropBC(game, e);
    if (e.d.boss) { P.bossDead = P.bossDead || {}; P.bossDead[P.map] = performance.now() + 90000; note(`Hạ ${e.d.name} · boss hồi sinh sau 90 giây`, m.col); }
  }
  // rương vừa mở: ghi thời gian mở lại, thêm một món trang bị
  for (const c of (game.scene.def.chests || [])) if (st.chests[c.id] && !(bc.ch[c.id] > Date.now())) { bc.ch[c.id] = Date.now() + 300000; delete st.chests[c.id]; dropBC(game, { x: c.x, y: c.y + 40, d: { boss: true }, bcType: '' }); }
  // quái hồi sinh: giữ ~8 con, sinh xa Tạ Diệm
  P.respawn -= dt;
  const alive = game.enemies.filter(e => !e.dead && e.group === 'bc' && !e.d.boss).length;
  if (P.respawn <= 0 && alive < 8) {
    P.respawn = 4; const S = game.scene.def.spots, ks = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8'].filter(k => Math.hypot(S[k][0] - p.x, S[k][1] - p.y) > 380);
    if (ks.length) { const k = ks[Math.floor(Math.random() * ks.length)], lv = bcLevel(game, m), elite = Math.random() < 0.18; game.enemies.push(spawnAt(game, elite ? m.elite : m.mob[Math.floor(Math.random() * m.mob.length)], S[k][0], S[k][1], lv + (elite ? 1 : 0))); pfx('dexp', S[k][0], S[k][1], { s: 0.4, world: true }); }
  }
  if (P.bossDead && P.bossDead[P.map] && P.bossDead[P.map] < performance.now() && !game.enemies.some(e => !e.dead && e.d.boss)) {
    delete P.bossDead[P.map]; const S = game.scene.def.spots, b = spawnAt(game, m.boss, S.boss[0], S.boss[1], bcLevel(game, m) + 1); game.enemies.push(b);
    toast(`${b.d.name} đã hồi sinh!`, false); pfx('g_rong', b.x, b.y - 40, { s: 1.1, world: true });
  }
}
export function drawBCHud(ctx, game) {
  const P = game.pocket; if (!P) return; const m = mapOf(P.map);
  ctx.fillStyle = 'rgba(10,6,4,0.6)'; ctx.beginPath(); ctx.roundRect(W / 2 - 200, 10, 400, 46, 10); ctx.fill(); ctx.strokeStyle = `rgba(${m.col.join(',')},0.8)`; ctx.lineWidth = 1.5; ctx.stroke();
  text(ctx, `Bí cảnh · ${m.name} (${m.el})`, W / 2, 30, 16, `rgb(${m.col.join(',')})`, { align: 'center', bold: true });
  text(ctx, `Quái cấp ${bcLevel(game, m)} · đã hạ ${P.kills} · rơi nhiều: ${m.slots ? m.slots.map(s => EQ_SLOTS.find(x => x[0] === s)[1]).join(', ') : 'mọi ô'}`, W / 2, 48, 12, INK, { align: 'center', max: 390 });
  button(ctx, 'Rời bí cảnh', W / 2 + 208, 14, 110, 38, () => leaveBC(game), { size: 13 });
  // nhãn cổng dịch chuyển
  for (const g of game.scene.def.portals || []) { const [sx, sy] = game.scene.toScreen(g.x, g.y - 120); if (sx < -80 || sx > W + 80 || sy < -40 || sy > H + 40) continue;
    const tm = BC_MAPS.find(x => x.id === g.to), col = tm ? `rgb(${tm.col.join(',')})` : '#ffe7a8'; ctx.font = `bold 14px ${FONT}`; const w = ctx.measureText(g.label).width + 20;
    ctx.fillStyle = 'rgba(10,6,4,0.7)'; ctx.beginPath(); ctx.roundRect(sx - w / 2, sy - 18, w, 24, 8); ctx.fill(); text(ctx, (g.to === 'exit' ? '⇦ ' : '⇨ ') + g.label, sx, sy, 14, col, { align: 'center', bold: true }); }
}
// bảng chọn bí cảnh (trong tab Thiên Kiêu)
export function drawBCPanel(ctx, game, x0, y0) {
  const st = game.state, bc = bcState(st);
  text(ctx, 'Bí cảnh Ngũ Hành', x0, y0 + 14, 22, INK, { bold: true });
  text(ctx, `Đánh quái hồi sinh liên tục, nhặt trang bị rơi dưới đất, rương mở lại sau 5 phút. Đã hạ tổng ${bc.kills || 0} quái.`, x0, y0 + 38, 13, DIM, { max: 860 });
  BC_MAPS.forEach((m, i) => {
    const x = x0 + (i % 3) * 290, y = y0 + 56 + Math.floor(i / 3) * 140, lv = bcLevel(game, m);
    ctx.fillStyle = 'rgba(30,24,18,0.7)'; ctx.beginPath(); ctx.roundRect(x, y, 280, 130, 10); ctx.fill(); ctx.strokeStyle = `rgba(${m.col.join(',')},0.7)`; ctx.lineWidth = 1.5; ctx.stroke();
    const im = assets.img['mm_' + m.id]; if (!im && assets.lazyUrl?.['mm_' + m.id]) assets.lazy('mm_' + m.id).catch(() => {}); if (im) { ctx.save(); ctx.beginPath(); ctx.roundRect(x + 6, y + 6, 110, 82, 6); ctx.clip(); ctx.drawImage(im, x + 6, y + 6, 110, 82); ctx.restore(); }
    text(ctx, m.name, x + 124, y + 24, 15, `rgb(${m.col.join(',')})`, { bold: true, max: 150 });
    text(ctx, `Hành ${m.el} · quái cấp ${lv}`, x + 124, y + 44, 12, INK, { max: 150 });
    text(ctx, `Boss: ${ENEMIES[m.boss].name}`, x + 124, y + 62, 11, DIM, { max: 150 });
    text(ctx, `Rơi: ${m.slots ? m.slots.map(s => EQ_SLOTS.find(q => q[0] === s)[1]).join(', ') : 'mọi ô'}`, x + 124, y + 80, 11, '#9fe6ff', { max: 150 });
    const can = !game.cutscene && !ui.dialog && !game.arena && !game.pocket && game.mode === 'play' && !game.player.dead && !game.enemies.some(e => !e.dead && !e.yielded && e.group !== 'rock');
    button(ctx, can ? 'Vào' : 'Đang bận', x + 8, y + 94, 264, 28, () => { if (can) enterBC(game, m.id); else toast('Đang giao chiến hoặc trong đoạn truyện, chưa vào được.', false); }, { primary: can, size: 13 });
  });
}
