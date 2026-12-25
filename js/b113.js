// CLUB FC 1.13 (SCOPE_1.13, FEEDBACK 263-268): the 1.12 playtest changes. Loaded after b110.js, before main.js.
(function (C) {
  const A = C.ACTS;

  // ---------- A-1: available buildings are at Lv 1 (a building that unlocks appears at Lv 1, no first build) ----------
  C.lv1Sync = () => { const car = C.car && C.car(); if (!car || !car.b) return false; let ch = false;
    for (const k in C.BUILDINGS) if (!(car.b[k] > 0) && !C.locked(k, car) && !C.inQueue(k)) { car.b[k] = 1; ch = true; }
    if (ch) C.save(); return ch; };
  // QA-222: a club captain is always picked (the starter with the most Leadership), so the board never says "none"
  C.capSync = () => { const car = C.car && C.car(); if (!car || !car.squad || !C.matchCaptain) return; const cur = C.P((car.captains || [])[0]);
    if (!cur || !car.squad.includes(cur)) { const m = C.P(C.matchCaptain()); if (m) { car.captains = [m.id].concat((car.captains || []).slice(1).filter(id => id !== m.id)); C.save(); } } };
  const oRender = C.render; C.render = (...a) => { try { C.lv1Sync(); C.capSync(); } catch (e) { } return oRender(...a); };

  // ---------- A-1: construction sites on locked plots (CONSTRUCTION_SITE_v1.1, A/B/C at random, fixed per plot; FEEDBACK 263) ----------
  const P=(x,y,z=0)=>[120+(x-y)*1.0, 100+(x+y)*.5-z];
  const poly=(pts,fill,stroke='#3f2a14',w=1.4)=>`<polygon points="${pts.map(p=>p.join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const box=(x,y,z,w,d,h,top,left,right)=>poly([P(x,y,z+h),P(x+w,y,z+h),P(x+w,y+d,z+h),P(x,y+d,z+h)],top)+poly([P(x,y+d,z),P(x+w,y+d,z),P(x+w,y+d,z+h),P(x,y+d,z+h)],left)+poly([P(x+w,y,z),P(x+w,y+d,z),P(x+w,y+d,z+h),P(x+w,y,z+h)],right);
  const ground=()=>poly([P(-50,-50),P(50,-50),P(50,50),P(-50,50)],'#c9b38a','#8a6d44',1.6)+poly([P(-50,-50),P(50,-50),P(50,50),P(-50,50)],'url(#sdirt)','none');
  const slab=()=>box(-32,-32,0,64,64,4,'#cbd5e1','#94a3b8','#a3aec2');
  const pole=(x,y,h)=>`<line x1="${P(x,y,4)[0]}" y1="${P(x,y,4)[1]}" x2="${P(x,y,4+h)[0]}" y2="${P(x,y,4+h)[1]}" stroke="#b45309" stroke-width="2.2"/>`;
  const bar=(x1,y1,x2,y2,z)=>`<line x1="${P(x1,y1,z)[0]}" y1="${P(x1,y1,z)[1]}" x2="${P(x2,y2,z)[0]}" y2="${P(x2,y2,z)[1]}" stroke="#d97706" stroke-width="1.8"/>`;
  const scaff=(h=40)=>{let s='';const c=[[-30,-30],[30,-30],[30,30],[-30,30],[0,-30],[30,0]];c.forEach(([x,y])=>s+=pole(x,y,h));[14,26,38].filter(z=>z<=h+4).forEach(z=>{s+=bar(-30,-30,30,-30,z)+bar(30,-30,30,30,z)+bar(-30,30,30,30,z)+bar(-30,-30,-30,30,z);});
   [14,26,38].filter(z=>z<=h+4).forEach(z=>s+=box(26,-30,z-1.5,6,60,1.5,'#a16207','#854d0e','#92400e'));return s;};
  const bricks=(x,y)=>{let s='';for(let i=0;i<3;i++)for(let j=0;j<2;j++)s+=box(x+i*5,y+j*4,0,5,4,3,'#dc6b4a','#a3402a','#b9533a');return s+box(x,y,3,10,4,3,'#dc6b4a','#a3402a','#b9533a');};
  const planks=(x,y)=>box(x,y,0,4,22,2,'#e8c48a','#b8894a','#c99a5a')+box(x+4.5,y,0,4,22,2,'#e8c48a','#b8894a','#c99a5a')+box(x+2,y,2,4,22,2,'#f0d29c','#b8894a','#c99a5a');
  const cabin=(x,y)=>box(x,y,0,14,26,14,'#e2e8f0','#64748b','#94a3b8')+poly([P(x+14,y+6,4),P(x+14,y+12,4),P(x+14,y+12,10),P(x+14,y+6,10)],'#93c5fd','#334155',1);
  const frame=()=>{let s=box(-28,-28,4,56,56,3,'#d6d3d1','#a8a29e','#bfbab4');[[-28,-28],[28,-28],[28,28],[-28,28],[0,-28],[28,0],[0,28],[-28,0]].forEach(([x,y])=>s+=`<line x1="${P(x,y,7)[0]}" y1="${P(x,y,7)[1]}" x2="${P(x,y,40)[0]}" y2="${P(x,y,40)[1]}" stroke="#64748b" stroke-width="3"/>`);
   s+=poly([P(-28,-28,40),P(28,-28,40),P(28,28,40),P(-28,28,40)],'none','#64748b',2.6);s+=poly([P(-28,-28,22),P(28,-28,22),P(28,28,22),P(-28,28,22)],'none','#64748b',2.2);return s;};
  const sign=(x,y)=>`<line x1="${P(x,y)[0]}" y1="${P(x,y)[1]}" x2="${P(x,y,16)[0]}" y2="${P(x,y,16)[1]}" stroke="#475569" stroke-width="2"/>`+poly([P(x-7,y,13),P(x+7,y,13),P(x+7,y,22),P(x-7,y,22)],'#facc15','#854d0e',1.2)+`<text x="${P(x,y,17)[0]}" y="${P(x,y,17)[1]+2}" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="6" fill="#422006">SOON</text>`;
  const defs=`<defs><pattern id="sdirt" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".8" fill="#a68b5b"/><circle cx="6" cy="5" r=".7" fill="#b89c6a"/></pattern></defs>`;
  
  const SITES = [() => ground() + slab() + scaff(38) + bricks(-44, 24) + planks(34, -46) + sign(-40, -8),
    () => ground() + slab() + cabin(-44, -44) + bricks(8, 10) + bricks(20, -14) + planks(-10, 26) + sign(40, 30),
    () => ground() + frame() + bricks(-46, 22) + planks(36, -44) + sign(-42, -12)];
  const siteCache = {};
  C.siteFor = k => { let h = 0; for (const ch of String(k)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h % 3; };   // random but fixed for each plot
  C.siteArt = (I, k, x, y, sz) => { const n = C.siteFor(k), art = siteCache[n] || (siteCache[n] = defs + SITES[n]());
    const L = I.P(x, y + sz, 0), R = I.P(x + sz, y, 0), s = (R[0] - L[0]) / 200;
    return `<g class="csite" transform="translate(${(L[0] - 20 * s).toFixed(1)} ${(L[1] - 100 * s).toFixed(1)}) scale(${s.toFixed(4)})">${art}</g>`; };
})(window.CFC);

// ---------- A-5 (QA-235-237, 254; FEEDBACK 264 #7, 267, 268): Main and Side tasks; claimable first; Next step = the task bar ----------
(function (C) {
  const A = C.ACTS, E = () => C.ECON.side || { gold: 1, cash: [[20, 50], [10, 20], [0, 10]] };
  // the old "Win a match" / "Win 3 matches" Main tasks become incremental Side tasks (Win 1, Win 2, Win 3 ...)
  ['win', 'wins3'].forEach(id => { const i = C.MAIN.findIndex(t => t[0] === id); if (i >= 0) C.MAIN.splice(i, 1); });
  C.sideReward = () => { const hq = C.level('hq'), row = E().cash.find(([lv]) => hq >= lv); return { gold: E().gold, cash: row ? row[1] : 10 }; };
  const ST = () => { const M = C.meta(); if (!M.side) M.side = { b: {}, c: {}, base: {} }; return M.side; };
  const ms = k => (C.meta().ms && C.meta().ms[k]) || 0;
  const COUNTERS = [['win', '🏆', n => `Win ${n} match${n > 1 ? 'es' : ''}`, 'prematch', ''], ['match', '⚽', n => `Play ${n} match${n > 1 ? 'es' : ''}`, 'prematch', ''],
    ['research', '📋', n => `Start ${n} research${n > 1 ? ' jobs' : ''}`, 'playbook', ''], ['train', '🏋️', n => `Start ${n} training plan${n > 1 ? 's' : ''}`, 'tab', 'squad'],
    ['collect', '💵', n => `Collect income ${n} time${n > 1 ? 's' : ''}`, 'tab', 'campus']];
  // every side task: a building's next level (each level its own task: 5 upgrades = 5 rewards), and the counters above
  C.sideTasks = () => { const car = C.car(); if (!car) return []; const S = ST(), out = [];
    for (const k in C.BUILDINGS) { if (C.locked(k, car)) continue; if (S.b[k] == null) S.b[k] = C.level(k);
      const to = S.b[k] + 1; if (to > C.topLevel(k)) continue; const d = C.BUILDINGS[k];
      out.push({ id: 'b:' + k, icon: d.icon, text: `Upgrade ${k === 'med' ? '' : 'the '}${d.name} to Lv ${to}`, done: C.level(k) >= to, go: ['dgo', k], prog: [Math.min(C.level(k), to), to] }); }
    COUNTERS.forEach(([k, ic, txt, a, v]) => { if (S.base[k] == null) S.base[k] = ms(k); const n = (S.c[k] || 0) + 1, have = ms(k) - S.base[k];
      out.push({ id: 'n:' + k, icon: ic, text: txt(n), done: have >= n, go: [a, v], prog: [Math.min(have, n), n] }); });
    return out.sort((a, b) => b.done - a.done); };
  C.sideReady = () => C.sideTasks().filter(t => t.done).length;
  C.sideClaim = id => { const t = C.sideTasks().find(x => x.id === id); if (!t || !t.done) return null; const S = ST(), [kind, k] = id.split(':');
    if (kind === 'b') S.b[k]++; else S.c[k] = (S.c[k] || 0) + 1; const r = C.sideReward(); C.giveReward(r); C.save(); return r; };

  // one logic for the campus task bar and Home's Next step: claimable first (Main, Side, Daily), then Pre-season and the promotion deadline,
  // then Home's most useful next action
  const oStrip = C.stripTask, oNext = C.nextStep;
  C.stripTask = () => { const car = C.car(); if (!car || C._ns) return null;
    const mt = C.MAIN.find(t => !C.mainDone(t[0]) && t[3](car)); if (mt) return { claim: 1, text: `Claim: ${mt[2]}`, t: mt, kind: 'main' };
    const sd = C.sideTasks().find(x => x.done); if (sd) return { claim: 1, text: `Claim: ${sd.text}`, side: sd.id, kind: 'side' };
    const L = C.daily(), di = L.findIndex(t => t.n >= t.goal && !t.claimed && t.id !== 'login');
    if (di >= 0) return { claim: 1, text: `Claim: ${L[di].def[2]}`, daily: di, kind: 'side' };
    if (car.pre || (C.deadlineOpen && C.deadlineOpen())) { const st = oStrip(); if (st) return Object.assign({ kind: 'main' }, st); }
    C._ns = 1; let ns = null; try { ns = oNext(); } finally { C._ns = 0; }
    if (ns) return { text: String(ns[1]).replace(/\.$/, ''), icon: ns[0], go: () => C.act(ns[2], ns[3]), kind: ns[2] === 'dgo' || ns[2] === 'playbook' ? 'main' : 'side' };
    return oStrip(); };
  C.nextStep = () => { const st = C.stripTask(); if (!st) return oNext();
    return [st.claim ? '🎯' : st.icon || '👉', st.text + (/[.!?]$/.test(st.text) ? '' : '.'), 'taskgo', '']; };
  const oGo = A.taskgo; A.taskgo = () => { const st = C.stripTask(); if (st && st.claim && st.side) { const strip = C.$('.taskstrip'), from = strip ? strip.getBoundingClientRect() : null, r = C.sideClaim(st.side);
      if (r) { C.render(); C.flyRewards(r, from); } return; } return oGo(); };
  A.sideclaim = (v, el) => { const from = el && el.getBoundingClientRect ? el.getBoundingClientRect() : null, r = C.sideClaim(v); if (r) { C.ui.refresh(); C.render(); C.flyRewards(r, from); } };
  A.sidego = v => { const t = C.sideTasks().find(x => x.id === v); if (!t) return; C.ui.closeAll(); C.act(t.go[0], t.go[1]); };
  C.sideHTML = () => { const L = C.sideTasks(), r = C.sideReward();
    return `<p class="note" style="margin-top:0">Small rewards for everything you do on campus. Each one pays ${C.rwText ? C.rwText(r) : '1 Coin and a little Booster $'}.</p>` +
      L.map(t => `<div class="mrow2"><div class="mh"><span class="tico">${C.taskIco(t.icon)}</span><b>${C.esc(t.text)}</b><small class="mprog">${t.prog[0]}/${t.prog[1]}</small></div><div class="mb">${C.itemTiles(r)}${t.done ? `<button class="btn sm2 claim" data-act="sideclaim" data-v="${t.id}">Claim</button>` : `<button class="btn sm2 go" data-act="sidego" data-v="${t.id}">Go</button>`}</div></div>`).join(''); };
})(window.CFC);

// ---------- A-9 (QA-255; FEEDBACK 264 #12, 266): Director messages pop up; Settings → All / Important / None ----------
(function (C) {
  const A = C.ACTS, IMPORTANT = /season|objective|goal|promot|deadline|welcome|tournament|championship|national|division/i;
  C.dirMode = () => C.acct().dirPop || 'all';
  const shows = x => { const m = C.dirMode(); return m === 'all' || (m === 'important' && IMPORTANT.test(x.title + ' ' + (x.body || ''))); };
  const oMail = C.mail; C.mail = (f, icon, title, body, r) => { const out = oMail(f, icon, title, body, r); if (f === 'director') { const x = C.meta().inbox[0]; if (x && x.title === title && shows(x)) { x.pop = 1; C.save(); } } return out; };
  C.dirNext = () => (C.meta().inbox || []).find(x => x.f === 'director' && x.pop && !x.read && shows(x));   // the setting applies to messages already waiting too
  C.dirShow = () => { if (!C.car() || (C.ui.isOpen && C.ui.isOpen()) || (C.matchLive && C.matchLive())) return false; const x = C.dirNext(); if (!x) return false;
    x.read = true; delete x.pop; C.save();
    C.ui.open('From the Director', () => `<div class="dirpop"><div class="dirhd"><span class="dirface">${C.adFace ? C.adFace() : ''}</span><div><b>${C.esc(x.title)}</b><small>${C.esc(C.AD ? C.AD.name + ' · ' + C.AD.title : 'Athletic Director')}</small></div></div>
      <div class="dirbody">${x.body}</div>${x.r ? `<div class="mrw">${C.itemTiles(x.r)}</div>` : ''}
      <div class="dirbt"><button class="btn sec2" data-act="dirinbox">Inbox</button><button class="btn pri" data-act="close">Got it</button></div></div>`, { popup: true });
    return true; };
  A.dirinbox = () => { C.ui.closeAll(); C.act('inboxdir'); };
  A.dirmode = v => { C.acct().dirPop = v; C.save(); C.ui.refresh(); };
  setInterval(() => { try { C.dirShow(); } catch (e) { } }, 1500);
})(window.CFC);

// ---------- A-8 (QA-229, 253; FEEDBACK 264 #2): claiming from a list ticks the tiles and flies the rewards ----------
(function (C) {
  const A = C.ACTS;
  // items fly to the Inventory button (bottom right), currencies to their counter (the 1.12 flyRewards handles currencies)
  const oFly = C.flyRewards; C.flyRewards = (r, from) => { if (!from || !r) return; const cur = {}, items = {};
    Object.keys(r).forEach(k => (['cash', 'cp', 'gold'].includes(k) ? cur : items)[k] = r[k]);
    if (Object.keys(cur).length) oFly(cur, from);
    const inv = C.$('[data-act="inventory"]'); if (!inv || !Object.keys(items).length) return; const tr = inv.getBoundingClientRect();
    Object.keys(items).forEach((k, ki) => { const el = document.createElement('div'); el.className = 'flyr flyi'; el.innerHTML = C.itemTiles({ [k]: items[k] });
      const x0 = from.left + from.width / 2 - 20, y0 = from.top + from.height / 2 - 20; el.style.left = x0 + 'px'; el.style.top = y0 + 'px'; (document.getElementById('app') || document.body).appendChild(el);
      setTimeout(() => { el.style.transition = 'transform .7s cubic-bezier(.5,0,.7,1), opacity .7s'; el.style.transform = `translate(${tr.left + tr.width / 2 - x0 - 20}px,${tr.top + tr.height / 2 - y0 - 20}px) scale(.4)`; el.style.opacity = '.3'; }, 120 + ki * 90);
      setTimeout(() => { el.remove(); inv.classList.remove('bump'); void inv.offsetWidth; inv.classList.add('bump'); }, 900 + ki * 90); }); };
  // the Inbox: no toast; the tiles get the tick, then the rewards fly
  A.mclaim = v => { const x = C.meta().inbox.find(m => m.id === v); if (!x || !x.r || x.claimed) return; const t = C.$('.mail .mrw'), from = t ? t.getBoundingClientRect() : null;
    x.claimed = true; x.read = true; C.giveReward(x.r); C.save(); C.ui.refresh(); C.render(); C.flyRewards(x.r, from); };
})(window.CFC);

// ---------- A-2 (QA-219, 223, 225, 249, 250; FEEDBACK 264 #1): iOS sizing. The game is laid out for 440 px; a narrower phone shows it a
// little smaller (CSS zoom on #app) instead of wrapping. Settings → Display size: Auto (default) or Normal, and a diagnostic line ----------
(function (C) {
  const A = C.ACTS, LAYOUT = 440;
  C.uiScale = () => { let mode = 'auto'; try { mode = C.acct().uiSize || 'auto'; } catch (e) { } const w = window.innerWidth;
    return mode === 'normal' || w >= LAYOUT ? 1 : Math.max(.88, Math.round(w / LAYOUT * 1000) / 1000)   /* 1.13.03 (QA-270, FEEDBACK 271): shrink no further than 88%; screens reflow to fit */; };
  // 1.13.03 (QA-272, 273): with zoom, iOS kept the app's unzoomed height, so the page scrolled (top bar cut off, spare space below).
  // Size the app exactly (screen ÷ zoom, in its own units) and lock the page so it can't scroll.
  C.applyScale = () => { const app = document.getElementById('app'); if (!app) return; const s = C.uiScale(), vv = window.visualViewport, W = innerWidth, H = vv ? vv.height : innerHeight;
    if (s === 1) { app.style.zoom = ''; app.style.width = ''; app.style.height = ''; app.style.right = ''; app.style.bottom = ''; }
    else { app.style.zoom = s; app.style.width = (W / s) + 'px'; app.style.height = (H / s) + 'px'; app.style.right = 'auto'; app.style.bottom = 'auto'; app.style.maxWidth = 'none'; }
    const r = document.documentElement; r.style.setProperty('--uis', s); r.style.overflow = 'hidden'; document.body.style.overflow = 'hidden'; window.scrollTo(0, 0); };
  if (window.visualViewport) window.visualViewport.addEventListener('resize', () => C.applyScale());
  window.addEventListener('resize', () => C.applyScale()); window.addEventListener('orientationchange', () => setTimeout(C.applyScale, 200));
  document.addEventListener('DOMContentLoaded', () => C.applyScale()); setTimeout(() => C.applyScale(), 0);
  A.uisize = v => { C.acct().uiSize = v; C.save(); C.applyScale(); C.ui.refresh(); };
  C.diagLine = () => { const fs = getComputedStyle(document.body).fontSize, tsa = getComputedStyle(document.documentElement).webkitTextSizeAdjust || getComputedStyle(document.documentElement).textSizeAdjust || '';
    return `Screen ${window.innerWidth} × ${window.innerHeight} pt · scale ${window.devicePixelRatio}× · UI ${Math.round(C.uiScale() * 100)}% · text ${fs}${tsa ? ' · adjust ' + tsa : ''} · ${navigator.standalone ? 'Home Screen app' : 'browser'}`; };
})(window.CFC);

// ---------- A-4: tap-ring glyphs for Matchday and Program; the water tower's ring (QA-214, 215, 256) ----------
(function (C) {
  const A = C.ACTS;
  if (C.kRingG) {
    C.kRingG.match = C.kGlyph('match', 24).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '').replace(/currentColor/g, '#fff').replace(/"#fff"(?=[^>]*stroke-width="1)/, '"#fff"');
    C.kRingG.program = '<path d="M6.5 3.5v17" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><path d="M7.3 4.5h12l-3.2 4.2 3.2 4.3h-12z" fill="#fff"/>';
  }
  A.towersel = () => { if (C.mapDragged && C.mapDragged()) return; C.selB = C.selB === 'tower' ? null : 'tower'; C.redrawMap(); };
})(window.CFC);

// ---------- A-4 (QA-216, 217; icon sheet v8): campus bubbles. One at most per building: complete → collect → idle / ready → upgrade arrow ----------
(function (C) {
  const W2 = 'stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"';
  const G = { tick: `<path d="M5.5 12.5l4.3 4.3 8.7-9.6" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    bang: '<rect x="10.4" y="4" width="3.2" height="10.5" rx="1.6" fill="#fff"/><circle cx="12" cy="18.6" r="2" fill="#fff"/>',
    team: '<circle cx="8.5" cy="8" r="3" fill="#fff"/><path d="M3 19c.3-4 2.5-6.3 5.5-6.3s5.2 2.3 5.5 6.3z" fill="#fff"/><circle cx="15.5" cy="8.8" r="2.6" fill="#fff" opacity=".85"/><path d="M13.6 13.2c.6-.3 1.2-.4 1.9-.4 2.6 0 4.6 2 4.9 5.6h-5" fill="#fff" opacity=".85"/>' };
  const mini = (c, inner) => `<circle cx="18.2" cy="18.2" r="5.3" fill="${c}" stroke="#fff" stroke-width="1.6"/>${inner}`;
  const PIN = () => ({ done: ['#22c55e', G.tick], resready: ['#1d4ed8', `<g transform="translate(1 1) scale(.82)">${C.kRingG.book}</g>` + mini('#22c55e', '<path d="M15.8 18.3l1.6 1.6 3-3.2" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/>')],
    residle: ['#f59e0b', G.bang], trainidle: ['#e8772e', `<g transform="translate(1 1) scale(.82)">${C.kRingG.train}</g>` + mini('#f59e0b', '<rect x="17.4" y="14.8" width="1.6" height="4.2" rx=".8" fill="#fff"/><circle cx="18.2" cy="20.9" r=".9" fill="#fff"/>')],
    session: ['#22c55e', G.team], gear: ['#0e7490', C.kRingG.kit],
    resrun: ['#1d4ed8', '<circle cx="12" cy="13" r="7.6" fill="none" stroke="#fff" stroke-width="2.3"/><path d="M12 9v4.4l2.8 1.8" stroke="#fff" stroke-width="2.1" fill="none" stroke-linecap="round"/>'],
    trainrun: ['#e8772e', '<circle cx="12" cy="13" r="7.6" fill="none" stroke="#fff" stroke-width="2.3"/><path d="M12 9v4.4l2.8 1.8" stroke="#fff" stroke-width="2.1" fill="none" stroke-linecap="round"/>'] });
  // a white map pin, the kit's coloured disc and glyph (centred on 0,0 at the pin's tip - 26)
  C.pinSVG = kind => { const [c, g] = PIN()[kind] || PIN().done;
    return `<g transform="translate(0 -14)"><path d="M0 14l-6-8h12z" fill="#0f172a"/><circle r="12.5" fill="#0f172a"/><path d="M0 12.6l-5-7h10z" fill="#fff"/><circle r="11.3" fill="#fff"/><circle r="8.8" fill="${c}"/><g transform="translate(-6.6 -6.6) scale(.55)">${g}</g></g>`; };
  C.campusPin = k => { const car = C.car(); if (!car || !C.level(k)) return null;
    // 1.13.02 (QA-265): one bubble per research queue and per training slot: ready (tick), running (timer), idle ("!")
    if (k === 'lab' && C.pbSlots) { const q = car.pbq || [], n = Math.max(C.pbSlots(), q.length), out = [];
      for (let i = 0; i < n; i++) { const r = C.laneItem ? C.laneItem(q, i) : q[i]; out.push(!r ? { kind: 'residle', act: 'bpop', v: 'playbook' } : r.end <= C.now() ? { kind: 'resready', act: 'pbready', v: '' } : { kind: 'resrun', act: 'bpop', v: 'playbook' }); }
      return C.rot26(out); }
    if (k === 'training' && (car.pre || !C.devOpenSlots)) return null;   // 1.13.03 (QA-287): no training before the season starts
    if (k === 'training' && C.devOpenSlots) { const q = car.devq || [], n = Math.max(C.devOpenSlots(), q.length), out = [];
      for (let i = 0; i < n; i++) { const r = q[i]; out.push(!r ? { kind: 'trainidle', act: 'trainpage', v: '' } : { kind: 'trainrun', act: 'trainpage', v: '' }); }
      return C.rot26(out); }
    if (k === 'med') { const M = C.medState(); if (C.teamN() > 0 && C.teamTired && C.teamTired()) return { kind: 'session', act: 'bpop', v: 'medical' }; }
    if (k === 'workshop' && C.kitReady && C.kitReady()) return { kind: 'gear', act: 'bpop', v: 'gear' };   // 1.29: on the Technology Lab
    return null; };
})(window.CFC);

// ---------- A-4 (QA-233, 234; icon sheets v8 / v8.1): research nodes (Sports football, Economy coin stack; blue open, green complete, grey locked),
// the 18 path glyphs (no emoji in the Playbook), the path badge ----------
(function (C) {
  let U = 0; const uid = () => 'pn' + (U++);
  const W = 'fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
  const KG = k => C.kGlyph(k, 24).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  const shrink = i => `<g transform="translate(1 1) scale(.82)">${i}</g>`;
  const miniClock = c => `<circle cx="18.2" cy="18.2" r="5.3" fill="${c}" stroke="#fff" stroke-width="1.6"/><path d="M18.2 15.6v2.8l1.8 1.1" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
  const miniTag = c => `<path d="M14 15.5l4-3.6 4.8.2.2 4.8-3.6 4-5.4-5.4z" fill="${c}" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/><circle cx="20.6" cy="14.4" r=".9" fill="#fff"/>`;
  const hammer = () => `<g style="color:#fff">${KG('hammer')}</g>`;
  const G = {
  attack: `<path d="M2.5 17.5V6h19v11.5" stroke="#fff" stroke-width="2.2" fill="none" stroke-linejoin="round"/><path d="M4.5 9h15M4.5 12h15M8 7v9M12 7v9M16 7v9" stroke="#fff" stroke-width=".9" opacity=".55"/><circle cx="15" cy="16" r="4.6" fill="#fff" stroke="C" stroke-width="1"/><path d="M15 14.1l1.8 1.3-.7 2.1h-2.2l-.7-2.1z" fill="C"/>`,
  shield: `<path d="M12 3.5l7.5 2.8v5.4c0 4.4-3.2 7.6-7.5 9.1-4.3-1.5-7.5-4.7-7.5-9.1V6.3z" fill="#fff"/><path d="M12 7v10.5" stroke="C" stroke-width="1.6" opacity=".7"/>`,
  poss: `<circle cx="5.5" cy="17.5" r="2.4" fill="#fff"/><circle cx="18.5" cy="17.5" r="2.4" fill="#fff"/><circle cx="12" cy="5.8" r="2.4" fill="#fff"/><path d="M6.8 14.8l3.6-6.3M13.6 8.5l3.6 6.3M8.6 17.5h6.8" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="2.2 1.8"/>`,
  flag: `<path d="M7 20.5V3.8" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><path d="M7.8 4.2l10.4 3.4-10.4 3.8z" fill="#fff"/><path d="M3.5 20.5h10" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`,
  mega: `<path d="M3.5 9.5h3.5l9-5v15l-9-5H3.5z" fill="#fff"/><path d="M7 14.5l1.4 5h2.6l-1.2-4.4" fill="#fff"/><path d="M19 9a3.6 3.6 0 0 1 0 6" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
  drop: `<path d="M12 3.5c3.4 4.3 6 7.5 6 10.6a6 6 0 0 1-12 0c0-3.1 2.6-6.3 6-10.6z" fill="#fff"/><path d="M9.2 14.6a3 3 0 0 0 2.4 2.6" stroke="C" stroke-width="1.5" fill="none" stroke-linecap="round"/>`,
  cap: `<path d="M12 5l10 4.5-10 4.5L2 9.5z" fill="#fff"/><path d="M6.5 12v4c1.6 1.6 3.4 2.3 5.5 2.3s3.9-.7 5.5-2.3v-4L12 14.5z" fill="#fff"/><path d="M20.5 10v5.5" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`,

  note: `<rect x="1.5" y="6" width="21" height="12.5" rx="1.8" fill="#fff"/><rect x="3.4" y="7.9" width="17.2" height="8.7" rx="1" fill="none" stroke="C" stroke-width="1"/><text x="12" y="15.7" text-anchor="middle" font-family="Nunito, Arial, sans-serif" font-weight="900" font-size="10" fill="C">$</text><circle cx="5.6" cy="12.2" r="1" fill="C"/><circle cx="18.4" cy="12.2" r="1" fill="C"/>`,
  bars: `<path d="M5 19.5v-5M9.7 19.5V10M14.3 19.5v-7M19 19.5V5" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>`,
    clock: `<circle cx="12" cy="13" r="7.6" fill="none" stroke="#fff" stroke-width="2.3"/><path d="M12 9v4.4l2.8 1.8" stroke="#fff" stroke-width="2.1" fill="none" stroke-linecap="round"/><path d="M9.6 3.6h4.8" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>`,
  };
  const R = k => C.kRingG[k];
  C.PATHART = () => ({ att: ['#dc2626', G.attack], def: ['#2563eb', G.shield], pos: ['#16a34a', G.poss], set: ['#991b1b', G.flag], mor: ['#db2777', G.mega], con: ['#0891b2', G.drop],
    dev: ['#d97706', R('train')], scout: ['#7c3aed', R('recruit')], acad: ['#1e40af', G.cap], prog: ['#166534', G.note], staff: ['#c026d3', R('staff')],   // 1.13.03: path colours v8.3 (FEEDBACK 272)
    ebt: ['#7b8798', shrink(hammer()) + miniClock('#0ea5e9')], ebc: ['#3f4b5c', shrink(hammer()) + miniTag('#f59e0b')], ert: ['#2563eb', shrink(R('book')) + miniClock('#0ea5e9')],
    erc: ['#1e40af', shrink(R('book')) + miniTag('#f59e0b')], efu: ['#166534', G.note], ean: ['#16a34a', G.bars], ehe: ['#65a30d', shrink(R('med')) + miniClock('#0ea5e9')] });
  const DK = { '#dc2626': '#7f1d1d', '#1d4ed8': '#1e3a8a', '#047857': '#064e3b', '#ea580c': '#7c2d12', '#db2777': '#831843', '#0891b2': '#164e63', '#e8772e': '#7c2d12', '#7c3aed': '#4c1d95', '#4338ca': '#312e81', '#16a34a': '#14532d', '#0e7490': '#164e63', '#475569': '#1e293b', '#0d9488': '#134e4a', '#22c55e': '#14532d' };
  // a flat path badge (branch tiles, slot tiles, lists)
  C.pathBadge = (id, s = 40) => { const a = C.PATHART()[id]; if (!a) return ''; const [col, gl] = a;
    return `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><circle cx="12" cy="12.9" r="11" fill="${DK[col] || '#0f172a'}"/><circle cx="12" cy="12" r="11" fill="${col}"/><g transform="translate(3.6 3.6) scale(.7)">${gl.replace(/"C"/g, `"${col}"`)}</g></svg>`; };
  const TONE = { blue: ['#4a78b0', '#7ea8dc', '#2f5583'], green: ['#5a9e4b', '#8bc57e', '#3d7232'], grey: ['#8e8f92', '#b9babd', '#6b6c6f'] };
  // flat two-tone football, from the reference: dark base, dark centre pentagon, light panels around it, clipped to the circle
  function ballBody(t) {
    const [dk, lt] = TONE[t], cp = uid(), R = 19, rin = R * Math.cos(Math.PI / 5), d = rin * 2 + 7.5;
    const pent = (cx, cy, rot) => Array.from({ length: 5 }, (_, i) => { const a = rot + i * 2 * Math.PI / 5; return `${(cx + R * Math.cos(a)).toFixed(2)},${(cy + R * Math.sin(a)).toFixed(2)}`; }).join(' ');
    const centre = pent(50, 50, -Math.PI / 2);
    const panels = [0, 1, 2, 3, 4].map(k => { const a = -Math.PI / 2 + Math.PI / 5 + k * 2 * Math.PI / 5; return `<polygon points="${pent(50 + d * Math.cos(a), 50 + d * Math.sin(a), a)}" fill="${lt}" stroke="${lt}" stroke-width="5" stroke-linejoin="round"/>`; }).join('');
    return `<defs><clipPath id="${cp}"><circle cx="50" cy="50" r="40"/></clipPath></defs><circle cx="50" cy="50" r="40" fill="${dk}"/><g clip-path="url(#${cp})">${panels}</g><polygon points="${centre}" fill="${dk}" stroke="${dk}" stroke-width="3" stroke-linejoin="round"/>`;
  }
  // flat two-tone coin stack, from the reference: light disc, dark stack with light gaps
  function coinBody(t) {
    const [dk, lt] = TONE[t], seg = (y, h) => `<path d="M30 ${y}v${h}a20 7.5 0 0 0 40 0v-${h}" fill="${dk}"/>`;
    return `<circle cx="50" cy="50" r="40" fill="${lt}"/>${seg(61, 6)}<path d="M30 61a20 7.5 0 0 0 40 0" fill="none" stroke="${lt}" stroke-width="2.6"/>${seg(50, 9)}<path d="M30 50a20 7.5 0 0 0 40 0" fill="none" stroke="${lt}" stroke-width="2.6"/>${seg(37, 11)}<ellipse cx="50" cy="35.5" rx="20" ry="7.5" fill="${dk}"/><path d="M30 37.5a20 7.5 0 0 0 40 0" fill="none" stroke="${lt}" stroke-width="2.6"/>`;
  }
  // 1.13.02 (QA-260, 268): the supplied football / coin stack PNGs; the path glyph centred (smaller on the coin stack so the coins still show)
  function node(kind, t, glyph, gcol, st, lv, max = 10) {
    const C2 = 289.03, frac = t === 'green' ? 1 : t === 'grey' ? 0 : lv / max, file = `img/nodes/${kind === 'ball' ? 'football' : 'coin_stack'}_${t === 'grey' ? 'light_grey' : t}.png`;
    const ring = `<circle cx="50" cy="50" r="46" fill="none" stroke="#1e293b" stroke-width="6" opacity=".8"/>${frac ? `<circle cx="50" cy="50" r="46" fill="none" stroke="${t === 'green' ? '#4ade80' : '#22c55e'}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${(C2 * frac).toFixed(1)} ${C2}" transform="rotate(-90 50 50)"/>` : ''}`;
    const col = t === 'grey' ? '#8e8f92' : gcol, r = 23, sc = r * 2 * .78 / 24;   // 1.13.03 (QA-295): the same bigger glyph on both
    const disc = `<circle cx="50" cy="${50 + 1.4}" r="${r}" fill="#0f172a" opacity=".35"/><circle cx="50" cy="50" r="${r}" fill="${col}" stroke="#fff" stroke-width="2"/><g transform="translate(${50 - 12 * sc} ${50 - 12 * sc}) scale(${sc})">${glyph.replace(/"C"/g, `"${col}"`)}</g>`;
    const pill = `<rect x="31" y="80" width="38" height="17" rx="8.5" fill="${t === 'green' ? '#166534' : '#0f172a'}" stroke="#fff" stroke-width="1.6"/><text x="50" y="92.6" text-anchor="middle" font-family="Teko" font-weight="600" font-size="15" fill="#fff">${t === 'green' ? 'MAX' : `${lv}/${max}`}</text>`;
    const timer = st === 'run' ? `<g transform="translate(70 2)"><circle cx="13" cy="13" r="12" fill="#3b82f6" stroke="#fff" stroke-width="2"/><g transform="translate(3.4 3) scale(.8)">${G.clock}</g></g>` : '';
    return `<svg viewBox="0 0 100 100">${ring}<image href="${file}" x="${kind === 'ball' ? 8 : 3}" y="${kind === 'ball' ? 8 : 3}" width="${kind === 'ball' ? 84 : 94}" height="${kind === 'ball' ? 84 : 94}"/>${disc}${pill}${timer}</svg>`;
  }

  
  // the node for a Playbook key ("att.0", "ebt.2"): football (Sports) or coins (Economy), blue / green / grey, ring, pill, path badge, timer badge
  C.nodeSVG = key => { const [b] = key.split('.'), B = C.PB.find(x => x[0] === b); if (!B) return ''; const t = +key.split('.')[1], n = B[3][t], lv = C.pbLv(key), max = n[3];
    const un = C.pbUnlocked(key) && (!C.ecoLabOK || C.ecoLabOK(key) || lv > 0), q = C.pbInQueue && C.pbInQueue(key), a = C.PATHART()[b] || ['#475569', ''];
    const tone = lv >= max ? 'green' : un || q ? 'blue' : 'grey';
    return node(B[4] === 'eco' ? 'coin' : 'ball', tone, a[1], a[0], q && q.end > C.now() ? 'run' : '', lv, max); };
})(window.CFC);

// ---------- A-3 (QA-230): the description ticker, and the drawn clock for buttons (no ⏱ emoji in popups) ----------
(function (C) {
  C.TMICO = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><circle cx="12" cy="13" r="8.5" fill="none" stroke="#fff" stroke-width="2.6"/><path d="M12 9v4.4l2.8 1.8" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M9.6 2.8h4.8" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>';
  let ran = {};   // 1.22: a redraw (the timer) carries on where the line was
  const tick = () => { const L = document.querySelectorAll('.uc .desc'); if (!L.length) { ran = {}; return; } L.forEach(d => { const s = (d.childNodes.length === 1 && d.firstElementChild) || (() => { const sp = document.createElement('span'); sp.innerHTML = d.innerHTML; d.innerHTML = ''; d.appendChild(sp); return sp; })();
    if (s.dataset.tk) return; s.dataset.tk = 1; const key = d.textContent; ran[key] = ran[key] || Date.now(); const seen = Date.now() - ran[key], over = s.scrollWidth - d.clientWidth; if (over > 4) {   // 1.13.03 (QA-292): loops right to left, pauses at the start, never reverses
      const txt = s.innerHTML, gap = 40; s.innerHTML = `${txt}<span class="tkgap"></span>${txt}`; const w = s.scrollWidth / 2 + gap / 2;
      s.classList.add('tick14');   /* 1.14.01 (QA-301, 314): not 'tk', the Tactics token class (position absolute) */ s.style.setProperty('--dx', -(w) + 'px'); const T = Math.max(5, w / 50); s.style.setProperty('--t', T + 's'); s.style.setProperty('--d', -(seen / 1000) + 's'); if (seen > T * 2000) { s.classList.remove('tick14'); s.innerHTML = txt; } } }); };
  new MutationObserver(() => { try { tick(); } catch (e) { } }).observe(document.documentElement, { childList: true, subtree: true });
})(window.CFC);

// ---------- popups redraw every second (Speed Up): keep their scroll position (QA-218) ----------
(function (C) {
  const oR = C.ui.refresh; C.ui.refresh = (...a) => { const els = [...document.querySelectorAll('.popbody, .pgbody, .modal-bg .uc, .pop-bg .uc')], tops = els.map(e => e.scrollTop);
    const r = oR(...a); const now = [...document.querySelectorAll('.popbody, .pgbody, .modal-bg .uc, .pop-bg .uc')]; now.forEach((e, i) => { if (tops[i]) e.scrollTop = tops[i]; }); return r; };
})(window.CFC);

// ---------- A-3 / A-6 (QA-238-248; POPUP_STYLE_v1): the card builder, team session, multi-buy, Rejuvenate, Medical Room, injured player ----------
(function (C) {
  const A = C.ACTS, AR = '<span class="ar">▶︎</span>';
  C.card13 = o => `<div class="uc${o.cls ? ' ' + o.cls : ''}"><div class="top"><div class="pic pic13">${o.pic || ''}</div><div class="ttl"><b>${o.title}</b><div class="lv">${o.lv || ''}</div>${o.xp ? `<div class="xp">${o.xp}</div>` : ''}</div><button class="xbtn" data-act="close" aria-label="Close">✕</button></div>
    ${o.desc ? `<div class="desc"><span>${o.desc}</span></div>` : ''}<div class="tbl">${(o.rows || []).map(([ic, k, v]) => `<div class="tr"><span class="k">${ic} ${k}</span><span class="v">${v}</span></div>`).join('')}${o.list || ''}${o.costs ? `<div class="costh">${o.costTitle || 'Cost'}</div>${o.costs.map(([ic, t, ok]) => `<div class="cr ${ok ? '' : 'bad'}"><span class="ic">${ic}</span><span class="ct">${t}</span>${ok ? '<b class="ok">✔</b>' : '<b class="no">✖</b>'}</div>`).join('')}` : ''}</div>
    ${o.orig != null ? `<div class="orig"><span></span><span>${o.orig}</span></div>` : '<div style="height:10px"></div>'}<div class="bt${o.btns.length === 1 ? ' one' : ''}">${o.btns.map(([c, h, act, v, dis]) => `<button class="${c}" data-act="${act}" data-v="${v || ''}" ${dis ? 'disabled' : ''}>${String(h).split('<br>').map(x => `<span>${x}</span>`).join('')}</button>`).join('')}</div></div>`;
  const svg24 = (inner, s) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">${inner}</svg>`;
  C.DROP = (s = 20) => svg24('<circle cx="12" cy="12" r="10.5" fill="#06b6d4" stroke="#0e7490" stroke-width="1.6"/><path d="M12 4.5c3 3.8 5.2 6.6 5.2 9.4a5.2 5.2 0 0 1-10.4 0c0-2.8 2.2-5.6 5.2-9.4z" fill="#fff"/>', s);
  const PLUS = '<circle cx="18.6" cy="6" r="4.4" fill="#fff" stroke="#15803d" stroke-width="1.2"/><path d="M17.8 3.6h1.6v1.6H21v1.6h-1.6v1.6h-1.6V6.8h-1.6V5.2h1.6z" fill="#16a34a"/>';
  const GRN = '<circle cx="12" cy="12.9" r="11" fill="#15803d"/><circle cx="12" cy="12" r="11" fill="#22c55e"/>';
  C.SESS = (s = 20) => svg24(GRN + '<g transform="translate(3 3.2) scale(.72)"><circle cx="8.5" cy="8" r="3" fill="#fff"/><path d="M3 19c.3-4 2.5-6.3 5.5-6.3s5.2 2.3 5.5 6.3z" fill="#fff"/><circle cx="15.5" cy="8.8" r="2.6" fill="#fff" opacity=".85"/><path d="M13.6 13.2c.6-.3 1.2-.4 1.9-.4 2.6 0 4.6 2 4.9 5.6h-5" fill="#fff" opacity=".85"/></g>' + PLUS, s);
  C.PHYS = (s = 20) => svg24(GRN + '<g transform="translate(3 3.2) scale(.72)"><path d="M3 15.5c2-1.6 3.8-2.4 6-2.4h3.5a1.6 1.6 0 0 1 0 3.2H9.8" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 19.5l3-1.6h6.4c1.6 0 3-.6 4.2-1.8l3.6-3.6a1.5 1.5 0 0 0-2.1-2.1l-3 2.9" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>' + PLUS, s);
  C.INJX = (s = 20) => `<svg viewBox="0 0 100 100" width="${s}" height="${s}" aria-hidden="true"><circle cx="50" cy="50" r="44" fill="#cc3a3a" stroke="#fff" stroke-width="6"/><path d="M42 26h16v16h16v16H58v16H42V58H26V42h16z" fill="#fff"/></svg>`;   // v8.1: one injury glyph
  C.KITT = (n = '') => C.kTile ? C.kTile('blue', C.kArt.medkit, '', n) : '';
  const coin = (n, s = 15) => `${C.kCoin ? C.kCoin(s) : C.GEM} ${C.full(n)}`;
  const nextIn = () => { const M = C.medState(); return Math.max(1, C.teamEvery() - (M.teamP || 0)); };

  // ----- team session (QA-238, 239) -----
  A.teamsess13 = () => C.ui.open('Team Session', () => { const n = C.teamTired(), free = C.teamN() > 0, cost = C.teamCost(), gold = C.acct().gold;
    return C.card13({ pic: C.SESS(84), title: 'Team Session', lv: `+12 ${C.DROP(22)}`, xp: 'Sports Medicine', desc: 'A recovery session for the whole squad: +12 Freshness for everyone below 100%.',
      rows: [[C.kGlyph ? C.kGlyph('squad', 18) : '', 'Players below 100%', n], [C.DROP(), 'Freshness each', '+12'], [C.SESS(), 'Free sessions', `${C.teamN()} · next in ${nextIn()} match${nextIn() > 1 ? 'es' : ''}`]],
      costs: n ? (free ? [[C.SESS(), 'Free session × 1', true]] : [[C.kCoin ? C.kCoin(20) : C.GEM, `${C.full(gold)} / ${C.full(cost)} (10 × ${n} player${n > 1 ? 's' : ''})`, gold >= cost]]) : null,
      orig: n ? null : 'Everyone is at 100%',   // 1.13.03 (QA-293): left blue Free (or grey "Free in N matches"); right, always, gold Run session · Coins
      btns: [free ? ['upg', 'Free', 'teamfree', '', !n] : ['gry', `Free in ${nextIn()} match${nextIn() > 1 ? 'es' : ''}`, 'teamfree', '', true], ['fin', `Run session<br>${coin(cost)}`, 'teampay', '', !n || gold < cost]] }); }, { modal: true });
  A.teamfree = () => { const M = C.medState(); if (!(C.teamN() > 0) || !C.teamTired()) return; M.teamN--; C.car().squad.forEach(p => p.energy = Math.min(100, p.energy + 12)); C.save(); C.ui.closeAll(); C.toast('+12 Freshness for the squad (free session)'); C.render(); };
  A.teampay = () => { const a = C.acct(), cost = C.teamCost(); if (!C.teamTired()) return; if (a.gold < cost) return C.toast('Not enough Coins'); a.gold -= cost; C.car().squad.forEach(p => p.energy = Math.min(100, p.energy + 12)); C.save(); C.ui.closeAll(); C.toast(`+12 Freshness for the squad (${cost} Coins)`); C.render(); };
  A.teamgo = () => { const r = C.teamSession(); C.ui.closeAll(); C.toast(r === true ? '+12 Freshness for the squad' : r === 'fresh' ? 'Everyone is at 100% already' : 'Not enough Coins'); C.render(); };

  // ----- multi-buy: a 1-10 slider (QA-247; FEEDBACK 264 #10) -----
  let kitN = 1;
  A.buykit13 = () => { kitN = 1; C.ui.open('Recovery Kits', kitHTML, { modal: true }); };
  function kitHTML() { const price = C.TREAT.kit, gold = C.acct().gold, have = (C.car().items && C.car().items.kit) || 0, tot = price * kitN;
    return C.card13({ pic: C.KITT(), title: 'Recovery Kits', lv: `+25 ${C.DROP(22)} each`, xp: `You have ${have}`, desc: 'Give one player +25 Freshness straight away.',
      list: `<div class="slider13"><button class="pm" data-act="kitn" data-v="-1">−</button><input class="kitrange" type="range" min="1" max="10" value="${kitN}"><button class="pm" data-act="kitn" data-v="1">+</button><span class="n">${kitN}</span></div>`,
      costs: [[C.kCoin ? C.kCoin(20) : C.GEM, `${C.full(gold)} / ${C.full(tot)} (${kitN} × ${price})`, gold >= tot]], orig: null,
      btns: [['gry', 'Cancel', 'close'], ['fin', `Buy ${kitN}<br>${coin(tot)}`, 'kitbuy', '', gold < tot]] }); }
  A.kitn = v => { kitN = Math.max(1, Math.min(10, kitN + +v)); C.ui.refresh(); };
  document.addEventListener('input', e => { if (e.target && e.target.classList && e.target.classList.contains('kitrange')) { kitN = +e.target.value; C.ui.refresh(); } });
  A.kitbuy = () => { let got = 0; for (let i = 0; i < kitN; i++) { if (C.buyRecoveryKit() === true) got++; else break; } C.ui.closeAll(); C.toast(got ? `${got} recovery kit${got > 1 ? 's' : ''} bought` : 'Not enough Coins'); C.render(); };

  // ----- Rejuvenate (QA-241): the squad's Freshness and one row each way to refresh -----
  C.openRejuv = () => C.ui.open('Rejuvenate', () => { const car = C.car(), xi = C.tac().xi.map(C.P).filter(Boolean), av = l => Math.round(l.reduce((s, p) => s + p.energy, 0) / (l.length || 1));
    const kits = (car.items && car.items.kit) || 0, free = C.teamN() > 0, n = C.teamTired();
    const lr = (ic, nm, sub, btn) => `<div class="lr13"><span class="tl">${ic}</span><span class="nm">${nm}<small>${sub}</small></span>${btn}</div>`, b = (cls, t, act, v) => `<button class="go13 ${cls}" data-act="${act}" data-v="${v || ''}">${t}</button>`;
    return C.card13({ pic: C.DROP(84), title: 'Rejuvenate', lv: `XI ${av(xi)}%`, xp: `Squad ${av(car.squad.filter(p => !p.inj))}%`, desc: 'Tired players play worse and get injured more often. Friendlies cost half as much Freshness.',
      list: lr(C.SESS(40), 'Team session', n ? `+12 for ${n} below 100%` : 'Everyone is at 100%', b('grn', free ? 'Free' : coin(C.teamCost(), 13), 'teamsess13')) +
        lr(C.KITT(String(kits || '')), 'Recovery kit', `+25 for one player · you have ${kits}`, b('', 'Use', 'tab', 'squad')) +
        lr(C.KITT(), 'Buy kits', `${C.TREAT.kit} Coins each`, b('fin', 'Buy', 'buykit13')) +
        lr(C.kBadge ? C.kBadge('squad', 40) : '', 'Rest a player', '+30 on the bench, +40 out of the squad', b('', 'Squad', 'tab', 'squad')), orig: null, btns: [['upg', 'Close', 'close']] }); }, { modal: true });
  A.rejuv = () => C.openRejuv();

  // ----- the Medical Room (QA-243, 245, 246): one line per player, XI or Sub, the cover; tap a player for the popup -----
  // where a player plays; an injured player keeps the slot they had when they were hurt (the line-up drops them automatically)
  const slotNow = p => { const t = C.tac(), F = C.FORMATIONS[t.form], i = t.xi.indexOf(p.id); return i >= 0 ? { xi: true, i, pos: F[i][0] } : t.bench.includes(p.id) ? { sub: true, pos: p.pos } : { pos: p.pos }; };
  const slotOfP = p => p.inj && p.injury && p.injury.was ? p.injury.was : slotNow(p);
  const oAssign = C.assignInjury; C.assignInjury = (p, r) => { const was = slotNow(p), out = oAssign(p, r); if (p.injury) p.injury.was = was; return out; };
  // the cover: who plays the slot now (if the line-up already replaced them), then the best others for it
  C.coverFor = p => { const s = slotOfP(p); if (!s.xi) return []; const t = C.tac(), car = C.car(), now = t.xi[s.i] && t.xi[s.i] !== p.id ? C.P(t.xi[s.i]) : null;
    const others = car.squad.filter(q => q.id !== p.id && !q.inj && !q.ban && !t.xi.includes(q.id)).map(q => ({ q, r: C.posRating(q, s.pos) })).sort((a, b) => b.r - a.r);
    return (now ? [{ q: now, r: C.posRating(now, s.pos), now: true }] : []).concat(others).slice(0, 3); };
  const tagOf = p => { const s = slotOfP(p); return s.xi ? `<span class="tag13 xi">XI · ${s.pos}</span>` : s.sub ? `<span class="tag13 sub">Sub · ${s.pos}</span>` : `<span class="tag13">Squad · ${p.pos}</span>`; };
  const SEVC = ['#f59e0b', '#ea580c', '#dc2626'];
  C.openMedical = () => C.ui.open('Medical Room', () => { const car = C.car(), M = C.medState(), kits = (car.items && car.items.kit) || 0, free = C.teamN() > 0;
    const xi = C.tac().xi.map(C.P).filter(Boolean), av = l => Math.round(l.reduce((s, p) => s + p.energy, 0) / (l.length || 1));
    const inj = car.squad.filter(p => p.inj).sort((a, b) => (slotOfP(b).xi ? 1 : 0) - (slotOfP(a).xi ? 1 : 0) || b.inj - a.inj);
    const row = p => { const j = p.injury || { name: 'Injury', sev: 0 }, cv = C.coverFor(p)[0];
      return `<button class="inj13" data-act="injpop" data-v="${p.id}"><span class="face">${C.faceOf(p)}${C.INJX(20)}</span><span class="nm"><b>${C.esc(p.fn[0] + '. ' + p.ln)} <span class="sev13" style="background:${SEVC[j.sev] || '#f59e0b'}">${C.INJURY_SEV[j.sev]}</span></b>
        <small>${C.esc(j.name)} · ${j.season ? 'out for the season' : `out ${p.inj} match${p.inj > 1 ? 'es' : ''}`}</small><small>${tagOf(p)}${j.conc ? ' Protocol: can’t be rushed' : j.physio ? ' Physio: 1 match less' : ''}</small></span>
        <span class="cv">Cover<b>${slotOfP(p).xi ? (cv ? C.esc(cv.q.fn[0] + '. ' + cv.q.ln) + ' ' + cv.r : 'None') : 'Not needed'}</b></span></button>`; };
    const all = car.squad.filter(p => !p.inj).sort((a, b) => a.energy - b.energy).slice(0, 8);
    // 1.13.02 (QA-263): Physio · Kits · Team on top, each a button with its own popup; the team session a clear action with its info; Buy kits without a count
    return `<div class="medtop13"><button data-act="medinfo" data-v="physio">${C.PHYS(30)}<b>${M.physio}</b><small>Physio sessions</small></button><button data-act="medinfo" data-v="kits">${C.KITT()}<b>${kits}</b><small>Recovery kits</small></button><button data-act="teamsess13">${C.SESS(30)}<b>${C.teamN()}</b><small>Team sessions</small></button></div>
      <div class="medbtn13"><button class="act13" data-act="teamsess13">${C.SESS(26)}<span>Team session<small>+12 Freshness for all squad players</small></span><em>${free ? 'Free' : coin(C.teamCost(), 14)}</em></button><button class="act13 buy" data-act="buykit13"><span class="kt">${C.KITT()}</span><span>Buy recovery kits<small>+25 Freshness for one player</small></span><em>${coin(C.TREAT.kit, 14)}</em></button></div>
      <h3 class="sec13">Injured · ${inj.length}</h3>${inj.length ? inj.map(row).join('') : '<p class="note">Nobody injured.</p>'}
      <h3 class="sec13">Freshness · XI ${av(xi)}% · lowest first</h3>${all.map(p => `<button class="fr13 ${p.energy < 60 ? 'low' : ''}" data-act="kituse13" data-v="${p.id}"><span class="face">${C.faceOf(p)}</span><span class="nm"><b>${C.esc(p.fn[0] + '. ' + p.ln)}</b>${tagOf(p)}</span><span class="pc">${C.DROP(16)} ${Math.round(p.energy)}%</span></button>`).join('')}<p class="note">Tap a player to use a recovery kit on them (+25).</p>
      <p class="note">Freshness drops when players play and recovers with rest. Concussions and season-ending injuries can’t be shortened.</p>`; });
  // the injured player (QA-245): how much they matter, and the cover at their position
  A.injpop = v => C.ui.open('Injured', () => { const p = C.P(v); if (!p) return '<p class="note">Gone.</p>'; const j = p.injury || { name: 'Injury', sev: 0 }, s = slotOfP(p), cv = C.coverFor(p);
    const started = (p.st && p.st.gs) || p.starts || 0;
    return C.card13({ pic: `<span class="face13">${C.faceOf(p)}${C.INJX(30)}</span>`, title: C.esc(p.fn[0] + '. ' + p.ln), lv: `${p.pos} · ${p.rating}`, xp: `${tagOf(p)} <span class="sev13" style="background:${SEVC[j.sev] || '#f59e0b'}">${C.INJURY_SEV[j.sev]}</span>`,
      desc: `${C.esc(j.name)}: out for ${j.season ? 'the season' : p.inj + ' more match' + (p.inj > 1 ? 'es' : '')}.${j.conc ? ' Protocol: it can’t be rushed.' : ''}`,
      rows: [[C.DROP(), 'Back in', j.season ? 'Next season' : `${p.inj} match${p.inj > 1 ? 'es' : ''}`]],
      list: `<div class="costh">${s.xi ? `Cover at ${s.pos}` : 'Not in the XI: no cover needed'}</div>${cv.map((c, i) => `<div class="lr13 ${i ? '' : 'rec'}"><span class="tl face13s">${C.faceOf(c.q)}</span><span class="nm">${C.esc(c.q.fn[0] + '. ' + c.q.ln)} · ${s.pos} ${c.r}<small>${C.tac().bench.includes(c.q.id) ? 'Bench' : 'Squad'} · Freshness ${Math.round(c.q.energy)}%${c.q.pos !== s.pos ? ' · out of position' : ''}</small></span>${c.now ? '<b class="now13">Playing now</b>' : `<button class="go13" data-act="cover13" data-v="${p.id}|${c.q.id}|${s.i}">Into XI</button>`}</div>`).join('')}
        <div class="medbt13">${C.injButtons(p)}</div>`, orig: null, btns: [['upg', 'Close', 'close']] }); }, { modal: true });
  // QA-264: tap a player to use a kit on them; QA-263 (f): the top boxes open their own popups
  const kitS = s => `<span class="kits13" style="display:inline-block;width:${s}px;height:${s}px;vertical-align:middle">${C.KITT()}</span>`;
  A.kituse13 = v => { const p = C.P(v); if (!p) return; if (p.energy >= 100) return C.toast('Already at 100%');   // 1.13.03 (QA-291): confirm first; 1.13.04 (QA-298): the popup style, kit glyph on top, blue Use kit, gold buy
    C.ui.open('Recovery Kit', () => { const q = C.P(v), car = C.car(), kits = (car.items && car.items.kit) || 0, gold = C.acct().gold, price = C.TREAT.kit, e0 = Math.round(q.energy), e1 = Math.min(100, e0 + 25);
      return C.card13({ pic: C.KITT(), title: 'Recovery Kit', lv: `+25 ${C.DROP(22)}`, xp: `You have ${kits}`, desc: `Use one recovery kit on ${C.esc(q.fn[0] + '. ' + q.ln)}: +25 Freshness straight away. Tired players play worse and get injured more often.`,
        rows: [[`<span class="face13s" style="display:inline-block;width:22px;height:22px;vertical-align:middle">${C.faceOf(q)}</span>`, C.esc(q.fn[0] + '. ' + q.ln), `${q.pos}`], [C.DROP(), 'Freshness', `${e0}% <span class="ar">\u25B6\uFE0E</span> <em>${e1}%</em>`], [kitS(20), 'Kits left after', kits ? `${kits - 1}` : '0 (buy one)']],
        costs: kits ? [[kitS(20), `Recovery Kit × 1 (${kits} owned)`, true]] : [[C.kCoin ? C.kCoin(20) : C.GEM, `${C.full(gold)} / ${C.full(price)}`, gold >= price]], orig: null,
        btns: [['upg', 'Use kit', 'kitgo13', v, !kits], ['fin', `Buy & use<br>${coin(price)}`, 'kitpay13', v, gold < price]] }); }, { modal: true }); };
  A.kitpay13 = v => { if (C.buyRecoveryKit() !== true) return C.toast('Not enough Coins'); A.kitgo13(v); };
  A.kitgo13 = v => { const p = C.P(v), r = C.treat(v, 'kit'); C.ui.back(); C.toast(r === true && p ? `${C.esc(p.ln)}: +25 Freshness` : 'No kit used'); C.ui.refresh(); };
  A.medinfo = v => C.ui.open(v === 'kits' ? 'Recovery Kits' : 'Physio Sessions', () => { const car = C.car(), M = C.medState(), kits = (car.items && car.items.kit) || 0;
    return v === 'kits' ? C.card13({ pic: C.KITT(), title: 'Recovery Kits', lv: `${kits} owned`, xp: `+25 ${C.DROP(18)} for one player`, desc: 'Use one on any player, any time: tap them in the Medical Room or on their card.',
        rows: [[C.DROP(), 'Freshness', '+25 straight away'], [C.kCoin ? C.kCoin(18) : '', 'Price', `${C.TREAT.kit} Coins each`]], list: '<div class="lr13"><span class="nm">Also from Daily tasks, chests, events and the Store</span></div>', orig: null, btns: [['gry', 'Close', 'close'], ['fin', 'Buy kits', 'buykit13']] })
      : C.card13({ pic: C.PHYS(84), title: 'Physio Sessions', lv: `${M.physio} ready`, xp: 'Sports Medicine', desc: 'A physio session takes one match off a minor injury. Concussions can’t be shortened.',
        rows: [[C.PHYS(), 'Free sessions', `+1 every ${C.physioEvery()} matches, up to 3`], [C.INJX(18), 'Use on', 'A minor injury']], orig: null, btns: [['upg', 'Close', 'close']] }); }, { modal: true });
  A.cover13 = v => { const [a, b, si] = v.split('|'), t = C.tac(); let i = t.xi.indexOf(a); if (i < 0) i = +si; if (!(i >= 0)) return; const out = t.xi[i], bi = t.bench.indexOf(b);
    t.xi[i] = b; if (bi >= 0) t.bench[bi] = out && out !== b ? out : a; C.save(); C.ui.closeAll(); C.toast('Into the XI'); C.render(); };
})(window.CFC);

// ---------- A-3 (QA-242): the training plan confirmation in the card style ----------
(function (C) {
  const A = C.ACTS, AR = '<span class="ar">▶︎</span>';
  const oAsk = A.planask; A.planask = v => { const [id, f] = v.split('|'), p = C.P(id); if (!p || f.startsWith('pos:')) return oAsk(v);
    const At = C.attrsOf(p); if (!At[f]) return oAsk(v); const to = Math.min(C.attrCap(p, f), p.a[f] + (p.year <= 2 ? 2 : 1)), tm = C.planTime(p, f), cost = C.planCost(p, f);
    const cone = '<svg viewBox="0 0 24 24" width="22" height="22"><circle cx="12" cy="12" r="10" fill="#e8772e"/><g transform="translate(4 4) scale(.67)">' + C.kRingG.train + '</g></svg>';
    C.ui.open('Training plan', () => C.card13({ pic: `<span class="face13">${C.faceOf(p)}</span>`, title: C.esc(At[f][1]), lv: `${p.a[f]} ${AR} ${to}`, xp: `${C.esc(C.sn(p))} · ${p.pos}`,
      desc: `A training plan on ${C.esc(At[f][1].toLowerCase())}. ${p.year <= 2 ? 'Young players improve fastest: +2 a plan.' : 'Upperclassmen improve slower: +1 a plan.'}`,
      rows: [[At[f][0], C.esc(At[f][1]), `${p.a[f]} ${AR} <em>${to}</em>`]], costs: [[cone, `Training slot free`, C.devFree()]].concat(cost ? [[C.kCash ? C.kCash(20) : '', `${C.full(C.car().cash)} / ${C.full(cost)}`, C.car().cash >= cost]] : []),
      orig: `Original Time: ${C.dur(tm)}`, btns: [['gry', 'Cancel', 'close'], ['upg', `Train<br>${C.TMICO} ${C.dur(tm)}`, 'plan13', v]] }), { modal: true }); };
  A.plan13 = v => { C.ui.closeAll(); C.act('plan', v); };
})(window.CFC);

// ---------- 1.13.01 (QA-227, 233, 248): task and step icons from the kit (no emoji in task lists) ----------
(function (C) {
  const ring = (col, g, s) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><circle cx="12" cy="12.9" r="11" fill="#0f172a" opacity=".35"/><circle cx="12" cy="12" r="11" fill="${col}"/><g transform="translate(3.6 3.6) scale(.7)">${g}</g></svg>`;
  const hammer = s => ring('#475569', `<g style="color:#fff">${C.kGlyph('hammer', 24).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g>`, s);
  const B = (k, s) => C.kBadge(k, s);
  const BLD = new Set(Object.values(C.BUILDINGS).map(d => d.icon).filter(i => i !== C.BUILDINGS.hq.icon));
  C.taskIco = (e, s = 26) => { const R = C.kRingG, RC = C.kRingCol;
    switch (e) {
      case '🏛': case '⚙️': return B('campus', s);
      case '🏗': case '🔨': return hammer(s);
      case '🧢': return B('staff', s);
      case '✉️': case '✍️': return B('recruit', s);
      case '💵': return ring('#166534', '<rect x="1.5" y="6" width="21" height="12.5" rx="1.8" fill="#fff"/><rect x="3.4" y="7.9" width="17.2" height="8.7" rx="1" fill="none" stroke="#166534" stroke-width="1"/><text x="12" y="15.7" text-anchor="middle" font-family="Nunito, Arial, sans-serif" font-weight="900" font-size="10" fill="#166534">$</text><circle cx="5.6" cy="12.2" r="1" fill="#166534"/><circle cx="18.4" cy="12.2" r="1" fill="#166534"/>', s);
      case '📋': case '🔬': return B('playbook', s);
      case '👕': case '👀': case '🪑': return B('squad', s);
      case '🏁': case '⚽': case '🏆': case '⭐': return B('match', s);
      case '🏋️': return ring(RC.orange, R.train, s);
      case '🎞': case '📊': return ring('#334155', R.report, s);
      case '🎁': case '📅': return B('events', s);
      case '⏩': return ring(RC.lgreen, R.speed, s);
      case '🩺': return C.PHYS(s);
      case '👥': return C.SESS(s);
      case '🧴': return `<span style="display:inline-block;width:${s}px;height:${s}px">${C.KITT()}</span>`;
      case '🧾': return B('store', s);
      case '🎯': return ring('#22c55e', '<path d="M5.5 12.5l4.3 4.3 8.7-9.6" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>', s);
      case '🚪': return B('recruit', s);
      case '🎉': return B('events', s);
    }
    if (BLD.has(e)) return hammer(s);
    return /<svg|<i /.test(String(e)) ? e : B('campus', s); };
})(window.CFC);

// ---------- 1.13.03 (QA-284, FEEDBACK 271): staff gender follows the squad (the Athletic Director too); no male / female equivalent to choose ----------
(function (C) {
  C.staffSync = () => { const car = C.car && C.car(); if (!car || !car.gender) return; const f = car.gender === 'w' ? 1 : 0;
    if (C.AD) { C.AD.name = f ? 'Linda Whitfield' : 'Larry Whitfield'; }
    const S = car.staff; if (!S || !C.swapCoach) return; const all = [...(S.list || []), ...(S.market || []), ...(S.cands || [])];
    if (all.some(c => (c.female ? 1 : 0) !== f)) { const save = C.save; C.save = () => { }; try { all.forEach(c => { if ((c.female ? 1 : 0) !== f) C.swapCoach(c.id); }); } finally { C.save = save; } C.save(); } };
  const oFace = C.adFace; C.adFace = () => { const car = C.car && C.car(), col = C.college ? C.college() : { c1: '#334155', c2: '#fff' };
    if (!car || car.gender === 'w' || !window.faceV4) return oFace ? oFace() : '';
    return `<svg viewBox="24 12 72 72" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">${window.faceV4({ skin: '#e8b796', hair: '#5a3b24', eyes: '#3b6e9e', style: 'sidepart', female: 0, beard: 'stubble', grey: .5, role: 'coach', age: 54, k1: col.c1, k2: col.c2 })}</svg>`; };
  const oR = C.render; C.render = (...a) => { try { C.staffSync(); } catch (e) { } return oR(...a); };
})(window.CFC);
