// ============================================================
// ÁO NGHỀ TRÊN ĐƯỜNG BUÔN (bản Online)
//  · Ba bộ áo: Cướp · Thương Nhân · Bảo Tiêu, mỗi bộ đổi bằng 2 điểm Chiến công (Công Sơn · Thủ Sơn), khóa theo người; cởi ra là mất áo, tổng bạc và cấp giáp vẫn giữ
//  · Mỗi bộ ba cấp giáp tính theo tổng bạc làm được bằng nghề đó: 10 triệu lên cấp 2, 100 triệu lên cấp 3, chỉ số thêm 10%, hình dáng đổi hẳn
//    Cướp: bạc bán hàng cướp được · Thương Nhân: bạc lời đi buôn · Bảo Tiêu: giá trị hàng hộ tống tới nơi, tiền diệt cướp
//  · Áo nghề chỉ vào được trận thách đấu (Luận Võ), chỉ số và hình áo vẫn tính như ngoài trời. Mọi hoạt động khác, kể cả đăng kí, đều phải cởi áo trước (camAo) · mặc áo không dùng dịch chuyển được
//  · Mặc áo nghề: đánh quái không được kinh nghiệm · trên tuyến buôn và trong mọi thành luôn ở Khu 6 · Khu 6 không có quái, không mặc áo nghề thì không vào được
//  · Ở Khu 6 ngoài thành: không bấm xem thông tin người khác được, gục thì chỉ hồi sinh tại chỗ bằng Phượng Vũ (hoặc về làng)
//  · Hình áo nghề (assets/tiny/jb_<c|t|b><f|m><1–3>.webp, Gemini vẽ: đứng, đi, ra đòn, ngồi đủ hướng) chỉ hiện ở Khu 6
//  · Phó bản, chiến trường, ải: áo nghề không có tác dụng · Yêu Đế thế giới miễn nhiễm với người mặc áo nghề
// ============================================================
import { bus } from './core.js?v=481053';
import { toast, note } from './ui.js?v=481053';
import { HX } from './olx.js?v=481053';
import { art, cell } from './olart.js?v=481053';
import { save } from './quest.js?v=481053';
import { OL_SAFE } from './oldata.js?v=481053';

export const KHU_B = 6, GIA = 2, MOC = [0, 1e7, 1e8];   // khu của đường buôn · giá đổi một bộ (Chiến công) · tổng bạc để giáp lên cấp 2, cấp 3
// chín bản đồ của tuyến buôn, nhánh rẽ tới Hắc Thị, và mọi khu an toàn
export const TUYEN6 = new Set(['ol_thienkiem', 'ol_vd_sondao', 'ol_bangphong', 'ol_quanhung', 'ol_vanson', 'ol_vanthu', 'ol_truclam', 'ol_lacduong', 'ol_hoangmac', 'ol_haigiac', 'ol_kimlang', 'ol_tm_sondao']);
export const laTuyen = sid => TUYEN6.has(sid) || !!OL_SAFE[sid];   // phòng boss là chỗ riêng, vẫn chọn khu như thường
export const AO = {
  cuop: { n: 'Cướp', c: 'c', col: '#d9a8ff', cap: ['Lục Lâm', 'Đại Đạo', 'Đạo Vương'], ao: ['Áo Lục Lâm', 'Giáp Lang Nha', 'Giáp Hắc Lang Vương'], atk: 0.5, hp: 0, tx: 'sát thương', d: 'Cướp đoàn buôn, bán hàng ở Hắc Thị' },
  thuong: { n: 'Thương Nhân', c: 't', col: '#ffd76a', cap: ['Tiểu Thương', 'Đại Thương', 'Thương Vương'], ao: ['Áo Hành Thương', 'Gấm Thanh Lam', 'Bào Kim Ngọc'], atk: 0, hp: 0.5, tx: 'khí huyết', d: 'Mua ngọc thô, dắt thú về Thương Hội' },
  hiep: { n: 'Bảo Tiêu', c: 'b', col: '#9fd8ff', cap: ['Tiêu Sư', 'Tiêu Đầu', 'Tổng Tiêu Đầu'], ao: ['Áo Tiêu Sư', 'Giáp Ngân Lân', 'Giáp Kim Sư'], atk: 0.3, hp: 0.3, tx: 'khí huyết và sát thương', d: 'Hộ tống đoàn buôn, diệt cướp' },
};
export const VK = Object.keys(AO);
const G = () => globalThis.__tldGame, NAM = { tadiem: 1, covandao: 1 };
// điểm nghề kiểu cũ (60, 240 điểm) đổi sang tổng bạc: ai đang ở cấp giáp nào giữ nguyên cấp đó
const doiCu = d => Math.round(d <= 60 ? d * 1e7 / 60 : 1e7 + (d - 60) * 5e5);
const buon = o => { const b = (o && o.buon) || null; if (b && !b.m18) { b.m18 = 1; const d = b.diem || (b.diem = {}); for (const v of VK) d[v] = doiCu(+d[v] || 0); } return b; };
export const tongNghe = (o, v) => ((buon(o) || {}).diem || {})[v] || 0;
export const TONG = { cuop: 'bạc cướp được', thuong: 'bạc lời đi buôn', hiep: 'bạc hàng hộ tống' };
export const gonBac = v => { const f = (x, d) => x.toLocaleString('vi-VN', { maximumFractionDigits: d }); return v >= 1e9 ? `${f(Math.floor(v / 1e7) / 100, 2)} tỷ` : v >= 1e6 ? `${f(Math.floor(v / 1e5) / 10, 1)} triệu` : f(Math.floor(v), 0); };
export const vaiCua = o => { const b = buon(o); return b && AO[b.vai] && b.ao && b.ao[b.vai] ? b.vai : ''; };
export const capAo = (o, v) => { const d = tongNghe(o, v); return d >= MOC[2] ? 3 : d >= MOC[1] ? 2 : 1; };
const dau = g => !!(g && g._inst && g._inst.kind === 'duel'), trong = g => !!(g && ((g._inst && !dau(g)) || g._dg || g._kiep));   // dau: đang thách đấu
export const chiSo = (v, cap) => ({ atk: AO[v].atk ? AO[v].atk + 0.1 * (cap - 1) : 0, hp: AO[v].hp ? AO[v].hp + 0.1 * (cap - 1) : 0 });
export const noiCS = (v, cap) => { const q = chiSo(v, cap), a = Math.round(q.atk * 100), h = Math.round(q.hp * 100); return a && h ? `+${h}% khí huyết, +${a}% sát thương` : a ? `+${a}% sát thương` : `+${h}% khí huyết`; };
// chỉ số áo nghề của chính mình (online.js olStats nhân vào sau cùng)
globalThis.__olNgheCS = o => { const g = G(); if (!g || !g.state || !g.state.ol || g.state.ol.buon !== o.buon || trong(g)) return null; const v = vaiCua(o); return v ? chiSo(v, capAo(o, v)) : null; };
globalThis.__olNgheExp = o => vaiCua(o) ? 0 : 1;   // đang mặc áo nghề thì đánh quái không có kinh nghiệm
// ở Khu 6 của tuyến buôn
export const o6 = game => !!game && !!game.scene && !!game.state && !!game.state.ol && (game.state.ol.khu || 1) === KHU_B && laTuyen(game.scene.id) && !trong(game);
globalThis.__olKhu6 = o6;
globalThis.__olKhu6N = game => o6(game) && !OL_SAFE[game.scene.id];   // Khu 6 ngoài thành
// mã hình áo nghề: j|<nghề><nam nữ><cấp>
export const maAo = (v, cls, cap) => `j|${AO[v].c}${NAM[cls] ? 'm' : 'f'}${cap}`;
globalThis.__olNgheOf = st => { const g = G(); if (!g || !g.state || g.state !== st && g.state.ol !== (st && st.ol) || !(o6(g) || dau(g))) return ''; const v = vaiCua(st.ol); return v ? maAo(v, st.ol.cls, capAo(st.ol, v)) : ''; };
// người máy mặc áo nghề: bản sao hồ sơ với hình khác, giữ nguyên hồ sơ gốc trong bộ đệm
export const mayAo = (h, v, cap) => ({ ...h, of: maAo(v, h.cls, cap || (h.lv >= 70 ? 3 : h.lv >= 40 ? 2 : 1)), wl: 0, nghe: v, sa: 0 });

// ---------- KHU ----------
// bước sang bản đồ sid: đang mặc áo nghề mà bản đồ nằm trên tuyến thì vào thẳng Khu 6
globalThis.__olKhuBuon = (o, sid) => vaiCua(o) && laTuyen(sid) ? KHU_B : 0;
// đang mặc áo nghề thì không đăng kí, không tham gia hoạt động nào được: trả true và nói rõ vì sao
export function camAo(game, im) { const o = game && game.state && game.state.ol, v = o ? vaiCua(o) : ''; if (!v) return false; if (!im) toast(`Đang mặc áo ${AO[v].n}: cởi áo nghề ra mới đăng kí và tham gia hoạt động được. Chỉ thách đấu là không phải cởi.`, false); return true; }
globalThis.__olCamAo = camAo;
// không được sang khu k thì trả câu nói rõ vì sao
globalThis.__olKhuCam = (game, k) => { const o = game.state.ol, sid = game.scene.id, v = vaiCua(o); if (!laTuyen(sid)) return ''; if (v && k !== KHU_B) return `Đang mặc áo ${AO[v].n}: trên đường buôn chỉ đi ở Khu 6. Cởi áo nghề rồi mới đổi khu.`; return !v && k === KHU_B ? 'Khu 6 là khu của đường buôn: phải mặc áo Cướp, Thương Nhân hoặc Bảo Tiêu mới vào được.' : ''; };
let T0 = 0, SIG = '';
HX.tick.push(game => {
  const n = performance.now(); if (n - T0 < 500) return; T0 = n; const o = game.state && game.state.ol; if (!o || !game.scene || game.scene.loading || !game.player) return;
  const v = vaiCua(o), sig = trong(game) ? '' : v + capAo(o, v || 'cuop'); if (sig !== SIG) { SIG = sig; if (globalThis.__olRefresh) globalThis.__olRefresh(); }   // vào ra phó bản, thay áo, giáp lên cấp: tính lại chỉ số
  if (trong(game) || !laTuyen(game.scene.id)) return; const k = o.khu || 1;
  if (v && k !== KHU_B && globalThis.__olEpKhu) globalThis.__olEpKhu(game, KHU_B); else if (!v && k === KHU_B && globalThis.__olEpKhu) globalThis.__olEpKhu(game, 1);
});

// ---------- BIỂU TƯỢNG ----------
export const aoIc = (ctx, v, cap, x, y, s) => { const im = art('olu_ao_ic'); if (!im) return cell(ctx, 'olu_buon', 4, 3, { thuong: 3, cuop: 4, hiep: 5 }[v], x + s / 2, y + s / 2, s); const w = im.width / 3; ctx.save(); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, { cuop: 0, thuong: 1, hiep: 2 }[v] * w, (cap - 1) * w, w, w, x, y, s, s); ctx.restore(); };

// ---------- TỔNG BẠC LÀM ĐƯỢC BẰNG NGHỀ ----------
export function congNghe(o, v, n) {
  const c = capAo(o, v), b = buon(o); b.diem = b.diem || {}; b.diem[v] = (b.diem[v] || 0) + n; const d = capAo(o, v); if (d <= c) return;
  note(`${AO[v].ao[d - 1]}: giáp lên cấp ${d}, ${noiCS(v, d)}`, [255, 215, 120]); toast(`Giáp ${AO[v].n} lên cấp ${d}! ${AO[v].cap[d - 1]}`, true); bus.emit('sfx', 'len_cap'); bus.emit('ol_giap', { v, d }); SIG = ''; const g = G(); if (g) save(g.state);
}
globalThis.__olNghe = { AO, MOC, vaiCua, capAo, chiSo, maAo, laTuyen, o6 };
