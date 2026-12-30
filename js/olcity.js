// Bản Online · lối Hiệp Sĩ Online:
// · KHU: mỗi bản đồ có Khu 1–6 (chỉ thấy người cùng khu). Khu 2 = Khu Tiên Thạch: 5 tiên thạch được 1 giờ (chỉ trừ giờ khi đang ở khu 2),
//   kinh nghiệm ×1.5, bạc ×1.8, đồ hiếm ×2 (boss không hưởng).
// · TIÊN THẠCH: đơn vị quý. Có được: xong cả bảng nhiệm vụ hàng ngày (+1/ngày) · nạp (chưa mở). Tiêu ở Kỳ Trân Các và Khu 2.
// · NPC CHỨC NĂNG: bảng chọn chức năng như Hiệp Sĩ Online (thợ rèn, thủ kho, sứ giả truyền tống, Kỳ Trân Các, ngự thú, bang hội, phó bản).
// · KHO ĐỒ (thủ kho) · THÁP TRUYỀN TỐNG (bảng đi các thành lớn) · XEM THÔNG TIN người chơi khác.
import { moThe, hangPhu } from './olthe.js?v=611239';
import { soLan, nutSoLan, muaPhan } from './olmua.js?v=611239';
import { W, H, bus, input, assets, gfx } from './core.js?v=611239';
import { addText, addFx, pfx, PFX } from './combat.js?v=611239';
import { ui, button, toast, note } from './ui.js?v=611239';
import { save } from './quest.js?v=611239';
import { atlases } from './entities.js?v=611239';
import { idlePose } from './sprites.js?v=611239';
import { lonVe } from './ollon.js?v=611239';
import { SCENES } from './data.js?v=611239';
import { OL_CLASSES, OL_ITEMS, OL_SAFE, OL_MAPS, OL_SECT, olHome, olTitle, olSkills } from './oldata.js?v=611239';
import { ogRecalc, laThem, OG_ALL, OG_SLOTS2, OG_SLOTS, OG_Q, ogState, ogIcon, ogName, ogLines, ogKind, ogMake, ogTierOfLv, ogBagMax, bagUpCost, BAG_UPS, ogWorn } from './olgear.js?v=611239';
import { askBox } from './olbao.js?v=611239';
import { askBag } from './olbag.js?v=611239';
import { giveGem, GEMS } from './olextra.js?v=611239';
import { panel, txt, GOLD, INK, DIM, rgb } from './olui.js?v=611239';
import { skImg, skTrim } from './olskfx.js?v=611239';
import { BK0, olBiKy } from './olsk2.js?v=611239';
import { cell, art } from './olart.js?v=611239';
import { ptSan, ptIcon, ptBang } from './olphap.js?v=611239';
import { allMats, matsOf, giveMat } from './olbreak.js?v=611239';
import { drawVk, dressOf, vkInfo, outfitCode } from './olvk.js?v=611239';
import { TB, titleByName, drawPlaque } from './oldanh.js?v=611239';
import { olStats } from './online.js?v=611239';
import { powerOf, teamToggle } from './olbot.js?v=611239';
import { duelStart, duelAsk } from './olinst.js?v=611239';
import { PB_MATS, pbmIcon, givePbm } from './olphapbao.js?v=611239';
import { teleOut, teleBusy } from './oltele.js?v=611239';
import { ngNpcFn } from './olngui.js?v=611239';
import { anOpen } from './olng.js?v=611239';
import { pillOf } from './olvital.js?v=611239';

const G = () => globalThis.__tldGame;
// ---------- BIỂU TƯỢNG CHIÊU (Gemini vẽ): ô 112px, hàng = hệ, cột 0-6 chiêu, 7-9 tâm pháp ----------
const IC_CL = ['tadiem', 'duchongnhan', 'tantamtu', 'tadaouan', 'nguykhisuong', 'covandao'];
function icImg() { return assets.img.ol_skicons || null; }
// art: chiêu dùng hiệu ứng bản gốc → biểu tượng là khung đẹp nhất của chính hiệu ứng đó
const ICONS = new Map();   // biểu tượng tròn vẽ sẵn: khoá = chiêu + cỡ + bị khoá
function bakeIcon(key, r, dim, paint) {
  let c = ICONS.get(key); if (c) return c;
  c = document.createElement('canvas'); c.width = c.height = Math.ceil(r * 2) + 4; const g = c.getContext('2d'); if (!g) return null;
  g.imageSmoothingQuality = 'high'; if (dim) g.filter = 'grayscale(0.8)';
  const m = c.width / 2; g.beginPath(); g.arc(m, m, r, 0, 7); g.clip(); paint(g, m);
  ICONS.set(key, c); return c; }
function putIcon(ctx, c, x, y, dim) { const a = ctx.globalAlpha; if (dim) ctx.globalAlpha = a * 0.42; ctx.drawImage(c, x - c.width / 2, y - c.width / 2); ctx.globalAlpha = a; return true; }
export function skIcon(ctx, cls, i, x, y, r, dim, art) {
  if (art && art.startsWith('pt:')) { const k = art.slice(3), c = ptSan(k) ? bakeIcon(`${art}|${r}|${dim ? 1 : 0}`, r, dim, (g, mid) => ptIcon(g, k, mid, r)) : null; return c ? putIcon(ctx, c, x, y, dim) : false; }   // pháp tướng: khuôn mặt của thần tượng theo trang phục đang mặc
  if (art && art.startsWith('x16_')) skImg(art.slice(4));   // gọi tải tờ ảnh nếu chưa có
  if (art) { const m = PFX[art], im2 = m && (assets.img['pfx/pfx_' + art + '_b'] || assets.img['pfx/pfx_' + art]);
    if (im2) { const c = bakeIcon(`${art}|${r}|${dim ? 1 : 0}`, r, dim, (g, mid) => {
        const f = m.ic ?? Math.min(m.n - 1, Math.floor(m.n * 0.42)), sx = (f % m.cols) * m.fw, sy = Math.floor(f / m.cols) * m.fh, k = (r * 2.3) / Math.max(m.fw, m.fh);
        g.fillStyle = '#0c0810'; g.fillRect(mid - r, mid - r, r * 2, r * 2); g.globalCompositeOperation = 'lighter'; g.drawImage(im2, sx, sy, m.fw, m.fh, mid - m.fw * k / 2, mid - m.fh * k / 2, m.fw * k, m.fh * k); });
      if (c) return putIcon(ctx, c, x, y, dim); } }
  const im = icImg(), row = IC_CL.indexOf(cls); if (!im || row < 0) return false;
  const c = bakeIcon(`${cls}${i}|${r}|${dim ? 1 : 0}`, r, dim, (g, mid) => g.drawImage(im, i * 112 + 4, row * 112 + 4, 104, 104, mid - r * 1.04, mid - r * 1.04, r * 2.08, r * 2.08));
  return c ? putIcon(ctx, c, x, y, dim) : false; }
// ảnh minh hoạ lớn: hiệu ứng chiêu chạy lặp trên nền tối
export function skArt(ctx, art, x, y, w, h, col) {
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.clip();
  const g = ctx.createRadialGradient(x + w / 2, y + h * 0.55, 10, x + w / 2, y + h / 2, w * 0.7); g.addColorStop(0, rgb(col, 0.35)); g.addColorStop(1, 'rgba(6,4,3,0.95)'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  if (art && art.startsWith('x16_')) skImg(art.slice(4)); if (art && art.startsWith('pt:')) ptBang(ctx, art.slice(3), x + w / 2, y + h - 8, h * 0.93);
  const m = PFX[art], im = assets.img['pfx/pfx_' + art + '_b'] || assets.img['pfx/pfx_' + art];
  if (m && im) { const t = performance.now() / 1000, i = Math.floor(t * m.fps) % m.n, sx = (i % m.cols) * m.fw, sy = Math.floor(i / m.cols) * m.fh, k = Math.min((w - 20) / m.fw, (h - 20) / m.fh) * 0.95;
    ctx.globalCompositeOperation = m.add === false ? 'source-over' : 'lighter'; ctx.drawImage(im, sx, sy, m.fw, m.fh, x + w / 2 - m.fw * k / 2, y + h / 2 - m.fh * k / 2, m.fw * k, m.fh * k); }
  ctx.restore(); ctx.strokeStyle = 'rgba(217,181,106,0.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.stroke(); }
const fmt = n => Math.round(n).toLocaleString('vi-VN'), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const K2_COST = 5, K2_MS = 3600 * 1000, KHU_N = 6, KHU_MAX = 15, KHU_DU = 72;   // mỗi bản đồ có sẵn 6 khu, mỗi khu tối đa 15 người; đông thì tự mở thêm khu 7, 8, 9…
const ost = st => { const o = st.ol; o.tt = o.tt || 0; o.khu = o.khu || 1; o.k2Ms = o.k2Ms || 0; o.kho = o.kho || { gear: [], items: {} }; return o; };
export const khuOf = st => (st && st.ol && st.ol.khu) || 1;
// hệ số khu 2 (online.js nhân kinh nghiệm; olgear.js tăng phẩm hiếm)
globalThis.__olKhuExp = st => khuOf(st) === 2 ? 1.5 : 1;
globalThis.__olKhuRare = st => khuOf(st) === 2 ? 2 : 1;

export function askKhu() {}
// ---------- đổi khu ----------
// số người trong một khu: có máy chủ thì lấy số của máy chủ, chơi một mình thì chỉ có mình và những người máy đang có mặt ở khu này
export function khuDem(game, k) {
  const th = globalThis.__olKhuThat ? globalThis.__olKhuThat(game.scene.id)[k] || 0 : 0; if (k !== khuOf(game.state)) return th;   // người chơi thật ở mọi khu
  const L = globalThis.__olLm; return L && L.S() ? L.so() : Math.min(KHU_MAX, 1 + th + globalThis.__olBotActors().length + [...game.enemies, ...game.allies].filter(e => e.isHero && !e.dead).length);
}
// khu còn chỗ khi vừa tới một bản đồ: theo đồng đội thật trước, rồi khu 1, 3, 4, khu linh mạch lúc đóng, rồi các khu mở thêm. Không tự vào khu 2 (phải mua vé) và khu 6 (đường buôn)
export function khuTrong(o, b, tru = 0) {
  const n = globalThis.__olKhuThat ? globalThis.__olKhuThat(b) : {}, cho = (k, d = 0) => k !== tru && (n[k] || 0) < KHU_MAX - d;
  if (globalThis.__olKhuDoi) { const k = globalThis.__olKhuDoi(b); if (k && k !== 2 && cho(k) && !(k === 6 && globalThis.__olNghe && globalThis.__olNghe.laTuyen(b))) return k; }
  const lm = globalThis.__olLmMo && globalThis.__olLmMo(o, b, 5) ? 5 : 0; for (const k of [1, 3, 4, 5]) if (k !== lm && cho(k, 1)) return k; for (let k = 7; k < KHU_DU; k++) if (cho(k, 1)) return k; return KHU_DU;
}
// khu vừa đủ người trước mình một nhịp (olnet.js báo): sang khu còn chỗ
bus.on('ol_khuday', ({ sid, k }) => { const g = G(), o = g && g.state && g.state.ol; if (!o || !g.scene || g.scene.id !== sid || (o.khu || 1) !== k || g._inst || g._dg || g._kiep) return; const m = khuTrong(o, goc(sid), k); doiKhu(g, m); toast(`Khu ${k} đã đủ người, chuyển sang Khu ${m}.`, true); });
// đang mặc áo nghề mà bước vào bản đồ trên đường buôn thì luôn vào Khu 6 (olnghe.js) · sang bản đồ khác thì về khu 1 (đông quá thì khu còn chỗ) · ra vào phòng boss của chính bản đồ ấy hoặc rời hoạt động về lại chỗ cũ thì giữ nguyên khu · game._khuToi: dịch chuyển thẳng tới một khu
const goc = id => String(id).replace(/_boss$/, '');
export function khuMoi(game, id) {
  const o = ost(game.state), b = goc(id), kb = globalThis.__olKhuBuon ? globalThis.__olKhuBuon(o, b) : 0; let k = game._khuToi; game._khuToi = 0; if (kb) { o.khu = kb; o.khuM = b; return; } if (k === 6 && globalThis.__olNghe && globalThis.__olNghe.laTuyen(b)) k = 1; if (k) { o.khu = k; o.khuM = b; return; } if (!(OL_MAPS[b] || OL_SAFE[b])) return; if (o.khuM !== b) { o.khu = khuTrong(o, b); o.khuM = b; }
}
export function setKhu(game, k) {
  const o = ost(game.state); if (k === o.khu) { ui.panel = null; return; } if (game.player && game.player.dead) return toast('Đang gục ngã, chưa đổi khu được.', false); const cam = globalThis.__olKhuCam ? globalThis.__olKhuCam(game, k) : ''; if (cam) return toast(cam, false); const dem = khuDem(game, k); if (dem != null && dem >= KHU_MAX) return toast(`Khu ${k} đã đủ ${KHU_MAX} người, hãy chọn khu khác.`, false);
  if (k === 2 && !(o.k2Ms > 0)) { if (o.tt < K2_COST) { toast(`Vào Khu 2 cần ${K2_COST} tiên thạch (đang có ${o.tt}). Nhận tiên thạch: xong cả bảng nhiệm vụ ngày.`, false); return; }
    o.tt -= K2_COST; o.k2Ms = K2_MS; toast(`−${K2_COST} tiên thạch · Khu Tiên Thạch 60 phút: kinh nghiệm ×1,5 · bạc ×1,8 · đồ hiếm ×2`, true); }
  ui.panel = null; doiKhu(game, k);
}
// đổi khu ngay, không hỏi điều kiện (mặc, cởi áo nghề giữa đường buôn)
export function doiKhu(game, k) {
  const o = ost(game.state), p = game.player; o.khu = k; o.khuM = goc(game.scene.id); respawnMobs(game);
  if (p) { addFx('ring', p.x, p.y - 20, { color: k === 2 ? '#ffd76a' : '#9fe6ff', life: 0.7 }); pfx('g_tim', p.x, p.y - 30, { s: 0.8, world: true }); addText(p.x, p.y - 150, `Khu ${k}${k === 2 ? ' · Tiên Thạch' : k === 6 && globalThis.__olKhu6 && globalThis.__olKhu6(game) ? ' · Đường buôn' : ''}`, k === 2 ? '#ffd76a' : '#bfe3ff', 20); }
  bus.emit('sfx', 'dash'); save(game.state);
}
globalThis.__olEpKhu = doiKhu;
function respawnMobs(game) { game.enemies = game.enemies.filter(e => e.group !== 'ol' || game._dg); if (game._ol) game._ol.anc = null; }
export function khuTick(game, dt) {
  const o = game.state.ol; if (!o) return; ost(game.state);
  if (o.khu === 2 && game.scene && OL_MAPS[String(game.scene.id).replace(/_boss$/, '')] && !game._dg && !OL_MAPS[String(game.scene.id).replace(/_boss$/, '')].vl) { o.k2Ms = Math.max(0, o.k2Ms - dt * 1000); if (o.k2Ms <= 0) { o.khu = khuTrong(o, goc(game.scene.id)); respawnMobs(game); toast(`Hết giờ Khu Tiên Thạch · về Khu ${o.khu}`, false); save(game.state); } }
}
// thưởng tiên thạch khi xong cả bảng nhiệm vụ ngày (olquest.js phát sự kiện)
bus.on('ol_daily_all', () => { const g = G(); if (!g || !g.state.ol) return; ost(g.state).tt += 1; toast('Xong cả bảng nhiệm vụ hôm nay: +1 Tiên Thạch', true); save(g.state); });

// ---------- BẢNG CHỌN KHU ----------
export function drawKhuPanel(ctx, game) {
  const o = ost(game.state);
  const w = 640, h = 430, x = W / 2 - w / 2, y = H / 2 - h / 2;
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.96 });
  txt(ctx, `Chọn Khu · ${game.scene.def.name}`, x + w / 2, y + 34, 20, GOLD, { align: 'center', bold: true });
  button(ctx, '✕', x + w - 44, y + 10, 32, 28, () => { ui.panel = null; }, { size: 13 });
  txt(ctx, `Mỗi khu tối đa ${KHU_MAX} người, chỉ gặp người cùng khu. Khu 1 đông thì tự vào khu còn chỗ.`, x + w / 2, y + 58, 13, DIM, { align: 'center', max: w - 40 });
  const buonK = globalThis.__olNghe && globalThis.__olNghe.laTuyen(game.scene.id) ? 6 : 0, lm = globalThis.__olLmKhu ? globalThis.__olLmKhu(o, game.scene.id) : null; const dem0 = globalThis.__olKhuThat ? globalThis.__olKhuThat(goc(game.scene.id)) : {}, cao = Math.max(KHU_N, o.khu || 1, ...Object.keys(dem0).map(Number)), het = cao > KHU_N || [1, 3, 4, 5].every(k => (dem0[k] || 0) >= KHU_MAX - 1), nt = het ? Math.min(Math.ceil((cao + 1) / 6), KHU_DU / 6) : 1, tr = clamp(ui.khuTr == null || ui.khuTrM !== game.scene.id ? Math.ceil((o.khu || 1) / 6) - 1 : ui.khuTr, 0, nt - 1); ui.khuTrM = game.scene.id; ui.khuTr = tr; if (nt > 1) { button(ctx, '◀', x + 18, y + 12, 40, 30, () => { ui.khuTr = Math.max(0, tr - 1); }, { size: 14 }); txt(ctx, `${tr + 1}/${nt}`, x + 80, y + 33, 14, INK, { align: 'center' }); button(ctx, '▶', x + 102, y + 12, 40, 30, () => { ui.khuTr = Math.min(nt - 1, tr + 1); }, { size: 14 }); }
  for (let k = tr * 6 + 1; k <= tr * 6 + 6; k++) { const cx = x + 24 + ((k - 1) % 3) * 200, cy = y + 76 + Math.floor((k - 1 - tr * 6) / 3) * 130, cur = o.khu === k, gold = k === 2;
    ctx.fillStyle = cur ? 'rgba(255,220,140,0.16)' : gold ? 'rgba(255,200,80,0.08)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(cx, cy, 188, 118, 10); ctx.fill();
    ctx.strokeStyle = gold ? '#ffcf6a' : cur ? GOLD : 'rgba(217,181,106,0.3)'; ctx.lineWidth = gold ? 2 : 1; ctx.stroke();
    txt(ctx, `Khu ${k}`, cx + 14, cy + 28, 18, gold ? '#ffd76a' : INK, { bold: true }); if (gold) txt(ctx, 'Tiên Thạch', cx + 174, cy + 28, 12, '#ffd76a', { align: 'right', bold: true });
    const n = khuDem(game, k), full = n != null && n >= KHU_MAX;
    txt(ctx, n == null ? 'đang hỏi…' : `${n}/${KHU_MAX} người${full ? ' · đã đủ' : ''}`, cx + 14, cy + 48, 13, full ? '#ff9a7a' : '#9fe68a', { bold: true }); if (lm && lm.k === k) { txt(ctx, '◆ ' + lm.n, cx + 14, cy + 66, 12.5, lm.col, { bold: true, max: 164 }); txt(ctx, lm.s, cx + 14, cy + 82, 12, '#ffe9b0', { max: 164 }); }
    if (gold) txt(ctx, o.k2Ms > 0 ? `Còn ${Math.floor(o.k2Ms / 60000)} phút (chỉ trừ ở bãi quái)` : `${K2_COST} tiên thạch / 60 phút`, cx + 14, cy + 66, 12, '#ffe9b0', { max: 164 }), txt(ctx, 'Kinh nghiệm ×1,5 · bạc ×1,8 · hiếm ×2', cx + 14, cy + 82, 12, '#ffcf8a', { max: 164 });
    if (buonK === k) { txt(ctx, 'Đường buôn', cx + 174, cy + 28, 12, '#ffd76a', { align: 'right', bold: true }); txt(ctx, 'Không có quái', cx + 14, cy + 66, 12.5, '#ffe9b0', { max: 164 }); txt(ctx, 'Phải mặc áo nghề mới vào được', cx + 14, cy + 82, 11.5, '#ffcf8a', { max: 166 }); }
    if (cur) txt(ctx, '● Đang ở', cx + 94, cy + 108, 12, '#9fe68a', { align: 'center', bold: true });
    else button(ctx, full ? 'Đã đủ người' : gold && !(o.k2Ms > 0) ? `Vào · ${K2_COST} ✦` : 'Vào', cx + 40, cy + 88, 108, 26, () => setKhu(game, k), { size: 13, primary: gold || (lm && lm.k === k) }); if (!cur && !gold) ui.buttons.push({ x: cx, y: cy, w: 188, h: 86, onClick: () => setKhu(game, k) }); }
  txt(ctx, `Tiên thạch: ${o.tt}`, x + 24, y + h - 18, 14, '#ffd76a', { bold: true }); button(ctx, globalThis.__olSvTen ? globalThis.__olSvTen() + '  ⇄' : 'Đổi server', x + 168, y + h - 40, 196, 28, () => { if (globalThis.__olMoSv) globalThis.__olMoSv(); }, { size: 12.5 });
  button(ctx, 'Kỳ Trân Các', x + w - 270, y + h - 40, 120, 28, () => { ui.panel = 'olkytran'; }, { size: 12 });
  button(ctx, 'Nạp tiên thạch', x + w - 144, y + h - 40, 120, 28, () => { ui.panel = 'olnap'; }, { size: 12 });
}

// ---------- KỲ TRÂN CÁC (đổi tiên thạch) ----------
const KYTRAN = [
  { name: 'Tẩy Tiềm Năng Đan', tt: 1, ic: () => ({ f: 'pot', I: OL_ITEMS.tayta }), give: (g, o) => { o.items.tayta = (o.items.tayta || 0) + 1; } },
  { name: 'Tẩy Kỹ Năng Đan', tt: 1, ic: () => ({ f: 'pot', I: OL_ITEMS.tayky }), give: (g, o) => { o.items.tayky = (o.items.tayky || 0) + 1; } },
  { name: 'Mở rộng hành trang +20 ô', bag: 1, ic: (ctx, x, y, s) => cell(ctx, 'olu_dan2', 3, 1, 2, x + s / 2, y + s / 2, s) },
  { name: '3 Song Bội Kinh Nghiệm Đan', tt: 1, ic: () => ({ f: 'pot', I: OL_ITEMS.dbl }), give: (g, o) => { o.items.dbl = (o.items.dbl || 0) + 3; } },
  { name: '30 Huyết Đan hợp cấp', tt: 1, ic: (c, x, y, s, o) => ({ f: 'pot', I: OL_ITEMS[pillOf(o.lv, 'hp')] }), give: (g, o) => { const k = pillOf(o.lv, 'hp'); o.items[k] = (o.items[k] || 0) + 30; } },
  { name: '25 Đá cường hóa', tt: 1, ic: () => ({ stone: 1 }), give: (g, o) => { ogState(g.state).stone += 25; } },
  { name: '5 Đá may mắn', tt: 1, ic: () => ({ mat: 'da_mm' }), give: (g, o) => { o.items.da_mm = (o.items.da_mm || 0) + 5; } },
  { name: '2 Bùa bảo hộ', tt: 2, ic: () => ({ mat: 'bua_bh' }), give: (g, o) => { o.items.bua_bh = (o.items.bua_bh || 0) + 2; } },
  { name: '2 Ngọc cấp 3 ngẫu nhiên', tt: 2, ic: () => ({ gem: GEMS[Math.floor(performance.now() / 1200) % GEMS.length].id + 3 }), give: (g, o) => { for (let i = 0; i < 2; i++) giveGem(g.state, GEMS[Math.floor(Math.random() * GEMS.length)].id + 3, 1); } },
  { name: 'Trứng linh thú Huyền phẩm', tt: 3, ic: (ctx, x, y, s) => cell(ctx, 'olu_pets', 4, 4, 14, x + s / 2, y + s / 2, s), give: (g, o) => { o.pets = o.pets || { list: [], active: null, eggs: [0, 0, 0, 0], seq: 1 }; o.pets.eggs[2] = (o.pets.eggs[2] || 0) + 1; } },
  { name: '1 trang bị Huyền phẩm theo cấp', tt: 3, gear: 1, ic: (ctx, x, y, s, o) => { const k = OG_SLOTS[Math.floor(performance.now() / 1200) % OG_SLOTS.length][0]; ogIcon(ctx, { slot: k, t: ogTierOfLv(o.lv), q: 3, lv: 0, cls: o.cls, v: '' }, x, y, s, true); }, give: (g, o) => { const it = ogMake(g.state, null, ogTierOfLv(o.lv), 3); ogState(g.state).bag.push(it); note(`Nhận ${ogName(it)}`, [255, 210, 120]); } },
  ...['tqs1', 'tqs2'].map(id => ({ name: `${PB_MATS[id].name} (−${PB_MATS[id].h} giờ)`, tt: PB_MATS[id].tt, ic: (ctx, x, y, s) => pbmIcon(ctx, id, x, y, s), give: (g, o) => givePbm(o, id, 1) })),
  { name: 'Vạn Bảo Rương', tt: 12, ic: (ctx, x, y, s) => cell(ctx, 'olu_ruong', 4, 2, 1, x + s / 2, y + s / 2, s * 1.3), give: (g, o) => { o.items.vbr = (o.items.vbr || 0) + 1; } },
  { name: 'Tứ Linh · bốn thần thú', go: 1, ic: (ctx, x, y, s) => cell(ctx, 'olu_pets3', 4, 1, Math.floor(performance.now() / 1200) % 4, x + s / 2, y + s / 2, s * 1.15) },
  { name: 'Vé Khu Tiên Thạch 60 phút', tt: 5, ic: (ctx, x, y, s) => cell(ctx, 'olu_linh', 4, 4, 13, x + s / 2, y + s / 2, s), give: (g, o) => { o.k2Ms = (o.k2Ms || 0) + K2_MS; } },
];
export function drawKytranPanel(ctx, game) {
  const o = ost(game.state), w = 1064, h = 640, x = W / 2 - w / 2, y = H / 2 - h / 2, cw = 160, ch = 168;
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.96 });
  txt(ctx, 'Kỳ Trân Các', x + 28, y + 42, 25, GOLD, { bold: true }); button(ctx, '✕', x + w - 52, y + 14, 36, 34, () => { ui.panel = null; }, { size: 14 });
  txt(ctx, `Tiên thạch: ${o.tt} ✦`, x + w - 72, y + 40, 17, '#ffd76a', { align: 'right', bold: true });
  nutSoLan(ctx, x + 196, y + 18, 160, 34); const nl = soLan();
  KYTRAN.forEach((it, i) => { const cx = x + 26 + (i % 6) * (cw + 10), cy = y + 66 + Math.floor(i / 6) * (ch + 9), full = it.bag && (o.bagX || 0) >= BAG_UPS, tt = it.bag ? bagUpCost(game.state) : it.tt, ok = it.go || (!full && o.tt >= (it.bag ? tt : tt * nl)); ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 10); ctx.fill();
    const e = it.ic(ctx, cx + cw / 2 - 32, cy + 12, 64, o); if (e && e !== true && globalThis.__olIcon) globalThis.__olIcon(ctx, e, cx + cw / 2 - 32, cy + 12, 64);
    txt(ctx, it.name, cx + cw / 2, cy + 102, 15, INK, { bold: true, align: 'center', max: cw - 20 });
    button(ctx, it.go ? 'Xem' : full ? 'Đã tối đa' : it.bag ? `Mở · ${tt} ✦` : `Đổi · ${(it.tt * nl).toLocaleString('vi-VN')} ✦`, cx + cw / 2 - 65, cy + 116, 130, 38, () => { if (it.go) { ui.petDex = 2; ui.panel = 'olpet'; return; } if (it.bag) return askBag(game); muaPhan(game, { n: it.name, c: it.tt, co: o.tt, don: 'tiên thạch', gear: it.gear, tru: v => { o.tt -= v; }, give: it.give }); }, { size: 14, primary: ok }); });
  button(ctx, 'Nạp tiên thạch', x + w / 2 - 80, y + h - 46, 160, 34, () => { ui.panel = 'olnap'; }, { size: 13 });
}
// ---------- NẠP (chưa mở) ----------
export function drawNapPanel(ctx, game) {
  const o = ost(game.state), w = 560, h = 300, x = W / 2 - w / 2, y = H / 2 - h / 2;
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.96 });
  txt(ctx, 'Nạp Tiên Thạch', x + w / 2, y + 34, 21, GOLD, { align: 'center', bold: true }); button(ctx, '✕', x + w - 44, y + 10, 32, 28, () => { ui.panel = null; }, { size: 13 });
  ['Cổng nạp tiên thạch chưa mở.', 'Hiện tại nhận tiên thạch bằng cách làm xong cả bảng nhiệm vụ hàng ngày (+1 mỗi ngày).', `Đang có: ${o.tt} tiên thạch.`]
    .forEach((l, i) => txt(ctx, l, x + w / 2, y + 100 + i * 34, i ? 14 : 18, i ? INK : '#ffcf6a', { align: 'center', bold: !i, max: w - 40 }));
  button(ctx, 'Mở Bảng nhiệm vụ ngày', x + w / 2 - 110, y + h - 60, 220, 34, () => { ui.panel = 'olquest'; }, { size: 13, primary: true });
}

// ---------- RƯƠNG ĐỒ (thủ kho hoặc nút Rương trong hành trang): gửi / rút trang bị, nâng cấp thêm chỗ ----------
export const KHO0 = 100, KHO_STEP = 50, KHO_UPS = 12, khoMax = o => KHO0 + KHO_STEP * Math.min(KHO_UPS, o.khoX || 0), khoGia = o => 100000 * (1 + (o.khoX || 0)) ** 2;
function nangKho(game) {
  const o = ost(game.state), n = o.khoX || 0, c = khoGia(o); if (n >= KHO_UPS) return toast(`Rương đã ở mức cao nhất, ${khoMax(o)} ô.`, false);
  askBox({ title: 'Nâng cấp rương', lines: [[`Thêm ${KHO_STEP} ô: ${khoMax(o)} → ${khoMax(o) + KHO_STEP} ô.`], [`Giá lần này ${c.toLocaleString('vi-VN')} bạc. Còn nâng được ${KHO_UPS - n} lần (tối đa ${KHO0 + KHO_STEP * KHO_UPS} ô).`, '#d8ccb0'], [`Đang có ${Math.round(o.gold).toLocaleString('vi-VN')} bạc.`, o.gold >= c ? '#9fe68a' : '#ff9a8a', true]], btn: 'Nâng cấp', fn: () => { if (o.gold < c) { toast('Không đủ bạc.', false); return false; } o.gold -= c; o.khoX = n + 1; bus.emit('sfx', 'ruong'); toast(`Rương: ${khoMax(o)} ô`, true); save(game.state); } });
}
export function drawKhoPanel(ctx, game) {
  const st = game.state, o = ost(st), g = ogState(st), w = 1180, h = 640, x = W / 2 - w / 2, y = H / 2 - h / 2, max = khoMax(o); o.kho = o.kho || { gear: [], items: {} }; o.kho.gear = o.kho.gear || [];
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.98 }); cell(ctx, 'olu_icmoi', 4, 4, 8, x + 44, y + 36, 50); txt(ctx, 'Rương đồ', x + 76, y + 43, 24, GOLD, { bold: true }); txt(ctx, 'Bấm món trong túi để cất, bấm món trong rương để lấy ra.', x + 210, y + 42, 14, DIM, { max: 420 });
  button(ctx, (o.khoX || 0) >= KHO_UPS ? 'Rương đã tối đa' : `Nâng cấp rương · +${KHO_STEP} ô`, x + w - 372, y + 14, 250, 40, () => nangKho(game), { size: 16, primary: (o.khoX || 0) < KHO_UPS }); button(ctx, '✕', x + w - 56, y + 16, 38, 36, () => { ui.panel = null; }, { size: 14 });
  const F = ui.khoF || 'all', isOn = it => ogWorn(g, it), ok = it => F === 'all' || it.slot === F, bag = g.bag.filter(it => !isOn(it) && ok(it)), kho = o.kho.gear.filter(ok); [['all', 'Tất cả'], ...OG_ALL.filter(([k]) => !laThem({ slot: k }) || [...g.bag, ...o.kho.gear].some(b => b.slot === k))].forEach(([k, nm], i) => button(ctx, nm, x + 24 + i * 75.6, y + 64, 72, 30, () => { ui.khoF = k; ui.khoPg = ui.khoP2 = 0; }, { size: 11.5, primary: F === k, tron: true }));
  const S = 56, cols = 9, rows = 7, per = cols * rows, gw = cols * (S + 5), grid = (list, gx, title, n, cap, pk, onPick) => { txt(ctx, `${title} ${n}/${cap}`, gx, y + 122, 16.5, n >= cap ? '#ff9a7a' : GOLD, { bold: true }); const np = Math.max(1, Math.ceil(list.length / per)), pg = Math.min(ui[pk] || 0, np - 1);
    if (np > 1) { button(ctx, '◀', gx + gw - 170, y + 102, 48, 28, () => { ui[pk] = Math.max(0, pg - 1); }, { size: 13 }); txt(ctx, `${pg + 1}/${np}`, gx + gw - 92, y + 122, 14, INK, { align: 'center' }); button(ctx, '▶', gx + gw - 62, y + 102, 48, 28, () => { ui[pk] = Math.min(np - 1, pg + 1); }, { size: 13 }); }
    for (let i = 0; i < per; i++) { const cx = gx + (i % cols) * (S + 5), cy = y + 136 + Math.floor(i / cols) * (S + 5), it = list[pg * per + i]; if (!it) { ctx.fillStyle = 'rgba(255,255,255,0.04)'; ctx.beginPath(); ctx.roundRect(cx, cy, S, S, 6); ctx.fill(); continue; } ogIcon(ctx, it, cx, cy, S); ui.buttons.push({ x: cx, y: cy, w: S, h: S, onClick: () => onPick(it) }); } };
  const cat = it => { if (o.kho.gear.length >= khoMax(o)) return toast('Rương đầy. Bấm Nâng cấp rương để thêm chỗ.', false), false; g.bag = g.bag.filter(b => b !== it); o.kho.gear.push(it); return true; }, lay = it => { if (g.bag.length >= ogBagMax(st)) return toast('Hành trang đầy.', false), false; o.kho.gear = o.kho.gear.filter(b => b !== it); g.bag.push(it); return true; }, xong = () => { bus.emit('sfx', 'nhat'); save(st); };
  grid(bag, x + 24, 'Hành trang', g.bag.length, ogBagMax(st), 'khoPg', it => { if (cat(it)) xong(); }); grid(kho, x + w - 24 - gw, 'Trong rương', o.kho.gear.length, max, 'khoP2', it => { if (lay(it)) xong(); });
  button(ctx, 'Cất hết món đang lọc ▶', x + 24, y + h - 50, 260, 36, () => { let n = 0; for (const it of bag) { if (it.lock) continue; if (!cat(it)) break; n++; } if (n) { xong(); toast(`Đã cất ${n} món`, true); } }, { size: 14.5 }); button(ctx, '◀ Lấy hết món đang lọc', x + w - 24 - gw, y + h - 50, 260, 36, () => { let n = 0; for (const it of kho) { if (!lay(it)) break; n++; } if (n) { xong(); toast(`Đã lấy ${n} món`, true); } }, { size: 14.5 }); txt(ctx, 'Đan, ngọc, phù, nguyên liệu không tốn chỗ,', x + w - 24 - gw + 274, y + h - 36, 13, DIM, { max: 270 }); txt(ctx, 'số lượng không giới hạn.', x + w - 24 - gw + 274, y + h - 18, 13, DIM, { max: 270 });
}

// ---------- THÁP TRUYỀN TỐNG ----------
export const TELE = [
  { id: 'ol_matinh', name: 'Ma Tình Tông · Vân Đài', lv: 1, cost: 0, at: 'tower' },
  { id: 'ol_vanson', name: 'Thành Vân Sơn', lv: 1, cost: 50, at: 'start' },
  { id: 'ol_lacduong', name: 'Lạc Dương Đế Thành', lv: 10, cost: 200, at: 'start', city: true },
  { id: 'ol_kimlang', name: 'Kim Lăng Thương Thành', lv: 15, cost: 300, at: 'start', city: true },
  { id: 'ol_thienkiem', name: 'Thiên Kiếm Sơn Thành', lv: 20, cost: 400, at: 'start', city: true },
  { id: 'ol_truclam', name: 'Vạn Trúc Lâm · luyện cấp 5–14', lv: 5, cost: 100, at: 'start', hunt: true },
  { id: 'ol_bangphong', name: 'Băng Phong Cốc · luyện cấp 16–26', lv: 16, cost: 250, at: 'start', hunt: true },
  { id: 'ol_hoangmac', name: 'Hoang Mạc Cổ Thành · luyện cấp 22–30', lv: 22, cost: 350, at: 'start', hunt: true },
  { id: 'ol_phudao', name: 'Cửu Thiên Phù Đảo · cấp 31–34', lv: 31, cost: 600, at: 'start', hunt: true },
  { id: 'ol_kiemtrung', name: 'Vạn Kiếm Trủng · cấp 33–36', lv: 33, cost: 700, at: 'start', hunt: true },
  { id: 'ol_diacung', name: 'U Tinh Địa Cung · cấp 35–38', lv: 35, cost: 800, at: 'start', hunt: true },
  { id: 'ol_mavuc', name: 'Huyết Nguyệt Ma Vực · cấp 37–40', lv: 37, cost: 900, at: 'start', hunt: true },
  { id: 'ol_loitrach', name: 'Lôi Trạch Thiên Uyên · cấp 41–44', lv: 40, cost: 1200, at: 'start', hunt: true },
  { id: 'ol_huyethai', name: 'U Minh Huyết Hải · cấp 45–47', lv: 44, cost: 1500, at: 'start', hunt: true },
  { id: 'ol_thienkiep', name: 'Cổ Chiến Trường · cấp 48–50', lv: 47, cost: 1800, at: 'start', hunt: true },
  { id: 'ol_tienkhu', name: 'Hỗn Độn Tiên Khư · cấp 51–60', lv: 50, cost: 2500, at: 'start', hunt: true },
  { id: 'ol_duocvien', name: 'Tiên Linh Dược Viên · cấp 51–53', lv: 50, cost: 2500, at: 'start', hunt: true },
  { id: 'ol_vanhai', name: 'Vân Hải Tiên Đảo · cấp 54–55', lv: 52, cost: 2800, at: 'start', hunt: true },
  { id: 'ol_longuyen', name: 'Long Uyên Cấm Địa · cấp 56–57', lv: 54, cost: 3000, at: 'start', hunt: true },
  { id: 'ol_loidai', name: 'Cửu Tiêu Lôi Đài · cấp 58–60', lv: 56, cost: 3200, at: 'start', hunt: true },
  { id: 'ol_manhoang', name: 'Thái Cổ Man Hoang · cấp 61–65', lv: 59, cost: 3600, at: 'start', hunt: true },
  { id: 'ol_hoangtuyen', name: 'Cửu U Hoàng Tuyền · cấp 66–70', lv: 64, cost: 4000, at: 'start', hunt: true },
  { id: 'ol_bangviem', name: 'Băng Hỏa Lưỡng Nghi · cấp 71–75', lv: 69, cost: 4400, at: 'start', hunt: true },
  { id: 'ol_thienco', name: 'Thiên Cơ Cổ Trận · cấp 76–80', lv: 74, cost: 4800, at: 'start', hunt: true },
  { id: 'ol_tinhha', name: 'Tinh Hà Toái Vực · cấp 81–85', lv: 79, cost: 5200, at: 'start', hunt: true },
  { id: 'ol_dangtien', name: 'Đăng Tiên Đài · cấp 86–90', lv: 84, cost: 5600, at: 'start', hunt: true },
  { id: 'ol_bonglai', name: 'Bồng Lai Tiên Cảnh · cấp 91–95', lv: 90, cost: 6000, at: 'start', hunt: true, dp: 2 },
  { id: 'ol_daotri', name: 'Dao Trì Thiên Cảnh · cấp 96–100', lv: 94, cost: 6500, at: 'start', hunt: true, dp: 2 },
  { id: 'ol_phungoc', name: 'Vạn Phù Ngọc Uyên · phù, ngọc', lv: 20, cost: 2000, at: 'start', hunt: true },
  { id: 'ol_voluat', name: 'Vô Luật Thành', lv: 5, cost: 300, at: 'start', hunt: true }, { id: 'ol_huyetnhai', name: 'Huyết Nhai', lv: 37, cost: 1500, at: 'start', hunt: true }, { id: 'ol_tula', name: 'Tu La Vực', lv: 72, cost: 4500, at: 'start', hunt: true },
  { id: 'ol_cho', name: 'Vạn Bảo Phường · chợ giao dịch', lv: 5, cost: 100, at: 'start', city: true },
  { id: 'ol_thuongthanh', name: 'Thượng Thành · tiên giới', lv: 50, cost: 1500, at: 'start', city: true },
  { id: 'ol_tiencung', name: 'Cửu Trọng Tiên Cung · tiên cảnh', lv: 90, cost: 3000, at: 'start', city: true, dp: 2 },
  // ba ẩn môn: chỉ hiện khi đã có lệnh vào
  { id: 'ol_danha', name: 'Đan Hà Cốc · ẩn môn luyện đan', lv: 50, cost: 500, at: 'start', city: true, an: 'dan' },
  { id: 'ol_vantran', name: 'Vạn Trận Tông · ẩn môn trận pháp', lv: 50, cost: 500, at: 'start', city: true, an: 'tran' },
  { id: 'ol_phuhoa', name: 'Phù Hoa Cảnh · ẩn môn phù đạo', lv: 50, cost: 500, at: 'start', city: true, an: 'phu' },
];
// cấp ghi trên bảng lấy theo đúng quái đang có ở bản đồ
for (const t of TELE) if (t.hunt && OL_MAPS[t.id]) { const [a, b] = OL_MAPS[t.id].lv; if (OL_MAPS[t.id].dyn) { t.name = `${OL_MAPS[t.id].name} · phù, ngọc`; continue; } if (OL_MAPS[t.id].vl) { t.name = `${OL_MAPS[t.id].name} · bãi ${a}–${b} · thưởng ×3`; continue; } t.name = `${OL_MAPS[t.id].name} · cấp ${a}–${b}`; t.lv = Math.max(t.dp ? 90 : 1, a - 3); }
// tông môn nào cũng dịch chuyển qua lại được
const SECT_TELE = Object.entries(OL_SECT).map(([id, [nm, sq]]) => ({ id, name: `${nm} · ${sq}`, lv: 1, cost: 150, at: 'start', sect: true }));
globalThis.__olTELE = [...TELE, ...SECT_TELE.filter(s => !TELE.some(t => t.id === s.id))];   // cho lối chỉ đường (olmain) tính cả truyền tống
const teleList = game => { const h = olHome(game.state.ol), S = OL_SECT[h] || OL_SECT.ol_matinh; return [{ ...TELE[0], id: h, name: `${S[0]} · ${S[1]} (tông môn)` }, ...SECT_TELE.filter(s => s.id !== h), ...TELE.slice(1).filter(t => !OL_SECT[t.id] && (!t.an || anOpen(game.state.ol, t.an)))]; };
export function drawTelePanel(ctx, game) {
  const o = game.state.ol, TL = teleList(game), rows = Math.ceil(TL.length / 3), RH = Math.min(58, (H - 110) / rows), w = 1240, h = 92 + rows * RH, x = W / 2 - w / 2, y = H / 2 - h / 2, cw = (w - 56) / 3, SC = SCENES;
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.96 });
  txt(ctx, game.scene.def.teleName || 'Tháp Truyền Tống', x + w / 2, y + 34, 21, GOLD, { align: 'center', bold: true }); button(ctx, '✕', x + w - 44, y + 10, 32, 28, () => { ui.panel = null; }, { size: 13 });
  txt(ctx, `Bạc: ${fmt(o.gold)} · chọn nơi muốn tới`, x + w / 2, y + 58, 13, '#ffd76a', { align: 'center' });
  TL.forEach((d, i) => { const cx = x + 20 + Math.floor(i / rows) * (cw + 8), yy = y + 72 + (i % rows) * RH, here = game.scene.id === d.id, ready = !!SC[d.id], asc = !d.dp || (+o.dp || 0) >= d.dp, ok = o.lv >= d.lv && ready && asc;
    ctx.fillStyle = here ? 'rgba(159,230,138,0.1)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(cx, yy, cw, RH - 6, 8); ctx.fill();
    txt(ctx, (OL_MAPS[d.id] && OL_MAPS[d.id].vl ? '☠ ' : d.boss ? '☠ ' : d.hunt ? '⚔ ' : d.city ? '🏯 ' : '⛩ ') + d.name, cx + 12, yy + 22, 14, ok ? INK : DIM, { bold: true, max: cw - 134 }); txt(ctx, !ready ? 'Đang xây dựng' : o.lv < d.lv ? `Cần cấp ${d.lv}` : !asc ? 'Cần vượt Đăng Tiên Kiếp' : d.cost ? `${d.cost} bạc` : 'Miễn phí', cx + 12, yy + 38, 11, !ready || o.lv < d.lv || !asc ? '#ff9a7a' : DIM);
    if (here) txt(ctx, '● Đang ở đây', cx + cw - 62, yy + (RH - 6) / 2 + 5, 13, '#9fe68a', { align: 'center', bold: true });
    else button(ctx, 'Truyền tống', cx + cw - 118, yy + (RH - 6) / 2 - 15, 108, 30, () => teleport(game, d), { size: 13, primary: ok && o.gold >= d.cost }); });
}
globalThis.__olTeleTo = (game, d) => teleport(game, d);
export function teleport(game, d) {
  if (globalThis.__olBuonChan && globalThis.__olBuonChan(d.id)) return; const o = game.state.ol, SC = SCENES; if (!SC[d.id]) return toast('Thành này đang xây dựng.', false);
  if (o.lv < d.lv) return toast(`Cần cấp ${d.lv}.`, false); if (d.an && !anOpen(o, d.an)) return toast('Ẩn môn chưa mở cửa với ngươi: xem bảng Nghề ẩn.', false); if (d.dp && (+o.dp || 0) < d.dp) return toast('Tiên cảnh chỉ mở cho người đã vượt Đăng Tiên Kiếp (cấp 90).', false); if (o.gold < d.cost) return toast('Không đủ bạc.', false);
  if (teleBusy()) return; o.gold -= d.cost; ui.panel = null; const sp = SC[d.id].spawn || {}; teleOut(game, () => globalThis.__tldLoadScene(d.id, sp[d.at] ? d.at : Object.keys(sp)[0]));
}

// ---------- NPC CHỨC NĂNG ----------
// mỗi NPC: lời chào + các nút chức năng (mở bảng tương ứng)
const open = p => g => { ui.panel = p; };
// thương hội Vạn Bảo: đổi nguyên liệu đột phá, bán nguyên liệu dư, mua đá rèn
const matName = id => (allMats().find(m => m.id === id) || { name: id }).name;
const trade = (from, n, to, k) => game => { const o = game.state.ol, M = matsOf(o); if ((M[from] || 0) < n) return toast(`Chưa đủ ${matName(from)} (đang có ${M[from] || 0}/${n}).`, false);
  M[from] -= n; giveMat(game, to, k); bus.emit('sfx', 'ding'); save(game.state); };
const act = t => () => { ui.actTab = t; ui.panel = 'olact'; };
export const NPC_FN = {
  ol_trao: { greet: 'Nguyên liệu đột phá dư thì đổi lấy thứ còn thiếu.', opts: [
    ['Vào chợ · mua hàng, treo bán', open('olcho')],
    ['Đổi 10 Lôi Tinh → 1 Yêu Đan', trade('loitinh', 10, 'yeudan', 1)],
    ['Đổi 3 Yêu Đan → 1 Thiên Liên', trade('yeudan', 3, 'thienlien', 1)],
    ['Bán 5 Lôi Tinh · nhận 4.000 bạc', game => { const o = game.state.ol, M = matsOf(o); if ((M.loitinh || 0) < 5) return toast(`Chưa đủ Lôi Tinh (đang có ${M.loitinh || 0}/5).`, false); M.loitinh -= 5; o.gold += 4000; bus.emit('sfx', 'bac'); toast('+4.000 bạc'); save(game.state); }],
    ['Đổi 12 Huyền Tinh → 2 Ngọc Tủy (đăng tiên)', trade('huyentinh', 12, 'ngoctuy', 2)],
    ['Đổi 4 Ngọc Tủy → 1 Long Châu (đăng tiên)', trade('ngoctuy', 4, 'longchau', 1)],
    ['Mua 10 Đá cường hóa · 8.000 bạc', game => { const o = game.state.ol; if (o.gold < 8000) return toast('Không đủ bạc.', false); o.gold -= 8000; ogState(game.state).stone += 10; bus.emit('sfx', 'bac'); toast('+10 Đá cường hóa'); save(game.state); }],
    ['Xem bảng Đột phá', open('olbreak')]] },
  ol_thoren: { greet: 'Binh khí, giáp trụ cần rèn luyện mới bền. Ngươi muốn làm gì?', opts: [['⚒ Đập đồ · cường hóa +15', open('olforge')], ['Mua 1 Đá may mắn · 3.000 bạc', g => { const o = g.state.ol; if (o.gold < 3000) return toast('Không đủ bạc.', false); o.gold -= 3000; o.items.da_mm = (o.items.da_mm || 0) + 1; toast('Mua được 1 Đá may mắn.', true); }], ['Hành trang · phân giải', g => { ui.bagTab = 'bag'; ui.panel = 'olbag'; }], ['Khảm ngọc · hợp ngọc', open('olgem')], ['Kho đồ', open('olkho')]] },
  ol_thuongnhan: { greet: 'Hàng tốt giá phải chăng, khách quan xem qua!', opts: [['Mua đan dược', g => { ui.olShop = 'ol_thuongnhan'; ui.panel = 'olshop'; }], ['Bán đồ hàng loạt', g => { ui.bagTab = 'bag'; ui.bagSweep = true; ui.panel = 'olbag'; }], ['Chợ · mua bán với người khác', open('olcho')]] },
  ol_duocsu: { greet: 'Thảo dược Hậu Sơn hái về đều qua tay lão.', opts: [['Mua đan dược', g => { ui.olShop = 'ol_duocsu'; ui.panel = 'olshop'; }], ['Thuốc tự động', open('olvital')]] },
  ol_suGia: { greet: 'Tháp Truyền Tống nối các đại thành. Ngươi muốn đi đâu?', opts: [['Truyền tống', open('oltele')], ['Chọn khu', g => { askKhu(g); ui.panel = 'olkhu'; }]] },
  ol_thuKho: { greet: 'Đồ quý cứ gửi ở đây, lão giữ cẩn thận.', opts: [['Mở kho đồ', open('olkho')]] },
  ol_kyTran: { greet: 'Kỳ Trân Các chỉ nhận Tiên Thạch. Bảo vật trong các đều là hàng hiếm.', opts: [['Kỳ Trân Các', open('olkytran')], ['Nạp tiên thạch', open('olnap')], ['Vào Khu Tiên Thạch', g => { ui.panel = 'olkhu'; }]] },
  ol_nguThu: { greet: 'Linh thú cần chăm, tọa kỵ cần luyện. Ngươi cần gì?', opts: [['Linh thú · hấp thụ linh châu', open('olpet')], ['Tọa kỵ', open('olthu')]] },
  ol_bangHoi: { greet: 'Muốn lập bang, tìm bang hay ra chiến trường, cứ nói với ta.', opts: [['Bang hội', open('olclan')], ['Bang chiến', act('war')], ['Tổ đội', open('olparty')], ['Võ Đài · ghép đấu', act('vdai')], ['Luận Võ · thách đấu', act('duel')]] },
  ol_dai: { greet: 'Lên đài thì điểm tới là dừng, nhưng thắng thua phải phân cho rõ. Ngươi muốn thử sức với ai?', opts: [['Võ Đài · ghép đấu theo cấp', act('vdai')], ['Luận võ · thách đấu', act('duel')], ['Ải Thử Luyện · 10 tầng', open('oldg')], ['Bang chiến', act('war')], ['Danh hiệu', open('oltitle')]] },
  ol_vdai: { greet: 'Ba hiệp thắng hai, năm phút không ngã ngũ thì xử hòa. Cứ chuẩn bị cho kĩ, tới lượt ta sẽ gọi tên.', opts: [['Đăng kí, bảng điểm, phần thưởng', act('vdai')], ['Danh hiệu', open('oltitle')]] },
  ol_phoBan: { greet: 'Tiên lộ trăm tầng, ma cung ba điện… Ngươi muốn thử sức ở đâu?', opts: [['Đăng Tiên Lộ · 100 tầng', act('tienlo')], ['Phó bản tổ đội', act('team')], ['Ải Thử Luyện · một mình', open('oldg')], ['Thăng cấp · quà mốc', open('ollevel')], ['Danh hiệu', open('oltitle')]] },
};
queueMicrotask(() => ngNpcFn(NPC_FN));   // ẩn sĩ, sư tôn, sứ giả thế lực (olngui.js)
export function npcMenu(game, n) { const id = n.def && n.def.id, F = NPC_FN[(n.def && n.def.fn) || id]; if (!F) return false; ui.olNpc = { id, name: n.label || (n.def && n.def.label) || '', F, greet: n.def.greet }; ui.panel = 'olnpc'; return true; }
export function drawNpcPanel(ctx, game) {
  const N = ui.olNpc; if (!N) { ui.panel = null; return; } const F = N.F, w = 640, h = 150 + F.opts.length * 46, x = W / 2 - w / 2, y = H - h - 30;
  panel(ctx, x, y, w, h, { alpha: 0.95 });
  const npc = (game.npcs || []).find(q => q.def && q.def.id === N.id), A = npc && npc.atlas;
  const ti = npc && npc.def.to && art('olu_np_' + npc.def.to); if (ti) { const fw = ti.width / 4, fh = ti.height / 2, z = Math.min(196, h - 44) / fh; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(ti, 0, 0, fw, fh, x + 74 - fw * z / 2, y + h - 14 - fh * z, fw * z, fh * z); } else if (A) A.draw(ctx, 'walk', 0, 0, x + 70, y + h - 16, 1.1); txt(ctx, N.name, x + 140, y + 32, 18, GOLD, { bold: true });
  txt(ctx, N.greet || F.greet, x + 140, y + 60, 14, INK, { max: w - 160 });
  F.opts.forEach(([nm, fn], i) => button(ctx, typeof nm === 'function' ? nm(game) : nm, x + 140, y + 80 + i * 46, w - 170, 38, () => fn(game), { size: 14, primary: i === 0 }));
  button(ctx, 'Đóng', x + w - 110, y + 10, 90, 28, () => { ui.panel = null; }, { size: 12 });
}

// ---------- XEM THÔNG TIN NGƯỜI KHÁC ----------
const WALK = { tadiem: 'tadiem', duchongnhan: 'duchongnhan', tantamtu: 'tantamtu', tadaouan: 'nv_tadaouan', nguykhisuong: 'nv_nguykhisuong', covandao: 'covandao' };
// dữ liệu dùng để vẽ (dựng một lần cho mỗi lần mở)
function inspData(I) {
  if (I._v && I._d === I.d) return I._v; const d = I.d, st = { online: true, ol: { ...d, gold: 0, items: {}, gems: {}, pts: 0, skPts: 0, exp: 0, gear: d.gear || { bag: [], on: {} }, auto: {} } }; let S = null; try { ogRecalc(st); S = olStats(st, null); } catch (e) {}
  let of = '', vk = null; try { of = outfitCode(st); vk = vkInfo(st); } catch (e) {} const sk = olSkills(st.ol).map((s, i) => ({ s, lv: (d.sk || [])[i] || 0 })), sk2 = olBiKy(st.ol).map((s, i) => ({ s, lv: (d.sk2 || [])[i] || 0 }));
  I._d = d; return I._v = { st, S, of, vk, sk, sk2, pw: S ? powerOf(S) : 0 };
}
export function drawInspPanel(ctx, game) {
  const I = ui.olInsp, w = 1120, h = 640, x = W / 2 - w / 2, y = H / 2 - h / 2; ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.97 });
  button(ctx, '✕', x + w - 46, y + 12, 34, 30, () => { ui.panel = I && I.back ? I.back : null; ui.olInsp = null; const q = game.state.ol; if (!game._inst) skTrim(q.cls, q.br || 'p'); }, { size: 14 });
  if (!I || I.wait || I.err || !I.d) { txt(ctx, I && I.err ? I.err : `Đang xem ${I ? I.name : ''}…`, x + w / 2, y + h / 2, 16, I && I.err ? '#ff9a7a' : INK, { align: 'center' }); return; }
  const d = I.d, C = OL_CLASSES[d.cls] || OL_CLASSES.tadiem, V = inspData(I), S = V.S, T = TB[d.title] || (I.ti && titleByName(I.ti)), o = game.state.ol;
  // cột trái: hình nhân vật mặc đúng đồ, thần binh sau lưng
  const mx = x + 20, my = y + 20, mw = 460, mh = h - 40; ctx.save(); ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 14); ctx.clip(); const im = art('olu_sanh_' + d.cls); if (im) { const sw = im.height * mw / mh; ctx.drawImage(im, im.width * 0.497 - sw / 2, 0, sw, im.height, mx, my, mw, mh); for (const [a, b] of [[mx, mx + 110], [mx + mw, mx + mw - 110]]) { const q = ctx.createLinearGradient(a, 0, b, 0); q.addColorStop(0, 'rgba(18,10,6,0.6)'); q.addColorStop(1, 'rgba(18,10,6,0)'); ctx.fillStyle = q; ctx.fillRect(mx, my, mw, mh); } } else { const bg = ctx.createRadialGradient(mx + mw / 2, my + 300, 30, mx + mw / 2, my + 300, 380); bg.addColorStop(0, rgb(C.col, 0.34)); bg.addColorStop(1, 'rgba(12,8,10,0.85)'); ctx.fillStyle = bg; ctx.fillRect(mx, my, mw, mh); }
  const cx = mx + mw / 2, fy = my + mh - 96, t = performance.now() / 1000; ctx.save(); ctx.translate(cx, fy); ctx.scale(1, 0.32); ctx.rotate(t * 0.3); ctx.strokeStyle = rgb(C.col, 0.55); ctx.lineWidth = 4; for (const [r, ds] of [[128, [30, 14]], [104, [8, 10]]]) { ctx.setLineDash(ds); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke(); } ctx.setLineDash([]); ctx.restore(); ctx.restore();
  const dr = V.of ? dressOf(d.cls, V.of) : null, A = (dr && dr.walk) || atlases[WALK[d.cls]] || atlases.tadiem, dir = ui.inspDir ?? 0; if (atlases[WALK[d.cls]] && atlases[WALK[d.cls]].need) atlases[WALK[d.cls]].need(); const vk = f => { if (V.vk) drawVk(ctx, I, cx, fy, dir, 2.3, { ...V.vk, front: f, still: 1 }); };
  if (A) { vk(0); if (!lonVe(ctx, A, dir, cx, fy, 2.3, t)) { const q = A.m.anims.idle ? idlePose(A, I, dir) : ['walk', 0]; A.draw(ctx, q[0], dir, q[1], cx, fy, 2.3); } vk(1); } button(ctx, '⟲', cx - 78, my + mh - 58, 44, 34, () => { ui.inspDir = (dir + 7) % 8; }, { size: 18 }); button(ctx, '⟳', cx + 34, my + mh - 58, 44, 34, () => { ui.inspDir = (dir + 1) % 8; }, { size: 18 });
  if (T) drawPlaque(ctx, T, cx, my + 52, 0.62, 5); txt(ctx, I.name, cx, my + (T ? 112 : 60), 24, rgb(C.col), { align: 'center', bold: true, stroke: 5 }); txt(ctx, `${I.bot ? 'đạo hữu do máy điều khiển' : I.online ? '● đang online' : '○ không online'}`, cx, my + mh - 14, 12, I.bot ? DIM : I.online ? '#9fe68a' : DIM, { align: 'center', stroke: 3 });
  const on = (d.gear && d.gear.on) || {}, bag = (d.gear && d.gear.bag) || [], SS = 62, mac = OG_SLOTS.map(([sl]) => bag.find(b => b.uid === on[sl])).filter(Boolean); let hover = null;
  OG_SLOTS.forEach(([sl, nm], i) => { const sx = i < 5 ? mx + 12 : mx + mw - 12 - SS, sy = my + 122 + (i % 5) * 76, it = bag.find(b => b.uid === on[sl]); if (it) { ogIcon(ctx, it, sx, sy, SS, true); if (!gfx.touch && input.mouse.x > sx && input.mouse.x < sx + SS && input.mouse.y > sy && input.mouse.y < sy + SS) hover = { it, sx, sy, r: i >= 5 }; ui.buttons.push({ x: sx, y: sy, w: SS, h: SS, onClick: () => moThe(it, { br: d.br || 'p', worn: mac }) }); } else { ctx.strokeStyle = 'rgba(217,181,106,0.35)'; ctx.lineWidth = 1; ctx.setLineDash([4, 4]); ctx.strokeRect(sx + 1, sy + 1, SS - 2, SS - 2); ctx.setLineDash([]); txt(ctx, nm, sx + SS / 2, sy + SS / 2 + 4, 10, 'rgba(217,181,106,0.6)', { align: 'center', max: SS - 4 }); } });
  OG_SLOTS2.forEach(([sl, nm], i) => { const s2 = 46, sx = mx + mw / 2 - 106 + i * 54, sy = my + 8, it = bag.find(b => b.uid === on[sl]); if (!it) return; ogIcon(ctx, it, sx, sy, s2, true); ui.buttons.push({ x: sx, y: sy, w: s2, h: s2, onClick: () => moThe(it, { br: d.br || 'p', worn: mac }) }); void nm; });   // đồ mặc thêm (Trang bị 2)
  // cột phải: thân thế, chỉ số so với mình, bộ chiêu
  const rx = x + 500, rw = w - 520, br = d.br === 'm'; txt(ctx, `${C.name} · Cấp ${d.lv} · ${olTitle(d.lv)}`, rx, y + 44, 19, '#ffe9a0', { bold: true, max: rw - 60 }); txt(ctx, `${br ? 'Ma đạo' : 'Chính đạo'} · ${I.clan ? 'Bang ' + I.clan : 'chưa vào bang'} · ${(d.dp || 0) >= 2 ? 'đã đăng tiên' : (d.dp || 0) >= 1 ? 'đã vượt lôi kiếp' : 'chưa đột phá'}`, rx, y + 68, 14, INK, { max: rw - 60 });
  const my0 = olStats(game.state, game.player), mp = powerOf(my0); ctx.fillStyle = 'rgba(255,215,106,0.1)'; ctx.beginPath(); ctx.roundRect(rx, y + 80, rw, 42, 8); ctx.fill(); txt(ctx, 'Lực chiến', rx + 14, y + 107, 15, GOLD, { bold: true }); txt(ctx, fmt(V.pw), rx + 110, y + 109, 23, '#ffd76a', { bold: true }); txt(ctx, `của ngươi ${fmt(mp)} (${V.pw > mp ? 'kém' : 'hơn'} ${Math.abs(Math.round((V.pw / Math.max(1, mp) - 1) * 100))}%)`, rx + rw - 12, y + 107, 13, V.pw > mp ? '#ff9a7a' : '#9fe68a', { align: 'right' });
  if (S) [['Công lực', 'atk'], ['Phòng thủ', 'def'], ['Khí huyết', 'hp'], ['Chân khí', 'mp'], ['Chí mạng', 'crit', '%'], ['Né tránh', 'dodge', '%'], ['Xuyên giáp', 'pen', '%'], ['Phản đòn', 'counter', '%']].forEach(([nm, k, u], i) => { const px = rx + (i % 2) * (rw / 2 + 4), py = y + 132 + (i >> 1) * 32, a = S[k] || 0, b = my0[k] || 0; ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(px, py, rw / 2 - 4, 28); txt(ctx, nm, px + 12, py + 19, 13.5, DIM); txt(ctx, u ? (Math.round(a * 10) / 10) + u : fmt(a), px + rw / 2 - 40, py + 19, 14.5, INK, { align: 'right', bold: true }); txt(ctx, a > b * 1.02 ? '▲' : a < b * 0.98 ? '▼' : '=', px + rw / 2 - 18, py + 19, 12, a > b * 1.02 ? '#ff9a7a' : a < b * 0.98 ? '#9fe68a' : DIM, { align: 'center' }); });
  const xB = ui.inspBk && d.lv >= 30; txt(ctx, xB ? 'Bí kỹ' : 'Bộ chiêu', rx, y + 286, 15, GOLD, { bold: true }); if (d.lv >= 30) button(ctx, xB ? 'Xem chiêu gốc' : 'Xem bí kỹ', rx + rw - 150, y + 264, 144, 28, () => { ui.inspBk = !ui.inspBk; }, { size: 13 }); (xB ? V.sk2 : V.sk).forEach(({ s, lv }, i) => { const px = rx + 2 + (i % 4) * (rw / 4), py = y + 293 + Math.floor(i / 4) * 50; skIcon(ctx, d.cls, xB ? BK0 + i : i, px + 24, py + 25, 21, !lv, s.art); txt(ctx, s.name, px + 52, py + 22, 12, lv ? INK : DIM, { max: rw / 4 - 56 }); txt(ctx, lv ? `cấp ${lv}` : 'chưa học', px + 52, py + 39, 11.5, lv ? '#9fe6ff' : DIM); });
  txt(ctx, 'Chiến tích', rx, y + 463, 15, GOLD, { bold: true }); const ac = d.ach || {}; [['Hạ quái', fmt(d.kills || 0)], ['Hạ boss', ac.boss || 0], ['Thắng tỷ đấu', (ac.pk || 0) + (ac.duel || 0)], ['Phó bản', (ac.dg || 0) + (ac.team || 0)], ['Đăng Tiên Lộ', d.tl ? `tầng ${d.tl.best}` : I.bot && d.lv >= 30 ? `tầng ${Math.max(1, Math.round((d.lv - 28) * 1.18))}` : '–']].forEach(([a, b], i) => { const px = rx + i * (rw / 5); ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(px, y + 473, rw / 5 - 8, 56, 8); ctx.fill(); txt(ctx, String(b), px + rw / 10 - 4, y + 499, 16, '#ffe9b0', { align: 'center', bold: true, max: rw / 5 - 14 }); txt(ctx, a, px + rw / 10 - 4, y + 519, 11.5, DIM, { align: 'center' }); });
  hangPhu(ctx, mac, rx, y + 536, rw);
  // nút hành động
  const net = !!globalThis.__olNetOn && globalThis.__olNetOn(), h0 = I.bot || null, L = []; if (h0) { const inT = (o.team || []).includes(h0.id); L.push(['Thách đấu', () => duelAsk(game, h0), 1], [inT ? 'Rời tổ đội' : 'Mời tổ đội', () => { teamToggle(game, h0); save(game.state); }], ['Mời vào bang', () => globalThis.__olBangMoi && globalThis.__olBangMoi(game, h0)]); if (globalThis.__olBotViec) for (const [nm, f] of globalThis.__olBotViec(game, h0)) L.push([nm, () => { ui.panel = null; ui.olInsp = null; f(); }]); } else { L.push(['Đấu phân thân', () => duelStart(game, ghostOf(I, V), { ghost: true }), 1]); if (net && I.net && globalThis.__olViec) for (const [nm, f] of globalThis.__olViec(game, I.net).slice(1)) L.push([nm, () => { ui.panel = null; ui.olInsp = null; f(); }]); }
  { const bw = Math.min(150, (rw + 6) / L.length); L.forEach(([nm, fn, pr], i) => button(ctx, nm, rx + i * bw, y + h - 58, bw - 8, 42, fn, { size: L.length > 4 ? 12.5 : 14.5, primary: !!pr })); }
  if (hover) { const { it } = hover, Q = OG_Q[it.q], K = ogLines(it, d.br || 'p'), tx = hover.r ? hover.sx - 290 : hover.sx + 74, ty = Math.min(hover.sy, y + h - 90 - K.length * 19); panel(ctx, tx, ty, 280, 62 + K.length * 19, { r: 8, alpha: 0.98 }); txt(ctx, ogName(it), tx + 12, ty + 23, 14, Q.col, { bold: true, max: 256 }); txt(ctx, `${Q.name} phẩm · ${ogKind(it)} bậc ${it.t} · +${it.lv || 0}`, tx + 12, ty + 42, 11.5, DIM); K.forEach((a, i) => txt(ctx, `${a.sub ? '◆ ' : ''}${a.name} ${a.txt}`, tx + 12, ty + 62 + i * 19, 12.5, a.sub ? '#cbb8ff' : INK)); }
}
// phân thân của người chơi thật (dựng từ dữ liệu đang xem) để đấu thử với máy
const ghostOf = (I, V) => ({ id: 0, n: I.name, cls: I.d.cls, br: I.d.br || 'p', lv: I.d.lv, st: V.st, S: V.S, pw: V.pw, of: V.of, vt: V.vk ? V.vk.tier : 0, ti: TB[I.d.title] || null, bang: null });
