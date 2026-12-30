// ============================================================
// HOẠT ĐỘNG (bản Online): mỗi hoạt động là một phòng riêng (game._inst), vào từ bảng Hoạt động (V) hoặc NPC
//  · Luận Võ · thách đấu 1 chọi 1      · Phó bản tổ đội: 3 phó bản × 3 độ khó, 3 phòng, boss có chiêu phải né
//  · Đăng Tiên Lộ: 100 tầng, leo dần lên 5 đài     · Bang chiến: 3 linh kỳ, hai phe giao tranh
//  Đồng đội và đối thủ là người chơi thật (olcung.js, oltithi.js, olwarx.js); lúc bật bot thì thêm người luyện võ do máy điều khiển (olbot.js).
// ============================================================
import { warPoint, bangRank } from './olquay.js?v=655139';
import { petGold, PIDS, OPET } from './olpetd.js?v=655139';
import { drawMark, boomMark, klMark, klTick, klBlast, KL_T } from './olketlieu.js?v=655139';
import { W, H, bus, assets, gfx } from './core.js?v=655139';
import './data.js?v=655139';
import { addText, addFx, pfx, fx } from './combat.js?v=655139';
import { ui, button, toast, note, portrait } from './ui.js?v=655139';
import { panel, txt, gbar, GOLD, INK, DIM } from './olui.js?v=655139';
import { cell, cover } from './olart.js?v=655139';
import { save } from './quest.js?v=655139';
import { OL_MAPS, OL_SAFE, OL_CLASSES, olExpNeed, olXp, olXpPt, olDp, olMobGold } from './oldata.js?v=655139';
import { ogMake, ogGive, ogState, ogTierOfLv, ogName, OG_Q } from './olgear.js?v=655139';
import { spawnMob, olGainExp, olStats } from './online.js?v=655139';
import { vitalRevive } from './olvital.js?v=655139';
import { giveGem, randGem, gemName, DG_ITEMS, dgBody } from './olextra.js?v=655139';
import { giveMat, OL_MATS, OL_MATS2 } from './olbreak.js?v=655139';
import { OF_MATS } from './olforge.js?v=655139';
import { spreadPoints, walkable } from './olnav.js?v=655139';
import { olBossOf, OL_LOAI } from './olquai.js?v=655139';
import { askReset } from './olreset.js?v=655139';
import { thuDuoc } from './olgg.js?v=655139';
import { PB_MATS } from './olphapbao.js?v=655139';
import { skCast, skPreload, skPreloadFar, skTrim, skImg } from './olskfx.js?v=655139';
import { olFxClear } from './olfx.js?v=655139';
import { lootAll } from './olloot.js?v=655139';
import { Hero, heroOf, botAt, botFit, teamOf, autoTeam, teamToggle, BANGS, powerOf, rng, inspectBot } from './olbot.js?v=655139';
import { OL_BOT, coBot } from './olcfg.js?v=655139';
import { drawPlaque, TB } from './oldanh.js?v=655139';
import { drawBossTab, drawWbTab } from './olboss.js?v=655139';
import { wbList } from './olbao.js?v=655139';

const G = () => globalThis.__tldGame, rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), fmt = n => Math.round(n).toLocaleString('vi-VN');
const lazy = n => { const im = assets.real(n); if (!im && !lazy[n]) { lazy[n] = 1; assets.lazy(n).catch(() => { lazy[n] = 0; }); } return im; };
const today = () => new Date().toLocaleDateString('en-CA'), cityOf = o => olDp(o) >= 2 ? 'ol_tiencung' : o.lv >= 50 ? 'ol_thuongthanh' : 'ol_vanson';
const MATN = Object.fromEntries([...OL_MATS, ...OL_MATS2].map(m => [m.id, m.name]));

// ---------- lượt trong ngày ----------
export const DAILY = { team: 3, war: 2, sweep: 1, than: 2, tamma: 1 };
export function actState(o) { const d = today(); if (!o.act || o.act.day !== d) o.act = { day: d, team: 0, war: 0, sweep: 0 }; o.act.than = o.act.than || 0; o.act.tamma = o.act.tamma || 0; o.tl = o.tl || { best: 0 }; o.pb = o.pb || {}; o.lvd = o.lvd || 1000; o.ach = o.ach || {}; return o.act; }

// ---------- thưởng ----------
export function reward(game, R) {
  const st = game.state, o = st.ol, p = game.player, L = [], add = (s, c) => L.push([s, c || INK]);
  if (R.exp) { const v = olXp(o, olExpNeed(o.lv) * R.exp); olGainExp(game, v, true); add(`+${fmt(v)} kinh nghiệm`, '#9fe6ff'); }
  if (R.gold) { const v = Math.round(R.gold * petGold(o)); o.gold += v; add(`+${fmt(v)} bạc`, '#ffd76a'); }
  if (R.stone) { ogState(st).stone += Math.round(R.stone); add(`+${Math.round(R.stone)} đá cường hóa`, '#bfe3ff'); }
  for (const [k, n] of Object.entries(R.mats || {})) if (n >= 1) { giveMat(game, k, Math.floor(n)); add(`+${Math.floor(n)} ${MATN[k]}`, '#e6c2ff'); }
  for (const [k, n] of Object.entries(R.items || {})) { o.items[k] = (o.items[k] || 0) + n; add(`+${n} ${(OF_MATS[k] || DG_ITEMS[k] || PB_MATS[k] || { name: k }).name}`, '#ffe9b0'); }
  for (let i = 0; i < (R.gems || 0); i++) { const k = randGem(R.gemL || 1); giveGem(st, k); add(`+1 ${gemName(k)}`, '#d9b0ff'); }
  for (const q of R.gear || []) { const it = ogMake(st, null, ogTierOfLv(o.lv), q); ogGive(game, it, p.x, p.y); add(`${ogName(it)} · ${OG_Q[q].name} phẩm`, OG_Q[q].col); }
  if (R.cong && o.bang) { o.bang.cong = (o.bang.cong || 0) + R.cong; add(`+${R.cong} cống hiến bang`, '#9fe68a'); }
  if (R.bexp && globalThis.__olBangGain) globalThis.__olBangGain(game, R.bexp, R.fund || 0);
  save(st); return L;
}

const big = (game, k, d) => globalThis.__olBig ? globalThis.__olBig(game, k, d) : [];   // vật liệu nghề ẩn, thế lực, nội công (olng.js)

// ---------- vào / ra ----------
function begin(game, D) {
  const st = game.state, o = st.ol, p = game.player; if (game._kiep || game._inst || game._dg) return toast('Đang bận, chưa vào được.', false), false; if (globalThis.__olBuonChan && globalThis.__olBuonChan(undefined, D.kind)) return false;
  ui.panel = null; ui.olBot = null; ui.map = false; game._olRoute = null; globalThis.__autoMove = null;   // đang cưỡi thú thì vẫn cưỡi: chỉ xuống khi người chơi tự bấm xuống
  D.st = st; D.back = OL_SAFE[game.scene.id] || OL_MAPS[game.scene.id] ? game.scene.id : cityOf(o); D.props = []; D.marks = []; D.feed = []; game._inst = D; go(game, D.scene); bus.emit('sfx', 'dich_chuyen'); return true;
}
// lưu tiến trình luôn ghi thành để tải lại trang giữa chừng không bị kẹt trong phòng riêng
function go(game, id) { const D = game._inst; lootAll(game); D.scene = id; D.ready = false; D.marks = []; D.props = []; globalThis.__tldLoadScene(id, 'start'); game.state.scene = D.back; game.state.spawn = 'start'; save(game.state); }
globalThis.__olRoiPhong = game => instLeave(game);
export function instLeave(game) {
  const D = game._inst; if (!D) return; const dead = game.player && game.player.dead; lootAll(game); game._inst = null; ui.panel = null; ui.olRes = null; olFxClear();
  globalThis.__tldLoadScene(D.back, 'start'); if (dead) setTimeout(() => raise(G(), 1), 250); const o = game.state.ol; skTrim(o.cls, o.br || 'p');
}
function raise(game, k = 1) { const q = game && game.player; if (!q) return; q.dead = false; q.deadT = 0; vitalRevive(q); q.hp = Math.max(1, Math.round(q.maxHp * k)); q.qi = q.maxQi; q.anim = 'walk'; q.frame = 0; q.invuln = 2.5; q.heroPose = null; q.combo = null; }
function finish(game, win, title, sub, lines, again) { const D = game._inst; if (!D || D.done) return; D.done = true; D.marks = []; ui.olRes = { win, title, sub, lines, again, t: performance.now() }; setTimeout(() => { if (game._inst === D) ui.panel = 'olres'; }, win ? 900 : 1300); bus.emit('sfx', win ? 'thang' : 'thua'); save(game.state); }
const banner = (D, s1, s2, col, T = 2.2) => { D.ban = { s1, s2, col, t: 0, T }; };
const foes = game => game.enemies.filter(e => !e.dead && !e.friendly);
const spot = (game, p, near, far) => { const D = game._inst; if (!D.spots) D.spots = spreadPoints(game.scene, 150, (game.scene.def.portals || []).map(q => [q.x, q.y]), 130, [p.x, p.y]); const L = D.spots.filter(q => { const d = Math.hypot(q[0] - p.x, (q[1] - p.y) * 1.2); return d > near && d < far && !(D.used || []).some(u => Math.hypot(u[0] - q[0], u[1] - q[1]) < 90); }), q = L.length ? L[Math.floor(Math.random() * L.length)] : D.spots.length ? D.spots[Math.floor(Math.random() * D.spots.length)] : [p.x + rand(-200, 200), p.y + rand(-120, 120)]; (D.used = D.used || []).push(q); return q; };
// quái của phòng riêng: không kinh nghiệm theo sát thương; noLoot: không rơi đồ, không tính nhiệm vụ
function mob(game, t, nm, L, x, y, kind, hp = 1, atk = 1, noLoot) {
  const e = spawnMob(game, t, nm, L, x, y, kind === 'boss' ? 'lord' : kind); if (!e) return null; e._inst = true; e.olExp = 0; e.maxHp = e.hp = Math.round(e.maxHp * hp); e.olAtk = Math.round(e.olAtk * atk * (kind === 'boss' ? 0.8 : 0.58)); e.st = 'chase'; if (noLoot) e.onDeath = () => { e.olLv = null; };
  addFx('ring', x, y - 20, { color: kind === 'boss' ? '#ff6a4a' : '#d9c7a0', life: 0.5 }); return e;
}
const petOfBot = id => { const r = rng(id * 6151 + 77), u = r(); if (u < 0.3) return ''; let w = r() * PIDS.reduce((a, k) => a + OPET[k].w, 0); for (const k of PIDS) if ((w -= OPET[k].w) < 0) return k; return PIDS[0]; };   // đối thủ có linh thú theo cùng
function putHero(game, h, x, y, side, o = {}) { const e = new Hero(h, x, y, side); if (side === 'foe') e.pt = petOfBot(h.id); Object.assign(e, o); (side === 'foe' ? game.enemies : game.allies).push(e); const D = game._inst; if (D && D.kind !== 'duel') skPreloadFar([h]); else skPreload(h.cls, h.br); return e; }
const mapAt = L => { const A = Object.values(OL_MAPS).filter(m => !m.dyn && !m.vl), M = A.filter(m => L >= m.lv[0] && L <= m.lv[1] && m.lv[1] - m.lv[0] <= 14); return M.length ? M[Math.floor(Math.random() * M.length)] : A.reduce((a, b) => Math.abs(b.lv[1] - L) < Math.abs(a.lv[1] - L) ? b : a); };

// ============================================================ LUẬN VÕ (1 chọi 1)
export const RANKS = [[0, 'Đồng', '#d9a06a'], [1100, 'Bạc', '#dfe6f2'], [1250, 'Vàng', '#ffd76a'], [1450, 'Bạch Kim', '#9fe6ff'], [1700, 'Kim Cương', '#c9a0ff'], [2000, 'Chí Tôn', '#ff8a6a']];
export const rankOf = p => RANKS.reduce((a, r) => p >= r[0] ? r : a, RANKS[0]);
const ARENA = [1536, 985];
// tiền cược: 1.000 – 100.000 bạc, đặt trước khi vào trận; thắng lấy cả hai phần, thua hoặc bỏ cuộc thì mất
export const BET = [1000, 100000], BETS = [1000, 5000, 10000, 20000, 50000, 100000];
export const betOf = o => clamp(Math.round(o.cuoc || 10000), BET[0], BET[1]);
export function duelStart(game, h, o = {}) {
  const me = game.state.ol, bet = o.ghost ? 0 : o.bet ?? betOf(me); if (game._inst || game._dg) return toast('Đang ở trong phó bản hoặc trận đấu khác.', false); if (me.gold < bet) return toast(`Không đủ ${fmt(bet)} bạc để đặt cược.`, false);
  const D = { kind: 'duel', scene: 'ol_luanvo', h, t: 180, cd: 3.6, ghost: o.ghost, bet }; skPreload(h.cls, h.br); const r = begin(game, D); if (game._inst === D) { me.gold -= bet; save(game.state); } return r;
}
// tỉ thí từ bảng xem người khác, xếp hạng…: mở thẻ Luận Võ với đối thủ đó đứng đầu để chọn tiền cược
export function duelAsk(game, h) { const o = game.state.ol; ui.actTab = 'duel'; ui.panel = 'olact'; ui.duelK = o.lv; ui.duelL = [h, ...Array.from({ length: 4 }, () => 1 + Math.floor(Math.random() * 90)).filter(i => i !== h.id)]; }
globalThis.__olDuel = (game, h) => duelAsk(game, h);
const DUEL = {
  start(game, D) {
    const p = game.player, [cx, cy] = ARENA; p.x = cx - 300; p.y = cy + 40; p.dir = 6; p.hp = p.maxHp; p.qi = p.maxQi; p.cd = {}; game.npcs = game.npcs.filter(n => Math.hypot(n.x - cx, n.y - cy) > 850); D.e = putHero(game, D.h, cx + 300, cy + 40, 'foe', { hold: D.cd, dressed: true }); D.e.dir = 2; game.scene.snap && game.scene.snap(p); game.projectiles = [];
  },
  tick(game, D, dt, p) {
    if (D.cd > 0) { const c0 = Math.ceil(D.cd); D.cd -= dt; p.invuln = Math.max(p.invuln, 0.05); D.e.invuln = 0.1; D.e.hold = Math.max(0.01, D.cd); if (Math.ceil(D.cd) !== c0 && D.cd > 0) bus.emit('sfx', 'click'); if (D.cd <= 0) { banner(D, 'KHAI CHIẾN!', '', '#ffd76a', 1); bus.emit('sfx', 'boss'); } return; }
    D.t -= dt; const e = D.e; if (p.dead) return this.end(game, D, false); if (e.dead) return this.end(game, D, true); if (D.t <= 0) return this.end(game, D, p.hp / p.maxHp > e.hp / e.maxHp, true);
  },
  end(game, D, win, time) {
    const o = game.state.ol, h = D.h, rated = !D.ghost, gap = clamp((h.pw - powerOf(olStats(game.state, game.player))) / 4000, -8, 12), dp = win ? Math.round(18 + gap) : -Math.round(12 - gap * 0.6), L = [];
    if (rated) { o.lvd = Math.max(0, o.lvd + dp); L.push([`Điểm luận võ ${dp > 0 ? '+' : ''}${dp} → ${o.lvd} · hạng ${rankOf(o.lvd)[1]}`, rankOf(o.lvd)[2]]); }
    if (win && rated) { o.ach.duel = (o.ach.duel || 0) + 1; bus.emit('ol_duel_win'); }   // thắng thua chỉ có tiền cược, không thưởng gì thêm
    if (!rated) L.push(['Đấu thử với phân thân: không cược, không tính điểm', '#d8cbb0']);
    if (D.bet) { if (win) { o.gold += D.bet * 2; L.unshift([`Thắng cược +${fmt(D.bet)} bạc`, '#ffd76a']); } else L.unshift([`Thua cược −${fmt(D.bet)} bạc`, '#ff9a7a']); }
    finish(game, win, win ? 'THẮNG TRẬN' : 'BẠI TRẬN', time ? 'Hết giờ, xét theo phần trăm khí huyết còn lại' : win ? `Đánh bại ${h.n}` : `${h.n} đã hạ ngươi · không mất kinh nghiệm`, L, ['Đấu lại', () => { const g = G(); instLeave(g); setTimeout(() => duelStart(G(), h, { ghost: D.ghost, bet: D.bet }), 60); }]);
  },
};

// ============================================================ PHÓ BẢN TỔ ĐỘI
export const PB = [
  { id: 'huyet', name: 'Huyết Nguyệt Ma Cung', lv: 30, ic: 1, rooms: ['ol_umminh_boss', 'ol_diacung_boss', 'ol_mavuc_boss'], desc: 'Ma khí từ U Minh Trạch dâng lên tận Huyết Nguyệt điện.', sp: ['ma_fall', 'ma_td8'], col: '255,60,80', mats: ['loitinh', 'yeudan', 'thienlien'] },
  { id: 'long', name: 'Long Uyên Băng Ngục', lv: 50, ic: 2, rooms: ['ol_bangphong_boss', 'ol_vanhai_boss', 'ol_longuyen_boss'], boss: ['ol_b45', 'Băng Ngục Cổ Giao'], desc: 'Băng ngục giam cổ long, gió rét cắt da.', sp: ['tdq_sword', 'tdq8'], col: '120,205,255', mats: ['loitinh', 'huyentinh', 'ngoctuy'] },
  { id: 'thien', name: 'Cửu Thiên Thần Khuyết', lv: 70, ic: 4, rooms: ['ol_loidai_boss', 'ol_thienco_boss', 'ol_tinhha_boss'], desc: 'Thần khuyết giữa tinh hà, sao trời rơi như mưa. Có Đăng Tiên Phù.', sp: ['ma_fall', 'ma_cvd8'], col: '205,140,255', mats: ['huyentinh', 'ngoctuy', 'longchau', 'tienphu'] },
];
export const DIFF = [['Thường', 1, 1, 1], ['Khó', 1.7, 1.25, 1.6], ['Ác Mộng', 2.7, 1.55, 2.5]];
export function teamStart(game, P, df) {
  if (globalThis.__olCamAo && globalThis.__olCamAo(game)) return;
  const o = game.state.ol, A = actState(o); if (o.lv < P.lv) return toast(`${P.name} cần cấp ${P.lv}.`, false); if (df > (o.pb[P.id] || 0)) return toast(`Phải vượt độ khó ${DIFF[df - 1][0]} trước.`, false); if (A.team >= DAILY.team) return toast('Hôm nay đã hết lượt phó bản tổ đội.', false);
  if (globalThis.__olCung && globalThis.__olCung(game, P, df)) return;   // tổ đội có người thật: mời cả đội vào chung (olcung.js)
  let T = teamOf(game); if (!T.length && coBot()) return toast('Chưa có đồng đội. Bấm "Ghép đội nhanh" hoặc mời đạo hữu trong thành.', false);   // tắt bot: chưa có bạn thì vào một mình
  T = T.map(h => heroOf(h.id, clamp(h.lv, o.lv - 3, o.lv + 2))); A.team++; begin(game, { kind: 'team', scene: P.rooms[0], P, df, r: 0, T, hp: T.map(() => 1), lives: 2, kills: 0, t0: performance.now() });
}
const TEAM = {
  start(game, D) {
    const p = game.player, T = D.T, B = game.scene.def.bossAt; D.spots = null; if (B) for (const k of [0.5, 0.42, 0.34, 0.26]) { const x = p.x + (B[0] - p.x) * k, y = p.y + (B[1] - p.y) * k; if (walkable(game.scene, x, y)) { p.x = x; p.y = y; if (game.scene.snap) game.scene.snap(p); break; } }   // vào hẳn trong sân, không đứng trên cầu
    D.used = [[p.x, p.y]]; D.w = 0; D.gap = 2.2; D.al = [];
    T.forEach((h, i) => { const a = Math.PI * (0.15 + 0.7 * i / Math.max(1, T.length - 1)), e = putHero(game, h, p.x + Math.cos(a) * 90, p.y - 20 + Math.sin(a) * 46, 'ally', { dmgK: 0.8, dressed: !gfx.touch || i === 0 }); if (D.hp[i] <= 0) D.hp[i] = 0.5; e.hp = Math.round(e.maxHp * D.hp[i]); D.al.push(e); });
    if (D.r === 0) { p.hp = p.maxHp; p.qi = p.maxQi; } banner(D, D.r === 2 ? 'ĐẠI ĐIỆN' : `CỬA ẢI ${D.r + 1}/3`, `${D.P.name} · ${DIFF[D.df][0]}`, '#ffd76a', 2.6); skImg(D.P.sp[1]);
  },
  tick(game, D, dt, p) {
    D.al.forEach((e, i) => { D.hp[i] = e.dead ? 0 : e.hp / e.maxHp; }); bossTick(game, D, dt);
    if (p.dead) { const live = D.al.some(e => !e.dead); if (!live || D.lives <= 0) { if (p.deadT > 1.2) this.end(game, D, false); return; } D.rez = (D.rez ?? 5) - dt; if (D.rez <= 0) { D.rez = null; D.lives--; raise(game, 0.6); addFx('shock', p.x, p.y, { life: 0.6, R: 160, col: [150, 255, 190], world: true }); toast(`Đồng đội cứu dậy · còn ${D.lives} lần`, true); } return; }
    if (foes(game).length) return; D.gap -= dt; if (D.gap > 0) return;
    const last = D.r === 2 ? 2 : 2; if (D.w >= last) { if (D.r === 2) return this.end(game, D, true); if (!D.next) { D.next = 3; p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.35); for (const e of D.al) { if (e.dead) { e.dead = false; e.deadT = 0; } e.hp = Math.max(e.hp, e.maxHp * 0.6); } banner(D, 'CỬA ẢI ĐÃ PHÁ', 'Tiến vào phòng kế tiếp…', '#9fe68a', 2.6); return; } D.next -= dt; if (D.next <= 0) { D.next = null; D.r++; go(game, D.P.rooms[D.r]); } return; }
    D.w++; D.gap = 1.6; D.used = [[p.x, p.y]]; const o = game.state.ol, L = Math.max(D.P.lv, o.lv), [, kh, ka] = DIFF[D.df], n = D.al.length, hp = kh * (0.8 + 0.42 * n), m = OL_MAPS[D.P.rooms[D.r].replace(/_boss$/, '')], S = game.scene.def, put = (q, kind, near = 260, far = 620) => { const [x, y] = kind === 'boss' ? S.bossAt || spot(game, p, near, far) : spot(game, p, near, far), e = mob(game, q[0], q[1], L + (kind === 'boss' ? 1 : 0), x, y, kind, hp * (kind === 'boss' ? 1.4 : kind === 'elite' ? 1.05 : 0.9), ka); return e; };
    if (D.r === 2 && D.w === 2) { const b = put(D.P.boss || m.boss || olBossOf(L), 'boss'); if (b) { D.boss = b; b.spT = 5; b.sm = [0.7, 0.35]; pfx('g_rong', b.x, b.y - 40, { s: 1.3, world: true }); bus.emit('sfx', 'boss_gam'); banner(D, (D.P.boss || m.boss || olBossOf(L))[1].toUpperCase(), 'Vòng sáng dưới đất sắp nổ: chạy ra ngoài!', '#ff8a6a', 3); } for (let i = 0; i < 3; i++) put(m.mobs[Math.floor(Math.random() * m.mobs.length)], 'mob'); return; }
    const N = 6 + D.r + D.w; for (let i = 0; i < N; i++) put(m.mobs[Math.floor(Math.random() * m.mobs.length)], 'mob'); for (let i = 0; i < (D.w === 2 ? 1 + (D.r > 0 ? 1 : 0) : 0); i++) put(m.elite, 'elite'); if (D.w === 2) toast('Đợt cuối của cửa ải: có tinh anh', true);
  },
  end(game, D, win) {
    const o = game.state.ol, k = DIFF[D.df][3], P = D.P, L = []; if (win) {
      o.ach.team = (o.ach.team || 0) + 1; o.pb[P.id] = Math.max(o.pb[P.id] || 0, D.df + 1); bus.emit('ol_team_win'); const M = {}, R = Math.random;
      if (P.id === 'huyet') { M.loitinh = Math.round(4 * k); M.yeudan = R() < 0.6 * k ? 1 : 0; M.thienlien = R() < 0.35 * k ? 1 : 0; } if (P.id === 'long') { if (olDp(o) >= 1) { M.huyentinh = Math.round(3 * k); M.ngoctuy = R() < 0.45 * k ? 1 : 0; } else { M.loitinh = Math.round(6 * k); M.thienlien = R() < 0.5 * k ? 1 : 0; } }
      if (P.id === 'thien') { M.huyentinh = Math.round(5 * k); M.ngoctuy = Math.round(k); M.longchau = R() < 0.5 * k ? 1 : 0; M.tienphu = R() < [0.35, 0.7, 1][D.df] ? 1 : 0; }
      L.push(...reward(game, { exp: 0.07 * k, gold: (1500 + olMobGold(o.lv) * 40) * k, stone: 10 * k, mats: M, gems: 1 + D.df, gemL: o.lv >= 60 ? 3 : 2, gear: [3, ...(D.df ? [4] : []), ...(D.df > 1 && R() < 0.35 ? [5] : [])], items: { tllenh: 4 + D.df * 3, phuongvu: 1 + D.df, thanmoc: [4, 7, 11][D.df], ...(D.df ? { da_mm: D.df, ...(R() < [0, 0.4, 0.8][D.df] ? { phoipb: 1 } : {}) } : {}) }, cong: 30 + 15 * D.df, bexp: 30 }), ...big(game, 'team', D.df));
    }
    finish(game, win, win ? 'PHÁ PHÓ BẢN' : 'THẤT BẠI', win ? `${P.name} · ${DIFF[D.df][0]} · ${Math.round((performance.now() - D.t0) / 1000)} giây` : `${D.al.length ? 'Cả đội' : 'Ngươi'} đã ngã xuống. Lượt hôm nay vẫn bị trừ.`, L);
  },
};
// ---------- chiêu của boss: vòng nổ, chấn địa, dải sét, triệu hồi ----------
function mark(D, m) { D.marks.push({ t: 0, ...m }); }
function blast(game, D, m) {
  const hit = u => { if (!u || u.dead || u.invuln > 0 || (m.inner && Math.hypot(u.x - m.x, (u.y - m.y) * 1.6) < m.inner)) return; if (m.line ? Math.abs((u.x - m.x) * Math.sin(m.a) - (u.y - m.y) * Math.cos(m.a)) < m.w / 2 : Math.hypot(u.x - m.x, (u.y - m.y) * 1.6) < m.r) u.hurt(Math.round(u.maxHp * m.k), m.e || D.boss, { stagger: 0.2 }); }; hit(game.player); game.allies.forEach(hit); fx.shake = Math.max(fx.shake, 7);
}
function marksTick(game, D, dt) {
  for (const m of D.marks) { m.t += dt; if (!m.done && m.e && m.e.dead) { m.done = true; m.t = 1e9; continue; }   // kẻ ra chiêu đã gục: vòng báo tắt luôn, không nổ
    if (m.kl) klTick(m); if (!m.done && m.t >= m.T) { m.done = true; if (m.kl) { klBlast(game, m); continue; } blast(game, D, m); if (m.line) { boomMark(m); bus.emit('sfx', 'thunder'); } else if (m.big) { boomMark(m); bus.emit('sfx', 'crash'); } if (m.after) m.after(m); } } D.marks = D.marks.filter(m => m.t < m.T + 0.12);
}
function bossTick(game, D, dt) {
  marksTick(game, D, dt);
  const b = D.boss; if (!b || b.dead) return; const U = [game.player, ...game.allies].filter(u => u && !u.dead), k0 = [0.2, 0.26, 0.33][D.df];
  if (b.sm && b.sm.length && b.hp < b.maxHp * b.sm[0]) { b.sm.shift(); const m = OL_MAPS[D.P.rooms[D.r].replace(/_boss$/, '')]; for (let i = 0; i < 4 + D.df; i++) { const q = m.mobs[Math.floor(Math.random() * m.mobs.length)], a = i * 1.4; mob(game, q[0], q[1], b.olLv - 1, b.x + Math.cos(a) * 170, b.y + Math.sin(a) * 100, 'mob', DIFF[D.df][1] * 0.8, DIFF[D.df][2]); } toast(`${b.olName.replace(/【Boss】| · Cấp.*/g, '')} gọi viện binh!`, false); }
  if (b.klT == null) b.klT = rand(12, 15); if ((b.klT -= dt) <= 0 && !game.player.dead) { b.klT = [27, 24, 21][D.df]; D.marks.push(klMark(b, game.player, { b: 'b', q: 'q', f: 'f' }[(OL_LOAI[b.olType] || {}).body] || 'b', 320)); b.spT = Math.max(b.spT, KL_T + 1.2); }
  b.spT -= dt; if (b.spT > 0 || !U.length) return; b.spN = (b.spN || 0) + 1; b.spT = [7.5, 6.4, 5.4][D.df]; const ty = b.spN % 3, T = [1.5, 1.35, 1.2][D.df];
  if (ty === 1) { for (const u of U) { const x = u.x + rand(-26, 26), y = u.y + rand(-14, 14); mark(D, { x, y, r: 105, T, k: k0 }); skCast(D.P.sp[0], { p: b, list: [{ x, y, scale: 0.85, dead: false }], a: 0, k: 1, size: 165, T, art: D.P.sp[1], hit: () => {} }); } for (let i = 0; i < 2 + D.df; i++) { const u = U[Math.floor(Math.random() * U.length)]; mark(D, { x: u.x + rand(-230, 230), y: u.y + rand(-130, 130), r: 95, T: T + 0.25, k: k0, big: 1 }); } addText(b.x, b.y - 190, 'Thiên Tinh Trụy', '#ffb08a', 20); }
  else if (ty === 2) { mark(D, { x: b.x, y: b.y, r: 270, T: T + 0.35, k: k0 * 1.25, big: 1 }); addText(b.x, b.y - 190, 'Chấn Địa · lùi ra xa!', '#ff8a6a', 20); }
  else { const a0 = Math.random() * 3.14; for (let i = 0; i < 2 + Math.min(1, D.df); i++) mark(D, { x: b.x, y: b.y, line: 1, a: a0 + i * 3.14 / (2 + Math.min(1, D.df)), w: 92, T: T + 0.2, k: k0 }); addText(b.x, b.y - 190, 'Phá Không Trảm', '#d9a0ff', 20); }
}

// ============================================================ ĐĂNG TIÊN LỘ (100 tầng)
export const TL_MAX = 100, TL_LV = 30;
const PF = [[1024, 2860, 460, 240], [1024, 2260, 500, 260], [1024, 1660, 540, 280], [1024, 1060, 580, 300], [1024, 430, 660, 335]];   // 5 đài: tâm + bán kính
export const tlLevel = f => clamp(30 + Math.round((f - 1) * 0.71), 30, 100);
export function tienloStart(game, f0) { const o = game.state.ol; actState(o); if (o.lv < TL_LV) return toast(`Đăng Tiên Lộ mở từ cấp ${TL_LV}.`, false); if (o.tl.best >= TL_MAX && !f0) f0 = 96; begin(game, { kind: 'tienlo', scene: 'ol_tienlo', f: f0 || o.tl.best - o.tl.best % 5 + 1, i: 0, ph: 'wait', cd: 1.6, got: [], from: o.tl.best }); }
export const tlReward = f => ({ exp: 0.015 + (f % 5 ? 0 : 0.02), gold: 200 + olMobGold(f) * 14, stone: 1 + Math.floor(f / 12), mats: f % 5 === 0 ? { ...(f >= 20 && f < 30 ? { thienlien: 1 } : {}), ...(f >= 30 ? { tienphu: 1 } : {}), ...(f >= 50 ? { ngoctuy: 1 } : {}) } : f >= 35 ? { huyentinh: f % 2 } : {}, ...(f % 10 === 0 ? { gear: [f >= 60 ? 5 : 4], gems: 1, gemL: f >= 60 ? 4 : 3 } : f % 5 === 0 ? { gear: [3] } : {}) });
const TIENLO = {
  start(game, D) { const p = game.player; p.x = PF[0][0]; p.y = PF[0][1] + 150; p.dir = 4; p.hp = p.maxHp; p.qi = p.maxQi; game.scene.snap && game.scene.snap(p); },
  spawn(game, D) {
    const f = D.f, L = tlLevel(f), m = mapAt(L), BO = m.boss || olBossOf(L), [cx, cy, rx, ry] = PF[D.i], hp = 0.9 + f * 0.012, atk = 1 + f * 0.005, fresh = f > game.state.ol.tl.best, q = f % 5, at = (i, n, r = 0.6) => { const a = i / n * 6.283 + 0.4; return [cx + Math.cos(a) * rx * r, cy - 20 + Math.sin(a) * ry * r]; }, S = [];
    const pick = () => m.mobs[Math.floor(Math.random() * m.mobs.length)];
    if (q === 0) { S.push([BO, 'boss', cx, cy - ry * 0.35]); for (let i = 0; i < 2; i++) S.push([m.elite, 'elite', ...at(i, 2, 0.55)]); } else if (q === 4) { D.hero = 1; const h = heroOf(500 + f, clamp(L + 1, 1, 100)), e = putHero(game, h, cx, cy - ry * 0.4, 'foe', { guard: true }); e.maxHp = e.hp = Math.round(e.maxHp * (1.2 + f * 0.012)); e.h = { ...h, n: 'Thủ Lộ Nhân ' + h.n.split(' ').pop() }; e.olName = `${e.h.n} · Cấp ${h.lv}`; for (let i = 0; i < 2; i++) S.push([pick(), 'mob', ...at(i, 2)]); }
    else { const n = 5 + q; for (let i = 0; i < n; i++) S.push([pick(), 'mob', ...at(i, n)]); if (q === 3) S.push([m.elite, 'elite', cx, cy - ry * 0.3]); }
    for (const [u, kind, x, y] of S) mob(game, u[0], u[1], L, x, y, kind, hp, atk, !fresh); D.t = q === 0 ? 180 : 120; banner(D, `TẦNG ${f}`, q === 0 ? `${BO[1]} trấn ải` : q === 4 ? 'Thủ Lộ Nhân nghênh chiến' : `Yêu quái cấp ${L}`, q === 0 ? '#ff9a6a' : '#ffe9a0', 2); bus.emit('sfx', q === 0 ? 'boss' : 'soul');
  },
  tick(game, D, dt, p) {
    const [cx, cy, rx, ry] = PF[D.i]; if (p.dead) { if (p.deadT > 1.1) this.end(game, D); return; }
    if (D.ph === 'wait') { D.cd -= dt; if (D.cd <= 0) { D.ph = 'fight'; this.spawn(game, D); } }
    if (D.ph !== 'up') { p.y = clamp(p.y, cy - ry * 0.93, cy + ry * 0.97); for (const e of game.enemies) if (!e.dead) e.y = clamp(e.y, cy - ry * 0.9, cy + ry * 0.94); }
    if (D.ph === 'fight') { D.t -= dt; if (D.t <= 0) { toast('Hết giờ của tầng này.', false); return this.end(game, D); } if (!foes(game).length) this.clear(game, D, p); }
    if (D.ph === 'up') {
      if (D.i < 4) { const n = PF[D.i + 1]; if (p.y < n[1] + n[3] * 0.55) { D.i++; D.f++; D.ph = 'wait'; D.cd = 0.5; bus.emit('sfx', 'dich_chuyen'); } }
      else if (Math.hypot(p.x - 1024, (p.y - 430) * 1.8) < 170) { D.i = 0; D.f++; D.ph = 'wait'; D.cd = 1.4; D.flash = 1; p.x = PF[0][0]; p.y = PF[0][1] + 150; game.scene.snap && game.scene.snap(p); bus.emit('sfx', 'dich_chuyen'); }
    }
    if (D.flash > 0) D.flash -= dt * 1.4;
  },
  clear(game, D, p) {
    const o = game.state.ol, f = D.f; D.ph = 'up'; p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.25); p.qi = Math.min(p.maxQi, p.qi + p.maxQi * 0.3); let s = 'Đã từng vượt tầng này';
    if (f > o.tl.best) { o.tl.best = f; o.tl.day = today(); const L = reward(game, { ...tlReward(f), items: { thienhoa: f % 5 ? 1 : 4 } }); if (f % 10 === 0) L.push(...big(game, 'tienlo')); D.got.push(...L); s = L.map(l => l[0]).slice(0, 3).join(' · '); bus.emit('ol_tienlo', f); } pfx('g_rong', p.x, p.y - 40, { s: 0.7, world: true }); bus.emit('sfx', 'upgrade');
    if (f >= TL_MAX) return finish(game, true, 'TẬN ĐẦU TIÊN LỘ', 'Đã vượt đủ 100 tầng', mergeR(D.got)); banner(D, `VƯỢT TẦNG ${f}`, s, '#9fe68a', 2.4);
  },
  end(game, D) { const o = game.state.ol, up = o.tl.best - D.from; finish(game, up > 0, up > 0 ? `VƯỢT THÊM ${up} TẦNG` : 'DỪNG BƯỚC', `Dừng ở tầng ${D.f} · kỷ lục tầng ${o.tl.best}`, mergeR(D.got), ['Leo tiếp', () => { instLeave(G()); setTimeout(() => tienloStart(G()), 60); }]); },
};
// gộp các dòng thưởng cùng loại
function mergeR(L) { const M = new Map(), out = []; for (const [s, c] of L) { const q = s.match(/^\+([\d.,]+) (.+)$/); if (!q) { out.push([s, c]); continue; } const v = +q[1].replace(/[.,]/g, ''), k = q[2]; if (M.has(k)) M.get(k).v += v; else { const r = { v, c, k }; M.set(k, r); out.push(r); } } return out.map(r => Array.isArray(r) ? r : [`+${fmt(r.v)} ${r.k}`, r.c]); }
export function sweep(game) { if (globalThis.__olCamAo && globalThis.__olCamAo(game)) return; const o = game.state.ol, A = actState(o), b = o.tl.best; if (b < 5) return toast('Cần vượt ít nhất tầng 5 để càn quét.', false); if (A.sweep >= DAILY.sweep) return toast('Hôm nay đã càn quét rồi.', false); A.sweep++; const L = reward(game, { exp: 0.0035 * b, gold: 90 * b, stone: b / 3, mats: b >= 35 ? { huyentinh: b / 12 } : { loitinh: b / 8 }, items: { da_mm: 1, thienhoa: Math.max(3, Math.round(b / 8)) } }); toast(`Càn quét ${b} tầng: ${L.map(l => l[0]).join(' · ')}`, true); bus.emit('sfx', 'upgrade'); }

// ============================================================ BANG CHIẾN
export const WF = [[1536, 330], [1536, 1040], [1536, 1740]], WB = [[430, 1040], [2640, 1040]], WMAX = 500;
const warN = () => gfx.low || gfx.touch ? 6 : 8;
export function warStart(game, en) {
  if (globalThis.__olCamAo && globalThis.__olCamAo(game)) return;
  const o = game.state.ol, A = actState(o), B = o.bang; if (!B) { ui.panel = 'olclan'; return toast('Cần có bang hội mới dự bang chiến.', false); } if (o.lv < 20) return toast('Bang chiến mở từ cấp 20.', false); if (globalThis.__olWarX && globalThis.__olWarX(game, en)) return;   // tổ đội có người thật: cả nhóm vào chung (olwarx.js)
  if (!coBot()) return toast('Chỉ gửi chiến thư được cho bang đang có người trên mạng.', false); if (A.war >= DAILY.war) return toast('Hôm nay đã đánh đủ số trận bang chiến.', false);
  A.war++; const n = warN(), fit = h => botFit(h.id, clamp(h.lv, o.lv - 4, o.lv + 2)), T = teamOf(game).map(fit), used = new Set(T.map(h => h.id)), mem = (B.mem || []).filter(i => !used.has(i)); const lim = gfx.low || gfx.touch ? new Set([o.cls, ...T.map(h => h.cls)]) : null, okc = c => !lim || lim.has(c) || (lim.size < 4 && !!lim.add(c));   // điện thoại: tối đa 4 hệ trên sân cho nhẹ bộ nhớ
  for (let j = 0; T.length < n - 1 && j < 400; j++) { const id = mem.length ? mem.shift() : 600 + j; if (!okc(botAt(id, o.lv).cls)) continue; if (!used.has(id)) { used.add(id); T.push(fit(botAt(id, o.lv))); } }
  const F = []; for (let i = 0; F.length < n && i < 400; i++) { const h = botFit(i < 20 ? 700 + en.id * 20 + i : 1000 + i, clamp(o.lv + Math.floor(rng(en.id * 91 + i + o.lv)() * 6) - 3, 1, 100), 1.12); if (okc(h.cls)) F.push(h); }   // bang địch trội hơn phe ta một chút
  begin(game, { kind: 'war', scene: 'ol_bangchien', T: T.slice(0, n - 1), F, en, t: 300, cd: 4, sc: [0, 0], me: { k: 0, c: 0, d: 0 } });
}
export class Flag { constructor(D, i) { this.D = D; this.i = i; [this.x, this.y] = WF[i]; this.own = 0; this.cap = 0; this.r = 175; }
  draw(g) { const im = lazy('ol_ky'), c = this.own > 0 ? 0 : this.own < 0 ? 1 : 2, t = performance.now() / 1000, col = ['110,170,255', '255,110,80', '235,230,215'][c]; g.save(); g.translate(this.x, this.y); g.save(); g.scale(1, 0.55); g.strokeStyle = `rgba(${col},0.35)`; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, this.r, 0, 7); g.stroke(); g.setLineDash([26, 18]); g.lineDashOffset = -t * 40; g.strokeStyle = `rgba(${col},0.95)`; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, this.r, 0, 7); g.stroke(); g.setLineDash([]); if (this.cap) { g.strokeStyle = this.cap > 0 ? '#7fb8ff' : '#ff7a5a'; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, this.r - 12, -1.571, -1.571 + 6.283 * Math.abs(this.cap)); g.stroke(); } g.restore();
    if (im) { const sw = Math.sin(t * 2 + this.i) * 0.025; g.transform(1, 0, sw, 1, 0, 0); g.drawImage(im, c * 256, 0, 256, 288, -92, -205, 184, 207); } g.restore(); } }
const WAR = {
  start(game, D) {
    const p = game.player; D.fl = [0, 1, 2].map(i => new Flag(D, i)); D.props = [...D.fl]; p.x = WB[0][0]; p.y = WB[0][1]; p.dir = 6; p.hp = p.maxHp; p.qi = p.maxQi; game.scene.snap && game.scene.snap(p);
    D.U = [...D.T.map((h, i) => ({ h, s: 0, i })), ...D.F.map((h, i) => ({ h, s: 1, i }))]; for (const u of D.U) this.put(game, D, u); banner(D, 'BANG CHIẾN', `${game.state.ol.bang.n}  ⚔  ${D.en.n}`, '#ffd76a', 3.4); lazy('ol_hieu'); bus.emit('sfx', 'boss');
  },
  put(game, D, u) { const [bx, by] = WB[u.s], a = u.i / 8 * 6.283, foe = u.s === 1; if (u.e) { const L = foe ? game.enemies : game.allies, k = L.indexOf(u.e); if (k >= 0) L.splice(k, 1); } u.e = putHero(game, u.h, bx + Math.cos(a) * 130, by + Math.sin(a) * 110, foe ? 'foe' : 'ally', { sight: 440, lite: true, dmgK: foe ? 1 : 0.7, invuln: 1.5, hold: Math.max(0, D.cd) }); u.e.sk = u.e.sk.filter(q => q.s.t !== 'buff' && q.s.t !== 'pbuff').slice(0, 4); u.gt = 0; u.rt = 0; },
  tick(game, D, dt, p) {
    if (D.cd > 0) { D.cd -= dt; if (D.cd <= 0) banner(D, 'XUẤT KÍCH!', 'Đứng trong vòng để chiếm linh kỳ', '#9fe6ff', 1.6); }
    D.t -= dt; const E = [], add = (x, s) => E.push([x, s]); if (!p.dead) add(p, 0); for (const u of D.U) if (u.e && !u.e.dead) add(u.e, u.s);
    for (const f of D.fl) { let n = [0, 0]; for (const [x, s] of E) if (Math.hypot(x.x - f.x, (x.y - f.y) * 1.8) < f.r) n[s]++; const v = Math.sign(n[0] - n[1]) * Math.min(3, Math.abs(n[0] - n[1])) * 0.22; if (n[0] && n[1] ? Math.abs(n[0] - n[1]) > 1 : n[0] || n[1]) f.cap = clamp(f.cap + v * dt, -1, 1); else if (!n[0] && !n[1]) f.cap += Math.sign(f.own - f.cap) * Math.min(Math.abs(f.own - f.cap), 0.12 * dt);
      const own = f.cap >= 1 ? 1 : f.cap <= -1 ? -1 : f.own > 0 && f.cap <= 0 ? 0 : f.own < 0 && f.cap >= 0 ? 0 : f.own; if (own !== f.own) { if (own) { this.feed(D, `${own > 0 ? 'Phe ta' : D.en.n} chiếm linh kỳ ${['Bắc', 'Trung', 'Nam'][f.i]}`, own > 0 ? '#9fd8ff' : '#ff9a8a'); bus.emit('sfx', own > 0 ? 'ding' : 'hurt'); if (own > 0 && !p.dead && Math.hypot(p.x - f.x, (p.y - f.y) * 1.8) < f.r) D.me.c++; } f.own = own; } if (f.own > 0) D.sc[0] += dt; if (f.own < 0) D.sc[1] += dt; }
    for (const u of D.U) { const e = u.e; if (e.dead) { u.rt += dt; if (u.rt > 6) this.put(game, D, u); continue; } u.gt -= dt; if (u.gt <= 0) { u.gt = rand(2.2, 4); let b = null, bs = 1e9; for (const f of D.fl) { const mine = u.s ? -f.own : f.own, sc = Math.hypot(f.x - e.x, f.y - e.y) / 900 + (mine > 0 ? 0.95 : 0) + Math.random() * 0.9 + (f.i === u.i % 3 ? -0.45 : 0); if (sc < bs) { bs = sc; b = f; } } e.goal = [b.x + rand(-90, 90), b.y + rand(-50, 50), 50]; } }
    if (p.dead) { if (!D.pd) { D.pd = 6; D.me.d++; D.sc[1] += 5; this.feed(D, 'Ngươi bị hạ', '#ff9a8a'); } D.pd -= dt; if (D.pd <= 0) { D.pd = 0; raise(game, 1); p.x = WB[0][0]; p.y = WB[0][1]; game.scene.snap && game.scene.snap(p); } }
    if (D.t <= 0 || D.sc[0] >= WMAX || D.sc[1] >= WMAX) this.end(game, D, D.sc[0] >= D.sc[1]);
  },
  feed(D, s, col) { D.feed.push({ s, col, t: performance.now() }); if (D.feed.length > 5) D.feed.shift(); },
  dead(game, D, e, src) { const foe = e.side === 'foe', me = src && src.isPlayer; D.sc[foe ? 0 : 1] += 5; if (me) D.me.k++; this.feed(D, `${me ? 'Ngươi' : src && src.h ? src.h.n : foe ? 'Phe ta' : D.en.n} hạ ${e.h.n}`, foe ? '#9fd8ff' : '#ff9a8a'); },
  end(game, D, win) {
    const o = game.state.ol, B = o.bang, me = D.me, k = win ? 1 : 0.4, mv = 1 + Math.min(0.5, me.k * 0.04 + me.c * 0.06); if (win) o.ach.war = (o.ach.war || 0) + 1; if (B) { B.war = B.war || { w: 0, l: 0 }; B.war[win ? 'w' : 'l']++; warPoint(o, win); } bus.emit('ol_war', win);
    const L = D.het ? reward(game, { gold: 1500 + o.lv * 300, cong: 20 }) : reward(game, { exp: 0.06 * k * mv, gold: (1500 + olMobGold(o.lv) * 45) * k * mv, stone: 10 * k * mv, cong: Math.round(60 * k * mv), bexp: win ? 120 : 45, fund: win ? 6000 : 2000, gems: win ? 1 : 0, gemL: 2, gear: win ? [3] : [], items: { thienhoa: win ? 8 : 3, khilinh: win ? 4 : 1 }, mats: o.lv >= 70 && win ? { huyentinh: 3 } : {} });
    if (!D.het) L.push(...big(game, 'war', win ? 1 : 0));
    finish(game, win, win ? 'BANG CHIẾN ĐẠI THẮNG' : 'BANG CHIẾN THẤT LỢI', `${Math.round(D.sc[0])} : ${Math.round(D.sc[1])} · hạ ${me.k} người · chiếm ${me.c} linh kỳ · bị hạ ${me.d} lần`, L);
  },
};

const MODE = { duel: DUEL, team: TEAM, tienlo: TIENLO, war: WAR };
// bộ công cụ cho các hoạt động dựng ở mô-đun khác (olthan.js)
export const instKit = () => ({ MODE, TABS, VIEW, LEFT, begin, go, finish, raise, banner, foes, spot, mob, putHero, mark, marksTick, bossTick, versus, head, thumb, mmss, lazy, MATN, ARENA });
export function instTick(game, dt) {
  const D = game._inst; if (!D) return; if (D.st !== game.state) { game._inst = null; return; } const sc = game.scene, p = game.player; if (!sc || sc.loading || !p) return;
  if (sc.id !== D.scene) { game._inst = null; ui.olRes = null; skTrim(game.state.ol.cls, game.state.ol.br || 'p'); toast('Đã rời hoạt động.', false); return; }
  if (D.ban) { D.ban.t += dt; if (D.ban.t > D.ban.T) D.ban = null; }
  if (!D.ready) { D.ready = true; game.enemies = game.enemies.filter(e => e.group !== 'ol'); D.spots = null; MODE[D.kind].start(game, D); return; }
  if (D.done) { game.enemies = game.enemies.filter(e => e.dead || e.isHero); for (const e of [...game.enemies, ...game.allies]) if (e.isHero) e.hold = 0.5; return; } MODE[D.kind].tick(game, D, dt, p); if (D.onHeroDead == null) D.onHeroDead = (e, src) => { if (MODE[D.kind].dead) MODE[D.kind].dead(game, D, e, src); };
}
// báo khi mở hoạt động mới · chấm đỏ khi còn càn quét miễn phí
const UNLOCK = { 10: 'Bang hội đã mở: lập bang hoặc xin vào bang (B)', 15: 'Chiếm Linh Mạch đã mở trong mục Hoạt động (V), nhóm Chiến trường', 20: 'Bang chiến và Công Sơn · Thủ Sơn đã mở trong mục Hoạt động (V)', 30: 'Đăng Tiên Lộ, Phó bản tổ đội và Đại Chiến Liên Server đã mở trong mục Hoạt động (V)', 50: 'Phó bản tổ đội mới: Long Uyên Băng Ngục', 70: 'Phó bản tổ đội mới: Cửu Thiên Thần Khuyết, có Đăng Tiên Phù' };
bus.on('ol_level', lv => { if (UNLOCK[lv]) note(UNLOCK[lv], [159, 230, 255]); });
globalThis.__olActHot = o => !!(o.tl && o.tl.best >= 5 && !actState(o).sweep);
globalThis.__olInstActors = () => { const g = G(), D = g && g._inst; return D ? D.props : []; };

// ---------- vẽ trên mặt đất ----------
globalThis.__olInstGround = g => {
  const game = G(), D = game && game._inst; if (!D || !D.ready) return; const t = performance.now() / 1000;
  if (MODE[D.kind].ground) MODE[D.kind].ground(g, game, D);
  for (const m of D.marks) drawMark(g, m, m.col || D.col || (D.P ? D.P.col : '255,90,60'));
  if (D.kind === 'tienlo') { const [cx, cy, rx, ry] = PF[D.i], up = D.ph === 'up'; g.save(); g.globalCompositeOperation = 'lighter';
    if (!up) for (const [y, s] of [[cy - ry * 0.97, 1], [cy + ry * 1.0, 0.8]]) { const gr = g.createLinearGradient(0, y - 90 * s, 0, y); gr.addColorStop(0, 'rgba(255,215,110,0)'); gr.addColorStop(1, `rgba(255,205,90,${0.5 + 0.14 * Math.sin(t * 4)})`); g.fillStyle = gr; g.fillRect(cx - 132, y - 90 * s, 264, 90 * s); g.fillStyle = 'rgba(255,245,200,0.9)'; g.fillRect(cx - 132, y - 3, 264, 4); for (let i = 0; i < 7; i++) { const u = (t * 0.6 + i * 0.37) % 1; g.fillStyle = `rgba(255,240,180,${1 - u})`; g.beginPath(); g.arc(cx - 118 + i * 39, y - u * 84 * s, 2.6, 0, 7); g.fill(); } }
    else if (D.i < 4) { const y0 = cy - ry * 0.8, y1 = PF[D.i + 1][1] + PF[D.i + 1][3] * 0.7; for (let i = 0; i < 6; i++) { const u = (t * 0.55 + i / 6) % 1, y = y0 + (y1 - y0) * u; g.strokeStyle = `rgba(255,232,150,${Math.sin(u * 3.14) * 0.95})`; g.lineWidth = 8; g.lineJoin = 'round'; g.beginPath(); g.moveTo(cx - 46, y + 26); g.lineTo(cx, y); g.lineTo(cx + 46, y + 26); g.stroke(); } }
    else { for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1; g.strokeStyle = `rgba(255,236,170,${1 - u})`; g.lineWidth = 5; g.beginPath(); g.ellipse(1024, 430, 60 + u * 170, (60 + u * 170) * 0.55, 0, 0, 7); g.stroke(); } const gr = g.createLinearGradient(0, -200, 0, 430); gr.addColorStop(0, 'rgba(255,240,190,0)'); gr.addColorStop(1, 'rgba(255,232,160,0.6)'); g.fillStyle = gr; g.beginPath(); g.moveTo(924, -200); g.lineTo(1124, -200); g.lineTo(1160, 430); g.lineTo(888, 430); g.fill(); }
    g.restore(); }
  if (D.kind === 'war') for (const s of [0, 1]) { const [x, y] = WB[s], c = s ^ (D.team || 0) ? '255,110,80' : '110,170,255'; g.save(); g.translate(x, y); g.scale(1, 0.55); const gr = g.createRadialGradient(0, 0, 30, 0, 0, 230); gr.addColorStop(0, `rgba(${c},0.05)`); gr.addColorStop(0.85, `rgba(${c},0.26)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 230, 0, 7); g.fill(); g.rotate(t * 0.4 * (s ? -1 : 1)); g.strokeStyle = `rgba(${c},0.8)`; g.lineWidth = 3; g.setLineDash([30, 16]); g.beginPath(); g.arc(0, 0, 195, 0, 7); g.stroke(); g.restore(); }
};
export function emblem(ctx, i, x, y, s) { const im = lazy('ol_hieu'); if (im) ctx.drawImage(im, i % 8 * 128, (i >> 3) * 128, 128, 128, x - s / 2, y - s / 2, s, s); else { ctx.fillStyle = '#7a5a2a'; ctx.beginPath(); ctx.arc(x, y, s * 0.45, 0, 7); ctx.fill(); } }

// ---------- giao diện trong phòng ----------
const mmss = t => `${Math.floor(Math.max(0, t) / 60)}:${String(Math.floor(Math.max(0, t) % 60)).padStart(2, '0')}`;
// lớp vẽ thẳng lên màn hình (không qua tấm giao diện): lời thoại của boss
export function instOver(ctx, game) { const D = game._inst; if (D && D.ready && MODE[D.kind].over && !ui.panel) MODE[D.kind].over(ctx, game, D); }
export function drawInstHud(ctx, game) {
  const D = game._inst; if (!D || !D.ready || !game.scene || game.scene.id !== D.scene) return; const p = game.player, cx = W / 2 + 95;
  const quit = (x, y) => { const ask = (D.ask || 0) > performance.now(); button(ctx, ask ? 'Bấm lại để rời' : 'Rời', x, y, ask ? 118 : 60, 28, () => { if (ask) instLeave(game); else D.ask = performance.now() + 2500; }, { size: 12 }); };
  if (D.kind === 'duel' && D.e) { const e = D.e, w = 300, y = 10; panel(ctx, cx - w / 2 - 20, y, w + 40, 60, { alpha: 0.85, col: '#ff8a6a' }); txt(ctx, `${e.h.n} · ${OL_CLASSES[e.h.cls].name} cấp ${e.h.lv}`, cx, y + 21, 14, '#ffb8a0', { align: 'center', bold: true }); gbar(ctx, cx - w / 2, y + 30, w, 16, e.hp / e.maxHp, '#ff8a6a', '#8a1a12', `${fmt(e.hp)} / ${fmt(e.maxHp)}`); txt(ctx, mmss(D.t), cx, y + 82, 17, D.t < 20 ? '#ff8a7a' : '#ffe9b0', { align: 'center', bold: true, stroke: 4 }); quit(cx + w / 2 + 30, y + 14);
    if (D.cd > 0) versus(ctx, game, D); }
  if (D.kind === 'team') { const n = foes(game).length, b = D.boss && !D.boss.dead ? D.boss : null; panel(ctx, cx - 190, 10, 380, 52, { alpha: 0.85 }); txt(ctx, `${D.P.name} · ${DIFF[D.df][0]}`, cx - 174, 31, 14, '#ffe28a', { bold: true }); txt(ctx, `Phòng ${D.r + 1}/3 · còn ${n} quái${D.al.length || D.phong ? ` · cứu dậy ${D.lives}` : ''}`, cx - 174, 50, 12, INK); quit(cx + 120, 22);
    D.al.forEach((e, i) => { const y = 156 + i * 46; ctx.fillStyle = 'rgba(12,8,6,0.66)'; ctx.beginPath(); ctx.roundRect(12, y, 196, 40, 8); ctx.fill(); portrait(ctx, e.h.cls, 32, y + 20, 34, 'diamond_ink'); txt(ctx, `${e.h.n} · ${e.h.lv}`, 54, y + 16, 12, e.dead ? '#ff8a7a' : INK, { bold: true, max: 148 }); gbar(ctx, 54, y + 23, 146, 9, e.hp / e.maxHp, '#8fe08a', '#2a6a34'); });
    if (b) { const w = 560, x = cx - w / 2, y = 72; panel(ctx, x - 12, y, w + 24, 50, { alpha: 0.82, col: '#ff6a5a' }); txt(ctx, b.olName, cx, y + 20, 15, '#ff9a8a', { align: 'center', bold: true }); gbar(ctx, x, y + 28, w, 14, b.hp / b.maxHp, '#ff7a5a', '#7a1410', `${Math.ceil(b.hp / b.maxHp * 100)}%`); }
    if (p.dead && D.rez != null) txt(ctx, `Đồng đội cứu dậy sau ${Math.ceil(D.rez)}…`, W / 2, H / 2 - 60, 26, '#9fe68a', { align: 'center', bold: true, stroke: 5 }); }
  if (D.kind === 'tienlo') { panel(ctx, cx - 180, 10, 360, 56, { alpha: 0.86 }); txt(ctx, `Đăng Tiên Lộ · Tầng ${D.f}`, cx - 164, 32, 16, '#ffe28a', { bold: true }); txt(ctx, D.ph === 'fight' ? `Còn ${foes(game).length} · ${mmss(D.t)} · kỷ lục ${game.state.ol.tl.best}` : D.ph === 'up' ? (D.i < 4 ? 'Đi theo ánh sáng lên đài kế tiếp ▲' : 'Bước vào cột sáng để lên tiếp ▲') : 'Chuẩn bị…', cx - 164, 53, 12.5, D.ph === 'up' ? '#9fe68a' : D.t < 20 ? '#ff8a7a' : INK); quit(cx + 104, 24); if (D.flash > 0) { ctx.fillStyle = `rgba(255,246,214,${Math.min(1, D.flash)})`; ctx.fillRect(0, 0, W, H); } }
  if (D.kind === 'war') { const B = D.ta ? { n: D.ta.n, em: D.ta.e } : game.state.ol.bang || { n: 'Phe ta', em: 0 }, w = 520; panel(ctx, cx - w / 2, 8, w, 66, { alpha: 0.88 }); emblem(ctx, B.em || 0, cx - w / 2 + 36, 41, 52); emblem(ctx, D.en.e, cx + w / 2 - 36, 41, 52); txt(ctx, B.n, cx - w / 2 + 68, 30, 13, '#9fd8ff', { bold: true, max: 120 }); txt(ctx, D.en.n, cx + w / 2 - 68, 30, 13, '#ff9a8a', { bold: true, align: 'right', max: 120 }); txt(ctx, String(Math.floor(D.sc[0])), cx - 74, 46, 26, '#9fd8ff', { align: 'center', bold: true, stroke: 4 }); txt(ctx, String(Math.floor(D.sc[1])), cx + 74, 46, 26, '#ff9a8a', { align: 'center', bold: true, stroke: 4 }); txt(ctx, mmss(D.t), cx, 34, 17, D.t < 30 ? '#ff8a7a' : '#ffe9b0', { align: 'center', bold: true });
    gbar(ctx, cx - w / 2 + 68, 54, 122, 8, D.sc[0] / WMAX, '#9fd0ff', '#2a5aa0'); gbar(ctx, cx + w / 2 - 190, 54, 122, 8, D.sc[1] / WMAX, '#ff9a80', '#8a2a1a'); (D.fl || []).forEach((f, i) => { const x = cx + (i - 1) * 24, c = f.own > 0 ? '#7fb8ff' : f.own < 0 ? '#ff7a5a' : '#d8d0c0'; ctx.fillStyle = c; ctx.strokeStyle = '#1a0e06'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x - 5, 44); ctx.lineTo(x + 8, 49); ctx.lineTo(x - 5, 54); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillRect(x - 7, 43, 2, 18); }); quit(cx + w / 2 - 66, 78);
    const now = performance.now(); D.feed.filter(f => now - f.t < 7000).forEach((f, i) => txt(ctx, f.s, 16, 176 + i * 20, 13, f.col, { bold: true, stroke: 3, max: 330 })); txt(ctx, `Hạ ${D.me.k} · Kỳ ${D.me.c} · Ngã ${D.me.d}`, cx, 92, 13, '#ffe9b0', { align: 'center', bold: true, stroke: 3 }); if (p.dead) txt(ctx, `Hồi sinh sau ${Math.ceil(D.pd || 0)}…`, W / 2, H / 2 - 60, 26, '#ffb08a', { align: 'center', bold: true, stroke: 5 }); }
  if (MODE[D.kind].hud) MODE[D.kind].hud(ctx, game, D, { cx, quit });
  const b = D.ban; if (b && !((D.kind === 'duel' || D.vs) && D.cd > 0)) { const a = Math.min(1, b.t * 5, (b.T - b.t) * 3), s = 1 + Math.max(0, 0.18 - b.t) * 2.5, y = 232; ctx.save(); ctx.globalAlpha = Math.max(0, a); const g = ctx.createLinearGradient(W / 2 - 420, 0, W / 2 + 420, 0); g.addColorStop(0, 'rgba(10,6,4,0)'); g.addColorStop(0.5, 'rgba(10,6,4,0.72)'); g.addColorStop(1, 'rgba(10,6,4,0)'); ctx.fillStyle = g; ctx.fillRect(W / 2 - 420, y - 48, 840, b.s2 ? 96 : 66); ctx.translate(W / 2, y); ctx.scale(s, s); txt(ctx, b.s1, 0, 4, 42, b.col, { align: 'center', bold: true, stroke: 7 }); if (b.s2) txt(ctx, b.s2, 0, 34, 16, '#fff3d8', { align: 'center', bold: true, stroke: 4, max: 700 }); ctx.restore(); }
}
// màn đối đầu trước trận: hai chân dung trượt vào, chữ ⚔, đếm ngược
function versus(ctx, game, D) {
  const o = game.state.ol, t = 3.6 - D.cd, k = 1 - Math.pow(1 - Math.min(1, t / 0.5), 3), out = D.cd < 0.35 ? D.cd / 0.35 : 1, y = 250, me = OL_CLASSES[o.cls], op = OL_CLASSES[D.h.cls]; ctx.save(); ctx.globalAlpha = out; ctx.fillStyle = 'rgba(8,5,8,0.5)'; ctx.fillRect(0, y - 130, W, 290);
  for (const s of [-1, 1]) { const C = s < 0 ? me : op, x = W / 2 + s * (300 + (1 - k) * 700), g = ctx.createLinearGradient(x - 330, 0, x + 330, 0), c = C.col.join(','); g.addColorStop(s < 0 ? 0 : 1, `rgba(${c},0.75)`); g.addColorStop(s < 0 ? 1 : 0, `rgba(${c},0)`); ctx.fillStyle = g; ctx.fillRect(x - 330, y - 90, 660, 200); portrait(ctx, s < 0 ? o.cls : D.h.cls, x - s * -120, y + 6, 190, 'diamond_ink'); txt(ctx, s < 0 ? o.nm || C.who : D.h.n, x - s * 70, y - 24, 28, '#fff6e2', { align: 'center', bold: true, stroke: 6, max: 300 }); txt(ctx, `${C.name} · cấp ${s < 0 ? o.lv : D.h.lv}`, x - s * 70, y + 8, 16, `rgb(${c})`, { align: 'center', bold: true, stroke: 4 }); txt(ctx, `Lực chiến ${fmt(s < 0 ? powerOf(olStats(game.state, game.player)) : D.h.pw)}`, x - s * 70, y + 36, 15, '#ffd76a', { align: 'center', bold: true, stroke: 4 }); }
  txt(ctx, 'VS', W / 2, y + 26, 74, '#ffd76a', { align: 'center', bold: true, stroke: 10 }); if (D.cd < 3) { const q = D.cd % 1; ctx.globalAlpha = out * Math.min(1, q * 2.4); txt(ctx, String(Math.ceil(D.cd)), W / 2, y + 140, 70 + (1 - q) * 26, '#fff', { align: 'center', bold: true, stroke: 9 }); } ctx.restore();
}
// ---------- bảng kết quả ----------
export function drawResPanel(ctx, game) {
  const R = ui.olRes; if (!R || !game._inst) { ui.panel = null; return; } const L = R.lines || [], cols = L.length > 7 ? 2 : 1, rows = Math.ceil(L.length / cols), w = 660, h = 250 + rows * 27, x = W / 2 - w / 2, y = H / 2 - h / 2, t = (performance.now() - R.t) / 1000; ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H);
  if (R.win) { ctx.save(); ctx.translate(W / 2, y + 60); ctx.rotate(t * 0.15); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); const g = ctx.createLinearGradient(0, 0, 0, -330); g.addColorStop(0, 'rgba(255,215,120,0.28)'); g.addColorStop(1, 'rgba(255,215,120,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-34, -330); ctx.lineTo(34, -330); ctx.fill(); } ctx.restore(); }
  panel(ctx, x, y, w, h, { alpha: 0.97, col: R.win ? '#ffd76a' : '#8a7a78' }); txt(ctx, R.title, W / 2, y + 62, 38, R.win ? '#ffd76a' : '#c9b8b0', { align: 'center', bold: true, stroke: 6 }); txt(ctx, R.sub, W / 2, y + 92, 14.5, INK, { align: 'center', max: w - 50 });
  if (L.length) txt(ctx, 'Phần thưởng', W / 2, y + 128, 15, GOLD, { align: 'center', bold: true }); else txt(ctx, 'Không có phần thưởng lần này', W / 2, y + 140, 14, DIM, { align: 'center' });
  L.forEach(([s, c], i) => { const q = Math.min(1, Math.max(0, t * 6 - i * 0.6)), cx = cols === 1 ? W / 2 : x + w * (i % 2 ? 0.74 : 0.26); ctx.save(); ctx.globalAlpha = q; txt(ctx, s, cx, y + 158 + Math.floor(i / cols) * 27, 16, c, { align: 'center', bold: true, max: cols === 1 ? w - 40 : w / 2 - 20 }); ctx.restore(); });
  const by = y + h - 60; if (R.again) button(ctx, R.again[0], W / 2 - 190, by, 180, 42, R.again[1], { size: 16 }); button(ctx, 'Về thành', R.again ? W / 2 + 10 : W / 2 - 90, by, 180, 42, () => instLeave(game), { size: 16, primary: true });
}

// ============================================================ BẢNG HOẠT ĐỘNG (V)
const TABS = [['wb', 'Boss thế giới', 4], ['tienlo', 'Đăng Tiên Lộ', 9], ['boss', 'Boss phòng', 1], ['team', 'Phó bản tổ đội', 3], ['duel', 'Luận Võ', 5], ['war', 'Bang chiến', 2], ['solo', 'Ải Thử Luyện', 0]], LEFT = {};   // olthan.js thêm: thần minh, tâm ma
const GRP = { vdai: 0, lm: 1, lien: 2, son: 3, war: 4, duel: 5 };   // nhóm Chiến trường (người đánh người), còn lại là nhóm Luyện công
export const openAct = tab => () => { ui.actTab = tab; ui.panel = 'olact'; };
const thumb = (ctx, i, x, y, w, h, a = 1) => { if (typeof i === 'string') { ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.clip(); ctx.fillStyle = '#1a1420'; ctx.fillRect(x, y, w, h); ctx.globalAlpha = a; cover(ctx, i, x, y, w, h); ctx.restore(); return; } const n2 = i >= 100, tg = lazy(i >= 200 ? 'olu_tg3' : n2 ? 'olu_tg2' : 'ol_tg'); if (n2) i -= i >= 200 ? 200 : 100; ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.clip(); ctx.fillStyle = '#1a1420'; ctx.fillRect(x, y, w, h); if (tg) { ctx.globalAlpha = a; const s = Math.max(w / 226, h / 142), sw = w / s, sh = h / s; const q = n2 ? 2 : 1; ctx.drawImage(tg, (i % 5 * 250 + 125 - sw / 2) * q, ((i / 5 | 0) * 166 + 83 - sh / 2) * q, sw * q, sh * q, x, y, w, h); } ctx.restore(); };
// bảng xếp hạng Đăng Tiên Lộ: đạo hữu máy leo thêm theo ngày
export function ladder(o) { if (!OL_BOT) return o.tl.best ? [{ n: 'Ngươi', f: o.tl.best, me: true }] : []; const d = Math.floor(Date.now() / 864e5), L = []; for (let i = 1; i <= 40; i++) { const r = rng(i * 577 + 3), lv = clamp(34 + Math.floor(r() * 62) + (d - 20800) * 0.02, 30, 100), h = heroOf(i, lv); L.push({ n: h.n, f: clamp(Math.round((h.lv - 28) * 1.18 + r() * 10 + (d % 40) * r() * 0.3), 3, 98), h }); } if (o.tl.best) L.push({ n: 'Ngươi', f: o.tl.best, me: true }); return L.sort((a, b) => b.f - a.f || (a.me ? -1 : 0)); }
// bot để chủ game tự thử một mình: chỉ có trên máy này, mặc định tắt (olcfg.js coBot)
try { globalThis.__olBotThu = localStorage.getItem('tld_bot') === '1' ? 1 : 0; } catch (e) { globalThis.__olBotThu = 0; }
function batBot() { const on = globalThis.__olBotThu ? 0 : 1; globalThis.__olBotThu = on; try { localStorage.setItem('tld_bot', String(on)); } catch (e) { /* không ghi được thì chỉ có tác dụng tới lúc tải lại trang */ } toast(on ? 'Đã bật bot trên máy này để tự thử các trận một mình. Người chơi khác không thấy.' : 'Đã tắt bot trên máy này.', !!on); }
let LD = null, LDK = '';
export function drawActPanel(ctx, game) {
  const o = game.state.ol, A = actState(o), w = 1150, h = 650, x = W / 2 - w / 2, y = H / 2 - h / 2, tab = ui.actTab || 'lich', rx = x + 236, rw = w - 256; ctx.fillStyle = 'rgba(0,0,0,0.62)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.97 }); txt(ctx, 'Hoạt Động', x + 118, y + 40, 24, GOLD, { align: 'center', bold: true });
  const left = { tienlo: `tầng ${o.tl.best}/100`, team: `${DAILY.team - A.team} lượt`, duel: `${rankOf(o.lvd)[1]} · ${o.lvd}`, war: `${DAILY.war - A.war} lượt`, solo: '2 lượt/ngày', wb: `${wbList(o).filter(b => !b.left).length}/5 Yêu Đế đang giáng thế`, boss: 'mỗi con 3 lượt/ngày' };
  if (thuDuoc()) { button(ctx, '↻ Đặt lại tất cả', x + 16, y + h - 50, 112, 38, () => askReset(game, 'all'), { size: 12.5 }); button(ctx, coBot() ? 'Bot thử: bật' : 'Bot thử: tắt', x + 134, y + h - 50, 86, 38, batBot, { size: 12.5, primary: coBot() }); }
  for (const k in LEFT) left[k] = LEFT[k](o, A);
  const ct = tab in GRP, TL = TABS.filter(q => (q[0] in GRP) === ct); if (ct) TL.sort((a, b) => GRP[a[0]] - GRP[b[0]]); [['Hoạt động', 'lich'], ['Chiến trường', o.lv >= 60 ? 'vdai' : 'lm']].forEach(([s, id], i) => button(ctx, s, x + 16 + i * 104, y + 52, 100, 34, () => { if (ct !== !!i) ui.actTab = id; }, { size: 14, primary: ct === !!i }));
  const RH = Math.min(ct ? 92 : 60, (h - 150) / TL.length), th = RH - 4; TL.forEach(([id, nm, ic], i) => { const ty = y + 92 + i * RH, on = id === tab; thumb(ctx, ic, x + 16, ty, 204, th, on ? 1 : 0.5); const g = ctx.createLinearGradient(0, ty + 2, 0, ty + th); g.addColorStop(0, 'rgba(8,5,4,0.1)'); g.addColorStop(1, 'rgba(8,5,4,0.92)'); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x + 16, ty, 204, th, 10); ctx.fill(); ctx.strokeStyle = on ? '#ffd76a' : 'rgba(217,181,106,0.35)'; ctx.lineWidth = on ? 3 : 1; ctx.stroke(); txt(ctx, nm, x + 28, ty + th * 0.5, 16, on ? '#ffe9a0' : INK, { bold: true, stroke: 4, max: 184 }); txt(ctx, left[id] || '', x + 28, ty + th - 7, 12.5, '#bfe8c0', { stroke: 3, max: 186 }); ui.buttons.push({ x: x + 16, y: ty, w: 204, h: RH - 1, onClick: () => { ui.actTab = id; } }); });
  VIEW[tab](ctx, game, o, A, rx, y + 20, rw, h - 40); button(ctx, '✕', x + w - 46, y + 12, 34, 30, () => { ui.panel = null; }, { size: 14 });
}
const head = (ctx, x, y, w, s, sub) => { txt(ctx, s, x, y + 24, 23, '#ffe28a', { bold: true }); txt(ctx, sub, x, y + 48, 13, DIM, { max: w - 60 }); };
const VIEW = {
  wb(ctx, game, o, A, x, y, w, h) { drawWbTab(ctx, game, x, y, w, h); },
  boss(ctx, game, o, A, x, y, w, h) { txt(ctx, 'Boss trong phòng', x, y + 24, 23, '#ffe28a', { bold: true }); drawBossTab(ctx, game, x, y + 34, w - 4, h - 34); },
  tienlo(ctx, game, o, A, x, y, w, h) {
    head(ctx, x, y, w, 'Đăng Tiên Lộ · 100 tầng', 'Mỗi lượt leo 5 đài nối tiếp. Vượt tầng mới nhận thưởng một lần; ngã xuống thì dừng, không mất gì. Mở từ cấp 30, không giới hạn lượt.'); const n = Math.min(TL_MAX, o.tl.best + 1), R = tlReward(n), n5 = Math.min(100, Math.ceil(n / 5) * 5), R5 = tlReward(n5), tx = r => [r.exp && `${olXpPt(r.exp, o.lv)} kinh nghiệm`, `${fmt(r.gold)} bạc`, `${r.stone} đá`, ...Object.entries(r.mats || {}).filter(q => q[1]).map(q => `${q[1]} ${MATN[q[0]]}`), ...(r.gear || []).map(q => `đồ ${OG_Q[q].name} phẩm`), r.gems && 'ngọc'].filter(Boolean).join(' · ');
    ctx.fillStyle = 'rgba(255,255,255,0.045)'; ctx.beginPath(); ctx.roundRect(x, y + 64, 520, 236, 10); ctx.fill(); txt(ctx, `Kỷ lục: tầng ${o.tl.best}`, x + 18, y + 98, 21, '#9fe68a', { bold: true }); txt(ctx, `Tầng kế ${n} · quái cấp ${tlLevel(n)}`, x + 18, y + 128, 15, INK, { bold: true }); txt(ctx, tx(R), x + 18, y + 150, 13, '#ffe9b0', { max: 484 }); txt(ctx, `Mốc tầng ${n5}`, x + 18, y + 180, 15, INK, { bold: true }); txt(ctx, tx(R5), x + 18, y + 202, 13, '#ffcf6a', { max: 484 }); txt(ctx, 'Từ tầng 30, mỗi 5 tầng cho 1 Đăng Tiên Phù (cần 3 để đăng tiên ở cấp 90).', x + 18, y + 226, 12.5, '#ffb890', { max: 484 });
    const ok = o.lv >= TL_LV; button(ctx, ok ? `Leo từ tầng ${o.tl.best >= TL_MAX ? 96 : o.tl.best - o.tl.best % 5 + 1}` : `Cần cấp ${TL_LV}`, x + 18, y + 244, 250, 44, () => tienloStart(game), { size: 17, primary: ok }); button(ctx, A.sweep ? 'Đã càn quét hôm nay' : 'Càn quét (1 lần/ngày)', x + 280, y + 244, 222, 44, () => sweep(game), { size: 14 });
    txt(ctx, 'Danh hiệu trên đường', x, y + 332, 15, GOLD, { bold: true }); ['tienlo20', 'tienlo50', 'tienlo100'].forEach((id, i) => { const got = TB[id].ok(o); ctx.save(); if (!got) ctx.globalAlpha = 0.5; drawPlaque(ctx, TB[id], x + 92 + i * 176, y + 392, 0.44, i * 9, !got); ctx.restore(); txt(ctx, `Tầng ${[20, 50, 100][i]}`, x + 92 + i * 176, y + 446, 13, got ? '#9fe68a' : DIM, { align: 'center' }); });
    ['Tầng 1–3: quái thường và tinh anh · tầng 4: Thủ Lộ Nhân (cao thủ biết dùng đủ chiêu) · tầng 5: boss.', 'Vượt mỗi tầng hồi 25% khí huyết, 30% chân khí. Bước theo ánh sáng để lên đài kế tiếp.'].forEach((s, i) => txt(ctx, s, x, y + 488 + i * 24, 13, INK, { max: 520 }));
    const TH = globalThis.__olBangThat ? globalThis.__olBangThat(o, 'tl') : null, k = today() + o.tl.best; if (TH) { LDK = ''; LD = TH.map(q => ({ n: q.me ? 'Ngươi' : q.n, f: q.v, me: q.me, that: 1 })); } else if (LDK !== k) { LDK = k; LD = ladder(o); } const lx = x + 544, lw = w - 544; ctx.fillStyle = 'rgba(255,255,255,0.045)'; ctx.beginPath(); ctx.roundRect(lx, y + 64, lw, h - 74, 10); ctx.fill(); txt(ctx, 'Bảng xếp hạng', lx + lw / 2, y + 92, 17, GOLD, { align: 'center', bold: true }); txt(ctx, TH ? 'người chơi cả server' : OL_BOT ? 'đạo hữu do máy điều khiển' : 'chưa nối được server', lx + lw / 2, y + 110, 11, DIM, { align: 'center' }); if (!LD.length) txt(ctx, 'Chưa có ai vượt tầng nào.', lx + lw / 2, y + 150, 14.5, INK, { align: 'center', max: lw - 30 });
    const me = LD.findIndex(q => q.me), S = LD.slice(0, 13).map((q, i) => [q, i]); if (me > 12) S[12] = [LD[me], me]; S.forEach(([q, i], j) => { const ry = y + 122 + j * 34; ctx.fillStyle = q.me ? 'rgba(255,215,120,0.2)' : j % 2 ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.055)'; ctx.fillRect(lx + 8, ry, lw - 16, 31); txt(ctx, String(i + 1), lx + 30, ry + 21, 15, ['#ffd76a', '#dfe6f2', '#e0a06a'][i] || DIM, { align: 'center', bold: true }); txt(ctx, q.n, lx + 54, ry + 21, 14, q.me ? '#ffe9a0' : INK, { bold: q.me, max: 170 }); txt(ctx, `tầng ${q.f}`, lx + lw - 20, ry + 21, 14, '#9fe6ff', { align: 'right', bold: true }); if (!q.me && q.h) ui.buttons.push({ x: lx + 8, y: ry, w: lw - 16, h: 31, onClick: () => inspectBot(q.h) }); });
  },
  team(ctx, game, o, A, x, y, w, h) {
    head(ctx, x, y, w, `Phó bản tổ đội · còn ${DAILY.team - A.team}/${DAILY.team} lượt hôm nay`, coBot() ? 'Đi cùng bạn bè trong tổ đội (tới 5 người) hoặc 3 đạo hữu máy. Ba phòng nối tiếp, phòng cuối có boss. Ngã xuống được cứu 2 lần.' : 'Đi cùng bạn bè trong tổ đội (tới 5 người) hoặc vào một mình, càng ít người quái càng ít máu. Có đồng đội thì ngã xuống được cứu 2 lần.'); const df = ui.pbDf || 0, sel = ui.pbSel ?? Math.max(0, PB.filter(P => o.lv >= P.lv).length - 1);
    PB.forEach((P, i) => { const cx = x + i * 298, cy = y + 64, on = i === sel, lock = o.lv < P.lv; thumb(ctx, P.ic, cx, cy, 286, 160, lock ? 0.35 : on ? 1 : 0.7); const g = ctx.createLinearGradient(0, cy + 60, 0, cy + 160); g.addColorStop(0, 'rgba(8,5,4,0)'); g.addColorStop(1, 'rgba(8,5,4,0.92)'); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(cx, cy, 286, 160, 10); ctx.fill(); ctx.strokeStyle = on ? '#ffd76a' : 'rgba(217,181,106,0.4)'; ctx.lineWidth = on ? 3 : 1; ctx.stroke(); txt(ctx, P.name, cx + 14, cy + 128, 18, on ? '#ffe9a0' : INK, { bold: true, stroke: 4 }); txt(ctx, lock ? `🔒 cấp ${P.lv}` : `từ cấp ${P.lv} · đã vượt: ${(o.pb[P.id] || 0) ? DIFF[(o.pb[P.id] || 1) - 1][0] : 'chưa'}`, cx + 14, cy + 148, 12, lock ? '#ff9a7a' : '#bfe8c0', { stroke: 3 }); ui.buttons.push({ x: cx, y: cy, w: 286, h: 160, onClick: () => { ui.pbSel = i; } }); });
    const P = PB[sel], b = (P.boss || OL_MAPS[P.rooms[2].replace(/_boss$/, '')].boss || olBossOf(P.lv))[1], y1 = y + 252; txt(ctx, P.desc, x, y1, 14, INK, { max: w }); txt(ctx, `Boss: ${b} · nguyên liệu: ${P.mats.map(m => MATN[m]).join(', ')} · thêm trang bị, ngọc, Thí Luyện Lệnh`, x, y1 + 24, 13, '#ffe9b0', { max: w });
    txt(ctx, 'Độ khó', x, y1 + 60, 15, GOLD, { bold: true }); DIFF.forEach(([nm, hp, at, rw], i) => { const op = i <= (o.pb[P.id] || 0); button(ctx, nm + (op ? '' : ' 🔒'), x + 80 + i * 146, y1 + 40, 136, 32, () => { if (op) ui.pbDf = i; else toast(`Vượt độ khó ${DIFF[i - 1][0]} trước.`, false); }, { size: 14, primary: df === i }); }); txt(ctx, `quái ×${DIFF[df][1]} máu, ×${DIFF[df][2]} công · thưởng ×${DIFF[df][3]}`, x + 530, y1 + 61, 13, DIM);
    const RT = globalThis.__olDoiThat ? globalThis.__olDoiThat() : [], T = RT.length ? RT : teamOf(game), pit = RT.length > 3 ? 178 : 222; txt(ctx, RT.length ? `Tổ đội người thật (${RT.length + 1}/5) · bấm vào là mời cả đội, ai cũng nhận thưởng riêng` : coBot() ? `Tổ đội (${T.length + 1}/4)` : 'Đang đi một mình · lập tổ đội với bạn thì bấm vào là mời cả đội', x, y1 + 104, 15, RT.length ? '#9fe68a' : GOLD, { bold: true }); const card = (i, h, me) => { const cx = x + i * pit, cy = y1 + 116; ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(cx, cy, pit - 10, 92, 10); ctx.fill(); if (!h) { ctx.strokeStyle = 'rgba(217,181,106,0.35)'; ctx.setLineDash([5, 5]); ctx.stroke(); ctx.setLineDash([]); txt(ctx, 'còn trống', cx + pit / 2 - 5, cy + 51, 13, DIM, { align: 'center' }); return; } portrait(ctx, h.cls, cx + 40, cy + 46, 66, 'diamond_ink'); txt(ctx, h.n, cx + 78, cy + 30, 14, me ? '#ffe9a0' : h.that ? '#9fe68a' : INK, { bold: true, max: pit - 96 }); txt(ctx, `${OL_CLASSES[h.cls].name} · ${h.lv}`, cx + 78, cy + 49, 12, `rgb(${OL_CLASSES[h.cls].col.join(',')})`, { max: pit - 96 }); if (h.that) return button(ctx, 'Xem', cx + 78, cy + 58, 70, 24, () => globalThis.__olXemThat && globalThis.__olXemThat(h.id), { size: 11 }); if (!me) button(ctx, 'Mời ra', cx + 78, cy + 58, 62, 24, () => teamToggle(game, h), { size: 11 }); if (!me) button(ctx, 'Xem', cx + 146, cy + 58, 54, 24, () => inspectBot(h), { size: 11 }); };
    card(0, { n: o.nm || OL_CLASSES[o.cls].who, cls: o.cls, lv: o.lv }, true); for (let i = 0; i < Math.max(3, RT.length); i++) card(i + 1, T[i]);
    if (!RT.length) button(ctx, coBot() ? 'Ghép đội nhanh' : 'Mời bạn vào đội', x, y + h - 56, 180, 42, () => { if (!coBot()) return globalThis.__olMoBan && globalThis.__olMoBan('ng'); autoTeam(game); save(game.state); }, { size: 15 }); button(ctx, `Vào ${P.name}`, x + w - 320, y + h - 60, 320, 48, () => teamStart(game, P, df), { size: 17, primary: o.lv >= P.lv && A.team < DAILY.team && (T.length > 0 || !coBot()) });
  },
  duel(ctx, game, o, A, x, y, w, h) {
    const rk = rankOf(o.lvd), nx = RANKS.find(r => r[0] > o.lvd); head(ctx, x, y, w, 'Luận Võ · tỉ thí 1 chọi 1', coBot() ? 'Đối thủ do máy điều khiển, sức xấp xỉ ngươi. 3 phút mỗi trận, thuốc và hồi máu của hai bên còn một nửa. Thắng lấy tiền cược của đối thủ, thua mất tiền cược; ngoài ra không có thưởng.' : 'Thách đấu người chơi đang trên mạng. 3 phút mỗi trận, thuốc và hồi máu của hai bên còn một nửa. Hai bên cùng đặt cược, người thắng lấy hết, hòa thì ai lấy lại phần người nấy.');
    ctx.fillStyle = 'rgba(255,255,255,0.045)'; ctx.beginPath(); ctx.roundRect(x, y + 64, w, 84, 10); ctx.fill(); txt(ctx, rk[1], x + 24, y + 104, 30, rk[2], { bold: true, stroke: 4 }); txt(ctx, `${o.lvd} điểm · đã thắng ${o.ach.duel || 0} trận`, x + 24, y + 130, 14, INK); if (nx) { gbar(ctx, x + 330, y + 98, 380, 16, (o.lvd - rk[0]) / (nx[0] - rk[0]), '#ffe28a', '#a86a1a'); txt(ctx, `còn ${nx[0] - o.lvd} điểm lên hạng ${nx[1]}`, x + 520, y + 134, 13, nx[2], { align: 'center' }); }
    if (coBot()) { const B = globalThis.__olDoiThat ? globalThis.__olDoiThat() : []; if (B.length) B.slice(0, 2).forEach((q, i) => button(ctx, `Đấu với ${q.n.length > 11 ? q.n.slice(0, 10) + '…' : q.n}`, x + w - 182, y + 68 + i * 38, 172, 34, () => { ui.panel = null; globalThis.__olThachDau(game, q.id); }, { size: 13.5, primary: true })); else txt(ctx, 'Có bạn trong tổ đội thì thách đấu ở đây', x + w - 14, y + 84, 12.5, DIM, { align: 'right', max: 260 }); }
    if (!ui.duelL || ui.duelK !== o.lv) { ui.duelK = o.lv; ui.duelL = Array.from({ length: 5 }, () => 1 + Math.floor(Math.random() * 90)); } const my = powerOf(olStats(game.state, game.player));
    { const bet = betOf(o), by = y + 154; ctx.fillStyle = 'rgba(255,215,120,0.08)'; ctx.beginPath(); ctx.roundRect(x, by, w, 46, 10); ctx.fill(); cell(ctx, 'olu_moi', 4, 3, 9, x + 26, by + 23, 44); txt(ctx, 'Tiền cược', x + 54, by + 29, 16, '#ffe9b0', { bold: true }); button(ctx, '−', x + 142, by + 6, 34, 34, () => { o.cuoc = clamp(bet - (bet > 10000 ? 5000 : 1000), ...BET); }, { size: 18 }); txt(ctx, fmt(bet), x + 232, by + 31, 20, o.gold >= bet ? '#ffd76a' : '#ff9a7a', { align: 'center', bold: true }); button(ctx, '+', x + 288, by + 6, 34, 34, () => { o.cuoc = clamp(bet + (bet >= 10000 ? 5000 : 1000), ...BET); }, { size: 18 });
      BETS.forEach((v, i) => button(ctx, v / 1000 + 'k', x + 334 + i * 62, by + 6, 57, 34, () => { o.cuoc = v; }, { size: 14.5, primary: bet === v })); txt(ctx, `thắng +${fmt(bet)} · thua mất cược`, x + w - 14, by + 29, 13, DIM, { align: 'right', max: w - 726 }); }
    if (!coBot()) return globalThis.__olDuelThat(ctx, game, x, y + 206, w, h - 206, my);   // người chơi thật đang trên mạng (oltithi.js)
    ui.duelL.slice(0, 5).forEach((id, i) => { const b = typeof id === 'object' ? id : botAt(id, o.lv), cy = y + 206 + i * 72, C = OL_CLASSES[b.cls], d = b.pw / my; ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(x, cy, w, 67, 10); ctx.fill(); portrait(ctx, b.cls, x + 44, cy + 34, 58, 'diamond_ink'); txt(ctx, b.n, x + 88, cy + 30, 17, INK, { bold: true, max: 200 }); txt(ctx, `${C.name} · cấp ${b.lv} · ${b.br === 'm' ? 'ma đạo' : 'chính đạo'}${b.bang ? ' · ' + b.bang.n : ''}`, x + 88, cy + 53, 12.5, `rgb(${C.col.join(',')})`, { max: 330 }); if (b.ti) drawPlaque(ctx, b.ti, x + 480, cy + 34, 0.4, b.id); txt(ctx, `Lực chiến ${fmt(b.pw)}`, x + 570, cy + 32, 13.5, '#ffd76a', { bold: true }); txt(ctx, d < 0.85 ? 'dễ' : d < 1.1 ? 'ngang sức' : d < 1.35 ? 'khó' : 'rất khó', x + 570, cy + 52, 12.5, d < 0.85 ? '#9fe68a' : d < 1.1 ? '#ffe28a' : '#ff9a7a'); button(ctx, 'Xem', x + w - 198, cy + 20, 70, 32, () => inspectBot(b), { size: 13 }); button(ctx, 'Thách đấu', x + w - 122, cy + 18, 112, 36, () => duelStart(game, b), { size: 14, primary: true }); });
    button(ctx, '↻ Đổi đối thủ', x, y + h - 38, 170, 36, () => { ui.duelL = null; }, { size: 14 });
  },
  war(ctx, game, o, A, x, y, w, h) {
    const B = o.bang; head(ctx, x, y, w, `Bang chiến · còn ${DAILY.war - A.war}/${DAILY.war} trận hôm nay`, `Hai bang đấu nhau trên Lưỡng Nghi Chiến Trường, ${coBot() ? `mỗi bên ${warN()} người, có người thật đi cùng thì 10` : 'thành viên hai bang đang trên mạng đều được mời vào'}. Giữ 3 linh kỳ để ghi điểm mỗi giây, hạ một người +5. Tới 500 điểm hoặc hết 5 phút.`); if (!B) { txt(ctx, 'Ngươi chưa có bang hội.', x + w / 2, y + 220, 20, '#ffb08a', { align: 'center', bold: true }); button(ctx, 'Lập bang hoặc xin vào bang', x + w / 2 - 150, y + 244, 300, 46, () => { ui.panel = 'olclan'; }, { size: 16, primary: true }); return; }
    ctx.fillStyle = 'rgba(255,255,255,0.045)'; ctx.beginPath(); ctx.roundRect(x, y + 64, w, 78, 10); ctx.fill(); emblem(ctx, B.em, x + 46, y + 103, 62); txt(ctx, B.n, x + 90, y + 98, 19, '#9fe68a', { bold: true }); txt(ctx, `Cấp ${B.lv} · thắng ${(B.war || {}).w || 0} · bại ${(B.war || {}).l || 0}`, x + 90, y + 122, 13, INK); const KH = globalThis.__olBangKhac ? globalThis.__olBangKhac(o).slice(0, coBot() ? 6 : 8) : []; txt(ctx, !coBot() ? 'Chọn bang đối địch trong các bang đang có người trên mạng:' : KH.length ? 'Bang của người chơi thật đang trên mạng xếp trước, còn lại do máy điều khiển:' : 'Chọn bang đối địch (do máy điều khiển, bang thật có người trên mạng sẽ hiện ở đây):', x, y + 170, 15, GOLD, { bold: true, max: w });
    const RK = bangRank(o), pos = n => RK.findIndex(q => q.n === n); { const i = pos(B.n); txt(ctx, `Hạng ${i + 1} toàn server · ${(RK[i] || { pt: 0 }).pt} điểm tuần này`, x + w - 18, y + 98, 16, i === 0 ? '#ffd76a' : INK, { align: 'right', bold: true }); txt(ctx, !(RK[0].pt > 0) ? 'Tuần này chưa bang nào có điểm' : i === 0 ? 'Đứng đầu: quỹ bang nhận 5% phí Vòng quay Vạn Giới' : `Đứng đầu: ${RK[0].n} · ${RK[0].pt} điểm`, x + w - 18, y + 122, 13, i === 0 ? '#9fe68a' : DIM, { align: 'right' }); }
    if (!coBot() && !KH.length) { ctx.fillStyle = 'rgba(255,255,255,0.045)'; ctx.beginPath(); ctx.roundRect(x, y + 184, w, 180, 10); ctx.fill(); txt(ctx, 'Chưa có bang nào khác đang trên mạng', x + w / 2, y + 262, 20, INK, { align: 'center', bold: true }); txt(ctx, 'Có người của bang khác vào game là tên bang hiện ở đây, bấm Gửi chiến thư rồi chờ họ nhận lời.', x + w / 2, y + 292, 14.5, DIM, { align: 'center', max: w - 40 }); }
    [...KH.map(q => ({ q, n: q.n, e: q.e })), ...(coBot() ? BANGS : []).filter(b => b.n !== B.n && !KH.some(q => q.n === b.n))].slice(0, 8).forEach((b, i) => { const cx = x + (i % 2) * 450, cy = y + 184 + (i >> 1) * 92, rk = pos(b.n); if (b.q) { ctx.fillStyle = 'rgba(120,230,140,0.12)'; ctx.beginPath(); ctx.roundRect(cx, cy, 440, 84, 10); ctx.fill(); emblem(ctx, b.e, cx + 46, cy + 42, 66); txt(ctx, b.n, cx + 90, cy + 34, 17, '#9fe68a', { bold: true, max: 194 }); txt(ctx, `${coBot() ? 'Bang thật · cấp' : 'Cấp'} ${b.q.lv} · ${b.q.on} người đang trên mạng`, cx + 90, cy + 58, 12.5, '#cfe8c8', { max: 194 }); button(ctx, 'Gửi chiến thư', cx + 290, cy + 23, 142, 38, () => globalThis.__olThachBang(game, b.q), { size: 13.5, primary: true }); return; } ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(cx, cy, 440, 84, 10); ctx.fill(); emblem(ctx, b.e, cx + 46, cy + 42, 66); txt(ctx, b.n, cx + 90, cy + 34, 17, INK, { bold: true }); txt(ctx, RK[rk] ? `Hạng ${rk + 1} · ${RK[rk].pt} điểm · ${30 - b.id} thành viên` : `${30 - b.id} thành viên · bang máy để thử`, cx + 90, cy + 58, 12.5, DIM); button(ctx, 'Tuyên chiến', cx + 310, cy + 24, 118, 36, () => warStart(game, b), { size: 14, primary: A.war < DAILY.war }); });
    if (thuDuoc()) button(ctx, '↻ Đặt lại lượt bang chiến · chủ game', x + w - 300, y + h - 38, 296, 36, () => askReset(game, 'war'), { size: 13.5 }); if (globalThis.__olDongBan && coBot()) globalThis.__olDongBan(ctx, x, y + h - 14, w - 320);
  },
  solo(ctx, game, o, A, x, y, w, h) { head(ctx, x, y, w, 'Ải Thử Luyện · một mình 10 tầng', 'Phó bản đơn: 10 tầng, 10 phút, mỗi ngày 2 lượt, đổi Thí Luyện Lệnh lấy đồ.'); dgBody(ctx, game, x, y + 86, w); },
};
