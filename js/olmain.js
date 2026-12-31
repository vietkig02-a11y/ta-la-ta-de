// NHIỆM VỤ CHÍNH bản Online: cốt truyện 9 hồi, 28 nhiệm vụ nhiều bước, cấp 1 → 100 (nội dung ở olcot.js).
// NPC có dấu ! (giao) và ? (bước kế tiếp). "Chỉ đường": vẽ lối đi tới bước đang làm. "Tự đi": người tự chạy tới đó (omRoute).
// Bước: gặp người · hạ quái · nhặt tang vật · xem xét hiện trường · giao đấu nhân vật cốt truyện · lựa chọn · làm một việc (rèn, đột phá)
import { KIN } from './hk.js?v=742025';
import { panel } from './olui.js?v=742025';
import { W, H as SH, bus, input } from './core.js?v=742025';
import { SCENES, CHARACTERS, ENEMIES, NPC_SPOTS } from './data.js?v=742025';
import { ui, button, toast, note, FONT, startDialog } from './ui.js?v=742025';
import { addFx, addText, pfx, fx } from './combat.js?v=742025';
import { save } from './quest.js?v=742025';
import { atlases } from './entities.js?v=742025';
import { olExpNeed, olGiam, OL_MAPS, OL_LOCKED, OL_ITEMS, OL_SECT, OL_REGION, OL_CLASSES, olHome, olDp } from './oldata.js?v=742025';
import { OL_LOAI } from './olquai.js?v=742025';
import { olGainExp, olState, spawnMob, statsNow } from './online.js?v=742025';
import { judge } from './olluat.js?v=742025';
import { ccOf } from './olcc.js?v=742025';
import { skCast, skImg } from './olskfx.js?v=742025';
import { drawMark, boomMark } from './olketlieu.js?v=742025';
import { ogMake, ogGive, ogState, ogName, OG_Q, OG_SLOTS } from './olgear.js?v=742025';
import { spreadPoints, navSteer, navClear, walkable, los } from './olnav.js?v=742025';
import { teleBusy } from './oltele.js?v=742025';
import { giveMat, OL_MATS, OL_MATS2 } from './olbreak.js?v=742025';
import { art } from './olart.js?v=742025';
import { OM, OM_HOI, OL_QITEMS, OL_QIC, OL_DICH, H, HS } from './olcot.js?v=742025';
import { tach } from './olngu.js?v=742025';

const GOLD = '#d9b56a', INK = '#f3e9d2', DIM = '#b9ab8e', OKC = '#9fe68a';
function text(ctx, s, x, y, sz = 16, col = INK, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.textAlign = o.align || 'left'; ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.fillText(s, x + 1, y + 1.5, o.max); ctx.fillStyle = col; ctx.fillText(s, x, y, o.max); }
const VD = 'ol_matinh', G = () => KIN.__tldGame;

// đối thủ cốt truyện ghi vào bảng quái để sinh ra được (bảng quái của bản Online chỉ có quái săn và boss)
for (const [id, q] of Object.entries(OL_DICH)) ENEMIES[id] = { char: q.c, realm: 5, hp: 260, dmg: 21, speed: q.spd, sight: 1200, reach: 90, windup: 0.5, scale: q.sc || 0.95, name: CHARACTERS[q.c].name, atk: q.atk, fx: { col: q.col.split(',').map(Number), kind: q.atk === 'slash' ? 'slash' : 'palm' }, skills: [] };

// ---------- hình vật phẩm nhiệm vụ (olu_nv.webp, 4×4 ô 128) ----------
export function qIcon(ctx, id, x, y, s) {
  const i = OL_QIC.indexOf(id), im = art('olu_nv'); if (!im) return false;
  if (i < 0) return false; ctx.drawImage(im, (i % 4) * 128, (i >> 2) * 128, 128, 128, x, y, s, s); return true;
}

// ---------- trạng thái ----------
const OLDLV = [1, 1, 3, 5, 7, 8, 9, 9, 9, 10, 11, 13, 14, 16, 18, 19, 21, 24, 26, 28, 30];   // chuỗi 21 nhiệm vụ cũ: chuyển sang nhiệm vụ mới cùng cấp
export function omState(st) {
  const o = olState(st); let m = o.mq;
  if (!m || m.v !== 2) { const L = m ? (OLDLV[m.i] ?? 31) : 1, i = OM.findIndex(q => q.lv >= L); m = o.mq = { v: 2, i: i < 0 ? OM.length : i, s: 'avail', k: 0, n: 0, fl: {} }; o.qitems = {}; }
  return m;
}
// tông môn của người chơi: thay ô trống trong lời thoại và địa điểm
const XUONGNUI = {
  ol_vandao: 'Ra cổng nam, theo Vấn Kiếm Sơn Đạo xuống Thiên Kiếm Sơn Thành. Sứ giả truyền tống ở đó sẽ đưa ngươi tới Thành Vân Sơn, tìm Lính gác bậc đá, hắn sẽ chỉ việc cho ngươi.',
  ol_thaihuyen: 'Ra cổng nam, theo Thanh Vân Lĩnh xuống Vạn Thú Lâm, đi lên phía bắc khu rừng là tới Thành Vân Sơn. Tìm Lính gác bậc đá, hắn sẽ chỉ việc cho ngươi.',
  ol_quylinh: 'Ra cổng nam, theo Thiền Lâm Cổ Đạo tới Lạc Dương Đế Thành, rồi qua Vạn Trúc Lâm và Vạn Thú Lâm là tới Thành Vân Sơn (ngại đường xa thì nhờ Sứ giả truyền tống trong thành). Tìm Lính gác bậc đá, hắn sẽ chỉ việc cho ngươi.',
  ol_tamma: 'Ra cổng nam, theo U Hồn Sơn Đạo xuống Kim Lăng Thương Thành. Sứ giả truyền tống ở đó sẽ đưa ngươi tới Thành Vân Sơn (đi bộ thì qua Bến cảng Hải Giác), tìm Lính gác bậc đá, hắn sẽ chỉ việc cho ngươi.',
  ol_honghoa: 'Ra cổng nam, theo Liên Hồ Thủy Đạo tới Kim Lăng Thương Thành. Sứ giả truyền tống ở đó sẽ đưa ngươi tới Thành Vân Sơn, tìm Lính gác bậc đá, hắn sẽ chỉ việc cho ngươi.',
};
const home = st => olHome(st.ol), homeHS = st => (OL_REGION[home(st)] || OL_REGION[VD])[0];
const SQ = {};
function sectQ(q, st) {
  const h = home(st), key = h + ':' + q.id; if (SQ[key]) return SQ[key];
  const [sn, hall] = OL_SECT[h] || OL_SECT[VD], R = OL_REGION[h] || OL_REGION[VD];
  const tx = t => t.replace(/\{S\}/g, sn).replace(/\{D\}/g, hall).replace(/\{R\}/g, R[1]), sc = v => v === H ? h : v === HS ? R[0] : v, L = a => a && a.map(([w, t, nm]) => [w, tx(t), nm]);
  let talk = L(q.talk); if (q.xn && XUONGNUI[h]) talk = [['truonglao_b', XUONGNUI[h]]];
  return (SQ[key] = { ...q, name: tx(q.name), giver: [sc(q.giver[0]), q.giver[1]], talk, steps: q.steps.map(s => ({ ...s, map: sc(s.map), at: s.at && [sc(s.at[0]), s.at[1]], say: L(s.say), end: L(s.end), tx: s.tx && tx(s.tx), opts: s.opts && s.opts.map(p => ({ ...p, say: L(p.say) })) })) });
}
export const omCur = st => { const m = omState(st); return OM[m.i] ? { q: sectQ(OM[m.i], st), m } : null; };
const stepOf = c => c.m.s === 'doing' ? c.q.steps[c.m.k] : null;
const npcDef = (id, sid) => ((SCENES[sid] && SCENES[sid].npcs) || []).find(x => x.id === id);
const npcName = (id, sid) => { const n = npcDef(id, sid); return (n && n.label) || (CHARACTERS[id] && CHARACTERS[id].name) || id; };
const sceneName = sid => (SCENES[sid] && SCENES[sid].name) || (OL_MAPS[sid] && OL_MAPS[sid].name) || sid;
const foeName = k => (OL_LOAI[k] || {}).name || k;
// người nói: 'me' = nhân vật đang chơi · '@ma' = Tâm Ma mang hình của chính mình · nhãn NPC trên bản đồ được ưu tiên
function lines(game, L, sid) { const me = olState(game.state).cls; return (L || []).map(([w, t, nm]) => w === 'me' ? [me, t, 'dialogue', olState(game.state).nm] : w === '@ma' ? [me, t, 'dialogue', 'Tâm Ma'] : [w, t, w === 'narrator' ? 'narration' : 'dialogue', nm || (sid && npcDef(w, sid) || {}).label]); }

const HIGH = lv => lv < 33 ? 'ol_phudao' : lv < 35 ? 'ol_kiemtrung' : lv < 37 ? 'ol_diacung' : lv < 41 ? 'ol_mavuc' : lv < 45 ? 'ol_loitrach' : lv < 48 ? 'ol_huyethai' : lv < 51 ? 'ol_thienkiep' : lv < 54 ? 'ol_duocvien' : lv < 56 ? 'ol_vanhai' : lv < 58 ? 'ol_longuyen' : lv < 61 ? 'ol_loidai' : lv < 66 ? 'ol_manhoang' : lv < 71 ? 'ol_hoangtuyen' : lv < 76 ? 'ol_bangviem' : lv < 81 ? 'ol_thienco' : lv < 86 ? 'ol_tinhha' : lv < 91 ? 'ol_dangtien' : lv < 96 ? 'ol_bonglai' : 'ol_daotri';   // vùng cấp 31–100
function suggestSid(lv, st) { return lv < 7 ? homeHS(st) : lv < 9 ? 'ol_truclam' : lv < 15 ? 'ol_vanthu' : lv < 17 ? 'ol_haigiac' : lv < 20 ? 'ol_bangphong' : lv < 24 ? 'ol_quanhung' : lv < 27 ? 'ol_umminh' : lv < 31 ? 'ol_hoadiem' : HIGH(lv); }

function stepText(st, s, m) {
  const o = olState(st), at = s.map ? ` · ${sceneName(s.map)}` : '';
  switch (s.t) {
    case 'talk': case 'ask': return `Gặp ${npcName(s.at[1], s.at[0])} (${sceneName(s.at[0])})`;
    case 'kill': return `Hạ ${foeName(s.key)} ${m ? Math.min(m.n, s.n) : 0}/${s.n}${at}`;
    case 'item': return `Thu thập ${OL_QITEMS[s.item]} từ ${foeName(s.key)} ${m ? Math.min(s.n, o.qitems[s.item] || 0) : 0}/${s.n}${at}`;
    case 'go': return `${s.tx}${at}`;
    case 'duel': return `Tìm và đánh bại ${s.nm} (cấp ${s.lv})${at}`;
    default: return s.tx || '';
  }
}
export function omGoalText(st) {
  const c = omCur(st); if (!c) return 'Đã đi hết cốt truyện. Đường phía trước là của ngươi.';
  const { q, m } = c, o = olState(st);
  if (m.s === 'avail') return o.lv < q.lv ? `Cần đạt cấp ${q.lv} · luyện cấp ở ${sceneName(suggestSid(o.lv, st))}` : `Gặp ${npcName(q.giver[1], q.giver[0])} (${sceneName(q.giver[0])}) nhận nhiệm vụ`;
  return stepText(st, stepOf(c), m);
}

// ---------- tiến độ ----------
// tiên thạch cuối hồi mới có từ 01/01/2027: ai đã qua các nhiệm vụ ấy từ trước thì được trả bù một lần (người đã xong nhiệm vụ cuối cùng từng nhận 20 viên nên không bù phần cuối)
function buTT(game) {
  const st = game.state, o = st && st.ol; if (!o || !o.mq) return; const m = omState(st); if (m.tp) return; m.tp = 1; const n = OM.slice(0, Math.min(m.i, OM.length - 1)).reduce((a, q) => a + ((q.rew || {}).tt || 0), 0);
  if (n > 0) { o.tt = (o.tt || 0) + n; note(`Tuyến nhiệm vụ chính có thêm thưởng tiên thạch ở cuối mỗi hồi. Các hồi đã qua: trả bù ${n} tiên thạch`, [255, 226, 138]); save(st); }
}
function nextStep(game) {
  const st = game.state, c = omCur(st); if (!c) return; const { q, m } = c; m.k++; m.n = 0; m.sp = 0; R.foe = null;
  if (m.k >= q.steps.length) return finish(game);
  bus.emit('sfx', 'nv_nhan'); const s = q.steps[m.k]; if (s.t === 'item') olState(st).qitems[s.item] = 0;
  note(`${q.name} · bước ${m.k + 1}/${q.steps.length}: ${stepText(st, s, m)}`, [255, 226, 138]); save(st); checkDo(game);
}
function accept(game) {
  const st = game.state, c = omCur(st); if (!c) return; const { q, m } = c; m.s = 'doing'; m.k = 0; m.n = 0; m.sp = 0; const s = q.steps[0]; if (s.t === 'item') olState(st).qitems[s.item] = 0;
  toast(`Nhận nhiệm vụ: ${q.name}`, true); note(stepText(st, s, m), [255, 226, 138]); save(st); checkDo(game);
}
function pay(game, Rw, quiet) {
  const st = game.state, o = olState(st), p = game.player, out = [];
  if (Rw.gold) { o.gold += Rw.gold; out.push(Rw.gold.toLocaleString('vi-VN') + ' bạc'); } if (Rw.stone) { ogState(st).stone += Rw.stone; out.push(Rw.stone + ' đá cường hóa'); } if (Rw.tt) { o.tt = (o.tt || 0) + Rw.tt; out.push(Rw.tt + ' tiên thạch'); }
  for (const [k, v] of Object.entries(Rw.items || {})) { o.items[k] = (o.items[k] || 0) + v; out.push(`${OL_ITEMS[k].name} ×${v}`); }
  for (const [k, v] of Object.entries(Rw.mats || {})) { giveMat(game, k, v); const M = [...OL_MATS, ...OL_MATS2].find(x => x.id === k); out.push(`${M.name} ×${v}`); }
  if (Rw.gear) { const it = ogMake(st, Rw.gear[0], Rw.gear[1], Rw.gear[2]); ogGive(game, it, p.x, p.y); out.push(`${ogName(it)} (${OG_Q[it.q].name})`); }
  if (!quiet && out.length) note(`Nhận: ${out.join(' · ')}`, [255, 226, 138]); return out;
}
function finish(game) {
  const st = game.state, c = omCur(st); if (!c) return; const { q, m } = c, o = olState(st), p = game.player, Rw = q.rew || {}, L0 = Math.max(1, q.lv);
  for (const s of q.steps) { if (s.item) o.qitems[s.item] = 0; if (s.give && s.give !== 'huyenlenh') o.qitems[s.give] = 0; } if (q.give) o.qitems[q.give] = Math.min(7, (o.qitems[q.give] || 0) + 1);
  const ex = Rw.exp ? Math.round(olExpNeed(L0) * Rw.exp * olGiam(L0)) : 0, out = pay(game, Rw, true); if (ex) { olGainExp(game, ex); out.unshift(ex.toLocaleString('vi-VN') + ' kinh nghiệm'); }
  note(`Hoàn thành 「${q.name}」: ${out.join(' · ')}`, [255, 226, 138]); toast(`Hoàn thành: ${q.name}`, true);
  pfx('g_rong', p.x, p.y - 40, { s: 0.9, world: true }); bus.emit('sfx', 'nv_xong'); const h0 = q.h; m.i++; m.s = 'avail'; m.k = 0; m.n = 0; m.sp = 0; m.told = false; save(st);
  if (OM[m.i] && OM[m.i].h !== h0) setTimeout(() => { const g = G(); if (g && g.state === st) R.act = { t: 0, h: OM[m.i].h }; }, 1200);
}
bus.on('enemy_dead', ({ e }) => {
  const game = G(); if (!game || !game.state || !game.state.online || !e || e._omDone) return; e._omDone = true;
  const st = game.state, c = omCur(st), s = c && stepOf(c); if (!s) return; const m = c.m;
  if (e._omDuel) { if (s.t === 'duel' && e._omDuel === c.q.id + m.k) { R.foe = null; R.ha = e._omDuel; setTimeout(() => { const g = G(); if (!g || g.state !== st) return; startDialog(lines(g, s.end), () => { R.ha = ''; nextStep(g); }); }, 900); } return; }
  if (e.olLv == null || e.olType !== s.key) return;
  if (s.t === 'item') { const o = olState(st); if ((o.qitems[s.item] || 0) < s.n && Math.random() < (e.olKind === 'elite' ? 1 : s.p)) { o.qitems[s.item] = (o.qitems[s.item] || 0) + 1; note(`Nhặt được ${OL_QITEMS[s.item]} (${o.qitems[s.item]}/${s.n})`, [255, 226, 138]); if (o.qitems[s.item] >= s.n) nextStep(game); } }
  else if (s.t === 'kill') { if (++m.n >= s.n) nextStep(game); }
});
// bước "làm một việc"
function checkDo(game) { const c = omCur(game.state), s = c && stepOf(c); if (!s || s.t !== 'do') return; const d = olDp(game.state.ol); if ((s.ev === 'dp1' && d >= 1) || (s.ev === 'dp2' && d >= 2)) nextStep(game); }
bus.on('ol_enh', () => { const game = G(); if (!game || !game.state) return; const c = omCur(game.state), s = c && stepOf(c); if (s && s.t === 'do' && s.ev === 'enh' && ++c.m.n >= (s.n || 1)) nextStep(game); });

// ---------- hiện trường và đối thủ cốt truyện ----------
const R = { sid: null, pts: null, foe: null, act: null, mk: [], tiep: 0 };
// điểm trên đường đi, f = 0 gần lối vào … 1 xa nhất
function spotOf(game, f) {
  const sc = game.scene; if (R.sid !== sc.id) { const def = sc.def, en = def.spawn.start || Object.values(def.spawn)[0] || [def.w / 2, def.h / 2], av = [...(def.portals || []).map(g => [g.x, g.y]), ...Object.values(def.spawn || {}), ...(def.npcs || []).map(n => [n.x, n.y])];
    let P = spreadPoints(sc, 240, av, 280, en); if (P.length < 4) P = spreadPoints(sc, 150, av, 160, en); if (!P.length) P = [en]; P.sort((a, b) => Math.hypot(a[0] - en[0], a[1] - en[1]) - Math.hypot(b[0] - en[0], b[1] - en[1])); R.sid = sc.id; R.pts = P; R.th = {}; R.foe = null; }
  const i = Math.round((R.pts.length - 1) * Math.max(0, Math.min(1, f))); return R.th[i] || (R.th[i] = thoang(sc, R.pts[i]));
}
// chỗ hẹn không nằm khuất sau cây, nhà, tượng: bị che thì dời sang chỗ trống gần đó
const che = (sc, x, y) => (sc.props || []).some(p => p.ph > 46 && p.y > y + 3 && p.y - p.ph < y - 36 && Math.abs(p.x - x) < p.pw * 0.5 + 18);
function thoang(sc, [x, y]) { if (!che(sc, x, y)) return [x, y]; for (let r = 50; r <= 320; r += 45) for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283 + r, X = Math.round(x + Math.cos(a) * r), Y = Math.round(y + Math.sin(a) * r * 0.85); if (walkable(sc, X, Y) && !che(sc, X, Y) && los(sc, x, y, X, Y, true)) return [X, Y]; } return [x, y]; }
// Tâm Ma dùng chính chiêu ma đạo của người chơi
const MA_CUA = { tadiem: 'td', nguykhisuong: 'nks', tantamtu: 'ttt', covandao: 'cvd', duchongnhan: 'dhn', tadaouan: 'tdq' };
const chieuTamMa = cls => { const k = MA_CUA[cls] || 'td'; return [['c', 'Tâm Ma Phản Phệ', 'ma_fall', `ma_${k}8`], ['q', 'Vạn Niệm Câu Diệt'], ['c', 'Ma Niệm Triền Thân', 'ma_rise', `ma_${k}4`], ['d', 'Nhất Niệm Thành Ma']]; };
function spawnFoe(game, c, s, [x, y]) {
  const st = game.state, me = s.key === '@me', k = me || !OL_DICH[s.key] ? 'dq_tamma' : s.key, Q = OL_DICH[k], e = spawnMob(game, k, s.nm, s.lv, x, y, 'elite'); if (!e) return null;
  e._omDuel = c.q.id + c.m.k; e.maxHp = e.hp = Math.round(e.maxHp * 1.9 * (s.k || 1)); e.olAtk = Math.round(e.olAtk * 1.05); e.olExp = 0; e.olDao = Q.d; e.olName = `【Cốt truyện】${s.nm} · Cấp ${s.lv}`; e.olHome = null; e.d.sight = 1200; e.olAggro = 1200;
  if (me) { const A = game.player.atlas || atlases[OL_CLASSES[st.ol.cls].id] || e.atlas; e.atlas = A; e.ch = CHARACTERS[st.ol.cls] || e.ch; e.tint = '#6a48c8'; e.scale = game.player.scale; }
  e._sk = me ? chieuTamMa(st.ol.cls) : Q.sk; e._skC = Q.col; e.spT = 3.2; e.spN = 0; R.mk.length = 0; for (const q of e._sk) if (q[3]) skImg(q[3]); skImg('b_dia'); skImg('b_tuyen');
  pfx('g_tim', x, y - 40, { s: 1, world: true }); addFx('shock', x, y, { life: 0.6, R: 160, col: [255, 190, 110], world: true }); return e;
}
KIN.__omDoiThu = p => { const e = R.foe; return e && !e.dead && Math.hypot(e.x - p.x, e.y - p.y) < 760 ? e : null; };   // tự đánh: đang giao đấu cốt truyện thì đánh đúng đối thủ, không sa vào quái đứng gần
// chiêu tủ của đối thủ: vòng báo hiện trước, bước ra khỏi vòng là né được; đối thủ gục thì vòng tan
function foeTick(game, dt) {
  const e = R.foe, p = game.player;
  for (const m of R.mk) { m.t += dt; if (m.done || m.t < m.T || m.e.dead) continue; m.done = true;
    for (const u of [p, ...(game.allies || [])]) { if (!u || u.dead || u.hidden || u.invuln > 0) continue; if (!(m.line ? Math.abs((u.x - m.x) * Math.sin(m.a) - (u.y - m.y) * Math.cos(m.a)) < m.w / 2 && Math.hypot(u.x - m.x, u.y - m.y) < 640 : Math.hypot(u.x - m.x, (u.y - m.y) * 1.6) < m.r)) continue;
      const S = u.isPlayer ? statsNow(game, u) : u.S || {}; if (judge({}, S).dodge) { addText(u.x, u.y - 120, 'Né', '#9fd8ff', 18); continue; } u.hurt(Math.round(u.maxHp * m.k * (1 - (S.red || 0))), m.e, { stagger: 0.2 }); if (u === p) bus.emit('sfx', { n: 'bidanh', by: m.e }); }
    fx.shake = Math.max(fx.shake, 6); if (m.line || m.boom) boomMark(m); bus.emit('sfx', m.line ? 'thunder' : 'crash'); }
  if (R.mk.length) R.mk = R.mk.filter(m => !m.e.dead && m.t < m.T + 0.12);
  if (!e || e.dead || !e._sk || !e._sk.length || !p || p.dead || e._olAk) return; const cc = e._cc && ccOf(e); if (cc && (cc.stop || cc.mute)) return;
  if (Math.hypot(p.x - e.x, p.y - e.y) > 640) return; e.spT -= dt; if (e.spT > 0) return; const q = e._sk[e.spN++ % e._sk.length], lv = e.olLv, a = Math.atan2(p.y - e.y, p.x - e.x), k = 0.11 + lv * 0.0009; e.spT = (6.4 - lv * 0.012) * (e.hp < e.maxHp * 0.4 ? 0.78 : 1);
  addText(e.x, e.y - 178, q[1], '#ffb08a', 21); bus.emit('sfx', 'boss'); e.face(Math.cos(a), Math.sin(a), 0, true); e._olAk = { t: 0, tg: p, a, done: true };   // vào thế ra chiêu
  if (q[0] === 'q') R.mk.push({ t: 0, T: 1.45, k: k * 1.2, col: e._skC, e, x: e.x, y: e.y, r: 236, boom: 1 });
  else if (q[0] === 'd') { const n = lv >= 60 ? 2 : 1; for (let i = 0; i < n; i++) R.mk.push({ t: 0, T: 1.25, k, col: e._skC, e, x: e.x, y: e.y, line: 1, a: a + i * Math.PI / 2, w: 98 }); }
  else { const T = 1.3, x = p.x, y = p.y; R.mk.push({ t: 0, T, k, col: e._skC, e, x, y, r: 110 }); skCast(q[2], { p: e, list: [{ x, y, scale: 0.85, dead: false }], a, k: 1, size: 172, T, art: q[3], hit: () => {} }); }
}
// không gọi được đối thủ (thiếu dữ liệu) thì coi như đã qua, không để cả chuỗi nhiệm vụ đứng lại
function goi(game, c, s, at) { R.foe = spawnFoe(game, c, s, at); if (!R.foe) startDialog(lines(game, s.end), () => nextStep(G())); }
export function omTick(game, dt) {
  buTT(game); const st = game.state, c = omCur(st); if (R.act) { R.act.t += dt; if (R.act.t > 4.2) R.act = null; } if (!c) return; const o = olState(st), m = c.m, p = game.player;
  if (R.foe || R.mk.length) { if (R.foe && (R.foe.dead || !game.enemies.includes(R.foe))) R.foe = null; if (!ui.dialog && !(game.scene && game.scene.loading)) foeTick(game, dt); }
  if (R.tiep && !ui.panel && !ui.dialog) { if (m.s === 'doing' && stepOf(c) && stepOf(c).t !== 'do') { R.tiep = 0; if (!game._olRoute) omAuto(game); } else if ((R.tiep -= dt) <= 0) R.tiep = 0; }   // rèn xong, đóng bảng lại thì đi tiếp
  if (m.s === 'avail') { if (o.lv >= c.q.lv && !m.told) { m.told = true; note(`Nhiệm vụ mới: ${c.q.name} · gặp ${npcName(c.q.giver[1], c.q.giver[0])}`, [255, 226, 138]); } return; }
  const s = stepOf(c); if (!s || game._inst || game._dg || game._kiep || game.cutscene || ui.dialog || !p || p.dead || !game.scene || game.scene.loading) return;
  if (s.t === 'do') { if ((R.dt = (R.dt || 0) - dt) <= 0) { R.dt = 1; checkDo(game); } return; }
  if ((s.t !== 'go' && s.t !== 'duel') || game.scene.id !== s.map) return;
  const q = spotOf(game, s.f), d = Math.hypot(p.x - q[0], p.y - q[1]);
  if (s.t === 'go') { if (d < 74) { KIN.__autoMove = null; if (s.give) { o.qitems[s.give] = Math.min(7, (o.qitems[s.give] || 0) + 1); } startDialog(lines(game, s.say), () => { if (s.give) note(`Nhận được ${OL_QITEMS[s.give]}`, [255, 226, 138]); nextStep(game); }); } return; }
  if (R.ha === c.q.id + m.k) return;   // vừa hạ xong, đang chờ lời thoại cuối: đừng gọi thêm một người nữa
  if (!R.foe && d < 420) { if (!m.sp) { m.sp = 1; KIN.__autoMove = null; startDialog(lines(game, s.say), () => { const g = G(); if (g && g.scene.id === s.map) goi(g, c, s, spotOf(g, s.f)); }); } else goi(game, c, s, q); }
}
// điểm sáng ở hiện trường / chỗ đối thủ chờ (vẽ trên mặt đất)
export function drawOmGround(ctx, game) {
  for (const m of R.mk) drawMark(ctx, m, m.col);
  const c = omCur(game.state), s = c && stepOf(c); if (!s || (s.t !== 'go' && s.t !== 'duel') || !game.scene || game.scene.id !== s.map || R.foe || game._inst) return; const [x, y] = spotOf(game, s.f), t = performance.now() / 1000, col = s.t === 'go' ? '255,226,138' : '255,120,90';
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(0, y - 150, 0, y); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},0.42)`); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 20, y - 150); ctx.lineTo(x + 20, y - 150); ctx.lineTo(x + 34, y); ctx.lineTo(x - 34, y); ctx.fill();
  for (let i = 0; i < 2; i++) { const k = (t * 0.55 + i * 0.5) % 1; ctx.strokeStyle = `rgba(${col},${(1 - k) * 0.85})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y, 18 + 46 * k, (18 + 46 * k) * 0.45, 0, 0, 7); ctx.stroke(); }
  for (let i = 0; i < 7; i++) { const u = (t * 0.4 + i / 7) % 1, a = i * 2.4 + t; ctx.fillStyle = `rgba(255,250,220,${Math.sin(u * 3.14)})`; ctx.fillRect(x + Math.cos(a) * 26 - 1.5, y - u * 130 - 1.5, 3, 3); } ctx.restore();
}

// ---------- NPC: dấu và lời thoại ----------
export function omMarker(game, n) {
  const c = omCur(game.state); if (!c || !n.def) return null; const { q, m } = c, sid = game.scene.id, id = n.def.id;
  if (m.s === 'avail') return q.giver[0] === sid && q.giver[1] === id && olState(game.state).lv >= q.lv ? '!' : null;
  const s = stepOf(c); return s && (s.t === 'talk' || s.t === 'ask') && s.at[0] === sid && s.at[1] === id ? '?' : null;
}
export function omTalk(game, n) {
  const st = game.state, c = omCur(st); if (!c || !n.def) return false; const { q, m } = c, sid = game.scene.id, id = n.def.id, o = olState(st); KIN.__autoMove = null;
  if (m.s === 'avail') { if (q.giver[0] !== sid || q.giver[1] !== id) return false;
    if (o.lv < q.lv) { if (n.def.fn) return false; startDialog([[id, `Việc này cần bản lĩnh cấp ${q.lv}. Hãy tới ${sceneName(suggestSid(o.lv, st))} luyện thêm rồi quay lại.`, 'dialogue', n.def.label]]); return true; }
    startDialog(lines(game, q.talk, sid), () => accept(game)); return true; }
  const s = stepOf(c); if (!s) return false;
  if ((s.t === 'talk' || s.t === 'ask') && s.at[0] === sid && s.at[1] === id) {
    if (s.t === 'talk') startDialog(lines(game, s.say, sid), () => nextStep(game));
    else startDialog(lines(game, s.say, sid), null, s.opts.map((p, i) => ({ tx: p.tx, fn: () => { m.fl = m.fl || {}; m.fl[q.id] = i; startDialog(lines(G(), p.say, sid), () => { const g = G(); if (p.rew) pay(g, p.rew); nextStep(g); }); } })));
    return true; }
  if (q.giver[0] === sid && q.giver[1] === id && !n.def.fn) { startDialog([[id, `Việc ta nhờ thế nào rồi? ${omGoalText(st)}.`, 'dialogue', n.def.label]]); return true; }
  return false;
}

// ---------- CHỈ ĐƯỜNG ----------
// bước đột phá: không cần đi đâu, mở luôn bảng Đột phá
const moDotPha = st => { const c = omCur(st), s = c && stepOf(c); if (!s || s.t !== 'do' || s.ev === 'enh') return false; ui.panel = 'olbreak'; return true; };
function routeTarget(game) {
  const st = game.state, c = omCur(st), o = olState(st); if (!c) return null; const { q, m } = c;
  if (m.s === 'avail') return o.lv >= q.lv ? { sid: q.giver[0], npc: q.giver[1] } : { sid: suggestSid(o.lv, st), fight: true };
  const s = stepOf(c); if (!s) return null; if (s.t === 'talk' || s.t === 'ask') return { sid: s.at[0], npc: s.at[1] };
  if (s.t === 'go' || s.t === 'duel') return { sid: s.map, f: s.f, lb: s.t === 'go' ? s.tx : `Đối thủ: ${s.nm}` }; if (s.t === 'do') return s.ev === 'enh' ? { sid: npcDef('ol_thoren', game.scene.id) ? game.scene.id : 'ol_vanson', npc: 'ol_thoren', mo: 'olforge' } : null; return { sid: s.map, fight: true, key: s.key };
}
// tìm bước kế tiếp trên đường tới bản đồ đích: đi qua cổng (1 bước, vào bãi quái cao hơn cấp mình thì tính nặng hơn)
// hoặc nhờ Sứ giả truyền tống ở các đại thành (4 bước, chỉ tới nơi đủ cấp)
let NP = { k: '', t: 0, v: null };
const diBo = st => !!(st && st.ol && KIN.__olNghe && KIN.__olNghe.vaiCua(st.ol));
function nextPortal(from, to, st, bo) {   // lối chỉ đường hỏi mỗi khung hình: nhớ kết quả gần một giây · bo: chỉ đi bộ qua cổng (đang dắt thú buôn); mặc áo nghề thì lúc nào cũng đi bộ
  bo = bo || diBo(st);
  const k = from + '>' + to + '>' + (st ? olState(st).lv : '') + (bo ? 'b' : ''), n = performance.now(); if (NP.k !== k || n - NP.t > 900) NP = { k, t: n, v: timCong(from, to, st, bo) }; return NP.v;
}
function timCong(from, to, st, bo, chiu) {   // chiu: cứ tính cả lối truyền tống chưa đủ bạc trả (để biết là thiếu bạc chứ không phải không có đường)
  const lv = st ? olState(st).lv : 99, bac = st && !chiu ? olState(st).gold || 0 : 1e15, home = st ? olHome(st.ol) : VD, T = KIN.__olTELE || [];
  const edges = s => { const out = [], d = SCENES[s]; if (!d) return out;
    for (const g of d.portals || []) { if (!SCENES[g.to] || OL_LOCKED[g.to]) continue; const m = OL_MAPS[g.to]; out.push([g.to, 1 + (m && m.lv[0] > lv + 2 ? 4 : 0), g]); }
    if (bo) return out; const npc = T.some(t => t.city && t.id === s) && (d.npcs || []).find(n => n.fn === 'ol_suGia');   // chỉ tính Sứ giả ở các đại thành
    // nhiều vùng săn không có đường bộ về thành (31–40, 41–57, đất của các tông nghề…): bản đồ nào có trận truyền tống cũng tính là một lối ra
    const sg = npc || (d.portals || []).find(g => g.tele);
    const cho = sg && (npc && (NPC_SPOTS[s] || {})[npc.id] || [sg.x, sg.y]);
    if (sg) for (const t of T) { const dst = t.id === VD ? home : t.id; if (dst === s || (t.lv || 1) > lv || !SCENES[dst] || (t.cost || 0) > bac || (t.dp && olDp(st && st.ol) < t.dp) || (t.an && dst !== to)) continue; out.push([dst, 4, { x: cho[0], y: cho[1] + (npc ? 40 : 0), to: dst, tele: true, tran: !npc }]); }
    return out; };
  const dist = { [from]: 0 }, prev = {}, done = new Set();
  for (let it = 0; it < 200; it++) { let s = null, bd = 1e9; for (const k in dist) if (!done.has(k) && dist[k] < bd) { bd = dist[k]; s = k; } if (s === null || s === to) break; done.add(s);
    for (const [t, c, g] of edges(s)) if (dist[t] === undefined || bd + c < dist[t]) { dist[t] = bd + c; prev[t] = [s, g]; } }
  if (dist[to] === undefined) return null; let s = to; while (prev[s] && prev[s][0] !== from) s = prev[s][0]; return prev[s] ? prev[s][1] : null;
}
// mục tiêu cho lối chỉ đường (guide.js): cổng kế tiếp nếu khác bản đồ · NPC cần gặp · hiện trường · con quái gần nhất cần diệt
export function omGuide(game) {
  const t = routeTarget(game), p = game.player; if (!t || !p) return null; const sid = game.scene.id;
  if (sid !== t.sid) { const g = nextPortal(sid, t.sid, game.state); if (!g) return null; const to = g.to;
    if (g.tele) return { x: g.x, y: g.y, label: `${g.tran ? 'Trận truyền tống' : 'Sứ giả truyền tống'} → ${sceneName(to)}${to === t.sid ? '' : ` (tới ${sceneName(t.sid)})`}` };
    return { x: g.x, y: g.y, label: to === t.sid ? `Tới ${sceneName(t.sid)}` : `Cổng → ${sceneName(to)} (tới ${sceneName(t.sid)})` }; }
  if (t.npc) { const n = (game.npcs || []).find(x => x.def && x.def.id === t.npc); return n ? { x: n.x, y: n.y + 30, label: `Gặp ${npcName(t.npc, sid)}` } : null; }
  if (t.f != null) { if (R.foe && !R.foe.dead) return { x: R.foe.x, y: R.foe.y, label: t.lb, col: [255, 140, 110] }; const q = spotOf(game, t.f); return { x: q[0], y: q[1], label: t.lb }; }
  if (t.fight) { let best = null, bd = 1e9;
    for (const pass of [1, 0]) { if (best) break; for (const e of game.enemies || []) { if (e.dead || e.olLv == null || (pass && t.key && e.olType !== t.key)) continue; const d = Math.hypot(e.x - p.x, e.y - p.y); if (d < bd) { bd = d; best = e; } } }
    return best ? { x: best.x, y: best.y, label: `Đánh ${(best.olName || '').replace(/【.*?】/, '').split(' · ')[0] || 'quái'}`, col: [255, 140, 110] } : null; }
  return null;
}
KIN.__omGuide = omGuide;
// ---------- TỰ ĐI TỚI NHIỆM VỤ ----------
// game._olRoute = { w: chờ, f: số lần không tìm được lối, t: giành tay lái, key: loài quái cần hạ }: người tự chạy tới bước đang làm, qua cổng, nhờ Sứ giả truyền tống ở thành lớn (tốn lộ phí),
// tới NPC thì tự bắt chuyện, tới bãi quái thì nhường cho tự đánh; xong một bước lại đi tiếp bước sau. Đang chạy mà bấm phím hoặc đẩy cần điều hướng thì dừng
const DI = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'];
function routeStop(game, s) { game._olRoute = null; KIN.__autoMove = null; navClear(game, 'nv'); if (s) toast(s, false); return null; }
// goal (tùy chọn): việc khác nhiệm vụ chính (bảng nhiệm vụ ngày): hàm trả { sid, fight, key } hoặc null khi đã xong
export function omAuto(game, goal = null) {
  if (game._olRoute && !goal) return routeStop(game, 'Đã dừng tự đi.'); const st = game.state, p = game.player; if (!goal && !omCur(st)) return toast('Cốt truyện đã trọn, không còn nhiệm vụ để tới.', false);
  if (!p || p.dead) return; if (game._inst || game._dg || game._kiep) return toast('Rời chỗ này rồi mới tự đi tới nhiệm vụ được.', false);
  if (!goal && !routeTarget(game) && moDotPha(st)) return toast(omGoalText(st), false);
  if (!(goal ? goal() : routeTarget(game))) return toast(goal ? 'Việc này đã đủ số.' : `${omGoalText(st)}: làm ngay tại chỗ, không cần đi đâu.`, false);
  if (p._v) p._v.sit = false; ui.panel = null; navClear(game, 'nv'); game._olRoute = { w: 0, f: 0, t: 0, goal }; toast('Tự đi tới nhiệm vụ. Tự di chuyển là dừng.', false);
}
export function omRoute(game, dt) {
  const A = game._olRoute, p = game.player, st = game.state; if (!A) return null; const tay = !!KIN.__joy || DI.some(k => input.down(k)); KIN.__autoMove = null;
  if (game._inst || game._dg || game._kiep || (!A.goal && !omCur(st))) return routeStop(game); if (tay && !A.danh) return routeStop(game, 'Đã dừng tự đi.');
  if (tay) A.t = 3; else if (A.t > 0) A.t -= dt; if ((A.w -= dt) > 0 || teleBusy() || !game.scene || game.scene.loading) return null;
  const t = A.goal ? A.goal() : routeTarget(game), sid = game.scene.id; if (!t && !A.goal && moDotPha(st)) return routeStop(game, omGoalText(st)); if (!t) return routeStop(game, A.goal ? A.goal.xong || 'Đã đủ số, mở Bảng nhiệm vụ nhận thưởng.' : `${omGoalText(st)}: làm ngay tại chỗ.`); let x, y, near = 34, den = null, cong = null; A.key = t.key || (t.tinh ? '*tinh' : null);
  if (A.goal && A.goal.bo && KIN.__olBuonCho && KIN.__olBuonCho()) return null;   // đứng chờ thú buôn theo kịp
  if (sid !== t.sid) { A.danh = 0; const g = nextPortal(sid, t.sid, st, A.goal && A.goal.bo && A.goal.bo()); if (!g) return routeStop(game, diBo(st) ? `Mặc áo nghề chỉ đi bộ được, mà ${sceneName(t.sid)} không có đường bộ tới.` : timCong(sid, t.sid, st, false, 1) ? `Không đủ bạc trả lộ phí truyền tống tới ${sceneName(t.sid)}. Đánh quái kiếm thêm bạc rồi đi tiếp.` : `Chưa tìm được đường tới ${sceneName(t.sid)}.`); x = g.x; y = g.y;
    if (g.tele) { near = 96; den = () => { const d = (KIN.__olTELE || []).find(q => q.id === g.to) || (KIN.__olTELE || []).find(q => q.id === VD); if (d && KIN.__olTeleTo) KIN.__olTeleTo(game, d); A.w = 1.2; if (!teleBusy()) routeStop(game); }; } else { near = 6; cong = g; } }
  else if (t.npc) { A.danh = 0; const n = (game.npcs || []).find(q => q.def && q.def.id === t.npc); if (!n) return routeStop(game, `Không thấy ${npcName(t.npc, sid)} ở đây.`); x = n.x; y = n.y + 46; near = 40; den = () => { A.w = 1; if (t.mo) { routeStop(game, 'Cường hóa một món trang bị rồi đóng bảng lại, sẽ tự đi tiếp.'); ui.panel = t.mo; R.tiep = 3; return; } if (KIN.__olTalk) KIN.__olTalk(n); if (A.goal) routeStop(game); }; }
  else if (t.at) { A.danh = 0; [x, y] = t.at; near = t.near || 60; den = () => routeStop(game, A.goal && A.goal.xong || 'Tới nơi rồi.'); }
  else if (t.f != null) { const F = R.foe && !R.foe.dead ? R.foe : null, q = F ? [F.x, F.y] : spotOf(game, t.f); if (F && Math.hypot(F.x - p.x, F.y - p.y) < 460) { A.danh = 1; return 'fight'; } A.danh = 0; [x, y] = q; }
  else { let b = null, bd = 1e9; for (const k of t.tinh ? [2, 1, 0] : [1, 0]) { if (b) break; for (const e of game.enemies || []) { if (e.dead || e.friendly || e.olLv == null || e._olSkip > performance.now() || (k && (t.key ? e.olType !== t.key : t.tinh && (k === 2 ? e.olKind !== 'elite' : !e._ctinh)))) continue; const d = Math.hypot(e.x - p.x, e.y - p.y); if (d < bd) { bd = d; b = e; } } }
    if (!b || A.t > 0 || bd < 430) { if (!A.danh) { A.danh = 1; if (!st.autoFight && b) toast('Tới bãi quái rồi. Bật Tự đánh để máy đánh giúp, đủ số sẽ tự đi tiếp.', false); } return 'fight'; } if (A.danh && !st.autoFight) return 'fight'; x = b.x; y = b.y; near = 300; }
  const v = navSteer(game, 'nv', x, y, dt, near);
  if (v === 'fail') { A.w = 0.7; navClear(game, 'nv'); if (++A.f > 5) return routeStop(game, 'Lối đi đang bị chặn, hãy tự đi một đoạn rồi bấm lại.'); return null; }
  if (v === 'here') { A.f = 0; if (den) den(); else if (cong) { const D = game.scene.def, v1 = cong.y < 150 || cong.y > D.h - 150; KIN.__autoMove = v1 ? [0, cong.y < 150 ? -1 : 1] : [cong.x < 150 ? -1 : 1, 0]; } return null; }
  KIN.__autoMove = v; return null;
}
KIN.__olTuDi = omAuto; KIN.__olBaiHop = st => suggestSid(olState(st).lv, st);   // bãi quái vừa cấp
const setGuide = v => { ui.guide = v; try { localStorage.setItem('tld_guide', v ? '1' : '0'); } catch (e) {} };

// ---------- ô theo dõi nhiệm vụ (trái màn hình) ----------
export function drawOmTracker(ctx, game, x, y) {
  const st = game.state, c = omCur(st), w = 330, open = !ui.olTrkMin; panel(ctx, x, y, w, open ? 100 : 30, { alpha: 0.78 });
  ctx.fillStyle = '#9a2a1a'; ctx.beginPath(); ctx.roundRect(x + 10, y + 8, 50, 18, 4); ctx.fill(); ctx.strokeStyle = '#e8c26a'; ctx.lineWidth = 1; ctx.stroke();
  text(ctx, c ? `Hồi ${c.q.h + 1}` : 'Chính', x + 35, y + 21, 11, '#ffe9b0', { bold: true, align: 'center' });
  text(ctx, c ? c.q.name : 'Cốt truyện đã trọn', x + 68, y + 22, 14.5, '#ffe28a', { bold: true, max: w - 150 });
  if (c && c.m.s === 'doing') text(ctx, `${c.m.k + 1}/${c.q.steps.length}`, x + w - 42, y + 22, 13, DIM, { bold: true, align: 'right' });
  button(ctx, open ? '–' : '+', x + w - 32, y + 6, 24, 20, () => { ui.olTrkMin = !ui.olTrkMin; }, { size: 12 });
  if (!open) return; const L = wrapT(ctx, omGoalText(st), w - 24, 13.5).slice(0, 2); L.forEach((l, i) => text(ctx, l, x + 12, y + 44 + i * 16, 13.5, INK, { max: w - 24 }));
  const di = !!game._olRoute; if (c) { ui.buttons.push({ x: x + 8, y: y + 28, w: w - 16, h: 36, onClick: () => omAuto(game) }); button(ctx, di ? '■ Dừng' : '▶ Tự đi', x + 10, y + 66, 100, 28, () => omAuto(game), { size: 13, primary: true }); button(ctx, (ui.guide ? '◉ ' : '○ ') + 'Chỉ đường', x + 116, y + 66, 108, 28, () => setGuide(!ui.guide), { size: 12, primary: !!ui.guide }); }
  button(ctx, 'Nhật ký', x + 230, y + 66, 90, 28, () => { ui.panel = 'olmain'; ui.omH = null; }, { size: 12 });
}
function wrapT(ctx, s, w, sz, b) { ctx.font = `${b ? 'bold ' : ''}${sz}px ${FONT}`; const out = []; let l = ''; for (const k of tach(s)) { const n = l ? l + ' ' + k : k; if (ctx.measureText(n).width > w && l) { out.push(l); l = k; } else l = n; } if (l) out.push(l); return out; }
// dấu ! ? trên đầu NPC, tên hồi khi sang hồi mới (vẽ ở lớp màn hình)
export function drawOmMarks(ctx, game) {
  const sc = game.scene, t = performance.now() / 1000;
  for (const n of game.npcs || []) { const mk = omMarker(game, n); if (!mk) continue; const [sx, sy] = sc.toScreen(n.x, n.y - 175 * sc.scaleAt(n.y)), b = Math.sin(t * 4) * 4;
    ctx.font = `bold 34px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = 5; ctx.strokeStyle = '#3a2208'; ctx.strokeText(mk, sx, sy + b); ctx.fillStyle = mk === '!' ? '#ffe14a' : '#8ff06a'; ctx.fillText(mk, sx, sy + b); }
  if (R.act) { const k = R.act.t, a = Math.min(1, k * 1.6, (4.2 - k) * 1.4); ctx.save(); ctx.globalAlpha = Math.max(0, a); const g = ctx.createLinearGradient(W / 2 - 420, 0, W / 2 + 420, 0); g.addColorStop(0, 'rgba(12,8,5,0)'); g.addColorStop(0.5, 'rgba(12,8,5,0.82)'); g.addColorStop(1, 'rgba(12,8,5,0)'); ctx.fillStyle = g; ctx.fillRect(W / 2 - 420, 196, 840, 104);
    text(ctx, `HỒI ${['MỘT', 'HAI', 'BA', 'BỐN', 'NĂM', 'SÁU', 'BẢY', 'TÁM', 'CHÍN'][R.act.h]}`, W / 2, 234, 18, '#e9c98a', { align: 'center', bold: true }); text(ctx, OM_HOI[R.act.h], W / 2, 278, 36, '#ffe9b0', { align: 'center', bold: true }); ctx.restore(); }
}

// ---------- NHẬT KÝ (N): 9 hồi bên trái, nhiệm vụ của hồi bên phải ----------
const rewText = q => { const r = q.rew || {}, L = []; if (r.exp) L.push(`${Math.round(r.exp * olGiam(q.lv) * 100)}% kinh nghiệm cấp ${q.lv}`); if (r.gold) L.push(r.gold.toLocaleString('vi-VN') + ' bạc'); if (r.stone) L.push(r.stone + ' đá'); if (r.tt) L.push(r.tt + ' tiên thạch'); if (r.gear) L.push(`${OG_SLOTS.find(a => a[0] === r.gear[0])[1]} ${OG_Q[r.gear[2]].name} phẩm bậc ${r.gear[1]}`); if (r.items) L.push(Object.entries(r.items).map(([k, v]) => `${OL_ITEMS[k].name} ×${v}`).join(', ')); return L.join(' · '); };
export function drawOmLog(ctx, game) {
  const st = game.state, m = omState(st), o = olState(st), w = 1140, h = 640, x = W / 2 - w / 2, y = SH / 2 - h / 2, cur = OM[m.i], hi = ui.omH ?? (cur ? cur.h : OM_HOI.length - 1);
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, SH); panel(ctx, x, y, w, h, { alpha: 0.98 }); text(ctx, 'Nhật Ký · Bảy mảnh Huyền Lệnh', x + w / 2, y + 40, 25, GOLD, { align: 'center', bold: true });
  button(ctx, '✕', x + w - 52, y + 14, 38, 34, () => { ui.panel = null; }, { size: 16 });
  // số mảnh lệnh đã có
  { const n = o.qitems.huyenlenh || 0; for (let i = 0; i < 7; i++) { ctx.save(); ctx.globalAlpha = i < n ? 1 : 0.18; if (!qIcon(ctx, 'huyenlenh', x + 26 + i * 30, y + 16, 30)) { ctx.fillStyle = '#e8c26a'; ctx.beginPath(); ctx.arc(x + 41 + i * 30, y + 31, 9, 0, 7); ctx.fill(); } ctx.restore(); } }
  OM_HOI.forEach((nm, i) => { const ry = y + 66 + i * 60, L = OM.filter(q => q.h === i), i0 = OM.indexOf(L[0]), done = m.i >= i0 + L.length, open = m.i >= i0, on = i === hi;
    ctx.fillStyle = on ? 'rgba(255,214,130,0.2)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(x + 22, ry, 270, 52, 10); ctx.fill(); if (on) { ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke(); }
    text(ctx, `Hồi ${i + 1}`, x + 38, ry + 21, 13, done ? OKC : open ? '#ffd98a' : DIM, { bold: true }); text(ctx, open ? nm : '· · ·', x + 38, ry + 42, 16, open ? INK : DIM, { bold: true, max: 190 });
    text(ctx, done ? '✓' : open ? `${m.i - i0}/${L.length}` : `cấp ${L[0].lv}`, x + 278, ry + 33, 14, done ? OKC : DIM, { align: 'right', bold: true }); ui.buttons.push({ x: x + 22, y: ry, w: 270, h: 52, onClick: () => { ui.omH = i; } }); });
  const rx = x + 312, rw = w - 334; let ry = y + 66;
  OM.map((q, i) => [q, i]).filter(([q]) => q.h === hi).forEach(([q0, i]) => { const q = sectQ(q0, st), dn = i < m.i, on = i === m.i, hh = on ? 74 + (q.steps.length + 0) * 24 + 30 : 62;
    ctx.fillStyle = on ? 'rgba(255,214,130,0.11)' : 'rgba(255,255,255,0.045)'; ctx.beginPath(); ctx.roundRect(rx, ry, rw, hh, 10); ctx.fill(); if (on) { ctx.strokeStyle = 'rgba(230,190,110,0.7)'; ctx.lineWidth = 1.5; ctx.stroke(); }
    text(ctx, `${dn ? '✓ ' : ''}${dn || on ? q.name : '???'}`, rx + 18, ry + 28, 18, dn ? OKC : on ? '#ffe28a' : DIM, { bold: true, max: rw - 230 }); text(ctx, `cấp ${q.lv}`, rx + rw - 18, ry + 28, 14, o.lv >= q.lv ? DIM : '#ff9a7a', { align: 'right', bold: true });
    if (!on) { text(ctx, dn ? q.steps[q.steps.length - 1].say ? '“' + (q.steps[q.steps.length - 1].say.slice(-1)[0][1]) + '”' : 'Đã hoàn thành.' : 'Mở khi xong nhiệm vụ trước.', rx + 18, ry + 50, 13, DIM, { max: rw - 170 }); if (dn) button(ctx, 'Đọc lại', rx + rw - 116, ry + 34, 100, 24, () => { ui.panel = null; const all = [...q.talk]; q.steps.forEach((s, k) => { all.push(...(s.say || [])); if (s.end) all.push(...s.end); if (s.opts) all.push(...s.opts[(m.fl || {})[q.id] || 0].say); }); startDialog(lines(game, all, q.giver[0])); }, { size: 12 }); }
    else { text(ctx, m.s === 'avail' ? `Người giao: ${npcName(q.giver[1], q.giver[0])} · ${sceneName(q.giver[0])}` : `“${q.talk[q.talk.length - 1][1]}”`, rx + 18, ry + 52, 13.5, DIM, { max: rw - 40 });
      q.steps.forEach((s, k) => { const d = m.s === 'doing' && k < m.k, nw = m.s === 'doing' && k === m.k; text(ctx, d ? '✓' : nw ? '➤' : '○', rx + 26, ry + 80 + k * 24, 14, d ? OKC : nw ? '#ffe28a' : DIM, { align: 'center', bold: true }); text(ctx, d || nw || m.s === 'avail' ? stepText(st, s, nw ? m : d ? { n: s.n || 0 } : null).replace(/ 0\/(\d+)/, d ? ' $1/$1' : ' 0/$1') : '· · ·', rx + 44, ry + 80 + k * 24, 14.5, nw ? INK : d ? '#a9c9a0' : DIM, { max: rw - 70, bold: nw }); });
      text(ctx, `Thưởng: ${rewText(q)}`, rx + 18, ry + hh - 14, 13, '#f0cf8a', { max: rw - 36 }); }
    ry += hh + 10; });
  button(ctx, game._olRoute ? '■ Dừng tự đi' : '▶ Tự đi tới nhiệm vụ', rx, y + h - 54, 190, 38, () => omAuto(game), { size: 14, primary: true }); button(ctx, (ui.guide ? '◉ ' : '○ ') + 'Chỉ đường', rx + 198, y + h - 54, 128, 38, () => setGuide(!ui.guide), { size: 14, primary: !!ui.guide });
  // tu vi đã vượt xa: cho nhảy tới hồi hợp cấp (không nhận thưởng các nhiệm vụ bỏ qua)
  const to = OM.findIndex(q => q.lv >= o.lv - 4), last = to < 0 ? OM.length - 1 : to; if (cur && last > m.i + 1 && m.s === 'avail') button(ctx, `Tu vi đã cao · sang hồi hợp cấp (「${OM[last].name.replace(/\{.\}/g, '')}」)`, rx + 334, y + h - 54, rw - 334, 38, () => { m.i = last; m.k = 0; m.n = 0; m.told = false; ui.omH = null; save(st); toast('Đã sang hồi hợp cấp. Các hồi trước có thể bấm Đọc lại.', true); }, { size: 13 });
}
