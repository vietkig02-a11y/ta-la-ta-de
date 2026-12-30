// ============================================================
// SỔ CHUNG CỦA VÒNG QUAY VẠN GIỚI và RÚT THĂM MAY MẮN (bản Online): phần tính toán thuần, không đụng tới mạng hay giao diện (olquay.js dùng)
//  · Máy chủ giữ hai sổ, ai mở bảng cũng đọc cùng một sổ: 'vq' (vòng đang mở của hai bàn, kết quả các vòng gần đây) và 'tham' (lượt rút trong ngày, kết quả các ngày trước)
//  · Nhiều người ghi cùng lúc thì bản sau đè bản trước, nên mỗi máy gộp sổ nhận được với phần mình biết rồi ghi lại nếu thấy thiếu; gộp theo thứ tự nào cũng ra cùng một kết quả
//  · Người thắng tính ra từ chính danh sách: mỗi lượt cược kèm một số ngẫu nhiên, trộn hết lại làm số quay, nên máy nào tính cũng ra cùng một người
//  vq   = { n | v: { r: số vòng, L: { mã: [tên, bạc, giây đặt, số ngẫu nhiên, mã bang] } }, h: [[bàn, vòng, mã thắng, tên thắng, tổng cược, mã rút gọn của những người cược], …] }
//  tham = { d: ngày, L: { mã: [tên, số cao nhất, giây rút số đó, tổng bạc trả phí, số lượt] }, R: [[mã, tên, số, giây, bạc], …], o: [[ngày, mã, tên, số, quỹ], …] }
// ============================================================
const chu = (v, n) => (v && typeof v === 'object' ? '' : String(v ?? '')).replace(/[\u0000-\u001f<>]/g, '').slice(0, n), so = (v, a, b) => { v = Math.floor(+v); return Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : a; }, maOk = v => /^[\w-]{1,32}$/.test(v), vat = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, mang = v => Array.isArray(v) ? v : [];
const J = JSON.stringify, xep = O => Object.fromEntries(Object.entries(O).sort((a, b) => a[0] < b[0] ? -1 : 1));
export const hash = (...a) => { let h = 2166136261; for (const c of a.join('|')) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); return (h ^ (h >>> 13)) >>> 0; };
const quay = h => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const ngan = id => String(id).slice(0, 6), PHI = 0.05, NHO = 24;   // mã rút gọn ghi trong lịch sử · phần nộp quỹ bang · số vòng nhớ lại

// ---------- vòng quay ----------
export const rongVq = () => ({ n: null, v: null, h: [] });
// danh sách người cược của một vòng, xếp theo giờ đặt
export const dsVong = c => c ? Object.entries(c.L).map(([id, q]) => ({ id, n: q[0], amt: q[1], at: q[2], z: q[3], g: q[4] })).sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : 1)) : [];
// L: danh sách đã xếp · trả về người thắng, vị trí kim quay (0–1), tiền thắng, tiền phí
export function ketQua(k, r, L) {
  const T = L.reduce((a, g) => a + g.amt, 0); if (L.length < 2) return { T, none: 1 }; const u = quay(hash('kq', k, r, L.map(g => g.z || 0).join('.'))), fee = Math.round(T * PHI); let c = 0, w = L[L.length - 1]; for (const g of L) { if (u * T < c + g.amt) { w = g; break; } c += g.amt; } return { T, u, w, get: T - fee, fee };
}
const ghiH = (H, q) => { const k = q[0] + q[1], c = H.get(k); if (!c || q[4] > c[4] || (q[4] === c[4] && J(q) > J(c))) H.set(k, q); };
const chot = (H, k, c) => { const L = dsVong(c), R = ketQua(k, c.r, L); if (!R.none) ghiH(H, [k, c.r, R.w.id, R.w.n, R.T, L.map(g => ngan(g.id)).slice(0, 30)]); };
export function gopVq(A, B) {
  const O = rongVq(), H = new Map(); for (const q of [...A.h, ...B.h]) ghiH(H, q);
  for (const k of ['n', 'v']) { const a = A[k], b = B[k]; if (!a || !b) { O[k] = a || b || null; continue; } if (a.r !== b.r) { O[k] = a.r > b.r ? a : b; chot(H, k, a.r > b.r ? b : a); continue; } const L = { ...a.L }; for (const i in b.L) if (!L[i] || b.L[i][1] > L[i][1] || (b.L[i][1] === L[i][1] && J(b.L[i]) > J(L[i]))) L[i] = b.L[i]; O[k] = { r: a.r, L: xep(L) }; }
  O.h = [...H.values()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, NHO); return O;
}
// lọc sổ nhận từ ngoài · rMax: số vòng lớn nhất chấp nhận · tran: { n, v } mức cược cao nhất
export function sachVq(d, rMax, tran) {
  const O = rongVq(); d = vat(d); for (const k of ['n', 'v']) { const c = vat(d[k]), r = so(c.r, 0, 1e10), L = {}; if (!r || r > rMax) continue; for (const [i, q] of Object.entries(vat(c.L)).slice(0, 200)) if (maOk(i) && Array.isArray(q) && +q[1] > 0) L[i] = [chu(q[0], 24) || 'Vô danh', so(q[1], 1, tran[k]), Math.max(0, Math.min(41, +q[2] || 0)), so(q[3], 0, 2 ** 31), chu(q[4], 32)]; O[k] = { r, L: xep(L) }; }
  O.h = mang(d.h).slice(0, NHO).filter(q => Array.isArray(q) && (q[0] === 'n' || q[0] === 'v') && so(q[1], 0, 1e10) && q[1] <= rMax && maOk(String(q[2]))).map(q => [q[0], so(q[1], 0, 1e10), String(q[2]), chu(q[3], 24) || 'Vô danh', so(q[4], 0, 1e12), mang(q[5]).slice(0, 30).map(i => chu(i, 6))]); return O;
}
// vòng đã qua của một bàn: { L } còn đủ danh sách · { h } chỉ còn kết quả · null: sổ không nhắc tới
export const timVong = (S, k, r) => { const c = S[k]; if (c && c.r === r) return { L: dsVong(c) }; const h = S.h.find(q => q[0] === k && q[1] === r); return h ? { h } : null; };

// ---------- rút thăm ----------
export const rongTh = d => ({ d, L: {}, R: [], o: [] });
export const caoNhat = L => Object.entries(L).reduce((a, [id, q]) => !a || q[1] > a.v || (q[1] === a.v && (q[2] < a.t || (q[2] === a.t && id < a.id))) ? { id, n: q[0], v: q[1], t: q[2] } : a, null);
export const quy = L => Object.values(L).reduce((a, q) => a + q[3], 0);
const chotNgay = (M, S) => { const b = caoNhat(S.L); if (b) ghiO(M, [S.d, b.id, b.n, b.v, quy(S.L)]); }, ghiO = (M, q) => { const c = M.get(q[0]); if (!c || q[4] > c[4] || (q[4] === c[4] && (q[3] > c[3] || (q[3] === c[3] && q[1] < c[1])))) M.set(q[0], q); };
export function gopTh(A, B) {
  const M = new Map(); for (const q of [...A.o, ...B.o]) ghiO(M, q); let O; if (A.d !== B.d) { const [m, c] = A.d > B.d ? [A, B] : [B, A]; if (c.d) chotNgay(M, c); O = { d: m.d, L: m.L, R: m.R, o: [] }; } else { const L = { ...A.L }; for (const i in B.L) { const a = L[i], b = B.L[i]; if (!a || b[4] > a[4] || (b[4] === a[4] && J(b) > J(a))) L[i] = b; } const R = new Map(); for (const q of [...A.R, ...B.R]) R.set(q[0] + '|' + q[3] + '|' + q[2], q); O = { d: A.d, L: xep(L), R: [...R.values()].sort((a, b) => a[3] - b[3] || (a[0] < b[0] ? -1 : 1)).slice(-12), o: [] }; }
  O.o = [...M.values()].sort((a, b) => a[0] < b[0] ? 1 : -1).slice(0, 8); return O;
}
const NG = /^\d{4}-\d\d-\d\d$/;
export function sachTh(d, dMax) {   // dMax: ngày hôm nay
  d = vat(d); const O = rongTh(NG.test(d.d) && d.d <= dMax ? d.d : ''); if (O.d) { for (const [i, q] of Object.entries(vat(d.L)).slice(0, 400)) if (maOk(i) && Array.isArray(q)) O.L[i] = [chu(q[0], 24) || 'Vô danh', so(q[1], 1, 999), so(q[2], 0, 86400), so(q[3], 0, 3e6), so(q[4], 1, 10)]; O.L = xep(O.L); O.R = mang(d.R).slice(-12).filter(q => Array.isArray(q) && maOk(String(q[0]))).map(q => [String(q[0]), chu(q[1], 24) || 'Vô danh', so(q[2], 1, 999), so(q[3], 0, 86400), so(q[4], 0, 1e6)]); }
  O.o = mang(d.o).slice(0, 8).filter(q => Array.isArray(q) && NG.test(q[0]) && q[0] < dMax && maOk(String(q[1]))).map(q => [q[0], String(q[1]), chu(q[2], 24) || 'Vô danh', so(q[3], 1, 999), so(q[4], 0, 1e12)]); return O;
}
// kết quả một ngày đã qua: [ngày, mã, tên, số, quỹ] · null: sổ không còn nhắc tới
export const timNgay = (S, d) => { if (S.d === d) { const b = caoNhat(S.L); return b ? [d, b.id, b.n, b.v, quy(S.L)] : null; } return S.o.find(q => q[0] === d) || null; };
export const giong = (A, B) => J(A) === J(B);
