// CLUB FC 1.19 (SCOPE_1.19, FEEDBACK 291-292): Program standing (QA-360) and the Tournament's campus icon (QA-364).
// Items 1-5 and 8 are small edits in the base files, each marked "1.19".
(function (C) {
  const A = C.ACTS, esc = C.esc;

  // ================= item 7 (QA-364): the Tournament icon, sheet B1 in gold =================
  const GOLD = ['#eab308', '#a16207'];
  const cup = bg => `<path d="M6.6 6H3.8c0 3.2 1.5 4.9 3.6 5.3M17.4 6h2.8c0 3.2-1.5 4.9-3.6 5.3" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/>`
    + `<path d="M6 3.5h12v4.2c0 4.1-2.7 6.8-6 7.1-3.3-.3-6-3-6-7.1z" fill="#fff"/>`
    + `<path transform="translate(12 8.4) scale(.42)" d="M0 -8l2.4 5 5.6.7-4.1 3.9 1 5.5L0 4.5l-4.9 2.6 1-5.5L-8-2.3l5.6-.7z" fill="${bg}"/>`
    + `<rect x="10.8" y="14.6" width="2.4" height="2.8" fill="#fff"/><rect x="7.6" y="17.4" width="8.8" height="3" rx="1" fill="#fff"/>`;
  C.tnIcon19 = () => `<svg class="kside" viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="2" width="22" height="22" rx="5.5" fill="${GOLD[1]}"/><rect x="1" y="1" width="22" height="22" rx="5.5" fill="${GOLD[0]}" stroke="#fff" stroke-opacity=".35" stroke-width=".8"/><g transform="translate(2 2) scale(.84)">${cup(GOLD[0])}</g></svg>`;
  A.tnopen = () => C.openEvents('tn');

  // ================= item 6 (QA-360): Program standing, from the water tower (mockup A) =================
  const TIERS = [[1, 'Division I', 'The top level'], [2, 'Division II', 'Strong programs'], [3, 'Division III', 'Established programs'], [4, 'Division IV', 'Developing programs'], [5, 'Division V', 'Small colleges · where you start']];
  const ROMAN = ['I', 'II', 'III', 'IV', 'V'];
  const gate = t => (C.TIER_GATE || {})[t] || 0;
  const BADGE = '<svg viewBox="0 0 40 44" width="40" height="44" aria-hidden="true"><path d="M20 2l16 6v12c0 11-7 18-16 22C11 38 4 31 4 20V8z" fill="#0f172a" stroke="#fde68a" stroke-width="2"/><path d="M20 9l3 6 6.5.8-4.8 4.5 1.2 6.4L20 23.6l-5.9 3.1 1.2-6.4-4.8-4.5L17 15z" fill="#fde68a"/><text x="20" y="38" text-anchor="middle" font-family="Teko,sans-serif" font-size="8" fill="#fde68a" letter-spacing=".5">FCSA</text></svg>';

  function fcsaCard() {
    const car = C.car(), col = C.college(), my = car.tier, hq = C.level('hq'), me30 = C.crestSVG(col.c1, col.c2, col.abbr.slice(0, 2), 30);
    const rungs = TIERS.map(([t, name, sub]) => `<div class="rung19 ${t === my ? 'r19m' : ''} ${t === my - 1 ? 'r19u' : ''}"><b class="dn19">${ROMAN[t - 1]}</b><div class="rt19"><b>${name}</b><small>${sub}</small></div><span class="gate19">${gate(t) ? 'HQ ' + gate(t) : 'Start'}</span>${t === my ? `<span class="you19">${me30}</span>` : ''}</div>`).join('');
    let move = '';
    if (my > 1) { const up = TIERS[my - 2], need = gate(my - 1), S = C.sea(), played = C.table()[0] && C.table()[0].p, pos = played ? C.myPos() : 0;
      const hqOk = hq >= need, posTxt = !played ? '<span class="dim19">no matches yet</span>' : pos <= 2 ? `${C.ord(pos)} <span class="ok19">✓ promotion place</span>` : pos <= 4 ? `${C.ord(pos)} <span class="ok19">✓ play-off place</span>` : `${C.ord(pos)} <span class="no19">✕ needs top 4</span>`;
      move = `<div class="move19">To reach <b>${up[1]}</b>: finish <b>1st or 2nd</b> in your conference, or 3rd or 4th and win the play-off, with the ${esc(C.BUILDINGS.hq.name)} at <b>Lv ${need}</b>.<br>${esc(C.BUILDINGS.hq.name)}: Lv ${hq} ${hqOk ? '<span class="ok19">✓</span>' : `<span class="no19">✕ needs Lv ${need}</span>`} · Conference: ${S.end ? 'season finished' : posTxt}</div>`; }
    else move = `<div class="move19">You're in <b>Division I</b>, the top level.</div>`;
    return `<div class="card fcsa19"><div class="ft19">${BADGE}<div><h3>Federated College Soccer Association</h3><span class="ab19">FCSA · FIVE DIVISIONS</span></div></div>${rungs}${move}</div>`;
  }

  function seasonCard() {
    const S = C.sea(), t = C.table().find(x => x.i === 0) || { p: 0, w: 0, d: 0, l: 0, pts: 0, form: [] }, form = (t.form || []).slice(-5);
    const pos = S.end ? C.ord(S.end.pos) : t.p ? C.ord(C.myPos()) : '—';
    return `<div class="card sec19"><h4>Season ${S.n} · ${esc(S.conf)} <button class="lk19" data-act="sttable26">Table ›</button></h4>
      <div class="ssn19"><div><b>${pos}</b><small>Position</small></div><div><b>${t.p}</b><small>Played</small></div><div><b>${t.w}-${t.d}-${t.l}</b><small>W-D-L</small></div><div><b>${t.pts}</b><small>Points</small></div></div>
      ${form.length ? `<div class="form19">${form.map(r => `<i class="${r === 'W' ? 'fw' : r === 'L' ? 'fl' : 'fd'}">${r}</i>`).join('')}</div>` : ''}</div>`;
  }

  // The leaderboard: every program in your division and region by Program Power (answer 2). Other programs' Power is
  // estimated from their strength against yours, as in the State Tournament (b118).
  C.standingRows19 = () => {
    const car = C.car(), col = C.college(), reg = C.regionOf(col.state), S = C.sea(), my = C.programPower();
    const strength = id => { const t = S && S.teams && S.teams.find(x => x.col === id && !x.guest && !x.me); return t ? t.rating : C.oppBase(car.tier) + (S && S.v28 && car.tier < 5 ? 0 : ((C.collegeOffset(id) || 0) - 1) / C.MP.mult); };
    const rows = C.COLLEGES.filter(c => !c.custom && c.tier === car.tier && C.regionOf(c.state) === reg && c.id !== car.college)
      .map(c => ({ c, me: false, pw: C.rivalPower(strength(c.id)) }));
    rows.push({ c: col, me: true, pw: my });
    return rows.sort((a, b) => b.pw - a.pw || a.me - b.me); };

  function boardCard() {
    const car = C.car(), col = C.college(), reg = C.regionOf(col.state), rows = C.standingRows19();
    return `<div class="card sec19"><h4>Leaderboard <span class="lk19">${C.tierLabel().replace(/^FCSA /, '')} · ${esc(reg)}</span></h4>
      ${rows.map((r, i) => `<div class="lb19 ${r.me ? 'lbme19' : ''} ${i < 3 ? 'lbtop19' : ''}"><b class="rk19">${i + 1}</b>${C.crestSVG(r.c.c1, r.c.c2, r.c.abbr.slice(0, 2), 30)}<span class="nm19"><b>${esc(r.c.short)}${r.me && C.arBadge ? `<i class="bad33">${C.arBadge(20)}</i>` : ''}</b><small>${esc(r.c.state)}</small></span><span class="pw19"><i class="ppi"></i>${r.pw.toLocaleString()}</span></div>`).join('')}
      <p class="tiny19">Ranked by Program Power. Other programs have what a program that builds every day has by now, a little more or less with their squad.</p></div>`;
  }

  C.standingHTML19 = () => {
    const h = C.programInfoHTML(), k = h.indexOf('<div class="card powhd">'), top = k > 0 ? h.slice(0, k) : '', rest = k > 0 ? h.slice(k) : h;
    return `<div class="st19">${top}<button class="mapbn" data-act="collegemap" data-v=""><span>🗺</span><div><b>College Map</b><small>${C.COLLEGES.length} programs across 5 divisions</small></div><em>›</em></button>${fcsaCard()}${seasonCard()}${boardCard()}<h3 class="jh">Program Power and facts</h3>${rest}</div>`; };
  C.openProgramInfo = () => C.ui.open('Program standing', C.standingHTML19);
})(window.CFC);
