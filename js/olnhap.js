// Ô nhập chữ dùng chung (đặt tên nhân vật, ghi giá bán…): hộp HTML nổi trên khung game để gõ được trên điện thoại
import { input } from './core.js?v=074673';
import { FONT } from './ui.js?v=074673';
let box = null;
export const askOpen = () => !!box;
export function askLine({ title, note = '', def = '', max = 16, ok = 'Xong', num = false, check }, cb) {
  if (box) return; const el = box = document.createElement('div');
  Object.assign(el.style, { position: 'fixed', left: '50%', top: '40%', transform: 'translate(-50%,-50%)', width: 'min(92vw,420px)', padding: '18px 20px', background: 'rgba(28,18,11,0.98)', border: '2px solid #d9b56a', borderRadius: '14px', zIndex: 60, font: `15px ${FONT}`, color: '#f3e9d2', boxShadow: '0 10px 40px #000', textAlign: 'center' });
  const BT = 'flex:1;padding:12px;margin:4px;font:bold 16px sans-serif;border-radius:8px;border:1px solid #d9b56a;cursor:pointer';
  el.innerHTML = '<div data-t style="font-size:21px;font-weight:bold;color:#e9c27a;margin-bottom:6px"></div><div data-n style="font-size:14px;color:#c9b48a;margin-bottom:10px"></div>'
    + '<input data-i autocomplete="off" autocapitalize="off" spellcheck="false" style="width:100%;box-sizing:border-box;padding:12px;font-size:18px;text-align:center;background:#120c08;color:#fff2d8;border:1px solid #8a6a3a;border-radius:8px">'
    + `<div data-e style="min-height:22px;font-size:14px;margin:8px 0;color:#ff9a7a"></div><div style="display:flex"><button data-ok style="${BT};background:#8a1c14;color:#fff"></button><button data-x style="${BT};background:#3a2a18;color:#f3e9d2">Thôi</button></div>`;
  document.body.appendChild(el); input.keys.clear(); const q = k => el.querySelector(`[data-${k}]`), inp = q('i'); q('t').textContent = title; q('n').textContent = note; q('ok').textContent = ok; inp.value = def; inp.maxLength = max; if (num) inp.inputMode = 'numeric';
  const close = () => { el.remove(); box = null; input.keys.clear(); if (input.mouse) input.mouse.clicked = false; }, go = () => { const v = inp.value.trim(), er = check && check(v); if (er) { q('e').textContent = er; return; } close(); cb(v); };
  inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') go(); if (e.key === 'Escape') close(); }); inp.addEventListener('keyup', e => e.stopPropagation());
  for (const ev of ['mousedown', 'mouseup', 'touchstart', 'touchend', 'pointerdown', 'pointerup', 'click']) el.addEventListener(ev, e => e.stopPropagation());
  q('ok').onclick = go; q('x').onclick = close; setTimeout(() => { inp.focus(); inp.select(); }, 30);
}
export const cleanName = s => String(s || '').replace(/[<>[\]{}|\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14);
export const nameErr = s => { const v = cleanName(s); return v.length < 2 ? 'Tên cần ít nhất 2 ký tự.' : /^[\d\s.]+$/.test(v) ? 'Tên cần có chữ.' : ''; };
export const askName = (def, cb) => askLine({ title: 'Đặt tên nhân vật', note: '2 đến 14 ký tự, có dấu tiếng Việt được', def, max: 14, check: nameErr }, v => cb(cleanName(v)));
