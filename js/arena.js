// Đấu trường Thiên Kiêu: khiêu chiến lại các boss và cao thủ đã gặp, độ khó 1–10, thắng nhận trang bị.
import { W, H, assets, bus } from './core.js?v=726653';
import { ENEMIES, ARENA, AR_LV, arLv, AR_MAX, CHARACTERS, makeEquip, eqName, EQ_Q, realmName, AURA_CLS, EX_BY, REALM_RULE } from './data.js?v=726653';
import { Enemy, Player, HELL_SKILLS, atlases, bossEvolve, BOSS_HP } from './entities.js?v=726653';
import { Scene } from './world.js?v=726653';
import { DIFF, DIFF_K, addText, pfx, fx, clearLoops, setBaseWeather } from './combat.js?v=726653';
import { ui, button, toast, note, FONT } from './ui.js?v=726653';
import { save } from './quest.js?v=726653';
import { updateCD, drawCDHud } from './chedo.js?v=726653';
import { updateVG, drawVGHud } from './vangioi.js?v=726653';

const GOLD = '#d9b56a', INK = '#f3e9d2', DIM = '#b9ab8e';
const LV_NAME = ['Sơ Nhập', 'Luyện Thủ', 'Tiểu Thành', 'Tinh Anh', 'Đại Thành', 'Tông Sư', 'Thiên Kiêu', 'Tuyệt Thế', 'Vô Song', 'Thiên Đạo'];
const LV_HI = ['Nghịch Thiên', 'Phá Hư', 'Hỗn Độn', 'Thần Ma', 'Vô Thượng'];
export const arenaLvName = lv => lv <= 10 ? LV_NAME[lv - 1] : LV_HI[Math.min(4, Math.floor((lv - 11) / 4))] + ' ' + (((lv - 11) % 4) + 1);
export const AR_REWARD_MAX = 9;   // từ độ khó 10 trở đi: không có thưởng
function text(ctx, s, x, y, sz = 16, col = INK, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; if (o.shadow !== false) { ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 4; } ctx.fillText(s, x, y, o.max); ctx.shadowBlur = 0; ctx.textAlign = 'left'; }

// atlas có dáng đi (walk) để vẽ hình mô tả: model chiến đấu (cb_*) chỉ có đòn đánh, không vẽ được
export function walkAtlas(c) { if (!c) return null; for (const k of [c.atlas, c.combatAtlas, c.lateAtlas, c.fb]) { const A = k && atlases[k]; if (A && A.m && A.m.anims && A.m.anims.walk) return A; } return null; }
export function skillNames(d) { const out = []; for (const k of [...(d.skills || []), ...(d.phases || []).flatMap(ph => ph.skills || [])]) if (k.name && !out.includes(k.name)) out.push(k.name); return out; }
function arState(st) { return st.arena = st.arena || { best: {}, wins: 0, pick: 0, lv: 1 }; }
// tạo đối thủ: máu/sát thương theo độ khó đấu trường, bỏ hệ số độ khó chung để mỗi cấp luôn như nhau
// kho chiêu chung: chiêu của mọi boss (đánh lan, sóng khí, lướt, vòng nổ…), bỏ tuyệt kĩ (ult) vì là chiêu độc quyền
let POOL = null;
function skillPool() {
  if (POOL) return POOL; const seen = new Set(); POOL = [];
  for (const d of Object.values(ENEMIES)) if (d.boss) for (const k of d.skills || []) {
    if (!['wave', 'multi', 'nova', 'aoe', 'blink', 'dash'].includes(k.type) || k.excl || !k.name || seen.has(k.name) || (k.id && /^(h_|b_)/.test(k.id))) continue;
    seen.add(k.name); POOL.push(k);
  }
  return POOL;
}
// KIỂU CHỈ SỐ ĐẤU TRƯỜNG: mỗi đối thủ một lối đánh rõ rệt (máu / công / thủ / tốc / chiêu thức)
// hp: hệ số máu · atk: hệ số sát thương · def: giảm sát thương nhận · spd: tốc chạy · cd: hồi chiêu · skK: sát thương chiêu · dodge/guard: né/đỡ thêm
export const AR_ARCH = {
  hp: { id: 'hp', name: 'Thể trâu', hp: 1.9, atk: 0.75, def: 0.08, spd: 0.9, cd: 1.1, skK: 0.9, dodge: -0.08, guard: 0.05, desc: 'Máu rất dày, đánh chậm và nhẹ hơn' },
  atk: { id: 'atk', name: 'Cuồng công', hp: 0.7, atk: 1.65, def: 0, spd: 1.05, cd: 0.85, skK: 1.2, dodge: 0, guard: -0.05, desc: 'Máu mỏng nhưng mỗi đòn rất đau' },
  def: { id: 'def', name: 'Thiết thủ', hp: 1.15, atk: 0.85, def: 0.42, spd: 0.9, cd: 1.05, skK: 0.9, dodge: -0.05, guard: 0.15, desc: 'Giảm mạnh sát thương nhận, hay đỡ đòn' },
  bal: { id: 'bal', name: 'Toàn năng', hp: 1.2, atk: 1.15, def: 0.15, spd: 1, cd: 1, skK: 1, dodge: 0, guard: 0, desc: 'Không có điểm yếu rõ ràng' },
  spd: { id: 'spd', name: 'Tốc chiến', hp: 0.85, atk: 1.2, def: 0.05, spd: 1.35, cd: 0.7, skK: 1, dodge: 0.12, guard: -0.05, desc: 'Lướt rất nhanh, né nhiều, ra chiêu dồn dập' },
  phap: { id: 'phap', name: 'Pháp tu', hp: 0.9, atk: 0.85, def: 0.12, spd: 0.95, cd: 0.7, skK: 1.55, dodge: 0.03, guard: 0, desc: 'Cận chiến yếu, chiêu thức cực mạnh và dày' },
};
const AR_ARCH_OF = { thophi_dau: 'hp', ar_suyennhi: 'spd', ar_phanuy: 'atk', lvd_boss: 'def', ar_longtieuthien: 'phap', ungtuan_b: 'bal', ar_tantamtu: 'phap', laodai_odt_b: 'hp',
  quy_tuong: 'hp', milanh_b: 'spd', mm_thienngu: 'atk', mm_banggia: 'def', vuonghungthien_b: 'atk', lamphong_b: 'phap', mm_ungvo: 'def', mm_chanchan: 'spd', ar_nguhuyenco: 'phap',
  ar_vinhudao: 'def', covandao_b: 'phap', hitammuoi_b: 'spd', klos_b: 'atk', cathoaingoc_b: 'spd', ar_diepcothon: 'def', ar_olinhtien: 'phap', ar_hoangdinhtien: 'hp',
  ar_diemmilinh: 'atk', tranhoang_b: 'atk', lieuthanhmi_b: 'phap', truongchichinh_b: 'def', ar_hoalienco: 'phap', ar_danghongtran: 'bal', ar_duchongnhan: 'bal' };
export function arArch(key, d) {
  const id = AR_ARCH_OF[key] || (d && d.arch);
  if (id && AR_ARCH[id]) return AR_ARCH[id];
  let h = 0; for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0; return Object.values(AR_ARCH)[h % 6];
}
// cảnh giới tính máu/sát thương: cấp 1–9 theo cảnh giới gốc của đối thủ; từ cấp 10 nâng lên ngang cảnh giới Tạ Diệm
function arRealm(d, lv, pL) { const r = d.realm == null ? pL : Math.min(d.realm, pL + 2); return lv >= 10 ? Math.max(r, pL) : r; }
export function arEstHp(game, key, lv) {
  const d = ENEMIES[key], pL = Math.max(0, game.player.realmL ?? 0), hpL = Math.min(arRealm(d, lv, pL), pL);
  return Math.round(BOSS_HP.base * REALM_RULE.ehp ** Math.max(0, hpL) * BOSS_HP.sup * arArch(key, d).hp * arLv(lv).hp);
}
export function makeFoe(game, key, lv, x, y) {
  globalThis.__tldPL = game.player.realmL;
  const e = new Enemy(key, x, y, 'arena'), L = lv - 1;
  const P = arLv(lv);
  // máu/sát thương dựng lại từ đầu theo kiểu chỉ số đấu trường (bỏ kiểu chỉ số và hệ số độ khó chung)
  const B = arArch(key, e.d), A0 = e.arch || { hp: 1, atk: 1 }, pL = Math.max(0, game.player.realmL ?? 0);
  e.maxHp = e.hp = arEstHp(game, key, lv);
  e.realmL = arRealm(e.d, lv, pL);
  e.arK = P.dmg / DIFF_K.dmg[DIFF.i] * B.atk / A0.atk;
  e.armor = Math.min(0.6, B.def + 0.004 * L); e.speedK = B.spd; e.arch = B; e.arArch = B;
  e.skills = e.skills.filter(k => !(k.id && k.id.startsWith('h_'))).map(k => ({ ...k, cd: k.cd * P.cd * B.cd / DIFF_K.cd[DIFF.i], dmg: k.dmg != null ? Math.round(k.dmg * B.skK) : k.dmg }));
  e.skills.push(...HELL_SKILLS.slice(0, P.hell).map(k => ({ ...k, cd: k.cd * P.cd })));
  // né/đỡ tăng theo cấp nhưng có trần: cấp cao vẫn đánh trúng được (trước đây cấp 30 né 50% + đỡ 45% gần như không trúng)
  e.ai.dodge = Math.max(0.02, Math.min(0.42, e.ai.dodge + 0.01 * L + B.dodge)); e.ai.guard = Math.max(0, Math.min(0.4, (e.ai.guard || 0) + 0.008 * L + B.guard)); e.ai.combo = (e.ai.combo || 2) + Math.floor(L / 6);
  e.shield = 0; e.arLv = lv;
  // các hình thái: mỗi model chiến đấu có sẵn của nhân vật là một hình thái; chỉ một model thì không đổi hình thái
  { const ch = CHARACTERS[e.d.char] || {}, base = e.d.char, seen = new Set(); let forms = [];
    if (ch.forms) forms = ch.forms.filter(k => atlases[k]);   // hình thái chỉ định sẵn (theo thứ tự người dùng gửi)
    else for (const k of [ch.combatAtlas, ch.atlas, ch.lateAtlas, base, base + '2', base + '_cb', 'm_' + base, (ch.atlas || '').replace(/^m_/, '')]) {
      const A = k && atlases[k]; if (!A || !A.m.anims.walk || seen.has(A.img)) continue; seen.add(A.img); forms.push(k); if (forms.length >= 3) break; }
    e.forms = forms.length >= 2 ? forms : null; e.formI = 0; e.formAura = ch.formAura || null;
    if (e.forms) { e.atlas = atlases[e.forms[0]]; e.ch = { ...e.ch, atlas: e.forms[0], combatAtlas: null, lateAtlas: null }; } }
  // học lại chiêu của các boss khác (trừ tuyệt kĩ độc quyền): cấp càng cao càng nhiều chiêu
  { const own = new Set(e.skills.map(k => k.name)), pool = skillPool().filter(k => !own.has(k.name)), n = P.extra || 0, k0 = e.d.dmg / 22;
    for (let i = 0; i < n && pool.length; i++) { const k = pool.splice(Math.floor(Math.random() * pool.length), 1)[0]; e.skills.push({ ...k, dmg: Math.round((k.dmg || 14) * k0 * 0.85), cd: (k.cd || 8) * 1.25 * P.cd, borrowed: true }); } }
  return e;
}
// vào đấu trường như một "khoảng không riêng": cất nguyên trạng cảnh hiện tại (cả mạch truyện đang chờ), về là trả lại y nguyên
const KEEP = ['scene', 'player', 'npcs', 'enemies', 'allies', 'projectiles', 'eproj', 'chests', 'items', 'pzones', 'zones', 'camFocus', 'extras', 'crowd', 'spot', 'near', 'inPortal'];
export function startArena(game, i, lv) {
  const st = game.state, [key, name] = ARENA[i];
  if (game.arena || game.pocket || game.cutscene || game.player.dead || game.mode !== 'play') return;
  const stash = {}; for (const k of KEEP) stash[k] = game[k];
  stash.flagBoss = st.flags.boss_started;
  ui.panel = null;
  clearLoops();
  const sc = game.scene = new Scene('dau_truong'), def = sc.def, sp0 = def.spawn.start;
  const q = game.player = new Player(sp0[0], sp0[1], st); q.world = stash.player.world; q.soul = false; q.applySoul(false);
  q.atlas = stash.player.atlas; q.hp = q.maxHp; q.qi = q.maxQi; { const o = stash.player; if (o.hero) { q.hero = o.hero; q.heroId = o.heroId; q.fightAtlas = o.fightAtlas; q.atlas = o.atlas; } }   // nhân vật đang điều khiển giữ bộ chiêu riêng
  Object.assign(game, { npcs: [], allies: [], projectiles: [], eproj: [], chests: [], items: [], pzones: [], zones: null, camFocus: null, extras: [], crowd: null, spot: null, near: null, inPortal: null });
  setBaseWeather(def.weather, def.weatherK || 0.5);
  sc.setZoom((def.zoom || 1) * (game.zoomMul || 1)); sc.snap(q);
  const sp = def.spots.foe, e = makeFoe(game, key, lv, sp[0], sp[1]);
  game.enemies = [e];
  st.flags.boss_started = true;
  game.arena = { i, lv, key, name, e, t: 0, stash, phase: 'intro', pt: 2.2 };
  bus.emit('music', 'boss'); bus.emit('sfx', 'soul');
  pfx('g_rong', sp[0], sp[1] - 40, { s: 1, world: true });
}
function finish(game, win) { if (win) bus.emit('arena_win', game.arena && game.arena.name);
  const a = game.arena, st = game.state, s = arState(st); if (a.phase === 'end') return;
  a.phase = 'end'; a.win = win; a.loot = [];
  if (win) {
    const first = (s.best[a.key] || 0) < a.lv; s.best[a.key] = Math.max(s.best[a.key] || 0, a.lv); s.wins++;
    a.nore = a.lv > AR_REWARD_MAX;
    if (!a.nore) {
      // thưởng ngẫu nhiên: ô, phẩm, cấp đều ngẫu nhiên; độ khó cao thì dễ ra phẩm tốt hơn
      const rl = game.player.realmL ?? 0, rollQ = () => { const r = Math.random() * 100, b = a.lv * 2.2; return r < 1 + b * 0.25 ? 4 : r < 6 + b * 0.7 ? 3 : r < 22 + b * 1.4 ? 2 : r < 55 + b ? 1 : 0; }, rollT = () => Math.max(1, Math.min(12, rl + 1 + Math.floor(Math.random() * 3) - 1));
      a.loot.push(makeEquip(st, rollQ(), null, rollT()));
      if (Math.random() < 0.15 + 0.05 * a.lv) a.loot.push(makeEquip(st, rollQ(), null, rollT()));
      st.eq.stone += a.stone = Math.ceil(a.lv * (first ? 1.5 : 0.8));
      a.pts = Math.round((first ? 0.5 : 0.15) * a.lv * 100) / 100; st.points = Math.round((st.points + a.pts) * 1000) / 1000;
      { st.dao = st.dao || { lv: {}, res: {}, keys: [null, null] }; const ids = ['co', 'hon', 'thu', 'thi', 'tran', 'dan', 'phu', 'kiem', 'huyet', 'co_van'], open = ids.filter(k => st.dao.lv && st.dao.lv[k]), pool = open.length ? open : ids; a.daoRes = 2 + Math.ceil(a.lv / 2); for (let i = 0; i < a.daoRes; i++) { const k = pool[Math.floor(Math.random() * pool.length)]; st.dao.res[k] = (st.dao.res[k] || 0) + 1; } }
    }
    a.first = first; bus.emit('sfx', 'upgrade');
  } else bus.emit('sfx', 'hurt');
  save(st);
}
export function leaveArena(game) {
  const a = game.arena; if (!a) return;
  game.arena = null; game.mode = 'play';
  clearLoops();
  for (const k of KEEP) game[k] = a.stash[k];
  game.state.flags.boss_started = a.stash.flagBoss;
  const def = game.scene.def;
  for (const [x, y, s] of def.fires || []) pfx('campfire', x, y, { loop: true, s: s || 1.4 });
  setBaseWeather(def.weather, def.weatherK || 0.7);
  game.scene.setZoom((def.zoom || 1) * (game.zoomMul || 1)); game.scene.snap(game.player);
  bus.emit('music', game.scene.id);
}
export function updateArena(game, dt) {
  const a = game.arena; if (!a) return; if (a.vg) return updateVG(game, dt); if (a.cd) return updateCD(game, dt);
  a.t += dt;
  if (game.mode === 'dead') game.mode = 'play';
  if (a.phase === 'intro') { a.pt -= dt; game.player.invuln = Math.max(game.player.invuln || 0, 0.1); if (a.pt <= 0) { a.phase = 'fight'; a.e.st = 'chase'; } }
  // trong đấu trường chỉ có đối thủ: dọn mọi kẻ địch lạc vào (do mạch truyện chạy nền sinh ra)
  if (game.enemies.length > 1 || (game.enemies[0] && game.enemies[0] !== a.e)) game.enemies = game.enemies.filter(e => e === a.e || e.group === 'arena');
  if (a.phase === 'fight' && a.e.forms && !a.e.dead) {
    const e = a.e, n = e.forms.length, want = Math.min(n - 1, Math.floor((1 - e.hp / e.maxHp) * n));
    if (want > e.formI) {
      e.formI = want; const k = e.forms[want];
      e.atlas = atlases[k]; e.ch = { ...e.ch, atlas: k, combatAtlas: null, lateAtlas: null, tint: null }; e.tint = null;
      const fa = e.formAura && e.formAura[want]; if (fa) { e.auraCol = fa.col; e.d = { ...e.d, auraKind: fa.kind }; e.auraBoost = fa.a || 1; }
      e.arK = (e.arK || 1) * 1.15; e.invuln = 1.2; e.st = 'recover'; e.t = 1; e.stagger = 0;
      const nm = ['', 'Hình thái thứ hai', 'Hình thái thứ ba', 'Hình thái thứ tư'][want];
      addText(e.x, e.y - 190, `【${nm}】`, '#ffd27a', 28); fx.shake = 14; bus.emit('sfx', 'soul');
      pfx('g_rong', e.x, e.y - 40, { s: 1.2, world: true });
      toast(`${a.name} · ${nm}: sát thương tăng`, false);
      bossEvolve(e, want, game);
    }
  }
  if (a.phase === 'fight') {
    if (a.e.dead || a.e.yielded) finish(game, true);
    else if (game.player.dead || game.player.hp <= 0) { finish(game, false); const p = game.player; p.dead = false; p.deadT = 0; p.hp = Math.round(p.maxHp * 0.3); game.enemies = []; }
  }
}
// thanh trên cùng trong trận và bảng kết quả
export function drawArenaHud(ctx, game) {
  const a = game.arena; if (!a) return; if (a.vg) return drawVGHud(ctx, game); if (a.cd) return drawCDHud(ctx, game);
  if (a.phase === 'intro') {
    const k = Math.min(1, (2.2 - a.pt) / 0.4);
    ctx.fillStyle = `rgba(0,0,0,${0.45 * k})`; ctx.fillRect(0, H / 2 - 80, W, 160);
    text(ctx, `Khiêu chiến · ${a.name}`, W / 2, H / 2 - 10, 40, '#ffd27a', { align: 'center', bold: true });
    text(ctx, `Độ khó ${a.lv} · ${arenaLvName(a.lv)}`, W / 2, H / 2 + 34, 22, INK, { align: 'center' });
    if (a.e.arArch) text(ctx, `${a.e.arArch.name}: ${a.e.arArch.desc} · ${a.e.maxHp.toLocaleString('vi-VN')} máu`, W / 2, H / 2 + 62, 15, '#ffd27a', { align: 'center' });
  }
  if (a.phase !== 'end') { text(ctx, `Đấu trường Thiên Kiêu · ${Math.floor(a.t / 60)}:${String(Math.floor(a.t % 60)).padStart(2, '0')}`, W / 2, H - 18, 14, DIM, { align: 'center' }); return; }
  ctx.fillStyle = 'rgba(8,5,6,0.7)'; ctx.fillRect(0, 0, W, H);
  const im = assets.img.ui_panel2 || assets.img.ui_b_0, x = W / 2 - 400, y = 130, w = 800, h = 450;
  if (im) ctx.drawImage(im, x, y, w, h);
  text(ctx, 'Thiên Kiêu', W / 2, y + 36, 18, '#5a2a12', { align: 'center', bold: true, shadow: false });
  text(ctx, a.win ? 'Khiêu chiến thành công' : 'Khiêu chiến thất bại', W / 2, y + 120, 30, a.win ? '#ffd27a' : '#ff9a8a', { align: 'center', bold: true });
  text(ctx, `${a.name} · độ khó ${a.lv} (${arenaLvName(a.lv)}) · ${Math.round(a.t)} giây`, W / 2, y + 150, 15, INK, { align: 'center' });
  let yy = y + 186;
  if (a.win) {
    if (a.first) { text(ctx, 'Lần đầu vượt cấp này: thưởng thêm', W / 2, yy, 13, '#9fe6ff', { align: 'center' }); yy += 22; }
    if (a.nore) { text(ctx, `Độ khó ${a.lv}: thử thách thuần túy, không có phần thưởng.`, W / 2, yy + 10, 15, '#ffd27a', { align: 'center' }); yy += 30; }
    for (const it of a.loot) { const Q = EQ_Q[it.q]; drawEqIcon(ctx, it, W / 2 - 200, yy - 22, 38); text(ctx, `${eqName(it)} · cấp ${it.t} · ${Q.name} phẩm`, W / 2 - 152, yy + 3, 17, it.q ? Q.col : INK, { bold: true }); yy += 44; }
    if (!a.nore) text(ctx, `Đá cường hóa +${a.stone} · Linh tài tu luyện +${a.daoRes || 0} · Nguyên điểm +${a.pts}`, W / 2, yy + 6, 14, INK, { align: 'center' });
  } else text(ctx, 'Tạ Diệm không mất gì. Thử độ khó thấp hơn, hoặc cường hóa trang bị rồi quay lại.', W / 2, yy, 14, INK, { align: 'center' });
  button(ctx, 'Rời đấu trường', W / 2 - 210, y + h - 86, 200, 42, () => leaveArena(game), { primary: true, size: 16 });
  button(ctx, a.win && a.lv < AR_MAX ? `Thử độ khó ${a.lv + 1}` : 'Đánh lại', W / 2 + 10, y + h - 86, 200, 42, () => { const i = a.i, lv = a.win ? Math.min(AR_MAX, a.lv + 1) : a.lv; leaveArena(game); startArena(game, i, lv); }, { size: 16 });
}
export function drawEqIcon(ctx, it, x, y, s) {
  const Q = EQ_Q[it.q], t = it.t || 1, nt = assets.img.eqt_icons, im = assets.img.eq_icons;
  const row = { vukhi: 0, ao: 1, dai: 2, giay: 3, boi: 4, nhan: 5 }[it.slot];
  ctx.fillStyle = 'rgba(20,14,10,0.85)'; ctx.beginPath(); ctx.roundRect(x, y, s, s, 6); ctx.fill();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x + s / 2, y + s / 2, 2, x + s / 2, y + s / 2, s * 0.62); g.addColorStop(0, `rgba(${Q.rgb.join(',')},${0.25 + 0.08 * it.q})`); g.addColorStop(1, `rgba(${Q.rgb.join(',')},0)`);
  ctx.fillStyle = g; ctx.fillRect(x, y, s, s); ctx.restore();
  const xi = it.ex && EX_BY[it.ex], xs = xi && assets.img.ex_icons;
  const vt = !xs && it.v && assets.img.eqv_icons;
  if (xs) ctx.drawImage(xs, (xi.icon % 8) * 128, Math.floor(xi.icon / 8) * 128, 128, 128, x + 2, y + 2, s - 4, s - 4); else
  if (vt) ctx.drawImage(vt, (t - 1) * 128, row * 128, 128, 128, x + 2, y + 2, s - 4, s - 4);
  else if (nt) ctx.drawImage(nt, (t - 1) * 128, row * 128, 128, 128, x + 2, y + 2, s - 4, s - 4);
  else if (im) { const key = { vukhi: 'vk', ao: 'ao', dai: 'dai', giay: 'giay', boi: 'boi', nhan: 'nhan' }[it.slot] + Math.min(5, 1 + Math.floor((t - 1) / 2.4)); const idx = EQ_IDX[key] ?? 0; ctx.drawImage(im, (idx % 8) * 128, Math.floor(idx / 8) * 128, 128, 128, x, y, s, s); }
  ctx.strokeStyle = Q.col; ctx.lineWidth = it.q >= 3 ? 3 : 2; ctx.beginPath(); ctx.roundRect(x + 1, y + 1, s - 2, s - 2, 6); ctx.stroke();
  if (it.q === 4) { const k = 0.5 + 0.5 * Math.sin(performance.now() / 300 + x); ctx.strokeStyle = `rgba(255,240,180,${0.5 * k})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(x - 2, y - 2, s + 4, s + 4, 8); ctx.stroke(); }
  if (s >= 34) text(ctx, String(t), x + 4, y + Math.max(11, s * 0.24), Math.max(10, s * 0.2), '#ffe9b0', { bold: true });
  if (it.lv) text(ctx, '+' + it.lv, x + s - 3, y + s - 4, Math.max(10, s * 0.24), '#fff', { align: 'right', bold: true });
  // Truyền Thừa: viền cam lấp lánh + sao; Phái Ấn: chấm màu lưu phái
  if (it.leg) { const k = 0.5 + 0.5 * Math.sin(performance.now() / 200 + y); ctx.strokeStyle = `rgba(255,150,40,${0.6 + 0.4 * k})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(x - 1, y - 1, s + 2, s + 2, 7); ctx.stroke(); if (s >= 30) text(ctx, '★', x + s - 4, y + s * 0.5, Math.max(11, s * 0.26), '#ffb347', { align: 'right', bold: true }); }
  if (it.mark && s >= 30) { const c = AURA_CLS.find(a => a.id === it.mark); if (c) { ctx.fillStyle = `rgb(${c.col.join(',')})`; ctx.strokeStyle = '#1a0e08'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x + 7, y + s - 8, Math.max(3.5, s * 0.07), 0, 7); ctx.fill(); ctx.stroke(); } }
  if (it.lock) text(ctx, '🔒', x + s - 2, y + Math.max(11, s * 0.24), Math.max(9, s * 0.2), '#fff', { align: 'right' });
}
const EQ_IDX = { vk1: 0, vk2: 1, vk3: 2, vk4: 3, vk5: 4, ao1: 5, ao2: 6, ao3: 7, ao4: 8, ao5: 9, dai1: 10, dai2: 11, dai3: 12, dai4: 13, dai5: 14, giay1: 15, giay2: 16, giay3: 17, giay4: 18, giay5: 19, boi1: 20, boi2: 21, boi3: 22, boi4: 23, boi5: 24, nhan1: 25, nhan2: 26, nhan3: 27, nhan4: 28, nhan5: 29, stone: 30, chest: 31 };
export function drawStoneIcon(ctx, x, y, s) { const im = assets.img.eq_icons; if (im) ctx.drawImage(im, 6 * 128, 3 * 128, 128, 128, x, y, s, s); }

// bảng chọn đối thủ (tab Thiên Kiêu trong bảng Hệ thống)
export function drawArenaPanel(ctx, game, x0, y0) {
  const st = game.state, s = arState(st), sel = Math.min(s.pick, ARENA.length - 1);
  const cols = 4, cw = 142, ch = 86, per = cols * 3, page = ui.arPage || 0, pages = Math.ceil(ARENA.length / per);
  text(ctx, 'Đấu trường Thiên Kiêu', x0, y0 + 14, 22, INK, { bold: true });
  text(ctx, `Thắng ${s.wins} trận · chọn đối thủ và độ khó (1–30, từ 10 trở đi không có thưởng). Thắng nhận trang bị, đá cường hóa.`, x0, y0 + 38, 13, DIM);
  for (let k = 0; k < per; k++) {
    const i = page * per + k; if (i >= ARENA.length) break;
    const [key, name, title] = ARENA[i], d = ENEMIES[key], best = s.best[key] || 0;
    const x = x0 + (k % cols) * (cw + 8), y = y0 + 54 + Math.floor(k / cols) * (ch + 8), on = i === sel;
    ctx.fillStyle = on ? 'rgba(150,50,60,0.6)' : 'rgba(30,24,18,0.6)'; ctx.beginPath(); ctx.roundRect(x, y, cw, ch, 8); ctx.fill();
    if (on) { ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke(); }
    // chân dung: khung hình đứng của nhân vật
    const c = CHARACTERS[d.char], at = walkAtlas(c);
    ctx.save(); ctx.beginPath(); ctx.roundRect(x + 4, y + 4, 54, ch - 8, 6); ctx.clip(); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x + 4, y + 4, 54, ch - 8);
    if (at) try { at.draw(ctx, 'walk', 0, 0, x + 31, y + ch - 4, 0.42); } catch (e) {}
    ctx.restore();
    text(ctx, name, x + 64, y + 22, 14, INK, { bold: true, max: cw - 68 });
    text(ctx, title, x + 64, y + 40, 11, DIM, { max: cw - 68 });
    text(ctx, realmName((d.realm || 1) - 1), x + 64, y + 57, 11, '#9fe6ff', { max: cw - 68 });
    text(ctx, best ? `Đã thắng cấp ${best}` : 'Chưa thắng', x + 64, y + 74, 11, best ? GOLD : DIM);
    ui.buttons.push({ x, y, w: cw, h: ch, onClick: () => { s.pick = i; } });
  }
  if (pages > 1) { const py = y0 + 54 + 3 * (ch + 8); for (let pg = 0; pg < pages; pg++) button(ctx, String(pg + 1), x0 + pg * 44, py, 38, 28, () => { ui.arPage = pg; }, { primary: pg === page, size: 13 }); }
  // khung bên phải: đối thủ đang chọn + độ khó
  const [key, name, title, where] = ARENA[sel], d = ENEMIES[key], rx = x0 + cols * (cw + 8) + 6, ry = y0 + 54;
  ctx.fillStyle = 'rgba(30,24,18,0.7)'; ctx.beginPath(); ctx.roundRect(rx, ry, 860 - (rx - x0), 344, 8); ctx.fill();
  const c = CHARACTERS[d.char], at = walkAtlas(c);
  if (at) try { at.draw(ctx, 'walk', 0, (performance.now() / 160) % 8, rx + 56, ry + 176, 0.95); } catch (e) {}
  text(ctx, name, rx + 112, ry + 26, 17, '#ffd27a', { bold: true, max: 150 });
  text(ctx, title, rx + 112, ry + 46, 12, DIM, { max: 150 }); text(ctx, where, rx + 112, ry + 62, 12, DIM, { max: 150 });
  const sk = skillNames(d);
  { const f = makeFormsPreview(d.char); if (f > 1) text(ctx, `${f} hình thái`, rx + 112, ry + 78, 11, '#ff9a8a', { bold: true }); }
  text(ctx, 'Chiêu thức:', rx + 112, ry + 92, 12, INK, { bold: true });
  sk.slice(0, 4).forEach((n, j) => text(ctx, '· ' + n, rx + 112, ry + 108 + j * 15, 12, INK, { max: 150 }));
  const lv = s.lv = Math.max(1, Math.min(AR_MAX, s.lv || 1)), P = arLv(lv);
  text(ctx, `Độ khó ${lv}/${AR_MAX} · ${arenaLvName(lv)}`, rx + 12, ry + 200, 15, lv > AR_REWARD_MAX ? '#ff9a8a' : GOLD, { bold: true, max: 250 });
  button(ctx, '−', rx + 8, ry + 210, 30, 26, () => { s.lv = Math.max(1, lv - 1); }, { size: 14 });
  [1, 5, 9, 10, 15, 20, 25, 30].forEach((k, j) => button(ctx, String(k), rx + 42 + j * 26, ry + 210, 24, 26, () => { s.lv = k; }, { primary: k === lv, size: 11 }));
  button(ctx, '+', rx + 252, ry + 210, 30, 26, () => { s.lv = Math.min(AR_MAX, lv + 1); }, { size: 14 });
  { const B = arArch(key, d); text(ctx, `${B.name} · máu ${arEstHp(game, key, lv).toLocaleString('vi-VN')}`, rx + 12, ry + 250, 12, "#ffd27a", { bold: true, max: 268 });
    text(ctx, `Công ×${Math.round(P.dmg * B.atk * 100) / 100} · Thủ −${Math.round(Math.min(0.6, B.def + 0.004 * (lv - 1)) * 100)}% · Tốc ×${B.spd}`, rx + 12, ry + 264, 12, INK, { max: 268 }); } text(ctx, `Thêm ${P.hell} tuyệt chiêu + ${P.extra} chiêu học lại · hồi chiêu ×${P.cd}`, rx + 12, ry + 277, 12, INK, { max: 268 });
  text(ctx, lv > AR_REWARD_MAX ? 'Từ độ khó 10: không có thưởng, chỉ để thử sức' : 'Thưởng: trang bị ngẫu nhiên + đá + linh tài', rx + 12, ry + 288, 12, lv > AR_REWARD_MAX ? '#ff9a8a' : '#9fe6ff', { max: 255 });
  const can = !game.cutscene && !ui.dialog && !game.duel && !game.arena && !game.pocket && game.mode === 'play' && !game.player.dead && !game.player.locked && !game.enemies.some(e => !e.dead && !e.yielded && e.group !== 'rock');
  button(ctx, can ? 'Khiêu chiến' : 'Đang giao chiến', rx + 40, ry + 298, 180, 36, () => { if (can) startArena(game, sel, lv); else toast('Đang có kẻ địch quanh đây, chưa thể vào đấu trường.', false); }, { primary: can, size: 17 });
}

function makeFormsPreview(char) {
  const ch = CHARACTERS[char] || {}, seen = new Set(); let n = 0;
  for (const k of [ch.combatAtlas, ch.atlas, ch.lateAtlas, char, char + '2', char + '_cb', 'm_' + char, (ch.atlas || '').replace(/^m_/, '')]) { const A = k && atlases[k]; if (!A || !A.m.anims.walk || seen.has(A.img)) continue; seen.add(A.img); n++; if (n >= 3) break; }
  return n;
}

globalThis.__walkAtlas = walkAtlas;
