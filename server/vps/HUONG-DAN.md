# Đưa máy chủ lên VPS

Máy chủ này lo phần chơi chung (thấy nhau, chat, tổ đội, đánh quái chung, bang hội…). Đăng nhập và bản lưu nhân vật vẫn ở Cloudflare.

## Cần thuê gì

- VPS đặt ở Việt Nam, **2 GB RAM, 1–2 nhân**, băng thông 100 Mbps trong nước không giới hạn dung lượng, hệ điều hành **Ubuntu 22.04 hoặc 24.04**.
- Đã thử với 1.000 người giả lập cùng lúc (cả phần mã hóa đường truyền): hết khoảng 1/4 một nhân, 450 MB RAM, 50 Mbps. Gói 1 nhân là đủ.

## Cài

1. Đăng nhập VPS (nhà cung cấp gửi địa chỉ IP và mật khẩu; đừng gửi mật khẩu cho ai, kể cả trong khung chat). Trên Windows: mở PowerShell, gõ `ssh root@ĐỊA-CHỈ-IP`, gõ `yes` nếu được hỏi, rồi nhập mật khẩu (lúc gõ không hiện chữ là bình thường).
2. Dán một dòng này rồi Enter, chờ 2–3 phút:

   ```
   curl -fsSL https://raw.githubusercontent.com/vietkig02-a11y/ta-la-ta-de/main/server/vps/cai.sh | sudo bash
   ```

   Có tên miền riêng đã trỏ về VPS thì thêm tên vào cuối: `… | sudo bash -s -- may.tenmien.vn`
3. Cuối cùng màn hình hiện một dòng `wss://…`. Gửi dòng đó cho Claude để ghi vào `OL_SERVER` trong `js/olcfg.js` (đứng trước địa chỉ Cloudflare; Cloudflare thành trạm dự phòng).

## Sau khi cài

- Tự chạy lại khi VPS khởi động lại hoặc khi máy chủ lỗi; tự cập nhật theo repo mỗi 5 phút; mỗi ngày cất một bản dữ liệu trong `/opt/talatade/luu`, giữ 7 ngày.
- Số người đang chơi: mở `https://<tên máy chủ>/dem`.
- Nhật ký: `journalctl -u talatade -n 50`.
- VPS hỏng thì mọi máy tự chuyển sang trạm dự phòng Cloudflare (tối đa 200 người), VPS sống lại thì tự quay về.
