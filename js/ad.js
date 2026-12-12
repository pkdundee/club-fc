// Club FC: the athletic director's office (Q8, Q21a) and the Coach's First Week event (Q13).
(function (C) {
  const AD = { name: 'Linda Whitfield', title: 'Athletic Director' };
  const GOAL = { 3: 'Top 4 and reach the conference final', 2: 'Finish in the top half', 1: 'Stay out of the bottom 2' };
  C.AD = AD;
  C.goalText = () => { const car = C.car(); return car ? GOAL[car.job.stars] || '' : ''; };   // 1.07 (QA-103)
  // 1.06 (QA-89): the Director's Office, easy to find: a gold card with today's confidence and the season goal
  C.adOfficeCard = () => { const car = C.car(); if (!car) return ''; const face = ['😟', '🙁', '😐', '🙂', '😀'][Math.min(4, Math.floor((car.adConf ?? 50) / 20))];
    return `<button class="adcard" data-act="ad"><span class="adc1">🏛</span><span class="adc2"><b>Director's Office</b><small>${face} Goal: ${C.esc(GOAL[car.job.stars] || '')}</small></span><em>›</em></button>`; };
  // the athletic director's portrait, shown beside the Mail button when she has something for you (FEEDBACK 75)
  C.adFace = () => { const col = C.college(); return window.faceV4 ? `<svg viewBox="24 12 72 72" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">${window.faceV4({ skin: '#e8b796', hair: '#5a3b24', eyes: '#3b6e9e', style: 'bob', female: 1, role: 'coach', age: 52, k1: col.c1, k2: col.c2 })}</svg>` : '🏛'; };
  // 1.01 (FEEDBACK 131): the campus avatar only for unread mail in Director or News & updates
  C.adWaiting = () => { const car = C.car(); if (!car) return 0; return (C.meta().inbox || []).filter(x => x.f === 'director' && !x.read).length; };   // 1.06 (QA-61): only the Director's own messages
  // 1.01 (FEEDBACK 131, 133): the Director's notes also arrive as Director mail (a note already seen in the Office arrives as read)
  C.syncADMail = car => { if (!car || !car.squad) return; car.seen = car.seen || {}; const M = C.meta();
    C.adMessages(car).forEach(x => { if (car.seen['adm_' + x.id]) return; C.mail('director', x.icon, x.title, x.body); const m = M.inbox[0]; m.ad = x.id; if (car.seen['ad_' + x.id]) m.read = true; car.seen['adm_' + x.id] = 1; }); };

  // ---------- AD office ----------
  C.adMessages = car => {
    const st = C.STORIES[car.job.story], col = C.college(car), m = [];
    m.push({ id: 'welcome' + car.college, icon: '✍️', title: 'Welcome to ' + col.short, body: `Coach, glad to have you. You know the situation: <b>${C.esc(st.title.toLowerCase())}</b>. This season I'd like you to <b>${GOAL[car.job.stars].toLowerCase()}</b>. Longer term: ${C.esc(st.ambition.toLowerCase())}.` });
    m.push({ id: 'campus', icon: '🏗', title: 'About the campus', body: "The facilities budget is yours to spend. Start with the Coaches' Office: nothing else can be higher than it." });
    if (car.b.hq >= 3) m.push({ id: 'hq3', icon: '👏', title: 'Good progress', body: "The Coaches' Office is coming along. Boosters noticed. Keep building." });
    if (car.rec && car.rec.signed) m.push({ id: 'signed1', icon: '✍️', title: 'First signing', body: 'Saw the paperwork for your first recruit. Keep the scholarship budget honest: whatever you promise comes off the pool every year they stay.' });
    if (car.rec && car.rec.last) m.push({ id: 'portal' + car.rec.last.at, icon: '🚪', title: 'Transfer window', body: car.rec.last.left.length ? `We lost ${car.rec.last.left.length} player${car.rec.last.left.length > 1 ? 's' : ''} in the window. That happens at our level; make sure the replacements are ready.` : 'Nobody left in the transfer window. Good work keeping the locker room together.' });
    const S = car.sea; if (S && S.end) m.push({ id: 'season' + S.n, icon: S.end.met ? '🏆' : '📋', title: `Season ${S.n} review`, body: S.end.met ? `${S.end.champ ? 'Champions! ' : ''}You finished ${C.ord(S.end.pos)} and hit the goal I set. The boosters are happy.` : `${C.ord(S.end.pos)} isn't what we agreed. I expect better next season.` });
    else if (S && S.md > 7 && S.phase === 'reg') { const pos = C.myPos(), need = C.gateNeed ? C.gateNeed() : 0, hq = car.b.hq || 0, BN = C.BUILDINGS.hq.name;   // 1.11.01 (QA-197): the review includes the promotion check
      const lines = [`${pos <= 4 ? `${C.ord(pos)} at the halfway mark. Keep it going.` : `${C.ord(pos)} at the halfway mark. We need a better second half.`}`, `<b>This season's goal:</b> ${GOAL[car.job.stars].toLowerCase()}.`];
      if (need) lines.push(hq >= need ? `<b>Promotion:</b> the campus is ready. ${BN} Lv ${hq} meets the Lv ${need} we need to go up, so it's down to results.` : `<b>Promotion:</b> a top-2 finish only takes us up if the ${BN} is at <b>Lv ${need}</b>. It's Lv ${hq}, so <b>${need - hq} more level${need - hq > 1 ? 's' : ''}</b> are needed before the season ends. The Progression Pass on Home shows the next step.`);
      else lines.push('<b>Promotion:</b> we are in the top division. Finish as high as you can for the National Championship.');
      m.push({ id: 'mid' + S.n, icon: '📋', title: 'Mid-season review', body: lines.join('<br><br>') }); }
    m.push({ id: 'review', icon: '📋', title: 'Reviews', body: 'I review every coach at mid-season and at the end of the season. Those reviews start once the season kicks off.' });
    return m;
  };
  C.adUnread = () => { const car = C.car(); return C.adMessages(car).filter(x => !car.seen['ad_' + x.id]).length; };
  C.openAD = () => {
    const car = C.car(); C.adMessages(car).forEach(x => car.seen['ad_' + x.id] = 1); (C.meta().inbox || []).forEach(m => { if (m.ad) m.read = true; }); C.save();
    C.ui.open("Director's Office", () => {
      const st = C.STORIES[car.job.story];
      return `<div class="adhead"><div class="adface">🏛</div><div><b>${AD.name}</b><small>${AD.title} · ${C.esc(C.college(car).short)}</small></div></div>
        <div class="kgrid"><div class="k"><small>Season goal</small><b>${GOAL[car.job.stars]}</b></div><div class="k"><small>Long-term ambition</small><b>${C.esc(st.ambition)}</b></div></div>
        <div class="card conf"><small>Director confidence</small><div class="cmeter">${['😟', '🙁', '😐', '🙂', '😀'].map((e, i) => `<span class="${i === Math.min(4, Math.floor((car.adConf ?? 50) / 20)) ? 'on' : ''}">${e}</span>`).join('')}</div><p class="note" style="margin-top:4px">${(car.adConf ?? 50) < 25 ? '🔥 You are on the hot seat.' : 'Moves with results: wins, the table and the season goal.'}</p></div>
        <h3 class="jh">Your career</h3>${C.careerCardHTML()}
        ${C.adMessages(car).map(x => `<div class="admsg"><span>${x.icon}</span><div><b>${x.title}</b><p>${x.body}</p></div></div>`).join('')}`;
    });
  };

  // ---------- Coach's First Week (7 real days) ----------
  // Each task: [id, text, check(car) -> bool]. Counters live in car.fw.n.
  const n = (car, k) => (car.fw.n[k] || 0);
  const DAYS = [
    { title: 'Day 1 · Settle in', reward: { gold: 50, cash: 3000, spb1: 10 }, tasks: [['hq2', "Upgrade the Coaches' Office to Lv 2", c => c.b.hq >= 2], ['col1', 'Collect Booster $ once', c => n(c, 'collect_cash') >= 1]] },
    { title: 'Day 2 · Strength', reward: { gold: 50, cp: 30, spb1: 5 }, tasks: [['gym', 'Upgrade the Gym to Lv 2', c => c.b.gym >= 2], ['spd', 'Use a speed-up', c => n(c, 'speed') >= 1]] },
    { title: 'Day 3 · Learn the game', reward: { gold: 60, cash: 4000 }, tasks: [['ask', 'Search a question in Help', c => !!c.seen.ask], ['hb', "Read 'Scholarships' in the Handbook", c => !!c.seen.hb_schol]] },
    { title: 'Day 4 · Headquarters', reward: { gold: 60, cp: 40 }, tasks: [['hq3', "Coaches' Office Lv 3", c => c.b.hq >= 3], ['std2', 'Stadium Lv 2', c => c.b.stadium >= 2]] },
    { title: 'Day 5 · Sports science', reward: { gold: 70, cash: 6000 }, tasks: [['film2', 'Performance Lab Lv 2', c => c.b.lab >= 2], ['cp3', 'Collect Coaching Points 3 times', c => n(c, 'collect_cp') >= 3]] },
    { title: 'Day 6 · Busy campus', reward: { gold: 80, cp: 60 }, tasks: [['tr2', 'Training Ground Lv 2', c => c.b.training >= 2], ['up6', 'Start 6 upgrades in total', c => n(c, 'upgrade') >= 6]] },
    { title: 'Day 7 · Big week', reward: { gold: 200, cash: 15000, item: 'rareRecruit' }, tasks: [['hq4', "Coaches' Office Lv 4", c => c.b.hq >= 4], ['bst', 'Upgrade the Clubhouse to Lv 3', c => c.b.booster >= 3]] }
  ];
  // 1.03.01 (QA-33): Go takes you to each open task
  const FWGO = { hq2: ['dgo', 'hq'], col1: ['bgo', 'booster'], gym: ['dgo', 'gym'], spd: ['rqueue', ''], ask: ['help', ''], hb: ['help', 'schol'], hq3: ['dgo', 'hq'], std2: ['dgo', 'stadium'],
    film2: ['dgo', 'lab'], cp3: ['bgo', 'hq'], tr2: ['dgo', 'training'], up6: ['drawer', ''], hq4: ['dgo', 'hq'], bst: ['dgo', 'booster'] };
  C.ACTS.fwgo = id => { const g = FWGO[id]; if (!g) return; C.ui.closeAll(); if (id === 'ask') return C.openAsk(); C.act(g[0] === 'rqueue' ? 'rqueue' : g[0], g[1]); };
  C.fwInit = car => { if (!car.fw) car.fw = { start: Date.now(), n: {}, claimed: [] }; };
  C.fwEvent = k => { const car = C.car(); if (!car) return; C.fwInit(car); car.fw.n[k] = (car.fw.n[k] || 0) + 1; C.save(); };
  const dayIndex = car => { const s = new Date(car.fw.start); s.setHours(0, 0, 0, 0); const t = new Date(); t.setHours(0, 0, 0, 0); return Math.floor((t - s) / 864e5); };
  C.fwUnlocked = car => Math.min(6, car.fw.claimed.length); // 1.03 (FEEDBACK 165, 192): the next day opens when the one before is claimed
  C.fwDone = (car, d) => DAYS[d].tasks.every(t => t[2](car));
  C.fwClaimable = () => { const car = C.car(); if (!car) return 0; C.fwInit(car); let k = 0; for (let d = 0; d <= C.fwUnlocked(car); d++) if (!car.fw.claimed.includes(d) && C.fwDone(car, d)) k++; return k; };
  C.fwActive = () => { const car = C.car(); if (!car) return false; C.fwInit(car); return car.fw.claimed.length < 7; };
  const rw = r => [r.gold ? `<i class="coin"></i> ${r.gold}` : '', r.cash ? `💵 ${C.full(r.cash)}` : '', r.cp ? `<i class="cpi"></i> ${r.cp}` : '', r.item ? '🎁 Rare recruit' : '', r.spb1 ? `🔨 ${r.spb1}× 1m building speed-up` : ''].filter(Boolean).join(' · ');
  C.openFirstWeek = () => C.ui.open("Coach's First Week", () => {
    const car = C.car(); C.fwInit(car); const open = C.fwUnlocked(car);
    return `<div class="raytake" style="margin-top:0"><span>📅</span><p><b>Your first week</b>Seven chapters, one after another: claim a day's reward to open the next.</p></div>
      <div class="fwstrip">${DAYS.map((d, i) => `<i class="${car.fw.claimed.includes(i) ? 'done' : i <= open ? 'open' : ''}">${i + 1}</i>`).join('')}</div>
      ${DAYS.map((d, i) => { const locked = i > open, done = C.fwDone(car, i), got = car.fw.claimed.includes(i);
        return `<div class="fwday ${locked ? 'locked' : ''}"><div class="fwh"><b>${d.title}</b><small>${locked ? '🔒 Opens when you claim Day ' + i : rw(d.reward)}</small></div>
          ${locked ? '' : d.tasks.map(t => `<div class="fwt ${t[2](car) ? 'ok' : ''}"><span>${t[2](car) ? '✔' : '○'}</span>${t[1]}${!t[2](car) && FWGO[t[0]] ? `<button class="btn sm2 pri" style="margin-left:auto" data-act="fwgo" data-v="${t[0]}">Go</button>` : ''}</div>`).join('') + (got ? '<div class="fwclaimed">✔ Claimed</div>' : `<button class="btn full ${done ? 'pri' : 'sec2'}" data-act="fwclaim" data-v="${i}" ${done ? '' : 'disabled'}>${done ? 'Claim ' + rw(d.reward) : 'Finish both tasks to claim'}</button>`)}</div>`; }).join('')}`;
  });
  // 1.05: the Career Progression Pass replaces the First Week; days completed but not claimed are mailed
  C.fwMailUnclaimed = car => { if (!car.fw) return; const got = {}; for (let d = 0; d < 7; d++) if (!car.fw.claimed.includes(d) && DAYS[d].tasks.every(t => t[2](car))) { car.fw.claimed.push(d); const r = DAYS[d].reward;
      for (const k in r) { const kk = k === 'item' ? 'rare' : k, v = k === 'item' ? 1 : r[k]; got[kk] = (got[kk] || 0) + v; } }
    if (Object.keys(got).length) C.mail('director', '📅', "Coach's First Week: your rewards", "The Career Progression Pass replaces the First Week. Here are the rewards for the days you had finished.", got); };
  C.fwClaim = d => { const car = C.car(), r = DAYS[d].reward; if (car.fw.claimed.includes(d) || d > C.fwUnlocked(car) || !C.fwDone(car, d)) return false;
    car.fw.claimed.push(d); if (r.gold) C.acct().gold += r.gold; if (r.cash) car.cash += r.cash; if (r.cp) car.cp += r.cp; if (r.item) { car.items = car.items || {}; car.items[r.item] = (car.items[r.item] || 0) + 1; } if (r.spb1) { const inv = C.meta().inv; inv.spb1 = (inv.spb1 || 0) + r.spb1; }   // 1.12: Building speed-ups
    C.save(); return rw(r); };
})(window.CFC);
