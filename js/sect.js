// Tông môn ở thế giới chính: Động phủ của Tạ Diệm (công trình nâng cấp bằng vật liệu mang về từ các thế giới).
// Xuyên giới để lấy sức mạnh → mang vật liệu về → xây động phủ ở Ma Tình Tông. Chỉ xây / thu / luyện khi đang ở thế giới chính.
import { bus, assets } from './core.js?v=302278';
import { ITEMS, SIDE } from './data.js?v=302278';
import { ui, button, toast, note, FONT, portrait, startDialog } from './ui.js?v=302278';
import { Ally } from './entities.js?v=302278';
import { save } from './quest.js?v=302278';
import { tach } from './olngu.js?v=302278';

const GOLD = '#d9b56a', INK = '#f3e9d2', DIM = '#b9ab8e', OK = '#8ff09a', BAD = '#ff8f80';
function text(ctx, s, x, y, sz = 16, col = INK, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 4; ctx.fillText(s, x, y, o.max); ctx.shadowBlur = 0; ctx.textAlign = 'left'; }
const box = (ctx, x, y, w, h, a = 0.72, col = '50,26,22') => { ctx.fillStyle = `rgba(${col},${a})`; ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill(); ctx.strokeStyle = 'rgba(217,181,106,0.55)'; ctx.lineWidth = 1.2; ctx.stroke(); };
const icon = (ctx, key, x, y, s) => { const im = assets.img['dp/' + key]; if (im) { ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, s, s, 6); ctx.clip(); ctx.drawImage(im, x, y, s, s); ctx.restore(); return true; } return false; };

// ---------- vật liệu: mỗi thế giới rơi một loại ----------
export const MATS = {
  linhthao: { name: 'Linh thảo', col: [140, 230, 120], worlds: ['main', 'vanson'], from: 'Thế giới chính, Vân Sơn, Linh điền' },
  huyenthiet: { name: 'Huyền thiết', col: [150, 170, 220], worlds: ['canminh'], from: 'Càn Minh' },
  thaicuc: { name: 'Thái Cực thạch', col: [230, 230, 230], worlds: ['quanhung'], from: 'Quần Hùng' },
  thuhon: { name: 'Thú hồn tinh', col: [255, 190, 90], worlds: ['thonglinh'], from: 'Thông Linh' },
  chienhon: { name: 'Chiến hồn', col: [255, 90, 80], worlds: ['chien_than', 'baquyen'], from: 'Chiến Thần, Bá Quyền' },
};
const MAT_OF = {}; for (const [k, m] of Object.entries(MATS)) for (const w of m.worlds) MAT_OF[w] = k;

// ---------- công trình ----------
export const DP = [
  { id: 'tinh', name: 'Tĩnh thất', mats: ['linhthao', 'thaicuc'], fx: l => l ? `Khí huyết +${3 * l}% · tích ${0.5 * l} nguyên điểm/giờ (giữ tối đa 12 giờ)` : 'Chưa xây' },
  { id: 'dan', name: 'Đan phòng', mats: ['linhthao', 'huyenthiet'], fx: l => l ? `Luyện được ${RECIPES.filter(r => r.lv <= l).length} loại đan` : 'Chưa xây' },
  { id: 'khi', name: 'Luyện khí thất', mats: ['huyenthiet', 'chienhon'], fx: l => l ? `Công lực +${4 * l}%` : 'Chưa xây' },
  { id: 'dien', name: 'Linh điền', mats: ['linhthao', 'thuhon'], fx: l => l ? `Mọc ${2 * l} linh thảo/giờ (giữ tối đa 24)` : 'Chưa xây' },
];
export const DP_MAX = 5;
export function dpCost(b, n) {   // giá để lên cấp n+1
  const c = { pts: 5 * (n + 1) }; c[b.mats[0]] = 4 * (n + 1); if (n >= 1) c[b.mats[1]] = 2 * n; return c;
}
export const RECIPES = [
  { out: 'hoixuan', lv: 1, need: { linhthao: 2 } },
  { out: 'tukhi', lv: 1, need: { linhthao: 2 } },
  { out: 'kimcuong', lv: 2, need: { linhthao: 2, huyenthiet: 1 } },
  { out: 'baokhi', lv: 3, need: { linhthao: 2, chienhon: 1 } },
  { out: 'taytuy', lv: 4, need: { linhthao: 4, thaicuc: 1, thuhon: 1 } },
  { out: 'ngungkhi', lv: 5, need: { linhthao: 4, thuhon: 2 } },
];

// ---------- trạng thái ----------
export function sectState(st) {
  st.mats = st.mats || {};
  st.dp = st.dp || { tinh: 0, dan: 0, khi: 0, dien: 0, tT: 0, dT: 0 };
  return st.dp;
}
export const sectOpen = st => !!(st.flags && (st.flags.back_hub || st.admin));
const inMain = game => game.scene && (game.scene.def.world || 'main') === 'main' && !game.scene.def.soul && !game.arena && !game.pocket && !game.pvp;
const HOUR = 3600e3;
function accrued(st) {
  const d = sectState(st), now = Date.now();
  const tinh = d.tinh ? Math.min(12, (now - (d.tT || now)) / HOUR) * 0.5 * d.tinh : 0;
  const dien = d.dien ? Math.floor(Math.min(24, Math.min(24, (now - (d.dT || now)) / HOUR) * 2 * d.dien)) : 0;
  return { tinh: Math.floor(tinh * 10) / 10, dien };
}
const has = (st, need) => Object.entries(need).every(([k, n]) => k === 'pts' ? st.points >= n : (st.mats[k] || 0) >= n);
const pay = (st, need) => { for (const [k, n] of Object.entries(need)) { if (k === 'pts') st.points = Math.round((st.points - n) * 1000) / 1000; else st.mats[k] -= n; } };
const costTxt = need => Object.entries(need).map(([k, n]) => k === 'pts' ? `${n} nguyên điểm` : `${n} ${MATS[k].name}`).join(' · ');

// thưởng bị động (dùng ở entities.applySoul và combat.damage)
globalThis.__dpHp = st => { const d = st && st.dp; return d ? 0.03 * (d.tinh || 0) : 0; };
globalThis.__dpAtk = p => { const d = p && p.state && p.state.dp; return d ? 1 + 0.04 * (d.khi || 0) : 1; };

// ---------- rơi vật liệu khi hạ địch ----------
let G = null;
export function initSect(game) {
  G = game;
  bus.on('enemy_dead', ({ e }) => {
    const g = G, st = g && g.state; if (!st || !sectOpen(st) || g.arena || g.pvp || !e || !e.d || e.d.still || e.yielded) return;
    const w = (e.world || (g.scene && g.scene.def.world)) || 'main', k = MAT_OF[w]; if (!k) return;
    const n = e.d.boss ? 3 : Math.random() < 0.3 ? 1 : 0; if (!n) return;
    sectState(st); st.mats[k] = (st.mats[k] || 0) + n; note(`Nhặt được: ${MATS[k].name} ×${n}`, MATS[k].col);
    bus.emit('sect_mat', { k, n });
  });
}

// ---------- bảng Tông môn (Tab › Tông môn) ----------
const view = { sub: 0, dan: false };
export function sectSub(i) { view.sub = i; }
export function drawSectPanel(ctx, game, x0, y0) {
  const st = game.state; sectState(st);
  const subs = ['Động phủ', 'Hảo cảm', 'Nhiệm vụ tông môn', 'Cống hiến', ...(isTD(st) && st.flags.system_on ? ['Nhiệm vụ ẩn'] : [])];
  subs.forEach((n, i) => button(ctx, n, x0 + i * 140, y0 - 6, 134, 30, () => { view.sub = i; view.dan = false; view.gift = null; }, { primary: view.sub === i, size: 13 }));
  if (!sectOpen(st)) { text(ctx, 'Tông môn mở sau khi Tạ Diệm trở về từ thế giới đầu tiên.', x0, y0 + 70, 16, DIM); return; }
  text(ctx, `Cống hiến: ${st.cong || 0}`, x0 + 860, y0 + 14, 15, '#ffcf7a', { align: 'right', bold: true });
  const Y = y0 + 36;
  if (view.sub === 4) drawHidden(ctx, game, x0, Y); else if (view.sub === 1) drawBonds(ctx, game, x0, Y); else if (view.sub === 2) drawQuests(ctx, game, x0, Y); else if (view.sub === 3) drawShop(ctx, game, x0, Y); else drawDongPhu(ctx, game, x0, Y);
}
function matRow(ctx, st, x, y) {
  text(ctx, 'Vật liệu', x, y + 18, 14, GOLD, { bold: true });
  Object.entries(MATS).forEach(([k, m], i) => { const xx = x + 74 + i * 158;
    if (!icon(ctx, 'mat_' + k, xx, y, 30)) { ctx.fillStyle = `rgb(${m.col.join(',')})`; ctx.beginPath(); ctx.arc(xx + 15, y + 15, 11, 0, 7); ctx.fill(); }
    text(ctx, `${m.name} ×${st.mats[k] || 0}`, xx + 36, y + 14, 13, INK, { max: 118 }); text(ctx, m.from, xx + 36, y + 29, 10, DIM, { max: 118 }); });
}
function drawDongPhu(ctx, game, x0, y0) {
  const st = game.state, d = st.dp, here = inMain(game), A = accrued(st);
  matRow(ctx, st, x0, y0);
  text(ctx, here ? 'Đang ở Ma Tình Tông: có thể xây, thu hoạch và luyện đan.' : 'Chỉ xây / thu hoạch / luyện đan được khi đang ở thế giới chính. Ở thế giới khác vẫn hưởng thưởng bị động.', x0, y0 + 52, 12, here ? OK : '#ffcf7a', { max: 860 });
  if (view.dan) { drawDan(ctx, game, x0, y0 + 64); return; }
  DP.forEach((b, i) => {
    const x = x0 + (i % 2) * 432, y = y0 + 64 + Math.floor(i / 2) * 150, l = d[b.id] || 0, max = l >= DP_MAX;
    box(ctx, x, y, 424, 142);
    if (!icon(ctx, 'dp_' + b.id, x + 8, y + 8, 100)) { ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x + 8, y + 8, 100, 100); }
    text(ctx, `${b.name} · ${l ? 'tầng ' + l : 'chưa xây'}${max ? ' (tối đa)' : ''}`, x + 118, y + 26, 17, INK, { bold: true, max: 296 });
    text(ctx, b.fx(l), x + 118, y + 46, 12, l ? '#ffe3b0' : DIM, { max: 296 });
    if (!max) { const c = dpCost(b, l), ok = has(st, c);
      text(ctx, `Tầng ${l + 1}: ${b.fx(l + 1)}`, x + 118, y + 64, 11, DIM, { max: 296 });
      text(ctx, 'Cần: ' + costTxt(c), x + 118, y + 80, 11, ok ? OK : BAD, { max: 296 });
      button(ctx, l ? 'Nâng cấp' : 'Xây', x + 118, y + 92, 96, 28, () => {
        if (!here) return toast('Phải về thế giới chính mới xây được.', false); if (!has(st, c)) return toast('Chưa đủ vật liệu / nguyên điểm.', false);
        pay(st, c); if (!l && b.id === 'tinh') d.tT = Date.now(); if (!l && b.id === 'dien') d.dT = Date.now();
        d[b.id] = l + 1; bus.emit('sfx', 'upgrade'); toast(`${b.name} lên tầng ${l + 1}.`, false);
        if (b.id === 'tinh' && game.player && game.player.applySoul) { const p = game.player, k = p.hp / p.maxHp; p.applySoul(false); p.hp = p.maxHp * k; }
        bus.emit('sect_build', { id: b.id, lv: l + 1 }); save(st);
      }, { primary: ok && here, size: 13 });
    }
    if (b.id === 'tinh' && l) button(ctx, `Thu ${A.tinh} điểm`, x + 222, y + 92, 120, 28, () => {
      if (!here) return toast('Phải về thế giới chính mới thu được.', false); if (A.tinh < 0.1) return toast('Chưa tích được gì.', false);
      st.points = Math.round((st.points + A.tinh) * 1000) / 1000; d.tT = Date.now(); note(`Tĩnh thất · +${A.tinh} nguyên điểm`, [159, 230, 255]); bus.emit('sect_harvest'); save(st); }, { size: 12, primary: A.tinh >= 1 });
    if (b.id === 'dien' && l) button(ctx, `Hái ${A.dien} linh thảo`, x + 222, y + 92, 130, 28, () => {
      if (!here) return toast('Phải về thế giới chính mới hái được.', false); if (!A.dien) return toast('Linh thảo chưa mọc.', false);
      st.mats.linhthao = (st.mats.linhthao || 0) + A.dien; d.dT = Date.now() - ((Date.now() - d.dT) % (HOUR / (2 * l))); note(`Linh điền · +${A.dien} Linh thảo`, MATS.linhthao.col); bus.emit('sect_mat', { k: 'linhthao', n: A.dien }); bus.emit('sect_harvest'); save(st); }, { size: 12, primary: A.dien > 0 });
    if (b.id === 'dan' && l) button(ctx, 'Luyện đan', x + 222, y + 92, 110, 28, () => { view.dan = true; }, { size: 12, primary: true });
  });
}
function drawDan(ctx, game, x0, y0) {
  const st = game.state, l = st.dp.dan || 0, here = inMain(game);
  text(ctx, `Đan phòng tầng ${l} · chọn đan phương`, x0, y0 + 18, 16, GOLD, { bold: true });
  button(ctx, '← Động phủ', x0 + 700, y0, 150, 28, () => { view.dan = false; }, { size: 12 });
  RECIPES.forEach((r, i) => {
    const x = x0 + (i % 2) * 432, y = y0 + 34 + Math.floor(i / 2) * 84, it = ITEMS[r.out], open = l >= r.lv, ok = open && has(st, r.need);
    box(ctx, x, y, 424, 76, open ? 0.72 : 0.4);
    text(ctx, it.name, x + 12, y + 24, 16, open ? INK : DIM, { bold: true });
    text(ctx, open ? it.desc : `Cần Đan phòng tầng ${r.lv}`, x + 12, y + 42, 11, DIM, { max: 290 });
    text(ctx, 'Cần: ' + costTxt(r.need) + ` · đang có ${(st.bag && st.bag[r.out]) || 0}`, x + 12, y + 62, 11, ok ? OK : BAD, { max: 300 });
    if (open) button(ctx, 'Luyện', x + 330, y + 22, 80, 30, () => {
      if (!here) return toast('Phải về thế giới chính mới luyện được.', false); if (!has(st, r.need)) return toast('Chưa đủ vật liệu.', false);
      pay(st, r.need); st.bag = st.bag || {}; st.bag[r.out] = (st.bag[r.out] || 0) + 1; bus.emit('sfx', 'upgrade'); note(`Đan thành: +1 ${it.name}`, it.col);
      bus.emit('sect_craft', { out: r.out }); save(st); }, { primary: ok && here, size: 13 });
  });
}


// ================= HẢO CẢM với người trong Ma Tình Tông =================
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
export const BONDS = [
  { id: 'tantamtu', name: 'Tần Tâm Từ', when: 'back_hub', dual: { k: { atk: 0.1, qi: 25 }, txt: 'Công lực +10%, chân khí +25',
    lines: [['tantamtu', 'Chỉ là cùng vận công thôi đấy. Ngồi xuống, tĩnh tâm.'], ['tadiem', 'Theo ý nàng.'], ['tadiem', '(Hai luồng chân khí hòa vào nhau, chạy trọn một vòng chu thiên.)'], ['tantamtu', '...Chân khí của ngươi vững hơn trước nhiều. Đừng có đắc ý.']] }, likes: ['baokhi', 'kimcuong', 'chienhon'], buff: 'Chân khí +15', buffK: { qi: 15 },
    react: ['Hừ, cũng biết điều đấy.', 'Thứ này... tạm được.', 'Đừng tưởng tặng đồ là ta bỏ qua chuyện hôm trước.'],
    scenes: { 1: [['tantamtu', 'Lại mang đồ tới? Đừng tưởng chút đan dược là mua được lòng ta.'], ['tadiem', 'Không mua gì cả. Chỉ thấy hợp với nàng.'], ['tantamtu', '...Hừ. Để đó đi.']],
      3: [['tantamtu', 'Dạo này ngươi hay biến mất mấy ngày liền. Đi đâu?'], ['tadiem', 'Bế quan một chút.'], ['tantamtu', 'Lần sau bế quan thì nói một tiếng. Ta không thích phải đi tìm.']],
      5: [['tantamtu', 'Lúc đầu ta tưởng ngươi chỉ là tên vô dụng ở rể nhà họ Tần.'], ['tantamtu', 'Giờ thì ai muốn động tới ngươi, phải bước qua Tần Tâm Từ này trước.'], ['tadiem', 'Có nàng che chở, ta yên tâm rồi.']] } },
  { id: 'nguyetnhu', name: 'Nguyệt Như', when: 'back_hub', likes: ['hoixuan', 'tukhi', 'linhthao'], buff: 'Khí huyết +4%', buffK: { hp: 0.04 },
    react: ['Cô gia cho nô tỳ thật ạ?', 'Nô tỳ sẽ cất kĩ.', 'Cô gia đừng tiêu hoang quá, tiểu thư biết lại mắng.'],
    scenes: { 1: [['nguyetnhu', 'Cô gia cho nô tỳ thật sao? Tiểu thư mà thấy chắc lại cằn nhằn mất.'], ['tadiem', 'Cứ nói là ta ép nhận.']],
      3: [['nguyetnhu', 'Cô gia dạo này khác trước nhiều lắm. Người trong tông không còn dám chê cười nữa.'], ['nguyetnhu', 'Nô tỳ... thấy mừng cho cô gia.']],
      5: [['nguyetnhu', 'Sau này cô gia đi đâu xa, nhớ để nô tỳ chuẩn bị hành lý.'], ['nguyetnhu', 'Có người lo cơm nước, cô gia đỡ vất vả.'], ['tadiem', 'Được, giao cho ngươi.']] } },
  { id: 'duchongnhan', name: 'Dục Hồng Nhan', when: 'c10_write', dual: { k: { atk: 0.12, hp: 0.05 }, txt: 'Công lực +12%, khí huyết +5%',
    lines: [['duchongnhan', 'Bổn tọa cho ngươi mượn một tia hỏa khí luyện thân. Vận công theo ta.'], ['tadiem', 'Đa tạ tông chủ.'], ['tadiem', '(Hỏa khí ấm nóng theo kinh mạch tràn khắp người, chân nguyên cuộn lên một tầng.)'], ['duchongnhan', 'Hừ. Lần sau tự mà ngộ, đừng trông vào bổn tọa.']] }, likes: ['taytuy', 'ngungkhi', 'thaicuc', 'thuhon'], buff: 'Công lực +4%', buffK: { atk: 0.04 },
    react: ['Ngươi cũng có mắt nhìn.', 'Bổn tọa nhận.', 'Lần sau mang thứ gì quý hơn.'],
    scenes: { 1: [['duchongnhan', 'Ngươi tặng bổn tọa thứ này? Gan cũng không nhỏ.'], ['tadiem', 'Đệ tử chỉ muốn tỏ lòng kính trọng.'], ['duchongnhan', 'Lời hay thì ai cũng nói được. Để xem ngươi làm được gì.']],
      3: [['duchongnhan', 'Tu vi ngươi tăng nhanh hơn bổn tọa tưởng.'], ['duchongnhan', 'Cứ giữ nhịp này. Ma Tình Tông cần người như ngươi.']],
      5: [['duchongnhan', 'Từ nay ngươi ra vào Tàng Kim Lâu không cần bẩm báo.'], ['duchongnhan', 'Đừng làm bổn tọa thất vọng.'], ['tadiem', 'Đệ tử tuân lệnh.']] } },
];
const BOND_AT = [0, 15, 40, 80, 130, 200];
const bondLv = v => { let l = 0; for (let i = 1; i < BOND_AT.length; i++) if (v >= BOND_AT[i]) l = i; return l; };
const BOND_PERK = ['—', 'Cảnh riêng 1', 'Phần cộng riêng', 'Cảnh riêng 2', 'Trợ chiến khi đánh boss ở thế giới chính', 'Cảnh riêng 3 · +10 nguyên điểm'];
function bondState(st) { st.bond = st.bond || {}; for (const b of BONDS) st.bond[b.id] = st.bond[b.id] || { v: 0, day: '', gifts: 0, talked: false, seen: 0 }; return st.bond; }
const bondOpen = (st, b) => !!(st.flags[b.when] || st.admin);
function bondDay(o) { const d = today(); if (o.day !== d) { o.day = d; o.gifts = 0; o.talked = false; } }
// phần cộng bị động từ hảo cảm (tầng 2 trở lên)
globalThis.__bondK = st => { const out = { hp: 0, qi: 0, atk: 0 }; if (!st || !st.bond) return out; if (st.dualBuff && st.dualBuff.until > Date.now()) for (const [k, v] of Object.entries(st.dualBuff.k)) out[k] += v; for (const b of BONDS) { const o = st.bond[b.id]; if (o && bondLv(o.v) >= 2) for (const [k, v] of Object.entries(b.buffK)) out[k] += v; } return out; };
function addBond(game, b, n) {
  const st = game.state, o = bondState(st)[b.id], l0 = bondLv(o.v); o.v += n; const l1 = bondLv(o.v);
  note(`${b.name} · hảo cảm +${n}`, [255, 150, 190]);
  if (l1 > l0) {
    toast(`Hảo cảm với ${b.name} lên tầng ${l1}: ${BOND_PERK[l1]}`, false); bus.emit('sfx', 'upgrade');
    if (l1 === 5) st.points = Math.round((st.points + 10) * 1000) / 1000;
    if (l1 === 2 && game.player && game.player.applySoul) { const p = game.player, k = p.hp / p.maxHp; p.applySoul(false); p.hp = p.maxHp * k; }
    const sc = [1, 3, 5].filter(k => k > (o.seen || 0) && k <= l1).pop();
    if (sc) { o.seen = sc; ui.panel = null; startDialog(b.scenes[sc]); }
  }
  save(st);
}
// song tu: cùng vận công một vòng chu thiên, nhận phần cộng 20 phút + chút nguyên điểm, hảo cảm +2
function dualDone(game, b) {
  const st = game.state, p = game.player; st.dualBuff = { until: Date.now() + 20 * 60 * 1000, k: b.dual.k, who: b.id };
  st.points = Math.round((st.points + 0.5) * 1000) / 1000;
  if (p && p.applySoul) { const k = p.hp / p.maxHp; p.applySoul(false); p.hp = Math.min(p.maxHp, p.maxHp * k + p.maxHp * 0.3); p.qi = p.maxQi; }
  bus.emit('sfx', 'upgrade'); bus.emit('dual_done', b.id);
  try { const P = globalThis.__PFX || {}, art = ['lp_huyet', 'g_glow', 'portal_open'].find(n => P[n]); if (art && p && globalThis.__pfx) globalThis.__pfx(art, p.x, p.y - 40, { s: 1.2 }); } catch (e) {}
  toast(`Song tu với ${b.name}: ${b.dual.txt} trong 20 phút · +0.5 nguyên điểm.`, false); addBond(game, b, 2);
}
// ---------- thông tin nhân vật chính trong cốt truyện ----------
export const NPC_INFO = {
  tantamtu: { title: 'Ma Tình Tông · thê tử của Tạ Diệm', desc: 'Con gái nhà họ Tần, nơi Tạ Diệm ở rể. Ngoài lạnh trong nóng, kiêu ngạo nhưng rất bênh người nhà. Tu luyện công pháp Ma Tình Tông.', bond: 'tantamtu' },
  nguyetnhu: { title: 'Nha hoàn thân cận của Tần Tâm Từ', desc: 'Gọi Tạ Diệm là "cô gia". Chu đáo, hay lo chuyện cơm nước, sách vở cho cả hai.', bond: 'nguyetnhu' },
  duchongnhan: { title: 'Tông chủ Ma Tình Tông', desc: 'Tự xưng "bổn tọa", tính tình cao ngạo, tu hỏa hệ công pháp với hình thái phượng hoàng. Người nắm quyền cao nhất trong tông.', bond: 'duchongnhan' },
  tongchu: { title: 'Tông chủ Ma Tình Tông', desc: 'Tự xưng "bổn tọa", tính tình cao ngạo, tu hỏa hệ công pháp với hình thái phượng hoàng. Người nắm quyền cao nhất trong tông.', bond: 'duchongnhan', name: 'Dục Hồng Nhan' },
  diephophap: { title: 'Hộ pháp Ma Tình Tông', desc: 'Một trong những người giữ kỷ cương của tông môn, có phòng riêng trong tông. Công pháp thiên về hàn băng.' },
  truyencong: { title: 'Truyền công trưởng lão', desc: 'Trưởng lão phụ trách truyền thụ công pháp cho đệ tử Ma Tình Tông.' },
  olinhtien: { title: 'Chủ nhân Xà điện', desc: 'Cao thủ có xà điện riêng. Có nhiều hình thái chiến đấu, khí tức tím tà dị.' },
};
function npcKey(o) { const k = o && ((o.def && o.def.id) || o.charId || o.id); return NPC_INFO[k] ? k : (o && o.ch && Object.keys(NPC_INFO).find(n => (NPC_INFO[n].name || '') === o.ch.name)) || null; }
globalThis.__npcInfoKey = npcKey;
export function drawNpcInfo(ctx, game, W, H) {
  const k = ui.npcInfo; if (!k) return; const I = NPC_INFO[k]; if (!I) { ui.npcInfo = null; return; }
  const st = game.state, CH = globalThis.__CHARS || {}, name = I.name || (CH[k] && CH[k].name) || k;
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H);
  const w = 620, h = 330, x = (W - w) / 2, y = (H - h) / 2; box(ctx, x, y, w, h, 0.92);
  ui.buttons.push({ x: 0, y: 0, w: W, h: H, onClick: () => {} });
  portrait(ctx, I.bond || k, x + 110, y + 120, 170, 'diamond_ink');
  text(ctx, name, x + 220, y + 46, 24, GOLD, { bold: true });
  text(ctx, I.title, x + 220, y + 72, 14, '#ffcf7a', { max: 380 });
  let yy = y + 104; ctx.font = `13px ${FONT}`; let line = '';
  for (const wd of tach(I.desc)) { const t = line ? line + ' ' + wd : wd; if (ctx.measureText(t).width > 370 && line) { text(ctx, line, x + 220, yy, 13, INK); line = wd; yy += 19; } else line = t; } if (line) { text(ctx, line, x + 220, yy, 13, INK); yy += 19; }
  if (I.bond) { const o = bondState(st)[I.bond], l = bondLv(o.v); yy += 10; text(ctx, `Hảo cảm: ${'♥'.repeat(l)}${'♡'.repeat(5 - l)}  (${o.v})`, x + 220, yy, 14, '#ff8fb5', { bold: true }); yy += 20;
    const b = BONDS.find(z => z.id === I.bond); if (b && b.dual) text(ctx, l >= 4 ? 'Song tu: đã mở (Tông môn › Hảo cảm)' : 'Song tu: mở ở hảo cảm tầng 4', x + 220, yy, 12, l >= 4 ? OK : DIM);
    if (st.dualBuff && st.dualBuff.who === I.bond && st.dualBuff.until > Date.now()) text(ctx, `Đang hưởng song tu: còn ${Math.ceil((st.dualBuff.until - Date.now()) / 60000)} phút`, x + 220, yy + 18, 12, OK); }
  button(ctx, 'Đóng', x + w - 110, y + h - 46, 90, 32, () => { ui.npcInfo = null; }, { size: 13 });
}
function drawBonds(ctx, game, x0, y0) {
  const st = game.state, B = bondState(st), here = inMain(game);
  if (view.gift) { drawGift(ctx, game, x0, y0); return; }
  text(ctx, 'Trò chuyện mỗi ngày một lần, tặng tối đa 3 món mỗi người mỗi ngày (♥ = món người đó thích, được gấp đôi hảo cảm). Chỉ gặp được khi ở thế giới chính.', x0, y0 + 10, 12, DIM, { max: 860 });
  BONDS.forEach((b, i) => {
    const x = x0 + i * 288, y = y0 + 22, o = B[b.id], open = bondOpen(st, b); bondDay(o);
    const l = bondLv(o.v), nx = BOND_AT[Math.min(5, l + 1)], pv = l >= 5 ? 1 : (o.v - BOND_AT[l]) / (nx - BOND_AT[l]);
    box(ctx, x, y, 280, 360, open ? 0.72 : 0.4);
    portrait(ctx, b.id, x + 140, y + 70, 120, 'diamond_ink');
    text(ctx, b.name, x + 140, y + 152, 18, open ? INK : DIM, { bold: true, align: 'center' });
    text(ctx, '♥'.repeat(l) + '♡'.repeat(5 - l), x + 140, y + 174, 16, '#ff8fb5', { align: 'center' });
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x + 20, y + 184, 240, 8); ctx.fillStyle = '#ff8fb5'; ctx.fillRect(x + 20, y + 184, 240 * pv, 8);
    text(ctx, l >= 5 ? `Hảo cảm ${o.v} · tối đa` : `Hảo cảm ${o.v} / ${nx}`, x + 140, y + 208, 11, DIM, { align: 'center' });
    if (!open) { text(ctx, 'Chưa quen biết', x + 140, y + 250, 14, DIM, { align: 'center' }); return; }
    [2, 4].forEach((k, j) => text(ctx, `Tầng ${k}: ${k === 2 ? b.buff : 'trợ chiến đánh boss'}`, x + 20, y + 230 + j * 16, 11, l >= k ? OK : DIM, { max: 240 }));
    text(ctx, 'Thích: ' + b.likes.map(k => (ITEMS[k] || MATS[k]).name).join(', '), x + 20, y + 270, 11, '#ffcf7a', { max: 240 });
    button(ctx, o.talked ? 'Đã trò chuyện' : 'Trò chuyện', x + 20, y + 286, 116, 30, () => {
      if (!here) return toast('Phải về Ma Tình Tông mới gặp được.', false); if (o.talked) return toast('Hôm nay đã trò chuyện rồi.', false);
      o.talked = true; ui.panel = null; startDialog([[b.id, b.react[Math.floor(Math.random() * b.react.length)]]], () => addBond(game, b, 3)); }, { size: 12, primary: !o.talked && here });
    button(ctx, `Tặng quà (${3 - o.gifts})`, x + 144, y + 286, 116, 30, () => {
      if (!here) return toast('Phải về Ma Tình Tông mới gặp được.', false); if (o.gifts >= 3) return toast('Hôm nay đã tặng đủ 3 món.', false); view.gift = b.id; }, { size: 12, primary: o.gifts < 3 && here });
    if (l >= 1) button(ctx, 'Xem lại cảnh', b.dual ? x + 20 : x + 70, y + 322, b.dual ? 116 : 140, 26, () => { ui.panel = null; startDialog([1, 3, 5].filter(k => k <= l).flatMap(k => b.scenes[k])); }, { size: 11 });
    if (b.dual) { const ok = l >= 4, done = o.dual === today();
      button(ctx, !ok ? 'Song tu · tầng 4' : done ? 'Đã song tu' : 'Song tu', x + 144, y + 322, 116, 26, () => {
        if (!ok) return toast(`Song tu mở khi hảo cảm với ${b.name} đạt tầng 4.`, false); if (!here) return toast('Phải về Ma Tình Tông mới gặp được.', false); if (done) return toast('Mỗi ngày song tu một lần.', false);
        o.dual = today(); ui.panel = null; startDialog(b.dual.lines, () => dualDone(game, b)); }, { size: 11, primary: ok && !done && here }); }
  });
}
function drawGift(ctx, game, x0, y0) {
  const st = game.state, b = BONDS.find(x => x.id === view.gift), o = bondState(st)[b.id];
  text(ctx, `Tặng quà cho ${b.name} · còn ${3 - o.gifts} lượt hôm nay`, x0, y0 + 14, 16, GOLD, { bold: true });
  button(ctx, '← Quay lại', x0 + 700, y0, 150, 28, () => { view.gift = null; }, { size: 12 });
  const list = [...Object.keys(ITEMS).filter(k => (st.bag || {})[k] > 0).map(k => ({ k, n: st.bag[k], name: ITEMS[k].name, item: true })),
    ...Object.keys(MATS).filter(k => st.mats[k] > 0).map(k => ({ k, n: st.mats[k], name: MATS[k].name, item: false }))];
  if (!list.length) text(ctx, 'Không có gì để tặng. Hãy luyện đan hoặc mang vật liệu về từ các thế giới.', x0, y0 + 60, 14, DIM);
  list.forEach((g, i) => { const like = b.likes.includes(g.k), pts = (g.item ? 4 : 2) * (like ? 2 : 1);
    button(ctx, `${like ? '♥ ' : ''}${g.name} ×${g.n}  (+${pts})`, x0 + (i % 3) * 290, y0 + 36 + Math.floor(i / 3) * 40, 280, 34, () => {
      if (o.gifts >= 3) return toast('Hôm nay đã tặng đủ 3 món.', false);
      if (g.item) st.bag[g.k]--; else st.mats[g.k]--; o.gifts++; bus.emit('sect_gift', { id: b.id });
      addBond(game, b, pts); if (o.gifts >= 3 || ui.panel === null) view.gift = null; }, { size: 12, primary: like }); });
}
// trợ chiến: hảo cảm tầng 4 · khi đánh boss ở thế giới chính, người đó tới giúp 25 giây (mỗi người hồi 120 giây)
const assist = { cd: {}, on: [] };
globalThis.__sectTick = (game, dt) => {
  const st = game.state; if (!st || !st.bond) return;
  for (const k in assist.cd) assist.cd[k] -= dt;
  assist.on = assist.on.filter(a => { a.t -= dt; if (a.t <= 0 || a.al.dead) { game.allies = game.allies.filter(x => x !== a.al); return false; } return true; });
  if (!inMain(game) || game.cutscene || ui.dialog || !game.player) return;
  const boss = game.enemies.find(e => e.d && e.d.boss && !e.dead && !e.d.still && Math.hypot(e.x - game.player.x, e.y - game.player.y) < 700); if (!boss) return;
  for (const b of BONDS) {
    const o = st.bond[b.id]; if (!o || bondLv(o.v) < 4 || (assist.cd[b.id] || 0) > 0 || assist.on.some(a => a.id === b.id)) continue;
    if (game.allies.some(a => a.charKey === b.id)) continue;   // đã có mặt trong cốt truyện
    const p = game.player, al = new Ally(p.x - 60, p.y + 40, b.id, 12 + 4 * Math.max(0, st.realm || 0), st.realm);
    al.hp = al.maxHp = Math.round(p.maxHp * 0.8); game.allies.push(al); assist.on.push({ id: b.id, al, t: 25 }); assist.cd[b.id] = 120;
    toast(`${b.name} tới trợ chiến!`, false); bus.emit('sfx', 'upgrade');
  }
};

// ================= NHIỆM VỤ TÔNG MÔN hằng ngày + CỐNG HIẾN =================
const SQ = [
  { id: 'kill', name: 'Thanh trừ yêu tà', desc: 'Hạ 15 kẻ địch bất kỳ', need: 15, ev: 'kill', rew: 20 },
  { id: 'killx', name: 'Lịch luyện dị giới', desc: 'Hạ 10 kẻ địch ở thế giới khác', need: 10, ev: 'killx', rew: 30 },
  { id: 'boss', name: 'Trảm đầu lĩnh', desc: 'Hạ 1 boss', need: 1, ev: 'boss', rew: 35 },
  { id: 'craft', name: 'Luyện đan cho tông môn', desc: 'Luyện 2 viên đan ở Đan phòng', need: 2, ev: 'craft', rew: 25 },
  { id: 'mat', name: 'Nộp linh thảo', desc: 'Nộp 6 Linh thảo cho Dược đường', need: 6, ev: 'submit', rew: 20, submit: 'linhthao' },
  { id: 'arena', name: 'Khiêu chiến Thiên Kiêu', desc: 'Thắng 1 trận ở Đấu trường Thiên Kiêu', need: 1, ev: 'arena', rew: 30 },
  { id: 'gift', name: 'Kết giao đồng môn', desc: 'Tặng quà 2 lần', need: 2, ev: 'gift', rew: 15 },
  { id: 'harvest', name: 'Chăm sóc động phủ', desc: 'Thu hoạch Tĩnh thất hoặc Linh điền 1 lần', need: 1, ev: 'harvest', rew: 15 },
];
function sqState(st) {
  const d = today(); st.sq = st.sq || {};
  if (st.sq.day !== d) { let h = 0; for (const c of d) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const pool = SQ.slice(), list = []; for (let i = 0; i < 3; i++) { h = (h * 1103515245 + 12345) >>> 0; list.push(pool.splice(h % pool.length, 1)[0].id); }
    st.sq = { day: d, list: list.map(id => ({ id, have: 0, claimed: false })), bonus: false }; }
  return st.sq;
}
function sqProgress(ev, n = 1) {
  const st = G && G.state; if (!st || !sectOpen(st)) return; const q = sqState(st);
  for (const it of q.list) { const T = SQ.find(t => t.id === it.id); if (T.ev === ev && it.have < T.need) { it.have = Math.min(T.need, it.have + n); if (it.have >= T.need) toast(`Nhiệm vụ tông môn xong: ${T.name} · về nhận thưởng`, false); } }
}
bus.on('enemy_dead', ({ e }) => { const g = G; if (!g || g.arena || g.pvp || !e || !e.d || e.d.still) return; sqProgress('kill');
  if ((g.scene && g.scene.def.world || 'main') !== 'main') sqProgress('killx'); if (e.d.boss) sqProgress('boss'); });
bus.on('sect_craft', () => sqProgress('craft')); bus.on('sect_gift', () => sqProgress('gift')); bus.on('sect_harvest', () => sqProgress('harvest')); bus.on('arena_win', () => sqProgress('arena'));
function drawQuests(ctx, game, x0, y0) {
  const st = game.state, q = sqState(st), here = inMain(game);
  text(ctx, 'Ba nhiệm vụ mỗi ngày (đổi lúc 0 giờ). Làm xong ở đâu cũng được, về Ma Tình Tông để nhận thưởng.', x0, y0 + 10, 12, DIM, { max: 860 });
  q.list.forEach((it, i) => {
    const T = SQ.find(t => t.id === it.id), y = y0 + 24 + i * 96, done = it.have >= T.need;
    box(ctx, x0, y, 860, 88, 0.72);
    icon(ctx, 'dp_token', x0 + 10, y + 10, 68);
    text(ctx, T.name, x0 + 92, y + 28, 17, INK, { bold: true });
    text(ctx, `${T.desc} · ${it.have}/${T.need}`, x0 + 92, y + 50, 13, done ? OK : '#ffe3b0');
    text(ctx, `Thưởng: ${T.rew} cống hiến · 2 nguyên điểm`, x0 + 92, y + 70, 11, DIM);
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x0 + 420, y + 44, 240, 8); ctx.fillStyle = done ? '#8ff09a' : '#ffcf7a'; ctx.fillRect(x0 + 420, y + 44, 240 * it.have / T.need, 8);
    if (T.submit && !done) button(ctx, `Nộp (${st.mats[T.submit] || 0})`, x0 + 680, y + 28, 80, 32, () => {
      if (!here) return toast('Phải về Ma Tình Tông mới nộp được.', false); const n = Math.min(T.need - it.have, st.mats[T.submit] || 0); if (!n) return toast('Không có vật liệu để nộp.', false);
      st.mats[T.submit] -= n; it.have += n; save(st); }, { size: 12 });
    button(ctx, it.claimed ? 'Đã nhận' : 'Nhận thưởng', x0 + 770, y + 28, 80, 32, () => {
      if (it.claimed) return; if (!done) return toast('Chưa xong nhiệm vụ.', false); if (!here) return toast('Về Ma Tình Tông để nhận thưởng.', false);
      it.claimed = true; bus.emit('sect_claim'); st.cong = (st.cong || 0) + T.rew; st.points = Math.round((st.points + 2) * 1000) / 1000; note(`Cống hiến +${T.rew} · nguyên điểm +2`, [255, 207, 122]); bus.emit('sfx', 'upgrade');
      if (!q.bonus && q.list.every(x => x.claimed)) { q.bonus = true; st.cong += 30; toast('Xong cả 3 nhiệm vụ hôm nay: thưởng thêm 30 cống hiến.', false); }
      save(st); }, { size: 12, primary: done && !it.claimed && here });
  });
  text(ctx, q.bonus ? 'Hôm nay đã nhận thưởng hoàn thành cả 3 nhiệm vụ.' : 'Nhận đủ 3 nhiệm vụ: thưởng thêm 30 cống hiến.', x0, y0 + 320, 13, q.bonus ? OK : '#ffcf7a');
}
const SHOP = [
  { k: 'hoixuan', c: 15 }, { k: 'tukhi', c: 15 }, { k: 'kimcuong', c: 30 }, { k: 'baokhi', c: 30 }, { k: 'baohap', c: 40 },
  { m: 'linhthao', c: 6 }, { m: 'huyenthiet', c: 25 }, { m: 'thaicuc', c: 35 }, { m: 'thuhon', c: 35 }, { m: 'chienhon', c: 35 },
  { k: 'taytuy', c: 150 }, { side: true, c: 200 },
];
function drawShop(ctx, game, x0, y0) {
  const st = game.state, here = inMain(game);
  text(ctx, 'Đổi điểm cống hiến lấy đan dược, vật liệu hoặc một quyển công pháp phụ ngẫu nhiên. Chỉ đổi được ở Ma Tình Tông.', x0, y0 + 10, 12, DIM, { max: 860 });
  SHOP.forEach((s, i) => {
    const x = x0 + (i % 3) * 290, y = y0 + 24 + Math.floor(i / 3) * 76, ok = (st.cong || 0) >= s.c;
    const name = s.side ? 'Công pháp phụ ngẫu nhiên' : s.k ? ITEMS[s.k].name : MATS[s.m].name, have = s.side ? '' : ` · đang có ${s.k ? (st.bag && st.bag[s.k]) || 0 : st.mats[s.m] || 0}`;
    box(ctx, x, y, 282, 68, 0.72);
    if (s.m) icon(ctx, 'mat_' + s.m, x + 8, y + 10, 48); else if (s.side) icon(ctx, 'dp_token', x + 8, y + 10, 48); else if (globalThis.__drawDan) globalThis.__drawDan(ctx, s.k, x + 32, y + 34, 46);
    text(ctx, name, x + 64, y + 26, 14, INK, { bold: true, max: 150 }); text(ctx, `${s.c} cống hiến${have}`, x + 64, y + 46, 11, ok ? '#ffcf7a' : BAD, { max: 150 });
    button(ctx, 'Đổi', x + 218, y + 18, 54, 30, () => {
      if (!here) return toast('Phải về Ma Tình Tông mới đổi được.', false); if (!ok) return toast('Chưa đủ cống hiến.', false);
      if (s.side) { const pool = Object.keys(SIDE).filter(k => !(st.side && st.side[k]) && !/^wu_/.test(k)); if (!pool.length) return toast('Đã học hết công pháp phụ.', false);
        st.cong -= s.c; game.learnSide(pool[Math.floor(Math.random() * pool.length)]); }
      else if (s.k) { st.cong -= s.c; st.bag = st.bag || {}; st.bag[s.k] = (st.bag[s.k] || 0) + 1; note(`Đổi được: ${name}`, ITEMS[s.k].col); }
      else { st.cong -= s.c; st.mats[s.m] = (st.mats[s.m] || 0) + 1; note(`Đổi được: ${name}`, MATS[s.m].col); }
      bus.emit('sfx', 'upgrade'); save(st); }, { size: 12, primary: ok && here });
  });
}


// ================= NHIỆM VỤ ẨN của Hệ thống: chỉ Tạ Diệm thấy (không ai khác biết Hệ thống) =================
const HQ = [
  { id: 'kill', name: 'Sát phạt quả đoán', desc: 'Hạ 200 kẻ địch', need: 200, ev: 'kill', pts: 15 },
  { id: 'assassin', name: 'Bóng tối là bạn', desc: 'Đánh lén thành công 20 lần', need: 20, ev: 'assassin', pts: 10 },
  { id: 'boss', name: 'Kẻ săn đầu lĩnh', desc: 'Hạ 10 boss', need: 10, ev: 'boss', pts: 20 },
  { id: 'worlds', name: 'Lữ khách vạn giới', desc: 'Đặt chân tới 4 thế giới khác', need: 4, ev: 'world', pts: 20 },
  { id: 'build', name: 'An cư lạc nghiệp', desc: 'Xây đủ 4 công trình động phủ', need: 4, ev: 'build', pts: 10 },
  { id: 'bond', name: 'Nhân duyên', desc: 'Hảo cảm tầng 3 với 2 người', need: 2, ev: 'bond3', pts: 10 },
  { id: 'dan', name: 'Đan sư nhập môn', desc: 'Luyện 10 viên đan', need: 10, ev: 'craft', pts: 8 },
  { id: 'arena', name: 'Thiên Kiêu bất bại', desc: 'Thắng 5 trận Đấu trường Thiên Kiêu', need: 5, ev: 'arena', pts: 15 },
  { id: 'cong', name: 'Trụ cột tông môn', desc: 'Nhận thưởng 10 nhiệm vụ tông môn', need: 10, ev: 'claim', pts: 12 },
  { id: 'night', name: 'Cú đêm tu luyện', desc: 'Tu luyện trong khoảng 0–4 giờ sáng', need: 1, ev: 'night', pts: 3 },
];
const isTD = st => !st.hero || st.hero === 'tadiem';
function hqState(st) { st.hq = st.hq || {}; for (const q of HQ) st.hq[q.id] = st.hq[q.id] || { have: 0, seen: false, done: false }; st.hqW = st.hqW || {}; return st.hq; }
function sysLine(msg) { toast(msg, true); }
function hqProgress(ev, n = 1, abs = null) {
  const st = G && G.state; if (!st || st.online || !st.flags || !st.flags.system_on || !isTD(st)) return; const H = hqState(st);   // bản Online không có Hệ thống và nguyên điểm
  for (const q of HQ) { if (q.ev !== ev) continue; const o = H[q.id]; if (o.done) continue;
    o.have = Math.min(q.need, abs != null ? Math.max(o.have, abs) : o.have + n);
    if (!o.seen && o.have > 0) { o.seen = true; sysLine(`【Hệ thống】Phát hiện nhiệm vụ ẩn: ${q.name}`); }
    if (o.have >= q.need) { o.done = true; st.points = Math.round((st.points + q.pts) * 1000) / 1000; sysLine(`【Hệ thống】Hoàn thành nhiệm vụ ẩn «${q.name}» · thưởng ${q.pts} nguyên điểm`); bus.emit('sfx', 'upgrade'); save(st); } }
}
bus.on('enemy_dead', ({ e, src }) => { const g = G; if (!g || g.arena || g.pvp || !e || !e.d || e.d.still) return; hqProgress('kill'); if (e.d.boss) hqProgress('boss'); });
bus.on('assassin', () => hqProgress('assassin')); bus.on('sect_craft', () => hqProgress('craft')); bus.on('arena_win', () => hqProgress('arena')); bus.on('sect_claim', () => hqProgress('claim'));
bus.on('sect_build', () => { const d = G && G.state && G.state.dp; if (d) hqProgress('build', 0, DP.filter(b => d[b.id] > 0).length); });
const hqTick = { t: 0 };
const _tick0 = globalThis.__sectTick;
globalThis.__sectTick = (game, dt) => {
  _tick0(game, dt);
  hqTick.t -= dt; if (hqTick.t > 0) return; hqTick.t = 2;
  const st = game.state; if (!st || !st.flags || !st.flags.system_on) return; hqState(st);
  const w = game.scene && game.scene.def.world; if (w && w !== 'main' && !game.arena && !game.pocket && !game.pvp && !st.hqW[w]) { st.hqW[w] = 1; hqProgress('world', 0, Object.keys(st.hqW).length); }
  if (st.bond) hqProgress('bond3', 0, BONDS.filter(b => st.bond[b.id] && bondLv(st.bond[b.id].v) >= 3).length);
  const h = new Date().getHours(); if (h < 4 && game.mode === 'play') hqProgress('night');
};
function drawHidden(ctx, game, x0, y0) {
  const st = game.state, H = hqState(st);
  if (!isTD(st)) { text(ctx, 'Chỉ khi điều khiển Tạ Diệm mới thấy nhiệm vụ ẩn của Hệ thống.', x0, y0 + 40, 15, DIM); return; }
  text(ctx, 'Nhiệm vụ do Hệ thống giao riêng cho ký chủ. Chưa phát hiện thì hiện "???" — cứ chơi, Hệ thống sẽ tự báo.', x0, y0 + 10, 12, '#9fe6ff', { max: 860 });
  HQ.forEach((q, i) => { const o = H[q.id], x = x0 + (i % 2) * 432, y = y0 + 24 + Math.floor(i / 2) * 64;
    box(ctx, x, y, 424, 58, 0.75, '14,40,52');
    text(ctx, o.seen ? q.name : '???', x + 12, y + 22, 15, o.done ? OK : o.seen ? '#9fe6ff' : DIM, { bold: true, max: 280 });
    text(ctx, o.seen ? `${q.desc} · ${o.have}/${q.need}` : 'Chưa phát hiện', x + 12, y + 44, 11, DIM, { max: 300 });
    text(ctx, o.done ? 'Đã xong' : `+${q.pts} điểm`, x + 412, y + 22, 12, o.done ? OK : '#ffcf7a', { align: 'right' }); });
}

// ================= HẠ TẦNG: mã lưu (chuyển bản lưu giữa máy / giữa trang GitHub và trang Claude) =================
const b64u = buf => { let s = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64u = t => { const s = atob(t.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((t.length + 3) % 4)); const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
async function gz(str, dir) {
  if (typeof CompressionStream === 'undefined') return null;
  const st = new Blob([str]).stream().pipeThrough(dir ? new CompressionStream('gzip') : new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(st).arrayBuffer());
}
export async function exportSave(st) {
  const js = JSON.stringify(st), z = await gz(js, true);
  return z ? 'TLDS1' + b64u(z) : 'TLDS0' + b64u(new TextEncoder().encode(js));
}
export async function importSave(code) {
  const t = String(code || '').trim().replace(/\s+/g, ''); let js;
  if (t.startsWith('TLDS1')) js = new TextDecoder().decode(await gz(new Blob([unb64u(t.slice(5))]), false).catch(() => null) || new Uint8Array());
  else if (t.startsWith('TLDS0')) js = new TextDecoder().decode(unb64u(t.slice(5)));
  else if (t.startsWith('{')) js = t;
  else throw new Error('Mã lưu không đúng');
  const s = JSON.parse(js); if (!s || s.v !== 3 || !s.flags) throw new Error('Mã lưu không hợp lệ'); return s;
}
function htmlBox(title, build) {
  const old = document.getElementById('tld-savebox'); if (old) old.remove();
  const b = document.createElement('div'); b.id = 'tld-savebox';
  b.style.cssText = 'position:fixed;left:50%;top:46%;transform:translate(-50%,-50%);width:min(580px,94vw);background:#1c1410;border:2px solid #d9b56a;border-radius:10px;padding:14px 16px;z-index:99;color:#f3e9d2;font:14px serif';
  const h = document.createElement('div'); h.textContent = title; h.style.cssText = 'font-weight:bold;margin-bottom:6px'; b.append(h);
  const mk = (t, f, bg = '#7a2a1a') => { const x = document.createElement('button'); x.textContent = t; x.style.cssText = `font:14px serif;padding:6px 12px;margin:6px 8px 0 0;background:${bg};color:#fff;border:1px solid #d9b56a;border-radius:6px;cursor:pointer`; x.onclick = f; return x; };
  build(b, mk); b.append(mk('Đóng', () => b.remove(), '#333'));
  b.onkeydown = e => e.stopPropagation(); document.body.append(b); return b;
}
const taCss = 'width:100%;box-sizing:border-box;font:11px monospace;background:#0d0907;color:#ffd27a;border:1px solid #8a6a3a;border-radius:6px;padding:6px;resize:none';
export async function openExport(game) {
  save(game.state); const code = await exportSave(game.state);
  htmlBox(`Mã lưu (${Math.round(code.length / 1024)} KB) · chép rồi dán vào máy khác: Cài đặt › Nhập mã lưu`, (b, mk) => {
    const ta = document.createElement('textarea'); ta.rows = 7; ta.readOnly = true; ta.value = code; ta.style.cssText = taCss; ta.onclick = () => ta.select(); b.append(ta);
    const cp = mk('Sao chép', () => { ta.select(); try { document.execCommand('copy'); } catch (e) {} if (navigator.clipboard) navigator.clipboard.writeText(code).then(() => { cp.textContent = 'Đã chép ✓'; }, () => {}); else cp.textContent = 'Đã chép ✓'; });
    const dl = mk('Tải tệp lưu', () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([code], { type: 'text/plain' })); a.download = 'talatade-save.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); });
    b.append(cp, dl);
  });
}
export function openImport(game) {
  htmlBox('Nhập mã lưu · bản lưu hiện tại sẽ được thay thế (nên Xuất mã lưu trước để dự phòng)', (b, mk) => {
    const ta = document.createElement('textarea'); ta.rows = 7; ta.placeholder = 'Dán mã TLDS… vào đây, hoặc chọn tệp lưu'; ta.style.cssText = taCss; b.append(ta);
    const fi = document.createElement('input'); fi.type = 'file'; fi.accept = '.txt,.json'; fi.style.cssText = 'display:block;margin:6px 0;color:#d8ccb0';
    fi.onchange = () => { const f = fi.files[0]; if (f) f.text().then(t => { ta.value = t; }); }; b.append(fi);
    const msg = document.createElement('div'); msg.style.cssText = 'margin-top:6px;color:#ff9a8a';
    b.append(mk('Nhập', async () => {
      try { const s = await importSave(ta.value); localStorage.setItem('talatade_save_v3', JSON.stringify(s)); msg.style.color = '#9ff0b0'; msg.textContent = 'Đã nhập. Đang tải lại trò chơi…'; setTimeout(() => location.reload(), 600); }
      catch (e) { msg.textContent = 'Không nhập được: ' + e.message; } }), msg);
  });
}
// ---------- tải trước & lưu đệm tài nguyên cho lần sau (chỉ trên trang GitHub, nơi cho phép service worker) ----------
try { if ('serviceWorker' in navigator && /github\.io$/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {}


// ================= GIẢI THÍCH HIỆU ỨNG + CHI TIẾT KĨ NĂNG NHÁNH 2 =================
const pct = v => `${v > 0 ? '+' : ''}${Math.round(v * 100)}%`;
export function statusLines(id) {
  const S = (globalThis.__STATUS || {})[id]; if (!S) return [];
  const L = [];
  if (S.atk) L.push(`Công lực ${pct(S.atk - 1)}`);
  if (S.taken) L.push(`Sát thương phải nhận ${pct(S.taken - 1)}`);
  if (S.speed) L.push(`Tốc độ di chuyển ${pct(S.speed - 1)}`);
  if (S.dot) L.push(`Mất ${(S.dot * 100).toFixed(1)}% khí huyết tối đa mỗi giây (quái thường ×1,5; boss ×0,1)`);
  if (S.regen) L.push(`Hồi ${S.regen * 2} khí huyết mỗi giây`);
  if (S.qiDrain) L.push(`Mất ${S.qiDrain} chân khí mỗi giây`);
  if (S.stun) L.push('Không thể di chuyển hay ra đòn');
  if (S.silence) L.push('Không dùng được chiêu thức');
  return L;
}
const ST_WORD = [[/đóng băng/i, 'bang'], [/choáng/i, 'choang'], [/làm chậm|trói chân/i, 'cham'], [/chảy máu/i, 'chay'], [/thiêu đốt/i, 'bong'], [/độc/i, 'doc'], [/phá giáp/i, 'pha'], [/suy yếu/i, 'yeu'], [/phong ấn/i, 'tram'], [/nghịch lưu/i, 'nghichhuyet']];
export function skillStatuses(s) { const out = new Set(); if (s.st) out.add(s.st); for (const [re, id] of ST_WORD) if (re.test(s.desc || '')) out.add(id); return [...out].filter(id => (globalThis.__STATUS || {})[id]); }
function wrap(ctx, str, max, sz) { ctx.font = `${sz}px ${FONT}`; const out = []; let line = ''; for (const w of tach(str)) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > max && line) { out.push(line); line = w; } else line = t; } if (line) out.push(line); return out; }
const STAT_NAME = { hp: 'Khí huyết', atk: 'Công lực', def: 'Hộ thể', qi: 'Chân khí', spd: 'Thân pháp' };
// bảng chi tiết khi bấm vào một kĩ năng nhánh 2 (vẽ đè lên bảng)
export function drawSideInfo(ctx, game, id) {
  const SIDE0 = SIDE, s = SIDE0[id]; if (!s) return;
  const st = game.state, lv = (st.side && st.side[id]) || 0, X = 190, Y = 150, Wd = 900, Hh = 470;
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, 1280, 720); ui.buttons.push({ x: 0, y: 0, w: 1280, h: 720, onClick: () => { ui.sideInfo = null; } });
  box(ctx, X, Y, Wd, Hh, 0.96, '28,18,14');
  const im = assets.img['sk/sk_' + id];
  if (im) { ctx.save(); ctx.beginPath(); ctx.roundRect(X + 20, Y + 20, 300, 300, 10); ctx.clip(); ctx.drawImage(im, X + 20, Y + 20, 300, 300); ctx.restore(); }
  else { ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(X + 20, Y + 20, 300, 300); }
  text(ctx, s.name, X + 340, Y + 44, 24, INK, { bold: true, max: 540 });
  text(ctx, (s.ult ? 'Tuyệt kĩ · ' : '') + (lv ? `Đã học · LV${lv}/5` : 'Chưa học (nhặt sách thần thông để học)') + (s.wp ? ' · cần cầm đúng binh khí' : '') + (s.cls ? ' · lưu phái riêng' : ''), X + 340, Y + 68, 13, lv ? OK : DIM, { max: 540 });
  let y = Y + 96;
  for (const l of wrap(ctx, s.desc, 530, 15)) { text(ctx, l, X + 340, y, 15, '#ffe3b0'); y += 22; }
  y += 6;
  const lvK = 1 + 0.25 * Math.max(0, lv - 1), rows = [];
  if (s.dmg) rows.push(`Sát thương: ${Math.round(s.dmg * lvK)}${s.waves ? ` × ${s.waves} đợt` : ''}${lv ? ' (theo cấp hiện tại)' : ''} · mỗi cấp +25%`);
  if (s.r) rows.push(`Phạm vi: ${s.r}${s.k === 'at' ? ' · đánh vào điểm ngắm' : s.k === 'self' ? ' · quanh thân' : ''}`);
  rows.push(`Tốn ${s.cost} chân khí · hồi chiêu ${s.cd} giây`);
  if (s.steal) rows.push(`Hút ${Math.round(s.steal * 100)}% sát thương thành khí huyết`);
  if (s.stat) rows.push('Mỗi cấp cộng vĩnh viễn: ' + Object.entries(s.stat).map(([k, v]) => `${STAT_NAME[k] || k} ${k === 'qi' ? '+' + v : pct(v)}`).join(', '));
  for (const r of rows) { text(ctx, '• ' + r, X + 340, y, 13, INK, { max: 540 }); y += 20; }
  const sts = skillStatuses(s);
  if (sts.length) { y += 8; text(ctx, 'Hiệu ứng gây ra', X + 340, y, 14, GOLD, { bold: true }); y += 20;
    for (const k of sts) { const S = globalThis.__STATUS[k]; text(ctx, `${S.name}${s.st === k && s.stD ? ` (${s.stD} giây)` : ''}: ${statusLines(k).join(' · ')}`, X + 340, y, 12, `rgb(${S.col.join(',')})`, { max: 540 }); y += 18; } }
  button(ctx, 'Đóng', X + Wd - 120, Y + Hh - 50, 100, 34, () => { ui.sideInfo = null; }, { size: 14 });
  text(ctx, 'Xem mọi hiệu ứng: nút "Hiệu ứng" ở tab Kĩ năng', X + 20, Y + Hh - 24, 12, DIM);
}
// bảng giải thích mọi hiệu ứng (buff / debuff)
export function drawStatusGlossary(ctx, game) {
  const S = globalThis.__STATUS || {}, ids = Object.keys(S), X = 150, Y = 110, Wd = 980, Hh = 540;
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, 1280, 720); ui.buttons.push({ x: 0, y: 0, w: 1280, h: 720, onClick: () => {} });
  box(ctx, X, Y, Wd, Hh, 0.96, '28,18,14');
  text(ctx, 'Hiệu ứng trạng thái', X + 20, Y + 34, 22, INK, { bold: true });
  text(ctx, 'Xanh lá: có lợi (buff) · đỏ: bất lợi (debuff). Biểu tượng chữ nhỏ hiện cạnh thanh máu khi đang dính hiệu ứng.', X + 260, Y + 32, 12, DIM, { max: 700 });
  const per = 26, page = ui.stPage || 0, pages = Math.ceil(ids.length / per);
  ids.slice(page * per, page * per + per).forEach((k, i) => { const s = S[k], x = X + 20 + (i % 2) * 475, y = Y + 56 + Math.floor(i / 2) * 34;
    ctx.fillStyle = `rgba(${s.col.join(',')},0.9)`; ctx.beginPath(); ctx.roundRect(x, y, 30, 24, 5); ctx.fill();
    text(ctx, s.g || '', x + 15, y + 17, 11, '#111', { align: 'center', bold: true });
    text(ctx, s.name, x + 38, y + 12, 13, s.buff ? OK : BAD, { bold: true, max: 160 });
    text(ctx, statusLines(k).join(' · ') || '—', x + 38, y + 27, 11, INK, { max: 425 }); });
  if (pages > 1) { button(ctx, '◀', X + 20, Y + Hh - 46, 50, 30, () => { ui.stPage = (page + pages - 1) % pages; }, { size: 13 }); text(ctx, `${page + 1}/${pages}`, X + 100, Y + Hh - 25, 13, INK, { align: 'center' }); button(ctx, '▶', X + 130, Y + Hh - 46, 50, 30, () => { ui.stPage = (page + 1) % pages; }, { size: 13 }); }
  button(ctx, 'Đóng', X + Wd - 120, Y + Hh - 46, 100, 34, () => { ui.stGloss = false; }, { size: 14 });
}
globalThis.__sect = { NPC_INFO, drawNpcInfo, npcKey, dualDone, MATS, DP, view, accrued, BONDS, sqState, bondState, hqState, exportSave, importSave, openExport, openImport, drawSideInfo, drawStatusGlossary, statusLines };
