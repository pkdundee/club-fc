/* CLUB FC 1.14 module: the 1.14 scope (SCOPE_1.14) */
(function () {
  const C = window.CFC, A = C.ACTS;

  // ================= QA-289 / 290: the Training page =================
  // Per-player plans stay (FEEDBACK 271 #7: no coach points pool). The page shows the slots, the coach boosts that apply,
  // and who is worth training: younger players first (they gain +2 a plan, upperclassmen +1), seniors and portal risks flagged.
  const YR = ['', 'Fr', 'So', 'Jr', 'Sr'];
  const pct = v => `+${Math.round(v * 100)}%`;
  const rg = (g, col, s = 26) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><circle cx="12" cy="12" r="11.5" fill="${col}"/><g transform="translate(4.2 4.2) scale(.65)">${(C.kRingG || {})[g] || ''}</g></svg>`;   // a tap-ring glyph in a path colour
  C.trainBoostList = () => { const out = [], tg = C.level('training') * C.ECON.training.speedPerLv, rs = C.pbv ? C.pbv('trn') : 0, st = C.staffF ? C.staffF('dev') * .25 : 0;
    out.push([rg('train', '#d97706'), `Training Ground Lv ${C.level('training')}`, tg ? pct(tg) + ' speed' : '—']);
    out.push([rg('book', '#2563eb'), 'Research: Training Speed', rs ? pct(rs) + ' speed' : 'None yet']);
    const c = C.onStaff ? C.onStaff().find(x => x.spec === 'dev') : null;
    out.push([rg('staff', '#c026d3'), c ? `${C.esc(c.fn[0] + '. ' + c.ln)}, development coach` : 'Coaching staff', st ? pct(st) + ' speed' : 'None']);
    out.push([rg('up', '#16a34a'), 'Freshmen / Sophomores', '+20% / +10% speed, +2 a plan']);
    return out; };
  C.trainRisk = p => { const car = C.car(), P = C.portalOpen ? C.portalOpen() : null;
    if (p.year >= 4) return ['sr', 'Senior: leaves after this season'];
    if (P && P.risk && P.risk[p.id]) return ['portal', `Portal risk now (${Math.round(P.risk[p.id].chance * 100)}%)`];
    if (p.year >= 2 && (p.morale || 60) < 55) return ['portal', `Portal risk: morale ${Math.round(p.morale)}`];
    return null; };
  const score = p => { const r = C.trainRisk(p); return (r ? (r[0] === 'sr' ? -200 : -100) : 0) + (5 - p.year) * 30 + (p.pot - p.rating) + (C.car().tac && (C.tac().xi || []).includes(p.id) ? 10 : 0); };
  C.openTrainingPage = () => C.ui.open('Training', () => { const car = C.car(), pre = car.pre, dq = car.devq || [], open = C.devOpenSlots(), list = car.squad.filter(p => !p.inj).slice().sort((a, b) => score(b) - score(a));
    const slots = C.DEVSLOTS.map(s => { const on = C.devSlotOpen(s.id), q = on ? dq.find(z => z.lane === C.DEVSLOTS.indexOf(s)) || null : null; return { s, on, q }; });
    const busy = dq.map(q => { const p = C.P(q.pid); if (!p) return ''; const f = q.focus.startsWith('pos:') ? `Position: ${q.focus.slice(4)}` : (C.attrsOf(p)[q.focus] || ['', q.focus])[1];
      return `<button class="tr14 busy" data-act="devspeedpop" data-v="${p.id}"><span class="face">${C.faceOf(p)}</span><span class="nm"><b>${C.esc(C.sn(p))}</b><small>${f} · <span data-until="${q.end}">${C.dur(C.remaining(q))}</span> left</small></span><em class="sp14">Speed up</em></button>`; }).join('');
    const rows = list.filter(p => !C.inDev(p.id)).map((p, i) => { const r = C.trainRisk(p), gain = p.year <= 2 ? 2 : 1;
      return `<div class="tr14 ${r ? 'risk ' + r[0] : i < 3 ? 'sug' : ''}"><span class="face">${C.faceOf(p)}</span><span class="nm"><b>${C.esc(C.sn(p))} <small>${p.pos} · ${YR[p.year] || ''} · ${p.rating}<span class="pot14">/${p.pot}</span></small></b><small>${r ? `<i class="flag14">${r[1]}</i>` : i < 3 && !pre ? '<i class="sug14">Suggested</i> ' : ''}+${gain} a plan</small></span>
        <button class="btn sm2 ${r ? 'sec2' : 'pri'}" data-act="train" data-v="${p.id}" ${pre ? 'disabled' : ''}>Train</button></div>`; }).join('');
    return `<div class="trpage14">${pre ? '<div class="card"><b>Player training starts with the season</b><p class="note" style="margin:6px 0 0">Plans can be set once the season starts.</p></div>' : ''}
      <h3 class="sec13">Slots · ${dq.length} of ${open} in use</h3>${busy || '<p class="note" style="margin:0 0 6px">No plans running.</p>'}
      ${slots.filter(x => !x.on).map(x => `<button class="tr14 lock" data-act="devslot" data-v="${x.s.id}"><span class="face">🔒</span><span class="nm"><b>${x.s.name}</b><small>${x.s.why}</small></span><em class="sp14">›</em></button>`).join('')}
      <h3 class="sec13">Coach boosts</h3><div class="tbl14">${C.trainBoostList().map(([ic, k, v]) => `<div class="bo14"><span class="bi">${ic}</span><span class="bk">${k}</span><span class="bv">${v}</span></div>`).join('')}</div>
      <h3 class="sec13">Who to train</h3><p class="note" style="margin:0 0 6px">Younger players gain more and stay longer. Seniors leave after this season; portal risks might leave sooner: training them is your call.</p>${rows}</div>`; });
  // the Training Ground's tap ring opens the page (it opened the Squad tab)
  A.trainpage = () => C.openTrainingPage();
})();
