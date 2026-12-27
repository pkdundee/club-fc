/* CLUB FC 1.15 module (SCOPE_1.15): selection, coaches and Freshness */
(function () {
  const C = window.CFC, A = C.ACTS;
  const FITM = [0, .5, .7, .85, .95, 1];

  // ================= 1. QA-303: Auto-pick = the strongest XI for the formation, as a whole =================
  // Every available player against every position (rating × position fit × Freshness, as the old fill), solved as one
  // assignment (Hungarian method), so an early position never takes a player who is worth more elsewhere.
  C.xiScore = (p, pos) => p.rating * FITM[C.fit(p, pos)] * (.6 + .4 * (p.energy == null ? 100 : p.energy) / 100) + (p.promise === 'starter' ? 6 : 0);
  function assign(cost) {   // rows = positions (n), cols = players (m >= n); minimises total cost; returns col for each row
    const n = cost.length, m = cost[0].length, INF = 1e18, u = new Array(n + 1).fill(0), v = new Array(m + 1).fill(0), p = new Array(m + 1).fill(0), way = new Array(m + 1).fill(0);
    for (let i = 1; i <= n; i++) { p[0] = i; let j0 = 0; const minv = new Array(m + 1).fill(INF), used = new Array(m + 1).fill(false);
      do { used[j0] = true; const i0 = p[j0]; let delta = INF, j1 = 0;
        for (let j = 1; j <= m; j++) if (!used[j]) { const cur = cost[i0 - 1][j - 1] - u[i0] - v[j]; if (cur < minv[j]) { minv[j] = cur; way[j] = j0; } if (minv[j] < delta) { delta = minv[j]; j1 = j; } }
        for (let j = 0; j <= m; j++) if (used[j]) { u[p[j]] += delta; v[j] -= delta; } else minv[j] -= delta;
        j0 = j1; } while (p[j0] !== 0);
      do { const j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0); }
    const res = new Array(n).fill(-1); for (let j = 1; j <= m; j++) if (p[j]) res[p[j] - 1] = j - 1; return res; }
  // the best XI for a formation from a pool of players (default: your available squad); returns { ids, score }
  C.bestXI = (form, pool, scoreFn) => { const F = C.FORMATIONS[form], sf = scoreFn || C.xiScore; pool = (pool || C.car().squad).filter(C.available);
    if (!F || !pool.length) return { ids: F ? F.map(() => null) : [], score: 0 };
    const cols = pool.slice(); while (cols.length < F.length) cols.push(null);
    const cost = F.map(s => cols.map(p => p ? -sf(p, s[0]) : 0)), pick = assign(cost);
    const ids = pick.map(j => cols[j] ? cols[j].id : null), score = pick.reduce((t, j, i) => t + (cols[j] ? sf(cols[j], F[i][0]) : 0), 0);
    return { ids, score }; };
  C.xiTotal = (form, ids) => { const F = C.FORMATIONS[form]; return ids.reduce((t, id, i) => { const p = id && C.P(id); return t + (p && C.available(p) ? C.xiScore(p, F[i][0]) : 0); }, 0); };
  C.autoPick = () => { const t = C.tac(); const b = C.bestXI(t.form); t.xi = b.ids; t.bench = []; t.empty = []; C.tac(); C.save(); };
  // changing the formation keeps your players where they fit best; if a re-pick would be clearly stronger, offer it
  A.form = v => { C.setForm(v); C.ui.refresh(); const t = C.tac(), now = C.xiTotal(t.form, t.xi), best = C.bestXI(t.form).score;
    if (best > now * 1.02 + 1) C.confirm(`Re-pick for ${t.form}?`, `<p class="note" style="margin-top:0">Your players moved to the nearest places in the ${t.form}. Auto-pick can choose the strongest XI for this formation as a whole: about <b>${Math.round((best / Math.max(1, now) - 1) * 100)}% stronger</b> on rating, position and Freshness.</p>`, 'Re-pick', 'autopick', ''); };

  // ================= 2. QA-304: coach advice against the opponent (FEEDBACK 274: scales with the coach, with a "why" line) =================
  // C.FORM_EDGE[a][b] = average goal difference of formation a against formation b at equal ratings, measured by the match engine
  // (tools/regression/formlab.py, 1.15). The advice weighs that edge against how strong your best XI is in each formation.
  // measured 1 Dec 2026 on the 1.15.03 engine: 11 formations, 15 matches each way per pair, rating 60 (results/formlab_v11503_final.json)
  C.FORM_EDGE = {"4-3-3":{"4-3-3":0,"4-4-2":0.02,"4-2-3-1":0.15,"3-5-2":-0.04,"5-3-2":0.0,"4-1-4-1":-0.05,"4-4-1-1":-0.03,"4-1-2-1-2":0.09,"4-3-2-1":0.17,"3-4-3":-0.11,"5-4-1":-0.21},"4-4-2":{"4-3-3":-0.02,"4-4-2":0,"4-2-3-1":-0.3,"3-5-2":0.51,"5-3-2":0.24,"4-1-4-1":0.02,"4-4-1-1":-0.41,"4-1-2-1-2":-0.09,"4-3-2-1":-0.32,"3-4-3":0.19,"5-4-1":0.18},"4-2-3-1":{"4-3-3":-0.15,"4-4-2":0.3,"4-2-3-1":0,"3-5-2":-0.04,"5-3-2":0.11,"4-1-4-1":0.03,"4-4-1-1":0.03,"4-1-2-1-2":0.2,"4-3-2-1":0.02,"3-4-3":-0.13,"5-4-1":-0.38},"3-5-2":{"4-3-3":0.04,"4-4-2":-0.51,"4-2-3-1":0.04,"3-5-2":0,"5-3-2":-0.03,"4-1-4-1":0.16,"4-4-1-1":0.15,"4-1-2-1-2":-0.2,"4-3-2-1":-0.16,"3-4-3":0.29,"5-4-1":0.23},"5-3-2":{"4-3-3":-0.0,"4-4-2":-0.24,"4-2-3-1":-0.11,"3-5-2":0.03,"5-3-2":0,"4-1-4-1":0.02,"4-4-1-1":-0.01,"4-1-2-1-2":-0.15,"4-3-2-1":0.04,"3-4-3":0.15,"5-4-1":0.29},"4-1-4-1":{"4-3-3":0.05,"4-4-2":-0.02,"4-2-3-1":-0.03,"3-5-2":-0.16,"5-3-2":-0.02,"4-1-4-1":0,"4-4-1-1":0.09,"4-1-2-1-2":0.03,"4-3-2-1":0.08,"3-4-3":0.05,"5-4-1":-0.07},"4-4-1-1":{"4-3-3":0.03,"4-4-2":0.41,"4-2-3-1":-0.03,"3-5-2":-0.15,"5-3-2":0.01,"4-1-4-1":-0.09,"4-4-1-1":0,"4-1-2-1-2":0.08,"4-3-2-1":-0.06,"3-4-3":-0.1,"5-4-1":-0.1},"4-1-2-1-2":{"4-3-3":-0.09,"4-4-2":0.09,"4-2-3-1":-0.2,"3-5-2":0.2,"5-3-2":0.15,"4-1-4-1":-0.03,"4-4-1-1":-0.08,"4-1-2-1-2":0,"4-3-2-1":-0.07,"3-4-3":-0.01,"5-4-1":0.03},"4-3-2-1":{"4-3-3":-0.17,"4-4-2":0.32,"4-2-3-1":-0.02,"3-5-2":0.16,"5-3-2":-0.04,"4-1-4-1":-0.08,"4-4-1-1":0.06,"4-1-2-1-2":0.07,"4-3-2-1":0,"3-4-3":-0.27,"5-4-1":-0.03},"3-4-3":{"4-3-3":0.11,"4-4-2":-0.19,"4-2-3-1":0.13,"3-5-2":-0.29,"5-3-2":-0.15,"4-1-4-1":-0.05,"4-4-1-1":0.1,"4-1-2-1-2":0.01,"4-3-2-1":0.27,"3-4-3":0,"5-4-1":0.06},"5-4-1":{"4-3-3":0.21,"4-4-2":-0.18,"4-2-3-1":0.38,"3-5-2":-0.23,"5-3-2":-0.29,"4-1-4-1":0.07,"4-4-1-1":0.1,"4-1-2-1-2":-0.03,"4-3-2-1":0.03,"3-4-3":-0.06,"5-4-1":0}};   // 1.31: 320 matches a pair, overall strength taken out (results/t131/form_edge_131.json)
  const GD_PER_PT = .1;   // about 0.1 goals a game per point of average XI strength (provisional)
  // 1.31 (item 69): the advice is as good as your best coach, the Analysis Suite and Opponent Analysis research. (Its old name was also used by the coach skill upgrades since 1.21, so it had stopped showing.)
  C.adviceSkill131 = () => { const on = C.onStaff(); if (!on.length) return { s: 0, c: null }; const best = on.slice().sort((a, b) => C.coachQ(b) - C.coachQ(a))[0], lv = C.eff('video') || 0;
    return { s: Math.min(1, .2 + .35 * (C.coachQ(best) || 0) / 100 + .3 * Math.min(1, lv / 50) + .15 * Math.min(1, (C.pbv('oppan') || 0) / .1)), c: best }; };
  const nextOpp = () => { const f = C.myFixture && C.myFixture(), S = C.sea && C.sea(); if (!f || !S || f.hs != null) return null; const ti = f.h === 0 ? f.a : f.h; let T = null; try { T = C.oppTeam(ti); } catch (e) { } return T ? { f, ti, T, info: S.teams[ti] } : null; };
  const lines = form => { const F = C.FORMATIONS[form], g = { def: 0, mid: 0, fwd: 0 }; F.forEach(s => { const k = C.POSGROUP(s[0]); if (g[k] != null) g[k]++; }); return g; };
  const wide = form => C.FORMATIONS[form].filter(s => ['LW', 'RW', 'LM', 'RM', 'LB', 'RB'].includes(s[0]) && !['LB', 'RB'].includes(s[0])).length;
  C.coachPlan = () => { const o = nextOpp(); if (!o) return null; const { s, c } = C.adviceSkill131(); if (!c) return null;
    const of = o.T.form, forms = Object.keys(C.FORMATIONS), seed = (o.f.md || 1) * 97 + o.ti * 13, r = C.rng(seed);
    const cand = forms.map(f => { const b = C.bestXI(f); return { f, b, edge: ((C.FORM_EDGE[f] || {})[of] || 0), str: b.score / 11 }; });
    const top = Math.max(...cand.map(x => x.str));
    cand.forEach(x => { x.val = x.edge + (x.str - top) * GD_PER_PT; x.est = x.val + (r() - .5) * 2 * (1 - s) * .35; });   // a weaker coach misjudges by up to about ±0.35 goals
    const pick = cand.slice().sort((a, b) => b.est - a.est)[0], trueBest = cand.slice().sort((a, b) => b.val - a.val)[0];
    // the why: their shape and lines, the numbers battle, and the key duel (more detail from a better coach)
    const L = g => { const l = o.T.xi.filter(p => C.POSGROUP(p.pos) === g); return l.length ? l.reduce((t, p) => t + p.rating, 0) / l.length : 0; };
    const NAME = { def: 'defense', mid: 'midfield', fwd: 'attack' }, ranked = ['def', 'mid', 'fwd'].sort((a, b) => L(b) - L(a));
    const us = lines(pick.f), them = lines(of), why = [`They play ${of}, strongest in ${NAME[ranked[0]]}${s >= .45 ? `, weakest in ${NAME[ranked[2]]}` : ''}.`];
    const ed = (C.FORM_EDGE[pick.f] || {})[of] || 0;
    if (ed >= .25) why.push(`On the film, a ${pick.f} gets the better of a ${of}${us.mid > them.mid ? `: ${us.mid} in midfield against their ${them.mid}` : us.mid >= them.mid ? ': it crowds the middle' : ''}.`);
    else if (us.mid > them.mid) why.push(`A ${pick.f} gives us ${us.mid} in midfield against their ${them.mid}.`);
    else if (them.fwd >= 3 && us.def >= 4) why.push(`A ${pick.f} keeps ${us.def} at the back against their front three.`);
    else if (wide(pick.f) > wide(of)) why.push(`A ${pick.f} stretches them in the wide areas.`);
    else why.push(`A ${pick.f} suits our best players.`);
    if (s >= .6) { const star = o.T.xi.slice().sort((a, b) => b.rating - a.rating)[0], F = C.FORMATIONS[pick.f], g = C.POSGROUP(star.pos), opp = g === 'fwd' ? 'def' : g === 'def' ? 'fwd' : 'mid';
      const mine = pick.b.ids.map((id, i) => [C.P(id), F[i][0]]).filter(([p, pos]) => p && C.POSGROUP(pos) === opp).sort((a, b) => b[0].rating - a[0].rating)[0];
      if (mine) why.push(`${mine[0].ln} picks up their best player, ${star.ln} (${star.pos} ${star.rating}).`); }
    return { coach: c, s, opp: o, pick, sure: pick === trueBest, why: why.join(' '), cur: C.tac().form, curXI: C.xiTotal(C.tac().form, C.tac().xi) }; };
  C.coachCardHTML = () => { const P = C.coachPlan(); if (!P) return ''; const t = C.tac(), same = P.pick.f === t.form, xiSame = same && P.pick.b.ids.every((id, i) => id === t.xi[i]);
    const stars = Math.max(1, Math.min(5, Math.round(P.s * 5)));
    return `<div class="cadv15"><div class="hd"><span class="cf">${C.coachFace(P.coach)}</span><span class="nm"><b>${C.esc(P.coach.fn[0] + '. ' + P.coach.ln)} · ${C.SPECS[P.coach.spec][1]}</b><small>Read of the opponent ${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}</small></span></div>
      <p class="rec">v ${C.esc(P.opp.info.name)}: <b>${P.pick.f}</b>${same ? ' (your formation)' : ''}</p><p class="why">${C.esc(P.why)}</p>
      ${xiSame ? '<p class="ok15">Your XI is already the one I\'d pick.</p>' : `<button class="btn full go" data-act="coachapply">Use ${P.pick.f} and the strongest XI</button>`}</div>`; };
  A.coachapply = () => { const P = C.coachPlan(); if (!P) return; const t = C.tac(); if (t.form !== P.pick.f) C.setForm(P.pick.f); t.xi = P.pick.b.ids.slice(); t.bench = []; t.empty = []; C.tac(); C.save(); C.toast(`${P.pick.f} and the strongest XI set`); C.ui.refresh(); if (C.render) C.render(); };
  // on Tactics (the coach line at the top) and on the Pre-match screen (under the Analysis Suite report)
  const oAdv = C.advice; C.advice = spec => spec === 'tac' && nextOpp() ? (C.coachCardHTML() || oAdv(spec)) : oAdv(spec);
  const oScout = C.scoutHTML; C.scoutHTML = f => (oScout ? oScout(f) : '') + C.coachCardHTML();

  // ================= 3. QA-305: the coach warns about tired starters before kick-off (FEEDBACK 274: below 70%; better coaches warn earlier) =================
  C.tiredLimit = () => 70 + Math.round(10 * Math.max(C.staffF ? C.staffF('snc') : 0, C.adviceSkill131().s * .6));   // 70% … about 80%
  let okFix = null;
  const tiredStarters = () => { const t = C.tac(), F = C.FORMATIONS[t.form], lim = C.tiredLimit();
    return t.xi.map((id, i) => [C.P(id), F[i][0], i]).filter(([p]) => p && p.energy < lim).sort((a, b) => a[0].energy - b[0].energy); };
  const freshSwap = (p, pos) => { const t = C.tac(), lim = C.tiredLimit(); return C.car().squad.filter(q => C.available(q) && !t.xi.includes(q.id) && q.energy >= lim && C.fit(q, pos) >= 3).sort((a, b) => C.xiScore(b, pos) - C.xiScore(a, pos))[0] || null; };
  function guard(go, kind) { return () => { const f = C.myFixture && C.myFixture(), key = f ? (C.sea().n + ':' + f.md) : 'x', tired = tiredStarters();
    if (!tired.length || okFix === key) return go();
    if (C.stopCountdown) C.stopCountdown();
    const { c } = C.adviceSkill131(), [p, pos] = tired[0], alt = freshSwap(p, pos), more = tired.length - 1;
    C.ui.open('Before kick-off', () => C.card13({ pic: c ? `<span style="display:block;width:84px;height:84px;border-radius:50%;overflow:hidden;background:#1e293b">${C.coachFace(c)}</span>` : C.DROP(84), title: c ? C.esc(c.fn[0] + '. ' + c.ln) : 'Your coach', lv: `${tired.length} tired starter${tired.length > 1 ? 's' : ''}`, xp: `Below ${C.tiredLimit()}% Freshness`,
      desc: `${p.ln} is at ${Math.round(p.energy)}%. Tired players play worse and get injured more often.${alt ? ` ${alt.ln} (${Math.round(alt.energy)}%) could start at ${pos}.` : ''}`,
      rows: tired.slice(0, 4).map(([q, qp]) => [`<span style="display:inline-block;width:22px;height:22px;vertical-align:middle;border-radius:50%;overflow:hidden">${C.faceOf(q)}</span>`, `${C.esc(q.fn[0] + '. ' + q.ln)} · ${qp}`, `${Math.round(q.energy)}%`]).concat(more > 3 ? [['', `and ${more - 3} more`, '']] : []),
      orig: null, btns: [['upg', 'Change XI', 'tiredfix', ''], ['fin', kind === 'quick' ? 'Play anyway' : 'Kick off anyway', 'tiredgo', kind]] }), { modal: true }); }; }
  const oKick = C.kickOff, oQuick = C.quickMatch, goKick = () => oKick(), goQuick = () => oQuick();
  C.kickOff = guard(goKick, 'kick'); C.quickMatch = guard(goQuick, 'quick');
  A.tiredgo = v => { const f = C.myFixture && C.myFixture(); okFix = f ? (C.sea().n + ':' + f.md) : 'x'; C.ui.closeAll(); (v === 'quick' ? goQuick : goKick)(); };
  A.tiredfix = () => { C.ui.closeAll(); C.openTactics && C.openTactics(true); };

  // ================= 4. QA-300: drag on the Tactics page, as in Team Changes =================
  // Drag a starter onto a team-mate: they swap places. Drag a sub onto a starter (or a starter onto a sub): they swap in and out.
  // A short press without moving is still a tap. Not on the in-match Team Changes board (it has its own drag, 1.14).
  let DG = null; const keyOf = el => { const v = el && el.dataset.v; return v == null ? null : String(v); };
  const node = t => { if (!t || !t.closest) return null; const tac = t.closest('.tac2'); if (!tac || tac.classList.contains('tmatch')) return null; const el = t.closest('.tk[data-act="pick"], .btok[data-act="pick"]'); return el && tac.contains(el) ? el : null; };
  function tacSwap(a, b) { if (a === b) return; const t = C.tac(), slot = k => k[0] === 'b' ? ['bench', +k.slice(1)] : ['xi', +k]; const [la, ia] = slot(a), [lb, ib] = slot(b);
    if (la === 'bench' && lb === 'bench') return; const A0 = t[la][ia], B0 = t[lb][ib]; if (!A0 && !B0) return;
    t[la][ia] = B0 || null; t[lb][ib] = A0 || null; if (t.empty) { if (la === 'xi') t.empty[ia] = !t.xi[ia]; if (lb === 'xi') t.empty[ib] = !t.xi[ib]; }
    t.bench = t.bench.filter(Boolean); C.tac(); C.save();
    const pa = C.P(A0), pb = C.P(B0); C.toast(pa && pb ? `${pa.ln} ↔ ${pb.ln}` : 'Moved'); C.ui.refresh(); if (C.preRefresh) C.preRefresh(); }
  C.tacDrag = tacSwap;   // for the regression harness
  document.addEventListener('pointerdown', ev => { const el = node(ev.target); if (!el) return; DG = { k: keyOf(el), el, x: ev.clientX, y: ev.clientY, on: false, t0: Date.now() }; if (DG.k[0] === 'b') { const d = DG; d.h = setTimeout(() => { if (DG === d && !d.on) lift(); }, 230); } }, true);
  // 1.31 (QA-499): press and hold a sub to lift them on a phone
  const lift = () => { DG.on = true; const r = DG.el.getBoundingClientRect(), g = DG.el.cloneNode(true); g.classList.add('dgghost'); g.removeAttribute('data-act'); g.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;margin:0;transform:none;pointer-events:none;z-index:9999;opacity:.9`; document.body.appendChild(g); DG.gh = g; DG.r = r; DG.el.classList.add('dgsrc'); };
  document.addEventListener('touchmove', ev => { if (DG && DG.on && ev.cancelable) ev.preventDefault(); }, { capture: true, passive: false });
  document.addEventListener('contextmenu', ev => { if (DG) ev.preventDefault(); }, true);
  document.addEventListener('pointermove', ev => { if (!DG) return; const dx = ev.clientX - DG.x, dy = ev.clientY - DG.y; if (!DG.on && Math.hypot(dx, dy) < 9) return;
    if (!DG.on && DG.k[0] === 'b' && Math.abs(dx) > Math.abs(dy)) { clearTimeout(DG.h); DG = null; return; }   // 1.19 (QA-358): a sideways swipe on the bench scrolls it; drag up (or hold first) to pick a sub up
    if (!DG.on) { clearTimeout(DG.h); lift(); }
    ev.preventDefault(); DG.gh.style.left = (DG.r.left + dx) + 'px'; DG.gh.style.top = (DG.r.top + dy) + 'px';
    const o = node(document.elementFromPoint(ev.clientX, ev.clientY)), ok = o && o !== DG.el && !(DG.k[0] === 'b' && keyOf(o)[0] === 'b') ? o : null;
    if (DG.over && DG.over !== ok) DG.over.classList.remove('dgover'); if (ok) ok.classList.add('dgover'); DG.over = ok; }, { capture: true, passive: false });
  const end = ev => { if (!DG) return; const d = DG; DG = null; clearTimeout(d.h); if (!d.on) return; d.gh && d.gh.remove(); d.el.classList.remove('dgsrc'); if (d.over) d.over.classList.remove('dgover');
    const sup = e => { e.stopPropagation(); e.preventDefault(); document.removeEventListener('click', sup, true); }; document.addEventListener('click', sup, true); setTimeout(() => document.removeEventListener('click', sup, true), 350);
    if (ev.type === 'pointerup' && d.over) tacSwap(d.k, keyOf(d.over)); };
  document.addEventListener('pointerup', end, true); document.addEventListener('pointercancel', end, true);

  // ================= 1.15.01 (QA-328): coaches as engine variables =================
  // shape (hold the formation), width (keep it wide in possession), chance (shot selection), press (stored for the pressing pass).
  // Your team: from your coaches (the Tactician most). Other teams: from their strength, so better programs are better drilled.
  const q = spec => { let v = 0; for (const c of C.onStaff()) { const k = C.coachQ(c) / 100; if (c.spec === spec) v = Math.max(v, k); else if (c.spec === 'gen') v = Math.max(v, k * .5); } return v; };
  C.myCoachVars = () => { const tac = q('tac'), atk = q('atk'), snc = q('snc'), pos = q('pos'), dfc = q('dfc');
    const v = x => +Math.min(.95, .25 + .65 * x).toFixed(3);
    return { shape: v(Math.max(tac, dfc * .6)), width: v(Math.max(tac * .7, atk * .8)), chance: v(Math.max(atk, tac * .5)), press: v(Math.max(tac, snc * .6)), patience: v(Math.max(pos, tac * .5)) }; };
  C.coachVarsFor = T => { const xs = (T.xi || []).filter(Boolean), r = xs.length ? xs.reduce((a, p) => a + (p.rating || 50), 0) / xs.length : 50, v = +Math.min(.85, Math.max(.2, .3 + (r - 40) / 100)).toFixed(3);
    return { shape: v, width: v, chance: v, press: v, patience: v }; };
  const oMy = C.myTeam; C.myTeam = home => { const T = oMy(home); T.cv = C.myCoachVars(); return T; };

  // ================= 1.15.02 (QA-336): a GOAL announcement on the pitch =================
  C.goalFlash = (e, T, mine) => { const w = document.querySelector('.pitchw'); if (!w) return; const d = document.createElement('div');
    d.className = 'goal15' + (mine ? ' mine' : ''); d.style.setProperty('--c1', T.c1 || '#16a34a'); d.style.setProperty('--c2', T.c2 || '#fff'); d.style.color = C.ink26(T.c1 || '#16a34a');   // 1.26 (QA-455)
   
    d.innerHTML = `<b>GOAL!</b><small>${C.esc(e.who ? e.who.p.fn[0] + '. ' + e.who.p.ln : '')} · ${C.esc(T.abbr || T.short || '')}</small>`;
    w.appendChild(d); setTimeout(() => d.remove(), 2600); };
})();
