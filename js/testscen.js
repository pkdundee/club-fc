// Club FC 1.05.02: Test scenarios (Settings → Testing tools). Ready-made saves so a build's test list can be checked without
// playing up to it. Loading one backs up your own save first (once); "Restore my save" puts it back. See v1-planning/TEST_1.05.01.md.
(function (C) {
  const A = C.ACTS, BK = () => C.SAVE_KEY + '_testbackup', BKT = () => C.SAVE_KEY + '_testbackup_at';
  // 1.33 (QA-565): the game you are playing is kept before every scenario, never only the first time. Up to five of your own games and two test games are kept.
  const KL = () => C.SAVE_KEY + '_kept', kept = () => { let L = []; try { L = JSON.parse(get(KL()) || '[]'); } catch (e) { /* unreadable list */ } return L.filter(x => get(KL() + '_' + x.id)); };
  const raw = (k, v) => { try { localStorage.setItem(k, v); return localStorage.getItem(k) === v; } catch (e) { return false; } };
  const KTXT = o => `${C.esc(o.name)}, Coaches’ Office Lv. ${o.hq}`;
  const nowInfo = () => { const c = C.car() || (C.db.careers || [])[0]; return c && !C.car() ? { name: 'Saved careers', hq: (c.b && c.b.hq) || 1, g: c.gender, sc: '' } : c ? { name: C.college().short, hq: C.level('hq') || 1, g: c.gender, sc: get(C.SAVE_KEY + '_isscen') || '' } : null; };
  function keepNow() { const n = nowInfo(); if (!n) return true; C.save(); const d = get(C.SAVE_KEY) || JSON.stringify(C.db), at = Date.now(), L = kept(), id = at.toString(36);
    const drop = L.filter(x => !!x.sc === !!n.sc).sort((a, b) => b.at - a.at).slice((n.sc ? 2 : 5) - 1);
    let ok = raw(KL() + '_' + id, d); if (!ok) { const T = L.filter(x => x.sc).map(x => [x, get(KL() + '_' + x.id)]); T.forEach(([x]) => set(KL() + '_' + x.id, null)); ok = raw(KL() + '_' + id, d); if (ok) T.forEach(([x]) => drop.push(x)); else T.forEach(([x, t]) => set(KL() + '_' + x.id, t)); } if (!ok) return false;   // no room: older test games make way, and come back if that is not enough
    const M = [Object.assign({ id, at }, n), ...L.filter(x => !drop.includes(x))]; if (!raw(KL(), JSON.stringify(M))) { set(KL() + '_' + id, null); return false; } drop.forEach(x => set(KL() + '_' + x.id, null)); return true; }
  C.keptGames = kept; C.keepNow133 = keepNow;
  const keptHTML = () => { const L = kept(); return `<h3 class="jh">Kept games</h3>${L.length ? L.map(x => `<div class="lrow"><span class="lt"><b>${KTXT(x)}${x.g === 'w' ? ', women' : ', men'}</b><small>${x.sc ? 'Test scenario' : 'Your game'} · ${new Date(x.at).toLocaleString()}</small></span><button class="btn sm2 pri" data-act="tkeepr" data-v="${x.id}">Restore</button></div>`).join('') : '<p class="note">The game you are playing is kept here each time you load a scenario.</p>'}`; };
  A.tkeepr = v => { const x = kept().find(z => z.id === v); if (x) C.confirm('Restore this game?', `<p class="note">${KTXT(x)}, kept ${new Date(x.at).toLocaleString()}.<br>The game you are playing now is kept first.</p>`, 'Restore', 'tkeepok', v); };
  A.tkeepok = v => { const x = kept().find(z => z.id === v), d = x && get(KL() + '_' + v); if (!d) return; set(KL(), JSON.stringify(kept().filter(z => z.id !== v))); if (!keepNow()) { set(KL(), JSON.stringify([x, ...kept()])); return C.toast('There is no room on this device to keep the game you are playing, so nothing was changed'); }
    C.noSave = true; set(C.SAVE_KEY, d); set(KL() + '_' + v, null); set(C.SAVE_KEY + '_isscen', x.sc || null); set(C.SAVE_KEY + '_tscen', null); location.reload(); };
  const LIST = [
    ['ar0', 'Arena · warm-up day (1.33)', 'HQ 15, Monday. Set your Arena team, see the table and the rewards. Use Next day at the top of this page to move on'],
    ['ar2', 'Arena · match day (1.33)', 'HQ 20, Wednesday. Ten challenges, daily chests, and matches played against you since Tuesday'],
    ['ar6', 'Arena · last evening (1.33)', 'HQ 25, Sunday at 9 PM. Use Next event to see the final place, prizes, trophies and the move up or down'],
    ['art', 'Arena · trophy won (1.33)', 'HQ 30 with strong coaches, the Monday after a top three finish. Your trophy in the Arena and beside your name'],
    ['st32', 'Items · crates, kit bags and vouchers (1.32)', 'HQ 25 with unopened packs, Coaching Points, Booster $, Coach XP, Choice Vouchers and speed-ups of every size, 3,000 Coins and few Coaching Points. For Missing Resources, Totals, Finish Now and the boosts on research'],
    ['ur32', 'Ultra recruit · choose 1 of 3 (1.32)', 'HQ 25 with two Ultra recruits to choose, tired players and no Recovery Kits. The banner is on Squad'],
    ['mv30', 'Coaches’ Moves · next match ready (1.30)', 'HQ 25 with five coaches in Staff A, their Moves at Lv 10. Play the match, then read the Coaches section of the report'],
    ['l29', 'Technology Lab · craft ready (1.29)', 'The HQ 15 save with a finished Elite Tactics Tablet to collect on the Technology Lab, Kit parts of every color and the Kit Room at Lv 6, so gear stops at Lv 16'],
    ['x25', 'Coach XP · chests to open (1.28)', 'HQ 25, with Pro, Elite and Ultra Coach XP, VIP items and no Coach XP. For leveling a coach with Missing Resources, the Inventory slider and the Coach packs'],
    ['x20', 'Research · above the Lab (1.28)', 'HQ 20 with the Performance Lab at Lv 14 and team research already past what it allows. Finished research keeps counting; the next step asks for a higher Lab'],
    ['s1', 'S1 Pre-season ready', 'Season 1 Pre-season: every task done except the 5 friendlies. 22 players, a full XI. For the 1.05.01 Tactics checks'],
    ['s2', 'S2 Last match, 1st', 'Season 1, last league matchday, top of the table. Play it for the National Championship'],
    ['s3', 'S3 Last match, 3rd', 'Season 1, last league matchday, 3rd, Coaches\' Office Lv 10 (needed to play the play-off). Play it for the promotion play-off'],
    ['h10', 'HQ 10 · Division IV', 'Every building Lv 10, research and coaches to match, a Division IV squad. Start of the regular season'],
    ['h15', 'HQ 15 · Division III', 'Every building Lv 15, research and coaches to match, a Division III squad. Start of the regular season'],
    ['h20', 'HQ 20 · Division II', 'Every building Lv 20, research and coaches to match, a Division II squad. Start of the regular season'],
    ['h25', 'HQ 25 · Division I', 'Every building Lv 25, research and coaches to match, a Division I squad. Start of the regular season'],
    ['h29', 'HQ 29 · Division I', 'Every building Lv 29, research and coaches to match, Economy research as a free player reaching HQ 29 (1.12 test save). Start of the regular season'],
    ['m15', 'HQ 10 · coach advice and tired starters (1.15)', 'The HQ 10 save in season with a Tactician on staff, a muddled XI (players out of position, so Auto pick and the coach card have something to fix) and two tired starters (55% and 64%), for the kick-off warning'],
    ['m14', 'HQ 10 · training and Team Changes (1.14)', 'The HQ 10 save in season: one plan running, a senior and a low-morale sophomore to see the Training page flags, 3 recovery kits; play a match to try drag to swap and substitute'],
    ['m13', 'HQ 10 · injuries and tasks (1.13)', 'The HQ 10 save with two starters injured (one concussion), a tired squad, and Side tasks ready to claim (two Gym upgrades, two wins): for the Medical Room, the cover and the task bar order'],
    ['h30', 'HQ 30 · Division I, maxed', 'Every building Lv 30 (the top), research nearly complete, a strong Division I squad. Start of the regular season'],
    // 1.11 Foundation (B-5): campus accounts at different stages, each tight (Booster $ for about one Coaches' Office upgrade, no speed-ups)
    // or plenty (a large bank and speed-up items). Building levels are the Phase 4 model's free player at that day (econ5.py, V3.2).
    ['c05t', 'Campus · HQ 5, tight', 'Early campus (HQ 5, Pre-season). Booster $ for about one upgrade, no speed-ups'],
    ['c17t', 'Campus · HQ 17, tight', "The model's free player at day 30 (HQ 17, other buildings 13 to 17). Booster $ for about one upgrade, no speed-ups"],
    ['c17p', 'Campus · HQ 17, plenty', 'The same campus with a large Booster $ and CP bank and building speed-ups'],
    ['c25t', 'Campus · HQ 25, tight', "The model's free player at day 151 (HQ 25, others 21 to 24). Booster $ for about one upgrade, no speed-ups"],
    ['c29p', 'Campus · HQ 29, plenty', "The model's free player at day 365 (HQ 29, others 25 to 29) with the model's bank at that day (about 88 million Booster $)"],
    ['c30p', 'Campus complete · HQ 30, plenty', 'Every building Lv 30 (the college maximum) and a large bank: the post-campus state where Booster $ piles up'],
    // 1.18: the State Tournament. The tournament clock starts at Monday 10:00 this week; Next match day (in Events → Tournament) plays on.
    ['tn15w', 'Tournament · HQ 15 women (DIII)', "The HQ 15 save, women's program, on a tournament Monday: enter, then Next match day through the week"],
    ['tn15m', 'Tournament · HQ 15 men (DIII)', "The HQ 15 save, men's program, on a tournament Monday"],
    ['tn20w', 'Tournament · HQ 20 women (DII)', "The HQ 20 save, women's program, on a tournament Monday"],
    ['tn20m', 'Tournament · HQ 20 men (DII)', "The HQ 20 save, men's program, on a tournament Monday"],
    ['tn25w', 'Tournament · HQ 25 women (DI)', "The HQ 25 save, women's program, on a tournament Monday"],
    ['tn25m', 'Tournament · HQ 25 men (DI)', "The HQ 25 save, men's program, on a tournament Monday"],
    // 1.21: Coaches as Heroes
    ['k05', 'Coaches · HQ 5 staff', 'The HQ 5 save with a staff built like a mid spender at HQ 5 (Chief + Elites), Coach XP, Hexes and 30 tickets'],
    ['k15', 'Coaches · HQ 15 staff', 'The HQ 15 save with a mid-spender staff at HQ 15 (level cap 60), items to upgrade'],
    ['k25', 'Coaches · HQ 25 staff', 'The HQ 25 save with a mid-spender staff at HQ 25 (level cap 100)'],
    ['k30', 'Coaches · HQ 30 staff', 'The HQ 30 save with a high-spender staff at HQ 30 (level cap 150, 5 stars)'],
    ['krec', 'Coaches · ready to hire', 'The HQ 10 save, Ray only, 60 Hiring tickets and 45 of 50 hires done: the next draws complete Coach Grant "Chief"'],
    // 1.22: events on points, Boost Week, the Recruit page
    ['ev22', 'Event · part-way (1.22)', 'The HQ 15 save with the current event at 720 points, Advanced unlocked, some rewards claimed, and tasks ready to claim in both lists'],
    ['ch22', 'Event · finished (1.22)', 'The HQ 25 save with the current event at 2,450 points and both packs: Claim All and the final chest'],
    ['bw22', 'Boost Week (1.22)', 'The HQ 15 save with Boost Week on for the next 7 days, whatever the date, and 1,250 medals: two milestones to claim, then buy anything to earn more'],
    ['rc22', 'Recruit · short squad (1.22)', 'The HQ 5 Pre-season save with 4 players gone: the Recruit page shows how many you need and which positions are short'],
    ['po22', 'Recruit · transfer portal open (1.22)', 'The HQ 10 save with the transfer portal open: players who might leave you, and players to sign'],
    // 1.23: the benchmark (FEEDBACK 516): the same level, squad and buildings; only the day, the coaches and the research differ
    ['f25', 'Spend test · free, HQ 25', 'A free player who keeps up, halfway through HQ 25 (day 141). Target: about 40% of league games won'],
    ['d25', 'Spend test · $200 a month, HQ 25', 'The same HQ 25 program at $200 a month, reached on day 102'],
    ['w25', 'Spend test · $2,000 a month, HQ 25', 'The same HQ 25 program at $2,000 a month, reached on day 67. Target: about 100% of league games won'],
    ['sq23', 'Staff A, B and C filled (1.23)', 'The HQ 25 save with 15 coaches: three full staffs, each with its own Style match'],
    ['vp23', 'VIP on, about to end (1.23)', 'The HQ 15 save at VIP 7 with 10 minutes of VIP left, a building under way and 5,000 Coins: watch VIP end, then buy more'],
    ['pk23', 'Building packs at their limits (1.23)', 'The HQ 15 save with every building pack bought except one Ultra, the packs waiting in the Inventory, and 5,000 Coins'],
    // 1.27: coach gear
    ['g27a', 'Gear · ready to craft (1.27)', 'The HQ 15 save with Kit parts of every color, spare gear in all three rarities and enough Booster $ to craft and upgrade. Grant has two items on'],
    ['g27b', 'Gear · craft in progress (1.27)', 'The same save with an Elite Tactics Tablet part-way through crafting, and a few general speed-ups'],
    ['g27c', 'Gear · full Ultra set (1.27)', 'The HQ 30 save with an Ultra set at Lv 40 on all five Staff A coaches'],
    // 1.31: the end of the season, one save before each step
    ['es1', 'Season end · 2 league games left (1.31)', '3rd in Division IV with the Coaches\u2019 Office high enough to go up. Matchday says what you need'],
    ['es2', 'Season end · Conference Tournament (1.31)', 'The league is over in 3rd place: conference semi-final next, with the matches you could still reach'],
    ['es3', 'Season end · Promotion Playoffs (1.31)', 'Conference champions: the trophy, then the Playoffs'],
    ['es4', 'Season end · National Championship (1.31)', 'Promoted: quarter-final of the National Championship next'],
    ['es5', 'Season end · everything after the last match (1.31)', 'Trophy, awards night, graduation day and the promotion invitation, in order'],
    ['tr31', 'Training · plans lined up (1.31)', 'The HQ 10 save with VIP on: both slots busy and plans waiting behind them'],
    ['s4', 'S4 Mid-season, losing run', 'Matchday 6 of 14, bottom half after a poor start, the Progression Pass open. Play the next league match: the "How to improve" reminder follows']];
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const set = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } };
  C.testBackupAt = () => get(BK()) ? +get(BKT()) || 0 : 0;

  // ---------- building the saves ----------
  let G = null;   // 1.18: a men's or women's program for the tournament saves (otherwise the default)
  function preseasonReady(hqTo = 5) {
    C.wipe(); C.load(); set(C.SAVE_KEY + '_intro', '1'); set('clubfc_v102_intro', '1');
    C.openProgram(); A.pgstart(); C.ui.closeAll();
    const car = C.car(); car.m104 = 1;   // a new career: the 1.04 save upgrade never applies (QA-78)
    const S = C.staffState();
    if (G) { car.gender = G; car.job.gender = G; (S.cands || []).concat(S.list || []).forEach(c => { c.female = G === 'w' ? 1 : 0; if (c.id === 'ray') c.fn = G === 'w' ? 'Rae' : 'Ray'; if (C.redrawCoach) C.redrawCoach(c); }); } if (S.cands && S.cands.length) C.pickFirstCoach(S.cands[0].id);
    C.refreshMarket(true); const gold = C.acct().gold, cash = car.cash; C.acct().gold = 99999; car.cash = 9999999; if (S.market && S.market[0]) C.hire(S.market[0].id); C.acct().gold = gold; car.cash = cash;
    const lv = (k, n) => { car.b[k] = Math.max(car.b[k] || 0, n); };
    ['stadium', 'training', 'med', 'lab', 'recruit', 'media', 'dorms'].forEach(k => lv(k, 1));
    for (let to = 2; to <= hqTo; to++) { C.hqNeeds(to).forEach(([k, n]) => lv(k, n)); lv('hq', to); }
    car.queue = [];
    const m = C.meta(); m.ms.research = Math.max(1, m.ms.research || 0); m.ms.squadview = 1; m.ms.offers = Math.max(1, m.ms.offers || 0); m.ms.lineup = 1;
    const r = C.rng(5150), need = { gk: ['GK'], def: ['CB', 'LB', 'RB'], mid: ['CM', 'DM', 'AM'], fwd: ['ST', 'LW', 'RW'] };
    const add = pos => { const p = C.genPlayer(r, { gender: car.gender, pos, rating: car.job.rating - 2 + Math.floor(r() * 5), year: 1 + Math.floor(r() * 4) }); p.from = 'Test scenario'; car.squad.push(p); };
    Object.keys(C.COVER).forEach(k => { let i = 0; while (C.coverage(car)[k] < C.COVER[k]) add(need[k][i++ % need[k].length]); });
    let i = 0; while (car.squad.length < C.PRE_MIN) add(['CM', 'CB', 'ST', 'RW'][i++ % 4]);
    C.assignNumbers(car.squad); (car.squad || []).forEach(C.ensureAlts); C.autoPick();
    car.cash = Math.max(car.cash, 20000); C.acct().gold = Math.max(C.acct().gold, 500); C.save(); return car;
  }
  // rate(S) sets temporary ratings for the simulation; the season is simulated up to (not including) matchday last(S)
  function inSeason(rate, last, hqTo) {
    const car = preseasonReady(hqTo); C.simFriendlies(); A.startseasonok(); C.ui.closeAll();
    const S = C.sea(), keep = S.teams.map(t => t.rating); C.noSync = true; rate(S); C.simToMatchday(last(S)); C.noSync = false; S.teams.forEach((t, k) => { t.rating = keep[k]; });
    car.squad.forEach(p => { p.energy = 100; p.inj = 0; p.injury = null; p.ban = 0; }); delete car.guide; C.meta().ms.freshTut = 1;   // 1.05.03 (QA-96): removed, not emptied; the first league match rebuilds it
    C.autoPick(); C.save(); return car;
  }
  const third = S => { S.teams.forEach((t, k) => { t.rating = k === 0 ? 58 : 40; }); S.teams.map((t, k) => k).filter(k => k && S.fx.some(f => f.md >= 1 && (f.h === k || f.a === k))).slice(0, 2).forEach(k => S.teams[k].rating = 70); };
  // 1.08.01: higher-level saves. Every building at the Coaches' Office level (capped by its own maximum; locked ones only if unlocked),
  // research in proportion, coaches levelled, the division the level leads to, a squad rated for it, and enough Booster $ and CP for a few upgrades.
  function levelSave(L) {
    const car = preseasonReady(5), t = L >= 25 ? 1 : L >= 20 ? 2 : L >= 15 ? 3 : 4, f = L / 30;
    if (C.dayMid) car.day0 = C.now() - C.dayMid(L) * 864e5;   // 1.23: AI programs follow the career's day, so the save starts on the day a free player is halfway through this level
    car.season = { 10: 3, 15: 5, 20: 7, 25: 9, 29: 10, 30: 11 }[L] || 3;
    Object.keys(C.BUILDINGS).forEach(k => { const d = C.BUILDINGS[k], top = C.topLevel(k); car.b[k] = d.needHQ && d.needHQ > L ? 0 : Math.min(L, top); }); car.b.hq = L; car.queue = [];
    car.pb = {}; { const sh = (C.freeAt ? C.freeAt(C.dayMid(L)).res : f); C.PB.forEach(B => { let n = Math.round(B[3].reduce((x, k) => x + k[3], 0) * sh); B[3].forEach((k, i) => { car.pb[B[0] + '.' + i] = Math.min(k[3], n); n = Math.max(0, n - k[3]); }); }); }   // 1.23: team research at the pace of a free player (it was well ahead, and research now decides matches)
    const S = C.staffState(); C.refreshMarket(true); const g0 = C.acct().gold; C.acct().gold = 99999; car.cash = 9999999; (S.market || []).slice(0, 2).forEach(c => C.hire(c.id)); C.acct().gold = g0;
    const LV = [20, 30, 40, 50, 60]; S.list.forEach(c => { c.level = Math.max(c.level, Math.min(LV[c.rar] || 20, Math.round(L * (0.8 + c.rar * .15)))); }); S.on = S.list.slice(0, C.staffSlots()).map(c => c.id);
    car.tier = t; const base = C.ECON.tierRating[t] + 2 + (L === 30 ? 3 : 0); car.job.rating = base; car.job.coa = C.TIER_COA[t]; car.job.eq = car.job.limit = C.TIER_FUNDED[t]; car.job.pool = car.job.coa * car.job.eq;
    const r = C.rng(L * 7919), POS = ['GK', 'GK', 'CB', 'CB', 'CB', 'LB', 'RB', 'CB', 'DM', 'CM', 'CM', 'AM', 'LM', 'RM', 'CM', 'ST', 'ST', 'LW', 'RW', 'ST', 'CB', 'CM', 'LB', 'AM'];
    // 1.11.01 (QA-205): a squad in line with what this level's recruiting brings (recruits are about program rating - 2 + 0.6 x Recruiting Office level),
    // 24 players, and about 90% of the scholarship pool committed (weighted to the better players)
    const sqBase = base - 2 + Math.round(.6 * L);
    car.squad = POS.map((pos, i) => { const p = C.genPlayer(r, { gender: car.gender, pos, rating: sqBase - 5 + Math.floor(r() * 8) + (i < 11 ? 2 : -1), year: 1 + Math.floor(r() * 5) }); p.from = 'Test scenario'; return p; });
    { const w = car.squad.map(p => Math.max(1, p.rating - sqBase + 8)), tw = w.reduce((a, b) => a + b, 0), pool = car.job.pool * .9;
      car.squad.forEach((p, i) => { p.schol = Math.min(Math.round(car.job.coa * .9 / 500) * 500, Math.round(pool * w[i] / tw / 500) * 500); }); }
    C.assignNumbers(car.squad); car.squad.forEach(C.ensureAlts); car.captains = []; car.devq = []; car.tac = null; C.autoPick();
    const nx = Math.min(L + 1, 30), cost = C.costOf('hq', nx); car.cash = Math.max(50000, (cost.cash || 0) * 3); car.cp = Math.max(500, (cost.cp || 0) * 3);
    car.conf = null; car.sea = null; car.cpp = null; car.cyc = null; car.guide = undefined; C.meta().ms.freshTut = 1; C.ensureSeason(car); C.simFriendlies(); A.startseasonok(); C.ui.closeAll();
    car.squad.forEach(p => { p.energy = 100; });
    // 1.12: the tutorial tasks and the reward tasks for levels already reached are done; later levels' tasks stay open. Economy research as the
    // model's free player (broad research) at this level: HQ 10: 1 level a path, 15: 3, 20: 12, 25: 17, 29: 24, 30: 25
    C.meta().main = C.MAIN.filter(t => !/^(bhq|hq\d+|lab\d+|rot\d+|eco_)/.test(t[0])).map(t => t[0]); C.markReachedTasks && C.markReachedTasks();
    if (C.ECO_PATHS) { const n = ({ 10: 1, 15: 3, 20: 12, 25: 17, 29: 24, 30: 25 })[L] || Math.round(L * .8); C.ECO_PATHS.forEach(p => { car.pb[p.id + '.0'] = Math.min(10, n); car.pb[p.id + '.1'] = Math.max(0, Math.min(10, n - 10)); car.pb[p.id + '.2'] = Math.max(0, n - 20); });
      C.meta().main.push(...C.MAIN.filter(t => /^eco_/.test(t[0]) && t[3](car)).map(t => t[0])); }
    if (C.freeAt && C.testStaff121) freeStaff(L);   // 1.23: the coaches a free player has halfway through this level
    C.meta().seenSys = (C.meta().seenSys || []).concat(['112', '113']); C.save(); return car;
  }
  // 1.11 Foundation (B-5): a campus account from a level save, with the model's building levels and tight or plenty resources
  const MODEL = { 17: { academic: 13, workshop: 9, booster: 13, dorms: 13, gym: 13, hq: 17, kitroom: 13, lab: 17, med: 13, media: 14, nutrition: 13, recruit: 13, skills: 13, stadium: 13, training: 13, transport: 13, video: 15 },
    25: { academic: 21, workshop: 17, booster: 21, dorms: 21, gym: 22, hq: 25, kitroom: 21, lab: 24, med: 21, media: 23, nutrition: 21, recruit: 21, skills: 21, stadium: 21, training: 21, transport: 21, video: 24 },
    29: { academic: 26, workshop: 21, booster: 26, dorms: 26, gym: 26, hq: 29, kitroom: 26, lab: 29, med: 27, media: 26, nutrition: 26, recruit: 28, skills: 26, stadium: 29, training: 26, transport: 26, video: 26 } };
  function resources(car, kind, bank) { const nx = Math.min(C.level('hq') + 1, 30), up = C.costOf('hq', nx).cash || 0, inv = C.meta().inv;
    ['spb1', 'spb5', 'spb15', 'spb60', 'spb180', 'spb480', 'spb1440', 'sp1', 'sp480', 'sp1440'].forEach(k => { if (kind === 'tight') delete inv[k]; });
    if (kind === 'tight') { car.cash = Math.round(up * 1.2 / 100) * 100; car.cp = 300; C.acct().gold = 150; }
    else { car.cash = bank || 50000000; car.cp = 200000; C.acct().gold = 5000; inv.spb60 = (inv.spb60 || 0) + 20; inv.spb480 = (inv.spb480 || 0) + 6; inv.spb180 = (inv.spb180 || 0) + 10; } }
  function campusSave(L, kind, bank) { const car = L <= 5 ? preseasonReady(5) : levelSave(L);
    if (MODEL[L]) Object.keys(MODEL[L]).forEach(k => { if (C.BUILDINGS[k] && !(C.BUILDINGS[k].needHQ > L)) car.b[k] = Math.min(MODEL[L][k], C.topLevel(k)); });
    car.queue = []; resources(car, kind, bank); C.save(); return car; }
  // a spender's program at level L on a day: staff points, research points (0 to 5), Ultras and coach level from the economy model (results/pvp_122.json)
  function matchStaff(L, want, o) { const I = C.meta().inv, keep = Object.assign({}, I); let best = [99, 0];
    for (let t = 0; t <= 25; t++) { C.testStaff121(L, 'mid', Object.assign({ tiers: t }, o)); const d = Math.abs(C.myStaffBoost().raw - want); if (d < best[0]) best = [d, t]; }
    C.testStaff121(L, 'mid', Object.assign({ tiers: best[1] }, o)); Object.keys(I).forEach(k => delete I[k]); Object.assign(I, keep); }
  const freeStaff = L => matchStaff(L, C.freeAt(C.dayMid(L)).pts, { golds: Math.max(1, Math.round(L / 7)), lv: Math.min(C.AFF121[L].lv, 150) });
  function spendSave(L, day, staff, res, golds, lv) { const car = levelSave(L); matchStaff(L, staff / 1.1, { golds, lv });
    ['att', 'def', 'pos', 'set', 'mor', 'con'].forEach(b => { let n = Math.round(25 * res / 5); const B = C.PB.find(x => x[0] === b); B[3].forEach((k, i) => { car.pb[b + '.' + i] = Math.min(k[3], n); n = Math.max(0, n - k[3]); }); });
    car.day0 = C.now() - day * 864e5; C.syncOpp(); C.save(); return car; }
  C.spendSave = spendSave;
  const arSave = (L, k, h, prof) => { const car = levelSave(L); C.testStaff121(L, prof); { let n = Math.round(C.AR.grow(prof ? 200 : 0, C.careerDay())[2] / 2); car.pb = {}; C.PB.forEach(B => B[3].forEach((k, i) => { car.pb[B[0] + '.' + i] = Math.min(k[3], n); n = Math.max(0, n - k[3]); })); }   /* team research at the 1.32 pace, as the Arena's AI teams have it */ C.AR.resetCache(); C.arTest(k, h); C.save(); return car; };
  function gearSave(run) { const car = levelSave(15); C.testStaff121(15); C.openWork27(12); const I = C.meta().inv, A2 = C.addGear27; Object.assign(I, { kitp: 1862, kitp1: 38, kitp2: 126, kitp3: 168, kitp4: 12, sp60: 1, sp5: 6 }); car.cash = 3e6;
    A2('tablet', 1, 15, 'hgrant'); A2('vest', 0, 8, 'hgrant'); A2('drone', 0, 6); A2('tablet', 0, 1); A2('vest', 0, 1); A2('headset', 0, 1); A2('drone', 1, 1); A2('vest', 2, 1);
    if (run) { C.craft27('tablet', 1); const q = C.craftQ27(), t = q.end - q.start; q.start -= t * .45; q.end -= t * .45; } C.save(); return car; }
  // 1.31: your team wins its next n matches from the last league game on
  const postSave = n => { inSeason(third, S => S.R, C.TIER_GATE[4]); const car = C.car(); car.squad.filter(p => p.pos !== 'GK' && p.year < 5).slice(0, 3).forEach(p => { p.year = 5; }); for (let i = 0; i < n; i++) { const f = C.myFixture(); if (!f) break; const h = f.h === 0, X = C.myTeam(h), Y = C.oppTeam(h ? f.a : f.h); X.auto = Y.auto = true; const m = h ? C.createMatch(X, Y, 7 + i, { gender: car.gender }) : C.createMatch(Y, X, 7 + i, { gender: car.gender }); C.simToEnd(m); m.score = h ? [2, 0] : [0, 2]; delete m.pens; if (car.cyc) car.cyc.q = []; C.applyResult(m, f); car.squad.forEach(p => { p.inj = 0; p.injury = null; p.ban = 0; p.energy = Math.max(62, p.energy); }); } C.save(); return car; };
  const BUILD = {
    // 1.33: the Arena's clock in a test save can be on any day (C.arTest, C.arSkip)
    ar0: () => arSave(15, 0, 10), ar2: () => arSave(20, 2, 14), ar6: () => arSave(25, 6, 21), art: () => { const car = arSave(30, 6, 21, 'high'), s = C.AR.S(); s.pt[C.AR.ids(s).indexOf(0)] = Math.max(...s.pt) + 3; C.arSkip('event'); return car; },
    x25: () => { const car = levelSave(25); Object.assign(C.meta().inv, { cxp: 0, xpc1: 60, xpc2: 12, xpc3: 25, vpi1: 2, vpi2: 1, vpi3: 1, vpi4: 1 }); C.save(); return car; },
    x20: () => { const car = levelSave(20); car.b.lab = 14; C.save(); return car; },
    mv30: () => { const car = levelSave(25); C.testStaff121(25); C.save(); return car; },
    l29: () => { const car = gearSave(1); C.craftQ27().end = C.now() - 1000; car.b.kitroom = 6; C.save(); return car; },
    g27a: () => gearSave(0), g27b: () => gearSave(1), g27c: () => { const car = levelSave(30); C.testStaff121(30, 'high'); C.openWork27(500); C.onStaff().forEach(c => C.G27.K.forEach(k => C.addGear27(k, 2, 40, c.id))); C.save(); return car; },
    c05t: () => campusSave(5, 'tight'), c17t: () => campusSave(17, 'tight'), c17p: () => campusSave(17, 'plenty', 25000000), c25t: () => campusSave(25, 'tight'),
    c29p: () => campusSave(29, 'plenty', 88000000), c30p: () => campusSave(30, 'plenty', 92000000),
    m15: () => { const car = levelSave(10); const t = C.tac(), xi = t.xi.map(C.P).filter(Boolean);   // 1.15 test save
      if (xi.length >= 11) { const a = t.xi[2], b = t.xi[9]; t.xi[2] = b; t.xi[9] = a; const c = t.xi[4], d = t.xi[7]; t.xi[4] = d; t.xi[7] = c; xi[1].energy = 55; xi[5].energy = 64; }
      const S = C.staffState ? C.staffState() : null; if (C.onStaff && !C.onStaff().some(x => x.spec === 'tac') && C.hireTestCoach) C.hireTestCoach('tac');
      C.save(); return car; },
    m14: () => { const car = levelSave(10); car.items = car.items || {}; car.items.kit = 3;   // 1.14 test save
      const sq = car.squad.slice().sort((a, b) => b.rating - a.rating); if (sq[3]) sq[3].year = 4; const so = sq.find(p => p.year === 2) || sq[5]; if (so) { so.year = Math.max(2, so.year); so.morale = 45; }
      const y = sq.find(p => p.year === 1); if (y && C.startPlan) { const f = Object.keys(C.attrsOf(y))[0]; C.startPlan(y.id, f); } C.save(); return car; },
    h10: () => levelSave(10), h15: () => levelSave(15), h20: () => levelSave(20), h25: () => levelSave(25), h29: () => levelSave(29), m13: () => { const car = levelSave(10), t = C.tac(), xi = t.xi.map(C.P).filter(Boolean);   // 1.13 test save
      [[xi[2], { k: 'conc', icon: '', name: 'Concussion', sev: 0, tot: 2, conc: true, season: false, physio: false, spec: false }, 2], [xi[6], { k: 'mcl', icon: '', name: 'Knee ligament (MCL) sprain', sev: 1, tot: 4, conc: false, season: false, physio: false, spec: false }, 3]]
        .forEach(([p, j, n]) => { if (p) { const F = C.FORMATIONS[t.form], i = t.xi.indexOf(p.id); j.was = { xi: true, i, pos: F[i][0] }; p.inj = n; p.injury = j; } });
      car.squad.forEach((p, i) => { if (!p.inj) p.energy = 70 + (i * 7) % 29; });
      const S = C.meta().side = { b: {}, c: {}, base: {} }; Object.keys(C.BUILDINGS).forEach(k => S.b[k] = C.level(k)); S.b.gym = C.level('gym') - 2; S.base.win = (C.meta().ms.win || 0) - 2;
      C.save(); return car; }, h30: () => levelSave(30),
    s1: () => preseasonReady(),
    k05: () => { const car = levelSave(10); car.b.hq = 5; C.testStaff121(5); return car; }, k15: () => { const car = levelSave(15); C.testStaff121(15); return car; },
    k25: () => { const car = levelSave(25); C.testStaff121(25); return car; }, k30: () => { const car = levelSave(30); C.testStaff121(30, 'high'); return car; },
    krec: () => { const car = levelSave(10); const S = C.staffState(); S.list = S.list.filter(c => c.rc === 'sullivan'); S.on = S.list.map(c => c.id); const H = C.hero121(); H.draws = 45; H.bar = 45; H.chief = 0; H.mig = { at: C.now(), got: {} }; C.meta().inv.rtk = 60; C.save(); return car; },
    ...Object.fromEntries([15, 20, 25].flatMap(L => ['w', 'm'].map(g => ['tn' + L + g, () => { G = g; try { const car = levelSave(L); C.tnTestWeek(car); C.save(); return car; } finally { G = null; } }]))),
    ev22: () => { const car = levelSave(15); C.testStaff121(15); const x = C.evx(), k = C.EVTASK122[C.curEvent().th.id]; x.pts = 720; x.has1 = true; x.f = [0, 1, 2]; x.p1 = [0]; x.logins = 3; C.evN(k.D[1][0], 1); C.evN('match', 5); C.evN('win', 1); C.save(); return car; },
    ch22: () => { const car = levelSave(25); C.testStaff121(25); const x = C.evx(); x.pts = 2450; x.has1 = x.has2 = true; C.save(); return car; },
    bw22: () => { const car = levelSave(15); C.testStaff121(15); C.meta().bwTest = C.dayNo122() + 7; C.boostState().pts = 1250; C.save(); return car; },
    rc22: () => { const car = campusSave(5, 'tight'); car.cash = 60000; car.squad.splice(8, 4); C.save(); return car; },
    po22: () => { const car = levelSave(10); C.openPortalWindow(); C.save(); return car; },
    sq23: () => { const car = levelSave(25); C.testStaff121(25); C.testThreeStaffs(); C.save(); return car; },
    vp23: () => { const car = levelSave(15); C.acct().gold = 5000; const v = C.vipState(); v.pts = 34200; v.from = C.now(); v.until = C.now() + 6e5; car.cash = 5e7; car.cp = 1e5; const k = Object.keys(C.BUILDINGS).find(x => C.canUpgrade(x)); if (k) C.startUpgrade ? C.startUpgrade(k) : 0; C.save(); return car; },
    pk23: () => { const car = levelSave(15); C.acct().gold = 5000; ['bpk1', 'bpk2', 'bpk3', 'bpk4'].forEach(id => C.buyWeekly(id)); C.save(); return car; },
    f25: () => spendSave(25, 141, 4.68, 2.37, 4, 91), d25: () => spendSave(25, 102, 5.53, 2.21, 5, 90), w25: () => spendSave(25, 67, 6.16, 2.49, 5, 100),
    s2: () => inSeason(S => { S.teams[0].rating = 60; }, S => S.R),
    s3: () => inSeason(third, S => S.R, C.TIER_GATE[4]),   // the play-off is only played with the HQ level for the tier above (otherwise a walkover)
    es1: () => inSeason(third, S => S.R - 1, C.TIER_GATE[4]), es2: () => postSave(1), es3: () => postSave(3), es4: () => postSave(5), es5: () => postSave(8),
    st32: () => { const car = levelSave(25), I = C.meta().inv; Object.assign(I, { crp1: 1, crp2: 4, crp3: 84, crp4: 265, crb2: 6, crb3: 12, crb4: 2, crc2: 3, crc4: 2, xpc1: 9, xpc2: 14, xpc3: 40, sp5: 20, sp60: 12, sp180: 5, sp480: 3, spb60: 6, spr60: 6, spt60: 4 }); ['rpk1', 'rpk4', 'bpk3', 'wk_rec', 'wk_med'].forEach(id => { const w = C.WEEKLY.find(x => x.id === id); if (w) C.packToInv(id, w); }); C.acct().gold = 3000; car.cp = 120; C.vipTime(3); C.save(); return car; },
    ur32: () => { const car = levelSave(25); car.items = Object.assign({}, car.items, { rareRecruit: 2, kit: 0 }); C.meta().inv.kit = 0; car.squad.slice(0, 6).forEach((p, i) => p.energy = 45 + i * 7); C.acct().gold = 300; C.save(); return car; },
    tr31: () => { const car = levelSave(10); C.vipTime(3); car.squad.filter(p => !p.inj && p.year < 4).slice(0, 5).forEach(p => C.startPlan(p.id, Object.keys(C.attrsOf(p))[1])); C.save(); return car; },
    s4: () => inSeason(S => { S.teams[0].rating = 25; }, () => 6)
  };
  const run = id => BUILD[id]();

  // ---------- the screen ----------
  C.openTestScen = () => C.ui.open('Test scenarios', () => {
    const at = C.testBackupAt();
    return `<div class="card" style="background:#fef3c7;color:#92400e;font-weight:800;font-size:13px">Loading a scenario replaces the game on this device. The game you are playing is kept first, every time. Your last five games are kept, and two test games.</div>${C.arTestHTML ? C.arTestHTML() : ''}${keptHTML()}
      ${at ? `<button class="btn full pri" data-act="tscenrestore" style="margin-top:2px">Restore the backup from 1.32</button><p class="note">Backed up ${new Date(at).toLocaleString()}.</p>` : ''}
      <h3 class="jh">Scenarios</h3>
      ${LIST.map(([id, name, sub]) => `<button class="lrow" data-act="tscen" data-v="${id}"><span class="li">🧪</span><span class="lt"><b>${name}</b><small>${sub}</small></span><span class="lr">›</span></button>`).join('')}
      <button class="lrow" data-act="uikit" data-v="0"><span class="li">🎨</span><span class="lt"><b>UI kit</b><small>Every 1.10 component, in three college colour sets</small></span><span class="lr">›</span></button>
      ${variantsHTML()}
      <h3 class="jh">Player faces (1.24)</h3><button class="lrow" data-act="pfaces124"><span class="li">${C.v5faces && C.v5faces() ? '✏️' : '🎨'}</span><span class="lt"><b>${C.v5faces && C.v5faces() ? 'Showing the drawn v5 faces' : 'Showing the painted players'}</b><small>Tap to switch, to compare the two. Only on this device; the save is not changed.</small></span><span class="lr">⇄</span></button><button class="lrow" data-act="pgal124" data-v="m"><span class="li">🧑</span><span class="lt"><b>Painted players gallery</b><small>40 new players made from the parts rules, men or women, at the four ages</small></span><span class="lr">›</span></button>
      <p class="note">The test list for this build is TEST_1.33.md.</p>`;
  });
  // ---------- 1.11 Foundation (B-4): variants ----------
  // Each variant plays on its own save (C.SAVE_BASE + '__' + id). Every variant starts from the same start point: a copy of a save taken once.
  // Switching never copies progress between variants, and the foundation save is never changed by a variant.
  const VKEY = C.SAVE_BASE + '_variant', START = () => C.SAVE_BASE + '__start', STARTAT = () => C.SAVE_BASE + '__start_at', vkey = id => id === 'foundation' ? C.SAVE_BASE : C.SAVE_BASE + '__' + id;
  function variantsHTML() { const V = C.VARIANTS, at = +get(STARTAT()) || 0, cur = C.VARIANT;
    return `<h3 class="jh">Variants</h3><div class="card" style="font-size:13px;font-weight:700">Playing: <b>${C.esc(V[cur].name)}</b>. Each variant has its own save, started from the same start point, so nothing earned in one reaches another. The Foundation save is never changed by a variant.</div>
      <div class="card" style="font-size:13px"><b>Start point:</b> ${at ? new Date(at).toLocaleString() : 'not set: a variant with no save starts from a copy of the save you are playing when you switch'}<br>
        <button class="btn sm2 go" data-act="vstartset" style="margin-top:6px">Use the current save as the start point</button></div>
      ${Object.keys(V).map(id => `<button class="lrow" data-act="vswitch" data-v="${id}" ${id === cur ? 'disabled' : ''}><span class="li">${id === cur ? '▶︎' : '⇄'}</span><span class="lt"><b>${C.esc(V[id].name)}${id === cur ? ' (playing)' : ''}</b><small>${C.esc(V[id].desc)}${id !== 'foundation' ? (get(vkey(id)) ? ' · has a save' : ' · no save yet: starts from the start point') : ''}</small></span><span class="lr">›</span></button>`).join('')}
      ${cur !== 'foundation' ? `<button class="btn full danger" data-act="vreset" style="margin-top:8px">Reset ${C.esc(V[cur].name)} to the start point</button>` : ''}`; }
  A.vstartset = () => C.confirm('Set the start point?', '<p class="note">Every variant that has no save yet starts from a copy of the current save. Variants that already have a save keep it (use Reset to start them again).</p>', 'Set', 'vstartsetok', '');
  A.vstartsetok = () => { C.save(); set(START(), get(C.SAVE_KEY) || JSON.stringify(C.db)); set(STARTAT(), String(Date.now())); C.toast('Start point set'); C.ui.refresh(); };
  const seed = id => { const st = get(START()) || get(C.SAVE_KEY);   // 1.14.01 (QA-308): with no start point set, a new variant starts from the save you're playing
    if (st) { set(vkey(id), st); set(vkey(id) + '_intro', '1'); } else set(vkey(id), null); };
  A.vswitch = id => { if (!C.VARIANTS[id] || id === C.VARIANT) return; C.save();
    if (id !== 'foundation' && !get(vkey(id))) seed(id);
    C.noSave = true; set(VKEY, id === 'foundation' ? null : id); location.reload(); };
  A.vreset = () => C.confirm('Reset this variant?', `<p class="note">${C.esc(C.VARIANTS[C.VARIANT].name)} goes back to the start point. Its progress is lost. Other variants and the Foundation save are not affected.</p>`, 'Reset', 'vresetok', '');
  A.vresetok = () => { const id = C.VARIANT; if (id === 'foundation') return; C.noSave = true; seed(id); location.reload(); };
  A.tscen = v => { const it = LIST.find(x => x[0] === v); if (!it) return;
    C.ui.open('Load scenario', () => `<div class="card"><p style="font-weight:800">${it[1]}</p><p class="note">${it[2]}</p></div>
      <p class="note">${nowInfo() ? `The game you are playing now (<b>${KTXT(nowInfo())}</b>) is kept first. Restore it from this page at any time.` : ''}</p>
      <div class="jbtns" style="grid-template-columns:1fr 1fr"><button class="btn sec2" data-act="back">Cancel</button><button class="btn pri" data-act="tscenok" data-v="${v}">Load</button></div>`, { popup: true }); };
  A.tscenok = v => {
    if (!keepNow()) return C.toast('There is no room on this device to keep your game, so the scenario was not loaded');
    try { run(v); } catch (e) { C.toast('Scenario failed: ' + e.message); return; }
    C.save(); set(C.SAVE_KEY + '_tscen', v); set(C.SAVE_KEY + '_isscen', v); location.reload(); };
  A.tscenrestore = () => { const b = get(BK()); if (!b) return C.toast('No backup to restore'); if (!keepNow()) return C.toast('There is no room on this device to keep the game you are playing, so nothing was changed'); C.noSave = true; set(C.SAVE_KEY + '_isscen', null);
    set(C.SAVE_KEY, b); set(BK(), null); set(BKT(), null); set(C.SAVE_KEY + '_tscen', null); location.reload(); };
  // after the reload: say which scenario is loaded
  C.testScenLoaded = () => { if (C.VARIANT !== 'foundation') setTimeout(() => C.toast('🧪 Variant: ' + C.VARIANTS[C.VARIANT].name), 900);   // 1.11 (B-4)
    const v = get(C.SAVE_KEY + '_tscen'); if (!v) return; set(C.SAVE_KEY + '_tscen', null); const it = LIST.find(x => x[0] === v); if (it) setTimeout(() => C.toast('🧪 Loaded: ' + it[1]), 600); };
})(window.CFC);
