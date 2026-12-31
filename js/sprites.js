// Atlas nhân vật: 5 hướng gốc (S, SW, W, NW, N), 3 hướng còn lại lật gương.
import { assets, isBmp } from './core.js?v=685508';
const ROWDIR = [0, 1, 2, 3, 4, 3, 2, 1];
const LV = [[0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7], [1, 0], [0.7, 0.7]];
const FLIP = [false, false, false, false, false, true, true, true];

// đứng yên: tóc, tay áo, vạt áo đung đưa theo gió — cắt khung hình thành dải ngang, uốn liền mạch, chân đứng yên
function waveBlit(ctx, src, sx, sy, cw, chh, ax, ay, scale, t) {
  const N = 12, H = ay * scale, off = y => { const h = Math.max(0, Math.min(1.15, -y / H)); return scale * (2.2 * h * h * Math.sin(t * 0.55) + 2.4 * Math.sin(t * 1.9 - h * 7) * Math.min(1, h * 4) * Math.max(0, 1 - h * 0.6)); };
  for (let k = 0; k < N; k++) {
    const s0 = k * chh / N, s1 = Math.min(chh, (k + 1) * chh / N + 0.75), y0 = (s0 - ay) * scale, y1 = (s1 - ay) * scale, o0 = off(y0), o1 = off(y1), m = (o0 - o1) / (y0 - y1);
    ctx.save(); ctx.transform(1, 0, m, 1, o1 - m * y1, 0); ctx.drawImage(src, sx, sy + s0, cw, s1 - s0, -ax * scale, y0, cw * scale, y1 - y0); ctx.restore();
  }
}

// ĐỨNG NGHỈ của model nhân vật chính (atlas có hàng `idle`, `gest`): vòng thở và gió lay 8 khung chạy liên tục;
// nhìn thẳng thì sau vài vòng làm một động tác riêng. a = đối tượng giữ mốc thời gian, trả [hoạt ảnh, khung]
const GEST = [[1, 0.13], [2, 0.13], [3, 0.15], [4, 0.62], [5, 0.15], [6, 0.14], [7, 0.12]], GEST_T = GEST.reduce((q, g) => q + g[1], 0), IDLE_FPS = 6;
export function idlePose(A, a, dir = 0) {
  const now = performance.now() / 1000; if (!a._stT || now - (a._stL || 0) > 0.3) a._stT = now; a._stL = now;   // vừa dừng bước thì bắt đầu từ khung đầu
  const L = 8 / IDLE_FPS, t = now - a._stT, G = A.m.anims.gest;
  if (G && dir === 0) { const R = L * 4, c = t % (R + GEST_T); if (c >= R) { let g = c - R; for (const [f, d] of GEST) { if (g < d) return ['gest', f]; g -= d; } return ['idle', 0]; } return ['idle', c * IDLE_FPS % 8]; }
  return ['idle', t * IDLE_FPS % 8];
}

export function drawSeated(A, ctx, q, dir, x, y, scale, sit, opts) {
  ctx.save(); ctx.beginPath(); ctx.moveTo(x - 90, y - 320); for (let d = -90; d <= 90; d += 6) ctx.lineTo(x + d, y + 6 - Math.min(26, (d / 24) * (d / 24) * 7)); ctx.lineTo(x + 90, y - 320); ctx.closePath(); ctx.clip();
  A.draw(ctx, q[0], dir, q[1], x, y + sit, scale, opts); ctx.restore();
}

let FM = null; const freshMeta = () => FM && performance.now() - FM.t < 60000 ? FM.p : (FM = { t: performance.now(), p: fetch('assets/meta.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.json()) }).p;
export class Atlas {
  constructor(img, meta) { this.img = img; this.m = meta; this.tints = new Map(); }
  // model tải sau: lần đầu cần vẽ thì xin tải, tải xong thay ảnh và xóa bộ nhớ đệm màu
  setImg(im) {
    // thẻ game mở sẵn từ trước lúc cập nhật: ảnh tải về đã là tờ mới (xếp ô khác) mà bảng khung trong máy còn cũ → lấy lại bảng khung mới, khỏi vẽ lệch thành nửa con này nửa con kia
    const nm = this.lazyName || this._name, m0 = this.m; if (nm && m0 && m0.W && (im.width !== m0.W || im.height !== m0.H) && this._mfix !== im) { this._mfix = im; freshMeta().then(M => { const q = (assets.metaOf && assets.metaOf[nm]) || nm; if (M && M[q]) this.m = assets.json[nm] = M[q]; this.setImg(im); }, () => this.setImg(im)); return; }
    this.img = im; this.tints.clear(); if (this.lazyName) this._name = this.lazyName; this.lazyName = null; this._head = undefined; this._top = undefined; this._use = performance.now(); }
  // trả bộ nhớ tờ lâu không dùng (ảnh giải mã sẵn không tự dọn): lần sau cần vẽ thì tải lại từ bộ đệm
  drop() {
    if (!this._name || !isBmp(this.img)) return 0; const im = this.img, n = this._name, v = im.width * im.height * 4; const ph = document.createElement('canvas'); ph.width = ph.height = 1;
    this.img = ph; this.tints.clear(); this.lazyName = n; this._req = false; delete assets.img[n]; delete assets._lz[n]; setTimeout(() => { try { im.close(); } catch (e) {} }, 2000); return v;
  }
  // khung (ô) của một hướng: hàng có ô riêng ôm sát hình hoặc ô lưới chung
  box(anim, dir) { const a = this.m.anims[anim] || this.m.anims.walk || Object.values(this.m.anims)[0], i = a[String(dir)] || a['0'], w = i.w || this.m.cellW, h = i.h || this.m.cellH; return { x: i.w ? i.x : (i.col || 0) * w, y: i.y ?? i.row * h, w, h, ay: i.ay ?? this.m.ay }; }
  need() { if (this.lazyName && !this._req) { this._req = true; const n = this.lazyName; assets.lazy(n).then(im => this.setImg(im)).catch(() => { this._req = false; }); } }
  frames(anim) { return this.m.anims[anim]['0'].n; }
  source(tint) {
    if (this.lazyName) this.need(); else this._use = performance.now();
    return tint ? this.tinted(this.img, tint, tint) : this.img;
  }
  tinted(img, tint, key) {
    if (!this.tints.has(key)) {
      const c = document.createElement('canvas');
      c.width = img.width; c.height = img.height;
      const g = c.getContext('2d');
      g.drawImage(img, 0, 0);
      // nhuộm màu giữ nguyên độ sáng tối (không biến nhân vật thành bóng đen), rồi cắt theo hình gốc
      g.globalCompositeOperation = 'color';
      g.fillStyle = tint; g.fillRect(0, 0, c.width, c.height);
      g.globalCompositeOperation = 'destination-in'; g.drawImage(img, 0, 0);
      this.tints.set(key, c);
    }
    return this.tints.get(key);
  }
  // HOẠT ẢNH NGHỈ (NPC đứng yên): tờ khung riêng idle/<tên>.webp (khung 0 = tư thế nghỉ), tải khi cần.
  // Trả false khi chưa có ảnh để vẽ dáng đứng thường.
  drawIdle(ctx, x, y, scale, frame, opts = {}) {
    const I = this.m.idle; if (!I) return false;
    const im = assets.real(I.src);
    if (!im) { if (!this._idleReq) { this._idleReq = true; assets.lazy(I.src).catch(() => setTimeout(() => { this._idleReq = false; }, 5000)); } return false; }
    scale *= I.res || this.m.res || 1;
    const src = opts.tint ? this.tinted(im, opts.tint, 'idle|' + opts.tint) : im;
    const sx = (frame % I.n) * I.w;
    ctx.save(); ctx.translate(x, y);
    if (opts.alpha != null) ctx.globalAlpha = opts.alpha;
    if (opts.breath != null) { const s = Math.sin(opts.breath); ctx.scale(1 - 0.008 * s, 1 + 0.017 * s); }
    const blit = () => opts.wave != null ? waveBlit(ctx, src, sx, 0, I.w, I.h, I.ax, I.ay, scale, opts.wave) : ctx.drawImage(src, sx, 0, I.w, I.h, -I.ax * scale, -I.ay * scale, I.w * scale, I.h * scale);
    blit();
    if (opts.f1 != null && opts.mix > 0) { ctx.globalAlpha = (opts.alpha ?? 1) * opts.mix; ctx.drawImage(src, (opts.f1 % I.n) * I.w, 0, I.w, I.h, -I.ax * scale, -I.ay * scale, I.w * scale, I.h * scale); ctx.globalAlpha = opts.alpha ?? 1; }
    if (opts.flash) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (opts.alpha ?? 1) * 0.75; blit(); }
    ctx.restore();
    return true;
  }
  draw(ctx, anim, dir, frame, x, y, scale = 0.85, opts = {}) {
    // atlas chỉ có đi/đứng (bộ 65 ảnh): đòn đánh dùng khung sải bước + lao người tới trước cho ra động tác ra đòn
    let lunge = 0, lie = 0;
    // không có dáng ngã: nằm nghiêng bằng khung đứng
    if (anim === 'fall' && !this.m.anims.fall && this.m.anims.walk) { lie = Math.min(1, Math.max(0, (frame - 2) / 4)); anim = this.m.anims.idle ? 'idle' : 'walk'; frame = 0; }
    if (!this.m.anims[anim] && anim !== 'walk' && anim !== 'run' && anim !== 'idle' && this.m.anims.walk) { const k = (frame % 6) / 6; lunge = Math.sin(Math.min(1, k * 1.6) * Math.PI); frame = 2; }
    // model quái mới: đòn đánh dùng khung ra đòn + lao người tới
    if (this.m.lunge && (anim === 'cast' || anim === 'ult' || anim === 'cast2') && this.m.anims.attack) anim = 'attack';
    if (this.m.lunge && anim === 'attack') { const k = Math.min(1, frame / 6); lunge = Math.sin(Math.min(1, k * 1.6) * Math.PI); }
    const a = this.m.anims[anim] || this.m.anims.walk;
    const full = this.m.full8; // atlas đủ 8 hướng thì không lật gương
    const info = a[String(full ? dir : ROWDIR[dir])] || a['0'];
    scale *= this.m.res || 1;
    const f = this.m.atkn && anim === 'attack' ? Math.min(info.n - 1, Math.floor(Math.min(7.99, Math.max(0, frame)) / 8 * info.n)) : Math.floor(frame) % info.n;   // atkn: 8 nhịp đánh trải đều trên số khung thật
    // hàng có ô riêng (atlas nhân vật chính bản mới xếp ôm sát hình) thì dùng ô của hàng, còn lại dùng ô chung
    const cw = info.w || this.m.cellW, chh = info.h || this.m.cellH, ax = info.ax ?? this.m.ax, ay = info.ay ?? this.m.ay, sy0 = info.y ?? info.row * chh;
    const src = this.source(opts.tint);
    ctx.save();
    ctx.translate(x, y);
    // model chỉ có sheet tấn công: đi lại dùng dáng đứng, nhún nhẹ theo bước
    if (this.m.bob && a === this.m.anims.walk && frame) ctx.translate(0, -Math.abs(Math.sin(frame * Math.PI / 4)) * 4 * scale);
    if (lie) { ctx.rotate((dir >= 1 && dir <= 3 ? -1 : 1) * Math.PI / 2 * lie); ctx.translate(0, 0); }
    if (lunge) { const v = LV[dir] || [0, 1]; ctx.translate(v[0] * 14 * lunge, v[1] * 7 * lunge); ctx.rotate(v[0] * 0.12 * lunge); ctx.scale(1 + 0.06 * lunge, 1 - 0.04 * lunge); }
    // atlas 5 hướng vẽ sẵn hướng phải (S, SE, E, NE, N) thì lật ngược lại
    if (!full && (this.m.mirrored ? dir >= 1 && dir <= 3 : FLIP[dir])) ctx.scale(-1, 1);
    if (info.fl) ctx.scale(-1, 1);   // hàng hướng phải không lưu riêng: lật hàng hướng trái
    if (opts.alpha != null) ctx.globalAlpha = opts.alpha;
    // đứng yên vẫn "thở": giãn nhẹ theo chiều cao, neo ở chân; quái biết bay thì dập dềnh
    if (opts.breath != null && !lie && !lunge) { const s = Math.sin(opts.breath); ctx.scale(1 - 0.009 * s, 1 + 0.02 * s); }
    if (this.m.fly && !lie) ctx.translate(0, Math.sin(performance.now() / 170 + x * 0.05) * 4);
    const fx0 = info.w ? info.x + f * cw : (f + (info.col || 0)) * cw;
    if (opts.wave != null && !lie && !lunge) waveBlit(ctx, src, fx0, sy0, cw, chh, ax, ay, scale, opts.wave);
    else ctx.drawImage(src, fx0, sy0, cw, chh, -ax * scale, -ay * scale, cw * scale, chh * scale);
    // chớp trắng khi trúng đòn: vẽ chồng cộng sáng (filter brightness rất nặng trên điện thoại)
    if (opts.flash) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (opts.alpha ?? 1) * 0.75; ctx.drawImage(src, fx0, sy0, cw, chh, -ax * scale, -ay * scale, cw * scale, chh * scale); }
    ctx.restore();
  }
  // chiều cao phần nhìn thấy trên điểm chân (đơn vị ảnh × res), đo một lần ở khung đứng hướng nam: để đặt tên / thanh máu sát đầu
  topH() {
    if (this._top !== undefined) return this._top;
    const img = this.img; if (!img || !img.width || this.lazyName) return null;
    try { const { x: bx, y: by, w: cw, h: ch, ay } = this.box('walk', 0);
      const c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d', { willReadFrequently: true });
      g.drawImage(img, bx, by, cw, ch, 0, 0, cw, ch); const d = g.getImageData(0, 0, cw, ch).data; let top = ch;
      outer: for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) if (d[(y * cw + x) * 4 + 3] > 40) { top = y; break outer; }
      this._top = (ay - top) * (this.m.res || 1); } catch (e) { this._top = null; }
    return this._top;
  }
  // chân dung: tìm đầu nhân vật trong khung nhìn thẳng một lần, cắt vuông quanh đầu và vai
  // để mọi nhân vật hiện cùng cỡ mặt, cố định, không nhún theo bước đi
  headBox() {
    if (this._head) return this._head;
    if (this.m.head) { const h = this.m.head, b = this.box(this.m.anims.idle ? 'idle' : 'walk', 0); return (this._head = { x: b.x + h.x, y: b.y + h.y, s: h.s }); }
    const { x: bx, y: by, w: cw, h: chh } = this.box('walk', 0);
    const c = document.createElement('canvas'); c.width = cw; c.height = chh;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(this.img, bx, by, cw, chh, 0, 0, cw, chh);
    let box = null;
    try {
      const d = g.getImageData(0, 0, cw, chh).data; let y0 = -1, y1 = -1;
      for (let y = 0; y < chh && y0 < 0; y++) for (let x = 0; x < cw; x++) if (d[(y * cw + x) * 4 + 3] > 60) { y0 = y; break; }
      for (let y = chh - 1; y >= 0 && y1 < 0; y--) for (let x = 0; x < cw; x++) if (d[(y * cw + x) * 4 + 3] > 60) { y1 = y; break; }
      if (y0 >= 0) {
        const fh = y1 - y0, hy = y0 + fh * 0.11; let sx = 0, n = 0;
        // tâm ngang của đầu: trung bình các điểm có màu trong dải đầu
        for (let y = Math.round(y0 + fh * 0.04); y < y0 + fh * 0.17; y++) for (let x = 0; x < cw; x++) if (d[(y * cw + x) * 4 + 3] > 60) { sx += x; n++; }
        const hx = n ? sx / n : cw / 2, side = fh * 0.34;
        box = { x: hx - side / 2, y: hy - side * 0.46, s: side };
        // đầu to, đội mũ, búi tóc cao thì khung trên cắt mất mặt: tìm mảng màu da ở nửa trên, mặt nằm thấp quá thì nới khung xuống cho đủ cả cằm
        let fx = 0, fy = 0, k = 0; for (let y = y0; y < y0 + fh * 0.42; y++) for (let x = Math.max(0, Math.round(hx - fh * 0.16)); x < Math.min(cw, hx + fh * 0.16); x++) { const q = (y * cw + x) * 4, r = d[q], v = d[q + 1], b = d[q + 2]; if (d[q + 3] > 200 && r > 150 && v > 95 && b > 60 && r > v + 12 && v > b + 4 && r - b > 26 && r - b < 135) { fx += x; fy += y; k++; } }
        if (k > fh * fh * 0.0016) { fx /= k; fy /= k; if (fy > box.y + side * 0.6) { const S = Math.max(side, Math.min(fh * 0.5, (fy - y0) * 1.72)); box = { x: (hx + fx) / 2 - S / 2, y: Math.max(y0 - fh * 0.03, fy - S * 0.6), s: S }; } }
      }
    } catch (e) {}
    if (!box) box = { x: 20, y: 4, s: cw - 40 };
    box.x += bx; box.y += by;
    return (this._head = box);
  }
  portrait(ctx, x, y, size, tint) {
    const b = this.headBox();
    ctx.save(); ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(this.source(tint), b.x, b.y, b.s, b.s, x - size / 2, y - size / 2, size, size);
    ctx.restore();
  }
}
