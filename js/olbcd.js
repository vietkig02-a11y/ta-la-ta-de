// ============================================================
// BÍ CẢNH: cổ bảo và kỳ ngộ (dữ liệu của olbc.js)
// ============================================================
// ---------- CỔ BẢO: chỉ có tác dụng trong chuyến đi (ô trong olu_cobao theo đúng thứ tự) ----------
// r: độ hiếm 1–3 · b: chỉ số cộng thẳng · cur: kèm lời nguyền
export const CB = [
  { n: 'Huyết Ngọc', r: 1, b: { hp: 0.18 }, d: 'Khí huyết tối đa +18%.' },
  { n: 'Kim Chung', r: 1, b: { red: 0.1 }, d: 'Sát thương nhận vào −10%.' },
  { n: 'Phá Quân Ấn', r: 1, b: { atk: 0.14 }, d: 'Tấn công +14%.' },
  { n: 'Hồi Xuân Thảo', r: 1, d: 'Thắng mỗi trận hồi 12% khí huyết.' },
  { n: 'Tham Lam Nhãn', r: 2, b: { red: -0.06 }, d: 'Linh châu, bạc nhặt được +40%. Đổi lại sát thương nhận vào +6%.', cur: 1 },
  { n: 'Thiên Nhãn', r: 2, d: 'Thấy trước tên kỳ ngộ ở các phòng phía trước. Mọi lần thử vận +10%.' },
  { n: 'Song Diện Bài', r: 2, d: 'Thử vận hụt thì tự lật lại một lần, mỗi kỳ ngộ một lần.' },
  { n: 'Bất Tử Điểu Vũ', r: 3, d: 'Ngã xuống thì đứng dậy với 45% khí huyết. Dùng một lần rồi cháy hết.' },
  { n: 'Hàn Băng Châu', r: 2, d: 'Mở đầu mỗi trận, kẻ địch đứng cứng trong 3,5 giây.' },
  { n: 'Lôi Hỏa Ấn', r: 2, d: 'Kẻ địch vừa hiện ra đã trúng sét, mất 18% khí huyết (trùm 7%).' },
  { n: 'Phong Hành Ngoa', r: 1, b: { spd: 0.12, dodge: 0.05 }, d: 'Tốc chạy +12%, né đòn +5%. Vượt cầu, chạy trốn dễ hơn.' },
  { n: 'Thôn Thiên Bình', r: 2, d: 'Mỗi kẻ địch hạ được, sát thương +0,6%, cộng dồn tới 20% cho tới hết chuyến.' },
  { n: 'Cổ Trận Đồ', r: 1, b: { cdr: 0.06 }, d: 'Hồi chiêu nhanh hơn 6%. Phá trận có lời chỉ dẫn, sai một lần không bị phạt.' },
  { n: 'Tử Kim Hồ Lô', r: 2, d: 'Ba ngụm linh tửu, mỗi ngụm hồi 25% khí huyết, uống trên bản đồ bí cảnh. Linh tuyền rót đầy lại.' },
  { n: 'Nghịch Lân', r: 2, d: 'Khí huyết dưới 45% thì sát thương +25%.' },
  { n: 'Kiếm Tâm', r: 3, b: { crit: 9, pen: 0.04, atk: 0.05 }, d: 'Chí mạng +9%, xuyên giáp +4%, tấn công +5%.' },
  { n: 'Vận Mệnh Tiền', r: 3, d: 'Mọi lần thử vận +12%. Chọn cổ bảo được bày bốn món thay vì ba.' },
  { n: 'Huyền Vũ Giáp', r: 3, b: { defp: 0.2 }, d: 'Phòng thủ +20%. Mở đầu mỗi trận có hộ thuẫn bằng 14% khí huyết.' },
  { n: 'Chiến Cổ', r: 2, d: '15 giây đầu mỗi trận sát thương +22%.' },
  { n: 'Oán Linh Đăng', r: 3, b: { atk: 0.28 }, d: 'Tấn công +28%. Đổi lại mỗi phòng mất 4% khí huyết.', cur: 1 },
];
export const CB_COL = ['', '#d8e6c8', '#9fd8ff', '#ffcf6a'], CB_R = ['', 'Thường', 'Hiếm', 'Tuyệt phẩm'];
// ---------- LỜI NGUYỀN ----------
export const NG = {
  huyetthe: { n: 'Huyết Thệ', d: 'mỗi phòng mất 3% khí huyết', step: 0.03 },
  theho: { n: 'Lời Thề Hồ Tộc', d: 'mỗi phòng mất 3% khí huyết', step: 0.03 },
  oan: { n: 'Oan Hồn Theo Gót', d: 'mỗi phòng mất 3% khí huyết', step: 0.03 },
  tham: { n: 'Kim Độc', d: 'sát thương nhận vào +8%', b: { red: -0.08 } },
  tu: { n: 'Tử Danh', d: 'khí huyết tối đa −10%', b: { hp: -0.1 } },
};
// ---------- BA BÍ CẢNH ----------
export const BC = [
  { id: 'kiem', n: 'Cổ Kiếm Di Phủ', lv: 20, bg: 'olu_bcbg1', col: '#9fd8ff', c: '130,205,255', d: 'Phủ của một kiếm tông đã tuyệt diệt. Kiếm vẫn đi tuần dù người không còn.', rooms: ['ol_kiemtrung_boss', 'ol_diacung_boss', 'ol_loidai_boss'], end: 'ol_kiemtrung_boss',
    mob: [['ol_n34', 'Kiếm Nô Giữ Cửa'], ['ol_n35', 'Tàn Kiếm Linh'], ['ol_n36', 'Kiếm Xỉ Thú'], ['ol_n36b', 'U Tinh Khôi'], ['ol_n37', 'Tinh Thạch Tích Dịch']], tinh: [['ol_n34', 'Thủ Kiếm Thị Vệ'], ['ol_n38', 'U Tinh Linh Cơ']],
    boss: ['ol_b35', 'Vạn Kiếm Di Hồn', 'Kiếm còn, phủ còn. Kẻ sống không được đi qua.'] },
  { id: 'hoa', n: 'Vong Xuyên Hoa Cảnh', lv: 45, bg: 'olu_bcbg2', col: '#ff9ac0', c: '255,120,180', d: 'Bờ sông Vong Xuyên nở hoa quanh năm. Ai ngửi lâu thì quên mình tới đây tìm gì.', rooms: ['ol_hoangtuyen_boss', 'ol_duocvien_boss', 'ol_daotri_boss'], end: 'ol_hoangtuyen_boss',
    mob: [['ol_n54', 'Vong Xuyên Hoa Cơ'], ['ol_ht_bach', 'Bạch Vô Thường'], ['ol_n67', 'Hắc Vô Thường'], ['ol_n3', 'Hoa Yêu Hút Hồn'], ['ol_ht_khuyen', 'Minh Khuyển']], tinh: [['ol_n54', 'Hoa Tướng Bỉ Ngạn'], ['ol_ht_nguu', 'Ngưu Đầu Đoạt Hồn']],
    boss: ['ol_b70', 'Vong Xuyên Độ Chủ', 'Qua sông phải để lại một thứ. Để lại tên, hay để lại mạng?'] },
  { id: 'long', n: 'Thái Cổ Long Mộ', lv: 70, bg: 'olu_bcbg3', col: '#ffb46a', c: '255,150,70', d: 'Nơi rồng già tự bay về để chết. Xương nằm lớp lớp, long khí tụ thành quái.', rooms: ['ol_longuyen_boss', 'ol_manhoang_boss', 'ol_bonglai_boss'], end: 'ol_longuyen_boss',
    mob: [['ol_n57', 'Long Mộ Ấu Giao'], ['ol_n58', 'Long Cốt Binh'], ['ol_bv_viem', 'Viêm Long Vệ'], ['ol_mh_tuong', 'Thủ Mộ Cự Tượng'], ['ol_n94', 'Hải Long Vệ']], tinh: [['ol_n58', 'Long Cốt Chiến Tướng'], ['ol_mh_nhan', 'Trộm Mộ Cự Nhân']],
    boss: ['ol_b95', 'Thái Cổ Long Hồn', 'Con người… lại tới bẻ xương tổ tiên ta sao?'] },
];
// biến thể của tinh anh
export const AFX = { giap: ['Thiết Giáp', 'da dày, khí huyết +45%'], no: ['Cuồng Nộ', 'ra đòn mạnh hơn 35%'], phan: ['Phân Thân', 'còn nửa máu thì tách thêm hai bóng'], bao: ['Tự Bạo', 'chết sẽ nổ, tránh xa xác'] };

// ============================================================ KỲ NGỘ
// img: [tờ tranh, ô] · w: trọng số · if: điều kiện gặp · due: chỉ xuất hiện do việc làm trước đó
// o: lựa chọn { s: chữ, h: gợi ý, need: điều kiện (trả về chuỗi = lý do chưa chọn được), ch: tỉ lệ, ok / no: kết quả }
// kết quả là hàm (R) → lời kể. R: hp(±), chau(±), bao(n: số món chọn 1), cho(id: nhận thẳng), buff({…}), nguyen(mã), giai(), danh(±), co(cờ), hen(mã, sau mấy tầng, chặn mọi phòng), danhnhau(loại, tên), lo(), kn(tỉ lệ cấp)
const KN = 'olu_kyngo', S1 = 'olu_sd1', S2 = 'olu_sd2', du = n => R => R.c >= n ? '' : `thiếu ${n - R.c} linh châu`, coBao = R => R.cb.length ? '' : 'chưa có cổ bảo nào';
export const EV = {
  cao: { img: [KN, 0], n: 'Cáo trắng mắc bẫy', w: 10, t: 'Một con cáo trắng bị kẹp chân trong chiếc bẫy sắt cũ. Nó không kêu, chỉ nhìn ngươi. Trên cổ nó đeo một chiếc chuông bạc, không giống thú hoang.', o: [
    { s: 'Gỡ bẫy cho nó', h: '−6% khí huyết', ok: R => { R.hp(-0.06); R.co('cao'); R.hen('caotra', 2); return 'Răng bẫy cứa vào tay, máu rỏ xuống lông trắng. Con cáo liếm vết thương của ngươi một cái rồi biến vào sương. Tiếng chuông bạc còn vang rất lâu.'; } },
    { s: 'Lấy chuông, lột da', h: '+45 linh châu', ok: R => { R.chau(45); R.co('caoxau'); R.hen('hotoc', 2, 1); R.danh(-3); return 'Chiếc chuông bán được giá. Đi một quãng xa, ngươi vẫn thấy có gì đó nhìn theo từ trong bụi.'; } },
    { s: 'Bỏ đi', ok: () => 'Không phải chuyện của ngươi. Sau lưng, tiếng sắt khua thêm một lần rồi im.' }] },
  caotra: { due: 1, img: [KN, 0], n: 'Tiếng chuông bạc', t: 'Tiếng chuông bạc quen thuộc. Con cáo trắng đứng giữa lối, chân đã lành, quay đầu lại như bảo ngươi đi theo.', o: [
    { s: 'Theo nó tới hang báu', h: 'chọn một cổ bảo', ok: R => { R.bao(3); return 'Cáo dẫn ngươi lách qua một khe đá hẹp. Bên trong là chỗ tổ tiên nó giấu đồ.'; } },
    { s: 'Nhờ nó chữa thương', h: '+40% khí huyết', ok: R => { R.hp(0.4); return 'Nó nhả ra một viên hồ châu ấm, đặt lên ngực ngươi. Vết thương khép miệng.'; } },
    { s: 'Nhờ nó dụ kẻ giữ bí cảnh', h: 'trùm mất 12% khí huyết', ok: R => { R.co('caoboss'); return 'Con cáo gật đầu thật. Ngươi chưa từng thấy con thú nào cười gian như vậy.'; } }] },
  hotoc: { due: 1, img: [KN, 0], n: 'Hồ tộc đòi nợ', t: 'Sương đặc lại. Hàng chục đôi mắt xanh vây quanh. Một giọng nữ già nua hỏi: “Chiếc chuông của cháu ta đâu?”', o: [
    { s: 'Rút vũ khí', h: 'đánh tinh anh, thắng chọn cổ bảo', ok: R => { R.danhnhau('tinh', 'Hồ Tộc Trưởng Lão'); return 'Giọng nói kia cười khẽ. Sương tách ra làm hai.'; } },
    { s: 'Trả 70 linh châu tạ tội', need: du(70), ok: R => { R.chau(-70); return 'Bà ta đếm từng viên, rồi sương tan. Không ai nói thêm câu nào.'; } },
    { s: 'Thề lập mộ cho con cáo', h: 'mang lời nguyền', ok: R => { R.nguyen('theho'); return 'Lời thề ăn vào da thịt. Từ giờ mỗi bước đi, ngươi đều thấy hơi lạnh bám ở mắt cá chân.'; } }] },
  anmay: { img: [KN, 1], n: 'Lão ăn mày trên cầu', w: 10, t: 'Lão ăn mày nằm chắn ngang cây cầu độc mộc, bát sứt để trước mặt. Lão hé một mắt: “Cho lão xin chút gì đi. Ba ngày rồi chưa có gì vào bụng.”', o: [
    { s: 'Cho 30 linh châu', need: du(30), ok: R => { R.chau(-30); R.co('an'); R.hen('antra', 3); return 'Lão cắn thử từng viên rồi gật gù nhét vào áo. “Người trẻ tuổi, lão nhớ mặt ngươi rồi.”'; } },
    { s: 'Chia lương khô, ngồi nghe lão kể chuyện', h: 'được thì biết đường', ch: 0.55, ok: R => { R.co('an'); R.hen('antra', 3); R.lo(); return 'Lão kể đông kể tây, lẫn trong đó là đường đi của cả bí cảnh.'; }, no: R => { R.co('an'); R.hen('antra', 3); return 'Lão ngủ mất giữa câu chuyện. Ngươi đắp lại tấm áo rách cho lão rồi đi.'; } },
    { s: 'Bước qua người lão', ok: R => { R.co('kinh'); R.hen('chancau', 2, 1); return 'Lão không nói gì. Lúc ngươi sang hết cầu, quay lại đã không còn ai.'; } }] },
  antra: { due: 1, img: [KN, 1], n: 'Lão ăn mày đứng dậy', t: 'Vẫn cái bát sứt ấy, nhưng lão đứng thẳng lưng, khí tức sâu như giếng cổ. “Lão nợ ngươi một bữa. Muốn đòi thế nào?”', o: [
    { s: 'Xin học một chiêu', h: 'tấn công +12%', ok: R => { R.buff({ atk: 0.12 }); return 'Lão chỉ vung tay một lần. Ngươi đứng yên nửa ngày mới hiểu hết.'; } },
    { s: 'Xin một món trong bát', h: 'chọn cổ bảo hiếm', ok: R => { R.bao(3, 1); return 'Lão úp cái bát sứt xuống. Lúc lật lên, trong bát có ánh sáng.'; } },
    { s: 'Xin một lời', h: 'trùm mất 18% khí huyết', ok: R => { R.co('yeudiem'); return 'Lão ghé tai ngươi, nói nhỏ chỗ yếu của kẻ giữ bí cảnh.'; } }] },
  chancau: { due: 1, img: [KN, 1], n: 'Người gác cầu', t: 'Cây cầu kế tiếp có người đứng gác. Vẫn cái áo rách ấy. “Cầu này, ai khinh người thì phải trả phí.” Lão chìa bát ra.', o: [
    { s: 'Trả 60 linh châu', need: du(60), ok: R => { R.chau(-60); return 'Lão đếm tiền, né sang bên, còn dặn: “Lần sau nhìn xuống chân mà đi.”'; } },
    { s: 'Cúi đầu xin lỗi', h: 'hụt thì ăn một gõ', ch: 0.55, ok: () => 'Lão nhìn ngươi một lúc rồi bật cười, né sang bên.', no: R => { R.hp(-0.12); return '“Miệng xin lỗi mà lưng chưa cúi.” Một cái gõ rất nhẹ, xương vai ngươi kêu răng rắc.'; } },
    { s: 'Xông qua', h: '−20% khí huyết, khí huyết tối đa +6%', ok: R => { R.hp(-0.2); R.buff({ hp: 0.06 }); return 'Ngươi qua được cầu, nhưng như vừa bị núi đè. Chịu được một chưởng ấy, kinh mạch lại thông thêm một đoạn.'; } }] },
  kiem: { img: [KN, 2], n: 'Thanh kiếm bị xích', w: 9, t: 'Mười tám sợi xích trói một thanh kiếm giữa đài đá. Nó rung lên khi ngươi tới gần, không rõ là mừng hay giận.', o: [
    { s: 'Giật đứt xích', h: 'được Kiếm Tâm · hụt −15% khí huyết', ch: 0.45, ok: R => { R.cho(15); return 'Sợi cuối cùng đứt. Thanh kiếm tan thành ánh sáng, chui vào ngực ngươi.'; }, no: R => { R.hp(-0.15); return 'Xích siết ngược lại. Kiếm khí rạch ngang tay ngươi, thanh kiếm vẫn nằm yên.'; } },
    { s: 'Nhỏ máu tế kiếm', h: '−20% khí huyết, tấn công +10%', ok: R => { R.hp(-0.2); R.buff({ atk: 0.1 }); return 'Thanh kiếm uống no máu, nhả lại cho ngươi một luồng nhuệ khí.'; } },
    { s: 'Cúi chào rồi đi', ok: R => { R.co('kiemlinh'); return 'Tiếng rung dịu xuống. Ngươi có cảm giác nó đã nhớ mùi của mình.'; } }] },
  haibat: { img: [KN, 3], n: 'Bệ thờ hai bát', w: 9, t: 'Trên bệ là hai bát đầy. Bát bên trái trong vắt, tỏa ánh vàng. Bát bên phải sánh đỏ, còn ấm. Dưới bệ khắc: “Đạo nào uống bát nấy.”', o: [
    { s: 'Uống bát sáng', h: 'hợp người chính đạo', ok: R => { if (R.br !== 'm') { R.hp(0.35); R.giai(); return 'Nước ngọt và mát. Vết thương liền lại, cả những thứ bám trên người cũng rơi ra.'; } R.hp(-0.1); R.buff({ red: 0.05 }); return 'Ánh sáng đốt cổ họng kẻ tu ma. Đau, nhưng tâm cảnh lại sáng ra một góc, đòn địch nhìn rõ hơn.'; } },
    { s: 'Uống bát máu', h: 'hợp người ma đạo', ok: R => { R.buff({ atk: 0.12 }); if (R.br === 'm') return 'Máu trôi xuống như rượu cũ. Trong bát hiện ra một nụ cười, không phải của ngươi.'; R.nguyen('huyetthe'); return 'Sức mạnh tràn lên tay, kèm theo một lời thề mà ngươi không nhớ mình đã đọc.'; } },
    { s: 'Đổ cả hai, lật bệ lên', h: 'được cổ bảo · hụt thì đánh', ch: 0.42, ok: R => { R.bao(3); return 'Bệ rỗng ruột. Người xưa giấu đồ ngay dưới thứ mà ai cũng quỳ lạy.'; }, no: R => { R.danhnhau('quai'); return 'Dưới bệ không có báu vật, chỉ có thứ được bệ trấn xuống.'; } }] },
  guong: { img: [KN, 4], n: 'Tấm gương chậm nửa nhịp', w: 8, t: 'Trong gương là ngươi, nhưng chậm hơn nửa nhịp. Rồi nó mỉm cười trước ngươi.', o: [
    { s: 'Đưa cho nó một cổ bảo', h: 'mất một món ngẫu nhiên, nhận hai món', need: coBao, ok: R => { const a = R.mat(), b = R.cho(), c = R.cho(); return `Tay trong gương thò ra, lấy ${a}, đặt lại ${[b, c].filter(Boolean).join(' và ') || 'một nắm linh châu'}. Nó có vẻ rất hài lòng.`; } },
    { s: 'Đập vỡ gương', h: 'đánh tinh anh, thắng chọn cổ bảo', ok: R => { R.danhnhau('tinh', 'Kẻ Trong Gương'); return 'Mảnh gương rơi xuống, mỗi mảnh vẫn giữ một nụ cười.'; } },
    { s: 'Quay lưng bước đi', ok: () => 'Sau lưng có tiếng gõ nhẹ vào mặt kính. Ngươi không ngoảnh lại.' }] },
  lai: { img: [KN, 5], n: 'Người lái đò', w: 9, t: 'Con sông ngầm chắn ngang. Người lái đò đội nón sụp, không thấy mặt. “Qua sông thì trả tiền. Không có tiền thì trả chuyện.”', o: [
    { s: 'Trả 40 linh châu', h: '+15% khí huyết, biết đường', need: du(40), ok: R => { R.chau(-40); R.hp(0.15); R.lo(); return 'Con đò êm như không chạm nước. Ngươi ngủ được một giấc ngắn, lúc tỉnh thì người lái đò đã vẽ sẵn đường đi trên sạp thuyền.'; } },
    { s: 'Kể chuyện đời mình', h: '+ kinh nghiệm', ok: R => { R.kn(0.008); return 'Kể xong ngươi thấy nhẹ người. Người lái đò im lặng rồi bảo: “Chuyện hay, chỉ tiếc chưa có hồi kết.”'; } },
    { s: 'Cướp đò', h: '+90 linh châu · hụt −22% khí huyết', ch: 0.45, ok: R => { R.chau(90); R.danh(-4); return 'Dưới sạp thuyền là tiền đò của mấy trăm năm. Người lái đò đứng trên bờ nhìn theo, không đuổi.'; }, no: R => { R.hp(-0.22); return 'Dưới nón là một khoảng trống. Thứ quật ngươi xuống sông không phải là người.'; } }] },
  co: { img: [KN, 6], n: 'Ván cờ hai ẩn sĩ', w: 8, t: 'Hai ông lão đánh cờ dưới gốc tùng, rêu đã mọc trên vai áo. Một người không ngẩng lên: “Thế này nên đi nước nào?”', o: [
    { s: 'Đặt quân vào chỗ hiểm', h: 'chọn cổ bảo · hụt −10% khí huyết', ch: 0.42, ok: R => { R.bao(3); return 'Cả hai cùng im lặng rất lâu. Người thua cười ha hả, đẩy hộp cờ sang cho ngươi. Trong hộp không chỉ có cờ.'; }, no: R => { R.hp(-0.1); return 'Ván cờ sập. Ngươi ho ra một ngụm máu: thứ bị vây trên bàn hóa ra là khí huyết của mình.'; } },
    { s: 'Nhường một quân, giữ thế', h: '+45 linh châu', ch: 0.72, ok: R => { R.chau(45); return '“Biết lùi thì đi được xa.” Ông lão búng cho ngươi một túi linh châu.'; }, no: () => 'Ông lão lắc đầu, phủi quân cờ đi như chưa từng có.' },
    { s: 'Đứng xem tới hết ván', h: '−5% khí huyết, học được cách phá trận', ok: R => { R.hp(-0.05); R.co('hieutran'); return 'Lúc ván cờ tàn, chân ngươi đã tê dại, nhưng trong đầu sáng ra cách bày trận của nơi này.'; } }] },
  qua: { img: [KN, 7], n: 'Cây ba màu quả', w: 8, t: R => 'Cây chỉ ra ba quả: đỏ, lam và vàng. Một quả chữa thương, một quả tăng lực, một quả có độc. Vết chim mổ thì quả nào cũng có.' + (R.hc(5) || R.f.cao ? ` ${R.hc(5) ? 'Thiên Nhãn nhìn thấu vỏ' : 'Dấu chân cáo dừng lâu dưới gốc'}: quả ${['đỏ', 'lam', 'vàng'][R.qd()]} có độc.` : ''), o: [0, 1, 2].map(i => ({ s: `Ăn quả ${['đỏ', 'lam', 'vàng'][i]}`, ok: R => { const k = R.qk(i); if (k === 0) { R.hp(0.35); return 'Vị ngọt lan tới đầu ngón tay. Da non mọc kín vết thương.'; } if (k === 1) { R.buff({ atk: 0.09, crit: 2 }); return 'Nóng như nuốt than. Lửa tụ về đan điền rồi ở lại đó.'; } R.hp(-0.18); return 'Đắng nghét. Ngươi nôn ra nước đen, tay chân run lẩy bẩy.'; } })) },
  khach: { img: [KN, 8], n: 'Lữ khách bị thương', w: 10, t: 'Người đàn ông tựa vào vách đá, một tay ôm bụng, tay kia nắm chặt tấm bản đồ. “Cứu ta… bản đồ này là của ngươi.”', o: [
    { s: 'Truyền chân khí cứu hắn', h: '−12% khí huyết, biết đường', ok: R => { R.hp(-0.12); R.lo(); R.hen('khachtra', 3); R.danh(3); return 'Hắn thở đều lại, dúi tấm bản đồ vào tay ngươi. Trên đó ghi rõ từng ngã rẽ phía trước.'; } },
    { s: 'Lấy bản đồ rồi đi', h: '+35 linh châu, biết đường', ok: R => { R.lo(); R.chau(35); R.hen('dongbon', 2, 1); R.danh(-4); return 'Hắn không còn sức để chửi. Trong túi còn ít linh châu, ngươi cũng lấy nốt.'; } },
    { s: 'Để lại bình nước', ok: () => 'Hắn nhìn theo ngươi, không rõ là cảm ơn hay trách.' }] },
  khachtra: { due: 1, img: [KN, 8], n: 'Gặp lại lữ khách', t: 'Hắn đã đứng dậy được, bên cạnh là hai đồng bạn. “Ta nói rồi, ta không quỵt.”', o: [
    { s: 'Nhận món đồ hắn đưa', h: 'chọn một cổ bảo', ok: R => { R.bao(3); return 'Hắn trải tấm vải ra đất: “Cả chuyến này bọn ta đào được bấy nhiêu. Chọn đi.”'; } },
    { s: 'Nhờ họ đi cùng một đoạn', h: 'giảm sát thương 6%, khí huyết tối đa +8%', ok: R => { R.buff({ red: 0.06, hp: 0.08 }); return 'Bốn người thay nhau canh. Lâu lắm rồi ngươi mới được nhắm cả hai mắt.'; } },
    { s: 'Chia nhau bữa ăn', h: '+30% khí huyết', ok: R => { R.hp(0.3); return 'Thịt khô nướng lại, canh nấu trong mũ sắt. Ngon hơn cả yến tiệc.'; } }] },
  dongbon: { due: 1, img: [KN, 8], n: 'Đồng bọn của hắn', t: 'Ba người chặn lối, mắt đỏ ngầu. “Huynh đệ ta chết bên vách đá, trong tay còn nắm mảnh giấy rách. Là ngươi?”', o: [
    { s: 'Đánh', h: 'đánh tinh anh, thắng chọn cổ bảo', ok: R => { R.danhnhau('tinh', 'Kẻ Báo Thù'); return 'Không ai nói thêm. Người đi đầu rút đao trước.'; } },
    { s: 'Ném lại 80 linh châu', need: du(80), ok: R => { R.chau(-80); return 'Họ nhìn túi tiền, rồi nhìn nhau. Người chết không tiêu được tiền, người sống thì có.'; } },
    { s: 'Chối', h: 'hụt thì bị đánh úp', ch: 0.4, ok: () => 'Giọng ngươi không run chút nào. Họ tránh đường.', no: R => { R.hp(-0.1); R.danhnhau('tinh', 'Kẻ Báo Thù'); return '“Vậy sao bản đồ của nó lại ở trong áo ngươi?” Một nhát từ phía sau.'; } }] },
  vac: { img: [KN, 9], n: 'Vạc đang sôi', w: 8, t: 'Không có ai trông lửa. Nước trong vạc đổi màu theo từng nhịp thở, thơm như thuốc mà tanh như máu.', o: [
    { s: 'Uống một ngụm', h: 'khí huyết tối đa +12%, công +5% · hụt −18% khí huyết', ch: 0.55, ok: R => { R.buff({ hp: 0.12, atk: 0.05 }); return 'Bỏng rát, rồi êm. Gân cốt kêu lên như dây đàn vừa được lên lại.'; }, no: R => { R.hp(-0.18); return 'Đây là nước rửa xương của ai đó. Ngươi nằm một lúc mới ngồi dậy nổi.'; } },
    { s: 'Ném một cổ bảo vào', h: 'đổi lấy món hiếm hơn', need: coBao, ok: R => { const a = R.mat(1), b = R.cho(null, 2); return `${a} chìm xuống, nước đổi sang màu vàng. Nổi lên lại là ${b || 'một nắm linh châu'}.`; } },
    { s: 'Thêm 35 linh châu làm thuốc dẫn', h: '+40% khí huyết', need: du(35), ok: R => { R.chau(-35); R.hp(0.4); return 'Linh châu tan vào nước, mùi tanh biến mất. Lần này đúng là thuốc.'; } }] },
  cau: { img: [KN, 10], n: 'Rương giữa cầu dây', w: 9, t: 'Cầu dây mục treo trên vực, chính giữa là một chiếc rương. Kẻ đặt nó ở đó hẳn rất hiểu lòng người.', o: [
    { s: 'Chạy thật nhanh', h: 'chọn cổ bảo · hụt −22% khí huyết', ch: R => 0.5 + (R.hc(10) ? 0.2 : 0), ok: R => { R.bao(3); return 'Ván gãy sau gót chân từng tấm một. Ngươi lăn vào bờ, tay vẫn ôm rương.'; }, no: R => { R.hp(-0.22); return 'Ván gãy trước khi chân kịp nhấc. Ngươi bám được vào dây, rương thì không.'; } },
    { s: 'Bò từng bước', h: '−8% khí huyết, +40 linh châu', ok: R => { R.hp(-0.08); R.chau(40); return 'Mất nửa ngày, rách hai đầu gối. Rương nặng quá nên ngươi chỉ vơ được một nắm.'; } },
    { s: 'Chặt dây cho rương rơi', h: '+80 linh châu', ch: 0.4, ok: R => { R.chau(80); return 'Rương vướng vào gờ đá ngay dưới chân. Ngươi thò tay là lấy được.'; }, no: () => 'Rất lâu sau mới nghe tiếng rương chạm đáy.' }] },
  trung: { img: [KN, 11], n: 'Quả trứng ấm', w: 8, t: 'Trong ổ tro nguội có một quả trứng còn ấm, vỏ ánh vảy. Áp tai vào nghe được nhịp tim.', o: [
    { s: 'Ấp trong ngực áo', h: 'mỗi phòng −3% khí huyết, giữ tới cuối đường', ok: R => { R.co('trung'); return 'Nó nặng hơn vẻ ngoài. Hơi ấm của ngươi bị hút đi từng chút, đổi lại nhịp tim kia đập mạnh hơn.'; } },
    { s: 'Đập lấy tinh huyết', h: 'khí huyết tối đa +15%', ok: R => { R.buff({ hp: 0.15 }); R.co('trungvo'); R.danh(-3); return 'Tinh huyết nóng chảy qua cổ họng. Xa xa có tiếng gầm, như thể ai đó vừa mất con.'; } },
    { s: 'Vùi lại vào tro', h: '+ kinh nghiệm', ok: R => { R.kn(0.005); R.danh(2); return 'Tro ấm lên một chút, như một lời cảm ơn.'; } }] },
  dongbau: { img: [S2, 3], n: 'Động báu xương khô', w: 8, t: 'Vàng bạc phủ kín sàn, trên mỗi đống vàng là một bộ xương. Không bộ nào có vết thương.', o: [
    { s: 'Vơ đầy tay', h: '+100 linh châu, mang lời nguyền', ok: R => { R.chau(100); R.nguyen('tham'); return 'Vàng dính vào da như keo. Ngươi hiểu vì sao họ không đứng dậy nữa.'; } },
    { s: 'Chỉ nhặt một viên', h: '+25 linh châu', ok: R => { R.chau(25); return 'Ngươi chọn viên nhỏ nhất, đặt lại một viên đá cho đủ số. Không có gì đuổi theo.'; } },
    { s: 'Chôn cất họ', h: '−6% khí huyết, giải lời nguyền', ok: R => { R.hp(-0.06); R.giai(); R.danh(3); R.kn(0.006); return 'Đào tới bộ cuối cùng thì vàng cũng tan thành cát. Có tiếng nhiều người cùng thở phào.'; } }] },
  mo: { img: [S1, 11], n: 'Ngôi mộ không tên', w: 8, t: 'Bia mộ trống trơn, chỉ có một nắm đất mới. Trên bia đặt sẵn một cây bút.', o: [
    { s: 'Viết tên mình lên bia', h: 'công, khí huyết +10% · hụt thì mang lời nguyền', ch: 0.5, ok: R => { R.buff({ atk: 0.1, hp: 0.1 }); return 'Chữ vừa khô thì biến mất. Có thứ gì đó đã chết thay ngươi.'; }, no: R => { R.nguyen('tu'); return 'Chữ thấm sâu vào đá. Ngực ngươi nặng thêm một khối, đúng bằng tấm bia.'; } },
    { s: 'Đào mộ', h: 'chọn cổ bảo, mang lời nguyền', ok: R => { R.bao(3); R.nguyen('oan'); R.danh(-3); return 'Quan tài rỗng, chỉ có đồ tùy táng. Lúc ngươi đi, trên đất có hai hàng dấu chân.'; } },
    { s: 'Thắp một nén nhang', h: '+14% khí huyết', ok: R => { R.hp(0.14); return 'Khói nhang bay ngang rồi quấn lấy vết thương của ngươi. Không rõ ai đang cảm ơn ai.'; } }] },
  tamma: { img: [S1, 10], n: 'Tiếng nói trong đầu', w: 8, t: 'Một giọng nói giống hệt ngươi: “Đi tiếp làm gì? Quay về vẫn còn sống. Người thân vẫn còn đợi.”', o: [
    { s: 'Cãi lại tới cùng', h: 'chí mạng +6% · hụt −12% khí huyết', ch: 0.6, ok: R => { R.buff({ crit: 6 }); return '“Vậy ngươi tới đây làm gì?” Ngươi trả lời được. Giọng kia im bặt.'; }, no: R => { R.hp(-0.12); return 'Ngươi cãi tới lúc nhận ra mình đang đứng sát mép vực.'; } },
    { s: 'Ngồi xuống nghe cho hết', h: '+18% khí huyết, −20 linh châu', ok: R => { R.hp(0.18); R.chau(-20); return 'Nói hết rồi nó cũng mệt. Lúc đứng dậy, túi linh châu nhẹ đi một ít, lòng cũng vậy.'; } },
    { s: 'Đưa cho nó một món đồ làm bạn', h: 'mất một cổ bảo, công, khí huyết +12%', need: coBao, ok: R => { const a = R.mat(); R.buff({ atk: 0.12, hp: 0.12 }); return `Ngươi đặt ${a} xuống đất. Giọng nói kia lần đầu tiên không biết đáp thế nào.`; } }] },
  be: { img: [S1, 0], n: 'Lều tuyết có ánh đèn', w: 7, t: 'Giữa bí cảnh lại có một căn lều phủ tuyết, bên trong có ánh đèn và mùi cháo. Cửa khép hờ.', o: [
    { s: 'Vào xin một bát', h: '+30% khí huyết · có thể là bẫy', ch: 0.68, ok: R => { R.hp(0.3); return 'Bà lão múc cháo không hỏi tên. Ra khỏi cửa ngoảnh lại, chỉ còn một mô tuyết.'; }, no: R => { R.danhnhau('quai'); return 'Trong nồi không phải cháo. Bà lão quay lại, miệng rách tới mang tai.'; } },
    { s: 'Đặt 25 linh châu trước cửa rồi đi', need: du(25), h: 'chọn một cổ bảo thường', ok: R => { R.chau(-25); R.cho(null, 1); return 'Đi được mười bước thì cửa mở, có người đặt ra một gói giấy, không nói gì.'; } },
    { s: 'Đi vòng', ok: () => 'Mùi cháo theo ngươi một quãng dài rồi mới tan.' }] },
};
export const EV_ID = Object.keys(EV);
// ---------- NGŨ HÀNH ----------
export const NH = { kim: ['金', 'Kim', '#f2e6c0', '#a89048'], thuy: ['水', 'Thủy', '#8fc8ff', '#22508a'], moc: ['木', 'Mộc', '#9fe08a', '#2a6a30'], hoa: ['火', 'Hỏa', '#ff9a78', '#a02a18'], tho: ['土', 'Thổ', '#e8b878', '#7a4a1c'] };
export const NH_ID = Object.keys(NH), SINH = { kim: 'thuy', thuy: 'moc', moc: 'hoa', hoa: 'tho', tho: 'kim' }, KHAC = { kim: 'moc', moc: 'tho', tho: 'thuy', thuy: 'hoa', hoa: 'kim' };
export const QUAI = ['☰', '☱', '☲', '☳', '☴', '☵', '☶', '☷'], QUAI_N = ['Càn', 'Đoài', 'Ly', 'Chấn', 'Tốn', 'Khảm', 'Cấn', 'Khôn'];
