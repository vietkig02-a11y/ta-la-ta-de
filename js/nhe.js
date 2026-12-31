// ============================================================
// VẼ NHẸ: những thứ vẽ lặp lại mỗi khung (chữ, đốm sáng, giao diện) được vẽ một lần thành ảnh nhỏ rồi chỉ dán lại.
//  · label(): tên người / quái (viền + ruột) — mỗi chuỗi vẽ một lần
//  · floatArt(): số sát thương, tên chiêu bay lên — vẽ lúc hiện ra, sau đó chỉ phóng to thu nhỏ
//  · dot(): đốm sáng tròn theo màu (thay cho tạo dải màu mới ở từng hạt, từng khung)
//  · hudLayer(): cụm giao diện vẽ vào tấm riêng, làm mới vài lần mỗi 1/10 giây chứ không phải mỗi khung
// ============================================================
import { gfx } from './core.js?v=686640';

const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
let MC = null; const measure = (font, s) => { if (!MC) MC = mk(4, 4).getContext('2d'); if (MC._f !== font) MC.font = MC._f = font; return MC.measureText(s).width; };

// ---------- chữ ----------
const LB = new Map(), LMAX = 260;
// o: { font, sz, col, lw (viền), stroke (màu viền), shadow: [dx, dy, màu], align }
export function label(ctx, s, x, y, o) {
  const q = gfx.ss || 1, key = s + '\u0001' + o.font + o.col + (o.lw || 0) + (o.shadow ? 's' : '') + q; let b = LB.get(key);
  if (b) { LB.delete(key); LB.set(key, b); }   // vừa dùng: đưa về cuối hàng
  else {
    const w = measure(o.font, s), p = Math.ceil((o.lw || 0) / 2) + 3, asc = o.sz * 1.15, des = o.sz * 0.42, c = mk((w + p * 2) * q, (asc + des + p * 2) * q), g = c.getContext('2d'); if (!g) return;
    g.scale(q, q); g.font = o.font; g.textAlign = 'left'; g.lineJoin = 'round'; const bx = p, by = p + asc;
    if (o.lw) { g.lineWidth = o.lw; g.strokeStyle = o.stroke || 'rgba(10,6,4,0.9)'; g.strokeText(s, bx, by); }
    if (o.shadow) { g.fillStyle = o.shadow[2]; g.fillText(s, bx + o.shadow[0], by + o.shadow[1]); }
    g.fillStyle = o.col; g.fillText(s, bx, by); b = { c, w, p, by, W: c.width / q, H: c.height / q }; LB.set(key, b); if (LB.size > LMAX) LB.delete(LB.keys().next().value);
  }
  const x0 = x - b.p - (o.align === 'center' ? b.w / 2 : o.align === 'right' ? b.w : 0), y0 = y - b.by; ctx.drawImage(b.c, Math.round(x0 * q) / q, Math.round(y0 * q) / q, b.W, b.H);
}

// ---------- số và chữ bay ----------
const POOL = [], FF = '"Baloo 2", "Trebuchet MS", sans-serif';
// số chí mạng, xuyên giáp: chữ to đậm tô chuyển màu, viền dày, quầng sáng · k: c chí mạng · x xuyên giáp · b cả hai · nh: kèm chữ nhỏ phía trên
// SỐ SÁT THƯƠNG chỉ có ba màu, chí mạng hay xuyên giáp cũng vậy (chỉ to hơn và có chữ kèm): vàng là mình gây ra (cả linh thú, pháp bảo, phù, phản đòn) · đỏ là đối thủ và quái gây cho mình, cho phe mình · xám nhạt là người khác đánh nhau
export const MAU_ST = { minh: '#ffd84a', dich: '#ff5a4a', khac: '#e8e2d4' };
const KM = { c: 'Chí mạng', x: 'Xuyên giáp', b: 'Chí mạng · Xuyên giáp' }, SAC = { [MAU_ST.minh]: ['#fffdea', '#ffdf4e', '#ff9c10', '#3b1c00', 'rgba(255,186,40,0.95)'], [MAU_ST.dich]: ['#fff0ec', '#ff7460', '#dd0f1c', '#30000a', 'rgba(255,40,46,0.95)'], [MAU_ST.khac]: ['#ffffff', '#efe9dc', '#b3a993', '#241d16', 'rgba(60,50,40,0.7)'] };   // chữ kèm theo loại đòn · dải màu theo bên gây ra
const tam = (cw, ch) => { for (let i = POOL.length - 1; i >= 0; i--) if (POOL[i].width >= cw && POOL[i].height >= ch && POOL[i].width < cw * 2.2) return POOL.splice(i, 1)[0]; return mk(Math.max(cw, 96), Math.max(ch, 40)); };
function floatTo(t) {
  const q = gfx.ss || 1, C = SAC[t.color] || SAC[MAU_ST.khac], sz = Math.round(t.size * 1.15), s2 = Math.round(sz * 0.52), f1 = `800 ${sz}px ${FF}`, f2 = `800 ${s2}px ${FF}`, w = Math.max(measure(f1, t.text), t.nh ? measure(f2, KM[t.k]) : 0), p = Math.ceil(sz * 0.14) + 9, up = t.nh ? s2 * 1.08 : 0, W = w + p * 2, H = up + sz * 1.42 + p * 2, c = tam(Math.ceil(W * q), Math.ceil(H * q)), g = c.getContext('2d'); if (!g) return null;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, c.width, c.height); g.scale(q, q); g.lineJoin = 'round'; const cx = W / 2, by = p + up + sz * 1.02, al = g.textAlign; g.textAlign = 'center';
  const ve = (s, f, y, z) => { g.font = f; g.shadowColor = C[4]; g.shadowBlur = 9 * q; g.lineWidth = z * 0.27; g.strokeStyle = C[3]; g.strokeText(s, cx, y); g.shadowBlur = 0; g.shadowColor = 'transparent'; g.lineWidth = z * 0.09; g.strokeStyle = C[0]; g.strokeText(s, cx, y); const G = g.createLinearGradient(0, y - z * 0.76, 0, y + z * 0.04); G.addColorStop(0, C[0]); G.addColorStop(0.42, C[1]); G.addColorStop(1, C[2]); g.fillStyle = G; g.fillText(s, cx, y); };
  if (t.nh) ve(KM[t.k], f2, p + s2 * 0.96, s2); ve(t.text, f1, by, sz); g.textAlign = al; return { c, q, by, W: c.width / q, H: c.height / q, cx };
}
export function floatArt(t) {
  if (t.k) return floatTo(t);
  const q = gfx.ss || 1, num = /^\d+$/.test(t.text), sz = Math.round(t.size * (num ? 1.15 : 1)), font = `800 ${sz}px ${FF}`, lw = Math.max(3, sz * 0.2), w = measure(font, t.text), p = Math.ceil(lw / 2) + 3, asc = sz * 1.1, H = asc + sz * 0.45 + p * 2, W = w + p * 2;
  let c = null; const cw = Math.ceil(W * q), ch = Math.ceil(H * q); for (let i = POOL.length - 1; i >= 0; i--) if (POOL[i].width >= cw && POOL[i].height >= ch && POOL[i].width < cw * 2.2) { c = POOL.splice(i, 1)[0]; break; }
  if (!c) c = mk(Math.max(cw, 96), Math.max(ch, 40)); const g = c.getContext('2d'); if (!g) return null; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, c.width, c.height); g.scale(q, q);
  const by = p + asc; g.font = font; g.lineJoin = 'round'; g.lineWidth = lw; g.strokeStyle = 'rgba(20,8,4,0.85)'; g.strokeText(t.text, p, by); g.fillStyle = t.color; g.fillText(t.text, p, by); if (num) { g.globalAlpha = 0.35; g.fillStyle = '#fff'; g.fillText(t.text, p, by - sz * 0.08); }
  return { c, q, by, W: c.width / q, H: c.height / q, cx: p + w / 2 };
}
export function floatDraw(ctx, t, y, k) { const a = t.a || (t.a = floatArt(t)); if (!a) return; ctx.drawImage(a.c, t.x - a.cx * k, y - a.by * k, a.W * k, a.H * k); }
export function floatFree(t) { if (t.a && POOL.length < 40) POOL.push(t.a.c); t.a = null; }

// ---------- đốm sáng ----------
const DT = new Map(), TAU = Math.PI * 2;
// core: lõi trắng nóng · st: các mốc [vị trí, độ đậm]
export function dot(col, kind = 'p') {
  const key = kind + (col[0] >> 3) + ',' + (col[1] >> 3) + ',' + (col[2] >> 3); let c = DT.get(key); if (c) return c;
  c = mk(64, 64); const g = c.getContext('2d'), G = g.createRadialGradient(32, 32, 0, 32, 32, 32), C = `${col[0] | 0},${col[1] | 0},${col[2] | 0}`;
  if (kind === 'p') { G.addColorStop(0, 'rgba(255,255,240,1)'); G.addColorStop(0.3, `rgba(${C},0.9)`); G.addColorStop(1, `rgba(${C},0)`); }
  else if (kind === 'hit') { G.addColorStop(0, 'rgba(255,255,245,0.95)'); G.addColorStop(0.35, `rgba(${C},0.6)`); G.addColorStop(1, `rgba(${C},0)`); }
  else { G.addColorStop(0, `rgba(${C},1)`); G.addColorStop(1, `rgba(${C},0)`); }   // 'lin': nhạt đều từ tâm ra mép
  g.fillStyle = G; g.beginPath(); g.arc(32, 32, 32, 0, TAU); g.fill(); DT.set(key, c); if (DT.size > 90) DT.delete(DT.keys().next().value); return c;
}

// ---------- giao diện vẽ vào tấm riêng ----------
const HL = new Map(); let hudF = -1; export const hudDirty = () => { for (const L of HL.values()) L.due = true; };   // làm mới sớm, lần lượt mỗi khung một cụm
// vẽ cụm giao diện trong khung (x, y, w, h); ms: bao lâu làm mới một lần; B: danh sách nút của khung hình hiện tại
export function hudLayer(ctx, id, x, y, w, h, ms, B, draw) {
  const q = gfx.ss || 1, n = performance.now(); let L = HL.get(id), cw = Math.ceil(w * q), ch = Math.ceil(h * q);
  if (!L || L.cw !== cw || L.ch !== ch) { L = { c: mk(cw, ch), cw, ch, t: -1e9, b: [] }; L.g = L.c.getContext('2d'); if (!L.g) return draw(ctx); HL.set(id, L); }
  const age = n - L.t;
  if ((L.due || age > ms) && (hudF !== gfx.fno || age > ms * 3)) {   // mỗi khung chỉ làm mới một cụm cho đều nhịp
    L.t = n; L.due = false; hudF = gfx.fno; const g = L.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cw, ch); g.setTransform(q, 0, 0, q, -x * q, -y * q);
    const k = B.length; g.save(); try { draw(g); } finally { g.restore(); } L.b = B.splice(k);
  }
  ctx.drawImage(L.c, x, y, cw / q, ch / q); for (const b of L.b) B.push(b);
}
