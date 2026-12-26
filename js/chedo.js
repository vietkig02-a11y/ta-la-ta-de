// BA CHẾ ĐỘ CHIẾN ĐẤU MỚI (tham khảo các game hành động trên mạng), chạy như "khoảng không riêng" dùng chung khung game.arena (cờ cd):
//  1) Thủ Hộ Trận Nhãn   · thủ thành theo đợt (kiểu Wave Defense / Dungeon Defenders): giữ Linh Thạch Trận Nhãn qua 10 đợt, cứ 3 đợt một boss.
//  2) Chiến Trường Đoạt Ấn · chiếm cứ điểm (kiểu Arathi Basin / Dynasty Warriors chiếm doanh trại): 3 trận ấn, đứng gần để chiếm, ấn đang giữ cộng điểm, ai đủ 300 điểm thắng.
//  3) Luân Hồi Ảo Cảnh   · roguelike (kiểu Hades / Soulstone Survivors): ải nối ải, xong mỗi ải chọn 1 trong 3 phúc lành, quái mạnh dần, chết là hết lượt.
import { W, H, assets, bus } from './core.js?v=302278';
import { ENEMIES, ARENA, makeEquip, EQ_Q, eqName } from './data.js?v=302278';
import { Enemy, Player } from './entities.js?v=302278';
import { Scene } from './world.js?v=302278';
import { addText, addFx, pfx, fx, clearLoops, setBaseWeather, STATUS, applyStatus } from './combat.js?v=302278';
import { ui, button, toast, note, FONT } from './ui.js?v=302278';
import { save } from './quest.js?v=302278';
import { makeFoe, leaveArena, drawEqIcon } from './arena.js?v=302278';
import { initTDC, updateTDC, drawTDCHud, finishTDC } from './dienkich.js?v=302278';
const TDC_M = { id: 'tdc', name: 'Thiên Diện Diễn Cục', scene: 'cd_tdc', col: [255, 150, 200] };
import { dqMode, initDQ, tickDQ, drawDQHud, finishDQ } from './doiquyet.js?v=302278';
import { tach } from './olngu.js?v=302278';

const GOLD = '#d9b56a', INK = '#f3e9d2', DIM = '#b9ab8e';
function text(ctx, s, x, y, sz = 16, col = INK, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 4; ctx.fillText(s, x, y, o.max); ctx.shadowBlur = 0; ctx.textAlign = 'left'; }
const MOBS = ['bc_kim_binh', 'bc_moc_yeu', 'bc_thuy_quy', 'bc_hoa_linh', 'bc_tho_khoi'], ELITES = ['bc_kim_tuong', 'bc_thuy_tuong', 'bc_moc_tuong', 'bc_hoa_tuong', 'bc_tho_tuong'];
const rnd = a => a[Math.floor(Math.random() * a.length)];
export const CD_MODES = [
  { id: 'th', name: 'Thủ Hộ Trận Nhãn', scene: 'cd_th', col: [120, 200, 255], ref: 'Wave Defense / Dungeon Defenders', desc: 'Giữ Linh Thạch Trận Nhãn qua 10 đợt quái tràn vào từ 4 cổng. Cứ 3 đợt có một boss. Trận nhãn vỡ là thua.' },
  { id: 'dk', name: 'Chiến Trường Đoạt Ấn', scene: 'cd_dk', col: [255, 190, 110], ref: 'Arathi Basin / Dynasty Warriors', desc: 'Ba trận ấn trên chiến trường. Đứng gần để chiếm, ấn đang giữ cộng điểm mỗi giây, đứng trong ấn mình hồi máu. Quân địch liên tục kéo tới đoạt lại. Đủ 300 điểm thắng.' },
  { id: 'lh', name: 'Luân Hồi Ảo Cảnh', scene: 'cd_lh', col: [200, 130, 255], ref: 'Hades / Soulstone Survivors', desc: 'Ải nối ải không hồi kết. Xong mỗi ải chọn 1 trong 3 phúc lành; quái mỗi ải một mạnh, cứ 5 ải một boss. Gục là hết lượt, lưu kỉ lục.' },
];
const cdState = st => (st.cd = st.cd || { th: 0, dk: 0, lh: 0 });
function lvOf(game) { return Math.max(0, game.player.realmL ?? 0); }
function spawnMob(game, type, x, y, k = 1) {
  const d = ENEMIES[type]; if (!d) return null; d.realm = lvOf(game) + 1; globalThis.__tldPL = game.player.realmL;
  const e = new Enemy(type, x, y, 'arena'); e.st = 'chase'; e.maxHp = e.hp = Math.round(e.maxHp * k); e.cdMob = true; game.enemies.push(e); return e;
}
function spawnBoss(game, lv, x, y, hpK = 1) { const key = rnd(ARENA)[0]; const e = makeFoe(game, key, Math.max(1, Math.min(30, lv)), x, y); e.group = 'arena'; e.st = 'chase'; e.maxHp = e.hp = Math.round(e.maxHp * hpK); game.enemies.push(e); addText(x, y - 220, '【' + (e.d.name || key) + '】', '#ffd27a', 24); pfx('g_rong', x, y - 40, { s: 1.1, world: true }); return e; }
const S3 = (sc, k) => { const v = sc.def.spots[k]; return v ? [v[0], v[1]] : [sc.def.w / 2, sc.def.h / 2]; };

const KEEP = ['scene', 'player', 'npcs', 'enemies', 'allies', 'projectiles', 'eproj', 'chests', 'items', 'pzones', 'zones', 'camFocus', 'extras', 'crowd', 'spot', 'near', 'inPortal'];
export function startCD(game, id) {
  const st = game.state, M = id === 'tdc' ? TDC_M : id === 'dq' ? dqMode(st) : CD_MODES.find(m => m.id === id); if (!M) return;
  if (game.arena || game.pocket || game.cutscene || game.player.dead || game.mode !== 'play') return;
  const stash = {}; for (const k of KEEP) stash[k] = game[k]; stash.flagBoss = st.flags.boss_started;
  ui.panel = null; clearLoops();
  const sc = game.scene = new Scene(M.scene), def = sc.def, sp0 = def.spawn.start;
  const q = game.player = new Player(sp0[0], sp0[1], st); q.world = stash.player.world; q.soul = false; q.applySoul(false);
  q.atlas = stash.player.atlas; q.hp = q.maxHp; q.qi = q.maxQi; { const o = stash.player; if (o.hero) { q.hero = o.hero; q.heroId = o.heroId; q.fightAtlas = o.fightAtlas; q.atlas = o.atlas; } }
  Object.assign(game, { npcs: [], allies: [], projectiles: [], eproj: [], chests: [], items: [], pzones: [], zones: null, camFocus: null, extras: [], crowd: null, spot: null, near: null, inPortal: null, enemies: [] });
  setBaseWeather(def.weather, def.weatherK || 0.4); sc.setZoom((def.zoom || 1) * (game.zoomMul || 1)); sc.snap(q);
  st.flags.boss_started = true;
  const a = game.arena = { cd: id, M, t: 0, stash, phase: 'intro', pt: 2.4, name: M.name, e: null, lv: 1, score: 0 };
  if (id === 'th') { const c = S3(sc, 'core'); a.core = { x: c[0], y: c[1], hp: 1, wave: 0, next: 2 }; game.extras.push(coreActor(a)); }
  if (id === 'dk') { a.pts = ['p1', 'p2', 'p3'].map((k, i) => { const v = S3(sc, k); return { x: v[0], y: v[1], own: i === 0 ? 1 : i === 2 ? -1 : 0, cap: i === 0 ? 1 : i === 2 ? -1 : 0, name: ['Tả Ấn', 'Trung Ấn', 'Hữu Ấn'][i] }; }); a.my = 0; a.foe = 0; a.spawnT = 0; game.extras.push(dkActor(a)); }
  if (id === 'lh') { a.room = 0; a.buffs = []; a.curse = 0; a.choose = null; a.atk = 1; a.taken = 1; a.regen = 0; a.qiRegen = 0; a.revive = 0; }
  if (id === 'tdc') { initTDC(game, a); bus.emit('music', 'phong'); bus.emit('sfx', 'soul'); return; }
  if (id === 'dq') { a.pt = 1.6; initDQ(game, a); bus.emit('sfx', 'soul'); return; }
  bus.emit('music', 'boss'); bus.emit('sfx', 'soul');
}
globalThis.__startCD = (g, id) => startCD(g, id); globalThis.__leaveArena = g => leaveArena(g);

// ---------- Thủ Hộ Trận Nhãn ----------
function coreActor(a) { return { x: a.core.x, y: a.core.y, draw(ctx) {
  const c = a.core, t = performance.now() / 1000, k = 0.6 + 0.4 * Math.sin(t * 3);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(c.x, c.y - 70, 6, c.x, c.y - 70, 130); g.addColorStop(0, `rgba(120,200,255,${0.55 * k})`); g.addColorStop(1, 'rgba(120,200,255,0)'); ctx.fillStyle = g; ctx.fillRect(c.x - 140, c.y - 210, 280, 280);
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(c.x - 80, c.y + 60, 160, 12); ctx.fillStyle = c.hp > 0.35 ? '#7fd0ff' : '#ff7a6a'; ctx.fillRect(c.x - 79, c.y + 61, 158 * Math.max(0, c.hp), 10);
  ctx.restore(); } }; }
function updateTH(game, dt, a) {
  const c = a.core, sc = game.scene, P = game.player;
  const live = game.enemies.filter(e => !e.dead && !e.yielded);
  // quái kéo về trận nhãn khi Tạ Diệm ở xa, sát trận nhãn thì phá
  for (const e of live) { const dx = c.x - e.x, dy = c.y - e.y, L = Math.hypot(dx, dy) || 1, dp = Math.hypot(P.x - e.x, P.y - e.y);
    if (L < 110) { c.hp -= (e.d.boss ? 0.012 : 0.004) * dt * (1 + a.core.wave * 0.08); if (Math.random() < dt * 2) { addFx('shock', c.x, c.y - 40, { life: 0.3, R: 60, col: [255, 120, 120], world: true }); } }
    else if (dp > 320 && !(e.stagger > 0)) { e.move(dx / L, dy / L, (e.speed || 150) * 0.85, dt, sc); e.anim = 'walk'; e.stepAnim && e.stepAnim(dt); e.dir = Math.round(((Math.atan2(dy, dx) * 180 / Math.PI + 360 + 90) % 360) / 45) % 8; } }
  if (c.hp <= 0) { c.hp = 0; return finishCD(game, false, 'Trận nhãn vỡ nát'); }
  if (!live.length) { if (c.wave >= 10) return finishCD(game, true); c.next -= dt; if (c.next <= 0) {
    c.wave++; c.next = 3; const gates = ['g1', 'g2', 'g3', 'g4'].map(k => S3(sc, k)), n = 4 + c.wave * 2;
    for (let i = 0; i < n; i++) { const g = gates[i % 4]; spawnMob(game, i % 5 === 4 ? rnd(ELITES) : rnd(MOBS), g[0] + (Math.random() - 0.5) * 120, g[1] + (Math.random() - 0.5) * 80, 1 + c.wave * 0.12); }
    if (c.wave % 3 === 0) { const g = rnd(gates); spawnBoss(game, Math.min(30, 2 + c.wave * 2), g[0], g[1], 0.6); }
    toast(`Đợt ${c.wave}/10${c.wave % 3 === 0 ? ' · có boss!' : ''}`, false); bus.emit('sfx', 'soul'); } }
}
// ---------- Chiến Trường Đoạt Ấn ----------
function dkActor(a) { return { x: 0, y: -99999, draw(ctx) {
  for (const p of a.pts) { const own = p.cap > 0.999 ? 1 : p.cap < -0.999 ? -1 : 0, col = own > 0 ? '120,200,255' : own < 0 ? '255,110,100' : '220,210,170';
    ctx.save(); ctx.strokeStyle = `rgba(${col},0.9)`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(p.x, p.y, 150, 58, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = `rgba(${col},0.14)`; ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(p.x - 50, p.y - 150, 100, 10); ctx.fillStyle = p.cap >= 0 ? '#7fc8ff' : '#ff8a7a'; ctx.fillRect(p.x, p.y - 149, 49 * p.cap, 8);
    ctx.font = `bold 14px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = `rgb(${col})`; ctx.fillText(p.name, p.x, p.y - 156); ctx.restore(); } } }; }
function updateDK(game, dt, a) {
  const P = game.player, sc = game.scene, live = game.enemies.filter(e => !e.dead && !e.yielded);
  for (const p of a.pts) {
    const meIn = !P.dead && Math.hypot(P.x - p.x, (P.y - p.y) * 2.4) < 150, foes = live.filter(e => Math.hypot(e.x - p.x, (e.y - p.y) * 2.4) < 150).length;
    if (meIn && !foes) p.cap = Math.min(1, p.cap + dt / 4); else if (foes && !meIn) p.cap = Math.max(-1, p.cap - dt / 6 * Math.min(3, foes));
    if (meIn && p.cap > 0.999) { P.hp = Math.min(P.maxHp, P.hp + P.maxHp * 0.02 * dt); }
    if (p.cap > 0.999) a.my += dt * 2; else if (p.cap < -0.999) a.foe += dt * 2; }
  a.score = Math.floor(a.my);
  // quân địch: lính kéo từ thành trên tới ấn gần nhất không thuộc địch
  a.spawnT -= dt; if (a.spawnT <= 0 && live.length < 14) { a.spawnT = 6; const f = S3(sc, 'fort'); const n = 3 + Math.floor(a.t / 60);
    for (let i = 0; i < n; i++) spawnMob(game, i === 0 && Math.random() < 0.5 ? rnd(ELITES) : rnd(MOBS), f[0] + (Math.random() - 0.5) * 300, f[1] + Math.random() * 60, 1 + a.t / 240);
    if (!a.bossT || a.t > a.bossT) { a.bossT = a.t + 75; spawnBoss(game, 3 + Math.floor(a.t / 40), f[0], f[1] + 40, 0.5); } }
  for (const e of live) { if (Math.hypot(P.x - e.x, P.y - e.y) < 300 || e.stagger > 0) continue; const tg = a.pts.filter(p => p.cap > -0.999).sort((p, q) => Math.hypot(p.x - e.x, p.y - e.y) - Math.hypot(q.x - e.x, q.y - e.y))[0] || a.pts[1];
    const dx = tg.x - e.x, dy = tg.y - e.y, L = Math.hypot(dx, dy); if (L > 60) { e.move(dx / L, dy / L, (e.speed || 150) * 0.8, dt, sc); e.anim = 'walk'; e.stepAnim && e.stepAnim(dt); } }
  if (a.my >= 300) return finishCD(game, true); if (a.foe >= 300) return finishCD(game, false, 'Quân địch đủ 300 điểm');
}
// ---------- Luân Hồi Ảo Cảnh ----------
const BOONS = [
  { id: 'cong', name: 'Phá Quân', d: 'Công lực +20%', f: a => { a.atk *= 1.2; } },
  { id: 'thu', name: 'Kim Cương Thể', d: 'Nhận sát thương −12%', f: a => { a.taken *= 0.88; } },
  { id: 'hoi', name: 'Sinh Sinh Bất Tức', d: 'Hồi 40% khí huyết, thêm hồi 1%/giây', f: (a, P) => { P.hp = Math.min(P.maxHp, P.hp + P.maxHp * 0.4); a.regen += 0.01; } },
  { id: 'khi', name: 'Linh Tuyền', d: 'Đầy chân khí, hồi thêm 6 chân khí/giây', f: (a, P) => { P.qi = P.maxQi; a.qiRegen += 6; } },
  { id: 'cuong', name: 'Cuồng Ma', d: 'Công +35% nhưng nhận sát thương +15%', f: a => { a.atk *= 1.35; a.taken *= 1.15; } },
  { id: 'menh', name: 'Niết Bàn Trọng Sinh', d: 'Gục ngã sẽ hồi sinh một lần với 50% khí huyết', f: a => { a.revive++; } },
  { id: 'toan', name: 'Thiên Địa Đồng Thọ', d: 'Công +10%, nhận sát thương −6%, hồi 0,5%/giây', f: a => { a.atk *= 1.1; a.taken *= 0.94; a.regen += 0.005; } },
];
STATUS.lh_buff = { name: 'Phúc lành Luân Hồi', buff: true, col: [200, 130, 255], atk: 1, taken: 1, g: 'LH' };
function updateLH(game, dt, a) {
  const P = game.player, sc = game.scene, live = game.enemies.filter(e => !e.dead && !e.yielded);
  STATUS.lh_buff.atk = a.atk; STATUS.lh_buff.taken = a.taken; applyStatus(P, 'lh_buff', 0.6, { quiet: true });
  P.hp = Math.min(P.maxHp, P.hp + P.maxHp * a.regen * dt); P.qi = Math.min(P.maxQi, P.qi + a.qiRegen * dt);
  if (a.choose) return;
  if (!live.length) {
    if (a.room > 0 && !a.picked) { a.picked = true; const pool = BOONS.slice(); a.choose = [0, 1, 2].map(() => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]); return; }
    a.room++; a.picked = false; a.score = a.room; const ring = (i, n) => { const t = i / n * Math.PI * 2; const c = S3(sc, 'mid'); return [c[0] + Math.cos(t) * 760, c[1] + Math.sin(t) * 420]; };
    const n = 6 + a.room * 2, k = 1 + a.room * 0.15;
    for (let i = 0; i < n; i++) { const [x, y] = ring(i, n); const e = spawnMob(game, i % 4 === 3 ? rnd(ELITES) : rnd(MOBS), x, y, k); if (e) e.arK = 1 + a.room * 0.06; }
    if (a.room % 5 === 0) { const [x, y] = ring(0, 1); spawnBoss(game, Math.min(30, a.room + 2), x, y, 0.7); }
    toast(`Ải ${a.room}${a.room % 5 === 0 ? ' · boss' : ''} · quái mạnh hơn ${Math.round((k - 1) * 100)}%`, false);
  }
}
function pickBoon(game, b) { const a = game.arena; b.f(a, game.player); a.buffs.push(b.name); a.choose = null; note('Phúc lành: ' + b.name + ' · ' + b.d, [200, 130, 255]); bus.emit('sfx', 'upgrade'); }

export function updateCD(game, dt) {
  const a = game.arena; a.t += dt; if (game.mode === 'dead') game.mode = 'play';
  if (a.phase === 'intro') { a.pt -= dt; game.player.invuln = Math.max(game.player.invuln || 0, 0.1); if (a.pt <= 0) a.phase = 'fight'; return; }
  if (a.phase !== 'fight') return;
  game.enemies = game.enemies.filter(e => e.group === 'arena');
  const P = game.player;
  if ((P.dead || P.hp <= 0) && a.cd === 'dq') { finishDQ(game, 'dead'); P.dead = false; P.deadT = 0; P.hp = Math.round(P.maxHp * 0.3); return; }
  if ((P.dead || P.hp <= 0) && a.cd === 'tdc') { finishTDC(game, 'dead'); P.dead = false; P.deadT = 0; P.hp = Math.round(P.maxHp * 0.3); return; }
  if (P.dead || P.hp <= 0) { if (a.cd === 'lh' && a.revive > 0) { a.revive--; P.dead = false; P.deadT = 0; P.hp = Math.round(P.maxHp * 0.5); P.invuln = 2; addText(P.x, P.y - 180, 'Niết Bàn Trọng Sinh!', '#ffd27a', 26); return; }
    finishCD(game, false, 'Tạ Diệm gục ngã'); P.dead = false; P.deadT = 0; P.hp = Math.round(P.maxHp * 0.3); game.enemies = []; return; }
  if (a.cd === 'dq') tickDQ(game, dt, a); else if (a.cd === 'tdc') updateTDC(game, dt, a); else if (a.cd === 'th') updateTH(game, dt, a); else if (a.cd === 'dk') updateDK(game, dt, a); else updateLH(game, dt, a);
}
function finishCD(game, win, why) {
  const a = game.arena, st = game.state, S = cdState(st); if (a.phase === 'end') return;
  a.phase = 'end'; a.win = win; a.why = why; a.loot = [];
  const score = a.cd === 'th' ? a.core.wave - (win ? 0 : 1) : a.cd === 'dk' ? Math.floor(a.my) : a.room - 1;
  a.best = score > (S[a.cd] || 0); S[a.cd] = Math.max(S[a.cd] || 0, score);
  const f = a.cd === 'th' ? score : a.cd === 'dk' ? score / 30 : score; const rl = game.player.realmL ?? 0;
  if (f > 0) { const n = Math.min(4, 1 + Math.floor(f / 4)); for (let i = 0; i < n; i++) a.loot.push(makeEquip(st, Math.min(4, Math.floor(Math.random() * (1 + f / 4))), null, Math.max(1, Math.min(12, rl + 1))));
    st.eq.stone += a.stone = Math.ceil(f * 1.5); a.pts = Math.round(f * 0.3 * 100) / 100; st.points = Math.round((st.points + a.pts) * 1000) / 1000; }
  bus.emit('sfx', win ? 'upgrade' : 'hurt'); save(st);
}
export function drawCDHud(ctx, game) {
  const a = game.arena, M = a.M, c = M.col.join(',');
  if (a.cd === 'tdc') return drawTDCHud(ctx, game);
  if (a.cd === 'dq') return drawDQHud(ctx, game);
  if (a.phase === 'intro') { ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, H / 2 - 80, W, 160); text(ctx, M.name, W / 2, H / 2 - 10, 40, `rgb(${c})`, { align: 'center', bold: true }); text(ctx, M.desc, W / 2, H / 2 + 28, 15, INK, { align: 'center', max: W - 120 }); }
  if (a.phase !== 'end') {
    const s = a.cd === 'th' ? `Đợt ${a.core.wave}/10 · trận nhãn ${Math.round(a.core.hp * 100)}%` : a.cd === 'dk' ? `Ta ${Math.floor(a.my)} / 300 · Địch ${Math.floor(a.foe)} / 300` : `Ải ${a.room} · phúc lành: ${a.buffs.join(', ') || '—'}`;
    text(ctx, `${M.name} · ${s} · ${Math.floor(a.t / 60)}:${String(Math.floor(a.t % 60)).padStart(2, '0')}`, W / 2, H - 18, 14, GOLD, { align: 'center', bold: true, max: W - 300 });
    button(ctx, 'Rời chế độ', W - 130, H - 46, 116, 30, () => { if (a.phase !== 'end') finishCD(game, false, 'Tự rời'); }, { size: 12 });
    if (a.cd === 'lh' && a.choose) { ctx.fillStyle = 'rgba(8,5,12,0.72)'; ctx.fillRect(0, 0, W, H); text(ctx, `Vượt ải ${a.room} · chọn một phúc lành`, W / 2, 190, 30, '#e6c8ff', { align: 'center', bold: true });
      a.choose.forEach((b, i) => { const x = W / 2 - 390 + i * 270; ctx.fillStyle = 'rgba(40,20,60,0.92)'; ctx.beginPath(); ctx.roundRect(x, 240, 240, 220, 12); ctx.fill(); ctx.strokeStyle = '#c8a0ff'; ctx.lineWidth = 2; ctx.stroke();
        text(ctx, b.name, x + 120, 290, 22, '#ffd27a', { align: 'center', bold: true, max: 220 }); text(ctx, b.d, x + 120, 330, 14, INK, { align: 'center', max: 220 });
        button(ctx, 'Chọn', x + 60, 400, 120, 40, () => pickBoon(game, b), { primary: true, size: 16 }); }); }
    return; }
  ctx.fillStyle = 'rgba(8,5,6,0.72)'; ctx.fillRect(0, 0, W, H);
  const im = assets.img.ui_panel2 || assets.img.ui_b_0, x = W / 2 - 400, y = 130, w = 800, h = 450; if (im) ctx.drawImage(im, x, y, w, h);
  text(ctx, M.name, W / 2, y + 36, 18, '#5a2a12', { align: 'center', bold: true });
  text(ctx, a.win ? 'Thắng lợi!' : 'Kết thúc' + (a.why ? ' · ' + a.why : ''), W / 2, y + 120, 30, a.win ? '#ffd27a' : '#ff9a8a', { align: 'center', bold: true });
  const res = a.cd === 'th' ? `Giữ được ${a.core.wave - (a.win ? 0 : 1)}/10 đợt` : a.cd === 'dk' ? `Điểm ${Math.floor(a.my)} : ${Math.floor(a.foe)}` : `Vượt ${a.room - 1} ải · ${a.buffs.length} phúc lành`;
  text(ctx, `${res} · ${Math.round(a.t)} giây${a.best ? ' · KỈ LỤC MỚI' : ''}`, W / 2, y + 150, 15, INK, { align: 'center' });
  let yy = y + 190; for (const it of a.loot.slice(0, 4)) { const Q = EQ_Q[it.q]; drawEqIcon(ctx, it, W / 2 - 200, yy - 22, 34); text(ctx, `${eqName(it)} · cấp ${it.t} · ${Q.name} phẩm`, W / 2 - 156, yy + 2, 15, it.q ? Q.col : INK, { bold: true }); yy += 38; }
  if (a.stone) text(ctx, `Đá cường hóa +${a.stone} · Nguyên điểm +${a.pts}`, W / 2, yy + 6, 14, INK, { align: 'center' });
  button(ctx, 'Rời', W / 2 - 210, y + h - 86, 200, 42, () => leaveArena(game), { primary: true, size: 16 });
  button(ctx, 'Chơi lại', W / 2 + 10, y + h - 86, 200, 42, () => { const id = a.cd; leaveArena(game); startCD(game, id); }, { size: 16 });
}
export function drawCDPanel(ctx, game, x0, y0) {
  const st = game.state, S = cdState(st);
  text(ctx, 'Chế độ chiến đấu', x0, y0 + 14, 22, INK, { bold: true });
  text(ctx, 'Ba chế độ mới tham khảo các game hành động nổi tiếng. Mỗi chế độ có bản đồ riêng, lưu kỉ lục, thưởng theo thành tích.', x0, y0 + 38, 12, DIM, { max: 860 });
  const can = !game.cutscene && !ui.dialog && !game.duel && !game.arena && !game.pocket && game.mode === 'play' && !game.player.dead && !game.player.locked && !game.enemies.some(e => !e.dead && !e.yielded && e.group !== 'rock');
  CD_MODES.forEach((M, i) => { const x = x0 + i * 290, y = y0 + 56, c = M.col.join(',');
    ctx.fillStyle = 'rgba(30,24,18,0.78)'; ctx.beginPath(); ctx.roundRect(x, y, 280, 300, 10); ctx.fill(); ctx.strokeStyle = `rgba(${c},0.8)`; ctx.lineWidth = 2; ctx.stroke();
    const map = assets.img[game.scene && SC_ART[M.scene]]; if (map) { ctx.save(); ctx.beginPath(); ctx.roundRect(x + 8, y + 8, 264, 110, 8); ctx.clip(); ctx.drawImage(map, x + 8, y + 8, 264, 198); ctx.restore(); }
    text(ctx, M.name, x + 14, y + 144, 18, `rgb(${c})`, { bold: true, max: 252 });
    text(ctx, 'Tham khảo: ' + M.ref, x + 14, y + 164, 11, DIM, { max: 252 });
    let yy = y + 186; const words = tach(M.desc); let line = ''; ctx.font = `12px ${FONT}`;
    for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > 252 && line) { text(ctx, line, x + 14, yy, 12, INK); yy += 16; line = w; } else line = t; } if (line) { text(ctx, line, x + 14, yy, 12, INK); yy += 16; }
    text(ctx, 'Kỉ lục: ' + (M.id === 'th' ? `${S.th || 0}/10 đợt` : M.id === 'dk' ? `${S.dk || 0} điểm` : `${S.lh || 0} ải`), x + 14, y + 262, 13, GOLD, { bold: true });
    button(ctx, can ? 'Vào trận' : 'Đang giao chiến', x + 150, y + 248, 118, 34, () => { if (can) startCD(game, M.id); else toast('Đang có kẻ địch quanh đây.', false); }, { primary: can, size: 14 }); });
}
const SC_ART = { cd_th: 'mm_cd1', cd_dk: 'mm_cd2', cd_lh: 'mm_cd3' };
