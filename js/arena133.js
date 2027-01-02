// SoccerU 1.33 (SCOPE_ARENA_v1, SPEC_ARENA_v3): the Arena's rules for the 11s. Schedule, AI teams, table, results, prizes, playback. Screens are in b133.js.
(function (C) {
  const X = C.AR33, LV = ['ultra', 'elite', 'pro'], CH = { ultra: 'U', elite: 'E', pro: 'P' }, N = 200, POOL = 1000, MIN = 15, DAY = 864e5, NEAR = 15;
  const LIM = { made: 10, got: 10, refresh: 3, luck: .05, draw: .02, form: .1, up: 20 };
  const car = () => C.car(), hq = () => C.level('hq') || 0;
  const hash = s => { s = String(s); let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283185307 * r());

  // ================= the week: Monday is the warm-up day, Tuesday to Sunday are match days =================
  const S = () => car() && car().ar33;
  const now = () => Date.now() + ((S() || {}).off || 0);
  const monday = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); };
  const addD = (t, n, h = 0) => { const d = new Date(t); d.setDate(d.getDate() + n); d.setHours(h, 0, 0, 0); return d.getTime(); };
  const WK0 = new Date(2026, 0, 5).getTime(), wkOf = t => Math.round((monday(t) - WK0) / (7 * DAY)), startOf = wk => addD(WK0, wk * 7);
  const dayIx = (s, t) => { const a = new Date(startOf(s.wk)), b = new Date(t); a.setHours(12); b.setHours(12, 0, 0, 0); return Math.round((b - a) / DAY); };   // 0 = warm-up, 1 to 6 = match days
  const open = () => !!car() && hq() >= MIN;

  // ================= AI teams: the same mix of strengths as real players (arena_tests/rewards.py). Match power by spend a month, on days 30, 60, 90 and 180 =================
  const MIX = [[0, 850], [20, 80], [50, 30], [100, 20], [200, 12], [300, 5], [500, 3]];   // of 1,000 players
  const TAB = {   // [Coaches' Office level, players, research, coaches]
    0: [[19, 205, 174, 56], [21, 226, 204, 78], [23, 248, 224, 95], [26, 274, 252, 127]], 20: [[20, 215, 187, 79], [23, 248, 219, 109], [24, 259, 239, 128], [27, 278, 264, 168]],
    50: [[21, 226, 197, 87], [23, 248, 226, 113], [25, 270, 240, 145], [28, 282, 276, 191]], 100: [[22, 237, 206, 102], [24, 259, 233, 128], [25, 270, 240, 167], [28, 282, 276, 206]],
    200: [[22, 237, 214, 111], [24, 259, 238, 134], [26, 274, 252, 191], [29, 286, 288, 223]], 300: [[23, 248, 219, 140], [25, 270, 240, 187], [26, 274, 252, 217], [29, 286, 288, 239]], 500: [[23, 248, 228, 159], [26, 274, 252, 217], [28, 282, 276, 229], [30, 290, 300, 322]] };
  const POS = [30, 60, 90, 180].map(Math.log), TOP = [30, 320, 300, 400];
  const spendOf = (sd, id) => { let k = (id * 389 + sd % 1000) % 1000; for (const [u, n] of MIX) { if (k < n) return u; k -= n; } return 0; };
  const grow = (u, D) => { const x = Math.log(Math.max(12, D)), T = TAB[u]; let i = 0; while (i < 2 && x > POS[i + 1]) i++; const f = (x - POS[i]) / (POS[i + 1] - POS[i]); return T[i].map((v, k) => Math.max(8, Math.min(TOP[k], v + (T[i + 1][k] - v) * f))); };
  const comp = (sd, id, D) => { const [L, p, r, c] = grow(spendOf(sd, id), D), g = 1 + .1 * Math.max(-2.5, Math.min(2.5, gauss(C.rng(hash(sd + 'g' + id)))));   // a 10% personal spread
    return { L: Math.max(MIN, Math.min(30, Math.round(L))), players: Math.min(320, p * g), research: Math.min(300, r * g), coaches: Math.min(400, c * g) }; };
  const total = o => o.players + o.research + o.coaches;
  const powOf = (sd, id, D) => total(comp(sd, id, D));

  // ---------- who they are: 20 programs a state, real college names first ----------
  const SN = { AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming' }, ST = Object.keys(SN);
  const SUF = ['Falls', 'Ridge', 'Bluff', 'Valley', 'Hollow', 'Point', 'Shores', 'Springs', 'Crossing', 'Prairie', 'Harbor', 'Glen', 'Forge', 'Grove', 'Landing', 'Heights', 'Summit', 'Bridge', 'Meadow', 'Canyon', 'Park', 'Lakes'];
  let names = null, nameKey = '';
  const nameList = () => { const me = C.college(), k = me.id + '|' + me.short; if (names && k === nameKey) return names; nameKey = k; const by = {}; ST.forEach(s => by[s] = []);
    C.COLLEGES.forEach(c => { if (!c.custom && c.id !== me.id && by[c.state]) by[c.state].push(c); }); const used = new Set([me.short, ...C.COLLEGES.map(c => c.short)]), pal = C.COLLEGES.filter(c => !c.custom); names = [null];
    for (let id = 1; id < POOL; id++) { const st = ST[id % 50], n = Math.floor(id / 50), L = by[st]; let t;
      if (n < L.length) { const c = L[n]; t = { name: c.short, abbr: c.abbr, c1: c.c1, c2: c.c2 }; }
      else { let q = n - L.length, nm; do nm = `${SN[st]} ${SUF[q++ % SUF.length]}`; while (used.has(nm) && q < 60); used.add(nm); const c = pal[(id * 37) % pal.length]; t = { name: nm, abbr: st[0] + nm.split(' ').pop()[0], c1: c.c1, c2: c.c2 }; }
      t.st = st; names.push(t); } return names; };
  const who = id => { if (id) return nameList()[id]; const c = C.college(); return { name: c.short, abbr: c.abbr, c1: c.c1, c2: c.c2, st: c.state, me: 1 }; };

  // ---------- an AI team: coaches and formation always, players only when it is looked at ----------
  const FORMS = () => Object.keys(C.FORMATIONS), MAXE = () => MAXE.v || (MAXE.v = Math.max(...Object.values(C.FORM_EDGE).flatMap(o => Object.values(o).map(Math.abs))));
  const ptsOf = c => c / 400 * C.CO.full_boost * 1.44, cOf = pts => Math.min(400, 400 * pts / (C.CO.full_boost * 1.44));
  function lite(sd, id, D) { const o = comp(sd, id, D), h = hash(sd + 'f' + id), F = FORMS(), co = C.aiStaff('ar' + sd + '_' + id, o.L, 1).map(x => Object.assign({}, x));
    const f = ptsOf(o.coaches) / C.K121.boost(co).pts; Object.defineProperty(co, 'f', { value: f, enumerable: false });
    return { id, form: F[h % F.length], co, style: C.K121.styleOfTeam({ ai121: co }), players: o.players, research: o.research, coaches: o.coaches, rating: 35 + o.players / 5, L: o.L }; }
  const aiCache = {};
  function aiTeam(sd, id, D) { const key = [sd, id, Math.floor(D), car().gender].join(); if (aiCache[key]) return aiCache[key]; const t = lite(sd, id, D), r = C.rng(hash(key + 'x')), F = C.FORMATIONS[t.form];   // the same team for the whole of a day
    const mk = (pos, d) => { const p = C.genPlayer(r, { gender: car().gender, pos, rating: Math.max(40, Math.min(96, Math.round(C.genAsk(t.rating + d + r() * 5 - 2.5)))), year: 1 + Math.floor(r() * 4) }); p.energy = 100; p.id = `t${id}_${pos}${Math.floor(r() * 1e6)}`; return p; };
    t.xi = F.map(s => mk(s[0], 0)); t.bench = ['GK', 'CB', 'CM', 'ST', 'LB', 'LW', 'DM'].map(p => mk(p, -3)); C.assignNumbers(t.xi.concat(t.bench));
    const k = Object.keys(aiCache); if (k.length > 24) delete aiCache[k[0]]; return aiCache[key] = t; }

  // ================= your Arena team: separate from the league team. Until you save one, your best team plays =================
  const FITM = [0, .5, .7, .85, .95, 1], score = (p, pos) => p.rating * FITM[C.fit(p, pos)];
  const all = fn => { const o = C.available; C.available = () => true; try { return fn(); } finally { C.available = o; } };   // no injuries or Freshness in the Arena
  const bestXI = f => all(() => C.bestXI(f, car().squad, score));
  const bestForm = () => FORMS().map(f => ({ f, b: bestXI(f) })).sort((a, b) => b.b.score - a.b.score)[0];
  const coList = ids => ids.map(id => id && C.coach(id)).filter(c => c && c.rc).map(c => { const r = C.K121.R_(c); return { id: c.id, k: c.rc, style: r.style, cls: r.cls, P: C.coachPower(c) / 20, g: C.gearIdx27(c), lv: c.level, stars: Math.floor((c.ht || 0) / 5), ht: c.ht || 0, s1: c.s1 || 1 }; });
  function bestCo() { const L = coList(C.staffState().list.map(c => c.id)).sort((a, b) => b.P - a.P).slice(0, 12), n = Math.min(5, L.length); let top = null, bv = -1;
    const go = (i, pick) => { if (pick.length === n) { const v = C.K121.boost(pick).pts; if (v > bv) { bv = v; top = pick.slice(); } return; } for (let j = i; j <= L.length - (n - pick.length); j++) { pick.push(L[j]); go(j + 1, pick); pick.pop(); } };
    go(0, []); return (top || []).map(x => x.id); }
  let bestKey = '', bestT = null;
  function bestTeam() { const k = car().squad.map(p => p.id + p.pos + p.rating).join() + '|' + C.staffState().list.map(c => c.id + Math.round(C.coachPower(c))).join(); if (k === bestKey) return bestT; bestKey = k; const b = bestForm(); return bestT = { form: b.f, xi: b.b.ids, co: bestCo() }; }
  function team() { const s = S(), b = bestTeam(); if (!s || !s.team) return { form: b.form, xi: b.xi.slice(), co: b.co.slice(), auto: 1 };
    const t = { form: s.team.form, xi: s.team.xi.map(id => id && C.P(id) ? id : null), co: s.team.co.map(id => id && C.coach(id) ? id : null) };   // someone has left: the best one free steps in
    if (t.xi.includes(null)) { const F = C.FORMATIONS[t.form]; t.xi.forEach((id, i) => { if (id) return; const p = car().squad.filter(q => !t.xi.includes(q.id)).sort((x, y) => score(y, F[i][0]) - score(x, F[i][0]))[0]; if (p) t.xi[i] = p.id; }); }
    t.co.forEach((id, i) => { if (id) return; const c = b.co.find(z => !t.co.includes(z)) || (C.staffState().list.find(z => z.rc && !t.co.includes(z.id)) || {}).id; if (c) t.co[i] = c; }); return t; }
  const KEEP = ['id', 'fn', 'ln', 'pos', 'sec', 'fitB', 'rating', 'a', 'num', 'year', 'look', 'lead', 'skin', 'hair'];
  function mine() { const t = team(), F = C.FORMATIONS[t.form], lite1 = p => { const o = { energy: 100 }; KEEP.forEach(k => { if (p[k] !== undefined) o[k] = p[k]; }); if (p.pf) o.pf = p.pf; return JSON.parse(JSON.stringify(o)); };
    const xi = t.xi.map(C.P).filter(Boolean).map(lite1), co = coList(t.co), rest = car().squad.filter(p => !t.xi.includes(p.id)).sort((a, b) => b.rating - a.rating), gk = rest.find(p => p.pos === 'GK');
    const bench = [gk, ...rest.filter(p => p !== gk).slice(0, 5)].filter(Boolean).map(lite1), rating = xi.reduce((s, p) => s + p.rating, 0) / Math.max(1, xi.length);
    return { me: 1, form: t.form, xi, bench, co, style: C.K121.styleOfTeam({ ai121: co }), rating, players: Math.max(0, Math.min(320, 5 * (rating - 35))), research: C.myResearchMP(), coaches: cOf(C.K121.boost(co).pts), bonus: C.teamBonus(), full: xi.length === F.length }; }

  // ================= match power in one match: 30% players, 30% research, 40% coaches, plus up to 10% of the coaches' share for the formation match-up =================
  const edgeOf = (a, b) => Math.max(0, ((C.FORM_EDGE[a] || {})[b] || 0) / MAXE());
  const power = (T, O) => { const fe = LIM.form * edgeOf(T.form, O.form), c = cOf(C.K121.boost(T.co, O.style).pts) * (1 + fe); return { players: T.players, research: T.research, coaches: c, total: T.players + T.research + c, rating: T.rating, fe }; };
  // the result: each side moves up to 5% on the day; a gap under 2% is a draw; a bigger gap means more goals
  function settle(pa, pb, seed) { const r = C.rng(seed), fa = (r() * 2 - 1) * LIM.luck, fb = (r() * 2 - 1) * LIM.luck, g = (pa * (1 + fa) - pb * (1 + fb)) / pb, q = r(); let s;
    if (Math.abs(g) < LIM.draw) { const n = q < .25 ? 0 : q < .68 ? 1 : q < .93 ? 2 : 3; s = [n, n]; }
    else { const m = Math.max(1, Math.min(8, Math.round(Math.abs(g) * pb / 20))), l = q < (m > 3 ? .7 : .45) ? 0 : q < .88 ? 1 : 2; s = g > 0 ? [l + m, l] : [l, l + m]; }
    return { s, fa, fb }; }
  const parts = (...L) => L.map(o => [o.players, o.research, o.coaches, o.fe * 100].map(Math.round));   // for the report
  const P3 = (a, b) => a > b ? 3 : a === b ? 1 : 0;

  // ================= the table =================
  const ids = s => { const k = s.lv + s.wk; if (ids.k === k && ids.s === s) return ids.v; const c = s.lv[0], out = []; for (let i = 0; i < POOL; i++) if (s.lv[i] === c) out.push(i); ids.k = k; ids.s = s; return ids.v = out; };
  const Dof = (s, k) => s.d0 + k;
  let powC = { k: '' };
  const powers = (s, k) => { const key = s.sd + '|' + s.d0 + '|' + k + '|' + s.lv[0] + s.wk; if (powC.k !== key) powC = { k: key, v: ids(s).map(id => id ? powOf(s.sd, id, Dof(s, k)) : 0) }; powC.v[ids(s).indexOf(0)] = myBase(); return powC.v; };
  let mb = { t: 0 }; const myBase = () => { const t = Date.now(); if (t - mb.t > 1500 || mb.c !== car().id) { const m = mine(); mb = { t, c: car().id, v: m.players + m.research + m.coaches }; } return mb.v; };
  const order = (s, k) => { const p = powers(s, k); return ids(s).map((_, i) => i).sort((a, b) => s.pt[b] - s.pt[a] || s.gd[b] - s.gd[a] || p[b] - p[a] || a - b); };
  const active = (s, id) => hash(s.sd + 'a' + s.wk + '_' + id) % 10 < 6;   // six in ten AI teams play every day

  // one hour of everybody else's matches. An AI team challenges one near it, sometimes the weaker of two
  function hour(s, k, h, ctx) { const I = ids(s), p = ctx.p, ord = order(s, k), at = []; ord.forEach((i, n) => at[i] = n); const r = C.rng(hash([s.sd, s.wk, k, h, 'h'].join()));
    const go = []; I.forEach((id, i) => { if (!id || !active(s, id)) return; for (let z = 0; z < LIM.made; z++) if (hash([s.sd, s.wk, k, id, z].join()) % 24 === h) go.push(i); });
    for (let i = go.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [go[i], go[j]] = [go[j], go[i]]; }
    for (const i of go) { const near = ord.slice(Math.max(0, at[i] - NEAR), at[i] + NEAR + 1).filter(j => j !== i && s.rc[j] < LIM.got && (I[j] || ctx.me)); if (!near.length) continue;
      let j = near[Math.floor(r() * near.length)]; if (r() < .3) { const q = near[Math.floor(r() * near.length)]; if (p[q] < p[j]) j = q; }
      const seed = Math.floor(r() * 4294967295) + 1; s.rc[j]++; let R;
      if (I[j]) R = settle(p[i], p[j], seed); else { const O = lite(s.sd, I[i], Dof(s, k)), a = power(O, ctx.me), b = power(ctx.me, O), x = settle(b.total, a.total, seed); R = { s: [x.s[1], x.s[0]] };
        log(s, { b: 1, o: I[i], D: Dof(s, k), s: x.s, sd: seed, p: [b.total, a.total], q: parts(b, a), f: [x.fa, x.fb], t: addD(startOf(s.wk), k, h) + Math.floor((seed % 3600) * 1000), pt: [s.pt[j], s.pt[j] + P3(x.s[0], x.s[1])] }, ctx.me); }
      add(s, i, j, R.s); } }
  const add = (s, i, j, [a, b]) => { s.pt[i] += P3(a, b); s.pt[j] += P3(b, a); s.gd[i] += a - b; s.gd[j] += b - a; };
  function run(s, t) { const k1 = dayIx(s, t); let me = null; while (s.tk < 144) { const k = 1 + Math.floor(s.tk / 24), h = s.tk % 24; if (addD(startOf(s.wk), k, h + 1) > t) break;
      if (h === 0 || s.rd !== k) { s.rc = s.rc.map(() => 0); s.rd = k; }
      const join = addD(startOf(s.wk), k, h) >= (s.jn || 0); if (join && !me) { const m = mine(); me = m.full && m.co.length ? m : null; }
      hour(s, k, h, { p: powers(s, k), me: join ? me : null }); s.tk++; s.dirty = 1; }
    if (s.rd !== k1 && k1 >= 1 && k1 <= 6 && s.tk >= (k1 - 1) * 24) { s.rc = s.rc.map(() => 0); s.rd = k1; } }

  // ================= records: each of your matches, its report and what is needed to play it again =================
  function log(s, R, T) { const js = JSON.stringify(T), key = hash(js).toString(36); s.sn[key] = s.sn[key] || JSON.parse(js); R.i = s.rn = (s.rn || 0) + 1; R.tm = key; R.wk = s.wk; R.p = R.p.map(x => Math.round(x)); R.f = R.f.map(x => +x.toFixed(4)); s.rec.unshift(R);
    const o = who(R.o), w = P3(R.s[0], R.s[1]); C.mail('arena', w === 3 ? '✅' : w ? '➖' : '📉', `${R.b ? 'Challenged by' : 'You challenged'} ${o.name}: ${R.s[0]}–${R.s[1]}`, `${w === 3 ? 'Win' : w ? 'Draw' : 'Loss'}, <b>+${w}</b> point${w === 1 ? '' : 's'}.<br><button class="ar33mb" data-act="ar33rep" data-v="${R.i}">Report</button>`, null);
    const M = C.meta().inbox, x = M[0]; if (x && x.f === 'arena') { x.ar = R.i; x.t = R.t; if (!R.b) x.read = true; } R2(s); }
  const isRes = x => x.f === 'arena' && x.ar;
  function R2(s) { const M = C.meta(); let n = 0; M.inbox = M.inbox.filter(x => !isRes(x) || x.fav || ++n <= 100); const keep = new Set(M.inbox.filter(isRes).map(x => x.ar)); s.rec = s.rec.filter(r => r.wk === s.wk || keep.has(r.i));
    const need = new Set(s.rec.filter(r => r.wk === s.wk || !r.rep).map(r => r.tm)); Object.keys(s.sn).forEach(k => { if (!need.has(k)) delete s.sn[k]; }); }
  const rec = i => (S() ? S().rec : []).find(r => r.i === +i);

  // ---------- the match shown: the real engine, with the settled score as its plan ----------
  const toTeam = (T, id) => { const w = who(id), k = id ? [w.c1, w.c2] : C.kitColours(w.c1, w.c2), cp = l => l.map(p => Object.assign({}, p, { energy: 100 })), co = T.co.map(x => Object.assign({}, x)); if (T.co.f) Object.defineProperty(co, 'f', { value: T.co.f, enumerable: false });
    const xi = cp(T.xi); return { name: w.name, short: w.name, abbr: w.abbr, c1: k[0], c2: k[1], form: T.form, ment: 2, keepMent: 1, xi, bench: cp(T.bench), auto: true, instr: {}, maxSubs: 6, home: false, hq123: T.L || 20, ai121: co, bonus: Object.assign({}, T.bonus || {}), capId: xi.slice().sort((a, b) => (b.lead || 35) - (a.lead || 35))[0].id, ar33: id ? 1 : 2 }; };
  { const o = C.teamMP; C.teamMP = T => T.ar33mp || o(T); const mo = C.movesOf, BY = Object.fromEntries(C.ROSTER.map(r => [r.k, r]));
    C.movesOf = T => T.ar33 === 2 ? T.ai121.map(x => { const r = BY[x.k], m = r && C.MOVEKEY[r.sk[0]]; return m && { k: x.k, lv: x.s1, m, n: r.sk[0] }; }).filter(Boolean) : mo(T); }
  function make(R, k) { const s = S(), T = s.sn[R.tm]; if (!T) return null; const O = aiTeam(s.sd, R.o, R.D), A = toTeam(T, 0), B = toTeam(O, R.o), HF = C.PITCH.HALF, r = C.rng((R.sd ^ (k * 7919 + 13)) >>> 0), c = car(), live = c.live;
    A.ar33mp = power(T, O); B.ar33mp = power(O, T);
    const at = n => { const a = []; for (let i = 0; i < n; i++) a.push((.04 + .82 * (i + .15 + .7 * r()) / n) * 2 * HF); return a; }, plan = [at(R.s[0]), at(R.s[1])]; if (k > 5) plan.any = 1;
    delete c.live; try { return { A, B, seed: (R.sd + k * 101) >>> 0, opts: { gender: c.gender, edge: 0, med: [0, 0], plan } }; } finally { if (live) c.live = live; } }
  const begin = q => { const c = car(), live = c.live; delete c.live; try { return C.createMatch(q.A, q.B, q.seed, q.opts); } finally { if (live) c.live = live; } };
  const fit = (R, m) => m.score[0] === R.s[0] && m.score[1] === R.s[1];
  const report = (m, R) => { const P = m.st.poss, pos = Math.round(100 * P[0] / (P[0] + P[1] || 1)), nm = e => e && e.p ? e.p.ln : '';
    return { e: m.events.filter(e => ['goal', 'red'].includes(e.type)).map(e => [e.min, e.side, e.type === 'goal' ? (e.extra && e.extra.pen ? 'p' : 'g') : 'r', nm(e.who), nm(e.extra && e.extra.assist)]), xg: m.st.xg.map(x => +x.toFixed(1)), sh: m.st.shots, ot: m.st.sot, ps: [pos, 100 - pos], co: m.st.corners, fo: m.st.fouls, ca: [0, 1].map(i => m.st.yc[i] + m.st.rc[i]) }; };
  // find the play that ends with the settled score, a few milliseconds at a time so the phone never freezes. ms = work in each slice
  const busy = {};
  function prepare(R, cb, ms = 12, gap = 0) { if (R.rep && R.k != null) return cb(R); (busy[R.i] = busy[R.i] || []).push(cb); if (busy[R.i].length > 1) return; let k = 0, m = null;
    const fin = () => { const L = busy[R.i]; delete busy[R.i]; C.save(); L.forEach(f => f(R)); };
    const slice = () => { if (!S() || rec(R.i) !== R) { delete busy[R.i]; return; } const t0 = performance.now(); if (!m) { const q = make(R, k); if (!q) { delete busy[R.i]; return; } m = begin(q); }
      while (!m.done && performance.now() - t0 < ms) { C.stepMatch(m); if (m.ht) C.resumeHT(m); }
      if (m.done) { if (fit(R, m) || k >= 30) { R.ok = fit(R, m) ? 1 : 0; R.k = k; R.rep = report(m, R); return fin(); } k++; m = null; } setTimeout(slice, gap); }; slice(); }
  const canWatch = R => !!(S() && R && R.wk === S().wk && S().sn[R.tm]);
  // reports for matches played while you were away are written quietly in the background
  let bg = 0; function background() { if (bg || !S()) return; bg = setTimeout(() => { bg = 0; const s = S(); if (!s || document.hidden || (C.showing133 && C.showing133()) || (car().live)) return; const R = s.rec.find(r => !r.rep && s.sn[r.tm]); if (R && !busy[R.i]) prepare(R, () => { R2(s); background(); }, 5, 30); }, 2500); }

  // ================= events: start, days and the end =================
  function start(s, wk, t) { s.wk = wk; s.tk = 0; s.rd = 0; s.d0 = Math.max(12, C.careerDay() + (startOf(wk) - Date.now()) / DAY); s.pt = Array(N).fill(0); s.gd = Array(N).fill(0); s.rc = Array(N).fill(0); s.day = { k: -1 }; s.jn = t;
    if (!s.lv) place(s); else jump(s); }
  // placed once, by match power among 1,000 players: 1 to 200 Ultra, 201 to 400 Elite, everyone else Pro
  function place(s) { const a = []; for (let i = 0; i < POOL; i++) a.push([i, i ? powOf(s.sd, i, s.d0) : myBase()]); a.sort((x, y) => y[1] - x[1]); const lv = Array(POOL).fill('-'), me = a.findIndex(x => !x[0]);
    a.slice(0, N).forEach(x => lv[x[0]] = 'U'); a.slice(N, 2 * N).forEach(x => lv[x[0]] = 'E'); const low = a.slice(2 * N).map(x => x[0]).filter(Boolean), r = C.rng(s.sd + 5); const pick = []; if (me >= 2 * N) { pick.push(0); }
    while (pick.length < N) pick.push(low.splice(Math.floor(r() * low.length), 1)[0]); pick.forEach(i => lv[i] = 'P'); s.lv = lv.join(''); }
  // a team far too strong for its level (it would be in the top 20 of the one above) moves up at once, in place of the weakest there
  function jump(s) { const lv = s.lv.split(''), pw = {}, P = i => pw[i] || (pw[i] = i ? powOf(s.sd, i, s.d0) : myBase()), of = c => lv.map((x, i) => x === c ? i : -1).filter(i => i >= 0).sort((a, b) => P(b) - P(a)); s.jumped = 0;
    for (const [lo, hi] of [['P', 'E'], ['E', 'U']]) { const up = of(hi), bar = P(up[LIM.up - 1]); of(lo).filter(i => P(i) > bar).slice(0, LIM.up).forEach(i => { const w = up.filter(z => z).pop(); up.splice(up.indexOf(w), 1); lv[i] = hi; lv[w] = lo; if (!i) s.jumped = 1; }); } s.lv = lv.join(''); }
  const lvName = s => LV[['U', 'E', 'P'].indexOf(s.lv[0])], band = r => X.tops.findIndex(x => r <= x), Cap = x => x[0].toUpperCase() + x.slice(1), nth = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  // state, region and national: the average of each state's top 10 in your level (at least three teams)
  function places(s) { const by = {}; ids(s).forEach((id, i) => { const st = who(id).st; (by[st] = by[st] || []).push(s.pt[i]); }); const sc = {}, rg = {};
    Object.keys(by).forEach(st => { if (by[st].length < 3) return; const a = by[st].sort((x, y) => y - x).slice(0, 10); sc[st] = a.reduce((x, y) => x + y, 0) / a.length; const R = C.regionOf(st); (rg[R] = rg[R] || []).push(sc[st]); });
    const me = C.college().state, mr = C.regionOf(me), top = o => Object.keys(o).sort((a, b) => o[b] - o[a])[0], rs = {}; Object.keys(rg).forEach(R => rs[R] = rg[R].reduce((x, y) => x + y, 0) / rg[R].length);
    const inR = {}; Object.keys(sc).forEach(st => { if (C.regionOf(st) === mr) inR[st] = sc[st]; }); return { sc, rs, state: sc[me] != null && top(inR) === me, region: top(rs) === mr, national: sc[me] != null && top(sc) === me }; }
  function finish(s) { const I = ids(s), ord = order(s, 6), L = lvName(s), r = ord.findIndex(i => !I[i]) + 1, G = places(s), rw = Object.assign({}, X.final[L][band(r)]), me = ord.indexOf(I.indexOf(0)); chests(s);
    const lv = s.lv.split(''), win = {}, ranked = {}; LV.forEach(l => { const c = CH[l]; if (l === L) ranked[c] = ord.map(i => I[i]); else { const q = C.rng(hash([s.sd, s.wk, c].join())); ranked[c] = lv.map((x, i) => x === c ? [i, powOf(s.sd, i, Dof(s, 6)) * (1 + .03 * gauss(q)) * (active(s, i) ? 1 : .85)] : 0).filter(Boolean).sort((a, b) => b[1] - a[1]).map(x => x[0]); } win[l] = ranked[c].slice(0, 3); });
    for (const [lo, hi] of [['P', 'E'], ['E', 'U']]) { ranked[lo].slice(0, LIM.up).forEach(i => lv[i] = hi); ranked[hi].slice(-LIM.up).forEach(i => lv[i] = lo); }
    const old = s.lv[0]; s.lv = lv.join(''); const mv = s.lv[0] === old ? 0 : 'PEU'.indexOf(s.lv[0]) > 'PEU'.indexOf(old) ? 1 : -1;
    s.win = win; s.bs = null; if (r <= 3) { const t = { e: '11s', p: r, l: L, wk: s.wk, at: addD(startOf(s.wk), 7) }; s.tr.push(t); s.bs = t; }
    const when = addD(startOf(s.wk), 7), stamp = () => { const x = C.meta().inbox[0]; if (x) x.t = when; };
    C.mail('arena', '🏆', `The 11s: ${nth(r)} in ${Cap(L)}`, `You finished <b>${nth(r)}</b> of 200 in ${Cap(L)} with <b>${s.pt[I.indexOf(0)]}</b> points.${r <= 3 ? '<br>Your trophy is in the Arena, and beside your name until the next 11s ends.' : ''}${mv ? `<br>You move <b>${mv > 0 ? 'up' : 'down'}</b> to ${Cap(lvName(s))}.` : ''}`, rw); stamp();
    [['state', 'State', 'Your state is the best in its region.'], ['region', 'Region', 'Your region is the best in the country.'], ['national', 'National', 'Your state is the best in the country.']].forEach(([k, n, x]) => { if (G[k]) { C.mail('arena', '🏅', `The 11s: ${n} prize`, `${x} Scores use the average of each state’s top 10 in ${Cap(L)}.`, Object.assign({}, X.group[L])); stamp(); } });
    s.last = { wk: s.wk, r, l: L, pt: s.pt[I.indexOf(0)], mv }; }
  // daily chests not opened by midnight go to the Inbox
  function chests(s) { const d = s.day; if (!d || d.k < 1) return; X.day.forEach(([n, rw], i) => { if (d.md >= n && !d.cl[i]) { d.cl[i] = 1; C.mail('arena', '🎁', `Arena daily chest: ${n} challenge${n > 1 ? 's' : ''}`, 'You earned this chest but didn’t open it in time.', Object.assign({}, rw)); } }); }
  const fresh = k => ({ k, md: 0, rf: 0, cl: [0, 0, 0], ap: [], op: null });
  function tick() { const c = car(); if (!open()) return null; let s = c.ar33, dirty = 0; const t0 = Date.now();
    if (!s || !s.v) { s = c.ar33 = { v: 1, off: (s && s.off) || 0, test: s && s.test, sd: hash('ar' + (c.created || c.id) + c.gender) || 1, rec: [], sn: {}, tr: [], rn: 0 }; start(s, wkOf(now()), now()); dirty = 1; hello(s); }
    const t = now(), wk = wkOf(t); let g = 0;
    while (s.wk < wk && g++ < 5) { run(s, addD(startOf(s.wk), 7)); finish(s); const n = g >= 5 ? wk : s.wk + 1; start(s, n, startOf(n)); s.jn = startOf(n); hello(s); dirty = 1; }
    if (s.wk > wk) return s;   // the device clock went back: nothing moves until it catches up
    const tk = s.tk; run(s, t); if (s.tk !== tk) dirty = 1; const k = dayIx(s, t); if (k !== s.day.k) { chests(s); s.day = fresh(k); dirty = 1; }
    if (dirty) { R2(s); C.save(); } background(); return s; }
  function hello(s) { const k = dayIx(s, now()), n = Cap(lvName(s)); C.mail('arena', '🤺', k < 1 ? 'The 11s: matches start tomorrow' : 'The 11s: you’re in', `${s.jumped ? `Your team is far stronger than its level, so you moved up to <b>${n}</b>. ` : `You are in <b>${n}</b>. `}${k < 1 ? 'Today is the warm-up day: set your team in the Arena. Matches start tomorrow.' : 'You can challenge straight away: 10 matches a day.'}<br><button class="ar33mb" data-act="ar33open" data-v="">Open the Arena</button>`, null); }

  // ================= challenges =================
  const rankOf = s => { const I = ids(s), m = I.indexOf(0); return order(s, Math.max(0, Math.min(6, s.day.k))).indexOf(m) + 1; };
  const matchDay = s => s.day.k >= 1 && s.day.k <= 6, left = s => matchDay(s) ? Math.max(0, LIM.made - s.day.md) : 0;
  function offer(s) { const I = ids(s), k = s.day.k, ord = order(s, k), me = ord.indexOf(I.indexOf(0)), r = C.rng(hash([s.sd, s.wk, k, s.day.md, s.day.rf, 'o'].join())), ok = i => I[i] && s.rc[i] < LIM.got;
    let w = NEAR, up, dn; do { up = ord.slice(Math.max(0, me - w), me).filter(ok); dn = ord.slice(me + 1, me + 1 + w).filter(ok); w += 15; } while (up.length + dn.length < 5 && w < N + 15); const out = [], take = (L, n) => { while (n-- > 0 && L.length) out.push(L.splice(Math.floor(r() * L.length), 1)[0]); };
    take(up, 4); take(dn, 5 - out.length); take(up, 5 - out.length); out.sort((a, b) => ord.indexOf(a) - ord.indexOf(b)); s.day.op = out.map(i => I[i]); C.save(); return s.day.op; }
  const offers = s => s.day.op || offer(s);
  function refresh() { const s = tick(); if (!s || s.day.rf >= LIM.refresh) return false; s.day.rf++; offer(s); return true; }
  // the result is settled here, once. Everything shown afterwards only tells its story
  function challenge(id) { const s = tick(); if (!s || !left(s) || !offers(s).includes(+id)) return null; const k = s.day.k, D = Dof(s, k), T = mine(), O = aiTeam(s.sd, +id, D), a = power(T, O), b = power(O, T); if (!T.full || !T.co.length) return null;
    const I = ids(s), i = I.indexOf(0), j = I.indexOf(+id), seed = hash([s.sd, s.wk, k, s.day.md, id, 'c'].join()) || 1, x = settle(a.total, b.total, seed), r0 = rankOf(s), p0 = s.pt[i]; add(s, i, j, x.s); s.rc[j]++; s.day.md++; s.day.op = null;
    log(s, { b: 0, o: +id, D, s: x.s, sd: seed, p: [a.total, b.total], q: parts(a, b), f: [x.fa, x.fb], t: now(), pt: [p0, s.pt[i]], pl: [r0, rankOf(s)] }, T); C.save(); return s.rec[0]; }
  function claim(i) { const s = tick(); if (!s || !X.day[i] || s.day.cl[i] || s.day.md < X.day[i][0]) return null; s.day.cl[i] = 1; const r = Object.assign({}, X.day[i][1]); C.giveReward(r); C.save(); return r; }
  // Applaud: the three on the podium, once a day each
  const podium = s => s.day.k < 1 ? (s.win ? s.win[lvName(s)] : null) : order(s, Math.min(6, s.day.k)).slice(0, 3).map(i => ids(s)[i]);
  function applaud(n) { const s = tick(); if (!s || !podium(s) || s.day.ap.includes(+n) || s.day.ap.length >= 3 || !(n >= 0 && n < 3)) return false; s.day.ap.push(+n); C.giveReward({ gold: X.applaud }); C.save(); return true; }
  const chestReady = s => X.day.filter(([n], i) => s.day.md >= n && !s.day.cl[i]).length;
  const unseen = s => s.rec.filter(r => r.b && r.wk === s.wk && !r.sn).length;
  C.arStage = c => { const L = (c && c.b && c.b.hq) || 0; return L >= 30 ? 30 : L >= 25 ? 25 : L >= 20 ? 20 : L >= MIN ? 15 : 0; };
  C.arDot = () => { const s = open() && S(); if (!s || !s.day) return 0; return chestReady(s) + (left(s) ? 1 : 0); };
  const save = t => { const s = S(); s.team = t; mb.t = 0; C.save(); };
  C.AR = { S, tick, now, open, who, ids, order, powers, rankOf, lvName, LV, LIM, MIN, left, matchDay, offers, refresh, challenge, claim, applaud, podium, chestReady, unseen, mine, team, bestTeam, bestXI, bestCo, save, aiTeam, lite, power, settle, edgeOf, rec, prepare, make, begin, fit, canWatch, startOf, addD, dayIx, Dof, band, nth, Cap, coList, score, places, powOf, spendOf, grow, settle0: settle, myBase, hash, run, all, resetCache: () => { mb.t = 0; bestKey = ''; } };
  { const o = C.render; C.render = (...a) => { try { if (car() && C.meta && !(C.showing133 && C.showing133())) tick(); } catch (e) { console.error(e); } return o(...a); }; }
  // a test scenario puts the Arena's clock on a day (0 = warm-up) and hour of this week; only test saves can move it
  C.arTest = (k = 0, h = 10) => { const c = car(), t = Date.now(); c.ar33 = { off: addD(monday(t), 0, 9) - t, test: 1 }; tick(); c.ar33.off = addD(monday(t), k, h) - t; return tick(); };
  C.arSkip = what => { const s = S(); if (!s || !s.test) return; const t = now(), to = what === 'event' ? addD(startOf(s.wk), 7, 10) : addD(monday(t), dayIx(s, t) + 1, 10); s.off += to - t; tick(); C.save(); };
})(window.CFC);
