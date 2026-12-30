// ============================================================
// THÊM VIỆC CHO NPC (bản Online): người trước đây chỉ biết nói chuyện nay ai cũng có việc để nhờ
//  · Chữa thương · tửu lâu (rượu tăng lực 20 phút) · bói quẻ mỗi ngày · nộp phạt giảm điểm đồ sát · mộc nhân thử chiêu (đo sát thương)
//  · Quyên đồ cho sư môn · thuê săn quái ngay trên bản đồ đó · nghe ngóng tin tức · quyên bạc cứu tế / huyết tế đồ thừa lấy điểm · chợ đen · lái đò
//  · Thiên Cơ Lão Nhân (Suy Diễn Thiên Cơ), Lục Tiểu Đăng (Thám Hiểm Bí Cảnh), Độc Nhãn Lâu Chủ (treo thưởng) ở các đại thành
// ============================================================
import { khoaDoi } from './olkhoa.js?v=655139';
import { bus, W, H } from './core.js?v=655139';
import { SCENES, DIALOGUE } from './data.js?v=655139';
import { addText, addFx } from './combat.js?v=655139';
import { ui, button, toast, note } from './ui.js?v=655139';
import { save } from './quest.js?v=655139';
import { txt, panel, gbar, GOLD, INK, DIM } from './olui.js?v=655139';
import { art } from './olart.js?v=655139';
import { olMobGold, olMobExp, olXp, OL_MAPS } from './oldata.js?v=655139';
import { olGainExp, spawnMob, olRefresh } from './online.js?v=655139';
import { NPC_FN } from './olcity.js?v=655139';
import { ogState, ogMake, ogGive, ogTierOfLv, ogIcon, ogName, ogWorn, ogSalvage, OG_Q } from './olgear.js?v=655139';
import { quaiOf } from './olquai.js?v=655139';
import { vitalRevive } from './olvital.js?v=655139';
import { karma } from './olpk.js?v=655139';
import { randGem, giveGem, gemName, gemIcon, dgItemIcon } from './olextra.js?v=655139';
import { randPhu, givePhu, phuName, phuIcon } from './olphu.js?v=655139';
import { OF_MATS, ofMatIcon } from './olforge.js?v=655139';
import { pvpRoom } from './olng.js?v=655139';
import { rng } from './olbot.js?v=655139';
import { daoCua, addDiem, PT_NAME, haGuc } from './oldv.js?v=655139';
import { HX } from './olx.js?v=655139';
import { vlToi, VL } from './olvl.js?v=655139';

const G = () => globalThis.__tldGame, now = () => performance.now(), fmt = n => Math.round(n).toLocaleString('vi-VN'), today = () => new Date().toLocaleDateString('en-CA'), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const open = p => g => { void g; ui.panel = p; }, gh = t => () => { ui.ghTab = t; ui.panel = 'olgh'; }, act = t => () => { ui.actTab = t; ui.panel = 'olact'; };
const xs = o => { const s = o.xs || (o.xs = {}); if (s.d !== today()) { s.d = today(); s.quyen = 0; s.cuu = 0; s.san = 0; s.te = 0; } return s; };
const tra = (g, c) => { const o = g.state.ol; if (o.gold < c) { toast(`Cần ${fmt(c)} bạc.`, false); return false; } o.gold -= c; return true; };

// ---------- RƯỢU · QUẺ ----------
export const RUOU = [
  { id: 'truc', n: 'Trúc Diệp Thanh', tx: 'kinh nghiệm +12%', exp: 0.12 }, { id: 'nhi', n: 'Nữ Nhi Hồng', tx: 'tấn công +4%', b: { atk: 0.04 } }, { id: 'dao', n: 'Thiêu Đao Tử', tx: 'khí huyết +6%', b: { hp: 0.06 } } ];
const R_MS = 1200000, giaRuou = o => Math.round(olMobGold(Math.max(5, o.lv)) * 40 / 10) * 10;
const ruouOn = o => { const r = o && o.xs && o.xs.ruou; return r && r.end > Date.now() ? RUOU.find(q => q.id === r.id) : null; };
function uong(id) { return g => { const o = g.state.ol, q = RUOU.find(r => r.id === id); if (!tra(g, giaRuou(o))) return; xs(o).ruou = { id, end: Date.now() + R_MS }; olRefresh(g); const p = g.player; if (p) { addFx('heal', p.x, p.y, {}); addText(p.x, p.y - 160, q.n, '#ffd08a', 18); } toast(`${q.n}: ${q.tx} trong 20 phút`, true); bus.emit('sfx', 'ding'); save(g.state); }; }
// quẻ: [tỉ lệ, tên, tăng rơi đồ, tăng điểm giang hồ, lời quẻ]
const QUE = [[10, 'Đại Cát', 0.3, 0, 'Mây tan trăng hiện, đồ quý tự tìm tới tay.'], [38, 'Cát', 0.16, 0, 'Gió thuận, đi đâu cũng có thu hoạch.'], [34, 'Bình', 0.06, 0, 'Không mưa không nắng, cứ làm việc của mình.'], [14, 'Hung', 0, 0.3, 'Hôm nay có sát khí: gặp người thì dễ động thủ.'], [4, 'Đại Hung', 0, 0.6, 'Huyết quang trước mặt. Kẻ dám đi thì tên tuổi vang xa.']];
const queOn = o => { const q = o && o.xs && o.xs.que; return q && q.end > Date.now() ? QUE[q.i] : null; };
function boi(g) { const o = g.state.ol, s = xs(o); if (s.queD === today()) { const q = QUE[s.que ? s.que.i : 2]; return toast(`Hôm nay đã bói: quẻ ${q[1]}. “${q[4]}”`, false); } let r = Math.random() * 100, i = 0; while (i < QUE.length - 1 && (r -= QUE[i][0]) >= 0) i++; const q = QUE[i]; s.queD = today(); s.que = { i, end: Date.now() + 5400000 }; ui.panel = null; toast(`Quẻ ${q[1]}: ${q[4]} (${q[2] ? `rơi đồ +${Math.round(q[2] * 100)}%` : `danh vọng, sát nghiệp nhận được +${Math.round(q[3] * 100)}%`} trong 90 phút)`, i < 3); bus.emit('sfx', i < 3 ? 'upgrade' : 'soul'); save(g.state); }
globalThis.__olVan = o => { const q = queOn(o); return q ? q[2] : 0; };
globalThis.__olDiemX = o => { const q = queOn(o); return q ? 1 + q[3] : 1; };
globalThis.__olNpcExp = o => { const r = ruouOn(o); return r && r.exp ? 1 + r.exp : 1; };
export const npcxBonus = o => { const r = ruouOn(o), g = G(); return r && r.b && !(g && g.state && g.state.ol === o && pvpRoom(g)) ? r.b : null; };
export const npcxChips = o => { const L = [], s = o && o.xs; if (!s) return L; const r = ruouOn(o), q = queOn(o); if (r) L.push(['酒', '#ffcf8a', Math.ceil((s.ruou.end - Date.now()) / 60000) + 'p']); if (q) L.push(['卦', q[2] ? '#9fe68a' : '#ff9a7a', Math.ceil((s.que.end - Date.now()) / 60000) + 'p']); return L; };

// ---------- CHỮA THƯƠNG · NỘP PHẠT · QUYÊN GÓP ----------
let cd1 = -1e9;
function chua(g) { const p = g.player; if (!p || p.dead) return; if (now() - cd1 < 30000) return toast('Vừa băng bó xong, chờ chút đã.', false); cd1 = now(); vitalRevive(p); p.hp = p.maxHp; p.qi = p.maxQi; addFx('heal', p.x, p.y, {}); addText(p.x, p.y - 160, 'Khí huyết, chân khí đầy', '#9ff0b0', 17); ui.panel = null; bus.emit('sfx', 'hoi_mau'); }
const phat = o => olMobGold(Math.max(10, o.lv)) * 120;
function nopPhat(g) { const o = g.state.ol, k = karma(o); if (!k) return toast('Ngươi trong sạch, không có điểm đồ sát nào.', false); if (!tra(g, phat(o))) return; o.ds.n = Math.max(0, k - 1); toast(`Nộp ${fmt(phat(o))} bạc, điểm đồ sát còn ${o.ds.n}`, true); bus.emit('sfx', 'bac'); save(g.state); }
const CUU = 3;
function cuuTe(g) { const o = g.state.ol, s = xs(o), br = daoCua(o); if (br !== 'p') return toast(br === 'm' ? 'Người trong thành thấy ngươi thì đóng cửa. Ma tu không ai nhận tiền cứu tế.' : 'Cấp 10 chọn đạo rồi hãy tới.', false); if (s.cuu >= CUU) return toast('Hôm nay đã quyên đủ 3 lần.', false); const c = Math.round(olMobGold(o.lv) * 180 / 100) * 100; if (!tra(g, c)) return; s.cuu++; addDiem(o, 18, `quyên ${fmt(c)} bạc cứu tế (${s.cuu}/${CUU})`); bus.emit('sfx', 'bac'); save(g.state); }
const thua = st => { const g = ogState(st); return g.bag.filter(it => !ogWorn(g, it) && !it.lock && !it.dao && it.q <= 2 && !it.lv && !(it.gems || []).some(Boolean) && !(it.ph || []).some(Boolean)).sort((a, b) => a.q - b.q || a.t - b.t); };
const bo = (st, L) => { const g = ogState(st), S = new Set(L); g.bag = g.bag.filter(it => !S.has(it)); };
function huyetTe(g) { const o = g.state.ol, s = xs(o), br = daoCua(o); if (br !== 'm') return toast('Huyết trì chỉ nhận người của ma đạo.', false); if (s.te >= CUU) return toast('Hôm nay đã huyết tế đủ 3 lần.', false); const L = thua(g.state).slice(0, 8); if (L.length < 8) return toast(`Cần 8 món đồ thừa phẩm Phàm tới Tinh (chưa cường hóa, không khóa giữ). Đang có ${L.length}.`, false); bo(g.state, L); s.te++; addDiem(o, 18, `huyết tế 8 món đồ (${s.te}/${CUU})`); addFx('shock', g.player.x, g.player.y, { life: 0.6, R: 160, col: [255, 60, 50], world: true }); bus.emit('sfx', 'soul'); save(g.state); }
const QUYEN = 5;
function quyenDo(g) { const o = g.state.ol, s = xs(o); if (s.quyen >= QUYEN) return toast('Hôm nay sư môn đã nhận đủ 5 lần.', false); const L = thua(g.state).slice(0, 5); if (L.length < 5) return toast(`Cần 5 món đồ thừa phẩm Phàm tới Tinh (chưa cường hóa, không khóa giữ). Đang có ${L.length}.`, false); const n = L.reduce((a, it) => a + ogSalvage(it), 0); bo(g.state, L); s.quyen++; const x = olXp(o, olMobExp(o.lv) * 45); olGainExp(g, x); ogState(g.state).stone += Math.max(3, Math.round(n * 0.7)); const br = daoCua(o); if (br) addDiem(o, 5, '', true); toast(`Sư môn nhận 5 món: +${fmt(x)} kinh nghiệm, +${Math.max(3, Math.round(n * 0.7))} đá${br ? `, +5 ${PT_NAME[br].toLowerCase()}` : ''} (${s.quyen}/${QUYEN})`, true); bus.emit('sfx', 'upgrade'); save(g.state); }

// ---------- THUÊ SĂN ----------
const SAN = 4, SAN_N = 40;
function thueSan(g) {
  const o = g.state.ol, s = xs(o), sid = g.scene.id, m = OL_MAPS[sid]; if (!m) return toast('Ở đây không có bãi quái nào để săn.', false); if (s.hs && s.hs.end > Date.now()) return toast(`Đang nhận việc: ${s.hs.n}/${SAN_N} quái ở ${s.hs.ten}.`, false); if (s.san >= SAN) return toast('Hôm nay đã làm đủ 4 việc thuê.', false);
  s.hs = { sid, ten: m.name, n: 0, end: Date.now() + 720000, lv: clamp(o.lv, m.lv[0], m.lv[1]) }; ui.panel = null; toast(`Nhận việc: hạ ${SAN_N} quái ở ${m.name} trong 12 phút`, true); bus.emit('sfx', 'nv_nhan'); save(g.state);
}
bus.on('enemy_dead', ({ e }) => {
  const g = G(); if (!g || !g.state || !g.state.online || !e || e.olLv == null || e._hsX) return; e._hsX = 1; const o = g.state.ol, s = o.xs && o.xs.hs; if (!s || s.end < Date.now() || !g.scene || g.scene.id !== s.sid) return; if (++s.n < SAN_N) return;
  const b = olMobGold(s.lv) * 70, x = olXp(o, olMobExp(s.lv) * 35); xs(o).san++; o.xs.hs = null; o.gold += b; olGainExp(g, x, true); ogState(g.state).stone += 6; note(`Xong việc thuê ở ${s.ten}: +${fmt(b)} bạc, +${fmt(x)} kinh nghiệm, +6 đá`, [255, 214, 130]); toast('Hoàn thành việc thuê săn!', true); bus.emit('sfx', 'upgrade'); save(g.state);
});
export const viecThue = o => { const s = o && o.xs && o.xs.hs; return s && s.end > Date.now() ? { ...s, need: SAN_N, left: s.end - Date.now() } : null; };

// ---------- MỘC NHÂN THỬ CHIÊU ----------
let MN = null; const MN_T = 20;
function mocNhan(g) {
  const p = g.player, o = g.state.ol; if (MN || !p || p.dead) return; if (g._inst || g._dg || g._kiep) return; const q = quaiOf(clamp(o.lv, 1, 100), 0), e = spawnMob(g, q[0], 'Mộc nhân', o.lv, p.x + 110, p.y - 10, 'elite'); if (!e) return;
  for (const f of ['_olPaid', '_ogDrop', '_gemDrop', '_exDrop', '_ofDrop', '_phDrop', '_oqDone', '_hsX']) e[f] = true; e.olExp = 0; e.olName = `Mộc nhân thử chiêu · Cấp ${o.lv}`; e.maxHp = e.hp = 5e7; e._klHold = now() + MN_T * 1000 + 4000; e.olHome = null; e._moc = 1; e.speedK = 0.0001; e.draw = veMoc; art('olu_moc'); const h0 = e.hurt; e.hurt = function (n, ...a) { if (MN && MN.e === this && MN.t < MN_T) { MN.sum += n; MN.n++; MN.hitT = now(); MN.hd = G() && G().player && G().player.x > this.x ? -1 : 1; MN.max = Math.max(MN.max, n); if (MN.t0 == null) MN.t0 = now(); } this.hp = this.maxHp; return h0.call(this, n, ...a); };
  MN = { e, t: 0, sum: 0, n: 0, max: 0, t0: null, sid: g.scene.id }; ui.panel = null; toast('Đánh mộc nhân 20 giây (tính từ đòn đầu tiên): xem mỗi giây gây bao nhiêu sát thương', true); addFx('ring', e.x, e.y - 20, { color: '#d9c7a0', life: 0.5 });
}
// mộc nhân: một tranh vẽ sẵn, trúng đòn thì lắc quanh chân
function veMoc(ctx) {
  const im = art('olu_moc'), t = now(), h = 168, u = MN ? (t - (MN.hitT || -1e9)) / 1000 : 9, r = u < 0.5 ? Math.sin(u * 34) * 0.085 * (1 - u / 0.5) * (MN.hd || 1) : 0; ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(this.x, this.y + 2, 38, 12, 0, 0, 7); ctx.fill(); if (!im) return; ctx.save(); ctx.translate(this.x, this.y + 6); ctx.rotate(r); if (this.dead) ctx.globalAlpha = Math.max(0, 1 - this.deadT * 1.6); ctx.imageSmoothingQuality = 'high'; const w = h * im.width / im.height; ctx.drawImage(im, -w / 2, -h, w, h); if (this.flash > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35; ctx.drawImage(im, -w / 2, -h, w, h); } ctx.restore();
}
export function npcxTick(game, dt) {
  const o = game.state.ol; if (o && o.xs) { const r = o.xs.ruou; if (r && r.end <= Date.now()) { o.xs.ruou = null; olRefresh(game); note('Men rượu đã tan', [200, 180, 150]); } const h = o.xs.hs; if (h && h.end <= Date.now()) { o.xs.hs = null; note(`Hết giờ, việc thuê săn ở ${h.ten} không thành`, [255, 160, 140]); } }
  if (!MN) return; const e = MN.e; if (MN.sid !== game.scene.id || !game.enemies.includes(e) || game._inst) { MN = null; return; } if (MN.t0 != null) MN.t += dt; e._cc = null; if (MN.t0 == null && (MN.w = (MN.w || 0) + dt) > 25) { e.dead = true; e.deadT = 0; MN = null; return; }
  if (MN.t >= MN_T) { const d = MN.sum / MN_T; e.dead = true; e.deadT = 0; const lines = [`Tổng sát thương 20 giây: ${fmt(MN.sum)}`, `Mỗi giây: ${fmt(d)}`, `Đòn mạnh nhất: ${fmt(MN.max)} · ${MN.n} lần trúng`]; const b = xs(o).moc || 0; if (d > b) { o.xs.moc = Math.round(d); lines.push(b ? `Kỷ lục mới! (trước đó ${fmt(b)} mỗi giây)` : 'Đã ghi làm kỷ lục của ngươi'); } else lines.push(`Kỷ lục của ngươi: ${fmt(b)} mỗi giây`); ui.olMoc = { L: lines, t: now() }; MN = null; bus.emit('sfx', 'upgrade'); save(game.state); }
}
// bảng nhỏ trong lúc thử chiêu và khi có kết quả; việc thuê săn đang làm
export function drawNpcxHud(ctx, game) {
  const o = game.state.ol, Y0 = (game._vlHud || 0) > now() - 250 ? 158 : 134; if (MN) { const x = W / 2 - 150, y = Y0; panel(ctx, x, y, 300, 56, { alpha: 0.86 }); txt(ctx, MN.t0 == null ? 'Mộc nhân · ra đòn để bắt đầu' : `Thử chiêu · còn ${Math.ceil(MN_T - MN.t)} giây`, x + 150, y + 21, 14, '#ffe28a', { align: 'center', bold: true }); txt(ctx, `${fmt(MN.sum)} · mỗi giây ${fmt(MN.sum / Math.max(1, MN.t))}`, x + 150, y + 43, 15, INK, { align: 'center', bold: true }); }
  const R = ui.olMoc; if (R) { const a = (now() - R.t) / 1000; if (a > 9 || ui.panel) { if (a > 9) ui.olMoc = null; } else { const x = W / 2 - 190, y = Y0; panel(ctx, x, y, 380, 40 + R.L.length * 24, { alpha: 0.93 }); txt(ctx, 'Kết quả thử chiêu', x + 190, y + 26, 16, '#ffe28a', { align: 'center', bold: true }); R.L.forEach((s, i) => txt(ctx, s, x + 190, y + 50 + i * 24, 14.5, i === 1 ? '#9fe68a' : INK, { align: 'center', bold: i === 1, max: 360 })); ui.buttons.push({ x, y, w: 380, h: 40 + R.L.length * 24, onClick: () => { ui.olMoc = null; } }); } }
  const v = viecThue(o); if (v && !game._inst) { const x = 372, y = Y0; panel(ctx, x, y, 250, 34, { alpha: 0.8 }); txt(ctx, `Thuê săn ${v.n}/${v.need} · ${v.ten}`, x + 12, y + 14, 11.5, '#ffe9b0', { bold: true, max: 226 }); gbar(ctx, x + 12, y + 20, 170, 7, v.n / v.need, '#9fe68a', '#2a6a34'); txt(ctx, `${Math.floor(v.left / 60000)}:${String(Math.floor(v.left / 1000) % 60).padStart(2, '0')}`, x + 238, y + 29, 11.5, INK, { align: 'right', bold: true }); }
}

// ---------- CHỢ ĐEN: 6 món, đổi hàng mỗi 4 giờ, mỗi món mua một lần ----------
let HD = { k: '', L: [] };
function hangDen(o, st) {
  const b = Math.floor(Date.now() / 144e5), k = b + ':' + Math.floor(o.lv / 10) + ':' + o.cls; if (HD.k === k) return HD.L; const r = rng(b * 4099 + o.lv), g = olMobGold(Math.max(10, o.lv)), L = [], P = [
    () => { const k2 = randPhu(o.lv >= 60 ? 3 : 4, 1.2); return { n: phuName(k2), c: g * (k2[2] <= '3' ? 2600 : 700), ic: (c, x, y, s) => phuIcon(c, k2, x, y, s), give: () => givePhu(st, k2, 1) }; },
    () => { const L1 = o.lv >= 60 ? 4 : o.lv >= 25 ? 3 : 2, k2 = randGem(L1); return { n: gemName(k2), c: g * 500 * L1, ic: (c, x, y, s) => gemIcon(c, k2, x, y, s), give: () => giveGem(st, k2, 1) }; },
    () => { const R0 = Math.random; let it; const q = r() < 0.12 ? 5 : r() < 0.55 ? 4 : 3; Math.random = r; try { it = ogMake(st, null, ogTierOfLv(o.lv), q, { cls: o.cls, bd: 1 }); } finally { Math.random = R0; } return { n: `${ogName(it)} · ${OG_Q[q].name}`, c: g * [0, 0, 0, 900, 3200, 9000][q], ic: (c, x, y, s) => ogIcon(c, it, x, y, s), give: g2 => { const e = { ...it }; delete e._m; e.uid = ogState(st).seq++; ogGive(g2, e); } }; },
    ...[['da_mm', 3, 380], ['bua_bh', 1, 520], ['xu', 2, 460], ['que', 2, 620]].map(([id, n, c]) => () => ({ n: `${n} ${OF_MATS[id].name}`, c: g * c, ic: (q, x, y, s) => ofMatIcon(q, id, x, y, s), give: () => { o.items[id] = (o.items[id] || 0) + n; } })),
    () => ({ n: '2 Phượng Vũ', c: g * 700, ic: (c, x, y, s) => dgItemIcon(c, 'phuongvu', x, y, s), give: () => { o.items.phuongvu = (o.items.phuongvu || 0) + 2; } }) ];
  const I = [0, 1, 2, 2]; while (I.length < 6) { const i = 3 + Math.floor(r() * (P.length - 3)); if (!I.includes(i)) I.push(i); } I.forEach((i, j) => { const q = P[i](); q.c = Math.round(q.c * (0.7 + 0.35 * r()) / 100) * 100; q.k = b + ':' + j; L.push(q); }); HD = { k, L }; return L;
}
export function drawDenPanel(ctx, game) {
  const st = game.state, o = st.ol, w = 860, h = 460, x = W / 2 - w / 2, y = H / 2 - h / 2, L = hangDen(o, st), B = (xs(o).den = xs(o).den || {}), left = 144e5 - Date.now() % 144e5; ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.97, col: '#b98aff' });
  txt(ctx, 'Chợ Đen Vô Luật', x + 28, y + 42, 24, '#d9b8ff', { bold: true }); txt(ctx, `Hàng không gốc gác, mỗi món mua một lần · đổi hàng sau ${Math.floor(left / 36e5)} giờ ${Math.floor(left / 6e4) % 60} phút`, x + 28, y + 66, 13, DIM); txt(ctx, `Bạc: ${fmt(o.gold)}`, x + w - 66, y + 42, 17, '#ffd76a', { align: 'right', bold: true }); button(ctx, '✕', x + w - 50, y + 14, 36, 34, () => { ui.panel = null; }, { size: 14 });
  L.forEach((q, i) => { const cx = x + 26 + (i % 3) * 272, cy = y + 88 + Math.floor(i / 3) * 176, ok = !B[q.k]; ctx.fillStyle = 'rgba(180,140,255,0.07)'; ctx.beginPath(); ctx.roundRect(cx, cy, 262, 166, 12); ctx.fill(); ctx.save(); if (!ok) ctx.globalAlpha = 0.4; q.ic(ctx, cx + 14, cy + 16, 76); txt(ctx, q.n, cx + 102, cy + 42, 14.5, INK, { bold: true, max: 150 }); txt(ctx, `${fmt(q.c)} bạc`, cx + 102, cy + 68, 15, o.gold >= q.c ? '#ffd76a' : '#ff9a7a', { bold: true, max: 150 }); ctx.restore();
    if (ok) button(ctx, 'Mua', cx + 14, cy + 114, 234, 40, () => { if (!tra(game, q.c)) return; B[q.k] = 1; khoaDoi(game, () => q.give(game)); toast(`Mua được ${q.n}`, true); bus.emit('sfx', 'bac'); save(st); }, { size: 16, primary: o.gold >= q.c }); else txt(ctx, 'Đã mua', cx + 131, cy + 140, 15, DIM, { align: 'center' }); });
}

// ---------- GẮN VIỆC CHO TỪNG NGƯỜI ----------
const R3 = () => RUOU.map(r => [g => `${r.n} · ${r.tx} · ${fmt(giaRuou(g.state.ol))} bạc`, uong(r.id)]), PH1 = [g => { const k = karma(g.state.ol); return k ? `Nộp phạt ${fmt(phat(g.state.ol))} bạc · giảm 1 điểm đồ sát (đang có ${k})` : 'Nộp phạt · ngươi không có điểm đồ sát nào'; }, nopPhat], CT = [g => `Quyên ${fmt(Math.round(olMobGold(g.state.ol.lv) * 180 / 100) * 100)} bạc cứu tế · +18 danh vọng (${xs(g.state.ol).cuu || 0}/${CUU} hôm nay)`, cuuTe];
const X = {
  x_thuoc: { opts: [['Chữa thương · hồi đầy khí huyết, chân khí', chua], ['Mua đan dược', () => { ui.olShop = 'ol_duocsu'; ui.panel = 'olshop'; }]] },
  x_ruou: { opts: [...R3(), ['Mua đồ ăn, đan dược', () => { ui.olShop = 'tieunhi'; ui.panel = 'olshop'; }], ['Hỏi chuyện giang hồ · Yêu Đế ở đâu', act('wb')], ['Nghỉ chân · hồi đầy khí huyết', chua]] },
  x_boi: { opts: [['Gieo một quẻ · mỗi ngày một lần', boi], ['Suy Diễn Thiên Cơ · sống thử một đời', act('sd')]] },
  x_gac: { opts: [PH1, ['Bảng truy nã', gh('truyna')], CT] },
  x_gh: { opts: [['Treo thưởng · sổ cừu nhân', gh('treo')], ['Bảng truy nã', gh('truyna')], ['Vô Luật Thành là chỗ nào?', gh('vl')], ['Bảng vàng hai đạo', gh('bang')]] },
  x_san: { opts: [[g => { const v = viecThue(g.state.ol); return v ? `Đang làm: ${v.n}/${v.need} quái ở ${v.ten}` : `Nhận việc thuê · hạ 40 quái quanh đây (${xs(g.state.ol).san || 0}/${SAN})`; }, thueSan], ['Chữa thương', chua], ['Bảng nhiệm vụ ngày', open('olquest')]] },
  x_moc: { opts: [['Thử chiêu với mộc nhân · đo sát thương', mocNhan], ['Luận Võ · thách đấu', act('duel')], ['Bảng kỹ năng', open('olskill')]] },
  x_sumon: { opts: [[g => `Quyên 5 món đồ thừa · kinh nghiệm, đá, điểm (${xs(g.state.ol).quyen || 0}/${QUYEN})`, quyenDo], ['Đổi danh vọng, sát nghiệp lấy đồ', gh('doi')], ['Bảng nhiệm vụ ngày', open('olquest')], ['Bảng vàng hai đạo', gh('bang')]] },
  x_cong: { opts: [['Bản đồ thế giới', open('olworld')], ['Truyền tống', open('oltele')], ['Hoạt động đang mở', act('wb')]] },
  x_choi: { opts: [['Vòng quay Vạn Giới', open('olquay')], ['Hoạt động đang mở', act('wb')], ['Luận Võ · thách đấu', act('duel')]] },
  vl_treo: { greet: 'Ở đây không có luật, chỉ có giá.', opts: [['Sổ cừu nhân · treo thưởng', gh('treo')], ['Bảng truy nã · nhận lệnh', gh('truyna')], PH1, ['Vô Luật Thành là chỗ nào?', gh('vl')]] },
  vl_chinh: { greet: 'Chính khí không ở trong lời nói, ở chỗ dám đứng ra.', opts: [['Đổi danh vọng lấy đồ', gh('doi')], CT, ['Bảng vàng chính đạo', () => { ui.ghBr = 'p'; ui.ghTab = 'bang'; ui.panel = 'olgh'; }], ['Danh hiệu', open('oltitle')]] },
  vl_ma: { greet: 'Máu chưa khô mà đã nghĩ tới chuyện đổi đồ? Khà khà.', opts: [['Đổi sát nghiệp lấy đồ', gh('doi')], [g => `Huyết tế 8 món đồ thừa · +18 sát nghiệp (${xs(g.state.ol).te || 0}/${CUU} hôm nay)`, huyetTe], ['Bảng vàng ma đạo', () => { ui.ghBr = 'm'; ui.ghTab = 'bang'; ui.panel = 'olgh'; }], ['Danh hiệu', open('oltitle')]] },
  vl_buon: { greet: 'Suỵt. Hàng này không có gốc gác.', opts: [['Xem hàng chợ đen', open('olden')], ['Bán đồ hàng loạt', () => { ui.bagTab = 'bag'; ui.bagSweep = true; ui.panel = 'olbag'; }], ['Chợ · mua bán với người khác', open('olcho')]] },
  vl_do: { greet: 'Trả tiền trước, sống chết tự lo.', opts: [...Object.entries(VL).map(([id, q]) => [`${q.name} · bãi quái cấp ${q.lv[0]}–${q.lv[1]}`, g => vlToi(g, id)]), ['Tháp truyền tống · về thành', open('oltele')]] },
  vl_co: { greet: 'Lão chỉ soi gương. Đời trong gương sống ra sao là do ngươi chọn.', opts: [['Suy Diễn Thiên Cơ · sống thử một đời', act('sd')], ['Gieo một quẻ · mỗi ngày một lần', boi]] },
  vl_bi: { greet: 'Bản đồ thì ta có, đèn cũng có. Chỉ thiếu người dám đi đầu thôi!', opts: [['Thám Hiểm Bí Cảnh', act('bc')], ['Hoạt động khác', act('wb')]] },
};
for (const [k, F] of Object.entries(X)) NPC_FN[k] = { greet: '', ...F };
// ai làm việc gì: [mã NPC]: việc — theo từng bản đồ, '*' là mọi nơi
const VIEC = {
  '*': { dongmon: 'x_cong', nudetu: 'x_thuoc', detu_a: 'x_moc', detu_b: 'x_moc', truonglao_b: 'x_sumon', truonglao_a: 'x_sumon', ol_duocsu: 'ol_duocsu', linhthanh: 'x_gac', tieunhi: 'x_ruou', onglao: 'x_boi', giangho: 'x_gh', latieuvan: 'x_sumon', tongdoc: 'x_gac', vuongtong: 'x_gac', nghiembathoang: 'x_gac', vuongthieu: 'x_choi', bachhoanu: 'x_ruou', yeunu: 'x_ruou', vuongmylan: 'x_san2', cotruongvo: 'x_moc', longtieuthien: 'x_moc', hoangdinhtien: 'x_moc', thientamhieu: 'x_moc', bachhoanu2: 'x_moc', hoavanhung: 'x_moc', truongduong: 'x_gh', khach: 'ol_thuongnhan' },
  ol_hauson: { dongmon: 'x_moc', nudetu: 'x_thuoc' }, ol_quanhung: { giangho: 'x_san' }, ol_haigiac: { giangho: 'x_san' }, ol_vanthu: { giangho: 'x_san' }, ol_umminh: { onglao: 'x_boi' }, ol_hoadiem: { truonglao_b: 'x_san' },
};
VIEC['*'].vuongmylan = 'x_choi';
for (const [sid, S] of Object.entries(SCENES)) { if (!S.online || !S.npcs) continue; for (const n of S.npcs) { if (n.fn || NPC_FN[n.id]) continue; const v = (VIEC[sid] || {})[n.id] || VIEC['*'][n.id]; if (!v || !NPC_FN[v]) continue; n.fn = v; const d = DIALOGUE[n.talk]; if (!n.greet && Array.isArray(d) && d[0]) n.greet = Array.isArray(d[0]) ? d[0][1] : ''; } }
// thêm người mới vào các thành [bản đồ, mã, x, y]
const MOI = [['ol_vanson', 'vl_co', 1050, 1180], ['ol_vanson', 'vl_bi', 1560, 1240], ['ol_lacduong', 'vl_treo', 1300, 1500], ['ol_lacduong', 'vl_co', 1820, 1500], ['ol_kimlang', 'vl_treo', 1300, 1700], ['ol_thienkiem', 'vl_treo', 1300, 1330], ['ol_thuongthanh', 'vl_co', 1100, 1290], ['ol_thuongthanh', 'vl_bi', 1970, 1290], ['ol_thuongthanh', 'vl_treo', 1536, 1430], ['ol_tiencung', 'vl_co', 1330, 1180], ['ol_tiencung', 'vl_bi', 1740, 1180]];
const LB = { vl_co: ['Thiên Cơ Lão Nhân · suy diễn, bói quẻ', X.vl_co.greet], vl_bi: ['Lục Tiểu Đăng · bí cảnh', X.vl_bi.greet], vl_treo: ['Độc Nhãn Lâu Chủ · treo thưởng', 'Có thù thì trả, có tiền thì khỏi phải tự trả. Ngươi thuộc loại nào?'] };
for (const [sid, id, x, y] of MOI) { const S = SCENES[sid]; if (!S) continue; const talk = 'olc_x_' + id; DIALOGUE[talk] = [[id, LB[id][1]]]; S.npcs = [...(S.npcs || []), { id, x, y, dir: 0, label: LB[id][0], talk, fn: id, greet: LB[id][1], moi: 1 }]; }
HX.tick.push(npcxTick); HX.bonus.push(npcxBonus); HX.chips.push(npcxChips); HX.hudTop.push(drawNpcxHud);
void GOLD; void haGuc;
