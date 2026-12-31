// MÁY CHỦ VÀ ĐỢT CHƠI của bản Online
// Mùa (đợt chơi): tăng số này (cả MUA và DOT trong server/src/web.js, OL_MO bên dưới) là mọi nhân vật và dữ liệu chung bắt đầu lại; bản lưu mùa trước được cất riêng chứ không xóa
import { KIN } from './hk.js?v=728222';
export const OL_MUA = 1, OL_DOT = 'Đợt thử nghiệm đầu tiên';
export const OL_MO = Date.UTC(2026, 11, 30, 5);   // giờ mở mùa đang chạy (12 giờ trưa 30/12/2026), phải bằng DOT trong server/src/web.js
// ĐẠO HỮU MÁY (bot): 0 là tắt, mọi nơi chỉ còn người chơi thật · 1 là bật lại như trước.
// coBot() dùng cho các trận đánh: chủ game muốn tự thử một mình thì bật riêng trên máy mình (nút Bot trong bảng Hoạt động, olreset.js); bang hội, chợ, đạo lữ, bảng xếp hạng thì chỉ theo OL_BOT
export const OL_BOT = 0, coBot = () => !!(OL_BOT || (KIN.__olBotThu && KIN.__olLaChu && KIN.__olLaChu()));
// Riêng ĐƯỜNG BUÔN (Khu 6): 1 là trên tuyến vẫn có người máy dù OL_BOT đang tắt: đoàn buôn cho Cướp và Bảo Tiêu, cướp bám thú của Thương Nhân, người qua lại mặc áo nghề. 0 là Khu 6 cũng theo OL_BOT
export const OL_BOT6 = 1, coBot6 = () => !!(OL_BOT6 || coBot());
// Đời của bang hội: tăng số này là mọi bang trên server giải tán, chín linh mạch vô chủ, ai cũng lập hoặc vào bang lại từ đầu (nhân vật giữ nguyên). Sổ của đời trước vẫn nằm trên máy chủ dưới tên khóa cũ
export const OL_BANG = 2;
// Trạm chuyển tin: trạm chính trước, dự phòng sau, cách nhau bằng dấu phẩy. Thuê VPS xong thì ghi 'wss://<tên máy chủ>' vào trước (server/vps/HUONG-DAN.md)
export const OL_SERVER = 'wss://ta-la-ta-de.vietkig02.workers.dev';
// Đăng nhập Google + lưu nhân vật trên máy chủ (js/olgg.js, server/src/taikhoan.js). Điền đủ cả hai thì nút "Đăng nhập bằng Google" hiện ra; để trống thì game chạy như cũ.
export const OL_GOOGLE_ID = '690889836105-vvovdsvapdcn3ifo6nu7uvhg820vc3d1.apps.googleusercontent.com';   // mã ứng dụng Google (OAuth Client ID), dạng 1234567890-abc.apps.googleusercontent.com · phải trùng GOOGLE_CLIENT_ID trong server/wrangler.toml
export const OL_CLOUD = 'https://ta-la-ta-de.vietkig02.workers.dev';   // địa chỉ máy chủ tài khoản
