// TRÌNH SỬA BẢN ĐỒ ONLINE (mapedit.html)
//  · Vật cản: tô từng ô 4px — "Chặn" (đỏ đậm), "Mở đường" (xanh lá), "Tẩy" (bỏ chỉnh tay, trả về như gốc)
//  · Mô hình: đặt cây cối, nhà cửa, đồ vật (20 mô hình pixel + mô hình có sẵn của bản đồ), kéo để dời, ẩn/xóa
//  · Lưu ngay vào trình duyệt (localStorage) → mở game trên cùng trình duyệt là thấy; bật "Tự lưu vào game" thì sửa tới đâu đăng tới đó cho mọi người (medang.js)
import { KIN } from './hk.js?v=686272';
import { assets } from './core.js?v=686272';
import { SCENES, NPC_SPOTS } from './data.js?v=686272';
import { colGrid, colReset, CS } from './olcol.js?v=686272';
import { ME_KEY, mapEdit, decodeEdit, encodeEdit, goi, meSan, taiDang, danhMuc } from './mapedits.js?v=686272';
import { TAO, coKhoa, boKhoa, thuKhoa, xepDang, cho } from './medang.js?v=686272';
import { PXN } from './pxnprops.js?v=686272';
import { LIBSZ } from './pxmap.js?v=686272';
import './olpxmap.js?v=686272';
import { drawPathEdge, isRock, outlined, drawOutlines } from './edgefx.js?v=686272';

const $ = (t, a = {}, ...ch) => { const e = document.createElement(t); for (const [k, v] of Object.entries(a)) { if (k === 'on') for (const [ev, f] of Object.entries(v)) e.addEventListener(ev, f); else if (k === 'style') e.style.cssText = v; else if (k in e) e[k] = v; else e.setAttribute(k, v); } for (const c of ch) e.append(c); return e; };
const NAMES = { ol_tinhcoc: 'Uyên Ương Tình Cốc (đạo lữ)', ol_vodai: 'Võ Đài (ghép đấu)', ol_sonchien: 'Song Sơn Chiến Địa (công thủ sơn)', ol_vangioi: 'Vạn Giới Chiến Trường (liên server)', ol_vg_thanh: 'Thanh Long Vực', ol_vg_bach: 'Bạch Hổ Vực', ol_vg_chu: 'Chu Tước Vực', ol_vg_huyen: 'Huyền Vũ Vực', ol_vg_ky: 'Kỳ Lân Vực', ol_voluat: 'Vô Luật Thành (5–35)', ol_huyetnhai: 'Huyết Nhai (40–70)', ol_tula: 'Tu La Vực (75–100)', ol_danha: 'Đan Hà Cốc (ẩn môn)', ol_vantran: 'Vạn Trận Tông (ẩn môn)', ol_phuhoa: 'Phù Hoa Cảnh (ẩn môn)', ol_thanminh: 'Thần Minh Đài', ol_tamkinh: 'Tâm Kính Hư Không', ol_phungoc: 'Vạn Phù Ngọc Uyên (phù, ngọc)', ol_manhoang: 'Man Hoang (61–65)', ol_hoangtuyen: 'Hoàng Tuyền (66–70)', ol_bangviem: 'Băng Hỏa (71–75)', ol_thienco: 'Thiên Cơ (76–80)', ol_tinhha: 'Tinh Hà (81–85)', ol_dangtien: 'Đăng Tiên Đài (86–90)', ol_tiencung: 'Tiên Cung (tiên thành)', ol_bonglai: 'Bồng Lai (91–95)', ol_daotri: 'Dao Trì (96–100)', ol_tienlo: 'Đăng Tiên Lộ', ol_loitrach: 'Lôi Trạch (41–44)', ol_huyethai: 'Huyết Hải (45–47)', ol_thienkiep: 'Chiến Trường (48–50)', ol_tienkhu: 'Tiên Khư (51–60)', ol_thuongthanh: 'Thượng Thành (tiên giới)', ol_duocvien: 'Dược Viên (51–53)', ol_vanhai: 'Vân Hải (54–55)', ol_longuyen: 'Long Uyên (56–57)', ol_loidai: 'Lôi Đài (58–60)', ol_cho: 'Chợ giao dịch', ol_phudao: 'Phù Đảo (31–34)', ol_kiemtrung: 'Kiếm Trủng (33–36)', ol_diacung: 'Địa Cung (35–38)', ol_mavuc: 'Ma Vực (37–40)', ol_matinh: 'Ma Tình Tông', ol_vanson: 'Vân Sơn Thành', ol_hauson: 'Hậu Sơn', ol_quanhung: 'Quần Hùng', ol_haigiac: 'Hải Giác', ol_luanvo: 'Luận Võ Đài', ol_vanthu: 'Vạn Thú Lâm', ol_umminh: 'U Minh Trạch', ol_hoadiem: 'Hỏa Diệm', ol_lacduong: 'Lạc Dương Đế Thành', ol_kimlang: 'Kim Lăng', ol_thienkiem: 'Thiên Kiếm Sơn Thành', ol_vanyeu: 'Vạn Yêu Cốc', ol_vandao: 'Vấn Đạo Tông', ol_thaihuyen: 'Thái Huyền Môn', ol_quylinh: 'Quy Linh Tự', ol_honghoa: 'Hồng Hoa Cung', ol_truclam: 'Vạn Trúc Lâm', ol_bangphong: 'Băng Phong Cốc', ol_hoangmac: 'Hoang Mạc Cổ Thành' };
const IDS = Object.keys(SCENES).filter(k => SCENES[k].online);

// ---------- tải ảnh theo manifest (chỉ gói cần dùng) ----------
let man = null, packOf = {}, fileOf = {};
const packImg = {};
async function loadManifest() {
  man = await (await fetch('assets/manifest.json?' + Date.now())).json();
  for (const pk of man.packs) for (const k in pk.items) packOf[k] = pk;
  for (const n of man.images) fileOf[n.replace(/\.(webp|jpg|avif)$/, '')] = 'assets/' + n + (man.hash && man.hash[n] ? '?h=' + man.hash[n] : '');
}
const loadIm = src => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error(src)); im.src = src; });
async function need(keys) {
  const byPack = new Map(), singles = [];
  for (const k of new Set(keys)) { if (!k || assets.img[k]) continue; const pk = packOf[k]; if (pk) { if (!byPack.has(pk)) byPack.set(pk, []); byPack.get(pk).push(k); } else if (fileOf[k]) singles.push(k); }
  await Promise.all([...[...byPack].map(async ([pk, ks]) => {
    const im = packImg[pk.src] || (packImg[pk.src] = loadIm('assets/' + pk.src + (pk.h ? '?h=' + pk.h : '')));
    const I = await im; for (const k of ks) { const [x, y, w, h] = pk.items[k]; const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(I, x, y, w, h, 0, 0, w, h); assets.img[k] = c; } }),
    ...singles.map(async k => { assets.img[k] = await loadIm(fileOf[k]); })]);
}

// ---------- trạng thái ----------
const st = { id: null, def: null, sc: null, cw: 0, ch: 0, E: null, add: [], hide: new Set(), z: 0.4, ox: 0, oy: 0, mode: 'col', tool: 1, size: 3, rect: false, hand: false,
  showCol: true, showProps: true, fadeProps: false, pick: null, sel: null, undo: [], redo: [], dirty: false,
  ol: null, line: null, olTool: 'draw', olW: 4, olC: '#2c1c0e' };
const newOl = o => ({ path: false, rock: false, land: false, lines: [], objs: [], ...(o ? JSON.parse(JSON.stringify(o)) : {}) });
const hasOl = o => !!o && (o.path || o.rock || o.land || o.lines.length || o.objs.length);
st.ol = newOl();
// ảnh mô hình đã tô viền (cùng cách game vẽ)
const olCache = new WeakMap();
const outlinedOf = p => { const t = Math.max(1, Math.round(3 / p.s)); let m = olCache.get(p.im); if (!m) olCache.set(p.im, (m = {})); return m[t] || (m[t] = outlined(p.im, t)); };
const isOutlined = p => p._a != null ? !!st.add[p._a]?.ol || (st.ol.rock && isRock(p.img)) : st.ol.objs.includes(p._i) || (st.ol.rock && isRock(p.img));
const cv = $('canvas', { id: 'cv' }), g = cv.getContext('2d');
const ov = document.createElement('canvas'), og = ov.getContext('2d');   // lớp ô chặn (1 điểm = 1 ô)

function buildProps() {
  const P = []; st.def.props.forEach((p, i) => { const im = assets.img[p.img]; if (im) P.push({ ...p, im, pw: im.width * p.s, ph: im.height * p.s, _i: i, _hid: st.hide.has(i) }); });
  st.add.forEach((p, j) => { const im = assets.img[p.img]; if (im) P.push({ ...p, im, pw: im.width * p.s, ph: im.height * p.s, _a: j }); });
  return P;
}
function rebuild() {
  const all = buildProps(); st.all = all;
  st.sc = { id: st.id, def: st.def, props: all.filter(p => !p._hid) };
  colReset(st.id); const G = colGrid(st.sc); st.G = G;
  const I = og.createImageData(st.cw, st.ch), d = I.data, E = st.E;
  for (let k = 0; k < G.S.length; k++) { const e = E[k];
    if (e === 1) { d[k * 4] = 255; d[k * 4 + 1] = 20; d[k * 4 + 2] = 40; d[k * 4 + 3] = 235; }
    else if (e === 2) { d[k * 4] = 40; d[k * 4 + 1] = 255; d[k * 4 + 2] = 90; d[k * 4 + 3] = 170; }
    else if (G.S[k]) { d[k * 4] = 255; d[k * 4 + 1] = 40; d[k * 4 + 2] = 40; d[k * 4 + 3] = 110; } }
  og.putImageData(I, 0, 0); draw();
}
KIN.__mapEditGrid = (sc, cw, ch) => (st.sc && sc.id === st.id && cw === st.cw && ch === st.ch ? st.E : null);

// ---------- lưu / xuất ----------
function snapshot() { const has = st.E.some(v => v); return { ...(hasOl(st.ol) ? { ol: st.ol } : {}), v: 1, t: Date.now(), np: st.def.props.length, ...(st.def.tileMap ? { tm: st.def.tileMap } : {}), cw: st.cw, ch: st.ch, e: has ? encodeEdit(st.E, st.cw, st.ch) : null, props: st.add.map(p => ({ img: p.img, x: Math.round(p.x), y: Math.round(p.y), s: p.s, ...(p.col ? { col: p.col } : {}), ...(p.nofade ? { nofade: true } : {}) })), hide: [...st.hide].sort((a, b) => a - b) }; }
let saveT = 0;
function save() { st.dirty = true; clearTimeout(saveT); saveT = setTimeout(() => { const S = snapshot(); try { if (!S.e && !S.props.length && !S.hide.length && !S.ol && !(danhMuc() || {})[st.id]) localStorage.removeItem(ME_KEY(st.id)); else localStorage.setItem(ME_KEY(st.id), JSON.stringify(S)); msg(coKhoa() ? 'Đã lưu trong máy' : 'Đã lưu trong máy này · bật "Tự lưu vào game" để mọi người cùng thấy'); xepDang(st.id, layBan, baoDang); } catch (e) { msg('Không lưu được: ' + e.message, true); } st.dirty = false; }, 400); }
// bản đóng gói để đăng của một bản đồ (null: đã xóa hết chỉnh sửa)
async function layBan(id) { let S = null; try { S = JSON.parse(localStorage.getItem(ME_KEY(id)) || 'null'); } catch (e) {} if (!S || !(S.e || (S.props || []).length || (S.hide || []).length || S.ol)) return null; const G = await decodeEdit(S); return goi(S, G && G.a); }
function download(name, obj) { const a = $('a', { href: URL.createObjectURL(new Blob([JSON.stringify(obj)], { type: 'application/json' })), download: name }); document.body.append(a); a.click(); a.remove(); }
function exportOne() { download(`mapedit_${st.id}.json`, { maps: { [st.id]: snapshot() } }); }
function exportAll() { const maps = {}; for (const id of IDS) { try { const s = localStorage.getItem(ME_KEY(id)); if (s) maps[id] = JSON.parse(s); } catch (e) {} } if (st.id) maps[st.id] = snapshot(); download('mapedit_tat_ca.json', { maps }); }
async function importFile(f) {
  try { const J = JSON.parse(await f.text()), maps = J.maps || (J.cw ? { [st.id]: J } : {}); let n = 0;
    for (const [id, S] of Object.entries(maps)) if (SCENES[id]) { localStorage.setItem(ME_KEY(id), JSON.stringify({ ...S, t: Date.now() })); xepDang(id, layBan, baoDang); n++; }
    msg(`Đã nhập ${n} bản đồ`); await openMap(st.id); } catch (e) { msg('File không hợp lệ: ' + e.message, true); }
}

// ---------- mở bản đồ ----------
async function openMap(id) {
  st.id = id; const def = st.def = SCENES[id]; msg('Đang tải ' + (NAMES[id] || id) + '…');
  if ((def.tileMap || def.codeMap) && !def._cg && KIN.__cgBuild) { await need(Object.keys(LIBSZ)); KIN.__cgBuild(def, id); }   // bản đồ ghép ô: dựng nền + thả mô hình kho trước khi mở
  await need([def.groundArt, ...(def.sky ? [def.sky.im] : []), def.colMask, def.roadMask, ...def.props.map(p => p.img), ...PXN.map(p => p.k)]);
  st.cw = Math.ceil(def.w / CS); st.ch = Math.ceil(def.h / CS); st.E = new Uint8Array(st.cw * st.ch); st.add = []; st.hide = new Set(); st.sel = null; st.undo = []; st.redo = []; st.ol = newOl(); st.line = null;
  await meSan; await taiDang(id); let S = mapEdit(id);
  if (S && def.tileMap && S.tm !== def.tileMap) S = null;   // chỉnh sửa cũ của bản vẽ tay: không áp lên bản ghép ô
  if (S && S.np != null && S.np !== def.props.length) S.hide = [];   // bố cục đã đổi: chỉ số mô hình ẩn không còn đúng
  if (S) { const D = await decodeEdit(S); if (D && D.cw === st.cw && D.ch === st.ch) st.E = D.a; st.add = (S.props || []).map(p => ({ ...p })); st.hide = new Set(S.hide || []); st.ol = newOl(S.ol); await need(st.add.map(p => p.img)); }
  ov.width = st.cw; ov.height = st.ch; fit(); buildPalette(); rebuild(); msg((NAMES[id] || id) + ` · ${def.w}×${def.h}px · lưới ${st.cw}×${st.ch} ô (mỗi ô ${CS}px)`);
}
function fit() { const r = cv.getBoundingClientRect(); st.z = Math.min(r.width / st.def.w, r.height / st.def.h) * 0.98; st.ox = (st.def.w - r.width / st.z) / 2; st.oy = (st.def.h - r.height / st.z) / 2; }

// ---------- vẽ ----------
function draw() {
  const r = cv.getBoundingClientRect(), dpr = devicePixelRatio || 1; if (cv.width !== Math.round(r.width * dpr) || cv.height !== Math.round(r.height * dpr)) { cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); }
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#14100c'; g.fillRect(0, 0, r.width, r.height); if (!st.def) return;
  g.save(); g.scale(st.z, st.z); g.translate(-st.ox, -st.oy); g.imageSmoothingEnabled = !!st.def.paint;
  const tr = st.def.sky && assets.img[st.def.sky.im], gr = assets.img[st.def.groundArt]; if (tr) g.drawImage(tr, 0, 0, st.def.w, st.def.h); if (gr) g.drawImage(gr, 0, 0, st.def.w, st.def.h); g.imageSmoothingEnabled = false;
  if (st.ol.path && st.def.pathEdge) drawPathEdge(g, st.def.pathEdge, st.def.w, st.def.h);
  drawOutlines(g, st.ol.lines);
  if (st.showProps) for (const p of [...st.all].sort((a, b) => a.y - b.y)) { g.globalAlpha = p._hid ? 0.22 : st.fadeProps ? 0.45 : 1; const om = !p._hid && isOutlined(p) ? outlinedOf(p) : p.im; g.drawImage(om, p.x - om.width * p.s / 2, p.y - p.ph - (om.height * p.s - p.ph) / 2, om.width * p.s, om.height * p.s);
    if (p._hid) { g.globalAlpha = 0.8; g.strokeStyle = '#ff5050'; g.lineWidth = 2 / st.z; g.beginPath(); g.moveTo(p.x - 20, p.y - 20); g.lineTo(p.x + 20, p.y + 20); g.moveTo(p.x + 20, p.y - 20); g.lineTo(p.x - 20, p.y + 20); g.stroke(); } }
  g.globalAlpha = 1;
  if (st.showCol) g.drawImage(ov, 0, 0, st.cw * CS, st.ch * CS);
  // lưới ô khi phóng to
  if (st.z * CS >= 7) { const x0 = Math.max(0, Math.floor(st.ox / CS)), y0 = Math.max(0, Math.floor(st.oy / CS)), x1 = Math.min(st.cw, Math.ceil((st.ox + r.width / st.z) / CS)), y1 = Math.min(st.ch, Math.ceil((st.oy + r.height / st.z) / CS));
    g.strokeStyle = 'rgba(0,0,0,0.28)'; g.lineWidth = 1 / st.z; g.beginPath(); for (let i = x0; i <= x1; i++) { g.moveTo(i * CS, y0 * CS); g.lineTo(i * CS, y1 * CS); } for (let j = y0; j <= y1; j++) { g.moveTo(x0 * CS, j * CS); g.lineTo(x1 * CS, j * CS); } g.stroke(); }
  if (st.line) { drawOutlines(g, [st.line]); g.fillStyle = '#ffe14a'; for (const [x, y] of st.line.p) g.fillRect(x - 3 / st.z, y - 3 / st.z, 6 / st.z, 6 / st.z); }
  // cổng, điểm xuất hiện, NPC
  const mark = (x, y, col, t) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, 9 / st.z, 0, 7); g.fill(); g.font = `${13 / st.z}px sans-serif`; g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 3 / st.z; g.strokeText(t, x + 12 / st.z, y + 4 / st.z); g.fillText(t, x + 12 / st.z, y + 4 / st.z); };
  for (const p of st.def.portals || []) mark(p.x, p.y, '#b070ff', 'Cổng ' + (p.label || p.to || ''));
  for (const [k, [x, y]] of Object.entries(st.def.spawn || {})) mark(x, y, '#3fd0ff', 'Xuất hiện: ' + k);
  for (const n of st.def.npcs || []) { const q = (NPC_SPOTS[st.id] || {})[n.id]; mark(q ? q[0] : n.x, q ? q[1] : n.y, '#ffd84a', n.name || n.id || 'NPC'); }
  // mô hình đang chọn / bóng mô hình sắp đặt
  if (st.sel) { const p = st.sel; g.strokeStyle = '#ffe14a'; g.lineWidth = 2 / st.z; g.setLineDash([8 / st.z, 5 / st.z]); g.strokeRect(p.x - p.pw / 2, p.y - p.ph, p.pw, p.ph); g.setLineDash([]); }
  if (st.mode === 'props' && st.pick && st.mx != null) { const im = assets.img[st.pick.k]; if (im) { g.globalAlpha = 0.6; const s = st.pick.s; g.drawImage(im, st.mx - im.width * s / 2, st.my - im.height * s, im.width * s, im.height * s); g.globalAlpha = 1; } }
  if (st.mode === 'col' && st.mx != null && !st.hand) { const n = st.size, i = Math.floor(st.mx / CS) - (n >> 1), j = Math.floor(st.my / CS) - (n >> 1); g.strokeStyle = ['#ffffff', '#ff4040', '#40ff70'][st.tool]; g.lineWidth = 1.5 / st.z; g.strokeRect(i * CS, j * CS, n * CS, n * CS); }
  if (st.rectA && st.rectB) { const [a, b] = [st.rectA, st.rectB]; g.strokeStyle = '#ffe14a'; g.lineWidth = 2 / st.z; g.strokeRect(Math.min(a[0], b[0]) * CS, Math.min(a[1], b[1]) * CS, (Math.abs(a[0] - b[0]) + 1) * CS, (Math.abs(a[1] - b[1]) + 1) * CS); }
  g.restore();
}

// ---------- thao tác ----------
const toWorld = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / st.z + st.ox, (e.clientY - r.top) / st.z + st.oy]; };
const snapU = () => ({ E: st.E.slice(), add: JSON.stringify(st.add), hide: [...st.hide], ol: JSON.stringify(st.ol) });
function pushUndo() { st.undo.push(snapU()); if (st.undo.length > 40) st.undo.shift(); st.redo = []; }
function restore(s) { st.E = s.E; st.add = JSON.parse(s.add); st.hide = new Set(s.hide); st.ol = newOl(JSON.parse(s.ol)); st.line = null; st.sel = null; rebuild(); save(); }
function undo() { const s = st.undo.pop(); if (!s) return; st.redo.push(snapU()); restore(s); }
function redoF() { const s = st.redo.pop(); if (!s) return; st.undo.push(snapU()); restore(s); }
function paintAt(x, y) { const n = st.size, i0 = Math.floor(x / CS) - (n >> 1), j0 = Math.floor(y / CS) - (n >> 1);
  for (let j = j0; j < j0 + n; j++) for (let i = i0; i < i0 + n; i++) if (i >= 0 && j >= 0 && i < st.cw && j < st.ch) st.E[j * st.cw + i] = st.tool === 0 ? 0 : st.tool; }
function paintLine(a, b) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / (CS * 0.7))); for (let t = 0; t <= n; t++) paintAt(a[0] + (b[0] - a[0]) * t / n, a[1] + (b[1] - a[1]) * t / n); }
function fastOverlay() { // cập nhật nhanh lớp màu trong lúc tô (chưa tính lại vật cản)
  const I = og.getImageData(0, 0, st.cw, st.ch), d = I.data, E = st.E, S = st.G.S;
  for (let k = 0; k < E.length; k++) { const e = E[k]; if (e === 1) { d[k * 4] = 255; d[k * 4 + 1] = 20; d[k * 4 + 2] = 40; d[k * 4 + 3] = 235; } else if (e === 2) { d[k * 4] = 40; d[k * 4 + 1] = 255; d[k * 4 + 2] = 90; d[k * 4 + 3] = 170; } else if (S[k]) { d[k * 4] = 255; d[k * 4 + 1] = 40; d[k * 4 + 2] = 40; d[k * 4 + 3] = 110; } else d[k * 4 + 3] = 0; }
  og.putImageData(I, 0, 0); draw(); }
function hitProp(x, y) { const L = [...st.all].sort((a, b) => b.y - a.y);
  for (const p of L) { if (x < p.x - p.pw / 2 || x > p.x + p.pw / 2 || y < p.y - p.ph || y > p.y) continue;
    try { const c = hitProp.c || (hitProp.c = document.createElement('canvas')); c.width = 1; c.height = 1; const cg = c.getContext('2d', { willReadFrequently: true }); cg.clearRect(0, 0, 1, 1);
      cg.drawImage(p.im, Math.floor((x - (p.x - p.pw / 2)) / p.s), Math.floor((y - (p.y - p.ph)) / p.s), 1, 1, 0, 0, 1, 1); if (cg.getImageData(0, 0, 1, 1).data[3] > 40) return p; } catch (e) { return p; } }
  return null; }
// ---------- vẽ viền bằng tay: kéo để tô theo ngón tay, hoặc chạm từng điểm rồi bấm "Xong nét" ----------
function endLine() { const L = st.line; st.line = null; if (L && L.p.length > 1) { pushUndo(); st.ol.lines.push(L); save(); } if (st.mode === 'ol') buildPalette(); draw(); }
function addPoint(x, y) {
  x = Math.round(x); y = Math.round(y);
  if (!st.line) { st.line = { p: [[x, y]], w: st.olW, c: st.olC }; return; }
  const [fx0, fy0] = st.line.p[0];
  if (st.line.p.length > 2 && Math.hypot(x - fx0, y - fy0) * st.z < 14) { st.line.closed = true; endLine(); return; }
  st.line.p.push([x, y]);
}
function eraseLine(x, y) {
  const near = L => L.p.some((q, i) => { if (!i && !L.closed) return false; const [ax, ay] = i ? L.p[i - 1] : L.p[L.p.length - 1], dx = q[0] - ax, dy = q[1] - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - ax - dx * t, y - ay - dy * t) * st.z < 14; });
  const i = st.ol.lines.findIndex(near); if (i < 0) return; pushUndo(); st.ol.lines.splice(i, 1); save(); buildPalette(); draw();
}
let drag = null;
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('pointerdown', e => {
  cv.setPointerCapture(e.pointerId); const [x, y] = toWorld(e);
  if (e.button === 1 || e.button === 2 || st.hand || st.space) { drag = { k: 'pan', sx: e.clientX, sy: e.clientY, ox: st.ox, oy: st.oy }; return; }
  if (st.mode === 'ol') { if (st.olTool === 'erase') { eraseLine(x, y); return; } const fresh = !st.line; addPoint(x, y); drag = { k: 'ol', fresh, moved: false, sx: e.clientX, sy: e.clientY }; draw(); return; }
  if (st.mode === 'col') { pushUndo();
    if (st.rect) { st.rectA = st.rectB = [Math.floor(x / CS), Math.floor(y / CS)]; drag = { k: 'rect' }; draw(); return; }
    paintAt(x, y); drag = { k: 'paint', last: [x, y] }; fastOverlay(); return; }
  // mô hình
  if (st.pick) { pushUndo(); const P = st.pick, iw = (assets.img[P.k] || { width: 40 }).width * P.s, p = { img: P.k, x: Math.round(x), y: Math.round(y), s: P.s, ...(P.col ? { col: { rx: Math.round(iw * 0.35), ry: Math.round(iw * 0.1) + 4, oy: 0 } } : {}) }; st.add.push(p); rebuild(); st.sel = st.all.find(q => q._a === st.add.length - 1); save(); info(); return; }
  const h = hitProp(x, y); st.sel = h; info(); draw();
  if (h) { pushUndo(); drag = { k: 'move', p: h, dx: x - h.x, dy: y - h.y, moved: false }; }
});
cv.addEventListener('pointermove', e => {
  const [x, y] = toWorld(e); st.mx = x; st.my = y; stat(x, y);
  if (!drag) { if (st.mode === 'props' && st.pick || st.mode === 'col') draw(); return; }
  if (drag.k === 'pan') { st.ox = drag.ox - (e.clientX - drag.sx) / st.z; st.oy = drag.oy - (e.clientY - drag.sy) / st.z; draw(); return; }
  if (drag.k === 'paint') { paintLine(drag.last, [x, y]); drag.last = [x, y]; fastOverlay(); return; }
  if (drag.k === 'rect') { st.rectB = [Math.floor(x / CS), Math.floor(y / CS)]; draw(); return; }
  if (drag.k === 'ol') { if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 8) return; drag.moved = true; const L = st.line; if (L) { const q = L.p[L.p.length - 1]; if (Math.hypot(x - q[0], y - q[1]) * st.z >= 7) L.p.push([Math.round(x), Math.round(y)]); } draw(); return; }
  if (drag.k === 'move') { const p = drag.p; p.x = Math.round(x - drag.dx); p.y = Math.round(y - drag.dy); drag.moved = true;
    if (p._a != null) { st.add[p._a].x = p.x; st.add[p._a].y = p.y; } draw(); }
});
cv.addEventListener('pointerup', e => {
  if (!drag) return; const d = drag; drag = null;
  if (d.k === 'paint') { rebuild(); save(); }
  if (d.k === 'ol') { if (d.moved) endLine(); else if (st.mode === 'ol') buildPalette(); return; }
  if (d.k === 'rect') { const [a, b] = [st.rectA, st.rectB]; for (let j = Math.min(a[1], b[1]); j <= Math.max(a[1], b[1]); j++) for (let i = Math.min(a[0], b[0]); i <= Math.max(a[0], b[0]); i++) if (i >= 0 && j >= 0 && i < st.cw && j < st.ch) st.E[j * st.cw + i] = st.tool; st.rectA = st.rectB = null; rebuild(); save(); }
  if (d.k === 'move') { if (!d.moved) { st.undo.pop(); return; }
    if (d.p._i != null) { // dời mô hình gốc: ẩn bản gốc, thêm bản mới ở chỗ mới
      const o = st.def.props[d.p._i]; st.hide.add(d.p._i); st.add.push({ img: o.img, x: d.p.x, y: d.p.y, s: o.s, ...(o.col ? { col: o.col } : {}), ...(o.nofade ? { nofade: true } : {}) }); }
    rebuild(); st.sel = d.p._i != null ? st.all.find(q => q._a === st.add.length - 1) : st.all.find(q => q._a === d.p._a); save(); info(); }
});
cv.addEventListener('pointerleave', () => { st.mx = null; draw(); });
cv.addEventListener('wheel', e => { e.preventDefault(); const [x, y] = toWorld(e), k = Math.exp(-e.deltaY * 0.0015), z = Math.max(0.08, Math.min(12, st.z * k)); const r = cv.getBoundingClientRect();
  st.z = z; st.ox = x - (e.clientX - r.left) / z; st.oy = y - (e.clientY - r.top) / z; draw(); }, { passive: false });
function zoomBy(k) { const r = cv.getBoundingClientRect(), cx = st.ox + r.width / 2 / st.z, cy = st.oy + r.height / 2 / st.z; st.z = Math.max(0.08, Math.min(12, st.z * k)); st.ox = cx - r.width / 2 / st.z; st.oy = cy - r.height / 2 / st.z; draw(); }
function delSel() { const p = st.sel; if (!p) return; pushUndo();
  if (p._a != null) st.add.splice(p._a, 1); else if (p._i != null) { if (st.hide.has(p._i)) st.hide.delete(p._i); else st.hide.add(p._i); }
  st.sel = null; rebuild(); save(); info(); }
function scaleSel(k) { const p = st.sel; if (!p || p._a == null) { msg('Chỉ đổi cỡ được mô hình thêm vào (mô hình gốc: kéo dời trước để thành mô hình thêm)', true); return; } pushUndo();
  const a = st.add[p._a]; a.s = Math.max(0.5, Math.round((a.s + k) * 4) / 4); rebuild(); st.sel = st.all.find(q => q._a === p._a); save(); info(); }
function olSel() { const p = st.sel; if (!p) return; pushUndo();
  if (p._a != null) { const a = st.add[p._a]; if (a.ol) delete a.ol; else a.ol = 1; } else if (p._i != null) { const k = st.ol.objs.indexOf(p._i); if (k >= 0) st.ol.objs.splice(k, 1); else st.ol.objs.push(p._i); }
  rebuild(); st.sel = st.all.find(q => p._a != null ? q._a === p._a : q._i === p._i); save(); info(); }
function colSel() { const p = st.sel; if (!p || p._a == null) return; pushUndo(); const a = st.add[p._a]; if (a.col) delete a.col; else { const iw = p.pw; a.col = { rx: Math.round(iw * 0.35), ry: Math.round(iw * 0.1) + 4, oy: 0 }; } rebuild(); st.sel = st.all.find(q => q._a === p._a); save(); info(); }
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return; const k = e.key.toLowerCase();
  if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); e.shiftKey ? redoF() : undo(); return; }
  if ((e.ctrlKey || e.metaKey) && k === 'y') { e.preventDefault(); redoF(); return; }
  if (k === ' ') { st.space = true; e.preventDefault(); return; }
  if (k === 'b') setTool(1); else if (k === 'w' || k === 'n') setTool(2); else if (k === 'e') setTool(0);
  else if (k === '[') setSize(st.size - 1); else if (k === ']') setSize(st.size + 1);
  else if (k === 'enter') endLine();
  else if (k === 'delete' || k === 'backspace') delSel(); else if (k === 'escape') { st.line = null; st.pick = null; st.sel = null; buildPalette(); info(); draw(); }
  else if (k === '+' || k === '=') zoomBy(1.25); else if (k === '-') zoomBy(0.8);
});
addEventListener('keyup', e => { if (e.key === ' ') st.space = false; });
addEventListener('resize', () => draw());
addEventListener('beforeunload', e => { if (st.dirty) { e.preventDefault(); } });

// ---------- giao diện ----------
const css = `body{margin:0;background:#120e0a;color:#f2e6cf;font:14px/1.35 system-ui,'Segoe UI',sans-serif;display:grid;grid-template:auto 1fr auto/250px 1fr;height:100vh;overflow:hidden}
#top{grid-column:1/3;display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:6px 8px;background:#241a12;border-bottom:1px solid #5a4126}
#side{overflow:auto;padding:8px;background:#1b140e;border-right:1px solid #5a4126}#cv{width:100%;height:100%;display:block;touch-action:none;cursor:crosshair}
#bot{grid-column:1/3;padding:4px 10px;background:#241a12;border-top:1px solid #5a4126;font-size:13px;display:flex;gap:16px}#msg.err{color:#ff8a7a}
button,select,label.b{background:#3a2a1b;color:#f6e7c8;border:1px solid #7a5a33;border-radius:6px;padding:5px 9px;font:inherit;cursor:pointer}button:hover{background:#4c3622}
button.on{background:#a6742c;color:#1a1108;border-color:#ffd27a;font-weight:600}h3{margin:10px 0 6px;font-size:14px;color:#ffd27a}.sep{width:1px;height:26px;background:#5a4126}
.pal{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}.pal div{background:#2a1f15;border:1px solid #5a4126;border-radius:6px;padding:3px;text-align:center;font-size:11px;cursor:pointer}
.pal div.on{border-color:#ffd27a;background:#4c3622}.pal canvas{width:64px;height:64px;image-rendering:pixelated;display:block;margin:0 auto}.hint{font-size:12px;color:#c9b48f}`;
document.head.append($('style', {}, css));
const btn = (t, f, title = '') => $('button', { textContent: t, title, on: { click: f } });
const sel = $('select', { on: { change: e => openMap(e.target.value) } }, ...IDS.map(id => $('option', { value: id, textContent: NAMES[id] || id })));
const bMode = { col: btn('🧱 Vật cản', () => setMode('col')), props: btn('🌲 Mô hình', () => setMode('props')), ol: btn('✏️ Viền', () => setMode('ol')) };
const bTool = [btn('Tẩy (E)', () => setTool(0), 'Bỏ chỉnh tay, ô trở về như gốc'), btn('Chặn (B)', () => setTool(1), 'Tô ô không đi qua được'), btn('Mở đường (N)', () => setTool(2), 'Tô ô đi được (đè lên mọi vật cản)')];
const sizeIn = $('input', { type: 'range', min: 1, max: 24, value: 3, style: 'width:90px', on: { input: e => setSize(+e.target.value) } }), sizeLb = $('span', { textContent: '3 ô' });
const bRect = btn('▭ Tô hình chữ nhật', () => { st.rect = !st.rect; bRect.classList.toggle('on', st.rect); });
const bHand = btn('✋ Kéo bản đồ', () => { st.hand = !st.hand; bHand.classList.toggle('on', st.hand); cv.style.cursor = st.hand ? 'grab' : 'crosshair'; });
const tg = (t, key) => { const b = btn(t, () => { st[key] = !st[key]; b.classList.toggle('on', st[key]); draw(); }); b.classList.toggle('on', st[key]); return b; };
// ---------- tự lưu vào game ----------
const dangEl = $('span', { style: 'font-size:12.5px;color:#9fe08a' }), bDang = btn('', () => coKhoa() ? hopDang(true) : hopDang());
function baoDang(t, err) { const n = cho().length; bDang.textContent = coKhoa() ? '☁ Tự lưu vào game: bật' : '☁ Bật tự lưu vào game'; bDang.classList.toggle('on', coKhoa()); dangEl.textContent = t || (coKhoa() ? (n ? `${n} bản đồ chờ đăng` : 'Mọi bản sửa đã ở trong game') : ''); dangEl.style.color = err ? '#ff8a7a' : '#9fe08a'; }
function hopDang(co) {
  const nen = $('div', { style: 'position:fixed;inset:0;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;z-index:9;padding:14px' }), dong = () => nen.remove(), loi = $('div', { style: 'color:#ff8a7a;min-height:20px;margin:6px 0' }), o = $('input', { type: 'password', autocomplete: 'off', spellcheck: false, placeholder: 'github_pat_…', style: 'width:100%;box-sizing:border-box;padding:10px;border-radius:6px;border:1px solid #7a5a33;background:#120e0a;color:#f6e7c8;font:inherit' });
  const hop = $('div', { style: 'max-width:520px;background:#241a12;border:1px solid #a6742c;border-radius:12px;padding:18px 20px;line-height:1.5' }, $('div', { style: 'font-size:18px;font-weight:700;color:#ffd27a;margin-bottom:6px', textContent: 'Tự lưu vào game' })); nen.append(hop);
  if (co) { hop.append($('div', { textContent: 'Đang bật. Sửa xong, dừng tay 12 giây là bản đồ tự lên game cho mọi người.' }), $('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;margin-top:14px' }, btn('Đăng ngay', () => { xepDang(st.id, layBan, baoDang, true); dong(); }), btn('Tắt và xóa khóa khỏi máy này', () => { boKhoa(); baoDang(); dong(); }), btn('Đóng', dong))); }
  else { hop.append($('div', { textContent: 'Bật một lần trên máy này, sau đó bạn sửa tới đâu game cập nhật tới đó cho mọi người, không phải gửi file nữa.' }), $('ol', { style: 'padding-left:20px;margin:10px 0', innerHTML: '<li>Bấm <b>Tạo khóa</b>, đăng nhập GitHub bằng tài khoản chủ kho game.</li><li>Ở mục <b>Repository access</b> chọn <b>Only select repositories</b> rồi chọn <b>ta-la-ta-de</b>. Quyền Contents đã điền sẵn. Kéo xuống bấm <b>Generate token</b> rồi chép khóa.</li><li>Dán khóa vào ô dưới và bấm <b>Bật</b>.</li>' }), $('div', { className: 'hint', textContent: 'Khóa chỉ nằm trong trình duyệt này. Ai cầm khóa là sửa được kho game, đừng gửi cho người khác.' }), $('div', { style: 'margin:10px 0 0' }, o), loi, $('div', { style: 'display:flex;flex-wrap:wrap;gap:8px' }, btn('Tạo khóa', () => window.open(TAO, '_blank', 'noopener')), btn('Bật', async e => { e.target.disabled = true; loi.textContent = ''; try { await thuKhoa(o.value); o.value = ''; dong(); baoDang('Đã bật'); xepDang(null, layBan, baoDang, true); } catch (x) { loi.textContent = x.message; } e.target.disabled = false; }), btn('Để sau', dong))); }
  document.body.append(nen); if (!co) o.focus();
}
const fileIn = $('input', { type: 'file', accept: '.json,application/json', style: 'display:none', on: { change: e => e.target.files[0] && importFile(e.target.files[0]) } });
const top = $('div', { id: 'top' }, $('b', { textContent: 'Sửa bản đồ', style: 'color:#ffd27a' }), sel, $('span', { className: 'sep' }), bMode.col, bMode.props, bMode.ol, $('span', { className: 'sep' }),
  ...bTool, $('span', {}, 'Cỡ bút '), sizeIn, sizeLb, bRect, $('span', { className: 'sep' }), bHand, btn('＋', () => zoomBy(1.25)), btn('－', () => zoomBy(0.8)), btn('Vừa khung', () => { fit(); draw(); }),
  tg('Hiện ô chặn', 'showCol'), tg('Hiện mô hình', 'showProps'), tg('Làm mờ mô hình', 'fadeProps'), $('span', { className: 'sep' }),
  btn('↶ Hoàn tác', undo, 'Ctrl+Z'), btn('↷ Làm lại', redoF, 'Ctrl+Y'), $('span', { className: 'sep' }),
  btn('⬇ Xuất file bản này', exportOne), btn('⬇ Xuất tất cả', exportAll), btn('⬆ Nhập file', () => fileIn.click()), fileIn,
  btn('Xóa chỉnh sửa bản này', () => { if (!confirm('Xóa hết ô tô tay, mô hình thêm và viền của bản đồ này?')) return; pushUndo(); st.E.fill(0); st.add = []; st.hide.clear(); st.ol = newOl(); st.line = null; st.sel = null; rebuild(); save(); }),
  $('a', { href: 'index.html', target: '_blank', textContent: '▶ Mở game', style: 'color:#ffd27a;margin-left:6px' }), $('span', { className: 'sep' }), bDang, dangEl);
const side = $('div', { id: 'side' });
const msgEl = $('span', { id: 'msg' }), statEl = $('span', {});
document.body.append(top, side, cv, $('div', { id: 'bot' }, statEl, msgEl));
function msg(t, err) { msgEl.textContent = t; msgEl.className = err ? 'err' : ''; }
function stat(x, y) { if (!st.G) return; const i = Math.floor(x / CS), j = Math.floor(y / CS), k = j * st.cw + i; if (i < 0 || j < 0 || i >= st.cw || j >= st.ch) { statEl.textContent = ''; return; }
  statEl.textContent = `x ${Math.round(x)} · y ${Math.round(y)} · ô (${i}, ${j}) · ${st.E[k] === 1 ? 'chặn (tô tay)' : st.E[k] === 2 ? 'đi được (tô tay)' : st.G.S[k] ? 'chặn' : 'đi được'} · thu phóng ${(st.z * 100).toFixed(0)}%`; }
function setMode(m) { if (m !== 'ol' && st.line) endLine(); st.mode = m; for (const [k, b] of Object.entries(bMode)) b.classList.toggle('on', k === m); for (const b of [...bTool, bRect, sizeIn]) b.style.display = m === 'col' ? '' : 'none'; sizeLb.style.display = m === 'col' ? '' : 'none'; st.sel = null; buildPalette(); info(); draw(); }
function setTool(t) { st.tool = t; bTool.forEach((b, i) => b.classList.toggle('on', i === t)); if (st.mode !== 'col') setMode('col'); }
function setSize(n) { st.size = Math.max(1, Math.min(24, n)); sizeIn.value = st.size; sizeLb.textContent = st.size + ' ô'; draw(); }
const infoEl = $('div', {});
function info() {
  infoEl.innerHTML = ''; const p = st.sel; if (!p) return;
  infoEl.append($('h3', { textContent: 'Mô hình đang chọn' }), $('div', { className: 'hint', textContent: `${p.img.replace(/^px[no]?\//, '')} · (${Math.round(p.x)}, ${Math.round(p.y)}) · cỡ ×${p.s}${p._hid ? ' · đang ẩn' : ''}` }),
    $('div', { style: 'display:flex;flex-wrap:wrap;gap:4px;margin-top:6px' }, btn(p._hid ? 'Hiện lại' : p._i != null ? 'Ẩn' : 'Xóa', delSel), btn('Nhỏ hơn', () => scaleSel(-0.25)), btn('To hơn', () => scaleSel(0.25)),
      ...(p._a != null ? [btn(p.col ? 'Đang chặn chân ✓' : 'Không chặn chân', colSel)] : []), btn(isOutlined(p) ? 'Đang viền ✓' : 'Viền mô hình', olSel)));
}
function thumb(k) { const im = assets.img[k], c = $('canvas', { width: 64, height: 64 }); if (im) { const cg = c.getContext('2d'), s = Math.min(64 / im.width, 64 / im.height); cg.imageSmoothingEnabled = false; cg.drawImage(im, (64 - im.width * s) / 2, 64 - im.height * s, im.width * s, im.height * s); } return c; }
function buildPalette() {
  side.innerHTML = '';
  if (st.mode === 'ol') {
    const chk = (key, label) => { const i = $('input', { type: 'checkbox', checked: !!st.ol[key], on: { change: e => { pushUndo(); st.ol[key] = e.target.checked; save(); draw(); } } }); return $('label', { style: 'display:flex;gap:6px;align-items:center;margin:4px 0;cursor:pointer' }, i, label); };
    const pill = (on, t, f) => { const b = btn(t, f); b.classList.toggle('on', on); return b; };
    const row = (...k) => $('div', { style: 'display:flex;flex-wrap:wrap;gap:4px;margin:4px 0' }, ...k);
    side.append($('h3', { textContent: 'Viền tự động' }), chk('path', 'Viền hai bên đường đi' + (st.def && !st.def.pathEdge ? ' (bản này không có)' : '')), chk('rock', 'Viền các cục đá'), chk('land', 'Viền mép khối đất'),
      $('div', { className: 'hint', textContent: 'Muốn viền riêng một mô hình: chế độ Mô hình → chọn mô hình → "Viền mô hình".' }),
      $('h3', { textContent: 'Tô viền bằng tay' }),
      row(pill(st.olTool === 'draw', 'Vẽ', () => { st.olTool = 'draw'; buildPalette(); }), pill(st.olTool === 'erase', 'Xoá nét', () => { if (st.line) endLine(); st.olTool = 'erase'; buildPalette(); })),
      row(...[2, 4, 6, 9].map(w => pill(st.olW === w, 'Dày ' + w, () => { st.olW = w; if (st.line) st.line.w = w; buildPalette(); draw(); }))),
      row(...[['#2c1c0e', 'Nâu'], ['#0e0b10', 'Đen'], ['#f7f0dc', 'Trắng'], ['#c99a3e', 'Vàng'], ['#3b6e54', 'Rêu']].map(([c, n]) => pill(st.olC === c, n, () => { st.olC = c; if (st.line) st.line.c = c; buildPalette(); draw(); }))),
      row(btn('✔ Xong nét', endLine), btn('Bỏ nét cuối', () => { if (st.line) st.line = null; else if (st.ol.lines.length) { pushUndo(); st.ol.lines.pop(); save(); } buildPalette(); draw(); }), btn('Xoá hết nét', () => { if (!st.ol.lines.length || !confirm('Xoá hết nét viền vẽ tay của bản đồ này?')) return; pushUndo(); st.ol.lines = []; st.line = null; save(); buildPalette(); draw(); })),
      $('div', { className: 'hint', innerHTML: `${st.ol.lines.length} nét. Kéo ngón tay/chuột để tô theo đường; hoặc chạm từng điểm rồi bấm "Xong nét" (chạm lại điểm đầu để khép vòng). Game áp dụng khi vào lại bản đồ.` }));
    return;
  }
  if (st.mode === 'col') {
    side.append($('h3', { textContent: 'Tô vật cản' }), $('div', { className: 'hint', innerHTML: `Mỗi ô = ${CS}px trong game. <b style="color:#ff6a6a">Đỏ nhạt</b>: đang chặn (tự tính từ ảnh nền, mặt nạ, chân mô hình). <b style="color:#ff3040">Đỏ đậm</b>: chặn do bạn tô. <b style="color:#4dff80">Xanh</b>: mở đường do bạn tô (đi qua được dù bên dưới có vật cản).<br><br>
      • Kéo chuột trái để tô · chuột phải / giữ Space / nút ✋ để kéo bản đồ · lăn chuột để phóng to (phóng đủ to sẽ hiện lưới từng ô).<br>• B = chặn, N = mở đường, E = tẩy, [ ] = đổi cỡ bút, Ctrl+Z = hoàn tác.<br>• Chấm tím: cổng · xanh dương: điểm xuất hiện · vàng: NPC — nên để trống quanh các điểm này.<br><br>
      Mọi thay đổi tự lưu trong máy này. Bật "Tự lưu vào game" ở thanh trên thì mọi người cũng thấy, không phải xuất file nữa.` }));
  } else {
    side.append($('h3', { textContent: 'Đặt mô hình' }), $('div', { className: 'hint', innerHTML: 'Chọn mô hình rồi bấm lên bản đồ để đặt (điểm bấm = chân mô hình). Bấm Esc để thôi. Không chọn mô hình: bấm vào mô hình trên bản đồ để chọn, kéo để dời, Delete để xóa/ẩn.' }), infoEl);
    const groups = new Map(); for (const p of PXN) { if (!groups.has(p.g)) groups.set(p.g, []); groups.get(p.g).push(p); }
    const own = [...new Map(st.def.props.map(p => [p.img, p])).values()].filter(p => assets.img[p.img]).map(p => ({ k: p.img, n: p.img.replace(/^px[no]?\//, '').replace(/_[bu]\d+$/, ''), s: p.s, col: !!p.col }));
    if (own.length) groups.set('Có sẵn trong bản đồ này', own);
    for (const [gn, L] of groups) { side.append($('h3', { textContent: gn }));
      const pal = $('div', { className: 'pal' }); for (const p of L) { const d = $('div', { title: p.n, className: st.pick === p ? 'on' : '', on: { click: () => { st.pick = st.pick === p ? null : p; st.sel = null; buildPalette(); draw(); } } }, thumb(p.k), $('span', { textContent: p.n })); pal.append(d); }
      side.append(pal); }
  }
}

(async () => {
  baoDang(); xepDang(null, layBan, baoDang); msg('Đang tải dữ liệu…'); await loadManifest(); setMode('col'); setTool(1);
  const q = new URLSearchParams(location.search).get('map'); const id = IDS.includes(q) ? q : IDS.includes('ol_vanson') ? 'ol_vanson' : IDS[0]; sel.value = id; await openMap(id);
})().catch(e => msg('Lỗi: ' + e.message, true));
