// SoccerU 1.31 (SCOPE_1.31): the 1.29 playtest. Part 1: rules (repeated Moves, takers for new matches, friendlies, research costs), packs and rewards.
(function (C) {
  const esc = C.esc, A = C.ACTS, full = n => Number(n || 0).toLocaleString('en-US'), hq = () => (C.car() && C.car().b.hq) || 1;

  // ================= matches begun in 1.30 finish under 1.30's rules (section 11) =================
  let old130 = false; C.old130 = () => old130;
  { const o = C.createMatch; C.createMatch = (a, b, seed, opts) => o(a, b, seed, old130 ? Object.assign({}, opts, { old130: true }) : opts); }
  { const o = C.kickOff; C.kickOff = (...a) => { const r = o(...a), L = C.car().live; if (L && !L.v131) { L.v131 = 1; C.save(); } return r; }; }
  ['mresume', 'mabandonok'].forEach(k => { const o = A[k]; A[k] = (...a) => { const L = C.matchLive(); old130 = !!(L && !L.v131); try { return o(...a); } finally { old130 = false; } }; });

  C.divName131 = t => 'Division ' + ['', 'I', 'II', 'III', 'IV', 'V'][t];
  // what a postseason match is for, in one line (QA-522, 526)
  C.stake131 = f => f.nat ? (f.natf ? 'Win and you are national champions.' : 'Win and you go through to the next round.') : f.po ? (f.pof ? 'Win and you are promoted.' : 'Win and you reach the promotion final.') : f.md === (C.sea().R || 14) + 2 ? 'Win and you are conference champions.' : 'Win and you reach the conference final.';

  // ================= item 60 (QA-513): Sports research tiers II and III cost twice the Coaching Points and Booster $ =================
  { const o = C.pbCost; C.pbCost = (key, to) => { const k = o(key, to); return C.ecoKey(key) || !/\.[12]$/.test(key) ? k : Object.assign({}, k, { cp: k.cp * 2, cash: k.cash * 2 }); }; }

  // ================= items 71 and 72: Research packs; bigger packs give more for each $ =================
  const more = (r, k) => Object.fromEntries(Object.entries(r).map(([a, n]) => [a, Math.round(n * k)])), WK = id => C.WEEKLY.find(w => w.id === id);
  [[C.BPACKS, 'bpk3', 1.1], [C.BPACKS, 'bpk4', 1.2], [C.CPACKS28, 'cpk3', 1.1], [C.CPACKS28, 'cpk4', 1.2]].forEach(([L, id, k]) => { const p = L.find(x => x[0] === id), r = more(p[4], k); p[4] = r; WK(id).r = r; });
  WK('kp3').r = more(WK('kp3').r, 1.1);
  // CP Crates of 100, 400, 1,100 and 2,400 hours; research speed-ups of 7.5, 30, 82.5 and 180 hours
  const RPK = C.RPACKS131 = [['rpk1', 'Research Pack', '$4.99', 1, { gold: 500, crp4: 4, crp2: 1, spr15: 10, spr60: 5 }, 'Pro'], ['rpk2', 'Pro Research Pack', '$19.99', 1, { gold: 2000, crp4: 16, crp3: 2, spr60: 12, spr180: 6 }, 'Pro'],
    ['rpk3', 'Elite Research Pack', '$49.99', 1, { gold: 5500, crp4: 45, crp3: 2, crp2: 1, spr15: 2, spr60: 10, spr180: 8, spr480: 6 }, 'Elite'], ['rpk4', 'Ultra Research Pack', '$99.99', 2, { gold: 12000, crp4: 100, spr60: 12, spr180: 16, spr480: 15 }, 'Ultra']];
  C.WEEKLY.push(...RPK.map(p => ({ id: p[0], icon: '🔬', name: p[1], r: p[4], price: p[2], lim: p[3], tag: p[5], rp131: 1 })));

  // ================= item 73: the Program Pass also holds coach items, about $30 of Coach packs over its 30 days =================
  { const o = C.ppDay; C.ppDay = d => Object.assign({}, o(d), { hexU: 6, xpc3: 4, sbk: 2000 }, d % 10 ? {} : { tokens: 1 }); }

  // ================= item 63 (QA-470): daily login Hexes, gold / purple / blue =================
  C.HEXAI = {};   // what opponents' coaches are built from: unchanged
  { const H = [[10, 2, 8, 12], [15, 2, 8, 10], [20, 4, 8, 0], [25, 8, 8, 0], [30, 12, 8, 0]];
    for (const L in C.CO.daily) { const h = H.filter(x => x[0] <= +L).pop(), d = C.CO.daily[L]; if (!h) continue; C.HEXAI[L] = d.hex || 0; delete d.hex; d.hexU = h[1]; d.hexE = h[2]; if (h[3]) d.hexP = h[3]; } }

  // ================= item 1 (QA-531): Pre-season friendlies chosen by match power =================
  // easier, easier, level, easier, harder: 20 and 28 below you, level, 12 below, 15 above. Fixed when the season is made
  C.FRI131 = [-20, -28, 0, -12, 15];
  C.setFriendlies131 = () => { const c = C.car(), S = c && c.sea; if (!S || S.fri131) return; S.fri131 = 1; const L = S.fx.filter(f => f.friendly && f.md < 1).sort((a, b) => a.md - b.md); if (!L.length || L.some(f => f.hs != null)) return;
    const me = C.simMP28(0), rate = q => Math.round(C.freeXI(q) - 1.4);
    L.forEach((f, k) => { const i = f.h === 0 ? f.a : f.h, t = S.teams[i], tg = me + (C.FRI131[k] || 0), mp = () => C.simMP28(i);
      if (c.tier < 5) { let b = 1; for (let q = 1; q <= 30; q++) { t.hq = q; t.rating = rate(q); if (mp() <= tg) b = q; } t.hq = b; t.rating = rate(b); }
      for (let n = 0; n < 4; n++) t.rating = Math.max(30, Math.min(97, t.rating + Math.round((tg - mp()) / 5))); }); C.save(); };
  // a season already under way keeps its fixtures; only seasons made in 1.31 get the new friendlies
  ['ensureSeason', 'startNextSeason'].forEach(k => { const o = C[k]; if (o) C[k] = (...a) => { const b = C.car() && C.car().sea, r = o(...a), s = C.car() && C.car().sea; try { if (s && s !== b && !s.fri131) C.setFriendlies131(); } catch (e) { console.error(e); } return r; }; });
  const news = () => { const c = C.car(), M = C.meta(); if (!c || !M || (M.seenSys || (M.seenSys = [])).includes('131')) return; M.seenSys.push('131'); if (!((c.b && c.b.hq > 1) || (c.season || 1) > 1)) return C.save();
    C.mail('system', '🆕', 'What’s new in 1.31', `<b>Match screens:</b> simpler pages before, during and after a match. Match power replaces team ratings.<br><b>Training:</b> line up two plans in every slot, three with VIP and four from VIP 6.<br><b>End of the season:</b> trophies, awards night, graduation day and a promotion invitation you can change until the new season starts. Conference champions always play in the National Championship.<br><b>Formations:</b> rebalanced, with a guide in Tactics.<br><b>Also new:</b> Research packs, a clearer Calendar, and Win streak in Missions.${c.live && !c.live.v131 ? '<br>The match you have in progress finishes under the old rules.' : ''}`, null); C.save(); };
  { const o = C.render; C.render = (...a) => { try { if (C.car() && C.meta) news(); } catch (e) { console.error(e); } return o(...a); }   /* 1.32.01 (QA-560): no career yet = no news */; }
})(window.CFC);
