// CHỈNH TAY BẢN ĐỒ ONLINE (trình sửa: mapedit.html): ô chặn / ô đi được vẽ tay + mô hình thêm vào hoặc ẩn đi.
//  · Bản đang sửa trên máy người chơi: localStorage 'tld_me_<mã bản đồ>' (ưu tiên, game áp dụng ngay khi vào lại bản đồ)
//  · Bản đã đưa vào game: MAP_EDITS bên dưới (dán từ file xuất của trình sửa)
//  Mỗi bản: { cw, ch, e: ảnh PNG dataURL cỡ cw×ch (đỏ = chặn, xanh lá = đi được, trong suốt = giữ nguyên), props: [{img,x,y,s,col}], hide: [chỉ số mô hình gốc bị ẩn] }
import { colReset } from './olcol.js?v=036705';
import { navReset } from './olnav.js?v=036705';

export const MAP_EDITS = {};   // <<MAPEDITS>>

export const ME_KEY = id => 'tld_me_' + id;
export function mapEdit(id) {
  try { const s = localStorage.getItem(ME_KEY(id)); if (s) return JSON.parse(s); } catch (e) {}
  return MAP_EDITS[id] || null;
}
// giải ảnh ô chỉnh tay → mảng 0/1/2
const grids = {};
export function decodeEdit(E) {
  return new Promise(res => {
    if (!E || !E.e) return res(null);
    const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = E.cw; c.height = E.ch; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; g.drawImage(im, 0, 0);
      const d = g.getImageData(0, 0, E.cw, E.ch).data, a = new Uint8Array(E.cw * E.ch);
      for (let k = 0; k < a.length; k++) if (d[k * 4 + 3] > 127) a[k] = d[k * 4] > 127 ? 1 : d[k * 4 + 1] > 127 ? 2 : 0;
      res({ cw: E.cw, ch: E.ch, a }); };
    im.onerror = () => res(null); im.src = E.e; });
}
export function encodeEdit(a, cw, ch) {
  const c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d'), I = g.createImageData(cw, ch);
  for (let k = 0; k < a.length; k++) if (a[k]) { I.data[k * 4] = a[k] === 1 ? 255 : 0; I.data[k * 4 + 1] = a[k] === 2 ? 255 : 0; I.data[k * 4 + 3] = 255; }
  g.putImageData(I, 0, 0); return c.toDataURL('image/png');
}
function load(id) { const E = mapEdit(id); if (!E || !E.e) { delete grids[id]; return; }
  decodeEdit(E).then(G => { if (G) { G.tm = E.tm; grids[id] = G; colReset(id); navReset(id); } }); }
const ids = new Set(Object.keys(MAP_EDITS)); try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('tld_me_')) ids.add(k.slice(7)); } } catch (e) {}
for (const id of ids) load(id);
globalThis.__mapEditGrid = (scene, cw, ch) => { const G = grids[scene.id]; return G && G.cw === cw && G.ch === ch && !(scene.def && scene.def.tileMap && G.tm !== scene.def.tileMap) ? G.a : null; };
globalThis.__mapEditOl = id => { const E = mapEdit(id); return (E && E.ol) || null; };   // viền tự chọn trong trình sửa
globalThis.__mapEditProps = id => { const E = mapEdit(id); return E && ((E.props && E.props.length) || (E.hide && E.hide.length)) ? E : null; };
