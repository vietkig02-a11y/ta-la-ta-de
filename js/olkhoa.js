// ============================================================
// VẬT PHẨM KHÓA (bản Online): mọi thứ ĐỔI được ở cửa hàng điểm, bang hội, chợ đen, Kỳ Trân Các đều khóa theo người
//  · Trang bị: it.bd = 1 · Ngọc: o.gemL[mã] viên khóa trong số o.gems[mã] · Linh châu: o.orbL[mã] trong số o.orbs[mã]
//  · Phù (o.phu / o.phuL) · vật phẩm (o.items / o.itemL) · nguyên liệu độ kiếp (o.mats / o.matL) · nguyên liệu ẩn môn, thế lực, ngũ hành (o.ngm / o.ngmL)
//  · Dùng thì trừ phần khóa trước; chợ và giao dịch chỉ tính phần không khóa. Ngọc khóa khảm vào đồ (it.gk[lỗ]) rồi tháo ra vẫn khóa.
// ============================================================
const get = (o, a, b, k) => Math.min((o[a] || {})[k] || 0, (o[b] || {})[k] || 0);
export const gemKhoa = (o, k) => get(o, 'gems', 'gemL', k), orbKhoa = (o, k) => get(o, 'orbs', 'orbL', k);
export const gemFree = (o, k) => ((o.gems || {})[k] || 0) - gemKhoa(o, k), orbFree = (o, k) => ((o.orbs || {})[k] || 0) - orbKhoa(o, k);
const tru = (o, a, b, k, n) => { const L = o[b] || (o[b] = {}), used = Math.min(get(o, a, b, k), n); L[k] = get(o, a, b, k) - used; if (!L[k]) delete L[k]; o[a][k] -= n; return used; };
export const gemTru = (o, k, n = 1) => tru(o, 'gems', 'gemL', k, n), orbTru = (o, k, n = 1) => tru(o, 'orbs', 'orbL', k, n);   // trả về số viên khóa đã dùng
export function gemGanKhoa(o, k, n = 1) { const L = o.gemL || (o.gemL = {}); L[k] = (L[k] || 0) + n; }
// bốn kho dưới bị trừ ở rất nhiều chỗ: so số lượng với lần xem trước, vơi đi bao nhiêu thì coi như dùng phần khóa trước bấy nhiêu
const KHO = [['phu', 'phuL'], ['items', 'itemL'], ['mats', 'matL'], ['ngm', 'ngmL']], CU = new WeakMap();
export function khoaNhip(o) { let M = CU.get(o); if (!M) CU.set(o, M = {}); for (const [a, b] of KHO) { const V = o[a] || {}, L = o[b], S = M[a] || (M[a] = {}); if (L) for (const k in L) { const n = V[k] || 0, c = S[k]; if (c != null && n < c) L[k] -= c - n; if (L[k] > n) L[k] = n; if (!(L[k] > 0)) delete L[k]; else S[k] = n; } } }
const khoKhoa = a => KHO.find(q => q[0] === a)[1];
export function conLai(o, a, k) { khoaNhip(o); return Math.max(0, ((o[a] || {})[k] || 0) - ((o[khoKhoa(a)] || {})[k] || 0)); }   // số không khóa
export function layRa(o, a, k, n) { if (conLai(o, a, k) < n) return false; o[a][k] -= n; const S = (CU.get(o) || {})[a]; if (S && S[k] != null) S[k] = o[a][k]; if (!(o[a][k] > 0)) delete o[a][k]; return true; }   // lấy phần không khóa ra để bán, đổi
// chạy phần nhận quà của một lần đổi rồi khóa đúng phần vừa tăng thêm
export function khoaDoi(game, fn) {
  const st = game.state, o = st.ol, g = o.gear; khoaNhip(o); const a = { ...(o.gems || {}) }, b = { ...(o.orbs || {}) }, C = KHO.map(([x]) => ({ ...(o[x] || {}) })), u = g ? g.seq : 0, r = fn(), T = (x, y, z) => { const L = o[z] || (o[z] = {}); for (const k in o[x] || {}) { const d = o[x][k] - (y[k] || 0); if (d > 0) L[k] = (L[k] || 0) + d; } };
  T('gems', a, 'gemL'); T('orbs', b, 'orbL'); KHO.forEach(([x, z], i) => T(x, C[i], z)); if (g) for (const it of g.bag) if (it.uid >= u && it.bd === 0) it.bd = 1; khoaNhip(o); return r;
}
