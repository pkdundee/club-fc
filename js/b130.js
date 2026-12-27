// SoccerU 1.30 (SCOPE_1.30): coaches' Moves (the first skill on the Skills page) do what they say in matches. The engine reads T.mv
// (engine.js, MVK); this file gives both teams their coaches' Moves, writes the report's Coaches section and the Skills page's numbers.
(function (C) {
  const esc = C.esc, CO = C.CO, R = C.ROSTER, BY = Object.fromEntries(R.map(r => [r.k, r]));
  const KEY = { 'Pounce': 'pounce', 'Win it back': 'win', 'Relentless': 'relent', 'Coordinated press': 'coord', 'Through ball': 'thru', 'Build from the back': 'build', 'Recovery': 'recov', 'Keep-ball': 'keep', 'Quick break': 'quick', 'Burst': 'burst', 'Low block': 'low', 'Never say die': 'die', 'Sweeper keeper': 'sweep' };
  C.MOVEKEY = KEY;
  // 40% of the Move at Lv 1, all of it at Lv 30
  const at = C.moveAt = lv => .4 + .6 * (Math.max(1, Math.min(30, lv)) - 1) / 29;

  // ---------- who brings what ----------
  // list = [[coach key, Move level]]. 
  // 1.31 (QA-511): both count and add up. A match begun in 1.30 keeps the old rule
  const all = list => list.map(([k, lv]) => { const r = BY[k], m = r && KEY[r.sk[0]]; return m && { k, lv, m, n: r.sk[0] }; }).filter(Boolean);
  const best = list => { if (!(C.old130 && C.old130())) return all(list); const o = {}; all(list).forEach(x => { if (!o[x.m] || x.lv > o[x.m].lv) o[x.m] = x; }); return Object.values(o); };
  const mine = () => best(C.onStaff().filter(c => c.rc).map(c => [c.rc, c.s1 || 1]));
  // opponents' coaches have the highest level their stars allow
  const theirs = T => best((T.ai121 || C.aiStaff(T.name || T.abbr || 'x', T.hq123)).map(x => [x.k, CO.skcap[x.stars || 0]]));
  C.movesOf131 = T => theirs(T); C.movesOf = T => T.mine121 ? mine() : theirs(T);
  // a match being resumed keeps the Moves it started with; one started in 1.29 has none, so it finishes exactly as it began
  let resuming = null;
  const oCM = C.createMatch; C.createMatch = (A, B, seed, opts) => {
    [A, B].forEach(T => { delete T.mv; delete T.mvl; if (resuming && !resuming.mv) return;
      try { T.mvl = resuming && T.mine121 ? resuming.mv : C.movesOf(T); T.mv = {}; T.mvl.forEach(x => T.mv[x.m] = (T.mv[x.m] || 0) + at(x.lv)); } catch (e) { console.error(e); } });
    return oCM(A, B, seed, opts); };
  { const o = C.kickOff; C.kickOff = (...a) => { const r = o(...a), m = C._liveM(), L = C.car().live; if (m && L && !L.mv) { L.mv = (m.teams.find(T => T.mine121) || {}).mvl || []; C.save(); } return r; }; }
  ['mresume', 'mabandonok'].forEach(k => { const o = C.ACTS[k]; C.ACTS[k] = (...a) => { const L = C.matchLive(); resuming = L ? { mv: L.mv } : null; try { return o(...a); } finally { resuming = null; } }; });

  // ---------- the match report ----------
  const N = (n, one, many) => `${n} ${n === 1 ? one : many || one + 's'}`, goals = n => n ? `, ${N(n, 'goal')}` : '', of = (z, k) => `${z[k + 'K'] || 0} of ${z[k + 'N'] || 0}`;
  // how long a side was behind, and what it scored in that time, from the goals
  const behind = (m, side) => { let s = [0, 0], from = null, mins = 0, got = 0; const end = Math.max(90, ...m.events.map(e => e.min || 0));
    m.events.filter(e => e.type === 'goal').forEach(e => { if (e.side === side && s[side] < s[1 - side]) got++; s[e.side]++; const b = s[side] < s[1 - side]; if (b && from == null) from = e.min; if (!b && from != null) { mins += e.min - from; from = null; } });
    if (from != null) mins += end - from; return { mins, got }; };
  const LINE = {
    pounce: z => z.pounceS ? `${N(z.pounceS, 'shot')} just after winning the ball high${goals(z.pounceG)}` : 'No shots just after winning the ball high',
    win: z => `${N(z.tk || 0, 'tackle')} won`,
    relent: z => `${N(z.tkL || 0, 'tackle')} won from 60 minutes`,
    coord: z => `${N(z.coordN || 0, 'of their passes', 'of their passes')} went wrong under pressure`,
    thru: z => `${N(z.thruN || 0, 'through ball')} reached a runner${goals(z.thruG)}`,
    build: z => `${of(z, 'build')} passes out from the back were good`,
    recov: z => `${of(z, 'recov')} passes from 60 minutes were good`,
    keep: z => `${of(z, 'keep')} passes under pressure were good`,
    quick: z => `${N(z.quickN || 0, 'quick break')}, ${N(z.quickS || 0, 'shot')}${goals(z.quickG)}`,
    burst: z => `${N(z.burstN || 0, 'break')} carried into their half`,
    low: z => z.lowS ? `${N(z.lowS, 'shot')} faced with six or more back, ${z.lowG ? N(z.lowG, 'goal') + ' conceded' : 'none scored'}` : 'No shots faced with six or more back',
    die: (z, m, side) => { const b = behind(m, side); return b.mins ? `Behind for ${N(b.mins, 'minute')}${b.got ? `, ${N(b.got, 'goal')} scored in that time` : ', no goal back'}` : 'Never behind, so not needed'; },
    sweep: z => z.sweepN ? `${N(z.sweepN, 'ball')} claimed behind the defense` : 'No balls to claim behind the defense',
  };
  // [Move, coach, level, what it did]
  const rows = C.moveRows = (m, side) => { const T = m.teams[side], z = (m.mvn || [{}, {}])[side]; return m.forfeit || !T.mvl ? [] : T.mvl.map(x => [x.n, x.k, x.lv, LINE[x.m](z, m, side)]); };
  C.moveCard = list => !list || !list.length ? '' : `<h3 class="jh">Coaches</h3><div class="card mv130">${list.map(([n, k, lv, t]) => `<div class="mvr130"><i>${(C.SKICON[n] || '').replace('<svg ', '<svg width="34" height="34" ')}</i><span><b>${esc(n)}</b><small>Coach ${esc(BY[k] ? BY[k].sur : '')} · Lv ${lv}</small><em>${esc(t)}</em></span></div>`).join('')}</div>`;
  { const o = C.applyResult; C.applyResult = (m, f) => { let mv = []; try { mv = rows(m, f.h === 0 ? 0 : 1); } catch (e) { console.error(e); } const rep = o(m, f); if (mv.length) { rep.mv = mv; C.save(); } return rep; }; }

  // ---------- the Skills page: when it works, and the real number now and next ----------
  C.MVINFO = {
    'Pounce': 'Better shots just after winning the ball in their half.',
    'Win it back': 'Your players win more of their tackles.',
    'Relentless': 'From 60 minutes, your players close down faster and tackle more often.',
    'Coordinated press': 'More of their passes go wrong under pressure, except deep in your own third.',
    'Through ball': 'More passes behind their defense, with fewer offsides and better shots for the runner.',
    'Build from the back': 'Your defenders misplace fewer passes near your own goal.',
    'Recovery': 'From 60 minutes, your players misplace fewer passes and lose the ball less.',
    'Keep-ball': 'Your players misplace fewer passes under pressure and lose the ball less.',
    'Quick break': 'After winning the ball in your half, passes go forward first and the shot that follows is better.',
    'Burst': 'After winning the ball in your half, midfielders and forwards sprint faster.',
    'Low block': 'With six or more players back near your box, their chances are worse.',
    'Never say die': 'While you are behind, every player gets better.',
    'Sweeper keeper': 'The keeper comes further out to claim balls played in behind.',
  };
  Object.assign(C.SKINFO, C.MVINFO);
  const V = C.MVK, S = C.MVSHOT, pc = (x, sg) => (sg || '+') + Math.round(x * 100) + '%';
  const NUM = { pounce: ['Chance of scoring', a => pc(V.pounce * a)], win: ['Tackles won', a => pc(V.win * a)], relent: ['Closing-down speed', a => pc(V.relent * a)], coord: ['Extra passes gone wrong, in 100', a => (V.coord * a * 100).toFixed(1)],
    thru: ['Chance of scoring', a => pc(V.thru * S.thru * a)], build: ['Misplaced passes', a => pc(V.build * a, '−')], recov: ['Misplaced passes', a => pc(V.recov * a, '−')], keep: ['Misplaced passes', a => pc(V.keep * a, '−')], quick: ['Chance of scoring', a => pc(V.quick * S.quick * a)],
    burst: ['Sprint speed', a => '+' + (V.burst * a * 100).toFixed(1) + '%'], low: ['Quality of their chances', a => '−' + (V.low * a * 100).toFixed(1) + '%'], die: ['Every player’s skills', a => '+' + (V.die * a * 100).toFixed(1) + '%'], sweep: ['Keeper’s reach', a => ((6 + V.sweep * a * 11) * 1.094).toFixed(1) + ' yards'] };
  C.moveNum = (name, lv) => { const n = NUM[KEY[name]]; return n && [n[0], n[1](at(lv))]; };
  // under the description: now, next, and whether it's working
  C.moveInfo = (c, name) => { const lv = c.s1 || 1, a = C.moveNum(name, lv); if (!a) return ''; const on = C.onStaff().includes(c), twice = on && mine().filter(x => x.n === name).length > 1;
    return `<div class="mvn130"><span>${a[0]}</span><b>${a[1]}</b>${lv < 30 ? `<i>›</i><b class="nx">${C.moveNum(name, lv + 1)[1]}</b><small>at Lv ${lv + 1}</small>` : '<small>Max level</small>'}</div>${!on ? '<div class="mvo130">Works in matches when this coach is in Staff A.</div>' : twice ? '<div class="mvo130">Two coaches in Staff A have this Move. Both count and add up.</div>' : ''}`; };

  // ---------- what's new, once per save ----------
  const news = () => { const c = C.car(), M = C.meta(); if ((M.seenSys || (M.seenSys = [])).includes('130')) return; M.seenSys.push('130'); if (!((c.b && c.b.hq > 1) || (c.season || 1) > 1)) return C.save();
    C.mail('system', '🆕', 'What’s new in 1.30', `<b>Your coaches’ Moves now work in matches.</b> A Move is the first skill on a coach’s Skills page, such as Pounce or Low block. Each coach in Staff A brings theirs, and it gets stronger with every level.<br><b>Opponents’ coaches use theirs too.</b><br>The match report has a new Coaches section, and the Skills page shows what each Move does now and at the next level.${c.live && !c.live.mv ? '<br>The match you have in progress finishes without Moves, exactly as it started.' : ''}`, null); C.save(); };
  { const o = C.render; C.render = (...a) => { try { if (C.car() && C.meta) news(); } catch (e) { console.error(e); } return o(...a); }; }
})(window.CFC);
