// ============================================================
// SO SÁNH TRANG BỊ (bản Online): bấm một món trong hành trang thì bảng so sánh hiện ngay bên cạnh
//  · Bấm món đang mặc: hiện các món thay được trong túi, món làm tăng lực chiến nhiều nhất đứng trước · bấm món trong túi: đặt cạnh món đang mặc cùng ô
//  · Mỗi chỉ số một hàng (đã cộng dòng chính với dòng phụ), hơn thì xanh ▲, kém thì đỏ ▼. Bấm ✕ để ẩn, bấm lại món đó để hiện
// ============================================================
import { gfx } from './core.js?v=598844';
import { ui, button, FONT } from './ui.js?v=598844';
import { txt, GOLD, INK, DIM } from './olui.js?v=598844';
import { ogState, ogIcon, ogName, ogLines, ogReq, ogFits, ogEquip, ogPctTxt, OG_Q, ogClsName, OG_ALL } from './olgear.js?v=598844';
import { olBranch } from './oldata.js?v=598844';
import { cungO, lech, chenh } from './oltudo.js?v=598844';
import { moThe } from './olthe.js?v=598844';
import { tach } from './olngu.js?v=598844';

const LUC = { k: '', t: 0, L: [] };   // danh sách món thay được: tính lại khi đổi đồ, khỏi tính mỗi khung hình
function thay(st, sl) {
  const g = ogState(st), k = [sl, g.on[sl], g.bag.length, st.ol.lv, olBranch(st.ol), g.set].join('|'), n = performance.now(); if (LUC.k === k && n - LUC.t < 2500) return LUC.L;
  const L = cungO(st, sl, 60).filter(q => ogFits(st, q) && st.ol.lv >= ogReq(q.t, q.slot)).slice(0, 12).map(q => [q, lech(st, q) ?? -1e12]).sort((a, b) => b[1] - a[1]).map(q => q[0]); LUC.k = k; LUC.t = n; return LUC.L = L;
}
// chỉ số của một món, cộng gộp theo tên
function gop(it, br) { const R = new Map(); if (it) for (const a of ogLines(it, br)) { if (a.off) continue; const q = R.get(a.k); if (q) { q.v += a.v; q.p = 1; } else R.set(a.k, { v: a.v, n: a.name, p: a.sub ? 1 : 0 }); } return R; }
const dem = L => (L || []).filter(Boolean).length;
function haiDong(ctx, s, w) { ctx.font = `bold 12.5px ${FONT}`; const L = ['']; for (const k of tach(s)) { const q = L[L.length - 1] ? L[L.length - 1] + ' ' + k : k; if (L.length < 2 && L[0] && ctx.measureText(q).width > w) L.push(k); else L[L.length - 1] = q; } return L; }
// vẽ bảng cho món it đang chọn; KH = { trai: [x, y, w, h], phai: [x, y, w, h] } là hai chỗ trống hai bên
export function soSanh(ctx, game, it, KH) {
  const st = game.state, o = st.ol, g = ogState(st), br = olBranch(o), k = 'g' + it.uid; if (ui.ssMo !== k) return; const mac = g.on[it.slot] === it.uid, cur = mac ? it : g.bag.find(b => b.uid === g.on[it.slot]) || null, D = mac ? thay(st, it.slot) : [it]; if (!D.length) return;
  const [X, Y, W0, H0] = mac ? KH.phai : KH.trai, per = mac ? (gfx.touch ? 2 : 3) : 1, np = Math.ceil(D.length / per), pg = mac && ui.ssPg && ui.ssPg[0] === k ? Math.min(ui.ssPg[1], np - 1) : 0, L = D.slice(pg * per, pg * per + per), C = [cur, ...L], cn = mac ? (per === 2 ? 128 : 104) : 96, cw = (W0 - 20 - cn) / (per + 1);
  ui.buttons = ui.buttons.filter(b => { const cx = b.x + b.w / 2, cy = b.y + b.h / 2; return cx < X || cx > X + W0 || cy < Y || cy > Y + H0; }); ui.buttons.push({ x: X, y: Y, w: W0, h: H0, onClick: () => {} });
  ctx.fillStyle = 'rgba(20,13,9,0.985)'; ctx.beginPath(); ctx.roundRect(X, Y, W0, H0, 12); ctx.fill(); ctx.strokeStyle = GOLD; ctx.lineWidth = 1.8; ctx.stroke();
  const ten = (OG_ALL.find(q => q[0] === it.slot) || [0, 'Món'])[1]; txt(ctx, mac ? `${ten}: món thay được trong túi` : 'So với món đang mặc', X + 14, Y + 25, 15.5, GOLD, { bold: true, max: W0 - (np > 1 ? 230 : 70) }); button(ctx, '✕', X + W0 - 42, Y + 6, 34, 28, () => { ui.ssMo = ''; }, { size: 13 });
  if (np > 1) { const lat = d => () => { ui.ssPg = [k, (pg + d + np) % np]; }; button(ctx, '◀', X + W0 - 176, Y + 6, 38, 28, lat(-1), { size: 12 }); txt(ctx, `${pg + 1}/${np}`, X + W0 - 114, Y + 25, 13.5, INK, { align: 'center' }); button(ctx, '▶', X + W0 - 90, Y + 6, 38, 28, lat(1), { size: 12 }); }
  const cx = i => X + 12 + cn + i * cw, G = C.map(q => gop(q, br)), K = []; for (const m of G) for (const q of m.keys()) if (!K.includes(q)) K.push(q);
  let du = 0; { const toiDa = Math.floor((H0 - 178) / 17) - 1; if (K.length > toiDa) { const co = q => (G[0].has(q) ? 10 : 0) + G.filter(m => m.has(q)).length, bo = K.map((q, i) => [co(q), i]).sort((a, b) => a[0] - b[0] || b[1] - a[1]).slice(0, K.length - toiDa + 1).map(q => K[q[1]]); du = bo.length; for (const q of bo) K.splice(K.indexOf(q), 1); } }   // nhiều dòng quá thì gộp những dòng chỉ một món có
  // đầu cột: hình, tên, phẩm bậc
  C.forEach((q, i) => {
    const x = cx(i); ctx.fillStyle = i ? 'rgba(130,235,150,0.07)' : 'rgba(255,215,120,0.08)'; ctx.beginPath(); ctx.roundRect(x, Y + 40, cw - 6, H0 - 50, 9); ctx.fill(); if (!q) { txt(ctx, 'Ô này đang trống', x + cw / 2 - 3, Y + 80, 13, DIM, { align: 'center', max: cw - 16 }); return; }
    const Q = OG_Q[q.q]; ogIcon(ctx, q, x + 6, Y + 46, 48); ui.buttons.push({ x: x + 6, y: Y + 46, w: 48, h: 48, onClick: () => moThe(q, { br, worn: [], own: q === cur }) }); txt(ctx, i ? (mac ? 'Trong túi' : 'Đang xem') : 'Đang mặc', x + 60, Y + 59, 12, i ? '#8ff09a' : '#ffe28a', { bold: true, max: cw - 70 }); txt(ctx, `${Q.name} · bậc ${q.t}`, x + 60, Y + 76, 12.5, '#d8c49a', { max: cw - 70 }); txt(ctx, q.lv ? `cường hóa +${q.lv}` : 'chưa cường hóa', x + 60, Y + 92, 12, q.lv ? '#9fe6ff' : DIM, { max: cw - 70 }); haiDong(ctx, ogName(q).replace(/ \+\d+$/, ''), cw - 16).forEach((s, j) => txt(ctx, s, x + 6, Y + 109 + j * 15, 12.5, Q.col, { bold: true, max: cw - 16 }));
  });
  // hàng lực chiến rồi từng chỉ số
  const y0 = Y + 130, ng = C.map(q => q ? dem(q.gems) : 0), nf = C.map(q => q ? dem(q.ph) : 0), them = [ng.some(Boolean) && ['Ngọc khảm', ng, ' viên'], nf.some(Boolean) && ['Yếm phù', nf, ' lá']].filter(Boolean).slice(0, du ? 0 : 2), so = K.length + them.length + (du ? 2 : 1), rh = Math.min(22, (H0 - 130 - 47) / so), sz = Math.min(13.5, rh * 0.74), hang = (i, s, f) => { const y = y0 + i * rh; if (i % 2 === 0) { ctx.fillStyle = 'rgba(255,255,255,0.045)'; ctx.fillRect(X + 8, y, W0 - 18, rh); } txt(ctx, s, X + 14, y + rh * 0.72, sz, i ? '#d8ccb0' : '#ffd76a', { bold: !i, max: cn - 8 }); C.forEach((q, j) => { if (!q) return; const [a, c] = f(j); txt(ctx, a, cx(j) + (cw - 6) / 2, y + rh * 0.72, i ? sz : sz + 1, c, { align: 'center', bold: j > 0 && c !== INK, max: cw - 14 }); }); };
  hang(0, 'Lực chiến', j => { if (!j) return ['—', DIM]; if (!ogFits(st, C[j])) return ['khác phái', '#ff9a7a']; return chenh(lech(st, C[j])); });
  const TN = K.map(q => G.find(m => m.has(q)).get(q).n); K.forEach((q, i) => hang(i + 1, TN[i] + (TN.indexOf(TN[i]) !== TN.lastIndexOf(TN[i]) && /%$/.test(ogPctTxt(q, 0.1)) ? ' %' : ''), j => { const a = G[j].get(q), b = G[0].get(q), v = a ? a.v : 0, d = v - (b ? b.v : 0), s = a ? ogPctTxt(q, a.v) : '—'; return !j ? [s, a ? INK : DIM] : d > 1e-4 ? [`${s} ▲`, '#8ff09a'] : d < -1e-4 ? [`${s} ▼`, '#ff9a7a'] : [s, INK]; }));
  them.forEach(([n, V, u], i) => hang(K.length + 1 + i, n, j => [V[j] ? V[j] + u : '—', j && V[j] > V[0] ? '#8ff09a' : j && V[j] < V[0] ? '#ff9a7a' : V[j] ? INK : DIM]));
  if (du) txt(ctx, `và ${du} dòng khác: chạm hình món đồ để xem đủ`, X + 14, y0 + (K.length + 1) * rh + rh * 0.72, 12.5, DIM, { max: W0 - 28 });
  // nút dưới mỗi cột
  C.forEach((q, i) => { const x = cx(i) + 5, y = Y + H0 - 44, w = cw - 16; if (!i) return; const req = ogReq(q.t, q.slot), hop = ogFits(st, q); if (!hop || o.lv < req) { txt(ctx, hop ? `Cần cấp ${req}` : ogClsName(q).split(' (')[0], x + w / 2, y + 22, 13, '#ff9a7a', { align: 'center', bold: true, max: w }); return; } button(ctx, 'Mặc vào', x, y, w, 34, () => { ogEquip(game, q); ui.bagSel = ui.ssMo = 'g' + q.uid; ui.ssPg = null; }, { size: 14, primary: (lech(st, q) || 0) >= 0 }); });
}
