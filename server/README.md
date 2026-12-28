# Máy chủ riêng cho Ta Là Tà Đế (bản Online)

Một Cloudflare Worker, chạy được trên gói miễn phí, làm hai việc:

- **Trạm chuyển tin** giữa các máy chơi (`src/index.js`): thay cho hai trạm trung chuyển công cộng, kết nối kín và ổn định hơn.
- **Tài khoản Google và bản lưu nhân vật** (`src/taikhoan.js`): kiểm tra đăng nhập Google, giữ nhân vật theo tài khoản để đổi máy vẫn còn.

Không bắt buộc: chưa có máy chủ thì game vẫn chạy như cũ (tài khoản trong máy, trạm công cộng).

## Tình trạng

- Máy chủ đã chạy tại `https://ta-la-ta-de.vietkig02.workers.dev` (dự án `ta-la-ta-de` trên Cloudflare, nối với nhánh `main` của repo này). Cloudflare đọc `wrangler.toml` ở **gốc repo** và tự triển khai lại mỗi lần `main` đổi.
- Trạm chuyển tin riêng đã bật (`OL_SERVER` trong `js/olcfg.js`). Muốn quay về hai trạm công cộng: để `OL_SERVER = ''` rồi phát hành lại.
- Đăng nhập Google: còn thiếu mã ứng dụng Google, làm theo mục dưới.

## Bật đăng nhập Google (làm một lần)

1. Vào console.cloud.google.com → tạo dự án → APIs & Services → OAuth consent screen (loại External, điền tên game và email, rồi Publish app) → Credentials → Create credentials → OAuth client ID → Web application →
   ô Authorized JavaScript origins ghi `https://vietkig02-a11y.github.io` → Create. Chép lại Client ID (dạng `1234567890-abc.apps.googleusercontent.com`). Không cần Client secret.
2. Ghi Client ID vào ba chỗ rồi đẩy lên `main`:
   - `wrangler.toml` (gốc repo) và `server/wrangler.toml`: `GOOGLE_CLIENT_ID = "<Client ID>"`
   - `js/olcfg.js`: `OL_GOOGLE_ID = '<Client ID>'`
   - đổi số phiên bản và đóng gói lại `js/game.js` như mọi lần phát hành.

Mở `https://ta-la-ta-de.vietkig02.workers.dev` trên trình duyệt để xem máy chủ đang chạy và đã gắn mã Google chưa.

## Máy chủ giữ gì

Mỗi tài khoản Google: mã số tài khoản do Google cấp, tên hiển thị, tối đa 3 bản lưu nhân vật, phiên đăng nhập (dạng băm, sống 60 ngày, tối đa 5 máy). Không giữ email, không giữ mật khẩu.

## Chạy thử tại chỗ

`npm install` rồi `npx wrangler dev --var GOOGLE_CLIENT_ID:<Client ID>` trong thư mục này.
