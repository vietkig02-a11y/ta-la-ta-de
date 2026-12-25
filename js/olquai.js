// ============================================================
// QUÁI & BOSS bản Online: mỗi cấp 1–100 một loài riêng, không loài nào dùng chung hình
// [mã ảnh, tên, cách đánh, tốc chạy, thân]   cách đánh: 'bite' cắn · 'claw' cào · 'slash' chém · [vật bay, màu]
//   thân: 'b' đứng hai chân · 'q' bốn chân · 'f' bay (chỉ để chọn chiêu phụ và độ nảy)
// ============================================================
const F = (r, g, b) => ['fireball', [r, g, b]], D = (r, g, b) => ['dart', [r, g, b]], K = (r, g, b) => ['sword', [r, g, b]], P = (r, g, b) => ['palm', [r, g, b]];
export const OL_QUAI = {
  1: [['ol_nam_yeu', 'Nấm Yêu', 'claw', 120, 'b']], 2: [['ol_n2', 'Ngọc Giác Thố', 'bite', 165, 'q']], 3: [['ol_n3', 'Hoa Yêu', F(255, 120, 190), 115, 'b']], 4: [['ol_lon_rung', 'Lợn Rừng Nanh Sắt', 'bite', 150, 'q']],
  5: [['ol_n5', 'Sơn Tặc', 'slash', 145, 'b']], 6: [['ol_n6', 'Kim Trúc Yêu', D(240, 200, 90), 120, 'b']], 7: [['ol_doc_phong', 'Độc Phong', D(215, 235, 90), 175, 'f']], 8: [['ol_n8', 'Sơn Tặc Đao Phủ', 'slash', 135, 'b']],
  9: [['ol_n9', 'Hắc Phong Lang', 'bite', 185, 'q']], 10: [['ol_n10', 'Hầu Yêu', 'slash', 170, 'b']], 11: [['ol_thach_quy', 'Thạch Quy', 'bite', 95, 'q']], 12: [['ol_n12', 'Kim Tiền Báo', 'claw', 205, 'q']],
  13: [['ol_n13', 'Thiết Giáp Cự Giải', 'bite', 115, 'q']], 14: [['ol_n14', 'Thiết Giáp Hùng', 'claw', 140, 'q']], 15: [['ol_n15', 'Hải Tặc Loan Đao', 'slash', 155, 'b']], 16: [['ol_n16', 'Sa Ngư Nhân', 'slash', 150, 'b']],
  17: [['ol_n17', 'Tuyết Linh Dương', 'bite', 180, 'q']], 18: [['ol_n18', 'Tuyết Kiêu', 'claw', 190, 'f']], 19: [['ol_n19', 'Băng Lang', 'bite', 185, 'q']], 20: [['ol_n25', 'Cao Thủ Chính Phái', K(220, 230, 255), 150, 'b']],
  21: [['ol_n21', 'Tuyết Yêu', 'claw', 125, 'b']], 22: [['ol_n22', 'Dạ Hành Thích Khách', 'slash', 205, 'b']], 23: [['ol_n22b', 'Hộ Viện Khúc Phong', 'slash', 145, 'b']], 24: [['ol_n24', 'U Minh Quỷ Hồn', F(170, 215, 255), 140, 'f']],
  25: [['ol_n20', 'Độc Xà Chiến Tướng', F(180, 110, 240), 145, 'b']], 26: [['ol_n26', 'Thi Khôi', 'claw', 130, 'b'], ['ol_n23', 'Sa Mạc Độc Hạt', 'bite', 145, 'q']], 27: [['ol_n27', 'Hỏa Linh Hồ', F(255, 150, 60), 185, 'q'], ['ol_n27b', 'Cổ Mộ Thi Vu', F(255, 215, 110), 120, 'b']],
  28: [['ol_hoa_nha', 'Hỏa Nha', F(255, 140, 50), 185, 'f']], 29: [['ol_n29', 'Khô Lâu Cổ Thành', 'slash', 145, 'b']], 30: [['ol_n30', 'Viêm Ma', 'claw', 145, 'b']],
  31: [['ol_n31', 'Linh Khổng Tước', D(120, 160, 255), 160, 'f']], 32: [['ol_n32', 'Linh Bạch Hổ', 'claw', 205, 'q']], 33: [['ol_n33', 'Phong Linh', F(190, 235, 255), 175, 'f']], 34: [['ol_n34', 'Kiếm Nô', 'slash', 130, 'b']],
  35: [['ol_n35', 'Vạn Kiếm Linh', K(230, 190, 120), 165, 'f']], 36: [['ol_n36', 'Kiếm Xỉ Thú', 'bite', 200, 'q'], ['ol_n36b', 'U Tinh Khôi', 'claw', 115, 'b']], 37: [['ol_n37', 'Tinh Thạch Tích Dịch', 'bite', 135, 'q']],
  38: [['ol_n38', 'U Tinh Linh Cơ', F(170, 130, 255), 145, 'b'], ['ol_n38b', 'Huyết Giáp Thi Tướng', 'slash', 130, 'b']], 39: [['ol_n39', 'Huyết Nguyệt Lang Nhân', 'claw', 195, 'b']], 40: [['ol_n40', 'Huyết Biên Bức', 'bite', 200, 'f']],
  41: [['ol_loi_thu', 'Lôi Thú', 'bite', 185, 'q']], 42: [['ol_loi_ung', 'Lôi Ưng Yêu', D(170, 150, 255), 180, 'b']], 43: [['ol_tri_chu', 'Tử Điện Tri Chu', 'bite', 165, 'q']], 44: [['ol_loi_co', 'Lôi Cổ Tướng', 'slash', 135, 'b']],
  45: [['ol_da_xoa', 'Dạ Xoa', 'claw', 165, 'b']], 46: [['ol_bach_cot', 'Bạch Cốt Yêu Cơ', F(190, 225, 235), 155, 'b']], 47: [['ol_huyet_tang', 'Huyết Ma Tăng', P(255, 80, 80), 140, 'b']], 48: [['ol_n48', 'Huyết Hải Giao Nhân', F(255, 90, 110), 160, 'f'], ['ol_thien_binh', 'Thiên Binh Tàn Hồn', 'slash', 155, 'b']],
  49: [['ol_ma_tuong', 'Cổ Ma Tướng', 'slash', 130, 'b']], 50: [['ol_hon_don', 'Hỗn Độn Thú', 'bite', 145, 'q']],
  51: [['ol_n51', 'Tinh Vẫn Cự Khôi', 'claw', 115, 'b']], 52: [['ol_n52', 'Hư Không Ngô Công', 'bite', 175, 'q']], 53: [['ol_n53', 'Thiên Niên Sâm Ông', 'slash', 140, 'b']], 54: [['ol_n54', 'Đào Hoa Yêu Cơ', F(255, 160, 205), 150, 'b']],
  55: [['ol_n55', 'Vân Hạc Thiên Binh', 'slash', 170, 'b']], 56: [['ol_n56', 'Phong Bạo Sư Thứu', 'claw', 195, 'q']], 57: [['ol_n57', 'Long Uyên Ấu Giao', F(110, 170, 255), 170, 'f']], 58: [['ol_n58', 'Long Cốt Chiến Tướng', 'slash', 140, 'b']],
  59: [['ol_n59', 'Kim Lôi Thần Viên', 'slash', 170, 'b']], 60: [['ol_n60', 'Cửu Thiên Lôi Tướng', D(205, 150, 255), 150, 'b']],
  61: [['ol_mh_te', 'Man Hoang Cự Tê', 'bite', 130, 'q']], 62: [['ol_mh_dang', 'Thực Nhân Yêu Đằng', 'bite', 115, 'b']], 63: [['ol_mh_nhan', 'Man Tộc Cự Nhân', 'slash', 130, 'b']], 64: [['ol_mh_tuong', 'Thái Cổ Cự Tượng', 'bite', 110, 'q']], 65: [['ol_mh_bang', 'Kim Dực Đại Bàng', D(255, 215, 110), 205, 'f']],
  66: [['ol_ht_bach', 'Bạch Vô Thường', F(190, 225, 255), 155, 'b']], 67: [['ol_n67', 'Hắc Vô Thường', F(170, 130, 255), 145, 'b']], 68: [['ol_ht_nguu', 'Ngưu Đầu Quỷ Tướng', 'slash', 130, 'b']], 69: [['ol_n69', 'Mã Diện Quỷ Tướng', 'slash', 165, 'b']], 70: [['ol_ht_khuyen', 'Tam Đầu Minh Khuyển', 'bite', 185, 'q']],
  71: [['ol_bv_loc', 'Băng Tinh Linh Lộc', F(150, 225, 255), 175, 'q']], 72: [['ol_n72', 'Băng Giáp Long Quy', 'bite', 100, 'q']], 73: [['ol_n73', 'Hỏa Vân Chu Tước', F(255, 130, 50), 195, 'f']], 74: [['ol_bv_viem', 'Viêm Long Chiến Tướng', 'slash', 150, 'b']], 75: [['ol_bv_khoi', 'Lưỡng Nghi Khôi Lỗi', 'claw', 135, 'b']],
  76: [['ol_tc_khoi', 'Thanh Đồng Khôi Lỗi', 'slash', 130, 'b']], 77: [['ol_tc_su', 'Cơ Quan Thần Sư', 'bite', 175, 'q']], 78: [['ol_n78', 'Thanh Đồng Nỏ Xa', D(255, 200, 110), 115, 'q']], 79: [['ol_tc_tran', 'Trận Linh', F(215, 140, 255), 155, 'f']], 80: [['ol_n80', 'Lục Tý Kiếm Khôi', 'slash', 150, 'b']],
  81: [['ol_th_mau', 'Tinh Không Thủy Mẫu', F(205, 140, 255), 140, 'f']], 82: [['ol_n82', 'Tinh Thần Giáp Trùng', 'bite', 150, 'q']], 83: [['ol_th_hanh', 'Hư Không Hành Giả', 'slash', 175, 'b']], 84: [['ol_n84', 'Nguyệt Ảnh Thích Khách', 'slash', 210, 'b']], 85: [['ol_th_kinh', 'Tinh Hà Kình', 'bite', 150, 'f']],
  86: [['ol_n86', 'Thiên Môn Thần Khuyển', 'bite', 200, 'q']], 87: [['ol_dt_lucsi', 'Kim Giáp Thần Tướng', 'slash', 140, 'b']], 88: [['ol_n88', 'Huyền Giáp Thiên Tướng', 'slash', 130, 'b']], 89: [['ol_dt_co', 'Đọa Tiên Cơ', F(255, 190, 220), 165, 'b']], 90: [['ol_n90', 'Cửu Thiên Huyền Nữ', D(255, 225, 140), 165, 'b']],
  91: [['ol_n91', 'Cửu Vĩ Thiên Hồ', 'bite', 205, 'q']], 92: [['ol_n92', 'Bồng Lai Thụ Ông', 'claw', 110, 'b']], 93: [['ol_n93', 'Bồng Lai Thanh Loan', D(140, 160, 255), 195, 'f']], 94: [['ol_n94', 'Đông Hải Long Vệ', 'slash', 155, 'b']], 95: [['ol_n95', 'Huyền Quy Lão Tướng', 'slash', 115, 'b']],
  96: [['ol_n96', 'Dao Trì Liên Tiên', F(255, 190, 215), 160, 'b']], 97: [['ol_n97', 'Bạch Ngọc Thiên Tướng', 'slash', 145, 'b']], 98: [['ol_n98', 'Ngọc Sư Trấn Cung', 'claw', 175, 'q']], 99: [['ol_n99', 'Hỗn Nguyên Tiên Linh', F(240, 235, 255), 160, 'f']], 100: [['ol_n100', 'Đọa Tiên Cấm Vệ', 'slash', 150, 'b']],
};
// BOSS: nhỏ ở cấp 5 · 15 · 25…, lớn ở cấp 10 · 20 · 30…  [mã ảnh, tên, cách đánh, tốc chạy, thân, màu chiêu]
export const OL_BOSS = {
  5: ['ol_b5', 'Hắc Phong Trại Chủ', 'slash', 150, 'b', '255,150,90'], 10: ['ol_b10', 'Thiên Niên Thụ Ma Vương', 'claw', 120, 'b', '255,130,60'], 15: ['ol_b15', 'Hải Vực Chương Ngư Vương', 'bite', 130, 'q', '255,90,110'], 20: ['ol_b20', 'Võ Lâm Minh Chủ Vương Hùng Thiên', P(255, 210, 110), 165, 'b', '255,200,90'],
  25: ['ol_b25', 'Cửu Đầu Yêu Xà', F(190, 110, 255), 130, 'q', '190,110,255'], 30: ['ol_b30', 'Hỏa Kỳ Lân', F(255, 130, 50), 185, 'q', '255,130,50'], 35: ['ol_b35', 'Vạn Kiếm Ma Tôn', K(255, 80, 90), 180, 'b', '255,70,90'], 40: ['ol_uminh_de', 'U Minh Quỷ Đế', 'slash', 145, 'b', '120,230,200'],
  45: ['ol_b45', 'Lôi Trạch Giao Long', F(255, 235, 110), 190, 'f', '255,230,110'], 50: ['ol_b50', 'Chiến Thần Hình Thiên', 'slash', 150, 'b', '255,140,70'], 55: ['ol_b55', 'Vân Hải Côn Bằng', D(150, 210, 255), 215, 'f', '140,205,255'], 60: ['ol_b60', 'Cửu Tiêu Lôi Công', F(190, 150, 255), 180, 'b', '190,140,255'],
  65: ['ol_b65', 'Thái Cổ Thao Thiết', 'bite', 160, 'q', '255,170,80'], 70: ['ol_b70', 'Hoàng Tuyền Diêm La', F(255, 90, 80), 145, 'b', '255,80,80'], 75: ['ol_b75', 'Lưỡng Nghi Ma Quân', F(225, 120, 255), 165, 'b', '205,130,255'], 80: ['ol_b80', 'Thiên Cơ Cự Khôi', 'claw', 135, 'b', '255,190,100'],
  85: ['ol_b85', 'Thôn Tinh Cổ Thú', F(170, 120, 255), 160, 'q', '165,120,255'], 90: ['ol_b90', 'Thiên Môn Thần Vương', 'slash', 160, 'b', '255,205,100'], 95: ['ol_b95', 'Đông Hải Long Vương', F(120, 200, 255), 160, 'b', '110,195,255'], 100: ['ol_dq_de', 'Thái Cổ Đọa Tiên Đế', F(255, 90, 90), 190, 'b', '255,80,110'],
};
// BOSS THẾ GIỚI: năm Yêu Đế, mỗi con ở một bản đồ săn có quái cùng cấp
export const OL_WBOSS = {
  14: ['ol_w14', 'Vạn Thú Sơn Quân', 'claw', 195, 'q', '255,180,80'], 34: ['ol_w34', 'Phong Bạo Thiên Long', F(200, 220, 255), 205, 'f', '190,215,255'], 54: ['ol_w54', 'Cửu U Minh Phượng', F(190, 110, 255), 205, 'f', '190,100,255'],
  74: ['ol_w74', 'Huyết Hải Tu La', 'slash', 180, 'b', '255,60,80'], 94: ['ol_w94', 'Hồng Mông Cổ Long', F(255, 215, 120), 185, 'q', '255,210,120'],
};
export const olBossOf = L => OL_BOSS[L] || OL_BOSS[Math.max(5, Math.min(100, Math.round(L / 5) * 5))];
const ALL = {}; for (const [L, A] of Object.entries(OL_QUAI)) for (const q of A) ALL[q[0]] = { id: q[0], name: q[1], atk: q[2], spd: q[3], body: q[4], lv: +L };
// THẦN MINH: chỉ có trong Khiêu chiến thần minh (olthan.js)
for (const q of [['ol_tm_yen', 'Thượng Quan Yến', P(150, 215, 255), 178, 'b', '120,205,255'], ['ol_tm_dao', 'Thượng Quan Dao', K(255, 120, 100), 172, 'b', '255,96,80'], ['ol_tm_ydt', 'Ý Đạo Trì', F(200, 90, 255), 168, 'b', '190,90,255']]) ALL[q[0]] = { id: q[0], name: q[1], atk: q[2], spd: q[3], body: q[4], col: q[5], lv: 60, boss: 1 };
for (const [L, q] of [...Object.entries(OL_BOSS), ...Object.entries(OL_WBOSS)]) ALL[q[0]] = { id: q[0], name: q[1], atk: q[2], spd: q[3], body: q[4], col: q[5], lv: +L, boss: 1 };
// ĐƯỜNG TU CỦA QUÁI: đòn của yêu ma tính là Ma Đạo; chính phái, linh thú, thiên binh, cơ quan cổ trận tính là Chính Đạo (áo, quần có dòng kháng tương ứng)
const CHINH = new Set(['ol_n2', 'ol_n22b', 'ol_n25', 'ol_n31', 'ol_n32', 'ol_n33', 'ol_n34', 'ol_n35', 'ol_loi_co', 'ol_thien_binh', 'ol_n53', 'ol_n55', 'ol_n56', 'ol_n59', 'ol_n60', 'ol_bv_loc', 'ol_n72', 'ol_n73', 'ol_tc_khoi', 'ol_tc_su', 'ol_n78', 'ol_tc_tran', 'ol_n80', 'ol_n86', 'ol_dt_lucsi', 'ol_n88', 'ol_n90', 'ol_n92', 'ol_n93', 'ol_n94', 'ol_n95', 'ol_n96', 'ol_n97', 'ol_n98', 'ol_n99',
  'ol_b20', 'ol_b55', 'ol_b60', 'ol_b80', 'ol_b90', 'ol_b95', 'ol_w34', 'ol_w94']);
export const daoOf = t => CHINH.has(t) ? 'p' : 'm';
export const OL_LOAI = ALL;   // tra theo mã ảnh
export const quaiOf = (L, i = 0) => { const A = OL_QUAI[L] || OL_QUAI[1]; return A[i % A.length]; };
