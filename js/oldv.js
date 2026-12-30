// ============================================================
// DANH VỌNG (chính đạo) · SÁT NGHIỆP (ma đạo) — bản Online
//  · Chính đạo hạ ma tu ở Vô Luật Thành, làm nhiệm vụ giang hồ, nhận lệnh truy nã thì được Danh vọng.
//    Đủ 100 danh vọng mới được ra tay trước với ma tu. Bậc danh vọng cao: đỡ đòn của ma tu tốt hơn, thưởng nhiệm vụ ngày nhiều hơn.
//  · Ma đạo hạ chính phái thì tăng Sát nghiệp. Sát nghiệp ĐANG CÓ càng cao: kinh nghiệm, bạc, tỉ lệ rơi đồ, sát thương càng lớn.
//  · Cả hai loại điểm đổi được vật phẩm (tiêu điểm thì bậc tụt theo). Bảng vàng và danh hiệu Đệ Nhất tính theo TỔNG đã tích lũy, tiêu không mất hạng.
//  · Đồ độc quyền: Hạo Nhiên (chính), Huyết Sát (ma) — nhẫn, dây chuyền, ngọc bội; mang 2 món và 3 món có hiệu ứng bộ.
//    Bộ pháp Kim Liên / Huyết Liên: bước chân nở hoa sen.
// ============================================================
import { OL_BOT } from './olcfg.js?v=655139';
import { bus, gfx } from './core.js?v=655139';
import { note, toast } from './ui.js?v=655139';
import { addText, addFx } from './combat.js?v=655139';
import './quest.js?v=655139';
import { art } from './olart.js?v=655139';
import { HX } from './olx.js?v=655139';
import { olBranch, OL_BRLV } from './oldata.js?v=655139';

globalThis.__olBoDao = null;
const G = () => globalThis.__tldGame, now = () => performance.now();
export const DV_ATK = 100;   // danh vọng cần có để chính đạo ra tay trước với ma tu
// ---------- trạng thái ----------
// o.gh: { p: { n: đang có, t: tổng tích lũy }, m: { n, t }, cn: cừu nhân, lenh: lệnh treo của mình, hd: lệnh truy nã đã nhận, dau: giá đầu của mình, day: lượt trong ngày, buoc: bộ pháp }
export function ghOf(o) { const g = o.gh || (o.gh = {}); g.p = g.p || { n: 0, t: 0 }; g.m = g.m || { n: 0, t: 0 }; g.cn = g.cn || []; g.lenh = g.lenh || []; g.buoc = g.buoc || { own: {}, on: 1 }; const d = new Date().toLocaleDateString('en-CA'); if (!g.day || g.day.d !== d) g.day = { d }; return g; }
export const daoCua = o => o && o.lv >= OL_BRLV ? olBranch(o) : null;   // dưới cấp 10 chưa có đạo
export const PT_NAME = { p: 'Danh vọng', m: 'Sát nghiệp' }, PT_COL = { p: '#ffe28a', m: '#ff7a6a' }, DAO_NAME = { p: 'Chính Đạo', m: 'Ma Đạo' };
export const diem = (o, br = daoCua(o)) => br ? ghOf(o)[br].n : 0, tong = (o, br = daoCua(o)) => br ? ghOf(o)[br].t : 0;
// bậc: [điểm, tên, thưởng]
export const BAC_P = [[0, 'Vô Danh', { ch: 0, q: 0 }], [100, 'Hiệp Nghĩa', { ch: 0.03, q: 0.1 }], [300, 'Danh Môn', { ch: 0.05, q: 0.2 }], [800, 'Chính Khí', { ch: 0.08, q: 0.3 }], [2000, 'Đại Hiệp', { ch: 0.11, q: 0.4 }], [5000, 'Tông Sư', { ch: 0.14, q: 0.55 }], [12000, 'Minh Chủ', { ch: 0.18, q: 0.7 }]];
export const BAC_M = [[0, 'Sơ Nhập Ma', { x: 0, g: 0, d: 0, k: 0 }], [100, 'Nhiễm Huyết', { x: 0.1, g: 0.1, d: 0.08, k: 0.02 }], [300, 'Sát Khí', { x: 0.2, g: 0.2, d: 0.15, k: 0.04 }], [800, 'Đồ Tể', { x: 0.32, g: 0.32, d: 0.25, k: 0.06 }], [2000, 'Huyết Ma', { x: 0.45, g: 0.45, d: 0.35, k: 0.08 }], [5000, 'Tu La', { x: 0.6, g: 0.6, d: 0.48, k: 0.11 }], [12000, 'Cửu U Ma Tôn', { x: 0.8, g: 0.8, d: 0.65, k: 0.15 }]];
export const bacCua = br => br === 'm' ? BAC_M : BAC_P;
export function bac(o, br = daoCua(o)) { const L = bacCua(br), n = diem(o, br); let i = 0; while (i < L.length - 1 && n >= L[i + 1][0]) i++; return { i, n, name: L[i][1], b: L[i][2], next: L[i + 1] || null, from: L[i][0] }; }
const pc = v => Math.round(v * 100) + '%';
export const bacText = (br, b) => br === 'm' ? (b.x ? `kinh nghiệm, bạc +${pc(b.x)} · rơi đồ +${pc(b.d)} · sát thương +${pc(b.k)}` : 'chưa có gì') : b.ch ? `đòn của ma tu −${pc(b.ch)} · thưởng nhiệm vụ ngày +${pc(b.q)}` : 'chưa được ra tay trước với ma tu';

// ---------- cộng, trừ điểm ----------
export function addDiem(o, n, why, quiet) {
  const br = daoCua(o); if (!br || !n) return 0; if (n > 0 && globalThis.__olDiemX) n *= globalThis.__olDiemX(o); if (n > 0 && globalThis.__olThuDong) { const t = globalThis.__olThuDong(o); if (t && t.k === 'danh') n *= 1 + t.v; } n = Math.round(n); const q = ghOf(o)[br], a = bac(o, br).i; q.n = Math.max(0, q.n + n); if (n > 0) q.t += n; const b = bac(o, br);
  if (!quiet) note(`${n > 0 ? '+' : ''}${n} ${PT_NAME[br].toLowerCase()}${why ? ' · ' + why : ''}`, br === 'm' ? [255, 120, 100] : [255, 226, 138]);
  if (b.i > a) { toast(`${PT_NAME[br]} lên bậc ${b.name}: ${bacText(br, b.b)}`, true); bus.emit('sfx', 'hoc_chieu'); } return n;
}
export function tieuDiem(o, n) { const br = daoCua(o); if (!br) return false; const q = ghOf(o)[br]; if (q.n < n) return false; q.n -= n; return true; }

// ---------- ảnh hưởng tới lối chơi ----------
// phòng thi đấu công bằng thì mọi thứ dưới đây không có tác dụng (olng.js pvpRoom gọi qua biến toàn cục để tránh nạp vòng)
const fair = g => { const D = g && g._inst; return !!(D && (D.kind === 'duel' || D.kind === 'vodai' || D.kind === 'tamma' || D.kind === 'thi' || D.kind === 'war' || D.kind === 'son' || D.kind === 'lien')); };
let MB = { o: null, t: -1e9, b: null };
export function snBonus(o) { if (daoCua(o) !== 'm') return null; const t = now(); if (MB.o !== o || t - MB.t > 400 || t < MB.t) MB = { o, t, b: bac(o, 'm').b }; return MB.b; }
export const vlExp = (e, o) => { const b = snBonus(o); return (e && e._vl ? 3 : 1) * (1 + (b ? b.x : 0)) * (globalThis.__olNpcExp ? globalThis.__olNpcExp(o) : 1); };
export const vlGold = (e, o) => { const b = snBonus(o); return (e && e._vl ? 3 : 1) * (1 + (b ? b.g : 0)); };
export const snLuck = o => { const b = snBonus(o); return b ? b.d : 0; };
// sát thương mình gây ra (Sát nghiệp; đánh người chỉ tính một nửa) · man: mục tiêu là người
export function dvDeal(game, man) {
  const o = game.state.ol; if (fair(game)) return 1; let k = 1; const b = snBonus(o); if (b) k += man ? b.k / 2 : b.k; const p = game.player; if (p && p._csT > now()) k += man ? 0.06 : 0.12; const D = dotOf(o, 'dmg'); if (D) k += man ? D / 2 : D; return k;
}
// sát thương ma tu đánh vào mình (Danh vọng), đan Chính Khí
export function dvTake(game, src) { const o = game.state.ol; if (fair(game)) return 1; let k = 1; if (daoCua(o) === 'p' && src && src.isHero && src.h && src.h.br === 'm') k -= bac(o, 'p').b.ch; const D = dotOf(o, 'red'); if (D) k -= D; return k; }
// ---------- đan của hai đạo: 30 phút ----------
export const DAN_DAO = { p: { name: 'Chính Khí Đan', red: 0.06, tx: 'giảm 6% sát thương nhận vào trong 30 phút', ic: 12 }, m: { name: 'Huyết Sát Đan', dmg: 0.06, tx: 'tăng 6% sát thương gây ra trong 30 phút', ic: 13 } };
function dotOf(o, k) { const d = o.gh && o.gh.dan; if (!d || d.end <= Date.now()) return 0; return (DAN_DAO[d.br] || {})[k] || 0; }
export function uongDan(game, br) { const o = game.state.ol, g = ghOf(o); g.dan = { br, end: Date.now() + 1800000 }; const D = DAN_DAO[br], p = game.player; if (p) { addFx('heal', p.x, p.y, {}); addText(p.x, p.y - 160, D.name, br === 'm' ? '#ff8a7a' : '#ffe28a', 18); } toast(`${D.name}: ${D.tx}`, true); }
export const danCon = o => { const d = o.gh && o.gh.dan; return d && d.end > Date.now() ? { D: DAN_DAO[d.br], left: d.end - Date.now() } : null; };

// ---------- ĐỒ ĐỘC QUYỀN ----------
// tên bộ, hiệu ứng 2 món · 3 món
export const BO_DAO = {
  p: { n: 'Hạo Nhiên', two: { red: 0.03, hp: 0.05 }, t2: 'giảm sát thương 3%, khí huyết 5%', t3: 'Hạo Nhiên Chính Khí: khí huyết xuống dưới 35% thì tự hiện hộ thuẫn bằng 20% khí huyết tối đa, 40 giây một lần', t3s: 'dưới 35% máu tự hiện hộ thuẫn 20% máu (40 giây/lần)', col: '#ffe28a' },
  m: { n: 'Huyết Sát', two: { atk: 0.05, crit: 3 }, t2: 'tấn công 5%, chí mạng 3%', t3: 'Huyết Sát Cuồng Nộ: hạ gục một kẻ thì sát thương +12% (với người +6%) trong 8 giây', t3s: 'hạ gục một kẻ thì sát thương +12% trong 8 giây', col: '#ff7a6a' } };
globalThis.__olBoDao = BO_DAO;
let SET3 = null, SETT = -1e9;
function du3(game) { const t = now(); if (t - SETT < 500 && t >= SETT) return SET3; SETT = t; const st = game.state, g = st.ol.gear, br = daoCua(st.ol); let n = 0; if (g && br) for (const k in g.on) { const it = g.bag.find(x => x.uid === g.on[k]); if (it && it.dao === br) n++; } return SET3 = n >= 3 ? br : null; }
// Hạo Nhiên Chính Khí: trả về sát thương còn lại sau khi hộ thuẫn đỡ
export function dvShield(game, p, n) {
  if (!p.isPlayer || fair(game)) return n; const t = now(); if (!(p._hnV > 0) && p.hp - n < p.maxHp * 0.35 && !(p._hnC > t) && du3(game) === 'p') { p._hnV = Math.round(p.maxHp * 0.2); p._hnC = t + 40000; p._hnE = t + 8000; addText(p.x, p.y - 178, 'Hạo Nhiên Chính Khí', '#ffe28a', 19); addFx('shock', p.x, p.y, { life: 0.6, R: 150, col: [255, 226, 130], world: true }); bus.emit('sfx', 'ding'); }
  if (p._hnV > 0) { if (t > p._hnE) p._hnV = 0; else { const k = Math.min(p._hnV, n); p._hnV -= k; n -= k; } } return n;
}
export function haGuc(game) { const p = game && game.player; if (!p || p.dead || fair(game) || du3(game) !== 'm') return; if (!(p._csT > now())) { addText(p.x, p.y - 176, 'Huyết Sát Cuồng Nộ', '#ff7a6a', 17); addFx('ring', p.x, p.y - 30, { color: '#ff5a4a', life: 0.5 }); } p._csT = now() + 8000; }
bus.on('enemy_dead', () => { const g = G(); if (g && g.state && g.state.online && g.state.ol) haGuc(g); });

// ---------- BẢNG VÀNG (đạo hữu máy mô phỏng, tăng dần theo ngày) ----------
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let XH = { k: '', p: null, m: null };
// names: hàm cho tên theo id (olbot.js nameOf) — truyền vào để không nạp vòng · đang nối server hoặc bot đã tắt: chỉ xếp người chơi thật (olbxh.js)
export function bangVang(o, br, nameOf) {
  const that = globalThis.__olVangThat ? globalThis.__olVangThat(o, br) : null; if (that) return that; if (!OL_BOT) return daoCua(o) === br ? [{ me: 1, n: o.nm || 'Ngươi', v: tong(o, br), cls: o.cls }] : [];
  const d = Math.floor(Date.now() / 864e5), k = d + ':' + (globalThis.__olBrOf ? 1 : 0); if (XH.k !== k) XH = { k, p: null, m: null };
  if (!XH[br]) { const L = [], f = globalThis.__olBrOf; for (let id = 101, n = 0; id < 400 && n < 30; id++) { if (f && f(id) !== br) continue; n++; const r = rng(id * 977 + 41), a = r(); L.push({ id, v: Math.round(120 + a * a * a * 2300 + n % 3 * 60 + Math.max(0, d - 20812) * (3 + 11 * r())) }); } XH[br] = L.sort((a, b) => b.v - a.v); }
  const L = XH[br].map(q => ({ ...q, n: q.n || (nameOf ? nameOf(q.id).n : ''), cls: nameOf ? nameOf(q.id).cls : null })); if (daoCua(o) === br) L.push({ me: 1, n: o.nm || 'Ngươi', v: tong(o, br), cls: o.cls }); return L.sort((a, b) => b.v - a.v || (a.me ? -1 : 1));
}
// đang đứng đầu bảng của đạo mình không? (danh hiệu Đệ Nhất)
export function deNhat(o, br) { if (daoCua(o) !== br) return false; const v = tong(o, br); if (v < 200) return false; if (!OL_BOT) return !!(globalThis.__olNhatThat && globalThis.__olNhatThat(o, br)); const L = bangVang(o, br); return !!(L[0] && L[0].me); }
export const dauBang = br => { const g = G(), o = g && g.state && g.state.ol; if (!o) return null; const L = bangVang(o, br); return L.find(q => !q.me) || null; };

// đạo hữu máy đang giữ danh hiệu Đệ Nhất (khi người chơi chưa vượt được)
globalThis.__olDeNhat = (id, br) => { const g = G(), o = g && g.state && g.state.ol; if (!o || !globalThis.__olBrOf || GD) return null; GD = 1; try { if (deNhat(o, br)) return null; const q = dauBang(br); return q && q.id === id ? (br === 'm' ? 'dnma' : 'dnchinh') : null; } finally { GD = 0; } };
let GD = 0;
// ---------- BỘ PHÁP: Kim Liên / Huyết Liên nở dưới chân ----------
const LS = []; let lx = 0, ly = 0, lt = 0, side = 1;
export const BUOC = { p: { name: 'Kim Liên Bộ', ic: 3, tx: 'mỗi bước chân nở một đóa sen vàng' }, m: { name: 'Huyết Liên Bộ', ic: 7, tx: 'mỗi bước chân nở một đóa huyết liên' },
  son: { name: 'Lôi Vân Bộ', tx: 'mỗi bước chân dậy một đám lôi vân', im: 'olu_buoc2', r: 0 }, lien: { name: 'Tinh Hà Bộ', tx: 'mỗi bước chân mở một dải tinh hà', im: 'olu_buoc2', r: 8 } };   // hai bộ sau đổi bằng Chiến công và Vạn Giới Lệnh (olwdiem.js)
export function buocTick(game, dt) {
  const p = game.player, o = game.state.ol, b = o && o.gh && o.gh.buoc; for (let i = LS.length - 1; i >= 0; i--) { LS[i].t += dt; if (LS[i].t > 1.05) LS.splice(i, 1); }
  if (!p || p.dead || p.hidden || !b || !b.on || !b.use || !b.own[b.use] || p._lift > 4 || o.mountOn || (globalThis.__olMucOn && globalThis.__olMucOn(o))) return; const d = Math.hypot(p.x - lx, p.y - ly); if (d > 400) { lx = p.x; ly = p.y; return; } lt += dt; if (d < 46 || lt < 0.13) return; const a = Math.atan2(p.y - ly, p.x - lx); side = -side; LS.push({ x: p.x - Math.sin(a) * 9 * side, y: p.y + 4 + Math.cos(a) * 5 * side, t: 0, k: b.use }); lx = p.x; ly = p.y; lt = 0; if (LS.length > (gfx.low ? 5 : 9)) LS.shift();
}
export function buocDraw(g) {
  if (!LS.length) return; g.save();
  for (const q of LS) { const B = BUOC[q.k], im = art(B.im || 'olu_buoc'); if (!im) continue; const w = im.width / 4, h = im.height / 4, f = Math.min(7.99, q.t / 1.05 * 8), i = Math.floor(f) + (B.r ?? (q.k === 'm' ? 8 : 0)), z = B.im ? 94 : 86; g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.95; g.drawImage(im, (i % 4) * w, (i >> 2) * h, w, h, q.x - z / 2, q.y - z * 0.6, z, z * h / w); if (!gfx.low) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35; g.drawImage(im, (i % 4) * w, (i >> 2) * h, w, h, q.x - z / 2, q.y - z * 0.6, z, z * h / w); } } g.restore();
}
globalThis.__olBuocGround = buocDraw;
// hào quang bộ độc quyền: hộ thuẫn Hạo Nhiên (hàng 1–2) và Huyết Sát Cuồng Nộ (hàng 3–4), tranh olu_daohq 4 × 4, tám khung lặp
export function boDraw(g, p) {
  const t = now(), hn = p._hnV > 0 && p._hnE > t, cs = p._csT > t; if (!hn && !cs) return; const im = art('olu_daohq'); if (!im) return; const w = im.width / 4, h = im.height / 4, lift = (p._thuUp || p._lift || 0) * 0.6;
  for (const m of [cs ? 1 : -1, hn ? 0 : -1]) { if (m < 0) continue; const left = ((m ? p._csT : p._hnE) - t) / 1000, a = Math.min(1, left * 2.2) * (m ? 0.9 : 0.85), i = Math.floor(t / 95) % 8 + m * 8, z = (m ? 196 : 190) * (p.scale || 0.85) / 0.85; g.save(); g.globalAlpha = a; g.drawImage(im, (i % 4) * w, (i >> 2) * h, w, h, p.x - z / 2, p.y + 16 - z - lift, z, z * h / w); g.restore(); }
}
HX.over.push(boDraw);
export const daoIcon = (ctx, i, x, y, s, a = 1) => { const im = art('olu_dao'); if (!im) return false; const w = im.width / 4; ctx.save(); ctx.globalAlpha *= a; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, (i % 4) * w, (i >> 2) * w, w, w, x, y, s, s); ctx.restore(); return true; };
