// Cốt truyện chương 1–3: chạy đoạn phim theo file kịch bản assets/story/kich_ban.json.
// Lời thoại lấy nguyên từ file; code chỉ gắn hiệu ứng, di chuyển, âm thanh, lối chơi vào từng dòng theo mã dòng.
// Sửa chữ trong file JSON là game đổi theo; dòng mới thêm vào cũng tự hiện đúng thứ tự.
// Nguyên tắc: chỉ Tạ Diệm nhìn thấy Hệ thống, không nhân vật nào khác biết.
import { W, H, assets, bus, dir8 } from './core.js?v=711962';
import { ui, startDialog, toast, FONT } from './ui.js?v=711962';
import { atlases, NPC, Enemy, Ally } from './entities.js?v=711962';
import { fx, addFx, particle, pfx, pfxDir, fitS, damage, addText, setWeather, weather, petalBurst } from './combat.js?v=711962';
import { setFlag, save } from './quest.js?v=711962';
import { DIALOGUE, SCENES, ENEMIES, fmtPts, realmName, SPEAKERS, CHARACTERS, QUESTS } from './data.js?v=711962';
import { Scene, inWalk } from './world.js?v=711962';
import { runCutscene, drawCutsceneOverlay, stillShow, stillOff } from './cutscene.js?v=711962';

export const cine = { mode: null, t: 0, fade: 0, fadeTo: 0, fadeSp: 2, flash: 0, flashCol: '255,255,255', caption: null, capT: 0, realm: false, hearts: false, phone: false, actors: [], memScene: null };
let G = null, API = null, timers = [];
export function initStory(game, api) {
  G = game; API = api;
  bus.on('panel_open', onPanelOpen);
  bus.on('sys_fail', onSysFail);
  bus.on('cdc_up', onCdcUp);
  bus.on('nbc_up', onNbcUp);
  bus.on('cmtqt_up', onCmTqtUp);
  bus.on('tmcl_cast', n => { G.tmclN = (G.tmclN || 0) + 1; tmclWaiters.splice(0).forEach(r => r(n)); });
  bus.on('boss_phase', i => { if (G.boss && G.boss.type === 'ltt_boss') toast(i === 1 ? 'Long Tiểu Thiên: "Đại ca, nếm thử Thái Cực Âm Dương của đệ!"' : 'Long Tiểu Thiên hóa Hỏa Long Lân! Đòn đánh lan rộng, tránh khỏi vòng lửa!', false); });
  bus.on('cross_qh', () => { const st = G.state; if (st.flags.ch33_start || !st.flags.c32_cross) return; st.points = Math.round((st.points - 50) * 1000) / 1000; flag('ch33_start'); st.qh = st.qh || { realm: 3 }; save(st); });
}

const wait = s => new Promise(r => timers.push({ t: s, r }));
const say = lines => new Promise(r => startDialog(lines, r));
function fade(to, dur = 0.6) { cine.fadeTo = to; cine.fadeSp = Math.abs(to - cine.fade) / Math.max(0.01, dur); return wait(dur); }
function flash(col = '255,255,255', k = 1) { cine.flashCol = col; cine.flash = k; }
let lastCap = null;
function caption(t) { if (t === lastCap) return; lastCap = t; cine.caption = t; cine.capT = 0; }
const sfx = n => bus.emit('sfx', n);
const music = n => bus.emit('music', n);
const F = () => G.state.flags;
const flag = f => setFlag(G.state, f);

function scriptScene(id) { return assets.json.kichban.scenes.find(s => s.id === id); }

// chạy một cảnh trong file; trước/sau mỗi dòng có thể gắn hiệu ứng theo mã dòng.
// opts.from / opts.until: chỉ chạy một đoạn của cảnh. Dòng có trường points thì cộng/trừ nguyên điểm.
async function playScene(id, before = {}, after = {}, opts = {}) {
  const sc = scriptScene(id); if (!sc) return;
  // cảnh có phân cảnh dựng tay trong cutscenes.json (mọi chương, kể cả phần mở đầu): để bộ đạo diễn chạy, móc before/after giữ nguyên
  const cut = !opts.from && !opts.until && assets.json.cutscenes && assets.json.cutscenes.scenes && assets.json.cutscenes.scenes[id];
  if (cut) { if (sc.location) caption(sc.location); ui.skipScene = false; const st0 = stageOn(id); if (st0) stageExit(new Set(sc.lines.map(l => spkKey(l.speaker))));
    try { await runCutscene(cutH(before, async () => {}, after, st0), sc, cut); } finally { ui.skipScene = false; } return; }
  if (sc.location && !opts.from) caption(sc.location);
  let on = !opts.from;
  const stage = stageOn(id);
  if (stage && !opts.from) stageExit(new Set(sc.lines.map(l => spkKey(l.speaker))));
  // Bỏ qua: bỏ phần thoại còn lại của cảnh này (sự kiện gắn theo dòng vẫn chạy để cốt truyện không kẹt)
  ui.skipScene = false;
  try {
    for (const line of sc.lines) {
      if (line.id === opts.from) on = true;
      if (line.id === opts.until) return;
      if (!on || line.id.endsWith('_gp')) continue;
      if (before[line.id]) await before[line.id]();
      if (line.points) { G.state.points = Math.max(0, Math.round((G.state.points + line.points) * 1000) / 1000); if (line.points > 0) sfx('ding'); }
      if (!ui.skipScene) { if (stage) stageLine(line); await say([line]); }
      if (after[line.id]) await after[line.id]();
    }
  } finally { ui.skipScene = false; }
}

export function updateStory(dt) {
  cine.t += dt; cine.capT += dt;
  if (cine.fade !== cine.fadeTo) {
    const s = cine.fadeSp * dt;
    cine.fade = Math.abs(cine.fadeTo - cine.fade) <= s ? cine.fadeTo : cine.fade + Math.sign(cine.fadeTo - cine.fade) * s;
  }
  cine.flash = Math.max(0, cine.flash - dt * 1.8);
  for (const a of cine.actors) a.update(dt);
  const done = [];
  timers = timers.filter(t => { t.t -= dt; if (t.t <= 0) { done.push(t.r); return false; } return true; });
  done.forEach(r => r());
}

function lock(on) { G.cutscene = on; G.player.locked = on; if (on) G.storyStay = false; }
// ---------- DÀN CẢNH TỰ ĐỘNG (từ chương 60 · thế giới Thông Linh trở đi) ----------
// Nhân vật nào lên tiếng mà chưa có mặt thì bước vào khung hình (dùng tạm model cũ đã gán trong CHARACTERS),
// người nói quay sang người nghe, câu cảm thán thì ra điệu bộ, ai đứng xa thì bước lại gần; Tạ Diệm nhìn về phía người đang nói.
const STAGE_NO = new Set(['tadiem', 'narrator', 'quyam', 'thantu']);   // Thần Tú là Tạ Diệm dịch dung: chính là nhân vật người chơi
function stageOn(id) { const m = /^c(\d+)_/.exec(id); return !!(m && +m[1] >= 60); }
const spkKey = sp => (sp in SPEAKERS ? SPEAKERS[sp] : sp);
function stageFree(x, y) { const sc = G.scene, d = sc && sc.def; if (!d) return true; if (x < 60 || x > sc.w - 60 || y < (d.minY || 260) || y > sc.h - 30) return false; return !d.walk || inWalk(d.walk, x, y); }
function stageSpot(ax, ay) {
  const taken = G.npcs.filter(n => Math.hypot(n.x - ax, n.y - ay) < 400);
  for (const r of [190, 240, 300, 150, 360]) for (let i = 0; i < 12; i++) {
    const a = [0, Math.PI, 0.5, Math.PI - 0.5, -0.5, Math.PI + 0.5, 1.1, Math.PI - 1.1, -1.1, Math.PI + 1.1, 1.57, -1.57][i];
    const x = ax + Math.cos(a) * r, y = ay + Math.sin(a) * r * 0.55;
    if (stageFree(x, y) && !taken.some(n => Math.hypot(n.x - x, n.y - y) < 90)) return [x, y, a];
  }
  return [ax + 160, ay, 0];
}
// cảnh mới: ai không còn lời trong cảnh này thì rời khung hình
function stageExit(keep) {
  const p = G.player;
  for (const n of G.npcs.filter(q => q.stageAuto && !keep.has(q.def.id))) {
    const g = Math.atan2(n.y - p.y, n.x - p.x) || 0; n.target = [n.x + Math.cos(g) * 420, n.y + Math.sin(g) * 160, 240]; n.stageAuto = false; n.leaving = true;
    wait(1.6).then(() => drop(n));
  }
}
function stageLine(line) {
  if (!G.npcs || line.type === 'system' || line.type === 'sfx' || line.type === 'gameplay') return;
  const k = spkKey(line.speaker), p = G.player, lis = G.stageLast;
  if (k === 'tadiem') { if (line.type !== 'thought' && lis && G.npcs.includes(lis) && !p.hidden) p.dir = dir8(lis.x - p.x, lis.y - p.y); return; }
  if (!k || STAGE_NO.has(k) || line.type === 'narration' || !CHARACTERS[k]) return;
  if ((G.enemies || []).some(e => !e.dead && e.d && e.d.char === k)) return;   // đang là đối thủ trên sân
  let n = G.npcs.find(q => q.def && q.def.id === k && !q.hidden);
  const anc = G.camFocus || (p.hidden ? null : p) || p;
  if (!n) {
    const [x, y, a] = stageSpot(anc.x, anc.y);
    try { n = new NPC({ id: k, x: x + Math.cos(a) * 260, y: y + Math.sin(a) * 60, dir: 0 }); } catch (e) { return; }
    if (!n.atlas) return;
    n.stageAuto = true; n.label = ''; G.npcs.push(n); n.target = [x, y, 260];
    if (!stageFree(n.x, n.y)) { n.x = x; n.y = y; n.target = null; n.alpha = 1; }
  }
  // người nghe: người vừa nói trước đó (khác mình), không có thì là Tạ Diệm
  const to = lis && lis !== n && G.npcs.includes(lis) ? lis : p;
  if (!n.target && !n.down) {
    n.dir = dir8(to.x - n.x, to.y - n.y);
    const d = Math.hypot(to.x - n.x, (to.y - n.y) * 1.3);
    if (d > 300 && to === p && !p.hidden) { const g = Math.atan2(n.y - p.y, n.x - p.x); const tx = p.x + Math.cos(g) * 170, ty = p.y + Math.sin(g) * 90; if (stageFree(tx, ty)) n.target = [tx, ty, 200]; }
    // câu cảm thán / chất vấn: điệu bộ nhấn mạnh
    if (/[!?]/.test(line.text || '') && line.type !== 'thought' && n.atlas && n.atlas.m && n.atlas.m.anims && (n.atlas.m.anims.attack || n.atlas.m.anims.cast)) {
      const act = n.act = { anim: n.atlas.m.anims.cast && /\?/.test(line.text) ? 'cast' : (n.atlas.m.anims.attack ? 'attack' : 'cast'), t: 0, dur: 0.5 };
      const g = Math.atan2(to.y - n.y, to.x - n.x); n.kv = [Math.cos(g) * 70, Math.sin(g) * 40];
      wait(0.5).then(() => { if (n.act === act) { n.act = null; n.anim = 'walk'; n.frame = 0; } });
    }
  }
  if (!p.hidden && line.type !== 'thought' && !p.combo) p.dir = dir8(n.x - p.x, n.y - p.y);
  G.stageLast = n;
}
const stayHere = () => { G.storyStay = true; };
function npc(id, x, y, dir = 0, label = '') { const a = G.npcs.find(q => q.stageAuto && q.def && q.def.id === id); if (a) { a.stageAuto = false; a.x = x; a.y = y; a.dir = dir; a.target = null; a.act = null; a.label = label; return a; } const n = new NPC({ id, x, y, dir }); n.label = label; G.npcs.push(n); return n; }
function drop(...ns) { G.npcs = G.npcs.filter(n => !ns.includes(n)); if (ns.includes(G.stageLast)) G.stageLast = null; }

// ---------------- thân xác nằm trên giường ----------------
export function bodyOnBed() {
  const b = SCENES.phong.bed;
  // vẽ sau giường (y sắp xếp 702) nhưng ở trên mặt nệm; tự phóng to, không theo chiều sâu
  return { id: 'body', x: b.x, y: 702, noDepth: true, draw(ctx) {
    if (this.gone) return;
    atlases.tadiem.draw(ctx, 'fall', 2, 7, this.x, b.y, 2.3, { alpha: this.alpha ?? 1 });
  } };
}

// dựng lại trạng thái phòng khi tải cảnh (kể cả khi tải bản lưu giữa chừng)
export function setupRoom() {
  const f = F(), p = G.player;
  G.extras = [];
  G.scene.night = !!(f.beat_bullies && !f.ch3_go);
  if (!f.woke) {
    delete f.saw_body;
    G.extras.push(bodyOnBed());
    p.form = 'soul';
  } else {
    p.form = 'body';
    if (!f.system_on) { delete f.fell; p.weak = true; }
  }
}

// ================= CHƯƠNG 1 =================
export async function prologue() {
  lock(true); G.player.hidden = true;
  cine.mode = 'city'; cine.t0 = cine.t; cine.fade = 1; music('city');
  await fade(0, 1.2);
  await chapterCard('Chương 1', 'Phiền não của kẻ quá đẹp trai', true);
  await playScene('scene_01', {
    s01_001: async () => { cine.hearts = true; sfx('pop'); },
    s01_003: async () => { cine.phone = true; sfx('ding'); },
    s01_005: async () => { cine.phone = false; cine.hearts = false; cine.dusk = true; },
  });
  await playScene('scene_02', {
    s02_001: async () => { cine.mode = 'crash'; cine.t0 = cine.t; sfx('horn'); await wait(1.1); sfx('crash'); flash('255,255,255', 1.2); fx.shake = 18; },
    s02_002: async () => { cine.mode = 'void'; cine.t0 = cine.t; music('silence'); sfx('soul'); },
    s02_003: async () => { await fade(1, 0.5); cine.mode = 'world'; cine.t0 = cine.t; await fade(0, 0.8); },
  });
  await fade(1, 0.9);
  cine.mode = null; cine.dusk = false;
  flag('prologue_done'); save(G.state);
  G.player.hidden = false; G.player.form = 'soul'; music('phong');
  caption(SCENES.phong.name);
  await fade(0, 0.9);
  lock(false);
  toast('Đến gần người đang nằm trên giường.', false);
}

export async function soulMeetsBody() {
  const p = G.player, body = G.extras.find(e => e.id === 'body');
  lock(true); p.dir = 4;
  await playScene('scene_03', {
    s03_005: async () => { flash('120,220,255', 1); sfx('memory'); fx.shake = 6; },
  });
  flag('saw_body');

  // hồi ức nhuốm màu cũ
  await fade(1, 0.5);
  const mem = cine.memScene || (cine.memScene = new Scene('matinh'));
  mem.zoom = 1.15; mem.cam.x = 160; mem.cam.y = 1040;
  const td = new NPC({ id: 'tadiem', x: 300, y: 1380, dir: 6 }), tt = new NPC({ id: 'tantamtu', x: 240, y: 1330, dir: 6 });
  cine.actors = [td, tt]; cine.mode = 'memory';
  td.walkTo(900, 1380, 70); tt.walkTo(840, 1330, 70);
  await fade(0, 0.7);
  await playScene('scene_04', {
    s04_003: async () => { await fade(1, 0.5); cine.actors = []; cine.mode = 'memory_room'; body.alpha = 1; await fade(0, 0.6); },
    s04_004: async () => { await fade(1, 0.4); cine.mode = null; await fade(0, 0.5); },
  });

  // yêu nữ bước vào
  const door = SCENES.phong.portals[0];
  let tam, nhu;
  await playScene('scene_05', {
    s05_001: async () => {
      sfx('door'); p.x = 1250; p.y = 760; p.dir = 2;
      tam = npc('tantamtu', door.x - 30, door.y, 4); nhu = npc('nguyetnhu', door.x + 40, door.y + 5, 4);
      await Promise.all([tam.walkTo(820, 730, 150), nhu.walkTo(660, 790, 150)]);
      tam.dir = 4; nhu.dir = 5;
    },
    s05_010: async () => {
      sfx('soul');
      const x0 = p.x, y0 = p.y, bx = SCENES.phong.bed.x, by = 705;
      for (let i = 0; i <= 20; i++) { const k = i / 20; p.x = x0 + (bx - x0) * k; p.y = y0 + (by - y0) * k; p.soulAlpha = 1 - k; addFx('ring', p.x, p.y - 50, { color: '#9fe6ff', life: 0.3 }); await wait(0.035); }
      p.hidden = true; p.soulAlpha = 1; flash('120,220,255', 0.8);
    },
    s05_011: async () => { await tam.walkTo(900, 712, 200); tam.dir = 4; sfx('choke'); fx.shake = 10; flash('120,20,30', 0.5); },
    s05_014: async () => {
      body.gone = true; p.form = 'body'; p.hidden = false; p.x = 1010; p.y = 735; p.dir = 1;
      tam.x = 870; tam.y = 765; tam.dir = 6;
      sfx('thud'); fx.shake = 8; flash('255,255,255', 0.6);
    },
  });
  flag('woke'); save(G.state);

  // hai người rời phòng, nói chuyện ngoài sân
  await Promise.all([tam.walkTo(door.x - 20, door.y + 10, 150), nhu.walkTo(door.x + 20, door.y + 10, 150)]);
  drop(tam, nhu);
  sfx('door');
  cine.dim = 0.7;
  await playScene('scene_06');
  cine.dim = 0;

  // tìm đường sống (dừng trước dòng ngã xuống: dòng đó chạy khi người chơi bước đi)
  await playScene('scene_07', {
    s07_004: async () => { cine.realm = true; sfx('pop'); },
    s07_006: async () => { cine.realm = false; },
  }, {}, { until: 's07_009' });
  cine.realm = false;
  p.weak = true;
  lock(false);
  toast('Thân thể này yếu quá… thử đi ra cửa phòng.', false);
}

export async function fallAndSystem() {
  const p = G.player;
  lock(true);
  await playScene('scene_07', {
    s07_009: async () => {
      p.pose = { anim: 'fall', dir: p.dir, frame: 0 };
      for (let i = 0; i < 8; i++) { p.pose.frame = i; await wait(0.06); }
      sfx('thud'); fx.shake = 8;
    },
    s07_011: async () => {
      for (let i = 7; i >= 0; i--) { p.pose.frame = i; await wait(0.05); }
      p.pose = null;
    },
  }, {}, { from: 's07_009' });
  p.pose = null;
  flag('fell');
  await playScene('scene_08', {
    s08_003: async () => {
      sfx('memory'); flash('120,200,255', 1.2); fx.shake = 5;
      for (let i = 0; i < 4; i++) addFx('ring', p.x, p.y - 50, { color: '#8fd8ff', life: 0.6 + i * 0.15 });
    },
    s08_005: async () => { sfx('boot'); flash('255,230,150', 1); flag('system_on'); G.hudT = 0; },
  });
  flag('system_on'); p.weak = false; save(G.state);
  // chương 2 mở đầu: làm quen với bảng hệ thống
  await playScene('c2_01');
  lock(false);
  toast('Gọi trang chủ hệ thống: phím Tab.');
}

// ================= CHƯƠNG 2 =================
async function onPanelOpen(tab) {
  if (!G.state || !F().system_on || F().sys_open || tab !== 0) return;
  flag('sys_open');
  await playScene('c2_02');
  toast('Thử bấm + để cường hóa Cố Dương Công.', false);
}
async function onSysFail() {
  if (F().sys_try) return;
  flag('sys_try');
  await playScene('c2_03');
  ui.panel = null; save(G.state);
  toast('Ra ngoài đi dạo: đi xuống cửa phòng.', false);
}

// rời phòng: Nguyệt Như chặn ở cửa
export async function goOut() {
  bus.emit('sfx', 'door');
  API.loadScene('matinh', 'phong');
  const p = G.player; lock(true); p.dir = 0;
  const nn = npc('nguyetnhu', p.x - 70, p.y + 30, 6, 'Nguyệt Như');
  await playScene('c2_04', {
    c2_04_05: async () => { sfx('punch'); fx.shake = 8; flash('255,255,255', 0.35); },
    c2_04_10: async () => { sfx('thud'); fx.shake = 12; },
  });
  flag('went_out'); save(G.state);
  nn.followP = true;
  lock(false);
  toast('Đi dạo trong sân cùng Nguyệt Như.', false);
}

export async function meetSisters() {
  const p = G.player, cx = 1400, cy = 1000;
  lock(true);
  const sis = [npc('nudetu', cx - 40, cy - 20, 1), npc('nudetu', cx + 50, cy - 10, 1), npc('nudetu', cx + 10, cy + 30, 2)];
  await playScene('c2_05');
  flag('met_sisters');
  // ba tên đồng môn kéo tới
  const bully = [npc('lytamkim', 820, 1060, 6), npc('truongdainguu', 760, 1000, 6), npc('vuongnhima', 780, 1120, 6)];
  await Promise.all(bully.map((b, i) => b.walkTo(p.x - 240 + i * 10, p.y - 60 + i * 60, 160)));
  bully.forEach(b => b.dir = 6);
  await playScene('c2_06');
  drop(...bully);
  sis.forEach(s => s.walkTo(s.x + 260, s.y - 120, 120).then(() => drop(s)));
  const types = ['detu1', 'detu2', 'detu3'];
  G.bullies = bully.map((b, i) => { const e = new Enemy(types[i], b.x, b.y, 'bully'); e.onDeath = () => onBullyDown(); return e; });
  G.enemies.push(...G.bullies);
  lock(false);
  toast('Dạy dỗ ba tên đồng môn bằng quyền cước (J).', false);
}

async function onBullyDown() {
  if (G.bullies.some(b => !b.dead)) return;
  await wait(0.9);
  lock(true);
  await playScene('c2_07', {
    c2_07_07: async () => { caption('Sân đấu võ · sơn môn'); },
  });
  flag('beat_bullies');
  G.state.points = 2.012;
  toast(`Nguyên điểm hiện có: ${fmtPts(G.state.points)}`);
  await fade(1, 0.8);
  API.loadScene('phong', 'start');
  G.player.x = 1180; G.player.y = 760; G.player.dir = 2;
  caption('Đêm · phòng của Tần Tâm Từ');
  await fade(0, 0.8);
  await playScene('c2_08');
  lock(false); save(G.state);
}

async function onCdcUp(lv) {
  const p = G.player;
  for (let i = 0; i < 3; i++) addFx('ring', p.x, p.y - 50, { color: '#8fd8ff', life: 0.5 + i * 0.15 });
  sfx('upgrade'); flash('120,200,255', 0.5);
  if (lv === 1) { await playScene('c2_09'); return; }
  flag('cdc_2'); G.state.realm = 0; save(G.state);
  await playScene('c2_10', {
    c2_10_03: async () => { ui.panel = null; sfx('door'); },
  });
  await chapter3Night();
}

// ================= CHƯƠNG 3 =================
async function chapter3Night() {
  const p = G.player, door = SCENES.phong.portals[0];
  lock(true);
  const tam = npc('tantamtu', door.x, door.y, 4);
  await tam.walkTo(p.x - 120, p.y + 20, 170); tam.dir = 6; p.dir = 2;
  await playScene('c3_01', {
    c3_01_05: async () => { await fade(1, 0.8); G.scene.night = false; await wait(0.4); await fade(0, 0.8); },
  });
  await tam.walkTo(door.x, door.y + 10, 150); drop(tam);
  cine.dim = 0.72;
  await playScene('c3_02');
  cine.dim = 0;
  // mấy ngày sau
  await fade(1, 0.8);
  flag('ch3_go');
  API.loadScene('matinh', 'return');
  caption('Mấy ngày sau');
  await fade(0, 0.8);
  await playScene('c3_03', {
    c3_03_09: async () => { sfx('memory'); flash('120,200,255', 0.4); },
  });
  G.state.points = 10.012; save(G.state);
  lock(false);
  toast('Mảnh vỡ hệ thống ở Từ đường phía bắc.', false);
}

// ngoài tháp Từ đường (cảnh tuduong_ngoai): canh cửa, Diệp hộ pháp, bị đánh văng vào trong
export async function tuDuong() {
  const p = G.player, door = SCENES.tuduong_ngoai.door;
  lock(true); p.dir = 4;
  const guards = [npc('thuve', door.x - 75, door.y + 75, 0, ''), npc('thuve', door.x + 75, door.y + 75, 0, '')];
  let diep, tam;
  await playScene('c3_04', {
    c3_04_02: async () => { await walkP(door.x, door.y + 200); p.dir = 4; },
    c3_04_08: async () => { diep = npc('diephophap', 120, door.y + 260, 6, ''); await diep.walkTo(door.x - 200, door.y + 230, 150); diep.dir = 6; p.dir = 2; },
    c3_04_15: async () => { tam = npc('tantamtu', door.x + 40, 1835, 4, ''); tam.walkTo(door.x + 120, 1790, 110); },
    c3_04_17: async () => {
      await diep.walkTo(p.x - 70, p.y + 5, 460);
      sfx('crash'); fx.shake = 16; flash('255,240,200', 0.7);
      const x0 = p.x, y0 = p.y;
      for (let i = 0; i <= 12; i++) { const k = i / 12; p.x = x0 + (door.x - x0) * k; p.y = y0 + (door.y + 12 - y0) * k; await wait(0.02); }
      p.dir = 0;
    },
    c3_04_20: async () => { await tam.walkTo(door.x + 150, door.y + 240, 260); tam.dir = 2; },
  });
  drop(...guards, diep, tam);
  flag('in_tuduong'); save(G.state);
  await fade(1, 0.6);
  await tuDuongInside(true);
}

// bên trong Từ đường (cảnh tuduong_trong): tượng tổ sư, mảnh vỡ hệ thống, xuyên giới
export async function tuDuongInside(fromOutside) {
  if (!fromOutside) { lock(true); cine.fade = 1; }
  API.loadScene('tuduong_trong', 'start');
  const p = G.player; lock(true); p.dir = 4; music('silence');
  await fade(0, 0.8);
  await playScene('c3_05', {
    c3_05_03: async () => { await walkP(1150, 790); p.dir = 3; },
    c3_05_04: async () => { sfx('memory'); flash('255,230,160', 0.45); },
    c3_05_06: async () => {
      sfx('boot'); flash('150,220,255', 1.2); fx.shake = 6; G.state.sysLv = 1;
      for (let i = 0; i < 4; i++) addFx('ring', 836, 700, { color: '#8fd8ff', life: 0.6 + i * 0.15 });
    },
    c3_05_11: async () => { sfx('portal'); flash('255,255,255', 0.6); },
  });
  G.state.worlds = 1; flag('enter_vanson'); save(G.state);
  await chapter4();
}

// ================= CHƯƠNG 4 · VÂN SƠN =================
export async function chapter4() {
  lock(true);
  await fade(1, 0.7);
  cine.mode = 'vs_city'; cine.t0 = cine.t; music('vanson');
  API.loadScene('hydong', 'groom');
  let p = G.player; lock(true);
  await fade(0, 0.9);
  await playScene('c4_01', { c4_01_02: async () => { flash('120,200,255', 0.8); sfx('boot'); } });
  await fade(1, 0.6);
  cine.mode = null;
  p.x = 790; p.y = 345; p.dir = 4;
  const ltv = npc('latieuvan', 885, 345, 4), tc = npc('tathanhchu', 640, 360, 7);
  const chu = npc('chuhon', 1010, 380, 2), laphu = npc('laphu', 1070, 470, 3);
  const k1 = npc('khach', 560, 560, 6), k2 = npc('khach2', 1120, 600, 2);
  const g1 = npc('daituongquan', 470, 700, 5), g2 = npc('phunhan', 1210, 720, 3);
  [ltv, tc, chu, laphu, k1, k2, g1, g2].forEach(n => n.scale = 0.85);
  await fade(0, 0.8);
  let pu;
  await playScene('c4_02', {
    c4_02_01: async () => { p.dir = 0; sfx('pop'); },
    c4_02_07: async () => { ltv.dir = 2; fx.shake = 4; },
    c4_02_08: async () => { p.dir = 6; },
    c4_02_15: async () => { tc.dir = 0; },
  });
  await playScene('c4_03', {
    c4_03_01: async () => { pu = npc('phanuy', 836, 935, 4); sfx('door'); fx.shake = 4; [p, ltv, tc, chu, laphu, k1, k2, g1, g2].forEach(n => n.dir = 0); },
    c4_03_02: async () => { await pu.walkTo(836, 640, 120); },
    c4_03_03: async () => { await ltv.walkTo(900, 400, 200); ltv.dir = 0; },
    c4_03_08: async () => { sfx('kick'); await pu.walkTo(812, 430, 900); },
    c4_03_09: async () => {
      tc.x = 800; tc.y = 400; tc.dir = 0; sfx('palm'); fx.shake = 14; flash('255,215,120', 0.7);
      addFx('impact', 806, 350, { life: 0.5, gold: true, big: true, ang: Math.PI / 2 });
      await pu.walkTo(836, 640, 700); pu.dir = 4;
    },
  });
  // ký ức nguyên chủ: hỷ đường nhuốm màu cũ, không người
  const saved = G.npcs; await fade(1, 0.4); G.npcs = []; cine.mode = 'memory_room'; await fade(0, 0.5);
  await playScene('c4_04');
  await fade(1, 0.4); G.npcs = saved; cine.mode = null; await fade(0, 0.5);
  await playScene('c4_05', {
    c4_05_04: async () => { await pu.walkTo(836, 935, 200); drop(pu); },
    c4_05_09: async () => {
      tc.down = true; sfx('hurt'); fx.shake = 10; flash('150,10,20', 0.6);
      for (let i = 0; i < 3; i++) addFx('spark', tc.x + 20, tc.y - 40, { life: 0.4 });
    },
    c4_05_10: async () => { [k1, k2, chu].forEach(n => n.walkTo(tc.x + (n.x > tc.x ? 120 : -120), tc.y + 40, 220)); },
    c4_05_11: async () => { sfx('boot'); flash('120,200,255', 0.5); },
    c4_05_14: async () => { await walkP(tc.x + 70, tc.y + 10); p.dir = 2; },
  });
  flag('ch4_done'); save(G.state);
  toast('Nhiệm vụ thế giới: trong một tháng diệt trừ Phan Uy, cứu Tạ gia.');
  await wait(1.2);
  await chapter5();
}

// ================= CHƯƠNG 5 · NGỌC ĐIỆP =================
async function chapter5() {
  lock(true);
  await fade(1, 0.8);
  API.loadScene('taphu', 'study'); lock(true);
  const p = G.player; p.dir = 7;
  caption('Ngày hôm sau · Tạ phủ');
  await fade(0, 0.9);
  await chapterCard('Chương 5', 'Ngọc điệp');
  let gn;
  await playScene('c5_01', {
    c5_01_04: async () => { sfx('pop'); },
    c5_01_06: async () => { fx.shake = 6; },
    c5_01_07: async () => { gn = npc('gianhan', p.x + 260, p.y + 60, 2); sfx('door'); await gn.walkTo(p.x + 110, p.y + 20, 180); gn.dir = 2; },
    c5_01_09: async () => { await gn.walkTo(960, 1300, 200); drop(gn); },
  });
  flag('ch5_start'); G.refreshNpcs(); save(G.state);
  lock(false);
  toast('Đến chính đường gặp phụ thân.', false);
}

// vào chính đường: La lão gia đến thăm, lão cha giao ngọc điệp
export async function hallCh5() {
  if (G.cutscene) return;
  const p = G.player; lock(true);
  const tc = npc('tathanhchu', 760, 430, 0), lp = npc('laphu', 930, 450, 0);
  p.x = 836; p.y = 880; p.dir = 4;
  await walkP(836, 600);
  await playScene('c5_04', {
    c5_04_04: async () => { lp.dir = 2; },
    c5_04_06: async () => { tc.dir = 6; },
    c5_04_13: async () => { sfx('door'); },
    c5_04_14: async () => { tc.down = true; sfx('hurt'); fx.shake = 10; flash('150,10,20', 0.6); for (let i = 0; i < 3; i++) addFx('spark', tc.x + 20, tc.y - 40, { life: 0.4 }); },
    c5_04_15: async () => { await walkP(tc.x + 80, tc.y + 50); p.dir = 2; },
    c5_04_16: async () => { tc.down = false; tc.dir = 6; },
    c5_04_22: async () => { sfx('memory'); flash('255,255,255', 1.1); fx.shake = 5; for (let i = 0; i < 4; i++) addFx('ring', p.x, p.y - 60, { color: '#ffe7a8', life: 0.6 + i * 0.15 }); },
    c5_04_23: async () => { sfx('boot'); flash('120,200,255', 0.6); },
    c5_04_26: async () => { const st = G.state; st.learned['td.nbc'] = true; st.skills['td.nbc'] = 0; sfx('upgrade'); flash('255,230,160', 0.7); },
    c5_04_28: async () => { sfx('pop'); for (let i = 0; i < 6; i++) addFx('spark', p.x - 20, p.y - 70, { life: 0.4 }); },
    c5_04_29: async () => { tc.down = true; fx.shake = 8; sfx('hurt'); },
  }, {
    c5_04_11: async () => { await lp.walkTo(836, 935, 200); drop(lp); },
  });
  flag('ch5_done'); save(G.state);
  await chapter6(tc);
}

// ================= CHƯƠNG 6 · TIẾNG XẤU ĐỒN XA =================
async function chapter6() {
  lock(true);
  await fade(1, 0.7);
  G.npcs = []; cine.mode = 'vs_city'; cine.t0 = cine.t; music('vanson');
  await fade(0, 0.8);
  await chapterCard('Chương 6', 'Tiếng xấu đồn xa');
  await playScene('c6_01');
  await fade(1, 0.6); cine.mode = null;
  API.loadScene('taphu', 'hall'); lock(true);
  const p = G.player; p.dir = 0;
  const gn = npc('gianhan', 1060, 820, 2);
  caption('Mấy ngày sau · Tạ phủ');
  await fade(0, 0.8);
  await playScene('c6_02', {
    c6_02_05: async () => { const st = G.state; st.points = Math.max(st.points, 3.2); sfx('ding'); },
  });
  await gn.walkTo(760, 1060, 180); drop(gn);
  flag('c6_intro'); save(G.state);
  lock(false);
  toast('Mở trang chủ hệ thống (Tab → Kĩ năng) để thăng cấp Niết Bàn Chỉ.');
}

async function onNbcUp(lv) {
  if (lv === 1 && !F().c6_03) {
    lock(true); await wait(0.3);
    for (let i = 0; i < 3; i++) addFx('ring', G.player.x, G.player.y - 50, { color: '#9ff0b0', life: 0.5 + i * 0.15 });
    await playScene('c6_03');
    flag('c6_03'); save(G.state); lock(false);
    toast('Đến chính đường chữa thương cho phụ thân.', false);
  } else if (lv === 2) toast('Về chính đường gặp phụ thân.', false);
  else if (lv === 3 && F().c24_nbc && !F().c24_tk) ch24AfterNbc();
}

// tương tác với NPC có trường act
export async function storyAct(n) {
  const a = n.def.act, f = F();
  if (a === 'gossip') { lock(true); await playScene('c5_02'); lock(false); return; }
  if (a === 'gate') { lock(true); await playScene('c5_03'); lock(false); return; }
  if (a === 'father') {
    if (!f.nbc_1) return say(DIALOGUE[f.c6_intro ? 'need_nbc1' : 'father_rest']);
    if (!f.healed_father) return healFather(n);
    if (!f.nbc_2) return say(f.heard_tale ? DIALOGUE.need_nbc2 : [['tathanhchu', 'Hừ, ngày nào cũng đến chọc một cái... Thôi, mai lại tới.']]);
    return;
  }
  if (a === 'tale') { if (!f.heard_tale) return hearTale(n); return say(DIALOGUE.tale_again); }
  if (a === 'heal') return healRival(n);
  if (a === 'sellbook') return sellBook(n);
}

async function healFather(tc) {
  const p = G.player; lock(true);
  await walkP(tc.x + 90, tc.y + 60); p.dir = 3;
  let gn;
  await playScene('c6_04', {
    c6_04_05: async () => {
      sfx('heal'); flash('160,255,190', 0.5);
      for (let i = 0; i < 3; i++) addFx('ring', tc.x, tc.y - 50, { color: '#9ff0b0', life: 0.5 + i * 0.15 });
      addFx('heal', tc.x, tc.y - 10, { life: 0.8 });
    },
    c6_04_11: async () => { gn = npc('gianhan', 836, 935, 4); sfx('door'); await gn.walkTo(900, 640, 220); gn.dir = 3; },
  });
  if (gn) drop(gn);
  flag('healed_father'); save(G.state);
  await fade(1, 0.6); caption('Mấy ngày sau'); await fade(0, 0.6);
  lock(false);
  toast('Ra phố xem thiên hạ bàn tán gì (quán trà giữa thành).', false);
}

async function hearTale(ol) {
  const p = G.player; lock(true);
  await walkP(ol.x + 40, ol.y + 170); p.dir = 4;
  await playScene('c6_05', {
    c6_05_06: async () => { sfx('pop'); },
    c6_05_11: async () => {
      const st = G.state; st.points = Math.max(Math.round((st.points + 7) * 1000) / 1000, 10.2);
      sfx('ding'); flash('120,200,255', 0.4);
      for (let i = 0; i < 5; i++) addFx('ring', p.x, p.y - 60, { color: '#8fd8ff', life: 0.4 + i * 0.12 });
    },
  });
  flag('heard_tale'); save(G.state); lock(false);
  toast('Thăng Niết Bàn Chỉ lên LV2 (Tab) rồi về chính đường.', false);
}

// ================= CHƯƠNG 7 · DỤ RẮN KHỎI HANG =================
export async function hallCh7() {
  if (G.cutscene) return;
  const p = G.player; lock(true);
  const tc = G.npcs.find(n => n.def.act === 'father') || npc('tathanhchu', 836, 420, 0);
  p.x = 836; p.y = 880; p.dir = 4;
  await walkP(836, 560);
  await chapterCard('Chương 7', 'Dụ rắn khỏi hang');
  let qg, lp;
  await playScene('c7_01', {
    c7_01_06: async () => { flash('255,230,160', 0.6); for (let i = 0; i < 3; i++) addFx('ring', tc.x, tc.y - 60, { color: '#ffe7a8', life: 0.6 + i * 0.2 }); },
    c7_01_09: async () => { sfx('heal'); addFx('heal', tc.x, tc.y - 10, { life: 0.9 }); flash('160,255,190', 0.5); },
    c7_01_10: async () => { sfx('upgrade'); fx.shake = 6; addFx('impact', tc.x, tc.y - 60, { life: 0.5, gold: true, big: true, ang: 0 }); },
    c7_01_19: async () => { qg = npc('quangia', 836, 935, 4); sfx('door'); await qg.walkTo(760, 700, 260); qg.dir = 4; },
  });
  await playScene('c7_02', {
    c7_02_01: async () => { lp = npc('laphu', 836, 935, 4); await lp.walkTo(980, 620, 180); lp.dir = 2; drop(qg); },
    c7_02_03: async () => { sfx('palm'); fx.shake = 12; flash('255,215,120', 0.6); addFx('impact', p.x, p.y - 60, { life: 0.5, gold: true, big: true, ang: Math.PI / 2 }); await walkP(p.x - 40, p.y + 60, 600); },
  }, {
    c7_02_05: async () => { await lp.walkTo(836, 935, 200); drop(lp); },
  });
  flag('c7_plan'); G.refreshNpcs(); save(G.state);
  lock(false);
  toast('Ra phố: chữa thương cho 3 kẻ thù của Phan Uy bằng Niết Bàn Chỉ.', false);
}

async function healRival(n) {
  const st = G.state, k = n.def.key;
  if (st.recruited[k]) return say(DIALOGUE.heal_done);
  lock(true);
  await say(DIALOGUE['heal_' + k].slice(0, -1));
  sfx('heal'); flash('160,255,190', 0.5);
  for (let i = 0; i < 3; i++) addFx('ring', n.x, n.y - 40, { color: '#9ff0b0', life: 0.5 + i * 0.15 });
  addFx('heal', n.x, n.y - 10, { life: 0.8 });
  await wait(0.6); n.down = false; n.dir = G.player.x < n.x ? 2 : 6;
  await say(DIALOGUE['heal_' + k].slice(-1));
  st.recruited[k] = true; st.counts.rivals++; st.points = Math.round((st.points + 0.5) * 1000) / 1000; sfx('ding');
  if (st.counts.rivals >= 3) flag('rivals3');
  save(st); lock(false);
  if (st.counts.rivals < 3) toast(`Đã chữa thương ${st.counts.rivals}/3.`, false);
}

// đêm: La lão gia lén thả La Tiểu Vân ra khỏi thành
export async function chapter7Night() {
  if (G.cutscene) return;
  lock(true); flag('ch7_night');
  await fade(1, 0.8);
  G.scene.night = true; music('silence');
  const p = G.player; p.x = 700; p.y = 1700; p.dir = 5;
  const lp = npc('laphu', 980, 1560, 6), ltv = npc('latieuvan', 1060, 1540, 2);
  caption('Đêm · cổng thành Vân Sơn');
  G.scene.snap(p);
  await fade(0, 1.0);
  await playScene('c7_03', {
    c7_03_04: async () => { lp.dir = 6; ltv.dir = 2; },
  }, {
    c7_03_05: async () => { lp.walkTo(1460, 700, 160).then(() => drop(lp)); await ltv.walkTo(1500, 1300, 230); drop(ltv); },
  });
  save(G.state); lock(false); music('vanson');
  toast('Lén theo La Tiểu Vân tới rừng phía đông bắc thành.', false);
}

const HEROES = [['hoavanhung', -170, 40, 14], ['truongduong', 170, 30, 12], ['langoctuong', 120, -120, 12], ['giangho', -150, -110, 6], ['linhthanh', 0, 170, 6], ['giangho', 230, 130, 6]];

// rừng phía đông bắc: Phan Uy gặp lại La Tiểu Vân, lưới giăng sập xuống
export async function chapter7Forest() {
  if (G.cutscene) return;
  lock(true); flag('ch7_lure'); save(G.state);
  const R = SCENES.vanson.rung, p = G.player;
  await fade(1, 0.6);
  G.npcs = G.npcs.filter(n => !n.def.key); G.scene.night = false; music('vanson');
  p.x = R.x - 420; p.y = R.y + 180; G.camFocus = { x: R.x - 140, y: R.y + 60 }; G.scene.snap(G.camFocus);
  caption('Sáng hôm sau · rừng ngoài thành');
  await fade(0, 0.8);
  const pu = npc('phanuy', R.x, R.y, 1), ltv = npc('latieuvan', R.x - 90, R.y + 30, 6);
  await walkP(R.x - 250, R.y + 60);
  p.dir = 5;
  let tc;
  const heroes = [];
  await playScene('c7_04', {
    c7_04_01: async () => { ltv.dir = 6; pu.dir = 2; },
    c7_04_09: async () => { await walkP(R.x - 170, R.y + 50); p.dir = 5; pu.dir = 1; ltv.dir = 1; },
    c7_04_13: async () => { fx.shake = 6; },
    c7_04_14: async () => { await ltv.walkTo(R.x - 400, R.y - 160, 300); drop(ltv); },
    c7_04_15: async () => {
      sfx('kick'); await pu.walkTo(p.x + 70, p.y - 30, 900);
      tc = npc('tathanhchu', p.x + 40, p.y - 10, 5); sfx('palm'); fx.shake = 14; flash('255,215,120', 0.7);
      addFx('impact', p.x + 55, p.y - 70, { life: 0.5, gold: true, big: true, ang: 0 });
      await pu.walkTo(R.x, R.y, 600); pu.dir = 1;
    },
  });
  await chapterCard('Chương 8', 'Vây giết Phan Uy');
  await playScene('c8_01', {
    c8_01_01: async () => { const h = npc('hoavanhung', R.x + HEROES[0][1], R.y + HEROES[0][2], 6); heroes.push(h); sfx('boss'); fx.shake = 16; flash('255,180,90', 0.8); addFx('impact', h.x, h.y - 60, { life: 0.6, gold: true, big: true, ang: 0 }); },
    c8_01_04: async () => { const [id, dx, dy] = HEROES[1]; heroes.push(npc(id, R.x + dx, R.y + dy, 2)); sfx('pop'); },
    c8_01_05: async () => { const [id, dx, dy] = HEROES[2]; heroes.push(npc(id, R.x + dx, R.y + dy, 1)); sfx('pop'); },
    c8_01_06: async () => { for (const [id, dx, dy] of HEROES.slice(3)) heroes.push(npc(id, R.x + dx, R.y + dy, 4)); sfx('pop'); fx.shake = 5; },
    c8_01_08: async () => { pu.dir = 1; },
  });
  drop(pu, tc, ...heroes);
  G.camFocus = null;
  startBossFight();
}

function startBossFight() {
  const R = SCENES.vanson.rung, st = G.state;
  delete st.flags.pu_final;
  const boss = new Enemy('phanuy', R.x, R.y, 'boss');
  boss.onDeath = () => phanUyFinale(boss);
  boss.shield = 0;
  G.enemies.push(boss);
  G.allies = [new Ally(G.player.x + 40, G.player.y - 10, 'tathanhchu', 14), ...HEROES.map(([id, dx, dy, dmg]) => new Ally(R.x + dx, R.y + dy, id, dmg))];
  st.flags.boss_started = true; G.phase2 = true;
  music('boss'); sfx('boss');
  lock(false);
  toast('Cùng mọi người vây công Phan Uy!');
}

// Phan Uy kiệt sức: hết chương 8 ở Vân Sơn, hệ thống cưỡng chế đưa về
export async function phanUyFinale(boss) {
  const st = G.state;
  if (st.flags.pu_final) return;
  st.flags.pu_final = true;
  lock(true);
  G.enemies = G.enemies.filter(e => e !== boss);
  const pu = npc('phanuy', boss.x, boss.y, 0);
  G.player.dir = dir8(pu.x - G.player.x, pu.y - G.player.y);
  G.camFocus = { x: (pu.x + G.player.x) / 2, y: (pu.y + G.player.y) / 2 };
  music('silence');
  await wait(0.6);
  await playScene('c8_02', {
    c8_02_02: async () => { st.points = Math.max(st.points, 25.012); sfx('ding'); },
    c8_02_03: async () => { sfx('fail'); },
    c8_02_11: async () => { fx.shake = 10; sfx('boss'); flash('150,10,20', 0.5); },
    c8_02_12: async () => { sfx('palm'); fx.shake = 16; flash('255,215,120', 0.9); addFx('impact', pu.x, pu.y - 60, { life: 0.6, gold: true, big: true, ang: Math.PI / 2 }); },
    c8_02_13: async () => { pu.down = true; await wait(0.6); },
    c8_02_14: async () => { flash('255,255,255', 1.2); fx.shake = 18; sfx('crash'); G.scene.night = true; },
    c8_02_16: async () => { flag('boss_dead'); sfx('victory'); save(st); },
    c8_02_17: async () => { st.points = Math.round((st.points + 5) * 1000) / 1000; sfx('ding'); },
    c8_02_18: async () => { sfx('portal'); flash('150,220,255', 0.8); },
  });
  flag('boss_dead'); save(st); G.camFocus = null;
  await returnToMain();
}

// ================= CHƯƠNG 8 · TỔ SƯ HIỂN LINH =================
async function returnToMain() {
  const st = G.state;
  lock(true);
  await fade(1, 0.8);
  G.allies = []; G.npcs = []; G.scene.night = false;
  API.loadScene('tuduong_trong', 'start'); lock(true);
  const p = G.player; p.x = 700; p.y = 760; p.dir = 0; music('silence');
  caption('Ma Tình Tông · Từ đường');
  await fade(0, 0.9);
  let tc;
  await playScene('c8_03', {
    c8_03_01: async () => { sfx('soul'); flash('150,220,255', 1); fx.shake = 10; for (let i = 0; i < 6; i++) addFx('spark', 836 + (i - 3) * 90, 640, { life: 0.5 }); },
    c8_03_03: async () => { sfx('door'); },
    c8_03_10: async () => { await walkP(836, 735); p.dir = 0; flash('255,240,200', 0.5); p.hidden = true; sfx('soul'); },
    c8_03_11: async () => { tc = npc('tongchu', 1230, 935, 4); sfx('door'); await tc.walkTo(1120, 770, 140); tc.dir = 2; },
    c8_03_13: async () => { sfx('boss'); fx.shake = 14; flash('255,120,40', 0.9); addFx('impact', 836, 690, { life: 0.6, gold: true, big: true, ang: -Math.PI / 2 }); },
    c8_03_14: async () => { for (let i = 0; i < 4; i++) addFx('ring', 836, 640, { color: '#ffe7a8', life: 0.7 + i * 0.2 }); sfx('memory'); },
    c8_03_20: async () => {
      sfx('heal'); flash('160,255,190', 0.8);
      for (let i = 0; i < 4; i++) addFx('ring', tc.x, tc.y - 50, { color: '#9ff0b0', life: 0.5 + i * 0.15 });
      addFx('heal', tc.x, tc.y - 10, { life: 0.9 });
    },
  });
  await wait(0.8);
  await fade(1, 0.9);
  p.hidden = false; drop(tc);
  flag('ch8_done'); flag('back_hub'); st.worlds = Math.max(st.worlds, 1);
  API.loadScene('matinh', 'tuduong'); lock(true);
  await fade(0, 0.8);
  await chapter10();
}

// ================= CHƯƠNG 10 · THU DANH SƠN LÃO MÃ PHU =================
// (chưa có ảnh chương 9: đoạn dẫn c9_bridge nối từ tổ đường sang chương 10)
async function chapter10() {
  lock(true);
  const p = G.player;
  if (G.scene.id !== 'matinh') { await fade(1, 0.6); API.loadScene('matinh', 'tuduong'); lock(true); await fade(0, 0.6); }
  await playScene('c9_bridge');
  await chapterCard('Chương 10', 'Thu Danh Sơn Lão Mã Phu');
  G.state.points = Math.max(G.state.points, 100.01245);
  await playScene('c10_01', { c10_01_01: async () => { sfx('boot'); } });
  flag('ch10_start'); G.refreshNpcs(); save(G.state);
  lock(false);
  toast('Nửa tháng sau: tìm người mua sách ở góc tây sơn môn.', false);
}

async function sellBook(n) {
  const p = G.player; lock(true);
  await walkP(n.x + 110, n.y + 10); p.dir = 6; n.dir = 2;
  let a, b;
  await playScene('c10_02', {
    c10_02_07: async () => { sfx('pop'); },
    c10_02_09: async () => { await fade(1, 0.5); a = npc('detu_a', 1000, 1180, 4); b = npc('detu_b', 1090, 1200, 4); drop(n); G.camFocus = { x: 1040, y: 1100 }; await fade(0, 0.5); },
  });
  flag('c10_sold'); save(G.state);
  // Tần Tâm Từ đọc được sách
  await fade(1, 0.7); G.camFocus = null; drop(a, b);
  API.loadScene('phong', 'start'); lock(true); G.player.hidden = true;
  const tt = npc('tantamtu', 1000, 780, 0), mh = npc('nhahoan_tt', 1180, 820, 2);
  caption('Nơi ở của Tần Tâm Từ');
  await fade(0, 0.7);
  await playScene('c10_03', {
    c10_03_02: async () => { fx.shake = 10; flash('255,120,120', 0.4); },
    c10_03_04: async () => { flash('200,40,80', 0.6); fx.shake = 6; },
  });
  await fade(1, 0.7); drop(tt, mh);
  API.loadScene('matinh', 'goc'); lock(true);
  await fade(0, 0.7);
  await playScene('c10_04', {
    c10_04_01: async () => { for (let i = 0; i < 6; i++) { sfx('ding'); G.state.points += 2; await wait(0.12); } },
    c10_04_06: async () => { for (let i = 0; i < 6; i++) { sfx('ding'); G.state.points += 1.5; await wait(0.12); } G.state.points = 120.10037; },
  });
  flag('c10_write'); G.refreshNpcs(); save(G.state);
  lock(false);
  toast('Đến chỗ ở của tông chủ (nhà lớn phía tây).', false);
}

export async function tongchuRoom() {
  if (G.cutscene) return;
  const f = F(), p = G.player;
  if (f.c10_write && !f.ch10_done) return chapter10Room();
}
async function chapter10Room() {
  const p = G.player; lock(true);
  const tc = npc('tongchu', 836, 700, 0);
  p.x = 836; p.y = 900; p.dir = 4;
  await walkP(900, 800);
  await playScene('c10_05', {
    c10_05_07: async () => { await fade(1, 0.6); caption('Một nén hương sau'); await wait(0.6); await fade(0, 0.6); },
    c10_05_08: async () => { sfx('heal'); flash('160,255,190', 0.5); for (let i = 0; i < 3; i++) addFx('ring', tc.x, tc.y - 60, { color: '#9ff0b0', life: 0.5 + i * 0.15 }); },
    c10_05_11: async () => { await walkP(1330, 760); p.dir = 3; sfx('pop'); },
    c10_05_12: async () => { tc.dir = 6; },
    c10_05_13: async () => { await walkP(960, 800); p.dir = 3; },
    c10_05_29: async () => { await walkP(836, 930); p.hidden = true; tc.dir = 0; },
  });
  p.hidden = false; flag('ch10_done'); save(G.state);
  await chapter11(tc);
}

// ================= CHƯƠNG 11 · MA TÌNH HUYỀN LỆNH =================
async function chapter11(tc) {
  const p = G.player;
  await fade(1, 0.6); p.x = 960; p.y = 800; p.dir = 3;
  await fade(0, 0.6);
  await chapterCard('Chương 11', 'Ma Tình Huyền Lệnh');
  await playScene('c11_01', { c11_01_02: async () => { sfx('fail'); } });
  await fade(1, 0.6); caption('Một tuần sau'); await wait(0.5); await fade(0, 0.6);
  await playScene('c11_02', {
    c11_02_01: async () => { fx.shake = 4; },
    c11_02_10: async () => { const st = G.state; st.learned['td.tqct'] = true; sfx('upgrade'); flash('255,230,160', 0.7); for (let i = 0; i < 4; i++) addFx('ring', p.x, p.y - 60, { color: '#ffe7a8', life: 0.6 + i * 0.15 }); },
    c11_02_22: async () => { sfx('pop'); flash('255,215,120', 0.5); addFx('impact', p.x, p.y - 80, { life: 0.5, gold: true, ang: 0 }); },
  });
  flag('c11_token'); save(G.state);
  await fade(1, 0.6); drop(tc);
  API.loadScene('matinh', 'tongchu'); lock(true);
  await fade(0, 0.6);
  await purpleBullies();
}

async function purpleBullies() {
  const p = G.player; lock(true);
  const ids = [['vuongcuong', 'dtim1'], ['litamkim', 'dtim2'], ['phandung', 'dtim3']];
  const ns = ids.map(([id], i) => npc(id, p.x + 220, p.y - 80 + i * 70, 6));
  await playScene('c11_03', {
    c11_03_10: async () => { await walkP(ns[0].x - 70, ns[0].y + 10); sfx('palm'); fx.shake = 8; addFx('impact', ns[0].x, ns[0].y - 70, { life: 0.4, gold: true, ang: 0 }); },
    c11_03_13: async () => { flash('255,215,120', 0.6); sfx('boss'); addFx('ring', p.x, p.y - 90, { color: '#ffd36b', life: 0.7 }); },
    c11_03_16: async () => { sfx('palm'); fx.shake = 10; },
  });
  drop(...ns);
  G.bullies = ns.map((n, i) => { const e = new Enemy(ids[i][1], n.x, n.y, 'bully'); e.onDeath = () => onPurpleDown(); return e; });
  G.enemies.push(...G.bullies);
  lock(false); music('boss');
  toast('Dạy dỗ ba đệ tử áo tím (J đánh, F đỡ bằng Thiên Quan Thủ).', false);
}
async function onPurpleDown() {
  if (G.bullies.some(b => !b.dead)) return;
  await wait(0.8); lock(true); music('silence');
  await playScene('c11_04', { c11_04_01: async () => { G.state.points = Math.round((G.state.points + 0.3) * 1000) / 1000; sfx('ding'); } });
  flag('ch11_done'); save(G.state);
  await chapterCard('Chương 12', 'Vụ án sách đen');
  lock(false); music('phong');
  toast('Về phòng Tần Tâm Từ (nhà phía đông) để thẩm vấn.', false);
}

// ================= CHƯƠNG 12 · VỤ ÁN SÁCH ĐEN =================
export async function phongCh12() {
  if (G.cutscene) return;
  const f = F(); if (!f.ch11_done || f.c12_1) return;
  const p = G.player; lock(true);
  const tt = npc('tantamtu', 1000, 760, 0), mh = npc('nhahoan_tt', 1240, 800, 2);
  await walkP(1150, 820); p.dir = 3;
  await playScene('c12_01', {
    c12_01_13: async () => { fx.shake = 10; flash('255,120,150', 0.5); },
    c12_01_14: async () => { sfx('pop'); flash('255,215,120', 0.5); },
  });
  flag('c12_1'); save(G.state);
  await fade(1, 0.7); drop(tt, mh);
  API.loadScene('matinh', 'return'); lock(true);
  const q = G.player;
  const tt2 = npc('tantamtu', q.x - 70, q.y + 10, 4);
  await fade(0, 0.7);
  const ids = [['longtuhai', 'dtim4'], ['tanluchop', 'dtim5'], ['detu_a', 'dtim2']];
  const ns = ids.map(([id], i) => npc(id, q.x + 240, q.y - 120 + i * 90, 6));
  await playScene('c12_02');
  drop(...ns, tt2);
  G.allies = [new Ally(q.x - 70, q.y + 10, 'tantamtu', 16)];
  G.bullies = ns.map((n, i) => { const e = new Enemy(ids[i][1], n.x, n.y, 'bully'); e.onDeath = () => onCh12Down(); return e; });
  G.enemies.push(...G.bullies);
  lock(false); music('boss');
  toast('Cùng Tần Tâm Từ trừng trị bọn chúng!', false);
}
async function onCh12Down() {
  if (G.bullies.some(b => !b.dead)) return;
  await wait(0.8); lock(true); music('silence');
  const p = G.player;
  G.allies = []; flag('c12_beat');
  await fade(1, 0.7);
  p.x = 1900; p.y = 1460; p.dir = 5;
  const tt = npc('tantamtu', 1980, 1450, 5);
  G.camFocus = { x: 2010, y: 1360 };
  caption('Chỗ ở của Diệp hộ pháp');
  await fade(0, 0.7);
  let dh;
  await playScene('c12_03', {
    c12_03_05: async () => { dh = npc('diephophap', 2060, 1380, 0); sfx('door'); await dh.walkTo(2060, 1420, 120); },
    c12_03_06: async () => { tt.dir = 6; },
    c12_03_07: async () => {
      sfx('palm'); fx.shake = 12; flash('255,140,180', 0.6); addFx('impact', 2030, 1360, { life: 0.5, gold: true, big: true, ang: 0 });
      await Promise.all([tt.walkTo(2500, 1150, 420), dh.walkTo(2520, 1180, 400)]); drop(tt, dh);
    },
  });
  G.camFocus = null;
  flag('c12_diep'); G.refreshNpcs(); save(G.state);
  lock(false); music('phong');
  toast('Lẻn vào phòng Diệp hộ pháp.', false);
}
export async function diepRoom() {
  if (G.cutscene) return;
  const f = F(); if (!f.c12_diep || f.ch12_done) return;
  const p = G.player; lock(true);
  p.x = 836; p.y = 900; p.dir = 4;
  await walkP(836, 760);
  await playScene('c12_04', {
    c12_04_02: async () => { await walkP(480, 740); p.dir = 3; },
    c12_04_03: async () => { fx.shake = 6; sfx('door'); },
    c12_04_05: async () => { flash('120,200,255', 0.4); await walkP(1250, 740); p.dir = 5; },
    c12_04_09: async () => { flash('255,255,255', 0.9); sfx('memory'); fx.shake = 5; },
  });
  flag('ch12_done'); save(G.state);
  await chapter13();
}

// ================= CHƯƠNG 13 · PHE TÔNG CHỦ =================
async function chapter13() {
  lock(true);
  await fade(1, 0.7);
  API.loadScene('tongchu_phong', 'start'); lock(true);
  const p = G.player, tc = npc('tongchu', 836, 700, 0);
  p.x = 900; p.y = 800; p.dir = 3;
  await fade(0, 0.7);
  await chapterCard('Chương 13', 'Tiết y da rắn');
  await playScene('c13_01', {
    c13_01_01: async () => { sfx('pop'); },
    c13_01_09: async () => { fx.shake = 6; },
    c13_01_23: async () => { tc.dir = 6; },
    c13_01_24: async () => { tc.dir = 2; },
    c13_01_26: async () => { flash('255,230,160', 0.4); },
  });
  await walkP(836, 930); p.hidden = true;
  await playScene('c13_02', {}, {}, { until: 'c13_02_02' });
  flag('c13_1'); save(G.state);
  await fade(1, 0.7); drop(tc);
  API.loadScene('matinh', 'tongchu'); lock(true);
  await fade(0, 0.7);
  await playScene('c13_02', {}, {}, { from: 'c13_02_02' });
  flag('ch13_start'); save(G.state);
  await chapter13Readers();
}
async function chapter13Readers() {
  lock(true); flag('ch13_start');
  await fade(1, 0.7);
  if (G.scene.id !== 'matinh') { API.loadScene('matinh', 'cong'); lock(true); }
  const p = G.player; p.hidden = true;
  const a = npc('detu_a', 1160, 1150, 0), b = npc('detu_b', 1260, 1170, 0), c = npc('nudetu', 1050, 1190, 1);
  G.camFocus = { x: 1200, y: 1080 };
  caption('Vài ngày sau');
  await fade(0, 0.7);
  await playScene('c13_03', {
    c13_03_03: async () => { fx.shake = 8; sfx('fail'); },
    c13_03_06: async () => { fx.shake = 12; await Promise.all([a.walkTo(1700, 1000, 320), b.walkTo(1760, 1040, 320), c.walkTo(1650, 1060, 300)]); },
  });
  drop(a, b, c); G.camFocus = null; p.hidden = false;
  await fade(1, 0.7);
  API.loadScene('phong', 'start'); lock(true);
  await fade(0, 0.7);
  await playScene('c13_04', {
    c13_04_01: async () => { for (let i = 0; i < 12; i++) { sfx('ding'); G.state.points = Math.round((G.state.points + 5.55) * 1000) / 1000; await wait(0.09); } },
  });
  flag('c13_points'); save(G.state);
  lock(false);
  toast('Đến Vân Đài (cổng đá phía đông sơn môn) khổ luyện Thiên Quan Thủ.', false);
}
// Vân Đài: khổ luyện, rồi hội nghị tông môn
export async function vandaiCh13() {
  if (G.cutscene) return;
  const f = F(); if (!f.c13_points || f.ch13_done) return;
  const p = G.player; lock(true);
  await walkP(960, 760);
  await playScene('c13_05', {
    c13_05_02: async () => {
      for (let i = 0; i < 6; i++) { p.dir = [2, 6, 0, 4][i % 4]; sfx('palm'); addFx('impact', p.x + (i % 2 ? 40 : -40), p.y - 70, { life: 0.3, gold: true, ang: 0 }); fx.shake = 3; await wait(0.25); }
    },
  });
  await fade(1, 0.8); caption('Nhiều ngày sau'); await wait(0.6);
  API.loadScene('nghisu_dien', 'start'); lock(true);
  const q = G.player; q.x = 836; q.y = 730; q.dir = 4;
  const tc = npc('tongchu', 836, 560, 0);
  const olt = npc('olinhtien', 560, 670, 3), syn = npc('suyennhi', 640, 720, 2);
  const tla = npc('truonglao_a', 430, 700, 2), tlb = npc('truonglao_b', 1240, 690, 6);
  const da = npc('detu_a', 1120, 760, 5);
  await fade(0, 0.8);
  await playScene('c13_06', {
    c13_06_04: async () => { tc.dir = 1; },
    c13_06_11: async () => { tla.dir = 3; fx.shake = 5; },
    c13_06_13: async () => { tla.dir = 2; },
    c13_06_15: async () => { tc.dir = 0; fx.shake = 14; flash('120,60,160', 0.5); sfx('boss'); },
    c13_06_20: async () => { await syn.walkTo(720, 740, 120); syn.dir = 2; },
    c13_06_25: async () => { q.dir = 5; flash('255,230,160', 0.4); },
  });
  flag('ch13_done'); save(G.state);
  await chapterCard('Chương 14', 'Nhập môn Thiên Quan Thủ');
  await fade(1, 0.6); drop(tc, olt, syn, tla, tlb, da); await fade(0, 0.6);
  lock(false); music('phong');
  toast('Ba ngày nữa lên đài. Đến Vân Đài nhờ Tần Tâm Từ ra đòn luyện tập.', false);
}

// ================= CHƯƠNG 14 · NHẬP MÔN THIÊN QUAN THỦ =================
export async function vandaiCh14() {
  if (G.cutscene) return;
  const f = F(); if (!f.ch13_done || f.c14_go) return;
  const p = G.player; lock(true);
  const tt = npc('tantamtu', 900, 700, 0), mh = npc('nhahoan_tt', 1080, 720, 1);
  await walkP(960, 840); p.dir = 4;
  await playScene('c14_01', {
    c14_01_03: async () => { tt.dir = 0; },
    c14_01_15: async () => { sfx('pop'); addFx('ring', p.x, p.y - 70, { color: '#9ff0b0', life: 0.5 }); },
    c14_01_17: async () => { fx.shake = 8; flash('255,120,150', 0.4); },
  });
  await playScene('c14_02');
  drop(tt); flag('c14_go'); save(G.state);
  startSpar(mh);
}
function startSpar(mh) {
  const p = G.player;
  if (!mh) mh = npc('nhahoan_tt', 1080, 720, 1);
  G.sparMaid = mh;
  G.basicOnly = true;
  const e = new Enemy('ttt_train', 900, 700, 'spar'); e.onDeath = () => onSparDone();
  G.enemies = [e]; G.bullies = [e];
  lock(false); music('boss');
  toast('Luyện tập: chỉ quyền cước (J). Né bằng Space.', false);
}
async function onSparDone() {
  G.basicOnly = false;
  await wait(0.8); lock(true); music('silence');
  flag('c14_spar'); save(G.state);
  await fade(1, 0.7); G.enemies = []; if (G.sparMaid) drop(G.sparMaid); G.sparMaid = null;
  await chapter14Room();
}
async function chapter14Room() {
  lock(true);
  if (G.scene.id !== 'phong') { API.loadScene('phong', 'start'); lock(true); }
  const p = G.player, st = G.state;
  await fade(0, 0.7);
  await playScene('c14_03', {
    c14_03_02: async () => { st.tqt = Math.max(st.tqt || 0, 1); sfx('upgrade'); flash('255,230,160', 0.5); addFx('ring', p.x, p.y - 60, { color: '#ffe7a8', life: 0.6 }); },
    c14_03_05: async () => {
      st.points = Math.max(0, Math.round((st.points - 140) * 1000) / 1000); sfx('upgrade');
      for (let i = 0; i < 5; i++) { st.tqt = Math.min(6, (st.tqt || 1) + 1); flash('255,215,120', 0.5); addFx('ring', p.x, p.y - 60, { color: '#ffd36b', life: 0.5 + i * 0.1 }); fx.shake = 4 + i * 2; await wait(0.25); }
    },
    c14_03_06: async () => { fx.shake = 14; sfx('death'); },
  });
  await fade(1, 0.9); caption('Một đêm sau'); await wait(0.6); await fade(0, 0.9);
  await playScene('c14_04', {
    c14_04_06: async () => { fx.shake = 8; },
    c14_04_10: async () => { st.tqt = 6; const hp0 = p.maxHp; st.realm = Math.max(st.realm, 2); p.applySoul(false); toast(`Hậu Thiên tam trọng: khí huyết ${hp0} → ${p.maxHp}, công lực ×1.25 mỗi tầng.`); sfx('upgrade'); flash('255,240,190', 0.8); for (let i = 0; i < 4; i++) addFx('ring', p.x, p.y - 60, { color: '#ffe7a8', life: 0.6 + i * 0.15 }); },
  });
  flag('ch14_done'); save(G.state);
  await chapterCard('Chương 15', 'Một nén hương');
  lock(false); music('phong');
  toast('Ngày tỷ võ: lên Vân Đài.', false);
}

// ================= CHƯƠNG 15 · MỘT NÉN HƯƠNG =================
const DUEL_T = 48;
function crowd() {
  // khán giả quanh võ đài
  return [npc('tongchu', 760, 600, 0), npc('tantamtu', 860, 610, 0), npc('nhahoan_tt', 960, 620, 0),
    npc('olinhtien', 1240, 600, 0), npc('truonglao_a', 1340, 620, 0),
    npc('detu_a', 360, 760, 6), npc('detu_b', 380, 860, 6), npc('nudetu', 1560, 800, 2)];
}
export async function vandaiCh15() {
  if (G.cutscene) return;
  const f = F(); if (!f.ch14_done || f.c15_start) return;
  const p = G.player; lock(true);
  G.crowd = crowd();
  const syn = npc('suyennhi', 960, 700, 0);
  await walkP(960, 860); p.dir = 4;
  await playScene('c15_01', {
    c15_01_08: async () => { syn.dir = 0; },
  });
  drop(syn); flag('c15_start'); save(G.state);
  startDuel();
}
function startDuel() {
  if (!G.crowd || !G.crowd.length) G.crowd = crowd();
  const e = new Enemy('syn_duel', 960, 700, 'duel');
  G.enemies = [e]; G.noAttack = true;
  G.duel = { t: 0, stage: 0, e };
  G.player.onHurt = () => { const p = G.player; p.qi = Math.min(p.maxQi, p.qi + 7); if (G.state.tqt >= 6 && Math.random() < 0.35) addFx('ring', p.x, p.y - 60, { color: '#ffe7a8', life: 0.35 }); };
  lock(false); music('boss');
  toast('Trụ vững một nén hương: né bằng Space, hồi máu bằng Niết Bàn Chỉ (L).', false);
}
// gọi mỗi khung từ vòng lặp chính khi đang tỷ võ
export function updateDuel(dt) {
  const d = G.duel; if (!d || G.cutscene || G.player.dead) return;
  d.t += dt;
  if (d.stage === 0 && d.t > 14) { d.stage = 1; duelBeat('c15_02'); }
  else if (d.stage === 1 && d.t > 30) { d.stage = 2; duelBeat('c15_03'); }
  else if (d.stage === 2 && d.t >= DUEL_T) { d.stage = 3; duelEnd(); }
}
async function duelBeat(id) {
  lock(true);
  await playScene(id, {
    c15_02_07: async () => { fx.shake = 8; },
    c15_03_01: async () => { const p = G.player; flash('255,230,160', 0.7); for (let i = 0; i < 4; i++) addFx('ring', p.x, p.y - 70, { color: '#ffd36b', life: 0.7 + i * 0.2 }); sfx('upgrade'); },
    c15_03_08: async () => { fx.shake = 12; },
  });
  lock(false);
}
async function duelEnd() {
  lock(true); music('silence');
  const d = G.duel, p = G.player, e = d.e;
  e.st = 'idle'; G.enemies = [];
  const syn = npc('suyennhi', e.x, e.y, dir8(p.x - e.x, p.y - e.y));
  await playScene('c15_04', {
    c15_04_04: async () => { sfx('heal'); addFx('heal', syn.x, syn.y - 10, { life: 0.7 }); },
    c15_04_10: async () => { await syn.walkTo(420, 660, 260); drop(syn); },
  });
  await playScene('c15_05', {
    c15_05_01: async () => { fx.shake = 12; flash('60,120,90', 0.5); sfx('boss'); },
    c15_05_02: async () => { fx.shake = 10; flash('150,80,190', 0.5); },
  });
  G.duel = null; G.noAttack = false; G.player.onHurt = null;
  flag('ch15_done'); save(G.state);
  await chapter16();
}

// ================= CHƯƠNG 16 · DỤC TỶ TỶ =================
async function chapter16() {
  lock(true);
  const p = G.player, st = G.state;
  if (!G.crowd || !G.crowd.length) G.crowd = crowd();
  const [tc, tt, mh, olt] = G.crowd;
  await chapterCard('Chương 16', 'Dục tỷ tỷ');
  await playScene('c16_01', {
    c16_01_01: async () => { olt.dir = 6; },
    c16_01_07: async () => { for (let i = 0; i < 8; i++) { sfx('ding'); st.points = Math.round((st.points + 1.5) * 1000) / 1000; await wait(0.1); } },
    c16_01_10: async () => { tc.dir = 0; fx.shake = 4; },
  });
  await fade(1, 0.7); drop(...G.crowd); G.crowd = null;
  API.loadScene('tongchu_phong', 'start'); lock(true);
  const q = G.player, tc2 = npc('tongchu', 836, 700, 0);
  q.x = 900; q.y = 800; q.dir = 3;
  await fade(0, 0.7);
  await playScene('c16_02', {
    c16_02_02: async () => { fx.shake = 12; flash('200,30,40', 0.5); tc2.down = true; sfx('hurt'); },
    c16_02_05: async () => {
      await walkP(870, 740); q.dir = 3; tc2.down = false;
      for (let i = 0; i < 3; i++) { sfx('heal'); addFx('heal', tc2.x, tc2.y - 10, { life: 0.7 }); addFx('ring', tc2.x, tc2.y - 60, { color: '#9ff0b0', life: 0.6 }); await wait(0.35); }
    },
    c16_02_08: async () => { fx.shake = 3; },
    c16_02_28: async () => { sfx('pop'); flash('255,215,120', 0.4); st.items = st.items || {}; st.items.tangkim = true; addFx('ring', q.x, q.y - 60, { color: '#ffd36b', life: 0.5 }); },
  });
  await walkP(836, 930); q.hidden = true;
  flag('c16_heal'); save(st);
  // Xà điện của Ô Linh Tiên
  await fade(1, 0.7); drop(tc2);
  API.loadScene('olt_dien', 'start'); lock(true); G.player.hidden = true;
  const o = npc('olinhtien', 836, 670, 0), d = npc('detu_olt', 660, 790, 1);
  G.camFocus = { x: 836, y: 640 };
  await fade(0, 0.7);
  await playScene('c16_03', {
    c16_03_03: async () => { o.dir = 0; fx.shake = 8; flash('60,200,120', 0.4); },
    c16_03_04: async () => { flash('40,180,110', 0.6); sfx('boss'); },
  });
  await fade(1, 0.7); drop(o, d); G.camFocus = null;
  API.loadScene('matinh', 'tongchu'); lock(true);
  flag('c16_1'); G.refreshNpcs(); save(st);
  await fade(0, 0.7);
  lock(false); music('phong');
  toast('Ra cổng sơn môn phía nam.', false);
}
// cổng sơn môn: đuổi đám đệ tử rồi dùng Chuyển đổi vạn giới
export async function gateCh16() {
  if (G.cutscene) return;
  const f = F(); if (!f.c16_1 || f.c16_go) return;
  const p = G.player, st = G.state; lock(true);
  const ns = [npc('dongmon', p.x + 120, p.y - 40, 6), npc('detu_a', p.x + 150, p.y + 30, 6), npc('detu_b', p.x - 130, p.y + 10, 2)];
  await playScene('c16_04', {
    c16_04_02: async () => { fx.shake = 6; await Promise.all(ns.map((n, i) => n.walkTo(n.x + (i === 2 ? -500 : 500), n.y + 120, 320))); drop(...ns); },
    c16_04_04: async () => { sfx('boot'); flash('120,200,255', 0.6); },
    c16_04_08: async () => { st.points = Math.max(0, Math.round((st.points - 18) * 1000) / 1000); pfx('portal_open', p.x, p.y + 10, { s: G.scene.indoor ? 0.9 : 1.5 }); pfx('portal', p.x, p.y + 4, { s: G.scene.indoor ? 0.8 : 1.3, speed: 1 }); sfx('portal'); await wait(1.4); flash('255,255,255', 1); },
  });
  flag('c16_go'); st.worlds = Math.max(st.worlds || 0, 2);
  st.cm = st.cm || { tq: 2, tqt: 0 }; st.titles = st.titles || {}; st.titles.quochon = st.titles.quochon || 'locked';
  save(st);
  st.lb = 0; save(st);
  await lbRun();
}


// ======================= THẾ GIỚI LIÊN BANG · CHƯƠNG 17–23 (dựng lại) =======================
// Mỗi đoạn là một bước độc lập: tự dựng cảnh, NPC, kẻ địch rồi chạy. Tiến độ lưu ở st.lb (số bước đã xong).
// Gục ngã hay tải bản lưu đều chạy lại đúng bước đang dở. Mọi chỗ chờ đều là vòng hỏi trạng thái, không dựa vào callback.
const LB_ABORT = { lbAbort: true };
// đã xem đoạn mở màn của bước này chưa (gục ngã thì vào thẳng trận)
const lbSeen = k => G.state.lbIntro === k;
const lbSaw = k => { G.state.lbIntro = k; save(G.state); };
let lbTok = 0;
const lbAlive = tok => { if (tok !== lbTok) throw LB_ABORT; };
async function lbWait(tok, s) { await wait(s); lbAlive(tok); }
// chờ tới khi điều kiện đúng; chỉ xét khi đang chơi (không tính lúc mở bảng, thoại, gục)
async function lbUntil(tok, fn, step = 0.1, stay = true) { if (stay) stayHere(); else G.storyStay = false; G.waitPlayer = (G.waitPlayer || 0) + 1; try { for (;;) { await wait(step); lbAlive(tok); if (G.mode === 'play' && !G.cutscene && !G.arena && !G.pocket && fn()) return; } } finally { G.waitPlayer--; } }   // đang ở đấu trường: mạch truyện đứng yên
// RƯƠNG BÁU KHÔNG BỊ TRÓI BỞI KỊCH BẢN: rương chỉ hiện khi người chơi được thả tự do.
// Trước khi mạch truyện rời bản đồ còn rương chưa mở (cuối chương / chuyển cảnh), dừng lại cho tự do khám phá;
// mở hết rương hoặc bấm "Tiếp tục cốt truyện" thì đi tiếp.
async function chestBreak(tok) {
  if (!G.chests || !G.chests.length || G.arena || G.pocket || G.mode !== 'play' || G.state.flags.lb_skip_chest || G.skipChest) return;
  // màn hình đang tối (chuyển thế giới, vd. cuối đoạn mở đầu chương 17 vẫn đứng ở Ma Tình Tông): không dừng lại nhặt rương
  if (cine.fade > 0.5 || cine.fadeTo > 0.5 || cine.mode) return;   // vừa bỏ qua chương: không bắt nhặt rương
  const p = G.player, n0 = G.chests.length;
  p.hidden = false; G.camFocus = null; G.zones = null; G.enemies = G.enemies.filter(e => !e.dead && e.group === 'guard');
  lock(false); const fr = G.freeRoam = { n: n0, done: false };   // giữ tham chiếu riêng: bỏ qua/nhảy chương giữa chừng không làm lỗi vòng chờ mới
  toast(`Còn ${n0} rương báu trên bản đồ · tự do khám phá. Xong thì bấm "Tiếp tục cốt truyện" (Enter).`, false); sfx('ding');
  try { await lbUntil(tok, () => !G.chests.length || fr.done, 0.2); }
  finally { if (G.freeRoam === fr) G.freeRoam = null; }
  if (!G.chests.length) toast('Đã mở hết rương báu ở đây.', false);
}
// ĐI TRÊN BẢN ĐỒ LỚN: đầu mỗi bước truyện, nếu cảnh tiếp theo là bản đồ phụ của bản đồ lớn mà người chơi đang đứng
// (hay đang ở một bản đồ phụ khác của nó) thì phải tự đi qua bản đồ lớn tới cổng đó, không dịch chuyển thẳng.
let lbFresh = false;
async function hubTravel(tok, id) {
  const D = SCENES[id], H = D && D.hub, cur = G.scene && G.scene.id;
  if (!H || !cur || cur === id || !SCENES[H]) return;
  if (!(cur === H || (SCENES[cur] && SCENES[cur].hub === H))) return;   // vừa tới khu này (xuyên giới, chuyển arc): tới thẳng
  if (G.skipTravel != null && G.skipTravel === G.state.lb) return;
  const hub = SCENES[H], g = hub.portals.find(q => q.to === id); if (!g) return;
  const st = G.state; st.flags['hubgo_' + id] = true; st.flags['hub_' + H] = true;
  if (cur !== H) {
    if (cine.fade < 1) await fade(1, 0.45);
    lbAlive(tok); G.enemies = []; G.eproj = []; G.zones = null; G.camFocus = null;
    const back = hub.portals.find(q => q.to === cur), sk = hub.spawn['p_' + cur] ? 'p_' + cur : back && hub.spawn[back.id] ? back.id : 'start';
    API.loadScene(H, sk); G.player.hidden = false;
    await fade(0, 0.6); caption(hub.name);
  }
  G.zones = [{ x: g.x, y: g.y + 30, r: 95, label: g.label }];
  lock(false); toast('Đi tới ' + g.label + ' trên bản đồ.', false);
  await lbUntil(tok, () => G.scene.id === id, 0.1, false);
  G.zones = null; delete st.flags['hubgo_' + id];
}
async function lbScene(tok, id, spawn = 'start', o = {}) {
  if (lbFresh && !o.hidden) { lbFresh = false; await hubTravel(tok, id); }
  if (G.scene && G.scene.id !== id) await chestBreak(tok);
  if (cine.fade < 1) await fade(1, o.fadeOut ?? 0.5);
  lbAlive(tok);
  G.enemies = []; G.eproj = []; G.zones = null; G.bomb = null; G.camFocus = null; G.train = null; G.noAttack = false; G.barrier = null;
  API.loadScene(id, spawn); lock(true); G.skipChest = 0;
  const p = G.player; p.hidden = !!o.hidden;
  if (o.at) { p.x = o.at[0]; p.y = o.at[1]; }
  if (o.dir != null) p.dir = o.dir;
}
const lbIn = (d = 0.6) => fade(0, d);
// một đợt kẻ địch: trả về danh sách, đếm bằng polling (kẻ bị mất khi tải lại cảnh thì thêm lại)
function lbWave(list, pts = 0.6) {
  const st = G.state;
  const es = list.map(([t, x, y]) => { const e = new Enemy(t, x, y, 'wave'); e.onDeath = () => { st.points = Math.round((st.points + (t === 'lb_caitao' ? pts * 2 : pts)) * 1000) / 1000; sfx('ding'); }; return e; });
  if (es.some(e => e.d.boss)) st.flags.boss_started = true;
  G.enemies.push(...es); return es;
}
async function lbFight(tok, es, sceneId) {
  await lbUntil(tok, () => {
    if (G.scene.id !== sceneId) return false;
    for (const e of es) if (!e.dead && !G.enemies.includes(e)) G.enemies.push(e);
    if (es.some(e => e.d.boss && !e.dead)) G.state.flags.boss_started = true;
    return es.every(e => e.dead);
  }, 0.2);
}
const lbFlag = f => { flag(f); save(G.state); };

// đi trên bản đồ Hải Giác tới một nơi (thay cho chuyển cảnh thẳng)
async function lbTravel(tok, to, spawn, msg) {
  if (F()['trv_' + to]) return;
  await lbScene(tok, 'cm_map', spawn);
  const g = SCENES.cm_map.portals.find(q => q.id === to); G.state.flags['cmp_' + to] = true;
  await lbIn(0.7);
  caption('Hải Giác thành');
  G.zones = [{ x: g.x, y: g.y + 30, r: 90, label: g.label }];
  lock(false); toast(msg || ('Tới ' + g.label + '.'), false);
  await lbUntil(tok, () => G.scene.id === to, 0.1, false);
  G.zones = null; delete G.state.flags['cmp_' + to]; lbFlag('trv_' + to);
}
function QH_ZONE(tok, id) {
  const g = SCENES.qh_map.portals.find(q => q.id === id);
  G.zones = [{ x: g.x, y: g.y + 30, r: 90, label: g.label }];
}
globalThis.__tldLate = () => { const st = G.state; return !!st && (st.lb ?? 0) >= LB_IDX_KP; };
let LB_IDX_KP = 1e9;
const LB_STEPS = [
  // ---------- Chương 17 · Càn Minh đế quốc ----------
  async function c17_intro(tok) {
    lock(true); G.player.hidden = true;
    cine.mode = 'void'; cine.t0 = cine.t; music('silence'); sfx('soul');
    await lbWait(tok, 1.4);
    await fade(1, 0.5); cine.mode = 'still'; cine.still = 'cm_cang_bg'; cine.t0 = cine.t; await fade(0, 0.8);
    await chapterCard('Chương 17', 'Càn Minh đế quốc');
    await playScene('c17_01', {}, {}, { until: 'c17_01_06' });
    await fade(1, 0.5); cine.mode = null;
  },
  async function c17_quan(tok) {
    await lbScene(tok, 'cm_quan', 'start', { hidden: true });
    const nc = npc('nguyenchu_cm', 836, 760, 4), ct = npc('caitao', 836, 640, 0), ta = npc('thuongta', 1080, 680, 6);
    const ds = [npc('detu_tq', 560, 800, 1), npc('detu_tq2', 1120, 820, 7)];
    await lbIn();
    await playScene('c17_01', {
      c17_01_06: async () => { fx.shake = 6; },
      c17_01_08: async () => { sfx('palm'); fx.shake = 14; flash('255,240,200', 0.6); pfx('g_quyen', 836, 600, { s: 0.9, speed: 1.3 }); ct.down = true; await wait(0.5); stillShow('c17_canminh', { t: 12, zoom: [1.12, 1.0], pan: [[0.7, 0.4], [0.45, 0.5]] }); },
      c17_01_11: async () => { stillOff(); await wait(0.6); await Promise.race([ta.walkTo(1600, 900, 220), wait(2.5)]); drop(ta); ct.alpha = 0; },
      c17_01_13: async () => { flash('160,20,30', 0.4); nc.down = true; ds[0].walkTo(nc.x - 70, nc.y + 20, 200); ds[1].walkTo(nc.x + 70, nc.y + 20, 200); },
    }, {}, { from: 'c17_01_06' });
    lbAlive(tok);
  },
  async function c17_taphu(tok) {
    await lbScene(tok, 'cm_taphu', 'start', { hidden: true });
    caption('Ngày hôm sau · Tạ phủ');
    const nc = npc('nguyenchu_cm', 700, 720, 3), vd = npc('lieuvandao', 1240, 760, 2);
    await lbIn(0.7);
    let ta2;
    await playScene('c17_02', {
      c17_02_03: async () => { await Promise.race([vd.walkTo(820, 740, 140), wait(3)]); },
      c17_02_07: async () => { sfx('fail'); flash('120,200,90', 0.4); fx.shake = 6; nc.down = true; },
      c17_02_13: async () => { ta2 = npc('thuongta', 1400, 820, 6); sfx('door'); await Promise.race([ta2.walkTo(900, 780, 160), wait(3)]); },
      c17_02_15: async () => { fx.shake = 4; },
      c17_02_17: async () => { flash('255,255,255', 0.3); },
    }, {}, { from: 'c17_02_01' });
    lbAlive(tok);
  },
  async function c17_nguc(tok) {
    await lbScene(tok, 'cm_nguc', 'start', { hidden: true });
    const nc = npc('nguyenchu_cm', 760, 720, 0); nc.down = true;
    const vd = npc('lieuvandao', 980, 820, 7);
    await lbIn(0.8);
    await playScene('c17_03', {
      c17_03_04: async () => { vd.down = true; },
      c17_03_07: async () => { vd.down = false; fx.shake = 8; await Promise.race([vd.walkTo(1300, 960, 200), wait(2.5)]); drop(vd); },
      c17_03_11: async () => { nc.down = false; flash('200,0,0', 0.8); fx.shake = 10; sfx('death'); },
      c17_03_13: async () => { nc.down = true; await fade(1, 0.9); await wait(0.6); },
      c17_03_14: async () => { cine.mode = 'void'; cine.t0 = cine.t; sfx('soul'); await fade(0, 0.5); },
      c17_03_15: async () => { sfx('memory'); flash('150,220,255', 0.7); },
      c17_03_16: async () => { await fade(1, 0.4); cine.mode = null; drop(nc); const q = G.player; q.hidden = false; q.x = 760; q.y = 720; q.dir = 0; await fade(0, 0.6); },
    });
    lbAlive(tok); lbFlag('ch17_done');
  },
  // ---------- Chương 18 · Phá vây ----------
  async function c18_system(tok) {
    if (G.scene.id !== 'cm_nguc') { await lbScene(tok, 'cm_nguc', 'start', { at: [760, 720], dir: 0 }); await lbIn(); }
    const p = G.player, st = G.state; p.hidden = false;
    await chapterCard('Chương 18', 'Phá vây');
    await playScene('c18_01', {
      c18_01_01: async () => { await addPts(0.6, 6); },
      c18_01_05: async () => { p.hp = Math.min(p.maxHp, p.hp + 60); sfx('heal'); addFx('heal', p.x, p.y - 10, { life: 0.8 }); },
      c18_01_13: async () => { sfx('boot'); flash('150,220,255', 0.5); },
      c18_01_18: async () => { fx.shake = 8; },
    });
    lbAlive(tok); lbFlag('c18_sys');
    if (!F().tq_4) {
      lock(false);
      toast('Mở Hệ thống (Tab) · Kĩ năng: nâng Thần Quyền lên phá cách (LV4).', false);
      await lbUntil(tok, () => F().tq_4);
    }
  },
  async function c18_hostage(tok) {
    if (G.scene.id !== 'cm_nguc') { await lbScene(tok, 'cm_nguc', 'start', { at: [760, 720], dir: 0 }); await lbIn(); }
    lock(true); const p = G.player;
    await playScene('c18_02', {}, {}, { until: 'c18_02_03' });
    const vd = npc('lieuvandao', 1100, 900, 7), ta = npc('thuongta', 1220, 900, 7);
    sfx('door');
    await playScene('c18_02', {
      c18_02_05: async () => { await walkP(1060, 860); p.dir = 1; },
      c18_02_07: async () => { await walkP(1180, 880, 420); fx.shake = 12; sfx('palm'); flash('255,255,255', 0.4); ta.dir = 6; },
      c18_02_09: async () => { flash('255,60,60', 0.3); },
    }, {}, { from: 'c18_02_03' });
    lbAlive(tok); lbFlag('c18_escape');
  },
  async function c18_wave1(tok) {
    await lbScene(tok, 'cm_cang', 'start');
    const p = G.player;
    await lbIn(0.7);
    if (!lbSeen('c18_wave1')) { const ta = npc('thuongta', p.x + 60, p.y + 10, 6);
    await playScene('c18_03', {
      c18_03_01: async () => { sfx('gun'); fx.shake = 10; flash('255,40,40', 0.5); p.hp = Math.max(1, p.hp - 40); addFx('impact', p.x, p.y - 80, { life: 0.4, ang: 0 }); },
      c18_03_03: async () => { sfx('heal'); addFx('heal', p.x, p.y - 10, { life: 0.7 }); p.hp = Math.min(p.maxHp, p.hp + 30); },
      c18_03_04: async () => { await Promise.race([ta.walkTo(ta.x + 700, ta.y - 200, 300), wait(2.5)]); drop(ta); },
    });
    lbAlive(tok); lbSaw('c18_wave1'); }
    const es = lbWave([['lb_linh', 1150, 720], ['lb_linh', 1350, 800], ['lb_linh', 1250, 940], ['lb_linh', 760, 680], ['lb_linh', 900, 980]]);
    lock(false); music('boss');
    toast('Đánh lui lính liên bang. Chú ý vạch ngắm đỏ: né bằng Space.', false);
    await lbFight(tok, es, 'cm_cang');
    lbFlag('c18_wave');
  },
  async function c18_run(tok) {
    if (G.scene.id !== 'cm_cang') { await lbScene(tok, 'cm_cang', 'start'); await lbIn(); }
    lock(true); music('silence');
    const p = G.player;
    if (!lbSeen('c18_run')) { const ta = npc('thuongta', p.x + 260, p.y + 40, 6);
    let vd;
    await playScene('c18_04', {
      c18_04_04: async () => { await walkP(ta.x - 90, ta.y, 320); },
      c18_04_05: async () => { ta.walkTo(ta.x + 300, ta.y + 60, 260); },
      c18_04_06: async () => { vd = npc('lieuvandao', p.x + 110, p.y + 10, 6); flash('255,255,255', 0.5); sfx('palm'); fx.shake = 10; addFx('ring', vd.x, vd.y - 60, { color: '#cfe8ff', life: 0.5 }); },
      c18_04_09: async () => { sfx('palm'); fx.shake = 16; flash('255,240,200', 0.7); pfx('g_quyen', vd.x, vd.y - 60, { s: 0.9, speed: 1.3 }); vd.down = true; },
    }, {}, { until: 'c18_04_10' });
    drop(ta);
    await playScene('c18_04', {}, {}, { from: 'c18_04_10', until: 'c18_04_11' });
    if (vd) drop(vd);
    lbAlive(tok); lbSaw('c18_run'); }
    lbWave([['lb_caitao', 420, 780], ['lb_caitao', 620, 990], ['lb_linh', 900, 680], ['lb_linh', 720, 700], ['lb_linh', 1200, 980]]);
    const z = SCENES.cm_cang.escape;
    G.zones = [{ x: z.x, y: z.y, r: z.r, label: 'Nhảy xuống biển', col: 'rgba(120,200,255,0.9)' }];
    lock(false); music('boss');
    toast('Người cải tạo tới! Chạy ra lan can bến cảng (vòng xanh phía đông) và nhảy xuống biển.', false);
    await lbUntil(tok, () => G.scene.id === 'cm_cang' && Math.hypot(p.x - z.x, p.y - z.y) < z.r);
    G.zones = null; lock(true); G.enemies.forEach(e => { e.st = 'idle'; });
    await playScene('c18_04', {
      c18_04_13: async () => { await walkP(z.x + 60, z.y - 120, 360); sfx('dash'); flash('180,220,255', 0.8); p.hidden = true; },
    }, {}, { from: 'c18_04_11' });
    lbAlive(tok); G.enemies = []; G.eproj = [];
    lbFlag('ch18_done');
  },
  // ---------- Chương 19 · Quyết đấu Ưng Càn ----------
  async function c19_cang(tok) {
    lock(true);
    await chapterCard('Chương 19', 'Quyết đấu Ưng Càn');
    await lbScene(tok, 'cm_cang', 'start', { hidden: true });
    const vd = npc('lieuvandao', 820, 800, 5), ta = npc('thuongta', 980, 780, 6), ct = npc('caitao', 1180, 720, 6), lb = npc('lblinh', 1400, 760, 6);
    vd.down = true; G.camFocus = { x: 1000, y: 700 };
    await lbIn();
    await playScene('c19_01', {
      c19_01_02: async () => { vd.down = false; },
      c19_01_05: async () => { ct.dir = 2; for (let i = 0; i < 3; i++) { sfx('gun'); flash('255,90,40', 0.5); fx.shake = 14; addFx('impact', 1700, 600 - i * 30, { life: 0.5, gold: true, big: true, ang: 0 }); await wait(0.25); } },
      c19_01_09: async () => { vd.down = true; },
    });
    lbAlive(tok);
  },
  async function c19_rung(tok) {
    await lbScene(tok, 'cm_rung', 'start');
    await lbIn(0.8);
    await playScene('c19_02', { c19_02_05: async () => { await addPts(3, 6); } });
    lbAlive(tok); lbFlag('c19_camp');
    const p = G.player, st = G.state;
    if (!F().cm_tqt1) {
      G.train = { n: 0, need: 5, t: 0, miss: 0 }; G.noAttack = true; lock(false);
      toast('Vận công: bấm F đúng lúc vòng sáng trùng vòng vàng (5 lần).', false);
      await lbUntil(tok, () => F().cm_tqt1);
    }
    if (!F().cm_tqt3) {
      lock(false); toast('Mở Hệ thống (Tab) · nâng Thiên Quan Thủ (thân này) lên LV3.', false);
      await lbUntil(tok, () => F().cm_tqt3 || (st.cm.tqt || 0) >= 3);
    }
  },
  async function c19_arena(tok) {
    await lbTravel(tok, 'cm_dautruong', 'rung', 'Rời rừng, băng qua Hải Giác thành tới đấu trường Ưng Càn (phía tây nam).');
    lock(true);
    await fade(1, 0.8); caption('Nửa tháng sau');
    await lbScene(tok, 'cm_dautruong', 'start', { hidden: true });
    const vd = npc('lieuvandao', 836, 760, 0), ts = npc('tansuphu', 980, 720, 6), lo = npc('laodaisu', 660, 700, 2);
    cmCrowd(); G.camFocus = { x: 836, y: 700 };
    await lbIn(0.8);
    await playScene('c19_03', {
      c19_03_03: async () => { sfx('palm'); fx.shake = 14; flash('255,255,255', 0.5); await Promise.race([ts.walkTo(1300, 880, 600), wait(1.5)]); ts.down = true; },
      c19_03_04: async () => { await Promise.race([lo.walkTo(760, 730, 140), wait(2)]); },
      c19_03_06: async () => { sfx('palm'); fx.shake = 16; flash('200,20,20', 0.6); await Promise.race([lo.walkTo(420, 870, 600), wait(1.5)]); lo.down = true; },
      c19_03_12: async () => { music('boss'); },
      c19_03_14: async () => { const q = G.player; q.hidden = false; q.x = 836; q.y = 935; q.dir = 4; await walkP(836, 850, 150); },
      c19_03_16: async () => { G.player.dir = 2; },
      c19_03_18: async () => { flash('255,230,160', 0.6); },
    });
    lbAlive(tok); G.camFocus = null; drop(vd, ts, lo);
    lbFlag('ch19_done');
  },
  // ---------- Chương 20 · Thần võ ----------
  async function c20_boss(tok) {
    if (G.scene.id !== 'cm_dautruong') { await lbScene(tok, 'cm_dautruong', 'start'); await lbIn(); }
    lock(true); const p = G.player, st = G.state; p.hidden = false;
    G.enemies = []; G.eproj = [];
    for (const n of [...G.npcs]) if (n.ch && n.ch.name === 'Liễu Văn Đào') drop(n);
    if (!G.taNpc || !G.npcs.includes(G.taNpc)) G.taNpc = npc('thuongta', 836, 560, 0);
    cmCrowd();
    p.x = 836; p.y = 860; p.dir = 4;
    if (!lbSeen('c20_boss')) {
      await chapterCard('Chương 20', 'Thần võ');
      await playScene('c20_01', { c20_01_07: async () => { sfx('palm'); fx.shake = 8; flash('255,255,255', 0.3); } }, {}, { until: 'c20_01_10_gp' });
      lbAlive(tok); lbSaw('c20_boss');
    }
    const b = new Enemy('lvd_boss', 836, 700, 'boss'); G.enemies = [b]; st.flags.boss_started = true;
    lock(false); music('boss');
    toast('Đánh bại Liễu Văn Đào sau cải tạo.', false);
    let phase2 = false;
    await lbUntil(tok, () => {
      if (G.scene.id !== 'cm_dautruong') return false;
      if (!b.dead && !G.enemies.includes(b)) G.enemies.push(b);
      if (!phase2 && !b.dead && b.hp < b.maxHp * 0.5) { phase2 = true; b.hp = Math.max(b.hp, b.maxHp * 0.5); return true; }
      return b.dead;
    });
    if (!b.dead) {
      lock(true); b.st = 'idle';
      await playScene('c20_02', { c20_02_02: async () => { sfx('gun'); fx.shake = 6; } }, {}, { until: 'c20_02_06_gp' });
      lbAlive(tok);
      // tay súng máy: bắn từng loạt, giữ khoảng cách; Thiên Quan Thủ LV5 chặn được đạn
      b.d = { ...b.d, ranged: { range: 640, keep: 230, aim: 0.45, cd: 1.6, dmg: 9, speed: 860, burst: 7, gap: 0.09, spread: 0.18 } };
      lock(false);
      toast((st.cm.tqt || 0) >= 5 ? 'Thiên Quan Thủ LV5: đạn không làm gì được ngươi. Hạ Liễu Văn Đào!' : 'Mở Hệ thống (Tab) nâng Thiên Quan Thủ (thân này) lên LV5 để chặn đạn.', false);
      await lbUntil(tok, () => { if (G.scene.id === 'cm_dautruong' && !b.dead && !G.enemies.includes(b)) G.enemies.push(b); return b.dead; });
    }
    G.lbBoss = { x: b.x, y: b.y };
    lbFlag('c20_beat');
    await lbWait(tok, 0.6);
  },
  async function c20_cannon(tok) {
    if (G.scene.id !== 'cm_dautruong') { await lbScene(tok, 'cm_dautruong', 'start'); await lbIn(); }
    lock(true); music('silence'); const p = G.player, st = G.state; p.hidden = false;
    G.enemies = []; G.eproj = [];
    for (const n of [...G.npcs]) if (n.ch && n.ch.name === 'Liễu Văn Đào') drop(n);
    const bp = G.lbBoss || { x: 836, y: 700 };
    const vd = npc('lieuvandao', bp.x, bp.y, 0); vd.down = true; G.vdNpc = vd;
    if (!G.taNpc || !G.npcs.includes(G.taNpc)) G.taNpc = npc('thuongta', 836, 560, 0);
    cmCrowd();
    let lu;
    await playScene('c20_03', {
      c20_03_06: async () => { flash('120,200,255', 1); sfx('crash'); fx.shake = 22; addFx('shock', p.x, p.y, { life: 0.7, col: [120, 200, 255], R: 220 }); p.hp = Math.max(1, Math.round(p.maxHp * 0.08)); },
      c20_03_09: async () => { lu = npc('luong', 520, 700, 2); await Promise.race([lu.walkTo(p.x - 70, p.y - 20, 300), wait(2.5)]); lu.dir = 2; },
      c20_03_13: async () => { const c = cmCrowd(); c[0].walkTo(p.x - 140, p.y + 40, 260); c[1].walkTo(p.x - 160, p.y - 50, 260); },
      c20_03_14: async () => { const c = cmCrowd(); c[2].walkTo(p.x + 140, p.y + 40, 260); c[3].walkTo(p.x + 160, p.y - 50, 260); },
      c20_03_16: async () => { await addPts(30, 15); },
    }, {}, { until: 'c20_03_17_gp' });
    lbAlive(tok); G.luNpc = lu;
    lbFlag('c20_cannon');
    // đã nâng LV6 từ trước thì đi tiếp luôn
    if ((st.cm.tqt || 0) < 6) {
      lock(false); toast('Mở Hệ thống (Tab) · nâng Thiên Quan Thủ (thân này) lên LV6.', false);
      await lbUntil(tok, () => (st.cm.tqt || 0) >= 6);
    }
    lock(true);
    await playScene('c20_03', {
      c20_03_18: async () => { flash('255,215,120', 1); sfx('upgrade'); p.hp = p.maxHp; for (let i = 0; i < 5; i++) addFx('ring', p.x, p.y - 60, { color: '#ffd76e', life: 0.5 + i * 0.2 }); p.shieldDur = p.shieldT = 3; },
    }, {}, { from: 'c20_03_18' });
    lbAlive(tok); lbFlag('ch20_done');
  },
  // ---------- Chương 21 · Quốc Hồn ----------
  async function c21_bullets(tok) {
    if (G.scene.id !== 'cm_dautruong') { await lbScene(tok, 'cm_dautruong', 'start'); await lbIn(); }
    lock(true); const st = G.state, p = G.player; p.hidden = false;
    G.enemies = []; G.eproj = [];
    if (!G.taNpc || !G.npcs.includes(G.taNpc)) G.taNpc = npc('thuongta', 836, 560, 0);
    for (const n of [...G.npcs]) if (n.def && n.def.id === 'lblinh') drop(n);
    const sol = [520, 650, 780, 900, 1030, 1160].map((x, i) => npc('lblinh', x, 690 + (i % 2) * 18, 0));
    p.x = 836; p.y = 900; p.dir = 4;
    await chapterCard('Chương 21', 'Quốc Hồn');
    await playScene('c21_01', { c21_01_02: async () => { sfx('gun'); fx.shake = 6; p.shieldDur = p.shieldT = 2.2; } }, {}, { until: 'c21_01_05_gp' });
    lbAlive(tok);
    st.flags.quochon = true; lbFlag('c21_wave');
    G.zones = [{ x: 836, y: 770, r: 150, label: 'Áp sát hàng lính', col: 'rgba(255,200,90,0.9)' }];
    lock(false); music('boss');
    toast('Kim thân hộ thể: đạn không làm gì được Tạ Diệm. Bước tới vạch vàng trước hàng lính.', false);
    let fireT = 0;
    await lbUntil(tok, () => {
      p.shieldDur = p.shieldT = Math.max(p.shieldT || 0, 0.4);
      if ((fireT -= 0.1) <= 0) {
        fireT = 0.18 + Math.random() * 0.25;
        const s = sol[Math.floor(Math.random() * sol.length)], ang = Math.atan2(p.y - 60 - (s.y - 55), p.x - s.x);
        s.dir = 0; sfx('gun');
        fx.list.push({ kind: 'shieldHit', x: p.x - Math.cos(ang) * 58, y: p.y - 62 - Math.sin(ang) * 46, t: 0, life: 0.3, ang: ang + Math.PI });
        addFx('impact', s.x + Math.cos(ang) * 30, s.y - 58 + Math.sin(ang) * 22, { life: 0.12, gold: true, ang });
      }
      return Math.hypot(p.x - 836, (p.y - 770) / 0.5) < 150 || p.y < 790;
    });
    G.zones = null; lock(true);
    await playScene('c21_01', {
      c21_01_08: async () => { for (const s of sol) { sfx('palm'); pfx('g_quyen', s.x, s.y - 50, { s: 0.7, speed: 1.6 }); s.down = true; fx.shake = 6; await wait(0.08); } flash('255,235,180', 0.4); },
    }, {}, { from: 'c21_01_06' });
    lbAlive(tok); await lbWait(tok, 0.5); drop(...sol);
  },
  async function c21_quochon(tok) {
    if (G.scene.id !== 'cm_dautruong') { await lbScene(tok, 'cm_dautruong', 'start'); await lbIn(); }
    lock(true); music('silence'); const st = G.state, p = G.player; p.hidden = false;
    if (G.taNpc && G.npcs.includes(G.taNpc)) { await Promise.race([G.taNpc.walkTo(1700, 500, 320), wait(2.5)]); drop(G.taNpc); }
    G.taNpc = null;
    const vd = G.vdNpc && G.npcs.includes(G.vdNpc) ? G.vdNpc : npc('lieuvandao', 836, 700, 0); vd.down = true;
    await playScene('c21_02', {
      c21_02_03: async () => { await walkP(vd.x + 70, vd.y + 30, 150); p.dir = 6; },
      c21_02_05: async () => { sfx('palm'); flash('255,255,255', 0.5); fx.shake = 8; pfx('g_quyen', vd.x, vd.y - 40, { s: 0.8, speed: 1.4 }); },
      c21_02_06: async () => { sfx('upgrade'); flash('255,215,120', 0.8); st.titles = st.titles || {}; st.titles.quochon = true; },
    });
    drop(vd); G.vdNpc = null;
    const lu = G.luNpc && G.npcs.includes(G.luNpc) ? G.luNpc : npc('luong', p.x - 80, p.y, 2);
    await playScene('c21_03', { c21_03_06: async () => { await Promise.race([lu.walkTo(300, 900, 220), wait(2.5)]); drop(lu); } });
    lbAlive(tok); G.luNpc = null; lbFlag('c21_book');
  },
  async function c21_ngam(tok) {
    for (const n of G.arenaCrowd || []) drop(n); G.arenaCrowd = null;
    await lbScene(tok, 'cm_ngam', 'start', { hidden: true });
    const tl = npc('tulenh', 836, 700, 0), kh = npc('nhakhoahoc', 1000, 720, 6);
    await lbIn(0.7);
    await playScene('c21_04');
    lbAlive(tok); drop(tl, kh); lbFlag('ch21_done');
  },
  // ---------- Chương 22 · Đất Càn Minh ----------
  async function c22_base(tok) {
    await lbTravel(tok, 'cm_canco', 'dautruong', 'Lẻn tới căn cứ liên bang (góc tây bắc thành, cổng có lính gác).');
    await lbScene(tok, 'cm_canco', 'start', { at: [420, 820], dir: 6 });
    await lbIn(0.6);
    if (!lbSeen('c22_base')) {
      await chapterCard('Chương 22', 'Đất Càn Minh');
      const ta = npc('thuongta', 1400, 760, 2);
      await playScene('c22_01', { c22_01_04: async () => { music('boss'); } }, {}, { until: 'c22_01_06_gp' });
      lbAlive(tok); drop(ta); lbSaw('c22_base');
    }
    const st = G.state;
    const waves = [
      [['lb_linh', 1100, 700], ['lb_linh', 1250, 820], ['lb_linh', 1180, 960], ['lb_linh', 900, 700], ['lb_linh', 950, 980]],
      [['lb_caitao', 1300, 760], ['lb_linh', 1000, 680], ['lb_linh', 1150, 980], ['lb_caitao', 900, 900]],
      [['lb_caitao', 1350, 700], ['lb_caitao', 1350, 960], ['lb_caitao', 1050, 840]],
    ];
    lock(false);
    for (let w = st.c22w || 0; w < waves.length; w++) {
      st.c22w = w; save(st);
      toast(`Đợt ${w + 1}/${waves.length}`, false);
      G.enemies = G.enemies.filter(e => e.group !== 'wave');
      await lbFight(tok, lbWave(waves[w]), 'cm_canco');
      await lbWait(tok, 0.9);
    }
    delete st.c22w;
    lock(true); const p = G.player;
    const ta2 = npc('thuongta', Math.min(1500, p.x + 260), p.y - 20, 2);
    await playScene('c22_02');
    lbAlive(tok); drop(ta2); lbFlag('ch22_done');
  },
  // ---------- Chương 23 · Lửa địa ngục ----------
  async function c23_bomb(tok) {
    if (G.scene.id !== 'cm_canco') { await lbScene(tok, 'cm_canco', 'start', { at: [836, 820] }); await lbIn(); }
    lock(true); const p = G.player, st = G.state; p.hidden = false;
    if (!lbSeen('c23_bomb')) {
      await chapterCard('Chương 23', 'Lửa địa ngục');
      await playScene('c23_01', { c23_01_04: async () => { sfx('crash'); fx.shake = 6; } }, {}, { until: 'c23_01_06_gp' });
      lbAlive(tok); lbSaw('c23_bomb');
    }
    lock(false); music('boss');
    toast('Mưa bom! Né vòng đỏ, dùng Niết Bàn Chỉ (L) hồi phục.', false);
    let broke = false, over = false;
    G.bomb = { t: 0, next: 0.4, gap: 0.55, per: 2, dur: 18, dmg: 34, list: [], onTime: { at: 8, fn: () => { broke = true; } }, done: () => { over = true; } };
    await lbUntil(tok, () => broke || over);
    if (broke && !F().quochon2) {
      lock(true);
      flash('255,120,40', 1); sfx('crash'); fx.shake = 24; p.hp = Math.max(1, Math.round(p.maxHp * 0.15)); p.qi = 0; p.shieldDur = p.shieldT = 0.05;
      await playScene('c23_02', {
        c23_02_03: async () => { addFx('heal', p.x, p.y); p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.5); p.qi = p.maxQi; },
        c23_02_04: async () => { sfx('upgrade'); flash('255,215,120', 0.8); flag('quochon2'); for (let i = 0; i < 4; i++) addFx('ring', p.x, p.y - 60, { color: '#ffd76e', life: 0.5 + i * 0.2 }); },
      }, {}, { until: 'c23_02_06' });
      lbAlive(tok); save(st); lock(false);
      toast('Uy năng phòng ngự ×2. Chịu nốt loạt bom!', false);
    }
    await lbUntil(tok, () => over || !G.bomb);
    G.bomb = null; lock(true); music('silence');
    await playScene('c23_02', {}, {}, { from: 'c23_02_06', until: 'c23_02_08_gp' });
    lbAlive(tok); lbFlag('c23_bomb');
  },
  async function c23_ngam(tok) {
    await lbScene(tok, 'cm_ngam', 'start');
    await lbIn(0.6);
    const es = lbWave([['lb_caitao', 600, 700], ['lb_caitao', 1100, 700], ['lb_linh', 500, 860], ['lb_linh', 1200, 880]], 0.6);
    lock(false); music('boss');
    toast('Căn cứ ngầm: hạ vệ binh, bắt tư lệnh.', false);
    await lbFight(tok, es, 'cm_ngam');
    await lbWait(tok, 0.6); lock(true); music('silence');
    const tl = npc('tulenh', 836, 660, 0);
    await walkP(836, 760, 200);
    await playScene('c23_03', {
      c23_03_02: async () => { sfx('palm'); flash('255,255,255', 0.6); fx.shake = 12; pfx('g_quyen', tl.x, tl.y - 50, { s: 0.8, speed: 1.4 }); tl.down = true; },
      c23_03_04: async () => { sfx('boot'); flash('150,220,255', 0.6); },
    });
    lbAlive(tok); drop(tl); lbFlag('c23_cmd');
  },
  async function c23_epilogue(tok) {
    await lbScene(tok, 'cm_quan', 'start', { hidden: true });
    const lu = npc('luong', 836, 700, 0), d1 = npc('detu_tq', 680, 760, 1), d2 = npc('detu_tq2', 1000, 760, 7);
    caption('Nhiều năm sau');
    await lbIn(0.9);
    await playScene('c23_04', { c23_04_07: async () => { drop(d1, d2); await Promise.race([lu.walkTo(836, 640, 120), wait(3)]); lu.dir = 4; } });
    lbAlive(tok);
    await fade(1, 1.0); drop(lu);
    lbFlag('ch23_done');
  },
  // ---------- Chương 24 · Trở về ----------
  async function c24_return(tok) {
    lock(true); const st = G.state;
    { const q = G.player; if (!q.hidden && G.scene.id !== 'matinh') { pfx('portal_open', q.x, q.y + 10, { s: G.scene.indoor ? 0.9 : 1.5 }); const g0 = pfx('portal', q.x, q.y + 6, { s: G.scene.indoor ? 0.8 : 1.3, loop: true }); sfx('portal'); await lbWait(tok, 1.5); q.hidden = true; flash('190,220,255', 0.9); await lbWait(tok, 0.6); g0.life = 0; } }
    cine.mode = 'void'; cine.t0 = cine.t; sfx('soul'); music('silence');
    await lbWait(tok, 1.2); cine.mode = null;
    await lbScene(tok, 'matinh', 'cong');
    const p = G.player; p.hidden = false; p.form = 'body'; p.applySoul(false); p.hp = p.maxHp;
    let gate = null; if (!lbSeen('c24_return')) gate = pfx('portal', p.x, p.y + 6, { s: G.scene.indoor ? 0.8 : 1.3, loop: true });
    await lbIn(0.8);
    if (gate) { pfx('portal_open', p.x, p.y + 10, { s: G.scene.indoor ? 0.9 : 1.5, speed: 2 }); setTimeout(() => { gate.life = 0; }, 900); }
    if (!lbSeen('c24_return')) {
      await chapterCard('Chương 24', 'Trở về');
      let tt;
      await playScene('c24_01', {
        c24_01_03: async () => { await addPts(130, 12); },
        c24_01_05: async () => { tt = npc('tantamtu', p.x + 320, p.y - 120, 5); sfx('palm'); flash('255,255,255', 0.6); fx.shake = 14; p.shieldDur = p.shieldT = 0.9; await wait(0.3); await Promise.race([tt.walkTo(p.x + 110, p.y - 30, 300), wait(2)]); tt.dir = 5; },
      }, {}, { until: 'c24_01_18_gp' });
      lbAlive(tok);
      if (tt) { await Promise.race([tt.walkTo(p.x + 600, p.y - 300, 260), wait(2.5)]); drop(tt); }
      lbFlag('c24_nbc'); lbSaw('c24_return');
    }
    if (!F().nbc_3) {
      if ((st.points || 0) < 40) st.points = 40;
      lock(false); toast('Mở Hệ thống (Tab) · nâng Niết Bàn Chỉ lên LV3.', false);
      await lbUntil(tok, () => F().nbc_3);
    }
    lock(true);
    await playScene('c24_02');
    lbAlive(tok); lbFlag('c24_tk');
  },
  async function c24_tangkim(tok) {
    if (G.scene.id !== 'tangkim') {
      if (G.scene.id !== 'matinh') { await lbScene(tok, 'matinh', 'cong'); await lbIn(); }
      const pt = SCENES.matinh.portals.find(q => q.id === 'tangkim');
      G.zones = [{ x: pt.x, y: pt.y + 40, r: 90, label: 'Tàng Kim Lâu' }];
      lock(false); toast('Tới Tàng Kim Lâu (vòng vàng phía bắc sơn môn).', false);
      await lbUntil(tok, () => G.scene.id === 'tangkim', 0.1, false);
      G.zones = null;
    }
    lock(true); const p = G.player;
    const tc = npc('truyencong', 836, 680, 0);
    await walkP(836, 790, 150);
    await playScene('c24_03');
    lbAlive(tok); lbFlag('ch24_done');
    await chapterCard('Chương 25', 'Hoa Gian Kiếm Chỉ');
    await playScene('c25_01');
    lbAlive(tok); drop(tc); lbFlag('c25_book');
  },
  async function c25_tongchu(tok) {
    await lbScene(tok, 'tongchu_phong', 'start', { at: [836, 860], dir: 4 });
    const tc = npc('tongchu', 836, 700, 0);
    await lbIn();
    await playScene('c25_02', {
      c25_02_01: async () => { addFx('heal', tc.x, tc.y); sfx('heal'); },
      c25_02_13: async () => { await fade(1, 0.5); caption('Vài ngày sau'); await fade(0, 0.5); },
    });
    lbAlive(tok); drop(tc); lbFlag('c25_heal');
  },
  // ---------- Chương 26 · Di Tình Quán ----------
  async function c26_ditinh(tok) {
    await lbScene(tok, 'ditinh', 'start', { at: [836, 880], dir: 4 });
    const nh = npc('nguhuyenco', 836, 690, 0);
    await lbIn(0.7);
    await chapterCard('Chương 26', 'Di Tình Quán');
    let gs = [];
    await playScene('c26_01', { c26_01_13: async () => { gs = [npc('yeunu', 560, 720, 1), npc('yeunu2', 700, 760, 1), npc('yeunu3', 1000, 760, 7), npc('yeunu4', 1140, 720, 7)]; sfx('pop'); } });
    lbAlive(tok); drop(nh);
    await playScene('c26_02', { c26_02_01: async () => { await fade(1, 0.4); caption('Mấy ngày sau'); await fade(0, 0.4); } });
    lbAlive(tok); drop(...gs); lbFlag('ch26_done');
  },
  // ---------- Chương 27 · Hội thuyền hoa ----------
  async function c27_hoi(tok) {
    await lbScene(tok, 'ditinh', 'start', { at: [836, 880], dir: 4 });
    const a = npc('yeunu', 600, 720, 1), b = npc('yeunu2', 1060, 720, 7), mh = npc('manhtieuhoa', 836, 680, 0);
    await lbIn(0.6);
    await chapterCard('Chương 27', 'Hội thuyền hoa');
    await playScene('c27_01', { c27_01_04: async () => { await Promise.all([a, b].map(n => Promise.race([n.walkTo(n.x < 836 ? 200 : 1480, 900, 220), wait(1.5)]))); drop(a, b); } });
    lbAlive(tok); drop(mh);
    await fade(1, 0.6); caption('Đêm hội thuyền hoa');
    await lbScene(tok, 'giangsong', 'start', { at: [820, 990], dir: 0 });
    const cr = [npc('khach_a', 330, 820, 1), npc('khach_b', 470, 880, 1), npc('khach_a', 980, 960, 7), npc('khach_b', 1080, 1010, 7)];
    const nh = npc('nguhuyenco', 560, 760, 2), bt = npc('bachtouyen', 960, 880, 6);
    let kl, md, td;
    await lbIn(0.8);
    await playScene('c27_02', {
      c27_02_04b: async () => { kl = npc('khoila', 1180, 760, 1); sfx('pop'); },
      c27_02_04c: async () => { md = npc('mongduong', 1320, 820, 1); for (let i = 0; i < 24; i++) particle(1250 + (Math.random() - 0.5) * 400, 700 - Math.random() * 120, { delay: Math.random() * 1.5, vx: (Math.random() - 0.5) * 30, vy: 20 + Math.random() * 20, g: 4, damp: 0.95, life: 3, size: 4, col: [255, 170, 200], shape: 'ember' }); },
      c27_02_05: async () => { td = npc('nghienngoc', 1060, 800, 1); },
      c27_02_10: async () => { music('silence'); sfx('qi1'); },
    });
    lbAlive(tok);
    G.lbGs = { cr, nh, bt, extra: [kl, md, td].filter(Boolean) };
    lbFlag('ch27_done');
  },
  // ---------- Chương 28 · Trích tiên ----------
  async function c28_trichtien(tok) {
    if (G.scene.id !== 'giangsong' || !G.lbGs) {
      await lbScene(tok, 'giangsong', 'start', { at: [820, 990], dir: 0 });
      G.lbGs = { cr: [npc('khach_a', 330, 820, 1), npc('khach_b', 470, 880, 1), npc('khach_a', 980, 960, 7), npc('khach_b', 1080, 1010, 7)], nh: npc('nguhuyenco', 560, 760, 2), bt: npc('bachtouyen', 960, 880, 6), extra: [] };
      await lbIn();
    }
    const gsn = G.lbGs; drop(...gsn.extra);
    // Tạ Diệm tự bước lên đầu thuyền hoa
    G.zones = [{ x: 760, y: 860, r: 90, label: 'Lên đầu thuyền hoa' }];
    lock(false); toast('Bước lên đầu thuyền hoa (vòng vàng) để gảy đàn.', false);
    await lbUntil(tok, () => Math.hypot(G.player.x - 760, (G.player.y - 860) / 0.6) < 100);
    G.zones = null; lock(true); G.player.dir = 0;
    await chapterCard('Chương 28', 'Trích tiên');
    const ml = npc('manhthanhlien', 720, 760, 0);
    await playScene('c28_01', {
      c28_01_01: async () => { lanterns(); flash('255,220,170', 0.4); },
      c28_01_02: async () => { swordDance(ml); },
    });
    lbAlive(tok);
    await playScene('c28_02', { c28_02_09: async () => { await fade(1, 0.5); await fade(0, 0.5); } });
    lbAlive(tok); drop(...gsn.cr, gsn.nh, gsn.bt, ml); G.lbGs = null;
    lbFlag('ch28_done');
  },
  // ---------- Chương 29 · Nhập môn ----------
  async function c29_nhapmon(tok) {
    await lbScene(tok, 'ditinh', 'start', { at: [836, 860], dir: 4 });
    const st = G.state, p = G.player;
    await lbIn(0.7);
    await chapterCard('Chương 29', 'Nhập môn');
    let mh;
    await playScene('c29_01', {
      c29_01_02: async () => { await addPts(Math.max(50, 180 - (st.points || 0)), 12); st.points = Math.round(st.points * 1000) / 1000; },
      c29_01_03: async () => { st.learned['td.hgkc'] = true; st.skills['td.hgkc'] = 0; st.realm = 0; const k = p.hp / p.maxHp; p.applySoul(false); p.hp = p.maxHp * k; sfx('upgrade'); flash('255,190,220', 0.7); for (let i = 0; i < 3; i++) addFx('ring', p.x, p.y - 50, { color: '#ffb3cf', life: 0.5 + i * 0.2 }); },
      c29_01_06: async () => { mh = npc('manhthanhlien', 1100, 760, 6); await Promise.race([mh.walkTo(960, 760, 160), wait(1.5)]); },
    });
    lbAlive(tok); if (mh) drop(mh);
    const nh = npc('nguhuyenco', 836, 690, 0);
    await playScene('c29_02');
    lbAlive(tok); drop(nh); lbFlag('ch29_done');
  },
  // ---------- Chương 30 · Huyết Y Lâu ----------
  async function c30_chiatay(tok) {
    await lbScene(tok, 'giangsong', 'start', { at: [760, 980], dir: 0 });
    const gs = [npc('yeunu3', 560, 860, 3), npc('yeunu2', 940, 900, 5), npc('yeunu4', 680, 820, 4)];
    let mh;
    await lbIn(0.7);
    await chapterCard('Chương 30', 'Huyết Y Lâu');
    await playScene('c30_01', { c30_01_04: async () => { mh = npc('manhthanhlien', 760, 860, 4); } });
    lbAlive(tok); drop(...gs); if (mh) drop(mh);
    // Huyết Y Lâu tụ họp trong rừng
    await lbScene(tok, 'rung_hoang', 'start', { hidden: true });
    const tl = npc('thonglinh_hyl', 836, 680, 0), lt = npc('loithathieu', 700, 760, 1), ss = [npc('satthu', 980, 760, 7), npc('satthu', 600, 860, 1), npc('satthu', 1080, 880, 7)];
    G.camFocus = { x: 836, y: 760 };
    await lbIn(0.7);
    await playScene('c30_02');
    lbAlive(tok); drop(tl, lt, ...ss); G.camFocus = null;
    lbFlag('c30_hyl');
  },
  async function c30_kiemchi(tok) {
    await lbScene(tok, 'rung_hoang', 'start', { at: [620, 820], dir: 6 });
    const st = G.state;
    await lbIn(0.6);
    if (!lbSeen('c30_kiemchi')) { await playScene('c30_03', {}, {}, { until: 'c30_03_02_gp' }); lbAlive(tok); lbSaw('c30_kiemchi'); }
    const lv = () => st.skills['td.hgkc'] || 0;
    if (lv() < 1) {
      lock(false); toast('Mở Hệ thống (Tab) · nâng Hoa Gian Kiếm Chỉ lên LV1.', false);
      await lbUntil(tok, () => lv() >= 1);
      lock(true); await playScene('c30_03', {}, {}, { from: 'c30_03_03', until: 'c30_03_05_gp' }); lbAlive(tok);
    }
    // đá tảng để thử kiếm khí
    G.enemies = [[1000, 800], [1250, 860], [1180, 720]].map(([x, y]) => new Enemy('da_tang', x, y, 'rock'));
    if (st.points < 171 - (lv() >= 2 ? 57 : 0)) st.points = 171 - (lv() >= 2 ? 57 : 0);
    lock(false); toast('Nâng Hoa Gian Kiếm Chỉ lên LV2, LV3 (Tab). K bắn kiếm khí vào đá tảng.', false);
    await lbUntil(tok, () => lv() >= 3);
    await lbWait(tok, 0.8); lock(true); G.enemies = [];
    const p = G.player;
    await playScene('c30_04', { c30_04_07: async () => { npc('loithathieu', p.x + 380, p.y - 60, 5); sfx('dash'); flash('120,0,0', 0.5); } });
    lbAlive(tok); lbFlag('ch30_done');
  },
  // ---------- Chương 31 · Phục kích giữa đường ----------
  async function c31_phuckich(tok) {
    await lbScene(tok, 'duong_rung', 'start', { at: [520, 820], dir: 6 });
    const p = G.player; p.hp = p.maxHp; p.qi = p.maxQi;
    await lbIn(0.7);
    if (!lbSeen('c31')) {
      await chapterCard('Chương 31', 'Phục kích giữa đường');
      const np = npc('nongphu', 900, 800, 2);
      await walkP(780, 810, 150);
      await playScene('c31_01', {}, {}, { until: 'c31_01_07_gp' });
      lbAlive(tok); drop(np); lbSaw('c31');
    }
    music('boss'); lock(false);
    toast('Sát thủ Huyết Y Lâu phục kích! F dựng Thiên Quan Thủ chặn chiêu.', false);
    const w1 = lbWave([['hyl_nong', 900, 800], ['hyl_sat', 1150, 700], ['hyl_sat', 1100, 920]], 0.8);
    await lbFight(tok, w1, 'duong_rung');
    await lbWait(tok, 0.6); lock(true);
    await playScene('c31_02', { c31_02_02: async () => { await addPts(25, 10); } }, {}, { until: 'c31_02_06_gp' });
    lbAlive(tok); lock(false); toast('Đánh bại nhóm sát thủ. Đánh Phong thập nhị tới khi hắn quỵ.', false);
    const es = lbWave([['hyl_lead', 1200, 760], ['hyl_sat', 1000, 660], ['hyl_sat', 1080, 940]], 0.8);
    const lead = es[0], hurt0 = lead.hurt.bind(lead);
    lead.hurt = (n, src, o) => hurt0(Math.max(0, Math.min(n, lead.hp - lead.maxHp * 0.15)), src, o);
    await lbUntil(tok, () => { for (const e of es) if (!e.dead && !G.enemies.includes(e)) G.enemies.push(e); return es.slice(1).every(e => e.dead) && lead.hp <= lead.maxHp * 0.3; }, 0.15);
    G.lbPt = [lead.x, lead.y]; G.enemies = []; music('silence');
    lbFlag('c31_win');
  },
  // ---------- Chương 32 · Thiên Ma Cực Lạc công ----------
  async function c32_tmcl(tok) {
    const st = G.state;
    if (G.scene.id !== 'duong_rung') { await lbScene(tok, 'duong_rung', 'start', { at: [760, 810], dir: 6 }); await lbIn(); }
    const [lx, ly] = G.lbPt || [1000, 800], p = G.player;
    let pt = npc('phongthapnhi', lx, ly, 2); pt.down = true;
    if (!F().c32_heal) {
      lock(true);
      await chapterCard('Chương 32', 'Thiên Ma Cực Lạc công');
      await playScene('c32_01', {
        c32_01_02: async () => { pt.down = false; pfx('sigil', pt.x, pt.y - 30, { s: 2, speed: 2 }); fx.shake = 8; sfx('qi1'); },
        c32_01_03: async () => { await walkP(pt.x - 90, pt.y + 10, 320); flash('255,80,90', 0.6); sfx('palm'); pt.down = true; },
      }, {}, { until: 'c32_01_05_gp' });
      lbAlive(tok); lock(false); toast('Dùng Niết Bàn Chỉ (L) lên Phong thập nhị.', false);
      await waitNbcOn(pt); lbAlive(tok);
      lbFlag('c32_heal'); await lbWait(tok, 1); pt.down = false;
    }
    if (!F().c32_cross) {
      lock(true);
      await playScene('c32_02', { c32_02_02: async () => { await addPts(15, 6); } });
      lbAlive(tok);
      await playScene('c32_03', { c32_03_01: async () => { flash('120,220,255', 0.4); sfx('upgrade'); } }, {
        c32_03_04: async () => { sfx('palm'); flash('255,255,255', 0.7); pfx('dexp', pt.x, pt.y, { s: 0.9, speed: 1.4 }); await wait(0.4); drop(pt); },
      }, { until: 'c32_03_08_gp' });
      lbAlive(tok); drop(pt); lbFlag('c32_cross');
    } else drop(pt);
    if (st.points < 50) st.points = 50;
    lock(false); toast('Mở Hệ thống (Tab) · Chuyển đổi vạn giới → Xuyên giới tới Quần Hùng thế giới (50 điểm).', false);
    await lbUntil(tok, () => F().ch33_start, 0.2);
  },
  // ---------- Chương 33 · Quần Hùng thế giới ----------
  async function c33_xuyengioi(tok) {
    lock(true); const p = G.player;
    if (G.scene.id === 'duong_rung') {
      pfx('portal_open', p.x, p.y + 10, { s: G.scene.indoor ? 0.9 : 1.5 }); const gate = pfx('portal', p.x, p.y + 6, { s: G.scene.indoor ? 0.8 : 1.3, loop: true });
      sfx('portal'); await lbWait(tok, 1.6);
      p.hidden = true; flash('190,220,255', 0.9); await lbWait(tok, 0.8); gate.life = 0;
    }
    cine.mode = 'void'; cine.t0 = cine.t; music('silence'); sfx('soul'); await lbWait(tok, 1.4);
    await lbScene(tok, 'qh_tcm', 'start', { hidden: true });
    cine.mode = null; G.camFocus = { x: 836, y: 780 };
    const lt = npc('longtieuthien', 760, 780, 6), hl = npc('hoalongnguyet', 920, 790, 2);
    await chapterCard('Chương 33', 'Quần Hùng thế giới');
    await lbIn(0.8);
    await playScene('c33_01', { c33_01_06: async () => { flash('180,0,30', 0.5); sfx('hurt'); } });
    lbAlive(tok); drop(lt, hl); G.camFocus = null;
    lbFlag('ch33_done');
  },
  // ---------- Chương 34 · Địa lao mười tám tầng ----------
  async function c34_roi(tok) {
    await lbScene(tok, 'qh_lao', 'start', { at: [760, 760], dir: 6 });
    const p = G.player; p.hp = p.maxHp;
    await lbIn(0.8);
    if (!lbSeen('c34')) { await chapterCard('Chương 34', 'Địa lao mười tám tầng'); }
    const jl = new Enemy('cainguc', 900, 770, 'jail'); jl.dir = 2; G.enemies.push(jl);
    if (!lbSeen('c34')) { await playScene('c34_01', {}, {}, { until: 'c34_01_03' }); lbAlive(tok); lbSaw('c34'); }
    lock(false); toast('Cai ngục vung roi. F dựng Thái Cực Chân Thiên: lực roi dội ngược.', false);
    let t = 1.2;
    await lbUntil(tok, () => {
      if (!G.enemies.includes(jl)) G.enemies.push(jl);
      t -= 0.1;
      if (t <= 0 && !jl.dead) {
        t = 1.9; const left = p.x < jl.x; jl.dir = left ? 2 : 6;
        pfx('whip', jl.x + (left ? -20 : 20), jl.y - 50, { s: 1.4, flip: left, speed: 1.6 }); sfx('enemyswing');
        if (Math.hypot(p.x - jl.x, p.y - jl.y) < 260) setTimeout(() => { if (!jl.dead && G.mode === 'play') { damage(p, 14, jl, { stagger: 0.1 }); sfx('hurt'); } }, 220);
      }
      return jl.dead;
    }, 0.1);
    lock(true); await lbWait(tok, 0.5);
    await playScene('c34_01', {}, {}, { from: 'c34_01_04', until: 'c34_01_06_gp' });
    lbAlive(tok);
    await playScene('c34_02', { c34_02_02: async () => { sfx('ding'); } });
    lbAlive(tok); G.enemies = []; lbFlag('c34_jail');
  },
  async function c34_cuu(tok) {
    if (G.scene.id !== 'qh_lao') { await lbScene(tok, 'qh_lao', 'start', { at: [760, 760], dir: 6 }); await lbIn(); }
    lock(true); const st = G.state, p = G.player;
    const vd = npc('vuongdinh', 1080, 720, 2), tn = [npc('tunhan', 480, 740, 6), npc('tunhan', 1260, 820, 2), npc('tunhan', 640, 880, 7)];
    for (const n of [vd, ...tn]) n.down = true;
    await walkP(960, 760, 150);
    await playScene('c34_03', {}, {}, { until: 'c34_03_05_gp' });
    lbAlive(tok); lock(false);
    toast('Dùng Niết Bàn Chỉ (L) chữa cho Vương Đỉnh và ba tù nhân (đứng sát từng người).', false);
    const left = [vd, ...tn];
    G.zones = left.map(n => ({ x: n.x, y: n.y, r: 80, label: '', col: 'rgba(140,255,170,0.8)' }));
    let was = p.cd['td.nbc'] || 0;
    await lbUntil(tok, () => {
      const now = p.cd['td.nbc'] || 0;
      if (now > was + 0.5) {
        const i = left.findIndex(n => Math.hypot(n.x - p.x, n.y - p.y) < 230);
        if (i >= 0) { const n = left.splice(i, 1)[0]; n.down = false; addFx('heal', n.x, n.y); addText(n.x, n.y - 140, 'Gân cốt nối lại!', '#9ff0b0', 18); sfx('ding'); st.points = Math.round((st.points + 3) * 1000) / 1000; G.zones = left.map(m => ({ x: m.x, y: m.y, r: 80, label: '', col: 'rgba(140,255,170,0.8)' })); }
      }
      was = now; return !left.length;
    }, 0.05);
    G.zones = null; lock(true); flash('255,255,255', 0.5); sfx('palm'); fx.shake = 10;
    await playScene('c34_03', {}, {}, { from: 'c34_03_06' });
    lbAlive(tok);
    for (const n of [vd, ...tn]) n.walkTo(836, 560, 260);
    await lbWait(tok, 1.6); drop(vd, ...tn);
    lbFlag('c34_free');
  },
  // ---------- Chương 35 · Ra khỏi địa lao, Bách Hoa các ----------
  async function c35_thoat(tok) {
    if (!lbSeen('c35')) {
      // trong lúc ấy, ở chính điện Thái Cực Môn
      await lbScene(tok, 'qh_tcm', 'start', { hidden: true });
      G.camFocus = { x: 836, y: 780 };
      const lt = npc('longtieuthien', 760, 760, 6), vd = npc('vuongdinh', 1020, 800, 2), dt = npc('detu_tcm', 560, 860, 6);
      await chapterCard('Chương 35', 'Kiếm Thánh tái xuất');
      await lbIn(0.7);
      await playScene('c35_01', {
        c35_01_04: async () => { await Promise.race([lt.walkTo(940, 790, 380), wait(0.8)]); flash('255,60,40', 0.8); pfx('g_madiem', vd.x, vd.y - 40, { s: 1.2, speed: 1.3, fb: 'dexp', fbS: 0.9 }); fx.shake = 14; sfx('palm'); vd.down = true; },
      });
      lbAlive(tok); drop(lt, vd, dt); lbSaw('c35');
    }
    // thoát ra từ cửa địa lao: đệ tử tuần tra chặn đường
    await lbScene(tok, 'qh_map', 'lao', { dir: 0 });
    const p = G.player; p.hp = p.maxHp;
    await lbIn(0.8);
    caption('Quần Hùng · chân núi Thái Cực Môn');
    lock(false); toast('Đệ tử Thái Cực Môn đang lùng tù vượt ngục! Hạ đám tuần tra.', false);
    const es = lbWave([['tcm_de', 2380, 1560], ['tcm_de', 2850, 1520], ['tcm_de', 2620, 1680], ['tcm_de', 2300, 1450]], 1);
    await lbFight(tok, es, 'qh_map');
    lbFlag('c35_esc');
    QH_ZONE(tok, 'bachhoa');
    toast('Đổi tên thành Tạ Diệu, tạm lánh ở Bách Hoa các trong thị trấn phía tây.', false);
    await lbUntil(tok, () => G.scene.id === 'bachhoa', 0.1, false);
    G.zones = null;
  },
  async function c35_bachhoa(tok) {
    if (G.scene.id !== 'bachhoa') { await lbScene(tok, 'bachhoa', 'start'); await lbIn(); }
    lock(true); const p = G.player; p.x = 836; p.y = 860; p.dir = 4;
    const gs = [npc('bachhoanu', 600, 760, 7), npc('bachhoanu2', 1060, 760, 1), npc('bachhoanu3', 760, 720, 0), npc('bachhoanu4', 420, 820, 6), npc('bachhoanu5', 1240, 820, 2), npc('bachhoanu6', 940, 700, 0)];
    await playScene('c35_02', {}, {}, { until: 'c35_02_06_gp' });
    lbAlive(tok); drop(...gs); lbFlag('c35_bh');
  },
  async function c35_thophi(tok) {
    const st = G.state, cp = SCENES.qh_map.camp;
    if (G.scene.id !== 'qh_map') {
      if (G.scene.id === 'bachhoa') { lock(false); toast('Ra phố. Hỏi tiểu nhị quán trà, rồi tìm trại thổ phỉ phía đông nam.', false); await lbUntil(tok, () => G.scene.id === 'qh_map', 0.1, false); }
      else { await lbScene(tok, 'qh_map', 'camp'); await lbIn(); }
    }
    lock(false);
    G.zones = [{ x: cp.x, y: cp.y, r: 260, label: 'Hắc Phong Trại', col: 'rgba(255,120,80,0.9)' }];
    toast('Tới trại thổ phỉ Hắc Phong (phía đông nam, qua cầu và tháp canh).', false);
    await lbUntil(tok, () => G.scene.id === 'qh_map' && Math.hypot(G.player.x - cp.x, (G.player.y - cp.y) / 0.7) < 300, 0.15, false);
    G.zones = null; lock(true); music('boss');
    const p = G.player;
    addText(p.x, p.y - 140, 'Kẻ nào dám xông trại!', '#ff9a7a', 20);
    await lbWait(tok, 0.6); lock(false);
    toast('Thân này chưa có Hoa Gian Kiếm Chỉ: dùng quyền cước và F (Thái Cực Chân Thiên).', false);
    const w1 = lbWave([['thophi', cp.x - 260, cp.y - 80], ['thophi', cp.x + 200, cp.y - 60], ['thophi', cp.x + 120, cp.y + 160], ['thophi', cp.x - 160, cp.y + 200], ['thophi', cp.x + 320, cp.y + 80]], 1);
    await lbFight(tok, w1, 'qh_map');
    toast('Thổ phỉ đầu lĩnh lao ra!', false);
    const w2 = lbWave([['thophi_dau', cp.x, cp.y - 120], ['thophi', cp.x - 280, cp.y + 40], ['thophi', cp.x + 280, cp.y + 40]], 1.5);
    G.boss = w2[0];
    await lbFight(tok, w2, 'qh_map');
    G.boss = null; music('silence'); lock(true);
    await addPts(40, 10);
    st.flags.qh_hgkc = true;
    sfx('upgrade'); flash('255,190,220', 0.6); for (let i = 0; i < 3; i++) addFx('ring', p.x, p.y - 50, { color: '#ffb3cf', life: 0.5 + i * 0.2 });
    toast('Hoa Gian Kiếm Chỉ đã luyện lại ở thân này (K).', false);
    lbFlag('c35_bandit');
  },
  async function c35_nguchi(tok) {
    if (G.scene.id !== 'qh_map' && G.scene.id !== 'nguchi') { await lbScene(tok, 'qh_map', 'camp'); await lbIn(); }
    if (G.scene.id === 'qh_map') {
      const n = SCENES.qh_map.npcs.find(q => q.talk === 'qh_rumor');
      if (!F().c35_rumor) {
        lock(false); G.zones = [{ x: n.x, y: n.y, r: 90, label: 'Người giang hồ', col: 'rgba(255,220,120,0.9)' }];
        toast('Về thị trấn nghe ngóng tin giang hồ (người giang hồ ở phố chính).', false);
        await lbUntil(tok, () => G.scene.id === 'qh_map' && Math.hypot(G.player.x - n.x, G.player.y - n.y) < 110, 0.1, false);
        G.zones = null; lock(true);
        await new Promise(r => { startDialog(DIALOGUE.qh_rumor, r); });
        lbAlive(tok); lbFlag('c35_rumor');
      }
      lock(false); QH_ZONE(tok, 'nguchi');
      toast('Lên Ngũ Chỉ Phong (đường đá phía đông bắc).', false);
      await lbUntil(tok, () => G.scene.id === 'nguchi', 0.1, false);
      G.zones = null;
    }
    lock(true); const st = G.state, p = G.player; p.x = 1196; p.y = 1380; p.dir = 4; p.hp = p.maxHp; p.qi = p.maxQi;
    G.enemies = [];
    const crowd = [npc('giangho2', 520, 980, 6), npc('kiemkhach_npc', 560, 1120, 6), npc('monphai', 900, 610, 0), npc('monphai', 1500, 610, 0), npc('voluong', 1880, 1000, 2), npc('giangho2', 1850, 1140, 2)];
    let lt = npc('longtieuthien', 1196, 950, 0);
    if (!lbSeen('c36')) {
      await playScene('c35_03', { c35_03_04: async () => { for (let i = 0; i < 4; i++) { sfx('palm'); flash('255,80,80', 0.3); fx.shake = 6; await wait(0.35); } } });
      lbAlive(tok);
      await chapterCard('Chương 36', 'Luận kiếm');
      await playScene('c36_01', {}, {}, { until: 'c36_01_03_gp' });
      lbAlive(tok); lbSaw('c36');
    }
    drop(lt); music('boss');
    const b = new Enemy('ltt_boss', 1196, 950, 'boss'); G.enemies.push(b); G.boss = b; G.state.flags.boss_started = true;
    b.onHurt = () => {
      if (!b.hnBroken) { p.qi = Math.max(0, p.qi - 2); if (Math.random() < 0.3) addText(p.x, p.y - 150, 'Hải Nạp hút chân khí', '#ff9aa0', 14); }
      if (!b.hnBroken && b.hp < b.maxHp * 0.5) { b.hnBroken = true; addText(b.x, b.y - 160, 'Hải Nạp Kim Thân vỡ!', '#ffe08a', 24); pfx('crit', b.x, b.y - 50, { s: 2 }); flash('255,240,200', 0.6); fx.shake = 12; sfx('palm'); }
    };
    lock(false); toast('Long Tiểu Thiên: Hải Nạp Kim Thân hút chân khí, Luyện Ma Kiếm phá hộ thể.', false);
    await lbFight(tok, [b], 'nguchi');
    G.boss = null; music('silence'); lock(true);
    lt = npc('longtieuthien', b.x, b.y, 0); lt.down = true; G.enemies = [];
    await playScene('c36_01', { c36_01_04: async () => { flash('255,235,200', 0.8); fx.shake = 10; sfx('crash'); await stillShow('c36_luankiem', { t: 10, zoom: [1.15, 1.02], pan: [[0.3, 0.3], [0.5, 0.45]] }); } }, { c36_01_05: async () => { stillOff(); await wait(0.6); } }, { from: 'c36_01_04' });
    lbAlive(tok);
    await playScene('c36_02', { c36_02_05: async () => { flash('255,255,255', 0.8); sfx('palm'); pfx('dexp', lt.x, lt.y, { s: 0.8, speed: 1.6 }); await wait(0.3); drop(lt); } });
    lbAlive(tok); drop(lt, ...crowd); lbFlag('ch36_done');
  },
  // ---------- Chương 37 · Ngọc Giác ----------
  async function c37_ngocgiac(tok) {
    await lbScene(tok, 'qh_map', 'plaza', { dir: 0 });
    const st = G.state, p = G.player;
    const ds = [npc('detu_tcm', 1440, 1060, 4), npc('detu_tcm', 1760, 1060, 4), npc('detu_tcm', 1520, 1110, 4), npc('detu_tcm', 1680, 1110, 4)];
    await lbIn(0.7);
    if (!F().c37_ng) {
      await chapterCard('Chương 37', 'Ngọc Giác');
      await playScene('c37_01', {
        c37_01_01: async () => { flash('120,220,255', 0.7); sfx('upgrade'); pfx('sigil', p.x, p.y - 40, { s: 1.6, alpha: 0.6 }); },
        c37_01_05: async () => { await addPts(180, 15); },
      });
      lbAlive(tok); lbFlag('c37_ng');
    }
    drop(...ds);
    const hv = SCENES.qh_map.hauvien;
    const hl = npc('hoalongnguyet', hv.x, hv.y + 60, 0);
    lock(false); G.zones = [{ x: hv.x, y: hv.y + 120, r: 110, label: 'Hậu viện', col: 'rgba(255,190,220,0.9)' }];
    toast('Tới hậu viện (cổng trăng phía đông bắc sân) gặp Hoa Lộng Nguyệt.', false);
    await lbUntil(tok, () => Math.hypot(p.x - hv.x, p.y - hv.y - 120) < 120, 0.1);
    G.zones = null; lock(true); p.dir = 4;
    await playScene('c37_02');
    lbAlive(tok);
    await Promise.race([hl.walkTo(hv.x + 500, hv.y + 160, 220), wait(2)]); drop(hl);
    await playScene('c37_03', {
      c37_03_01: async () => { await fade(1, 0.4); caption('Mấy ngày sau'); await fade(0, 0.4); },
      c37_03_04: async () => { for (let i = 0; i < 10; i++) { st.points = Math.max(0, Math.round((st.points - 14) * 1000) / 1000); await wait(0.06); } },
      c37_03_05: async () => { st.learned['td.tmcl'] = true; st.skills['td.tmcl'] = 1; sfx('upgrade'); flash('255,60,90', 0.6); pfx('sigil', p.x, p.y - 40, { s: 2 }); },
    });
    lbAlive(tok); lbFlag('c37_tmcl');
  },
  async function c37_vaynui(tok) {
    await lbScene(tok, 'qh_map', 'plaza', { at: [1600, 860], dir: 0 });
    const st = G.state, p = G.player; p.hp = p.maxHp; p.qi = p.maxQi;
    if (!st.learned['td.tmcl']) { st.learned['td.tmcl'] = true; st.skills['td.tmcl'] = 1; }
    await lbIn(0.7);
    const hl = npc('hoalongnguyet', 1600, 1110, 4), vl = npc('voluong', 1460, 1100, 4);
    if (!lbSeen('c37v')) { await playScene('c37_04', {}, {}, { until: 'c37_04_04_gp' }); lbAlive(tok); lbSaw('c37v'); }
    drop(vl); music('boss');
    const es = lbWave([['vl_boss', 1460, 1100], ['monphai', 1340, 920], ['monphai', 1860, 920], ['monphai', 1320, 1080], ['monphai', 1880, 1080], ['monphai', 1750, 1110]], 1);
    lock(false); toast('Mười tám phái vây núi! Đánh lui đợt đầu rồi dùng Thiên Ma Cực Lạc công (G).', false);
    const n0 = G.tmclN || 0;
    await lbUntil(tok, () => { for (const e of es) if (!e.dead && !G.enemies.includes(e)) G.enemies.push(e); return (G.tmclN || 0) > n0 || es.every(e => e.dead); }, 0.15);
    await lbWait(tok, 0.6); lock(true); killAll(); music('silence');
    await playScene('c37_04', {}, {}, { from: 'c37_04_05' });
    lbAlive(tok); drop(hl); G.enemies = [];
    lbFlag('ch37_done');
  },
  // ---------- Chương 38 · Hàn đầm ----------
  async function c38_handam(tok) {
    let p = G.player;
    if (G.scene.id === 'qh_map') {
      lock(true);
      pfx('portal_open', p.x, p.y + 10, { s: G.scene.indoor ? 0.9 : 1.5 }); const gate = pfx('portal', p.x, p.y + 6, { s: G.scene.indoor ? 0.8 : 1.3, loop: true });
      sfx('portal'); await lbWait(tok, 1.6); p.hidden = true; flash('190,220,255', 0.9); await lbWait(tok, 0.8); gate.life = 0;
      cine.mode = 'void'; cine.t0 = cine.t; sfx('soul'); await lbWait(tok, 1.2); cine.mode = null;
    }
    await lbScene(tok, 'rung_hoang', 'start', { at: [640, 860], dir: 6 });
    p = G.player; p.applySoul(false); p.hp = p.maxHp;
    if (!F().c38_tqt) {
      const gate = pfx('portal', p.x, p.y + 6, { s: G.scene.indoor ? 0.8 : 1.3, loop: true });
      await chapterCard('Chương 38', 'Hàn đầm');
      await lbIn(0.8); gate.life = 0;
      await playScene('c38_01', { c38_01_01: async () => { lbFlag('tqt_fused'); sfx('upgrade'); flash('255,224,140', 0.7); for (let i = 0; i < 4; i++) addFx('ring', p.x, p.y - 50, { color: '#9fe8ff', life: 0.5 + i * 0.2 }); } }, {}, { until: 'c38_01_03' });
      lbAlive(tok); lock(false); toast('Thử Thiên Quan Thủ mới bên đống lửa: bấm F.', false);
      await lbUntil(tok, () => p.shieldT > 0);
      await lbWait(tok, 0.6); lock(true);
      await playScene('c38_01', {}, {}, { from: 'c38_01_03' });
      lbAlive(tok); lbFlag('c38_tqt');
    } else await lbIn();
    await lbScene(tok, 'handam', 'start', { hidden: true }); p = G.player;
    const tl = npc('thonglinh_hyl', 900, 720, 0), dg = npc('diatang', 1060, 720, 0), ss = [npc('satthu', 760, 800, 7), npc('satthu', 1180, 820, 1), npc('satthu', 980, 880, 4)];
    G.camFocus = { x: 950, y: 780 };
    await lbIn(0.7);
    pfx('snow', 700, 760, { s: 2, add: true, alpha: 0.7 }); pfx('snow', 1250, 720, { s: 2, add: true, alpha: 0.7, delay: 0.6 });
    await playScene('c38_02', {}, {}, { until: 'c38_02_03' });
    lbAlive(tok); p.hidden = false; p.x = 560; p.y = 860; p.dir = 6; G.camFocus = null;
    lock(false); toast('Dùng Thiên Ma Cực Lạc công (G).', false);
    const n0 = G.tmclN || 0;
    await lbUntil(tok, () => (G.tmclN || 0) > n0, 0.1);
    await lbWait(tok, 0.5); lock(true);
    for (const n of [tl, ...ss]) addText(n.x, n.y - 140, '!', '#ff8080', 26);
    await playScene('c38_02', {}, {}, { from: 'c38_02_03' });
    lbAlive(tok);
    await playScene('c38_03');
    lbAlive(tok); drop(tl, dg, ...ss); lbFlag('c38_cow');
  },
  // ---------- Chương 39 · Đệ nhất cận vệ ----------
  async function c39_cuu(tok) {
    await lbScene(tok, 'handam', 'start', { hidden: true });
    const p = G.player;
    const vn = npc('vinhudao', 900, 740, 0);
    let tl = npc('thonglinh_hyl', 1180, 820, 2);
    G.camFocus = { x: 950, y: 780 };
    await lbIn(0.7);
    if (!lbSeen('c39')) {
      await chapterCard('Chương 39', 'Đệ nhất cận vệ');
      await playScene('c39_01', {
        c39_01_03: async () => { p.hidden = false; p.x = 520; p.y = 860; G.camFocus = null; await walkP(800, 800, 380); flash('255,224,140', 0.5); },
      }, {}, { until: 'c39_01_05_gp' });
      lbAlive(tok); lbSaw('c39');
    } else { p.hidden = false; p.x = 760; p.y = 820; G.camFocus = null; }
    drop(tl); music('boss');
    const es = lbWave([['hyl_sat', 1200, 820], ['hyl_sat', 1150, 660], ['hyl_sat', 1300, 900], ['hyl_lead', 1250, 740], ['hyl_sat', 600, 680]], 0.8);
    lock(false); toast('Bảo vệ Vi Như Đạo. F: Thiên Quan Thủ dội lại một nửa lực đánh.', false);
    await lbFight(tok, es, 'handam');
    music('silence'); lock(true);
    await playScene('c39_01', {}, {}, { from: 'c39_01_06' });
    lbAlive(tok);
    await playScene('c39_02');
    lbAlive(tok); drop(vn); lbFlag('ch39_done');
  },
  // ---------- Chương 40 · Ma Tình Tông ----------
  async function c40_tongchu(tok) {
    await lbScene(tok, 'tongchu_phong', 'start', { at: [836, 860], dir: 4 });
    const tc = npc('tongchu', 836, 690, 0), vn = npc('vinhudao', 1000, 740, 2);
    await chapterCard('Chương 40', 'Đại hội tông môn');
    await lbIn(0.7);
    await playScene('c40_01');
    lbAlive(tok);
    await playScene('c40_02');
    lbAlive(tok); drop(tc, vn); lbFlag('ch40_done');
  },
  // ---------- Chương 41 · Sòng bạc Kim Loan ----------
  async function c41_kimloan(tok) {
    if (!F().c41_go) {
      await lbScene(tok, 'phong', 'start', { at: [980, 820], dir: 1 });
      const tt = npc('tantamtu', 760, 760, 7), nn = npc('nguyetnhu', 640, 800, 6);
      await lbIn(0.7);
      await chapterCard('Chương 41', 'Sòng bạc Kim Loan');
      await playScene('c41_01', { c41_01_06: async () => { await walkP(900, 790, 160); } });
      lbAlive(tok); drop(tt, nn); lbFlag('c41_go');
    }
    await lbScene(tok, 'kimloan', 'start', { at: [836, 860], dir: 4 });
    const st = G.state;
    const t2 = npc('tantamtu', 930, 760, 2), gb = [npc('conbac', 620, 720, 6), npc('conbac', 1080, 700, 2), npc('chusongbac', 836, 680, 0)];
    await lbIn(0.6);
    if (!lbSeen('c41b')) { await playScene('c41_02', {}, {}, { until: 'c41_02_10' }); lbAlive(tok); lbSaw('c41b'); }
    // đánh bạc: đứng vào vòng Lớn hoặc Nhỏ, ba ván
    G.zones = [{ x: 600, y: 830, r: 90, label: 'Lớn', id: 'big' }, { x: 1080, y: 830, r: 90, label: 'Nhỏ', id: 'small' }];
    lock(false); toast('Đứng vào vòng Lớn hoặc Nhỏ để đặt cược (3 ván).', false);
    let n = 0, inZ = null, busy = false;
    await lbUntil(tok, () => {
      if (busy) return false;
      const p = G.player, z = G.zones && G.zones.find(z => Math.hypot(p.x - z.x, (p.y - z.y) / 0.6) < z.r);
      if (z && z !== inZ) {
        inZ = z; busy = true; sfx('step'); fx.shake = 3;
        const d = [1, 2, 3].map(() => 1 + Math.floor(Math.random() * 6)), sum = d[0] + d[1] + d[2], big = sum >= 11;
        caption(`Xúc xắc: ${d.join(' · ')} = ${sum} · ${big ? 'Lớn' : 'Nhỏ'}`);
        setTimeout(() => { if ((z.id === 'big') === big) { st.points = Math.round((st.points + 3) * 1000) / 1000; sfx('ding'); toast('Thắng! Con bạc xung quanh tức đỏ mặt.', false); } else toast('Thua rồi... Tần Tâm Từ liếc ngươi một cái.', false); n++; busy = false; }, 800);
      } else if (!z) inZ = null;
      return n >= 3;
    }, 0.1);
    G.zones = null; lock(true);
    await playScene('c41_02', {}, {}, { from: 'c41_02_10' });
    lbAlive(tok);
    await playScene('c41_03', { c41_03_04: async () => { flash('255,170,220', 0.3); } }, {
      c41_03_03: async () => { await fade(1, 0.5); API.loadScene('kimloan_ham', 'start'); lock(true); G.player.x = 760; G.player.y = 840; G.player.dir = 4; t2.x = 900; t2.y = 840; G.npcs.push(t2); await fade(0, 0.5); },
    });
    lbAlive(tok); drop(t2, ...gb); lbFlag('ch41_done');
  },
  // ---------- Chương 42–43 ----------
  async function c42_donhang(tok) {
    await lbScene(tok, 'kimloan_ham', 'start', { at: [760, 840], dir: 4 });
    const t2 = npc('tantamtu', 900, 840, 4), th = npc('thientamhieu', 836, 680, 0), gd = [npc('satthu', 660, 700, 7), npc('satthu', 1010, 700, 1)];
    await lbIn(0.6);
    await chapterCard('Chương 42', 'Đơn hàng hai mươi vạn');
    await playScene('c42_01', {
      c42_01_06: async () => { sfx('qi2'); flash('20,10,30', 0.6); for (let i = 0; i < 6; i++) particle(t2.x + (Math.random() - 0.5) * 120, t2.y - 60, { col: [20, 10, 30], life: 0.8 }); },
      c42_01_07: async () => { fx.shake = 8; },
    });
    lbAlive(tok);
    await playScene('c42_02', { c42_02_06: async () => { await addPts(20, 8); } });
    lbAlive(tok); drop(th, ...gd, t2); lbFlag('ch42_done');
    await lbScene(tok, 'tongchu_phong', 'start', { at: [836, 860], dir: 4 });
    const tc = npc('tongchu', 836, 690, 0), vn = npc('vinhudao', 1000, 740, 2);
    await lbIn(0.6);
    await chapterCard('Chương 43', 'Tứ trưởng lão');
    await playScene('c43_01');
    lbAlive(tok); drop(tc, vn); lbFlag('ch43_done');
  },
  // ---------- Chương 44 · Kiếm khí nở hoa ----------
  async function c44_duoitrang(tok) {
    await lbScene(tok, 'matinh', 'tongchu', { at: [560, 1000], dir: 4 });
    G.scene.night = true;
    const v = npc('vinhudao', 560, 900, 0);
    let tt;
    await lbIn(0.7);
    await chapterCard('Chương 44', 'Kiếm khí nở hoa');
    await playScene('c44_01', {
      c44_01_04: async () => { sfx('palm'); flash('180,220,255', 0.5); fx.shake = 6; },
      c44_01_06: async () => { await Promise.race([v.walkTo(400, 760, 260), wait(1.5)]); drop(v); },
      c44_01_07: async () => { tt = npc('tantamtu', 760, 980, 2); },
    });
    lbAlive(tok); drop(v); if (tt) drop(tt); G.scene.night = false; lbFlag('c44_trang');
  },
  async function c44_kiemkhi(tok) {
    await lbScene(tok, 'rung_hoang', 'start', { at: [640, 840], dir: 6 });
    G.enemies = [[1000, 800], [1250, 860], [1180, 720]].map(([x, y]) => new Enemy('da_tang', x, y, 'rock'));
    await lbIn(0.6);
    if (!lbSeen('c44k')) { await playScene('c44_02', {}, {}, { until: 'c44_02_03_gp' }); lbAlive(tok); lbSaw('c44k'); }
    lock(false); toast('Bắn Hoa Gian Kiếm Chỉ (K) vào đá tảng (3 lần).', false);
    const p = G.player; let hits = 0, was = p.cd['td.hgkc'] || 0;
    await lbUntil(tok, () => { const now = p.cd['td.hgkc'] || 0; if (now > was + 0.3) hits++; was = now; return hits >= 3; }, 0.05);
    await lbWait(tok, 0.8); lock(true); G.enemies = [];
    const tc = npc('truyencong', 900, 700, 1);
    await playScene('c44_02', {}, { c44_02_08: async () => { pfx('snow', tc.x, tc.y - 40, { s: 1.4 }); drop(tc); } }, { from: 'c44_02_04' });
    lbAlive(tok); drop(tc); lbFlag('c44_rocks');
  },
  // ---------- Chương 45 · Lời khai ----------
  async function c45_loikhai(tok) {
    await lbScene(tok, 'tongchu_phong', 'start', { at: [836, 860], dir: 4 });
    const tc = npc('tongchu', 836, 690, 0), vn = npc('vinhudao', 1040, 740, 2), tt = npc('tantamtu', 640, 780, 6), by = npc('bachngocyen', 836, 770, 0);
    await lbIn(0.6);
    if (!lbSeen('c45')) {
      await playScene('c44_03'); lbAlive(tok);
      await chapterCard('Chương 45', 'Lời khai');
      await playScene('c45_01', {}, {}, { until: 'c45_01_06_gp' }); lbAlive(tok); lbSaw('c45');
    }
    lock(false); toast('Đứng sát Bạch Ngọc Yến, giơ Niết Bàn Chỉ (L).', false);
    const p = G.player; let was = p.cd['td.nbc'] || 0;
    await lbUntil(tok, () => { const now = p.cd['td.nbc'] || 0, hit = now > was + 0.5 && Math.hypot(p.x - by.x, p.y - by.y) < 200; was = now; return hit; }, 0.05);
    lock(true); lbFlag('c45_nbc');
    await playScene('c45_01', { c45_01_08: async () => { await addPts(12, 6); } }, {}, { from: 'c45_01_07' });
    lbAlive(tok);
    await playScene('c45_02'); lbAlive(tok);
    drop(by, vn);
    await playScene('c45_03'); lbAlive(tok);
    drop(tc, tt); lbFlag('ch45_done');
  },
  // ---------- Chương 46–47 · Đại hội tông môn ----------
  async function c46_daihoi(tok) {
    await lbScene(tok, 'vandai', 'start', { at: [960, 900], dir: 4 });
    const crowd = []; for (let i = 0; i < 6; i++) crowd.push(npc(i % 2 ? 'detu_mt' : 'dongmon', 520 + i * 130, 990 + (i % 2) * 40, 4));
    const tc = npc('tongchu', 960, 600, 0), ol = npc('olinhtien', 760, 640, 0), nh = npc('nguhuyenco', 1160, 640, 0), vn = npc('vinhudao', 1300, 680, 0);
    const dp = npc('diephophap', 620, 700, 0), tt = npc('tantamtu', 1080, 860, 0);
    await lbIn(0.7);
    await chapterCard('Chương 46', 'Đại hội tông môn');
    let girls = [];
    await playScene('c46_01', {
      c46_01_06: async () => { girls = [npc('manhthanhlien', 840, 820, 0), npc('yeunu', 720, 860, 0), npc('yeunu2', 1160, 860, 0), npc('yeunu3', 600, 830, 0), npc('yeunu4', 1280, 830, 0)]; sfx('ding'); },
      c46_01_08: async () => { await addPts(15, 6); },
    });
    lbAlive(tok); drop(...girls);
    let by;
    await playScene('c46_02', { c46_02_04: async () => { by = npc('bachngocyen', 960, 760, 0); } });
    lbAlive(tok);
    await chapterCard('Chương 47', 'Nội loạn');
    await playScene('c47_01', {
      c47_01_06: async () => { await Promise.race([vn.walkTo(by.x + 60, by.y - 10, 600), wait(1)]); sfx('palm'); flash('255,40,40', 0.7); fx.shake = 12; pfx('g_ice', by.x, by.y - 20, { s: 0.6, speed: 1.2, world: true, fb: 'dexp', fbS: 0.5 }); by.down = true; },
      c47_01_08: async () => { flash('255,255,255', 0.5); fx.shake = 14; sfx('crash'); pfx('g_heavy', 860, 660, { s: 1.2, world: true, fb: 'crit', fbS: 1.4 }); },
    });
    lbAlive(tok);
    const dm = npc('diemmilinh', 520, 640, 6);
    await playScene('c47_02', {
      c47_02_02: async () => { for (let i = 0; i < 3; i++) { sfx('palm'); pfx(['g_fire', 'g_ice', 'g_tim'][i], 700 + i * 200, 620, { s: 0.9, world: true, fb: 'crit', fbS: 1.2 }); fx.shake = 8; await wait(0.25); } },
      c47_02_05: async () => { const sy = npc('suyennhi', 1200, 960, 1); await Promise.race([sy.walkTo(1020, 920, 260), wait(1.2)]); },
    });
    lbAlive(tok); G.npcs = []; lbFlag('ch47_done');
  },
  // ---------- Chương 48 · Sơn môn đại trận ----------
  async function c48_daitran(tok) {
    await lbScene(tok, 'matinh', 'cong', { at: [1200, 1300], dir: 4 });
    const girls = [npc('manhthanhlien', 1080, 1340, 0), npc('yeunu', 1320, 1340, 0), npc('yeunu2', 1200, 1400, 0), npc('yeunu4', 980, 1400, 0)];
    let dp = npc('diephophap', 1200, 1080, 0);
    await lbIn(0.7);
    if (!lbSeen('c48')) { await chapterCard('Chương 48', 'Sơn môn đại trận'); await playScene('c48_01', {}, {}, { until: 'c48_01_05_gp' }); lbAlive(tok); lbSaw('c48'); }
    drop(dp); music('boss'); lock(false);
    toast('Đánh lui đệ tử của Diệp hộ pháp.', false);
    const es = lbWave([['de_tu_diep', 1000, 1100], ['de_tu_diep', 1400, 1100], ['de_tu_diep', 1200, 1020], ['de_tu_diep', 900, 1250]], 1);
    await lbFight(tok, es, 'matinh');
    music('silence'); lock(true); lbFlag('c48_win');
    const nh = npc('nguhuyenco', 1200, 1080, 0), ol = npc('olinhtien', 1000, 1000, 0); dp = npc('diephophap', 1300, 1060, 2);
    await playScene('c48_01', { c48_01_08: async () => { sfx('palm'); flash('120,255,160', 0.5); dp.down = true; fx.shake = 8; } }, {}, { from: 'c48_01_06' });
    lbAlive(tok);
    G.barrier = { x: 1200, y: 1500, r: 1400, k: 0 };
    await playScene('c48_02', { c48_02_04: async () => { sfx('soul'); for (let i = 0; i <= 20; i++) { G.barrier.k = i / 20; await wait(0.04); } flash('170,140,255', 0.6); } });
    lbAlive(tok); drop(...girls, nh, ol, dp); lbFlag('ch48_done');
  },
  // ---------- Chương 49 · Hỏa Liên Cô ----------
  async function c49_hoalien(tok) {
    await lbScene(tok, 'matinh', 'cong', { at: [1200, 1420], dir: 0 });
    G.barrier = { x: 1200, y: 1500, r: 1400, k: 1 };
    const p = G.player;
    await lbIn(0.7);
    if (!lbSeen('c49')) {
      await chapterCard('Chương 49', 'Hỏa Liên Cô');
      await playScene('c49_01', {}, {}, { until: 'c49_01_02_gp' }); lbAlive(tok);
      lock(false); toast('Bắn Hoa Gian Kiếm Chỉ (K) vào màn đại trận.', false);
      let was = p.cd['td.hgkc'] || 0;
      await lbUntil(tok, () => { const now = p.cd['td.hgkc'] || 0, ok = now > was + 0.3; was = now; return ok; }, 0.05);
      await lbWait(tok, 0.6); lock(true);
      pfx('sigil', p.x, p.y - 300, { s: 2, alpha: 0.7 });
      const tt = npc('tantamtu', 1300, 1380, 0), nn = npc('nguyetnhu', 1350, 1560, 0);
      await playScene('c49_01', {}, {}, { from: 'c49_01_03' }); lbAlive(tok);
      const hl = npc('hoalienco', 1500, 1560, 1);
      await playScene('c49_02', { c49_02_01: async () => { sfx('palm'); flash('255,120,40', 0.8); fx.shake = 14; pfx('g_fire', tt.x, tt.y - 30, { s: 0.7, world: true, fb: 'dexp', fbS: 0.6 }); } }, {}, { until: 'c49_02_05_gp' });
      lbAlive(tok); drop(hl, tt, nn); lbSaw('c49');
    }
    const boss = new Enemy('hlc_chase', 1500, 1560, 'boss'); G.enemies.push(boss); G.state.flags.boss_started = true;
    G.zones = [{ x: 1200, y: 1180, r: 110, label: 'Sơn môn', col: 'rgba(170,140,255,0.9)' }];
    lock(false); toast('Chạy vào trong sơn môn đại trận!', false); music('boss');
    await lbUntil(tok, () => { if (!G.enemies.includes(boss)) G.enemies.push(boss); const z = G.zones[0]; return Math.hypot(p.x - z.x, (p.y - z.y) / 0.5) < z.r; }, 0.1);
    G.zones = null; G.enemies = []; music('silence'); lock(true);
    const t3 = npc('tantamtu', 1260, 1150, 2);
    await playScene('c49_02', {}, {}, { from: 'c49_02_06' });
    lbAlive(tok); drop(t3); lbFlag('ch49_done');
  },
  // ---------- Chương 50 · Phản đồ ----------
  async function c50_phando(tok) {
    await lbScene(tok, 'matinh', 'cong', { hidden: true, at: [1200, 1500] });
    G.barrier = { x: 1200, y: 1500, r: 1400, k: 1 }; G.camFocus = { x: 1200, y: 1500 };
    const hl = npc('hoalienco', 1100, 1520, 0), dh = npc('danghongtran', 1250, 1500, 0), cq = [npc('satthu', 980, 1560, 0), npc('satthu', 1400, 1560, 0)];
    await lbIn(0.7);
    await chapterCard('Chương 50', 'Phản đồ');
    await playScene('c50_01');
    lbAlive(tok); drop(hl, dh, ...cq);
    await lbScene(tok, 'vandai', 'start', { at: [960, 900], dir: 4 });
    const tc = npc('tongchu', 960, 620, 0), ol = npc('olinhtien', 820, 600, 0), dm = npc('diemmilinh', 1100, 600, 0), nh = npc('nguhuyenco', 700, 760, 6), vn = npc('vinhudao', 1240, 760, 2), tt = npc('tantamtu', 1060, 880, 0);
    ol.down = dm.down = true;
    G.barrier = { x: 960, y: 900, r: 1400, k: 1 };
    await lbIn(0.6);
    await playScene('c50_02'); lbAlive(tok);
    await playScene('c50_03', {
      c50_03_02: async () => { sfx('crash'); flash('170,140,255', 0.9); fx.shake = 16; pfx('dexp', vn.x, vn.y, { s: 1 }); pfx('g_ice', vn.x, vn.y - 20, { s: 0.9, speed: 1.1, world: true }); G.barrier = null; },
    });
    lbAlive(tok); drop(tc, ol, dm, nh, vn, tt); G.barrier = null; lbFlag('ch50_done');
  },
  // ---------- Chương 51 · Lật ngược thế cờ ----------
  async function c51_latnguoc(tok) {
    await lbScene(tok, 'vandai', 'start', { at: [960, 940], dir: 0 });
    const p = G.player;
    let tc = npc('tongchu', 960, 620, 0), ol = npc('olinhtien', 820, 640, 0), dm = npc('diemmilinh', 1100, 640, 0), nh = npc('nguhuyenco', 640, 780, 6), vn = npc('vinhudao', 1260, 760, 2), tt = npc('tantamtu', 1120, 900, 0);
    let hl = npc('hoalienco', 1420, 640, 2), dh = npc('danghongtran', 1500, 760, 2), hd = npc('hoangdinhtien', 1420, 880, 2);
    ol.down = dm.down = nh.down = true;
    await lbIn(0.7);
    await chapterCard('Chương 51', 'Lật ngược thế cờ');
    await playScene('c51_01', {}, {}, { until: 'c51_01_11_gp' }); lbAlive(tok);
    // lén chữa cho ba trưởng lão bằng Niết Bàn Chỉ
    const pts = [[ol, 'Ô Linh Tiên'], [dm, 'Diệm Mi Linh'], [nh, 'Ngư Huyền Cơ']], done = new Set();
    G.zones = pts.map(([n, l]) => ({ x: n.x, y: n.y + 30, r: 90, label: l, col: 'rgba(120,255,170,0.9)' }));
    lock(false); toast('Đến cạnh từng trưởng lão, bấm L (Niết Bàn Chỉ).', false);
    let was = p.cd['td.nbc'] || 0;
    await lbUntil(tok, () => {
      const now = p.cd['td.nbc'] || 0, used = now > was + 0.3; was = now;
      if (used) for (const [n, l] of pts) if (!done.has(n) && Math.hypot(p.x - n.x, (p.y - n.y) * 1.4) < 150) {
        done.add(n); n.down = false; pfx('g_nbc', n.x, n.y - 40, { s: 0.7, world: true }); sfx('heal'); addText(n.x, n.y - 140, 'Chân khí hồi phục', '#9fffc0', 18);
        G.zones = G.zones.filter(z => z.label !== l);
      }
      return done.size === pts.length;
    }, 0.05);
    G.zones = null; lock(true); await addPts(6, 6);
    await playScene('c51_02', {
      c51_02_05: async () => { sfx('palm'); flash('255,210,90', 0.6); fx.shake = 10; pfx('g_heavy', tc.x, tc.y - 20, { s: 1.1, world: true }); },
      c51_02_08: async () => { sfx('palm'); pfx('g_doc', nh.x, nh.y - 30, { s: 0.9, world: true }); fx.shake = 8; },
    }, {}, { until: 'c51_02_09_gp' }); lbAlive(tok);
    // ===== Đại chiến tông môn: hai phe kéo ra đại quảng trường (bản đồ lớn riêng) =====
    caption('Đặng Hồng Trần phất tay, hai tông cùng tràn ra đại quảng trường trước chính điện.');
    await lbScene(tok, 'dctm', 'start', { dir: 4 });
    const C = G.scene.def.spots.center;
    const T = (id, dx, dy, d) => npc(id, C[0] + dx, C[1] + dy, d);
    const wtc = T('tongchu', -260, -360, 6), wdh = T('danghongtran', 260, -360, 2), whl = T('hoalienco', -700, -120, 6), wnh = T('nguhuyenco', 700, -120, 2), whd = T('hoangdinhtien', 950, -40, 2);
    const wol = T('olinhtien', -980, -40, 6), wdm = T('diemmilinh', -560, 260, 6), wtt = T('tantamtu', -140, 420, 6), wvn = T('vinhudao', 1150, 250, 2);
    wvn.alpha = 0.6;
    const p2 = G.player; p2.x = C[0]; p2.y = C[1] + 620;
    await lbIn(0.6);
    lock(false); music('boss'); toast('Bảo vệ Tần Tâm Từ: đánh lui đệ tử Cực Lạc Quan. Các Tiên Thiên đang giao chiến khắp quảng trường.', false);
    const es = lbWave([['clq_de', C[0] + 420, C[1] + 520], ['clq_de', C[0] - 480, C[1] + 560], ['clq_de', C[0] + 560, C[1] + 300], ['clq_de', C[0] - 600, C[1] + 300], ['clq_de', C[0], C[1] + 600]], 1);
    const duel1 = sectBattle([[wtc, wdh], [wnh, whd], [whl, wol]], { floor: 0.3 });
    try { await lbFight(tok, es, 'dctm'); } finally { duel1.end(); }
    // Tạ Diệm lùi ra mép quảng trường đứng xem: hai tông đại chiến
    lock(true); p2.dir = 4;
    caption('Đệ tử hai tông ùa vào từ sơn môn và hành lang. Tạ Diệm lùi ra mép quảng trường đứng xem.');
    await Promise.race([walkP(C[0] + 900, C[1] + 560, 260), wait(2)]);
    const mt = [], cl = [];
    for (let i = 0; i < 12; i++) {
      const row = Math.floor(i / 6), sx = C[0] - 1150 + (i % 6) * 460, sy = C[1] + 80 + row * 380;
      mt.push(npc(i % 2 ? 'detu_a' : 'detu_mt', sx - 80, sy, 2));
      cl.push(npc(i % 2 ? 'detu_clq2' : 'detu_clq', sx + 80, sy, 6));
    }
    const ex = [npc('detu_clq', wdm.x + 160, wdm.y, 6), npc('detu_clq2', wtt.x + 160, wtt.y, 6)];
    const pairs = [[wtc, wdh], [wnh, whd], [wol, whl], [wdm, ex[0]], [wtt, ex[1]], ...mt.map((m, i) => [m, cl[i]])];
    const z0 = G.scene.zoom; G.scene.setZoom(0.82);
    const war = sectBattle(pairs, { floor: 0.2 });
    // máy quay lướt qua từng cặp giao đấu
    toast('Tiên Thiên cảnh giao thủ: mỗi chiêu của Dục Hồng Nhan và Đặng Hồng Trần đều đủ san phẳng cả quảng trường.', false);
    for (const n of [null, wtc, wnh, wol, mt[3], null]) { G.camFocus = n ? { x: n.x, y: n.y - 80 } : { x: C[0], y: C[1] + 150 }; await wait(2.6); lbAlive(tok); }
    war.end(); G.camFocus = null; G.scene.setZoom(z0);
    drop(...mt, ...cl, ...ex, wtc, wdh, whl, wnh, whd, wol, wdm, wtt, wvn);
    // quay về Vân Đài trước chính điện cho phần sau của chương
    await lbScene(tok, 'vandai', 'start', { at: [560, 960], dir: 0 });
    tc = npc('tongchu', 960, 620, 0); ol = npc('olinhtien', 820, 640, 0); dm = npc('diemmilinh', 1100, 640, 0); nh = npc('nguhuyenco', 640, 780, 6); vn = npc('vinhudao', 1260, 760, 2); tt = npc('tantamtu', 1120, 900, 0);
    hl = npc('hoalienco', 1420, 640, 2); dh = npc('danghongtran', 1500, 760, 2); hd = npc('hoangdinhtien', 1420, 880, 2);
    await lbIn(0.5);
    for (const n of [tc, dh, hl, hd, nh, ol, dm, tt]) n.dir = n.x < 960 ? 2 : 6;
    music('silence'); lock(true);
    await playScene('c51_03', {
      c51_03_02: async () => { sfx('crash'); flash('255,80,80', 0.9); fx.shake = 16; pfx('dexp', hl.x, hl.y, { s: 1 }); hl.down = true; },
      c51_03_05: async () => { dh.dir = dir8(tc.x - dh.x, tc.y - dh.y); dh.act = { anim: 'ult', t: 0, dur: 1.3 }; pfx('botat', dh.x, dh.y - 20, { s: 2.2, speed: 0.8, world: true }); sfx('soul'); flash('200,140,255', 0.7); pfx('g_tim', dh.x, dh.y - 60, { s: 1.6, world: true }); pfx('sigil', dh.x, dh.y - 120, { s: 1.6, alpha: 0.8 }); fx.shake = 12; },
      c51_03_06: async () => { tc.dir = dir8(dh.x - tc.x, dh.y - tc.y); tc.act = { anim: 'ult', t: 0, dur: 1.3 }; await wait(0.6); pfx('phuonghoang', tc.x, tc.y - 40, { s: 2.2, speed: 0.9, world: true }); sfx('crash'); flash('255,120,190', 1); fx.shake = 18; pfx('g_madiem', tc.x, tc.y - 60, { s: 1.8, world: true }); pfx('dexp', (tc.x + dh.x) / 2, tc.y, { s: 1.2 }); },
      c51_03_07: async () => { await Promise.race([walkP(560, 960, 260), wait(1.4)]); },
      c51_03_08: async () => { tt.x = 640; tt.y = 940; },
      c51_03_10: async () => { drop(dh, hd); hl.down = false; await Promise.race([hl.walkTo(1800, 700, 420), wait(0.6)]); drop(hl); },
      c51_03_11: async () => { G.barrier = { x: 960, y: 900, r: 1400, k: 0 }; sfx('soul'); for (let i = 0; i <= 20; i++) { G.barrier.k = i / 20; await wait(0.04); } flash('170,140,255', 0.6); },
      c51_03_13: async () => { sfx('dash'); await Promise.race([tc.walkTo(1800, 600, 520), wait(0.6)]); drop(tc); },
    });
    lbAlive(tok); drop(ol, dm, nh, vn, tt, hl); G.barrier = null; lbFlag('ch51_done');
  },
  // ---------- Chương 52 · Diệp Cô Thôn ----------
  async function c52_dieccothon(tok) {
    if (!lbSeen('c52')) {
      await lbScene(tok, 'vandai', 'start', { at: [960, 900], dir: 0 });
      const ol = npc('olinhtien', 820, 640, 0), dm = npc('diemmilinh', 1100, 640, 0), nh = npc('nguhuyenco', 960, 600, 0), tt = npc('tantamtu', 1100, 880, 6);
      G.barrier = { x: 960, y: 900, r: 1400, k: 1 };
      await lbIn(0.7);
      await chapterCard('Chương 52', 'Diệp Cô Thôn');
      await playScene('c52_01', { c52_01_08: async () => { sfx('thud'); pfx('g_rong', nh.x, nh.y - 50, { s: 0.9, world: true }); fx.shake = 6; } });
      lbAlive(tok);
      await Promise.race([walkP(960, 1000, 220), wait(1.2)]); G.player.hidden = true;
      tt.walkTo(900, 720, 160);
      await playScene('c52_02'); lbAlive(tok);
      drop(ol, dm, nh, tt); lbSaw('c52');
    }
    await lbScene(tok, 'hauson', 'start', { dir: 0 });
    const p = G.player;
    await lbIn(0.7); caption('Rừng sau núi Ma Tình');
    G.zones = [{ x: 1400, y: 1360, r: 120, label: 'Khoảng rừng trống' }];
    lock(false); toast('Đi vào rừng, hướng về phía tông chủ đang truy địch.', false);
    await lbUntil(tok, () => Math.hypot(p.x - 1400, (p.y - 1360) * 1.4) < 160, 0.1);
    G.zones = null; lock(true);
    await playScene('c52_03', {}, {}, { until: 'c52_03_06_gp' }); lbAlive(tok);
    const dp = npc('diephophap', p.x + 260, p.y - 160, 5);
    sfx('dash'); toast('Bấm F (Thiên Quan Thủ) đỡ đòn!', false); lock(false);
    await lbUntil(tok, () => p.shieldT > 0, 0.05);
    lock(true);
    await Promise.race([dp.walkTo(p.x + 70, p.y - 20, 700), wait(0.4)]);
    sfx('parry'); flash('255,230,120', 0.9); fx.shake = 16; pfx('g_shield', p.x, p.y - 50, { s: 1.3, world: true }); pfx('crit', dp.x, dp.y - 50, { s: 1 });
    await Promise.race([dp.walkTo(p.x + 320, p.y - 40, 600), wait(0.5)]);
    await playScene('c52_03', {}, {}, { from: 'c52_03_07' });
    lbAlive(tok); drop(dp); lbFlag('ch52_done');
  },
  // ---------- Chương 53 · Cong thẳng như ý ----------
  async function c53_congthang(tok) {
    await lbScene(tok, 'hauson', 'clearing', { at: [1400, 1420], dir: 0 });
    const p = G.player;
    if (!lbSeen('c53')) {
      const dp = npc('diephophap', 1400, 1180, 0);
      await lbIn(0.7);
      await chapterCard('Chương 53', 'Cong thẳng như ý');
      await playScene('c53_01', {
        c53_01_02: async () => { sfx('swing'); pfx('g_hgkc3', p.x + 30, p.y - 50, { s: 0.8, world: true, ang: -1.57 }); flash('255,170,220', 0.5); },
        c53_01_03: async () => { sfx('palm'); pfx('crit', dp.x, dp.y - 10, { s: 0.9 }); fx.shake = 10; addText(dp.x, dp.y - 150, 'Kiếm khí đổi hướng!', '#ffc6dd', 20); },
        c53_01_06: async () => { await Promise.race([dp.walkTo(1400, 900, 260), wait(0.8)]); },
      }, {}, { until: 'c53_01_09_gp' });
      lbAlive(tok); drop(dp); lbSaw('c53');
    } else await lbIn(0.6);
    lock(false); music('boss');
    toast('Hạ Diệp Cô Thôn! F đỡ đòn để phản chấn, L tự chữa thương.', false);
    const boss = new Enemy('dct_boss', 1400, 1060, 'boss'); G.enemies.push(boss); G.state.flags.boss_started = true;
    // hắn bị kiếm chỉ đâm vào chân: không chạy được, chỉ còn cách liều mạng; dừng khi hắn kiệt sức
    await lbUntil(tok, () => {
      if (G.scene.id !== 'hauson') return false;
      if (!G.enemies.includes(boss) && !boss.dead) G.enemies.push(boss);
      G.state.flags.boss_started = true;
      if (boss.hp < boss.maxHp * 0.12 && !boss.dead) boss.invuln = 99;
      return boss.dead || boss.hp < boss.maxHp * 0.12;
    }, 0.1);
    G.enemies = []; music('silence'); lock(true);
    const dp2 = npc('diephophap', boss.x, boss.y, 0);
    sfx('crash'); fx.shake = 10;
    await playScene('c53_02', {
      c53_02_04: async () => { pfx('g_nbc', p.x, p.y - 40, { s: 0.7, world: true }); sfx('heal'); p.hp = p.maxHp; },
    });
    lbAlive(tok); drop(dp2); lbFlag('ch53_done');
  },
  // ---------- Chương 54 · Vĩnh biệt ----------
  async function c54_vinhbiet(tok) {
    await lbScene(tok, 'hauson', 'clearing', { at: [1400, 1420], dir: 0 });
    const p = G.player;
    const dp = npc('diephophap', 1400, 1200, 0);
    await lbIn(0.7);
    await chapterCard('Chương 54', 'Vĩnh biệt');
    let tt;
    await playScene('c54_01', {
      c54_01_01: async () => { pfx('g_doc', dp.x, dp.y - 50, { s: 1, world: true }); sfx('thud'); fx.shake = 6; },
      c54_01_02: async () => { tt = npc('tantamtu', 1200, 1100, 2); sfx('palm'); flash('255,120,200', 0.8); fx.shake = 14; pfx('g_tim', dp.x, dp.y - 40, { s: 1, world: true }); },
      c54_01_04: async () => { sfx('swing'); pfx('g_hgkc3', p.x, p.y - 50, { s: 1.1, world: true, ang: -1.57 }); flash('255,180,220', 0.7); fx.shake = 12; dp.down = true; },
      c54_01_06: async () => { await Promise.race([tt.walkTo(1340, 1400, 220), wait(1)]); },
    }, {}, { until: 'c54_01_09_gp' });
    lbAlive(tok);
    G.zones = [{ x: 1400, y: 820, r: 130, label: 'Hẻm núi' }];
    lock(false); toast('Đi lên hẻm núi phía bắc.', false);
    tt.walkTo(1400, 860, 200);
    await lbUntil(tok, () => Math.hypot(p.x - 1400, (p.y - 820) * 1.4) < 170, 0.1);
    G.zones = null; lock(true); drop(tt);
    // hẻm núi: tông chủ và Đặng Hồng Trần, rồi Vi Như Đạo
    await fade(1, 0.5); lbAlive(tok);
    p.x = 1320; p.y = 760; p.dir = 0;
    const tt2 = npc('tantamtu', 1250, 780, 0), tc = npc('tongchu', 1400, 520, 4), dh = npc('danghongtran', 1420, 420, 0);
    G.camFocus = { x: 1400, y: 560 };
    await lbIn(0.6); caption('Hẻm núi sau Ma Tình Tông');
    await playScene('c54_02', {
      c54_02_07: async () => { sfx('crash'); flash('255,60,60', 0.6); dh.down = true; },
    });
    lbAlive(tok); drop(dh);
    const vn = npc('vinhudao', 1480, 470, 6); vn.down = true;
    await playScene('c54_03', {
      c54_03_05: async () => { addFx('ring', vn.x, vn.y - 30, { color: '#a050ff', life: 0.6 }); },
      c54_03_09: async () => { await Promise.race([walkP(1420, 620, 160), wait(1)]); },
      c54_03_13: async () => { await fade(1, 1.2); drop(vn); await fade(0, 0.8); },
    });
    lbAlive(tok); drop(tc, tt2); G.camFocus = null;
    // trong rừng: Ô Linh Tiên tìm thấy Diệp Cô Thôn
    await fade(1, 0.5); p.hidden = true;
    dp.x = 1400; dp.y = 1250; dp.down = true;
    const ol = npc('olinhtien', 1260, 1200, 2);
    G.camFocus = { x: 1340, y: 1220 };
    await lbIn(0.6);
    await playScene('c54_04', { c54_04_05: async () => { sfx('palm'); flash('120,255,170', 0.7); pfx('g_doc', dp.x, dp.y - 20, { s: 0.9, world: true }); fx.shake = 8; } });
    lbAlive(tok); drop(dp, ol);
    // vách núi ngoài sơn môn: Huyết Y Lâu thu quân, lão giả trên cây
    await fade(1, 0.5);
    G.camFocus = { x: 1440, y: 1720 };
    const th = npc('thientamhieu', 1400, 1700, 4), ss = [npc('satthu', 1320, 1650, 4), npc('satthu2', 1480, 1650, 4), npc('satthu3', 1400, 1620, 4)], lg = npc('laogia', 1530, 1800, 6);
    await lbIn(0.6);
    await playScene('c54_05', { c54_05_02: async () => { sfx('dash'); drop(th, ...ss); } });
    lbAlive(tok); drop(lg); G.camFocus = null; p.hidden = false; lbFlag('ch54_done');
  },
  // ---------- Chương 55 · Phân đà chủ ----------
  async function c55_phanda(tok) {
    await lbScene(tok, 'phong', 'start', { at: [1180, 760], dir: 4 });
    const tt = npc('tantamtu', 1060, 760, 2);
    G.scene.night = true;
    await lbIn(0.8);
    await chapterCard('Chương 55', 'Phân đà chủ');
    await playScene('c55_01');
    lbAlive(tok); drop(tt);
    await lbScene(tok, 'nghisu_dien', 'start', { dir: 0 });
    const p = G.player; p.x = 980; p.y = 760;
    const tc = npc('tongchu', 836, 700, 0), nh = npc('nguhuyenco', 600, 760, 2), ol = npc('olinhtien', 1070, 760, 6), dm = npc('diemmilinh', 500, 820, 2);
    await lbIn(0.6); caption('Nghị sự điện · hôm sau');
    await playScene('c55_02', {
      c55_02_09: async () => { sfx('palm'); flash('255,210,120', 0.5); fx.shake = 8; pfx('g_madiem', tc.x, tc.y - 40, { s: 0.8, world: true }); },
      c55_02_23: async () => { sfx('ding'); await addPts(10, 6); },
    });
    lbAlive(tok); drop(tc, nh, ol, dm); lbFlag('ch55_done');
  },
  // ---------- Chương 56 · Khúc Phong thành ----------
  async function c56_khucphong(tok) {
    if (!lbSeen('c56')) {
      await lbScene(tok, 'duong_rung', 'start', { at: [760, 820], dir: 2 });
      const ct = npc('cotruongvo', 920, 800, 6), sy = npc('suyennhi', 640, 860, 2);
      await lbIn(0.8);
      await chapterCard('Chương 56', 'Khúc Phong thành');
      caption('Quan đạo về Giang Nam');
      await playScene('c56_01', { c56_01_11: async () => { sy.walkTo(700, 840, 120); } });
      lbAlive(tok); drop(ct, sy); lbSaw('c56');
    }
    // Lưu Thủy Đình: chào hỏi bốn thế lực ở bàn tiệc
    await lbScene(tok, 'kp_dinh', 'bo', { dir: 0 });
    const p = G.player, S = SCENES.kp_dinh.spots;
    const ct = npc('cotruongvo', p.x + 70, p.y - 10, 0);
    const lords = [npc('trieutrangchu', S.ban[0] - 90, S.ban[1] - 40, 6), npc('vochuongmon', S.ban[0] + 90, S.ban[1] - 40, 2), npc('hachtuba', S.ban[0] - 60, S.ban[1] + 40, 6), npc('phuongchuongquy', S.ban[0] + 70, S.ban[1] + 40, 2)];
    await lbIn(0.7); caption('Khúc Phong · Lưu Thủy Đình'); music('matinh');
    G.zones = [{ x: S.ban[0], y: S.ban[1] + 90, r: 110, label: 'Bàn tiệc' }];
    lock(false); toast('Đi qua cầu gỗ tới bàn tiệc trong đình.', false);
    ct.walkTo(S.ban[0] - 115, S.ban[1] + 110, 170);
    await lbUntil(tok, () => Math.hypot(p.x - S.ban[0], (p.y - S.ban[1] - 90) * 1.3) < 150, 0.1);
    G.zones = null; lock(true);
    await playScene('c56_02', { c56_02_11: async () => { sfx('pop'); } });
    lbAlive(tok);
    // Sư Yên Nhi đi hái sen, Cơ Vân Đạo và Tạ Đạo Uẩn tới
    const sy = npc('suyennhi', S.sen[0], S.sen[1], 4);
    G.camFocus = { x: (p.x + S.sen[0]) / 2, y: (p.y + S.sen[1]) / 2 };
    await playScene('c56_03', {
      c56_03_04: async () => { const cv = npc('covandao', S.sen[0] + 260, S.sen[1] - 40, 6), du = npc('tadaouan', S.sen[0] + 330, S.sen[1] + 10, 6); G.__kp = { cv, du }; sfx('dash'); for (let i = 0; i < 18; i++) particle(cv.x + (Math.random() - 0.5) * 160, cv.y - 80 - Math.random() * 80, { vx: -40 - Math.random() * 40, vy: 10, g: 15, damp: 0.9, life: 1.6, size: 4, col: [140, 210, 120], shape: 'ember' }); },
      c56_03_05: async () => { await Promise.race([sy.walkTo(G.__kp.cv.x - 70, G.__kp.cv.y + 10, 200), wait(1.2)]); },
      c56_03_13: async () => { const du = G.__kp.du; pfx('sigil', du.x, du.y - 70, { s: 0.6, alpha: 0.5 }); sfx('soul'); },
      c56_03_14: async () => { const { cv, du } = G.__kp; G.camFocus = { x: S.ban[0], y: S.ban[1] + 40 }; cv.x = S.ban[0] + 195; cv.y = S.ban[1] + 120; du.x = S.ban[0] + 275; du.y = S.ban[1] + 140; cv.dir = du.dir = 6; sy.x = S.ban[0] - 235; sy.y = S.ban[1] + 120; sy.dir = 2; },
    });
    lbAlive(tok); G.camFocus = null; lbFlag('ch56_done');
  },
  // ---------- Chương 57 · Yến Thừa ----------
  async function c57_yenthua(tok) {
    await lbScene(tok, 'kp_dinh', 'ban', { dir: 4 });
    const p = G.player, S = SCENES.kp_dinh.spots;
    const ct = npc('cotruongvo', S.ban[0] - 115, S.ban[1] + 110, 0), sy = npc('suyennhi', S.ban[0] - 235, S.ban[1] + 120, 2);
    const lords = [npc('trieutrangchu', S.ban[0] - 90, S.ban[1] - 40, 6), npc('vochuongmon', S.ban[0] + 90, S.ban[1] - 40, 2), npc('hachtuba', S.ban[0] - 60, S.ban[1] + 40, 6), npc('phuongchuongquy', S.ban[0] + 70, S.ban[1] + 40, 2)];
    const cv = npc('covandao', S.ban[0] + 195, S.ban[1] + 120, 6), du = npc('tadaouan', S.ban[0] + 275, S.ban[1] + 140, 6);
    p.x = S.ban[0] + 20; p.y = S.ban[1] + 90;
    await lbIn(0.7);
    await chapterCard('Chương 57', 'Yến Thừa');
    await playScene('c57_01', { c57_01_04: async () => { flash('120,0,0', 0.5); sfx('choke'); } });
    lbAlive(tok);
    await playScene('c57_02', {
      c57_02_01: async () => { sfx('thud'); fx.shake = 8; pfx('g_heavy', ct.x, ct.y + 10, { s: 0.6, world: true }); },
      c57_02_13: async () => { pfx('sigil', p.x, p.y - 90, { s: 0.8, alpha: 0.6 }); },
      c57_02_18: async () => { await Promise.race([Promise.all([cv.walkTo(S.bo[0] + 40, S.bo[1], 220), du.walkTo(S.bo[0] + 110, S.bo[1] + 20, 220)]), wait(1.4)]); drop(cv, du); },
    });
    lbAlive(tok); drop(...lords);
    await playScene('c57_03', { c57_03_03: async () => { await Promise.race([sy.walkTo(S.bo[0], S.bo[1], 260), wait(1)]); drop(sy); } }, {}, { until: 'c57_03_09_gp' });
    lbAlive(tok);
    // cảnh cáo: một đạo kiếm chỉ sượt qua mặt Cơ Trường Võ
    lock(false); toast('Bấm K: Hoa Gian Kiếm Chỉ sượt qua mặt Cơ Trường Võ.', false);
    let was = p.cd['td.hgkc'] || 0;
    await lbUntil(tok, () => { const now = p.cd['td.hgkc'] || 0, ok = now > was + 0.3; was = now; return ok; }, 0.05);
    lock(true); sfx('swing'); flash('255,120,160', 0.5); fx.shake = 6; addText(ct.x, ct.y - 140, 'Sượt má!', '#ff8aa8', 20);
    await playScene('c57_03', {}, {}, { from: 'c57_03_10' });
    lbAlive(tok); drop(ct); lbFlag('ch57_done');
  },
  // ---------- Chương 58 · Trích Tiên Minh Tâm Kiếm ----------
  async function c58_trichtien(tok) {
    const S = SCENES.kp_dinh.spots;
    if (!lbSeen('c58')) {
      await lbScene(tok, 'kp_dinh', 'ban', { dir: 4 });
      const p = G.player, ct = npc('cotruongvo', S.ban[0] - 115, S.ban[1] + 110, 2);
      p.x = S.ban[0] + 20; p.y = S.ban[1] + 90;
      await lbIn(0.7);
      await chapterCard('Chương 58', 'Trích Tiên Minh Tâm Kiếm');
      await playScene('c58_01', { c58_01_06: async () => { ct.down = true; } }, {}, { until: 'c58_01_09_gp' });
      lbAlive(tok);
      lock(false); toast('Bấm L: dùng Niết Bàn Chỉ chữa vết thương trên mặt Cơ Trường Võ.', false);
      let was = p.cd['td.nbc'] || 0;
      await lbUntil(tok, () => { const now = p.cd['td.nbc'] || 0, ok = now > was + 0.3; was = now; return ok && Math.hypot(p.x - ct.x, (p.y - ct.y) * 1.4) < 200; }, 0.05);
      lock(true); pfx('g_nbc', ct.x, ct.y - 40, { s: 0.7, world: true }); sfx('heal'); ct.down = false;
      await playScene('c58_01', {}, {}, { from: 'c58_01_10' });
      await playScene('c58_02', { c58_02_03: async () => { pfx('sigil', p.x, p.y - 160, { s: 1.2, alpha: 0.6 }); }, c58_02_11: async () => { await Promise.race([ct.walkTo(S.bo[0], S.bo[1], 220), wait(1.2)]); } });
      lbAlive(tok); drop(ct); lbSaw('c58');
    }
    // hai ngày sau, đêm trăng: mái nhà trọ của Trường Hà Bang
    await lbScene(tok, 'kp_dinh', 'bo', { dir: 0 });
    G.scene.night = true;
    const p = G.player, R = S.tro;
    p.x = R[0] - 150; p.y = R[1] + 50;
    const lords = [npc('vochuongmon', R[0] - 300, R[1] + 100, 1), npc('hachtuba', R[0] - 180, R[1] + 130, 1), npc('phuongchuongquy', R[0] - 420, R[1] + 150, 1), npc('trieutrangchu', R[0] - 60, R[1] + 150, 1)];
    const ct = npc('cotruongvo', R[0] - 520, R[1] + 160, 1);
    const yt = npc('yenthua', R[0] + 120, R[1] - 40, 4), cv = npc('covandao', R[0] + 300, R[1] - 70, 6);
    G.camFocus = { x: R[0] - 150, y: R[1] + 90 };
    await lbIn(0.8); music('boss');
    await playScene('c58_03', {
      c58_03_09: async () => { pfx('g_huyet', yt.x, yt.y - 50, { s: 0.8, world: true }); sfx('boss'); },
      c58_03_11: async () => { const du = npc('tadaouan', R[0] - 100, R[1] - 260, 2); G.__du = du; flash('200,230,255', 0.5); pfx('sigil', du.x, du.y - 60, { s: 1.4, alpha: 0.7 }); },
      c58_03_12: async () => { const du = G.__du; sfx('swing'); for (let i = 0; i < 4; i++) { addFx('crescent', du.x, du.y - 40 + i * 70, { life: 0.5, ang: 1.57, R: 120, w: 18, col: [210, 235, 255] }); await wait(0.08); } },
      c58_03_13: async () => { pfx('g_huyet', yt.x, yt.y - 50, { s: 1.2, world: true }); flash('160,0,40', 0.6); fx.shake = 10; },
    });
    lbAlive(tok);
    await playScene('c58_04', {
      c58_04_03: async () => { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; pfx('g_huyet', yt.x + Math.cos(a) * 120, yt.y + Math.sin(a) * 60 - 40, { s: 0.5, world: true }); } },
      c58_04_09: async () => { sfx('crash'); flash('170,0,60', 0.9); fx.shake = 14; },
    }, {}, { until: 'c58_04_12' });
    lbAlive(tok);
    // Ngũ Dục Hợp Hoan Thân: năm ảo ảnh lao tứ phía, hai cái nhào về phía đám người đứng xem
    drop(yt);
    toast('Ảo ảnh của Yến Thừa lao về phía các ngươi! Đánh tan chúng.', false); lock(false);
    const es = lbWave([['yt_ao', R[0] - 40, R[1] + 40], ['yt_ao', R[0] + 60, R[1] - 10], ['yt_ao', R[0] + 40, R[1] + 120]], 0.8);
    es.forEach(e => { pfx('g_huyet', e.x, e.y - 40, { s: 0.6, world: true }); e.st = 'chase'; });
    await lbFight(tok, es, 'kp_dinh');
    lock(true);
    await playScene('c58_04', {}, {}, { from: 'c58_04_12' });
    lbAlive(tok); drop(...lords, ct, cv, G.__du); G.camFocus = null; music('silence'); lbFlag('ch58_done');
  },
  // ---------- Chương 59 · Trung Thiên Tử Vi Chân Quyết ----------
  async function c59_tuvi(tok) {
    const S = SCENES.kp_dinh.spots, R = S.tro;
    if (!lbSeen('c59')) {
      await lbScene(tok, 'kp_dinh', 'bo', { dir: 0 });
      G.scene.night = true;
      const p = G.player; p.x = R[0] - 150; p.y = R[1] + 50;
      const lords = [npc('vochuongmon', R[0] - 300, R[1] + 100, 1), npc('hachtuba', R[0] - 180, R[1] + 130, 1), npc('phuongchuongquy', R[0] - 420, R[1] + 150, 1), npc('trieutrangchu', R[0] - 60, R[1] + 150, 1)];
      const ct = npc('cotruongvo', R[0] - 520, R[1] + 160, 1), yt = npc('yenthua', R[0] + 120, R[1] - 40, 4), cv = npc('covandao', R[0] + 300, R[1] - 70, 6), du = npc('tadaouan', R[0] - 100, R[1] - 260, 2);
      G.camFocus = { x: R[0] - 150, y: R[1] + 90 };
      await lbIn(0.6);
      await chapterCard('Chương 59', 'Trung Thiên Tử Vi Chân Quyết');
      await playScene('c59_01', {
        c59_01_04: async () => { setTimeout(() => stillShow('c59_tuvi', { t: 12, zoom: [1.2, 1.02], pan: [[0.5, 0.1], [0.5, 0.5]] }), 700); sfx('soul'); flash('170,130,255', 0.9); pfx('sigil', cv.x, cv.y - 160, { s: 2.4, alpha: 0.85 }); addFx('shock', cv.x, cv.y, { life: 1.2, R: 900, col: [170, 130, 255], world: true }); fx.shake = 16; lords.forEach(n => n.down = true); },
      }, { c59_01_06: async () => { stillOff(); await wait(0.6); } }, { until: 'c59_01_07_gp' });
      lbAlive(tok);
      // uy áp Tử Vi: giơ khiên chống đỡ, nếu không sẽ bị đè quỵ
      lock(false); toast('Uy áp Tử Vi! Bấm F giơ Thiên Quan Thủ chống đỡ.', false);
      const t0 = performance.now(); let held = false;
      await lbUntil(tok, () => { if (p.shieldT > 0) held = true; return held || performance.now() - t0 > 6000; }, 0.05);
      lock(true);
      if (held) { pfx('g_shield', p.x, p.y - 50, { s: 1.1, world: true }); addText(p.x, p.y - 150, 'Thiên Quan Chấn Thiên... không phản ứng?!', '#c8b8ff', 18); }
      else { p.down = true; addText(p.x, p.y - 150, 'Bị uy áp đè quỵ!', '#c8b8ff', 18); }
      p.hp = Math.max(1, Math.round(p.hp * 0.7)); flash('120,80,200', 0.6);
      await wait(0.6); p.down = false;
      await playScene('c59_01', {
        c59_01_08: async () => { sfx('swing'); addFx('crescent', yt.x, yt.y - 60, { life: 0.6, ang: 1.57, R: 220, w: 24, col: [220, 240, 255] }); flash('230,245,255', 1); fx.shake = 18; yt.down = true; },
      }, {}, { from: 'c59_01_08' });
      lbAlive(tok); lords.forEach(n => n.down = false);
      await playScene('c59_02', { c59_02_17: async () => { sfx('ding'); }, c59_02_20b: async () => { await Promise.race([Promise.all([cv.walkTo(R[0] + 420, R[1] + 280, 200), du.walkTo(R[0] + 300, R[1] + 120, 200)]), wait(1.4)]); drop(cv, du); } });
      lbAlive(tok); drop(...lords, ct, yt); G.camFocus = null; lbSaw('c59');
    }
    // mấy ngày sau, phân đà: quyết định vượt giới
    await lbScene(tok, 'tongchu_phong', 'start', { dir: 0 });
    await lbIn(0.7); caption('Phân đà Ma Tình Tông · Khúc Phong');
    const p = G.player;
    await playScene('c59_03', {
      c59_03_08: async () => { pfx('sigil', p.x, p.y - 120, { s: 1, alpha: 0.6 }); sfx('blip'); },
      c59_03_15: async () => { sfx('portal'); pfx('portal_open', p.x, p.y + 10, { s: 1.6 }); flash('140,220,255', 1); for (let i = 0; i < 40; i++) particle(p.x + (Math.random() - 0.5) * 200, p.y - Math.random() * 200, { vx: (Math.random() - 0.5) * 80, vy: -120 - Math.random() * 120, g: -20, life: 1.2, size: 3, col: [150, 230, 255], shape: 'ember' }); },
    });
    lbAlive(tok); await fade(1, 1.2); lbFlag('ch59_done');
  },
  // ---------- Chương 60 · Thế giới Thông Linh ----------
  async function c60_thonglinh(tok) {
    await lbScene(tok, 'tl_camp', 'fire', { dir: 0 });
    const p = G.player, F0 = SCENES.tl_camp.spawn.fire;
    const bq = npc('bienquy', F0[0] - 40, F0[1] - 110, 0), ld = npc('longdao', F0[0] + 120, F0[1] - 60, 6), tl = npc('tuongtieulan', F0[0] - 140, F0[1] - 40, 2);
    p.x = F0[0] + 20; p.y = F0[1] + 30; p.dir = 0;
    pfx('campfire', F0[0] - 10, F0[1] - 70, { loop: true, s: 0.7, scene: 'tl_camp' });
    await lbIn(1.2);
    await chapterCard('Chương 60', 'Thế giới Thông Linh');
    caption('Ngoại ô thành phố Hạ Thủy · khu cắm trại');
    await playScene('c60_01', { c60_01_01: async () => { sfx('memory'); flash('120,200,255', 0.6); }, c60_01_04: async () => { sfx('thud'); }, c60_01_07: async () => { pfx('sigil', p.x, p.y - 120, { s: 1, alpha: 0.5 }); sfx('blip'); } });
    lbAlive(tok);
    let ln;
    await playScene('c60_02', {
      c60_02_10: async () => { ln = npc('lucnhan', F0[0] - 330, F0[1] - 40, 2); ln.tint = 'rgba(20,40,30,0.5)'; sfx('choke'); flash('0,60,40', 0.5); },
      c60_02_12: async () => { await Promise.race([tl.walkTo(p.x - 60, p.y, 420), wait(0.5)]); },
    }, {}, { until: 'c60_02_13_gp' });
    lbAlive(tok);
    // Tiểu Lan nhào tới: né
    lock(false); toast('Bấm Space để né!', false);
    let dw = p.cd['td.khd'] || p.cd['td.dodge'] || 0; const t0 = performance.now();
    await lbUntil(tok, () => { const now = p.cd['td.khd'] || p.cd['td.dodge'] || 0, ok = now > dw + 0.2; dw = now; return ok || performance.now() - t0 > 5000; }, 0.05);
    lock(true); tl.down = true; sfx('thud');
    await playScene('c60_02', {}, {}, { from: 'c60_02_14' });
    lbAlive(tok);
    await playScene('c60_03', { c60_03_01: async () => { tl.down = false; }, c60_03_12: async () => { sfx('ding'); } });
    lbAlive(tok);
    // ra bãi đỗ xe, lái xe về thành phố trong mưa
    const P = SCENES.tl_camp.spawn.parking;
    G.zones = [{ x: P[0], y: P[1], r: 110, label: 'Xe của Tạ Diệm' }];
    lock(false); toast('Ra bãi đỗ xe.', false);
    await lbUntil(tok, () => Math.hypot(p.x - P[0], (p.y - P[1]) * 1.3) < 140, 0.1);
    G.zones = null; lock(true); drop(bq, ld, tl, ln);
    sfx('door'); await fade(1, 0.6); lbAlive(tok);
    const Rd = SCENES.tl_camp.spawn.road; p.hidden = true; G.camFocus = { x: Rd[0] - 600, y: Rd[1] };
    const stopRain = rainFx(30);
    await lbIn(0.6);
    for (let i = 0; i < 30; i++) { G.camFocus.x += 20; await wait(0.03); }
    await playScene('c60_04', {}, {}, { until: 'c60_04_05_gp' });
    lbAlive(tok);
    // bóng ma đập lên kính xe
    flash('20,0,0', 0.8); sfx('crash'); fx.shake = 14; pfx('g_huyet', G.camFocus.x, G.camFocus.y - 60, { s: 1.1, world: true });
    toast('Bấm Space để đánh lái!', false);
    const hit = await waitKey(tok, ' ', 2.5);
    if (hit) { addText(G.camFocus.x, G.camFocus.y - 120, 'Đánh lái!', '#ffe7a8', 22); sfx('dash'); fx.shake = 8; } else { addText(G.camFocus.x, G.camFocus.y - 120, 'Két!!!', '#ff8a8a', 22); }
    await playScene('c60_04', {}, {}, { from: 'c60_04_06', until: 'c60_04_10' });
    lbAlive(tok);
    // cùng lúc đó: kẻ đứng trên đồi, chớp giật
    G.camFocus = { x: 1180, y: 520 };
    const sh = npc('bienquy', 1180, 560, 0); sh.tint = 'rgba(0,0,0,0.7)';
    for (let i = 0; i < 3; i++) { flash('190,170,255', 0.9); sfx('crash'); fx.shake = 10; await wait(0.25); }
    await playScene('c60_04', {}, {}, { from: 'c60_04_10' });
    lbAlive(tok); stopRain(); drop(sh); p.hidden = false; G.camFocus = null; lbFlag('ch60_done');
  },
  // ======================= CHƯƠNG 61–80 =======================
  // ---------- Chương 61 · Kẻ thèm khát ----------
  async function c61_khatkhao(tok) {
    realmFloor(6, 'Tu vi của Tạ Diệm');
    await lbScene(tok, 'hs_villa', 'sofa', { dir: 0 });
    G.scene.night = true;
    const p = G.player, S = SCENES.hs_villa.spots;
    await lbIn(1);
    await chapterCard('Chương 61', 'Kẻ thèm khát');
    caption('Hạ Thủy · biệt thự Tạ gia, đêm mưa');
    const stopRain = rainFx(20);
    await playScene('c61_01', { c61_01_01: async () => { sfx('choke'); flash('0,40,30', 0.5); } });
    await playScene('c61_02'); await playScene('c61_03', { c61_03_03: async () => { for (let i = 0; i < 3; i++) addFx('ring', p.x, p.y - 60, { color: '#bfe6ff', life: 0.5 + i * 0.2 }); sfx('soul'); } });
    G.scene.night = false; stopRain();
    await playScene('c61_04');
    lbAlive(tok);
    // quán cà phê dưới tòa cao ốc: đứng ở sảnh trước cửa
    p.x = S.door[0]; p.y = S.door[1]; caption('Hạ Thủy · quán cà phê dưới tòa cao ốc');
    const tl = npc('tuongtieulan', p.x + 150, p.y - 30, 6);
    await playScene('c61_05', {}, {}, { until: 'c61_05_05_gp' });
    lbAlive(tok);
    await Promise.race([tl.walkTo(p.x + 40, p.y, 420), wait(0.4)]);
    const ok1 = await gpKey(tok, ' ', 'Tưởng Tiểu Lan rút dao! Bấm Space để né.', 2.2);
    addText(p.x, p.y - 130, ok1 ? 'Né!' : 'Sượt áo!', ok1 ? '#bfe6ff' : '#ff9a9a', 20); if (!ok1) p.hp = Math.max(1, p.hp - p.maxHp * 0.1);
    tl.down = true; sfx('thud');
    await playScene('c61_05', {}, {}, { from: 'c61_05_06', until: 'c61_05_08_gp' });
    lbAlive(tok);
    flash('220,240,255', 0.5); sfx('crash');
    const ok2 = await gpKey(tok, ' ', 'Tấm kính lớn rơi xuống! Bấm Space vận Thiên Quan Chấn Thiên.', 2);
    if (ok2) { for (let i = 0; i < 3; i++) addFx('ring', p.x, p.y - 80, { color: '#ffe7a8', life: 0.5 + i * 0.15 }); sfx('parry'); } else { fx.shake = 10; p.hp = Math.max(1, p.hp - p.maxHp * 0.15); }
    for (let i = 0; i < 30; i++) particle(p.x + (Math.random() - 0.5) * 260, p.y - 160 - Math.random() * 60, { vx: (Math.random() - 0.5) * 220, vy: 60 + Math.random() * 120, g: 400, life: 0.9, size: 3, col: [200, 230, 255] });
    await playScene('c61_05', {}, {}, { from: 'c61_05_09' });
    await playScene('c61_06'); drop(tl);
    caption('Hạ Thủy · trước đồn cảnh sát, hoàng hôn');
    const cs = npc('canhsat', p.x + 120, p.y - 20, 6);
    await playScene('c61_07');
    lbAlive(tok); drop(cs); lbFlag('ch61_done');
  },
  // ---------- Chương 62 · Biển lửa ----------
  async function c62_bienlua(tok) {
    const S = SCENES.hs_villa.spots;
    await lbScene(tok, 'hs_villa', 'stair', { dir: 0 });
    G.scene.night = true;
    const p = G.player;
    await lbIn(0.8);
    if (!lbSeen('c62')) {
      await chapterCard('Chương 62', 'Biển lửa');
      await playScene('c62_01', { c62_01_01: async () => { sfx('memory'); } });
      await playScene('c62_02', { c62_02_03: async () => { setWeather('embers', 30); flash('255,120,40', 0.6); sfx('crash'); } }, {}, { until: 'c62_02_09_gp' });
      lbAlive(tok); lbSaw('c62');
    }
    setWeather('embers', 60);
    for (let i = 0; i < 6; i++) pfx('campfire', 600 + i * 260, 750 + (i % 2) * 300, { loop: true, s: 0.9, scene: 'hs_villa' });
    await gpFight(tok, 'hs_villa', [['bq_ghost', p.x + 260, p.y - 40]], 'Bóng ma Biện Quy hiện hình giữa biển lửa! Đánh lui nó.', 3);
    await playScene('c62_02', {}, {}, { from: 'c62_02_10' });
    lbAlive(tok); G.scene.night = false; weather.temp = null;
    await fade(1, 0.6); caption('Hạ Thủy · biệt thự mới của Tạ Diệm'); await lbIn(0.6);
    p.x = S.sofa[0]; p.y = S.sofa[1] + 60;
    const lq = npc('laoquan', S.door[0], S.door[1], 0), bm = npc('bachmanhmanh', S.sofa[0] + 160, S.sofa[1] + 30, 6), hl = npc('haclongvuong', S.sofa[0] + 260, S.sofa[1] + 70, 6);
    await playScene('c62_03', { c62_03_05: async () => { await Promise.race([bm.walkTo(p.x + 110, p.y - 10, 200), wait(1)]); } });
    drop(lq);
    await playScene('c62_04', { c62_04_05: async () => { sfx('crack'); flash('120,255,200', 0.5); } });
    lbAlive(tok); drop(bm, hl); lbFlag('ch62_done');
  },
  // ---------- Chương 63 · Thông Linh nhân ----------
  async function c63_thonglinh(tok) {
    const S = SCENES.hs_villa.spots;
    await lbScene(tok, 'hs_villa', 'sofa', { dir: 0 });
    G.scene.night = true;
    const p = G.player, bm = npc('bachmanhmanh', S.sofa[0] + 150, S.sofa[1] + 40, 6), hl = npc('haclongvuong', S.sofa[0] - 140, S.sofa[1] + 50, 2);
    await lbIn(0.8);
    await chapterCard('Chương 63', 'Thông Linh nhân');
    await playScene('c63_01', { c63_01_05: async () => { pfx('sigil', hl.x, hl.y - 70, { s: 0.9, alpha: 0.6 }); sfx('soul'); } });
    await playScene('c63_02', { c63_02_04: async () => { flash('0,50,40', 0.6); sfx('choke'); } }, {}, { until: 'c63_02_17_gp' });
    lbAlive(tok);
    sfx('crack'); addText(bm.x, bm.y - 180, 'Đèn chùm rơi!', '#ffe7a8', 22);
    await gpReach(tok, bm.x, bm.y, 'Bạch Manh Manh', 'Đèn chùm rơi xuống Bạch Manh Manh! Lao tới bảo vệ cô ấy.');
    sfx('crash'); fx.shake = 12; pfx('g_heavy', bm.x, bm.y + 10, { s: 0.7, world: true });
    await playScene('c63_02', {}, {}, { from: 'c63_02_18' });
    lbAlive(tok); drop(bm, hl); G.scene.night = false; lbFlag('ch63_done');
  },
  // ---------- Chương 64 · Mộng Yểm Chi Uyên ----------
  async function c64_mongyem(tok) {
    await lbScene(tok, 'tl_camp', 'fire', { dir: 0 });
    G.scene.night = true; setWeather('blood', 120);
    const p = G.player, F0 = SCENES.tl_camp.spawn.fire;
    p.x = F0[0] + 20; p.y = F0[1] + 30;
    let bq, tl;
    if (!lbSeen('c64')) {
      bq = npc('bienquy', F0[0] - 40, F0[1] - 110, 0); tl = npc('tuongtieulan', F0[0] - 140, F0[1] - 40, 2);
      pfx('campfire', F0[0] - 10, F0[1] - 70, { loop: true, s: 0.7, scene: 'tl_camp' });
      await lbIn(1.2);
      await chapterCard('Chương 64', 'Mộng Yểm Chi Uyên');
      caption('Mộng Yểm Chi Uyên · ảo cảnh khu cắm trại');
      await playScene('c64_01', { c64_01_10: async () => { flash('120,0,20', 0.7); sfx('choke'); } });
      await playScene('c64_02', {}, {}, { until: 'c64_02_05_gp' });
      lbAlive(tok); drop(bq, tl); lbSaw('c64');
    } else await lbIn(0.6);
    await gpFight(tok, 'tl_camp', [['ac_mong', p.x - 260, p.y - 40], ['ac_mong', p.x + 260, p.y - 60], ['ac_mong', p.x, p.y - 260], ['ac_mong', p.x - 200, p.y + 160]], 'Ác mộng hóa thành quái vật! Chiến đấu trong Mộng Yểm Chi Uyên.', 0.8);
    await playScene('c64_02', {}, {}, { from: 'c64_02_06' });
    lbAlive(tok); weather.temp = null;
    await lbScene(tok, 'hs_villa', 'sofa', { dir: 0 });
    const S = SCENES.hs_villa.spots, bm = npc('bachmanhmanh', S.sofa[0] + 140, S.sofa[1] + 40, 6);
    await lbIn(0.8); caption('Hạ Thủy · biệt thự, phòng khách đổ nát');
    await playScene('c64_03', { c64_03_01: async () => { flash('255,255,255', 0.8); sfx('memory'); } });
    lbAlive(tok); drop(bm); lbFlag('ch64_done');
  },
  // ---------- Chương 65 · Huyền Âm Bát Mẫu Thang ----------
  async function c65_baman(tok) {
    const S = SCENES.hs_villa.spots;
    await lbScene(tok, 'hs_villa', 'sofa', { dir: 0 });
    const p = G.player, bm = npc('bachmanhmanh', S.sofa[0] + 140, S.sofa[1] + 40, 6);
    await lbIn(0.8);
    await chapterCard('Chương 65', 'Huyền Âm Bát Mẫu Thang');
    await playScene('c65_01'); await playScene('c65_02');
    lbAlive(tok);
    await fade(1, 0.5); G.scene.night = true; p.x = S.pool[0]; p.y = S.pool[1]; bm.x = S.pool[0] - 160; bm.y = S.pool[1] - 20; bm.dir = 2;
    caption('Phòng tắm thuốc · đêm trăng'); await lbIn(0.6);
    await playScene('c65_03', { c65_03_04: async () => { for (let i = 0; i < 20; i++) particle(p.x + (Math.random() - 0.5) * 160, p.y - Math.random() * 40, { vx: 0, vy: -40 - Math.random() * 40, g: -10, life: 1.6, size: 5, col: [190, 160, 255], shape: 'ember' }); } }, {}, { until: 'c65_03_18_gp' });
    lbAlive(tok);
    lock(false);
    const ok = await gpMash(tok, 'j', 16, 6, 'Linh hồn cuộn trào! Bấm liên tục J để giữ vững tâm thần.');
    lock(true);
    if (ok) { sfx('upgrade'); for (let i = 0; i < 4; i++) addFx('ring', p.x, p.y - 60, { color: '#d9c8ff', life: 0.6 + i * 0.15 }); } else { flash('80,0,60', 0.6); toast('Suýt tẩu hỏa, may mà Bạch Manh Manh kịp giữ lại.', false); }
    await playScene('c65_03', {}, {}, { from: 'c65_03_19' });
    lbAlive(tok); drop(bm); G.scene.night = false; lbFlag('ch65_done');
  },
  // ---------- Chương 66 · Ngũ diễm quỷ ----------
  async function c66_diemquy(tok) {
    realmFloor(7, 'Một đấm hai mươi năm công phu');
    const S = SCENES.hs_villa.spots;
    if (!lbSeen('c66')) {
      await lbScene(tok, 'hs_villa', 'pool', { dir: 0 });
      const p = G.player, bm = npc('bachmanhmanh', S.pool[0] - 160, S.pool[1] - 20, 2);
      await lbIn(0.8);
      await chapterCard('Chương 66', 'Ngũ diễm quỷ');
      await playScene('c66_01', { c66_01_08: async () => { sfx('upgrade'); flash('200,180,255', 0.7); } });
      await playScene('c66_02', { c66_02_04: async () => { sfx('thud'); fx.shake = 12; pfx('g_heavy', p.x + 80, p.y - 20, { s: 0.8, world: true }); } });
      lbAlive(tok); drop(bm);
      await lbScene(tok, 'hs_nhama', 'gate', { dir: 0 });
      const N = SCENES.hs_nhama.spots, bm2 = npc('bachmanhmanh', N.gate[0] + 120, N.gate[1] - 20, 0);
      await lbIn(0.8); caption('Hạ Thủy · nhà ma của Lâm Phong, đêm');
      await playScene('c66_03', { c66_03_06: async () => { await Promise.race([pwalk(N.yard[0], N.yard[1], 200), wait(1.6)]); } });
      const five = ['hongnhi', 'hoangnhi', 'lamnhi', 'tunhi', 'thanhnhi'].map((k, i) => { const n = npc(k, N.porch[0] - 240 + i * 120, N.porch[1] + 40 + (i % 2) * 30, 0); n.tint = 'rgba(60,0,60,0.3)'; n.auraA = 0.5; return n; });
      await playScene('c66_04', { c66_04_01: async () => { flash('120,0,90', 0.6); sfx('choke'); } }, {}, { until: 'c66_04_10_gp' });
      lbAlive(tok); drop(bm2, ...five); lbSaw('c66');
    } else { await lbScene(tok, 'hs_nhama', 'yard', { dir: 0 }); await lbIn(0.6); }
    const N = SCENES.hs_nhama.spots;
    await gpFight(tok, 'hs_nhama', [['diem_quy', N.porch[0] - 200, N.porch[1] + 40], ['diem_quy', N.porch[0], N.porch[1] + 20], ['diem_quy', N.porch[0] + 200, N.porch[1] + 40], ['diem_quy', N.yard[0] - 260, N.yard[1] + 60], ['diem_quy', N.tree[0], N.tree[1]]], 'Ngũ diễm quỷ vây công! Đánh lui cả năm.', 1);
    await playScene('c66_04', {}, {}, { from: 'c66_04_11' });
    lbAlive(tok); lbFlag('ch66_done');
  },
  // ---------- Chương 67 · Quỷ tướng Vương Nhất ----------
  async function c67_quytuong(tok) {
    const N = SCENES.hs_nhama.spots;
    await lbScene(tok, 'hs_nhama', 'well', { dir: 0 });
    const p = G.player;
    let gs = [];
    if (!lbSeen('c67')) {
      gs = [npc('hongnhi', N.yard[0], N.yard[1], 2), npc('lamnhi', N.yard[0] - 90, N.yard[1] + 50, 2), npc('thanhnhi', N.yard[0] + 70, N.yard[1] + 80, 2)];
      gs.forEach(g => g.tint = 'rgba(40,0,60,0.25)');
      await lbIn(0.8);
      await chapterCard('Chương 67', 'Quỷ tướng Vương Nhất');
      await playScene('c67_01');
      lbAlive(tok);
      caption('Nhà ma · đáy giếng');
      await playScene('c67_02', { c67_02_03: async () => { flash('0,80,60', 0.7); sfx('boss'); pfx('sigil', N.well[0], N.well[1] - 150, { s: 1.4, alpha: 0.7 }); } }, {}, { until: 'c67_02_07_gp' });
      lbAlive(tok); lbSaw('c67');
    } else await lbIn(0.6);
    music('boss');
    await gpFight(tok, 'hs_nhama', [['quy_tuong', N.well[0], N.well[1] - 200]], 'Quỷ tướng Vương Nhất trỗi dậy! Đánh bại nó.', 5);
    music('silence');
    await playScene('c67_02', {}, {}, { from: 'c67_02_08' });
    lbAlive(tok);
    if (!gs.length) gs = [npc('hongnhi', N.yard[0], N.yard[1], 2), npc('tunhi', N.yard[0] - 90, N.yard[1] + 50, 2), npc('thanhnhi', N.yard[0] + 70, N.yard[1] + 80, 2)];
    await playScene('c67_03', { c67_03_05: async () => { for (let i = 0; i < 24; i++) particle(p.x + (Math.random() - 0.5) * 200, p.y - Math.random() * 160, { vx: 0, vy: -30, g: -10, life: 1.8, size: 4, col: [255, 150, 210], shape: 'ember' }); } });
    G.scene.night = false;
    await playScene('c67_04');
    lbAlive(tok); drop(...gs); lbFlag('ch67_done');
  },
  // ---------- Chương 68 · Ứng Tuấn và Mị Lãnh ----------
  async function c68_ungtuan(tok) {
    const N = SCENES.hs_nhama.spots;
    if (!lbSeen('c68')) {
      await lbScene(tok, 'hs_nhama', 'well', { dir: 0 });
      const bm = npc('bachmanhmanh', N.well[0] - 160, N.well[1] + 20, 2), hn = npc('hongnhi', N.yard[0], N.yard[1], 2), tn = npc('thanhnhi', N.yard[0] - 90, N.yard[1] + 40, 2);
      await lbIn(0.8);
      await chapterCard('Chương 68', 'Ứng Tuấn và Mị Lãnh');
      caption('Livestream · Tạ đại sư bắt ma');
      await playScene('c68_01');
      await playScene('c68_02', { c68_02_01: async () => { sfx('choke'); } });
      await playScene('c68_03', { c68_03_04: async () => { flash('255,60,60', 0.5); sfx('alarm'); } });
      lbAlive(tok); drop(bm, hn, tn); lbSaw('c68');
    }
    await lbScene(tok, 'hs_kho', 'door', { dir: 0 });
    G.scene.night = true;
    const K = SCENES.hs_kho.spots, p = G.player;
    let bm = npc('bachmanhmanh', K.back[0] + 160, K.back[1] + 20, 4); bm.down = true;
    const ut = npc('ungtuan', K.mid[0], K.mid[1] - 40, 4);
    await lbIn(0.8); caption('Nhà kho bỏ hoang ngoại thành · đêm');
    await playScene('c68_04', { c68_04_08: async () => { pfx('sigil', ut.x + 120, ut.y - 120, { s: 1, alpha: 0.6 }); sfx('soul'); } }, {}, { until: 'c68_04_12_gp' });
    lbAlive(tok); drop(ut); music('boss');
    await gpFight(tok, 'hs_kho', [['ungtuan_b', K.mid[0] - 120, K.mid[1] - 30], ['milanh_b', K.mid[0] + 160, K.mid[1] - 60]], 'Đánh bại Ứng Tuấn và thủ hộ linh Mị Lãnh!', 4);
    music('silence');
    await playScene('c68_04', {}, {}, { from: 'c68_04_13' });
    bm.down = false;
    await playScene('c68_05', { c68_05_03: async () => { sfx('upgrade'); flash('255,120,200', 0.7); for (let i = 0; i < 4; i++) addFx('ring', p.x, p.y - 60, { color: '#ffb3e6', life: 0.5 + i * 0.2 }); } });
    lbAlive(tok); drop(bm); lbFlag('ch68_done');
  },
  // ---------- Chương 69 · Tứ đại gia tộc ----------
  async function c69_tudai(tok) {
    const N = SCENES.hs_nhama.spots;
    await lbScene(tok, 'hs_nhama', 'tree', { dir: 0 });
    const bm = npc('bachmanhmanh', N.tree[0] - 150, N.tree[1] + 10, 2), hn = npc('hongnhi', N.yard[0], N.yard[1], 2), tn = npc('tunhi', N.yard[0] - 90, N.yard[1] + 40, 2), th = npc('thanhnhi', N.yard[0] + 60, N.yard[1] + 70, 2);
    await lbIn(0.8);
    await chapterCard('Chương 69', 'Tứ đại gia tộc');
    await playScene('c69_01', { c69_01_04: async () => { pfx('sigil', G.player.x, G.player.y - 120, { s: 1, alpha: 0.6 }); sfx('blip'); } });
    await fade(1, 0.6); caption('Hai tháng sau'); await lbIn(0.6);
    await playScene('c69_02');
    lbAlive(tok); drop(bm, hn, tn, th);
    await lbScene(tok, 'hs_tuduong', 'gate', { hidden: true });
    const T = SCENES.hs_tuduong.spots, uv = npc('ungvo', T.altar[0] - 120, T.altar[1], 0), bg = npc('banggiachu', T.altar[0] + 120, T.altar[1], 0), dt = npc('dutrai', T.altar[0], T.altar[1] + 90, 0);
    G.camFocus = { x: T.altar[0], y: T.altar[1] };
    await lbIn(0.8); caption('Từ đường cổ ngoại ô · đêm');
    await playScene('c69_03');
    await playScene('c69_04', { c69_04_05: async () => { flash('120,0,0', 0.8); sfx('boss'); pfx('g_huyet', T.altar[0], T.altar[1] - 120, { s: 1.4, world: true }); setWeather('blood', 20); } });
    lbAlive(tok); drop(uv, bg, dt); G.camFocus = null; G.player.hidden = false; lbFlag('ch69_done');
  },
  // ---------- Chương 70 · Quỷ vương hiện thân ----------
  async function c70_quyvuong(tok) {
    const T = SCENES.hs_tuduong.spots;
    await lbScene(tok, 'hs_tuduong', 'gate', { dir: 0 });
    const p = G.player;
    if (!lbSeen('c70')) {
      const lp = npc('lamphong', T.altar[0], T.altar[1] - 60, 4), uv = npc('ungvo', T.left[0], T.left[1], 2), bg = npc('banggiachu', T.right[0], T.right[1], 6);
      await lbIn(0.8);
      await chapterCard('Chương 70', 'Quỷ vương hiện thân');
      await playScene('c70_01', { c70_01_01: async () => { await Promise.race([pwalk(T.altar[0], T.altar[1] + 140, 200), wait(1.6)]); } });
      await playScene('c70_02', { c70_02_08: async () => { sfx('crash'); flash('255,80,160', 0.7); fx.shake = 12; uv.down = true; }, c70_02_14: async () => { bg.down = true; sfx('thud'); } });
      await playScene('c70_03', { c70_03_02: async () => { setWeather('blood', 90); flash('160,0,0', 1); sfx('boss'); fx.shake = 16; } }, {}, { until: 'c70_03_09_gp' });
      lbAlive(tok); drop(lp, uv, bg); lbSaw('c70');
    } else { await lbIn(0.6); setWeather('blood', 90); }
    music('boss');
    await gpFight(tok, 'hs_tuduong', [['lamphong_b', T.altar[0], T.altar[1] - 80]], 'Quỷ vương Lâm Phong hiện thân! Đánh bại quỷ vương.', 10);
    music('silence');
    await playScene('c70_03', {}, {}, { from: 'c70_03_10' });
    lbAlive(tok); weather.temp = null; lbFlag('ch70_done');
  },
  // ---------- Chương 71 · Bách Hoa Điêu Linh ----------
  async function c71_bachhoa(tok) {
    const T = SCENES.hs_tuduong.spots;
    await lbScene(tok, 'hs_tuduong', 'gate', { dir: 0 });
    const p = G.player, bm = npc('bachmanhmanh', T.left[0], T.left[1] + 60, 2), dc = [npc('danchung', T.gate[0] - 260, T.gate[1] - 30, 0), npc('danchung2', T.gate[0] + 260, T.gate[1] - 30, 0)];
    await lbIn(0.8);
    await chapterCard('Chương 71', 'Bách Hoa Điêu Linh');
    caption('Quảng trường Ảnh Thành Quốc Tế · livestream');
    await playScene('c71_01');
    lbAlive(tok); drop(bm, ...dc);
    setWeather('blood', 90);
    const lp = npc('lamphong', T.altar[0], T.altar[1] - 40, 4);
    caption('Nơi ở cũ của Lâm Phong · trời đỏ máu');
    await playScene('c71_02', { c71_02_04: async () => { for (let i = 0; i < 10; i++) { addFx('crescent', lp.x + (Math.random() - 0.5) * 200, lp.y - 60 - Math.random() * 120, { life: 0.3, ang: Math.random() * 6.28, R: 80, w: 14, col: [255, 120, 200] }); sfx('swing'); await wait(0.06); } } });
    lbAlive(tok);
    lock(false);
    const ok = await gpMash(tok, 'j', 20, 7, 'Bách Hoa Điêu Linh! Bấm liên tục J để chém Ngũ Thập Liên Trảm.');
    lock(true);
    for (let i = 0; i < 40; i++) particle(lp.x + (Math.random() - 0.5) * 300, lp.y - Math.random() * 200, { vx: (Math.random() - 0.5) * 120, vy: -40 - Math.random() * 60, g: 30, life: 2, size: 5, col: [255, 160, 210], shape: 'ember' });
    flash('255,200,230', 1); fx.shake = 14; sfx('crash'); if (!ok) toast('Chậm một nhịp, nhưng Bách Hoa vẫn nở rộ.', false);
    await playScene('c71_03', { c71_03_10: async () => { lp.down = true; pfx('g_huyet', lp.x, lp.y - 50, { s: 1.4, world: true }); } });
    lbAlive(tok); drop(lp); weather.temp = null;
    G.state.points = Math.round(((G.state.points || 0) + 2000) * 1000) / 1000; save(G.state);
    toast('Diệt quỷ vương Lâm Phong · +2000 nguyên điểm.', false); sfx('upgrade');
    lbFlag('ch71_done');
  },
  // ---------- Chương 72 · Quả trứng linh ----------
  async function c72_trunglinh(tok) {
    const N = SCENES.hs_nhama.spots;
    await lbScene(tok, 'hs_nhama', 'yard', { dir: 0 });
    const bm = npc('bachmanhmanh', N.yard[0] + 140, N.yard[1], 6), hn = npc('hongnhi', N.yard[0] - 120, N.yard[1] + 40, 2), tn = npc('tunhi', N.yard[0] - 200, N.yard[1] + 70, 2);
    await lbIn(1);
    await chapterCard('Chương 72', 'Quả trứng linh');
    caption('Bình minh');
    await playScene('c72_01');
    lbAlive(tok); drop(bm, hn, tn);
    await lbScene(tok, 'tl_camp', 'start', { dir: 0 });
    const th = npc('thanhnhi', G.player.x + 120, G.player.y - 20, 6);
    await lbIn(0.8); caption('Vách núi ngoại ô · bình minh');
    await playScene('c72_02', { c72_02_10: async () => { sfx('portal'); pfx('portal_open', G.player.x, G.player.y + 10, { s: 1.4 }); flash('140,220,255', 1); } });
    lbAlive(tok); drop(th);
    // về thế giới chính · phân đà Khúc Phong
    await lbScene(tok, 'kp_dinh', 'ban', { dir: 4 });
    const S = SCENES.kp_dinh.spots, p = G.player; p.x = S.ban[0] + 20; p.y = S.ban[1] + 90;
    const owl = spirit(p.x + 70, p.y - 30);
    await lbIn(0.8); caption('Khúc Phong · phân đà Ma Tình Tông');
    await playScene('c72_03', { c72_03_05: async () => { flash('255,255,255', 0.7); sfx('ding'); } });
    const ct = npc('cotruongvo', S.ban[0] - 115, S.ban[1] + 110, 0), sy = npc('suyennhi', S.ban[0] - 235, S.ban[1] + 120, 2), dm = npc('detu_mt', S.ban[0] - 200, S.ban[1] + 220, 0);
    await playScene('c72_04', { c72_04_12: async () => { pfx('sigil', p.x, p.y - 120, { s: 1, alpha: 0.6 }); sfx('soul'); } });
    lbAlive(tok); drop(ct, sy, dm, owl); lbFlag('ch72_done');
  },
  // ---------- Chương 73 · Niết Bàn Chỉ đổi mới ----------
  async function c73_nietban(tok) {
    realmFloor(8, 'Thăng cấp');
    const S = SCENES.kp_dinh.spots;
    await lbScene(tok, 'kp_dinh', 'bo', { dir: 0 });
    G.scene.night = true;
    const p = G.player, owl = spirit(p.x + 60, p.y - 40);
    await lbIn(0.8);
    await chapterCard('Chương 73', 'Niết Bàn Chỉ đổi mới');
    caption('Khúc Phong · phố đêm');
    await playScene('c73_01');
    const lords = [npc('trieutrangchu', S.tro[0] - 90, S.tro[1] - 40, 6), npc('vochuongmon', S.tro[0] + 90, S.tro[1] - 40, 2), npc('covandao', S.tro[0], S.tro[1] + 40, 0), npc('tadaouan', S.tro[0] + 120, S.tro[1] + 60, 6)];
    G.camFocus = { x: S.tro[0], y: S.tro[1] };
    caption('Quán trà trên lầu · mật nghị');
    await playScene('c73_02');
    G.camFocus = null; drop(...lords);
    await playScene('c73_03', { c73_03_04: async () => { await Promise.race([owl.walkTo(S.tro[0], S.tro[1] - 200, 380), wait(1)]); } });
    owl.x = p.x + 60; owl.y = p.y - 40;
    await playScene('c73_04');
    lbAlive(tok);
    G.scene.night = false; p.x = S.ban[0] + 20; p.y = S.ban[1] + 90; caption('Phân đà · tĩnh thất');
    await playScene('c73_05', { c73_05_10: async () => { sfx('upgrade'); flash('255,230,160', 0.8); pfx('g_nbc', p.x, p.y - 40, { s: 0.9, world: true }); } });
    lbAlive(tok); drop(owl); lbFlag('ch73_done');
  },
  // ---------- Chương 74 · Thuyền hoa ----------
  async function c74_thuyenhoa(tok) {
    const S = SCENES.kp_dinh.spots;
    if (!lbSeen('c74')) {
      await lbScene(tok, 'kp_dinh', 'ban', { dir: 4 });
      const p = G.player; p.x = S.ban[0] + 20; p.y = S.ban[1] + 90;
      await lbIn(0.8);
      await chapterCard('Chương 74', 'Thuyền hoa');
      caption('Tửu lâu của Hạch tú bà');
      await playScene('c74_01');
      const ct = npc('cotruongvo', S.ban[0] - 115, S.ban[1] + 110, 0), owl = spirit(p.x + 60, p.y - 40);
      await playScene('c74_02');
      lbAlive(tok); drop(ct, owl); lbSaw('c74');
    }
    await lbScene(tok, 'kp_song', 'dock', { dir: 0 });
    G.scene.night = true;
    const K = SCENES.kp_song.spots, p = G.player;
    const lords = [npc('hachtuba', K.dock[0] + 140, K.dock[1] + 30, 6), npc('trieutrangchu', K.dock[0] + 230, K.dock[1] + 80, 6), npc('vochuongmon', K.dock[0] - 120, K.dock[1] + 60, 2)];
    await lbIn(0.8); caption('Thuyền hoa trên sông · đêm trăng');
    await playScene('c74_03');
    await playScene('c74_04', {}, {}, { until: 'c74_04_17_gp' });
    lbAlive(tok);
    await gpSkill(tok, 'td.hgkc', 'Bốn kẻ bày tiệc trở mặt! Bấm K: Hoa Gian Kiếm Chỉ khống chế cả bàn.');
    for (const n of lords) { addFx('crescent', n.x, n.y - 60, { life: 0.4, ang: 1.57, R: 50, w: 12, col: [255, 170, 210] }); }
    sfx('swing'); flash('255,140,190', 0.5); fx.shake = 6;
    await playScene('c74_04', {}, {}, { from: 'c74_04_18' });
    lbAlive(tok); drop(...lords);
    const cv = npc('covandao', K.yard[0] - 80, K.yard[1], 2), du = npc('tadaouan', K.yard[0] + 40, K.yard[1] + 30, 6);
    G.camFocus = { x: K.yard[0], y: K.yard[1] };
    await playScene('c74_05');
    lbAlive(tok); drop(cv, du); G.camFocus = null; G.scene.night = false; lbFlag('ch74_done');
  },
  // ---------- Chương 75 · Ai mưu sâu hơn ai ----------
  async function c75_muusau(tok) {
    const K = SCENES.kp_song.spots;
    if (!lbSeen('c75')) {
      await lbScene(tok, 'kp_dinh', 'ban', { dir: 4 });
      const S = SCENES.kp_dinh.spots, p = G.player; p.x = S.ban[0] + 20; p.y = S.ban[1] + 90; G.scene.night = true;
      const ct = npc('cotruongvo', S.ban[0] - 115, S.ban[1] + 110, 0);
      await lbIn(0.8);
      await chapterCard('Chương 75', 'Ai mưu sâu hơn ai');
      await playScene('c75_01');
      lbAlive(tok); drop(ct);
      await lbScene(tok, 'kp_song', 'ore', { dir: 0 });
      setWeather('embers', 30);
      const ct2 = npc('cotruongvo', K.ore[0] - 140, K.ore[1] + 20, 2);
      await lbIn(0.8); caption('Khu mỏ Ma Tình Tông · khói lửa');
      await playScene('c75_02', { c75_02_01: async () => { sfx('crash'); fx.shake = 12; pfx('g_heavy', K.ore[0] + 120, K.ore[1], { s: 1, world: true }); } });
      lbAlive(tok); drop(ct2); weather.temp = null; lbSaw('c75');
    }
    // Thanh Nhi lẻn vào kho thuốc nổ của Võ gia (điều khiển linh thú)
    await lbScene(tok, 'kp_song', 'gate', { dir: 0 });
    G.scene.night = true;
    const p = G.player;
    await lbIn(0.6); caption('Khu mỏ Võ gia · đêm (Thông linh: điều khiển Thanh Nhi)');
    await playScene('c75_03', {}, {}, { until: 'c75_03_06_gp' });
    lbAlive(tok);
    const gs = lbWave([['vo_gia', K.yard[0] - 160, K.yard[1] - 40], ['vo_gia', K.yard[0] + 200, K.yard[1] + 20], ['vo_gia', K.ore[0] + 120, K.ore[1] - 120]], 0.5);
    gs.forEach(e => { e.st = 'patrol'; });
    await gpReach(tok, K.dock[0], K.dock[1] + 40, 'Kho thuốc nổ', 'Lẻn tới kho thuốc nổ ở bến sông, châm ngòi rồi rút! (có thể đánh lính canh)');
    sfx('crash'); flash('255,160,60', 1); fx.shake = 18; for (let i = 0; i < 5; i++) pfx('g_heavy', K.dock[0] + (Math.random() - 0.5) * 300, K.dock[1] + (Math.random() - 0.5) * 120, { s: 1, world: true });
    G.enemies = [];
    await playScene('c75_03', {}, {}, { from: 'c75_03_07' });
    lbAlive(tok);
    await lbScene(tok, 'kp_dinh', 'tro', { dir: 0 });
    const S = SCENES.kp_dinh.spots, lords = [npc('vochuongmon', S.tro[0] - 120, S.tro[1], 2), npc('trieutrangchu', S.tro[0] + 20, S.tro[1] + 30, 0), npc('hachtuba', S.tro[0] + 140, S.tro[1], 6), npc('phuongchuongquy', S.tro[0] + 60, S.tro[1] + 120, 0), npc('covandao', S.tro[0] - 60, S.tro[1] + 130, 0)];
    G.player.hidden = true; G.camFocus = { x: S.tro[0], y: S.tro[1] + 40 };
    await lbIn(0.6); caption('Tửu lâu của Hạch tú bà');
    await playScene('c75_04');
    lbAlive(tok); drop(...lords); G.camFocus = null; G.player.hidden = false;
    G.player.x = S.ban[0]; G.player.y = S.ban[1] + 90;
    const ct = npc('cotruongvo', S.ban[0] - 115, S.ban[1] + 110, 0), owl = spirit(G.player.x + 60, G.player.y - 40);
    await playScene('c75_05');
    lbAlive(tok); drop(ct, owl); G.scene.night = false; lbFlag('ch75_done');
  },
  // ---------- Chương 76 · Đại Giang Minh ----------
  async function c76_daigiang(tok) {
    await lbScene(tok, 'dgm', 'gate', { dir: 0 });
    const D = SCENES.dgm.spots, p = G.player;
    const cc = npc('chanchannhi', D.hall[0], D.hall[1] + 30, 4), cb = npc('caobatpham', D.plaza[0] + 150, D.plaza[1], 6), de = [npc('detu_dgm', D.hall[0] - 180, D.hall[1] + 80, 0), npc('detu_dgm', D.hall[0] + 180, D.hall[1] + 80, 0)];
    const owl = spirit(p.x + 60, p.y - 40);
    await lbIn(0.8);
    await chapterCard('Chương 76', 'Tụ Nghĩa Đường');
    caption('Giang Nam · Khê Sơn Thành, Tụ Nghĩa Đường Đại Giang Minh');
    await playScene('c76_01', { c76_01_01: async () => { await Promise.race([pwalk(D.plaza[0], D.plaza[1] + 40, 200), wait(2)]); } });
    await playScene('c76_02', { c76_02_15: async () => { pfx('g_nbc', cc.x, cc.y - 40, { s: 0.9, world: true }); sfx('heal'); flash('255,230,160', 0.6); } });
    lbAlive(tok); drop(cc, cb, ...de, owl); lbFlag('ch76_done');
  },
  // ---------- Chương 77 · Hồ sen đêm ----------
  async function c77_hosen(tok) {
    const S = SCENES.kp_dinh.spots;
    await lbScene(tok, 'kp_dinh', 'ban', { dir: 4 });
    G.scene.night = true;
    const p = G.player; p.x = S.ban[0] + 20; p.y = S.ban[1] + 90;
    const sy = npc('suyennhi', S.ban[0] - 235, S.ban[1] + 120, 2), ct = npc('cotruongvo', S.ban[0] - 115, S.ban[1] + 110, 0);
    await lbIn(0.8);
    await chapterCard('Chương 77', 'Hồ sen đêm');
    await playScene('c77_01');
    lbAlive(tok); drop(ct);
    p.x = S.sen[0] + 60; p.y = S.sen[1]; sy.x = S.sen[0] - 120; sy.y = S.sen[1] - 30; sy.dir = 2;
    const ht = npc('hachtuba', S.sen[0] + 260, S.sen[1] - 60, 6), tt = npc('trieutrangchu', S.sen[0] + 340, S.sen[1] - 20, 6);
    caption('Hồ sen ngoại thành · đêm trăng');
    await playScene('c77_02', {}, {}, { until: 'c77_02_22_gp' });
    lbAlive(tok);
    // Sư Yên Nhi nổi giận: sóng hồ cuộn lên, né ba đợt
    for (let i = 0; i < 3; i++) {
      addFx('shock', sy.x, sy.y, { life: 0.9, R: 420, col: [120, 200, 255], world: true }); sfx('crash'); fx.shake = 8;
      const ok = await gpKey(tok, ' ', `Sóng hồ dậy lên (${i + 1}/3)! Bấm Space để né.`, 1.6);
      addText(p.x, p.y - 130, ok ? 'Né!' : 'Ướt sũng!', ok ? '#bfe6ff' : '#9ac8ff', 18);
      await wait(0.4);
    }
    ht.down = tt.down = true;
    await playScene('c77_02', {}, {}, { from: 'c77_02_23' });
    lbAlive(tok); drop(ht, tt, sy);
    await lbScene(tok, 'dgm', 'dock', { dir: 0 });
    const owl = spirit(G.player.x + 60, G.player.y - 40), cb = npc('caobatpham', G.player.x - 150, G.player.y - 20, 2);
    await lbIn(0.6); caption('Bến thuyền Khê Sơn · đêm');
    await playScene('c77_03');
    lbAlive(tok); drop(owl, cb);
    await lbScene(tok, 'kp_dinh', 'ban', { dir: 4 });
    G.player.x = S.ban[0] + 20; G.player.y = S.ban[1] + 90;
    const ct2 = npc('cotruongvo', S.ban[0] - 115, S.ban[1] + 110, 0), sy2 = npc('suyennhi', S.ban[0] - 235, S.ban[1] + 120, 2), owl2 = spirit(G.player.x + 60, G.player.y - 40);
    await lbIn(0.6); caption('Mười ngày sau');
    await playScene('c77_04');
    lbAlive(tok); drop(ct2, sy2, owl2); lbFlag('ch77_done');
  },
  // ---------- Chương 78 · Thuyền rỗng ----------
  async function c78_thuyenrong(tok) {
    const K = SCENES.kp_song.spots;
    if (!lbSeen('c78')) {
      await lbScene(tok, 'kp_dinh', 'ban', { dir: 4 });
      const S = SCENES.kp_dinh.spots, p = G.player; p.x = S.ban[0] + 20; p.y = S.ban[1] + 90;
      const ct = npc('cotruongvo', S.ban[0] - 115, S.ban[1] + 110, 0), sy = npc('suyennhi', S.ban[0] - 235, S.ban[1] + 120, 2), owl = spirit(p.x + 60, p.y - 40);
      await lbIn(0.8);
      await chapterCard('Chương 78', 'Thuyền rỗng');
      await playScene('c78_01');
      lbAlive(tok); drop(ct, sy, owl); lbSaw('c78');
    }
    await lbScene(tok, 'kp_song', 'dock', { dir: 0 });
    G.scene.night = true;
    const ct = npc('cotruongvo', K.dock[0] - 120, K.dock[1] + 30, 2), sy = npc('suyennhi', K.dock[0] - 200, K.dock[1] + 60, 2);
    await lbIn(0.6); caption('Sông lớn ngoài Khúc Phong · thuyền quặng, đêm trăng');
    await playScene('c78_02', {}, {}, { until: 'c78_02_03_gp' });
    lbAlive(tok);
    await gpFight(tok, 'kp_song', [['thuy_thu', K.dock[0] + 160, K.dock[1] + 20], ['thuy_thu', K.dock[0] + 260, K.dock[1] + 80], ['thuy_thu', K.dock[0] + 80, K.dock[1] + 140], ['thuy_thu', K.yard[0], K.yard[1] - 60]], 'Đổ bộ lên thuyền quặng! Khống chế thủy thủ.', 0.4);
    await playScene('c78_02', {}, {}, { from: 'c78_02_04' });
    lbAlive(tok); drop(ct, sy);
    const lords = [npc('vochuongmon', K.ore[0] - 120, K.ore[1], 2), npc('trieutrangchu', K.ore[0], K.ore[1] + 40, 0), npc('hachtuba', K.ore[0] + 120, K.ore[1], 6), npc('covandao', K.ore[0] - 40, K.ore[1] + 140, 0)];
    G.player.hidden = true; G.camFocus = { x: K.ore[0], y: K.ore[1] + 40 }; G.scene.night = false;
    caption('Bến bốc dỡ quặng Ma Tình Tông');
    await playScene('c78_03');
    lbAlive(tok); drop(...lords); G.camFocus = null; G.player.hidden = false;
    await lbScene(tok, 'hakhau', 'plaza', { dir: 0 });
    const H = SCENES.hakhau.spots;
    const hk = [npc('taothienhau', H.hall[0], H.hall[1] + 10, 0), npc('covandao', H.hall[0] - 160, H.hall[1] + 80, 2), npc('tadaouan', H.hall[0] - 240, H.hall[1] + 100, 2), npc('trieutrangchu', H.plaza[0] + 160, H.plaza[1] - 30, 6), npc('hachtuba', H.plaza[0] + 240, H.plaza[1] + 10, 6), npc('hakhaubang', H.plaza[0] - 200, H.plaza[1] + 60, 2), npc('ngobangchu', H.plaza[0] - 120, H.plaza[1] + 110, 2), npc('hapthanhbang', H.plaza[0] + 60, H.plaza[1] + 130, 0)];
    await lbIn(0.8); caption('Giang Nam Đạo · Hạ Khẩu, Giang Nam hội');
    await playScene('c78_04');
    lbAlive(tok); drop(...hk);
    await playScene('c78_05');
    lbAlive(tok); lbFlag('ch78_done');
  },
  // ---------- Chương 79 · Bách Quỷ Dạ Hành ----------
  async function c79_bachquy(tok) {
    await lbScene(tok, 'hakhau', 'hall', { hidden: true });
    const H = SCENES.hakhau.spots;
    const th = npc('taothienhau', H.hall[0], H.hall[1] + 10, 0), cv = npc('covandao', H.hall[0] - 160, H.hall[1] + 80, 2), du = npc('tadaouan', H.hall[0] - 240, H.hall[1] + 100, 2);
    const lords = [npc('trieutrangchu', H.plaza[0] + 160, H.plaza[1] - 30, 6), npc('hachtuba', H.plaza[0] + 240, H.plaza[1] + 10, 6), npc('hakhaubang', H.plaza[0] - 200, H.plaza[1] + 60, 2), npc('ngobangchu', H.plaza[0] - 120, H.plaza[1] + 110, 2), npc('hapthanhbang', H.plaza[0] + 60, H.plaza[1] + 130, 0), npc('vochuongmon', H.plaza[0] + 300, H.plaza[1] + 80, 6)];
    G.camFocus = { x: H.plaza[0], y: H.plaza[1] };
    await lbIn(0.8);
    await chapterCard('Chương 79', 'Bách Quỷ Dạ Hành');
    await playScene('c79_01');
    let cc;
    await playScene('c79_02', { c79_02_01: async () => { sfx('crash'); fx.shake = 14; for (let i = 0; i < 30; i++) particle(H.pier[0] + (Math.random() - 0.5) * 300, H.pier[1] - Math.random() * 100, { vx: (Math.random() - 0.5) * 200, vy: -200 - Math.random() * 200, g: 500, life: 1.2, size: 4, col: [170, 220, 255] }); cc = npc('chanchannhi', H.pier[0], H.pier[1] - 40, 4); }, c79_02_02: async () => { addFx('shock', th.x, th.y, { life: 0.8, R: 360, col: [255, 220, 140], world: true }); sfx('swing'); } });
    lbAlive(tok);
    // trời tối sầm, kiệu bay của Tạ Diệm cùng bách quỷ
    const cut79 = assets.json.cutscenes && assets.json.cutscenes.scenes && assets.json.cutscenes.scenes.c79_03;
    if (!cut79) { G.scene.night = true; setWeather('storm', 40); }
    if (cut79) { if (scriptScene('c79_03').location) caption(scriptScene('c79_03').location); await runCutscene(cutH(), scriptScene('c79_03'), cut79); G.player.hidden = false; }   // phân cảnh dựng tay
    else await playScene('c79_03', {
      c79_03_02: async () => { pfx('bachquy', H.plaza[0], H.plaza[1] - 300, { s: 2.2, speed: 0.8, world: true }); const g = []; for (let i = 0; i < 8; i++) { const n = npc('quyam', H.plaza[0] - 500 + i * 140, H.plaza[1] - 260 - (i % 2) * 60, 2); n.alpha = 0.5; g.push(n); } G.__ghosts = g; sfx('choke'); },
      c79_03_06: async () => { const p = G.player; p.hidden = false; p.x = H.plaza[0]; p.y = H.plaza[1] - 260; await Promise.race([pwalk(H.plaza[0], H.plaza[1] - 20, 160), wait(1.8)]); flash('120,220,255', 0.6); sfx('portal'); drop(...(G.__ghosts || [])); },
    });
    lbAlive(tok); G.scene.night = false; weather.temp = null;
    await playScene('c79_04');
    lbAlive(tok); drop(th, cv, du, ...lords); if (cc) drop(cc); G.camFocus = null; lbFlag('ch79_done');
  },
  // ---------- Chương 80 · Một chỉ phá quặng giả ----------
  async function c80_quanggia(tok) {
    const H = SCENES.hakhau.spots;
    await lbScene(tok, 'hakhau', 'plaza', { dir: 0 });
    const p = G.player;
    const th = npc('taothienhau', H.hall[0], H.hall[1] + 10, 0), cv = npc('covandao', H.hall[0] - 160, H.hall[1] + 80, 2), du = npc('tadaouan', H.hall[0] - 240, H.hall[1] + 100, 2), cc = npc('chanchannhi', H.plaza[0] + 120, H.plaza[1] - 80, 4);
    const tt = npc('trieutrangchu', H.plaza[0] + 160, H.plaza[1] - 10, 6), ht = npc('hachtuba', H.plaza[0] + 240, H.plaza[1] + 30, 6), vc = npc('vochuongmon', H.plaza[0] + 300, H.plaza[1] + 90, 6), nb = npc('ngobangchu', H.plaza[0] - 120, H.plaza[1] + 110, 2);
    const ct = npc('cotruongvo', p.x - 120, p.y + 80, 0), sy = npc('suyennhi', p.x - 200, p.y + 100, 0);
    await lbIn(0.8);
    await chapterCard('Chương 80', 'Đại hộ nộp thuế');
    await playScene('c80_01', { c80_01_07: async () => { sfx('thud'); } });
    const owl = spirit(H.pier[0], H.pier[1] - 200);
    await playScene('c80_02', { c80_02_01: async () => { await Promise.race([owl.walkTo(p.x + 60, p.y - 40, 420), wait(1)]); sfx('ding'); }, c80_02_07: async () => { sfx('alarm'); } });
    lbAlive(tok); drop(ct, sy, nb);
    // ra bến cảng kiểm tra quặng
    await gpReach(tok, H.dock[0], H.dock[1] - 20, 'Bến cảng', 'Ra bến cảng xem kiểm tra quặng.');
    for (const [n, dx, dy] of [[th, -140, -100], [cv, -260, -60], [du, -320, -20], [cc, 140, -120], [tt, 180, -40], [ht, 240, 0], [vc, 120, 40]]) { n.x = H.dock[0] + dx; n.y = H.dock[1] + dy; }
    G.camFocus = { x: H.dock[0], y: H.dock[1] };
    await playScene('c80_03', { c80_03_14: async () => { sfx('thud'); fx.shake = 4; } });
    await playScene('c80_04', {}, {}, { until: 'c80_04_03_gp' });
    lbAlive(tok);
    // phi thân lên thuyền quặng, một chỉ bổ đôi khối quặng
    const ox = H.pier[0] + 60, oy = H.pier[1] + 20; G.camFocus = null;
    G.zones = [{ x: ox, y: oy, r: 100, label: 'Khối quặng "cực tốt"' }];
    lock(false); toast('Tới khối quặng của Khúc Phong, bấm J để bổ đôi.', false);
    await lbUntil(tok, () => Math.hypot(p.x - ox, (p.y - oy) * 1.3) < 160 && !!p.combo, 0.05);
    G.zones = null; lock(true);
    addFx('crescent', ox, oy - 40, { life: 0.5, ang: 1.57, R: 90, w: 20, col: [255, 200, 120] }); sfx('crash'); flash('120,255,220', 0.8); fx.shake = 10;
    for (let i = 0; i < 26; i++) particle(ox + (Math.random() - 0.5) * 80, oy - 30, { vx: (Math.random() - 0.5) * 300, vy: -150 - Math.random() * 200, g: 500, life: 1.2, size: 5, col: [90, 230, 200] });
    G.camFocus = { x: H.dock[0], y: H.dock[1] };
    await playScene('c80_04', {}, {}, { from: 'c80_04_04', until: 'c80_04_16' });
    lbAlive(tok);
    // Thiên Nguyên Tự Tại Huyền: cả thuyền quặng vỡ tung
    addFx('shock', H.pier[0] + 100, H.pier[1], { life: 1.2, R: 700, col: [255, 220, 140], world: true }); sfx('crash'); flash('255,240,200', 1); fx.shake = 18;
    for (let i = 0; i < 6; i++) pfx('g_heavy', H.pier[0] + (Math.random() - 0.5) * 300, H.pier[1] + (Math.random() - 0.5) * 120, { s: 1, world: true });
    for (let i = 0; i < 40; i++) particle(H.pier[0] + (Math.random() - 0.5) * 300, H.pier[1] - 20, { vx: (Math.random() - 0.5) * 400, vy: -200 - Math.random() * 250, g: 520, life: 1.5, size: 5, col: [80, 230, 200] });
    await playScene('c80_04', {}, {}, { from: 'c80_04_16' });
    lbAlive(tok); drop(th, cv, du, cc, tt, ht, vc, owl); G.camFocus = null;
    lbFlag('ch80_done');
  },
  // ---------- Chương 81–110: chạy theo kịch bản (autoChapter) ----------
  ...Array.from({ length: 120 }, (_, i) => { const n = 81 + i, f = async tok => autoChapter(tok, n); Object.defineProperty(f, 'name', { value: 'c' + n + '_auto' }); return f; }),
];
LB_IDX_KP = LB_STEPS.findIndex(f => f.name === "c56_khucphong"); globalThis.__LBN = LB_STEPS.map(f => f.name); if (LB_IDX_KP < 0) LB_IDX_KP = 1e9;
// ---- tiện ích cho chương 61–80 ----
async function gpFight(tok, sceneId, list, msg, pts = 0.8) {
  lock(false); toast(msg, false);
  const es = lbWave(list, pts);
  es.forEach(e => { e.st = 'chase'; pfx('g_tim', e.x, e.y - 40, { s: 0.5, world: true }); });
  await lbFight(tok, es, sceneId); lock(true); return es;
}
// QTE: bấm một phím trong thời gian cho phép (cả nút cảm ứng)
async function gpKey(tok, key, msg, sec = 3) { toast(msg, false); const ok = await waitKey(tok, key, sec); lbAlive(tok); return ok; }
// bấm liên tục một phím đủ số lần
async function gpMash(tok, key, need, sec, msg) {
  toast(msg, false); let n = 0;
  const on = e => { if ((e.key || '').toLowerCase() === key) { n++; sfx('blip'); addFx('ring', G.player.x, G.player.y - 60, { color: '#bfe6ff', life: 0.3 }); addText(G.player.x, G.player.y - 140, n + '/' + need, '#e6f4ff', 16); } };
  window.addEventListener('keydown', on);
  const t0 = performance.now();
  try { while (n < need && performance.now() - t0 < sec * 1000) { await wait(0.05); lbAlive(tok); } } finally { window.removeEventListener('keydown', on); }
  return n >= need;
}
// dùng một chiêu thức (theo hồi chiêu) để qua đoạn
async function gpSkill(tok, cd, msg, cond) {
  lock(false); toast(msg, false); let was = G.player.cd[cd] || 0;
  await lbUntil(tok, () => { const now = G.player.cd[cd] || 0, ok = now > was + 0.3; was = now; return ok && (!cond || cond()); }, 0.05);
  lock(true);
}
// đi tới một điểm có đánh dấu
async function gpReach(tok, x, y, label, msg) {
  G.zones = [{ x, y, r: 110, label }]; lock(false); toast(msg, false);
  const p = G.player; await lbUntil(tok, () => Math.hypot(p.x - x, (p.y - y) * 1.3) < 140, 0.1);
  G.zones = null; lock(true);
}
// Tạ Diệm tự đi tới một điểm trong đoạn phim (người chơi không có walkTo như NPC)
async function pwalk(x, y, sp = 200) { const p = G.player, t0 = performance.now(); while (Math.hypot(x - p.x, y - p.y) > 6 && performance.now() - t0 < 4000) { const dx = x - p.x, dy = y - p.y, l = Math.hypot(dx, dy), st = Math.min(l, sp * 0.016); p.x += dx / l * st; p.y += dy / l * st; if (p.face) p.face(dx, dy, 0.016); await wait(0.016); } }
// tu vi theo mạch truyện: Tạ Diệm ít nhất phải đạt tầng này (st.realm 6 = Hậu Thiên tầng bảy)
function realmFloor(r, why) {
  const st = G.state, p = G.player;
  if ((st.realm ?? -1) >= r) return;
  st.realm = r; const k = p.hp / (p.maxHp || 1); p.applySoul(false); p.hp = Math.max(1, Math.round(p.maxHp * k)); save(st);
  toast(`${why || 'Tu vi tiến triển'}: ${realmName(r)}.`, false); sfx('upgrade');
}
// Thanh Nhi sau chương 72: linh hồn cú tuyết nhỏ bay theo Tạ Diệm
function spirit(x, y) { const n = npc('thanhnhi', x, y, 0); n.scale = 0.55; n.tint = 'rgba(230,245,255,0.45)'; n.auraA = 0.6; return n; }
// mưa rơi quanh camera trong `sec` giây
function rainFx(sec) { setWeather('storm', sec); return () => { weather.temp = null; }; }
// chờ người chơi bấm một phím trong khoảng thời gian (QTE)
function waitKey(tok, key, sec) {
  G.waitPlayer = (G.waitPlayer || 0) + 1;
  if (globalThis.__ui && globalThis.__ui.ffwd) { G.waitPlayer = Math.max(0, G.waitPlayer - 1); return Promise.resolve(true); }
  return new Promise(res => {
    const on = e => { if (G.arena || G.pocket) return; if (e.key === key || (key === ' ' && e.code === 'Space')) { done(true); } };
    const tm = setTimeout(() => done(false), sec * 1000);
    function done(v) { G.waitPlayer = Math.max(0, (G.waitPlayer || 1) - 1); window.removeEventListener('keydown', on); clearTimeout(tm); res(v); }
    window.addEventListener('keydown', on);
  });
}

// đèn trời, cánh hoa bay quanh màn trình diễn
function lanterns() {
  const p = G.player;
  for (let i = 0; i < 30; i++) particle(p.x + (Math.random() - 0.5) * 1200, p.y - Math.random() * 300, { delay: Math.random() * 3, vx: (Math.random() - 0.5) * 20, vy: -30 - Math.random() * 30, g: -5, damp: 0.9, life: 4 + Math.random() * 2, size: 5 + Math.random() * 4, col: [255, 180, 90], shape: 'ember' });
}
async function swordDance(m) {
  const cx = m.x, cy = m.y;
  // điệu múa kiếm: dùng sheet múa kiếm của Mạnh Thanh Liên (8 hướng)
  const keepA = m.atlas; if (atlases.mtl_mua) m.atlas = atlases.mtl_mua;
  for (let i = 0; i < 16; i++) {
    m.dir = [0, 7, 6, 5, 4, 3, 2, 1][i % 8]; m.anim = 'walk';
    for (let f = 0; f < 8; f++) { m.danceF = f; if (f === 3) { addFx('crescent', m.x, m.y - 60, { life: 0.35, ang: i * 0.8, R: 70, w: 14, col: [220, 190, 255] }); sfx('swing'); } await wait(0.055); }
    if (i % 4 === 3) for (let k = 0; k < 8; k++) particle(m.x + (Math.random() - 0.5) * 220, m.y - 60 - Math.random() * 90, { vx: (Math.random() - 0.5) * 60, vy: -20 - Math.random() * 30, g: 10, damp: 0.92, life: 1.6, size: 4, col: [255, 180, 220], shape: 'ember' });
  }
  m.atlas = keepA; m.danceF = null; m.frame = 0; m.dir = 0;
  for (let i = 0; i < 10; i++) {
    const a = i * 0.9; m.target = [cx + Math.cos(a) * 120, cy + Math.sin(a) * 50, 420]; m.arrive = null;
    addFx('crescent', m.x, m.y - 50, { life: 0.35, ang: a, R: 60, w: 16, col: [170, 210, 255] }); sfx('swing');
    await wait(0.28);
  }
  m.target = [cx, cy, 300];
}
// chạy tiếp thế giới liên bang từ bước đang dở (gọi khi vừa xuyên giới, khi tải game, khi gục ngã)
async function lbRun() {
  const tok = ++lbTok, st = G.state;
  if (st.lb == null) st.lb = 0;
  try {
    while (st.lb < LB_STEPS.length) {
      const k = st.lb;
      lbFresh = true;
      await LB_STEPS[k](tok);
      lbFresh = false; if (G.skipTravel === k) G.skipTravel = null;
      lbAlive(tok);
      await chestBreak(tok); lbAlive(tok);
      st.lb = k + 1; save(st);
    }
    // hết phần đã làm (chương 80): dừng ở đây, chờ các chương sau
    lock(false); music('boss');
    lbFlag('lb_done');
    G.mode = 'end';
  } catch (e) { if (e !== LB_ABORT) { console.error(e); throw e; } }
}
// đổi bước cũ sang số bước mới cho bản lưu làm từ bản game trước
function lbFromFlags(f) {
  const idx = [['ch17_done', 4], ['c18_sys', 4], ['c18_escape', 6], ['c18_wave', 7], ['ch18_done', 8], ['c19_camp', 9], ['ch19_done', 11], ['c20_beat', 12], ['ch20_done', 13], ['c21_book', 15], ['ch21_done', 16], ['ch22_done', 17], ['c23_bomb', 18], ['c23_cmd', 19], ['ch23_done', 20]];
  let n = 0; for (const [k, v] of idx) if (f[k] && v > n) n = v;
  return n;
}
async function onCmTqtUp(lv) {
  if (lv === 5 && F().c20_p1 && !F().c20_beat) toast('Thiên Quan Thủ LV5: đạn liên bang chỉ còn gãi ngứa. Hạ Liễu Văn Đào!', false);
}
// chương 19: luyện Thiên Quan Thủ (vòng sáng) – vẫn gọi mỗi khung từ main.js
export function updateTraining(dt, input) {
  storyTick(dt);
  const tr = G.train; if (!tr || G.cutscene) return;
  tr.t += dt;
  const k = 1 - (tr.t % 1.6) / 1.6;
  if (input.hit('f') || input.hit('6')) {
    const p = G.player;
    if (Math.abs(k - 0.35) < 0.09) { tr.n++; sfx('parry'); flash('255,230,160', 0.25); addFx('ring', p.x, p.y - 50, { color: '#ffe08a', life: 0.4 }); }
    else { tr.miss++; sfx('fail'); }
    tr.t = 0;
    if (tr.n >= tr.need) {
      G.train = null; G.noAttack = false;
      const st = G.state; st.cm.tqt = Math.max(st.cm.tqt || 0, 1); flag('cm_tqt1'); save(st);
      sfx('upgrade'); toast('Thiên Quan Thủ (thân này) · nhập môn.', false);
      G.player.applySoul(false);
    }
  }
}
export function drawTraining(ctx) {
  drawStoryFx(ctx);
  const tr = G.train; if (!tr || G.cutscene) return;
  const [sx, sy] = G.scene.toScreen(G.player.x, G.player.y - 60);
  const k = 1 - (tr.t % 1.6) / 1.6, R = 40 + k * 160, T = 40 + 0.35 * 160;
  ctx.save(); ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(255,215,110,0.9)'; ctx.beginPath(); ctx.arc(sx, sy, T, 0, 7); ctx.stroke();
  ctx.strokeStyle = 'rgba(150,220,255,0.9)'; ctx.beginPath(); ctx.arc(sx, sy, R, 0, 7); ctx.stroke();
  ctx.fillStyle = '#f3e9d2'; ctx.font = `bold 16px ${FONT}`; ctx.textAlign = 'center';
  ctx.fillText(`Vận công ${tr.n}/${tr.need} · F`, sx, sy - T - 14); ctx.textAlign = 'left'; ctx.restore();
}


// tiếp tục từ bản lưu ở giữa các chương
export function resumeStory() {
  const f = F();
  if (f.ch4_done && !f.ch5_start) { chapter5(); return true; }
  if (f.ch5_done && !f.c6_intro) { chapter6(); return true; }
  if (f.nbc_1 && !f.c6_03) { onNbcUp(1); return true; }
  if (f.ch7_lure && !f.boss_dead) {
    API.loadScene('vanson', 'rung');
    toast('Phan Uy ở ngay phía trước!'); startBossFight(); return true;
  }
  if (f.boss_dead && !f.ch8_done) { returnToMain(); return true; }
  if (f.ch8_done && !f.ch10_start) { chapter10(); return true; }
  if (f.c10_sold && !f.c10_write) { f.c10_write = true; save(G.state); }
  if (f.ch10_done && !f.c11_token) { API.loadScene('tongchu_phong', 'start'); lock(true); chapter11(npc('tongchu', 836, 700, 0)); return true; }
  if (f.c11_token && !f.ch11_done) { API.loadScene('matinh', 'tongchu'); purpleBullies(); return true; }
  if (f.c12_1 && !f.c12_beat) { delete f.c12_1; API.loadScene('phong', 'start'); toast('Thẩm vấn lại Tần Tâm Từ.'); return true; }
  if (f.c12_beat && !f.c12_diep) { f.c12_diep = true; save(G.state); }
  if (f.ch12_done && !f.c13_1) { chapter13(); return true; }
  if (f.c13_1 && !f.c13_points) { chapter13Readers(); return true; }
  if (f.c14_go && !f.c14_spar) { G.enemies = []; API.loadScene('vandai', 'start'); startSpar(); return true; }
  if (f.c14_spar && !f.ch14_done) { chapter14Room(); return true; }
  if (f.ch15_done && !f.c16_1) { G.crowd = null; API.loadScene('vandai', 'start'); chapter16(); return true; }
  // thế giới liên bang (chương 17–23): chạy lại đúng bước đang dở
  if (f.lb_done && (G.state.lb || 0) < LB_STEPS.length) delete f.lb_done;
  if (f.c16_go && !f.lb_done) {
    const st = G.state; if (st.lb == null) st.lb = lbFromFlags(f);
    G.cutscene = false; G.enemies = []; G.eproj = []; G.bomb = null; G.zones = null; G.train = null;
    const p = G.player; if (p.dead) { p.dead = false; p.deadT = 0; p.hp = p.maxHp; lock(true); }
    lbRun(); return true;
  }
  if (f.c15_start && !f.ch15_done) { G.enemies = []; G.duel = null; G.crowd = null; API.loadScene('vandai', 'start'); G.player.x = 960; G.player.y = 860; startDuel(); return true; }
  return false;
}

// cho Tạ Diệm tự đi tới một điểm trong đoạn phim
async function walkP(x, y, sp = 170) {
  const p = G.player;
  while (Math.hypot(x - p.x, y - p.y) > 5) {
    const dx = x - p.x, dy = y - p.y, l = Math.hypot(dx, dy), st = Math.min(l, sp * 0.03);
    p.x += dx / l * st; p.y += dy / l * st; p.dir = dir8(dx, dy);
    p.pose = { anim: 'walk', dir: p.dir, frame: (p.pose ? p.pose.frame + 0.3 : 0) % 8 };
    await wait(0.03);
  }
  p.pose = null;
}

// ---------------- vẽ ----------------
function seeded(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
export function drawCine(ctx) {
  const t = cine.t - (cine.t0 || 0);
  if (cine.mode === 'city' || cine.mode === 'crash') {
    // thành phố hiện đại trước khi xuyên không: ảnh 'Đô thị mờ trong sương sáng'
    const im = assets.img.city_sky, z = 1.04 + Math.min(t, 40) * 0.004;
    const k = Math.max(W / im.width, H / im.height) * z;
    ctx.drawImage(im, (W - im.width * k) / 2, (H - im.height * k) / 2 + Math.min(t, 40) * 1.5, im.width * k, im.height * k);
    if (cine.dusk) { ctx.fillStyle = 'rgba(40,20,60,0.45)'; ctx.fillRect(0, 0, W, H); }
    if (cine.phone) {
      const x = W / 2 - 110, y = 60;
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.roundRect(x, y, 220, 380, 26); ctx.fill();
      ctx.fillStyle = '#eef3f6'; ctx.beginPath(); ctx.roundRect(x + 12, y + 30, 196, 330, 14); ctx.fill();
      for (let i = 0; i < 6; i++) {
        const show = Math.min(1, (cine.t * 3 - i) % 12);
        if (show <= 0) continue;
        ctx.globalAlpha = show; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(x + 22, y + 44 + i * 52, 176, 44, 8); ctx.fill();
        ctx.fillStyle = '#2fbf5c'; ctx.beginPath(); ctx.arc(x + 44, y + 66 + i * 52, 13, 0, 7); ctx.fill();
        ctx.fillStyle = '#333'; ctx.font = `bold 13px ${FONT}`; ctx.fillText('Lời mời kết bạn mới', x + 64, y + 62 + i * 52);
        ctx.fillStyle = '#888'; ctx.font = `12px ${FONT}`; ctx.fillText('+' + (3 + i * 2) + ' người muốn kết bạn', x + 64, y + 79 + i * 52);
        ctx.globalAlpha = 1;
      }
    }
    if (cine.mode === 'crash') {
      // đèn xe tải lao tới
      const k = Math.min(1, t / 1.1), R = 30 + k * k * 520;
      ctx.fillStyle = `rgba(160,20,20,${0.4 * k})`; ctx.fillRect(0, 0, W, H);
      for (const dx of [-1, 1]) {
        const g = ctx.createRadialGradient(W / 2 + dx * (40 + k * 260), H * 0.62, 0, W / 2 + dx * (40 + k * 260), H * 0.62, R);
        g.addColorStop(0, 'rgba(255,255,240,1)'); g.addColorStop(0.3, 'rgba(255,240,200,0.8)'); g.addColorStop(1, 'rgba(255,240,200,0)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      }
      if (t > 1.1) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }
    }
  } else if (cine.mode === 'still') {
    // ảnh tĩnh toàn màn hình, trôi chậm (lời dẫn đầu thế giới mới)
    const im = assets.img[cine.still]; if (im) { const z = 1.05 + t * 0.01, k = Math.max(W / im.width, H / im.height) * z; ctx.drawImage(im, (W - im.width * k) / 2, (H - im.height * k) / 2, im.width * k, im.height * k); }
    ctx.fillStyle = 'rgba(10,8,6,0.25)'; ctx.fillRect(0, 0, W, H);
  } else if (cine.mode === 'void') {
    const g = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, W * 0.7);
    g.addColorStop(0, '#16304a'); g.addColorStop(1, '#03060c'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // mảnh ký ức vỡ vụn
    for (let i = 0; i < 22; i++) {
      const a = i * 2.4 + t * 0.15 * (i % 2 ? 1 : -1), rad = 140 + (i * 37) % 380, x = W / 2 + Math.cos(a) * rad, y = H / 2 + Math.sin(a) * rad * 0.6;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a * 2 + i); const s = 18 + (i % 5) * 10;
      const fg = ctx.createLinearGradient(-s, -s, s, s); fg.addColorStop(0, 'rgba(170,230,255,0.55)'); fg.addColorStop(1, 'rgba(60,120,200,0.1)');
      ctx.fillStyle = fg; ctx.strokeStyle = 'rgba(200,240,255,0.6)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-s, -s * 0.4); ctx.lineTo(s * 0.3, -s); ctx.lineTo(s, s * 0.5); ctx.lineTo(-s * 0.2, s); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    drawSoul(ctx, W / 2, H / 2 + 90 + Math.sin(t * 1.5) * 10, 1.6);
  } else if (cine.mode === 'vs_city') {
    // toàn cảnh thành Vân Sơn (ảnh 'Đại lộ cổ thành dưới núi xanh')
    const im = assets.img.vs_dailo, z = 1.08 + t * 0.015;
    ctx.drawImage(im, W / 2 - W * z / 2, H / 2 - H * z / 2 - t * 4, W * z, H * z);
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,250,235,0.15)'); g.addColorStop(1, 'rgba(20,20,30,0.35)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  } else if (cine.mode === 'world') {
    const im = assets.img.worldmap, z = 1.25 + t * 0.03;
    ctx.drawImage(im, -t * 18 - 40, -40 - t * 6, W * z, H * z);
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,255,255,0.25)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(10,20,30,0.4)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    drawSoul(ctx, W / 2, 180 + t * 40, 1.1);
  }
}
function drawSoul(ctx, x, y, s) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y - 60 * s, 5, x, y - 60 * s, 110 * s);
  g.addColorStop(0, 'rgba(130,220,255,0.5)'); g.addColorStop(1, 'rgba(130,220,255,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 60 * s, 110 * s, 0, 7); ctx.fill(); ctx.restore();
  atlases.tadiem.draw(ctx, 'walk', 0, 0, x, y, s, { tint: 'rgba(90,200,255,0.62)', alpha: 0.85 });
}

// lớp phủ: khung phim, mờ màn, chớp sáng, địa danh, sơ đồ cảnh giới
// thẻ tiêu đề chương: logo + tên chương, hiện khoảng 3 giây
async function chapterCard(title, sub, logo = false) {
  cine.card = { t0: cine.t, title, sub, logo }; sfx('ding');
  await wait(3.4); cine.card = null;
}
function drawCard(ctx) {
  const c = cine.card; if (!c) return;
  const t = cine.t - c.t0, a = Math.max(0, Math.min(1, t * 1.6, (3.4 - t) * 1.6));
  ctx.save(); ctx.globalAlpha = a;
  const y = c.logo ? H / 2 - 40 : H / 2;
  const g = ctx.createLinearGradient(0, y - 150, 0, y + 110);
  g.addColorStop(0, 'rgba(8,4,10,0)'); g.addColorStop(0.35, 'rgba(8,4,10,0.72)'); g.addColorStop(0.75, 'rgba(8,4,10,0.72)'); g.addColorStop(1, 'rgba(8,4,10,0)');
  ctx.fillStyle = g; ctx.fillRect(0, y - 150, W, 260);
  if (c.logo) { const lg = assets.img.logo_title, lw = 560 + t * 12, lh = lw * lg.height / lg.width; ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 20; ctx.drawImage(lg, W / 2 - lw / 2, y - 120, lw, lh); ctx.shadowBlur = 0; }
  ctx.textAlign = 'center';
  const ty = c.logo ? y + 62 : y + 4;
  ctx.font = `bold 34px ${FONT}`; ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillText(c.title, W / 2 + 2, ty + 2); ctx.fillStyle = '#f3d68e'; ctx.fillText(c.title, W / 2, ty);
  if (c.sub) { ctx.font = `italic 20px ${FONT}`; ctx.fillStyle = '#efe3c8'; ctx.fillText(c.sub, W / 2, ty + 36); }
  ctx.strokeStyle = 'rgba(243,214,142,0.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(W / 2 - 220, ty + 12 + (c.sub ? 36 : 0)); ctx.lineTo(W / 2 + 220, ty + 12 + (c.sub ? 36 : 0)); ctx.stroke();
  ctx.textAlign = 'left'; ctx.restore();
}

export function drawOverlay(ctx, game) {
  if (game.duel && !game.cutscene) {
    // nén hương: cây hương cháy dần ở giữa phía trên
    const k = Math.max(0, 1 - game.duel.t / DUEL_T), x = W / 2 - 180, y = 70;
    ctx.fillStyle = 'rgba(14,10,8,0.78)'; ctx.strokeStyle = '#d9b56a'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(x - 20, y - 34, 400, 66, 10); ctx.fill(); ctx.stroke();
    ctx.textAlign = 'center'; ctx.font = `bold 16px ${FONT}`; ctx.fillStyle = '#f0d9a0';
    ctx.fillText(`Một nén hương · còn ${Math.ceil(game.duel.t < DUEL_T ? DUEL_T - game.duel.t : 0)} giây`, W / 2, y - 12); ctx.textAlign = 'left';
    ctx.fillStyle = '#5a3b22'; ctx.fillRect(x, y + 6, 360, 8);
    ctx.fillStyle = '#c98a4b'; ctx.fillRect(x, y + 6, 360 * k, 8);
    const tx = x + 360 * k, fl = 3 + Math.sin(performance.now() / 90) * 1.5;
    ctx.fillStyle = '#ff9a3c'; ctx.beginPath(); ctx.arc(tx, y + 10, fl + 2, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(220,220,230,0.35)'; for (let i = 0; i < 3; i++) { const sy = y + 2 - i * 9 - (performance.now() / 60 % 9); ctx.beginPath(); ctx.arc(tx + Math.sin(sy * 0.3) * 4, sy, 3 + i, 0, 7); ctx.fill(); }
  }
  if (game.cutscene) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, 46); ctx.fillRect(0, H - 22, W, 22); }
  if (cine.dim) { ctx.fillStyle = `rgba(6,4,10,${cine.dim})`; ctx.fillRect(0, 0, W, H); }
  drawCard(ctx);
  if (cine.realm) {
    const names = [['Hậu Thiên', 'nhất → cửu trọng'], ['Tiên Thiên', ''], ['Trùng Thiên Cảnh Giới', ''], ['…', 'chưa rõ']];
    const bw = 230, gap = 40, x0 = W / 2 - (names.length * bw + (names.length - 1) * gap) / 2 + 60, y = 150;
    names.forEach(([a, b], i) => {
      const x = x0 + i * (bw + gap) - (i === 3 ? 0 : 0), w = i === 3 ? 110 : bw;
      ctx.fillStyle = 'rgba(14,10,8,0.85)'; ctx.strokeStyle = '#d9b56a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(x, y, w, 74, 10); ctx.fill(); ctx.stroke();
      ctx.textAlign = 'center'; ctx.fillStyle = i === 0 ? '#ffe7a8' : '#f3e9d2'; ctx.font = `bold 20px ${FONT}`; ctx.fillText(a, x + w / 2, y + 34);
      ctx.fillStyle = '#b9ab8e'; ctx.font = `14px ${FONT}`; ctx.fillText(b, x + w / 2, y + 56); ctx.textAlign = 'left';
      if (i < names.length - 1) { ctx.fillStyle = '#d9b56a'; ctx.beginPath(); ctx.moveTo(x + w + 8, y + 30); ctx.lineTo(x + w + gap - 8, y + 37); ctx.lineTo(x + w + 8, y + 44); ctx.fill(); }
    });
  }
  if (cine.caption && cine.capT < 3.2) {
    const a = Math.min(1, cine.capT * 2, (3.2 - cine.capT) * 1.5);
    ctx.globalAlpha = a; ctx.textAlign = 'center';
    ctx.font = `italic 19px ${FONT}`; ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillText(cine.caption, W / 2 + 1, 86);
    ctx.fillStyle = '#f0d9a0'; ctx.fillText(cine.caption, W / 2, 84);
    ctx.fillStyle = '#d9b56a'; ctx.fillRect(W / 2 - 110, 94, 220, 1.2);
    ctx.textAlign = 'left'; ctx.globalAlpha = 1;
  }
  drawCutsceneOverlay(ctx);
  if (cine.flash > 0) { ctx.fillStyle = `rgba(${cine.flashCol},${Math.min(1, cine.flash)})`; ctx.fillRect(0, 0, W, H); }
  if (cine.fade > 0) { ctx.fillStyle = `rgba(0,0,0,${cine.fade})`; ctx.fillRect(0, 0, W, H); }
}


// ======================= CHƯƠNG 20–30 =======================
const addPts = async (n, k = 8) => { const st = G.state; for (let i = 0; i < k; i++) { sfx('ding'); st.points = Math.round((st.points + n / k) * 1000) / 1000; await wait(0.08); } };
function cmCrowd() {
  if (G.arenaCrowd && G.arenaCrowd.every(n => G.npcs.includes(n))) return G.arenaCrowd;
  return (G.arenaCrowd = [npc('khangia_a', 380, 660, 0), npc('khangia_b', 500, 680, 0), npc('khangia_a', 1180, 670, 0), npc('khangia_b', 1300, 690, 0)]);
}
// mỗi khung hình: pha boss chương 20, mưa bom chương 23
function storyTick(dt) {
  const bm = G.bomb; if (bm && !G.cutscene) {
    bm.t += dt; bm.next -= dt;
    const p = G.player;
    if (bm.next <= 0 && bm.t < bm.dur) {
      bm.next = bm.gap;
      for (let i = 0; i < bm.per; i++) bm.list.push({ x: p.x + (Math.random() - 0.5) * 380 + (i ? 0 : p.vx || 0), y: p.y + (Math.random() - 0.5) * 220, t: 0, life: 1.15, R: 95 + Math.random() * 40 });
    }
    for (const o of bm.list) {
      o.t += dt;
      if (!o.done && o.t >= o.life) {
        o.done = true; sfx('crash'); fx.shake = Math.max(fx.shake, 10); flash('255,150,60', 0.25);
        addFx('shock', o.x, o.y, { life: 0.5, col: [255, 140, 60], R: o.R });
        addFx('impact', o.x, o.y - 30, { life: 0.4, big: true, col: [255, 170, 80], ang: -1.57 });
        if (Math.hypot((p.x - o.x) / 1, (p.y - o.y) / 0.6) < o.R) { p.hp = Math.max(1, p.hp - bm.dmg * (F().quochon2 ? 0.25 : 1)); p.flash = 0.15; addFx('impact', p.x, p.y - 60, { life: 0.3, col: [255, 120, 60] }); }
      }
    }
    bm.list = bm.list.filter(o => o.t < o.life + 0.3);
    if (bm.onTime && bm.t >= bm.onTime.at) { const f = bm.onTime.fn; bm.onTime = null; f(); }
    if (bm.t >= bm.dur && !bm.list.length && bm.done) { const f = bm.done; G.bomb = null; f(); }
  }
}
function drawStoryFx(ctx) {
  // vòng đặt cược ở sòng bạc / điểm đến
  for (const z of G.zones || []) {
    const [sx, sy] = G.scene.toScreen(z.x, z.y), [ex] = G.scene.toScreen(z.x + z.r, z.y), r = Math.abs(ex - sx), pul = 0.5 + 0.5 * Math.sin(cine.t * 4);
    ctx.save(); ctx.strokeStyle = z.col || 'rgba(255,220,120,0.9)'; ctx.lineWidth = 3; ctx.globalAlpha = 0.6 + pul * 0.4;
    ctx.beginPath(); ctx.ellipse(sx, sy, r, r * 0.5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,230,150,0.15)'; ctx.fill();
    ctx.font = 'bold 18px ' + FONT; ctx.textAlign = 'center'; ctx.fillStyle = '#ffe7a8'; ctx.globalAlpha = 1; ctx.fillText(z.label || '', sx, sy - r * 0.5 - 8);
    ctx.restore();
  }
  // sơn môn đại trận (hộ tông đại trận): vòm sáng tím bao trùm, rõ nét hơn
  if (G.barrier) {
    const b = G.barrier, k = b.k ?? 1, [sx, sy] = G.scene.toScreen(b.x, b.y), [ex] = G.scene.toScreen(b.x + 760, b.y), r = Math.abs(ex - sx), ry = r * 0.55, t = cine.t;
    ctx.save();
    ctx.fillStyle = `rgba(90,60,200,${0.1 * k})`; ctx.fillRect(0, 0, W, H);
    // vòng trận dưới đất: đổ màu + vòng phù văn xoay
    ctx.globalCompositeOperation = 'lighter';
    const gg = ctx.createRadialGradient(sx, sy, r * 0.2, sx, sy, r); gg.addColorStop(0, `rgba(120,90,255,${0.05 * k})`); gg.addColorStop(1, `rgba(170,140,255,${0.22 * k})`);
    ctx.fillStyle = gg; ctx.beginPath(); ctx.ellipse(sx, sy, r, ry * 0.5, 0, 0, Math.PI * 2); ctx.fill();
    for (let ring = 0; ring < 2; ring++) {
      const rr = r * (0.97 - ring * 0.08), dir = ring ? -1 : 1;
      ctx.strokeStyle = `rgba(210,190,255,${0.6 * k})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(sx, sy, rr, rr * 0.275, 0, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2 + t * 0.25 * dir; const x = sx + Math.cos(a) * rr * 0.985, y = sy + Math.sin(a) * rr * 0.27;
        ctx.fillStyle = `rgba(230,215,255,${(0.45 + 0.35 * Math.sin(t * 3 + i)) * k})`; ctx.fillRect(x - 3, y - 1.5, 6, 3); }
    }
    // vòm: nền sáng + lưới lục giác chạy trên bề mặt
    ctx.save(); ctx.beginPath(); ctx.ellipse(sx, sy, r, ry, 0, Math.PI, Math.PI * 2); ctx.closePath(); ctx.clip();
    const dg = ctx.createRadialGradient(sx, sy - ry * 0.3, r * 0.1, sx, sy, r); dg.addColorStop(0, `rgba(150,120,255,${0.04 * k})`); dg.addColorStop(0.85, `rgba(160,130,255,${0.14 * k})`); dg.addColorStop(1, `rgba(210,190,255,${0.32 * k})`);
    ctx.fillStyle = dg; ctx.fillRect(sx - r, sy - ry, r * 2, ry);
    const hs = Math.max(26, r / 11), hw = hs * Math.sqrt(3);
    ctx.lineWidth = 1.5;
    for (let row = 0, y = sy - ry; y < sy + hs; row++, y += hs * 1.5) for (let x = sx - r - (row % 2) * hw / 2; x < sx + r + hw; x += hw) {
      const e = ((x - sx) / r) ** 2 + ((y - sy) / ry) ** 2; if (e > 1.05) continue;
      const f = 0.25 + 0.75 * Math.max(0, Math.sin(t * 1.6 + x * 0.013 + y * 0.021)) * (0.4 + 0.6 * e);
      ctx.strokeStyle = `rgba(215,200,255,${0.32 * f * k})`; ctx.beginPath();
      for (let q = 0; q < 6; q++) { const a = Math.PI / 6 + q * Math.PI / 3; const px = x + Math.cos(a) * hs, py = y + Math.sin(a) * hs * 0.75; q ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); ctx.stroke();
    }
    // sóng sáng quét từ dưới lên
    const sw = ((t * 0.35) % 1); const syw = sy - ry * sw;
    const lg = ctx.createLinearGradient(0, syw - 30, 0, syw + 30); lg.addColorStop(0, 'rgba(200,180,255,0)'); lg.addColorStop(0.5, `rgba(220,205,255,${0.28 * k})`); lg.addColorStop(1, 'rgba(200,180,255,0)');
    ctx.fillStyle = lg; ctx.fillRect(sx - r, syw - 30, r * 2, 60);
    ctx.restore();
    // viền vòm phát sáng
    ctx.shadowColor = 'rgba(190,160,255,0.9)'; ctx.shadowBlur = 24;
    for (let i = 0; i < 3; i++) { ctx.strokeStyle = `rgba(${200 - i * 20},${170 - i * 20},255,${(0.85 - i * 0.22) * k * (0.85 + 0.15 * Math.sin(t * 4))})`; ctx.lineWidth = 9 - i * 3;
      ctx.beginPath(); ctx.ellipse(sx, sy, r + i * 8, (r + i * 8) * 0.55, 0, Math.PI, Math.PI * 2); ctx.stroke(); }
    ctx.shadowBlur = 0;
    // cột sáng quanh chân trận
    for (let i = 0; i < 10; i++) { const a = Math.PI + (i + 0.5) / 10 * Math.PI; const x = sx + Math.cos(a) * r, y0 = sy + Math.sin(a) * ry * 0.5 * -1 * -1;
      const yb = sy + Math.sin(a) * r * 0.275, yt = sy + Math.sin(a) * ry; const pg = ctx.createLinearGradient(0, yb, 0, yt); pg.addColorStop(0, `rgba(220,200,255,${0.45 * k})`); pg.addColorStop(1, 'rgba(220,200,255,0)');
      ctx.fillStyle = pg; ctx.fillRect(x - 4, yt, 8, yb - yt); }
    // hạt sáng bay lên trong vòm
    for (let i = 0; i < 40; i++) { const u = ((i * 0.618) % 1) * 2 - 1, ph = (t * 0.25 + i * 0.37) % 1; const x = sx + u * r * 0.95, y = sy - ph * ry * Math.sqrt(Math.max(0, 1 - u * u));
      ctx.fillStyle = `rgba(235,225,255,${0.7 * (1 - ph) * k})`; ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  const bm = G.bomb; if (!bm) return;
  for (const o of bm.list) {
    if (o.done) continue;
    const [sx, sy] = G.scene.toScreen(o.x, o.y), [ex] = G.scene.toScreen(o.x + o.R, o.y), r = Math.abs(ex - sx), k = o.t / o.life;
    ctx.save(); ctx.strokeStyle = `rgba(255,60,40,${0.4 + k * 0.5})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(sx, sy, r, r * 0.55, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = `rgba(255,70,30,${0.12 + k * 0.25})`; ctx.beginPath(); ctx.ellipse(sx, sy, r * k, r * k * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

const tmclWaiters = [];
const waitTmcl = () => { stayHere(); return new Promise(r => tmclWaiters.push(r)); };
async function until(fn, step = 0.1) { stayHere(); while (!fn()) await wait(step); }
// đợi Tạ Diệm thi triển Niết Bàn Chỉ gần một người
async function waitNbcOn(t, r = 230) {
  const p = G.player; stayHere();
  for (;;) {
    const was = p.cd['td.nbc'] || 0; await wait(0.05);
    if ((p.cd['td.nbc'] || 0) > was + 0.5 && Math.hypot(p.x - t.x, p.y - t.y) < r) return;
  }
}
function wave(list, pts, done) {
  const st = G.state;
  const es = list.map(([t, x, y]) => {
    const e = new Enemy(t, x, y, 'wave');
    e.onDeath = () => { st.points = Math.round((st.points + pts) * 1000) / 1000; sfx('ding'); if (!es.fired && es.every(b => b.dead)) { es.fired = true; done && done(); } };
    return e;
  });
  G.enemies.push(...es); return es;
}
const killAll = () => { for (const e of G.enemies) if (!e.dead) { e.onDeath = null; e.hurt(99999, null, {}); } };

// ================== Chương 81–110: chạy kịch bản theo bảng ==================
// bản đồ cho từng chương (mỗi lần xuyên giới có bản đồ riêng hợp bối cảnh)
const AUTO_MAP = { 81: 'hakhau', 82: 'kp_song', 83: 'hakhau', 84: 'hakhau', 85: 'hakhau', 86: 'matinh', 87: 'matinh', 88: 'daithong', 89: 'dtham', 90: 'daithong', 91: 'rungdem', 92: 'rungdem', 93: 'clq',
  94: 'ct_villa', 95: 'ct_villa', 96: 'ct_villa', 97: 'ct_pho', 98: 'ct_pho', 99: 'ct_vuong', 100: 'ct_nui', 101: 'clq', 102: 'clq', 103: 'daithong', 104: 'rungdem', 105: 'rungdem', 106: 'matinh', 107: 'duong_xe', 108: 'tlao_trang', 109: 'bang_thanh', 110: 'bang_thanh',
  111: 'pt_thaithu', 112: 'pt_thaithu', 113: 'lac_duong', 114: 'lac_duong', 115: 'quy_linh', 116: 'quy_linh', 117: 'quy_linh', 118: 'quy_linh', 119: 'kho_hai', 120: 'kho_hai',
  121: 'quy_linh', 122: 'quy_linh', 123: 'ql_tinhthat', 124: 'quy_linh', 125: 'lac_duong', 126: 'thuyen_rong', 127: 'thuyen_rong', 128: 'ky_da', 129: 'ky_da', 130: 'ky_da',
  131: 'ky_da', 132: 'kd_tunnel', 133: 'kd_mushroom', 134: 'kd_poppy', 135: 'kd_mushroom', 136: 'kd_mushroom', 137: 'kd_rungdem', 138: 'kd_tunnel', 139: 'kd_rungdem', 140: 'kd_poppy',
  141: 'kd_poppy', 142: 'kd_poppy', 143: 'kd_tunnel', 144: 'kd_rungdem', 145: 'lac_duong', 146: 'bq_beach', 147: 'bq_beach', 148: 'bq_beach', 149: 'bq_beach', 150: 'bq_beach',
  151: 'bq_nhithien', 152: 'bq_nhithien', 153: 'bq_daoquan', 154: 'bq_daoquan', 155: 'bq_bietthu', 156: 'bq_dauong', 157: 'bq_dauong', 158: 'bq_bietthu', 159: 'bq_hem', 160: 'bq_dauong',
  161: 'bq_dauong', 162: 'bq_bietthu', 163: 'bq_bietthu', 164: 'bq_dauong', 165: 'bq_dauong', 166: 'bq_biendem', 167: 'bq_biendem', 168: 'bq_bietthu', 169: 'bq_dauong', 170: 'bq_dauong',
  171: 'bq_dauong', 172: 'bq_dauong', 173: 'bq_beach', 174: 'bq_beach', 175: 'bq_beach', 176: 'bq_beach', 177: 'bq_dauong', 178: 'bq_daoquan', 179: 'bq_bietthu', 180: 'bq_dauong',
  181: 'bq_dauong', 182: 'bq_dauong', 183: 'bq_gaia', 184: 'bq_gaia', 185: 'bq_daolong', 186: 'bq_daolong', 187: 'bq_daolong', 188: 'bq_daolong', 189: 'bq_daolong', 190: 'bq_daolong',
  191: 'bq_daolong', 192: 'bq_dauong', 193: 'ava_vutru', 194: 'ava_vutru', 195: 'kp_khachdiem', 196: 'kp_khachdiem', 197: 'kp_khachdiem', 198: 'holo_son', 199: 'holo_son', 200: 'cuc_thien' };
// địch cho đoạn đánh nhau của từng chương: [loại, số lượng]
const AUTO_FOE = { 81: [['vo_gia', 3]], 82: [['covandao_b', 1]], 84: [['vo_gia', 3]], 89: [['hyl_tinh', 4]], 90: [['cathoaingoc_b', 1]], 91: [['tam_ma', 4]], 96: [['vesi_vg', 4], ['vuonghungthien_b', 1]],
  98: [['dam_dong', 5]], 99: [['sucsinh_e', 3], ['tranhoang_b', 1]], 100: [['tranhoang_b', 1]], 102: [['huynhde_b', 2]], 104: [['lieuthanhmi_b', 1]], 105: [['tam_ma', 3]], 107: [['sontac_e', 5], ['laodai_odt_b', 1]], 108: [['sontac_e', 4], ['laodai_odt_b', 1]],
  112: [['truongchichinh_b', 1]], 119: [['acquy_e', 5]], 120: [['quydoi_e', 4]], 141: [['hitammuoi_b', 1]], 146: [['klos_b', 1]],
  152: [['fujitavo_b', 1]], 165: [['amanh_e', 3]], 167: [['tonlao_b', 1]], 168: [['luteng_b', 1]], 169: [['tongkhang_b', 1]], 170: [['lyjoseph_b', 1]], 171: [['lyjoseph_b', 1]], 175: [['gehong_b', 1]], 177: [['xichluyen_b', 1]],
  189: [['cuuthang_b', 1]], 190: [['doalac_e', 5]], 191: [['cuuthang_b', 1]], 196: [['lyphuongkieu_b', 1]], 198: [['tantamtu_b2', 1]] };
const AUTO_REALM = { 81: 8, 94: 8, 112: 9 };
function autoScenes(n) { const d = assets.json.kichban; return d ? d.scenes.filter(sc => sc.chapter === n) : []; }
function autoSpot(k) { const sp = G.scene.def.spots || {}; return sp[k] || [G.player.x, G.player.y]; }
// lối chơi suy ra từ dòng hướng dẫn _gp của kịch bản
async function autoGp(tok, n, line, nth) {
  const t = line.text, p = G.player;
  if (/BOSS|Đánh bại|đánh bại|vây công|đánh tan|TRẬN CUỐI|lộ diện/.test(t)) {
    const foes = AUTO_FOE[n] || [['hyl_sat', 3]], list = [];
    const boss = /BOSS|TRẬN CUỐI|lộ diện|Đánh bại hắn/.test(t);
    for (const [k, c] of foes) { const isB = ENEMIES[k] && ENEMIES[k].boss; if (boss !== !!isB && foes.length > 1) continue; for (let i = 0; i < c; i++) { const a = (i / c) * Math.PI * 2 + 0.4; list.push([k, p.x + Math.cos(a) * 320, p.y + Math.sin(a) * 200]); } }
    if (!list.length) for (const [k, c] of foes) for (let i = 0; i < c; i++) list.push([k, p.x + 300 - i * 120, p.y - 160 + i * 60]);
    await gpFight(tok, G.scene.id, list, t, boss ? 3 : 1.2); return;
  }
  if (/sống sót/.test(t)) { lock(false); toast(t, false); const es = lbWave(Array.from({ length: 6 }, (_, i) => ['dam_dong', p.x + Math.cos(i) * 380, p.y + Math.sin(i) * 240]), 0.6); await lbWait(tok, 25); es.forEach(e => { e.dead = true; }); G.enemies = G.enemies.filter(e => !es.includes(e)); lock(true); return; }
  if (/liên tục K/.test(t)) { await gpMash(tok, 'k', 8, 8, t); return; }
  if (/liên tục J/.test(t)) { await gpMash(tok, 'j', 10, 8, t); return; }
  if (/liên tục F/.test(t)) { await gpMash(tok, 'f', 8, 8, t); return; }
  if (/1, 2, 3/.test(t)) { for (const k of ['1', '2', '3']) { await gpKey(tok, k, `${t} — bấm ${k}`, 6); sfx('ding'); petalBurst(p.x, p.y - 60, 12, 200); } return; }
  if (/vòng sáng|điểm vui chơi|Đuổi theo|Chạy tới|bóng có ấn ký/.test(t)) { const ks = /Đuổi theo|ấn ký/.test(t) ? ['top'] : ['a', 'b', 'c']; for (const k of ks) { const [x, y] = autoSpot(k); await gpReach(tok, x, y, k === 'top' ? 'Đuổi theo' : 'Vòng sáng', t); sfx('ding'); } return; }
  if (/Bấm K|bấm K/.test(t)) { await gpKey(tok, 'k', t, 8); sfx('qi3'); return; }
  if (/Thanh Nhi/.test(t)) pfx('thanhnhi', p.x, p.y - 70, { s: 0.9, speed: 1.1 });
  if (/Bấm L|bấm L/.test(t)) { await gpKey(tok, 'l', t, 8); addFx('heal', p.x, p.y); sfx('heal'); return; }
  if (/bấm F|Bấm F|F dựng/.test(t)) { await gpKey(tok, 'f', t, 6); flash('255,230,150', 0.5); return; }
  if (/Space/.test(t)) { await gpKey(tok, ' ', t, 6); return; }
  if (/Thiên Ma Cực Lạc/.test(t)) { await gpKey(tok, 'g', t + ' (bấm G)', 8); setWeather('ash', 5); return; }
  await gpKey(tok, 'e', t + ' (bấm E)', 8);
}
// nguyên điểm theo mốc cốt truyện: các con số hệ thống hiện trong truyện là mức tối thiểu
function autoPts(line) {
  const st = G.state, m = line.text.match(/(?:Nguyên điểm(?: còn lại)?|Điểm dư)\s*:\s*([\d.]+)/i), r = line.text.match(/Phần thưởng\s*([\d.]+)\s*nguyên điểm/i);
  if (m) { const v = parseFloat(m[1]); if (v > 0) { st.points = Math.max(st.points || 0, v); st.floorPts = Math.max(st.floorPts || 0, Math.min(v, 300)); } }
  if (r) { st.points = Math.round(((st.points || 0) + parseFloat(r[1])) * 1000) / 1000; sfx('ding'); }
}
// bộ công cụ cho đạo diễn đoạn phim (cutscene.js): thoại, chuyển cảnh, lối chơi
function cutH(hooks = {}, gp = async () => {}, after = {}, stage = false) {
  return { G, wait, now: () => cine.t, fade, flash, caption, sfx, music, gp,
    say: async ls => { for (const l of ls) { if (hooks[l.id]) await hooks[l.id]();
      if (l.points) { G.state.points = Math.max(0, Math.round((G.state.points + l.points) * 1000) / 1000); if (l.points > 0) sfx('ding'); }
      if (!ui.skipScene) { if (stage) stageLine(l); await say([l]); }
      if (after[l.id]) await after[l.id](); } } };
}
// thử nhanh một phân cảnh (công cụ kiểm tra): __playCut('c96_02')
globalThis.__playCut = async id => { const sc = scriptScene(id), cut = assets.json.cutscenes && assets.json.cutscenes.scenes[id]; if (!sc || !cut) return 'missing'; lock(true); try { await runCutscene(cutH({}, async () => {}), sc, cut); } finally { lock(false); } return 'done'; };
async function autoChapter(tok, n) {
  const scenes = autoScenes(n); if (!scenes.length) return;
  const map = (scenes[0].map && SCENES[scenes[0].map]) ? scenes[0].map : (AUTO_MAP[n] || 'matinh');
  await lbScene(tok, SCENES[map] ? map : 'matinh', 'start', { dir: 0 });
  if (AUTO_REALM[n] != null) realmFloor(AUTO_REALM[n], 'Tu vi theo mạch truyện');
  await lbIn(0.8);
  await chapterCard('Chương ' + n, scenes[0].title || '');
  for (const sc of scenes) {
    lbAlive(tok);
    if (sc.map && SCENES[sc.map] && G.scene.id !== sc.map) { await lbScene(tok, sc.map, 'start', { dir: 0 }); await lbIn(0.6); }   // cảnh có bản đồ riêng
    disguise(sc.lines.some(l => l.speaker === 'than_tu') && !sc.lines.some(l => l.speaker === 'ta_diem'));   // cảnh của Thần Tú: Tạ Diệm mang dung mạo hòa thượng
    const hooks = {}; for (const l of sc.lines) if (l.type === 'system') hooks[l.id] = async () => autoPts(l);
    const cut = assets.json.cutscenes && assets.json.cutscenes.scenes && assets.json.cutscenes.scenes[sc.id];
    if (cut) {   // cảnh có phân cảnh dựng tay trong cutscenes.json
      if (sc.location) caption(sc.location);
      let k = 0;
      await runCutscene(cutH(hooks, async l => { await autoGp(tok, n, l, k++); lbAlive(tok); lock(true); }), sc, cut);
      lbAlive(tok); continue;
    }
    const gps = sc.lines.filter(l => l.id.endsWith('_gp')); let from = undefined, k = 0;
    for (const g of gps) {
      await playScene(sc.id, hooks, {}, from ? { from, until: g.id } : { until: g.id }); lbAlive(tok);
      await autoGp(tok, n, g, k++); lbAlive(tok);
      const idx = sc.lines.indexOf(g); from = sc.lines[idx + 1] ? sc.lines[idx + 1].id : null;
    }
    if (from !== null) await playScene(sc.id, hooks, {}, from ? { from } : {});
  }
  disguise(false);
  lbFlag('ch' + n + '_done');
}
// dịch dung thành Thần Tú pháp sư (chỉ đổi ngoại hình; người khác không biết đó là Tạ Diệm)
function disguise(on) {
  const p = G.player; if (!p) return;
  if (on && p.hero) return;   // đang điều khiển nhân vật khác: Tạ Diệm (người đi cùng) giữ nguyên dáng
  if (on) { const C = CHARACTERS.thantu, A = atlases[C.atlas]; if (A && p.atlas !== A) { p._realAtlas = p._realAtlas || p.atlas; p.atlas = A; p.tint = C.tint || null; p.disguised = true; } }
  else if (p.disguised) { p.atlas = p._realAtlas || atlases.tadiem; p._realAtlas = null; p.tint = null; p.disguised = false; }
}

// ================== Giao chiến giữa hai phe (Tạ Diệm đứng xem) ==================
// tier: 1 đệ tử Hậu Thiên, 2 trưởng lão/cao thủ, 3 Tiên Thiên. Chiêu thức đúng với thực lực từng người.
// move: [anim, hiệu ứng, cỡ, kiểu ('hit' nổ trên người địch | 'shot' bắn từ tay | 'nova' quanh mình), tên chiêu]
const DUEL = {
  tongchu: { tier: 3, col: '255,110,90', moves: [['attack', 'madiem', 1, 'shot', 'Ma Diễm chưởng'], ['cast', 'g_madiem', 1.15, 'hit', 'Dục Hỏa Liên Hoa'], ['ult', 'phuonghoang', 1.9, 'nova', 'Ma Thai Dục Tiên Thể · Phượng Hoàng']] },
  danghongtran: { tier: 3, col: '200,140,255', moves: [['attack', 'cuclacchi', 1, 'shot', 'Cực Lạc chỉ'], ['cast', 'kientamma', 1.2, 'hit', 'Kiến Tâm Ma'], ['ult', 'botat', 1.9, 'nova', 'Cực Lạc Bồ Tát Thân']] },
  hoalienco: { tier: 3, col: '255,140,60', moves: [['attack', 'hoalien', 1, 'hit', 'Hỏa Liên chưởng'], ['attack', 'g_huyet', 1.05, 'hit', 'Liên Hoa Phần Thân'], ['ult', 'hoalong', 1.6, 'shot', 'Hỏa Long Phần Thiên']] },
  hoangdinhtien: { tier: 3, col: '255,220,120', moves: [['attack', 'hoangdinh', 1, 'hit', 'Hoàng Đình kình'], ['attack', 'tamtai', 1.1, 'hit', 'Tam Tài trận'], ['cast', 'dialiet', 1.1, 'hit', 'Hoàng Đình Liệt Địa']] },
  olinhtien: { tier: 3, col: '190,120,255', moves: [['attack', 'xaanh', 1, 'shot', 'Xà Ảnh'], ['cast', 'kientamma', 1.1, 'hit', 'Vạn Xà Phệ Tâm'], ['ult', 'lucduc', 1.5, 'nova', 'Linh Tiên Ma Xà']] },
  diemmilinh: { tier: 3, col: '255,90,120', moves: [['attack', 'huyetmi', 1, 'shot', 'Huyết Mi'], ['attack', 'huyetdon', 1.05, 'hit', 'Huyết Tiên Độn'], ['ult', 'huyetlien', 1.5, 'nova', 'Huyết Liên Khai']] },
  nguhuyenco: { tier: 3, col: '120,255,200', moves: [['attack', 'ngulong', 1, 'shot', 'Ngư Long chưởng'], ['attack', 'docvu', 1, 'hit', 'Huyền Cơ độc vụ']] },
  vinhudao: { tier: 3, col: '140,190,255', moves: [['attack', 'hanbang', 1, 'shot', 'Hàn Băng chỉ'], ['cast', 'bangthuong', 1.1, 'shot', 'Băng Phách Thương']] },
  covandao: { tier: 3, col: '170,150,255', moves: [['attack', 'sk_cvd_pq', 1, 'shot', 'Phá Quân Thất Sát'], ['cast', 'sk_cvd_tt', 1.2, 'hit', 'Bắc Đẩu Thất Tinh'], ['cast', 'sk_cvd_ct', 1.2, 'hit', 'Thiên Đế Cự Thủ'], ['ult', 'sk_cvd_kiem', 1.8, 'nova', 'Uyên Thông Thiên Đế · Nhất Kiếm']] },
  tantamtu: { tier: 2, col: '255,140,200', moves: [['attack', 'hgkc2', 0.8, 'shot', 'Hoa Gian Kiếm Chỉ']] },
  detu_mt: { tier: 1, col: '255,200,200', moves: [['attack', 'g_slash', 0.5, 'hit'], ['attack', 'g_quyen', 0.5, 'hit']] },
  detu_a: { tier: 1, col: '255,200,200', moves: [['attack', 'g_slash', 0.5, 'hit'], ['attack', 'g_quyen', 0.5, 'hit']] },
  detu_b: { tier: 1, col: '255,200,200', moves: [['attack', 'g_quyen', 0.5, 'hit']] },
  detu_clq: { tier: 1, col: '230,140,240', moves: [['attack', 'g_tim', 0.45, 'shot'], ['attack', 'g_slash', 0.5, 'hit']] },
  detu_clq2: { tier: 1, col: '230,140,240', moves: [['attack', 'g_tim', 0.45, 'shot']] },
};
function duelStyle(n) { return DUEL[n.id] || DUEL[n.ch && n.ch.atlas] || { tier: 1, col: '255,255,255', moves: [['attack', 'g_slash', 0.5, 'hit']] }; }
// một bên liên tục ra chiêu vào đối thủ cho tới khi ctl.stop
async function duelLoop(a, b, ctl) {
  const st = duelStyle(a), T = st.tier, R = T >= 3 ? 210 : T === 2 ? 150 : 78;
  await wait(Math.random() * (T >= 3 ? 0.8 : 1.4));
  let ultCd = 4 + Math.random() * 4;
  while (!ctl.stop && G.mode !== 'title') {
    if (G.mode !== 'play' && G.mode !== 'end') { await wait(0.2); continue; }
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
    if (d > R * 1.25) { a.target = [b.x - dx / d * R, b.y - dy / d * R * 0.8, T >= 3 ? 430 : 220]; if (T < 3) a.target[0] += (a.side === 'a' ? -1 : 1) * 30; await wait(Math.min(1, (d - R) / (T >= 3 ? 430 : 220) + 0.05)); a.target = null; continue; }
    a.dir = dir8(dx, dy);
    const ulti = st.moves.find(m => m[0] === 'ult');
    let mv = st.moves.filter(m => m[0] !== 'ult'); mv = mv[Math.floor(Math.random() * mv.length)];
    if (ulti && ultCd <= 0 && ctl.t > 3) { mv = ulti; ultCd = 9 + Math.random() * 6; }
    const [anim, art, sz, kind, nm] = mv, big = anim === 'ult', dur = big ? 1.15 : anim === 'cast' ? 0.8 : 0.55;
    a.act = { anim, t: 0, dur }; { const g = Math.atan2(b.y - a.y, b.x - a.x), lv = T >= 3 ? 220 : 300; a.kv = [Math.cos(g) * lv, Math.sin(g) * lv * 0.6]; }
    if (big && nm) { addText(a.x, a.y - 210, nm, `rgb(${st.col})`, 24); flash(st.col, 0.35); sfx(/phuong/.test(art) ? 'phoenix' : /botat|lucduc/.test(art) ? 'lotus' : 'soul'); }
    await wait(dur * (big ? 0.55 : 0.45)); if (ctl.stop) break;
    const ang = Math.atan2(b.y - a.y, b.x - a.x), s = sz * (T >= 3 ? 1 : 0.9);
    if (kind === 'shot') pfxDir(art, a.x + Math.cos(ang) * R * 0.45, a.y - 60, ang, { s: fitS(art, R * 1.6) * s, speed: 1.2, world: true });
    else if (kind === 'nova') { pfx(art, (a.x + b.x) / 2, (a.y + b.y) / 2 - 40, { s: s * 1.2, speed: 0.9, world: true }); addFx('shock', (a.x + b.x) / 2, (a.y + b.y) / 2, { life: 0.7, R: R * 1.6, col: st.col.split(',').map(Number), world: true }); }
    else pfx(art, b.x, b.y - 50, { s: fitS(art, R * 1.3) * s, speed: 1.25, world: true });
    // người trúng chiêu: lùi lại, chớp sáng, mất máu theo cấp chiêu (không ai gục giữa trận)
    const kb = big ? 520 : T >= 3 ? 260 : 120; b.kv = [Math.cos(ang) * kb, Math.sin(ang) * kb * 0.6]; b.flash = 0.18;
    const frac = (big ? 0.22 : T >= 3 ? 0.07 : 0.1) * (0.7 + Math.random() * 0.6) * (duelStyle(b).tier > T ? 0.5 : 1);
    b.hpv = Math.max(ctl.floor ?? 0.18, (b.hpv ?? 1) - frac);
    const num = Math.round((T >= 3 ? 900 : T === 2 ? 260 : 60) * frac * 10 * (0.8 + Math.random() * 0.4));
    addText(b.x + (Math.random() - 0.5) * 30, b.y - 150, String(num), big ? '#ffd27a' : T >= 3 ? '#ffb0c8' : '#f0f0f0', big ? 30 : T >= 3 ? 22 : 16);
    if (T >= 3) fx.shake = Math.max(fx.shake, big ? 16 : 5);
    if (Math.hypot(G.player.x - a.x, G.player.y - a.y) < 1100 || T >= 3) sfx(big ? 'crash' : /hanbang|bang/.test(art) ? 'ice' : T >= 3 ? 'palm' : 'swing');
    await wait(dur * 0.55 + (T >= 3 ? 0.35 + Math.random() * 0.6 : 0.7 + Math.random() * 1.1));
    ultCd -= dur + 0.8; ctl.t += dur + 0.8;
  }
}
// chạy nhiều cặp giao đấu cùng lúc; trả về ctl để dừng
function sectBattle(pairs, o = {}) {
  const ctl = { stop: false, t: 0, floor: o.floor };
  G.spectate = true; bus.emit('ambience', true);
  for (const [a, b] of pairs) {
    a.side = 'a'; b.side = 'b'; if (a.hpv == null) a.hpv = 1; if (b.hpv == null) b.hpv = 1;
    if (o.tags !== false) { if (duelStyle(a).tier >= 2) a.tag = a.tag || a.ch.name; if (duelStyle(b).tier >= 2) b.tag = b.tag || b.ch.name; }
    duelLoop(a, b, ctl); duelLoop(b, a, ctl);
  }
  ctl.end = () => { ctl.stop = true; G.spectate = false; bus.emit('ambience', false); for (const [a, b] of pairs) { for (const n of [a, b]) { n.act = null; n.target = null; n.kv = null; n.hpv = null; n.tag = null; n.anim = 'walk'; n.frame = 0; } } };
  return ctl;
}

// ================== Bỏ qua 10 chương (không cần làm nhiệm vụ) ==================
// Nhảy thẳng tới đầu chương hiện tại + n. Các mốc của chương bị bỏ qua vẫn được ghi nhận:
// cờ hoàn thành chương, cảnh giới tối thiểu, nguyên điểm theo thông báo Hệ thống, kĩ năng chính đã học trong truyện.
export function chapterNow() {
  const st = G.state, names = LB_STEPS.map(f => f.name);
  if (!F().c16_go || st.lb == null) return null;
  for (let i = Math.min(st.lb, names.length - 1); i >= 0; i--) { const m = names[i].match(/^c(\d+)/); if (m) return +m[1]; }
  return 17;
}
// chương 1–16 (trước lần xuyên giới Càn Minh): bỏ qua bằng cách ghi nhận cờ nhiệm vụ của các chương đã qua
const qNum = q => { const m = String(q.chapter || '').match(/(\d+)/); return m ? +m[1] : null; };
export function earlyChapter() {
  const f = F(); if (f.c16_go) return null;
  for (const q of QUESTS) { const c = qNum(q); if (c == null || c > 16) continue; if (!q.steps.every(s => f[s.flag])) return c; }
  return 16;
}
const EARLY_GRANT = { 3: st => { st.worlds = Math.max(st.worlds || 0, 1); }, 5: st => { st.learned['td.nbc'] = true; if (st.skills['td.nbc'] == null) st.skills['td.nbc'] = 0; },
  8: st => { st.flags.back_hub = true; st.worlds = Math.max(st.worlds || 0, 1); }, 11: st => { st.learned['td.tqct'] = true; }, 16: st => { st.items = st.items || {}; st.items.tangkim = true; } };
function skipEarly(n) {
  const st = G.state, f = F(), cur = earlyChapter(); if (cur == null) return false;
  if (G.arena || G.pocket) { toast(G.pocket ? 'Rời bí cảnh trước đã.' : 'Rời đấu trường trước đã.', false); return false; }
  const target = cur + n, pts0 = st.points; G.skipChest = 1; G.freeRoam = null;
  for (const q of QUESTS) { const c = qNum(q); if (c == null || c >= target || c > 16) continue; for (const s2 of q.steps) if (s2.flag !== 'c16_go') f[s2.flag] = true; }
  for (let c = 1; c < Math.min(target, 17); c++) { if (EARLY_GRANT[c]) EARLY_GRANT[c](st); f['ch' + c + '_done'] = true; }
  st.points = Math.round((st.points + 4 * (Math.min(target, 17) - cur)) * 1000) / 1000;
  stopStory(); G.enemies = []; G.allies = []; G.eproj = []; G.bomb = null; G.duel = null;
  const p = G.player; if (p) { p.dead = false; p.deadT = 0; p.hidden = false; p.locked = false; p.hp = p.maxHp; if (p.applySoul) p.applySoul(false); }
  if (target > 16) {
    // xong chương 16: vào thẳng Càn Minh (chương 17) như khi bước qua cổng sơn môn
    flag('c16_go'); st.worlds = Math.max(st.worlds || 0, 2);
    st.cm = st.cm || { tq: 2, tqt: 0 }; st.titles = st.titles || {}; st.titles.quochon = st.titles.quochon || 'locked';
    st.lb = 0; delete f.lb_done; save(st);
    toast(`Đã bỏ qua tới chương 17. Nguyên điểm +${fmtPts(st.points - pts0)}.`, false); lbRun(); return true;
  }
  save(st);
  try { API.loadScene('matinh', 'tongchu'); } catch (e) {}
  if (G.refreshNpcs) G.refreshNpcs();
  toast(`Đã bỏ qua tới chương ${target}. Nguyên điểm +${fmtPts(st.points - pts0)}.`, false);
  resumeStory(); return true;
}
export function skipChapters(n = 10) {
  const st = G.state, names = LB_STEPS.map(f => f.name), cur = chapterNow();
  if (cur == null) return skipEarly(n);
  if (G.arena || G.pocket) { toast(G.pocket ? 'Rời bí cảnh trước đã.' : 'Rời đấu trường trước đã.', false); return false; }
  const chOf = i => { const m = (names[i] || '').match(/^c(\d+)/); return m ? +m[1] : null; };
  const target = cur + n; G.skipChest = 1; G.freeRoam = null;
  let idx = names.findIndex((nm, i) => i > st.lb && chOf(i) != null && chOf(i) >= target);
  if (idx < 0) idx = LB_STEPS.length;
  let realm = -1, pts0 = st.points;
  for (let i = st.lb; i < idx; i++) {
    const src = LB_STEPS[i].toString(), c = chOf(i);
    for (const m of src.matchAll(/lbFlag\('([^']+)'\)/g)) st.flags[m[1]] = true;
    for (const m of src.matchAll(/realmFloor\((\d+)/g)) realm = Math.max(realm, +m[1]);
    if (/_auto$/.test(names[i]) && c) { if (AUTO_REALM[c] != null) realm = Math.max(realm, AUTO_REALM[c]); for (const sc of autoScenes(c)) for (const l of sc.lines) if (l.type === 'system') autoPts(l); st.flags['ch' + c + '_done'] = true; }
    else if (c) st.points = Math.round((st.points + 4) * 1000) / 1000;   // chương dựng tay: bù nguyên điểm
  }
  const last = Math.min(target, 200);
  if (last > 29) { st.learned['td.hgkc'] = true; if (st.skills['td.hgkc'] == null) st.skills['td.hgkc'] = 0; realm = Math.max(realm, 0); }
  if (last > 37 && !st.learned['td.tmcl']) { st.learned['td.tmcl'] = true; st.skills['td.tmcl'] = 1; }
  // dừng mạch truyện đang chạy, dọn cảnh rồi chạy tiếp từ bước mới
  lbTok++; ui.dialog = null; cine.mode = null; cine.card = null; cine.fade = 0; cine.fadeTo = 0;
  st.lb = idx; st.lbIntro = null; delete st.flags.lb_done; G.skipTravel = idx;
  G.cutscene = false; G.enemies = []; G.allies = []; G.eproj = []; G.bomb = null; G.zones = null; G.train = null; G.duel = null; G.crowd = null; G.camFocus = null;
  const p = G.player; if (p) { p.dead = false; p.deadT = 0; p.hidden = false; p.hp = p.maxHp; }
  if (realm >= 0) realmFloor(realm, 'Bỏ qua chương');
  save(st);
  const to = chOf(idx);
  toast(to ? `Đã bỏ qua tới chương ${to}. Nguyên điểm +${fmtPts(st.points - pts0)}.` : 'Đã bỏ qua tới phần cuối hiện có.', false);
  lbRun();
  return true;
}

// ADMIN: bắt đầu ngay nhiệm vụ của một chương lớn (tiến tới thì cộng dồn cờ/thưởng như bỏ qua chương; lùi lại thì chạy lại từ bước đó)
export const BIG_CHAPTERS = [[1, 'Mở đầu · Ma Tình Tông'], [5, 'Ngọc điệp'], [8, 'Vây giết Phan Uy'], [11, 'Ma Tình Huyền Lệnh'], [15, 'Tỷ võ Vân Đài'], [17, 'Càn Minh đế quốc'], [25, 'Hoa Gian Kiếm Chỉ'], [33, 'Quần Hùng thế giới'],
  [41, 'Sòng bạc Kim Loan'], [56, 'Khúc Phong'], [60, 'Thông Linh thế giới'], [72, 'Về thế giới chính'], [88, 'Đại Thông'], [94, 'Chiến Thần thế giới'], [101, 'Bình cảnh Tiên Thiên'], [107, 'Bằng Thành'], [113, 'Lạc Dương · Quy Linh'], [128, 'Kỳ Dã'], [146, 'Bá Quyền thế giới']];
export function jumpChapter(c) {
  const st = G.state, names = LB_STEPS.map(f => f.name), chOf = i => { const m = (names[i] || '').match(/^c(\d+)/); return m ? +m[1] : null; };
  if (G.arena || G.pocket || G.pvp) { toast('Rời đấu trường / bí cảnh trước đã.', false); return false; }
  if (c <= 16) {
    const cur = earlyChapter();
    if (cur == null || c < cur) { toast(`Chương ${c} thuộc phần mở đầu: muốn chơi lại từ đó hãy chọn Chơi mới.`, false); return false; }
    if (c === cur) { toast(`Đang ở chương ${c}.`, false); return true; }
    return skipEarly(c - cur);
  }
  if (!F().c16_go) { const cur = earlyChapter() || 16; skipEarly(17 - cur); if (c === 17) return true; }
  const cur = chapterNow() ?? 17;
  if (c > cur) return skipChapters(c - cur);
  const i = names.findIndex((n, k) => chOf(k) != null && chOf(k) >= c); if (i < 0) return false;
  stopStory(); G.enemies = []; G.allies = []; G.eproj = []; G.skipChest = 1; G.skipTravel = i;
  globalThis.__lbJump(names[i]); toast(`Bắt đầu lại từ chương ${chOf(i)}.`, false); return true;
}
// dừng mạch truyện đang chạy (để quay về thế giới ban đầu); gọi resumeStory() để chạy tiếp
export function stopStory() {
  lbTok++; ui.dialog = null; cine.mode = null; cine.card = null; cine.fade = 0; cine.fadeTo = 0; cine.caption = null;
  G.cutscene = false; G.zones = null; G.train = null; G.duel = null; G.crowd = null; G.camFocus = null; G.noAttack = false;
  if (G.player) { G.player.hidden = false; G.player.locked = false; }
}
// gỡ lỗi / kiểm thử: nhảy thẳng tới một bước của mạch truyện theo tên hàm (vd. 'c60_thonglinh')
globalThis.__jumpChapter = c => jumpChapter(c);
globalThis.__bigChapters = () => BIG_CHAPTERS;
globalThis.__lbNames = () => LB_STEPS.map(f => f.name);   // kiểm thử: danh sách bước mạch truyện
globalThis.__lbJump = name => { const i = LB_STEPS.findIndex(f => f.name === name); if (i < 0) return false; const st = G.state; lbTok++; ui.dialog = null; cine.mode = null; cine.fade = 0; cine.fadeTo = 0; st.lb = i; st.flags.c16_go = true; G.cutscene = false; lbRun(); return i; };
