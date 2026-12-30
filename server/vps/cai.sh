#!/usr/bin/env bash
# CÀI MÁY CHỦ "TA LÀ TÀ ĐẾ" LÊN VPS (Ubuntu 22.04/24.04 hoặc Debian 12) BẰNG MỘT LỆNH
#   curl -fsSL https://raw.githubusercontent.com/vietkig02-a11y/ta-la-ta-de/main/server/vps/cai.sh | sudo bash
#   Có tên miền riêng đã trỏ về VPS thì thêm vào cuối:   ... | sudo bash -s -- may.tenmien.vn
# Chạy lại lệnh này lúc nào cũng được: dữ liệu giữ nguyên, chỉ cập nhật phần chạy.
set -euo pipefail
chay() {   # gói cả bộ cài vào một hàm: bash đọc hết rồi mới chạy, đường truyền đứt giữa chừng thì không chạy dở dang
KHO_MA="https://raw.githubusercontent.com/vietkig02-a11y/ta-la-ta-de/main/server/vps"; NHA=/opt/talatade; TEN="${1:-}"
[ "$(id -u)" = 0 ] || { echo "Hãy chạy với sudo (hoặc tài khoản root)."; exit 1; }
command -v apt-get >/dev/null || { echo "Bộ cài này dành cho Ubuntu hoặc Debian."; exit 1; }
echo "== 1/5 Cài các gói cần thiết"
export DEBIAN_FRONTEND=noninteractive; apt-get update -qq; apt-get install -y -qq curl ca-certificates gnupg debian-keyring debian-archive-keyring apt-transport-https >/dev/null
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 20 ]; then curl -fsSL https://deb.nodesource.com/setup_22.x | bash - >/dev/null; apt-get install -y -qq nodejs >/dev/null; fi
if ! command -v caddy >/dev/null; then
  curl -fsSL https://dl.cloudsmith.io/public/caddy/stable/gpg.key | gpg --dearmor --yes -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -fsSL https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt > /etc/apt/sources.list.d/caddy-stable.list; chmod o+r /usr/share/keyrings/caddy-stable-archive-keyring.gpg /etc/apt/sources.list.d/caddy-stable.list
  apt-get update -qq; apt-get install -y -qq caddy >/dev/null
fi
echo "== 2/5 Tải phần chạy của máy chủ"
id talatade >/dev/null 2>&1 || useradd --system --home "$NHA" --shell /usr/sbin/nologin talatade
mkdir -p "$NHA/du-lieu" "$NHA/luu"; curl -fsSL "$KHO_MA/may.min.mjs" -o "$NHA/may.moi"; node --check --input-type=module < "$NHA/may.moi"; mv "$NHA/may.moi" "$NHA/may.min.mjs"
# tự cập nhật: mỗi 5 phút so với bản trên kho mã, khác thì kiểm rồi thay và khởi động lại (người chơi tự nối lại trong vài giây)
cat > "$NHA/cap-nhat.sh" <<EOF
#!/usr/bin/env bash
set -euo pipefail; cd "$NHA"
if curl -fsSL --max-time 40 "$KHO_MA/may.min.mjs" -o may.moi && ! cmp -s may.moi may.min.mjs && node --check --input-type=module < may.moi; then mv may.moi may.min.mjs; systemctl restart talatade; echo "đã cập nhật"; else rm -f may.moi; fi
# mỗi ngày cất một bản dữ liệu, giữ 7 ngày
N="luu/\$(date +%F).tgz"; [ -f "\$N" ] || { tar czf "\$N" du-lieu; ls -1t luu/*.tgz | tail -n +8 | xargs -r rm -f; }
EOF
chmod +x "$NHA/cap-nhat.sh"; chown -R talatade:talatade "$NHA/du-lieu"
echo "== 3/5 Cho máy chủ tự chạy cùng VPS"
RAM=$(awk '/MemTotal/{print int($2/1024)}' /proc/meminfo); NGUOI=$(( RAM >= 1800 ? 1200 : RAM >= 900 ? 600 : 300 ))
cat > /etc/systemd/system/talatade.service <<EOF
[Unit]
Description=May chu Ta La Ta De
After=network-online.target
Wants=network-online.target
[Service]
User=talatade
WorkingDirectory=$NHA
Environment=PORT=8080 NGHE=127.0.0.1 TOI_DA=$NGUOI SO=1
ExecStart=/usr/bin/env node --max-old-space-size=$(( RAM * 6 / 10 )) $NHA/may.min.mjs
Restart=always
RestartSec=2
LimitNOFILE=65535
[Install]
WantedBy=multi-user.target
EOF
cat > /etc/systemd/system/talatade-capnhat.service <<EOF
[Unit]
Description=Cap nhat may chu Ta La Ta De
[Service]
Type=oneshot
ExecStart=$NHA/cap-nhat.sh
EOF
cat > /etc/systemd/system/talatade-capnhat.timer <<EOF
[Unit]
Description=Cap nhat may chu Ta La Ta De moi 5 phut
[Timer]
OnBootSec=3min
OnUnitActiveSec=5min
[Install]
WantedBy=timers.target
EOF
systemctl daemon-reload; systemctl enable -q talatade talatade-capnhat.timer; systemctl restart talatade; systemctl start talatade-capnhat.timer
echo "== 4/5 Mở cổng web và chứng chỉ https"
IP=$(curl -fsS4 --max-time 15 https://api.ipify.org || hostname -I | awk '{print $1}'); [ -n "$TEN" ] || TEN="$(echo "$IP" | tr . -).sslip.io"
if command -v ufw >/dev/null && [[ "$(ufw status)" == *"Status: active"* ]]; then ufw allow 80/tcp >/dev/null; ufw allow 443/tcp >/dev/null; fi
[ -f /etc/caddy/Caddyfile ] && [ ! -f /etc/caddy/Caddyfile.goc ] && cp /etc/caddy/Caddyfile /etc/caddy/Caddyfile.goc
cat > /etc/caddy/Caddyfile <<EOF
$TEN {
	reverse_proxy 127.0.0.1:8080
}
EOF
systemctl enable -q caddy; systemctl restart caddy
echo "== 5/5 Kiểm tra"
sleep 2; curl -fsS --max-time 10 http://127.0.0.1:8080/dem >/dev/null || { echo "Máy chủ chưa chạy được, xem lỗi: journalctl -u talatade -n 50"; exit 1; }
for _ in $(seq 1 20); do if curl -fsS --max-time 8 "https://$TEN/dem" >/dev/null 2>&1; then OK=1; break; fi; sleep 4; done
echo; echo "------------------------------------------------------------"
if [ "${OK:-}" = 1 ]; then echo " XONG. Gửi dòng dưới đây cho Claude để gắn vào game (không phải mật khẩu):"; else echo " Máy chủ đã chạy nhưng chưa có https. Mở cổng 80 và 443 trong trang quản lý VPS rồi chạy lại lệnh cài. Địa chỉ sẽ là:"; fi
echo; echo "     wss://$TEN"; echo; echo " Tối đa $NGUOI người cùng lúc. Xem số người đang chơi: https://$TEN/dem"
echo "------------------------------------------------------------"
}
chay "$@" </dev/null
