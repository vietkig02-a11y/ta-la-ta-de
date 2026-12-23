// ĐẤU 1 VS 1 VỚI BẠN BÈ: hai người cùng mở game, vào cùng một mã phòng.
// Mỗi bên tự mô phỏng nhân vật của mình; vị trí, động tác, pháp tướng, đòn trúng và hiệu ứng chiêu được gửi qua "room" (người đang mở trang)
// và BroadcastChannel (hai cửa sổ trên cùng một máy). Sát thương được quy đổi để không ai bị hạ bằng một đòn.
import { W, H, bus, input, assets } from './core.js?v=070353';
import { ENEMIES, CHARACTERS, realmAtk, skillBonus } from './data.js?v=070353';
import { Enemy, Player, atlases } from './entities.js?v=070353';
import { Scene } from './world.js?v=070353';
import { damage, addText, addFx, pfx, fx, clearLoops, setBaseWeather, applyStatus, STATUS, PFX } from './combat.js?v=070353';
import { ui, button, toast, FONT } from './ui.js?v=070353';
import { ptOn, ptOff, ttOf, ttLines } from './thanthong.js?v=070353';
import { allPT, playerPT } from './admin.js?v=070353';

const GOLD = '#d9b56a', INK = '#f3e9d2', DIM = '#b9ab8e';
function text(ctx, s, x, y, sz = 16, col = INK, o = {}) { ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = o.align || 'left'; ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 4; ctx.fillText(s, x, y, o.max); ctx.shadowBlur = 0; ctx.textAlign = 'left'; }

// ---------- luật 1 vs 1 ----------
export const PVP = {
  hpOf: mh => Math.round(3000 + Math.sqrt(Math.max(1, mh)) * 20),   // khí huyết đấu: 3000 + theo khí huyết thật (nén lại cho công bằng)
  unit: 0.016,     // một đòn đánh thường ≈ 1.6% khí huyết đấu
  cap: 0.07,       // một đòn tối đa 7% khí huyết đấu…
  capBig: 0.12,    // …tuyệt kĩ tối đa 12% → không thể hạ đối thủ bằng một đòn
  stunCap: 1.0,    // choáng / đóng băng tối đa 1 giây
  steal: 0.3,      // HÚT MÁU khi đánh đối thủ: quy về khí huyết đấu rồi chỉ còn 30%…
  stealHit: 0.01,  // …mỗi đòn hồi tối đa 1% khí huyết đấu…
  stealSec: 0.025, // …và tối đa 2.5% mỗi giây (cộng mọi nguồn hút máu)
  dsP: 0.18, dsDur: 2, dsBig: 3.5,   // ĐOẠN SINH: đòn thường 18% gây 2 giây không thể hồi máu; tuyệt kĩ luôn gây 3.5 giây
  ptDur: 20, ptCd: 60, respawn: 3.2, win: 3,
};
// công lực gốc (đã gồm cảnh giới, hoa gian chân khí, thuốc, trang bị, tu luyện) để quy đổi sát thương
function powOf(p) { const b = skillBonus(p.state); return Math.max(1, realmAtk(p.realmL || 0) * (p.qiMul || 1) * (p.atkK || 1) * (1 + b.atk) * 15); }

// ---------- kết nối ----------
const RID = Math.random().toString(36).slice(2, 10);
const net = { code: null, bc: null, nr: null, room: null, opp: null, oppAt: 0, status: 'off', seq: 0, hitId: 0, fxId: 0, hits: [], fxq: [], seenHit: 0, seenFx: 0, oppRid: null, timer: null };
export function pvpNet() { return net; }
// hút máu khi đánh đối thủ (combat.js lifesteal gọi): lượng dự tính tính theo sát thương nội bộ (to hơn nhiều khí huyết đấu)
// → quy đổi theo đúng tỉ lệ sát thương thật sang đối thủ, rồi giảm và giới hạn theo đòn / theo giây
const stealW = { t0: 0, used: 0 };
globalThis.__pvpSteal = (p, h, base) => {
  if (!G || !G.pvp) return h;
  if (base > 0) { const u = Math.min(base / powOf(p), PVP.capBig / PVP.unit); h *= u * PVP.unit * p.maxHp / base; }
  h = Math.min(h * PVP.steal, p.maxHp * PVP.stealHit);
  const now = performance.now(); if (now - stealW.t0 > 1000) { stealW.t0 = now; stealW.used = 0; }
  h = Math.min(h, p.maxHp * PVP.stealSec - stealW.used); if (!(h > 0)) return 0; stealW.used += h; return h;
};
async function connect(code) {
  disconnect(); net.code = code; net.status = 'connecting'; net.opp = null; net.oppRid = null; net.seenHit = 0; net.seenFx = 0;
  try { net.bc = new BroadcastChannel('tldpvp-' + code); net.bc.onmessage = e => recv(e.data, 'bc'); } catch (e) {}
  if (!globalThis.__noRelay) relayStart(code);
  net.timer = setInterval(sendState, 50);
  try {
    const C = globalThis.claude;
    if (C && C.use) {
      const room = await Promise.race([C.use('room'), new Promise(r => setTimeout(() => r(null), 15000))]);
      if (room && net.code === code) { net.room = room; net.nr = await room.join('tldpvp-' + code);
        net.nr.onPeers(ch => { for (const p of ch.peers) if (!p.sameTab && p.presence && p.presence.pv) recv(p.presence.pv, 'room'); }, () => { net.nr = null; }); net.status = 'room'; }
      else net.status = 'local';
    } else net.status = 'local';
  } catch (e) { net.status = 'local'; }
}
function disconnect() {
  if (net.timer) clearInterval(net.timer); net.timer = null;
  try { net.bc && net.bc.close(); } catch (e) {} net.bc = null;
  try { net.nr && net.nr.leave(); } catch (e) {} net.nr = null; net.status = 'off'; relayStop(); net.via = null;
}
function recv(s, via) {
  if (!s || s.rid === RID || s.code !== net.code) return;
  if (net.oppRid && s.rid !== net.oppRid && performance.now() - net.oppAt < 5000) return;   // phòng đã có người: bỏ qua người thứ ba
  if (net.opp && s.rid === net.oppRid && s.seq <= net.opp.seq) return;   // cùng một gói đến bằng 2 đường: giữ gói mới nhất
  const first = !net.opp; net.opp = s; net.oppRid = s.rid; net.oppAt = performance.now(); net.via = via || 'p2p';
  if (first && via === 'relay' && lan.state !== 'open') { lanStatus(); bus.emit('sfx', 'upgrade'); toast('Đã nối với đối thủ (qua máy chủ trung chuyển)!', false); setTimeout(() => { const b = document.getElementById('pvp-lan'); if (b) b.remove(); }, 1500); }
}

// ---------- TRUNG CHUYỂN QUA INTERNET (khác Wi‑Fi, 4G, mạng công ty…) ----------
// Hai máy cùng gửi/nhận qua máy chủ tin nhắn MQTT công cộng (WebSocket bảo mật), chủ đề = mã phòng. Không cần hai máy "thấy" nhau
// như WebRTC nên mạng nào cũng nối được. Chạy song song với đường trực tiếp: nối trực tiếp được thì dùng trực tiếp (nhanh hơn),
// đường trung chuyển chỉ giữ liên lạc 1 lần/giây. Nối cùng lúc 2 máy chủ để lỡ một máy chủ hỏng vẫn gặp nhau.
const RELAYS = globalThis.__pvpRelays || ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
const relay = { socks: [], topic: null, last: 0, up: 0 };
const enc = new TextEncoder(), dec = new TextDecoder();
const mqStr = str => { const b = enc.encode(str); return [b.length >> 8, b.length & 255, ...b]; };
function mqPkt(type, body) {
  const len = []; let n = body.length; do { let d = n % 128; n = Math.floor(n / 128); if (n > 0) d |= 128; len.push(d); } while (n > 0);
  const out = new Uint8Array(1 + len.length + body.length); out[0] = type; out.set(len, 1); out.set(body, 1 + len.length); return out;
}
function relayOpen(url, code) {
  let ws; try { ws = new WebSocket(url, ['mqtt']); } catch (e) { return; }
  const S = { ws, ok: false, buf: new Uint8Array(0), ping: null }; relay.socks.push(S); ws.binaryType = 'arraybuffer';
  ws.onopen = () => ws.send(mqPkt(0x10, [...mqStr('MQTT'), 4, 0x02, 0, 40, ...mqStr('tld' + RID + Math.random().toString(36).slice(2, 6))]));
  ws.onmessage = ev => {
    const nb = new Uint8Array(ev.data), b = new Uint8Array(S.buf.length + nb.length); b.set(S.buf); b.set(nb, S.buf.length); S.buf = b;
    for (;;) {   // tách từng gói MQTT
      const B = S.buf; if (B.length < 2) break;
      let len = 0, mul = 1, i = 1, d; do { if (i >= B.length) return; d = B[i++]; len += (d & 127) * mul; mul *= 128; } while (d & 128);
      if (B.length < i + len) break;
      const type = B[0] >> 4, body = B.subarray(i, i + len); S.buf = B.slice(i + len);
      if (type === 2) { S.ok = true; relay.up++; ws.send(mqPkt(0x82, [0, 1, ...mqStr(relay.topic), 0])); S.ping = setInterval(() => { try { ws.send(new Uint8Array([0xC0, 0])); } catch (e) {} }, 25000); }
      else if (type === 3) { const tl = (body[0] << 8) | body[1], q = (B[0] >> 1) & 3, off = 2 + tl + (q ? 2 : 0);
        try { recv(JSON.parse(dec.decode(body.subarray(off))), 'relay'); } catch (e) {} }
    }
  };
  ws.onclose = ws.onerror = () => { if (S.ping) clearInterval(S.ping); if (S.ok) { S.ok = false; relay.up = Math.max(0, relay.up - 1); } };
}
function relayStart(code) { relayStop(); relay.topic = 'taladede/pvp1/' + code; for (const u of RELAYS) relayOpen(u, code); }
function relayStop() { for (const S of relay.socks) { try { if (S.ping) clearInterval(S.ping); S.ws.onclose = S.ws.onerror = S.ws.onmessage = null; S.ws.close(); } catch (e) {} } relay.socks = []; relay.up = 0; }
function relayPub(s) {
  const now = performance.now(), direct = lan.state === 'open' || (net.via === 'bc' && now - net.oppAt < 2000);
  if (now - relay.last < (direct ? 1000 : 90)) return; relay.last = now;
  let o = s; const raw = JSON.stringify(o); const pk = mqPkt(0x30, [...mqStr(relay.topic), ...enc.encode(raw)]);
  for (const S of relay.socks) if (S.ok && S.ws.readyState === 1) { try { S.ws.send(pk); } catch (e) {} }
}
export const relayState = () => ({ up: relay.up, via: net.via });
let G = null;
function sendState() {
  const g = G; if (!g || !g.pvp || !net.code) return;
  const p = g.player, P = g.pvp; if (!p) return;
  let at = 'tadiem'; for (const k in atlases) if (atlases[k] === p.atlas) { at = k; break; }
  const s = { rid: RID, code: net.code, seq: ++net.seq, nm: P.name, x: Math.round(p.x), y: Math.round(p.y), d: p.dir, an: p.anim, fr: Math.round(p.frame * 10) / 10, at, sc: p.scale,
    hp: Math.round(p.hp), mh: p.maxHp, dead: !!p.dead, dn: P.myDeaths, pw: Math.round(powOf(p) * 10) / 10, inv: p.invuln > 0 ? 1 : 0, fl: p.flash > 0 ? 1 : 0,
    pt: p.ptT > 0 ? p.ptArt : null, pT: Math.round((p.ptT || 0) * 10) / 10, pM: p.ptMax || 0, pN: p.ptName || '', pc: p.ptCol || null, sh: Math.round(p.ptShield || 0),
    hits: net.hits.slice(-14), fx: net.fxq.slice(-22),
    pj: (g.projectiles || []).filter(q => q.owner === p).slice(0, 8).map(q => [Math.round(q.x), Math.round(q.y), Math.round(q.ang * 100) / 100]) };
  try { net.bc && net.bc.postMessage(s); } catch (e) {}
  try { if (lan.dc && lan.dc.readyState === 'open') lan.dc.send(JSON.stringify(s)); } catch (e) {}
  relayPub(s);
  if (net.nr) { let o = s; if (JSON.stringify(o).length > 3900) o = { ...s, fx: s.fx.slice(-8), hits: s.hits.slice(-8) }; net.nr.presence({ pv: o }).catch(() => {}); }
}
// ghi lại hiệu ứng chiêu của chính mình để bên kia vẽ lại (gọi từ combat.js khi đang 1 vs 1)
const rnd = v => typeof v === 'number' ? Math.round(v * 100) / 100 : v;
globalThis.__fxTap = (kind, a) => {
  if (!G || !G.pvp) return;
  if (kind === 'text' && /^[+\-−]?\d+$/.test(String(a[2]).trim())) return;   // số sát thương: mỗi bên tự hiện
  const o = a[a.length - 1] && typeof a[a.length - 1] === 'object' ? a[a.length - 1] : null, oo = {};
  if (o) for (const k of ['s', 'speed', 'delay', 'rot', 'flip', 'alpha', 'life', 'R', 'col', 'color', 'world', 'fbS']) if (o[k] != null) oo[k] = Array.isArray(o[k]) ? o[k].map(Math.round) : rnd(o[k]);
  const e = kind === 'pfx' ? [a[0], Math.round(a[1]), Math.round(a[2]), oo] : kind === 'fx' ? [a[0], Math.round(a[1]), Math.round(a[2]), oo] : [Math.round(a[0]), Math.round(a[1]), String(a[2]).slice(0, 40), a[3], a[4]];
  net.fxq.push([++net.fxId, kind[0], e]); if (net.fxq.length > 40) net.fxq.splice(0, net.fxq.length - 40);
};

// ---------- đối thủ hiện trên màn hình của mình ----------
ENEMIES.pvp_foe = { char: 'tadiem', name: 'Đối thủ', realm: null, hp: 3000, dmg: 0, speed: 0, sight: 0, reach: 0, windup: 99, scale: 0.85, boss: true, yield: false, still: false };
class RemoteFoe extends Enemy {
  constructor(x, y) { super('pvp_foe', x, y, 'pvp'); this.remote = true; this.skills = []; this.arch = null; this.st = 'idle'; this.d = { ...this.d, still: false }; this.ai = { dodge: 0, guard: 0, combo: 1 }; this.lastSt = {}; }
  update(dt, game) {
    const s = net.opp; this.flash -= dt;
    if (!s) return;
    // nội suy vị trí cho mượt
    const k = 1 - Math.pow(0.0005, dt); this.x += (s.x - this.x) * k; this.y += (s.y - this.y) * k;
    if (Math.hypot(s.x - this.x, s.y - this.y) > 400) { this.x = s.x; this.y = s.y; }
    this.dir = s.d; this.anim = s.an; this.frame = s.fr; this.scale = s.sc || 0.85;
    if (s.at && atlases[s.at]) this.atlas = atlases[s.at];
    this.hp = s.hp; this.maxHp = s.mh; this.invuln = s.inv ? 0.2 : 0; if (s.fl) this.flash = 0.1;
    this.dispName = s.nm || 'Đối thủ';
    if (s.dead && !this.dead) { this.dead = true; this.deadT = 0; } else if (!s.dead && this.dead) { this.dead = false; this.deadT = 0; }
    if (this.dead) this.deadT += dt;
    this.ptT = s.pt ? s.pT : 0; this.ptMax = s.pM; this.ptArt = s.pt; this.ptName = s.pN; this.ptCol = s.pc || [255, 210, 120]; this.oppShield = s.sh;
    // hiệu ứng xấu mình gây lên đối thủ → gửi kèm đòn trúng để bên kia tự chịu
    if (this.st2) for (const id in this.st2) { const q = this.st2[id]; if (STATUS[id] && !STATUS[id].buff && q.t > (this.lastSt[id] || 0) + 0.05) pushHit({ n: 0, st: id, sd: Math.round(q.t * 10) / 10 }); }
    this.lastSt = {}; if (this.st2) for (const id in this.st2) this.lastSt[id] = this.st2[id].t;
    if (this.st2) for (const id in this.st2) if ((this.st2[id].t -= dt) <= 0) delete this.st2[id];
  }
  hurt(n, src, o = {}) {
    if (this.dead || !net.opp) return;
    const P = G && G.pvp, me = G && G.player;
    // đang chịu đòn của đối thủ mà phản lại (phản chấn / phản đòn thần thông): n đã là khí huyết đấu của mình → quy về đơn vị
    const u = P && P.applying ? n / (PVP.unit * me.maxHp) : n / powOf(me);
    // đòn PHẢN (phản đòn / phản chấn / gai thần thông, hoặc mọi đòn bật ra trong lúc mình đang chịu đòn của đối thủ):
    // gắn cờ r để bên kia không phản lại lần nữa. Lỗi cũ: cờ noReflect bị mất khi gửi qua mạng → hai bên phản qua phản lại
    // không dứt (mỗi lần tối thiểu 1 máu, kèm choáng 0.6s và chữ "Phản"), gây sát thương và khống chế bất thường.
    const refl = !!(P && P.applying) || !!(o.noReflect || o.thorn || o.counter);
    if (refl && u < 0.05) return;   // phần phản quá nhỏ: bỏ, không gửi
    const big = !refl && !!(o.ult || o.big || u >= 5);
    const hit = { n: Math.round(u * 100) / 100, s: o.stagger ? Math.min(refl ? 0.3 : 0.8, o.stagger) : 0, b: big ? 1 : 0, x: Math.round(src ? src.x : this.x), y: Math.round(src ? src.y : this.y) };
    if (refl) hit.r = 1; if (o.projectile) hit.p = 1;
    // ĐOẠN SINH: đòn trúng có thể khiến đối thủ không thể hồi máu (đồng bộ sang máy bên kia như mọi trạng thái)
    if (!refl && u >= 0.3) { const ds = big ? PVP.dsBig : Math.random() < PVP.dsP ? PVP.dsDur : 0; if (ds) applyStatus(this, 'doansinh', ds); }
    pushHit(hit);
    // số hiện trên đầu đối thủ: ước lượng theo luật quy đổi (máu thật do bên kia báo về)
    const est = Math.max(1, Math.round(Math.min((big ? PVP.capBig : PVP.cap) * this.maxHp, u * PVP.unit * this.maxHp * ratio(powOf(me), net.opp.pw))));
    this._dealt = est; this.flash = 0.12;
    addText(this.x + (Math.random() - 0.5) * 24, this.y - 125 * this.scale, String(est), '#ffe28a', 21);
  }
}
const ratio = (a, b) => Math.max(0.6, Math.min(1.6, Math.pow((a || 1) / (b || 1), 0.25)));
function pushHit(h) { h.i = ++net.hitId; net.hits.push(h); if (net.hits.length > 30) net.hits.splice(0, net.hits.length - 30); }

// ---------- vào / rời trận ----------
const KEEP = ['scene', 'player', 'npcs', 'enemies', 'allies', 'projectiles', 'eproj', 'chests', 'items', 'pzones', 'zones', 'camFocus', 'extras', 'crowd', 'spot', 'near', 'inPortal'];
export function startPvp(game, code, name) {
  const st = game.state;
  if (game.pvp || game.arena || game.pocket || game.cutscene || game.player.dead || game.mode !== 'play') return false;
  G = game;
  const stash = {}; for (const k of KEEP) stash[k] = game[k];
  stash.flagBoss = st.flags.boss_started;
  ui.panel = null; clearLoops();
  const sc = game.scene = new Scene('pvp_dau'), def = sc.def, sp0 = def.spawn.a;
  const q = game.player = new Player(sp0[0], sp0[1], st); q.world = stash.player.world; q.soul = false; q.applySoul(false);
  q.atlas = stash.player.atlas; { const o = stash.player; if (o.hero) { q.hero = o.hero; q.heroId = o.heroId; q.fightAtlas = o.fightAtlas; q.atlas = o.atlas; } }   // nhân vật đang điều khiển giữ bộ chiêu riêng
  const mh = PVP.hpOf(q.maxHp); q.maxHp = mh; q.hp = mh; q.qi = q.maxQi;
  Object.assign(game, { npcs: [], allies: [], enemies: [], projectiles: [], eproj: [], chests: [], items: [], pzones: [], zones: null, camFocus: null, extras: [], crowd: null, spot: null, near: null, inPortal: null });
  setBaseWeather(def.weather, def.weatherK || 0.3);
  sc.setZoom((def.zoom || 1) * (game.zoomMul || 1)); sc.snap(q);
  st.flags.boss_started = true;
  const A = st.admin, pick = (st.pvpPt && allPT().find(x => x.art === st.pvpPt)) || (A && A.pt && allPT().find(x => x.art === A.pt)) || allPT().find(x => x.art === 'pt_td');
  game.pvp = { code, name: name || ('Tạ Diệm ' + RID.slice(0, 3).toUpperCase()), stash, foe: null, phase: 'wait', t: 0, myDeaths: 0, oppDeaths: 0, seenOppDeaths: 0, downT: 0, ptCd: 0, pt: pick, mh, side: 0, msg: null, over: null };
  connect(code);
  bus.emit('music', 'boss'); bus.emit('sfx', 'soul');
  toast(`Phòng đấu ${code} · chờ bạn vào cùng mã phòng`, false);
  return true;
}
export function leavePvp(game) {
  const P = game.pvp; if (!P) return;
  disconnect(); lanClose(); game.pvp = null; game.mode = 'play'; clearLoops();
  for (const k of KEEP) game[k] = P.stash[k];
  game.state.flags.boss_started = P.stash.flagBoss;
  const def = game.scene.def;
  for (const [x, y, s] of def.fires || []) pfx('campfire', x, y, { loop: true, s: s || 1.4 });
  setBaseWeather(def.weather, def.weatherK || 0.7);
  game.scene.setZoom((def.zoom || 1) * (game.zoomMul || 1)); game.scene.snap(game.player);
  bus.emit('music', game.scene.id);
}
function spawnAt(game, side) {
  const def = game.scene.def, sp = def.spawn[side ? 'b' : 'a'], p = game.player;
  p.x = sp[0]; p.y = sp[1]; p.dead = false; p.deadT = 0; p.hp = p.maxHp; p.qi = p.maxQi; p.invuln = 1.5; p.st2 = {}; p.shieldT = 0; p.ptT = 0; ptOff(p); p.combo = null; p.anim = 'walk'; p.frame = 0; p.kx = p.ky = 0;
  game.projectiles = []; game.scene.snap(p);
}
export function updatePvp(game, dt) {
  const P = game.pvp; if (!P) return; G = game;
  P.t += dt; const p = game.player, s = net.opp, alive = s && performance.now() - net.oppAt < 6000;
  if (game.mode === 'dead') game.mode = 'play';
  if (p.maxHp !== P.mh) { const k = p.hp / p.maxHp; p.maxHp = P.mh; p.hp = Math.round(P.mh * k); }   // giữ khí huyết đấu
  // đối thủ vào / rời phòng
  if (alive && !P.foe) { P.foe = new RemoteFoe(s.x, s.y); game.enemies = [P.foe]; P.side = RID < s.rid ? 0 : 1; spawnAt(game, P.side); P.phase = 'fight'; P.msg = { t: 2.4, s: 'Khai chiến!', c: '#ffd27a' }; bus.emit('sfx', 'soul'); P.seenOppDeaths = s.dn || 0; P.myDeaths = 0; }
  if (!alive && P.foe && performance.now() - net.oppAt > 6000) { game.enemies = []; P.foe = null; P.phase = 'wait'; P.msg = { t: 3, s: 'Đối thủ đã rời phòng', c: '#ff9a8a' }; }
  if (P.foe && !game.enemies.includes(P.foe)) game.enemies = [P.foe];
  if (game.enemies.length > 1) game.enemies = game.enemies.filter(e => e === P.foe);
  // đòn trúng từ đối thủ → mình chịu theo luật quy đổi
  if (s && P.phase === 'fight') {
    P.applying = true;
    for (const h of s.hits || []) {
      if (h.i <= net.seenHit) continue; net.seenHit = h.i;
      if (p.dead || p.invuln > 0) continue;
      if (h.st) { const S = STATUS[h.st]; if (S) applyStatus(p, h.st, S.stun ? Math.min(PVP.stunCap, h.sd || 1) : Math.min(4, h.sd || 2)); continue; }
      const raw = h.n * PVP.unit * p.maxHp * ratio(s.pw, powOf(p)), dmg = Math.max(1, Math.min((h.b ? PVP.capBig : PVP.cap) * p.maxHp, raw));
      const src = P.foe || { x: h.x, y: h.y };
      damage(p, dmg, src, { pvp: true, final: true, stagger: h.s, projectile: !!h.p, noReflect: !!h.r, thorn: !!h.r });   // đòn phản thì không phản tiếp; đòn tầm xa không bị phản
    }
    P.applying = false;
    // hiệu ứng chiêu của đối thủ: vẽ lại đúng chỗ
    for (const [id, k, e] of s.fx || []) {
      if (id <= net.seenFx) continue; net.seenFx = id;
      if (k === 'p') pfx(e[0], e[1], e[2], e[3] || {});
      else if (k === 'f') addFx(e[0], e[1], e[2], { ...(e[3] || {}), raw: true });
      else if (k === 't') addText(e[0], e[1], e[2], e[3], e[4]);
    }
    for (const [x, y, a] of s.pj || []) if (Math.random() < 0.8) fx.list.push({ kind: 'petal', x: x + (Math.random() - 0.5) * 16, y: y + (Math.random() - 0.5) * 10, vx: -Math.cos(a) * 60, vy: 20, rot: Math.random() * 6, vr: 6, t: 0, life: 0.35, col: '#ffb3cf' });
  } else if (s) { net.seenHit = Math.max(net.seenHit, ...(s.hits || []).map(h => h.i), 0); net.seenFx = Math.max(net.seenFx, ...(s.fx || []).map(f => f[0]), 0); }
  // pháp tướng trong 1 vs 1: ai cũng dùng được (phím O), 20 giây, hồi 60 giây; không thi triển chồng
  P.ptCd -= dt;
  if (input.hit('o') && P.phase === 'fight' && !p.dead) {
    if (p.ptT > 0) addText(p.x, p.y - 150, 'Pháp tướng đang hiện thân · không thể thi triển chồng', DIM, 14);
    else if (P.ptCd > 0) addText(p.x, p.y - 150, `Pháp tướng hồi lại sau ${Math.ceil(P.ptCd)}s`, DIM, 14);
    else if (playerPT(game, P.pt, PVP.ptDur)) P.ptCd = PVP.ptCd;
  }
  // thắng / thua từng ván
  if (P.phase === 'fight' && p.dead) { P.myDeaths++; P.phase = 'down'; P.downT = PVP.respawn; P.msg = { t: 3, s: 'Thua ván này', c: '#ff9a8a' }; }
  if (s && (s.dn || 0) > P.seenOppDeaths) { P.oppDeaths += (s.dn || 0) - P.seenOppDeaths; P.seenOppDeaths = s.dn || 0; if (P.phase === 'fight') { P.phase = 'down'; P.downT = PVP.respawn; P.msg = { t: 3, s: 'Thắng ván này!', c: '#ffd27a' }; bus.emit('sfx', 'upgrade'); } }
  if (P.phase === 'down') { P.downT -= dt; p.invuln = Math.max(p.invuln, 0.2);
    if (P.downT <= 0) { if (P.myDeaths >= PVP.win || P.oppDeaths >= PVP.win) { P.phase = 'over'; P.over = { win: P.oppDeaths >= PVP.win }; } else { spawnAt(game, P.side); P.phase = 'fight'; P.msg = { t: 1.6, s: `Ván ${P.myDeaths + P.oppDeaths + 1}`, c: '#ffd27a' }; } } }
  if (P.phase === 'over' || P.phase === 'wait') p.invuln = Math.max(p.invuln, 0.2);
  if (P.msg && (P.msg.t -= dt) <= 0) P.msg = null;
}
export function rematch(game) { const P = game.pvp; if (!P) return; P.myDeaths = 0; P.oppDeaths = 0; P.over = null; P.phase = 'fight'; spawnAt(game, P.side); P.msg = { t: 2, s: 'Trận mới · khai chiến!', c: '#ffd27a' }; }
// ghi hiệu ứng: bật khi đang cập nhật nhân vật của mình và đạn của mình
export const fxRec = on => { globalThis.__fxOn = !!(on && G && G.pvp); };

// ---------- HUD trong trận ----------
export function drawPvpHud(ctx, game) {
  const P = game.pvp; if (!P) return;
  const s = net.opp, alive = s && performance.now() - net.oppAt < 6000;
  ctx.fillStyle = 'rgba(10,6,8,0.6)'; ctx.beginPath(); ctx.roundRect(W / 2 - 170, 118, 340, 50, 10); ctx.fill();
  text(ctx, `${P.name}  ${P.oppDeaths} : ${P.myDeaths}  ${alive ? (s.nm || 'Đối thủ') : '…'}`, W / 2, 140, 17, '#ffd27a', { align: 'center', bold: true, max: 330 });
  text(ctx, `Phòng ${P.code} · ${alive ? (net.via === 'relay' ? 'đã nối (trung chuyển)' : 'đã kết nối') : 'chờ đối thủ'} · thắng ${PVP.win} ván · O: pháp tướng${P.ptCd > 0 ? ` (${Math.ceil(P.ptCd)}s)` : ''}`, W / 2, 160, 11, DIM, { align: 'center', max: 330 });
  if (P.phase === 'wait') {
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, H / 2 - 70, W, 140);
    text(ctx, `Mã phòng: ${P.code}`, W / 2, H / 2 - 12, 38, '#ffd27a', { align: 'center', bold: true });
    text(ctx, 'Gửi mã này cho bạn: vào Hệ thống → Đấu trường → Đấu 1 vs 1 → Vào phòng.', W / 2, H / 2 + 22, 15, INK, { align: 'center' });
    text(ctx, lan.state === 'open' ? 'Đã nối trực tiếp với đối thủ.' : relay.up ? `Đã lên mạng (${relay.up} máy chủ trung chuyển) · chờ đối thủ nhập mã…` : lan.state ? 'Wi‑Fi: ' + LAN_MSG[lan.state] : net.status === 'room' ? 'Đã nối phòng trực tuyến · đang chờ…' : net.status === 'connecting' ? 'Đang kết nối…' : 'Chỉ kết nối được giữa các cửa sổ trên máy này (cần được chia sẻ quyền xem để đấu qua mạng).', W / 2, H / 2 + 46, 12, DIM, { align: 'center' });
  }
  if (P.msg) { const k = Math.min(1, P.msg.t / 0.4); ctx.globalAlpha = k; text(ctx, P.msg.s, W / 2, H / 2 - 120, 40, P.msg.c, { align: 'center', bold: true }); ctx.globalAlpha = 1; }
  button(ctx, 'Rời trận', W - 130, 562, 110, 30, () => leavePvp(game), { size: 13 });
  if (P.phase === 'over') {
    ctx.fillStyle = 'rgba(8,5,6,0.72)'; ctx.fillRect(0, 0, W, H);
    text(ctx, P.over.win ? 'CHIẾN THẮNG' : 'THẤT BẠI', W / 2, H / 2 - 60, 52, P.over.win ? '#ffd27a' : '#ff9a8a', { align: 'center', bold: true });
    text(ctx, `${P.oppDeaths} : ${P.myDeaths}`, W / 2, H / 2, 30, INK, { align: 'center', bold: true });
    button(ctx, 'Đấu lại', W / 2 - 210, H / 2 + 40, 200, 42, () => rematch(game), { primary: true, size: 16 });
    button(ctx, 'Rời phòng', W / 2 + 10, H / 2 + 40, 200, 42, () => leavePvp(game), { size: 16 });
  }
}


// ---------- ĐẤU QUA WI‑FI (cùng mạng nội bộ, khác máy): WebRTC trực tiếp, trao "mã mời" bằng tay, không cần máy chủ ----------
// Chủ phòng tạo mã mời → gửi cho bạn (Zalo / Messenger…) → bạn dán vào, nhận lại "mã trả lời" → gửi ngược cho chủ phòng dán → nối xong.
const lan = { pc: null, dc: null, state: null, code: null };
const LAN_MSG = { wait_join: 'chờ bạn nhập mã phòng', making: 'đang tạo…', wait_answer: 'chờ dán mã trả lời của bạn', answering: 'đang tạo mã trả lời…', wait_host: 'đã gửi mã trả lời, chờ chủ phòng dán', connecting: 'đang nối…', open: 'đã nối', fail: 'nối thất bại (hai máy phải cùng một mạng Wi‑Fi)' };
export const lanState = () => lan;
function lanStatus(msg) { const el = document.getElementById('pvp-lan-st'); if (!el) return;
  if (lan.state !== 'open' && net.via === 'relay' && performance.now() - net.oppAt < 6000) { el.textContent = 'Đã nối với đối thủ qua máy chủ trung chuyển ✓'; el.style.color = '#9ff0b0'; return; }
  if (!msg && lan.state === 'fail' && relay.up) { el.textContent = 'Đường trực tiếp không được, đang chờ đối thủ qua máy chủ trung chuyển…'; el.style.color = '#9fe6ff'; return; } const M = { wait_join: 'Phòng đã mở · chờ đối thủ vào…', making: 'Đang tạo… (vài giây)', wait_answer: 'Chờ bạn gửi lại MÃ TRẢ LỜI', answering: 'Đang tạo mã trả lời… (vài giây)', wait_host: 'Đã có mã trả lời — chờ chủ phòng dán', connecting: 'Đang nối hai máy…', open: 'ĐÃ NỐI! Vào trận.', fail: 'Nối thất bại' };
  el.textContent = msg || ((M[lan.state] || '') + (lan.ice && lan.state !== 'open' ? ` · mạng: ${lan.ice}` : '')); el.style.color = lan.state === 'fail' ? '#ff9a8a' : lan.state === 'open' ? '#9ff0b0' : '#9fe6ff'; }
function lanFail(why) { lan.state = 'fail'; lanStatus('Không nối được. ' + why + ' Kiểm tra: hai máy cùng một Wi‑Fi (không phải Wi‑Fi khách cách ly thiết bị), tắt VPN, rồi tạo phòng lại.'); toast('Wi‑Fi: không nối được — xem hướng dẫn trong hộp mã.', false); }
function lanClose() { try { lan.dc && lan.dc.close(); } catch (e) {} try { lan.pc && lan.pc.close(); } catch (e) {} try { lan.peer && lan.peer.destroy(); } catch (e) {} lan.peer = null; lan.pc = lan.dc = null; lan.state = null; }
const b64e = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64d = s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4))));
// rút gọn SDP: chỉ giữ ufrag, pwd, dấu vân tay và vài ứng viên mạng (UDP)
function pack(sdp, code) {
  const g = re => { const m = sdp.match(re); return m ? m[1] : ''; };
  const fp = g(/a=fingerprint:sha-256 ([0-9A-F:]+)/i).split(':').map(h => String.fromCharCode(parseInt(h, 16))).join('');
  const cands = [...sdp.matchAll(/a=candidate:\S+ 1 udp \d+ (\S+) (\d+) typ (host|srflx)/gi)].slice(0, 8).map(m => [m[1], +m[2], m[3] === 'host' ? 0 : 1]);
  return 'TLD' + b64e(JSON.stringify({ c: code, u: g(/a=ice-ufrag:(\S+)/), p: g(/a=ice-pwd:(\S+)/), f: btoa(fp), k: cands }));
}
function unpack(txt) {
  const t = String(txt || '').trim().replace(/\s+/g, ''); if (!t.startsWith('TLD')) throw new Error('Mã không đúng');
  return JSON.parse(b64d(t.slice(3)));
}
function sdpOf(o, setup) {
  const fp = [...atob(o.f)].map(ch => ch.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0')).join(':');
  const L = ['v=0', 'o=- 4611731400430051336 2 IN IP4 127.0.0.1', 's=-', 't=0 0', 'a=group:BUNDLE 0', 'a=msid-semantic: WMS', 'm=application 9 UDP/DTLS/SCTP webrtc-datachannel', 'c=IN IP4 0.0.0.0'];
  o.k.forEach(([ip, port, ty], i) => L.push(`a=candidate:${i + 1} 1 udp ${ty ? 1686052607 : 2122260223} ${ip} ${port} typ ${ty ? 'srflx raddr 0.0.0.0 rport 0' : 'host'} generation 0`));
  L.push('a=end-of-candidates', `a=ice-ufrag:${o.u}`, `a=ice-pwd:${o.p}`, 'a=ice-options:trickle', `a=fingerprint:sha-256 ${fp}`, `a=setup:${setup}`, 'a=mid:0', 'a=sctp-port:5000', 'a=max-message-size:262144');
  return L.join('\r\n') + '\r\n';
}
function newPc() {
  lanClose();
  const pc = lan.pc = new RTCPeerConnection({ iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] });
  pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') lanFail('Hai máy không tìm thấy nhau qua mạng.'); };
  pc.oniceconnectionstatechange = () => { lan.ice = pc.iceConnectionState; lanStatus(); };
  return pc;
}
function useDc(dc) {
  lan.dc = dc; dc.onopen = () => { lan.state = 'open'; lanStatus(); bus.emit('sfx', 'upgrade'); toast('Đã nối Wi‑Fi với đối thủ!', false); const b = document.getElementById('pvp-lan'); if (b) b.remove(); };
  dc.onclose = () => { if (lan.state === 'open') lan.state = 'fail'; };
  dc.onmessage = e => { try { recv(JSON.parse(e.data), 'p2p'); } catch (er) {} };
}
const gathered = pc => new Promise(r => { if (pc.iceGatheringState === 'complete') return r(); const t = setTimeout(r, 4000); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); r(); } }); });
async function lanHost(game) { try { await lanHost2(game); } catch (e) { lanFail('Lỗi trình duyệt: ' + (e && e.message || e) + '.'); toast('Wi‑Fi lỗi: ' + (e && e.message || e), false); } }
async function lanHost2(game) {
  if (typeof RTCPeerConnection === 'undefined') { toast('Trình duyệt này không hỗ trợ đấu qua Wi‑Fi.', false); return; }
  const code = 'w' + String(1000 + Math.floor(Math.random() * 9000));
  if (!startPvp(game, code)) return;
  lan.state = 'making'; const pc = newPc(); useDc(pc.createDataChannel('pv', { ordered: false, maxRetransmits: 0 }));
  await pc.setLocalDescription(await pc.createOffer()); await gathered(pc);
  const offer = pack(pc.localDescription.sdp, code); lan.state = 'wait_answer';
  lanBox('Bước 1 · Gửi MÃ MỜI này cho bạn (Zalo, Messenger…). Bạn mở game → Đấu 1 vs 1 → "Wi‑Fi: vào phòng" và dán vào.', offer,
    'Bước 2 · Dán MÃ TRẢ LỜI bạn gửi lại rồi bấm Nối:', async ans => {
      try { const o = unpack(ans); lan.state = 'connecting'; lanStatus(); await pc.setRemoteDescription({ type: 'answer', sdp: sdpOf(o, 'active') }); setTimeout(() => { if (lan.pc === pc && lan.state !== 'open') lanFail('Quá 20 giây chưa nối được.'); }, 20000); return true; }
      catch (e) { toast('Mã trả lời không đúng.', false); return false; } });
}
async function lanJoin(game, offerTxt) { try { await lanJoin2(game, offerTxt); } catch (e) { lanFail('Lỗi trình duyệt: ' + (e && e.message || e) + '.'); toast('Wi‑Fi lỗi: ' + (e && e.message || e), false); } }
async function lanJoin2(game, offerTxt) {
  if (typeof RTCPeerConnection === 'undefined') { toast('Trình duyệt này không hỗ trợ đấu qua Wi‑Fi.', false); return; }
  let o; try { o = unpack(offerTxt); } catch (e) { toast('Mã mời không đúng.', false); return; }
  if (!startPvp(game, o.c)) return;
  lan.state = 'answering'; const pc = newPc(); pc.ondatachannel = e => useDc(e.channel);
  await pc.setRemoteDescription({ type: 'offer', sdp: sdpOf(o, 'actpass') });
  await pc.setLocalDescription(await pc.createAnswer()); await gathered(pc);
  lan.state = 'wait_host'; setTimeout(() => { if (lan.pc === pc && lan.state !== 'open') lanFail('Chủ phòng chưa dán mã trả lời hoặc hai máy không thấy nhau.'); }, 90000);
  lanBox('Gửi MÃ TRẢ LỜI này lại cho chủ phòng. Khi chủ phòng dán xong, hai bên tự nối.', pack(pc.localDescription.sdp, o.c));
}

// ---------- PHÒNG BẰNG MÃ 4 SỐ (khác máy, khác mạng đều được): máy chủ PeerJS chỉ dùng để hai bên tìm nhau, sau đó nối WebRTC trực tiếp
// (có máy chuyển tiếp TURN dự phòng khi hai máy không thấy nhau trực tiếp). Trong trang Claude còn nối thêm qua "room" của trang.
let peerLib = null;
function loadPeer() {
  if (globalThis.Peer) return Promise.resolve(globalThis.Peer);
  if (peerLib) return peerLib;
  peerLib = new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';
    sc.onload = () => globalThis.Peer ? ok(globalThis.Peer) : no(new Error('không tải được thư viện nối mạng')); sc.onerror = () => { peerLib = null; no(new Error('không tải được thư viện nối mạng')); }; document.head.append(sc); });
  return peerLib;
}
const PEER_CFG = { config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' },
  { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' }] } };
function useConn(conn) {
  lan.dc = { get readyState() { return conn.open ? 'open' : 'closed'; }, send: d => conn.send(d), close: () => conn.close() };
  const opened = () => { lan.state = 'open'; lanStatus(); bus.emit('sfx', 'upgrade'); toast('Đã nối với đối thủ!', false); const b = document.getElementById('pvp-lan'); if (b) b.remove(); };
  if (conn.open) opened(); else conn.on('open', opened);
  conn.on('data', d => { try { recv(typeof d === 'string' ? JSON.parse(d) : d, 'p2p'); } catch (e) {} });
  conn.on('close', () => { if (lan.state === 'open') { lan.state = 'fail'; toast('Đối thủ đã rời phòng.', false); } });
}
function codeBox(msg, code) {
  const old = document.getElementById('pvp-lan'); if (old) old.remove();
  const box = document.createElement('div'); box.id = 'pvp-lan';
  box.style.cssText = 'position:fixed;left:50%;top:44%;transform:translate(-50%,-50%);width:min(460px,92vw);background:#1c1410;border:2px solid #d9b56a;border-radius:10px;padding:14px 16px;z-index:99;color:#f3e9d2;font:14px serif;text-align:center';
  const p = document.createElement('div'); p.textContent = msg; box.append(p);
  if (code) { const c = document.createElement('div'); c.textContent = code; c.style.cssText = 'font:bold 44px monospace;letter-spacing:10px;color:#ffd27a;margin:10px 0'; box.append(c); }
  const stl = document.createElement('div'); stl.id = 'pvp-lan-st'; stl.style.cssText = 'margin:6px 0;font-weight:bold'; box.append(stl); setTimeout(() => lanStatus(), 0);
  const b = document.createElement('button'); b.textContent = 'Đóng'; b.style.cssText = 'font:14px serif;padding:6px 14px;background:#333;color:#fff;border:1px solid #d9b56a;border-radius:6px;cursor:pointer'; b.onclick = () => box.remove(); box.append(b);
  box.onkeydown = e => e.stopPropagation(); document.body.append(box);
}
async function roomHost(game, tries = 0) {
  const code = String(1000 + Math.floor(Math.random() * 9000));
  if (!startPvp(game, code)) return;
  lan.state = 'wait_join'; codeBox('Gửi MÃ PHÒNG này cho bạn. Bạn mở game → Đấu 1 vs 1 → "Vào phòng" và nhập mã. Khác Wi‑Fi, khác mạng (4G…) đều được.', code);
  let Peer; try { Peer = await loadPeer(); } catch (e) { return; }   // không có đường trực tiếp: vẫn nối qua trung chuyển
  const peer = lan.peer = new Peer('tldpvp-' + code, PEER_CFG);
  peer.on('open', () => { if (lan.state !== 'open') lanStatus(); });
  peer.on('connection', conn => { if (lan.state === 'open') { conn.on('open', () => conn.close()); return; } lan.state = 'connecting'; lanStatus(); useConn(conn); });
  peer.on('error', e => { if (e.type === 'unavailable-id' && tries < 3) { try { peer.destroy(); } catch (er) {} return roomHost(game, tries + 1); }
    if (lan.state !== 'open') { lan.state = 'fail'; lanStatus(relay.up ? '' : 'Lỗi nối mạng: ' + (e.type || e.message) + '. Thử tạo phòng lại.'); } });
}
async function roomJoin(game, code) {
  if (!startPvp(game, code)) return;
  lan.state = 'connecting'; codeBox('Đang vào phòng ' + code + '…', null);
  let Peer; try { Peer = await loadPeer(); } catch (e) { lan.state = 'fail'; lanStatus(relay.up ? '' : 'Không tải được phần nối mạng (' + e.message + ').'); return; }
  const peer = lan.peer = new Peer(PEER_CFG);
  peer.on('open', () => { const conn = peer.connect('tldpvp-' + code, { reliable: false, serialization: 'json' }); useConn(conn);
    setTimeout(() => { if (lan.peer === peer && lan.state !== 'open') { lan.state = 'fail'; lanStatus(net.via === 'relay' || relay.up ? '' : 'Quá 25 giây chưa nối được. Kiểm tra lại mã phòng, hoặc nhờ bạn tạo phòng mới.'); } }, 25000); });
  peer.on('error', e => { if (lan.state === 'open') return; lan.state = 'fail'; if (relay.up) return lanStatus(); lanStatus(e.type === 'peer-unavailable' ? 'Không có phòng ' + code + ' (sai mã hoặc chủ phòng đã đóng).' : 'Lỗi nối mạng: ' + (e.type || e.message) + '.'); });
}
// hộp thoại HTML: hiện mã để sao chép, ô dán mã
function lanBox(msg, code, ask, onPaste) {
  const old = document.getElementById('pvp-lan'); if (old) old.remove();
  const box = document.createElement('div'); box.id = 'pvp-lan';
  box.style.cssText = 'position:fixed;left:50%;top:46%;transform:translate(-50%,-50%);width:min(560px,92vw);background:#1c1410;border:2px solid #d9b56a;border-radius:10px;padding:14px 16px;z-index:99;color:#f3e9d2;font:14px serif;text-align:left';
  const css = 'width:100%;box-sizing:border-box;font:12px monospace;background:#0d0907;color:#ffd27a;border:1px solid #8a6a3a;border-radius:6px;padding:6px;margin:6px 0;resize:none';
  const btn = (t, f, bg = '#7a2a1a') => { const b = document.createElement('button'); b.textContent = t; b.style.cssText = `font:14px serif;padding:6px 12px;margin-right:8px;background:${bg};color:#fff;border:1px solid #d9b56a;border-radius:6px;cursor:pointer`; b.onclick = f; return b; };
  const p = document.createElement('div'); p.textContent = msg; box.append(p);
  const stl = document.createElement('div'); stl.id = 'pvp-lan-st'; stl.style.cssText = 'margin:6px 0;font-weight:bold'; box.append(stl); setTimeout(() => lanStatus(), 0);
  if (code) { const ta = document.createElement('textarea'); ta.readOnly = true; ta.rows = 4; ta.value = code; ta.style.cssText = css; ta.onclick = () => ta.select();
    const cp = btn('Sao chép mã', () => { ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} if (navigator.clipboard) navigator.clipboard.writeText(code).then(() => { cp.textContent = 'Đã sao chép ✓'; }, () => { if (ok) cp.textContent = 'Đã sao chép ✓'; }); else if (ok) cp.textContent = 'Đã sao chép ✓'; });
    const hint = document.createElement('div'); hint.textContent = 'Nếu nút không chép được: bấm vào ô mã (tự bôi đen) rồi nhấn Ctrl+C.'; hint.style.cssText = 'font-size:12px;color:#b9ab8e;margin:4px 0';
    box.append(ta, cp, hint); setTimeout(() => { try { ta.focus(); ta.select(); } catch (e) {} }, 50); }
  if (onPaste) { const q = document.createElement('div'); q.textContent = ask; q.style.marginTop = '10px'; const ta2 = document.createElement('textarea'); ta2.rows = 4; ta2.placeholder = 'Dán mã vào đây…'; ta2.style.cssText = css; ta2.onkeydown = e => e.stopPropagation();
    const go = btn('Nối', async () => { if (await onPaste(ta2.value)) { go.textContent = 'Đang nối…'; go.disabled = true; } }); box.append(q, ta2, go); }
  box.append(btn('Đóng', () => box.remove(), '#333'));
  box.onkeydown = e => e.stopPropagation(); document.body.append(box);
}
function askOffer(game) {
  const old = document.getElementById('pvp-lan'); if (old) old.remove();
  const box = document.createElement('div'); box.id = 'pvp-lan';
  box.style.cssText = 'position:fixed;left:50%;top:46%;transform:translate(-50%,-50%);width:min(560px,92vw);background:#1c1410;border:2px solid #d9b56a;border-radius:10px;padding:14px 16px;z-index:99;color:#f3e9d2;font:14px serif';
  const p = document.createElement('div'); p.textContent = 'Dán MÃ MỜI chủ phòng gửi cho bạn (hai máy cùng một mạng Wi‑Fi):';
  const ta = document.createElement('textarea'); ta.rows = 5; ta.placeholder = 'TLD…'; ta.style.cssText = 'width:100%;box-sizing:border-box;font:12px monospace;background:#0d0907;color:#ffd27a;border:1px solid #8a6a3a;border-radius:6px;padding:6px;margin:8px 0;resize:none'; ta.onkeydown = e => e.stopPropagation();
  const ok = document.createElement('button'); ok.textContent = 'Vào phòng'; ok.style.cssText = 'font:14px serif;padding:6px 14px;margin-right:8px;background:#7a2a1a;color:#fff;border:1px solid #d9b56a;border-radius:6px;cursor:pointer';
  const no = document.createElement('button'); no.textContent = 'Hủy'; no.style.cssText = ok.style.cssText + ';background:#333';
  ok.onclick = () => { const v = ta.value; box.remove(); lanJoin(game, v); }; no.onclick = () => box.remove();
  box.append(p, ta, ok, no); document.body.append(box); setTimeout(() => ta.focus(), 30);
}
// ---------- bảng chọn (Hệ thống → Đấu trường → Đấu 1 vs 1) ----------
const pv = { code: '', name: '' };
function askCode(game, cb) {
  const old = document.getElementById('pvp-code'); if (old) old.remove();
  const box = document.createElement('div'); box.id = 'pvp-code';
  box.style.cssText = 'position:fixed;left:50%;top:40%;transform:translate(-50%,-50%);background:#1c1410;border:2px solid #d9b56a;border-radius:10px;padding:16px 18px;z-index:99;color:#f3e9d2;font:15px serif;text-align:center';
  const lab = document.createElement('div'); lab.textContent = 'Nhập MÃ PHÒNG 4 số bạn nhận được:'; lab.style.marginBottom = '8px';
  const inp = document.createElement('input'); inp.maxLength = 6; inp.inputMode = 'numeric'; inp.value = pv.code; inp.style.cssText = 'font:22px monospace;width:120px;text-align:center;padding:4px;background:#0d0907;color:#ffd27a;border:1px solid #8a6a3a';
  const ok = document.createElement('button'); ok.textContent = 'Vào phòng'; ok.style.cssText = 'margin-left:8px;font:15px serif;padding:6px 12px;background:#7a2a1a;color:#fff;border:1px solid #d9b56a;border-radius:6px;cursor:pointer';
  const no = document.createElement('button'); no.textContent = 'Hủy'; no.style.cssText = ok.style.cssText + ';background:#333';
  const go = () => { const c = inp.value.replace(/\D/g, '').slice(0, 6); box.remove(); if (c.length >= 3) cb(c); };
  ok.onclick = go; no.onclick = () => box.remove(); inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') go(); if (e.key === 'Escape') box.remove(); };
  box.append(lab, inp, ok, no); document.body.append(box); setTimeout(() => inp.focus(), 30);
}
export function drawPvpPanel(ctx, game, x0, y0) {
  globalThis.__pvpXY = [x0, y0];
  const st = game.state, A = st.admin;
  text(ctx, 'Đấu 1 vs 1 với bạn bè', x0, y0 + 14, 22, INK, { bold: true });
  text(ctx, 'Giữ nguyên chiêu thức và trang bị của mỗi người. Sát thương, khí huyết quy đổi: một đòn tối đa 7% (tuyệt kĩ 12%). Hút máu chỉ còn 30% (tối đa 2.5%/giây); đòn trúng có thể gây Đoạn Sinh: không thể hồi máu.', x0, y0 + 38, 12, DIM, { max: 860 });
  text(ctx, `Khí huyết đấu của bạn: ${PVP.hpOf(game.player.maxHp)} · thắng ${PVP.win} ván trước là thắng trận · pháp tướng (phím O) ${PVP.ptDur} giây, hồi ${PVP.ptCd} giây.`, x0, y0 + 56, 12, INK, { max: 860 });
  const can = !game.cutscene && !ui.dialog && !game.duel && !game.arena && !game.pocket && !game.pvp && game.mode === 'play' && !game.player.dead && !game.player.locked && !game.enemies.some(e => !e.dead && !e.yielded && e.group !== 'rock');
  const why = () => game.cutscene || ui.dialog ? 'Đang trong đoạn cốt truyện — xem xong hội thoại rồi vào đấu.' : game.enemies.some(e => !e.dead && !e.yielded && e.group !== 'rock') ? 'Còn kẻ địch quanh đây — đánh xong hoặc về bản đồ an toàn rồi vào đấu.' : game.arena || game.pocket || game.duel ? 'Đang ở đấu trường / bí cảnh — rời ra trước.' : 'Chưa thể vào đấu lúc này.';
  button(ctx, 'Tạo phòng', x0, y0 + 76, 250, 42, () => { if (!can) return toast(why(), false); roomHost(game); }, { primary: can, size: 16 });
  button(ctx, 'Vào phòng (nhập mã)', x0 + 264, y0 + 76, 250, 42, () => { if (!can) return toast(why(), false); askCode(game, c => { pv.code = c; roomJoin(game, c); }); }, { primary: can, size: 16 });
  button(ctx, 'Mã mời thủ công', x0 + 560, y0 + 82, 140, 30, () => { if (!can) return toast(why(), false); lanHost(game); }, { size: 12 });
  button(ctx, 'Dán mã mời', x0 + 708, y0 + 82, 140, 30, () => { if (!can) return toast(why(), false); askOffer(game); }, { size: 12 });
  text(ctx, 'Người A bấm "Tạo phòng" → nhận MÃ PHÒNG 4 số, gửi cho B → B bấm "Vào phòng", nhập mã → hai bên tự nối. Khác Wi‑Fi, 4G đều được (nối trực tiếp, không được thì qua máy chủ trung chuyển).', x0, y0 + 132, 12, '#9fe6ff', { max: 860 });
  text(ctx, can ? 'Không nối được (mạng chặn)? Dùng "Mã mời thủ công": hai bên chép / dán mã cho nhau, chỉ cần cùng một Wi‑Fi.' : '⚠ ' + why(), x0, y0 + 150, 11, can ? DIM : '#ff9a8a', { max: 860 });
  // chọn pháp tướng mang vào trận
  const own = A ? allPT() : allPT().filter(x => x.art === 'pt_td' || x.art === 'ptc32');
  const cur = st.pvpPt && own.find(x => x.art === st.pvpPt) ? st.pvpPt : (A && A.pt) || 'pt_td';
  text(ctx, 'Pháp tướng mang vào trận' + (A ? ' (Admin: mọi pháp tướng)' : ''), x0, y0 + 170, 15, '#9fe6ff', { bold: true });
  const per = 12, page = ui.pvpPage || 0, pages = Math.ceil(own.length / per);
  own.slice(page * per, page * per + per).forEach((P, i) => button(ctx, `${P.art === cur ? '✓ ' : ''}${P.name}`, x0 + (i % 3) * 196, y0 + 182 + Math.floor(i / 3) * 36, 190, 32, () => { st.pvpPt = P.art; }, { size: 11, primary: P.art === cur }));
  if (pages > 1) { button(ctx, '◀', x0, y0 + 330, 50, 28, () => { ui.pvpPage = (page + pages - 1) % pages; }, { size: 13 }); text(ctx, `${page + 1}/${pages}`, x0 + 80, y0 + 350, 13, INK, { align: 'center' }); button(ctx, '▶', x0 + 110, y0 + 330, 50, 28, () => { ui.pvpPage = (page + 1) % pages; }, { size: 13 }); }
  const P = allPT().find(x => x.art === cur), im = P && assets.img['pfx/pfx_' + P.art + '_b'], m = P && PFX[P.art];
  if (im && m) { const h = 170, s = h / m.fh; ctx.drawImage(im, 0, 0, m.fw, m.fh, x0 + 610 + (110 - m.fw * s) / 2, y0 + 168, m.fw * s, h); }
  if (P) { const tt = ttOf(P.art, P.name); text(ctx, 'Thần thông · ' + tt.name, x0 + 730, y0 + 182, 13, '#ffd27a', { bold: true, max: 140 }); ttLines(tt).forEach((l, j) => text(ctx, '· ' + l, x0 + 730, y0 + 200 + j * 15, 10, INK, { max: 140 })); }
}
globalThis.__lan = { host: lanHost, join: lanJoin, rhost: roomHost, rjoin: roomJoin, st: () => lan.state };
globalThis.__pvpNet = pvpNet;
globalThis.__startPvp = startPvp;
