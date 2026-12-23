// BẢN ONLINE — game riêng kiểu Hiệp Sĩ Online (chỉ mượn model + hiệu ứng của bản cốt truyện).
// · Tạo nhân vật: chọn 1 trong 6 hệ · đánh quái lấy kinh nghiệm · lên cấp +5 tiềm năng, +1 điểm kỹ năng
// · Chỉ số, sát thương, kỹ năng, giao diện, phím tắt đều riêng: không dùng cảnh giới / công pháp / thuốc / trang bị của bản cốt truyện
// · Tên cảnh giới chỉ là danh hiệu theo cấp (Phàm thể → Hậu Thiên nhất/nhị/tam trọng)
import { openLoadImages } from './loadscr.js?v=064077';
import { W, H, bus, input, assets, dir8, gfx } from './core.js?v=064077';
import { ENEMIES, SCENES, DIALOGUE } from './data.js?v=064077';
import { Enemy, Player } from './entities.js?v=064077';
import { addText, pfx, pfxDir, fitS, PFX, Projectile, applyStatus, tickStatus, isStunned, addFx, fx, STATUS } from './combat.js?v=064077';
import { ui, button, toast, note, FONT, portrait, startDialog } from './ui.js?v=064077';
import { save } from './quest.js?v=064077';
import { ogRecalc, ogState } from './olgear.js?v=064077';
import { oqState } from './olquest.js?v=064077';
import { omState, omTick, drawOmTracker, omMarker, omTalk, omRoute } from './olmain.js?v=064077';
import { dgTick, drawDgHud, giftTick } from './olextra.js?v=064077';
import './mapedits.js?v=064077';
import { panel, gbar, orb, cdSweep, badge, chip, txt } from './olui.js?v=064077';
import { lootTick, lootCfg } from './olloot.js?v=064077';
import { npcMenu, khuTick, skIcon, skArt, askKhu } from './olcity.js?v=064077';
import { drawBody, bodyNode, BODY_W, SK_NODES, PAS_NODES, SK_PATH, PAS_PATH } from './olbody.js?v=064077';
import { colReset } from './olcol.js?v=064077';
import { skCast, skBuff } from './olskfx.js?v=064077';
import { shot as olShot, drop as olDrop, crater as olCrater, bite as olBite, olFxUpdate, castRing as olCastRing, gfxImg, gfxAura, gfxAt, gfxStrike, artAt } from './olfx.js?v=064077';
import { navSteer, navClear, spreadPoints, navGrid } from './olnav.js?v=064077';
import { vitalUpdate, vitalHit, usePot, autoPot, vitalRevive, potSlot, drawVitalHud, drawSitAura } from './olvital.js?v=064077';
import { outfitTick } from './olvk.js?v=064077';
import { botTick } from './olbot.js?v=064077';
import { instTick, drawInstHud } from './olinst.js?v=064077';
import { bangTick } from './olbang.js?v=064077';
import { OL_DP, OL_DP2, olDp, OL_ASC, OL_MAXLV, olCap, olBase, olRoom, olTitle, olStage, olExpNeed, olMobStat, OL_RULE, OL_ATTR, OL_CLASSES, OL_CLASS_IDS, OL_SKILLS, olSkills, OL_BUFF_CAST, OL_SKMAX, OL_RANGE, OL_BOSSMAP, OL_HOME, olHome, olSkNeed, olSkGold, OL_PASSIVES, OL_SKSET, olPas, olBranch, olBrMain, OL_BRANCH, OL_BRNAME, OL_BRLV, olPasNeed, OL_MAPS, OL_LOCKED, OL_BOSS_RESPAWN, OL_SAFE, OL_ITEMS, OL_VITAL } from './oldata.js?v=064077';

const GOLD = '#d9b56a', INK = '#f3e9d2', DIM = '#b9ab8e', SYS = '#9fe6ff';
function text(ctx, s, x, y, sz = 16, col = INK, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.fillText(s, x + 1, y + 1.5, o.max); ctx.fillStyle = col; ctx.fillText(s, x, y, o.max); }
const fmt = v => v >= 100000 ? (v / 1000).toFixed(0) + 'k' : v >= 10000 ? (v / 1000).toFixed(1) + 'k' : String(Math.round(v));
const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const rand = (a, b) => a + Math.random() * (b - a);
export const olOn = game => !!(game && game.state && game.state.online);
const G = () => globalThis.__tldGame;

// ---------- trạng thái ----------
export function olState(st) {
  const o = st.ol = st.ol || {};
  o.cls = OL_CLASSES[o.cls] ? o.cls : (OL_CLASSES[st.hero] ? st.hero : 'tadiem');
  o.lv = o.lv || 1; o.exp = o.exp || 0; o.pts = o.pts || 0; o.skPts = o.skPts || 0; o.gold = o.gold ?? 50;
  o.attr = o.attr || { str: 0, agi: 0, vit: 0, int: 0 };
  o.sk = o.sk || [1, 0, 0, 0, 0]; o.items = o.items || { hp1: 10, mp1: 5 }; o.qitems = o.qitems || {};
  o.auto = o.auto || { pot: true, hpAt: 0.45, mpAt: 0.25, skill: true }; o.kills = o.kills || 0;
  if (o.dp && !o.dpPts) { o.dpPts = 1; o.pts += OL_DP.pts; } if (olDp(o) >= 2 && o.dpPts < 2) { o.dpPts = 2; o.pts += OL_DP2.pts; }   // nhân vật đã đột phá trước bản này: nhận bù điểm tiềm năng một lần
  // đổi bộ chiêu (bản gốc): hoàn điểm kỹ năng đã cộng + bạc tương ứng, chiêu đầu học sẵn
  if (o.skset === 3 && o.cls === 'tadiem') o.skset = OL_SKSET;   // bộ chiêu Tạ Diệm không đổi: giữ điểm đã cộng
  if (o.skset !== OL_SKSET) { const back = Math.max(0, o.sk.reduce((a, v) => a + (v || 0), 0) - 1); if (o.skset != null || back) { o.skPts += back; o.gold += Math.round(back * 40 * (1 + o.lv / 6)); o._skMsg = back; }
    o.sk = OL_SKILLS[o.cls].map((_, i) => i === 0 ? 1 : 0); o.skset = OL_SKSET; }
  while (o.sk.length < OL_SKILLS[o.cls].length) o.sk.push(0);
  if (o.sk.length > OL_SKILLS[o.cls].length) o.sk.length = OL_SKILLS[o.cls].length;
  o.pas = o.pas || [0, 0, 0]; o.lvGift = o.lvGift || {}; o.dblMs = o.dblMs || 0;
  // nhánh cũ (vật lý / đạo pháp) → chính đạo / ma đạo: ai đã chọn đạo pháp thì được chọn lại
  if (o.brV !== 2) { o.brV = 2; if (o.br === 'm') { const back = o.pas ? (o.pas[1] || 0) + (o.pas[2] || 0) : 0; if (back) { o.skPts += back; o.pas[1] = 0; o.pas[2] = 0; } delete o.br; o._brSeen = 0; } }
  // điểm kỹ năng mỗi cấp tăng 1 → 2: bù cho nhân vật cũ
  if (o.skv !== 2) { o.skPts += Math.max(0, o.lv - 1); o.skv = 2; }
  return o;
}
export function newOlState(cls) {
  return { v: 3, online: true, freeRoam: true, scene: OL_HOME[cls] || 'ol_matinh', spawn: 'start', hero: cls, auraOff: true, autoFight: false,
    flags: { prologue_done: true, system_on: true, ol_start: true }, done: {}, bag: {}, learned: {}, skills: {}, points: 0, realm: 0,
    ol: { ver: 2, cls, lv: 1, exp: 0, pts: 0, skPts: 0, gold: 50, attr: { str: 0, agi: 0, vit: 0, int: 0 }, sk: [1, 0, 0, 0, 0], items: { hp1: 10, mp1: 5 }, qitems: {} } };
}

// ---------- chỉ số ----------
// chỉ số cường hóa đang bật: chiêu tự cường hóa (olBuf) + hộ thể tổ đội (olPB) cộng dồn
const buffs = p => { const a = (p && p.olBuf) || {}, b = p && p.olPB && p.olPB.t > 0 ? p.olPB : {}, f = k => (a[k] || 0) + (b[k] || 0);
  return { ...a, crit: f('crit'), dodge: f('dodge'), counter: f('counter'), pen: f('pen') }; };
const OL_SHOTCD = 0.55;   // tốc đánh khóa cứng, mọi nhân vật như nhau (đánh gần cũng mỗi đòn 0,55 giây)
const BUFF_F = [['crit', 'chí mạng'], ['pen', 'xuyên giáp'], ['counter', 'phản đòn'], ['dodge', 'né đòn']];
const buffVals = (s, lv) => { const m = 1 + 0.06 * (Math.max(1, lv) - 1), B = {}; for (const [f] of BUFF_F) if (s[f]) B[f] = Math.round(s[f] * m * 10) / 10; return B; };
const buffText = B => BUFF_F.filter(([f]) => B[f]).map(([f, n]) => `${n} +${B[f]}%`).join(' · ');
export function olStats(st, p) {
  const o = olState(st), C = OL_CLASSES[o.cls], L = o.lv, a = o.attr, b = C.base, B = buffs(p); let g = o.gb || {};
  const A = k => (a[k] || 0) + (b[k] || 0), X = { ...(globalThis.__olBonus ? globalThis.__olBonus(st) : {}) }, X2 = globalThis.__olLvBonus ? globalThis.__olLvBonus(st) : {}, cb = globalThis.__olClanBonus ? globalThis.__olClanBonus() : 0;
  g = { ...g }; for (const [k, v] of Object.entries(X)) g[k] = (g[k] || 0) + v; for (const [k, v] of Object.entries(X2)) g[k] = (g[k] || 0) + v; if (o.bang && globalThis.__olBangBonus) for (const [k, v] of Object.entries(globalThis.__olBangBonus(o))) g[k] = (g[k] || 0) + v; g.atk = (g.atk || 0) + cb; g.hp = (g.hp || 0) + cb;
  // chính đạo (p) / ma đạo (m): công lực chính đạo / ma đạo trên đồ, ưu thế riêng
  const br = olBranch(o), MN = olBrMain(o, C);
  if (br === 'p') { g.crit = (g.crit || 0) + 3; g.pen = (g.pen || 0) + 0.06; } else { g.qi = (g.qi || 0) + 10 + L; g.dmg = (g.dmg || 0) + 0.05; g.mpReg = (g.mpReg || 0) + 2; }
  const mainV = A(MN), off = MN === 'str' ? A('agi') * 0.5 : MN === 'agi' ? A('str') * 0.5 : A('agi') * 0.3;
  let atk = 10 + L * C.atkG * 2.2 + mainV * (MN === 'int' ? 2.4 : 2.2) + off;
  // khí huyết cao (cấp 40 cộng full Thể chất ≈ 20.000); mọi điểm tiềm năng đều thêm phòng thủ
  let hp = 400 + L * C.hpG * 8 + A('vit') * 48 + A('str') * 8;
  let mp = 50 + L * C.mpG + A('int') * 8;
  let def = 20 + L * C.defG * 12 + A('vit') * 3 + A('str') * 1 + A('agi') * 0.8 + A('int') * 0.8 + (g.def || 0);
  let crit = Math.min(60, C.crit + A('agi') * 0.15 + (B.crit || 0) + (g.crit || 0));
  let dodge = Math.min(40, 2 + A('agi') * 0.1 + (g.dodge || 0) * 100 + (B.dodge || 0));
  // đã đột phá (độ kiếp thành công): chỉ số cơ bản tăng mạnh
  if (o.dp) { atk *= OL_DP.atk; hp *= OL_DP.hp; mp *= OL_DP.mp; def *= OL_DP.def; crit = Math.min(60, crit + OL_DP.crit); }
  if (olDp(o) >= 2) { atk *= OL_DP2.atk; hp *= OL_DP2.hp; mp *= OL_DP2.mp; def *= OL_DP2.def; crit = Math.min(60, crit + OL_DP2.crit); }
  atk *= (1 + (g.atk || 0)) * (1 + (B.atk || 0)); hp *= 1 + (g.hp || 0); mp += (g.qi || 0) * 2; mp *= 1 + (g.mpp || 0);
  def = def * (1 + (B.def || 0) + (g.defp || 0));
  return { atk: Math.round(atk), hp: Math.round(hp), mp: Math.round(mp), def: Math.round(def), crit: Math.round(crit * 10) / 10, dodge: Math.round(dodge * 10) / 10,
    spd: 250 * C.spd * (1 + Math.min(0.3, (g.spd || 0))) * (globalThis.__olMountSpd ? globalThis.__olMountSpd(st) : 1),
    // hồi phục mỗi 5 giây (lối Hiệp Sĩ Online) · lost: hồi theo % khí huyết đã mất · hút chân khí theo sát thương gây ra
    hpReg: (20 + L * 8 + A('vit') * 4 + A('str') * 1 + (g.hpReg || 0)) * (1 + (B.reg || 0)), mpReg: (5 + L * 0.8 + A('int') * 0.8 + (g.mpReg || 0)) * (1 + (B.reg || 0)), lost: Math.min(0.1, g.lost || 0),
    br, red: Math.min(0.4, g.red || 0), cdr: Math.min(0.3, g.cdr || 0), skUp: g.skUp || 0, ms: Math.min(0.1, g.ms || 0), counter: Math.min(50, (B.counter || 0) + (g.counter || 0) * 100), pen: Math.round(Math.min(60, (B.pen || 0) + (g.pen || 0) * 100 + A('agi') * 0.08) * 10) / 10, critd: g.critd || 0, dmg: g.dmg || 0 };
}
function applyStats(game, full) {
  const p = game.player; if (!p) return; const S = olStats(game.state, p), kh = p.maxHp ? p.hp / p.maxHp : 1, kq = p.maxQi ? p.qi / p.maxQi : 1;
  p.maxHp = S.hp; p.maxQi = S.mp; p.speed = Math.round(S.spd);
  p.hp = full ? S.hp : Math.max(1, Math.min(S.hp, S.hp * kh)); p.qi = full ? S.mp : Math.min(S.mp, S.mp * kq);
}
export function olRefresh(game, full) { ogRecalc(game.state); applyStats(game, full); }
globalThis.__olStats = (st, p) => olStats(st, p);
globalThis.__olRefresh = () => { const g = G(); if (olOn(g)) olRefresh(g); };

// Player: ở bản Online bỏ mọi hệ số sức mạnh của bản cốt truyện
{
  const P = Player.prototype;
  const draw0 = P.draw; P.draw = function (ctx, ...a) { if (this.state && this.state.online) drawSitAura(ctx, this); return draw0.call(this, ctx, ...a); };
  const soul0 = P.applySoul; P.applySoul = function (soul) { soul0.call(this, soul); if (this.state && this.state.online && !soul) { const S = olStats(this.state, this); this.maxHp = S.hp; this.maxQi = S.mp; this.speed = Math.round(S.spd); } };
  const mul0 = P.dmgMul; P.dmgMul = function () { return this.state && this.state.online ? 1 : mul0.call(this); };
  const upd0 = P.update; P.update = function (dt, game) { if (game && game._kiep && this === game.player) return game._kiep.move(this, dt, game); if (this.state && this.state.online && !this.locked) return olPlayerUpdate(this, dt, game); return upd0.call(this, dt, game); };
}

// ---------- SÁT THƯƠNG (combat.damage gọi trước mọi hệ số của bản cốt truyện) ----------
// phần sát thương lọt qua: phòng thủ giảm theo tỉ lệ (tối đa 75%) rồi tới chỉ số giảm sát thương trên đồ
export const olTaken = (S, atkLv) => (1 - Math.min(0.75, S.def / (S.def + 60 + 30 * Math.max(1, atkLv)))) * (1 - (S.red || 0));
globalThis.__olTaken = olTaken;
// người luyện võ do máy điều khiển (đối thủ thách đấu, đồng đội, bang chiến): cùng công thức công / thủ với người chơi, giao đấu giữa người với người giảm còn 45% để trận đấu kéo dài
const HERO_K = 0.45;
function heroDmg(game, t, src, o, amount) {
  const pl = src && src.isPlayer, S = !src ? {} : pl ? olStats(game.state, src) : src.S || {}, bf = (src && src.buf) || {}, tS = t.isPlayer ? olStats(game.state, t) : t.S, tb = t.buf || {}, person = !!(tS && (pl || (src && src.isHero)));
  if (tS && Math.random() * 100 < Math.min(40, (tS.dodge || 0) + (t.isHero ? tb.dodge || 0 : 0))) { addText(t.x, t.y - 120, 'Né', '#9fd8ff', 15); return false; }
  const atk = pl ? S.atk : (src && src.olAtk) || amount || 1, k = o.olK ?? (src && src.isPlayer ? amount / 14 : 1); let d = atk * k * (1 + (S.dmg || 0)) * ((src && src.dmgK) || 1), crit = Math.random() * 100 < (S.crit || 0) + (bf.crit || 0); if (crit) d *= 1.6 + (S.critd || 0);
  const pen = Math.min(60, (S.pen || 0) + (bf.pen || 0)), aLv = pl ? olState(game.state).lv : (src && src.olLv) || 1;
  if (tS) d *= 1 - (1 - olTaken(tS, aLv)) * (1 - pen / 100);   // người: phòng thủ giảm theo tỉ lệ
  else d = Math.max(d * 0.15, d - (t.olDef || 0) * 0.8 * (1 - pen / 100));   // quái: giáp trừ thẳng
  if (person) d *= HERO_K; if (o.olExec && t.maxHp && t.hp < t.maxHp * 0.35) d *= 1 + o.olExec * (person ? 0.5 : 1);
  const n = Math.max(1, Math.round(d * rand(0.92, 1.08)));
  if (pl) { vitalHit(src); src._olTgt = t; src._olTgtT = performance.now(); if (o.olK == null) src.qi = Math.min(src.maxQi, src.qi + src.maxQi * OL_VITAL.basicMp); if (S.ms) src.qi = Math.min(src.maxQi, src.qi + n * S.ms); }
  const ct = Math.min(50, ((tS && tS.counter) || 0) + (tb.counter || 0)); if (ct && src && !src.dead && src.hurt && person) src.hurt(Math.max(1, Math.round(n * ct / 100 * 0.4)), t, {});
  if (src && src.isHero && t.isPlayer) t._heroHit = performance.now();
  return [n, crit];
}
globalThis.__olDmg = (t, amount, src, o = {}) => {
  const game = G(); if (!olOn(game) || !t) return undefined;
  if (t.dead || t.invuln > 0) return false;
  let n, crit = false;
  if (t.isHero || (src && src.isHero)) { const r = heroDmg(game, t, src, o, amount); if (r === false) return false; n = r[0]; crit = r[1]; }
  else if (src && src.isPlayer && !t.isPlayer) {
    const S = olStats(game.state, src), k = o.olK ?? amount / 14;
    let d = S.atk * k * (1 + (S.dmg || 0)); crit = Math.random() * 100 < S.crit; if (crit) d *= 1.6 + (S.critd || 0);
    d = Math.max(d * 0.15, d - (t.olDef || 0) * 0.8 * (1 - (S.pen || 0) / 100) * (o.olShare ?? 1)) * rand(0.92, 1.08); n = Math.max(1, Math.round(d));   // chiêu đánh nhiều nhát: giáp trừ theo phần của từng nhát
    if (o.olExec && t.maxHp && t.hp < t.maxHp * 0.35) n = Math.round(n * (1 + o.olExec));   // kết liễu
    if (t.group === 'ol' && t.olExp && !t._olRet) { const dealt = Math.min(n, Math.max(0, t.hp)); t._xa = (t._xa || 0) + t.olExp * dealt / t.maxHp * olExpMul(t, olState(game.state)); const g = Math.floor(t._xa); if (g > 0) { t._xa -= g; olGainExp(game, g, true); src._xpT = (src._xpT || 0) + g; } }
        vitalHit(src); src._olTgt = t; src._olTgtT = performance.now(); if (o.olK == null) src.qi = Math.min(src.maxQi, src.qi + src.maxQi * OL_VITAL.basicMp);
    if (S.ms) src.qi = Math.min(src.maxQi, src.qi + n * S.ms);
  } else if (t.isPlayer && src && !src.isPlayer) {
    const S = olStats(game.state, t);
    if (Math.random() * 100 < S.dodge) { addText(t.x, t.y - 120, 'Né', '#9fd8ff', 18); return false; }
    const kE = src.olAtk ? Math.max(0.6, Math.min(2.2, amount / Math.max(1, (src.d && src.d.dmg) || amount))) : 1;
    let d = (src.olAtk || amount) * kE; d = d * olTaken(S, src.olLv || (game.state.ol && game.state.ol.lv) || 1) * rand(0.9, 1.1); n = Math.max(1, Math.round(d));
    if (S.counter && !src.dead && src.hurt) { const rf = Math.max(1, Math.round(n * S.counter / 100 * 0.5)); src.hurt(rf, t, {}); addText(src.x, src.y - 130 * (src.scale || 1), 'Phản đòn ' + rf, '#ffcf6a', 15); }
  } else return undefined;
  if (crit) addText(t.x, t.y - 165 * (t.scale || 1), 'Chí mạng!', '#ff6a4a', 18);
  t.hurt(n, src, o);
  if (!o.projectile && (t.isPlayer || !src || src.isPlayer || Math.random() < 0.25)) bus.emit('sfx', t.isPlayer ? 'hurt' : 'hit');
  return true;
};

// bản Online bỏ hiệu ứng xấu từ bản cốt truyện: quái không gây choáng/độc/chậm… lên người chơi, quái/boss không tự cường hóa
function olNoDebuff() { const f = globalThis.__daoNoStun; if (f && f._ol) return; const prev = f;
  const g2 = (a, id) => { const game = G(); if (game && game.state && game.state.online && a && STATUS[id]) { if ((a.isPlayer || a === game.player) && !STATUS[id].buff) return true; if (a.group === 'ol' && STATUS[id].buff) return true; } return prev ? prev(a, id) : false; };
  g2._ol = true; globalThis.__daoNoStun = g2; }
// ---------- ĐIỀU KHIỂN NHÂN VẬT ----------
const ready = (p, id) => !(p.cd[id] > 0);
function aimAng(p, game) { const tg = nearestFoe(game, p, OL_CLASSES[game.state.ol.cls].ranged ? OL_RANGE.far : OL_RANGE.near); if (tg) return Math.atan2(tg.y - p.y, tg.x - p.x); return p.aim(game); }
function nearestFoe(game, p, R = 900, skip) { let b = null, bd = R, now = performance.now(); for (const e of game.enemies) { if (e.dead || e.friendly || e.yielded || (skip && e._olSkip > now)) continue; const d = Math.hypot(e.x - p.x, (e.y - p.y) * 1.2); if (d < bd) { bd = d; b = e; } } return b; }
function olPlayerUpdate(p, dt, game) {
  if (p._xpT > 0) { p._xpTT = (p._xpTT || 0) - dt; if (p._xpTT <= 0) { addText(p.x + rand(-20, 20), p.y - 175, `+${fmt(p._xpT)} kinh nghiệm`, SYS, 14); p._xpT = 0; p._xpTT = 0.7; } }
  olNoDebuff();
  if (p.heroPose) { p.heroPose.t += dt; if (p.heroPose.t >= p.heroPose.dur) p.heroPose = null; }
  for (const k in p.cd) p.cd[k] -= dt;
  p.comboGap -= dt; p.invuln -= dt; p.flash -= dt; p.stagger -= dt; p.atkT -= dt;
  tickBuffs(p, dt);
  { const B = p.olPB; if (B) { B.t -= dt; if (B.t <= 0) p.olPB = null; } }
  const st = game.state, S = olStats(st, p);
  vitalUpdate(game, p, dt, S);
  tickStatus(p, dt);
  if (p.dead) { p.deadT += dt; return; }
  if (isStunned(p)) { p.combo = null; p.anim = 'walk'; p.frame = 0; p.move(0, 0, 0, dt, game.scene); return; }
  let mx = 0, my = 0;
  if (input.down('a') || input.down('arrowleft')) mx -= 1; if (input.down('d') || input.down('arrowright')) mx += 1;
  if (input.down('w') || input.down('arrowup')) my -= 1; if (input.down('s') || input.down('arrowdown')) my += 1;
  { const J = globalThis.__joy; if (J) { mx = J[0]; my = J[1]; globalThis.__autoMove = null; } }
  { const A = globalThis.__autoMove; if (A && !mx && !my) { mx = A[0]; my = A[1]; } }
  const l = Math.hypot(mx, my); if (l) { mx /= l; my /= l; }
  if (p.combo) { if (input.hit(' ') && ready(p, 'dodge')) { p.combo = null; } else { p.updateCombo(dt, game); return; } }
  if (p.dashT > 0) { p.dashT -= dt; p.move(p.dashV[0], p.dashV[1], p.dashSp || 760, dt, game.scene); p.anim = 'run'; p.stepAnim(dt * 2); if (p.olDash) olDashHit(p, game); return; }
  p.olDash = null;
  // né lướt
  if (input.hit(' ') && ready(p, 'dodge')) { const v = l ? [mx, my] : [Math.cos(p.aim(game)), Math.sin(p.aim(game))]; p.dashV = v; p.dashT = 0.2; p.dashSp = 900; p.invuln = 0.28; p.cd.dodge = 1.6; addFx('mist', p.x, p.y - 40, { life: 0.4 }); bus.emit('sfx', 'dash'); return; }
  // bình thuốc
  if (input.hit('q')) usePot(game, 'hp'); if (input.hit('f')) usePot(game, 'mp'); if (input.hit('r')) usePot(game, 'tl');
  // kỹ năng 1–5
  for (let i = 0; i < 8; i++) if (input.hit(String(i + 1))) olCast(game, i);
  // đánh thường · đứng gần NPC thì nút Đánh (J) là nói chuyện
  if (input.hit('j') && !st.autoFight && ((game.near && game.near.kind === 'npc') || (game.spot && game.spot.kind === 'khu')) && !game.cutscene && !ui.dialog) { input.pressed.add('e'); input.pressed.delete('j'); return; }
  if ((input.hit('j') || input.mouse.clicked) && p.dashT <= 0) {
    const C = OL_CLASSES[st.ol.cls];
    if (C.ranged) { if (ready(p, 'basic')) basicShot(game, p, S); }
    else { p.startCombo(game); p.updateCombo(0, game); return; }
  }
  if (p.atkT > 0) { p.move(mx, my, p.speed * 0.3, dt, game.scene); p.stepAnim(dt); return; }
  if (l) { p.dir = dir8(mx, my); p.anim = 'run'; p.animSpeed = 16; p.stepT = (p.stepT || 0) - dt; if (p.stepT <= 0) { p.stepT = 0.3; bus.emit('sfx', 'step'); } p.move(mx, my, p.speed, dt, game.scene); p.stepAnim(dt); }
  else { p.anim = 'walk'; p.animSpeed = 5; p.move(0, 0, 0, dt, game.scene); p.stepAnim(dt); }
}
function basicShot(game, p, S) {
  const st = game.state, cls = st.ol.cls, s0 = OL_SKILLS[cls][0], a = aimAng(p, game);
  p.cd.basic = OL_SHOTCD; p.atkT = 0.24; p.dir = dir8(Math.cos(a), Math.sin(a)); p.heroPose = { anim: 'attack', t: 0, dur: 0.34 };
  const pj = new Projectile(p.x + Math.cos(a) * 30, p.y - 45 + Math.sin(a) * 20, a, { dmg: 14, life: OL_RANGE.far / 860, owner: p, speed: 860 });
  const C0 = OL_CLASSES[cls], ba = C0.bArt || s0.art, bh = C0.bHit || s0.hit;
  pj.heroArt = PFX[ba] ? ba : 'nguyetnha'; pj.heroHit = bh && PFX[bh] ? bh : pj.heroArt; pj.heroCol = OL_CLASSES[cls].col; pj.vscale = 0.5; pj.bloom = false;
  if (C0.jArt) { pj.skk = C0.jArt; pj.sksize = 96; }   // đạn đánh thường 16 khung riêng của hệ
  game.projectiles.push(pj); bus.emit('sfx', 'swing');
}

// ---------- KỸ NĂNG ----------
const OBJ_T = new Set(['pin', 'drop5', 'multi', 'chain', 'storm', 'bolt', 'hit', 'dash']), NODMG = new Set(['buff', 'heal', 'pbuff']);
export function olSkillOf(st, i) { const o = olState(st), s = olSkills(o)[i], lv = o.sk[i] || 0; return { s, lv }; }
// cấp chiêu thực tế: dây chuyền "tăng cấp chiêu tấn công" cộng thêm cho chiêu gây sát thương đã học
const skLvOf = (s, lv, S) => lv && !NODMG.has(s.t) ? lv + (S.skUp || 0) : lv;
const skK = (s, lv) => s.k + s.up * (lv - 1);
// danh sách mục tiêu của chiêu: quái + người chơi đang PK, CHỈ trong tầm của người thi triển, gần mục tiêu chính trước
const inRange = (p, e, R) => Math.hypot(e.x - p.x, (e.y - p.y) * 1.2) <= R;
function olTargets(game, p, tg, m, R) { const pv = globalThis.__olPvpList ? globalThis.__olPvpList() : [];
  return [tg, ...[...game.enemies.filter(e => !e.dead && !e.friendly && !e.yielded), ...pv].filter(e => e !== tg && inRange(p, e, R)).sort((u, v) => Math.hypot(u.x - tg.x, u.y - tg.y) - Math.hypot(v.x - tg.x, v.y - tg.y))].slice(0, m); }
function mainTarget(game, p, R) { let b = nearestFoe(game, p, R), bd = b ? Math.hypot(b.x - p.x, b.y - p.y) : R; for (const r of globalThis.__olPvpList ? globalThis.__olPvpList() : []) { const d = Math.hypot(r.x - p.x, r.y - p.y); if (d < bd) { bd = d; b = r; } } return b; }
export function olCast(game, i, quiet, ov) {   // ov = { s, cls }: thử chiêu của hệ bất kỳ (bảng Duyệt chiêu), không tốn chân khí
  const st = game.state, o = olState(st), p = game.player, { s, lv } = ov ? { s: ov.s, lv: 5 } : olSkillOf(st, i); if (!s) return false;
  const id = ov ? 'rv' : 'sk' + i, ocls = ov ? ov.cls : o.cls;
  if (!lv) { if (!quiet) addText(p.x, p.y - 130, o.lv < s.lv ? `Cấp ${s.lv} mới học được` : 'Chưa học kỹ năng này (K)', '#c9b8d8', 15); return false; }
  if (p.cd[id] > 0 || p.combo || p.dashT > 0) return false;
  if (p.qi < s.mp) { if (!quiet) addText(p.x, p.y - 130, 'Không đủ chân khí', '#9fc8ff', 16); return false; }
  // chiêu đơn mục tiêu / 5 mục tiêu: cần có quái trong tầm (cận chiến gần, tầm xa xa)
  const RNG = OL_CLASSES[ocls].ranged ? OL_RANGE.far : OL_RANGE.near, objT = OBJ_T.has(s.t), tg0 = objT ? mainTarget(game, p, RNG) : null;
  if (objT && !tg0) { if (!quiet) addText(p.x, p.y - 130, 'Không có mục tiêu trong tầm', '#c9b8d8', 15); return false; }
  const S0 = olStats(st, p), elv = skLvOf(s, lv, S0);
  if (!ov) { p.qi -= s.mp; p.cd[id] = s.cd * (1 - 0.02 * (elv - 1)) * (1 - S0.cdr); } else p.cd[id] = 0.6;
  const C = OL_CLASSES[ocls], col = C.col, a = tg0 ? Math.atan2(tg0.y - p.y, tg0.x - p.x) : aimAng(p, game), k = skK(s, elv), art = PFX[s.art] ? s.art : 'g_slash';
  const isBuff = s.t === 'buff' || s.t === 'heal' || s.t === 'pbuff';
  p.dir = dir8(Math.cos(a), Math.sin(a)); p.atkT = isBuff ? OL_BUFF_CAST : 0.32; p.heroPose = { anim: s.t === 'strike' && s.k > 4 ? 'ult' : 'cast', t: 0, dur: isBuff ? OL_BUFF_CAST : 0.4 };
  addText(p.x, p.y - 150, s.name, rgb(col), 17); bus.emit('sfx', s.t === 'proj' ? 'hgkc' : 'soul');
  if (!s.oart && (!s.gfx || !gfxImg(s.gfx))) olCastRing(p.x, p.y, s.col || col, ['nova', 'strike', 'rain', 'storm', 'drop5'].includes(s.t));   // có chuỗi hiệu ứng Gemini thì bỏ trận pháp vẽ bằng code
  const hitArea = (cx, cy, r, kk, opt = {}) => { let n = 0; for (const e of game.enemies) { if (e.dead || e.friendly || e.yielded) continue; if (Math.hypot(e.x - cx, (e.y - cy) * 1.3) > r + 20) continue;
      n++; globalThis.__olDmg(e, 0, p, { olK: kk, olExec: s.exec, stagger: 0.5, ...opt });
      if (s.st && (!s.stP || Math.random() < s.stP)) applyStatus(e, s.st, s.stDur || 2);
      if (s.knock || opt.knock) { const g = Math.atan2(e.y - cy, e.x - cx); e.kx = Math.cos(g) * 420; e.ky = Math.sin(g) * 300; } }
    if (globalThis.__olPvp) n += globalThis.__olPvp(cx, cy, r, kk) || 0;
    return n; };
  const R = s.r * (1 + 0.02 * (lv - 1));
  const hitOne = (e, kk) => { if (!e || e.dead) return; if (e._net) { globalThis.__olPvpHit(e, kk); return; } globalThis.__olDmg(e, 0, p, { olK: kk, olShare: kk < k ? kk / k : 1, olExec: s.exec, stagger: 0.4 }); if (s.st && (!s.stP || Math.random() < s.stP)) applyStatus(e, s.st, s.stDur || 2, s.st === 'bong' ? { dps: 1 } : undefined);   // cháy chỉ là hiệu ứng, không cộng sát thương (cân bằng giữa các hệ)
    if (s.knock && !e.dead) { const g = Math.atan2(e.y - p.y, e.x - p.x); e.kx = Math.cos(g) * 360; e.ky = Math.sin(g) * 260; } };
  const foes = (cx, cy, r, skip) => game.enemies.filter(e => !e.dead && !e.friendly && !e.yielded && !(skip && skip.has(e)) && Math.hypot(e.x - cx, (e.y - cy) * 1.25) < r).sort((u, v) => Math.hypot(u.x - cx, u.y - cy) - Math.hypot(v.x - cx, v.y - cy));
  const selfBuff = () => { if (s.heal) heal(p, p.maxHp * (s.heal + (s.def && s.dur ? 0.01 * (lv - 1) : 0)));
    if (s.buffDef) p.olBuf = { def: s.buffDef, t: s.dur || 6 };
    else if (s.def || s.atk) { p.olBuf = { t: s.dur || 6, def: s.def ? s.def + 0.03 * (lv - 1) : 0, atk: s.atk ? s.atk + 0.02 * (lv - 1) : 0, crit: s.crit || 0 }; if (!gfxAura('gfx_' + ocls + '_8', p, 2.4)) pfx(art, p.x, p.y - 10, { s: Math.min(1.2, fitS(art, 150)), speed: 1.3, world: true }); }
    if (s.buffDef || s.def) gfxAura('gfx_' + ocls + '_8', p, 2.4); };
  const gx = !!(s.gfx && gfxImg(s.gfx)), objCol = s.col || col, heavy = s.obj === 'fireball' || s.obj === 'fist' || s.obj === 'palm' || s.obj === 'bell';
  if (s.t === 'pin') {
    const n = s.n || 1;
    const at = gfxAt(s.gfx) && gfxImg(s.gfx);   // chiêu 2 mỗi hệ: đánh thẳng tại mục tiêu, không có vật bay
    for (let j = 0; j < n; j++) { if (at) { gfxStrike(s.gfx, tg0, { delay: j * 0.15, onHit: t => hitOne(t, k) }); continue; }
      olShot(p, tg0, { gfx: s.gfx, kind: s.obj, col: objCol, size: s.size || 1, delay: j * 0.13, dx: Math.cos(a) * 26, dy: (j - (n - 1) / 2) * 10, hitArt: s.hit || (PFX[s.art] ? s.art : null),
      onHit: t => { hitOne(t, k); if (heavy && t && !(s.gfx && gfxImg(s.gfx))) olCrater(t.x, t.y, 22 * (s.size || 1) + k * 3, objCol); } }); }
    selfBuff();
  } else if (s.t === 'multi') {
    // n vật bay chia cho tối đa m mục tiêu gần nhất quanh mục tiêu chính
    const n = s.n || 3, list = foes(tg0.x, tg0.y, OL_RANGE.drop).slice(0, s.m || n), fan = (j) => (j - (n - 1) / 2) * 0.35;
    for (let j = 0; j < n; j++) { const e = list[j % list.length];
      olShot(p, e, { gfx: s.gfx, kind: s.obj, col: objCol, size: 0.9, delay: j * 0.06, dx: Math.cos(a + fan(j)) * 34, dy: Math.sin(a + fan(j)) * 20, hitArt: j < 3 ? s.hit || null : null,
        onHit: t => { hitOne(t, k); if (heavy && t && !gx) olCrater(t.x, t.y, 24, objCol); } }); }
    selfBuff();
  } else if (s.t === 'chain') {
    // một vật bay nảy liên tiếp qua n mục tiêu (mỗi lần nảy giảm 10%)
    const n = s.n || 4, done = new Set();
    const go = (from, t, j) => { done.add(t); olShot(from, t, { gfx: s.gfx, kind: s.obj, col: objCol, size: 0.95, dx: j ? 0 : Math.cos(a) * 26, dy: j ? 30 : 0, hitArt: s.hit || null,
      onHit: tt => { hitOne(tt, k * Math.pow(0.9, j)); if (heavy && tt && !gx) olCrater(tt.x, tt.y, 22, objCol); if (j + 1 < n && tt) { const nx = foes(tt.x, tt.y, 300, done)[0]; if (nx) go({ x: tt.x, y: tt.y }, nx, j + 1); } } }); };
    go(p, tg0, 0); selfBuff();
  } else if (s.t === 'storm') {
    // n vật bay vọt lên quanh người rồi lao xuống các mục tiêu quanh mục tiêu chính
    const n = s.n || 8, list = foes(tg0.x, tg0.y, OL_RANGE.drop + 40).slice(0, n);
    for (let j = 0; j < n; j++) { const e = list[j % list.length], g = j / n * Math.PI * 2;
      olShot(p, e, { gfx: s.gfx, kind: s.obj, col: objCol, size: 0.75, delay: 0.1 + j * 0.09, dx: Math.cos(g) * 70, dy: -70 + Math.sin(g) * 30, hitArt: j % 3 === 0 ? s.hit || null : null,
        onHit: t => { hitOne(t, k); if (t && !gx) olCrater(t.x, t.y, heavy ? 30 : 20, objCol); } }); }
    if (!s.gfx || !gfxImg(s.gfx)) pfx(art, p.x, p.y - 20, { s: Math.min(0.8, fitS(art, 140)), speed: 1.4, world: true }); fx.shake = Math.max(fx.shake, 6); selfBuff();
  } else if (s.t === 'drop5') {
    const list = game.enemies.filter(e => !e.dead && !e.friendly && !e.yielded && Math.hypot(e.x - tg0.x, (e.y - tg0.y) * 1.25) < OL_RANGE.drop).sort((u, v) => Math.hypot(u.x - tg0.x, u.y - tg0.y) - Math.hypot(v.x - tg0.x, v.y - tg0.y)).slice(0, 5);
    for (let j = 0; j < 5; j++) { const e = list[j], g = j * 1.257 + Math.random() * 0.4, x = e ? e.x : tg0.x + Math.cos(g) * 110, y = e ? e.y + 4 : tg0.y + Math.sin(g) * 55;
      olDrop(x, y, { gfx: s.gfx, kind: s.obj, col: objCol, size: 0.85, delay: 0.12 + j * 0.1, art: s.land || null,
        onLand: (lx, ly) => { if (e) hitOne(e, k); else for (const q of game.enemies) if (!q.dead && !q.friendly && Math.hypot(q.x - lx, (q.y - ly) * 1.3) < 50) { hitOne(q, k * 0.6); break; } } }); }
    if (globalThis.__olPvp) globalThis.__olPvp(tg0.x, tg0.y, 160, k);
  } else if (s.t === 'bolt' || s.t === 'hit') {
    // đánh lan theo SỐ MỤC TIÊU: mục tiêu chính + (m − 1) kẻ gần nhất quanh đó, mỗi kẻ một hiệu ứng, một lần sát thương
    const list = olTargets(game, p, tg0, s.m || 1, RNG);
    // chiêu có kịch bản hoạt ảnh 16 khung (olskfx.js): sát thương rơi đúng nhịp chạm
    if (castHit(p, s, list, k, a, col, hitOne)) p.heroPose.dur = 0.45;
    selfBuff();
  } else if (s.t === 'proj') {
    const n = s.n || 1;
    for (let j = 0; j < n; j++) { const aa = a + (j - (n - 1) / 2) * 0.22;
      const pj = new Projectile(p.x + Math.cos(aa) * 30, p.y - 45 + Math.sin(aa) * 20, aa, { dmg: k * 14, pierce: !!s.pierce, life: 1, owner: p, speed: 820 });
      pj.heroArt = art; pj.heroHit = s.hit && PFX[s.hit] ? s.hit : art; pj.heroCol = col; pj.heroSt = s.st && (!s.stP || Math.random() < s.stP) ? s.st : null; pj.vscale = 0.8 * (s.big || 1); pj.bloom = false; pj.olExec = s.exec; pj.olKnock = !!s.knock; pj.olK = k;
      game.projectiles.push(pj); }
  } else if (s.t === 'cone') {
    const cx = p.x + Math.cos(a) * R * 0.55, cy = p.y + Math.sin(a) * R * 0.4;
    pfxDir(art, p.x + Math.cos(a) * 20, p.y - 50, a, { s: Math.min(3, fitS(art, R * 1.9)), speed: 1.4, world: true });
    if (s.hit && PFX[s.hit]) pfx(s.hit, cx, cy - 40, { s: Math.min(3, fitS(s.hit, R)), speed: 1.4, world: true });
    hitArea(cx, cy, R * 0.75, k); fx.shake = Math.max(fx.shake, 5); olCrater(cx, cy, 30, col);
  } else if (s.t === 'nova') {
    pfx(art, p.x, p.y - 20, { s: Math.min(3, fitS(art, R * (s.oart ? 1.25 : 2.2))), speed: 1.2, world: true }); if (!s.oart) addFx('shock', p.x, p.y, { life: 0.5, R, col, world: true });
    setTimeout(() => { hitArea(p.x, p.y, R, k); fx.shake = Math.max(fx.shake, 8); if (!s.oart) olCrater(p.x, p.y + 6, Math.min(85, R * 0.42), col); }, 180);
    if (s.heal) heal(p, p.maxHp * s.heal);
    if (s.buffDef) p.olBuf = { def: s.buffDef, t: s.dur || 6 };
  } else if (s.t === 'strike') {
    const tg = nearestFoe(game, p, 650), cx = tg ? tg.x : p.x + Math.cos(a) * 170, cy = tg ? tg.y : p.y + Math.sin(a) * 115;
    pfx(art, cx, cy - 20, { s: Math.min(3, fitS(art, R * 2.2)), speed: 1.1, world: true });
    setTimeout(() => { hitArea(cx, cy, R, k); fx.shake = Math.max(fx.shake, s.shake || 8); if (!s.oart) olCrater(cx, cy, Math.min(90, R * 0.45), col); }, 300);
    if (s.heal) heal(p, p.maxHp * s.heal);
  } else if (s.t === 'rain') {
    const tg = nearestFoe(game, p, 650), cx = tg ? tg.x : p.x + Math.cos(a) * 170, cy = tg ? tg.y : p.y + Math.sin(a) * 115, n = s.n || 3;
    for (let j = 0; j < n; j++) setTimeout(() => {
      const x = s.spread ? cx + rand(-s.spread, s.spread) * 0.5 : cx, y = s.spread ? cy + rand(-s.spread, s.spread) * 0.35 : cy;
      pfx(art, x, y - 20, { s: Math.min(3, fitS(art, R * 2.1)), speed: 1.3, world: true });
      if (s.pull) for (const e of game.enemies) if (!e.dead && Math.hypot(e.x - cx, e.y - cy) < R + 60) { const g = Math.atan2(cy - e.y, cx - e.x); e.kx = Math.cos(g) * 300; e.ky = Math.sin(g) * 220; }
      hitArea(x, y, R, k); fx.shake = Math.max(fx.shake, 6); if (!s.oart) olCrater(x, y, Math.min(60, R * 0.42), col);
    }, 260 + j * (s.spread ? 110 : 330));
  } else if (s.t === 'dash') {
    const v = [Math.cos(a), Math.sin(a)]; p.dashV = v; p.dashT = R / 1100; p.dashSp = 1100; p.invuln = p.dashT + 0.1; p.olDash = { k, hit: new Set(), art, m: s.m, sz: s.fxs };
  } else if (s.t === 'pbuff') {
    const B = { t: s.dur || 20, nm: s.name, art: s.art, gfx: s.gfx, anim: s.anim, ...buffVals(s, lv) };
    if (B.anim) skBuff(B.anim, p, Math.min(B.t, 8), 150);
    (p.olPend || (p.olPend = [])).push({ t: OL_BUFF_CAST, run: () => { applyPB(p, { ...B, anim: null, noFx: !!B.anim }, true); if (globalThis.__olNetOn && globalThis.__olNetOn()) globalThis.__olSend({ t: 'pbuff', b: B, x: Math.round(p.x), y: Math.round(p.y) }); } });
  } else if (s.t === 'buff' || s.t === 'heal') {
    if (s.anim) skBuff(s.anim, p, s.dur || 6, (s.fxs || 130) * 1.05); else artAt(art, p.x, p.y, s.fxs || 130, { speed: 1.2 });
    const B = { t: s.dur || 6, ...buffVals(s, lv) };
    (p.olPend || (p.olPend = [])).push({ t: OL_BUFF_CAST, run: () => { if (s.heal) heal(p, p.maxHp * (s.heal + (s.t === 'heal' ? 0.01 * (lv - 1) : 0)));
      addBuff(p, s.name, B); toast(`${s.name}: ${buffText(B)} (${B.t}s)`, false); } });
  }
  return true;
}
// phần trình diễn + trúng đòn của chiêu đánh, dùng chung cho người chơi và người luyện võ do máy điều khiển (olbot.js)
export function castHit(p, s, list, k, a, col, hitOne) {
  const art = PFX[s.art] ? s.art : 'g_slash', sz = s.fxs || 130, T = (PFX[art].n / PFX[art].fps) / 1.25, HT = s.hitT || 0.5;   // HT: từ lúc thi triển tới lúc trúng đòn (bằng nhau giữa các hệ)
  if (s.anim && skCast(s.anim, { p, list, a, k, size: sz, hit: hitOne, T: HT, art: (s.art || '').replace('x16_', '') })) return true;
  list.forEach((e, j) => {
    if (s.t === 'bolt') { const dx = Math.cos(a) * 30, d = Math.hypot(e.x - p.x - dx, e.y - p.y);
      olShot(p, e, { art, asize: sz, hitArt: s.hit && PFX[s.hit] ? s.hit : art, col, delay: j * 0.07, dx, speed: Math.max(120, d / HT), foe: !p.isPlayer, onHit: t => hitOne(t, k) }); }
    else { const dl = j * 0.07; artAt(art, e.x, e.y, sz, { delay: dl + Math.max(0, HT - Math.min(0.35, T * 0.35)) }); setTimeout(() => { hitOne(e, k); bus.emit('sfx', 'qihit'); if (!j && p.isPlayer) fx.shake = Math.max(fx.shake, s.shake || 4); }, (dl + HT) * 1000); } });
  return false;
}
// nhiều chiêu buff cùng lúc: mỗi chiêu giữ giờ riêng, chỉ số lấy mức cao nhất đang còn hiệu lực
function mixBuffs(p) { const L = Object.values(p.olBufs || {}); if (!L.length) { p.olBuf = null; return; }
  const o = { t: 0, def: 0, atk: 0, crit: 0, pen: 0, counter: 0, dodge: 0 }; for (const B of L) for (const k in o) o[k] = Math.max(o[k], B[k] || 0); p.olBuf = o; }
function addBuff(p, key, B) { (p.olBufs || (p.olBufs = {}))[key] = B; mixBuffs(p); }
function tickBuffs(p, dt) { if (p.olPend && p.olPend.length) { for (const q of p.olPend) { q.t -= dt; if (q.t <= 0 && !p.dead) q.run(); } p.olPend = p.olPend.filter(q => q.t > 0 && !p.dead); }
  if (p.olBufs && Object.keys(p.olBufs).length) { for (const [k, B] of Object.entries(p.olBufs)) { B.t -= dt; if (B.t <= 0 || p.dead) delete p.olBufs[k]; } mixBuffs(p); }
  else if (p.olBuf) { p.olBuf.t -= dt; if (p.olBuf.t <= 0) p.olBuf = null; } }
function olDashHit(p, game) { const D = p.olDash; for (const e of game.enemies) if (D.hit.size < (D.m || 99) && !e.dead && !e.friendly && !D.hit.has(e) && Math.hypot(e.x - p.x, (e.y - p.y) * 1.3) < 80) { D.hit.add(e); globalThis.__olDmg(e, 0, p, { olK: D.k, stagger: 0.5 }); artAt(D.art, e.x, e.y, D.sz || 130, { speed: 1.4 }); } }
// hộ thể tổ đội (chiêu 8): né tránh / chí mạng / phản đòn / xuyên giáp theo %
export function applyPB(p, B, self) { if (!p) return; p.olPB = { ...B };
  if (B.anim) skBuff(B.anim, p, Math.min(B.t, 8), 150);
  else if (!B.noFx && !(B.gfx && gfxAura(B.gfx, p, 3.2, 130))) { pfx(PFX[B.art] ? B.art : 'g_tim', p.x, p.y - 20, { s: 0.7, speed: 1.2, world: true }); addFx('ring', p.x, p.y - 10, { color: '#bfe8ff', life: 0.6, world: true }); }
  const L = [B.dodge && `né +${B.dodge}%`, B.crit && `chí mạng +${B.crit}%`, B.counter && `phản đòn ${B.counter}%`, B.pen && `xuyên giáp ${B.pen}%`].filter(Boolean).join(' · ');
  addText(p.x, p.y - 170, B.nm, '#bfe8ff', 16); if (!self) toast(`${B.from || 'Đồng đội'} truyền ${B.nm}: ${L}`, true); else toast(`${B.nm}: ${L} (${B.t}s)`, false); }
globalThis.__olApplyPB = (B, fx2, fy) => { const g = G(); if (!olOn(g) || !g.player) return; if (fx2 != null && Math.hypot(g.player.x - fx2, g.player.y - fy) > 900) return; applyPB(g.player, B, false); };
function heal(p, v) { const h = Math.round(Math.min(p.maxHp - p.hp, v)); if (h > 0) { p.hp += h; addText(p.x, p.y - 130, '+' + h, '#9ff0b0', 20); } }

// ---------- CẤP ĐỘ ----------
globalThis.__olGainExp = (g, v, q) => olGainExp(g, v, q);
globalThis.__olCastT = i => olCast(G(), i);
export function olGainExp(game, v, quiet) {
  const st = game.state, o = olState(st), p = game.player;
  if (v > 0 && olBranch(o) === 'm') { o._maX = (o._maX || 0) + v * 0.1; const add = Math.floor(o._maX); o._maX -= add; v += add; }   // ma đạo: kinh nghiệm +10%
  if (v > 0 && o.bang && globalThis.__olBangExp) { o._bgX = (o._bgX || 0) + v * globalThis.__olBangExp(o); const add = Math.floor(o._bgX); o._bgX -= add; v += add; }   // kỹ năng bang: Ngộ Đạo
  if (o.lv >= olCap(o)) { o.exp = Math.min(o.exp + Math.round(v), olExpNeed(o.lv)); return; }
  o.exp += Math.round(v); bus.emit('ol_exp', Math.round(v)); if (!quiet) addText(p.x + rand(-20, 20), p.y - 175, `+${fmt(v)} kinh nghiệm`, SYS, 14);
  while (o.lv < olCap(o) && o.exp >= olExpNeed(o.lv)) {
    o.exp -= olExpNeed(o.lv); const st0 = olStage(o.lv); o.lv++; o.pts += OL_RULE.ptsLv; o.skPts += OL_RULE.skLv;
    olRefresh(game, true); addText(p.x, p.y - 190, `Lên cấp ${o.lv}!`, '#ffe28a', 26); pfx('g_rong', p.x, p.y - 40, { s: 0.8, world: true }); bus.emit('sfx', 'upgrade');
    
    if (olStage(o.lv) > st0) pfx('g_rong', p.x, p.y - 40, { s: 1.4, world: true });
    bus.emit('ol_level', o.lv);
  }
  if (o.lv >= olCap(o)) o.exp = Math.min(o.exp, olExpNeed(o.lv));
}
export function addAttr(game, id, n) { const o = olState(game.state); n = Math.min(n, o.pts); if (n <= 0) return; o.attr[id] = (o.attr[id] || 0) + n; o.pts -= n; olRefresh(game); save(game.state); }
function learnSk(game, i) { const o = olState(game.state), s = olSkills(o)[i], n = (o.sk[i] || 0) + 1, need = olSkNeed(s, n), cost = olSkGold(s, n);
  if (n > OL_SKMAX) return; if (o.lv < need) { toast(`${n > 1 ? 'Nâng lên cấp ' + n : 'Học'} ${s.name} cần nhân vật cấp ${need}.`, false); return; }
  if (o.skPts <= 0) { toast('Hết điểm kỹ năng: lên cấp để có thêm.', false); return; } if (o.gold < cost) { toast(`Cần ${cost} bạc.`, false); return; }
  o.skPts--; o.gold -= cost; o.sk[i] = n; const p = game.player; if (p) { addText(p.x, p.y - 160, `${s.name} cấp ${n}`, '#ffe28a', 18); pfx('g_tim', p.x, p.y - 40, { s: 0.7, world: true }); }
  bus.emit('sfx', 'upgrade'); save(game.state); }

// ---------- BÃI QUÁI ----------
function inPoly(poly, x, y) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [x1, y1] = poly[i], [x2, y2] = poly[j]; if ((y1 > y) !== (y2 > y) && x < x1 + (y - y1) * (x2 - x1) / (y2 - y1)) c = !c; } return c; }
function freeSpot(def, p, far = 420) {
  const polys = (def.walk || []).filter(w => Array.isArray(w[0]));
  for (let k = 0; k < 60; k++) {
    const x = 80 + Math.random() * (def.w - 160), y = 120 + Math.random() * (def.h - 200);
    if (polys.length && !polys.some(w => inPoly(w, x, y))) continue;
    if ((def.blocks || []).some(([a, b, c, d]) => x > a - 40 && x < c + 40 && y > b - 40 && y < d + 40)) continue;
    if ((def.portals || []).some(g => Math.hypot(g.x - x, g.y - y) < 320)) continue;
    if (Object.values(def.spawn || {}).some(([sx, sy]) => Math.hypot(sx - x, sy - y) < 300)) continue;
    if (p && Math.hypot(p.x - x, p.y - y) < far) continue;
    return [x, y];
  }
  return null;
}
export function spawnMob(game, type, name, L, x, y, kind) {
  const d = ENEMIES[type]; if (!d) return null;
  const e = new Enemy(type, x, y, 'ol'), S = olMobStat(L, kind);
  e.olLv = L; e.olKind = kind; e.st = 'idle'; e.olAtk = S.atk; e.olDef = S.def; e.olExp = kind === 'boss' ? 0 : S.exp; e.olGold = S.gold; e.olType = type;   // đánh boss không được kinh nghiệm
  e.maxHp = e.hp = S.hp; e.realmL = 0; e.gearK = 1; e.dmgK = 1; e.arK = 0;
  if (e.atlas && e.atlas.need) e.atlas.need();   // trang Online: xin ảnh quái ngay khi sinh ra, khỏi chờ tới lúc hiện hình
  if (kind === 'elite') e.scale = (e.scale || 0.85) * 1.15;
  const inst = game._dg || game._inst; e.d = Object.create(d); e.olAggro = e.d.sight = inst ? 2600 : OL_AGGRO[kind] || OL_AGGRO.mob; e.olHome = inst ? null : [x, y]; e.home = [x, y];   // phó bản: quái lao vào ngay
  e.olName = `${kind === 'boss' ? '【Boss】' : kind === 'elite' ? '【Tinh anh】' : ''}${name} · Cấp ${L}`;
  // bản Online: boss không pháp tướng / biến thân / tự hồi máu; quái không né, không đỡ đòn; đánh thường dùng đòn riêng (cắn xé hoặc phóng vật bay)
  e.mild = true; e.skills = (e.skills || []).filter(k => !['phaptuong', 'bienthan', 'heal', 'phaan'].includes(k.type));
  if (e.ai) { e.ai.dodge = 0; e.ai.guard = 0; e.ai.counter = false; e.ai.combo = 1; }
  e.d.reach = 0; e._olA = olAtkOf(type, kind); e._olCd = rand(0.6, 1.4);
  game.enemies.push(e); return e;
}
function pickMob(m, lv) {
  const W = m.mobs.map(([, , a, b]) => { const mid = (a + b) / 2, d = Math.abs(lv - mid); return d < 3 ? 6 : d < 6 ? 3 : 1; });
  let r = Math.random() * W.reduce((a, b) => a + b, 0); for (let i = 0; i < W.length; i++) { r -= W[i]; if (r < 0) return m.mobs[i]; } return m.mobs[0];
}
// Bãi quái (lối Hiệp Sĩ Online): điểm quái cố định rải đều khắp vùng đi được, mỗi điểm một con, chết thì hồi lại ĐÚNG chỗ đó.
// Quái cấp thấp gần lối vào, càng vào sâu cấp càng cao; tinh anh ở các điểm xa; boss ở điểm xa nhất.
const OL_GAP = 270, OL_MAXPTS = 40, OL_RESPAWN = [7, 11];
function mapAnchors(game, m) {
  const sc = game.scene, def = sc.def, R = game._ol; if (R.anc && R.anc.sid === sc.id) return R.anc;
  const entry = def.spawn.start || Object.values(def.spawn)[0] || [def.w / 2, def.h / 2];
  // bản đồ có bãi quái: quái tản tương đối — mỗi bãi một nhóm đứng giãn quanh bãi, số còn lại rải dọc đường đi, cấp theo bãi gần nhất
  if (def.camps) { const C = def.camps, mobs = [...m.mobs].sort((a, b) => a[2] - b[2]), boss = def.bossAt || [C[C.length - 1][0], C[C.length - 1][1]];
    const av = [...(def.portals || []).map(g => [g.x, g.y]), ...Object.values(def.spawn || {})];
    let all = spreadPoints(sc, 215, av, 300, entry); for (const gp of [180, 150]) if (all.length < 40) all = spreadPoints(sc, gp, av, 250, entry);
    all = all.filter(q => Math.hypot(q[0] - boss[0], q[1] - boss[1]) > 200);
    const nearCamp = q => C.reduce((best, c, i) => Math.hypot(q[0] - c[0], q[1] - c[1]) < Math.hypot(q[0] - C[best][0], q[1] - C[best][1]) ? i : best, 0);
    const used = new Set(), pick = [];
    C.forEach(([cx, cy], ci) => all.map((q, i) => i).filter(i => !used.has(i)).sort((u, v) => Math.hypot(all[u][0] - cx, all[u][1] - cy) - Math.hypot(all[v][0] - cx, all[v][1] - cy)).slice(0, 6).forEach(i => { used.add(i); pick.push([all[i], ci]); }));
    const rest = all.map((q, i) => i).filter(i => !used.has(i)), want = Math.max(0, Math.min(rest.length, OL_MAXPTS - pick.length));
    for (let k = 0; k < want; k++) { const q = all[rest[Math.floor(k * rest.length / want)]]; pick.push([q, nearCamp(q)]); }
    let elites = 3; const seen = {};
    const grp = ci => { const a = Math.min(mobs.length - 1, Math.floor(ci * mobs.length / C.length)); return mobs.slice(a, Math.max(a + 1, Math.floor((ci + 1) * mobs.length / C.length))); };
    const list = pick.map(([q, ci], k) => { const g = grp(ci); seen[ci] = (seen[ci] || 0) + 1; return { x: q[0], y: q[1], e: null, t: 0.2 + k * 0.1, mob: g[(seen[ci] - 1) % g.length], elite: ci === C.length - 1 && elites-- > 0 }; });
    return (R.anc = { sid: sc.id, list, boss }); }
  const avoid = [...(def.portals || []).map(g => [g.x, g.y]), ...Object.values(def.spawn || {})];
  let pts = spreadPoints(sc, OL_GAP, avoid, 300, entry);
  for (const gp of [220, 180, 150]) if (pts.length < 26) pts = spreadPoints(sc, gp, avoid, 250, entry);   // bản đồ nhiều vật cản: rải dày hơn cho đủ quái
  if (pts.length > OL_MAXPTS) { const k = pts.length / OL_MAXPTS; pts = pts.filter((_, i) => Math.floor(i / k) !== Math.floor((i - 1) / k) || i === 0).slice(0, OL_MAXPTS); }
  pts.sort((a, b) => Math.hypot(a[0] - entry[0], a[1] - entry[1]) - Math.hypot(b[0] - entry[0], b[1] - entry[1]));
  const n = pts.length, mobs = [...m.mobs].sort((a, b) => a[2] - b[2]);
  const list = pts.map((q, i) => ({ x: q[0], y: q[1], e: null, t: 0.2 + i * 0.12, mob: mobs[Math.min(mobs.length - 1, Math.floor(i / n * mobs.length))], elite: i >= n - 4 && i < n - 1 }));
  return (R.anc = { sid: sc.id, list, boss: pts[n - 1] || entry });
}
// bản đồ boss: mỗi tế đàn một boss, hồi sinh riêng
function tickBossMap(game, dt) {
  const sid = game.scene && game.scene.id, M = OL_BOSSMAP[sid], R = game._ol; if (!M || !R) return; const now = Date.now(), key = bossKey(game);
  R.bm = R.bm || {}; const S = R.bm[key] = R.bm[key] || M.list.map(() => ({ e: null, at: now + 2000 }));
  // đổi bản đồ / đổi khu: boss còn sống của khu đó hiện lại, boss đã hạ vẫn đếm giờ riêng từng khu
  if (R.bmSid !== key || S.some(b => b.e && !b.e.dead && !game.enemies.includes(b.e))) { R.bmSid = key; for (const b of S) if (b.e && !b.e.dead) { b.e = null; if (b.at === Infinity) b.at = now + 800; } }
  M.list.forEach(([t, nm, lv, x, y], i) => { const b = S[i];
    if (b.e && !b.e.dead && game.enemies.includes(b.e)) return;
    if (b.e) { b.e = null; b.at = now + M.respawn * 1000; }
    if (now < b.at) return;
    b.e = spawnMob(game, t, nm, lv, x, y, 'boss');
    if (b.e) { b.at = Infinity; b.e.olBm = i; pfx('g_rong', x, y - 40, { s: 1, world: true }); addFx('shock', x, y, { life: 0.6, R: 220, col: [255, 90, 90], world: true }); } else b.at = now + 5000; });
}
const bossKey = game => game.scene.id + '~' + ((game.state.ol && game.state.ol.khu) || 1);
export function olBossList(game) { const sid = game.scene && game.scene.id, M = OL_BOSSMAP[sid], R = game._ol; if (!M) return null; const S = (R && R.bm && R.bm[bossKey(game)]) || [], now = Date.now();
  return M.list.map(([t, nm, lv], i) => { const b = S[i] || {}; return { nm, lv, alive: !!(b.e && !b.e.dead), left: b.at === Infinity ? 0 : Math.max(0, Math.ceil(((b.at || 0) - now) / 1000)) }; }); }
function hudBossList(ctx, game) {
  const L = olBossList(game); if (!L) return; const x = 10, y = 300, w = 236, h = 34 + L.length * 22; panel(ctx, x, y, w, h, { alpha: 0.86 });
  txt(ctx, 'Yêu vương Vạn Yêu Cốc', x + 12, y + 22, 13, GOLD, { bold: true });
  L.forEach((b, i) => { const yy = y + 44 + i * 22; txt(ctx, `${b.nm} · cấp ${b.lv}`, x + 12, yy, 12, b.alive ? '#ffb0a0' : DIM, { max: 150 });
    txt(ctx, b.alive ? '● còn sống' : `${Math.floor(b.left / 60)}:${String(b.left % 60).padStart(2, '0')}`, x + w - 12, yy, 12, b.alive ? '#ff7a6a' : '#9fe68a', { align: 'right', bold: true }); });
}
function tickMaps(game, dt) {
  const sid = game.scene && game.scene.id, room = olRoom(sid), m = OL_MAPS[room ? olBase(sid) : sid], R = game._ol; if (!m || game._inst) return;
  if (room) return tickRoom(game, dt, sid, m, R);
  if (R.sid !== sid) { R.sid = sid; R.anc = null; R.bossAt = R.bossAt || {}; R.bossT = R.bossAt[sid] ? Math.max(0, (R.bossAt[sid] - Date.now()) / 1000) : 25; }
  const A = mapAnchors(game, m), p = game.player;
  for (const a of A.list) {
    if (a.e && !a.e.dead && game.enemies.includes(a.e)) continue;
    if (a.e) { a.e = null; a.t = OL_RESPAWN[0] + Math.random() * (OL_RESPAWN[1] - OL_RESPAWN[0]); }
    a.t -= dt; if (a.t > 0) continue;
    if (p && Math.hypot(p.x - a.x, p.y - a.y) < 160) { a.t = 1; continue; }   // không mọc ngay dưới chân người chơi
    const el = a.elite && Math.random() < 0.35, [t, nm, lo, hi] = a.mob;
    a.e = el ? spawnMob(game, m.elite[0], m.elite[1], m.elite[2], a.x, a.y, 'elite') : spawnMob(game, t, nm, lo + Math.floor(Math.random() * (hi - lo + 1)), a.x, a.y, 'mob');
    if (a.e) addFx('ring', a.x, a.y - 20, { color: '#d9c7a0', life: 0.45 });
  }
}
// phòng boss: chỉ một yêu vương; vào phòng là nó đứng chờ, hạ xong đợi hồi sinh
function tickRoom(game, dt, sid, m, R) {
  const key = bossKey(game), alive = game.enemies.some(e => !e.dead && e.group === 'ol' && e.olKind === 'boss');
  if (R.sid !== key || (R.bossT > 1e8 && !alive)) { const fresh = R.sid !== key; R.sid = key; R.anc = null; R.bossAt = R.bossAt || {}; R.bossT = Math.max(0.6, ((R.bossAt[key] || 0) - Date.now()) / 1000);
    if (fresh && R.bossT > 1) toast(`${m.boss[1]} sẽ xuất hiện sau ${Math.ceil(R.bossT)} giây`, false); }
  R.bossT -= dt;
  if (R.bossT <= 0 && !alive) {
    R.bossT = 1e9; const def = game.scene.def, [bx, by] = def.bossAt || [def.w / 2, def.h / 2], b = spawnMob(game, m.boss[0], m.boss[1], m.boss[2], bx, by, 'boss');
    if (b) { toast(`${m.boss[1]} (cấp ${m.boss[2]}) xuất hiện!`, false); pfx('g_rong', b.x, b.y - 40, { s: 1.2, world: true }); } else R.bossT = 5;
  }
}
// Quái chủ động vừa phải: chỉ đánh khi người chơi lại gần (tầm phát hiện nhỏ) hoặc khi bị đánh trước;
// bị kéo xa nhà quá thì bỏ đuổi, chạy về và hồi đầy máu.
export const OL_AGGRO = { mob: 150, elite: 200, boss: 260, provoke: 720, provokeT: 9, leash: 760 };
// ĐÒN ĐÁNH CỦA QUÁI (bản Online): không bị đẩy lùi, không bị khựng; đánh chậm vừa phải (1,6–2 giây một đòn).
// Thú dữ cắn / cào; người cầm binh khí chém; yêu linh, độc thú, hỏa thú phóng vật bay (né được bằng lướt, trúng chậm).
const MOB_PROJ = { ol_trucyeu: ['dart', [140, 230, 120]], bc_moc_yeu: ['fireball', [150, 230, 120]], ol_haitac: ['dart', [220, 220, 235]], ol_quyhon: ['fireball', [150, 220, 255]], ol_huyetthiem: ['fireball', [230, 60, 80]],
  ol_hoaho: ['fireball', [255, 150, 60]], ol_hoalan: ['fireball', [255, 110, 40]], tcm_de: ['palm', [200, 180, 255]], monphai: ['sword', [220, 230, 255]], ol_docxa: ['fireball', [120, 230, 110]],
  ol_oanlinh: ['fireball', [255, 90, 110]], ol_uxa: ['fireball', [90, 230, 225]], ol_tinhthiem: ['fireball', [170, 130, 255]], ol_malan: ['fireball', [220, 90, 230]],
  ol_doc_phong: ['dart', [215, 235, 90]], ol_hoa_nha: ['fireball', [255, 140, 50]], ol_loi_ung: ['dart', [170, 150, 255]], ol_bach_cot: ['fireball', [150, 255, 200]], ol_huyet_tang: ['palm', [255, 80, 80]], ol_thienha_cot: ['fireball', [230, 130, 255]],
  ol_mh_bang: ['dart', [255, 215, 110]], ol_ht_bach: ['fireball', [190, 225, 255]], ol_ht_hac: ['fireball', [170, 130, 255]], ol_bv_loc: ['fireball', [150, 225, 255]], ol_bv_tuoc: ['fireball', [255, 130, 50]], ol_tc_tran: ['fireball', [215, 140, 255]], ol_tc_cuu: ['fireball', [255, 215, 120]], ol_th_mau: ['fireball', [205, 140, 255]], ol_dt_co: ['fireball', [255, 190, 220]], ol_dt_nu: ['fireball', [215, 170, 255]], ol_bl_loan: ['dart', [120, 240, 235]], ol_bl_mau: ['fireball', [255, 170, 200]], ol_dq_co: ['fireball', [150, 245, 215]], ol_dq_linh: ['fireball', [255, 140, 220]], ol_bv_vuong: ['fireball', [225, 120, 255]], ol_th_vuong: ['fireball', [255, 100, 90]], ol_bl_vuong: ['fireball', [255, 240, 170]] };
const MOB_BITE = new Set(['ol_thienlang', 'ol_tinhgiai', 'ol_haclang', 'ol_cugiai', 'ol_cugiai_v', 'ol_banglang', 'ol_lon_rung', 'ol_thach_quy', 'ol_tri_chu', 'ol_hon_don', 'ol_honnguyen_thu', 'ol_loi_thu', 'ol_loi_thu_v', 'ol_hukhong_loi', 'ol_cuong_phong', 'ol_uyen_giao', 'ol_nghiet_long', 'ol_mh_te', 'ol_mh_tuong', 'ol_mh_dang', 'ol_ht_khuyen', 'ol_bv_tuong', 'ol_tc_su', 'ol_th_te', 'ol_th_kinh', 'ol_dt_khuyen', 'ol_bl_loc', 'ol_bl_dang', 'ol_dq_su', 'ol_mh_vuong']);
const MOB_CLAW = new Set(['ol_nam_yeu', 'ol_da_xoa', 'ol_tinhda_xoa', 'ol_loiho', 'ol_huyetthi', 'ol_huyetma', 'ol_thietkhoi', 'ol_bachho', 'ol_thiethung', 'ol_thikhoi', 'ol_viemma', 'ol_nhamkhoi', 'bc_moc_tuong', 'ol_tuyetyeu', 'ol_tuyetyeu_v', 'ol_sahat', 'ol_sahat_v', 'ol_sam_tinh', 'ol_duoc_vuong', 'ol_kim_ho', 'ol_bv_khoi']);
function olAtkOf(type, kind) { const pj = MOB_PROJ[type], cd = kind === 'boss' ? 1.6 : kind === 'elite' ? 1.8 : 2.0;
  if (pj) return { kind: 'proj', obj: pj[0], col: pj[1], range: 430, cd, wind: kind === 'boss' ? 0.55 : 0.45 };
  return { kind: MOB_BITE.has(type) ? 'bite' : MOB_CLAW.has(type) ? 'claw' : 'slash', range: kind === 'boss' ? 130 : 95, cd, wind: kind === 'boss' ? 0.5 : 0.4 }; }
// mục tiêu của quái: người chơi, hoặc đồng đội máy đứng gần hơn (giữ mục tiêu cũ một lúc để không đổi liên tục)
function mobFoe(e, game, dt) {
  const p = game.player; if (!game.allies.length) return p;
  e._foeT = (e._foeT || 0) - dt; if (e._foe && !e._foe.dead && e._foeT > 0) return e._foe;
  let b = null, bd = 1e9; for (const a of [p, ...game.allies]) { if (!a || a.dead || a.hidden) continue; const d = Math.hypot(a.x - e.x, (a.y - e.y) * 1.3) * (a === p ? 0.9 : 1); if (d < bd) { bd = d; b = a; } }
  e._foe = b; e._foeT = rand(1.2, 2.4); return b;
}
function olMobAttack(e, dt, game) {
  const A = e._olA, p = mobFoe(e, game, dt); if (!A) return false;
  const K = e._olAk;
  if (K) {   // đang ra đòn: đứng yên, vào thế rồi tung đòn
    K.t += dt; e.vx = e.vy = 0; e.anim = 'attack'; e.frame = Math.min(7, Math.floor(K.t / (A.wind + 0.3) * 8)); e.move(0, 0, 0, dt, game.scene);
    if (!K.done && K.t >= A.wind) { K.done = true; const tg = K.tg;
      if (A.kind === 'proj') olShot({ x: e.x, y: e.y - 30 * (e.scale || 1) + 46 }, tg, { foe: true, kind: A.obj, col: A.col, size: e.olKind === 'boss' ? 1.2 : 0.85, speed: 560, onHit: t => { if (t && !t.dead) globalThis.__olDmg(t, e.d.dmg, e, {}); } });
      else if (tg && !tg.dead && Math.hypot(tg.x - e.x, (tg.y - e.y) * 1.3) < A.range + 30) { const ok = globalThis.__olDmg(tg, e.d.dmg, e, {}); olBite(tg.x, tg.y - 50, A.kind, Math.atan2(tg.y - e.y, tg.x - e.x), e.olKind === 'boss' ? 1.4 : 1); if (ok) bus.emit('sfx', 'hurt'); }
      else olBite(e.x + Math.cos(K.a) * 60, e.y + Math.sin(K.a) * 40 - 50, A.kind, K.a, 0.8); }
    if (K.t >= A.wind + 0.3) e._olAk = null;
    return true;
  }
  e._olCd -= dt;
  if (!p || p.dead || e.st === 'cast' || e.st === 'idle' || e._olRet || e.frozenT > 0) { e.speedK = 1; return false; }
  const d = Math.hypot(p.x - e.x, (p.y - e.y) * 1.3);
  e.speedK = d < A.range * (A.kind === 'proj' ? 0.85 : 0.7) ? 0.0001 : 1;   // đã tới tầm thì đứng lại đánh, không ủi vào người
  if (d < A.range && e._olCd <= 0) { e._olCd = A.cd * rand(0.9, 1.15); const a = Math.atan2(p.y - e.y, p.x - e.x); e.face(Math.cos(a), Math.sin(a), 0, true); e._olAk = { t: 0, tg: p, a };
    addFx('ring', e.x, e.y - 10, { color: A.kind === 'proj' ? 'rgba(160,200,255,0.8)' : 'rgba(255,120,90,0.8)', life: A.wind, world: true }); return true; }
  return false;
}
function olMobAI(E) {
  const P = E.prototype, up0 = P.update, hurt0 = P.hurt;
  P.hurt = function (n, src, o) {
    if (this.group === 'ol' && !this.dead && src && (src.isPlayer || src === G()?.player)) { this._olProv = OL_AGGRO.provokeT; if (!this._olRet) { this.d.sight = OL_AGGRO.provoke; this.st = this.st === 'idle' ? 'chase' : this.st; } }
    return hurt0.call(this, n, src, o);
  };
  P.update = function (dt, game, ...a) {
    if (this.group === 'ol' && !this.dead && this.olHome) {
      const [hx, hy] = this.olHome, dh = Math.hypot(this.x - hx, this.y - hy);
      if (this._olProv > 0) { this._olProv -= dt; if (this._olProv <= 0) this.d.sight = this.olAggro; }
      if (!this._olRet && dh > OL_AGGRO.leash) { this._olRet = true; this._olProv = 0; this.d.sight = 0; this.st = 'idle'; this.wanderTo = [hx, hy]; this.idleT = 9; }
      if (this._olRet) { this.hp = Math.min(this.maxHp, this.hp + this.maxHp * 0.25 * dt); this.wanderTo = [hx, hy]; this.idleT = Math.max(this.idleT || 0, 1); this.st = 'idle';
        if (dh < 50) { this._olRet = false; this.d.sight = this.olAggro; this.hp = this.maxHp; this.wanderTo = null; } }
      else if (this.st === 'idle' && dh > 120 && !this.wanderTo) this.wanderTo = [hx + (Math.random() - 0.5) * 80, hy + (Math.random() - 0.5) * 40];
    }
    if (this.group === 'ol' && !this.dead) { this.kx = this.ky = 0; if (this.stagger > 0) this.stagger = 0; this.ptT = 0; this.btT = 0;
      if (olMobAttack(this, dt, game)) { this.flash -= dt; tickStatus(this, dt); return; } }
    const r = up0.call(this, dt, game, ...a);
    if (this.group === 'ol') { this.kx = this.ky = 0; }
    return r;
  };
}
olMobAI(Enemy);
// kinh nghiệm theo chênh lệch cấp: bằng cấp là tốt nhất; lệch trong ±5 cấp vẫn nhận khá; lệch hơn 5 cấp chỉ được rất ít
export function olLvMul(diff) { const d = Math.abs(diff); return d > 5 ? 0.08 : 1.25 - d * 0.09; }
export function olExpMul(e, o) { return olLvMul(e.olLv - o.lv) * (o.dblMs > 0 ? 2 : 1) * (o.khu === 2 ? 1.5 : 1); }
bus.on('enemy_dead', ({ e }) => {
  const game = G(); if (!olOn(game) || !e || e.olLv == null || e._olPaid) return; e._olPaid = true;
  const st = game.state, o = olState(st);
  if (e._xa > 0.3) { olGainExp(game, 1, true); }   // kinh nghiệm đã nhận dần theo lượng máu quái mất (__olDmg)
  const gd = Math.round(e.olGold * rand(0.7, 1.3)); o.gold += gd; addText(e.x, e.y - 150, `+${gd} bạc`, '#ffd76a', 14); o.kills++;
  // thỉnh thoảng rơi thuốc
  const pr = e.olKind === 'boss' ? 1 : e.olKind === 'elite' ? 0.5 : 0.06;
  if (Math.random() < pr) { const id = o.lv >= 15 ? (Math.random() < 0.5 ? 'hp2' : 'mp2') : (Math.random() < 0.6 ? 'hp1' : 'mp1'), n = e.olKind === 'boss' ? 5 : 1, take = () => { o.items[id] = (o.items[id] || 0) + n; note(`Nhặt được ${OL_ITEMS[id].name} ×${n}`, OL_ITEMS[id].col); };
    if (globalThis.__olLoot) globalThis.__olLoot({ cat: 'other', col: OL_ITEMS[id].col, x: e.x, y: e.y, pot: OL_ITEMS[id], give: take }); else take(); }
  if (e.olKind === 'boss' && !e._dgMob && !e._inst) { const R = game._ol || {}; R.bossAt = R.bossAt || {}; R.bossAt[bossKey(game)] = Date.now() + OL_BOSS_RESPAWN * 1000; R.bossT = OL_BOSS_RESPAWN; note(`Đã hạ ${e.olName} · boss khu này xuất hiện lại sau 1 phút 30 giây`, [255, 210, 120]); }
  if (o.kills % 15 === 0) save(st);
});

// ---------- TỰ ĐÁNH (treo máy khi đang online) ----------
function mapCenter(def) { const polys = (def.walk || []).filter(w => Array.isArray(w[0])); if (!polys.length) return [def.w / 2, def.h / 2];
  const P = polys.reduce((a, b) => a.length > b.length ? a : b); let x = 0, y = 0; for (const q of P) { x += q[0]; y += q[1]; } x /= P.length; y /= P.length;
  return inPoly(P, x, y) ? [x, y] : [def.w / 2, def.h / 2]; }
export function olAuto(game, dt) {
  const st = game.state, p = game.player; globalThis.__olAutoJ = false;
  if (!olOn(game) || !p || p.dead || game.mode !== 'play' || ui.dialog || game.cutscene || game._kiep) return;   // độ kiếp: không tự uống thuốc, không tự đánh
  const o = olState(st), A = game._olA = game._olA || { t: 0 };
  // tự uống thuốc
  autoPot(game);
  // đang tự tìm đường làm nhiệm vụ
  if (game._olRoute) { const r = omRoute(game, dt); if (r === 'fight') {} else return; }
  if (!st.autoFight) return;
  const foe = nearestFoe(game, p, OL_MAPS[olBase(game.scene.id)] || game._dg || game._inst ? 2600 : 700, true); if (!foe) return;
  const manual = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].some(k => input.down(k)); if (manual) return;
  const C = OL_CLASSES[o.cls], fd = Math.hypot(foe.x - p.x, (foe.y - p.y) * 1.2), reach = C.ranged ? 520 : 100, a = Math.atan2(foe.y - p.y, foe.x - p.x);
  if (game.scene && game.scene.toScreen) { const [sx, sy] = game.scene.toScreen(p.x, p.y - 40); input.mouse.x = sx + Math.cos(a) * 140; input.mouse.y = sy + Math.sin(a) * 140; input.mouse.moved = performance.now(); }
  // tới gần quái theo đường tìm được (vòng qua cầu, mô hình); không có đường thì bỏ con này, đánh con khác
  if (fd > reach) { const v = navSteer(game, 'foe', foe.x, foe.y, dt, reach * 0.8);
    if (v === 'fail') { foe._olSkip = performance.now() + 8000; navClear(game, 'foe'); globalThis.__autoMove = null; return; }
    globalThis.__autoMove = Array.isArray(v) ? v : null; return; }
  navClear(game, 'foe'); globalThis.__autoMove = null;

  if (fd < reach + 30) {
    // ưu tiên dùng hết chiêu (chiêu mạnh trước); chỉ đánh thường khi mọi chiêu đang hồi hoặc thiếu chân khí
    A.t -= dt; let ready = false;
    if (o.auto.skill) for (let i = olSkills(o).length - 1; i >= 0; i--) { const { s, lv } = olSkillOf(st, i); if (!lv || p.cd['sk' + i] > 0 || p.qi < s.mp) continue;
      if (s.t === 'heal' && p.hp > p.maxHp * 0.7) continue; if (s.t === 'pbuff' && p.olPB && p.olPB.t > 2) continue; if (s.t === 'buff' && p.olBufs && p.olBufs[s.name] && p.olBufs[s.name].t > 1) continue;
      ready = true; if (A.t > 0 || p.atkT > 0.05) break; if (olCast(game, i, true)) { A.t = 0.45; break; } ready = false; }
    if (!ready) { input.pressed.add('j'); globalThis.__olAutoJ = true; }
  }
}

// ---------- VÒNG CẬP NHẬT ----------
export function updateOnline(game, dt) {
  if (!olOn(game) || game.mode !== 'play') return;
  const st = game.state, o = olState(st), p = game.player; if (!p) return;
  const R = game._ol = game._ol && game._ol.st === st ? game._ol : { st, sid: null, spawnT: 0, bossT: 25, saveT: 20 };
  if (globalThis.__olBrTick) globalThis.__olBrTick(game);
  if (!R.init && o._skMsg) { toast(`Bộ chiêu vừa được làm lại: hoàn ${o._skMsg} điểm kỹ năng + bạc, mở bảng Kỹ năng (K) để học lại.`, true); delete o._skMsg; }
  if (!R.init) { R.init = true; st.flags = st.flags || {}; st.flags.system_on = true; st.auraOff = true; ogState(st); oqState(st); omState(st); olRefresh(game, true); save(st); }
  outfitTick(game); tickMaps(game, dt); tickBossMap(game, dt); lootTick(game, dt); khuTick(game, dt); olFxUpdate(dt, game); omTick(game, dt); dgTick(game, dt); instTick(game, dt); botTick(game, dt); bangTick(game, dt); giftTick(game, dt);
  // bảng nhiệm vụ ngày trong thành
  { const bd = (game.scene.props || []).find(q => /ol_bangnv/.test(q.img0 || q.img || ''));
    R.nearBoard = !!(bd && Math.hypot(bd.x - p.x, bd.y + 40 - p.y) < 170);
    if (R.nearBoard && input.hit('e') && !ui.dialog && !game._kiep) { ui.panel = 'olquest'; return; } }
  // hồi phục chậm khi không giao chiến
  // tử vong: về thành Vân Sơn, mất 5% kinh nghiệm cấp hiện tại
  if (p.dead && p.deadT > 2.5 && !R.reviving && !game._inst && !(game._dg && game._dg.state !== 'end')) {
    R.reviving = true; const pvpD = !!game._olPvpDeath; game._olPvpDeath = null; const loss = pvpD ? 0 : Math.round(o.exp * OL_RULE.deathExp); o.exp -= loss;
    toast(pvpD ? 'Bại trận khi tỷ thí · không mất kinh nghiệm · hồi sinh ở ' + OL_SAFE[olCity(st.ol)] : `Trọng thương ngã xuống · mất ${fmt(loss)} kinh nghiệm · hồi sinh ở ${OL_SAFE[olCity(st.ol)]}`, false);
    setTimeout(() => { R.reviving = false; const g = G(); if (!g || !g.player) return; globalThis.__tldLoadScene(olCity(g.state.ol), 'start'); setTimeout(() => { const q = G().player; if (q) { q.dead = false; q.deadT = 0; vitalRevive(q); q.anim = 'walk'; q.frame = 0; q.invuln = 3; } }, 300); }, 600);
  }
  R.saveT -= dt; if (R.saveT <= 0) { R.saveT = 20; save(st); }
}
// thành hồi sinh theo tu vi: phàm giới · Thượng Thành (cấp 50) · Tiên Cung (đã đăng tiên)
const olCity = o => olDp(o) >= 2 ? 'ol_tiencung' : o.lv >= 50 ? 'ol_thuongthanh' : 'ol_vanson';
// cổng sang bản đồ chưa mở
globalThis.__olRedir = to => to;   // mỗi tông môn ở một vùng riêng, cổng đi đúng nơi ghi trên bảng
globalThis.__olPortal = g => { const game = G(); if (!olOn(game)) return true;
  if (game._inst) { const p = game.player, a = Math.atan2(p.y - g.y, p.x - g.x); p.x = g.x + Math.cos(a) * (g.r + 40); p.y = g.y + Math.sin(a) * (g.r + 40); addText(p.x, p.y - 140, 'Bấm nút Rời ở trên để thoát', '#ffe9b0', 15); return false; } if (g.tele) { ui.panel = 'oltele'; bus.emit('sfx', 'soul'); return false; }   // trận truyền tống: mở bảng chọn nơi tới
  const lock = OL_LOCKED[g.to] ? `${OL_LOCKED[g.to]} · sắp mở` : OL_ASC.has(olBase(g.to)) && olDp(game.state.ol) < 2 ? 'Tiên môn chỉ mở cho người đã vượt Đăng Tiên Kiếp (cấp 90)' : '';
  if (lock) { const p = game.player; addText(p.x, p.y - 140, lock, '#ffb08a', 18); if (p) { const a = Math.atan2(p.y - g.y, p.x - g.x); p.x = g.x + Math.cos(a) * (g.r + 60); p.y = g.y + Math.sin(a) * (g.r + 60); } return false; } return true; };
// nói chuyện với NPC: nhiệm vụ chính trước, rồi cửa hàng / lời thoại thường
globalThis.__olTalk = n => { const game = G(); if (!olOn(game)) return false; if (omTalk(game, n)) return true;
  const id = n.def && n.def.id; if (id === 'tieunhi') { ui.panel = 'olshop'; ui.olShop = id; return true; }
  if (npcMenu(game, n)) return true;
  if (n.def && n.def.talk && DIALOGUE[n.def.talk]) { startDialog(DIALOGUE[n.def.talk]); return true; } return false; };

// ---------- PHÍM TẮT (bản Online thay toàn bộ phím của bản cốt truyện) ----------
// C nhân vật · I trang bị · K kỹ năng · N nhiệm vụ · M bản đồ · Esc đóng
export function olKeys(game) {
  if (game._kiep) return false;   // đang độ kiếp: không mở bảng / đổi chế độ
  if (input.hit('escape')) { if (ui.panel || ui.map) { ui.panel = null; ui.map = false; return true; } }
  const tg = id => { ui.panel = ui.panel === id ? null : id; ui.map = false; };
  if (input.hit('c')) { ui.bagTab = 'attr'; tg('olbag'); } if (input.hit('i')) { ui.bagTab = 'bag'; tg('olbag'); } if (input.hit('k')) tg('olskill'); if (input.hit('n')) tg('olmain');
  if (input.hit('v')) tg('olact'); if (input.hit('g')) tg('olgem'); if (input.hit('p')) tg('oldg'); if (input.hit('o')) tg('olgift');
  if (input.hit('l')) tg('ollevel'); if (input.hit('t')) tg('olparty'); if (input.hit('b')) tg('olclan'); if (input.hit('u')) tg('olpet'); if (input.hit('y')) tg('oltitle');
  if (input.hit('enter') && !ui.dialog && !ui.panel && globalThis.__olOpenChat) { globalThis.__olOpenChat(); return true; }
  if (input.hit('m')) { ui.map = !ui.map; ui.panel = null; }
  if (input.hit('h')) { game.state.autoFight = !game.state.autoFight; if (!game.state.autoFight) globalThis.__autoMove = null; toast(game.state.autoFight ? 'Bật tự đánh' : 'Tắt tự đánh', false); }
  return !!(ui.panel || ui.map);
}

// ---------- GIAO DIỆN ----------
function bar(ctx, x, y, w, h, k, c1, c2, label) {
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, c1); g.addColorStop(1, c2);
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x + 1, y + 1, Math.max(0, (w - 2) * Math.max(0, Math.min(1, k))), h - 2, (h - 2) / 2); ctx.fill();
  ctx.strokeStyle = 'rgba(217,181,106,0.75)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.stroke();
  if (label) text(ctx, label, x + w / 2, y + h - 3, h - 3, '#fff', { align: 'center', bold: true });
}
const skBtn = [];
// ---------- NÚT CHỨC NĂNG (thu gọn, bấm để mở lưới chức năng) ----------
const MENU = [
  ['Hành trang', 'I', '🎒', g => { ui.bagTab = 'bag'; ui.panel = 'olbag'; }], ['Nhân vật', 'C', '👤', g => { ui.bagTab = 'attr'; ui.panel = 'olbag'; }, o => o.pts > 0],
  ['Thăng cấp', 'L', '⬆', g => { ui.panel = 'ollevel'; }, o => !!globalThis.__olGiftReady && globalThis.__olGiftReady(o)], ['Kỹ năng', 'K', '✦', g => { ui.panel = 'olskill'; }, o => o.skPts > 0], ['Nhiệm vụ', 'N', '📜', g => { ui.panel = 'olmain'; }], ['Khảm ngọc', 'G', '💎', g => { ui.panel = 'olgem'; }],
  ['Hoạt động', 'V', '🏆', g => { ui.panel = 'olact'; }, o => !!globalThis.__olActHot && globalThis.__olActHot(o)], ['Phó bản', 'P', '⛩', g => { ui.panel = 'oldg'; }], ['Quà', 'O', '🎁', g => { ui.panel = 'olgift'; }, (o, g) => !!g._giftReady], ['Hồi phục', '', '⚕', g => { ui.panel = 'olvital'; }],
  ['Tổ đội', 'T', '👥', g => { ui.panel = 'olparty'; }], ['Bang hội', 'B', '🏯', g => { ui.panel = 'olclan'; }, o => !!(o.bang && o.bang.q && o.bang.q.some(q => q.have >= q.need && !q.got))], ['Linh thú', 'U', '🐾', g => { ui.panel = 'olpet'; }], ['Danh hiệu', 'Y', '🏅', g => { ui.panel = 'oltitle'; }],
  ['Trò chuyện', '↵', '💬', g => { if (globalThis.__olOpenChat) globalThis.__olOpenChat(); }], ['Duyệt chiêu', '', '📝', g => { ui.olReview = !ui.olReview; }],
  ['Test chiêu ma', '', '☠', g => { if (globalThis.__olReviewOpen) globalThis.__olReviewOpen('m'); }],
  ['Tài khoản', '', '🔑', g => { if (globalThis.__olNetOn && globalThis.__olNetOn()) return toast('Đang đăng nhập máy chủ: tài khoản lưu trên máy chủ.', false); globalThis.__olAccMenu && globalThis.__olAccMenu(); }],
  [o => o.pk ? 'PK: bật' : 'PK: tắt', '', '⚔', g => { const o = g.state.ol; if (o.lv < 10) return toast('Cấp 10 mới được bật PK.', false); o.pk = !o.pk; toast(o.pk ? 'Bật PK: đánh được người chơi khác ngoài thành (trừ tổ đội, bang hội)' : 'Tắt PK', false); }, o => !!o.pk],
  ['Tự nhặt', '', '🧲', g => { ui.panel = 'olloot'; }], [o => gfx.anim ? 'Hiệu ứng: bật' : 'Hiệu ứng: tắt', '', '✨', g => toggleFx(), o => !gfx.anim],
  ['Đột phá', '', '⚡', g => { ui.panel = 'olbreak'; }, o => !!globalThis.__olBreakReady && globalThis.__olBreakReady(o)], ['Mã quà', '', '🎟', g => { if (globalThis.__olCodeBox) globalThis.__olCodeBox(); }],
  ['Bản đồ', 'M', '🗺', g => { ui.worldSel = null; ui.panel = 'olworld'; }],
  ['Ảnh nền tải', '', '🖼', g => { openLoadImages(); }],
  [o => o.mountOn ? 'Xuống ngựa' : 'Cưỡi ngựa', '`', '🐎', g => { if (globalThis.__olToggleMount) globalThis.__olToggleMount(g); }, o => !!o.mountOn],
];
function toggleFx() { gfx.setAnim(!gfx.anim); toast(gfx.anim ? 'Đã BẬT hiệu ứng động của bản đồ' : 'Đã TẮT hiệu ứng động của bản đồ (chiêu thức vẫn giữ nguyên)', false); }
function drawOlMenu(ctx, game, o) {
  const net = !!globalThis.__olNetOn && globalThis.__olNetOn(), open = !!ui.olMenu, hotAny = MENU.some(m => m[4] && m[4](o, game));
  if (input.hit('z') && !ui.panel && !ui.dialog) ui.olMenu = !open;
  const bx = 372, by = 12, R = 26;   // nút Chức năng + Trò chuyện ở trên (dưới trái để cần điều hướng)
  // lưới chức năng
  if (open) { const cols = 6, tw = 100, th = 64, gw = cols * (tw + 6) + 10, gh = Math.ceil(MENU.length / cols) * (th + 6) + 10, gx = bx - 4, gy = by + R + 40;
    panel(ctx, gx, gy, gw, gh, { alpha: 0.94 });
    MENU.forEach(([nm, key, ic, fn, hot], i) => { const x = gx + 8 + (i % cols) * (tw + 6), y = gy + 8 + Math.floor(i / cols) * (th + 6), h = hot && hot(o, game), label = typeof nm === 'function' ? nm(o) : nm;
      const hv = input.mouse.x > x && input.mouse.x < x + tw && input.mouse.y > y && input.mouse.y < y + th;
      ctx.fillStyle = hv ? 'rgba(255,220,140,0.18)' : 'rgba(255,255,255,0.06)'; ctx.beginPath(); ctx.roundRect(x, y, tw, th, 9); ctx.fill(); if (h) { ctx.strokeStyle = '#ffcf6a'; ctx.stroke(); }
      text(ctx, ic, x + tw / 2, y + 30, 22, INK, { align: 'center' }); text(ctx, label, x + tw / 2, y + 52, 12, h ? '#ffcf6a' : INK, { align: 'center', bold: true, max: tw - 8 });
      if (key) text(ctx, key, x + tw - 7, y + 15, 10, '#ffe28a', { align: 'right', bold: true }); if (h) { ctx.fillStyle = '#ff5a4a'; ctx.beginPath(); ctx.arc(x + 9, y + 9, 4, 0, 7); ctx.fill(); }
      ui.buttons.push({ x, y, w: tw, h: th, onClick: () => { ui.olMenu = false; fn(game); } }); });
  }
  // nút tròn chức năng + trò chuyện
  const cx = bx + R, cy = by + R / 2 + 8;
  orb(ctx, cx, cy, R, open ? [210, 160, 70] : [150, 100, 40], { active: open });
  txt(ctx, open ? '✕' : '☰', cx, cy + 8, 24, '#fff6d8', { align: 'center', bold: true, stroke: 3 }); badge(ctx, cx + R * 0.7, cy - R * 0.72, 'Z');
  if (hotAny && !open) { ctx.fillStyle = '#ff4a3a'; ctx.beginPath(); ctx.arc(cx - R * 0.7, cy - R * 0.7, 6, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke(); }
  ui.buttons.push({ x: cx - R, y: cy - R, w: R * 2, h: R * 2, onClick: () => { ui.olMenu = !ui.olMenu; } });
  txt(ctx, 'Chức năng', cx, cy + R + 14, 11, '#ffe9b0', { align: 'center', bold: true, stroke: 3 });
  if (game._inst) return;   // trong phòng riêng: nhường chỗ cho bảng điểm
  { const x2 = cx + 64, y2 = cy + 4; orb(ctx, x2, y2, 22, [90, 120, 150]); txt(ctx, '💬', x2, y2 + 6, 16, '#fff', { align: 'center' });
    txt(ctx, net ? 'Trò chuyện' : 'Một mình', x2, y2 + 36, 10, net ? '#bfe3ff' : DIM, { align: 'center', bold: true, stroke: 3 });
    ui.buttons.push({ x: x2 - 22, y: y2 - 22, w: 44, h: 44, onClick: () => { if (globalThis.__olOpenChat) globalThis.__olOpenChat(); } }); }
  // về trang chủ (bấm 2 lần cho chắc, tiến trình tự lưu)
  { const x3 = cx + 118, y3 = cy + 4, ask = (game._homeAsk || 0) > performance.now(); orb(ctx, x3, y3, 22, ask ? [190, 80, 60] : [110, 90, 70], { active: ask }); txt(ctx, '⌂', x3, y3 + 8, 22, '#fff6d8', { align: 'center', bold: true, stroke: 3 });
    txt(ctx, ask ? 'Bấm lại' : 'Trang chủ', x3, y3 + 36, 10, ask ? '#ffb08a' : '#ffe9b0', { align: 'center', bold: true, stroke: 3 });
    ui.buttons.push({ x: x3 - 22, y: y3 - 22, w: 44, h: 44, onClick: () => { if ((game._homeAsk || 0) > performance.now()) { game._homeAsk = 0; if (globalThis.__olNetLeave) globalThis.__olNetLeave(); game.goHome(); } else { game._homeAsk = performance.now() + 2500; toast('Bấm lần nữa để về trang chủ (tiến trình đã tự lưu)', false); } } }); }
  // bản đồ thế giới
  { const x4 = cx + 172, y4 = cy + 4; orb(ctx, x4, y4, 22, [70, 130, 90], { active: ui.panel === 'olworld' }); txt(ctx, '🗺', x4, y4 + 7, 18, '#fff', { align: 'center' });
    txt(ctx, 'Bản đồ', x4, y4 + 36, 10, '#ffe9b0', { align: 'center', bold: true, stroke: 3 });
    ui.buttons.push({ x: x4 - 22, y: y4 - 22, w: 44, h: 44, onClick: () => { ui.olMenu = false; ui.worldSel = null; ui.panel = ui.panel === 'olworld' ? null : 'olworld'; } }); }
  // hoạt động: Đăng Tiên Lộ, phó bản tổ đội, luận võ, bang chiến
  { const x5 = cx + 226, y5 = cy + 4; orb(ctx, x5, y5, 22, [190, 90, 50], { active: ui.panel === 'olact' }); txt(ctx, '🏆', x5, y5 + 7, 18, '#fff', { align: 'center' });
    if (globalThis.__olActHot && globalThis.__olActHot(o)) { ctx.fillStyle = '#ff4a3a'; ctx.beginPath(); ctx.arc(x5 + 16, y5 - 16, 5, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2; ctx.stroke(); }
    txt(ctx, 'Hoạt động', x5, y5 + 36, 10, '#ffe9b0', { align: 'center', bold: true, stroke: 3 });
    ui.buttons.push({ x: x5 - 22, y: y5 - 22, w: 44, h: 44, onClick: () => { ui.olMenu = false; ui.panel = 'olact'; } }); }
}
export function drawOnlineHud(ctx, game) {
  if (!olOn(game) || game.mode !== 'play' || game.cutscene) return;
  const st = game.state, o = olState(st), p = game.player, C = OL_CLASSES[o.cls];
  hudPlayer(ctx, game, o, p, C);
  hudBuffs(ctx, game, o, p, 22, 130);
  if (!game._inst) drawOmTracker(ctx, game, 10, 156);
  hudMap(ctx, game, o, st);
  hudTarget(ctx, game);
  drawDgHud(ctx, game); drawInstHud(ctx, game);
  drawOlMenu(ctx, game, o);
  hudSkills(ctx, game, o, p, C); hudBossList(ctx, game);
  if (ui.olReview && globalThis.__olReviewDraw) globalThis.__olReviewDraw(ctx, game);
  // đan dược giữa dưới
  potSlot(ctx, game, W / 2 - 58, H - 46, 'hp', 'Q'); potSlot(ctx, game, W / 2, H - 46, 'mp', 'F'); potSlot(ctx, game, W / 2 + 58, H - 46, 'tl', 'R');
  hudExp(ctx, o);
  drawVitalHud(ctx, game, 0, 0, true);
  if (game._ol && game._ol.nearBoard) txt(ctx, 'E · Xem Bảng nhiệm vụ ngày', W / 2, H - 92, 18, '#ffe28a', { align: 'center', bold: true, stroke: 4 });
}
// ---- khung nhân vật (trái trên) ----
function hudPlayer(ctx, game, o, p, C) {
  const x = 10, y = 10, w = 350, h = 104; panel(ctx, x, y, w, h);
  const cx = x + 50, cy = y + 50, g = ctx.createRadialGradient(cx, cy, 6, cx, cy, 46); g.addColorStop(0, rgb(C.col, 0.35)); g.addColorStop(1, rgb(C.col, 0));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 46, 0, 7); ctx.fill();
  portrait(ctx, o.cls, cx, cy + 2, 82, 'diamond_ink');
  // huy hiệu cấp
  const lx = x + 18, ly = y + h - 18; const lg = ctx.createRadialGradient(lx - 4, ly - 4, 1, lx, ly, 16); lg.addColorStop(0, '#fff0b8'); lg.addColorStop(1, '#b07a24');
  ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, ly, 15, 0, 7); ctx.fill(); ctx.strokeStyle = '#3a2208'; ctx.lineWidth = 2; ctx.stroke();
  txt(ctx, String(o.lv), lx, ly + 5, 14, '#2a1406', { align: 'center', bold: true });
  txt(ctx, C.who, x + 102, y + 28, 16, rgb(C.col), { bold: true, max: 150 }); txt(ctx, C.name, x + w - 12, y + 28, 12, DIM, { align: 'right' });
  txt(ctx, olTitle(o.lv), x + 102, y + 45, 12, '#e6c2ff', { max: 220 });
  const t = p._hudT = p._hudT || { hp: 1, mp: 1 }, kh = p.hp / p.maxHp, km = p.qi / p.maxQi;
  t.hp = Math.max(kh, t.hp - 0.004); t.mp = Math.max(km, t.mp - 0.006);
  gbar(ctx, x + 102, y + 52, w - 114, 18, kh, '#ff8a76', '#9c1e18', `${fmt(p.hp)} / ${fmt(p.maxHp)}`, t.hp);
  gbar(ctx, x + 102, y + 74, w - 114, 13, km, '#8cc4ff', '#1f4592', `${fmt(p.qi)} / ${fmt(p.maxQi)}`, t.mp);
  const need = olExpNeed(o.lv), ke = o.lv >= olCap(o) ? Math.min(1, o.exp / need) : o.exp / need;
  gbar(ctx, x + 102, y + 91, w - 114, 5, ke, '#ffe9a0', '#c8902a');
}
// ---- trạng thái / bùa lợi dưới khung nhân vật ----
function hudBuffs(ctx, game, o, p, x, y) {
  const v = p._v || {}, safe = OL_SAFE[game.scene.id], chips = [];
  chips.push(v.sit ? ['☯', '#bfe3ff', 'Đả tọa'] : safe ? ['☘', '#9fe68a', 'Thành'] : (v.ct ?? 99) < OL_VITAL.outT ? ['⚔', '#ff8a7a', 'Chiến'] : ['☯', '#d8f0c0', 'Nghỉ']);
  if (v.hot && v.hot.hp) chips.push(['♥', '#7dff9a', (v.hot.hp.n * 0.5).toFixed(0) + 's']);
  if (v.hot && v.hot.mp) chips.push(['◆', '#8fd0ff', (v.hot.mp.n * 0.5).toFixed(0) + 's']);
  if ((p.cd.pot_tl || 0) > 0) chips.push(['✿', '#e8dcc0', Math.ceil(p.cd.pot_tl) + 's']);
  if (o.dblMs > 0) chips.push(['×2', '#ffd76a', Math.ceil(o.dblMs / 60000) + 'p']);
  if (o.khu === 2) chips.push(['K2', '#9ff4ff', Math.ceil((o.k2Ms || 0) / 60000) + 'p']);
  if (p.olBuf) chips.push(['⛨', '#ffe08a', Math.ceil(p.olBuf.t) + 's']);
  if (p.olPB) chips.push(['✧', '#bfe8ff', Math.ceil(p.olPB.t) + 's']);
  if (o.pk) chips.push(['☠', '#ff5a4a', 'PK']);
  if (o.mountOn) chips.push(['🐎', '#d9c7a0', '']);
  chips.forEach(([g, c, s], i) => chip(ctx, x + i * 34, y, g, c, s));
}
// ---- bản đồ nhỏ + nút treo máy + bạc (phải trên) ----
function hudMap(ctx, game, o, st) {
  const sc = game.scene, mm = sc.mini, p = game.player, w = 232, x = W - w - 10, y = 10, mw = w - 16, mh = 132; panel(ctx, x, y, w, mh + 54);
  if (mm) { ctx.save(); ctx.beginPath(); ctx.roundRect(x + 8, y + 8, mw, mh, 6); ctx.clip(); ctx.drawImage(mm, x + 8, y + 8, mw, mh);
    const X = v => x + 8 + v / sc.def.w * mw, Y = v => y + 8 + v / sc.def.h * mh;
    for (const e of game.enemies) if (!e.dead && e.group === 'ol') { ctx.fillStyle = e.olKind === 'boss' ? '#ff3030' : e.olKind === 'elite' ? '#ffb040' : 'rgba(255,140,110,0.9)'; const r = e.olKind === 'boss' ? 4 : 2; ctx.fillRect(X(e.x) - r / 2, Y(e.y) - r / 2, r, r); }
    const dot = (q, c, r = 3) => { ctx.fillStyle = '#120a06'; ctx.beginPath(); ctx.arc(X(q.x), Y(q.y), r + 1, 0, 7); ctx.fill(); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(X(q.x), Y(q.y), r, 0, 7); ctx.fill(); };   // đạo hữu, đồng đội, đối thủ do máy điều khiển, linh kỳ
    for (const q of globalThis.__olBotActors()) dot(q, '#cfe6ff', 2); for (const q of game.allies) if (q.isHero && !q.dead) dot(q, '#7fe08a'); for (const q of game.enemies) if (q.isHero && !q.dead) dot(q, '#ff6a5a'); for (const q of globalThis.__olInstActors()) if (q.own != null) dot(q, q.own > 0 ? '#5aa0ff' : q.own < 0 ? '#ff5a3a' : '#f3ead0', 5);
    for (const g of sc.def.portals || []) { const bx = X(g.x), by = Y(g.y);
      if (/_boss$/.test(g.to || '')) { ctx.fillStyle = '#ff2a2a'; ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(bx, by - 7); ctx.lineTo(bx + 6, by + 4); ctx.lineTo(bx - 6, by + 4); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      else { ctx.fillStyle = '#9fe6ff'; ctx.beginPath(); ctx.arc(bx, by, 3, 0, 7); ctx.fill(); } }
    if (sc._stele && !game._inst) { const bx = X(sc._stele.x), by = Y(sc._stele.y);   // bia đá đổi khu: tấm bia vàng viền tối + chữ ⇄
      ctx.fillStyle = '#ffd34a'; ctx.strokeStyle = '#3a2400'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(bx - 5, by - 8, 10, 13, [5, 5, 1, 1]); ctx.fill(); ctx.stroke();
      txt(ctx, '⇄ khu', bx, by - 11, 10, '#ffe9a0', { align: 'center', bold: true, stroke: 3 }); }
    for (const n of game.npcs || []) { const mk = omMarker(game, n); ctx.fillStyle = mk ? '#ffe14a' : 'rgba(255,255,255,0.55)'; ctx.fillRect(X(n.x) - (mk ? 3 : 1.5), Y(n.y) - (mk ? 3 : 1.5), mk ? 6 : 3, mk ? 6 : 3); }
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), 4, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
  ctx.strokeStyle = 'rgba(217,181,106,0.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(x + 8, y + 8, mw, mh, 6); ctx.stroke();
  const room = olRoom(sc.id), m = OL_MAPS[olBase(sc.id)], net = !!globalThis.__olNetOn && globalThis.__olNetOn();
  txt(ctx, sc.def.name, x + w / 2, y + mh + 28, 14, GOLD, { align: 'center', bold: true, max: w - 20 });
  txt(ctx, game._inst ? 'Phòng riêng của hoạt động' : room ? `Phòng boss · cấp ${m.boss[2]}` : m ? `Quái cấp ${m.lv[0]}–${m.lv[1]}` : OL_SAFE[sc.id] ? 'Vùng an toàn' : '', x + w / 2, y + mh + 44, 11, m ? '#ffcf9a' : '#9fe68a', { align: 'center' });
  ctx.fillStyle = net ? '#6fe07a' : '#8a7a66'; ctx.beginPath(); ctx.arc(x + 16, y + mh + 24, 4, 0, 7); ctx.fill();
  // ba nút tròn: tự đánh · tự chiêu · thuốc
  const by = y + mh + 86, T = [['⚔', 'Tự đánh', 'H', !!st.autoFight, () => { st.autoFight = !st.autoFight; if (!st.autoFight) globalThis.__autoMove = null; }],
    ['✦', 'Tự chiêu', '', !!o.auto.skill, () => { o.auto.skill = !o.auto.skill; }],
    ['⚕', o.auto.pot ? `Thuốc ${Math.round(o.auto.hpAt * 100)}%` : 'Thuốc tắt', '', !!o.auto.pot, () => { ui.panel = 'olvital'; }],
    ['🧲', 'Tự nhặt', '', !!lootCfg(st).on, () => { ui.panel = 'olloot'; }]];
  T.forEach(([g, nm, key, on, fn], i) => { const cx = x + 34 + i * 62; orb(ctx, cx, by, 23, on ? [200, 150, 60] : [70, 58, 48], { active: on });
    txt(ctx, g, cx, by + 7, 20, on ? '#fff6d0' : '#cdbfa6', { align: 'center', bold: true }); txt(ctx, nm, cx, by + 40, 11, on ? '#ffe28a' : DIM, { align: 'center', bold: true, stroke: 3 });
    if (key) badge(ctx, cx + 18, by - 18, key); ui.buttons.push({ x: cx - 26, y: by - 26, w: 52, h: 52, onClick: fn }); });
  // nút bật / tắt hiệu ứng động (dưới nút Tự nhặt)
  { const cx = x + 34 + 3 * 62, cy = by + 68, on = gfx.anim; orb(ctx, cx, cy, 19, on ? [200, 150, 60] : [70, 58, 48], { active: on });
    txt(ctx, '✨', cx, cy + 6, 16, on ? '#fff6d0' : '#8a7a68', { align: 'center', bold: true }); if (!on) { ctx.strokeStyle = '#ff8a70'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 11, cy + 11); ctx.lineTo(cx + 11, cy - 11); ctx.stroke(); }
    txt(ctx, 'Hiệu ứng', cx, cy + 33, 11, on ? '#ffe28a' : DIM, { align: 'center', bold: true, stroke: 3 });
    ui.buttons.push({ x: cx - 24, y: cy - 22, w: 48, h: 56, onClick: toggleFx }); }
  // chọn khu (góc dưới phải bản đồ nhỏ)
  if (!game._dg && !game._inst) { const k = o.khu || 1, kx = x + w - 78, ky = y + mh - 16; ctx.fillStyle = k === 2 ? 'rgba(120,80,10,0.92)' : 'rgba(20,14,8,0.85)'; ctx.beginPath(); ctx.roundRect(kx, ky, 66, 20, 10); ctx.fill();
    ctx.strokeStyle = k === 2 ? '#ffd76a' : GOLD; ctx.lineWidth = 1; ctx.stroke(); txt(ctx, `Khu ${k}`, kx + 33, ky + 14, 11, k === 2 ? '#ffe9a0' : INK, { align: 'center', bold: true });
    ui.buttons.push({ x: kx, y: ky, w: 66, h: 20, onClick: () => toast('Đến Bia Đá Phân Khu (gần lối vào bản đồ) để đổi khu.', false) }); }
}
// ---- khung mục tiêu (giữa trên): con quái vừa đánh ----
function hudTarget(ctx, game) {
  const p = game.player, e = p && p._olTgt; if (!e || e.dead || !game.enemies.includes(e) || performance.now() - (p._olTgtT || 0) > 8000) return; const I = game._inst; if (I && (I.kind === 'duel' || e === I.boss)) return;
  const w = 320, x = W / 2 - w / 2, y = I ? I.kind === 'war' ? 104 : I.boss && !I.boss.dead ? 128 : 74 : game._dg ? 70 : 12, boss = e.olKind === 'boss', el = e.olKind === 'elite';
  panel(ctx, x, y, w, 48, { col: boss ? '#ff6a5a' : el ? '#ffb040' : undefined });
  txt(ctx, (e.olName || (e.d && e.d.name) || 'Quái').replace(/ · Cấp \d+$/, ''), x + 14, y + 20, 14, boss ? '#ff9a8a' : el ? '#ffcf8a' : INK, { bold: true, max: 190 });
  txt(ctx, `${boss ? 'BOSS · ' : el ? 'Tinh anh · ' : ''}Cấp ${e.olLv}`, x + w - 14, y + 20, 12, boss ? '#ff9a8a' : DIM, { align: 'right', bold: boss });
  const t = e._hudT = Math.max(e.hp / e.maxHp, (e._hudT ?? 1) - 0.006);
  gbar(ctx, x + 12, y + 28, w - 24, 12, e.hp / e.maxHp, '#ff7a5a', '#8a1a12', `${fmt(e.hp)} / ${fmt(e.maxHp)}`, t);
}
// ---- vòng kỹ năng (phải dưới) ----
const SK_POS = [[100, 180], [100, 210], [100, 240], [100, 270], [178, 192], [178, 220], [178, 248], [178, 276]];
function hudSkills(ctx, game, o, p, C) {
  skBtn.length = 0; const cx0 = W - 82, cy0 = H - 96;
  // đánh thường
  orb(ctx, cx0, cy0, 46, C.col); txt(ctx, 'J', cx0, cy0 + 2, 26, '#fff', { align: 'center', bold: true, stroke: 4 }); txt(ctx, 'Đánh', cx0, cy0 + 22, 11, '#ffe9b0', { align: 'center', bold: true, stroke: 3 });
  ui.buttons.push({ x: cx0 - 46, y: cy0 - 46, w: 92, h: 92, onClick: () => { input.pressed.add('j'); } });
  // né
  { const dx = cx0 - 92, dy = cy0 + 56, cd = Math.max(0, p.cd.dodge || 0); orb(ctx, dx, dy, 19, [120, 150, 170]); cdSweep(ctx, dx, dy, 16, cd / 1.6);
    txt(ctx, 'Né', dx, dy + 5, 13, '#fff', { align: 'center', bold: true, stroke: 3 }); badge(ctx, dx - 15, dy - 15, 'Space', undefined, undefined, 8);
    ui.buttons.push({ x: dx - 22, y: dy - 22, w: 44, h: 44, onClick: () => { input.pressed.add(' '); } }); }
  let tip = null;
  const S1 = olStats(game.state, p);
  olSkills(o).forEach((s, i) => { const [r, an] = SK_POS[i], a = an * Math.PI / 180, x = cx0 + Math.cos(a) * r, y = cy0 + Math.sin(a) * r, lv = o.sk[i] || 0, R = 29;
    const cd = Math.max(0, p.cd['sk' + i] || 0), cdm = s.cd * (1 - 0.02 * (Math.max(1, skLvOf(s, lv, S1)) - 1)) * (1 - S1.cdr), lowMp = lv && p.qi < s.mp;
    orb(ctx, x, y, R, lv ? C.col : [70, 62, 56], { dim: !lv }); const hasIc = s.t === 'pbuff' ? (txt(ctx, '✧', x, y + 8, 22, lv ? '#fff' : '#9a8a78', { align: 'center', bold: true }), true) : skIcon(ctx, o.cls, i, x, y, R - 3, !lv, s.oart && s.art);
    if (lv) { cdSweep(ctx, x, y, R - 3, cd / cdm);
      if (cd > 0.05) txt(ctx, cd >= 1 ? String(Math.ceil(cd)) : cd.toFixed(1), x, y + 6, 17, '#fff', { align: 'center', bold: true, stroke: 3 });
      else if (!hasIc) txt(ctx, s.name.split(' ')[0], x, y + 5, 13, '#fff', { align: 'center', bold: true, stroke: 3, max: R * 1.7 });
      if (lowMp) { ctx.fillStyle = 'rgba(40,80,200,0.38)'; ctx.beginPath(); ctx.arc(x, y, R - 3, 0, 7); ctx.fill(); }
      badge(ctx, x + R * 0.62, y + R * 0.7, String(lv), '#fff', 'rgba(30,20,10,0.92)', 9); }
    else { txt(ctx, '🔒', x, y + 2, 13, '#cdbfa6', { align: 'center' }); txt(ctx, o.lv < s.lv ? `Cấp ${s.lv}` : 'Học (K)', x, y + 16, 9, '#e8dcc0', { align: 'center', bold: true, stroke: 2 }); }
    badge(ctx, x - R * 0.66, y - R * 0.66, String(i + 1));
    ui.buttons.push({ x: x - R, y: y - R, w: R * 2, h: R * 2, onClick: () => olCast(game, i) });
    if (Math.hypot(input.mouse.x - x, input.mouse.y - y) < R && performance.now() - input.mouse.moved < 4000) tip = { s, lv, x, y, i }; });
  if (tip) { const { s, lv } = tip, k = skK(s, Math.max(1, skLvOf(s, lv, S1))), w = 270, tx = W - w - 12, ty = H - 418;
    panel(ctx, tx, ty, w, 98, { r: 10 });
    txt(ctx, `${s.name}`, tx + 12, ty + 22, 15, rgb(C.col), { bold: true }); txt(ctx, lv ? `Cấp ${lv}/${OL_SKMAX}` : `Mở ở cấp ${s.lv}`, tx + w - 12, ty + 22, 11, '#ffe28a', { align: 'right' });
    txt(ctx, s.desc, tx + 12, ty + 44, 11, INK, { max: w - 24 });
    txt(ctx, `${!NODMG.has(s.t) ? Math.round(k * 100) + '% công · ' : ''}${s.mp} chân khí · hồi ${s.cd}s`, tx + 12, ty + 66, 11, DIM, { max: w - 24 });
    txt(ctx, `Phím ${tip.i + 1}`, tx + 12, ty + 86, 10, '#ffe9b0'); }
}
// ---- thanh kinh nghiệm đáy màn hình ----
function hudExp(ctx, o) {
  const need = olExpNeed(o.lv), k = Math.min(1, o.exp / need), h = 12, y = H - h;
  ctx.fillStyle = 'rgba(8,5,3,0.85)'; ctx.fillRect(0, y, W, h);
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#fff0b0'); g.addColorStop(1, '#c88a24'); ctx.fillStyle = g; ctx.fillRect(0, y + 2, W * k, h - 3);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; for (let i = 1; i < 10; i++) ctx.fillRect(W * i / 10, y + 2, 1, h - 3);
  ctx.fillStyle = 'rgba(217,181,106,0.8)'; ctx.fillRect(0, y, W, 1);
  txt(ctx, o.lv >= OL_MAXLV ? `Cấp ${o.lv} · tối đa` : o.lv >= olCap(o) && o.exp >= need ? `Cấp ${o.lv} · đầy kinh nghiệm — mở Đột phá để độ kiếp` : `Cấp ${o.lv} · ${fmt(o.exp)} / ${fmt(need)} · ${(k * 100).toFixed(1)}%${o.dblMs > 0 ? ' · ×2' : ''}`, W / 2, y + 10, 10, '#2a1406', { align: 'center', bold: true });
}
function roundBtn(ctx, x, y, r, key, label, col, cdK, fn, dim) {
  ctx.save(); ctx.globalAlpha = dim ? 0.55 : 1;
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 2, x, y, r); g.addColorStop(0, rgb(col, 0.9)); g.addColorStop(1, 'rgba(30,18,12,0.92)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
  if (cdK > 0) { ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * cdK); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  text(ctx, key, x, y + 4, r > 36 ? 20 : 15, '#fff', { align: 'center', bold: true });
  text(ctx, label, x, y + r + 12, 10, INK, { align: 'center', max: r * 2.6 });
  ui.buttons.push({ x: x - r, y: y - r, w: r * 2, h: r * 2, onClick: fn });
}
function potBtn(ctx, x, y, key, n, ic, fn) {
  const im = assets.img.ui_dan; ctx.fillStyle = 'rgba(12,8,6,0.75)'; ctx.beginPath(); ctx.roundRect(x - 22, y - 22, 44, 44, 8); ctx.fill(); ctx.strokeStyle = GOLD; ctx.stroke();
  if (im) ctx.drawImage(im, ic * 128, 0, 128, 128, x - 20, y - 20, 40, 40);
  text(ctx, String(n), x + 20, y + 19, 12, '#fff', { align: 'right', bold: true }); text(ctx, key, x - 19, y - 8, 11, '#ffe28a', { bold: true });
  ui.buttons.push({ x: x - 22, y: y - 22, w: 44, h: 44, onClick: fn });
}
// nhãn quái và dấu nhiệm vụ trên đầu NPC
export function olLabel(e) { return e.olName || (e.d && e.d.name) || ''; }

// ---------- BẢNG NHÂN VẬT (C) ----------
function frame(ctx, title, w = 900, h = 560) {
  const x = W / 2 - w / 2, y = H / 2 - h / 2 - 10;
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(24,16,10,0.97)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, title, x + w / 2, y + 36, 24, GOLD, { align: 'center', bold: true });
  button(ctx, '✕', x + w - 46, y + 12, 34, 30, () => { ui.panel = null; }, { size: 14 });
  return [x, y, w, h];
}
export function drawOlChar(ctx, game) {
  const st = game.state, o = olState(st), C = OL_CLASSES[o.cls], p = game.player, S = olStats(st, p);
  const [x, y] = frame(ctx, 'Nhân Vật');
  portrait(ctx, o.cls, x + 100, y + 140, 130, 'diamond_ink');
  text(ctx, `${C.who}`, x + 190, y + 100, 22, rgb(C.col), { bold: true }); text(ctx, `Hệ ${C.name} · ${C.role}`, x + 190, y + 124, 14, INK);
  text(ctx, `Cấp ${o.lv} · ${olTitle(o.lv)}`, x + 190, y + 148, 15, '#ffe28a', { bold: true });
  text(ctx, `Kinh nghiệm ${fmt(o.exp)} / ${fmt(olExpNeed(o.lv))} · Bạc ${fmt(o.gold)} · đã hạ ${o.kills} quái`, x + 190, y + 170, 12, DIM, { max: 260 });
  const rows = [['Công lực', S.atk], ['Phòng thủ', S.def], ['Khí huyết', S.hp], ['Chân khí', S.mp], ['Chí mạng', S.crit + '%'], ['Né tránh', S.dodge + '%'], ['Xuyên giáp · phản đòn', `${S.pen}% · ${Math.round(S.counter * 10) / 10}%`], ['Tốc chạy', Math.round(S.spd)], ['Hồi khí huyết · chân khí', `${Math.round(S.hpReg)} · ${Math.round(S.mpReg)} /5 giây`], ['Hút máu · hút chân khí', `${(S.ls * 100).toFixed(1)}% · ${(S.ms * 100).toFixed(1)}%`]];
  rows.forEach(([a, b], i) => { const yy = y + 222 + i * 30; ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.07)'; ctx.fillRect(x + 30, yy - 19, 380, 28); text(ctx, a, x + 44, yy, 15, DIM); text(ctx, String(b), x + 396, yy, 15, INK, { align: 'right', bold: true }); });
  // tiềm năng
  const rx = x + 470; let ry = y + 100;
  text(ctx, `Điểm tiềm năng: ${o.pts}`, rx, ry, 18, o.pts ? '#ffe28a' : INK, { bold: true }); ry += 16;
  for (const a of OL_ATTR) {
    const v = (o.attr[a.id] || 0) + (C.base[a.id] || 0), main = a.id === olBrMain(o, C);
    ctx.fillStyle = main ? 'rgba(255,220,140,0.09)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(rx - 8, ry, 410, 74, 8); ctx.fill();
    text(ctx, a.name + (main ? ' · chủ' : ''), rx + 4, ry + 26, 17, a.col, { bold: true }); text(ctx, String(v), rx + 196, ry + 26, 19, INK, { bold: true, align: 'right' });
    text(ctx, a.desc, rx + 4, ry + 52, 11, DIM, { max: 240 });
    button(ctx, '+1', rx + 254, ry + 10, 42, 30, () => addAttr(game, a.id, 1), { size: 13, primary: o.pts > 0 });
    button(ctx, '+5', rx + 300, ry + 10, 42, 30, () => addAttr(game, a.id, 5), { size: 13, primary: o.pts >= 5 });
    button(ctx, 'Hết', rx + 346, ry + 10, 48, 30, () => addAttr(game, a.id, o.pts), { size: 12 });
    ry += 84;
  }
  text(ctx, `${OL_BRANCH[olBranch(o)].name} · công lực theo ${OL_ATTR.find(a => a.id === olBrMain(o, C)).name}. Mỗi cấp +${OL_RULE.ptsLv} điểm tiềm năng.`, rx, ry + 16, 12, DIM, { max: 410 });
  button(ctx, o.br ? `${OL_BRANCH[o.br].name}: ${OL_BRNAME[o.cls][o.br]} · đổi` : (o.lv >= OL_BRLV ? '★ Chọn Chính đạo / Ma đạo' : `Chọn đạo ở cấp ${OL_BRLV}`), x + 190, y + 182, 230, 30, () => { ui.panel = 'olbranch'; }, { size: 12, primary: !o.br && o.lv >= OL_BRLV });
}
// ---------- BẢNG KỸ NĂNG (K): sơ đồ kinh mạch nửa đen nửa trắng, huyệt đạo là ô chiêu / tâm pháp ----------
const NODE_LB = [[-1, 0, 'right'], [1, 0, 'left'], [0, -1, 'center'], [0, -1, 'center'], [1, 0, 'left'], [-1, 0, 'right'], [1, 0, 'left'], [1, 0, 'left'], [1, 0, 'left'], [-1, 0, 'right'], [1, 0, 'left']];
export function drawOlSkill(ctx, game) {
  const st = game.state, o = olState(st), C = OL_CLASSES[o.cls], SKL = olSkills(o), PAS = olPas(o), S2 = olStats(game.state, game.player);
  const [x, y, w, h] = frame(ctx, `Kỹ Năng · ${C.name} · ${OL_BRNAME[o.cls] ? OL_BRNAME[o.cls][olBranch(o)] : ''}${o.br ? '' : ' (tạm)'}`, 1240, 704);
  if (ui.skSel == null || !(ui.skSel < SKL.length + PAS.length)) ui.skSel = 0;
  const now = performance.now() / 1000, bx = x + 16, by = y + 52;
  const info = k => { const act = k < SKL.length, i = act ? k : k - SKL.length, s = act ? SKL[i] : PAS[i], lv = (act ? o.sk[i] : o.pas[i]) || 0, n = lv + 1;
    const need = act ? olSkNeed(s, n) : olPasNeed(s, n), cost = act ? olSkGold(s, n) : olSkGold(s, n) * 2;
    return { act, i, s, lv, n, need, cost, can: lv < OL_SKMAX && o.lv >= need && o.skPts > 0 && o.gold >= cost }; };
  const icon = (I, cx, cy, r) => {
    if (I.act) { if (I.s.t === 'pbuff') { ctx.fillStyle = '#120d18'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); text(ctx, '✧', cx, cy + r * 0.5, Math.round(r * 1.5), I.lv ? rgb(C.col) : '#8a8278', { align: 'center', bold: true }); }
      else if (!skIcon(ctx, o.cls, I.i, cx, cy, r, !I.lv, I.s.oart && I.s.art)) text(ctx, String(I.i + 1), cx, cy + 7, 20, I.lv ? '#ffe7a8' : '#8a8278', { align: 'center', bold: true }); }
    else if (!skIcon(ctx, o.cls, 7 + I.i, cx, cy, r, !I.lv)) text(ctx, '☯', cx, cy + r * 0.45, Math.round(r * 1.4), I.lv ? rgb(C.col) : '#8a8278', { align: 'center' });
  };
  const nodes = [...SKL.map((s, i) => SK_NODES[i]), ...PAS.map((p, i) => PAS_NODES[i])];
  // thân người + khí chạy theo các huyệt đã luyện
  drawBody(ctx, bx, by, nodes.map((nd, k) => { const I = info(k); return I.lv ? [I.act ? SK_PATH[I.i] : PAS_PATH[I.i], I.act ? C.col : [150, 220, 255]] : null; }).filter(Boolean), now);
  nodes.forEach(([nx, ny, acu], k) => {
    const I = info(k), dia = !I.act, r = dia ? 23 : k === 7 ? 31 : 27, cx = bx + BODY_W / 2 + nx, cy = by + ny, [lx, ly, al] = NODE_LB[k];
    const off = r + (dia ? 12 : 10);
    bodyNode(ctx, cx, cy, r, { side: Math.sign(nx), lv: I.lv, max: OL_SKMAX, can: I.can, locked: !I.lv && o.lv < I.s.lv, need: I.s.lv, sel: ui.skSel === k, dia, now, col: C.col,
      label: [acu, lx * off, ly ? -(r + 9) : 4, al], icon: rr => icon(I, cx, cy, rr) });
    if (I.act) badge(ctx, cx - r * 0.78, cy - r * 0.78, String(I.i + 1));
    ui.buttons.push({ x: cx - r - 5, y: cy - r - 5, w: (r + 5) * 2, h: (r + 5) * 2, onClick: () => { ui.skSel = k; } });
  });
  text(ctx, '● Chiêu   ◆ Tâm pháp', bx + 6, y + h - 16, 12, DIM);
  // ===== thẻ chi tiết =====
  const px = x + 636, pw = x + w - 18 - px;
  ctx.fillStyle = 'rgba(255,255,255,0.04)'; ctx.beginPath(); ctx.roundRect(px - 8, y + 56, pw + 12, h - 68, 12); ctx.fill(); ctx.strokeStyle = 'rgba(217,181,106,0.35)'; ctx.lineWidth = 1; ctx.stroke();
  text(ctx, `Điểm kỹ năng: ${o.skPts}`, px + 6, y + 82, 18, o.skPts ? '#ffe28a' : INK, { bold: true });
  text(ctx, `Bạc ${fmt(o.gold)}`, px + 210, y + 82, 14, '#ffd76a', { bold: true });
  const reset = () => { const cost = 150 * o.lv, back = o.sk.reduce((a, v) => a + v, 0) - 1 + o.pas.reduce((a, v) => a + v, 0);
    if (back <= 0) return toast('Chưa cộng điểm nào.', false); if (o.gold < cost) return toast(`Tẩy điểm kỹ năng cần ${cost} bạc.`, false);
    o.gold -= cost; o.skPts += back; o.sk = o.sk.map((_, i) => i === 0 ? 1 : 0); o.pas = o.pas.map(() => 0); olRefresh(game); save(st); toast(`Đã tẩy điểm: hoàn ${back} điểm kỹ năng (−${cost} bạc)`, true); };
  button(ctx, `Tẩy điểm · ${fmt(150 * o.lv)} bạc`, px + pw - 172, y + 64, 168, 28, reset, { size: 12 });
  const I = info(ui.skSel), s = I.s, lv = I.lv, L = I.act ? Math.max(1, skLvOf(s, lv, S2)) : lv, acu = nodes[ui.skSel][2];
  let yy = y + 122;
  text(ctx, s.name, px + 6, yy, 22, rgb(C.col), { bold: true, max: pw - 190 });
  text(ctx, `Huyệt ${acu}`, px + pw - 4, yy, 14, '#ffd98a', { align: 'right', bold: true }); yy += 22;
  text(ctx, I.act ? `Chiêu ${I.i + 1} · ${TYPE_NAME[s.t] || ''}` : 'Tâm pháp · tự phát huy, không cần bấm', px + 6, yy, 12, '#c9b48a'); yy += 12;
  if (I.act) { skArt(ctx, s.art, px + 4, yy, pw - 8, 220, C.col); yy += 240; }
  else { const g = ctx.createRadialGradient(px + pw / 2, yy + 80, 6, px + pw / 2, yy + 80, 130); g.addColorStop(0, rgb(C.col, 0.35)); g.addColorStop(1, 'rgba(6,4,3,0.9)'); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(px + 4, yy, pw - 8, 160, 12); ctx.fill();
    icon(I, px + pw / 2, yy + 80, 56); yy += 180; }
  text(ctx, s.desc, px + 6, yy, 13, INK, { max: pw - 12 }); yy += 24;
  const rows = [['Cấp hiện tại', lv ? `${lv}/${OL_SKMAX}` : o.lv >= s.lv ? 'chưa học' : `mở ở cấp ${s.lv}`]];
  if (I.act) { const k = skK(s, L);
    if (!NODMG.has(s.t)) rows.push(['Sát thương · mục tiêu', `${Math.round(k * 100)}% công · ${s.m > 1 ? 'tối đa ' + s.m : '1'}`]);
    if (s.t === 'buff' || s.t === 'pbuff') { const B = buffVals(s, L); rows.push(['Tác dụng', `${buffText(B)} · ${s.dur}s`]); }
    rows.push(['Chân khí · hồi chiêu', `${s.mp} · ${(s.cd * (1 - 0.02 * (L - 1)) * (1 - S2.cdr)).toFixed(1)}s`]);
    if (OBJ_T.has(s.t)) rows.push(['Tầm', C.ranged ? `xa (${OL_RANGE.far})` : `gần (${OL_RANGE.near})`]); else if (s.r && !NODMG.has(s.t)) rows.push(['Tầm', String(Math.round(s.r * (1 + 0.02 * (L - 1))))]);
    if (lv && lv < OL_SKMAX) rows.push([`Cấp ${lv + 1}`, !NODMG.has(s.t) ? `${Math.round(skK(s, lv + 1) * 100)}% công` : 'mạnh hơn']);
  } else { const show = l => Object.entries(s.b).map(([k, v]) => `${PAS_NAME[k]} +${fmtB(k, v * l)}`).join(' · ');
    rows.push([lv ? 'Đang cộng' : 'Cấp 1', show(lv || 1)]); if (lv && lv < OL_SKMAX) rows.push([`Cấp ${lv + 1}`, show(lv + 1)]); }
  rows.forEach(([a, b], j) => { ctx.fillStyle = j % 2 ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.07)'; ctx.fillRect(px + 4, yy + j * 24 - 4, pw - 8, 22); text(ctx, a, px + 14, yy + j * 24 + 12, 12, DIM); text(ctx, b, px + pw - 14, yy + j * 24 + 12, 12, INK, { align: 'right', bold: true, max: pw - 170 }); });
  const bt = y + h - 66;
  if (lv < OL_SKMAX) { button(ctx, lv ? '⬆  Nâng cấp' : '✦  Học', px + 6, bt, 230, 44, () => I.act ? learnSk(game, I.i) : learnPas(game, I.i), { size: 17, primary: I.can });
    text(ctx, `1 điểm · ${fmt(I.cost)} bạc · cần cấp ${I.need}`, px + 250, bt + 20, 13, o.lv >= I.need ? INK : '#ff9a7a');
    text(ctx, I.act ? 'Chiêu cấp n cần nhân vật cấp (mở + n − 1).' : 'Tâm pháp cấp n cần nhân vật cấp (mở + 2(n − 1)).', px + 250, bt + 38, 11, DIM, { max: pw - 256 }); }
  else text(ctx, '★ Đã đạt cấp tối đa', px + pw / 2, bt + 28, 17, '#ffcf6a', { align: 'center', bold: true });
}
const TYPE_NAME = { bolt: 'Bay tới từng mục tiêu', hit: 'Giáng lên từng mục tiêu', pbuff: 'Hộ thể tổ đội', multi: 'Nhiều mục tiêu · vật bay', chain: 'Nảy mục tiêu · vật bay', storm: 'Mưa vật bay', pin: 'Đơn mục tiêu · vật bay', drop5: 'Diện rộng · tối đa 5 mục tiêu', proj: 'Phóng xa', cone: 'Chém quạt', nova: 'Quanh thân', strike: 'Giáng điểm', rain: 'Nhiều đợt', dash: 'Lướt chém', buff: 'Tự cường hóa', heal: 'Hồi phục' };
const PAS_NAME = { atk: 'Công lực', hp: 'Khí huyết', red: 'Giảm sát thương', crit: 'Chí mạng', critd: 'Sát thương chí mạng', dodge: 'Né tránh', spd: 'Tốc chạy', ms: 'Hút khí', qi: 'Chân khí', hpReg: 'Hồi máu/5s', mpReg: 'Hồi khí/5s', def: 'Phòng thủ', defp: 'Phòng thủ %', lost: 'Hồi máu đã mất', cdr: 'Giảm hồi chiêu', pen: 'Xuyên giáp', counter: 'Phản đòn', dmg: 'Sát thương' };
const fmtB = (k, v) => k === 'crit' ? (Math.round(v * 10) / 10) + '%' : k === 'qi' || k === 'hpReg' || k === 'mpReg' || k === 'def' ? Math.round(v) : (Math.round(v * 1000) / 10) + '%';
function learnPas(game, i) { const o = olState(game.state), ps = olPas(o)[i], n = (o.pas[i] || 0) + 1, need = olPasNeed(ps, n), cost = olSkGold(ps, n) * 2;
  if (n > OL_SKMAX) return; if (o.lv < need) return toast(`${ps.name} cấp ${n} cần nhân vật cấp ${need}.`, false);
  if (o.skPts <= 0) return toast('Hết điểm kỹ năng.', false); if (o.gold < cost) return toast(`Cần ${cost} bạc.`, false);
  o.skPts--; o.gold -= cost; o.pas[i] = n; olRefresh(game); bus.emit('sfx', 'upgrade'); save(game.state); }
// ---------- CỬA HÀNG (Thương nhân / Dược sư / Tiểu nhị) ----------
export function drawOlShop(ctx, game) {
  const st = game.state, o = olState(st), list = Object.entries(OL_ITEMS);
  const [x, y, w] = frame(ctx, ui.olShop === 'ol_duocsu' ? 'Dược Phòng' : 'Cửa Hàng', 640, 110 + list.length * 68);
  text(ctx, `Bạc: ${fmt(o.gold)}`, x + w / 2, y + 64, 16, '#ffd76a', { align: 'center', bold: true });
  list.forEach(([id, it], i) => {
    const yy = y + 80 + i * 68, im = assets.img.ui_dan, ok = o.lv >= (it.lv || 1);
    ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(x + 24, yy, w - 48, 62, 8); ctx.fill();
    if (it.glow) { const g = ctx.createRadialGradient(x + 60, yy + 31, 2, x + 60, yy + 31, 34); g.addColorStop(0, rgb(it.glow, 0.5)); g.addColorStop(1, rgb(it.glow, 0)); ctx.fillStyle = g; ctx.fillRect(x + 26, yy, 70, 62); }
    if (im) { ctx.globalAlpha = ok ? 1 : 0.45; ctx.drawImage(im, it.ic * 128, 0, 128, 128, x + 34, yy + 5, 52, 52); ctx.globalAlpha = 1; }
    text(ctx, `${it.name} · có ${o.items[id] || 0}`, x + 100, yy + 26, 16, rgb(it.col), { bold: true }); text(ctx, `${it.desc} · ${it.price} bạc${it.lv > 1 ? ` · cấp ${it.lv}` : ''}`, x + 100, yy + 47, 12, ok ? DIM : '#ff9a7a', { max: 330 });
    const buy = n => { const c = it.price * n; if (o.gold < c) { toast('Không đủ bạc.', false); return; } o.gold -= c; o.items[id] = (o.items[id] || 0) + n; bus.emit('sfx', 'ding'); save(st); };
    button(ctx, 'Mua 1', x + w - 200, yy + 15, 76, 32, () => buy(1), { size: 13 }); button(ctx, 'Mua 10', x + w - 118, yy + 15, 84, 32, () => buy(10), { size: 13, primary: o.gold >= it.price * 10 });
  });
}
// ---------- CHỌN NHÂN VẬT (tối đa 3 mỗi tài khoản) ----------
export function drawOlChars(ctx, game, chars, { acc, onPlay, onCreate, onDelete, onBack }) {
  const S = ui.olChars;
  ctx.fillStyle = '#0d0907'; ctx.fillRect(0, 0, W, H);
  const bg = assets.img.px_ol_mt_ground || assets.img.ol_mt_ground; if (bg) { ctx.globalAlpha = 0.3; ctx.drawImage(bg, 0, 0, W, H); ctx.globalAlpha = 1; }
  text(ctx, 'Chọn Nhân Vật', W / 2, 62, 32, GOLD, { align: 'center', bold: true });
  text(ctx, `${acc ? 'Tài khoản ' + acc : 'Chơi không tài khoản'} · tối đa ${chars.length} nhân vật, tiến trình mỗi nhân vật lưu riêng`, W / 2, 96, 15, DIM, { align: 'center' });
  const cw = 340, gap = 30, x0 = W / 2 - (cw * 3 + gap * 2) / 2, y0 = 128, ch = 480;
  chars.forEach((s, i) => {
    const x = x0 + i * (cw + gap), cx = x + cw / 2, o = s && s.ol, C = o && OL_CLASSES[o.cls];
    ctx.fillStyle = C ? rgb(C.col, 0.12) : 'rgba(255,255,255,0.04)'; ctx.beginPath(); ctx.roundRect(x, y0, cw, ch, 14); ctx.fill(); ctx.strokeStyle = C ? rgb(C.col, 0.8) : 'rgba(217,181,106,0.35)'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, `Nhân vật ${i + 1}`, cx, y0 + 30, 14, DIM, { align: 'center' });
    if (C) {
      portrait(ctx, o.cls, cx, y0 + 160, 180, 'diamond_ink');
      text(ctx, `${C.name} · ${C.who}`, cx, y0 + 290, 20, rgb(C.col), { align: 'center', bold: true, max: cw - 20 });
      text(ctx, `Cấp ${o.lv} · ${fmt(o.gold || 0)} bạc`, cx, y0 + 318, 15, INK, { align: 'center' });
      button(ctx, 'Vào game', x + 50, y0 + 344, cw - 100, 50, () => onPlay(i), { primary: true, size: 19 });
      const ask = S.ask === i && S.askT > performance.now();
      button(ctx, ask ? 'Bấm lần nữa để XÓA hẳn' : 'Xóa nhân vật', x + 70, y0 + 420, cw - 140, 32, () => { if (ask) { S.ask = -1; onDelete(i); } else { S.ask = i; S.askT = performance.now() + 3000; } }, { size: 13 });
    } else {
      ctx.strokeStyle = 'rgba(217,181,106,0.5)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, y0 + 160, 62, 0, 7); ctx.moveTo(cx - 28, y0 + 160); ctx.lineTo(cx + 28, y0 + 160); ctx.moveTo(cx, y0 + 132); ctx.lineTo(cx, y0 + 188); ctx.stroke();
      text(ctx, 'Ô trống', cx, y0 + 290, 18, DIM, { align: 'center' });
      button(ctx, 'Tạo nhân vật', x + 50, y0 + 344, cw - 100, 50, () => onCreate(i), { primary: true, size: 19 });
    }
  });
  button(ctx, 'Quay lại', W / 2 - 100, H - 64, 200, 44, onBack, { size: 16 });
}
// ---------- TẠO NHÂN VẬT ----------
export function drawOlCreate(ctx, game, onDone, onBack) {
  const S = ui.olCreate = ui.olCreate || { sel: 'tadiem' };
  ctx.fillStyle = '#0d0907'; ctx.fillRect(0, 0, W, H);
  const bg = assets.img.px_ol_mt_ground || assets.img.ol_mt_ground; if (bg) { ctx.globalAlpha = 0.3; ctx.drawImage(bg, 0, 0, W, H); ctx.globalAlpha = 1; }
  text(ctx, 'Tạo Nhân Vật · Bản Online', W / 2, 54, 30, GOLD, { align: 'center', bold: true });
  text(ctx, 'Chọn một trong 6 hệ. Hệ quyết định chỉ số và bộ kỹ năng; model tạm dùng nhân vật của bản cốt truyện.', W / 2, 82, 14, DIM, { align: 'center' });
  const cw = 190, gap = 12, x0 = W / 2 - (cw * 6 + gap * 5) / 2, y0 = 110, ch = 250, t = performance.now() / 1000;
  OL_CLASS_IDS.forEach((id, i) => {
    const C = OL_CLASSES[id], x = x0 + i * (cw + gap), on = S.sel === id;
    ctx.fillStyle = on ? rgb(C.col, 0.18) : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(x, y0, cw, ch, 12); ctx.fill(); ctx.strokeStyle = on ? rgb(C.col) : 'rgba(217,181,106,0.4)'; ctx.lineWidth = on ? 3 : 1; ctx.stroke();
    portrait(ctx, id, x + cw / 2, y0 + 92, 130, 'diamond_ink');
    text(ctx, C.name, x + cw / 2, y0 + 190, 20, rgb(C.col), { align: 'center', bold: true }); text(ctx, C.who, x + cw / 2, y0 + 212, 13, INK, { align: 'center' });
    text(ctx, C.role, x + cw / 2, y0 + 234, 11, DIM, { align: 'center', max: cw - 10 });
    ui.buttons.push({ x, y: y0, w: cw, h: ch, onClick: () => { S.sel = id; } });
  });
  const C = OL_CLASSES[S.sel], by = y0 + ch + 24;
  ctx.fillStyle = 'rgba(24,16,10,0.9)'; ctx.beginPath(); ctx.roundRect(W / 2 - 520, by, 1040, 200, 12); ctx.fill(); ctx.strokeStyle = GOLD; ctx.lineWidth = 1.2; ctx.stroke();
  text(ctx, `${C.name} · ${C.who}`, W / 2 - 496, by + 34, 22, rgb(C.col), { bold: true }); text(ctx, C.desc, W / 2 - 496, by + 62, 14, INK, { max: 980 });
  text(ctx, 'Kỹ năng: ' + OL_SKILLS[S.sel].map(s => `${s.name} (cấp ${s.lv})`).join(' · '), W / 2 - 496, by + 92, 13, '#ffe9b0', { max: 980 });
  const b = C.base; text(ctx, `Khởi đầu: Sức mạnh ${b.str} · Thân pháp ${b.agi} · Thể chất ${b.vit} · Tinh thần ${b.int} · ${C.ranged ? 'đánh thường tầm xa' : 'đánh thường cận chiến'}`, W / 2 - 496, by + 120, 13, DIM, { max: 980 });
  text(ctx, 'Lưu ý: bản Online là game riêng, tiến trình lưu riêng, không ảnh hưởng bản cốt truyện.', W / 2 - 496, by + 150, 12, DIM);
  button(ctx, 'Vào game', W / 2 + 20, H - 70, 220, 46, () => onDone(S.sel), { primary: true, size: 18 });
  button(ctx, 'Quay lại', W / 2 - 240, H - 70, 200, 46, onBack, { size: 16 });
}
