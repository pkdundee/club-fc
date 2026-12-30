// SoccerU 1.26 (SCOPE_1.26): the 1.25 notes (QA-446 to QA-464). Most changes are in the modules they belong to (marked 1.26 or 26);
// here are the rotating campus bubble, Matchday's return to Fixtures, and the What's new message.
(function (C) {
  // ---------- QA-453: one campus bubble. Two queues in the same state show once; in different states they take turns, a second each, by the clock ----------
  C.rot26 = list => { const kinds = new Set(), out = list.filter(p => !kinds.has(p.kind) && kinds.add(p.kind)), ready = out.find(p => p.act === 'pbready');
    return ready ? out.map(p => Object.assign({}, p, { act: ready.act, v: ready.v })) : out; };   // finished research is collected whichever is showing
  const turn = () => { const t = Math.floor(Date.now() / 1000); document.querySelectorAll('.rot26').forEach(g => { g.style.display = t % +g.dataset.n === +g.dataset.i ? '' : 'none'; }); setTimeout(turn, 1000 - Date.now() % 1000 + 8); };
  turn();

  // ---------- QA-463: Matchday always opens on Fixtures; a redraw keeps your place ----------
  let last = null;
  const oR = C.render; C.render = (...a) => { const b0 = document.querySelector('.bd26'), sc = b0 && last === 'season' && C.tab === 'season' ? [b0.dataset.k, b0.scrollTop] : null;
    if (C.tab === 'season' && last !== 'season') C.seasonHome26(); last = C.tab; const r = oR(...a);
    const b = C.tab === 'season' && document.querySelector('.bd26'); if (b) { if (sc && sc[0] === b.dataset.k) b.scrollTop = sc[1]; const cs = b.querySelector('.calstrip'), n = cs && cs.querySelector('.next'); if (n) cs.scrollLeft = Math.max(0, n.offsetLeft - cs.offsetLeft - 78); }
    return r; };

  // the Table link on the Program page still goes straight to the table
  C.ACTS.sttable26 = () => { C.act('tab', 'season'); C.setSeasonView('table'); };

  // one "What's new" message for a save that was already playing
  const news = () => { const c = C.car(), M = C.meta && C.meta(); if (!M) return; if ((M.seenSys || (M.seenSys = [])).includes('126')) return; M.seenSys.push('126'); if (!((c.b && c.b.hq > 1) || (c.season || 1) > 1)) return C.save();
    C.mail('system', '🆕', 'What\u2019s new in 1.26', `<b>Matchday:</b> four tabs, Fixtures, Results, Table and Stats, always opening on your next match. The College Map is now on the Water Tower.<br><b>Team Changes:</b> Cancel puts everything back as it was.<br><b>Knocks:</b> the injury icon marks a player with a knock, who is 12% weaker.<br><b>Speed Up:</b> now beside Finish Now on every building and research in progress.<br><b>Playbook:</b> each path shows the total boost it gives you.<br><b>Events:</b> Building, Calendar and Tournament are at the top.<br><b>School colors:</b> names and numbers on them are always readable.`); C.save(); };
  { const o = C.render; C.render = (...a) => { try { if (C.car()) news(); } catch (e) { console.error(e); } return o(...a); }; }
})(window.CFC);
