// ============================================================
// SỔ CHUNG CỦA BANG THẬT (bản Online): phần tính toán thuần, không đụng tới mạng hay giao diện (mạng và nút bấm ở olbangt.js)
//  · Không có máy chủ nên mỗi thành viên giữ một bản sổ S, gặp nhau thì gộp; gộp theo thứ tự nào, bao nhiêu lần cũng ra cùng một kết quả
//    Tên, huy hiệu, thông báo, chức vụ: ghi kèm giờ, bản mới hơn thắng · công góp, công tiêu của từng người: chỉ tăng, lấy số lớn hơn
//  · S = { g mã bang, i [tên, huy hiệu, giờ], b [thông báo, giờ], a [tự nhận, từ cấp, giờ], m người { mã: [tên, hệ, cấp, lực chiến, chức, giờ vào, giờ đổi chức, giờ thấy] }, x đã rời { mã: giờ },
//          c công { mã: [kinh nghiệm, quỹ góp, tiên thạch góp, quỹ tiêu, tiên thạch tiêu, thắng, bại] }, w điểm bang chiến tuần { mã: [tuần, điểm] }, q đơn xin { mã: [tên, hệ, cấp, lực chiến, giờ, còn chờ] },
//          p đạo hữu máy { số: [còn trong bang, giờ] }, o thú cưỡi đã mở { mã: giờ }, l nhật ký [[giờ, câu]], d ngày đạo hữu máy góp quỹ gần nhất, z giờ giải tán }
//  Giờ tính bằng giây. Chức: 3 bang chủ · 2 phó bang · 0 thành viên
// ============================================================
import { gioSv } from './olgio.js?v=728222';
import { nanLc } from './olnan.js?v=728222';
export const B_MAX = 10, needExp = lv => Math.round(350 * Math.pow(lv, 1.75)), cap = lv => 14 + lv * 4;
export const tong = (lv, exp) => { let t = exp || 0; for (let i = 1; i < lv; i++) t += needExp(i); return t; };   // tổng kinh nghiệm bang từ cấp 1
export const tach = X => { let lv = 1; while (lv < B_MAX && X >= needExp(lv)) { X -= needExp(lv); lv++; } return [lv, X]; };
export const gio = () => Math.floor(gioSv() / 1000);
const HE = new Set(['tadiem', 'duchongnhan', 'tantamtu', 'tadaouan', 'nguykhisuong', 'covandao']);
const chu = (v, n) => (v && typeof v === 'object' ? '' : String(v ?? '')).replace(/[\u0000-\u001f<>]/g, '').slice(0, n), ma = v => typeof v === 'string' && /^[\w-]{1,32}$/.test(v) ? v : '';
const so = (v, b = 1e13) => { v = Math.floor(+v); return v > 0 ? Math.min(v, b) : 0; }, giay = v => Math.min(so(v), gio() + 86400), kep = (v, a, b) => Math.max(a, Math.min(b, v));
export const moiS = g => ({ g, i: ['', 0, 0], b: ['', 0], a: [1, 1, 0], m: {}, x: {}, c: {}, w: {}, q: {}, p: {}, o: {}, l: [], d: '', z: 0 });

// ---------- lọc sổ nhận từ ngoài (ai cũng ghi được lên trạm tin chung) ----------
export function sachS(d, g) {
  if (!d || typeof d !== 'object' || d.g !== g) return null; const S = moiS(g), mang = (v, n) => Array.isArray(v) && v.length >= n ? v : null, muc = (k, n) => d[k] && typeof d[k] === 'object' && !Array.isArray(d[k]) ? Object.entries(d[k]).slice(0, n).filter(([i]) => ma(i)) : []; let v;
  if ((v = mang(d.i, 3))) S.i = [chu(v[0], 16), so(v[1], 47), giay(v[2])]; if ((v = mang(d.b, 2))) S.b = [chu(v[0], 80), giay(v[1])]; if ((v = mang(d.a, 3))) S.a = [v[0] ? 1 : 0, kep(so(v[1]), 1, 100), giay(v[2])];
  for (const [k, q] of muc('m', 90)) if (mang(q, 8)) S.m[k] = [chu(q[0], 24) || 'Vô danh', HE.has(q[1]) ? q[1] : 'tadiem', kep(so(q[2]), 1, 100), nanLc(k, so(q[3], 1e9)), kep(so(q[4]), 0, 3), giay(q[5]), giay(q[6]), giay(q[7])];
  for (const [k, q] of muc('q', 40)) if (mang(q, 6)) S.q[k] = [chu(q[0], 24) || 'Vô danh', HE.has(q[1]) ? q[1] : 'tadiem', kep(so(q[2]), 1, 100), so(q[3], 1e9), giay(q[4]), q[5] ? 1 : 0];
  for (const [k, q] of muc('c', 200)) if (mang(q, 1)) S.c[k] = [0, 1, 2, 3, 4, 5, 6].map(i => so(q[i])); for (const [k, q] of muc('w', 200)) if (mang(q, 2)) S.w[k] = [so(q[0], 1e6), so(q[1], 1e6)]; for (const [k, t] of muc('x', 200)) if (giay(t)) S.x[k] = giay(t);
  for (const [k, q] of muc('p', 160)) if (/^\d+$/.test(k) && mang(q, 2)) S.p[k] = [q[0] ? 1 : 0, giay(q[1])]; for (const [k, t] of muc('o', 20)) if (giay(t)) S.o[k] = giay(t); if (Array.isArray(d.l)) S.l = d.l.filter(q => mang(q, 2) && giay(q[0])).slice(-16).map(q => [giay(q[0]), chu(q[1], 90)]);
  S.d = /^\d{4}-\d\d-\d\d$/.test(d.d) ? d.d : ''; S.z = giay(d.z); return don(S);
}
// ---------- gộp hai bản ----------
const hon = (a, b, i) => !a ? b : !b ? a : a[i] !== b[i] ? (a[i] > b[i] ? a : b) : JSON.stringify(a) >= JSON.stringify(b) ? a : b;
const gopO = (A, B, f) => { const O = {}; for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) O[k] = A[k] == null ? B[k] : B[k] == null ? A[k] : f(A[k], B[k]); return O; };
export function gopS(A, B) {
  const S = moiS(A.g); S.i = hon(A.i, B.i, 2); S.b = hon(A.b, B.b, 1); S.a = hon(A.a, B.a, 2); S.z = Math.max(A.z, B.z); S.d = A.d > B.d ? A.d : B.d;
  S.m = gopO(A.m, B.m, (a, b) => { if (a[5] !== b[5]) return a[5] > b[5] ? a : b; const n = hon(a.slice(0, 4).concat(a[7]), b.slice(0, 4).concat(b[7]), 4), r = a[6] !== b[6] ? (a[6] > b[6] ? a : b) : a[4] >= b[4] ? a : b; return [n[0], n[1], n[2], n[3], r[4], a[5], r[6], n[4]]; });   // vào lại sau khi rời: tính như người mới
  S.x = gopO(A.x, B.x, Math.max); S.c = gopO(A.c, B.c, (a, b) => a.map((v, i) => Math.max(v, b[i]))); S.w = gopO(A.w, B.w, (a, b) => a[0] !== b[0] ? (a[0] > b[0] ? a : b) : a[1] >= b[1] ? a : b); S.q = gopO(A.q, B.q, (a, b) => hon(a, b, 4)); S.p = gopO(A.p, B.p, (a, b) => hon(a, b, 1)); S.o = gopO(A.o, B.o, Math.min);
  S.l = [...A.l, ...B.l]; return don(S);
}
// bỏ phần cũ, xếp lại thứ tự để hai bản giống nhau thì ghi ra giống hệt nhau
export function don(S) {
  const n = gio(), xep = O => Object.fromEntries(Object.entries(O).sort((a, b) => a[0] < b[0] ? -1 : 1)); for (const k in S.m) if (S.x[k] >= S.m[k][5]) delete S.m[k]; for (const k in S.x) if (n - S.x[k] > 40 * 86400) delete S.x[k];
  for (const k in S.q) if (n - S.q[k][4] > 10 * 86400) delete S.q[k]; for (const k of ['m', 'x', 'c', 'w', 'q', 'p', 'o']) S[k] = xep(S[k]); S.l = [...new Map(S.l.map(q => [q[0] + q[1], q])).values()].sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : 1)).slice(-16); return S;
}
export const giong = (A, B) => JSON.stringify(A) === JSON.stringify(B);

// ---------- đọc sổ ----------
export const nguoiS = S => Object.keys(S.m), coS = (S, id) => !!S.m[id], laMay = g => /^m\d$/.test(g || '');   // m0…m7: tám bang có sẵn do máy làm bang chủ
const congCua = (S, id) => (S.c[id] || [0])[0];
// bang chủ: người mang chức bang chủ mới nhất; không còn ai thì phó bang, rồi người góp công nhiều nhất lên thay
export function chuS(S) {
  if (laMay(S.g)) return ''; const L = nguoiS(S), C = L.filter(k => S.m[k][4] === 3).sort((a, b) => S.m[b][6] - S.m[a][6] || (a < b ? -1 : 1)); if (C.length) return C[0]; return L.sort((a, b) => S.m[b][4] - S.m[a][4] || congCua(S, b) - congCua(S, a) || S.m[a][5] - S.m[b][5] || (a < b ? -1 : 1))[0] || '';
}
export const chucS = (S, id) => !S.m[id] ? -1 : chuS(S) === id ? 3 : S.m[id][4] >= 2 ? 2 : 0;
export const TENCHUC = { 3: 'Bang chủ', 2: 'Phó bang', 0: 'Thành viên' };
// số chung: tổng công của mọi người từng ở trong bang
export function soS(S, goc = 0) { const T = [goc, 0, 0, 0, 0, 0, 0]; for (const q of Object.values(S.c)) q.forEach((v, i) => { T[i] += v; }); return { X: T[0], fund: Math.max(0, T[1] - T[3]), tt: Math.max(0, T[2] - T[4]), w: T[5], l: T[6] }; }
export const diemS = (S, wk) => Object.values(S.w).reduce((a, q) => a + (q[0] === wk ? q[1] : 0), 0);
export const xinS = S => Object.keys(S.q).filter(k => S.q[k][5] && !S.m[k] && S.q[k][4] > (S.x[k] || 0));   // đơn đang chờ duyệt
export const mayS = S => Object.keys(S.p).filter(k => S.p[k][0]).map(Number);
export const nhatKy = (S, s) => { S.l.push([gio(), chu(s, 90)]); don(S); };
