// 1.23 (SCOPE_1.23 A-C): the Coaches page, Hire wording and Style match steps are changed here; Staff A/B/C and match power are in b123.js.
// CLUB FC 1.22 (SCOPE_1.22): 26 coaches, five on duty with a Goalkeeper type, Style and Type, the Staff page, Recruit Coaches. Changed here from 1.21.
// CLUB FC 1.21 (SCOPE_1.21, FEEDBACK 390-404): Coaches as Heroes, part 1.
// The 24 roster coaches as heroes: Recruit (tickets, a free draw a day, x1 / x10, an Ultra every 50 recruits), levels with milestone
// caps, tiers (stars) with Hexes, skills with skill books, Awareness, attributes and power (Last War's numbers, COACH_ECONOMY_v1 v1.2,
// PROVISIONAL); the staff boost in matches (a full staff = +12 rating), the style edge and set bonus, AI programs with style-matched
// staffs; the coach screens from COACH_SCREENS_MOCKUP_v8 (approved, FEEDBACK 399) and Icon Sheet v10 (FEEDBACK 400); the Athletic
// Director renamed Whitfield with a painted portrait in school colours (FEEDBACK 401-403). Kit comes in 1.22 (its slots show, locked).
// Data: js/coaches121.js (v1-planning/mockups/export_coaches121.py) and js/coach121cfg.js (tools/regression/model_v1/coach121_export.py).
(function (C) {
  const A = C.ACTS, esc = C.esc, CO = C.CO, R = C.ROSTER || [], BY = {}; R.forEach(r => { BY[r.k] = r; });
  const D = 864e5, RL = { Ultra: 'G', Elite: 'P', Pro: 'B' }, OLDR = { Ultra: 4, Elite: 2, Pro: 0 }, ORDER = { Ultra: 0, Elite: 1, Pro: 2 };
  const KITC = { Ultra: 'gold', Elite: 'purple', Pro: 'blue' }, RCOL = { Ultra: '#f5b301', Elite: '#a855f7', Pro: '#3b82f6' };
  const BEATS = { Press: 'Possession', Possession: 'Counter', Counter: 'Press' };   // D14
  const AWM = { Ultra: 1, Elite: .5, Pro: .25 };   // FEEDBACK 395: Awareness by rarity (Last War's Expertise)
  const GEN = { Ultra: 'hexU', Elite: 'hexE', Pro: 'hexP' }, GENR = { hexU: 'Ultra', hexE: 'Elite', hexP: 'Pro' };
  const ATTR = ['Attack', 'Defense', 'Fitness', 'Composure'], CLS = { Attack: 0, Defense: 1, Fitness: 2, Mind: 3, Goalkeeper: 4 }, DUTY = CO.duty || 5, TILT = { Press: 2, Possession: 3, Counter: 0 };
  const car = () => C.car && C.car(), g0 = () => { const c = car(); return c && c.gender === 'w' ? 'w' : 'm'; };
  const img = (k, kind) => `img/coaches/${k}_${g0()}_${kind}.webp`;
  const inv = () => C.meta().inv, num = k => inv()[k] || 0;
  const hq = () => { try { return C.level('hq') || 1; } catch (e) { return 1; } };
  const fmt = v => v >= 1e9 ? (Math.round(v / 1e8) / 10) + 'B' : v >= 1e6 ? (Math.round(v / 1e5) / 10) + 'M' : v >= 1e4 ? Math.round(v / 1e3) + 'K' : Math.round(v).toLocaleString();
  const hash = s => [...String(s)].reduce((a, ch) => a * 31 + ch.charCodeAt(0) >>> 0, 7);
  // 1.28: free Coach XP comes as chests, sized when opened. The numbers in CO stay in Coach XP (the AI staffs are built from them)
  C.gift28 = d => { const r = Object.assign({}, d || {}); if (r.cxp) { delete r.cxp; r.xpc2 = 3; } return r; };
  C.hqTask28 = (n, h) => { if (n === 30) return { xpc3: 5 }; const r = Object.assign({}, h); if (n >= 10 && r.cxp) { delete r.cxp; r.xpc3 = n < 15 ? 1 : n < 20 ? 2 : n < 25 ? 3 : n < 30 ? 4 : 5; } return r; };
  const near = (T, L) => { const ks = Object.keys(T).map(Number).sort((a, b) => a - b); let v = T[ks[0]]; for (const k of ks) if (k <= L) v = T[k]; return v; };
  const interp = (T, x) => { const ks = Object.keys(T).map(Number).sort((a, b) => a - b); if (x <= ks[0]) return T[ks[0]];
    for (let i = 1; i < ks.length; i++) if (x <= ks[i]) return T[ks[i - 1]] + (T[ks[i]] - T[ks[i - 1]]) * (x - ks[i - 1]) / (ks[i] - ks[i - 1]); return T[ks[ks.length - 1]]; };

  // ================= state =================
  const H = () => { const c = car(); if (!c.h121) c.h121 = { draws: 0, bar: 0, chief: 0, free: '', buys: {}, seen: {} }; return c.h121; };
  C.hero121 = H;
  const st = () => C.staffState();
  const ownC = k => (st().list || []).find(c => c.rc === k);
  const R_ = c => BY[c && c.rc] || BY.sullivan;
  const cap = (L = hq()) => { let v = 40; for (const [h, l] of CO.caps) if (L >= h) v = l; return v; };
  const capName = (L = hq()) => { let n = 'D'; CO.caps.forEach(([h], i) => { if (L >= h) n = ['D', 'C', 'B', 'A', 'Pro'][i]; }); return n; };
  const nextCap = (L = hq()) => CO.caps.find(([h]) => h > L);
  const starsOf = c => Math.floor((c.ht || 0) / 5), tierIn = c => (c.ht || 0) % 5;
  const tierCost = c => (c.ht || 0) >= 25 ? 0 : CO.tier[starsOf(c)];
  const skCap = c => CO.skcap[starsOf(c)];
  const xpNext = c => c.level >= 150 ? 0 : CO.xp[c.level + 1];
  const medNext = (c, L) => { const t = CO.med[R_(c).rar]; return L >= 30 ? 0 : t[L + 1]; };
  const awPct = (r, stars) => stars >= 2 ? 5 * (stars - 1) * AWM[r.rar] : 0;

  // ================= attributes and power (spec §5, COACH_ECONOMY §3) =================
  // index P = 10 + (LVMAX - 10)(L - 1)/149 + STMAX x tiers/25 (+ kit in 1.22); shown x20, split by class (40%) and style (+5%)
  const idx = (r, L, t) => 10 + (CO.lvmax[r.rar] - 10) * (Math.max(1, L) - 1) / 149 + CO.stmax[r.rar] * t / 25;
  const weights = r => { const w = [.2, .2, .2, .2]; if (r.cls === 'Goalkeeper') { w[1] += .1; w[3] += .1; } else w[CLS[r.cls]] += .2; if (TILT[r.style] != null) w[TILT[r.style]] += .05; const s = w.reduce((a, b) => a + b, 0); return w.map(x => x / s); };
  const attrsAt = (r, L, t, sk = 0) => { const P = idx(r, L, t) * 20 * (1 + sk * .002), aw = awPct(r, Math.floor(t / 5)) / 100;
    return weights(r).map((w, i) => Math.round(P * w * (i === 2 ? 1 : 1 + aw))); };
  C.coachAttrs = c => { const g = C.gearAttrs27 ? C.gearAttrs27(c) : null; return baseAt(c).map((v, i) => v + (g ? g[i] : 0)); };   // 1.27: + the coach's gear
  const baseAt = c => attrsAt(R_(c), c.level, c.ht || 0, (c.s1 || 1) + (c.s2 || 1));
  C.coachPower = c => C.coachAttrs(c).reduce((a, b) => a + b, 0) + (C.gearChances27 ? C.gearChances27(c) : 0);
  C.staffPower = () => C.onStaff().reduce((s, c) => s + C.coachPower(c), 0);
  const FULLP = attrsAt({ rar: 'Ultra', cls: 'Mind', style: 'Counter' }, 150, 25, 60).reduce((a, b) => a + b, 0) / 20 + 100;   // + a full kit's 100 (1.22)
  // off the pitch (D17, scope Q2): the 1.20 specialism keeps working, its strength from power (Ray at Lv 5 ~ 38, a built Ultra ~ 93)
  C.coachQ = c => { if (!c || !c.rc) return 20; const P = baseAt(c).reduce((a, b) => a + b, 0) / 20;   /* 1.27: gear counts in matches, not here */ return Math.min(100, 30 + 70 * Math.sqrt(Math.max(0, P - 10) / (FULLP - 110))); };

  // ================= the staff boost in matches (FEEDBACK 392: a full staff = +12) =================
  const shareOf = P => CO.full_boost * P / (DUTY * FULLP);   // 1.22: five on duty, a full staff is still +12
  const teamStyle = list => { const n = {}; list = list.filter(x => x.style !== 'Any'); list.forEach(x => n[x.style] = (n[x.style] || 0) + 1); let best = null; list.forEach(x => { if (!best || n[x.style] > n[best]) best = x.style; }); return best; };
  // 1.23: Style match steps: 3 the same +5%, 3 + 2 +10%, 4 +15%, 5 +20%. A Goalkeeper coach ('Any') fills in for any Style
  const STEP = [0, 5, 10, 15, 20];
  const matchLv = styles => { const n = {}; let g = 0; styles.forEach(x => { if (x === 'Any') g++; else n[x] = (n[x] || 0) + 1; }); const v = Object.values(n).sort((a, b) => b - a), a = v[0] || 0, b = v[1] || 0, t = a + g;
    return t >= 5 ? 4 : t === 4 ? 3 : Math.max(0, 3 - a) + Math.max(0, 2 - b) <= g ? 2 : t === 3 ? 1 : 0; };
  C.STYLESTEP = STEP; C.styleMatch = matchLv;
  const boost = (list, oppStyle) => { // list: [{style, P}]
    const ts = teamStyle(list); let pts = 0; for (const x of list) pts += shareOf(x.P) * (oppStyle && BEATS[x.style === 'Any' ? ts : x.style] === oppStyle ? 1.2 : 1);   // the edge (D16): +20% on its own share
    pts *= list.f || 1;   // an AI staff counts for what a free player's is worth on that day (b123.js)
    const lv = matchLv(list.map(x => x.style)), raw = pts; pts *= 1 + STEP[lv] / 100;   // 1.23 (QA-416): Style match, 5 / 10 / 15 / 20%
    return { pts, raw, set: lv, pct: STEP[lv], style: ts }; };
  const dutyN = (L = hq()) => L >= (CO.duty5_hq || 5) ? DUTY : DUTY - 1;   // the fifth place opens at HQ 5
  C.dutyN = dutyN;
  C.STAFFSLOTS = [1, 2, 3, 4, 5].map(i => ({ id: 'd' + i, name: 'Duty place', why: `Coaches' Office Lv ${CO.duty5_hq || 5}` })); C.staffSlotOpen = id => id !== 'd5' || dutyN() >= 5;
  const myList = () => C.onStaff().filter(c => c.rc).map(c => ({ k: c.rc, style: R_(c).style, cls: R_(c).cls, P: C.coachPower(c) / 20, g: C.gearIdx27(c), c }));
  C.myStaffBoost = oppStyle => boost(myList(), oppStyle);
  // AI programs (FEEDBACK 392): a style-matched staff, built like a mid spender at their level (COACH_ECONOMY §3.4)
  const STY = ['Press', 'Possession', 'Counter'];
  // 1.23 (FEEDBACK 416): the day a free player reaches each Coaches' Office level (HQ 30 on day 417, not 788); model_v1/genre_v7.py BASE
  C.FREEDAY = { 1: 0, 2: .33, 3: .33, 4: .33, 5: .33, 6: .33, 7: .33, 8: .33, 9: 1.72, 10: 3.07, 11: 5.54, 12: 6.54, 13: 7.54, 14: 9.78, 15: 12.08, 16: 15.15, 17: 18.33, 18: 21.33, 19: 25.83, 20: 33.23, 21: 43.33, 22: 59.33, 23: 75.83, 24: 95.33, 25: 123.33, 26: 157.83, 27: 199.33, 28: 251.54, 29: 325.33, 30: 417.33 };
  // what the rewards afford by each HQ, spread over five coaches (Coach XP and Hexes from HQ rewards and the daily gift): the AI's level and tiers
  const CUM = {};
  const AFF = (() => { const xpTo = L => { let s = 0; for (let i = 2; i <= L; i++) s += CO.xp[i]; return s; }, out = {}; let cx = 0, hx = 0, sb = 0, tk = 0, ax = 0, ah = 0;   // ax, ah: the same at the real free pace (1.23)
    for (let L = 1; L <= 30; L++) { const h = CO.hq[L] || {}, d = near(CO.daily, L) || {}, span = Math.max(0, (CO.day[L + 1] != null ? CO.day[L + 1] : CO.day[L] + 1) - CO.day[L]), dn = C.FREEDAY[L + 1] != null ? C.FREEDAY[L + 1] - C.FREEDAY[L] : 1;
      cx += (h.cxp || 0) + (d.cxp || 0) * span; hx += (h.hex || 0) + (d.hex || 0) * span; sb += (h.sbk || 0) + (d.sbk || 0) * span; tk += (h.rtk || 0) + (d.rtk || 0) * span;
      ax += (h.cxp || 0) + (d.cxp || 0) * dn; ah += (h.hex || 0) + (d.hex || 0) * dn;
      CUM[L] = { cxp: Math.round(cx), hex: Math.round(hx), sbk: Math.round(sb), rtk: Math.round(tk) };
      let lv = 1; while (lv < 150 && DUTY * xpTo(lv + 1) <= ax) lv++; let t = 0, left = ah / DUTY; while (t < 25 && left >= CO.tier[Math.floor(t / 5)]) { left -= CO.tier[Math.floor(t / 5)]; t++; }
      out[L] = { lv, t }; } return out; })();
  C.AFF121 = AFF;
  C.aiStaff = (seed, L = hq()) => { L = Math.max(1, Math.min(30, L)); const style = STY[hash(seed) % 3], M = CO.ai_mid, golds = Math.round(interp(M.gold, L)), tiers = AFF[L].t, stars = Math.floor(tiers / 5), lv = Math.min(cap(L), AFF[L].lv);
    // 1.22: one coach of each Type in the program's Style, and a Goalkeeper coach from HQ 5. Ultras first, in an order of the program's own
    const N = dutyN(L), h = hash(seed + 'k'), TY = ['Attack', 'Defense', 'Fitness', 'Mind'].map((t, i) => [t, (h >> i * 3) & 7]).sort((a, b) => b[1] - a[1]).map(x => x[0]), out = [];
    const alt = STY[(STY.indexOf(style) + 1 + (h >> 13 & 1)) % 3], odd = STY.find(x => x !== style && x !== alt), PLAN = L >= 30 ? [style, style, style, style] : L >= 20 ? [style, style, style, alt] : L >= 10 ? [style, style, alt, alt] : [style, style, alt, odd];   // 1.23: their Style match grows with their level: 5, 10, 15, 20%
    const one = (t, ultra, sy) => { const a = R.filter(r => r.cls === t && (t === 'Goalkeeper' || r.style === sy) && r.k !== 'navarro'); return a.find(r => (r.rar === 'Ultra') === ultra) || a[0]; };
    TY.forEach((t, i) => out.push(one(t, i < golds, PLAN[i]))); if (N > 4) out.push(one('Goalkeeper', golds > 4));
    const res = out.map(r => ({ k: r.k, style: r.style, cls: r.cls, lv, stars, tiers, P: attrsAt(r, lv, tiers, 2).reduce((a, b) => a + b, 0) / 20 })), n = list => Object.defineProperty(list, 'n', { value: N, enumerable: false }); return n(res); };
  const avgR = T => { const xs = (T.xi || []).filter(Boolean); return xs.length ? xs.reduce((a, p) => a + (p.rating || 50), 0) / xs.length : 55; };
  const cvFrom = list => { const sum = [0, 0, 0, 0], ez = list.ease || 1;   // 1.23: early opponents' coaches phase in (b123.js)
    let ch = 0;   // 1.27: gear lifts its own attribute; the Tablet's Lv 20 boost goes to Chances
    list.forEach(x => { const r = BY[x.k], g = x.g || [0, 0, 0, 0, 0]; if (!r) return; const b = x.P - g.reduce((s, v) => s + v, 0); ch += g[4] * ez * 4 / DUTY; weights(r).forEach((w, i) => sum[i] += (b * w + g[i]) * ez * 4 / DUTY); });
    const v = (i, extra, m = 0) => +Math.min(.95, .35 + .6 * Math.sqrt(Math.min(1, (sum[i] + m) / (FULLP * .45 * 1.1))) + extra).toFixed(3), n = s => list.filter(x => x.style === s).length * .015;
    return { shape: v(1, n('Counter')), width: v(0, n('Possession') * .5), chance: v(0, n('Counter'), ch), press: v(2, n('Press')), patience: v(3, n('Possession')) }; };
  const styleOfTeam = T => T && T.st121 ? T.st121.style : T && T.mine121 ? teamStyle(myList()) : T ? teamStyle(T.ai121 || C.aiStaff(T.name || T.abbr || 'x', T.hq123)) : null;   // 1.28 (QA-465): always the real staff, home and away
  C.KEEP122 = .08;   // 1.22: a full Goalkeeper coach's lift to the keeper (SCOPE_1.22 C; measured with enginelab, results/keeper_122.txt)
  function apply121(T, O) {
    if (!T) return; const mine = !!T.mine121, list = mine ? myList() : (T.ai121 || C.aiStaff(T.name || T.abbr || 'x', T.hq123));
    const b = boost(list, styleOfTeam(O)); T.bonus = Object.assign({}, T.bonus || {});
    T.st121 = { style: b.style, pts: b.pts, set: b.set, n: list.length, b };   // 1.23: how much it counts for is match power (b123.js)
    if (T._k122 != null) T.bonus.gk = (T.bonus.gk || 0) - T._k122;
    const kp = Math.max(0, ...list.filter(x => x.cls === 'Goalkeeper').map(x => x.P)); T._k122 = C.KEEP122 * kp * (list.ease || 1) / FULLP; T.bonus.gk = (T.bonus.gk || 0) + T._k122;
    if (list.length) T.cv = cvFrom(list);
  }
  const oCM = C.createMatch; C.createMatch = (TA, TB, seed, opts) => { try { apply121(TA, TB); apply121(TB, TA); C.applyMP(TA, TB); C.aiMent28(TA, TB); C.aiMent28(TB, TA); } catch (e) { console.error(e); } return oCM(TA, TB, seed, opts); };
  const oMy = C.myTeam; C.myTeam = home => { const T = oMy(home); T.mine121 = true; return T; };
  const oOpp = C.oppTeam; C.oppTeam = ti => { const T = oOpp(ti), S = C.sea && C.sea(), t = S && S.teams[ti]; const L = C.oppLv28(t); T.hq123 = L; T.ai121 = C.aiStaff((t && (t.seed || t.name)) || T.name, L, 1); return T; };
  C.myCoachVars = () => cvFrom(myList());
  // the old matchday specialisms (Tactician, Attacking, Possession, Defensive, Goalkeeper) are replaced by the staff boost; S&C keeps injuries and fatigue
  const oTB = C.teamBonus; C.teamBonus = () => { const f = C.staffF, MD = ['tac', 'atk', 'pos', 'dfc', 'gk']; C.staffF = s => MD.includes(s) ? 0 : f(s); try { return oTB(); } finally { C.staffF = f; } };
  C.staffF = spec => { let v = 0; for (const c of C.onStaff()) { const q = C.coachQ(c) / 100; if (c.spec === spec) v = Math.max(v, q * (1 + ((c.trait || 1) - 1) * .08)); else if (c.spec === 'gen') v = Math.max(v, q * .4); } return v; };
  // the pre-match "Your edge" lines: your staff and theirs
  const oEdge = C.edgeLines; C.edgeLines = () => { let out = []; try { out = oEdge().filter(x => !/^<svg class="kspec/.test(String(x.ic)) || /Strength/.test(x.t)); } catch (e) { }
    const f = C.myFixture && C.myFixture(), ti = f ? (f.h === 0 ? f.a : f.h) : null, S = C.sea && C.sea(), t = ti != null && S ? S.teams[ti] : null;
    const them = t ? C.aiStaff(t.seed || t.name, C.oppLv28(t), 1) : null, ts = them ? teamStyle(them) : null, me = C.myStaffBoost(ts);
    out.push({ ic: '🧢', t: `Your coaches: ${me.style || '-'} staff${me.pct ? ` (Style match +${me.pct}%)` : ''}${ts && me.style && BEATS[me.style] === ts ? ` · ${me.style} beats ${ts}` : ''}` });
    if (them) { const tb = boost(them, me.style); out.push({ ic: '🧢', t: `${esc(t.name)}'s coaches: ${tb.style} staff${tb.pct ? ` (Style match +${tb.pct}%)` : ''}${me.style && BEATS[tb.style] === me.style ? ` · ${tb.style} beats ${me.style}` : ''}` }); }
    return out; };

  // ================= items: Coach XP, skill books, Recruit tickets, Hexes, Kit parts =================
  const NAMES = { cxp: ['📗', 'Coach XP'], sbk: ['📕', 'Skill books'], rtk: ['🎟', 'Hiring tickets'], hexU: ['⬢', 'Ultra Hexes'], hexE: ['⬢', 'Elite Hexes'], hexP: ['⬢', 'Pro Hexes'], kitp: ['🔩', 'Common Kit parts'], kitp1: ['🔩', 'Uncommon Kit parts'], kitp2: ['🔩', 'Pro Kit parts'], kitp3: ['🔩', 'Elite Kit parts'], kitp4: ['🔩', 'Ultra Kit parts'],
    xpc1: ['', 'Pro XP'], xpc2: ['', 'Elite XP'], xpc3: ['', 'Ultra XP'], vpi1: ['', 'Uncommon VIP items'], vpi2: ['', 'Pro VIP items'], vpi3: ['', 'Elite VIP items'], vpi4: ['', 'Ultra VIP items'] };   // 1.28
  const isMine = k => !!NAMES[k] || /^hx_/.test(k);
  const nameOf = k => NAMES[k] ? NAMES[k][1] : /^hx_/.test(k) ? `Coach ${BY[k.slice(3)] ? BY[k.slice(3)].sur : '?'} Hexes` : k;
  // the old coach items become the new ones (scope §6, §8). Rates shown in the What's new mail.
  const RATE = { manual: ['xpc1', 1], books: ['sbk', 100], badge: ['hexE', 1] };
  const splitHex = n => { const u = Math.round(n * .5), e = Math.round(n * .4); return { hexU: u, hexE: e, hexP: Math.max(0, n - u - e) }; };
  const conv = r => { if (!r) return r; const o = {}; const add = (k, v) => { if (v) o[k] = (o[k] || 0) + v; };
    for (const k in r) { const v = r[k];
      if (RATE[k]) add(RATE[k][0], v * RATE[k][1]);
      else if (k === 'credits') add('rtk', Math.max(1, Math.round(v / 10)));
      else if (k === 'hex') Object.entries(splitHex(v)).forEach(([a, b]) => add(a, b));
      else if (k === 'gear') add('kitp', 20 * v);   // 1.27: player gear is gone; the same 20 parts as a Hire result
      else if (k === 'coach') add('hexE', 10 * v);   // 1.22: named Hexes only at HQ 5, 10 and 15 (FEEDBACK 409)
      else add(k, v); }
    return o; };
  C.conv121 = conv;
  const oGive = C.giveReward; C.giveReward = r => { if (!r) return oGive(r); r = conv(r); const rest = {}, c = car();
    for (const k in r) { if (isMine(k)) { if (c) inv()[k] = (inv()[k] || 0) + r[k]; } else rest[k] = r[k]; }
    oGive(rest); if (c) unlockFromHexes(); };
  const oText = C.rwText; C.rwText = r => { r = conv(r || {}); const mine = [], rest = {};
    for (const k in r) { if (isMine(k)) mine.push(`${NAMES[k] ? NAMES[k][0] : '⬢'} ${k === 'cxp' || k === 'sbk' ? fmt(r[k]) : r[k]} ${nameOf(k)}`); else rest[k] = r[k]; }
    return [Object.keys(rest).length ? oText(rest) : '', ...mine].filter(Boolean).join(' · '); };
  const oName = C.rewardName; C.rewardName = k => isMine(k) ? nameOf(k) : oName(k);
  const oTiles = C.itemTiles; C.itemTiles = r => oTiles(conv(r));
  const oInvT = C.invTileHTML; C.invTileHTML = x => isMine(x.k) ? itemTile(x.k, x.n) : oInvT(x);
  const oInfo = C.itemInfo; C.itemInfo = k => isMine(k) ? ['', nameOf(k), INFO(k)] : oInfo ? oInfo(k) : null;
  const INFO = k => /^xpc|^vpi/.test(k) ? C.info28(k) : k === 'cxp' ? 'Levels up a coach (Level tab).' : k === 'sbk' ? 'Upgrades a coach\'s skills (Skills tab).' : k === 'rtk' ? 'One hire on Hire Coaches.'
    : GENR[k] ? `Promotes any ${GENR[k]} coach (Tier tab).` : /^kitp/.test(k) ? 'For crafting coach gear in the Technology Lab. Four of one color make one of the next.' : '10 hire this coach; after that they promote them (Tier tab).';
  // tiles: the own Hex is a hexagon with the painted face; the generic Hex an empty hexagon in the rarity colour (1.22, QA-395)
  const HEXP = '50,4 90,27 90,73 50,96 10,73 10,27';
  C.ownHexSVG = (k, s = 40) => { const r = BY[k], id = 'oh' + k + s, c = { Ultra: ['#fde68a', '#f59e0b', '#b45309'], Elite: ['#e9d5ff', '#a855f7', '#6b21a8'], Pro: ['#bfdbfe', '#3b82f6', '#1e3a8a'] }[r ? r.rar : 'Elite'];
    return `<svg viewBox="0 0 100 100" width="${s}" height="${s}" class="hex121"><defs><clipPath id="${id}c"><polygon points="${HEXP}"/></clipPath><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset=".5" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient></defs>
      <polygon points="${HEXP}" fill="url(#${id})"/><image href="${r ? img(k, 'p') : ''}" x="12" y="10" width="76" height="86" preserveAspectRatio="xMidYMin slice" clip-path="url(#${id}c)"/><polygon points="${HEXP}" fill="none" stroke="#0f172a" stroke-width="6"/><polygon points="${HEXP}" fill="none" stroke="${c[0]}" stroke-width="2.5" transform="translate(50 50) scale(.88) translate(-50 -50)"/></svg>`; };
  C.genHexSVG = (rar, s = 40) => (C.HEXGEN[RL[rar]] || '').replace('<svg ', `<svg width="${s}" height="${s}" class="hex121" `);
  const artSvg = svg => () => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  function itemTile(k, n) { const A2 = C.kArt;
    if (/^xpc|^vpi/.test(k)) return C.tile28(k, n);
    if (k === 'cxp') return C.kTile('green', A2.xp, n == null ? '' : fmt(n), null);
    if (k === 'sbk') return C.kTile('purple', A2.book, n == null ? '' : fmt(n), null);
    if (k === 'rtk') return C.kTile('purple', artSvg(`<svg>${C.COBADGE.ticket}</svg>`), '', n);
    if (/^kitp/.test(k)) return C.kTile(['grey', 'green', 'blue', 'purple', 'gold'][+k.slice(4) || 0], artSvg('<svg><image href="img/gear/parts.webp" x="12" y="12" width="76" height="76"/></svg>'), '', n);
    if (GENR[k]) return C.kTile(KITC[GENR[k]], artSvg(`<svg><g transform="translate(14 8) scale(.68)">${artSvg(C.genHexSVG(GENR[k]))()}</g></svg>`), '', n);
    if (/^hx_/.test(k)) { const r = BY[k.slice(3)]; return C.kTile(r ? KITC[r.rar] : 'grey', artSvg(`<svg><g transform="translate(12 7) scale(.72)">${artSvg(C.ownHexSVG(k.slice(3)))()}</g></svg>`), '', n); }
    return C.kTile('grey', () => '', '', n); }
  C.item121 = itemTile;

  // ================= a coach: create, recruit with 10 Hexes, migrate (scope §8) =================
  const mkCoach = (k, extra = {}) => { const r = BY[k], g = g0(), v = r[g];
    return Object.assign({ id: k === 'sullivan' ? 'ray' : 'h' + k, rc: k, fn: k === 'sullivan' ? (g === 'w' ? 'Rae' : 'Ray') : v.fn, ln: r.sur, female: g === 'w' ? 1 : 0, age: v.age,
      spec: r.spec, rar: OLDR[r.rar], level: 1, xp: 0, lic: 0, trait: 1, ht: 0, s1: 1, s2: 1, look: { rc: k, g }, pers: 'Calm', salary: 0, h121: 1 }, extra); };
  function unlockFromHexes() { const S = st(), I = inv(); let joined = null;
    for (const r of R) { const key = 'hx_' + r.k; if (ownC(r.k) || (I[key] || 0) < 10) continue; I[key] -= 10; const c = mkCoach(r.k, { nw: 1 }); S.list.push(c); if (S.on.length < C.staffSlots()) S.on.push(c.id); joined = c;
      C.toast && setTimeout(() => C.toast(`🎉 Coach ${r.sur} "${r.nick}" joins your staff`), 50); }
    if (joined) C.save(); return joined; }
  C.unlock121 = unlockFromHexes;
  function migrate() { const c = car(); if (!c || !c.staff) return; const S = st(), Hh = H(); if (Hh.mig) return;
    if (C.rosterSync) try { C.rosterSync(); } catch (e) { }
    const seen = {}, keep = [];
    for (const x of S.list || []) { const k = x.rc || (x.id === 'ray' ? 'sullivan' : null); if (!k || !BY[k]) continue;
      if (seen[k]) { inv()['hx_' + k] = (inv()['hx_' + k] || 0) + 10; continue; }   // the same named coach twice: 10 of its Hexes
      seen[k] = 1; const r = BY[k], oldR = x.rar || 0;
      x.rc = k; x.spec = r.spec; x.rar = OLDR[r.rar]; x.ht = Math.min(20, oldR * 5); x.level = Math.max(1, Math.min(cap(), x.level || 1)); x.xp = 0;
      x.s1 = Math.max(1, Math.min(CO.skcap[starsOf(x)], x.trait || 1)); x.s2 = 1; x.lic = 0; x.h121 = 1; keep.push(x); }
    if (!keep.some(x => x.rc === 'sullivan')) keep.unshift(mkCoach('sullivan', { level: 5 }));
    S.list = keep; S.on = (S.on || []).filter(id => keep.some(x => x.id === id)); if (!S.on.length) S.on = [keep[0].id];
    const old = S.items || {}, I = inv(), got = {};
    if (old.manual) { I.cxp = (I.cxp || 0) + old.manual * 400; got.cxp = old.manual * 400; }
    if (old.books) { I.sbk = (I.sbk || 0) + old.books * 100; got.sbk = old.books * 100; }
    if (old.credits) { const t = Math.max(1, Math.round(old.credits / 10)); I.rtk = (I.rtk || 0) + t; got.rtk = t; }
    if (I.badge) { I.hexE = (I.hexE || 0) + I.badge; got.hexE = I.badge; delete I.badge; }
    S.items = { manual: 0, credits: 0, books: 0 }; S.market = []; S.cands = null;
    // the coach rewards of the HQ levels already passed (their tasks were claimed before coaches had rewards), as a new player at this HQ gets them
    // (and the daily gift for the days a player takes to reach it): the same totals the AI staffs are built from
    const M = C.meta(), L0 = Math.max(1, Math.min(30, hq())), back = conv(CUM[L0] || {}); for (const n in CO.named) { if (+n > L0 || !(M.main || []).includes('hq' + n)) continue; for (const nm of CO.named[n]) if (!keep.some(x => x.rc === nm)) back['hx_' + nm] = (back['hx_' + nm] || 0) + 10; }
    Object.entries(back).forEach(([k, v]) => { I[k] = (I[k] || 0) + v; got[k] = (got[k] || 0) + v; });
    Hh.mig = { at: C.now(), got }; Hh.m122 = 1; I.rtk = (I.rtk || 0) + 10; got.rtk = (got.rtk || 0) + 10;   // 10 tickets to try Recruit
    setTimeout(unlockFromHexes, 0);
    if ((c.b && c.b.hq > 1) || (c.season || 1) > 1 || (C.meta().ms.match || 0) > 0) whatsNew(got);   // a carried save; a new career needs no "what changed"
    C.save(); }
  function whatsNew(got) { if (!C.meta) return; const M = C.meta(); M.inbox = M.inbox || [];
    const lines = Object.entries(got).map(([k, v]) => `${nameOf(k)}: ${fmt(v)}`).join('<br>') || 'Nothing to convert.';
    const body = `<b>Coaches are heroes.</b> All 26 coaches are in the game, Ultra, Elite and Pro. Hire them at the Coaches' Office with tickets (one free a day), and Coach Grant is guaranteed by your 50th hire, then an Ultra coach every 100 hires.<br><br>
      <b>Grow them:</b> Coach XP for levels (cap ${cap()} now, rising at HQ 15, 20, 25 and 30), Hexes for tiers (5 tiers a star), skill books for skills. A full staff of five adds up to +12 rating in matches, more when your coaches' style beats the opponent's.<br><br>
      <b>Your coaches kept their levels.</b> Their old rarity became stars. Coaching Search, the coaching market, licences and Clinic Credits are gone. Your items were converted (manual = 400 Coach XP, Trait Book = 100 skill books, 10 Clinic Credits = 1 ticket, Coaching Badge = 1 Elite Hex). You also get the coach rewards of the Coaches' Office levels you have already reached, and 10 tickets to start:<br>${lines}<br><br>
      Kit for coaches comes in a later build. The Athletic Director is now ${esc(C.AD ? C.AD.name : 'Whitfield')}.`;
    if (C.mail) C.mail('director', '🧢', "What's new: Coaches as Heroes", body, null); }
  // 1.22 (SCOPE_1.22 C, D): a 1.21 save. Kelly is now an Ultra, Larsen and Silva are Goalkeeper coaches, and the named Hexes of the levels already claimed are topped up
  function migrate122() { const c = car(); if (!c || !c.staff) return; const Hh = H(); if (!Hh.mig || Hh.m122) return; Hh.m122 = 1; const S = st(), I = inv(), M = C.meta(), got = [];
    (S.list || []).forEach(x => { const r = BY[x.rc]; if (r) { x.spec = r.spec; x.rar = OLDR[r.rar]; } });
    for (const n in CO.named) { if (!(M.main || []).includes('hq' + n)) continue; for (const k of CO.named[n]) { if (ownC(k)) continue; const h = I['hx_' + k] || 0; if (h < 10) { I['hx_' + k] = 10; got.push(BY[k].sur); } } }
    // an open duty place goes to your best coach who isn't on duty (a Goalkeeper coach first), before any level 1 newcomer
    { const off = (S.list || []).filter(x => !S.on.includes(x.id)).sort((a, b) => (b.spec === 'gk') - (a.spec === 'gk') || b.level - a.level || (b.tier || 0) - (a.tier || 0)); while (S.on.length < dutyN() && off.length) S.on.push(off.shift().id); }
    setTimeout(unlockFromHexes, 0);
    if (C.mail && ((c.b && c.b.hq > 1) || (c.season || 1) > 1)) C.mail('director', '🧢', "What's new in 1.22: five on duty", `<b>Five coaches on duty.</b> One of each Type works best: Attack, Defense, Fitness, Mind and now <b>Goalkeeper</b>. The fifth place ${dutyN() >= 5 ? 'is open' : "opens at Coaches' Office Lv 5"}. A full staff still adds up to +12 rating.<br><br>
      <b>Changed coaches:</b> Larsen and Silva are now Goalkeeper coaches. They have no Style, so they fit any lineup and count toward any Style set. Kelly is now an Ultra. Their levels and stars are kept. Rhodes and Laurent are new.<br><br>${got.length ? `<b>Joining your staff</b> for the Coaches' Office levels you've reached: ${got.join(', ')}.<br><br>` : ''}
      <b>Hexes</b> no longer come from the Coaches' Office tasks, except 10 each for four Pro or Elite coaches at levels 5, 10 and 15. Everything you already have is kept.<br><br>
      <b>Events</b> now run on points. Do Daily and Target tasks, and each milestone opens a reward, so you can join late and still finish.`, null);
    C.save(); }
  // a new career starts with Ray / Rae only (scope §1)
  C.openFirstCoach = then => { const S = st(); S.list = [mkCoach('sullivan', { level: 5 })]; S.on = ['ray']; S.market = []; H().mig = { at: C.now(), got: {} }; H().m122 = 1; C.save(); if (then) then(); };
  C.refreshMarket = () => { }; C.search = () => 'gone'; C.hire = () => false;
  C.staffAfterMatch = win => { const n = win > 0 ? 2 : 1; inv().xpc1 = num('xpc1') + n; C.save(); return [`+${n} Pro XP`]; };   // 1.28
  C.hireTestCoach = spec => { const r = R.find(x => x.spec === spec && !ownC(x.k)) || R.find(x => !ownC(x.k)); if (!r) return null; const c = mkCoach(r.k, { level: 20 }); const S = st(); S.list.push(c); if (S.on.length < C.staffSlots()) S.on.push(c.id); C.save(); return c; };

  // ================= growth actions =================
  C.coachUp = id => { const c = C.coach(id); if (!c) return 'gone'; if (c.level >= cap()) return 'cap'; const n = xpNext(c); if (num('cxp') < n) return 'xp';
    inv().cxp -= n; c.level++; C.save(); return true; };
  C.coachUpMax = id => { let k = 0; while (C.coachUp(id) === true) k++; return k; };
  // QA-399: the left button uses the coach's own Hexes first and generic ones for the rest; the right button uses only the coach's own
  const tierPay = (c, kind) => { const r = R_(c), need = tierCost(c), own = num('hx_' + r.k), gen = num(GEN[r.rar]); if (kind === 'own') return { own: need, gen: 0, ok: need && own >= need };
    const o = Math.min(own, need), g = need - o; return { own: o, gen: g, ok: need && gen >= g }; };
  const canTier = c => !!tierCost(c) && tierPay(c, 'gen').ok;   // a Tier upgrade is ready (QA-380: the only red dot)
  C.canTier122 = canTier;
  C.coachTier = (id, kind) => { const c = C.coach(id); if (!c) return 'gone'; const r = R_(c); if (!tierCost(c)) return 'max'; const p = tierPay(c, kind); if (!p.ok) return 'hex';
    if (p.own) inv()['hx_' + r.k] -= p.own; if (p.gen) inv()[GEN[r.rar]] -= p.gen; c.ht = (c.ht || 0) + 1; C.save(); return c.ht % 5 === 0 ? 'star' : true; };
  C.coachSkill = (id, s) => { const c = C.coach(id); if (!c) return 'gone'; const L = c['s' + s] || 1; if (L >= skCap(c)) return 'cap'; const n = medNext(c, L); if (num('sbk') < n) return 'books';
    inv().sbk -= n; c['s' + s] = L + 1; if (s === 1) c.trait = Math.min(5, 1 + Math.floor((L + 1) / 6)); C.save(); return true; };

  // ================= Recruit (spec §7) =================
  const today = () => C.todayKey();
  const cday = () => { const c = car(); return Math.max(1, Math.floor((C.now() - (c.created || C.now())) / D) + 1); };
  const SCHED = [['grant', 0, 1], ['navarro', 1, 0], ['hayes', 8, 22], ['bell', 8, 22], ['tanaka', 15, 29], ['larsen', 15, 29], ['monroe', 22, 36], ['marchetti', 22, 36], ['brooks', 29, 43], ['singh', 29, 43], ['vasquez', 36, 50], ['ortega', 36, 50], ['kelly', 43, 57]];   // 1.22: Kelly, the 13th Ultra (draft dates)
  C.REL121 = SCHED;
  const inDrop = () => { const d = cday(), b = H().buys; return SCHED.filter(([k, s, dr]) => k === 'navarro' ? !!b.navarro : dr && d >= dr).map(x => x[0]); };
  const onSale = () => { const d = cday(); return SCHED.filter(([k, s]) => s && d >= s); };
  const pickUltra = rnd => { const pool = inDrop(); if (!pool.length) return 'grant'; const d = cday(), last = Math.max(...SCHED.filter(x => pool.includes(x[0])).map(x => x[0] === 'navarro' ? 0 : x[2]));
    const fresh = pool.filter(k => { const s = SCHED.find(x => x[0] === k); return k !== 'navarro' && s[2] === last && last > 1; }), old = pool.filter(k => !fresh.includes(k));
    if (fresh.length && old.length) return rnd() < .5 ? fresh[Math.floor(rnd() * fresh.length)] : old[Math.floor(rnd() * old.length)];
    return pool[Math.floor(rnd() * pool.length)]; };
  const ELITES = () => R.filter(r => r.rar === 'Elite').map(r => r.k), PROS = () => R.filter(r => r.rar === 'Pro').map(r => r.k);
  const amt = (k, m) => { const L = Math.max(2, Math.min(29, hq())), h = CO.hq[L] || CO.hq[2], d = near(CO.daily, hq()) || {};
    return k === 'cxp' ? Math.max(500, Math.round((d.cxp || h.cxp) / 8)) * m : Math.max(20, Math.round((d.sbk || h.sbk) / 8)) * m; };
  // [chance %, item] (spec §7.2)
  const TABLE = [[2, 'U'], [8, 'E'], [12, 'P'], [1, 'hexU'], [5, 'hexE'], [10, 'hexP'], [40, 'cxp'], [15, 'sbk'], [7, 'kitp']];
  function drawOne(rnd) { let x = rnd() * 100;
    for (const [p, it] of TABLE) { x -= p; if (x > 0) continue;
      if (it === 'U') return { k: 'hx_' + pickUltra(rnd), n: 1, rar: 'Ultra' };
      if (it === 'E') { const a = ELITES(); return { k: 'hx_' + a[Math.floor(rnd() * a.length)], n: 1 + (rnd() < .5 ? 1 : 0), rar: 'Elite' }; }
      if (it === 'P') { const a = PROS(); return { k: 'hx_' + a[Math.floor(rnd() * a.length)], n: 2, rar: 'Pro' }; }
      if (GENR[it]) return { k: it, n: it === 'hexP' ? 2 : 1, rar: GENR[it] };
      if (it === 'cxp' || it === 'sbk') { const z = rnd(), m = z < .6 ? 1 : z < .9 ? 2 : 5; if (it === 'cxp') return m >= 5 ? { k: 'xpc2', n: 2, rar: 'Elite' } : { k: 'xpc1', n: 3 * m, rar: 'Pro' };   // 1.28
        return { k: it, n: amt(it, m), rar: m >= 5 ? 'Elite' : 'Pro' }; }
      return { k: 'kitp', n: 20, rar: 'Pro' }; }
    return { k: 'xpc1', n: 3, rar: 'Pro' }; }
  C.recruit = n => { const Hh = H(), free = n === 1 && Hh.free !== today(), cost = free ? 0 : n;
    if (num('rtk') < cost) return 'tickets'; if (cost) inv().rtk -= cost; if (free) Hh.free = today();
    const rnd = C.rng((C.now() ^ hash(car().id) ^ (Hh.draws * 7919)) & 0x7fffffff), out = [];
    for (let i = 0; i < n; i++) { Hh.draws++; Hh.bar++; let it = drawOne(rnd);
      const goal = Hh.chief ? 100 : 50;
      if (Hh.bar >= goal) { Hh.bar = 0; const k = Hh.chief ? pickUltra(rnd) : 'grant', have = num('hx_' + k), own = ownC(k);
        it = { k: 'hx_' + k, n: own ? 10 : Math.max(1, 10 - have), rar: 'Ultra', bar: true }; Hh.chief = 1; }
      out.push(it); }
    if (n >= 10 && !out.some(x => x.rar === 'Ultra' || x.rar === 'Elite')) { const a = ELITES(); out[n - 1] = { k: 'hx_' + a[Math.floor(rnd() * a.length)], n: 1, rar: 'Elite' }; }   // Draw 10x: an Elite item or better
    const r = {}; out.forEach(x => r[x.k] = (r[x.k] || 0) + x.n); const before = new Set(st().list.map(c => c.rc)); C.giveReward(r);
    const joined = st().list.filter(c => !before.has(c.rc)).map(c => c.rc);
    if (C.fwEvent) try { C.fwEvent('recruit'); } catch (e) { } C.save(); return { items: out, joined }; };
  // release packs (spec §7.3): Titan first ($4.99); from day 8 two Ultras a week, $4.99 (the coach) / $19.99 (the coach + 2 stars)
  SCHED.filter(x => x[1]).forEach(([k]) => { const r = BY[k];
    C.PACKS['cb_' + k] = { name: `Coach ${r.sur} "${r.nick}"`, icon: '🧢', price: '$4.99', r: { ['hx_' + k]: 10, gold: 500 }, coach: k };
    C.PACKS['cs_' + k] = { name: `Coach ${r.sur} "${r.nick}" + 2 stars`, icon: '🧢', price: '$19.99', r: { ['hx_' + k]: 100, gold: 2000, xpc3: 60, sbk: 30000 }, coach: k }; });
  const oBuy = C.buyPack; C.buyPack = id => { const P = C.PACKS[id]; if (P && P.coach) { if (/^cs_/.test(id)) { if (C.csGot132(P.coach)) return 'owned'; (H().cs132 = H().cs132 || {})[P.coach] = 1; } H().buys[P.coach] = 1; C.giveReward(P.r); if (C.mail) C.mail('purchases', '🧾', `Purchase: ${P.name} ${P.price}`, 'Everything is in your Inventory.<br><small>Test store: nothing was charged.</small>', null); C.save(); return true; } return oBuy(id); };

  // ================= rewards (COACH_ECONOMY §4): HQ tasks, named Hexes, the daily login gift =================
  for (const n in CO.hq) { const t = C.MAIN.find(x => x[0] === 'hq' + n); if (!t) continue; const nm = CO.named[n]; t[4] = Object.assign({}, t[4], C.hqTask28(+n, CO.hq[n]), nm ? Object.fromEntries(nm.map(k => ['hx_' + k, 10])) : {}); }
  { const t = C.MAIN.find(x => x[0] === 'coach'); if (t) { t[2] = 'Hire a coach'; t[3] = () => (car().h121 && car().h121.draws) >= 1; t[4] = { cash: 2000, rtk: 5 }; t[5] = 'recruit121'; t[6] = ''; } }
  const syncGift = () => { const G = C.GIFT; if (!G || !car()) return; ['cxp', 'sbk', 'rtk', 'hexU', 'hexE', 'hexP', 'xpc1', 'xpc2', 'xpc3'].forEach(k => delete G[k]); Object.assign(G, conv(C.gift28(near(CO.daily, hq())))); };
  const oCG = C.claimGift; if (oCG) C.claimGift = () => { syncGift(); return oCG(); };
  const oDC = C.dailyClaim; if (oDC) C.dailyClaim = i => { syncGift(); return oDC(i); };

  // ================= screens =================
  const SKN = c => R_(c).sk;   // [move, team boost, special, 'Awareness'] (Icon Sheet v10)
  const ICO = (n, s) => (C.SKICON[n] || '').replace('<svg ', `<svg width="${s}" height="${s}" `);
  const BALLS = (c, s = 15) => { const t = c.ht || 0; return `<span class="balls121">${[0, 1, 2, 3, 4].map(i => (C.BALLSVG[Math.max(0, Math.min(5, t - i * 5))] || '').replace('<svg ', `<svg width="${s}" height="${s}" `)).join('')}</span>`; };
  const BADGE = (k, s = 22) => `<span class="bdg121" style="width:${s}px;height:${s}px">${C.COBADGE[k] || ''}</span>`;
  const rarWord = r => `<span class="rw121 ${RL[r.rar]}">${r.rar}</span>`;
  const top = () => '';   // 1.22 (QA-406): the page itself shows the top bar (ui.js)
  const XPI = s => `<span class="xpi121" style="width:${s}px;height:${s}px">${C.kTile('green', C.kArt.xp, '', null)}</span>`;
  const BKI = s => `<span class="xpi121" style="width:${s}px;height:${s}px">${C.kTile('purple', C.kArt.book, '', null)}</span>`;
  const TKI = s => `<span class="xpi121" style="width:${s}px;height:${s}px">${itemTile('rtk', null)}</span>`;
  const costBtn = (cost, btn) => `<div class="cb121"><div class="cost121">${cost}</div>${btn}</div>`;
  const have = (h, n) => `<b class="${h >= n ? 'ok' : 'short'}">${fmt(h)}</b> / ${fmt(n)}`;

  // ---------- the Coaches list (the Staff screen) ----------
  const sorted = () => R.map((r, i) => ({ r, c: ownC(r.k), i })).sort((p, q) => !!q.c - !!p.c || (p.c ? (q.c.nw || 0) - (p.c.nw || 0) || C.coachPower(q.c) - C.coachPower(p.c) : ORDER[p.r.rar] - ORDER[q.r.rar]) || p.i - q.i);   // QA-400: by power alone, "New" first, coaches you don't have last
  const card = ({ r, c }) => { const h = num('hx_' + r.k);
    return `<button class="cc121 ${RL[r.rar]}${c ? '' : ' no'}" data-act="${c ? 'coach' : 'cgone'}" data-v="${c ? c.id : r.k}" aria-label="Coach ${esc(r.sur)}"><span class="im"><img src="${img(r.k, 'p')}" alt="" loading="lazy"></span>
      <span class="cl">${BADGE('c_' + r.cls, 19)}</span>${c && c.nw ? '<span class="nw122">New</span>' : c && C.staffOf && C.staffOf(c.id) ? `<span class="stm123">${C.staffOf(c.id)}</span>` : ''}
      <span class="bd"><span class="lr">${BADGE('s_' + r.style, 20)}<b>${c ? 'Lv.' + c.level : h + '/10'}</b>${c && canTier(c) ? '<i class="dot122"></i>' : ''}</span><span class="cst">${BALLS(c || { ht: 0 }, 14)}</span></span></button>`; };
  let filt = 'All';   // QA-408
  A.cfilt = v => { filt = v; C.ui.refresh(); };
  C.tabs122 = (list, cur, act, cls = '') => `<div class="tabs122 ${cls}">${list.map(([k, n, d]) => `<button class="${k === cur ? 'on' : ''}" data-act="${act}" data-v="${k}">${n}${d ? `<em>${d}</em>` : ''}</button>`).join('')}</div>`;   // QA-377: one tab style
  const duty = () => { const S = st(), on = C.onStaff();
    return `<div class="duty121">${C.STAFFSLOTS.map((s, i) => { const c = on[i]; if (c) return `<button class="ds" data-act="coach" data-v="${c.id}" style="--rc:${RCOL[R_(c).rar]}"><img src="${img(c.rc, 'p')}" alt=""></button>`;
      return C.staffSlotOpen(s.id) ? `<button class="ds free" data-act="staffabc" data-v="A"><span>＋</span></button>` : `<button class="ds lock" data-act="sslotinfo" data-v="${s.id}"><span>🔒</span></button>`; }).join('')}</div>`; };
  const itemsRow = () => `<div class="inv121">${['cxp', 'sbk', 'rtk', 'hexU', 'hexE', 'hexP'].map(k => `<span data-act="itemdet" data-v="${k}|${num(k)}">${itemTile(k, null)}<b>${fmt(num(k))}</b></span>`).join('')}</div>`;
  const pw3 = () => `<div class="pw3">${['A', 'B', 'C'].map(l => `<button data-act="staffabc" data-v="${l}" aria-label="Staff ${l}"><i>${l}</i>⚡ ${C.squadPower(l).toLocaleString()}</button>`).join('')}</div>`;
  // 1.23 (QA-413 to QA-420, STAFF_ABC_MOCKUP_v2 approved): your items on top, the power of Staff A, B and C (tap one to open it), then the Style tabs
  const listBody = () => `<div class="top3">${itemsRow()}${pw3()}</div>${C.tabs122(['All', 'Press', 'Possession', 'Counter'].map(x => [x, x]), filt, 'cfilt', 'dk')}<div class="list121"><div class="grid121">${sorted().filter(x => filt === 'All' || x.r.style === filt || x.r.style === 'Any').map(card).join('')}</div>
      <p class="note">Collect 10 Hexes of a coach to hire them.${filt === 'All' ? '' : ' Goalkeeper coaches fit every Style.'}</p></div>`;
  const listFoot = () => `<button class="btn pri rec121" data-act="recruit121">Hire Coaches${H().free !== today() ? '<i class="dot121"></i>' : ''}</button>`;
  // QA-391: one Staff page, with the back arrow; every link opens it
  C.openStaffPop = () => { C.ui.asPopup = false; filt = 'All'; C.ui.open('Coaches', listBody, { foot: listFoot }); };
  C.openCoachGallery = C.openStaffPop; C.staffHTML = () => `<div class="view scrolly staff121">${listBody()}</div>`;
  A.cgal = () => C.openCoachGallery();

  // ---------- a coach you don't have ----------
  C.openCoachOne = k => { const r = BY[k]; if (!r) return; const c = ownC(k); if (c) return C.openCoach(c.id);
    C.ui.open('Coach ' + r.sur, () => { const h = num('hx_' + k), s = SCHED.find(x => x[0] === k), d = cday();
      const how = r.rar !== 'Ultra' ? 'Hexes come from Hire Coaches and events.' + (n => n ? ` You also get 10 when the Coaches\' Office reaches Lv ${n}.` : '')(Object.keys(CO.named).find(n => CO.named[n].includes(k) && hq() < +n)) : k === 'grant' ? 'Can be hired from day 1, guaranteed by your 50th hire.' : k === 'navarro' ? 'Bought only (the first buy, $4.99). After that its Hexes can come from Hire Coaches.'
        : d >= s[2] ? 'On Hire Coaches now (the newest Ultras share half the Ultra chance).' : d >= s[1] ? `On sale now; on Hire Coaches in ${s[2] - d} days.` : `On sale on day ${s[1]}, on Hire Coaches from day ${s[2]}.`;
      return `<div class="one121 ${RL[r.rar]}"><img src="${img(k, 'f')}" alt="">${rarWord(r)}</div>
        <div class="card"><b class="nm121">Coach ${esc(r.sur)}</b><div class="tag121">${esc(r.tag)}</div>
          <div class="srow"><span>Style · Type</span><b>${BADGE('s_' + r.style, 18)} ${r.style === 'Any' ? 'Any Style' : r.style} · ${BADGE('c_' + r.cls, 18)} ${r.cls}</b></div>
          <div class="srow"><span>Special (4★)</span><b>${esc(r.sk[2])}</b></div><p class="note" style="margin:2px 0 8px">${esc(C.SKINFO[r.sk[2]] || r.desc)}</p>
          <div class="srow"><span>${C.ownHexSVG(k, 26)} Coach ${esc(r.sur)} Hexes</span><b>${have(h, 10)}</b></div><div class="hbar"><i style="width:${Math.min(100, h * 10)}%;background:var(--school2)"></i></div>
          <p class="note" style="margin:8px 0 0">10 Hexes hire this coach. ${how}</p></div>
        ${r.rar === 'Ultra' && s && s[1] && d >= s[1] ? `<div class="packs121">${ownC(k) ? '' : packBtn('cb_' + k)}${C.csGot132(k) ? '' : packBtn('cs_' + k)}</div>` : ''}`; }); };
  A.cgone = v => C.openCoachOne(v);
  const packBtn = id => { const P = C.PACKS[id]; return `<button class="pk121" data-act="buypack" data-v="${id}"><b>${esc(P.name)}</b><small>${C.rwText(P.r)}</small><em>${P.price}</em></button>`; };

  // ---------- the coach page: Level, Skills, Tier (mockup v8) ----------
  const view = { id: null, tab: 0, sk: 0 };
  const ownedSorted = () => sorted().filter(x => x.c).map(x => x.c.id);
  const topBlock = c => { const r = R_(c);
    return `<div class="top121"><div class="pc121 ${RL[r.rar]}"><img src="${img(r.k, 'p')}" alt=""></div><div class="ti121"><div class="r1">${rarWord(r)}<span class="bd2">${BADGE('s_' + r.style, 28)}${BADGE('c_' + r.cls, 28)}</span></div>
      <div class="tag121">${esc(r.tag)}</div><div class="nm121">Coach ${esc(r.sur)}</div><div class="r3"><span class="pow121">⚡ ${C.coachPower(c).toLocaleString()}</span>${C.staffOf(c.id) ? `<span class="sqd121">Staff ${C.staffOf(c.id)}</span>` : ''}</div></div></div>`; };
  const levelTab = c => { const r = R_(c), at = C.coachAttrs(c), n = xpNext(c), L = cap(), nc = nextCap(), atCap = c.level >= L, on = st().on.includes(c.id);
    return `${topBlock(c)}<div class="mid121"><div class="rig121 kit25"></div><img class="kitim25" src="img/kit/${r.k}.webp" alt="Coach ${esc(r.sur)}'s training kit">
      ${C.gearSlots27(c)}
      <div class="lvarr121"><button data-act="cstep" data-v="-1">‹</button><span class="lv121">Lv ${c.level}</span><button data-act="cstep" data-v="1">›</button></div></div>
      <div class="stats121">${ATTR.map((k, i) => `<div><small>${k}</small>${at[i].toLocaleString()}</div>`).join('')}</div>
      <div class="act121">${atCap ? costBtn('&nbsp;', `<button class="btn cap131 big121" data-act="cap131">Upgrade</button>`)
        : costBtn(`${XPI(22)} ${have(num('cxp'), n)}`, `<button class="btn ${num('cxp') >= n ? 'pri' : 'sec2'} big121" data-act="cup" data-v="${c.id}">Upgrade</button>`)}</div>`; };
  A.cap131 = () => { const nc = nextCap(); C.toast(`Level cap ${cap()}.${nc ? ` Coaches' Office Lv ${nc[0]} raises it to ${nc[1]}` : ''}`); };   // 1.31 (item 58)
  const skillState = (c, i) => { const st_ = starsOf(c); if (i === 2) return st_ >= 4 ? { lv: 1, max: 1, open: 1 } : { lv: 0, max: 1, open: 0 };
    if (i === 3) { const p = awPct(R_(c), st_); return { lv: p, open: p > 0, max: p }; } const L = c['s' + (i + 1)] || 1; return { lv: L, max: skCap(c), open: 1 }; };
  const skillsTab = c => { const r = R_(c), names = SKN(c), sel = view.sk, pos = ['left:2px;top:6px', 'right:2px;top:6px', 'left:2px;top:128px', 'right:2px;top:128px'];
    const s = skillState(c, sel), nm = names[sel], kind = ['Move', 'Team boost', 'Special', 'Awareness'][sel];
    const desc = sel === 3 ? `+${s.lv}% to your coaches' Attack, Defense and Composure. Rises with stars: ${r.rar} ${[2, 3, 4, 5].map(x => awPct(r, x) + '%').join(' / ')} at 2–5★.` : (C.SKINFO[nm] || r.desc);
    let act = '';
    if (sel < 2) { const n = medNext(c, s.lv); act = s.lv >= 30 ? costBtn('<span class="mu">Max level</span>', '<button class="btn sec2" disabled>Upgrade</button>')
      : s.lv >= s.max ? costBtn(`<span class="short">${starsOf(c) < 2 ? '2' : starsOf(c) + 1} stars needed to go past Lv ${s.lv}</span>`, '<button class="btn sec2" disabled>Upgrade</button>')
      : costBtn(`${BKI(22)} ${have(num('sbk'), n)}`, `<button class="btn ${num('sbk') >= n ? 'pri' : 'sec2'} big121" data-act="cskill" data-v="${c.id}|${sel + 1}">Upgrade</button>`); }
    else act = costBtn(`<span class="mu">${sel === 2 ? (s.open ? 'Unlocked at 4★ (its only level)' : 'Unlocks at 4★') : 'Always at its max; rises with stars'}</span>`, '');
    return `<div class="hd121"><div class="tag121">${esc(r.tag)}</div><div class="nm121">Coach ${esc(r.sur)}</div></div>
      <div class="full121 sk"><img src="${img(r.k, 'f')}" alt="">${names.map((n, i) => { const z = skillState(c, i);
        return `<button class="sk121 ${i === sel ? 'sel' : ''} ${z.open ? '' : 'off'}" style="${pos[i]}" data-act="cskl" data-v="${i}">${ICO(n, 56)}<span>${i === 3 ? z.lv + '%' : i === 2 ? (z.open ? 'Lv 1' : '4★') : 'Lv ' + z.lv}</span></button>`; }).join('')}
        <span class="pow121 c">⚡ ${C.coachPower(c).toLocaleString()}</span></div>
      <div class="panel121 onart"><div class="ph">${esc(nm)} <span class="mu">${sel === 3 ? s.lv + '%' : sel === 2 ? (s.open ? 'Lv 1 / 1' : 'locked') : `Lv ${s.lv} / ${s.max}`}</span></div>
        <div class="pb"><span class="kind121 ${r.cls}">${kind}${sel < 3 ? ' · ' + r.cls : ''}</span><div class="dsc">${esc(desc)}</div>${sel === 0 ? C.moveInfo(c, nm) : ''}</div></div>
      <div class="act121">${act}</div>`; };
  const tierTab = c => { const r = R_(c), t = c.ht || 0, need = tierCost(c), now = C.coachAttrs(c), ga = C.gearAttrs27(c), nx = t < 25 ? attrsAt(r, c.level, t + 1, (c.s1 || 1) + (c.s2 || 1)).map((v, i) => v + ga[i]) : now, gk = GEN[r.rar], ok = 'hx_' + r.k;
    return `<div class="hd121"><div class="tag121">${esc(r.tag)}</div><div class="nm121">Coach ${esc(r.sur)}</div></div>
      <div class="full121 tr"><span class="nick121">${esc(r.nick)}</span><img src="${img(r.k, 'p')}" alt=""><span class="pow121 r">⚡ ${C.coachPower(c).toLocaleString()}</span></div>
      <div class="panel121 onart"><div class="bl">${BALLS(c, 40)}</div><div class="tl">${starsOf(c)} star${starsOf(c) === 1 ? '' : 's'}${t < 25 ? ` · ${tierIn(c)} of 5` : ' · complete'}</div>
        ${ATTR.map((k, i) => `<div class="row121"><span>${k}</span><span>${now[i].toLocaleString()}${t < 25 ? `<i>▶</i><b>${nx[i].toLocaleString()}</b>` : ''}</span></div>`).join('')}</div>
      <div class="act121 two">${t >= 25 ? costBtn('<span class="mu">Five stars: complete</span>', '') : (p => costBtn(`${p.gen ? `<span class="hc122">${C.genHexSVG(r.rar, 26)} ${have(num(gk), p.gen)}</span>` : ''}${p.own ? `<span class="hc122">${C.ownHexSVG(r.k, 26)} ${have(num(ok), p.own)}</span>` : ''}`, `<button class="btn blu122" data-act="ctier" data-v="${c.id}|gen">Promote</button>`))(tierPay(c, 'gen'))
        + costBtn(`${C.ownHexSVG(r.k, 26)} ${have(num(ok), need)}`, `<button class="btn grn122" data-act="ctier" data-v="${c.id}|own">Promote</button>`)}</div>`; };
  const coachFoot = () => `<div class="tabs121">${['Level', 'Skills', 'Tier'].map((t, i) => `<button class="${i === view.tab ? 'on' : ''}" data-act="ctab" data-v="${i}">${t}</button>`).join('')}</div>`;
  C.openCoach = id => { const c = C.coach(id); if (!c) return C.openCoachOne(String(id).replace(/^h/, ''));
    view.id = id; view.sk = 0; view.tab = 0; if (c.nw) { delete c.nw; C.save(); } C.ui.open('Coach', () => { const x = C.coach(view.id); if (!x) return '<p class="note">Gone.</p>'; return `${top()}<div class="cp121">${[levelTab, skillsTab, tierTab][view.tab](x)}</div>`; }, { foot: coachFoot }); };
  A.coach = v => C.openCoach(v);
  A.ctab = v => { view.tab = +v; C.ui.refresh(); };
  A.cskl = v => { view.sk = +v; C.ui.refresh(); };
  A.cstep = v => { const ids = ownedSorted(), i = ids.indexOf(view.id); if (ids.length < 2) return; view.id = ids[(i + +v + ids.length) % ids.length]; view.sk = 0; { const x = C.coach(view.id); if (x && x.nw) { delete x.nw; C.save(); } } C.ui.refresh(); };
  A.cup = v => { const r = C.coachUp(v); if (r === 'xp') return C.openMissing('cxp', v); else if (r === 'cap') C.toast('At the level cap'); C.ui.refresh(); };
  A.cskill = v => { const [id, s] = v.split('|'), r = C.coachSkill(id, +s); if (r === 'books') C.toast('Not enough skill books'); else if (r === 'cap') C.toast('More stars needed'); C.ui.refresh(); };
  A.ctier = v => { const [id, k] = v.split('|'), r = C.coachTier(id, k); if (r === 'hex') { const c = C.coach(id), x = R_(c), p = tierPay(c, k), h = num('hx_' + x.k); return C.notAvail122(`Promoting Coach ${esc(x.sur)} needs <b>${tierCost(c)} Hexes</b>. You have <b>${h}</b> of ${esc(x.sur)}'s${k === 'gen' ? ` and <b>${num(GEN[x.rar])}</b> ${x.rar} Hexes` : ''}.`, 'hex'); } else if (r === 'star') C.toast('⭐ New star!'); C.ui.refresh(); C.render(); };
  A.cassign = v => { const r = C.assign(v); if (r === 'full') C.toast('Staff A is full. Take a coach off first'); C.ui.refresh(); C.render(); };

  // ---------- Recruit Coaches (1.22, QA-387: COACH_RECRUIT_MOCKUP_v1, approved) ----------
  let last = null;
  const newest = () => { const d = cday(), pool = inDrop(); return SCHED.filter(x => pool.includes(x[0]) && x[0] !== 'navarro').sort((a, b) => b[2] - a[2]).slice(0, 2).map(x => BY[x[0]]); };
  const toMid = () => C.dur((new Date().setHours(24, 0, 0, 0) - Date.now()) / 1000);
  const guar = () => { const Hh = H(), g = Hh.chief ? 100 : 50, n = g - Hh.bar; return `<div class="gu122"><div><b>${Hh.chief ? 'Free Ultra coach' : 'Coach Grant'} in ${n} hire${n === 1 ? '' : 's'}</b><span>${Hh.bar} / ${g}</span></div><div class="br122"><i style="width:${Hh.bar / g * 100}%"></i></div></div>`; };
  const two = () => { const t = num('rtk'), free = H().free !== today();
    return `<div class="two122"><div><div class="c ${free ? 'f' : t < 1 ? 'no' : ''}">${free ? 'Free today' : TKI(24) + ' 1'}</div><button class="btn blu122 ${!free && t < 1 ? 'short25' : ''}" data-act="rdraw" data-v="1">Hire ×1</button><small>${free ? 'Then 1 ticket each' : 'Free again in ' + toMid()}</small></div>
      <div><div class="c ${t < 10 ? 'no' : ''}">${TKI(24)} 10</div><button class="btn grn122 ${t < 10 ? 'short25' : ''}" data-act="rdraw" data-v="10">Hire ×10</button><small>1 Elite item or better</small></div></div>`; };
  const recBody = () => { const U = newest(); return `<div class="rec122"><div class="stage122${U.length === 1 ? ' one' : ''}">${U.map((r, i) => `<img class="${i ? 'r' : 'l'}" src="${img(r.k, 'f')}" alt="Coach ${esc(r.sur)}">`).join('')}
      <div class="new122"><small>Newest Ultra${U.length > 1 ? 's' : ''} to hire</small>${U.map(r => esc(r.sur)).join(' and ')}</div><button class="rates122" data-act="rrates">Rates</button><div class="how122">10 Hexes of the same coach: they join your staff</div></div>${guar()}${two()}</div>`; };
  const tkHead = () => `<button class="tk122" data-act="rtickets">${TKI(27)} ${num('rtk')} <small>ticket${num('rtk') === 1 ? '' : 's'}</small><i>+</i></button>`;
  C.openRecruit121 = () => C.ui.open('Hire Coaches', recBody, { head: tkHead });
  A.recruit121 = () => C.openRecruit121();
  const what = x => /^hx_/.test(x.k) ? `${esc(BY[x.k.slice(3)].sur)}’s Hex${x.n > 1 ? 'es' : ''}` : /^xpc/.test(x.k) ? nameOf(x.k).replace('Coach ', '') : x.k === 'cxp' ? 'Coach XP' : x.k === 'sbk' ? 'Skill books' : /^kitp/.test(x.k) ? 'Kit parts' : `${GENR[x.k]} Hex${x.n > 1 ? 'es' : ''}`;
  const pic = x => /^hx_/.test(x.k) ? `<img src="${img(x.k.slice(3), 'p')}" alt="">` : GENR[x.k] ? C.genHexSVG(GENR[x.k], 54) : `<span class="ti122">${itemTile(x.k, null)}</span>`;
  const gotBody = () => { const L = last, n = L.items.length, big = v => v >= 1000 ? fmt(v) : v; return `<div class="got122 got25"><p>${n} hire${n > 1 ? 's' : ''}</p>
      <div class="cards122 ${n === 1 ? 'one' : ''}">${L.items.map((x, i) => `<div class="cd122 ${RL[x.rar] || 'B'}" style="--d:${(i * .07).toFixed(2)}s"><div class="a">${pic(x)}${x.bar ? '<em class="gua25">Guaranteed</em>' : ''}</div><b>${x.k === 'cxp' || x.k === 'sbk' ? big(x.n) : '+' + x.n}</b><small>${what(x)}</small></div>`).join('')}</div>
      ${L.joined.map(k => `<div class="join122"><img src="${img(k, 'p')}" alt=""><div><small>New coach!</small><b>Coach ${esc(BY[k].sur)}</b><small>joins your staff</small></div><button class="btn blu122" data-act="gotview" data-v="${k}">View</button></div>`).join('')}
      <div class="after122">${guar()}</div></div>`; };
  A.nop = () => { };
  A.gotview = k => { const c = ownC(k); C.ui.back(); if (c) C.openCoach(c.id); };
  A.rdraw = v => { const n = +v, r = C.recruit(n); if (r === 'tickets') return C.notAvail122(`Hire ×${n} needs <b>${n} ticket${n > 1 ? 's' : ''}</b>. You have <b>${num('rtk')}</b>.`, 'rtk');
    last = r; if (C.ui.topTitle() === 'You got') C.ui.back(); C.ui.refresh(); C.ui.open('You got', gotBody, { head: tkHead, bot: () => `<div class="bot25">${two()}</div>` }); C.render(); };
  // "Not available": what's missing and where to get more (QA-398, QA-387)
  C.notAvail122 = (txt, kind, title = 'Not available') => { const ev = C.curEvent && C.curEvent().th.id === 'coaching', bw = C.boostOn && C.boostOn();
    const rows = kind === 'hex' ? [['Hire Coaches', 'Hexes of a coach, or of any coach of a rarity', 'recruit'], ev && ['Coaching Event', 'Event milestones', 'event'], bw && ['Boost Week', 'Ultra Hexes at each milestone', 'boost'], ['Daily gift', 'From Coaches\' Office Lv 10', 'gift']]
      : [['Daily gift', '1 ticket a day', 'gift'], ev && ['Coaching Event', 'Event milestones', 'event'], ['Main tasks', "5 at each Coaches' Office level", 'main'], ['Store', 'Ticket packs', 'store']];
    C.ui.open(title, () => `<div class="na122">${txt ? `<p>${txt}</p>` : ''}${rows.filter(Boolean).map(([n, d, go]) => `<div class="lr122"><span>${n}<small>${d}</small></span><button class="btn blu122" data-act="nago" data-v="${go}">Go</button></div>`).join('')}</div>`, { popup: true }); };
  A.rtickets = () => C.notAvail122('', 'rtk', 'Get tickets');
  A.nago = v => { C.ui.closeAll(); if (v === 'recruit') C.openRecruit121(); else if (v === 'event') C.openEvents('event'); else if (v === 'gift') C.openMissions('daily'); else if (v === 'main') C.openMissions('main'); else C.openStoreAt(v === 'boost' ? 'boost' : 'items'); };
  A.rrates = () => C.ui.open('Hiring rates', () => `<div class="na122">${[['Ultra coach’s Hex', 2], ['Elite coach’s Hexes', 8], ['Pro coach’s Hexes', 12], ['Ultra Hex, any Ultra', 1], ['Elite Hex, any Elite', 5], ['Pro Hexes, any Pro', 10], ['Coach XP', 40], ['Skill books', 15], ['Kit parts', 7]].map(([n, p]) => `<div class="lr122"><span>${n}</span><b>${p}%</b></div>`).join('')}
    <p>The newest Ultras get half of the Ultra chance. Hire ×10 always includes an Elite item or better. The first 50 hires give Coach Grant; after that, every 100 give 10 Hexes of one Ultra coach, enough to hire them. If you already have that coach, the Hexes go toward their stars. Ultras you can hire now: ${inDrop().map(k => esc(BY[k].sur)).join(', ')}.</p></div>`, { popup: true });
  // the Ultras on sale: the Store's Deals tab and each coach's own page
  C.coachDeals122 = () => { const L = onSale().slice().sort((a, b) => b[1] - a[1]).slice(0, 2); if (!L.length) return ''; const r2 = L.map(([k]) => BY[k]);
    const nh = p => C.bare28(C.PACKS[p].r) + C.vipTiles28(C.PACKS[p].price);   // 1.28: what's inside, in one row; the $4.99 coach leaves once you own them
    const row = r2.flatMap(r => [...(C.csGot132(r.k) ? [] : [['cs_', '+ 2 stars', ownC(r.k) ? 'Hexes for their next stars' : 'Joins your staff with 2 stars']]), ...(ownC(r.k) ? [] : [['cb_', '', 'Joins your staff']])].map(([p, t, d]) => `<div class="dl122"><img src="${img(r.k, 'p')}" alt="" data-act="cgone" data-v="${r.k}"><div><b>Coach ${esc(r.sur)} ${t}</b>${d}<span class="tl28">${nh(p + r.k)}</span></div>${C.pill(C.PACKS[p + r.k].price, 'buypack', p + r.k)}</div>`)).join(''); return row ? `<h3 class="jh">Ultra coaches</h3>${row}` : ''; };
  // 1.32 (item 5): each Ultra coach's $19.99 pack once, ever; a purchase made before 1.32 is found from its receipt
  C.csGot132 = k => { const h = H(); if (!h.cs132) { h.cs132 = {}; (C.meta().inbox || []).forEach(x => { const m = /^Purchase: (Coach .*) \+ 2 stars/.exec(x.title || x.t || ''); if (m) Object.keys(BY).forEach(q => { if (C.PACKS['cs_' + q] && C.PACKS['cs_' + q].name.startsWith(m[1])) h.cs132[q] = 1; }); }); } return !!h.cs132[k]; };

  // ---------- duty on Squad → Tactics (FEEDBACK 344) ----------
  const oOpen = C.ui.open; C.ui.open = (t, f, o) => { if (t === 'Tactics' && typeof f === 'function') { const g = f; f = (...a) => g(...a).replace(/^(<div class="tac2">(?:<div class="fit25">)?)/, `$1<div class="tacduty121"><b>Staff A</b>${duty()}<small>⚡ ${C.squadPower('A').toLocaleString()}</small></div>`); } return oOpen(t, f, o); };

  C.coachImg27 = c => img(R_(c).k, 'p');
  C.K121 = { card, BADGE, R_, myList, boost, shareOf, teamStyle, styleOfTeam, FULLP, sorted };   // for b123.js

  // ================= the Athletic Director: Whitfield, painted, in school colours (FEEDBACK 401-403) =================
  const adName = () => g0() === 'w' ? 'Linda Whitfield' : 'Larry Whitfield';
  const syncAD = () => { if (C.AD) C.AD.name = adName(); };
  const adCache = {};
  const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  function tintAD(g, c1, c2) { const key = g + c1 + c2; if (adCache[key]) return adCache[key] === 1 ? null : adCache[key]; adCache[key] = 1;
    Promise.all([loadImg(`img/ad/ad_${g}.webp`), loadImg(`img/ad/ad_${g}_suit.png`), loadImg(`img/ad/ad_${g}_trim.png`)]).then(([P, S, T]) => {
      const W = 192, cv = document.createElement('canvas'); cv.width = cv.height = W; const x = cv.getContext('2d');
      const px = im => { x.clearRect(0, 0, W, W); x.drawImage(im, 0, 0, W, W); return x.getImageData(0, 0, W, W); };
      const ms = px(S).data, mt = px(T).data, base = px(P), d = base.data, L = i => .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2];
      const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
      for (const [m, col, k] of [[ms, hex(c1), .95], [mt, hex(c2), 1.05]]) { const ls = []; for (let i = 0; i < d.length; i += 4) if (m[i] > 128) ls.push(L(i)); ls.sort((a, b) => a - b); const ref = ls[ls.length >> 1] || 60;
        for (let i = 0; i < d.length; i += 4) { const a = m[i] / 255; if (a < .02) continue; const sh = Math.pow(L(i) / ref, .85) * k, hi = Math.max(0, sh - 1.25) * 120;
          for (let j = 0; j < 3; j++) d[i + j] = d[i + j] * (1 - a) + Math.min(255, col[j] * sh + hi) * a; } }
      x.putImageData(base, 0, 0); adCache[key] = cv.toDataURL('image/webp', .9); if (C.render) setTimeout(() => { try { C.render(); C.ui.refresh(); } catch (e) { } }, 0); }).catch(() => { adCache[key] = `img/ad/ad_${g}.webp`; });
    return null; }
  C.adFace = () => { syncAD(); const col = C.college ? C.college() : { c1: '#1e3a8a', c2: '#f97316' }, g = g0(), src = tintAD(g, col.c1, col.c2) || `img/ad/ad_${g}.webp`;
    return `<img class="ad121" src="${src}" alt="${esc(adName())}">`; };

  // ================= open: migrate, keep names in line =================
  const oR = C.render; C.render = (...a) => { try { if (car()) { syncAD(); migrate(); migrate122(); syncGift(); } } catch (e) { console.error(e); } return oR(...a); };
  // test saves (TEST_1.21): staffs built for HQ 5, 15, 25 and 30, and a Recruit-ready save
  // a staff built like a spender at HQ L: mid = what the rewards afford (as the AI); low = one Ultra fewer, 85% of the level, 3 tiers fewer; high = one Ultra more, the level cap, 5 tiers more
  // TEST_1.23: one staff of each Style, 5 coaches each
  C.testThreeStaffs = () => { const S = st(), lv = Math.max(...S.list.map(c => c.level)), ht = Math.max(...S.list.map(c => c.ht || 0)), used = [], sq = {}, gk = R.filter(r => r.cls === 'Goalkeeper');
    R.forEach(r => { if (!S.list.some(c => c.rc === r.k)) S.list.push(mkCoach(r.k, { level: Math.max(1, lv - 10), ht: Math.max(0, ht - 3) })); });
    ['Press', 'Possession', 'Counter'].forEach((sy, i) => { const ks = ['Attack', 'Defense', 'Fitness', 'Mind'].map(t => R.find(r => r.cls === t && r.style === sy && !used.includes(r.k)) || R.find(r => r.cls === t && !used.includes(r.k)) || R.find(r => r.cls !== 'Goalkeeper' && !used.includes(r.k))); ks.forEach(r => used.push(r.k));
      const g = gk[i] || R.find(r => !used.includes(r.k)); used.push(g.k); sq['ABC'[i]] = [...ks, g].map(r => S.list.find(c => c.rc === r.k).id); });
    S.sq = sq; S.on = sq.A.slice(); C.save(); };
  C.testStaff121 = (L, prof = 'mid', o = {}) => { L = Math.max(1, Math.min(30, L)); const S = st(), M = CO.ai_mid, A = AFF[L], d = prof === 'high' ? 1 : prof === 'low' ? -1 : 0,
      golds = o.golds || Math.max(1, Math.round(interp(M.gold, L)) + d), tiers = o.tiers != null ? o.tiers : Math.max(0, Math.min(25, A.t + (d > 0 ? 5 : d < 0 ? -3 : 0))), stars = Math.floor(tiers / 5),
      lv = o.lv || Math.max(1, Math.min(cap(L), d > 0 ? cap(L) : d < 0 ? Math.round(A.lv * .85) : A.lv));
    const ks = ['grant', ...R.filter(r => r.rar === 'Ultra' && r.k !== 'grant' && r.k !== 'navarro').map(r => r.k)].slice(0, Math.max(1, golds)).filter(k => k !== 'larsen').concat(['silva', 'novak', 'quinn', 'kim', 'reyes', 'chen', 'hart']);
    S.list = [mkCoach('sullivan', { level: lv, ht: tiers })]; ks.slice(0, 8).forEach(k => S.list.push(mkCoach(k, { level: lv, ht: tiers, s1: Math.min(CO.skcap[stars], 10), s2: Math.min(CO.skcap[stars], 8) })));
    { const P = C.coachPower, pick = []; for (const t of ['Attack', 'Defense', 'Fitness', 'Mind', 'Goalkeeper']) { const b = S.list.filter(c => BY[c.rc].cls === t && !pick.includes(c)).sort((a, b) => P(b) - P(a))[0]; if (b) pick.push(b); }
      S.list.slice().sort((a, b) => P(b) - P(a)).forEach(c => { if (pick.length < C.staffSlots() && !pick.includes(c)) pick.push(c); }); S.on = pick.slice(0, C.staffSlots()).map(c => c.id); }
    const I = inv(); I.cxp = (I.cxp || 0) + (CO.xp[lv + 1] || 0) * 6; I.sbk = (I.sbk || 0) + 2000; I.rtk = (I.rtk || 0) + 30; I.hexU = (I.hexU || 0) + 40; I.hexE = (I.hexE || 0) + 40;
    H().mig = { at: C.now(), got: {} }; H().m122 = 1; H().chief = 1; C.save(); };
})(window.CFC);
