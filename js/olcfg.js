// Trạm chuyển tin riêng của game (Cloudflare Worker, cấu hình ở wrangler.toml gốc repo). Để trống = dùng hai trạm công cộng như trước.
export const OL_SERVER = 'wss://ta-la-ta-de.vietkig02.workers.dev';
// Đăng nhập Google + lưu nhân vật trên máy chủ (js/olgg.js, server/src/taikhoan.js). Điền đủ cả hai thì nút "Đăng nhập bằng Google" hiện ra; để trống thì game chạy như cũ.
export const OL_GOOGLE_ID = '690889836105-vvovdsvapdcn3ifo6nu7uvhg820vc3d1.apps.googleusercontent.com';   // mã ứng dụng Google (OAuth Client ID), dạng 1234567890-abc.apps.googleusercontent.com · phải trùng GOOGLE_CLIENT_ID trong server/wrangler.toml
export const OL_CLOUD = 'https://ta-la-ta-de.vietkig02.workers.dev';   // địa chỉ máy chủ tài khoản
