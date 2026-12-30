// SoccerU 1.31 (SCOPE_1.31 s7): training from TRAINING_SCREENS_MOCKUP_v1 (approved). Plans line up in every slot:
// two for everyone, three with VIP on, four with VIP on at VIP 6. The count includes the plan that is running.
(function (C) {
  const A = C.ACTS, e = C.esc, W = () => { const c = C.car(); return c.devw || (c.devw = []); };   // [{pid, focus, lane}] in order
  C.LINE131 = { base: 2, vip: 1, more: 1, moreAt: 6 };
  C.lineMax131 = () => { const L = C.LINE131, on = C.vipOn && C.vipOn(); return L.base + (on ? L.vip : 0) + (on && C.vipLv() >= L.moreAt ? L.more : 0); };
  const laneOf = pid => { const q = C.inDev(pid); if (q) return q.lane; const w = W().find(x => x.pid === pid); return w ? w.lane : null; };
  const run = l => C.laneItem(C.car().devq, l), wait = l => W().filter(x => x.lane === l), count = l => (run(l) ? 1 : 0) + wait(l).length;
  // where a new plan would go: { lane, now, at } (at = when it starts), or null when everything is full
  C.lineFor131 = (pid, want) => { const n = C.devOpenSlots(), max = C.lineMax131(), mine = laneOf(pid), free = l => count(l) < max;
    const end = l => { const q = run(l); if (!q) return C.now(); return wait(l).reduce((t, w) => { const p = C.P(w.pid); return p ? t + C.planTime(p, w.focus) * 1000 : t; }, q.end); };
    const ok = l => ({ lane: l, now: !run(l) && !wait(l).length, at: end(l) });
    if (mine != null) return free(mine) ? ok(mine) : null;   // a player trains in one slot at a time
    if (want != null && want < n && free(want)) return ok(want);
    const L = Array.from({ length: n }, (_, i) => i).filter(free).map(ok).sort((a, b) => a.at - b.at || a.lane - b.lane); return L[0] || null; };
  { const o = C.startPlan; C.startPlan = (pid, focus) => { const p = C.P(pid), car = C.car(); if (!p) return false; if (car.pre) return 'pre'; const s = C.lineFor131(pid, C.lane131); if (!s) return false;
      if (s.now) return o(pid, focus);
      if (!focus.startsWith('pos:')) { const g = p.year <= 2 ? 2 : 1, q = C.inDev(pid), n = W().filter(x => x.pid === pid && x.focus === focus).length + (q && q.focus === focus ? 1 : 0); if (p.a[focus] + n * g >= C.attrCap(p, focus)) return 'cap'; }
      W().push({ pid, focus, lane: s.lane }); C.meta().ms.train = (C.meta().ms.train || 0) + 1; C.dailyEvent('train'); C.save(); return 'line'; }; }
  // when a plan ends the next one in that slot starts at that moment, also while you were away
  { const o = C.tickDev; C.tickDev = () => { const car = C.car(); if (!car || !car.devq) return []; const msgs = []; car.devw = (car.devw || []).filter(w => C.P(w.pid));
      for (let i = 0; i < 40; i++) { const t = C.now(), done = car.devq.filter(q => q.end <= t).map(q => ({ lane: q.lane, end: Math.max(q.end, q.cut || 0) })); if (done.length) msgs.push(...o()); let more = 0;
        if (!car.pre) { const idle = [...new Set(car.devw.map(w => w.lane))].filter(l => !run(l));
          idle.forEach(l => { const k = car.devw.findIndex(w => w.lane === l), w = car.devw[k], p = C.P(w.pid); car.devw.splice(k, 1); more = 1; if (!p || (!w.focus.startsWith('pos:') && p.a[w.focus] >= C.attrCap(p, w.focus))) return;
            const d = done.find(x => x.lane === l), at = d ? Math.min(d.end, t) : t; car.devq.push({ pid: w.pid, focus: w.focus, start: at, end: at + C.planTime(p, w.focus) * 1000, lane: l }); }); }
        if (!done.length && !more) break; }
      if (msgs.length) C.save(); return msgs; }; }
  // speeding a plan up never gives the next one a head start
  { const o = C.useSpeed; if (o) C.useSpeed = (kind, id, ...a) => { const r = o(kind, id, ...a); if (kind === 't') { const q = C.inDev(id); if (q && q.end < C.now()) q.end = C.now(); } return r; }; }

  // ---------- pieces ----------
  const fc = (p, s = 36) => `<span class="f8" style="width:${s}px;height:${s}px">${C.faceOf(p)}</span>`, YR = ['', 'Freshman', 'Sophomore', 'Junior', 'Senior', '5th year'];
  const REPO = '<span class="rp9"><svg viewBox="0 0 24 24" width="21" height="21"><path d="M4 9h14M14 4.5 19 9l-5 4.5M20 16.500H6M10 12l-5 4.500L10 21" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
  const isPos = f => f.startsWith('pos:'), ic = (p, f) => `<span class="ic8">${isPos(f) ? REPO : C.attrsOf(p)[f][0]}</span>`, nm = (p, f) => isPos(f) ? f.slice(4) : C.attrsOf(p)[f][1];
  const inc = p => p.year <= 2 ? 2 : 1, ar = '<i class="ar9"></i>', gain = (p, k) => `${p.a[k]}${ar}<span class="up9">${Math.min(C.attrCap(p, k), p.a[k] + inc(p))}</span> <span class="lim9">(${C.attrCap(p, k)})</span>`;
  const tm = s => { const m = Math.max(1, Math.round(s / 60)); return m < 60 ? m + 'm' : Math.floor(m / 60) + 'h ' + m % 60 + 'm'; };
  const best = p => { const o = Object.keys(C.attrsOf(p)).filter(k => p.a[k] < C.attrCap(p, k)), key = C.KEY[p.pos].filter(k => o.includes(k)); return (key.length ? key : o).sort((a, b) => (C.attrCap(p, b) - p.a[b]) - (C.attrCap(p, a) - p.a[a]))[0]; };
  const speed = p => { const y = !p ? 1 : p.year === 1 ? 1.2 : p.year === 2 ? 1.1 : 1; return Math.round(((1 + C.level('training') * C.ECON.training.speedPerLv + C.pbv('trn') + C.staffF('dev') * .25) * y * (1 + C.vipB('train')) - 1) * 100); };
  const pos = p => C.topPositions(p).map(([x, v]) => `<span class="pi8 s" style="background:${C.PILL[C.fit(p, x)]}">${x}${v}</span>`).join('');
  A.trspeed131 = id => C.ui.open('Training speed', () => { const rw = (a, b) => `<div class="gp8 ln"><span>${a}</span><b>${b}</b></div>`, pc = v => `+${Math.round(v * 1000) / 10}%`, tg = C.level('training') * C.ECON.training.speedPerLv, rs = C.pbv('trn'), st = C.staffF('dev') * .25, v = C.vipB('train');
    return `<div class="m8"><div class="c8">${rw(`Training Ground Lv ${C.level('training')}`, pc(tg))}${rs ? rw('Research', pc(rs)) : ''}${st ? rw('Development coach', pc(st)) : ''}${v ? rw(`VIP ${C.vipLv()}`, pc(v)) : ''}<div class="gp8 tot"><span>Every player</span><b>+${speed()}%</b></div></div>
      <div class="c8"><h4>Younger players learn more</h4><div class="yr9"><span></span><span>Speed</span><span>Each plan</span><b>Freshmen</b><b class="hi">+20%</b><b class="hi">+2</b><b>Sophomores</b><b class="hi">+10%</b><b class="hi">+2</b><b>Older</b><b>–</b><b>+1</b></div></div></div>`; }, { popup: true });

  // ---------- the Training page ----------
  const slot = (l, i) => { const q = run(l), p = q && C.P(q.pid), w = wait(l), max = C.lineMax131(), on = C.vipOn(), top = C.LINE131.base + C.LINE131.vip + C.LINE131.more;
    if (!q || !p) return `<div class="tq8 idle9"><b>Free slot</b><button class="b9 gr8" data-act="trnext131" data-v="${l}">Start a plan</button></div>`;
    const cells = [], places = Math.max(top - 1, w.length); for (let k = 0; k < places; k++) { const x = w[k], xp = x && C.P(x.pid);
      if (xp) cells.push(`<button class="tw8" data-act="trout131" data-v="${W().indexOf(x)}" aria-label="${e(xp.ln)}, next in line">${fc(xp, 28)}${ic(xp, x.focus)}<span>${isPos(x.focus) ? x.focus.slice(4) : '+' + inc(xp)}</span></button>`);
      else if (k < max - 1) cells.push(`<button class="em8" data-act="trnext131" data-v="${l}">+ Add next</button>`);
      else { const six = k >= C.LINE131.base + C.LINE131.vip - 1; cells.push(`<button class="lk8" data-act="vip"><span class="vb9">${six ? 'VIP ' + C.LINE131.moreAt : 'VIP'}</span> Add</button>`); } }
    const pc = Math.max(2, Math.min(100, 100 * (C.now() - q.start) / Math.max(1, q.end - q.start)));
    return `<div class="tq8"><div class="run8">${fc(p, 40)}<div class="wd8">${e(C.sn(p))}<small><span class="sm9">${ic(p, q.focus)}</span> ${nm(p, q.focus)} · <span data-until="${q.end}">${C.dur(C.remaining(q))}</span></small></div><button class="b9 bl8" data-act="devspeedpop" data-v="${p.id}">Speed Up</button></div><div class="bar8"><i style="width:${pc}%"></i></div><div class="nx8" style="grid-template-columns:repeat(${cells.length},1fr)">${cells.join('')}</div></div>`; };
  const who = p => { const k = best(p), l = laneOf(p.id) != null; return `<div class="wt8">${fc(p)}<button class="nm9" data-act="player" data-v="${p.id}">${e(C.sn(p))} <small>${p.pos} · ${YR[p.year]}</small>${p.year >= 5 ? '<small class="bad8"> Leaves after this season</small>' : ''}<div class="g8">${k ? `${ic(p, k)} ${nm(p, k)} ${gain(p, k)}` : '<small>At the limit in every skill</small>'}</div></button><button class="b9 ${l ? 'bl8' : 'gr8'}" data-act="train" data-v="${p.id}">Train</button></div>`; };
  const score = p => (p.year >= 5 ? -300 : 0) + (laneOf(p.id) != null ? -120 : 0) + (5 - p.year) * 30 + (p.pot - p.rating) + ((C.tac().xi || []).includes(p.id) ? 10 : 0), list = () => C.car().squad.filter(p => !p.inj).slice().sort((a, b) => score(b) - score(a));
  C.openTrainingPage = () => { C.lane131 = null; C.ui.open('Training', () => { const car = C.car(), n = C.devOpenSlots(), used = (car.devq || []).length, lanes = Array.from({ length: Math.max(n, ...car.devq.map(q => q.lane + 1), 0) }, (_, i) => i), a = C.acct();
    const more = C.DEVSLOTS.filter(s => !C.devSlotOpen(s.id)).map(s => `<button data-act="devslot" data-v="${s.id}">+ Slot<small>${s.id === 'vip' ? "Coach's Club" : s.id === 'prog' ? 'Training Ground Lv 10' : '$2.99, yours to keep'}</small></button>`);
    return `<div class="m8">${car.pre ? '<div class="on8"><span>Training starts with the season.</span></div>' : ''}<h4 class="h9">Slots<small>${used} of ${n} in use</small></h4>${car.pre ? '' : lanes.map(slot).join('')}${more.length ? `<div class="sl8">${more.join('')}</div>` : ''}
      <button class="in8" data-act="trspeed131">Training speed <b>+${speed()}%</b><span class="q8">i</span></button>${car.pre ? '' : `<h4 class="h9">Who to train</h4>${list().map(who).join('')}`}</div>`; }); };
  A.trnext131 = l => { C.lane131 = +l; C.ui.open('Who trains next?', () => `<div class="m8">${list().filter(p => laneOf(p.id) == null || laneOf(p.id) === C.lane131).map(who).join('')}</div>`); };
  A.trout131 = i => { const w = W()[+i], p = w && C.P(w.pid); if (!p) return; C.ui.open('Next in line', () => `<div class="m8"><div class="c8 rw8">${fc(p, 42)}<b class="pn">${e(C.sn(p))}</b><span class="g8" style="margin-left:auto">${ic(p, w.focus)} ${nm(p, w.focus)}</span></div><div class="ft8"><button class="gy8" data-act="back">Keep</button><button class="rd8" data-act="troutok131" data-v="${i}">Remove</button></div></div>`, { popup: true }); };
  A.troutok131 = i => { W().splice(+i, 1); C.save(); C.ui.back(); };

  // ---------- the Training plan page: one line a skill, the coach's pick first ----------
  const starts = p => { const s = C.lineFor131(p.id, C.lane131); return !s ? '<div class="st9">Every slot and line is full.</div>' : s.now ? '' : `<div class="st9">This plan starts in ${tm((s.at - C.now()) / 1000)}.</div>`; };
  C.openTrain = id => C.ui.open('Training plan', () => { const p = C.P(id); if (!p) return ''; const bk = best(p), full = !C.lineFor131(id, C.lane131), c = C.onStaff().find(x => x.spec === (p.pos === 'GK' ? 'gk' : 'dev')) || C.onStaff()[0], left = p.stars + 2 - p.dev;
    const ks = Object.keys(C.attrsOf(p)).sort((a, b) => (b === bk) - (a === bk) || C.KEY[p.pos].includes(b) - C.KEY[p.pos].includes(a));
    return `<div class="m8"><div class="c8"><div class="rw8">${fc(p, 54)}<div style="flex:1;min-width:0"><b class="pn">${e(C.sn(p))}</b><div class="rw8 ps9">${pos(p)}</div></div><div class="rt9">${p.rating} <span class="up9">/ ${p.pot}</span><small>${p.stars < 5 ? `${left} more plan${left > 1 ? 's' : ''} = 1 star` : '5 stars'}</small></div></div></div>
      ${ks.map((k, i) => { const at = p.a[k] >= C.attrCap(p, k), r = k === bk; return `<div class="sr8 ${r ? 'rec' : ''}">${ic(p, k)}<span class="sn9">${nm(p, k)}</span><span>${at ? `${p.a[k]} <span class="lim9">Limit</span>` : gain(p, k)}</span><span class="t">${at ? '' : tm(C.planTime(p, k))}</span><button class="b9 ${r ? 'gr8' : 'bl8'}" data-act="${full ? 'trfull131' : 'planask'}" data-v="${id}|${k}" ${at ? 'disabled' : ''}>Train</button></div>${r && c ? `<div class="rw8 ck9"><i class="cf8">${C.coachFace(c)}</i>Coach's pick: most room to grow</div>` : ''}`; }).join('')}
      ${p.pos === 'GK' ? '' : `<div class="sr8 rp8">${REPO}<span>Reposition</span><button class="b9 bl8" data-act="reposask" data-v="${id}">Choose</button></div>`}
      <button class="in8" data-act="trspeed131" data-v="${id}">Training speed <b>+${speed(p)}%</b><span class="q8">i</span></button>${starts(p)}</div>`; });
  A.trfull131 = () => C.slotsBusy();
  A.train = v => { if (C.car().pre) return C.ui.open('Training', () => '<div class="m8"><div class="c8">Training starts with the season.</div><div class="ft8"><button class="gr8" data-act="back">OK</button></div></div>', { popup: true }); C.openTrain(v); };
  A.planask = v => { const [id, f] = v.split('|'), p = C.P(id), s = C.lineFor131(id, C.lane131); if (!s) return C.slotsBusy();
    C.ui.open(s.now ? 'Start training?' : 'Add to the line?', () => `<div class="m8"><div class="c8 rw8">${fc(p, 42)}<b class="pn">${e(C.sn(p))}</b><span class="g8" style="margin-left:auto">${ic(p, f)} ${isPos(f) ? nm(p, f) : `${nm(p, f)} ${gain(p, f)}`}</span></div><div class="c8">${C.trOrig132(p, f, tm)}<div class="gp8"><span>Time</span><b class="ink8">${tm(C.planTime(p, f))}</b></div>${s.now ? '' : `<div class="gp8"><span>Starts in</span><b class="ink8">${tm((s.at - C.now()) / 1000)}</b></div>`}</div><div class="ft8"><button class="gy8" data-act="back">Cancel</button><button class="gr8" data-act="plan" data-v="${v}">${s.now ? 'Start' : 'Add'}</button></div></div>`, { popup: true }); };
  A.plan = v => { const [pid, f] = v.split('|'), r = C.startPlan(pid, f);
    if (r === true || r === 'line') { C.toast(r === true ? 'Training started' : 'Added to the line'); C.lane131 = null; const t = ['Training', 'Player'].find(x => C.ui.has131(x)); t ? C.ui.popTo(t) : C.ui.closeAll(); if (C.tab === 'squad') C.render(); }
    else if (r === 'pre') C.toast('Training starts with the season'); else if (r === 'cash') C.toast('Not enough Booster $'); else if (r === 'cap') C.toast("At this player's limit"); else C.slotsBusy(); };
  A.reposask = id => { const p = C.P(id), after = q => { const fb = p.fitB || (p.fitB = {}), was = fb[q]; fb[q] = (was || 0) + 1; const r = [C.posRating(p, q), C.fit(p, q)]; if (was == null) delete fb[q]; else fb[q] = was; return r; };
    C.ui.open('Reposition: ' + C.sn(p), () => { const L = C.nearPositions(p).map(q => [q, C.posRating(p, q), C.fit(p, q), ...after(q)]).sort((a, b) => b[3] - a[3]), pl = (q, r, f) => `<span class="pi8" style="background:${C.PILL[f]}">${q}${r}</span>`;
      return `<div class="m8"><div class="rw8">${fc(p, 42)}<b class="pn">Now</b>${pl(p.pos, C.posRating(p, p.pos), 5)}<button class="q8" style="margin-left:auto;border:0" data-act="repoinfo131" aria-label="How it works">i</button></div>${L.length ? L.map(([q, r, f, r2, f2], i) => `<div class="sr8 rs9 ${i ? '' : 'rec'}">${pl(q, r, f)}${ar}${pl(q, r2, f2)}<span class="t">${tm(C.planTime(p, 'pos:' + q))}</span><button class="b9 ${i ? 'bl8' : 'gr8'}" data-act="planask" data-v="${id}|pos:${q}">Train</button></div>`).join('') : '<div class="c8">No position left that can improve.</div>'}</div>`; }, { popup: true }); };
  A.repoinfo131 = () => C.ui.open('Reposition', () => `<div class="m8"><div class="c8">${[5, 4, 3, 2, 1].map(f => `<div class="gp8"><span class="pi8 s" style="background:${C.PILL[f]}">${C.FITLABEL[f]}</span></div>`).join('')}</div><ul class="ln8"><li><span>Each plan moves a position up one step, up to 3 steps.</span></li><li><span>Playing there for 20 minutes or more also helps.</span></li></ul></div>`, { popup: true });

  // ---------- after a promotion: better recruits (item 48b) ----------
  C.fresh131 = (tier = C.car().tier) => { const j = C.car().job, now = tier === C.car().tier; return Math.round((now ? j.rating : C.ECON.tierRating[tier] + 2) - 7 + 5 + C.level('recruit') * .6 + 3.5); };
  C.recruits131 = () => { const xi = C.xiRating(), f = C.fresh131(); if (f < xi + 2) return false; C.ui.open('Better recruits', () => `<div class="m8"><div class="c8 sum8"><div>Your XI<b>${xi}</b></div>${ar}<div>New freshmen<b class="up9">${f}</b></div></div><div class="ct9">${C.tierLabel().replace(/^FCSA /, '')} attracts better freshmen. Sign a few before the season.</div><div class="ft8"><button class="gy8" data-act="back">Later</button><button class="gr8" data-act="gorec131">Recruit</button></div></div>`, { popup: true }); return true; };
  A.gorec131 = () => { C.ui.closeAll(); C.act('tab', 'recruit'); };
})(window.CFC);
