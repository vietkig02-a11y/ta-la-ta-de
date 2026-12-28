// Thế giới: dựng cảnh từ dữ liệu, mặt đất vẽ sẵn, va chạm, camera, vẽ theo chiều sâu.
import { W, H, assets, clamp, gfx, veAn } from './core.js?v=468304';
import { SCENES } from './data.js?v=468304';
import { groundFx } from './olgfx.js?v=468304';
import { anhTroi, veTroi, mayChan, thaTroi } from './olsky.js?v=468304';
import { edgeBake, edgeMist, drawPathEdge, isRock, outlined, drawOutlines } from './edgefx.js?v=468304';

const RONG = (() => { const c = document.createElement('canvas'); c.width = c.height = 1; return c; })();
export class Scene {
  constructor(id) {
    this.id = id;
    this.def = SCENES[id];
    if ((this.def.codeMap || this.def.tileMap) && globalThis.__cgBuild) globalThis.__cgBuild(this.def, id);   // bản đồ vẽ bằng code pixel (olpxmap.js)
    this.w = this.def.w; this.h = this.def.h;
    // bản đồ Online: mô hình thêm/ẩn bằng trình sửa bản đồ (mapedits.js)
    if (this.def.online && globalThis.__mapEditPre) globalThis.__mapEditPre(id);
    let ME = this.def.online && globalThis.__mapEditProps ? globalThis.__mapEditProps(id) : null;
    if (ME && this.def.tileMap && ME.tm !== this.def.tileMap) ME = null;   // chỉnh sửa cũ của bản vẽ tay
    if (ME && ME.np != null && ME.np !== this.def.props.length) ME = { ...ME, hide: [] };
    const src = ME ? [...this.def.props.filter((p, i) => !(ME.hide || []).includes(i)), ...(ME.props || []).filter(p => assets.khung(p.img))] : this.def.props;
    // viền: mặc định không tô — bật trong trình sửa bản đồ (đường, đá, mép đất, nét vẽ tay, từng mô hình)
    const OL = this.olEdit = this.def.online && globalThis.__mapEditOl ? globalThis.__mapEditOl(id) : null;
    const gan = p => {
      let im = assets.khung(p.img); if (!im) return { im: RONG, fr: null, pw: 0, ph: 0 };   // ảnh không còn trong kho: bỏ qua, không làm hỏng bản đồ
      if (this.def.online && im && !im._ph && OL && (p.ol || (OL.rock && isRock(p.img)) || (OL.objs && OL.objs.includes(this.def.props.indexOf(p))))) { const t = Math.max(1, Math.round(3 / p.s)), k = p.img + '#v' + t; im = assets.real(k) || (assets.img[k] = outlined(im, t)); }   // mô hình được chọn viền
      return { im, fr: p.frames ? p.frames.map(k => assets.khung(k)).filter(Boolean) : null, pw: im.width * p.s, ph: im.height * p.s };
    };
    this.props = src.map(p => ({ ...p, ...gan(p) }));
    // mô hình nào ảnh còn đang tải: chờ đủ rồi thế ảnh thật vào (màn tải vẫn che bản đồ)
    const cho = new Set(); for (const p of this.props) for (const c of [p.im, ...(p.fr || [])]) if (c && c._ph) cho.add(c._ph); for (const k of anhTroi(this.def)) cho.add(k);
    const theAnh = () => { if (!cho.size) return; src.forEach((p, i) => { for (const k of [p.img, ...(p.frames || [])]) assets.that(k); Object.assign(this.props[i], gan(p)); }); };
    this.water = [];
    this.indoor = !!this.def.interior;
    this.zoom = this.def.zoom || 1;
    const need = this.def.art || this.def.groundArt, make = () => this.def.art ? this.artGround() : this.buildGround(), late = need && !assets.real(need) && assets.lazyUrl[need];
    // đang chờ tranh nền hoặc mô hình (màn tải che kín): khỏi dựng nền tạm cả bản đồ rồi bỏ, vào bản đồ nhanh gần gấp đôi
    if (late || cho.size) { const c = document.createElement('canvas'); c.width = c.height = 8; c._tmp = 1; this.ground = c; } else this.ground = make();
    assets.keepGround(need);
    if (late || cho.size) { this.loading = true; let xong = false;
      const dung = () => { if (xong || this.dead) return; xong = true; theAnh(); this.ground = make(); this.mini = this.buildMini(); this._dark = null; this.loading = false; }, T = setTimeout(dung, 15000);
      Promise.all([late ? assets.lazy(need).catch(() => null) : null, assets.doi([...cho])]).then(() => { clearTimeout(T); dung(); }); }
    this.mini = this.buildMini();
    this.initAmbient();
    this.cam = { x: 0, y: 0 };
  }

  // Nền ngoài trời: chỉ dùng ảnh người dùng gửi (bản đồ vẽ tay + decal địa hình), không vẽ cỏ/hoa/sỏi/đường bằng code
  buildGround() {
    const d = this.def, w = d.w, h = d.h;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d');
    const im = assets.img[d.groundArt] || assets.img[d.groundFb || 'gr_dongco'];
    const k = Math.max(w / im.width, h / im.height), iw = im.width * k, ih = im.height * k;
    g.save(); g.imageSmoothingEnabled = !d.pixel || !!d.paint; g.imageSmoothingQuality = 'high';
    if (d.groundFlip) { g.translate(w, 0); g.scale(-1, 1); }
    g.drawImage(im, (w - iw) / 2, (h - ih) / 2, iw, ih); g.restore();
    if (d.pathEdge && this.olEdit?.path) drawPathEdge(g, d.pathEdge, w, h);   // viền hai bên dải đường đi (bật trong trình sửa)
    drawOutlines(g, this.olEdit?.lines);
    for (const [img, x, y, s] of d.decals) {
      const dm = assets.img[img];
      g.drawImage(dm, x - dm.width * s / 2, y - dm.height * s / 2, dm.width * s, dm.height * s);
    }
    if (d.tint) { g.fillStyle = d.tint; g.fillRect(0, 0, w, h); }
    // bóng đổ của công trình để khối nhà đứng vững trên nền ảnh
    const sh = document.createElement('canvas'), sg = sh.getContext('2d');
    const PX = d.pixel ? Math.max(1, Math.round(+d.pixel) || 3) : 1, sl = PX > 1 ? document.createElement('canvas') : null, sc = sl ? (sl.width = Math.ceil(w / PX), sl.height = Math.ceil(h / PX), sl.getContext('2d')) : null;
    const land = d.landMask && assets.img[d.landMask], lay = land ? document.createElement('canvas') : null;
    if (lay) { lay.width = w; lay.height = h; }
    const out = lay ? lay.getContext('2d') : g;
    const tg = sc || out; if (sc) { sc.scale(1 / PX, 1 / PX); sc.imageSmoothingEnabled = !!d.paint; }
    for (const p of this.props) {
      if (p.noshadow || !p.im || p.im._ph) continue;   // vật tách từ ảnh nền đã có bóng vẽ sẵn
      sh.width = p.im.width; sh.height = p.im.height;
      sg.globalCompositeOperation = 'source-over'; sg.drawImage(p.im, 0, 0);
      sg.globalCompositeOperation = 'source-in'; sg.fillStyle = '#0c1406'; sg.fillRect(0, 0, sh.width, sh.height);
      tg.save(); tg.globalAlpha = sc ? 1 : 0.25; tg.translate(p.x, p.y - 4);
      tg.transform(1, 0, -0.9, 0.42, 0, 0);
      tg.drawImage(sh, -p.pw / 2, -p.ph, p.pw, p.ph); tg.restore();
    }
    if (sc) {   // bản đồ pixel: bóng cứng mép, một tông; bản đồ vẽ: giữ mép mềm (mép cứng trông như vệt xám rách)
      if (!d.paint) { const id = sc.getImageData(0, 0, sl.width, sl.height), a = id.data; for (let i = 3; i < a.length; i += 4) a[i] = a[i] > 90 ? 255 : 0; sc.putImageData(id, 0, 0); }
      out.save(); out.globalAlpha = 0.24; out.imageSmoothingEnabled = !!d.paint; out.drawImage(sl, 0, 0, sl.width * PX, sl.height * PX); out.restore();
    }
    if (lay) { out.globalCompositeOperation = 'destination-in'; out.drawImage(land, 0, 0, w, h); g.drawImage(lay, 0, 0); }
    this._landImg = land || null;
    if (d.sky) c._mist = [214, 206, 234]; else if (d.online && !d.interior) edgeBake(c, land, !!this.olEdit?.land && !d.noEdgeLine);   // mép bản đồ: bóng, viền, rìa tối (đảo nổi trên mây thì không)
    return c;
  }

  // Nội thất dùng ảnh vẽ sẵn (lớp nền: phong cảnh cửa sổ + phòng + đệm)
  artGround() {
    const c = document.createElement('canvas'); c.width = this.w; c.height = this.h;
    const g = c.getContext('2d'), im = assets.img[this.def.art] || assets.img[this.def.artFb];
    g.imageSmoothingEnabled = !this.def.pixel;
    if (im) g.drawImage(im, 0, 0, this.w, this.h); else { g.fillStyle = '#2a2420'; g.fillRect(0, 0, this.w, this.h); }
    if (this.def.tint) { g.fillStyle = this.def.tint; g.fillRect(0, 0, this.w, this.h); }
    return c;
  }

  // bản đồ thu nhỏ: nền + công trình, vẽ một lần
  buildMini() {
    const k = Math.min(200 / this.w, 150 / this.h), c = document.createElement('canvas');
    c.width = Math.round(this.w * k); c.height = Math.round(this.h * k);
    const g = c.getContext('2d');
    const troi = this.def.sky && assets.real(this.def.sky.im); if (troi) g.drawImage(troi, 0, 0, c.width, c.height);
    g.drawImage(this.ground, 0, 0, c.width, c.height);
    for (const p of this.props) if (p.flip) { g.save(); g.translate(p.x * k, 0); g.scale(-1, 1); g.drawImage(p.im, -p.pw / 2 * k, (p.y - p.ph) * k, p.pw * k, p.ph * k); g.restore(); } else g.drawImage(p.im, (p.x - p.pw / 2) * k, (p.y - p.ph) * k, p.pw * k, p.ph * k);
    this.miniK = k; return c;
  }

  // hệ số phóng nhân vật theo chiều sâu (chỉ cảnh vẽ chính diện)
  scaleAt(y) {
    const d = this.def.depth; if (!d) return 1;
    const t = Math.max(0, Math.min(1, (y - d[0]) / (d[2] - d[0])));
    return d[1] + (d[3] - d[1]) * t;
  }

  // hiệu ứng môi trường: cánh hoa rơi, bóng mây trôi, mặt nước lấp lánh
  initAmbient() {
    this.clouds = [];
    for (let i = 0; i < (this.indoor ? 0 : 5); i++) this.clouds.push({ x: Math.random() * this.w, y: Math.random() * this.h, r: 260 + Math.random() * 260, v: 14 + Math.random() * 10 });
    const v = document.createElement('canvas'); v.width = W; v.height = H;   // đúng cỡ màn vẽ để dán thẳng: tấm nhỏ phóng to nặng gấp mấy lần khi máy không có card đồ họa
    const vg = v.getContext('2d');
    const grad = vg.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.72);
    grad.addColorStop(0, 'rgba(0,0,0,0)'); grad.addColorStop(1, 'rgba(8,4,16,0.55)');
    vg.fillStyle = grad; vg.fillRect(0, 0, W, H);
    const top = vg.createLinearGradient(0, 0, 0, H * 0.35);
    top.addColorStop(0, this.def.soul ? 'rgba(200,215,255,0.22)' : 'rgba(255,225,200,0.2)'); top.addColorStop(1, 'rgba(255,255,255,0)');
    vg.fillStyle = top; vg.fillRect(0, 0, W, H * 0.35);
    this.vignette = v;
    this.lastT = performance.now();
  }

  drawAmbientWorld(ctx, t) {
    // bóng mây phủ cả nhân vật lẫn công trình (bản đồ pixel: bỏ, mảng tối trôi qua nền pixel gây chói mắt)
    if (this.def.pixel) return;
    for (const c of this.clouds) {
      const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r);
      g.addColorStop(0, 'rgba(10,20,30,0.16)'); g.addColorStop(1, 'rgba(10,20,30,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(c.x, c.y, c.r * 1.4, c.r * 0.8, 0, 0, 7); ctx.fill();
    }
  }

  drawAmbientScreen(ctx, dt) {
    if (!this.def.pixel) for (const c of this.clouds) { c.x += c.v * dt; c.y += c.v * 0.35 * dt; if (c.x - c.r * 1.4 > this.w) { c.x = -c.r * 1.4; c.y = Math.random() * this.h; } if (c.y - c.r > this.h) c.y = -c.r; }
    const cdx = (this.cam.x - (this.pcx ?? this.cam.x)) * this.zoom, cdy = (this.cam.y - (this.pcy ?? this.cam.y)) * this.zoom;
    this.pcx = this.cam.x; this.pcy = this.cam.y;
    if (gfx.wk > 0.02) { ctx.globalAlpha = gfx.wk; ctx.drawImage(this.vignette, 0, 0, W, H); ctx.globalAlpha = 1; }
  }

  // đẩy thực thể ra khỏi vật cản (hình elip ở chân vật thể)
  collide(e) {
    if (this.def.online && globalThis.__olCollide) return globalThis.__olCollide(this, e);   // bản Online: vật cản theo từng điểm ảnh (olcol.js)
    for (const p of this.props) {
      if (!p.col) continue;
      const cx = p.x, cy = p.y - p.col.oy, rx = p.col.rx + e.r, ry = p.col.ry + e.r * 0.6;
      const dx = (e.x - cx) / rx, dy = (e.y - cy) / ry, d = Math.hypot(dx, dy);
      if (d < 1 && d > 0.0001) { e.x = cx + dx / d * rx; e.y = cy + dy / d * ry; }
    }
    for (const [x1, y1, x2, y2] of this.def.blocks || []) {
      const ex1 = x1 - e.r, ex2 = x2 + e.r, ey1 = y1 - e.r * 0.5, ey2 = y2 + e.r * 0.5;
      if (e.x > ex1 && e.x < ex2 && e.y > ey1 && e.y < ey2) {
        const pen = [[e.x - ex1, -1, 0], [ex2 - e.x, 1, 0], [e.y - ey1, 0, -1], [ey2 - e.y, 0, 1]].sort((a, b) => a[0] - b[0])[0];
        if (pen[1] < 0) e.x = ex1; else if (pen[1] > 0) e.x = ex2; else if (pen[2] < 0) e.y = ey1; else e.y = ey2;
      }
    }
    e.x = clamp(e.x, 40, this.w - 40); e.y = clamp(e.y, this.def.minY || 260, this.h - 16);
    // bản đồ có vùng đi được dạng đa giác (cầu, bệ đình): ra ngoài thì trượt dọc mép hoặc quay về điểm hợp lệ gần nhất
    const wk = this.def.walk;
    if (wk) {
      if (e._wsc !== this) { e._wsc = this; e._wx = null; }
      if (inWalk(wk, e.x, e.y)) { e._wx = e.x; e._wy = e.y; }
      else if (e._wx != null) {
        if (inWalk(wk, e.x, e._wy)) e.y = e._wy; else if (inWalk(wk, e._wx, e.y)) e.x = e._wx; else { e.x = e._wx; e.y = e._wy; }
        e._wx = e.x; e._wy = e.y;
      }
    }
  }

  follow(t, dt) {
    const vw = W / this.zoom, vh = H / this.zoom;
    const O = this.camOut || 0; if (O) { const k = 1 - Math.pow(0.001, dt), tx = clamp(t.x - vw / 2, -O, this.w - vw + O), ty = clamp(t.y - vh / 2 - 40, -O, this.h - vh + O * 0.4); this.cam.x += (tx - this.cam.x) * k; this.cam.y += (ty - this.cam.y) * k; return; }   // cảnh độ kiếp: máy quay được lấn ra ngoài mép bản đồ để nhân vật luôn ở giữa
    const tx = vw >= this.w ? (this.w - vw) / 2 : clamp(t.x - vw / 2, 0, this.w - vw);
    const cy = this.def.camY, ty = cy ? clamp(t.y - vh / 2 - 40, cy[0], cy[1]) : vh >= this.h ? (this.h - vh) / 2 : clamp(t.y - vh / 2 - 40, 0, this.h - vh);   // camY: bản đồ giữ máy quay trong một dải dọc
    const k = 1 - Math.pow(0.001, dt);
    this.cam.x += (tx - this.cam.x) * k; this.cam.y += (ty - this.cam.y) * k;
  }

  setZoom(z) { this.zoom = clamp(z, 0.6, 1.8); }
  toScreen(x, y) { return [(x - this.cam.x) * this.zoom, (y - this.cam.y) * this.zoom]; }
  toWorld(sx, sy) { return [sx / this.zoom + this.cam.x, sy / this.zoom + this.cam.y]; }
  snap(t) { // đặt camera ngay vào mục tiêu
    this.follow(t, 100);
  }

  // bản đồ tối (hang, rừng đêm, nhà ma…): đo độ sáng ảnh nền một lần; def.dark ép bật/tắt
  isDark() {
    if (this._dark != null) return this._dark;
    if (this.def.dark != null) return (this._dark = !!this.def.dark);
    const im = assets.img[this.def.groundArt] || assets.img[this.def.art]; if (!im) return (this._dark = false);
    try { const c = document.createElement('canvas'); c.width = 48; c.height = 36; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, 48, 36);
      const d = g.getImageData(0, 0, 48, 36).data; let L = 0; for (let i = 0; i < d.length; i += 4) L += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      this._lum = L / (d.length / 4); this._dark = this._lum < 85; } catch (e) { this._dark = false; }
    return this._dark;
  }
  // rời bản đồ: trả ngay bộ nhớ nền và các lớp phát sáng (15–60 MB mỗi bản đồ), không chờ trình duyệt dọn
  dispose() {
    if (this.dead) return; this.dead = true; const z = c => { if (c && c.getContext && c.width) c.width = c.height = 0; }, F = this._fx;
    z(this.ground); z(this.vignette); thaTroi(this.def); if (F) { for (const L of F.layers || []) { z(L.em); z(L.bloom); } z(F.lc); z(F.fc); z(F.so); F.layers = []; }
  }
  draw(ctx, actors, under, over, player) {
    if (this.dead) return;
    const z = this.zoom, vw = W / z, vh = H / z;
    const cx = this.cam.x, cy = this.cam.y;
    const now = performance.now(), t = now / 1000, dt = Math.min(0.05, (now - this.lastT) / 1000); this.lastT = now;
    ctx.fillStyle = '#120c08'; ctx.fillRect(0, 0, W, H);
    // bản đồ pixel: khóa máy quay vào đúng điểm ảnh màn hình để nền không lăn tăn khi đi
    ctx.save(); ctx.scale(z, z); if (this.def.pixel) ctx.translate(-Math.round(cx * z * gfx.ss) / (z * gfx.ss), -Math.round(cy * z * gfx.ss) / (z * gfx.ss)); else ctx.translate(-cx, -cy);
    if (this.def.sky) veTroi(ctx, this, cx, cy, vw, vh, t);   // đảo nổi: trời ở sau, trôi chậm hơn đảo
    { const sx = Math.max(0, Math.floor(cx)), sy = Math.max(0, Math.floor(cy)), sw = Math.min(this.w, Math.ceil(cx + vw) + 1) - sx, sh = Math.min(this.h, Math.ceil(cy + vh) + 1) - sy;
      if (this.def.pixel && !this.def.paint && gfx.ss === 1) ctx.imageSmoothingEnabled = false;
      ctx.drawImage(this.ground, sx, sy, sw, sh, sx, sy, sw, sh); ctx.imageSmoothingEnabled = true; }
    if (this.def.sky) mayChan(ctx, this, cx, cy, vw, vh, t);
    // wk: 1 = đủ các lớp phủ cả màn hình (sương mép, quầng sáng nền, viền tối) · 0 = đang đánh đông trên máy yếu hoặc chọn đồ họa Thấp → nhường sức tô cho nhân vật, chuyển dần không giật hình
    if (this.def.online) gfx.wk = Math.max(0, Math.min(1, (gfx.wk ?? 1) + (gfx.mode === 'low' || (gfx.war && (gfx.touch || gfx.ft > 24)) ? -1.4 : 1.4) * dt)); else gfx.wk = 1;
    if (this.def.online && !this.def.interior && gfx.anim) edgeMist(ctx, this, cx, cy, vw, vh, t);   // mây mù trôi ở mép
    const FX = this.def.online && gfx.anim ? groundFx(this) : null;   // bản Online: mặt sàn động (sáng, sét, dung nham, trận pháp…)
    if (FX) FX.floor(ctx, this, t, dt, player);
    // vùng đang thấy (tọa độ thế giới): hiệu ứng, nhân vật ngoài vùng này thì khỏi vẽ
    const V = gfx.view = gfx.view0 = [cx, cy, cx + vw, cy + vh];
    let crowd = 0, fight = 0; for (const a of actors) { if (a.dead || !(a.isHero || a.isRemote || a.isBot)) continue; if (!a.isBot) fight++; if (a.x > cx - 120 && a.x < cx + vw + 120 && a.y > cy - 80 && a.y < cy + vh + 160) crowd++; }
    gfx.crowd = crowd; gfx.war = fight >= 3; gfx.many = gfx.war || (crowd >= 3 && (gfx.touch || gfx.ft > 26));   // đông người (bang chiến, tổ đội, trợ chiến boss…): vẽ gọn cho người khác
    under(ctx);
    const list = [];
    for (const p of this.props) {
      if (p._an || p.x + p.pw / 2 < cx || p.x - p.pw / 2 > cx + vw || p.y - p.ph > cy + vh || p.y < cy) continue;
      list.push({ y: p.y, draw: () => {
        // nhân vật đứng sau nhà/cây thì làm mờ vật che
        let a = 1;
        if (!p.nofade) {
        if (player && player.y < p.y - 10 && player.y > p.y - p.ph * 0.85 && Math.abs(player.x - p.x) < p.pw * 0.42) a = 0.5;
        // vòng trận độ kiếp (kz): vật nào che vào vòng thì làm trong suốt
        const k = this.kz; if (k && p.y > k.y - k.ry - 30 && p.y - p.ph < k.y + k.ry && p.x + p.pw * 0.5 > k.x - k.rx && p.x - p.pw * 0.5 < k.x + k.rx) a = Math.min(a, k.a);
        }
        ctx.globalAlpha = a; const px = this.def.pixel && !(p.img && p.img.startsWith('pxh/')); if (px) ctx.imageSmoothingEnabled = false;
        if (p.sway && (gfx.anim || !this.def.online)) {
          // cây đung đưa theo gió, gốc đứng yên
          const k = Math.sin(t * 1.3 + p.x * 0.013) * 0.018 + Math.sin(t * 2.9 + p.y * 0.02) * 0.006;
          ctx.save(); ctx.translate(p.x, p.y); ctx.transform(1, 0, -k, 1, 0, 0);
          ctx.drawImage(p.im, -p.pw / 2, -p.ph, p.pw, p.ph); ctx.restore();
        } else if (p.flip) { ctx.save(); ctx.translate(p.x, 0); ctx.scale(-1, 1); ctx.drawImage(p.im, -p.pw / 2, p.y - p.ph, p.pw, p.ph); ctx.restore(); }
        else ctx.drawImage(p.fr ? p.fr[gfx.anim || !this.def.online ? (t * 7 | 0) % p.fr.length : 0] : p.im, p.x - p.pw / 2, p.y - p.ph, p.pw, p.ph);
        ctx.globalAlpha = 1; if (px) ctx.imageSmoothingEnabled = true;
        if (FX && p.gfx) FX.prop(ctx, p, t, a);
      } });
    }
    for (const a of actors) { if (a.sortY == null && !a.isPlayer && !(a.d && (a.d.boss || a.st === 'cast')) && (a.x < V[0] - 220 || a.x > V[2] + 220 || a.y < V[1] - 70 || a.y > V[3] + 330)) continue;
    list.push({ y: a.sortY ?? a.y, draw: () => {   // sortY: vật bay trên trời vẽ đè lên
      const m = a.noDepth ? 1 : this.scaleAt(a.y);
      if (m === 1) return a.draw(ctx);
      ctx.save(); ctx.translate(a.x, a.y); ctx.scale(m, m); ctx.translate(-a.x, -a.y); a.draw(ctx); ctx.restore();
    } }); }
    list.sort((a, b) => a.y - b.y);
    for (const d of list) veAn(ctx, d.draw, 'vật');
    // phối cảnh không khí (xa – gần): phần xa phía trên phủ một lớp sương nhạt xanh lam, càng gần càng trong
    if (this.def.haze) { const hz = this.def.haze, g = ctx.createLinearGradient(0, hz.y0 || 0, 0, hz.y1);
      g.addColorStop(0, `rgba(${hz.col},${hz.a})`); g.addColorStop(0.55, `rgba(${hz.col},${hz.a * 0.35})`); g.addColorStop(1, `rgba(${hz.col},0)`);
      ctx.fillStyle = g; ctx.fillRect(Math.max(0, cx - 10), hz.y0 || 0, vw + 20, hz.y1 - (hz.y0 || 0)); }
    this.drawAmbientWorld(ctx, t);
    if (FX) FX.air(ctx, this, t, dt);
    over(ctx); gfx.view = null;
    ctx.restore();
    if (player && this.isDark() && !player.hidden) drawTorch(ctx, this, player, t);
    if (this.night) {
      // ban đêm: phủ xanh tối, đèn sen và đèn lồng tỏa sáng
      const nk = typeof this.night === 'number' ? Math.max(0, Math.min(1, this.night)) : 1;   // độ tối (đoạn phim dùng đêm dịu để chiêu thức còn rực)
      ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgb(${Math.round(255 - 185 * nk)},${Math.round(255 - 175 * nk)},${Math.round(255 - 105 * nk)})`; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      for (const [lx, ly, r, a] of this.def.lights || []) {
        const [sx, sy] = this.toScreen(lx, ly), R = r * this.zoom;
        const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, R);
        g.addColorStop(0, `rgba(255,190,120,${a})`); g.addColorStop(1, 'rgba(255,190,120,0)');
        ctx.fillStyle = g; ctx.fillRect(sx - R, sy - R, R * 2, R * 2);
      }
      ctx.restore();
    }
    if (FX) FX.screen(ctx, this, t);
    this.drawAmbientScreen(ctx, dt);
  }
}

function inPoly(P, x, y) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
  }
  return c;
}
export function inWalk(polys, x, y) { for (const P of polys) if (inPoly(P, x, y)) return true; return false; }

// ---------- ánh đuốc quanh Tạ Diệm ở bản đồ tối ----------
let warmCv = null;
function drawTorch(ctx, sc, p, t) {
  if (!warmCv) { warmCv = document.createElement('canvas'); warmCv.width = warmCv.height = 128; const g = warmCv.getContext('2d'), w = g.createRadialGradient(64, 64, 0, 64, 64, 64); w.addColorStop(0, 'rgba(255,170,80,1)'); w.addColorStop(1, 'rgba(255,140,60,0)'); g.fillStyle = w; g.fillRect(0, 0, 128, 128); }
  const [sx, sy0] = sc.toScreen(p.x, p.y), sy = sy0 - 50 * sc.zoom, soft = sc.def.softDark, fl = 1 + Math.sin(t * 11) * 0.025 + Math.sin(t * 17.3) * 0.02, R = (soft ? 460 : 300) * sc.zoom * fl * 0.75;
  // quầng lửa ấm quanh người
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (soft ? 0.08 : 0.2) * fl; ctx.drawImage(warmCv, sx - R, sy - R, R * 2, R * 2); ctx.restore();
}
