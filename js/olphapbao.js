// ============================================================
// PHÁP BẢO BẢN MỆNH (bản Online)
//  · Lơ lửng sau lưng nhân vật, lắp ở trang "Trang bị 2" trong hành trang, tháo lắp như đồ. Phái nào, đạo nào cũng chế tạo và dùng được cả 12 pháp bảo (it.cls, it.br là kiểu đã chọn).
//    Chế tạo từ nguyên liệu; tháo ra hoặc đem nâng cấp thì về hành trang.
//  · TƯ CHẤT: lúc chế tạo mỗi dòng gieo sẵn một trị số ban đầu; tới cấp 30 được ban đầu cộng thêm một phần trăm của chính nó, nên ban đầu càng cao thì cuối càng cao:
//      cấp 1 điểm tiềm năng chủ đạo 5–10 (+300% → 20–40) · cấp 10 % sát thương chính hoặc ma đạo 10–12,5% (+60% → 16–20%, đổi dòng tốn tiên thạch)
//      · cấp 15 % phòng thủ 10–12,5% (+60% → 16–20%) · cấp 20 % khí huyết 10–12% (+25% → 12,5–15%) · cấp 30 kĩ năng tấn công hoặc phòng thủ +1
//  · Mỗi lần nâng cấp mất thời gian thật: 6 giờ ở cấp 1, dài dần tới 15 ngày để lên cấp 30. Thời Quang Sa (mua bằng tiên thạch) rút ngắn.
//  · THỨC TỈNH (nhân vật cấp 60, rất nhiều nguyên liệu từ hoạt động): tỉ lệ kích hoạt ngẫu nhiên 1–4%, tăng dần theo cấp tới tối đa 15%; thời gian hộ thể ngẫu nhiên 5–7 giây, tăng dần theo cấp tới tối đa 10 giây.
//    Mỗi đòn, mỗi chiêu ĐÁNH TRÚNG và mỗi lần BỊ ĐÁNH TRÚNG đều gieo riêng hai lần:
//      hộ thể: công, thủ +30% · thi triển chiêu riêng của pháp bảo (12 chiêu, PB_SK): bay lên đỉnh đầu, đánh MỌI mục tiêu trong tầm, mỗi con chịu một đòn đánh thường,
//      không chí mạng, không xuyên giáp, giãn cách 1 giây; đang hộ thể thì tỉ lệ ra chiêu +1→3%
//    Tách thức tỉnh nhận lại 20% nguyên liệu, thức tỉnh lại sẽ gieo tỉ lệ mới.
//  Ảnh: ol_pb.webp (6 phái × chính / ma) · pfx_x16_pb_on* (hộ thể) · pfx_x16_pb_<phái><đạo> (chiêu) · olu_moi (nguyên liệu) — Gemini vẽ
// ============================================================
import { W, H, bus, gfx } from './core.js?v=388998';
import { HX } from './olx.js?v=388998';
import { addText, addFx, fx } from './combat.js?v=388998';
import { ui, button, toast, note, FONT } from './ui.js?v=388998';
import { save } from './quest.js?v=388998';
import { panel, txt, gbar, GOLD, INK, DIM } from './olui.js?v=388998';
import { art, cell, cover } from './olart.js?v=388998';
import { OL_CLASSES, OL_CLASS_IDS, OL_ATTR, OL_RANGE, olBranch } from './oldata.js?v=388998';
import { askBox } from './olbao.js?v=388998';
import { skImg, skStrike } from './olskfx.js?v=388998';
import { bite } from './olfx.js?v=388998';
import { tach } from './olngu.js?v=388998';

export const PB_MAX = 30, PB_AWLV = 60, PB_BUFF = 0.3, PB_SWAP = 20;
const pbR = p => { const o = p.state && p.state.ol, C = o && OL_CLASSES[o.cls]; return C && C.ranged ? OL_RANGE.far + 300 : OL_RANGE.near + 360; };   // tầm chiêu của pháp bảo: phủ gần kín màn hình quanh người (đánh xa 860, cận chiến 680)
// tên theo phái: [chính đạo, ma đạo]
export const PB_NAME = { tadiem: ['Bát Quái Kính', 'Chiêu Hồn Phiên'], nguykhisuong: ['Vạn Kiếm Hạp', 'Huyết Luân'], tantamtu: ['Đào Hoa Kính', 'Bỉ Ngạn Đăng'], covandao: ['Hỗn Thiên Nghi', 'Phệ Tinh Bàn'], duchongnhan: ['Phượng Hoàng Đỉnh', 'Ma Diễm Đỉnh'], tadaouan: ['Băng Tâm Tháp', 'U Minh Tháp'] };
// chiêu của từng pháp bảo: [tên chiêu, tờ hình 16 khung, màu] · [chính đạo, ma đạo]
export const PB_SK = {
  tadiem: [['Càn Khôn Thần Quang', 'pb_tdp', [255, 214, 110]], ['Vạn Hồn Phệ Thể', 'pb_tdm', [196, 120, 255]]],
  nguykhisuong: [['Kiếm Hạp Khai Thiên', 'pb_ksp', [130, 226, 255]], ['Huyết Luân Đoạn Không', 'pb_ksm', [255, 84, 84]]],
  tantamtu: [['Kính Hoa Thủy Nguyệt', 'pb_asp', [255, 160, 200]], ['Vong Xuyên Dẫn Hồn', 'pb_asm', [255, 96, 70]]],
  covandao: [['Hỗn Thiên Tinh Vẫn', 'pb_txp', [255, 222, 140]], ['Phệ Tinh Quy Khư', 'pb_txm', [214, 110, 255]]],
  duchongnhan: [['Phượng Minh Cửu Tiêu', 'pb_hpp', [255, 170, 80]], ['Ma Diễm Thôn Thiên', 'pb_hpm', [200, 110, 255]]],
  tadaouan: [['Băng Tháp Trấn Ma', 'pb_btp', [160, 228, 255]], ['U Minh Tỏa Hồn', 'pb_btm', [96, 232, 206]]],
};
export const PB_MATS = {
  phoipb: { name: 'Phôi Pháp Bảo', ic: 6, col: [240, 205, 110], from: 'Yêu Đế, boss lớn, phó bản tổ đội khó' },
  huyenthiet: { name: 'Huyền Thiết Tinh', ic: 3, col: [180, 140, 255], from: 'mọi boss phòng, Thủ Ngọc Yêu Linh' },
  thanmoc: { name: 'Thần Mộc Tâm', ic: 4, col: [165, 215, 95], from: 'phó bản tổ đội, Ải Thử Luyện' },
  thienhoa: { name: 'Thiên Hỏa Chủng', ic: 5, col: [255, 125, 85], from: 'Đăng Tiên Lộ, bang chiến' },
  khilinh: { name: 'Khí Linh', ic: 2, col: [255, 222, 140], from: 'Yêu Đế thế giới, Luận Võ, bang chiến' },
  tqs1: { name: 'Thời Quang Sa', ic: 7, col: [130, 210, 235], h: 6, tt: 5 },
  tqs2: { name: 'Đại Thời Quang Sa', ic: 8, col: [255, 215, 120], h: 48, tt: 30 },
};
for (const M of Object.values(PB_MATS)) M.desc = M.h ? `Rút ngắn ${M.h} giờ thời gian nâng cấp pháp bảo. Mua bằng tiên thạch trong bảng Pháp Bảo hoặc Kỳ Trân Các.` : `Nguyên liệu pháp bảo bản mệnh: chế tạo, nâng cấp, thức tỉnh. Nhận từ ${M.from}.`;
const MAKE = { phoipb: 1, huyenthiet: 10, thanmoc: 10, gold: 1000000 }, AWAKE = { khilinh: 80, thienhoa: 80, huyenthiet: 60, thanmoc: 60, gold: 10000000 };
const upCost = lv => ({ huyenthiet: 2 + lv, thanmoc: 2 + lv, ...(lv >= 10 ? { thienhoa: Math.ceil((lv - 8) / 2) } : {}), ...(lv >= 20 ? { khilinh: Math.ceil((lv - 18) / 2) } : {}), gold: 100000 * lv });
export const upHours = lv => 6 * Math.pow(60, (lv - 1) / 28);   // cấp lv → lv + 1: 6 giờ … 360 giờ (15 ngày)

const fmt = n => Math.round(n).toLocaleString('vi-VN'), p1 = v => (Math.round(v * 1000) / 10).toLocaleString('vi-VN') + '%', G = () => globalThis.__tldGame, now = () => performance.now(), rgb = (c, a = 1) => `rgba(${c.join(',')},${a})`;
export const pbState = o => o.phb || (o.phb = { list: [], on: null, seq: 1 });
export const pbCur = o => { const S = o && o.phb; return S && S.on != null ? S.list.find(q => q.uid === S.on && !q.up) || null : null; };
const lk = lv => (lv - 1) / (PB_MAX - 1);
// it.b: điểm tiềm năng ban đầu · it.r: trị ban đầu của ba dòng % (sát thương, phòng thủ, khí huyết) · it.k: kĩ năng mở ở cấp 30 ('A' công, 'D' thủ)
const ROLL = [[0.1, 0.125], [0.1, 0.125], [0.1, 0.12]], GROW = [3, 0.6, 0.6, 0.25], OPEN = [1, 10, 15, 20];
const roll = x => ROLL.map(([a, z]) => Math.round((a + (z - a) * Math.max(0, Math.min(1, x == null ? Math.random() : x + Math.random() * 0.4 - 0.2))) * 1000) / 1000);
const fixPb = it => { if (!it.r) it.r = roll((it.b - 5) / 5); if (!it.k) it.k = Math.random() < 0.5 ? 'A' : 'D'; return it; };   // pháp bảo luyện từ bản cũ: tư chất các dòng theo điểm ban đầu của nó
const pbV = (it, i, lv = it.lv) => { fixPb(it); return (i ? it.r[i - 1] : it.b) * (1 + GROW[i] * Math.max(0, lv - OPEN[i]) / (PB_MAX - OPEN[i])); };
export const pbPts = (it, lv) => Math.round(pbV(it, 0, lv)), pbDmg = it => it.lv < 10 ? 0 : pbV(it, 1), pbDef = it => it.lv < 15 ? 0 : pbV(it, 2), pbHp = it => it.lv < 20 ? 0 : pbV(it, 3);
export const pbSkill = it => it.lv < PB_MAX ? '' : fixPb(it).k === 'A' ? 'skUp' : 'skDf', pbSkName = it => fixPb(it).k === 'A' ? 'Kĩ năng tấn công' : 'Kĩ năng phòng thủ';
// tư chất chung (%): trung bình độ tốt của bốn trị số ban đầu
export const pbTu = it => { fixPb(it); return Math.round(((it.b - 5) / 5 + it.r.reduce((s, v, i) => s + (v - ROLL[i][0]) / (ROLL[i][1] - ROLL[i][0]), 0)) / 4 * 100); };
export const pbCh = it => it.aw ? Math.min(15, it.aw.ch + (15 - it.aw.ch) * lk(it.lv)) : 0, pbDu0 = it => { const a = it.aw; if (!a) return 5; if (!a.du) a.du = 5 + ((it.uid * 37 + Math.round(a.ch * 10) * 13) % 21) / 10; return a.du; }, pbDur = (it, lv = it.lv) => pbDu0(it) * (1 + 3 / 7 * lk(lv)), pbPlus = it => 1 + 2 * lk(it.lv);
// kiểu chính / ma của một pháp bảo; món luyện từ bản cũ chưa ghi kiểu thì theo đạo của chủ
export const pbDao = (it, br) => (it.br || br) === 'm' ? 'm' : 'p', pbName = (it, br) => PB_NAME[it.cls][pbDao(it, br) === 'm' ? 1 : 0], pbChieu = (it, br) => PB_SK[it.cls][pbDao(it, br) === 'm' ? 1 : 0];
// cộng vào chỉ số trang bị (olgear.ogRecalc gọi)
globalThis.__olPbStat = (st, b) => { const o = st.ol, it = pbCur(o); if (!it) return; const m = OL_CLASSES[o.cls].main, add = (k, v) => { if (v) b[k] = (b[k] || 0) + v; }; add(m, pbPts(it)); if (it.d) add('dmg' + it.d, pbDmg(it)); add('defp', pbDef(it)); add('hp', pbHp(it)); if (pbSkill(it)) add(pbSkill(it), 1); };
globalThis.__olPbPts = (st, id) => { const it = pbCur(st.ol); return it && OL_CLASSES[st.ol.cls].main === id ? pbPts(it) : 0; };
const refresh = () => { if (globalThis.__olRefresh) globalThis.__olRefresh(); };

// ---------- nguyên liệu ----------
export const pbmN = (o, id) => (o.items && o.items[id]) || 0;
export function givePbm(o, id, n) { o.items[id] = pbmN(o, id) + n; if (o.items[id] <= 0) delete o.items[id]; }
export function pbmIcon(ctx, id, x, y, s) { const M = PB_MATS[id]; ctx.save(); ctx.fillStyle = 'rgba(16,11,8,0.92)'; ctx.beginPath(); ctx.roundRect(x, y, s, s, 7); ctx.fill(); const g = ctx.createRadialGradient(x + s / 2, y + s / 2, 1, x + s / 2, y + s / 2, s * 0.58); g.addColorStop(0, rgb(M.col, 0.32)); g.addColorStop(1, rgb(M.col, 0)); ctx.fillStyle = g; ctx.fillRect(x, y, s, s); cell(ctx, 'olu_moi', 4, 3, M.ic, x + s / 2, y + s / 2, s * 1.02); ctx.strokeStyle = rgb(M.col, 0.8); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(x + 1, y + 1, s - 2, s - 2, 7); ctx.stroke(); ctx.restore(); }
// rơi ra đất từ boss
export function pbDrop(game, e, id, n, dx = 0) { const M = PB_MATS[id], o = game.state.ol, give = (x, y) => { givePbm(o, id, n); note(`Nhặt được ${M.name} ×${n}`, M.col); if (x != null) addText(x, y - 130, `+${n} ${M.name}`, rgb(M.col), 15); }; if (globalThis.__olLoot) globalThis.__olLoot({ cat: 'other', col: M.col, x: e.x + dx, y: e.y + 44, give, icon: (c, x, y, s) => pbmIcon(c, id, x, y, s) }); else give(e.x, e.y); }
bus.on('ol_boss', ({ e, wd }) => { const g = G(); if (!g || !g.state || !g.state.online || !e) return; const big = e.olLv % 10 === 0; if (wd) { pbDrop(g, e, 'khilinh', 12, -60); pbDrop(g, e, 'phoipb', 1, 60); } else { pbDrop(g, e, 'huyenthiet', big ? 3 : 2, -50); if (big && Math.random() < 0.25) pbDrop(g, e, 'phoipb', 1, 50); } });
bus.on('enemy_dead', ({ e }) => { const g = G(); if (!g || !g.state || !g.state.online || !e || !e._pnG || e._pbD) return; e._pbD = 1; pbDrop(g, e, 'huyenthiet', 1, 70); });   // Thủ Ngọc Yêu Linh ở Vạn Phù Ngọc Uyên
const lack = (o, C) => { const L = []; for (const [k, n] of Object.entries(C)) if (k === 'gold' ? o.gold < n : pbmN(o, k) < n) L.push(k); return L; };
function pay(o, C) { for (const [k, n] of Object.entries(C)) if (k === 'gold') o.gold -= n; else givePbm(o, k, -n); }

// ---------- chế tạo, tháo lắp, nâng cấp, thức tỉnh ----------
const pbKieu = o => ui.pbKieu && PB_NAME[ui.pbKieu[0]] ? ui.pbKieu : [o.cls, olBranch(o) === 'm' ? 'm' : 'p'];   // kiểu đang chọn để chế tạo
export function pbMake(game) { const o = game.state.ol, S = pbState(o); if (S.list.length >= 6) return toast('Chỉ giữ được 6 pháp bảo. Phân giải bớt đã.', false); const L = lack(o, MAKE); if (L.length) return toast(`Còn thiếu ${L.map(k => k === 'gold' ? 'bạc' : PB_MATS[k].name).join(', ')}.`, false); pay(o, MAKE); const [hc, hb] = pbKieu(o), it = { uid: S.seq++, cls: hc, br: hb, lv: 1, b: 5 + Math.floor(Math.random() * 6), r: roll(), k: Math.random() < 0.5 ? 'A' : 'D', up: null, aw: null }; S.list.push(it); if (S.on == null) S.on = it.uid; ui.pbSel = it.uid; ui.pbFx = now(); toast(`Luyện thành ${pbName(it, olBranch(o))}: tư chất ${pbTu(it)}%, tiềm năng chủ đạo +${it.b}`, true); bus.emit('sfx', 'nhat_hiem'); refresh(); save(game.state); }
export function pbWear(game, it) { const o = game.state.ol, S = pbState(o); if (it.up) return toast('Pháp bảo đang trong lò nâng cấp.', false); S.on = S.on === it.uid ? null : it.uid; bus.emit('sfx', 'mac_do'); refresh(); save(game.state); }
export function pbUp(game, it) { const o = game.state.ol, S = pbState(o); if (it.lv >= PB_MAX || it.up) return; const C = upCost(it.lv), L = lack(o, C); if (L.length) return toast(`Còn thiếu ${L.map(k => k === 'gold' ? 'bạc' : PB_MATS[k].name).join(', ')}.`, false); pay(o, C); const h = upHours(it.lv), n = Date.now(); it.up = { a: n, z: n + h * 3600000 }; if (S.on === it.uid) { S.on = null; toast('Pháp bảo vào lò nâng cấp, tạm về hành trang. Xong thì lắp lại.', true); } else toast('Pháp bảo vào lò nâng cấp.', true); it.back = 1; bus.emit('sfx', 'bua'); refresh(); save(game.state); }
function pbDone(game, it) { const o = game.state.ol, S = pbState(o); it.up = null; it.lv++; if (it.lv >= 10 && !it.d) it.d = Math.random() < 0.5 ? 'P' : 'M'; note(`${pbName(it, olBranch(o))} lên cấp ${it.lv}${it.lv === 10 ? `: mở dòng sát thương ${it.d === 'P' ? 'Chính đạo' : 'Ma đạo'}` : it.lv === 15 ? ': mở dòng phòng thủ' : it.lv === 20 ? ': mở dòng khí huyết' : it.lv === PB_MAX ? `: mở dòng ${pbSkName(it)} +1` : ''}. Mở hành trang, trang Trang bị 2 để lắp.`, [255, 222, 130]); void S; ui.pbFx = now(); bus.emit('sfx', 'cuong_ok'); refresh(); save(game.state); }
let wait = 0;
export function pbTick(game, dt) { if ((wait -= dt) > 0) return; wait = 1; const o = game.state && game.state.ol, S = o && o.phb; if (!S) return; const n = Date.now(); for (const it of S.list) if (it.up && n >= it.up.z) pbDone(game, it); }
export function pbSand(game, it, id) { const o = game.state.ol, M = PB_MATS[id]; if (!it.up) return; if (!(pbmN(o, id) > 0)) { if ((o.tt || 0) < M.tt) return toast(`Không có ${M.name} và không đủ ${M.tt} tiên thạch để mua.`, false); o.tt -= M.tt; } else givePbm(o, id, -1); it.up.z -= M.h * 3600000; bus.emit('sfx', 'ding'); if (Date.now() >= it.up.z) pbDone(game, it); else save(game.state); }
export function pbAwake(game, it) { const o = game.state.ol; if (it.aw) return; if (o.lv < PB_AWLV) return toast(`Nhân vật cấp ${PB_AWLV} mới thức tỉnh được pháp bảo.`, false); const L = lack(o, AWAKE); if (L.length) return toast(`Còn thiếu ${L.map(k => k === 'gold' ? 'bạc' : PB_MATS[k].name).join(', ')}.`, false);
  askBox({ title: `Thức tỉnh ${pbName(it, olBranch(o))}?`, icon: (c, x, y, s) => pbIcon(c, it, olBranch(o), x, y, s), lines: [['Gieo ngẫu nhiên: tỉ lệ kích hoạt 1–4%, thời gian hộ thể 5–7 giây. Số ban đầu càng cao, cấp 30 càng cao.'], ['Tốn ' + Object.entries(AWAKE).map(([k, n]) => k === 'gold' ? `${fmt(n)} bạc` : `${n} ${PB_MATS[k].name}`).join(', ') + '.', '#ffb890'], ['Không vừa ý thì tách thức tỉnh, nhận lại 20%.', '#d8ccb0']], btn: 'Thức tỉnh', fn: () => { if (it.aw || lack(o, AWAKE).length) return; pay(o, AWAKE); it.aw = { ch: Math.round((1 + Math.random() * 3) * 10) / 10, du: Math.round((5 + Math.random() * 2) * 10) / 10 }; ui.pbFx = now(); toast(`Pháp bảo thức tỉnh! Tỉ lệ ${String(it.aw.ch).replace('.', ',')}%, hộ thể ${String(it.aw.du).replace('.', ',')} giây`, true); bus.emit('sfx', 'dot_pha_ok'); refresh(); save(game.state); } }); }
export function pbUnawake(game, it) { const o = game.state.ol; if (!it.aw) return; const B = Object.fromEntries(Object.entries(AWAKE).map(([k, n]) => [k, Math.floor(n * 0.2)]));
  askBox({ title: 'Tách thức tỉnh?', icon: (c, x, y, s) => pbIcon(c, it, olBranch(o), x, y, s), lines: [[`Đang có tỉ lệ kích hoạt ${pbCh(it).toFixed(1).replace('.', ',')}%, hộ thể ${pbDur(it).toFixed(1).replace('.', ',')} giây.`, '#ffe28a'], ['Pháp bảo mất hiệu ứng, cấp và chỉ số giữ nguyên.'], ['Nhận lại 20%: ' + Object.entries(B).map(([k, n]) => k === 'gold' ? `${fmt(n)} bạc` : `${n} ${PB_MATS[k].name}`).join(', ') + '.', '#9fe68a']], btn: 'Đồng ý tách', fn: () => { if (!it.aw) return; it.aw = null; for (const [k, n] of Object.entries(B)) if (k === 'gold') o.gold += n; else givePbm(o, k, n); bus.emit('sfx', 'ding'); toast('Đã tách thức tỉnh, nhận lại 20% nguyên liệu.', true); refresh(); save(game.state); } }); }
function pbSwap(game, it) { const o = game.state.ol; if (!it.d) return; if ((o.tt || 0) < PB_SWAP) return toast(`Cần ${PB_SWAP} tiên thạch.`, false); o.tt -= PB_SWAP; it.d = it.d === 'P' ? 'M' : 'P'; bus.emit('sfx', 'hoc_chieu'); toast(`Đã đổi sang sát thương ${it.d === 'P' ? 'Chính đạo' : 'Ma đạo'}.`, true); refresh(); save(game.state); }
function pbSwapK(game, it) { const o = game.state.ol; if ((o.tt || 0) < PB_SWAP) return toast(`Cần ${PB_SWAP} tiên thạch.`, false); o.tt -= PB_SWAP; fixPb(it).k = it.k === 'A' ? 'D' : 'A'; bus.emit('sfx', 'hoc_chieu'); toast(`Đã đổi sang ${pbSkName(it)}.`, true); refresh(); save(game.state); }
function pbScrap(game, it) { const o = game.state.ol, S = pbState(o); if (S.on === it.uid || it.up) return toast('Tháo pháp bảo ra trước đã.', false); askBox({ title: 'Phân giải pháp bảo?', icon: (c, x, y, s) => pbIcon(c, it, olBranch(o), x, y, s), lines: [[`${pbName(it, olBranch(o))} cấp ${it.lv}, tư chất ${pbTu(it)}%, tiềm năng +${pbPts(it)}.`], ['Mất hẳn pháp bảo, nhận lại 5 Huyền Thiết Tinh và 5 Thần Mộc Tâm.', '#ffb890']], btn: 'Phân giải', fn: () => { S.list = S.list.filter(q => q !== it); givePbm(o, 'huyenthiet', 5); givePbm(o, 'thanmoc', 5); if (ui.pbSel === it.uid) ui.pbSel = null; save(game.state); } }); }
// mã admin3: đủ nguyên liệu để chế tạo, nâng hết cấp và thức tỉnh vài lần
globalThis.__olPbTest = o => { for (const [k, n] of Object.entries({ phoipb: 3, huyenthiet: 900, thanmoc: 900, thienhoa: 500, khilinh: 500, tqs1: 20, tqs2: 60 })) givePbm(o, k, n); return '3 Phôi Pháp Bảo, 900 Huyền Thiết Tinh, 900 Thần Mộc Tâm, 500 Thiên Hỏa Chủng, 500 Khí Linh, 20 Thời Quang Sa, 60 Đại Thời Quang Sa'; };

// ---------- KÍCH HOẠT KHI ĐÁNH TRÚNG VÀ KHI BỊ ĐÁNH ----------
export const pbBuffed = p => !!(p && p._pbOn > now());
export function pbHurt(game, p, roll) {
  const o = p.state && p.state.ol, it = pbCur(o); if (!it || !it.aw || o.lv < PB_AWLV || p.dead) return; if (roll) { if (roll._pb) return; roll._pb = 1; }
  const n = now(), on = p._pbOn > n, c = pbCh(it) / 100, m = pbDao(it, olBranch(o));
  if (!on && Math.random() < c) { p._pbOn = n + pbDur(it) * 1000; p._pbT0 = n; skImg('pb_on' + m); addText(p.x, p.y - 188, `${pbName(it, m)} hộ thể`, m === 'm' ? '#ff9ad0' : '#ffe9a0', 19); addText(p.x, p.y - 166, 'Công, thủ +30%', '#9fe68a', 15); addFx('ring', p.x, p.y - 30, { color: m === 'm' ? '#ff6ab0' : '#ffe28a', life: 0.7 }); bus.emit('sfx', 'cot_sang'); }
  if (!(p._pbW > n) && Math.random() < c + (on ? pbPlus(it) / 100 : 0) && pbCast(game, p, it, m)) p._pbW = n + 1000;
}
// LÀN SÓNG QUÉT QUA khi pháp bảo thi triển (tranh Gemini, nhuộm theo màu pháp bảo): sóng bật lên quanh người (olu_song: 4 × 4 khung) rồi cả vòng sóng thần (olu_vong) lăn ra tới hết tầm chiêu, tới đâu mục tiêu trúng đòn tới đó.
// Nửa vòng phía xa vẽ dưới mọi vật, nửa vòng phía gần vẽ trên cùng
const SONG = [], S_MO = 0.3, S_DI = 0.8, S_TAN = 0.3, S_R0 = 130, SM = new Map();   // giây: sóng bật lên · lăn hết tầm · tan; bán kính lúc bắt đầu lăn
const songToi = (d, RR) => S_MO + S_DI * Math.pow(Math.max(0, Math.min(1, (d - S_R0) / (RR - S_R0))), 0.87);   // giây thứ mấy thì đầu sóng chạm vật ở cách d
function toSong(n, S) {   // tờ sóng đã nhuộm màu, giữ vài màu gần nhất
  const im = art(n); if (!im) return null; const k = n + S.k, c0 = SM.get(k); if (c0) return c0; const z = gfx.touch || gfx.low ? 0.7 : 1, c = document.createElement('canvas'); c.width = Math.round(im.width * z); c.height = Math.round(im.height * z); const g = c.getContext('2d'); if (!g) return im;
  g.drawImage(im, 0, 0, c.width, c.height); g.globalCompositeOperation = 'color'; g.globalAlpha = 0.84; g.fillStyle = rgb(S.col); g.fillRect(0, 0, c.width, c.height); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0, c.width, c.height); SM.set(k, c); while (SM.size > 6) SM.delete(SM.keys().next().value); return c;
}
function veSong(g, gan) {
  const n = now(); for (let i = SONG.length - 1; i >= 0; i--) if (n - SONG[i].t > (S_MO + S_DI + S_TAN) * 1000) SONG.splice(i, 1); if (!SONG.length) return; g.save(); g.imageSmoothingQuality = 'medium';
  for (const S of SONG) { const t = (n - S.t) / 1000, u = (t - S_MO) / S_DI, tan = Math.max(0, Math.min(1, (u - 0.9) * S_DI / (S_TAN + S_DI * 0.1)));
    if (t < S_MO + 0.24) { const im = toSong('olu_song', S); if (im) { const c = im.width / 4, f = Math.min(10, Math.floor(t / (S_MO + 0.24) * 11)), w = 360 + 260 * t; g.globalAlpha = Math.min(1, t * 10, (S_MO + 0.24 - t) * 7) * 0.95; g.drawImage(im, (f & 3) * c, (f >> 2) * c + (gan ? c * 0.55 : 0), c, c * (gan ? 0.45 : 0.55), S.x - w / 2, S.y - w * 0.55 + (gan ? w * 0.55 : 0), w, w * (gan ? 0.45 : 0.55)); } }
    if (u <= 0) continue; const R = S_R0 + (S.R - S_R0) * Math.pow(Math.min(1, u), 1.15) + tan * 60, im = toSong('olu_vong', S), al = Math.min(1, u * 5) * (1 - tan); if (!im) continue;
    if (!gan) { const q = g.createRadialGradient(0, 0, R * 0.5, 0, 0, R); q.addColorStop(0, rgb(S.col, 0)); q.addColorStop(0.84, rgb(S.col, 0.24 * al)); q.addColorStop(1, rgb(S.col, 0)); g.save(); g.globalAlpha = 1; g.translate(S.x, S.y); g.scale(1, 0.68); g.fillStyle = q; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.restore(); }   // bọt nước loang trên mặt đất phía sau đầu sóng
    // cắt dọc thành lát mỏng, mỗi lát nhấp nhô theo nhịp nên cả vòng sóng cuộn chứ không trơ như tranh tĩnh
    const k = R / 470, W1 = 1212 * k, H1 = 728 * k * 1.22, L = gfx.many || gfx.low ? 16 : 32, sw = im.width / L, dw = W1 / L, sy = gan ? im.height / 2 : 0; g.globalAlpha = al;
    for (let i = 0; i < L; i++) { const dy = (Math.sin(t * 15 + i * 0.62) * 5 + Math.sin(t * 9 - i * 0.31) * 3) * Math.min(1.3, k * 1.3); g.drawImage(im, i * sw, sy, sw, im.height / 2, S.x - W1 / 2 + i * dw, S.y - (gan ? 0 : H1 / 2) + dy, dw + 0.7, H1 / 2); } }
  g.restore();
}
HX.ground.push(g => veSong(g, false)); HX.top.push(g => veSong(g, true));
// thi triển chiêu của pháp bảo: pháp bảo bay lên đỉnh đầu tỏa sáng, hiện tên chiêu, một vòng sóng lăn ra, rồi chiêu giáng xuống MỌI mục tiêu trong tầm (đông quá thì vài con ở xa chỉ hiện nét chém, sát thương như nhau)
export function pbCast(game, p, it, m) {
  const [nm, key, col] = pbChieu(it, m), x = p.x, y = p.y, L = [], RR = pbR(p); skImg(key);
  for (const e of game.enemies) { if (!e || e.dead || e.friendly || e.yielded || e.hidden) continue; const d = Math.hypot(e.x - x, (e.y - y) * 1.25); if (d <= RR) L.push([d, e]); }
  if (!L.length) return false; p._pbP = now(); p._pbC = col; addText(x, y - 214, nm, rgb(col), 21); bus.emit('sfx', 'phap_bao'); fx.shake = Math.max(fx.shake, 3);
  const hit = e => { if (!e.dead && !p.dead) globalThis.__olDmg(e, 0, p, { olK: 1, pb: 1, stagger: 0.12, projectile: true }); }, max = gfx.many ? 4 : gfx.touch || gfx.low ? 7 : 12;
  SONG.push({ x, y, t: now(), R: RR, col, k: key + col.join('') }); if (SONG.length > 3) SONG.shift(); art('olu_song'); art('olu_vong');
  L.sort((a, b) => a[0] - b[0]).forEach(([d, e], i) => { const dl = Math.max(0, songToi(d, RR) - 0.5); if (i < max) skStrike(key, { p, tg: e, size: 172, HT: 0.5, tail: 0.5, delay: dl, col, shake: i ? 1 : 6, snd: i ? 'qihit' : 'crash', onHit: hit }); else setTimeout(() => { hit(e); bite(e.x, e.y - 48, 'slash', Math.atan2(e.y - y, e.x - x), 1.3); }, (dl + 0.5) * 1000); });
  return true;
}

// ---------- VẼ ----------
const WH = [[-40, -132, 0], [32, -132, 0], [44, -124, 0], [32, -116, 1], [38, -122, 1], [-32, -116, 1], [-44, -124, 0], [-32, -132, 0]];
export function pbIcon(ctx, it, br, x, y, s) { const im = art('ol_pb'); if (!im) return; const i = OL_CLASS_IDS.indexOf(it.cls), c = im.width / 6; ctx.drawImage(im, i * c, pbDao(it, br) === 'm' ? c : 0, c, c, x, y, s, s); }
// a: đối tượng giữ nhịp · o: { cls, br, aw, on (đang hộ thể), front, still }
export function pbFloat(ctx, a, x, y, dir, sc, o) {
  const P = WH[dir & 7], cT = a._pbP ? (now() - a._pbP) / 1000 : 9, c0 = cT < 1.2 ? Math.max(0, Math.min(1, cT / 0.22, (1.2 - cT) / 0.32)) : 0, cs = c0 * c0 * (3 - 2 * c0), up = o.on || cs > 0;   // cs: đang thi triển chiêu
  if (!!P[2] !== !!o.front && !up) return; if (up && o.front) return; const im = art('ol_pb'); if (!im) return; const t = now() / 1000, S = sc / 0.85, i = OL_CLASS_IDS.indexOf(o.cls), c = im.width / 6, m = o.br === 'm';
  if (!o.still) { const n = now(), dt = Math.min(0.1, (n - (a._pbt || n)) / 1000); a._pbt = n; if (a._pbx == null || Math.abs(a._pbx - x) > 300 || Math.abs(a._pby - y) > 300) { a._pbx = x; a._pby = y; } const e = 1 - Math.exp(-dt * 8); a._pbx += (x - a._pbx) * e; a._pby += (y - a._pby) * e; }
  const lx = o.still ? 0 : Math.max(-34, Math.min(34, a._pbx - x)), ly = o.still ? 0 : Math.max(-20, Math.min(20, a._pby - y)), k0 = a._pbk = (a._pbk || 0) + ((o.on ? 1 : 0) - (a._pbk || 0)) * 0.12, k = Math.max(k0, cs), pu = cs * (0.75 + 0.25 * Math.sin(cT * 16));
  const px = x + (P[0] * (1 - k)) * S + lx * (1 - k), py = y + (P[1] - 62 * k - 20 * cs + Math.sin(t * 1.9) * 5) * S + ly, s = (60 + 22 * k0 + 46 * pu) * S, col = cs > 0 && a._pbC ? a._pbC : m ? [210, 80, 220] : [255, 215, 120];
  ctx.save(); if (!gfx.low || up) { ctx.globalCompositeOperation = 'lighter'; const r = s * (o.aw ? 0.95 : 0.7) * (1 + 0.35 * cs), g = ctx.createRadialGradient(px, py, 2, px, py, r); g.addColorStop(0, rgb(col, (o.aw ? 0.42 : 0.22) + 0.25 * k + 0.3 * pu + 0.06 * Math.sin(t * 3))); g.addColorStop(1, rgb(col, 0)); ctx.fillStyle = g; ctx.fillRect(px - r, py - r, r * 2, r * 2); ctx.globalCompositeOperation = 'source-over'; }
  ctx.translate(px, py); ctx.rotate(Math.sin(t * 1.3) * 0.06 * (1 - k)); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, i * c, m ? c : 0, c, c, -s / 2, -s / 2, s, s); ctx.restore();
  if (o.aw && !gfx.low) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rgb(col); for (let q = 0; q < 4; q++) { const an = t * 1.6 + q * 1.57, d = s * 0.62; ctx.globalAlpha = 0.5 + 0.4 * Math.sin(t * 5 + q); ctx.beginPath(); ctx.arc(px + Math.cos(an) * d, py + Math.sin(an) * d * 0.42, 1.9 * S, 0, 7); ctx.fill(); } ctx.restore(); }
}
// lớp hộ thể quanh thân khi đang kích hoạt (sau lưng người)
export function pbAura(ctx, p, m, x, y, sc) { const im = skImg('pb_on' + m); if (!im) return; const n = now(), t = (n - (p._pbT0 || n)) / 1000, left = (p._pbOn - n) / 1000, f = t * 9, b = Math.floor(f), k = f - b, cw = im.width / 4, ch = im.height / 2, w = 236 * sc / 0.85 * (1 + Math.max(0, 0.3 - t)), h = w * ch / cw, a = Math.min(1, t * 5, left * 3) * 0.86; ctx.save(); for (const [i, al] of [[b % 8, 1 - k * 0.6], [(b + 1) % 8, k]]) { if (a * al < 0.03) continue; ctx.globalAlpha = a * al; ctx.drawImage(im, (i % 4) * cw, (i >> 2) * ch, cw, ch, x - w / 2, y - h * 0.9, w, h); } ctx.restore(); }
export function pbPlayer(ctx, p, front) { const o = p.state && p.state.ol; if (!o || o.noPb) return; const it = pbCur(o); if (!it) return; const m = pbDao(it, olBranch(o)), y = p.y - (p._lift || 0) - (p._thuUp || 0), on = pbBuffed(p); if (it.aw) skImg(pbChieu(it, m)[1]); if (on && !front) pbAura(ctx, p, m, p.x, p.y - (p._lift || 0) - (p._thuUp || 0) * 0.6, p.scale || 0.85); pbFloat(ctx, p, p.x, y, p.dir, p.scale || 0.85, { cls: it.cls, br: m, aw: !!it.aw, on, front }); }

// ---------- BẢNG ----------
const dur = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); return d ? `${d} ngày ${h} giờ` : h ? `${h} giờ ${m} phút` : m ? `${m} phút ${s % 60} giây` : `${s} giây`; };
function costRow(ctx, o, C, x, y, w) { const L = Object.entries(C), s = 46, cw = Math.min(82, w / L.length); L.forEach(([k, n], i) => { const cx = x + i * cw, have = k === 'gold' ? o.gold : pbmN(o, k), ok = have >= n; if (k === 'gold') { ctx.fillStyle = 'rgba(16,11,8,0.92)'; ctx.beginPath(); ctx.roundRect(cx, y, s, s, 7); ctx.fill(); cell(ctx, 'olu_moi', 4, 3, 9, cx + s / 2, y + s / 2, s); ctx.strokeStyle = 'rgba(255,215,110,0.8)'; ctx.lineWidth = 1.5; ctx.stroke(); } else pbmIcon(ctx, k, cx, y, s); const kf = v => v >= 1e6 ? (v / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + 'tr' : v >= 1e4 ? Math.round(v / 1000) + 'k' : String(v); txt(ctx, k === 'gold' ? kf(n) : `${have > 999 ? '999+' : have}/${n}`, cx + s / 2, y + s + 16, 13, ok ? '#9fe68a' : '#ff9a7a', { align: 'center', bold: true, max: cw + 6 }); }); return y + s + 24; }
function wrap(ctx, s, x, y, w, sz, lh, col, n = 6) { ctx.font = `${sz}px ${FONT}`; let l = '', i = 0; const put = q => { if (i < n) txt(ctx, q, x, y + i * lh, sz, col); i++; }; for (const k of tach(s)) { const q = l ? l + ' ' + k : k; if (ctx.measureText(q).width > w && l) { put(l); l = k; } else l = q; } if (l) put(l); return y + Math.min(i, n) * lh; }
export function drawPbPanel(ctx, game) {
  if (now() - (ui.pbT || 0) > 600) ui.pbPick = false; ui.pbT = now();
  const o = game.state.ol, S = pbState(o), br = olBranch(o), w = 1190, h = 672, x = W / 2 - w / 2, y = H / 2 - h / 2, C = OL_CLASSES[o.cls], at = OL_ATTR.find(a => a.id === C.main).name; ctx.fillStyle = 'rgba(0,0,0,0.62)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.985 });
  txt(ctx, 'Pháp Bảo Bản Mệnh', x + 26, y + 42, 25, GOLD, { bold: true }); txt(ctx, `Bạc ${fmt(o.gold)} · tiên thạch ${fmt(o.tt || 0)}`, x + w - 76, y + 40, 16, '#ffd76a', { align: 'right', bold: true }); button(ctx, 'Hành trang', x + 300, y + 16, 128, 36, () => { ui.panel = 'olbag'; ui.bagTab = 'bag'; }, { size: 15 }); button(ctx, '✕', x + w - 58, y + 14, 40, 36, () => { ui.panel = null; }, { size: 16 });
  const it = S.list.find(q => q.uid === ui.pbSel) || pbCur(o) || S.list[0] || null, bx = (X, Y, w1, h1) => { ctx.fillStyle = 'rgba(255,255,255,0.045)'; ctx.beginPath(); ctx.roundRect(X, Y, w1, h1, 12); ctx.fill(); };
  // ===== trái: pháp bảo =====
  const lx = x + 18, lw = 372, ty = y + 64; ctx.save(); ctx.beginPath(); ctx.roundRect(lx, ty, lw, 372, 12); ctx.clip(); ctx.fillStyle = '#17100f'; ctx.fillRect(lx, ty, lw, 372); cover(ctx, 'olu_ngocdai', lx, ty, lw, 372, { fy: 0.6 }); ctx.restore(); const cx = lx + lw / 2, cy = ty + 178, t = now() / 1000;
  const KC = pbKieu(o), demo = it || { cls: KC[0], br: KC[1], lv: 0 }, dm = pbDao(demo, br), col = dm === 'm' ? [215, 90, 225] : [255, 215, 120], g = ctx.createRadialGradient(cx, cy, 10, cx, cy, 170); g.addColorStop(0, rgb(col, it ? 0.45 : 0.18)); g.addColorStop(1, rgb(col, 0)); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(lx, ty, lw, 372); ctx.restore();
  if (it && it.aw) { const im = skImg('pb_on' + dm); if (im) { const f = Math.floor(t * 9) % 8, cw = im.width / 4, ch = im.height / 2; ctx.save(); ctx.globalAlpha = 0.6; ctx.drawImage(im, (f % 4) * cw, (f >> 2) * ch, cw, ch, cx - 160, cy - 180, 320, 320 * ch / cw); ctx.restore(); } }
  const fxk = ui.pbFx ? Math.max(0, 1 - (now() - ui.pbFx) / 900) : 0, sz = 210 * (1 + fxk * 0.3); ctx.save(); if (!it) ctx.globalAlpha = 0.4; pbIcon(ctx, demo, br, cx - sz / 2, cy - sz / 2 + Math.sin(t * 1.8) * 6, sz); ctx.restore(); { const SK = pbChieu(demo, br), q = ui.pbDemo ? (now() - ui.pbDemo) / 1000 : 9, im = q < 1.5 ? skImg(SK[1]) : null; if (q < 1.5 && !im) ui.pbDemo = now(); if (im) { const f = Math.min(15, Math.floor(q / 1.5 * 16)), c = im.width / 4; ctx.save(); ctx.beginPath(); ctx.roundRect(lx, ty, lw, 372, 12); ctx.clip(); ctx.fillStyle = `rgba(10,6,12,${0.62 * Math.min(1, q * 8, (1.5 - q) * 6)})`; ctx.fillRect(lx, ty, lw, 372); ctx.drawImage(im, (f % 4) * c, (f >> 2) * c, c, c, cx - 165, cy - 175, 330, 330); ctx.restore(); txt(ctx, SK[0], cx, ty + 92, 19, rgb(SK[2]), { align: 'center', bold: true, stroke: 4 }); } }
  if (fxk > 0) { ctx.save(); ctx.globalAlpha = fxk * 0.8; ctx.fillStyle = '#fff6d0'; ctx.fillRect(lx, ty, lw, 372); ctx.restore(); }
  txt(ctx, pbName(demo, br), cx, ty + 34, 22, rgb(col), { align: 'center', bold: true, stroke: 4 }); if (it) txt(ctx, `Cấp ${it.lv}/${PB_MAX}${it.aw ? ' · đã thức tỉnh' : ''}`, cx, ty + 60, 16, INK, { align: 'center', bold: true, stroke: 3 });
  if (it) { const on = S.on === it.uid; txt(ctx, it.up ? 'Đang trong lò nâng cấp' : on ? 'Đang lắp ở Trang bị 2' : 'Trong hành trang', cx, ty + 318, 14, it.up ? '#ffcf6a' : on ? '#9fe68a' : DIM, { align: 'center', stroke: 3 }); button(ctx, on ? 'Tháo ra' : 'Lắp vào', lx + 16, ty + 326, 220, 40, () => pbWear(game, it), { size: 16, primary: !on && !it.up }); button(ctx, 'Phân giải', lx + 246, ty + 326, 110, 40, () => pbScrap(game, it), { size: 14 }); }
  else txt(ctx, 'Chưa có pháp bảo', cx, ty + 330, 16, INK, { align: 'center', stroke: 3 });
  button(ctx, '▶ Xem chiêu', lx + lw - 120, ty + 246, 108, 34, () => { ui.pbDemo = now(); }, { size: 14 });
  txt(ctx, `Pháp bảo đang có ${S.list.length}/6`, lx + 4, ty + 396, 14.5, INK, { bold: true }); for (let i = 0; i < 6; i++) { const q = S.list[i], X = lx + i * 62; ctx.fillStyle = q && q === it ? 'rgba(255,214,130,0.2)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(X, ty + 406, 57, 66, 8); ctx.fill(); if (q && q === it) { ctx.strokeStyle = '#ffe28a'; ctx.lineWidth = 2; ctx.stroke(); } if (!q) continue; pbIcon(ctx, q, br, X + 4, ty + 406, 49); txt(ctx, q.up ? '⏳' : S.on === q.uid ? `✓ ${q.lv}` : `cấp ${q.lv}`, X + 28, ty + 466, 12.5, S.on === q.uid ? '#9fe68a' : INK, { align: 'center', bold: true }); ui.buttons.push({ x: X, y: ty + 406, w: 57, h: 66, onClick: () => { ui.pbSel = q.uid; } }); }
  bx(lx, ty + 480, lw, 116); txt(ctx, `Chế tạo: ${PB_NAME[KC[0]][KC[1] === 'm' ? 1 : 0]}`, lx + 12, ty + 502, 15, GOLD, { bold: true, max: 236 }); costRow(ctx, o, MAKE, lx + 12, ty + 512, 240); pbIcon(ctx, { cls: KC[0], br: KC[1] }, br, lx + 262, ty + 484, 42); button(ctx, 'Đổi kiểu', lx + 304, ty + 486, 60, 36, () => { ui.pbPick = true; }, { size: 12.5 }); button(ctx, 'Chế tạo', lx + 262, ty + 530, 98, 46, () => pbMake(game), { size: 16, primary: !lack(o, MAKE).length && S.list.length < 6 });
  // ===== giữa: chỉ số + nâng cấp =====
  const mx = x + 404, mw = 384; bx(mx, ty, mw, 270); txt(ctx, 'Chỉ số', mx + 16, ty + 28, 18, GOLD, { bold: true }); txt(ctx, it ? `Tư chất ${pbTu(it)}%` : 'tư chất gieo lúc chế tạo', mx + mw - 18, ty + 28, it ? 16 : 13, it ? '#ffe28a' : DIM, { align: 'right', bold: !!it }); const L = it ? it.lv : 1, row = (i, a, b, c, ok, sw) => { const Y = ty + 38 + i * 45.5; ctx.fillStyle = ok ? 'rgba(159,230,138,0.09)' : 'rgba(255,255,255,0.03)'; ctx.beginPath(); ctx.roundRect(mx + 10, Y, mw - 20, 42, 8); ctx.fill(); const m0 = sw ? 186 : 256; txt(ctx, a, mx + 22, Y + 18, 14.5, ok ? INK : '#cbbf9f', { bold: true, max: m0 }); txt(ctx, c, mx + 22, Y + 35, 12.5, DIM, { max: m0 }); txt(ctx, b, mx + mw - 22, Y + 27, ok ? 19 : 15, ok ? '#9fe68a' : '#8a7f6c', { align: 'right', bold: true }); if (sw) button(ctx, `Đổi · ${PB_SWAP} ✦`, mx + 214, Y + 5, 76, 32, sw, { size: 12 }); }, grow = (i, a, z) => it ? `từ ${p1(pbV(it, i, 1))} → cấp 30: ${p1(pbV(it, i, PB_MAX))}` : `từ ${a}, cấp 30 được ${z}`;
  row(0, `${at} (chủ đạo phái)`, it ? `+${pbPts(it)}` : '+5 → 10', it ? `ban đầu +${it.b} → cấp 30: +${pbPts(it, PB_MAX)}` : 'ban đầu càng cao, cấp 30 càng cao (20 → 40)', !!it); row(1, it && it.d ? `Sát thương ${it.d === 'P' ? 'Chính đạo' : 'Ma đạo'}` : 'Sát thương Chính / Ma đạo', L >= 10 ? '+' + p1(pbDmg(it)) : 'mở ở cấp 10', L >= 10 && ((it.d === 'M') !== (br === 'm')) ? 'khác đạo đang tu, chưa tác dụng' : grow(1, '10–12,5%', '16–20%'), L >= 10, it && it.d ? () => pbSwap(game, it) : null);
  row(2, 'Phòng thủ', L >= 15 ? '+' + p1(pbDef(it)) : 'mở ở cấp 15', grow(2, '10–12,5%', '16–20%'), L >= 15); row(3, 'Khí huyết', L >= 20 ? '+' + p1(pbHp(it)) : 'mở ở cấp 20', grow(3, '10–12%', '12,5–15%'), L >= 20);
  row(4, it ? pbSkName(it) : 'Kĩ năng tấn công / phòng thủ', L >= PB_MAX ? '+1' : it ? 'cấp 30' : 'mở ở cấp 30', it ? (it.k === 'A' ? 'mọi chiêu tấn công +1 cấp' : 'chiêu hộ thể, tâm pháp +1 cấp') : 'ngẫu nhiên một trong hai, +1 cấp', L >= PB_MAX, it ? () => pbSwapK(game, it) : null);
  const uy = ty + 278; bx(mx, uy, mw, 318); txt(ctx, 'Nâng cấp', mx + 16, uy + 28, 18, GOLD, { bold: true });
  if (!it) wrap(ctx, 'Chế tạo pháp bảo trước. Mỗi cấp nâng mất thời gian thật, từ 6 giờ ở cấp đầu tới 15 ngày để lên cấp 30; tắt máy lò vẫn chạy.', mx + 16, uy + 60, mw - 32, 14.5, 21, INK);
  else if (it.lv >= PB_MAX) txt(ctx, 'Đã đạt cấp tối đa', mx + mw / 2, uy + 150, 20, '#ffe28a', { align: 'center', bold: true });
  else if (it.up) { const a = it.up.z - Date.now(), T = Math.max(1, it.up.z - it.up.a), k = Math.max(0, Math.min(1, 1 - a / T)); txt(ctx, `Cấp ${it.lv} → ${it.lv + 1}`, mx + 16, uy + 56, 17, INK, { bold: true }); gbar(ctx, mx + 16, uy + 66, mw - 32, 22, k, '#ffd76a', '#8a5a1a', `còn ${dur(a)}`); txt(ctx, `xong lúc ${new Date(it.up.z).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}`, mx + 16, uy + 108, 13.5, DIM);
    ['tqs1', 'tqs2'].forEach((id, i) => { const M = PB_MATS[id], Y = uy + 118 + i * 63, n = pbmN(o, id); ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(mx + 12, Y, mw - 24, 60, 9); ctx.fill(); pbmIcon(ctx, id, mx + 18, Y + 5, 50); txt(ctx, M.name, mx + 78, Y + 25, 15, rgb(M.col), { bold: true }); txt(ctx, `rút ngắn ${M.h} giờ · đang có ${n}`, mx + 78, Y + 46, 13, INK); button(ctx, n ? 'Dùng 1' : `${M.tt} ✦`, mx + mw - 116, Y + 10, 96, 40, () => pbSand(game, it, id), { size: 15, primary: n > 0 || (o.tt || 0) >= M.tt }); }); wrap(ctx, 'Hết Thời Quang Sa thì bấm sẽ mua bằng tiên thạch và dùng luôn. Đang nâng cấp thì pháp bảo nằm trong hành trang, chưa lắp được.', mx + 16, uy + 264, mw - 32, 13, 17, DIM); }
  else { const C1 = upCost(it.lv), hrs = upHours(it.lv); txt(ctx, `Cấp ${it.lv} → ${it.lv + 1}`, mx + 16, uy + 56, 17, INK, { bold: true }); txt(ctx, `mất ${dur(hrs * 3600000)}`, mx + mw - 16, uy + 56, 15, '#ffcf6a', { align: 'right', bold: true }); const yy = costRow(ctx, o, C1, mx + 16, uy + 70, mw - 28); button(ctx, 'Đưa vào lò nâng cấp', mx + 16, yy + 8, mw - 32, 46, () => pbUp(game, it), { size: 17, primary: !lack(o, C1).length }); wrap(ctx, `${it.lv + 1 === 10 ? 'Lên cấp 10 mở dòng sát thương ngẫu nhiên Chính hoặc Ma đạo. ' : it.lv + 1 === 15 ? 'Lên cấp 15 mở dòng phòng thủ. ' : it.lv + 1 === 20 ? 'Lên cấp 20 mở dòng khí huyết. ' : it.lv + 1 === PB_MAX ? `Lên cấp 30 mở dòng ${pbSkName(it)} +1. ` : ''}Trong lúc nâng, pháp bảo tạm về hành trang. Thời gian chạy cả khi tắt game; Thời Quang Sa rút ngắn được.`, mx + 16, yy + 78, mw - 32, 14, 20, DIM); }
  // ===== phải: thức tỉnh =====
  const rx = x + 802, rw = w - 820; bx(rx, ty, rw, 596); txt(ctx, `Thức tỉnh · nhân vật cấp ${PB_AWLV}`, rx + 16, ty + 30, 18, GOLD, { bold: true }); const pc = v => String(Math.round(v * 10) / 10).replace('.', ',') + '%', aw = it && it.aw, e = it || { lv: 1, aw: null };
  let yy = wrap(ctx, 'Mỗi đòn, mỗi chiêu đánh trúng và mỗi lần bị đánh trúng, pháp bảo đều có tỉ lệ hiển uy. Hai hiệu ứng gieo riêng, không chờ nhau:', rx + 16, ty + 56, rw - 32, 14, 20, INK) + 4;
  yy = wrap(ctx, `✦ Hộ thể: tấn công và phòng thủ +30% trong ${aw ? pbDur(e).toFixed(1).replace('.', ',') : '5–7'} giây (cấp 30: ${aw ? pbDur(e, PB_MAX).toFixed(1).replace('.', ',') : 'tới 10'} giây).`, rx + 16, yy + 8, rw - 32, 14, 20, '#ffe9b0') + 4; yy = wrap(ctx, `✦ Thi triển ${pbChieu(demo, br)[0]}: đánh mọi mục tiêu quanh người trong tầm gần kín màn hình, mỗi con một đòn đánh thường, không chí mạng, không xuyên giáp. Cách nhau 1 giây; đang hộ thể tỉ lệ +${pc(pbPlus(e))} (cấp 30: 3%).`, rx + 16, yy + 6, rw - 32, 14, 20, '#ffe9b0') - 4;
  ctx.fillStyle = aw ? 'rgba(255,215,120,0.12)' : 'rgba(255,255,255,0.04)'; ctx.beginPath(); ctx.roundRect(rx + 12, yy, rw - 24, 92, 10); ctx.fill(); const s1 = v => v.toFixed(1).replace('.', ',') + 's'; [['Tỉ lệ kích hoạt', aw ? `ban đầu ${pc(it.aw.ch)} → cấp 30: 15%` : 'ban đầu 1–4%, cấp 30 tới 15%', aw ? pc(pbCh(it)) : '—'], ['Thời gian hộ thể', aw ? `ban đầu ${s1(pbDu0(it))} → cấp 30: ${s1(pbDur(it, PB_MAX))}` : 'ban đầu 5–7 giây, cấp 30 tới 10 giây', aw ? s1(pbDur(it)) : '—']].forEach(([a, b, c], i) => { const Y = yy + i * 44; txt(ctx, a, rx + 24, Y + 21, 15, INK, { bold: true, max: rw - 130 }); txt(ctx, b, rx + 24, Y + 38, 12.5, DIM, { max: rw - 124 }); txt(ctx, c, rx + rw - 24, Y + 33, 23, aw ? '#ffe28a' : DIM, { align: 'right', bold: true }); }); yy += 102;
  if (aw) { wrap(ctx, 'Chưa vừa ý thì tách ra rồi thức tỉnh lại để gieo tỉ lệ mới. Tách nhận lại 20% nguyên liệu, cấp và chỉ số của pháp bảo giữ nguyên.', rx + 16, yy + 18, rw - 32, 14, 20, DIM); button(ctx, 'Tách thức tỉnh · nhận lại 20%', rx + 14, ty + 540, rw - 28, 44, () => pbUnawake(game, it), { size: 15.5 }); }
  else { txt(ctx, 'Cần', rx + 16, yy + 16, 15, GOLD, { bold: true }); costRow(ctx, o, AWAKE, rx + 16, yy + 26, rw - 26); button(ctx, o.lv < PB_AWLV ? `Mở ở cấp ${PB_AWLV}` : 'Thức tỉnh', rx + 14, ty + 540, rw - 28, 44, () => it ? pbAwake(game, it) : toast('Chế tạo pháp bảo trước đã.', false), { size: 17, primary: !!it && o.lv >= PB_AWLV && !lack(o, AWAKE).length }); let q = yy + 112; for (const k of ['khilinh', 'thienhoa', 'huyenthiet', 'thanmoc', 'phoipb']) { txt(ctx, PB_MATS[k].name, rx + 16, q, 12.5, rgb(PB_MATS[k].col), { bold: true, max: 116 }); txt(ctx, PB_MATS[k].from, rx + 136, q, 12, DIM, { max: rw - 150 }); q += 17; } }
  if (ui.pbPick) drawKieu(ctx, o);
}
// chọn kiểu pháp bảo để chế tạo: 6 phái × chính / ma, ai cũng luyện được
function drawKieu(ctx, o) {
  const w = 980, h = 520, x = W / 2 - w / 2, y = H / 2 - h / 2, K = pbKieu(o), cw = (w - 40 - 5 * 10) / 6; ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(0, 0, W, H); ui.buttons.length = 0; panel(ctx, x, y, w, h, { alpha: 0.99 });
  txt(ctx, 'Chọn pháp bảo muốn luyện', x + 24, y + 40, 22, GOLD, { bold: true }); txt(ctx, 'Phái nào, đạo nào cũng luyện và dùng được. Chỉ số như nhau, khác hình dáng và chiêu.', x + 24, y + 64, 14.5, DIM, { max: w - 110 }); button(ctx, '✕', x + w - 54, y + 14, 38, 34, () => { ui.pbPick = false; }, { size: 15 });
  ['p', 'm'].forEach((b, r) => OL_CLASS_IDS.forEach((c, i) => { const X = x + 20 + i * (cw + 10), Y = y + 82 + r * 212, on = K[0] === c && K[1] === b, SK = PB_SK[c][r]; ctx.fillStyle = on ? 'rgba(255,214,130,0.2)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(X, Y, cw, 202, 10); ctx.fill(); if (on) { ctx.strokeStyle = '#ffe28a'; ctx.lineWidth = 2; ctx.stroke(); }
    pbIcon(ctx, { cls: c, br: b }, b, X + cw / 2 - 52, Y + 8, 104); txt(ctx, PB_NAME[c][r], X + cw / 2, Y + 132, 15.5, rgb(SK[2]), { align: 'center', bold: true, max: cw - 10 }); txt(ctx, SK[0], X + cw / 2, Y + 153, 12.5, INK, { align: 'center', max: cw - 10 }); txt(ctx, r ? 'dáng ma đạo' : 'dáng chính đạo', X + cw / 2, Y + 174, 12.5, r ? '#e59aff' : '#ffe28a', { align: 'center' }); if (on) txt(ctx, '✓ đang chọn', X + cw / 2, Y + 193, 12.5, '#9fe68a', { align: 'center', bold: true });
    ui.buttons.push({ x: X, y: Y, w: cw, h: 202, onClick: () => { ui.pbKieu = [c, b]; ui.pbPick = false; bus.emit('sfx', 'ding'); } }); }));
}
// dùng chung cho hành trang
export const pbEntries = o => { const S = o.phb, out = []; if (S) for (const it of S.list) if (S.on !== it.uid) out.push({ k: 'b' + it.uid, f: 'gear', pb: it }); for (const id of Object.keys(PB_MATS)) if (pbmN(o, id) > 0) out.push({ k: 'B:' + id, f: 'mat', pbm: id, n: pbmN(o, id) }); return out; };
