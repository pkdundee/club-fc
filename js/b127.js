// SoccerU 1.27 (SCOPE_1.27): coach gear. The Technology Lab makes Common Kit parts, crafts, merges and
// dismantles (1.29; before, the Parts Workshop and the Kit Room); the Kit Room's level limits gear levels; coaches wear up to four items (b121.js); the other programs' gear starts the day your own Technology Lab opens (b123.js).
(function (C) {
  const A = C.ACTS, esc = C.esc, full = C.full;
  // ---------- the rules ----------
  const K = ['tablet', 'vest', 'drone', 'headset'], TABS = ['tablet', 'drone', 'vest', 'headset'];   // the coach page's slots; the craft page's item bar
  const NM = { tablet: 'Tactics Tablet', drone: 'Drone Camera', vest: 'GPS Vest', headset: 'Coach Headset' };
  const AT = { tablet: 0, drone: 1, vest: 2, headset: 3 }, AN = ['Attack', 'Defense', 'Fitness', 'Composure'];
  const RN = ['Pro', 'Elite', 'Ultra'], RC = ['blue', 'purple', 'gold'], RM = [.25, .5, 1];
  const GN = ['Common', 'Uncommon', 'Pro', 'Elite', 'Ultra'], GC = ['grey', 'green', 'blue', 'purple', 'gold'];
  const PARTS = [40, 150, 500], CASHN = [1000, 20000, 100000], HRS = [1, 2, 48], MAXL = 40;
  const BAND = [[5, 45000], [9, 67500], [13, 90000], [17, 112500], [21, 135000], [25, 157500], [29, 180000], [33, 200000], [37, 220000], [40, 240000]];
  const lvCost = to => BAND.find(b => to <= b[0])[1];   // Booster $ to reach this level: the same at every rarity
  const pw = (r, l) => Math.round((110 + 7 * (l - 1) + 39 * Math.min(3, Math.floor(l / 10))) * RM[r]), ext = r => Math.round(39 * RM[r]);
  const chances = g => g.k === 'tablet' && g.lv >= 20 ? ext(g.r) : 0;
  C.G27 = { K, NM, RN, PARTS, CASHN, HRS, pw, lvCost, ext };

  // ---------- the state: kept with the career ----------
  const st = () => { const M = C.meta(); return M.cg || (M.cg = { list: [], q: null, seq: 0 }); };
  const coachOf = g => g.on && C.coach(g.on) || null, free = () => st().list.filter(g => !coachOf(g)), find = id => st().list.find(g => g.id === id);
  const on = (c, k) => st().list.find(g => g.on === c.id && g.k === k) || null;
  const pk = i => 'kitp' + (i || ''), parts = i => C.meta().inv[pk(i)] || 0, addP = (i, n) => { const I = C.meta().inv; I[pk(i)] = (I[pk(i)] || 0) + n; };
  C.addGear27 = (k, r, lv = 1, who = null) => { const s = st(), g = { id: 'c' + (++s.seq), k, r, lv, on: who }; s.list.push(g); return g; };
  C.gearLimit27 = () => { const k = C.eff('kitroom'); return k ? Math.min(MAXL, 10 + k) : 1; };
  C.gearIdx27 = c => { const v = [0, 0, 0, 0, 0]; if (C.car()) K.forEach(k => { const g = on(c, k); if (!g) return; const x = chances(g); v[AT[k]] += (pw(g.r, g.lv) - x) / 20; v[4] += x / 20; }); return v; };
  C.gearAttrs27 = c => C.gearIdx27(c).slice(0, 4).map(x => Math.round(x * 20));
  C.gearChances27 = c => Math.round(C.gearIdx27(c)[4] * 20);

  // ---------- the Technology Lab makes parts (1.29) ----------
  // Common Kit parts go straight into the Inventory, all the time and with no limit. lab29 = { t: counted up to, lv: the level since then, f: the part-made one }.
  // The Program Pass makes it 25% faster, for the hours the Pass is on.
  const made = (lv, t0, t1) => { if (!lv || !(t1 > t0)) return 0; const p = C.acct().pp117, at = p && p.at || 0, end = !p ? 0 : at ? at + 30 * 864e5 : (C.ppActive() ? Infinity : 0);
    return C.prod.workshop(lv) * (t1 - t0 + .25 * Math.max(0, Math.min(t1, end) - Math.max(t0, at))) / 36e5; };
  const settle = c => { if (!c || !c.meta) return 0; const now = C.now(), lv = c.b.workshop || 0; let w = c.lab29, n = 0;
    if (!w) { w = c.lab29 = { t: now, lv, f: 0, old: 1 }; const t0 = c.store && c.store.workshop; if (lv && t0 != null) { w.f = made(lv, t0, Math.min(now, t0 + 11 * 36e5)); n = w.was = Math.floor(w.f + 1e-6); } if (c.store) delete c.store.workshop; }   // a 1.28 save: what was waiting (up to 11 hours)
    else if (now > w.t) { w.f += made(w.lv, w.t, now); w.t = now; n = Math.floor(w.f + 1e-6); }
    w.lv = lv; if (n) { w.f = Math.max(0, w.f - n); const I = c.meta.inv; I.kitp = (I.kitp || 0) + n; } return n; };
  C.labTick29 = () => settle(C.car());
  { const o = C.ppBuy; C.ppBuy = (...a) => { C.db.careers.forEach(settle); return o(...a); }; }   // hours before a new Pass are counted without it
  C.workRate27 = l => Math.round(C.prod.workshop(l) * (C.ppActive() ? 1.25 : 1));

  // ---------- the other programs' gear: a free player's pace, counted from the day your own Technology Lab opened ----------
  // [days since opening, share of a full Ultra set at Lv 40 on all five coaches]; from tools/regression/results/gear_v1.json
  const FG = [[0, 0], [5, .006], [10, .022], [15, .045], [20, .056], [30, .062], [40, .069], [50, .077], [60, .088], [75, .106], [90, .124], [105, .147], [120, .162], [150, .219], [180, .249], [210, .279], [240, .297], [270, .375], [300, .409], [330, .447], [365, .487], [395, .543], [450, .633], [500, .707], [540, .755], [600, .825], [660, .875], [730, .95], [800, 1]];
  const curve = d => { if (!(d > 0)) return 0; for (let i = 1; i < FG.length; i++) if (d <= FG[i][0]) { const a = FG[i - 1], b = FG[i]; return a[1] + (b[1] - a[1]) * (d - a[0]) / (b[0] - a[0]); } return 1; };
  C.openWork27 = daysAgo => { st().open = C.now() - daysAgo * 864e5; };
  const since = () => { const c = C.car(); if (!c) return 0; if (c.live) { if (c.live.gd27 == null) c.live.gd27 = raw(); return c.live.gd27; } return raw(); };   // held during a match
  const raw = () => { const s = st(); if (!s.open && C.level('workshop') > 0) s.open = C.now(); return s.open ? Math.floor((C.now() - s.open) / 36e5) / 24 : 0; };
  C.gearAt27 = curve;   // 1.28: a free player's gear on a day of a career, whenever your own Technology Lab opened (fixed opponents)
  C.freeGear27 = d => C.car() ? curve(Math.min(d, since())) : 0;

  // ---------- crafting ----------
  C.craftQ27 = () => st().q;
  C.gearName27 = g => g ? `${RN[g.r]} ${NM[g.k]}` : '';
  const done = () => { const q = st().q; return !!q && q.end <= C.now(); };
  C.kitReady = done;
  const craftSecs = r => Math.round(HRS[r] * 3600 * (1 - C.pbv('craft')));
  C.craft27 = (k, r) => { if (st().q) return 'busy'; if (parts(r + 2) < PARTS[r]) return 'parts'; const car = C.car(); if (car.cash < CASHN[r]) return 'cash';
    addP(r + 2, -PARTS[r]); car.cash -= CASHN[r]; const t = C.now(); st().q = { key: 'craft', gear: 1, k, r, start: t, end: t + craftSecs(r) * 1000 }; C.save(); return true; };
  C.craftCollect27 = () => { const q = st().q; if (!done()) return null; st().q = null; const g = C.addGear27(q.k, q.r); C.save(); return g; };
  C.merge27 = (i, times) => { const n = Math.min(times, Math.floor(parts(i) / 4)); if (i > 3 || n < 1) return 0; addP(i, -4 * n); addP(i + 1, n); C.save(); return n; };
  C.dismantle27 = ids => { const got = [0, 0, 0], L = free().filter(g => ids.includes(g.id)); L.forEach(g => { got[g.r] += PARTS[g.r]; }); st().list = st().list.filter(g => !L.includes(g)); got.forEach((n, r) => n && addP(r + 2, n)); C.save(); return got; };

  // ---------- wearing gear ----------
  const after = (c, g) => { const o = on(c, g.k); return o && g.r > o.r ? Math.max(g.lv, o.lv) : g.lv; };   // a better item takes over the level of the one it replaces
  const better = (c, g) => { const o = on(c, g.k); return !o || pw(g.r, after(c, g)) > pw(o.r, o.lv); };
  const bestFor = (c, k) => free().filter(g => g.k === k && better(c, g)).sort((a, b) => pw(b.r, after(c, b)) - pw(a.r, after(c, a)))[0] || null;
  C.wear27 = (gid, cid) => { const g = find(gid), c = C.coach(cid); if (!g || !c) return false; const o = on(c, g.k); if (o === g) return true;
    if (o) { if (g.r > o.r && o.lv >= g.lv) { g.lv = o.lv; o.lv = 1; } o.on = null; } g.on = c.id; C.save(); return true; };
  C.gearUp27 = gid => { const g = find(gid), car = C.car(); if (!g) return 'gone'; if (g.lv >= MAXL) return 'max'; if (g.lv >= C.gearLimit27()) return 'kit'; const n = lvCost(g.lv + 1); if (car.cash < n) return 'cash'; car.cash -= n; g.lv++; C.save(); return true; };
  C.quickEquip27 = cid => { const c = C.coach(cid); let n = 0; K.forEach(k => { const g = bestFor(c, k); if (g) { C.wear27(g.id, cid); n++; } }); return n; };

  // ---------- pictures ----------
  const TK = '<span class="tick13"></span>', BTK = '<span class="tick13 bg"></span>';
  const G = (k, col, l, x = '', in_ = '', act = '') => `<${act ? 'button' : 'div'} class="gt27 ${col} ${x}" ${act}><img class="a" src="img/gear/${k}.webp" alt="">${l != null && l !== '' ? `<i>${l}</i>` : ''}${in_}</${act ? 'button' : 'div'}>`;
  const tileOf = (g, x = '', in_ = '', act = '') => { const c = coachOf(g); return G(g.k, RC[g.r], 'Lv ' + g.lv, x, (c && C.coachImg27 ? `<img class="who" src="${C.coachImg27(c)}" alt="">` : '') + in_, act); };
  const CASH = '<svg viewBox="0 0 24 24" width="20" height="20" style="vertical-align:-4px"><rect x="2" y="5" width="20" height="14" rx="2.5" fill="#16a34a" stroke="#14532d" stroke-width="1.2"/><circle cx="12" cy="12" r="3.8" fill="#dcfce7"/></svg>';
  const CLK = (w, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" width="${w}" height="${w}" style="vertical-align:-3px"><circle cx="12" cy="12" r="10" fill="#fff" stroke="#f59e0b" stroke-width="3"/><path d="M12 6v6l4 2" stroke="#334155" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>`;
  const CHV = (s = '') => `<svg class="chev27" style="${s}" viewBox="0 0 46 34"><path d="M4 17 23 4l19 13v8L23 12 4 25z" fill="#dbe4f5"/><path d="M4 28 23 15l19 13v6L23 22 4 34z" fill="#dbe4f5" opacity=".7"/></svg>`;
  const PED = '<svg class="ped27" viewBox="0 0 158 56"><ellipse cx="79" cy="33" rx="76" ry="22" fill="#4b6595"/><ellipse cx="79" cy="26" rx="76" ry="22" fill="#a9c0e6"/><ellipse cx="79" cy="24" rx="58" ry="15" fill="#6d86b5"/><ellipse cx="79" cy="24" rx="50" ry="12" fill="#2f4a7d"/></svg>';
  const STAR = [[30, 70], [150, 84], [26, 150], [156, 146]].map((a, i) => `<svg class="spk27" style="left:${a[0]}px;top:${a[1]}px;animation-delay:${i * .35}s" viewBox="0 0 18 18"><path d="M9 0 11 7 18 9 11 11 9 18 7 11 0 9 7 7z" fill="#fff"/></svg>`).join('');
  const kd = n => n >= 1e6 ? '$' + +(n / 1e6).toFixed(2) + 'M' : n >= 1000 ? '$' + +(n / 1000).toFixed(1) + 'K' : '$' + n;
  const cnt = n => n >= 1e6 ? +(n / 1e6).toFixed(2) + 'M' : n >= 1e5 ? Math.floor(n / 1000) + 'K' : full(n);
  const extras = (g) => [[10, AN[AT[g.k]]], [20, g.k === 'tablet' ? 'Chances' : AN[AT[g.k]]], [30, AN[AT[g.k]]]];

  // ---------- the Technology Lab's gear page ----------
  const NOLAB = () => C.locked('workshop') ? 'Gear opens with the Technology Lab, at Coaches’ Office Lv 2' : 'Build the Technology Lab first, on your campus';
  const V = { tab: 'c', k: 'tablet', r: null, m: 0, max: 0, ds: [], rar: null, open: 0 };
  const canCraft = r => parts(r + 2) >= PARTS[r];
  const pctDone = q => Math.max(0, Math.min(1, (C.now() - q.start) / (q.end - q.start)));
  const isQ = q => q && q.k === V.k && q.r === V.r;
  // the chalk build: the drawing below the line, the real thing above it, following the craft's own clock
  const half = (k, p, cls) => `<img class="a ck27 ${cls}" src="img/gear/chalk_${k}.webp" alt="" style="clip-path:inset(0 0 ${(p * 100).toFixed(1)}% 0)"><img class="a rl27 ${cls}" src="img/gear/${k}.webp" alt="" style="clip-path:inset(${(100 - p * 100).toFixed(1)}% 0 0 0)">`;
  const craftBody = () => { const q = st().q, fin = done(), mine = isQ(q), r = V.r, p = q ? pctDone(q) : 0, a = AN[AT[V.k]], have = parts(r + 2);
    const pic = mine && !fin ? `${half(V.k, p, 'itm27')}<div class="ln27" style="top:${(190 - 110 * p).toFixed(0)}px"></div>` : `<img class="itm27" src="img/gear/${V.k}.webp" alt="">${mine ? STAR : ''}`;
    const stats = `<div><span>${a}</span><span>+${pw(r, 1)}</span></div>` + extras({ k: V.k }).map(([l, n]) => `<div class="lk"><span>🔒 Lv ${l}</span><span>${n} +${ext(r)}</span></div>`).join('');
    const need = mine ? `<div class="mat27 run">${CLK(34, 'ck5')}<div class="pb27 ${fin ? 'fin' : ''}"><i style="width:${fin ? 100 : (p * 100).toFixed(1)}%"></i><span>${fin ? 'Complete!' : `<b data-until="${q.end}">${C.dur(C.remaining(q))}</b>`}</span></div></div>`
      : `<div class="mat27">${CHV()}${G('parts', RC[r])}<span><span class="${have >= PARTS[r] ? 'ok' : 'no'}">${cnt(have)}</span>/${PARTS[r]}</span></div>`;
    const tiles = [2, 1, 0].map(x => { const run = q && q.k === V.k && q.r === x, sel = x === r ? 'sel' : '', act = `data-act="kr27" data-v="${x}"`;
      return run && !fin ? `<button class="gt27 ${RC[x]} ${sel}" ${act}>${half(V.k, p, '')}</button>` : G(V.k, RC[x], '', sel, run ? BTK : !q && canCraft(x) ? TK : '', act); }).join('');
    return `<div class="stg27"><div class="nm27"><b class="c-${RC[r]}">${RN[r]} ${NM[V.k]}</b><span>⚡ ${pw(r, 1)}</span></div>${PED}${pic}<div class="sts27">${stats}</div></div>${need}
      <div class="pan27"><div class="bar27">${TABS.map(k => `<button class="${k === V.k ? 'on' : ''}" data-act="kk27" data-v="${k}" aria-label="${NM[k]}"><img src="img/gear/${k}.webp" alt="">${q && q.k === k ? `<em class="${fin ? 'g' : ''}"></em>` : ''}</button>`).join('')}</div><div class="gr27">${tiles}</div></div>`; };
  const craftFoot = () => { const q = st().q; if (isQ(q)) return done() ? '<div class="do27"><button class="one grn" data-act="kcol27">Collect</button></div>' : '<div class="do27"><button class="one" data-act="kspd27">Speed Up</button></div>';
    return `<div class="do27">${CLK(17)} ${C.dur(craftSecs(V.r))}<button class="${q ? 'off' : ''}" data-act="kcraft27">Craft<br>${CASH} ${kd(CASHN[V.r])}</button></div>`; };
  const mergeBody = () => { const i = V.m, t = i + 1;
    return `<div class="stg27 mrg"><div class="mg c-${GC[t]}" style="top:12px;font-size:18px">${GN[t]} Kit parts</div><div class="mg" style="top:42px;width:86px">${G('parts', GC[t])}</div>${CHV('top:140px')}
      ${[['calc(50% - 146px)', 150], ['calc(50% - 66px)', 184], ['calc(50% + 8px)', 184], ['calc(50% + 88px)', 150]].map((a, n) => `<div class="slot27" style="left:${a[0]};top:${a[1]}px">${G('parts', GC[i], '', parts(i) > n ? '' : 'dim')}</div>`).join('')}<div class="mg" style="bottom:10px;font-size:15px">4 ${GN[i]} make 1 ${GN[t]}</div></div>
      <div class="pan27"><h6>Kit parts</h6><div class="gr27">${[4, 3, 2, 1, 0].map(x => G('parts', GC[x], cnt(parts(x)), x === i ? 'sel' : '', '', `data-act="kms27" data-v="${x}"`)).join('')}</div></div>`; };
  const mergeFoot = () => { const ok = parts(V.m) >= 4; return `<div class="do27"><button class="one ${V.max ? 'jn' : ''} ${ok ? '' : 'off'}" data-act="kmrg27" data-v="1">Merge</button>${V.max ? `<button class="mx27 ${ok ? '' : 'off'}" data-act="kmrg27" data-v="max">Max</button>` : ''}</div>`; };
  const spare = () => free().sort((a, b) => a.r - b.r || a.lv - b.lv || TABS.indexOf(a.k) - TABS.indexOf(b.k));
  const disBody = () => { const L = spare(); V.ds = V.ds.filter(id => L.some(g => g.id === id)); const got = [0, 1, 2].map(r => L.filter(g => g.r === r && V.ds.includes(g.id)).length * PARTS[r]);
    return `<div class="stg27"><div class="out27"><h6>Kit parts you get</h6><div class="gr27">${got.map((n, r) => n ? G('parts', RC[r], cnt(n)) : '').join('')}</div></div>${CHV('bottom:-3px;height:26px')}</div>
      <div class="pan27"><div class="sel27"><span>Select gear to dismantle</span><button class="fl27" data-act="kfo27">${V.rar == null ? 'Rarity' : RN[V.rar]}<u>▼</u></button>${V.open ? `<div class="fo27">${[0, 1].map(r => `<button class="${V.rar === r ? 'on' : ''}" data-act="kfs27" data-v="${r}">${RN[r]}${V.rar === r ? TK : ''}</button>`).join('')}</div>` : ''}</div>
      ${L.length ? `<div class="gr27">${L.map(g => tileOf(g, '', V.ds.includes(g.id) ? BTK : '', `data-act="kdt27" data-v="${g.id}"`)).join('')}</div>` : '<p class="note" style="text-align:center">No spare gear. Gear a coach is wearing can’t be dismantled.</p>'}</div>`; };
  const disFoot = () => `<div class="do27"><button class="one ${V.ds.length ? '' : 'off'}" data-act="kdis27">Dismantle</button></div>`;
  const kitTabs = () => C.tabs122([['c', 'Craft', done() ? '!' : ''], ['m', 'Merge'], ['d', 'Dismantle']], V.tab, 'kt27');
  C.openKitRoom = (tab = 'c') => { if (!C.eff('workshop')) return C.toast(NOLAB()); C.labTick29(); const q = st().q; V.tab = tab; V.max = 0; V.ds = []; V.rar = null; V.open = 0; if (tab === 'c') { if (q) { V.k = q.k; V.r = q.r; } else V.r = [2, 1, 0].find(canCraft) ?? 0; } C.ui.asPopup = false;
    if (C.ui.topTitle() === 'Technology Lab' && document.querySelector('[data-act=kt27]')) return C.ui.refresh();
    C.ui.open('Technology Lab', () => { if (V.r == null) V.r = 0; return V.tab === 'c' ? craftBody() : V.tab === 'm' ? mergeBody() : disBody(); }, { sub: kitTabs, foot: () => V.tab === 'c' ? craftFoot() : V.tab === 'm' ? mergeFoot() : disFoot() }); };
  const re = () => C.ui.refresh();
  A.kt27 = v => { if (v !== V.tab) { V.tab = v; V.max = 0; V.open = 0; } re(); };
  A.kk27 = k => { V.k = k; re(); };
  A.kr27 = r => { V.r = +r; re(); };
  A.kcraft27 = () => { if (V.r == null) return; const q = st().q; if (q) return C.toast(done() ? 'Collect your finished item first' : `${C.gearName27(q)} is being crafted`); const r = C.craft27(V.k, V.r);
    if (r === 'parts') return C.openParts27(V.r); if (r === 'cash') return C.openMissing('cash', CASHN[V.r]); re(); };
  A.kspd27 = () => { const q = st().q; if (q) C.openSpeedUp('c', 'craft', () => { re(); C.render(); }); };
  A.kcol27 = () => { const g = C.craftCollect27(); if (!g) return; C.toast(`<span class="tick13"></span> ${C.gearName27(g)} collected`); re(); C.render(); };
  A.kms27 = v => { v = +v; if (v > 3) return C.toast('Gold is the highest color'); if (v !== V.m) V.max = 0; V.m = v; re(); };
  A.kmrg27 = v => { const i = V.m, n = C.merge27(i, v === 'max' ? Infinity : 1); if (!n) return C.toast(`You need 4 ${GN[i]} Kit parts`); V.max = 1; C.toast(`+${full(n)} ${GN[i + 1]} Kit parts`); re(); };
  A.kfo27 = () => { V.open = V.open ? 0 : 1; re(); };
  A.kfs27 = v => { V.rar = +v; V.open = 0; V.ds = spare().filter(g => g.r <= V.rar).map(g => g.id); re(); };   // Elite includes Pro; Ultra only by tapping
  A.kdt27 = id => { V.ds = V.ds.includes(id) ? V.ds.filter(x => x !== id) : V.ds.concat(id); V.open = 0; re(); };
  A.kdis27 = () => { if (!V.ds.length) return C.toast('Select some gear first'); const L = free().filter(g => V.ds.includes(g.id)), hot = L.filter(g => g.r === 2 || g.lv > 1); if (!hot.length) return A.kdisok27();
    const up = hot.some(g => g.lv > 1); C.confirm('Are you sure?', `<div class="gr27 cf27">${hot.slice(0, 10).map(g => tileOf(g)).join('')}</div><p class="note">You get every Kit part back.${up ? ' The Booster $ spent on upgrades is lost.' : ''}</p>`, 'Dismantle', 'kdisok27', ''); };
  A.kdisok27 = () => { const got = C.dismantle27(V.ds); V.ds = []; C.toast('+' + got.map((n, r) => n ? `${full(n)} ${GN[r + 2]}` : '').filter(Boolean).join(', ') + ' Kit parts'); re(); C.render(); };

  // ---------- Missing Items ----------
  C.openParts27 = r => C.ui.open('Missing Items', () => { const i = r + 2, have = parts(i), L = C.eff('workshop'), sp = free().length, lo = parts(i - 1);
    const row = (t, n, s, b, v, ok = 1) => `<div class="sprow mi27"><div class="t">${t}</div><div class="sptx"><b>${n}</b><small>${s}</small></div><button class="spbtn ${ok ? 'blue' : 'off27'}" data-act="kmi27" data-v="${v}">${b}</button></div>`;
    return `<div class="gd27" style="margin-bottom:10px">${G('parts', RC[r])}<div><b>${GN[i]} Kit parts</b><small>You have <span class="${have >= PARTS[r] ? 'ok' : 'no'}">${cnt(have)}</span> of ${PARTS[r]}</small></div></div>
      <div class="sprows"><div class="sprow mi27"><div class="t">${G('parts', 'grey')}</div><div class="sptx"><b>Technology Lab</b><small>${L ? `Makes ${full(C.workRate27(L))} Common parts an hour` : 'Not built yet'}</small></div></div>${row(G('parts', GC[i - 1]), 'Merge', `4 ${GN[i - 1]} make 1 ${GN[i]} · you have ${cnt(lo)}`, 'Go', 'm' + (i - 1))}${row(G('vest', 'blue'), 'Dismantle', sp ? 'Parts back from spare gear' : 'No spare gear now', 'Go', 'd', sp > 0)}${row(G('parts', i === 4 ? 'gold' : 'purple'), 'Store', i === 2 ? 'Purple and Gold packs' : 'Kit parts pack, weekly limit', 'Go', 's')}</div>`; }, { popup: true });
  A.kmi27 = v => { if (v === 's') { C.ui.closeAll(); return C.openStoreAt('coach'); } if (v === 'd' && !free().length) return C.toast('No spare gear to dismantle'); C.ui.back(); C.openKitRoom(v[0]); if (v[0] === 'm') V.m = +v[1]; re(); };

  // ---------- the clock: the chalk line moves each second; a finished craft redraws the page and the campus ----------
  let was = null;
  setInterval(() => { if (!C.car() || !C.meta || C.booting) return; C.labTick29();
    if (done() && !C.eff('workshop')) { const g = C.craftCollect27(); C.toast(`<span class="tick13"></span> ${C.gearName27(g)} finished`); was = null; return; }   // crafted in the old Kit Room, with no Technology Lab yet
    const q = st().q, d = done(); if (was !== null && d !== was && d) { if (C.ui.isOpen()) re(); C.render(); } was = d; if (!q || d || C.ui.topTitle() !== 'Technology Lab') return;
    const p = pctDone(q) * 100, $ = s => document.querySelectorAll(s); $('.ck27').forEach(e => e.style.clipPath = `inset(0 0 ${p.toFixed(1)}% 0)`); $('.rl27').forEach(e => e.style.clipPath = `inset(${(100 - p).toFixed(1)}% 0 0 0)`); $('.ln27').forEach(e => e.style.top = (190 - 1.1 * p).toFixed(0) + 'px'); $('.pb27 i').forEach(e => e.style.width = p.toFixed(1) + '%'); }, 1000);

  // ---------- the coach page ----------
  C.gearSlots27 = c => { const lock = !C.eff('workshop') && !st().list.length; return K.map((k, i) => { const g = on(c, k), b = bestFor(c, k);
      return g ? `<button class="kt121 p${i} f27" data-act="gdet27" data-v="${g.id}" aria-label="${C.gearName27(g)}">${G(k, RC[g.r], 'Lv ' + g.lv)}${b ? '<em class="rd27"></em>' : ''}</button>`
        : `<button class="kt121 p${i}" data-act="gpick27" data-v="${c.id}|${k}"><img src="img/gear/${k}.webp" alt="${NM[k]}"><small>${lock ? 'Locked' : 'Equip'}</small>${b ? '<em class="rd27"></em>' : ''}</button>`; }).join('')
      + (lock ? '' : `<button class="qe27" data-act="gquick27" data-v="${c.id}">Quick Equip${K.some(k => bestFor(c, k)) ? '<em class="rd27"></em>' : ''}</button>`); };
  A.gquick27 = id => { const n = C.quickEquip27(id); C.toast(n ? `${n} item${n > 1 ? 's' : ''} equipped` : free().length ? 'Already wearing the best spare gear' : 'No spare gear. Craft some in the Technology Lab'); re(); };
  const detail = id => { const g = find(id); if (!g) return '<p class="note">This item is gone.</p>'; const c = coachOf(g), a = AN[AT[g.k]], x = chances(g), lim = C.gearLimit27(), max = g.lv >= MAXL, cap = !max && g.lv >= lim, n = max ? 0 : lvCost(g.lv + 1), cash = C.car().cash;
    const b2 = c && bestFor(c, g.k), nx = max ? 0 : pw(g.r, g.lv + 1) - chances({ k: g.k, r: g.r, lv: g.lv + 1 });
    return `<div class="gd27">${tileOf(g)}<div><b>${C.gearName27(g)}</b><small>Lv ${g.lv}${c ? ` · Coach ${esc(c.ln)}` : ' · not in use'}</small><em>⚡ ${pw(g.r, g.lv)}</em></div></div>
      <div class="st27"><div><span>${a}</span><span>+${pw(g.r, g.lv) - x}</span></div><div>${max ? '<span>Highest level</span>' : `<span>Next level</span><span class="ok">+${nx}</span>`}</div></div>
      <div class="ex27"><h6>Extra boosts</h6>${extras(g).map(([l, t]) => `<div class="${g.lv >= l ? 'on' : ''}"><span>${g.lv >= l ? '⬢' : '⬡'}</span><span>Lv ${l} · ${t}</span><span>+${ext(g.r)}</span></div>`).join('')}</div>
      <div class="co27">${max ? 'Highest level reached' : cap ? `Limit Lv ${lim}: upgrade the Kit Room to go further` : `${CASH} <b class="${cash >= n ? 'ok' : 'no'}">${kd(cash)}</b> / ${kd(n)}`}</div>
      <div class="b327 ${c ? '' : 'one'}">${c ? `<button data-act="gpick27" data-v="${c.id}|${g.k}">Replace${b2 ? '<em class="rd27"></em>' : ''}</button>` : ''}<button class="up ${max || cap ? 'off' : ''}" data-act="gup27" data-v="${g.id}">Upgrade</button>${c ? `<button class="rm" data-act="grem27" data-v="${g.id}">Remove</button>` : ''}</div>`; };
  A.gdet27 = id => C.ui.open('Gear details', () => detail(id), { popup: true });
  A.gup27 = id => { const g = find(id), r = C.gearUp27(id); if (r === 'max') return C.toast('Highest level reached'); if (r === 'kit') return C.toast(`Kit Room Lv ${C.level('kitroom') + 1} raises the limit`); if (r === 'cash') return C.openMissing('cash', lvCost(g.lv + 1)); re(); };
  A.grem27 = id => { const g = find(id); if (g) g.on = null; C.save(); C.ui.back(); re(); };
  // choosing an item: spare gear first, then what other coaches wear
  A.gpick27 = v => { const [cid, k] = v.split('|'); if (!C.eff('workshop') && !st().list.length) return C.toast(NOLAB());
    C.ui.open(NM[k], () => { const c = C.coach(cid), cur = on(c, k), L = st().list.filter(g => g.k === k && g !== cur).sort((a, b) => !!coachOf(a) - !!coachOf(b) || pw(b.r, after(c, b)) - pw(a.r, after(c, a)));
      if (!L.length) return `<p class="note" style="text-align:center">You have no ${cur ? 'other ' : ''}${NM[k]}.</p><button class="btn full pri" data-act="gcraft27" data-v="${k}">Go to the Technology Lab</button>`;
      return `<div class="sprows">${L.map(g => { const w = coachOf(g), l = after(c, g); return `<div class="sprow mi27"><div class="t">${tileOf(g)}</div><div class="sptx"><b>${C.gearName27(g)}</b><small>⚡ ${pw(g.r, l)}${l > g.lv ? ` · takes over Lv ${l}` : ''}${w ? ` · worn by Coach ${esc(w.ln)}` : ''}</small></div><button class="spbtn blue" data-act="gwear27" data-v="${g.id}|${cid}">Equip</button></div>`; }).join('')}</div>`; }, { popup: true }); };
  A.gwear27 = v => { const [g, c] = v.split('|'); C.wear27(g, c); while (C.ui.topTitle() && C.ui.topTitle() !== 'Coach' && C.ui.topTitle() !== 'Inventory') { C.ui.back(); } re(); };
  A.gcraft27 = k => { while (Object.values(NM).concat('Gear details').includes(C.ui.topTitle())) C.ui.back(); if (!C.eff('workshop')) return C.toast(NOLAB()); C.openKitRoom('c'); V.k = k; re(); };

  // ---------- the Inventory's Gear tab ----------
  C.invGear27 = () => { C.labTick29(); const L = st().list.slice().sort((a, b) => b.r - a.r || b.lv - a.lv);
    return `<div class="invg27"><h6>Kit parts</h6><div class="gr27">${[4, 3, 2, 1, 0].map(i => G('parts', GC[i], cnt(parts(i)), parts(i) ? '' : 'dim', '', `data-act="itemdet" data-v="${pk(i)}|${parts(i)}"`)).join('')}</div><h6>Coach gear</h6>${L.length ? `<div class="gr27">${L.map(g => tileOf(g, '', '', `data-act="gdet27" data-v="${g.id}"`)).join('')}</div>` : '<p class="note">None yet. Craft gear in the Technology Lab.</p>'}</div>`; };

  // ---------- the Store's weekly Kit parts packs ----------
  C.WEEKLY.push({ id: 'kp1', icon: '🔩', name: 'Kit Parts Pack', r: { kitp3: 200, gold: 500 }, price: '$4.99', lim: 1, tag: 'Pro', kp: 1 }, { id: 'kp2', icon: '🔩', name: 'Elite Kit Parts Pack', r: { kitp3: 800, gold: 2000 }, price: '$19.99', lim: 1, tag: 'Elite', kp: 1 }, { id: 'kp3', icon: '🔩', name: 'Ultra Kit Parts Pack', r: { kitp4: 500, gold: 5000 }, price: '$49.99', lim: 2, tag: 'Ultra', kp: 1 });

  // ---------- once per career: player gear becomes Kit parts, and what you spent on it comes back ----------
  const OLDP = [10, 20, 40, 80, 160], oldCost = (rar, lv) => Math.round(600 * (lv + 1) * (1 + rar * .5) / 50) * 50;
  C.convGear27 = L => L.reduce((s, g) => { s.n++; s.parts += OLDP[g.rar] || 10; for (let l = 1; l < (g.lv || 1); l++) s.cash += oldCost(g.rar, l); return s; }, { n: 0, parts: 0, cash: 0 });
  const news = () => { const c = C.car(), M = C.meta(); if ((M.seenSys || (M.seenSys = [])).includes('127')) return; M.seenSys.push('127');
    const x = C.convGear27(M.gear || []); if (x.n) { addP(0, x.parts); c.cash += x.cash; } delete M.gear; delete M.kitAt; delete M.gearStart;
    if (!((c.b && c.b.hq > 1) || (c.season || 1) > 1)) return C.save();
    C.mail('system', '🆕', 'What’s new in 1.27', `<b>Coach gear:</b> your coaches can now wear a Tactics Tablet, Drone Camera, GPS Vest and Coach Headset. Tap a coach to see their four slots.<br><b>Technology Lab:</b> a new building beside the Kit Room. It makes Kit parts every hour. Craft gear there, merge four parts into one of the next color, and dismantle gear you don’t need.<br><b>Player gear is gone:</b> players no longer wear gear, and other programs no longer get a hidden lift to match it.${x.n ? ` Your ${x.n} piece${x.n > 1 ? 's' : ''} became <b>${full(x.parts)} Common Kit parts</b>${x.cash ? `, and the <b>$${full(x.cash)}</b> you spent on upgrades is back in your Booster $` : ''}.` : ''}<br><b>Kit Deals research:</b> each level now makes crafting 3% faster. You keep your levels.<br><b>Match power:</b> gear is part of the coaches’ 40%. Other programs start with none on the day your Technology Lab opens.`); C.save(); };
  { const o = C.render; C.render = (...a) => { try { if (C.car() && C.meta) news(); } catch (e) { console.error(e); } return o(...a); }; }
})(window.CFC);
