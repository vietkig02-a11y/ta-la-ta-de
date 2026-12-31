// Bản Online · LINH THÚ và DANH HIỆU (tọa kỵ ở olthu.js). Model linh thú 8 hướng mượn của bản cốt truyện (assets/pets).
// · Linh thú: không có phẩm cấp, mỗi con một hiệu ứng riêng (olpetd.js); nở từ trứng, theo chủ đánh quái; chỉ lên cấp khi cùng chủ hạ quái (tối đa cấp 30, cứ 3 cấp của chủ mở 1 cấp)
// · Linh châu: bốn loại Lực · Thân · Thể · Khí (nhỏ 1 năng lượng, đại châu 10). Linh thú hấp thụ đủ 10 năng lượng thì chủ được +1 điểm tiềm năng cùng loại.
//   Mỗi ngày hấp thụ tối đa 100 năng lượng; mỗi dòng tiềm năng chứa được bao nhiêu điểm tùy cấp linh thú, cả bốn dòng đều đầy được. Linh châu không khóa, đem bán ở chợ được.
// · Thôn phệ: cho linh thú ăn trang bị thừa, mỗi món cho năng lượng theo phẩm và bậc; có độ no vơi dần theo giờ và giới hạn mỗi ngày.
// · Danh hiệu: đạt thành tích thì mở, đeo một danh hiệu để nhận chỉ số và hiện trên đầu
import { gioSv, ngayK } from './olgio.js?v=742025';
import { KIN } from './hk.js?v=742025';
import './oldata.js?v=742025';
import { orbTru } from './olkhoa.js?v=742025';
import { W, H, bus } from './core.js?v=742025';
import { addText, addFx, pfx, fitS, PFX } from './combat.js?v=742025';
import { ui, button, toast, note, FONT } from './ui.js?v=742025';
import { save } from './quest.js?v=742025';
import { PETS, EGGS, drawPet, addPet } from './pets.js?v=742025';
import { OPET, NEWPET, PIDS, SIDS, PET_LV, petSay, petProc, petBonus, eggRoll, eggOdds } from './olpetd.js?v=742025';
import { olState } from './online.js?v=742025';
import { OG_Q, ogState, ogWorn, ogFits, ogIcon, ogBackGems } from './olgear.js?v=742025';
import { TITLES, TB, titleStat, drawPlaque } from './oldanh.js?v=742025';
import { panel, txt, gbar } from './olui.js?v=742025';
import { linhIcon, cell } from './olart.js?v=742025';
import { mountTick, mountSpd, toggleMount, thuK } from './olthu.js?v=742025';
import { serverNews, loanTin, askBox } from './olbao.js?v=742025';
import { tach } from './olngu.js?v=742025';

const GOLD = '#d9b56a', INK = '#f3e9d2', DIM = '#b9ab8e';
const rgb = (c, a = 1) => `rgba(${c.join(',')},${a})`, vn = n => Math.round(n).toLocaleString('vi-VN');
const G = () => KIN.__tldGame, today = () => ngayK();
const PB = Object.fromEntries([...PETS, ...NEWPET].map((p, i) => [p.id, { ...p, i }])), colOf = id => (OPET[id] || {}).col || [217, 181, 106];
NEWPET.forEach((p, i) => addPet({ ...p, i: 12 + i }));
export const PET_MAXLV = 30, ORB_DAY = 100, EN_PT = 10;
const petTop = o => Math.min(PET_MAXLV, Math.floor(o.lv / 3) + 1);   // cứ 3 cấp của chủ mở thêm 1 cấp cho linh thú
// ---------- linh châu ----------
const O = (a, name, col, big) => ({ a, name: (big ? 'Đại ' : '') + name + ' Linh Châu', col, n: big ? 10 : 1 });
export const ORBS = { luc: O('str', 'Lực', [255, 140, 100]), than: O('agi', 'Thân', [150, 215, 255]), the: O('vit', 'Thể', [150, 230, 130]), khi: O('int', 'Khí', [205, 165, 255]), luc2: O('str', 'Lực', [255, 120, 80], 1), than2: O('agi', 'Thân', [120, 200, 255], 1), the2: O('vit', 'Thể', [130, 235, 110], 1), khi2: O('int', 'Khí', [190, 140, 255], 1) };
const AT = { str: ['Sức mạnh', 'luc'], agi: ['Thân pháp', 'than'], vit: ['Thể chất', 'the'], int: ['Tinh thần', 'khi'] };
for (const B of Object.values(ORBS)) B.desc = `Linh thú hấp thụ được ${B.n} năng lượng. Đủ 10 năng lượng thì chủ được +1 ${AT[B.a][0]}. Không khóa: đem bán ở chợ hoặc đổi cho người khác được.`;
export const orbsOf = o => o.orbs || (o.orbs = {});
export const orbIcon = (ctx, id, x, y, s) => linhIcon(ctx, id, x, y, s);
export const orbPrice = id => ORBS[id].n === 10 ? 5200 : 500;
const enOf = p => p.en || (p.en = { str: 0, agi: 0, vit: 0, int: 0 });
export const petCap = p => Math.round((10 + 3.33 * p.lv) * 1.25);   // điểm tối đa của MỖI dòng tiềm năng: bốn dòng riêng nhau, dòng nào cũng nuôi đầy được
export const petPts = p => { const e = enOf(p); return { str: e.str / EN_PT | 0, agi: e.agi / EN_PT | 0, vit: e.vit / EN_PT | 0, int: e.int / EN_PT | 0 }; };
const petNeed = lv => 120 + lv * 65;   // tính theo "số quái": quái thường 1, tinh anh 5, mốc máu boss 40
const EGG_PRICE = [500, 2000, 6000, 15000];
const DY = {}; const tDyn = (o, t) => { const n = performance.now(), q = DY[t.id]; if (q && q.o === o && n - q.n < 2500 && n >= q.n) return q.v; const v = !!t.ok(o); DY[t.id] = { o, n, v }; return v; };   // danh hiệu Đệ Nhất: xét lại vài giây một lần
const tOk = (o, t) => t.dyn ? tDyn(o, t) : !!(o.titlesU[t.id] || (t.ok(o) && (o.titlesU[t.id] = 1)));
const statTxt = titleStat;

function pstate(st) { const o = olState(st); o.pets = o.pets || { list: [], active: null, eggs: [0, 0, 0, 0], seq: 1 }; o.mounts = o.mounts || {}; o.ach = o.ach || {}; o.titlesU = o.titlesU || {}; if (o.pets.v !== 3) { for (const p of o.pets.list) { if (o.pets.v === 2) p.lv = Math.max(1, Math.ceil(p.lv * 0.3)); p.exp = 0; enOf(p); } o.pets.v = 3; } /* 100 cấp cũ quy về 30 cấp */ const d = today(); if (!o.pets.day || o.pets.day.d !== d) o.pets.day = { d, n: 0 }; return o; }
const actPet = o => o.lv >= PET_LV ? o.pets.list.find(x => x.uid === o.pets.active) : undefined;   // chủ dưới cấp 30: linh thú chưa theo được
export const petNow = o => o && o.pets ? actPet(o) || null : null, petHinh = (ctx, id, x, y, s) => petArt(ctx, id, x, y, s);   // bảng Trang bị 2
export const petSz = p => 51 + 0.47 * p.lv;   // linh thú luôn nhỏ hơn người, lớn dần theo cấp
const petHit = lv => 0.16 + 0.0093 * lv;     // đòn của linh thú: phần công lực của chủ
// chỉ số cộng (online.js olStats đọc)
KIN.__olBonus = st => {
  const o = pstate(st), b = { ...petBonus(o) };
  const t = TB[o.title]; if (t && tOk(o, t)) for (const [s, v] of Object.entries(t.b)) b[s] = (b[s] || 0) + v;
  return b;
};
// điểm tiềm năng do linh thú xuất chiến cộng cho chủ (olluat.js calc đọc)
KIN.__olPetAttr = o => { if (!o || !o.pets || !o.pets.list || o.lv < PET_LV) return null; const a = o.pets.list.find(x => x.uid === o.pets.active); return a && PB[a.id] ? petPts(a) : null; };

// ---------- trứng, lên cấp, hấp thụ ----------
function hatch(game, tier) {
  const o = pstate(game.state); if (!(o.pets.eggs[tier] > 0)) return; if (o.pets.list.length >= 12) { toast('Chuồng linh thú đã đầy (12).', false); return; }
  o.pets.eggs[tier]--; const P = PB[eggRoll(tier)], pet = { uid: o.pets.seq++, id: P.id, lv: 1, exp: 0 }; enOf(pet); o.pets.list.push(pet); if (!o.pets.active) o.pets.active = pet.uid; ui.petSel = pet.uid; ui.petDex = 0; ui.petNew = performance.now();
  toast(`Trứng nở: ${P.name} · ${OPET[P.id].tag}!`, true); if (OPET[P.id].w < 3) loanTin(`【Toàn server】 ${o.nm || 'Một đạo hữu'} ấp nở linh thú hiếm ${P.name}!`); bus.emit('sfx', 'nhat_hiem'); refresh(); save(game.state);
}
function petGain(game, pet, n) { const o = olState(game.state), top = petTop(o); if (pet.lv >= top) return; pet.exp += n * thuK(o, 'petx'); let up = 0; while (pet.lv < top && pet.exp >= petNeed(pet.lv)) { pet.exp -= petNeed(pet.lv); pet.lv++; up++; } if (pet.lv >= top) pet.exp = 0; if (up) { note(`${PB[pet.id].name} lên cấp ${pet.lv}`, colOf(pet.id)); if (RT.a) addFx('ring', RT.a.x, RT.a.y - 30, { color: '#ffe7a8', life: 0.6 }); refresh(); } }
export function absorb(game, id, all) {
  const o = pstate(game.state), pet = actPet(o), B = ORBS[id], inv = orbsOf(o); if (!pet) return toast('Hãy cho một linh thú xuất chiến trước.', false); if (!(inv[id] > 0)) return toast(`Chưa có ${B.name}. Hạ quái, đánh boss hoặc mua ở chợ.`, false);
  const room = petCap(pet) * EN_PT - enOf(pet)[B.a], left = ORB_DAY - o.pets.day.n; if (left < B.n) return toast('Hôm nay linh thú đã hấp thụ đủ, mai lại tiếp tục.', false); if (room < B.n) return toast(`Dòng ${AT[B.a][0]} của ${PB[pet.id].name} đã đầy ${petCap(pet)} điểm. Nuôi dòng khác hoặc cho nó lên cấp.`, false);
  const k = all ? Math.min(inv[id], Math.floor(left / B.n), Math.floor(room / B.n)) : 1, e = enOf(pet), p0 = e[B.a] / EN_PT | 0; orbTru(o, id, k); o.pets.day.n += k * B.n; e[B.a] += k * B.n; const up = (e[B.a] / EN_PT | 0) - p0; toast(up ? `Linh thú hấp thụ ${k} viên: +${up} ${AT[B.a][0]} cho chủ` : `Linh thú hấp thụ ${k} viên (+${k * B.n} năng lượng)`, false); ui.petFx = { a: B.a, t: performance.now() }; bus.emit('sfx', up ? 'hoc_chieu' : 'nhat'); refresh(); save(game.state);
}
// ---------- THÔN PHỆ TRANG BỊ THỪA ----------
// mỗi món cho linh thú một lượng năng lượng theo phẩm và bậc, đủ 10 thì chủ được +1 điểm tiềm năng của loại tương ứng.
// Độ no tối đa 100, tự vơi 6 mỗi giờ (kể cả lúc không chơi); mỗi ngày thôn phệ nhiều nhất 150 năng lượng.
export const EAT_FULL = 100, EAT_DAY = 150, EAT_HR = 6;
const EAT_AT = { vukhi: 'str', hoyen: 'str', giay: 'agi', nhan: 'agi', ao: 'vit', quan: 'vit', dai: 'vit', mu: 'int', daychuyen: 'int', ngocboi: 'int' };
export const eatVal = it => Math.max(1, Math.round([1, 2, 4, 7, 12, 20][it.q] * (0.6 + 0.08 * it.t)));
const fullOf = p => { const n = gioSv(), f = p.fu || (p.fu = { v: 0, t: n }); f.v = Math.max(0, f.v - Math.max(0, n - f.t) / 3600000 * EAT_HR); f.t = n; return f.v; };
const eatDay = o => { const d = today(); if (!o.pets.eat || o.pets.eat.d !== d) o.pets.eat = { d, n: 0 }; return o.pets.eat; };
const eatList = (st, f) => { const g = ogState(st); return g.bag.filter(it => !ogWorn(g, it) && !it.lock && f.q[it.q] && !(f.other && ogFits(st, it))).sort((a, b) => a.q - b.q || a.t - b.t); };
export function devour(game, L) {
  const st = game.state, o = pstate(st), g = ogState(st), pet = actPet(o), D = eatDay(o); if (!pet) return toast('Hãy cho một linh thú theo chủ trước.', false); if (!L.length) return toast('Không có món nào hợp điều kiện.', false);
  const e = enOf(pet), p0 = petPts(pet), used = new Set(); let sum = 0, why = '';
  for (const it of L) { if (ogWorn(g, it) || it.lock) continue; const v = eatVal(it), room = petCap(pet) * EN_PT - e[EAT_AT[it.slot]]; if (room <= 0) { why = `dòng ${AT[EAT_AT[it.slot]][0]} đã đầy ${petCap(pet)} điểm`; continue; } if (fullOf(pet) + v > EAT_FULL) { why = `linh thú đã no, chừng ${Math.max(1, Math.ceil((fullOf(pet) + v - EAT_FULL) / EAT_HR))} giờ nữa ăn tiếp được`; break; } if (D.n + v > EAT_DAY) { why = 'hôm nay đã thôn phệ đủ, mai lại tiếp tục'; break; }
    const k = Math.min(v, room); e[EAT_AT[it.slot]] += k; pet.fu.v += v; D.n += v; sum += k; used.add(it); ogBackGems(o, it); ui.petFx = { a: EAT_AT[it.slot], t: performance.now() }; }
  if (!used.size) { toast(why[0].toUpperCase() + why.slice(1) + '.', false); return; }
  g.bag = g.bag.filter(it => !used.has(it)); const p1 = petPts(pet), up = Object.keys(AT).filter(a => p1[a] > p0[a]).map(a => `+${p1[a] - p0[a]} ${AT[a][0]}`); toast(`Thôn phệ ${used.size} món, +${sum} năng lượng${up.length ? ' · chủ được ' + up.join(', ') : ''}${why ? ' · ' + why : ''}`, false); bus.emit('sfx', up.length ? 'hoc_chieu' : 'nhat'); refresh(); save(st);
}
// linh châu rơi (olboss.js gọi khi đánh boss): n viên nhỏ, từ cấp 60 có thể ra đại châu
KIN.__olOrbDrop = (game, e, n = 1) => { for (let i = 0; i < n; i++) { const big = e.olLv >= 40 && Math.random() < 0.16, id = ['luc', 'than', 'the', 'khi'][Math.random() * 4 | 0] + (big ? '2' : ''), B = ORBS[id], a = Math.random() * 6.28, give = (x, y) => { const o = olState(G().state), v = orbsOf(o); v[id] = (v[id] || 0) + 1; addText(x, y - 130, `+1 ${B.name}`, rgb(B.col), 15); };
  if (KIN.__olLoot) KIN.__olLoot({ cat: 'other', col: B.col, x: e.x + Math.cos(a) * 60, y: e.y + 16 + Math.sin(a) * 34, icon: (c, x, y, s) => orbIcon(c, id, x, y, s), give }); else give(e.x, e.y); } };
// mã admin3: 2 trứng hiếm nhất, linh thú đang theo lên thêm 10 cấp, bụng đói lại để thử thôn phệ
// mã admin10: mọi linh thú trong chuồng đạt cấp 30, đầy cả bốn dòng; chuồng trống thì tặng một con hiếm nhất
KIN.__olPetMax = o => {
  pstate({ ol: o }); let moi = ''; if (!o.pets.list.length) { const id = Object.keys(OPET).sort((a, b) => OPET[a].w - OPET[b].w)[0], pet = { uid: o.pets.seq++, id, lv: 1, exp: 0 }; o.pets.list.push(pet); moi = `Tặng ${PB[id].name}. `; } if (!actPet(o)) o.pets.active = o.pets.list[0].uid;
  for (const p of o.pets.list) { p.lv = PET_MAXLV; p.exp = 0; p.fu = null; const top = petCap(p) * EN_PT; p.en = { str: top, agi: top, vit: top, int: top }; }
  const a = actPet(o) || o.pets.list[0], P = petPts(a); return `${moi}${o.pets.list.length} linh thú đạt cấp ${PET_MAXLV}, đầy năng lượng. ${PB[a.id].name} đang theo chủ cộng ${Object.entries(P).filter(([, v]) => v).map(([k, v]) => `+${v} ${AT[k][0]}`).join(', ')}${o.lv < PET_LV ? ` (chủ đạt cấp ${PET_LV} thì linh thú mới đi theo)` : ''}.`;
};
KIN.__olPetTest = o => { pstate({ ol: o }); o.pets.eggs[3] = (o.pets.eggs[3] || 0) + 2; const a = actPet(o); if (a) { a.lv = Math.min(petTop(o), a.lv + 10); a.exp = 0; a.fu = null; } o.pets.eat = null; return `2 ${EGGS[3].name}, `; };
function refresh() { if (KIN.__olRefresh) KIN.__olRefresh(); }
bus.on('enemy_dead', ({ e }) => {
  const game = G(); if (!game || !game.state || !game.state.online || !e || e.olLv == null || e._petDone) return; e._petDone = true;
  const o = pstate(game.state), kind = e.olKind || 'mob', big = kind === 'boss' || kind === 'world', gap = Math.abs(e.olLv - o.lv);
  if (big && !e._key) o.ach.boss = (o.ach.boss || 0) + 1; const pet = actPet(o); if (pet && RT.a && !RT.a.hidden) petGain(game, pet, (big ? 20 : kind === 'elite' ? 5 : 1) * (gap <= 10 ? 1 : 0.15)); if (KIN.__olThapCap(e)) return;
  if (!big && gap <= 10 && Math.random() < (kind === 'elite' ? 0.2 : 0.022)) KIN.__olOrbDrop(game, e, 1);
  const ch = big ? 0.3 : kind === 'elite' ? 0.04 : 0.002; if (Math.random() < ch) { const tier = big ? (Math.random() < 0.3 ? 2 : 1) : 0; o.pets.eggs[tier]++; note(`Nhặt được ${EGGS[tier].name}! (U để ấp)`, [255, 230, 160]); }
});
bus.on('ol_moc', () => { const g = G(); if (!g || !g.state || !g.state.online) return; const o = pstate(g.state), pet = actPet(o); if (pet) petGain(g, pet, 40); });
bus.on('ol_dg_win', () => { const g = G(); if (g && g.state) { const o = pstate(g.state); o.ach.dg = (o.ach.dg || 0) + 1; } });
bus.on('ol_pk_win', () => { const g = G(); if (g && g.state) { const o = pstate(g.state); o.ach.pk = (o.ach.pk || 0) + 1; } });

// ---------- linh thú đi theo, đánh quái ----------
const RT = { a: null };
export function petActors() { return RT.a && !RT.a.hidden ? [RT.a] : []; }
export function olPetTick(game, dt) {
  const st = game.state, p = game.player; if (!st || !st.online || !p) { RT.a = null; return; } const o = pstate(st);
  RT.tT = (RT.tT || 0) - dt; if (RT.tT <= 0) { RT.tT = 2; for (const t of TITLES) if (t.dyn) { const v = tDyn(o, t); if (v !== !!o.titlesU[t.id]) { o.titlesU[t.id] = v ? 1 : 0; if (v || t.dyn < 2 || o.title === t.id) toast(v ? `${t.dyn > 1 ? 'Võ Đài' : 'Đứng đầu Bảng vàng'}: nhận danh hiệu 「${t.name}」 (mở Danh hiệu để đeo)` : t.dyn > 1 ? `Mùa Võ Đài mới đã xong, danh hiệu 「${t.name}」 hết hạn` : `Có người vượt lên, danh hiệu 「${t.name}」 đã sang tay kẻ khác`, v); if (o.title === t.id || v) refresh(game); } } else if (!o.titlesU[t.id] && t.ok(o)) { o.titlesU[t.id] = 1; note(`Mở danh hiệu 「${t.name}」 (mở Danh hiệu để đeo)`, [255, 207, 106]); } }
  mountTick(game, dt, o);
  const pet = actPet(o); if (!pet || !PB[pet.id]) { RT.a = null; return; }
  let a = RT.a; if (!a || a.pet !== pet) a = RT.a = { isPet: true, pet, x: p.x - 70, y: p.y + 20, cd: 1, t: 0, face: 1, hop: 0, dir: 0, draw(ctx) { drawPet(ctx, this); } };
  const E = OPET[pet.id] || {}; a.col = colOf(pet.id); a.t += dt; a.cd -= dt; a.sz = petSz(pet); a.hidden = !!(p.hidden || game.cutscene);
  let tg = null, bd = 450; for (const e of [...game.enemies, ...(KIN.__olPvpList ? KIN.__olPvpList(1) : [])]) { if (e.dead || e.friendly || e.yielded) continue; const d = Math.hypot(e.x - p.x, e.y - p.y); if (d < bd) { bd = d; tg = e; } }
  const tx = tg ? tg.x + (a.x < tg.x ? -60 : 60) : p.x - 70, ty = tg ? tg.y + 6 : p.y + 24, dx = tx - a.x, dy = ty - a.y, l = Math.hypot(dx, dy), sp = Math.max(280, p.speed * 1.1);
  if (l > 8) { const k = Math.min(l, sp * dt * (l > 500 ? 3 : 1)); a.x += dx / l * k; a.y += dy / l * k; if (Math.abs(dx) > 3) a.face = dx < 0 ? -1 : 1; a.dir = dir8(dx, dy); a.hop += dt * 10; a.movT = 0.15; }
  a.movT = (a.movT || 0) - dt; if (l > 900) { a.x = p.x - 60; a.y = p.y + 20; }
  if (tg && a.cd <= 0 && Math.hypot(tg.x - a.x, (tg.y - a.y) * 1.3) < 95) {
    a.cd = 1.2; a.lunge = 0.18; a.dir = dir8(tg.x - a.x, tg.y - a.y); if (KIN.__olDmg(tg, 0, p, { olK: petHit(pet.lv), stagger: 0.15, pet: 1 })) { petProc(pet.id, pet.lv, tg, p); if (E.nuot) KIN.__olPetNuot(game, p, tg); }
    if (E.el && PFX[E.el]) pfx(E.el, tg.x, tg.y - 45, { s: fitS(E.el, 95), world: true, speed: 1.3 });
  }
  if (a.lunge > 0) a.lunge -= dt;
}
const dir8 = (dx, dy) => { const a = Math.atan2(dy, dx); return [6, 7, 0, 1, 2, 3, 4, 5][((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8]; };

// ---------- BẢNG LINH THÚ (U) ----------
const box = (ctx, x, y, w, h, on, r = 10) => { ctx.fillStyle = on ? 'rgba(255,214,130,0.17)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); if (on) { ctx.strokeStyle = '#ffe28a'; ctx.lineWidth = 2; ctx.stroke(); } };
function petPreview(ctx, id, lv, x, y, sc = 1, turn = true) { const t = performance.now(), a = { isPet: true, noName: 1, pet: { id, lv }, x: 0, y: 0, face: 1, hop: t / 120, dir: turn ? Math.floor(t / 1200) % 8 : 0, t: 0, movT: 0.1 }; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); drawPet(ctx, a); ctx.restore(); }
const petArt = (ctx, id, cx, by, h) => { const i = PB[id].i; if (!(i < 12 ? cell(ctx, 'olu_pets', 4, 4, i, cx, by, h, { py: 0.965 }) : i < 16 ? cell(ctx, 'olu_pets2', 4, 1, i - 12, cx, by, h, { py: 0.965 }) : i < 20 ? cell(ctx, 'olu_pets3', 4, 1, i - 16, cx, by, h, { py: 0.965 }) : cell(ctx, 'olu_pets4', 4, 1, i - 20, cx, by, h, { py: 0.965 }))) petPreview(ctx, id, 1, cx, by, h / 100, false); };
const eggArt = (ctx, t, cx, cy, h) => cell(ctx, 'olu_pets', 4, 4, 12 + t, cx, cy, h);
export function drawPetPanel(ctx, game) {
  const st = game.state, o = pstate(st), w = 1200, h = 676, x = W / 2 - w / 2, y = H / 2 - h / 2, now = performance.now(); ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.98 });
  txt(ctx, 'Linh Thú', x + 28, y + 42, 26, GOLD, { bold: true }); button(ctx, 'Tọa kỵ', x + 170, y + 16, 120, 36, () => { ui.panel = 'olthu'; }, { size: 15 }); [['Chuồng thú', 0], ['Đồ giám', 1], ['✦ Tứ Linh', 2]].forEach(([nm, k], i) => button(ctx, nm, x + 298 + i * 122, y + 16, 116, 36, () => { ui.petDex = k; }, { size: 15, primary: (ui.petDex || 0) === k })); if (ui.petDex !== 1) txt(ctx, `Bạc ${vn(o.gold)} · tiên thạch ${vn(o.tt || 0)}`, x + w - 80, y + 41, 17, '#ffd76a', { align: 'right', bold: true, max: 420 }); button(ctx, '✕', x + w - 58, y + 14, 40, 36, () => { ui.panel = null; }, { size: 16 });
  if (ui.petDex === 2) return drawTuLinh(ctx, game, o, x, y, w, h);
  if (ui.petDex) return drawDex(ctx, o, x, y, w, h);
  // trái: danh sách
  const L = o.pets.list, act = actPet(o); let sel = L.find(p => p.uid === ui.petSel) || act || L[0]; txt(ctx, `Chuồng thú ${L.length}/12`, x + 26, y + 82, 16, INK, { bold: true });
  for (let i = 0; i < 12; i++) { const cx = x + 22 + (i % 3) * 114, cy = y + 94 + Math.floor(i / 3) * 92, p = L[i]; box(ctx, cx, cy, 108, 87, p && p === sel); if (!p) { txt(ctx, 'trống', cx + 54, cy + 48, 13, 'rgba(217,181,106,0.4)', { align: 'center' }); continue; } const P = PB[p.id]; petArt(ctx, p.id, cx + 54, cy + 68, 66); ctx.fillStyle = 'rgba(12,8,6,0.82)'; ctx.fillRect(cx + 3, cy + 66, 102, 18); txt(ctx, `cấp ${p.lv}${p === act ? ' · theo chủ' : ''}`, cx + 54, cy + 79, 12.5, rgb(colOf(p.id)), { align: 'center', bold: true, max: 98 }); ui.buttons.push({ x: cx, y: cy, w: 108, h: 87, onClick: () => { ui.petSel = p.uid; } }); }
  // trứng
  txt(ctx, 'Trứng linh thú', x + 26, y + 482, 16, INK, { bold: true }); EGGS.forEach((E, t) => { const cx = x + 22 + t * 86, cy = y + 492, n = o.pets.eggs[t] || 0; box(ctx, cx, cy, 80, 168);
    ctx.save(); if (!n) ctx.globalAlpha = 0.6; eggArt(ctx, t, cx + 40, cy + 34 + (n ? Math.sin(now / 420 + t) * 2 : 0), 62); ctx.restore(); if (n) { ctx.fillStyle = '#c8321e'; ctx.beginPath(); ctx.arc(cx + 66, cy + 14, 11, 0, 7); ctx.fill(); txt(ctx, String(n), cx + 66, cy + 18.5, 12.5, '#fff', { align: 'center', bold: true }); }
    txt(ctx, E.name.replace(' Thú Noãn', ''), cx + 40, cy + 84, 15, ['#cfc8b8', '#7fe08a', '#8fb4ff', '#ffb347'][t], { align: 'center', bold: true });
    button(ctx, 'Ấp', cx + 5, cy + 92, 70, 34, () => hatch(game, t), { size: 14, primary: n > 0 }); button(ctx, `${EGG_PRICE[t] >= 1000 ? EGG_PRICE[t] / 1000 + 'k' : EGG_PRICE[t]} bạc`, cx + 5, cy + 130, 70, 32, () => { if (o.gold < EGG_PRICE[t]) return toast('Không đủ bạc.', false); o.gold -= EGG_PRICE[t]; o.pets.eggs[t] = (o.pets.eggs[t] || 0) + 1; bus.emit('sfx', 'bac'); save(st); }, { size: 12 }); });
  // giữa: linh thú đang xem
  const mx = x + 378, mw = 372; box(ctx, mx, y + 66, mw, 594); if (!sel) { txt(ctx, 'Chưa có linh thú.', mx + mw / 2, y + 320, 18, INK, { align: 'center' }); txt(ctx, 'Mua hoặc nhặt trứng rồi bấm Ấp.', mx + mw / 2, y + 348, 15, DIM, { align: 'center' }); }
  else { const P = PB[sel.id], QC = colOf(sel.id), cx = mx + mw / 2, g = ctx.createRadialGradient(cx, y + 230, 10, cx, y + 230, 170); g.addColorStop(0, rgb(QC, 0.3)); g.addColorStop(1, rgb(QC, 0)); ctx.fillStyle = g; ctx.fillRect(mx, y + 66, mw, 330); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(cx, y + 316, 84, 15, 0, 0, 7); ctx.fill();
    petArt(ctx, sel.id, cx, y + 316 + Math.sin(now / 700) * 4, 188); if (ui.petFx && now - ui.petFx.t < 900 && sel === act) { const k = (now - ui.petFx.t) / 900, c = ORBS[AT[ui.petFx.a][1]].col; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) { const a = i * 0.45 + k * 3, r = (1 - k) * 150; ctx.fillStyle = rgb(c, 1 - k); ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r, y + 230 + Math.sin(a) * r * 0.7, 6 * (1 - k) + 2, 0, 7); ctx.fill(); } ctx.restore(); }
    txt(ctx, P.name, cx, y + 98, 22, rgb(QC), { align: 'center', bold: true }); txt(ctx, `cấp ${sel.lv}/${PET_MAXLV}`, cx, y + 122, 15, INK, { align: 'center' }); gbar(ctx, mx + 24, y + 340, mw - 48, 20, sel.lv >= petTop(o) ? 1 : sel.exp / petNeed(sel.lv), '#9fe68a', '#2f6a34', sel.lv >= PET_MAXLV ? 'Đã đạt cấp tối đa' : sel.lv >= petTop(o) ? `Chủ đạt cấp ${sel.lv * 3} mới lên tiếp` : `${Math.floor(sel.exp)} / ${petNeed(sel.lv)} quái`);
    ctx.fillStyle = rgb(QC, 0.12); ctx.beginPath(); ctx.roundRect(mx + 16, y + 370, mw - 32, 72, 10); ctx.fill(); ctx.strokeStyle = rgb(QC, 0.55); ctx.lineWidth = 1.5; ctx.stroke(); txt(ctx, OPET[sel.id].tag, cx, y + 392, 16, rgb(QC), { align: 'center', bold: true }); wrap(ctx, petSay(sel.id, sel.lv), cx, y + 413, mw - 56, 14, 18, '#f6eedc', 2); txt(ctx, `Đòn đánh ${Math.round(petHit(sel.lv) * 100)}% công lực của chủ mỗi 1,2 giây`, cx, y + 466, 13.5, INK, { align: 'center', max: mw - 30 });
    const pt = petPts(sel); txt(ctx, `Tiềm năng cho chủ: +${pt.str} · +${pt.agi} · +${pt.vit} · +${pt.int}`, cx, y + 488, 14, '#ffe28a', { align: 'center', max: mw - 30 }); wrap(ctx, P.d || '', cx, y + 511, mw - 50, 13, 17, DIM, 2);
    const on = sel === act; button(ctx, o.lv < PET_LV ? `Theo chủ từ cấp ${PET_LV}` : on ? 'Cho nghỉ' : 'Cho theo chủ', mx + 24, y + 546, 210, 46, () => { if (o.lv < PET_LV) return toast(`Linh thú chỉ theo chủ từ cấp ${PET_LV}.`, false); o.pets.active = on ? null : sel.uid; refresh(); save(st); }, { size: 17, primary: !on && o.lv >= PET_LV }); const ask = ui.petAsk === sel.uid && ui.petAskT > now; button(ctx, ask ? 'Bấm lại' : 'Thả đi', mx + 246, y + 546, 102, 46, () => { if (!ask) { ui.petAsk = sel.uid; ui.petAskT = now + 3000; return; } o.pets.list = L.filter(p => p !== sel); if (on) o.pets.active = null; ui.petSel = null; refresh(); save(st); }, { size: 14 });
    txt(ctx, 'Cùng chủ hạ quái (chênh không quá 10 cấp) để lên cấp, tối đa cấp 30.', cx, y + 622, 13.5, DIM, { align: 'center', max: mw - 24 }); txt(ctx, 'Cứ 3 cấp của chủ mở thêm 1 cấp cho linh thú.', cx, y + 642, 13.5, DIM, { align: 'center', max: mw - 24 }); }
  // phải: hấp thụ linh châu · thôn phệ trang bị
  const rx = x + 766, rw = w - 788, eat = ui.petTab === 'eat'; button(ctx, 'Linh châu', rx, y + 66, rw / 2 - 4, 38, () => { ui.petTab = 'orb'; }, { size: 15, primary: !eat }); button(ctx, 'Thôn phệ đồ thừa', rx + rw / 2 + 4, y + 66, rw / 2 - 4, 38, () => { ui.petTab = 'eat'; }, { size: 15, primary: eat });
  if (eat) return drawEat(ctx, game, o, act, rx, y, rw);
  const inv = orbsOf(o); gbar(ctx, rx, y + 110, rw, 18, o.pets.day.n / ORB_DAY, '#ffcf6a', '#8a5a1a', `Hôm nay đã hút ${o.pets.day.n}/${ORB_DAY} năng lượng`);
  Object.entries(AT).forEach(([a, [nm, id]], i) => { const cy = y + 134 + i * 116, e = act ? enOf(act)[a] : 0, B = ORBS[id]; box(ctx, rx, cy, rw, 111); txt(ctx, nm, rx + 14, cy + 27, 18, rgb(B.col), { bold: true }); txt(ctx, act ? `+${e / EN_PT | 0}/${petCap(act)}` : '', rx + rw - 14, cy + 27, 16, act && e >= petCap(act) * EN_PT ? '#9fe68a' : '#ffe28a', { align: 'right', bold: true }); gbar(ctx, rx + 122, cy + 14, rw - 226, 15, act ? e / (petCap(act) * EN_PT) : 0, rgb(B.col), 'rgba(60,40,30,1)', !act ? '' : e >= petCap(act) * EN_PT ? 'đã đầy' : `thêm ${EN_PT - e % EN_PT} năng lượng: +1`);
    [id, id + '2'].forEach((k, j) => { const c = rx + 12 + j * ((rw - 20) / 2), n = inv[k] || 0, q = ORBS[k], bw = (rw - 28) / 2; ctx.save(); if (!n) ctx.globalAlpha = 0.45; orbIcon(ctx, k, c, cy + 40, 60); ctx.restore(); txt(ctx, String(n), c + 56, cy + 98, 15, '#fff', { align: 'right', bold: true }); button(ctx, 'Hút 1 viên', c + 66, cy + 39, bw - 74, 30, () => absorb(game, k), { size: 12.5, primary: n > 0 && !!act }); button(ctx, 'Hút hết', c + 66, cy + 73, bw - 74, 30, () => absorb(game, k, true), { size: 12.5 }); }); });
  txt(ctx, act ? `${PB[act.id].name}: mỗi dòng tới ${petCap(act)} điểm, nuôi đầy được cả bốn dòng.` : 'Cho một linh thú theo chủ để bắt đầu hấp thụ.', rx, y + 616, 14.5, INK, { max: rw }); txt(ctx, '10 năng lượng = 1 điểm. Linh châu rơi từ quái, tinh anh, boss; mua bán được ở chợ.', rx, y + 638, 13.5, DIM, { max: rw });
}
// mục Thôn phệ: chọn phẩm muốn cho ăn, bấm một món để cho ăn lẻ, hoặc cho ăn hết
const EF = { q: [true, true, false, false, false, false], other: false };
function drawEat(ctx, game, o, act, rx, y, rw) {
  const st = game.state, D = eatDay(o), fv = act ? fullOf(act) : 0, now = performance.now(); gbar(ctx, rx, y + 112, rw / 2 - 5, 22, fv / EAT_FULL, '#9fe68a', '#2f6a34', `Độ no ${Math.round(fv)}/${EAT_FULL}`); gbar(ctx, rx + rw / 2 + 5, y + 112, rw / 2 - 5, 22, D.n / EAT_DAY, '#ffcf6a', '#8a5a1a', `Hôm nay ${D.n}/${EAT_DAY}`);
  const qw = (rw - 5 * 5) / 6; OG_Q.forEach((Q, i) => { const cx = rx + i * (qw + 5), on = EF.q[i]; ctx.fillStyle = on ? `rgba(${Q.rgb},0.3)` : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(cx, y + 142, qw, 34, 8); ctx.fill(); ctx.strokeStyle = on ? Q.col : 'rgba(217,181,106,0.35)'; ctx.lineWidth = on ? 2 : 1; ctx.stroke(); txt(ctx, Q.name, cx + qw / 2, y + 164, 14, on ? Q.col : DIM, { align: 'center', bold: on }); ui.buttons.push({ x: cx, y: y + 142, w: qw, h: 34, onClick: () => { EF.q[i] = !EF.q[i]; ui.eatPg = 0; } }); });
  const L = eatList(st, EF), C = 6, R = 4, S = 63, G1 = (rw - C * S) / (C - 1), np = Math.max(1, Math.ceil(L.length / (C * R))), pg = ui.eatPg = Math.min(ui.eatPg || 0, np - 1);
  for (let i = 0; i < C * R; i++) { const it = L[pg * C * R + i], cx = rx + (i % C) * (S + G1), cy = y + 184 + Math.floor(i / C) * (S + 19); if (!it) { ctx.fillStyle = 'rgba(255,255,255,0.035)'; ctx.beginPath(); ctx.roundRect(cx, cy, S, S, 7); ctx.fill(); continue; } ogIcon(ctx, it, cx, cy, S); const B = ORBS[AT[EAT_AT[it.slot]][1]]; txt(ctx, `+${eatVal(it)} ${{ str: 'Lực', agi: 'Thân', vit: 'Thể', int: 'Khí' }[EAT_AT[it.slot]]}`, cx + S / 2, cy + S + 14, 13, rgb(B.col), { align: 'center', bold: true, max: S + 4 });
    const big = it.q >= 3 || it.lv > 0, ask = ui.eatAsk === it.uid && ui.eatAskT > now; if (ask) { ctx.fillStyle = 'rgba(20,8,6,0.78)'; ctx.fillRect(cx, cy + S / 2 - 14, S, 28); txt(ctx, 'Bấm lại', cx + S / 2, cy + S / 2 + 5, 13.5, '#ffb09a', { align: 'center', bold: true }); } ui.buttons.push({ x: cx, y: cy, w: S, h: S + 16, onClick: () => { if (big && !ask) { ui.eatAsk = it.uid; ui.eatAskT = performance.now() + 3000; return; } devour(game, [it]); } }); }
  if (!L.length) txt(ctx, 'Túi không có món nào thuộc phẩm đang chọn.', rx + rw / 2, y + 340, 15, INK, { align: 'center', max: rw - 20 });
  const y2 = y + 184 + R * (S + 19) + 4; button(ctx, EF.other ? '✓ Chỉ đồ hệ khác' : 'Chỉ đồ hệ khác', rx, y2, 128, 38, () => { EF.other = !EF.other; ui.eatPg = 0; }, { size: 13.5, primary: EF.other }); if (np > 1) { button(ctx, '◀', rx + 134, y2, 36, 38, () => { ui.eatPg = Math.max(0, pg - 1); }, { size: 13 }); txt(ctx, `${pg + 1}/${np}`, rx + 191, y2 + 25, 14, INK, { align: 'center' }); button(ctx, '▶', rx + 212, y2, 36, 38, () => { ui.eatPg = Math.min(np - 1, pg + 1); }, { size: 13 }); }
  { const sum = L.reduce((a, it) => a + eatVal(it), 0), ask = ui.eatAll > now, bx = rx + (np > 1 ? 254 : 134); button(ctx, ask ? 'Bấm lại để ăn' : `Cho ăn hết ${L.length} món`, bx, y2, rw - (bx - rx), 38, () => { if (!ask && L.some(it => it.q >= 3 || it.lv > 0)) { ui.eatAll = performance.now() + 3000; return; } ui.eatAll = 0; devour(game, L); }, { size: 14.5, primary: L.length > 0 && !!act }); void sum; }
  const pt = act ? petPts(act) : null; txt(ctx, act ? `Đang cộng cho chủ: +${pt.str} Lực · +${pt.agi} Thân · +${pt.vit} Thể · +${pt.int} Khí (mỗi dòng tới ${petCap(act)})` : 'Cho một linh thú theo chủ rồi mới cho ăn được.', rx, y2 + 60, 14, '#ffe28a', { max: rw, bold: true });
  wrapL(ctx, `Vũ khí, hộ uyển tăng Sức mạnh · giày, nhẫn tăng Thân pháp · y phục, hạ y, đai tăng Thể chất · mũ, dây chuyền, ngọc bội tăng Tinh thần. Đủ 10 năng lượng được 1 điểm. Độ no vơi ${EAT_HR} mỗi giờ.`, rx, y2 + 81, rw, 13, 17, DIM, 3);
}
// TỨ LINH: bốn thần thú trấn bốn phương, chỉ đổi bằng tiên thạch, mỗi con một lần
function drawTuLinh(ctx, game, o, x, y, w, h) {
  txt(ctx, 'Tứ Linh trấn bốn phương · không nở từ trứng, chỉ thỉnh về bằng tiên thạch. Vẫn lên cấp, hút linh châu, thôn phệ như linh thú thường.', x + w / 2, y + 82, 14.5, INK, { align: 'center', max: w - 60 });
  SIDS.forEach((id, i) => { const cw = 280, cx = x + 20 + i * 290, cy = y + 98, C = colOf(id), E = OPET[id], P = PB[id], has = o.pets.list.some(p => p.id === id), mid = cx + cw / 2; ctx.fillStyle = rgb(C, 0.1); ctx.beginPath(); ctx.roundRect(cx, cy, cw, 562, 12); ctx.fill(); ctx.strokeStyle = rgb(C, has ? 0.95 : 0.45); ctx.lineWidth = has ? 2.5 : 1.5; ctx.stroke();
    const g = ctx.createRadialGradient(mid, cy + 170, 10, mid, cy + 170, 150); g.addColorStop(0, rgb(C, 0.4)); g.addColorStop(1, rgb(C, 0)); ctx.fillStyle = g; ctx.fillRect(cx, cy, cw, 320); petPreview(ctx, id, 30, mid, cy + 262, 2.3); txt(ctx, ['Đông', 'Tây', 'Nam', 'Bắc'][i], cx + 18, cy + 34, 17, rgb(C), { bold: true });
    txt(ctx, P.name, mid, cy + 316, 23, rgb(C), { align: 'center', bold: true }); txt(ctx, E.tag, mid, cy + 342, 15, '#ffe9b0', { align: 'center', bold: true }); wrap(ctx, petSay(id, PET_MAXLV), mid, cy + 370, cw - 36, 16, 21, '#9fe68a', 2); wrap(ctx, P.d, mid, cy + 420, cw - 36, 13.5, 18, DIM, 4);
    button(ctx, has ? '✓ Đã thỉnh về' : `Thỉnh · ${E.tt} tiên thạch`, cx + 22, cy + 500, cw - 44, 46, () => { if (has) return; if ((o.tt || 0) < E.tt) return toast(`Cần ${E.tt} tiên thạch.`, false); if (o.pets.list.length >= 12) return toast('Chuồng linh thú đã đầy (12).', false);
      askBox({ title: `Thỉnh ${P.name}?`, icon: (c, X, Y, s) => petArt(c, id, X + s / 2, Y + s, s), lines: [[petSay(id, PET_MAXLV), '#9fe68a', true], [`Giá ${E.tt} tiên thạch, đang có ${vn(o.tt || 0)}.`], [`Linh thú theo chủ được từ cấp ${PET_LV}.`]], btn: `Thỉnh · ${E.tt} tiên thạch`, fn: () => { if ((o.tt || 0) < E.tt || o.pets.list.some(p => p.id === id)) return; o.tt -= E.tt; const pet = { uid: o.pets.seq++, id, lv: 1, exp: 0 }; enOf(pet); o.pets.list.push(pet); if (!o.pets.active) o.pets.active = pet.uid; ui.petSel = pet.uid; ui.petDex = 0; toast(`${P.name} đã nhận chủ!`, true); serverNews(`【Toàn server】 ${o.nm || 'Một đạo hữu'} thỉnh được thần thú ${P.name}!`, { col: '#ffd76a' }); bus.emit('sfx', 'nhat_hiem'); refresh(); save(game.state); } }); }, { size: 16, primary: !has && (o.tt || 0) >= E.tt }); });
}
// ĐỒ GIÁM: mọi linh thú, hiệu ứng và tỉ lệ nở
function drawDex(ctx, o, x, y, w, h) {
  const t = ui.petEgg ?? 2, O1 = eggOdds(t), own = new Set(o.pets.list.map(p => p.id)); txt(ctx, 'Tỉ lệ nở:', x + 680, y + 41, 14.5, INK); EGGS.forEach((E, i) => button(ctx, E.name.replace(' Thú Noãn', ''), x + 750 + i * 94, y + 18, 88, 32, () => { ui.petEgg = i; }, { size: 13.5, primary: i === t }));
  [...PIDS].sort((a, b) => OPET[a].w - OPET[b].w).forEach((id, i) => { const cw = 285, ch = 114, cx = x + 22 + (i % 4) * (cw + 6), cy = y + 70 + Math.floor(i / 4) * (ch + 5), C = colOf(id), has = own.has(id); ctx.fillStyle = has ? rgb(C, 0.14) : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 10); ctx.fill(); ctx.strokeStyle = rgb(C, has ? 0.8 : 0.3); ctx.lineWidth = has ? 2 : 1; ctx.stroke(); petArt(ctx, id, cx + 48, cy + 88, 78); txt(ctx, `${(O1[id] * 100).toFixed(O1[id] < 0.01 ? 2 : 1).replace('.', ',')}%`, cx + 48, cy + 105, 13.5, '#ffd76a', { align: 'center', bold: true });
    txt(ctx, PB[id].name, cx + 100, cy + 23, 15.5, rgb(C), { bold: true, max: cw - 108 }); txt(ctx, OPET[id].tag + (OPET[id].ty === 'a' ? ' · khi ra đòn' : ' · bị động'), cx + 100, cy + 41, 12.5, '#ffe9b0', { max: cw - 108 - (has ? 52 : 0) }); wrapL(ctx, petSay(id, PET_MAXLV), cx + 100, cy + 60, cw - 108, 12.5, 15.5, INK, 4); if (has) txt(ctx, '✓ đã có', cx + cw - 10, cy + 41, 12, '#9fe68a', { align: 'right', bold: true }); });
}
function wrapL(ctx, s, x, y, w, sz, lh, col, n) { ctx.font = `${sz}px ${FONT}`; let l = '', i = 0; const put = t => { if (i < n) txt(ctx, t, x, y + i * lh, sz, col); i++; }; for (const k of tach(s)) { const q = l ? l + ' ' + k : k; if (ctx.measureText(q).width > w && l) { put(l); l = k; } else l = q; } if (l) put(l); }
function wrap(ctx, s, cx, y, w, sz, lh, col, n) { ctx.font = `${sz}px ${FONT}`; let l = '', i = 0; const put = t => { if (i < n) txt(ctx, t, cx, y + i * lh, sz, col, { align: 'center' }); i++; }; for (const k of tach(s)) { const q = l ? l + ' ' + k : k; if (ctx.measureText(q).width > w && l) { put(l); l = k; } else l = q; } if (l) put(l); }
// ---------- BẢNG DANH HIỆU (Y) ----------
export function drawTitlePanel(ctx, game) {
  const st = game.state, o = pstate(st), w = 1010, h = 640, x = W / 2 - w / 2, y = H / 2 - h / 2, N = 8, hop = KIN.__olCosHop, TT = TITLES.filter(t => !t.cos || !hop || hop(t.cos, st.ol.cls)), P = Math.ceil(TT.length / N), pg = Math.min(P - 1, ui.tiPg || 0), got = TT.filter(t => tOk(o, t)).length;   // danh hiệu của trang phục nhân vật khác thì không bày ra
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.97 }); txt(ctx, 'Danh Hiệu', x + w / 2, y + 38, 24, GOLD, { align: 'center', bold: true });
  button(ctx, '✕', x + w - 46, y + 12, 34, 30, () => { ui.panel = null; }, { size: 14 });
  txt(ctx, `Đã mở ${got}/${TT.length} · đeo một danh hiệu để nhận chỉ số và hiện chữ trên đầu, ẩn đi vẫn nhận đủ chỉ số`, x + w / 2, y + 62, 13, DIM, { align: 'center' });
  TT.slice(pg * N, pg * N + N).forEach((t, i) => { const cx = x + 20 + (i % 2) * 488, cy = y + 78 + (i >> 1) * 124, ok = tOk(o, t), on = o.title === t.id;
    ctx.fillStyle = on ? 'rgba(255,220,140,0.14)' : 'rgba(255,255,255,0.045)'; ctx.beginPath(); ctx.roundRect(cx, cy, 482, 116, 10); ctx.fill(); if (on) { ctx.strokeStyle = GOLD; ctx.lineWidth = 1.5; ctx.stroke(); }
    ctx.save(); if (!ok) ctx.globalAlpha = 0.42; drawPlaque(ctx, t, cx + 128, cy + (t.pl >= 8 ? 66 : 58), t.pl >= 8 ? 0.52 : 0.62, i * 7, !ok); ctx.restore();
    txt(ctx, t.req, cx + 256, cy + 32, 13, ok ? INK : DIM, { max: 218 }); txt(ctx, statTxt(t.b), cx + 256, cy + 54, 12.5, ok ? '#9fe68a' : DIM, { max: 218 });
    if (ok) button(ctx, on ? 'Tháo xuống' : 'Đeo', cx + 256, cy + 70, 118, 34, () => { o.title = on ? '' : t.id; bus.emit('sfx', 'mac_do'); refresh(game); save(st); }, { size: 14, primary: !on }); else txt(ctx, 'Chưa đạt', cx + 256, cy + 90, 13, '#ff9a7a'); });
  button(ctx, o.noTi ? '○  Của mình: đang ẩn' : '✓  Của mình: đang hiện', x + 20, y + h - 50, 220, 38, () => { o.noTi = o.noTi ? 0 : 1; bus.emit('sfx', 'ding'); save(st); }, { size: 14.5, primary: !o.noTi }); button(ctx, o.noTiA ? '○  Người khác: đang ẩn' : '✓  Người khác: đang hiện', x + w - 240, y + h - 50, 220, 38, () => { o.noTiA = o.noTiA ? 0 : 1; bus.emit('sfx', 'ding'); save(st); }, { size: 14.5, primary: !o.noTiA });
  for (let k = 0; k < P; k++) button(ctx, String(k + 1), x + w / 2 - P * 24 + k * 48, y + h - 48, 42, 34, () => { ui.tiPg = k; }, { size: 14, primary: k === pg });
}
export const titleName = st => { const o = pstate(st); return TB[o.title] && tOk(o, TB[o.title]) ? TB[o.title].name : ''; };
KIN.__olMountSpd = mountSpd;
KIN.__olTitleName = titleName;
KIN.__olPetId = st => { const o = pstate(st), a = o.pets.list.find(x => x.uid === o.pets.active); return a ? a.id : ''; };
KIN.__olDrawPet = (ctx, a) => drawPet(ctx, a);
// danh hiệu trên đầu chính mình
export function drawOwnTitle(ctx, game) {
  const p = game.player, sc = game.scene; if (!p || !sc || p.hidden || p.dead) return; const o = pstate(game.state), t = TB[o.title]; if (!t || !tOk(o, t) || o.noTi) return;
  const lift = p._thuUp || p._lift || 0, cao = { h: 30, v: 30, q: 14, s: 10, td: 20, nk: 6, nl: 16, tt: 14, tu: 32, dh: 14, cv: 14, tl: 14, ta: 20, ks: 14, lm: 8, pt: 8, tn: 6, kt: 16, sh: 10, tq: 18, so: 14, hv: 8, hg: 16, ls: 8, kv: 16, tg: 8, hp: 20, lh: 8, tm: 6, dx: 8, kl: 12, lb: 16, xv: 22, mk: 8, nh: 12, lg: 12, ka: 10, ul: 10, da: 10, bd: 14, hy: 24, lv: 12, bl: 26, vh: 24, ld: 14, yc: 18, hc: 20, gm: 20, tp: 16, hu: 26, dm: 22, xu: 24, ly: 12 }[KIN.__olMucOn ? KIN.__olMucOn(o) : ''] || 0, [sx, sy] = sc.toScreen(p.x, p.y - (150 + cao) * sc.scaleAt(p.y) - lift); drawPlaque(ctx, t, sx, sy - 16, 0.52, 3);   // cao: huyết long, đầu lâu, vòng lụa vươn trên đầu thì nhấc danh hiệu lên cho khỏi đè
}
KIN.__olToggleMount = toggleMount;
