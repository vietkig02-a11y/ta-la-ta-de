// HÌNH LỚN TRONG CÁC BẢNG (thông tin nhân vật, xem người khác, sảnh chọn nhân vật, bục xếp hạng): mỗi bộ trang phục có năm góc cắt thẳng từ bản thiết kế gốc nên phóng to vẫn nét.
//  assets/olh_<tờ>.webp: năm ô ngang (trước, chéo trước, ngang, chéo sau, sau), mỗi ô 380 × 510, chân ở (190, 490), 3,6 điểm ảnh cho một đơn vị trong game; ba hướng còn lại lật gương; A.m.hl: hệ số chỉnh cỡ người cho đều giữa các bộ. Ngoài bản đồ vẫn dùng tờ nhỏ assets/tiny
import { assets } from './core.js?v=728222';
import { art } from './olart.js?v=728222';
const CW = 380, CH = 510, AX = 190, AY = 490, K = 3.6, GIU = 5, DUNG = new Map();
// vẽ bộ hình A (TyAtlas) quay hướng dir, chân ở (x, y), cỡ sc; trả false khi bộ này không có hình lớn hoặc hình chưa tải xong → nơi gọi vẽ tờ nhỏ như cũ
export function lonVe(ctx, A, dir, x, y, sc, t = performance.now() / 1000) {
  const n = A && A.lon ? 'olh_' + A.lon : ''; if (!n || !(assets.lazyUrl[n] || assets.real(n))) return false;
  const im = art(n); DUNG.delete(n); DUNG.set(n, 1); for (const q of DUNG.keys()) { if (DUNG.size <= GIU) break; DUNG.delete(q); delete assets.img[q]; delete assets._lz[q]; }   // chỉ giữ vài bộ xem gần nhất cho nhẹ máy
  if (!im) return false; const d = dir & 7, lat = d > 4, c = lat ? 8 - d : d, s = sc / K * (A.m && A.m.hl || 1), tho = Math.sin(t * 1.9) * 0.006;
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.translate(x, y); ctx.scale(lat ? -s * (1 - tho * 0.4) : s * (1 - tho * 0.4), s * (1 + tho)); ctx.drawImage(im, c * CW, 0, CW, CH, -AX, -AY, CW, CH); ctx.restore(); return true;
}
