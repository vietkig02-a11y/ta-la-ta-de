// CHUNG cho mọi phần máy chủ: các trang được phép nối vào, và mùa (đợt chơi) đang chạy
//  Đổi tên miền: thêm vào TRANG (và vào "Authorized JavaScript origins" của Google nếu dùng nút Google)
export const TRANG = ['https://vietkig02-a11y.github.io', 'https://ta-la-ta-de.vietkig02.workers.dev'];
//  thu: máy chủ chạy thử (biến THU=1) nhận thêm trang localhost. Máy chủ thật thì không: bản game sửa rồi chạy trên máy riêng không nối vào được
export const WEB = (o, thu) => TRANG.includes(o || '') || (!!thu && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o || ''));
//  Tăng MUA (cùng lúc với OL_MUA trong js/olcfg.js) là mọi nhân vật bắt đầu lại: bản lưu mùa trước cất sang ngăn riêng (cu<mùa>:b0…), không xóa; tài khoản và mật khẩu giữ nguyên
//  DOT: giờ mở mùa đang chạy. Tăng MUA thì sửa luôn mốc này (kiem.js dựa vào đó để biết một nhân vật có thể đã chơi tối đa bao lâu)
export const MUA = 1, DOT = Date.UTC(2026, 11, 30, 5);
