// CLUB FC 1.22 (SCOPE_1.22): events on points and milestones, Boost Week, the player Recruit page, and the 1.21 notes.
// Mockups: COACHING_EVENT_MOCKUP_v4, PLAYER_RECRUIT_MOCKUP_v1, ICON_SHEET_v11. Coach changes are in b121.js.
(function (C) {
  const A = C.ACTS, esc = s => C.esc(s), D = 864e5, car = () => C.car();
  const left = ms => { const s = Math.max(0, ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); return d ? `${d}d ${h}h` : `${h}h ${m}m`; };
  const full = n => Math.round(n).toLocaleString('en-US');

  // ================= the scholarship fund coin (QA-376, Icon Sheet v11) =================
  C.fund122 = (s = 20) => `<span class="fc122" style="width:${s}px;height:${s}px">${C.FUNDSVG || ''}</span>`;
  C.schChip = () => `<span class="fund122" title="Scholarship fund: what's left this year">${C.fund122(25)} ${C.short(C.poolLeft())} <i>of ${C.short(car().job.pool)}</i></span>`;

  // ================= the event badge: a medal with a ribbon and its own symbol =================
  let bu = 0; const O = 'stroke="#0f172a" stroke-linejoin="round" stroke-linecap="round"';
  const SH = { green: ['#4ade80', '#15803d'], orange: ['#fdba74', '#c2410c'], blue: ['#93c5fd', '#1d4ed8'], red: ['#fca5a5', '#b91c1c'], purple: ['#d8b4fe', '#7e22ce'], gold: ['#f87171', '#b91c1c'] };
  const HERO = { green: '#166534,#15803d 55%,#22c55e', orange: '#7c2d12,#c2410c 55%,#fb923c', blue: '#1e3a8a,#1d4ed8 55%,#60a5fa', red: '#7f1d1d,#b91c1c 55%,#f87171', purple: '#4c1d95,#7e22ce 55%,#c084fc' };
  const SYM = { whistle: `<path d="M26 40H78V54H63A18 18 0 1 1 31 50L26 48Z" fill="#fff" ${O} stroke-width="4"/><circle cx="46" cy="59" r="7.5" fill="#0f172a"/><path d="M60 40V33H70V40" fill="#fde047" ${O} stroke-width="4"/><path d="M36 30 32 23M47 28V20M58 27 61 20" fill="none" stroke="#fde047" stroke-width="4.5" stroke-linecap="round"/>`,
    hammer: `<g transform="rotate(38 50 50)"><rect x="45" y="36" width="10" height="44" rx="4" fill="#b45309" ${O} stroke-width="4"/><rect x="30" y="22" width="40" height="19" rx="4" fill="#e2e8f0" ${O} stroke-width="4"/></g>`,
    bell: `<rect x="36" y="46" width="28" height="9" fill="#e2e8f0" ${O} stroke-width="4"/><rect x="26" y="34" width="11" height="33" rx="4" fill="#fff" ${O} stroke-width="4"/><rect x="63" y="34" width="11" height="33" rx="4" fill="#fff" ${O} stroke-width="4"/>`,
    plus: `<path d="M42 28H58V42H72V58H58V72H42V58H28V42H42Z" fill="#fff" ${O} stroke-width="4"/>`,
    mail: `<rect x="25" y="33" width="50" height="36" rx="5" fill="#fff" ${O} stroke-width="4"/><path d="M27 37 50 55 73 37" fill="none" ${O} stroke-width="4"/>`,
    star: `<path d="M50 22 58 40 78 42 63 55 68 75 50 64 32 75 37 55 22 42 42 40Z" fill="#fde047" ${O} stroke-width="4"/>` };
  const PTS = [...Array(24)].map((_, k) => { const a = k * Math.PI / 12, r = k % 2 ? 41 : 46; return (50 + r * Math.sin(a)).toFixed(1) + ',' + (48 - r * Math.cos(a)).toFixed(1); }).join(' ');
  const badge = C.medal122 = (s, sym, col, num) => { const i = 'md' + (bu++), c = SH[col], L = num == null ? 0 : String(num).length;
    return `<svg class="mdl122" viewBox="0 0 100 112" width="${s}" height="${Math.round(s * 1.12)}" aria-hidden="true"><defs><linearGradient id="${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient></defs><path d="M26 74 18 108 35 101 47 110 50 80ZM74 74 82 108 65 101 53 110 50 80Z" fill="${c[1]}" stroke="#0f172a" stroke-width="5" stroke-linejoin="round"/><polygon points="${PTS}" fill="#fde68a" stroke="#0f172a" stroke-width="5" stroke-linejoin="round"/><circle cx="50" cy="48" r="33" fill="url(#${i})" stroke="#b45309" stroke-width="3"/><g transform="translate(50 ${L ? 42 : 48}) scale(${L ? .7 : .78}) translate(-50 -50)">${SYM[sym]}</g>${L ? `<text x="50" y="${L > 3 ? 101 : 99}" text-anchor="middle" font-family="Nunito,system-ui,sans-serif" font-weight="900" font-size="${L > 4 ? 36 : L > 3 ? 38 : 42}" fill="#fff" stroke="#0f172a" stroke-width="12" stroke-linejoin="round" paint-order="stroke">${num}</text>` : ''}</svg>`; };
  const chest = s => `<svg viewBox="0 0 48 44" width="${s}" height="${s}" aria-hidden="true"><path d="M5 20C5 8 12 4 24 4s19 4 19 16Z" fill="#f59e0b" stroke="#0f172a" stroke-width="3"/><rect x="5" y="20" width="38" height="20" rx="3" fill="#b45309" stroke="#0f172a" stroke-width="3"/><path d="M14 5V40M34 5V40" stroke="#fde68a" stroke-width="4"/><rect x="19" y="16" width="10" height="11" rx="2" fill="#fde68a" stroke="#0f172a" stroke-width="2.5"/></svg>`;

  // ================= events: points, 14 milestones, Daily and Target tasks (QA-378) =================
  const MS = [100, 200].concat([...Array(12)].map((_, k) => 350 + 150 * k)), END = 2000, SPT = [50, 75, 100], CHEST = { rtk: 1 }, TR = ['f', 'p1', 'p2'];
  C.EVMS122 = MS;
  const s_ = (n, a, b) => n === 1 ? a : b, T3 = { login: [[3, 5, 7], n => `Log in ${n} days`, 'login'], match: [[5, 9, 14], n => `Play ${n} matches`, 'match'], win: [[1, 3, 5], n => s_(n, 'Win a match', `Win ${n} matches`), 'win'] };
  const DL = ['login', 'Log in', ''], DM = ['match', 'Play a match', ''], DP = ['pack', 'Buy any pack', 'Bonus'];
  const plan = [[4, 8, 14], n => `Start ${n} training plans`, 'plan'], cash = [[5, 10, 15], n => `Collect Booster $ ${n} times`, 'cash'], cp = [[5, 10, 15], n => `Collect Coaching Points ${n} times`, 'cp'];
  const EV = C.EVTASK122 = {
    coaching: { s: 'whistle', c: 'green', D: [DL, ['recruit', 'Recruit a coach', ''], ['coachup', 'Upgrade a coach', 'Level, skill or tier'], DM, ['cp', 'Collect Coaching Points', ''], DP],
      T: [T3.login, [[4, 8, 13], n => `Recruit a coach ${n} times`, 'recruit'], [[3, 5, 8], n => `Upgrade a coach ${n} times`, 'coachup'], T3.match, T3.win, cp] },
    building: { s: 'hammer', c: 'orange', D: [DL, ['cash', 'Collect Booster $', ''], ['spb', 'Use a Building speed-up', ''], ['cp', 'Collect Coaching Points', ''], DM, DP],
      T: [T3.login, cash, [[5, 15, 30], n => `Use ${n} Building speed-ups`, 'spb'], cp, T3.match, T3.win] },
    training: { s: 'bell', c: 'blue', D: [DL, ['plan', 'Start a training plan', ''], ['spt', 'Use a Training speed-up', ''], ['refresh', 'Refresh a player', 'Kit or team session'], DM, DP],
      T: [T3.login, plan, [[3, 5, 8], n => `Use ${n} Training speed-ups`, 'spt'], [[3, 6, 10], n => `Refresh a player ${n} times`, 'refresh'], T3.match, T3.win] },
    recovery: { s: 'plus', c: 'red', D: [DL, ['kit', 'Use a recovery kit', ''], ['plan', 'Start a training plan', ''], ['cash', 'Collect Booster $', ''], DM, DP],
      T: [T3.login, [[1, 2, 3], n => s_(n, 'Hold a team recovery session', `Hold ${n} team recovery sessions`), 'team'], [[3, 5, 8], n => `Use ${n} recovery kits`, 'kit'], plan, T3.match, T3.win] },
    recruiting: { s: 'mail', c: 'purple', D: [DL, ['camp', 'Run an ID Camp', ''], ['scout', 'Scout a recruit', ''], ['cash', 'Collect Booster $', ''], DM, DP],
      T: [T3.login, [[3, 6, 10], n => `Run ${n} ID Camps`, 'camp'], [[3, 6, 10], n => `Scout ${n} recruits`, 'scout'], [[1, 2, 3], n => s_(n, 'Make an offer', `Make ${n} offers`), 'offer'], T3.match, T3.win] } };
  const GO = { recruit: ['recruit121', ''], coachup: ['tab', 'staff'], match: ['prematch', ''], win: ['prematch', ''], cp: ['tab', 'campus'], cash: ['tab', 'campus'], spb: ['tab', 'campus'], spt: ['tab', 'squad'], plan: ['tab', 'squad'], refresh: ['rejuv', ''], kit: ['rejuv', ''], team: ['rejuv', ''], camp: ['rgo122', 'camp'], scout: ['rgo122', 'inbox'], offer: ['rgo122', 'inbox'], pack: ['storeat', 'deals'] };
  const nOf = p => MS.filter(m => p >= m).length, cfgOf = idx => EV[C.evAt122(idx * C.EV_DAYS117).th.id];
  const fresh = E => ({ idx: E.idx, from: E.today, f: [], p1: [], p2: [], has1: false, has2: false, pts: 0, ch: 0, day: 0, logins: 0, d: {}, dd: [], t: {}, tt: {} });
  const stepOf = (x, k) => x.tt[k] || 0, cnt = (x, k) => k === 'login' ? x.logins : x.t[k] || 0;
  const rewardsFor = (x, th) => { const got = {}, add = r => { for (const k in r) got[k] = (got[k] || 0) + r[k]; }, n = nOf(x.pts);
    for (let i = 0; i < n; i++) TR.forEach((t, w) => { if ((w ? x['has' + w] : 1) && !x[t].includes(i)) add(C.evTrack117(th, t, i)); });
    const c = chests(x); for (let i = 0; i < c; i++) add(CHEST); return got; };
  const chests = x => Math.max(0, Math.floor((x.pts - END) / 200) - x.ch);
  // finished tasks you didn't claim still count: yesterday's at midnight, all of them when the event ends
  const creditDaily = (x, W) => W.D.forEach(([k]) => { if ((x.d[k] || 0) >= 1 && !x.dd.includes(k)) { x.dd.push(k); x.pts += 20; } });
  const creditTarget = (x, W) => W.T.forEach(([g, , k]) => { let s; while ((s = stepOf(x, k)) < 3 && cnt(x, k) >= g[s]) { x.pts += SPT[s]; x.tt[k] = s + 1; } });
  function finish(x) { const W = cfgOf(x.idx), th = C.evAt122(x.idx * C.EV_DAYS117).th; creditDaily(x, W); creditTarget(x, W); const got = rewardsFor(x, th);
    if (Object.keys(got).length) C.mail('rewards', th.icon, `${th.name}: your unclaimed rewards`, `The event ended on ${full(x.pts)} points. These are the rewards you had opened and not claimed.`, got); }
  C.evx = () => { const M = C.meta(), E = C.curEvent(), now = C.dayNo122(); let x = M.ev22;
    if (!x || x.idx !== E.idx) { if (x) finish(x); x = M.ev22 = fresh(E);
      const o = M.evx; if (o && o.idx === E.idx) { ['f', 'p1', 'p2', 'has1', 'has2'].forEach(k => x[k] = o[k]); const top = Math.max(-1, ...o.f, ...o.p1, ...o.p2), n = Math.min(14, o.has1 || o.has2 ? E.today + 1 : top + 1); if (n > 0) x.pts = MS[n - 1]; }   // a 1.21 save mid-event keeps what it had opened
      else if (o && (o.has1 || o.has2)) { const T = C.evAt122(o.idx * C.EV_DAYS117).th, got = {}; for (let i = 0; i < 14; i++) ['p1', 'p2'].forEach((t, w) => { if (o['has' + (w + 1)] && !o[t].includes(i)) { const r = C.evTrack117(T, t, i); for (const k in r) got[k] = (got[k] || 0) + r[k]; } });
        if (Object.keys(got).length) C.mail('rewards', T.icon, `${T.name}: your uncollected rewards`, 'Your Advanced and Premium rewards from the event that just ended.', got); }
      delete M.evx; }
    if (x.day !== now) { if (x.day) creditDaily(x, EV[E.th.id]); x.day = now; x.d = { login: 1 }; x.dd = []; x.logins++; C.save(); }
    return x; };
  C.evN = (k, n = 1) => { if (!car() || !(n > 0)) return; const x = C.evx(); x.d[k] = (x.d[k] || 0) + n; x.t[k] = (x.t[k] || 0) + n; };
  C.evCanClaim = (t, i) => { const x = C.evx(), w = TR.indexOf(t); return i < nOf(x.pts) && !x[t].includes(i) && (w ? !!x['has' + w] : true); };
  C.evClaim = (t, i) => { if (!C.evCanClaim(t, i)) return null; const x = C.evx(), r = C.evTrack117(C.curEvent().th, t, i); x[t].push(i); C.giveReward(r); C.save(); return r; };
  C.evChest = () => { const x = C.evx(); if (!chests(x)) return null; x.ch++; C.giveReward(CHEST); C.save(); return CHEST; };
  C.evClaimAll = () => { const got = {}, add = r => { for (const k in r || {}) got[k] = (got[k] || 0) + r[k]; }; for (let i = 0; i < 14; i++) TR.forEach(t => add(C.evClaim(t, i))); let c; while ((c = C.evChest())) add(c); return Object.keys(got).length ? got : null; };
  C.evClaimable = () => { if (!car()) return 0; let n = chests(C.evx()); for (let i = 0; i < 14; i++) TR.forEach(t => { if (C.evCanClaim(t, i)) n++; }); return n; };
  const W_ = () => EV[C.curEvent().th.id], dayReady = () => { const x = C.evx(); return W_().D.filter(([k]) => (x.d[k] || 0) >= 1 && !x.dd.includes(k)).length; },
    tarReady = () => { const x = C.evx(); return W_().T.filter(([g, , k]) => { const s = stepOf(x, k); return s < 3 && cnt(x, k) >= g[s]; }).length; };
  C.evTasksReady = () => car() ? dayReady() + tarReady() : 0;
  C.evTaskClaim = v => { const [w, k] = v.split(':'), x = C.evx(); if (w === 'd') { if (!(x.d[k] >= 1) || x.dd.includes(k)) return 0; x.dd.push(k); x.pts += 20; C.save(); return 20; }
    const T = W_().T.find(t => t[2] === k), s = stepOf(x, k); if (!T || s > 2 || cnt(x, k) < T[0][s]) return 0; x.tt[k] = s + 1; x.pts += SPT[s]; C.save(); return SPT[s]; };
  { const o = C.evOnlyClaimable; C.evOnlyClaimable = () => o() + C.evTasksReady(); const l = C.loClaimable; C.loClaimable = () => l() + C.evTasksReady() + (C.boostReady() || 0); }

  // ---------- what counts ----------
  const wrap = (n, f) => { const o = C[n]; if (o) C[n] = (...a) => f(o, ...a); };
  wrap('collect', (o, k) => { const r = o(k); if (r) C.evN(C.PRODUCERS[k] === 'cp' ? 'cp' : 'cash'); return r; });
  wrap('startPlan', (o, ...a) => { const r = o(...a); if (r === true) C.evN('plan'); return r; });
  wrap('treat', (o, id, kind) => { const r = o(id, kind); if (r === true && kind === 'kit') { C.evN('kit'); C.evN('refresh'); } return r; });
  wrap('teamSession', (o, ...a) => { const r = o(...a); if (r === true) { C.evN('team'); C.evN('refresh'); } return r; });
  wrap('runCamp', (o, ...a) => { const r = o(...a); if (r === true) C.evN('camp'); return r; });
  wrap('scout', (o, ...a) => { const r = o(...a); if (r === true) C.evN('scout'); return r; });
  const rounds = () => { const L = C.rec122.rec().list; return L.reduce((s, x) => s + ((x.deal && x.deal.round) || 0), 0) + '|' + L.length; };
  wrap('sendOffer', (o, ...a) => { const b = rounds(), r = o(...a); if (rounds() !== b) C.evN('offer'); return r; });
  wrap('useSpeed', (o, kind, ...a) => { const r = o(kind, ...a); if (r) C.evN('sp' + kind); return r; });
  wrap('recruit', (o, n) => { const r = o(n); if (r && typeof r === 'object') C.evN('recruit', n); return r; });
  ['coachUp', 'coachSkill', 'coachTier'].forEach(f => wrap(f, (o, ...a) => { const r = o(...a); if (r === true || r === 'star') C.evN('coachup'); return r; }));
  wrap('applyResult', (o, m, f) => { const rep = o(m, f), my = rep.my, us = my === 0 ? rep.hs : rep.as, them = my === 0 ? rep.as : rep.hs; C.evN('match'); if (us > them) C.evN('win'); return rep; });

  // ---------- the event page ----------
  let top = 'event', tab = 'r';
  const bare = r => C.itemTiles(r).replace(/ data-act="itemdet" data-v="[^"]*"/g, ''), nk = r => Object.keys(C.conv121 ? C.conv121(r) : r).length, has = (x, w) => !w || !!x['has' + w];
  C.evTabNow = () => top; C.evNextBuy = () => { const x = C.evx(); return !x.has1 ? 1 : !x.has2 ? 2 : 0; };
  const prevOf = i => i ? MS[i - 1] : 0;
  const rail = (i, p, W, n, num, sz) => `<div class="rl22 ${i ? '' : 'f1'}"><s><i style="height:${Math.max(0, Math.min(100, (p - n[0]) / (n[1] - n[0]) * 100)).toFixed(0)}%"></i></s><u class="${p >= n[1] ? 'on' : ''}"></u><b>${badge(sz, W.s, W.c, num)}</b></div>`;
  function ladder() { const x = C.evx(), th = C.curEvent().th, W = W_(), n = nOf(x.pts), ready = chests(x), ex = x.pts - END;
    const cell = (t, w, i) => { const r = C.evTrack117(th, t, i), own = has(x, w), got = x[t].includes(i), can = own && i < n && !got;
      return `<${can ? 'button' : 'div'} class="cl22 ${t} k${Math.min(7, nk(r))} ${can ? 'can' : ''} ${got ? 'got' : ''}" ${can ? `data-act="evclaim" data-v="${t}|${i}" aria-label="Claim"` : ''}>${can ? bare(r) : C.itemTiles(r)}${got ? '<u>✓</u>' : ''}${own ? '' : '<small></small>'}</${can ? 'button' : 'div'}>`; };
    return `<div class="ch22">${chest(44)}<p><b>Final chest</b>${ex < 0 ? 'Opens after milestone 14, then every 200 points' : ready ? `${ready} to open` : `Next one in ${200 - ex % 200} points`}</p>${ready ? '<button class="btn grn122" data-act="evchest">Open</button>' : `<span class="t42">${C.itemTiles(CHEST)}</span>`}</div>
      <div class="gr22 gh22"><span>Points</span><span>Free</span><span>Advanced</span><span>Premium</span></div>${MS.map((m, i) => `<div class="gr22" data-row="${i}">${rail(i, x.pts, W, [prevOf(i), m], m, 42)}${cell('f', 0, i)}${cell('p1', 1, i)}${cell('p2', 2, i)}</div>`).join('')}`; }
  const task = (W, pt, name, sub, n, g, done, key, go) => `<div class="tk22 ${done ? 'dn' : ''}"><div class="pb22">${badge(48, W.s, W.c, pt)}</div><div class="tt22"><b>${name}</b><small>${sub}</small>${g > 1 && !done ? `<div class="bar22"><i style="width:${Math.min(100, n / g * 100)}%"></i></div>` : ''}</div>${done ? '<div class="ok22">✓ Done</div>' : n >= g ? `<button class="btn grn122" data-act="evtask" data-v="${key}">Claim</button>` : go ? `<button class="btn blu122" data-act="evgo" data-v="${go}">Go</button>` : ''}</div>`;
  const dailyHTML = () => { const x = C.evx(), W = W_(), st = k => x.dd.includes(k) ? 2 : (x.d[k] || 0) >= 1 ? 0 : 1;
    return `<p class="nt22">New tasks in ${left(new Date().setHours(24, 0, 0, 0) - Date.now())}</p>${W.D.map((t, i) => [st(t[0]), i, t]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(([s, , [k, name, sub]]) => task(W, 20, name, sub || `${Math.min(1, x.d[k] || 0)} of 1`, x.d[k] || 0, 1, s === 2, 'd:' + k, GO[k] ? k : '')).join('')}`; };
  const targetHTML = () => { const x = C.evx(), W = W_(), st = t => { const s = stepOf(x, t[2]); return s > 2 ? 2 : cnt(x, t[2]) >= t[0][s] ? 0 : 1; };
    return `<p class="nt22">These count from the day you join until the event ends</p>${W.T.map((t, i) => [st(t), i, t]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(([, , [g, nm, k]]) => { const s = stepOf(x, k), G = g[Math.min(2, s)], n = cnt(x, k); return task(W, SPT[Math.min(2, s)], nm(G), s > 2 ? 'All 3 steps done' : `${Math.min(n, G)} of ${G} · Step ${s + 1} of 3`, n, G, s > 2, 't:' + k, GO[k] ? k : ''); }).join('')}`; };
  const evSub = () => { if (top !== 'event') return ''; const x = C.evx(), E = C.curEvent(), th = E.th, W = W_(), nb = C.evNextBuy(), n = nOf(x.pts);
    return `<div class="hero22" style="background:linear-gradient(120deg,${HERO[W.c]})"><div><h4>${esc(th.name)}</h4><p>${nb ? `Unlock ${nb === 1 ? 'Advanced' : 'Premium'} rewards` : 'All rewards unlocked'}</p>${nb ? C.pill(nb === 1 ? '$4.99' : '$9.99', 'evbuy', nb) : ''}</div>${C.evArt(th.id, 'evpic22')}</div>
      <div class="pts22">${badge(46, W.s, W.c)}<div><div class="pr"><span><b>${full(x.pts)}</b> points</span><span>${n < 14 ? `${MS[n] - x.pts} to go` : 'All 14 milestones'}</span></div><div class="seg"><em class="${n ? 'on' : ''}">${full(prevOf(Math.min(n, 13)))}</em><div class="br122"><i style="width:${n < 14 ? (x.pts - prevOf(n)) / (MS[n] - prevOf(n)) * 100 : 100}%"></i></div><em class="${n > 13 ? 'on' : ''}">${full(MS[Math.min(n, 13)])}</em></div></div></div>
      ${C.tabs122([['r', 'Rewards', C.evClaimable()], ['d', 'Daily tasks', dayReady()], ['t', 'Target tasks', tarReady()]], tab, 'evt22')}`; };
  const evHead = () => top !== 'event' ? '' : `<span class="cnt122">${left((C.curEvent().start + C.EV_DAYS117) * D - Date.now())} left</span>`;
  const evFoot = () => { const E = C.curEvent(), vip = C.isVip() && C.lo().vipDay !== C.todayKey() ? 1 : 0, n = C.evClaimable() + C.evTasksReady();
    return `<div class="tabs121">${[['event', E.th.name.replace(' Event', ''), n], ['cal', 'Calendar', vip], ['tn', 'Tournament', C.tnDot ? C.tnDot() : 0]].map(([k, t, d]) => `<button class="${top === k ? 'on' : ''}" data-act="evtab" data-v="${k}">${t}${d ? `<em>${d}</em>` : ''}</button>`).join('')}</div>`; };
  const evBot = () => { const n = C.evClaimable(); return top === 'event' && tab === 'r' && n ? `<div class="bot22"><button class="btn grn122" data-act="evall">Claim All <em>${n}</em></button></div>` : ''; };
  const body = () => top === 'cal' ? C.calHTML117() : top === 'tn' ? C.tnHTML() : tab === 'd' ? dailyHTML() : tab === 't' ? targetHTML() : ladder();
  const pg = () => document.querySelector('.page .pgbody');
  const seek = () => { const b = pg(); if (!b) return; b.scrollTop = 0; if (top !== 'event' || tab !== 'r') return; const n = nOf(C.evx().pts); let i = [...Array(14).keys()].find(k => TR.some(t => C.evCanClaim(t, k))); if (i == null) i = n < 14 ? n : 0;   // the first reward to claim, else the next milestone
    const r = b.querySelector(`[data-row="${i}"]`); if (i > 1 && r) b.scrollTop = r.getBoundingClientRect().top - b.getBoundingClientRect().top - 42; };
  C.openEvents = t => { if (t === 'missions') return C.openMissions(); top = t === 'cal' ? 'cal' : t === 'tn' ? 'tn' : 'event'; tab = 'r'; C.ui.open('Events', body, { foot: evFoot, sub: evSub, head: evHead, bot: evBot }); seek(); };
  A.evtab = v => { top = v; tab = 'r'; C.ui.refresh(); seek(); };
  A.evt22 = v => { tab = v; C.ui.refresh(); seek(); };
  A.evopen = () => { C.ui.closeAll(); C.openEvents('event'); };
  A.evclaim = v => { const [t, i] = v.split('|'), r = C.evClaim(t, +i); if (r) { C.toast('✔ ' + C.rwText(r)); C.ui.refresh(); C.render(); } };
  A.evchest = () => { const r = C.evChest(); if (r) { C.toast('✔ ' + C.rwText(r)); C.ui.refresh(); C.render(); } };
  A.evtask = v => { const n = C.evTaskClaim(v); if (n) { C.toast(`+${n} points`); C.ui.refresh(); C.render(); } };
  A.evgo = k => { const [a, v] = GO[k] || ['tab', 'home']; C.ui.closeAll(); C.act(a, v); };
  A.rgo122 = v => { C.ui.closeAll(); C.tab = 'recruit'; C.setRoute(v); };
  A.evbuy = (v, el) => { const n = +v, x = C.evx(), th = C.curEvent().th, tr = n === 1 ? 'p1' : 'p2', nm = n === 1 ? 'Advanced' : 'Premium', price = n === 1 ? '$4.99' : '$9.99'; if (n === 2 && !x.has1) return C.toast('Unlock Advanced first'); if (x['has' + n]) return C.toast('Already unlocked');
    if (!(el && el.dataset.ok)) { const now = {}, later = {}, k = nOf(x.pts); let worth = 0; for (let i = 0; i < 14; i++) { const r = C.evTrack117(th, tr, i), o = i < k ? now : later; worth += C.valOf(r); for (const q in r) o[q] = (o[q] || 0) + r[q]; }
      return C.buyPopup({ title: nm + ' Rewards', pic: C.evArt(th.id, 'evpic17'), lv: esc(th.name), desc: `A second set of rewards at every milestone.`.replace('second', n === 1 ? 'second' : 'third'),
        body: `${Object.keys(now).length ? `<div class="sh17">Yours now: milestone${k > 1 ? `s 1–${k}` : ' 1'}</div>${C.itemTiles(now)}` : ''}${Object.keys(later).length ? `<div class="sh17">Still to come: milestone${k < 13 ? `s ${k + 1}–14` : ' 14'}</div>${C.itemTiles(later)}` : ''}`, worth,
        fine: `Opened rewards you don't claim are mailed to you when the event ends.${n === 1 ? ' Premium opens after this.' : ''}`, price, act: 'evbuy', v: n }); }
    x['has' + n] = true; C.mail('purchases', '🧾', `Purchase: ${th.name} ${nm} ${price}`, 'Every milestone you have reached can be claimed now.<br><small>Test store: nothing was charged.</small>', null); C.save(); C.toast('✅ Test purchase complete'); C.ui.refresh(); C.render(); };

  // ================= Boost Week (draft name): the spend event (SCOPE_1.22 B5) =================
  const BW = C.CO.boostwk, ANCH = 20801;   // Monday 14 Dec 2026: 7 days, Monday to Sunday, every 2 weeks (FEEDBACK 413)
  const bwN = () => { const M = car() && C.meta(); if (M && M.bwTest && C.dayNo122() < M.bwTest) return 't' + M.bwTest; const d = C.dayNo122() - ANCH; return d >= 0 && d % BW.every < BW.days ? Math.floor(d / BW.every) : null; };
  C.boostOn = () => bwN() != null; const bwEnd = () => { const n = bwN(); return (typeof n === 'string' ? +n.slice(1) : ANCH + n * BW.every + BW.days) * D + new Date().getTimezoneOffset() * 6e4; };
  const sig2 = n => { const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(n)) - 1)); return Math.round(n / p) * p; };
  const cxpAt = i => { const L = Math.max(2, Math.min(30, C.level('hq'))), dl = C.CO.daily, h = C.CO.hq, k = L >= 10 ? dl[L].cxp / dl[15].cxp : dl[10].cxp / dl[15].cxp * h[L].cxp / h[10].cxp; return Math.max(1000, sig2(BW.cxp15[i] * k)); };
  C.boostReward = i => ({ hexU: BW.hexU[i], cxp: cxpAt(i), sbk: BW.sbk[i], gold: BW.gold[i] });
  const bw = () => { const M = C.meta(), n = bwN(); let b = M.bw22; if (b && b.n !== n) { const got = {}; BW.ms.forEach((m, i) => { if (b.pts >= m && !b.got.includes(i)) { const r = C.boostReward(i); for (const k in r) got[k] = (got[k] || 0) + r[k]; } }); delete M.bw22; b = null;
      if (Object.keys(got).length) C.mail('rewards', '🎁', 'Boost Week: your unclaimed rewards', 'Boost Week has ended. These are the rewards you reached and did not claim.', got); C.save(); }
    if (n != null && !b) b = M.bw22 = { n, pts: 0, got: [] }; return b || { pts: 0, got: [] }; };
  C.boostState = bw; C.boostReady = () => car() ? (b => C.boostOn() ? BW.ms.filter((m, i) => b.pts >= m && !b.got.includes(i)).length : 0)(bw()) : 0;
  C.boostClaim = i => { const b = bw(); if (!C.boostOn() || b.pts < BW.ms[i] || b.got.includes(i)) return null; b.got.push(i); const r = C.boostReward(i); C.giveReward(r); C.save(); return r; };
  const medals = usd => Math.round(usd) * BW.perUsd; C.medals122 = medals;
  const oMail = C.mail; C.mail = (f, icon, title, b, r) => { const out = oMail(f, icon, title, b, r); if (f === 'purchases' && /^Purchase:/.test(title) && car()) { const u = C.priceOf(title + ' ' + (b || '')); C.evN('pack'); if (u && C.boostOn()) { bw().pts += medals(u); C.save(); } } return out; };
  A.bwclaim = v => { const r = C.boostClaim(+v); if (r) { if (C.celebrate) C.celebrate(r, 'Boost Week'); else C.toast('✔ ' + C.rwText(r)); C.ui.refresh(); C.render(); } };
  A.bwno = v => C.toast(`${full(BW.ms[+v] - bw().pts)} more medals to go`);
  C.boostHTML = () => { const b = bw(), W = { s: 'star', c: 'gold' };
    return `<div class="bw22"><div class="bwh22"><div><h4>Boost Week</h4><p>Buy anything in the Store this week to earn medals and bonus rewards.</p><span class="own22">${badge(42, 'star', 'gold')}${full(b.pts)}</span></div>${chest(92)}</div>
      ${BW.ms.map((m, i) => { const on = b.pts >= m, got = b.got.includes(i); return `<div class="sr22 ${i ? '' : 'f1'}">${rail(i, b.pts, W, [i ? BW.ms[i - 1] : 0, m], m, 46)}<div class="rw22 ${got ? 'got' : ''}">${C.itemTiles(C.boostReward(i))}${got ? '<div class="ok22">✓ Done</div>' : `<button class="btn ${on ? 'grn122' : 'gry122'}" data-act="${on ? 'bwclaim' : 'bwno'}" data-v="${i}">Claim</button>`}</div></div>`; }).join('')}
      <p class="nt22">10 medals for each $1. Rewards you reach and don't claim are mailed to you when the week ends.</p></div>`; };
  C.boostHead = () => C.boostOn() ? `<span class="cnt122">${left(bwEnd() - Date.now())} left</span>` : '';
  C.boostNote = () => C.boostOn() ? `<button class="bwn22" data-act="sttab" data-v="boost">${badge(36, 'star', 'gold')}<span>Boost Week: each purchase earns the medals shown. You have <b>${full(bw().pts)}</b>.</span></button>` : '';
  // every price shows its medals while Boost Week is on (they take the place of the value roundel)
  const oPill = C.pill; C.pill = (price, act, v, o = {}) => { const m = String(price).replace(/<s>.*?<\/s>/g, '').match(/\$(\d+\.\d\d)/); if (!m || !C.boostOn() || o.dis || o.cls === 'own') return oPill(price, act, v, o);
    const n = medals(+m[1]); return oPill(price, act, v, Object.assign({}, o, { worth: null, cls: (o.cls || '') + ' md22' })).replace('><b>', `><span class="mdr22">${badge(40, 'star', 'gold', n)}</span><b>`); };
  { const o = C.storeClaimable; C.storeClaimable = () => o() + C.boostReady(); }
  A.store = () => { if (C.ui.topTitle() !== 'Store') C.openStore(); };

  // ---------- clear item names in the purchase popups, without symbols (QA-384) ----------
  const RAR4 = { 1: 'Common', 2: 'Rare', 3: 'Epic', 4: 'Legendary' };
  C.itemLine122 = (k, n) => { const m = /^cr([bpc])(\d)$/.exec(k), x = n > 1 ? ` ×${full(n)}` : '';
    if (m) return `${RAR4[m[2]]} ${{ b: 'Booster', p: 'Coaching Points', c: 'Choice' }[m[1]]} Crate${x}<small>${C.CRH[k]} hours of ${{ b: 'Booster $', p: 'Coaching Points', c: 'Booster $ or Coaching Points' }[m[1]]}, sized when you open it</small>`;
    if (C.XN[k] && C.XN[k][3]) return `${C.XN[k][1].replace(/^(\S+) (\w)/, (_, a, b) => a + ' ' + b.toUpperCase())}${x}`;
    const c = C.conv121 ? C.conv121({ [k]: n }) : { [k]: n }, q = Object.keys(c)[0]; if (k === 'cash') return `$${full(n)} Booster $`; if (k === 'gold') return `${full(n)} Coins`;
    return Object.keys(c).map(z => `${full(c[z])} ${esc(C.rewardName ? C.rewardName(z) : z)}`).join(', '); };

  // ================= Next step: who gives it (QA-371) =================
  C.campusStep122 = (text, act) => act === 'dgo' || act === 'playbook' || /^(claim: )?(upgrade (?!a coach)|reach coaches|build |complete |collect income|income is waiting|start (some )?playbook|a builder is free)/i.test(text);
  C.staffDot122 = () => car() && C.hero121 && C.staffState().list.some(c => C.canTier122(c));

  // ================= the player Recruit page (PLAYER_RECRUIT_MOCKUP_v1; QA-374 to 376) =================
  const GRP = [['gk', 'GK'], ['def', 'DEF'], ['mid', 'MID'], ['fwd', 'FWD']];
  const shortOf = () => { const cv = C.coverage(car()); return Object.fromEntries(GRP.map(([k]) => [k, Math.max(0, C.COVER[k] - cv[k])])); };
  C.fillRow122 = x => { const g = C.POSGROUP(x.pos), cv = C.coverage(car()); return shortOf()[g] ? `<div class="lr22"><span>Fills a position you need</span><b class="gr">${GRP.find(q => q[0] === g)[1]} ${cv[g] + 1}/${C.COVER[g]}</b></div>` : ''; };
  const ROUTES = () => [['inbox', 'Applications'], ['camp', 'ID Camp']].concat(C.rec122.isJC() ? [] : [['jc', 'JC']], [['agency', 'Agency'], ['portal', 'Portal']]);
  const YR = ['', 'Freshman', 'Sophomore', 'Junior', 'Senior', '5th year'];
  C.recruitHTML = () => { const q = C.rec122, c = car(), R = q.rec(), P = C.portalOpen(), t = C.now(), cv = C.coverage(c), sh = shortOf(), n = c.squad.length, min = C.PRE_MIN; let route = q.route(); if (!ROUTES().some(r => r[0] === route)) q.setRoute(route = 'inbox');
    const needs = GRP.filter(([k]) => sh[k]).map(([k, nm]) => `${sh[k]} ${nm}`), ok = n >= min && !needs.length, need = needs.length ? 'Need ' + needs.join(', ') : n < min ? `Need ${min - n} more` : 'Ready for the season';
    const count = k => k === 'portal' && !P ? 0 : R.list.filter(x => x.src === k).length, cdn = (ts, pre) => `${pre} <span data-until="${ts}">${C.dur((ts - t) / 1000)}</span>`;
    const ask = (cost, btn, act, dis) => `<div class="act22"><small>${cost}</small><button class="btn grn122" data-act="${act}" ${dis ? 'disabled' : ''}>${btn}</button></div>`, camp = C.campCost(), gold = q.agencyGold();
    const I = { inbox: ['Players who want to join you', count('inbox') >= 8 ? 'Your inbox is full, so no more are arriving.' : cdn(R.nextApp, 'The next one arrives in') + '.', ''],
      camp: t < R.campReady ? [count('camp') ? 'Your camp is over' : 'Next camp', (count('camp') ? 'You saw them play, so ratings are exact. ' : '') + cdn(R.campReady, 'Next camp in') + '.', ''] : ['Watch 3 players in person', 'You see them play, so their ratings are exact.', ask(`<b class="${c.cash < camp ? 'short' : 'ok'}">$${C.full(camp)}</b>`, 'Run camp', 'camp')],
      jc: ['Juniors from two-year colleges', `Ready to play now, with 2 seasons left. ${cdn(R.jcNext, 'New list in')}.`, ''],
      agency: ['One international player', 'Always Uncommon or better.', ask(`${C.kCoin(17)} <b class="${C.acct().gold < gold ? 'short' : ''}">${gold}</b>`, 'Hire scout', 'agency')],
      portal: P ? ['Players leaving other colleges', 'Open until you start the season.', ''] : ['The transfer portal is closed', 'It opens when the season ends and closes when the next one starts.', ''] }[route];
    const row = x => { const g = C.POSGROUP(x.pos), f = sh[g] > 0, when = x.rival ? `Decides ${C.recDue(x)}` : x.expM != null ? `Leaves ${C.recDue(x)}` : x.src === 'jc' ? '2 seasons left' : x.from ? 'From ' + esc(x.from) : `GPA ${x.gpa}`;
      return [f, `<button class="pl22 ${f ? 'fl22' : ''}" style="--c:${C.RARITY[x.rar][1]}" data-act="recruit" data-v="${x.id}"><span class="av22">${q.rface(x)}</span><span class="pi22"><b>${esc(x.fn)} ${esc(x.ln)}</b><span class="tg22"><i class="P">${x.pos}</i><i>${YR[x.year]}</i>${f ? `<i class="fp22">Fills ${GRP.find(z => z[0] === g)[1]}</i>` : ''}${x.rival ? '<i class="rv">Rival offer</i>' : ''}${x.deal.round ? `<i>Round ${x.deal.round}</i>` : ''}</span><small>${when}</small></span><span class="ask22"><b class="${x.scouted ? '' : 'fz'}">${q.ratingTxt(x)}</b>${q.isAcad() ? `<em>GPA ${x.gpa}</em>` : `<em>${C.fund122(18)} ${C.short(x.ask * c.job.coa)}</em>`}</span></button>`, x]; };
    const list = route === 'portal' && !P ? [] : R.list.filter(x => x.src === route).map(row).sort((a, b) => b[0] - a[0] || !!b[2].rival - !!a[2].rival || b[2].rating - a[2].rating);
    let pre = '';
    if (route === 'inbox') { const g = c.squad.filter(p => p.year >= 5 && !p.rs).length, nd = Math.max(0, min - (n - g)); if (g) pre += `<div class="gr23"><b>${g} 5th-year${g > 1 ? 's' : ''} graduate${g > 1 ? '' : 's'}</b> when the next season starts${nd ? `: you'll need ${nd} signing${nd > 1 ? 's' : ''} to stay at ${min}` : ''}.</div>`; }
    if (route === 'portal') { if (P) { const ids = Object.keys(P.risk).filter(id => C.P(id)).sort((a, b) => P.risk[b].chance - P.risk[a].chance), lv = v => v >= .45 ? ['High risk', '#dc2626'] : v >= .25 ? ['Medium risk', '#b45309'] : ['Low risk', '#15803d'];
        if (ids.length) pre += `<h4 class="h422">Might leave you</h4>` + ids.map(id => { const p = C.P(id), k = P.risk[id], L = lv(k.chance); return `<div class="pl22" style="--c:${L[1]}"><span class="av22">${C.faceOf(p)}</span><span class="pi22"><b>${esc(p.fn)} ${esc(p.ln)}</b><span class="tg22"><i class="P">${p.pos}</i><i>${YR[p.year]}</i></span><small>${C.REASONS[k.why][2]}</small></span><span class="act22"><small style="color:${L[1]}">${L[0]}</small><button class="btn blu122" data-act="keep" data-v="${id}">Keep</button></span></div>`; }).join('');
        pre += '<h4 class="h422">In the portal</h4>'; } else if (R.last) pre += q.lastHTML(R.last); }
    const none = { inbox: 'No applications right now. New ones arrive through the day.', camp: '', jc: 'No transfers listed.', agency: '', portal: P ? 'Nobody left in the portal.' : '' }[route];
    return `<div class="view rcv122">${C.topBar(true)}<div class="pghd h122"><b>Recruit</b><button class="hp122" data-act="help" data-v="offers" aria-label="Help">?</button>${q.isAcad() ? '<span class="cnt122">No athletic scholarships</span>' : C.schChip()}</div>
      <div class="ros22"><div class="r1"><span class="n">${n < min ? `${n} of ${min}` : n}</span><span>${n < min ? 'players' : `players · ${min} needed`}</span><span class="need ${ok ? 'ok' : ''}">${need}</span></div><div class="prog22"><i class="${ok ? 'ok' : ''}" style="width:${Math.min(100, n / min * 100)}%"></i></div><div class="pos22">${GRP.map(([k, nm]) => `<div class="${sh[k] ? 'sh' : ''}">${nm} ${cv[k]}/${C.COVER[k]}</div>`).join('')}</div></div>
      ${C.tabs122(ROUTES().map(([k, nm]) => [k, nm, count(k)]), route, 'rroute', 'soft')}
      <div class="rcb122"><div class="info22"><p><b>${I[0]}</b>${I[1]}</p>${I[2]}</div>${n >= C.rosterCap() ? `<div class="gr23">Your roster is full (${n} of ${C.rosterCap()}). Upgrade the Dorms or release a player to sign more.</div>` : ''}${pre}${list.map(r => r[1]).join('') || (none ? `<p class="nt22 c">${none}</p>` : '')}</div></div>`; };
  // the list keeps its place when the page redraws
  let lastR = ''; const oR = C.render; C.render = (...a) => { const b = document.querySelector('.rcb122'), y = b ? b.scrollTop : 0, r = oR(...a), n = document.querySelector('.rcb122'); if (n) { const k = C.rec122.route(); if (b && lastR === k) n.scrollTop = y; lastR = k; } return r; };
})(window.CFC);
