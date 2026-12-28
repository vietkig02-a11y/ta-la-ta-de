// Điều khiển cảm ứng cho điện thoại / máy tính bảng: cần điều hướng ảo bên trái, nút kỹ năng bên phải.
// Phát ra đúng các phím game đang đọc (w a s d, j k l, space, e, f, g, z x c v, q, tab, i, m, y, escape),
// nên PC vẫn chơi bằng bàn phím/chuột như cũ. Tự bật khi máy có cảm ứng; nút "🎮" góc trên để bật/tắt.
import { input, W, H } from './core.js?v=495789';

// phím một ký tự còn phát thêm sự kiện keydown để các đoạn QTE (bấm nhanh, bấm liên tục) nhận được trên điện thoại
const press = k => { if (!input.keys.has(k)) { input.pressed.add(k); if (k.length === 1) window.dispatchEvent(new KeyboardEvent('keydown', { key: k, code: k === ' ' ? 'Space' : 'Key' + k.toUpperCase() })); } input.keys.add(k); };
const release = k => input.keys.delete(k);
const tap = k => { press(k); setTimeout(() => release(k), 90); };

export function initTouch(canvas) {
  const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
  let on; try { on = localStorage.getItem('tld_touch'); } catch (e) {}
  const enabled = on == null ? isTouch : on === '1';

  const css = document.createElement('style');
  css.textContent = `
  #tc{position:fixed;inset:0;pointer-events:none;z-index:10;user-select:none;-webkit-user-select:none;touch-action:none;font-family:serif}
  #tc.off .tcz{display:none}
  .tcz{position:absolute;pointer-events:auto;touch-action:none}
  #tc-joy{left:calc(env(safe-area-inset-left) + 18px);bottom:calc(env(safe-area-inset-bottom) + 18px);width:min(34vmin,190px);height:min(34vmin,190px);border-radius:50%;
    background:radial-gradient(circle,rgba(255,220,150,.10),rgba(20,12,8,.42));border:2px solid rgba(255,215,140,.45)}
  #tc-knob{position:absolute;left:50%;top:50%;width:42%;height:42%;margin:-21% 0 0 -21%;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe7a8,#a8742c);
    box-shadow:0 0 14px rgba(255,200,110,.6);border:2px solid #fff3d0;opacity:.85}
  #tc-btns{right:calc(env(safe-area-inset-right) + 14px);bottom:calc(env(safe-area-inset-bottom) + 14px);width:min(46vmin,260px);height:min(46vmin,260px)}
  .tcb{position:absolute;border-radius:50%;display:flex;align-items:center;justify-content:center;text-align:center;line-height:1.05;color:#2a1408;font-weight:bold;
    background:radial-gradient(circle at 35% 30%,#fff3d0,#d8a24c 70%,#8a5a1c);border:2px solid #fff3d0;box-shadow:0 2px 8px rgba(0,0,0,.5);opacity:.82;font-size:min(3.2vmin,15px)}
  .tcb.dn{filter:brightness(1.35);transform:scale(.92)}
  .tcb.sm{background:radial-gradient(circle at 35% 30%,#e8f0ff,#6f8fc8 70%,#2f456e);color:#0c1426}
  .tcb.rd{background:radial-gradient(circle at 35% 30%,#ffd9d9,#d05a5a 70%,#7a1e1e);color:#2a0606}
  .tcb.dao{background:radial-gradient(circle at 35% 30%,#f0e0ff,#9a6ad0 70%,#3e2068);color:#1a0830}
  #tc.edit .tcb,#tc.edit #tc-joy{outline:2px dashed #9fe6ff;opacity:1;animation:tcw 1s infinite alternate}
  @keyframes tcw{from{filter:brightness(1)}to{filter:brightness(1.3)}}
  #tc-edit{position:fixed;left:50%;top:44%;transform:translate(-50%,-50%);z-index:12;display:none;pointer-events:auto;background:rgba(20,12,8,.88);color:#ffe7a8;border:1px solid #ffd27a;border-radius:10px;padding:10px 14px;font-size:14px;text-align:center}
  #tc.edit ~ #tc-edit{display:block}
  #tc-edit button{margin:6px 4px 0;padding:6px 12px;border-radius:8px;background:#7a2a20;color:#ffe7a8;border:1px solid #ffd27a;font-size:14px}
  #tc-top{top:calc(env(safe-area-inset-top) + 6px);left:50%;transform:translateX(-50%);display:flex;gap:6px}
  .tct{pointer-events:auto;padding:4px 7px;border-radius:8px;background:rgba(20,12,8,.7);color:#ffe7a8;border:1px solid rgba(255,215,140,.6);font-size:12px;white-space:nowrap}
  #tc.tit .tcz{display:none!important}   /* màn đầu, chọn server, tạo nhân vật, đang tải: không cần nút ảo */
  #tc.ol #tc-btns,#tc.ol #tc-top{display:none}
  #tc.ol #tc-joy{bottom:calc(env(safe-area-inset-bottom) + 4vh);left:calc(env(safe-area-inset-left) + 3vw);width:min(41vmin,224px);height:min(41vmin,224px);
    background:radial-gradient(circle,rgba(20,12,8,.5),rgba(20,12,8,.28));border:2px solid rgba(255,215,140,.55);pointer-events:auto;transition:opacity .15s}
  .tca{position:absolute;color:rgba(255,231,168,.85);font-size:min(4.4vmin,22px);line-height:1;text-shadow:0 0 6px rgba(0,0,0,.8);pointer-events:none}
  .tca.u{left:50%;top:5%;transform:translateX(-50%)} .tca.d{left:50%;bottom:5%;transform:translateX(-50%)} .tca.l{left:6%;top:50%;transform:translateY(-50%)} .tca.r{right:6%;top:50%;transform:translateY(-50%)}
  /* bản Online: bốn NÚT di chuyển thật (bấm là đi, giữ rồi trượt để đổi hướng, bấm giữa hai nút để đi chéo) */
  #tc.ol .tca{width:34%;height:34%;display:flex;align-items:center;justify-content:center;border-radius:28%;color:#3a1c08;text-shadow:none;font-size:min(5.4vmin,27px);
    background:radial-gradient(circle at 35% 30%,#fff3d0,#d8a24c 70%,#8a5a1c);border:2px solid #fff3d0;box-shadow:0 3px 8px rgba(0,0,0,.55);transform:none}
  #tc.ol .tca.u{left:33%;top:1%} #tc.ol .tca.d{left:33%;bottom:1%} #tc.ol .tca.l{left:1%;top:33%} #tc.ol .tca.r{right:1%;top:33%}
  #tc.ol .tca.dn{background:radial-gradient(circle at 40% 35%,#fffbe8,#ffb03a 55%,#c2451a);box-shadow:0 0 14px rgba(255,170,60,.95);transform:scale(.92)}
  #tc.ol #tc-knob{display:none}
  #tc-jz{display:none;left:0;bottom:0;width:42vw;height:60vh}
  #tc.ol #tc-jz{display:block}
  #tc.ol.off #tc-jz{display:none}   /* máy tính tắt nút ảo: không để lại vùng kéo vô hình che mất nửa trái màn hình */
  #tc.ol #tc-joy{opacity:.92}
  #tc.ol.joyon #tc-joy{opacity:1}
  #tc.ol.pnl #tc-jz,#tc.ol.pnl #tc-joy{display:none}
  #tc-tog{position:fixed;top:calc(env(safe-area-inset-top) + 6px);left:calc(env(safe-area-inset-left) + 6px);z-index:11;pointer-events:auto;padding:4px 8px;border-radius:8px;
    background:rgba(20,12,8,.7);border:1px solid rgba(255,215,140,.6);color:#ffe7a8;font-size:16px;touch-action:manipulation}
  `;
  document.head.appendChild(css);

  const root = document.createElement('div'); root.id = 'tc'; root.className = enabled ? 'tit' : 'off tit';
  root.innerHTML = `
    <div class="tcz" id="tc-jz"></div>
    <div class="tcz" id="tc-joy"><span class="tca u">▲</span><span class="tca d">▼</span><span class="tca l">◀</span><span class="tca r">▶</span><div id="tc-knob"></div></div>
    <div class="tcz" id="tc-btns"></div>
    <div class="tcz" id="tc-top"></div>`;
  document.body.appendChild(root);

  // nút bật/tắt bộ điều khiển (hiện cả trên PC để thử)
  const tog = document.createElement('button'); tog.id = 'tc-tog'; tog.textContent = '🎮'; tog.title = 'Bật/tắt nút cảm ứng';
  tog.onclick = e => { e.preventDefault(); root.classList.toggle('off'); try { localStorage.setItem('tld_touch', root.classList.contains('off') ? '0' : '1'); } catch (er) {} canvas.focus(); };
  document.body.appendChild(tog);

  // ---- cần điều hướng: 8 hướng -> w a s d ----
  const joy = root.querySelector('#tc-joy'), knob = root.querySelector('#tc-knob');
  let jid = null;
  const setDir = (dx, dy) => {
    const l = Math.hypot(dx, dy), dead = 0.28;
    const want = { w: false, a: false, s: false, d: false };
    if (l > dead) { const a = Math.atan2(dy, dx), o = Math.round(a / (Math.PI / 4)); // 8 hướng
      const v = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]][(o + 8) % 8];
      if (v[0] > 0) want.d = true; if (v[0] < 0) want.a = true; if (v[1] > 0) want.s = true; if (v[1] < 0) want.w = true; }
    for (const k in want) { want[k] ? press(k) : release(k); arrows[k].classList.toggle('dn', want[k]); }
  };
  const arrows = { w: joy.querySelector('.tca.u'), s: joy.querySelector('.tca.d'), a: joy.querySelector('.tca.l'), d: joy.querySelector('.tca.r') };
  const joyMove = t => {
    const r = joy.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = r.width / 2;
    let dx = (t.clientX - cx) / R, dy = (t.clientY - cy) / R; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; }
    knob.style.transform = `translate(${dx * R * 0.6}px,${dy * R * 0.6}px)`; setDir(dx, dy); globalThis.__joy = Math.hypot(dx, dy) > 0.22 ? [dx, dy] : null;
  };
  joy.addEventListener('touchstart', e => { if (root.classList.contains('edit')) return; e.preventDefault(); const t = e.changedTouches[0]; jid = t.identifier; joyMove(t); }, { passive: false });
  joy.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) if (t.identifier === jid) joyMove(t); }, { passive: false });
  const joyEnd = e => { for (const t of e.changedTouches) if (t.identifier === jid) { jid = null; knob.style.transform = ''; setDir(0, 0); globalThis.__joy = null; } };
  joy.addEventListener('touchend', joyEnd); joy.addEventListener('touchcancel', joyEnd);
  // chuột cũng kéo được cần (thử trên PC)
  let mdrag = false;
  joy.addEventListener('mousedown', e => { if (root.classList.contains('edit')) return; mdrag = true; joyMove(e); e.preventDefault(); });
  addEventListener('mousemove', e => { if (mdrag) joyMove(e); });
  addEventListener('mouseup', () => { if (mdrag) { mdrag = false; knob.style.transform = ''; setDir(0, 0); globalThis.__joy = null; } });

  // ---- bản Online: vùng điều hướng nổi (nửa trái dưới màn hình) ----
  // chạm vào đâu trong vùng thì cần điều hướng hiện ngay dưới ngón tay; chạm nhanh không kéo thì tính là bấm vào màn (nút, NPC…)
  const jz = root.querySelector('#tc-jz'); let zt = null;
  const zReset = () => { zt = null; jid = null; knob.style.transform = ''; setDir(0, 0); globalThis.__joy = null; root.classList.remove('joyon'); joy.style.left = ''; joy.style.top = ''; joy.style.bottom = ''; if (!root.classList.contains('ol') && saved.joy) { joy.style.left = saved.joy[0] + 'px'; joy.style.top = saved.joy[1] + 'px'; joy.style.bottom = 'auto'; } };
  const zStart = e => { if (editing()) return; e.preventDefault(); const t = e.changedTouches ? e.changedTouches[0] : e;
    if (zt && e.touches && ![...e.touches].some(q => q.identifier === zt.id && ![...e.changedTouches].some(c => c.identifier === q.identifier))) zReset();   // ngón cũ đã nhấc mà máy không báo (chuyển bản đồ) → làm mới
    if (zt) return;
    zt = { id: t.identifier, x: t.clientX, y: t.clientY, t0: performance.now(), moved: false };
    const R = joy.offsetWidth / 2; joy.style.left = (t.clientX - R) + 'px'; joy.style.top = (t.clientY - R) + 'px'; joy.style.bottom = 'auto'; root.classList.add('joyon'); };
  const zMove = e => { if (!zt) return; const t = e.changedTouches ? [...e.changedTouches].find(q => q.identifier === zt.id) : e; if (!t) return; e.preventDefault();
    if (Math.hypot(t.clientX - zt.x, t.clientY - zt.y) > 10) zt.moved = true; if (zt.moved) joyMove(t); };
  const zEnd = e => { if (!zt) return; const t = e.changedTouches ? [...e.changedTouches].find(q => q.identifier === zt.id) : e; if (!t) return;
    if (!zt.moved && performance.now() - zt.t0 < 320) { const r = canvas.getBoundingClientRect(); input.mouse.x = input.mouse.rx = (t.clientX - r.left) * W / r.width; input.mouse.y = input.mouse.ry = (t.clientY - r.top) * H / r.height; input.mouse.clicked = true; input.mouse.down = false; }
    zt = null; knob.style.transform = ''; setDir(0, 0); globalThis.__joy = null; root.classList.remove('joyon'); joy.style.left = ''; joy.style.top = ''; joy.style.bottom = ''; };
  jz.addEventListener('touchstart', zStart, { passive: false }); jz.addEventListener('touchmove', zMove, { passive: false }); jz.addEventListener('touchend', zEnd); jz.addEventListener('touchcancel', zEnd);
  const tho = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;   // máy tính có màn cảm ứng: chuột bấm vào vùng này là bấm xuống đất, không phải kéo cần
  jz.addEventListener('contextmenu', e => e.preventDefault()); jz.addEventListener('mousedown', e => { if (tho) return zStart(e); e.preventDefault(); canvas.dispatchEvent(new MouseEvent('mousedown', { clientX: e.clientX, clientY: e.clientY, button: e.button })); }); addEventListener('mousemove', e => { if (zt && zt.id === undefined) zMove(e); }); addEventListener('mouseup', e => { if (zt && zt.id === undefined) zEnd(e); });

  // ---- nút kỹ năng (vị trí % trong khung 100x100, góc dưới phải) ----
  const btns = [
    { k: 'j', t: 'Đánh', x: 64, y: 64, s: 34 },
    { k: ' ', t: 'Né', x: 30, y: 78, s: 22, c: 'sm' },
    { k: 'k', t: 'Thức<br>1', x: 84, y: 34, s: 22 },
    { k: 'l', t: 'Thức<br>2', x: 54, y: 30, s: 22 },
    { k: 'f', t: 'Thức<br>3', x: 26, y: 48, s: 20 },
    { k: 'g', t: 'Tuyệt', x: 88, y: 8, s: 18, c: 'rd' },
    { k: 'r', t: 'Pháp<br>tướng', x: 8, y: 50, s: 15, c: 'rd' },
    { k: 'e', t: 'Nói<br>Mở', x: 6, y: 20, s: 18, c: 'sm' },
    { k: 'q', t: 'Thuốc', x: 4, y: 82, s: 16, c: 'rd' },
    { k: 'z', t: 'Z', x: 22, y: 6, s: 14, c: 'sm' }, { k: 'x', t: 'X', x: 40, y: 2, s: 14, c: 'sm' },
    { k: 'c', t: 'C', x: 58, y: 0, s: 14, c: 'sm' }, { k: 'v', t: 'V', x: 74, y: -6, s: 14, c: 'sm' },
    { k: 't', t: 'Đạo<br>T', x: 93, y: 57, s: 15, c: 'dao' }, { k: 'p', t: 'Đạo<br>P', x: 92, y: 81, s: 15, c: 'dao' },
  ];
  const box = root.querySelector('#tc-btns');
  // vị trí tùy chỉnh (kéo khi bật "Chỉnh nút"), lưu trong máy
  let saved = {}; try { saved = JSON.parse(localStorage.getItem('tld_tpos') || '{}') || {}; } catch (e) {}
  const savePos = () => { try { localStorage.setItem('tld_tpos', JSON.stringify(saved)); } catch (e) {} };
  const editing = () => root.classList.contains('edit');
  // kéo một phần tử trong chế độ chỉnh: nút trong khung % theo khung nút, cần điều hướng theo px màn hình
  const makeDrag = (el, id, inBox) => {
    let st = null;
    const start = e => { if (!editing()) return false; e.preventDefault(); e.stopPropagation(); const t = e.changedTouches ? e.changedTouches[0] : e; st = { x: t.clientX, y: t.clientY, l: el.offsetLeft, tp: el.offsetTop }; return true; };
    const move = e => { if (!st) return; e.preventDefault(); const t = e.changedTouches ? e.changedTouches[0] : e, nl = st.l + t.clientX - st.x, nt = st.tp + t.clientY - st.y;
      if (inBox) { const W2 = box.clientWidth, H2 = box.clientHeight; el.style.left = (nl / W2 * 100) + '%'; el.style.top = (nt / H2 * 100) + '%'; saved[id] = [nl / W2 * 100, nt / H2 * 100]; }
      else { el.style.left = nl + 'px'; el.style.top = nt + 'px'; el.style.bottom = 'auto'; saved[id] = [nl, nt]; } };
    const end = () => { if (st) { st = null; savePos(); } };
    el.addEventListener('touchstart', start, { passive: false, capture: true }); el.addEventListener('mousedown', start, { capture: true });
    addEventListener('touchmove', move, { passive: false }); addEventListener('mousemove', move);
    addEventListener('touchend', end); addEventListener('mouseup', end);
  };
  for (const b of btns) {
    const el = document.createElement('div'); el.className = 'tcb ' + (b.c || ''); el.innerHTML = b.t;
    const sp = saved['b_' + b.k];
    el.style.cssText = sp ? `left:${sp[0]}%;top:${sp[1]}%;width:${b.s}%;height:${b.s}%` : `left:${b.x - b.s / 2}%;top:${b.y - b.s / 2}%;width:${b.s}%;height:${b.s}%`;
    el.dataset.def = `left:${b.x - b.s / 2}%;top:${b.y - b.s / 2}%;width:${b.s}%;height:${b.s}%`;
    makeDrag(el, 'b_' + b.k, true);
    const down = e => { if (editing()) return; e.preventDefault(); el.classList.add('dn'); press(b.k); if (b.k === ' ') { press('shift'); } };
    const up = e => { if (editing()) return; e.preventDefault(); el.classList.remove('dn'); release(b.k); if (b.k === ' ') release('shift'); };
    el.addEventListener('touchstart', down, { passive: false }); el.addEventListener('touchend', up); el.addEventListener('touchcancel', up);
    el.addEventListener('mousedown', down); el.addEventListener('mouseup', up); el.addEventListener('mouseleave', e => { if (el.classList.contains('dn')) up(e); });
    box.appendChild(el);
  }
  // ---- hàng nút trên: bảng, balo, bản đồ, chỉ đường, thoát ----
  const top = root.querySelector('#tc-top');
  const openTab = n => { const u = window.__ui; if (u) { u.panel = true; u.tab = n; } };
  const items = [['tab', 'Bảng'], ['i', 'Balo'], [() => openTab(4), 'Trang bị'], [() => openTab(6), 'Tu luyện'], [() => openTab(5), 'Thiên Kiêu'], ['m', 'Bản đồ'], ['y', 'Chỉ đường'], ['enter', 'Tiếp'], ['escape', 'Đóng'], [() => toggleEdit(), '✥ Chỉnh nút']];
  for (const [k, t] of items) {
    const el = document.createElement('button'); el.className = 'tct'; el.textContent = t;
    const fire = () => typeof k === 'function' ? k() : tap(k);
    el.addEventListener('touchstart', e => { e.preventDefault(); fire(); }, { passive: false });
    el.addEventListener('click', e => { e.preventDefault(); fire(); canvas.focus(); });
    top.appendChild(el);
  }
  // chế độ chỉnh vị trí nút ảo
  const ed = document.createElement('div'); ed.id = 'tc-edit';
  ed.innerHTML = 'Kéo nút ảo và cần điều hướng tới chỗ bạn muốn.<br><button id="tc-ok">Xong</button><button id="tc-rs">Mặc định</button>';
  document.body.appendChild(ed);
  function toggleEdit() { root.classList.toggle('edit'); if (root.classList.contains('edit')) root.classList.remove('off'); }
  ed.querySelector('#tc-ok').onclick = e => { e.preventDefault(); root.classList.remove('edit'); savePos(); };
  ed.querySelector('#tc-rs').onclick = e => { e.preventDefault(); saved = {}; savePos(); for (const el of box.children) el.style.cssText = el.dataset.def; joy.style.cssText = ''; };
  makeDrag(joy, 'joy', false);
  if (saved.joy) { joy.style.left = saved.joy[0] + 'px'; joy.style.top = saved.joy[1] + 'px'; joy.style.bottom = 'auto'; }

  // bản Online: giao diện riêng vẽ trên màn (nút chiêu, thuốc, menu) → chỉ giữ cần điều hướng, đặt cao hơn để không đè nút Chức năng
  setInterval(() => { const g = window.__game, ol = !!(g && g.state && g.state.online && g.mode === 'play'), U = window.__ui || {}; root.classList.toggle('tit', !g || !g.mode || g.mode === 'title' || !!(window.__OL_ONLY && !ol));
    // chỉ xét bảng đang mở (olNpc / olShop / olInsp vẫn còn giá trị sau khi đóng bảng — xét chúng thì mất nút ảo sau khi nói chuyện NPC rồi dịch chuyển)
    const hide = !!(U.panel || U.map || U.dialog || U.olCreate || (g && g._kiep && !g._kiep.walk)); if (hide && !root.classList.contains('pnl') && (zt || jid !== null)) zReset(); root.classList.toggle('pnl', hide); if (ol !== root.classList.contains('ol')) { root.classList.toggle('ol', ol); if (ol && saved.joy) { joy.style.left = ''; joy.style.top = ''; joy.style.bottom = ''; } } }, 400);
  // chạm vào màn chơi: chọn nút giao diện/hội thoại như cú nhấp chuột, không phóng to trang
  const pos = t => { const r = canvas.getBoundingClientRect(); input.mouse.x = input.mouse.rx = (t.clientX - r.left) * W / r.width; input.mouse.y = input.mouse.ry = (t.clientY - r.top) * H / r.height; };
  canvas.addEventListener('touchstart', e => { e.preventDefault(); const t = e.changedTouches[0]; pos(t); input.mouse.down = true; input.mouse.clicked = true; }, { passive: false });
  canvas.addEventListener('touchmove', e => { e.preventDefault(); pos(e.changedTouches[0]); }, { passive: false });
  canvas.addEventListener('touchend', e => { e.preventDefault(); input.mouse.down = false; }, { passive: false });
  document.addEventListener('gesturestart', e => e.preventDefault());
  // xoay ngang & toàn màn hình khi chạm lần đầu (điện thoại)
  if (isTouch) {
    const fs = () => { const d = document.documentElement; try { (d.requestFullscreen || d.webkitRequestFullscreen || (() => {})).call(d); screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {}); } catch (e) {} removeEventListener('touchend', fs); };
    addEventListener('touchend', fs);
  }
}
