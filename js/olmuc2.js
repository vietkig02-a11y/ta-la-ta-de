// ============================================================
// HIỆU ỨNG RIÊNG CỦA CÁC TRANG PHỤC THEO TỪNG NHÂN VẬT (bản Online), olmuc.js ghép vào bảng chung
//  ve Ngọc Thiền Hắc Y (Tạ Diệm): tối giản, chỉ một con ve ngọc bên vai, một vòng sóng mảnh lướt qua dưới chân, gợn nước theo bước
//  lt, lu Long Thần Giáng Thế (Tạ Diệm vàng, Cơ Vân Đào xanh): long hoàn đội hỏa châu sau lưng, rồng nhỏ bay cuộn quanh thân đuổi long châu, mây lành dưới chân, vảy vàng và lửa bay lên. Bản xanh nhuộm ngay trong máy từ tranh vàng, khỏi tải thêm
//  nk Kim Ô Chiến Giáp (Ngụy Khi Sương): đôi cánh nắng vàng vỗ nhẹ, vầng nhật kim ô, lông vũ và tàn lửa
//  nl Tố Nguyệt Vân Sa (Ngụy Khi Sương): vầng trăng tròn đỡ sen trắng, dải lụa trắng vắt vòng trên đầu, cánh sen, hạt ngọc
//  tt Ngân Sa Kim Điệp (Tần Tâm Từ): vòng hoa vàng treo chuỗi ngọc, bướm vàng bướm bạc lượn quanh
//  tu Bạch Lộc Linh Vũ (Tạ Đạo Uẩn): linh ảnh bạch lộc sau lưng, hươu nhỏ bằng ánh sáng chạy vòng quanh
//  dh Tinh Hà Dạ Vũ (Dục Hồng Nhan): tinh vân xoáy sau lưng, dải lụa sao vắt vòng trên đầu, sao chổi bay vòng, sao nhấp nháy
//  cv Tử Vi Tinh Bàn (Cơ Vân Đào): tinh bàn ba vòng quay ngược chiều nhau, hành tinh nhỏ bay quanh
//  tl Bích Đào Điệp Mộng (bốn nữ): cành đào uốn vòng sau lưng, bướm ánh sáng, cánh đào, lá non
//  yv Yên Vũ Mặc Tán (Tạ Đạo Uẩn): ô mực mở sau vai xoay chậm, lụa san hô và lụa thủy mặc bay, én mực lượn, giọt ngọc
//  bt Băng Phách Ngọc Tiêu (Tần Tâm Từ): vòng băng tinh cành tuyết tùng, lụa băng, bướm băng, hoa tuyết
//  th Tinh Hoàn Huyễn Mộng (Dục Hồng Nhan): tinh hoàn tím viền vàng lơ lửng trên đầu, lụa pha lê tím, vòng kim quang xoắn bay quanh
//  nm Hồng Mai Ánh Tuyết (bốn nữ): vòng cành mai già sau lưng, lụa trắng hồng viền vàng, cánh mai, bướm trắng
//  lk Hồng Trần Lãng Khách (hai nam): vòng mực in bóng núi sau lưng, vạt áo rách tung bay, tàn lửa, lá phong
//  tv Tuyết Hồ Vân Thường (Tạ Đạo Uẩn): chín đuôi hồ ly trắng xòe sau lưng đung đưa, lụa lam viền ren, tiểu hồ ly chạy quanh, hồng bạch
//  hd Dạ Yến Tường Vi (Ngụy Khi Sương): cửa hoa gai ôm trăng tím, sa tanh tím, quạ đêm, lông vũ, hồng tím
//  hl Dạ Hồ Linh Diệm (Tần Tâm Từ): chín đuôi hồ hỏa xanh cháy sau lưng, lụa nguyệt tướng, hồ hỏa, mặt nạ cáo vàng
//  bh Bích Hải Triều Sinh (Tạ Đạo Uẩn): sóng cuộn vòng ôm vỏ trai ngọc, lụa nước, cá tiên, bong bóng
//  tr Trúc Ảnh Kim Mặc (Dục Hồng Nhan): vòng mực dát vàng có trúc vươn qua, lụa ngà mây mực, hạc vàng, lá trúc vàng
//  ta Thanh Loan Vũ Y (Tần Tâm Từ): đôi cánh dây vàng kết lông phỉ thúy, lụa lam ngọc, tiểu thanh loan, hoa lam, lông loan
//  ks Kim Sa Vũ Lạp (Ngụy Khi Sương): trăng vàng giữa hai khóm trúc phủ voan, sa trắng rắc kim sa, kiếm bạc, đom đóm, lá trúc
//  lm Lam Tinh Ngân Sa (Dục Hồng Nhan): vòng bạc nạm tám lam tinh, sa tanh trắng, lam tinh, sao lam, lá bạc
//  tc Tố Y Trà Vận (Dục Hồng Nhan): vòng khói trà kết hoa trà trắng, lụa mộc, bướm trắng, hoa trà
//  pt Hải Nguyệt Phi Thiên (Tạ Đạo Uẩn): kim hoàn bích họa cánh sen lửa lam, lụa phi thiên ba màu, đàn vàng, chuông, sen
//  tn Nguyệt Nha Thiên Nga (Tần Tâm Từ): đôi cánh thiên nga vỗ nhịp dưới trăng bạc, lụa lông vũ, thiên nga ánh sáng
//  kt Phỉ Thúy Khổng Tước (Dục Hồng Nhan): đuôi khổng tước xòe lay động, lụa lục mắt công, tiểu khổng tước
//  sh Ngân Tuyến Sương Hoa (Ngụy Khi Sương): băng hoa sáu cánh, lụa băng, bướm băng, mảnh băng
//  tq Thiên Quang Vô Tướng (Tạ Đạo Uẩn): kim luân mặt trời, lụa ngà viền vàng, bồ câu ánh sáng, lông vàng
//  so Xích Châu San Hô (Ngụy Khi Sương): vòng san hô đỏ treo ngọc trai, lụa đỏ, hải mã, sao biển
//  dy Xuân Yến Đào Sa (Tần Tâm Từ): vòng cành đào nơ hồng, lụa hồng lục đuôi én, chim yến, bướm
//  hv Thiên Thanh Hạc Vũ (Tạ Đạo Uẩn): vòng mây có đôi tiên hạc chầu hồng nhật, lụa thiên thanh, hạc, mây
//  cl Cẩm Lý Lưu Vân (Tạ Đạo Uẩn): vòng nước có đôi cẩm lý, lụa đuôi cá, cẩm lý nhỏ, bong bóng
//  hg Hải Đường Xuân Túy (Tần Tâm Từ): quạt tròn vẽ hải đường, lụa kem viền đỏ, bướm hồng, chuông vàng
//  ng Ngân Nguyệt Đoạn Y (Dục Hồng Nhan): vầng trăng bạc vắt lụa tím bạc, sa tanh bạc, bướm bạc, giọt ngân thủy, hoa bạc
//  ls Ngân Lang Tuyết Cừu (Dục Hồng Nhan): vòng cành tùng tuyết có đôi sói xám, dải lông sói, sói tuyết chạy, hoa tuyết, cành tùng
//  kv Thiên Kỳ Ngân Vũ (Dục Hồng Nhan): đôi cánh bạc ôm vòng quân cờ, lụa lông vũ, quân cờ đen trắng, lông bạc
//  tg Tử Đằng Thánh Y (Tần Tâm Từ): vòng dây tử đằng treo chuông vàng, lụa ngà tím, chim trắng, chùm tử đằng, chuông
//  hp Hồng Phong Kim Giáp (Tần Tâm Từ): vòng lá phong giữa đôi chiến kỳ, lụa đỏ, hồng ưng, mũi thương vàng, lá phong
//  lh Lê Hoa Vân Cẩm (Tạ Đạo Uẩn, Ngụy Khi Sương): vòng bạc kết cành lê rủ ngọc trai, lụa lam xám, chuồn chuồn bạc, hoa lê, chuỗi ngọc
//  tm Thiền Tâm Ngọc Địch (Tạ Đạo Uẩn): vòng bát quái nửa vàng nửa lam, lụa trắng sen xanh, sen đăng, chuỗi hạt, lá bồ đề
//  dx Đan Thanh Họa Ảnh (Tạ Đạo Uẩn): cuộn tranh sơn thủy uốn vòng, lụa mực ngọc, chim bói cá, vệt mực, hoa ly đỏ
//  do Đô Thị Tu Tiên (Tạ Đạo Uẩn): cửa sổ tròn nhìn ra thành phố đêm trăng, dải đèn phố, trang giấy, bút máy, đồng hồ, ô kính
//  kl Kim Liên Bảo Kính (Ngụy Khi Sương): vòng gương cổ chạm kim liên, lụa ngà viền ngọc, bảo kính, sen vàng, cánh sen
//  lb Thương Lan Kiếm Vũ (Ngụy Khi Sương): đôi thủy long ôm minh châu, lụa sóng biếc, cá chuồn, vỏ trai ngọc, giọt nước
//  xv Xích Văn Huyền Bào (Tạ Diệm): năm ma kiếm bị xích, lụa cháy xích văn, huyết kiếm, phù văn, mắt xích, lửa
//  hr Hồng Trần Dạ Yến (Dục Hồng Nhan, Tạ Đạo Uẩn): vòng hồng gai vắt lụa đỏ rượu, sa tanh thêu hồng, bướm đỏ, đóa hồng, nơ lụa, cánh hồng
//  mk Mặc Kim Thư Sam (Dục Hồng Nhan, Tạ Đạo Uẩn): cổng tròn giá sách gỗ mun, lụa bút mặc, sách cổ vỗ cánh, nút đồng tâm vàng hồng, thẻ tre, trang giấy
//  nh Tinh Lộ Lưu Sa (Ngụy Khi Sương): vòng cành bạc kết giọt pha lê vắt sa trắng, sa xếp ly, chim ruồi pha lê, giọt pha lê, cành bạc, đom đóm
//  lg Kim Linh Hồng Tuyến (Tần Tâm Từ): vòng vàng đôi cánh lông vũ, trăng khuyết, cầu hương, chỉ đỏ, bồ câu trắng, nút đồng tâm, chuông vàng
//  ka Kim Hạnh Thu Ca (Ngụy Khi Sương): đôi cành bạch quả kết vương miện, sa hổ phách, oanh vàng, lá bạch quả, nút dây đỏ, con thoi chỉ vàng
//  ul U Lan Dạ Điệp (Dục Hồng Nhan): đôi cánh bướm đêm gân vàng, lụa lam tím thêu lan, dạ điệp, hoa lan, chuỗi ngọc, cánh lan
//  da Huyền Sa Dạ Ảnh (Tần Tâm Từ): trăng khuyết bạc có đôi mèo đen, sa tanh tím thêu trăng, mèo đêm, chuông bạc, trăng nhỏ, lông vũ tím
//  bd Lam Điệp Bách Hợp (Tạ Đạo Uẩn): vòng thủy tinh nước chảy, bách hợp trắng, đôi lam điệp, ren trắng, giọt ngọc lam, cánh hoa
//  hy Huyết Điệp Hồ Cơ (Tạ Đạo Uẩn): đôi đuôi cáo tuyết ôm huyết nguyệt, bách hợp nhụy đỏ, chuỗi ngọc trai, huyết điệp, lửa hồ
//  lv Thanh Ngọc Vân Thủy (Tạ Đạo Uẩn): vòng ngọc thanh chạm mây, lụa biếc, mây trắng viền vàng, hạc giấy, ngọc bội, hoa mai
//  bl Hồng Lăng Bạch Yến (Tạ Đạo Uẩn): lồng vàng mở cửa, lụa đỏ, sơn trà, đôi bạch yến, chuông vàng, lông vũ
//  vh Bạch Hoa Vân Mộng (Dục Hồng Nhan): vòng cẩm tú cầu, trăng bạc đỡ ngọc, cánh sa mây, lam yến, cụm mây, hoa bốn cánh
//  ld Lam Ảnh Cuồng Đao (Tạ Diệm): đôi cuồng đao lam ngọc, sóng dữ viền vàng, lam ưng, mảnh đao tinh, hồ lô, đầu sóng
//  yc Yên Chi Linh Hồ (Tạ Đạo Uẩn, Dục Hồng Nhan): ô lụa đỏ vẽ mộc lan, đôi đuôi cáo trắng, tua vàng, bạch hồ, mộc lan, ô nhỏ, cánh hoa
//  hc Tử Sa Triều Ca (Dục Hồng Nhan): vòng sóng tím, trăng vàng ngậm ngọc, ốc xà cừ, cá tiên, trăng treo sao, giọt nước ngậm ngọc
//  gm Giang Sơn Mặc Vận (Tạ Đạo Uẩn, Dục Hồng Nhan): trục họa sơn thủy, mặt trời vàng, mai vàng, hạc giấy, bút lông, cụm mây
//  tp Tuyết Phiến Linh Lung (Tạ Đạo Uẩn): vòng quạt trắng, phù dung, tua lụa, hạc giấy, quạt xếp, lông vũ
//  hu Huyền Lân Dạ Kiếm (Tạ Đạo Uẩn): đôi kim long, lam châu, lửa xanh, mây vàng, tiểu kim long, long châu, vảy vàng
//  dm Đào Đăng Miên Mộng (Tạ Đạo Uẩn): cành đào, quạt giấy, đèn lồng, nơ hồng, mèo trắng, hoa đào
//  xu Thiên Xứng Lưu Quang (Tạ Đạo Uẩn, Tần Tâm Từ): tinh bàn vàng hồng, cán cân, sao pha lê, bồ câu trắng, lông vũ
//  ly Lưu Ly Phi Dực (Tạ Đạo Uẩn, Tần Tâm Từ): đôi cánh lưu ly vỗ nhịp (nhìn lưng thì phủ lên lưng), băng điểu, lông băng, hoa tuyết, giọt pha lê
//  Tranh Gemini: olu_k<mã>_v vòng dưới chân · _b dấu chân 4 × 4 khung · _l tranh sau lưng · _h mảnh bay quanh, 8 nhịp × 4 loại (tu: hươu chạy, ve: ve vỗ cánh 4 × 4 khung) · olu_klt_r rồng nhỏ 12 nhịp xếp dọc
// ============================================================
import { art as anh } from './olart.js?v=742025';

export const RI = { atadiem: 've', ltadiem: 'lt', lcovandao: 'lu', anguykhisuong: 'nk', bnguykhisuong: 'nl', cnguykhisuong: 'tl', atantamtu: 'tt', ctantamtu: 'tl', atadaouan: 'tu', btadaouan: 'tl', aduchongnhan: 'dh', cduchongnhan: 'tl', acovandao: 'cv', ctadaouan: 'nl', ftadaouan: 'yv', btantamtu: 'bt', bduchongnhan: 'th', btadiem: 'lk', bcovandao: 'lk', enguykhisuong: 'nm', etantamtu: 'nm', educhongnhan: 'nm', etadaouan: 'nm', gtadaouan: 'tv', itadaouan: 'bh', fnguykhisuong: 'hd', ftantamtu: 'hl', fduchongnhan: 'tr', rtantamtu: 'ta', rnguykhisuong: 'ks', rduchongnhan: 'lm', nduchongnhan: 'tc', rtadaouan: 'pt', ntantamtu: 'tn', oduchongnhan: 'kt', nnguykhisuong: 'sh', ntadaouan: 'tq', onguykhisuong: 'so', otantamtu: 'dy', otadaouan: 'hv', ptadaouan: 'cl', ptantamtu: 'hg', gduchongnhan: 'ng', iduchongnhan: 'ls', pduchongnhan: 'kv', gtantamtu: 'tg', itantamtu: 'hp', utadaouan: 'lh', unguykhisuong: 'lh', wtadaouan: 'tm', ytadaouan: 'dx', ltadaouan: 'do', gnguykhisuong: 'kl', inguykhisuong: 'lb', gtadiem: 'xv', '1duchongnhan': 'hr', '1tadaouan': 'hr', '2duchongnhan': 'mk', '2tadaouan': 'mk', pnguykhisuong: 'nh', utantamtu: 'lg', wnguykhisuong: 'ka', lduchongnhan: 'ul', wtantamtu: 'da', '3tadaouan': 'bd', '4tadaouan': 'hy', '5tadaouan': 'lv', '6tadaouan': 'bl', uduchongnhan: 'vh', etadiem: 'ld', '7tadaouan': 'yc', '7duchongnhan': 'yc', '3duchongnhan': 'hc', '8tadaouan': 'gm', '8duchongnhan': 'gm', '9tadaouan': 'tp', Atadaouan: 'hu', Btadaouan: 'dm', Ctadaouan: 'xu', Ctantamtu: 'xu', Dtadaouan: 'ly', Dtantamtu: 'ly' };   // chữ đầu mã ngoại hình + nhân vật → mã hai chữ
export const KIEU2 = { thuphong: 've', longthan: 'lt', kimo: 'nk', nguyetlien: 'nl', kimdiep: 'tt', bachloc: 'tu', tinhha: 'dh', tuvi: 'cv', bichdao: 'tl', yenvu: 'yv', bangtieu: 'bt', tinhhoan: 'th', ngocmai: 'nm', langkhach: 'lk', tuyetho: 'tv', dayen: 'hd', linhho: 'hl', bichhai: 'bh', truckim: 'tr', thanhloan: 'ta', satlap: 'ks', lamtinh: 'lm', tratien: 'tc', phithien: 'pt', thiennga: 'tn', khongtuoc: 'kt', suonghoa: 'sh', thienquang: 'tq', sanho: 'so', daoyen: 'dy', hacvu: 'hv', camly: 'cl', haiduong: 'hg', nganguyet: 'ng', nganlang: 'ls', thienky: 'kv', tudang: 'tg', hongphong: 'hp', lehoa: 'lh', thientam: 'tm', danthanh: 'dx', dothi: 'do', kimlien: 'kl', thuonglan: 'lb', xichvan: 'xv', hongtran: 'hr', mackim: 'mk', tinhlo: 'nh', kimlinh: 'lg', kimhanh: 'ka', ulan: 'ul', daanh: 'da', lamdiep: 'bd', huyetdiep: 'hy', vanthuy: 'lv', honglang: 'bl', vanmong: 'vh', lamdao: 'ld', yenchi: 'yc', trieuca: 'hc', giangson: 'gm', tuyetphien: 'tp', huyenlan: 'hu', daomong: 'dm', thienxung: 'xu', luuly: 'ly' };
export const kieuCos = (id, cls) => id === 'longthan' && cls === 'covandao' ? 'lu' : KIEU2[id];
// tranh vàng đổi sang lam bạc theo độ sáng: tên bắt đầu bằng dấu ~ · mỗi lần gọi cách nhau 30 phần nghìn giây mới đổi một tờ, xong thì giữ lại
const XANH = new Map(), BX = [[0, 10, 26, 58], [0.3, 38, 92, 160], [0.55, 110, 176, 226], [0.78, 206, 236, 250], [1.01, 255, 255, 255]]; let LX = null, xT = 0;
export function tranh(n) {
  if (n[0] !== '~') return anh(n); let c = XANH.get(n); if (c) return c; const im = anh(n.slice(1)), t = performance.now(); if (!im || !im.width || t - xT < 30) return null; xT = t;
  if (!LX) { LX = new Uint8Array(768); for (let i = 0; i < 256; i++) { const v = i / 255; let j = 1; while (BX[j][0] < v) j++; const a = BX[j - 1], b = BX[j], k = (v - a[0]) / (b[0] - a[0]); for (let q = 0; q < 3; q++) LX[i * 3 + q] = a[q + 1] + (b[q + 1] - a[q + 1]) * k; } }
  const w = im.width, h = im.height, m = document.createElement('canvas'); m.width = w; m.height = h; const g = m.getContext('2d', { willReadFrequently: true }); if (!g) return im; g.drawImage(im, 0, 0); const I = g.getImageData(0, 0, w, h), d = I.data;
  for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const l = Math.max(0, Math.min(255, (d[i] * 0.5 + d[i + 1] * 0.4 + d[i + 2] * 0.1 - 20) * 1.133)) | 0; d[i] = LX[l * 3]; d[i + 1] = LX[l * 3 + 1]; d[i + 2] = LX[l * 3 + 2]; }
  g.putImageData(I, 0, 0); c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(m, 0, 0); XANH.set(n, c); return c;
}
const MA = [...Object.values(KIEU2), 'lu'], bang = f => Object.fromEntries(MA.map(k => [k, f(k)])), TEN = k => k === 'lu' ? '~olu_klt' : `olu_k${k}`, CX = { lt: 0.64, lu: 0.64, ve: 0.5, nk: 0.668, nl: 0.655, tt: 0.655, tu: 0.66, dh: 0.66, cv: 0.64, tl: 0.67, yv: 0.655, bt: 0.655, th: 0.655, nm: 0.655, lk: 0.655, tv: 0.655, hd: 0.655, hl: 0.655, bh: 0.655, tr: 0.655, ta: 0.611, ks: 0.61, lm: 0.68, tc: 0.68, pt: 0.655, tn: 0.66, kt: 0.65, sh: 0.68, tq: 0.69, so: 0.69, dy: 0.58, hv: 0.68, cl: 0.65, hg: 0.68, ng: 0.655, ls: 0.63, kv: 0.65, tg: 0.645, hp: 0.63, lh: 0.675, tm: 0.685, dx: 0.65, do: 0.695, kl: 0.672, lb: 0.685, xv: 0.695, hr: 0.668, mk: 0.647, nh: 0.628, lg: 0.66, ka: 0.635, ul: 0.684, da: 0.657, bd: 0.677, hy: 0.69, lv: 0.677, bl: 0.688, vh: 0.695, ld: 0.682, yc: 0.668, hc: 0.65, gm: 0.66, tp: 0.64, hu: 0.63, dm: 0.665, xu: 0.67, ly: 0.696 };
export const VONG2 = bang(k => `${TEN(k)}_v`), CO2 = bang(k => k === 'nk' || k === 'lt' || k === 'lu' ? 168 : 162), QUAY2 = { ve: 0, lt: 0.26, lu: -0.26, nk: 0.24, nl: -0.2, tt: 0.18, tu: -0.18, dh: 0.34, cv: 0.24, tl: 0.2, yv: 0.2, bt: -0.2, th: 0.3, nm: 0.18, lk: -0.34, tv: 0.18, hd: -0.2, hl: 0.34, bh: -0.24, tr: 0.2, ta: 0.2, ks: 0.16, lm: -0.22, tc: 0.14, pt: 0.24, tn: -0.16, kt: 0.2, sh: -0.18, tq: 0.26, so: 0.2, dy: -0.2, hv: 0.24, cl: 0.3, hg: 0.2, ng: -0.16, ls: 0.2, kv: 0.16, tg: 0.2, hp: 0.24, lh: -0.18, tm: 0.18, dx: -0.2, do: 0.12, kl: 0.2, lb: 0.26, xv: -0.22, hr: -0.16, mk: 0.14, nh: 0.2, lg: -0.18, ka: 0.2, ul: 0.22, da: -0.2, bd: 0.2, hy: -0.18, lv: 0.18, bl: -0.2, vh: 0.16, ld: -0.34, yc: 0.2, hc: -0.2, gm: 0.14, tp: -0.18, hu: 0.3, dm: 0.18, xu: -0.16, ly: 0.24 };
export const SG2 = { ve: ['190,250,226,0.4', '90,200,160,0.14', '40,120,90,0'], lt: ['255,240,186,0.8', '244,178,58,0.38', '160,84,10,0'], lu: ['220,244,255,0.8', '84,168,255,0.38', '20,80,200,0'], nk: ['255,236,170,0.8', '255,170,50,0.38', '190,90,0,0'], nl: ['246,255,252,0.78', '186,232,222,0.34', '130,200,200,0'], tt: ['255,240,200,0.72', '236,190,90,0.32', '60,60,140,0'], tu: ['240,250,255,0.78', '160,214,255,0.36', '110,170,240,0'], dh: ['190,190,255,0.7', '96,84,220,0.4', '40,30,130,0'], cv: ['226,200,255,0.72', '144,84,220,0.38', '70,30,130,0'], tl: ['255,240,244,0.74', '255,168,196,0.32', '150,230,190,0'], yv: ['228,224,255,0.76', '140,132,232,0.36', '60,50,150,0'], bt: ['236,252,255,0.78', '140,220,250,0.36', '60,150,220,0'], th: ['228,208,255,0.74', '142,92,232,0.4', '50,20,130,0'], nm: ['255,244,246,0.76', '255,176,190,0.32', '220,90,110,0'], lk: ['255,238,232,0.7', '214,96,88,0.3', '90,6,16,0'], tv: ['255,248,252,0.76', '255,196,216,0.32', '140,190,250,0'], hd: ['226,200,255,0.7', '132,66,214,0.4', '40,10,90,0'], hl: ['206,238,255,0.76', '66,146,255,0.42', '20,40,170,0'], bh: ['232,248,255,0.76', '120,190,255,0.36', '110,90,220,0'], tr: ['255,246,216,0.74', '226,178,84,0.34', '80,56,20,0'], ta: ['210,250,255,0.74', '60,190,210,0.38', '20,70,170,0'], ks: ['255,250,226,0.76', '236,206,140,0.34', '150,110,50,0'], lm: ['240,252,255,0.78', '130,220,240,0.34', '120,130,220,0'], tc: ['255,255,255,0.72', '190,212,232,0.32', '120,150,180,0'], pt: ['250,230,255,0.72', '170,120,240,0.38', '60,60,190,0'], tn: ['255,255,255,0.78', '180,216,250,0.34', '110,160,220,0'], kt: ['240,255,220,0.72', '60,200,140,0.38', '10,90,80,0'], sh: ['246,252,255,0.78', '130,200,255,0.38', '50,110,220,0'], tq: ['255,252,232,0.8', '255,214,120,0.38', '200,130,40,0'], so: ['255,234,206,0.74', '246,110,70,0.38', '130,10,20,0'], dy: ['255,246,244,0.76', '255,180,180,0.32', '150,220,180,0'], hv: ['255,255,255,0.78', '150,206,250,0.36', '60,120,200,0'], cl: ['255,250,246,0.76', '255,160,130,0.32', '90,180,240,0'], hg: ['255,246,226,0.74', '255,160,140,0.34', '200,60,80,0'], ng: ['250,246,255,0.78', '206,192,240,0.34', '130,110,180,0'], ls: ['244,250,255,0.74', '166,190,224,0.36', '70,90,130,0'], kv: ['255,255,255,0.78', '186,212,246,0.34', '90,120,170,0'], tg: ['250,238,255,0.76', '190,134,246,0.36', '110,60,190,0'], hp: ['255,240,196,0.76', '250,140,60,0.38', '170,30,10,0'], lh: ['255,255,255,0.78', '176,214,222,0.34', '90,140,160,0'], tm: ['255,252,236,0.78', '170,210,250,0.34', '110,150,210,0'], dx: ['232,255,246,0.74', '70,200,180,0.36', '10,90,90,0'], do: ['240,248,255,0.72', '120,170,236,0.36', '30,50,110,0'], kl: ['255,250,220,0.78', '246,208,110,0.36', '120,150,90,0'], lb: ['236,252,255,0.78', '90,200,250,0.38', '20,80,200,0'], xv: ['255,206,186,0.7', '226,50,44,0.42', '70,0,10,0'], hr: ['255,226,206,0.74', '240,70,80,0.38', '110,0,20,0'], mk: ['255,250,236,0.76', '236,186,146,0.34', '110,70,50,0'], nh: ['250,254,255,0.78', '176,220,246,0.34', '90,140,190,0'], lg: ['255,246,214,0.76', '250,96,80,0.36', '160,20,30,0'], ka: ['255,250,214,0.78', '250,196,90,0.38', '120,70,130,0'], ul: ['240,238,255,0.74', '130,116,246,0.38', '40,20,130,0'], da: ['246,238,255,0.72', '170,120,240,0.36', '50,20,90,0'], bd: ['236,252,255,0.76', '110,214,246,0.36', '20,90,150,0'], hy: ['255,238,236,0.76', '246,84,100,0.36', '120,0,30,0'], lv: ['240,255,250,0.76', '96,220,208,0.36', '10,90,110,0'], bl: ['255,248,222,0.76', '252,110,80,0.36', '150,20,20,0'], vh: ['250,253,255,0.78', '170,208,250,0.36', '70,110,190,0'], ld: ['220,250,255,0.78', '60,180,246,0.4', '0,40,110,0'], yc: ['255,240,234,0.76', '250,110,110,0.36', '140,14,34,0'], hc: ['246,240,255,0.76', '172,134,250,0.38', '70,34,150,0'], gm: ['255,254,248,0.74', '236,214,160,0.34', '120,104,150,0'], tp: ['255,255,255,0.76', '190,212,236,0.34', '90,116,150,0'], hu: ['220,236,255,0.76', '70,140,255,0.42', '10,30,140,0'], dm: ['255,248,230,0.76', '255,176,164,0.36', '190,70,96,0'], xu: ['255,250,240,0.76', '250,206,176,0.36', '170,100,90,0'], ly: ['244,252,255,0.78', '120,206,252,0.38', '20,100,190,0'] };
export const DAU2 = { ...bang(k => ({ im: `${TEN(k)}_b`, cach: 60, leo: 12, w: k === 'nk' || k === 'cv' ? 96 : 102, cx: 0.5, cy: CX[k], s: 1.5 })), ve: { im: 'olu_kve_v', cach: 60, leo: 10, w: 58, s: 1.15, gon: 1 } };   // gon: một gợn nước loang ra, không phải tờ 16 khung

export function tao({ linhAnh, daiLua, hat, sang, quan, H, SQ, art }) {
  const quang = (ctx, k, S, t, a = 0.34, r = 1) => { ctx.globalAlpha = a + 0.08 * Math.sin(t * 2); ctx.drawImage(sang(k), -100 * S * r, -168 * S * r, 200 * S * r, 194 * S * r); };
  // tranh treo sau lưng: quay nghiêng thì dẹt lại và lùi ra phía lưng
  const DET = [1, 0.84, 0.5, 0.84, 1, 0.84, 0.5, 0.84];
  function treo(ctx, S, dir, cy, f) { const k = DET[dir] || 1, sd = dir >= 1 && dir <= 3 ? 1 : dir >= 5 ? -1 : 0; ctx.save(); ctx.translate(sd * (k < 0.6 ? 19 : 12) * S, cy * S); ctx.scale(k * (dir >= 5 ? -1 : 1), 1); f(); ctx.restore(); }
  const dan = (ctx, im, w, h, al, ld, t, them = 0.24) => { ctx.globalAlpha = al; ctx.drawImage(im, -w / 2, -h / 2, w, h); if (!ld) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.max(0, them + Math.min(0.12, them * 0.6) * Math.sin(t * 2.2)); ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.globalCompositeOperation = 'source-over'; } };
  // chùm đuôi xòe từ một gốc (gốc nằm ở tâm hình, sát mép dưới): cắt thành dải ngang, càng lên ngọn càng đung đưa nhiều, hai bên phập phồng nhẹ
  function duoi(ctx, im, h, t, ld, lac, al, lua) {   // 40 khung uốn sóng dựng sẵn từng hàng điểm (chỉ dựng khung nào cần tới) nên đuôi mềm, liền mạch mà mỗi lần vẽ chỉ dán một ảnh
    const N = 40, cot = 8; let D = im.__duoi; if (!D) { const q = Math.min(1, 210 / im.height), W = Math.round(im.width * q), Hh = Math.round(im.height * q), mg = Math.ceil(W * 0.045 * lac) + 1, c = document.createElement('canvas'); c.width = (W + mg * 2) * cot; c.height = Hh * N / cot; D = im.__duoi = { c, g: c.getContext('2d'), W, H: Hh, mg, q, co: new Uint8Array(N) }; }
    const f = Math.floor(((t / (lua ? 2.6 : 3.4)) % 1 + 1) % 1 * N) % N, fw = D.W + D.mg * 2, X = f % cot * fw, Y = Math.floor(f / cot) * D.H;
    if (!D.co[f]) { D.co[f] = 1; const p = f / N * Math.PI * 2; for (let y = 0; y < D.H; y++) { const v = (y + 0.5) / D.H, u = Math.max(0, 1 - v / 0.86); D.g.drawImage(im, 0, y / D.q, im.width, 1 / D.q, X + D.mg + (Math.sin(p - v * 5.8) * 0.028 + Math.sin(p * 2 - v * 11) * 0.008) * u * lac * D.W, Y + y, D.W, 1); } }
    const w = h * fw / D.H; ctx.transform(1 + Math.sin(t * 1.1) * 0.014, 0, Math.sin(t * 0.85) * 0.035 * lac, 1 + Math.sin(t * 1.7) * 0.01, 0, 0);
    ctx.globalAlpha = al; ctx.drawImage(D.c, X, Y, fw, D.H, -w / 2, -h * 0.84, w, h); if (!ld) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (lua ? 0.26 : 0.08) + (lua ? 0.14 : 0.05) * Math.sin(t * 2.4); ctx.drawImage(D.c, X, Y, fw, D.H, -w / 2, -h * 0.84, w, h); ctx.globalCompositeOperation = 'source-over'; }
  }
  // vật bay vòng quanh thân (bướm, hành tinh, sao chổi): [hàng, cỡ, bán kính, cao, tốc độ, nhịp hình, quay theo hướng bay]
  function luon(ctx, im, L, S, t, front) { const c = im.width / 8; L.forEach(([h, w0, r0, y0, v, nh, huong], i) => { const a = t * v + i * 2.1, z = Math.sin(a); if ((z >= 0) !== front) return; const w = w0 * S * (1 + 0.17 * z), dx = -Math.sin(a) * Math.sign(v), lat = huong ? Math.sign(-dx || 1) * Math.min(1, 0.35 + Math.abs(dx) * 1.3) : 1; ctx.save(); ctx.globalAlpha = 0.98; ctx.translate(Math.cos(a) * r0 * S, (-y0 + Math.sin(t * 1.7 + i * 2) * 8) * S + z * r0 * S * SQ); ctx.scale(lat, 1); ctx.rotate(huong ? Math.sin(t * 2.1 + i) * 0.16 : 0); ctx.drawImage(im, (Math.floor(t * nh + i * 3) & 7) * c, h * c, c, c, -w / 2, -w / 2, w, w); ctx.restore(); }); }
  // mảnh nhẹ (lá, cánh hoa, lông vũ) xoáy quanh người · len: bay lên thay vì rơi
  function roi(ctx, im, H4, n, S, t, front, co, len, nh = 9) { const c = im.width / 8; for (let i = 0; i < n; i++) { const u = (t * (0.13 + i % 3 * 0.03) + H(i, 3)) % 1, a = i * 2.4 + t * (0.7 + i % 3 * 0.2), z = Math.sin(a); if ((z >= 0) !== front) continue; const r = (44 + i % 4 * 11) * S, w = (co + i % 3 * co * 0.24) * S; ctx.save(); ctx.globalAlpha = Math.sin(u * Math.PI) * 0.97; ctx.translate(Math.cos(a) * r, (len ? 4 - u * 150 : -140 + u * 146) * S + z * r * SQ); ctx.rotate(t * (0.5 + i % 3 * 0.25) + i * 2); ctx.drawImage(im, (Math.floor(t * nh + i * 3) & 7) * c, H4[i % H4.length] * c, c, c, -w / 2, -w / 2, w, w); ctx.restore(); } }
  // đôi cánh mọc từ lưng: nửa trái, nửa phải của tranh là hai cánh, gốc cánh sát đường giữa · mỗi cánh khép mở theo nhịp, quay nghiêng thì cánh bên xa hẹp lại, nhìn ngang thì cả hai cánh cùng xòe về phía sau
  function canh(ctx, im, S, t, dir, ld, h0 = 164, cao = 106) {
    const m = im.width / 2, h = h0 * S, w = h * m / im.height, d = dir >= 5 ? 8 - dir : dir, n = Math.sin(t * 2.5), vo = 1 - 0.2 * (0.5 + 0.5 * n), L = d === 0 || d === 4 ? [[-1, 0, 1, 0], [1, 0, 1, 0]] : d === 1 ? [[-1, 3, 0.58, 0], [1, 8, 0.92, 0]] : d === 3 ? [[-1, 4, 0.6, 0], [1, 7, 0.94, 0]] : [[1, 10, 0.7, -0.24], [1, 7, 0.88, 0.02]];
    ctx.save(); ctx.translate(0, (-cao + n * 1.6) * S); ctx.scale(dir >= 5 ? -1 : 1, 1); const ve = al => { ctx.globalAlpha = al; for (const [b, x, k, g] of L) { ctx.save(); ctx.translate(x * S, 0); ctx.rotate(g + b * 0.05 * n); ctx.scale(k * vo, 1); ctx.drawImage(im, b < 0 ? 0 : m, 0, m, im.height, b < 0 ? -w : 0, -h / 2, w, h); ctx.restore(); } };
    ve(0.97); if (!ld) { ctx.globalCompositeOperation = 'lighter'; ve(0.12 + 0.07 * Math.sin(t * 2.2)); ctx.globalCompositeOperation = 'source-over'; } ctx.restore();
  }
  // Long Thần: long hoàn sau lưng · rồng nhỏ cuộn từ gót lên vai, đầu đuổi theo long châu · mây lành sát đất
  const long = (ma, d) => (ctx, S, t, front, ld, dir) => {
    if (!front) { quang(ctx, ma, S, t, 0.42, 1.1); const im = tranh(d + 'olu_klt_l'); if (im) treo(ctx, S, dir, -78 + Math.sin(t * 1.3) * 1.6, () => { ctx.rotate(Math.sin(t * 0.7) * 0.05); const h = 156 * S; dan(ctx, im, h * im.width / im.height, h, 0.96, ld, t, 0.16); }); }
    const R = tranh(d + 'olu_klt_r'), B = tranh(d + 'olu_klt_h'), th = t * 1.12, lon = Math.sin(t * 0.8) * 4;
    if (R) { const fh = R.height / 12, f = Math.floor(t * 11) % 12; quan(ctx, R, f * fh, fh, ld ? 16 : 28, th, 2.95, 60 * S, 58 * S, (8 + lon) * S, (62 + lon) * S, 56 * S, front, 1); }
    if (!B) return; const c = B.width / 8, a = th + 0.5, z = Math.sin(a);
    if ((z >= 0) === front) { const w = 24 * S * (1 + 0.15 * z); ctx.save(); ctx.globalAlpha = 1; ctx.translate(Math.cos(a) * 62 * S, -(74 + lon) * S + z * 62 * S * SQ); ctx.drawImage(B, (Math.floor(t * 10) & 7) * c, c, c, c, -w / 2, -w / 2, w, w); ctx.restore(); }
    luon(ctx, B, [[2, 40, 64, 6, 0.46, 5, 1], [2, 34, 78, 14, -0.38, 5, 1]].slice(0, ld ? 1 : 2), S, t, front); roi(ctx, B, [0, 3, 0, 3], ld ? 3 : 9, S, t, front, 10, true, 8);
    if (!ld && front) hat(ctx, 8, S, t, d ? 'rgb(176,226,255)' : 'rgb(255,226,140)', 1, 132, true);
  };
  return {
    ve(ctx, S, t, front, ld, dir) {   // ve ngọc đậu lơ lửng phía sau vai: nhìn mặt thì ở sau người, nhìn lưng thì ở trước
      if (front !== (dir >= 3 && dir <= 5)) return; const im = art('olu_kve_h'); if (!im) return; const c = im.width / 4, f = Math.floor(t * 10) & 15, sd = dir >= 5 ? -1 : 1, w = 31 * S; ctx.save(); ctx.translate((dir === 0 || dir === 4 ? 40 : 36) * sd * S + Math.sin(t * 0.8) * 3 * S, (-94 + Math.sin(t * 1.6) * 5) * S); ctx.rotate(sd * 0.24 + Math.sin(t * 1.1) * 0.12); ctx.globalAlpha = 0.95; ctx.drawImage(im, (f & 3) * c, (f >> 2) * c, c, c, -w / 2, -w / 2, w, w); if (!ld) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.2 + 0.1 * Math.sin(t * 2.2); ctx.drawImage(im, (f & 3) * c, (f >> 2) * c, c, c, -w / 2, -w / 2, w, w); } ctx.restore();
    },
    lt: long('lt', ''), lu: long('lu', '~'),
    nk(ctx, S, t, front, ld, dir) {
      if (!front) { quang(ctx, 'nk', S, t, 0.44, 1.08); const im = art('olu_knk_l'); if (im) treo(ctx, S, dir, -92, () => { const h = 122 * S, w = h * im.width / im.height, vo = 1 - 0.13 * (0.5 + 0.5 * Math.sin(t * 2.6)), m = im.width / 2; ctx.translate(0, Math.sin(t * 2.6 + 0.6) * 2.4 * S); const ve = (al) => { ctx.globalAlpha = al; for (const s of [-1, 1]) { ctx.save(); ctx.scale(vo, 1); ctx.transform(1, s * -0.05 * Math.sin(t * 2.6), 0, 1, 0, 0); ctx.drawImage(im, s < 0 ? 0 : m, 0, m, im.height, s < 0 ? -w / 2 : 0, -h / 2, w / 2, h); ctx.restore(); } }; ve(0.96); if (!ld) { ctx.globalCompositeOperation = 'lighter'; ve(0.24 + 0.14 * Math.sin(t * 2.6)); } }); }
      const B = art('olu_knk_h'); if (B) roi(ctx, B, [0, 2, 1, 2, 3, 2], ld ? 5 : 13, S, t, front, 13, true, 8); if (!ld && front) hat(ctx, 8, S, t, 'rgb(255,204,96)', 1, 132, true);
    },
    nl(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'nl', S, t, 0.38, 1.06); const im = art('olu_knl_l'); if (im) treo(ctx, S, dir, -92 + Math.sin(t * 1.3) * 3, () => { const h = 148 * S; dan(ctx, im, h * im.width / im.height, h, 0.93, 1, t); }); } daiLua(ctx, 'nl', S, t, front, 1, dir, mov);   // trăng, lụa đều trắng: không cộng sáng để người áo trắng còn nổi lên
      const B = art('olu_knl_h'); if (B) roi(ctx, B, [0, 1, 3, 1, 0, 2], ld ? 4 : 12, S, t, front, 12, false, 8); if (!ld && front) hat(ctx, 6, S, t, 'rgb(236,255,250)', 0.9, 126, true);
    },
    tt(ctx, S, t, front, ld, dir) {
      if (!front) { quang(ctx, 'tt', S, t, 0.36); const im = art('olu_ktt_l'); if (im) treo(ctx, S, dir, -88 + Math.sin(t * 1.4) * 2, () => { ctx.rotate(Math.sin(t * 0.8) * 0.05); const h = 164 * S; dan(ctx, im, h * im.width / im.height, h, 0.97, ld, t); }); }
      const B = art('olu_ktt_h'); if (B) { luon(ctx, B, [[0, 27, 62, 36, 0.82, 13, 1], [1, 24, 74, 74, 0.94, 13, 1], [0, 22, 58, 112, 1.06, 14, 1], [1, 20, 84, 52, 0.7, 12, 1]].slice(0, ld ? 2 : 4), S, t, front); if (!ld) roi(ctx, B, [2, 3, 3], 9, S, t, front, 10, false, 8); } if (!ld && front) hat(ctx, 7, S, t, 'rgb(255,232,160)', 0.9, 126, true);
    },
    tu(ctx, S, t, front, ld, dir) {
      if (!front) { quang(ctx, 'tu', S, t, 0.4, 1.06); linhAnh(ctx, 'olu_ktu_l', t * 0.8, S, ld, dir >= 5 && dir <= 7 ? -1 : 1, 186, 16, 0, 0.42); } const im = art('olu_ktu_h');
      if (im) { const c = im.width / 4; for (let i = 0; i < (ld ? 1 : 2); i++) { const a = t * 1.02 + i * Math.PI, z = Math.sin(a); if ((z >= 0) !== front) continue; const f = (Math.floor(t * 20) + i * 7) & 15, w = 52 * S * (1 + 0.16 * z), r = 72 * S, lat = Math.sign(z || 1) * Math.min(1, 0.3 + Math.abs(z) * 1.5); ctx.save(); ctx.globalAlpha = 0.97; ctx.translate(Math.cos(a) * r, -12 * S + z * r * SQ); ctx.scale(lat, 1); ctx.drawImage(im, (f & 3) * c, (f >> 2) * c, c, c, -w / 2, -w * 0.62, w, w); ctx.restore(); } }
      if (!ld && front) { hat(ctx, 8, S, t, 'rgb(224,244,255)', 1, 130, true); hat(ctx, 4, S, t * 0.8 + 3, 'rgb(150,214,255)', 1.1, 118, true); }
    },
    dh(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'dh', S, t, 0.5, 1.12); const im = art('olu_kdh_l'); if (im) treo(ctx, S, dir, -90, () => { ctx.save(); ctx.scale(1, 0.94); ctx.rotate(-t * 0.32); const d = 178 * S; dan(ctx, im, d, d, 0.92, ld, t, 0.3); ctx.restore(); }); } daiLua(ctx, 'dh', S, t, front, ld, dir, mov);
      const B = art('olu_kdh_h'); if (B) { luon(ctx, B, [[2, 34, 70, 44, 1.25, 12, 1], [1, 17, 58, 92, 0.9, 9, 0], [2, 26, 82, 104, 1.05, 12, 1]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [0, 3, 0, 1], ld ? 5 : 14, S, t, front, 10, true, 7); }
    },
    cv(ctx, S, t, front, ld, dir) {
      if (!front) { quang(ctx, 'cv', S, t, 0.46, 1.1); const im = art('olu_kcv_l'); if (im) treo(ctx, S, dir, -90, () => { const c = im.height, d = 172 * S; const vong = (i, g, z = 1) => { ctx.save(); ctx.rotate(g); ctx.drawImage(im, i * c, 0, c, c, -d * z / 2, -d * z / 2, d * z, d * z); ctx.restore(); }; ctx.globalAlpha = 0.95; vong(0, t * 0.22); vong(1, -t * 0.34); vong(2, t * 0.6); if (!ld) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.2 + 0.12 * Math.sin(t * 2.2); vong(0, t * 0.22); vong(1, -t * 0.34); vong(2, t * 0.6); } }); }
      const B = art('olu_kcv_h'); if (B) { luon(ctx, B, [[0, 23, 66, 40, 0.8, 7, 0], [1, 17, 80, 78, -0.62, 3, 0], [2, 20, 58, 112, 1, 7, 0]].slice(0, ld ? 2 : 3), S, t, front); if (!ld) roi(ctx, B, [3], 7, S, t, front, 9, true, 8); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(214,176,255)', 1, 126, true);
    },
    yv(ctx, S, t, front, ld, dir, cls, mov) {   // ô giấy mở sau vai: nhìn thẳng thì tròn, nhìn nghiêng thì dẹt lại sau lưng
      if (!front) { quang(ctx, 'yv', S, t, 0.36, 1.08); const im = art('olu_kyv_l'); if (im) treo(ctx, S, dir, -94 + Math.sin(t * 1.2) * 2, () => { ctx.rotate(-0.14 + Math.sin(t * 0.7) * 0.05); ctx.rotate(t * 0.2); const d = 168 * S; dan(ctx, im, d, d, 0.98, 1, t); }); } daiLua(ctx, 'yv', S, t, front, 1, dir, mov);
      const B = art('olu_kyv_h'); if (B) { luon(ctx, B, [[0, 30, 72, 60, 0.96, 13, 1], [0, 25, 84, 104, 1.1, 14, 1]].slice(0, ld ? 1 : 2), S, t, front); roi(ctx, B, [2, 1, 3, 2, 1], ld ? 4 : 12, S, t, front, 11, false, 7); } if (!ld && front) hat(ctx, 5, S, t, 'rgb(226,222,255)', 0.9, 126, true);
    },
    bt(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'bt', S, t, 0.38, 1.06); const im = art('olu_kbt_l'); if (im) treo(ctx, S, dir, -88 + Math.sin(t * 1.3) * 2, () => { ctx.rotate(Math.sin(t * 0.7) * 0.05); const h = 172 * S; dan(ctx, im, h * im.width / im.height, h, 0.96, ld, t, 0.14); }); } daiLua(ctx, 'bt', S, t, front, 1, dir, mov);
      const B = art('olu_kbt_h'); if (B) { luon(ctx, B, [[0, 28, 66, 44, 0.86, 12, 1], [0, 23, 78, 92, 1, 13, 1]].slice(0, ld ? 1 : 2), S, t, front); roi(ctx, B, [1, 3, 1, 2, 1], ld ? 5 : 13, S, t, front, 11, false, 7); } if (!ld && front) hat(ctx, 7, S, t, 'rgb(232,252,255)', 0.9, 128, true);
    },
    th(ctx, S, t, front, ld, dir, cls, mov) {   // tinh hoàn nằm nghiêng lơ lửng trên đầu, luôn ở phía sau tóc
      if (!front) { quang(ctx, 'th', S, t, 0.42, 1.1); const im = art('olu_kth_l'); if (im) { const w = 158 * S, h = w * im.height / im.width; ctx.save(); ctx.translate((dir >= 1 && dir <= 3 ? 8 : dir >= 5 ? -8 : 0) * S, (-138 + Math.sin(t * 1.5) * 4) * S); if (dir >= 5) ctx.scale(-1, 1); ctx.rotate(-0.1 + Math.sin(t * 0.9) * 0.07); dan(ctx, im, w, h, 0.98, ld, t, 0.16); ctx.restore(); } } daiLua(ctx, 'th', S, t, front, ld, dir, mov);
      const B = art('olu_kth_h'); if (B) { luon(ctx, B, [[0, 38, 66, 40, 0.82, 8, 0], [0, 27, 80, 92, -0.66, 7, 0], [2, 20, 60, 118, 1.05, 7, 0]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [1, 3, 2, 3], ld ? 4 : 12, S, t, front, 11, true, 7); } if (!ld && front) hat(ctx, 5, S, t, 'rgb(255,226,170)', 1, 128, true);
    },
    nm(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'nm', S, t, 0.34, 1.08); const im = art('olu_knm_l'); if (im) treo(ctx, S, dir, -88 + Math.sin(t * 1.2) * 1.6, () => { ctx.rotate(Math.sin(t * 0.8) * 0.04); const h = 174 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, 1, t); }); } daiLua(ctx, 'nm', S, t, front, 1, dir, mov);
      const B = art('olu_knm_h'); if (B) { luon(ctx, B, [[3, 27, 68, 44, 0.86, 13, 1], [3, 22, 80, 96, 1.02, 14, 1]].slice(0, ld ? 1 : 2), S, t, front); roi(ctx, B, [0, 1, 1, 0, 1], ld ? 5 : 14, S, t, front, 11, false, 8); } if (!ld && front) hat(ctx, 5, S, t, 'rgb(255,226,178)', 0.9, 126, true);
    },
    lk(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'lk', S, t, 0.4, 1.14); const im = art('olu_klk_l'); if (im) treo(ctx, S, dir, -92, () => { ctx.rotate(Math.sin(t * 0.6) * 0.03); const h = 178 * S; dan(ctx, im, h * im.width / im.height, h, 0.95, 1, t); }); } daiLua(ctx, 'lk', S, t, front, 1, dir, mov);
      const B = art('olu_klk_h'); if (B) roi(ctx, B, [2, 1, 0, 1, 2, 3], ld ? 5 : 14, S, t, front, 11, true, 8); if (!ld && front) hat(ctx, 8, S, t, 'rgb(255,110,80)', 1, 130, true);
    },
    tv(ctx, S, t, front, ld, dir, cls, mov) {   // chín đuôi: gốc đuôi ở ngang hông, từng dải ngang đung đưa lệch nhịp nên đuôi mềm như lông thật
      if (!front) { quang(ctx, 'tv', S, t, 0.34, 1.08); const im = art('olu_ktv_l'); if (im) treo(ctx, S, dir, -34, () => duoi(ctx, im, 170 * S, t, ld, 1, 0.92)); } daiLua(ctx, 'tv', S, t, front, 1, dir, mov);
      const B = art('olu_ktv_h'); if (B) { luon(ctx, B, [[0, 38, 74, 16, 0.86, 13, 1], [0, 30, 84, 78, 1, 14, 1]].slice(0, ld ? 1 : 2), S, t, front); roi(ctx, B, [1, 2, 3, 2, 1, 2], ld ? 5 : 13, S, t, front, 12, false, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(255,236,244)', 0.9, 128, true);
    },
    hd(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'hd', S, t, 0.42, 1.1); const im = art('olu_khd_l'); if (im) treo(ctx, S, dir, -90, () => { ctx.rotate(Math.sin(t * 0.6) * 0.03); const h = 176 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, ld, t, 0.12); }); } daiLua(ctx, 'hd', S, t, front, ld, dir, mov);
      const B = art('olu_khd_h'); if (B) { luon(ctx, B, [[0, 33, 72, 54, 0.94, 12, 1], [0, 27, 78, 127, 1.08, 13, 1]].slice(0, ld ? 1 : 2), S, t, front); roi(ctx, B, [1, 2, 1, 3, 1, 2], ld ? 5 : 13, S, t, front, 12, false, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(206,150,255)', 1, 128, true);
    },
    hl(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'hl', S, t, 0.46, 1.12); const im = art('olu_khl_l'); if (im) treo(ctx, S, dir, -30, () => duoi(ctx, im, 176 * S, t * 1.35, ld, 1.5, 0.94, 1)); } daiLua(ctx, 'hl', S, t, front, ld, dir, mov);
      const B = art('olu_khl_h'); if (B) { luon(ctx, B, [[0, 32, 68, 40, 0.9, 11, 0], [1, 25, 72, 127, -0.6, 6, 0], [3, 25, 66, 32, 1.1, 11, 1]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [0, 2, 0, 3], ld ? 5 : 12, S, t, front, 11, true, 9); } if (!ld && front) hat(ctx, 7, S, t, 'rgb(150,216,255)', 1, 130, true);
    },
    bh(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'bh', S, t, 0.38, 1.08); const im = art('olu_kbh_l'); if (im) treo(ctx, S, dir, -90 + Math.sin(t * 1.4) * 2.4, () => { ctx.rotate(Math.sin(t * 0.9) * 0.05); const h = 178 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, ld, t, 0.1); }); } daiLua(ctx, 'bh', S, t, front, ld, dir, mov);
      const B = art('olu_kbh_h'); if (B) { luon(ctx, B, [[0, 34, 70, 46, 0.8, 10, 1], [0, 28, 76, 126, 0.96, 11, 1]].slice(0, ld ? 1 : 2), S, t, front); roi(ctx, B, [1, 1, 2, 1, 3], ld ? 5 : 13, S, t, front, 11, true, 6); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(226,246,255)', 0.9, 128, true);
    },
    tr(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'tr', S, t, 0.38, 1.08); const im = art('olu_ktr_l'); if (im) treo(ctx, S, dir, -92, () => { ctx.rotate(Math.sin(t * 0.7) * 0.03); const h = 180 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, 1, t); }); } daiLua(ctx, 'tr', S, t, front, 1, dir, mov);
      const B = art('olu_ktr_h'); if (B) { luon(ctx, B, [[0, 34, 72, 54, 0.92, 12, 1], [0, 28, 78, 127, 1.06, 13, 1]].slice(0, ld ? 1 : 2), S, t, front); roi(ctx, B, [1, 1, 2, 1, 3], ld ? 5 : 14, S, t, front, 11, false, 8); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(255,228,160)', 1, 128, true);
    },
    ta(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'ta', S, t, 0.4, 1.1); const im = art('olu_kta_l'); if (im) treo(ctx, S, dir, -92, () => { const h = 176 * S, w = h * im.width / im.height, vo = 1 - 0.07 * (0.5 + 0.5 * Math.sin(t * 2.1)), m = im.width / 2; ctx.translate(0, Math.sin(t * 2.1 + 0.6) * 1.8 * S); ctx.globalAlpha = 0.97; for (const s of [-1, 1]) { ctx.save(); ctx.scale(vo, 1); ctx.transform(1, s * -0.045 * Math.sin(t * 2.1), 0, 1, 0, 0); ctx.drawImage(im, s < 0 ? 0 : m, 0, m, im.height, s < 0 ? -w / 2 : 0, -h / 2, w / 2, h); ctx.restore(); } }); } daiLua(ctx, 'ta', S, t, front, ld, dir, mov);
      const B = art('olu_kta_h'); if (B) { luon(ctx, B, [[0, 35, 72, 54, 0.92, 11, 1], [0, 28, 78, 126, 1.06, 12, 1]].slice(0, ld ? 1 : 2), S, t, front); roi(ctx, B, [1, 2, 1, 3, 1, 2], ld ? 5 : 14, S, t, front, 12, true, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(180,246,255)', 1, 128, true);
    },
    ks(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'ks', S, t, 0.36, 1.08); const im = art('olu_kks_l'); if (im) treo(ctx, S, dir, -92, () => { ctx.rotate(Math.sin(t * 0.6) * 0.02); const h = 166 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, 1, t); }); } daiLua(ctx, 'ks', S, t, front, 1, dir, mov);
      const B = art('olu_kks_h'); if (B) { luon(ctx, B, [[0, 40, 74, 52, 0.96, 9, 1], [2, 20, 62, 118, -0.7, 9, 0], [0, 32, 82, 118, 1.1, 10, 1]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [1, 1, 3, 1, 1, 3], ld ? 5 : 13, S, t, front, 12, false, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(255,236,186)', 1, 128, true);
    },
    lm(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'lm', S, t, 0.38, 1.08); const im = art('olu_klm_l'); if (im) treo(ctx, S, dir, -88, () => { ctx.rotate(Math.sin(t * 0.7) * 0.03); const h = 178 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, ld, t, 0.08); }); } daiLua(ctx, 'lm', S, t, front, 1, dir, mov);
      const B = art('olu_klm_h'); if (B) { luon(ctx, B, [[0, 25, 70, 46, 0.9, 8, 0], [2, 24, 80, 112, -0.76, 8, 0], [0, 20, 62, 128, 1.1, 8, 0]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [3, 1, 3, 2, 3], ld ? 5 : 12, S, t, front, 12, false, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(206,248,255)', 1, 128, true);
    },
    tc(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'tc', S, t, 0.34, 1.06); const im = art('olu_ktc_l'); if (im) treo(ctx, S, dir, -88 + Math.sin(t * 1.2) * 2, () => { ctx.rotate(Math.sin(t * 0.8) * 0.025); const h = 176 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, 1, t); }); } daiLua(ctx, 'tc', S, t, front, 1, dir, mov);
      const B = art('olu_ktc_h'); if (B) { luon(ctx, B, [[0, 30, 70, 50, 0.9, 12, 1], [0, 25, 76, 126, 1.06, 13, 1]].slice(0, ld ? 1 : 2), S, t, front); roi(ctx, B, [3, 1, 3, 3, 1], ld ? 5 : 13, S, t, front, 11, false, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(255,255,255)', 1, 128, true);
    },
    pt(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'pt', S, t, 0.42, 1.1); const im = art('olu_kpt_l'); if (im) treo(ctx, S, dir, -92, () => { ctx.rotate(Math.sin(t * 0.7) * 0.035); const h = 180 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, ld, t, 0.12); }); } daiLua(ctx, 'pt', S, t, front, ld, dir, mov);
      const B = art('olu_kpt_h'); if (B) { luon(ctx, B, [[0, 34, 72, 50, 0.84, 7, 0], [2, 25, 80, 112, -0.72, 7, 0]].slice(0, ld ? 1 : 2), S, t, front); roi(ctx, B, [1, 3, 1, 1, 3], ld ? 5 : 13, S, t, front, 12, false, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(255,224,150)', 1, 128, true);
    },
    tn(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'tn', S, t, 0.38, 1.08); const im = art('olu_ktn_l'); if (im) treo(ctx, S, dir, -90, () => { const h = 172 * S, w = h * im.width / im.height, vo = 1 - 0.11 * (0.5 + 0.5 * Math.sin(t * 2.1)), m = im.width / 2; ctx.translate(0, Math.sin(t * 2.1 + 0.6) * 1.8 * S); ctx.globalAlpha = 0.97; for (const s of [-1, 1]) { ctx.save(); ctx.scale(vo, 1); ctx.transform(1, s * -0.045 * Math.sin(t * 2.1), 0, 1, 0, 0); ctx.drawImage(im, s < 0 ? 0 : m, 0, m, im.height, s < 0 ? -w / 2 : 0, -h / 2, w / 2, h); ctx.restore(); } }); } daiLua(ctx, 'tn', S, t, front, 1, dir, mov);
      const B = art('olu_ktn_h'); if (B) { luon(ctx, B, [[0, 38, 74, 54, 0.9, 10, 1], [0, 30, 80, 124, 1.04, 11, 1]].slice(0, ld ? 1 : 2), S, t, front); roi(ctx, B, [1, 1, 3, 1, 2], ld ? 5 : 14, S, t, front, 12, false, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(236,248,255)', 1, 128, true);
    },
    kt(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'kt', S, t, 0.42, 1.1); const im = art('olu_kkt_l'); if (im) treo(ctx, S, dir, -44, () => duoi(ctx, im, 186 * S, t, ld, 0.6, 0.98)); } daiLua(ctx, 'kt', S, t, front, ld, dir, mov);
      const B = art('olu_kkt_h'); if (B) { luon(ctx, B, [[0, 38, 72, 54, 0.92, 11, 1], [0, 30, 80, 126, 1.06, 12, 1]].slice(0, ld ? 1 : 2), S, t, front); roi(ctx, B, [1, 3, 1, 2, 3], ld ? 5 : 13, S, t, front, 12, true, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(190,255,206)', 1, 128, true);
    },
    sh(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'sh', S, t, 0.42, 1.1); const im = art('olu_ksh_l'); if (im) treo(ctx, S, dir, -90, () => { ctx.rotate(Math.sin(t * 0.5) * 0.06); const h = 182 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, ld, t, 0.14); }); } daiLua(ctx, 'sh', S, t, front, ld, dir, mov);
      const B = art('olu_ksh_h'); if (B) { luon(ctx, B, [[0, 32, 70, 50, 0.92, 12, 1], [0, 26, 78, 124, 1.06, 13, 1]].slice(0, ld ? 1 : 2), S, t, front); roi(ctx, B, [1, 3, 1, 2, 1], ld ? 5 : 14, S, t, front, 12, false, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(226,246,255)', 1, 128, true);
    },
    tq(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'tq', S, t, 0.44, 1.12); const im = art('olu_ktq_l'); if (im) treo(ctx, S, dir, -92, () => { ctx.rotate(Math.sin(t * 0.6) * 0.04); const h = 184 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, ld, t, 0.14); }); } daiLua(ctx, 'tq', S, t, front, 1, dir, mov);
      const B = art('olu_ktq_h'); if (B) { luon(ctx, B, [[0, 33, 72, 54, 0.92, 12, 1], [0, 27, 78, 126, 1.06, 13, 1]].slice(0, ld ? 1 : 2), S, t, front); roi(ctx, B, [2, 3, 2, 1, 2], ld ? 5 : 13, S, t, front, 12, true, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(255,240,190)', 1, 128, true);
    },
    so(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'so', S, t, 0.42, 1.1); const im = art('olu_kso_l'); if (im) treo(ctx, S, dir, -90, () => { ctx.rotate(Math.sin(t * 0.7) * 0.03); const h = 178 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, ld, t, 0.12); }); } daiLua(ctx, 'so', S, t, front, ld, dir, mov);
      const B = art('olu_kso_h'); if (B) { luon(ctx, B, [[0, 33, 70, 48, 0.8, 8, 1], [0, 27, 78, 122, 0.96, 9, 1]].slice(0, ld ? 1 : 2), S, t, front); roi(ctx, B, [1, 2, 3, 1, 2], ld ? 5 : 13, S, t, front, 12, true, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(255,206,150)', 1, 128, true);
    },
    dy(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'dy', S, t, 0.36, 1.08); const im = art('olu_kdy_l'); if (im) treo(ctx, S, dir, -88, () => { ctx.rotate(Math.sin(t * 0.7) * 0.035); const h = 178 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, 1, t); }); } daiLua(ctx, 'dy', S, t, front, 1, dir, mov);
      const B = art('olu_kdy_h'); if (B) { luon(ctx, B, [[0, 31, 72, 52, 1.04, 13, 1], [3, 24, 66, 96, -0.7, 12, 1], [0, 25, 80, 128, 1.18, 14, 1]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [2, 1, 2, 2, 1], ld ? 5 : 14, S, t, front, 11, false, 8); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(255,224,214)', 1, 128, true);
    },
    hv(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'hv', S, t, 0.4, 1.1); const im = art('olu_khv_l'); if (im) treo(ctx, S, dir, -90 + Math.sin(t * 1.3) * 2, () => { ctx.rotate(Math.sin(t * 0.7) * 0.03); const h = 180 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, 1, t); }); } daiLua(ctx, 'hv', S, t, front, 1, dir, mov);
      const B = art('olu_khv_h'); if (B) { luon(ctx, B, [[0, 38, 74, 54, 0.88, 10, 1], [2, 25, 66, 96, -0.5, 6, 0], [0, 30, 80, 126, 1.02, 11, 1]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [1, 1, 3, 1, 2], ld ? 5 : 13, S, t, front, 12, false, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(236,248,255)', 1, 128, true);
    },
    cl(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'cl', S, t, 0.38, 1.08); const im = art('olu_kcl_l'); if (im) treo(ctx, S, dir, -90 + Math.sin(t * 1.4) * 2, () => { ctx.rotate(Math.sin(t * 0.8) * 0.05); const h = 180 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, ld, t, 0.08); }); } daiLua(ctx, 'cl', S, t, front, 1, dir, mov);
      const B = art('olu_kcl_h'); if (B) { luon(ctx, B, [[0, 35, 72, 50, 0.8, 10, 1], [0, 29, 78, 124, 0.96, 11, 1]].slice(0, ld ? 1 : 2), S, t, front); roi(ctx, B, [1, 2, 1, 1, 3], ld ? 5 : 13, S, t, front, 11, true, 6); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(214,242,255)', 1, 128, true);
    },
    hg(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'hg', S, t, 0.38, 1.08); const im = art('olu_khg_l'); if (im) treo(ctx, S, dir, -90, () => { ctx.rotate(Math.sin(t * 0.7) * 0.03); const h = 180 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, 1, t); }); } daiLua(ctx, 'hg', S, t, front, 1, dir, mov);
      const B = art('olu_khg_h'); if (B) { luon(ctx, B, [[0, 32, 72, 52, 0.94, 12, 1], [2, 23, 66, 98, -0.6, 7, 0], [0, 26, 80, 126, 1.08, 13, 1]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [1, 2, 1, 1, 3], ld ? 5 : 13, S, t, front, 12, false, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(255,232,180)', 1, 128, true);
    },
    ng(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'ng', S, t, 0.36, 1.06); const im = art('olu_kng_l'); if (im) treo(ctx, S, dir, -90 + Math.sin(t * 1.2) * 1.6, () => { ctx.rotate(Math.sin(t * 0.6) * 0.02); const h = 172 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, 1, t); }); } daiLua(ctx, 'ng', S, t, front, 1, dir, mov);
      const B = art('olu_kng_h'); if (B) { luon(ctx, B, [[0, 33, 72, 52, 0.92, 12, 1], [2, 20, 64, 98, -0.6, 7, 0], [0, 27, 80, 126, 1.06, 13, 1]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [1, 3, 1, 1, 3], ld ? 5 : 13, S, t, front, 11, false, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(240,234,255)', 1, 128, true);
    },
    ls(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'ls', S, t, 0.36, 1.08); const im = art('olu_kls_l'); if (im) treo(ctx, S, dir, -90, () => { ctx.rotate(Math.sin(t * 0.6) * 0.03); const h = 184 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, 1, t); }); } daiLua(ctx, 'ls', S, t, front, 1, dir, mov);
      const B = art('olu_kls_h'); if (B) { luon(ctx, B, [[0, 43, 78, 34, 0.86, 11, 1], [0, 34, 84, 116, 1.0, 12, 1]].slice(0, ld ? 1 : 2), S, t, front); roi(ctx, B, [1, 3, 1, 2, 1], ld ? 5 : 14, S, t, front, 12, false, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(232,242,255)', 1, 128, true);
    },
    kv(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'kv', S, t, 0.36, 1.08); const im = art('olu_kkv_l'); if (im) treo(ctx, S, dir, -94 + Math.sin(t * 1.3) * 2, () => { ctx.rotate(Math.sin(t * 0.7) * 0.02); const h = 188 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, 1, t); }); } daiLua(ctx, 'kv', S, t, front, 1, dir, mov);
      const B = art('olu_kkv_h'); if (B) { luon(ctx, B, [[1, 21, 70, 50, 0.84, 8, 0], [2, 21, 76, 88, -0.7, 8, 0], [3, 24, 64, 124, 0.9, 7, 0]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [0, 0, 3, 0, 0], ld ? 5 : 13, S, t, front, 13, false, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(240,248,255)', 1, 128, true);
    },
    tg(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'tg', S, t, 0.38, 1.08); const im = art('olu_ktg_l'); if (im) treo(ctx, S, dir, -88, () => { ctx.rotate(Math.sin(t * 0.7) * 0.03); const h = 186 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, 1, t); }); } daiLua(ctx, 'tg', S, t, front, 1, dir, mov);
      const B = art('olu_ktg_h'); if (B) { luon(ctx, B, [[0, 37, 72, 52, 0.94, 12, 1], [2, 23, 66, 96, -0.6, 7, 0], [0, 30, 80, 126, 1.08, 13, 1]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [1, 3, 3, 1, 3], ld ? 5 : 13, S, t, front, 12, false, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(236,206,255)', 1, 128, true);
    },
    hp(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'hp', S, t, 0.42, 1.1); const im = art('olu_khp_l'); if (im) treo(ctx, S, dir, -92, () => { ctx.rotate(Math.sin(t * 0.6) * 0.02); const h = 192 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, ld, t, 0.08); }); } daiLua(ctx, 'hp', S, t, front, ld, dir, mov);
      const B = art('olu_khp_h'); if (B) { luon(ctx, B, [[0, 39, 74, 54, 0.92, 11, 1], [2, 25, 66, 94, -0.7, 8, 0], [0, 31, 82, 126, 1.08, 12, 1]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [1, 3, 1, 3, 1], ld ? 5 : 14, S, t, front, 12, false, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(255,206,120)', 1, 128, true);
    },
    lh(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'lh', S, t, 0.36, 1.08); const im = art('olu_klh_l'); if (im) treo(ctx, S, dir, -90, () => { ctx.rotate(Math.sin(t * 0.7) * 0.03); const h = 186 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, 1, t); }); } daiLua(ctx, 'lh', S, t, front, 1, dir, mov);
      const B = art('olu_klh_h'); if (B) { luon(ctx, B, [[0, 36, 72, 54, 0.96, 14, 1], [2, 25, 66, 98, -0.6, 7, 0], [0, 30, 80, 126, 1.1, 15, 1]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [1, 3, 3, 1, 3], ld ? 5 : 13, S, t, front, 12, false, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(232,248,250)', 1, 128, true);
    },
    tm(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'tm', S, t, 0.36, 1.08); const im = art('olu_ktm_l'); if (im) treo(ctx, S, dir, -90, () => { ctx.rotate(Math.sin(t * 0.5) * 0.05); const h = 180 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, 1, t); }); } daiLua(ctx, 'tm', S, t, front, 1, dir, mov);
      const B = art('olu_ktm_h'); if (B) { luon(ctx, B, [[0, 31, 70, 50, 0.76, 8, 0], [1, 27, 78, 90, -0.62, 7, 0], [0, 25, 64, 126, 0.9, 8, 0]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [2, 3, 2, 3, 2], ld ? 5 : 13, S, t, front, 12, false, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(255,240,196)', 1, 128, true);
    },
    dx(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'dx', S, t, 0.38, 1.08); const im = art('olu_kdx_l'); if (im) treo(ctx, S, dir, -92, () => { ctx.rotate(Math.sin(t * 0.6) * 0.025); const h = 186 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, 1, t); }); } daiLua(ctx, 'dx', S, t, front, ld, dir, mov);
      const B = art('olu_kdx_h'); if (B) { luon(ctx, B, [[0, 37, 72, 52, 0.94, 12, 1], [2, 25, 66, 96, -0.7, 8, 0], [0, 30, 80, 126, 1.08, 13, 1]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [1, 3, 3, 1, 3], ld ? 5 : 13, S, t, front, 12, false, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(170,244,222)', 1, 128, true);
    },
    do(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'do', S, t, 0.36, 1.08); const im = art('olu_kdo_l'); if (im) treo(ctx, S, dir, -92, () => { ctx.rotate(Math.sin(t * 0.5) * 0.012); const h = 176 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, 1, t); }); } daiLua(ctx, 'do', S, t, front, ld, dir, mov);
      const B = art('olu_kdo_h'); if (B) { luon(ctx, B, [[0, 31, 70, 46, 0.8, 8, 0], [1, 31, 78, 88, -0.66, 7, 0], [2, 27, 66, 126, 0.9, 7, 0]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [3, 0, 3, 3, 0], ld ? 5 : 13, S, t, front, 11, true, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(226,240,255)', 1, 128, true);
    },
    kl(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'kl', S, t, 0.4, 1.1); const im = art('olu_kkl_l'); if (im) treo(ctx, S, dir, -90, () => { ctx.rotate(Math.sin(t * 0.6) * 0.025); const h = 184 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, ld, t, 0.08); }); } daiLua(ctx, 'kl', S, t, front, 1, dir, mov);
      const B = art('olu_kkl_h'); if (B) { luon(ctx, B, [[0, 29, 70, 50, 0.84, 8, 0], [1, 25, 78, 92, -0.64, 7, 0], [0, 23, 64, 126, 1.0, 8, 0]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [1, 2, 1, 3, 2], ld ? 5 : 13, S, t, front, 12, false, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(255,238,176)', 1, 128, true);
    },
    lb(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'lb', S, t, 0.4, 1.1); const im = art('olu_klb_l'); if (im) treo(ctx, S, dir, -92 + Math.sin(t * 1.4) * 2, () => { ctx.rotate(Math.sin(t * 0.8) * 0.025); const h = 192 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, ld, t, 0.1); }); } daiLua(ctx, 'lb', S, t, front, ld, dir, mov);
      const B = art('olu_klb_h'); if (B) { luon(ctx, B, [[0, 37, 74, 54, 0.92, 12, 1], [1, 25, 66, 94, -0.6, 6, 0], [0, 30, 82, 124, 1.06, 13, 1]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [3, 3, 2, 3, 3], ld ? 5 : 13, S, t, front, 11, true, 6); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(206,246,255)', 1, 128, true);
    },
    xv(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'xv', S, t, 0.46, 1.12); const im = art('olu_kxv_l'); if (im) treo(ctx, S, dir, -96 + Math.sin(t * 1.1) * 1.6, () => { ctx.rotate(Math.sin(t * 0.6) * 0.015); const h = 198 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, ld, t, 0.14); }); } daiLua(ctx, 'xv', S, t, front, ld, dir, mov);
      const B = art('olu_kxv_h'); if (B) { luon(ctx, B, [[0, 41, 76, 58, 0.9, 9, 1], [1, 25, 66, 98, -0.7, 8, 0], [0, 33, 84, 128, 1.06, 10, 1]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [3, 1, 3, 2, 3], ld ? 5 : 14, S, t, front, 12, true, 9); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(255,120,90)', 1, 128, true);
    },
    hr(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'hr', S, t, 0.4, 1.08); const im = art('olu_khr_l'); if (im) treo(ctx, S, dir, -90, () => { ctx.rotate(Math.sin(t * 0.6) * 0.03); const h = 182 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, 1, t); }); } daiLua(ctx, 'hr', S, t, front, 1, dir, mov);
      const B = art('olu_khr_h'); if (B) { luon(ctx, B, [[0, 36, 72, 52, 0.94, 12, 1], [1, 24, 66, 96, -0.6, 7, 0], [0, 29, 80, 126, 1.08, 13, 1]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [3, 1, 3, 2, 3], ld ? 5 : 14, S, t, front, 12, false, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(255,190,170)', 1, 128, true);
    },
    mk(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'mk', S, t, 0.34, 1.06); const im = art('olu_kmk_l'); if (im) treo(ctx, S, dir, -90, () => { ctx.rotate(Math.sin(t * 0.5) * 0.012); const h = 178 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, 1, t); }); } daiLua(ctx, 'mk', S, t, front, ld, dir, mov);
      const B = art('olu_kmk_h'); if (B) { luon(ctx, B, [[0, 31, 72, 50, 0.84, 10, 0], [1, 25, 78, 90, -0.64, 7, 0], [2, 25, 64, 126, 0.9, 7, 0]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [3, 1, 3, 3, 2], ld ? 5 : 13, S, t, front, 12, false, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(255,236,206)', 1, 128, true);
    },
    nh(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'nh', S, t, 0.36, 1.08); const im = art('olu_knh_l'); if (im) treo(ctx, S, dir, -92 + Math.sin(t * 1.2) * 1.6, () => { ctx.rotate(Math.sin(t * 0.7) * 0.025); const h = 182 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, 1, t); }); } daiLua(ctx, 'nh', S, t, front, 1, dir, mov);
      const B = art('olu_knh_h'); if (B) { luon(ctx, B, [[0, 32, 72, 52, 0.96, 14, 1], [1, 22, 66, 94, -0.6, 7, 0], [3, 22, 80, 124, 1.04, 11, 0]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [2, 3, 1, 3, 2], ld ? 5 : 13, S, t, front, 12, true, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(255,240,196)', 1, 128, true);
    },
    lg(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'lg', S, t, 0.4, 1.1); const im = art('olu_klg_l'); if (im) treo(ctx, S, dir, -92 + Math.sin(t * 1.2) * 1.6, () => { ctx.rotate(Math.sin(t * 0.6) * 0.02); const h = 186 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, ld, t, 0.06); }); } daiLua(ctx, 'lg', S, t, front, 1, dir, mov);
      const B = art('olu_klg_h'); if (B) { luon(ctx, B, [[0, 35, 74, 54, 0.92, 12, 1], [1, 26, 66, 94, -0.6, 7, 0], [0, 28, 82, 126, 1.04, 13, 1]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [3, 2, 1, 3, 2], ld ? 5 : 13, S, t, front, 12, false, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(255,226,150)', 1, 128, true);
    },
    ka(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'ka', S, t, 0.4, 1.1); const im = art('olu_kka_l'); if (im) treo(ctx, S, dir, -92, () => { ctx.rotate(Math.sin(t * 0.6) * 0.025); const h = 188 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, 1, t); }); } daiLua(ctx, 'ka', S, t, front, 1, dir, mov);
      const B = art('olu_kka_h'); if (B) { luon(ctx, B, [[0, 33, 72, 52, 0.94, 12, 1], [2, 25, 66, 96, -0.66, 7, 0], [0, 27, 80, 126, 1.08, 13, 1]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [1, 1, 3, 1, 1], ld ? 5 : 14, S, t, front, 12, false, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(255,230,150)', 1, 128, true);
    },
    ul(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'ul', S, t, 0.4, 1.1); const im = art('olu_kul_l'); if (im) treo(ctx, S, dir, -92 + Math.sin(t * 1.4) * 2, () => { ctx.rotate(Math.sin(t * 0.8) * 0.018); const h = 186 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, 1, t); }); } daiLua(ctx, 'ul', S, t, front, ld, dir, mov);
      const B = art('olu_kul_h'); if (B) { luon(ctx, B, [[0, 37, 74, 54, 0.92, 12, 1], [1, 26, 66, 96, -0.6, 7, 0], [0, 30, 82, 126, 1.06, 13, 1]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [1, 3, 3, 2, 3], ld ? 5 : 13, S, t, front, 12, false, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(200,200,255)', 1, 128, true);
    },
    da(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'da', S, t, 0.42, 1.1); const im = art('olu_kda_l'); if (im) treo(ctx, S, dir, -92, () => { ctx.rotate(Math.sin(t * 0.6) * 0.02); const h = 184 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, ld, t, 0.08); }); } daiLua(ctx, 'da', S, t, front, ld, dir, mov);
      const B = art('olu_kda_h'); if (B) { luon(ctx, B, [[0, 38, 76, 40, 0.9, 11, 1], [1, 25, 66, 94, -0.6, 7, 0], [0, 31, 84, 120, 1.04, 12, 1]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [2, 3, 1, 3, 3], ld ? 5 : 13, S, t, front, 12, true, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(220,196,255)', 1, 128, true);
    },
    bd(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'bd', S, t, 0.4, 1.1); const im = art('olu_kbd_l'); if (im) treo(ctx, S, dir, -92 + Math.sin(t * 1.2) * 1.6, () => { ctx.rotate(Math.sin(t * 0.7) * 0.022); const h = 188 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, ld, t, 0.08); }); } daiLua(ctx, 'bd', S, t, front, ld, dir, mov);
      const B = art('olu_kbd_h'); if (B) { luon(ctx, B, [[0, 35, 74, 54, 0.94, 12, 1], [1, 27, 66, 96, -0.6, 7, 0], [0, 28, 82, 126, 1.06, 13, 1]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [3, 1, 3, 2, 3], ld ? 5 : 14, S, t, front, 12, false, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(190,244,255)', 1, 128, true);
    },
    hy(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'hy', S, t, 0.42, 1.1); const im = art('olu_khy_l'); if (im) treo(ctx, S, dir, -88 + Math.sin(t * 1.3) * 2, () => { ctx.rotate(Math.sin(t * 0.8) * 0.02); const h = 186 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, 1, t); }); } daiLua(ctx, 'hy', S, t, front, ld, dir, mov);
      const B = art('olu_khy_h'); if (B) { luon(ctx, B, [[0, 34, 74, 54, 0.94, 12, 1], [2, 27, 66, 94, -0.66, 9, 0], [0, 28, 82, 126, 1.08, 13, 1]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [1, 3, 2, 1, 3], ld ? 5 : 13, S, t, front, 12, false, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(255,180,180)', 1, 128, true);
    },
    lv(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'lv', S, t, 0.4, 1.1); const im = art('olu_klv_l'); if (im) treo(ctx, S, dir, -92 + Math.sin(t * 1.1) * 1.8, () => { ctx.rotate(Math.sin(t * 0.6) * 0.02); const h = 186 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, ld, t, 0.06); }); } daiLua(ctx, 'lv', S, t, front, ld, dir, mov);
      const B = art('olu_klv_h'); if (B) { luon(ctx, B, [[0, 35, 74, 54, 0.9, 11, 1], [1, 27, 66, 96, -0.6, 7, 0], [0, 28, 82, 126, 1.02, 12, 1]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [3, 2, 3, 3, 1], ld ? 5 : 13, S, t, front, 12, false, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(190,250,240)', 1, 128, true);
    },
    bl(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'bl', S, t, 0.42, 1.1); const im = art('olu_kbl_l'); if (im) treo(ctx, S, dir, -90, () => { ctx.rotate(Math.sin(t * 0.6) * 0.016); const h = 188 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, 1, t); }); } daiLua(ctx, 'bl', S, t, front, 1, dir, mov);
      const B = art('olu_kbl_h'); if (B) { luon(ctx, B, [[0, 34, 74, 54, 0.92, 12, 1], [2, 27, 66, 94, -0.6, 7, 0], [0, 28, 82, 126, 1.04, 13, 1]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [3, 1, 3, 3, 1], ld ? 5 : 14, S, t, front, 12, false, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(255,230,160)', 1, 128, true);
    },
    vh(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'vh', S, t, 0.36, 1.08); const im = art('olu_kvh_l'); if (im) treo(ctx, S, dir, -90 + Math.sin(t * 1.2) * 2, () => { ctx.rotate(Math.sin(t * 0.7) * 0.018); const h = 184 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, 1, t); }); } daiLua(ctx, 'vh', S, t, front, 1, dir, mov);
      const B = art('olu_kvh_h'); if (B) { luon(ctx, B, [[0, 34, 74, 54, 0.94, 12, 1], [2, 31, 66, 92, -0.5, 5, 0], [0, 28, 82, 126, 1.06, 13, 1]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [3, 3, 1, 3, 3], ld ? 5 : 14, S, t, front, 12, false, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(226,240,255)', 1, 128, true);
    },
    ld(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'ld', S, t, 0.44, 1.12); const im = art('olu_kld_l'); if (im) treo(ctx, S, dir, -92 + Math.sin(t * 1.1) * 1.6, () => { ctx.rotate(Math.sin(t * 0.6) * 0.016); const h = 196 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, ld, t, 0.14); }); } daiLua(ctx, 'ld', S, t, front, ld, dir, mov);
      const B = art('olu_kld_h'); if (B) { luon(ctx, B, [[0, 38, 76, 56, 0.96, 12, 1], [1, 29, 66, 98, -0.7, 9, 0], [0, 31, 84, 128, 1.1, 13, 1]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [1, 3, 1, 2, 1], ld ? 5 : 14, S, t, front, 12, true, 9); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(150,236,255)', 1, 128, true);
    },
    yc(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'yc', S, t, 0.4, 1.1); const im = art('olu_kyc_l'); if (im) treo(ctx, S, dir, -92, () => { ctx.rotate(Math.sin(t * 0.5) * 0.05); const h = 190 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, ld, t, 0.06); }); } daiLua(ctx, 'yc', S, t, front, ld, dir, mov);
      const B = art('olu_kyc_h'); if (B) { luon(ctx, B, [[0, 38, 74, 20, 0.96, 12, 1], [2, 31, 68, 106, -0.5, 6, 0], [1, 22, 82, 64, 1.04, 7, 0]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [3, 1, 3, 3, 1], ld ? 5 : 14, S, t, front, 12, false, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(255,206,196)', 1, 128, true);
    },
    hc(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'hc', S, t, 0.4, 1.1); const im = art('olu_khc_l'); if (im) treo(ctx, S, dir, -92 + Math.sin(t * 1.2) * 1.6, () => { ctx.rotate(Math.sin(t * 0.7) * 0.024); const h = 188 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, ld, t, 0.08); }); } daiLua(ctx, 'hc', S, t, front, 1, dir, mov);
      const B = art('olu_khc_h'); if (B) { luon(ctx, B, [[0, 36, 74, 52, 0.9, 11, 1], [1, 25, 66, 94, -0.56, 6, 0], [0, 29, 82, 124, 1.02, 12, 1]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [3, 3, 2, 3, 3], ld ? 5 : 13, S, t, front, 12, true, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(224,206,255)', 1, 128, true);
    },
    gm(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'gm', S, t, 0.38, 1.1); const im = art('olu_kgm_l'); if (im) treo(ctx, S, dir, -88, () => { ctx.rotate(Math.sin(t * 0.6) * 0.014); const h = 196 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, 1, t); }); } daiLua(ctx, 'gm', S, t, front, 1, dir, mov);
      const B = art('olu_kgm_h'); if (B) { luon(ctx, B, [[0, 34, 74, 54, 0.92, 12, 1], [2, 31, 66, 96, -0.62, 8, 0], [0, 28, 82, 126, 1.04, 13, 1]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [1, 3, 1, 1, 3], ld ? 5 : 13, S, t, front, 12, false, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(255,232,170)', 1, 128, true);
    },
    tp(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'tp', S, t, 0.34, 1.08); const im = art('olu_ktp_l'); if (im) treo(ctx, S, dir, -92 + Math.sin(t * 1.1) * 1.6, () => { ctx.rotate(Math.sin(t * 0.6) * 0.03); const h = 186 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, 1, t); }); } daiLua(ctx, 'tp', S, t, front, 1, dir, mov);
      const B = art('olu_ktp_h'); if (B) { luon(ctx, B, [[0, 34, 74, 54, 0.94, 12, 1], [1, 30, 66, 94, -0.6, 7, 0], [0, 28, 82, 126, 1.06, 13, 1]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [3, 2, 3, 3, 2], ld ? 5 : 14, S, t, front, 12, false, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(236,246,255)', 1, 128, true);
    },
    hu(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'hu', S, t, 0.46, 1.12); const im = art('olu_khu_l'); if (im) treo(ctx, S, dir, -94 + Math.sin(t * 1.2) * 1.8, () => { ctx.rotate(Math.sin(t * 0.7) * 0.016); const h = 196 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, ld, t, 0.14); }); } daiLua(ctx, 'hu', S, t, front, ld, dir, mov);
      const B = art('olu_khu_h'); if (B) { luon(ctx, B, [[0, 40, 76, 54, 0.94, 11, 1], [1, 23, 66, 96, -0.7, 8, 0], [0, 32, 84, 126, 1.08, 12, 1]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [3, 2, 3, 2, 3], ld ? 5 : 14, S, t, front, 12, true, 9); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(140,200,255)', 1, 128, true);
    },
    dm(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'dm', S, t, 0.42, 1.1); const im = art('olu_kdm_l'); if (im) treo(ctx, S, dir, -92, () => { ctx.rotate(Math.sin(t * 0.6) * 0.018); const h = 192 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, ld, t, 0.08); }); } daiLua(ctx, 'dm', S, t, front, 1, dir, mov);
      const B = art('olu_kdm_h'); if (B) { luon(ctx, B, [[0, 34, 74, 16, 0.7, 9, 1], [1, 29, 68, 102, -0.46, 6, 0], [1, 24, 82, 66, 0.62, 6, 0]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [2, 2, 3, 2, 2], ld ? 5 : 14, S, t, front, 12, false, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(255,226,170)', 1, 128, true);
    },
    xu(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) { quang(ctx, 'xu', S, t, 0.4, 1.1); const im = art('olu_kxu_l'); if (im) treo(ctx, S, dir, -96, () => { ctx.rotate(Math.sin(t * 0.8) * 0.03); const h = 192 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, ld, t, 0.08); }); } daiLua(ctx, 'xu', S, t, front, 1, dir, mov);
      const B = art('olu_kxu_h'); if (B) { luon(ctx, B, [[0, 35, 74, 54, 0.94, 12, 1], [2, 28, 66, 94, -0.42, 5, 0], [0, 29, 82, 126, 1.06, 13, 1]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [3, 1, 3, 1, 3], ld ? 5 : 14, S, t, front, 12, false, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(255,236,214)', 1, 128, true);
    },
    ly(ctx, S, t, front, ld, dir, cls, mov) {
      if (!front) quang(ctx, 'ly', S, t, 0.38, 1.12); if (front === (dir >= 3 && dir <= 5)) { const im = art('olu_kly_l'); if (im) canh(ctx, im, S, t, dir, ld); } daiLua(ctx, 'ly', S, t, front, 1, dir, mov);
      const B = art('olu_kly_h'); if (B) { luon(ctx, B, [[0, 34, 76, 48, 0.94, 12, 1], [3, 21, 66, 96, -0.6, 7, 0], [0, 28, 84, 128, 1.06, 13, 1]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [1, 2, 1, 2, 2], ld ? 5 : 14, S, t, front, 12, false, 7); } if (!ld && front) hat(ctx, 6, S, t, 'rgb(206,242,255)', 1, 128, true);
    },
    tl(ctx, S, t, front, ld, dir) {
      if (!front) { quang(ctx, 'tl', S, t, 0.36); const im = art('olu_ktl_l'); if (im) treo(ctx, S, dir, -86 + Math.sin(t * 1.3) * 1.6, () => { ctx.rotate(Math.sin(t * 0.9) * 0.045); const h = 172 * S; dan(ctx, im, h * im.width / im.height, h, 0.98, 1, t); }); }
      const B = art('olu_ktl_h'); if (B) { luon(ctx, B, [[0, 28, 64, 40, 0.84, 13, 1], [1, 24, 76, 80, 0.98, 13, 1], [0, 21, 58, 116, 1.1, 14, 1]].slice(0, ld ? 1 : 3), S, t, front); roi(ctx, B, [2, 2, 3], ld ? 5 : 13, S, t, front, 11, false, 8); } if (!ld && front) hat(ctx, 5, S, t, 'rgb(255,220,232)', 0.9, 126, true);
    },
  };
}
