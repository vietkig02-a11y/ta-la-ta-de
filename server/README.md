# Máy chủ của Ta Là Tà Đế (bản Online)

Hai việc, hai nơi:

- **Trạm chơi chung** (`src/tram.js`): giữ danh sách người đang chơi, ai đứng khu nào, ai chung đội; chuyển tin giữa các máy; cất dữ liệu chung (máu Yêu Đế, linh mạch, bang hội, bảng xếp hạng). Một mã chạy được ở hai chỗ:
  - **VPS** (`vps/may.js`): đủ cho hơn 1.000 người cùng lúc. Cách thuê và cài: `vps/HUONG-DAN.md`.
  - **Cloudflare** (`src/index.js`): miễn phí, tối đa 200 người cùng lúc, là trạm dự phòng khi có VPS.
- **Tài khoản và bản lưu nhân vật** (`src/taikhoan.js`): luôn ở Cloudflare. Hai loại tài khoản: Google, và tên + mật khẩu.

Game nối tới địa chỉ đầu tiên trong `OL_SERVER` (`js/olcfg.js`), không được thì sang địa chỉ kế; địa chỉ đầu sống lại thì tự quay về.

## Tình trạng

- Cloudflare: `https://ta-la-ta-de.vietkig02.workers.dev`, dự án `ta-la-ta-de`, đọc `wrangler.toml` ở **gốc repo** và tự triển khai lại mỗi lần `main` đổi. Số người đang chơi: `/dem`.
- VPS: chưa có. Khi có: ghi `wss://…` vào đầu `OL_SERVER` rồi phát hành lại; từ đó mỗi lần phát hành, VPS tự lấy `vps/may.min.mjs` mới trong vòng 5 phút.
- Đăng nhập Google: mã ứng dụng (Client ID, giá trị công khai) nằm ở `wrangler.toml` gốc repo, `server/wrangler.toml` và `OL_GOOGLE_ID` trong `js/olcfg.js`, ba chỗ phải trùng nhau.

## Đổi tên miền

1. `src/web.js`: thêm địa chỉ mới vào danh sách trang được phép gọi máy chủ.
2. console.cloud.google.com, dự án `Ta La Ta De`, Client của game: thêm địa chỉ mới vào Authorized JavaScript origins.
3. `index.html`: đổi địa chỉ trong các thẻ `og:` và `canonical`.

## Mùa

`MUA` trong `src/web.js` và `OL_MUA` trong `js/olcfg.js` phải bằng nhau. Tăng cả hai lên 1 là mọi nhân vật và dữ liệu chung bắt đầu lại từ đầu; bản lưu mùa cũ được cất riêng trong tài khoản (khóa `cu<mùa>:`), không bị xóa.

## Tài khoản của chủ game

Mã thử (admin1 tới admin8) và nút đặt lại chỉ mở cho tài khoản chủ game; người khác nhập thì báo mã không đúng. Nhận quyền: đăng nhập tài khoản, mở ô nhập mã quà, nhập **mã chủ game** (`chu-…`) một lần. Repo chỉ giữ băm SHA-256 của mã, ở biến `CHU_MA` trong `wrangler.toml` (gốc repo và `server/`). Đổi mã: thay băm rồi phát hành lại.

## Máy chủ giữ gì

- Tài khoản Google: mã số tài khoản do Google cấp, tên hiển thị. Không giữ email.
- Tài khoản tên + mật khẩu: tên, và mật khẩu ở dạng băm hai lần (máy chơi băm PBKDF2 120.000 vòng trước khi gửi, máy chủ băm thêm 20.000 vòng với muối riêng). Không có email nên không có đường lấy lại mật khẩu.
- Cả hai loại: tối đa 3 bản lưu nhân vật, phiên đăng nhập (dạng băm, sống 60 ngày, tối đa 5 máy).
- Sổ đếm theo địa chỉ mạng (IP), giữ tối đa 24 giờ: đăng ký theo `DK_NGAY`, đăng nhập theo `DN_10P`.
- Một tài khoản bị nhập sai mật khẩu 5 lần liền thì tạm khóa đăng nhập 1 phút, gấp đôi dần tới 15 phút. Máy đang đăng nhập sẵn không bị ảnh hưởng.
- `POST /auth/xoa` xóa hẳn một tài khoản và bản lưu của nó (cần phiên của chính tài khoản đó; tài khoản tên + mật khẩu phải gửi kèm mật khẩu). Game chưa có nút gọi đường này.

## Chạy thử tại chỗ

- Trạm chơi chung: `THU=1 PORT=9200 KHO=/tmp/kho.json node vps/may.js`, rồi mở game với `?olserver=ws://127.0.0.1:9200`.
- Cả phần tài khoản: `npm install` rồi `npx wrangler dev`.

## Bảo mật (31/12/2026)

- `src/kiem.js`: luật kiểm từng bản lưu máy chơi gửi lên. Bản trái luật, tăng nhanh quá mức hoặc cũ hơn bản đang giữ thì không nhận, máy chơi tự lấy lại bản tốt gần nhất. Tài khoản chủ game (đã nhập mã chủ) khỏi kiểm. Đổi luật trong game (điểm mỗi cấp, quà thăng cấp, dòng phụ trang bị, trần cấp) thì sửa cả tệp này.
- Nhận từ người khác (chợ, giao dịch, vòng quay) có thể rất lớn: máy chủ cho máy chơi biết mỗi ô còn được tăng bao nhiêu (`kiem` trong câu trả lời của `/save`), `js/olnhan.js` tính trước bằng chính công thức ấy (`js/olkiem.js` là bản sao của `src/kiem.js`, `tools/dang.py` chép lại mỗi lần đăng). Bạc vượt mức thì giữ hộ ở `o.giu` rồi trả dần; đá, ngọc, phù vượt mức thì không khóa được bàn giao dịch. Thêm nguồn bạc lớn mới (mã tặng, sự kiện…) thì cộng bằng `nhanBac`, đừng cộng thẳng vào `o.gold`.
- Chủ game tặng quà qua bàn giao dịch: máy chủ cấp phiếu (`/auth/phieu`), máy người nhận đổi phiếu (`/auth/nhan`) nên nhận đủ một lần.
- Máy chủ thật chỉ nhận trang trong `TRANG` (`src/web.js`). Muốn thử từ localhost thì chạy máy chủ thử với `THU=1` (Cloudflare tại chỗ: `wrangler dev --var THU:1`).
- Mở mùa mới: tăng `MUA` thì sửa luôn mốc `DOT` trong `src/web.js`.
- Phía máy chơi: `js/olkho.js` (kho niêm phong, bản dự phòng), `js/hk.js` (đường gọi tắt nội bộ, không treo vào window), `js/cong.js` (nội quy trang: thêm máy chủ thì thêm vào `MAY`), `js/olgio.js` (giờ máy chủ; mọi "ngày mới" và hẹn giờ dùng `ngayK()`, `gioSv()`, đừng dùng `Date.now()`). Mã gộp phải mang tên `js/game.js` thì kho mới mở.
