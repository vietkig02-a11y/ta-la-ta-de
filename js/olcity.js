// Bản Online · lối Hiệp Sĩ Online:
// · KHU: mỗi bản đồ có Khu 1–6 (chỉ thấy người cùng khu). Khu 2 = Khu Tiên Thạch: 5 tiên thạch được 1 giờ (chỉ trừ giờ khi đang ở khu 2),
//   kinh nghiệm ×1.5, đồ hiếm ×2.
// · TIÊN THẠCH: đơn vị quý. Có được: xong cả bảng nhiệm vụ hàng ngày (+1/ngày) · nạp (chưa mở). Tiêu ở Kỳ Trân Các và Khu 2.
// · NPC CHỨC NĂNG: bảng chọn chức năng như Hiệp Sĩ Online (thợ rèn, thủ kho, sứ giả truyền tống, Kỳ Trân Các, ngự thú, bang hội, phó bản).
// · KHO ĐỒ (thủ kho) · THÁP TRUYỀN TỐNG (bảng đi các thành lớn) · XEM THÔNG TIN người chơi khác.
import { W, H, bus, input, assets } from './core.js?v=060755';
import { addText, addFx, pfx, PFX } from './combat.js?v=060755';
import { ui, button, toast, note, FONT, startDialog, portrait } from './ui.js?v=060755';
import { save } from './quest.js?v=060755';
import { atlases } from './entities.js?v=060755';
import { idlePose } from './sprites.js?v=060755';
import { SCENES } from './data.js?v=060755';
import { OL_CLASSES, OL_ITEMS, OL_SAFE, OL_MAPS, OL_SECT, olHome, olTitle } from './oldata.js?v=060755';
import { OG_SLOTS, OG_Q, OG_STAT, ogState, ogIcon, ogName, ogStats, ogReq, ogPct, ogMake, ogTierOfLv } from './olgear.js?v=060755';
import { giveGem, GEMS, gemIcon, gemName } from './olextra.js?v=060755';
import { panel, gbar, orb, badge, txt, GOLD, INK, DIM, rgb } from './olui.js?v=060755';
import { skImg } from './olskfx.js?v=060755';
import { OL_MATS, OL_MATS2, matsOf, giveMat } from './olbreak.js?v=060755';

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
  if (art && art.startsWith('x16_')) skImg(art.slice(4));
  const m = PFX[art], im = assets.img['pfx/pfx_' + art + '_b'] || assets.img['pfx/pfx_' + art];
  if (m && im) { const t = performance.now() / 1000, i = Math.floor(t * m.fps) % m.n, sx = (i % m.cols) * m.fw, sy = Math.floor(i / m.cols) * m.fh, k = Math.min((w - 20) / m.fw, (h - 20) / m.fh) * 0.95;
    ctx.globalCompositeOperation = m.add === false ? 'source-over' : 'lighter'; ctx.drawImage(im, sx, sy, m.fw, m.fh, x + w / 2 - m.fw * k / 2, y + h / 2 - m.fh * k / 2, m.fw * k, m.fh * k); }
  ctx.restore(); ctx.strokeStyle = 'rgba(217,181,106,0.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.stroke(); }
const fmt = n => Math.round(n).toLocaleString('vi-VN');
export const K2_COST = 5, K2_MS = 3600 * 1000, KHU_N = 6;
const ost = st => { const o = st.ol; o.tt = o.tt || 0; o.khu = o.khu || 1; o.k2Ms = o.k2Ms || 0; o.kho = o.kho || { gear: [], items: {} }; return o; };
export const khuOf = st => (st && st.ol && st.ol.khu) || 1;
// hệ số khu 2 (online.js nhân kinh nghiệm; olgear.js tăng phẩm hiếm)
globalThis.__olKhuExp = st => khuOf(st) === 2 ? 1.5 : 1;
globalThis.__olKhuRare = st => khuOf(st) === 2 ? 2 : 1;

export function askKhu(game) { if (globalThis.__olNetOn && globalThis.__olNetOn()) globalThis.__olSend({ t: 'khu', s: game.scene.id }); }
// ---------- đổi khu ----------
export function setKhu(game, k) {
  const o = ost(game.state), p = game.player; if (k === o.khu) { ui.panel = null; return; }
  if (k === 2 && !(o.k2Ms > 0)) { if (o.tt < K2_COST) { toast(`Vào Khu 2 cần ${K2_COST} tiên thạch (đang có ${o.tt}). Nhận tiên thạch: xong cả bảng nhiệm vụ ngày.`, false); return; }
    o.tt -= K2_COST; o.k2Ms = K2_MS; toast(`−${K2_COST} tiên thạch · Khu Tiên Thạch 60 phút: kinh nghiệm ×1.5, đồ hiếm ×2`, true); }
  o.khu = k; ui.panel = null; respawnMobs(game);
  if (p) { addFx('ring', p.x, p.y - 20, { color: k === 2 ? '#ffd76a' : '#9fe6ff', life: 0.7 }); pfx('g_tim', p.x, p.y - 30, { s: 0.8, world: true }); addText(p.x, p.y - 150, `Khu ${k}${k === 2 ? ' · Tiên Thạch' : ''}`, k === 2 ? '#ffd76a' : '#bfe3ff', 20); }
  bus.emit('sfx', 'dash'); save(game.state);
}
function respawnMobs(game) { game.enemies = game.enemies.filter(e => e.group !== 'ol' || game._dg); if (game._ol) game._ol.anc = null; }
export function khuTick(game, dt) {
  const o = game.state.ol; if (!o) return; ost(game.state);
  if (o.khu === 2 && game.scene && OL_MAPS[String(game.scene.id).replace(/_boss$/, '')] && !game._dg) { o.k2Ms = Math.max(0, o.k2Ms - dt * 1000); if (o.k2Ms <= 0) { o.khu = 1; respawnMobs(game); toast('Hết giờ Khu Tiên Thạch · về Khu 1', false); save(game.state); } }
}
// thưởng tiên thạch khi xong cả bảng nhiệm vụ ngày (olquest.js phát sự kiện)
bus.on('ol_daily_all', () => { const g = G(); if (!g || !g.state.ol) return; ost(g.state).tt += 1; toast('Xong cả bảng nhiệm vụ hôm nay: +1 Tiên Thạch', true); save(g.state); });

// ---------- BẢNG CHỌN KHU ----------
export function drawKhuPanel(ctx, game) {
  const o = ost(game.state), net = globalThis.__olNetOn && globalThis.__olNetOn(), N = globalThis.__olNET && globalThis.__olNET.khu;
  const w = 640, h = 430, x = W / 2 - w / 2, y = H / 2 - h / 2;
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.96 });
  txt(ctx, `Chọn Khu · ${game.scene.def.name}`, x + w / 2, y + 34, 20, GOLD, { align: 'center', bold: true });
  button(ctx, '✕', x + w - 44, y + 10, 32, 28, () => { ui.panel = null; }, { size: 13 });
  txt(ctx, net ? 'Mỗi khu là một bản sao bản đồ: chỉ gặp người chơi cùng khu.' : 'Chơi một mình: khu chỉ đổi lượt quái. Khu 2 vẫn có thưởng thêm.', x + w / 2, y + 58, 12, DIM, { align: 'center' });
  for (let k = 1; k <= KHU_N; k++) { const cx = x + 24 + ((k - 1) % 3) * 200, cy = y + 76 + Math.floor((k - 1) / 3) * 130, cur = o.khu === k, gold = k === 2;
    ctx.fillStyle = cur ? 'rgba(255,220,140,0.16)' : gold ? 'rgba(255,200,80,0.08)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(cx, cy, 188, 118, 10); ctx.fill();
    ctx.strokeStyle = gold ? '#ffcf6a' : cur ? GOLD : 'rgba(217,181,106,0.3)'; ctx.lineWidth = gold ? 2 : 1; ctx.stroke();
    txt(ctx, `Khu ${k}`, cx + 14, cy + 28, 18, gold ? '#ffd76a' : INK, { bold: true }); if (gold) txt(ctx, 'Tiên Thạch', cx + 174, cy + 28, 12, '#ffd76a', { align: 'right', bold: true });
    const n = N && N.s === game.scene.id ? N.n[k - 1] : null, full = n != null && n >= 30;
    txt(ctx, n == null ? (net ? 'đang hỏi…' : '—') : `${n} người${full ? ' · đông' : n >= 15 ? ' · khá đông' : ''}`, cx + 14, cy + 50, 12, full ? '#ff9a7a' : n >= 15 ? '#ffcf6a' : '#9fe68a');
    if (gold) txt(ctx, o.k2Ms > 0 ? `Còn ${Math.floor(o.k2Ms / 60000)} phút (chỉ trừ ở bãi quái)` : `${K2_COST} tiên thạch / 60 phút`, cx + 14, cy + 70, 11, '#ffe9b0'), txt(ctx, 'Kinh nghiệm ×1.5 · đồ hiếm ×2', cx + 14, cy + 86, 11, '#ffcf8a');
    if (cur) txt(ctx, '● Đang ở', cx + 94, cy + 108, 12, '#9fe68a', { align: 'center', bold: true });
    else button(ctx, gold && !(o.k2Ms > 0) ? `Vào · ${K2_COST} ✦` : 'Vào', cx + 44, cy + 90, 100, 24, () => setKhu(game, k), { size: 12, primary: gold }); }
  txt(ctx, `Tiên thạch: ${o.tt}`, x + 24, y + h - 18, 14, '#ffd76a', { bold: true });
  button(ctx, 'Kỳ Trân Các', x + w - 270, y + h - 40, 120, 28, () => { ui.panel = 'olkytran'; }, { size: 12 });
  button(ctx, 'Nạp tiên thạch', x + w - 144, y + h - 40, 120, 28, () => { ui.panel = 'olnap'; }, { size: 12 });
}

// ---------- KỲ TRÂN CÁC (đổi tiên thạch) ----------
const KYTRAN = [
  { name: '3 Song Bội Kinh Nghiệm Đan', tt: 1, give: (g, o) => { o.items.dbl = (o.items.dbl || 0) + 3; } },
  { name: '5 Tiên Lộ Hoàn', tt: 1, give: (g, o) => { o.items.tienlo = (o.items.tienlo || 0) + 5; } },
  { name: '25 Đá cường hóa', tt: 1, give: (g, o) => { ogState(g.state).stone += 25; } },
  { name: '5 Đá may mắn', tt: 1, give: (g, o) => { o.items.da_mm = (o.items.da_mm || 0) + 5; } },
  { name: '2 Bùa bảo hộ (đập đồ)', tt: 2, give: (g, o) => { o.items.bua_bh = (o.items.bua_bh || 0) + 2; } },
  { name: '2 Ngọc cấp 3 ngẫu nhiên', tt: 2, give: (g, o) => { for (let i = 0; i < 2; i++) giveGem(g.state, GEMS[Math.floor(Math.random() * GEMS.length)].id + 3, 1); } },
  { name: 'Trứng linh thú Bảo phẩm', tt: 3, give: (g, o) => { o.pets = o.pets || { list: [], active: null, eggs: [0, 0, 0, 0], seq: 1 }; o.pets.eggs[2] = (o.pets.eggs[2] || 0) + 1; } },
  { name: '1 trang bị Huyền phẩm theo cấp', tt: 3, give: (g, o) => { const it = ogMake(g.state, null, ogTierOfLv(o.lv), 3); ogState(g.state).bag.push(it); note(`Nhận ${ogName(it)}`, [255, 210, 120]); } },
  { name: 'Vé Khu Tiên Thạch 60 phút', tt: 5, give: (g, o) => { o.k2Ms = (o.k2Ms || 0) + K2_MS; } },
];
export function drawKytranPanel(ctx, game) {
  const o = ost(game.state), w = 620, h = 140 + KYTRAN.length * 58, x = W / 2 - w / 2, y = H / 2 - h / 2;
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.96 });
  txt(ctx, 'Kỳ Trân Các', x + w / 2, y + 34, 21, GOLD, { align: 'center', bold: true }); button(ctx, '✕', x + w - 44, y + 10, 32, 28, () => { ui.panel = null; }, { size: 13 });
  txt(ctx, `Tiên thạch: ${o.tt} ✦`, x + w / 2, y + 60, 15, '#ffd76a', { align: 'center', bold: true });
  KYTRAN.forEach((it, i) => { const yy = y + 78 + i * 58; ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(x + 20, yy, w - 40, 50, 8); ctx.fill();
    txt(ctx, it.name, x + 36, yy + 31, 15, INK, { bold: true }); txt(ctx, `${it.tt} ✦`, x + w - 170, yy + 31, 15, '#ffd76a', { bold: true, align: 'right' });
    button(ctx, 'Đổi', x + w - 140, yy + 10, 100, 30, () => { if (o.tt < it.tt) return toast('Không đủ tiên thạch.', false); o.tt -= it.tt; it.give(game, o); toast(`Đổi được: ${it.name}`, true); bus.emit('sfx', 'upgrade'); save(game.state); }, { size: 13, primary: o.tt >= it.tt }); });
  button(ctx, 'Nạp tiên thạch', x + w / 2 - 70, y + h - 46, 140, 30, () => { ui.panel = 'olnap'; }, { size: 13 });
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

// ---------- KHO ĐỒ (thủ kho): gửi / rút trang bị, 60 ô ----------
export const KHO_MAX = 60;
export function drawKhoPanel(ctx, game) {
  const st = game.state, o = ost(st), g = ogState(st), w = 1080, h = 560, x = W / 2 - w / 2, y = H / 2 - h / 2;
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.96 });
  txt(ctx, 'Kho Đồ', x + w / 2, y + 34, 21, GOLD, { align: 'center', bold: true }); button(ctx, '✕', x + w - 44, y + 10, 32, 28, () => { ui.panel = null; }, { size: 13 });
  txt(ctx, 'Bấm món trong túi để gửi vào kho, bấm món trong kho để rút ra. Đồ đang mặc không gửi được.', x + w / 2, y + 58, 12, DIM, { align: 'center' });
  const isOn = it => Object.values(g.on).includes(it.uid), bag = g.bag.filter(it => !isOn(it)), S = 54, cols = 9;
  const grid = (list, gx, title, cap, onPick) => { txt(ctx, `${title} ${list.length}/${cap}`, gx, y + 92, 15, GOLD, { bold: true });
    for (let i = 0; i < 54; i++) { const cx = gx + (i % cols) * (S + 4), cy = y + 104 + Math.floor(i / cols) * (S + 4), it = list[i];
      if (!it) { ctx.fillStyle = 'rgba(255,255,255,0.04)'; ctx.beginPath(); ctx.roundRect(cx, cy, S, S, 6); ctx.fill(); continue; }
      ogIcon(ctx, it, cx, cy, S); ui.buttons.push({ x: cx, y: cy, w: S, h: S, onClick: () => onPick(it) }); } };
  grid(bag, x + 24, 'Túi', 80, it => { if (o.kho.gear.length >= KHO_MAX) return toast('Kho đầy.', false); g.bag = g.bag.filter(b => b !== it); o.kho.gear.push(it); bus.emit('sfx', 'pop'); save(st); });
  grid(o.kho.gear, x + w / 2 + 12, 'Kho', KHO_MAX, it => { if (g.bag.length >= 80) return toast('Túi đầy.', false); o.kho.gear = o.kho.gear.filter(b => b !== it); g.bag.push(it); bus.emit('sfx', 'pop'); save(st); });
}

// ---------- THÁP TRUYỀN TỐNG ----------
export const TELE = [
  { id: 'ol_matinh', name: 'Ma Tình Tông · Vân Đài', lv: 1, cost: 0, at: 'tower' },
  { id: 'ol_vanson', name: 'Thành Vân Sơn', lv: 1, cost: 50, at: 'start' },
  { id: 'ol_lacduong', name: 'Lạc Dương Đế Thành', lv: 10, cost: 200, at: 'start', city: true },
  { id: 'ol_kimlang', name: 'Kim Lăng Thương Thành', lv: 15, cost: 300, at: 'start', city: true },
  { id: 'ol_thienkiem', name: 'Thiên Kiếm Sơn Thành', lv: 20, cost: 400, at: 'start', city: true },
  { id: 'ol_vanyeu', name: 'Vạn Yêu Cốc · bản đồ boss', lv: 12, cost: 500, at: 'start', boss: true },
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
  { id: 'ol_cho', name: 'Vạn Bảo Phường · chợ giao dịch', lv: 5, cost: 100, at: 'start', city: true },
  { id: 'ol_thuongthanh', name: 'Thượng Thành · tiên giới', lv: 50, cost: 1500, at: 'start', city: true },
  { id: 'ol_tiencung', name: 'Cửu Trọng Tiên Cung · tiên cảnh', lv: 90, cost: 3000, at: 'start', city: true, dp: 2 },
];
// tông môn nào cũng dịch chuyển qua lại được
const SECT_TELE = Object.entries(OL_SECT).map(([id, [nm, sq]]) => ({ id, name: `${nm} · ${sq}`, lv: 1, cost: 150, at: 'start', sect: true }));
globalThis.__olTELE = [...TELE, ...SECT_TELE.filter(s => !TELE.some(t => t.id === s.id))];   // cho lối chỉ đường (olmain) tính cả truyền tống
const teleList = game => { const h = olHome(game.state.ol), S = OL_SECT[h] || OL_SECT.ol_matinh; return [{ ...TELE[0], id: h, name: `${S[0]} · ${S[1]} (tông môn)` }, ...SECT_TELE.filter(s => s.id !== h), ...TELE.slice(1).filter(t => !OL_SECT[t.id])]; };
export function drawTelePanel(ctx, game) {
  const o = game.state.ol, TL = teleList(game), rows = Math.ceil(TL.length / 3), RH = Math.min(58, (H - 110) / rows), w = 1240, h = 92 + rows * RH, x = W / 2 - w / 2, y = H / 2 - h / 2, cw = (w - 56) / 3, SC = SCENES;
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.96 });
  txt(ctx, game.scene.def.teleName || 'Tháp Truyền Tống', x + w / 2, y + 34, 21, GOLD, { align: 'center', bold: true }); button(ctx, '✕', x + w - 44, y + 10, 32, 28, () => { ui.panel = null; }, { size: 13 });
  txt(ctx, `Bạc: ${fmt(o.gold)} · chọn nơi muốn tới`, x + w / 2, y + 58, 13, '#ffd76a', { align: 'center' });
  TL.forEach((d, i) => { const cx = x + 20 + Math.floor(i / rows) * (cw + 8), yy = y + 72 + (i % rows) * RH, here = game.scene.id === d.id, ready = !!SC[d.id], asc = !d.dp || (+o.dp || 0) >= d.dp, ok = o.lv >= d.lv && ready && asc;
    ctx.fillStyle = here ? 'rgba(159,230,138,0.1)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(cx, yy, cw, RH - 6, 8); ctx.fill();
    txt(ctx, (d.boss ? '☠ ' : d.hunt ? '⚔ ' : d.city ? '🏯 ' : '⛩ ') + d.name, cx + 12, yy + 22, 14, ok ? INK : DIM, { bold: true, max: cw - 134 }); txt(ctx, !ready ? 'Đang xây dựng' : o.lv < d.lv ? `Cần cấp ${d.lv}` : !asc ? 'Cần vượt Đăng Tiên Kiếp' : d.cost ? `${d.cost} bạc` : 'Miễn phí', cx + 12, yy + 38, 11, !ready || o.lv < d.lv || !asc ? '#ff9a7a' : DIM);
    if (here) txt(ctx, '● Đang ở đây', cx + cw - 62, yy + 32, 13, '#9fe68a', { align: 'center', bold: true });
    else button(ctx, 'Truyền tống', cx + cw - 118, yy + 12, 108, 30, () => teleport(game, d), { size: 13, primary: ok && o.gold >= d.cost }); });
}
globalThis.__olTeleTo = (game, d) => teleport(game, d);
export function teleport(game, d) {
  const o = game.state.ol, SC = SCENES; if (!SC[d.id]) return toast('Thành này đang xây dựng.', false);
  if (o.lv < d.lv) return toast(`Cần cấp ${d.lv}.`, false); if (d.dp && (+o.dp || 0) < d.dp) return toast('Tiên cảnh chỉ mở cho người đã vượt Đăng Tiên Kiếp (cấp 90).', false); if (o.gold < d.cost) return toast('Không đủ bạc.', false);
  o.gold -= d.cost; ui.panel = null; const p = game.player; if (p) pfx('g_tim', p.x, p.y - 30, { s: 1.2, world: true }); bus.emit('sfx', 'soul');
  const sp = SC[d.id].spawn || {}; setTimeout(() => globalThis.__tldLoadScene(d.id, sp[d.at] ? d.at : Object.keys(sp)[0]), 350);
}

// ---------- NPC CHỨC NĂNG ----------
// mỗi NPC: lời chào + các nút chức năng (mở bảng tương ứng)
const open = p => g => { ui.panel = p; };
// thương hội Vạn Bảo: đổi nguyên liệu đột phá, bán nguyên liệu dư, mua đá rèn
const matName = id => ([...OL_MATS, ...OL_MATS2].find(m => m.id === id) || { name: id }).name;
const trade = (from, n, to, k) => game => { const o = game.state.ol, M = matsOf(o); if ((M[from] || 0) < n) return toast(`Chưa đủ ${matName(from)} (đang có ${M[from] || 0}/${n}).`, false);
  M[from] -= n; giveMat(game, to, k); bus.emit('sfx', 'ding'); save(game.state); };
export const NPC_FN = {
  ol_trao: { greet: 'Nguyên liệu đột phá dư thì đổi lấy thứ còn thiếu.', opts: [
    ['Đổi 10 Lôi Tinh → 1 Yêu Đan', trade('loitinh', 10, 'yeudan', 1)],
    ['Đổi 3 Yêu Đan → 1 Thiên Liên', trade('yeudan', 3, 'thienlien', 1)],
    ['Bán 5 Lôi Tinh · nhận 4.000 bạc', game => { const o = game.state.ol, M = matsOf(o); if ((M.loitinh || 0) < 5) return toast(`Chưa đủ Lôi Tinh (đang có ${M.loitinh || 0}/5).`, false); M.loitinh -= 5; o.gold += 4000; bus.emit('sfx', 'ding'); toast('+4.000 bạc'); save(game.state); }],
    ['Đổi 12 Huyền Tinh → 2 Ngọc Tủy (đăng tiên)', trade('huyentinh', 12, 'ngoctuy', 2)],
    ['Đổi 4 Ngọc Tủy → 1 Long Châu (đăng tiên)', trade('ngoctuy', 4, 'longchau', 1)],
    ['Mua 10 Đá cường hóa · 8.000 bạc', game => { const o = game.state.ol; if (o.gold < 8000) return toast('Không đủ bạc.', false); o.gold -= 8000; ogState(game.state).stone += 10; bus.emit('sfx', 'ding'); toast('+10 Đá cường hóa'); save(game.state); }],
    ['Xem bảng Đột phá', open('olbreak')]] },
  ol_thoren: { greet: 'Binh khí, giáp trụ cần rèn luyện mới bền. Ngươi muốn làm gì?', opts: [['⚒ Đập đồ · cường hóa +15', open('olforge')], ['Mua 1 Đá may mắn · 3.000 bạc', g => { const o = g.state.ol; if (o.gold < 3000) return toast('Không đủ bạc.', false); o.gold -= 3000; o.items.da_mm = (o.items.da_mm || 0) + 1; toast('Mua được 1 Đá may mắn.', true); }], ['Hành trang · phân giải', g => { ui.bagTab = 'bag'; ui.panel = 'olbag'; }], ['Khảm ngọc · hợp ngọc', open('olgem')], ['Kho đồ', open('olkho')]] },
  ol_thuongnhan: { greet: 'Hàng tốt giá phải chăng, khách quan xem qua!', opts: [['Mua đan dược', g => { ui.olShop = 'ol_thuongnhan'; ui.panel = 'olshop'; }], ['Bán · phân giải trang bị', g => { ui.bagTab = 'bag'; ui.panel = 'olbag'; }]] },
  ol_duocsu: { greet: 'Thảo dược Hậu Sơn hái về đều qua tay lão.', opts: [['Mua đan dược', g => { ui.olShop = 'ol_duocsu'; ui.panel = 'olshop'; }], ['Thuốc tự động', open('olvital')]] },
  ol_suGia: { greet: 'Tháp Truyền Tống nối các đại thành. Ngươi muốn đi đâu?', opts: [['Truyền tống', open('oltele')], ['Chọn khu', g => { askKhu(g); ui.panel = 'olkhu'; }]] },
  ol_thuKho: { greet: 'Đồ quý cứ gửi ở đây, lão giữ cẩn thận.', opts: [['Mở kho đồ', open('olkho')]] },
  ol_kyTran: { greet: 'Kỳ Trân Các chỉ nhận Tiên Thạch. Bảo vật trong các đều là hàng hiếm.', opts: [['Kỳ Trân Các', open('olkytran')], ['Nạp tiên thạch', open('olnap')], ['Vào Khu Tiên Thạch', g => { ui.panel = 'olkhu'; }]] },
  ol_nguThu: { greet: 'Linh thú cần chăm, tọa kỵ cần luyện. Ngươi cần gì?', opts: [['Linh thú · tọa kỵ', open('olpet')]] },
  ol_bangHoi: { greet: 'Muốn lập bang hay tìm bang, cứ nói với ta.', opts: [['Bang hội', open('olclan')], ['Tổ đội', open('olparty')]] },
  ol_phoBan: { greet: 'Ải Thử Luyện mỗi ngày mở hai lượt. Dám vào thử không?', opts: [['Phó bản', open('oldg')], ['Thăng cấp · quà mốc', open('ollevel')], ['Danh hiệu', open('oltitle')]] },
};
export function npcMenu(game, n) { const id = n.def && n.def.id, F = NPC_FN[(n.def && n.def.fn) || id]; if (!F) return false; ui.olNpc = { id, name: n.label || (n.def && n.def.label) || '', F, greet: n.def.greet }; ui.panel = 'olnpc'; return true; }
export function drawNpcPanel(ctx, game) {
  const N = ui.olNpc; if (!N) { ui.panel = null; return; } const F = N.F, w = 640, h = 150 + F.opts.length * 46, x = W / 2 - w / 2, y = H - h - 30;
  panel(ctx, x, y, w, h, { alpha: 0.95 });
  const npc = (game.npcs || []).find(q => q.def && q.def.id === N.id), A = npc && npc.atlas;
  if (A) A.draw(ctx, 'walk', 0, 0, x + 70, y + h - 16, 1.1); txt(ctx, N.name, x + 140, y + 32, 18, GOLD, { bold: true });
  txt(ctx, N.greet || F.greet, x + 140, y + 60, 14, INK, { max: w - 160 });
  F.opts.forEach(([nm, fn], i) => button(ctx, nm, x + 140, y + 80 + i * 46, w - 170, 38, () => fn(game), { size: 14, primary: i === 0 }));
  button(ctx, 'Đóng', x + w - 110, y + 10, 90, 28, () => { ui.panel = null; }, { size: 12 });
}

// ---------- XEM THÔNG TIN NGƯỜI CHƠI ----------
const WALK = { tadiem: 'tadiem', duchongnhan: 'duchongnhan', tantamtu: 'tantamtu', tadaouan: 'nv_tadaouan', nguykhisuong: 'nv_nguykhisuong', covandao: 'covandao' };
export function drawInspPanel(ctx, game) {
  const I = ui.olInsp, w = 900, h = 560, x = W / 2 - w / 2, y = H / 2 - h / 2; ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 0.96 });
  button(ctx, '✕', x + w - 44, y + 10, 32, 28, () => { ui.panel = null; ui.olInsp = null; }, { size: 13 });
  if (!I || I.wait || I.err || !I.d) { txt(ctx, I && I.err ? I.err : `Đang xem ${I ? I.name : ''}…`, x + w / 2, y + h / 2, 16, I && I.err ? '#ff9a7a' : INK, { align: 'center' }); return; }
  const d = I.d, C = OL_CLASSES[d.cls] || OL_CLASSES.tadiem, fake = { online: true, ol: { ...d, gold: 0, items: {}, gems: {}, pts: 0, skPts: 0, exp: 0, gear: d.gear, auto: {} } };
  let S = null; try { S = globalThis.__olStats(fake, null); } catch (e) {}
  txt(ctx, I.name, x + 24, y + 36, 22, rgb(C.col), { bold: true }); txt(ctx, `${C.name} · Cấp ${d.lv} · ${olTitle(d.lv)}`, x + 24, y + 58, 13, INK);
  txt(ctx, `${I.clan ? 'Bang ' + I.clan : 'Chưa vào bang'}${I.ti ? ' · 「' + I.ti + '」' : ''} · ${I.online ? '● đang online' : '○ offline'}`, x + 24, y + 78, 12, I.online ? '#9fe68a' : DIM);
  // model + ô trang bị
  const mx = x + 24, my = y + 92, mw = 420, mh = 380; ctx.fillStyle = 'rgba(255,255,255,0.035)'; ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 12); ctx.fill();
  const A = atlases[WALK[d.cls]] || atlases.tadiem; if (A) { const q = A.m.anims.idle ? idlePose(A, ui, 0) : ['walk', 0]; A.draw(ctx, q[0], 0, q[1], mx + mw / 2, my + mh - 40, 2.0); }
  const on = (d.gear && d.gear.on) || {}, bag = (d.gear && d.gear.bag) || [], SS = 58; let hover = null;
  OG_SLOTS.forEach(([sl, nm], i) => { const sx = i < 5 ? mx + 10 : mx + mw - 10 - SS, sy = my + 12 + (i % 5) * 72, it = bag.find(b => b.uid === on[sl]);
    if (it) { ogIcon(ctx, it, sx, sy, SS); if (input.mouse.x > sx && input.mouse.x < sx + SS && input.mouse.y > sy && input.mouse.y < sy + SS) hover = { it, sx, sy }; }
    else { ctx.strokeStyle = 'rgba(217,181,106,0.35)'; ctx.setLineDash([4, 4]); ctx.strokeRect(sx + 1, sy + 1, SS - 2, SS - 2); ctx.setLineDash([]); txt(ctx, nm, sx + SS / 2, sy + SS / 2 + 4, 10, 'rgba(217,181,106,0.6)', { align: 'center', max: SS - 4 }); } });
  // chỉ số
  const rx = x + 470; txt(ctx, 'Chỉ số', rx, y + 116, 16, GOLD, { bold: true });
  if (S) [['Công lực', S.atk], ['Phòng thủ', S.def], ['Khí huyết', fmt(S.hp)], ['Chân khí', fmt(S.mp)], ['Chí mạng', S.crit + '%'], ['Né tránh', S.dodge + '%'], ['Xuyên giáp', S.pen + '%'], ['Tốc chạy', Math.round(S.spd)]]
    .forEach(([a, b], i) => { const yy = y + 128 + i * 28; ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.06)'; ctx.fillRect(rx, yy, 400, 24); txt(ctx, a, rx + 10, yy + 17, 13, DIM); txt(ctx, String(b), rx + 390, yy + 17, 13, INK, { align: 'right', bold: true }); });
  const worn = OG_SLOTS.map(([sl]) => bag.find(b => b.uid === on[sl])).filter(Boolean), sc = worn.reduce((a, it) => a + (it.t * 10 + it.q * 6 + (it.lv || 0) * 3), 0);
  txt(ctx, `Lực chiến ước tính: ${fmt((S ? S.atk * 3 + S.hp / 4 + S.def * 5 : 0) + sc * 10)}`, rx, y + 376, 15, '#ffcf6a', { bold: true });
  txt(ctx, `Đã hạ ${fmt(d.kills || 0)} quái · thắng PK ${(d.ach && d.ach.pk) || 0} trận`, rx, y + 400, 12, DIM);
  if (globalThis.__olNetOn && globalThis.__olNetOn()) { button(ctx, 'Mời tổ đội', rx, y + h - 70, 120, 32, () => { globalThis.__olSend({ t: 'pinv', to: I.name }); }, { size: 12 });
    button(ctx, 'Nhắn riêng', rx + 130, y + h - 70, 120, 32, () => { ui.panel = null; globalThis.__olOpenChat && globalThis.__olOpenChat(); }, { size: 12 }); }
  if (hover) { const { it } = hover, s = ogStats(it), Q = OG_Q[it.q], tx = Math.min(x + w - 290, hover.sx + 70), ty = hover.sy; panel(ctx, tx, ty, 270, 60 + Object.keys(s).length * 18, { r: 8 });
    txt(ctx, ogName(it), tx + 12, ty + 22, 14, Q.col, { bold: true, max: 246 }); txt(ctx, `${Q.name} phẩm · bậc ${it.t} · +${it.lv || 0}`, tx + 12, ty + 40, 11, DIM);
    Object.entries(s).forEach(([k, v], i) => txt(ctx, `${OG_STAT[k]} ${ogPct(k, v)}`, tx + 12, ty + 60 + i * 18, 12, INK)); }
}
