// LINH THÚ (nở ngẫu nhiên từ trứng, thăng cấp, theo chủ đánh địch) và bộ tải các tờ khung hình lớn. Tọa kỵ ở olthu.js.
// Linh thú lấy từ các linh vật trong truyện: năm Diễm quỷ, Thanh Nhi hóa cú, Thanh Nga, Ma Xà, Thiên Kình, Thanh Giao, Hỏa Long Lân, Phượng Hoàng, Nguyên Linh.
import { KIN } from './hk.js?v=728222';
import { assets, bitmap, lay } from './core.js?v=728222';
import './data.js?v=728222';
import './combat.js?v=728222';
import { FONT } from './ui.js?v=728222';
import './quest.js?v=728222';
import { Atlas } from './sprites.js?v=728222';

const INK = '#f3e9d2';
const rgb = (c, a = 1) => `rgba(${c.join(',')},${a})`;
function text(ctx, s, x, y, sz = 16, col = INK, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 4; ctx.fillText(s, x, y, o.max); ctx.shadowBlur = 0; ctx.textAlign = 'left'; }

// ================== TỜ KHUNG HÌNH TẢI KHI CẦN: tọa kỵ và người cưỡi (assets/mounts) · linh thú (assets/pets) · trang phục (assets/tiny) ==================
const LZV = new URL(import.meta.url).searchParams.get('v') || '0';   // bảng khung đi theo phiên bản game; mỗi tờ ảnh đi theo mã băm của chính nó (hv, công cụ đăng ghi) nên ảnh mới hiện ngay, ảnh cũ khỏi tải lại
const LZ = { mounts: { at: {}, meta: null, p: null }, pets: { at: {}, meta: null, p: null }, tiny: { at: {}, meta: null, p: null } };
const thuLai = (L, k, f) => { const q = L.loi || (L.loi = {}), i = q[k] = (q[k] || 0) + 1; setTimeout(f, Math.min(30000, 1200 * 2 ** (i - 1))); };   // mạng chập chờn: tải lại, giãn dần, không bỏ luôn
function lazyAtlas(dir, n) {
  const L = LZ[dir]; if (L.at[n]) return L.at[n] === 1 ? null : L.at[n];
  if (!L.meta) { if (!L.p) L.p = lay('assets/' + dir + '/meta.json?v=' + LZV).then(r => r.json()).then(j => { L.meta = j; }).catch(() => thuLai(L, '*', () => { L.p = null; })); return null; }
  const m = L.meta[n]; if (!m) { L.at[n] = 1; return null; }
  L.at[n] = 1; const u = 'assets/' + dir + '/' + n + (m.av ? '.avif' : '.webp') + '?v=' + (m.hv || 'n' + LZV), plain = () => assets.loadImage('__' + dir + n, u).then(im => { delete assets.img['__' + dir + n]; L.at[n] = new Atlas(im, m); }, () => thuLai(L, n, () => { if (L.at[n] === 1) delete L.at[n]; }));
  bitmap(u).then(b => { L.at[n] = new Atlas(b, m); }, plain);
  return null;
}
const mountAtlas = n => lazyAtlas('mounts', n), petAtlas = n => lazyAtlas('pets', n), tinyAtlas = n => lazyAtlas('tiny', n);
function dropMount(n) { const A = LZ.mounts.at[n]; if (A === 1) return false; if (A && A.img && A.img.close) { const im = A.img; setTimeout(() => { try { im.close(); } catch (e) {} }, 1500); } delete LZ.mounts.at[n]; return true; }   // trả bộ nhớ tờ lâu không dùng
KIN.__mountAtlas = mountAtlas;

// ================== LINH THÚ ==================
export const PET_Q = [
  { name: 'Phàm', col: [207, 200, 184], k: 1 }, { name: 'Linh', col: [127, 224, 138], k: 1.3 }, { name: 'Huyền', col: [143, 180, 255], k: 1.7 },
  { name: 'Địa', col: [212, 155, 255], k: 2.2 }, { name: 'Thiên', col: [255, 179, 71], k: 3 },
];
// el: hiệu ứng đòn · st: trạng thái gây ra · stat: chỉ số cộng cho chủ nhân (tối đa ở cấp 30)
export const PETS = [
  { id: 'hongnhi', name: 'Diễm Quỷ Hồng Nhi', q: 0, stat: { atk: 0.03 }, el: 'kientamma', st: 'cham', d: 'Chị cả trong năm Diễm quỷ (chương 66). Nghịch ngợm, quỷ khí làm chậm địch.' },
  { id: 'hoangnhi', name: 'Diễm Quỷ Hoàng Nhi', q: 0, stat: { hp: 0.04 }, el: 'g_doc', st: 'doc', d: 'Diễm quỷ áo lục vàng, âm khí ngấm như độc.', heal: 0.01 },
  { id: 'lamnhi', name: 'Diễm Quỷ Lam Nhi', q: 1, stat: { qi: 20 }, el: 'g_ice', st: 'cham', d: 'Diễm quỷ áo lam, hàn khí âm phủ, hồi chân khí cho chủ.' },
  { id: 'tunhi', name: 'Diễm Quỷ Tử Nhi', q: 1, stat: { atk: 0.05 }, el: 'g_tim', st: 'choang', stp: 0.12, d: 'Diễm quỷ áo tím, chị cả quyến rũ: mê hoặc khiến địch khựng lại.' },
  { id: 'thanhnga', name: 'Thanh Nga', q: 1, stat: { def: 0.03 }, el: 'g_doc', st: 'doc', d: 'Ngài xanh của Thanh Nga Nhiếp Thân Công (Hỉ Tam Muội, chương 137): rắc phấn độc hút chân khí.' },
  { id: 'thanhnhi', name: 'Thanh Nhi · Cú Tuyết', q: 2, stat: { spd: 0.05, qi: 15 }, el: 'bachquy', st: 'cham', d: 'Thanh Nhi hóa cú tuyết đi do thám (chương 66, 125). Quỷ Hoặc Mê Tâm làm địch chậm, hạ địch đôi khi thêm nguyên điểm.', luck: 0.12 },
  { id: 'maxa', name: 'Linh Tiên Ma Xà', q: 2, stat: { atk: 0.06 }, el: 'xaanh', st: 'doc', d: 'Ma xà của Ô Linh Tiên (Xà Ảnh, Vạn Xà Phệ Tâm). Cắn trúng gieo độc.' },
  { id: 'thienkinh', name: 'Thiên Kình Linh', q: 2, stat: { def: 0.06 }, el: 'c_thienkinh', d: 'Linh hồn cá voi của Thiên Kình Bá Quyền (Thượng Quan Dao, chương 145). Định kỳ dựng sóng chắn cho chủ.', shield: true },
  { id: 'thanhgiao', name: 'Thanh Giao', q: 3, stat: { hp: 0.06, atk: 0.03 }, el: 'g_rong', st: 'cham', d: 'Giao long xanh của Thanh Giao Quyền (Diệp Cô Thôn): cuộn nước đánh chậm địch.' },
  { id: 'hoalonglan', name: 'Hỏa Long Lân', q: 3, stat: { atk: 0.08 }, el: 'g_fire', st: 'bong', d: 'Hỏa Long Lân của Long Tiểu Thiên thu nhỏ: lửa rồng thiêu đốt.' },
  { id: 'phuonghoang', name: 'Dục Hỏa Phượng Hoàng', q: 4, stat: { atk: 0.06, hp: 0.06 }, el: 'phuonghoang', st: 'bong', d: 'Phượng hoàng lửa hồng của Ma Thai Dục Tiên Thể (Dục Hồng Nhan, chương 51). Lửa niết bàn hồi máu cho chủ.', heal: 0.015 },
  { id: 'nguyenlinh', name: 'Hoa Gian Nguyên Linh', q: 4, stat: { atk: 0.08, qi: 30 }, el: 'hgkc2', st: 'pha', d: 'Kiếm Sinh Nguyên Linh của Hoa Gian Kiếm Chỉ LV5: linh thể hồng phấn tự công kích, phá hộ thể địch.' },
];
const PB = Object.fromEntries(PETS.map((p, i) => [p.id, { ...p, i }]));
// linh thú chỉ có ở bản Online (không vào trứng của bản cốt truyện)
export function addPet(p) { if (!PB[p.id]) PB[p.id] = { q: 1, stat: {}, ...p }; }
// trứng: tỉ lệ (%) ra từng độ hiếm
export const EGGS = [
  { name: 'Phàm Thú Noãn', cost: 6, odds: [60, 30, 8, 2, 0] },
  { name: 'Linh Thú Noãn', cost: 18, odds: [20, 45, 25, 8, 2] },
  { name: 'Huyền Thú Noãn', cost: 45, odds: [0, 25, 45, 22, 8] },
  { name: 'Thiên Thú Noãn', cost: 110, odds: [0, 0, 35, 40, 25] },
];

// ---------- vẽ ----------
const petCell = i => { const im = assets.img.pets; if (!im) return null; const c = im.width / 4; return [im, (i % 4) * c, Math.floor(i / 4) * c, c]; };
function drawPet(ctx, a) {   // máy kia có linh thú mà bản đang mở chưa biết thì bỏ qua
  const P = PB[a.pet.id]; if (!P) return; const c = petCell(P.i); let top = 0; const s = a.sz || 64 + 6 * P.q + a.pet.lv * 0.6, bob = Math.abs(Math.sin(a.hop)) * 8, lg = a.lunge > 0 ? a.face * 16 : 0;
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(a.x, a.y, s * 0.32, s * 0.1, 0, 0, 7); ctx.fill();
  if (!a.col && P.q >= 3) { ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(a.x, a.y - s * 0.4, 2, a.x, a.y - s * 0.4, s * 0.6); g.addColorStop(0, rgb(PET_Q[P.q].col, 0.35)); g.addColorStop(1, rgb(PET_Q[P.q].col, 0)); ctx.fillStyle = g; ctx.fillRect(a.x - s, a.y - s * 1.2, s * 2, s * 1.4); ctx.globalCompositeOperation = 'source-over'; }
  // model linh thú 8 hướng (assets/pets, tải khi cần); chưa có thì dùng ảnh tĩnh cũ
  const PA = (P.q < 4 || a.sz) && petAtlas('pe_' + P.id);
  if (PA) { const d = a.dir || 0, v = [[0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7], [1, 0], [0.7, 0.7]][d], lk = a.lunge > 0 ? 16 : 0, fly = P.id === 'thanhnga' || P.id === 'thanhnhi' || P.id === 'thienkinh' || P.id === 'phuonghoang' || P.id === 'nguyenlinh' || P.id === 'lyngu' ? Math.sin(a.t * 3) * 5 - 8 : 0, toc = PA.m.toc || 1, hit = a.lunge > 0 && PA.m.anims.attack ? 'attack' : PA.m.anims.idle && !fly && !(a.movT > 0) ? 'idle' : 'walk';   // toc: tờ tám khung chạy nhanh hơn tờ bốn khung cho kịp nhịp top = 1.25 * s * (PA.m.tk || 1) - fly;
    PA.draw(ctx, hit, d, hit === 'attack' ? 3 : a.movT > 0 ? a.hop * toc : fly ? a.t * 6 : 0, a.x + v[0] * lk, a.y + v[1] * lk * 0.5 + fly, s * 1.25 / (PA.m.h * (PA.m.res || 1))); }
  else if (c) { ctx.translate(a.x + lg, a.y - bob); if (a.face < 0) ctx.scale(-1, 1); ctx.drawImage(c[0], c[1], c[2], c[3], c[3], -s / 2, -s * 0.92, s, s); }
  else { ctx.fillStyle = rgb(PET_Q[P.q].col); ctx.beginPath(); ctx.arc(a.x, a.y - 20 - bob, 16, 0, 7); ctx.fill(); }
  ctx.restore();
  if (!a.noName) text(ctx, `${P.name} Lv${a.pet.lv}`, a.x, a.y - (a.sz ? Math.max(top, s) + 6 : s + 2), 11, rgb(a.col || PET_Q[P.q].col), { align: 'center', bold: true });
}
// tờ trang phục lâu không ai mặc: thay bằng ảnh rỗng rồi trả bộ nhớ (mỗi bộ chừng 30 MB khi giải mã)
function dropTiny(n) { const A = LZ.tiny.at[n]; if (!A || A === 1) return; const im = A.img; A.img = document.createElement('canvas'); A.img.width = A.img.height = 1; if (im && im.close) setTimeout(() => { try { im.close(); } catch (e) {} }, 1500); delete LZ.tiny.at[n]; }
export { drawPet, mountAtlas, tinyAtlas, dropMount, dropTiny };
