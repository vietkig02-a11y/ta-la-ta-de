# Máy chủ riêng cho Ta Là Tà Đế (bản Online)

Một Cloudflare Worker, chạy được trên gói miễn phí, làm hai việc:

- **Trạm chuyển tin** giữa các máy chơi (`src/index.js`): thay cho hai trạm trung chuyển công cộng, kết nối kín và ổn định hơn.
- **Tài khoản Google và bản lưu nhân vật** (`src/taikhoan.js`): kiểm tra đăng nhập Google, giữ nhân vật theo tài khoản để đổi máy vẫn còn.

Không bắt buộc: chưa có máy chủ thì game vẫn chạy như cũ (tài khoản trong máy, trạm công cộng).

## Bật lên (làm một lần)

1. **Cloudflare**: vào dash.cloudflare.com → Workers & Pages → Create → Import a repository → chọn repo `ta-la-ta-de`, nhánh `main`, ô Root directory ghi `server` → Deploy.
   Xong sẽ có địa chỉ dạng `https://ta-la-ta-de-may-chu.<tên>.workers.dev`. Từ đó mỗi lần repo đổi, Cloudflare tự triển khai lại.
2. **Google**: vào console.cloud.google.com → tạo dự án → APIs & Services → OAuth consent screen (loại External, điền tên game và email, rồi Publish app) → Credentials → Create credentials → OAuth client ID → Web application →
   ô Authorized JavaScript origins ghi `https://vietkig02-a11y.github.io` → Create. Chép lại Client ID (dạng `1234567890-abc.apps.googleusercontent.com`). Không cần Client secret.
3. **Gắn vào game** (ba chỗ, rồi đẩy lên `main`):
   - `server/wrangler.toml`: `GOOGLE_CLIENT_ID = "<Client ID>"`
   - `js/olcfg.js`: `OL_GOOGLE_ID = '<Client ID>'`, `OL_CLOUD = 'https://…workers.dev'`, `OL_SERVER = 'wss://…workers.dev'`
   - đổi số phiên bản và đóng gói lại `js/game.js` như mọi lần phát hành.

Mở địa chỉ `https://…workers.dev` trên trình duyệt để xem máy chủ đang chạy và đã gắn mã Google chưa.

## Máy chủ giữ gì

Mỗi tài khoản Google: mã số tài khoản do Google cấp, tên hiển thị, tối đa 3 bản lưu nhân vật, phiên đăng nhập (dạng băm, sống 60 ngày, tối đa 5 máy). Không giữ email, không giữ mật khẩu.

## Chạy thử tại chỗ

`npm install` rồi `npx wrangler dev --var GOOGLE_CLIENT_ID:<Client ID>` trong thư mục này.
