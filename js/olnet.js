// Bản Online · MẠNG: kết nối máy chủ (olserver/), tài khoản, lưu nhân vật lên máy chủ, thấy người chơi khác,
// chat (thế giới / bang / đội / riêng), tổ đội chia kinh nghiệm, bang hội, PK.
// Địa chỉ máy chủ: OL_SERVER trong js/olcfg.js (có thể thử bằng ?olserver=ws://… trên thanh địa chỉ).
import { drawVk, dressOf, vkInfo, outfitCode, wlOf } from './olvk.js?v=216824';
import { W, H, bus, input, assets, gfx } from './core.js?v=216824';
import { drawMounted, thuOf, thuReady, UP } from './olthu.js?v=216824';
import { atlases } from './entities.js?v=216824';
import { idlePose, drawSeated, SIT } from './sprites.js?v=216824';
import { titleByName, drawPlaque } from './oldanh.js?v=216824';
import { addText, pfx } from './combat.js?v=216824';
import { ui, button, toast, note, FONT } from './ui.js?v=216824';
import { save } from './quest.js?v=216824';
import { OL_SERVER } from './olcfg.js?v=216824';
import { OL_CLASSES, OL_SAFE } from './oldata.js?v=216824';
import { SCENES } from './data.js?v=216824';
import { pvpK } from './olluat.js?v=216824';
import { dtProc, dtTake, dtDeal } from './oldt.js?v=216824';

const GOLD = '#d9b56a', INK = '#f3e9d2', DIM = '#b9ab8e';
function text(ctx, s, x, y, sz = 16, col = INK, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 4; ctx.fillText(s, x, y, o.max); ctx.shadowBlur = 0; }
const G = () => globalThis.__tldGame;
const WALK = { tadiem: 'tadiem', duchongnhan: 'duchongnhan', tantamtu: 'tantamtu', tadaouan: 'nv_tadaouan', nguykhisuong: 'nv_nguykhisuong', covandao: 'covandao' };
const low = s => String(s || '').toLowerCase();

export const NET = { ws: null, url: '', state: 'off', name: '', token: '', remotes: new Map(), chat: [], party: { lead: '', mem: [] }, clan: { name: '', mem: [] }, clist: [], invites: [], posT: 0, saveT: 0, lastPos: '', killAcc: 0, onAuth: null, err: '' };
export function serverUrl() {
  try { const q = new URLSearchParams(location.search).get('olserver'); if (q) { localStorage.setItem('tld_olserver', q); return q; } } catch (e) {}
  try { const s = localStorage.getItem('tld_olserver'); if (s) return s; } catch (e) {}
  return OL_SERVER || '';
}
export const netOn = () => NET.state === 'in';
function send(m) { if (NET.ws && NET.ws.readyState === 1) NET.ws.send(JSON.stringify(m)); }
export function netSend(m) { send(m); }

// ---------- kết nối ----------
export function connect(onReady) {
  const url = serverUrl(); if (!url) { NET.state = 'nourl'; return false; }
  if (NET.ws && NET.ws.readyState <= 1) { if (NET.ws.readyState === 1) onReady && onReady(); else NET._ready = onReady; return true; }
  NET.url = url; NET.state = 'connecting'; NET._ready = onReady; NET.err = '';
  let ws; try { ws = new WebSocket(url); } catch (e) { NET.state = 'fail'; NET.err = 'Không kết nối được máy chủ.'; return false; }
  NET.ws = ws;
  ws.onopen = () => { NET.state = NET.name ? NET.state : 'open'; if (NET.token && NET.name) send({ t: 'resume', token: NET.token }); if (NET._ready) { const f = NET._ready; NET._ready = null; f(); } };
  ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (er) { return; } onMsg(m); };
  ws.onclose = () => { const was = NET.state; NET.ws = null; NET.remotes.clear();
    if (was === 'in') { NET.state = 'lost'; note('Mất kết nối máy chủ · đang thử lại…', [255, 150, 120]); setTimeout(() => { if (NET.state === 'lost') connect(); }, 3000); }
    else if (was === 'connecting') { NET.state = 'fail'; NET.err = 'Không kết nối được máy chủ.'; } };
  return true;
}
export function login(kind, name, pass, cb) { NET.onAuth = cb; connect(() => send({ t: kind, name, pass })); }
export function resume(cb) { let tk = null; try { tk = localStorage.getItem('tld_oltoken'); } catch (e) {} if (!tk) return false; NET.onAuth = cb; connect(() => send({ t: 'resume', token: tk })); return true; }
export function logout() { let tk = null; try { tk = localStorage.getItem('tld_oltoken'); localStorage.removeItem('tld_oltoken'); } catch (e) {} send({ t: 'logout', token: tk }); NET.state = 'off'; NET.name = ''; NET.token = ''; }
export function netSave(st, force) { if (!netOn() || !st || !st.online) return; st.ol.savedAt = Date.now(); send({ t: 'save', data: st }); NET.saveT = 0; }
addEventListener('beforeunload', () => { const g = G(); if (g && g.state && g.state.online) netSave(g.state); });

function chatPush(ch, n, m, extra = {}) { NET.chat.push({ ch, n, m, t: Date.now(), ...extra }); if (NET.chat.length > 60) NET.chat.shift(); }
function onMsg(m) {
  const game = G(), p = game && game.player;
  switch (m.t) {
    case 'auth':
      if (m.ok) { NET.state = 'in'; NET.name = m.name; NET.token = m.token; NET.clan.name = m.clan || ''; try { localStorage.setItem('tld_oltoken', m.token); } catch (e) {} }
      else { NET.state = 'open'; NET.err = m.err || 'Đăng nhập thất bại.'; }
      if (NET.onAuth) { const f = NET.onAuth; NET.onAuth = null; f(m); }
      break;
    case 'p': { let r = NET.remotes.get(m.n); if (!r) { r = new Remote(m.n); NET.remotes.set(m.n, r); } r.set(m); break; }
    case 'gone': NET.remotes.delete(m.n); break;
    case 'chat': chatPush(m.ch, m.n, m.m, { to: m.to, cl: m.cl }); break;
    case 'sys': if (!m.quiet) note(m.m, [159, 230, 255]); chatPush('s', '', m.m); break;
    case 'err': chatPush('s', '', m.m); break;
    case 'party': NET.party = { lead: m.lead, mem: m.mem || [] }; if (m.lead) NET.invites = NET.invites.filter(v => v.k !== 'party'); break;
    case 'pinv': NET.invites.push({ k: 'party', from: m.from, t: Date.now() }); bus.emit('sfx', 'ding'); break;
    case 'cinv': NET.invites.push({ k: 'clan', from: m.from, clan: m.clan, t: Date.now() }); bus.emit('sfx', 'ding'); break;
    case 'clan': if (m.name) NET.invites = NET.invites.filter(v => v.k !== 'clan'); NET.clan = { name: m.name || '', lead: m.lead, notice: m.notice, lv: m.lv, exp: m.exp, mem: m.mem || [] }; break;
    case 'clanok': NET.clan.name = m.name; if (game && game.state) { game.state.ol.gold -= 2000; save(game.state); } break;
    case 'clist': NET.clist = m.list || []; break;
    case 'who': NET.who = m.list || []; break;
    case 'pbuff': if (globalThis.__olApplyPB) globalThis.__olApplyPB({ ...(m.b || {}), from: m.from }, m.x, m.y); break;
      case 'khu': NET.khu = { s: m.s, n: m.n || [], t: performance.now() }; break;
    case 'insp': ui.olInsp = { name: m.name, err: m.err, d: m.d, clan: m.clan, ti: m.ti, online: m.online }; break;
    case 'pexp': if (game && game.state && globalThis.__olGainExp) { globalThis.__olGainExp(game, m.exp, true); if (p) addText(p.x, p.y - 170, `+${m.exp} kinh nghiệm tổ đội`, '#9fe68a', 13); } break;
    case 'hit': if (game && p && !p.dead) pvpTaken(game, m); break;
    case 'pkwin': bus.emit('ol_pk_win', m); if (p) addText(p.x, p.y - 160, `Thắng tỷ đấu: ${m.of}`, '#ffcf6a', 18); break;
  }
}

// ---------- người chơi khác ----------
const MOUNT_SEAT = { ngukiem: 16, tuanma: 50, xetrau: 46, xengua: 50, thuyenrong: 34, hongquang: 30, thaitang: 36, moto: 30 };
const dirOf8 = (dx, dy) => [6, 7, 0, 1, 2, 3, 4, 5][((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8];
// mã cảnh gửi máy chủ: bản đồ + khu (khu 2..6 thêm ~n) → chỉ thấy người cùng khu
export const sceneKey = game => { if (game._inst) return ('phong:' + NET.name).slice(0, 40); const k = (game.state.ol && game.state.ol.khu) || 1; return game.scene.id + (k > 1 ? '~' + k : ''); };
export function askKhu(game) { send({ t: 'khu', s: game.scene.id }); }
class Remote {
  constructor(n) { this.n = n; this.x = this.tx = 0; this.y = this.ty = 0; this.dir = 0; this.frame = 0; this.scale = 0.85; this.isRemote = true; this.first = true; }
  set(m) { Object.assign(this, { s: m.s, tx: m.x, ty: m.y, dir: m.d, an: m.an, c: m.c, lv: m.lv, hp: m.hp, mh: m.mh, pk: m.pk, cl: m.cl, ti: m.ti, pet: m.pet, mt: m.mt, br: m.br, vt: m.vt, of: m.of, dead: m.dead }); if (this.first) { this.x = m.x; this.y = m.y; this.first = false; } this.seen = performance.now(); }
  update(dt) { const dx = this.tx - this.x, dy = this.ty - this.y, d = Math.hypot(dx, dy); if (d > 600) { this.x = this.tx; this.y = this.ty; } else if (d > 1) { const k = Math.min(1, dt * 10); this.x += dx * k; this.y += dy * k; }
    this.moving = d > 4 || this.an === 'run'; this.frame += dt * (this.moving ? 16 : 5); }
  draw(ctx) {
    const dr = this.of && !this.dead ? dressOf(this.c, this.of) : null, A = (dr && dr.bake) || atlases[WALK[this.c]] || atlases.tadiem; if (!A) return; if (dr) { dr.walk.br = this.br; dr.walk.noW = this.vt == null; }
    // linh thú đi theo (vẽ trước, nằm sau lưng)
    if (this.pet && globalThis.__olDrawPet) { const P = this.pa = this.pa && this.pa.pet.id === this.pet ? this.pa : { isPet: true, sz: 52, pet: { id: this.pet, lv: 10 }, x: this.x - 60, y: this.y + 16, face: 1, hop: 0, t: 0, dir: 0 };
      const dx = this.x - 60 - P.x, dy = this.y + 16 - P.y, l = Math.hypot(dx, dy); P.t += 0.016; if (l > 6) { const k = Math.min(1, 0.08); P.x += dx * k; P.y += dy * k; P.hop += 0.16; P.movT = 0.1; P.dir = dirOf8(dx, dy); } else P.movT = 0; if (l > 600) { P.x = this.x - 60; P.y = this.y + 16; }
      globalThis.__olDrawPet(ctx, P); }
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(this.x, this.y, 24, 8, 0, 0, 7); ctx.fill(); ctx.restore();
    let lift = 0, rode = false; const MO = this.mt && !this.dead ? thuOf(this.mt) : null;
    if (MO && thuReady(this.c, MO.id, false, this.of)) { rode = drawMounted(ctx, MO, this.c, this.x, this.y, this.dir || 0, this.scale, { who: this, of: this.of, moving: this.moving }) < 0; lift = UP.v; }
    const an = this.dead ? 'fall' : this.moving && !lift && A.m.anims.run ? 'run' : 'walk';
    const V = this.vt == null || this.dead ? null : { cls: this.c, br: this.br, tier: this.vt, wl: wlOf(this.of) }; if (V) { if (!gfx.low && globalThis.__olOrbit) globalThis.__olOrbit(ctx, this.c, this.br, this.x, this.y - lift, this.scale, false); drawVk(ctx, this, this.x, this.y - lift, this.dir || 0, this.scale, V); }
    if (rode) { /* người ngồi đã vẽ cùng thú */ }
    else if (A.m.anims.idle && !this.dead && !(this.moving && !lift)) { const q = idlePose(A, this, this.dir || 0); A.draw(ctx, q[0], this.dir || 0, q[1], this.x, this.y - lift, this.scale); }
    else A.draw(ctx, A.m.anims[an] ? an : 'walk', this.dir || 0, this.dead ? 7 : this.moving && !lift ? this.frame : 0, this.x, this.y - lift, this.scale, { alpha: this.dead ? 0.6 : 1 });
    if (V) { drawVk(ctx, this, this.x, this.y - lift, this.dir || 0, this.scale, { ...V, front: 1 }); if (!gfx.low && globalThis.__olOrbit) globalThis.__olOrbit(ctx, this.c, this.br, this.x, this.y - lift, this.scale, true); }
    this.lift = lift;
  }
}
// dáng vẻ gửi cho người khác: nhánh tu, bậc hào quang thần binh, bộ trang phục (dựng lại mỗi giây)
let LK = null, LKT = 0;
function lookOf(st) { const n = performance.now(); if (!LK || n - LKT > 1000) { LKT = n; const v = vkInfo(st); LK = { br: v.br, vt: st.ol.noVk ? null : v.tier, of: outfitCode(st) }; } return LK; }
export function netActors(game) { if (!netOn() || !game.scene) return []; const sid = sceneKey(game), now = performance.now(); return [...NET.remotes.values()].filter(r => r.s === sid && now - r.seen < 15000); }

// ---------- gửi vị trí ----------
export function netTick(game, dt) {
  if (!netOn() || !game.state || !game.state.online) return;
  const p = game.player, st = game.state, o = st.ol; if (!p || !game.scene) return;
  for (const r of NET.remotes.values()) r.update(dt);
  NET.posT -= dt; NET.saveT += dt;
  const msg = { t: 'pos', s: sceneKey(game), x: Math.round(p.x), y: Math.round(p.y), d: p.dir, an: p.anim === 'run' || p._mRun ? 'run' : 'walk', c: o.cls, lv: o.lv, hp: Math.round(p.hp), mh: p.maxHp, pk: !!o.pk, ti: globalThis.__olTitleName ? globalThis.__olTitleName(st) : '', pet: globalThis.__olPetId ? globalThis.__olPetId(st) : '', mt: o.mountOn ? o.mount || '' : '', dead: !!p.dead, ...lookOf(st) };
  const key = `${msg.s}|${msg.x}|${msg.y}|${msg.d}|${msg.an}|${msg.hp}|${msg.pk}|${msg.ti}|${msg.lv}|${msg.dead}|${msg.pet}|${msg.mt}|${msg.br}|${msg.vt}|${msg.of}`;
  if ((key !== NET.lastPos && NET.posT <= 0) || NET.posT < -3) { NET.lastPos = key; NET.posT = 0.16; send(msg); }
  if (NET.saveT > 25) netSave(st);
  // PK: đạn của mình trúng người chơi khác
  if (o.pk && !OL_SAFE[game.scene.id]) for (const pj of game.projectiles) { if (pj.owner !== p) continue; pj._pvp = pj._pvp || new Set();
    for (const r of netActors(game)) { if (r.dead || pj._pvp.has(r.n) || !pvpOk(r)) continue; if (Math.hypot(r.x - pj.x, r.y - 40 - pj.y) < 40) { pj._pvp.add(r.n); pvpAdd(r, (pj.dmg || 14) / 14); if (!pj.pierce) pj.life = 0; } } }
  if (PQ.size) pvpFlush(game, dt);
  // lời mời quá 30 giây thì bỏ
  NET.invites = NET.invites.filter(v => Date.now() - v.t < 30000);
}
// hạ quái: chia kinh nghiệm cho đồng đội cùng bản đồ, góp kinh nghiệm bang
bus.on('enemy_dead', ({ e }) => { if (!netOn() || !e || e.olLv == null) return; if (NET.party.lead) send({ t: 'kill', exp: e.olExp || 0 }); if (NET.clan.name && ++NET.killAcc >= 20) { send({ t: 'cexp', v: NET.killAcc }); NET.killAcc = 0; } });

// ---------- PK ----------
const pvpOk = r => !(NET.party.lead && NET.party.mem.some(m => low(m.n) === low(r.n))) && !(NET.clan.name && r.cl === NET.clan.name);
// chiêu nhiều nhát trúng cùng một người: gom lại thành một đòn (né, chí mạng, xuyên giáp, phản đòn tính chung một lần)
const PQ = new Map();
const pvpAdd = (r, k) => { const q = PQ.get(r.n); if (q) { q.k += k; q.t = 0.2; } else PQ.set(r.n, { r, k, t: 0.2 }); };
function pvpFlush(game, dt) { for (const [n, q] of PQ) { q.t -= dt; if (q.t > 0) continue; PQ.delete(n); if (!q.r.dead) pvpHit(game, q.r, q.k); } }
// máy chủ chỉ chuyển { from, dmg, crit, x, y }: hai cờ xuyên giáp và phản đòn gửi kèm trong 2 bit cuối của số sát thương
const pack = (d, pen, back) => (Math.max(1, Math.round(d / 4)) << 2) | (pen ? 1 : 0) | (back ? 2 : 0);
function pvpHit(game, r, k) {
  const S = globalThis.__olStats(game.state, game.player), o = game.state.ol; let d = S.atk * k * (1 + (S.dmg || 0)) * pvpK(o.cls, o.lv, S.br) * dtDeal(game.player); const crit = Math.random() * 100 < S.crit, pen = Math.random() * 100 < S.pen; if (crit) d *= 2;
  d = Math.round(d * (0.94 + Math.random() * 0.12)); send({ t: 'hit', to: r.n, dmg: pack(d, pen, false), crit, pen, lv: o.lv });
  addText(r.x, r.y - 140, (crit ? 'Chí mạng! ' : pen ? 'Xuyên giáp! ' : '') + d, '#ffb0e0', crit ? 20 : 17);
}
globalThis.__olPvp = (cx, cy, R, k) => { const game = G(); if (!netOn() || !game || !game.state.ol.pk || OL_SAFE[game.scene.id]) return;
  for (const r of netActors(game)) if (!r.dead && pvpOk(r) && Math.hypot(r.x - cx, (r.y - cy) * 1.3) < R + 30) pvpAdd(r, k); };
// chiêu đánh theo số mục tiêu: danh sách người chơi đánh được + gây sát thương từng người
globalThis.__olPvpList = () => { const game = G(); if (!netOn() || !game || !game.state || !game.state.ol || !game.state.ol.pk || !game.scene || OL_SAFE[game.scene.id]) return []; return netActors(game).filter(r => !r.dead && pvpOk(r)).map(r => (r._net = true, r)); };
globalThis.__olPvpHit = (r, k) => { const game = G(); if (game && !r.dead) pvpAdd(r, k); };
function pvpTaken(game, m) {
  const p = game.player, S = globalThis.__olStats(game.state, p), r = NET.remotes.get(m.from) || {}, o = game.state.ol; if (p.invuln > 0) return;
  // PK: cùng công thức như thách đấu — né trọn đòn, xuyên giáp bỏ qua toàn bộ giáp, kháng chính / ma đạo, bị động của phái đối phương
  const fl = m.dmg & 3, pen = !!(m.pen || fl & 1), back = !!(m.back || fl & 2), aLv = m.lv || r.lv || o.lv;
  if (!back && Math.random() * 100 < S.dodge) { addText(p.x, p.y - 140, 'Né đòn!', '#9fd8ff', 20); return; }
  const raw = (m.dmg & ~3 || m.dmg) * 0.32 * (1 - ((r.br === 'm' ? S.rsM : S.rsP) || 0)) * dtTake(p), n = Math.max(1, Math.round(back ? raw : raw * (pen ? 1 : globalThis.__olTaken(S, aLv))));
  if (!back && Math.random() * 100 < S.counter) { send({ t: 'hit', to: m.from, dmg: pack(raw / 0.32 * 0.5, true, true), pen: true, back: true, lv: o.lv }); addText(p.x, p.y - 165, 'Phản đòn!', '#ffcf6a', 18); }
  if (!p.dead) p._pvpDead = false;
  p.hurt(n, { x: m.x, y: m.y, isPlayer: false }, { stagger: 0.2 });
  if (!back && !p.dead && r.c) dtProc({ isHero: true, cls: r.c, x: m.x, y: m.y, h: { st: { ol: { pas: [0, 0, 0, Math.max(1, Math.min(10, 1 + Math.floor((aLv - 10) / 6)))], gb: {} } } } }, p, n);
  if ((p.dead || p.hp <= 0) && !p._pvpDead) { p._pvpDead = true; send({ t: 'died', by: m.from }); game._olPvpDeath = m.from; }
}
// đánh thường cận chiến trúng người chơi khác: xử lý chung trong updateCombo (mỗi đòn chỉ một mục tiêu)
export function pvpComboHook() {}

// ---------- nhãn trên đầu người chơi khác + bấm chọn ----------
export function drawNetLabels(ctx, game) {
  if (!netOn()) return; const sc = game.scene;
  for (const r of netActors(game)) {
    const A = atlases[WALK[r.c]], th = A && A.topH ? A.topH() : null, [sx, sy] = sc.toScreen(r.x, r.y - (th ? th * r.scale + 8 : 128) * sc.scaleAt(r.y) - (r.lift || 0)), C = OL_CLASSES[r.c];
    const hideT = game.state.ol && game.state.ol.noTiA, T = !hideT && r.ti && titleByName(r.ti); if (T) drawPlaque(ctx, T, sx, sy - 50, 0.5, r.n.length * 7); else if (r.ti && !hideT) text(ctx, `「${r.ti}」`, sx, sy - 34, 12, '#ffcf6a', { align: 'center', bold: true });
    text(ctx, `${r.cl ? `[${r.cl}] ` : ''}${r.n} · Cấp ${r.lv}`, sx, sy - 18, 13, r.pk ? '#ff8a7a' : NET.party.mem.some(m => m.n === r.n) ? '#9fe68a' : '#bfe3ff', { align: 'center', bold: true });
    if (r.mh) { ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(sx - 30, sy - 12, 60, 5); ctx.fillStyle = '#ff6a5a'; ctx.fillRect(sx - 30, sy - 12, 60 * Math.max(0, Math.min(1, r.hp / r.mh)), 5); }
    const [bx, by] = sc.toScreen(r.x, r.y); ui.buttons.push({ x: bx - 34, y: sy - 30, w: 68, h: by - sy + 30, onClick: () => { ui.olCtx = { n: r.n, x: bx, y: by - 60 }; } });
  }
  // menu khi bấm vào người chơi
  const c = ui.olCtx; if (c) { const x = Math.min(W - 190, c.x + 20), y = Math.min(H - 190, c.y);
    ctx.fillStyle = 'rgba(16,10,6,0.95)'; ctx.beginPath(); ctx.roundRect(x, y, 170, 200, 10); ctx.fill(); ctx.strokeStyle = GOLD; ctx.stroke();
    text(ctx, c.n, x + 85, y + 22, 14, GOLD, { align: 'center', bold: true });
    button(ctx, 'Xem thông tin', x + 10, y + 32, 150, 28, () => { send({ t: 'insp', name: c.n }); ui.olInsp = { name: c.n, wait: true }; ui.panel = 'olinsp'; ui.olCtx = null; }, { size: 12, primary: true });
    button(ctx, 'Mời tổ đội', x + 10, y + 64, 150, 28, () => { send({ t: 'pinv', to: c.n }); ui.olCtx = null; }, { size: 12 });
    button(ctx, 'Mời vào bang', x + 10, y + 96, 150, 28, () => { send({ t: 'cinv', to: c.n }); ui.olCtx = null; }, { size: 12 });
    button(ctx, 'Nhắn riêng', x + 10, y + 128, 150, 28, () => { openChat(`/m ${c.n} `); ui.olCtx = null; }, { size: 12 });
    button(ctx, 'Đóng', x + 10, y + 160, 150, 28, () => { ui.olCtx = null; }, { size: 12 }); }
}

// ---------- CHAT ----------
const CH = { w: ['Thế giới', '#f3e9d2'], c: ['Bang', '#9fe68a'], p: ['Đội', '#9fd8ff'], m: ['Riêng', '#ffb0e0'], s: ['Hệ thống', '#ffe28a'] };
let chatEl = null;
export function openChat(pre = '') {
  if (!netOn()) { toast('Chưa kết nối máy chủ.', false); return; }
  if (!chatEl) { chatEl = document.createElement('input'); chatEl.maxLength = 160; chatEl.placeholder = 'Chat thế giới · /c bang · /p đội · /m tên lời nhắn · Enter gửi, Esc thoát';
    Object.assign(chatEl.style, { position: 'fixed', left: '1%', bottom: '18%', width: '42%', padding: '8px 10px', font: `16px ${FONT}`, background: 'rgba(20,12,8,0.92)', color: '#f3e9d2', border: '1px solid #d9b56a', borderRadius: '8px', zIndex: 50 });
    chatEl.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { sendChat(chatEl.value); closeChat(); } else if (e.key === 'Escape') closeChat(); });
    chatEl.addEventListener('keyup', e => e.stopPropagation()); chatEl.addEventListener('blur', () => setTimeout(closeChat, 100)); }
  if (!chatEl.parentNode) document.body.appendChild(chatEl); chatEl.value = pre; input.keys.clear(); setTimeout(() => chatEl.focus(), 0); ui.olChat = true;
}
function closeChat() { if (chatEl && chatEl.parentNode) chatEl.parentNode.removeChild(chatEl); ui.olChat = false; input.keys.clear(); }
function sendChat(s) { s = s.trim(); if (!s) return; let ch = 'w', to = null, mm;
  if ((mm = s.match(/^\/c\s+(.+)/i))) { ch = 'c'; s = mm[1]; } else if ((mm = s.match(/^\/p\s+(.+)/i))) { ch = 'p'; s = mm[1]; } else if ((mm = s.match(/^\/m\s+(\S+(?:\s\S+)?)\s+(.+)/i))) { ch = 'm'; to = mm[1]; s = mm[2]; }
  send({ t: 'chat', ch, m: s, to }); }
export function drawChat(ctx, game) {
  if (!netOn() && NET.state !== 'lost') return;
  const x = 12, w = 420, n = 7, lines = NET.chat.slice(-n), y0 = H - 100 - n * 18;
  ctx.fillStyle = 'rgba(8,5,3,0.42)'; ctx.beginPath(); ctx.roundRect(x, y0 - 18, w, n * 18 + 26, 8); ctx.fill();
  lines.forEach((l, i) => { const [nm, col] = CH[l.ch] || CH.w; text(ctx, `[${nm}] ${l.n ? (l.ch === 'm' && l.to ? `→${l.to}` : l.n) + ': ' : ''}${l.m}`, x + 8, y0 + i * 18, 12, col, { max: w - 16 }); });
  button(ctx, 'Chat (Enter)', x + w - 104, y0 - 16, 100, 20, () => openChat(), { size: 10 });
  text(ctx, NET.state === 'lost' ? 'Mất kết nối…' : `${netActors(game).length} người cùng bản đồ`, x + 8, y0 - 4, 11, NET.state === 'lost' ? '#ff9a7a' : DIM);
  // lời mời
  NET.invites.slice(-2).forEach((v, i) => { const bx = W / 2 - 220, by = 150 + i * 64; ctx.fillStyle = 'rgba(16,10,6,0.95)'; ctx.beginPath(); ctx.roundRect(bx, by, 440, 56, 10); ctx.fill(); ctx.strokeStyle = GOLD; ctx.stroke();
    text(ctx, v.k === 'party' ? `${v.from} mời ngươi vào tổ đội` : `${v.from} mời ngươi vào bang ${v.clan}`, bx + 16, by + 33, 14, INK, { max: 250 });
    button(ctx, 'Đồng ý', bx + 270, by + 12, 76, 32, () => { send(v.k === 'party' ? { t: 'pacc', from: v.from } : { t: 'cacc', clan: v.clan }); NET.invites = NET.invites.filter(x => x !== v); }, { primary: true, size: 12 });
    button(ctx, 'Từ chối', bx + 352, by + 12, 76, 32, () => { NET.invites = NET.invites.filter(x => x !== v); }, { size: 12 }); });
  // khung tổ đội nhỏ
  if (NET.party.lead) { const px = 12, py = 262; NET.party.mem.forEach((m, i) => { const yy = py + i * 30; ctx.fillStyle = 'rgba(12,8,6,0.6)'; ctx.fillRect(px, yy, 200, 26);
    text(ctx, `${m.n === NET.party.lead ? '★ ' : ''}${m.n} · ${m.lv}`, px + 6, yy + 12, 11, m.n === NET.name ? GOLD : INK, { max: 190 });
    ctx.fillStyle = '#ff6a5a'; ctx.fillRect(px + 6, yy + 17, 188 * Math.max(0, Math.min(1, m.hp / (m.mh || 1))), 4); }); }
}

// ---------- BẢNG TỔ ĐỘI (T) ----------
function frame(ctx, title, w = 760, h = 520) {
  const x = W / 2 - w / 2, y = H / 2 - h / 2 - 10;
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(24,16,10,0.97)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, title, x + w / 2, y + 36, 24, GOLD, { align: 'center', bold: true });
  button(ctx, '✕', x + w - 46, y + 12, 34, 30, () => { ui.panel = null; }, { size: 14 });
  return [x, y, w, h];
}
function askName(msg, cb) { const v = prompt(msg); if (v && v.trim()) cb(v.trim()); input.keys.clear(); }
export function drawPartyPanel(ctx, game) {
  const [x, y, w] = frame(ctx, 'Tổ Đội');
  if (!netOn()) { text(ctx, 'Cần đăng nhập máy chủ để lập tổ đội.', x + w / 2, y + 120, 16, DIM, { align: 'center' }); return; }
  const P = NET.party;
  text(ctx, P.lead ? `Đội trưởng: ${P.lead} · ${P.mem.length}/5 người` : 'Chưa có tổ đội. Mời người khác để lập đội (bấm vào nhân vật của họ, hoặc nhập tên).', x + 30, y + 76, 14, INK, { max: w - 60 });
  P.mem.forEach((m, i) => { const yy = y + 96 + i * 60; ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.roundRect(x + 30, yy, w - 60, 52, 8); ctx.fill();
    text(ctx, `${m.n === P.lead ? '★ ' : ''}${m.n}`, x + 46, yy + 22, 16, m.n === NET.name ? GOLD : INK, { bold: true }); text(ctx, `Cấp ${m.lv} · ${(OL_CLASSES[m.c] || {}).name || ''} · ${(SCENES[m.s] && SCENES[m.s].name) || m.s || ''}`, x + 46, yy + 42, 12, DIM);
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x + 380, yy + 20, 200, 10); ctx.fillStyle = '#ff6a5a'; ctx.fillRect(x + 380, yy + 20, 200 * Math.max(0, Math.min(1, m.hp / (m.mh || 1))), 10);
    if (P.lead === NET.name && m.n !== NET.name) button(ctx, 'Mời ra', x + w - 130, yy + 12, 84, 28, () => send({ t: 'pkick', who: m.n }), { size: 12 }); });
  button(ctx, 'Mời theo tên', x + 30, y + 420, 170, 38, () => askName('Tên người chơi muốn mời vào đội:', n => send({ t: 'pinv', to: n })), { primary: true, size: 14 });
  if (P.lead) button(ctx, 'Rời đội', x + 210, y + 420, 130, 38, () => send({ t: 'pleave' }), { size: 14 });
  button(ctx, 'Ai đang online', x + 350, y + 420, 170, 38, () => send({ t: 'who' }), { size: 14 });
  text(ctx, 'Hạ quái: đồng đội cùng bản đồ nhận thêm 40% kinh nghiệm con quái đó. Đồng đội không đánh nhau khi bật PK.', x + 30, y + 486, 12, DIM, { max: w - 60 });
  if (NET.who) text(ctx, 'Online: ' + NET.who.map(v => `${v.n} (${v.lv || '?'})`).join(', '), x + 30, y + 470, 12, '#9fd8ff', { max: w - 60 });
}
// ---------- BẢNG BANG HỘI (B) ----------
export function drawClanPanel(ctx, game) {
  const [x, y, w] = frame(ctx, 'Bang Hội', 820, 540);
  if (!netOn()) { text(ctx, 'Cần đăng nhập máy chủ để vào bang hội.', x + w / 2, y + 120, 16, DIM, { align: 'center' }); return; }
  const C = NET.clan, o = game.state.ol;
  if (!C.name) {
    text(ctx, 'Ngươi chưa có bang. Lập bang mới (2000 bạc, cần cấp 10) hoặc nhờ bang chủ mời vào.', x + 30, y + 80, 14, INK, { max: w - 60 });
    button(ctx, 'Lập bang', x + 30, y + 100, 160, 38, () => { if (o.lv < 10) return toast('Cần cấp 10.', false); if (o.gold < 2000) return toast('Cần 2000 bạc.', false); askName('Tên bang (2–16 ký tự):', n => send({ t: 'ccreate', name: n })); }, { primary: true, size: 14 });
    button(ctx, 'Danh sách bang', x + 200, y + 100, 170, 38, () => send({ t: 'clist' }), { size: 14 });
    NET.clist.forEach((c, i) => text(ctx, `${c.name} · bang chủ ${c.lead} · ${c.n} thành viên · cấp ${c.lv}`, x + 30, y + 170 + i * 22, 13, INK));
    return;
  }
  const lead = C.lead === NET.name;
  text(ctx, `${C.name} · cấp ${C.lv || 1}`, x + 30, y + 78, 20, '#9fe68a', { bold: true }); text(ctx, `Bang chủ: ${C.lead} · ${C.mem.length}/30 thành viên · kinh nghiệm bang ${C.exp || 0}/${2000 * (C.lv || 1) ** 2}`, x + 30, y + 102, 13, DIM);
  text(ctx, `Thông báo: ${C.notice || ''}`, x + 30, y + 128, 13, '#ffe9b0', { max: w - 60 });
  text(ctx, `Bang cấp ${C.lv || 1}: mọi thành viên +${C.lv || 1}% công lực và khí huyết.`, x + 30, y + 150, 12, '#9fd8ff');
  C.mem.forEach((m, i) => { const cx = x + 30 + (i % 3) * 252, cy = y + 170 + Math.floor(i / 3) * 34; ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(cx, cy, 244, 30);
    text(ctx, `${m.on ? '●' : '○'} ${m.n === C.lead ? '★' : ''}${m.n} · cấp ${m.lv}`, cx + 8, cy + 20, 13, m.on ? '#9fe68a' : DIM, { max: 180 });
    if (lead && m.n !== NET.name) button(ctx, 'Đuổi', cx + 190, cy + 3, 50, 24, () => send({ t: 'ckick', who: m.n }), { size: 10 }); });
  if (lead) { button(ctx, 'Mời theo tên', x + 30, y + 470, 160, 36, () => askName('Tên người chơi muốn mời vào bang:', n => send({ t: 'cinv', to: n })), { primary: true, size: 13 });
    button(ctx, 'Sửa thông báo', x + 200, y + 470, 160, 36, () => askName('Thông báo bang:', n => send({ t: 'cnotice', m: n })), { size: 13 }); }
  button(ctx, 'Rời bang', x + w - 170, y + 470, 140, 36, () => { if (confirm('Rời bang?')) send({ t: 'cleave' }); input.keys.clear(); }, { size: 13 });
  text(ctx, 'Chat bang: gõ /c rồi lời nhắn. Mỗi 20 quái hạ được góp kinh nghiệm cho bang.', x + 30, y + 524, 12, DIM);
}
export const clanBonus = () => netOn() && NET.clan.name ? (NET.clan.lv || 1) * 0.01 : 0;

// ---------- ĐĂNG NHẬP (khung HTML đè lên canvas) ----------
let loginEl = null;
export function showLogin(onIn, onLocal, onBack) {
  if (loginEl) return; const url = serverUrl();
  loginEl = document.createElement('div');
  Object.assign(loginEl.style, { position: 'fixed', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', width: 'min(92vw,420px)', padding: '22px 22px 16px', background: 'rgba(24,16,10,0.97)', border: '2px solid #d9b56a', borderRadius: '14px', zIndex: 60, font: `16px ${FONT}`, color: '#f3e9d2', boxShadow: '0 10px 40px #000' });
  const inp = 'width:100%;box-sizing:border-box;margin:6px 0 10px;padding:10px;font:16px inherit;background:#120c08;color:#f3e9d2;border:1px solid #8a6a3a;border-radius:8px';
  const bt = 'flex:1;padding:10px;margin:4px;font:bold 15px inherit;border-radius:8px;border:1px solid #d9b56a;cursor:pointer';
  loginEl.innerHTML = `<div style="text-align:center;font:bold 24px ${FONT};color:#d9b56a">Đăng nhập Bản Online</div>
    <div style="text-align:center;font-size:12px;color:#b9ab8e;margin:4px 0 12px">${url ? 'Máy chủ: ' + url.replace(/^wss?:\/\//, '').replace(/\/ws$/, '') : 'Máy chủ chưa được bật'}</div>
    <label>Tên nhân vật</label><input id="olN" maxlength="16" style="${inp}" autocomplete="username">
    <label>Mật khẩu</label><input id="olP" type="password" maxlength="64" style="${inp}" autocomplete="current-password">
    <div id="olE" style="min-height:20px;color:#ff9a7a;font-size:14px;margin-bottom:6px"></div>
    <div style="display:flex"><button id="olL" style="${bt};background:#8a1c14;color:#fff">Đăng nhập</button><button id="olR" style="${bt};background:#3a2a18;color:#f3e9d2">Đăng ký</button></div>
    <div style="display:flex"><button id="olO" style="${bt};background:#1e1610;color:#b9ab8e">Chơi một mình (không máy chủ)</button><button id="olB" style="${bt};background:#1e1610;color:#b9ab8e;flex:0.5">Quay lại</button></div>
    <div style="font-size:12px;color:#b9ab8e;margin-top:8px">Mật khẩu được mã hóa trên máy chủ. Đừng dùng lại mật khẩu của tài khoản quan trọng khác.</div>`;
  document.body.appendChild(loginEl); input.keys.clear();
  for (const el of loginEl.querySelectorAll('input')) { el.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') go('login'); }); el.addEventListener('keyup', e => e.stopPropagation()); }
  const $ = id => loginEl.querySelector('#' + id), err = s => { $('olE').textContent = s; };
  const go = kind => { const n = $('olN').value.trim(), pw = $('olP').value; if (!url) return err('Máy chủ chưa được bật. Chọn "Chơi một mình".'); if (!n || !pw) return err('Nhập tên và mật khẩu.');
    err('Đang kết nối…'); login(kind, n, pw, m => { if (!m.ok) return err(m.err || NET.err || 'Thất bại.'); hideLogin(); onIn(m); });
    setTimeout(() => { if (NET.state === 'fail') err(NET.err || 'Không kết nối được máy chủ.'); }, 4000); };
  $('olL').onclick = () => go('login'); $('olR').onclick = () => go('reg');
  $('olO').onclick = () => { hideLogin(); onLocal(); }; $('olB').onclick = () => { hideLogin(); onBack(); };
  setTimeout(() => $('olN').focus(), 50);
}
export function hideLogin() { if (loginEl && loginEl.parentNode) loginEl.parentNode.removeChild(loginEl); loginEl = null; input.keys.clear(); }
globalThis.__olClanBonus = clanBonus;
globalThis.__olOpenChat = () => openChat();
globalThis.__olNetOn = netOn;
globalThis.__olNET = NET; globalThis.__olSend = m => send(m);
