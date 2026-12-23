// BOSS THẾ GIỚI: mỗi bản đồ lớn (hub) có một boss khổng lồ ngự ở góc xa cổng.
// Ngủ yên cho tới khi Tạ Diệm tới gần (không chặn đường đi nhiệm vụ); rời xa / bị cắt cảnh thì nó về hang và hồi đầy.
// Hạ được: trang bị, đá cường hóa, linh tài, nguyên điểm. Hồi sinh sau 15 phút.
import { bus } from './core.js?v=035317';
import { ENEMIES, REALM_RULE, makeEquip, eqName, EQ_Q } from './data.js?v=035317';
import { Enemy, HELL_SKILLS, BOSS_HP } from './entities.js?v=035317';
import { DIFF, addText, addFx, fx, pfx } from './combat.js?v=035317';
import { inWalk } from './world.js?v=035317';
import { ui, toast, note, FONT } from './ui.js?v=035317';
import { save } from './quest.js?v=035317';

// hub → boss (dùng model nhân vật sẵn có, phóng to) · hpK: hệ số máu so với boss thường · need: cờ mở khóa
export const WORLD_BOSS = {
  // Ma Tình Tông (thế giới chính) không có boss thế giới
  _matinh_off: { key: 'ar_olinhtien', name: 'Hắc Long Ma Quân · Ô Linh Tiên', hpK: 4, need: 'ch42_done' },
  gl_hub: { key: 'mm_thienngu', name: 'Huyết Y Ma Tôn · Thiên Ngũ', hpK: 3.5 },
  kp_hub: { key: 'ar_hoangdinhtien', name: 'Cự Lực Thần Quân · Hoàng Đình Tiên', hpK: 4 },
  dt_hub: { key: 'ar_diemmilinh', name: 'Huyết Tiên Ma Cơ · Diễm Mi Linh', hpK: 4 },
  bt_hub: { key: 'truongchichinh_b', name: 'Ngụy Tiên Thiên · Trương Chí Chính', hpK: 4 },
  ql_hub: { key: 'ar_danghongtran', name: 'Cực Lạc Ma Chủ · Đặng Hồng Trần', hpK: 4.2 },
  kd_hub: { key: 'hitammuoi_b', name: 'Thanh Nga Quỷ Mẫu · Hỉ Tam Muội', hpK: 4.2 },
  tl_hub: { key: 'lamphong_b', name: 'Tàn hồn Quỷ Vương · Lâm Phong', hpK: 3.5 },
  ct_hub: { key: 'tranhoang_b', name: 'Tu La Chiến Thần · Trần Hoàng', hpK: 4 },
  bq_hub: { key: 'klos_b', name: 'Sát Thần Kim Bài · Klos', hpK: 4 },
};
const RESPAWN = 15 * 60 * 1000, AGGRO = 430, LEASH = 1350, SCALE = 1.7;
const lairCache = {};

// hang ổ: ô đi được (BFS từ điểm vào), xa cổng / điểm vào / NPC nhất
function findLair(scene) {
  if (lairCache[scene.id]) return lairCache[scene.id];
  const def = scene.def, W = scene.w, H = scene.h, C = 40, nx = Math.floor(W / C), ny = Math.floor(H / C), R = 56;
  const free = (x, y) => {
    if (x < 80 || x > W - 80 || y < (def.minY || 260) + 40 || y > H - 60) return false;
    for (const [x1, y1, x2, y2] of def.blocks || []) if (x > x1 - R && x < x2 + R && y > y1 - R * 0.6 && y < y2 + R * 0.6) return false;
    for (const p of scene.props) if (p.col && Math.hypot((x - p.x) / (p.col.rx + R), (y - p.y + p.col.oy) / (p.col.ry + R * 0.6)) < 1) return false;
    return !def.walk || inWalk(def.walk, x, y);
  };
  const st = def.spawn.start, ok = new Uint8Array(nx * ny), seen = new Uint8Array(nx * ny), q = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) ok[j * nx + i] = free(i * C + C / 2, j * C + C / 2) ? 1 : 0;
  let si = Math.floor(st[0] / C), sj = Math.floor(st[1] / C), best = null;
  // điểm vào có thể nằm sát vật cản: lấy ô trống gần nhất
  if (!ok[sj * nx + si]) { let bd = 1e9; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (ok[j * nx + i]) { const d = (i - si) ** 2 + (j - sj) ** 2; if (d < bd) { bd = d; best = [i, j]; } } if (best) [si, sj] = best; }
  q.push(sj * nx + si); seen[sj * nx + si] = 1;
  const keep = [...(def.portals || []).map(g => [g.x, g.y]), ...Object.values(def.spawn), ...(def.npcs || []).map(n => [n.x, n.y])];
  let bestS = -1, pick = [st[0], st[1] - 300];
  while (q.length) {
    const c = q.shift(), i = c % nx, j = (c - i) / nx, x = i * C + C / 2, y = j * C + C / 2;
    // cần chỗ rộng: 8 ô quanh cũng đi được
    let roomy = true; for (let dj = -1; dj <= 1 && roomy; dj++) for (let di = -1; di <= 1; di++) { const k = (j + dj) * nx + i + di; if (!ok[k]) { roomy = false; break; } }
    if (roomy) { let m = 1e9; for (const [px, py] of keep) m = Math.min(m, Math.hypot(px - x, (py - y) * 1.3)); const s = Math.min(m, 900) - Math.hypot(x - W / 2, y - H / 2) * 0.05; if (s > bestS) { bestS = s; pick = [x, y]; } }
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nx || b >= ny) continue; const k = b * nx + a; if (ok[k] && !seen[k]) { seen[k] = 1; q.push(k); } }
  }
  return lairCache[scene.id] = pick;
}

function wbState(st) { return st.wb = st.wb || {}; }
export function wbAvailable(game, id) {
  const C = WORLD_BOSS[id], st = game.state; if (!C || !ENEMIES[C.key]) return false;
  if (C.need && !st.flags[C.need]) return false;
  const k = wbState(st)[id]; return !(k && Date.now() - k.t < RESPAWN);
}

function makeWB(game, id) {
  const C = WORLD_BOSS[id], [x, y] = findLair(game.scene), pL = Math.max(0, game.player.realmL ?? 0);
  globalThis.__tldPL = pL;
  const e = new Enemy(C.key, x, y, 'wb');
  e.maxHp = e.hp = Math.round(BOSS_HP.base * REALM_RULE.ehp ** pL * BOSS_HP.sup * C.hpK * BOSS_HP.diff[DIFF.i]);
  e.realmL = pL + 1; e.gearK = (e.gearK || 1) * 1.1;
  e.scale = (e.d.scale || 1) * SCALE; e.r = 48; e.reachK = 1.45; e.speedK = 0.92;
  e.ai.dodge *= 0.4; e.ai.guard = Math.min(0.35, (e.ai.guard || 0) + 0.08);
  e.skills.push(...HELL_SKILLS.slice(0, 2).map(k => ({ ...k, cd: k.cd * 1.2, dmg: Math.round(k.dmg * 1.2) })));
  e.dispName = C.name; e.wb = true; e.lair = [x, y]; e.st = 'idle'; e.dir = 0;
  e.shield = 0;
  return e;
}

function disengage(game, why) {
  const W = game.wb; if (!W || !W.on) return;
  W.on = false; game.enemies = game.enemies.filter(e => e !== W.e);
  game.state.flags.boss_started = W.prevStarted || false;
  W.e = makeWB(game, W.id);   // về hang, hồi đầy
  if (why) toast(why, false);
  bus.emit('music', game.scene.id);
}

export function updateWorldBoss(game, dt) {
  const sc = game.scene, id = sc && sc.id;
  if (!sc || game.arena || game.pocket || game.pvp || game.mode !== 'play') { if (game.wb && game.wb.scene !== id) game.wb = null; return; }
  if (!game.wb || game.wb.scene !== id) {
    game.wb = null;
    if (!wbAvailable(game, id)) return;
    game.wb = { scene: id, id, e: makeWB(game, id), on: false, told: false };
  }
  const W = game.wb, e = W.e, p = game.player, st = game.state;
  if (!W.told && !game.cutscene && !ui.dialog) { W.told = true; note(`Boss thế giới · ${WORLD_BOSS[id].name} đang ngự ở bản đồ này`, [255, 150, 120]); }
  if (W.done) return;
  const d = Math.hypot(p.x - e.lair[0], (p.y - e.lair[1]) * 1.2);
  const busy = game.cutscene || ui.dialog || p.locked || game.duel;
  if (!W.on) {
    // ngủ yên: thở, xoay nhìn quanh
    e.anim = 'walk'; e.frame = 0; e.dk = sc.def.depth ? sc.scaleAt(e.y) : 1; W.idleT = (W.idleT || 0) - dt; if (W.idleT <= 0) { W.idleT = 3 + Math.random() * 3; e.dir = (e.dir + (Math.random() < 0.5 ? 1 : 7)) % 8; }
    const others = game.enemies.some(x => !x.dead && !x.yielded && x !== e && x.group !== 'rock');
    if (!busy && !p.dead && !others && Math.hypot(p.x - e.x, (p.y - e.y) * 1.2) < AGGRO) {
      W.on = true; W.prevStarted = st.flags.boss_started; st.flags.boss_started = true;
      game.enemies.push(e); e.st = 'chase';
      addText(e.x, e.y - 260, `【${WORLD_BOSS[id].name}】`, '#ff9a7a', 30); fx.shake = 16; bus.emit('sfx', 'boss'); bus.emit('music', 'boss');
      pfx('g_rong', e.x, e.y - 60, { s: 1.6, world: true });
      toast('Boss thế giới thức tỉnh! Rời xa hang ổ thì nó sẽ quay về.', false);
    }
    return;
  }
  // đang giao chiến
  if (e.dead) {
    W.done = true; W.on = false; st.flags.boss_started = W.prevStarted || false;
    wbState(st)[id] = { t: Date.now(), n: ((wbState(st)[id] || {}).n || 0) + 1 };
    reward(game, id); bus.emit('music', sc.id); save(st);
    return;
  }
  if (!game.enemies.includes(e)) { if (busy) { disengage(game); return; } game.enemies.push(e); }
  st.flags.boss_started = true;
  if (busy) { disengage(game); return; }
  if (d > LEASH) { disengage(game, `${WORLD_BOSS[id].name} quay về hang ổ, khí huyết hồi đầy.`); return; }
  if (p.dead || p.hp <= 0) {
    p.dead = false; p.deadT = 0; p.hp = Math.round(p.maxHp * 0.3); p.invuln = 2.5;
    // đẩy Tạ Diệm ra khỏi hang
    const a = Math.atan2(p.y - e.lair[1], p.x - e.lair[0]); p.x = e.lair[0] + Math.cos(a) * (AGGRO + 260); p.y = e.lair[1] + Math.sin(a) * (AGGRO + 260); sc.collide(p); sc.snap(p);
    disengage(game, 'Bị đánh lui khỏi hang ổ boss thế giới. Còn 30% khí huyết.');
  }
}

function reward(game, id) {
  const st = game.state, rl = Math.max(0, game.player.realmL ?? 0), got = [];
  for (let i = 0; i < 2 + (Math.random() < 0.4 ? 1 : 0); i++) got.push(makeEquip(st, 3, null, Math.min(12, rl + 2)));
  const stone = 12 + rl * 3; st.eq = st.eq || {}; st.eq.stone = (st.eq.stone || 0) + stone;
  const pts = 30 + rl * 8; st.points = Math.round(((st.points || 0) + pts) * 1000) / 1000;
  st.dao = st.dao || { lv: {}, res: {}, keys: [null, null] }; st.dao.res = st.dao.res || {};
  const ids = ['co', 'hon', 'thu', 'thi', 'tran', 'dan', 'phu', 'kiem', 'huyet', 'co_van']; for (let i = 0; i < 10; i++) { const k = ids[Math.floor(Math.random() * ids.length)]; st.dao.res[k] = (st.dao.res[k] || 0) + 1; }
  toast(`Hạ boss thế giới ${WORLD_BOSS[id].name}! +${pts} nguyên điểm · +${stone} đá cường hóa · +10 linh tài`, true);
  for (const it of got) note(`Nhận trang bị: ${eqName(it)} · cấp ${it.t} · ${EQ_Q[it.q].name} phẩm${it.auto ? ' (túi đầy: đã phân giải)' : ''}`, EQ_Q[it.q].rgb || [255, 220, 150]);
  bus.emit('sfx', 'victory');
}

// boss đang ngủ: vẽ như một nhân vật trên bản đồ
export function wbActors(game) { const W = game.wb; return W && !W.on && !W.done && W.scene === (game.scene && game.scene.id) ? [W.e] : []; }

// nhãn trên đầu boss đang ngủ
export function drawWorldBossTag(ctx, game) {
  const W = game.wb; if (!W || W.on || W.done || W.scene !== game.scene.id || game.cutscene) return;
  const e = W.e, [sx, sy] = game.scene.toScreen(e.x, e.y - 175 * (e.scale || 1)), t = performance.now() / 1000;
  ctx.save(); ctx.font = `bold 16px ${FONT}`; ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 5;
  ctx.fillStyle = `rgba(255,${130 + 40 * Math.sin(t * 3)},110,1)`; ctx.fillText('☠ Boss thế giới', sx, sy - 20);
  ctx.fillStyle = '#ffe3c0'; ctx.fillText(WORLD_BOSS[W.id].name, sx, sy);
  ctx.font = `12px ${FONT}`; ctx.fillStyle = '#d9c8a8'; ctx.fillText(`${Math.round(e.maxHp).toLocaleString('vi-VN')} máu · tới gần để khiêu chiến`, sx, sy + 17);
  ctx.restore();
}
