// Điều phối: tải tài nguyên, vòng lặp game, chuyển cảnh, nối các hệ thống qua trạng thái và sự kiện.
import { KIN } from './hk.js?v=742025';
import { drawKhuPanel, drawKytranPanel, drawNapPanel, drawKhoPanel, drawTelePanel, drawNpcPanel, drawInspPanel } from './olcity.js?v=742025';
import { drawWorldPanel } from './olworld.js?v=742025';
import './olstele.js?v=742025';
import { drawBotLabels } from './olbot.js?v=742025';
import { drawActPanel, drawResPanel } from './olinst.js?v=742025';
import './olthan.js?v=742025';
import './olvl.js?v=742025';
import './oltt.js?v=742025';
import { drawQnPanel } from './olson.js?v=742025';
import './ollien.js?v=742025';
import './olphien.js?v=742025';
import './ollm.js?v=742025';
import { drawBxh } from './olbxh.js?v=742025';
import { drawKq } from './olwdiem.js?v=742025';
import { drawGhPanel } from './olgh.js?v=742025';
import { drawDenPanel } from './olnpcx.js?v=742025';
import { drawBcPanel } from './olbc.js?v=742025';
import { drawSdPanel } from './olsd.js?v=742025';
import { drawBangPanel } from './olbang.js?v=742025';
import { askKhu, khuMoi } from './olcity.js?v=742025';
import { drawLootPanel } from './olloot.js?v=742025';
import { drawSinhPanel } from './olsinh.js?v=742025';
import { drawQuayPanel } from './olquay.js?v=742025';
import { drawPhuPanel } from './olphu.js?v=742025';
import { drawPbPanel } from './olphapbao.js?v=742025';
import { drawSauPanel } from './olsau.js?v=742025';
import { drawNghePanel } from './olngui.js?v=742025';
import { drawNcPanel } from './olnc.js?v=742025';
import { haiNg, haiLabel } from './olng.js?v=742025';
import { drawHanhPanel } from './olhanh.js?v=742025';
import { drawPhaiPanel } from './olphai.js?v=742025';
import { HX } from './olx.js?v=742025';
import { hdTick, drawHd, drawHdBook } from './olhd.js?v=742025';
import { drawRuong } from './olruong.js?v=742025';
import './olma.js?v=742025';
import { drawAmPanel, amManDau } from './olam.js?v=742025';
import { drawThe, drawPhuTong } from './olthe.js?v=742025';
import { ghimTap } from './olghim.js?v=742025';
import { chuotTick, chuotHinh } from './olchuot.js?v=742025';
import { tanThuong, tuongLabel } from './oltuong.js?v=742025';
// lớp vẽ đè lên mọi vật trong bản đồ: khí ngũ hành, vòng ghim mục tiêu (HX.top)
const HX_TOP = [{ x: 0, y: 1e6 - 1, sortY: 1e6 - 1, noDepth: true, draw: g => { for (const f of HX.top) veAn(g, () => f(g, game), 'lớp trên'); } }];
const OLC = { olam: c => drawAmPanel(c), olsv: (c, g) => drawSvPanel(c, g), oltieng: (c, g) => drawTiengPanel(c, g), olsau: (c, g) => drawSauPanel(c, g), olbranch: (c, g) => drawBranchPanel(c, g), olforge: (c, g) => drawForge(c, g), olkhu: drawKhuPanel, olkytran: drawKytranPanel, olnap: drawNapPanel, olkho: drawKhoPanel, oltele: drawTelePanel, olworld: drawWorldPanel, olloot: drawLootPanel, olnpc: drawNpcPanel, olinsp: drawInspPanel, olbreak: drawBreakPanel, olact: (c, g) => drawActPanel(c, g), olres: (c, g) => drawResPanel(c, g), olthu: (c, g) => drawThuPanel(c, g), olcho: (c, g) => drawChoPanel(c, g), olsinh: (c, g) => drawSinhPanel(c, g), olquay: (c, g) => drawQuayPanel(c, g), olphu: (c, g) => drawPhuPanel(c, g), olpb: (c, g) => drawPbPanel(c, g), olnghe: (c, g) => drawNghePanel(c, g), olnc: (c, g) => drawNcPanel(c, g), olgh: (c, g) => drawGhPanel(c, g), olden: (c, g) => drawDenPanel(c, g), olbc: (c, g) => drawBcPanel(c, g), olsd: (c, g) => drawSdPanel(c, g), olqn: (c, g) => drawQnPanel(c, g), olkqt: (c, g) => drawKq(c, g), olbxh: (c, g) => drawBxh(c, g), olhanh: (c, g) => drawHanhPanel(c, g), olphai: (c, g) => drawPhaiPanel(c, g), olruong: (c, g) => drawRuong(c, g), olhd: (c, g) => drawHdBook(c, g), oltu: (c, g) => drawTu(c, g), olgd: (c, g) => drawGd(c, g), olyen: (c, g) => drawYen(c, g), olbuon: (c, g) => drawBuon(c, g), olbuonm: (c, g) => drawMuaNgoc(c, g) };
import { W, H, assets, input, bus, dist, gfx, isBmp, LINK, demLop, veAn } from './core.js?v=742025';
import { Atlas } from './sprites.js?v=742025';
import { Scene } from './world.js?v=742025';
import { Player, Enemy, NPC, setAtlases, atlases } from './entities.js?v=742025';
import { loadUserImages, beginLoad, loadActive, endLoad, drawMapLoad, drawBootLoad } from './loadscr.js?v=742025';
import { fx, updateFx, drawFx, pfx, clearLoops, particle, drawWeather, setBaseWeather, nksHaiLop } from './combat.js?v=742025';
import { OL_MAPS, olBase, phuNgocSet } from './oldata.js?v=742025';
import { ENEMIES, CHARACTERS, DIALOGUE, SCENES, NPC_SPOTS, NPC_ATLASES } from './data.js?v=742025';
import { toggleMute } from './sfx.js?v=742025';
import { initTouch } from './touch.js?v=742025';
import { save, loadOnline, olUseChar, olListChars, olDeleteChar } from './quest.js?v=742025';
import { khoSan, khoSua } from './olkho.js?v=742025';
import { dongHo, mocLuu } from './olgio.js?v=742025';
import { ui, drawPrompt, drawLabel, startDialog, updateDialog, drawDialog, drawTitle, handleClicks, toast, FONT, drawKeys, drawMenu, drawToasts, drawNotes } from './ui.js?v=742025';
import { applyHero, HEROES } from './hero.js?v=742025';
import { showAcc, curAcc, useAcc, showAccMenu, ggCho, moiLen } from './olacc.js?v=742025';
import { netTick, netActors, drawNetLabels } from './olnet.js?v=742025';
import { drawChat, drawBanPanel, drawMoi } from './olban.js?v=742025';
import './oldoi.js?v=742025';
import { drawTu } from './oltudo.js?v=742025';
import { drawGd } from './olgd.js?v=742025';
import { drawYen } from './olyen.js?v=742025';
import { drawBuon, drawMuaNgoc } from './olbuon.js?v=742025';
import './oltinh.js?v=742025';
import { drawVitalPanel } from './olvital.js?v=742025';
import { drawNews, drawAsk, newsOn } from './olbao.js?v=742025';
import { drawBagPanel } from './olbag.js?v=742025';
import { drawLevelPanel, drawLevelFx, levelTick } from './ollevel.js?v=742025';
import { drawKiep, closeCodeBox, kiepAbort } from './olbreak.js?v=742025';
import { drawBreakPanel } from './olpham.js?v=742025';
import { drawKiepGround, kiepRelease, kiepHides } from './olkiep.js?v=742025';
import { olPetTick, petActors as olPetActors, drawPetPanel as drawOlPetPanel, drawTitlePanel, drawOwnTitle } from './olpet.js?v=742025';
import { updateOnline, drawOnlineHud, olKeys, olAuto, drawOlChar, drawOlShop, newOlState } from './online.js?v=742025';
import { drawOlCreate, drawOlChars } from './olsanh.js?v=742025';
import { drawSv, drawSvPanel, svNow, svTen } from './olsv.js?v=742025';
import { drawTiengHang, drawTiengPanel } from './oltieng.js?v=742025';
import './olnhap.js?v=742025';
import { drawOlSkill } from './olkynang.js?v=742025';
import { drawThuPanel } from './olthu.js?v=742025';
import './olquanh.js?v=742025';
import './olcung.js?v=742025';
import './olwarx.js?v=742025';
import './olthanx.js?v=742025';
import './olvdai.js?v=742025';
import './oldon.js?v=742025';
import './oltithi.js?v=742025';
import './olmo.js?v=742025';
import './olcong.js?v=742025';
import { drawChoPanel, choTick } from './olcho.js?v=742025';
import { drawOmLog, drawOmMarks, drawOmGround } from './olmain.js?v=742025';
import { drawDgPanel, drawGiftPanel } from './olextra.js?v=742025';
import { drawGemPanel } from './olkham.js?v=742025';
import { drawOgPanel } from './olgear.js?v=742025';
import { drawPathGuide } from './guide.js?v=742025';
import { drawForge } from './olforge.js?v=742025';
import { drawBranchPanel } from './olbranch.js?v=742025';
import './olpxmap.js?v=742025';
import './olreview.js?v=742025';
import { drawOqPanel } from './olquest.js?v=742025';
import { napTieng } from './olngu.js?v=742025';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d'); demLop(ctx);
input.init(canvas); initTouch(canvas);

const game = { mode: 'loading', state: null, scene: null, player: null, enemies: [], npcs: [], allies: [], projectiles: [], extras: [], zoomMul: 1, cutscene: false };
KIN.__tldGame = game;
KIN.__game = game; KIN.__ui = ui; KIN.__pfx = pfx;
game.loadScene = (...a) => loadScene(...a);
const mapNpc = n => { const q = (NPC_SPOTS[game.scene.id] || {})[n.id]; return new NPC({ ...n, ...(q ? { x: q[0], y: q[1] } : {}), map: true, dir: 0 }); };
game.refreshNpcs = () => {
  const st = game.state, def = game.scene.def, has = f => !f || st.flags[f];
  game.npcs = def.npcs.filter(n => has(n.when) && !(n.until && st.flags[n.until])).map(mapNpc);
  for (const n of game.npcs) if (n.def.key && st.recruited[n.def.key]) n.down = false;
};

// hướng đang bấm đi (cần ảo hoặc phím), không bấm thì null
const inVec = () => { const j = KIN.__joy; if (j && (j[0] || j[1])) return [j[0], j[1]]; const k = (a, b) => input.down(a) || input.down(b) ? 1 : 0, x = k('d', 'arrowright') - k('a', 'arrowleft'), y = k('s', 'arrowdown') - k('w', 'arrowup'); return x || y ? [x, y] : null; };
// ---------- tải ----------
// model của 6 nhân vật chính: tên dùng trong mã → tờ ảnh (hm_*: đứng, đi · hf_*: đánh thường, thi triển)
const OL_MODEL = { tadiem: 'hm_tadiem', duchongnhan: 'hm_duchongnhan', tantamtu: 'hm_tantamtu', nv_tadaouan: 'hm_tadaouan', nv_nguykhisuong: 'hm_nguykhisuong', covandao: 'hm_covandao', hf_tadiem: 'hf_tadiem', m_dhn1: 'hf_duchongnhan', tantamtu2: 'hf_tantamtu', cb_tadaouan: 'hf_tadaouan', cb_nguykhisuong: 'hf_nguykhisuong', m_cvd: 'hf_covandao' };
const OL_FACE = { tadiem: 'hp_tadiem', duchongnhan: 'hp_duchongnhan', covandao: 'hp_covandao', nguykhisuong: 'hp_nguykhisuong', tantamtu: 'hp_tantamtu' };   // chân dung vẽ mới
// tờ cỡ nửa của 6 nhân vật (hs_: đi, đứng · ha_: ra đòn) để vẽ người khác khi đông: 176 MB ảnh giải nén còn 40 MB · hn_: riêng dáng đứng, cho màn chọn nhân vật
const OL_SMALL = ['tadiem', 'nguykhisuong', 'tantamtu', 'covandao', 'duchongnhan', 'tadaouan'].flatMap(c => ['hs_' + c, 'ha_' + c, 'hn_' + c]);
// ảnh nơi dùng tự xin tải (art, lazy, need): trang phục, bảng, nền bản đồ, dáng nghỉ của NPC… Còn lại (biểu tượng, chân dung, mô hình bản đồ) thì đọc tới là tải
const TU_XIN = /^(h[mfcsan]_|olu_|olr_|ol_eqc_|ol_eqd|ol_wpn_|ol_vk$|ol_hieu$|ol_lieu$|ol_tg$|ol_ky$|olb_|olg_|load_bg|idle\/)/;
// vào game rồi, lúc rảnh thì tải sẵn từng ảnh hay dùng để mở hành trang, cửa hàng khỏi phải chờ
const LUC_RANH = ['ol_eq_icons', 'ol_gems', 'ui_dan', 'ol_mats', 'ol_pb', 'ol_eqsp', 'ol_eqt2', 'ol_eqs1', 'ol_eqs2'];
// tải trước ảnh các nhân vật / quái sắp hiện ra, xong mới thay vào khung trống
function needAtlases(names) {
  const L = [...new Set(names)].filter(n => n && atlases[n] && atlases[n].lazyName);
  return L.length ? Promise.all(L.map(n => assets.lazy(n).then(im => { if (atlases[n].lazyName) atlases[n].setImg(im); }).catch(() => {}))) : null;
}
// sang bản đồ mới: trả bộ nhớ các tờ nhân vật, quái lâu không dùng (giữ trong hạn mức; tờ của bản đồ này và vừa dùng thì giữ)
function trimArt(types) {
  const now = performance.now(); assets.bmCap = (gfx.touch ? 60 : 160) << 20; assets.trimBmp();
  for (const t of types) { const c = ENEMIES[t] && CHARACTERS[ENEMIES[t].char], A = c && atlases[c.atlas]; if (A) A._use = now; } for (const e of [...game.npcs, ...game.enemies]) if (e.atlas) e.atlas._use = now; if (game.player) for (const A of [game.player.atlas, game.player.fightAtlas]) if (A) { A._use = now; if (A.lazyName && A.need) A.need(); }   // tờ đi lẫn tờ ra đòn của mình luôn giữ trong máy
  const L = Object.values(atlases).filter(A => A && A._name && isBmp(A.img)), B = A => A.img.width * A.img.height * 4; let sum = L.reduce((s, A) => s + B(A), 0); const cap = (gfx.touch ? 80 : 200) << 20;
  for (const A of L.sort((a, b) => (a._use || 0) - (b._use || 0))) { if (sum <= cap || now - (A._use || 0) < 8000) break; const v = B(A); if (A.drop()) sum -= v; }
}
function preloadScene(id, scene) {
  const M = OL_MAPS[olBase(id)] || {}; if (M.dyn && game.state && game.state.ol) phuNgocSet(game.state.ol.lv);   // quái theo cấp người chơi
  const types = [...(M.mobs || []).map(m => m[0]), M.elite && M.elite[0], M.boss && M.boss[0]].filter(Boolean);
  const P = needAtlases([...types.map(t => ENEMIES[t] && CHARACTERS[ENEMIES[t].char] && CHARACTERS[ENEMIES[t].char].atlas), ...game.npcs.map(n => n.atlas && n.atlas.lazyName), ...game.enemies.map(e => e.atlas && e.atlas.lazyName)]);
  trimArt(types);
  if (!P) return;
  scene.waitArt = true; const T = setTimeout(() => { scene.waitArt = false; }, 8000), done = () => { clearTimeout(T); scene.waitArt = false; }; P.then(done, done);
}
async function boot() {
  const VQ = '?v=' + (new URL(import.meta.url).searchParams.get('v') || '0');   // danh sách ảnh và khung hình đi kèm đúng phiên bản mã: khỏi lấy bản cũ trong bộ đệm rồi vẽ lệch khung
  const san = Promise.all([khoSan(), Promise.race([dongHo(), new Promise(r => setTimeout(r, 2500))])]);   // kho bản lưu và giờ thật: xong cả hai mới hiện màn đầu
  await napTieng(VQ);   // bảng dịch của thứ tiếng đang chọn (tiếng Việt thì bỏ qua)
  const lay = async f => (await fetch('assets/' + f + VQ)).json(), [man, meta] = await Promise.all([lay('manifest.json'), lay('meta.json').catch(() => ({}))]);
  Object.assign(assets.json, meta);
  const h = man.hash || {}, U = n => 'assets/' + n + (h[n] ? '?h=' + h[n] : ''), TEP = Object.fromEntries(man.images.map(n => [n.replace(/\.(webp|jpg|avif)$/, ''), n]));   // tên ảnh → tệp
  for (const [c, n] of Object.entries(OL_FACE)) if (CHARACTERS[c] && TEP[n]) CHARACTERS[c].portrait = n;
  const DAU = man.dau || [], NEN = man.nen || [], CO = man.co || {}, MODEL = [...new Set([...NPC_ATLASES, ...OL_SMALL, ...Object.keys(OL_MODEL)])], MS = new Set(MODEL), hieu = [], can = [];
  assets.co = CO; assets.skUrl = {}; assets.noBmp = k => !!CO[k] || /^(load_bg|olg_|gr_)/.test(k);   // tranh nền và mô hình chỉ dán lúc dựng cảnh: để trình duyệt tự dọn
  for (const [k, n] of Object.entries(TEP)) {
    if (DAU.includes(k) || NEN.includes(k)) continue;
    if (/^pfx\/(pfx_x16_|m16_|s16_)/.test(k)) assets.skUrl[k] = U(n);   // 16 khung chiêu thức: olskfx.js gọi đúng lúc
    else if (k.startsWith('pfx/')) hieu.push([k, U(n)]);
    else if (MS.has(k) || TU_XIN.test(k)) assets.lazyUrl[k] = U(n);
    else can.push([k, U(n)]);
  }
  for (const [k, n] of Object.entries(OL_MODEL)) if (TEP[n]) { assets.json[k] = assets.json[n]; (assets.metaOf = assets.metaOf || {})[k] = n; assets.lazyUrl[k] = U(TEP[n]); }
  assets.onDemandFiles(hieu); assets.khiCan(can);
  // thanh kiếm và một tranh tải trước để màn chờ có hình ngay
  { const K = Object.keys(assets.lazyUrl).filter(k => k.startsWith('load_bg'));
    await Promise.all([K.length ? assets.lazy(K[Math.random() * K.length | 0]).catch(() => {}) : null, TEP.load_sword ? assets.loadImage('load_sword', U(TEP.load_sword)).catch(() => {}) : null]); }
  loadUserImages();
  // màn đầu (tiêu đề, máy chủ, chọn nhân vật) chỉ chờ vài ảnh; phần dùng trong trận tải tiếp ở nền, vào game mới cần đủ
  let done = 0; const total = DAU.length + man.packs.length, tick = () => { done++; drawLoading(done / total); };
  const taiAnh = k => assets.loadImage(k, U(TEP[k])).catch(e => console.warn(e.message)), taiGoi = (pk, i) => assets.loadImage('__pack' + i, 'assets/' + pk.src + (pk.h ? '?h=' + pk.h : ''), true).then(im => { delete assets.img['__pack' + i]; assets.slicePack(pk, im); }).catch(e => console.warn(e.message));
  await Promise.all([...DAU.filter(k => TEP[k] && k !== 'load_sword').map(k => taiAnh(k).then(tick)), ...man.packs.map((pk, i) => taiGoi(pk, i).then(tick))]);
  setAtlases(Object.fromEntries(MODEL.filter(n => assets.json[n] && assets.lazyUrl[n]).map(n => { const ph = document.createElement('canvas'); ph.width = ph.height = 1; const A = new Atlas(ph, assets.json[n]); A.lazyName = n; return [n, A]; })));
  setTimeout(() => man.packs.forEach(pk => assets.precut(pk)), 600);
  NOT.n = NEN.length; NOT.p = Promise.all(NEN.filter(k => TEP[k]).map(k => taiAnh(k).then(() => { NOT.d++; }))).then(() => { nksHaiLop(); NOT.xong = true; });
  await san; game.mode = 'title'; if (khoSua.some(q => q[1] === 'sửa')) toast('Bản lưu trong máy đã bị sửa hoặc hỏng, game lấy lại bản tốt gần nhất.', false);
}
// lần đầu vào bản đồ xong vài giây: tải dần các tờ biểu tượng lúc máy rảnh
function taiLucRanh() { if (taiLucRanh.on) return; taiLucRanh.on = 1; const L = ['ol_eqs_' + (game.state.ol.cls || 'tadiem'), ...LUC_RANH], di = () => { const k = L.shift(); if (k) assets.lazy(k).catch(() => {}).then(() => setTimeout(di, 700)); }; setTimeout(di, 5000); }
function drawLoading(k) { drawBootLoad(ctx, k); }
const NOT = { n: 0, d: 0, xong: false, p: null };   // phần ảnh tải tiếp sau khi màn đầu đã hiện

// cổng mở khi đủ cờ: when (một cờ) và whenAny (một trong các cờ)
const portalOn = (g, f) => (g.to && f['hubgo_' + g.to]) || ((!g.when || !!f[g.when]) && (!g.whenAny || g.whenAny.some(k => f[k])));
KIN.__portalOn = portalOn;
// ---------- cảnh ----------
KIN.__tldLoadScene = (id, k) => loadScene(id, k);
function loadScene(id, spawnKey) {
  const st = game.state, prevId = game.scene && game.scene.id; if (game.mode === 'play' && game._sinh && !game._sinh.go && !game._inst && game.player && game.player.dead) return toast('Đang gục ngã: hồi sinh hoặc về làng trước đã.', false);
  if (id === 'ol_vanyeu' || !String(id).startsWith('ol_') || !SCENES[id]) { id = 'ol_vanson'; spawnKey = 'start'; }   // bản đồ boss cũ đã bỏ: Yêu Đế nay đứng ở bản đồ săn quái
  if (st.online && st.ol) khuMoi(game, id);   // bản đồ mới: về khu 1
  st.scene = id; st.spawn = spawnKey; const old = game.scene;
  game.scene = new Scene(id); if (old && st.online && old.dispose) setTimeout(() => { if (game.scene !== old) old.dispose(); }, 1200);
  const def = game.scene.def;
  if (st.online && (prevId !== id || game.mode !== 'play' || game.scene.loading)) beginLoad(def.name || 'Đang sang bản đồ');   // màn tải tranh + thanh kiếm
  const sp = def.spawn[spawnKey] || def.spawn.start;
  // bản Online: khí huyết, chân khí, hồi chiêu, hộ thể và thuốc đang ngấm đi theo người sang bản đồ mới
  const carry = st.online && game.player && game.player.state === st && game.player.hp > 0 && !game.player.dead ? game.player : null;
  game.player = new Player(sp[0], sp[1], st);
  game.player.world = def.world; game.player.soul = !!def.soul; game.player.applySoul(!!def.soul);
  applyHero(game);
  game.eproj = [];
  clearLoops();
  if (carry) { const q = game.player; q.hp = Math.min(carry.hp, q.maxHp); q.qi = Math.min(carry.qi, q.maxQi); q.cd = carry.cd || {}; for (const k of ['olBufs', 'olBuf', 'olPB', '_v', '_phr', '_kh', '_khT', '_hoiT']) if (carry[k] != null) q[k] = carry[k]; if (carry._pt) q._pt = { ...carry._pt }; if (q._v) { q._v.sit = false; q._v.last = q.hp; } }
  const has = f => !f || st.flags[f];
  game.npcs = def.npcs.filter(n => has(n.when) && !(n.until && st.flags[n.until])).map(mapNpc);
  for (const n of game.npcs) if (n.def.key && st.recruited[n.def.key]) n.down = false;
  game.allies = []; game.projectiles = [];
  game.enemies = def.enemies.filter(e => !st.flags['cleared_' + e.group] && !(e.group === 'boss' && st.flags.boss_dead))
    .map(e => { const en = new Enemy(e.type, e.x, e.y, e.group); return en; });
  setBaseWeather(def.weather, def.weatherK || 0.7);
  game.pzones = [];
  st.bag = st.bag || {}; st.done = st.done || {};
  game.scene.setZoom((def.zoom || 1) * game.zoomMul);
  game.extras = [];
  game.scene.snap(game.player);
  game.inPortal = portalAt(game.player); game._arr = st.online ? 1.2 : 0; game._arrV = st.online ? inVec() : null; game._arrPid = null;   // giây đầu mới tới: còn giữ nguyên hướng đi cũ mà lỡ lấn vào vòng cổng thì coi như chưa bước vào
  if (st.online) preloadScene(id, game.scene);
  bus.emit('music', id);
  save(st);
}

// ---------- tương tác ----------
// cổng ra vào: bước vào vòng cổng là chuyển cảnh, không cần bấm E.
// Chỉ kích hoạt khi vừa bước vào vòng (đứng sẵn trong vòng lúc xuất hiện thì phải bước ra rồi vào lại).
function portalAt(p) {
  for (const g of game.scene.def.portals) { if (!portalOn(g, game.state.flags)) continue; if (game.state && game.state.online && KIN.__olGateHit ? KIN.__olGateHit(game.scene, g, p.x, p.y) : Math.hypot(p.x - g.x, p.y - g.y) < g.r * 0.75) return g.id || g.to; }
  return null;
}
// điểm tương tác trên bản đồ: bia đổi khu, điểm hái, tượng
function nearSpot() {
  const p = game.player; let best = null, bd = 1e9;
  for (const s of game.scene.def.spots2 || []) { if (s.hidden && !(Math.hypot(p.x - s.x, p.y - s.y) < 120)) continue; const d = Math.hypot(p.x - s.x, (p.y - s.y) * 1.3); if (d < (s.r || 110) && d < bd) { bd = d; best = s; } }
  return best;
}
function useSpot(s) {
  if (s.kind === 'khu') { askKhu(game); ui.panel = 'olkhu'; bus.emit('sfx', 'ui_mo'); return; }
  if (s.kind === 'hai') return haiNg(game, s);
  if (s.kind === 'tuong') return tanThuong(game);
}
function nearestInteract() {
  const p = game.player; let best = null, bd = 95;
  for (const n of game.npcs) { if (!n.def.talk && !n.def.act) continue; const d = dist(p, n); if (d < bd) { bd = d; best = { kind: 'npc', o: n }; } }
  for (const g of game.scene.def.portals) { if (!portalOn(g, game.state.flags)) continue; const d = Math.hypot(p.x - g.x, p.y - g.y); if (d < g.r) best = { kind: 'portal', o: g }; }
  return best;
}

function talk(n) {
  const st = game.state;
  n.dir = (game.player.x < n.x ? 2 : 6);
  if (st.online && KIN.__olTalk && KIN.__olTalk(n)) return;
  if (n.def.talk) { startDialog(DIALOGUE[n.def.talk]); return; }
}

KIN.__noiVoi = n => { if (game.mode === 'play' && !ui.dialog && !ui.panel && game.player && !game.player.dead) talk(n); };   // bấm chuột vào người dân (olchuot.js)

function usePortal(g) {
  const st = game.state; if (st.online && KIN.__olPortal) { const r = KIN.__olPortal(g); if (r === false) return; if (r && r.to) g = r; KIN.__olQuaCong = performance.now(); }
  bus.emit('sfx', 'door'); loadScene(g.to, g.at || 'start');
}
game.returnHome = () => {};
// vào game từ một trạng thái đã lưu: dựng cảnh rồi nối lại cốt truyện đang dở
function startFrom(st) {
  if (!st || !st.online) return;
  if (!NOT.xong) { if (ui.olLoading) return; ui.olLoading = true; NOT.p.then(() => { ui.olLoading = false; startFrom(st); }); return; }
  if (st.online) { const H = HEROES[st.hero || 'tadiem'] || HEROES.tadiem, P = needAtlases([H.walk, H.fight]);
    if (P) { if (ui.olLoading) return; ui.olLoading = true; P.then(() => { ui.olLoading = false; startFrom(st); }, () => { ui.olLoading = false; startFrom(st); }); return; } }
  mocLuu((st.ol.gs || 0) * 1000); game.state = st; ui.saves = null; ui.dialog = null; ui.panel = null; ui.map = false; ui.skipping = false;
  game.cutscene = false; game.camFocus = null; game.showEnd = false; game.hudT = 9;
  game.noAttack = false; game.basicOnly = false; game.duel = null; game.crowd = null;
  loadScene(st.scene, st.spawn); game.mode = 'play';
  toast('Vào game. Tiến trình tự lưu.', false); taiLucRanh();
}
// về trang chủ: tiến trình hiện tại được lưu tự động trước khi rời
game.goHome = () => {
  closeCodeBox(); if (game._kiep) { kiepRelease(game); game._kiep = null; }
  if (game.state) save(game.state);
  ui.dialog = null; ui.panel = null; ui.map = false; ui.saves = null; ui.skipping = false;
  game.cutscene = false; game.enemies = []; game.allies = [];
  game.noAttack = false; game.basicOnly = false; game.duel = null;
  game.mode = 'title';
};
KIN.__olAccMenu = () => showAccMenu(() => { game.goHome(); useAcc(''); });
KIN.__olLuuNgay = () => { if (game.state && game.state.online) save(game.state); };   // olacc.js gọi trước khi chép nhân vật sang tài khoản Google

// ---------- vòng lặp ----------
KIN.__tldUpdate = dt => update(dt);   // chạy nhanh khi kiểm thử
function update(dt) {
  ui.toasts.forEach(t => t.t += dt);
  // bỏ qua đoạn hội thoại: tua nhanh cả đoạn cắt cảnh cho đến khi người chơi điều khiển lại
  ui.skipping = false;
  if (input.hit('n') && !(game.state && game.state.online && game.mode === 'play')) toggleMute();
  if (ui.keys) { if (input.hit('escape') && !input.capture) ui.keys = null; return; }
  if (game.mode !== 'play') return;
  const OL = !!(game.state && game.state.online);
  game.hudT = (game.hudT ?? 9) + dt;
  // đang chiến đấu: có kẻ địch còn sống gần bên → hào quang luôn bật
  if (game.player) { const p = game.player; p.inCombat = !!game.spectate || game.enemies.some(e => !e.dead && Math.hypot(e.x - p.x, e.y - p.y) < 900 && (!e.d.boss || e.group === 'ol')); KIN.__tldCombat = p.inCombat; }
  updateFx(dt);
  // phóng to / thu nhỏ
  const zk = (input.hit('=') || input.hit('+')) ? 1.1 : input.hit('-') ? 1 / 1.1 : 0;
  if (zk) setZoomMul(game.zoomMul * zk);
  if (input.hit('0')) setZoomMul(1);
  if (game.cutscene) {
    if (ui.dialog) updateDialog(dt);
    for (const n of game.npcs) n.update(dt, game);
    game.player.update(dt, game);
    game.scene.follow(game.camFocus || game.player, dt);
    return;
  }
  if (ui.dialog) { updateDialog(dt); return; }
  { const menuOpen = !!ui.menu; if (menuOpen && input.hit('escape')) ui.menu = null;
    if (menuOpen || olKeys(game)) { const autoJ = !!KIN.__olAutoJ; input.pressed.clear(); if (autoJ) input.pressed.add('j'); input.mouse.clicked = false; input.mouse.rclicked = false; } }

  const p = game.player;
  p.update(dt, game);
  if (!game._kiep) for (const e of game.enemies) e.update(dt, game);   // độ kiếp: yêu thú khiếp sợ thiên uy, đứng im
  game.dt = dt;
  if (!game._kiep) for (const a of game.allies) a.update(dt, game);
  for (const n of game.npcs) n.update(dt, game);
  game.projectiles = game.projectiles.filter(pr => pr.update(dt, game.enemies));
  game.eproj = (game.eproj || []).filter(b => b.update(dt, [game.player, ...game.allies]));
  game.enemies = game.enemies.filter(e => !e.dead || e.deadT < 2.5);
  updateOnline(game, dt); netTick(game, dt); if (!game._kiep) olPetTick(game, dt); choTick(game, dt); levelTick(game, dt);
  game.spot = game._kiep || p.dead ? null : nearSpot();
  if (game.spot && input.hit('e')) useSpot(game.spot);
  game.near = game._kiep || p.dead ? null : nearestInteract();
  if (game.near && game.near.kind === 'npc' && input.hit('e')) talk(game.near.o);
  if (!game._kiep && !p.dead) { const pid = portalAt(p); if (game._arr > 0) { game._arr -= dt; const v = inVec(), q = game._arrV; if (q && (!v || (v[0] * q[0] + v[1] * q[1]) < 0.5 * Math.hypot(...v) * Math.hypot(...q))) game._arrV = null;   // đã nhả tay hoặc đổi hướng: bước vào cổng là có chủ ý
    if (!pid) { game.inPortal = null; game._arrPid = null; } else if (pid !== game.inPortal) game._arrPid = pid; if (game._arr <= 0 && game._arrPid && game._arrV) game.inPortal = game._arrPid; }
    const pg0 = pid && game.scene.def.portals.find(x => (x.id || x.to) === pid);
    if (pid && pid !== game.inPortal && game.state.autoFight && !game._olRoute && !KIN.__joy && !['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].some(k => input.down(k))) game.inPortal = pid;   // đang tự đánh thì đi ngang cổng không bị đưa sang bản đồ khác
    else if (pid && pid !== game.inPortal && !(game._arr > 0)) { game.inPortal = pid; usePortal(pg0); }
    else if (!pid) game.inPortal = null; }
  game.scene.follow(game._kiep && game.camFocus ? game.camFocus : game._nhin || game._xem || p, dt);

}

function setZoomMul(m) {
  game.zoomMul = Math.max(0.6, Math.min(1.6, m));
  if (game.scene) game.scene.setZoom((game.scene.def.zoom || 1) * game.zoomMul);
}
// lăn chuột: trong bảng Tab thì cuộn nội dung, ngoài bảng thì phóng to / thu nhỏ
// kéo để cuộn (chuột kéo thanh trượt/nội dung, ngón tay vuốt trên điện thoại) trong bảng có nội dung dài
{ let drag = null;
  const cpos = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  canvas.addEventListener('pointerdown', e => {
    if (!ui.panel || !ui._maxScroll || !ui._view) return; const [x, y] = cpos(e), v = ui._view;
    if (y < v[0] || y > v[1] || x < 180 || x > 1120) return;
    const onBar = x > 1070; if (onBar) { const th = v[1] - v[0]; ui.scroll = Math.max(0, Math.min(ui._maxScroll, (y - v[0]) / th * ui._maxScroll)); }
    drag = { y0: y, s0: ui.scroll || 0, bar: onBar, moved: false };
  });
  addEventListener('pointermove', e => {
    if (!drag) return; const [, y] = cpos(e), v = ui._view || [0, 1], dy = y - drag.y0;
    if (Math.abs(dy) > 6) drag.moved = true;
    ui.scroll = Math.max(0, Math.min(ui._maxScroll || 0, drag.bar ? drag.s0 + dy / (v[1] - v[0]) * (ui._maxScroll || 0) * 1 : drag.s0 - dy));
  });
  addEventListener('pointerup', () => { drag = null; }); addEventListener('pointercancel', () => { drag = null; });
}
canvas.addEventListener('wheel', e => { e.preventDefault(); if (game.mode !== 'play') return; if (ui.panel || ui.menu) { ui.scroll = Math.max(0, (ui.scroll || 0) + e.deltaY * 0.6); return; } setZoomMul(game.zoomMul * (e.deltaY < 0 ? 1.1 : 1 / 1.1)); }, { passive: false });

function drawGuide(ctx) {
  if (!ui.guide || game.cutscene || ui.dialog || ui.panel || !game.player) return;
  const t = KIN.__omGuide && KIN.__omGuide(game); if (!t) return;
  try { drawPathGuide(ctx, game, t); } catch (e) { if (!drawGuide.err) { drawGuide.err = 1; console.warn('guide', e); } }   // lối đi theo đường thật (guide.js) — chỉ hiển thị, không tự đi
}

function drawSpots(g) {
  const t = performance.now() / 1000;
  for (const s of game.scene.def.spots2 || []) {
    if (s.kind === 'tuong') continue;
    const near = Math.hypot(game.player.x - s.x, game.player.y - s.y);
    if (s.hidden && near > 260) continue;
    const a = s.hidden ? Math.max(0, 1 - near / 260) * 0.7 : 0.55;
    g.save(); g.globalCompositeOperation = 'lighter';
    const col = s.hidden ? '180,255,220' : '160,210,255';
    const gl = g.createRadialGradient(s.x, s.y - 10, 4, s.x, s.y - 10, 70); gl.addColorStop(0, `rgba(${col},${a * (0.6 + Math.sin(t * 3) * 0.3)})`); gl.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = gl; g.beginPath(); g.ellipse(s.x, s.y - 10, 70, 30, 0, 0, 7); g.fill();
    if (Math.random() < 0.12) particle(s.x + (Math.random() - 0.5) * 60, s.y - 10, { vx: 0, vy: -40, g: -10, life: 0.8, size: 3, col: col.split(',').map(Number), shape: 'ember' });
    g.restore();
  }
}
// lỗi vẽ không bao giờ được làm đen màn: gỡ trạng thái canvas dở dang (giữ nguyên phần đã vẽ), đóng phần lỗi và báo ra
function unwind(d = 0) { while (ctx._lop > d) ctx.restore(); ctx.beginPath(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.shadowBlur = 0; }
const ERRAT = {};
function guard(tag, fn, onErr) {
  const n = ui.buttons.length, d = ctx._lop;
  try { ctx.save(); fn(); ctx.restore(); }
  catch (e) { console.error(tag, e); unwind(d); ui.buttons.length = n; if (onErr) onErr();
    const now = performance.now(); if (!(now - ERRAT[tag] < 6000)) { ERRAT[tag] = now; toast(`Lỗi hiển thị ${tag}: ${String((e && e.message) || e).slice(0, 80)}`, false); } }
}
function render() {
  ui.buttons = [];
  if (game.mode === 'loading') return;
  if (game.mode === 'title') {
    if (ui.olLoading) { drawLoading(NOT.xong ? 0.96 + 0.03 * Math.sin(performance.now() / 500) : NOT.d / Math.max(1, NOT.n) * 0.95); return; }
    if (ui.olCreate) { drawOlCreate(ctx, game, (cls, nm) => { const s = newOlState(cls); if (nm) s.ol.nm = nm; if (ui.olCreate.slot != null) olUseChar(ui.olCreate.slot); ui.olCreate = null; ui.olChars = null; save(s); startFrom(s); }, () => { ui.olCreate = null; }); return; }
    if (ui.olSv) { drawSv(ctx, { onVao: () => { ui.olSv = null; ui.olChars = {}; }, onBack: () => { ui.olSv = null; } }); return; }
    if (ui.olChars) { drawOlChars(ctx, game, ui.olChars.list || (ui.olChars.list = olListChars()), { acc: curAcc(),
      onPlay: i => { const s = loadOnline(i); if (!s) return; olUseChar(i); ui.olChars = null; startFrom(s); }, onCreate: i => { ui.olCreate = { slot: i }; },
      onDelete: i => { olDeleteChar(i); ui.olChars.list = null; }, onRename: (i, v) => { const s = loadOnline(i); if (!s) return; olUseChar(i); s.ol.nm = v; save(s); ui.olChars.list = null; }, onBack: () => { ui.olChars = null; }, sv: svTen(svNow()), onSv: () => { ui.olChars = null; ui.olSv = 1; } }); return; }
    // BẢN ONLINE: bản đồ khởi đầu mới, tiến trình riêng
    const ol = loadOnline(), chonSv = () => { ui.olSv = 1; };
    const acc = curAcc();
    const login = () => {
      if (acc) { const vao = () => ggCho().then(chonSv); return moiLen(acc, vao) || vao(); } return showAcc(chonSv, chonSv, () => {}); };   // tài khoản cũ chỉ nằm trong máy: mời đưa lên máy chủ trước   // tài khoản Google: chờ so bản lưu với máy chủ xong đã
    const accMenu = () => showAcc(chonSv, () => { useAcc(''); chonSv(); }, () => {});
    drawTitle(ctx, false, null, null, null, null, [
        [acc ? `Vào game · ${acc}` : 'Đăng nhập · Đăng ký', login, true],
        ...(ol ? [[`Chơi tiếp · cấp ${ol.ol.lv} · ${svNow().n}`, () => { if (ui.olCho) return; ui.olCho = 1; ggCho().then(() => { ui.olCho = 0; startFrom(loadOnline()); }, () => { ui.olCho = 0; }); }]] : []),   // chờ so bản lưu với máy chủ xong rồi mới vào, như nút Vào game
        [acc ? 'Đổi tài khoản' : 'Tài khoản', accMenu],
        ['Cài phím', () => { ui.keys = {}; }]]); drawTiengHang(ctx); amManDau(ctx);
    if (ui.keys) drawKeys(ctx, game);
    return;
  }
  ctx.save();
  // rung màn hình: biên độ nhỏ, dao động mượt (không giật ngẫu nhiên từng khung)
  if (fx.shake > 0) { const a = Math.min(fx.shake, 14) * 0.28, t = performance.now() / 1000; ctx.translate(Math.sin(t * 41) * a, Math.cos(t * 33) * a * 0.6); }
  const actors = [...game.npcs, ...game.enemies, ...game.allies, ...game.extras, ...olPetActors(), ...netActors(game), ...(KIN.__olSteleActors ? KIN.__olSteleActors(game) : []), ...(KIN.__olLootActors ? KIN.__olLootActors() : []), ...KIN.__olBotActors(), ...KIN.__olInstActors(), ...KIN.__olLmActors(), ...HX.act.flatMap(f => f(game)), ...HX_TOP, game.player], S = game.scene;
  if (game._kiep && game._kiep.still && kiepHides(game)) ctx.drawImage(game._kiep.still, 0, 0);   // tranh thủy mặc đã mở hết: nền đứng yên, khỏi vẽ lại cả bản đồ
  else S.draw(ctx, game._kiep ? (kiepHides(game) ? [] : [game.player]) : actors, (g) => {   // độ kiếp: không NPC, quái đứng xem
    if (KIN.__olGround) KIN.__olGround(g);
    if (KIN.__olVlGround) KIN.__olVlGround(g);
    if (KIN.__olBuocGround) KIN.__olBuocGround(g);
    if (KIN.__olInstGround) KIN.__olInstGround(g);
    if (KIN.__olLmGround) KIN.__olLmGround(g);
    if (game.state && game.state.online) for (const f of HX.ground) veAn(g, () => f(g, game), 'mặt đất');
    if (KIN.__olBossGround) KIN.__olBossGround(g);
    if (game.state && game.state.online) { drawOmGround(g, game); }
    drawSpots(g);
    if (game._kiep) guard('độ kiếp', () => drawKiepGround(g, game), () => kiepAbort(game));
    // dưới chân: cổng xuyên giới
    for (const pt of game.scene.indoor ? [] : game.scene.def.portals) {
      const t = performance.now() / 1000;
      if (pt.cong) continue;   // cổng dịch chuyển đứng ở các thành: olcong.js tự vẽ
      if (pt.tele && KIN.__olTeleDraw) { KIN.__olTeleDraw(g, pt, t); continue; }   // trận truyền tống: vòng thái cực xoay
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) {
        const k = (t * 0.5 + i / 3) % 1;
        g.strokeStyle = `rgba(190,140,255,${0.5 * (1 - k)})`; g.lineWidth = 3;
        g.beginPath(); g.ellipse(pt.x, pt.y - 40, 40 + k * 70, (40 + k * 70) * 0.45, 0, 0, Math.PI * 2); g.stroke();
      }
      g.restore();
    }
  }, (g) => {
    for (const pr of game.projectiles) veAn(g, () => pr.draw(g), 'đòn bay');
    for (const b of game.eproj || []) veAn(g, () => b.draw(g), 'đòn quái');
    drawFx(g, game.scene.def.depth ? y => game.scene.scaleAt(y) : null);
    if (KIN.__olTop) KIN.__olTop(g);
    const onl = game.state && game.state.online; for (const pt of game.scene.indoor ? [] : game.scene.def.portals) { if (pt.cong) continue; g.save(); g.globalAlpha = onl ? 0.3 : pt.tele ? 0.3 : 0.55; g.globalCompositeOperation = 'lighter'; const im = assets.img.vfx_15; g.drawImage(im, pt.x - im.width * 0.4, pt.y - (onl ? im.height * 0.86 : 330), im.width * 0.8, im.height * 0.9); g.restore(); }
  }, game.player);
  ctx.restore();
  if (!game._kiep) for (const n of game.npcs) {
    drawLabel(ctx, game, n.x, n.y - 118 * game.scene.scaleAt(n.y), n.label, '#f3e9d2');
  }
  // nhãn cảnh giới trên đầu kẻ địch: đỏ = cao hơn ta, vàng = ngang, xám = thấp hơn
  if (!game._kiep) for (const e of game.enemies) {
    if (e.dead || e.realmL == null || e.isHero) continue;   // người: tên đã nằm trên thanh máu
    { const V = gfx.view0; if (V && (e.x < V[0] - 120 || e.x > V[2] + 120 || e.y < V[1] - 20 || e.y > V[3] + 260)) continue; }
    if (e.olName) { const d = e.olLv - ((game.state.ol && game.state.ol.lv) || 1), th = e.atlas && e.atlas.topH ? e.atlas.topH() : null, hy = e.y - ((th ? th * (e.scale || 0.85) + 12 : 132 * e.scale)) * game.scene.scaleAt(e.y);
      drawLabel(ctx, game, e.x, hy, e.olName, d >= 5 ? '#ff7a7a' : d >= 1 ? '#ffd08a' : d > -5 ? '#f3e9d2' : '#9a9a9a'); continue; }
  }
  if (game.mode === 'play' && !game._kiep && !game._inst) drawOmMarks(ctx, game);
  if (game.near && !ui.dialog && !game.cutscene && game.mode === 'play' && !ui.panel && !game._kiep) {
    const o = game.near.o;
    drawPrompt(ctx, game, o.x, o.y - (game.near.kind === 'npc' ? 150 * game.scene.scaleAt(o.y) : game.scene.indoor ? 60 : 120), game.near.kind === 'npc' ? `Nói chuyện · ${o.label}` : '⇧ ' + o.label, game.near.kind === 'npc' ? 'E' : null);
  }
  if (game.spot && !ui.dialog && !game.cutscene && game.mode === 'play' && !ui.panel && !game._kiep) {
    const s = game.spot; drawPrompt(ctx, game, s.x, s.y - (s.kind === 'tuong' ? -8 : 110), s.kind === 'hai' ? haiLabel(game.state.ol, s) : s.kind === 'tuong' ? tuongLabel(game.state.ol) : s.label, 'E');
  }
  if (gfx.anim) drawWeather(ctx, W, H);
  if (game.mode === 'play' && !game._kiep && !game._inst && !game._dg) drawGuide(ctx);
  if (game.mode === 'play' && !game.cutscene && !ui.panel && !game._kiep) { guard('giao diện', () => { if (!game._xem) ghimTap(game); for (const f of HX.lab) f(ctx, game); drawOwnTitle(ctx, game); drawBotLabels(ctx, game); drawNetLabels(ctx, game); drawOnlineHud(ctx, game); drawChat(ctx, game); }); guard('thăng cấp', () => drawLevelFx(ctx, game, 1 / 60)); }
  if (ui.panel === 'olchar' || ui.panel === 'olgear') { ui.bagTab = ui.panel === 'olchar' ? 'attr' : 'bag'; ui.panel = 'olbag'; }
  if (ui.panel) guard('bảng', () => { if (ui.panel === 'olbag') drawBagPanel(ctx, game); else if (ui.panel === 'olchar') drawOlChar(ctx, game); else if (ui.panel === 'olskill') drawOlSkill(ctx, game); else if (ui.panel === 'olmain') drawOmLog(ctx, game); else if (ui.panel === 'olshop') drawOlShop(ctx, game); else if (ui.panel === 'olgem') drawGemPanel(ctx, game); else if (ui.panel === 'oldg') drawDgPanel(ctx, game); else if (ui.panel === 'olgift') drawGiftPanel(ctx, game); else if (ui.panel === 'olgear') drawOgPanel(ctx, game); else if (ui.panel === 'olquest') drawOqPanel(ctx, game); else if (ui.panel === 'olparty' || ui.panel === 'olban') drawBanPanel(ctx, game); else if (ui.panel === 'olclan') drawBangPanel(ctx, game); else if (ui.panel === 'olpet') drawOlPetPanel(ctx, game); else if (ui.panel === 'oltitle') drawTitlePanel(ctx, game); else if (ui.panel === 'olvital') drawVitalPanel(ctx, game); else if (ui.panel === 'ollevel') drawLevelPanel(ctx, game); else if (OLC[ui.panel]) OLC[ui.panel](ctx, game); }, () => { ui.panel = null; });
  if (ui.menu) drawMenu(ctx, game);
  drawDialog(ctx);
  if (ui.keys) drawKeys(ctx, game);
  if (game._kiep && game.mode === 'play') guard('độ kiếp', () => drawKiep(ctx, game), () => kiepAbort(game));
  // bản Online không vẽ HUD truyện nên phải tự vẽ thông báo (nằm trên cả các bảng)
  // khi đang mở bảng thì thông báo nằm sát đáy để không che nút trên đầu bảng
  if (!game._kiep) guard('tin server', () => { if (ui.panel) { if (ui.the) drawThe(ctx, game); else if (ui.phuX) drawPhuTong(ctx, game); } else ui.the = ui.phuX = null; if (ui.panel && game.mode === 'play') drawMoi(ctx, 30); hdTick(game); drawHd(ctx, game); drawNews(ctx, game); drawAsk(ctx, game); });
  if (!game._kiep) guard('thông báo', () => { if (ui.panel) drawToasts(ctx, 4, 0, 1); else { drawToasts(ctx, ((game._bossHud || 0) > performance.now() - 250 ? 70 : 0) + (newsOn() ? 128 : 96)); drawNotes(ctx); } });   // có thanh máu boss, dải tin chạy thì lùi xuống dưới
}

let last = performance.now();
// Bản Online: ẩn ứng dụng / chuyển tab thì thế giới vẫn chạy tối đa 5 phút (đồng hồ phụ chạy trong Worker);
// điện thoại đóng băng hẳn trang thì khi quay lại tính bù quãng đã lỡ (cũng tối đa 5 phút), chia nhỏ theo từng khung để không đứng hình.
const HID_MAX = 300, HID = { from: 0, used: 0, owe: 0, all: 0 };
const olLive = () => game.mode === 'play' && game.state && game.state.online && game.scene && !game.scene.loading;
function catchUp(sec, budget) {
  const n = Math.min(6000, Math.ceil(sec / 0.05)), dt = Math.min(0.05, sec / n), t0 = performance.now(); let done = 0;
  KIN.__silent = true;
  try { for (let i = 0; i < n && olLive(); i++) { try { chuotTick(game, dt); olAuto(game, dt); } catch (e) { console.error('olauto', e); } update(dt); input.endFrame(); KIN.__autoMove = null; done += dt; if (budget && performance.now() - t0 > budget) break; } }
  finally { KIN.__silent = false; }
  return done;
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { HID.from = performance.now(); HID.used = 0; if (game.state && game.state.online) { try { save(game.state); } catch (e) {} } } });
try {
  const tick = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),100)'], { type: 'text/javascript' })));
  tick.onmessage = () => { if (!document.hidden || !olLive()) return; const now = performance.now(), gap = Math.min((now - last) / 1000, HID_MAX - HID.used); last = now; if (gap > 0.01) { HID.used += gap; catchUp(Math.min(60, gap)); } };
} catch (e) { console.warn('bg tick', e); }
function drawCatch(ctx) { const k = 1 - HID.owe / Math.max(1, HID.all), w = 420, x = W / 2 - w / 2, y = 96; ctx.save(); ctx.fillStyle = 'rgba(14,9,6,0.86)'; ctx.beginPath(); ctx.roundRect(x, y, w, 46, 10); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x + 16, y + 30, w - 32, 7); ctx.fillStyle = '#e6c36a'; ctx.fillRect(x + 16, y + 30, (w - 32) * k, 7); ctx.fillStyle = '#ffe9b0'; ctx.font = `bold 14px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('Đang tính bù thời gian treo máy…', W / 2, y + 21); ctx.restore(); }
function frame(now) {
  gfx.fno = (gfx.fno || 0) + 1;
  requestAnimationFrame(frame);   // đặt trước: một lỗi vẽ/cập nhật không bao giờ được làm treo cả game
  if (olLive() && now - last > 500) { const gap = Math.min((now - last) / 1000, Math.max(0, HID_MAX - HID.used)); HID.used = 0; last = now - 16; if (gap < 4) catchUp(gap, 400); else { HID.owe = Math.min(HID_MAX, HID.owe + gap); HID.all = HID.owe; } }
  if (HID.owe > 0 && olLive() && !loadActive()) { HID.owe -= Math.max(0.05, catchUp(HID.owe, 22)); if (HID.owe <= 0.05) { HID.owe = 0; last = now - 16; } }
  if (last && game.mode === 'play' && !document.hidden) gfx.sample(Math.min(80, now - last));
  if (last && game.mode === 'play' && !document.hidden && !loadActive() && !(game.scene && game.scene.loading) && now - last < 200) gfx.ssTick(canvas, ctx, now - last);   // độ nét khung vẽ tự chỉnh theo sức máy
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  try { render(); }  // vẽ trước để nút bấm trong khung này nhận click
  catch (e) { console.error('render', e); unwind(); }
  if (loadActive()) {   // đang sang bản đồ: che màn, chưa cho bấm và chưa cho quái đánh
    if (game.mode === 'play') { drawMapLoad(ctx, !!(game.scene && (game.scene.loading || game.scene.waitArt))); if (loadActive()) { ui.buttons.length = 0; input.endFrame(); return; } } else endLoad();
  } else if (game.mode === 'play' && game.scene && game.scene.loading) { ctx.save(); ctx.fillStyle = 'rgba(8,6,4,0.72)'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#ffe7a8'; ctx.font = `bold 22px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('Đang tải bản đồ…', W / 2, H / 2); ctx.restore(); }
  if (HID.owe > 0) drawCatch(ctx);
  if (game.state && game.state.online) chuotHinh(game, canvas); handleClicks();
  if (game.state && game.state.online) { try { chuotTick(game, dt); } catch (e) { console.error('chuot', e); } try { olAuto(game, dt); } catch (e) { console.error('olauto', e); } }
  try { update(dt); } catch (e) { console.error('update', e); }
  input.endFrame();
  KIN.__autoMove = null;
}
try { gfx.ssBoot(canvas, ctx); } catch (e) {}
try { if ('serviceWorker' in navigator && /github\.io$/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {}   // bộ đệm: lần sau vào gần như tức thì
boot().then(() => requestAnimationFrame(frame)).catch(err => {
  ctx.fillStyle = '#200'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#fff'; ctx.font = '18px sans-serif';
  ctx.fillText('Lỗi tải game: ' + err.message, 40, 60);
});

addEventListener('tld-save', () => { try { if (game.state) save(game.state); } catch (e) {} });
