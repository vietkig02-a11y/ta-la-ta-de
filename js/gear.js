// Hiệu ứng trang bị khi giao chiến: từ tố, bộ Phái Ấn, Truyền Thừa, tu vi lưu phái và công cụ admin thử nghiệm.
import { gearMods, skillBonus, realmAtk, realmHp, quyenOf, LEGEND_BY, LEGEND, AURA_CLS, clsMastery, SKILLS, SIDE, SIDE_MAX, DAO, DAO_MAX, DAO_TAL, daoInit, makeEquip, EQ_SLOTS, ENEMIES } from './data.js?v=805436';
import { damage, applyStatus, hasStatus, addText, addFx, pfx, sparks, fx, lifesteal } from './combat.js?v=805436';
import { Enemy } from './entities.js?v=805436';
import { bus, W } from './core.js?v=805436';
import { updateAdmin, learnAll } from './admin.js?v=805436';

const G = () => globalThis.__tldGame;
const S = { t: 0, gm: null, basicN: 0, hitN: 0, tm: [], kimT: 0, kthanT: 0, nietT: 0 };
export const gm = () => S.gm || {};
const alive = g => g.enemies.filter(e => !e.dead && !e.yielded && e.group !== 'rock');
const near = (g, x, y, r, ex) => alive(g).filter(e => e !== ex && Math.hypot(e.x - x, (e.y - y) * 1.3) < r).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y));
const L = id => (S.gm && S.gm.legs[id]) || 0;
const procK = () => 1 + ((S.gm && S.gm.clsDmg) || 0);
function proc(src, tg, amt, k, col) {   // đòn phụ do trang bị (không kích hoạt dây chuyền)
  if (!tg || tg.dead) return; damage(tg, amt * k, src, { gearProc: true, stagger: 0.2 }); sparks(tg.x, tg.y - 60, -1.57, col, 6, 360);
}
function wave(g, p, from, amt, k) {
  const t = near(g, from.x, from.y, 340, from)[0] || (from.dead ? null : from); if (!t) return;
  addFx('crescent', t.x, t.y - 60, { life: 0.3, ang: Math.atan2(t.y - p.y, t.x - p.x), R: 60, w: 10, col: [200, 230, 255] });
  proc(p, t, amt, k, [200, 230, 255]);
}

// --- móc vào sát thương (nối sau hệ Vạn Đạo) ---
let prevHit = null, prevAfter = null;
function install() {
  S.inst = true; prevHit = globalThis.__daoHit; prevAfter = globalThis.__daoAfter;
  globalThis.__daoHit = gearHit; globalThis.__daoAfter = gearAfter;
}
const gearHit = (target, amount, source, opts = {}) => {
  if (prevHit) { const r = prevHit(target, amount, source, opts); if (r === false) return false; amount = r; }
  const g = G(), m = S.gm; if (!g || !m) return amount;
  const p = g.player;
  if (source && source.isPlayer && target && !target.isPlayer) {
    const basic = !!source.combo && !opts.dao && !opts.gearProc, hpk = target.maxHp ? target.hp / target.maxHp : 1, ph = p.hp / p.maxHp;
    let k = 1;
    if (!opts.gearProc) k += basic ? (m.basicDmg || 0) : (m.skillDmg || 0) + (basic ? 0 : 0.25 * L('linhlung'));
    if (hpk < 0.35) k += m.exec || 0; if (hpk > 0.9) k += m.first || 0;
    if (target.d && target.d.boss) k += (m.boss || 0) + 0.2 * L('badao'); else if (target.tier >= 1 || target.group === 'arena') k += m.elite || 0;
    if (ph < 0.5) k += m.rage || 0; else k += m.balance || 0;
    if (hasStatus(target, 'doc')) k += (m.vsDoc || 0) + 0.18 * L('vandoc');
    if (hasStatus(target, 'bong')) k += m.vsBong || 0;
    if (hasStatus(target, 'cham') || hasStatus(target, 'bang')) k += (m.vsCham || 0) + 0.25 * L('hanbang');
    const now = performance.now(); S.tm = S.tm.filter(t => t > now); k += 0.06 * S.tm.length * (L('thienma') || 1) * (S.tm.length ? 1 : 0);
    if (S.wind && !opts.gearProc) { k += (m.windstep || 0) + 0.6 * L('phongthan'); S.wind = false; }
    amount *= k;
    const cr = (m.crit || 0) + 0.06 * L('badao');
    target._gcrit = false;
    if (cr > 0 && !opts.gearProc && Math.random() < Math.min(0.75, cr)) { amount *= 1.5 + (m.critDmg || 0); target._gcrit = true; addText(target.x - 20, target.y - 170, 'Bạo!', '#ffcf5a', 20); }
  }
  if (target && target.isPlayer && source && !source.isPlayer) {
    const now = performance.now(), ph = target.hp / target.maxHp;
    if (L('kimcuong') && now > S.kimT) { S.kimT = now + 10000 / L('kimcuong'); addText(target.x, target.y - 140, 'Kim Cương!', '#ffe08a', 20); addFx('ring', target.x, target.y - 50, { color: '#ffe08a', life: 0.3 }); return false; }
    let red = m.dmgRed || 0; if (ph < 0.3) red += m.lastStand || 0; if (ph < 0.4) red += 0.25 * L('batdong'); if (ph < 0.5) red += m.balance || 0;
    amount *= 1 - Math.min(0.6, red);
    if (!opts.projectile && source.hurt && !opts.noReflect) {
      const th = (m.thorns || 0) + 0.3 * L('batdong') + 0.3 * L('thaicuc');
      if (th > 0) { source.hurt(amount * th, target, { noReflect: true, stagger: 0.1 }); if (L('thaicuc')) target.hp = Math.min(target.maxHp, target.hp + amount * 0.3 * L('thaicuc')); }
    }
    if (L('kimthan') && now > S.kthanT && target.hp - amount < target.maxHp * 0.3) { S.kthanT = now + 60000; target.invuln = 2; addText(target.x, target.y - 150, 'Kim Thân bất hoại!', '#ffe7a8', 20); pfx('g_shield', target.x, target.y - 50, { s: 1 }); return false; }
  }
  if (target && target.group === 'admin' && target.hp - amount < target.maxHp * 0.5) target.hp = target.maxHp + amount;   // mộc nhân không bao giờ gãy
  return amount;
};
const gearAfter = (target, amount, source, opts = {}) => {
  if (prevAfter) prevAfter(target, amount, source, opts);
  if (source && source.isPlayer) adminHit(target, amount);
  // đo sát thương đơn mục tiêu thật của Tạ Diệm (15 giây gần nhất) để Địa ngục cân máu boss
  if (source && source.isPlayer && target && !target.isPlayer && amount > 0 && target.group !== 'admin') { const now = performance.now(); (S.dl = S.dl || []).push([now, target, amount]); }
  const g = G(), m = S.gm; if (!g || !m || !source || !source.isPlayer || !target || target.isPlayer) return;
  const p = source, pk = procK();
  if (!opts.gearProc) {
    const ph = p.hp / p.maxHp, st = (m.steal || 0) + (L('huyethai') ? 0.03 * L('huyethai') * (ph < 0.35 ? 3 : 1) : 0) + 0.02 * L('thonthien');
    if (st > 0) lifesteal(p, target, amount * st, amount);
    const R = Math.random;
    if (L('vandoc') || R() < (m.pDoc || 0) * pk) applyStatus(target, 'doc', 4);
    if (L('cuuduong') || R() < (m.pBong || 0) * pk) applyStatus(target, 'bong', 3);
    if (R() < (m.pCham || 0) * pk) applyStatus(target, 'cham', 2);
    if (R() < (m.pChay || 0) * pk) applyStatus(target, 'chay', 4);
    if (R() < (m.pStun || 0) * pk) applyStatus(target, 'choang', 0.8);
    if (R() < ((m.pFreeze || 0) + 0.12 * L('hanbang')) * pk && !target.dead) { applyStatus(target, 'bang', 1, { quiet: true }); target.frozenT = Math.max(target.frozenT || 0, 1); }
    const ch = ((m.pChain || 0) + 0.25 * L('loide')) * pk;
    if (ch > 0 && R() < ch) { let from = target; for (const o of near(g, target.x, target.y, 280, target).slice(0, L('loide') ? 3 : 1)) { addFx('crescent', o.x, o.y - 60, { life: 0.3, ang: 1.57, R: 40, w: 8, col: [200, 180, 255] }); proc(p, o, amount, 0.4 * (1 + (m.chainK || 0)), [210, 190, 255]); from = o; } }
    const basic = !!p.combo && !opts.dao;
    if (basic && R() < (m.pWave || 0) * pk) wave(g, p, target, amount, 0.6);
    if (target._gcrit && L('kiemtam')) wave(g, p, target, amount, 0.7 * L('kiemtam'));
    if (basic && L('vankiem') && ++S.basicN % 8 === 0) { pfx('kiemvu', p.x, p.y, { s: 1.2 }); for (const o of near(g, p.x, p.y, 300)) proc(p, o, amount, 1.2 * L('vankiem'), [200, 230, 255]); }
    if (m.storm && ++S.hitN % 10 === 0) { pfx('thienloi', p.x, p.y, { s: 1.2 }); fx.shake = Math.max(fx.shake, 5); for (const o of near(g, p.x, p.y, 260)) proc(p, o, amount, 1, [210, 190, 255]); }
    if (!basic && R() < (m.echo || 0) + 0.2 * L('phapluan')) proc(p, target, amount, 0.5, [200, 170, 255]);
  }
  if (target.hp <= 0 && !target._gearK) {
    target._gearK = true; const boss = target.d && target.d.boss, st = g.state;
    const kh = (m.killHeal || 0) + 0.03 * L('phatquang') + 0.03 * L('thonthien'); if (kh) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * kh);
    if (m.killQi) p.qi = Math.min(p.maxQi, p.qi + m.killQi);
    if (L('thienma')) { const now = performance.now(); S.tm.push(now + 6000); if (S.tm.length > 5) S.tm.shift(); }
    if ((m.spread || L('docvu')) && hasStatus(target, 'doc')) { for (const o of near(g, target.x, target.y, 260, target)) applyStatus(o, 'doc', 4); addFx('ring', target.x, target.y - 30, { color: '#78e66e', life: 0.4 }); }
    if ((m.explode || L('cuuduong')) && hasStatus(target, 'bong')) { pfx('g_fire', target.x, target.y - 40, { s: 1 }); for (const o of near(g, target.x, target.y, 220, target)) proc(p, o, Math.max(amount, 20), 0.8, [255, 150, 60]); }
    if (m.cls && st.aura && st.aura.cls === m.cls && target.group !== 'story') {
      st.auraM = st.auraM || {}; const before = clsMastery(st, m.cls).L;
      st.auraM[m.cls] = (st.auraM[m.cls] || 0) + (boss ? 15 : target.tier >= 1 ? 4 : 1);
      const after = clsMastery(st, m.cls).L; if (after > before) { const c = AURA_CLS.find(x => x.id === m.cls); addText(p.x, p.y - 170, `Tu vi ${c.name} · tầng ${after}`, '#ffe08a', 20); bus.emit('sfx', 'upgrade'); }
    }
  }
};

// sức mạnh thực của Tạ Diệm (công lực × bạo kích × từ tố × quyền pháp × truyền thừa) và độ lì (khí huyết / phần sát thương lọt qua)
// so với một người cùng cảnh giới tay trắng: Địa ngục dùng để boss luôn đủ máu và đủ đau, đồ có mạnh lên bao nhiêu cũng vậy
function measureDps() {
  if (globalThis.__pDps == null) { const g = globalThis.__tldGame; globalThis.__pDps = (g && g.state && g.state.pDps) || 0; }
  const now = performance.now(), L = S.dl = (S.dl || []).filter(a => now - a[0] < 15000); if (L.length < 6) return;
  const span = Math.max(5, (now - L[0][0]) / 1000); let tot = 0; for (const a of L) tot += a[2];
  const best = tot / span; globalThis.__pDps = Math.max((globalThis.__pDps || 0) * 0.9995, best);
  const g = globalThis.__tldGame; if (g && g.state) g.state.pDps = Math.round(globalThis.__pDps);
}
function powerOf(game) {
  measureDps();
  const st = game.state, p = game.player, m = S.gm || {}, L0 = Math.max(0, p.realmL ?? 0), sb = skillBonus(st), Q = quyenOf(st);
  const crit = Math.min(0.75, (m.crit || 0) + 0.06 * L('badao')), critF = 1 + crit * (0.5 + (m.critDmg || 0));
  const dmgF = 1 + ((m.basicDmg || 0) + (m.skillDmg || 0)) / 2 + (m.clsDmg || 0) * 0.3 + (m.boss || 0);
  globalThis.__pPow = realmAtk(L0) * (p.qiMul || 1) * (1 + sb.atk) * critF * dmgF * (Q.dmg || 1) * (Q.spd || 1) * (1 + 0.15 * Object.keys(m.legs || {}).length);
  const red = Math.min(0.85, sb.def + (m.dmgRed || 0));
  globalThis.__pTank = (p.maxHp / (1 - red)) / (realmHp(L0) * 1.6) * (1 + (m.steal || 0) * 8 + (m.regen || 0) * 40);
}
// --- cập nhật mỗi khung hình ---
export function updateGear(game, dt) {
  if (!S.inst) install();
  const st = game.state, p = game.player; if (!p) return;
  S.t -= dt; if (S.t <= 0) { S.t = 0.3; S.gm = gearMods(st); powerOf(game); }
  const m = S.gm || {};
  globalThis.__gearDodgeK = Math.max(0.3, 1 - (m.dodgeCd || 0) - 0.4 * L('phongthan'));
  if (p.justDodged) { p.justDodged = false; if (m.windstep || L('phongthan')) S.wind = true; }
  if (!p.dead) {
    const rg = (m.regen || 0) * (L('phatquang') ? 2 : 1); if (rg && p.hp < p.maxHp) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * rg * dt);
    const qr = (m.qiRegen || 0) * (L('linhlung') ? 2 : 1); if (qr && p.qi < p.maxQi) p.qi = Math.min(p.maxQi, p.qi + qr * dt);
    const cdr = Math.min(0.5, m.cdr || 0); if (cdr > 0) for (const k in p.cd) if (p.cd[k] > 0 && k !== 'td.dodge' && k !== 'td.khd' && k !== 'td.basic') p.cd[k] -= dt * cdr / (1 - cdr);
  }
  // Phượng Hoàng Niết Bàn: hồi sinh tại chỗ
  if (p.dead && L('niettban') && performance.now() > S.nietT) {
    S.nietT = performance.now() + 120000; p.dead = false; p.deadT = 0; p.hp = Math.round(p.maxHp * 0.5); p.invuln = 2.5; if (game.mode === 'dead') game.mode = 'play';
    pfx('phuonghoang', p.x, p.y, { s: 1.3 }); addText(p.x, p.y - 160, 'Niết Bàn trùng sinh!', '#ffb347', 24); bus.emit('sfx', 'upgrade');
  }
  // công cụ admin
  updateAdmin(game, dt);
  const A = st.admin; if (A) {
    if (A.nocd) for (const k in p.cd) if (k !== 'td.basic') p.cd[k] = Math.min(p.cd[k], 0);
    if (A.infqi) p.qi = p.maxQi;
    if (A.god && !p.dead) { p.hp = p.maxHp; if (A.god !== 'heal') p.invuln = Math.max(p.invuln || 0, 0.1); }
  }
}

// ================== ADMIN: thử kĩ năng / trang bị ==================
ENEMIES.admin_moc = { char: 'covandao', name: 'Hình nhân Cơ Vân Đạo', realm: 0, hp: 20000, dmg: 0, speed: 0, sight: 0, reach: 0, windup: 99, scale: 1, still: true, tint: 'rgba(160,120,70,0.25)' };
ENEMIES.admin_boss = { char: 'daituongquan', name: 'Mộc nhân boss', realm: 0, hp: 60000, dmg: 0, speed: 0, sight: 0, reach: 0, windup: 99, scale: 1.2, still: true, boss: true, tint: 'rgba(160,120,70,0.55)' };
export const ADMIN_TOGGLES = [['nocd', 'Không hồi chiêu'], ['infqi', 'Chân khí vô hạn'], ['god', 'Bất tử']];
export function adminDo(game, id) {
  const st = game.state, p = game.player; st.admin = st.admin || {};
  const say = t => { addText(p.x, p.y - 160, t, '#9fe6ff', 18); bus.emit('sfx', 'upgrade'); };
  if (id === 'skills') {
    st.learned = st.learned || {}; st.skills = st.skills || {};
    for (const k of ['td.hgkc', 'td.khd', 'td.tqct', 'td.tmcl', 'td.nbc', 'td.cdc']) { st.learned[k] = true; const L = SKILLS[k] && SKILLS[k].levels; st.skills[k] = L ? (k === 'td.nbc' ? L.length - 1 : L.length) : Math.max(1, st.skills[k] || 0); }
    st.tqt = 6; st.flags.tqt_fused = true; st.flags.system_on = true; st.flags.c30_hyl = true; st.flags.c24_nbc = true;
    learnAll(st);
    say('Đã mở toàn bộ kĩ năng chính (cấp tối đa) + mọi lộ quyền');
  } else if (id === 'side') {
    st.side = st.side || {}; for (const k in SIDE) st.side[k] = SIDE_MAX;
    st.sideSlots = st.sideSlots && st.sideSlots.some(Boolean) ? st.sideSlots : Object.keys(SIDE).slice(0, 4);
    say(`Đã mở ${Object.keys(SIDE).length} kĩ năng phụ cấp ${SIDE_MAX} (đổi phím trong tab Kĩ năng)`);
  } else if (id === 'dao') {
    const d = daoInit(st); for (const x of DAO) { d.lv[x.id] = DAO_MAX; d.tal[x.id] = d.tal[x.id] && d.tal[x.id].some(v => v >= 0) ? d.tal[x.id] : [0, 0, 0]; }
    if (!d.keys[0]) d.keys = [DAO[0].id, DAO[1].id];
    say('Đã mở 10 Vạn Đạo tầng 9 (đổi đạo kỹ T/P trong Tu Luyện)');
  } else if (id === 'gear') {
    const e = st.eq; for (const [sl] of EQ_SLOTS) { const it = makeEquip(st, 4, sl, 12, 1); it.lv = 10; it.leg = LEGEND[Math.floor(Math.random() * LEGEND.length)].id; it.mark = st.aura ? st.aura.cls : AURA_CLS[0].id; if (!it.auto) st.eq.on[sl] = it.uid; }
    say('Đã tạo và mặc bộ Thiên phẩm +10 (Truyền Thừa + Phái Ấn ngẫu nhiên)');
  } else if (id === 'legs') {
    for (const L of LEGEND) { const it = makeEquip(st, 4, null, 10 + Math.floor(Math.random() * 3), 1); it.leg = L.id; }
    say(`Đã tạo ${LEGEND.length} món Truyền Thừa (mỗi loại một món)`);
  } else if (id === 'mastery') {
    if (!st.aura) { addText(p.x, p.y - 160, 'Hãy theo một lưu phái trước', '#ff9a8a', 18); return; }
    st.auraM = st.auraM || {}; st.auraM[st.aura.cls] = 99999; say('Tu vi lưu phái hiện tại: tầng 10');
  } else if (id === 'dummy' || id === 'dummyBoss') {
    const n = id === 'dummy' ? 3 : 1;
    for (let i = 0; i < n; i++) { const e = new Enemy(id === 'dummy' ? 'admin_moc' : 'admin_cvd', p.x + 140 + i * 60, p.y + (i - 1) * 70, 'admin'); e.st = 'idle'; game.enemies.push(e); }
    S.dps = { t0: performance.now(), dmg: 0, log: [] }; say('Mộc nhân đã đứng sẵn: đánh thử để xem sát thương');
  } else if (id === 'san') {
    // sân thử chiêu riêng: lưu chỗ cũ để quay về, dựng sẵn hình nhân Cơ Vân Đạo
    const go = globalThis.__tldLoadScene; if (!go) return;
    if (st.scene === 'admin_san') { const b = st.admin.back || ['matinh', 'start']; go(b[0], b[1]); return; }
    st.admin.back = [st.scene, st.spawn]; go('admin_san', 'start'); const q = game.player; S.dps = { t0: performance.now(), dmg: 0, log: [] };
    [[0, -170, 'admin_cvd'], [-330, -60, 'admin_moc'], [330, -60, 'admin_moc'], [0, 120, 'admin_moc']].forEach(([dx, dy, t]) => { const e = new Enemy(t, q.x + dx, q.y + dy - 220, 'admin'); e.st = 'idle'; game.enemies.push(e); });
    say('Sân thử chiêu: phím 7 8 9 chiêu boss · O pháp tướng');
    return;
  } else if (id === 'clear') {
    game.enemies = game.enemies.filter(e => e.group !== 'admin'); S.dps = null;
  } else if (ADMIN_TOGGLES.some(t => t[0] === id)) { st.admin[id] = !st.admin[id]; }
  game.player.applySoul && game.player.applySoul(game.player.soul);
}
// đo sát thương lên mộc nhân
export function adminHit(target, amount) {
  if (!S.dps || !target || target.group !== 'admin') return;
  const now = performance.now(); S.dps.dmg += amount; S.dps.log.push([now, amount]); S.dps.log = S.dps.log.filter(a => now - a[0] < 5000);
}
export function drawAdminHud(ctx, game) {
  if (!S.dps || !game.enemies.some(e => e.group === 'admin' && !e.dead)) return;
  const d5 = S.dps.log.reduce((a, x) => a + x[1], 0) / 5;
  ctx.fillStyle = 'rgba(10,6,4,0.7)'; ctx.beginPath(); ctx.roundRect(W / 2 - 150, 64, 300, 40, 8); ctx.fill();
  ctx.font = 'bold 14px serif'; ctx.fillStyle = '#9fe6ff'; ctx.textAlign = 'center';
  ctx.fillText(`Thử chiêu · tổng ${Math.round(S.dps.dmg)} · ${Math.round(d5)}/giây (5 giây)`, W / 2, 89); ctx.textAlign = 'left';
}
