// ============================================================
// ĐƯỜNG BUÔN (bản Online): một tuyến duy nhất, chạy trọn ở Khu 6
//  · Tuyến: Thiên Kiếm Sơn Thành (Thương Hội, nơi bán) — Vấn Kiếm Sơn Đạo — Băng Phong Cốc — Quần Hùng cốc — Thành Vân Sơn (gần: Lam Ngọc) — Vạn Thú Lâm — Vạn Trúc Lâm (xa: Hồng Ngọc) — Lạc Dương — Hoang Mạc Cổ Thành (cực xa: Kim Cương)
//    Hắc Thị nằm khuất ở U Hồn Sơn Đạo, rẽ khỏi tuyến qua Hải Giác và Kim Lăng
//  · Áo nghề đổi tận nơi (CHODOI): Thương Nhân ở chỗ Ngọc Thương, Thương Hội Chủ · Cướp ở chỗ Hắc Thị Chủ · Bảo Tiêu ở chỗ Tổng Tiêu Đầu (Thành Vân Sơn, Lạc Dương). Cởi áo thì ở đâu cũng được
//  · Thú thồ là vật phẩm, bán theo giá 99 con (THU.gia), mỗi loại mang tối đa 99. Gọi ra là dùng mất một con. Trúng 150 đòn thì gục, sống tối đa 30 phút (SONG)
//    Thú không hồi máu. Muốn có thú đầy máu: dùng lần nữa thì con đang dắt biến mất, hàng nằm lại dưới đất; dùng thêm lần nữa thì con mới hiện ra, hàng tự hút lên lưng nó
//  · Ngọc thô mỗi giờ mỗi nơi chỉ có một số viên nhất định, ai nhanh thì được. Bảng mua bày như rương đồ
//  · Hàng rơi: 30 giây đầu chỉ người đang chở nhặt lại được · 30 giây sau tới lượt phe bên kia · sau 60 giây là hàng vô chủ, ai có thú cũng nhặt được, nhiều người cùng nhặt thì bốc thăm từng bao · 180 giây thì mất
//    Thú tự hút hàng trong tầm HUT. Nhặt trước khi hàng thành vô chủ thì hàng của người khác bán ở Thương Hội chỉ được 20% giá; hàng vô chủ nhặt được là của mình, bán đủ giá
//    Người làm rơi bỏ đi (về thành, qua cổng, thoát game) hoặc máy họ không trả lời: bao không còn ai giữ (cua 'mo'), phe bên kia nhặt được ngay, máy nào cũng tính ra cùng một người trúng
//  · Vé đi buôn (vật phẩm vebuon): Thương Nhân hoặc Cướp bán hàng mà trong hành trang có vé thì tiền gấp đôi, mỗi lần bán dùng một vé
//  · Áp tiêu: Bảo Tiêu xin đi theo một chuyến hàng, Thương Nhân đồng ý thì lúc bán chia 20% số tiền (tối đa ba người, chia đều)
//  · Dắt hàng đi trên tuyến thì có nhân bản của chính mình mặc áo Cướp nhào ra đánh cả người lẫn thú (olbuonc.js)
//  · Cướp đánh Thương Nhân và Bảo Tiêu tùy ý, hai nghề kia đánh trả được; trong thành thì không ai đánh ai. Khác phe là đánh được, cướp được: cùng bang, cùng tổ đội, đạo lữ cũng vậy. Cướp đánh thẳng con thú được, khỏi phải hạ người (nút Nhắm)
//  · Người máy (đoàn buôn máy, người đi đường, nhân bản) có công tắc riêng (olcfg.js: OL_BOT6), bật được cả khi bot ở nơi khác đang tắt. Khách máy mua ngọc theo giờ thì vẫn theo OL_BOT
//  · Tự đi (▶) theo tuyến chỉ có ở chuyến đầu của mỗi phe để làm quen đường: bán được chuyến đầu (o.ach.tieu, o.ach.cuop) thì từ đó phải tự dắt thú đi. Quay lại chỗ con thú đang đợi, đi tới chỗ đổi áo thì lúc nào cũng tự đi được
//  · Chủ hàng tính mọi thứ; máy khác chỉ nhận vị trí thú, máu thú, bao hàng rơi, gửi đòn đánh và lời xin nhặt. Số viên mỗi người đã mua trong giờ đi kèm hồ sơ để ai cũng tính ra cùng một kho
//  · Tin: be thú đang ở đâu · bx cất thú · bd đòn đánh vào thú · bh danh sách bao rơi · bn xin nhặt · bo cho nhặt · bz đã nhặt bao không ai giữ · by áp tiêu · bt tiền áp tiêu · bp, bq nhân bản (olbuonc.js)
//  Tranh: olu_thu_lua|lacda|bo (4 khung × 5 hướng, ô 256×224) · olu_thule (3×2 thẻ thú: vàng, đỏ) · olu_buon (4×3 biểu tượng) · olu_bg_tieu (nền bảng) · olu_np_thuong|ngoc|hacthi|tieu
// ============================================================
import { KIN } from './hk.js?v=742025';
import { W, H, bus, gfx } from './core.js?v=742025';
import { addText, addFx, pfx, fx, MAU_ST } from './combat.js?v=742025';
import { ui, button, toast, note } from './ui.js?v=742025';
import { panel, txt, gbar, GOLD, INK, DIM } from './olui.js?v=742025';
import { save } from './quest.js?v=742025';
import { SCENES } from './data.js?v=742025';
import { HX } from './olx.js?v=742025';
import { art, cell, cover } from './olart.js?v=742025';
import { OL_MAPS, OL_SAFE } from './oldata.js?v=742025';
import { spawnMob } from './online.js?v=742025';
import { quaiOf } from './olquai.js?v=742025';
import { rng, topOf } from './olbot.js?v=742025';
import { NET, onNet, toHere, toOne, toFast, peer, peers, netActors, moi } from './olnet.js?v=742025';
import { gioSv } from './olgio.js?v=742025';
import { themNpc } from './olnpcm.js?v=742025';
import { findPath, walkable } from './olnav.js?v=742025';
import { askBox } from './olbao.js?v=742025';
import { setKhu } from './olcity.js?v=742025';
import { tach } from './olngu.js?v=742025';
import { AO as NGHE, MOC, GIA, TONG, capAo, noiCS, aoIc, congNghe, tongNghe, gonBac, o6, vaiCua, camAo } from './olnghe.js?v=742025';
import { so } from './olwdiem.js?v=742025';
import { OL_BOT, coBot6 } from './olcfg.js?v=742025';
import { NB, now, rand, clamp, nk, choGan, nguoiMay, xua, nhanBan, guiNhanBan, keoBoi, noiNhanBan, nhanBanXa, nhanBanTick, nhanBanDon, baoHa } from './olbuonc.js?v=742025';

const G = () => KIN.__tldGame, fmt = n => Math.round(n).toLocaleString('vi-VN'), tenMap = s => (SCENES[s] || {}).name || s;
// cấp mở · hàng rơi: tới giây nào chỉ người chở nhặt được, tới giây nào là lượt phe bên kia, tới giây nào thì mất · thú hút hàng trong tầm · số thú mang tối đa mỗi loại · thú chịu mấy đòn · thú sống mấy giây
export const LV = 20, GIU = 30, CUOP = 60, MAT = 180, HUT = 330, MANG = 99, DON = 150, SONG = 1800;
const CHIA = 0.2, MAXT = 3;   // áp tiêu: phần chia trên tổng tiền bán · mỗi chuyến tối đa mấy Bảo Tiêu
export const HANG = {   // mua ở đâu, giá mua, giá bán lên xuống mỗi giờ, kho mỗi giờ · o: một ô trong bảng mua chứa mấy viên
  lam: { n: 'Lam Ngọc', ic: 6, mua: 20000, ban: [40000, 52000], kho: 120, o: 10, col: '#8fc4ff', noi: 'ol_vanson', xa: 'Gần' },
  hong: { n: 'Hồng Ngọc', ic: 7, mua: 50000, ban: [95000, 115000], kho: 80, o: 10, col: '#ff9f9f', noi: 'ol_truclam', xa: 'Khá xa' },
  kim: { n: 'Kim Cương', ic: 8, mua: 120000, ban: [215000, 245000], kho: 48, o: 6, col: '#eaf4ff', noi: 'ol_hoangmac', xa: 'Cực xa' },
}, KH = Object.keys(HANG);
export const THU = {   // so: chở mấy viên · gia: giá của 99 con · v: tốc độ (điểm ảnh mỗi giây, chậm hơn người đi bộ nhiều)
  lua: { n: 'Lừa thồ', ic: 0, so: 6, gia: 99000, v: 172, to: 0.62 }, lacda: { n: 'Lạc đà thồ', ic: 1, so: 12, gia: 249000, v: 154, to: 0.8 }, bo: { n: 'Bò rừng thồ', ic: 2, so: 24, gia: 499000, v: 136, to: 0.86 },
}, KT = Object.keys(THU);
export const giaThu = (k, n) => Math.round(THU[k].gia * n / 990) * 10;   // giá n con, làm tròn chục
export const HOI = 'ol_thienkiem', DEN = 'ol_tm_sondao', DAY = ['ol_thienkiem', 'ol_vd_sondao', 'ol_bangphong', 'ol_quanhung', 'ol_vanson', 'ol_vanthu', 'ol_truclam', 'ol_lacduong', 'ol_hoangmac'];
const NOI = { ol_vanson: [1760, 1420], ol_truclam: [1420, 2060], ol_hoangmac: [640, 1190] }, P_HOI = [1790, 1410], P_DEN = [2560, 3300], P_TIEU = { ol_vanson: [1668, 1640], ol_lacduong: [1735, 1690] }, banGi = sid => KH.find(k => HANG[k].noi === sid) || '';
const XA = 430, GOI = 135, CANH = 420;   // chủ đi trước quá xa thì thú đứng lại · lại gần chừng này thì nó đi tiếp · coi như đang ở cạnh thú
// đoàn buôn máy đi về phía Thương Hội: từ cổng (hoặc chỗ bán ngọc) tới cổng
const TUYEN = { ol_vd_sondao: ['ol_bangphong', 'ol_thienkiem'], ol_bangphong: ['ol_quanhung', 'ol_vd_sondao'], ol_quanhung: ['ol_vanson', 'ol_bangphong'], ol_vanthu: ['ol_truclam', 'ol_vanson'], ol_truclam: ['@', 'ol_vanthu'], ol_hoangmac: ['@', 'ol_lacduong'] }, QUA = { ol_vanthu: [[1920, 1480]] };
export const VAI = { thuong: { n: 'Thương Nhân', ic: 3, col: '#ffd76a' }, cuop: { n: 'Cướp', ic: 4, col: '#d9a8ff' }, hiep: { n: 'Bảo Tiêu', ic: 5, col: '#9fd8ff' } };
const BACP = { thuong: 0.04, cuop: 0.04, hiep: 0.1 };   // giáp lên một cấp: giá bán, tiền thưởng cũng tăng
const ST = o => {
  const b = o.buon || (o.buon = { vai: '', ao: {}, diem: { thuong: 0, cuop: 0, hiep: 0 }, c: null }); if (b.v27) return b;
  if (!b.v17) { b.v17 = 1; for (const k of ['v6', 'd', 'n', 'ho', 'ha', 'no']) delete b[k]; const c = b.c; if (c && (!THU[c.k] || !c.L)) { if (THU[c.k] && c.h) { c.L = Object.entries(c.h).filter(([k, n]) => HANG[k] && n > 0).map(([k, n]) => ({ k, g: 'ta', n })); c.hp = DON; delete c.h; } else b.c = null; } }
  b.v27 = 1; delete b.thg; if (b.c) { delete b.c.von; b.c.tg = 0; } return b;
};
const cap = (o, v) => capAo(o, v) - 1, tong = c => c ? c.L.reduce((a, q) => a + q.n, 0) : 0, dem = (c, k, g) => c.L.reduce((a, q) => a + (q.k === k && (g == null || (q.g === 'ta') === g) ? q.n : 0), 0), gop = (L, k, g, n) => { const q = L.find(z => z.k === k && z.g === g); if (q) q.n += n; else L.push({ k, g, n }); }, chuHang = c => KH.filter(k => dem(c, k)).map(k => `${dem(c, k)} ${HANG[k].n}`).join(', ');
const von = c => c.v === 'cuop' ? 0 : c.L.reduce((a, q) => a + (q.g === 'ta' ? q.n * HANG[q.k].mua : 0), 0);   // vốn của số ngọc đang chở

// ---------- GIÁ VÀ KHO THEO GIỜ (mọi máy tính ra như nhau) ----------
const GIO = 3600000, gio = () => Math.floor(gioSv() / GIO), conLai = () => { const m = Math.ceil((GIO - gioSv() % GIO) / 60000); return `${m} phút`; };
export const giaBan = k => { const [a, b] = HANG[k].ban; return Math.round((a + (b - a) * rng(gio() * 131 + KH.indexOf(k) * 977 + 7)()) / 500) * 500; };
const MAY = { h: 0 }, NG = { h: 0, m: new Map() };   // khách máy mua dần trong giờ · người thật đã mua (nhớ cả người vừa rời đi)
function mayMua(k) { if (!OL_BOT) return 0; const h = gio(); if (MAY.h !== h) { MAY.h = h; for (const q of KH) { const r = rng(h * 71 + KH.indexOf(q) * 1301 + 5), n = Math.round(HANG[q].kho * (0.3 + 0.25 * r())); MAY[q] = Array.from({ length: n }, () => Math.pow(r(), 0.8)); } } const u = gioSv() % GIO / GIO; let n = 0; for (const t of MAY[k]) if (t < u) n++; return n; }
const muaCua = b => b.mua && b.mua.h === gio() ? b.mua : (b.mua = { h: gio(), lam: 0, hong: 0, kim: 0 });
function nguoiMua(k) { const h = gio(); if (NG.h !== h) { NG.h = h; NG.m.clear(); } for (const p of peers()) { const q = String((p.i && p.i.bk) || '').split('.').map(Number); if (q.length !== 4 || q[0] !== h % 1000 || !q.every(v => v >= 0 && v < 1000)) continue; const c = NG.m.get(p.id) || [0, 0, 0]; NG.m.set(p.id, c.map((v, i) => Math.max(v, q[i + 1]))); } const i = KH.indexOf(k); let n = 0; for (const c of NG.m.values()) n += c[i]; return n; }
export const khoCon = (o, k) => Math.max(0, HANG[k].kho - mayMua(k) - nguoiMua(k) - muaCua(ST(o))[k]);

// ---------- THÚ THỒ ----------
let C = null;   // chuyến của mình: { s: bản lưu { v, k, L, sid, khu, x, y, hp, tg: đã sống mấy giây }, a: con thú, tr: dấu chân chủ, xa, dung, bi: nhân bản đang bám }
let BAO = [], BAY = [], seq = 1;   // hàng rơi: { id, k, n, g: hàng gốc của ai, x, y, t, cua: 'ta' | mã người | 'may' | 'mo', v: vai người làm rơi } · ngọc đang bay về lưng thú
const RX = new Map(), XIN = new Map();   // thú của người khác · bao đã xin nhặt: mã bao → { t: chờ trả lời tới lúc nào, n: xin mấy viên }
const CW = 256, CH = 224, NAU = new Map();
function toNau(k) { let c = NAU.get(k); if (c) return c; const im = art('olu_thu_' + k); if (!im) return null; c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); if (!g) return im; g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(58,28,10,0.5)'; g.fillRect(0, 0, c.width, c.height); NAU.set(k, c); return c; }
function veThu(ctx, q, an) {   // an: tên và thanh máu đã có lớp nhãn quái lo
  const T = THU[q.k] || THU.lua, im = q.nau ? toNau(q.k) : art('olu_thu_' + q.k), t = now() / 1000, z = T.to; ctx.save(); ctx.translate(q.x, q.y); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0, 0, 78 * z, 19 * z, 0, 0, 7); ctx.fill();
  if (im) { let a = Math.atan2(q.vy || 0, q.vx || 0); const fl = Math.abs(a) > Math.PI / 2 + 0.05; if (fl) a = Math.atan2(q.vy || 0, -(q.vx || 0)); const r = a > 1.18 ? 0 : a > 0.4 ? 1 : a > -0.4 ? 2 : a > -1.18 ? 3 : 4, f = q.mv ? Math.floor(t * 5.6) % 4 : 0; if (fl) ctx.scale(-1, 1); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, f * CW, r * CH, CW, CH, -CW * z / 2, -CH * z + 12, CW * z, CH * z); }
  ctx.restore(); if (an) return; const y1 = q.y - CH * z + 6; if (q.nm) txt(ctx, q.nm, q.x, y1, 13.5, q.nau ? '#e0b8ff' : '#ffe28a', { align: 'center', bold: true, stroke: 4 }); if (q.ph) txt(ctx, q.ph, q.x, y1 - 17, 13, '#ffb08a', { align: 'center', bold: true, stroke: 4 });
  if (q.hp != null && q.hp < 1) { const w = 96; ctx.fillStyle = 'rgba(8,5,5,0.85)'; ctx.fillRect(q.x - w / 2 - 1.5, y1 + 4.5, w + 3, 8); ctx.fillStyle = q.hp > 0.35 ? '#ffd06a' : '#ff7a4a'; ctx.fillRect(q.x - w / 2, y1 + 6, w * clamp(q.hp, 0, 1), 5); }
}
class ThuTho {   // chịu đòn theo số nhát: đánh mạnh hay nhẹ, mỗi đòn tính một; một chiêu đánh nhiều lần cũng chỉ là một đòn
  constructor(k, x, y, o = {}) { this.k = k; this.x = x; this.y = y; this.vx = 1; this.vy = 0.2; this.r = 40; this.scale = 1; this.maxHp = DON; this.hp = DON; this.dead = false; this.flash = 0; this.S = { dodge: 0, red: 0 }; this.side = 'ally'; this._xe = 1; this.invuln = 0; this.type = 'xe'; this.st = ''; Object.assign(this, o); }
  hurt() {}
  trung(n, src, id) { if (this.dead) return false; this.dau = now(); if (src && src.isHero) src.trungT = now(); this.hp -= n; addText(this.x + rand(-20, 20), this.y - 110, `−${n}`, MAU_ST.dich, 15); if (this.hp <= 0) { this.hp = 0; this.dead = true; this.guc(id); } return true; }
}
KIN.__olXeDmg = (t, amount, src, o = {}) => { if (!t.trung || o.dot || o.pet || o.pb) return false; if (o.roll) { const S = o.roll._xe || (o.roll._xe = new Set()); if (S.has(t)) return true; S.add(t); } bus.emit('sfx', { n: 'quyen_trung', x: t.x, y: t.y, v: 0.5 }); return t.trung(1, src, null); };

// ---------- CHUYẾN CỦA MÌNH ----------
const ngoai = game => game._inst || game._dg || game._kiep, khuOf = o => o.khu || 1, cho = c => THU[c.k].so - tong(c);
const cung = (game, c) => !!c && !ngoai(game) && c.sid === game.scene.id && (c.khu || 1) === khuOf(game.state.ol);   // thú đang ở cùng chỗ với chủ
const thanh = game => !!OL_SAFE[game.scene.id], thuKeo = o => { const I = o.items || (o.items = {}); return k => I['thu_' + k] || 0; };
const conThu = o => KT.reduce((s, k) => s + thuKeo(o)(k), 0);
function dung(game, c) { C = { s: c, a: new ThuTho(c.k, c.x, c.y), tr: [], xa: 0, dung: 0, bi: [], cw: rand(...NB.gian) * 0.6, luu: 0, t1: now() }; C.a.hp = clamp(c.hp || DON, 1, DON); C.a.guc = () => guc(G()); C.a.nau = c.v === 'cuop'; }
function bo(game) { if (C) for (const a of C.bi) game.enemies = game.enemies.filter(e => e !== a); C = null; ST(game.state.ol).c = null; toHere('bx', 0); save(game.state); }
const keuThu = k => k === 'bo' ? 'bo' : k === 'lua' ? 'lua' : 'lac_da';
// dùng thú: chưa có con nào thì gọi ra ngay bên cạnh (mất một con), đang có thì con ấy biến mất, hàng trên lưng nằm lại dưới đất
let CATT = 0;
export function dungThu(game, k) {
  const o = game.state.ol, b = ST(o), v = vaiCua(o), p = game.player; if (!p || p.dead || ngoai(game)) return; if (C) return catThu(game); if (!v) return toast('Mặc áo Thương Nhân, Cướp hoặc Bảo Tiêu rồi mới dắt thú được.', false); if (!o6(game)) return toast('Thú thồ chỉ dắt được trên đường buôn và trong thành (Khu 6).', false); if (!(thuKeo(o)(k) > 0)) return toast(`Hết ${THU[k].n}. Mua ở Thương Hội, Ngọc Thương hoặc Hắc Thị.`, false);
  o.items['thu_' + k]--; let X = p.x - 80, Y = p.y + 10; for (let i = 0; i < 10 && !walkable(game.scene, X, Y, true); i++) { X = p.x + rand(-90, 90); Y = p.y + rand(-30, 50); }
  b.k0 = k; b.c = { v, k, L: [], sid: game.scene.id, khu: khuOf(o), x: Math.round(X), y: Math.round(Y), hp: DON, tg: 0 }; dung(game, b.c); C.bi.push(...SOT); SOT.length = 0; addFx('mist', X, Y - 30, { life: 0.6 }); addFx('ring', X, Y - 10, { color: '#ffd76a', life: 0.5 }); bus.emit('sfx', keuThu(k)); if (ui.panel) ui.panel = null; NHAT = now() + 350; save(game.state);
}
// ep: không hỏi lại (thay áo, hết hạn)
export function catThu(game, ep) {
  if (!C) return; const c = C.s, o = game.state.ol, n = tong(c); if (!cung(game, c)) { if (n && !ep && !(CATT > now())) { CATT = now() + 3000; return toast(`${THU[c.k].n} đang đợi ở ${tenMap(c.sid)}, trên lưng còn ${n} viên. Bấm lần nữa là bỏ cả thú lẫn hàng.`, false); } CATT = 0; bo(game); return toast(`Đã bỏ con thú đang đợi ở ${tenMap(c.sid)}.`, false); }
  if (n && !ep && !conThu(o) && !(CATT > now())) { CATT = now() + 3000; return toast('Hành trang hết thú rồi. Bấm lần nữa thì thú biến mất, hàng nằm lại dưới đất.', false); } CATT = 0;
  if (n) { roi(c.L, C.a.x, C.a.y, 'ta', c.v); bus.emit('sfx', 'roi_hang'); } addFx('mist', C.a.x, C.a.y - 30, { life: 0.6 }); bus.emit('sfx', { n: 'luot', v: 0.7 }); game._olRoute = null; KIN.__autoMove = null; if (n) { SOT.push(...C.bi); C.bi = []; } bo(game); guiBao(); if (n && !ep) toast(`Hàng nằm dưới đất. Dùng con thú khác trong ${GIU} giây, hàng tự hút lên lưng nó.`, true);
}
KIN.__olDungThu = (game, k) => dungThu(game, k); KIN.__olCoThu = () => !!C;
// con thú gọi ra kế tiếp: loại vừa dùng, hết thì loại chở nhiều nhất còn trong hành trang
const thuKe = o => { const b = ST(o), K = thuKeo(o); return K(b.k0) > 0 ? b.k0 : [...KT].reverse().find(k => K(k) > 0) || ''; };
const conSong = c => Math.max(0, SONG - (c.tg || 0)), phut = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function hetHan(game) {   // đi đủ 30 phút: thú bỏ đi, hàng rơi ra đất nếu chủ đang ở cùng bản đồ
  const c = C.s, n = tong(c); if (cung(game, c)) { catThu(game, 1); toast(`${THU[c.k].n} đã đi đủ 30 phút rồi bỏ đi.${n ? ` Hàng rơi ra đất, gọi con khác trong ${GIU} giây.` : ''}`, false); } else { bo(game); toast(`${THU[c.k].n} ở ${tenMap(c.sid)} đã hết hạn 30 phút${n ? ', hàng trên lưng cũng mất' : ''}.`, false); }
}
export function muaThu(game, k, n) {
  const o = game.state.ol, T = THU[k], co = thuKeo(o)(k); if (o.lv < LV) return toast(`Cần cấp ${LV}.`, false); if (!ganBan(game)) return toast('Tới gần Thương Hội, Ngọc Thương hoặc Hắc Thị mà mua.', false); n = Math.min(n, MANG - co); if (n <= 0) return toast(`Mang tối đa ${MANG} con mỗi loại.`, false); const g = giaThu(k, n); if (o.gold < g) return toast(`${n} con giá ${fmt(g)} bạc, chưa đủ.`, false);
  o.gold -= g; o.items['thu_' + k] = co + n; bus.emit('sfx', 'bac'); bus.emit('sfx', { n: keuThu(k), d: 0.15, v: 0.7 }); toast(`+${n} ${T.n} · ${fmt(g)} bạc`, true); save(game.state);
}
const ganNpc = (game, id, R = 340) => { const n = (game.npcs || []).find(q => q.def && q.def.id === id), p = game.player; return !!n && !!p && Math.hypot(n.x - p.x, n.y - p.y) < R; }, ganBan = game => ganNpc(game, 'ol_thuong') || ganNpc(game, 'ol_ngoc') || ganNpc(game, 'ol_hacthi');
const thuGan = (game, R = 380) => !!C && cung(game, C.s) && nk(C.a, game.player) < R;
// thú theo dấu chân chủ, chủ đi trước quá xa thì nó đứng lại
function theo(game, dt) {
  const p = game.player, a = C.a, T = C.tr; let q = T.length ? T[T.length - 1] : [a.x, a.y]; const g = Math.hypot(p.x - q[0], p.y - q[1]);
  if (!p.dead && !C.dung && g > 20) { if (g > 150) { const P = findPath(game.scene, q[0], q[1], p.x, p.y); if (P) T.push(...P.slice(1)); else T.push([p.x, p.y]); } else T.push([p.x, p.y]); }
  let L = 0; q = [a.x, a.y]; for (const w of T) { L += Math.hypot(w[0] - q[0], w[1] - q[1]); q = w; } L += Math.hypot(p.x - q[0], p.y - q[1]); C.xa = C.dung ? Math.hypot(p.x - a.x, p.y - a.y) : L; const hot = now() - (a.dau || -1e9) < 1800, keu = THU[a.k] === THU.bo ? 'bo' : a.k === 'lua' ? 'lua' : 'lac_da';
  if (C.dung) { if (Math.hypot(p.x - a.x, p.y - a.y) < GOI && !p.dead) { C.dung = 0; T.length = 0; a.thoi = now(); bus.emit('sfx', { n: keu, x: a.x, y: a.y, v: 0.5 }); } } else if (L > XA) { C.dung = 1; T.length = 0; a.hoi = now(); bus.emit('sfx', { n: keu, x: a.x, y: a.y, v: 0.9 }); }
  a.mv = false; if (!C.dung && L > 104) { let d = THU[a.k].v * (L > 240 ? 1.1 : 1) * (hot ? 0.6 : 1) * dt; while (d > 0 && T.length) { const w = T[0], l = Math.hypot(w[0] - a.x, w[1] - a.y); if (l < 0.01) { T.shift(); continue; } const ux = (w[0] - a.x) / l, uy = (w[1] - a.y) / l, m = Math.min(l, d), e = Math.min(1, dt * 6); a.x += ux * m; a.y += uy * m; a.vx += (ux - a.vx) * e; a.vy += (uy - a.vy) * e; d -= m; if (m >= l) T.shift(); } a.mv = true; }
  C.gan = !C.dung && Math.hypot(p.x - a.x, p.y - a.y) < CANH;
}
function guc(game) {   // thú gục: mất con thú, hàng rơi ra đất; dùng con khác thì hàng tự hút lên
  if (!C) return; const c = C.s, a = C.a, n = tong(c); fx.shake = 9; bus.emit('sfx', 'boss_dap'); bus.emit('sfx', 'roi_hang'); addFx('shock', a.x, a.y, { life: 0.8, R: 240, col: [255, 120, 60], world: true }); addText(a.x, a.y - 150, `${THU[a.k].n} đã gục!`, '#ff8a6a', 24); if (n) roi(c.L, a.x, a.y, 'ta', c.v); game._olRoute = null; KIN.__autoMove = null; const bi = C.bi; C.bi = []; bo(game); if (bi.length) SOT.push(...bi); guiBao(); if (n) toast(`Hàng rơi khắp đất. Dùng con thú khác trong ${GIU} giây, hàng tự hút lên lưng nó. Quá giờ thì ${c.v === 'cuop' ? 'Thương Nhân' : 'cướp'} nhặt được.`, false);
}
// ---------- HÀNG RƠI ----------
const SOT = [];   // nhân bản còn nán lại sau khi thú gục
function roi(L, x, y, cua, v) { const s = G().scene; for (const q of L) { let n = q.n; while (n > 0) { const m = Math.min(4, n); n -= m; let X = x, Y = y; for (let i = 0; i < 8; i++) { X = x + rand(-115, 115); Y = y + rand(-50, 75); if (!s || walkable(s, X, Y, true)) break; } BAO.push({ id: `${gioSv().toString(36)}${seq++}`, k: q.k, n: m, g: q.g, x: Math.round(X), y: Math.round(Y), t: now(), cua, v }); } } }
const guiBao = () => toHere('bh', BAO.filter(q => q.cua === 'ta').slice(0, 14).map(q => [q.id, q.k, q.n, q.x, q.y, Math.round((now() - q.t) / 100), q.v === 'cuop' ? 1 : 0, q.g === 'ta' ? '' : q.g]));
const phe = v => v === 'cuop' ? 1 : 0;   // hai phe: cướp một bên, Thương Nhân và Bảo Tiêu một bên
const tuoi = q => (now() - q.t) / 1000, voChu = q => q.cua !== 'may' && tuoi(q) >= CUOP;
// tới lượt mình nhặt bao này chưa: '' được, 'cho' còn trong giờ của người làm rơi, 'phe' đang là lượt của phe kia
function nhatDuoc(q, v) { if (q.cua === 'may' || voChu(q)) return ''; const t = tuoi(q); if (q.cua === 'ta') return t < GIU ? '' : 'phe'; if (phe(v) === phe(q.v)) return 'phe'; return q.cua !== 'mo' && t < GIU ? 'cho' : ''; }
// bao của người khác do máy họ giữ. Họ rời bản đồ, thoát game hoặc máy họ không trả lời thì bao không còn ai giữ: ai trúng thì tự lấy rồi báo cho mọi người quanh đó
const coMat = id => { const r = peer(id); return !!(r && NET.ph && r.i.s === NET.ph.s); }, moCoi = q => { q.cu0 = q.cua; q.cua = 'mo'; XIN.delete(q.id); }, cuaNguoi = q => q.cua !== 'ta' && q.cua !== 'may' && q.cua !== 'mo';
const maMinh = () => (NET.ph && NET.ph.id) || 'ta', laTa = g => g === 'ta' || g === maMinh() || g === (G().state.ol || {}).nid;
// BỐC THĂM. Bao do máy mình giữ: gom người muốn nhặt trong 0,8 giây rồi bốc một người
function ghiTen(q, id, n) { const z = q.cuoc || (q.cuoc = { t: now(), L: new Map() }); z.L.set(id, n); }
function chiaBao(game) {
  let doi = 0; for (const q of [...BAO]) {
    if (q.cua !== 'ta' || !q.cuoc || now() - q.cuoc.t < 800) continue; const L = [...q.cuoc.L]; q.cuoc = null; if (!L.length) continue; const [ai, n] = L[Math.floor(Math.random() * L.length)], vc = voChu(q); doi = 1; if (ai === 'ta') { hut(game, q, 'ta'); continue; }
    const m = Math.min(q.n, n); toOne(ai, 'bo', [q.id, q.k, m, vc ? '*' : q.g === 'ta' ? '' : q.g]); q.n -= m; if (q.n <= 0) BAO = BAO.filter(z => z !== q); if (vc && L.length > 1 && L.some(z => z[0] === 'ta')) addText(q.x, q.y - 50, 'Người khác trúng', '#cfc4b0', 14);
  } if (doi) guiBao();
}
// Bao không còn máy nào giữ: máy nào cũng tính ra cùng một người trúng, cứ 2,5 giây bốc lại
const bam = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h = Math.imul(h ^ (h >>> 16), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); return (h ^ (h >>> 16)) >>> 0; };
function trungTham(q) { const r = Math.floor(gioSv() / 2500), me = maMinh(), L = [me]; for (const [id, z] of RX) if (z.trong !== 0 && Math.hypot(z.tx - q.x, (z.ty - q.y) * 1.2) < HUT && (voChu(q) || phe(z.nau ? 'cuop' : 'thuong') !== phe(q.v))) L.push(id); return L.length < 2 || L.sort((a, b) => bam(q.id + a + r) - bam(q.id + b + r))[0] === me; }
let NHAT = 0, NHT = 0;
function baoTick(game) {
  const t = now(); if (BAY.length) BAY = BAY.filter(q => t - q.t < 420); if (!BAO.length) return; const n0 = BAO.length; BAO = BAO.filter(q => tuoi(q) < MAT); if (n0 !== BAO.length && BAO.every(q => q.cua !== 'ta')) guiBao();
  for (const q of BAO) if (cuaNguoi(q)) { if (coMat(q.cua)) q.vang = 0; else if (!q.vang) q.vang = t; else if (t - q.vang > 2500) moCoi(q); } chiaBao(game); const v = vaiCua(game.state.ol); if (!v || t < NHAT || !C || !cung(game, C.s) || C.a.dead || game.player.dead) return;
  let hua = 0; for (const q of BAO) { const z = XIN.get(q.id); if (z && z.t > t) hua += z.n; }   // số viên đang xin mà chưa có trả lời: không xin quá chỗ còn trống
  for (const q of [...BAO]) {
    if (nk(C.a, q) > HUT || nhatDuoc(q, v)) continue; if (cho(C.s) <= 0) { if (t > NHT) { NHT = t + 6000; toast('Thú chở đầy rồi, số hàng còn lại đành bỏ.', false); } return; }
    if (cuaNguoi(q)) { const z = XIN.get(q.id), con = Math.min(q.n, cho(C.s) - hua); if ((z && z.t > t) || con <= 0) continue; if ((q.xin = (q.xin || 0) + 1) > 4) { moCoi(q); continue; } hua += con; XIN.set(q.id, { t: t + 2600, n: con }); toOne(q.cua, 'bn', [q.id, con]); continue; }   // xin bốn lần không ai trả lời: coi như không còn ai giữ
    if (q.cua === 'ta' && voChu(q)) { ghiTen(q, 'ta', cho(C.s)); continue; } if (q.cua === 'mo' && !trungTham(q)) continue;
    const m = hut(game, q, voChu(q) || laTa(q.g) ? 'ta' : q.g); if (!m) return; if (q.cua === 'ta') guiBao(); else if (q.cua === 'mo') { const tin = [q.id, Math.max(0, q.n)]; toHere('bz', tin); if (q.cu0 && peer(q.cu0)) toOne(q.cu0, 'bz', tin); } return;
  }
}
function hut(game, q, g) { if (!C) return 0; const m = layHang(game, q.k, q.n, g, q); if (!m) return 0; q.n -= m; if (q.n <= 0) BAO = BAO.filter(z => z !== q); NHAT = now() + 130; return m; }
function layHang(game, k, n, g, at) { if (!C) return 0; const c = C.s, m = Math.min(n, cho(c)); if (m <= 0) return 0; const moi1 = !tong(c); gop(c.L, k, g, m); if (moi1) { C.tt = 0; C.cw = Math.max(C.cw, 14); } if (at) BAY.push({ k, x: at.x, y: at.y, t: now() }); addText(C.a.x + rand(-26, 26), C.a.y - 130, `+${m} ${HANG[k].n}`, HANG[k].col, 17); bus.emit('sfx', 'nhat'); save(game.state); return m; }
const veBao = (ctx, q) => { const t = now() / 1000, y = q.y - 14 - Math.abs(Math.sin(t * 2.2 + q.x)) * 5, v = vaiCua((G().state || {}).ol), L = nhatDuoc(q, v), tu = tuoi(q), vc = voChu(q), sap = tu > MAT - 18, may = q.cua === 'may', col = may ? HANG[q.k].col : vc ? '#eaf4ff' : tu < GIU ? '#ffd76a' : '#ff7a5a'; ctx.save(); if (sap) ctx.globalAlpha = 0.55 + 0.45 * Math.sin(t * 9); const a0 = ctx.globalAlpha; ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(q.x, q.y, 24, 8, 0, 0, 7); ctx.fill(); ctx.globalAlpha = a0 * (0.45 + 0.25 * Math.sin(t * 4 + q.x)); ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(q.x, q.y, 34, 12, 0, 0, 7); ctx.stroke(); ctx.globalAlpha = a0 * (L ? 0.6 : 1); cell(ctx, 'olu_buon', 4, 3, HANG[q.k].ic, q.x, y - 14, 54); txt(ctx, `${q.n}`, q.x + 20, y + 8, 15, '#fff', { bold: true, stroke: 4, align: 'center' }); if (!may) txt(ctx, vc ? 'vô chủ' : `${Math.ceil((tu < GIU ? GIU : CUOP) - tu)}s`, q.x, q.y + 25, 12.5, col, { bold: true, stroke: 3, align: 'center' }); ctx.restore(); };
const veBay = (ctx, q) => { if (!C) return; const k = clamp((now() - q.t) / 400, 0, 1), e = k * k; cell(ctx, 'olu_buon', 4, 3, HANG[q.k].ic, q.x + (C.a.x - q.x) * e, q.y - 20 + (C.a.y - 60 - q.y + 20) * e - Math.sin(k * Math.PI) * 60, 50 - 24 * k); };

// ---------- NHÂN BẢN CƯỚP: dắt hàng đi trên tuyến thì cứ một quãng lại nhào ra một tốp ----------
function dotCuop(game) {
  const a = C.a, k = C.s.k, n = Math.min(gfx.touch ? 2 : 3, k === 'bo' ? 2 + (Math.random() < 0.4 ? 1 : 0) : k === 'lacda' ? 1 + (Math.random() < 0.5 ? 1 : 0) : 1); let m = 0; for (let i = 0; i < n; i++) { const at = choGan(game, a.x, a.y, 340, 560); if (!at) continue; try { C.bi.push(nhanBan(game, at[0], at[1], nham)); m++; } catch (e) { console.warn('nhân bản', e); } } if (!m) return; toast(m > 1 ? `${m} nhân bản mặc áo Cướp nhào ra! Giữ lấy thú.` : 'Một nhân bản mặc áo Cướp nhào ra! Giữ lấy thú.', false); bus.emit('sfx', 'cuop');
}
function nham(z, game) {   // đánh cả người lẫn thú, thú nhiều hơn; ai vừa đánh giúp thì đuổi theo người đó; thú mất rồi thì chờ hết giờ giữ rồi đi nhặt hàng
  const p = game.player, d = p.dead ? 1e9 : nk(z, p); if (z.tui) return null; const k = keoBoi(z); if (k) return k; if (C && !C.a.dead && cung(game, C.s)) return d < 260 && (z.ke === p && now() - z.keT < 4000 ? Math.random() < 0.7 : Math.random() < 0.3) ? p : nk(z, C.a) < 900 ? C.a : p.dead ? null : p;
  const L = BAO.filter(q => q.cua === 'ta' && q.v !== 'cuop'); if (L.length) { let b = null, bd = 1e9; for (const q of L) { const r = nk(q, z); if (r < bd) { bd = r; b = q; } } z.goal = [b.x, b.y, 14]; z.bao = b.id; return d < 170 ? p : null; } return p.dead ? null : p;
}
function cuopTick(game, dt) {
  const L = C ? C.bi : SOT, loc = L.filter(a => { if (a.dead) { if (!a.tinh) { a.tinh = 1; if (a.tui) { roi([a.tui], a.x, a.y, 'may', 'cuop'); a.tui = null; } if (a.by && a.by.isPlayer) haCuop(game, a); else if (a.by && a.by.xa) baoHa(a, a.by.xa); } if (a.nb && a.deadT > 1.1) { xua(game, a, 1); return false; } return a.deadT < 3; } return game.enemies.includes(a); }); if (C) C.bi = loc; else { SOT.length = 0; SOT.push(...loc); }
  for (const a of loc) { if (a.dead) continue; if (a.keo && a.bia) keoBoi(a); if (a.tui) { a.run -= dt; if (a.run <= 0) { addText(a.x, a.y - 150, 'Cướp mang hàng chạy mất!', '#ff9a7a', 17); xua(game, a, 1); } continue; }
    if (now() - Math.max(a.t0, a.trungT || 0) > (C ? 45000 : 75000)) { xua(game, a, 1); continue; } const q = a.bao && BAO.find(z => z.id === a.bao); if (q && tuoi(q) > GIU && nk(q, a) < 40) { a.nhat = (a.nhat || 0) + dt; if (a.nhat > 1.3) { a.nhat = 0; a.tui = { k: q.k, n: q.n, g: q.g }; a.run = 9; BAO = BAO.filter(z => z !== q); guiBao(); const at = choGan(game, a.x, a.y, 700, 1100); a.goal = at ? [...at, 20] : null; a.tg = null; } } else a.nhat = 0; }
  guiNhanBan(game, loc, dt); if (!C) return; const c = C.s; if (!tong(c) || c.v === 'cuop' || thanh(game) || !cung(game, c) || !o6(game) || !coBot6()) return; if ((C.cw -= dt * (C.a.mv ? 1 : 0.35)) <= 0 && !loc.some(a => !a.dead)) { C.cw = rand(...NB.gian); dotCuop(game); }
}
function haCuop(game, a) {   // hạ một tên cướp: Bảo Tiêu được nhiều hơn
  const o = game.state.ol, hs = vaiCua(o) === 'hiep', v = Math.round((hs ? 500 + o.lv * 10 : 200 + o.lv * 5) * (hs ? 1 + BACP.hiep * cap(o, 'hiep') : 1) / 10) * 10; o.gold += v; if (hs) congNghe(o, 'hiep', v); addText(a.x, a.y - 160, `Diệt cướp +${fmt(v)} bạc`, '#ffd76a', 17); save(game.state);
}
noiNhanBan({ thuCua: id => { const q = RX.get(id); return q && !q.nau ? q : null; }, thuong: haCuop, cuaMinh: () => C ? C.bi : SOT, phe, vaiOf: i => vaiOf(i) });

// ---------- NGƯỜI ĐI ĐƯỜNG Ở KHU 6: phe bên kia thì đánh được, họ chỉ đánh trả ----------
let NGDI = [], nw = 3; const DUONG = new Map();
function duongCua(game) { const sid = game.scene.id, T = TUYEN[sid]; if (!T) return null; if (DUONG.has(sid)) return DUONG.get(sid); const P = (game.scene.def.portals || []), f = to => { const g = P.find(q => q.to === to); return g ? [g.x, g.y] : null; }, a = T[0] === '@' ? NOI[sid].map((v, i) => v + (i ? 60 : 0)) : f(T[0]), b = f(T[1]), V = [a, ...(QUA[sid] || []), b]; let L = a && b ? [a] : null; for (let i = 1; L && i < V.length; i++) { const s = findPath(game.scene, V[i - 1][0], V[i - 1][1], V[i][0], V[i][1]); if (s) L.push(...s.slice(1)); } if (L && L.length < 2) L = null; DUONG.set(sid, L); return L; }
function chia(P) { const Q = []; for (let i = 1; i < P.length; i++) { const n = Math.max(1, Math.round(Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) / 40)); for (let j = 0; j < n; j++) Q.push([P[i - 1][0] + (P[i][0] - P[i - 1][0]) * j / n, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * j / n]); } Q.push(P[P.length - 1]); return Q; }
function ngDiTick(game, dt) {
  const o = game.state.ol, v = vaiCua(o), p = game.player, mo = coBot6() && v && o6(game) && !thanh(game) && !ngoai(game); if (!mo) { if (NGDI.length) { for (const a of NGDI) game.enemies = game.enemies.filter(e => e !== a); NGDI = []; } return; }
  NGDI = NGDI.filter(a => { if (!game.enemies.includes(a)) return false; if (a.dead) { if (!a.tinh) { a.tinh = 1; if (a.by && a.by.isPlayer) { if (v === 'cuop') { if (a.vaiB === 'thuong' && Math.random() < 0.2) { roi([{ k: 'lam', g: 'may', n: 1 }], a.x, a.y, 'may', 'thuong'); toast('Tay buôn đánh rơi một viên Lam Ngọc.', true); } } else haCuop(game, a); } } return a.deadT < 3; } return true; });
  for (const a of NGDI) { if (a.dead) continue; a.speed = a.tg ? 235 : 104; const Q = a.duong; if (!Q || a.tg) continue; const w = Q[a.qi]; if (!w) { xua(game, a, 0); continue; } if (Math.hypot(w[0] - a.x, w[1] - a.y) < 46) a.qi += a.huong; const z = Q[a.qi]; if (z) a.goal = [z[0], z[1], 20]; else xua(game, a, 1); }
  if ((nw -= dt) > 0) return; nw = rand(9, 16); const max = v === 'cuop' ? (gfx.touch ? 2 : 3) : 1; if (NGDI.filter(a => !a.dead).length >= max) return; const P = duongCua(game); let Q, i0, hg = Math.random() < 0.5 ? 1 : -1; if (P) { Q = chia(P); const L = Q.map((q, i) => [Math.hypot(q[0] - p.x, q[1] - p.y), i]).filter(q => q[0] > 620 && q[0] < 1250); if (!L.length) return; i0 = L[Math.floor(Math.random() * L.length)][1]; if (Q.length - i0 < 8) hg = -1; else if (i0 < 8) hg = 1; } else { const at = choGan(game, p.x, p.y, 600, 1000), to = at && choGan(game, p.x, p.y, 200, 700); if (!to) return; Q = [at, to]; i0 = 0; hg = 1; }
  const a = nguoiMay(game, Q[i0][0], Q[i0][1], v === 'cuop' ? (Math.random() < 0.6 ? 'thuong' : 'hiep') : 'cuop', 'foe', z => z.ke && !z.ke.dead && now() - z.keT < 9000 && nk(z.ke, z) < 760 ? z.ke : null, { k: 0.5, cham: 1.6 }); a.duong = Q; a.qi = i0; a.huong = hg; a.hien = 1; NGDI.push(a);
}

// ---------- BÁN HÀNG ----------
// v: tiền bán · la: số viên giành lại của người khác (chỉ được 20% giá) · ve: có vé đi buôn thì gấp đôi (Bảo Tiêu không dùng vé)
const coVe = o => (o.items || {}).vebuon || 0;
const giaTri = (o, c) => { const den = c.v === 'cuop', r = { v: 0, la: 0, ve: c.v !== 'hiep' && coVe(o) > 0 ? 1 : 0 }; for (const q of c.L) { const g = giaBan(q.k) * q.n; if (den) { r.v += g * 0.45 * (1 + BACP.cuop * cap(o, 'cuop')); } else if (q.g === 'ta') { r.v += g * (1 + BACP.thuong * cap(o, 'thuong')); } else { r.v += g * 0.2; r.la += q.n; } } if (r.ve) r.v *= 2; return r; };
export function banHang(game) {
  const o = game.state.ol, c = C && C.s; if (!c || !tong(c)) return toast('Chưa có hàng để bán.', false); const den = c.v === 'cuop'; if (!ganNpc(game, den ? 'ol_hacthi' : 'ol_thuong') || !thuGan(game)) return toast(den ? 'Dắt thú tới tận chỗ Hắc Thị Chủ ở U Hồn Sơn Đạo.' : 'Dắt thú tới tận Thương Hội ở Thiên Kiếm Sơn Thành.', false);
  const R = giaTri(o, c), L = tieuNhan(game, c), tien = Math.round(R.v / 100) * 100, moi1 = L.length ? Math.floor(tien * CHIA / L.length / 10) * 10 : 0, v = tien - moi1 * L.length, loi = v - von(c), ai = den ? 'cuop' : c.v; o.gold += v; if (R.ve) o.items.vebuon--; o.ach = o.ach || {}; o.ach[den ? 'cuop' : 'tieu'] = (o.ach[den ? 'cuop' : 'tieu'] || 0) + 1; congNghe(o, ai, Math.max(0, loi));
  const p = game.player; addText(p.x, p.y - 180, `+${fmt(v)} bạc`, '#ffd76a', 28); pfx('g_rong', p.x, p.y - 40, { s: 1.2, world: true }); bus.emit('sfx', 'bac'); bus.emit('sfx', { n: 'nv_xong', d: 0.2 }); note(`Bán ${chuHang(c)}${den ? ' ở Hắc Thị' : ''} · +${fmt(v)} bạc${von(c) ? `, lời ${fmt(loi)}` : ''}${R.ve ? ` · dùng một vé, tiền gấp đôi (còn ${coVe(o)} vé)` : ''}${L.length ? ` · chia ${fmt(moi1)} cho ${L.map(q => q.n).join(', ')}` : ''}${R.la ? ` · ${R.la} viên giành lại của người khác chỉ được 20% giá` : ''} · tổng ${gonBac(tongNghe(o, ai))}`, [255, 215, 120]);
  for (const q of L) toOne(q.id, 'bt', [moi1, tien]); for (const id of TIEU.keys()) if (!L.some(q => q.id === id)) toOne(id, 'by', ['thoi']); TIEU.clear(); if (!den) bus.emit('ol_tieu', { v }); c.L = []; C.tt = 0; toHere('be', goiThu()); save(game.state);
}

// ---------- ÁP TIÊU: Bảo Tiêu xin đi theo, Thương Nhân đồng ý thì lúc bán chia 20% số tiền ----------
const TIEU = new Map();   // (Thương Nhân) Bảo Tiêu đã nhận: mã → { id, n, t: mấy giây đi cạnh thú }
let HD = null; const NHOT = {}, XT = {};   // (Bảo Tiêu) chuyến đang nhận { id, n } · lần nhận tiền, lần xin gần nhất của từng người
const ngGan = (id, a, R) => { const r = NET.remotes.get(id); return !!(r && !r.first && !r.dead && coMat(id) && nk(r, a) < R); };
const tieuNhan = (game, c) => c.v !== 'thuong' ? [] : [...TIEU.values()].filter(q => peer(q.id) && (ngGan(q.id, C.a, 1200) || q.t > (C.tt || 0) * 0.4)).slice(0, MAXT);
export function xinTieu(id) { const p = peer(id); if (!p) return; if (XT[id] > now()) return toast(`Đang chờ ${p.i.n} trả lời.`, false); XT[id] = now() + 12000; toOne(id, 'by', ['x']); toast(`Đã xin áp tiêu cho ${p.i.n}.`, true); }
function thoiTieu(game, im) { if (HD) { toOne(HD.id, 'by', ['bo']); if (!im) toast(`Thôi áp tiêu cho ${HD.n}.`, false); HD = null; } if (TIEU.size) { for (const id of TIEU.keys()) toOne(id, 'by', ['thoi']); TIEU.clear(); } void game; }
onNet('by', ({ from, d, p, game }) => {
  if (!game || !game.state || !Array.isArray(d) || !p) return; const o = game.state.ol, v = vaiCua(o), n = p.i.n;
  if (d[0] === 'x') { if (v !== 'thuong' || vaiOf(p.i) !== 'hiep') return toOne(from, 'by', ['ko']); if (TIEU.has(from)) return toOne(from, 'by', ['ok']); if (TIEU.size >= MAXT) return toOne(from, 'by', ['day']);
    moi({ k: 'tieu', from, s: `${n} (cấp ${p.i.lv}) xin áp tiêu cho ngươi`, s2: `bán hàng chia ${CHIA * 100}% tiền`, ok: () => { if (vaiCua(o) !== 'thuong' || TIEU.size >= MAXT) return toOne(from, 'by', ['ko']); TIEU.set(from, { id: from, n, t: 0 }); toOne(from, 'by', ['ok']); toast(`${n} áp tiêu cho ngươi. Bán hàng xong Bảo Tiêu được ${CHIA * 100}%.`, true); }, no: () => toOne(from, 'by', ['ko']) }); return; }
  if (d[0] === 'bo') { if (TIEU.delete(from)) toast(`${n} thôi áp tiêu.`, false); return; } if (v !== 'hiep') return;
  if (d[0] === 'ok') { if (HD && HD.id !== from) toOne(HD.id, 'by', ['bo']); HD = { id: from, n }; toast(`${n} đồng ý. Đi cạnh thú hàng tới Thương Hội, bán xong ngươi được ${CHIA * 100}% số tiền.`, true); bus.emit('sfx', 'nv_nhan'); } else if (d[0] === 'ko') toast(`${n} chưa cần Bảo Tiêu.`, false); else if (d[0] === 'day') toast(`${n} đã đủ ${MAXT} Bảo Tiêu.`, false); else if (d[0] === 'thoi' && HD && HD.id === from) { HD = null; toast(`${n} kết thúc chuyến áp tiêu.`, false); }
});
onNet('bt', ({ d, game, p, from }) => { if (!game || !Array.isArray(d) || !HD || HD.id !== from || NHOT[from] > now()) return; NHOT[from] = now() + 45000; const o = game.state.ol, v = clamp(Math.round(+d[0] || 0), 0, 2.6e6), t = clamp(Math.round(+d[1] || 0), v, 1.3e7); HD = null; o.gold += v; if (vaiCua(o) === 'hiep') congNghe(o, 'hiep', t); addText(game.player.x, game.player.y - 180, `+${fmt(v)} bạc`, '#ffd76a', 26); note(`Áp tiêu xong chuyến hàng của ${p.i.n} · +${fmt(v)} bạc`, [255, 215, 120]); bus.emit('sfx', 'bac'); save(game.state); });

// ---------- THÚ CỦA NGƯỜI KHÁC ----------
const vaiOf = i => !i ? '' : i.tc ? 'cuop' : i.th ? 'hiep' : i.tx ? 'thuong' : '';
const danhDuoc = (game, q) => { const o = game.state.ol, v = vaiCua(o); if (!v || thanh(game) || !o6(game) || !q.co) return false; return q.nau ? v !== 'cuop' : v === 'cuop'; };   // khác phe là cướp được, không kể cùng bang, cùng đội hay đạo lữ
const goiThu = () => { const a = C.a; return [Math.round(a.x), Math.round(a.y), Math.round(a.vx * 100), Math.round(a.vy * 100), Math.round(a.hp / a.maxHp * 1000), KT.indexOf(a.k), a.mv ? 1 : 0, a.nau ? 1 : 0, tong(C.s) ? 1 : 0, cho(C.s)]; };
onNet('be', ({ from, d, p, game }) => { if (!game || !Array.isArray(d) || !d.slice(0, 5).every(Number.isFinite)) return; let q = RX.get(from); if (!q) RX.set(from, q = { id: from, x: d[0], y: d[1] }); const k = KT[d[5] | 0] || 'lua'; Object.assign(q, { tx: d[0], ty: d[1], vx: d[2] / 100, vy: d[3] / 100, hp: d[4] / 1000, k, mv: !!d[6], nau: !!d[7], co: !!d[8], trong: d[9] == null ? 1 : +d[9] || 0, t: now(), nm: `${THU[k].n} của ${p.i.n}` }); });
onNet('bx', ({ from }) => { const q = RX.get(from); if (q) { boE(G(), q); RX.delete(from); } });
onNet('bd', ({ from, d }) => { if (C && !C.a.dead) C.a.trung(clamp(Math.round(+d || 0), 1, 6), null, from); });
onNet('bh', ({ from, d }) => { if (!Array.isArray(d)) return; const co = new Set(d.slice(0, 14).map(q => Array.isArray(q) ? String(q[0]).slice(0, 20) : '')); BAO = BAO.filter(q => q.cua !== from && !(q.cu0 === from && co.has(q.id))); for (const q of d.slice(0, 14)) if (Array.isArray(q) && HANG[q[1]] && [q[2], q[3], q[4], q[5]].every(Number.isFinite)) BAO.push({ id: String(q[0]).slice(0, 20), k: q[1], n: clamp(q[2] | 0, 1, 4), x: q[3], y: q[4], t: now() - clamp(q[5], 0, MAT * 10) * 100, cua: from, v: q[6] ? 'cuop' : 'thuong', g: String(q[7] || from).slice(0, 24) }); });
let BHT = 0;
onNet('bn', ({ from, d, p }) => { const id = Array.isArray(d) ? d[0] : d, q = BAO.find(z => z.cua === 'ta' && z.id === id); if (!q) { if (now() > BHT) { BHT = now() + 1500; guiBao(); } return; }   // bao không còn: gửi lại danh sách để máy kia thôi xin
  const v = p && vaiOf(p.i), t = tuoi(q) + 1.5; if (!v || (t < CUOP && (t < GIU || phe(v) === phe(q.v)))) return; ghiTen(q, from, clamp((Array.isArray(d) ? d[1] : 4) | 0, 1, 24)); });
// có người vừa nhặt một bao không còn ai giữ: [mã bao, còn lại mấy viên]. Bao của chính mình thì chỉ nhận khi người kia được phép nhặt (tới lượt họ, hoặc mình không còn ở đó)
onNet('bz', ({ from, d, p }) => { if (!Array.isArray(d)) return; const id = String(d[0]).slice(0, 20), q = BAO.find(z => z.id === id); if (!q || q.cua === 'may') return;
  if (q.cua === 'ta') { const t = tuoi(q) + 1.5; if (!p || (t < CUOP && (phe(vaiOf(p.i)) === phe(q.v) || (t < GIU && coMat(from))))) return; } else if (cuaNguoi(q) && q.cua !== from && coMat(q.cua)) return;
  const n = clamp(d[1] | 0, 0, q.n); if (n >= q.n) return; const ta = q.cua === 'ta'; if (n <= 0) BAO = BAO.filter(z => z !== q); else q.n = n; XIN.delete(id); if (ta) guiBao(); });
bus.on('ol_near', () => { if (now() > BHT && BAO.some(q => q.cua === 'ta')) { BHT = now() + 1500; setTimeout(guiBao, 600); } });   // người mới tới cũng thấy hàng đang rơi
onNet('bo', ({ d, game, from }) => { if (!Array.isArray(d) || !HANG[d[1]] || !XIN.has(d[0])) return; XIN.delete(d[0]); const q = BAO.find(z => z.id === d[0]), g = d[3] === '*' ? 'ta' : String(d[3] || from).slice(0, 24); layHang(game, d[1], clamp(d[2] | 0, 1, 4), laTa(g) ? 'ta' : g, q); });
const boE = (game, q) => { if (q.e) { game.enemies = game.enemies.filter(e => e !== q.e); q.e.dead = true; q.e = null; } };
// cho đánh được: mượn thân một con quái đứng yên, thay phần vẽ, di chuyển, chịu đòn
function thanXe(game, q, lv) {
  const m = quaiOf(5, 0), e = spawnMob(game, m[0], 'Thú thồ', lv, q.x, q.y, 'elite'); if (!e) return null; e.olName = q.nm; e.olHome = null; e.olExp = 0; e.olGold = 0; e._olPaid = e._bossPaid = true; e.r = 40; e._xe = 1; e._xe2 = 1; e.maxHp = DON; e.hp = DON; e.onDeath = () => { e.olLv = null; };
  e.update = function (dt) { this.flash -= dt; this.x = q.x; this.y = q.y; }; e.draw = function (ctx) { veThu(ctx, q, 1); }; e.shadow = () => {};
  e.trung = (n, src) => { if (e.dead || (src && !src.isPlayer && src.side !== 'ally')) return false; addText(q.x + rand(-20, 20), q.y - 110, `−${n}`, !src || src.isPlayer ? MAU_ST.minh : MAU_ST.khac, 16); q.dau = now(); q.danh(n, src); return true; }; return e;
}
function xaTick(game, dt) {
  for (const [id, q] of RX) { if (now() - q.t > 4000) { boE(game, q); RX.delete(id); continue; } const k = Math.min(1, dt * 6); q.x += (q.tx - q.x) * k; q.y += (q.ty - q.y) * k; const ok = danhDuoc(game, q); if (ok && !q.e) { q.dt = 0; q.dm = 0; q.danh = d => { q.dm += d; }; q.e = thanXe(game, q, (peer(id) || { i: {} }).i.lv || 20); } if (!ok && q.e) boE(game, q); if (q.e) { q.e.hp = Math.max(1, q.hp * DON); if (q.dm > 0 && (q.dt -= dt) <= 0) { q.dt = 0.3; toFast(id, 'bd', Math.min(6, q.dm)); q.dm = 0; } } }
}

// ---------- ĐOÀN BUÔN MÁY (Cướp: để cướp · Bảo Tiêu: để giữ) ----------
let D = null, dw = 6;
function doanMoi(game, vai) {
  const P = duongCua(game), p = game.player, o = game.state.ol; if (!P || P.length < 2) return; const Q = chia(P); let s = 0, bd = 1e9; Q.forEach((c, i) => { const d = Math.abs(Math.hypot(c[0] - p.x, c[1] - p.y) - (vai === 'hiep' ? 520 : 860)); if (d < bd && i < Q.length * 0.72) { bd = d; s = i; } });
  const k = Math.random() < 0.3 && o.lv >= 40 ? 'bo' : 'lacda', R = (a, b) => Math.round(rand(a, b)), L0 = k === 'bo' ? [{ k: 'hong', g: 'may', n: 1 }] : [{ k: 'lam', g: 'may', n: R(1, 2) }];   // hàng của đoàn máy ít thôi: nguồn bạc này không cần vốn, không giới hạn theo giờ
  D = { vai, k, L: L0, Q, i: s, x: Q[s][0], y: Q[s][1], vx: 1, vy: 0, hp: 1, mv: true, bi: [], tw: 5, n: 0, H: [] }; D.a = new ThuTho(k, D.x, D.y, { guc: () => {} }); D.danh = d => { D.a.hp -= d; D.dau = now(); };
  for (const i of vai === 'hiep' ? [0] : [0, 1]) { const a = nguoiMay(game, D.x + (i ? 70 : -70), D.y + 40, i ? 'hiep' : 'thuong', vai === 'hiep' ? 'ally' : 'foe', (z, g) => { let b = null, r = 380; for (const e of z.foes(g)) { const d = nk(e, z); if (d < r) { r = d; b = e; } } return b; }, { k: 0.5, dmg: i ? 0.35 : 0.5, cham: 1.4 }); if (i) a.dressed = false; a.vs = 1; D.H.push(a); }
  D.nm = `${THU[k].n} của ${D.H[0].h.n}`; if (vai === 'cuop') D.e = thanXe(game, D, o.lv); toast(vai === 'hiep' ? `Đoàn buôn của ${D.H[0].h.n} đang qua đây, cướp sắp tới. Giữ lấy họ!` : `Đoàn buôn của ${D.H[0].h.n} đang đi qua: ${chuHang({ L: L0 })}`, true); bus.emit('sfx', 'nv_nhan');
}
function doanBo(game) { if (!D) return; boE(game, D); for (const a of D.H) { game.enemies = game.enemies.filter(e => e !== a || e.dead); game.allies = game.allies.filter(e => e !== a); } for (const a of D.bi) if (!a.dead) xua(game, a, 1); D = null; }
function doanTick(game, dt) {
  const o = game.state.ol, v = vaiCua(o), sid = game.scene.id; if (D && (D.vai !== v || ngoai(game) || !coBot6())) doanBo(game); if (!coBot6() || (v !== 'cuop' && v !== 'hiep') || !TUYEN[sid] || ngoai(game) || o.lv < LV || !o6(game)) return;
  if (!D) { if (v === 'cuop' && ((C && cho(C.s) <= 0) || [...RX.values()].some(q => q.e))) return; if (v === 'hiep' && [...RX.values()].some(q => q.co)) return; if ((dw -= dt) > 0) return; dw = 30; doanMoi(game, v); return; }
  const a = D.a, p = game.player; D.hp = a.hp / a.maxHp; const live = D.H.filter(q => !q.dead && (game.enemies.includes(q) || game.allies.includes(q))), hot = now() - Math.max(D.dau || -1e9, a.dau || -1e9) < 4500 || live.some(q => q.tg && q.tg === p && nk(q, p) < 380); D.mv = !hot;
  if (!hot) { let d = 100 * dt; while (d > 0 && D.i < D.Q.length - 1) { const w = D.Q[D.i + 1], l = Math.hypot(w[0] - D.x, w[1] - D.y) || 0.01, m = Math.min(l, d), ux = (w[0] - D.x) / l, uy = (w[1] - D.y) / l, e = Math.min(1, dt * 6); D.x += ux * m; D.y += uy * m; D.vx += (ux - D.vx) * e; D.vy += (uy - D.vy) * e; d -= m; if (m >= l) D.i++; } } a.x = D.x; a.y = D.y; live.forEach((q, i) => { q.goal = [D.x + (i ? 80 : -80), D.y + 46, 36]; }); if (D.e) D.e.hp = Math.max(1, a.hp); D.ph = hot && v === 'hiep' ? 'Đang bị cướp!' : '';
  if (v === 'hiep') { D.bi = D.bi.filter(q => { if (q.dead) { if (!q.tinh) { q.tinh = 1; if (q.by && q.by.isPlayer) { D.n++; haCuop(game, q); } } if (q.nb && q.deadT > 1.1) { xua(game, q, 1); return false; } return q.deadT < 3; } if (now() - Math.max(q.t0, q.trungT || 0) > 60000) { xua(game, q, 1); return false; } return game.enemies.includes(q); }); if ((D.tw -= dt) <= 0 && (D.dot || 0) < (D.k === 'bo' ? 3 : 2) && !D.bi.some(q => !q.dead) && Math.hypot(p.x - D.x, p.y - D.y) < 700) { D.tw = 12; D.dot = (D.dot || 0) + 1; for (let i = 0; i < 2; i++) { const at = choGan(game, D.x, D.y, 330, 560); if (at) try { D.bi.push(nhanBan(game, at[0], at[1], (z, g) => !g.player.dead && nk(z, g.player) < 170 && Math.random() < 0.5 ? g.player : D && !D.a.dead ? D.a : g.player)); } catch (e) { console.warn('nhân bản', e); } } if (D.bi.length) bus.emit('sfx', 'cuop'); } }
  if (a.hp <= 0) { addFx('shock', D.x, D.y, { life: 0.8, R: 240, col: [255, 120, 60], world: true }); fx.shake = 8; bus.emit('sfx', 'boss_dap'); bus.emit('sfx', 'roi_hang'); if (v === 'cuop') { roi(D.L, D.x, D.y, 'may', 'thuong'); toast('Thú gục rồi, dắt thú của mình lại nhặt hàng!', true); } else toast('Không giữ được đoàn buôn.', false); doanBo(game); dw = 45; return; }
  if (D.i >= D.Q.length - 1) { if (v === 'hiep' && D.n > 0) { const gt = D.L.reduce((s, q) => s + giaBan(q.k) * q.n, 0), r = Math.round(gt * CHIA * (1 + BACP.hiep * cap(o, 'hiep')) / 100) * 100; o.gold += r; congNghe(o, 'hiep', gt); note(`Đoàn buôn tới cổng an toàn · chia ngươi ${fmt(r)} bạc (${CHIA * 100}% giá hàng)`, [160, 220, 255]); bus.emit('sfx', 'nv_xong'); save(game.state); } else if (v === 'cuop') toast('Đoàn buôn đã qua khỏi đây.', false); doanBo(game); dw = 45; }
}

// ---------- NHỊP ----------
let PS = null, PK = 1;
HX.tick.push((game, dt) => {
  const sid = game.scene && game.scene.id, o = game.state.ol; if (!sid || game.scene.loading || !game.player || !o) return; const b = ST(o); if (b.c && (!C || C.s !== b.c)) dung(game, b.c); if (!b.c && C) C = null; const kh = khuOf(o);
  if (sid !== PS || kh !== PK) {   // vừa sang bản đồ hoặc khu khác: thú đứng gần lúc qua cổng thì đi theo
    if (C && PS && !ngoai(game)) { const c = C.s, qua = now() - (KIN.__olQuaCong || -1e9) < 9000; if (c.sid === PS && (c.khu || 1) === PK && C.gan && (sid === PS || qua)) { c.sid = sid; c.khu = kh; C.a.x = game.player.x - 70; C.a.y = game.player.y + 8; C.tr = []; C.dung = 0; } else if (c.sid === PS && sid !== PS) toast(`${THU[c.k].n} còn đứng ở ${tenMap(c.sid)}.`, false); }
    if (C) { C.bi = []; C.tr = []; C.cw = Math.max(C.cw, 12); } SOT.length = 0; BAO = BAO.filter(q => q.cua === 'ta' && sid === PS); BAY = []; RX.clear(); nhanBanDon(game); if (D) D = null; NGDI = []; nw = 4; dw = 6; PS = sid; PK = kh;
  }
  if (C && !ngoai(game)) {
    const c = C.s, t = now(); c.tg = (c.tg || 0) + Math.min(2, (t - C.t1) / 1000); C.t1 = t; const con = conSong(c); if (con <= 0) { hetHan(game); return; } for (const m of [300, 60]) if (con < m && !(C.nhacH <= m)) { C.nhacH = m; toast(`${THU[c.k].n} chỉ còn sống ${m / 60} phút.`, false); }
    if (cung(game, c)) {
      theo(game, dt); if (!C) return; c.x = Math.round(C.a.x); c.y = Math.round(C.a.y); c.hp = Math.round(C.a.hp); if (tong(c) && c.v !== 'cuop') { C.tt = (C.tt || 0) + dt; for (const q of TIEU.values()) if (ngGan(q.id, C.a, 800)) q.t += dt; }
      if ((C.gui = (C.gui || 0) - dt) <= 0) { C.gui = 0.3; toHere('be', goiThu()); }
    }
    if ((C.luu -= dt) <= 0) { C.luu = 6; save(game.state); } if (c.v !== vaiCua(o) && cung(game, c)) catThu(game, 1);
  }
  if (C || SOT.length) cuopTick(game, dt); nhanBanTick(game, dt); baoTick(game); xaTick(game, dt); doanTick(game, dt); ngDiTick(game, dt);
});
HX.act.push(game => { if (!game.scene || ngoai(game)) return []; const L = []; if (C && cung(game, C.s)) { const a = C.a; L.push({ x: a.x, y: a.y, draw: g => { veThu(g, { x: a.x, y: a.y, vx: a.vx, vy: a.vy, mv: a.mv, k: a.k, nau: a.nau, hp: a.hp / a.maxHp, nm: '', ph: now() - (a.dau || -1e9) < 2500 ? 'Bị đánh!' : '' }); camXuc(g, a); } }); for (const q of BAY) L.push({ x: q.x, y: a.y + 2, sortY: a.y + 2, draw: g => veBay(g, q) }); }
  for (const q of RX.values()) if (!q.e) L.push({ x: q.x, y: q.y, draw: g => veThu(g, q) }); if (D && !D.e) L.push({ x: D.x, y: D.y, draw: g => veThu(g, D) }); for (const q of BAO) L.push({ x: q.x, y: q.y, draw: g => veBao(g, q) }); return L; });
// bóng nói trên đầu thú: đứng lại thì ngơ ngác nhìn quanh, gặp lại chủ thì vui. Không ghi khoảng cách, nhìn là biết
function camXuc(ctx, a) { const t = now(), dg = C && C.dung, vui = t - (a.thoi || -1e9) < 1400; if (!dg && !vui) return; const z = THU[a.k].to, x = a.x + 34 * z, y = a.y - CH * z * 0.86 - Math.abs(Math.sin(t / 260)) * 5, s = dg ? '?' : '♪'; ctx.save(); ctx.fillStyle = 'rgba(255,250,235,0.95)'; ctx.strokeStyle = '#6b4a22'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, 17, 15, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 9, y + 11); ctx.lineTo(x - 15, y + 22); ctx.lineTo(x - 2, y + 14); ctx.fill(); txt(ctx, s, x, y + 8, 21, dg ? '#b0541c' : '#2f8a4a', { align: 'center', bold: true, flat: 1 }); ctx.restore(); }
HX.mini.push((dot, game, ic, ctx, X, Y) => { if (!game.scene || ngoai(game)) return; const v = (q, c, s = 5) => { ctx.fillStyle = c; ctx.strokeStyle = '#1a0e06'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(X(q.x), Y(q.y), s, 0, 7); ctx.fill(); ctx.stroke(); }, sid = game.scene.id; ctx.save(); if (C && cung(game, C.s)) v(C.a, '#ffd76a'); for (const q of RX.values()) v(q, q.e ? '#ff6a4a' : '#9fd8ff'); if (D) v(D, D.vai === 'cuop' ? '#ff6a4a' : '#7fe08a', 6); for (const a of NGDI) if (!a.dead) v(a, '#ffb08a', 4); for (const q of BAO) v(q, HANG[q.k].col, 3); const n = NOI[sid] || (sid === HOI ? P_HOI : sid === DEN ? P_DEN : null); if (n && vaiCua(game.state.ol)) v({ x: n[0], y: n[1] }, '#fff2a0', 4); ctx.restore(); });
// huy hiệu nghề bên cạnh thanh máu của người chơi khác
HX.lab.push((ctx, game) => { const sc = game.scene, me = game.player, mv = vaiCua(game.state.ol || {}); if (!o6(game)) return; if (mv && me && !me.dead && !me.hidden) { const [x, y] = sc.toScreen(me.x, topOf(me)); cell(ctx, 'olu_buon', 4, 3, VAI[mv].ic, x - 48, y - 4, 26); } if (!NET.on || gfx.many) return; for (const r of netActors(game)) { const v = r.i && vaiOf(r.i); if (!v) continue; const [x, y] = sc.toScreen(r.x, topOf(r)); if (x < -40 || x > W + 40) continue; cell(ctx, 'olu_buon', 4, 3, VAI[v].ic, x - 48, y - 4, 26); } });

// ---------- LUẬT ĐÁNH NHAU Ở KHU 6 NGOÀI THÀNH: cướp một bên, Thương Nhân và Bảo Tiêu một bên, không cần bật PK ----------
KIN.__olTieuTT = o => { const v = vaiCua(o), m = ST(o).mua; return { ...(v ? { [{ cuop: 'tc', thuong: 'tx', hiep: 'th' }[v]]: 1 } : {}), ...(C && tong(C.s) ? { tl: 1 } : {}), ...(m && m.h === gio() && (m.lam || m.hong || m.kim) ? { bk: `${m.h % 1000}.${m.lam}.${m.hong}.${m.kim}` } : {}) }; };
KIN.__olTieuPk = id => { const g = G(); if (!g || !g.scene || !g.state || !g.state.ol || OL_SAFE[g.scene.id] || !o6(g)) return false; const v = vaiCua(g.state.ol); if (!v) return false; if (!id) return true; const p = peer(id), w = p && vaiOf(p.i); return !!w && phe(v) !== phe(w); };
const HACU = {};   // hạ cùng một tên cướp: mười phút mới thưởng một lần
bus.on('ol_pk_win', ({ net }) => { const g = G(), p = net && peer(net); if (!g || !g.state || !g.state.ol || !p || !o6(g)) return; const o = g.state.ol, v = vaiCua(o), w = vaiOf(p.i); if (!v || !w || phe(v) === phe(w)) return; if (v === 'cuop' || HACU[net] > now()) return; HACU[net] = now() + 600000; const s = v === 'hiep' ? 20000 : 10000; o.gold += s; congNghe(o, v, s); note(`Hạ tên cướp ${p.i.n} · +${fmt(s)} bạc`, [160, 220, 255]); save(g.state); });
KIN.__olBuonBan = () => !!(C && tong(C.s));
// bước vào cổng mà thú còn ở xa: chờ nó tới, trong vòng cổng thì cứ nửa giây hỏi lại
KIN.__olBuonCong = () => { const g = G(); if (!C || !g || C.dung || C.gan || !cung(g, C.s)) return true; if (!(C.nhac > now())) { C.nhac = now() + 3000; toast('Thú còn ở phía sau, chờ nó tới rồi hãy qua cổng.', false); } setTimeout(() => { g.inPortal = null; }, 500); return false; };
// CƯỚP NHẮM AI TRƯỚC: thú (mặc định) hay người. Chạm thẳng vào ai trên màn hình thì vẫn đánh người đó trước (olghim.js)
const nhamThu = o => ST(o).nham !== 'nguoi', thuDich = () => [...RX.values()].map(q => q.e).concat(D && D.vai === 'cuop' ? [D.e] : []).filter(e => e && !e.dead);
const ganNhat = (L, p, R) => { let b = null, bd = R; for (const e of L) { const d = nk(e, p) - (e.r || 0) * 0.6; if (d < bd) { bd = d; b = e; } } return b; };
KIN.__olBuonNham = (p, R) => { const g = G(), o = g && g.state && g.state.ol; if (!o || ngoai(g) || !o6(g) || vaiCua(o) !== 'cuop') return null; return ganNhat(nhamThu(o) ? thuDich() : KIN.__olPvpList ? KIN.__olPvpList() : [], p, R); };
// kẻ cần đánh trước khi đang buôn: nhân bản bám thú của mình, hoặc bám thú của người mình đi cùng · cướp bám đoàn buôn (Bảo Tiêu) · thú chở hàng của phe kia (Cướp)
KIN.__olBuonCuop = () => { const g = G(), p = g && g.player; if (!p || ngoai(g)) return null; let b = ganNhat([...(C && cung(g, C.s) ? C.bi : SOT), ...nhanBanXa()].filter(a => !a.dead), p, 900); if (!b && D && D.vai === 'hiep') b = ganNhat(D.bi.filter(a => !a.dead), p, 1500); if (!b && vaiCua(g.state.ol) === 'cuop' && nhamThu(g.state.ol)) b = ganNhat(thuDich(), p, 1200); return b; };
KIN.__olBuonCho = () => { const g = G(); if (!C || !g || !cung(g, C.s)) return false; if (C.dung) return false; C.choT = C.xa > (C.choT ? 150 : 250); return C.choT; };
// hỏi trước khi rời chỗ: đang gục thì không đi đâu cả · to = bản đồ muốn dịch chuyển tới: mặc áo nghề phải đi bộ qua cổng, trừ lối vào Vô Luật Thành từ Thành Vân Sơn liền kề (chỗ đánh người) và đi lại giữa ba bãi vô luật · to trống = vào hoạt động: phải cởi áo nghề, trừ thách đấu (loai 'duel')
const voLuat = s => !!(OL_MAPS[s] && OL_MAPS[s].vl);
KIN.__olBuonChan = (to, loai) => { const g = G(), p = g && g.player, v = g && g.state ? vaiCua(g.state.ol) : '', s = g && g.scene ? g.scene.id : ''; if (p && p.dead) { toast('Đang gục ngã: hồi sinh hoặc về làng trước đã.', false); return true; } if (!to) return loai !== 'duel' && camAo(g); if (!v || (voLuat(to) && (voLuat(s) || s === 'ol_vanson'))) return false; toast(`Đang mặc áo ${VAI[v].n}: không dùng dịch chuyển được, phải đi bộ qua cổng.`, false); return true; };
KIN.__olBuonMoi = (o, ao) => { const b = ST(o); b.mua = null; if (ao) { for (const v in VAI) b.ao[v] = 1; for (const k of KT) o.items['thu_' + k] = MANG; o.items.vebuon = (o.items.vebuon || 0) + 5; } };

// ---------- ĐỔI VAI, TỰ ĐI ----------
// áo nghề đổi tận nơi: nghề nào ở chỗ người buôn của nghề đó
const CHODOI = { thuong: [['ol_vanson', 'ol_ngoc'], [HOI, 'ol_thuong'], ['ol_truclam', 'ol_ngoc'], ['ol_hoangmac', 'ol_ngoc']], cuop: [[DEN, 'ol_hacthi']], hiep: [['ol_vanson', 'ol_tieuc'], ['ol_lacduong', 'ol_tieuc']] };
const TENDOI = { thuong: 'Ngọc Thương hoặc Thương Hội Chủ', cuop: 'Hắc Thị Chủ ở U Hồn Sơn Đạo', hiep: 'Tổng Tiêu Đầu ở Thành Vân Sơn hoặc Lạc Dương' };
const duocDoi = (game, v, R) => CHODOI[v].some(([s, id]) => s === game.scene.id && ganNpc(game, id, R));
function toiDoi(game, v) { const o = game.state.ol, q = CHODOI[v].find(z => z[0] === game.scene.id) || CHODOI[v][0]; if (o.lv < LV) return toast(`Đường buôn mở từ cấp ${LV}.`, false); if (!KIN.__olTuDi) return; game._olRoute = null; const F = () => duocDoi(game, v, 165) || vaiCua(o) === v ? null : { sid: q[0], npc: q[1], near: 110 }; F.xong = `Tới nơi rồi, nói chuyện để đổi áo ${VAI[v].n}.`; KIN.__olTuDi(game, F); toast(`Áo ${VAI[v].n} đổi ở chỗ ${TENDOI[v]}. Đang dẫn đường.`, true); }
function doiVai(game, v) {
  const o = game.state.ol, b = ST(o), cu = vaiCua(o); if (cu === v) v = ''; if (C && tong(C.s)) return toast('Bán xong hoặc bỏ hàng đang chở rồi hãy thay áo.', false); if (v && (game._inst || game._dg || game._kiep || String(game.scene && game.scene.id).endsWith('_boss'))) return toast('Đang trong hoạt động, chưa mặc áo nghề được.', false);
  const mac = () => { if (C) catThu(game, 1); doanBo(game); thoiTieu(game, 1); if (cu) b.ao[cu] = 0; b.vai = v; toast(v ? `Đã mặc áo ${VAI[v].n}: ${noiCS(v, capAo(o, v))}. Đánh quái không có kinh nghiệm.` : 'Đã cởi áo nghề, trở lại người thường.', true); bus.emit('sfx', 'mac_do'); if (KIN.__olRefresh) KIN.__olRefresh(); save(game.state); };
  if (!v) return askBox({ title: `Cởi áo ${VAI[cu].n}?`, icon: (c, x, y, s) => aoIc(c, cu, capAo(o, cu), x, y, s), lines: [['Áo nghề cởi ra là mất.', '#ffb08a', true], `Muốn mặc lại phải đổi áo mới bằng ${GIA} Chiến công. Tổng bạc và cấp giáp vẫn giữ.`], btn: 'Cởi, bỏ áo', no: 'Mặc tiếp', fn: mac });
  const q = so(o, 'son'), co = b.ao[v]; if (!co && q.n < GIA) { toast(`Cần ${GIA} Chiến công, đang có ${q.n}. Vào Công Sơn · Thủ Sơn hạ một người là đủ.`, false); ui.actTab = 'son'; ui.sonTab = 'tran'; ui.panel = 'olact'; return; }
  if (!duocDoi(game, v)) return toiDoi(game, v);
  askBox({ title: `${co ? 'Mặc' : 'Đổi'} áo ${VAI[v].n}?`, icon: (c, x, y, s) => aoIc(c, v, capAo(o, v), x, y, s), lines: [co ? 'Áo đã có sẵn, mặc vào là khóa theo người.' : `Giá ${GIA} Chiến công (đang có ${fmt(q.n)}).`, [`${noiCS(v, capAo(o, v))}. Giáp có 3 cấp, mỗi cấp thêm 10% và đổi hẳn hình dáng.`, '#9fe68a'], cu ? [`Áo ${VAI[cu].n} đang mặc cởi ra là mất.`, '#ffb08a'] : ['Áo nghề cởi ra là mất.', '#ffb08a'], 'Đang mặc thì đánh quái không có kinh nghiệm, không dùng dịch chuyển được, trên đường buôn và trong thành luôn ở Khu 6. Mọi hoạt động đều phải cởi áo mới tham gia được, chỉ thách đấu là vẫn mặc.', v === 'cuop' ? 'Ngoài thành, đánh được Thương Nhân và Bảo Tiêu tùy ý, họ cũng đánh trả được.' : 'Ngoài thành, Cướp đánh được ngươi bất cứ lúc nào, ngươi cũng đánh trả được.'], btn: co ? 'Mặc áo' : `Đổi · ${GIA} Chiến công`, fn: () => { if (!co) { if (q.n < GIA) return toast('Không đủ Chiến công.', false); q.n -= GIA; } b.ao[v] = 1; mac(); } });
}
KIN.__olDoiVai = (game, v) => doiVai(game, v);
const giua = sid => { const s = SCENES[sid]; if (!s) return null; const P = DUONG.get(sid); return P ? P[P.length >> 1] : [(s.w || 3072) / 2, (s.h || 2048) / 2]; };   // giữa đường buôn của bản đồ
// đã bán được một chuyến của phe đó thì thôi tự đi: chuyến đầu là để làm quen đường
const quenDuong = (o, v) => ((o.ach || {})[v === 'cuop' ? 'cuop' : 'tieu'] || 0) > 0, pheDi = o => vaiCua(o) || ui.buonTab || 'thuong';
function diToi(game, sid, npc, at) { if (!at && quenDuong(game.state.ol, pheDi(game.state.ol))) return toast('Tự đi chỉ có ở chuyến đầu để làm quen đường. Từ chuyến sau phải tự dắt thú đi.', false); const F = () => ({ sid, npc, at: at || (npc ? null : giua(sid)), near: at ? 90 : 160 }); F.xong = ''; F.bo = () => !!C && cung(game, C.s) && !C.dung; if (KIN.__olTuDi) { game._olRoute = null; KIN.__olTuDi(game, F); } }
// việc kế tiếp
function viec(game) {
  const o = game.state.ol, v = vaiCua(o), c = C && C.s; if (!c) return null; if (!cung(game, c)) { const k = c.khu || 1, day1 = game.scene.id === c.sid; return { s: `Thú đang đợi ở ${tenMap(c.sid)}`, sid: c.sid, at: [c.x, c.y], khu: day1 ? k : 0 }; } if (C.dung) return { s: 'Thú đứng lại rồi, quay lại dắt nó', sid: c.sid, at: [c.x, c.y] };
  if (v === 'cuop') return tong(c) ? { s: 'Dắt hàng tới Hắc Thị ở U Hồn Sơn Đạo', sid: DEN, npc: 'ol_hacthi' } : { s: coBot6() ? 'Tìm đoàn buôn trên đường mà cướp' : 'Tìm Thương Nhân đang chở hàng mà cướp' }; if (tong(c)) return { s: 'Dắt hàng về Thương Hội ở Thiên Kiếm Sơn Thành', sid: HOI, npc: 'ol_thuong' }; if (v === 'hiep') return { s: 'Giành lại hàng từ tay cướp, đem về Thương Hội' }; const d = ST(o).den && HANG[ST(o).den] ? ST(o).den : 'kim'; return { s: `Tới ${tenMap(HANG[d].noi)} mua ${HANG[d].n}`, sid: HANG[d].noi, npc: 'ol_ngoc' };
}

// ---------- HUD ----------
// một dải nằm trên hàng ô vật phẩm: thú đang dắt · hàng đang nằm dưới đất chờ thú mới · thú hàng ở gần (Bảo Tiêu xin áp tiêu, Cướp chọn nhắm ai)
const nutNham = (ctx, o, x, y, w, h) => button(ctx, nhamThu(o) ? 'Nhắm: Thú' : 'Nhắm: Người', x, y, w, h, () => { const b = ST(o); b.nham = nhamThu(o) ? 'nguoi' : 'thu'; if (KIN.__tldGame && KIN.__tldGame.player) { const p = KIN.__tldGame.player; p._ghim = null; p._ngam = null; } toast(nhamThu(o) ? 'Đánh thẳng vào con thú, bỏ qua người.' : 'Đánh người trước.', true); }, { size: 12 });
HX.hudTop.push((ctx, game) => {
  if (ui.panel || ngoai(game) || ui.olMenu || !game.scene || !o6(game)) return; const o = game.state.ol, vai = vaiCua(o); if (!vai) return; const cx = W / 2 + 95, y = H - 160, w = 500, h = 74, x = cx - w / 2, b2 = (s, x1, y1, w1, h1, f, big) => button(ctx, s, x + x1, y + y1, w1, h1, f, { size: big ? 14 : 12, primary: !!big });
  if (C) {
    const c = C.s, a = C.a, col = c.v === 'cuop' ? '#d9a8ff' : '#ffd76a', o1 = cung(game, c), V = viec(game), n = tong(c), cs = conSong(c); panel(ctx, x, y, w, h, { alpha: 0.88, col }); cell(ctx, 'olu_thule', 3, 2, THU[c.k].ic + (c.v === 'cuop' ? 3 : 0), x + 38, y + 37, 62);
    let gx = x + 76; txt(ctx, `${n}/${THU[c.k].so}`, gx, y + 28, 17, n ? '#fff' : DIM, { bold: true }); gx += 58; for (const k of KH) { const m = dem(c, k); if (!m) continue; cell(ctx, 'olu_buon', 4, 3, HANG[k].ic, gx + 10, y + 22, 26); txt(ctx, `${m}`, gx + 25, y + 28, 15.5, HANG[k].col, { bold: true }); gx += 48; }
    txt(ctx, `${a.hp < a.maxHp ? `còn ${Math.ceil(a.hp)} đòn · ` : ''}${phut(cs)}`, x + 366, y + 28, 12.5, a.hp < 50 || cs < 120 ? '#ff9a7a' : '#ffe28a', { align: 'right', bold: true }); txt(ctx, V.s + (TIEU.size ? ` · ${TIEU.size} Bảo Tiêu` : ''), x + 76, y + 57, 13.5, C.dung || !o1 ? '#ffb08a' : INK, { max: 288 });
    const di = !!game._olRoute; if (V.sid && (di || V.khu || V.at || !quenDuong(o, c.v))) b2(di ? '■ Dừng' : V.khu ? `Sang khu ${V.khu}` : V.at ? 'Tới chỗ thú' : '▶ Tự đi', 374, 8, 114, 30, () => di ? (game._olRoute = null, KIN.__autoMove = null) : V.khu ? setKhu(game, V.khu) : diToi(game, V.sid, V.npc, V.at), 1); else if (c.v === 'cuop') nutNham(ctx, o, x + 374, y + 8, 114, 30);
    b2(n ? 'Đổi thú' : 'Bỏ thú', 374, 41, 62, 25, () => catThu(game)); b2('Bảng', 440, 41, 48, 25, () => { ui.buonTab = c.v; ui.panel = 'olbuon'; }); return;
  }
  const R = BAO.filter(q => q.cua === 'ta' && !voChu(q)); if (R.length) {
    const t = Math.max(...R.map(tuoi)), n = R.reduce((s, q) => s + q.n, 0), k = thuKe(o), cu = t < GIU; panel(ctx, x, y, w, h, { alpha: 0.9, col: cu ? '#ffd76a' : '#ff7a5a' }); txt(ctx, `${n} viên ngọc đang nằm dưới đất`, x + 20, y + 29, 16, '#fff', { bold: true, max: 300 }); txt(ctx, cu ? `Còn ${Math.ceil(GIU - t)} giây, sau đó ${vai === 'cuop' ? 'Thương Nhân' : 'cướp'} nhặt được` : `Đang là lượt ${vai === 'cuop' ? 'Thương Nhân' : 'cướp'}, còn ${Math.max(0, Math.ceil(CUOP - t))} giây nữa thành vô chủ`, x + 20, y + 55, 13, cu ? '#ffe28a' : '#ffb08a', { max: 320 });
    if (k) b2(`Gọi ${THU[k].n} (${thuKeo(o)(k)})`, 340, 15, 148, 44, () => dungThu(game, k), 1); else txt(ctx, 'Hết thú trong hành trang', x + w - 14, y + 42, 13, '#ff9a7a', { align: 'right', bold: true, max: 160 }); return;
  }
  const p = game.player, xa = [...RX.values()].filter(q => q.co && nk(q, p) < 1000 && (vai === 'cuop' ? !q.nau : vai === 'hiep' ? !q.nau : q.nau)).sort((a, b) => nk(a, p) - nk(b, p)), q = HD && RX.get(HD.id) || xa[0]; if (!q || vai === 'thuong') return; const nm = (peer(q.id) || { i: {} }).i.n || '…'; panel(ctx, x, y, w, h, { alpha: 0.88, col: VAI[vai].col }); cell(ctx, 'olu_thule', 3, 2, THU[q.k].ic, x + 38, y + 37, 62); txt(ctx, `${THU[q.k].n} của ${nm}`, x + 76, y + 28, 15.5, '#fff', { bold: true, max: 280 });
  if (vai === 'cuop') { txt(ctx, `còn chịu được ${Math.ceil(q.hp * DON)} đòn · đánh gục là hàng rơi`, x + 76, y + 55, 13, INK, { max: 290 }); nutNham(ctx, o, x + 374, y + 18, 114, 38); return; }
  const ta = HD && HD.id === q.id; txt(ctx, ta ? `Đang áp tiêu: bán xong ngươi được ${CHIA * 100}%` : `Đang chở hàng. Áp tiêu được chia ${CHIA * 100}% tiền bán`, x + 76, y + 55, 13, ta ? '#9fe68a' : INK, { max: 290 }); if (ta) b2('Thôi áp tiêu', 374, 22, 114, 32, () => thoiTieu(game)); else b2('Xin áp tiêu', 374, 15, 114, 44, () => xinTieu(q.id), 1);
});

// ---------- BẢNG ĐI BUÔN ----------
const box = (ctx, x, y, w, h, on, col) => { ctx.fillStyle = on ? 'rgba(255,215,120,0.16)' : 'rgba(14,9,6,0.68)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill(); ctx.strokeStyle = col || 'rgba(217,181,106,0.4)'; ctx.lineWidth = on ? 2.2 : 1.2; ctx.stroke(); };
function gap(ctx, s, x, y, w, sz, lh, col) { ctx.font = `${sz}px sans-serif`; let l = '', i = 0; for (const k of tach(s)) { const q = l ? l + ' ' + k : k; if (ctx.measureText(q).width > w && l) { txt(ctx, l, x, y + i++ * lh, sz, col); l = k; } else l = q; } if (l) txt(ctx, l, x, y + i * lh, sz, col); return i + 1; }
export function drawBuon(ctx, game) {
  const w = 1180, h = 660, x = W / 2 - w / 2, y = H / 2 - h / 2, o = game.state.ol, b = ST(o), vai = vaiCua(o), t = VAI[ui.buonTab] ? ui.buonTab : vai || 'thuong', c = C && C.s, den = t === 'cuop', quen = quenDuong(o, vai || t); ctx.fillStyle = 'rgba(0,0,0,0.62)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.98 }); ctx.save(); ctx.beginPath(); ctx.roundRect(x + 6, y + 6, w - 12, h - 12, 12); ctx.clip(); cover(ctx, art('olu_bg_tieu'), x + 6, y + 6, w - 12, h - 12); ctx.fillStyle = 'rgba(12,8,5,0.6)'; ctx.fillRect(x, y, w, h); ctx.restore();
  txt(ctx, 'Đường Buôn', x + 28, y + 46, 27, '#ffe28a', { bold: true, stroke: 4 }); button(ctx, '✕', x + w - 54, y + 14, 38, 36, () => { ui.panel = null; }, { size: 15 }); Object.entries(VAI).forEach(([k, v], i) => { button(ctx, `      ${v.n}`, x + 212 + i * 196, y + 14, 186, 46, () => { ui.buonTab = k; }, { size: 17, primary: t === k }); cell(ctx, 'olu_buon', 4, 3, v.ic, x + 244 + i * 196, y + 37, 38); });
  if (o.lv < LV) return txt(ctx, `Mở từ cấp ${LV}`, x + w / 2, y + h / 2, 26, '#ffb08a', { align: 'center', bold: true, stroke: 5 });
  // cột trái: áo nghề, giá và kho
  const lx = x + 24, lw = 326, V = VAI[t], N6 = NGHE[t], cp = cap(o, t), mac = vai === t, m1 = MOC[cp + 1], d0 = tongNghe(o, t); box(ctx, lx, y + 76, lw, 190, mac, mac ? V.col : null); aoIc(ctx, t, cp + 1, lx + 8, y + 84, 112); ui.buttons.push({ x: lx + 4, y: y + 80, w: 116, h: 120, onClick: () => { ui.buonCap = 1; } }); txt(ctx, 'xem 3 cấp', lx + 64, y + 201, 11.5, '#9fd0ff', { align: 'center' });
  txt(ctx, N6.ao[cp], lx + 126, y + 104, 18, V.col, { bold: true, max: 192 }); txt(ctx, `Giáp cấp ${cp + 1}/3 · ${N6.cap[cp]}`, lx + 126, y + 125, 13.5, INK, { max: 192 }); txt(ctx, noiCS(t, cp + 1), lx + 126, y + 146, 13.5, '#9fe68a', { bold: true, max: 192 }); gbar(ctx, lx + 126, y + 156, 188, 9, m1 ? (d0 - MOC[cp]) / (m1 - MOC[cp]) : 1, V.col, '#4a3a20'); txt(ctx, m1 ? `${gonBac(d0)} / ${gonBac(m1)} ${TONG[t]}` : `${gonBac(d0)} ${TONG[t]} · cấp cao nhất`, lx + 126, y + 181, 12.5, DIM, { max: 192 }); if (cp) txt(ctx, `${{ thuong: 'Giá bán', cuop: 'Giá Hắc Thị', hiep: 'Tiền thưởng' }[t]} +${Math.round(BACP[t] * cp * 100)}%`, lx + 126, y + 199, 12.5, '#ffd76a', { max: 192 });
  button(ctx, mac ? `Đang mặc áo ${V.n} · cởi ra` : !duocDoi(game, t) ? `▶ Tới chỗ đổi áo ${V.n}` : b.ao[t] ? `Mặc áo ${V.n}` : `Đổi áo ${V.n} · ${GIA} Chiến công`, lx + 14, y + 212, lw - 28, 44, () => doiVai(game, t), { size: 14, primary: !mac });
  box(ctx, lx, y + 276, lw, 360); txt(ctx, 'Giá và kho giờ này', lx + 16, y + 303, 16.5, GOLD, { bold: true }); txt(ctx, coVe(o) ? `${coVe(o)} vé: bán gấp đôi` : `hàng mới sau ${conLai()}`, lx + lw - 14, y + 303, 12.5, coVe(o) ? '#9fe68a' : DIM, { align: 'right', bold: !!coVe(o) });
  KH.forEach((k, i) => { const q = HANG[k], ry = y + 316 + i * 104, g = giaBan(k), tb = (q.ban[0] + q.ban[1]) / 2, up = g >= tb, con = khoCon(o, k), chon = (b.den || 'kim') === k && t === 'thuong'; box(ctx, lx + 10, ry, lw - 20, 96, chon, chon ? q.col : 'rgba(217,181,106,0.25)'); cell(ctx, 'olu_buon', 4, 3, q.ic, lx + 44, ry + 42, 54); txt(ctx, q.xa, lx + 44, ry + 86, 13, q.col, { align: 'center', bold: true }); txt(ctx, q.n, lx + 82, ry + 25, 16.5, q.col, { bold: true }); txt(ctx, tenMap(q.noi), lx + 82, ry + 45, 12.5, INK, { max: 130 }); txt(ctx, `mua ${fmt(q.mua)}`, lx + 82, ry + 65, 13, DIM); txt(ctx, con ? `còn ${con}/${q.kho} viên` : 'hết hàng', lx + 82, ry + 85, 13, con > 10 ? '#9fe68a' : con ? '#ffd76a' : '#ff9a7a', { bold: true }); txt(ctx, den ? 'Hắc Thị' : 'Thương Hội', lx + lw - 22, ry + 25, 12, DIM, { align: 'right' }); txt(ctx, `${fmt(den ? g * 0.45 : g)} ${up ? '▲' : '▼'}`, lx + lw - 22, ry + 47, 16, up ? '#9fe68a' : '#ffb08a', { align: 'right', bold: true }); if (t === 'thuong') { ui.buttons.push({ x: lx + 10, y: ry, w: lw - 20, h: 96, onClick: () => { b.den = k; if (!mac) toast('Mặc áo Thương Nhân trước đã.', false); else if (!quen) diToi(game, q.noi, 'ol_ngoc'); } }); txt(ctx, quen ? (chon ? '◆ Đang chọn' : 'Chọn nơi mua') : '▶ Tới mua', lx + lw - 22, ry + 82, 13, '#ffe28a', { align: 'right', bold: true }); } });
  // cột phải: thú thồ
  const rx = lx + lw + 18, rw = w - lw - 66, cw = (rw - 24) / 3, gan = ganBan(game), K = thuKeo(o), toiBan = () => quen ? toast(den ? 'Thú thồ bán ở Hắc Thị (U Hồn Sơn Đạo). Tới tận nơi rồi mua.' : 'Thú thồ bán ở Thương Hội (Thiên Kiếm Sơn Thành). Tới tận nơi rồi mua.', false) : diToi(game, den ? DEN : HOI, den ? 'ol_hacthi' : 'ol_thuong'); KT.forEach((k, i) => { const T = THU[k], cx = rx + i * (cw + 12), cy = y + 76, on = c && c.k === k, n = K(k), im = den ? toNau(k) : art('olu_thu_' + k); box(ctx, cx, cy, cw, 248, on, on ? '#ffe28a' : null); if (im) { const f = Math.floor(now() / 190 + i) % 4, z = [0.72, 0.84, 0.86][i]; ctx.save(); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, f * CW, 2 * CH, CW, CH, cx + cw / 2 - CW * z / 2, cy + 136 - CH * z, CW * z, CH * z); ctx.restore(); }
    txt(ctx, T.n, cx + 14, cy + 158, 18, '#ffe9b0', { bold: true }); txt(ctx, `đang có ${n}`, cx + cw - 14, cy + 158, 14.5, n ? '#9fe68a' : DIM, { align: 'right', bold: true }); txt(ctx, `Chở ${T.so} viên · đi ${['nhanh nhất', 'vừa', 'chậm nhất'][i]} · sống 30 phút`, cx + 14, cy + 179, 13, INK, { max: cw - 28 }); const bw = (cw - 24 - 18) / 4, mua = (n1, j) => button(ctx, `Mua ${n1}`, cx + 12 + j * (bw + 6), cy + 192, bw, 40, () => gan ? muaThu(game, k, n1) : toiBan(), { size: 12 });
    mua(1, 0); mua(10, 1); mua(99, 2); button(ctx, c ? 'Bỏ thú' : 'Dùng', cx + 12 + 3 * (bw + 6), cy + 192, bw, 40, () => dungThu(game, k), { size: 12.5, primary: !c && n > 0 }); txt(ctx, `99 con · ${fmt(T.gia)} bạc`, cx + 14, cy + 24, 14, '#ffd76a', { bold: true, stroke: 4 }); });
  // tuyến đường
  const ty = y + 334; box(ctx, rx, ty, rw, 118); txt(ctx, 'Tuyến buôn duy nhất', rx + 16, ty + 25, 15.5, GOLD, { bold: true }); { const x0 = rx + 68, x1 = rx + rw - 68, st = (x1 - x0) / 8, ly = ty + 62; ctx.strokeStyle = 'rgba(217,181,106,0.7)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0, ly); ctx.lineTo(x1, ly); ctx.stroke(); ctx.strokeStyle = 'rgba(190,140,255,0.7)'; ctx.setLineDash([7, 6]); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0 + st * 4, ly); ctx.lineTo(x0 + st * 4 + 30, ly - 34); ctx.lineTo(x0 + st * 5, ly - 34); ctx.stroke(); ctx.setLineDash([]);
    DAY.forEach((s, i) => { const px = x0 + i * st, k = banGi(s), day1 = game.scene.id === s, sf = OL_SAFE[s]; ctx.fillStyle = day1 ? '#9fe68a' : sf ? '#ffd76a' : '#a08a62'; ctx.strokeStyle = '#1c1008'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px, ly, k || !i ? 9 : 6, 0, 7); ctx.fill(); ctx.stroke(); if (k) cell(ctx, 'olu_buon', 4, 3, HANG[k].ic, px, ly - 20, 28); else if (!i) cell(ctx, 'olu_buon', 4, 3, 10, px, ly - 21, 30); txt(ctx, tenMap(s), px, ly + 24 + (i % 2) * 16, 11.5, day1 ? '#9fe68a' : k || !i ? '#ffe9b0' : DIM, { align: 'center', bold: !!k || !i, max: st * 1.75 }); if (s !== HOI || t !== 'cuop') ui.buttons.push({ x: px - st / 2, y: ly - 34, w: st, h: 82, onClick: () => { if (!vai) return toast('Mặc áo nghề trước đã.', false); diToi(game, s, !i ? 'ol_thuong' : k ? 'ol_ngoc' : null); } }); });
    const qx = x0 + st * 5 + 12; cell(ctx, 'olu_buon', 4, 3, 4, qx + 6, ly - 35, 30); txt(ctx, `Hắc Thị · ${tenMap(DEN)}`, qx + 26, ly - 30, 12.5, '#d9a8ff', { bold: true, max: 190 }); ui.buttons.push({ x: qx - 12, y: ly - 54, w: 210, h: 36, onClick: () => { if (!vai) return toast('Mặc áo nghề trước đã.', false); diToi(game, DEN, 'ol_hacthi'); } }); }
  // chuyến đang đi, hoặc cách làm
  const cy = y + 462; box(ctx, rx, cy, rw, 174, !!c); if (c) {
    const n = tong(c), R = giaTri(o, c), Q = viec(game), o1 = n && ganNpc(game, c.v === 'cuop' ? 'ol_hacthi' : 'ol_thuong') && thuGan(game); cell(ctx, 'olu_thule', 3, 2, THU[c.k].ic + (c.v === 'cuop' ? 3 : 0), rx + 56, cy + 66, 92); txt(ctx, `Đang dắt ${THU[c.k].n}`, rx + 116, cy + 32, 18, '#ffe28a', { bold: true }); txt(ctx, `chịu được ${Math.ceil(C.a.hp)} đòn nữa · còn sống ${phut(conSong(c))}`, rx + rw - 18, cy + 32, 14, C.a.hp < 50 || conSong(c) < 120 ? '#ff9a7a' : INK, { align: 'right' }); KH.forEach((k, i) => { const m = dem(c, k), la = dem(c, k, false), qx = rx + 116 + i * 170; ctx.globalAlpha = m ? 1 : 0.35; cell(ctx, 'olu_buon', 4, 3, HANG[k].ic, qx + 20, cy + 68, 42); txt(ctx, `×${m}`, qx + 46, cy + 75, 19, HANG[k].col, { bold: true }); ctx.globalAlpha = 1; if (la && c.v !== 'cuop') txt(ctx, `${la} viên của người khác`, qx + 46, cy + 91, 11, '#ffb08a', { max: 118 }); });
    txt(ctx, `${n}/${THU[c.k].so} viên ngọc${n ? ` · bán được ${fmt(R.v)} bạc${R.ve ? ' (đã gấp đôi nhờ vé)' : ''}${von(c) ? `, vốn ${fmt(von(c))}` : ''}${TIEU.size ? ` · chia Bảo Tiêu ${CHIA * 100}%` : ''}` : ''}`, rx + 116, cy + 114, 14.5, INK, { max: rw - 136 }); if (o1 || (Q.sid && (Q.khu || Q.at || !quenDuong(o, c.v)))) button(ctx, o1 ? `Bán tất cả hàng · ${fmt(R.v)} bạc` : `▶ ${Q.s}`, rx + 18, cy + 124, 460, 42, () => o1 ? banHang(game) : Q.khu ? setKhu(game, Q.khu) : diToi(game, Q.sid, Q.npc, Q.at), { size: 15.5, primary: true }); else txt(ctx, Q.s, rx + 18, cy + 150, 15, '#ffd0a0', { bold: true, max: 460 }); button(ctx, CATT > now() ? 'Bấm lại lần nữa' : n ? 'Đổi con thú khác' : 'Bỏ thú', rx + rw - 178, cy + 124, 160, 42, () => { catThu(game); if (!C) ui.panel = null; }, { size: 14 });
  } else { const L = { thuong: [`Gọi một con thú, tới Ngọc Thương mua ngọc rồi dắt về Thương Hội ở Thiên Kiếm Sơn Thành. Càng xa càng lời. Dọc đường có nhân bản mặc áo Cướp nhào ra đánh cả ngươi lẫn thú.`, `Thú không hồi máu: dùng lần nữa thì nó biến mất, hàng nằm dưới đất; dùng thêm lần nữa thì con mới hiện ra, hàng tự hút lên lưng.`, `Hàng rơi: ${GIU} giây đầu của ngươi, ${CUOP - GIU} giây sau của cướp, rồi thành vô chủ, ai có thú cũng nhặt được.`], cuop: [`Gọi một con thú, đứng trên tuyến buôn chờ ${coBot6() ? 'đoàn buôn' : 'Thương Nhân dắt hàng đi qua'}. Cứ đánh thẳng con thú, khỏi cần hạ người: ${DON} đòn là gục (nút Nhắm đổi thú hay người).`, `Hàng rơi phải chờ ${GIU} giây mới tới lượt ngươi, thú của ngươi đứng gần là tự hút lên lưng. Sau ${CUOP} giây thành hàng vô chủ, đông người thì bốc thăm.`, 'Dắt hàng tới Hắc Thị ở U Hồn Sơn Đạo. Thương Nhân và Bảo Tiêu đánh lại thú của ngươi y như vậy.'], hiep: [`Đi cạnh thú hàng của Thương Nhân rồi bấm Xin áp tiêu. Họ đồng ý thì lúc bán ngươi được chia ${CHIA * 100}% số tiền.`, `Đánh nhân bản và kẻ mặc áo Cướp bám theo thú. Ngươi đánh thì chúng quay sang ngươi, thú được nhẹ đòn.`, coBot6() ? `Không có ai thì đứng trên tuyến buôn, đoàn buôn máy sẽ đi qua, giữ họ tới cổng cũng được ${CHIA * 100}% giá hàng.` : 'Giành lại hàng của người khác từ tay cướp rồi đem về Thương Hội bán được 20% giá.'] }[t]; let yy = cy + 34; L.forEach((s, i) => { ctx.fillStyle = V.col; ctx.beginPath(); ctx.arc(rx + 30, yy - 5, 13, 0, 7); ctx.fill(); txt(ctx, String(i + 1), rx + 30, yy, 15, '#241505', { align: 'center', bold: true, flat: 1 }); yy += gap(ctx, s, rx + 54, yy, rw - 78, 14.5, 19, INK) * 19 + 12; }); }
  if (ui.buonCap) capGiap(ctx, o, b, t, x + w / 2 - 400, y + 110);
}
// ba cấp giáp của một nghề
function capGiap(ctx, o, b, t, x, y) {
  const w = 800, h = 440, N6 = NGHE[t], cp = capAo(o, t); ui.buttons = []; ui.buttons.push({ x: 0, y: 0, w: W, h: H, onClick: () => { ui.buonCap = 0; } }); ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.99, col: N6.col }); txt(ctx, `Ba cấp giáp ${N6.n}`, x + w / 2, y + 42, 24, '#ffe28a', { align: 'center', bold: true });
  for (let i = 0; i < 3; i++) { const cx = x + 22 + i * 256, on = cp === i + 1, co = cp >= i + 1; box(ctx, cx, y + 62, 244, 316, on, on ? N6.col : null); ctx.save(); ctx.globalAlpha = co ? 1 : 0.72; aoIc(ctx, t, i + 1, cx + 32, y + 70, 180); ctx.restore(); txt(ctx, N6.ao[i], cx + 122, y + 276, 19, N6.col, { align: 'center', bold: true, max: 230 }); txt(ctx, `Cấp ${i + 1} · ${N6.cap[i]}`, cx + 122, y + 299, 14.5, INK, { align: 'center' }); txt(ctx, noiCS(t, i + 1), cx + 122, y + 324, 14.5, '#9fe68a', { align: 'center', bold: true, max: 230 }); txt(ctx, on ? 'Cấp hiện tại' : co ? 'Đã qua' : `Cần ${gonBac(MOC[i])} ${TONG[t]}`, cx + 122, y + 352, 14, on ? '#ffd76a' : DIM, { align: 'center' }); }
  txt(ctx, `Đang có ${gonBac(tongNghe(o, t))} ${TONG[t]}. Cởi áo ra tổng này vẫn giữ.`, x + w / 2, y + 412, 14.5, INK, { align: 'center', max: w - 40 });
}

// ---------- BẢNG MUA NGỌC THÔ: bày như rương đồ, trái là kho của Ngọc Thương, phải là lưng thú ----------
let muaT = 0;
function muaNgoc(game, k, n) {
  const o = game.state.ol, b = ST(o), q = HANG[k], c = C && C.s; if (now() < muaT) return; muaT = now() + 140; const m = Math.min(n, khoCon(o, k), c ? cho(c) : 0, Math.floor(o.gold / q.mua)); if (m <= 0) return; const dau = !tong(c);
  o.gold -= q.mua * m; muaCua(b)[k] += m; gop(c.L, k, 'ta', m); if (NET.ph) NET.ph.inf = ''; bus.emit('sfx', 'tien_thach'); if (dau) { C.tt = 0; C.cw = rand(...NB.gian) * 0.7; } save(game.state);
}
const oTrong = (ctx, x, y, s) => { ctx.fillStyle = 'rgba(255,255,255,0.045)'; ctx.beginPath(); ctx.roundRect(x, y, s, s, 7); ctx.fill(); ctx.strokeStyle = 'rgba(217,181,106,0.16)'; ctx.lineWidth = 1; ctx.stroke(); };
const oNgoc = (ctx, x, y, s, k, n) => { ctx.fillStyle = 'rgba(30,20,12,0.9)'; ctx.beginPath(); ctx.roundRect(x, y, s, s, 7); ctx.fill(); ctx.strokeStyle = HANG[k].col; ctx.lineWidth = 1.6; ctx.globalAlpha = 0.75; ctx.stroke(); ctx.globalAlpha = 1; cell(ctx, 'olu_buon', 4, 3, HANG[k].ic, x + s / 2, y + s / 2 - 2, s * 0.84); if (n) txt(ctx, `${n}`, x + s - 6, y + s - 6, 14.5, '#fff', { align: 'right', bold: true, stroke: 4 }); };
export function drawMuaNgoc(ctx, game) {
  const sid = game.scene.id, k = banGi(sid), o = game.state.ol, q = HANG[k], w = 940, h = 566, x = W / 2 - w / 2, y = H / 2 - h / 2; if (!q) { ui.panel = null; return; } const c = C && C.s, v = vaiCua(o), con = khoCon(o, k), gan = !!c && thuGan(game), ok = c && c.v === 'thuong' && gan, ban = giaBan(k);
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.98, col: q.col }); cell(ctx, 'olu_icmoi', 4, 4, 8, x + 44, y + 38, 48); txt(ctx, 'Kho của Ngọc Thương', x + 76, y + 46, 24, GOLD, { bold: true }); txt(ctx, `${tenMap(sid)} · bấm vào ngọc để mua một viên`, x + 342, y + 45, 14, DIM, { max: 470 }); button(ctx, '✕', x + w - 54, y + 16, 38, 36, () => { ui.panel = null; }, { size: 15 });
  // trái: ngọc đang bày bán, mỗi ô một chồng
  const S = 66, GAP = 7, cols = 6, lx = x + 24, ty = y + 104, ly = !v || v === 'cuop' ? 'Mặc áo Thương Nhân mới mua được.' : v === 'hiep' ? 'Bảo Tiêu không buôn hàng, hãy áp tiêu cho Thương Nhân.' : !c ? 'Gọi một con thú trước đã.' : !ok ? 'Dắt thú tới bên cạnh đã.' : cho(c) <= 0 ? 'Thú chở đầy rồi, dắt về bán thôi.' : !con ? 'Giờ này hết hàng, đợi đợt sau hoặc tới nơi khác.' : o.gold < q.mua ? 'Không đủ bạc.' : '', mua = n => ly ? toast(ly, false) : muaNgoc(game, k, n);
  txt(ctx, `${q.n}`, lx, y + 92, 18, q.col, { bold: true }); txt(ctx, con ? `còn ${con}/${q.kho} viên` : `hết hàng, ${conLai()} nữa có đợt mới`, lx + cols * (S + GAP) - GAP, y + 92, 14.5, con > 10 ? '#9fe68a' : con ? '#ffd76a' : '#ff9a7a', { align: 'right', bold: true });
  for (let i = 0; i < cols * 4; i++) { const ox = lx + (i % cols) * (S + GAP), oy = ty + Math.floor(i / cols) * (S + GAP), n = clamp(con - i * q.o, 0, q.o); if (!n) { oTrong(ctx, ox, oy, S); continue; } oNgoc(ctx, ox, oy, S, k, n); ui.buttons.push({ x: ox, y: oy, w: S, h: S, onClick: () => mua(1) }); }
  // phải: lưng thú, mỗi ô một viên
  const s2 = 54, g2 = 6, c2 = 7, rx = x + w - 24 - (c2 * (s2 + g2) - g2), so1 = c ? THU[c.k].so : 0; txt(ctx, c ? `Lưng ${THU[c.k].n}` : 'Lưng thú', rx, y + 92, 18, '#ffe28a', { bold: true }); if (c) txt(ctx, `${tong(c)}/${so1} viên`, rx + c2 * (s2 + g2) - g2, y + 92, 14.5, cho(c) ? INK : '#ffb08a', { align: 'right', bold: true });
  if (c) { const L = c.L.flatMap(z => Array.from({ length: z.n }, () => z)); for (let i = 0; i < so1; i++) { const ox = rx + (i % c2) * (s2 + g2), oy = ty + Math.floor(i / c2) * (s2 + g2), z = L[i]; if (!z) { oTrong(ctx, ox, oy, s2); continue; } oNgoc(ctx, ox, oy, s2, z.k, 0); if (z.g !== 'ta') txt(ctx, '20%', ox + s2 - 4, oy + s2 - 5, 11, '#ffb08a', { align: 'right', bold: true, stroke: 3 }); } }
  else { box(ctx, rx, ty, c2 * (s2 + g2) - g2, 170); const kk = v === 'thuong' ? thuKe(o) : ''; txt(ctx, kk ? 'Chưa dắt thú nào' : v === 'thuong' ? 'Hành trang không có thú, mua ở Bảng đi buôn' : 'Chưa mặc áo Thương Nhân', rx + 207, ty + 62, 15.5, INK, { align: 'center', max: 390 }); if (kk) button(ctx, `Gọi ${THU[kk].n} · còn ${thuKeo(o)(kk)} con`, rx + 77, ty + 88, 260, 46, () => { dungThu(game, kk); ui.panel = 'olbuonm'; }, { size: 15, primary: true }); else button(ctx, v === 'thuong' ? 'Mở bảng đi buôn' : 'Đổi áo Thương Nhân', rx + 77, ty + 88, 260, 46, () => { if (v === 'thuong') { ui.buonTab = 'thuong'; ui.panel = 'olbuon'; } else doiVai(game, 'thuong'); }, { size: 15, primary: true }); }
  // giá và nút mua
  const by = y + h - 158; box(ctx, x + 24, by, w - 48, 58, false, 'rgba(217,181,106,0.3)'); [['Giá mua', fmt(q.mua), '#ffd76a'], ['Thương Hội thu', `${fmt(ban)} ${ban >= (q.ban[0] + q.ban[1]) / 2 ? '▲' : '▼'}`, '#9fe68a'], ['Lời mỗi viên', fmt(ban - q.mua), '#9fe68a'], ['Bạc đang có', fmt(o.gold), INK], ['Vé đi buôn', coVe(o) ? `${coVe(o)} vé · bán gấp đôi` : 'không có', coVe(o) ? '#ffe28a' : DIM]].forEach(([a, s, col], i) => { const px = x + 24 + (w - 48) * (i + 0.5) / 5; txt(ctx, a, px, by + 23, 13, DIM, { align: 'center' }); txt(ctx, s, px, by + 46, 16, col, { align: 'center', bold: true, max: 168 }); });
  if (ly) txt(ctx, ly, x + 28, y + h - 76, 14.5, '#ffb890', { bold: true, max: w - 60 }); else txt(ctx, 'Mọi người chung một kho, ai nhanh thì được.', x + 28, y + h - 76, 14, DIM, { max: w - 60 }); const day = ok ? Math.min(cho(c), con, Math.floor(o.gold / q.mua)) : 0;
  button(ctx, 'Bảng đi buôn', x + 24, y + h - 62, 170, 46, () => { ui.buonTab = 'thuong'; ui.panel = 'olbuon'; }, { size: 15 }); button(ctx, `Mua 1 · ${fmt(q.mua)}`, x + 208, y + h - 62, 210, 46, () => mua(1), { size: 15.5, primary: !ly }); button(ctx, `Mua 5 · ${fmt(q.mua * 5)}`, x + 430, y + h - 62, 220, 46, () => mua(5), { size: 15.5, primary: !ly }); button(ctx, day ? `Mua đầy ${day} viên · ${fmt(q.mua * day)}` : 'Mua đầy thú', x + 662, y + h - 62, w - 686, 46, () => mua(99), { size: 14.5, primary: !ly });
}
themNpc('ol_thuong', 'Thương Hội Chủ · thu mua ngọc', 'thuong', [[HOI, ...P_HOI]], 'Ngọc nơi xa đem về đây mới có giá. Dắt thú tới rồi thì bán đi, còn chưa có thú thì mua vài con.', [['Bán tất cả hàng đang chở', g => banHang(g)], ['Mua thú thồ, xem giá', () => { ui.buonTab = 'thuong'; ui.panel = 'olbuon'; }], ['Áo Thương Nhân: đổi hoặc cởi', g => doiVai(g, 'thuong')]]);
themNpc('ol_ngoc', 'Ngọc Thương · bán ngọc thô', 'ngoc', Object.entries(NOI).map(([s, p]) => [s, ...p]), 'Mỗi giờ chỉ đào được chừng này, ai nhanh thì được. Muốn đi buôn thì đổi áo Thương Nhân ngay ở đây.', [['Xem kho ngọc, mua ngọc', () => { ui.panel = 'olbuonm'; }], ['Áo Thương Nhân: đổi hoặc cởi', g => doiVai(g, 'thuong')], ['Mua thú thồ, xem giá', () => { ui.buonTab = 'thuong'; ui.panel = 'olbuon'; }]]);
themNpc('ol_hacthi', 'Hắc Thị Chủ · mua hàng cướp', 'hacthi', [[DEN, ...P_DEN]], 'Hàng từ đâu tới, ta không hỏi. Giá thấp hơn ngoài sáng, đổi lại ta không nhớ mặt ai.', [['Bán hàng cướp được', g => banHang(g)], ['Áo Cướp: đổi hoặc cởi', g => doiVai(g, 'cuop')], ['Mua thú thồ, xem giá', () => { ui.buonTab = 'cuop'; ui.panel = 'olbuon'; }]]);
themNpc('ol_tieuc', 'Tổng Tiêu Đầu · Tiêu Cục', 'tieu', Object.entries(P_TIEU).map(([s, p]) => [s, ...p]), 'Đường buôn lắm cướp, thương nhân nào cũng cần người đi cùng. Mặc áo Tiêu Cục vào, giữ được chuyến hàng thì chia hai phần mười.', [['Áo Bảo Tiêu: đổi hoặc cởi', g => doiVai(g, 'hiep')], ['Xem cách áp tiêu', () => { ui.buonTab = 'hiep'; ui.panel = 'olbuon'; }]]);
KIN.__olBuon = { C: () => C, D: () => D, BAO: () => BAO, SOT, NGDI: () => NGDI, RX, TIEU, HD: () => HD, xinTieu, dung, dungThu, catThu, muaThu, muaNgoc, banHang, ST, dotCuop, roi, hetHan, NOI, P_HOI, P_DEN, P_TIEU, khoCon, giaTri, giaThu, duongCua, doiVai, duocDoi, nhatDuoc, tuoi: () => { dw = 0; nw = 0; if (C) C.cw = 0; } };
