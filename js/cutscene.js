// ĐẠO DIỄN ĐOẠN PHIM: chạy danh sách "cảnh quay" trong assets/story/cutscenes.json.
// Lời thoại vẫn lấy từ kich_ban.json theo mã dòng ({ "say": "c198_01_01" }); file cutscenes chỉ lo máy quay,
// diễn viên, chiêu thức, hiệu ứng. Dòng thoại nào không được nhắc tới vẫn tự hiện đúng thứ tự, nên sửa kịch bản không làm kẹt phim.
// Một phần tử là mảng [...] thì các lệnh bên trong chạy song song.
import { dir8, W, H } from './core.js?v=044567';
import { ui, FONT } from './ui.js?v=044567';
import { NPC } from './entities.js?v=044567';
import { fx, addFx, pfx, fitS, addText, petalBurst, setWeather } from './combat.js?v=044567';

// ---- lớp phủ điện ảnh: tên chiêu lớn giữa màn hình, vệt tốc độ, quay chậm ----
const ov = { banner: null, lines: null, objs: [], scene: null, still: null };
const rnow = () => performance.now() / 1000;
// quay chậm theo thời gian thật (k = 0.05 gần như khựng hình); hết hạn tự trở lại bình thường
function slow(k, sec) { globalThis.__timeScale = k; const id = (slow.id = (slow.id || 0) + 1); setTimeout(() => { if (slow.id === id) globalThis.__timeScale = 1; }, sec * 1000); }
export function drawCutsceneOverlay(ctx) {
  const now = rnow(), S = ov.scene;
  if (ov.objs.length && S) { ctx.save(); ctx.scale(S.zoom, S.zoom); ctx.translate(-S.cam.x, -S.cam.y); for (const o of ov.objs) o.draw(ctx); ctx.restore(); }   // vật phát sáng: vẽ đè lên lớp đêm
  // tranh toàn màn hình (khung hình điện ảnh): lia chậm và phóng nhẹ, hiện / tắt dần
  const st = ov.still; if (st && st.im.naturalWidth) {
    const t = now - st.t0, a = Math.min(1, t / st.fade, st.off ? Math.max(0, 1 - (now - st.off) / st.fade) : 1);
    if (st.off && now - st.off > st.fade) ov.still = null; else {
      const k = Math.min(1, t / st.dur), z = st.zoom[0] + (st.zoom[1] - st.zoom[0]) * k, im = st.im;
      const sc = Math.max(W / im.naturalWidth, H / im.naturalHeight) * z, w = im.naturalWidth * sc, h = im.naturalHeight * sc;
      const px = st.pan[0][0] + (st.pan[1][0] - st.pan[0][0]) * k, py = st.pan[0][1] + (st.pan[1][1] - st.pan[0][1]) * k;
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
      ctx.drawImage(im, (W - w) * px, (H - h) * py, w, h); ctx.restore(); }
  }
  if (ov.lines) {
    const t = now - ov.lines.t0, d = ov.lines.dur; if (t > d) ov.lines = null; else {
      const a = Math.min(1, t * 6, (d - t) * 4) * 0.55, cx = W / 2, cy = H / 2;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(${ov.lines.col},${a})`;
      for (let i = 0; i < 70; i++) { const g = (i * 2.399 + Math.floor(now * 20) * 0.7) % (Math.PI * 2), r0 = 330 + ((i * 97) % 200), r1 = r0 + 260 + ((i * 53) % 300);
        ctx.lineWidth = 1 + (i % 3); ctx.beginPath(); ctx.moveTo(cx + Math.cos(g) * r0, cy + Math.sin(g) * r0 * 0.6); ctx.lineTo(cx + Math.cos(g) * r1, cy + Math.sin(g) * r1 * 0.6); ctx.stroke(); }
      ctx.restore(); }
  }
  const b = ov.banner; if (!b) return;
  const t = now - b.t0, d = b.dur; if (t > d) { ov.banner = null; return; }
  const a = Math.min(1, t * 5, (d - t) * 3), sc = 1 + Math.max(0, 0.35 - t) * 1.6, y = H * 0.36;
  ctx.save(); ctx.globalAlpha = a;
  const gr = ctx.createLinearGradient(0, y - 70, 0, y + 70); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, 'rgba(0,0,0,0.62)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  const sw = Math.min(1, t * 4) * W; ctx.fillStyle = gr; ctx.fillRect(W / 2 - sw / 2, y - 70, sw, 140);
  ctx.strokeStyle = `rgba(${b.col},0.9)`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W / 2 - sw * 0.32, y - 44); ctx.lineTo(W / 2 + sw * 0.32, y - 44); ctx.moveTo(W / 2 - sw * 0.32, y + 46); ctx.lineTo(W / 2 + sw * 0.32, y + 46); ctx.stroke();
  ctx.translate(W / 2, y); ctx.scale(sc, sc); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (b.sub) { ctx.font = `italic 18px ${FONT}`; ctx.fillStyle = 'rgba(240,225,200,0.9)'; ctx.fillText(b.sub, 0, -26); }
  ctx.font = `bold 50px ${FONT}`; ctx.shadowColor = `rgba(${b.col},1)`; ctx.shadowBlur = 26; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(20,8,14,0.9)'; ctx.strokeText(b.text, 0, 8);
  ctx.fillStyle = '#fff6e4'; ctx.fillText(b.text, 0, 8); ctx.shadowBlur = 0;
  ctx.restore();
}

// tranh toàn màn hình gọi thẳng từ code cốt truyện (cảnh không chạy qua cutscenes.json)
export async function stillShow(img, o = {}) { const im = csImg(img); await loaded(im); if (!im.naturalWidth) return; ov.still = { im, t0: rnow(), dur: o.t || 8, fade: o.fade || 0.8, zoom: o.zoom || [1, 1.1], pan: o.pan || [[0.5, 0.5], [0.5, 0.5]], off: 0 }; }
export function stillOff() { if (ov.still) ov.still.off = rnow(); }
// ---- ảnh riêng của đoạn phim (assets/story/cs/<tên>.webp), tải khi cần ----
const IMG = {};
function csImg(n) { if (!IMG[n]) { const im = new Image(); im.src = 'assets/story/cs/' + n + '.webp?v=629503'; IMG[n] = im; } return IMG[n]; }
const loaded = im => im.complete && im.naturalWidth ? Promise.resolve() : new Promise(r => { im.onload = im.onerror = r; setTimeout(r, 6000); });
// quỷ hồn: giọt sáng xanh lục, đuôi lượn sóng, hai hốc mắt tối (vẽ bằng code, không cần ảnh)
function drawGhost(ctx, x, y, s, t, a, dir = 1, col = '120,255,205') {
  if (a <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s); ctx.globalAlpha = a;
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(0, -4, 1, 0, -4, 40); g.addColorStop(0, `rgba(${col},0.42)`); g.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = g; ctx.fillRect(-40, -44, 80, 80);
  // ba dải đuôi như ngọn lửa ma trơi, kéo về phía sau (bên trái khi bay sang phải)
  for (let k = 0; k < 3; k++) {
    const ph = t * 6 + k * 2.1, w = Math.sin(ph), w2 = Math.sin(ph * 0.7 + 1);
    ctx.beginPath(); ctx.moveTo(-9, -10 + k * 5);
    ctx.bezierCurveTo(-26, -14 + k * 8 + w * 6, -40, -2 + k * 6 + w2 * 8, -62 - k * 8, 4 + k * 7 + w * 10);
    ctx.bezierCurveTo(-38, 6 + k * 6 + w2 * 5, -24, 8 + k * 4, -6, 6 + k * 2); ctx.closePath();
    const lg = ctx.createLinearGradient(0, 0, -62, 0); lg.addColorStop(0, `rgba(${col},${0.55 - k * 0.12})`); lg.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = lg; ctx.fill();
  }
  // đầu: giọt sáng, lõi trắng
  ctx.beginPath(); ctx.ellipse(0, -2, 11, 13, -0.25, 0, 7);
  const hg = ctx.createRadialGradient(2, -6, 1, 0, -2, 14); hg.addColorStop(0, 'rgba(240,255,250,0.95)'); hg.addColorStop(0.55, `rgba(${col},0.7)`); hg.addColorStop(1, `rgba(${col},0.05)`);
  ctx.fillStyle = hg; ctx.fill();
  // hốc mắt: hai vệt xếch tối, lóe lục
  ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(8,24,20,0.8)';
  ctx.beginPath(); ctx.ellipse(1, -5, 1.8, 3.4, 0.5, 0, 7); ctx.ellipse(7, -4, 1.6, 3, 0.7, 0, 7); ctx.fill();
  ctx.restore();
}
function drawLantern(ctx, x, y, s, t, a) {
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(Math.sin(t * 2.3) * 0.15); ctx.scale(s, s);
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(0, 14, 1, 0, 14, 40); g.addColorStop(0, 'rgba(140,255,200,0.6)'); g.addColorStop(1, 'rgba(80,255,170,0)');
  ctx.fillStyle = g; ctx.fillRect(-40, -26, 80, 80);
  ctx.globalCompositeOperation = 'source-over';
  ctx.strokeStyle = 'rgba(20,15,15,0.9)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(0, 2); ctx.stroke();
  ctx.fillStyle = 'rgba(190,255,225,0.95)'; ctx.beginPath(); ctx.ellipse(0, 14, 9, 12, 0, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(20,20,20,0.95)'; ctx.fillRect(-6, 1, 12, 3); ctx.fillRect(-6, 25, 12, 3);
  ctx.strokeStyle = 'rgba(190,30,40,0.95)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 28); ctx.lineTo(0, 40); ctx.stroke();
  ctx.restore();
}
// đường gấp khúc: điểm ở tỉ lệ u (0..1) theo độ dài
function along(path, u) {
  const L = []; let tot = 0; for (let i = 1; i < path.length; i++) { const d = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); L.push(d); tot += d; }
  let k = Math.max(0, Math.min(1, u)) * tot;
  for (let i = 0; i < L.length; i++) { if (k <= L[i] || i === L.length - 1) { const f = L[i] ? Math.min(1, k / L[i]) : 0, a = path[i], b = path[i + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[1] - a[1], b[0] - a[0])]; } k -= L[i]; }
  return [...path[path.length - 1], 0];
}

// diễn viên còn đứng trên cùng bản đồ thì cảnh sau gọi lại được bằng tên cũ
let castMem = { scene: null, cast: {} };
const ease = k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;

// h: { G, wait, now, say, fade, flash, caption, sfx, music, gp(line) }
export async function runCutscene(h, sceneDef, shots) {
  const { G } = h, p = G.player, focus = G.camFocus ? { x: G.camFocus.x, y: G.camFocus.y } : { x: p.x, y: p.y }, z0 = G.scene.zoom;
  if (castMem.scene !== G.scene) castMem = { scene: G.scene, cast: {} };
  const cast = castMem.cast;
  for (const k of Object.keys(cast)) if (!G.npcs.includes(cast[k])) delete cast[k];
  const lines = sceneDef.lines, done = new Set();
  const skipping = () => !!ui.skipScene;
  G.camFocus = focus; ui.skipScene = false;

  const who = k => k === 'tadiem' || k === 'player' ? p : cast[k] || p;   // tên sai: không làm kẹt phim
  // vị trí: [x, y] | "tên diễn viên" | "spot:tên" | { of, dx, dy } | { mid: [a, b] }
  const pos = t => {
    if (Array.isArray(t)) return t;
    if (typeof t === 'string') { if (t.startsWith('spot:')) { const s = (G.scene.def.spots || {})[t.slice(5)]; return s ? [...s] : [p.x, p.y]; } const a = who(t); return a ? [a.x, a.y - (a.alt || 0)] : [p.x, p.y]; }
    if (t && t.mid) { const [a, b] = t.mid.map(pos); return [(a[0] + b[0]) / 2 + (t.dx || 0), (a[1] + b[1]) / 2 + (t.dy || 0)]; }
    if (t && t.of) { const [x, y] = pos(t.of); return [x + (t.dx || 0), y + (t.dy || 0)]; }
    return [p.x, p.y];
  };
  const tween = async (dur, fn) => {
    if (skipping() || dur <= 0) { fn(1); return; }
    const t0 = h.now();
    for (;;) { const k = Math.min(1, (h.now() - t0) / dur); fn(ease(k)); if (k >= 1) return; await h.wait(0.001); }
  };
  const face = (a, t) => { const [x, y] = pos(t); a.dir = dir8(x - a.x, y - a.y); };
  const pose = (a, anim, dur = 0.5) => {
    if (a === p) { const t0 = h.now(); p.pose = { anim, dir: p.dir, frame: 0 }; const tick = () => { if (!p.pose || p.pose.anim !== anim) return; const k = (h.now() - t0) / dur; if (k >= 1) { p.pose = null; return; } p.pose.frame = Math.min(7, Math.floor(k * 8)); h.wait(0.001).then(tick); }; tick(); }
    else a.act = { anim, t: 0, dur };
  };
  // đi / chạy / lướt từ chỗ đang đứng tới đích trong t giây
  const moveTo = async (a, to, dur, anim) => {
    const [tx, ty] = pos(to), x0 = a.x, y0 = a.y; a.dir = dir8(tx - x0, ty - y0);
    if (a !== p && anim !== 'attack') a.act = { anim: anim || 'walk', t: 0, dur: 99 };
    let f = 0;
    await tween(dur, k => {
      a.x = x0 + (tx - x0) * k; a.y = y0 + (ty - y0) * k; f += 0.35;
      if (a === p) p.pose = { anim: anim || 'walk', dir: p.dir, frame: anim === 'attack' ? Math.min(7, k * 8) : f % 8 };
      else if (a.act) a.act.t = anim === 'attack' ? k * a.act.dur : (f % 8) / 8 * a.act.dur;
    });
    if (a === p) p.pose = null; else a.act = null;
  };
  // đọc dòng thoại, đọc bù các dòng trước đó chưa ai nhắc tới
  const sayIds = async ids => {
    for (const id of ids) {
      const i = lines.findIndex(l => l.id === id); if (i < 0) continue;
      const list = lines.slice(0, i + 1).filter(l => !done.has(l.id) && !l.id.endsWith('_gp'));
      list.forEach(l => done.add(l.id));
      if (list.length && !skipping()) await h.say(list);
    }
  };

  const cmd = async c => {
    if (Array.isArray(c)) { await Promise.all(c.map(cmd)); return; }
    const [k, v] = Object.entries(c)[0];
    switch (k) {
      case 'wait': if (!skipping()) await h.wait(v); break;
      case 'say': await sayIds([].concat(v)); break;
      case 'gp': { const l = lines.find(q => q.id === v); if (!l) break; await sayIds(lines.slice(0, lines.indexOf(l)).map(q => q.id)); done.add(v);
        for (const a of Object.values(cast)) G.npcs = G.npcs.filter(n => n !== a);   // diễn viên nhường chỗ cho trận đánh
        G.camFocus = null; G.scene.setZoom(z0); await h.gp(l); G.camFocus = focus; focus.x = p.x; focus.y = p.y;
        for (const a of Object.values(cast)) {
          // đối thủ vừa đánh chính là diễn viên này (đầu hàng / gục): diễn viên đứng vào chỗ đó, bỏ bản trên sân
          const e = (G.enemies || []).find(q => q.d && q.d.char === (a.def && a.def.id));
          if (e) { a.x = e.x; a.y = e.y; a.dir = e.dir ?? a.dir; G.enemies = G.enemies.filter(q => q !== e); }
          if (!G.npcs.includes(a)) G.npcs.push(a);
        }
        ui.skipScene = false; break; }
      case 'cam': { if (!v.follow) cmd.fw = (cmd.fw || 0) + 1; const [tx, ty] = pos(v.at || [focus.x, focus.y]), fx0 = focus.x, fy0 = focus.y, zA = G.scene.zoom, zB = v.zoom ?? zA;
        await tween(v.t ?? 1, e => { focus.x = fx0 + (tx - fx0) * e; focus.y = fy0 + (ty - fy0) * e; G.scene.setZoom(zA + (zB - zA) * e); });
        if (v.snap) G.scene.snap(focus);
        if (v.follow) { const id = (cmd.fw = (cmd.fw || 0) + 1), t0 = h.now(), dur = v.follow_t ?? 99;   // bám theo đến lệnh cam kế tiếp
          (async () => { while (cmd.fw === id && h.now() - t0 < dur && !skipping()) { const [x, y] = pos(v.follow); focus.x += (x + (v.dx || 0) - focus.x) * 0.2; focus.y += (y + (v.dy || 0) - focus.y) * 0.2; await h.wait(0.001); } })(); }
        break; }
      case 'actor': { const prev = cast[v.id] && G.npcs.includes(cast[v.id]) ? cast[v.id] : null, [x, y] = v.at ? pos(v.at) : prev ? [prev.x, prev.y] : [p.x + 160, p.y]; let n = G.npcs.find(q => q.def && q.def.id === v.char && !q.hidden);
        if (!n) { n = new NPC({ id: v.char, x, y, dir: 0 }); n.label = ''; G.npcs.push(n); } else { if (v.at) { n.x = x; n.y = y; } n.target = null; n.act = null; n.stageAuto = false; }
        cast[v.id] = n; if (v.face) face(n, v.face); if (v.fx) pfx(v.fx, x, y - 40, { s: fitS(v.fx, v.size || 220), world: true }); break; }
      case 'drop': { const ids = [].concat(v.ids || v), ft = v.fade || 0;
        if (ft) await tween(ft, e => { for (const id of ids) if (cast[id] && 'a' in cast[id]) cast[id].a = 1 - e; });
        for (const id of ids) { const o = cast[id]; G.npcs = G.npcs.filter(n => n !== o); G.extras = G.extras.filter(n => n !== o); ov.objs = ov.objs.filter(q => q !== o && q !== (o && o.glow)); delete cast[id]; } break; }
      case 'face': face(who(v.who), v.to); break;
      case 'pose': pose(who(v.who), v.anim, v.t || 0.5); if (v.wait && !skipping()) await h.wait(v.t || 0.5); break;
      case 'move': await moveTo(who(v.who), v.to, v.t ?? 1, v.anim); if (v.face) face(who(v.who), v.face); break;
      case 'dash': { const a = who(v.who); pfx('g_dash', a.x, a.y - 40, { s: 0.8, world: true }); h.sfx('dash'); await moveTo(a, v.to, v.t ?? 0.25, v.anim || 'attack'); if (v.face) face(a, v.face); break; }
      case 'knock': { const a = who(v.who), [fx0, fy0] = pos(v.from), g = Math.atan2(a.y - fy0, a.x - fx0), d = v.dist || 120;
        addFx('impact', a.x, a.y - 60, { life: 0.35, big: true, ang: g }); await moveTo(a, [a.x + Math.cos(g) * d, a.y + Math.sin(g) * d * 0.6], v.t || 0.3, 'hurt'); face(a, v.from); break; }
      case 'fx': { const [x, y] = pos(v.at); pfx(v.art, x, y + (v.dy || 0), { s: fitS(v.art, v.size || 240), speed: v.speed || 1, world: true }); if (v.sfx) h.sfx(v.sfx); break; }
      case 'shock': { const [x, y] = pos(v.at); addFx('shock', x, y, { life: v.t || 0.6, R: v.R || 220, col: v.col || [255, 220, 160], world: true }); break; }
      case 'petals': { const [x, y] = pos(v.at); petalBurst(x, y + (v.dy || -40), v.n || 18, v.spread || 300); break; }
      case 'name': { const a = who(v.who); addText(a.x, a.y - 200, '【' + v.text + '】', v.col || '#ffd27a', v.size || 30); h.sfx('soul'); break; }
      case 'shake': fx.shake = Math.max(fx.shake, v); break;
      case 'flash': h.flash(v.col || '255,255,255', v.k ?? 0.8); break;
      case 'fade': await h.fade(v.to, v.t ?? 0.6); break;
      case 'sfx': h.sfx(v); break;
      case 'music': h.music(v); break;
      case 'caption': h.caption(v); break;
      case 'night': if (v && typeof v === 'object') { const a = typeof G.scene.night === 'number' ? G.scene.night : G.scene.night ? 1 : 0; await tween(v.t ?? 1.5, e => { G.scene.night = a + (v.to - a) * e; }); if (!v.to) G.scene.night = false; }
        else G.scene.night = v === true ? 1 : v || false; break;   // phủ màu đêm (số 0–1 = độ tối, {to, t} = chuyển dần)
      case 'still': if (!v || v.off) { if (ov.still) ov.still.off = rnow(); if (v && v.wait) await new Promise(r => setTimeout(r, (ov.still ? ov.still.fade : 0) * 1000)); break; }
        { const im = csImg(v.img); await loaded(im); if (!im.naturalWidth) break;   // chưa có ảnh: bỏ qua, phim vẫn chạy
          ov.still = { im, t0: rnow(), dur: v.t || 8, fade: v.fade || 0.8, zoom: v.zoom || [1, 1.1], pan: v.pan || [[0.5, 0.5], [0.5, 0.5]], off: 0 }; } break;
      case 'lightning': h.flash('200,225,255', v.k ?? 0.75); fx.shake = Math.max(fx.shake, v.shake ?? 6); h.sfx('crack'); break;
      case 'show': { const a = who(v.who); a.hidden = !v.on; if (v.on && v.at) { const [x, y] = pos(v.at); a.x = x; a.y = y; } if (v.fx) pfx(v.fx, a.x, a.y - 40, { s: fitS(v.fx, v.size || 200), world: true }); break; }
      // vật thể dựng bằng ảnh riêng (kiệu bay...): bay theo độ cao alt, có quỷ khiêng, sương ma trơi bên dưới
      case 'prop': { const im = csImg(v.img); await loaded(im); const [x, y] = pos(v.at);
        const o = { id: v.id, noDepth: true, x, y, alt: v.alt || 0, k: v.scale || 0.5, a: v.alpha ?? 1, ax: v.ax ?? 0.35, ay: v.ay ?? 0.88, bearers: v.bearers || [], t0: rnow(),
          get sortY() { return this.alt > 40 ? this.y + 3000 : this.y; },
          draw(ctx) { const t = rnow() - this.t0, bob = Math.sin(t * 1.6) * 8 * Math.min(1, this.alt / 80), X = this.x, Y = this.y - this.alt + bob, k = this.k, A = this.a; if (A <= 0.01) return;
            this.X = X; this.Y = Y;
            ctx.save(); ctx.globalAlpha = A; if (v.dim) ctx.filter = `brightness(${v.dim})`; ctx.drawImage(im, X - im.naturalWidth * this.ax * k, Y - im.naturalHeight * this.ay * k, im.naturalWidth * k, im.naturalHeight * k); ctx.restore(); } };
        const glow = { draw(ctx) { const A = o.a, k = o.k, t = rnow() - o.t0, X = o.x, Y = o.y - o.alt + Math.sin(t * 1.6) * 8 * Math.min(1, o.alt / 80); if (A <= 0.01) return;
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            if (o.alt > 10) { ctx.globalAlpha = A * 0.45; const g = ctx.createRadialGradient(X, Y + 20, 10, X, Y + 20, 520 * k); g.addColorStop(0, 'rgba(90,255,190,0.55)'); g.addColorStop(1, 'rgba(40,200,140,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(X, Y + 20, 560 * k, 210 * k, 0, 0, 7); ctx.fill(); }
            for (const [lx, ly] of v.lights || []) { ctx.globalAlpha = A * (0.75 + Math.sin(t * 5 + lx) * 0.15); const r = 70 * k * 2, g = ctx.createRadialGradient(X + lx * k, Y + ly * k, 1, X + lx * k, Y + ly * k, r); g.addColorStop(0, 'rgba(170,255,220,0.8)'); g.addColorStop(1, 'rgba(60,255,170,0)'); ctx.fillStyle = g; ctx.fillRect(X + lx * k - r, Y + ly * k - r, r * 2, r * 2); }
            ctx.restore();
            if (v.overlay) { ctx.save(); ctx.globalAlpha = 1; o.draw(ctx); ctx.restore(); ctx.save(); ctx.globalCompositeOperation = 'lighter';
              for (const [lx, ly] of v.lights || []) { ctx.globalAlpha = A * 0.5; const r = 46 * k * 2, g = ctx.createRadialGradient(X + lx * k, Y + ly * k, 1, X + lx * k, Y + ly * k, r); g.addColorStop(0, 'rgba(200,255,230,0.9)'); g.addColorStop(1, 'rgba(60,255,170,0)'); ctx.fillStyle = g; ctx.fillRect(X + lx * k - r, Y + ly * k - r, r * 2, r * 2); } ctx.restore(); }
            for (const [bx, by, bs] of o.bearers) drawGhost(ctx, X + bx * k, Y + by * k + Math.sin(t * 3 + bx) * 5, (bs || 1.2) * k * 2, t + bx, A * 0.85, -1); } };
        o.glow = glow; ov.scene = G.scene; ov.objs.push(glow);   // overlay: cả kiệu vẽ trên lớp đêm (tự phát sáng)
        if (!v.overlay) G.extras.push(o); cast[v.id] = o; break; }
      case 'fly': { const o = who(v.who), [tx, ty] = pos(v.to), x0 = o.x, y0 = o.y, a0 = o.alt || 0, a1 = v.alt ?? a0, al0 = o.a ?? 1;
        await tween(v.t ?? 2, e => { o.x = x0 + (tx - x0) * e; o.y = y0 + (ty - y0) * e; o.alt = a0 + (a1 - a0) * e; if (v.alpha != null) o.a = al0 + (v.alpha - al0) * e; }); break; }
      // đoàn bách quỷ bay theo đường path trong t giây; con sau nối đuôi con trước, có đèn lồng ma trơi xen giữa
      case 'procession': { const t0 = h.now(), n = v.n || 30, dur = v.t || 8, gap = v.gap ?? 0.12, path = v.path, sp = v.spread || 90;
        const o = { id: v.id, noDepth: true, x: path[0][0], y: path[0][1], a: 1, get sortY() { return 99999; },
          draw(ctx) { const el = h.now() - t0, rt = rnow();
            for (let i = 0; i < n; i++) { const u = (el - i * gap) / dur; if (u <= 0 || (u >= 1 && !v.stay)) continue;
              let [x, y, ang] = along(path, Math.min(u, 1)), ph = i * 1.37, off = Math.sin(ph * 3.1) * sp, lift = Math.sin(rt * 2 + ph) * 14;
              let nx = -Math.sin(ang), ny = Math.cos(ang), gx = x + nx * off + Math.cos(ph * 5) * 30, gy = y + ny * off * 0.6 + lift;
              if (u > 1) {   // tới nơi: lượn vòng quanh điểm cuối, hòa dần từ đường bay vào vòng xoáy
                const R = 90 + (i % 7) * 38, g = rt * (0.5 + (i % 3) * 0.15) + i * 2.4, k = Math.min(1, (u - 1) * dur / 1.5);
                gx += (x + Math.cos(g) * R - gx) * k; gy += (y + Math.sin(g) * R * 0.45 + lift - gy) * k; ang = g + Math.PI / 2; }
              const fade = Math.min(1, u * 8, v.stay ? 1 : (1 - u) * 6) * this.a;
              if (i % 6 === 3) drawLantern(ctx, gx, gy, 1.1 + (i % 3) * 0.2, rt + ph, fade);
              else drawGhost(ctx, gx, gy, 1 + ((i * 7) % 5) * 0.14, rt + ph, fade * (0.5 + (i % 4) * 0.12), Math.cos(ang) < 0 ? -1 : 1); } } };
        ov.scene = G.scene; ov.objs.push(o); cast[v.id] = o; break; }
      case 'banner': ov.banner = { text: v.text, sub: v.sub, col: v.col || '255,200,120', t0: rnow(), dur: v.t || 1.6 }; h.sfx(v.sfx || 'soul'); break;
      case 'lines': ov.lines = { col: v.col || '255,255,255', t0: rnow(), dur: v.t || 0.6 }; break;
      case 'slow': if (!skipping()) slow(v.k ?? 0.3, v.t ?? 0.8); break;
      case 'hitstop': if (!skipping()) { slow(0.04, v || 0.12); await new Promise(r => setTimeout(r, (v || 0.12) * 1000)); } break;
      case 'weather': setWeather(v.kind, v.t || 6); break;
      // hào quang độc quyền (sheet hiệu ứng biến thân assets/bta_<id>.webp) quanh một diễn viên: {who, id, size, a, off}
      case 'aura': { const a = who(v.who), key = 'aura_' + (v.who || 'tadiem');
        if (v.off) { const o = cast[key]; if (o) o.off = rnow(); break; }
        const im = csImg('../../bta_' + v.id), t0 = rnow(), H = v.size || 420, A = v.a ?? 1;
        const o = { id: key, noDepth: true, get x() { return a.x; }, get y() { return a.y; }, get sortY() { return a.y - 1; }, off: 0,
          draw(ctx) { if (!im.naturalWidth) return; const t = rnow() - t0, k = Math.min(1, t / 0.6) * (this.off ? Math.max(0, 1 - (rnow() - this.off) / 0.6) : 1); if (k <= 0) return;
            const fw = im.naturalWidth / 4, fh = im.naturalHeight / 4, f = Math.floor(t * 12) % 16, h = H * (0.85 + 0.15 * k), w = h * fw / fh, X = a.x - w / 2, Y = a.y - (a.alt || 0) - h * 0.86;
            ctx.save(); ctx.globalAlpha = A * k; ctx.drawImage(im, (f % 4) * fw, Math.floor(f / 4) * fh, fw, fh, X, Y, w, h);
            ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = A * k * 0.35; ctx.drawImage(im, (f % 4) * fw, Math.floor(f / 4) * fh, fw, fh, X, Y, w, h); ctx.restore(); } };
        if (cast[key]) G.extras = G.extras.filter(e => e !== cast[key]);
        G.extras.push(o); cast[key] = o; break; }
    }
  };
  try {
    for (const c of shots) await cmd(c);
    await sayIds(lines.filter(l => !l.id.endsWith('_gp')).map(l => l.id));   // dòng còn sót cuối cảnh
    for (const l of lines) if (l.id.endsWith('_gp') && !done.has(l.id)) { done.add(l.id); await h.gp(l); }
  } finally {
    if (p.pose && p.pose.anim !== 'fall') p.pose = null;
    G.camFocus = null; G.scene.setZoom(z0); ui.skipScene = false; globalThis.__timeScale = 1; ov.banner = ov.lines = ov.still = null; cmd.fw = (cmd.fw || 0) + 1;
    G.extras = G.extras.filter(e => !Object.values(cast).includes(e) || e.keep); ov.objs = [];
  }
  return cast;
}
