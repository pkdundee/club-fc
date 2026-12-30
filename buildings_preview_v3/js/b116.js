/* CLUB FC 1.16 module (SCOPE_1.16, "the world"): the new faces, coaches as heroes, the squad mix by region,
   names that follow a player's background, regional colleges on the map, and the carried-over save. */
(function () {
  const C = window.CFC, A = C.ACTS;
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const wp = (r, o) => { let t = 0; for (const k in o) t += o[k]; let x = r() * t; for (const k in o) { x -= o[k]; if (x <= 0) return k; } return Object.keys(o)[0]; };
  C.hashStr = s => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // ================= 1. the approved faces (sheet v2.3, 2 Dec) =================
  // groups: light = white, olive = Hispanic, lbrown = light brown, ea = Asian, dark = black. Cosmetic only: never affects attributes.
  C.SKIN5 = { light: ['#f4d0b5', '#f1c9a5', '#efc4a4', '#e8b796'], olive: ['#efcba8', '#e8c09a', '#e0b48c', '#d9a87f', '#c68a5e', '#c08a63'], lbrown: ['#c4916a', '#b98458', '#a56f48'],
    dark: ['#966040', '#8d5a3b', '#84532f', '#6b3e26'], ea: ['#f1d2b6', '#efd2b4', '#e8c4a0'] };
  const HC = { black: '#0f0b08', 'dark brown': '#2b1a10', brown: '#5a3b24', 'light brown': '#8a5a2b', auburn: '#7a2e14', ginger: '#c2601e', 'dark blonde': '#c8964a', blonde: '#e3c27a' };
  C.look5 = (r, female, coach, age, grp) => {
    const tone = grp || 'light', skin = pick(r, C.SKIN5[tone]), tex = tone === 'dark';
    // ginger about 1 in 30 of a squad (about 7% of white players)
    const hair = tone === 'light' ? HC[wp(r, { black: 6, 'dark brown': 27, brown: 27, 'light brown': 16, auburn: 4, ginger: 7, 'dark blonde': 8, blonde: 5 })] : tone === 'olive' || tone === 'lbrown' ? HC[wp(r, { black: 45, 'dark brown': 45, brown: 10 })] : HC[wp(r, { black: 80, 'dark brown': 20 })];
    const eyes = tone === 'light' ? pick(r, ['#3b6e9e', '#4f7a3a', '#5b8cc0', '#4b3621', '#6b5a3a', '#4b3621']) : pick(r, ['#3b2416', '#2b1d14', '#4b3621']);
    const style = female ? (tex ? wp(r, { braids: 18, afro: 10, puff: 14, bun: 14, pony: 10, locs: 10, twists: 10, cornrows: 8, pixie: 4 }) : wp(r, { pony: 26, bun: 18, long: 14, bob: 12, pixie: 8, curlylong: 10, braids: 6 }))
      : (tex ? wp(r, { fade: 20, skinfade: 16, buzz: 12, curly: 8, afro: 6, locs: 12, twists: 12, cornrows: 8, mohawk: 6 }) : wp(r, { fade: 14, skinfade: 14, crop: 18, sidepart: 14, buzz: 10, curly: 8, quiff: 12, mohawk: 5, manbun: 4 }));
    // men never get the arched or thin brows or the heart-shaped face; freckles on about 1 in 10 women, none on men
    const o = { skin, hair, eyes, style, female: female ? 1 : 0, shape: pick(r, female ? ['oval', 'oval', 'round', 'long', 'heart'] : ['oval', 'oval', 'round', 'square', 'square', 'long']), eyeShape: pick(r, ['almond', 'almond', 'round', 'hooded', 'narrow', 'wide']),
      brows: pick(r, female ? ['soft', 'arched', 'thin', 'straight', 'angled'] : ['straight', 'thick', 'angled', 'low', 'soft']), nose: pick(r, ['med', 'small', 'broad', 'long', 'button', 'straight']),
      ears: +(.9 + r() * .25).toFixed(3), freckles: female && r() < (tone === 'light' ? .16 : tone === 'olive' ? .06 : 0) ? 1 : 0, mole: r() < .08 ? (r() < .5 ? 1 : -1) : 0, headband: female && r() < .08 ? pick(r, ['#ffffff', '#f97316', '#111827']) : undefined, v: 5 };
    if (!female && ['fade', 'skinfade', 'buzz', 'crop'].includes(style) && r() < .3) o.razor = r() < .5 ? 1 : -1;   // razor lines
    if (!female && r() < (coach ? .25 : .16)) o.beard = coach ? pick(r, ['stubble', 'beard', 'goatee', 'moustache']) : pick(r, ['stubble', 'stubble', 'goatee']);
    if (coach) { // 25–45, the game's heroes: confident, credible; light greying only past 40; no glasses
      o.role = 'coach'; o.age = age; o.grey = age > 40 ? +((age - 40) / 18).toFixed(3) : 0; o.smile = +(.8 + r() * .5).toFixed(3); o.glasses = 0;
      o.brows = pick(r, female ? ['straight', 'angled', 'soft'] : ['straight', 'angled', 'low', 'thick']);
      if (!female && r() < .12) o.style = 'bald';
      o.wear = r() < .5 ? 'polo' : 'zip'; o.whistle = r() < .4; o.top = '#1f2937'; }
    return o;
  };
  // the old pickers, kept for anything that still calls them (the coach swap uses the group)
  C.makeLook = (r, pool, female) => C.look5(r, female, false, 0, C.groupFromPool(r, pool));

  // ================= 2. the mix: of 25, 9 white, 8 Hispanic, 3 light brown, 2 Asian, 3 black; by region within ±1 =================
  C.MIX = { light: 9, olive: 8, lbrown: 3, ea: 2, dark: 3 };
  C.REGION_MIX = {   // REGIONS_MIX_v1.html, approved 2 Dec
    Northeast: { light: 10, olive: 7, lbrown: 3, ea: 2, dark: 3 }, 'Mid-Atlantic': { light: 9, olive: 7, lbrown: 3, ea: 2, dark: 4 }, Southeast: { light: 9, olive: 8, lbrown: 3, ea: 1, dark: 4 },
    'Great Lakes': { light: 10, olive: 7, lbrown: 3, ea: 2, dark: 3 }, 'Midwest Plains': { light: 10, olive: 8, lbrown: 3, ea: 1, dark: 3 }, 'South Central': { light: 8, olive: 9, lbrown: 4, ea: 1, dark: 3 },
    Mountain: { light: 9, olive: 9, lbrown: 3, ea: 2, dark: 2 }, Pacific: { light: 8, olive: 9, lbrown: 3, ea: 3, dark: 2 } };
  C.CMIX = { light: 4, olive: 4, lbrown: 3, dark: 1 };   // coaches, of 12 (your figures, 2 Dec)
  C.myRegion = (car = C.car()) => { const col = car && C.college(car); return col ? C.regionOf(col.state) : 'Midwest Plains'; };
  C.mixFor = (car = C.car()) => C.REGION_MIX[C.myRegion(car)] || C.MIX;
  // a squad's groups by quota (each group within ±1 for squads of 20+; the total is exact)
  C.quota = (r, n, MX = C.MIX) => { const ks = Object.keys(MX), tot = ks.reduce((t, k) => t + MX[k], 0), ex = k => MX[k] * n / tot, c = {};
    // exact shares, rounded by largest remainder (so a squad of 21 matches the proportions as well as one of 25)
    ks.forEach(k => c[k] = Math.floor(ex(k))); let left = n - ks.reduce((t, k) => t + c[k], 0);
    ks.slice().sort((a, b) => (ex(b) - Math.floor(ex(b))) - (ex(a) - Math.floor(ex(a))) || r() - .5).forEach(k => { if (left > 0) { c[k]++; left--; } });
    // the range: for squads of 20+, two random one-player swaps between groups, never more than 1 from each group's share
    if (n >= 20) for (let i = 0; i < 2; i++) { const a = ks[Math.floor(r() * ks.length)], b = ks[Math.floor(r() * ks.length)];
      if (a !== b && c[a] > 0 && c[a] - 1 >= Math.round(ex(a)) - 1 && c[b] + 1 <= Math.round(ex(b)) + 1) { c[a]--; c[b]++; } }
    const t = []; ks.forEach(k => { for (let i = 0; i < c[k]; i++) t.push(k); });
    for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
  C.pickGroup = (r, car = C.car()) => wp(r, C.mixFor(car));   // recruits, walk-ons and opponents: drawn from your region's mix

  // ================= 3. names follow the group (international pools stay a small share) =================
  const G2P = { light: { us: 40, us_irish: 10, us_ital: 10, us_mw: 14, eng: 8, ger: 6, swe: 4, esp: 4, fra: 4 }, olive: { us_hisp: 70, mex: 18, esp: 6, bra: 6 },
    lbrown: { us: 45, us_hisp: 25, bra: 15, eng: 8, fra: 7 }, ea: { jpn: 50, kor: 50 }, dark: { us: 60, jam: 12, yor: 8, igb: 7, gha: 7, eng: 3, fra: 3 } };
  const P2G = { us: { light: 55, dark: 30, lbrown: 15 }, us_hisp: { olive: 85, lbrown: 15 }, us_irish: { light: 1 }, us_ital: { light: 1 }, us_mw: { light: 1 }, ger: { light: 1 }, swe: { light: 1 },
    esp: { light: 60, olive: 40 }, mex: { olive: 80, lbrown: 20 }, bra: { olive: 45, lbrown: 35, dark: 20 }, eng: { light: 70, dark: 20, lbrown: 10 }, fra: { light: 60, dark: 25, lbrown: 15 },
    yor: { dark: 1 }, igb: { dark: 1 }, gha: { dark: 1 }, jam: { dark: 1 }, jpn: { ea: 1 }, kor: { ea: 1 } };
  C.poolFromGroup = (r, grp) => wp(r, G2P[grp] || G2P.light);
  C.groupFromPool = (r, pool) => wp(r, P2G[pool] || P2G.us);

  // a carried-over person's group: the name decides where it's clear, otherwise the old skin tone (so skin and name stay consistent)
  const OLDSKIN = { light: ['#f6dcc6', '#f4d0b5', '#f1c9a5', '#efc4a4', '#e8b796'], olive: ['#e0b48c', '#d9a27a', '#c68a5e', '#c08a63'], lbrown: ['#b07a52', '#8d5a3b', '#7a4a2c'], dark: ['#6b3e26', '#5c3a24', '#4a2c1c'], ea: ['#f1d2b6', '#efd2b4', '#e8c4a0'] };
  C.groupOf = x => { if (!x) return 'light'; if (x.grp) return x.grp; const old = Object.keys(OLDSKIN).find(k => OLDSKIN[k].includes(x.look && x.look.skin)) || 'light', P = P2G[x.pool];
    if (P && Object.keys(P).length === 1) return Object.keys(P)[0];
    if (x.pool === 'us_hisp' || x.pool === 'mex') return old === 'lbrown' || old === 'dark' ? 'lbrown' : 'olive';
    return P && P[old] ? old : P ? Object.keys(P).sort((a, b) => P[b] - P[a])[0] : old; };
  // a player's face, always the same from their own seed
  C.redrawPlayer = (p, female) => { p.grp = C.groupOf(p); p.look = Object.assign(C.look5(C.rng(C.hashStr(p.id || (p.fn + p.ln))), female, false, 0, p.grp), p.look && p.look.num ? { num: p.look.num } : {}); };

  // ================= 4. coaches: 25–45, the 4/4/3/1 mix, Ray 45 =================
  // the next coach's group: whichever is furthest below its share of the coaches generated so far in this career
  C.nextCoachGroup = S => { S.gq = S.gq || {}; const n = Object.values(S.gq).reduce((a, b) => a + b, 0) + 1;
    const g = Object.keys(C.CMIX).sort((a, b) => (C.CMIX[b] * n / 12 - (S.gq[b] || 0)) - (C.CMIX[a] * n / 12 - (S.gq[a] || 0)))[0]; S.gq[g] = (S.gq[g] || 0) + 1; return g; };
  C.RAY_LOOK = { skin: '#efc4a4', hair: '#5a3b24', eyes: '#4b3621', style: 'sidepart', female: 0, beard: 'stubble', grey: .28, shape: 'square', eyeShape: 'almond', brows: 'straight', nose: 'straight', ears: 1, smile: 1.05, glasses: 0, role: 'coach', age: 45, wear: 'zip', whistle: true, top: '#1f2937', v: 5 };
  C.RAE_LOOK = { skin: '#efc4a4', hair: '#5a3b24', eyes: '#4b3621', style: 'bob', female: 1, grey: .28, shape: 'oval', eyeShape: 'almond', brows: 'straight', nose: 'small', ears: .95, smile: 1.1, glasses: 0, role: 'coach', age: 45, wear: 'zip', whistle: true, top: '#1f2937', v: 5 };
  C.redrawCoach = c => { if (c.id === 'ray') { c.age = 45; c.look = Object.assign({}, c.female ? C.RAE_LOOK : C.RAY_LOOK); c.grp = 'light'; return; }
    if (c.age > 45) c.age = 45 - (C.hashStr(c.id) % 8);   // re-aged into the range (they stay the senior ones)
    if (c.age < 25) c.age = 25;
    c.grp = c.grp || C.groupOf(c); c.look = C.look5(C.rng(C.hashStr(c.id + 'c')), !!c.female, true, c.age, c.grp); };

  // ================= 5. the carried-over save (1.15 → 1.16) =================
  // faces, names and coach ages update when the save loads; the conference changes straight away: each opponent is swapped one-for-one
  // for a college from your region with the same strength, so fixtures, results and the table carry on under the new names.
  C.swapToRegion = car => { if (!car || !car.conf || car.conf.region === 2) return 0;
    const reg = C.myRegion(car), N = C.CONF_SIZE[car.tier] || 8, S = car.sea;
    const cand = C.COLLEGES.filter(c => !c.custom && c.tier === car.tier && c.region === reg && c.id !== car.college);
    const strength = id => { const t = S && S.teams.find(x => x.col === id && !x.guest && !x.me); return t ? t.rating : C.collegeRating(id, car.season); };
    const old = car.conf.ids.slice().sort((a, b) => strength(b) - strength(a) || a - b), free = cand.slice(), map = {};
    for (const id of old) { if (!free.length) break; free.sort((x, y) => Math.abs(C.collegeRating(x.id, car.season) - strength(id)) - Math.abs(C.collegeRating(y.id, car.season) - strength(id)) || x.id - y.id);
      const keep = free.find(c => c.id === id), c = keep || free[0]; map[id] = c.id; free.splice(free.indexOf(c), 1); }
    const ids = car.conf.ids.map(id => map[id] != null ? map[id] : id);
    const out = car.conf.out != null && map[car.conf.out] != null ? map[car.conf.out] : ids.length >= N ? ids[ids.length - 1] : -1;
    car.conf = { tier: car.tier, ids, out, name: reg + ' Conference', region: 2, swapped: map };
    if (S) { S.teams.forEach((t, i) => { if (i === 0) { t.col = car.college; return; }
        if (!t.guest && map[t.col] != null) { const c = C.COLLEGES[map[t.col]]; Object.assign(t, { col: c.id, name: c.short, abbr: c.abbr, c1: c.c1, c2: c.c2 }); } });   // the rating (strength) stays
      // friendlies still to play: never against a conference college now
      const used = new Set(S.teams.map(t => t.col));
      S.teams.forEach((t, i) => { if (!t.guest || t.natc || !ids.includes(t.col)) return; const played = S.fx.some(f => f.friendly && (f.h === i || f.a === i) && f.hs != null); if (played) return;
        const c = C.COLLEGES.filter(x => !x.custom && x.region === reg && Math.abs(x.tier - car.tier) <= 1 && !used.has(x.id) && !ids.includes(x.id) && x.id !== car.college)
          .sort((x, y) => Math.abs(C.collegeRating(x.id, car.season) - t.rating) - Math.abs(C.collegeRating(y.id, car.season) - t.rating) || x.id - y.id)[0];
        if (c) { used.add(c.id); Object.assign(t, { col: c.id, name: c.short, abbr: c.abbr, c1: c.c1, c2: c.c2 }); } });
      if (S.conf) S.conf = car.conf.name; }
    return Object.keys(map).length; };
  C.upgrade116 = car => { if (!car || car.m116) return; car.m116 = 1;
    const female = car.gender === 'w';
    (car.squad || []).forEach(p => C.redrawPlayer(p, female));
    (car.squad || []).forEach(p => { const s = p.sibOf && car.squad.find(q => q.id === p.sibOf); if (s) { p.grp = s.grp; p.look.skin = s.look.skin; p.look.hair = s.look.hair; } });
    ((car.rec && car.rec.list) || []).forEach(x => C.redrawPlayer(x, female));
    ((car.rec && car.rec.portal && car.rec.portal.list) || []).forEach(x => { if (x && x.look) C.redrawPlayer(x, female); });
    const St = car.staff; if (St) [St.list, St.market, St.cands].forEach(L => (L || []).forEach(C.redrawCoach));
    C.swapToRegion(car);
  };
  const oLoad = C.load; C.load = () => { oLoad(); try { C.db.careers.forEach(C.upgrade116); C.save(); } catch (e) { console.error('1.16 upgrade', e); } };
})();
(function () { const C = window.CFC;
  const oNew = C.newCareer; C.newCareer = o => { const car = oNew(o); car.m116 = 1; C.save(); return car; };   // a new career is already on 1.16 rules
})();
