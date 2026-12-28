// Địa chỉ máy chủ online (Cloudflare Worker). Để trống = chơi một mình (lưu trên máy).
export const OL_SERVER = '';
// Đăng nhập Google + lưu nhân vật trên máy chủ (js/olgg.js, server/src/taikhoan.js). Điền đủ cả hai thì nút "Đăng nhập bằng Google" hiện ra; để trống thì game chạy như cũ.
export const OL_GOOGLE_ID = '';   // mã ứng dụng Google (OAuth Client ID), dạng 1234567890-abc.apps.googleusercontent.com · phải trùng GOOGLE_CLIENT_ID trong server/wrangler.toml
export const OL_CLOUD = '';       // địa chỉ máy chủ tài khoản, dạng https://ta-la-ta-de-may-chu.<tên>.workers.dev
