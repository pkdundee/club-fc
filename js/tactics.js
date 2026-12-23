// Club FC: tactics (Phase 5, Q18). Formation, mentality, the XI and bench, instructions, and the player picker.
(function (C) {
  const FITC = ['', '#dc2626', '#f97316', '#eab308', '#84cc16', '#16a34a'], FITS = ['', '!', '!', '~', '✓', '✓'];
  const INSTR = [['⬇⬇', 'Ultra defensive'], ['⬇', 'Defensive'], ['•', 'Balanced'], ['⬆', 'Attacking'], ['⬆⬆', 'Ultra attacking']];
  const MENT_ICON = ['⬇⬇', '⬇', '•', '⬆', '⬆⬆'];   // 1.10 (QA-120): the same arrows as the player instructions
  C.available = p => p && !p.inj && !p.ban;

  // ---------- the saved line-up, always kept valid ----------
  C.tac = () => {
    const car = C.car(); if (!car.tac) car.tac = { form: '4-3-3', ment: 2, xi: [], bench: [], instr: {}, auto: true };
    const t = car.tac, F = C.FORMATIONS[t.form], ok = id => { const p = C.P(id); return C.available(p); };
    t.xi = F.map((_, i) => ok(t.xi[i]) ? t.xi[i] : null);
    t.xi.forEach((id, i) => { if (id && t.xi.indexOf(id) !== i) t.xi[i] = null; });
    const score = (p, pos) => p.rating * [0, .5, .7, .85, .95, 1][C.fit(p, pos)] * (.6 + .4 * p.energy / 100) + (p.promise === 'starter' ? 6 : 0);
    t.empty = t.empty || [];
    F.forEach((s, i) => { if (t.xi[i] || t.empty[i]) return; let best = null, bs = -1; for (const p of car.squad) { if (!C.available(p) || t.xi.includes(p.id)) continue; const v = score(p, s[0]); if (v > bs) { bs = v; best = p; } } t.xi[i] = best ? best.id : null; });
    t.bench = t.bench.filter(id => ok(id) && !t.xi.includes(id));
    const rest = car.squad.filter(p => C.available(p) && !t.xi.includes(p.id) && !t.bench.includes(p.id)).sort((a, b) => b.rating - a.rating + (b.promise === 'rotation' ? 5 : 0) - (a.promise === 'rotation' ? 5 : 0));
    if (!t.bench.some(id => C.P(id).pos === 'GK')) { const gk = rest.find(p => p.pos === 'GK'); if (gk && t.bench.length < 9) { t.bench.unshift(gk.id); rest.splice(rest.indexOf(gk), 1); } }
    while (t.bench.length < 7 && rest.length) t.bench.push(rest.shift().id);
    return t;
  };
  // auto-manage rotation: swap XI players under 50% Freshness for a fresh player who fits (keeps promises where possible)
  C.autoRotate = () => {
    const car = C.car(), t = C.tac(); if (!t.auto) return 0; const F = C.FORMATIONS[t.form]; let n = 0;
    t.xi.forEach((id, i) => { const p = C.P(id); if (!p || p.energy >= 50) return;
      const pos = F[i][0], cand = car.squad.filter(q => C.available(q) && !t.xi.includes(q.id) && q.energy >= Math.max(45, p.energy + 25) && C.fit(q, pos) >= 3 && q.rating >= p.rating - 10)
        .sort((a, b) => (b.rating * [0, .5, .7, .85, .95, 1][C.fit(b, pos)]) - (a.rating * [0, .5, .7, .85, .95, 1][C.fit(a, pos)]))[0];
      if (!cand) return; const bi = t.bench.indexOf(cand.id); if (bi >= 0) t.bench[bi] = p.id; t.xi[i] = cand.id; n++; });
    if (n) C.save(); return n;
  };
  C.autoPick = () => { const t = C.tac(); t.xi = []; t.bench = []; t.empty = []; C.tac(); C.save(); };
  C.roles = () => { const t = C.tac(), out = {}; C.squad().forEach(p => out[p.id] = t.xi.includes(p.id) ? 'xi' : t.bench.includes(p.id) ? 'bench' : 'res'); return out; };
  C.setForm = f => { const t = C.tac(), old = C.FORMATIONS[t.form], F = C.FORMATIONS[f], ids = t.xi.slice(), nx = [];
    // keep players, moving each to the closest slot of the new shape
    F.forEach((s, i) => { let bi = -1, bd = 9; old.forEach((o, j) => { if (!ids[j]) return; const d = Math.hypot(o[1] - s[1], o[2] - s[2]) + (o[0] === s[0] ? -.2 : 0); if (d < bd) { bd = d; bi = j; } }); nx[i] = bi >= 0 ? ids[bi] : null; if (bi >= 0) ids[bi] = null; });
    t.form = f; t.xi = nx; t.empty = []; C.tac(); C.save(); };
  // 1.11.01 (QA-190): the match captain: the club captain if starting, otherwise the starter with the highest Leadership
  C.matchCaptain = () => { const car = C.car(), t = C.tac(), xi = t.xi.filter(Boolean), club = (car.captains || [])[0];
    if (club && xi.includes(club)) return club; const best = xi.map(C.P).filter(Boolean).sort((a, b) => (b.lead || 35) - (a.lead || 35))[0]; return best ? best.id : null; };
  C.myTeam = home => {
    const car = C.car(), t = C.tac(), col = C.college();
    const kc = C.kitColours(col.c1, col.c2);
    return { name: col.short, short: col.short, abbr: col.abbr, c1: kc[0], c2: kc[1], form: t.form, ment: t.ment, xi: t.xi.map(C.P), bench: t.bench.map(C.P), instr: Object.assign({}, t.instr), auto: t.auto, home, me: true, bonus: C.teamBonus(), capId: C.matchCaptain() };
  };

  // ---------- one token: kit circle, a dark gap, then the energy ring coloured by fit (Q18c) ----------
  C.tokenSVG = (p, fit, kit, size = 56, cap) => {
    const r = size / 2 - 3, c = 2 * Math.PI * r, e = Math.max(0, Math.min(1, p.energy / 100));
    return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(148,163,184,.45)" stroke-width="4"/>
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${FITC[fit]}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${c * e} ${c}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
      <circle cx="${size / 2}" cy="${size / 2}" r="${r - 3}" fill="#0b1220"/><circle cx="${size / 2}" cy="${size / 2}" r="${r - 6}" fill="${kit[0]}" stroke="#fff" stroke-opacity=".7" stroke-width="1"/>
      <text x="${size / 2}" y="${size / 2 + 6}" text-anchor="middle" font-family="Graduate,serif" font-size="${size * .3}" fill="${kit[1]}">${p.num}</text>
      ${cap ? `<g transform="translate(${size - 15},2)"><circle cx="6" cy="6" r="7" fill="#facc15" stroke="#0b1220" stroke-width="1.5"/><text x="6" y="10" text-anchor="middle" font-size="9" font-weight="900" fill="#0b1220">C</text></g>` : ''}</svg>`;
  };
  const kitOf = p => { const col = C.college(); return p.pos === 'GK' ? ['#facc15', '#111827'] : C.kitColours(col.c1, col.c2); };

  // ================= shared bits for the board, list and picker =================
  const PILL = ['#cbd5e1', '#f87171', '#fb923c', '#fcd34d', '#bef264', '#4ade80'];   // fit colours, lighter than the grass
  const ALLPOS = ['GK', 'CB', 'LB', 'RB', 'DM', 'CM', 'LM', 'RM', 'AM', 'LW', 'RW', 'ST'];
  // position labels with left/right for duplicates: LCM CM RCM, LCB RCB, LS RS
  C.slotLabels = form => { const F = C.FORMATIONS[form]; return F.map(s => { const same = F.filter(x => x[0] === s[0]); if (s[0] === 'GK' || same.length < 2 || (same.length === 3 && Math.abs(s[1] - .5) < .06)) return s[0]; return (s[1] < .5 ? 'L' : 'R') + (s[0] === 'ST' ? 'S' : s[0]); }); };
  // how good a player is in a given position (their attributes for that role, a little less if unfamiliar)
  C.posRating = (p, pos) => { if ((pos === 'GK') !== (p.pos === 'GK')) return Math.round(p.rating * .35);
    const key = C.KEY[pos], all = Object.keys(C.attrsOf(p)), km = key.reduce((s, k) => s + (p.a[k] || 0), 0) / key.length, am = all.reduce((s, k) => s + p.a[k], 0) / all.length;
    return Math.round((.6 * km + .4 * am) * [0, .72, .84, .93, .98, 1][C.fit(p, pos)]); };   // 1.06 (QA-71): the match engine's fit factors, so the number is what plays
  // 1.06 (QA-71): the 3 best ratings, shown in fit order (Natural first), ties by rating, so colors step down left to right
  C.topPositions = p => p.pos === 'GK' ? [['GK', C.posRating(p, 'GK')]] : ALLPOS.filter(x => x !== 'GK').map(x => [x, C.posRating(p, x)]).sort((a, b) => b[1] - a[1]).slice(0, 3).sort((a, b) => C.fit(p, b[0]) - C.fit(p, a[0]) || b[1] - a[1]);
  C.PILL = PILL;
  const ring = (f, sz = 14) => { const r = sz / 2 - 2, c = 2 * Math.PI * r, col = f >= 70 ? '#4ade80' : f >= 50 ? '#facc15' : f >= 30 ? '#fb923c' : '#f87171';
    return `<svg width="${sz}" height="${sz}" viewBox="0 0 ${sz} ${sz}"><circle cx="${sz / 2}" cy="${sz / 2}" r="${r}" fill="none" stroke="rgba(148,163,184,.35)" stroke-width="2.4"/><circle cx="${sz / 2}" cy="${sz / 2}" r="${r}" fill="none" stroke="${col}" stroke-width="2.4" stroke-dasharray="${c * Math.max(0, Math.min(1, f / 100))} ${c}" transform="rotate(-90 ${sz / 2} ${sz / 2})"/></svg>`; };
  const fcol = f => f >= 70 ? '#4ade80' : f >= 50 ? '#facc15' : f >= 30 ? '#fb923c' : '#f87171';
  C.condRing = ring; C.condCol = fcol; C.FITPILL = PILL;
  // status icons: captain, injured, suspended, one yellow from a ban
  C.badges = p => { const car = C.car(), b = [];
    if (car.captains.includes(p.id)) b.push('<i class="bdg cap" title="Captain">C</i>');
    if (p.inj) b.push(`<i class="bdg inj" title="Injured: out ${p.inj > 50 ? 'for the season' : p.inj + ' more'}">🩹</i>`);
    b.push(C.cardBadges(p));
    return b.join(''); };
  // 1.11.01 (QA-188, 201): card status with the approved v3.3 Yellow card / Red card icons: a red card = suspended for the next match;
  // a yellow card with a 4 = four yellows this season, the next one is a one-match ban
  C.cardBadges = p => { const K = C.kStatus || {};
    if (p.ban) return `<i class="bdg kcard" title="Suspended for the next match">${K['Red card'] || ''}</i>`;
    if (p.ss && p.ss.yc % 5 === 4) return `<i class="bdg kcard" title="4 yellow cards: the next one is a one-match ban">${K['Yellow card'] || ''}<b>4</b></i>`;
    return ''; };

  // ================= tactics: board or list =================
  let tview = 'board';
  C.setTacView = v => { tview = v; C.ui.refresh(); };
  // 1.06 (QA-83): Tactics fits one screen: no default-setup line (it's in the Handbook), formations on one scrolling row,
  // mentality buttons carry their word, a small Board/List switch, a shorter pitch and a one-line key
  C.tacRing = (f, sz) => ring(f, sz);
  // 1.10.03 (QA-166): one Freshness badge: the ring empties as the player tires, the number inside
  C.frBadge = (f, sz = 24) => { const v = Math.max(0, Math.min(100, Math.round(f))), r = sz / 2 - 2, c = 2 * Math.PI * r, col = v >= 70 ? '#22c55e' : v >= 50 ? '#eab308' : v >= 30 ? '#f97316' : '#ef4444';
    return `<svg class="frb" viewBox="0 0 ${sz} ${sz}" width="${sz}" height="${sz}"><circle cx="${sz / 2}" cy="${sz / 2}" r="${r}" fill="#0f172a" stroke="rgba(255,255,255,.25)" stroke-width="3"/><circle cx="${sz / 2}" cy="${sz / 2}" r="${r}" fill="none" stroke="${col}" stroke-width="3" stroke-linecap="round" stroke-dasharray="${c * v / 100} ${c}" transform="rotate(-90 ${sz / 2} ${sz / 2})"/><text x="50%" y="50%" dy=".36em" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="${v >= 100 ? sz * .36 : sz * .44}" fill="#fff">${v}</text></svg>`; };
  C.openTactics = (fromMatch) => C.ui.open('Tactics', () => `<div class="tac2"><div class="fit25">${boardHTML(fromMatch)}</div>`);
  const MENT_SHORT = ['Ultra def', 'Defend', 'Balanced', 'Attack', 'Ultra att'];
  function boardHTML(fromMatch) {
    const car = C.car(), t = C.tac(), F = C.FORMATIONS[t.form], L = C.slotLabels(t.form);
    const tokens = F.map((s, i) => { const p = C.P(t.xi[i]), left = s[1] * 100, top = 87 - s[2] * 80;   /* 1.11 (QA-175): the GK row higher so its chips fit */   // 1.10.01 (QA-153)
      if (!p) return `<div class="tk" style="left:${left}%;top:${top}%" data-act="pick" data-v="${i}"><button class="tkf empty" data-act="pick" data-v="${i}">+</button><button class="tkn" style="background:${PILL[0]}" data-act="pick" data-v="${i}"><span>Empty</span><i>▾</i></button><div class="tkm"><span class="tp">${L[i]}</span></div></div>`;
      const fit = C.fit(p, s[0]), ins = t.instr[p.id] ?? 2;
      return `<div class="tk" style="left:${left}%;top:${top}%" data-act="pick" data-v="${i}"><div class="tkb">${C.badges(p)}${ins !== 2 ? `<i class="bdg ins">${INSTR[ins][0]}</i>` : ''}</div>
        <button class="tkf frr" style="--fr:${Math.round(p.energy)}" data-act="pick" data-v="${i}">${C.faceOf(p)}</button>
        <button class="tkn" style="background:${PILL[fit]}" data-act="pick" data-v="${i}"><span>${C.esc(C.sn(p))}</span><i>▾</i></button>
        <div class="tkm"><span class="tp">${L[i]}</span><span class="tr">${C.posRating(p, s[0])}</span></div></div>`; }).join('');
    const row = (p, chip, chipCol, rating, slot) => `<button class="lrw" data-act="${slot != null ? 'pick' : 'player'}" data-v="${slot != null ? slot : p.id}">
        <span class="lchip" style="background:${chipCol}">${chip}</span><span class="lnm">${C.esc(p.fn[0] + '. ' + p.ln)}${C.badges(p)}</span><b class="lrt">${rating}</b>
        <span class="ltop">${C.topPositions(p).filter(([x]) => slot == null || !F[slot] || x !== F[slot][0]).map(([x, v]) => `<i style="background:${PILL[C.fit(p, x)]}">${x}${v}</i>`).join('')}</span><span class="lfr" style="color:${fcol(p.energy)}">${ring(p.energy)} ${Math.round(p.energy)}%</span></button>`;
    const list = F.map((s, i) => { const p = C.P(t.xi[i]); return p ? row(p, L[i], PILL[C.fit(p, s[0])], C.posRating(p, s[0]), i) : `<button class="lrw" data-act="pick" data-v="${i}"><span class="lchip" style="background:${PILL[0]}">${L[i]}</span><span class="lnm">Empty: tap to pick</span></button>`; }).join('')
      + t.bench.map((id, i) => row(C.P(id), 'SUB', '#64748b', C.P(id).rating, 'b' + i)).join('')
      + car.squad.filter(p => !t.xi.includes(p.id) && !t.bench.includes(p.id)).sort((a, b) => b.rating - a.rating).map(p => row(p, 'RES', '#334155', p.rating, null)).join('');
    const bench = t.bench.map((id, i) => { const p = C.P(id); return `<button class="btok" data-act="pick" data-v="b${i}"><span class="bf">${C.faceOf(p)}</span><b>${C.esc(C.sn(p))}</b><small>${ring(p.energy, 12)} ${p.pos} · ${p.rating}</small>${C.badges(p) ? `<em>${C.badges(p)}</em>` : ''}</button>`; }).join('') + (t.bench.length < 9 ? `<button class="btok add" data-act="pick" data-v="b${t.bench.length}"><span>+</span><small>Add</small></button>` : '');
    // 1.25 (QA-443, option A): Formation and Style are menus, so the field, the subs and the buttons share one screen; the rest is below
    return `<div class="slimadv">${C.advice('tac')}</div>
      <div class="tview2 tm25">${C.tacMenus25(t.form, t.ment, 'form', 'ment')}<span class="tsw"><button class="${tview === 'board' ? 'on' : ''}" data-act="tacview" data-v="board">Board</button><button class="${tview === 'list' ? 'on' : ''}" data-act="tacview" data-v="list">List</button></span></div>
      ${tview === 'board' ? `<div class="board tall"><div class="bpitch"><i class="half"></i><i class="circ"></i><i class="box1"></i><i class="box2"></i></div>${tokens}</div><h3 class="jh">Subs <small class="devp">${t.bench.length}/9</small></h3><div class="bench">${bench}</div>` : `<div class="tlist">${list}</div>`}
      <div class="jbtns"><button class="btn go" data-act="autopick">✨ Auto pick</button><button class="btn ${t.auto ? 'go' : 'sec2'}" data-act="automan">${t.auto ? '✔ Auto-manage' : 'Auto-manage: off'}</button></div></div>
      ${tview === 'board' ? `<div class="more25"><div class="ringkey rk1"><span><i style="background:${PILL[5]}"></i>Natural</span><span><i style="background:${PILL[4]}"></i>Accomplished</span><span><i style="background:${PILL[3]}"></i>Competent</span><span><i style="background:${PILL[2]}"></i>Awkward</span><span><i style="background:${PILL[1]}"></i>Out</span><span>${ring(70)} Fresh</span></div>
        ${(cap => `<button class="caprow" data-act="capopen"><span class="cap">C</span><span>Captain: <b>${cap ? C.esc(C.sn(cap)) : 'none'}</b>${cap ? ` · Leadership ${cap.lead}` : ''}</span><i>▾</i></button>${(() => { const club = C.P((car.captains || [])[0]), mc = C.P(C.matchCaptain()); return club && mc && mc.id !== club.id ? `<p class="note capnote">${C.esc(C.sn(club))} isn't in the XI: <b>${C.esc(C.sn(mc))}</b> captains today (Leadership ${mc.lead || 35}).</p>` : !club && mc ? `<p class="note capnote">No club captain chosen: <b>${C.esc(C.sn(mc))}</b> captains today (highest Leadership in the XI).</p>` : ''; })()}`)(C.P((car.captains || [])[0]))}   <!-- 1.11.01 (QA-190) --><p class="note" style="margin:6px 0 0;text-align:center"><b>Drag</b> a player onto a team-mate to swap places, or a sub onto a starter to swap them in. Tap for the player.</p></div>` : ''}
      ${fromMatch ? '<button class="btn full pri" data-act="back">Done</button>' : ''}`;
  }

  // 1.06 (QA-69): choose the captain from the XI, ranked by Leadership
  C.openCaptainPick = () => C.ui.open('Captain', () => { const car = C.car(), t = C.tac(), F = C.FORMATIONS[t.form], cur = (car.captains || [])[0];
    const xi = t.xi.map((id, i) => [C.P(id), F[i][0]]).filter(([p]) => p).sort((a, b) => b[0].lead - a[0].lead);
    return `<p class="note" style="margin-top:0">The captain lifts the players around them (the 3 nearest positions in the formation) by up to 3.5%, more with higher Leadership.</p>
      ${xi.map(([p, pos]) => `<button class="arow ${p.id === cur ? 'on' : ''}" data-act="capset" data-v="${p.id}"><span class="lchip" style="background:#334155">${pos}</span><span class="anm">${C.esc(p.fn[0] + '. ' + p.ln)}${p.id === cur ? ' <span class="cap">C</span>' : ''}</span><span class="wcol"></span><b class="art">${p.lead}</b><span class="afr">Leadership</span></button>`).join('')}`; }, { popup: true });
  C.ACTS.capopen = () => C.openCaptainPick();
  C.ACTS.capset = id => { C.setCaptain(id); C.ui.back(); C.ui.refresh(); C.toast('🅲 Captain chosen'); };
  // ================= alternatives panel (ranked for the slot being filled) =================
  let pkXI = false, pkSubs = true, pkAlt = false;
  C.openPicker = slot => { pkAlt = false; C.ui.open('Choose player', () => pickerHTML(slot)); };
  C.ACTS.pkalt = v => { pkAlt = v === '1'; C.ui.refresh(); };   // 1.10 (QA-123): Swap for… shows the alternatives
  C.pickerToggle = k => { if (k === 'xi') pkXI = !pkXI; else pkSubs = !pkSubs; C.ui.refresh(); };
  C.pickerFilter = () => {};
  function pickerHTML(slot) {
    const car = C.car(), t = C.tac(), isB = String(slot)[0] === 'b', i = isB ? +String(slot).slice(1) : +slot;
    const pos = isB ? null : C.FORMATIONS[t.form][i][0], label = isB ? 'SUB' : C.slotLabels(t.form)[i], cur = C.P(isB ? t.bench[i] : t.xi[i]);
    const rate = p => pos ? C.posRating(p, pos) : p.rating, colOf = p => pos ? PILL[C.fit(p, pos)] : '#64748b';
    const line = (p, act) => { const un = !C.available(p);
      return `<button class="arow ${un ? 'lock' : ''} ${isB ? 'nob' : ''}" ${act === false ? 'data-act="back"' : ''} ${act ? `data-act="${un ? 'toast' : 'setpick'}" data-v="${un ? (p.inj ? 'Injured: out ' + (p.inj > 50 ? 'for the season' : p.inj + ' more match' + (p.inj > 1 ? 'es' : '')) : 'Suspended for the next match') : slot + '|' + p.id}"` : ''}>
        ${isB ? '' : `<span class="lchip" style="background:${colOf(p)}">${label}</span>`}<span class="anm">${C.esc(p.fn[0] + '. ' + p.ln)}${C.badges(p)}</span><span class="wcol">${t.xi.includes(p.id) ? '<em class="wtag xi">XI</em>' : t.bench.includes(p.id) ? '<em class="wtag" title="Bench">SUB</em>' : '<em class="wtag res" title="Reserve">RES</em>'}</span><b class="art">${rate(p)}</b><span class="afr" style="color:${fcol(p.energy)}">${ring(p.energy)} ${Math.round(p.energy)}%</span></button>`; };
    const inXI = id => t.xi.includes(id), onB = id => t.bench.includes(id);
    const cands = car.squad.filter(p => p !== cur && (pkXI || !inXI(p.id)) && (pkSubs || !onB(p.id)))
      .sort((a, b) => (C.available(b) - C.available(a)) || (rate(b) * (.6 + .4 * b.energy / 100)) - (rate(a) * (.6 + .4 * a.energy / 100)));
    const ins = cur && !isB ? t.instr[cur.id] ?? 2 : null;
    // 1.10 (QA-123): the player comes first: who they are, how they are, their instruction; the alternatives are one tap away
    // 1.10.01 (QA-139): ONE popup: the player on top, the alternatives under it (scrolling), Back to Player at the bottom. No Remove: you swap, never remove
    return `<div class="altp pfocus pk1">${cur ? C.playerFocusHTML(cur, { pos, label, fitCol: colOf(cur), rate: rate(cur) }) : `<div class="arow"><span class="lchip" style="background:${PILL[0]}">${label}</span><span class="anm">Empty: pick a player</span></div>`}
      ${ins != null ? `<label class="fld">Instruction</label><div class="instr pfi">${INSTR.map((x, k) => `<button class="${ins === k ? 'on' : ''}" data-act="instr" data-v="${cur.id}|${k}"><span>${x[0]}</span>${MENT_SHORT[k]}</button>`).join('')}</div><p class="note pfin">${C.INSTR_TXT[ins]}</p>${(car.captains || [])[0] === cur.id ? '' : `<button class="btn sm2 sec2 mkcap25" data-act="capset" data-v="${cur.id}"><span class="cap">C</span> Make captain · Leadership ${cur.lead}</button>`}` : ''}
      <div class="ahd2"><small class="ahd">${isB ? 'Best alternatives for the bench' : 'Best alternatives'}</small><button class="chk ${pkXI ? 'on' : ''}" data-act="pktog" data-v="xi">Show XI</button><button class="chk ${pkSubs ? 'on' : ''}" data-act="pktog" data-v="subs">Show bench</button></div>
      <div class="alist pkscroll">${cands.map(p => line(p, true)).join('') || '<p class="note">Nobody else available.</p>'}</div></div>`;
    return `<div class="altp">${cur && pkAlt ? '<button class="btn sm2 sec2" data-act="pkalt" data-v="0" style="margin-bottom:8px">‹ Back to the player</button>' : ''}<small class="ahd">Currently selected</small>${cur ? line(cur, false) : `<div class="arow"><span class="lchip" style="background:${PILL[0]}">${label}</span><span class="anm">Empty</span></div>`}
      ${ins != null ? `<div class="instr" style="margin-top:8px">${INSTR.map((x, k) => `<button class="${ins === k ? 'on' : ''}" data-act="instr" data-v="${cur.id}|${k}"><span>${x[0]}</span>${x[1]}</button>`).join('')}</div>` : ''}
      <div class="ahd2"><small class="ahd">${isB ? 'Best alternatives for the bench' : 'Best alternatives'}</small><button class="chk ${pkXI ? 'on' : ''}" data-act="pktog" data-v="xi">Show XI</button><button class="chk ${pkSubs ? 'on' : ''}" data-act="pktog" data-v="subs">Show bench</button></div>
      <div class="alist">${cands.map(p => line(p, true)).join('') || '<p class="note">Nobody else available.</p>'}</div>
      ${cur ? `<button class="btn full altrm" data-act="unpick" data-v="${slot}">Remove player from line-up</button>` : ''}</div>`;
  }
  C.setPick = (slot, pid) => {
    const t = C.tac(), isB = String(slot)[0] === 'b', i = isB ? +String(slot).slice(1) : +slot, arr = isB ? t.bench : t.xi, cur = arr[i];
    const xi = t.xi.indexOf(pid), bi = t.bench.indexOf(pid); t.empty = t.empty || [];
    if (xi >= 0) { t.xi[xi] = cur || null; if (!cur) t.empty[xi] = true; } else if (bi >= 0) { if (cur) t.bench[bi] = cur; else t.bench.splice(bi, 1); }
    arr[i] = pid; if (isB) t.bench = t.bench.filter(Boolean); else t.empty[i] = false;
    C.save();
  };
  C.unpick = slot => { const t = C.tac(), isB = String(slot)[0] === 'b', i = isB ? +String(slot).slice(1) : +slot; t.empty = t.empty || []; if (isB) t.bench.splice(i, 1); else { t.xi[i] = null; t.empty[i] = true; } C.save(); };
})(window.CFC);
