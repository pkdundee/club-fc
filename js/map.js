// Club FC: the College Map (phase-9i, round 4 item 30). Every program in the country, NPC-run for now, drawn as a campus
// that matches its tier. Tiers far above yours are ghosted; schools with a job opening for you glow and can be tapped.
// Built so real players can join the same map later (Event Modes).
(function (C) {
  const A = C.ACTS, W = 360, H = 232;
  // a coarse outline of the contiguous US (lon, lat)
  const US = [[-124.7, 48.4], [-123, 49], [-95.2, 49], [-94.8, 49.4], [-89.6, 48], [-84.8, 46.5], [-82.4, 45.3], [-82.5, 43], [-79, 43.3], [-76.8, 43.6], [-75, 45], [-71.5, 45], [-70, 46.7], [-67.8, 47.1], [-67, 44.8],
    [-70, 43.7], [-70.6, 42], [-71.2, 41.5], [-73.9, 40.6], [-74.2, 39.5], [-75.5, 38.5], [-76, 37], [-75.7, 35.8], [-77.5, 34.5], [-79, 33.5], [-80.8, 32], [-81.4, 30.5], [-80.1, 26.8], [-80.4, 25.2], [-81.3, 25.8],
    [-82.7, 27.8], [-83, 29.1], [-84.4, 29.9], [-86.5, 30.4], [-88.5, 30.4], [-89.6, 30.2], [-89.4, 29.2], [-90.4, 29.1], [-93.8, 29.7], [-95, 29.2], [-97.2, 27.6], [-97.4, 25.9], [-99.1, 26.4], [-101.4, 29.8],
    [-103.1, 29], [-104.5, 29.6], [-106.5, 31.8], [-108.2, 31.3], [-111, 31.3], [-114.8, 32.5], [-117.1, 32.5], [-118.5, 34], [-120.6, 34.6], [-121.9, 36.6], [-122.5, 37.8], [-123.8, 39.8], [-124.2, 41.9], [-124.1, 43.7], [-124, 46.2]];
  // 1.16 (QA-316): every state, with Alaska and Hawaii as insets (pixel positions), and the 8 regions shaded as on REGIONS_MIX_v1
  const ST = { AL: [-86.8, 32.8], AZ: [-111.7, 34.3], AR: [-92.4, 34.9], CA: [-119.6, 37.2], CO: [-105.5, 39], CT: [-72.7, 41.6], DE: [-75.5, 39], FL: [-81.7, 28.4], GA: [-83.4, 32.7], ID: [-114.6, 44.4],
    IL: [-89.2, 40], IN: [-86.3, 39.9], IA: [-93.5, 42], KS: [-98.4, 38.5], KY: [-85.3, 37.5], LA: [-92, 31], ME: [-69.2, 45.3], MD: [-76.8, 39.1], MA: [-71.8, 42.3], MI: [-84.7, 43.6], MN: [-94.3, 46.3],
    MS: [-89.7, 32.7], MO: [-92.5, 38.4], MT: [-109.6, 47], NE: [-99.8, 41.5], NV: [-116.6, 39.3], NH: [-71.6, 43.7], NJ: [-74.5, 40.1], NM: [-106.1, 34.4], NY: [-75.5, 42.9], NC: [-79.4, 35.5], ND: [-100.5, 47.5],
    OH: [-82.8, 40.3], OK: [-97.5, 35.6], OR: [-120.6, 43.9], PA: [-77.6, 40.9], RI: [-71.5, 41.7], SC: [-80.9, 33.9], SD: [-100.2, 44.4], TN: [-86.4, 35.9], TX: [-99.3, 31.3], UT: [-111.7, 39.3], VT: [-72.7, 44.1],
    VA: [-78.8, 37.5], WA: [-120.5, 47.4], WV: [-80.6, 38.6], WI: [-89.8, 44.6], WY: [-107.5, 43] };
  const INSET = { AK: [30, 212], HI: [82, 216] };
  const px = (lon, lat) => [(lon + 125) / 58 * W, (49.6 - lat) / 25 * H];
  const TIERC = { 1: '#f59e0b', 2: '#a855f7', 3: '#3b82f6', 4: '#22c55e', 5: '#94a3b8' };
  C.REGIONC = { Northeast: '#3b82f6', 'Mid-Atlantic': '#8b5cf6', Southeast: '#ef4444', 'Great Lakes': '#14b8a6', 'Midwest Plains': '#84cc16', 'South Central': '#f97316', Mountain: '#eab308', Pacific: '#ec4899' };
  // place each school by its state, spread in a small sunflower when a state has several (Texas has 28)
  const spot = st => INSET[st] || px(...(ST[st] || [-98, 39]));
  const pos = c => { const same = C.COLLEGES.filter(x => x.state === c.state && (!x.custom || x === c)), i = same.indexOf(c), a = i * 2.39996, d = i ? (INSET[c.state] ? 2.2 : .42) * Math.sqrt(i) : 0;
    const [x, y] = INSET[c.state] ? spot(c.state) : px(...(ST[c.state] || [-98, 39])); return INSET[c.state] ? [x + Math.cos(a) * d * 2, y + Math.sin(a) * d] : [x + Math.cos(a) * d * 1.3 * W / 58, y + Math.sin(a) * d * H / 25]; };
  // the regions, shaded by the region of the nearest state centre (drawn once)
  let SHADE = null;
  const shade = () => { if (SHADE) return SHADE; const step = 3, cen = Object.keys(ST).map(s => { const [x, y] = px(...ST[s]); return [x, y, C.regionOf(s)]; }), rows = [];
    for (let y = 0; y < H; y += step) { let run = null; for (let x = 0; x < W; x += step) { const cx = x + step / 2, cy = y + step / 2; let best = null, bd = 1e9;
        for (const c of cen) { const d = (c[0] - cx) ** 2 + (c[1] - cy) ** 2; if (d < bd) { bd = d; best = c[2]; } }
        if (run && run.r === best) run.w += step; else { if (run) rows.push(run); run = { x, y, w: step, r: best }; } } rows.push(run); }
    const lab = Object.keys(C.REGIONS).map(g => { const ss = C.REGIONS[g].filter(s => ST[s]), xy = ss.map(s => px(...ST[s])), x = xy.reduce((t, v) => t + v[0], 0) / xy.length, y = xy.reduce((t, v) => t + v[1], 0) / xy.length; return [g, x, y]; });
    SHADE = { rows, lab }; return SHADE; };

  // a campus drawn to its tier: Tier 1 is a big stadium bowl, Tier 5 a single building (your own grows with your Coaches' Office)
  function campus(tier, c1, c2, k = 1) {
    const s = [0, 1.25, 1.1, .95, .82, .7][tier] * k * 1.45, col = TIERC[tier];
    const bowl = `<ellipse rx="${9 * s}" ry="${4.6 * s}" fill="${col}" stroke="#fff" stroke-width=".8"/><ellipse rx="${6.2 * s}" ry="${2.9 * s}" fill="#4ade80"/>`;
    const hall = `<path d="M${-6 * s} ${1 * s} V${-4 * s} L0 ${-8 * s} L${6 * s} ${-4 * s} V${1 * s}Z" fill="${c1}" stroke="#fff" stroke-width=".7"/><rect x="${-2 * s}" y="${-3 * s}" width="${4 * s}" height="${4 * s}" fill="${c2}"/>`;
    const base = `<ellipse cy="${1.6 * s}" rx="${8.5 * s}" ry="${3.2 * s}" fill="rgba(0,0,0,.25)"/>`;
    return base + (tier <= 2 ? bowl + `<g transform="translate(0,${-3 * s})">${tier === 1 ? hall : ''}</g>` : hall + (tier <= 3 ? `<rect x="${5 * s}" y="${-3 * s}" width="${3 * s}" height="${4 * s}" fill="${c2}" stroke="#fff" stroke-width=".5"/>` : ''));
  }

  let sel = null, tf = 0, rf = 'mine';   // 1.16 (Q4): your region by default, with a filter for all regions and each tier
  C.openCollegeMap = id => { sel = id ?? null; C.ui.open('College Map', mapHTML); };
  A.collegemap = v => C.openCollegeMap(v === '' || v == null ? null : +v);
  A.mapsel = v => { sel = +v; C.ui.refresh(); };
  A.maptier = v => { tf = +v; sel = null; C.ui.refresh(); };
  A.mapreg = v => { rf = v; sel = null; C.ui.refresh(); };
  const offerFor = id => { const car = C.car(); return (car.offers || []).findIndex(o => o.college === id); };

  function mapHTML() {
    const car = C.car(), my = car.college, myTier = car.tier, S = C.sea(), rivals = new Set((S.teams || []).filter(t => !t.guest).map(t => t.col)), me = C.COLLEGES[my], myReg = C.regionOf(me.state);
    const out = US.map(p => px(p[0], p[1]).map(v => v.toFixed(1)).join(',')).join(' '), SH = shade(), all = rf === 'all', k = all ? .55 : .8;
    // solid tints (no transparency, so no seams between the rows): your region strongest
    const tint = g => { const h = C.REGIONC[g], t = g === myReg ? .5 : all ? .32 : .16, n = parseInt(h.slice(1), 16), m = v => Math.round(255 + (v - 255) * t);
      return `rgb(${m(n >> 16)},${m(n >> 8 & 255)},${m(n & 255)})`; };
    const regs = `<defs><clipPath id="usclip"><polygon points="${out}"/></clipPath></defs><polygon points="${out}" fill="#f8fafc"/>
      <g clip-path="url(#usclip)" shape-rendering="crispEdges">${SH.rows.map(q => `<rect x="${q.x}" y="${q.y}" width="${q.w}" height="3" fill="${tint(q.r)}"/>`).join('')}</g>
      <polygon points="${out}" fill="none" stroke="#475569" stroke-width="1" stroke-linejoin="round"/>
      ${[['AK', 4, 198, 56, 30], ['HI', 62, 206, 40, 22]].map(([st, x, y, w, h]) => { const g = C.regionOf(st); return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${tint(g)}" stroke="#475569" stroke-width=".6" stroke-dasharray="2 1.5"/><text x="${x + 3}" y="${y + 7}" font-family="Nunito" font-weight="800" font-size="5.5" fill="#334155">${st}</text>`; }).join('')}
`;
    const labels = `${SH.lab.map(([g, x, y]) => `<text x="${x.toFixed(1)}" y="${(y - 11).toFixed(1)}" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="${g === myReg ? 7.5 : 6.2}" fill="${g === myReg ? '#0f172a' : '#334155'}" stroke="#fff" stroke-width="2" paint-order="stroke" opacity="${g === myReg || all ? 1 : .7}">${g}</text>`).join('')}`;
    const pins = C.COLLEGES.filter(c => c.id !== my && !c.custom && (!tf || c.tier === tf) && (all || c.region === myReg || offerFor(c.id) >= 0)).sort((a, b) => b.tier - a.tier).map(c => {
      const [x, y] = pos(c), open = offerFor(c.id) >= 0, ghost = !open && c.tier < myTier - 1, isSel = sel === c.id;
      return `<g class="mpin ${ghost ? 'ghost' : ''} ${open ? 'open' : ''}" transform="translate(${x.toFixed(1)},${y.toFixed(1)})" data-act="mapsel" data-v="${c.id}">
        ${open ? '<circle r="16" class="mglow"/>' : ''}${isSel ? '<circle r="13" fill="none" stroke="#0f172a" stroke-width="1.8"/>' : ''}${rivals.has(c.id) && !all ? '<circle r="10" fill="none" stroke="#dc2626" stroke-width="1.2" stroke-dasharray="2 1.6"/>' : ''}${campus(c.tier, c.c1, c.c2, k)}<rect x="-9" y="-9" width="18" height="18" fill="transparent"/></g>`; }).join('');
    const [mx, my2] = pos(me), grow = .8 + Math.min(1.2, car.b.hq / 20);
    const mine = `<g class="mpin me" transform="translate(${mx.toFixed(1)},${my2.toFixed(1)})" data-act="mapsel" data-v="${my}"><circle r="${11 * grow}" fill="rgba(253,224,71,.25)" stroke="#fde047" stroke-width="1.4"/>${campus(myTier, me.c1, me.c2, grow)}
      <g transform="translate(0,${-14 * grow})"><rect x="-11" y="-6" width="22" height="10" rx="5" fill="#fde047"/><text y="1.6" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="6.5" fill="#0f172a">YOU</text></g></g>`;
    const chips = `<div class="mapchips"><button class="${!all ? 'on' : ''}" data-act="mapreg" data-v="mine">${C.esc(myReg)}</button><button class="${all ? 'on' : ''}" data-act="mapreg" data-v="all">All regions</button></div>
      <div class="mapchips">${[0, 1, 2, 3, 4, 5].map(t => `<button class="${tf === t ? 'on' : ''}" data-act="maptier" data-v="${t}" style="${t ? `--tc:${TIERC[t]}` : ''}">${t ? 'T' + t : 'All'}</button>`).join('')}</div>`;
    const n = (car.offers || []).length;
    let info = `<p class="note" style="text-align:center">${n ? `🔔 ${n} school${n > 1 ? 's want' : ' wants'} you as head coach: the glowing campuses.` : 'Job openings appear at the end of each season. Tap any campus to see the program.'}</p>`;
    if (sel != null) { const c = C.COLLEGES[sel], i = offerFor(c.id), mineSel = c.id === my, tier = mineSel ? myTier : c.tier;
      const status = mineSel ? `Your program · ${C.tierLabel()}` : i >= 0 ? '🔔 Job opening for you' : c.tier < myTier - 1 ? `🔒 Out of reach: get to Tier ${c.tier + 1} first` : rivals.has(c.id) ? '⚔️ In your conference this season' : 'Not hiring right now';
      info = `<div class="mapcard" style="--tc:${TIERC[tier]}">${C.crestSVG(c.c1, c.c2, c.abbr.slice(0, 2), 46)}<div><b>${C.esc(c.full)}</b><small>${C.esc(c.mascot)} · ${c.state} · ${C.esc(C.regionOf(c.state))} · ${C.TIERS[tier].n}: ${C.TIERS[tier].name}</small><em>${status}</em></div>
        ${i >= 0 ? `<button class="btn sm2 claim" data-act="offers">View offer</button>` : ''}</div>`; }
    const legend = `<div class="maplegend">${[1, 2, 3, 4, 5].map(t => `<span><i style="background:${TIERC[t]}"></i>${C.TIERS[t].n}</span>`).join('')}${!all ? '<span><i class="rv"></i>Your conference</span>' : ''}</div>`;
    const cnt = C.COLLEGES.filter(c => !c.custom).length;
    return `${chips}<div class="mapbox"><svg viewBox="0 0 ${W} ${H}" width="100%">${regs}${pins}${mine}<g pointer-events="none">${labels}</g></svg></div>${legend}${info}
      <p class="note">${cnt} programs in 8 regions, 46 in each. Your conference is your region's colleges at your tier; the National Championship brings in the other regions' champions. All are run by the game for now; when Event Modes open at Division II, other coaches will appear here too.</p>`;
  }
})(window.CFC);
