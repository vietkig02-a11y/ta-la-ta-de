// Điều phối: tải tài nguyên, vòng lặp game, chuyển cảnh, nối các hệ thống qua trạng thái và sự kiện.
import { drawKhuPanel, drawKytranPanel, drawNapPanel, drawKhoPanel, drawTelePanel, drawNpcPanel, drawInspPanel } from './olcity.js?v=290176';
import { drawWorldPanel } from './olworld.js?v=290176';
import './olstele.js?v=290176';
import { drawBotLabels } from './olbot.js?v=290176';
import { drawActPanel, drawResPanel } from './olinst.js?v=290176';
import './olthan.js?v=290176';
import './olvl.js?v=290176';
import './oltt.js?v=290176';
import { drawQnPanel } from './olson.js?v=290176';
import './ollien.js?v=290176';
import './ollm.js?v=290176';
import { drawBxh } from './olbxh.js?v=290176';
import { drawKq } from './olwdiem.js?v=290176';
import { drawGhPanel } from './olgh.js?v=290176';
import { drawDenPanel } from './olnpcx.js?v=290176';
import { drawBcPanel } from './olbc.js?v=290176';
import { drawSdPanel } from './olsd.js?v=290176';
import { drawBangPanel } from './olbang.js?v=290176';
import { askKhu, khuMoi } from './olcity.js?v=290176';
import { drawLootPanel } from './olloot.js?v=290176';
import { drawSinhPanel } from './olsinh.js?v=290176';
import { drawQuayPanel } from './olquay.js?v=290176';
import { drawPhuPanel } from './olphu.js?v=290176';
import { drawPbPanel } from './olphapbao.js?v=290176';
import { drawSauPanel } from './olsau.js?v=290176';
import { drawNghePanel } from './olngui.js?v=290176';
import { drawNcPanel } from './olnc.js?v=290176';
import { haiNg, haiLabel } from './olng.js?v=290176';
import { drawHanhPanel } from './olhanh.js?v=290176';
import { drawPhaiPanel } from './olphai.js?v=290176';
import { HX } from './olx.js?v=290176';
import { hdTick, drawHd, drawHdBook } from './olhd.js?v=290176';
import { drawRuong } from './olruong.js?v=290176';
import './olma.js?v=290176';
import { drawThe, drawPhuTong } from './olthe.js?v=290176';
import { ghimTap } from './olghim.js?v=290176';
import { tanThuong, tuongLabel } from './oltuong.js?v=290176';
// lớp vẽ đè lên mọi vật trong bản đồ: khí ngũ hành, vòng ghim mục tiêu (HX.top)
const HX_TOP = [{ x: 0, y: 1e6 - 1, sortY: 1e6 - 1, noDepth: true, draw: g => { for (const f of HX.top) f(g, game); } }];
const OLC = { olsv: (c, g) => drawSvPanel(c, g), oltieng: (c, g) => drawTiengPanel(c, g), olsau: (c, g) => drawSauPanel(c, g), olbranch: (c, g) => drawBranchPanel(c, g), olforge: (c, g) => drawForge(c, g), olkhu: drawKhuPanel, olkytran: drawKytranPanel, olnap: drawNapPanel, olkho: drawKhoPanel, oltele: drawTelePanel, olworld: drawWorldPanel, olloot: drawLootPanel, olnpc: drawNpcPanel, olinsp: drawInspPanel, olbreak: drawBreakPanel, olact: (c, g) => drawActPanel(c, g), olres: (c, g) => drawResPanel(c, g), olthu: (c, g) => drawThuPanel(c, g), olcho: (c, g) => drawChoPanel(c, g), olsinh: (c, g) => drawSinhPanel(c, g), olquay: (c, g) => drawQuayPanel(c, g), olphu: (c, g) => drawPhuPanel(c, g), olpb: (c, g) => drawPbPanel(c, g), olnghe: (c, g) => drawNghePanel(c, g), olnc: (c, g) => drawNcPanel(c, g), olgh: (c, g) => drawGhPanel(c, g), olden: (c, g) => drawDenPanel(c, g), olbc: (c, g) => drawBcPanel(c, g), olsd: (c, g) => drawSdPanel(c, g), olqn: (c, g) => drawQnPanel(c, g), olkqt: (c, g) => drawKq(c, g), olbxh: (c, g) => drawBxh(c, g), olhanh: (c, g) => drawHanhPanel(c, g), olphai: (c, g) => drawPhaiPanel(c, g), olruong: (c, g) => drawRuong(c, g), olhd: (c, g) => drawHdBook(c, g), oltu: (c, g) => drawTu(c, g), olgd: (c, g) => drawGd(c, g), olyen: (c, g) => drawYen(c, g), olbuon: (c, g) => drawBuon(c, g), olbuonm: (c, g) => drawMuaNgoc(c, g) };
import { initSect } from './sect.js?v=290176';
import { W, H, assets, input, bus, dist, gfx, isBmp, LINK } from './core.js?v=290176';
import { Atlas } from './sprites.js?v=290176';
import { Scene } from './world.js?v=290176';
import { Player, Enemy, NPC, Ally, setAtlases, atlases } from './entities.js?v=290176';
import { loadUserImages, beginLoad, loadActive, endLoad, drawMapLoad, drawBootLoad } from './loadscr.js?v=290176';
import { fx, updateFx, drawFx, addFx, addText, pfx, clearLoops, DIFF, DIFF_NAME, setDiff, particle, drawWeather, setBaseWeather, SIG, STATUS, makeRedArts } from './combat.js?v=290176';
import { OL_MAPS, olBase, phuNgocSet } from './oldata.js?v=290176';
import { ENEMIES, CHARACTERS, HERO_CLS, DIALOGUE, SKILLS, SCENES, NPC_SPOTS, fmtPts, NPC_ATLASES, SIDE_MAX, sideCost, storyReserve, realmName, rankName, SIDE, ITEMS, QUIZ, MINIMAPS } from './data.js?v=290176';
import { toggleMute } from './sfx.js?v=290176';
import { initTouch } from './touch.js?v=290176';
import { cine, initStory, updateStory, skipChapters, earlyChapter, chapterNow, stopStory, drawCine, drawOverlay, prologue, soulMeetsBody, fallAndSystem, setupRoom, goOut, meetSisters, tuDuong, tuDuongInside, chapter4, storyAct, hallCh5, hallCh7, chapter7Night, chapter7Forest, phanUyFinale, resumeStory, tongchuRoom, phongCh12, diepRoom, vandaiCh13, vandaiCh14, vandaiCh15, updateDuel, gateCh16, updateTraining, drawTraining } from './story.js?v=290176';
import { newState, setFlag, save, load, clearSave, currentQuest, listSlots, saveSlot, loadOnline, newOnlineState, olUseChar, olListChars, olDeleteChar } from './quest.js?v=290176';
import { startArena, updateArena, drawArenaHud, leaveArena, drawEqIcon } from './arena.js?v=290176';
import { updateBC, drawBCHud, bcPortal, leaveBC } from './bicanh.js?v=290176';
import { updateDao, drawDaoWorld, drawDaoHud, daoDrop } from './dao.js?v=290176';
import { updatePets, petActors, drawPetHud } from './pets.js?v=290176';
import { initChieu, updateChieu, chieuActors } from './chieu.js?v=290176';
import { daoLv } from './data.js?v=290176';
import { makeEquip, rollQuality, rollTier, eqName, EQ_Q } from './data.js?v=290176';
import { ui, toggleQuestBar, openPanel, drawHUD, drawPrompt, drawLabel, startDialog, updateDialog, drawDialog, drawPanel, drawMap, drawTitle, handleClicks, toast, button, FONT, drawSaves, drawKeys, note, drawQuiz, drawMenu, drawDan, drawToasts, drawNotes } from './ui.js?v=290176';
import { updateGear, drawAdminHud } from './gear.js?v=290176';   // nạp sau dao.js: nối tiếp móc sát thương
import { updatePvp, drawPvpHud, leavePvp, fxRec } from './pvp.js?v=290176';
import { tickThanThong } from './thanthong.js?v=290176';
import { applyHero, updateHero, heroActors, HEROES, HERO_IDS } from './hero.js?v=290176';
import { updateWorldBoss, wbActors, drawWorldBossTag } from './worldboss.js?v=290176';
import { updateBienThan, btActor, drawBtBtn } from './bienthan.js?v=290176';
import { updateAuto, drawAutoBtns } from './auto.js?v=290176';
import { showAcc, curAcc, useAcc, showAccMenu } from './olacc.js?v=290176';
import { netTick, netActors, drawNetLabels } from './olnet.js?v=290176';
import { drawChat, drawBanPanel } from './olban.js?v=290176';
import './oldoi.js?v=290176';
import { drawTu } from './oltudo.js?v=290176';
import { drawGd } from './olgd.js?v=290176';
import { drawYen } from './olyen.js?v=290176';
import { drawBuon, drawMuaNgoc } from './olbuon.js?v=290176';
import './oltinh.js?v=290176';
import { drawVitalPanel } from './olvital.js?v=290176';
import { drawNews, drawAsk, newsOn } from './olbao.js?v=290176';
import { drawBagPanel } from './olbag.js?v=290176';
import { drawLevelPanel, drawLevelFx, levelTick } from './ollevel.js?v=290176';
import { drawBreakPanel, drawKiep, closeCodeBox, kiepAbort } from './olbreak.js?v=290176';
import { drawKiepGround, kiepRelease, kiepHides } from './olkiep.js?v=290176';
import { olPetTick, petActors as olPetActors, drawPetPanel as drawOlPetPanel, drawTitlePanel, drawOwnTitle } from './olpet.js?v=290176';
import { updateOnline, drawOnlineHud, olKeys, olAuto, drawOlChar, drawOlShop, newOlState } from './online.js?v=290176';
import { drawOlCreate, drawOlChars } from './olsanh.js?v=290176';
import { drawSv, drawSvPanel, svNow, svTen } from './olsv.js?v=290176';
import { drawTiengHang, drawTiengPanel } from './oltieng.js?v=290176';
import { askOpen } from './olnhap.js?v=290176';
import { drawOlSkill } from './olkynang.js?v=290176';
import { drawThuPanel } from './olthu.js?v=290176';
import './olquanh.js?v=290176';
import './olcung.js?v=290176';
import { drawChoPanel, choTick } from './olcho.js?v=290176';
import { drawOmLog, drawOmMarks, drawOmGround } from './olmain.js?v=290176';
import { drawDgPanel, drawGiftPanel } from './olextra.js?v=290176';
import { drawGemPanel } from './olkham.js?v=290176';
import { drawOgPanel } from './olgear.js?v=290176';
import { drawPathGuide } from './guide.js?v=290176';
import { drawForge } from './olforge.js?v=290176';
import { drawBranchPanel, branchTick } from './olbranch.js?v=290176';
import './olpxmap.js?v=290176';
import './olreview.js?v=290176';
import { drawOqPanel } from './olquest.js?v=290176';
import { napTieng } from './olngu.js?v=290176';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
input.init(canvas); initTouch(canvas);

const game = { mode: 'loading', state: null, scene: null, player: null, enemies: [], npcs: [], allies: [], projectiles: [], extras: [], zoomMul: 1, cutscene: false };
globalThis.__tldGame = game;
window.__game = game; window.__ui = ui; globalThis.__pfx = pfx;
game.loadScene = (...a) => loadScene(...a);
// đổi nhân vật điều khiển giữa chừng (Cài đặt): không cần chơi lại, giữ nguyên cảnh và mạch truyện
game.swapHero = id => {
  const st = game.state, p = game.player; if (!p || !HEROES[id]) return;
  st.hero = id; save(st);
  if (p.hero && game.heroBody) p.atlas = game.heroBody;
  p.hero = null; p.heroId = null; p.fightAtlas = null; p.heroPose = null;
  { const k = p.maxHp ? p.hp / p.maxHp : 1, q = p.maxQi ? p.qi / p.maxQi : 1; p.applySoul(!!game.scene.def.soul); p.hp = Math.round(p.maxHp * k); p.qi = Math.round(p.maxQi * q); }   // chỉ số theo hệ tu mới
  applyHero(game);
  toast('Đổi nhân vật điều khiển: ' + HEROES[id].name, false);
};
const mapNpc = n => { const q = (NPC_SPOTS[game.scene.id] || {})[n.id]; return new NPC({ ...n, ...(q ? { x: q[0], y: q[1] } : {}), map: true, dir: 0 }); };
game.refreshNpcs = () => {
  const st = game.state, def = game.scene.def, has = f => !f || st.flags[f];
  game.npcs = def.npcs.filter(n => has(n.when) && !(n.until && st.flags[n.until])).map(mapNpc);
  for (const n of game.npcs) if (n.def.key && st.recruited[n.def.key]) n.down = false;
};

// hướng đang bấm đi (cần ảo hoặc phím), không bấm thì null
const inVec = () => { const j = globalThis.__joy; if (j && (j[0] || j[1])) return [j[0], j[1]]; const k = (a, b) => input.down(a) || input.down(b) ? 1 : 0, x = k('d', 'arrowright') - k('a', 'arrowleft'), y = k('s', 'arrowdown') - k('w', 'arrowup'); return x || y ? [x, y] : null; };
// ---------- tải ----------
const OL_ONLY = !!window.__OL_ONLY;
// trang Online: ảnh to chỉ bản cốt truyện dùng (tải nếu lỡ cần tới)
const OL_SKIP = /^(tdcombo2?|tdatk8|fx_fist(_b)?|city_sky|vs_dailo|vs_congthanh|tp_cong_\d+|(vd|hd|olt|qhl|tc|tk|cm_nguc|cm_rung)_bg|px_ol_(hd|hs|rt_vd|um|vs|vy)_ground|px_ol_vanyeu_pg|pfx\/pfx_(dexp|portal(_open)?|campfire|rock|pt_nks_b)|gr_dongco|eq_icons|ol_eq_icons2|olb_vong|olc\/(eqv_icons|eqt_icons|worldmap|pfx~pfx_nks_kiemtran|hoagian|mt_dien|mounts|ol_thaptt|ui_equip|fx_nbc|fx_shield|ol_kiemlon|ui_a_0|ui_b_0|ui_panel2))$/;
// model mới của 6 nhân vật chính: hm_* = đứng / đi, hf_* = đánh thường / thi triển
const OL_MODEL = { tadiem: 'hm_tadiem', duchongnhan: 'hm_duchongnhan', tantamtu: 'hm_tantamtu', nv_tadaouan: 'hm_tadaouan', nv_nguykhisuong: 'hm_nguykhisuong', covandao: 'hm_covandao', hf_tadiem: 'hf_tadiem', m_dhn1: 'hf_duchongnhan', tantamtu2: 'hf_tantamtu', cb_tadaouan: 'hf_tadaouan', cb_nguykhisuong: 'hf_nguykhisuong', m_cvd: 'hf_covandao' };
const OL_FACE = { tadiem: 'hp_tadiem', duchongnhan: 'hp_duchongnhan', covandao: 'hp_covandao', nguykhisuong: 'hp_nguykhisuong', tantamtu: 'hp_tantamtu' };   // chân dung vẽ mới
// tờ cỡ nửa của 6 nhân vật (hs_: đi, đứng · ha_: ra đòn) để vẽ người khác khi đông: 176 MB ảnh giải nén còn 40 MB
const OL_SMALL = ['tadiem', 'nguykhisuong', 'tantamtu', 'covandao', 'duchongnhan', 'tadaouan'].flatMap(c => ['hs_' + c, 'ha_' + c]);
const OL_LAZY_ATL = ['hf_tadiem', 'tantamtu', 'duchongnhan', 'nguyetnhu', 'dongmon_m', 'nudetu_cam', 'nudetu_lam', 'latieuvan', 'phanuy_vs', 'tadiem_vs', 'tathanhchu'];
// tải trước ảnh các nhân vật / quái sắp hiện ra, xong mới thay vào khung trống
function needAtlases(names) {
  const L = [...new Set(names)].filter(n => n && atlases[n] && atlases[n].lazyName);
  return L.length ? Promise.all(L.map(n => assets.lazy(n).then(im => { if (atlases[n].lazyName) atlases[n].setImg(im); }).catch(() => {}))) : null;
}
// sang bản đồ mới: trả bộ nhớ các tờ nhân vật, quái lâu không dùng (giữ trong hạn mức; tờ của bản đồ này và vừa dùng thì giữ)
function trimArt(types) {
  if (!OL_ONLY) return; const now = performance.now(); assets.bmCap = (gfx.touch ? 60 : 160) << 20; assets.trimBmp();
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
  initChieu();
  globalThis.__curChapter = () => { try { const c = chapterNow(); if (c != null) return c; const e = earlyChapter(); return e ? e - 1 : 16; } catch (er) { return 0; } };
  const VQ = '?v=' + (new URL(import.meta.url).searchParams.get('v') || '0');   // danh sách ảnh và khung hình đi kèm đúng phiên bản mã: khỏi lấy bản cũ trong bộ đệm rồi vẽ lệch khung
  if (OL_ONLY) await napTieng(VQ);   // bảng dịch của thứ tiếng đang chọn (tiếng Việt thì bỏ qua)
  const man = await (await fetch('assets/manifest.json' + VQ)).json();
  // mọi file json của atlas đã gộp vào meta.json (giảm số file)
  try { Object.assign(assets.json, await (await fetch('assets/meta.json' + VQ)).json()); } catch (e) {}
  // trang Online: 6 nhân vật chính dùng bộ model mới (vẽ lại nét cao, có hàng đứng thở); chỉ đổi đường dẫn ảnh và khung, tên model giữ nguyên nên mọi chỗ dùng đều nhận
  const alias = {}, U = n => { const q = alias[n] || n; return 'assets/' + q + (man.hash && man.hash[q] ? '?h=' + man.hash[q] : ''); };
  if (OL_ONLY) for (const [k, n] of Object.entries(OL_MODEL)) if (assets.json[n] && man.images.includes(n + '.webp')) { assets.json[k] = assets.json[n]; if (k !== n) { alias[k + '.webp'] = n + '.webp'; (assets.metaOf = assets.metaOf || {})[k] = n; } }
  if (OL_ONLY) for (const [c, n] of Object.entries(OL_FACE)) if (CHARACTERS[c] && man.images.includes(n + '.webp')) CHARACTERS[c].portrait = n;
  // GÓI LÕI ONLINE (packs/c_*, olc/*): chỉ các ảnh bản Online dùng; 8 trang ảnh của bản cốt truyện (20 MB tải, hơn 300 MB giải nén) để dành, gọi tới mới tải
  if (!OL_ONLY) { man.packs = man.packs.filter(pk => !pk.ol); man.images = man.images.filter(n => !n.startsWith('olc/')); }
  else if (man.packs.some(pk => pk.ol)) for (const pk of man.packs) if (/\/(q\d|x_ui2|x_px|x_veg|x_fx2)\./.test(pk.src)) pk.od = pk.story = true;
  const key = n => n.replace(/\.(webp|jpg)$/, '').replace(/^olc\//, '').replace('~', '/'); assets.bmpPages = OL_ONLY;
  man.images = man.images.filter(n => !/^(h[mfpcsa]_|ol_vk|ol_dhk|ol_hieu|ol_lieu|ol_tg|ol_ky|olu_|olr_|ol_eqc_|ol_eqd|ol_wpn_)/.test(n) || (OL_ONLY && !/^h[mfp]_/.test(n)) || (OL_ONLY && (n === 'hf_tadiem.webp' || n.startsWith('hp_'))));
  // TẢI NHẸ: ảnh nền bản đồ (to nhất) và bộ cầm binh khí chỉ tải khi cần / tải ngầm sau khi vào game
  { const FB = new Set(['gr_dongco']), LZ = new Set(); for (const d of Object.values(SCENES)) { if (d.groundFb) FB.add(d.groundFb); if (d.artFb) FB.add(d.artFb); }
    for (const d of Object.values(SCENES)) for (const k of [d.groundArt, d.art, d.groundArt0, d.art0]) if (k && !FB.has(k)) LZ.add(k);   // ảnh nền gốc (mm_…, …_ground) chỉ tải khi cần
    assets.lazyUrl = {}; assets.skUrl = {}; assets.noBmp = k => !OL_ONLY || LZ.has(k) || /^(load_bg|olg_|mm_)/.test(k);   // tranh nền bản đồ chỉ dán một lần lúc dựng cảnh: để trình duyệt tự dọn
    man.images = man.images.filter(n => { const k = n.replace(/\.(webp|jpg)$/, ''); if (/^pfx\/(pfx_x16_|m16_|s16_)/.test(k)) { assets.skUrl[k] = U(n); return false; } if (!LZ.has(k) && !k.startsWith('gfx_') && !k.startsWith('olg_') && !k.startsWith('load_bg') && !k.startsWith('idle/') && !/^(hc_|olu_|olr_|ol_eqc_|ol_eqd|ol_wpn_|ol_vk$|ol_dhk$|ol_hieu$|ol_lieu$|ol_tg$|ol_ky$)/.test(k)) return true; assets.lazyUrl[k] = U(n); return false; });
    // model NPC (không phải nhân vật điều khiển): tạo trước khung trống, ảnh tải sau
    // trang Online riêng (index.html): ảnh nhân vật / NPC / quái chỉ tải khi cần; trang cốt truyện (offline.html) tải như cũ
    const KEEP = new Set(OL_ONLY ? ['tadiem'] : ['tadiem', 'tantamtu', 'duchongnhan', 'nguyetnhu', 'tdcombo', 'tdcombo2', 'tdatk8', 'tadiem_vs', 'tadiem_cm', 'tadiem_tl', 'm_tadiem_ct', 'tadiem_vl', 'tadiem_vl_a', 'tadiem_qh', 'tantamtu2', 'm_dhn1', 'nv_tadaouan', 'cb_tadaouan', 'nv_nguykhisuong', 'cb_nguykhisuong', 'covandao', 'm_cvd']);
    assets.lazyAtl = new Set([...NPC_ATLASES, ...(OL_ONLY ? [...OL_LAZY_ATL, ...OL_SMALL] : [])].filter(n => !KEEP.has(n)));
    man.images = man.images.filter(n => { const k = n.replace(/\.(webp|jpg)$/, ''); if (!assets.lazyAtl.has(k)) return true; assets.lazyUrl[k] = U(n); return false; });
    for (const k of assets.lazyAtl) if (!assets.lazyUrl[k]) assets.lazyAtl.delete(k);
    assets.lazyPacks = (man.packs || []).filter(pk => /x_wa8_|x_pxo/.test(pk.src)).sort((a, b) => /x_pxo/.test(b.src) - /x_pxo/.test(a.src)); man.packs = (man.packs || []).filter(pk => !/x_wa8_|x_pxo/.test(pk.src));
    if (OL_ONLY) for (const pk of man.packs) if (/x_nks\./.test(pk.src)) pk.od = true;
    if (!OL_ONLY) man.images = man.images.filter(n => n !== 'pfx/pfx_nks_ult.webp');   // trang cốt truyện đã có ảnh này trong gói
    // trang Online: hiệu ứng nào có tệp riêng thì tải đúng tệp đó, khỏi giải mã cả trang 14–74 MB giữa trận
    if (OL_ONLY) { const own = new Set(man.images.filter(n => n.startsWith('pfx/') || n.startsWith('olc/') || n === 'nks_sword.webp').map(key)); for (const pk of man.packs) if (pk.ol) for (const k in pk.items) own.add(k); for (const pk of man.packs) if (pk.od) for (const k of Object.keys(pk.items)) if (own.has(k)) delete pk.items[k]; }
    assets.onDemand(man.packs.filter(pk => pk.od), OL_ONLY ? null : () => makeRedArts()); man.packs = man.packs.filter(pk => !pk.od);
    // hiệu ứng rời của bản cũ: tải khi dùng tới (giữ sẵn cổng, lửa trại, lên cấp, hào quang, đuôi chiêu)
    const odf = []; man.images = man.images.filter(n => { const k = n.replace(/\.(webp|jpg)$/, ''); if (!(OL_ONLY && OL_SKIP.test(k)) && (!/^pfx\/(pfx_|aura)/.test(k) || (OL_ONLY ? /portal$|campfire|tails|nks_(?!ult)|rock/ : /portal|campfire|dexp|tails|nks_|rock/).test(k))) return true; odf.push([key(n), U(n)]); return false; }); assets.onDemandFiles(odf); }
  // thanh kiếm và một tranh tải trước để màn chờ có hình ngay
  { const K = Object.keys(assets.lazyUrl).filter(k => k.startsWith('load_bg')), h = man.hash || {};
    const first = K.length ? assets.lazy(K[Math.random() * K.length | 0]).catch(() => {}) : null;
    await Promise.all([first, man.images.includes('load_sword.webp') ? assets.loadImage('load_sword', 'assets/load_sword.webp' + (h['load_sword.webp'] ? '?h=' + h['load_sword.webp'] : '')).catch(() => {}) : null]);
    man.images = man.images.filter(n => n !== 'load_sword.webp'); }
  loadUserImages();
  let done = 0;
  const packs = man.packs || [];
  // trang Online: chỉ chờ ảnh của các màn đầu (tiêu đề, server, chọn nhân vật) rồi mở luôn; phần còn lại tải tiếp ở nền, vào game mới cần đủ
  const DAU = n => !OL_ONLY || /^(title_bg|hm_tadiem|tadiem|olc\/logo_title)\./.test(n) || Object.values(OL_FACE).includes(n.replace(/\.webp$/, '')), DAUP = pk => !OL_ONLY || /x_uikit\.|c_ui\.|c_pt\./.test(pk.src);
  const taiAnh = n => assets.loadImage(key(n), U(n)).catch(e => console.warn(e.message)), taiGoi = (pk, i) => assets.loadImage('__pack' + i, 'assets/' + pk.src + (pk.h ? '?h=' + pk.h : ''), OL_ONLY).then(im => { delete assets.img['__pack' + i]; assets.slicePack(pk, im); }).catch(e => console.warn(e.message));
  const A1 = man.images.filter(DAU), A2 = man.images.filter(n => !DAU(n)), total = A1.length + packs.filter(DAUP).length + 17 + NPC_ATLASES.length;   // (atlas tải sau vẫn nạp json khung)
  const tick = () => { done++; drawLoading(done / total); };
  await Promise.all([
    ...A1.map(n => taiAnh(n).then(tick)),
    // ảnh nhỏ gộp trang: tải trang, từng ảnh chỉ cắt ra canvas ở lần dùng đầu (nhẹ bộ nhớ điện thoại)
    ...packs.map((pk, i) => DAUP(pk) ? taiGoi(pk, i).then(tick) : null),
    ...['tadiem', 'tantamtu', 'duchongnhan', 'nguyetnhu', 'tdcombo', 'tdcombo2', 'tdatk8', 'fx_fist', 'dongmon_m', 'nudetu_cam', 'nudetu_lam', 'latieuvan', 'phanuy_vs', 'tadiem_vs', 'tathanhchu', ...NPC_ATLASES].map(n => assets.json[n] ? tick() : assets.loadJSON(n, `assets/${n}.json`).catch(() => null).then(tick)),
    ...(OL_ONLY ? [(assets.json.kichban = { scenes: [] }, tick()), tick()] : [
      assets.loadJSON('kichban', 'assets/story/kich_ban.json').catch(e => console.warn(e)).then(tick),
      assets.loadJSON('cutscenes', 'assets/story/cutscenes.json').catch(e => console.warn(e)).then(tick)]),
  ]);
  setAtlases({
    tadiem: new Atlas(assets.img.tadiem, assets.json.tadiem),
    tantamtu: new Atlas(assets.img.tantamtu, assets.json.tantamtu),
    duchongnhan: new Atlas(assets.img.duchongnhan, assets.json.duchongnhan),
    nguyetnhu: new Atlas(assets.img.nguyetnhu, assets.json.nguyetnhu),
    ...Object.fromEntries(['dongmon_m', 'nudetu_cam', 'nudetu_lam', 'latieuvan', 'phanuy_vs', 'tadiem_vs', 'tathanhchu', ...NPC_ATLASES].filter(n => assets.img[n] && assets.json[n]).map(n => [n, new Atlas(assets.img[n], assets.json[n])])),
    ...Object.fromEntries([...(assets.lazyAtl || [])].filter(n => !assets.img[n] && assets.json[n]).map(n => { const ph = document.createElement('canvas'); ph.width = ph.height = 1; const A = new Atlas(ph, assets.json[n]); A.lazyName = n; return [n, A]; })),
  });
  assets.onLazy = (k, im) => { const A = atlases[k]; if (A && A.lazyName) A.setImg(im); };
  if (!/nobg/.test(location.search)) setTimeout(() => assets.bgLoad && assets.bgLoad(), 1500);
  if (OL_ONLY) { const pk = packs.find(q => /c_ui\./.test(q.src)); if (pk) setTimeout(() => assets.precut(pk), 600); }
  if (!OL_ONLY) makeRedArts(); else { NOT.n = A2.length + packs.filter(pk => !DAUP(pk)).length; const x1 = () => { NOT.d++; }; NOT.p = Promise.all([...packs.map((pk, i) => DAUP(pk) ? null : taiGoi(pk, i).then(x1)), ...A2.map(n => taiAnh(n).then(x1))]).then(() => { makeRedArts(); NOT.xong = true; }); }
  initStory(game, { loadScene }); window.__cine = cine; window.__story = { resumeStory };
  game.mode = 'title';
}
function drawLoading(k) { drawBootLoad(ctx, k); }
const NOT = { n: 0, d: 0, xong: !OL_ONLY, p: null };   // phần ảnh tải tiếp sau khi màn đầu đã hiện

// cổng mở khi đủ cờ: when (một cờ) và whenAny (một trong các cờ)
const portalOn = (g, f) => (g.to && f['hubgo_' + g.to]) || ((!g.when || !!f[g.when]) && (!g.whenAny || g.whenAny.some(k => f[k])));
globalThis.__portalOn = portalOn;
// ---------- cảnh ----------
globalThis.__tldLoadScene = (id, k) => loadScene(id, k);
function loadScene(id, spawnKey) {
  const st = game.state, prevId = game.scene && game.scene.id;
  if (((id === 'dau_truong' || /^(vg|cd)_/.test(id)) && !game.arena) || id === 'pvp_dau' || (/^bc_/.test(id) && !game.pocket)) { id = 'matinh'; spawnKey = 'start'; }   // không bao giờ hồi sinh/tải vào đấu trường
  if (id === 'ol_vanyeu') { id = 'ol_vanson'; spawnKey = 'start'; }   // bản đồ boss cũ đã bỏ: Yêu Đế nay đứng ở bản đồ săn quái
  if (st.online && st.ol) khuMoi(game, id);   // bản đồ mới: về khu 1
  st.scene = id; st.spawn = spawnKey; const old = game.scene;
  game.scene = new Scene(id); if (old && st.online && old.dispose) setTimeout(() => { if (game.scene !== old) old.dispose(); }, 1200);
  const def = game.scene.def;
  if (st.online && (prevId !== id || game.mode !== 'play' || game.scene.loading)) beginLoad(def.name || 'Đang sang bản đồ');   // màn tải tranh + thanh kiếm
  const sp = def.spawn[spawnKey] || def.spawn.start;
  // bản Online: khí huyết, chân khí, hồi chiêu, hộ thể và thuốc đang ngấm đi theo người sang bản đồ mới
  const carry = st.online && game.player && game.player.state === st && game.player.hp > 0 && !game.player.dead ? game.player : null;
  const keepHp = game.player && game.player.hp > 0 && !!game.player.soul === !!def.soul && game.player.world === def.world ? game.player.hp : null;
  // rời khỏi một thế giới khác: rương báu chưa nhặt ở thế giới đó mất luôn
  const prevW = game.player && game.player.world;
  if (prevW && ['vanson', 'canminh', 'quanhung'].includes(prevW) && def.world !== prevW) { st.lostWorlds = st.lostWorlds || {}; st.lostWorlds[prevW] = true; }
  game.player = new Player(sp[0], sp[1], st);
  game.player.world = def.world; game.player.soul = !!def.soul; game.player.applySoul(!!def.soul);
  // ở Vân Sơn Tạ Diệm mang thân thể công tử thành chủ, ở Càn Minh là thân thể quán chủ Thần Quyền Quán
  // model Tạ Diệm vẽ lại theo từng phần truyện (Gemini, mẫu Tạ Đạo Uẩn): có model mới thì dùng, chưa có thì giữ model cũ
  if (def.world === 'vanson') game.player.atlas = atlases.tadiem_vs;
  if (def.world === 'canminh' && atlases.tadiem_cm) game.player.atlas = atlases.tadiem_cm;
  if (def.world === 'thonglinh') game.player.atlas = atlases.tadiem_tl || atlases.tadiem_cm || game.player.atlas;
  if (def.world === 'chien_than' && atlases.m_tadiem_ct) game.player.atlas = atlases.m_tadiem_ct;
  if (def.world === 'quanhung') game.player.atlas = atlases.tadiem_vl || atlases.tadiem_qh || atlases.tadiem_cm || game.player.atlas;
  applyHero(game);
  game.eproj = [];
  clearLoops(); for (const [x, y, s] of def.fires || []) pfx('campfire', x, y, { loop: true, s: s || 1.4 });
  if (keepHp) game.player.hp = Math.min(keepHp, game.player.maxHp);
  if (carry) { const q = game.player; q.hp = Math.min(carry.hp, q.maxHp); q.qi = Math.min(carry.qi, q.maxQi); q.cd = carry.cd || {}; for (const k of ['olBufs', 'olBuf', 'olPB', '_v', '_phr', '_kh', '_khT']) if (carry[k] != null) q[k] = carry[k]; if (q._v) { q._v.sit = false; q._v.last = q.hp; } }
  const has = f => !f || st.flags[f];
  game.npcs = def.npcs.filter(n => has(n.when) && !(n.until && st.flags[n.until])).map(mapNpc);
  for (const n of game.npcs) if (n.def.key && st.recruited[n.def.key]) n.down = false;
  game.allies = []; game.projectiles = [];
  if (game.player) globalThis.__tldPL = game.player.realmL;
  game.enemies = def.enemies.filter(e => !st.flags['cleared_' + e.group] && !(e.group === 'boss' && st.flags.boss_dead))
    .map(e => { const en = new Enemy(e.type, e.x, e.y, e.group); en.onDeath = () => onEnemyDeath(en); return en; });
  st.flags.boss_started = false; game.wb = null;
  // rương báu (canh giữ bởi hộ vệ: hạ hết mới mở được)
  st.chests = st.chests || {};
  game.chests = (def.chests || []).filter(c => !st.chests[c.id] && !(def.world && st.lostWorlds && st.lostWorlds[def.world])).map(c => ({ ...c, guards: null }));
  setBaseWeather(def.weather, def.weatherK || 0.7);
  game.items = []; game.pzones = [];
  st.bag = st.bag || {}; st.done = st.done || {};
  if (!st.sideSlots) { const k = Object.keys(st.side || {}).filter(x => SIDE[x]).slice(0, 4); st.sideSlots = [0, 1, 2, 3].map(i => k[i] || null); }
  updateBossShield();
  game.scene.setZoom((def.zoom || 1) * game.zoomMul);
  game.extras = [];
  game.scene.night = id === 'vanson' && !!st.flags.ch7_night && !st.flags.ch7_lure;
  if (id === 'phong') setupRoom();
  game.scene.snap(game.player);
  game.inPortal = portalAt(game.player); game._arr = st.online ? 1.2 : 0; game._arrV = st.online ? inVec() : null; game._arrPid = null;   // giây đầu mới tới: còn giữ nguyên hướng đi cũ mà lỡ lấn vào vòng cổng thì coi như chưa bước vào
  if (st.online) preloadScene(id, game.scene);
  bus.emit('music', id);
  save(st);
}

function updateBossShield() {
  const boss = game.enemies.find(e => e.type === 'phanuy');
  if (boss) boss.shield = Math.max(0, Math.round((0.9 - 0.3 * game.state.counts.rivals) * 100) / 100);
}

function onEnemyDeath(e) {
  const st = game.state;
  if (e.d.boss) { phanUyFinale(e); return; }
}

// ---------- tương tác ----------
// cổng ra vào: bước vào vòng cổng là chuyển cảnh, không cần bấm E.
// Chỉ kích hoạt khi vừa bước vào vòng (đứng sẵn trong vòng lúc xuất hiện thì phải bước ra rồi vào lại).
function portalAt(p) {
  for (const g of game.scene.def.portals) { if (!portalOn(g, game.state.flags)) continue; if (game.state && game.state.online && globalThis.__olGateHit ? globalThis.__olGateHit(game.scene, g, p.x, p.y) : Math.hypot(p.x - g.x, p.y - g.y) < g.r * 0.75) return g.id || g.to; }
  return null;
}
// học công pháp phụ: tự lắp vào ô trống của nhánh 2 (Z X C V)
function learnSide(id) {
  const st = game.state; st.side = st.side || {}; st.sideSlots = st.sideSlots || [null, null, null, null];
  if (st.side[id] && st.side[id] < SIDE_MAX) { st.side[id]++; const p = game.player, k = p.hp / p.maxHp; p.applySoul(!!game.scene.def.soul); p.hp = p.maxHp * k; note(`Thần thông trùng · ${SIDE[id].name} lên LV${st.side[id]}`, [159, 230, 255]); bus.emit('sfx', 'upgrade'); return; }
  if (st.side[id]) { st.points = Math.round((st.points + 10) * 1000) / 1000; note('Thần thông đã tối đa · đổi thành 10 nguyên điểm', [159, 230, 255]); return; }
  st.side[id] = 1; const free = st.sideSlots.indexOf(null);
  if (free >= 0) st.sideSlots[free] = id;
  toast('Học được công pháp · ' + SIDE[id].name + (free >= 0 ? ` (nhánh 2 · phím ${'ZXCV'[free]})` : ' · vào Tab › Kĩ năng để lắp'), false);
  bus.emit('sfx', 'upgrade');
}
game.learnSide = learnSide;
initSect(game);
function giveItems(items, x, y) {
  const st = game.state; st.bag = st.bag || {};
  for (const [k, n] of Object.entries(items || {})) { st.bag[k] = (st.bag[k] || 0) + n; note(`Nhặt được: ${ITEMS[k].name} ×${n}`, ITEMS[k].col); }
}
game.giveItems = giveItems;
// dùng vật phẩm trong balo
game.useItem = (id) => {
  const st = game.state, p = game.player, it = ITEMS[id];
  if (!it || !(st.bag && st.bag[id] > 0)) return false;
  if (id === 'hoixuan' && p.hp >= p.maxHp) { note('Khí huyết đang đầy', [200, 200, 200]); return false; }
  if (id === 'tukhi' && p.qi >= p.maxQi) { note('Chân khí đang đầy', [200, 200, 200]); return false; }
  st.bag[id]--; if (!st.bag[id]) delete st.bag[id];
  p.bf = p.bf || {};
  if (id === 'hoixuan') { if (p.st2) { delete p.st2.doc; delete p.st2.chay; } }
  if (id === 'hoixuan') { const h = Math.round(Math.min(p.maxHp - p.hp, p.maxHp * 0.35 * (1 + 0.05 * daoLv(st, 'dan')))); p.hp += h; addText(p.x, p.y - 130, '+' + h, '#9ff0b0', 22); addFx('heal', p.x, p.y, {}); }
  if (id === 'tukhi') { p.qi = Math.min(p.maxQi, p.qi + 60); addText(p.x, p.y - 130, '+60 chân khí', '#9fe6ff', 18); }
  if (id === 'kimcuong') { p.bf.kimcuong = 20; addText(p.x, p.y - 130, 'Kim Cương Đan', '#ffe08a', 18); }
  if (id === 'baokhi') { p.bf.baokhi = 20; p.bf.ultT = 1; addText(p.x, p.y - 130, 'Bạo Khí Đan', '#ffb070', 18); }
  if (id === 'baohap') { const pool = ['hoixuan', 'hoixuan', 'tukhi', 'tukhi', 'kimcuong', 'baokhi', 'nguyenthach', 'taytuy', 'ngungkhi']; const got = {}; for (let k = 0; k < 2; k++) { const g = pool[Math.floor(Math.random() * pool.length)]; got[g] = (got[g] || 0) + 1; } giveItems(got); }
  if (id === 'nguyenthach') { st.points = Math.round((st.points + 3) * 1000) / 1000; addText(p.x, p.y - 130, '+3 nguyên điểm', '#9fe6ff', 18); }
  if (it.perm) {
    st.perm = st.perm || {}; const key = id === 'taytuy' ? 'hp' : 'qi'; st.perm[key] = (st.perm[key] || 0) + 1;
    const hk = p.hp / p.maxHp, qk = p.qi / p.maxQi; p.applySoul(!!game.scene.def.soul); p.hp = Math.round(p.maxHp * hk); p.qi = p.maxQi * qk;
    addText(p.x, p.y - 140, id === 'taytuy' ? 'Khí huyết tối đa tăng!' : 'Chân khí tối đa tăng!', '#ffe08a', 20); p.bf.ultT = 1.2;
  }
  note('Đã dùng: ' + it.name, it.col); bus.emit('sfx', 'heal'); save(st); return true;
};
// vật phẩm rơi trên đất: bước qua là nhặt
const DROP_TABLE = [['hoixuan', 0.5], ['tukhi', 0.3], ['kimcuong', 0.07], ['baokhi', 0.07], ['nguyenthach', 0.04], ['baohap', 0.02]];
// trang bị rơi: boss chắc chắn một món, tinh anh 8%, quái thường 2.5%; đá cường hóa
function giveEquip(q, x, y, t = 1) {
  const st = game.state, it = makeEquip(st, q, null, t), Q = EQ_Q[it.q];
  if (it.auto) note(`Túi trang bị đầy: ${eqName(it)} tự phân giải thành đá`, [180, 220, 255]);
  else { note(`Nhận trang bị: ${eqName(it)} · cấp ${it.t} · ${Q.name} phẩm`, Q.rgb); if (x != null) addText(x, y - 130, eqName(it), Q.col, 20); }
  if (q >= 3) bus.emit('sfx', 'upgrade');
}
game.giveEquip = giveEquip;
game.skipChapters = n => skipChapters(n);
game.earlyChapter = () => earlyChapter();
// cài đặt: quay về thế giới ban đầu (Ma Tình Tông), tạm dừng mạch truyện; bấm "Tiếp tục mạch truyện" để chạy lại
game.returnMain = () => {
  if (game.arena) leaveArena(game);
  if (game.pvp) leavePvp(game);
  if (game.pocket) leaveBC(game);
  stopStory(); game.enemies = []; game.allies = []; game.eproj = []; ui.panel = null;
  loadScene('matinh', 'start'); game.state.freeRoam = true; save(game.state);
  toast('Đã về thế giới ban đầu · Ma Tình Tông. Mạch truyện tạm dừng.', false);
};
game.continueStory = () => { game.state.freeRoam = false; ui.panel = null; if (!resumeStory()) toast('Không có đoạn truyện nào đang dở.', false); };
// quà thử nghiệm: đủ tài nguyên để thử ngay mọi hệ thống mới
game.testGift = () => {
  const st = game.state; st.points = Math.round((st.points + 1000) * 1000) / 1000;
  st.eq = st.eq || { bag: [], on: {}, seq: 1, stone: 0 }; st.eq.stone += 300; st.eq.freePull = (st.eq.freePull || 0) + 10;
  st.dao = st.dao || { lv: {}, res: {}, keys: [null, null] }; st.dao.res = st.dao.res || {};
  for (const k of ['co', 'hon', 'thu', 'thi', 'tran', 'dan', 'phu', 'kiem', 'huyet', 'co_van']) st.dao.res[k] = (st.dao.res[k] || 0) + 60;
  st.bag = st.bag || {}; st.bag.hoixuan = (st.bag.hoixuan || 0) + 10;
  st.flags.system_on = true; save(st); bus.emit('sfx', 'upgrade');
  toast('Quà thử nghiệm: +1000 nguyên điểm, +300 đá, +60 mỗi loại linh tài, +10 lượt Bảo Khố, +10 Hồi Xuân Đan.', false);
};
game.chapterNow = () => { try { return chapterNow(); } catch (e) { return null; } };
function dropEquip(e) {
  const st = game.state; if (st.online) return;   // bản Online dùng hệ trang bị riêng (olgear.js) st.eq = st.eq || { bag: [], on: {}, seq: 1, stone: 0 };
  const lvl = e.realmL ?? e.d.realm ?? 1, boss = !!e.d.boss;
  if (Math.random() < (boss ? 0.6 : e.tier >= 1 ? 0.05 : 0.015)) giveEquip(rollQuality(lvl, boss), e.x, e.y, rollTier(Math.min(lvl, (game.player.realmL ?? lvl) + 1), boss));
  const ns = boss ? 2 + Math.floor(Math.random() * 3) : (Math.random() < (e.tier >= 1 ? 0.3 : 0.08) ? 1 : 0);
  if (ns) { st.eq.stone += ns; addText(e.x + 30, e.y - 100, `+${ns} đá cường hóa`, '#bfe3ff', 15); }
}
function dropLoot(e) {
  if (game.state.online) return;   // bản Online: đồ rơi đi qua __olLoot (olgear, olextra…) để Tự nhặt gom được
  if (e.group !== 'arena' && e.group !== 'duel' && e.group !== 'spar' && !e.yielded) { if (e.group !== 'bc') dropEquip(e); daoDrop(game, e); }
  const pr = e.d.boss ? 1 : e.tier >= 1 ? 0.35 : 0.16;
  if (Math.random() > pr) return;
  const n = e.d.boss ? 3 : 1;
  for (let k = 0; k < n; k++) {
    let r = Math.random(), id = 'hoixuan'; for (const [i, w] of DROP_TABLE) { if ((r -= w) <= 0) { id = i; break; } }
    game.items.push({ id, x: e.x + (Math.random() - 0.5) * 60, y: e.y + (Math.random() - 0.5) * 30, t: 0 });
  }
}
function updateItems(dt) {
  const p = game.player;
  for (const e of game.enemies) if (e.dead && !e._loot) { e._loot = true; if (e.group !== 'story' && e.group !== 'arena') dropLoot(e); }
  game.items = (game.items || []).filter(it => {
    it.t += dt;
    if (it.t > 0.4 && Math.hypot(p.x - it.x, (p.y - it.y) * 1.3) < 55) {
      if (it.eq) { const e = makeEquip(game.state, it.eq.q, it.eq.slot, it.eq.t, it.eq.v), Q = EQ_Q[e.q]; if (e.auto) note(`Túi đầy: ${eqName(e)} tự phân giải thành đá`, [180, 220, 255]); else { note(`Nhặt: ${eqName(e)} · cấp ${e.t} · ${Q.name} phẩm`, Q.rgb); addText(it.x, it.y - 100, eqName(e), Q.col, 18); } bus.emit('sfx', e.q >= 3 ? 'upgrade' : 'pop'); return false; }
      giveItems({ [it.id]: 1 }); bus.emit('sfx', 'pop'); return false; }
    return it.t < (it.eq ? 180 : 90);
  });
}
function drawItem(g, it) {
  if (it.eq) {   // trang bị rơi: cột sáng theo phẩm + biểu tượng nổi
    const Q = EQ_Q[it.eq.q], t = performance.now() / 1000, y = it.y - 30 + Math.sin(t * 3 + it.x) * 4;
    g.save(); g.globalCompositeOperation = 'lighter';
    const h = 60 + it.eq.q * 30, gr = g.createLinearGradient(it.x, it.y, it.x, it.y - h); gr.addColorStop(0, `rgba(${Q.rgb.join(',')},0.55)`); gr.addColorStop(1, `rgba(${Q.rgb.join(',')},0)`);
    g.fillStyle = gr; g.fillRect(it.x - 9, it.y - h, 18, h); g.restore();
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(it.x, it.y, 16, 5, 0, 0, 7); g.fill();
    drawEqIcon(g, { slot: it.eq.slot, q: it.eq.q, t: it.eq.t, v: it.eq.v, lv: 0 }, it.x - 20, y - 20, 40);
    return;
  }
  const c = ITEMS[it.id].col, t = performance.now() / 1000, y = it.y - 22 + Math.sin(t * 3 + it.x) * 4;
  g.save(); g.globalCompositeOperation = 'lighter';
  const gl = g.createRadialGradient(it.x, y, 2, it.x, y, 30); gl.addColorStop(0, `rgba(${c.join(',')},0.6)`); gl.addColorStop(1, `rgba(${c.join(',')},0)`);
  g.fillStyle = gl; g.beginPath(); g.arc(it.x, y, 30, 0, 7); g.fill(); g.restore();
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(it.x, it.y, 12, 4, 0, 0, 7); g.fill();
  drawDan(g, it.id, it.x, y, 34);
}
function updateChests() {
  const p = game.player, st = game.state; st.chestFree = st.chestFree || {};
  if (game.cutscene) return;   // rương chỉ hiện khi mạch truyện thả tự do
  for (const c of game.chests || []) {
    const d = Math.hypot(p.x - c.x, p.y - c.y), guard = c.guard || [];
    // không có hộ vệ hoặc đã hạ hộ vệ lần trước: mở ngay
    if (!c.guards && (guard.length === 0 || st.chestFree[c.id])) c.guards = [];
    if (!c.guards && d < 420 && !game.cutscene && (game.pocket || !game.enemies.some(e => !e.dead && e.group !== 'guard'))) {
      // hộ vệ xuất hiện quanh rương
      c.guards = guard.map(([t, dx, dy]) => { const e = new Enemy(t, c.x + dx, c.y + dy, 'guard'); e.st = 'chase'; return e; });
      if (c.guards.some(e => e.d.boss)) st.flags.boss_started = true;
      game.enemies.push(...c.guards); toast(c.guardMsg || 'Có kẻ canh giữ rương báu! Hạ hết hộ vệ mới mở được.', false); bus.emit('sfx', 'enemyswing');
    }
    c.free = c.guards && c.guards.every(e => e.dead);
    if (c.free && c.guards.length && !st.chestFree[c.id]) st.chestFree[c.id] = true;
    if (c.free && d < 110 && !game.cutscene && input.hit('e')) {
      st.chests[c.id] = true; game.chests = game.chests.filter(x => x !== c);
      pfx('g_kiem_hit', c.x, c.y - 30, { s: 0.6, world: true }); fx.shake = 4; bus.emit('sfx', 'upgrade');
      if (c.pts) { st.points = Math.round((st.points + c.pts) * 1000) / 1000; addText(c.x, c.y - 120, '+' + c.pts + ' nguyên điểm', '#9fe6ff', 20); }
      if (c.items) giveItems(c.items);
      if (c.book) learnSide(c.book);
      // rương báu: một món trang bị + đá cường hóa
      { st.eq = st.eq || { bag: [], on: {}, seq: 1, stone: 0 }; if (Math.random() < 0.6) giveEquip(rollQuality((p.realmL ?? 1) + 1, false), c.x, c.y, rollTier(p.realmL ?? 0, true)); daoDrop(game, { x: c.x, y: c.y, d: { boss: true } }); const ns = 1 + Math.floor(Math.random() * 3); st.eq.stone += ns; addText(c.x, c.y - 160, `+${ns} đá cường hóa`, '#bfe3ff', 16); }
      save(st);
    }
  }
}
// điểm tương tác trên bản đồ (bia đá giải đố, lục soát tòa nhà, chỗ giấu ở rìa bản đồ)
function nearSpot() {
  const p = game.player, st = game.state; let best = null, bd = 1e9;
  for (const s of game.scene.def.spots2 || []) {
    if (st.done[s.id] && s.kind !== 'bia') continue;
    if (s.kind === 'bia' && st.done[s.id]) continue;
    if (s.hidden && !(Math.hypot(p.x - s.x, p.y - s.y) < 120)) continue;
    const d = Math.hypot(p.x - s.x, (p.y - s.y) * 1.3); if (d < (s.r || 110) && d < bd) { bd = d; best = s; }
  }
  return best;
}
function useSpot(s) {
  const st = game.state;
  if (s.kind === 'khu') { askKhu(game); ui.panel = 'olkhu'; bus.emit('sfx', 'soul'); return; }
  if (s.kind === 'hai') return haiNg(game, s);
  if (s.kind === 'tuong') return tanThuong(game);
  if (s.need && !st.done[s.need]) { note(s.lockMsg || 'Cửa bị khóa bằng cơ quan. Hãy giải câu đố ở bia đá trước.', [255, 200, 140]); bus.emit('sfx', 'door'); return; }
  if (s.kind === 'gate') {
    // Truyền Tống Trận: chọn bí cảnh
    ui.menu = { title: 'Truyền Tống Trận · Bí cảnh thử luyện', hint: 'Mỗi bí cảnh có bia đá giải đố, đồ giấu ở rìa bản đồ, rương có trùm canh giữ. Trùm là ảo ảnh thử luyện.', items: MINIMAPS.map(([k, nm, w, rec]) => ({
      label: (st.done['mm_' + k] ? '✓ ' : '') + nm, sub: rec, done: !!st.done['mm_' + k],
      onPick: () => { ui.menu = null; bus.emit('sfx', 'portal'); loadScene('mm_' + k, 'start'); note('Tiến vào bí cảnh · ' + nm, [190, 220, 255]); } })) };
    return;
  }
  if (s.kind === 'bia') {
    const qz = QUIZ[s.id]; let i = 0;
    const ask = () => {
      const [q, opts, ok] = qz.qs[i];
      ui.quiz = { title: s.label, q, opts, step: `Câu ${i + 1}/${qz.qs.length}`, pick: (k) => {
        ui.quiz = null;
        if (k !== ok) {
          note('Sai rồi! Cơ quan bia đá khởi động...', [255, 120, 120]); bus.emit('sfx', 'crash'); fx.shake = 8;
          const es = (s.punish || [['monphai', -150, 60], ['monphai', 150, 60]]).map(([t, dx, dy]) => new Enemy(t, s.x + dx, s.y + dy, 'guard'));
          es.forEach(e => e.st = 'chase'); game.enemies.push(...es); return;
        }
        bus.emit('sfx', 'ding'); i++;
        if (i < qz.qs.length) { note('Đúng!', [160, 255, 170]); setTimeout(ask, 250); return; }
        st.done[s.id] = true; pfx('sigil', s.x, s.y - 60, { s: 1.2, alpha: 0.8 }); flashBia(s);
        note('Bia đá tách ra, lộ hộp gỗ bên trong!', [255, 230, 160]);
        if (qz.items) giveItems(qz.items); if (qz.reward) learnSide(qz.reward); save(st);
      } };
    };
    ask(); return;
  }
  // lục soát: chờ một nhịp rồi nhận đồ
  st.done[s.id] = true; game.player.locked = true; note(s.searchMsg || 'Đang lục soát...', [230, 220, 200]); bus.emit('sfx', 'step');
  setTimeout(() => {
    game.player.locked = false;
    if (s.book) learnSide(s.book); if (s.items) giveItems(s.items); if (s.pts) { st.points = Math.round((st.points + s.pts) * 1000) / 1000; note('+' + s.pts + ' nguyên điểm', [159, 230, 255]); }
    if (!s.book && !s.items && !s.pts) note('Không có gì...', [200, 200, 200]);
    pfx('g_kiem_hit', s.x, s.y - 30, { s: 0.6, world: true }); save(st);
  }, 900);
}
// bí cảnh: mở hết rương + điểm tương tác → đánh dấu hoàn thành
function checkMiniClear() {
  const id = game.scene.id, st = game.state; if (!id.startsWith('mm_') || st.done[id]) return;
  const d = game.scene.def, ok = (d.chests || []).every(c => st.chests[c.id]) && (d.spots2 || []).every(s => st.done[s.id]);
  if (ok) { st.done[id] = true; toast('Hoàn thành bí cảnh · ' + d.name + ' (+10 nguyên điểm)', true); st.points = Math.round((st.points + 10) * 1000) / 1000; save(st); }
}
function flashBia(s) { addFx('shock', s.x, s.y, { life: 0.7, R: 160, col: [255, 230, 150], world: true }); fx.shake = 5; }
function nearestInteract() {
  const p = game.player; let best = null, bd = 95;
  for (const n of game.npcs) { if (!n.def.talk && !n.def.act) continue; const d = dist(p, n); if (d < bd) { bd = d; best = { kind: 'npc', o: n }; } }
  for (const g of game.scene.def.portals) { if (!portalOn(g, game.state.flags)) continue; const d = Math.hypot(p.x - g.x, p.y - g.y); if (d < g.r) best = { kind: 'portal', o: g }; }
  return best;
}

function talk(n) {
  const st = game.state, F = st.flags;
  const id = n.def.id;
  n.dir = (game.player.x < n.x ? 2 : 6);
  if (st.online && globalThis.__olTalk && globalThis.__olTalk(n)) return;
  if (n.def.talk) { startDialog(DIALOGUE[n.def.talk]); return; }
  if (n.def.act) storyAct(n);
}

// không còn cổng xuyên giới: đi giữa các thế giới bằng công năng chuyển đổi vạn giới của Hệ thống
function usePortal(g) {
  const st = game.state, F = st.flags;
  if (st.online && globalThis.__olPortal) { const r = globalThis.__olPortal(g); if (r === false) return; if (r && r.to) g = r; globalThis.__olQuaCong = performance.now(); }
  if (g.bc && bcPortal(game, g)) return;
  if (game.scene.id === 'phong') {
    if (!F.system_on) { toast('Thân thể quá yếu, chưa ra ngoài được.', false); return; }
    if (!F.sys_try) { toast('Xem thử trang chủ hệ thống trước đã (Tab).', false); return; }
    if (!F.went_out) { goOut(); return; }
    if (!F.cdc_2 && F.beat_bullies) { toast('Đêm rồi. Thăng cấp Cố Dương Công trước đã (Tab).', false); return; }
    bus.emit('sfx', 'door'); loadScene('matinh', 'phong'); return;
  }
  if (mustStay()) { toast('Nhiệm vụ ở đây chưa xong, chưa thể rời đi.', false); bus.emit('sfx', 'sys_fail'); return; }
  bus.emit('sfx', 'door'); loadScene(g.to, g.at || 'start');
}
// đang làm nhiệm vụ gắn với bản đồ này (đánh nhau, chữa thương, luyện tập, đối thoại chờ...) thì không cho rời đi
function mustStay() {
  if (game.storyStay || game.train || game.escapeOn || game.duel || game.bomb) return true;
  return game.enemies.some(e => !e.dead && ['wave', 'boss', 'jail', 'rock', 'bully', 'duel', 'spar'].includes(e.group));
}

// Cố Dương Công: bấm + trong trang chủ hệ thống (truyện chương 2)
game.upgradeCdc = () => {
  const st = game.state, s = SKILLS['td.cdc'], lv = st.skills['td.cdc'], next = s.levels[lv];
  if (!next) return;
  if (st.points < next.cost) { toast('Xin lỗi, nguyên điểm của ngài không đủ.'); bus.emit('sys_fail'); return; }
  st.points = Math.round((st.points - next.cost) * 1000) / 1000; st.skills['td.cdc'] = lv + 1;
  if (next.realm != null) st.realm = next.realm;
  const p = game.player, k = p.hp / p.maxHp; p.applySoul(!!game.scene.def.soul); p.hp = p.maxHp * k;
  toast(`Cố Dương Công · LV${lv + 1} (${next.tag}). Nguyên điểm còn lại ${fmtPts(st.points)}.`);
  save(st); bus.emit('cdc_up', lv + 1);
};
// Niết Bàn Chỉ: nhận LV0 từ ngọc điệp (chương 5), thăng cấp bằng nguyên điểm
game.upgradeNbc = () => {
  const st = game.state, s = SKILLS['td.nbc'], lv = st.skills['td.nbc'] || 0, next = s.levels[lv + 1];
  if (!st.learned['td.nbc'] || !next) return;
  if ((lv + 1 >= 3 && !(lv + 1 === 3 && st.flags.c24_nbc)) || st.points < next.cost) { toast('Xin lỗi, nguyên điểm của ngài không đủ, không thể thăng cấp.'); bus.emit('sys_fail'); return; }
  st.points = Math.round((st.points - next.cost) * 1000) / 1000; st.skills['td.nbc'] = lv + 1;
  bus.emit('sfx', 'upgrade'); toast(`Niết Bàn Chỉ · LV${lv + 1}. Nguyên điểm còn lại ${fmtPts(st.points)}.`);
  { const p = game.player, k = p.hp / p.maxHp; p.applySoul(!!game.scene.def.soul); p.hp = p.maxHp * k; }
  setFlag(st, 'nbc_' + (lv + 1)); save(st); ui.panel = null; bus.emit('nbc_up', lv + 1);
};
game.returnHome = () => {};
// kĩ năng phụ: học bằng nguyên điểm (chưa nhặt được sách) hoặc nâng cấp LV1→LV5.
// Không được tiêu lấn vào phần nguyên điểm giữ cho nhiệm vụ cốt truyện.
// quên một kĩ năng phụ: gỡ khỏi phím, hoàn 50% nguyên điểm đã nâng cấp
game.sideForget = (id) => {
  const st = game.state, s = SIDE[id], lv = (st.side || {})[id] || 0; if (!s || !lv) return;
  let back = 0; for (let l = 1; l < lv; l++) back += sideCost(id, l); back = Math.round(back * 0.5 * 1000) / 1000;
  delete st.side[id]; (st.sideSlots || []).forEach((x, i) => { if (x === id) st.sideSlots[i] = null; });
  st.points = Math.round((st.points + back) * 1000) / 1000;
  const p = game.player, k = p.hp / p.maxHp; if (p.applySoul) { p.applySoul(!!game.scene.def.soul); p.hp = Math.min(p.maxHp, p.maxHp * k); }
  bus.emit('sfx', 'click'); toast(`Đã quên ${s.name}${back ? ' · hoàn ' + fmtPts(back) + ' nguyên điểm' : ''}.`); save(st);
};
game.sideUp = (id) => {
  const st = game.state, s = SIDE[id]; if (!s) return;
  st.side = st.side || {}; const lv = st.side[id] || 0;
  if (!lv) { toast(`${s.name}: chỉ học được khi nhặt thần thông trên bản đồ (rương báu, tàng thư, bia đá...).`); return; }
  if (lv >= SIDE_MAX) { toast(`${s.name} đã đạt LV${SIDE_MAX}.`); return; }
  const cost = sideCost(id, lv), keep = storyReserve(st);
  if (st.points - cost < keep) { toast(`Cần ${fmtPts(cost)} nguyên điểm, và phải giữ lại ${fmtPts(keep)} cho nhiệm vụ cốt truyện.`); bus.emit('sys_fail'); return; }
  st.points = Math.round((st.points - cost) * 1000) / 1000; st.sideSpent = Math.round(((st.sideSpent || 0) + cost) * 1000) / 1000;
  st.side[id] = lv + 1;
  if (!lv) { st.sideSlots = st.sideSlots || [null, null, null, null]; const free = st.sideSlots.indexOf(null); if (free >= 0) st.sideSlots[free] = id; }
  const p = game.player, k = p.hp / p.maxHp; if (p.applySoul) { p.applySoul(!!game.scene.def.soul); p.hp = p.maxHp * k; }
  bus.emit('sfx', 'upgrade'); toast(lv ? `${s.name} · LV${lv + 1}. Nguyên điểm còn ${fmtPts(st.points)}.` : `Đã học ${s.name}. Nguyên điểm còn ${fmtPts(st.points)}.`);
  save(st);
};
// Càn Minh: nâng Thần Quyền (thân thể nguyên chủ) và Thiên Quan Thủ luyện lại cho thân này
const TQ_COST = { 3: 2, 4: 4 }, CMTQT_COST = { 2: 2, 3: 3, 4: 4, 5: 5, 6: 6 };
function spend(cost) {
  const st = game.state;
  if (st.points < cost) { toast('Xin lỗi, nguyên điểm của ngài không đủ.'); bus.emit('sys_fail'); return false; }
  st.points = Math.round((st.points - cost) * 1000) / 1000; bus.emit('sfx', 'upgrade'); return true;
}
game.upgradeTq = () => {
  const st = game.state, cm = st.cm; if (!cm) return; const next = cm.tq + 1;
  if (!TQ_COST[next]) { toast('Thần võ cần cơ duyên, không mua bằng nguyên điểm được.'); return; }
  if (!spend(TQ_COST[next])) return;
  cm.tq = next; const p = game.player, k = p.hp / p.maxHp; p.applySoul(false); p.hp = p.maxHp * k;
  toast(`Thần Quyền · LV${next}${next === 4 ? ' (phá cách)' : ''}. Khí huyết tối đa ${p.maxHp}.`);
  if (next >= 4) setFlag(st, 'tq_4');
  save(st);
};
game.upgradeCmTqt = () => {
  const st = game.state, cm = st.cm; if (!cm || !cm.tqt) return; const next = cm.tqt + 1;
  if (!CMTQT_COST[next] || !spend(CMTQT_COST[next])) return;
  cm.tqt = next; toast(`Thiên Quan Thủ (thân này) · LV${next}: giảm ${Math.round(Math.min(0.7, next * 0.11) * 100)}% sát thương.`);
  if (next >= 3) setFlag(st, 'cm_tqt3');
  setFlag(st, 'cm_tqt' + next); save(st); bus.emit('cmtqt_up', next);
};
// Hoa Gian Kiếm Chỉ (chương 30): LV1 kiếm mang, LV2 rời thân (tam trọng), LV3 như ý (lục trọng)
game.upgradeHgkc = () => {
  const st = game.state, s = SKILLS['td.hgkc'], lv = st.skills['td.hgkc'] || 0, next = s.levels[lv];
  if (!st.learned['td.hgkc'] || !next) return;
  if (next.locked) { toast('Xin lỗi, nguyên điểm của ngài không đủ, không thể thăng cấp.'); bus.emit('sys_fail'); return; }
  if (!st.flags.c30_hyl) { toast('Chưa phải lúc. Rời Giang Lăng, tìm nơi vắng vẻ rồi hãy thăng cấp kiếm chỉ.'); bus.emit('sys_fail'); return; }
  if (next.needRealm != null && (st.realm || 0) < next.needRealm) { toast('Không đủ điều kiện. Hoa Gian Kiếm Chỉ LV5 thuộc cảnh giới Tiên Thiên, ký chủ cần tự đột phá.'); bus.emit('sys_fail'); return; }
  if (!spend(next.cost)) return;
  st.skills['td.hgkc'] = lv + 1; if (next.realm != null) st.realm = Math.max(st.realm, next.realm);
  const p = game.player, k = p.hp / p.maxHp; p.applySoul(false); p.hp = p.maxHp * k;
  toast(`Hoa Gian Kiếm Chỉ · LV${lv + 1}: ${next.move}. Nguyên điểm còn ${fmtPts(st.points)}.`);
  setFlag(st, 'hgkc_' + (lv + 1)); save(st); ui.panel = null; bus.emit('hgkc_up', lv + 1);
};
// vào game từ một trạng thái đã lưu: dựng cảnh rồi nối lại cốt truyện đang dở
function startFrom(st) {
  game.pocket = null;
  if (!st) return;
  if (st.online && !NOT.xong) { if (ui.olLoading) return; ui.olLoading = true; NOT.p.then(() => { ui.olLoading = false; startFrom(st); }); return; }
  // bản Online: ảnh pixel của bản đồ Online nằm trong gói riêng tải lười → tải xong mới vào
  if (st.online && !assets.packReady(/x_pxo/)) { if (ui.olLoading) return; ui.olLoading = true;
    assets.needPack(/x_pxo/).then(() => { ui.olLoading = false; startFrom(st); }, () => { ui.olLoading = false; toast('Tải bản đồ Online thất bại, thử lại.', false); }); return; }
  if (st.online) { const H = HEROES[st.hero || 'tadiem'] || HEROES.tadiem, P = needAtlases([H.walk, H.fight]);
    if (P) { if (ui.olLoading) return; ui.olLoading = true; P.then(() => { ui.olLoading = false; startFrom(st); }, () => { ui.olLoading = false; startFrom(st); }); return; } }
  game.state = st; ui.saves = null; ui.dialog = null; ui.panel = null; ui.map = false; ui.skipping = false;
  game.cutscene = false; game.camFocus = null; game.showEnd = false; game.hudT = 9;
  game.noAttack = false; game.basicOnly = false; game.duel = null; game.crowd = null;
  cine.mode = null; cine.fade = cine.fadeTo = 0; cine.caption = null; cine.flash = 0;
  loadScene(st.scene, st.spawn); game.mode = 'play';
  const F = st.flags;
  if (st.online) { toast('Bản Online (thử nghiệm) · Ma Tình Tông. Tiến trình lưu riêng, không ảnh hưởng bản cốt truyện.', false); return; }
  if (st.freeRoam) toast('Đang tự do ở thế giới ban đầu. Cài đặt → Tiếp tục mạch truyện để chơi tiếp.', false);
  else if (!F.prologue_done) prologue();
  else if (F.in_tuduong && !F.enter_vanson) tuDuongInside();
  else if (F.enter_vanson && !F.ch4_done) chapter4();
  else if (!resumeStory()) toast('Đã tải bản lưu.', false);
}
function saveMeta(st) {
  const cq = currentQuest(st);
  return { chapter: cq ? `${cq.q.chapter} · ${cq.q.title}` : 'Chương 30 · đã xong', place: SCENES[st.scene] ? SCENES[st.scene].name : st.scene, realm: realmName(st.realm), points: fmtPts(st.points) };
}
game.saveTo = i => {
  if (!game.state) return;
  if (saveSlot(i, JSON.parse(JSON.stringify(game.state)), saveMeta(game.state))) { toast(`Đã lưu vào ô ${i + 1}.`, false); bus.emit('sfx', 'ding'); }
  else toast('Không lưu được: trình duyệt chặn bộ nhớ.', false);
  ui.saves = null;
};
game.loadFrom = i => { const s = listSlots()[i]; if (s) startFrom(JSON.parse(JSON.stringify(s.st))); };
game.exportSave = () => {
  const st = game.state || load(); if (!st) { toast('Chưa có tiến trình để xuất.', false); return; }
  try {
    const blob = new Blob([JSON.stringify({ game: 'talatade', v: 3, st, meta: saveMeta(st), time: Date.now() }, null, 1)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    const d = new Date(); a.download = `talatade_luu_${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}_${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}.json`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('Đã xuất tệp lưu.', false);
  } catch (e) { toast('Trình duyệt chặn tải tệp.', false); }
};
game.importSave = () => {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
  inp.onchange = async () => {
    try {
      const o = JSON.parse(await inp.files[0].text()), st = o.st || o;
      if (!st || st.v !== 3 || !st.flags) throw new Error('bad');
      save(st); startFrom(st);
    } catch (e) { toast('Tệp lưu không hợp lệ.', false); }
  };
  inp.click();
};
// về trang chủ: tiến trình hiện tại được lưu tự động trước khi rời
game.goHome = () => {
  closeCodeBox(); if (game._kiep) { kiepRelease(game); game._kiep = null; }
  if (game.state) save(game.state);
  ui.dialog = null; ui.panel = null; ui.map = false; ui.saves = null; ui.skipping = false;
  game.cutscene = false; game.enemies = []; game.allies = []; cine.mode = null;
  game.noAttack = false; game.basicOnly = false; game.duel = null;
  game.mode = 'title';
};
game.questTarget = () => questTarget();
globalThis.__olAccMenu = () => showAccMenu(() => { game.goHome(); useAcc(''); });



// ---------- vòng lặp ----------
globalThis.__tldUpdate = dt => update(dt);   // chạy nhanh khi kiểm thử
function update(dt) {
  ui.toasts.forEach(t => t.t += dt);
  // bỏ qua đoạn hội thoại: tua nhanh cả đoạn cắt cảnh cho đến khi người chơi điều khiển lại
  ui.skipping = false;
  if (input.hit('n') && !(game.state && game.state.online && game.mode === 'play')) toggleMute();
  if (ui.keys) { if (input.hit('escape') && !input.capture) ui.keys = null; return; }
  if (game.mode === 'title' && ui.saves && input.hit('escape')) ui.saves = null;
  if (game.mode !== 'play') return;
  const OL = !!(game.state && game.state.online);
  if (!OL) updateStory(dt); game.hudT = (game.hudT ?? 9) + dt;
  // đang chiến đấu: có kẻ địch còn sống gần bên → hào quang luôn bật
  if (game.player) { const p = game.player; p.inCombat = !!game.spectate || game.enemies.some(e => !e.dead && Math.hypot(e.x - p.x, e.y - p.y) < 900 && (!e.d.boss || e.group === 'ol' || game.state.flags.boss_started)); globalThis.__tldCombat = p.inCombat; globalThis.__tldPL = p.realmL; }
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
  if (ui.saves) { if (input.hit('escape')) ui.saves = null; return; }
  if (ui.heroSel) { if (input.hit('escape')) ui.heroSel = null; return; }
  if (OL) { const menuOpen = !!ui.menu; if (menuOpen && input.hit('escape')) ui.menu = null;
    if (menuOpen || olKeys(game)) { const autoJ = !!globalThis.__olAutoJ; input.pressed.clear(); if (autoJ) input.pressed.add('j'); input.mouse.clicked = false; input.mouse.rclicked = false; } } else {
  if (input.hit('escape')) { if (ui.panel || ui.map) { ui.panel = null; ui.map = false; } }
  if (input.hit('tab')) { if (ui.panel) ui.panel = null; else openPanel(game, 0); ui.map = false; }
  if (ui.menu) { if (input.hit('escape')) ui.menu = null; return; }
  if (ui.quiz) { for (let k = 0; k < 4; k++) if (input.hit(String(k + 1)) && ui.quiz && k < ui.quiz.opts.length) { ui.quiz.pick(k); break; } if (ui.quiz && input.hit('escape')) ui.quiz = null; return; }
  if (input.hit('i')) { if (game.state && game.state.online) { ui.bagTab = 'bag'; ui.panel = ui.panel === 'olbag' ? null : 'olbag'; ui.map = false; } else if (ui.panel && ui.tab === 2) ui.panel = null; else openPanel(game, 2); ui.map = false; }
  if (input.hit('b')) { ui.branch = ui.branch ? 0 : 1; ui.hideSkills = false; }
  if (input.hit('u')) toggleQuestBar();
  if (input.hit('y') && !(game.state && game.state.online)) { ui.guide = !ui.guide; try { localStorage.setItem('tld_guide', ui.guide ? '1' : '0'); } catch (e) {} }
  if (input.hit('m')) { if (game.state && game.state.online) { ui.map = false; ui.worldSel = null; ui.panel = ui.panel === 'olworld' ? null : 'olworld'; } else { ui.map = !ui.map; ui.panel = null; } }
  if (input.hit('h')) { ui.hideSkills = !ui.hideSkills; try { localStorage.setItem('tld_hide_skills', ui.hideSkills ? '1' : '0'); } catch (e) {} }
  if (ui.panel || ui.map) { if (!ui.panel && game.showEnd) {} return; }
  }
  if (game.showEnd && !ui.panel) { game.mode = 'end'; game.showEnd = false; return; }

  const p = game.player;
  fxRec(true); p.update(dt, game); fxRec(false);
  if (!game._kiep) for (const e of game.enemies) e.update(dt, game);   // độ kiếp: yêu thú khiếp sợ thiên uy, đứng im
  game.dt = dt;
  if (!game._kiep) for (const a of game.allies) a.update(dt, game);
  for (const n of game.npcs) n.update(dt, game);
  fxRec(true); game.projectiles = game.projectiles.filter(pr => pr.update(dt, game.enemies)); fxRec(false);
  game.eproj = (game.eproj || []).filter(b => b.update(dt, [game.player, ...game.allies]));
  game.enemies = game.enemies.filter(e => !e.dead || e.deadT < 2.5);
  if (OL) { updateOnline(game, dt); netTick(game, dt); if (!game._kiep) olPetTick(game, dt); choTick(game, dt); levelTick(game, dt); } else { updateDuel(dt); updateTraining(dt, input); updateArena(game, dt); if (globalThis.__sectTick) globalThis.__sectTick(game, dt); updateBC(game, dt); updateDao(game, dt); updatePets(game, dt); updateHero(game, dt); updateWorldBoss(game, dt); updateChieu(game, dt); updateBienThan(game, dt); updateGear(game, dt); updatePvp(game, dt); tickThanThong(game, dt); }

  // Phan Uy: còn ít máu thì vào đoạn kết chương 8
  const boss = game.enemies.find(e => e.d.boss && !e.dead);
  if (boss && boss.type === 'phanuy' && boss.hp < boss.maxHp * 0.15 && !game.state.flags.pu_final) phanUyFinale(boss);

  updateChests(); updateItems(dt);
  checkMiniClear();
  game.spot = game._kiep ? null : nearSpot();
  if (game.spot && input.hit('e') && !ui.quiz) useSpot(game.spot);
  if (!OL && input.hit('q')) { if (game.state.bag && game.state.bag.hoixuan) game.useItem('hoixuan'); else note('Hết Hồi Xuân Đan', [200, 200, 200]); }
  game.near = game._kiep ? null : nearestInteract();
  if (game.near && game.near.kind === 'npc' && input.hit('e')) talk(game.near.o);
  if (!game._kiep) { const pid = portalAt(p); if (game._arr > 0) { game._arr -= dt; const v = inVec(), q = game._arrV; if (q && (!v || (v[0] * q[0] + v[1] * q[1]) < 0.5 * Math.hypot(...v) * Math.hypot(...q))) game._arrV = null;   // đã nhả tay hoặc đổi hướng: bước vào cổng là có chủ ý
    if (!pid) { game.inPortal = null; game._arrPid = null; } else if (pid !== game.inPortal) game._arrPid = pid; if (game._arr <= 0 && game._arrPid && game._arrV) game.inPortal = game._arrPid; }
    const pg0 = pid && game.scene.def.portals.find(x => (x.id || x.to) === pid);
    // cổng "Rời bí cảnh": phải bấm E mới ra (tránh bị đánh văng vào cổng là bị đẩy ra ngoài)
    if (pg0 && pg0.to === 'exit' && game.pocket) { if (input.hit('e')) { game.inPortal = pid; usePortal(pg0); } else if (!((game._exitHint || 0) > performance.now())) { game._exitHint = performance.now() + 2500; addText(p.x, p.y - 170, 'Bấm E để rời bí cảnh', '#ffe7a8', 16); } }
    else if (pid && pid !== game.inPortal && OL && game.state.autoFight && !game._olRoute && !globalThis.__joy && !['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].some(k => input.down(k))) game.inPortal = pid;   // đang tự đánh thì đi ngang cổng không bị đưa sang bản đồ khác
    else if (pid && pid !== game.inPortal && !(game._arr > 0)) { game.inPortal = pid; usePortal(pg0); }
    else if (!pid) game.inPortal = null; }
  if (p.dead && p.deadT > 1.2 && !game.arena && !game.pocket && !game.pvp && !game.state.online) game.mode = 'dead';
  game.scene.follow(game._kiep && game.camFocus ? game.camFocus : p, dt);

  // mốc kịch bản trong phòng ngủ
  if (game.scene.id === 'phong') {
    const F = game.state.flags, bed = SCENES.phong.bed;
    if (F.prologue_done && !F.saw_body && Math.hypot(p.x - bed.x, p.y - 730) < 190) soulMeetsBody();
    else if (F.woke && !F.fell && p.y > 860) fallAndSystem();
  }
  if (game.scene.id === 'matinh') {
    const F = game.state.flags, td = SCENES.matinh.tuduong;
    if (F.went_out && !F.met_sisters && Math.hypot(p.x - 1400, p.y - 1000) < 280) meetSisters();
  }
  if (game.scene.id === 'tuduong_ngoai') {
    const F = game.state.flags;
    if (F.ch3_go && !F.in_tuduong && p.y < 1720) tuDuong();
  }
  if (!game.cutscene && !ui.dialog) {
    const F = game.state.flags, id = game.scene.id;
    if (id === 'hydong' && F.ch5_start && !F.ch5_done) hallCh5();
    else if (id === 'hydong' && F.heard_tale && F.nbc_2 && !F.c7_plan) hallCh7();
    else if (id === 'vanson' && F.rivals3 && !F.ch7_night) chapter7Night();
    else if (id === 'tongchu_phong' && F.c10_write && !F.ch10_done) tongchuRoom();
    else if (id === 'phong' && F.ch11_done && !F.c12_1) phongCh12();
    else if (id === 'diep_phong' && F.c12_diep && !F.ch12_done) diepRoom();
    else if (id === 'vandai' && F.c13_points && !F.ch13_done) vandaiCh13();
    else if (id === 'vandai' && F.ch13_done && !F.c14_go) vandaiCh14();
    else if (id === 'vandai' && F.ch14_done && !F.c15_start) vandaiCh15();
    else if (id === 'matinh' && F.c16_1 && !F.c16_go && Math.hypot(p.x - 1200, p.y - 1230) < 150) gateCh16();
    else if (id === 'vanson' && F.ch7_night && !F.ch7_lure && Math.hypot(p.x - SCENES.vanson.rung.x, p.y - SCENES.vanson.rung.y) < 330) chapter7Forest();
  }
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
canvas.addEventListener('wheel', e => { e.preventDefault(); if (game.mode !== 'play') return; if (ui.panel || ui.saves || ui.map || ui.quiz || ui.menu) { ui.scroll = Math.max(0, (ui.scroll || 0) + e.deltaY * 0.6); return; } setZoomMul(game.zoomMul * (e.deltaY < 0 ? 1.1 : 1 / 1.1)); }, { passive: false });

// mục tiêu nhiệm vụ hiện tại để đặt dấu chỉ đường
// mục tiêu cho nút chỉ đường: nhiệm vụ hiện tại, hoặc thứ chưa làm trong bí cảnh, hoặc lối ra gần nhất
function guideTarget() {
  const p = game.player, sc = game.scene, st = game.state;
  const qt = questTarget(); if (qt) return { x: qt.x, y: qt.y, label: qt.label || 'Mục tiêu nhiệm vụ' };
  let best = null, bd = 1e9;
  const consider = (x, y, label) => { const d = Math.hypot(x - p.x, y - p.y); if (d < bd) { bd = d; best = { x, y, label }; } };
  for (const s of sc.def.spots2 || []) if (!st.done[s.id] && !s.hidden && s.kind !== 'gate') consider(s.x, s.y, s.label);
  // không chỉ tới rương báu (người chơi tự tìm)
  if (best) return best;
  for (const g of sc.def.portals || []) if (portalOn(g, st.flags)) consider(g.x, g.y, g.label || 'Lối đi');
  return best;
}
function drawGuide(ctx) {
  const OL = game.state && game.state.online;
  if (!ui.guide || (!OL && ui.hideQuest) || game.cutscene || ui.dialog || ui.panel || !game.player) return;
  const t = OL ? (globalThis.__omGuide && globalThis.__omGuide(game)) : guideTarget(); if (!t) return;
  try { drawPathGuide(ctx, game, t); } catch (e) { if (!drawGuide.err) { drawGuide.err = 1; console.warn('guide', e); } }   // lối đi theo đường thật (guide.js) — chỉ hiển thị, không tự đi
}
function questTarget() {
  if (game.zones && game.zones.length && !game.scene.indoor) return { x: game.zones[0].x, y: game.zones[0].y, low: true };
  const cq = currentQuest(game.state); if (!cq) return null;
  const f = cq.step.flag, sc = game.scene, id = sc.id;
  const door = id === 'phong' ? { ...sc.def.portals[0], low: true } : null;
  if (f === 'saw_body') return { x: SCENES.phong.bed.x, y: 700, low: true };
  if (f === 'fell' || (f === 'went_out' && id === 'phong')) return door;
  if (f === 'met_sisters' && id === 'matinh') return { x: 1400, y: 1000 };
  if (f === 'beat_bullies') return game.enemies.find(e => e.group === 'bully' && !e.dead);
  if (f === 'in_tuduong' && id === 'matinh') return { x: 1200, y: 640, r: 1 };
  if (f === 'in_tuduong' && id === 'tuduong_ngoai') return { x: 600, y: 1560, low: true };
  const toPortal = to => { const g = sc.def.portals.find(p => p.to === to && (!p.when || game.state.flags[p.when])); return g && { ...g, low: true }; };
  if ((f === 'ch5_done' || f === 'healed_father' || f === 'c7_plan') && id === 'taphu') return toPortal('hydong');
  if ((f === 'ch5_done' || f === 'c7_plan') && id === 'vanson') return toPortal('taphu');
  if (f === 'healed_father' && id === 'hydong') return game.npcs.find(n => n.def.act === 'father');
  if ((f === 'heard_tale' || f === 'rivals3' || f === 'ch7_lure') && id === 'hydong') return toPortal('taphu');
  if ((f === 'heard_tale' || f === 'rivals3' || f === 'ch7_lure') && id === 'taphu') return toPortal('vanson');
  if (f === 'heard_tale' && id === 'vanson') return game.npcs.find(n => n.def.act === 'tale');
  if (f === 'ch7_lure' && id === 'vanson') return { ...SCENES.vanson.rung, r: 1 };
  if (f === 'rivals3') {
    const p = game.player; let best = null, bd = 1e9;
    for (const n of game.npcs) if (n.def.key && !game.state.recruited[n.def.key]) { const d = dist(p, n); if (d < bd) { bd = d; best = { x: n.x, y: n.y, low: true }; } }
    return best;
  }
  if (f === 'boss_dead') return game.enemies.find(e => e.d.boss && !e.dead);
  const mt = (to) => { const g = SCENES.matinh.portals.find(p => p.to === to); return g && { ...g, low: true }; };
  if (f === 'c10_sold' && id === 'matinh') return game.npcs.find(n => n.def.act === 'sellbook');
  if (f === 'ch10_done' && id === 'matinh') return mt('tongchu_phong');
  if ((f === 'ch11_done' || f === 'c12_beat') && id === 'matinh') return game.enemies.find(e => e.group === 'bully' && !e.dead);
  if (f === 'c12_1' && id === 'matinh') return mt('phong');
  if (f === 'ch12_done' && id === 'matinh') return mt('diep_phong');
  if ((f === 'ch10_done' || f === 'c12_1' || f === 'ch12_done') && id !== 'matinh' && sc.def.portals.length) return { ...sc.def.portals[0], low: true };
  if (f === 'c16_go' && id === 'matinh') return { x: 1200, y: 1230, low: true };
  if ((f === 'c16_go') && id !== 'matinh' && sc.def.portals.length) return { ...sc.def.portals[0], low: true };
  if ((f === 'c18_wave' || f === 'cm_tqt1') && id.startsWith('cm_')) { const e = game.enemies.find(e => !e.dead); if (e) return e; }
  if (f === 'ch18_done' && id === 'cm_cang') return { ...SCENES.cm_cang.escape, low: true };
  // chương 13–15: mọi việc diễn ra ở Vân Đài
  if (['ch13_done', 'c14_spar', 'ch15_done'].includes(f)) {
    if (id === 'matinh') return mt('vandai');
    if (id === 'vandai') { const e = game.enemies.find(e => !e.dead); return e || null; }
    if (sc.def.portals.length) return { ...sc.def.portals[0], low: true };
  }
  return null;
}

// mũi tên chỉ kẻ địch còn sống nằm ngoài khung nhìn + số kẻ địch còn lại
function drawFoeArrows(ctx) {
  if (game.state && game.state.online) return;   // bản Online: bãi quái đông, không cần mũi tên/đếm địch
  const alive = game.enemies.filter(e => !e.dead && !e.yielded && !e.ch.hidden && e.group !== 'rock' && e.group !== 'admin');
  if (!alive.length) return;
  const t = performance.now() / 300;
  for (const e of alive) {
    const [sx, sy] = game.scene.toScreen(e.x, e.y - 50);
    if (sx > 30 && sx < W - 30 && sy > 70 && sy < H - 40) continue;
    const cx = W / 2, cy = H / 2, a = Math.atan2(sy - cy, sx - cx);
    const k = Math.min((W / 2 - 46) / Math.abs(Math.cos(a) || 1e-6), (H / 2 - 56) / Math.abs(Math.sin(a) || 1e-6));
    const x = cx + Math.cos(a) * k, y = cy + Math.sin(a) * k;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.globalAlpha = 0.75 + Math.sin(t) * 0.2;
    ctx.fillStyle = '#e0423f'; ctx.strokeStyle = '#2a0d0d'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-10, -11); ctx.lineTo(-4, 0); ctx.lineTo(-10, 11); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  if (alive.length <= 12 && !game.pocket) {
    ctx.save(); ctx.font = '600 18px serif'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(20,12,8,0.6)';
    const txt = `Kẻ địch còn lại: ${alive.length}`, w = ctx.measureText(txt).width + 26;
    ctx.fillRect(W / 2 - w / 2, 86, w, 28); ctx.fillStyle = '#ffd9a8'; ctx.fillText(txt, W / 2, 106); ctx.restore();
  }
}
function drawSpots(g) {
  const st = game.state, t = performance.now() / 1000;
  for (const s of game.scene.def.spots2 || []) {
    if ((st.done && st.done[s.id]) || s.kind === 'tuong') continue;
    const near = Math.hypot(game.player.x - s.x, game.player.y - s.y);
    if (s.hidden && near > 260) continue;
    const a = s.hidden ? Math.max(0, 1 - near / 260) * 0.7 : 0.55;
    g.save(); g.globalCompositeOperation = 'lighter';
    if (s.kind === 'gate') { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const k = (t * 0.4 + i / 3) % 1; g.strokeStyle = `rgba(150,200,255,${0.6 * (1 - k)})`; g.lineWidth = 3; g.beginPath(); g.ellipse(s.x, s.y - 10, 50 + k * 90, (50 + k * 90) * 0.42, 0, 0, 7); g.stroke(); } g.restore(); }
    const col = s.kind === 'bia' ? '255,220,140' : s.hidden ? '180,255,220' : '160,210,255';
    const gl = g.createRadialGradient(s.x, s.y - 10, 4, s.x, s.y - 10, 70); gl.addColorStop(0, `rgba(${col},${a * (0.6 + Math.sin(t * 3) * 0.3)})`); gl.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = gl; g.beginPath(); g.ellipse(s.x, s.y - 10, 70, 30, 0, 0, 7); g.fill();
    if (Math.random() < 0.12) particle(s.x + (Math.random() - 0.5) * 60, s.y - 10, { vx: 0, vy: -40, g: -10, life: 0.8, size: 3, col: col.split(',').map(Number), shape: 'ember' });
    g.restore();
  }
}
function drawChest(g, c) {
  const t = performance.now() / 1000, open = c.free;
  g.save(); g.translate(c.x, c.y);
  // hào quang
  g.globalCompositeOperation = 'lighter';
  const gl = g.createRadialGradient(0, -20, 4, 0, -20, 90); gl.addColorStop(0, `rgba(255,210,110,${open ? 0.45 + Math.sin(t * 4) * 0.15 : 0.18})`); gl.addColorStop(1, 'rgba(255,180,60,0)');
  g.fillStyle = gl; g.beginPath(); g.ellipse(0, -20, 90, 60, 0, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over';
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(0, 2, 40, 12, 0, 0, 7); g.fill();
  if (c.book) {
    // sách bí kíp lơ lửng
    const im = assets.img.ic_book, y = -50 + Math.sin(t * 2.5) * 6; if (im) g.drawImage(im, -26, y - 26, 52, 52);
  } else {
    // rương gỗ viền vàng
    const w = 64, h = 40;
    const bg = g.createLinearGradient(0, -h, 0, 0); bg.addColorStop(0, '#8a4b22'); bg.addColorStop(1, '#4e2610');
    g.fillStyle = bg; g.fillRect(-w / 2, -h, w, h);
    g.fillStyle = '#5e2f14'; g.beginPath(); g.moveTo(-w / 2, -h); g.quadraticCurveTo(0, -h - 26, w / 2, -h); g.closePath(); g.fill();
    g.fillStyle = '#e2b54a'; g.fillRect(-w / 2, -h - 2, w, 5); g.fillRect(-w / 2 + 8, -h - 18, 6, h + 18); g.fillRect(w / 2 - 14, -h - 18, 6, h + 18); g.fillRect(-6, -h + 6, 12, 14);
    g.strokeStyle = '#2a1408'; g.lineWidth = 2; g.strokeRect(-w / 2, -h, w, h);
  }
  if (open) { g.font = `bold 16px ${FONT}`; g.textAlign = 'center'; g.fillStyle = '#ffe7a8'; g.fillText('E · mở rương', 0, -96); }
  g.restore();
}
// màn chọn nhân vật (Chơi mới: bắt đầu với nhân vật đã chọn · Nhân vật: đổi người điều khiển cho bản lưu đang có)
function drawHeroSelect(ctx, sv) {
  const hs = ui.heroSel, t = performance.now() / 1000, bg = assets.img.title_bg;
  if (bg) { const k = Math.max(W / bg.width, H / bg.height); ctx.drawImage(bg, (W - bg.width * k) / 2, (H - bg.height * k) / 2, bg.width * k, bg.height * k); }
  ctx.fillStyle = 'rgba(10,4,12,0.78)'; ctx.fillRect(0, 0, W, H);
  const T = (s, x, y, size, col, al = 'center', bold = true) => { ctx.font = `${bold ? '800 ' : ''}${size}px ${FONT}`; ctx.textAlign = al; ctx.fillStyle = col; ctx.fillText(s, x, y); ctx.textAlign = 'left'; };
  T(hs.mode === 'new' ? 'Chọn nhân vật' : 'Đổi nhân vật cho bản lưu', W / 2, 62, 34, '#ffe7a8');
  T('Cốt truyện vẫn là của Tạ Diệm: hắn đi cùng và có mặt trong mọi cảnh. Bạn điều khiển nhân vật đã chọn khi đi lại và chiến đấu.', W / 2, 92, 15, '#e8d6ad', 'center', false);
  const cw = 196, ch = 300, gap = 8, x0 = (W - HERO_IDS.length * (cw + gap) + gap) / 2, y0 = 118;
  HERO_IDS.forEach((id, i) => {
    const Hh = HEROES[id], x = x0 + i * (cw + gap), on = hs.sel === id, hov = input.mouse.x > x && input.mouse.x < x + cw && input.mouse.y > y0 && input.mouse.y < y0 + ch;
    ctx.save(); ctx.fillStyle = on ? 'rgba(90,40,60,0.92)' : hov ? 'rgba(60,34,44,0.9)' : 'rgba(30,20,24,0.88)'; ctx.fillRect(x, y0, cw, ch);
    ctx.strokeStyle = on ? `rgb(${Hh.col.join(',')})` : 'rgba(200,170,110,0.5)'; ctx.lineWidth = on ? 3 : 1.5; ctx.strokeRect(x + 1, y0 + 1, cw - 2, ch - 2); ctx.restore();
    const A = atlases[Hh.walk]; if (A) { const fr = on ? (t * 8) % 8 : 0; if (!on && A.m.anims.idle) A.draw(ctx, 'idle', 0, t * 6, x + cw / 2, y0 + 228, 1.05); else A.draw(ctx, 'walk', on ? Math.floor(t * 0.7) % 8 : 0, fr, x + cw / 2, y0 + 228, 1.05); }
    T(Hh.name, x + cw / 2, y0 + 256, 19, on ? '#ffe7a8' : '#f3e3c0');
    T(Hh.sub, x + cw / 2, y0 + 280, 11.5, '#cbb894', 'center', false);
    ui.buttons.push({ x, y: y0, w: cw, h: ch, onClick: () => { hs.sel = id; } });
  });
  const Hs = HEROES[hs.sel], bx = 120, by = y0 + ch + 22;
  ctx.fillStyle = 'rgba(30,20,24,0.88)'; ctx.fillRect(bx - 20, by - 6, W - 2 * bx + 40, 174);
  T(Hs.name + ' · ' + Hs.sub, bx, by + 22, 19, `rgb(${Hs.col.join(',')})`, 'left');
  T(Hs.desc, bx, by + 44, 14, '#efe2c4', 'left', false);
  { const C = HERO_CLS[hs.sel] || HERO_CLS.tadiem; T(`${C.name} · mạnh: ${C.pros.slice(0, 3).join(', ')} · yếu: ${C.cons.join(', ')}`, bx, by + 64, 13, `rgb(${C.col.join(',')})`, 'left', false); }
  const keys = hs.sel === 'tadiem' ? [['J', 'Quyền cước'], ['K', 'Hoa Gian Kiếm Chỉ'], ['L', 'Niết Bàn Chỉ'], ['F', 'Thiên Quan Thủ'], ['G', 'Thiên Ma Cực Lạc công']]
    : [['J', Hs.j.name], ['K', Hs.k.name], ['L', Hs.l.name], ['F', Hs.f.name], ['G', Hs.g.name]];
  keys.forEach(([k, n], i) => { const cx = bx + (i % 3) * 360, cy = by + 82 + Math.floor(i / 3) * 28; T(k, cx, cy, 15, GOLD_C, 'left'); T(n, cx + 26, cy, 15, '#f3e9d2', 'left', false); });
  { const S = SIG[hs.sel]; if (S) T(`Hiệu ứng riêng: ▲ ${STATUS[S.buff[0]].name} (tung G gia thân) · ▼ ${STATUS[S.debuff[0]].name} (đánh trúng có tỉ lệ gieo lên địch)`, bx, by + 136, 13.5, '#ffb8a0', 'left', false); }
  T(hs.sel === 'tadiem' ? 'Chiêu của Tạ Diệm mở dần theo tiến độ truyện.' : 'Bộ chiêu thứ nhất (J K L F G) là độc quyền của nàng, dùng được ngay; bộ chiêu thứ hai (Z X C V) dùng chung. Đổi nhân vật trong Cài đặt.', bx, by + 156, 13, '#bfae8a', 'left', false);
  button(ctx, hs.mode === 'new' ? 'Bắt đầu' : hs.mode === 'game' ? 'Đổi nhân vật' : 'Chọn và tiếp tục', W / 2 + 10, H - 56, 220, 42, () => {
    const id = hs.sel; ui.heroSel = null;
    if (hs.mode === 'game') { game.swapHero(id); return; }
    if (hs.mode === 'new') { clearSave(); game.state = newState(); game.state.hero = id; save(game.state); loadScene('phong', 'start'); game.mode = 'play'; prologue(); }
    else { const s = load(); if (s) { s.hero = id; save(s); startFrom(s); } }
  }, { primary: true, size: 18 });
  button(ctx, 'Quay lại', W / 2 - 230, H - 56, 200, 42, () => { ui.heroSel = null; }, { size: 17 });
}
const GOLD_C = '#f0c674';
// lỗi vẽ không bao giờ được làm đen màn: gỡ trạng thái canvas dở dang (giữ nguyên phần đã vẽ), đóng phần lỗi và báo ra
function unwind() { for (let i = 0; i < 24; i++) ctx.restore(); ctx.beginPath(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.shadowBlur = 0; }
const ERRAT = {};
function guard(tag, fn, onErr) {
  const n = ui.buttons.length;
  try { ctx.save(); fn(); ctx.restore(); }
  catch (e) { console.error(tag, e); unwind(); ui.buttons.length = n; if (onErr) onErr();
    const now = performance.now(); if (!(now - ERRAT[tag] < 6000)) { ERRAT[tag] = now; toast(`Lỗi hiển thị ${tag}: ${String((e && e.message) || e).slice(0, 80)}`, false); } }
}
function render() {
  ui.buttons = [];
  if (game.mode === 'loading') return;
  if (game.mode === 'title') {
    const sv = load();
    if (ui.olLoading) { drawLoading(NOT.xong ? 0.96 + 0.03 * Math.sin(performance.now() / 500) : NOT.d / Math.max(1, NOT.n) * 0.95); return; }
    if (ui.heroSel) { drawHeroSelect(ctx, sv); return; }
    if (ui.olCreate) { drawOlCreate(ctx, game, (cls, nm) => { const s = newOlState(cls); if (nm) s.ol.nm = nm; if (ui.olCreate.slot != null) olUseChar(ui.olCreate.slot); ui.olCreate = null; ui.olChars = null; save(s); startFrom(s); }, () => { ui.olCreate = null; }); return; }
    if (ui.olSv) { drawSv(ctx, { onVao: () => { ui.olSv = null; ui.olChars = {}; }, onBack: () => { ui.olSv = null; } }); return; }
    if (ui.olChars) { drawOlChars(ctx, game, ui.olChars.list || (ui.olChars.list = olListChars()), { acc: curAcc(),
      onPlay: i => { const s = loadOnline(i); if (!s) return; olUseChar(i); ui.olChars = null; startFrom(s); }, onCreate: i => { ui.olCreate = { slot: i }; },
      onDelete: i => { olDeleteChar(i); ui.olChars.list = null; }, onRename: (i, v) => { const s = loadOnline(i); if (!s) return; olUseChar(i); s.ol.nm = v; save(s); ui.olChars.list = null; }, onBack: () => { ui.olChars = null; }, sv: svTen(svNow()), onSv: () => { ui.olChars = null; ui.olSv = 1; } }); return; }
    // BẢN ONLINE: bản đồ khởi đầu mới, tiến trình riêng
    const ol = loadOnline(), chonSv = () => { ui.olSv = 1; };
    const acc = curAcc();
    const login = () => {
      if (acc) return chonSv(); return showAcc(chonSv, chonSv, () => {}); };
    const accMenu = () => showAcc(chonSv, () => { useAcc(''); chonSv(); }, () => {});
    if (OL_ONLY) {   // trang Online: chỉ có lối vào bản Online và nút sang bản cốt truyện
      drawTitle(ctx, false, null, null, null, null, [
        [acc ? `Vào game · ${acc}` : 'Đăng nhập / tạo tài khoản', login, true],
        ...(ol ? [[`Chơi tiếp · cấp ${ol.ol.lv} · ${svNow().so ? svNow().n : 'mã ' + svNow().ma}`, () => startFrom(loadOnline())]] : []),
        [acc ? 'Đổi tài khoản / mã máy' : 'Tài khoản & mã máy', accMenu],
        ['Cài phím', () => { ui.keys = {}; }],
        ['Bản cốt truyện (Off)', () => { location.href = LINK.off; }]]); drawTiengHang(ctx);
    } else {
      drawTitle(ctx, !!sv, () => { ui.heroSel = { mode: 'new', sel: 'tadiem' }; },
        () => startFrom(load()), () => { ui.heroSel = { mode: 'cont', sel: (sv && sv.hero) || 'tadiem' }; }, sv && HEROES[sv.hero || 'tadiem'] ? HEROES[sv.hero || 'tadiem'].name : 'Tạ Diệm');
      if (window.__OFFLINE_PAGE) button(ctx, '⚔ Sang bản Online', W - 340, 34, 310, 48, () => { location.href = LINK.on; }, { primary: true, size: 16 });
      else {
        button(ctx, acc ? `⚔ Bản Online · ${acc}${ol ? ' · cấp ' + ol.ol.lv : ''}` : '⚔ Bản Online · đăng nhập / tài khoản', W - 340, 34, 310, 48, login, { primary: true, size: 16 });
        if (ol) button(ctx, `Online · chơi tiếp ${ol.ol.lv ? 'cấp ' + ol.ol.lv : ''}`, W - 340, 88, 310, 32, () => startFrom(loadOnline()), { size: 13 });
        button(ctx, acc ? 'Đổi tài khoản / mã chuyển máy' : 'Tài khoản & mã chuyển máy', W - 340, ol ? 126 : 88, 310, 30, accMenu, { size: 13 });
      }
    }
    // chọn độ khó ngay ở màn hình đầu
    DIFF_NAME.forEach((nm, i) => button(ctx, nm, W / 2 - 200 + i * 128, H - 64, 116, 34, () => setDiff(i), { primary: DIFF.i === i, size: 15 }));
    ctx.save(); ctx.font = `14px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = '#f0d9a0'; ctx.fillText('Độ khó · Địa ngục: boss có thêm nhiều chiêu ngoài truyện', W / 2, H - 76); ctx.restore();
    if (ui.saves) drawSaves(ctx, game);
    if (ui.keys) drawKeys(ctx, game);
    return;
  }
  ctx.save();
  // rung màn hình: biên độ nhỏ, dao động mượt (không giật ngẫu nhiên từng khung)
  if (fx.shake > 0) { const a = Math.min(fx.shake, 14) * 0.28, t = performance.now() / 1000; ctx.translate(Math.sin(t * 41) * a, Math.cos(t * 33) * a * 0.6); }
  const full = ['city', 'crash', 'void', 'world', 'tuduong', 'vs_city', 'still'].includes(cine.mode);
  const memory = cine.mode === 'memory' || cine.mode === 'memory_room';
  const actors = cine.mode === 'memory' ? cine.actors : cine.mode === 'memory_room' ? game.extras : [...game.npcs, ...game.enemies, ...game.allies, ...game.extras, ...petActors(), ...(game.state && game.state.online ? [...olPetActors(), ...netActors(game), ...(game.state && game.state.online && globalThis.__olSteleActors ? globalThis.__olSteleActors(game) : []), ...(globalThis.__olLootActors ? globalThis.__olLootActors() : []), ...globalThis.__olBotActors(), ...globalThis.__olInstActors(), ...globalThis.__olLmActors(), ...HX.act.flatMap(f => f(game)), ...HX_TOP] : []), ...heroActors(game), ...wbActors(game), ...chieuActors(game), ...(btActor(game) ? [btActor(game)] : []), game.player];
  const S = cine.mode === 'memory' ? cine.memScene : game.scene;
  if (memory) ctx.filter = 'sepia(0.85) brightness(0.88) contrast(1.05)';
  if (full) drawCine(ctx);
  else if (game._kiep && game._kiep.still && kiepHides(game)) ctx.drawImage(game._kiep.still, 0, 0);   // tranh thủy mặc đã mở hết: nền đứng yên, khỏi vẽ lại cả bản đồ
  else S.draw(ctx, game._kiep ? (kiepHides(game) ? [] : [game.player]) : actors, (g) => {   // độ kiếp: không NPC, quái đứng xem
    if (!game.cutscene) for (const c of game.chests || []) drawChest(g, c);
    for (const it of game.items || []) drawItem(g, it);
    drawDaoWorld(g, game);
    if (globalThis.__olGround) globalThis.__olGround(g);
    if (globalThis.__olVlGround) globalThis.__olVlGround(g);
    if (globalThis.__olBuocGround) globalThis.__olBuocGround(g);
    if (globalThis.__olInstGround) globalThis.__olInstGround(g);
    if (globalThis.__olLmGround) globalThis.__olLmGround(g);
    if (game.state && game.state.online) for (const f of HX.ground) f(g, game);
    if (globalThis.__olBossGround) globalThis.__olBossGround(g);
    if (game.state && game.state.online) { drawOmGround(g, game); }
    drawSpots(g);
    if (game._kiep) guard('độ kiếp', () => drawKiepGround(g, game), () => kiepAbort(game));
    // dưới chân: cổng xuyên giới
    for (const pt of game.scene.indoor ? [] : game.scene.def.portals) {
      const t = performance.now() / 1000;
      if (pt.tele && globalThis.__olTeleDraw) { globalThis.__olTeleDraw(g, pt, t); continue; }   // trận truyền tống: vòng thái cực xoay
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) {
        const k = (t * 0.5 + i / 3) % 1;
        g.strokeStyle = `rgba(190,140,255,${0.5 * (1 - k)})`; g.lineWidth = 3;
        g.beginPath(); g.ellipse(pt.x, pt.y - 40, 40 + k * 70, (40 + k * 70) * 0.45, 0, 0, Math.PI * 2); g.stroke();
      }
      g.restore();
    }
  }, (g) => {
    for (const pr of game.projectiles) pr.draw(g);
    for (const b of game.eproj || []) b.draw(g);
    drawFx(g, game.scene.def.depth ? y => game.scene.scaleAt(y) : null);
    if (globalThis.__olTop) globalThis.__olTop(g);
    const onl = game.state && game.state.online; for (const pt of game.scene.indoor ? [] : game.scene.def.portals) { g.save(); g.globalAlpha = onl ? 0.3 : pt.tele ? 0.3 : 0.55; g.globalCompositeOperation = 'lighter'; const im = assets.img.vfx_15; g.drawImage(im, pt.x - im.width * 0.4, pt.y - (onl ? im.height * 0.86 : 330), im.width * 0.8, im.height * 0.9); g.restore(); }
  }, game.player);
  ctx.filter = 'none';
  ctx.restore();
  const OL = !!(game.state && game.state.online);
  if (!full && !memory && !game._kiep) for (const n of game.npcs) {
    const rec = n.def.key && game.state.recruited[n.def.key];
    drawLabel(ctx, game, n.x, n.y - 118 * game.scene.scaleAt(n.y), n.label, rec ? '#8fc79a' : '#f3e9d2');
    if (n.def.key && !rec) drawLabel(ctx, game, n.x, n.y - 140 * game.scene.scaleAt(n.y), '!', '#ffe08a');
  }
  if (!full && !memory && !game._kiep) drawWorldBossTag(ctx, game);
  // nhãn cảnh giới trên đầu kẻ địch: đỏ = cao hơn ta, vàng = ngang, xám = thấp hơn
  if (!full && !memory && !game._kiep) for (const e of game.enemies) {
    if (e.dead || e.realmL == null || e.isHero) continue;   // người: tên đã nằm trên thanh máu
    { const V = gfx.view0; if (V && (e.x < V[0] - 120 || e.x > V[2] + 120 || e.y < V[1] - 20 || e.y > V[3] + 260)) continue; }
    if (e.olName) { const d = e.olLv - ((game.state.ol && game.state.ol.lv) || 1), th = e.atlas && e.atlas.topH ? e.atlas.topH() : null, hy = e.y - ((th ? th * (e.scale || 0.85) + 12 : 132 * e.scale)) * game.scene.scaleAt(e.y);
      drawLabel(ctx, game, e.x, hy, e.olName, d >= 5 ? '#ff7a7a' : d >= 1 ? '#ffd08a' : d > -5 ? '#f3e9d2' : '#9a9a9a'); continue; }
    const pl = game.player.realmL, col = pl == null ? '#f3e9d2' : e.realmL > pl ? '#ff7a7a' : e.realmL === pl ? '#ffe08a' : '#b9ab8e';
    drawLabel(ctx, game, e.x, e.y - 132 * e.scale * game.scene.scaleAt(e.y), (e.olName ? e.olName + ' · ' : '') + rankName(e.realmL, game.scene.def.world) + (pl != null && e.realmL > pl ? '  ▲' + (e.realmL - pl) : ''), col);
  }
  const qt = !OL && game.mode === 'play' && !game.cutscene && !full && questTarget();
  if (OL && !full && game.mode === 'play' && !game._kiep && !game._inst) drawOmMarks(ctx, game);
  if (qt) {
    const bob = Math.sin(performance.now() / 220) * 6, im = assets.img.ui_b_8;
    const [sx, sy0] = game.scene.toScreen(qt.x, qt.y - (qt.low ? 140 : qt.r ? 300 : 175)), sy = sy0 + bob;
    if (sx > -40 && sx < W + 40 && sy > -40 && sy < H + 40) ctx.drawImage(im, sx - 32, sy - 18, 64, 36);
  }
  if (game.near && !ui.dialog && !game.cutscene && game.mode === 'play' && !ui.panel && !ui.map && !game._kiep) {
    const o = game.near.o;
    drawPrompt(ctx, game, o.x, o.y - (game.near.kind === 'npc' ? 150 * game.scene.scaleAt(o.y) : game.scene.indoor ? 60 : 120), game.near.kind === 'npc' ? `Nói chuyện · ${o.label}` : '⇧ ' + o.label, game.near.kind === 'npc' ? 'E' : null);
    // NPC chính trong cốt truyện: xem thông tin nhân vật (phím O hoặc bấm nút)
    if (game.near.kind === 'npc') { const S = globalThis.__sect, key = S && S.npcKey(o); if (key) { const [sx, sy] = game.scene.toScreen(o.x, o.y - 150 * game.scene.scaleAt(o.y)); button(ctx, 'ⓘ Thông tin (O)', sx - 70, sy + 18, 140, 26, () => { ui.npcInfo = key; }, { size: 12 }); if (input.hit('o')) ui.npcInfo = key; } }
  }
  if (game.spot && !ui.dialog && !game.cutscene && game.mode === 'play' && !ui.panel && !ui.quiz && !game._kiep) {
    const s = game.spot; drawPrompt(ctx, game, s.x, s.y - (s.kind === 'bia' ? 150 : s.kind === 'tuong' ? -8 : 110), s.need && !game.state.done[s.need] ? s.label + ' (bị khóa)' : s.kind === 'hai' ? haiLabel(game.state.ol, s) : s.kind === 'tuong' ? tuongLabel(game.state.ol) : s.label, 'E');
  }
  if (!full && !memory && (gfx.anim || !OL)) drawWeather(ctx, W, H);
  if (!full && !memory && game.mode === 'play' && !game.pocket && !game._kiep && !game._inst && !game._dg) drawGuide(ctx);
  if (!full && !OL) { drawHUD(ctx, game); drawAutoBtns(ctx, game); drawBtBtn(ctx, game); }
  if (!full && !memory && game.mode === 'play' && !game.cutscene && !game._kiep) drawFoeArrows(ctx);
  drawTraining(ctx);
  drawOverlay(ctx, game);
  if (game.mode === 'play' && !game.cutscene && !ui.panel && !game._kiep) { if (OL) { guard('giao diện', () => { ghimTap(game); for (const f of HX.lab) f(ctx, game); drawOwnTitle(ctx, game); drawBotLabels(ctx, game); drawNetLabels(ctx, game); drawOnlineHud(ctx, game); drawChat(ctx, game); }); guard('thăng cấp', () => drawLevelFx(ctx, game, 1 / 60)); } else { drawDaoHud(ctx, game); drawPetHud(ctx, game); drawBCHud(ctx, game); drawAdminHud(ctx, game); } }
  drawArenaHud(ctx, game);
  if (!ui.panel) drawPvpHud(ctx, game);
  if (ui.panel === 'olchar' || ui.panel === 'olgear') { ui.bagTab = ui.panel === 'olchar' ? 'attr' : 'bag'; ui.panel = 'olbag'; }
  if (ui.panel) guard('bảng', () => { if (ui.panel === 'olbag') drawBagPanel(ctx, game); else if (ui.panel === 'olchar') drawOlChar(ctx, game); else if (ui.panel === 'olskill') drawOlSkill(ctx, game); else if (ui.panel === 'olmain') drawOmLog(ctx, game); else if (ui.panel === 'olshop') drawOlShop(ctx, game); else if (ui.panel === 'olgem') drawGemPanel(ctx, game); else if (ui.panel === 'oldg') drawDgPanel(ctx, game); else if (ui.panel === 'olgift') drawGiftPanel(ctx, game); else if (ui.panel === 'olgear') drawOgPanel(ctx, game); else if (ui.panel === 'olquest') drawOqPanel(ctx, game); else if (ui.panel === 'olparty' || ui.panel === 'olban') drawBanPanel(ctx, game); else if (ui.panel === 'olclan') drawBangPanel(ctx, game); else if (ui.panel === 'olpet') drawOlPetPanel(ctx, game); else if (ui.panel === 'oltitle') drawTitlePanel(ctx, game); else if (ui.panel === 'olvital') drawVitalPanel(ctx, game); else if (ui.panel === 'ollevel') drawLevelPanel(ctx, game); else if (OLC[ui.panel]) OLC[ui.panel](ctx, game); else drawPanel(ctx, game); }, () => { ui.panel = null; });
  if (ui.quiz) drawQuiz(ctx, game);
  if (ui.menu) drawMenu(ctx, game);
  drawDialog(ctx);
  if (ui.map) drawMap(ctx, game);
  if (ui.npcInfo && globalThis.__sect) { globalThis.__sect.drawNpcInfo(ctx, game, W, H); if (input.hit('escape')) ui.npcInfo = null; }
  if (ui.heroSel) drawHeroSelect(ctx, null);
  if (game.mode === 'dead' && !game.arena && !game.pocket && !game.pvp) overlay('Trọng thương', 'Tạ Diệm gục ngã. Hệ thống đưa ký chủ về điểm xuất phát.', 'Thử lại', () => {
    const F = game.state.flags;
    if (F.met_sisters && !F.beat_bullies) delete F.met_sisters;   // đánh lại ba tên đồng môn
    if ((F.ch7_lure && !F.boss_dead) || (F.c11_token && !F.ch11_done) || (F.c12_1 && !F.c12_beat) || (F.c14_go && !F.c14_spar) || (F.c15_start && !F.ch15_done) || (F.c16_go && !F.ch60_done)) { game.player.hp = game.player.maxHp; game.enemies = []; game.allies = []; game.mode = 'play'; resumeStory(); return; }
    loadScene(game.state.scene, game.state.scene === 'matinh' ? 'return' : 'start'); game.mode = 'play';
  });
  if (ui.saves) drawSaves(ctx, game);
  if (ui.keys) drawKeys(ctx, game);
  if (game._kiep && game.mode === 'play') guard('độ kiếp', () => drawKiep(ctx, game), () => kiepAbort(game));
  // bản Online không vẽ HUD truyện nên phải tự vẽ thông báo (nằm trên cả các bảng)
  // khi đang mở bảng thì thông báo nằm sát đáy để không che nút trên đầu bảng
  if (OL && !game._kiep) guard('tin server', () => { if (ui.panel) { if (ui.the) drawThe(ctx, game); else if (ui.phuX) drawPhuTong(ctx, game); } else ui.the = ui.phuX = null; hdTick(game); drawHd(ctx, game); drawNews(ctx, game); drawAsk(ctx, game); });
  if (OL && !game._kiep) guard('thông báo', () => { if (ui.panel) drawToasts(ctx, 4, 0, 1); else { drawToasts(ctx, ((game._bossHud || 0) > performance.now() - 250 ? 70 : 0) + (newsOn() ? 128 : 96)); drawNotes(ctx); } });   // có thanh máu boss, dải tin chạy thì lùi xuống dưới
  if (game.mode === 'end') { const last = Math.max(80, ...Object.keys(game.state.flags).map(k => +(k.match(/^ch(\d+)_done$/) || [])[1] || 0)); overlay('Hết chương ' + last, 'Phần tiếp theo đang được viết. Có thể lưu game rồi quay lại sau.', 'Đóng', () => { game.mode = 'play'; }); }
}

function overlay(title, sub, btn, fn) {
  ctx.fillStyle = 'rgba(8,5,6,0.72)'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.font = `bold 56px ${FONT}`; ctx.fillStyle = '#f0d9a0'; ctx.fillText(title, W / 2, H / 2 - 40);
  ctx.font = `20px ${FONT}`; ctx.fillStyle = '#f3e9d2'; ctx.fillText(sub, W / 2, H / 2 + 4);
  ctx.textAlign = 'left';
  button(ctx, btn, W / 2 - 100, H / 2 + 40, 200, 48, fn, { primary: true, size: 19 });
  if (input.hit('e') || input.hit('enter')) fn();
}

// ---------- tua nhanh khi "Bỏ qua": vẫn chạy cốt truyện như tự chơi, chỉ nhanh hơn ----------
function ffStop(msg) { ui.ffwd = null; globalThis.__autoMove = null; if (msg) toast(msg); }
bus.on('ffwd_start', () => { const q = currentQuest(game.state); ui.ffwd.q0 = q ? q.id + '|' + (q.step ?? '') : ''; ui.ffwd.calm = 0; ui.ffwd.stuck = 0; ui.ffwd.age = 0; ui.ffwd.last = null; toast('Tua nhanh ×5 · bấm Esc lần nữa để bỏ hẳn, bấm phím di chuyển để tự điều khiển.'); });
function autoPilot(dt) {
  const F = ui.ffwd, p = game.player; if (!F || !p) return;
  globalThis.__autoMove = null; F.age += dt;
  if (game.mode !== 'play' || F.age > 240) { ffStop(F.age > 240 ? 'Dừng tua nhanh.' : null); return; }
  if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].some(k => input.down(k))) { ffStop('Dừng tua nhanh · bạn tự điều khiển.'); return; }
  if (ui.dialog || game.cutscene || ui.panel || cine.mode) { F.calm = 0; return; }
  F.calm += dt;
  const q = currentQuest(game.state), qk = q ? q.id + '|' + (q.step ?? '') : '';
  // đánh địch gần nhất
  let foe = null, fd = 760; for (const e of game.enemies || []) { if (e.dead || e.friendly) continue; const d = Math.hypot(e.x - p.x, e.y - p.y); if (d < fd) { fd = d; foe = e; } }
  let tx = null, ty = null;
  if (foe) { tx = foe.x; ty = foe.y; if (fd < 110) { const a = Math.atan2(foe.y - p.y, foe.x - p.x); const [sx, sy] = game.scene.toScreen(p.x, p.y - 40); input.mouse.x = sx + Math.cos(a) * 120; input.mouse.y = sy + Math.sin(a) * 120; input.pressed.add('j'); globalThis.__autoMove = [0, 0]; return; } }
  else { if (qk !== F.q0 && F.calm > 1.2) { ffStop('Đã tua xong đoạn nhiệm vụ.'); return; } const t = guideTarget(); if (t) { tx = t.x; ty = t.y; } }
  if (tx == null) { if (F.calm > 3) ffStop('Tua nhanh xong · không còn mục tiêu.'); return; }
  const dx = tx - p.x, dy = ty - p.y, L = Math.hypot(dx, dy);
  if (L < 70) { input.pressed.add('e'); globalThis.__autoMove = [0, 0]; return; }
  globalThis.__autoMove = [dx / L, dy / L];
  // kẹt: không nhích được thì thử né sang ngang, quá lâu thì dừng
  if (F.last && Math.hypot(p.x - F.last[0], p.y - F.last[1]) < 0.5) { F.stuck += dt; if (F.stuck > 0.6) globalThis.__autoMove = [-dy / L, dx / L]; if (F.stuck > 4) ffStop('Dừng tua nhanh · đường bị chặn.'); } else F.stuck = Math.max(0, F.stuck - dt);
  F.last = [p.x, p.y];
}
let last = performance.now();
// Bản Online: ẩn ứng dụng / chuyển tab thì thế giới vẫn chạy tối đa 5 phút (đồng hồ phụ chạy trong Worker);
// điện thoại đóng băng hẳn trang thì khi quay lại tính bù quãng đã lỡ (cũng tối đa 5 phút), chia nhỏ theo từng khung để không đứng hình.
const HID_MAX = 300, HID = { from: 0, used: 0, owe: 0, all: 0 };
const olLive = () => game.mode === 'play' && game.state && game.state.online && game.scene && !game.scene.loading;
function catchUp(sec, budget) {
  const n = Math.min(6000, Math.ceil(sec / 0.05)), dt = Math.min(0.05, sec / n), t0 = performance.now(); let done = 0;
  globalThis.__silent = true;
  try { for (let i = 0; i < n && olLive(); i++) { try { olAuto(game, dt); } catch (e) { console.error('olauto', e); } update(dt); input.endFrame(); globalThis.__autoMove = null; done += dt; if (budget && performance.now() - t0 > budget) break; } }
  finally { globalThis.__silent = false; }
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
  handleClicks();
  if (ui.ffwd) autoPilot(dt); else if (game.state && game.state.online) { try { olAuto(game, dt); } catch (e) { console.error('olauto', e); } } else { try { updateAuto(game, dt); } catch (e) { console.error('auto', e); } }
  try { update(dt * (globalThis.__timeScale ?? 1)); } catch (e) { console.error('update', e); }   // đoạn phim có thể quay chậm / khựng hình
  input.endFrame();
  // tua nhanh: chạy thêm 4 nhịp cập nhật mỗi khung (×5), nhân vật tự đi / tự đánh / tự nói chuyện
  if (ui.ffwd && game.mode === 'play') for (let i = 0; i < (globalThis.__ffMul || 4) && ui.ffwd; i++) { autoPilot(dt); update(dt); input.endFrame(); }
  if (!ui.ffwd) globalThis.__autoMove = null;
}
try { gfx.ssBoot(canvas, ctx); } catch (e) {}
boot().then(() => requestAnimationFrame(frame)).catch(err => {
  ctx.fillStyle = '#200'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#fff'; ctx.font = '18px sans-serif';
  ctx.fillText('Lỗi tải game: ' + err.message, 40, 60);
});

addEventListener('tld-save', () => { try { if (game.state) save(game.state); } catch (e) {} });
