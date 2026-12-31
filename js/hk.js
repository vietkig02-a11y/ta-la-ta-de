// ĐƯỜNG GỌI TẮT GIỮA CÁC TỆP. Trước đây chúng treo thẳng vào window, ai mở bảng lệnh của trình duyệt (F12) cũng gọi được: tự cho ngọc, tự thêm bạc, tự mở thú cưỡi…
//  Ở trang thật chúng nằm trong một chỗ kín của mã gộp, từ ngoài không với tới. Trang chạy thử trên máy làm game (localhost) vẫn treo vào window để các bài kiểm thử gọi được
export const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
export const KIN = LOCAL ? globalThis : Object.create(null);
