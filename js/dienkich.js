// THIÊN DIỆN DIỄN CỤC: chế độ "diễn kịch thu nguyên điểm" lấy cảm hứng từ chính lõi của truyện (Hệ thống thu nguyên điểm từ cảm xúc người khác).
// Tham khảo cơ chế: Hitman (cải trang + thanh nghi ngờ), Sleeping Dogs (thanh Face/danh vọng), Persona (đọc tính cách để chọn cách đối đáp), nhịp Đại Diễn kiểu game âm nhạc.
// Vòng chơi một màn (5 phút) ở phố chợ Đại Thông:
//  · Đeo một "thiên diện" (Tạ công công, Ma Ngọc công tử, Thần Tú hòa thượng, Kiếm Thánh) → mỗi diện có 4 cách diễn riêng + tuyệt kỹ.
//  · Mỗi người qua đường có một tính cách (Kiêu ngạo, Nhút nhát, Si tình, Tham lam, Mộ đạo, Chính trực): đứng cạnh quan sát để biết (ghi vào Hồ sơ, lần sau khỏi đoán).
//  · Diễn đúng tính cách → thu nhiều cảm xúc; đổi loại cảm xúc liên tục → liên hoàn nhân điểm; người cũ diễn mãi sẽ chán.
//  · Diễn lố → nghi ngờ tăng (gần bổ khoái tăng gấp đôi); đầy là LỘ TẨY: bổ khoái truy bắt, phải chạy ra cổng thành.
//  · Danh vọng đầy → Hí đài mở: Đại Diễn trước đám đông, bấm theo nhịp để thu cảm xúc cả quảng trường.
//  · Phản ứng: kẻ kiêu ngạo nổi giận rút đao khiêu chiến (đánh thật), kẻ nhút nhát bỏ chạy, kẻ si tình đi theo (tăng điểm), kẻ tham lam đồn thổi (nghi ngờ), kẻ mộ đạo quỳ lạy.
//  · Mỗi màn có 3 "kịch bản" (mục tiêu phụ). Thưởng: nguyên điểm, Diện phổ (nâng cấp thiên diện), đá cường hóa.
import { W, H, assets, bus, input } from './core.js?v=799489';
import { ENEMIES, SCENES, CHARACTERS } from './data.js?v=799489';
import { Enemy, NPC } from './entities.js?v=799489';
import { addText, addFx, fx } from './combat.js?v=799489';
import { ui, button, toast, note, FONT } from './ui.js?v=799489';
import { save } from './quest.js?v=799489';

const GOLD = '#d9b56a', INK = '#f3e9d2', DIM = '#b9ab8e', OK = '#8ff09a', BAD = '#ff8f80';
function text(ctx, s, x, y, sz = 16, col = INK, o = {}) {
  ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left';
  ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 4; ctx.fillText(s, x, y, o.max); ctx.shadowBlur = 0;
}
const rnd = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- dữ liệu ----------
export const EMO = {
  no: { name: 'Phẫn nộ', col: '255,95,75', ch: '怒' }, so: { name: 'Sợ hãi', col: '160,130,255', ch: '懼' }, ai: { name: 'Ái mộ', col: '255,135,195', ch: '愛' },
  do: { name: 'Đố kị', col: '120,220,110', ch: '妒' }, kinh: { name: 'Kính sợ', col: '255,215,110', ch: '敬' }, tham: { name: 'Tham lam', col: '235,175,60', ch: '貪' },
};
export const TEMPER = {
  kieu: { name: 'Kiêu ngạo', col: '255,120,90', m: { no: 2, do: 1.6, so: 0.6, ai: 0.8, kinh: 0.7, tham: 1 }, susp: 1, tip: 'Dễ nổi giận, có thể rút đao khiêu chiến' },
  nhat: { name: 'Nhút nhát', col: '170,150,255', m: { so: 2.2, kinh: 1.5, no: 0.5, ai: 1, do: 0.8, tham: 0.8 }, susp: 0.8, tip: 'Sợ là bỏ chạy' },
  si: { name: 'Si tình', col: '255,140,200', m: { ai: 2.3, do: 1.3, no: 0.8, so: 0.8, kinh: 1, tham: 0.7 }, susp: 0.9, tip: 'Mê rồi sẽ đi theo, mỗi người theo +10% điểm' },
  tham: { name: 'Tham lam', col: '235,180,70', m: { tham: 2.3, do: 1.4, kinh: 0.6, ai: 0.9, no: 1, so: 1 }, susp: 1.15, tip: 'Hay đồn thổi, làm tăng nghi ngờ' },
  dao: { name: 'Mộ đạo', col: '255,225,140', m: { kinh: 2.3, so: 1.3, tham: 0.4, no: 0.8, ai: 0.8, do: 0.7 }, susp: 0.7, tip: 'Kính sợ thì quỳ lạy, lan sang người mộ đạo quanh đó' },
  chinh: { name: 'Chính trực', col: '150,210,255', m: { no: 1.4, kinh: 1.1, so: 0.6, ai: 0.6, do: 0.6, tham: 0.4 }, susp: 2.2, tip: 'Khó lay động, nghi ngờ tăng mạnh' },
};
const TK = Object.keys(TEMPER);
// tính cách cố định theo nhân vật → hồ sơ quan sát dùng được cho các màn sau
function temperOf(key) { let h = 7; for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0; return TK[h % 5]; }   // 5 loại đầu; Chính trực dành cho bổ khoái

// act: { n, e: cảm xúc, k: hệ số, s: nghi ngờ, all?: đánh lan bán kính, calm?: giảm nghi ngờ, duel?: tỉ lệ khiêu chiến }
export const MASKS = [
  { id: 'congcong', name: 'Tạ công công', sub: 'Tùy tùng tông chủ, cầm Ma Tình Huyền Lệnh', col: '200,150,255', cost: 0, main: 'no',
    acts: [{ n: 'Châm chọc', e: 'no', k: 1, s: 6 }, { n: 'Nịnh bợ đút lót', e: 'tham', k: 0.9, s: 3 }, { n: 'Mượn oai tông chủ', e: 'so', k: 1.1, s: 9 }, { n: 'Giả ngây', e: null, k: 0, s: -15, calm: true }],
    ult: { n: 'Huyền Lệnh thị uy', e: 'so', k: 0.8, s: 20, all: 320 }, pas: 'Nghi ngờ giảm nhanh gấp rưỡi' },
  { id: 'mangoc', name: 'Ma Ngọc công tử', sub: 'Phong lưu khắp Đại Thông, quạt ngọc trong tay', col: '255,140,200', cost: 40, main: 'ai',
    acts: [{ n: 'Liếc mắt đưa tình', e: 'ai', k: 1.1, s: 4 }, { n: 'Khoe tài hoa', e: 'do', k: 1, s: 4 }, { n: 'Phẩy quạt khinh miệt', e: 'no', k: 0.9, s: 5 }, { n: 'Tặng ngọc bội', e: 'tham', k: 1, s: 2 }],
    ult: { n: 'Nhất tiếu khuynh thành', e: 'ai', k: 0.8, s: 14, all: 340 }, pas: 'Mỗi người đi theo cộng thêm 15% điểm (thay vì 10%)' },
  { id: 'thantu', name: 'Thần Tú hòa thượng', sub: 'Cao tăng trẻ tuổi, mắt vàng, áo trắng', col: '255,220,130', cost: 80, main: 'kinh',
    acts: [{ n: 'Giảng Phật pháp', e: 'kinh', k: 1.1, s: 2 }, { n: 'Xem tướng đoán họa', e: 'so', k: 1, s: 5 }, { n: 'Hóa duyên', e: 'tham', k: 0.9, s: 3 }, { n: 'Từ bi an ủi', e: 'ai', k: 0.8, s: -5 }],
    ult: { n: 'Kim Quang hiện thân', e: 'kinh', k: 0.9, s: 10, all: 360 }, pas: 'Nghi ngờ tăng chậm hơn 25%' },
  { id: 'kiemthanh', name: 'Kiếm Thánh Tạ Diệm', sub: 'Cổ lai đệ nhất kiếm, Quần Hùng thế giới', col: '140,210,255', cost: 120, main: 'so',
    acts: [{ n: 'Khiêu chiến', e: 'no', k: 1.2, s: 8, duel: 0.8 }, { n: 'Kiếm khí thị uy', e: 'so', k: 1.2, s: 10 }, { n: 'Chỉ điểm kiếm pháp', e: 'kinh', k: 1, s: 3 }, { n: 'Ngạo nghễ nhìn đời', e: 'do', k: 1, s: 5 }],
    ult: { n: 'Vạn kiếm quy tông', e: 'so', k: 0.9, s: 18, all: 340 }, pas: 'Thắng khiêu chiến thu gấp đôi' },
];
const MASK = id => MASKS.find(m => m.id === id) || MASKS[0];
const LV_COST = [0, 20, 40, 70, 110];   // lên cấp 2..5
const MAX_LV = 5;

const OBJ = [
  { id: 'kieu3', d: 'Khiến 3 người Kiêu ngạo phẫn nộ', ok: a => a.cnt.kieu_no >= 3 },
  { id: 'emo5', d: 'Thu đủ 5 loại cảm xúc khác nhau', ok: a => Object.values(a.tally).filter(v => v > 0).length >= 5 },
  { id: 'combo5', d: 'Đạt liên hoàn ×5', ok: a => a.maxCombo >= 5 },
  { id: 'duel2', d: 'Hạ 2 kẻ rút đao khiêu chiến', ok: a => a.duelWin >= 2 },
  { id: 'follow3', d: 'Có 3 người đi theo cùng lúc', ok: a => a.maxFollow >= 3 },
  { id: 'vip3', d: 'Diễn với Thiếu gia 3 lần', ok: a => a.vipHits >= 3 },
  { id: 'calm', d: 'Kết thúc với nghi ngờ dưới 40%', ok: a => a.phase === 'end' && !a.exposed && a.susp < 40, end: true },
  { id: 'perfect4', d: 'Đại Diễn: ít nhất 4 nhịp Hoàn hảo', ok: a => a.perfect >= 4 },
  { id: 'observe6', d: 'Quan sát tính cách 6 người', ok: a => a.observed >= 6 },
];

const TOWN = ['khach', 'khach2', 'phunhan', 'tieunhi', 'nhahoan', 'quangia', 'onglao', 'danchung', 'danchung2', 'giangho', 'giangho2', 'khach_a', 'khach_b', 'khangia_a', 'khangia_b', 'nongphu', 'conbac', 'kiemkhach_npc', 'monphai', 'bachhoanu', 'bachhoanu2', 'chutiem_dbc', 'nuphucvu', 'cogaild', 'dutrai', 'tangnhan', 'nudetu', 'detu_clq']
  .filter(k => CHARACTERS[k]);
const VIPS = ['vuongthieu', 'thieugia', 'catdi', 'truongvu', 'chusongbac', 'vuongtong'].filter(k => CHARACTERS[k]);
const GUARD = ['vuongbodau', 'linhthanh'].filter(k => CHARACTERS[k]);
// vùng đi dạo trên quảng trường phố chợ (tọa độ bản đồ 2400×1800)
const ZONES = [[1000, 800, 1650, 1180], [450, 740, 1000, 1120], [950, 1200, 1330, 1470], [1650, 1000, 2100, 1300], [1000, 650, 1850, 770]];
const STAGE = [1200, 990], GATE = [600, 1600];
const rpt = () => { const z = rnd(ZONES); return [z[0] + Math.random() * (z[2] - z[0]), z[1] + Math.random() * (z[3] - z[1])]; };

// bản đồ riêng của chế độ (mượn phố chợ Đại Thông, bỏ cổng)
if (SCENES.daithong && !SCENES.cd_tdc) SCENES.cd_tdc = { ...SCENES.daithong, name: 'Đại Thông · Thiên Diện Diễn Cục', portals: [], hub: undefined, npcs: [], enemies: [], chests: [],
  spawn: { ...SCENES.daithong.spawn, start: [1200, 1380] }, spots: { ...SCENES.daithong.spots, stage: STAGE, gate: GATE } };

// ---------- lưu trữ ----------
export function tdcState(st) {
  const s = st.tdc = st.tdc || {};
  s.mask = s.mask || 'congcong'; s.lv = s.lv || { congcong: 1 }; s.dp = s.dp || 0; s.dos = s.dos || {}; s.best = s.best || {}; s.runs = s.runs || 0;
  return s;
}
const lvOf = (S, id) => S.lv[id] || 0;

// ---------- bắt đầu màn ----------
export function initTDC(game, a) {
  const st = game.state, S = tdcState(st), M = MASK(S.mask);
  Object.assign(a, { mask: M, mlv: Math.max(1, lvOf(S, M.id)), T: 300, susp: 0, fame: 0, score: 0, combo: 0, lastE: null, lastT: -99, maxCombo: 0,
    tally: { no: 0, so: 0, ai: 0, do: 0, kinh: 0, tham: 0 }, cnt: { kieu_no: 0 }, duelWin: 0, maxFollow: 0, vipHits: 0, observed: 0, perfect: 0,
    cit: [], menu: null, ultCd: 0, idle: 99, exposed: false, escT: 0, show: null, rumors: [], obsT: 0, obsN: null, hint: 0 });
  a.objs = OBJ.slice().sort(() => Math.random() - 0.5).slice(0, 3).map(o => ({ ...o, done: false }));
  // dân phố + thiếu gia + bổ khoái
  const pool = TOWN.slice().sort(() => Math.random() - 0.5);
  for (let i = 0; i < 18; i++) addCit(game, a, pool[i % pool.length], temperOf(pool[i % pool.length]), false);
  if (VIPS.length) { const k = rnd(VIPS); const c = addCit(game, a, k, rnd(['kieu', 'tham', 'si']), 'vip'); c.n.label = ''; }
  for (let i = 0; i < 3 && GUARD.length; i++) { const c = addCit(game, a, GUARD[i % GUARD.length], 'chinh', 'guard'); c.patrol = [rpt(), rpt(), rpt()]; c.pi = 0; }
  game.extras.push(overlayActor(game, a));
}
function addCit(game, a, key, tp, role) {
  const [x, y] = rpt(); const n = new NPC({ id: key, x, y, dir: Math.floor(Math.random() * 8) }); n.label = '';
  const c = { n, key, tp, role, fat: 0, wait: Math.random() * 3, mood: null, moodT: 0, follow: 0, gone: false, known: !!tdcState(game.state).dos[key] || role === 'guard' };
  game.npcs.push(n); a.cit.push(c); return c;
}

// ---------- cập nhật ----------
export function updateTDC(game, dt, a) {
  const P = game.player;
  if (a.menu) { menuKeys(game, a); return; }        // đang chọn cách diễn: thời gian đứng lại
  if (a.show) return updateShow(game, dt, a);
  a.T -= dt; a.ultCd = Math.max(0, a.ultCd - dt); a.idle += dt;
  // nghi ngờ tự hạ khi im lặng
  if (a.idle > 3 && !a.exposed) a.susp = Math.max(0, a.susp - dt * 2 * (a.mask.id === 'congcong' && a.mlv >= 5 ? 1.5 : 1));
  // tin đồn của kẻ tham lam
  a.rumors = a.rumors.filter(r => { r.t -= dt; if (r.t <= 0) { addSusp(a, 8, null); note('Có kẻ tham lam đồn thổi về ngươi: nghi ngờ +8', [235, 180, 70]); return false; } return true; });
  if (a.combo && (300 - a.T) - a.lastT > 8) a.combo = 0;
  updateCrowd(game, dt, a);
  // quan sát: đứng gần một người 1,2 giây mà không diễn
  const near = nearCit(a, P, 120);
  if (near && !near.known && !a.exposed) { if (a.obsN !== near) { a.obsN = near; a.obsT = 0; } a.obsT += dt;
    if (a.obsT >= 1.2) { near.known = true; tdcState(game.state).dos[near.key] = true; a.observed++; addText(near.n.x, near.n.y - 170, 'Tính cách: ' + TEMPER[near.tp].name, `rgb(${TEMPER[near.tp].col})`, 18); bus.emit('sfx', 'pop'); } }
  else { a.obsN = null; a.obsT = 0; }
  // bấm E: diễn với người gần nhất · ở Hí đài: Đại Diễn · khi lộ tẩy ở cổng: thoát
  if (input.hit('e')) {
    if (a.exposed) { if (Math.hypot(P.x - GATE[0], (P.y - GATE[1]) * 1.3) < 140) return finishTDC(game, 'escape'); }
    else if (a.fame >= 100 && Math.hypot(P.x - STAGE[0], (P.y - STAGE[1]) * 1.3) < 130) startShow(game, a);
    else if (near && !hostileNear(game, P)) openMenu(game, a, near);
  }
  // giao chiến với kẻ khiêu chiến
  for (const d of a.duels || []) if (!d.done && d.e.dead) { d.done = true; a.duelWin++; const k = a.mask.id === 'kiemthanh' && a.mlv >= 5 ? 2 : 1;
    gain(game, a, 'so', 3 * k, d.e, null); for (const c of a.cit) if (!c.gone && Math.hypot(c.n.x - d.e.x, c.n.y - d.e.y) < 420) gain(game, a, 'so', 0.6 * k * TEMPER[c.tp].m.so, c.n, c, true);
    a.fame = Math.min(100, a.fame + 15); addSusp(a, 10, null); }
  if (a.exposed) { a.escT -= dt; if (a.escT <= 0) return finishTDC(game, 'caught');
    a.spawnT = (a.spawnT || 0) - dt; if (a.spawnT <= 0 && game.enemies.filter(e => !e.dead).length < 8) { a.spawnT = 9; for (let i = 0; i < 2; i++) { const [x, y] = rpt(); spawnFoe(game, 'tdc_bokhoai', x, y, 1.1); } } }
  for (const o of a.objs) if (!o.done && !o.end && o.ok(a)) { o.done = true; toast('Kịch bản hoàn thành: ' + o.d, false); bus.emit('sfx', 'upgrade'); }
  if (a.T <= 0) finishTDC(game, 'time');
}
function hostileNear(game, P) { return game.enemies.some(e => !e.dead && Math.hypot(e.x - P.x, e.y - P.y) < 500); }
function nearCit(a, P, r) { let best = null, bd = r; for (const c of a.cit) { if (c.gone) continue; const d = Math.hypot(c.n.x - P.x, (c.n.y - P.y) * 1.3); if (d < bd) { bd = d; best = c; } } return best; }
function updateCrowd(game, dt, a) {
  let fol = 0;
  for (const c of a.cit) {
    if (c.gone) continue; const n = c.n;
    c.moodT = Math.max(0, c.moodT - dt); if (!c.moodT) c.mood = null;
    if (c.follow > 0) { c.follow -= dt; fol++; if (c.follow <= 0) { n.followP = false; n.target = null; } continue; }
    if (c.flee) { if (!n.target) { c.flee = false; } continue; }
    if (c.kneel > 0) { c.kneel -= dt; continue; }
    if (n.target) continue;
    c.wait -= dt; if (c.wait > 0) continue;
    if (c.role === 'guard') { c.pi = (c.pi + 1) % c.patrol.length; const [x, y] = c.patrol[c.pi]; n.walkTo(x, y, 95); c.wait = 2 + Math.random() * 2; }
    else { const [x, y] = rpt(); n.walkTo(x, y, 70 + Math.random() * 50); c.wait = 1.5 + Math.random() * 4; }
  }
  a.follow = fol; a.maxFollow = Math.max(a.maxFollow, fol);
}
function addSusp(a, v, c) {
  if (a.exposed) return;
  if (v > 0 && a.mask.id === 'thantu' && a.mlv >= 5) v *= 0.75;
  a.susp = clamp(a.susp + v, 0, 100);
  if (a.susp >= 100) expose(a);
}
function guardNear(a, x, y) { return a.cit.some(c => c.role === 'guard' && !c.gone && Math.hypot(c.n.x - x, c.n.y - y) < 380); }

// ---------- diễn ----------
function openMenu(game, a, c) {
  if (c.role === 'guard') { addText(c.n.x, c.n.y - 160, 'Bổ khoái: "Ngươi nhìn gì?"', '#9fd0ff', 16); addSusp(a, 6, c); a.idle = 0; return; }
  a.menu = c; c.n.target = null; c.n.dir = c.n.x < game.player.x ? 2 : 6; game.player.locked = true; bus.emit('sfx', 'click');
}
function closeMenu(game, a) { a.menu = null; game.player.locked = false; }
function menuKeys(game, a) {
  const acts = a.mask.acts;
  for (let i = 0; i < 4; i++) if (input.hit(String(i + 1))) return doAct(game, a, a.menu, acts[i]);
  if (input.hit('5') && a.mlv >= 3 && !a.ultCd) return doAct(game, a, a.menu, a.mask.ult, true);
  if (input.hit('escape') || input.hit('e')) closeMenu(game, a);
}
// điểm dự kiến (chỉ hiện khi đã biết tính cách)
function preview(a, c, act) { if (!act.e) return 0; return act.k * TEMPER[c.tp].m[act.e] * (1 + 0.12 * (a.mlv - 1)) * (c.role === 'vip' ? 3 : 1) * Math.max(0, 1 - 0.3 * c.fat); }
function doAct(game, a, c, act, ult) {
  closeMenu(game, a); a.idle = 0; const P = game.player;
  const gw = guardNear(a, P.x, P.y) ? 1.8 : 1;
  if (act.calm) { addSusp(a, act.s, c); addText(P.x, P.y - 170, act.n + ': nghi ngờ ' + act.s, '#c8e6ff', 16); c.fat++; return; }
  if (ult) {
    a.ultCd = 45; fx.shake = 10; addFx('shock', P.x, P.y, { life: 0.9, R: act.all, col: a.mask.col.split(',').map(Number), world: true }); bus.emit('sfx', 'soul');
    addText(P.x, P.y - 200, '【' + act.n + '】', `rgb(${a.mask.col})`, 30);
    for (const o of a.cit) if (!o.gone && o.role !== 'guard' && Math.hypot(o.n.x - P.x, (o.n.y - P.y) * 1.3) < act.all) { gain(game, a, act.e, preview(a, o, act), o.n, o, true); react(game, a, o, act); }
    addSusp(a, act.s * gw, c); return;
  }
  const y = preview(a, c, act); c.fat++;
  if (c.fat > 3) { addText(c.n.x, c.n.y - 160, 'Lại là ngươi? Phiền!', '#ffb0a0', 16); addSusp(a, act.s * 2 * gw, c); return; }
  gain(game, a, act.e, y, c.n, c);
  addSusp(a, act.s * TEMPER[c.tp].susp * gw, c);
  if (act.s < 0) addText(P.x, P.y - 150, 'Nghi ngờ ' + act.s, '#c8e6ff', 14);
  react(game, a, c, act);
}
function gain(game, a, e, y, at, c, quiet) {
  if (!e || y <= 0) return;
  // liên hoàn: đổi loại cảm xúc trong 8 giây
  if (!quiet) { if (a.lastE && a.lastE !== e && (300 - a.T) - a.lastT < 8) a.combo = Math.min(6, a.combo + 1); else a.combo = a.lastE === e ? 0 : a.combo; a.lastE = e; a.lastT = 300 - a.T; a.maxCombo = Math.max(a.maxCombo, a.combo + 1); }
  const fb = a.mask.id === 'mangoc' && a.mlv >= 5 ? 0.15 : 0.1;
  const v = Math.round(y * (quiet ? 1 : 1 + 0.2 * a.combo) * (1 + fb * (a.follow || 0)) * 100) / 100;
  a.tally[e] += v; a.score += v; a.fame = Math.min(100, a.fame + v * 4);
  if (c) { c.mood = e; c.moodT = 3; if (c.role === 'vip') a.vipHits++; if (c.tp === 'kieu' && e === 'no') a.cnt.kieu_no++; }
  const E = EMO[e]; addText(at.x + (Math.random() - 0.5) * 30, at.y - 150, `+${v} ${E.name}${!quiet && a.combo ? ' ×' + (a.combo + 1) : ''}`, `rgb(${E.col})`, quiet ? 14 : 18);
  if (!quiet) bus.emit('sfx', 'ding');
  if (a.fame >= 100 && !a.stageHint) { a.stageHint = true; toast('Danh vọng đầy! Hí đài giữa quảng trường đã mở: tới đó bấm E để Đại Diễn.', false); bus.emit('sfx', 'upgrade'); }
}
function react(game, a, c, act) {
  const n = c.n, P = game.player, T = c.tp;
  if (T === 'kieu' && act.e === 'no' && Math.random() < (act.duel || 0.35) && !c.gone) {   // rút đao khiêu chiến
    c.gone = true; game.npcs = game.npcs.filter(o => o !== n);
    const key = 'tdc_' + c.key; if (!ENEMIES[key]) ENEMIES[key] = { ...ENEMIES.thophi, char: c.key, yield: false, skills: [...(ENEMIES.thophi.skills || [])] };
    const e = spawnFoe(game, key, n.x, n.y, c.role === 'vip' ? 2 : 1); if (e) { (a.duels = a.duels || []).push({ e }); addText(n.x, n.y - 180, 'Ngươi muốn chết!', '#ff8a70', 22); fx.shake = 6; bus.emit('sfx', 'boss'); }
    return;
  }
  if (T === 'nhat' && act.e === 'so') { c.flee = true; const dx = n.x - P.x, dy = n.y - P.y, L = Math.hypot(dx, dy) || 1; n.walkTo(clamp(n.x + dx / L * 600, 200, 2200), clamp(n.y + dy / L * 400, 680, 1480), 300); addText(n.x, n.y - 160, 'Cứu với!', '#c8b8ff', 16); return; }
  if (T === 'si' && act.e === 'ai') { c.follow = 15; n.target = null; n.followP = true; addText(n.x, n.y - 160, '♥ đi theo', '#ff9fd0', 16); return; }
  if (T === 'tham' && (act.e === 'tham' || act.e === 'do') && Math.random() < 0.35) { a.rumors.push({ t: 6 }); return; }
  if (T === 'dao' && act.e === 'kinh') { c.kneel = 4; n.target = null; addText(n.x, n.y - 160, 'Quỳ lạy', '#ffe39a', 16);
    for (const o of a.cit) if (o !== c && !o.gone && o.tp === 'dao' && Math.hypot(o.n.x - n.x, o.n.y - n.y) < 300) gain(game, a, 'kinh', 0.3 * TEMPER.dao.m.kinh, o.n, o, true); }
}
function spawnFoe(game, type, x, y, k = 1) {
  const d = ENEMIES[type]; if (!d) return null; d.realm = Math.max(0, game.player.realmL ?? 0) + 1; globalThis.__tldPL = game.player.realmL;
  const e = new Enemy(type, x, y, 'arena'); e.st = 'chase'; e.maxHp = e.hp = Math.round(e.maxHp * k); e.cdMob = true; game.enemies.push(e); return e;
}
if (ENEMIES.thophi && !ENEMIES.tdc_bokhoai) ENEMIES.tdc_bokhoai = { ...ENEMIES.thophi, char: GUARD[0] || 'thophi', yield: false, hp: Math.round(ENEMIES.thophi.hp * 1.4), skills: [...(ENEMIES.thophi.skills || [])] };
function expose(a) {
  a.exposed = true; a.escT = 45; a.spawnT = 0; fx.shake = 12; bus.emit('sfx', 'boss'); bus.emit('music', 'boss');
  toast('LỘ TẨY! Bổ khoái truy bắt: chạy về cổng thành (góc tây nam) và bấm E để thoát trong 45 giây.', false);
  const g = globalThis.__game; if (!g) return;
  for (const c of a.cit) if (c.role === 'guard' && !c.gone) { c.gone = true; g.npcs = g.npcs.filter(o => o !== c.n); spawnFoe(g, 'tdc_bokhoai', c.n.x, c.n.y, 1.2); }
  for (const c of a.cit) if (!c.gone && c.role !== 'guard') { const n = c.n; c.flee = true; n.followP = false; c.follow = 0; n.walkTo(...rpt(), 260); }
}

// ---------- Đại Diễn: đám đông tụ về Hí đài, bấm theo nhịp ----------
const BEATS = 6, BEAT_T = 1.15;
function startShow(game, a) {
  const P = game.player; P.x = STAGE[0]; P.y = STAGE[1]; P.locked = true;
  a.show = { i: 0, t: -1.6, hits: [], crowd: [] }; bus.emit('music', 'phong'); bus.emit('sfx', 'soul'); fx.shake = 4;
  a.cit.forEach((c, i) => { if (c.gone || c.role === 'guard') return; c.n.followP = false; c.follow = 0; c.flee = false; const g = i * 2.4, R = 220 + (i % 3) * 70; c.n.walkTo(STAGE[0] + Math.cos(g) * R, STAGE[1] + 40 + Math.sin(g) * R * 0.5, 220); a.show.crowd.push(c); });
}
function updateShow(game, dt, a) {
  const s = a.show; s.t += dt;
  for (const c of s.crowd) if (!c.n.target) c.n.dir = c.n.x < STAGE[0] ? 2 : 6;
  if (s.t < 0) return;
  const ph = s.t - s.i * BEAT_T, hitAt = BEAT_T * 0.85;
  if (!s.hits[s.i] && (input.hit('e') || input.hit('j') || input.hit('1') || input.mouse.clicked)) {
    const err = Math.abs(ph - hitAt), q = err < 0.09 ? 'perfect' : err < 0.2 ? 'good' : 'miss'; s.hits[s.i] = q; beat(game, a, q);
  }
  if (ph > BEAT_T) { if (!s.hits[s.i]) { s.hits[s.i] = 'miss'; beat(game, a, 'miss'); } s.i++; if (s.i >= BEATS) { game.player.locked = false; a.show = null; a.showDone = true;
    for (const o of a.objs) if (!o.done && o.ok(a)) { o.done = true; toast('Kịch bản hoàn thành: ' + o.d, false); }
    return finishTDC(game, 'show'); } }
}
function beat(game, a, q) {
  const P = game.player, k = q === 'perfect' ? 1.5 : q === 'good' ? 1 : 0; if (q === 'perfect') a.perfect++;
  addText(P.x, P.y - 210, q === 'perfect' ? 'HOÀN HẢO!' : q === 'good' ? 'Tốt' : 'Hụt nhịp', q === 'perfect' ? '#ffd27a' : q === 'good' ? '#c8f0ff' : '#ff9a8a', q === 'perfect' ? 28 : 20);
  if (!k) { bus.emit('sfx', 'hurt'); return; }
  fx.shake = q === 'perfect' ? 8 : 4; bus.emit('sfx', q === 'perfect' ? 'crash' : 'palm');
  addFx('shock', P.x, P.y, { life: 0.7, R: 380, col: a.mask.col.split(',').map(Number), world: true });
  const e = a.mask.main;
  for (const c of a.show.crowd) gain(game, a, e, 0.12 * k * TEMPER[c.tp].m[e] * (1 + 0.12 * (a.mlv - 1)), c.n, c, true);
}

// ---------- kết thúc ----------
export function finishTDC(game, why) {
  const a = game.arena, st = game.state, S = tdcState(st); if (a.phase === 'end') return;
  if (a.menu) closeMenu(game, a); game.player.locked = false;
  a.phase = 'end'; a.why = why;
  for (const o of a.objs) if (!o.done && o.ok(a)) o.done = true;
  const keep = why === 'escape' ? 0.6 : why === 'caught' || why === 'dead' ? 0.3 : 1;
  const objB = 1 + 0.2 * a.objs.filter(o => o.done).length, showB = why === 'show' ? 1.25 : 1;
  a.final = Math.round(a.score * keep * objB * showB * 10) / 10;
  a.best = a.final > (S.best[a.mask.id] || 0); S.best[a.mask.id] = Math.max(S.best[a.mask.id] || 0, a.final); S.runs++;
  a.dpGain = Math.floor(a.final / 8) + 5 * a.objs.filter(o => o.done).length; S.dp += a.dpGain;
  a.pts = Math.round(a.final * 0.02 * 100) / 100; st.points = Math.round((st.points + a.pts) * 1000) / 1000;
  a.stone = Math.ceil(a.final / 20); if (st.eq) st.eq.stone = (st.eq.stone || 0) + a.stone;
  game.enemies = []; for (const c of a.cit) { c.n.followP = false; }
  bus.emit('sfx', keep >= 1 ? 'upgrade' : 'hurt'); save(st);
}
const WHY = { time: 'Hết giờ diễn', show: 'Đại Diễn trọn vẹn', escape: 'Lộ tẩy · thoát được ra cổng (giữ 60%)', caught: 'Lộ tẩy · bị bắt (giữ 30%)', dead: 'Gục ngã (giữ 30%)', quit: 'Tự rời (giữ 30%)' };

// ---------- vẽ ----------
// lớp trên đầu dân phố (trong không gian bản đồ): tính cách, cảm xúc, vòng quan sát, Hí đài, cổng thoát
function overlayActor(game, a) { return { x: 0, y: 0, noDepth: true, get sortY() { return 1e9; }, draw(ctx) {
  const t = performance.now() / 1000, P = game.player;
  if (a.fame >= 100 && !a.exposed && a.phase !== 'end') { const k = 0.6 + 0.4 * Math.sin(t * 4); ctx.save(); ctx.strokeStyle = `rgba(255,215,120,${k})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(STAGE[0], STAGE[1], 130, 50, 0, 0, 7); ctx.stroke();
    ctx.font = `bold 18px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = '#ffe39a'; ctx.fillText('Hí đài · E Đại Diễn', STAGE[0], STAGE[1] - 70); ctx.restore(); }
  if (a.exposed) { ctx.save(); ctx.strokeStyle = 'rgba(120,255,160,0.9)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(GATE[0], GATE[1], 140, 54, 0, 0, 7); ctx.stroke(); ctx.font = `bold 18px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = '#b8ffd0'; ctx.fillText('Cổng thành · E thoát', GATE[0], GATE[1] - 70); ctx.restore(); }
  if (a.show) { const s = a.show, ph = s.t - s.i * BEAT_T, hitAt = BEAT_T * 0.85; if (s.t >= 0 && s.i < BEATS) { const r = 60 + Math.max(0, hitAt - ph) * 200;
    ctx.save(); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,230,160,0.95)'; ctx.beginPath(); ctx.ellipse(P.x, P.y - 60, 60, 60, 0, 0, 7); ctx.stroke();
    ctx.strokeStyle = `rgba(${a.mask.col},0.95)`; ctx.beginPath(); ctx.ellipse(P.x, P.y - 60, r, r, 0, 0, 7); ctx.stroke(); ctx.restore(); } }
  for (const c of a.cit) { if (c.gone) continue; const n = c.n, y0 = n.y - 140 * (n.scale || 1);
    ctx.save(); ctx.textAlign = 'center';
    if (c.role === 'vip') { ctx.font = `bold 13px ${FONT}`; ctx.fillStyle = '#ffd27a'; ctx.fillText('★ Thiếu gia', n.x, y0 - 22); }
    if (c.role === 'guard') { ctx.font = `bold 13px ${FONT}`; ctx.fillStyle = '#9fd0ff'; ctx.fillText('Bổ khoái', n.x, y0 - 6); ctx.globalAlpha = 0.12; ctx.fillStyle = '#9fd0ff'; ctx.beginPath(); ctx.ellipse(n.x, n.y, 380, 150, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    else { const T = TEMPER[c.tp]; ctx.font = `bold 12px ${FONT}`; ctx.fillStyle = c.known ? `rgb(${T.col})` : '#bbb'; ctx.fillText(c.known ? T.name : '???', n.x, y0 - 6);
      if (c.fat) { ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(n.x - 15, y0 - 2, 30, 4); ctx.fillStyle = c.fat > 3 ? '#ff7060' : '#e0c080'; ctx.fillRect(n.x - 15, y0 - 2, 10 * Math.min(3, c.fat), 4); } }
    if (c.mood) { const E = EMO[c.mood]; ctx.globalAlpha = Math.min(1, c.moodT); ctx.font = `bold 24px ${FONT}`; ctx.fillStyle = `rgb(${E.col})`; ctx.fillText(E.ch, n.x, y0 - 30); }
    if (a.obsN === c && !c.known) { ctx.globalAlpha = 1; ctx.strokeStyle = '#ffe7a8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(n.x, y0 - 40, 14, -1.57, -1.57 + 6.28 * Math.min(1, a.obsT / 1.2)); ctx.stroke(); }
    if (c.follow > 0) { ctx.globalAlpha = 1; ctx.font = `14px ${FONT}`; ctx.fillStyle = '#ff9fd0'; ctx.fillText('♥', n.x + 18, y0 - 6); }
    ctx.restore(); }
} }; }

function bar(ctx, x, y, w, h, k, col, label) {
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x - 2, y - 2, w + 4, h + 4); ctx.fillStyle = col; ctx.fillRect(x, y, w * clamp(k, 0, 1), h);
  text(ctx, label, x + w / 2, y + h - 3, 12, INK, { align: 'center', bold: true });
}
export function drawTDCHud(ctx, game) {
  const a = game.arena, M = a.mask;
  if (a.phase === 'intro') { ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(0, H / 2 - 90, W, 180);
    text(ctx, 'Thiên Diện Diễn Cục', W / 2, H / 2 - 30, 40, `rgb(${M.col})`, { align: 'center', bold: true });
    text(ctx, `Thiên diện: ${M.name} (cấp ${a.mlv}) · ${M.sub}`, W / 2, H / 2 + 6, 16, INK, { align: 'center' });
    text(ctx, 'Lại gần người qua đường, đứng yên để đọc tính cách, bấm E để diễn. Đừng để bổ khoái nghi ngờ.', W / 2, H / 2 + 34, 14, DIM, { align: 'center', max: W - 120 }); return; }
  if (a.phase === 'end') return drawEnd(ctx, game, a);
  // thanh trên: thời gian, nghi ngờ, danh vọng
  const mm = Math.max(0, Math.ceil(a.T)); text(ctx, `${M.name} · ${Math.floor(mm / 60)}:${String(mm % 60).padStart(2, '0')}`, 800, 66, 17, `rgb(${M.col})`, { align: 'center', bold: true });
  bar(ctx, 488, 22, 300, 16, a.susp / 100, a.susp > 70 ? '#e0483a' : a.susp > 40 ? '#e09a3a' : '#7aa0c8', a.exposed ? `LỘ TẨY · còn ${Math.ceil(a.escT)} giây ra cổng` : `Nghi ngờ ${Math.round(a.susp)}%`);
  bar(ctx, 812, 22, 300, 16, a.fame / 100, '#d9a83a', a.fame >= 100 ? 'Danh vọng đầy · tới Hí đài' : `Danh vọng ${Math.round(a.fame)}%`);
  // bảng trái: điểm, liên hoàn, cảm xúc
  ctx.fillStyle = 'rgba(15,10,8,0.62)'; ctx.beginPath(); ctx.roundRect(14, 150, 196, 196, 8); ctx.fill();
  text(ctx, `Tình điểm ${a.score.toFixed(1)}`, 24, 174, 16, GOLD, { bold: true });
  text(ctx, a.combo ? `Liên hoàn ×${a.combo + 1}` : 'Liên hoàn: đổi loại cảm xúc', 24, 196, 13, a.combo ? '#ffd27a' : DIM, { bold: !!a.combo, max: 180 });
  if (a.follow) text(ctx, `Người đi theo: ${a.follow} (+${a.follow * (M.id === 'mangoc' && a.mlv >= 5 ? 15 : 10)}%)`, 24, 216, 12, '#ff9fd0');
  let yy = 238; for (const [k, E] of Object.entries(EMO)) { text(ctx, `${E.ch} ${E.name}`, 24, yy, 13, `rgb(${E.col})`); text(ctx, a.tally[k].toFixed(1), 196, yy, 13, INK, { align: 'right' }); yy += 17; }
  // kịch bản (phải)
  ctx.fillStyle = 'rgba(15,10,8,0.62)'; ctx.beginPath(); ctx.roundRect(14, 354, 290, 96, 8); ctx.fill();
  text(ctx, 'Kịch bản', 24, 376, 14, GOLD, { bold: true });
  a.objs.forEach((o, i) => text(ctx, (o.done ? '✔ ' : '· ') + o.d, 24, 398 + i * 18, 12, o.done ? OK : INK, { max: 272 }));
  // gợi ý theo vị trí
  const P = game.player, near = !a.menu && !a.show && nearCit(a, P, 120);
  if (near && !a.exposed) { const T = TEMPER[near.tp]; text(ctx, `${near.n.ch.name}${near.role === 'vip' ? ' · Thiếu gia (×3)' : ''} · ${near.known ? T.name + ' — ' + T.tip : 'đứng yên để đọc tính cách'} · E diễn`, W / 2, H - 150, 14, '#ffe7a8', { align: 'center', bold: true, max: W - 200 }); }
  if (a.menu) drawMenu(ctx, game, a);
  if (a.show && a.show.t < 0) text(ctx, 'ĐẠI DIỄN · bấm E (hoặc J / chuột) khi vòng màu khép vào vòng vàng', W / 2, H / 2 - 120, 22, '#ffe39a', { align: 'center', bold: true });
  button(ctx, 'Rời chế độ', W - 130, H - 46, 116, 30, () => { if (a.phase !== 'end') finishTDC(game, 'quit'); }, { size: 12 });
}
function drawMenu(ctx, game, a) {
  const c = a.menu, M = a.mask, T = TEMPER[c.tp], x = W / 2 - 330, y = H - 250, w = 660, h = 196;
  ctx.fillStyle = 'rgba(20,12,10,0.9)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill(); ctx.strokeStyle = `rgba(${M.col},0.9)`; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, `Diễn với ${c.n.ch.name} · ${c.known ? T.name : 'tính cách chưa rõ'}${c.fat ? ` · đã diễn ${c.fat} lần` : ''}`, x + 16, y + 26, 16, c.known ? `rgb(${T.col})` : INK, { bold: true, max: w - 32 });
  M.acts.forEach((act, i) => { const bx = x + 16 + (i % 2) * 318, by = y + 40 + Math.floor(i / 2) * 50;
    const pv = c.known && act.e ? preview(a, c, act) : null, E = act.e && EMO[act.e];
    button(ctx, `${i + 1}. ${act.n}`, bx, by, 190, 40, () => doAct(game, a, c, act), { size: 14, primary: pv != null && pv >= 1.6 });
    text(ctx, E ? `${E.name}${pv != null ? ' ≈' + pv.toFixed(1) : ''}` : 'Giảm nghi ngờ', bx + 198, by + 18, 12, E ? `rgb(${E.col})` : '#c8e6ff', { bold: true });
    text(ctx, `nghi ngờ ${act.s > 0 ? '+' : ''}${act.s}`, bx + 198, by + 34, 11, act.s > 6 ? BAD : DIM); });
  const U = M.ult; if (a.mlv >= 3) button(ctx, a.ultCd ? `5. ${U.n} (${Math.ceil(a.ultCd)}s)` : `5. ${U.n} · cả vùng`, x + 16, y + 146, 300, 36, () => { if (!a.ultCd) doAct(game, a, c, U, true); }, { size: 13, disabled: !!a.ultCd, col: `rgb(${M.col})` });
  else text(ctx, `Tuyệt kỹ "${U.n}" mở ở cấp 3`, x + 16, y + 170, 12, DIM);
  button(ctx, 'Thôi (E)', x + w - 130, y + 146, 114, 36, () => closeMenu(game, a), { size: 13 });
}
function drawEnd(ctx, game, a) {
  ctx.fillStyle = 'rgba(8,5,6,0.78)'; ctx.fillRect(0, 0, W, H);
  const im = assets.img.ui_panel2 || assets.img.ui_b_0, x = W / 2 - 420, y = 90, w = 840, h = 540; if (im) ctx.drawImage(im, x, y, w, h);
  text(ctx, 'Thiên Diện Diễn Cục · ' + a.mask.name, W / 2, y + 36, 18, '#5a2a12', { align: 'center', bold: true });
  const good = a.why === 'show' || a.why === 'time';
  text(ctx, WHY[a.why] || 'Kết thúc', W / 2, y + 108, 28, good ? '#ffd27a' : '#ff9a8a', { align: 'center', bold: true });
  text(ctx, `Tình điểm ${a.score.toFixed(1)} → tổng kết ${a.final}${a.best ? ' · KỈ LỤC MỚI' : ''}`, W / 2, y + 140, 16, INK, { align: 'center' });
  let yy = y + 176; const L = W / 2 - 330;
  for (const [k, E] of Object.entries(EMO)) { const v = a.tally[k]; ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(L + 120, yy - 12, 300, 12); ctx.fillStyle = `rgb(${E.col})`; ctx.fillRect(L + 120, yy - 12, 300 * Math.min(1, v / Math.max(1, ...Object.values(a.tally))), 12);
    text(ctx, `${E.ch} ${E.name}`, L, yy, 14, `rgb(${E.col})`, { bold: true }); text(ctx, v.toFixed(1), L + 430, yy, 14, INK); yy += 22; }
  text(ctx, `Liên hoàn cao nhất ×${a.maxCombo} · khiêu chiến thắng ${a.duelWin} · quan sát ${a.observed} người${a.perfect ? ' · nhịp hoàn hảo ' + a.perfect : ''}`, L, yy + 6, 13, DIM);
  yy += 34; a.objs.forEach(o => { text(ctx, (o.done ? '✔ ' : '✗ ') + o.d + (o.done ? ' (+20%)' : ''), L, yy, 14, o.done ? OK : '#c9a99a'); yy += 20; });
  text(ctx, `Nguyên điểm +${a.pts} · Diện phổ +${a.dpGain} · Đá cường hóa +${a.stone}`, W / 2, y + h - 104, 16, GOLD, { align: 'center', bold: true });
  button(ctx, 'Rời', W / 2 - 210, y + h - 80, 200, 42, () => globalThis.__leaveArena && globalThis.__leaveArena(game), { primary: true, size: 16 });
  button(ctx, 'Diễn lại', W / 2 + 10, y + h - 80, 200, 42, () => { globalThis.__leaveArena && globalThis.__leaveArena(game); globalThis.__startCD && globalThis.__startCD(game, 'tdc'); }, { size: 16 });
}

// ---------- bảng chuẩn bị (trong mục Thiên Kiêu) ----------
export function drawTDCPanel(ctx, game, x0, y0) {
  const st = game.state, S = tdcState(st);
  text(ctx, 'Diễn Cục', x0, y0 + 14, 22, '#ffb0d8', { bold: true });
  text(ctx, 'Đeo một thiên diện, trà trộn phố chợ Đại Thông, diễn cho thiên hạ nổi giận, sợ hãi, si mê... để thu nguyên điểm. Đọc tính cách, nối liên hoàn, giữ nghi ngờ thấp, cuối màn lên Hí đài Đại Diễn.', x0, y0 + 38, 12, DIM, { max: 880 });
  text(ctx, `Diện phổ: ${S.dp}  ·  Hồ sơ tính cách: ${Object.keys(S.dos).length}/${TOWN.length}  ·  Đã diễn ${S.runs} màn`, x0, y0 + 62, 14, GOLD, { bold: true });
  MASKS.forEach((M, i) => { const x = x0 + i * 222, y = y0 + 76, lv = lvOf(S, M.id), sel = S.mask === M.id;
    ctx.fillStyle = sel ? 'rgba(60,30,40,0.88)' : 'rgba(30,24,18,0.78)'; ctx.beginPath(); ctx.roundRect(x, y, 212, 250, 10); ctx.fill(); ctx.strokeStyle = `rgba(${M.col},${sel ? 1 : 0.55})`; ctx.lineWidth = sel ? 3 : 1.5; ctx.stroke();
    text(ctx, M.name, x + 12, y + 24, 16, `rgb(${M.col})`, { bold: true, max: 190 });
    text(ctx, M.sub, x + 12, y + 42, 10, DIM, { max: 190 });
    text(ctx, lv ? `Cấp ${lv}/${MAX_LV} · điểm +${(lv - 1) * 12}%` : `Chưa mở · ${M.cost} Diện phổ`, x + 12, y + 62, 12, lv ? INK : '#c9a99a', { bold: true });
    M.acts.forEach((ac, j) => text(ctx, `${j + 1}. ${ac.n}${ac.e ? ' · ' + EMO[ac.e].name : ' · hạ nghi ngờ'}`, x + 12, y + 82 + j * 16, 11, ac.e ? `rgb(${EMO[ac.e].col})` : '#c8e6ff', { max: 192 }));
    text(ctx, `Tuyệt kỹ (cấp 3): ${M.ult.n}`, x + 12, y + 152, 11, lv >= 3 ? '#ffd27a' : DIM, { max: 192 });
    text(ctx, `Nội tại (cấp 5): ${M.pas}`, x + 12, y + 168, 10, lv >= 5 ? '#ffd27a' : DIM, { max: 192 });
    text(ctx, `Kỉ lục: ${S.best[M.id] || 0}`, x + 12, y + 190, 12, GOLD);
    if (!lv) button(ctx, `Mở (${M.cost})`, x + 12, y + 202, 188, 36, () => { if (S.dp >= M.cost) { S.dp -= M.cost; S.lv[M.id] = 1; S.mask = M.id; save(st); bus.emit('sfx', 'upgrade'); } else toast('Chưa đủ Diện phổ.', false); }, { size: 13, disabled: S.dp < M.cost });
    else { button(ctx, sel ? 'Đang đeo' : 'Đeo', x + 12, y + 202, 88, 36, () => { S.mask = M.id; save(st); }, { size: 13, primary: sel });
      if (lv < MAX_LV) { const c = LV_COST[lv]; button(ctx, `Nâng (${c})`, x + 106, y + 202, 94, 36, () => { if (S.dp >= c) { S.dp -= c; S.lv[M.id] = lv + 1; save(st); bus.emit('sfx', 'upgrade'); toast(`${M.name} lên cấp ${lv + 1}`, false); } else toast('Chưa đủ Diện phổ.', false); }, { size: 12, disabled: S.dp < c }); }
      else text(ctx, 'Tối đa', x + 130, y + 226, 13, '#ffd27a', { bold: true }); }
  });
  // bảng tính cách
  const ty = y0 + 340; text(ctx, 'Tính cách & cảm xúc dễ thu (×hệ số):', x0, ty, 13, INK, { bold: true });
  Object.values(TEMPER).forEach((T, i) => { const best = Object.entries(T.m).sort((p, q) => q[1] - p[1]).slice(0, 2).map(([k, v]) => `${EMO[k].name} ×${v}`).join(', ');
    text(ctx, `${T.name}: ${best} · ${T.tip}`, x0 + (i % 2) * 450, ty + 20 + Math.floor(i / 2) * 18, 11, `rgb(${T.col})`, { max: 440 }); });
  const can = !game.cutscene && !ui.dialog && !game.duel && !game.arena && !game.pocket && game.mode === 'play' && !game.player.dead && !game.player.locked && !game.enemies.some(e => !e.dead && !e.yielded && e.group !== 'rock');
  button(ctx, can ? `Vào diễn cục · ${MASK(S.mask).name}` : 'Đang giao chiến', x0 + 600, y0 + 400, 280, 42, () => { if (can) globalThis.__startCD && globalThis.__startCD(game, 'tdc'); else toast('Đang có kẻ địch quanh đây.', false); }, { primary: can, size: 15 });
}
