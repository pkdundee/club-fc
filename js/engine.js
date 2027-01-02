// Club FC: match engine (Phase 5, Q20b). Deterministic: the same seed and the same decisions always give the same match,
// so watching, skipping and Quick result agree. Pitch in metres: x across (0..68), y along (0..105). Side 0 attacks towards y = 105.
(function (C) {
  const PW = 68, PL = 105, HALF = 600, DT = .1;        // one half = 600 sim seconds (45 game minutes)
  C.PITCH = { PW, PL, HALF, DT };
  const FIT_MULT = [0, .72, .84, .93, .98, 1];
  const clamp = C.clamp;

  // ---------- formations: slot positions (x across 0..1, y from own goal 0..1) ----------
  C.FORMATIONS = {
    '4-3-3': [['GK', .5, 0], ['LB', .14, .22], ['CB', .38, .17], ['CB', .62, .17], ['RB', .86, .22], ['DM', .5, .36], ['CM', .3, .5], ['CM', .7, .5], ['LW', .16, .76], ['ST', .5, .84], ['RW', .84, .76]],
    '4-4-2': [['GK', .5, 0], ['LB', .14, .22], ['CB', .38, .17], ['CB', .62, .17], ['RB', .86, .22], ['LM', .14, .52], ['CM', .38, .46], ['CM', .62, .46], ['RM', .86, .52], ['ST', .38, .82], ['ST', .62, .82]],
    '4-2-3-1': [['GK', .5, 0], ['LB', .14, .22], ['CB', .38, .17], ['CB', .62, .17], ['RB', .86, .22], ['DM', .37, .36], ['DM', .63, .36], ['LW', .17, .64], ['AM', .5, .62], ['RW', .83, .64], ['ST', .5, .84]],
    '3-5-2': [['GK', .5, 0], ['CB', .27, .18], ['CB', .5, .15], ['CB', .73, .18], ['LM', .1, .5], ['DM', .5, .35], ['CM', .32, .52], ['CM', .68, .52], ['RM', .9, .5], ['ST', .38, .82], ['ST', .62, .82]],
    '5-3-2': [['GK', .5, 0], ['LB', .1, .28], ['CB', .3, .16], ['CB', .5, .14], ['CB', .7, .16], ['RB', .9, .28], ['CM', .3, .48], ['DM', .5, .4], ['CM', .7, .48], ['ST', .4, .82], ['ST', .6, .82]],
    '4-1-4-1': [['GK', .5, 0], ['LB', .14, .22], ['CB', .38, .17], ['CB', .62, .17], ['RB', .86, .22], ['DM', .5, .34], ['LM', .12, .52], ['CM', .38, .5], ['CM', .62, .5], ['RM', .88, .52], ['ST', .5, .84]],
    '4-4-1-1': [['GK', .5, 0], ['LB', .14, .22], ['CB', .38, .17], ['CB', .62, .17], ['RB', .86, .22], ['LM', .12, .5], ['CM', .38, .46], ['CM', .62, .46], ['RM', .88, .5], ['AM', .5, .66], ['ST', .5, .85]],
    '4-1-2-1-2': [['GK', .5, 0], ['LB', .14, .22], ['CB', .38, .17], ['CB', .62, .17], ['RB', .86, .22], ['DM', .5, .34], ['CM', .3, .48], ['CM', .7, .48], ['AM', .5, .62], ['ST', .38, .84], ['ST', .62, .84]],
    '4-3-2-1': [['GK', .5, 0], ['LB', .14, .22], ['CB', .38, .17], ['CB', .62, .17], ['RB', .86, .22], ['CM', .3, .46], ['DM', .5, .38], ['CM', .7, .46], ['AM', .36, .66], ['AM', .64, .66], ['ST', .5, .85]],
    '3-4-3': [['GK', .5, 0], ['CB', .27, .18], ['CB', .5, .15], ['CB', .73, .18], ['LM', .1, .48], ['CM', .38, .45], ['CM', .62, .45], ['RM', .9, .48], ['LW', .16, .78], ['ST', .5, .85], ['RW', .84, .78]],
    '5-4-1': [['GK', .5, 0], ['LB', .1, .28], ['CB', .3, .16], ['CB', .5, .14], ['CB', .7, .16], ['RB', .9, .28], ['LM', .14, .48], ['CM', .38, .44], ['CM', .62, .44], ['RM', .86, .48], ['ST', .5, .82]]
  };
  C.MENTALITY = ['Ultra defensive', 'Defensive', 'Balanced', 'Attacking', 'Ultra attacking'];
  // Men's and women's games differ in pace, range and power only (GENDER-MATCH-GUIDE.md). Injuries, Freshness and rewards are identical.
  C.PROFILES = {
    m: { run: 1, passRange: 1, passSpeed: 1, passErr: 1, press: 1, shotRange: 1, shotPower: 1, gkReach: 1, aerial: 1, tackle: 1, touch: .02 },   // 1.15.02 (QA-331): tackle, touch
    w: { run: .91, passRange: .85, passSpeed: .9, passErr: 1.1, press: 1.08, shotRange: .85, shotPower: .9, gkReach: .85, aerial: .9, tackle: .68, touch: .05 }
  };

  // ---------- setup ----------
  // team: { name, short, abbr, c1, c2, form, ment, xi:[player x11 in slot order], bench:[players], home, auto, manage }
  // 1.15.01 (QA-326): a small calibration per formation, measured with tools/regression/formlab.py, so no formation is much better or worse
  // than the others at equal ratings (target about ±0.3 goals a game). It nudges a formation's play by a few percent; which shape suits a
  // squad still depends on its players. Re-measure and update after engine changes.
  C.FORM_TUNE130 = {"4-3-3": -0.021, "4-4-2": -0.003, "4-2-3-1": -0.005, "3-5-2": -0.033, "5-3-2": -0.012, "4-1-4-1": 0.026, "4-4-1-1": 0.018, "4-1-2-1-2": -0.02, "4-3-2-1": 0.009, "3-4-3": 0.008, "5-4-1": 0.044};   // re-measured 1 Dec 2026 for 1.15.03: interpolated between two formation-lab runs (results/formlab_v11503.json and _verified.json) to a zero goal edge   // 1.30's, for matches begun there
  C.FORM_TUNE = {"4-3-3": -0.002, "4-4-2": -0.001, "4-2-3-1": -0.006, "3-5-2": -0.031, "5-3-2": -0.007, "4-1-4-1": 0.022, "4-4-1-1": 0.02, "4-1-2-1-2": -0.021, "4-3-2-1": -0.032, "3-4-3": 0.009, "5-4-1": 0.059};   // 1.31 (27 Dec 2026): 11,000 matches, then a retest of 6,600, men and women: no formation more than about 0.15 goals from level
  C.createMatch = (A, B, seed, opts = {}) => {
    const m = { rng: C.rng(seed || 1), t: 0, half: 1, done: false, ht: false, score: [0, 0], events: [], pause: 0, restart: null, last: [null, null],
      teams: [A, B], ents: [], subs: [[], []], pending: [], knockout: !!opts.knockout, managedPens: !!opts.managedPens, pens: null, stop: false,
      st: { offs: [0, 0], poss: [0, 0], shots: [0, 0], sot: [0, 0], corners: [0, 0], fouls: [0, 0], yc: [0, 0], rc: [0, 0], passes: [0, 0], cmp: [0, 0] },
      ball: { x: PW / 2, y: PL / 2, h: 0, owner: null, fl: null }, poss: 0, lastTouch: null, used: [0, 0], offAt: {}, med: opts.med || [0, 0], edge: opts.edge ?? .04,
      prof: C.PROFILES[opts.gender === 'w' ? 'w' : 'm'], deep: [PL, PL], trace: opts.trace ? [] : null, T131: !opts.old130 };   // T131: takers (QA-482)
    [A, B].forEach(T => { if (!T.cv) T.cv = C.coachVarsFor ? C.coachVarsFor(T) : { shape: .5, width: .5, chance: .5, press: .5 }; });   // 1.15.01 (QA-328): coaches as engine variables
    [A, B].forEach((T, side) => { const F = C.FORMATIONS[T.form]; T.xi.forEach((p, i) => { if (p) m.ents.push(ent(m, p, side, F[i], i)); }); });
    if (opts.plan) { m.plan = opts.plan; m.st.xg = [0, 0]; }   // 1.33 (Arena)
    kickoff(m, 0); say(m, -1, 'ko', ''); return m;
  };
  function ent(m, p, side, slot, i) {
    return { p, side, slot: { pos: slot[0], x: slot[1], y: slot[2] }, i, x: PW / 2, y: PL / 2, vx: 0, vy: 0, on: true, bin: 0, dec: 1, knock: 0, injured: false, yc: 0, energy: p.energy,
      instr: (m.teams[side].instr || {})[p.id] ?? 2, st: { mins: 0, pa: 0, pc: 0, sh: 0, sot: 0, g: 0, a: 0, tk: 0, int: 0, blk: 0, clr: 0, sv: 0, fl: 0, drb: 0, conc: 0 }, fit: C.fit(p, slot[0]) };
  }
  const minute = m => Math.min(m.half === 1 ? 45 : 90, Math.floor(m.t / HALF * 45) + 1) + (m.half === 2 && m.t < HALF ? 45 : 0);
  C.matchMinute = minute;
  function say(m, side, type, who, extra) { m.events.push({ min: minute(m), side, type, who, extra, t: m.t, score: m.score.slice() }); }
  // 1.30 (SCOPE_1.30): coaches' Moves. T.mv = { move: strength 0 to 1 } is set in b130.js; without it every line below changes nothing, so a
  // match plays exactly as in 1.29. MVK is each Move at full strength (Lv 30); measured with tools/regression/moves_130.py.
  const MVK = C.MVK = { pounce: .65, win: .35, relent: .27, coord: .043, thru: .55, build: .25, recov: .33, keep: .22, quick: .65, burst: .17, low: .15, die: .09, sweep: .75 };
  C.MVSHOT = { thru: .6, quick: .45 };   // Through ball and Quick break: how much of the Move goes into the shot
  const MVT = C.MVT = { pounce: 9, quick: 16, thru: 7 };   // seconds of match action a chance counts as "just after"
  const mv = (m, side, k) => ((m.teams[side].mv || {})[k] || 0) * MVK[k];
  const tally = (m, side, k) => { const z = (m.mvn = m.mvn || [{}, {}])[side]; z[k] = (z[k] || 0) + 1; };   // for the match report
  const since = (m, side) => m.turn && m.turn.side === side && m.poss === side ? m.t - m.turn.t : 99;   // since this side won the ball in open play
  const onBreak = (m, side) => m.turn && m.turn.d < .5 && since(m, side) < MVT.pounce;   // won it in their own half a moment ago
  const late = m => minute(m) >= 60;
  const packed = (m, side) => active(m, side).filter(q => q.slot.pos !== 'GK' && Math.abs(goalY(1 - side) - q.y) < 32).length >= 6;   // six or more back near their own box
  const active = (m, side) => m.ents.filter(e => e.on && !e.bin && (side == null || e.side === side));
  const gkOf = (m, side) => active(m, side).find(e => e.slot.pos === 'GK');
  const dirOf = side => side === 0 ? 1 : -1;
  const goalY = side => side === 0 ? PL : 0;            // the goal a side attacks
  // Freshness (0–100): full performance from 70, then −4%, −10%, −18%; and injury risk ×1 → ×4
  C.freshPerf = f => f >= 70 ? 1 : f >= 50 ? .96 : f >= 30 ? .90 : .82;
  C.freshRisk = f => f >= 70 ? 1 : f >= 50 ? 1.5 : f >= 30 ? 2.5 : 4;
  const YEAR_RISK = [1, 1.4, 1.2, 1, .85, .8];   // first-years get hurt most; resilience grows every year
  const DRAIN = { GK: .25, CB: .6, DM: .85, AM: .9, ST: .85 };  // share of a full 90-minute drain by position (others 1.0)
  const BKEY = { sho: 'sho', def: 'def', pas: 'pas', stp: 'gk', ref: 'gk', psn: 'gk', crs: 'gk' };
  // 1.28 (SCOPE_1.28 s4): the attack and defense settings in %. Attack counts in full for shooting and half for passing; defense in full for
  // defending and half for goalkeeping, except Ultra defense, where the goalkeeper gets it in full
  C.aiMent28 = (T, O) => { if (!T.auto || T.mine121 || T.keepMent) return; T.ment0 = 2; T.ment = T.mp && O.mp && T.mp.total - O.mp.total >= 40 ? 4 : 2; };   // other programs: Balanced, or all-out attack when they are 40+ match power stronger
  C.MENTPC = [[-.5, .5, 1], [-.2, .2, .5], [0, 0, .5], [.2, -.2, .5], [.5, -.5, .5]];
  const mentV = (i, b) => { const p = C.MENTPC[i]; return !p ? 0 : b === 'sho' ? p[0] : b === 'pas' ? p[0] / 2 : b === 'def' ? p[1] : b === 'gk' ? p[1] * p[2] : 0; };
  function eff(m, e, k) { const v = e.p.a[k] != null ? e.p.a[k] : 30, T = m.teams[e.side], bn = T.bonus || {};
    const fm = FIT_MULT[e.fit] + (1 - FIT_MULT[e.fit]) * (bn.oop || 0), late = bn.late && m.t > HALF * 1.66 && m.score[e.side] < m.score[1 - e.side] ? 1 + bn.late : 1;
    return v * fm * C.freshPerf(e.energy) * (e.knock ? .88 : 1) * (e.p.rushed ? .85 : 1) * (T.home ? 1 + m.edge : 1) * (1 + (bn[BKEY[k]] || 0) + mentV(T.ment, BKEY[k])) * (1 + (bn.all || 0)) * late * (m.score[e.side] < m.score[1 - e.side] ? 1 + mv(m, e.side, 'die') : 1) * capB(m, e) * (1 + (((m.T131 ? C.FORM_TUNE : C.FORM_TUNE130) || {})[T.form] || 0)); }
  // 1.06 (QA-69): one captain per team. While on the pitch they lift the 4 nearest players in the formation (themselves included),
  // by up to +3.5% at Leadership 90 (nothing at 35). Recomputed when the shape or the players on the pitch change.
  function capB(m, e) { const T = m.teams[e.side]; if (!T.capId) return 1; const v = (m.shapeV || 0) + ':' + m.ents.length; if (e._cv === v) return e._cb; e._cv = v; let b = 1;
    const on = m.ents.filter(z => z.side === e.side && z.on), cap = on.find(z => z.p.id === T.capId);
    if (cap && on.slice().sort((a, c) => Math.hypot(a.slot.x - cap.slot.x, a.slot.y - cap.slot.y) - Math.hypot(c.slot.x - cap.slot.x, c.slot.y - cap.slot.y)).slice(0, 4).includes(e)) b = 1 + .035 * Math.max(0, Math.min(55, (cap.p.lead || 35) - 35)) / 55;
    e._cb = b; return b; }
  const shotSkill = (m, e) => e.slot.pos === 'GK' ? 10 : eff(m, e, 'sho');
  const keepSkill = (m, e) => e ? (eff(m, e, 'stp') * .5 + eff(m, e, 'ref') * .3 + eff(m, e, 'psn') * .2) : 10;

  // ---------- shape: where a player wants to be (compact block that shifts with the ball, Q20b) ----------
  // 1.14 (QA-283): set pieces. At a corner (or a free kick within 30 m) the attacking side sends its centre-backs, strikers and an
  // attacking midfielder into the box (full-backs and the holding midfielder stay back); the defending side packs the box, one forward up.
  function spPlan(m) { const r = m.restart || m.spLast; if (!r || !['corner', 'freekick'].includes(r.type)) return null;
    if (r.type === 'freekick' && Math.hypot(PW / 2 - r.x, goalY(r.side) - r.y) > 30) return null;
    if (m.sp && m.sp.r === r) return m.sp;
    const s = r.side, gy = goalY(s), dir = gy > PL / 2 ? -1 : 1, near = r.x < PW / 2 ? -1 : 1, T = m.teams[s];
    const at = active(m, s).filter(e => e.slot.pos !== 'GK'), aerial = e => (e.p.a.phy || 40) + (e.p.a.str || 0) * .5;
    const keep = new Set(at.filter(e => ['LB', 'RB', 'DM'].includes(e.slot.pos)).slice(0, T.ment >= 3 ? 1 : 2));
    if (keep.size < 2) at.filter(e => e.slot.pos === 'CM' && !keep.has(e)).slice(0, 2 - keep.size).forEach(e => keep.add(e));
    const up = at.filter(e => !keep.has(e)).sort((a, b) => aerial(b) - aerial(a));
    const taker = r.type === 'corner' ? at.filter(e => !['CB', 'ST'].includes(e.slot.pos)).sort((a, b) => (b.p.a.pas || 0) - (a.p.a.pas || 0))[0] : null;
    const box = up.filter(e => e !== taker).slice(0, r.type === 'corner' ? 6 : 4);
    const SP = [[near * 4, 5], [-near * 4, 6], [0, 11], [0, 5.5], [-near * 9, 9], [near * 2, 16]];   // near post, far post, penalty spot, 6-yard centre, back post, edge
    const pos = new Map(); box.forEach((e, i) => { const [ox, oy] = SP[i]; pos.set(e, [PW / 2 + ox, gy + dir * oy]); e.spUp = 1; });
    const def = active(m, 1 - s).filter(e => e.slot.pos !== 'GK'), stayUp = def.filter(e => e.slot.pos === 'ST').slice(0, m.teams[1 - s].ment >= 3 ? 2 : 1);
    def.filter(e => !stayUp.includes(e)).forEach((e, i) => { const [ox, oy] = SP[i % SP.length]; pos.set(e, [PW / 2 + ox * .9 + (i >= SP.length ? 3 : 0), gy + dir * Math.max(3, oy - 1.2)]); });
    m.sp = { r, taker, pos, until: m.t + (r.type === 'corner' ? 8.5 : 4.5) }; return m.sp; }
  // 1.15.02 (QA-337, Law 14): at a penalty everyone except the taker and the defending keeper stands outside the area and the arc
  function penPos(m, e) { const P = m.penHold, gy = P.side === 0 ? PL : 0, dir = P.side === 0 ? -1 : 1;
    if (e.slot.pos === 'GK') return e.side === P.side ? [PW / 2, P.side === 0 ? PL * .45 : PL * .55] : [PW / 2, gy];
    const xs = clamp(e.slot.x * PW + (e.side === P.side ? 2.5 : -2.5), 6, PW - 6), central = Math.abs(xs - PW / 2) < 10;
    return [xs, gy + dir * ((central ? 21.5 : 18.5) + (e.i % 3) * 1.2)]; }
  function homePos(m, e) {
    if (m.penHold && ((m.restart && m.restart.type === 'penalty') || (m.t < m.penHold.until && m.penHold.taker && m.penHold.taker.force === 'pen')) && e !== m.penHold.taker) return penPos(m, e);
    const sp = (m.pause > 0 || (m.sp && m.t < m.sp.until && m.poss === m.sp.r.side)) ? spPlan(m) : null;   // 1.15.03 (QA-355): once it's cleared, everyone goes back to their shape if (sp && sp.pos.has(e)) return sp.pos.get(e);
    const T = m.teams[e.side], att = m.poss === e.side, by = e.side === 0 ? m.ball.y / PL : 1 - m.ball.y / PL, bx = e.side === 0 ? m.ball.x / PW : 1 - m.ball.x / PW;
    let depth;
    if (e.slot.pos === 'GK') depth = .02 + Math.max(0, by - .5) * (att ? (C.sweeperGK(e.p) ? .42 : .14) : .12);   // 1.15.03 (QA-350): a keeper who commands his box comes out as a sweeper when his team attacks; a shot-stopper stays nearer his line
    else {
      const mt = (T.ment - 2) * .03;
      if (att) {
        // in possession: the back line steps up with the ball, as far as halfway when camped in their half
        const line = clamp((by <= .5 ? .14 + (by - .3) * .6 : by <= .66 ? .26 + (by - .5) * 1.1 : .436 + (by - .66) * 1.2) + mt, .1, .62);   // 1.15.03 (QA-350): camped in the final third, the back line pushes past halfway
        depth = line + (e.slot.y - .17) * .58 + (e.instr - 2) * .035;   // 1.15.02 (QA-330): a more compact team (was .7: about 50 m from back line to striker)
        if (['LB', 'RB'].includes(e.slot.pos) && by > .5) depth += .1;            // full-backs overlap
        // 1.15.01 (QA-326, coaching sources in ENGINE_REFERENCE_v1 §1.2): a shape with no wide midfielders or wingers relies on its
        // full-backs for width: they push higher and wider in possession, which leaves space behind them on the counter
        if (['LB', 'RB'].includes(e.slot.pos) && (T._narrow ?? (T._narrow = !(C.FORMATIONS[T.form] || []).some(sl => ['LM', 'RM', 'LW', 'RW'].includes(sl[0])))) && by > .35) depth += .12;
        if (['ST', 'LW', 'RW', 'AM'].includes(e.slot.pos)) depth += .04 + (e.instr - 2) * .02;   // runs in behind
        // 1.14 (QA-280): strikers hold the last line once the ball is past their own third (both strikers in a two)
        if (e.slot.pos === 'ST' && by > .5 && m.off) depth = Math.max(depth, (m.off[e.side] - 1.5 - (e.instr < 2 ? 6 : 0)) / PL);
        // 1.15.02 (QA-330): while the ball is in their own half, forwards stay within reach (no striker stranded on the last line)
        if (['ST', 'LW', 'RW', 'AM'].includes(e.slot.pos) && by <= .5) depth = Math.min(depth, by + .34);
        // 1.14 (QA-281, 282): midfielders push up behind the attack in the final third; quicker and more attacking players more so
        if (['CM', 'AM', 'LM', 'RM'].includes(e.slot.pos) && by > .55) depth += (e.slot.pos === 'AM' ? .04 : .09) + (T.ment - 2) * .02 + (e.instr - 2) * .025 + ((e.p.a.pac || 45) - 50) / 1500;
      } else {
        // out of possession: drop off quickly. Edge of the box with the ball in midfield, inside it when they attack deep.
        // 1.15.02 (QA-330): the back line holds near the edge of its box unless the ball is in or at the box; midfielders stay in
        // front of the defence (they screen it, they don't join it), so there's never a crowd of ten in the box
        const inBoxB = by < .2, line = clamp(by - .34 + mt, inBoxB ? .05 : .165, .36), g0 = C.POSGROUP(e.slot.pos);
        depth = line + (e.slot.y - .17) * .42 + (e.instr - 2) * .02;
        if (g0 === 'mid' || ['LW', 'RW'].includes(e.slot.pos)) depth = Math.max(depth, line + .07, inBoxB ? .14 : .24);
        // defenders stay goal-side of the deepest runner (never left behind by an attacker who is onside)
        // defenders drop with the deepest runner, holding a line level with them (so a mistimed run is still offside)
        // they react once a runner is a couple of metres past, so a mistimed run can still be caught offside
        if (e.slot.y < .3) { const run = m.deep[e.side] / PL + .005; if (depth > run + .02) depth = Math.max(run, inBoxB ? .04 : .155, line - .1); }
      }
      depth = clamp(depth, .04, .93);
      // attackers hold on the offside line (MATCH-ENGINE-GUIDE §4); 'lean' makes a few runs mistimed
      if (att && m.off) { const cap = (m.off[e.side] - .6 + (e.lean || 0)) / PL; if (depth > cap) depth = Math.max(.05, cap); }
    }
    // 1.15.01 (QA-326, 328): shape discipline (a good Tactician) keeps players nearer their formation places; width discipline keeps
    // wingers, wide midfielders and full-backs wide in possession, so a wide shape really stretches the opponent
    const cv = T.cv || {}, sh = cv.shape ?? .5, wd = cv.width ?? .5, wideSlot = ['LW', 'RW', 'LM', 'RM', 'LB', 'RB'].includes(e.slot.pos);
    let shift = e.slot.pos === 'GK' ? .15 : .42 * (1.2 - .45 * sh);
    if (att && wideSlot) shift *= 1 - .55 * wd;
    let fx = e.slot.x + (bx - .5) * shift;
    if (att && wideSlot) fx = .5 + (fx - .5) * (1 + .22 * wd);
    if (att && T._narrow && ['LB', 'RB'].includes(e.slot.pos)) fx = .5 + (fx - .5) * 1.25;
    if (!att) fx = .5 + (fx - .5) * .8;
    // 1.15.01 (QA-326): wide forwards attack the far post when the ball is on the other flank in the final third (how wingers score)
    if (att && ['LW', 'RW', 'LM', 'RM'].includes(e.slot.pos) && by > .62 && (e.slot.x - .5) * (bx - .5) < -.01 && Math.abs(bx - .5) > .12) {
      fx = .5 + Math.sign(e.slot.x - .5) * (.09 + .04 * (1 - wd)); depth = Math.max(depth, Math.min(.9, (m.off ? (m.off[e.side] - 1) / PL : .9))); }
    // and when the ball is central near their box, wingers come inside to the edge of the box (inside forwards), wide midfielders less so
    else if (att && ['LW', 'RW', 'LM', 'RM'].includes(e.slot.pos) && by > .66 && Math.abs(bx - .5) < .15) {
      const inn = e.slot.pos[1] === 'W' ? .19 : .26; fx = .5 + Math.sign(e.slot.x - .5) * inn; depth = Math.max(depth, Math.min(e.slot.pos[1] === 'W' ? .86 : .8, (m.off ? (m.off[e.side] - 1.5) / PL : .86))); }
    const wob = e.slot.pos === 'GK' ? 0 : Math.sin(m.t * .35 + e.i * 1.9) * 1.4 * (1.5 - sh);
    return [clamp((e.side === 0 ? fx : 1 - fx) * PW + wob, 1, PW - 1), e.side === 0 ? depth * PL : (1 - depth) * PL];
  }
  function moveTo(e, tx, ty, sp, dt) {          // smooth: steer velocity towards the target
    const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy), want = d < .3 ? 0 : Math.min(sp, d * 1.8);
    const wx = d ? dx / d * want : 0, wy = d ? dy / d * want : 0, k = Math.min(1, dt * 3.5);
    e.vx += (wx - e.vx) * k; e.vy += (wy - e.vy) * k; e.x = clamp(e.x + e.vx * dt, .5, PW - .5); e.y = clamp(e.y + e.vy * dt, -1, PL + 1);
  }
  const speed = (m, e) => (onBreak(m, e.side) && e.slot.pos !== 'GK' && e.slot.y > .3 ? 1 + mv(m, e.side, 'burst') : 1) * 4.6 * m.prof.run * (.78 + eff(m, e, e.slot.pos === 'GK' ? 'ref' : 'pac') / 230);

  // ---------- restarts ----------
  function kickoff(m, side) {
    const b = m.ball; b.fl = null; b.x = PW / 2; b.y = PL / 2; b.h = 0; m.poss = side;
    for (const e of active(m)) { const h = homePos(m, e); e.x = h[0]; e.y = e.side === 0 ? Math.min(h[1], PL / 2 - 2) : Math.max(h[1], PL / 2 + 2); e.vx = e.vy = 0; }
    const own = active(m, side).filter(e => e.slot.pos !== 'GK'); if (!own.length) return;
    const k = own.reduce((a, c) => c.slot.y - Math.abs(c.slot.x - .5) * .4 > a.slot.y - Math.abs(a.slot.x - .5) * .4 ? c : a);
    k.x = PW / 2; k.y = PL / 2 - dirOf(side) * .8; own2(m, k); k.dec = .6;
  }
  function own2(m, e) { if (m.ball.owner !== e && m.poss0 != null && m.poss0 !== e.side) m.turn = { side: e.side, t: m.t, d: depthOf(e.side, m.ball.y) / PL }; m.poss0 = e.side; m.ball.owner = e; m.poss = e.side; m.lastTouch = e; }
  // stop play; the restart happens after a short pause (subs are made here)
  function stoppage(m, type, side, x, y, secs = 1.6) { const b = m.ball; if (type === 'corner' || type === 'throw' || type === 'goalkick') say(m, side, type, ''); b.owner = null; b.fl = null; b.h = 0; b.x = x; b.y = y; m.poss = side; m.restart = { type, side, x, y }; m.pause = secs; if (type === 'corner') m.st.corners[side]++; if (m.T131 && type !== 'penalty') m.restart.tk = pickTaker(m, m.restart); }
  // T131 (QA-482): the taker is chosen when play stops and walks to the ball; the nearest player (corner: the best crosser, goal kick: the keeper)
  function pickTaker(m, r) { if (r.type === 'corner') { const sp = spPlan(m); if (sp && sp.taker && sp.taker.on) return sp.taker; }
    const pool = active(m, r.side).filter(e => r.type === 'goalkick' ? e.slot.pos === 'GK' : e.slot.pos !== 'GK'); let k = null, bd = 1e9; for (const e of pool) { const d = Math.hypot(e.x - r.x, e.y - r.y); if (d < bd) { bd = d; k = e; } } return k; }
  // two teammates come short for a throw-in
  function shortFor(m, e) { const r = m.restart; if (!r || r.type !== 'throw' || e.side !== r.side || e === r.tk || e.slot.pos === 'GK') return null;
    if (!r.near) r.near = active(m, r.side).filter(o => o !== r.tk && o.slot.pos !== 'GK').sort((a, b) => Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y)).slice(0, 2);
    const i = r.near.indexOf(e); return i < 0 ? null : [r.x < PW / 2 ? 8 + i * 3 : PW - 8 - i * 3, clamp(r.y + (i ? -7 : 7) * dirOf(r.side), 3, PL - 3)]; }
  function doRestart(m) {
    const r = m.restart; m.restart = null; m.turn = null; m.poss0 = null; m.spLast = r; applySubs(m); manage(m);
    if (r.type === 'kickoff') return kickoff(m, r.side);
    const pool = active(m, r.side).filter(e => r.type === 'goalkick' ? e.slot.pos === 'GK' : e.slot.pos !== 'GK');
    let k = pool[0], bd = 1e9; for (const e of pool) { const d = Math.hypot(e.x - r.x, e.y - r.y); if (d < bd) { bd = d; k = e; } }
    if (!k) return kickoff(m, r.side);
    if (m.T131 && r.tk && r.tk.on && !r.tk.bin) k = r.tk; else
    if (r.type === 'corner') { const sp = spPlan(m); if (sp && sp.taker && sp.taker.on) k = sp.taker; }   // 1.14 (QA-283): the best crosser takes corners
    k.x = clamp(r.x, .5, PW - .5); k.y = clamp(r.y, 0, PL); k.vx = k.vy = 0; m.ball.x = k.x; m.ball.y = k.y; own2(m, k);
    if (r.type === 'corner') { k.dec = .4; k.force = 'cross'; }
    else if (r.type === 'freekick' && Math.hypot(PW / 2 - r.x, goalY(r.side) - r.y) < 28) { k.dec = .5; k.force = m.rng() < .45 ? 'shot' : null; k.fk = k.force === 'shot'; }
    else if (r.type === 'penalty') { k.x = PW / 2; k.y = r.side === 0 ? PL - 11 : 11; m.ball.x = k.x; m.ball.y = k.y; k.dec = .8; k.force = 'pen'; m.penHold = { until: m.t + 1.5, side: r.side, taker: k };   // QA-337
      for (const e of active(m)) if (e !== k && !(e.slot.pos === 'GK' && e.side !== r.side)) { const h = penPos(m, e); e.x = h[0]; e.y = h[1]; e.vx = e.vy = 0; } }
    else k.dec = .35 + m.rng() * .3;
    if (m.T131 && r.type !== 'penalty') m.dead = { k, type: r.type };
  }
  // ball leaving the pitch: who restarts and how
  function outOfPlay(m, x, y, lastSide) {
    const other = 1 - lastSide;
    if (y > PL || y < 0) {
      const attacking = (y > PL ? 0 : 1);       // the side attacking that goal
      if (lastSide === attacking) return stoppage(m, 'goalkick', other, PW / 2 + (m.rng() - .5) * 10, y > PL ? PL - 5.5 : 5.5, 2);
      return stoppage(m, 'corner', other, x < PW / 2 ? 0 : PW, y > PL ? PL : 0, 5);   // 1.14: time to send the big players up
    }
    stoppage(m, 'throw', other, x < PW / 2 ? 0 : PW, clamp(y, 2, PL - 2), 1.2);
  }

  // ---------- nearest helpers ----------
  function nearest(m, side, x, y, skip) { let best = null, bd = 1e9; for (const o of active(m, side)) { if (o === skip) continue; const d = Math.hypot(o.x - x, o.y - y); if (d < bd) { bd = d; best = o; } } return [best, bd]; }
  // an opponent close to the line from (ax,ay) to (bx,by)
  function laneThreat(m, side, ax, ay, bx, by) {
    let best = null, bd = 1e9, bt = 0; const L = Math.hypot(bx - ax, by - ay) || 1;
    for (const o of active(m, 1 - side)) { const t = clamp(((o.x - ax) * (bx - ax) + (o.y - ay) * (by - ay)) / (L * L), .1, .95);
      const d = Math.hypot(ax + (bx - ax) * t - o.x, ay + (by - ay) * t - o.y); if (d < bd) { bd = d; best = o; bt = t; } }
    return [best, bd, bt];
  }

  // ---------- decisions (MATCH-ENGINE-GUIDE §5–6) ----------
  const depthOf = (side, y) => side === 0 ? y : PL - y;            // 0 = own goal line, PL = the goal being attacked
  // the offside line for attackers of `side`: second-last opponent, never behind halfway or the ball
  function offLine(m, side) { const ds = active(m, 1 - side).map(o => depthOf(side, o.y)).sort((a, b) => b - a); return Math.max(ds.length > 1 ? ds[1] : PL, PL / 2, depthOf(side, m.ball.y)); }
  // angle of goal a shooter can see (radians)
  // 1.15.01 (QA-327): the chance of a shot like this going in, from distance and angle (ENGINE_REFERENCE_v1 §2: about 15% inside the box,
  // 3-4% outside), less for headers and for defenders in the way. Used to decide when to shoot and how often a shot scores.
  function chanceXG(m, e, d, ang) { const ca = 2 * Math.atan(3.66 / Math.max(d, 1)), af = clamp(ang / ca, .15, 1);
    let x = (.7 * Math.exp(-d / 7.5) + .008) * af * (e.header ? .55 : 1); const gy = goalY(e.side);
    let n = 0; for (const o of active(m, 1 - e.side)) { if (o.slot.pos === 'GK') continue; const t = ((o.x - e.x) * (PW / 2 - e.x) + (o.y - e.y) * (gy - e.y)) / Math.max(1, d * d); if (t <= 0 || t >= 1) continue;
      const px = e.x + (PW / 2 - e.x) * t, py = e.y + (gy - e.y) * t; if (Math.hypot(o.x - px, o.y - py) < 1.5) n++; }
    // better-drilled, better defenders leave worse chances (so goals stay about 2.5-3.0 a match at every level, ENGINE_REFERENCE_v1 §3b)
    m.defQ = m.defQ || [0, 0]; if (!m.defQ[1 - e.side] || m.t - (m.defQT || 0) > 30) { [0, 1].forEach(sd => { const ds = active(m, sd).filter(o => o.slot.pos !== 'GK'); m.defQ[sd] = ds.length ? ds.reduce((a, o) => a + eff(m, o, 'def') * .6 + eff(m, o, 'pac') * .2 + eff(m, o, 'phy') * .2, 0) / ds.length : 50; }); m.defQT = m.t; }
    const dq = (C.DBG || {}).nodq ? 1 : clamp(Math.pow(50 / Math.max(20, m.defQ[1 - e.side]), .75), .6, 1.5), sv = 1 - ((m.teams[1 - e.side].cv || {}).shape ?? .5) * .2;
    const lb = mv(m, 1 - e.side, 'low');   // Low block
    return x * Math.pow(.7, Math.min(2, n)) * dq * sv * .74 * (lb && packed(m, 1 - e.side) ? 1 - lb : 1); }
  function goalAngle(e) { const gy = goalY(e.side), a1 = Math.atan2(PW / 2 - 3.66 - e.x, gy - e.y), a2 = Math.atan2(PW / 2 + 3.66 - e.x, gy - e.y); return Math.abs(a1 - a2); }
  const GRP = p => p === 'GK' ? 'gk' : ['CB'].includes(p) ? 'cb' : ['LB', 'RB'].includes(p) ? 'fb' : p === 'DM' ? 'dm' : p === 'CM' ? 'cm' : p === 'AM' ? 'am' : ['LM', 'RM', 'LW', 'RW'].includes(p) ? 'w' : 'st';
  // who each position likes to pass to (position playbooks)
  const ROLE = { gk: { cb: .8, fb: .6, dm: .5, cm: .2, w: 0, am: -.2, st: -.4 }, cb: { dm: .5, cm: .5, fb: .4, cb: .1, w: .1, am: .1, st: 0, gk: -1.2 },
    fb: { w: .6, cm: .3, dm: .2, am: .3, st: .1, cb: .3 }, dm: { cm: .4, am: .4, w: .2, fb: .3, st: .2, cb: .35 }, cm: { am: .5, st: .45, w: .4, cm: .35, fb: .25, dm: .3, cb: .15 },
    am: { st: .6, w: .4, cm: .2 }, w: { st: .4, am: .5, cm: .35, fb: .2 }, st: { am: .45, w: .2, cm: .45, st: 0 } };   // 1.15.02: forwards link with midfield, not only each other

  // 1.15.03 (QA-353): how well a player chooses (reads receivers, defenders, space): passing and vision, the coach's chance selection and research
  const dsk = (m, e) => clamp((eff(m, e, 'pas') - 35) / 45 + (((m.teams[e.side].cv || {}).chance ?? .5) - .5) * .3, 0, 1);
  const crossAcc = (m, e) => clamp(.3 + (eff(m, e, 'pas') - 40) / 90 + ((m.teams[e.side].bonus || {}).set || 0) - (nearest(m, 1 - e.side, e.x, e.y)[1] < 2 ? .1 : 0), .15, .88);
  function decide(m, e) {
    const side = e.side, gy = goalY(side), d = Math.hypot(e.x - PW / 2, gy - e.y), T = m.teams[side];
    const prog = depthOf(side, e.y) / PL, wide = Math.abs(e.x - PW / 2) > 17, f = e.force; e.force = null;
    if (prog > .5 && onBreak(m, side) && !m.turn.b) { m.turn.b = 1; tally(m, side, 'burstN'); }
    const dead = m.dead && m.dead.k === e ? m.dead : null; m.dead = null;
    if (f === 'pen') return shoot(m, e, 11, true);
    if (f === 'cross') return cross(m, e);
    if (f === 'shot') return shoot(m, e, d);
    if (e.slot.pos === 'GK') return gkDistribute(m, e);
    if (dead) return deadPass(m, e, dead, prog, wide);
    const press = nearest(m, 1 - side, e.x, e.y)[1], ang = goalAngle(e);
    // shot selection: never from tight angles (under 15° of goal visible) unless point-blank
    // 1.15.01 (QA-327, ENGINE_REFERENCE_v1 §2): shoot on chance quality. The player's read of the chance (better shooters back themselves)
    // against a bar set by the coach's chance selection, mentality and instruction. No shots from tight angles unless point-blank.
    const SR = 34 * m.prof.shotRange, xg = d > SR || (ang < .26 && d > 6) ? 0 : chanceXG(m, e, d, ang);
    const thr = .05 - ((T.cv || {}).chance ?? .5) * .016 - (T.ment - 2) * .005 - (e.instr - 2) * .006, read = xg * (1 + (eff(m, e, 'sho') - 55) / 160);
    const shootP = xg ? clamp((read / thr - .7) * .2, 0, .75) : 0;
    // long shots (about a third of real shots come from outside the box, ENGINE_REFERENCE_v1 §2): a good striker with a clear sight of goal has a go
    const longP = xg && d > 17 && d < 30 && ang > .3 ? .035 * Math.pow(eff(m, e, 'sho') / 60, 2) * (.7 + ((T.cv || {}).chance ?? .5) * .6) * (1 + (T.ment - 2) * .15) : 0;
    // 1.15.02 (QA-334): in the box with a sight of goal, a forward or midfielder shoots about 80% of the time (keeper and accuracy decide the rest)
    const inBoxA = Math.abs(goalY(side) - e.y) < 16.5 && Math.abs(e.x - PW / 2) < 20.16, boxP = inBoxA && ang >= .3 && xg > .065 && e.slot.pos !== 'GK' ? .8 * (.85 + ((T.cv || {}).chance ?? .5) * .3) * (GRP(e.slot.pos) === 'cb' ? .6 : 1) : 0;
    // QA-347: through on goal (no outfield defender between him and the goal line)
    e._thru = GRP(e.slot.pos) === 'st' && prog > .6 && !active(m, 1 - side).some(o => o.slot.pos !== 'GK' && (side === 0 ? o.y > e.y : o.y < e.y) && Math.abs(o.x - e.x) < 18);
    if (m.rng() < Math.max(shootP, boxP) || m.rng() < longP) return shoot(m, e, d);
    // 1.15.01 (QA-326): cross when there's someone to aim at. With only one team-mate in the box a winger cuts in, cuts it back or passes instead
    if (prog > .7 && wide) { const gyc = goalY(side), inBox = active(m, side).filter(t => t !== e && t.slot.pos !== 'GK' && Math.abs(t.y - gyc) < 18 && Math.abs(t.x - PW / 2) < 20).length;
      // 1.15.03 (QA-351, 353): a low-skilled winger crosses anyway; a skilled one weighs his own crossing and who's in the box against their defenders
      const k = dsk(m, e), box = active(m, side).filter(t => t !== e && t.slot.pos !== 'GK' && Math.abs(t.y - gyc) < 18 && Math.abs(t.x - PW / 2) < 20), dbx = active(m, 1 - side).filter(t => t.slot.pos !== 'GK' && Math.abs(t.y - gyc) < 18 && Math.abs(t.x - PW / 2) < 20);
      const aBest = box.reduce((a, t) => Math.max(a, eff(m, t, 'phy') * .5 + eff(m, t, 'sho') * .3), 0), dAvg = dbx.length ? dbx.reduce((a, t) => a + eff(m, t, 'def') * .6 + eff(m, t, 'phy') * .4, 0) / dbx.length : 30;
      const qual = clamp(.55 + (aBest * 1.6 - dAvg) / 40, .2, 1.6) * clamp(crossAcc(m, e) / .55, .3, 1.5), wing = ['LW', 'RW', 'LM', 'RM'].includes(e.slot.pos) ? 1 + (1 - k) * .35 : 1;
      if (m.rng() < (ang < .26 ? .5 : .16) * clamp((inBox - .5) / 2, .12, 1.1) * wing * (1 + k * (qual - 1))) return cross(m, e); }
    const c = choosePass(m, e, prog, press);
    if (prog > .55 && press > 2.5 && m.rng() < .35 + (eff(m, e, 'dri') - 40) / 150) { e.dec = .5 + m.rng() * .5; e.carry = 1; return; }  // run at them
    // 1.14 (QA-279, 281): a forward with space doesn't lay it back: they carry it at the defence (better dribblers more often) or shoot
    if (c && (c.fwd < -3 || (e.slot.pos === 'ST' && c.t.slot.pos === 'ST' && c.fwd < 4 && !c.thru)) && ['ST', 'LW', 'RW', 'AM'].includes(e.slot.pos) && press > 1.5 && m.rng() < (press > 2.5 ? .6 : .2) + (eff(m, e, 'dri') - 45) / 120) { e.dec = .45 + m.rng() * .4; e.carry = 1; return; }
    // 1.15.02 (QA-330, 332): an attacker with no good pass keeps the ball and takes on his man (and can be tackled), rather than
    // passing sideways to another forward for the sake of it
    if (c && c._sc != null && ['ST', 'LW', 'RW', 'AM', 'LM', 'RM'].includes(e.slot.pos) && c._sc < 1.1 && !c.thru && m.rng() < .75) { e.dec = .45 + m.rng() * .45; e.carry = 1; return; }
    if (c && (press < 4 || m.rng() < .75)) return pass(m, e, c);
    e.dec = .4 + m.rng() * .6; e.carry = 1;
  }

  // T131: a throw-in or free kick is always played to someone else, never carried
  function deadPass(m, e, dead, prog, wide) {
    if (dead.type === 'freekick' && prog > .7 && wide && m.rng() < .6) return cross(m, e);
    const all = active(m, e.side).filter(t => t !== e && t.slot.pos !== 'GK').map(t => option(m, e, t)); let c = null;
    if (dead.type === 'throw') { const sc = o => Math.min(o.open, 8) * .12 + Math.min(o.lane, 5) * .12 + clamp(o.fwd, -12, 12) / 14 - Math.abs(o.dist - 10) / 20 + m.rng() * .6;
      c = all.filter(o => o.dist > 3 && o.dist < 24).map(o => [sc(o), o]).sort((a, b) => b[0] - a[0]).map(z => z[1])[0]; }
    else c = choosePass(m, e, prog, 9);
    c = c || all.filter(o => !o.offs).sort((a, b) => a.dist - b.dist)[0] || all[0]; if (!c) { e.dec = .5; return; }
    if (dead.type === 'throw') { c.offs = false; c.noOff = 1; }   // no offside from a throw-in
    return pass(m, e, c); }

  // one pass option: lane, receiver space, offside
  function option(m, e, t) {
    const side = e.side, dist = Math.hypot(t.x - e.x, t.y - e.y), [, lane] = laneThreat(m, side, e.x, e.y, t.x, t.y), open = nearest(m, 1 - side, t.x, t.y)[1];
    const offs = t.slot.pos !== 'GK' && m.off && depthOf(side, t.y) > m.off[side] + .3;
    return { t, dist, lane, open, offs, fwd: depthOf(side, t.y) - depthOf(side, e.y), lat: Math.abs(t.x - e.x) };
  }
  function choosePass(m, e, prog, press = 9) {
    const side = e.side, T = m.teams[side], g = GRP(e.slot.pos), longOK = g === 'gk' || (g === 'cb' && (e.p.a.pas || 0) >= 50);
    const maxD = (longOK ? 55 : 32) * m.prof.passRange, riskW = prog < .33 ? 1.4 : prog < .66 ? 1 : .6, offMiss = .05 + Math.max(0, 50 - (e.p.a.pas || 40)) / 500;
    let best = null, bs = -1e9, fallback = null, fb = 1e9; const k = dsk(m, e), noise = .45 + (1 - k) * .75, fcap = 20 + (1 - k) * 8;   // 1.15.03 (QA-353)
    for (const t of active(m, side)) {
      if (t === e) continue; const o = option(m, e, t); if (o.dist < 4 || o.dist > maxD) continue;
      if (t.slot.pos === 'GK' && !(press < 3 && prog < .33)) continue;            // back to the keeper only when pressed deep
      if (o.offs && m.rng() > offMiss) continue;                                    // good passers don't find offside runners
      const cut = prog > .8 && ['st', 'w', 'am'].includes(g) && ['cm', 'am', 'w'].includes(GRP(t.slot.pos)) && o.fwd > -16 && o.open > 4 && t !== e.gotFrom;   // 1.14 (QA-279): the cut-back to a midfielder arriving
      if (prog > .66 && o.fwd < -6 && !cut) { const back2 = t === e.gotFrom && m.t - (e.gotAt || -99) < 5 ? 15 : 0; if (o.dist + back2 < fb && GRP(t.slot.pos) !== 'cb') { fb = o.dist + back2; fallback = o; } continue; } // final third: recycle only if blocked (1.14: not straight back to the passer)
      if (o.lat > 28 && o.fwd < 8 && (prog > .66 || o.open < 8)) continue;          // switches only from deep, to a free player
      const back = o.fwd < -3, safety = clamp(.55 + Math.min(o.lane, 6) * .06 + Math.min(o.open, 10) * .035 - o.dist / 120, .05, 1);
      // 1.14 (QA-279, 282): better passers look forward more; forwards rarely play it back unless pressed; no ping-pong back to the passer
      const fwdW = (1 + (onBreak(m, side) ? mv(m, side, 'quick') : 0) * .8) * (1 + .12 * (T.ment - 2)) * (.8 + (e.p.a.pas || 45) / 250), atk = ['st', 'w', 'am'].includes(g);
      const ret = t === e.gotFrom && m.t - (e.gotAt || -99) < 5 ? (press < 2.5 ? -2 : -3.2) : 0;
      // 1.15.02 (QA-332, 333): build through midfield. Gaining ground counts up to about 20 m a pass (a 40 m ball isn't twice as good),
      // a long ball over 32 m is a riskier choice unless the receiver is free, and defenders and midfielders look for a midfielder first
      const longPen = o.dist > 32 && !(o.open > 9 && o.lane > 3) ? -.9 : 0, tg = GRP(t.slot.pos), buildUp = prog < .45 && ['cb', 'fb', 'dm', 'gk'].includes(g) && ['dm', 'cm', 'am', 'fb'].includes(tg) ? .45 : 0;
      // forwards under pressure don't play it back to a marked team-mate: they hold it and can be tackled (QA-332)
      if (atk && back && press < 2.5 && o.open < 5 && !cut) continue;
      // 1.15.02 (QA-330, 334): attackers don't keep the ball among themselves near the box: a pass to another forward has to
      // go forward or set up a clearly better chance
      const fw2 = atk && ['st', 'w'].includes(tg) && prog <= .58 && o.fwd < 8 && o.open < 10 ? -1.1 : atk && ['st', 'w'].includes(tg) && prog > .58 && o.fwd < 4 ? (chanceXG(m, t, Math.hypot(t.x - PW / 2, goalY(side) - t.y), goalAngle(t)) > chanceXG(m, e, Math.hypot(e.x - PW / 2, goalY(side) - e.y), goalAngle(e)) + .05 ? 0 : -1.9) : 0;
      // QA-347: a striker through on goal: shoot, carry on, or his strike partner; nothing else
      if (e._thru && !(tg === 'st' && o.fwd > -4)) continue;
      const sc = Math.min(o.fwd, fcap) / 10 * fwdW + longPen + buildUp + fw2 + safety * 3 * riskW + ((ROLE[g] || {})[GRP(t.slot.pos)] || 0) + (cut ? -.2 : back && atk && ['cm', 'dm', 'am', 'fb'].includes(tg) && o.open > 6 && o.lane > 2 ? -.35 : back ? (press < 3 ? (atk ? -1.4 : ['cm', 'dm', 'fb'].includes(g) && ['cb', 'fb', 'dm'].includes(tg) ? .1 : -.3) : (atk ? -2.6 : prog < .62 && ['cm', 'dm', 'fb'].includes(g) && ['cb', 'fb', 'dm'].includes(tg) && o.open > 7 ? -.6 : -1.8)) : 0) + ret + (g === 'st' && GRP(t.slot.pos) === 'st' && o.fwd < 4 ? -2.2 : 0) + k * .5 * clamp((o.open - 4) / 6, -1, 1) + (m.rng() - .5) * noise;   // strikers don't square it to each other
      if (sc > bs) { bs = sc; best = o; }
      // through ball: a runner near the line with space behind the defence
      if (['st', 'w', 'am'].includes(GRP(t.slot.pos)) && !o.offs && m.off && depthOf(side, t.y) > m.off[side] - 4 && depthOf(side, e.y) < m.off[side] - 3) {
        const pd = Math.min(PL - 7, m.off[side] + 6 + m.rng() * 4), px = clamp(t.x + (PW / 2 - t.x) * .2, 4, PW - 4), py = side === 0 ? pd : PL - pd;
        const space = nearest(m, 1 - side, px, py)[1], gk = gkOf(m, 1 - side), gkd = gk ? Math.hypot(gk.x - px, gk.y - py) : 99;
        if (space > 5 - mv(m, side, 'thru') * 2.5 && gkd > 9 && Math.hypot(px - e.x, py - e.y) < 40) { const ts = 1.4 + (pd - depthOf(side, e.y)) / 12 + mv(m, side, 'thru') * 2 + (eff(m, e, 'pas') - 45) / 40 + (m.rng() - .5) * .6 + (t === e.gotFrom && m.t - (e.gotAt || -99) < 5 ? -2.5 : 0);
          if (ts > bs) { bs = ts; best = Object.assign({}, o, { thru: { x: px, y: py }, dist: Math.hypot(px - e.x, py - e.y) }); } }
      }
    }
    if (best) best._sc = bs; return best || fallback;
  }
  // goalkeeper distribution, in the order coaches teach it (guide §6)
  function gkDistribute(m, e) {
    const side = e.side, mates = active(m, side).filter(t => t !== e).map(t => option(m, e, t)).filter(o => !o.offs);
    const pick = (f) => mates.filter(f).sort((a, b) => b.open - a.open)[0];
    const oppsHigh = active(m, 1 - side).filter(o => depthOf(side, o.y) < PL * .45).length;
    const g = o => GRP(o.t.slot.pos);
    let c = null;
    if (oppsHigh >= 6) c = pick(o => ['cm', 'dm', 'w', 'fb'].includes(g(o)) && o.open > 8 && o.dist < 35);   // 1. quick release on the counter
    c = c || pick(o => g(o) === 'cb' && o.open > 6 && o.lane > 2 && o.dist < 28);                              // 2. short to a free center-back
    c = c || pick(o => ['fb', 'w'].includes(g(o)) && o.open > 7 && o.lane > 2 && o.dist < 35);                 // 3. short to a full-back or wide player
    c = c || pick(o => g(o) === 'dm' && o.open > 6 && o.lane > 2 && o.dist < 35);                              // 4. into the defensive midfielder
    c = c || pick(o => g(o) === 'cm' && o.open > 8 && o.dist < 55);                                             // 5. long to a free central midfielder
    if (!c && (e.hold || 0) < 4) { e.hold = (e.hold || 0) + .8; e.dec = .8; return; }                           // 7. hold while teammates spread
    c = c || mates.filter(o => ['st', 'w', 'am'].includes(g(o)) && o.dist < 62).sort((a, b) => b.fwd - a.fwd)[0]; // 6. long kick into the forwards' zone
    e.hold = 0; if (c) { c.long = c.dist > 32; return pass(m, e, c); }
    e.dec = .6;
  }
  function pass(m, e, c) {
    if (!c) { e.dec = .5; e.carry = 1; return; }
    const T = m.teams[e.side]; m.st.passes[e.side]++; e.st.pa++;
    // offside: judged when the ball is played
    // most offsides come from runs timed a moment too early onto a through ball (MATCH-ENGINE-GUIDE §4)
    if (!c.noOff && !c.offs && m.off && c.fwd > 4 && ['st', 'w', 'am'].includes(GRP(c.t.slot.pos)) && depthOf(e.side, c.t.y) > m.off[e.side] - 6 && m.rng() < (c.thru ? .32 * (1 - mv(m, e.side, 'thru') * .5) : .22) - (eff(m, c.t, 'pac') - 50) / 1000) c.offs = true;
    if (c.offs) { m.st.offs = m.st.offs || [0, 0]; m.st.offs[e.side]++; say(m, e.side, 'offside', c.t); return stoppage(m, 'freekick', 1 - e.side, c.t.x, c.t.y, 1.8); }
    const prs = nearest(m, 1 - e.side, e.x, e.y)[1] < 5, dp = depthOf(e.side, e.y) / PL, cp = prs && dp < .66 ? mv(m, 1 - e.side, 'coord') : 0, bb = ['cb', 'fb', 'dm', 'gk'].includes(GRP(e.slot.pos)) && dp < .45 ? mv(m, e.side, 'build') : 0,
      kp = prs ? mv(m, e.side, 'keep') : 0, rc = late(m) ? mv(m, e.side, 'recov') : 0, qk = onBreak(m, e.side) && c.fwd > 3 ? mv(m, e.side, 'quick') : 0;
    if (qk && !m.turn.q) { m.turn.q = 1; tally(m, e.side, 'quickN'); }
    const ok = 1 - cp - (1 - bb) * (1 - kp) * (1 - rc) * (1 - qk * .5) * (1 - clamp(.92 + (eff(m, e, 'pas') - 42) / 150 - c.dist / 170 + (Math.min(c.lane, 5) - 1.5) * .03 - (T.ment - 2) * .02 - (c.long ? .12 : 0) - (c.thru ? .1 * (1 - mv(m, e.side, 'thru')) : 0), .4, .97)) * m.prof.passErr;
    if (m.trace) m.trace.push({ t: m.t, k: 'pass', fx: e.x, fy: e.y, tx: c.thru ? c.thru.x : c.t.x, ty: c.thru ? c.thru.y : c.t.y, side: e.side, ok: Math.round(ok * 100), from: e.p.ln, to: c.t.p.ln, thru: !!c.thru });
    const b = m.ball; b.owner = null; const lead = c.t.slot.pos === 'GK' ? 0 : 2.5;
    const tx = c.thru ? c.thru.x : c.t.x + (c.t.vx || 0) * .4, ty = c.thru ? c.thru.y : c.t.y + dirOf(e.side) * lead * (m.poss === e.side ? 1 : 0);
    let res = c.thru ? 'thru' : 'ok', tgt = c.t;
    const good = m.rng() <= ok; [['build', bb], ['keep', kp], ['recov', rc]].forEach(([k, v]) => { if (v) { tally(m, e.side, k + 'N'); if (good) tally(m, e.side, k + 'K'); } }); if (cp && !good) tally(m, 1 - e.side, 'coordN');
    if (!good) { const r = m.rng(), [cut, , ct] = laneThreat(m, e.side, e.x, e.y, tx, ty);
      if (r < .6 && cut) { res = 'int'; tgt = cut; b.fl = { type: 'pass', fx: b.x, fy: b.y, tx: e.x + (tx - e.x) * ct, ty: e.y + (ty - e.y) * ct, t: 0, dur: .15 + c.dist * ct / 24, res, tgt, from: e }; return; }
      if (r < .85) { res = 'out'; const ox = tx + (m.rng() - .5) * 10, oy = ty + dirOf(e.side) * (3 + m.rng() * 6); b.fl = { type: 'pass', fx: b.x, fy: b.y, tx: ox, ty: oy, t: 0, dur: .3 + c.dist / 22, res, from: e }; return; }
      res = 'mis'; tgt = nearest(m, 1 - e.side, tx, ty)[0] || c.t; }
    b.fl = { type: 'pass', fx: b.x, fy: b.y, tx, ty, t: 0, dur: (.18 + c.dist / 23) / m.prof.passSpeed, res, tgt, from: e, h: c.dist > 25 ? 1 : 0 };
  }
  function cross(m, e) {
    const side = e.side, gy = goalY(side), box = active(m, side).filter(t => t !== e && Math.abs(t.y - gy) < 18 && t.slot.pos !== 'GK');
    m.st.passes[side]++; e.st.pa++; const b = m.ball; b.owner = null; if (m.trace) m.trace.push({ t: m.t, k: 'cross', side, from: e.p.ln, fpos: e.slot.pos });
    const aw = t => Math.pow(Math.max(5, (t.p.a.phy || 40) + (t.p.a.sho || 30) * .4), 2), tot = box.reduce((a, t) => a + aw(t), 0); let pick = m.rng() * tot, tgt0 = null; for (const t of box) { pick -= aw(t); if (pick <= 0) { tgt0 = t; break; } }   // 1.14: aim for the best in the air
    const tgt = box.length ? (tgt0 || box[0]) : null, acc = m.rng() < crossAcc(m, e);   // 1.15.03 (QA-351): the crosser's skill decides whether it finds the target
    let tx = tgt ? tgt.x : PW / 2 + (m.rng() - .5) * 12, ty = gy - dirOf(side) * (6 + m.rng() * 6);
    if (!acc) { tx = clamp(tx + (m.rng() - .5) * 18, 6, PW - 6); ty = gy - dirOf(side) * (2 + m.rng() * 13); }
    b.fl = { type: 'cross', fx: b.x, fy: b.y, tx, ty, t: 0, dur: .9, from: e, tgt: acc ? tgt : null, h: 1, bad: !acc };
  }
  function shoot(m, e, d, pen) {
    const side = e.side, gk = gkOf(m, 1 - side), s = shotSkill(m, e), g = keepSkill(m, gk), T = m.teams[side];
    m.st.shots[side]++; e.st.sh++; e.fk = false;
    const won = m.turn && !pen ? since(m, side) : 99, mP = won < MVT.pounce && m.turn.d > .5 ? mv(m, side, 'pounce') : 0, mQ = won < MVT.quick && m.turn.d < .5 ? mv(m, side, 'quick') * C.MVSHOT.quick : 0,
      mT = !pen && e.thruAt != null && m.t - e.thruAt < MVT.thru ? mv(m, side, 'thru') * C.MVSHOT.thru : 0, mL = !pen && mv(m, 1 - side, 'low') && packed(m, 1 - side);
    let res;
    if (pen) res = m.rng() < .76 ? 'goal' : m.rng() < .6 ? 'save' : 'miss';
    else {
      const [blocker, bd] = laneThreat(m, side, e.x, e.y, PW / 2, goalY(side));
      if (blocker && bd < 1.4 && blocker.slot.pos !== 'GK' && m.rng() < .45) { blocker.st.blk++; res = 'block'; m.ball.blocker = blocker; }
      else { // 1.15.01 (QA-327): accuracy decides on target or not (skill, distance, pressure, Freshness via skill); the keeper decides the save
        const press = nearest(m, 1 - side, e.x, e.y)[1], ang = goalAngle(e), xg = chanceXG(m, e, d, ang);
        const onP = clamp(.42 + (s - 60) / 140 - (d - 14) / 90 - (e.header ? .07 : 0) - (press < 1.5 ? .06 : 0), .12, .78);
        const pg = Math.min(onP * .9, (1 + mP + mQ + mT) * xg * Math.pow(Math.max(10, s) / Math.max(10, g), 2.2) * Math.pow((s + g) / 120, -.45) * (m.prof.shotPower / m.prof.gkReach) ** 1.5);   // the shooter against the keeper decides it
        const r = m.rng(); res = r < pg ? 'goal' : r < onP ? 'save' : 'miss'; }
    }
    // 1.33 (Arena): the score was settled first. A goal that is due goes in from a fair chance; any other goal becomes a save
    if (m.plan) { const q = m.plan[side], n = m.score[side], late = q[n] != null ? m.t - q[n] : -1;
      m.st.xg[side] += pen ? .76 : Math.min(.6, chanceXG(m, e, d, goalAngle(e)));
      if (late >= 0 && (pen || d < 20 || late > HALF * .09 || m.plan.any)) { res = 'goal'; m.ball.blocker = null; } else if (res === 'goal') res = 'save'; }
    if (mP) { tally(m, side, 'pounceS'); if (res === 'goal') tally(m, side, 'pounceG'); } if (mQ) { tally(m, side, 'quickS'); if (res === 'goal') tally(m, side, 'quickG'); } if (mT && res === 'goal') tally(m, side, 'thruG'); if (mL) { tally(m, 1 - side, 'lowS'); if (res === 'goal') tally(m, 1 - side, 'lowG'); }
    e.header = false;
    if (res === 'goal' || res === 'save') { m.st.sot[side]++; e.st.sot++; }
    const gy = goalY(side), dir = dirOf(side), b = m.ball; b.owner = null;
    let tx = PW / 2 + (m.rng() * 2 - 1) * 3.2, ty = gy + dir * (res === 'goal' ? 1 : 0);
    let high = 0;
    if (res === 'miss') { if (m.rng() < .55) { tx = PW / 2 + (m.rng() < .5 ? -1 : 1) * (4.9 + m.rng() * 2.6); } else { tx = PW / 2 + (m.rng() * 2 - 1) * 3.4; high = 1; } ty = gy + dir * 2; }
    if (res === 'save') ty = gy - dir * 1;
    if (res === 'block') { tx = e.x + (m.rng() - .5) * 6; ty = e.y + dir * 2.5; }
    b.fl = { type: 'shot', fx: b.x, fy: b.y, tx, ty, t: 0, dur: res === 'block' ? .2 : Math.max(.3, d / (28 * m.prof.shotPower)), res, from: e, gk, h: high, pen };
    if (m.trace) m.trace.push({ t: m.t, k: 'shot', fx: e.x, fy: e.y, tx, ty, side, res, from: e.p.ln, d: Math.round(d) });
    T.shotAt = m.t;
  }

  // ---------- resolving the ball arriving ----------
  function arrive(m) {
    const f = m.ball.fl, b = m.ball; m.ball.fl = null; b.h = 0;
    if (f.type === 'pass') {
      if (f.res === 'out') return outOfPlay(m, f.tx, f.ty, f.from.side);
      if (!f.tgt || !f.tgt.on || f.tgt.bin) return stoppage(m, 'throw', 1 - f.from.side, 0, b.y, 1);
      if (f.res === 'thru') {   // race for a ball played into space: the runner, a defender or the keeper
        const [o, od] = nearest(m, 1 - f.from.side, f.tx, f.ty), rd = Math.hypot(f.tgt.x - f.tx, f.tgt.y - f.ty);
        // Sweeper keeper: comes out for balls played in behind. Through ball: the runner beats a defender to it more often
        const ts = 1 - f.from.side, sk = mv(m, ts, 'sweep'), sg = sk ? gkOf(m, ts) : null, sd = sg ? Math.hypot(sg.x - f.tx, sg.y - f.ty) : 99, tb = mv(m, f.from.side, 'thru');
        if (sg && sd < 6 + sk * 11 && sd < rd + sk * 9) { tally(m, ts, 'sweepN'); sg.st.sv++; say(m, ts, 'claim', sg); sg.x = f.tx; sg.y = f.ty; b.x = f.tx; b.y = f.ty; own2(m, sg); sg.dec = .6; return; }
        if (o && od < rd && od < 4 && !(tb && o.slot.pos !== 'GK' && m.rng() < tb * .5)) { if (o.slot.pos === 'GK') { o.st.sv++; say(m, o.side, 'claim', o); } else o.st.int++; o.x = f.tx; o.y = f.ty; b.x = f.tx; b.y = f.ty; own2(m, o); o.dec = .5; return; }
        tally(m, f.from.side, 'thruN'); f.tgt.thruAt = m.t; f.from.st.pc++; m.st.cmp[f.from.side]++; m.last[f.from.side] = { e: f.from, t: m.t }; f.tgt.gotFrom = f.from; f.tgt.gotAt = m.t; f.tgt.x = f.tx; f.tgt.y = f.ty; b.x = f.tx; b.y = f.ty; own2(m, f.tgt); f.tgt.dec = .3 + m.rng() * .3; f.tgt.carry = 1; return;
      }
      if (f.res === 'ok') { f.from.st.pc++; m.st.cmp[f.from.side]++; m.last[f.from.side] = { e: f.from, t: m.t }; f.tgt.gotFrom = f.from; f.tgt.gotAt = m.t;
        // 1.15.02 (QA-331): a heavy first touch under pressure gives the ball away; better dribblers less often; more often in the women's game
        const [po, pd] = nearest(m, 1 - f.tgt.side, f.tgt.x, f.tgt.y); if (po && pd < 1.8 && f.tgt.slot.pos !== 'GK' && m.rng() < (1 - mv(m, f.tgt.side, 'keep')) * (late(m) ? 1 - mv(m, f.tgt.side, 'recov') : 1) * (m.prof.touch ?? .02) * (1.6 - eff(m, f.tgt, 'dri') / 100)) { say(m, f.tgt.side, 'loose', f.tgt, { by: po }); b.x = po.x; b.y = po.y; own2(m, po); po.dec = .4; return; } }
      if (f.res === 'int') { f.tgt.st.int++; say(m, f.tgt.side, 'int', f.tgt); }
      if (f.res === 'int') { f.tgt.x = b.x; f.tgt.y = b.y; } else { b.x = f.tgt.x; b.y = f.tgt.y; }
      own2(m, f.tgt); f.tgt.dec = .35 + m.rng() * .6; f.tgt.carry = 0; return;
    }
    if (f.type === 'loose') { b.x = f.tx; b.y = f.ty; const [n] = nearest(m, null, f.tx, f.ty); if (n) { if (Math.hypot(n.x - f.tx, n.y - f.ty) < 6) { n.x = f.tx; n.y = f.ty; } own2(m, n); n.dec = .35 + m.rng() * .3; n.carry = 0; } return; }
    if (f.type === 'cross') {
      const side = f.from.side, gk = gkOf(m, 1 - side);
      if (gk && Math.abs(f.ty - gk.y) < 9 && m.rng() < .25 + eff(m, gk, 'crs') / 250) { gk.st.sv++; own2(m, gk); b.x = gk.x; b.y = gk.y; gk.dec = 1.2; say(m, gk.side, 'claim', gk); return; }
      if (gk && f.bad && Math.abs(f.ty - gk.y) < 7 && m.rng() < .35) { gk.st.sv++; own2(m, gk); b.x = gk.x; b.y = gk.y; gk.dec = 1.2; say(m, gk.side, 'claim', gk); return; }
      const att = f.tgt && f.tgt.on ? f.tgt : nearest(m, side, f.tx, f.ty)[0], [def] = nearest(m, 1 - side, f.tx, f.ty);
      const aw = att ? (eff(m, att, 'phy') * .5 + eff(m, att, 'sho') * .3) * m.prof.aerial : 10, dw = def ? eff(m, def, 'def') * .6 + eff(m, def, 'phy') * .4 : 10;
      if (att && m.rng() < aw * (1 + ((m.teams[side].bonus || {}).set || 0)) / (aw + dw * 2) * (f.bad ? .3 : 1)) { f.from.st.pc++; m.st.cmp[side]++; m.last[side] = { e: f.from, t: m.t }; att.x = f.tx; att.y = f.ty; b.x = att.x; b.y = att.y; att.header = true; return shoot(m, att, Math.hypot(att.x - PW / 2, goalY(side) - att.y)); }
      // 1.15.03 (QA-351): a defender who wins it heads or kicks it clear: out for a corner or throw, or a loose ball to the edge of the box
      // (often a second ball for the attacking midfielders); he only occasionally brings it down and keeps it
      if (def) { def.st.clr++; say(m, def.side, 'clear', def); const r = m.rng(); if (r < (m.T131 ? .42 : .3)) return stoppage(m, 'corner', side, f.tx < PW / 2 ? 0 : PW, goalY(side), 2.2); if (r < (m.T131 ? .58 : .5)) return outOfPlay(m, f.tx < PW / 2 ? -1 : PW + 1, f.ty, 1 - side);
        if (r < .85) { const cy = goalY(side) - dirOf(side) * (19 + m.rng() * 12), cx = clamp(f.tx + (m.rng() - .5) * 20, 8, PW - 8); b.x = f.tx; b.y = f.ty; b.fl = { type: 'loose', fx: f.tx, fy: f.ty, tx: cx, ty: cy, t: 0, dur: .8, h: 1 }; return; }
        own2(m, def); b.x = def.x; b.y = def.y; def.dec = .3; return; }
      return stoppage(m, 'goalkick', 1 - side, PW / 2, side === 0 ? PL - 5.5 : 5.5);
    }
    if (f.type === 'shot') {
      const side = f.from.side, gk = f.gk && f.gk.on ? f.gk : gkOf(m, 1 - side);
      if (f.res === 'goal') { m.score[side]++; f.from.st.g++; const as = m.last[side]; if (as && as.e !== f.from && m.t - as.t < 12 && !f.pen) as.e.st.a++; if (gk) gk.st.conc++;
        say(m, side, 'goal', f.from, { assist: as && as.e !== f.from && m.t - as.t < 12 && !f.pen ? as.e : null, pen: f.pen }); m.last = [null, null]; m.restart = { type: 'kickoff', side: 1 - side }; m.pause = 4; b.owner = null; return; }
      if (f.res === 'save') { if (gk) gk.st.sv++; say(m, side, 'save', f.from, { gk });
        if (gk && m.rng() < .6) { own2(m, gk); b.x = gk.x; b.y = gk.y; gk.dec = 1.3; return; }
        return stoppage(m, 'corner', side, m.rng() < .5 ? 0 : PW, goalY(side), 2.2); }
      if (f.res === 'block') { say(m, side, 'block', f.from, { by: b.blocker }); const r = m.rng(); if (r < .4) return stoppage(m, 'corner', side, f.tx < PW / 2 ? 0 : PW, goalY(side), 2.2);
        const [n] = nearest(m, null, f.tx, f.ty); if (n) { own2(m, n); n.dec = .4; return; } }
      say(m, side, 'miss', f.from, { d: Math.round(Math.hypot(f.fx - PW / 2, goalY(side) - f.fy)) });
      return stoppage(m, 'goalkick', 1 - side, PW / 2, side === 0 ? PL - 5.5 : 5.5, 2.2);
    }
  }

  // ---------- fouls, cards, injuries (Q20g) ----------
  function foul(m, def, att) {
    m.st.fouls[def.side]++; def.st.fl++;
    const T = m.teams[def.side], tired = def.energy < 45 ? .05 : 0, card = m.rng();
    const yP = .1 + (2 - T.ment) * .02 + (2 - def.instr) * .03 + tired;
    if (card < .004) send(m, def, 'red');
    else if (card < yP) { def.yc++; m.st.yc[def.side]++; if (def.yc >= 2) send(m, def, 'red2'); else { def.bin = 5 * HALF / 45; def.st.yc = 1; say(m, def.side, 'yellow', def); } }
    if (m.rng() < .012) hurt(m, att);
    const inBox = Math.abs(att.y - goalY(att.side)) < 16.5 && Math.abs(att.x - PW / 2) < 20;
    if (inBox && m.rng() < .045) { say(m, att.side, 'penalty', att, { by: def }); m.penHold = { until: m.t + 6, side: att.side, taker: null }; return stoppage(m, 'penalty', att.side, PW / 2, att.side === 0 ? PL - 11 : 11, 3); }
    say(m, att.side, 'foul', att, { by: def });
    stoppage(m, 'freekick', att.side, att.x, att.y, 1.8);
  }
  function send(m, e, why) { m.shapeV = (m.shapeV || 0) + 1; e.on = false; e.bin = 0; m.pending = (m.pending || []).filter(s => s.outE !== e);   /* 1.11.01 (QA-202): a sent-off player leaves the sin bin and can't be replaced */ e.st.rc = 1; m.st.rc[e.side]++; e.red = true; say(m, e.side, 'red', e, { why }); if (m.ball.owner === e) m.ball.owner = null;
    m.pause = Math.max(m.pause, 4); m.redAlert = { side: e.side, e };
    if (m.teams[e.side].auto) C.reshape(m, e.side, null); }
  // change shape during a match (also after a red card): put the players still on the pitch into the new formation's slots
  C.reshape = (m, side, form) => { m.shapeV = (m.shapeV || 0) + 1;
    const T = m.teams[side]; form = form || T.form; const F = C.FORMATIONS[form]; T.form = form; T._narrow = undefined;
    const on = m.ents.filter(e => e.side === side && e.on), out = on.filter(e => e.slot.pos !== 'GK'), gk = on.find(e => e.slot.pos === 'GK');
    // with fewer than 10 outfield players, leave the most advanced slots empty
    let slots = F.map((s, i) => ({ s, i })).filter(o => o.s[0] !== 'GK').sort((a, b) => a.s[2] - b.s[2]).slice(0, out.length);
    const used = new Set();
    out.slice().sort((a, b) => FIT_MULT[5] - a.fit - (FIT_MULT[5] - b.fit)).forEach(e => { let best = null, bs = -1e9;
      for (const o of slots) { if (used.has(o.i)) continue; const sc = FIT_MULT[C.fit(e.p, o.s[0])] * 3 - Math.hypot(o.s[1] - e.slot.x, o.s[2] - e.slot.y); if (sc > bs) { bs = sc; best = o; } }
      if (best) { used.add(best.i); e.slot = { pos: best.s[0], x: best.s[1], y: best.s[2] }; e.i = best.i; e.fit = C.fit(e.p, best.s[0]); } });
    if (gk) gk.slot = { pos: 'GK', x: .5, y: 0 };
    say(m, side, 'shape', '', { form });
  };
  function hurt(m, e) { if (!e.on || e.injured || m.plan) return;   /* 1.33: no injuries in the Arena */ if (m.rng() < .7) { e.knock = 1; say(m, e.side, 'knock', e); } else { e.injured = true; e.knock = 1; say(m, e.side, 'injury', e); m.teams[e.side].needSub = e; } }

  // ---------- substitutions (Q20f): made at the next stoppage ----------
  C.queueSub = (m, side, outE, inP, replace) => { const clash = m.pending.filter(s => s.outE === outE || s.inP === inP);
    if (clash.length && !replace) return null; m.pending = m.pending.filter(s => !clash.includes(s)); m.pending.push({ side, outE, inP }); return clash; };   // 1.10 (QA-116): your re-pick replaces
  C.canBringOn = (m, side, p) => { const o = m.offAt[p.id]; if (m.ents.some(e => e.p === p && e.on)) return false; if (o == null) return true; return o.half === 1 && m.half === 2 && !o.back; };
  // 1.10.03 (QA-164): two players on the pitch swap positions at the next stoppage (no substitution used)
  C.queueSwap = (m, side, a, b) => { m.swaps = (m.swaps || []).filter(s => s.a !== a && s.b !== a && s.a !== b && s.b !== b); m.swaps.push({ side, a, b }); };
  function applySwaps(m) { if (!m.swaps || !m.swaps.length) return;
    for (const s of m.swaps.splice(0)) { const { a, b } = s; if (!a.on || !b.on) continue; const sl = a.slot, ix = a.i; a.slot = b.slot; a.i = b.i; b.slot = sl; b.i = ix;
      a.fit = C.fit(a.p, a.slot.pos); b.fit = C.fit(b.p, b.slot.pos); m.shapeV = (m.shapeV || 0) + 1; say(m, s.side, 'swap', a, { b }); } }   // 1.14.01 (QA-299): a swap is a match event, so the pending line clears
  // 1.31 (QA-509): one side's swaps at once, and its subs too when play has stopped at half-time or for a red card
  C.applyNow131 = (m, side, subs) => { const ks = (m.swaps || []).filter(s => s.side !== side), kp = m.pending.filter(s => s.side !== side || !subs); m.swaps = (m.swaps || []).filter(s => s.side === side); m.pending = subs ? m.pending.filter(s => s.side === side) : []; applySubs(m); m.swaps = ks; m.pending = kp; };
  function applySubs(m) { applySwaps(m);
    for (const s of m.pending.splice(0)) {
      const e = s.outE; if (e.red || (!e.on && !e.injured)) continue;
      if (!C.canBringOn(m, s.side, s.inP)) continue;
      m.shapeV = (m.shapeV || 0) + 1; e.on = false; m.offAt[e.p.id] = { half: m.half, back: m.offAt[e.p.id] ? true : false };
      const n = ent(m, s.inP, s.side, [e.slot.pos, e.slot.x, e.slot.y], e.i); n.x = e.side === 0 ? 1 : PW - 1; n.y = e.y; n.instr = e.instr; n.energy = s.inP.energy;
      const back = m.offAt[s.inP.id]; if (back) back.back = true;
      const old = m.ents.find(x => x.p === s.inP); if (old) { n.st = old.st; m.ents.splice(m.ents.indexOf(old), 1); }
      m.ents.push(n); m.used[s.side]++; if (m.teams[s.side].needSub === e) m.teams[s.side].needSub = null;
      say(m, s.side, 'sub', n, { off: e });
    }
  }
  // auto-manage (or the AI coach): injuries, tired legs, cards, chasing a game, promised minutes (Q20h)
  function manage(m) {
    const mn = minute(m);
    m.teams.forEach((T, side) => {
      if (!T.auto) { if (T.needSub && T.needSub.on === false) T.needSub = null; return; }
      const on = active(m, side).concat(m.ents.filter(e => e.side === side && e.on && e.bin)),   /* 1.11.01 (QA-202): only sin-binned players still in the match */ bench = T.bench.filter(p => C.canBringOn(m, side, p) && !p.injured);
      const pick = (e) => { let best = null, bs = -1; for (const p of bench) { if (m.pending.some(s => s.inP === p)) continue; const s = p.rating * FIT_MULT[C.fit(p, e.slot.pos)] + (p.promise === 'rotation' ? 8 : 0); if (s > bs) { bs = s; best = p; } } return best; };
      if (T.needSub && T.needSub.injured) { const p = pick(T.needSub); if (p) C.queueSub(m, side, T.needSub, p); else T.needSub = null; }
      if (mn >= 58 && m.used[side] < (T.maxSubs || 7)) {
        const tired = on.filter(e => e.slot.pos !== 'GK' && !m.pending.some(s => s.outE === e) && (e.energy < 58 || (e.yc && mn >= 65) || (e.knock && mn >= 60))).sort((a, b) => a.energy - b.energy);
        const n = mn >= 80 ? 3 : mn >= 70 ? 2 : 1, done = m.used[side] + m.pending.filter(s => s.side === side).length;
        for (const e of tired.slice(0, Math.max(0, n * 2 - done))) { const p = pick(e); if (p) C.queueSub(m, side, e, p); }
      }
      // 1.28 (SCOPE_1.28 s5): Balanced at three goals up or down; a much stronger opponent attacks from the start; Ultra attack when losing late, Ultra defense to protect a late lead
      if (T.ment0 == null) T.ment0 = T.ment; const O = m.teams[1 - side], diff = m.score[side] - m.score[1 - side], big = !T.mine121 && T.mp && O.mp && T.mp.total - O.mp.total >= 40;
      T.ment = Math.abs(diff) >= 3 ? 2 : big ? 4 : mn >= 70 && diff < 0 ? 4 : mn >= 75 && diff > 0 ? 0 : T.ment0;
    });
  }

  // ---------- one step ----------
  C._homePos = (m, e) => homePos(m, e);   // labs only (tools/regression)
  C.stepMatch = (m) => {
    if (m.done || m.ht) return;
    const dt = DT; m.t += dt; m.st.poss[m.poss] += dt;
    for (const e of m.ents) { if (!e.on) continue; if (e.bin) { e.bin -= dt; if (e.bin <= 0) { e.bin = 0; say(m, e.side, 'back', e); } continue; }
      e.st.mins += 45 / HALF * dt;
      e.energy = Math.max(5, e.energy - dt * (26 / (2 * HALF)) * (1.25 - eff(m, e, e.slot.pos === 'GK' ? 'str' : 'phy') / 220) * (1 + (e.instr - 2) * .12) * (e.fit < 3 ? 1.15 : 1) * (DRAIN[e.slot.pos] || 1) * (1 - ((m.teams[e.side].bonus || {}).drain || 0)));
      if (m.rng() < dt * 2.3e-5 * (e.slot.pos === 'GK' ? .4 : 1) * (YEAR_RISK[e.p.year] || 1) * C.freshRisk(e.energy) * (e.p.reinj > 0 ? 2 : 1) * (e.p.rushed ? 3 : 1) * (1 - m.med[e.side] * .01) * (1 - ((m.teams[e.side].bonus || {}).inj || 0))) hurt(m, e); }
    m.off = [offLine(m, 0), offLine(m, 1)];
    for (const sd of [0, 1]) { let mn = PL; for (const o of m.ents) if (o.on && !o.bin && o.side !== sd && o.slot.pos !== 'GK') { const d = depthOf(sd, o.y); if (d < mn) mn = d; } m.deep[sd] = mn; }
    if (Math.floor(m.t / 2) !== Math.floor((m.t - dt) / 2)) for (const e of m.ents) if (e.on && ['ST', 'LW', 'RW', 'AM'].includes(e.slot.pos)) e.lean = clamp((e.lean || 0) + (m.rng() - .5) * 1.1, -1.5, 2.1);
    const b = m.ball;
    if (m.pause > 0) {
      m.pause -= dt;
      const R = m.T131 ? m.restart : null, tk = R && R.tk && R.tk.on && !R.tk.bin ? R.tk : null;
      if (tk) { R.w = (R.w || 0) + dt; if (m.pause <= 0 && R.w < 14 && Math.hypot(tk.x - clamp(R.x, .5, PW - .5), tk.y - R.y) > .7) { m.pause = dt / 2; m.t -= dt; m.st.poss[m.poss] -= dt; } }
      for (const e of active(m)) { if (e === tk) { moveTo(e, clamp(R.x, .5, PW - .5), R.y, 7.5, dt); continue; } const h = (R && shortFor(m, e)) || homePos(m, e); moveTo(e, h[0], h[1], m.restart && ['corner', 'freekick'].includes(m.restart.type) ? 7 : 4, dt); }
      if (m.pause <= 0 && m.restart) doRestart(m);
    } else {
      if (b.fl) { const f = b.fl; f.t += dt; const k = Math.min(1, f.t / f.dur);
        const tx = f.tgt && f.res === 'ok' ? f.tgt.x : f.tx, ty = f.tgt && f.res === 'ok' ? f.tgt.y : f.ty;
        b.x = f.fx + (tx - f.fx) * k; b.y = f.fy + (ty - f.fy) * k; b.h = f.h ? Math.sin(k * Math.PI) * 3 : 0;
        if (k >= 1) arrive(m); }
      else if (b.owner) {
        const e = b.owner;
        if (!e.on || e.bin) { const [n] = nearest(m, null, b.x, b.y); if (n) own2(m, n); }
        else {
          const dd0 = m.dead && m.dead.k === e;   // T131: the taker stands still and can't be tackled
          if (e.slot.pos !== 'GK' && !dd0) {
            const gy = goalY(e.side), prog = e.side === 0 ? e.y / PL : 1 - e.y / PL, tx = prog > .7 ? PW / 2 + (e.x - PW / 2) * .55 : e.x + (e.slot.x - .5) * 2, dx = tx - e.x, dy = gy - e.y, dd = Math.hypot(dx, dy) || 1;
            const near = nearest(m, 1 - e.side, e.x, e.y)[1], sp = speed(m, e) * (e.carry ? .95 : .7) * (near < 4 ? .55 : 1); e.vx = dx / dd * sp; e.vy = dy / dd * sp; e.x = clamp(e.x + e.vx * dt, 1, PW - 1); e.y = clamp(e.y + e.vy * dt, 1, PL - 1);
          }
          b.x = e.x; b.y = e.y + dirOf(e.side) * .7;
          const [o, od] = nearest(m, 1 - e.side, e.x, e.y);
          if (o && od < 2.5 && e.slot.pos !== 'GK' && !dd0) {
            const de = eff(m, o, 'def'), dr = eff(m, e, 'dri'), ment = m.teams[o.side].ment;
            const deep = Math.abs(goalY(e.side) - e.y) < 32 ? 1.4 : .8;
            // 1.15.01 (QA-326): cover. Dribbling into a crowd is hard; a winger 1 v 1 with an isolated full-back out wide has the edge.
            // A well-drilled defence (the coach's shape) keeps a second man close.
            const cover = active(m, o.side).filter(z => z !== o && z.slot.pos !== 'GK' && Math.hypot(z.x - e.x, z.y - e.y) < 7).length, wideCh = Math.abs(e.x - PW / 2) > 19;
            const cf = (C.DBG || {}).nocover ? 1 : clamp(1 + .22 * cover * (.6 + ((m.teams[o.side].cv || {}).shape ?? .5) * .8) - (wideCh && cover === 0 ? .3 : 0), .65, 1.9);
            if (m.rng() < dt * 2.6 * .72 * (m.prof.tackle ?? 1) * deep * (1 + (2 - ment) * .1) * cf * (late(m) ? 1 + mv(m, o.side, 'relent') * 1.2 : 1)) {   // 1.15.02 (QA-331): fewer tackles overall; the men's game tackles more than the women's
              const r = m.rng(), win = de / (de + dr * 1.1 / Math.min(1.3, cf)) * (1 + mv(m, o.side, 'win')) * (1 - mv(m, e.side, 'keep') * .6);
              if (r < .15 + (o.energy < 45 ? .04 : 0)) foul(m, o, e);
              else if (r < .15 + win * .55) { tally(m, o.side, 'tk'); if (late(m)) tally(m, o.side, 'tkL'); o.st.tk++; say(m, o.side, 'tackle', o, { on: e }); if (m.rng() < .25) outOfPlay(m, e.x < PW / 2 ? -1 : PW + 1, e.y, o.side); else { own2(m, o); o.dec = .3 + m.rng() * .4; o.carry = 0; } }
              else { e.st.drb++; e.x += (e.x < o.x ? -1 : 1) * 1.2; e.dec = Math.min(e.dec, .5); }
            }
          }
          if (b.owner === e) { e.dec -= dt * (od < 4 ? 2 : 1); if (e.dec <= 0) decide(m, e); }
        }
      }
      else { const [n] = nearest(m, null, b.x, b.y); if (n) { own2(m, n); n.dec = .4; } }
      // off the ball: two nearest defenders press and cover, everyone else holds shape
      const defSide = 1 - m.poss; let p1 = null, p2 = null, d1 = 1e9, d2 = 1e9;
      for (const e of active(m, defSide)) { if (e.slot.pos === 'GK') continue; const d = Math.hypot(e.x - b.x, e.y - b.y); if (d < d1) { p2 = p1; d2 = d1; p1 = e; d1 = d; } else if (d < d2) { p2 = e; d2 = d; } }
      for (const e of active(m)) {
        if (e === b.owner || (b.fl && b.fl.tgt === e && b.fl.res !== 'out')) { if (b.fl && b.fl.tgt === e) moveTo(e, b.fl.tx, b.fl.ty, speed(m, e), dt); continue; }
        const sp = speed(m, e);
        if (e === p1 && !b.fl) moveTo(e, b.x, b.y, sp * 1.05 * m.prof.press * (late(m) ? 1 + mv(m, e.side, 'relent') : 1), dt);
        else if (e === p2) { const gy = goalY(m.poss); moveTo(e, (b.x + PW / 2) / 2, b.y + (gy - b.y) * .25, sp * .9, dt); }
        else if (e.slot.pos === 'GK') { const gl = e.side === 0 ? 0 : PL, h = homePos(m, e); moveTo(e, clamp(PW / 2 + (b.x - PW / 2) * .18, PW / 2 - 3.5, PW / 2 + 3.5), h[1], sp, dt); }
        else { const h = homePos(m, e); let k2 = .85;
          if (m.poss === e.side && C.POSGROUP(e.slot.pos) === 'def' && Math.abs(h[1] - e.y) > 6) k2 = 1.1;   // 1.15.03 (QA-350): the back line squeezes up behind an attack
          if (e.spUp) { if (m.poss !== e.side && Math.abs(h[1] - e.y) > 6) k2 = 1.12; else if (Math.abs(h[1] - e.y) < 6 || m.poss === e.side && !(m.sp && m.t < m.sp.until)) e.spUp = 0; }   // 1.15.03 (QA-355): centre-backs who went up for a set piece sprint back when it's cleared
          moveTo(e, h[0], h[1], sp * k2, dt); }
      }
    }
    if (m.half === 1 && m.t >= HALF) { m.half = 2; m.ht = true; m.t = HALF; say(m, -1, 'ht', ''); applySubs(m); manage(m); m.ball.fl = null; kickoff(m, 1); }
    else if (m.half === 2 && m.t >= 2 * HALF) finish(m);
  };
  function finish(m) {
    m.done = true;
    if (m.knockout && m.score[0] === m.score[1] && m.managedPens) { m.needPens = true; say(m, -1, 'ft', ''); return; }   // 1.06 (QA-100): your shootout is played on screen
    if (m.knockout && m.score[0] === m.score[1]) {   // penalty shootout
      const p = [0, 0]; let i = 0; const sk = side => { const xs = active(m, side).filter(e => e.slot.pos !== 'GK').sort((a, b) => shotSkill(m, b) - shotSkill(m, a)); return xs; };
      const A = sk(0), B = sk(1);
      while (i < 5 || (p[0] === p[1] && i < 20)) { for (const s of [0, 1]) { const tk = (s ? B : A)[i % Math.max(1, (s ? B : A).length)], g = gkOf(m, 1 - s); if (m.rng() < clamp(.75 + ((tk ? shotSkill(m, tk) : 40) - keepSkill(m, g)) / 300, .55, .9)) p[s]++; } i++;
        if (i <= 5 && (p[0] > p[1] + (5 - i) || p[1] > p[0] + (5 - i))) break; }
      m.pens = p;
    }
    say(m, -1, 'ft', '');
  }
  C.resumeHT = m => { if (C.resumeHTWrap) C.resumeHTWrap(m); applySubs(m); m.ht = false; };   // 1.10 (QA-116): half-time subs take effect at the restart
  // 1.06 (QA-100): the shootout, one kick at a time. Takers: the outfield players on the pitch, best shooters first (as before)
  C.penTakers = (m, side) => active(m, side).filter(e => e.slot.pos !== 'GK').sort((a, b) => shotSkill(m, b) - shotSkill(m, a));
  C.penShotSkill = (m, e) => shotSkill(m, e);
  C.penKick = (m, side, tk) => { const g = gkOf(m, 1 - side); return m.rng() < clamp(.75 + ((tk ? shotSkill(m, tk) : 40) - keepSkill(m, g)) / 300, .55, .9); };
  C.simToEnd = m => { let n = 0; while (!m.done && n++ < 20000) { C.stepMatch(m); if (m.ht) m.ht = false; } return m; };
  C.simToHT = m => { let n = 0; while (m.half === 1 && !m.done && n++ < 10000) C.stepMatch(m); return m; };

  // ---------- ratings and player of the match (Q20k) ----------
  C.rateMatch = m => {
    const out = [];
    for (const e of m.ents) {
      const s = e.st; if (s.mins < 1) continue;
      const res = Math.sign(m.score[e.side] - m.score[1 - e.side]);
      let r = 6.2 + s.g * 1 + s.a * .6 + s.sot * .15 + s.tk * .12 + s.int * .12 + s.blk * .12 + s.clr * .05 + s.sv * .3 + s.drb * .05 + (s.pa ? (s.pc / s.pa - .75) * 2 : 0) + res * .3 - (s.yc ? .3 : 0) - (s.rc ? 1.5 : 0);
      if (e.slot.pos === 'GK' || ['CB', 'LB', 'RB'].includes(e.slot.pos)) r -= m.score[1 - e.side] * (e.slot.pos === 'GK' ? .3 : .15);
      if (e.slot.pos === 'GK' && m.score[1 - e.side] === 0 && s.mins > 60) r += .5;
      r = 6 + (r - 6) * Math.min(1, s.mins / 45);
      out.push({ e, r: Math.round(clamp(r, 3, 10) * 10) / 10 });
    }
    out.sort((a, b) => b.r - a.r); return out;
  };
})(window.CFC);
