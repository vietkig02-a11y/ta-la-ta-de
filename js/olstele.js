// ============================================================
// BIA ĐÁ PHÂN KHU (bản Online): tấm bia chấm pixel đặt gần lối vào mỗi bản đồ — chạm vào để đổi khu
// ============================================================
import { KIN } from './hk.js?v=689375';
import { buf, px, rect, hex, hsh, PAL, outline, rngOf } from './pxkit.js?v=689375';
import { nearestFree } from './olcol.js?v=689375';
import { assets } from './core.js?v=689375';

let ART = null;
function art() {
  if (ART) return ART;
  const W = 46, H = 70, b = buf(W, H), S = PAL.rock, M = PAL.moss, G = hex('#8ff0ff'), G2 = hex('#2f9fc4'), r = rngOf(9);
  const tone = (x, y, v) => px(b, x, y, S[Math.max(0, Math.min(7, v + (hsh(x >> 1, y >> 1, 5) < 0.2 ? -1 : hsh(x, y, 6) > 0.86 ? 1 : 0)))]);
  // bệ hai cấp
  for (const [x0, x1, y0, y1] of [[3, 43, 60, 68], [7, 39, 54, 60]]) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) tone(x, y, y < y0 + 2 ? 6 : x > x1 - 5 ? 2 : x < x0 + 3 ? 5 : y > y1 - 3 ? 2 : 4);
  // thân bia đỉnh vòm, cạnh phải dày (có khối)
  for (let y = 6; y < 55; y++) { const k = y < 18 ? Math.sqrt(1 - ((18 - y) / 13) ** 2) : 1, hw = Math.round(14 * k); for (let x = 23 - hw; x < 23 + hw; x++) tone(x, y, x < 23 - hw + 2 ? 6 : y < 8 ? 6 : 4);
    for (let x = 23 + hw; x < 23 + hw + 3; x++) tone(x, y, 2); }
  for (let y = 16; y < 50; y++) for (let x = 13; x < 33; x++) if (x === 13 || x === 32 || y === 16 || y === 49) px(b, x, y, S[1]); else if (x === 14 || y === 17) px(b, x, y, S[2]);
  // chữ khắc phát sáng + ấn tròn trên đỉnh
  for (let y = 20; y < 47; y += 7) for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) if (r() < 0.5 || j === 2) px(b, 20 + i, y + j, j === 2 || r() < 0.5 ? G : G2);
  for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = Math.hypot(x, y); if (d <= 4.2) px(b, 23 + x, 11 + y, d > 3 ? PAL.gold[2] : (x < 0) === (y < 0) ? G : G2); }
  // rêu
  for (let i = 0; i < 90; i++) { const x = 4 + r() * 38 | 0, y = 52 + r() * 14 | 0; rect(b, x, y, 1 + (r() < 0.4), 1, M[1 + (r() * 3 | 0)]); }
  for (let i = 0; i < 26; i++) px(b, 9 + r() * 5 | 0, 26 + r() * 28 | 0, M[1 + (r() * 3 | 0)]);
  const o = outline(b), c = document.createElement('canvas'); c.width = o.w; c.height = o.h; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(o.d.buffer), o.w, o.h), 0, 0);
  return (ART = c);
}

// chỗ đặt bia: cạnh lối vào, chỗ trống, không đè cổng
export function steleTick(game) {
  const sc = game.scene, def = sc && sc.def; if (!def || !def.online || def.noStele) return null;
  if (game._inst || game._dg) { if (def.spots2) def.spots2 = def.spots2.filter(q => q.kind !== 'khu'); return null; }   // phòng riêng: không có bia đổi khu
  if (sc._stele) return sc._stele;
  const s = def.spawn.start || Object.values(def.spawn)[0] || [sc.w / 2, sc.h / 2], far = (x, y) => (def.portals || []).every(g => Math.hypot(x - g.x, y - g.y) > (g.r || 90) + 90);
  let at = def.steleAt || null;
  if (!at) for (const [dx, dy] of [[190, -60], [-190, -60], [190, 110], [-190, 110], [0, -220], [0, 220], [300, 0], [-300, 0]]) { const [x, y] = nearestFree(sc, s[0] + dx, s[1] + dy, 36); if (far(x, y) && x > 60 && y > 120 && x < sc.w - 60 && y < sc.h - 30) { at = [x, y]; break; } }
  if (!at) at = nearestFree(sc, s[0], s[1], 36);
  sc._stele = { x: at[0], y: at[1] };
  def.spots2 = (def.spots2 || []).filter(q => q.kind !== 'khu').concat([{ id: 'bia_khu', kind: 'khu', x: at[0], y: at[1], r: 105, label: 'Bia Đá Phân Khu · đổi khu' }]);
  return sc._stele;
}
KIN.__olSteleActors = game => {
  const p = steleTick(game); if (!p) return [];
  return [{ x: p.x, y: p.y, draw: g => { const hd = game.scene.def.smooth && assets.img['pxh/bia_khu'], im = hd || art(), w = im.width * (hd ? 1 : 2), h = im.height * (hd ? 1 : 2), t = performance.now() / 1000, sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = !!hd;
    g.fillStyle = 'rgba(10,8,20,0.35)'; g.beginPath(); g.ellipse(p.x + 8, p.y - 6, 48, 13, 0, 0, 7); g.fill();
    g.drawImage(im, p.x - w / 2, p.y - h + 4, w, h); g.imageSmoothingEnabled = sm;
    g.save(); g.globalCompositeOperation = 'lighter'; const a = 0.22 + Math.sin(t * 2.4) * 0.1, gl = g.createRadialGradient(p.x, p.y - 70, 4, p.x, p.y - 70, 60); gl.addColorStop(0, `rgba(120,230,255,${a})`); gl.addColorStop(1, 'rgba(120,230,255,0)'); g.fillStyle = gl; g.fillRect(p.x - 60, p.y - 130, 120, 120); g.restore();
    g.save(); g.font = 'bold 13px serif'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,0.8)'; const s = 'Khu ' + ((game.state.ol && game.state.ol.khu) || 1); g.strokeText(s, p.x, p.y - h - 2); g.fillStyle = '#bff6ff'; g.fillText(s, p.x, p.y - h - 2); g.restore(); } }];
};
