// CHUNG cho mọi phần máy chủ: các trang được phép nối vào, và mùa (đợt chơi) đang chạy
//  Đổi tên miền: thêm vào TRANG (và vào "Authorized JavaScript origins" của Google nếu dùng nút Google)
export const TRANG = ['https://vietkig02-a11y.github.io', 'https://ta-la-ta-de.vietkig02.workers.dev'];
export const WEB = o => TRANG.includes(o || '') || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o || '');
//  Tăng MUA (cùng lúc với OL_MUA trong js/olcfg.js) là mọi nhân vật bắt đầu lại: bản lưu mùa trước cất sang ngăn riêng (cu<mùa>:b0…), không xóa; tài khoản và mật khẩu giữ nguyên
export const MUA = 1;
