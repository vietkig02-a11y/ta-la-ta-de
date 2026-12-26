// NỘI CÔNG: tâm pháp bị động, không cần thi triển, tu luyện bằng nguyên điểm để tăng chỉ số của nhân vật đang điều khiển.
// Mỗi nhân vật có 3 môn nội công riêng; môn sau mở khi môn trước đạt tầng 3. 10 tầng: Nhập môn (1–3) · Tiểu thành (4–6) · Đại thành (7–9) · Viên mãn (10, chỉ số ×1.5).
import { assets, bus } from './core.js?v=294766';
import { fmtPts, storyReserve } from './data.js?v=294766';
import { ui, button, toast, FONT } from './ui.js?v=294766';
import { save } from './quest.js?v=294766';
import { tach } from './olngu.js?v=294766';

const GOLD = '#d9b56a', INK = '#f3e9d2', DIM = '#b9ab8e', OK = '#8ff09a';
function text(ctx, s, x, y, sz = 16, col = INK, o = {}) {
  ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left';
  ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 4; ctx.fillText(s, x, y, o.max); ctx.shadowBlur = 0;
}
// chỉ số mỗi tầng: hp/atk/def/spd theo tỉ lệ, qi theo điểm
export const NC_MAX = 10;
export const NOI_CONG = {
  tadiem: { name: 'Tạ Diệm', list: [
    { id: 'kimcuong', name: 'Kim Cương Bất Hoại Thể', sub: 'Luyện da thịt như kim cương, quyền đập đá vỡ mà tay không xước.', col: '255,205,110', stat: { hp: 0.018, def: 0.006 } },
    { id: 'tade', name: 'Tà Đế Ma Tâm Kinh', sub: 'Ma tâm bất động, sát ý hóa thành công lực.', col: '200,90,220', stat: { atk: 0.014, qi: 2 } },
    { id: 'kinhhong', name: 'Kinh Hồng Bộ Pháp Tâm Quyết', sub: 'Thân nhẹ như chim hồng kinh động, lướt trên mặt nước không gợn sóng.', col: '150,210,255', stat: { spd: 0.01, def: 0.004, qi: 2 } },
  ] },
  nguykhisuong: { name: 'Ngụy Khi Sương', list: [
    { id: 'kiemtam', name: 'Thiên Sinh Kiếm Tâm', sub: 'Kiếm chủng trời sinh: tâm ở đâu, kiếm tới đó.', col: '235,80,90', stat: { atk: 0.016 } },
    { id: 'vandao', name: 'Vấn Đạo Huyền Công', sub: 'Tâm pháp trấn tông của Vấn Đạo Tông, khí mạch thông suốt.', col: '150,230,240', stat: { qi: 3, def: 0.005 } },
    { id: 'bangtam', name: 'Băng Tâm Ngự Kiếm Quyết', sub: 'Lòng lặng như băng, kiếm theo ý mà đi.', col: '170,220,255', stat: { spd: 0.008, atk: 0.008 } },
  ] },
  duchongnhan: { name: 'Dục Hồng Nhan', list: [
    { id: 'mathai', name: 'Ma Thai Dục Tiên Kinh', sub: 'Thai ma trong lửa, dục hỏa luyện thành tiên thể.', col: '255,120,70', stat: { atk: 0.013, hp: 0.008 } },
    { id: 'xichdiem', name: 'Xích Diễm Hộ Tâm Pháp', sub: 'Lửa đỏ quấn quanh tâm mạch, đao kiếm khó xâm.', col: '255,170,90', stat: { def: 0.007, hp: 0.01 } },
    { id: 'niettam', name: 'Phượng Hoàng Niết Bàn Tâm Pháp', sub: 'Tro tàn sinh lại, mỗi lần gục ngã lại mạnh hơn.', col: '255,210,120', stat: { hp: 0.016, qi: 2 } },
  ] },
  tantamtu: { name: 'Tần Tâm Từ', list: [
    { id: 'xanu', name: 'Xà Nữ Kinh', sub: 'Thân pháp uốn lượn như rắn, độc khí ẩn trong kinh mạch.', col: '170,120,255', stat: { spd: 0.01, atk: 0.008 } },
    { id: 'hoanhi', name: 'Hoan Hỉ Bí Pháp', sub: 'Bí pháp Ma Tình Tông: tâm vui thì khí thịnh.', col: '255,140,200', stat: { qi: 3, atk: 0.006 } },
    { id: 'hoagian', name: 'Hoa Gian Tâm Quyết', sub: 'Tâm quyết của Hoa Gian Kiếm Chỉ, giữa trăm hoa mà không vướng.', col: '255,180,210', stat: { spd: 0.006, def: 0.005, hp: 0.006 } },
  ] },
  tadaouan: { name: 'Tạ Đạo Uẩn', list: [
    { id: 'phantam', name: 'Phạn Tâm Thiền Công', sub: 'Thiền công của Phạn Tâm Trai, định tâm hộ thể.', col: '255,220,130', stat: { def: 0.008, qi: 1 } },
    { id: 'daibi', name: 'Đại Bi Tâm Kinh', sub: 'Lòng từ bi nuôi dưỡng sinh cơ, thương thế mau lành.', col: '170,220,255', stat: { hp: 0.018, qi: 2 } },
    { id: 'kimthan', name: 'Kim Thân Bồ Đề Quyết', sub: 'Bồ đề kim thân, vừa thủ vừa công.', col: '255,200,90', stat: { def: 0.005, atk: 0.009 } },
  ] },
  covandao: { name: 'Cơ Vân Đạo', list: [
    { id: 'uyenthong', name: 'Uyên Thông Thiên Đế Kinh', sub: 'Truyền thừa của Uyên Thông Thiên Đế, pháp lực mênh mông.', col: '190,150,255', stat: { qi: 3, atk: 0.009 } },
    { id: 'bacdau', name: 'Bắc Đẩu Tinh Thần Quyết', sub: 'Mượn sức bảy sao Bắc Đẩu, khí mạch vận như tinh tú.', col: '150,180,255', stat: { qi: 2, def: 0.006 } },
    { id: 'vandao', name: 'Vân Đạo Hộ Thể Pháp', sub: 'Mây tụ quanh thân thành màn chắn.', col: '210,190,255', stat: { hp: 0.012, def: 0.004 } },
  ] },
};
const TIER = L => L >= 10 ? 'Viên mãn' : L >= 7 ? 'Đại thành' : L >= 4 ? 'Tiểu thành' : L >= 1 ? 'Nhập môn' : 'Chưa luyện';
const STAT_N = { hp: 'khí huyết', atk: 'công lực', def: 'giảm sát thương', qi: 'chân khí', spd: 'thân pháp' };
const fmt = o => Object.entries(o).filter(([, v]) => v).map(([k, v]) => k === 'qi' ? `+${Math.round(v)} ${STAT_N[k]}` : `+${Math.round(v * 1000) / 10}% ${STAT_N[k]}`).join(', ');
const heroOf = st => (st && st.hero && NOI_CONG[st.hero]) ? st.hero : 'tadiem';
export function ncState(st) { st.ng = st.ng || {}; return st.ng; }
export const ncLv = (st, hero, id) => ((ncState(st)[hero] || {})[id]) || 0;
// chi phí lên tầng L+1 (nguyên điểm): môn sau đắt hơn
export const ncCost = (i, L) => Math.round((10 + 6 * i) * (1 + L * 0.85) ** 1.3);
function statAt(n, L) { const o = {}, k = L >= NC_MAX ? 1.5 : 1; for (const s in n.stat) o[s] = n.stat[s] * L * k; return o; }
// cộng vào skillBonus (data.js) cho nhân vật đang điều khiển
export function ncBonus(st) {
  const b = { hp: 0, atk: 0, def: 0, qi: 0, spd: 0 }; if (!st || !st.ng) return b;
  const h = heroOf(st), H = NOI_CONG[h];
  for (const n of H.list) { const L = ncLv(st, h, n.id); if (L) { const o = statAt(n, L); for (const k in o) b[k] += o[k]; } }
  return b;
}
globalThis.__ngBonus = ncBonus;
const unlockedAt = (st, h, i) => i === 0 || ncLv(st, h, NOI_CONG[h].list[i - 1].id) >= 3;
function refresh(game) { const p = game.player; if (!p || !p.applySoul) return; const hk = p.hp / p.maxHp, qk = p.qi / p.maxQi; p.applySoul(!!game.scene.def.soul); p.hp = Math.max(1, Math.round(p.maxHp * hk)); p.qi = Math.round(p.maxQi * qk); }
function train(game, h, i) {
  const st = game.state, n = NOI_CONG[h].list[i], L = ncLv(st, h, n.id); if (L >= NC_MAX) return;
  if (!unlockedAt(st, h, i)) return toast('Cần luyện môn trước tới tầng 3.', false);
  const c = ncCost(i, L); if (st.points - c < storyReserve(st)) return toast(`Chưa đủ nguyên điểm (giữ lại ${fmtPts(storyReserve(st))} cho cốt truyện).`, false);
  st.points = Math.round((st.points - c) * 1000) / 1000; const S = ncState(st); S[h] = S[h] || {}; S[h][n.id] = L + 1;
  if (h === heroOf(st)) refresh(game);
  save(st); bus.emit('sfx', 'upgrade');
  toast(`${n.name} · tầng ${L + 1}${L + 1 === 4 || L + 1 === 7 || L + 1 === 10 ? ' · ' + TIER(L + 1) + '!' : ''}`, false);
}

// ---------- bảng (Tu Luyện → Nội công) ----------
export function drawNCPanel(ctx, game, x0, y0) {
  const st = game.state, cur = heroOf(st), h = ui.ncHero && NOI_CONG[ui.ncHero] ? ui.ncHero : cur, H = NOI_CONG[h];
  text(ctx, 'Nội công · tâm pháp', x0, y0 + 14, 22, INK, { bold: true });
  text(ctx, 'Không cần thi triển: luyện xong tự cộng chỉ số. Mỗi nhân vật 3 môn riêng, chỉ môn của nhân vật đang điều khiển có hiệu lực.', x0, y0 + 36, 12, DIM, { max: 860 });
  // chọn nhân vật để xem
  Object.entries(NOI_CONG).forEach(([k, v], i) => {
    button(ctx, (k === cur ? '● ' : '') + v.name, x0 + i * 146, y0 + 48, 140, 28, () => { ui.ncHero = k; }, { primary: k === h, size: 12 });
  });
  const tot = ncBonus({ ...st, hero: h });
  text(ctx, `${H.name}${h === cur ? ' (đang điều khiển)' : ' (chưa có hiệu lực: đang điều khiển ' + NOI_CONG[cur].name + ')'} · tổng: ${fmt(tot) || 'chưa luyện'}`, x0, y0 + 98, 13, h === cur ? OK : GOLD, { bold: true, max: 870 });
  H.list.forEach((n, i) => {
    const x = x0 + i * 292, y = y0 + 110, w = 280, hh = 296, L = ncLv(st, h, n.id), open = unlockedAt(st, h, i);
    ctx.fillStyle = 'rgba(28,22,18,0.85)'; ctx.beginPath(); ctx.roundRect(x, y, w, hh, 10); ctx.fill();
    ctx.strokeStyle = `rgba(${n.col},${L ? 0.95 : 0.45})`; ctx.lineWidth = L >= NC_MAX ? 3 : 1.5; ctx.stroke();
    // hình mô tả (Gemini vẽ): nc_<nhân vật>_<1..3>
    const im = assets.img[`nc_${h}_${i + 1}`], ix = x + w / 2 - 56, iy = y + 12;
    ctx.save(); if (!open) ctx.globalAlpha = 0.4;
    if (im) { ctx.save(); ctx.beginPath(); ctx.roundRect(ix, iy, 112, 112, 12); ctx.clip(); ctx.drawImage(im, ix, iy, 112, 112); ctx.restore(); }
    else { ctx.fillStyle = `rgba(${n.col},0.25)`; ctx.beginPath(); ctx.roundRect(ix, iy, 112, 112, 12); ctx.fill(); text(ctx, n.name[0], ix + 56, iy + 72, 48, `rgb(${n.col})`, { align: 'center', bold: true }); }
    if (L >= NC_MAX) { const t = performance.now() / 1000; ctx.strokeStyle = `rgba(255,215,120,${0.6 + 0.4 * Math.sin(t * 3)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(ix - 3, iy - 3, 118, 118, 14); ctx.stroke(); }
    ctx.restore();
    text(ctx, n.name, x + w / 2, y + 146, 16, `rgb(${n.col})`, { align: 'center', bold: true, max: w - 16 });
    text(ctx, `${TIER(L)} · tầng ${L}/${NC_MAX}`, x + w / 2, y + 166, 13, L ? '#ffd27a' : DIM, { align: 'center', bold: true });
    // thanh tầng
    for (let k = 0; k < NC_MAX; k++) { ctx.fillStyle = k < L ? `rgb(${n.col})` : 'rgba(255,255,255,0.12)'; ctx.fillRect(x + 20 + k * 24, y + 174, 20, 6); }
    wrapT(ctx, n.sub, x + 14, y + 198, w - 28, 15, 11, '#efe2c0');
    text(ctx, 'Hiện tại: ' + (fmt(statAt(n, L)) || '—'), x + 14, y + 236, 11, INK, { max: w - 28 });
    if (L < NC_MAX) text(ctx, `Tầng ${L + 1}: ` + fmt(statAt(n, L + 1)) + (L + 1 === NC_MAX ? ' (Viên mãn ×1.5)' : ''), x + 14, y + 252, 11, OK, { max: w - 28 });
    if (!open) text(ctx, `Luyện ${H.list[i - 1].name} tới tầng 3 để mở`, x + w / 2, y + 282, 11, '#c9a99a', { align: 'center', max: w - 20 });
    else if (L < NC_MAX) { const c = ncCost(i, L); button(ctx, `${L ? 'Tu luyện' : 'Nhập môn'} · ${fmtPts(c)}`, x + 30, y + 262, w - 60, 30, () => train(game, h, i), { primary: true, size: 13, disabled: st.points - c < storyReserve(st) }); }
    else text(ctx, 'Viên mãn', x + w / 2, y + 284, 16, '#ffd27a', { align: 'center', bold: true });
  });
  text(ctx, `Nguyên điểm: ${fmtPts(st.points)} · giữ lại ${fmtPts(storyReserve(st))} cho nhiệm vụ cốt truyện`, x0, y0 + 422, 12, '#9fe6ff');
}
function wrapT(ctx, s, x, y, w, lh, sz, col) {
  ctx.font = `${sz}px ${FONT}`; let line = '', yy = y;
  for (const wd of tach(s)) { const t = line ? line + ' ' + wd : wd; if (ctx.measureText(t).width > w && line) { text(ctx, line, x, yy, sz, col); line = wd; yy += lh; } else line = t; }
  if (line) text(ctx, line, x, yy, sz, col);
}
