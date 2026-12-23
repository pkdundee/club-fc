// Club FC: base building (Phase 1). Upgrade rules, the build queue, speed-ups and production.
(function (C) {
  const E = C.ECON, FREE_FINISH = E.finish.freeSecs; // 9t's universal 2 minutes; 1.03 replaces C.isFreeFinish with the earned window (speedup.js)

  C.level = k => C.car().b[k];
  // Locked buildings (9p, FEEDBACK 65): every building starts at Lv 1, but some stay locked until the Coaches' Office reaches their level.
  // A locked building shows Lv 1 and gives nothing until then; C.eff is the level its effects use.
  C.locked = (k, car = C.car()) => !!(C.BUILDINGS[k].needHQ && car.b.hq < C.BUILDINGS[k].needHQ);
  C.eff = k => C.locked(k) ? 0 : (C.level(k) || 0);
  C.inQueue = k => C.car().queue.find(q => q.key === k) || (C.car().done || []).find(q => q.key === k);   // 1.13: finished builds wait in car.done, off the builders

  // Slots: free, VIP (Coach's Club), one-off purchase, earned at Coaches' Office Lv 10
  C.slotOpen = id => id === 'free' || !!C.acct()[id];   // 1.03: bq1-bq3 come from Builder Packs I-III
  C.openSlots = () => C.SLOTS.filter(s => C.slotOpen(s.id)).length;
  C.allBuilds = (car = C.car()) => [...(car.queue || []), ...(car.done || [])];   // 1.13: running + finished (waiting for the tap)
  C.freeSlot = () => C.car().queue.length < C.openSlots();

  // Highest level a building can reach right now
  C.topLevel = k => C.BUILDINGS[k].max || 30;   // the building's absolute maximum; special buildings can set a lower one (1, 5, 10)
  C.maxLevel = k => k === 'hq' ? C.tierCap() : Math.min(C.level('hq'), C.tierCap());

  // Coaches' Office prerequisites (round 4, item 15): from Lv 3, the Performance Lab plus one rotating building at the level below
  const HQ_SECOND = ['training', 'med', 'recruit', 'stadium', 'dorms', 'gym', 'media'];
  C.hqNeeds = to => to < 3 ? [] : [['lab', to - 1], [HQ_SECOND[to % HQ_SECOND.length], to - 1]];
  // Requirement rows for the upgrade card: [icon, text, ok, kind]   kind: 'b' = a building (Go), 'cash' (Obtain)
  C.requirements = k => {
    const car = C.car(), lv = C.level(k), to = lv + 1, def = C.BUILDINGS[k], cost = C.costOf(k, to), rows = [];
    if (k !== 'hq') rows.push(['🏛', `Lv.${to} ${C.BUILDINGS.hq.name}`, C.level('hq') >= to, 'hq']);
    else C.hqNeeds(to).forEach(([b, l]) => rows.push([C.BUILDINGS[b].icon, `Lv.${l} ${C.BUILDINGS[b].name}`, C.level(b) >= l, b]));
    if (C.locked(k)) rows.push(['🔒', `Unlocks at ${C.BUILDINGS.hq.name} Lv ${def.needHQ}`, C.level('hq') >= def.needHQ]);
    if (cost.cash) rows.push(['💵', `${C.full(car.cash)} / ${C.full(cost.cash)}`, car.cash >= cost.cash, 'cash']);
    if (cost.cp) rows.push(['<i class="cpi"></i>', `${C.short(car.cp)} / ${cost.cp} Coaching Points`, car.cp >= cost.cp]);
    return rows;
  };
  C.canUpgradeIgnoringSlot = k => !C.inQueue(k) && C.level(k) < C.topLevel(k) && C.requirements(k).every(r => r[2]);   // 1.03.01 (QA-30)
  C.canUpgrade = k => !C.inQueue(k) && C.level(k) < C.topLevel(k) && C.requirements(k).every(r => r[2]) && (C.level(k) === 0 || C.freeSlot());   // a first build doesn't need a builder
  // "Ready" arrow on the map: affordable and allowed, ignoring whether a slot is free
  C.readyArrow = k => !C.inQueue(k) && !C.locked(k) && C.level(k) > 0 && C.canAfford(k) && C.level(k) < C.topLevel(k) && C.requirements(k).every(r => r[2]);

  C.canAfford = k => C.car().cash >= C.costOf(k, C.level(k) + 1).cash;
  // ready for its free first build: unlocked, still a blank plot, and the Coaches' Office already stands (it goes first)
  C.buildable = k => C.level(k) === 0 && !C.locked(k) && !C.inQueue(k) && (k === 'hq' || C.level('hq') >= 1);
  // 1.11 Foundation (B-1): Staff Help, from the Dorms. Returns the seconds it takes off a job of `secs` (never all of it).
  C.staffHelpCount = () => { const S = C.ECON.staffHelp; return S && S.on ? Math.max(0, Math.min(S.max, S.base + Math.floor(C.level('dorms') * S.perDorms))) : 0; };   // 1.13: Dorms - 4
  C.staffHelp = secs => { const S = C.ECON.staffHelp, n = C.staffHelpCount(); let cut = 0;
    for (let i = 0; i < n; i++) cut += Math.max(S.minSecs, (secs - cut) * S.pct);
    return Math.round(Math.min(Math.max(0, secs - 1), cut)); };
  C.startUpgrade = k => {
    const car = C.car(), to = C.level(k) + 1;
    if (!C.canUpgrade(k)) return false;
    const cost = C.costOf(k, to), t = C.now();
    car.cash -= cost.cash; car.cp -= cost.cp;
    const tm = C.timeOf(k, to), help = to > 1 ? C.staffHelp(tm) : 0;   // 1.12: Helpers. The job starts at its full time; the Helpers take theirs off as they arrive
    const job = { key: k, to, start: t, end: t + tm * 1000, tm, lane: C.laneFree(car.queue) };
    if (C.helpersOn) C.helpersOn(job, help, k); else { job.end -= help * 1000; job.help = help; job.helped = 1; }
    car.queue.push(job);
    C.save(); return true;
  };

  C.upgradeReward = (k, to) => Math.round((k === 'hq' ? 20 : 5) * to);
  C.remaining = q => Math.max(0, (q.end - C.now()) / 1000);
  // Coins: 1 per minute left for the first hour, then 1 per 2 minutes (see ECONOMY.md)
  // 1.03 (P7, PROVISIONAL): Coins per minute fall from 1.6 (5 minutes or less) through the verified Last War points to 1.0 from 8 hours
  C.coinRate = m => { const F = E.finish, P = F.points, ks = Object.keys(P).map(Number).sort((a, b) => a - b);
    if (m <= ks[0]) return F.shortRate; if (m >= ks[ks.length - 1]) return F.longRate;
    let lo = ks[0]; for (const k of ks) if (k <= m) lo = k; const hi = ks.find(k => k > m), rl = P[lo] / lo, rh = P[hi] / hi, f = (Math.log(m) - Math.log(lo)) / (Math.log(hi) - Math.log(lo));
    return rl * (1 - f) + rh * f; };
  // 1.14 (QA-285, FEEDBACK 271 #4): Finish Now costs what the Last War VIP store speed-ups covering the time would cost, 1 Coin = 1 diamond
  // (the cheapest mix of 5 m / 1 h / 3 h / 8 h items that covers it). No balancing yet: model it once the game is where we want it.
  const KN = {}; function itemCover(m) { const P = E.finish.points, ks = Object.keys(P).map(Number).sort((a, b) => a - b), big = ks[ks.length - 1];
    let extra = 0; if (m > big * 2) { const n = Math.floor(m / big) - 1; extra = n * P[big]; m -= n * big; }
    if (KN[m] == null) { const best = new Array(m + 1).fill(Infinity); best[0] = 0; for (let i = 1; i <= m; i++) for (const k of ks) best[i] = Math.min(best[i], best[Math.max(0, i - k)] + P[k]); KN[m] = best[m]; }
    return extra + KN[m]; }
  // 1.14.01 (QA-309): through every Last War figure exactly, a straight line on log-log axes between figures; past the last, the last slope; under the first, in proportion
  function lwCost(min) { const P = E.finish.lwPoints, L = Math.log; if (min <= P[0][0]) return Math.ceil(P[0][1] * min / P[0][0]);
    let i = 1; while (i < P.length - 1 && min > P[i][0]) i++; const [x0, y0] = P[i - 1], [x1, y1] = P[i], k = (L(y1) - L(y0)) / (L(x1) - L(x0));
    return Math.ceil(Math.exp(L(y0) + k * (L(min) - L(x0))) - .01); }
  C.coinsFor = secs => { const m = Math.ceil(secs / 60); if (m <= 0) return 0;
    if (E.finish.mode === 'lw') return Math.max(E.finish.minCoins, lwCost(secs / 60));
    if (E.finish.mode === 'items') return Math.max(E.finish.minCoins, itemCover(m));
    return Math.max(E.finish.minCoins, Math.ceil(Math.round(m * C.coinRate(m) * 10) / 10)); };
  C.goldToFinish = q => C.coinsFor(C.remaining(q));
  C.isFreeFinish = q => C.remaining(q) <= FREE_FINISH;
  C.finishNow = (q, pay) => {
    if (pay) { const g = C.goldToFinish(q); if (C.acct().gold < g) return false; C.acct().gold -= g; }
    q.end = C.now(); return C.completeBuild(q.key);   // Finish Now completes straight away, once paid for
  };

  // Complete finished builds. Returns the list of buildings that levelled up.
  C.tick = () => {
    const car = C.car(); if (!car) return [];
    C.tickRealDay();
    // 9r (FEEDBACK 92): a finished build waits, marked ready, until the player taps it. Nothing completes on its own,
    // so no message ever pops up in the middle of something else (a match, say).
    // 1.13 (FEEDBACK 263): a finished build frees its builder at once; the level-up still waits for the tap (car.done)
    const done = car.queue.filter(q => q.end <= C.now());
    if (done.length) { car.done = car.done || []; done.forEach(q => { q.ready = 1; car.done.push(q); }); car.queue = car.queue.filter(q => !done.includes(q)); C.save(); }
    return [];
  };
  C.buildReady = k => { const q = C.inQueue(k); return !!(q && (q.ready || q.end <= C.now())); };
  // the player completes a finished build: the level goes up, the reward arrives and the level-up screen shows
  C.completeBuild = k => {
    const car = C.car(), q = C.inQueue(k); if (!q || q.end > C.now()) return false;
    car.b[q.key] = q.to; if (q.key in car.store) car.store[q.key] = Math.min(car.store[q.key], C.now());
    // every finished upgrade gives Coaching Points, more for the Coaches' Office (FEEDBACK 76); first builds give nothing
    q.cp = q.to <= 1 ? 0 : C.upgradeReward(q.key, q.to); car.cp += q.cp; (C.lvlQueue = C.lvlQueue || []).push(q);
    if (q.to >= 5 && q.to % 5 === 0) C.fireworks = { k: q.key, until: Date.now() + 6000 };   // 1.04 (QA-41)
    car.queue = car.queue.filter(x => x !== q); if (car.done) car.done = car.done.filter(x => x !== q); C.save(); C.nextLevelUp && C.nextLevelUp(); return true;
  };

  // ---- production (the Clubhouse makes Booster $, the Coaches' Office makes Coaching Points: 1.13) ----
  C.PRODUCERS = { booster: 'cash', hq: 'cp', workshop: 'kitp' };   // 1.13 (FEEDBACK 264 #3): the Coaches' Office makes CP (was the Performance Lab)
  C.stored = k => {
    const car = C.car(), lv = C.level(k); if (!lv) return 0;
    const hrs = Math.min((C.now() - car.store[k]) / 3.6e6, C.hoursOf(k, lv));
    return Math.floor(C.prod[k](lv) * hrs);
  };
  // 1.03 (FEEDBACK 208): collecting takes whole units only and KEEPS the fraction: the clock moves on by the time those units took
  // (when storage was full, the clock restarts from the full point, keeping the part-unit). Collectible from 1 unit.
  C.collect = k => {
    const car = C.car(), lv = C.level(k), amt = C.stored(k); if (amt <= 0) return 0;
    const rate = C.prod[k](lv), held = Math.min((C.now() - car.store[k]) / 3.6e6, C.hoursOf(k, lv));
    if (k === 'workshop') { const I = C.meta().inv; I.kitp = (I.kitp || 0) + amt; } else car[C.PRODUCERS[k]] += amt; car.store[k] = C.now() - Math.max(0, held - amt / rate) * 3.6e6; C.save(); return amt;
  };
  C.storeCap = k => Math.floor(C.prod[k](C.level(k)) * C.hoursOf(k, C.level(k)));
  // 1.03 (FEEDBACK 208): the map bubble appears at 30 minutes of production (kept apart from "collectible"); it stays and counts up live
  C.bubble = k => { const a = C.stored(k), lv = C.level(k); return lv && a >= Math.max(1, Math.ceil(C.prod[k](lv) * C.ECON.prod.bubbleMins / 60)) ? a : 0; };
})(window.CFC);
