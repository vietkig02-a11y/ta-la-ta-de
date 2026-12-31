// CỔNG CỦA TRANG GAME: chạy trước mọi thứ khác (không phải mô-đun)
//  1. Nội quy của trang (Content-Security-Policy): chỉ chạy mã của chính trang này và nút đăng nhập Google, chỉ nói chuyện với máy chủ của game. Có mã lạ chen được vào cũng không chạy, không gửi gì ra ngoài được
//     Đổi hoặc thêm máy chủ trong js/olcfg.js thì thêm địa chỉ vào MAY ở đây (công cụ đăng game có kiểm)
//  2. Báo có bản mới: so phiên bản đang chạy với version.json. Tách khỏi mã game để vẫn báo được khi mã game hỏng
(function () {
  var MAY = ['ta-la-ta-de.vietkig02.workers.dev'], GG = 'https://accounts.google.com/gsi/', thu = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var os = /iP(?:hone|ad|od).* OS (\d+)_/.exec(navigator.userAgent), cu = os && +os[1] < 16;   // iPhone đời cũ chưa đọc được ảnh AVIF, phải chạy bộ giải kèm theo và cần quyền rộng hơn một chút
  var noi = MAY.map(function (m) { return 'https://' + m + ' wss://' + m; }).join(' ') + (thu ? ' http://127.0.0.1:* ws://127.0.0.1:* http://localhost:* ws://localhost:*' : '');
  try {
    var m = document.createElement('meta'); m.httpEquiv = 'Content-Security-Policy';
    m.content = ["default-src 'self'", "script-src 'self' 'wasm-unsafe-eval'" + (cu || thu ? " 'unsafe-eval'" : '') + ' ' + GG + 'client', "worker-src 'self' blob:", "style-src 'self' 'unsafe-inline' " + GG + 'style', "img-src 'self' data: blob:", "font-src 'self' data:", "media-src 'self' data: blob:",
      "connect-src 'self' data: blob: " + noi + ' ' + GG, 'frame-src ' + GG, "object-src 'none'", "base-uri 'none'", "form-action 'self'"].join('; ');
    document.head.appendChild(m);
  } catch (e) { /* trình duyệt quá cũ */ }
  var ban = ((document.currentScript || {}).src || '').match(/[?&]v=([^&]+)/); ban = ban && ban[1];
  function hoi() { if (!ban) return; fetch('version.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { var el = document.getElementById('upd'); if (el && j && j.v && String(j.v) !== ban) el.style.display = 'block'; }).catch(function () {}); }
  // bấm dải báo: lưu trong máy, gửi bản lưu lên máy chủ cho xong (js/olgg.js đưa lời hứa vào cho, chờ tối đa 7 giây) rồi mới tải lại trang
  addEventListener('DOMContentLoaded', function () { var el = document.getElementById('upd'); if (el) el.onclick = function () { if (el.dang) return; el.dang = 1; var cho = [], xong = 0, tai = function () { if (!xong) { xong = 1; location.reload(); } };
    try { dispatchEvent(new Event('tld-save')); dispatchEvent(new CustomEvent('tld-len', { detail: { cho: cho } })); } catch (e) { /* chưa vào game */ }
    if (!cho.length) return setTimeout(tai, 300); el.textContent = 'Đang lưu nhân vật lên máy chủ…'; Promise.all(cho).then(function () { setTimeout(tai, 150); }, tai); setTimeout(tai, 7000); }; });
  setTimeout(hoi, 20000); setInterval(hoi, 180000);
})();
