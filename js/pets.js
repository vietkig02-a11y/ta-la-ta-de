// THÚ CƯỠI (có Ngự Kiếm) và LINH THÚ (nở ngẫu nhiên từ trứng, thăng cấp, theo chủ đánh địch).
// Ảnh do Gemini vẽ theo nét truyện (gửi kèm ảnh mẫu): assets/mounts.webp (4×2 ô, nhìn ngang quay phải) · assets/pets.webp (4×4: 12 linh thú + 4 trứng).
// Linh thú lấy từ các linh vật trong truyện: năm Diễm quỷ, Thanh Nhi hóa cú, Thanh Nga, Ma Xà, Thiên Kình, Thanh Giao, Hỏa Long Lân, Phượng Hoàng, Nguyên Linh.
import { W, H, assets, bus, input, bitmap, lay } from './core.js?v=302278';
import { realmAtk } from './data.js?v=302278';
import { damage, addText, addFx, pfx, fitS, applyStatus, sparks, particle, fx, PFX } from './combat.js?v=302278';
import { ui, button, toast, note, FONT } from './ui.js?v=302278';
import { save } from './quest.js?v=302278';
import { Atlas, SIT } from './sprites.js?v=302278';

const GOLD = '#d9b56a', INK = '#f3e9d2', DIM = '#b9ab8e';
const rgb = (c, a = 1) => `rgba(${c.join(',')},${a})`;
function text(ctx, s, x, y, sz = 16, col = INK, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 4; ctx.fillText(s, x, y, o.max); ctx.shadowBlur = 0; ctx.textAlign = 'left'; }
const fmt = v => Math.round(v * 1000) / 1000;

// ================== THÚ CƯỠI ==================
// spd: hệ số tốc chạy khi cưỡi · fly: bay (lơ lửng, vệt sáng) · lift: nâng người lên · w: bề ngang vẽ (px thế giới) · b: chỉ số cộng khi chọn làm tọa kỵ
export const MOUNTS = [
  { id: 'ngukiem', name: 'Ngự Kiếm Phi Hành', spd: 1.7, fly: true, lift: 34, w: 170, cost: 30, col: [150, 220, 255], b: { atk: 0.03, spd: 0.03 }, d: 'Đạp phi kiếm lướt gió. Ngự khí phi hành là khinh công Tiên Thiên trong truyện.' },
  { id: 'tuanma', name: 'Tuấn Mã Ma Tình Tông', spd: 1.45, lift: 62, w: 200, cost: 20, col: [255, 160, 120], b: { spd: 0.03 }, d: 'Ngựa yên đỏ của Ma Tình Tông, rẻ mà bền, đi đường xa.' },
  { id: 'xetrau', name: 'Xe Trâu Chở Cỏ', spd: 1.25, lift: 46, w: 230, cost: 6, col: [210, 190, 120], b: { hp: 0.03 }, d: 'Nằm trên đống cỏ khô như Tạ Diệm cùng Thanh Nhi lúc vân du (chương 13x). Chậm mà êm.' },
  { id: 'xengua', name: 'Xe Ngựa Tạ Gia', spd: 1.5, lift: 58, w: 240, cost: 35, col: [230, 200, 150], b: { def: 0.03, hp: 0.02 }, d: 'Xe ngựa có mui của Tạ gia, chắn gió che mưa.' },
  { id: 'thuyenrong', name: 'Thuyền Rồng Mẫu Đơn', spd: 1.55, fly: true, lift: 50, w: 250, cost: 70, col: [255, 170, 200], b: { qi: 25, atk: 0.02 }, d: 'Thuyền rồng hoa mẫu đơn Đế Tiêu Dao bày ở hồ Lạc Dương, có cao thủ Tiên Thiên ngự khí kéo đi.' },
  { id: 'hongquang', name: 'Hồng Quang Độn', spd: 1.85, fly: true, lift: 26, w: 200, cost: 80, col: [255, 90, 90], b: { spd: 0.05 }, d: 'Độn thuật hóa hồng quang của Tạ Diệm (chương 138), nhanh nhất mà khó kiểm soát.' },
  { id: 'thaitang', name: 'Thai Tạng Không Hành Độn', spd: 1.7, fly: true, lift: 34, w: 190, cost: 60, col: [255, 215, 120], b: { qi: 30, def: 0.02 }, d: 'Độn pháp Phật môn của Vô Giới (chương 123): đài sen vàng nâng người đi trên không.' },
  { id: 'moto', name: 'Mô Tô Liên Bang', spd: 1.75, lift: 40, w: 210, cost: 50, col: [140, 220, 255], b: { spd: 0.04 }, d: 'Xe máy của thế giới Liên Bang Càn Minh, gầm rú phóng nhanh.' },
];
// tọa kỵ cũ (bản trước) → tọa kỵ mới cùng vị trí
const MOUNT_OLD = { bachhac: 'tuanma', xichtho: 'xetrau', tuyetlang: 'xengua', hacho: 'thuyenrong', thanhloan: 'hongquang', kylan: 'thaitang', tuongvan: 'moto' };
const MB = Object.fromEntries(MOUNTS.map((m, i) => [m.id, { ...m, i }]));
// độ cao chỗ ngồi/đứng khi vừa cưỡi vừa ra đòn (model thú không người cưỡi + Tạ Diệm ra chiêu phía trên)
const SEAT = { ngukiem: 16, tuanma: 50, xetrau: 46, xengua: 50, thuyenrong: 34, hongquang: 30, thaitang: 36, moto: 30 };
// model tọa kỵ 8 hướng: mr_* = có người cưỡi · mo_* = thú không người cưỡi (assets/mounts, tải khi cần)
const LZV = new URL(import.meta.url).searchParams.get('v') || '0';   // bảng khung đi theo phiên bản game; mỗi tờ ảnh đi theo mã băm của chính nó (hv, công cụ đăng ghi) nên ảnh mới hiện ngay, ảnh cũ khỏi tải lại
const LZ = { mounts: { at: {}, meta: null, p: null }, pets: { at: {}, meta: null, p: null }, tiny: { at: {}, meta: null, p: null } };
function lazyAtlas(dir, n) {
  const L = LZ[dir]; if (L.at[n]) return L.at[n] === 1 ? null : L.at[n];
  if (!L.meta) { if (!L.p) L.p = lay('assets/' + dir + '/meta.json?v=' + LZV).then(r => r.json()).then(j => { L.meta = j; }).catch(() => { L.meta = {}; }); return null; }
  const m = L.meta[n]; if (!m) { L.at[n] = 1; return null; }
  L.at[n] = 1; const u = 'assets/' + dir + '/' + n + '.webp?v=' + (m.hv || 'n' + LZV), plain = () => assets.loadImage('__' + dir + n, u).then(im => { delete assets.img['__' + dir + n]; L.at[n] = new Atlas(im, m); }, () => {});
  if (globalThis.__OL_ONLY) bitmap(u).then(b => { L.at[n] = new Atlas(b, m); }, plain); else plain();
  return null;
}
const mountAtlas = n => lazyAtlas('mounts', n), petAtlas = n => lazyAtlas('pets', n), tinyAtlas = n => lazyAtlas('tiny', n);
function dropMount(n) { const A = LZ.mounts.at[n]; if (A === 1) return false; if (A && A.img && A.img.close) { const im = A.img; setTimeout(() => { try { im.close(); } catch (e) {} }, 1500); } delete LZ.mounts.at[n]; return true; }   // trả bộ nhớ tờ lâu không dùng
const dirOf = (dx, dy) => (((Math.round((Math.atan2(dy, dx) * 180 / Math.PI - 90) / 45)) % 8) + 8) % 8;
globalThis.__mountAtlas = mountAtlas;

// ================== LINH THÚ ==================
export const PET_Q = [
  { name: 'Phàm', col: [207, 200, 184], k: 1 }, { name: 'Linh', col: [127, 224, 138], k: 1.3 }, { name: 'Huyền', col: [143, 180, 255], k: 1.7 },
  { name: 'Địa', col: [212, 155, 255], k: 2.2 }, { name: 'Thiên', col: [255, 179, 71], k: 3 },
];
// el: hiệu ứng đòn · st: trạng thái gây ra · stat: chỉ số cộng cho chủ nhân (tối đa ở cấp 30)
export const PETS = [
  { id: 'hongnhi', name: 'Diễm Quỷ Hồng Nhi', q: 0, stat: { atk: 0.03 }, el: 'kientamma', st: 'cham', d: 'Chị cả trong năm Diễm quỷ (chương 66). Nghịch ngợm, quỷ khí làm chậm địch.' },
  { id: 'hoangnhi', name: 'Diễm Quỷ Hoàng Nhi', q: 0, stat: { hp: 0.04 }, el: 'g_doc', st: 'doc', d: 'Diễm quỷ áo lục vàng, âm khí ngấm như độc.', heal: 0.01 },
  { id: 'lamnhi', name: 'Diễm Quỷ Lam Nhi', q: 1, stat: { qi: 20 }, el: 'g_ice', st: 'cham', d: 'Diễm quỷ áo lam, hàn khí âm phủ, hồi chân khí cho chủ.' },
  { id: 'tunhi', name: 'Diễm Quỷ Tử Nhi', q: 1, stat: { atk: 0.05 }, el: 'g_tim', st: 'choang', stp: 0.12, d: 'Diễm quỷ áo tím, chị cả quyến rũ: mê hoặc khiến địch khựng lại.' },
  { id: 'thanhnga', name: 'Thanh Nga', q: 1, stat: { def: 0.03 }, el: 'g_doc', st: 'doc', d: 'Ngài xanh của Thanh Nga Nhiếp Thân Công (Hỉ Tam Muội, chương 137): rắc phấn độc hút chân khí.' },
  { id: 'thanhnhi', name: 'Thanh Nhi · Cú Tuyết', q: 2, stat: { spd: 0.05, qi: 15 }, el: 'bachquy', st: 'cham', d: 'Thanh Nhi hóa cú tuyết đi do thám (chương 66, 125). Quỷ Hoặc Mê Tâm làm địch chậm, hạ địch đôi khi thêm nguyên điểm.', luck: 0.12 },
  { id: 'maxa', name: 'Linh Tiên Ma Xà', q: 2, stat: { atk: 0.06 }, el: 'xaanh', st: 'doc', d: 'Ma xà của Ô Linh Tiên (Xà Ảnh, Vạn Xà Phệ Tâm). Cắn trúng gieo độc.' },
  { id: 'thienkinh', name: 'Thiên Kình Linh', q: 2, stat: { def: 0.06 }, el: 'c_thienkinh', d: 'Linh hồn cá voi của Thiên Kình Bá Quyền (Thượng Quan Dao, chương 145). Định kỳ dựng sóng chắn cho chủ.', shield: true },
  { id: 'thanhgiao', name: 'Thanh Giao', q: 3, stat: { hp: 0.06, atk: 0.03 }, el: 'g_rong', st: 'cham', d: 'Giao long xanh của Thanh Giao Quyền (Diệp Cô Thôn): cuộn nước đánh chậm địch.' },
  { id: 'hoalonglan', name: 'Hỏa Long Lân', q: 3, stat: { atk: 0.08 }, el: 'g_fire', st: 'bong', d: 'Hỏa Long Lân của Long Tiểu Thiên thu nhỏ: lửa rồng thiêu đốt.' },
  { id: 'phuonghoang', name: 'Dục Hỏa Phượng Hoàng', q: 4, stat: { atk: 0.06, hp: 0.06 }, el: 'phuonghoang', st: 'bong', d: 'Phượng hoàng lửa hồng của Ma Thai Dục Tiên Thể (Dục Hồng Nhan, chương 51). Lửa niết bàn hồi máu cho chủ.', heal: 0.015 },
  { id: 'nguyenlinh', name: 'Hoa Gian Nguyên Linh', q: 4, stat: { atk: 0.08, qi: 30 }, el: 'hgkc2', st: 'pha', d: 'Kiếm Sinh Nguyên Linh của Hoa Gian Kiếm Chỉ LV5: linh thể hồng phấn tự công kích, phá hộ thể địch.' },
];
// linh thú cũ (bản trước) → linh thú mới cùng vị trí
const PET_OLD = { ngoctho: 'hongnhi', thanhxa: 'hoangnhi', kimthiem: 'lamnhi', hoaho: 'tunhi', banglang: 'thanhnga', loiung: 'thanhnhi', huyenquy: 'maxa', tudiep: 'thienkinh', kylan: 'thanhgiao', hacklong: 'hoalonglan', cuuvi: 'phuonghoang', phuongsu: 'nguyenlinh' };
const PB = Object.fromEntries(PETS.map((p, i) => [p.id, { ...p, i }]));
// linh thú chỉ có ở bản Online (không vào trứng của bản cốt truyện)
export function addPet(p) { if (!PB[p.id]) PB[p.id] = { q: 1, stat: {}, ...p }; }
// trứng: tỉ lệ (%) ra từng độ hiếm
export const EGGS = [
  { name: 'Phàm Thú Noãn', cost: 6, odds: [60, 30, 8, 2, 0] },
  { name: 'Linh Thú Noãn', cost: 18, odds: [20, 45, 25, 8, 2] },
  { name: 'Huyền Thú Noãn', cost: 45, odds: [0, 25, 45, 22, 8] },
  { name: 'Thiên Thú Noãn', cost: 110, odds: [0, 0, 35, 40, 25] },
];
export const PET_MAX = 30;
export const petNeed = lv => Math.round(30 * lv ** 1.5);
export const FOOD_COST = 2, FOOD_EXP = 60;

export function petInit(st) {
  const s = st.pet = st.pet || { list: [], active: null, eggs: [1, 0, 0, 0], seq: 1, food: 0 };
  s.list = s.list || []; s.eggs = s.eggs || [0, 0, 0, 0]; s.seq = s.seq || 1;
  const m = st.mount = st.mount || { own: {}, cur: null, on: false }; m.own = m.own || {};
  for (const p of s.list) if (!PB[p.id] && PET_OLD[p.id]) p.id = PET_OLD[p.id];
  for (const k of Object.keys(m.own)) if (!MB[k] && MOUNT_OLD[k]) { m.own[MOUNT_OLD[k]] = 1; delete m.own[k]; }
  if (m.cur && !MB[m.cur]) m.cur = MOUNT_OLD[m.cur] || null;
  return s;
}
// chỉ số cộng cho chủ nhân: linh thú đang xuất chiến + tọa kỵ đang chọn
export function petBonus(st) {
  const b = { hp: 0, atk: 0, def: 0, qi: 0, spd: 0 }; if (!st || !st.pet) return b;
  const a = st.pet.list.find(x => x.uid === st.pet.active);
  if (a) { const P = PB[a.id], k = (0.25 + 0.75 * a.lv / PET_MAX); for (const s in P.stat) b[s] += P.stat[s] * k; }
  const m = st.mount && st.mount.cur && MB[st.mount.cur]; if (m) for (const s in m.b) b[s] += m.b[s];
  return b;
}
globalThis.__petBonus = petBonus;

function refresh(game) { const p = game.player; if (!p || !p.applySoul) return; const hk = p.hp / p.maxHp, qk = p.qi / p.maxQi; p.applySoul(!!game.scene.def.soul); p.hp = Math.max(1, Math.round(p.maxHp * hk)); p.qi = p.maxQi * qk; }
function rollQ(odds) { let r = Math.random() * 100; for (let i = 0; i < odds.length; i++) { if ((r -= odds[i]) < 0) return i; } return 0; }
export function hatch(game, tier) {
  const st = game.state, s = petInit(st);
  if (!st.admin && !(s.eggs[tier] > 0)) { toast('Không có trứng loại này.', false); return null; }
  if (!st.admin) s.eggs[tier]--;
  const q = rollQ(EGGS[tier].odds), pool = PETS.filter(p => p.q === q), P = pool[Math.floor(Math.random() * pool.length)];
  const pet = { uid: s.seq++, id: P.id, lv: 1, exp: 0 }; s.list.push(pet);
  if (!s.active) s.active = pet.uid;
  ui.hatchFx = { t0: performance.now(), q, id: P.id, tier };
  note(`Trứng nở: ${P.name} (${PET_Q[q].name} phẩm)!`, PET_Q[q].col); bus.emit('sfx', q >= 3 ? 'boss' : 'upgrade');
  refresh(game); save(st); return pet;
}
export function petGain(game, pet, n) {
  if (!pet || pet.lv >= PET_MAX) return;
  pet.exp += n; let up = false;
  while (pet.lv < PET_MAX && pet.exp >= petNeed(pet.lv)) { pet.exp -= petNeed(pet.lv); pet.lv++; up = true; }
  if (pet.lv >= PET_MAX) pet.exp = 0;
  if (up) { const P = PB[pet.id]; note(`${P.name} lên cấp ${pet.lv}!`, PET_Q[P.q].col); bus.emit('sfx', 'upgrade'); const a = PETS_RT.a; if (a && a.pet === pet) addFx('ring', a.x, a.y - 30, { color: '#ffe7a8', life: 0.6 }); refresh(game); }
}

// ================== thời gian chạy: linh thú theo chủ · tọa kỵ ==================
const PETS_RT = { a: null, seen: new WeakSet(), mf: 1 };
const live = game => game.enemies.filter(e => !e.dead && !e.yielded && e.group !== 'rock');
export function petActors() { return PETS_RT.a && !PETS_RT.a.hidden ? [PETS_RT.a] : []; }
export function mountToggle(game) {
  const st = game.state, m = petInit(st) && st.mount;
  if (!m.cur) { toast('Chưa có tọa kỵ: Hệ thống → Linh Sủng → Thú cưỡi.', false); return; }
  if (game.cutscene || game.pvp) { toast('Không thể cưỡi lúc này.', false); return; }
  m.on = !m.on; const p = game.player, M = MB[m.cur];
  addFx('ring', p.x, p.y - 20, { color: rgb(M.col), life: 0.5 }); for (let i = 0; i < 10; i++) particle(p.x + (Math.random() - 0.5) * 80, p.y - 10, { vx: (Math.random() - 0.5) * 120, vy: -60 - Math.random() * 60, life: 0.6, size: 4, col: M.col });
  bus.emit('sfx', m.on ? 'dash' : 'pop'); save(st);
}
export function updatePets(game, dt) {
  const st = game.state, p = game.player; if (!st || !p) return;
  const s = petInit(st), m = st.mount;
  // phím ` hoặc ~ : lên / xuống tọa kỵ
  if ((input.hit('`') || input.hit('~')) && !ui.panel && !ui.dialog) mountToggle(game);
  // vừa cưỡi vừa chiến đấu được: chỉ xuống khi gục, bị khống chế, vào cảnh truyện, đấu 1 vs 1 hay hóa linh hồn
  const busy = p.dead || p.locked || game.cutscene || game.pvp || p.form === 'soul';
  if (m.on && busy) { m.on = false; if (!game.cutscene) addFx('mist', p.x, p.y - 20, { life: 0.4 }); }
  const M = m.on && MB[m.cur];
  p.mountK = M ? M.spd : 1; p.mount = M || null;
  if (M) { if (p.dir >= 1 && p.dir <= 3) PETS_RT.mf = -1; else if (p.dir >= 5 && p.dir <= 7) PETS_RT.mf = 1;
    const moving = p.anim === 'run'; p._mRun = moving; if (moving) { p.anim = 'walk'; p.frame = 0; }
    if (M.fly && moving && Math.random() < 0.5) particle(p.x - PETS_RT.mf * 50, p.y - 8, { vx: -PETS_RT.mf * 60, vy: -10, g: 0, life: 0.45, size: 4, col: M.col, shape: 'ember' }); }
  // linh thú
  const pet = s.list.find(x => x.uid === s.active);
  if (!pet) { PETS_RT.a = null; return; }
  let a = PETS_RT.a;
  if (!a || a.pet !== pet) a = PETS_RT.a = { isPet: true, pet, x: p.x - 70, y: p.y + 20, cd: 1, t: 0, face: 1, hop: 0, shieldCd: 8, healCd: 6, hp: 1, maxHp: 1, draw(ctx) { drawPet(ctx, this); } };
  const P = PB[pet.id], Q = PET_Q[P.q];
  a.hidden = !!(p.hidden || game.cutscene || p.form === 'soul'); a.t += dt; a.cd -= dt;
  if (a.hidden) { a.x = p.x - 70; a.y = p.y + 20; return; }
  // kinh nghiệm khi chủ nhân hạ địch (linh thú có mặt)
  for (const e of game.enemies) if (e.dead && !PETS_RT.seen.has(e)) { PETS_RT.seen.add(e); if (e.yielded || e.group === 'rock') continue;
    const boss = e.d && e.d.boss; petGain(game, pet, boss ? 120 : e.d && e.d.elite ? 30 : 10);
    if (P.heal) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * P.heal);
    if (P.luck && Math.random() < P.luck) { st.points = fmt(st.points + 1); addText(a.x, a.y - 60, '+1 nguyên điểm', '#ffd27a', 14); }
    // trứng rơi: thường 2%, tinh anh 8%, boss 35%
    const ch = boss ? 0.35 : e.d && e.d.elite ? 0.08 : 0.02;
    if (Math.random() < ch) { const tier = boss ? (Math.random() < 0.3 ? 3 : 2) : Math.random() < 0.15 ? 1 : 0; s.eggs[tier]++; note(`Nhặt được ${EGGS[tier].name}!`, [255, 230, 160]); save(st); } }
  // tìm mục tiêu gần chủ nhân
  let tg = null, bd = 420; for (const e of live(game)) { const d = Math.hypot(e.x - p.x, e.y - p.y); if (d < bd) { bd = d; tg = e; } }
  let tx = p.x - 70 * (PETS_RT.mf || 1), ty = p.y + 24;
  if (tg) { tx = tg.x + (a.x < tg.x ? -60 : 60); ty = tg.y + 6; }
  const dx = tx - a.x, dy = ty - a.y, l = Math.hypot(dx, dy), sp = Math.max(260, p.speed * (p.mountK || 1) * 1.05);
  if (l > 8) { const k = Math.min(l, sp * dt * (l > 500 ? 3 : 1)); a.x += dx / l * k; a.y += dy / l * k; if (Math.abs(dx) > 3) a.face = dx < 0 ? -1 : 1; a.dir = dirOf(dx, dy); a.hop += dt * 10; a.movT = 0.15; }
  a.movT = (a.movT || 0) - dt;
  if (l > 900) { a.x = p.x - 60; a.y = p.y + 20; }
  if (tg && a.cd <= 0 && Math.hypot(tg.x - a.x, (tg.y - a.y) * 1.3) < 95) {
    a.cd = 1.1; a.face = tg.x < a.x ? -1 : 1; a.dir = dirOf(tg.x - a.x, tg.y - a.y); a.lunge = 0.18;
    const dmg = (4 + 0.8 * pet.lv) * Q.k * realmAtk(p.realmL || 0);
    damage(tg, dmg, a, { stagger: 0.15, final: true });
    if (P.st && Math.random() < (P.stp ?? 0.3)) applyStatus(tg, P.st, P.st === 'choang' ? 0.6 : 2.5);
    if (P.el && PFX[P.el]) pfx(P.el, tg.x, tg.y - 45, { s: fitS(P.el, 80 + 10 * P.q), world: true, speed: 1.3 }); else sparks(tg.x, tg.y - 40, 0, Q.col, 6, 260);
  }
  if (a.lunge > 0) a.lunge -= dt;
  if (P.shield && (a.shieldCd -= dt) <= 0) { a.shieldCd = 14; p.ptShield = Math.max(p.ptShield || 0, p.maxHp * (0.05 + 0.003 * pet.lv)); addFx('ring', p.x, p.y - 40, { color: '#ffe7a8', life: 0.6 }); addText(p.x, p.y - 140, 'Huyền Quy hộ thể', '#ffe7a8', 14); }
  if (P.id === 'tudiep' && (a.healCd -= dt) <= 0) { a.healCd = 9; p.hp = Math.min(p.maxHp, p.hp + p.maxHp * (0.02 + 0.001 * pet.lv)); p.qi = Math.min(p.maxQi, p.qi + 10); addFx('heal', p.x, p.y, {}); }
}

// ---------- vẽ ----------
const petCell = i => { const im = assets.img.pets; if (!im) return null; const c = im.width / 4; return [im, (i % 4) * c, Math.floor(i / 4) * c, c]; };
function drawPet(ctx, a) {
  const P = PB[a.pet.id], c = petCell(P.i); let top = 0; const s = a.sz || 64 + 6 * P.q + a.pet.lv * 0.6, bob = Math.abs(Math.sin(a.hop)) * 8, lg = a.lunge > 0 ? a.face * 16 : 0;
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(a.x, a.y, s * 0.32, s * 0.1, 0, 0, 7); ctx.fill();
  if (!a.col && P.q >= 3) { ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(a.x, a.y - s * 0.4, 2, a.x, a.y - s * 0.4, s * 0.6); g.addColorStop(0, rgb(PET_Q[P.q].col, 0.35)); g.addColorStop(1, rgb(PET_Q[P.q].col, 0)); ctx.fillStyle = g; ctx.fillRect(a.x - s, a.y - s * 1.2, s * 2, s * 1.4); ctx.globalCompositeOperation = 'source-over'; }
  // model linh thú 8 hướng (assets/pets, tải khi cần); chưa có thì dùng ảnh tĩnh cũ
  const PA = (P.q < 4 || a.sz) && petAtlas('pe_' + P.id);
  if (PA) { const d = a.dir || 0, v = [[0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7], [1, 0], [0.7, 0.7]][d], lk = a.lunge > 0 ? 16 : 0, fly = P.id === 'thanhnga' || P.id === 'thanhnhi' || P.id === 'thienkinh' || P.id === 'phuonghoang' || P.id === 'nguyenlinh' ? Math.sin(a.t * 3) * 5 - 8 : 0, hit = a.lunge > 0 && PA.m.anims.attack ? 'attack' : 'walk'; top = 1.25 * s - fly;
    PA.draw(ctx, hit, d, hit === 'attack' ? 3 : a.movT > 0 ? a.hop : fly ? a.t * 6 : 0, a.x + v[0] * lk, a.y + v[1] * lk * 0.5 + fly, s * 1.25 / (PA.m.h * (PA.m.res || 1))); }
  else if (c) { ctx.translate(a.x + lg, a.y - bob); if (a.face < 0) ctx.scale(-1, 1); ctx.drawImage(c[0], c[1], c[2], c[3], c[3], -s / 2, -s * 0.92, s, s); }
  else { ctx.fillStyle = rgb(PET_Q[P.q].col); ctx.beginPath(); ctx.arc(a.x, a.y - 20 - bob, 16, 0, 7); ctx.fill(); }
  ctx.restore();
  if (!a.noName) text(ctx, `${P.name} Lv${a.pet.lv}`, a.x, a.y - (a.sz ? Math.max(top, s) + 6 : s + 2), 11, rgb(a.col || PET_Q[P.q].col), { align: 'center', bold: true });
}
// vẽ tọa kỵ dưới chân, trả về độ nâng người (Player.draw gọi)
globalThis.__mountDraw = (ctx, p) => {
  const M = p.isPlayer && p.mount; p._rider = null; p._sit = 0; if (!M || p.hidden) return 0;
  const t = performance.now() / 1000, f = PETS_RT.mf || 1, moving = !!p._mRun;
  const atk = !!(p.combo || p.atkT > 0 || p.anim === 'attack' || p.castT > 0 || p.shieldT > 0 || (p._ptHoldT && performance.now() - p._ptHoldT < 450));
  const fr = moving ? t * (M.fly ? 9 : 11) : M.fly ? t * 4 : 0, bob = M.fly ? Math.sin(t * 3) * 4 : 0;
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(p.x, p.y + 2, M.w * 0.3, M.w * 0.07, 0, 0, 7); ctx.fill();
  if (M.fly) { ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(p.x, p.y - 20, 4, p.x, p.y - 20, M.w * 0.5); g.addColorStop(0, rgb(M.col, 0.28)); g.addColorStop(1, rgb(M.col, 0)); ctx.fillStyle = g; ctx.fillRect(p.x - M.w, p.y - M.w * 0.6, M.w * 2, M.w); ctx.globalCompositeOperation = 'source-over'; }
  ctx.restore();
  const R = !atk && !p.hero && mountAtlas('mr_' + M.id), O = mountAtlas('mo_' + M.id);   // nhân vật khác Tạ Diệm: thú không người cưỡi + vẽ chính nàng ngồi trên lưng
  // không ra đòn: một model "người cưỡi thú" 8 hướng thay cả người lẫn thú
  if (R) { p._rider = { A: R, f: fr, bob }; return 0; }
  // đang ra đòn (hoặc model chưa tải xong): thú không người cưỡi bên dưới, Tạ Diệm ra chiêu ngay trên lưng
  if (O) { O.draw(ctx, 'walk', p.dir, fr, p.x, p.y - bob, p.scale * 1.08); p._sit = atk ? 0 : SIT[M.id] || 0; return (SEAT[M.id] || M.lift) * 1.18 + bob; }
  const im = assets.img.mounts, b2 = M.fly ? Math.sin(t * 3) * 5 : (moving ? Math.abs(Math.sin(t * 12)) * 5 : 0);
  if (im) { const cw = im.width / 4, ch = im.height / 2, sx = (M.i % 4) * cw, sy = Math.floor(M.i / 4) * ch, w = M.w, h = w * ch / cw;
    ctx.save(); ctx.translate(p.x, p.y - (M.fly ? 10 : 0) - b2); if (f < 0) ctx.scale(-1, 1);
    ctx.drawImage(im, sx, sy, cw, ch, -w / 2, -h * (M.fly ? 0.62 : 0.86), w, h); ctx.restore(); }
  return M.lift + b2;
};
// ô xem trước tọa kỵ (bảng, HUD): model không người cưỡi, quay theo thời gian
function mountIcon(ctx, M, x, y, h, spin, alpha = 1) {
  const O = mountAtlas('mo_' + M.id);
  if (O) { const t = performance.now() / 1000, d = spin ? Math.floor(t * 0.8) % 8 : 1; O.draw(ctx, 'walk', d, spin ? t * 8 : 0, x, y, h / (118 * (O.m.res || 1)), { alpha }); return true; }
  return false;
}

// ---------- HUD: nút cưỡi ----------
export function drawPetHud(ctx, game) {
  const st = game.state, m = st && st.mount; if (!m || !m.cur || game.cutscene) return;
  const x = 700, y = 626, M = MB[m.cur], im = assets.img.mounts;
  ctx.fillStyle = 'rgba(15,10,8,0.75)'; ctx.beginPath(); ctx.arc(x, y, 26, 0, 7); ctx.fill(); ctx.strokeStyle = m.on ? GOLD : rgb(M.col, 0.8); ctx.lineWidth = m.on ? 3 : 2; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, 24, 0, 7); ctx.clip(); const okI = mountIcon(ctx, M, x, y + 22, 46); ctx.restore();
  if (im && !okI) { const cw = im.width / 4, ch = im.height / 2; ctx.save(); ctx.beginPath(); ctx.arc(x, y, 24, 0, 7); ctx.clip(); ctx.drawImage(im, (M.i % 4) * cw, Math.floor(M.i / 4) * ch, cw, ch, x - 30, y - 24, 60, 60 * ch / cw); ctx.restore(); }
  text(ctx, m.on ? 'Xuống' : 'Cưỡi `', x, y + 40, 11, '#ffe9b0', { align: 'center', bold: true });
  ui.buttons.push({ x: x - 26, y: y - 26, w: 52, h: 52, onClick: () => mountToggle(game) });
}

// ================== BẢNG: Hệ thống → Linh Sủng ==================
function eggIcon(ctx, tier, x, y, s, shake = 0) { const c = petCell(12 + tier); if (!c) return; ctx.save(); ctx.translate(x + s / 2, y + s * 0.9); ctx.rotate(Math.sin(performance.now() / 60) * shake); ctx.drawImage(c[0], c[1], c[2], c[3], c[3], -s / 2, -s * 0.9, s, s); ctx.restore(); }
function petIcon(ctx, id, x, y, s) { const PA = petAtlas('pe_' + id); if (PA) { PA.draw(ctx, 'walk', 0, 0, x + s / 2, y + s * 0.94, s * 0.9 / (PA.m.h * (PA.m.res || 1))); return; } const c = petCell(PB[id].i); if (c) ctx.drawImage(c[0], c[1], c[2], c[3], c[3], x, y, s, s); }
export function drawPetPanel(ctx, game, x0, y0) {
  const st = game.state, s = petInit(st), view = ui.petView || 0;
  button(ctx, 'Linh thú', x0, y0 - 6, 110, 30, () => { ui.petView = 0; }, { primary: !view, size: 13 });
  button(ctx, 'Thú cưỡi', x0 + 116, y0 - 6, 110, 30, () => { ui.petView = 1; }, { primary: view === 1, size: 13 });
  if (view === 1) return drawMountPanel(ctx, game, x0, y0);
  const t = performance.now() / 1000;
  // trứng
  text(ctx, 'Ấp trứng linh thú', x0, y0 + 46, 17, INK, { bold: true });
  text(ctx, 'Trứng rơi khi hạ địch (boss rơi trứng quý) hoặc đổi bằng nguyên điểm. Mỗi quả nở ngẫu nhiên một linh thú.', x0, y0 + 64, 11, DIM, { max: 400 });
  EGGS.forEach((E, i) => {
    const bx = x0 + i * 100, by = y0 + 76, n = s.eggs[i] || 0;
    ctx.fillStyle = 'rgba(30,24,18,0.72)'; ctx.beginPath(); ctx.roundRect(bx, by, 94, 170, 8); ctx.fill();
    eggIcon(ctx, i, bx + 15, by + 4, 64, n ? 0.04 : 0);
    text(ctx, E.name, bx + 47, by + 84, 11, rgb(PET_Q[Math.min(4, i + (i ? 1 : 0))].col), { align: 'center', bold: true, max: 90 });
    text(ctx, `Có: ${n}`, bx + 47, by + 99, 11, INK, { align: 'center' });
    button(ctx, 'Ấp', bx + 6, by + 106, 82, 26, () => hatch(game, i), { primary: n > 0 || st.admin, size: 12 });
    button(ctx, `Đổi · ${E.cost}đ`, bx + 6, by + 136, 82, 26, () => { if (st.points < E.cost) { toast(`Cần ${E.cost} nguyên điểm.`, false); return; } st.points = fmt(st.points - E.cost); s.eggs[i]++; bus.emit('sfx', 'pop'); save(st); }, { size: 11 });
  });
  // nở trứng
  const hf = ui.hatchFx;
  if (hf) { const k = (performance.now() - hf.t0) / 1000, cx = x0 + 200, cy = y0 + 350;
    ctx.fillStyle = 'rgba(8,5,4,0.8)'; ctx.beginPath(); ctx.roundRect(x0, y0 + 256, 400, 210, 10); ctx.fill();
    if (k < 1.1) eggIcon(ctx, hf.tier, cx - 50, cy - 70, 100, 0.08 + k * 0.2);
    else { const fxn = ['sd_thanhtam', 'lp_bangtu', 'lp_phaptu', 'cr_huyet', 'lp_phattu'][hf.q]; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(cx, cy - 20, 4, cx, cy - 20, 110); g.addColorStop(0, rgb(PET_Q[hf.q].col, 0.6)); g.addColorStop(1, rgb(PET_Q[hf.q].col, 0)); ctx.fillStyle = g; ctx.fillRect(cx - 120, cy - 130, 240, 220); ctx.restore();
      const S = Math.min(1, (k - 1.1) * 3) * 120; petIcon(ctx, hf.id, cx - S / 2, cy - 30 - S / 2, S);
      text(ctx, `${PB[hf.id].name} · ${PET_Q[hf.q].name} phẩm`, cx, y0 + 452, 16, rgb(PET_Q[hf.q].col), { align: 'center', bold: true });
      if (k > 4) ui.hatchFx = null; }
  } else {
    ctx.fillStyle = 'rgba(30,24,18,0.5)'; ctx.beginPath(); ctx.roundRect(x0, y0 + 256, 400, 210, 10); ctx.fill();
    text(ctx, 'Tỉ lệ nở (Phàm/Linh/Huyền/Địa/Thiên):', x0 + 14, y0 + 282, 12, GOLD, { bold: true });
    EGGS.forEach((E, i) => text(ctx, `${E.name}: ${E.odds.join(' / ')}%`, x0 + 14, y0 + 304 + i * 20, 12, INK));
    text(ctx, `Linh thú lên cấp khi chủ hạ địch, ăn Linh Quả (${FOOD_COST} điểm = ${FOOD_EXP} kinh nghiệm) hoặc thôn phệ linh thú khác. Tối đa cấp ${PET_MAX}.`, x0 + 14, y0 + 400, 11, DIM, { max: 372 });
    text(ctx, 'Linh thú xuất chiến theo chủ đánh địch và cộng chỉ số cho Tạ Diệm.', x0 + 14, y0 + 440, 11, DIM, { max: 372 });
  }
  // danh sách linh thú
  const lx = x0 + 420; text(ctx, `Linh thú (${s.list.length})`, lx, y0 + 46, 17, INK, { bold: true });
  const list = s.list.slice().sort((a, b) => PB[b.id].q - PB[a.id].q || b.lv - a.lv), sel = list.find(x => x.uid === ui.petSel) || list.find(x => x.uid === s.active) || list[0];
  list.slice(0, 18).forEach((pt, i) => {
    const bx = lx + (i % 6) * 72, by = y0 + 58 + Math.floor(i / 6) * 76, P = PB[pt.id], on = sel && pt.uid === sel.uid;
    ctx.fillStyle = on ? 'rgba(150,50,60,0.6)' : 'rgba(30,24,18,0.72)'; ctx.beginPath(); ctx.roundRect(bx, by, 68, 72, 6); ctx.fill();
    ctx.strokeStyle = rgb(PET_Q[P.q].col, on ? 1 : 0.6); ctx.lineWidth = on ? 2.5 : 1.5; ctx.stroke();
    petIcon(ctx, pt.id, bx + 6, by + 2, 56);
    text(ctx, `Lv${pt.lv}`, bx + 4, by + 68, 10, '#ffe9b0', { bold: true });
    if (pt.uid === s.active) text(ctx, '★', bx + 64, by + 14, 13, GOLD, { align: 'right', bold: true });
    ui.buttons.push({ x: bx, y: by, w: 68, h: 72, onClick: () => { ui.petSel = pt.uid; } });
  });
  if (!sel) { text(ctx, 'Chưa có linh thú. Ấp một quả trứng để bắt đầu!', lx, y0 + 120, 13, DIM); return; }
  const P = PB[sel.id], Q = PET_Q[P.q], dy = y0 + 296;
  ctx.fillStyle = 'rgba(12,8,6,0.82)'; ctx.beginPath(); ctx.roundRect(lx, dy, 440, 170, 10); ctx.fill(); ctx.strokeStyle = rgb(Q.col, 0.7); ctx.lineWidth = 1.5; ctx.stroke();
  ctx.save(); const bob = Math.abs(Math.sin(t * 3)) * 5; petIcon(ctx, sel.id, lx + 8, dy + 8 - bob, 96); ctx.restore();
  text(ctx, P.name, lx + 112, dy + 24, 17, rgb(Q.col), { bold: true });
  text(ctx, `${Q.name} phẩm · cấp ${sel.lv}/${PET_MAX}`, lx + 112, dy + 42, 12, INK);
  const need = petNeed(sel.lv); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(lx + 112, dy + 50, 200, 8); ctx.fillStyle = '#ffd27a'; ctx.fillRect(lx + 112, dy + 50, sel.lv >= PET_MAX ? 200 : 200 * sel.exp / need, 8);
  text(ctx, sel.lv >= PET_MAX ? 'Đã tối đa' : `${sel.exp}/${need}`, lx + 318, dy + 58, 10, DIM);
  text(ctx, P.d, lx + 112, dy + 76, 11, DIM, { max: 320 });
  const k = 0.25 + 0.75 * sel.lv / PET_MAX, nm = { hp: 'Khí huyết', atk: 'Công lực', def: 'Hộ thể', spd: 'Thân pháp', qi: 'Chân khí' };
  text(ctx, 'Cộng cho chủ: ' + Object.entries(P.stat).map(([s2, v]) => `${nm[s2]} +${s2 === 'qi' ? Math.round(v * k) : Math.round(v * k * 1000) / 10 + '%'}`).join(', ') + ` · đòn ${Math.round((4 + 0.8 * sel.lv) * Q.k * 10) / 10}×`, lx + 112, dy + 94, 11, '#9fe6ff', { max: 320 });
  const act = s.active === sel.uid;
  button(ctx, act ? 'Đang xuất chiến' : 'Xuất chiến', lx + 10, dy + 128, 120, 30, () => { s.active = act ? null : sel.uid; refresh(game); save(st); }, { primary: !act, size: 12 });
  button(ctx, `Linh Quả · ${FOOD_COST}đ`, lx + 136, dy + 128, 110, 30, () => { if (sel.lv >= PET_MAX) return; if (st.points < FOOD_COST && !st.admin) { toast(`Cần ${FOOD_COST} nguyên điểm.`, false); return; } if (!st.admin) st.points = fmt(st.points - FOOD_COST); petGain(game, sel, FOOD_EXP); bus.emit('sfx', 'pop'); save(st); }, { size: 12 });
  const act2 = s.list.find(x => x.uid === s.active);
  if (act2 && !act) button(ctx, 'Thôn phệ', lx + 252, dy + 128, 90, 30, () => { const ex = Math.round(40 * sel.lv * (P.q + 1) + 20); s.list = s.list.filter(x => x !== sel); ui.petSel = null; petGain(game, act2, ex); note(`${PB[act2.id].name} thôn phệ ${P.name}: +${ex} kinh nghiệm`, [255, 220, 140]); save(st); }, { size: 12 });
}
function drawMountPanel(ctx, game, x0, y0) {
  const st = game.state, m = st.mount, im = assets.img.mounts, t = performance.now() / 1000;
  text(ctx, `Thú cưỡi · nguyên điểm ${fmt(st.points)} · phím \` (hoặc nút tròn dưới màn hình) để lên / xuống`, x0 + 240, y0 + 14, 12, DIM, { max: 620 });
  MOUNTS.forEach((M, i) => {
    const bx = x0 + (i % 4) * 216, by = y0 + 34 + Math.floor(i / 4) * 214, own = !!m.own[M.id] || st.admin, cur = m.cur === M.id;
    ctx.fillStyle = cur ? 'rgba(150,50,60,0.6)' : 'rgba(30,24,18,0.75)'; ctx.beginPath(); ctx.roundRect(bx, by, 208, 206, 8); ctx.fill();
    ctx.strokeStyle = cur ? GOLD : rgb(M.col, 0.5); ctx.lineWidth = cur ? 2 : 1; ctx.stroke();
    const bob = cur ? Math.sin(t * 3 + i) * 4 : 0;
    if (!mountIcon(ctx, M, bx + 104, by + 110 + bob, 98, cur, own ? 1 : 0.65) && im) { const cw = im.width / 4, ch = im.height / 2, w = 190, h = w * ch / cw; ctx.save(); ctx.globalAlpha = own ? 1 : 0.65; ctx.drawImage(im, (i % 4) * cw, Math.floor(i / 4) * ch, cw, ch, bx + 9, by + 6 + bob, w, h); ctx.restore(); }
    text(ctx, M.name, bx + 10, by + 132, 14, cur ? GOLD : INK, { bold: true, max: 190 });
    const nm = { hp: 'Khí huyết', atk: 'Công lực', def: 'Hộ thể', spd: 'Thân pháp', qi: 'Chân khí' };
    text(ctx, `Tốc độ ×${M.spd}${M.fly ? ' · bay' : ''} · ` + Object.entries(M.b).map(([k, v]) => `${nm[k]} +${k === 'qi' ? v : Math.round(v * 1000) / 10 + '%'}`).join(', '), bx + 10, by + 150, 10, '#9fe6ff', { max: 190 });
    text(ctx, M.d, bx + 10, by + 166, 10, DIM, { max: 190 });
    if (cur) button(ctx, m.on ? 'Xuống' : 'Cưỡi ngay', bx + 10, by + 174, 188, 26, () => { ui.panel = null; mountToggle(game); }, { primary: !m.on, size: 12 });
    else button(ctx, own ? 'Chọn làm tọa kỵ' : `Thuần phục · ${M.cost} điểm`, bx + 10, by + 174, 188, 26, () => {
      if (!own) { if (st.points < M.cost) { toast(`Cần ${M.cost} nguyên điểm.`, false); return; } st.points = fmt(st.points - M.cost); m.own[M.id] = 1; note(`Thuần phục ${M.name}!`, M.col); }
      m.cur = M.id; m.on = false; refresh(game); bus.emit('sfx', 'upgrade'); save(st); }, { primary: !own && st.points >= M.cost, size: 12 });
  });
}
// tờ trang phục lâu không ai mặc: thay bằng ảnh rỗng rồi trả bộ nhớ (mỗi bộ chừng 30 MB khi giải mã)
function dropTiny(n) { const A = LZ.tiny.at[n]; if (!A || A === 1) return; const im = A.img; A.img = document.createElement('canvas'); A.img.width = A.img.height = 1; if (im && im.close) setTimeout(() => { try { im.close(); } catch (e) {} }, 1500); delete LZ.tiny.at[n]; }
export { drawPet, mountAtlas, petAtlas, tinyAtlas, dropMount, dropTiny };
