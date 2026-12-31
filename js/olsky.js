// TRỜI DƯỚI CHÂN ĐẢO NỔI. Bản đồ có mục sky thì tranh nền chỉ gồm khối đảo (chỗ còn lại trong suốt), trời là một tấm riêng nằm sau:
//  máy quay đi thì trời trôi chậm hơn đảo → thấy độ cao; mây rời lướt qua khoảng trống giữa trời và đảo; vài cụm mây ôm chân vách đá.
//  sky: { im: tranh trời, f: 0 đứng yên … 1 dính vào đất, may: tờ mây 2 cột × 3 hàng, chan: [[x, y, rộng, ô, độ đậm], …] mây ôm chân vách (tọa độ thế giới) }
import { assets, gfx } from './core.js?v=689375';
import { art, cell } from './olart.js?v=689375';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, LE = 0.03;
// mây rời: z nhỏ ở xa (nhỏ, mờ, chậm), z lớn ở gần đáy đảo
const MAY = Array.from({ length: 10 }, (_, i) => { const z = (i + 0.5) / 10, r = k => { const v = Math.sin(i * 91.7 + k * 47.3) * 9631.7; return v - Math.floor(v); }; return { z, o: (i * 5 + 1) % 6, f: 0.62 + z * 0.3, w: 400 + z * 430 + r(1) * 110, x: (i * 0.618 + 0.13) % 1, y: (i * 0.381 + 0.09) % 1, v: (6 + z * 12) * (0.8 + r(2) * 0.5), a: 0.55 + z * 0.33, lat: r(3) < 0.5 }; });
export const anhTroi = d => d.sky ? [d.sky.im, d.sky.may].filter(k => k && !assets.real(k) && assets.lazyUrl[k]) : [];
export function veTroi(ctx, sc, cx, cy, vw, vh, t) {
  const S = sc.def.sky, im = art(S.im), dong = gfx.anim; if (!im) { ctx.fillStyle = '#8390c6'; ctx.fillRect(cx, cy, vw, vh); return; }
  const f = S.f ?? 0.55, k = Math.max(1, vw / sc.w, vh / sc.h), SW = sc.w * (1 + LE * 2) * k, SH = sc.h * (1 + LE * 2) * k;
  const u = clamp(cx * f + sc.w * LE * (1 + (dong ? Math.sin(t * 0.05) * 0.95 : 0)), 0, SW - vw), v = clamp(cy * f + sc.h * LE * (1 + (dong ? Math.cos(t * 0.037) * 0.6 : 0)), 0, SH - vh);
  ctx.drawImage(im, u / SW * im.width, v / SH * im.height, vw / SW * im.width, vh / SH * im.height, cx, cy, vw, vh);
  if (!dong || !S.may) return; const c0 = (sc.w - vw) / 2, c1 = (sc.h - vh) / 2, nua = gfx.low ? 2 : 1;
  for (let i = nua - 1; i < MAY.length; i += nua) { const m = MAY[i], h = m.w * 0.3, L = sc.w + m.w * 1.2, x = (m.x * L + m.v * t) % L - m.w * 0.1 + (cx - c0) * (1 - m.f), y = m.y * sc.h + (cy - c1) * (1 - m.f) + Math.sin(t * 0.11 + i) * 7; if (x + m.w / 2 < cx || x - m.w / 2 > cx + vw || y + h / 2 < cy || y - h / 2 > cy + vh) continue; cell(ctx, S.may, 2, 3, m.o, x, y, m.w, { a: m.a, flip: m.lat }); }
}
// mây ôm chân vách: vẽ ngay sau đảo, trước nhân vật
export function mayChan(ctx, sc, cx, cy, vw, vh, t) {
  const S = sc.def.sky; if (!S.may || !S.chan) return; const T = gfx.anim ? t : 0;
  S.chan.forEach(([x, y, w, o, a], i) => { const X = x + Math.sin(T * 0.13 + i * 2.1) * 20, Y = y + Math.cos(T * 0.17 + i * 1.3) * 5; if (X + w / 2 < cx || X - w / 2 > cx + vw || Y + w * 0.15 < cy || Y - w * 0.15 > cy + vh) return; cell(ctx, S.may, 2, 3, o, X, Y, w, { a, flip: i % 2 === 1 }); });
}
// rời bản đồ: trả bộ nhớ tấm trời
export function thaTroi(d) { const k = d.sky && d.sky.im; if (!k || !assets.lazyUrl[k]) return; delete assets.img[k]; delete assets._lz[k]; }
