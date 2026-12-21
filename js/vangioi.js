// BÍ CẢNH VẠN GIỚI: 30 tầng, mỗi tầng 5 boss lớn lần lượt xuất hiện (boss sau ra khi boss trước gục, từ tầng 11 hai boss cùng lúc).
// Tầng 30: sau 5 boss là SIÊU BOSS · Vạn Giới Chi Chủ, mạnh gấp 5 lần boss độ khó 30 của Khiêu chiến Thiên Kiêu (máu ×5, sát thương ×5).
// Chạy như một "khoảng không riêng" dùng chung khung game.arena (cờ vg) nên mọi chỗ đã chặn khi ở đấu trường đều áp dụng.
import { W, H, assets, bus } from './core.js?v=879684';
import { ARENA, makeEquip, EQ_Q, eqName } from './data.js?v=879684';
import { Player } from './entities.js?v=879684';
import { Scene } from './world.js?v=879684';
import { addText, pfx, fx, clearLoops, setBaseWeather } from './combat.js?v=879684';
import { ui, button, toast, note, FONT } from './ui.js?v=879684';
import { save } from './quest.js?v=879684';
import { makeFoe, leaveArena, drawEqIcon } from './arena.js?v=879684';

const GOLD = '#d9b56a', INK = '#f3e9d2', DIM = '#b9ab8e';
export const VG_MAX = 30, VG_BOSSES = 5;
export const VG_REALMS = [
  { name: 'Thanh Mộc Giới', col: [120, 230, 140], weather: 'leaves' },
  { name: 'Xích Viêm Giới', col: [255, 120, 60], weather: 'embers' },
  { name: 'Huyền Băng Giới', col: [150, 210, 255], weather: 'snow' },
  { name: 'Lôi Đình Giới', col: [170, 140, 255], weather: 'storm' },
  { name: 'U Minh Giới', col: [190, 110, 255], weather: 'fog' },
  { name: 'Hỗn Độn Thiên Khuyết', col: [255, 225, 140], weather: 'sparkle' },
];
export const vgRealm = f => VG_REALMS[Math.min(5, Math.floor((f - 1) / 5))];
function text(ctx, s, x, y, sz = 16, col = INK, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 4; ctx.fillText(s, x, y, o.max); ctx.shadowBlur = 0; ctx.textAlign = 'left'; }
const vgState = st => (st.vg = st.vg || { best: 0, clears: 0 });
const rnd = a => a[Math.floor(Math.random() * a.length)];

// 5 boss của tầng: ngẫu nhiên trong danh sách Thiên Kiêu (không trùng), độ khó = số tầng
function pickBosses(f) { const pool = ARENA.map((a, i) => i); const out = []; for (let k = 0; k < VG_BOSSES && pool.length; k++) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]); return out; }

const KEEP = ['scene', 'player', 'npcs', 'enemies', 'allies', 'projectiles', 'eproj', 'chests', 'items', 'pzones', 'zones', 'camFocus', 'extras', 'crowd', 'spot', 'near', 'inPortal'];
export function startVG(game, floor) {
  const st = game.state, S = vgState(st); floor = Math.max(1, Math.min(VG_MAX, floor, S.best + 1));
  if (game.arena || game.pocket || game.cutscene || game.player.dead || game.mode !== 'play') return;
  const stash = {}; for (const k of KEEP) stash[k] = game[k];
  stash.flagBoss = st.flags.boss_started;
  ui.panel = null; clearLoops();
  const R = vgRealm(floor), sid = 'vg_' + (Math.min(5, Math.floor((floor - 1) / 5)) + 1);
  const sc = game.scene = new Scene(sid), def = sc.def, sp0 = def.spawn.start;
  const q = game.player = new Player(sp0[0], sp0[1], st); q.world = stash.player.world; q.soul = false; q.applySoul(false);
  q.atlas = stash.player.atlas; q.hp = q.maxHp; q.qi = q.maxQi; { const o = stash.player; if (o.hero) { q.hero = o.hero; q.heroId = o.heroId; q.fightAtlas = o.fightAtlas; q.atlas = o.atlas; } }
  Object.assign(game, { npcs: [], allies: [], projectiles: [], eproj: [], chests: [], items: [], pzones: [], zones: null, camFocus: null, extras: [], crowd: null, spot: null, near: null, inPortal: null, enemies: [] });
  setBaseWeather(R.weather, 0.45); sc.setZoom((def.zoom || 1) * (game.zoomMul || 1)); sc.snap(q);
  st.flags.boss_started = true;
  const list = pickBosses(floor);
  game.arena = { vg: true, floor, realm: R, list, next: 0, killed: 0, total: list.length + (floor === VG_MAX ? 1 : 0), t: 0, stash, phase: 'intro', pt: 2.6, name: `Bí cảnh Vạn Giới · tầng ${floor}`, e: null, lv: floor };
  bus.emit('music', 'boss'); bus.emit('sfx', 'soul');
}
function spawnBoss(game, super_) {
  const a = game.arena, sc = game.scene.def, P = game.player;
  const pts = [sc.spots.a, sc.spots.b, sc.spots.c, sc.spots.top].filter(Boolean), sp = rnd(pts.length ? pts : [[P.x + 300, P.y - 200]]);
  let e;
  if (super_) {
    const key = ARENA[Math.floor(Math.random() * ARENA.length)][0];
    e = makeFoe(game, key, VG_MAX, sp[0], sp[1]);
    // SIÊU BOSS: gấp 5 lần boss độ khó 30 của Thiên Kiêu
    e.maxHp = e.hp = Math.round(e.maxHp * 5); e.arK = (e.arK || 1) * 5; e.scale = (e.scale || 1) * 1.45; e.vgSuper = true;
    e.armor = Math.min(0.7, (e.armor || 0) + 0.05); e.auraBoost = 2;
    e.vgName = 'Vạn Giới Chi Chủ · ' + (e.d.name || key); e.d = { ...e.d, name: e.vgName };
    addText(e.x, e.y - 260, '【SIÊU BOSS · Vạn Giới Chi Chủ】', '#ff5a5a', 34); fx.shake = 22; pfx('g_rong', e.x, e.y - 40, { s: 1.8, world: true });
    toast('Siêu boss xuất hiện: mạnh gấp 5 lần boss tầng 30 Thiên Kiêu!', false);
  } else {
    const i = a.list[a.next++], [key, name] = ARENA[i];
    e = makeFoe(game, key, a.floor, sp[0], sp[1]); e.vgName = name;
    // boss ở đúng độ khó Thiên Kiêu bằng số tầng; boss thứ 5 của tầng là "thủ lĩnh" (máu ×1.5)
    e.maxHp = e.hp = Math.round(e.maxHp * (a.next === VG_BOSSES ? 1.5 : 1)); e.scale = (e.scale || 1) * (a.next === VG_BOSSES ? 1.2 : 1.08);
    addText(e.x, e.y - 220, `【${name}】`, '#ffd27a', 26); pfx('g_rong', e.x, e.y - 40, { s: 1.1, world: true });
  }
  e.group = 'arena'; e.st = 'chase'; game.enemies.push(e); a.e = e; bus.emit('sfx', 'soul');
}
export function updateVG(game, dt) {
  const a = game.arena; a.t += dt; if (game.mode === 'dead') game.mode = 'play';
  if (a.phase === 'intro') { a.pt -= dt; game.player.invuln = Math.max(game.player.invuln || 0, 0.1); if (a.pt <= 0) { a.phase = 'fight'; spawnBoss(game); if (a.floor > 10 && a.next < VG_BOSSES) spawnBoss(game); } return; }
  if (a.phase === 'intro2') { a.pt -= dt; if (a.pt <= 0) { a.phase = 'fight'; spawnBoss(game, true); } return; }
  if (a.phase !== 'fight') return;
  game.enemies = game.enemies.filter(e => e.group === 'arena');
  const live = game.enemies.filter(e => !e.dead && !e.yielded);
  for (const e of game.enemies) if ((e.dead || e.yielded) && !e._vgDone) { e._vgDone = true; a.killed++; }
  if (live.length) { a.e = live.find(e => e.vgSuper) || live[0]; }
  const want = a.floor > 10 ? 2 : 1;
  if (live.length < want && a.next < VG_BOSSES) spawnBoss(game);
  else if (!live.length && a.next >= VG_BOSSES) {
    if (a.floor === VG_MAX && !a.superDone) { a.superDone = true; a.phase = 'intro2'; a.pt = 2.4; }
    else finishVG(game, true);
  }
  if (game.player.dead || game.player.hp <= 0) { finishVG(game, false); const p = game.player; p.dead = false; p.deadT = 0; p.hp = Math.round(p.maxHp * 0.3); game.enemies = []; }
}
function finishVG(game, win) {
  const a = game.arena, st = game.state, S = vgState(st); if (a.phase === 'end') return;
  a.phase = 'end'; a.win = win; a.loot = [];
  if (win) {
    const first = a.floor > S.best; S.best = Math.max(S.best, a.floor); S.clears++; a.first = first;
    const rl = game.player.realmL ?? 0, f = a.floor;
    const rollQ = () => { const r = Math.random() * 100, b = f * 1.6; return r < 2 + b * 0.35 ? 4 : r < 8 + b * 0.8 ? 3 : r < 26 + b * 1.4 ? 2 : r < 60 + b ? 1 : 0; };
    const n = 1 + Math.floor(f / 10) + (first ? 1 : 0); for (let i = 0; i < n; i++) a.loot.push(makeEquip(st, f === VG_MAX ? 4 : rollQ(), null, Math.max(1, Math.min(12, rl + 1))));
    st.eq.stone += a.stone = Math.ceil(f * (first ? 2 : 1)); a.pts = Math.round((first ? 0.6 : 0.2) * f * 100) / 100; st.points = Math.round((st.points + a.pts) * 1000) / 1000;
    note(`Vượt Bí cảnh Vạn Giới tầng ${f}${f === VG_MAX ? ' · hạ Vạn Giới Chi Chủ!' : ''}`, [255, 210, 120]); bus.emit('sfx', 'upgrade');
  } else bus.emit('sfx', 'hurt');
  save(st);
}
export function drawVGHud(ctx, game) {
  const a = game.arena; const R = a.realm;
  if (a.phase === 'intro' || a.phase === 'intro2') {
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, H / 2 - 80, W, 160);
    if (a.phase === 'intro2') { text(ctx, 'Siêu boss đang giáng lâm…', W / 2, H / 2, 40, '#ff6a6a', { align: 'center', bold: true }); }
    else { text(ctx, `Bí cảnh Vạn Giới · tầng ${a.floor}`, W / 2, H / 2 - 10, 40, `rgb(${R.col.join(',')})`, { align: 'center', bold: true });
      text(ctx, `${R.name} · ${VG_BOSSES} boss lớn${a.floor === VG_MAX ? ' + SIÊU BOSS' : ''}${a.floor > 10 ? ' · hai boss cùng lúc' : ''}`, W / 2, H / 2 + 30, 20, INK, { align: 'center' }); }
  }
  if (a.phase !== 'end') { text(ctx, `Vạn Giới tầng ${a.floor} · ${R.name} · boss ${Math.min(a.killed, a.total)}/${a.total} · ${Math.floor(a.t / 60)}:${String(Math.floor(a.t % 60)).padStart(2, '0')}`, W / 2, H - 18, 14, GOLD, { align: 'center', bold: true });
    button(ctx, 'Rời bí cảnh', W - 130, H - 46, 116, 30, () => { if (a.phase !== 'end') finishVG(game, false); }, { size: 12 }); return; }
  ctx.fillStyle = 'rgba(8,5,6,0.72)'; ctx.fillRect(0, 0, W, H);
  const im = assets.img.ui_panel2 || assets.img.ui_b_0, x = W / 2 - 400, y = 130, w = 800, h = 450; if (im) ctx.drawImage(im, x, y, w, h);
  text(ctx, 'Bí cảnh Vạn Giới', W / 2, y + 36, 18, '#5a2a12', { align: 'center', bold: true });
  text(ctx, a.win ? (a.floor === VG_MAX ? 'Đã hạ Vạn Giới Chi Chủ!' : `Vượt tầng ${a.floor}`) : `Thất bại ở tầng ${a.floor}`, W / 2, y + 120, 30, a.win ? '#ffd27a' : '#ff9a8a', { align: 'center', bold: true });
  text(ctx, `${R.name} · hạ ${a.killed}/${a.total} boss · ${Math.round(a.t)} giây`, W / 2, y + 150, 15, INK, { align: 'center' });
  let yy = y + 186;
  if (a.win) { if (a.first) { text(ctx, 'Lần đầu vượt tầng này: thưởng thêm', W / 2, yy, 13, '#9fe6ff', { align: 'center' }); yy += 22; }
    for (const it of a.loot.slice(0, 4)) { const Q = EQ_Q[it.q]; drawEqIcon(ctx, it, W / 2 - 200, yy - 22, 34); text(ctx, `${eqName(it)} · cấp ${it.t} · ${Q.name} phẩm`, W / 2 - 156, yy + 2, 15, it.q ? Q.col : INK, { bold: true }); yy += 38; }
    text(ctx, `Đá cường hóa +${a.stone} · Nguyên điểm +${a.pts}`, W / 2, yy + 6, 14, INK, { align: 'center' });
  } else text(ctx, 'Không mất gì. Cường hóa trang bị, lĩnh ngộ chiêu mới rồi quay lại.', W / 2, yy, 14, INK, { align: 'center' });
  button(ctx, 'Rời bí cảnh', W / 2 - 210, y + h - 86, 200, 42, () => leaveArena(game), { primary: true, size: 16 });
  const nf = a.win ? Math.min(VG_MAX, a.floor + 1) : a.floor;
  button(ctx, a.win && a.floor < VG_MAX ? `Lên tầng ${nf}` : 'Đánh lại', W / 2 + 10, y + h - 86, 200, 42, () => { leaveArena(game); startVG(game, nf); }, { size: 16 });
}
// bảng chọn tầng (nút trong tab Thiên Kiêu)
export function drawVGPanel(ctx, game, x0, y0) {
  const st = game.state, S = vgState(st), sel = ui.vgSel = Math.max(1, Math.min(VG_MAX, ui.vgSel || Math.min(VG_MAX, S.best + 1)));
  text(ctx, 'Vạn Giới', x0, y0 + 14, 22, INK, { bold: true });
  text(ctx, `Mỗi tầng 5 boss lớn (từ tầng 11 ra 2 boss cùng lúc). Tầng 30: Siêu boss mạnh gấp 5 lần boss độ khó 30 Thiên Kiêu. Đã vượt: tầng ${S.best}.`, x0, y0 + 38, 12, DIM, { max: 860 });
  for (let f = 1; f <= VG_MAX; f++) {
    const c = (f - 1) % 10, r = Math.floor((f - 1) / 10), bx = x0 + c * 86, by = y0 + 52 + r * 62, R = vgRealm(f), done = f <= S.best, open = f <= S.best + 1, on = f === sel;
    ctx.fillStyle = on ? 'rgba(150,50,60,0.7)' : open ? 'rgba(30,24,18,0.7)' : 'rgba(18,14,12,0.6)'; ctx.beginPath(); ctx.roundRect(bx, by, 80, 56, 8); ctx.fill();
    ctx.strokeStyle = on ? GOLD : `rgba(${R.col.join(',')},${open ? 0.7 : 0.25})`; ctx.lineWidth = on ? 2 : 1.2; ctx.stroke();
    text(ctx, (f === VG_MAX ? '☠ ' : '') + 'Tầng ' + f, bx + 40, by + 24, 14, open ? INK : DIM, { align: 'center', bold: true });
    text(ctx, done ? '✓ đã vượt' : open ? 'mở' : 'khóa', bx + 40, by + 44, 11, done ? GOLD : open ? '#9fe6ff' : DIM, { align: 'center' });
    ui.buttons.push({ x: bx, y: by, w: 80, h: 56, onClick: () => { if (open) ui.vgSel = f; else toast('Vượt tầng trước để mở.', false); } });
  }
  const R = vgRealm(sel), ry = y0 + 252;
  ctx.fillStyle = 'rgba(30,24,18,0.75)'; ctx.beginPath(); ctx.roundRect(x0, ry, 860, 110, 10); ctx.fill(); ctx.strokeStyle = `rgba(${R.col.join(',')},0.7)`; ctx.stroke();
  text(ctx, `Tầng ${sel} · ${R.name}`, x0 + 14, ry + 28, 20, `rgb(${R.col.join(',')})`, { bold: true });
  text(ctx, `5 boss Thiên Kiêu ngẫu nhiên ở độ khó ${sel}${sel > 10 ? ' · hai boss cùng lúc' : ''} · boss thứ 5 là thủ lĩnh (máu ×1.5)${sel === VG_MAX ? ' · cuối cùng: SIÊU BOSS Vạn Giới Chi Chủ (máu ×5, sát thương ×5 so với boss độ khó 30)' : ''}`, x0 + 14, ry + 52, 12, INK, { max: 830 });
  text(ctx, 'Thưởng: trang bị (tầng càng cao phẩm càng tốt), đá cường hóa, nguyên điểm · lần đầu vượt được thưởng gấp đôi.', x0 + 14, ry + 72, 12, '#9fe6ff', { max: 830 });
  const can = !game.cutscene && !ui.dialog && !game.duel && !game.arena && !game.pocket && game.mode === 'play' && !game.player.dead && !game.player.locked && !game.enemies.some(e => !e.dead && !e.yielded && e.group !== 'rock');
  button(ctx, can ? `Vào tầng ${sel}` : 'Đang giao chiến', x0 + 660, ry + 62, 186, 38, () => { if (can) startVG(game, sel); else toast('Đang có kẻ địch quanh đây, chưa thể vào bí cảnh.', false); }, { primary: can, size: 16 });
}
