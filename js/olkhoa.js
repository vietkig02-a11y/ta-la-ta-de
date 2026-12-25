// ============================================================
// VẬT PHẨM KHÓA (bản Online): mọi thứ ĐỔI được ở cửa hàng điểm, bang hội, chợ đen, Kỳ Trân Các đều khóa theo người
//  · Trang bị: it.bd = 1 · Ngọc: o.gemL[mã] viên khóa trong số o.gems[mã] · Linh châu: o.orbL[mã] trong số o.orbs[mã]
//  · Dùng thì trừ viên khóa trước; treo chợ chỉ tính số không khóa. Ngọc khóa khảm vào đồ (it.gk[lỗ]) rồi tháo ra vẫn khóa.
// ============================================================
const get = (o, a, b, k) => Math.min((o[a] || {})[k] || 0, (o[b] || {})[k] || 0);
export const gemKhoa = (o, k) => get(o, 'gems', 'gemL', k), orbKhoa = (o, k) => get(o, 'orbs', 'orbL', k);
export const gemFree = (o, k) => ((o.gems || {})[k] || 0) - gemKhoa(o, k), orbFree = (o, k) => ((o.orbs || {})[k] || 0) - orbKhoa(o, k);
const tru = (o, a, b, k, n) => { const L = o[b] || (o[b] = {}), used = Math.min(get(o, a, b, k), n); L[k] = get(o, a, b, k) - used; if (!L[k]) delete L[k]; o[a][k] -= n; return used; };
export const gemTru = (o, k, n = 1) => tru(o, 'gems', 'gemL', k, n), orbTru = (o, k, n = 1) => tru(o, 'orbs', 'orbL', k, n);   // trả về số viên khóa đã dùng
export function gemGanKhoa(o, k, n = 1) { const L = o.gemL || (o.gemL = {}); L[k] = (L[k] || 0) + n; }
// chạy phần nhận quà của một lần đổi rồi khóa đúng phần vừa tăng thêm
export function khoaDoi(game, fn) {
  const st = game.state, o = st.ol, g = o.gear, a = { ...(o.gems || {}) }, b = { ...(o.orbs || {}) }, u = g ? g.seq : 0, r = fn(), T = (x, y, z) => { const L = o[z] || (o[z] = {}); for (const k in o[x] || {}) { const d = o[x][k] - (y[k] || 0); if (d > 0) L[k] = (L[k] || 0) + d; } };
  T('gems', a, 'gemL'); T('orbs', b, 'orbL'); if (g) for (const it of g.bag) if (it.uid >= u && it.bd === 0) it.bd = 1; return r;
}
