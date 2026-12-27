// CLUB FC 1.25 (SCOPE_1.25): the 1.24 notes (QA-425 to QA-445) and the coach page art. Most changes are in the modules they belong to (marked 1.25 or 25);
// here are the red card gap, the formation and style menus, and the What's new message.
(function (C) {
  // ---------- QA-440: the empty positions in a team's formation, and moving a team-mate into one ----------
  C.gaps25 = (m, side) => { const F = C.FORMATIONS[m.teams[side].form] || [], used = new Set(m.ents.filter(e => e.side === side && e.on).map(e => e.i)); return F.map((s, i) => i).filter(i => !used.has(i)); };
  C.fillGap25 = (m, side, a, i) => { const F = C.FORMATIONS[m.teams[side].form] || [], s = F[i]; if (!a || !a.on || a.side !== side || a.slot.pos === 'GK' || !s || !C.gaps25(m, side).includes(i)) return false;
    a.slot = { pos: s[0], x: s[1], y: s[2] }; a.i = i; a.fit = C.fit(a.p, s[0]); m.shapeV = (m.shapeV || 0) + 1; return true; };

  // ---------- QA-443 (option A): Formation and Style as two menus, on Tactics and in Team Changes ----------
  const SHORT = ['Ultra def', 'Defend', 'Balanced', 'Attack', 'Ultra att'], ARW = ['⇊', '↓', '•', '↑', '⇈'];
  const esc = C.esc;
  C.tacMenus25 = (form, ment, fa, ma) => `<button class="dd25" data-act="tacmenu25" data-v="${fa}|${esc(form)}" aria-label="Formation"><b>${esc(form)}</b><i>▾</i></button><button class="dd25" data-act="tacmenu25" data-v="${ma}|${ment}" aria-label="Style of play"><b>${SHORT[ment]}</b><i>▾</i></button>`;
  C.ACTS.tacmenu25 = v => { const [act, cur] = v.split('|'), isF = /form/.test(act);
    const mini = f => `<svg viewBox="0 0 60 44" width="60" height="44">${C.FORMATIONS[f].map(s => `<circle cx="${(5 + s[1] * 50).toFixed(1)}" cy="${(39 - s[2] * 34).toFixed(1)}" r="2.7"/>`).join('')}</svg>`;
    C.ui.open(isF ? 'Formation' : 'Style of play', () => isF ? `${act === 'form' ? C.formHead131() : ''}<div class="fm25">${Object.keys(C.FORMATIONS).map(f => `<button class="${f === cur ? 'on' : ''}" data-act="tacset25" data-v="${act}|${f}">${mini(f)}<b>${f}</b>${C.formTag131(f, act)}</button>`).join('')}</div>`
      : `<div class="st25">${C.MENTALITY.map((n, i) => `<button class="${i === +cur ? 'on' : ''}" data-act="tacset25" data-v="${act}|${i}"><i>${ARW[i]}</i><b>${esc(n)}</b><span class="pc28">${C.mentTxt28(i)}</span></button>`).join('')}</div>`, { popup: true }); };
  C.ACTS.tacset25 = v => { const [act, x] = v.split('|'); C.ui.back(); C.act(act, x); };

  // one "What's new" message for a save that was already playing
  const news = () => { const c = C.car(), M = C.meta && C.meta(); if (!M) return; if ((M.seenSys || (M.seenSys = [])).includes('125')) return; M.seenSys.push('125'); if (!((c.b && c.b.hq > 1) || (c.season || 1) > 1)) return C.save();
    C.mail('system', '🆕', 'What\u2019s new in 1.25', `<b>Campus:</b> Events, Inbox and the building and Playbook queues are back in their places.<br><b>Red cards:</b> tap or drag a team-mate into the gap, in Team Changes or straight from the Red card popup.<br><b>Tactics:</b> formation and style are now menus, so the field, the subs and Auto pick fit on one screen.<br><b>Players:</b> portraits show neck and shoulders, and player and recruit pages have a new header.<br><b>Hire Coaches:</b> your tickets show on the results, with Hire ×1 and ×10.<br><b>Coaches:</b> each coach\u2019s page shows their own training kit.`); C.save(); };
  { const o = C.render; C.render = (...a) => { try { if (C.car()) news(); } catch (e) { console.error(e); } return o(...a); }; }
})(window.CFC);
