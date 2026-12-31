// Bản Online · TÍNH NĂNG THÊM (lối Hiệp Sĩ Online)
// · KHẢM NGỌC: 6 loại ngọc × 5 cấp, trang bị có lỗ khảm theo phẩm, ghép 3 viên cùng loại cùng cấp → 1 viên cấp cao hơn
// · HỢP THÀNH: 3 món cùng bậc, cùng phẩm (không mặc, không khóa) → 1 món phẩm cao hơn
// · PHÓ BẢN Ải Thử Luyện: 2 lượt mỗi ngày, 5 đợt quái theo cấp người chơi, đợt cuối có boss, giới hạn 5 phút
// · ĐIỂM DANH 7 ngày + QUÀ ONLINE theo số phút chơi trong ngày
import { gioSv, ngayK2 } from './olgio.js?v=742025';
import { KIN } from './hk.js?v=742025';
import { gemTru, gemGanKhoa } from './olkhoa.js?v=742025';
import { soLan, nutSoLan, muaPhan } from './olmua.js?v=742025';
import { cell } from './olart.js?v=742025';
import { W, H, bus, assets } from './core.js?v=742025';
import { addText, pfx } from './combat.js?v=742025';
import { ui, button, toast, note, FONT } from './ui.js?v=742025';
import { save } from './quest.js?v=742025';
import { capTrum } from './olluat.js?v=742025';
import { PNU, olExpNeed, olExpMoc, olXp, olXpPt, olCap, OL_MAPS, OL_ITEMS, olMobGold } from './oldata.js?v=742025';
import { olState, olGainExp, spawnMob, olRefresh } from './online.js?v=742025';
import { OF_MATS, ofMatIcon } from './olforge.js?v=742025';
import { ogState, ogMake, ogGive, ogName, ogTierOfLv, OG_Q, OG_SLOTS, laThem } from './olgear.js?v=742025';

const GOLD = '#d9b56a', INK = '#f3e9d2', DIM = '#b9ab8e';
function text(ctx, s, x, y, sz = 16, col = INK, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 4; ctx.fillText(s, x, y, o.max); ctx.shadowBlur = 0; }
const G = () => KIN.__tldGame;
const today = t => ngayK2(t);
const rand = (a, b) => a + Math.random() * (b - a);
const fmt = n => Math.round(n).toLocaleString('vi-VN');
function frame(ctx, title, w = 940, h = 580) {
  const x = W / 2 - w / 2, y = H / 2 - h / 2 - 10;
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(24,16,10,0.97)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, title, x + w / 2, y + 36, 24, GOLD, { align: 'center', bold: true });
  button(ctx, '✕', x + w - 46, y + 12, 34, 30, () => { ui.panel = null; }, { size: 14 });
  return [x, y, w, h];
}

import { olBossOf } from './olquai.js?v=742025';
import { pillOf } from './olvital.js?v=742025';
// =================== NGỌC ===================
// v: giá trị theo cấp 1…5 (cộng thẳng, không ăn vào trần 80% của trang bị)
export const GEMS = [
  { id: 'ruby', name: 'Hồng Ngọc', stat: 'Tấn công', col: [255, 80, 80], k: 'atkf', v: [6, 14, 26, 42, 60] },
  { id: 'sapphire', name: 'Lam Ngọc', stat: 'Chân khí', col: [90, 150, 255], k: 'mpf', v: [25, 58, 108, 176, 260] },
  { id: 'emerald', name: 'Lục Ngọc', stat: 'Khí huyết', col: [90, 220, 120], k: 'hpf', v: [150, 340, 640, 1040, 1540] },
  { id: 'topaz', name: 'Hoàng Ngọc', stat: 'Chí mạng', col: [255, 210, 80], k: 'crit', v: [0.3, 0.6, 0.95, 1.35, 1.8], u: 1 },
  { id: 'amethyst', name: 'Tử Ngọc', stat: 'Phòng thủ', col: [190, 120, 255], k: 'def', v: [11, 26, 48, 78, 114] },
  { id: 'diamond', name: 'Bạch Ngọc', stat: 'Né đòn', col: [235, 240, 255], k: 'dodge', v: [0.002, 0.004, 0.0065, 0.009, 0.012], u: 100 },
];
const GEM = Object.fromEntries(GEMS.map((g, i) => [g.id, { ...g, i }]));
export const GEM_MAX = 5;
export const gk = (id, L) => `${id}${L}`;
export const gparse = k => ({ id: k.slice(0, -1), L: +k.slice(-1) });
export const gemName = k => { const { id, L } = gparse(k); return `${GEM[id].name} cấp ${L}`; };
const gemVal = k => { const { id, L } = gparse(k); return GEM[id].v[Math.max(0, Math.min(4, L - 1))]; };
export const gemDesc = k => { const g = GEM[gparse(k).id], v = gemVal(k); return `${g.stat} +${g.u ? (v * g.u).toFixed(g.u > 1 ? 2 : 1).replace(/0$/, '').replace('.', ',') + '%' : v.toLocaleString('vi-VN')}`; };
export const sockets = it => laThem(it) ? 0 : [0, 1, 1, 2, 2, 3][it.q] || 0;
export function gemInv(st) { const o = olState(st), G5 = o.gems = o.gems || {}; if (o.gemV !== 1) { o.gemV = 1; const fix = k => { const q = k && gparse(k); return q && q.L > GEM_MAX ? gk(q.id, GEM_MAX) : k; }; for (const k of Object.keys(G5)) { const f = fix(k); if (f !== k) { G5[f] = (G5[f] || 0) + G5[k]; delete G5[k]; } } for (const it of ogState(st).bag) if (it.gems) it.gems = it.gems.map(fix); } return G5; }   // ngọc cao nhất cấp 5: viên cấp 6 của quà cũ quy về cấp 5
export function giveGem(st, k, n = 1, x, y) { const inv = gemInv(st); { const q = gparse(k); if (q.L > GEM_MAX) k = gk(q.id, GEM_MAX); } inv[k] = (inv[k] || 0) + n; if (x != null) addText(x, y - 135, `+${n} ${gemName(k)}`, `rgb(${GEM[gparse(k).id].col.join(',')})`, 15); }
export const randGem = L => gk(GEMS[Math.floor(Math.random() * GEMS.length)].id, L);
// cộng ngọc vào chỉ số trang bị (olgear.ogRecalc gọi)
KIN.__olGemBonus = (st, worn, b) => { for (const it of worn) for (const k of it.gems || []) { if (!k) continue; const g = GEM[gparse(k).id]; if (g) b[g.k] = (b[g.k] || 0) + gemVal(k); } };
export function gemIcon(ctx, k, x, y, s) {
  const { id, L } = gparse(k), g = GEM[id], im = assets.img.ol_gems; if (!g) return;
  if (im) { const c = im.width / 6, r = im.height / 5; ctx.drawImage(im, g.i * c, (L - 1) * r, c, r, x, y, s, s); return; }
  ctx.fillStyle = `rgb(${g.col.join(',')})`; ctx.beginPath(); ctx.moveTo(x + s / 2, y + s * 0.1); ctx.lineTo(x + s * 0.9, y + s * 0.45); ctx.lineTo(x + s / 2, y + s * 0.9); ctx.lineTo(x + s * 0.1, y + s * 0.45); ctx.closePath(); ctx.fill();
  text(ctx, String(L), x + s / 2, y + s * 0.6, s * 0.35, '#222', { align: 'center', bold: true });
}
export function fuseGem(game, k, all) {
  const st = game.state, inv = gemInv(st), o = olState(st), { id, L } = gparse(k); if (L >= GEM_MAX) return;
  let made = 0; const cost = 30 * L;
  while ((inv[k] || 0) >= 3 && o.gold >= cost) { const kh = gemTru(o, k, 3); o.gold -= cost; giveGem(st, gk(id, L + 1)); if (kh) gemGanKhoa(o, gk(id, L + 1)); made++; if (!all) break; }   // có viên khóa trong đó thì viên mới cũng khóa
  if (!made) { toast((inv[k] || 0) < 3 ? 'Cần 3 viên cùng loại cùng cấp.' : `Cần ${cost} bạc.`, false); return; }
  toast(`Ghép thành công ${made} viên ${gemName(gk(id, L + 1))}`, true); bus.emit('sfx', 'ngoc_ok'); save(st);
}
// rơi ngọc
bus.on('enemy_dead', ({ e }) => {
  const game = G(); if (!game || !game.state || !game.state.online || !e || e.olLv == null || e._gemDrop) return; e._gemDrop = true; if (KIN.__olThapCap(e)) return;
  const kind = e.olKind || 'mob', st = game.state, hiL = e.olLv >= 18 ? 2 : 1;
  const gem = (k, x) => { if (KIN.__olLoot) KIN.__olLoot({ cat: 'other', col: GEM[gparse(k).id].col, x, y: e.y, give: (px, py) => giveGem(st, k, 1, px, py), icon: (c, ix, iy, s) => gemIcon(c, k, ix, iy, s) }); else giveGem(st, k, 1, x, e.y); };
  if (e._pnG) { for (let i = 0; i < 3; i++) gem(randGem(Math.min(GEM_MAX, (e.olLv >= 60 ? 3 : 2) + (Math.random() < 0.3 ? 1 : 0))), e.x - 40 + i * 40); return; }
  if (e._pn) { if (Math.random() < (kind === 'elite' ? PNU.ngocE : PNU.ngoc) * (KIN.__olPhuLuck ? KIN.__olPhuLuck(st) : 1)) gem(randGem(hiL + (e.olLv >= 60 && Math.random() < 0.25 ? 1 : 0)), e.x); return; }
  if (kind === 'boss') { for (let i = 0; i < 2; i++) gem(randGem(Math.random() < 0.4 ? hiL + 1 : hiL), e.x + i * 40); }
  else if (Math.random() < (kind === 'elite' ? 0.3 : 0.025) * (e._dgMob ? 2.5 : 1) * (e._vl ? 3 : 1) * (KIN.__olPhuLuck ? KIN.__olPhuLuck(st) : 1)) gem(randGem(kind === 'elite' && Math.random() < 0.3 ? hiL + 1 : hiL), e.x);
});

// đồ lặt vặt rơi thêm: thuốc, đá cường hóa, thỉnh thoảng ngọc (đều được Tự nhặt gom)
bus.on('enemy_dead', ({ e }) => {
  const game = G(); if (!game || !game.state || !game.state.online || !e || e.olLv == null || e._exDrop) return; e._exDrop = true; if (KIN.__olThapCap(e)) return;
  const kind = e.olKind || 'mob', st = game.state, o = olState(st);
  if (!KIN.__olLoot || Math.random() > (kind === 'boss' ? 1 : kind === 'elite' ? 0.35 : 0.16) * (e._vl ? 3 : 1) * (KIN.__olPhuLuck ? KIN.__olPhuLuck(st) : 1)) return;
  for (let i = 0, n = kind === 'boss' ? 3 : 1; i < n; i++) {
    const r = Math.random(), x = e.x + (i - (n - 1) / 2) * 46, y = e.y;
    if (r < 0.65) {
      const id = pillOf(o.lv, r < 0.4 ? 'hp' : 'mp'), I = OL_ITEMS[id];
      KIN.__olLoot({ cat: 'other', col: I.col, x, y, pot: I, give: (px, py) => { o.items[id] = (o.items[id] || 0) + 1; addText(px, py - 150, `+1 ${I.name}`, `rgb(${I.col.join(',')})`, 13); } });
    } else if (r < 0.97) {
      const g = ogState(st); KIN.__olLoot({ cat: 'other', col: [160, 220, 255], x, y, stone: true, give: (px, py) => { g.stone += 1; addText(px, py - 100, '+1 đá cường hóa', '#bfe3ff', 13); } });
    } else { const k = randGem(1); KIN.__olLoot({ cat: 'other', col: GEM[gparse(k).id].col, x, y, give: (px, py) => giveGem(st, k, 1, px, py), icon: (c, ix, iy, s) => gemIcon(c, k, ix, iy, s) }); }
  }
});

// =================== HỢP THÀNH TRANG BỊ ===================
export function fuseGear(game) {
  const st = game.state, g = ogState(st), onSet = new Set([...Object.values(g.on), ...Object.values(g.on2 || {})]);
  const free = g.bag.filter(it => !onSet.has(it.uid) && !it.lock && it.q < 5);
  const groups = {}; for (const it of free) (groups[`${it.t}_${it.q}`] = groups[`${it.t}_${it.q}`] || []).push(it);
  let made = 0;
  for (const list of Object.values(groups).sort((a, b) => a[0].q - b[0].q)) while (list.length >= 3) {
    const use = list.splice(0, 3), o = olState(st), cost = 40 * (use[0].q + 1) * use[0].t; if (o.gold < cost) break;
    o.gold -= cost; g.bag = g.bag.filter(x => !use.includes(x));
    for (const x of use) { (x.gems || []).forEach((k, i) => { if (!k) return; giveGem(st, k); if ((x.gk || [])[i]) gemGanKhoa(o, k); }); for (const k of x.ph || []) if (k) { o.phu = o.phu || {}; o.phu[k] = (o.phu[k] || 0) + 1; } }   // ngọc, phù trả về túi
    const pk = use[Math.floor(Math.random() * 3)], it = ogMake(st, pk.slot, use[0].t, use[0].q + 1, { cls: pk.cls, v: pk.v || '', bd: use.every(x => x.bd === 0) ? 0 : 1 }); it.lv = Math.max(...use.map(x => x.lv || 0)) >> 1; g.bag.push(it); made++;
  }
  if (made) { toast(`Hợp thành ${made} món phẩm cao hơn`, true); bus.emit('sfx', 'cuong_ok'); save(st); } else toast('Cần 3 món cùng bậc, cùng phẩm (không mặc, không khóa) và đủ bạc.', false);
}

// =================== PHÓ BẢN ===================
// Ải Thử Luyện 10 tầng: mỗi tầng mạnh hơn một chút · mỗi quái hạ được cho 1,5% kinh nghiệm của cấp hiện tại
// · tỉ lệ rơi trang bị, đá, ngọc cao hơn ngoài bãi · vật phẩm chỉ có trong phó bản: Ngộ Đạo Đan, Tẩy Tủy Đan, Thí Luyện Lệnh
const dgGold = L => 200 + olMobGold(L) * 25;
const DG = { scene: 'ol_luanvo', floors: 10, time: 600, perDay: 2, minLv: 5, expPct: 0.015 };
export const DG_SCALE = f => ({ hp: 1 + 0.15 * (f - 1), atk: 1 + 0.08 * (f - 1), def: 1 + 0.06 * (f - 1) });
// từ cấp 55 trở xuống nhẹ tay hơn (đồ còn thiếu, chiêu còn ít), cấp 55 tới 70 nhích dần lên mức đầy đủ · [quái và tinh anh, trùm tầng 10]
const NHE = { hp: [0.7, 0.42], atk: [0.72, 0.5] };
export const dgNhe = (L, boss) => { const k = Math.max(0, Math.min(1, (70 - L) / 15)), i = boss ? 1 : 0; return { hp: 1 - (1 - NHE.hp[i]) * k, atk: 1 - (1 - NHE.atk[i]) * k }; };
export const DG_ITEMS = {
  thu_lua: { name: 'Lừa thồ', desc: 'Chở 6 viên ngọc, đi nhanh nhất trong ba loài. Dùng: thú hiện ra bên cạnh, sống tối đa 30 phút, trúng 150 đòn thì gục, không tự hồi máu. Đang có thú mà dùng lần nữa: con cũ biến mất, hàng rơi ra; dùng tiếp thì con mới hiện ra và tự hút hàng lên lưng.', col: [236, 196, 120], th: 0 },
  thu_lacda: { name: 'Lạc đà thồ', desc: 'Chở 12 viên ngọc. Dùng: thú hiện ra bên cạnh, sống tối đa 30 phút, trúng 150 đòn thì gục, không tự hồi máu. Đang có thú mà dùng lần nữa: con cũ biến mất, hàng rơi ra; dùng tiếp thì con mới hiện ra và tự hút hàng lên lưng.', col: [240, 180, 90], th: 1 },
  thu_bo: { name: 'Bò rừng thồ', desc: 'Chở 24 viên ngọc, đi chậm nhất. Dùng: thú hiện ra bên cạnh, sống tối đa 30 phút, trúng 150 đòn thì gục, không tự hồi máu. Đang có thú mà dùng lần nữa: con cũ biến mất, hàng rơi ra; dùng tiếp thì con mới hiện ra và tự hút hàng lên lưng.', col: [226, 150, 80], th: 2 },
  vebuon: { name: 'Vé đi buôn', desc: 'Có vé trong hành trang thì chuyến bán hàng kế tiếp nhận gấp đôi bạc, mỗi chuyến trừ một vé. Dùng được cho cả Thương Nhân và Cướp. Đổi ở Kỳ Trân Các hoặc nhận khi đánh Yêu Đế.', col: [255, 214, 120], bu: 9 },
  vbr: { name: 'Vạn Bảo Rương', desc: 'Mở ra một món trang bị đúng cấp: 50% Huyền phẩm, 33% Địa phẩm, 17% Thiên phẩm, 40% không khóa. Nhận từ các hoạt động lớn, Yêu Đế, tán thưởng, Kỳ Trân Các và cửa hàng điểm.', col: [255, 205, 100], sh: 'olu_ruong', c: 1 },
  ngodao: { name: 'Ngộ Đạo Đan', desc: 'Dùng: nhận ngay một lượng kinh nghiệm lớn theo cấp hiện tại (cấp càng cao càng nhiều). Chỉ rơi trong Phó bản.', col: [255, 210, 90], ic: 0 },
  taytuy: { name: 'Tẩy Tủy Đan', desc: 'Dùng: +2 điểm tiềm năng (cả đời tối đa 25 viên). Chỉ rơi trong Phó bản.', col: [150, 230, 240], ic: 1 },
  tllenh: { name: 'Thí Luyện Lệnh', desc: 'Đổi Phượng Vũ, Đá may mắn, Ngộ Đạo Đan hoặc trang bị Địa phẩm ở bảng Phó bản.', col: [225, 175, 95], ic: 2 },
  bcve: { name: 'Mảnh Bản Đồ Bí Cảnh', desc: 'Hết hai chuyến trong ngày, mỗi mảnh cho thêm một chuyến Thám Hiểm Bí Cảnh. Rơi từ trùm bí cảnh, đổi bằng danh vọng hoặc sát nghiệp.', col: [150, 225, 200], dao: 15 },
  sdve: { name: 'Mảnh Gương Thiên Cơ', desc: 'Hết ba lượt có thưởng trong ngày, mỗi mảnh cho thêm một lượt Suy Diễn Thiên Cơ có thưởng. Đổi bằng danh vọng hoặc sát nghiệp.', col: [150, 200, 255], dao: 14 },
  phuongvu: { name: 'Phượng Vũ', desc: 'Lông phượng hoàng. Khi gục ngã, đốt một chiếc để hồi sinh tại chỗ mà không tốn bạc. Chỉ rơi trong Phó bản.', col: [255, 140, 70], ic: 3 },
};
export function dgItemIcon(ctx, id, x, y, s) {
  const M = DG_ITEMS[id], im = assets.img.ol_dgic, c = M.col.join(',');
  ctx.fillStyle = 'rgba(16,11,8,0.92)'; ctx.beginPath(); ctx.roundRect(x, y, s, s, 7); ctx.fill();
  const gr = ctx.createRadialGradient(x + s / 2, y + s / 2, 1, x + s / 2, y + s / 2, s * 0.55); gr.addColorStop(0, `rgba(${c},0.35)`); gr.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = gr; ctx.fillRect(x, y, s, s);
  if (M.th != null) cell(ctx, 'olu_thule', 3, 2, M.th, x + s / 2, y + s / 2, s - 2);
  else if (M.bu != null) cell(ctx, 'olu_buon', 4, 3, M.bu, x + s / 2, y + s / 2, s - 2);
  else if (M.sh) cell(ctx, M.sh, 4, 2, M.c, x + s / 2, y + s / 2, s * 1.22);
  else if (M.dao != null) cell(ctx, 'olu_dao', 4, 4, M.dao, x + s / 2, y + s / 2, s - 4);
  else if (im && im.width > M.ic * 128) ctx.drawImage(im, M.ic * 128, 0, 128, 128, x + 2, y + 2, s - 4, s - 4);
  else { const cx = x + s / 2, cy = y + s / 2; ctx.fillStyle = `rgb(${c})`; ctx.beginPath(); if (id === 'tllenh') ctx.roundRect(cx - s * 0.18, cy - s * 0.3, s * 0.36, s * 0.6, 4); else ctx.arc(cx, cy, s * 0.26, 0, 7); ctx.fill(); }
  ctx.strokeStyle = `rgba(${c},0.85)`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(x + 1, y + 1, s - 2, s - 2, 7); ctx.stroke();
}
export function useDgItem(game, id) {
  const st = game.state, o = olState(st); if (id.startsWith('thu_')) return KIN.__olDungThu(game, id.slice(4)); if (!(o.items[id] > 0)) return; if (id === 'vebuon') return toast('Vé tự dùng khi bán hàng đi buôn: chuyến đó nhận gấp đôi bạc.', true);
  if (id === 'ngodao') { if (o.lv >= olCap(o) && o.exp >= olExpNeed(o.lv)) { toast('Kinh nghiệm đã đầy, hãy đột phá trước.', false); return; } o.items[id]--; olGainExp(game, Math.round(olExpMoc(o.lv) * 0.1)); bus.emit('sfx', 'hoc_chieu'); }
  else if (id === 'taytuy') { if ((o.tayTuy || 0) >= 25) { toast('Đã dùng đủ 25 viên Tẩy Tủy Đan.', false); return; } o.items[id]--; o.tayTuy = (o.tayTuy || 0) + 1; o.pts += 2; olRefresh(game); toast(`+2 điểm tiềm năng (${o.tayTuy}/25)`, true); bus.emit('sfx', 'hoc_chieu'); }
  save(st);
}
// rơi một vật phẩm phó bản (bay ra đất như đồ rơi khác để Tự nhặt gom)
function dgDrop(st, id, n, x, y) {
  const o = olState(st), M = DG_ITEMS[id], take = (px, py) => { o.items[id] = (o.items[id] || 0) + n; addText(px, py - 150, `+${n} ${M.name}`, `rgb(${M.col.join(',')})`, 14); };
  if (KIN.__olLoot) KIN.__olLoot({ cat: 'other', col: M.col, x, y, give: take, icon: (c, ix, iy, s) => dgItemIcon(c, id, ix, iy, s) }); else take(x, y);
}
function matDrop(st, id, x, y) {
  const o = olState(st), M = OF_MATS[id], take = () => { o.items[id] = (o.items[id] || 0) + 1; note(`Nhặt được ${M.name}`, M.col); };
  if (KIN.__olLoot) KIN.__olLoot({ cat: 'other', col: M.col, x, y, give: take, icon: (c, ix, iy, s) => ofMatIcon(c, id, ix, iy, s) }); else take();
}
bus.on('enemy_dead', ({ e }) => {
  const game = G(); if (!game || !game._dg || !e || !e._dgMob || e._dgPaid) return; e._dgPaid = true;
  const st = game.state, o = olState(st), k = e.olKind || 'mob', R = Math.random;
  if (k !== 'boss') { const v = olXp(o, olExpMoc(o.lv) * DG.expPct); olGainExp(game, v, true); addText(e.x, e.y - 172, `+${fmt(v)} kinh nghiệm`, '#c9f3ff', 14); }
  if (k === 'boss') { dgDrop(st, 'tllenh', 8, e.x - 50, e.y); dgDrop(st, 'ngodao', 1, e.x, e.y + 20); dgDrop(st, 'taytuy', 1, e.x + 50, e.y); matDrop(st, 'da_mm', e.x + 90, e.y + 10); dgDrop(st, 'phuongvu', 2, e.x - 90, e.y + 16); }
  else if (k === 'elite') { if (R() < 0.3) dgDrop(st, 'phuongvu', 1, e.x - 56, e.y + 14); if (R() < 0.6) dgDrop(st, 'tllenh', 1 + (R() < 0.5 ? 1 : 0), e.x - 30, e.y); if (R() < 0.25) dgDrop(st, 'ngodao', 1, e.x + 30, e.y); if (R() < 0.1) dgDrop(st, 'taytuy', 1, e.x, e.y + 20); if (R() < 0.3) matDrop(st, 'da_mm', e.x + 50, e.y + 10); }
  else { if (R() < 0.015) dgDrop(st, 'phuongvu', 1, e.x - 46, e.y + 12); if (R() < 0.25) dgDrop(st, 'tllenh', 1, e.x - 24, e.y); if (R() < 0.025) dgDrop(st, 'ngodao', 1, e.x + 24, e.y); if (R() < 0.012) dgDrop(st, 'taytuy', 1, e.x, e.y + 18); if (R() < 0.04) matDrop(st, 'da_mm', e.x + 40, e.y); if (R() < 0.008) matDrop(st, 'bua_bh', e.x - 40, e.y); }
});
function dgState(st) { const o = olState(st); if (!o.dg || o.dg.day !== today()) o.dg = { day: today(), left: DG.perDay, best: (o.dg && o.dg.best) || 0, top: (o.dg && o.dg.top) || 0 }; return o.dg; }
function mapForLv(lv) { const ms = Object.values(OL_MAPS).filter(m => !m.dyn && !m.vl); return ms.find(m => lv >= m.lv[0] && lv <= m.lv[1]) || (lv > 18 ? ms[ms.length - 1] : ms[0]); }
export function dgEnter(game) {
  if (game._inst) return toast('Đang trong hoạt động khác.', false); if (KIN.__olBuonChan && KIN.__olBuonChan()) return;
  const st = game.state, o = olState(st), d = dgState(st);
  if (o.lv < DG.minLv) { toast(`Cần cấp ${DG.minLv}.`, false); return; } if (d.left <= 0) { toast('Hôm nay đã hết lượt. Mai quay lại!', false); return; }
  d.left--; save(st); ui.panel = null; game._olRoute = null;
  game._dg = { wave: 0, t: DG.time, lv: o.lv, m: mapForLv(o.lv), state: 'start', gap: 2.5, kills: 0 };
  KIN.__tldLoadScene(DG.scene, 'start'); toast('Vào Ải Thử Luyện · 10 tầng, 10 phút', true);
}
function dgSpot(game, p) {
  const def = game.scene.def, polys = (def.walk || []).filter(w => Array.isArray(w[0]));
  const inP = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [x1, y1] = P[i], [x2, y2] = P[j]; if ((y1 > y) !== (y2 > y) && x < x1 + (y - y1) * (x2 - x1) / (y2 - y1)) c = !c; } return c; };
  for (let k = 0; k < 50; k++) { const a = Math.random() * 6.28, r = rand(260, 620), x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r * 0.7;
    if (x < 60 || y < 120 || x > def.w - 60 || y > def.h - 60) continue; if (polys.length && !polys.some(P => inP(P, x, y))) continue; return [x, y]; }
  return [p.x + rand(-300, 300), p.y + rand(-150, 150)];
}
// sinh một quái của tầng f: mạnh dần theo tầng
function dgSpawn(game, D, t, nm, L, kind) {
  const p = game.player, sp = dgSpot(game, p), e = spawnMob(game, t, nm, L, sp[0], sp[1], kind === 'boss' ? 'lord' : kind); if (!e) return null;
  const S = DG_SCALE(D.wave), N = dgNhe(D.lv, kind === 'boss'); e.maxHp = e.hp = Math.round(e.maxHp * S.hp * N.hp * (kind === 'boss' ? 0.55 : 1)); e.olAtk = Math.round(e.olAtk * S.atk * N.atk * (kind === 'boss' ? 0.8 : 0.6)); e.olArm = Math.min(0.55, e.olArm * S.def);
  e.olExp = 0; e._dgMob = true; e.st = 'chase'; e.olName = `【Tầng ${D.wave}】${nm} · Cấp ${L}`; return e;
}
function dgEnd(game, win) {
  const D = game._dg; if (!D || D.state === 'end') return; D.state = 'end'; const st = game.state, o = olState(st), p = game.player, dg = dgState(st);
  for (const e of game.enemies) if (e.group === 'ol') e.dead = true, e.deadT = 9;
  const floor = win ? DG.floors : Math.max(0, D.wave - 1); dg.top = Math.max(dg.top || 0, floor);
  if (win) { bus.emit('ol_dg_win');
    const exp = olXp(o, olExpMoc(o.lv) * 0.1), gold = dgGold(o.lv), stone = 20;
    o.gold += Math.round(gold * (KIN.__olPetGold ? KIN.__olPetGold(o) : 1)); ogState(st).stone += stone; const gems = [randGem(o.lv >= 18 ? 2 : 1), randGem(o.lv >= 18 ? 2 : 1), randGem(1)]; gems.forEach(k => giveGem(st, k));
    const it = ogMake(st, null, ogTierOfLv(o.lv), Math.random() < 0.25 ? 4 : 3); ogGive(game, it, p.x, p.y); o.items.tllenh = (o.items.tllenh || 0) + 10; o.items.phuongvu = (o.items.phuongvu || 0) + 1; o.items.thanmoc = (o.items.thanmoc || 0) + 6;
    olGainExp(game, exp); const used = Math.round(DG.time - D.t); dg.best = dg.best ? Math.min(dg.best, used) : used;
    note(`Vượt đủ 10 tầng! +${fmt(exp)} kinh nghiệm · +${fmt(gold)} bạc · +${stone} đá · +10 Thí Luyện Lệnh · +1 Phượng Vũ · +6 Thần Mộc Tâm · ${gems.map(gemName).join(', ')} · ${ogName(it)} (${OG_Q[it.q].name})`, [255, 226, 138]);
    pfx('g_rong', p.x, p.y - 40, { s: 1.4, world: true }); bus.emit('sfx', 'dot_pha_ok');
  } else toast(`Rời Ải Thử Luyện · đã vượt ${floor}/${DG.floors} tầng.`, false);
  save(st);
  if (!win && p.dead) { setTimeout(() => { if (game._dg === D) game._dg = null; }, 300); return; }
  setTimeout(() => { if (game._dg !== D) return; game._dg = null; const g = G(); if (g && g.state && g.state.online && g.scene && g.scene.id === DG.scene) KIN.__tldLoadScene('ol_vanson', 'start'); }, win ? 6000 : 1500);
}
export const dgQuit = game => dgEnd(game, false);
export function dgTick(game, dt) {
  const D = game._dg; if (!D || D.state === 'end') return;
  const p = game.player; if (!p || !game.scene || game.scene.loading) return;
  if (game.scene.id !== DG.scene) { if (D.state !== 'start') { D.state = 'end'; game._dg = null; toast('Đã rời Ải Thử Luyện.', false); } return; }
  if (D.state === 'start') { D.state = 'run'; game.enemies = game.enemies.filter(e => e.group !== 'ol'); }
  D.t -= dt; if (D.t <= 0) { dgEnd(game, false); return; }
  if (p.dead) return;   // gục ngã: bảng hồi sinh lo, đồng hồ của ải vẫn chạy
  const alive = game.enemies.filter(e => !e.dead && e.group === 'ol').length;
  if (alive) return;
  if (D.wave >= DG.floors) { D.gap -= dt; if (D.gap > 0) return; dgEnd(game, true); return; }
  if (D.wave && !D.cleared) { D.cleared = true; D.gap = 3; p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.2); p.qi = Math.min(p.maxQi, p.qi + p.maxQi * 0.25); toast(`Qua tầng ${D.wave} · hồi 20% khí huyết`, true); }
  D.gap -= dt; if (D.gap > 0) return; D.gap = 2; D.cleared = false;
  D.wave++; const m = D.m, L = D.lv, f = D.wave, pick = () => m.mobs[Math.floor(Math.random() * m.mobs.length)];
  const n = f === DG.floors ? 4 : f === 5 ? 5 : f < 5 ? 6 : 7;
  toast(f === DG.floors ? `Tầng ${f} · ${(m.boss || olBossOf(L))[1]} trấn ải!` : `Tầng ${f}/${DG.floors}`, true);
  for (let i = 0; i < n; i++) { const [t, nm] = pick(); dgSpawn(game, D, t, nm, L, 'mob'); }
  if (f === 3 || f === 5 || f === 7 || f === 9) dgSpawn(game, D, m.elite[0], m.elite[1], L, 'elite');
  if (f === DG.floors) { const B = m.boss || olBossOf(L), b = dgSpawn(game, D, B[0], B[1], capTrum(L), 'boss'); if (b) pfx('g_rong', b.x, b.y - 40, { s: 1.2, world: true }); }
}
export function drawDgHud(ctx, game) {
  const D = game._dg; if (!D || D.state === 'end' || !game.scene || game.scene.id !== DG.scene) return;
  const x = 625, y = 10; ctx.fillStyle = 'rgba(12,8,6,0.75)'; ctx.beginPath(); ctx.roundRect(x, y, 340, 54, 10); ctx.fill(); ctx.strokeStyle = GOLD; ctx.lineWidth = 1.2; ctx.stroke();
  const left = game.enemies.filter(e => !e.dead && e.group === 'ol').length;
  text(ctx, `Ải Thử Luyện · Tầng ${D.wave}/${DG.floors}`, x + 14, y + 22, 15, '#ffe28a', { bold: true });
  text(ctx, `Còn ${left} quái · ${Math.floor(D.t / 60)}:${String(Math.floor(D.t % 60)).padStart(2, '0')}`, x + 14, y + 42, 13, D.t < 60 ? '#ff8a7a' : INK);
  for (let i = 0; i < DG.floors; i++) { ctx.fillStyle = i < D.wave - 1 ? '#8fe6a0' : i === D.wave - 1 ? '#ffd76a' : 'rgba(255,255,255,0.16)'; ctx.fillRect(x + 14 + i * 22, y + 47, 18, 3); }
  button(ctx, 'Rời ải', x + 250, y + 12, 78, 28, () => dgEnd(game, false), { size: 12 });
}
// đổi Thí Luyện Lệnh
const DG_SHOP = [
  { n: 5, label: '2 Đá may mắn', ic: () => ({ mat: 'da_mm' }), give: (g, o) => { o.items.da_mm = (o.items.da_mm || 0) + 2; } },
  { n: 6, label: '1 Phượng Vũ', ic: () => ({ dgi: 'phuongvu' }), give: (g, o) => { o.items.phuongvu = (o.items.phuongvu || 0) + 1; } },
  { n: 10, label: '5 Đá may mắn', ic: () => ({ mat: 'da_mm' }), give: (g, o) => { o.items.da_mm = (o.items.da_mm || 0) + 5; } },
  { n: 15, label: '1 Ngộ Đạo Đan', ic: () => ({ dgi: 'ngodao' }), give: (g, o) => { o.items.ngodao = (o.items.ngodao || 0) + 1; } },
  { n: 30, label: 'Trang bị Địa phẩm', ic: o => ({ f: 'gear', it: { slot: OG_SLOTS[Math.floor(performance.now() / 1200) % OG_SLOTS.length][0], t: ogTierOfLv(o.lv), q: 4, lv: 0, cls: o.cls, v: '' } }), give: (g, o) => { const p = g.player; ogGive(g, ogMake(g.state, null, ogTierOfLv(o.lv), 4), p.x, p.y); } },
];
// phần thân bảng Ải Thử Luyện: dùng cho bảng riêng (P) và mục trong Hoạt động
export function dgBody(ctx, game, x, y, w) {
  const st = game.state, o = olState(st), d = dgState(st), m = mapForLv(o.lv), lenh = o.items.tllenh || 0;
  const L = [
    'Một mình vượt 10 tầng trong Luận Võ Đài. Tầng sau mạnh hơn tầng trước (máu, công, thủ).',
    `Quái cấp ${o.lv}: ${m.mobs.slice(0, 3).map(x => x[1]).join(', ')}… · tầng 10 có ${(m.boss || olBossOf(o.lv))[1]} trấn ải.`,
    `Mỗi quái hạ được: +${fmt(olXp(o, olExpMoc(o.lv) * DG.expPct))} kinh nghiệm (${olXpPt(DG.expPct, o.lv)} cấp hiện tại). Đồ rơi nhiều hơn ngoài bãi.`,
    'Chỉ trong phó bản: Phượng Vũ, Ngộ Đạo Đan, Tẩy Tủy Đan, Thí Luyện Lệnh. Giới hạn 10 phút, gục ngã có thể hồi sinh đi tiếp.',
    `Thưởng đủ 10 tầng: +${olXpPt(0.1, o.lv)} kinh nghiệm, ${fmt(dgGold(o.lv))} bạc, 20 đá, 3 ngọc, 10 lệnh, 1 Phượng Vũ, 1 trang bị Huyền/Địa phẩm.`,
  ];
  L.forEach((s, i) => text(ctx, s, x, y + 14 + i * 28, 14.5, i === 2 || i === 4 ? '#ffe9b0' : INK, { max: w }));
  text(ctx, `Lượt còn hôm nay: ${d.left}/${DG.perDay}${d.top ? ` · cao nhất tầng ${d.top}` : ''}${d.best ? ` · nhanh nhất ${Math.floor(d.best / 60)}:${String(d.best % 60).padStart(2, '0')}` : ''}`, x, y + 168, 16, d.left ? '#9fe68a' : '#ff9a7a', { bold: true });
  if (o.lv < DG.minLv) text(ctx, `Cần đạt cấp ${DG.minLv}.`, x, y + 194, 14, '#ff9a7a');
  button(ctx, 'Vào ải', x + w / 2 - 120, y + 200, 240, 50, () => dgEnter(game), { primary: d.left > 0 && o.lv >= DG.minLv, size: 18 });
  text(ctx, `Đổi Thí Luyện Lệnh · đang có ${lenh}`, x, y + 290, 16, '#ffd76a', { bold: true });
  nutSoLan(ctx, x + w - 160, y + 268, 160, 32); const nl = soLan();
  const cw = (w - 10 * (DG_SHOP.length - 1)) / DG_SHOP.length;
  DG_SHOP.forEach((S, i) => { const cx = x + i * (cw + 10), cy = y + 304;
    ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(cx, cy, cw, 136, 10); ctx.fill();
    if (KIN.__olIcon) KIN.__olIcon(ctx, S.ic(o), cx + cw / 2 - 26, cy + 10, 52);
    text(ctx, S.label, cx + cw / 2, cy + 82, 14, INK, { align: 'center', bold: true, max: cw - 10 });
    button(ctx, `Đổi · ${fmt(S.n * nl)} lệnh`, cx + 6, cy + 92, cw - 12, 34, () => muaPhan(game, { n: S.label, c: S.n, co: o.items.tllenh || 0, don: 'Thí Luyện Lệnh', gear: /trang bị/i.test(S.label), tru: v => { o.items.tllenh -= v; }, give: S.give }), { size: 13, primary: lenh >= S.n * nl }); });
}
export function drawDgPanel(ctx, game) { const [x, y, w] = frame(ctx, 'Phó Bản · Ải Thử Luyện', 780, 560); dgBody(ctx, game, x + 30, y + 66, w - 60); }

// =================== ĐIỂM DANH + QUÀ ONLINE ===================
const LOGIN = [
  { items: { hp1: 20, mp1: 10 }, gold: 200 },
  { stone: 5, gems: 2 },
  { gold: 400, items: { hp1: 20 } },
  { stone: 10, gems: 2 },
  { gear: 2 },
  { gems: 2, gemL: 2, gold: 600 },
  { gear: 3, stone: 20, gems: 1, gemL: 3 },
];
const ONLINE = [[5, { items: { hp1: 5 }, gold: 50 }], [15, { stone: 3 }], [30, { gems: 1 }], [60, { stone: 6, gold: 200 }], [120, { gems: 1, gemL: 2, items: { hp2: 5, mp2: 5 } }]];
function giftState(st) {
  const o = olState(st), t = today(), y = today(gioSv() - 864e5);
  o.login = o.login || { last: null, streak: 0, got: null };
  if (o.login.last !== t) { o.login.streak = o.login.last === y ? (o.login.streak % 7) + 1 : 1; o.login.last = t; }
  if (!o.onl || o.onl.day !== t) o.onl = { day: t, sec: 0, got: [] };
  return o;
}
const rewText = R => [R.gold && `${R.gold} bạc`, R.stone && `${R.stone} đá`, ...Object.entries(R.items || {}).map(([k, v]) => `${OL_ITEMS[k].name} ×${v}`), R.gems && `${R.gems} ngọc cấp ${R.gemL || 1}`, R.gear && `1 trang bị ${OG_Q[R.gear].name} phẩm`].filter(Boolean).join(' · ');
function giveRew(game, R) {
  const st = game.state, o = olState(st), p = game.player;
  if (R.gold) o.gold += R.gold; if (R.stone) ogState(st).stone += R.stone; for (const [k, v] of Object.entries(R.items || {})) o.items[k] = (o.items[k] || 0) + v;
  for (let i = 0; i < (R.gems || 0); i++) giveGem(st, randGem(R.gemL || 1));
  if (R.gear) ogGive(game, ogMake(st, null, ogTierOfLv(o.lv), R.gear), p.x, p.y);
  note(`Nhận quà: ${rewText(R)}`, [255, 226, 138]); bus.emit('sfx', 'upgrade'); save(st);
}
export function giftTick(game, dt) { const o = giftState(game.state); o.onl.sec += dt;
  const ready = ONLINE.findIndex(([m], i) => o.onl.sec >= m * 60 && !o.onl.got.includes(i)); game._giftReady = ready >= 0 || o.login.got !== o.login.last; }
export function drawGiftPanel(ctx, game) {
  const st = game.state, o = giftState(st);
  const [x, y, w] = frame(ctx, 'Quà Tặng', 960, 520);
  text(ctx, `Điểm danh 7 ngày · hôm nay là ngày ${o.login.streak} của chuỗi (bỏ một ngày là tính lại từ đầu)`, x + 30, y + 74, 14, INK);
  LOGIN.forEach((R, i) => { const d = i + 1, cx = x + 24 + i * 130, cy = y + 90, cur = d === o.login.streak, got = cur ? o.login.got === o.login.last : d < o.login.streak;
    ctx.fillStyle = cur ? 'rgba(255,220,140,0.15)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(cx, cy, 122, 150, 10); ctx.fill(); if (cur) { ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke(); }
    text(ctx, `Ngày ${d}`, cx + 61, cy + 24, 16, cur ? '#ffe28a' : INK, { align: 'center', bold: true });
    rewText(R).split(' · ').forEach((s, j) => text(ctx, s, cx + 61, cy + 50 + j * 18, 11, DIM, { align: 'center', max: 114 }));
    if (got) text(ctx, '✓ Đã nhận', cx + 61, cy + 138, 13, '#8fc79a', { align: 'center', bold: true });
    else if (cur) button(ctx, 'Nhận', cx + 21, cy + 116, 80, 28, () => { o.login.got = o.login.last; giveRew(game, R); }, { primary: true, size: 13 }); });
  const mins = Math.floor(o.onl.sec / 60);
  text(ctx, `Quà online hôm nay · đã chơi ${mins} phút (tính khi đang trong game)`, x + 30, y + 286, 14, INK);
  ONLINE.forEach(([m, R], i) => { const cx = x + 24 + i * 182, cy = y + 300, got = o.onl.got.includes(i), ok = o.onl.sec >= m * 60;
    ctx.fillStyle = ok && !got ? 'rgba(255,220,140,0.15)' : 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(cx, cy, 172, 150, 10); ctx.fill();
    text(ctx, `${m} phút`, cx + 86, cy + 26, 16, ok ? '#ffe28a' : INK, { align: 'center', bold: true });
    rewText(R).split(' · ').forEach((s, j) => text(ctx, s, cx + 86, cy + 52 + j * 18, 11, DIM, { align: 'center', max: 160 }));
    if (got) text(ctx, '✓ Đã nhận', cx + 86, cy + 138, 13, '#8fc79a', { align: 'center', bold: true });
    else if (ok) button(ctx, 'Nhận', cx + 46, cy + 114, 80, 28, () => { o.onl.got.push(i); giveRew(game, R); }, { primary: true, size: 13 });
    else text(ctx, `Còn ${m - mins} phút`, cx + 86, cy + 136, 12, DIM, { align: 'center' }); });
}
