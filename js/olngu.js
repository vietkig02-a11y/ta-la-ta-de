// NGÔN NGỮ: Việt (gốc) · Anh · Trung · Thái
//  Mã nguồn viết tiếng Việt. Chọn thứ tiếng khác thì tải bảng dịch assets/lang/<mã>.json rồi dịch ngay lúc vẽ chữ lên màn hình:
//   · câu khớp nguyên văn → câu có số (đổi số thành ô trống) → câu có chỗ chèn tên ("Hạ {0}") → tách theo dấu ngăn " · ", ": "… rồi dịch từng phần
//  Đo chữ và ngắt dòng cũng dùng câu đã dịch (tach: tiếng Trung ngắt từng chữ, tiếng Thái ngắt theo từ). Tiếng Việt: không cài gì, không tốn thêm nhịp nào.
export const TIENG = [['vi', 'Tiếng Việt', 'VI'], ['en', 'English', 'EN'], ['zh', '简体中文', '中'], ['th', 'ภาษาไทย', 'ไทย']];
import { KIN } from './hk.js?v=685508';
const KEY = 'tld_lang', G = KIN;
export const NGU = (() => { try { const v = localStorage.getItem(KEY); return TIENG.some(t => t[0] === v) ? v : 'vi'; } catch (e) { return 'vi'; } })();
G.__NGU = NGU;
export function doiTieng(m) { if (m === NGU || !TIENG.some(t => t[0] === m)) return false; try { localStorage.setItem(KEY, m); } catch (e) { return false; } setTimeout(() => location.reload(), 60); return true; }
// phông chữ có đủ mặt chữ Trung, Thái (đặt trước phông của game)
export const PHONG = { zh: '"PingFang SC","Microsoft YaHei","Noto Sans SC","Noto Sans CJK SC","Source Han Sans SC",', th: '"Leelawadee UI","Noto Sans Thai","Thonburi","Sarabun","Loma",' }[NGU] || '';

const D = new Map(), DN = new Map(), DL = new Map(), DNL = new Map(), M1 = [], M2 = [], HO = new Map(), TEN = new Map(); let C1 = new Map(), C2 = new Map(), RA = new Set(), san = false;
const SO = /\d+(?:[.,]\d+)*/g, O = 0xE000, OX = '\uE0FF', LA = /[\uE000-\uE0FE]/g, CHU = /[A-Za-zÀ-ÖØ-öø-ỹĐđ]/, NGOAI = /[\u0E00-\u0E7F\u3400-\u9FFF]/;
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), soAnh = x => /^\d{1,3}(\.\d{3})+(,\d+)?$/.test(x) ? x.replace(/[.,]/g, c => c === '.' ? ',' : '.') : /^\d+,\d+$/.test(x) ? x.replace(',', '.') : x;
// đổi số viết liền trong câu mẫu thành ô trống, đánh dấu ô tương ứng bên câu dịch; không ghép được hết thì trả null
function boSo(a, b) {
  const L = [], k = a.replace(SO, x => { L.push(x); return OX; }); if (!L.length) return null; let v = b; const giu = [];
  for (let i = 0; i < L.length; i++) { const t = [L[i], soAnh(L[i])], j = t.map(q => { const m = new RegExp('(^|[^\\d.,\\uE000-\\uE0FE])' + esc(q) + '(?![\\d]|[.,]\\d)').exec(v); return m ? [m.index + m[1].length, q.length] : null; }).find(Boolean); if (!j) return null; v = v.slice(0, j[0]) + String.fromCharCode(O + i) + v.slice(j[0] + j[1]); giu.push(i); }
  return [k, v];
}
function them(a, b) {
  a = a.normalize('NFC'); if (!b || a === b && !/^[A-Za-z]/.test(a)) b = a;
  // hai chỗ chèn chỉ cách nhau một dấu cách thì gộp làm một, khỏi cắt nhầm giữa cụm từ
  a = a.replace(/\{(\d+)\} \{(\d+)\}/g, (m, x, y) => { for (const q of [`{${x}} {${y}}`, `{${x}}{${y}}`]) if (b.includes(q)) { b = b.replace(q, `{${x}}`); return `{${x}}`; } return m; });
  { const T = [...new Set(a.match(/\{\d+\}/g) || [])]; if (T.some((q, i) => q !== `{${i}}`)) { const doi = s => s.replace(/\{\d+\}/g, q => { const i = T.indexOf(q); return i < 0 ? q : `{${i}}`; }); a = doi(a); b = doi(b); } }   // đánh số lại cho liền
  if (/\{\d+\}/.test(a)) {   // câu có chỗ chèn
    const S = a.split(/\{\d+\}/), lit = S.join(''), nl = (lit.match(/[A-Za-zÀ-ÖØ-öø-ỹĐđ]/g) || []).length; if (!nl) return; let so = [], src = '^'; S.forEach((q, i) => { src += esc(q).replace(/\d+(?:\\?[.,]\d+)*/g, x => { so.push(x.replace(/\\/g, '')); return '([\\uE000-\\uE0FE])'; }); if (i < S.length - 1) src += i === S.length - 2 && !S[i + 1] ? '([\\s\\S]*)' : '([\\s\\S]*?)'; });
    // thứ tự nhóm bắt: chỗ chèn và số viết liền xen nhau
    const nhom = []; S.forEach((q, i) => { for (const x of q.match(SO) || []) nhom.push(['n', x]); if (i < S.length - 1) nhom.push(['v', i]); }); let v = b; for (const g of nhom) if (g[0] === 'n') { const j = [g[1], soAnh(g[1])].map(q => { const m = new RegExp('(^|[^\\d.,{\\uE000-\\uE0FE])' + esc(q) + '(?![\\d}]|[.,]\\d)').exec(v); return m ? [m.index + m[1].length, q.length] : null; }).find(Boolean); if (j) { g[2] = 1; v = v.slice(0, j[0]) + `{s${nhom.indexOf(g)}}` + v.slice(j[0] + j[1]); } }
    const key = S.reduce((x, y) => y.replace(SO, '\u0000').split('\u0000').reduce((p, q) => q.length > p.length ? q : p, x), ''); (nl >= 5 || nl >= 3 && lit.includes(' · ') ? M1 : M2).push({ re: new RegExp(src + '$'), key, v, nhom, n: nl, so: S.filter(q => CHU.test(q)).length, cham: / [·→] /.test(lit), cuoi: !S[S.length - 1] && !v.trimEnd().endsWith(`{${S.length - 2}}`) ? S.length - 2 : -1, lit: S }); return; }
  D.set(a, b); const q = boSo(a, b); if (q) { if (!DN.has(q[0])) DN.set(q[0], q[1]); const u = q[0].toLowerCase(); if (u.length > 10 && !DNL.has(u)) DNL.set(u, q[1]); } const l = a.toLowerCase(); if (!DL.has(l)) DL.set(l, b);
}
const NGAN = ['\n', '” ', ' · ', ' | ', ' — ', ' – ', ' → ', ' ⇄ ', '  ', '; ', '. ', ': ', ', ', ' + ', ' × ', ' / ', '/', ' - ', '＋', ' ≥ '];
const TD = `[\\s"'“”‘’「」『』\\[\\]<>★☆✦✧◆◇◈◉○●▲▼►◄▶◀⇄⟳✕✓✔✖✥☯⚔❤♥♡✎⇧⇩↺↻＋+\\-−–—·•:;,.!?…%~*#&=|/\\\\]*`, VO = new RegExp(`^(${TD})([\\s\\S]*?)(${TD})$`), SO1 = /^([^\uE000-\uE0FE]*[A-Za-zÀ-ÖØ-öø-ỹĐđ%)](?:\s%)?)(\s*[+\-−×x:]?\s*[\uE000-\uE0FE][\s\S]*)$/, SO2 = /^([\s\S]*[\uE000-\uE0FE][\s\S]*[A-Za-zÀ-ÖØ-öø-ỹĐđ%)])(\s+[+\-−×]\s*[\uE000-\uE0FE][%a-z]*)$/;
const thu = q => { let r = D.get(q); if (r !== undefined) return r; const L = [], c = q.replace(LA, x => { L.push(x); return OX; }); if (L.length && (r = DN.get(c)) !== undefined) return r.replace(LA, x => L[x.charCodeAt(0) - O]); return undefined; };
// như trên nhưng không kể hoa thường, thiếu dấu chấm cuối câu cũng nhận
const thu1 = l => { let r = DL.get(l); if (r !== undefined) return r; const L = [], c = l.replace(LA, x => { L.push(x); return OX; }); if (L.length && (r = DNL.get(c)) !== undefined) return r.replace(LA, x => L[x.charCodeAt(0) - O]); return undefined; };
const thuL = q => { const l = q.toLowerCase(); let r = thu1(l); if (r === undefined && l.length > 12 && (r = thu1(l + '.')) !== undefined) r = r.replace(/[.。]$/, ''); return r; };
const du = q => { let r = thu(q); if (r === undefined) r = thuL(q); if (r !== undefined) return r; const m = VO.exec(q); return m[2] && m[2] !== q && (r = thuL(m[2])) !== undefined ? m[1] + r + m[3] : undefined; };   // câu hay cụm có sẵn trong bảng
const nho = r => r.replace(/\b[A-Z](?=[a-z])/g, c => c.toLowerCase()), dau1 = (r, len) => len ? r[0].toUpperCase() + r.slice(1) : /^[A-Z][a-z]/.test(r) ? r[0].toLowerCase() + r.slice(1) : r;   // chữ thường trừ từ viết tắt (HP, EXP) · đổi riêng chữ cái đầu
// chỗ chèn không dịch được chỉ chấp nhận khi là tên riêng (mọi từ viết hoa), tránh dịch nửa vời lời trò chuyện
const VIET = /(?:^|[\s(])[a-zà-öø-ÿăđĩũơưạ-ỹ]*[à-öø-ÿăđĩũơưạ-ỹ][a-zà-öø-ÿăđĩũơưạ-ỹ]*(?=$|[\s,.;:!?)])/;   // còn chữ Việt thường chưa dịch
const NGAT = /[.:;!?] |\n/;   // mẫu ngắn mà chỗ chèn ôm cả mấy vế câu thì bỏ, để tách câu trước
const THUONG = /(?:^|[\s(])[a-zà-öø-ÿăđĩũơưạ-ỹ]*[a-zà-öø-ÿăđĩũơưạ-ỹ]{2}(?=$|[\s,.;:!?)])/;
// chỉ mục câu mẫu theo từ hiếm nhất trong phần chữ cố định: mỗi câu chỉ phải so với vài mẫu thay vì cả nghìn
const TU = /[A-Za-zÀ-ÖØ-öø-ỹĐđ]+/g; function chiMuc(L) {
  const DF = new Map(), W = L.map(p => { const R = []; p.lit.forEach((q, j) => { for (const m of q.matchAll(TU)) { const x = m.index, y = x + m[0].length; if ((x > 0 || j === 0) && (y < q.length || j === p.lit.length - 1)) R.push(m[0]); } }); for (const w of new Set(R)) DF.set(w, (DF.get(w) || 0) + 1); return R; });
  const I = new Map(), T = []; L.forEach((p, i) => { p.i = i; let w = ''; for (const q of W[i]) if (!w || DF.get(q) < DF.get(w) || DF.get(q) === DF.get(w) && q.length > w.length) w = q; if (!w) return T.push(p); const r = I.get(w); if (r) r.push(p); else I.set(w, [p]); }); return { I, T };
}
let X1 = null, X2 = null;
const mau = (X, k, d, it = 0) => { if (!X) return null; let L = X.T; for (const w of new Set(k.match(TU) || [])) { const r = X.I.get(w); if (r) L = L.concat(r); } if (L.length > 1) L = L.slice().sort((a, b) => a.i - b.i); for (const p of L) { if (p.n < it || p.key && !k.includes(p.key)) continue; const m = p.re.exec(k); if (!m) continue; let ok = true; const V = {}, N = {}; p.nhom.forEach((g, i) => { const c = m[i + 1] || ''; if (g[0] === 'n') { if (g[2]) N[i] = c; else ok = false; } else if (p.cuoi === g[1] && c.includes(' · ')) ok = false; else if (p.n < 12 && p.so < 2 && (NGAT.test(c) || !p.cham && c.includes(' · '))) ok = false; else { const z = c && CHU.test(c) ? tr(c, d + 1) : c; if (z == null ? p.n < 14 && THUONG.test(c) : p.n < 12 && VIET.test(z)) ok = false; V[g[1]] = z == null ? c : z; } }); if (!ok) continue; return p.v.replace(/\{(s?)(\d+)\}/g, (_, s, i) => s ? N[i] ?? '' : V[i] ?? ''); } return null; };
// ghép tên từ các mảnh đã có ("Chân" + "Hàn Tinh" + "Quyền Sáo"): mọi từ phải nằm trong một mảnh, nhiều nhất năm mảnh, ưu tiên mảnh dài
// tiếng Thái để danh từ trước: "Chân Kim Long Kiếm" → kiếm, rồng vàng, thật
const MON = new Set('Quyền Sáo,Kiếm,Song Nhận,Phiến,Pháp Trượng,Cầm,Chiến Quan,Hộ Quan,Chiến Bào,Hộ Bào,Chiến Quần,Hộ Quần,Hộ Uyển,Ngoa,Yêu Đới,Hạng Liên,Giới Chỉ,Ngọc Bội,Sinh Cơ Thủ,Sinh Cơ Ngoa,Bất Diệt Giới,Trường Sinh Bội,Song Tuyệt Bội,Hồi Xuân Đới,Phá Quân Đới,Truy Phong Đới,Bàn Thạch Đới,Tụ Linh Đới,Ngộ Đạo Liên,Hộ Đạo Liên,Tứ Tượng Liên,Hạo Nhiên Liên,Huyết Sát Liên'.split(','));
function ghep(k) {
  const W = k.split(' '); if (W.length < 2 || W.length > 10) return null; const R = []; let i = 0, mon = -1; while (i < W.length) { let n = Math.min(6, W.length - i), z; for (; n > 0; n--) { const q = W.slice(i, i + n).join(' '); z = D.get(q) ?? DL.get(q.toLowerCase()) ?? (CHU.test(q) ? undefined : q); if (z !== undefined) break; } if (z === undefined || R.length > 4) return null; if (n && MON.has(W.slice(i, i + n).join(' '))) mon = R.length; R.push(z); i += n; }
  if (NGU !== 'th') return R.join(NGU === 'zh' ? '' : ' '); const Q = mon > 0 ? [R[mon], ...R.slice(0, mon).reverse(), ...R.slice(mon + 1)] : R; return Q.reduce((a, b) => a + (/[\u0E00-\u0E7F]$/.test(a) && /^[\u0E00-\u0E7F]/.test(b) ? '' : ' ') + b);
}
// tên người máy ghép (họ + tên đệm): tra hai bảng riêng để không lẫn với mảnh tên đồ
function nguoi(k) { const W = k.split(' '); if (W.length < 2 || W.length > 4) return null; for (const n of [2, 1]) { const h = HO.get(W.slice(0, n).join(' ')), t = h && TEN.get(W.slice(n).join(' ')); if (t) return h + (NGU === 'zh' ? '' : ' ') + t; } return null; }
// k: câu đã đổi số thành ô \uE000…; trả câu dịch (giữ nguyên các ô), hoặc null khi không biết
function tr(k, d) {
  if (!CHU.test(k)) return k; let r = thu(k); if (r !== undefined) return r;
  const m0 = VO.exec(k), lo = m0[2], A0 = m0[1], B0 = m0[3];
  if (lo !== k) { for (let i = B0.length; i >= 0; i--) for (let j = 0; j <= A0.length; j++) { if (!i && j === A0.length || i === B0.length && !j) continue; const z = thu(A0.slice(j) + lo + B0.slice(0, i)); if (z !== undefined) return A0.slice(0, j) + z + B0.slice(i); } r = thu(lo); if (r !== undefined) return A0 + r + B0; }
  { const z = nguoi(lo); if (z) return A0 + z + B0; }
  const wr = v => A0 + v + B0, hoa = lo === lo.toUpperCase() && lo !== lo.toLowerCase(), thuong = lo === lo.toLowerCase(); r = thuL(lo); if (r !== undefined) return wr(hoa ? r.toUpperCase() : thuong && NGU === 'en' ? nho(r) : r);
  if (d > 6) return null; { const m = /^【([^】]+)】\s*([\s\S]*)$/.exec(k); if (m) { r = mau(X1, k, d); if (r != null) return r; const a = tr(m[1], d + 1), b = m[2] && CHU.test(m[2]) ? tr(m[2], d + 1) : m[2]; if (a != null || b != null) return `【${a ?? m[1]}】${NGU === 'zh' ? '' : ' '}${b ?? m[2]}`; } }
  // tách theo dấu ngăn khi mọi phần đều khớp hẳn
  { const m = /^([\uE000-\uE0FE][.)] +)([\s\S]+)$/.exec(k); if (m) { const z = tr(m[2], d + 1); if (z != null) return m[1] + z; } }   // mục đánh số: "2. Ghim mục tiêu"
  for (const s of [' · ', ' → ', ': ', ' + ', ', ']) { const P = k.split(s); if (P.length > 1) { const R = P.map(q => CHU.test(q) ? thu(q) : q); if (R.every(q => q !== undefined)) return R.join(s); } }
  if (lo !== k && (r = mau(X1, lo, d, 12)) != null) return wr(r);   // có dấu trang trí hai đầu: mẫu riêng của câu đi trước mẫu chung
  r = mau(X1, k, d); if (r != null) return r; if (lo !== k) { r = mau(X1, lo, d); if (r != null) return wr(r); for (const q of [A0 + lo, lo + B0]) { r = q !== k && q !== lo ? mau(X1, q, d) : null; if (r != null) return q === A0 + lo ? r + B0 : A0 + r; } }
  { const c = lo[0], h = c === c.toUpperCase(), z = h ? c.toLowerCase() : c.toUpperCase(); if (z !== c) { r = mau(X1, z + lo.slice(1), d); if (r != null) return wr(NGU === 'en' ? dau1(r, h) : r); } }
  { const i = k.indexOf(': '); if (i > 0 && k.indexOf(': ', i + 2) > 0) { const t = du(k.slice(i + 2)), h = t && tr(k.slice(0, i), d + 1); if (h != null && t) return h + ': ' + t; } }   // "nhãn: câu có sẵn dấu hai chấm"
  for (const s of NGAN) { if (!k.includes(s)) continue; let P = k.split(s), n = 0; if (s === '. ' && P.length > 2) { const Q = []; for (let i = 0; i < P.length;) { let j = P.length; while (j > i + 1 && du(P.slice(i, j).join(s)) === undefined) j--; Q.push(P.slice(i, j).join(s)); i = j; } P = Q; } const R = P.map(q => { const c = CHU.test(q), z = c ? tr(q, d + 1) : q; if (z != null && c) n++; return z == null ? q : z; }); if (n) return R.join(s); }
  { const m = SO1.exec(k); if (m) { const z = tr(m[1], d + 1); if (z != null) return z + (CHU.test(m[2]) ? tr(m[2], d + 1) ?? m[2] : m[2]); } }
  { const m = SO2.exec(k); if (m) { const z = tr(m[1], d + 1); if (z != null) return z + m[2]; } }
  r = mau(X2, lo, d); if (r != null) return wr(r); r = ghep(lo); if (r != null) return wr(r);
  { const m = /^([\s\S]*?)\s*\(([\s\S]+)\)(.*)$/.exec(k); if (m) { const a = m[1] && CHU.test(m[1]) ? tr(m[1], d + 1) : m[1], n0 = thu('(' + m[2] + ')'), b = n0 !== undefined ? n0.replace(/^[（(]|[）)]$/g, '') : CHU.test(m[2]) ? tr(m[2], d + 1) : m[2], c = m[3] && CHU.test(m[3]) ? tr(m[3], d + 1) : m[3]; if (a != null && a !== m[1] || b != null && b !== m[2]) return `${a ?? m[1]}${m[1] ? ' ' : ''}(${b ?? m[2]})${c ?? m[3]}`; } }
  { const m = /^\[([^\]]+)\] ([\s\S]+)$/.exec(k); if (m) { const a = tr(m[1], d + 1), b = tr(m[2], d + 1); if (a != null || b != null) return `[${a ?? m[1]}] ${b ?? m[2]}`; } }
  return null;
}
export function dich(s) {
  if (typeof s !== 'string') s = s == null ? '' : String(s); if (!san) return s; if (s.indexOf('\u2060') >= 0) return s.replace(/\u2060 ?/g, '');
  let r = C1.get(s); if (r !== undefined) return r; r = dich0(s); if (C1.size > 5000) C1.clear(); C1.set(s, r); return r;
}
function dich0(s) {
  if (!CHU.test(s)) return /\d[.,]\d/.test(s) ? s.replace(SO, soAnh) : s; if (NGOAI.test(s) || RA.has(s)) return s; const t = s.normalize('NFC'), e = D.get(t); if (e !== undefined) { ra(e); return e; }
  const L = [], k = t.replace(SO, x => { L.push(x); return String.fromCharCode(O + Math.min(L.length - 1, 0xFE)); }); let r = C2.get(k); if (r === undefined) { r = tr(k, 0); if (C2.size > 6000) C2.clear(); C2.set(k, r); if (r == null && G.__THIEU) G.__THIEU(s, k); } if (r == null) return s;
  r = r.replace(LA, c => soAnh(L[c.charCodeAt(0) - O] ?? '')); if (NGU === 'zh') r = r.replace(/([\u3400-\u9FFF]) +(?=[\u3400-\u9FFF])/g, '$1'); if (G.__THIEU && SOT.test(r)) G.__THIEU(s, '~' + k, r); ra(r); return r;
}
const SOT = /[ăđơưạậắằẵặầấẩẫệếềểễịọộốồổỗợớờởỡụựứừửữỵỳỷỹ]/i;   // chỉ dùng khi chạy thử: câu dịch còn sót chữ Việt
const ra = r => { if (RA.size > 9000) RA = new Set(); RA.add(r); };
// ngắt câu thành các mảnh để xuống dòng: ghép lại bằng dấu cách như cũ (mảnh có \u2060 thì lúc vẽ bỏ dấu cách đi)
let SEG = null; const KD = /[，。！？：；、）」』】》…·%,.!?:;)\]}]/, MD = /[（「『【《(\[{]/;
export function tach(s) {
  s = dich(String(s ?? '')); if (!san) return s.split(' '); if (!NGOAI.test(s)) return s.split(' ').map(w => '\u2060' + w);   // đánh dấu: dòng đã dịch rồi, lúc vẽ không tra lại nữa
  const out = [], day = q => { if (q) out.push(q + '\u2060'); };
  if (NGU === 'th' && SEG === null) { try { SEG = new Intl.Segmenter('th', { granularity: 'word' }); } catch (e) { SEG = false; } }
  for (const w of s.split(' ')) { let T; if (!NGOAI.test(w)) { out.push('\u2060' + w); continue; } if (NGU === 'th') T = SEG ? [...SEG.segment(w)].map(q => q.segment) : w.match(/[\u0E00-\u0E7F][\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]*|[^\u0E00-\u0E7F]+/g) || [w]; else T = w.match(/[\u3400-\u9FFF\u3000-\u303F\uFF00-\uFFEF]|[^\u3400-\u9FFF\u3000-\u303F\uFF00-\uFFEF]+/g) || [w];
    let c = ''; for (const q of T) { if (c && (KD.test(q[0]) || MD.test(c[c.length - 1]))) c += q; else { day(c); c = q; } } if (c) out.push(c); }
  return out;
}
G.__tach = tach; G.__dich = dich;
// ---------- cài vào khung vẽ và vào các ô chữ của trang ----------
function moc() {
  const WR = new Map(), cai = P => { if (!P || P.__ngu) return; P.__ngu = 1; const F = P.fillText, S = P.strokeText, M = P.measureText;
    // câu dịch dài hơn hẳn câu gốc (nút, nhãn hẹp): ép vừa phải cho khỏi tràn
    const rong = (g, s, q) => { if (q.length <= s.length * 0.9 && !NGOAI.test(q)) return 0; const k = g.font + '\u0001' + s.replace(SO, '0'); let v = WR.get(k); if (v === undefined) { const a = M.call(g, s).width, b = M.call(g, q).width; v = b > a * 1.32 + 12 ? a * 1.32 + 12 : 0; if (WR.size > 5000) WR.clear(); WR.set(k, v); } return v; };
    const ve = f => function (s, x, y, m) { const q = dich(s); if (m !== undefined) return f.call(this, q, x, y, m); if (q !== s && typeof s === 'string') { const w = rong(this, s, q); if (w) return f.call(this, q, x, y, w); } return f.call(this, q, x, y); };
    P.fillText = ve(F); P.strokeText = ve(S); P.measureText = function (s) { return M.call(this, dich(s)); }; };
  cai(globalThis.CanvasRenderingContext2D && globalThis.CanvasRenderingContext2D.prototype); cai(globalThis.OffscreenCanvasRenderingContext2D && globalThis.OffscreenCanvasRenderingContext2D.prototype);
  const doi = n => { if (n.nodeType === 3) { const v = n.nodeValue; if (v && CHU.test(v)) { const q = dich(v); if (q !== v) n.nodeValue = q; } return; } if (n.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.tagName)) return; for (const a of ['placeholder', 'title', 'aria-label']) { const v = n.getAttribute && n.getAttribute(a); if (v) { const q = dich(v); if (q !== v) n.setAttribute(a, q); } } if (n.tagName === 'INPUT' && /button|submit/.test(n.type) && n.value) n.value = dich(n.value); for (const c of [...n.childNodes]) doi(c); };
  try { doi(document.body); new MutationObserver(L => { for (const m of L) { if (m.type === 'characterData') doi(m.target); else if (m.type === 'attributes') doi(m.target); else for (const n of m.addedNodes) doi(n); } }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'title'] }); document.documentElement.lang = NGU; } catch (e) {}
  for (const f of ['alert', 'confirm', 'prompt']) { const old = G[f]; if (typeof old === 'function') G[f] = (s, ...a) => old.call(G, dich(s), ...a); }
}
// nạp bảng dịch (gọi một lần lúc mở game, trước khi vẽ màn đầu)
export async function napTieng(vq = '') {
  if (NGU === 'vi' || san) return; try { const R = await fetch(`assets/lang/${NGU}.json${vq}`); if (!R.ok) return; mo(await R.json()); } catch (e) { console.warn('bảng dịch', e.message); }
}
export function mo(T) { for (const [a, b] of Object.entries(T)) if (a === '@ho' || a === '@ten') { for (const [p, q] of Object.entries(b)) (a === '@ho' ? HO : TEN).set(p, q); } else them(a, b); M1.sort((a, b) => b.n - a.n); M2.sort((a, b) => b.n - a.n); X1 = chiMuc(M1); X2 = chiMuc(M2); san = true; moc(); }
G.__ngu = { D, DN, M1, M2, tr, mo, dich, tach, C: () => C1 };
