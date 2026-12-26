// BẢN ONLINE — game riêng kiểu Hiệp Sĩ Online (chỉ mượn model + hiệu ứng của bản cốt truyện).
// · Tạo nhân vật: chọn 1 trong 6 hệ · đánh quái lấy kinh nghiệm · lên cấp +5 tiềm năng, +1 điểm kỹ năng
// · Chỉ số, sát thương, kỹ năng, giao diện, phím tắt đều riêng: không dùng cảnh giới / công pháp / thuốc / trang bị của bản cốt truyện
// · Tên cảnh giới chỉ là danh hiệu theo cấp (Phàm thể → Hậu Thiên nhất/nhị/tam trọng)
import { audio, toggleMute } from './sfx.js?v=302278';
import { W, H, bus, input, assets, dir8, gfx, LINK } from './core.js?v=302278';
import { askBox } from './olbao.js?v=302278';
import { ENEMIES, SCENES, DIALOGUE } from './data.js?v=302278';
import { Enemy, Player } from './entities.js?v=302278';
import { addText, pfx, pfxDir, fitS, PFX, Projectile, tickStatus, isStunned, addFx, fx, STATUS } from './combat.js?v=302278';
import { ui, button, toast, note, FONT, portrait, startDialog } from './ui.js?v=302278';
import { save } from './quest.js?v=302278';
import { ogRecalc, ogState } from './olgear.js?v=302278';
import { daoOf, OL_LOAI } from './olquai.js?v=302278';
import { klHud } from './olketlieu.js?v=302278';
import { bossTick as olBossTick, bossAfter, drawBossHud, drawWbPins } from './olboss.js?v=302278';
import { wbTick } from './olbao.js?v=302278';
import { hoiSo } from './olmua.js?v=302278';
import { powerOf, calc, judge, olTaken, olMobStat, MOB_JUDGE, MOB_ARM, gapOut, gapIn, gapBig, BOSS_GAP, olLvMul, pvpK, REFLECT, CRIT_K, CAP, roleOf } from './olluat.js?v=302278';
import { oqState } from './olquest.js?v=302278';
import { omState, omTick, drawOmTracker, omMarker, omTalk, omRoute } from './olmain.js?v=302278';
import { dgTick, drawDgHud, giftTick } from './olextra.js?v=302278';
import './mapedits.js?v=302278';
import { hudLayer, hudDirty } from './nhe.js?v=302278';
import { panel, gbar, orb, cdSweep, badge, chip, txt } from './olui.js?v=302278';
import { lootTick, lootCfg } from './olloot.js?v=302278';
import { npcMenu, khuTick, skIcon, skArt, askKhu } from './olcity.js?v=302278';
import { colReset } from './olcol.js?v=302278';
import { skCast, skBuff } from './olskfx.js?v=302278';
import { dtProc, dtTake, dtDeal, dtHeal, dtTick, dtReset, dtList, dtIconOf } from './oldt.js?v=302278';
import { shot as olShot, drop as olDrop, crater as olCrater, bite as olBite, olFxUpdate, castRing as olCastRing, gfxImg, gfxAura, gfxAt, gfxStrike, artAt } from './olfx.js?v=302278';
import { navSteer, navClear, spreadPoints, navGrid } from './olnav.js?v=302278';
import { pillOf, vitalUpdate, vitalHit, usePot, autoPot, vitalRevive, potSlot, drawVitalHud, drawThien, thienToggle, thienExp } from './olvital.js?v=302278';
import { outfitTick } from './olvk.js?v=302278';
import { botTick } from './olbot.js?v=302278';
import { instTick, drawInstHud, instOver } from './olinst.js?v=302278';
import { bangTick } from './olbang.js?v=302278';
import { PNU, phuNgocSet, maExp, MA_EXP, OL_DP, OL_DP2, olDp, OL_ASC, OL_MAXLV, olCap, olBase, olRoom, olTitle, olStage, olExpNeed, OL_SKTOP, skCdK, OL_RULE, OL_ATTR, OL_CLASSES, OL_CLASS_IDS, OL_SKILLS, olSkills, OL_BUFF_CAST, OL_SKMAX, OL_RANGE, OL_BOSSMAP, OL_HOME, olHome, olSkNeed, olSkGold, OL_PASSIVES, OL_SKSET, olPas, olBranch, olBrMain, OL_BRANCH, OL_BRNAME, OL_BRLV, olPasNeed, OL_MAPS, OL_LOCKED, OL_BOSS_RESPAWN, OL_SAFE, OL_ITEMS, OL_VITAL } from './oldata.js?v=302278';
import { teleTick } from './oltele.js?v=302278';
import { cell } from './olart.js?v=302278';
import { reviveTick, rezFx } from './olsinh.js?v=302278';
import { karma, PK_RED } from './olpk.js?v=302278';
import { olSlot, ngBonus, ngTick, ngDeal, ngTake, ngShield, ngSpd, extMul, extEx, extAfter, extPre, extCast, extBuff, tlB, danOn, execAt, useQk, pvpRoom } from './olng.js?v=302278';
import { extIcon, qkSlot } from './olngui.js?v=302278';
import { ncBonus, ncTick, ncDeal, ncTake, ncCrit, ncMana, ncSoft, ncShield, ncHud } from './olnc.js?v=302278';
import { pvpGuard } from './olpvp.js?v=302278';
import { ccOf, ccMiss, ccTake, ccHit, fleeDir, ccReset, troiCast } from './olcc.js?v=302278';
import { OPET, actId, petExp, petGold } from './olpetd.js?v=302278';
import { quayTick, openQuay } from './olquay.js?v=302278';
import { phuAtk, phuTrue, phuDef, phuTake, phuVal, phuChips, phuCell, phuCast, phuMp } from './olphu.js?v=302278';
import { vlExp, vlGold, dvDeal, dvTake, dvShield, buocTick, danCon } from './oldv.js?v=302278';
import { HX } from './olx.js?v=302278';
import { pbHurt, pbTick, pbBuffed, PB_BUFF } from './olphapbao.js?v=302278';
import { hanhCua, canHanh, thuTu, HANH } from './olhanh.js?v=302278';
import { theoGhim, conGhim, ghimNut } from './olghim.js?v=302278';
import { tach } from './olngu.js?v=302278';
import { nhMa } from './olnhuom.js?v=302278';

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
  if (o.items.tienlo || (o.kho && o.kho.items && o.kho.items.tienlo)) { const k = pillOf(o.lv, 'hp'), n = (o.items.tienlo || 0) + ((o.kho && o.kho.items && o.kho.items.tienlo) || 0); delete o.items.tienlo; if (o.kho && o.kho.items) delete o.kho.items.tienlo; o.items[k] = (o.items[k] || 0) + n * 2; }   // Tiên Lộ Hoàn đã bỏ: đổi mỗi viên thành 2 Huyết Đan hợp cấp
  o.auto = o.auto || { pot: true, hpAt: 0.45, mpAt: 0.25, skill: true }; o.kills = o.kills || 0;
  if (o.dp && !o.dpPts) { o.dpPts = 1; o.pts += OL_DP.pts; } if (olDp(o) >= 2 && o.dpPts < 2) { o.dpPts = 2; o.pts += OL_DP2.pts; }   // nhân vật đã đột phá trước bản này: nhận bù điểm tiềm năng một lần
  // đổi bộ chiêu (bản gốc): hoàn điểm kỹ năng đã cộng + bạc tương ứng, chiêu đầu học sẵn
  if (o.skset === 3 && o.cls === 'tadiem') o.skset = OL_SKSET;   // bộ chiêu Tạ Diệm không đổi: giữ điểm đã cộng
  if (o.skset !== OL_SKSET) { const back = Math.max(0, o.sk.reduce((a, v) => a + (v || 0), 0) - 1); if (o.skset != null || back) { o.skPts += back; o.gold += Math.round(back * 40 * (1 + o.lv / 6)); o._skMsg = back; }
    o.sk = OL_SKILLS[o.cls].map((_, i) => i === 0 ? 1 : 0); o.skset = OL_SKSET; }
  while (o.sk.length < OL_SKILLS[o.cls].length) o.sk.push(0);
  if (o.sk.length > OL_SKILLS[o.cls].length) o.sk.length = OL_SKILLS[o.cls].length;
  o.pas = o.pas || [0, 0, 0]; while (o.pas.length < 4) o.pas.push(o.pas.length === 3 ? 1 : 0); o.lvGift = o.lvGift || {}; o.dblMs = o.dblMs || 0;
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
  const pb = pbBuffed(p) ? PB_BUFF : 0;   // pháp bảo đang hộ thể: công, thủ +30%
  return { ...a, atk: (a.atk || 0) + pb, def: f('def') + pb, crit: f('crit'), dodge: f('dodge'), counter: f('counter'), pen: f('pen'), hpP: f('hpP') }; };
const OL_SHOTCD = 0.55;   // tốc đánh khóa cứng, mọi nhân vật như nhau (đánh gần cũng mỗi đòn 0,55 giây)
const BUFF_F = [['crit', 'chí mạng'], ['pen', 'xuyên giáp'], ['counter', 'phản đòn'], ['dodge', 'né đòn'], ['hpP', 'khí huyết tối đa'], ['atk', 'công lực'], ['def', 'phòng thủ']], TILE = { def: 1, hpP: 1, atk: 1 };   // TILE: lưu dạng tỉ lệ (0,12 = 12%)
export const buffVals = (s, lv) => { const m = 1 + 0.06 * (Math.max(1, lv) - 1), B = {}; for (const f of ['crit', 'pen', 'counter', 'dodge']) if (s[f]) B[f] = Math.round(s[f] * m * 10) / 10; if (s.hpP) B.hpP = Math.round(s.hpP * m * 10) / 1000; if (s.dfp) B.def = Math.round(s.dfp * m * 10) / 1000; return B; };
export const buffText = B => BUFF_F.filter(([f]) => B[f]).map(([f, n]) => `${n} +${(TILE[f] ? Math.round(B[f] * 1000) / 10 : B[f]).toLocaleString('vi-VN')}%`).join(' · ');
export function olStats(st, p) {
  const o = olState(st), L = o.lv, B = buffs(p); let g = o.gb || {};
  const X = { ...(globalThis.__olBonus ? globalThis.__olBonus(st) : {}) }, X2 = globalThis.__olLvBonus ? globalThis.__olLvBonus(st) : {}, cb = globalThis.__olClanBonus ? globalThis.__olClanBonus() : 0;
  g = { ...g }; for (const [k, v] of Object.entries(X)) g[k] = (g[k] || 0) + v; for (const [k, v] of Object.entries(X2)) g[k] = (g[k] || 0) + v; if (o.bang && globalThis.__olBangBonus) for (const [k, v] of Object.entries(globalThis.__olBangBonus(o))) g[k] = (g[k] || 0) + v; g.atk = (g.atk || 0) + cb; g.hp = (g.hp || 0) + cb;
  // chính đạo (p) / ma đạo (m): ưu thế riêng
  const br = olBranch(o);
  if (br === 'p') { g.crit = (g.crit || 0) + 3; g.pen = (g.pen || 0) + 0.04; } else { g.qi = (g.qi || 0) + 10 + L; g.dmg = (g.dmg || 0) + 0.05; g.mpReg = (g.mpReg || 0) + 2; }
  for (const q of [ngBonus(o), ncBonus(o), ...HX.bonus.map(f => f(o))]) if (q) for (const k in q) g[k] = (g[k] || 0) + q[k];   // đan lực, bị động nghề ẩn · nền của Chu Thiên Tâm Pháp
  const S = calc(o, g, B, br, (globalThis.__olMountSpd ? globalThis.__olMountSpd(st) : 1) * ngSpd(p)); if (o.bk) for (const k of ['atk', 'hp', 'def']) S[k] = Math.round(S[k] * o.bk);
  const J = o.buon && globalThis.__olNgheCS ? globalThis.__olNgheCS(o) : null; if (J) { S.atk = Math.round(S.atk * (1 + J.atk)); S.hp = Math.round(S.hp * (1 + J.hp)); } return S;   // áo nghề: nhân sau cùng (olnghe.js) ·   // bk: đạo hữu máy được nâng cho ngang tầm người chơi (olbot.js)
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
  const draw0 = P.draw; P.draw = function (ctx, ...a) { if (this.state && this.state.online && drawThien(ctx, this)) return; const r = draw0.call(this, ctx, ...a); if (this.isPlayer && this.state && this.state.online && !this.dead && !this.hidden) for (const f of HX.over) f(ctx, this); return r; };
  // tính lại chỉ số (đổi đồ, rèn, sang bản đồ): khí huyết, chân khí đang có giữ nguyên theo phần, không bao giờ rơi về mức của bản cốt truyện
  const soul0 = P.applySoul; P.applySoul = function (soul) { const on = this.state && this.state.online && !soul, kh = on && this._olS ? Math.min(1, this.hp / (this.maxHp || 1)) : 1, kq = on && this._olS ? Math.min(1, this.qi / (this.maxQi || 1)) : 1; soul0.call(this, soul);
    if (on) { const S = olStats(this.state, this); this.maxHp = S.hp; this.maxQi = S.mp; this.speed = Math.round(S.spd); this.hp = S.hp * kh; this.qi = S.mp * kq; this._olS = 1; } };
  const mul0 = P.dmgMul; P.dmgMul = function () { return this.state && this.state.online ? 1 : mul0.call(this); };
  const upd0 = P.update; P.update = function (dt, game) { if (game && game._kiep && this === game.player) return game._kiep.move(this, dt, game); if (this.state && this.state.online && !this.locked) return olPlayerUpdate(this, dt, game); return upd0.call(this, dt, game); };
}

// ---------- SÁT THƯƠNG (combat.damage gọi trước mọi hệ số của bản cốt truyện) ----------
globalThis.__olTaken = olTaken;
// chỉ số của người chơi, đệm 0,1 giây (mỗi khung có thể có hàng chục phán định)
let SC = { t: 0, S: null, p: null };
export function statsNow(game, p) { const now = performance.now(); if (SC.p !== p || now - SC.t > 100) SC = { t: now, p, S: olStats(game.state, p) }; return SC.S; }
const HERO_K = 0.24;   // người đánh người (thách đấu, bang chiến, phó bản tổ đội): giảm sát thương để trận đấu kéo dài
// hồ sơ của một bên: người chơi · người luyện võ do máy điều khiển · quái
const kindOf = e => e.olKind === 'boss' || e.olKind === 'world' || e.olKind === 'elite' ? e.olKind : 'mob';
function sideOf(game, e) {
  if (!e) return null; if (e.isPlayer) return { S: statsNow(game, e), lv: olState(game.state).lv, cls: olState(game.state).cls, man: 1, me: 1 };
  if (e.isHero) { const S = e.S || {}, b = e.buf; return { S: b ? { ...S, atk: Math.round((S.atk || 0) * (1 + (b.atk || 0))), crit: (S.crit || 0) + (b.crit || 0), pen: (S.pen || 0) + (b.pen || 0), dodge: (S.dodge || 0) + (b.dodge || 0), counter: (S.counter || 0) + (b.counter || 0), def: Math.round((S.def || 0) * (1 + (b.def || 0))) } : S, lv: e.olLv || 1, cls: e.cls, man: 1, ph: e.ph || (e.h && e.h.ph) }; }
  const k = kindOf(e); return { S: MOB_JUDGE[k], lv: e.olLv || 1, mob: k };
}
// mỗi lần ra chiêu mang theo một bảng phán định (o.roll): chiêu nhiều nhát chỉ né / chí mạng / xuyên giáp / phản đòn MỘT lần cho mỗi mục tiêu
function verdict(o, t, A, D) { if (!o.roll) return judge(A, D); let r = o.roll.get(t); if (r) r.again = true; else o.roll.set(t, r = judge(A, D)); return r; }
// sát thương thuần của phản ứng ngũ hành (olhanh.js): không né, không chí mạng, không phản đòn, không kéo theo hiệu ứng khác
export function thuanDmg(game, p, t, v) { if (!t || t.dead || t.invuln > 0 || !(v >= 1)) return; if (t.olKind === 'world' && !t._dgMob && Math.abs((t.olLv || 1) - olState(game.state).lv) > BOSS_GAP) return; v = Math.round(v); olDealXp(game, p, t, Math.min(v, Math.max(0, t.hp))); t.hurt(v, p, { projectile: true, nh: 1 }); }
// kinh nghiệm nhận dần theo phần máu quái bị đánh mất
function olDealXp(game, src, t, dealt) { if (t.group !== 'ol' || !t.olExp || t._olRet) return; t._xa = (t._xa || 0) + t.olExp * dealt / t.maxHp * olExpMul(t, olState(game.state)); const g = Math.floor(t._xa); if (g > 0) { t._xa -= g; olGainExp(game, g, true); src._xpT = (src._xpT || 0) + g; } }
// linh thú che chở chủ: màng nước chặn sát thương (Thiên Kình), niết bàn khi trúng đòn chí tử (Phượng Hoàng)
function petGuard(game, p, n) {
  const id = actId(game.state.ol), E = OPET[id]; if (!E || (!E.kh && !E.niet)) return n; const t = performance.now();
  if (E.kh) { if (!(p._kh > 0) && !(p._khT > t)) { p._kh = Math.round(p.maxHp * E.kh); p._khT = t + 20000; addText(p.x, p.y - 172, 'Hộ thuẫn', '#8fd8ff', 16); addFx('ring', p.x, p.y - 30, { color: '#8fd8ff', life: 0.7 }); } if (p._kh > 0) { const k = Math.min(p._kh, n); p._kh -= k; n -= k; if (k >= 1) addText(p.x + 24, p.y - 128, 'Chặn ' + fmt(k), '#8fd8ff', 14); } }
  if (E.niet && n >= p.hp) { const o = game.state.ol, w = Date.now(); if (w - (o.pets.nb || 0) > 600000) { o.pets.nb = w; p.hp = Math.max(1, Math.round(p.maxHp * E.niet)); p.invuln = 1.6; if (p._v) p._v.last = p.hp; rezFx(p.x, p.y); note('Phượng Hoàng niết bàn, cứu chủ một mạng', [255, 180, 110]); return 0; } }
  return n;
}
const hxDeal = (game, man) => { let k = 1; for (const f of HX.deal) k *= f(game, man); return k; };
globalThis.__olDmg = (t, amount, src, o = {}) => {
  const game = G(); if (!olOn(game) || !t) return undefined; if (t._xe) return globalThis.__olXeDmg(t, amount, src, o);   // thú buôn (olbuon.js): chịu đòn theo hệ số chiêu
  if (t.dead || t.invuln > 0 || (t.rv && t.friendly && src && src.isPlayer)) return false;
  const A = sideOf(game, src), D = sideOf(game, t); if (!A || (!A.man && !D.man)) return undefined;
  const top = t.y - 120 * (t.scale || 1), big = D.mob === 'boss' || D.mob === 'world', gap = D.mob ? D.lv - A.lv : A.mob ? A.lv - D.lv : 0;
  if (A.me) { vitalHit(src); src._olTgt = t; src._olTgtT = performance.now(); if (o.olK == null) src.qi = Math.min(src.maxQi, src.qi + src.maxQi * OL_VITAL.basicMp); }
  if (globalThis.__olBossHit && big && A.man) globalThis.__olBossHit(game, t, src, o);   // đếm đòn để nhặt bảo vật ở các mốc máu
  const own = A.me && !o.rf && !o.dot && !o.pet && !o.pb, imm = D.mob === 'world' && !t._dgMob && Math.abs(gap) > BOSS_GAP;
  // Yêu Đế thế giới chỉ nhận sát thương khi lệch không quá 10 cấp (boss thường ai cũng đánh được)
  if (imm) { if (A.me) { const now = performance.now(); if (!(now - t._imm < 900)) { t._imm = now; addText(t.x, top - 30, 'Miễn nhiễm · lệch quá 10 cấp', '#cfd6ff', 16); } } return false; }
  if (src._cc && !o.rf && !o.dot && ccMiss(src)) { if (!(o.roll && o.roll._mis)) addText(t.x, top, 'Hụt', '#ff9adf', 17); if (o.roll) o.roll._mis = 1; return false; }
  const X = o.ex, r = verdict(o, t, o.pb ? { ...A.S, crit: 0, pen: 0 } : X ? { ...A.S, crit: (A.S.crit || 0) + X.crit, pen: (A.S.pen || 0) + X.pen } : A.S, X && X.sure ? { ...D.S, dodge: 0 } : D.S), phk = own ? phuAtk(src, D, o.roll) : 1;
  if (own) { const h0 = t.hp; phuTrue(src, t, o.roll); if (h0 > t.hp) olDealXp(game, src, t, h0 - Math.max(0, t.hp)); if (t.dead) return true; }   // Phàm Nhân Phù: sát thương chuẩn, không cần trúng đòn
  if (r.dodge) { if (!r.again) addText(t.x, top, 'Né', '#9fd8ff', D.me ? 18 : 15); return false; }
  // sát thương gốc của đòn
  const k = o.olK ?? (src.isPlayer ? amount / 14 : src.isHero ? 1 : 1); let raw;
  if (A.man) raw = A.S.atk * k * (1 + (A.S.dmg || 0)) * ((src.isHero && src.dmgK) || 1);
  else raw = (src.olAtk || amount) * (src.olAtk ? Math.max(0.6, Math.min(2.2, amount / Math.max(1, (src.d && src.d.dmg) || amount))) : 1);
  const pa = A.ph; if (r.crit) raw *= CRIT_K * (A.me ? 1 + phuVal(game.state, 'st') + ncCrit() : 1 + ((pa && pa.st && pa.st.ch) || 0)); if (r.pen) raw *= 1 + (A.me ? phuVal(game.state, 'xg') : (pa && pa.xg && pa.xg.ch) || 0); raw *= phk; if (A.me && !o.rf && !o.dot) raw *= ngDeal(game, src, t) * ncDeal(t) * dvDeal(game, D.man) * hxDeal(game, D.man); if (A.man && D.man) raw *= HERO_K * pvpK(A.cls, A.lv, A.S.br) * (t.rv || src.rv ? 1.8 : t.pvK || src.pvK || 1);   // rv: giao đấu ngoài bãi ở Vô Luật Thành, trận ngắn hơn luận võ
  let back = 1;   // đòn quái cùng cấp đã nhẹ đi nhiều nhưng lực dội của phản đòn vẫn tính theo sức đánh gốc của nó
  if (D.mob) raw *= big ? 1 : gapOut(gap); else if (A.mob) { const q = A.mob === 'boss' || A.mob === 'world' ? gapBig(gap) : gapIn(gap); raw *= q; if (q < 1) back = 1 / q; }
  // kháng Chính Đạo / Ma Đạo của bên đỡ, bị động đặc trưng đang dính trên hai bên
  if (D.man && D.S) { const m = A.man ? A.S.br === 'm' : src.olDao !== 'p', rs = (m ? D.S.rsM : D.S.rsP) || 0; if (rs) raw *= 1 - rs; }
  if (t._cc) raw *= ccTake(t); if (t._dt) raw *= dtTake(t); if (D.me) raw *= phuTake(t) * ngTake(game, t) * ncTake() * dvTake(game, src); else if (t._xG) raw *= ngTake(game, t); if (src && src._dt) raw *= dtDeal(src);
  if (o.olExec && t.maxHp && t.hp < t.maxHp * 0.35) raw *= 1 + o.olExec * (D.man ? 0.5 : 1);   // kết liễu
  raw *= rand(0.94, 1.06);
  const cut = D.man ? olTaken(D.S, A.lv, r.pen) : r.pen ? 1 : 1 - (t.olArm ?? MOB_ARM[D.mob]); let n = Math.max(1, Math.round(raw * cut)); if (A.man && D.man) n = pvpGuard(src, t, n, o); if (D.me) { n = Math.round(ncSoft(t, n)); n = ncShield(t, n); n = ngShield(t, n); n = dvShield(game, t, n); for (const f of HX.shield) n = f(game, t, n); n = Math.round(petGuard(game, t, n)); if (n <= 0) return false; }
  // phản đòn: dội lại 50% sát thương gốc của đòn (chưa trừ giáp)
  if (r.counter && !o.pb && !src.dead && src.hurt && !(src.invuln > 0)) { const rf = Math.max(1, Math.round(raw * back * REFLECT * (1 + (D.me ? phuVal(game.state, 'nl') : (D.ph && D.ph.nl && D.ph.nl.ch) || 0)))); src.hurt(rf, t, { projectile: true, rf: 1 }); if (D.me || A.me || Math.random() < 0.3) addText(src.x, src.y - 138 * (src.scale || 1), 'Phản đòn ' + fmt(rf), '#ffcf6a', 15); }
  if (A.me) olDealXp(game, src, t, Math.min(n, Math.max(0, t.hp)));
  if (!r.again && (A.me || D.me)) { if (r.crit) addText(t.x, top - 45, 'Chí mạng!', '#ff6a4a', 18); if (r.pen) addText(t.x + (r.crit ? 0 : 6), top - (r.crit ? 66 : 45), 'Xuyên giáp!', '#ffd24a', 16); }
  if (D.me) t._by = src; if (src.isHero && D.me) t._heroHit = performance.now();
  t.hurt(n, src, o); if (t._cc) ccHit(t); if (A.me && !t.dead && (D.mob === 'mob' || D.mob === 'elite')) { const q = execAt(game.state.ol); if (q && t.hp < t.maxHp * q) { olDealXp(game, src, t, t.hp); addText(t.x, top - 40, 'Câu hồn!', '#7dffb0', 18); addFx('ring', t.x, t.y - 30, { color: '#5fe09a', life: 0.5 }); t.hurt(t.hp + 1, src, o); } } if (D.me && !t.dead) { phuDef(t, n, o.roll); if (!o.dot && !o.rf) pbHurt(game, t, o.roll); } if (A.man && !r.again && !o.rf && !o.pb) dtProc(src, t, n); if (own && !r.again) { pbHurt(game, src, o.roll); if (!t.dead) for (const f of HX.hit) f(game, src, t, n, o, D); }   // pháp bảo: đánh trúng cũng kích hoạt · phản ứng ngũ hành
  if (!o.projectile && (D.me || A.me || Math.random() < 0.25)) bus.emit('sfx', D.me ? 'hurt' : 'hit');
  return true;
};

// bản Online bỏ hiệu ứng xấu từ bản cốt truyện: quái không gây choáng/độc/chậm… lên người chơi, quái/boss không tự cường hóa
function olNoDebuff() { const f = globalThis.__daoNoStun; if (f && f._ol) return; const prev = f;
  const g2 = (a, id) => { const game = G(); if (game && game.state && game.state.online && a && STATUS[id]) { if ((a.isPlayer || a === game.player) && !STATUS[id].buff) return true; if (a.group === 'ol' && STATUS[id].buff) return true; } return prev ? prev(a, id) : false; };
  g2._ol = true; globalThis.__daoNoStun = g2; }
// ---------- ĐIỀU KHIỂN NHÂN VẬT ----------
const ready = (p, id) => !(p.cd[id] > 0);
function aimAng(p, game) { const tg = mainTarget(game, p, OL_CLASSES[game.state.ol.cls].ranged ? OL_RANGE.far : OL_RANGE.near); if (tg) return Math.atan2(tg.y - p.y, tg.x - p.x); return p.aim(game); }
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
  const cc = p._cc ? ccOf(p) : null; if (cc) { if (cc.stop) { p.combo = null; p._skq = null; p.anim = 'walk'; p.frame = 0; p.move(0, 0, 0, dt, game.scene); return; } if (cc.root) mx = my = 0; if (cc.flee) { [mx, my] = fleeDir(p); p.combo = null; } }
  const l = Math.hypot(mx, my); if (l) { mx /= l; my /= l; }
  // kỹ năng 1–8
  for (let i = 0; i < 9; i++) if (input.hit(String(i + 1))) olCast(game, i);
  { const q = p._skq; if (q) { if ((q.t -= dt) <= 0) p._skq = null; else if (!p.combo || p.combo.hit) { p._skq = null; olCast(game, q.i, true, q.ov); } } }
  if (p.combo) { if (input.hit(' ') && ready(p, 'dodge')) { p.combo = null; } else { p.updateCombo(dt, game); return; } }
  if (p.dashT > 0) { p.dashT -= dt; p.move(p.dashV[0], p.dashV[1], p.dashSp || 760, dt, game.scene); p.anim = 'run'; p.stepAnim(dt * 2); if (p.olDash) olDashHit(p, game); return; }
  p.olDash = null;
  // né lướt
  if (input.hit(' ') && ready(p, 'dodge') && !(cc && (cc.root || cc.flee))) { const v = l ? [mx, my] : [Math.cos(p.aim(game)), Math.sin(p.aim(game))]; p.dashV = v; p.dashT = 0.2; p.dashSp = 900; p.invuln = 0.28; p.cd.dodge = 1.6; addFx('mist', p.x, p.y - 40, { life: 0.4 }); bus.emit('sfx', 'dash'); return; }
  // bình thuốc
  if (input.hit('q')) usePot(game, 'hp'); if (input.hit('f')) usePot(game, 'mp');
  // đánh thường · đứng gần NPC thì nút Đánh (J) là nói chuyện
  if (input.hit('j') && !st.autoFight && ((game.near && game.near.kind === 'npc') || (game.spot && (game.spot.kind === 'khu' || game.spot.kind === 'hai' || game.spot.kind === 'tuong'))) && !game.cutscene && !ui.dialog) { input.pressed.add('e'); input.pressed.delete('j'); return; }
  if ((input.hit('j') || input.mouse.clicked) && p.dashT <= 0 && !(cc && cc.flee)) {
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
  const pj = new Projectile(p.x + Math.cos(a) * 30, p.y - 45 + Math.sin(a) * 20, a, { dmg: 14, life: OL_RANGE.far / 860, owner: p, speed: 860, only: p._ghimC ? conGhim(game, p) : null });   // đang ghim chắc: đạn xuyên qua kẻ đứng chắn, chỉ nổ ở mục tiêu ghim
  const C0 = OL_CLASSES[cls], ba = C0.bArt || s0.art, bh = C0.bHit || s0.hit;
  pj.heroArt = PFX[ba] ? ba : 'nguyetnha'; pj.heroHit = bh && PFX[bh] ? bh : pj.heroArt; pj.heroCol = OL_CLASSES[cls].col; pj.vscale = 0.5; pj.bloom = false;
  if (C0.jArt) { pj.skk = C0.jArt; pj.sksize = 152; pj.nh = nhMa(p._of, cls); }   // đạn đánh thường 16 khung riêng của hệ
  game.projectiles.push(pj); bus.emit('sfx', 'swing');
}

// ---------- KỸ NĂNG ----------
export const OBJ_T = new Set(['pin', 'drop5', 'multi', 'chain', 'storm', 'bolt', 'hit', 'dash']), NODMG = new Set(['buff', 'heal', 'pbuff']);
// chiêu đang nằm ở ô i: chiêu môn phái, hoặc chiêu nghề ẩn / thế lực đã đặt thay vào (olng.js)
export function olSkillOf(st, i) { const o = olState(st), q = olSlot(o, i); if (q) return q; return { s: olSkills(o)[i], lv: o.sk[i] || 0 }; }
const mpOf = (o, s) => Math.max(1, Math.round(s.mp * (globalThis.__olX ? globalThis.__olX('mp', o) : 1) * (1 - ncMana())));   // chân khí của chiêu sau khi trừ pháp lệnh, Quý Thủy
// cấp chiêu thực tế: dây chuyền "tăng cấp chiêu tấn công" cộng thêm cho chiêu gây sát thương đã học
// cộng điểm tới cấp 10, trang bị đưa lên cao hơn nữa, tối đa cấp 15
export const skLvOf = (s, lv, S) => lv ? Math.min(OL_SKTOP, lv + ((NODMG.has(s.t) ? S.skDf : S.skUp) || 0)) : lv;   // chiêu công: vũ khí, dây Ngộ Đạo · chiêu hộ thể và tâm pháp: dây Hộ Đạo
export const skK = (s, lv) => s.k + s.up * (lv - 1);
// danh sách mục tiêu của chiêu: quái + người chơi đang PK, CHỈ trong tầm của người thi triển, gần mục tiêu chính trước
const inRange = (p, e, R) => Math.hypot(e.x - p.x, (e.y - p.y) * 1.2) <= R;
function olTargets(game, p, tg, m, R) { const pv = globalThis.__olPvpList ? globalThis.__olPvpList() : [];
  return [tg, ...[...game.enemies.filter(e => !e.dead && !e.friendly && !e.yielded), ...pv].filter(e => e !== tg && inRange(p, e, R)).sort((u, v) => Math.hypot(u.x - tg.x, u.y - tg.y) - Math.hypot(v.x - tg.x, v.y - tg.y))].slice(0, m); }
// đang ghim ai thì đúng người đó (olghim.js), không thì kẻ gần nhất
function mainTarget(game, p, R) { return theoGhim(game, p, R, () => { let b = nearestFoe(game, p, R), bd = b ? Math.hypot(b.x - p.x, b.y - p.y) : R; for (const r of globalThis.__olPvpList ? globalThis.__olPvpList() : []) { const d = Math.hypot(r.x - p.x, r.y - p.y); if (d < bd) { bd = d; b = r; } } return b; }); }
export function olCast(game, i, quiet, ov) {   // ov = { s, cls }: thử chiêu của hệ bất kỳ (bảng Duyệt chiêu), không tốn chân khí
  const st = game.state, o = olState(st), p = game.player, roll = new Map(), { s, lv } = ov ? { s: ov.s, lv: 5 } : olSkillOf(st, i); if (!s) return false;
  const id = ov ? 'rv' : 'sk' + i, ocls = ov ? ov.cls : o.cls;
  if (!lv) { if (!quiet) addText(p.x, p.y - 130, o.lv < s.lv ? `Cấp ${s.lv} mới học được` : 'Chưa học kỹ năng này (K)', '#c9b8d8', 15); return false; }
  if (p.cd[id] > 0 || p.dashT > 0) return false; { const c = p._cc ? ccOf(p) : null; if (c && (c.stop || c.mute || c.flee)) { if (!quiet) addText(p.x, p.y - 130, `Đang bị ${c.name.toLowerCase()}`, '#ffb0a0', 15); return false; } }
  const mpc = ov ? s.mp : mpOf(o, s) * phuMp(p); if (p.qi < mpc) { if (!quiet) addText(p.x, p.y - 130, 'Không đủ chân khí', '#9fc8ff', 16); return false; }
  // chiêu đơn mục tiêu / 5 mục tiêu: cần có quái trong tầm (cận chiến gần, tầm xa xa)
  const RNG = OL_CLASSES[ocls].ranged ? OL_RANGE.far : OL_RANGE.near, objT = OBJ_T.has(s.t), tg0 = objT ? mainTarget(game, p, RNG) : null;
  if (objT && !tg0) { if (!quiet) addText(p.x, p.y - 130, 'Không có mục tiêu trong tầm', '#c9b8d8', 15); return false; }
  // đang dở nhát đánh thường: chờ nhát đó chạm rồi ngắt chuỗi để thi triển (không mất lệnh bấm)
  if (p.combo) { if (!p.combo.hit) { p._skq = { i, t: 0.6, ov }; return 'cho'; } p.combo = null; }
  p._skq = null;
  const S0 = olStats(st, p), elv = s.long ? lv : skLvOf(s, lv, S0);
  if (!ov && globalThis.__olNetAct) { const q = olSlot(o, i), t = tg0 || (NODMG.has(s.t) ? null : mainTarget(game, p, RNG)); globalThis.__olNetAct(q ? q.code : i, elv, t ? olTargets(game, p, t, s.m || 1, RNG) : [p]); }   // người chơi khác thấy mình ra chiêu
  if (!ov) { p.qi -= mpc; p.cd[id] = s.long ? s.cd : s.cd * skCdK(elv) * (1 - S0.cdr); } else p.cd[id] = 0.6;
  const C = OL_CLASSES[ocls], col = C.col, a = tg0 ? Math.atan2(tg0.y - p.y, tg0.x - p.x) : aimAng(p, game), k = skK(s, elv), art = PFX[s.art] ? s.art : 'g_slash';
  const isBuff = s.t === 'buff' || s.t === 'heal' || s.t === 'pbuff'; if (!ov) roll._h = hanhCua(o, i);   // hành của công pháp lắp ở ô này
  p.dir = dir8(Math.cos(a), Math.sin(a)); p.atkT = isBuff ? OL_BUFF_CAST : 0.32; p.heroPose = { anim: s.t === 'strike' && s.k > 4 ? 'ult' : 'cast', t: 0, dur: isBuff ? OL_BUFF_CAST : 0.4, buff: isBuff };
  addText(p.x, p.y - 150, s.name, rgb(col), 17); bus.emit('sfx', s.t === 'proj' ? 'hgkc' : 'soul');
  if (!s.oart && (!s.gfx || !gfxImg(s.gfx))) olCastRing(p.x, p.y, s.col || col, ['nova', 'strike', 'rain', 'storm', 'drop5'].includes(s.t));   // có chuỗi hiệu ứng Gemini thì bỏ trận pháp vẽ bằng code
  const hitArea = (cx, cy, r, kk, opt = {}) => { let n = 0; for (const e of game.enemies) { if (e.dead || e.friendly || e.yielded) continue; if (Math.hypot(e.x - cx, (e.y - cy) * 1.3) > r + 20) continue;
      n++; globalThis.__olDmg(e, 0, p, { olK: kk, olExec: s.exec, stagger: 0.5, roll, sk: 1, ...opt });
      if (s.knock || opt.knock) { const g = Math.atan2(e.y - cy, e.x - cx); e.kx = Math.cos(g) * 420; e.ky = Math.sin(g) * 300; } }
    if (globalThis.__olPvp) n += globalThis.__olPvp(cx, cy, r, kk) || 0;
    return n; };
  const R = s.r * (1 + 0.02 * (lv - 1));
  roll._k = k;   // hệ số trọn chiêu lên mỗi mục tiêu: phản ứng ngũ hành tính theo cả chiêu, không theo từng nhát
  let xL = null; const xE = s.ext ? extEx(s) : null;   // chiêu nghề ẩn, thế lực: nét riêng của từng chiêu
  const hitOne = (e, kk) => { if (!e || e.dead) return; if (s.ext) kk *= extMul(game, s, p, e, xL || [e]); if (e._net) { globalThis.__olPvpHit(e, kk); return true; } const hit = globalThis.__olDmg(e, 0, p, { olK: kk, olExec: s.exec, stagger: 0.4, roll, sk: 1, ex: xE }); if (s.ext && hit) extAfter(game, s, p, e, id, e.dead);
    if (s.knock && !e.dead) { const g = Math.atan2(e.y - p.y, e.x - p.x); e.kx = Math.cos(g) * 360; e.ky = Math.sin(g) * 260; } return hit; };
  const foes = (cx, cy, r, skip) => game.enemies.filter(e => !e.dead && !e.friendly && !e.yielded && !(skip && skip.has(e)) && Math.hypot(e.x - cx, (e.y - cy) * 1.25) < r).sort((u, v) => Math.hypot(u.x - cx, u.y - cy) - Math.hypot(v.x - cx, v.y - cy));
  const selfBuff = () => { if (s.heal) heal(p, p.maxHp * (s.heal + (s.def && s.dur ? 0.01 * (lv - 1) : 0)) * (tg0 && (tg0.isHero || tg0._net) ? 0.25 : 1));   // đấu người: phần hồi máu của chiêu chỉ còn một phần tư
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
    const list = olTargets(game, p, tg0, s.m || 1, RNG); if (s.ext) { xL = list; extPre(s, p, list); extCast(p, s, list, k, hitOne); p.heroPose.dur = 0.45; return true; }
    // chiêu có kịch bản hoạt ảnh 16 khung (olskfx.js): sát thương rơi đúng nhịp chạm
    if (castHit(p, s, list, k, a, col, hitOne)) p.heroPose.dur = 0.45;
    selfBuff();
  } else if (s.t === 'proj') {
    const n = s.n || 1;
    for (let j = 0; j < n; j++) { const aa = a + (j - (n - 1) / 2) * 0.22;
      const pj = new Projectile(p.x + Math.cos(aa) * 30, p.y - 45 + Math.sin(aa) * 20, aa, { dmg: k * 14, pierce: !!s.pierce, life: 1, owner: p, speed: 820 });
      pj.heroArt = art; pj.heroHit = s.hit && PFX[s.hit] ? s.hit : art; pj.heroCol = col; pj.heroSt = null; pj.vscale = 0.8 * (s.big || 1); pj.bloom = false; pj.olExec = s.exec; pj.olKnock = !!s.knock; pj.olK = k;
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
    const tg = mainTarget(game, p, 650), cx = tg ? tg.x : p.x + Math.cos(a) * 170, cy = tg ? tg.y : p.y + Math.sin(a) * 115;
    pfx(art, cx, cy - 20, { s: Math.min(3, fitS(art, R * 2.2)), speed: 1.1, world: true });
    setTimeout(() => { hitArea(cx, cy, R, k); fx.shake = Math.max(fx.shake, s.shake || 8); if (!s.oart) olCrater(cx, cy, Math.min(90, R * 0.45), col); }, 300);
    if (s.heal) heal(p, p.maxHp * s.heal);
  } else if (s.t === 'rain') {
    const tg = mainTarget(game, p, 650), cx = tg ? tg.x : p.x + Math.cos(a) * 170, cy = tg ? tg.y : p.y + Math.sin(a) * 115, n = s.n || 3;
    for (let j = 0; j < n; j++) setTimeout(() => {
      const x = s.spread ? cx + rand(-s.spread, s.spread) * 0.5 : cx, y = s.spread ? cy + rand(-s.spread, s.spread) * 0.35 : cy;
      pfx(art, x, y - 20, { s: Math.min(3, fitS(art, R * 2.1)), speed: 1.3, world: true });
      if (s.pull) for (const e of game.enemies) if (!e.dead && Math.hypot(e.x - cx, e.y - cy) < R + 60) { const g = Math.atan2(cy - e.y, cx - e.x); e.kx = Math.cos(g) * 300; e.ky = Math.sin(g) * 220; }
      hitArea(x, y, R, k); fx.shake = Math.max(fx.shake, 6); if (!s.oart) olCrater(x, y, Math.min(60, R * 0.42), col);
    }, 260 + j * (s.spread ? 110 : 330));
  } else if (s.t === 'dash') {
    const v = [Math.cos(a), Math.sin(a)]; p.dashV = v; p.dashT = R / 1100; p.dashSp = 1100; p.invuln = p.dashT + 0.1; p.olDash = { k, hit: new Set(), art, m: s.m, sz: s.fxs, roll };
  } else if (s.t === 'pbuff') {
    const B = { t: s.dur || 20, nm: s.name, art: s.art, gfx: s.gfx, anim: s.anim, ...buffVals(s, elv) };
    if (B.anim) skBuff(B.anim, p, Math.min(B.t, 8), 150);
    (p.olPend || (p.olPend = [])).push({ t: OL_BUFF_CAST, run: () => { applyPB(p, { ...B, anim: null, noFx: !!B.anim }, true); if (globalThis.__olNetOn && globalThis.__olNetOn()) globalThis.__olSend({ t: 'pbuff', b: B, x: Math.round(p.x), y: Math.round(p.y) }); } });
  } else if (s.ext && s.t === 'buff') { extBuff(game, p, s, elv, id, addBuff);
  } else if (s.t === 'buff' || s.t === 'heal') {
    if (s.anim) skBuff(s.anim, p, s.dur || 6, (s.fxs || 130) * 1.05); else artAt(art, p.x, p.y, s.fxs || 130, { speed: 1.2 });
    const B = { t: s.dur || 6, ...buffVals(s, elv) };
    (p.olPend || (p.olPend = [])).push({ t: OL_BUFF_CAST, run: () => { if (s.heal) heal(p, p.maxHp * (s.heal + (s.t === 'heal' ? 0.01 * (lv - 1) : 0)));
      addBuff(p, s.name, B); buffSay(game, s.name, `${s.name}: ${buffText(B)} (${B.t}s)`); toiDongDoi(game, p, s.name, B, s.anim); } });
  }
  if (!ov) phuCast(p);
  return true;
}
// ---------- HỘ THỂ LAN SANG ĐỒNG ĐỘI ----------
// ai trong tổ đội tung chiêu hộ thể thì đồng đội đứng gần cũng được hưởng nguyên vẹn. Cùng một dòng chỉ số từ nhiều người: lấy mức cao nhất, không cộng dồn
export const PT_R = 460;
export const dongDoi = game => (game.allies || []).filter(a => a && a.isHero && !a.dead && !a.hidden && (a.side === 'ally' || a.doi));
export function toiDongDoi(game, p, nm, B, anim) {
  for (const a of dongDoi(game)) if (Math.hypot(a.x - p.x, (a.y - p.y) * 1.2) < PT_R && a.nhanBuff) a.nhanBuff(nm, B, anim);
  if (globalThis.__olNetOn && globalThis.__olNetOn()) globalThis.__olSend({ t: 'pbuff', b: { ...B, nm, anim, from: game.state.ol.nm }, x: Math.round(p.x), y: Math.round(p.y) });
}
// đồng đội truyền hộ thể cho mình (olbot.js gọi)
export function nhanTuDoi(game, who, nm, B, anim) {
  const p = game.player; if (!p || p.dead || Math.hypot(who.x - p.x, (who.y - p.y) * 1.2) > PT_R) return; addBuff(p, 'doi:' + nm, { ...B }); if (anim) skBuff(anim, p, Math.min(B.t, 5), 120);
  const k = who.h ? who.h.n : who.n || 'Đồng đội', t = performance.now(), M = p._doiT || (p._doiT = {}); if (!(M[k + nm] > t)) { M[k + nm] = t + 25000; addText(p.x, p.y - 170, nm, '#bfe8ff', 15); toast(`${k} truyền ${nm}: ${buffText(B)}`, false); }
}
globalThis.__olNhanDoi = nhanTuDoi;
// phần trình diễn + trúng đòn của chiêu đánh, dùng chung cho người chơi và người luyện võ do máy điều khiển (olbot.js)
export function castHit(p, s, list, k, a, col, hitOne) {
  if (s.troi) { troiCast(p, s, list, k, hitOne); return true; }   // chiêu 9: trói chân (olcc.js)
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
  const o = { t: 0, def: 0, atk: 0, crit: 0, pen: 0, counter: 0, dodge: 0, hpP: 0 }; for (const B of L) for (const k in o) o[k] = Math.max(o[k], B[k] || 0); p.olBuf = o; }
function addBuff(p, key, B) { (p.olBufs || (p.olBufs = {}))[key] = B; mixBuffs(p); }
function tickBuffs(p, dt) { if (p.olPend && p.olPend.length) { for (const q of p.olPend) { q.t -= dt; if (q.t <= 0 && !p.dead) q.run(); } p.olPend = p.olPend.filter(q => q.t > 0 && !p.dead); }
  if (p.olBufs && Object.keys(p.olBufs).length) { for (const [k, B] of Object.entries(p.olBufs)) { B.t -= dt; if (B.t <= 0 || p.dead) delete p.olBufs[k]; } mixBuffs(p); }
  else if (p.olBuf) { p.olBuf.t -= dt; if (p.olBuf.t <= 0) p.olBuf = null; } }
function olDashHit(p, game) { const D = p.olDash; for (const e of game.enemies) if (D.hit.size < (D.m || 99) && !e.dead && !e.friendly && !D.hit.has(e) && Math.hypot(e.x - p.x, (e.y - p.y) * 1.3) < 80) { D.hit.add(e); globalThis.__olDmg(e, 0, p, { olK: D.k, stagger: 0.5, roll: D.roll, sk: 1 }); artAt(D.art, e.x, e.y, D.sz || 130, { speed: 1.4 }); } }
// hộ thể tổ đội (chiêu 8): né tránh / chí mạng / phản đòn / xuyên giáp theo %
// đang tự đánh: mỗi chiêu buff chỉ báo bảng một lần (đồng hồ buff vẫn hiện dưới bảng máu), khỏi che màn hình
const SAID = new Set(); function buffSay(game, nm, t) { if (game && game.state && game.state.autoFight) { if (SAID.has(nm)) return; SAID.add(nm); } toast(t, false); }
export function applyPB(p, B, self) { if (!p) return; p.olPB = { ...B };
  if (B.anim) skBuff(B.anim, p, Math.min(B.t, 8), 150);
  else if (!B.noFx && !(B.gfx && gfxAura(B.gfx, p, 3.2, 130))) { pfx(PFX[B.art] ? B.art : 'g_tim', p.x, p.y - 20, { s: 0.7, speed: 1.2, world: true }); addFx('ring', p.x, p.y - 10, { color: '#bfe8ff', life: 0.6, world: true }); }
  const L = [B.dodge && `né +${B.dodge}%`, B.crit && `chí mạng +${B.crit}%`, B.counter && `phản đòn ${B.counter}%`, B.pen && `xuyên giáp ${B.pen}%`, B.def && `phòng thủ +${Math.round(B.def * 1000) / 10}%`].filter(Boolean).join(' · ');
  addText(p.x, p.y - 170, B.nm, '#bfe8ff', 16); if (!self) toast(`${B.from || 'Đồng đội'} truyền ${B.nm}: ${L}`, true); else buffSay(G(), B.nm, `${B.nm}: ${L} (${B.t}s)`); }
globalThis.__olApplyPB = (B, fx2, fy) => { const g = G(); if (!olOn(g) || !g.player) return; if (fx2 != null && Math.hypot(g.player.x - fx2, g.player.y - fy) > 900) return; applyPB(g.player, B, false); };
function heal(p, v) { const h = Math.round(Math.min(p.maxHp - p.hp, v * dtHeal(p))); if (h > 0) { p.hp += h; addText(p.x, p.y - 130, '+' + h, '#9ff0b0', 20); } }

// ---------- CẤP ĐỘ ----------
globalThis.__olGainExp = (g, v, q) => olGainExp(g, v, q);
globalThis.__olCastT = i => olCast(G(), i);
export function olGainExp(game, v, quiet) {
  const st = game.state, o = olState(st), p = game.player;
  if (v > 0 && maExp(o)) { o._maX = (o._maX || 0) + v * MA_EXP; const add = Math.floor(o._maX); o._maX -= add; v += add; }   // ma đạo: kinh nghiệm +10%
  if (v > 0 && o.bang && globalThis.__olBangExp) { o._bgX = (o._bgX || 0) + v * globalThis.__olBangExp(o); const add = Math.floor(o._bgX); o._bgX -= add; v += add; }   // kỹ năng bang: Ngộ Đạo
  if (v > 0 && globalThis.__olYenExp && globalThis.__olYenExp(o)) { o._yeX = (o._yeX || 0) + v * globalThis.__olYenExp(o); const add = Math.floor(o._yeX); o._yeX -= add; v += add; }   // đạo lữ cùng tổ đội: +10%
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
export function learnSk(game, i) { const o = olState(game.state), s = olSkills(o)[i], n = (o.sk[i] || 0) + 1, need = olSkNeed(s, n), cost = olSkGold(s, n);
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
  // kind: mob · elite · boss (bản đồ, hàng chục triệu máu) · world (Yêu Đế thế giới) · lord (trùm phó bản, máu vừa sức một đội)
  const e = new Enemy(type, x, y, 'ol'), S = olMobStat(L, kind), lord = kind === 'lord', big = kind === 'boss' || kind === 'world' || lord;
  e.olLv = L; e.olKind = lord ? 'boss' : kind; e._lord = lord; e.st = 'idle'; e.olAtk = S.atk; e.olArm = MOB_ARM[lord ? 'elite' : kind] || MOB_ARM.mob; e.olDao = daoOf(type); e.olExp = big ? 0 : S.exp; e.olGold = S.gold; e.olType = type;   // đánh boss không được kinh nghiệm
  e.maxHp = e.hp = S.hp; e.realmL = 0; e.gearK = 1; e.dmgK = 1; e.arK = 0;
  if (e.atlas && e.atlas.need) e.atlas.need();   // trang Online: xin ảnh quái ngay khi sinh ra, khỏi chờ tới lúc hiện hình
  if (kind === 'elite') e.scale = (e.scale || 0.85) * 1.15;
  const inst = game._dg || game._inst; e.d = Object.create(d); e.olAggro = e.d.sight = inst ? 2600 : OL_AGGRO[e.olKind] || OL_AGGRO.mob; e.olHome = inst ? null : [x, y]; e.home = [x, y];   // phó bản: quái lao vào ngay
  e.olName = `${kind === 'world' ? '【Yêu Đế】' : big ? '【Boss】' : kind === 'elite' ? '【Tinh anh】' : ''}${name} · Cấp ${L}`;
  // bản Online: boss không pháp tướng / biến thân / tự hồi máu; quái không né, không đỡ đòn; đánh thường dùng đòn riêng (cắn xé hoặc phóng vật bay)
  e.mild = true; e.skills = (e.skills || []).filter(k => !['phaptuong', 'bienthan', 'heal', 'phaan'].includes(k.type));
  if (e.ai) { e.ai.dodge = 0; e.ai.guard = 0; e.ai.counter = false; e.ai.combo = 1; }
  if (big) e.skills = [];   // chiêu của boss: olboss.js / olinst.js
  e.d.reach = 0; e._olA = olAtkOf(type, e.olKind); e._olCd = rand(0.6, 1.4);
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
  const entry = def.spawn.start || Object.values(def.spawn)[0] || [def.w / 2, def.h / 2], WB = (OL_BOSSMAP[sc.id] || { list: [] }).list.map(q => [q[3], q[4]]), clr = q => WB.every(b => Math.hypot(q[0] - b[0], q[1] - b[1]) > 270);   // chừa khoảng trống quanh Yêu Đế thế giới
  // bản đồ có bãi quái: quái tản tương đối — mỗi bãi một nhóm đứng giãn quanh bãi, số còn lại rải dọc đường đi, cấp theo bãi gần nhất
  if (def.camps) { const C = def.camps, mobs = [...m.mobs].sort((a, b) => a[2] - b[2]), boss = def.bossAt || [C[C.length - 1][0], C[C.length - 1][1]];
    const av = [...(def.portals || []).map(g => [g.x, g.y]), ...Object.values(def.spawn || {})];
    let all = spreadPoints(sc, 215, av, 300, entry); for (const gp of [180, 150]) if (all.length < 40) all = spreadPoints(sc, gp, av, 250, entry);
    all = all.filter(q => clr(q) && Math.hypot(q[0] - boss[0], q[1] - boss[1]) > 200);
    const nearCamp = q => C.reduce((best, c, i) => Math.hypot(q[0] - c[0], q[1] - c[1]) < Math.hypot(q[0] - C[best][0], q[1] - C[best][1]) ? i : best, 0);
    const used = new Set(), pick = [];
    C.forEach(([cx, cy], ci) => all.map((q, i) => i).filter(i => !used.has(i)).sort((u, v) => Math.hypot(all[u][0] - cx, all[u][1] - cy) - Math.hypot(all[v][0] - cx, all[v][1] - cy)).slice(0, 6).forEach(i => { used.add(i); pick.push([all[i], ci]); }));
    const rest = all.map((q, i) => i).filter(i => !used.has(i)), want = Math.max(0, Math.min(rest.length, OL_MAXPTS - pick.length));
    for (let k = 0; k < want; k++) { const q = all[rest[Math.floor(k * rest.length / want)]]; pick.push([q, nearCamp(q)]); }
    let elites = 3; const seen = {};
    const grp = ci => { const a = Math.min(mobs.length - 1, Math.floor(ci * mobs.length / C.length)); return mobs.slice(a, Math.max(a + 1, Math.floor((ci + 1) * mobs.length / C.length))); };
    const list = pick.map(([q, ci], k) => { const g = grp(ci); seen[ci] = (seen[ci] || 0) + 1; return { x: q[0], y: q[1], e: null, t: 0.2 + k * 0.1, mob: g[(seen[ci] - 1) % g.length], elite: m.vl ? seen[ci] === 1 : ci === C.length - 1 && elites-- > 0 }; });
    return (R.anc = { sid: sc.id, list, boss }); }
  const avoid = [...(def.portals || []).map(g => [g.x, g.y]), ...Object.values(def.spawn || {})];
  let pts = spreadPoints(sc, OL_GAP, avoid, 300, entry);
  for (const gp of [220, 180, 150]) if (pts.length < 26) pts = spreadPoints(sc, gp, avoid, 250, entry);   // bản đồ nhiều vật cản: rải dày hơn cho đủ quái
  pts = pts.filter(clr); if (pts.length > OL_MAXPTS) { const k = pts.length / OL_MAXPTS; pts = pts.filter((_, i) => Math.floor(i / k) !== Math.floor((i - 1) / k) || i === 0).slice(0, OL_MAXPTS); }
  pts.sort((a, b) => Math.hypot(a[0] - entry[0], a[1] - entry[1]) - Math.hypot(b[0] - entry[0], b[1] - entry[1]));
  const n = pts.length, mobs = [...m.mobs].sort((a, b) => a[2] - b[2]);
  const list = pts.map((q, i) => ({ x: q[0], y: q[1], e: null, t: 0.2 + i * 0.12, mob: mobs[Math.min(mobs.length - 1, Math.floor(i / n * mobs.length))], elite: i >= n - 4 && i < n - 1 }));
  return (R.anc = { sid: sc.id, list, boss: pts[n - 1] || entry });
}
// Vạn Phù Ngọc Uyên: giữa đài phù cứ 3 phút hiện một Thủ Ngọc Yêu Linh, máu dày, chắc chắn rơi phù và ngọc
function pnGuard(game, dt, m, R) {
  const g = R.gd; if (g && !g.dead && game.enemies.includes(g)) { R.gT = PNU.wait; return; } if (g) { R.gd = null; R.gT = PNU.wait; } R.gT = (R.gT ?? 25) - dt; if (R.gT > 0) return;
  const e = spawnMob(game, m.elite[0], 'Thủ Ngọc Yêu Linh', m.elite[2], 1536, 1006, 'elite'); if (!e) { R.gT = 10; return; } e.maxHp = e.hp = Math.round(e.maxHp * 4); e.olAtk = Math.round(e.olAtk * 1.4); e.scale = (e.scale || 0.85) * 1.32; e._pn = 1; e._pnG = 1; R.gd = e; addFx('shock', e.x, e.y, { life: 0.8, R: 240, col: [130, 255, 200], world: true }); pfx('g_rong', e.x, e.y - 50, { s: 1.1, world: true }); bus.emit('sfx', 'boss'); toast('Thủ Ngọc Yêu Linh hiện thân giữa đài phù! Hạ nó chắc chắn rơi phù và ngọc.', true);
}
function tickMaps(game, dt) {
  const sid = game.scene && game.scene.id, room = olRoom(sid), m = OL_MAPS[room ? olBase(sid) : sid], R = game._ol; if (!m || game._inst) return;
  if (room) return;   // phòng boss: olboss.js
  if (globalThis.__olKhu6 && globalThis.__olKhu6(game)) { R.sid = null; return; }   // Khu 6 của đường buôn không có quái
  if (R.sid !== sid) { R.sid = sid; ccReset(); R.anc = null; R.bossAt = R.bossAt || {}; R.bossT = R.bossAt[sid] ? Math.max(0, (R.bossAt[sid] - Date.now()) / 1000) : 25; if (m.dyn) { phuNgocSet(game.state.ol.lv); R.gd = null; R.gT = 25; } }
  if (m.dyn) { const lv = game.state.ol.lv; if (m.at !== lv) { phuNgocSet(lv); if (R.anc) R.anc.list.forEach((a, i) => { a.mob = m.mobs[i % m.mobs.length]; }); } pnGuard(game, dt, m, R); }
  const A = mapAnchors(game, m), p = game.player; if (!A.loc) { A.loc = 1; if (globalThis.__olAncLoc) A.list = globalThis.__olAncLoc(sid, A.list); }   // khu 5 chừa chỗ cho linh mạch
  for (const a of A.list) {
    if (a.e && !a.e.dead && game.enemies.includes(a.e)) continue;
    if (a.e) { a.e = null; a.t = m.vl ? (Math.abs(a.mob[2] - game.state.ol.lv) <= 3 ? 2 : 3.5) + Math.random() * 2.5 : OL_RESPAWN[0] + Math.random() * (OL_RESPAWN[1] - OL_RESPAWN[0]); }
    a.t -= dt; if (a.t > 0) continue;
    if (p && Math.hypot(p.x - a.x, p.y - a.y) < 160) { a.t = 1; continue; }   // không mọc ngay dưới chân người chơi
    const el = a.elite && Math.random() < 0.35, [t, nm, lo, hi] = a.mob;
    a.e = el ? spawnMob(game, ...(m.vl ? [t, nm, lo] : m.elite), a.x, a.y, 'elite') : spawnMob(game, t, nm, lo + Math.floor(Math.random() * (hi - lo + 1)), a.x, a.y, 'mob');
    if (a.e) { a.e._nk = 'm' + A.list.indexOf(a); if (m.dyn) a.e._pn = 1; if (m.vl) a.e._vl = 1; addFx('ring', a.x, a.y - 20, { color: '#d9c7a0', life: 0.45 }); }
  }
}
// phòng chung: người khác đang đánh con ở điểm i mà máy mình chưa có thì dựng đúng con đó (oldoi.js)
globalThis.__olQuaiAt = (game, i, t, lv, el) => { const sid = game.scene.id, m = OL_MAPS[sid], A = game._ol && game._ol.anc; if (!m || !A || A.sid !== sid || !A.list[i] || game._inst) return null; const a = A.list[i], q = [m.elite, ...m.mobs].find(q => q && q[0] === t); if (!q) return null; const e = spawnMob(game, t, q[1], lv, a.x, a.y, el ? 'elite' : 'mob'); if (!e) return null; a.e = e; if (m.dyn) e._pn = 1; if (m.vl) e._vl = 1; return e; };
// Quái chủ động vừa phải: chỉ đánh khi người chơi lại gần (tầm phát hiện nhỏ) hoặc khi bị đánh trước;
// bị kéo xa nhà quá thì bỏ đuổi, chạy về và hồi đầy máu.
export const OL_AGGRO = { mob: 165, elite: 220, boss: 300, world: 340, provoke: 720, provokeT: 9, leash: 760 };
// ĐÒN ĐÁNH CỦA QUÁI (bản Online): không bị đẩy lùi, không bị khựng; đánh chậm vừa phải (1,6–2 giây một đòn).
// Thú dữ cắn / cào; người cầm binh khí chém; yêu linh, độc thú, hỏa thú phóng vật bay (né được bằng lướt, trúng chậm).
function olAtkOf(type, kind) { const A = (OL_LOAI[type] || {}).atk || 'slash', big = kind === 'boss' || kind === 'world', cd = big ? 1.6 : kind === 'elite' ? 1.7 : 1.9;
  if (Array.isArray(A)) return { kind: 'proj', obj: A[0], col: A[1], range: big ? 480 : 430, cd, wind: big ? 0.55 : 0.45 };
  return { kind: A, range: big ? 150 : 95, cd, wind: big ? 0.5 : 0.4 }; }
// mục tiêu của quái: người chơi, hoặc đồng đội máy đứng gần hơn (giữ mục tiêu cũ một lúc để không đổi liên tục)
function mobFoe(e, game, dt) {
  const p = game.player; if (e._foe && (e._foe.rv || e._foe.qn)) { if (!e._foe.dead && (e._foeT -= dt) > 0) return e._foe; e._foe = null; } const X = e._ngXa; if (!game.allies.length && !X) return p;
  e._foeT = (e._foeT || 0) - dt; if (e._foe && !e._foe.dead && e._foeT > 0) return e._foe;
  let b = null, bd = 1e9; for (const a of X ? [p, ...game.allies, ...X] : [p, ...game.allies]) { if (!a || a.dead || a.hidden) continue; const d = Math.hypot(a.x - e.x, (a.y - e.y) * 1.3) * (a === p ? 0.9 : a.isRemote ? 0.8 + Math.random() * 0.4 : 1); if (d < bd) { bd = d; b = a; } }
  e._foe = b; e._foeT = rand(1.2, 2.4); return b;
}
function olMobAttack(e, dt, game) {
  const A = e._olA, p = mobFoe(e, game, dt); if (!A) return false;
  const K = e._olAk;
  if (K) {   // đang ra đòn: đứng yên, vào thế rồi tung đòn
    K.t += dt; e.vx = e.vy = 0; e.anim = 'attack'; e.frame = Math.min(7, Math.floor(K.t / (A.wind + 0.3) * 8)); e.move(0, 0, 0, dt, game.scene);
    if (!K.done && K.t >= A.wind) { K.done = true; const tg = K.tg;
      if (A.kind === 'proj') olShot({ x: e.x, y: e.y - 30 * (e.scale || 1) + 46 }, tg, { foe: true, kind: A.obj, col: A.col, size: e.olKind === 'boss' ? 1.2 : 0.85, speed: 560, onHit: t => { if (t && !t.dead && !t.isRemote) globalThis.__olDmg(t, e.d.dmg, e, {}); } });
      else if (tg && !tg.dead && Math.hypot(tg.x - e.x, (tg.y - e.y) * 1.3) < A.range + 30) { const ok = !tg.isRemote && globalThis.__olDmg(tg, e.d.dmg, e, {}); olBite(tg.x, tg.y - 50, A.kind, Math.atan2(tg.y - e.y, tg.x - e.x), e.olKind === 'boss' ? 1.4 : 1); if (ok) bus.emit('sfx', 'hurt'); }
      else olBite(e.x + Math.cos(K.a) * 60, e.y + Math.sin(K.a) * 40 - 50, A.kind, K.a, 0.8); }
    if (K.t >= A.wind + 0.3) e._olAk = null;
    return true;
  }
  e._olCd -= dt;
  if (!p || p.dead || e.st === 'cast' || e.st === 'idle' || e._olRet || e.frozenT > 0) { e.speedK = 1; return false; }
  const d = Math.hypot(p.x - e.x, (p.y - e.y) * 1.3);
  e.speedK = d < A.range * (A.kind === 'proj' ? 0.85 : 0.7) ? 0.0001 : 1;   // đã tới tầm thì đứng lại đánh, không ủi vào người
  if (d < A.range && e._olCd <= 0) { e._olCd = A.cd * rand(0.9, 1.15); const a = Math.atan2(p.y - e.y, p.x - e.x); e.face(Math.cos(a), Math.sin(a), 0, true); e._olAk = { t: 0, tg: p, a }; if (e._nk && globalThis.__olQuaiDanh) globalThis.__olQuaiDanh(e, p);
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
    if (this._pup && !this.dead && globalThis.__olPup(this, dt, game)) { tickStatus(this, dt); return; }   // người chơi khác đang giữ con này: đi theo vị trí họ báo
    if (this._klHold > performance.now() && !this.dead) { this.flash -= dt; tickStatus(this, dt); this._olAk = null; this.anim = 'walk'; this.frame = 0; return; }   // boss đứng tụ lực chiêu kết liễu
    if (this.group === 'ol' && !this.dead) { this.kx = this.ky = 0; if (this.stagger > 0) this.stagger = 0; this.ptT = 0; this.btT = 0;
      const c = this._cc ? ccOf(this) : null; if (c && (c.stop || c.flee || c.root)) { if (this._olAk && !c.root) this._olAk = null; if (c.root && olMobAttack(this, dt, game)) { this.flash -= dt; tickStatus(this, dt); return; } this.flash -= dt; tickStatus(this, dt); if (c.flee) { const [fx1, fy1] = fleeDir(this); this.anim = 'walk'; this.face(fx1, fy1, dt); this.move(fx1, fy1, (this.speed || 120) * 1.1, dt, game.scene); this.stepAnim(dt); } else { this.vx = this.vy = 0; if (this.anim !== 'walk') { this.anim = 'walk'; this.frame = 0; } this.move(0, 0, 0, dt, game.scene); } return; }
      if (olMobAttack(this, dt, game)) { this.flash -= dt; tickStatus(this, dt); return; } }
    const r = up0.call(this, dt, game, ...a);
    if (this.group === 'ol') { this.kx = this.ky = 0; }
    return r;
  };
}
olMobAI(Enemy);
export { olLvMul };   // kinh nghiệm theo chênh cấp: lệch 0–1 cấp tốt nhất rồi giảm dần (olluat.js)
// KHU 2: kinh nghiệm +50%, bạc +80%, tỉ lệ rơi đồ cao hơn (chỉ quái thường và tinh anh, boss không tính)
export const KHU2 = { exp: 1.5, gold: 1.8 };
export function olExpMul(e, o) { return (globalThis.__olNgheExp ? globalThis.__olNgheExp(o) : 1) * petExp(o) * olLvMul(e.olLv - o.lv) * (o.dblMs > 0 ? 2 : 1) * (o.khu === 2 && !e._vl ? KHU2.exp : 1) * (e._pn ? PNU.exp : 1) * vlExp(e, o); }
bus.on('enemy_dead', ({ e }) => {
  const game = G(); if (!olOn(game) || !e || e.olLv == null || e._olPaid) return; e._olPaid = true;
  const st = game.state, o = olState(st), isBoss = e.olKind === 'boss' || e.olKind === 'world';
  if (e._xa > 0.3 && !(globalThis.__olNgheExp && !globalThis.__olNgheExp(o))) { olGainExp(game, 1, true); }   // kinh nghiệm đã nhận dần theo lượng máu quái mất (__olDmg)
  const gd = !isBoss && Math.abs(e.olLv - o.lv) > 10 ? 0 : Math.round(e.olGold * rand(0.7, 1.3) * (o.khu === 2 && !isBoss && !e._vl ? KHU2.gold : 1) * petGold(o) * (e._pn ? PNU.gold : 1) * vlGold(e, o)); o.gold += gd; if (gd) addText(e.x, e.y - 150, `+${gd} bạc`, '#ffd76a', 14); o.kills++;   // quái lệch quá 10 cấp không rơi bạc, boss vẫn bình thường
  // thỉnh thoảng rơi thuốc
  const pr = isBoss ? 1 : e.olKind === 'elite' ? 0.5 : 0.06;
  if (Math.random() < pr) { const id = pillOf(o.lv, Math.random() < 0.6 ? 'hp' : 'mp'), n = isBoss ? 5 : 1, take = () => { o.items[id] = (o.items[id] || 0) + n; note(`Nhặt được ${OL_ITEMS[id].name} ×${n}`, OL_ITEMS[id].col); };
    if (globalThis.__olLoot) globalThis.__olLoot({ cat: 'other', col: OL_ITEMS[id].col, x: e.x, y: e.y, pot: OL_ITEMS[id], give: take }); else take(); }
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
  const kc = globalThis.__olBuonCuop ? globalThis.__olBuonCuop() : null;   // đang đi buôn mà có cướp: đánh cướp trước rồi mới đi tiếp
  if (game._olRoute && !kc) { const r = omRoute(game, dt); if (r === 'fight') {} else return; }
  if (!st.autoFight && !(kc && game._olRoute)) return;
  const gh = conGhim(game, p), nk = game._olRoute && game._olRoute.key, la = e => nk === '*tinh' ? e.olKind === 'elite' : e.olType === nk, nv = nk && game.enemies.some(e => !e.dead && la(e) && !(e._olSkip > performance.now())), foe = kc && !(kc._olSkip > performance.now()) ? kc : gh && !(gh._olSkip > performance.now()) ? gh : nv ? nearestFoe({ enemies: game.enemies.filter(la) }, p, 2600, true) : nearestFoe(game, p, OL_MAPS[olBase(game.scene.id)] || game._dg || game._inst ? 2600 : 700, true), HG = game._inst ? game._inst.huong : game._huongLm, manual0 = HG && ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].some(k => input.down(k));
  if (HG && !manual0 && (HG.ep || !foe)) { const v = navSteer(game, 'huong', HG.x, HG.y, dt, 40); globalThis.__autoMove = Array.isArray(v) ? v : null; return; }   // hoạt động tự chỉ hướng: hết địch thì đi tới cổng, ngoài vòng thì chạy vào trong
  if (!foe) return;
  const manual = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].some(k => input.down(k)); if (manual) return;
  const C = OL_CLASSES[o.cls], fd = Math.hypot(foe.x - p.x, (foe.y - p.y) * 1.2), reach = C.ranged ? 520 : 125 * (p.olXa || 1), a = Math.atan2(foe.y - p.y, foe.x - p.x);
  if (game.scene && game.scene.toScreen) { const [sx, sy] = game.scene.toScreen(p.x, p.y - 40); input.mouse.x = sx + Math.cos(a) * 140; input.mouse.y = sy + Math.sin(a) * 140; input.mouse.moved = performance.now(); }
  // tới gần quái theo đường tìm được (vòng qua cầu, mô hình); không có đường thì bỏ con này, đánh con khác
  if (fd > reach) { const v = navSteer(game, 'foe', foe.x, foe.y, dt, reach * 0.8);
    if (v === 'fail') { foe._olSkip = performance.now() + 8000; navClear(game, 'foe'); globalThis.__autoMove = null; return; }
    globalThis.__autoMove = Array.isArray(v) ? v : null; return; }
  navClear(game, 'foe'); globalThis.__autoMove = null;

  if (fd < reach + 30) {
    // ưu tiên dùng hết chiêu (chiêu mạnh trước); chỉ đánh thường khi mọi chiêu đang hồi hoặc thiếu chân khí
    A.t -= dt; let ready = false;
    const nSk = olSkills(o).length; let OD = []; for (let i = nSk - 1; i >= 0; i--) OD.push(i); OD = thuTu(o, p, foe, OD);   // ngũ hành: chiêu nối được chuỗi tương sinh đánh trước
    if (o.auto.skill) for (const i of OD) { const { s, lv } = olSkillOf(st, i); if (!lv || p.cd['sk' + i] > 0 || p.qi < mpOf(o, s)) continue; if (s.long && tlB(o)) continue;
      if (s.t === 'heal' && p.hp > p.maxHp * 0.7) continue; if (s.t === 'pbuff' && p.olPB && p.olPB.t > 2) continue; if (s.t === 'buff' && p.olBufs && p.olBufs[s.name] && p.olBufs[s.name].t > 1) continue;
      ready = true; if (A.t > 0 || p.atkT > 0.05 || p._skq) break; if (olCast(game, i, true)) { A.t = 0.45; break; } ready = false; }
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
  outfitTick(game); tickMaps(game, dt); olBossTick(game, dt); wbTick(game, dt); lootTick(game, dt); khuTick(game, dt); olFxUpdate(dt, game); dtTick(game, dt); teleTick(game, dt); omTick(game, dt); dgTick(game, dt); instTick(game, dt); botTick(game, dt); for (const f of HX.tick) f(game, dt); buocTick(game, dt); bangTick(game, dt); bossAfter(game); giftTick(game, dt);
  // bảng nhiệm vụ ngày trong thành
  { const bd = (game.scene.props || []).find(q => /ol_bangnv/.test(q.img0 || q.img || ''));
    R.nearBoard = !!(bd && Math.hypot(bd.x - p.x, bd.y + 40 - p.y) < 170);
    if (R.nearBoard && input.hit('e') && !ui.dialog && !game._kiep) { ui.panel = 'olquest'; return; } }
  // hồi phục chậm khi không giao chiến
  // gục ngã: hồi sinh tại chỗ hoặc về làng (olsinh.js)
  reviveTick(game, dt); quayTick(game, dt); pbTick(game, dt); ngTick(game, dt); ncTick(game, dt); if (!ui.panel && !ui.dialog && !game._kiep) { if (input.hit('[')) useQk(game, 0); if (input.hit(']')) useQk(game, 1); }
  R.saveT -= dt; if (R.saveT <= 0) { R.saveT = 20; save(st); }
}
// thành hồi sinh theo tu vi: phàm giới · Thượng Thành (cấp 50) · Tiên Cung (đã đăng tiên)
export const olCity = o => olDp(o) >= 2 ? 'ol_tiencung' : o.lv >= 50 ? 'ol_thuongthanh' : 'ol_vanson';
// cổng sang bản đồ chưa mở
globalThis.__olRedir = to => to;   // mỗi tông môn ở một vùng riêng, cổng đi đúng nơi ghi trên bảng
globalThis.__olPortal = g => { const game = G(); if (!olOn(game)) return true;
  if (game._inst) { const p = game.player, a = Math.atan2(p.y - g.y, p.x - g.x); p.x = g.x + Math.cos(a) * (g.r + 40); p.y = g.y + Math.sin(a) * (g.r + 40); addText(p.x, p.y - 140, 'Bấm nút Rời ở trên để thoát', '#ffe9b0', 15); return false; } if (g.tele) { ui.panel = 'oltele'; bus.emit('sfx', 'soul'); return false; }   // trận truyền tống: mở bảng chọn nơi tới
  const lock = OL_LOCKED[g.to] ? `${OL_LOCKED[g.to]} · sắp mở` : OL_ASC.has(olBase(g.to)) && olDp(game.state.ol) < 2 ? 'Tiên môn chỉ mở cho người đã vượt Đăng Tiên Kiếp (cấp 90)' : '';
  if (lock) { const p = game.player; addText(p.x, p.y - 140, lock, '#ffb08a', 18); if (p) { const a = Math.atan2(p.y - g.y, p.x - g.x); p.x = g.x + Math.cos(a) * (g.r + 60); p.y = g.y + Math.sin(a) * (g.r + 60); } return false; } return !globalThis.__olBuonCong || globalThis.__olBuonCong(); };
// nói chuyện với NPC: nhiệm vụ chính trước, rồi cửa hàng / lời thoại thường
globalThis.__olTalk = n => { const game = G(); if (!olOn(game)) return false; if (omTalk(game, n)) return true;
  const id = n.def && n.def.id; if (id === 'tieunhi_') { ui.panel = 'olshop'; ui.olShop = id; return true; }
  if (npcMenu(game, n)) return true;
  if (n.def && n.def.talk && DIALOGUE[n.def.talk]) { startDialog(DIALOGUE[n.def.talk]); return true; } return false; };

// ---------- PHÍM TẮT (bản Online thay toàn bộ phím của bản cốt truyện) ----------
// C nhân vật · I trang bị · K kỹ năng · N nhiệm vụ · M bản đồ · Esc đóng
export function olKeys(game) {
  if (game._kiep) return false;   // đang độ kiếp: không mở bảng / đổi chế độ
  if (ui.ask) { if (input.hit('escape')) ui.ask = null; return true; }
  if (game._sinh && ui.panel === 'olsinh') return true;   // đang gục ngã: phải chọn hồi sinh hoặc về làng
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
const skBtn = []; globalThis.__olTenMap = id => (SCENES[id] || {}).name || '';
// ---------- NÚT CHỨC NĂNG (thu gọn, bấm để mở lưới chức năng) ----------
const MENU = [
  ['Hành trang', 'I', '🎒', g => { ui.bagTab = 'bag'; ui.panel = 'olbag'; }], ['Nhân vật', 'C', '👤', g => { ui.bagTab = 'attr'; ui.panel = 'olbag'; }, o => o.pts > 0],
  ['Thăng cấp', 'L', '⬆', g => { ui.panel = 'ollevel'; }, o => !!globalThis.__olGiftReady && globalThis.__olGiftReady(o)], ['Kỹ năng', 'K', '✦', g => { ui.panel = 'olskill'; }, o => o.skPts > 0], ['Nhiệm vụ', 'N', '📜', g => { ui.panel = 'olmain'; }], ['Khảm ngọc', 'G', '💎', g => { ui.panel = 'olgem'; }], ['Yếm phù', '', '🧧', g => { ui.panel = 'olphu'; }], ['Pháp bảo', '', '🔱', g => { ui.panel = 'olpb'; }], ['Nội công', '', '☯', g => { ui.panel = 'olnc'; }], ['Ngũ hành', '', '🌀', g => { ui.panel = 'olhanh'; }, o => !!(globalThis.__olHanhHot && globalThis.__olHanhHot(o))], ['Nghề ẩn', '', '⚗', g => { ui.ngTab = 'nghe'; ui.panel = 'olnghe'; }], ['Thế lực', '', '🏳', g => { ui.ngTab = 'tl'; ui.panel = 'olnghe'; }],
  ['Hoạt động', 'V', '🏆', g => { ui.panel = 'olact'; }, o => !!globalThis.__olActHot && globalThis.__olActHot(o)], ['Xếp hạng', '', '👑', g => { ui.panel = 'olbxh'; }, o => !!(globalThis.__olBxhHot && globalThis.__olBxhHot(o))], ['Phó bản', 'P', '⛩', g => { ui.panel = 'oldg'; }], ['Quà', 'O', '🎁', g => { ui.panel = 'olgift'; }, (o, g) => !!g._giftReady], ['Vòng quay', '', '🎡', g => openQuay('n')], ['Rút thăm', '', '🎋', g => openQuay('t'), o => !!globalThis.__olThamHot && globalThis.__olThamHot(o)], ['Hồi phục', '', '⚕', g => { ui.panel = 'olvital'; }],
  ['Người chơi', '', '🌐', g => { if (globalThis.__olMoBan) globalThis.__olMoBan('ng'); }, o => !!(globalThis.__olNET && globalThis.__olNET.unread)], ['Tổ đội', 'T', '👥', g => { ui.panel = 'olparty'; }], ['Đạo lữ', '', '💞', g => { ui.yenTab = ''; ui.panel = 'olyen'; }], ['Đi buôn', '', '🐎', g => { ui.buonTab = null; ui.panel = 'olbuon'; }], ['Chợ', '', '🏮', g => { ui.panel = 'olcho'; }], ['Bang hội', 'B', '🏯', g => { ui.panel = 'olclan'; }, o => !!(o.bang && o.bang.q && o.bang.q.some(q => q.have >= q.need && !q.got))], ['Linh thú', 'U', '🐾', g => { ui.panel = 'olpet'; }], ['Tọa kỵ', '', '🦁', g => { ui.panel = 'olthu'; }], ['Trang phục', '', '👘', g => { ui.bagTab = 'cos'; ui.panel = 'olbag'; }], ['Danh hiệu', 'Y', '🏅', g => { ui.panel = 'oltitle'; }],
  ['Trò chuyện', '↵', '💬', g => { if (globalThis.__olOpenChat) globalThis.__olOpenChat(); }], ['Duyệt chiêu', '', '📝', g => { ui.olReview = !ui.olReview; }],
  ['Tài khoản', '', '🔑', g => { globalThis.__olAccMenu && globalThis.__olAccMenu(); }],
  [o => o.pk ? 'PK: bật' : 'PK: tắt', '', '⚔', g => { const o = g.state.ol; if (o.lv < 10) return toast('Cấp 10 mới được bật PK.', false); o.pk = !o.pk; toast(o.pk ? 'Bật PK: đánh được người chơi khác ngoài thành (trừ tổ đội, bang hội)' : 'Tắt PK', false); }, o => !!o.pk],
  ['Giang hồ', '', '⚖', g => { ui.panel = 'olgh'; }, o => !!(globalThis.__olGhHot && globalThis.__olGhHot(o))], ['Tự nhặt', '', '🧲', g => { ui.panel = 'olloot'; }], [o => gfx.anim ? 'Hiệu ứng: bật' : 'Hiệu ứng: tắt', '', '✨', g => toggleFx(), o => !gfx.anim], [o => audio.muted ? 'Âm thanh: tắt' : 'Âm thanh: bật', '', '🔔', g => batTieng(), o => audio.muted],
  ['Đột phá', '', '⚡', g => { ui.panel = 'olbreak'; }, o => !!globalThis.__olBreakReady && globalThis.__olBreakReady(o)], ['Mã quà', '', '🎟', g => { if (globalThis.__olCodeBox) globalThis.__olCodeBox(); }], ['Server', '', '🛰', g => { if (globalThis.__olMoSv) globalThis.__olMoSv(); }], ['Bản truyện Off', '', '🎬', g => sangOff(g)], ['Ngôn ngữ', '', '🌏', g => { ui.panel = 'oltieng'; }], ['Hướng dẫn', '', '📖', g => { ui.hdTu = null; ui.hdPg = 0; ui.hdCh = ui.hdCh || 'dau'; ui.panel = 'olhd'; }],
  ['Bản đồ', 'M', '🗺', g => { ui.worldSel = null; ui.panel = 'olworld'; }], ['Thiền định', 'X', '🪷', g => thienToggle(g), (o, g) => !!(g.player && g.player._v && g.player._v.sit)], ['Thoát kẹt', '', '🧭', g => unstick(g)],
  [o => o.mountOn ? 'Xuống thú' : 'Cưỡi thú', '`', '🦅', g => { if (globalThis.__olToggleMount) globalThis.__olToggleMount(g); }, o => !!o.mountOn],
];
// kẹt trong góc bản đồ: đưa về lối vào (10 giây một lần)
function unstick(g) { const sc = g.scene, p = g.player, n = performance.now(); if (!sc || g._kiep || g._inst || g._dg || p.dead) return toast('Lúc này chưa dùng được.', false); if (n - (g._unsT ?? -1e9) < 10000) return toast('Vừa dùng xong, chờ 10 giây.', false); g._unsT = n; const S = sc.def.spawn || {}, q = S.start || Object.values(S)[0]; if (!q) return; p.x = q[0]; p.y = q[1]; p._csc = null; p.vx = p.vy = 0; toast('Đã đưa về lối vào bản đồ', false); }
// sang trang bản cốt truyện: lưu xong mới đi
function sangOff(g) { askBox({ title: 'Sang bản cốt truyện (Off)?', lines: ['Bản cốt truyện nằm ở một trang riêng, có bản lưu riêng.', 'Nhân vật Online được lưu trước khi đi, quay lại lúc nào cũng được.'], btn: 'Sang bản Off', no: 'Ở lại', fn: () => { save(g.state); try { dispatchEvent(new Event('tld-save')); } catch (e) {} setTimeout(() => { location.href = LINK.off; }, 250); } }); }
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
  if (game._inst || game._dg) return;   // trong phòng riêng: nhường chỗ cho bảng điểm (thanh máu boss nằm dưới hàng nút này)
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
function batTieng() { toggleMute(); toast(audio.muted ? 'Đã tắt âm thanh' : 'Đã bật âm thanh', !audio.muted); hudDirty(); }
export function drawOnlineHud(ctx, game) {
  if (!olOn(game) || game.mode !== 'play' || game.cutscene) return;
  const st = game.state, o = olState(st), p = game.player, C = OL_CLASSES[o.cls];
  // GIAO DIỆN VẼ THEO CỤM: mỗi cụm nằm trên tấm riêng, làm mới 10–30 lần/giây (bấm gì thì làm mới ngay) thay vì vẽ lại ~400 nét mỗi khung
  const B = ui.buttons, D = game._inst, m = gfx.touch || gfx.low ? 1.6 : 1, big = D && (p.dead || D.cd > 0 || !D.ready || D.ban || D.flash > 0);
  if (input.mouse.clicked) hudDirty();
  hudLayer(ctx, 'l', 0, 0, 420, D ? 176 : 420, 62 * m, B, g => { hudPlayer(g, game, o, p, C); hudBuffs(g, game, o, p, 22, 130); if (!game._inst) { drawOmTracker(g, game, 10, 156); drawWbPins(g, game, 10, ui.olTrkMin ? 192 : 262); } });
  hudLayer(ctx, 'r', W - 256, 0, 256, 350, 70 * m, B, g => hudMap(g, game, o, st));
  if (big) { hudTarget(ctx, game); drawInstHud(ctx, game); }   // đếm ngược, gục ngã: chữ lớn giữa màn hình vẽ thẳng
  else {
    hudLayer(ctx, 'c', D ? 260 : 300, 0, D ? 900 : 740, 180, 56 * m, B, g => { hudTarget(g, game); drawDgHud(g, game); drawInstHud(g, game); drawBossHud(g, game); for (const f of HX.hudC) f(g, game); });
    if (D) hudLayer(ctx, 'cl', 0, 150, 440, 300, 90 * m, [], g => { const n = B.length; drawInstHud(g, game); B.length = n; });   // danh sách đồng đội, tin chiến trận bên trái
  }
  drawOlMenu(ctx, game, o);
  if (game._thienTxt && !ui.panel && p && p._v && p._v.sit) { const a = 0.75 + 0.25 * Math.sin(performance.now() / 500); ctx.save(); ctx.globalAlpha = a; txt(ctx, game._thienTxt, W / 2, H - 168, 16, '#d6f4ff', { align: 'center', bold: true, stroke: 4 }); ctx.restore(); }
  hudLayer(ctx, 's', W - 316, H - 426, 316, 426, 40 * m, B, g => hudSkills(g, game, o, p, C));
  if (ui.olReview && globalThis.__olReviewDraw) globalThis.__olReviewDraw(ctx, game);
  // đan dược giữa dưới · thanh kinh nghiệm
  hudLayer(ctx, 'p', W / 2 - 190, H - 100, 380, 100, 60 * m, B, g => { potSlot(g, game, W / 2 - 31, H - 46, 'hp', 'Q'); potSlot(g, game, W / 2 + 31, H - 46, 'mp', 'F'); if (o.lv >= 50) { qkSlot(g, game, 0, W / 2 + 92, H - 46, useQk); qkSlot(g, game, 1, W / 2 + 142, H - 46, useQk); } ncHud(g, o, W / 2 - 100, H - 48); });
  hudLayer(ctx, 'e', 0, H - 14, W, 14, 160 * m, B, g => hudExp(g, o));
  drawVitalHud(ctx, game, 0, 0, true); klHud(ctx, game); instOver(ctx, game); for (const f of HX.hudTop) f(ctx, game);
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
  txt(ctx, String(o.lv), lx, ly + 5, 14, '#2a1406', { align: 'center', bold: true, flat: true });
  txt(ctx, o.nm || C.who, x + 102, y + 28, 16, karma(o) >= PK_RED ? '#ff5a4a' : rgb(C.col), { bold: true, max: 116 }); const nw = Math.min(116, ctx.measureText(o.nm || C.who).width); txt(ctx, `LC ${fmt(powerOf(statsNow(game, p)))}`, x + 110 + nw, y + 28, 12, '#ffd76a', { bold: true, max: 82 }); txt(ctx, C.name, x + w - 12, y + 28, 12, DIM, { align: 'right', max: 58 });
  txt(ctx, olTitle(o.lv), x + 102, y + 45, 12, '#e6c2ff', { max: 220 });
  const t = p._hudT = p._hudT || { hp: 1, mp: 1 }, kh = p.hp / p.maxHp, km = p.qi / p.maxQi;
  const n1 = performance.now(), ds = Math.min(0.25, (n1 - (t.at || n1)) / 1000); t.at = n1; t.hp = Math.max(kh, t.hp - 0.24 * ds); t.mp = Math.max(km, t.mp - 0.36 * ds);
  gbar(ctx, x + 102, y + 52, w - 114, 18, kh, '#ff8a76', '#9c1e18', `${fmt(p.hp)} / ${fmt(p.maxHp)}`, t.hp);
  gbar(ctx, x + 102, y + 74, w - 114, 13, km, '#8cc4ff', '#1f4592', `${fmt(p.qi)} / ${fmt(p.maxQi)}`, t.mp);
  const need = olExpNeed(o.lv), ke = o.lv >= olCap(o) ? Math.min(1, o.exp / need) : o.exp / need;
  gbar(ctx, x + 102, y + 91, w - 114, 5, ke, '#ffe9a0', '#c8902a');
}
// ---- trạng thái / bùa lợi dưới khung nhân vật ----
function hudBuffs(ctx, game, o, p, x, y) {
  const v = p._v || {}, safe = OL_SAFE[game.scene.id], chips = [];
  chips.push(v.sit ? ['☯', '#bfe3ff', 'Thiền'] : safe ? ['☘', '#9fe68a', 'Thành'] : (v.ct ?? 99) < OL_VITAL.outT ? ['⚔', '#ff8a7a', 'Chiến'] : ['☯', '#d8f0c0', 'Nghỉ']);
  if (v.hot && v.hot.hp) chips.push(['♥', '#7dff9a', (v.hot.hp.n * 0.5).toFixed(0) + 's']);
  if (v.hot && v.hot.mp) chips.push(['◆', '#8fd0ff', (v.hot.mp.n * 0.5).toFixed(0) + 's']);
  if (o.dblMs > 0) chips.push(['×2', '#ffd76a', Math.ceil(o.dblMs / 60000) + 'p']);
  { const D = danCon(o); if (D) chips.push(['◉', '#ffb08a', Math.ceil(D.left / 60000) + 'p']); for (const f of HX.chips) chips.push(...f(o)); }
  if (o.khu === 2) chips.push(['K2', '#9ff4ff', Math.ceil((o.k2Ms || 0) / 60000) + 'p']);
  if (p.olBuf) chips.push(['⛨', '#ffe08a', Math.ceil(p.olBuf.t) + 's']);
  if (pbBuffed(p)) chips.push(['✦', '#ffe28a', Math.ceil((p._pbOn - performance.now()) / 1000) + 's']);
  if (p.olPB) chips.push(['✧', '#bfe8ff', Math.ceil(p.olPB.t) + 's']);
  { const b = tlB(o); if (b) chips.push(['⚑', '#ffe28a', Math.ceil((b.end - Date.now()) / 60000) + 'p']); const n = Object.keys(o.danl || {}).filter(k => danOn(o, k)); if (n.length) chips.push(['●', '#ff9adf', Math.ceil(Math.min(...n.map(k => o.danl[k].end - Date.now())) / 60000) + 'p']); const q = game._tran; if (q) chips.push(['✺', `rgb(${q.col})`, Math.ceil(q.T - q.t) + 's']); }
  for (const q of dtList(p)) chips.push(['', `rgb(${q.D.col.join(',')})`, Math.ceil(q.left) + 's', q.D]);
  for (const q of phuChips(p)) chips.push(['', q.on ? `rgb(${q.q.col.join(',')})` : '#8a7a60', q.s, null, q.q, q.g]);
  { const kn = karma(o); if (o.pk || kn) chips.push(['☠', kn >= PK_RED ? '#ff3a2a' : '#ff8a6a', kn ? String(kn) : 'PK']); }
  if (o.mountOn) chips.push(['🐎', '#d9c7a0', '']);
  if (v.sit) { const s = `Thiền định · mỗi 10 giây +${thienExp(o).toLocaleString('vi-VN')} kinh nghiệm`; game._thienTxt = s; } else game._thienTxt = null;
  ui.buttons.push({ x: x - 6, y: y - 4, w: 34, h: 38, onClick: () => thienToggle(game) });   // chạm biểu tượng trạng thái để ngồi thiền / đứng dậy
  chips.forEach(([g, c, s, D, ic, gr], i) => { chip(ctx, x + i * 34, y, g, c, s); if (D) dtIconOf(ctx, D, x + i * 34, y, 27); if (ic) phuCell(ctx, ic, gr || 5, x + i * 34, y, 28); });
}
// ---- bản đồ nhỏ + nút treo máy + bạc (phải trên) ----
function hudMap(ctx, game, o, st) {
  const sc = game.scene, mm = sc.mini, p = game.player, w = 232, x = W - w - 10, y = 10, mw = w - 16, mh = 132; panel(ctx, x, y, w, mh + 54);
  if (mm) { ctx.save(); ctx.beginPath(); ctx.roundRect(x + 8, y + 8, mw, mh, 6); ctx.clip(); ctx.drawImage(mm, x + 8, y + 8, mw, mh);
    const X = v => x + 8 + v / sc.def.w * mw, Y = v => y + 8 + v / sc.def.h * mh;
    for (const e of game.enemies) if (!e.dead && e.group === 'ol') { ctx.fillStyle = e.olKind === 'world' ? '#d070ff' : e.olKind === 'boss' ? '#ff3030' : e.olKind === 'elite' ? '#ffb040' : 'rgba(255,140,110,0.9)'; const r = e.olKind === 'world' ? 6 : e.olKind === 'boss' ? 4 : 2; ctx.fillRect(X(e.x) - r / 2, Y(e.y) - r / 2, r, r); }
    const dot = (q, c, r = 3) => { ctx.fillStyle = '#120a06'; ctx.beginPath(); ctx.arc(X(q.x), Y(q.y), r + 1, 0, 7); ctx.fill(); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(X(q.x), Y(q.y), r, 0, 7); ctx.fill(); };   // đạo hữu, đồng đội, đối thủ do máy điều khiển, linh kỳ
    for (const q of globalThis.__olBotActors()) dot(q, '#cfe6ff', 2); for (const q of game.allies) if (q.isHero && !q.dead) dot(q, '#7fe08a'); for (const q of game.enemies) if (q.isHero && !q.dead) dot(q, q.rv && (q.tn || q.san) ? '#ffd76a' : q.rv && q.friendly ? '#d98a5a' : '#ff6a5a', q.rv && (q.tn || q.san) ? 5 : 3); for (const f of HX.mini) f(dot, game, (a, b, c, r) => { ctx.fillStyle = c; ctx.strokeStyle = '#120a06'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(a), Y(b) - r); ctx.lineTo(X(a) + r, Y(b)); ctx.lineTo(X(a), Y(b) + r); ctx.lineTo(X(a) - r, Y(b)); ctx.closePath(); ctx.fill(); ctx.stroke(); }, ctx, X, Y); for (const q of globalThis.__olInstActors()) if (q.own != null) dot(q, q.own > 0 ? '#5aa0ff' : q.own < 0 ? '#ff5a3a' : '#f3ead0', 5);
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
  txt(ctx, sc.def.name, x + w / 2, y + mh + 28, 14, GOLD, { align: 'center', bold: true, max: w - 48 });
  txt(ctx, game._inst ? 'Phòng riêng của hoạt động' : globalThis.__olKhu6 && globalThis.__olKhu6(game) ? 'Đường buôn · không có quái' : room && m.boss ? `Phòng boss · cấp ${m.boss[2]}` : m ? (m.vl ? `Bãi quái cấp ${m.lv[0]}–${m.lv[1]} · thưởng ×3` : m.dyn ? 'Quái theo cấp của ngươi · dễ rơi phù, ngọc' : `Quái cấp ${m.lv[0]}–${m.lv[1]}`) : OL_SAFE[sc.id] ? 'Vùng an toàn' : '', x + w / 2, y + mh + 44, 11, m ? '#ffcf9a' : '#9fe68a', { align: 'center' });
  ctx.fillStyle = net ? '#6fe07a' : '#8a7a66'; ctx.beginPath(); ctx.arc(x + 16, y + mh + 24, 4, 0, 7); ctx.fill();
  // ba nút tròn: tự đánh · tự chiêu · thuốc
  const by = y + mh + 86, T = [['⚔', 'Tự đánh', 'H', !!st.autoFight, () => { st.autoFight = !st.autoFight; if (!st.autoFight) globalThis.__autoMove = null; }],
    ['✦', 'Tự chiêu', '', !!o.auto.skill, () => { o.auto.skill = !o.auto.skill; }],
    ['⚕', o.auto.pot ? `Thuốc ${Math.round(o.auto.hpAt * 100)}%` : 'Thuốc tắt', '', !!o.auto.pot, () => { ui.panel = 'olvital'; }],
    ['🧲', 'Tự nhặt', '', !!lootCfg(st).on, () => { ui.panel = 'olloot'; }]];
  T.forEach(([g, nm, key, on, fn], i) => { const cx = x + 30 + i * 59; orb(ctx, cx, by, 23, on ? [200, 150, 60] : [70, 58, 48], { active: on });
    txt(ctx, g, cx, by + 7, 20, on ? '#fff6d0' : '#cdbfa6', { align: 'center', bold: true }); txt(ctx, nm, cx, by + 40, 11, on ? '#ffe28a' : DIM, { align: 'center', bold: true, stroke: 3 });
    if (key) badge(ctx, cx + 18, by - 18, key); ui.buttons.push({ x: cx - 26, y: by - 26, w: 52, h: 52, onClick: fn }); });
  // nút bật / tắt hiệu ứng động (dưới nút Tự nhặt)
  { const cx = x + 30 + 3 * 59, cy = by + 68, on = gfx.anim; orb(ctx, cx, cy, 19, on ? [200, 150, 60] : [70, 58, 48], { active: on });
    txt(ctx, '✨', cx, cy + 6, 16, on ? '#fff6d0' : '#8a7a68', { align: 'center', bold: true }); if (!on) { ctx.strokeStyle = '#ff8a70'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 11, cy + 11); ctx.lineTo(cx + 11, cy - 11); ctx.stroke(); }
    txt(ctx, 'Hiệu ứng', cx, cy + 33, 11, on ? '#ffe28a' : DIM, { align: 'center', bold: true, stroke: 3 });
    ui.buttons.push({ x: cx - 24, y: cy - 22, w: 48, h: 56, onClick: toggleFx }); }
  // nút bật / tắt âm thanh
  { const cx = x + 30 + 2 * 59, cy = by + 68, on = !audio.muted; orb(ctx, cx, cy, 19, on ? [200, 150, 60] : [70, 58, 48], { active: on }); if (!cell(ctx, 'olu_icmoi', 4, 4, on ? 6 : 7, cx, cy, 30)) txt(ctx, on ? '🔔' : '🔕', cx, cy + 6, 15, '#fff6d0', { align: 'center' });
    txt(ctx, on ? 'Âm thanh' : 'Tắt tiếng', cx, cy + 33, 11, on ? '#ffe28a' : '#ff9a7a', { align: 'center', bold: true, stroke: 3 }); ui.buttons.push({ x: cx - 24, y: cy - 22, w: 48, h: 56, onClick: () => batTieng() }); }
  // chọn khu (góc dưới phải bản đồ nhỏ)
  if (!game._dg && !game._inst && !(m && m.vl)) { const k = o.khu || 1, kx = x + w - 78, ky = y + mh - 16; ctx.fillStyle = k === 2 ? 'rgba(120,80,10,0.92)' : 'rgba(20,14,8,0.85)'; ctx.beginPath(); ctx.roundRect(kx, ky, 66, 20, 10); ctx.fill();
    ctx.strokeStyle = k === 2 ? '#ffd76a' : GOLD; ctx.lineWidth = 1; ctx.stroke(); txt(ctx, `Khu ${k}`, kx + 33, ky + 14, 11, k === 2 ? '#ffe9a0' : INK, { align: 'center', bold: true });
    ui.buttons.push({ x: kx, y: ky, w: 66, h: 20, onClick: () => toast('Đến Bia Đá Phân Khu (gần lối vào bản đồ) để đổi khu.', false) }); }
}
// ---- khung mục tiêu (giữa trên): con quái vừa đánh ----
function hudTarget(ctx, game) {
  const p = game.player, gh = p && p._ghimC ? conGhim(game, p) : null, e = gh || (p && p._olTgt); if (!e || e.dead || e.lmach || !game.enemies.includes(e) || (!gh && performance.now() - (p._olTgtT || 0) > 8000) || e._key) return; const I = game._inst; if (I && (I.kind === 'duel' || I.kind === 'than' || I.kind === 'tamma' || I.kind === 'thi' || e === I.boss)) return;   // các chế độ này có thanh máu riêng
  const w = 320, x = I || game._dg ? W / 2 - w / 2 : 662, y = I ? I.kind === 'war' ? 104 : I.kind === 'son' || I.kind === 'lien' ? 130 : I.boss && !I.boss.dead ? 128 : 74 : game._dg ? 82 : 12, boss = e.olKind === 'boss', el = e.olKind === 'elite';
  panel(ctx, x, y, w, 48, { col: boss ? '#ff6a5a' : el ? '#ffb040' : undefined });
  txt(ctx, (e.olName || (e.d && e.d.name) || 'Quái').replace(/ · Cấp \d+$/, ''), x + 14, y + 20, 14, boss ? '#ff9a8a' : el ? '#ffcf8a' : INK, { bold: true, max: 190 });
  txt(ctx, e.tru ? 'Cứ điểm' : e._xe ? 'Thú chở hàng' : `${boss ? 'BOSS · ' : el ? 'Tinh anh · ' : ''}Cấp ${e.olLv} · ${e.isHero ? '' : e.olDao === 'p' ? 'Chính' : 'Ma'}`.replace(/ · $/, ''), x + w - 14, y + 20, 12, boss ? '#ff9a8a' : e.olDao === 'p' ? '#ffe2a0' : '#d9b0ff', { align: 'right', bold: boss }); dtList(e).slice(0, 3).forEach((q, i) => dtIconOf(ctx, q.D, x + w - 16 - i * 24, y + 57, 24));
  const n1 = performance.now(), t = e._hudT = Math.max(e.hp / e.maxHp, (e._hudT ?? 1) - 0.36 * Math.min(0.25, (n1 - (e._hudA || n1)) / 1000)); e._hudA = n1;
  gbar(ctx, x + 12, y + 28, w - 24, 12, e.hp / e.maxHp, '#ff7a5a', '#8a1a12', `${fmt(e.hp)} / ${fmt(e.maxHp)}`, t); if (gh) ghimNut(ctx, game, x, y, w, 48);
}
// ---- vòng kỹ năng (phải dưới) ----
const SK_POS = [[100, 180], [100, 210], [100, 240], [100, 270], [178, 192], [178, 220], [178, 248], [178, 276], [178, 163]];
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
  olSkills(o).forEach((s0, i) => { const [r, an] = SK_POS[i], a = an * Math.PI / 180, x = cx0 + Math.cos(a) * r, y = cy0 + Math.sin(a) * r, { s, lv } = olSkillOf(game.state, i), R = 29;
    const cd = Math.max(0, p.cd['sk' + i] || 0), cdm = s.long ? s.cd : s.cd * skCdK(Math.max(1, skLvOf(s, lv, S1))) * (1 - S1.cdr), lowMp = lv && p.qi < mpOf(o, s);
    orb(ctx, x, y, R, lv ? C.col : [70, 62, 56], { dim: !lv }); const hasIc = s.ext ? extIcon(ctx, s, x, y, R - 3, !lv) : s.t === 'pbuff' ? (txt(ctx, '✧', x, y + 8, 22, lv ? '#fff' : '#9a8a78', { align: 'center', bold: true }), true) : skIcon(ctx, o.cls, i, x, y, R - 3, !lv, s.oart && s.art);
    if (lv) { cdSweep(ctx, x, y, R - 3, cd / cdm);
      if (cd > 0.05) txt(ctx, cd >= 120 ? Math.ceil(cd / 60) + 'p' : cd >= 1 ? String(Math.ceil(cd)) : cd.toFixed(1), x, y + 6, 17, '#fff', { align: 'center', bold: true, stroke: 3 });
      else if (!hasIc) txt(ctx, s.name.split(' ')[0], x, y + 5, 13, '#fff', { align: 'center', bold: true, stroke: 3, max: R * 1.7 });
      if (lowMp) { ctx.fillStyle = 'rgba(40,80,200,0.38)'; ctx.beginPath(); ctx.arc(x, y, R - 3, 0, 7); ctx.fill(); }
      badge(ctx, x + R * 0.62, y + R * 0.7, String(lv), '#fff', 'rgba(30,20,10,0.92)', 9); }
    else { txt(ctx, '🔒', x, y + 2, 13, '#cdbfa6', { align: 'center' }); txt(ctx, o.lv < s.lv ? `Cấp ${s.lv}` : 'Học (K)', x, y + 16, 9, '#e8dcc0', { align: 'center', bold: true, stroke: 2 }); }
    { const hh = hanhCua(o, i); if (hh) { cell(ctx, 'olu_nh', 4, 4, HANH[hh].orb, x + R * 0.68, y - R * 0.6, 21); if (lv && cd <= 0.05 && canHanh(o, p._ghim && !p._ghim.dead ? p._ghim : p._olTgt) === hh) { ctx.strokeStyle = rgb(HANH[hh].col, 0.95); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, R + 3, 0, 7); ctx.stroke(); } } }
    badge(ctx, x - R * 0.66, y - R * 0.66, String(i + 1));
    ui.buttons.push({ x: x - R, y: y - R, w: R * 2, h: R * 2, onClick: () => olCast(game, i) });
    if (Math.hypot(input.mouse.x - x, input.mouse.y - y) < R && performance.now() - input.mouse.moved < 4000) tip = { s, lv, x, y, i }; });
  if (tip) { const { s, lv } = tip, k = skK(s, Math.max(1, skLvOf(s, lv, S1))), w = 270, tx = W - w - 12, ty = H - 418;
    panel(ctx, tx, ty, w, 98, { r: 10 });
    txt(ctx, `${s.name}`, tx + 12, ty + 22, 15, rgb(C.col), { bold: true }); txt(ctx, lv ? `Cấp ${lv}/${OL_SKMAX}` : `Mở ở cấp ${s.lv}`, tx + w - 12, ty + 22, 11, '#ffe28a', { align: 'right' });
    txt(ctx, s.desc, tx + 12, ty + 44, 11, INK, { max: w - 24 });
    txt(ctx, `${!NODMG.has(s.t) ? Math.round(k * 100) + '% công · ' : ''}${mpOf(o, s)} chân khí · hồi ${s.long ? Math.round(s.cd / 60) + ' phút' : s.cd + 's'}`, tx + 12, ty + 66, 11, DIM, { max: w - 24 });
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
export const TYPE_NAME = { bolt: 'Bay tới từng mục tiêu', hit: 'Giáng lên từng mục tiêu', pbuff: 'Hộ thể tổ đội', multi: 'Nhiều mục tiêu · vật bay', chain: 'Nảy mục tiêu · vật bay', storm: 'Mưa vật bay', pin: 'Đơn mục tiêu · vật bay', drop5: 'Diện rộng · tối đa 5 mục tiêu', proj: 'Phóng xa', cone: 'Chém quạt', nova: 'Quanh thân', strike: 'Giáng điểm', rain: 'Nhiều đợt', dash: 'Lướt chém', buff: 'Tự cường hóa', heal: 'Hồi phục' };
export const PAS_NAME = { atk: 'Công lực', hp: 'Khí huyết', red: 'Giảm sát thương', crit: 'Chí mạng', critd: 'Sát thương chí mạng', dodge: 'Né tránh', spd: 'Tốc chạy', ms: 'Hút khí', qi: 'Chân khí', hpReg: 'Hồi máu/5s', mpReg: 'Hồi khí/5s', def: 'Phòng thủ', defp: 'Phòng thủ %', lost: 'Hồi máu đã mất', cdr: 'Giảm hồi chiêu', pen: 'Xuyên giáp', counter: 'Phản đòn', dmg: 'Sát thương' };
export const fmtB = (k, v) => k === 'crit' ? (Math.round(v * 10) / 10) + '%' : k === 'qi' || k === 'hpReg' || k === 'mpReg' || k === 'def' ? Math.round(v) : (Math.round(v * 1000) / 10) + '%';
export function learnPas(game, i) { const o = olState(game.state), ps = olPas(o)[i], n = (o.pas[i] || 0) + 1, need = olPasNeed(ps, n), cost = olSkGold(ps, n) * 2;
  if (n > OL_SKMAX) return; if (o.lv < need) return toast(`${ps.name} cấp ${n} cần nhân vật cấp ${need}.`, false);
  if (o.skPts <= 0) return toast('Hết điểm kỹ năng.', false); if (o.gold < cost) return toast(`Cần ${cost} bạc.`, false);
  o.skPts--; o.gold -= cost; o.pas[i] = n; olRefresh(game); bus.emit('sfx', 'upgrade'); save(game.state); }
// ---------- CỬA HÀNG (Thương nhân / Dược sư / Tiểu nhị) ----------
export function drawOlShop(ctx, game) {
  const st = game.state, o = olState(st), list = Object.entries(OL_ITEMS), N = 3, R = Math.ceil(list.length / N), rh = Math.min(108, (H - 130) / R), cw = 396;
  const [x, y, w] = frame(ctx, ui.olShop === 'ol_duocsu' ? 'Dược Phòng' : 'Cửa Hàng', 1244, 92 + R * rh), vn = n => Math.round(n).toLocaleString('vi-VN');
  text(ctx, `Bạc: ${vn(o.gold)}`, x + w / 2, y + 62, 17, '#ffd76a', { align: 'center', bold: true });
  list.forEach(([id, it], i) => {
    const cx = x + 16 + (i % N) * (cw + 12), yy = y + 76 + Math.floor(i / N) * rh, ok = o.lv >= (it.lv || 1), bh = rh - 9;
    ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(cx, yy, cw, bh, 9); ctx.fill(); ctx.globalAlpha = ok ? 1 : 0.45; if (globalThis.__olPotIcon) globalThis.__olPotIcon(ctx, it, cx + 8, yy + (bh - 66) / 2, 66); ctx.globalAlpha = 1;
    text(ctx, it.name, cx + 84, yy + 24, 16, rgb(it.col), { bold: true, max: 230 }); text(ctx, `có ${o.items[id] || 0}`, cx + cw - 12, yy + 24, 13.5, INK, { align: 'right', bold: true });
    { ctx.font = `12.5px ${FONT}`; const L = []; let l = ''; for (const k of tach(it.desc)) { const n = l ? l + ' ' + k : k; if (ctx.measureText(n).width > cw - 98 && l) { L.push(l); l = k; } else l = n; } if (l) L.push(l); L.slice(0, 2).forEach((q, k) => text(ctx, q, cx + 84, yy + 43 + k * 15, 12.5, DIM, { max: cw - 96 })); }
    text(ctx, `${vn(it.price)} bạc${it.lv > 1 ? ` · cấp ${it.lv}` : ''}`, cx + 84, yy + bh - 13, 14, ok ? '#ffd76a' : '#ff9a7a', { bold: true, max: 120 });
    const buy = n => { const c = it.price * n; if (o.gold < c) { toast('Không đủ bạc.', false); return; } o.gold -= c; o.items[id] = (o.items[id] || 0) + n; bus.emit('sfx', 'ding'); save(st); };
    const B = (s, n, bx, bw, pr) => button(ctx, s, cx + cw - bx, yy + bh - 35, bw, 28, () => n ? buy(n) : hoiSo(`Mua ${it.name}`, `Giá ${vn(it.price)} bạc một phần · đủ bạc mua ${vn(Math.floor(o.gold / it.price))}`, buy, 99999), { size: 13, primary: pr }); if (it.nb) B('Mua 1', 1, 92, 82, o.gold >= it.price); else { B('Mua 1', 1, 188, 58, false); B('Mua 10', 10, 127, 62, false); B('Nhập số', 0, 62, 56, o.gold >= it.price); }
  });
}
// ---------- CHỌN NHÂN VẬT (tối đa 3 mỗi tài khoản) ----------
