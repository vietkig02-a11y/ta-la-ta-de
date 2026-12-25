// ============================================================
// DỮ LIỆU NGHỀ ẨN · THẾ LỰC · VẬT PHẨM CHẾ TÁC (bản Online)
//  · Nghề ẩn (từ cấp 50): Luyện Đan Sư, Trận Sư, Phù Sư — mỗi nghề 1 chiêu đánh (ngang chiêu 5, 9 mục tiêu), 1 chiêu cường hóa chỉ số thuần túy, 1 bị động ở ô riêng
//  · Thế lực (từ cấp 60): Chấp Pháp Nhân, Thiên Đình, Địa Phủ, Thần Tài, Giang Hồ — mỗi thế lực 3 chiêu đánh (ô 4 · 5 · 7) và 1 chiêu phò trợ (ô 3 hoặc 6) rất lâu, hồi cũng rất lâu
//  · Chiêu ngoài chỉ dùng được khi đặt vào ô của bộ chiêu chính: được cái này thì mất cái kia
//  · Đan dược, trận bàn, linh phù: 5 phẩm (Phàm · Linh · Huyền · Địa · Thiên) × 4 giai (Hạ · Trung · Thượng · Cực)
// ============================================================
export const NG_LV = 50, TL_LV = 60, XK_MAX = 10;   // cấp mở nghề ẩn · thế lực · cấp chiêu tối đa

// ---------- NGUYÊN LIỆU (o.ngm) ----------
export const NG_MATS = {
  anlenh: { name: 'Ẩn Môn Lệnh', ic: 0, col: [190, 235, 215], desc: 'Lệnh bài mở cổng ẩn môn. Rơi ở hoạt động lớn: Yêu Đế thế giới, Khiêu chiến thần minh, Tâm ma đại chiến, Đăng Tiên Lộ, phó bản tổ đội, bang chiến.' },
  thelenh: { name: 'Thế Lực Lệnh', ic: 1, col: [255, 210, 130], desc: 'Sắc lệnh của các thế lực. Rơi ở hoạt động lớn, nộp để gia nhập thế lực.' },
  linhthao: { name: 'Thiên Niên Linh Thảo', ic: 2, col: [150, 235, 130], desc: 'Cỏ thiêng nghìn năm để luyện đan. Quái tinh anh từ cấp 50, vườn thuốc Đan Hà Cốc và hoạt động lớn.' },
  tranthach: { name: 'Trận Văn Thạch', ic: 3, col: [110, 225, 230], desc: 'Đá khắc sẵn trận văn để chế trận bàn. Quái tinh anh từ cấp 50, đài trận Vạn Trận Tông và hoạt động lớn.' },
  phumac: { name: 'Chu Sa Linh Mặc', ic: 4, col: [255, 110, 80], desc: 'Mực chu sa thấm linh khí để vẽ phù. Quái tinh anh từ cấp 50, ao mực Phù Hoa Cảnh và hoạt động lớn.' },
  tantrang: { name: 'Bí Tịch Tàn Trang', ic: 5, col: [255, 226, 150], desc: 'Trang bí tịch rách, dùng tham ngộ Ngũ Hành Công Pháp trong bảng Ngũ hành. Chỉ có ở hoạt động lớn.' },
  tamngo: { name: 'Tâm Ngộ', ic: 6, col: [170, 190, 255], desc: 'Giọt gương trong lòng, có được sau khi thắng tâm ma. Dùng đột phá bình cảnh của Chu Thiên Tâm Pháp.' },
  nguyenchau: { name: 'Ngũ Hành Nguyên Châu', ic: 7, col: [230, 200, 255], desc: 'Châu chứa năm luồng nguyên khí. Mở ra nhận 600 Chân Nguyên cho Chu Thiên Tâm Pháp.' },
  tinhhach: { name: 'Thần Minh Tinh Hạch', ic: 14, col: [130, 180, 255], desc: 'Hạch sao của thần minh, chỉ rơi khi thắng Khiêu chiến thần minh. Cần để chế vật phẩm Địa phẩm, Thiên phẩm.' },
  huyetlien: { name: 'Tà Thần Huyết Liên', ic: 15, col: [255, 90, 110], desc: 'Cánh sen máu của tà thần, rất hiếm, chỉ rơi ở độ khó cao của Khiêu chiến thần minh. Đổi được pháp bảo, bí tịch ở sứ giả.' },
  nguyenkhi: { name: 'Thiên Địa Nguyên Khí', ic: 10, sh: 'olu_nh', col: [170, 220, 255], desc: 'Khí thuở khai thiên nhốt trong bình lưu ly, dùng tham ngộ Ngũ Hành Công Pháp. Chỉ có ở hoạt động lớn nhất: Đại Chiến Liên Server, Công Sơn · Thủ Sơn, Chiếm Linh Mạch, Yêu Đế thế giới, Khiêu chiến thần minh, bang chiến.' },
  tinhphach: { name: 'Ngũ Hành Tinh Phách', ic: 11, sh: 'olu_nh', col: [255, 214, 130], desc: 'Tinh thể kết từ đủ năm hành, dùng nâng công pháp ngũ hành và chiêu cấp 100. Hoạt động lớn nhất mới rơi, thắng trận được nhiều hơn.' },
  hondon: { name: 'Hỗn Độn Châu', ic: 12, sh: 'olu_nh', col: [170, 150, 255], desc: 'Ngọc đen giữ một mảnh trời sao lúc chưa phân trời đất. Rất hiếm: đứng đầu Đại Chiến Liên Server, thắng Công Sơn, hạ Yêu Đế. Dùng lĩnh ngộ Ngũ Hành Quy Nguyên ở cấp 100.' },
};
export const NG_MATK = Object.keys(NG_MATS);

// ---------- PHẨM · GIAI ----------
export const PHAM = [null, { name: 'Phàm phẩm', short: 'Phàm', col: [205, 200, 190], ng: 1, lv: 50, cost: 20000, mat: 2, p: 0.9 }, { name: 'Linh phẩm', short: 'Linh', col: [130, 225, 120], ng: 4, lv: 55, cost: 60000, mat: 3, p: 0.82 },
  { name: 'Huyền phẩm', short: 'Huyền', col: [110, 180, 255], ng: 9, lv: 65, cost: 150000, mat: 5, p: 0.72 }, { name: 'Địa phẩm', short: 'Địa', col: [205, 130, 255], ng: 16, lv: 75, cost: 350000, mat: 8, p: 0.6, hach: 1 }, { name: 'Thiên phẩm', short: 'Thiên', col: [255, 205, 90], ng: 24, lv: 85, cost: 800000, mat: 12, p: 0.48, hach: 2 }];
export const GIAI = [null, { name: 'Hạ giai', short: 'Hạ', k: 1, col: '#cfc6b4' }, { name: 'Trung giai', short: 'Trung', k: 1.15, col: '#9fe68a' }, { name: 'Thượng giai', short: 'Thượng', k: 1.32, col: '#9fd0ff' }, { name: 'Cực giai', short: 'Cực', k: 1.55, col: '#ffd76a' }];
const pc = v => `${(Math.round(v * 1000) / 10).toLocaleString('vi-VN')}%`, so = v => Math.round(v).toLocaleString('vi-VN');
// ---------- MÓN CHẾ TÁC: v = trị số theo 5 phẩm (nhân thêm hệ số giai) ----------
export const DAN_T = 1800, TRAN_T = 60, TRAN_CD = 180, PHU_CD = 45, DAN_MAX = 3;   // đan lực 30 phút · trận bàn tồn tại 60 giây, mỗi 3 phút đặt được một · linh phù hồi 45 giây · tối đa 3 đan lực cùng lúc
export const MON = {
  // luyện đan sư: mỗi loại một đan lực, loại mạnh hơn thay loại yếu hơn, tối đa 3 loại cùng lúc
  cong: { ng: 'dan', name: 'Cường Công Đan', sh: ['olu_ngvat', 4, 4, 8], v: [0.03, 0.045, 0.06, 0.08, 0.1], tx: v => `Công lực +${pc(v)}`, bon: v => ({ atk: v }) },
  thu: { ng: 'dan', name: 'Kim Cương Đan', sh: ['olu_ngvat', 4, 4, 9], v: [0.05, 0.075, 0.1, 0.13, 0.17], tx: v => `Phòng thủ +${pc(v)}`, bon: v => ({ defp: v }) },
  mau: { ng: 'dan', name: 'Tăng Nguyên Đan', sh: ['olu_ngvat', 4, 4, 10], v: [0.04, 0.06, 0.08, 0.105, 0.135], tx: v => `Khí huyết tối đa +${pc(v)}`, bon: v => ({ hp: v }) },
  khi: { ng: 'dan', name: 'Ngưng Khí Đan', sh: ['olu_ngvat', 4, 4, 11], v: [0.08, 0.12, 0.16, 0.21, 0.27], tx: v => `Chân khí tối đa +${pc(v)}, mỗi 5 giây hồi ${pc(v * 0.12)} chân khí đã mất`, bon: v => ({ mpp: v, lostM: v * 0.12 }) },
  exp: { ng: 'dan', name: 'Ngộ Đạo Đan', sh: ['olu_ngvat', 4, 4, 12], v: [0.05, 0.08, 0.11, 0.15, 0.2], tx: v => `Kinh nghiệm +${pc(v)}`, exp: 1 },
  tn: { ng: 'dan', name: 'Thông Linh Đan', sh: ['olu_ngvat', 4, 4, 13], v: [10, 16, 24, 34, 46], tx: v => `Tiềm năng chủ đạo +${so(v)}, thể chất +${so(v * 0.5)}`, attr: 1 },
  // trận sư: đặt trận dưới chân, ai trong tổ đội đứng trong trận cũng được hưởng
  t_cong: { ng: 'tran', name: 'Phá Quân Trận Bàn', sh: ['olu_ngpham', 4, 3, 0], art: 0, col: [255, 90, 80], v: [0.04, 0.06, 0.08, 0.1, 0.13], tx: v => `Trong trận: sát thương +${pc(v)}` },
  t_thu: { ng: 'tran', name: 'Kim Cang Trận Bàn', sh: ['olu_ngpham', 4, 3, 1], art: 1, col: [255, 200, 110], v: [0.04, 0.06, 0.08, 0.1, 0.13], tx: v => `Trong trận: sát thương phải nhận −${pc(v)}` },
  t_hoi: { ng: 'tran', name: 'Hồi Xuân Trận Bàn', sh: ['olu_ngpham', 4, 3, 2], art: 2, col: [130, 240, 150], v: [0.004, 0.006, 0.008, 0.01, 0.013], tx: v => `Trong trận: mỗi 2 giây hồi ${pc(v)} khí huyết tối đa` },
  t_sat: { ng: 'tran', name: 'Tru Tiên Trận Bàn', sh: ['olu_ngpham', 4, 3, 3], art: 3, col: [205, 80, 200], v: [0.3, 0.42, 0.56, 0.72, 0.92], tx: v => `Mỗi 2 giây đánh 6 kẻ địch trong trận, ${pc(v)} công lực` },
  t_linh: { ng: 'tran', name: 'Tụ Linh Trận Bàn', sh: ['olu_ngpham', 4, 3, 4], art: 4, col: [140, 210, 255], v: [0.1, 0.14, 0.18, 0.23, 0.3], tx: v => `Trong trận: kinh nghiệm +${pc(v)}, hồi chân khí gấp đôi`, exp: 1 },
  // phù sư: dùng ngay, mỗi loại hồi 45 giây
  p_hoa: { ng: 'phu', name: 'Hỏa Long Linh Phù', sh: ['olu_ngpham', 4, 3, 5], cd: 45, v: [1.5, 1.9, 2.4, 3, 3.7], tx: v => `Hỏa long thiêu 9 kẻ địch quanh người, ${pc(v)} công lực` },
  p_ho: { ng: 'phu', name: 'Kim Chung Linh Phù', sh: ['olu_ngpham', 4, 3, 6], cd: 60, v: [0.06, 0.08, 0.1, 0.13, 0.16], tx: v => `Kim chung chặn sát thương bằng ${pc(v)} khí huyết tối đa trong 12 giây` },
  p_than: { ng: 'phu', name: 'Thần Hành Linh Phù', sh: ['olu_ngpham', 4, 3, 7], cd: 60, v: [0.14, 0.18, 0.22, 0.27, 0.33], tx: v => `Tốc chạy +${pc(v)} trong 30 giây` },
  p_hoi: { ng: 'phu', name: 'Hồi Xuân Linh Phù', sh: ['olu_ngpham', 4, 3, 8], cd: 120, v: [0.12, 0.15, 0.19, 0.24, 0.3], tx: v => `Hồi ngay ${pc(v)} khí huyết tối đa` },
  p_pha: { ng: 'phu', name: 'Phá Tà Linh Phù', sh: ['olu_ngpham', 4, 3, 9], cd: 90, v: [0.06, 0.09, 0.12, 0.16, 0.2], tx: v => `Sát thương lên boss, tinh anh +${pc(v)} trong 60 giây` },
};
export const monV = (id, p, g) => MON[id].v[p - 1] * GIAI[g].k;
export const monKey = (id, p, g) => `${id}:${p}:${g}`;
export const monOf = key => { const [id, p, g] = key.split(':'); return MON[id] ? { id, p: +p, g: +g, M: MON[id], P: PHAM[+p], G: GIAI[+g] } : null; };
export const monName = q => `${q.M.name} ${q.P.short} · ${q.G.short}`;
export const RA = { dan: 2, tran: 1, phu: 3 };   // số lượng ra mỗi mẻ

// ---------- CHIÊU ----------
// ô 4 (chỉ số 3) · ô 5 (4) · ô 7 (6): hệ số, chân khí, hồi chiêu, nhịp trúng đòn đúng bằng chiêu cùng ô của các hệ
const S4 = { m: 4, k: 2.4, up: 0.12, mp: 20, cd: 8, hitT: 0.55 }, S5 = { m: 5, k: 2.6, up: 0.12, mp: 22, cd: 9, hitT: 0.6 }, S7 = { m: 5, k: 3.5, up: 0.12, mp: 38, cd: 15, hitT: 0.7 };
const hit = (name, B, art, ic, desc, tr) => ({ name, t: 'hit', ext: 1, lv: 1, oart: true, fxs: 168, art: 'x16_' + art, xi: art, ic, desc, tr: tr || {}, ...B });
const buf = (name, art, ic, desc, o) => ({ name, t: 'buff', ext: 1, lv: 1, oart: true, fxs: 170, art: 'x16_' + art, xi: art, ic, desc, mp: 30, ...o });
// tr (nét riêng của chiêu): boss: thêm sát thương lên boss, tinh anh · hi/lo: [ngưỡng máu, thêm] · sure: không né được · alone: chỉ trúng một mục tiêu · many: thêm mỗi mục tiêu phụ
//   · gam: [thấp, cao] sát thương ngẫu nhiên · crit/pen: cộng tỉ lệ cho riêng chiêu này · guard: [giảm sát thương nhận, giây] · purge: gỡ hộ thể người chơi · kcd: mỗi mạng hạ giảm hồi chiêu · bac: bạc rơi thêm khi hạ bằng chiêu này · giau: theo số bạc đang có
// Lên người chơi: phần thêm của nét riêng chỉ còn một nửa
export const NGHE = {
  dan: { name: 'Luyện Đan Sư', sect: 'Đan Hà Cốc', map: 'ol_danha', em: 0, col: [255, 150, 90], npc: 'ng_dan', who: 'Xích Hà Đan Tôn', mat: 'linhthao', desc: 'Luyện đan dược tăng công, thủ, khí huyết, chân khí, kinh nghiệm, tiềm năng trong 30 phút.',
    sk: [hit('Đan Hỏa Phần Thiên', { ...S5, m: 9, mp: 30, cd: 10 }, 'ng_dan1', ['olu_ngsk', 3, 3, 0], 'Lò đan mở nắp trên đầu quái, đan hỏa trút xuống. Mạnh ngang chiêu 5, đánh 9 mục tiêu.'),
      buf('Bách Thảo Linh Khí', 'ng_dan2', ['olu_ngsk', 3, 3, 1], 'Linh khí trăm loài cỏ thấm vào kinh mạch, tăng khí huyết tối đa.', { cd: 30, dur: 15, b: { hpP: [0.1, 0.011] } })],
    pas: { name: 'Đan Tâm Thông Linh', ic: ['olu_ngsk', 3, 3, 2], desc: 'Tim như lò đan: thuốc hồi phục mạnh hơn, đan lực kéo dài hơn.', b: { pot: 0.02, danT: 0.04 } } },
  tran: { name: 'Trận Sư', sect: 'Vạn Trận Tông', map: 'ol_vantran', em: 1, col: [100, 220, 230], npc: 'ng_tran', who: 'Tinh Bàn Trận Chủ', mat: 'tranthach', desc: 'Chế trận bàn đặt xuống đất: tăng sát thương, giảm sát thương nhận, hồi máu, sát trận, tụ linh.',
    sk: [hit('Cửu Cung Sát Trận', { ...S5, m: 9, mp: 30, cd: 10 }, 'ng_tran1', ['olu_ngsk', 3, 3, 3], 'Cửu cung sáng dưới chân quái, chín cột trận quang lần lượt vọt lên. Mạnh ngang chiêu 5, đánh 9 mục tiêu.'),
      buf('Huyền Vũ Hộ Trận', 'ng_tran2', ['olu_ngsk', 3, 3, 4], 'Mai rùa ánh sáng khép quanh thân, tăng phòng thủ.', { cd: 30, dur: 15, b: { def: [0.24, 0.022] } })],
    pas: { name: 'Trận Tâm Bất Động', ic: ['olu_ngsk', 3, 3, 5], desc: 'Tâm vững như trận nhãn: giảm sát thương nhận, trận bàn tồn tại lâu hơn.', b: { red: 0.003, tranT: 0.05 } } },
  phu: { name: 'Phù Sư', sect: 'Phù Hoa Cảnh', map: 'ol_phuhoa', em: 2, col: [255, 110, 90], npc: 'ng_phu', who: 'Mặc Hoa Phù Sĩ', mat: 'phumac', desc: 'Vẽ linh phù dùng ngay: hỏa long, kim chung, thần hành, hồi xuân, phá tà.',
    sk: [hit('Vạn Phù Tru Tà', { ...S5, m: 9, mp: 30, cd: 10 }, 'ng_phu1', ['olu_ngsk', 3, 3, 6], 'Hàng chục lá phù vây kín mục tiêu rồi cùng nổ tung. Mạnh ngang chiêu 5, đánh 9 mục tiêu.'),
      buf('Thần Lực Linh Phù', 'ng_phu2', ['olu_ngsk', 3, 3, 7], 'Ba đạo thần phù rót lực vào thân, tăng công lực.', { cd: 30, dur: 15, b: { atk: [0.08, 0.008] } })],
    pas: { name: 'Phù Đạo Thông Thần', ic: ['olu_ngsk', 3, 3, 8], desc: 'Bút lạc thành phù: sát thương gây ra cao hơn, linh phù mạnh hơn.', b: { dmg: 0.004, phuK: 0.03 } } },
};
export const NG_ID = Object.keys(NGHE);
const DL = { cd: 1200, dur: 600, long: 1 };   // chiêu phò trợ của thế lực: 10 phút, hồi 20 phút
export const THELUC = {
  cp: { name: 'Chấp Pháp Nhân', em: 3, col: [130, 180, 235], npc: 'tl_cp', who: 'Thiết Diện Chấp Pháp', motto: 'Giữ phép nước, trị kẻ ngông cuồng', desc: 'Khắc hộ thể và kẻ địch còn khỏe. Phò trợ: chiêu tốn ít chân khí, thuốc hồi mạnh hơn.',
    sk: [hit('Thiên Võng Khôi Khôi', S4, 'tl_cp1', ['olu_tlsk', 5, 4, 0], 'Tám sợi xích pháp luật khóa chặt mục tiêu. Đánh tan hộ thể đang bật của người chơi; boss và tinh anh chịu thêm 10%.', { purge: 1, boss: 0.1 }),
      hit('Trảm Ma Phán Quyết', S5, 'tl_cp2', ['olu_tlsk', 5, 4, 1], 'Đao phán quyết giáng thẳng xuống. Kẻ địch còn trên 60% khí huyết chịu thêm 22% sát thương.', { hi: [0.6, 0.22] }),
      hit('Cửu Đỉnh Trấn Thế', S7, 'tl_cp3', ['olu_tlsk', 5, 4, 2], 'Đồng đỉnh trấn áp mặt đất. Bản thân được đỉnh khí che chở: giảm 18% sát thương nhận trong 5 giây.', { guard: [0.18, 5] })],
    buff: buf('Thanh Tâm Pháp Lệnh', 'tl_cp4', ['olu_tlsk', 5, 4, 3], 'Pháp lệnh trấn tâm: chiêu tốn ít chân khí, đan dược hồi phục mạnh hơn.', { ...DL, tl: 'cp', v: [[0.2, 0.02], [0.2, 0.03]], tx: (a, b) => `Chân khí tiêu hao −${pc(a)}, thuốc hồi +${pc(b)}` }) },
  td: { name: 'Thiên Đình', em: 4, col: [255, 220, 130], npc: 'tl_td', who: 'Kim Vũ Thiên Sứ', motto: 'Thay trời hành đạo', desc: 'Đánh đông, đánh chắc, khắc boss. Phò trợ: tăng kinh nghiệm.',
    sk: [hit('Thiên Binh Phá Trận', S4, 'tl_td1', ['olu_tlsk', 5, 4, 5], 'Kim thương của thiên binh từ ba phía đâm xuống. Trúng càng nhiều mục tiêu càng mạnh: mỗi mục tiêu phụ +5%.', { many: 0.05 }),
      hit('Ngũ Lôi Chính Pháp', S5, 'tl_td2', ['olu_tlsk', 5, 4, 6], 'Năm đạo thiên lôi nối nhau giáng xuống, không ai né được.', { sure: 1 }),
      hit('Thiên Môn Khai', S7, 'tl_td3', ['olu_tlsk', 5, 4, 7], 'Cổng trời mở, thánh quang đổ xuống. Boss và tinh anh chịu thêm 15%.', { boss: 0.15 })],
    buff: buf('Thiên Ân Hạo Đãng', 'tl_td4', ['olu_tlsk', 5, 4, 8], 'Ơn trời rộng khắp: kinh nghiệm nhận được tăng lên.', { ...DL, tl: 'td', v: [[0.1, 0.02]], tx: a => `Kinh nghiệm +${pc(a)}` }) },
  dp: { name: 'Địa Phủ', em: 5, col: [110, 225, 160], npc: 'tl_dp', who: 'Dạ Du Minh Sứ', motto: 'Diêm vương bảo chết canh ba', desc: 'Kết liễu kẻ yếu máu. Phò trợ: câu hồn quái sắp chết.',
    sk: [hit('Vạn Quỷ Dạ Hành', S4, 'tl_dp1', ['olu_tlsk', 5, 4, 10], 'Đàn quỷ hồn cắn xé. Kẻ địch dưới 40% khí huyết chịu thêm 30% sát thương.', { lo: [0.4, 0.3] }),
      hit('Phán Quan Bút', S5, 'tl_dp2', ['olu_tlsk', 5, 4, 11], 'Bút phán quan gạch tên trong sổ sinh tử. Riêng chiêu này xuyên giáp +20%.', { pen: 20 }),
      hit('Luân Hồi Bàn', S7, 'tl_dp3', ['olu_tlsk', 5, 4, 12], 'Đĩa luân hồi nghiền xuống. Mỗi mạng hạ được, chiêu hồi nhanh thêm 20%.', { kcd: 0.2 })],
    buff: buf('Câu Hồn Lệnh', 'tl_dp4', ['olu_tlsk', 5, 4, 13], 'Lệnh câu hồn: quái thường, tinh anh tụt dưới ngưỡng khí huyết bị câu hồn ngay. Không tác dụng với boss và người chơi.', { ...DL, tl: 'dp', v: [[0.05, 0.0056]], tx: a => `Kết liễu quái dưới ${pc(a)} khí huyết` }) },
  tt: { name: 'Thần Tài', em: 6, col: [255, 200, 70], npc: 'tl_tt', who: 'Kim Nguyên Tài Sứ', motto: 'Hòa khí sinh tài', desc: 'Chiêu rẻ, đánh ra tiền. Phò trợ: tăng bạc nhận được.',
    sk: [hit('Kim Tiền Phiêu', { ...S4, mp: 8 }, 'tl_tt1', ['olu_tlsk', 5, 4, 15], 'Tiền vàng xoay như phi tiêu. Chỉ tốn 8 chân khí.', {}),
      hit('Tụ Bảo Bồn', S5, 'tl_tt2', ['olu_tlsk', 5, 4, 16], 'Chậu châu báu trút xuống. Quái hạ bằng chiêu này rơi thêm 40% bạc.', { bac: 0.4 }),
      hit('Kim Sơn Áp Đỉnh', S7, 'tl_tt3', ['olu_tlsk', 5, 4, 17], 'Núi vàng đè xuống. Mỗi 500.000 bạc trong túi thêm 1% sát thương, nhiều nhất 12%.', { giau: [500000, 0.01, 0.12] })],
    buff: buf('Chiêu Tài Tiến Bảo', 'tl_tt4', ['olu_tlsk', 5, 4, 18], 'Tài khí theo người: bạc nhận được tăng lên.', { ...DL, tl: 'tt', v: [[0.12, 0.02]], tx: a => `Bạc nhận được +${pc(a)}` }) },
  gh: { name: 'Giang Hồ', em: 7, col: [230, 110, 80], npc: 'tl_gh', who: 'Hồng Khăn Đao Khách', motto: 'Rượu nóng, đao lạnh, chuyện đời thôi kệ', desc: 'Được ăn cả ngã về không, giỏi đánh tay đôi. Phò trợ: tăng tỉ lệ rơi đồ.',
    sk: [hit('Túy Hỏa Phần Phong', S4, 'tl_gh1', ['olu_tlsk', 5, 4, 4], 'Hắt rượu châm lửa, lúc say lúc tỉnh: sát thương từ 75% tới 140%.', { gam: [0.75, 1.4] }),
      hit('Loạn Đao Bát Thức', S5, 'tl_gh2', ['olu_tlsk', 5, 4, 9], 'Tám nhát đao liên tiếp. Riêng chiêu này chí mạng +15%.', { crit: 15 }),
      hit('Thiên Nhai Phi Đao', S7, 'tl_gh3', ['olu_tlsk', 5, 4, 14], 'Một đao tận chân trời. Nếu chỉ trúng một mục tiêu, sát thương +35%.', { alone: 0.35 })],
    buff: buf('Diệu Thủ Không Không', 'tl_gh4', ['olu_tlsk', 5, 4, 19], 'Tay nhanh hơn mắt: tỉ lệ rơi đồ tăng lên.', { ...DL, tl: 'gh', v: [[0.1, 0.017]], tx: a => `Tỉ lệ rơi đồ +${pc(a)}` }) },
};
export const TL_ID = Object.keys(THELUC);
export const TL_SLOT = [3, 4, 6];   // chiêu thế lực thứ 1 · 2 · 3 đặt đúng ô 4 · 5 · 7
export const SLOT_ATK = [3, 4, 6], SLOT_BUF = [2, 5];

// ---------- NHIỆM VỤ NHẬP MÔN ----------
// k: ev (việc cần đếm) · n: số lần · go: nút chỉ đường
export const NG_Q = [
  { t: 'Dấu vết Ẩn Môn', d: 'Gặp Vô Danh Ẩn Sĩ ở Thượng Thành.', ev: 'gap', n: 1 },
  { t: 'Thử thách căn cơ', d: 'Hạ 15 quái tinh anh chênh không quá 8 cấp để chứng tỏ căn cơ.', ev: 'elite', n: 15 },
  { t: 'Lịch luyện hồng trần', d: 'Hoàn thành 3 hoạt động lớn (Yêu Đế, Đăng Tiên Lộ, phó bản tổ đội, bang chiến, thần minh, tâm ma).', ev: 'big', n: 3 },
  { t: 'Ẩn Môn Lệnh', d: 'Gom đủ 5 Ẩn Môn Lệnh rồi chọn một ẩn môn để bái nhập.', ev: 'lenh', n: 5 },
  { t: 'Hộ môn thủ vệ', d: 'Vào ẩn môn, đánh bại thủ vệ canh cổng.', ev: 'thuve', n: 1 },
  { t: 'Bái sư', d: 'Dâng trà cho sư tôn của ẩn môn.', ev: 'baisu', n: 1 },
];
export const TL_Q = [
  { t: 'Bốn bể năm châu', d: 'Gặp một sứ giả thế lực ở Thượng Thành và chọn thế lực muốn theo.', ev: 'gap', n: 1 },
  { t: 'Lập công', d: 'Hạ 3 boss (không thấp hơn quá 10 cấp).', ev: 'boss', n: 3 },
  { t: 'Vang danh', d: 'Thắng 2 trận: Khiêu chiến thần minh, Tâm ma đại chiến hoặc bang chiến.', ev: 'tran', n: 2 },
  { t: 'Dâng lệnh', d: 'Nộp 8 Thế Lực Lệnh và 500.000 bạc.', ev: 'lenh', n: 8, gold: 500000 },
  { t: 'Thí luyện nhập môn', d: 'Đánh thắng cao thủ của thế lực.', ev: 'thi', n: 1 },
];
export const DOI_PHI = 400000;   // bạc khi đổi sang nghề hoặc thế lực khác (đã qua nhập môn thì không phải làm lại nhiệm vụ)
// nâng chiêu nghề ẩn, thế lực lên cấp n: tốn ĐIỂM TIỀM NĂNG (2 · 3 · 3 · 4 · 4 · 5 · 5 · 6 · 6, đủ cấp 10 là 38 điểm một chiêu). Tẩy tiềm năng hoặc đổi nghề, đổi thế lực thì hoàn lại đủ
export const xkCost = n => 1 + Math.ceil(n / 2);
export const ngExpNeed = lv => Math.round(60 * lv ** 1.5);   // tay nghề (tối đa 30 cấp)
export const NG_LVMAX = 30;
export { pc, so };
