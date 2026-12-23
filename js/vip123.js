// Club FC 1.23: VIP (SPEC_VIP_v2, SCOPE_1.23 D) and the four building packs (E). Art and layout from v1-planning/mockups/VIP_PACKS_MOCKUP_v4.html
(function (C) {
// VIP badge (blue 1-9, purple 10-14, gold 15+), VIP time tile, and the four building pack pictures
const VT=n=>n<10?0:n<15?1:2,VC=[['#93c5fd','#1d4ed8','#172554'],['#d8b4fe','#7e22ce','#3b0764'],['#fef08a','#d97706','#78350f']];let vid=0;
const vBadge=(n,off)=>{const t=VT(n),[a,b,c]=off?['#94a3b8','#475569','#1e293b']:VC[t],g='vb'+(++vid),leaf=(x,y,r,s)=>`<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0 0C-7-5-7-15 0-22 7-15 7-5 0 0Z" fill="${a}" stroke="${c}" stroke-width="2.4"/>`;
 const wr=t>0||off?[[20,86,-70],[11,72,-48],[7,56,-25],[9,40,-5]].slice(0,t>1?4:3).map(([x,y,r])=>leaf(x,y,r,1)+`<g transform="translate(110 0) scale(-1 1)">${leaf(x,y,r,1)}</g>`).join(''):'';
 const top=t===2&&!off?`<path d="M34 13 30-3 43 5 55-9 67 5 80-3 76 13Z" fill="#fde047" stroke="#78350f" stroke-width="2.6" stroke-linejoin="round"/><circle cx="55" cy="4" r="3" fill="#dc2626"/>`:t===1&&!off?`<path transform="translate(55 4) scale(1.5)" d="M0-7 2-2.2 7-2 3.1 1.1 4.4 6 0 3.2-4.4 6-3.1 1.1-7-2-2-2.2Z" fill="#fff7c2" stroke="#78350f" stroke-width="1.6"/>`:'';
 return `<svg viewBox="-2 -12 114 126" aria-label="VIP ${n}"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>${wr}<path d="M55 8 92 19V52C92 74 76 88 55 97 34 88 18 74 18 52V19Z" fill="url(#${g})" stroke="${c}" stroke-width="4" stroke-linejoin="round"/><path d="M55 17 84 26V52C84 69 71 80 55 87 39 80 26 69 26 52V26Z" fill="${off?'#334155':['#1e3a8a','#581c87','#b45309'][t]}" stroke="#ffffff80" stroke-width="1.6"/><path d="M33 31H47L55 55 63 31H77L61 71H49Z" fill="${off?'#cbd5e1':t===2?'#fffbe6':'#fde047'}" stroke="${c}" stroke-width="2.6" stroke-linejoin="round"/>${top}<path d="M4 80 17 77V101L4 104 10 92ZM106 80 93 77V101L106 104 100 92Z" fill="${off?'#334155':'#7f1d1d'}" stroke="${c}" stroke-width="2"/><rect x="13" y="76" width="84" height="27" rx="6" fill="${off?'#475569':'#dc2626'}" stroke="#fff" stroke-width="2.4"/><text x="55" y="98.500" text-anchor="middle" font-family="Teko" font-weight="700" font-size="27" fill="#fff">VIP ${n}</text></svg>`};
const vMini=(off,n=7)=>`<svg viewBox="16 6 78 93"><path d="M55 8 92 19V52C92 74 76 88 55 97 34 88 18 74 18 52V19Z" fill="${off?'#334155':['#1e3a8a','#6b21a8','#b45309'][VT(n)]}" stroke="${off?'#94a3b8':'#fff7d6'}" stroke-width="5"/><path d="M33 31H47L55 55 63 31H77L61 71H49Z" fill="${off?'#cbd5e1':'#fde047'}"/></svg>`;
const vTile=(lab,i)=>{const [a,b]=[['#4aa3e8','#1f5fae'],['#b46ae9','#7633b4'],['#f7a53b','#d5691b']][i],g='vt'+(++vid);return `<svg class="vtile" viewBox="0 0 100 100"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect x="1" y="1" width="98" height="97" rx="7" fill="url(#${g})" stroke="#ffffff70" stroke-width="1.5"/><path d="M1 8a7 7 0 0 1 7-7h84a7 7 0 0 1 7 7v22H1z" fill="#0f172a" opacity=".35"/><text x="50" y="25" text-anchor="middle" font-family="Teko" font-weight="600" font-size="28" fill="#fff" stroke="#0f172a" stroke-width="3.4" paint-order="stroke">${lab}</text><circle cx="50" cy="64" r="28" fill="#f8fafc" stroke="#78350f" stroke-width="3"/><circle cx="50" cy="64" r="28" fill="none" stroke="#fbbf24" stroke-width="6"/><circle cx="50" cy="64" r="31" fill="none" stroke="#78350f" stroke-width="2.4"/><path d="M36 51H44L50 67 56 51H64L54.500 77H45.500Z" fill="#1e3a8a"/></svg>`};
// packs: one toolbox that grows. 0 Building, 1 Pro, 2 Elite, 3 Ultra
const PC=[['#9fb3c8','#4b6179','#253649'],['#7db7ff','#2563eb','#172f7a'],['#d6a8ff','#8b2fe0','#43107a'],['#fde58a','#e58a0b','#7a3606']];
const packArt=(t,cls='')=>{const [a,b,c]=PC[t],g='pk'+(++vid),O=`stroke="#172033" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
 const hammer=`<g transform="rotate(-22 46 60)"><rect x="42" y="22" width="9" height="58" rx="3" fill="#c98645" ${O}/><path d="M29 14H58L66 20V30H29Z" fill="#cbd5e1" ${O}/></g>`,plan=`<g transform="rotate(16 100 50)"><rect x="90" y="18" width="20" height="62" rx="4" fill="#dbeafe" ${O}/><path d="M96 26V72M103 26V72" stroke="#3b82f6" stroke-width="2.4"/><ellipse cx="100" cy="19" rx="10" ry="4.500" fill="#93c5fd" ${O}/></g>`;
 const wrench=`<g transform="rotate(4 74 40)"><path d="M69 78V36C60 32 59 20 67 14V25L74 29 81 25V14C89 20 88 32 79 36V78Z" fill="#94a3b8" ${O}/></g>`;
 const hat=`<g transform="translate(7 105) scale(.82)"><path d="M2 22C2 4 14-4 25-4S48 4 48 22Z" fill="#facc15" ${O}/><path d="M20-4V10M30-4V10" stroke="#a16207" stroke-width="3"/><rect x="-5" y="20" width="61" height="8" rx="4" fill="#eab308" ${O}/></g>`;
 const cup=`<g transform="translate(106 96) scale(.9)"><path d="M8 0H34V10C34 22 28 27 21 27S8 22 8 10Z" fill="#fde047" ${O}/><path d="M8 4H0C0 14 4 18 10 18M34 4H42C42 14 38 18 32 18" fill="none" ${O}/><path d="M18 27H24V33H31V38H11V33H18Z" fill="#f59e0b" ${O}/></g>`;
 const star=(x,y,s)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0-8 2.300-2.500 8-2.300 3.500 1.300 5 7 0 3.700-5 7-3.500 1.300-8-2.300-2.300-2.500Z" fill="#fff7c2" stroke="#92400e" stroke-width="1.600"/>`;
 const rays=t===3?`<g fill="#fff" opacity=".32">${Array.from({length:12},(_,i)=>`<path transform="rotate(${i*30} 75 70)" d="M75 70 68-6H82Z"/>`).join('')}</g>`:'';
 return `<svg class="${cls}" viewBox="0 0 150 146"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>${rays}<ellipse cx="75" cy="134" rx="62" ry="7" fill="#000" opacity=".25"/>${hammer}${t>0?plan:''}${t>1?wrench:''}<rect x="20" y="62" width="110" height="68" rx="9" fill="url(#${g})" ${O}/><path d="M20 84V71A9 9 0 0 1 29 62H121A9 9 0 0 1 130 71V84Z" fill="${b}" ${O}/><path d="M27 69H123" stroke="#fff" stroke-width="3" opacity=".4" stroke-linecap="round"/><rect x="33" y="78" width="13" height="15" rx="3" fill="#e2e8f0" ${O}/><rect x="104" y="78" width="13" height="15" rx="3" fill="#e2e8f0" ${O}/><g transform="translate(75 107)"><circle r="19" fill="${c}" stroke="#fff" stroke-width="3"/><path d="M-11-9 0 0-11 9ZM1-9 12 0 1 9Z" fill="#fde047"/></g>${t>1?hat:''}${t>2?cup+star(20,24,1.3)+star(134,38,1.1)+star(124,10,.8):''}</svg>`};

  // ================= state: the level is kept for good; bonuses run only while VIP is on =================
  const A = C.ACTS, D = 864e5, PTS = [0, 500, 1000, 5000, 10000, 15000, 30000, 50000, 100000, 150000, 250000, 500000, 1e6, 2e6, 3e6, 5e6, 7.5e6, 1e7, 1.5e7, 2e7], full = C.full;
  const B20 = x => [...x, ...Array(20 - x.length).fill(x[x.length - 1])];
  const BON = { build: ['Building speed', B20([0, 0, 10, 10, 20, 20, 30, 30, 40, 40, 50]), () => C.taskIco('🔨', 24)], research: ['Research speed', B20([0, 0, 0, 0, 0, 0, 5, 5, 10, 10, 15, 15, 20, 20, 25, 25, 30]), () => C.kBadge('playbook', 24)],
    income: ['Campus income', B20([5, 5, 5, 10, 10, 15, 15, 20, 20, 25]), () => C.kCash(24)], rehab: ['Injury recovery', B20([0, 0, 0, 0, 0, 0, 0, 0, 0, 10, 10, 10, 10, 20, 20, 20, 20, 30]), () => C.kBadge('medical', 24)],
    train: ['Training speed', B20([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10, 10, 15]), () => C.kBadge('squad', 24)] };
  const PERK = [[1, 'Collect all campus income in one tap'], [3, 'VIP level shown next to your name'], [5, 'Claim All on tasks'], [8, 'Skip claim animations']];
  C.VIP = { PTS, BON, PERK, COST: [[1, 1000], [7, 3000], [30, 10000]] };
  const st = () => { const a = C.acct(); if (!a.vip) { const p = C.ppActive && C.ppActive() ? 30 - C.ppIdx() : 0, now = C.now(); a.vip = { pts: 0, from: now, until: p ? now + p * D : 0, day: '', streak: 0 }; } return a.vip; };   // everyone starts at VIP 1; an active Program Pass turns it on for its remaining days
  C.vipState = st; C.vipLvOf = p => { let n = 1; while (n < 20 && p >= PTS[n]) n++; return n; };
  C.vipLv = () => C.vipLvOf(st().pts); C.vipOn = () => st().until > C.now(); C.vipB = k => C.vipOn() ? BON[k][1][C.vipLv() - 1] / 100 : 0;
  C.vipHas = n => C.vipOn() && C.vipLv() >= n;
  C.vipPts = n => { const s = st(), a = C.vipLv(); s.pts += n; const b = C.vipLv(); C.save(); if (b > a) setTimeout(() => C.toast(`VIP ${b} reached`), 1800); return b; };
  C.vipTime = days => { const s = st(), now = C.now(); if (s.until <= now) s.from = now; s.until = Math.max(s.until, now) + days * D; C.save(); };
  C.vipPtsFor = usd => Math.round(usd) * 100;
  // 60 points on your second day in a row, 10 more each day up to 200; a missed day starts again
  const loginPts = n => n < 2 ? 0 : Math.min(200, 60 + 10 * (n - 2));
  C.vipLogin = () => { const s = st(), t = C.todayKey(); if (s.day === t) return; const y = new Date(C.now()); y.setHours(12, 0, 0, 0); y.setDate(y.getDate() - 1); const k = s.dn; s.dn = C.dayNo122(); s.streak = s.day && k === s.dn - 1 ? s.streak + 1 : 1; s.day = t; const p = loginPts(s.streak); if (p) { C.vipPts(p); C.toast(`VIP: +${p} points for day ${s.streak} in a row`); } C.save(); };
  { const o = C.render; C.render = (...a) => { try { if (C.car()) C.vipLogin(); } catch (e) { console.error(e); } return o(...a); }; }
  // one "What's new" message for a save that was already playing
  const news = () => { const c = C.car(), M = C.meta(); if ((M.seenSys || (M.seenSys = [])).includes('123')) return; M.seenSys.push('123'); if (!((c.b && c.b.hq > 1) || (c.season || 1) > 1)) return C.save();
    C.mail('system', '🆕', 'What\u2019s new in 1.23', `<b>Match power:</b> players, research and Staff A now decide matches together. See both teams' numbers on Matchday.<br><b>Tougher opponents:</b> other colleges build research and coaches every day too, and their squads keep up with yours. In Division V your players decide most matches; research and coaches count more as you climb.<br><b>Staff A, B and C:</b> build three staffs of five. Staff A plays your matches. Coaches who share a Style add up to 20%.<br><b>Program Power has a new scale:</b> Buildings 30%, Research 30%, Coaches 30% and Players 10% of a finished program. Your number has changed, but nothing you own has.<br><b>VIP:</b> 20 levels, kept for good. Everyone starts at VIP 1. Earn points by spending and by logging in every day.<br><b>Building packs:</b> four packs in the Store, new every Monday.`, null); C.save(); };
  { const o = C.render; C.render = (...a) => { try { if (C.car()) news(); } catch (e) { console.error(e); } return o(...a); }; }
  // each purchase counts once, from its receipt
  { const o = C.mail; C.mail = (f, i, title, b, r) => { const out = o(f, i, title, b, r); if (f === 'purchases' && /^Purchase:/.test(title)) { const u = C.priceOf(title + ' ' + (b || '')); if (u) C.vipPts(C.vipPtsFor(u)); } return out; }; }
  { const o = C.ppBuy; C.ppBuy = () => { const r = o(); if (r === true) { C.vipTime(30); C.save(); } return r; }; }

  // ================= the bonuses. A job keeps the time it started with; switching VIP on or off later doesn't change it =================
  const cut = (n, k) => { const b = C.vipB(k); return b ? Math.round(n / (1 + b)) : n; };
  { const o = C.timeOf; C.timeOf = (k, to) => cut(o(k, to), 'build'); }
  { const o = C.pbTime; C.pbTime = (k, to) => cut(o(k, to), 'research'); }
  { const o = C.planTime; C.planTime = (...a) => cut(o(...a), 'train'); }
  { const o = C.rehab; C.rehab = (n, rnd) => { const v = o(n, rnd), b = C.vipB('rehab'); if (!b) return v; const x = v / (1 + b), w = Math.floor(x); return Math.max(1, w + ((rnd || Math.random)() < x - w ? 1 : 0)); }; }
  // campus income: the bonus counts only for the hours VIP was on since you last collected. Booster and CP Crates are not changed
  const mult = k => { const c = C.car(), s = st(), b = BON.income[1][C.vipLv() - 1] / 100, t0 = c.store[k], cap = C.STORE_HOURS(C.level(k)) * 3.6e6, t1 = Math.min(C.now(), t0 + cap); if (!(t1 > t0)) return 1 + C.vipB('income');
    return 1 + b * Math.max(0, Math.min(t1, s.until) - Math.max(t0, s.from)) / (t1 - t0); };
  const scaled = f => k => { if (!C.car() || !C.PRODUCERS[k] || !C.level(k)) return f(k); const p = C.prod[k], m = k === 'workshop' ? C.passMult27() : mult(k);   /* 1.27: the Workshop takes the Program Pass bonus, not VIP income */ if (m === 1) return f(k); C.prod[k] = l => p(l) * m; try { return f(k); } finally { C.prod[k] = p; } };
  C.stored = scaled(C.stored); C.storeCap = scaled(C.storeCap); C.bubble = scaled(C.bubble);
  { const one = scaled(C.collect); C.collect = k => { const a = one(k); if (a && C.vipOn()) { const more = Object.keys(C.PRODUCERS).filter(x => x !== k && C.level(x)).map(x => [x, one(x)]).filter(x => x[1] > 0);
        if (more.length) { more.forEach(([x]) => x !== 'workshop' && C.fwEvent(C.PRODUCERS[x] === 'cp' ? 'collect_cp' : 'collect_cash')); const all = [[k, a], ...more].map(([x, n]) => x === 'workshop' ? `${full(n)} Kit parts` : C.PRODUCERS[x] === 'cp' ? `${full(n)} Coaching Points` : `$${full(n)}`).join(' and '); setTimeout(() => { C.toast(`+${all} collected`); C.render(); }, 30); } } return a; }; }

  // ================= perks =================
  { const o = C.celebrate; C.celebrate = (r, line) => C.vipHas(8) ? C.toast('✔ ' + C.rwText(r)) : o(r, line); }
  const taskReady = () => C.daily().filter(t => t.n >= t.goal && !t.claimed).length + C.mainReady() + (C.sideReady ? C.sideReady() : 0);
  A.vipclaim = () => { if (!C.vipHas(5)) return; const tot = {}, add = r => { for (const k in r || {}) if (typeof r[k] === 'number') tot[k] = (tot[k] || 0) + r[k]; };
    C.daily().forEach((t, i) => { if (t.n >= t.goal && !t.claimed) add(C.dailyClaim(i)); }); [0, 1, 2, 3, 4, 5].forEach(i => { try { add(C.chestOpen(i)); } catch (e) { } });
    const c = C.car(), M = C.meta(); C.MAIN.filter(t => !M.main.includes(t[0]) && t[3](c)).forEach(t => add(C.mainClaim(t[0])));
    for (let g = 0; g < 40; g++) { const s = C.sideTasks().find(x => x.done); if (!s) break; const r = C.sideClaim(s.id); if (!r) break; add(r); }
    C.toast(Object.keys(tot).length ? '✔ ' + C.rwText(tot) : 'Nothing to claim'); C.ui.refresh(); C.render(); };
  { const o = C.ui.open; C.ui.open = (t, f, op = {}) => { if (t === 'Missions') { const g = op.foot; op = Object.assign({}, op, { foot: () => (g ? g() : '') + (C.vipHas(5) ? `<button class="claimall17" data-act="vipclaim" ${taskReady() ? '' : 'disabled'}>Claim All${taskReady() ? `<em>${taskReady()}</em>` : ''}</button>` : '') }); } return o(t, f, op); }; }

  // ================= the tag in the top bar =================
  C.vipTag = () => `<button class="vtag ${C.vipOn() ? '' : 'off'}" data-act="vip" aria-label="VIP ${C.vipLv()}${C.vipOn() ? '' : ', off'}">${vMini(!C.vipOn(), C.vipLv())}VIP ${C.vipLv()}</button>`;
  { const o = C.topBar; C.topBar = (...a) => o(...a).replace('<div class="tbpow kpwr"', '<div class="vrow"><div class="tbpow kpwr"').replace(/<\/div><\/div>(\s*<button class="storeb")/, (_, b) => `</div>${C.vipTag()}</div></div>${b}`); }
  { const o = C.openProfile; C.openProfile = () => { const u = C.ui.open; C.ui.open = (t, f, op) => u(t, () => C.vipHas(3) ? f().replace('</b><small>', `</b> ${C.vipTag()}<small>`) : f(), op); try { o(); } finally { C.ui.open = u; } }; }

  // ================= the VIP page (VIP_PACKS_MOCKUP_v4) =================
  const AR = r => `<svg viewBox="0 0 24 24" width="26" height="26"><path d="${r ? 'M9 4l8 8-8 8' : 'M15 4l-8 8 8 8'}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const ck = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#f59e0b"/><path d="M6 12.500 10.500 17 18 8" fill="none" stroke="#fff" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  let v = 1;
  const page = () => { const s = st(), n = C.vipLv(), on = C.vipOn(), p = s.pts, nx = PTS[n], lo = PTS[n - 1], nextLogin = loginPts(s.streak + 1);
    const rows = Object.values(BON).filter(b => b[1][v - 1]).map(b => ({ i: b[2](), t: b[0], x: '+' + b[1][v - 1] + '%', w: v === 1 || b[1][v - 1] > b[1][v - 2] })).concat(PERK.filter(k => k[0] <= v).map(k => ({ i: ck, t: k[1], x: '', w: k[0] === v, k: 1 }))).sort((a, b) => b.w - a.w);
    return `<div class="vp"><div class="vh">${vBadge(n, !on)}<div><h2>VIP ${n}</h2><div class="vbar"><i style="width:${nx ? (p - lo) / (nx - lo) * 100 : 100}%"></i><b>${nx ? `${full(p)} / ${full(nx)}` : full(p)}</b></div><p>${nx ? `${full(nx - p)} points to VIP ${n + 1}` : 'The top level'}<br>${s.streak > 1 ? `Logged in ${s.streak} days in a row` : 'Log in every day for points'}: +${nextLogin} tomorrow</p></div></div>
      <div class="vst ${on ? '' : 'off'}">${on ? `VIP is on · <span data-until="${s.until}">${C.dur((s.until - C.now()) / 1000)}</span> left` : 'VIP is off. Your bonuses are paused.'}</div>
      <div class="vcard"><div class="vnav"><button data-act="vipsee" data-v="-1" ${v === 1 ? 'disabled' : ''} aria-label="Previous level">${AR(0)}</button><div><b>VIP ${v} bonuses</b><small>${v === n ? 'Your level' : v < n ? 'Reached' : full(PTS[v - 1]) + ' points'}</small></div><button data-act="vipsee" data-v="1" ${v === 20 ? 'disabled' : ''} aria-label="Next level">${AR(1)}</button></div>
        ${rows.map(r => `<div class="vr ${r.k ? 'pk' : ''}">${r.i}<span>${r.t}</span>${r.w ? '<em>NEW</em>' : ''}<b>${r.x}</b></div>`).join('')}</div>
      <p class="vnote">100 points for each $1 you spend, and up to 200 a day for logging in. Your level never goes down. Building, research and training keep the speed they started with.</p></div>`; };
  A.vip = () => { v = C.vipLv(); C.ui.closeAll(); C.ui.open('VIP', page, { foot: () => `<div class="vft"><button class="pill17" data-act="vipadd"><b>${C.vipOn() ? 'Add VIP time' : 'Activate VIP'}</b></button></div>` }); };
  A.vipsee = d => { v = Math.max(1, Math.min(20, v + +d)); C.ui.refresh(); };
  A.vipadd = () => C.ui.open('VIP time', () => { const on = C.vipOn(), g = C.acct().gold;
    return `<div class="uc uc17"><div class="top"><div class="pic pic13"><span class="pa" style="display:block">${vBadge(C.vipLv())}</span></div><div class="ttl"><b>VIP time</b><div class="lv">VIP ${C.vipLv()}</div></div><button class="xbtn" data-act="back" aria-label="Close">✕</button></div><div class="desc"><span>Your bonuses run while VIP is on. Time adds up.</span></div>
      <div class="tbl">${C.VIP.COST.map(([d, c], i) => `<div class="aw">${vTile(d + 'd', i)}<span>${d} day${d > 1 ? 's' : ''}</span><button class="pill17 ${c > g ? 'no' : ''}" data-act="vipbuy" data-v="${i}"><b>${C.kCoin(20)}${full(c)}</b></button></div>`).join('')}
      <div class="aw">${C.storeArt('')}<span>Program Pass<small>30 days of VIP and a share every day</small></span>${C.ppActive() ? '<button class="pill17 own" disabled><b>Active</b></button>' : '<button class="pill17 go" data-act="vippass"><b>Go</b></button>'}</div></div></div>`; }, { modal: true });
  A.vipbuy = i => { const [d, c] = C.VIP.COST[+i]; if (C.acct().gold < c) return C.openMissing ? C.openMissing('coins', c) : C.toast('Not enough Coins');
    C.confirm('Buy VIP time?', `<p>Use <b>${full(c)}</b> Coins for ${d} day${d > 1 ? 's' : ''} of VIP?</p>`, 'Buy', 'vipbuyok', i); };
  A.vipbuyok = i => { const [d, c] = C.VIP.COST[+i]; { if (C.acct().gold < c) return C.toast('Not enough Coins'); C.acct().gold -= c; C.vipTime(d); C.save(); while (C.ui.topTitle() && C.ui.topTitle() !== 'VIP') C.ui.back(); C.toast(`VIP is on: ${d} day${d > 1 ? 's' : ''} added`); C.ui.refresh(); C.render(); } };
  A.vippass = () => { C.ui.closeAll(); C.openStoreAt('passes'); };

  // ================= the four building packs (SPEC_VIP_v2 s4) =================
  const PK = [['bpk1', 'Building Pack', '$4.99', 1, { gold: 550, spb5: 42, spb60: 4, crb2: 4 }, '500', 'Elite', 7.5], ['bpk2', 'Pro Building Pack', '$9.99', 1, { gold: 1200, spb5: 48, spb60: 5, spb180: 2, crb2: 8 }, '1K', 'Elite', 15],
    ['bpk3', 'Elite Building Pack', '$49.99', 1, { gold: 6000, spb5: 120, spb60: 14, spb180: 9, spb480: 3, crb2: 40 }, '5K', 'Epic', 75], ['bpk4', 'Ultra Building Pack', '$99.99', 2, { gold: 12000, spb5: 192, spb60: 22, spb180: 16, spb480: 8, crb2: 80 }, '10K', 'Legendary', 150]];
  const CC = [['#64748b', '#e2e8f0', '#94a3b8', '#334155'], ['#2563eb', '#dbeafe', '#60a5fa', '#1d4ed8'], ['#9333ea', '#f3e8ff', '#b66bf2', '#7e22ce'], ['#f59e0b', '#fff7d6', '#f7b733', '#b45309']];
  delete C.PACKS.packBuild;   // the old $2.99 Building Pack
  C.BPACKS = PK; C.WEEKLY.splice(0, C.WEEKLY.length, ...PK.map(p => ({ id: p[0], icon: '🔨', name: p[1], r: p[4], price: p[2], lim: p[3], tag: p[6], bp: 1 })), ...C.WEEKLY.filter(w => w.id !== 'wk_build'));   // they replace Builder week
  const pick = (r, ks) => Object.fromEntries(ks.filter(k => r[k]).map(k => [k, r[k]])), SPB = ['spb5', 'spb60', 'spb180', 'spb480'], ktile = s => s.replace('class="vtile"', 'class="ktile"');
  const leftOf = p => { const M = C.meta(), n = M.wk === C.weekKey117() ? (M.wbuy || {})[p[0]] || 0 : 0; return Math.max(0, p[3] - n); };
  C.bpHTML = () => `<h3 class="jh" id="bps">Building packs <small class="tmrw17">new every Monday</small></h3>` + PK.map((p, t) => { const l = leftOf(p), r = p[4];
    return `<div class="bp ${l ? '' : 'out'}" style="--c:${CC[t][0]};--c1:${CC[t][1]};--c2:${CC[t][2]};--t:${CC[t][3]}"><div class="art">${packArt(t)}</div><div class="bd"><h4>${p[1]}</h4><div class="tl">${C.itemTiles(pick(r, ['gold', 'crb2']))}<span class="itk">${ktile(vTile(p[5], 1))}</span></div><div class="tl t2">${C.itemTiles(pick(r, SPB))}</div><div class="ft"><small>${l} left of ${p[3]}</small>${l ? C.pill(p[2], 'buyweekly', p[0]) : '<button class="pill17 own" disabled><b>Sold out</b></button>'}</div></div></div>`; }).join('');
  { const o = C.buyPop117; C.buyPop117 = (a, id) => { const t = a === 'buyweekly' ? PK.findIndex(p => p[0] === id) : -1; if (t < 0) return o(a, id); const p = PK[t], r = p[4], l = leftOf(p); if (!l) { C.toast('Purchase limit reached this week'); return true; }
    const row = (tiles, txt) => `<div class="tr tr17"><span class="k">${tiles}<em>${txt}</em></span></div>`;
    C.buyPopup({ title: p[1], pic: packArt(t, 'pa'), lv: `${l} left of ${p[3]} this week`, desc: 'Arrives in your Inventory.', price: p[2], act: 'buyweekly', v: id,
      body: `<div class="sh17">You get</div>${row(C.itemTiles({ gold: r.gold }), full(r.gold) + ' Coins')}${row(C.itemTiles(pick(r, SPB)), `Speed-ups<small>${p[7]} hours in all</small>`)}${row(C.itemTiles({ crb2: r.crb2 }), `${r.crb2} Rare Booster Crates<small>Each opens for 4 hours of Clubhouse $</small>`)}${row(`<span class="itiles"><span class="itk">${ktile(vTile(p[5], 1))}</span></span>`, `${full(C.vipPtsFor(+p[2].slice(1)))} VIP points<small>The usual 100 for each $1</small>`)}` }); return true; }; }
  C.vTile = vTile; C.vBadge = vBadge; C.packArt = packArt;
})(window.CFC);
