// CLUB FC 1.23 (SCOPE_1.23): Staff A / B / C, Style match, and match power (30% players, 30% research, 40% coaches).
// The Coaches page, the Hire wording and the Style match steps themselves are in b121.js (marked 1.23).
(function (C) {
  const K = C.K121, A = C.ACTS, esc = C.esc, car = () => C.car(), st = () => C.staffState(), hq = () => (car() && car().b && car().b.hq) || 1;

  // ================= Staff A, B and C (scope B; STAFF_ABC_MOCKUP_v2) =================
  // A is the staff on duty (S.on); sq keeps the five places of each. A coach is only ever in one staff.
  const squads = () => { const S = st(), has = id => S.list.some(c => c.id === id); S.sq = S.sq || { A: [], B: [], C: [] };
    for (const l of 'ABC') { const a = S.sq[l] = (S.sq[l] || []).slice(0, 5); while (a.length < 5) a.push(null); }
    const a = S.sq.A; for (let i = 0; i < 5; i++) if (a[i] && !S.on.includes(a[i])) a[i] = null;
    S.on.forEach(id => { if (!a.includes(id)) { const i = a.indexOf(null); if (i >= 0) a[i] = id; } });
    for (const l of 'BC') for (let i = 0; i < 5; i++) { const id = S.sq[l][i]; if (id && (!has(id) || S.on.includes(id) || (l === 'C' && S.sq.B.includes(id)))) S.sq[l][i] = null; }
    return S.sq; };
  const places = () => C.dutyN();
  C.staffOf = id => { const q = squads(); return ['A', 'B', 'C'].find(l => q[l].includes(id)) || null; };
  C.staffList = l => squads()[l].map(id => id && C.coach(id)).filter(Boolean);
  const pctOf = l => C.STYLESTEP[C.styleMatch(C.staffList(l).map(c => K.R_(c).style))];
  C.squadPower = l => Math.round(C.staffList(l).reduce((s, c) => s + C.coachPower(c), 0) * (1 + pctOf(l) / 100));
  const syncA = () => { const S = st(); S.on = S.sq.A.filter(Boolean); };
  C.staffTake = id => { const q = squads(), l = C.staffOf(id); if (l) q[l][q[l].indexOf(id)] = null; syncA(); C.save(); return true; };
  C.staffAdd = (l, id) => { const q = squads(), i = q[l].slice(0, places()).indexOf(null); if (i < 0) return 'full'; const w = C.staffOf(id); if (w) q[w][q[w].indexOf(id)] = null; q[l][i] = id; syncA(); C.save(); return true; };
  C.assign = id => C.staffOf(id) === 'A' ? C.staffTake(id) : C.staffAdd('A', id);

  const V = { l: 'A', f: 'All', m: false };
  const B = s => `<span class="b">${C.COBADGE['s_' + s] || ''}</span>`;
  // the user's ball, 20 Dec 2026 (QA-423): five panels, one for each coach. Three on top are the first Style, two below are the rest: gold = the same Style, silver = a second Style; all five the same size
  const PANEL = ['M-8.1 2.3L-5.2 -6.6L-8.3 -8.9L-12.4 -6.8L-14.0 -1.8L-11.9 2.3Z', 'M-4.7 -7.0L4.7 -7.0L5.9 -10.6L2.6 -13.9L-2.6 -13.9L-5.9 -10.6Z', 'M5.2 -6.6L8.1 2.3L11.9 2.3L14.0 -1.8L12.4 -6.8L8.3 -8.9Z', 'M-0.3 8.4L-7.9 2.9L-11.0 5.1L-10.3 9.7L-6.1 12.8L-1.5 12.0Z', 'M7.9 2.9L0.3 8.4L1.5 12.0L6.1 12.8L10.3 9.7L11.0 5.1Z'];
  const badge = n => { const lit = [[0, 0, 0, 0, 0], [1, 1, 1, 0, 0], [1, 1, 1, 2, 2], [1, 1, 1, 1, 0], [1, 1, 1, 1, 1]][n], c = n ? ['#34508f', '#fbbf24', '#cbd5e1'] : ['#64748b'];
    return `<svg viewBox="0 0 50 56"><path d="M25 2 47 9V30C47 42 37 50 25 54 13 50 3 42 3 30V9Z" fill="${n > 0 ? '#1d4ed8' : '#475569'}" stroke="#e2e8f0" stroke-width="2.6"/><g transform="translate(25 26) scale(1.1)"><circle r="16.5" fill="${n > 0 ? '#0f1f4d' : '#1e293b'}" stroke="#0f172a" stroke-width="1.4"/>${PANEL.map((d, i) => `<path d="${d}" fill="${c[lit[i]]}" stroke="#0f172a" stroke-width="1" stroke-linejoin="round"/>`).join('')}</g></svg>`; };
  C.styleBadge123 = badge;
  const POS = [[18, 61], [50, 61], [82, 61], [34, 195], [66, 195]];
  const TICK = '<svg class="tk" viewBox="0 0 40 40"><path d="M6 21 16 31 35 9" fill="none" stroke="#0f172a" stroke-width="11"/><path d="M6 21 16 31 35 9" fill="none" stroke="#4ade80" stroke-width="7"/></svg>';
  // the coach card of the Coaches page, with this screen's tap and corner mark
  const cardOf = (c, mark, cls = '') => K.card({ r: K.R_(c), c: Object.assign({}, c, { nw: 0 }) }).replace(/data-act="[^"]*" data-v="[^"]*"/, `data-act="stfcoach" data-v="${c.id}"`).replace(/<span class="stm123">.*?<\/span>/, '').replace('class="cc121', `class="${cls}cc121`).replace(/<\/button>\s*$/, mark + '</button>');
  const panel = (ids, lv) => `<div class="mp" data-act="nop"><h4>Style match</h4><div class="tri"><span>${B('Press')}Press</span><i>beats</i><span>${B('Possession')}Possession</span><i>beats</i><span>${B('Counter')}Counter</span><i>beats</i><span>Press</span></div><p>A coach is 20% stronger against the Style they beat.</p>
    <div class="yl">${ids.map(id => id ? B(K.R_(C.coach(id)).style) : '<span class="x"></span>').join('')}</div>${[[1, '3 of the same Style'], [2, '3 of one Style and 2 of another'], [3, '4 of the same Style'], [4, '5 of the same Style']].map(([i, t]) => `<div class="rw ${i === lv ? 'on' : ''}">${badge(i)}<span>${t}</span><b>+${C.STYLESTEP[i]}%</b></div>`).join('')}<p style="margin:8px 0 0">Goalkeeper coaches match any Style.</p></div>`;
  const body = () => { const q = squads(), a = q[V.l], n = places(), lv = C.styleMatch(C.staffList(V.l).map(c => K.R_(c).style));
    return `<div id="stf"><div class="sg"><svg class="ln" viewBox="0 0 393 306" preserveAspectRatio="none" fill="none" stroke="#ffffff70" stroke-width="2.5"><path d="M14 64H379M14 64V306M379 64V306"/><path d="M96 64V150H297V64M146 64V98H247V64"/><path d="M160 150a37 26 0 0 0 73 0"/></svg>
      <button class="mi" data-act="stfm" aria-label="Style match">${badge(lv)}</button><div class="tp">⚡ ${C.squadPower(V.l).toLocaleString()}</div>
      ${a.map((id, i) => { const p = `style="left:${POS[i][0]}%;--t:${POS[i][1]}px"`; return id ? `<div class="sl r${i > 2 ? 2 : 1}" ${p}>${cardOf(C.coach(id), '')}</div>` : i >= n ? `<button class="sl e r${i > 2 ? 2 : 1}" ${p} data-act="sslotinfo" data-v="d5" aria-label="Locked place">🔒</button>` : `<button class="sl e r${i > 2 ? 2 : 1}" ${p} data-act="toast" data-v="Tap a coach below to add them" aria-label="Open place">+</button>`; }).join('')}</div>
      <div class="stbar"><p>${V.l === 'A' ? 'Coaches your team in every match' : 'Plays in the Arena. Coming soon'}</p>${['A', 'B', 'C'].map(l => `<button class="${l === V.l ? 'on' : ''}" data-act="stfl" data-v="${l}" aria-label="Staff ${l}">${l}</button>`).join('')}</div>
      <div class="ft">${C.tabs122(['All', 'Press', 'Possession', 'Counter'].map(x => [x, x]), V.f, 'stff', 'dk')}</div>
      <div class="gr"><div class="g5">${st().list.filter(c => V.f === 'All' || [V.f, 'Any'].includes(K.R_(c).style)).sort((x, y) => C.coachPower(y) - C.coachPower(x)).map(c => { const w = C.staffOf(c.id); return cardOf(c, w === V.l ? TICK : w ? `<span class="stm123">${w}</span>` : '', w === V.l ? 'in ' : ''); }).join('')}</div></div>${V.m ? panel(a, lv) : ''}</div>`; };
  const redraw = () => { const g = document.querySelector('#stf .gr'), y = g ? g.scrollTop : 0; C.ui.refresh(); const h = document.querySelector('#stf .gr'); if (h) h.scrollTop = y; };
  C.openStaffABC = (l = 'A') => { V.l = l; V.f = 'All'; V.m = false; C.ui.open('Staff', body); };
  A.staffabc = v => C.openStaffABC(v);
  A.stfm = () => { V.m = !V.m; redraw(); };
  A.stfl = v => { V.l = v; V.m = false; redraw(); };
  A.stff = v => { V.f = v; V.m = false; redraw(); };
  A.stfcoach = id => { V.m = false; const r = C.staffOf(id) === V.l ? C.staffTake(id) : C.staffAdd(V.l, id); redraw(); if (r === 'full') C.toast(`Staff ${V.l} is full. Take a coach off first`); C.render(); };
  document.addEventListener('click', e => { if (V.m && !e.target.closest('.mp,.mi') && e.target.closest('#stf')) { V.m = false; setTimeout(redraw, 0); } });

  // ================= match power (scope C1, FEEDBACK 421 / 512): 1,000 = 300 players + 300 research + 400 Staff A =================
  // Players: 5 for each rating point of the XI above 35 (300 at 95), so a rating point is worth what it always was in the engine.
  // Research: 2 for each level of the six team branches (150 levels). Staff A: coach power, Style match and Style edge; 400 for five fully built
  // coaches with both. 1.27: a full set of gear on all five is 83 of the 400.
  const BR = ['att', 'def', 'pos', 'set', 'mor', 'con'], MAXS = 1.2 * 1.2;
  // AI programs are the benchmark (FEEDBACK 515, 516): they have what an active free player has on the same day of a career, and never more than
  // your own Coaches' Office level allows. [day, staff boost points, share of the team research], measured in results/pvp_122.json ($0)
  const FREE = [[0,0.291,0.0],[1,0.827,0.004],[2,0.864,0.01],[3,0.882,0.014],[4,1.036,0.024],[6,1.182,0.042],[8,1.245,0.066],[10,1.327,0.09],[13,1.564,0.122],[16,1.655,0.156],[20,1.818,0.2],[25,1.973,0.254],[30,2.236,0.276],[37,2.464,0.296],[44,2.609,0.314],[52,2.655,0.332],[60,2.818,0.35],[75,3.264,0.382],[95,3.545,0.416],[123,3.927,0.454],[158,4.609,0.492],[200,4.809,0.53],[251,5.345,0.568],[325,5.473,0.612],[417,5.855,0.662],[480,8.164,0.662],[540,8.3,0.662]];
  // the XI a free player has at each Coaches' Office level (the test saves' squads)
  const XIF = [[1, 43], [5, 46], [10, 59], [15, 68], [20, 78], [25, 89], [30, 93]];
  const line = (T, x, k = 1) => { if (x <= T[0][0]) return T[0][k]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) { const a = T[i - 1], b = T[i]; return a[k] + (b[k] - a[k]) * (x - a[0]) / (b[0] - a[0]); } return T[T.length - 1][k]; };
  const FD = C.FREEDAY, DAY = 864e5;
  C.freeAt = d => ({ pts: line(FREE, d), res: line(FREE, d, 2) });
  C.dayMid = L => L >= 30 ? FD[30] + 30 : (FD[L] + FD[L + 1]) / 2;   // halfway through a level
  const lvlAt = d => { let L = 1; while (L < 30 && FD[L + 1] <= d) L++; return L; }, lvlF = d => { const L = lvlAt(d); return L >= 30 ? 30 : L + (d - FD[L]) / (FD[L + 1] - FD[L]); };
  // ---------- 1.28: each division has a fixed standard (SCOPE_1.28 s1). Nothing here looks at your squad, your level or the date ----------
  C.DIV28 = { 5: [1, 9], 4: [10, 14], 3: [15, 19], 2: [20, 24], 1: [25, 30] };
  const v28 = () => { const S = C.car() && C.car().sea; return !!(S && S.v28); }, fixed = () => v28() && C.car().tier < 5;   // a season begun before 1.28 finishes under its own rules
  const midL = t => (C.DIV28[t][0] + C.DIV28[t][1]) / 2, rateAt = L => Math.round(C.freeXI(L) - 1.4);
  // the Coaches' Office level behind a squad rating (friendlies, and the Favorites / Even / Underdogs tag, which only knows the rating)
  C.lvlOf28 = r => { const x = r + 1.4; for (let i = 1; i < XIF.length; i++) if (x <= XIF[i][1]) { const a = XIF[i - 1], b = XIF[i]; return Math.max(1, Math.min(30, Math.round(a[0] + (b[0] - a[0]) * (x - a[1]) / (b[1] - a[1])))); } return 30; };
  C.oppLv28 = t => !fixed() || !t || t.me ? undefined : t.hq || C.lvlOf28(t.rating);
  // the day AI programs are on: the career's own day, held at the end of your Coaches' Office level, and fixed while a match is in progress
  C.careerDay = () => { const c = C.car(); return c ? Math.max(0, (C.now() - (c.day0 || c.created || C.now())) / DAY) : 0; };
  C.aiDay = () => { const c = C.car(); if (c && c.live && c.live.ad != null) return c.live.ad; const L = hq(), d = Math.floor(C.careerDay() * 24) / 24; return c && c.tier === 5 && v28() ? Math.min(d, FD[Math.min(9, L) + 1] - .01) : L >= 30 ? d : Math.min(d, FD[L + 1]); };   // 1.28: Division V is HQ 1 to 9
  C.MP = { per: 5, mult: 2.5, cap: 55, below: 1.4 };   // FEEDBACK 516, 518 (below: your 11 highest-rated are about 1 point better than an XI you can field, so this is half a point below that XI): the gap counts 2.5 times; the limit keeps scores sane, as a 60-point gap gives 10-0
  // their coaches: the cards of that level, worth what a free player's staff is worth on that day
  // Division V is about players: up to HQ 5 the other programs' coaches and research hardly count, then they come in fully by HQ 10.
  // A new coach has one assistant and no research, so at full strength they decided nearly every early match
  // The calendar runs through HQ 2 to 8 on the first day, so early on their level is your own, never ahead of it
  const lvlE = d => hq() < 10 ? Math.min(lvlF(d), hq()) : lvlF(d);
  C.easeAt = L => Math.max(.05, Math.min(1, (L - 5) / 5));
  const oAI = C.aiStaff; C.aiStaff = (seed, L, fix) => { const d = L ? C.dayMid(Math.max(1, Math.min(30, L))) : C.aiDay(), list = oAI(seed, L ? lvlAt(d) : Math.floor(lvlE(d))), ease = C.easeAt(L || lvlE(d)), gear = 100 * (fix && L ? C.gearAt27(d) : C.freeGear27(d)), want = (C.freeAt(d).pts + K.shareOf(gear) * 5) * ease;   // 1.27: + the gear a free player has, this long after your Workshop opened
    list.forEach(x => { x.P += gear; }); const raw2 = list.reduce((s, x) => s + K.shareOf(x.P), 0);
    Object.defineProperty(list, 'f', { value: raw2 ? want / raw2 : 1, enumerable: false }); Object.defineProperty(list, 'ease', { value: ease, enumerable: false }); return list; };
  // their squads: level with yours, up to the squad a free player has by that day, never below the division's own standard (MP.below)
  const bestXI = () => { const c = C.car(), r = ((c && c.squad) || []).map(p => p.rating).sort((a, b) => b - a).slice(0, 11); return r.length ? r.reduce((a, b) => a + b, 0) / r.length : 42; };
  C.oppBase = (tier, d = C.aiDay()) => (tier || 5) < 5 && (v28() || tier !== (C.car() || {}).tier) ? rateAt(midL(tier)) : Math.max(C.tierBase(tier || 5) - 1, Math.min(line(XIF, lvlE(d)), bestXI()) - C.MP.below);
  // generated players come out 3 to 4 points above the rating asked for (less near the top), so opponents were stronger than their card said: ask for less
  C.genAsk = x => line([[43.7, 40], [83.7, 80], [91, 88], [93.5, 93], [96, 96]], x) + Math.min(0, x - 43.7);
  C.freeXI = L => line(XIF, L);
  C.syncOpp = () => { const c = C.car(), S = c && c.sea; if (!S || C.noSync || c.live || S.end) return; const b = C.oppBase(c.tier); if (S.teams[0]) S.teams[0].rating = C.xiRating(c);   // your own strength, for simulated results
    if (S.v28) { const T = S.teams.filter((t, i) => i && !t.me && !t.guest).sort((x, y) => (C.collegeOffset(x.col) || 0) - (C.collegeOffset(y.col) || 0) || x.col - y.col), n = T.length, five = c.tier === 5, [lo, hi] = C.DIV28[c.tier], m = (lo + hi) / 2;
      // two weak (the bottom of the division), two strong (the top), the rest average. Division V keeps its protection, with the same shape around it
      T.forEach((t, k) => { const w = k < 2 ? -1 : k >= n - 2 ? 1 : 0; if (five) { delete t.hq; t.rating = Math.max(30, Math.round(b + 2 * w)); } else { t.hq = w < 0 ? lo : w > 0 ? hi : k & 1 ? Math.floor(m) : Math.ceil(m); t.rating = rateAt(t.hq); } });
      S.teams.forEach((t, i) => { if (!i || !t.guest || (!t.upper && !t.natc)) return; if (five) { t.rating = Math.max(30, Math.round(b + 2)); return; } t.hq = t.upper ? C.DIV28[c.tier - 1][0] : hi; t.rating = rateAt(t.hq); }); return; }
    // every conference averages the same strength, whichever colleges are in it: only the spread within it comes from the colleges
    const own = S.teams.filter((t, i) => i && !t.me && !t.guest).map(t => ({ t, o: C.collegeOffset(t.col) || 0 })).sort((x, y) => x.o - y.o || x.t.col - y.t.col), av = own.reduce((n, x) => n + x.o, 0) / (own.length || 1); let left = 0;
    own.forEach(x => { const v = b + (x.o - av) / C.MP.mult + left, r = Math.max(30, Math.min(97, Math.round(v))); left = Math.max(-1, Math.min(1, v - r)); x.t.rating = r; });
    S.teams.forEach((t, i) => { if (!i || t.me || !t.guest || (!t.upper && !t.natc)) return; const o = ((C.collegeOffset(t.col) || 0) - 1) / C.MP.mult + (t.natc ? 2 : t.upper ? 1 : 0); t.rating = Math.max(30, Math.min(97, Math.round(b + o))); }); };
  for (const k of ['simFriendlies', 'simRestOfSeason']) { const o = C[k]; if (o) C[k] = (...a) => { try { C.syncOpp(); } catch (e) { } return o(...a); }; }
  for (const k of ['ensureSeason', 'applyResult', 'startNextSeason']) { const o = C[k]; if (o) C[k] = (...a) => { const r = o(...a); try { C.syncOpp(); } catch (e) { console.error(e); } return r; }; }
  { const o = C.render; C.render = (...a) => { try { C.syncOpp(); } catch (e) { console.error(e); } return o(...a); }; }
  const levels = () => BR.reduce((s, b) => s + [0, 1, 2].reduce((t, i) => t + C.pbLv(b + '.' + i), 0), 0);
  const mpP = r => Math.max(0, Math.min(320, C.MP.per * (r - 35)));
  const mpC = pts => Math.min(400, 400 * pts / (C.CO.full_boost * MAXS));
  const mpR = L => { const d = L ? C.dayMid(Math.max(1, Math.min(30, L))) : C.aiDay(); return 300 * C.freeAt(d).res * C.easeAt(L || lvlE(d)); };
  const avg = T => { const x = (T.xi || []).filter(Boolean); return x.length ? x.reduce((a, p) => a + (p.rating || 50), 0) / x.length : 55; };
  const mk = (rating, res, pts) => { const p = mpP(rating), c = mpC(pts); return { players: p, research: res, coaches: c, total: p + res + c, rating }; };
  C.myResearchMP = () => Math.min(300, 2 * levels());
  C.teamMP = T => mk(avg(T), T.mine121 ? C.myResearchMP() : mpR(T.hq123), (T.st121 && T.st121.pts) || 0);
  // the gap as rating points. 1.28: it counts in full, however big it is
  C.mpGap = (a, b) => (a.total - b.total) / C.MP.per * C.MP.mult;
  // each player's own ratings still decide the duels; the whole team is lifted or lowered so the two sides stand the match power gap apart
  C.applyMP = (TA, TB) => { const L = C.car() && C.car().live, k = L && L.mp && L.mp[0] && L.mp[1] ? L.mp : null;   // a resumed match keeps the match power it started with, even if research finished in between
    const a = k ? k[0] : C.teamMP(TA), b = k ? k[1] : C.teamMP(TB), g = C.mpGap(a, b), mid = (a.rating + b.rating) / 2;
    [[TA, a, g / 2], [TB, b, -g / 2]].forEach(([T, m, d]) => { const w = T.bonus; if (T._mp) w.all = (w.all || 0) - T._mp;
      if (!T._tilt) { T._tilt = 1; const x = ['sho', 'def', 'pas'].reduce((s, k) => s + (w[k] || 0), 0) / 3; ['sho', 'def', 'pas'].forEach(k => w[k] = (w[k] || 0) - x); }   // research and coaches now count through match power; what's left is their lean (more attack or more defense)
      T._mp = mid * Math.exp(d / mid) / m.rating - 1; w.all = (w.all || 0) + T._mp; T.mp = m; }); };

  // ---------- Matchday: both teams' match power and what each part adds ----------
  const sides = f => { const S = C.sea && C.sea(); f = f || (C.myFixture && C.myFixture()); if (!f || !S) return null; const t = S.teams[f.h === 0 ? f.a : f.h]; if (!t) return null;
    const L = C.oppLv28(t), ai = C.aiStaff(t.seed || t.name, L, 1), mine = K.myList(), ts = K.teamStyle(ai), ms = K.teamStyle(mine);
    return { me: mk(C.xiRating(), C.myResearchMP(), K.boost(mine, ts).pts), them: mk(t.rating, mpR(L), K.boost(ai, ms).pts), t }; };
  C.matchMP = sides;
  // the whole match power of team i for results that aren't played (no Style edge)
  const sim28 = {}; C.simMP28 = i => { const t = C.sea().teams[i]; if (!i) return C.xiRating() * 5 - 175 + C.myResearchMP() + mpC(K.boost(K.myList()).pts); const L = C.oppLv28(t), k = `${t.seed}|${t.rating}|${L || Math.floor(lvlE(C.aiDay()) * 4)}`;
    return sim28[k] != null ? sim28[k] : (sim28[k] = mk(t.rating, mpR(L), K.boost(C.aiStaff(t.seed || t.name, L, 1)).pts).total); };
  let mid = null, midKey = '';
  const typical = L => { const k = L + '|' + hq() + '|' + (C.xiRating && C.xiRating()) + C.myResearchMP() + C.squadPower('A'); if (k !== midKey) { midKey = k; mid = { a: mk(0, mpR(L), K.boost(C.aiStaff('typical', L, 1)).pts), m: mk(0, C.myResearchMP(), K.boost(K.myList()).pts) }; } return mid; };
  C.divMP131 = t => { const five = t === 5, L = five ? 5 : midL(t); return Math.round(mk(rateAt(L), mpR(L), K.boost(C.aiStaff('typical', Math.round(L), 1)).pts).total); };   // 1.31: a division's average team
  // "Favorites / Even / Underdogs" counts everything, not only the two XIs
  C.rateCmp = them => { const me = C.xiRating(), t = typical(fixed() ? C.lvlOf28(them) : undefined), d = C.mpGap({ total: mpP(me) + t.m.total }, { total: mpP(them) + t.a.total }); return d >= 3 ? { w: 'Favorites', c: 'fav', me } : d <= -3 ? { w: 'Underdogs', c: 'dog', me } : { w: 'Even', c: 'even', me }; };
  const n0 = x => Math.round(x).toLocaleString();
  C.matchMPHTML = f => { const s = sides(f); if (!s) return ''; const col = C.college();
    const row = (l, k) => `<div class="mpr ${k}"><b class="${s.me[k] >= s.them[k] ? 'hi' : ''}">${n0(s.me[k])}</b><span>${l}</span><b class="${s.them[k] > s.me[k] ? 'hi' : ''}">${n0(s.them[k])}</b></div>`;
    return `<div class="scout mpc"><div class="mph"><span>${esc(col.abbr)}</span><b>Match power</b><span>${esc(s.t.abbr)}</span></div>${row('Total', 'total')}${row('Players', 'players')}${row('Research', 'research')}${row('Coaches', 'coaches')}</div>`; };
  // Your edge: shooting, defending and passing research now count in Match power, so only what isn't a number there is listed
  const oL = C.edgeLines; C.edgeLines = () => oL().filter(x => !/% (shooting|tackles|defending|pass success)/.test(x.t));
  const oE = C.edgeHTML; C.edgeHTML = () => C.matchMPHTML() + (oE ? oE() : '');

  // ================= Program Power (scope C2, FEEDBACK 512): 30% buildings, 30% research, 30% coaches, 10% players when everything is fully built =================
  // It shows what you've built and ranks programs (leaderboard, State Tournament seeding). It doesn't affect a match. Later levels add more, as they
  // take longer. Coaches keep the numbers on their cards: five fully built come to 48,000, which sets the size of the other parts.
  const PP = C.PP = { part: 48000, squad: 16000, bk: 4, rk: 1, sk: 6, wt: { hq: 300, stadium: 200 } };
  const grow = (x, k) => (Math.exp(k * Math.max(0, Math.min(1, x))) - 1) / (Math.exp(k) - 1);
  const bw = k => PP.wt[k] || 120; let bwT = 0, rwT = 0;
  C.buildPower = (k, l) => { bwT = bwT || Object.keys(C.BUILDINGS).reduce((s, x) => s + bw(x), 0); return !l ? 0 : Math.max(1, Math.round(PP.part * bw(k) / bwT * grow(l / C.topLevel(k), PP.bk))); };
  C.power = () => { const b = C.car().b; let p = 0; for (const k in b) if (C.BUILDINGS[k]) p += C.buildPower(k, b[k]); return p; };
  const pathN = B => B[3].reduce((s, n) => s + n[3], 0);
  C.pbPowerOf = (key, lv) => { const [b, t] = key.split('.'), B = C.PB.find(x => x[0] === b); if (!B || !B[3][+t] || !lv) return 0; rwT = rwT || C.PB.reduce((s, x) => s + pathN(x), 0);
    const N = pathN(B), d = B[3].slice(0, +t).reduce((s, n) => s + n[3], 0); return Math.round(PP.part * N / rwT * (grow((d + lv) / N, PP.rk) - grow(d / N, PP.rk))); };
  C.pbPower = () => Object.entries(C.car().pb || {}).reduce((s, [k, v]) => s + C.pbPowerOf(k, v), 0);
  C.playerPower = r => Math.round(PP.squad / 24 * Math.pow(Math.max(0, r) / 95, PP.sk));
  C.powerParts = () => { const c = C.car(), S = C.staffState();
    return [['campus', '🏗', 'Buildings', C.power()], ['research', '📋', 'Research', C.pbPower()], ['coach', '🧑‍🏫', 'Coaches', (S.list || []).reduce((s, x) => s + C.coachPower(x), 0)],
      ['squad', '👕', 'Players', c.squad.reduce((s, p) => s + C.playerPower(p.rating), 0)]]; };
  // what a program at Coaches' Office level L with this XI has, as a free player builds (the leaderboard and the tournament's other programs)
  C.typicalPower = (L, rat, d = C.dayMid(Math.max(1, Math.min(30, Math.round(L)))), fix) => { const f = C.freeAt(d), x = Math.max(1, L);
    return Math.round((PP.part * (.15 * grow(x / 30, PP.bk) + .85 * grow(x * .87 / 30, PP.bk)) + PP.part * grow(f.res, PP.rk) + PP.part * f.pts / C.CO.full_boost * 1.15 + 10000 * (fix ? C.gearAt27(d) : C.freeGear27(d)) + 24 * C.playerPower(rat - 2)) / 10) * 10; };
  C.rivalPower = rat => { if (fixed()) return C.typicalPower(C.lvlOf28(rat), rat, undefined, 1); const d = C.aiDay(), c = C.car(), b = C.oppBase(c.tier, d); return Math.round(C.typicalPower(lvlF(d), b, d) * (1 + (rat - b) * .04) / 10) * 10; };
})(window.CFC);
