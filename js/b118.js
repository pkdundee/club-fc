// CLUB FC 1.18: the State Tournament with AI entrants (SCOPE_1.18; SPEC_STATE_TOURNAMENT_v1; FEEDBACK 287-289).
// The look is TOURNAMENT_MOCKUP_v2 (approved 3 Dec, with E and F in D's result layout) and the art TOURNAMENT_ART_SHEET_v1 (js/tournart118.js).
// Women's and men's competitions in three bands by HQ (DIII 15-19, DII 20-24, DI 25-30). State (16 programs) -> Regionals (the 8 regions)
// -> Nationals (the 8 regional champions). One match a tie, a draw goes straight to penalties. Monday entry, Tuesday to Friday at 7:00 PM
// device time, played by themselves (offline too: due rounds are played when the game opens). The team saved at the play time plays every
// round that day. Tournament matches use no Freshness, cause no injuries and count for no suspensions (FEEDBACK 289 answer 4).
// Server-ready: the week is made (entries), drawn (brackets), played (rounds at the play time) and paid (rewards) from a fixed weekly seed.
(function (C) {
  const A = C.ACTS, D = 864e5, H = 36e5;
  const esc = s => C.esc(s);
  const PLAY_H = 19;   // 7:00 PM (FEEDBACK 289 answer 3)
  const PLAY_TXT = '7:00 PM';
  const MIN_HQ = 15;
  const bandOf = hq => hq >= 25 ? 'DI' : hq >= 20 ? 'DII' : hq >= 15 ? 'DIII' : '';
  const BAND_HQ = { DIII: [15, 19], DII: [20, 24], DI: [25, 30] };
  const SN = { AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming' };
  const STAGES = [['state', 'State', ['R16', 'QF', 'SF', 'Final']], ['regionals', 'Regionals', ['QF', 'SF', 'Final']], ['nationals', 'Nationals', ['QF', 'SF', 'Final']]];
  // rounds 0-9: State R16, QF, SF, F; Regionals QF, SF, F; Nationals QF, SF, F. Tuesday plays 0-1, Wednesday 2-3, Thursday 4-6, Friday 7-9.
  const ROUND_DAY = [1, 1, 2, 2, 3, 3, 3, 4, 4, 4];
  const RNAME = ['State round of 16', 'State quarter-final', 'State semi-final', 'State final', 'Regionals quarter-final', 'Regionals semi-final', 'Regionals final', 'National quarter-final', 'National semi-final', 'National final'];
  const DNAME = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const DAYS = [['Mon', 'Entry'], ['Tue', 'State'], ['Wed', 'State'], ['Thu', 'Regionals'], ['Fri', 'Nationals'], ['Sat', 'Rest'], ['Sun', 'Rest']];
  // rewards by finish (mockup G; to rebalance once the economy is final, FEEDBACK 289 answer 5)
  const RW = [{ rare: 1, gold: 1000, badge: 30, crb4: 2 }, { gold: 500, badge: 30, crb3: 2 }, { gold: 200, badge: 6, crb3: 1 }, { gold: 120, spb60: 2, crb2: 1 }, { gold: 60, spb15: 4 }, { gold: 30, spb15: 3 }];
  const RWHOW = ['National champion', 'National runner-up and semi-finalists', 'National quarter-finals or the Regionals final', 'Regionals semi-finals', 'Regionals quarter-finals', 'State final'];
  // the furthest round reached -> the finish (0 Champion ... 5 Top 100); out before the state final: none
  const finishOf = (outAt, won) => won ? 0 : ({ 3: 5, 4: 4, 5: 3, 6: 2, 7: 2, 8: 1, 9: 1 })[outAt] ?? null;
  // the boost each coach brings, in words (mockup B)
  const BOOST = { tac: 'Holds the shape', atk: 'Sharper in front of goal', dfc: 'Tighter at the back', snc: 'Strong for 90 minutes', pos: 'Keeps the ball', gk: 'Safer hands', mot: 'Lifts the team', gen: 'A bit of everything', dev: 'Develops players', rec: 'Finds recruits' };
  const MATCH_SPECS = ['tac', 'atk', 'dfc', 'snc', 'pos', 'gk', 'mot', 'gen'];

  // ================= the clock: device time, plus an offset that only the test scenarios use =================
  const T0 = () => { const car = C.car(); return car ? (car.tn118 || (car.tn118 = { off: 0, e: null, snap: null })) : { off: 0 }; };
  const now = () => Date.now() + (T0().off || 0);
  C.tnNow = now;
  const monday = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); };
  const dayAt = (wk, i, h = 0) => { const d = new Date(wk); d.setDate(d.getDate() + i); d.setHours(h, 0, 0, 0); return d.getTime(); };
  const playAt = (wk, day) => dayAt(wk, day, PLAY_H);
  const dayOf = t => (new Date(t).getDay() + 6) % 7;   // 0 Monday ... 6 Sunday
  const wkKey = wk => { const d = new Date(wk); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const left = ms => { const s = Math.max(0, ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); return d ? `${d}d ${h}h` : h ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}m`; };
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

  // ================= who can enter =================
  const myState = () => C.college().state;
  const myRegion = () => C.regionOf(myState());
  const hq = () => C.level('hq') || 0;
  const gen = () => C.car().gender === 'm' ? 'm' : 'w';
  const GW = g => g === 'm' ? "Men's" : "Women's";
  C.tnEligible = () => !!C.car() && hq() >= MIN_HQ;
  const curE = () => { const T = T0(), wk = monday(now()); return T.e && T.e.wk === wkKey(wk) ? T.e : null; };
  C.tnEntry = curE;

  // ================= the saved team =================
  const tacNow = () => { const t = C.tac(); return { form: t.form, ment: t.ment, xi: t.xi.slice(), bench: t.bench.slice(), instr: Object.assign({}, t.instr || {}), on: C.onStaff().map(c => c.id), at: now() }; };
  const savedSnap = () => { const E = curE(); return (E && E.snap) || T0().snap || null; };
  const snapOrNow = () => savedSnap() || tacNow();
  const sameAsTac = s => { const t = tacNow(); return s && s.form === t.form && s.ment === t.ment && s.xi.join() === t.xi.join() && s.on.join() === t.on.join(); };
  // run fn with the saved team's line-up and coaches in place, then put the real ones back
  function withSnap(s, fn) { const car = C.car(), St = C.staffState(), keepT = car.tac, keepOn = St.on;
    car.tac = { form: s.form, ment: s.ment, xi: s.xi.slice(), bench: s.bench.slice(), instr: Object.assign({}, s.instr || {}), auto: true, empty: [] };
    St.on = s.on.filter(id => St.list.some(c => c.id === id)); if (!St.on.length) St.on = keepOn.slice();
    try { C.tac(); return fn(); } finally { car.tac = keepT; St.on = keepOn; } }
  const myTeamFor = s => withSnap(s, () => { const T = C.myTeam(false), fresh = p => p ? Object.assign({}, p, { energy: 100 }) : p;   // no Freshness used (answer 4)
    T.xi = T.xi.map(fresh); T.bench = T.bench.map(fresh); T.auto = true; T.maxSubs = 6; return T; });
  const snapCoaches = s => { const St = C.staffState(), L = (s ? s.on : St.on).map(id => St.list.find(c => c.id === id)).filter(Boolean); return L.length ? L : C.onStaff(); };
  const snapXI = s => { const F = C.FORMATIONS[s.form]; return withSnap(s, () => { const t = C.tac(); return t.xi.map((id, i) => ({ p: C.P(id), pos: F[i][0], x: F[i][1], y: F[i][2] })).filter(o => o.p); }); };
  const snapBench = s => withSnap(s, () => C.tac().bench.map(C.P).filter(Boolean));

  // ================= the AI programs: 16 a state, each with its own coaches =================
  const NAT_SUF = ['Falls', 'Ridge', 'Bluff', 'Valley', 'Hollow', 'Point', 'Shores', 'Springs', 'Crossing', 'Prairie', 'Harbor', 'Glen', 'Forge', 'Grove', 'Landing', 'Heights'];
  const KIND = ['College', 'State', 'University', 'Tech', 'College', 'State University'];
  const MASC = ['Hawks', 'Foxes', 'Otters', 'Bobcats', 'Herons', 'Wolves', 'Badgers', 'Falcons', 'Mustangs', 'Owls', 'Bison', 'Lynx', 'Ravens', 'Comets', 'Pioneers', 'Rams'];
  const PAL = [['#1e3a8a', '#f97316'], ['#7f1d1d', '#fbbf24'], ['#14532d', '#f8fafc'], ['#5b21b6', '#fde047'], ['#0f766e', '#f8fafc'], ['#b91c1c', '#111827'], ['#1d4ed8', '#f8fafc'], ['#c2410c', '#1e293b'],
    ['#334155', '#facc15'], ['#831843', '#f9a8d4'], ['#166534', '#fbbf24'], ['#0c4a6e', '#38bdf8'], ['#78350f', '#fde68a'], ['#4c1d95', '#c4b5fd'], ['#991b1b', '#f8fafc'], ['#065f46', '#a7f3d0']];
  const FORMS = ['4-3-3', '4-4-2', '4-2-3-1', '3-5-2', '4-1-4-1', '5-3-2'].filter(f => C.FORMATIONS[f]);
  const tierFor = L => L >= 25 ? 1 : L >= 20 ? 2 : L >= 15 ? 3 : 4;
  const ratingAt = (L, r) => Math.round(C.freeXI(L) - 1 + (r() * 4 - 2));   // as the HQ test saves: the squad a program at that level has
  let W = null;   // the week's world, rebuilt from its seed (nothing to save)
  function world(E) {
    if (W && W.key === E.wk + E.g + E.band + E.st) return W;
    const seed = hash(E.wk + '|' + E.g + '|' + E.band), [lo, hi] = BAND_HQ[E.band], myCol = C.college();
    const byState = {}, myRat = E.rat, myPow = E.pow;
    for (const st of Object.keys(C.REGIONS).flatMap(k => C.REGIONS[k])) {
      const r = C.rng(seed ^ hash(st)), real = (C.COLLEGES || []).filter(c => c.state === st && c.full !== myCol.full), used = new Set([myCol.full, myCol.short]), list = [];
      const add = (full, short, abbr, c1, c2, mascot) => { if (used.has(full) || used.has(short)) return false; used.add(full); used.add(short);
        const L = lo + Math.floor(r() * (hi - lo + 1)), rat = ratingAt(L, r), pw = Math.round(C.typicalPower(L, rat) * (.9 + r() * .2));
        const coaches = [0, 1, 2, 3].map(() => ({ spec: MATCH_SPECS[Math.floor(r() * 6)], rar: Math.min(4, Math.floor(r() * 2.2) + (L >= 25 ? 2 : L >= 20 ? 1 : 0)), level: Math.round(L * (.7 + r() * .6)) }));
        list.push({ id: st + '-' + list.length, full, short, abbr, c1, c2, mascot, st, hq: L, rat, pow: pw, form: FORMS[Math.floor(r() * FORMS.length)], seed: Math.floor(r() * 1e9), coaches }); return true; };
      real.slice().sort(() => r() - .5).forEach(c => list.length < 16 && add(c.full, c.short, c.abbr, c.c1, c.c2, c.mascot));
      const words = real.map(c => c.short.split(' ')[0]).concat(['North', 'South', 'East', 'West', 'Lake', 'Cedar', 'Oak', 'Pine', 'River', 'Stone']);
      let guard = 0; while (list.length < 16 && guard++ < 400) { const w = words[Math.floor(r() * words.length)], s = NAT_SUF[Math.floor(r() * NAT_SUF.length)], short = w + ' ' + s, k = KIND[Math.floor(r() * KIND.length)], p = PAL[Math.floor(r() * PAL.length)];
        add(short + ' ' + k, short, (w[0] + s[0] + k[0]).toUpperCase(), p[0], p[1], MASC[Math.floor(r() * MASC.length)]); }
      byState[st] = list;
    }
    // you take the place of your state's weakest AI program
    const mine = byState[E.st]; mine.sort((a, b) => b.pow - a.pow); mine.pop();
    mine.push({ id: 'me', me: true, full: myCol.full, short: myCol.short, abbr: myCol.abbr, c1: myCol.c1, c2: myCol.c2, mascot: myCol.mascot, st: E.st, hq: E.hq, rat: myRat, pow: myPow });
    mine.sort((a, b) => b.pow - a.pow);
    const ix = {}; Object.values(byState).forEach(L => L.forEach(t => ix[t.id] = t));
    W = { key: E.wk + E.g + E.band + E.st, seed, byState, ix }; return W;
  }
  const team = id => W && W.ix[id];
  C.tnTeam = team;

  // ================= brackets =================
  const S16 = [1, 16, 8, 9, 5, 12, 4, 13, 3, 14, 6, 11, 7, 10, 2, 15], S8 = [1, 8, 4, 5, 3, 6, 2, 7];
  const seeded = (ids, order) => order.map(s => ids[s - 1] || null);   // missing seeds are byes
  // a knockout from first-round slots: returns rounds of ties { k, a, b, w } using the results store
  function bracket(prefix, slots, res, play) {
    const rounds = []; let cur = slots;
    for (let ri = 0; cur.length > 1; ri++) { const ties = [], next = [];
      for (let i = 0; i < cur.length; i += 2) { const a = cur[i], b = cur[i + 1], k = prefix + ri + '.' + (i / 2);
        let w = null; if (a && !b) w = a; else if (b && !a) w = b; else if (!a && !b) w = null;
        else { let R = res[k]; if (!R && play) R = play(k, a, b, ri); if (R) w = R.s[0] > R.s[1] || (R.s[0] === R.s[1] && R.p && R.p[0] > R.p[1]) ? a : b; }
        ties.push({ k, a, b, w, bye: !!(a && !b) || !!(b && !a) }); next.push(w); }
      rounds.push(ties); cur = next; }
    return rounds;
  }
  // a quick strength result for matches nobody sees (other states' brackets; spec 4)
  const coachEdge = t => t.coaches ? t.coaches.reduce((s, c) => s + Math.min(100, 18 + c.rar * 12 + c.level * .6), 0) / t.coaches.length / 25 : 2;   // about +1 to +4 rating
  function quick(k, a, b) { const r = C.rng(hash(W.seed + k)), A_ = team(a), B_ = team(b), d = ((A_.rat - B_.rat) * 2.5 + coachEdge(A_) - coachEdge(B_)) * .06;
    const pois = l => { let L = Math.exp(-l), p = 1, n = 0; do { n++; p *= r(); } while (p > L); return n - 1; };
    const s = [pois(1.35 * Math.exp(d)), pois(1.35 * Math.exp(-d))]; let p = null;
    if (s[0] === s[1]) { const x = r() < 1 / (1 + Math.exp(-d * 2)) ? 0 : 1; p = x === 0 ? [4 + Math.floor(r() * 2), 3] : [3, 4 + Math.floor(r() * 2)]; if (p[0] === p[1]) p[x]++; }
    return { s, p, q: 1 }; }
  const stateChamp = st => { const ids = W.byState[st].slice().sort((a, b) => b.pow - a.pow).map(t => t.id); const R = bracket('q' + st + ':', seeded(ids, S16), {}, quick); return R[R.length - 1][0].w; };

  // ================= the match engine for every match you can see =================
  function aiTeam(t) {
    const r = C.rng(t.seed), F = C.FORMATIONS[t.form], g = CUR.g;
    const mk = (pos, d) => { const p = C.genPlayer(r, { gender: g, pos, rating: Math.round(C.genAsk(t.rat + d + r() * 6 - 3)), year: 1 + Math.floor(r() * 4) }); p.energy = 100; p.id = 't' + t.id + '_' + pos + Math.floor(r() * 1e6); return p; };
    const xi = F.map(s => mk(s[0], 0)), bench = ['GK', 'CB', 'CM', 'ST', 'LB', 'LW', 'DM'].map(p => mk(p, -3));
    C.assignNumbers(xi.concat(bench));
    // their coaches drive their shape, width and decisions, the same way yours do (spec 4)
    const q = spec => { let v = 0; for (const c of t.coaches) { const k = Math.min(100, 18 + c.rar * 12 + c.level * .6) / 100; if (c.spec === spec) v = Math.max(v, k); else if (c.spec === 'gen') v = Math.max(v, k * .5); } return v; };
    const v = x => +Math.min(.95, .25 + .65 * x).toFixed(3), tac = q('tac'), atk = q('atk'), snc = q('snc'), pos = q('pos'), dfc = q('dfc');
    const cv = { shape: v(Math.max(tac, dfc * .6)), width: v(Math.max(tac * .7, atk * .8)), chance: v(Math.max(atk, tac * .5)), press: v(Math.max(tac, snc * .6)), patience: v(Math.max(pos, tac * .5)) };
    const f = sp => q(sp) * (sp === 'gen' ? .4 : 1);
    const bonus = { sho: tac * .04 + f('atk') * .06, def: tac * .04 + f('dfc') * .06, pas: tac * .04 + f('pos') * .06, gk: f('gk') * .06, oop: 0, set: 0, late: 0, inj: 0, drain: f('snc') * .08 };
    return { name: t.short, short: t.short, abbr: t.abbr, c1: t.c1, c2: t.c2, form: t.form, ment: 2, hq123: t.hq,   /* 1.23: their research and coaches at their own level */ xi, bench, auto: true, instr: {}, maxSubs: 6, cv, bonus, capId: xi.slice().sort((a, b) => b.lead - a.lead)[0].id };
  }
  function engine(k, a, b, ri, snap) {
    const E = CUR, TA = a === 'me' ? myTeamFor(snap) : aiTeam(team(a)), TB = b === 'me' ? myTeamFor(snap) : aiTeam(team(b));
    TA.home = false; TB.home = false;
    const m = C.createMatch(TA, TB, hash(W.seed + '|' + k), { knockout: true, managedPens: false, gender: E.g, med: [0, 0], edge: 0 });
    C.simToEnd(m);
    const goals = m.events.filter(e => e.type === 'goal').map(e => ({ s: e.side, min: e.min, who: e.who && e.who.p ? e.who.p.fn[0] + '. ' + e.who.p.ln : '' }));
    const sc = {}; goals.forEach(g => sc[g.s + g.who] = (sc[g.s + g.who] || 0) + 1);
    const win = m.score[0] > m.score[1] || (m.pens && m.pens[0] > m.pens[1]) ? 0 : 1;
    // player of the match: the winners' top scorer, else their best-rated starter
    const top = goals.filter(g => g.s === win).sort((x, y) => sc[y.s + y.who] - sc[x.s + x.who])[0];
    const best = (win ? TB : TA).xi.filter(Boolean).sort((x, y) => y.rating - x.rating)[0];
    const st = m.st, tot = (st.poss[0] + st.poss[1]) || 1;
    return { s: m.score.slice(), p: m.pens ? m.pens.slice() : null, g: goals, potm: top ? top.who : best ? best.fn[0] + '. ' + best.ln : '',
      st: { poss: [Math.round(st.poss[0] / tot * 100), Math.round(st.poss[1] / tot * 100)], shots: st.shots.slice(), sot: st.sot.slice(), corners: st.corners.slice(), yc: st.yc.slice() },
      fa: TA.form, fb: TB.form };
  }

  // ================= the week: draw and play =================
  // the three visible brackets, played up to the rounds whose time has come (upTo = the last round index allowed)
  let CUR = null;
  function draw(E, upTo, snap) {
    CUR = E; world(E); const res = E.res, can = ri => ri <= upTo;
    // the engine plays every match you're in; AI-against-AI ties use the quick strength result, coaches included (the engine takes about 0.4 s a match in a browser)
    const play = (stageR0) => (k, a, b, ri) => { if (!can(stageR0 + ri)) return null; const R = a === 'me' || b === 'me' ? engine(k, a, b, stageR0 + ri, snap) : quick(k, a, b); res[k] = R; R.day = ROUND_DAY[stageR0 + ri]; return R; };
    const ids = W.byState[E.st].map(t => t.id);   // already by Program Power
    const st = bracket('s', seeded(ids, S16), res, play(0));
    const stChamp = st[3][0].w;
    const regs = {}; let nat = null;
    if (stChamp) {
      const champs = {}; for (const reg of Object.keys(C.REGIONS)) { const L = C.REGIONS[reg].map(s => s === E.st ? stChamp : stateChamp(s)).sort((x, y) => team(y).pow - team(x).pow);
        champs[reg] = L; }
      const rr = bracket('r', seeded(champs[myRegion()], S8), res, play(4)); regs[myRegion()] = rr;
      const others = {}; for (const reg of Object.keys(C.REGIONS)) if (reg !== myRegion()) others[reg] = bracket('o' + reg + ':', seeded(champs[reg], S8), {}, (k, a, b, ri) => can(4 + ri) ? quick(k, a, b) : null);
      const rch = {}; rch[myRegion()] = rr[2][0].w; for (const reg in others) rch[reg] = others[reg][2][0].w;
      if (Object.values(rch).every(Boolean)) { const N = Object.values(rch).sort((x, y) => team(y).pow - team(x).pow); nat = bracket('n', seeded(N, S8), res, play(7)); }
      return { st, reg: rr, nat, champs, rch };
    }
    return { st, reg: null, nat: null };
  }
  // my path: rounds I played, where I went out
  function myPath(E, B) {
    const out = []; const scan = (rounds, r0) => (rounds || []).forEach((ties, ri) => ties.forEach(t => { if (t.a === 'me' || t.b === 'me') out.push({ r: r0 + ri, t, R: E.res[t.k] }); }));
    scan(B.st, 0); scan(B.reg, 4); scan(B.nat, 7); return out;
  }
  // play every round whose time has passed. Returns the days just played.
  function tick() {
    const car = C.car(); if (!car) return []; const E = T0().e; if (!E || E.done) return [];
    const wk = E.wkT || monday(new Date(E.wk + 'T12:00:00').getTime()), t = now(); let upTo = -1; for (let ri = 0; ri < 10; ri++) if (t >= playAt(wk, ROUND_DAY[ri])) upTo = ri;
    if (upTo <= E.upTo) return [];
    const before = E.upTo, B = draw(E, upTo, E.snap); E.upTo = upTo;
    const days = []; for (let ri = before + 1; ri <= upTo; ri++) if (!days.includes(ROUND_DAY[ri])) days.push(ROUND_DAY[ri]);
    const P = myPath(E, B);
    for (const d of days) {
      const mine = P.filter(x => ROUND_DAY[x.r] === d && x.R && !x.t.bye);
      if (mine.length) { E.rep[d] = 1; mailDay(E, d, mine, B); }
      const lost = mine.find(x => x.t.w !== 'me'); if (lost && E.out == null) E.out = lost.r;
    }
    if (upTo >= 9) { const won = P.some(x => x.r === 9 && x.t.w === 'me'); E.fin = E.out != null ? finishOf(E.out, false) : won ? 0 : null; E.done = 1; pay(E, B); }
    C.save(); return days;
  }
  C.tnTick = tick;

  // ================= Inbox and rewards =================
  const scoreTxt = (x, me) => { const R = x.R, i = x.t.a === 'me' ? 0 : 1, o = team(i ? x.t.a : x.t.b); const a = R.s[i], b = R.s[1 - i];
    return `${a}–${b} v ${esc(o.short)}${R.p ? ` (${R.p[i]}–${R.p[1 - i]} on penalties)` : ''}`; };
  function mailDay(E, d, mine, B) {
    const won = mine.every(x => x.t.w === 'me'), last = mine[mine.length - 1];
    const lines = mine.map(x => `${RNAME[x.r]}: <b>${x.t.w === 'me' ? 'won' : 'lost'}</b> ${scoreTxt(x)}`).join('<br>');
    const nr = won && last.r < 9 ? nextRound(E, B, last.r) : null, nxt = nr != null ? ` Next: the ${RNAME[nr].toLowerCase()} on ${DNAME[ROUND_DAY[nr]]} at ${PLAY_TXT}.` : '';
    C.mail('tourn', '🏆', `State Tournament: ${titleOf(mine)}`, `${lines}${nxt}<br><button class="gb18 blue sm" data-act="tnrep" data-v="${d}">Report</button>`, null);
  }
  const nextRound = (E, B, r) => { const P = myPath(E, B).map(x => x.r).filter(x => x > r); return P.length ? P[0] : r + 1; };
  function titleOf(mine) { const last = mine[mine.length - 1], won = last.t.w === 'me';
    if (!won) return `out in the ${RNAME[last.r].toLowerCase()}`;
    return last.r === 3 ? 'State champions!' : last.r === 6 ? 'Regional champions!' : last.r === 9 ? 'National champions!' : `into the ${RNAME[last.r + 1].toLowerCase()}`; }
  function pay(E, B) {
    if (E.paid) return; E.paid = 1; const f = E.fin;
    if (f == null) { C.mail('tourn', '🏆', 'State Tournament: the week is over', `The national final has been played. Teams knocked out before the state final get no reward. Next entry: Monday.`, null); return; }
    C.mail('tourn', '🏆', `State Tournament reward: ${C.TN_FINISH[f]}`, `Your finish this week: <b>${C.TN_FINISH[f]}</b> (${RWHOW[f]}). One reward, for the furthest round you reached.`, Object.assign({}, RW[f]));
  }

  // ================= entering =================
  function enter() {
    if (!C.tnEligible() || curE()) return; const t = now(); if (dayOf(t) !== 0) return C.toast('Entry is on Monday');
    const xs = C.tac().xi.map(C.P).filter(Boolean), rat = xs.length ? Math.round(xs.reduce((s, p) => s + p.rating, 0) / xs.length) : 50;
    const snap = savedSnap() || tacNow();
    const E = { wk: wkKey(monday(t)), wkT: monday(t), g: gen(), band: bandOf(hq()), st: myState(), hq: hq(), pow: C.programPower(), rat, snap, res: {}, upTo: -1, out: null, fin: null, rep: {}, seen: {}, at: t };
    T0().e = E; T0().snap = snap; W = null; world(E);
    const seed = W.byState[E.st].findIndex(x => x.id === 'me') + 1; E.seed = seed;
    C.mail('tourn', '🏆', "You're entered: State Tournament", `${GW(E.g)} · ${E.band} · ${SN[E.st]}. Seed ${seed} of 16 by Program Power. First matches Tuesday at ${PLAY_TXT}. Your team plays by itself; change it until the play time each match day.`, null);
    C.save();
  }

  // ================= red dots =================
  C.tnDot = () => { if (!C.car() || !C.tnEligible()) return 0; const E = curE(), L = T0().e;
    if (!E) return dayOf(now()) === 0 ? 1 : L && Object.keys(L.rep || {}).some(d => !L.seen[d]) ? 1 : 0;
    return Object.keys(E.rep || {}).filter(d => !E.seen[d]).length ? 1 : 0; };
  const oEv = C.evOnlyClaimable; C.evOnlyClaimable = () => oEv() + (C.car() ? C.tnDot() : 0);
  const oLo = C.loClaimable; C.loClaimable = () => oLo() + (C.car() ? C.tnDot() : 0);

  // ================= drawing =================
  const crest = (t, px) => `<i class="cr18" style="width:${px}px;height:${px}px">${C.crestSVG(t.c1, t.c2, t.abbr, px)}</i>`;
  const stageNow = (E, t) => { const d = dayOf(t); return d >= 4 ? 'nationals' : d === 3 ? 'regionals' : 'state'; };
  const bandPill = E => `<b class="band18">${GW(E ? E.g : gen())} · ${E ? E.band : bandOf(hq()) || 'DIII'} · ${SN[E ? E.st : myState()] || ''}</b>`;
  function banner(stage, line, chip) { const a = C.TNART[stage];
    return `<div class="ban18" style="background:linear-gradient(135deg,${a.c1},${a.c2})">${C.tnArt(stage, 'art18')}<h3>State Tournament</h3>${chip ? `<span class="chip18">⏱ ${chip}</span>` : ''}<p>${line}</p></div>`; }
  const week = (today, wkDone) => '<div class="wk18">' + DAYS.map(([d, w], i) => `<span class="${i === today ? 'on' : i < today ? 'done' : ''}"><b>${d}</b><small>${w}</small></span>`).join('') + '</div>';
  const nextPlay = (E, t) => { const wk = monday(t); for (let d = 1; d <= 4; d++) if (playAt(wk, d) > t) return playAt(wk, d); return null; };
  const nextMonday = t => dayAt(monday(t), 7);

  // hero cards (the Staff page's look): small on the club card, big on the team page
  function hero(c, big) { const rc = C.RARITY[c.rar][1], st = C.cStars ? C.cStars(c) : 1, sp = C.SPECS[c.spec] || ['', c.spec];
    const gear = big ? '<div class="gr18">' + ['boots', 'shins', 'base', 'tracker'].map(s => { const g = C.gearOn ? C.gearOn(c, s) : null, ic = C.GEAR && C.GEAR[s] ? C.GEAR[s].icon : '';
      return g ? `<span class="gt18 r${g.rar}"><i>${ic}</i><b>Lv.${g.lv}</b><em>${'★'.repeat(Math.max(1, g.rar))}</em></span>` : `<span class="gt18 empty"><i>${ic}</i><b>+</b></span>`; }).join('') + '</div>' : '';
    return `<div class="hc18 ${big ? 'big' : 'sm'}" style="--rc:${rc}"><span class="hlv">Lv.${c.level}</span>${big ? `<span class="hrar">${C.RARITY[c.rar][0]}</span>` : ''}<span class="ks18">${sp[0]}</span>
      <div class="hpic">${C.coachFace(c)}</div><div class="hst">${'★'.repeat(st)}<i>${'★'.repeat(Math.max(0, 5 - st))}</i></div><b>${esc(c.fn)} ${esc(c.ln)}</b>
      ${big ? `<small>${esc(sp[1])}</small><span class="boost18">▲ ${BOOST[c.spec] || ''}</span>` : ''}${gear}</div>`; }
  function miniXI(s) { const rows = [[], [], [], []]; snapXI(s).forEach(o => rows[o.y < .1 ? 3 : o.y < .3 ? 2 : o.y < .6 ? 1 : 0].push(o));
    return '<div class="mxi18">' + rows.map(R => `<div class="mxr18">${R.sort((a, b) => a.x - b.x).map(o => `<span class="mx18">${C.faceOf(o.p)}<em>${o.p.rating}</em></span>`).join('')}</div>`).join('') + '</div>'; }
  const avgOf = s => { const xs = snapXI(s); return xs.length ? Math.round(xs.reduce((a, o) => a + o.p.rating, 0) / xs.length) : 0; };
  function teamCard(E) { const col = C.college(), s = E ? E.snap : snapOrNow(), co = snapCoaches(s);
    const seed = E ? E.seed : null;
    return `<div class="team18" style="--c1:${C.deep26(col.c1, '#ffffff')}"><div class="tmh">${crest(col, 62)}<div class="tmn"><b>${esc(col.short)}</b><small>${esc(col.mascot || '')}</small><span class="pw18"><i class="ppi"></i>${C.programPower().toLocaleString()}</span></div>
      ${seed ? `<span class="seed18"><small>Seed</small>${seed}<small>of 16</small></span>` : ''}</div>
      <div class="tmb"><div class="tml">${miniXI(s)}<span class="fm">${s.form} · ${C.MENTALITY[s.ment]} · avg ${avgOf(s)}</span></div><div class="tmc">${co.slice(0, 4).map(c => hero(c, false)).join('')}</div></div>
      <div class="tmf"><small>🔒 Change it until <b>${PLAY_TXT}</b> each match day</small><button class="gb18 blue sm" data-act="tnteam">Edit team</button></div></div>`; }

  // a tie in D's result layout, with less on it (FEEDBACK 289 note): crest and name each side, the score in the middle
  function tieHTML(t, R, tag, upcoming) {
    const side = (id, i) => { if (!id) return `<div class="sd18 tbd"><i class="cr18 q">?</i><b>To be decided</b></div>`; const x = team(id), w = R && t.w === id, l = R && t.w && t.w !== id;
      return `<div class="sd18 ${w ? 'win' : ''} ${l ? 'lose' : ''} ${id === 'me' ? 'me' : ''}">${crest(x, 30)}<b>${esc(x.short)}</b>${tag ? `<small>${esc(tag(x))}</small>` : ''}</div>`; };
    const mid = R ? `<div class="mid18"><em>${R.s[0]}<i>–</i>${R.s[1]}</em>${R.p ? `<small>${R.p[0]}–${R.p[1]} pens</small>` : ''}</div>` : `<div class="mid18 up"><em>v</em><small>${upcoming || ''}</small></div>`;
    const mine = t.a === 'me' || t.b === 'me';
    return `<div class="tie18 ${mine ? 'mine' : ''} ${R ? '' : 'up'}" ${R && R.g ? `data-act="tnmatch" data-v="${t.k}"` : ''}>${side(t.a, 0)}${mid}${side(t.b, 1)}</div>`; }

  // the road of rounds: done, next, out
  function road(E, B) { const P = myPath(E, B), won = r => P.some(x => x.r === r && x.R && x.t.w === 'me'), lost = r => P.some(x => x.r === r && x.R && x.t.w !== 'me'), bye = r => P.some(x => x.r === r && x.t.bye);
    let k = 0, nxt = E.out == null && !E.done ? P.find(x => !x.R && !x.t.bye) : null;
    return '<div class="road18">' + STAGES.map(([id, nm, rs]) => `<div class="stg"><b>${nm}</b><div class="rdots">${rs.map(r => { const i = k++, c = won(i) ? 'ok' : lost(i) ? 'out' : bye(i) ? 'bye' : nxt && nxt.r === i ? 'nx' : '';
      return `<span class="rs18 ${c}"><i>${c === 'ok' ? '✓' : c === 'out' ? '✕' : c === 'bye' ? '–' : ''}</i><small>${r}</small></span>`; }).join('')}</div></div>`).join('') + '</div>'; }

  let tnStage = null, tnRound = {};
  function bracketHTML(E, B, t) {
    const avail = { state: !!B.st, regionals: !!B.reg, nationals: !!B.nat };
    if (!tnStage || !avail[tnStage]) tnStage = avail.nationals ? 'nationals' : avail.regionals ? 'regionals' : 'state';
    const rounds = tnStage === 'state' ? B.st : tnStage === 'regionals' ? B.reg : B.nat, r0 = tnStage === 'state' ? 0 : tnStage === 'regionals' ? 4 : 7, names = STAGES.find(s => s[0] === tnStage)[2];
    // default round: the next one to play, else the last played
    let sel = tnRound[tnStage]; if (sel == null) { sel = 0; rounds.forEach((ties, ri) => { if (ties.some(x => E.res[x.k] || x.bye && x.w)) sel = ri; }); const nx = rounds.findIndex(ties => ties.some(x => x.a && x.b && !E.res[x.k])); if (nx >= 0) sel = nx; }
    const wk = monday(t), tag = tnStage === 'regionals' ? x => x.st : tnStage === 'nationals' ? x => C.regionOf(x.st) : null;
    const tabs = '<div class="stabs18">' + STAGES.map(([id, nm]) => `<button class="${tnStage === id ? 'on' : ''}" ${avail[id] ? `data-act="tnstage" data-v="${id}"` : 'disabled'}>${nm}</button>`).join('') + '</div>';
    const chips = '<div class="rch18">' + names.map((n, i) => `<button class="${i === sel ? 'on' : ''}" data-act="tnround" data-v="${i}">${n}<small>${DAYS[ROUND_DAY[r0 + i]][0]}</small></button>`).join('') + '</div>';
    const ties = (rounds[sel] || []).filter(x => !x.bye).map(x => tieHTML(x, E.res[x.k], tag, PLAY_TXT)).join('') || '<p class="note">Decided when the earlier rounds are played.</p>';
    const byes = (rounds[sel] || []).filter(x => x.bye).map(x => team(x.a || x.b));
    const n = tnStage === 'regionals' ? (C.REGIONS[myRegion()] || []).length : 0;
    const note = tnStage === 'state' ? `${SN[E.st]}: 16 programs, seeded by Program Power. Every other entrant is an AI program until there's a server.`
      : tnStage === 'regionals' ? `The ${n} state champions of the ${myRegion()} region, seeded by Program Power.${n < 8 ? ' With fewer than 8 states the top seeds get byes.' : ''}` : 'The 8 regional champions, with their region.';
    return tabs + chips + `<div class="ties18">${ties}</div>${byes.length ? `<p class="note">Byes: ${byes.map(x => esc(x.short)).join(', ')}.</p>` : ''}<p class="note">${note} Tap your result for its report.</p>`; }

  function finishCard(E) { if (E.fin == null && !E.done) { const f = E.out != null ? finishOf(E.out, false) : null; if (f == null) return ''; return `<div class="yours18">${C.tnMedal(f, 42)}<div><b>Your finish: ${C.TN_FINISH[f]}</b><small>Out in the ${RNAME[E.out].toLowerCase()}. The reward comes when the national final is played.</small></div></div>`; }
    if (E.fin == null) return `<div class="yours18 none"><div><b>No reward this week</b><small>Out before the state final.</small></div></div>`;
    return `<div class="yours18">${C.tnMedal(E.fin, 42)}<div><b>Your finish: ${C.TN_FINISH[E.fin]}</b><small>Your reward is in the Inbox.</small></div></div>`; }

  C.tnHTML = () => {
    if (!C.car()) return '';
    tick(); const t = now(), d = dayOf(t), E = curE(), wk = monday(t);
    const test = T0().test ? `<button class="gb18 test" data-act="tnnext">🧪 Next match day</button><p class="note">Test scenario: the tournament clock is at ${new Date(t).toLocaleString([], { weekday: 'long', hour: 'numeric', minute: '2-digit' })}.</p>` : '';
    const rwBtn = '<button class="gb18 blue" data-act="tnrw">Rewards</button>';
    if (!C.tnEligible()) return banner('state', `${bandPill(null)}<br><b>Opens at HQ ${MIN_HQ}.</b> Your Coaches' Office is Lv ${hq()}.`, '') + week(d) +
      `<div class="card18"><b>Every week, a knockout for your state</b><p>Programs at HQ 15 and up enter on Monday, free. Tuesday to Friday at ${PLAY_TXT} your saved team plays by itself: the State Cup, then Regionals, then Nationals. Bands: <b>DIII</b> HQ 15–19, <b>DII</b> HQ 20–24, <b>DI</b> HQ 25–30.</p></div><div class="rowb18">${rwBtn}</div>${test}`;
    if (!E) {
      if (d === 0) return banner('state', `${bandPill(null)}<br><b>Entry open today.</b> One free entry. Your team plays by itself at ${PLAY_TXT}, Tuesday to Friday.`, `Entry closes in ${left(dayAt(wk, 1) - t)}`) + week(0) + teamCard(null)
        + `<button class="gb18 green xl" data-act="tnenter">Enter <small>Free</small></button><p class="note">${bandOf(hq())} is your band, set by your HQ today (Lv ${hq()}). Separate women's and men's competitions. Your league isn't affected: no Freshness, injuries or suspensions.</p><div class="rowb18">${rwBtn}</div>${test}`;
      return banner('state', `${bandPill(null)}<br><b>Entry closed this week.</b> The next one opens on Monday.`, `Next entry in ${left(nextMonday(t) - t)}`) + week(d) + teamCard(null) + `<div class="rowb18">${rwBtn}</div>${test}`;
    }
    const B = draw(E, E.upTo, E.snap), np = nextPlay(E, t), stage = stageNow(E, t), P = myPath(E, B), alive = E.out == null && !E.done;
    let line; const nx = P.find(x => !x.R && !x.t.bye);
    if (E.done) line = E.fin === 0 ? '<b>National champions!</b>' : E.fin != null ? `<b>Week over: ${C.TN_FINISH[E.fin]}.</b> Next entry on Monday.` : '<b>Week over.</b> Next entry on Monday.';
    else if (!alive) line = `<b>Out in the ${RNAME[E.out].toLowerCase()}.</b> Follow the rest of the week here.`;
    else if (nx) line = `<b>Next: ${RNAME[nx.r].toLowerCase()}</b>, ${DNAME[ROUND_DAY[nx.r]]} at ${PLAY_TXT}.`;
    else line = `<b>You're in.</b> Seed ${E.seed} of 16.`;
    const chip = E.done ? `Next entry in ${left(nextMonday(t) - t)}` : np ? `Next play in ${left(np - t)}` : '';
    const unseen = Object.keys(E.rep).filter(k => !E.seen[k]).map(Number).sort();
    if (unseen.length && !repPending) { repPending = 1; setTimeout(() => { repPending = 0; if (C.ui.topTitle() === 'Events' && evTn()) openReport(unseen[unseen.length - 1]); }, 60); }
    return banner(stage, `${bandPill(E)}<br>${line}`, chip) + week(Math.min(d, 6)) + road(E, B) + bracketHTML(E, B, t) + finishCard(E)
      + `<div class="rowb18"><button class="gb18 blue" data-act="tnteam">Your team</button>${rwBtn}</div>${test}`;
  };
  let repPending = 0;
  const evTn = () => C.evTabNow && C.evTabNow() === 'tn';

  // ================= your tournament team (mockup B) =================
  function pitchHTML(s) { const xs = snapXI(s);
    return `<div class="pitch18"><span class="pm"></span><span class="pc"></span><span class="pb t"></span><span class="pb b"></span>${xs.map(o => `<div class="tok18" style="left:${(o.x * 100).toFixed(1)}%;top:${(90 - o.y * 92).toFixed(1)}%"><span class="tf">${C.faceOf(o.p)}<em>${o.p.rating}</em><u>${o.pos}</u></span><b>${esc(o.p.ln)}</b></div>`).join('')}</div>`; }
  function teamHTML() { tick(); const E = curE(), t = now(), s = snapOrNow(), col = C.college(), np = E && !E.done && E.out == null ? nextPlay(E, t) : null;
    const lock = !E ? (dayOf(t) === 0 ? `Saved with your entry. Then change it until <b>${PLAY_TXT}</b> each match day.` : 'Saved for next week\'s entry (Monday).')
      : np ? `🔒 Locks at <b>${PLAY_TXT}</b> ${dayOf(np) === dayOf(t) ? 'today' : DAYS[dayOf(np)][0]} · in ${left(np - t)}` : E.out != null ? 'You\'re out this week. Save a team now for next Monday.' : 'This week is over. Save a team now for next Monday.';
    const diff = !sameAsTac(s) ? `<div class="diff18">Your Tactics have changed since you saved. <b>Save team</b> to play with them.</div>` : '';
    const B = snapBench(s);
    return `<div class="cut18">${lock}</div>${diff}<div class="sum18"><span>${crest(col, 30)}<b>${esc(col.short)}</b></span><span class="kp"><small>Formation</small><b>${s.form}</b></span><span class="kp"><small>Mentality</small><b>${C.MENTALITY[s.ment].replace('Ultra ', 'Ultra ')}</b></span><span class="kp"><small>Team</small><b>${avgOf(s)}</b></span></div>
      ${pitchHTML(s)}<div class="bench18"><b>Bench</b>${B.slice(0, 7).map(p => `<span class="bt">${C.faceOf(p)}<em>${p.rating}</em><small>${p.pos}</small></span>`).join('')}</div>
      <div class="secth18"><b>Your coaches</b><small>On the touchline for every round</small></div><div class="hgrid18">${snapCoaches(s).map(c => hero(c, true)).join('')}</div>
      <p class="note">The team saved at ${PLAY_TXT} plays every round that day. Through to the next day? You can change it again. Tactics opens the usual Tactics screen; Save team keeps its line-up, tactics and coaches for the tournament.</p>`; }
  const teamFoot = () => `<button class="gb18 blue" data-act="tntac">Tactics</button><button class="gb18 green" data-act="tnsave">Save team</button>`;
  C.openTnTeam = () => C.ui.open('Tournament team', teamHTML, { foot: teamFoot });

  // ================= the match-day report (mockup D) =================
  function scoreLine(t, R) { const a = team(t.a), b = team(t.b);
    const sc = side => R.g.filter(g => g.s === side).map(g => `<span>⚽ ${esc(g.who)} ${g.min}'</span>`).join('');
    const pw = R.p ? (R.p[0] > R.p[1] ? a : b) : null;
    return `<div class="sline18"><div class="sl">${crest(a, 46)}<b>${esc(a.short)}</b></div><div class="sc18"><span>${R.s[0]}<i>–</i>${R.s[1]}</span>${R.p ? `<small class="pn">${R.p[0]}–${R.p[1]} on penalties</small>` : ''}</div><div class="sl">${crest(b, 46)}<b>${esc(b.short)}</b></div></div>
      <div class="gls18"><div>${sc(0)}</div><div class="r">${sc(1)}</div></div>${pw ? `<div class="sub18">${esc(pw.short)} won on penalties</div>` : ''}${R.potm ? `<div class="sub18">⭐ Player of the match: ${esc(R.potm)}</div>` : ''}`; }
  function openReport(day) {
    const E = T0().e; if (!E) return; E.seen[day] = 1; C.save();
    const B = draw(E, E.upTo, E.snap), P = myPath(E, B), mine = P.filter(x => ROUND_DAY[x.r] === day && x.R && !x.t.bye); if (!mine.length) return;
    const last = mine[mine.length - 1], won = last.t.w === 'me', title = titleOf(mine).replace(/^./, c => c.toUpperCase());
    const stage = last.r >= 7 ? 'nationals' : last.r >= 4 ? 'regionals' : 'state', a = C.TNART[stage];
    const nr = won && last.r < 9 ? P.find(x => x.r > last.r) : null;
    const nxt = nr ? `<div class="rbox18 nx"><div class="rh">Next · ${RNAME[nr.r]} <small>${DAYS[ROUND_DAY[nr.r]][0]} ${PLAY_TXT}</small></div><div class="nxl">${crest(team('me'), 30)}<b>v</b>${(() => { const o = nr.t.a === 'me' ? nr.t.b : nr.t.a; return o ? `${crest(team(o), 30)}<span>${esc(team(o).short)}</span>` : '<i class="cr18 q">?</i><span>Decided by the other tie</span>'; })()}</div></div>` : '';
    const sec = (() => { const f = won ? (last.r === 9 ? 0 : finishOf(nr ? nr.r : last.r + 1, false)) : finishOf(last.r, false); if (f == null) return '';
      return `<div class="sec18">${C.tnMedal(f, 42)}<div><b>${won && last.r < 9 ? C.TN_FINISH[f] + ' secured' : 'Your finish: ' + C.TN_FINISH[f]}</b><small>${won && last.r < 9 ? 'Lose the next match and this is your reward.' : (E.done ? 'Your reward is in the Inbox.' : 'Mailed when the national final is played.')}</small></div></div>`; })();
    C.ui.open('Match day', () => `<div class="uc uc18"><div class="top"><div class="pic" style="background:linear-gradient(135deg,${a.c1},${a.c2})">${C.tnArt(stage, 'pic18')}</div><div class="ttl"><b>${esc(title)}</b><div class="lv">${GW(E.g)} · ${E.band} · ${SN[E.st]}</div></div><button class="xbtn" data-act="back" aria-label="Close">✕</button></div>
      ${mine.map(x => `<div class="rbox18"><div class="rh">${RNAME[x.r]} <small>${DAYS[ROUND_DAY[x.r]][0]} ${PLAY_TXT}</small></div>${scoreLine(x.t, x.R)}</div>`).join('')}${nxt}${sec}
      <div class="bb18"><button class="gb18 blue" data-act="tnfull" data-v="${day}">Report</button><button class="gb18 green" data-act="back">OK</button></div></div>`, { modal: true });
  }
  C.tnReport = openReport;
  // the full report: goals, stats, both shapes and the other side's coaches
  function fullHTML(keys) { const E = T0().e; if (!E) return ''; world(E);
    return keys.map(k => { const R = E.res[k]; if (!R || !R.g) return ''; const [stg, rest] = [k[0], k.slice(1)], ri = +rest.split('.')[0], r = (stg === 's' ? 0 : stg === 'r' ? 4 : 7) + ri;
      const B = draw(E, E.upTo, E.snap), all = [].concat(...(B.st || []), ...(B.reg || []), ...(B.nat || [])), t = all.find(x => x.k === k); if (!t) return '';
      const a = team(t.a), b = team(t.b), bar = (lab, v) => { const s = (v[0] + v[1]) || 1; return `<div class="stat18"><b>${v[0]}</b><span><i style="width:${v[0] / s * 100}%"></i></span><em>${lab}</em><span class="r"><i style="width:${v[1] / s * 100}%"></i></span><b>${v[1]}</b></div>`; };
      const opp = t.a === 'me' ? b : t.b === 'me' ? a : null;
      return `<div class="card18 rep18"><div class="rh">${RNAME[r]}</div>${scoreLine(t, R)}
        ${bar('Possession %', R.st.poss)}${bar('Shots', R.st.shots)}${bar('On target', R.st.sot)}${bar('Corners', R.st.corners)}
        <p class="note">Shapes: ${esc(a.short)} ${R.fa} · ${esc(b.short)} ${R.fb}.${opp && opp.coaches ? ` Their coaches: ${opp.coaches.map(c => `${C.SPECS[c.spec] ? C.SPECS[c.spec][1] : c.spec} Lv ${c.level}`).join(', ')}.` : ''}</p></div>`; }).join(''); }
  const keysOfDay = d => { const E = T0().e; if (!E) return []; return Object.keys(E.res).filter(k => E.res[k].day === d && E.res[k].g && (() => { const B = draw(E, E.upTo, E.snap); return myPath(E, B).some(x => x.t.k === k); })()); };

  // ================= rewards (mockup G) =================
  function rewardsPop() { const E = curE(), you = E ? (E.fin != null ? E.fin : E.out != null ? finishOf(E.out, false) : null) : null;
    C.ui.open('Tournament rewards', () => `<div class="uc uc18"><div class="top"><div class="pic" style="background:linear-gradient(135deg,${C.TNART.nationals.c1},${C.TNART.nationals.c2})">${C.tnArt('nationals', 'pic18')}</div><div class="ttl"><b>Rewards</b><div class="lv">One reward: your furthest round</div></div><button class="xbtn" data-act="back" aria-label="Close">✕</button></div>
      <div class="rwt18">${RW.map((r, i) => `<div class="rw18 ${you === i ? 'you' : ''}">${C.tnMedal(i, 42)}<div class="rwn"><b>${C.TN_FINISH[i]}</b><small>${RWHOW[i]}</small></div><div class="rwi">${C.itemTiles(r)}</div></div>`).join('')}</div>
      <p class="fine18">Out before the state final: no reward. Rewards are mailed when the national final is played. Amounts are provisional: they'll be rebalanced with the economy.</p></div>`, { modal: true }); }

  // ================= actions =================
  A.tnenter = () => { enter(); C.ui.refresh(); C.render && C.render(); };
  A.tnteam = () => C.openTnTeam();
  A.tntac = () => C.openTactics();
  A.tnsave = () => { const s = tacNow(), E = curE(); T0().snap = s; if (E && !E.done && E.out == null) E.snap = s; C.save(); C.toast('✔ Tournament team saved'); C.ui.refresh(); };
  A.tnstage = v => { tnStage = v; C.ui.refresh(); };
  A.tnround = v => { tnRound[tnStage] = +v; C.ui.refresh(); };
  A.tnrw = () => rewardsPop();
  A.tnrep = v => openReport(+v);
  A.tnfull = v => C.ui.open('Match report', () => fullHTML(keysOfDay(+v)));
  A.tnmatch = v => C.ui.open('Match report', () => fullHTML([v]));
  // test scenarios only: move the tournament clock to just after the next play time (or the next Monday)
  A.tnnext = () => { const T = T0(); if (!T.test) return; const t = now(), wk = monday(t); let to = null;
    for (let d = 1; d <= 4; d++) if (playAt(wk, d) > t) { to = playAt(wk, d) + 60e3; break; }
    if (!to) to = dayAt(wk, 7, 10);
    T.off = (T.off || 0) + (to - t); tnRound = {}; tnStage = null; tick(); C.save(); C.ui.refresh(); C.render && C.render(); };
  // a test scenario starts the week on Monday morning
  C.tnTestWeek = car => { const t = Date.now(), wk = monday(t); car.tn118 = { off: dayAt(wk, 0, 10) - t, e: null, snap: null, test: 1 }; };

  // ================= offline play: due rounds are played when the game opens or redraws =================
  const oRender = C.render; C.render = (...a) => { try { tick(); } catch (e) { console.error(e); } return oRender(...a); };
})(window.CFC);
