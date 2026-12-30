// Club FC: fitness, injuries and the Medical Room (phase-9c, FITNESS-INJURY-DESIGN.md).
// Freshness changes only with matches (no real-time waiting). Injuries last a number of matches.
(function (C) {
  // [key, icon, name, min, max, weight, flags]   flags: c = concussion protocol (no Coins), s = season-ending
  const MINOR = [['ankle', '🦶', 'Ankle sprain', 1, 2, 18], ['ham', '🦵', 'Hamstring strain', 1, 3, 12], ['groin', '🦵', 'Groin strain', 1, 3, 8], ['dead', '🦵', 'Thigh bruise (dead leg)', 1, 1, 8],
    ['quad', '🦵', 'Quad strain', 1, 2, 6], ['calf', '🦵', 'Calf strain', 1, 2, 6], ['knee', '🦵', 'Knee bruise', 1, 1, 5], ['conc', '🧠', 'Concussion', 2, 3, 4, 'c'], ['hip', '🦵', 'Hip flexor strain', 1, 2, 4],
    ['shin', '🦶', 'Shin splints', 1, 2, 3], ['toe', '🦶', 'Foot sprain (turf toe)', 1, 2, 3], ['back', '🔙', 'Back spasm', 1, 1, 3], ['ribs', '🫁', 'Bruised ribs', 1, 2, 2]];
  const MODERATE = [['hankle', '🦶', 'High ankle sprain', 3, 5, 3], ['ham2', '🦵', 'Hamstring strain (moderate)', 4, 6, 3], ['mcl', '🦵', 'Knee ligament (MCL) sprain', 4, 7, 2], ['foot', '🦶', 'Broken toe', 5, 8, 2], ['shoulder', '💪', 'Shoulder dislocation', 3, 6, 1]];
  const SEVERE = [['acl', '🦵', 'Torn knee ligament (ACL)', 99, 99, 1, 's'], ['leg', '🦴', 'Broken leg', 99, 99, 1, 's']];
  C.INJURY_SEV = ['Minor', 'Moderate', 'Season-ending'];
  const pickW = (r, list) => { const t = list.reduce((s, x) => s + x[5], 0); let v = r() * t; for (const x of list) { v -= x[5]; if (v <= 0) return x; } return list[0]; };

  C.medState = (car = C.car()) => { if (!car.med) car.med = { physio: 1, prog: 0, team: 0, adDay: '', flu: 99 }; return car.med; };
  C.medLv = () => C.level('med');
  C.physioEvery = () => C.ECON.treat.every || 3;   // 1.13 (FEEDBACK 264 #6): at most 1 every 3 matches, at every Sports Medicine level (was 3 → 1 by Lv 20)
  C.teamN = () => { const M = C.medState(); if (M.teamN == null) { M.teamN = M.team > 0 ? 0 : 1; M.teamP = 0; } return M.teamN; };   // 1.06 (QA-84)
  C.teamEvery = () => C.ECON.treat.every || 3;   // 1.13 (QA-239): the same cap for team sessions
  // 1.13 (QA-238): a team session costs 10 Coins for each player below 100% Freshness (99% counts): a coin sink
  C.teamTired = () => C.car().squad.filter(p => p.energy < 100).length;
  C.teamCost = () => (C.ECON.treat.teamPer || 10) * C.teamTired();
  C.recMult = () => Math.min(1.5, 1 + C.level('gym') * .015 + C.pbv('rec') + C.staffF('snc') * .3);

  // A player picks up an injury in a match
  C.assignInjury = (p, r) => {
    const roll = r(), list = roll < .015 ? SEVERE : roll < .15 ? MODERATE : MINOR, x = pickW(r, list), sev = list === SEVERE ? 2 : list === MODERATE ? 1 : 0;
    let n = x[3] + Math.floor(r() * (x[4] - x[3] + 1));
    if (C.rehab) n = Math.max(x[3] === 2 && x[6] === 'c' ? 2 : 1, C.rehab(n, r));   // 1.12: Rehab research (every injury, severe too), then Sports Medicine's chance below
    // 1.14 (boosts rule): Sports Medicine's faster-recovery chance is folded into Rehab research (shorter injuries); the building keeps physio and team sessions
    p.inj = n; p.injury = { k: x[0], icon: x[1], name: x[2], sev, tot: n, conc: x[6] === 'c', season: x[6] === 's', physio: false, spec: false };
    if (sev === 2) p.rs = true;   // medical redshirt: they keep this year of eligibility
    p.injHist = (p.injHist || 0) + 1;
  };

  // After every match: Freshness for those who didn't play, injury countdowns, re-injury windows, physio and the flu bug
  C.afterMatchMedical = (m, my, played, r) => {
    const car = C.car(), M = C.medState(), T = m.teams[my], squadIds = new Set(T.xi.concat(T.bench).map(p => p.id)), mult = C.recMult();
    for (const p of car.squad) {
      if (!played.has(p.id)) p.energy = Math.min(100, p.energy + (squadIds.has(p.id) ? 30 : 40) * mult);
      p.energy = Math.min(100, Math.round(p.energy + 10 * mult));
      if (p.rushed) p.rushed = false;
      if (p.reinj > 0) p.reinj--;
      if (p.injury && !p.inj) { p.reinj = 5; p.injury = null; }
    }
    M.prog++; if (M.prog >= C.physioEvery()) { M.prog = 0; M.physio = Math.min(3, M.physio + 1); }
    if (M.teamN == null) { M.teamN = M.team > 0 ? 0 : 1; M.teamP = 0; }   // 1.06 (QA-84): from the 1.05 countdown
    M.teamP = (M.teamP || 0) + 1; if (M.teamP >= C.teamEvery()) { M.teamP = 0; M.teamN = Math.min(3, (M.teamN || 0) + 1); }
    M.flu = (M.flu || 0) + 1;
    // flu bug: only when nobody is injured; rarer with good Sports Medicine and Dorms; at most once every 8 matches
    if (M.flu >= 8 && !car.squad.some(p => p.inj) && r() < Math.max(.01, .04 * (1 - C.medLv() * .02 - C.level('dorms') * .01))) {
      const pool = car.squad.filter(p => !p.ban).sort(() => r() - .5).slice(0, 2 + Math.floor(r() * 3));
      pool.forEach(p => { p.inj = 1; p.injury = { k: 'flu', icon: '🤒', name: 'Flu bug', sev: 0, tot: 1, conc: false, season: false, physio: true, spec: true }; });
      M.flu = 0; return pool.map(p => p.ln);
    }
    return null;
  };

  // ---------- treatments ----------
  const minorOrMod = p => p.injury && p.injury.sev < 2 && !p.injury.conc && p.injury.k !== 'flu';
  C.TREAT = C.ECON.treat;
  C.treat = (pid, kind) => {
    const car = C.car(), p = C.P(pid), M = C.medState(), a = C.acct(); if (!p) return 'gone';
    if (kind === 'physio') { if (!p.inj || !p.injury || p.injury.sev !== 0 || p.injury.conc || p.injury.physio) return 'no'; if (M.physio < 1) return 'none'; M.physio--; p.injury.physio = true; p.inj = Math.max(0, p.inj - 1); }
    else if (kind === 'spec') { if (!minorOrMod(p) || p.injury.spec) return 'no'; if (a.gold < C.TREAT.spec) return 'coins'; a.gold -= C.TREAT.spec; p.injury.spec = true; p.inj = Math.max(0, p.inj - 1); }
    else if (kind === 'rush') return 'no';   // 1.13 (QA-246): Rush back is removed
    else if (kind === 'kit') { car.items = car.items || {}; if (!car.items.kit) return 'nokit'; car.items.kit--; p.energy = Math.min(100, p.energy + 25); }
    if (p.injury && !p.inj) { p.reinj = 5; p.injury = null; }
    C.save(); return true;
  };
  C.teamSession = () => { const car = C.car(), M = C.medState(), a = C.acct();
    if (M.teamN == null) { M.teamN = M.team > 0 ? 0 : 1; M.teamP = 0; }
    if (!C.teamTired()) return 'fresh';
    if (M.teamN > 0) M.teamN--; else { const cost = C.teamCost(); if (a.gold < cost) return 'coins'; a.gold -= cost; }
    car.squad.forEach(p => p.energy = Math.min(100, p.energy + 12)); C.save(); return true; };
  C.buyRecoveryKit = () => { const a = C.acct(), car = C.car(); if (a.gold < C.TREAT.kit) return 'coins'; a.gold -= C.TREAT.kit; car.items = car.items || {}; car.items.kit = (car.items.kit || 0) + 1; C.save(); return true; };

  // the treatment buttons for one injured player: the Medical Room and (1.01, D7.7) the player's own card use the same ones
  // 1.31 (item 55): a clear button, or a line that says it's done
  const canSpec = p => minorOrMod(p) && !p.injury.spec, canPhys = p => { const j = p.injury; return j && j.sev === 0 && !j.conc && j.k !== 'flu' && !j.physio && C.medState().physio > 0; };
  C.injNotes131 = p => { const j = p.injury; return !j ? '' : [j.conc && "Protocol: can't be rushed", j.spec && 'Treated: 1 match sooner', j.physio && 'Physio done: 1 match sooner', canSpec(p) && 'Treatment brings them back 1 match sooner'].filter(Boolean).map(t => `<div class="ij131">${t}</div>`).join(''); };
  C.injBtns131 = p => [canSpec(p) && ['fin', `Treat<br>${C.GEM} ${C.full(C.TREAT.spec)}`, 'treatc', p.id + '|spec'], canPhys(p) && ['grn', 'Physio<br>Free', 'treat', p.id + '|physio']].filter(Boolean);
  C.injButtons = p => p.injury ? `${canPhys(p) ? `<button class="btn sm2 grn131" data-act="treat" data-v="${p.id}|physio">Physio · Free</button>` : ''}${canSpec(p) ? `<button class="btn sm2 gold131" data-act="treatc" data-v="${p.id}|spec">Treat · ${C.GEM} ${C.full(C.TREAT.spec)}</button>` : ''}${C.injNotes131(p)}` : '';
  // ================= Medical Room =================
  C.openMedical = () => C.ui.open('Medical Room', () => {
    const car = C.car(), M = C.medState(), kits = (car.items && car.items.kit) || 0;
    const inj = car.squad.filter(p => p.inj).sort((a, b) => b.inj - a.inj), tired = car.squad.filter(p => !p.inj && p.energy < 60).sort((a, b) => a.energy - b.energy);
    const btn = (on, act, v, label) => `<button class="btn sm2 ${on ? '' : 'off'}" data-act="${act}" data-v="${v}" ${on ? '' : 'disabled'}>${label}</button>`;
    const row = p => { const j = p.injury || { icon: '🩹', name: 'Injury', sev: 0 }, sev = C.INJURY_SEV[j.sev];
      return `<div class="medrow"><div class="pkf">${C.faceOf(p)}</div><div class="pki"><b>${C.esc(p.fn[0] + '. ' + p.ln)} <span class="sevt s${j.sev}">${sev}</span></b><small>${j.icon} ${C.esc(j.name)} · ${j.season ? 'out for the season (medical redshirt)' : 'out ' + p.inj + ' more match' + (p.inj > 1 ? 'es' : '')}</small></div>
        <div class="medbt">${C.injButtons(p)}</div></div>`; };
    return `<div class="medtop"><div><b>${M.physio}</b><small>🩺 Physio sessions</small><em>+1 every ${C.physioEvery()} match${C.physioEvery() > 1 ? 'es' : ''}</em></div>
        <div><b>${kits}</b><small>🧴 Recovery kits</small><em>+25 Freshness</em></div><div><b>${C.teamN()}</b><small>👥 Team sessions</small><em>+1 every ${C.teamEvery()} match${C.teamEvery() > 1 ? 'es' : ''}</em></div></div>
      <div class="jbtns" style="margin-top:8px"><button class="btn sec2" data-act="teamsess">${C.teamN() ? '👥 Run team session · use 1' : `👥 Run team session · ${C.GEM} ${C.full(C.teamCost())}`}<small class="bsub">+12 Freshness for everyone</small></button><button class="btn sec2" data-act="buykitc">🧴 Buy kit · ${C.GEM} ${C.full(C.TREAT.kit)}</button></div>
      <h3 class="jh">Injured <small class="devp">${inj.length}</small></h3>${inj.length ? inj.map(row).join('') : '<p class="note">Nobody injured. 🙌</p>'}
      ${(() => { const xi = C.tac().xi.map(C.P).filter(Boolean), av = l => Math.round(l.reduce((s, p) => s + p.energy, 0) / (l.length || 1)), word = v => v >= 80 ? ['Fresh', 'var(--fit5)'] : v >= 60 ? ['Okay', '#d97706'] : ['Tired', 'var(--fit1)'], a1 = av(xi), a2 = av(car.squad.filter(p => !p.inj)), w1 = word(a1);
        const all = car.squad.filter(p => !p.inj).sort((a, b) => a.energy - b.energy);   // 1.06 (QA-84): Freshness at a glance, and the whole squad, lowest first
        return `<div class="card fresh2"><b><i class="dropi"></i> XI ${a1}% · Squad ${a2}%</b><span style="color:${w1[1]}">${w1[0]}</span></div>
      <h3 class="jh">Freshness <small class="devp">lowest first · under 60% highlighted</small></h3>${all.map(p => `<div class="medrow ${p.energy < 60 ? 'low' : ''}"><div class="pkf">${C.faceOf(p)}</div><div class="pki"><b>${C.esc(p.fn[0] + '. ' + p.ln)}${xi.includes(p) ? ' <em class="wtag xi">XI</em>' : ''}</b><small><i class="dropi"></i> ${Math.round(p.energy)}%</small></div><div class="medbt">${btn(kits > 0 && p.energy < 100, 'treat', p.id + '|kit', '🧴 Kit')}</div></div>`).join('')}`; })()}
      <p class="note">Freshness drops when players play and recovers over time, faster with rest. First-years get injured most; players get sturdier every year. Concussions and season-ending injuries can't be shortened.</p>`;
  });
})(window.CFC);
