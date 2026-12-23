// MÁY CHỦ BẢN ONLINE "Ta Là Tà Đế" (Cloudflare Worker + Durable Object)
// Một Durable Object "world" giữ: tài khoản (tên + mật khẩu băm PBKDF2), bản lưu nhân vật, bang hội.
// Trong bộ nhớ (gắn vào từng WebSocket): vị trí, bản đồ, tổ đội, chế độ PK.
// Giao thức: JSON qua WebSocket /ws. Xem js/olnet.js phía game.

const SAFE = new Set(['ol_matinh', 'ol_vanson', 'ol_lacduong', 'ol_kimlang', 'ol_thienkiem', 'ol_vandao', 'ol_thaihuyen', 'ol_quylinh', 'ol_honghoa', 'ol_tamma', 'ol_cho']);          // vùng an toàn: không PK
const NAME_RE = /^[\p{L}\p{N}_ ]{2,16}$/u;
const MAX_SAVE = 250000, PARTY_MAX = 5, CLAN_MAX = 30;

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/ws') {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('Cần WebSocket', { status: 426 });
      return env.WORLD.get(env.WORLD.idFromName('world')).fetch(req);
    }
    if (url.pathname === '/status') return env.WORLD.get(env.WORLD.idFromName('world')).fetch(req);
    return new Response('Máy chủ Ta Là Tà Đế Online đang chạy.', { headers: { 'content-type': 'text/plain; charset=utf-8', 'access-control-allow-origin': '*' } });
  },
};

const enc = new TextEncoder();
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
async function hashPass(pass, salt) {
  const key = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveBits']);
  return b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 60000 }, key, 256));
}
const rnd = n => b64(crypto.getRandomValues(new Uint8Array(n))).replace(/[^A-Za-z0-9]/g, '').slice(0, n);
const low = s => String(s || '').trim().toLowerCase();

export class World {
  constructor(ctx, env) { this.ctx = ctx; this.env = env; }

  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === '/status') {
      const on = this.socks().filter(w => this.att(w).name).map(w => { const a = this.att(w); return { n: a.name, lv: a.lv, s: a.s }; });
      return new Response(JSON.stringify({ online: on.length, players: on }), { headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' } });
    }
    const pair = new WebSocketPair(); const [client, server] = Object.values(pair);
    this.ctx.acceptWebSocket(server); server.serializeAttachment({ t0: Date.now() });
    return new Response(null, { status: 101, webSocket: client });
  }

  // ---------- tiện ích ----------
  socks() { return this.ctx.getWebSockets(); }
  att(ws) { try { return ws.deserializeAttachment() || {}; } catch (e) { return {}; } }
  setAtt(ws, a) { ws.serializeAttachment(a); }
  send(ws, m) { try { ws.send(JSON.stringify(m)); } catch (e) {} }
  byName(n) { const l = low(n); return this.socks().find(w => low(this.att(w).name) === l); }
  online() { return this.socks().filter(w => this.att(w).name); }
  sys(ws, m) { this.send(ws, { t: 'sys', m }); }
  bcast(m, filter) { for (const w of this.online()) if (!filter || filter(w, this.att(w))) this.send(w, m); }
  pub(a) { return { n: a.name, s: a.s, x: a.x, y: a.y, d: a.d, an: a.an, c: a.c, lv: a.lv, hp: a.hp, mh: a.mh, pk: !!a.pk, cl: a.clan || '', ti: a.ti || '', pet: a.pet || '', mt: a.mt || '', br: a.br || 'p', vt: a.vt == null ? null : a.vt, of: a.of || '', dead: !!a.dead }; }

  // ---------- vòng nhận tin ----------
  async webSocketMessage(ws, raw) {
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    const a = this.att(ws);
    try {
      if (m.t === 'reg' || m.t === 'login' || m.t === 'resume') return await this.auth(ws, a, m);
      if (!a.name) return this.send(ws, { t: 'err', m: 'Chưa đăng nhập.' });
      const h = this['on_' + m.t]; if (h) await h.call(this, ws, a, m);
    } catch (e) { this.send(ws, { t: 'err', m: 'Lỗi máy chủ: ' + e.message }); }
  }
  async webSocketClose(ws) { this.leave(ws); }
  async webSocketError(ws) { this.leave(ws); }
  leave(ws) {
    const a = this.att(ws); if (!a.name) return;
    this.bcast({ t: 'gone', n: a.name }, (w, b) => b.s === a.s && w !== ws);
    if (a.party) this.partyDrop(a.name, a.party, ws);
    this.bcast({ t: 'sys', m: `${a.name} đã rời khỏi giang hồ.`, quiet: true }, (w) => w !== ws);
  }

  // ---------- tài khoản ----------
  async auth(ws, a, m) {
    const st = this.ctx.storage;
    let acc;
    if (m.t === 'resume') {
      const n = await st.get('tok:' + m.token); if (!n) return this.send(ws, { t: 'auth', ok: false, err: 'Phiên đăng nhập đã hết, đăng nhập lại.' });
      acc = await st.get('acc:' + low(n));
    } else {
      const name = String(m.name || '').trim().replace(/\s+/g, ' '), pass = String(m.pass || '');
      if (!NAME_RE.test(name)) return this.send(ws, { t: 'auth', ok: false, err: 'Tên 2–16 ký tự, chỉ gồm chữ, số, khoảng trắng.' });
      if (pass.length < 4 || pass.length > 64) return this.send(ws, { t: 'auth', ok: false, err: 'Mật khẩu 4–64 ký tự.' });
      acc = await st.get('acc:' + low(name));
      if (m.t === 'reg') {
        if (acc) return this.send(ws, { t: 'auth', ok: false, err: 'Tên này đã có người dùng.' });
        const salt = rnd(16); acc = { name, salt, hash: await hashPass(pass, salt), save: null, clan: '', created: Date.now() };
        await st.put('acc:' + low(name), acc);
      } else {
        if (!acc || (await hashPass(pass, acc.salt)) !== acc.hash) return this.send(ws, { t: 'auth', ok: false, err: 'Sai tên hoặc mật khẩu.' });
      }
    }
    if (!acc) return this.send(ws, { t: 'auth', ok: false, err: 'Không tìm thấy tài khoản.' });
    const old = this.byName(acc.name); if (old && old !== ws) { this.sys(old, 'Tài khoản đăng nhập ở nơi khác.'); const oa = this.att(old); if (oa.party) this.partyDrop(oa.name, oa.party, old); this.setAtt(old, { t0: oa.t0 }); try { old.close(4000, 'dup'); } catch (e) {} }
    const token = rnd(32); await st.put('tok:' + token, acc.name);
    if (acc.clan && !(await st.get('clan:' + low(acc.clan)))) { acc.clan = ''; await st.put('acc:' + low(acc.name), acc); }
    this.setAtt(ws, { ...a, name: acc.name, clan: acc.clan || '', t0: Date.now() });
    this.send(ws, { t: 'auth', ok: true, name: acc.name, token, save: acc.save, clan: acc.clan || '' });
    this.bcast({ t: 'sys', m: `${acc.name} vừa vào giang hồ.`, quiet: true }, w => w !== ws);
    if (acc.clan) this.sendClan(acc.clan);
  }
  async on_save(ws, a, m) {
    const s = JSON.stringify(m.data || null); if (s.length > MAX_SAVE) return this.sys(ws, 'Bản lưu quá lớn.');
    const k = 'acc:' + low(a.name), acc = await this.ctx.storage.get(k); if (!acc) return;
    acc.save = m.data; acc.lv = m.data && m.data.ol && m.data.ol.lv; acc.saved = Date.now(); await this.ctx.storage.put(k, acc);
    this.send(ws, { t: 'saved', at: acc.saved });
  }
  async on_logout(ws, a, m) { if (m.token) await this.ctx.storage.delete('tok:' + m.token); try { ws.close(1000, 'bye'); } catch (e) {} }

  // ---------- vị trí ----------
  on_pos(ws, a, m) {
    const prev = a.s;
    Object.assign(a, { s: String(m.s || '').slice(0, 40), x: +m.x || 0, y: +m.y || 0, d: m.d | 0, an: String(m.an || 'walk').slice(0, 12), c: String(m.c || '').slice(0, 20), lv: m.lv | 0, hp: m.hp | 0, mh: m.mh | 0, pk: !!m.pk, br: m.br === 'm' ? 'm' : 'p', vt: m.vt == null ? null : Math.max(0, Math.min(5, m.vt | 0)), of: String(m.of || '').replace(/[^0-9.]/g, '').slice(0, 14), ti: String(m.ti || '').slice(0, 24), pet: String(m.pet || '').slice(0, 20), mt: String(m.mt || '').slice(0, 20), dead: !!m.dead });
    this.setAtt(ws, a);
    if (prev && prev !== a.s) this.bcast({ t: 'gone', n: a.name }, (w, b) => b.s === prev && w !== ws);
    const msg = { t: 'p', ...this.pub(a) };
    this.bcast(msg, (w, b) => b.s === a.s && w !== ws);
    if (prev !== a.s) for (const w of this.online()) { const b = this.att(w); if (w !== ws && b.s === a.s) this.send(ws, { t: 'p', ...this.pub(b) }); }   // vào bản đồ: nhận ngay người đang ở đó
    if (a.party) { this._pt = this._pt || {}; const now = Date.now(); if (!(this._pt[a.party] > now - 2000)) { this._pt[a.party] = now; this.partyInfo(a.party); } }
  }
  // hộ thể tổ đội: chuyển buff cho đồng đội cùng bản đồ (giới hạn giá trị để không gian lận)
  on_pbuff(ws, a, m) { if (!a.party) return; const b = m.b || {}, c = (v, mx) => Math.max(0, Math.min(mx, +v || 0));
    const B = { t: c(b.t, 30), nm: String(b.nm || '').slice(0, 24), art: String(b.art || '').slice(0, 24), dodge: c(b.dodge, 25), crit: c(b.crit, 25), counter: c(b.counter, 35), pen: c(b.pen, 30) };
    this.bcast({ t: 'pbuff', from: a.name, b: B, x: +m.x || 0, y: +m.y || 0 }, (w, o) => w !== ws && o.party === a.party && o.s === a.s); }
  // số người mỗi khu của một bản đồ (scene id; khu 2..6 có hậu tố ~n)
  on_khu(ws, a, m) { const sid = String(m.s || '').split('~')[0], n = [0, 0, 0, 0, 0, 0];
    for (const w of this.online()) { const b = this.att(w), [s0, k] = String(b.s || '').split('~'); if (s0 === sid) n[Math.max(1, Math.min(6, +k || 1)) - 1]++; }
    this.send(ws, { t: 'khu', s: sid, n }); }
  // xem thông tin người chơi khác: lấy từ bản lưu gần nhất (trang bị, chỉ số gốc, bang, danh hiệu)
  async on_insp(ws, a, m) { const acc = await this.ctx.storage.get('acc:' + low(String(m.name || ''))); if (!acc || !acc.save || !acc.save.ol) return this.send(ws, { t: 'insp', name: m.name, err: 'Không tìm thấy người chơi.' });
    const o = acc.save.ol, g = o.gear || {}, on = g.on || {}, worn = (g.bag || []).filter(it => Object.values(on).includes(it.uid));
    const w = this.byName(acc.name), b = w ? this.att(w) : null;
    this.send(ws, { t: 'insp', name: acc.name, online: !!w, clan: acc.clan || '', ti: b ? b.ti : '', d: { cls: o.cls, lv: o.lv, attr: o.attr, gear: { on, bag: worn }, pas: o.pas, pets: o.pets, title: o.title, titlesU: o.titlesU, mount: o.mount, ach: o.ach, kills: o.kills, gb: o.gb, sk: o.sk, items: {}, gems: {} } }); }
  on_who(ws) { this.send(ws, { t: 'who', list: this.online().map(w => { const b = this.att(w); return { n: b.name, lv: b.lv, s: b.s, cl: b.clan || '', c: b.c }; }) }); }

  // ---------- chat ----------
  on_chat(ws, a, m) {
    const txt = String(m.m || '').trim().slice(0, 160); if (!txt) return;
    const now = Date.now(); if (a.lastChat && now - a.lastChat < 700) return this.sys(ws, 'Nói chậm thôi.'); a.lastChat = now; this.setAtt(ws, a);
    const msg = { t: 'chat', ch: m.ch, n: a.name, m: txt, cl: a.clan || '' };
    if (m.ch === 'c') { if (!a.clan) return this.sys(ws, 'Chưa vào bang hội.'); this.bcast(msg, (w, b) => b.clan === a.clan); }
    else if (m.ch === 'p') { if (!a.party) return this.sys(ws, 'Chưa vào tổ đội.'); this.bcast(msg, (w, b) => b.party === a.party); }
    else if (m.ch === 'm') { const w = this.byName(m.to); if (!w) return this.sys(ws, 'Người đó không online.'); this.send(w, { ...msg, ch: 'm' }); this.send(ws, { ...msg, ch: 'm', to: this.att(w).name }); }
    else this.bcast({ ...msg, ch: 'w' });
  }

  // ---------- tổ đội (trong bộ nhớ, gắn vào kết nối) ----------
  partyMembers(leader) { return this.online().filter(w => this.att(w).party === leader); }
  partyInfo(leader) {
    const mem = this.partyMembers(leader).map(w => { const b = this.att(w); return { n: b.name, lv: b.lv, s: b.s, hp: b.hp, mh: b.mh, c: b.c }; });
    for (const w of this.partyMembers(leader)) this.send(w, { t: 'party', lead: leader, mem });
  }
  partyDrop(name, leader, skipWs) {
    const rest = this.partyMembers(leader).filter(w => w !== skipWs && this.att(w).name !== name);
    if (rest.length <= 1) { for (const w of rest) { const b = this.att(w); b.party = ''; this.setAtt(w, b); this.send(w, { t: 'party', lead: '', mem: [] }); this.sys(w, 'Tổ đội đã giải tán.'); } return; }
    let lead = leader; if (low(name) === low(leader)) { lead = this.att(rest[0]).name; for (const w of rest) { const b = this.att(w); b.party = lead; this.setAtt(w, b); } }
    this.partyInfo(lead); for (const w of rest) this.sys(w, `${name} đã rời tổ đội.`);
  }
  // lời mời chờ (60 giây): chỉ người được mời mới vào được tổ đội / bang
  inv(k, to, from) { this._inv = this._inv || new Map(); this._inv.set(k + ':' + low(to) + ':' + low(from), Date.now() + 60000); }
  useInv(k, to, from) { const key = k + ':' + low(to) + ':' + low(String(from || '')), t = this._inv && this._inv.get(key); if (!t || t < Date.now()) return false; this._inv.delete(key); return true; }
  on_pinv(ws, a, m) {
    const w = this.byName(m.to); if (!w || w === ws) return this.sys(ws, 'Không tìm thấy người chơi.');
    const b = this.att(w); if (b.party) return this.sys(ws, `${b.name} đã có tổ đội.`);
    if (a.party && low(a.party) !== low(a.name)) return this.sys(ws, 'Chỉ đội trưởng được mời.');
    if (a.party && this.partyMembers(a.party).length >= PARTY_MAX) return this.sys(ws, 'Tổ đội đã đủ 5 người.');
    this.inv('p', b.name, a.name); this.send(w, { t: 'pinv', from: a.name }); this.sys(ws, `Đã mời ${b.name} vào tổ đội.`);
  }
  on_pacc(ws, a, m) {
    if (!this.useInv('p', a.name, m.from)) return this.sys(ws, 'Lời mời đã hết hạn.');
    const w = this.byName(m.from); if (!w) return this.sys(ws, 'Người mời đã offline.'); if (a.party) return this.sys(ws, 'Ngươi đã có tổ đội.');
    const b = this.att(w); const lead = b.party || b.name;
    if (this.partyMembers(lead).length >= PARTY_MAX) return this.sys(ws, 'Tổ đội đã đủ người.');
    if (!b.party) { b.party = b.name; this.setAtt(w, b); }
    a.party = lead; this.setAtt(ws, a); this.partyInfo(lead);
    for (const x of this.partyMembers(lead)) this.sys(x, `${a.name} đã vào tổ đội.`);
  }
  on_pleave(ws, a) { if (!a.party) return; const lead = a.party; a.party = ''; this.setAtt(ws, a); this.send(ws, { t: 'party', lead: '', mem: [] }); this.partyDrop(a.name, lead, ws); }
  on_pkick(ws, a, m) { if (!a.party || low(a.party) !== low(a.name)) return; const w = this.byName(m.who); if (!w) return; const b = this.att(w); if (b.party !== a.party) return; b.party = ''; this.setAtt(w, b); this.send(w, { t: 'party', lead: '', mem: [] }); this.sys(w, 'Ngươi bị mời ra khỏi tổ đội.'); this.partyDrop(b.name, a.party, w); }
  // chia kinh nghiệm: đồng đội cùng bản đồ nhận phần chia
  on_kill(ws, a, m) { if (!a.party) return; const exp = Math.max(0, Math.min(1e6, m.exp | 0)); for (const w of this.partyMembers(a.party)) { const b = this.att(w); if (w !== ws && b.s === a.s) this.send(w, { t: 'pexp', exp: Math.round(exp * 0.4), from: a.name }); } }

  // ---------- bang hội (lưu lâu dài) ----------
  async clan(n) { return n ? await this.ctx.storage.get('clan:' + low(n)) : null; }
  async setAccClan(name, clan) { const k = 'acc:' + low(name), acc = await this.ctx.storage.get(k); if (acc) { acc.clan = clan; await this.ctx.storage.put(k, acc); } const w = this.byName(name); if (w) { const b = this.att(w); b.clan = clan; this.setAtt(w, b); } }
  async sendClan(n) {
    const c = await this.clan(n); if (!c) return;
    const on = new Set(this.online().map(w => low(this.att(w).name)));
    const info = { t: 'clan', name: c.name, lead: c.lead, notice: c.notice || '', lv: c.lv || 1, exp: c.exp || 0, mem: await Promise.all(c.mem.map(async x => { const acc = await this.ctx.storage.get('acc:' + low(x)); return { n: x, lv: (acc && acc.lv) || 1, on: on.has(low(x)) }; })) };
    this.bcast(info, (w, b) => b.clan === c.name);
  }
  async on_ccreate(ws, a, m) {
    const name = String(m.name || '').trim(); if (!NAME_RE.test(name)) return this.sys(ws, 'Tên bang 2–16 ký tự.');
    if (a.clan) return this.sys(ws, 'Ngươi đã ở trong một bang.'); if (await this.clan(name)) return this.sys(ws, 'Tên bang đã có.');
    const c = { name, lead: a.name, mem: [a.name], notice: 'Chào mừng huynh đệ!', created: Date.now(), lv: 1, exp: 0 };
    await this.ctx.storage.put('clan:' + low(name), c); await this.setAccClan(a.name, name);
    this.send(ws, { t: 'clanok', name }); this.bcast({ t: 'sys', m: `${a.name} lập bang ${name}!` }); await this.sendClan(name);
  }
  async on_cinv(ws, a, m) {
    const c = await this.clan(a.clan); if (!c) return this.sys(ws, 'Chưa có bang.'); if (low(c.lead) !== low(a.name)) return this.sys(ws, 'Chỉ bang chủ được mời.');
    if (c.mem.length >= CLAN_MAX) return this.sys(ws, 'Bang đã đủ người.');
    const w = this.byName(m.to); if (!w) return this.sys(ws, 'Người đó không online.'); if (this.att(w).clan) return this.sys(ws, 'Người đó đã có bang.');
    this.inv('c', this.att(w).name, c.name); this.send(w, { t: 'cinv', from: a.name, clan: c.name }); this.sys(ws, `Đã mời ${this.att(w).name} vào bang.`);
  }
  async on_cacc(ws, a, m) {
    if (a.clan) return this.sys(ws, 'Ngươi đã có bang.'); if (!this.useInv('c', a.name, m.clan)) return this.sys(ws, 'Lời mời đã hết hạn.');
    const c = await this.clan(m.clan); if (!c) return this.sys(ws, 'Bang không còn.');
    if (c.mem.length >= CLAN_MAX) return this.sys(ws, 'Bang đã đủ người.');
    if (!c.mem.some(x => low(x) === low(a.name))) c.mem.push(a.name); await this.ctx.storage.put('clan:' + low(c.name), c); await this.setAccClan(a.name, c.name);
    this.bcast({ t: 'sys', m: `${a.name} gia nhập bang ${c.name}.` }, (w, b) => b.clan === c.name); await this.sendClan(c.name);
  }
  async on_cleave(ws, a) {
    const c = await this.clan(a.clan); if (!c) { await this.setAccClan(a.name, ''); return; }
    c.mem = c.mem.filter(x => low(x) !== low(a.name)); await this.setAccClan(a.name, ''); this.send(ws, { t: 'clan', name: '', mem: [] });
    if (!c.mem.length) { await this.ctx.storage.delete('clan:' + low(c.name)); return this.sys(ws, `Bang ${c.name} đã giải tán.`); }
    if (low(c.lead) === low(a.name)) c.lead = c.mem[0];
    await this.ctx.storage.put('clan:' + low(c.name), c); this.bcast({ t: 'sys', m: `${a.name} rời bang.` }, (w, b) => b.clan === c.name); await this.sendClan(c.name);
  }
  async on_ckick(ws, a, m) {
    const c = await this.clan(a.clan); if (!c || low(c.lead) !== low(a.name) || low(m.who) === low(a.name)) return;
    const who = c.mem.find(x => low(x) === low(m.who)); if (!who) return;
    c.mem = c.mem.filter(x => x !== who); await this.ctx.storage.put('clan:' + low(c.name), c); await this.setAccClan(who, '');
    const w = this.byName(who); if (w) { this.send(w, { t: 'clan', name: '', mem: [] }); this.sys(w, `Ngươi bị trục xuất khỏi bang ${c.name}.`); }
    await this.sendClan(c.name);
  }
  async on_cnotice(ws, a, m) { const c = await this.clan(a.clan); if (!c || low(c.lead) !== low(a.name)) return; c.notice = String(m.m || '').slice(0, 120); await this.ctx.storage.put('clan:' + low(c.name), c); await this.sendClan(c.name); }
  async on_cinfo(ws, a) { if (a.clan) await this.sendClan(a.clan); else this.send(ws, { t: 'clan', name: '', mem: [] }); }
  // góp kinh nghiệm cho bang (mỗi lần hạ quái góp chút ít)
  async on_cexp(ws, a, m) { if (!a.clan) return; const c = await this.clan(a.clan); if (!c) return; c.exp = (c.exp || 0) + Math.max(0, Math.min(500, m.v | 0)); const need = 2000 * (c.lv || 1) ** 2; if (c.exp >= need && (c.lv || 1) < 10) { c.exp -= need; c.lv = (c.lv || 1) + 1; this.bcast({ t: 'sys', m: `Bang ${c.name} thăng cấp ${c.lv}!` }, (w, b) => b.clan === c.name); } await this.ctx.storage.put('clan:' + low(c.name), c); }
  async on_clist(ws) { const out = []; for (const [k, c] of await this.ctx.storage.list({ prefix: 'clan:', limit: 100 })) out.push({ name: c.name, lead: c.lead, n: c.mem.length, lv: c.lv || 1 }); this.send(ws, { t: 'clist', list: out }); }

  // ---------- PK ----------
  on_hit(ws, a, m) {
    const w = this.byName(m.to); if (!w) return; const b = this.att(w);
    if (b.s !== a.s || SAFE.has(String(a.s).split('~')[0]) || !a.pk || a.dead || b.dead) return;
    if (a.party && a.party === b.party) return; if (a.clan && a.clan === b.clan) return;
    const dmg = Math.max(1, Math.min(100000, m.dmg | 0));
    this.send(w, { t: 'hit', from: a.name, dmg, crit: !!m.crit, x: a.x, y: a.y });
  }
  on_died(ws, a, m) { a.dead = true; this.setAtt(ws, a); if (m.by) { this.bcast({ t: 'sys', m: `${m.by} đã hạ gục ${a.name} trong trận tỷ đấu!` }); const w = this.byName(m.by); if (w) this.send(w, { t: 'pkwin', of: a.name }); } }
}
