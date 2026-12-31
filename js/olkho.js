// ============================================================
// KHO TRONG MÁY (bản Online): nhân vật, sổ tài khoản và phiên đăng nhập lưu trong trình duyệt đều đi qua đây
//  · Niêm phong: chữ được mã hóa (ChaCha20) rồi đóng dấu (HMAC-SHA256) bằng khóa riêng của máy này. Sửa một chữ, chép sang ô khác, sang máy khác hay trang khác thì dấu sai, game không nhận
//  · Bản dự phòng: mỗi lần lưu, một bản y hệt cất thêm vào IndexedDB kèm số thứ tự. Bản trong localStorage bị sửa, hỏng, mất hoặc bị thay bằng bản cũ hơn thì lấy bản dự phòng về
//  · Bản lưu có từ trước khi có niêm phong: lần mở đầu tiên nhận nguyên rồi niêm lại ngay, không mất gì
//  · Mã chạy trên máy người chơi thì người rành lập trình vẫn lần ra được, nên đây chỉ là lớp cửa đầu; máy chủ còn tự kiểm từng bản lưu gửi lên (server/src/kiem.js)
// ============================================================
import { LOCAL } from './hk.js?v=686640';
import { gioSv, gioThat, dongHo } from './olgio.js?v=686640';

export const GOP = LOCAL || /\/game\.js(\?|$)/.test(import.meta.url);   // chỉ mã gộp của trang thật (hoặc trang chạy thử) mới mở được kho; tệp rời nạp riêng từ ngoài vào thì không
const THA = Date.UTC(2027, 0, 4), HAN = Date.UTC(2027, 3, 1);   // còn nhận chữ chưa niêm: tới THA là vô điều kiện (thẻ game cũ có thể còn đang mở) · tới HAN chỉ ở lần mở đầu tiên trên máy (người lâu ngày quay lại)
const KMAY = 'tld_may', DAU = '~1.', LA = /^(tld_olaccs|tld_olcur|tld_gg:.+|(talatade_online_v2|tld_olacc_[^#]+)(#[12])?)$/;   // khóa của máy · đầu chữ đã niêm · những mục cần niêm

// ---------- SHA-256, HMAC, ChaCha20 chạy thẳng một mạch: lúc rời trang không kịp chờ WebCrypto ----------
const h32 = s => Uint32Array.from(s.match(/.{8}/g), x => parseInt(x, 16)), W = new Uint32Array(64);
const SK = h32('428a2f9871374491b5c0fbcfe9b5dba53956c25b59f111f1923f82a4ab1c5ed5d807aa9812835b01243185be550c7dc372be5d7480deb1fe9bdc06a7c19bf174e49b69c1efbe47860fc19dc6240ca1cc2de92c6f4a7484aa5cb0a9dc76f988da983e5152a831c66db00327c8bf597fc7c6e00bf3d5a7914706ca63511429296727b70a852e1b21384d2c6dfc53380d13650a7354766a0abb81c2c92e92722c85a2bfe8a1a81a664bc24b8b70c76c51a3d192e819d6990624f40e3585106aa07019a4c1161e376c082748774c34b0bcb5391c0cb34ed8aa4a5b9cca4f682e6ff3748f82ee78a5636f84c878148cc7020890befffaa4506cebbef9a3f7c67178f2'), SH = h32('6a09e667bb67ae853c6ef372a54ff53a510e527f9b05688c1f83d9ab5be0cd19');
export function sha(...L) {
  let n = 0; for (const a of L) n += a.length; const z = ((n + 8 >> 6) + 1) << 6, m = new Uint8Array(z); let p = 0; for (const a of L) { m.set(a, p); p += a.length; }
  m[n] = 128; const dv = new DataView(m.buffer); dv.setUint32(z - 8, Math.floor(n / 0x20000000)); dv.setUint32(z - 4, n << 3 >>> 0);
  let h0 = SH[0] | 0, h1 = SH[1] | 0, h2 = SH[2] | 0, h3 = SH[3] | 0, h4 = SH[4] | 0, h5 = SH[5] | 0, h6 = SH[6] | 0, h7 = SH[7] | 0;
  for (let o = 0; o < z; o += 64) {
    for (let i = 0, j = o; i < 16; i++, j += 4) W[i] = m[j] << 24 | m[j + 1] << 16 | m[j + 2] << 8 | m[j + 3];
    for (let i = 16; i < 64; i++) { const a = W[i - 15], b = W[i - 2]; W[i] = W[i - 16] + ((a >>> 7 | a << 25) ^ (a >>> 18 | a << 14) ^ a >>> 3) + W[i - 7] + ((b >>> 17 | b << 15) ^ (b >>> 19 | b << 13) ^ b >>> 10); }
    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let i = 0; i < 64; i++) { const t = h + ((e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7)) + (e & f ^ ~e & g) + SK[i] + W[i] | 0, u = ((a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10)) + (a & b ^ a & c ^ b & c) | 0; h = g; g = f; f = e; e = d + t | 0; d = c; c = b; b = a; a = t + u | 0; }
    h0 = h0 + a | 0; h1 = h1 + b | 0; h2 = h2 + c | 0; h3 = h3 + d | 0; h4 = h4 + e | 0; h5 = h5 + f | 0; h6 = h6 + g | 0; h7 = h7 + h | 0;
  }
  const r = new Uint8Array(32), v = new DataView(r.buffer); [h0, h1, h2, h3, h4, h5, h6, h7].forEach((x, i) => v.setInt32(i * 4, x)); return r;
}
export function mac(K, ...L) { const a = new Uint8Array(64), b = new Uint8Array(64); for (let i = 0; i < 64; i++) { const k = i < 32 ? K[i] : 0; a[i] = k ^ 0x36; b[i] = k ^ 0x5c; } return sha(b, sha(a, ...L)); }   // khóa 32 byte
export function cha(K, N, d) {   // mã hóa và giải mã là một: trộn d (mảng byte riêng) với dòng số sinh từ khóa K (32 byte) và số dùng một lần N (12 byte)
  const k = new DataView(K.buffer, K.byteOffset, 32), q = new DataView(N.buffer, N.byteOffset, 12), g = i => k.getInt32(i * 4, true), s0 = 0x61707865, s1 = 0x3320646e, s2 = 0x79622d32, s3 = 0x6b206574;
  const s4 = g(0), s5 = g(1), s6 = g(2), s7 = g(3), s8 = g(4), s9 = g(5), s10 = g(6), s11 = g(7), s13 = q.getInt32(0, true), s14 = q.getInt32(4, true), s15 = q.getInt32(8, true), D = new Int32Array(d.buffer, d.byteOffset, d.length >> 2), B = new Int32Array(16), n = D.length;
  for (let o = 0, t = 0; o * 4 < d.length; o += 16, t++) {
    let x0 = s0, x1 = s1, x2 = s2, x3 = s3, x4 = s4, x5 = s5, x6 = s6, x7 = s7, x8 = s8, x9 = s9, x10 = s10, x11 = s11, x12 = t, x13 = s13, x14 = s14, x15 = s15;
    for (let i = 0; i < 10; i++) { x0 = x0 + x4 | 0; x12 ^= x0; x12 = x12 << 16 | x12 >>> 16; x8 = x8 + x12 | 0; x4 ^= x8; x4 = x4 << 12 | x4 >>> 20; x0 = x0 + x4 | 0; x12 ^= x0; x12 = x12 << 8 | x12 >>> 24; x8 = x8 + x12 | 0; x4 ^= x8; x4 = x4 << 7 | x4 >>> 25; x1 = x1 + x5 | 0; x13 ^= x1; x13 = x13 << 16 | x13 >>> 16; x9 = x9 + x13 | 0; x5 ^= x9; x5 = x5 << 12 | x5 >>> 20; x1 = x1 + x5 | 0; x13 ^= x1; x13 = x13 << 8 | x13 >>> 24; x9 = x9 + x13 | 0; x5 ^= x9; x5 = x5 << 7 | x5 >>> 25; x2 = x2 + x6 | 0; x14 ^= x2; x14 = x14 << 16 | x14 >>> 16; x10 = x10 + x14 | 0; x6 ^= x10; x6 = x6 << 12 | x6 >>> 20; x2 = x2 + x6 | 0; x14 ^= x2; x14 = x14 << 8 | x14 >>> 24; x10 = x10 + x14 | 0; x6 ^= x10; x6 = x6 << 7 | x6 >>> 25; x3 = x3 + x7 | 0; x15 ^= x3; x15 = x15 << 16 | x15 >>> 16; x11 = x11 + x15 | 0; x7 ^= x11; x7 = x7 << 12 | x7 >>> 20; x3 = x3 + x7 | 0; x15 ^= x3; x15 = x15 << 8 | x15 >>> 24; x11 = x11 + x15 | 0; x7 ^= x11; x7 = x7 << 7 | x7 >>> 25; x0 = x0 + x5 | 0; x15 ^= x0; x15 = x15 << 16 | x15 >>> 16; x10 = x10 + x15 | 0; x5 ^= x10; x5 = x5 << 12 | x5 >>> 20; x0 = x0 + x5 | 0; x15 ^= x0; x15 = x15 << 8 | x15 >>> 24; x10 = x10 + x15 | 0; x5 ^= x10; x5 = x5 << 7 | x5 >>> 25; x1 = x1 + x6 | 0; x12 ^= x1; x12 = x12 << 16 | x12 >>> 16; x11 = x11 + x12 | 0; x6 ^= x11; x6 = x6 << 12 | x6 >>> 20; x1 = x1 + x6 | 0; x12 ^= x1; x12 = x12 << 8 | x12 >>> 24; x11 = x11 + x12 | 0; x6 ^= x11; x6 = x6 << 7 | x6 >>> 25; x2 = x2 + x7 | 0; x13 ^= x2; x13 = x13 << 16 | x13 >>> 16; x8 = x8 + x13 | 0; x7 ^= x8; x7 = x7 << 12 | x7 >>> 20; x2 = x2 + x7 | 0; x13 ^= x2; x13 = x13 << 8 | x13 >>> 24; x8 = x8 + x13 | 0; x7 ^= x8; x7 = x7 << 7 | x7 >>> 25; x3 = x3 + x4 | 0; x14 ^= x3; x14 = x14 << 16 | x14 >>> 16; x9 = x9 + x14 | 0; x4 ^= x9; x4 = x4 << 12 | x4 >>> 20; x3 = x3 + x4 | 0; x14 ^= x3; x14 = x14 << 8 | x14 >>> 24; x9 = x9 + x14 | 0; x4 ^= x9; x4 = x4 << 7 | x4 >>> 25; }
    B[0] = x0 + s0; B[1] = x1 + s1; B[2] = x2 + s2; B[3] = x3 + s3; B[4] = x4 + s4; B[5] = x5 + s5; B[6] = x6 + s6; B[7] = x7 + s7; B[8] = x8 + s8; B[9] = x9 + s9; B[10] = x10 + s10; B[11] = x11 + s11; B[12] = x12 + t; B[13] = x13 + s13; B[14] = x14 + s14; B[15] = x15 + s15;
    if (o + 16 <= n) for (let i = 0; i < 16; i++) D[o + i] ^= B[i]; else { const b = new Uint8Array(B.buffer); for (let i = o * 4, j = 0; i < d.length; i++, j++) d[i] ^= b[j]; }
  }
  return d;
}

// ---------- niêm và mở ----------
const E = new TextEncoder(), D = new TextDecoder(), NOI = location.hostname, sinh = n => crypto.getRandomValues(new Uint8Array(n));
const b64 = u => { if (u.toBase64) return u.toBase64(); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); };
const unb = s => { if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s); const t = atob(s), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u; };
const lay = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, dat = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); return true; } catch (e) { return false; } };
let KM = null, PHU = [], MOI = 0, KHOA = 0; const RIENG = new Map(), BO = new Map(), BAN = new Map(), CAN = new Set(), VUA = new Set();   // khóa của máy · khóa phụ còn mở được bản cũ · khóa vừa tạo ở lần mở này · đang khóa ghi · khóa riêng từng mục · chữ đã mở · bản dự phòng · bản dự phòng chờ cất · mục vừa niêm lần đầu ở lần mở này
const docMay = () => { try { const u = unb(lay(KMAY) || ''); return u.length === 32 ? u : null; } catch (e) { return null; } };
if (GOP) { KM = docMay(); if (!KM) { KM = sinh(32); MOI = 1; dat(KMAY, b64(KM)); } }
const rieng = (k, K) => { const ten = b64(K).slice(0, 8) + k; let q = RIENG.get(ten); if (!q) RIENG.set(ten, q = [mac(K, E.encode('ma|' + NOI + '|' + k)), mac(K, E.encode('dau|' + NOI + '|' + k))]); return q; };
const niem = (k, s, p) => { const [m, d] = rieng(k, KM), n = sinh(12), c = cha(m, n, E.encode(p).slice()), u = new Uint8Array(12 + c.length + 16); u.set(n); u.set(c, 12); u.set(mac(d, E.encode(s + '|'), n, c).subarray(0, 16), 12 + c.length); return DAU + s.toString(36) + '.' + b64(u); };
function moBang(k, t, K) {
  try { const i = t.indexOf('.', 3), s = parseInt(t.slice(3, i), 36), u = unb(t.slice(i + 1)), z = u.length - 16; if (!(s > 0) || z < 12) return null; const [m, d] = rieng(k, K), n = u.slice(0, 12), c = u.slice(12, z), h = mac(d, E.encode(s + '|'), n, c); let x = 0; for (let j = 0; j < 16; j++) x |= h[j] ^ u[z + j]; return x ? null : { s, p: D.decode(cha(m, n, c)) }; } catch (e) { return null; }
}
function mo(k, t) {
  if (typeof t !== 'string' || !t.startsWith(DAU)) return null; let r = moBang(k, t, KM); for (const K of r ? [] : PHU) if ((r = moBang(k, t, K))) return r;
  if (!r) { const K = docMay(); if (K && b64(K) !== b64(KM)) { PHU.push(KM); KM = K; r = moBang(k, t, KM); } } return r;   // thẻ khác vừa đổi khóa
}
const nay = () => Math.max(Date.now(), gioThat() ? gioSv() : 0), choCu = () => LOCAL || nay() < THA || (MOI && nay() < HAN);

// ---------- đọc, ghi ----------
export function khoDoc(k) {
  const t = lay(k), c = BO.get(k); if (c && c.t === t) return c.p; if (t == null || !GOP) return null;
  const q = t.startsWith(DAU) ? mo(k, t) : choCu() ? { s: 0, p: t } : null; BO.set(k, { t, s: q ? q.s : 0, p: q ? q.p : null }); return q ? q.p : null;
}
export const khoSo = k => { khoDoc(k); const c = BO.get(k), e = BAN.get(k); return Math.max(c ? c.s : 0, e ? e.s : 0); };   // số thứ tự của lần lưu gần nhất
export function khoGhi(k, p, s0 = 0) {   // s0: số thứ tự máy chủ đang giữ, bản ghi xuống phải lớn hơn
  if (!GOP || KHOA) return false; const t = lay(k), c = BO.get(k); if (c && c.t === t && c.p === p && t && t.startsWith(DAU) && c.s > s0) return true;   // y như cũ thì khỏi ghi lại
  if (t && !t.startsWith(DAU) && nay() < THA) { dat('tld_goc:' + k, t); VUA.add(k); }   // sắp niêm một mục kiểu cũ: giữ tạm bản gốc (dung() bỏ đi khi chữ niêm đã mở được ở lần sau)
  const s = Math.max(khoSo(k), s0) + 1, v = niem(k, s, p), ok = dat(k, v); BO.set(k, { t: ok ? v : t, s, p }); duPhong(k, s, v); return ok || !!DB;   // máy đầy: vẫn còn bản dự phòng
}
export function khoXoa(k) { if (!GOP || KHOA) return; const co = lay(k) != null || (BAN.get(k) || {}).v, s = khoSo(k) + 1; dat(k, null); BO.delete(k); if (co) duPhong(k, s, null); }
export const khoDaXoa = k => { const e = BAN.get(k); return lay(k) == null && !!e && e.v == null; };   // người chơi đã tự xóa mục này (khác với bị mất, bị hỏng)
export const khoDong = () => { KHOA = 1; };   // sắp tải lại trang để lấy bản khác: từ giờ không ghi gì nữa, khỏi đè lên bản vừa lấy về

// ---------- bản dự phòng trong IndexedDB ----------
let DB = null, SAN = null, hen = 0, moLai = 0;
const moDB = () => new Promise(ok => { const het = setTimeout(() => ok(null), 4000), x = d => { clearTimeout(het); ok(d); }; try { const r = indexedDB.open('tld-kho', 1); r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('b', { keyPath: 'k' }); d.createObjectStore('k'); }; r.onsuccess = () => { const d = r.result; d.onversionchange = () => d.close(); d.onclose = () => { DB = null; }; x(d); }; r.onerror = () => x(null); } catch (e) { x(null); } });
function duPhong(k, s, v) { BAN.set(k, { s, v }); CAN.add(k); if (document.hidden) xa(); else if (!hen) hen = setTimeout(xa, 900); }
function xa() {
  clearTimeout(hen); hen = 0; if (!CAN.size || !SAN) return;
  if (!DB) { if (performance.now() - moLai > 5000) { moLai = performance.now(); SAN.then(() => DB || moDB()).then(d => { if (d) { DB = d; xa(); } }); } return; }
  try { const g = DB.transaction('b', 'readwrite'), o = g.objectStore('b'); for (const k of CAN) { const e = BAN.get(k); o.put({ k, s: e.s, v: e.v, t: Date.now() }); } CAN.clear(); if (g.commit) g.commit(); } catch (e) { DB = null; }
}
export const khoGap = xa;   // vừa giao dịch xong: cất bản dự phòng ngay
export const khoSua = [];   // những mục phải lấy lại bản dự phòng lúc mở trang: [mục, lý do]
const lietKe = () => { const T = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (LA.test(k)) T.push(k); } } catch (e) { /* trình duyệt chặn bộ nhớ */ } return T; };
async function dung() {
  const thuong = lietKe().filter(k => !lay(k).startsWith(DAU)); if (thuong.length) { await Promise.race([dongHo(), new Promise(r => setTimeout(r, 2500))]); for (const k of thuong) BO.delete(k); }   // có mục chưa niêm: xét hạn nhận theo giờ thật, không theo giờ trong máy
  const d = await moDB(); let K2 = null, L = [];
  if (d) try { [K2, L] = await new Promise((ok, no) => { const g = d.transaction(['b', 'k']), a = g.objectStore('k').get('may'), b = g.objectStore('b').getAll(); g.oncomplete = () => ok([a.result instanceof Uint8Array && a.result.length === 32 ? a.result : null, b.result || []]); g.onerror = g.onabort = () => no(g.error); }); } catch (e) { L = []; }
  let doi = 0;
  if (K2 && b64(K2) !== b64(KM)) { if (MOI) { PHU.push(KM); KM = K2; dat(KMAY, b64(K2)); BO.clear(); MOI = 0; doi = 1; } else PHU.push(K2); }   // khóa trong localStorage bị mất: lấy lại từ kho dự phòng
  if (d && (!K2 || b64(K2) !== b64(KM))) try { d.transaction('k', 'readwrite').objectStore('k').put(KM, 'may'); } catch (e) { /* kho chỉ đọc */ }
  for (const e of L) if (!CAN.has(e.k) && LA.test(e.k)) BAN.set(e.k, { s: e.s, v: e.v });
  for (const [k, e] of BAN) {
    if (CAN.has(k)) continue; const t = lay(k), cu = t != null && !t.startsWith(DAU), c = t == null || cu ? null : mo(k, t);
    if (c && c.s >= e.s && !(e.v == null && c.s === e.s)) continue; if (cu && choCu()) continue;
    if (e.v == null) { if (t != null) { dat(k, null); BO.delete(k); khoSua.push([k, 'xóa']); } continue; }
    const q = mo(k, e.v); if (!q) continue; if (dat(k, e.v)) BO.set(k, { t: e.v, ...q }); else BO.set(k, { t, ...q }); khoSua.push([k, t == null ? 'mất' : c ? 'cũ' : 'sửa']);
  }
  const T = lietKe(); let gia = 0;
  for (const k of T) {
    const t = lay(k), p = khoDoc(k); if (p == null && t && !t.startsWith(DAU)) { dat(k, null); BO.delete(k); if (t.length < 5e5) dat('tld_hong:' + k, t); khoSua.push([k, 'bỏ']); if (/^tld_ol(cur|accs)$/.test(k)) gia = 1; continue; }   // chữ thường chèn vào sau hạn nhận: không dùng, cất riêng
    const goc = lay('tld_goc:' + k); if (p == null && goc && nay() < THA) { khoGhi(k, goc); khoSua.push([k, 'gốc']); doi = 1; continue; } if (goc && p != null && t.startsWith(DAU) && !VUA.has(k)) dat('tld_goc:' + k, null);   // mấy ngày đầu còn giữ bản gốc trước khi niêm: chữ niêm mở được ở lần sau thì mới bỏ bản gốc
    if (p == null) { khoSua.push([k, 'bỏ']); if (t && t.length < 5e5) dat('tld_hong:' + k, t); continue; }   // không mở được và cũng không có bản dự phòng: cất riêng, không dùng
    if (!t.startsWith(DAU)) { BO.set(k, { t, s: 0, p: null }); khoGhi(k, p); } else if (!BAN.has(k)) duPhong(k, khoSo(k), t); else if (!moBang(k, t, KM)) { BO.get(k).p = null; khoGhi(k, p); }   // chưa niêm: niêm lại · chưa có bản dự phòng: cất · niêm bằng khóa phụ: niêm lại bằng khóa chính
  }
  MOI = 0; DB = d; xa();
  if (gia) { setTimeout(() => location.reload(), 60); await new Promise(() => {}); }   // sổ tài khoản hoặc tài khoản đang dùng là đồ giả: tải lại trang, vào lại từ đầu
  if (doi && (khoSua.length || khoDoc('tld_olcur'))) { try { if (!sessionStorage.getItem('tld_nap')) { sessionStorage.setItem('tld_nap', '1'); setTimeout(() => location.reload(), 60); await new Promise(() => {}); } } catch (e) { /* không nhớ được thì thôi */ } }   // vừa dựng lại cả kho: tải lại một lần để vào đúng tài khoản
}
// chờ kho dự phòng mở xong (tối đa ms) rồi mới đọc bản lưu
export function khoSan(ms = 2500) { if (!GOP) return Promise.resolve(); if (!SAN) SAN = dung().catch(e => console.warn('kho', e)); return Promise.race([SAN, new Promise(r => setTimeout(r, ms))]); }
if (GOP) { addEventListener('visibilitychange', () => { if (document.hidden) setTimeout(xa, 0); }); addEventListener('pagehide', xa); }
