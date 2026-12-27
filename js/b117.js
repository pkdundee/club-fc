// CLUB FC 1.17: Events and Store (SCOPE_1.17; QA-312, QA-313; FEEDBACK 282, 283).
// The look is EVENT_STORE_MOCKUP_v3 and the art EVENT_ART_SHEET_v1 (js/eventart117.js):
// one price at a time in the gold pill, a value roundel, compact banners, Claim All at the bottom;
// the Store's featured header, a free daily gift, value tags and timers, First buy x2, bigger Coin packs,
// weekly spend rewards, the Program Pass (30 days, claimed daily), Items sub-tabs and a popup for every purchase.
(function (C) {
  const A = C.ACTS, D = 864e5;
  const dayNo = () => Math.floor((new Date().setHours(12, 0, 0, 0)) / D);
  const weekKey = () => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
  const wkEnd = () => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + 7); return d.getTime(); };
  const usd = p => +String(p || '').replace(/<s>.*?<\/s>/g, '').replace(/[^0-9.]/g, '') || 0;
  const esc = s => C.esc(s);
  const coin = (s = 16) => C.kCoin ? C.kCoin(s) : '<i class="coin"></i>';
  const left = ms => { const s = Math.max(0, ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); return d ? `${d}d ${String(h).padStart(2, '0')}h` : `${h}h ${String(m).padStart(2, '0')}m`; };
  const LOCK = '<svg class="lk17" viewBox="0 0 20 20" aria-hidden="true"><rect x="4" y="9" width="12" height="9" rx="2" fill="#64748b"/><path d="M7 9V6.5a3 3 0 0 1 6 0V9" fill="none" stroke="#64748b" stroke-width="2"/></svg>';

  // ---------- the value table (provisional, to tune): what each reward is worth in Coins ----------
  // Speed-ups at the Finish Now rate; crates by their hours; the rest by their Store prices (1 Coin = 1 diamond, 120 Coins per $).
  C.COINS_PER_USD = 120;
  const VAL = { gold: 1, manual: 10, books: 50, badge: 10, credits: 2, tokens: 17, rare: 200, coach: 300, gear: 1, kitp: .047, kitp1: .19, kitp2: .75, kitp3: 3, kitp4: 12, xpc1: 1, xpc2: 8, xpc3: 24, crate: 25, pts: 0 };
  const CRV = h => h <= 1 ? 15 : h <= 4 ? 50 : h <= 8 ? 100 : 250;
  C.valOf = r => { let s = 0; for (const k in r || {}) { const n = +r[k] || 0; let v = 0;
      if (/^vpi/.test(k)) v = 0; else if (C.XN && C.XN[k] && /^sp[btr]\d/.test(k)) v = C.coinsFor(C.XN[k][2] * 60);
      else if (/^cr[bpc]\d$/.test(k)) v = CRV(C.CRH[k] || 4);
      else if (k === 'cash') v = 1 / 200; else if (k === 'cp') v = 0.5; else if (k === 'kit') v = (C.TREAT && C.TREAT.kit) || 20;
      else v = VAL[k] || 0;
      s += v * n; } return Math.round(s); };
  C.valX = (r, price) => { const p = usd(price); return p ? Math.max(1, Math.round(C.valOf(r) / (p * C.COINS_PER_USD))) : 0; };

  // ---------- the gold pill (FEEDBACK 283) with an optional value roundel ----------
  C.pill = (price, act, v, o = {}) => `<button class="pill17 ${o.cls || ''}" data-act="${act}" data-v="${esc(v == null ? '' : v)}" ${o.ok ? 'data-ok="1"' : ''} ${o.dis ? 'disabled' : ''}>${o.worth != null ? `<span class="rnd17">${coin(17)}<i>${C.full(o.worth)}</i></span>` : ''}<b>${price}</b></button>`;
  const bare = r => C.itemTiles(r).replace(/ data-act="itemdet" data-v="[^"]*"/g, '');   // tiles inside a claim button: the tap claims
  const ico = r => { if (!r) return ''; const k = Object.keys(r)[0]; return `<span class="ico17">${C.itemTiles({ [k]: r[k] })}</span>`; };

  // ---------- a purchase in the popup style (item 13) ----------
  const rowsOf = r => Object.keys(r || {}).map(k => `<div class="tr tr17"><span class="k">${C.itemTiles({ [k]: r[k] })}<em>${C.itemLine122 ? C.itemLine122(k, r[k]) : esc(C.rwText({ [k]: r[k] }))}</em></span></div>`).join('');
  C.buyPopup = o => C.ui.open(o.title, () => `<div class="uc uc17"><div class="top"><div class="pic pic13">${o.pic || ''}</div><div class="ttl"><b>${o.title}</b><div class="lv">${o.lv || ''}</div>${o.xp ? `<div class="xp">${o.xp}</div>` : ''}</div><button class="xbtn" data-act="back" aria-label="Close">✕</button></div>
    ${o.desc ? `<div class="desc"><span>${o.desc}</span></div>` : ''}<div class="tbl">${o.body || ''}${o.also ? `<div class="sh17">Also included</div>${o.also}` : ''}${o.worth ? `<div class="vl17"><span>Total value</span><b>${coin(16)} ${C.full(o.worth)}</b></div>` : ''}</div>
    <p class="fine17">${o.fine ? o.fine + ' ' : ''}Test store: nothing is charged.</p><div class="bb17">${C.pill(o.price, o.act, o.v, { ok: 1, cls: 'wide' })}</div></div>`, { modal: true });
  // kits send a purchase mail like everything else (so they count for the receipts and spend rewards)
  const oKit = C.buyKit; C.buyKit = id => { const nw = C.KITS[id] && C.KITS[id][2] && !C.lo().cos.includes('kit_' + id); oKit(id); if (nw) C.mail('purchases', '🧾', 'Purchase: ' + C.KITS[id][1] + ' ' + C.KITS[id][2], 'A cosmetic kit.<br><small>Test store: nothing was charged.</small>', null); };
  const picOf = r => { if (!r) return ''; const k = Object.keys(r)[0]; return `<span class="pic17">${C.itemTiles({ [k]: r[k] })}</span>`; };
  const BUYNAMES = { vip: ["Coach's Club", '$4.99', '+1 training slot · +1 career slot · 25 Coins a day, for 30 days.'], tslot3: ['Extra training slot', '$2.99', 'A permanent 3rd training-plan slot.'], slot3: ['Extra build slot', '$2.99', 'A permanent extra build slot.'], sslot3: ['Extra staff slot', '$2.99', 'A permanent extra staff slot.'], pslot3: ['Extra research slot', '$2.99', 'A permanent extra research slot.'], tokens: ['6 Number Changes', '$0.99', 'Give players the number they want.'], gold: ['500 Coins', '$4.99', 'Coins for speed-ups, coaching searches and agency scouts.'] };
  C.buyPop117 = (a, v) => {
    if (a === 'buypack' && C.PACKS[v]) { const P = C.PACKS[v], r = P.r ? Object.assign({}, P.r) : null, fb = isCoinPack(v) && !firstDone(v);
      if (fb) r.gold *= 2;
      C.buyPopup({ title: esc(P.name), pic: P.queue ? `<span class="pic17">${C.taskIco('🔨', 76)}</span>` : r ? picOf(r) : coin(60), lv: P.queue ? `${['2nd', '3rd', '4th'][P.queue - 1]} builder, permanent` : fb ? 'First buy ×2' : P.once ? 'Once only' : '', desc: P.pass ? 'Opens the Season Pass premium track.' : P.queue ? 'Adds a permanent builder, so one more building can be upgraded at once.' : P.desc || 'Arrives in your Inventory as one pack.',
        body: (r ? `<div class="sh17">You get</div>${P.queue ? `<div class="tr tr17"><span class="k">${C.taskIco('🔨', 32)}<em>${['2nd', '3rd', '4th'][P.queue - 1]} builder<small>Permanent, and works straight away</small></em></span></div>` : ''}${rowsOf(r)}` : '') + (fb ? '<p class="fine17 in">First buy of this size: the Coins are doubled.</p>' : ''), worth: r ? C.valOf(r) : 0, price: P.price, act: 'buypack', v }); return true; }
    if (a === 'buyweekly' && C.WEEKLY) { const w = C.WEEKLY.find(x => x.id === v); if (!w) return false; const n = (C.meta().wbuy || {})[w.id] || 0;
      C.buyPopup({ title: esc(w.name), pic: w.rp131 ? C.labPic131(76) : picOf(w.r), lv: `<span class="ptag t-${w.tag.toLowerCase()}">${w.tag}</span> ${w.lim - n} of ${w.lim} left`, desc: w.kp ? 'Kit parts for the Technology Lab, and Coins. They arrive straight away.' : 'A weekly deal. Arrives in your Inventory as one pack.', body: `<div class="sh17">You get</div>${rowsOf(w.r)}`, worth: w.kp ? 0 : C.valOf(w.r), fine: `Ends in ${left(wkEnd() - Date.now())}.`, price: w.price, act: 'buyweekly', v }); return true; }
    if (a === 'buydeal') { const dl = C.todayDeal(); C.buyPopup({ title: "Today's deal: " + esc(dl.name), pic: picOf(dl.r), lv: `${pct(dl)}% off`, desc: 'One purchase a day.', body: `<div class="sh17">You get</div>${rowsOf(dl.r)}`, worth: C.valOf(dl.r), price: `<s>${dl.was}</s> ${dl.price}`, act: 'buydeal', v: '' }); return true; }
    if (a === 'buy' && BUYNAMES[v]) { const [n, p, d] = BUYNAMES[v]; C.buyPopup({ title: n, pic: v === 'tokens' ? picOf({ tokens: 6 }) : v === 'gold' ? picOf({ gold: 500 }) : coin(60), lv: v === 'vip' ? '30 days' : '', desc: d, body: v === 'tokens' ? `<div class="sh17">You get</div><div class="tr tr17"><span class="k">${C.itemTiles({ tokens: 6 })}<em>6 Number Changes</em></span></div>` : `<div class="sh17">${esc(d)}</div>`, worth: v === 'gold' ? 500 : 0, price: v === 'vip' ? '$4.99 / month' : p, act: 'buy', v }); return true; }
    if (a === 'kit' && C.KITS[v] && C.KITS[v][2] && !C.lo().cos.includes('kit_' + v)) { const K = C.KITS[v]; C.buyPopup({ title: esc(K[1]), pic: coin(60), lv: 'Cosmetic', desc: 'Changes how your team looks, nothing else.', body: '<div class="sh17">Yours to wear any time</div>', price: K[2], act: 'kit', v }); return true; }
    return false;
  };
  const pct = dl => Math.round((1 - usd(dl.price) / usd(dl.was)) * 100);

  // ================= Events (items 1-4) =================
  let evTab = 'event';
  const EVD = () => C.EV_DAYS117 || 14;
  const track = (th, tr, i) => C.evTrack117(th, tr, i);
  const trackVal = (th, tr) => { let s = 0; for (let i = 0; i < EVD(); i++) s += C.valOf(track(th, tr, i)); return s; };
  const nextBuy = X => !X.has1 ? 1 : !X.has2 ? 2 : 0;
  C.evNextBuy = () => nextBuy(C.evx());
  function evTabs() { const E = C.curEvent(), n = C.evClaimable(), cal = C.isVip() && C.lo().vipDay !== C.todayKey() ? 1 : 0;
    const tabs = [['event', E.th.name.replace(' Event', ''), n], ['cal', 'Calendar', cal]].concat(C.tnHTML ? [['tn', 'Tournament', C.tnDot()]] : []);   // 1.18: the State Tournament
    return `<div class="evmenu ev17">${tabs.map(([k, nm, d]) => `<button class="${evTab === k ? 'on' : ''}" data-act="evtab" data-v="${k}">${k === 'event' ? C.evArt(E.th.id, 'evmini17') : k === 'tn' && C.tnArt ? C.tnArt('state', 'evmini17') : ''}<span class="evt">${esc(nm)}</span>${d ? `<em>${d}</em>` : ''}</button>`).join('')}</div>`; }
  C.evBanner = (cls = '') => { const X = C.evx(), E = C.curEvent(), th = E.th, a = C.EVART[th.id] || C.EVART.recruiting, nb = nextBuy(X), ms = (E.start + EVD()) * D - Date.now();
    return `<div class="evban17 ${cls}" style="background:linear-gradient(135deg,${a.c1},${a.c2})">${C.evArt(th.id, 'evart17')}<h3>${esc(th.name)}</h3><span class="evchip17">⏱ ${left(ms)} left · Day ${E.today + 1} of ${EVD()}</span><p>Claim the free reward every day.</p>
      ${nb ? `<div class="unl17"><b>Unlock ${nb === 1 ? 'Advanced' : 'Premium'} Rewards</b>${C.pill(nb === 1 ? '$4.99' : '$9.99', 'evbuy', nb, { worth: trackVal(th, nb === 1 ? 'p1' : 'p2') })}</div>` : '<div class="unl17"><b>All rewards unlocked</b></div>'}</div>`; };
  function evHTML() { const X = C.evx(), E = C.curEvent(), th = E.th;
    const cell = (tr, i) => { const got = X[tr].includes(i), can = C.evCanClaim(tr, i), lock = (tr === 'p1' && !X.has1) || (tr === 'p2' && !X.has2), missed = tr === 'f' && i < E.today && i >= (X.from || 0) && !got && !can;
      return `<button class="pcell ${tr} ${got ? 'got' : ''} ${can ? 'ready' : ''} ${missed ? 'miss' : ''}" ${can ? `data-act="evclaim" data-v="${tr}|${i}"` : 'disabled'}>${lock ? LOCK : ''}${can ? bare(track(th, tr, i)) : C.itemTiles(track(th, tr, i))}${got ? '<i class="pgot17">✔</i>' : ''}${can ? '<i class="pcl17">Claim</i>' : ''}</button>`; };
    const rows = Array.from({ length: EVD() }, (_, i) => `<div class="prow3 ${i <= E.today ? 'un' : ''} ${i === E.today ? 'now' : ''}"><b class="pday">${i + 1}</b>${cell('f', i)}${cell('p1', i)}${cell('p2', i)}</div>`).join('');
    return `${C.evBanner()}<h3 class="jh">Daily rewards</h3><div class="evgrid17"><div class="prow3 head"><b class="pday">Day</b><span>Free</span><span class="h1">Advanced</span><span class="h2">Premium</span></div>${rows}</div>
      <p class="note">Claim the free reward on the day. Advanced and Premium open every reward up to today; any you don't collect are mailed to you when the event ends.</p>`; }
  const evFoot = () => { if (evTab !== 'event') return ''; const n = C.evClaimable(); return `<button class="claimall17" data-act="evall" ${n ? '' : 'disabled'}>Claim All${n ? `<em>${n}</em>` : ''}</button>`; };
  C.openEvents = t => { if (t === 'missions') return C.openMissions(); if (t) evTab = t === 'cal' ? 'cal' : t === 'tn' && C.tnHTML ? 'tn' : 'event'; C.ui.open('Events', () => evTabs() + (evTab === 'cal' ? C.calHTML117() : evTab === 'tn' ? C.tnHTML() : evHTML()), { foot: evFoot }); };
  C.evTabNow = () => evTab;
  A.evtab = v => { evTab = v; C.ui.refresh(); };
  A.evopen = () => { evTab = 'event'; C.ui.closeAll(); C.openEvents(); };
  A.evbuy = (v, el) => { const n = +v, X = C.evx(), E = C.curEvent(), th = E.th; if (n === 2 && !X.has1) return C.toast('Unlock Advanced first');
    if ((n === 1 && X.has1) || (n === 2 && X.has2)) return C.toast('Already unlocked');
    if (!(el && el.dataset.ok)) { const tr = n === 1 ? 'p1' : 'p2', now = {}, later = {}, add = (o, r) => { for (const k in r) o[k] = (o[k] || 0) + r[k]; };
      for (let i = 0; i < EVD(); i++) add(i <= E.today ? now : later, track(th, tr, i));
      return C.buyPopup({ title: `${n === 1 ? 'Advanced' : 'Premium'} Rewards`, pic: C.evArt(th.id, 'evpic17'), lv: `${esc(th.name)} · Day ${E.today + 1} of ${EVD()}`, desc: `Opens the ${n === 1 ? 'Advanced' : 'Premium'} track: every reward up to today is yours now.`,
        body: `<div class="sh17">Yours now · days 1–${E.today + 1}</div>${C.itemTiles(now)}${Object.keys(later).length ? `<div class="sh17">Still to come · days ${E.today + 2}–${EVD()}</div>${C.itemTiles(later)}` : ''}`, worth: trackVal(th, tr),
        fine: `Rewards you don't collect are mailed to you when the event ends.${n === 1 ? ' Premium opens after this.' : ''}`, price: n === 1 ? '$4.99' : '$9.99', act: 'evbuy', v: n }); }
    if (C.evBuy(n) === true) { C.toast('✅ Test purchase complete'); C.ui.refresh(); C.render(); } };

  // ================= Program Pass (item 11): $19.99, 30 days, a share claimed each day =================
  const PPD = 30;
  C.ppDay = d => Object.assign({ spb60: 2, spt60: 1, spr60: 1, spb15: 4, gold: 50 }, d % 5 === 4 ? {} : { crb2: 1 });   // 300 speed-up minutes and 50 Coins a day; a Rare Booster Crate (4 h) on 24 of the 30 days = 96 h
  const pps = () => C.acct().pp117;
  C.ppIdx = () => { const s = pps(); return s ? dayNo() - s.start : -1; };
  C.ppActive = () => { const i = C.ppIdx(); return i >= 0 && i < PPD; };
  C.ppCanClaim = () => C.ppActive() && pps().last !== C.todayKey();
  C.ppClaim = () => { if (!C.ppCanClaim()) return null; const s = pps(), r = C.ppDay(C.ppIdx()); s.last = C.todayKey(); s.n = (s.n || 0) + 1; C.giveReward(r); C.save(); return r; };
  C.ppBuy = () => { if (C.ppActive()) return 'owned'; const a = C.acct(); a.pp117 = { start: dayNo(), n: 0, last: '', at: C.now() }; a.vipUntil = Math.max(a.vipUntil || 0, C.now()) + 30 * D; if (C.pass) C.pass().prem = true;
    C.mail('purchases', '🧾', 'Purchase: Program Pass $19.99', "30 days of VIP, Coach's Club, the Season Pass premium track and a 25% faster Technology Lab are active now. Claim your Program Pass share each day for 30 days (Store → Passes).<br><small>Test store: nothing was charged.</small>", null); C.save(); return true; };
  const ppTotal = () => { const t = {}; for (let d = 0; d < PPD; d++) { const r = C.ppDay(d); for (const k in r) t[k] = (t[k] || 0) + r[k]; } return t; };
  A.ppbuy = (v, el) => { if (C.ppActive()) return C.toast('Your Program Pass is active');
    if (!(el && el.dataset.ok)) return C.buyPopup({ title: 'Program Pass', pic: C.storeArt('evpic17'), lv: '30 days', desc: "VIP, Coach's Club and the Season Pass premium track for 30 days, a Technology Lab that is 25% faster, plus a share to claim each day.",
      body: `<div class="sh17">Straight away</div><div class="tr tr17"><span class="k"><em>VIP and Coach's Club for 30 days · the Season Pass premium track</em></span></div><div class="sh17">Each day for 30 days</div>${C.itemTiles(C.ppDay(0))}<div class="sh17">In all</div>${C.itemTiles(ppTotal())}`,
      worth: C.valOf(ppTotal()), fine: 'Claim each day in Store → Passes. A day you miss is not added later.', price: '$19.99', act: 'ppbuy', v: '' });
    if (C.ppBuy() === true) { C.toast('✅ Test purchase complete'); C.ui.refresh(); C.render(); } };
  A.ppclaim = () => { const r = C.ppClaim(); if (r) { if (C.celebrate) C.celebrate(r, 'Program Pass: today'); else C.toast('✔ ' + C.rwText(r)); C.ui.refresh(); C.render(); } };

  // ================= the Store (items 5-14) =================
  C.PACKS.bp1.price = '$4.99';   // item 14 (FEEDBACK 283): the 1.11 plan's price; anyone who bought it keeps it
  Object.assign(C.PACKS, { g2400: { name: '2,400 Coins', icon: '<i class="coin"></i>', price: '$19.99', r: { gold: 2400 } }, g6000: { name: '6,000 Coins', icon: '<i class="coin"></i>', price: '$49.99', r: { gold: 6000 } }, g12000: { name: '12,000 Coins', icon: '<i class="coin"></i>', price: '$99.99', r: { gold: 12000 } } });
  const COINP = ['g100', 'g550', 'g1200', 'g2400', 'g6000', 'g12000'];
  const isCoinPack = id => COINP.includes(id);
  const fbList = () => { const a = C.acct(); return a.fb117 || (a.fb117 = []); };
  const firstDone = id => fbList().includes(id);
  // First buy x2: the first time you buy each Coin pack size, its Coins are doubled
  const oBuy = C.buyPack; C.buyPack = id => { const fb = isCoinPack(id) && !firstDone(id), r = oBuy(id); if (r === true && fb) { fbList().push(id); C.acct().gold += C.PACKS[id].r.gold; C.save(); } return r; };
  // weekly spend rewards: every test purchase's price adds to this week's total
  const SPEND = [[5, { spb60: 2 }], [20, { crp3: 1 }], [50, { rare: 1 }], [100, { spb480: 4, spb60: 10, crb4: 3, crb3: 2, crb2: 1 }]];   // 1.31: $100 a week (42 h of building speed-ups, 92 h of Booster Crates)
  const sp = () => { const a = C.acct(); if (!a.sp117 || a.sp117.wk !== weekKey()) a.sp117 = { wk: weekKey(), usd: 0, got: [] }; return a.sp117; };
  const oMail = C.mail; C.mail = (f, icon, title, body, r) => { const out = oMail(f, icon, title, body, r); if (f === 'purchases' && /^Purchase:/.test(title) && C.priceOf) { const u = C.priceOf(title + ' ' + (body || '')); if (u) { sp().usd = Math.round((sp().usd + u) * 100) / 100; C.save(); } } return out; };
  C.spendReady = () => { if (C.boostOn && C.boostOn()) return 0; const S = sp(); return SPEND.filter(([m], i) => S.usd >= m && !S.got.includes(i)).length; };
  A.spclaim = v => { const S = sp(), i = +v; if (!SPEND[i] || S.usd < SPEND[i][0] || S.got.includes(i)) return; S.got.push(i); C.giveReward(SPEND[i][1]); C.save(); C.toast('✔ ' + C.rwText(SPEND[i][1])); C.ui.refresh(); };
  // the free daily gift (item 7)
  const GIFT17 = { spb15: 1 };
  const giftDone = () => C.meta().g117 === C.todayKey();
  A.gift117 = () => { if (giftDone()) return; C.meta().g117 = C.todayKey(); C.giveReward(GIFT17); C.save(); C.toast('✔ ' + C.rwText(GIFT17)); C.ui.refresh(); C.render(); };
  C.storeClaimable = () => C.car() ? (giftDone() ? 0 : 1) + (C.ppCanClaim() ? 1 : 0) + C.spendReady() : 0;

  C.weekKey117 = () => weekKey();
  let stTab = 'deals', itTab = 'packs', slide = 0;
  // 1.22: opens on the first tab (QA-405): Boost Week while it's on, else Deals
  C.openStoreAt = t => { const on = C.boostOn && C.boostOn(); stTab = t && (t !== 'boost' || on) ? t : on ? 'boost' : 'deals'; itTab = 'packs'; C.ui.open('Store', storeHTML, { sub: storeTabs, head: () => C.boostOn && C.boostOn() && stTab === 'boost' ? C.boostHead() : '' }); };
  A.sttab = v => { stTab = v; C.ui.refresh(); const b = document.querySelector('.page .pgbody'); if (b) b.scrollTop = 0; };
  A.ittab = v => { itTab = v; C.ui.refresh(); };
  A.slide17 = v => { slide = +v; C.ui.refresh(); };
  A.numstore = () => C.openStoreAt('items');
  A.storeat = v => C.openStoreAt(v);

  const card = o => `<div class="pack ${o.cls || ''}"><div class="pkh">${o.ico || ''}<b>${o.name}</b>${o.tags || ''}</div>${o.r ? C.itemTiles(o.r) : ''}${o.sub ? `<p class="pdesc">${o.sub}</p>` : ''}<div class="packft"><small>${o.foot || ''}</small>${o.btn}</div></div>`;
  const owned = t => `<button class="pill17 own" disabled><b>${t}</b></button>`;

  function feat() { const L = C.lo(), S = []; if (!L.cos.includes('starter')) S.push('starter'); S.push('event'); if (!C.ppActive()) S.push('pp');
    const i = Math.min(slide, S.length - 1), k = S[i], X = C.evx(), nb = nextBuy(X), E = C.curEvent();
    let h = '';
    if (k === 'starter') { const P = C.PACKS.starter; h = `${C.storeArt('fart17')}<small class="once17">Once only</small><h3>Starter Pack</h3><p>Everything a new program needs</p>${C.itemTiles(P.r)}<div class="fft17">${C.pill(P.price, 'buypack', 'starter', { worth: C.valOf(P.r) })}</div>`; }
    else if (k === 'event') { const a = C.EVART[E.th.id] || C.EVART.recruiting; h = `${C.evArt(E.th.id, 'fart17')}<span class="tmr17">⏱ ${left((E.start + EVD()) * D - Date.now())}</span><h3>${esc(E.th.name)}</h3><p>${nb ? `Unlock ${nb === 1 ? 'Advanced' : 'Premium'} Rewards` : 'All rewards unlocked'}</p><div class="fft17">${nb ? C.pill(nb === 1 ? '$4.99' : '$9.99', 'evbuy', nb, { worth: trackVal(E.th, nb === 1 ? 'p1' : 'p2') }) : '<button class="btng17" data-act="evopen">Open the event</button>'}</div>`;
      return `<div class="feat17" style="background:linear-gradient(135deg,${a.c1},${a.c2})">${h}${dots(S, i)}</div>`; }
    else { h = `${C.storeArt('fart17')}<small class="once17">30 days</small><h3>Program Pass</h3><p>VIP, Coach's Club, the premium track and a share each day</p>${C.itemTiles(C.ppDay(0))}<div class="fft17">${C.pill('$19.99', 'ppbuy', '', { worth: C.valOf(ppTotal()) })}</div>`; }
    return `<div class="feat17">${h}${dots(S, i)}</div>`; }
  const dots = (S, i) => S.length > 1 ? `<div class="dots17">${S.map((_, j) => `<button class="${j === i ? 'on' : ''}" data-act="slide17" data-v="${j}" aria-label="Slide ${j + 1}"></button>`).join('')}</div>` : '';

  function dealsHTML() { const dl = C.todayDeal(), dd = C.dealBought(), M = C.meta(); if (M.wk !== weekKey()) { M.wk = weekKey(); M.wbuy = {}; }
    const gift = `<div class="gift17">${ico(GIFT17)}<b>Free daily gift<small>A 15m building speed-up · new every day</small></b>${giftDone() ? '<button class="btng17" disabled>✔ Claimed</button>' : '<button class="btng17" data-act="gift117">Claim</button>'}</div>`;
    const deal = card({ ico: ico(dl.r), name: "Today's deal: " + esc(dl.name), tags: `<span class="ptag">Daily</span><span class="off17">${pct(dl)}% off</span>`, r: dl.r, foot: '1 purchase a day', btn: dd ? owned('✔ Bought') : C.pill(`<s>${dl.was}</s> ${dl.price}`, 'buydeal', '') });
    const wk = C.WEEKLY.filter(w => !w.bp && !w.cp28 && !/^rpk/.test(w.id)).map(w => { const n = (M.wbuy || {})[w.id] || 0, l = w.lim - n; return card({ ico: ico(w.r), name: esc(w.name), tags: `<span class="ptag t-${w.tag.toLowerCase()}">${w.tag}</span>${w.kp ? '' : `<span class="val17">×${C.valX(w.r, w.price)} value</span>`}`, r: w.r, foot: `${l} of ${w.lim} left`, btn: l ? C.pill(w.price, 'buyweekly', w.id) : owned('Sold out') }); }).join('');
    return `${feat()}${gift}${C.bpHTML ? C.bpHTML() : ''}${C.cpHTML28()}${C.rpHTML131()}${C.coachDeals122 ? C.coachDeals122() : ''}${deal}${C.piggyHTML ? C.piggyHTML() : ''}<h3 class="jh">Weekly deals <small class="tmrw17">ends in ${left(wkEnd() - Date.now())}</small></h3>${wk}`; }

  function coinsHTML() { const S = sp(), max = SPEND[SPEND.length - 1][0];
    const bar = `<div class="spend17"><div class="sph17"><b>Spend rewards this week</b><small>$${S.usd.toFixed(2)} of $${max} · resets Monday</small></div>
      <div class="msb17"><i style="width:${Math.min(100, S.usd / max * 100)}%"></i>${SPEND.map(([m, r], i) => { const ok = S.usd >= m, got = S.got.includes(i); return `<button class="m17 ${got ? 'got' : ok ? 'ready' : ''}" style="left:${m / max * 100}%" ${ok && !got ? `data-act="spclaim" data-v="${i}"` : 'disabled'}>${bare(r)}${got ? '<i class="pgot17">✔</i>' : ''}<small>$${m}</small></button>`; }).join('')}</div>
      <p class="note">Every test purchase this week counts.</p></div>`;
    const packs = COINP.map(k => { const P = C.PACKS[k], fb = !firstDone(k); return `<div class="cn17 ${k === 'g1200' ? 'mp' : ''}">${k === 'g1200' ? '<span class="pop17">Most popular</span>' : ''}${C.itemTiles(P.r)}<b>${esc(P.name)}</b>${fb ? `<span class="x2_17">First buy ×2 · +${C.short ? C.short(P.r.gold) : C.full(P.r.gold)}</span>` : '<small>&nbsp;</small>'}${C.pill(P.price, 'buypack', k)}</div>`; }).join('');
    return `${C.boostOn && C.boostOn() ? '' : bar}<div class="coins17">${packs}</div><div class="card fair"><b>⚖️ Fair play promise</b><p>Money gets you there sooner. It never buys a match result, and free players can reach everything. No paid match wins, no attribute points past a player's potential, no buying players directly.</p></div>`; }

  function passesHTML() { const a = C.acct(), vip = C.isVip(), E = C.curEvent(), ev = C.EVART[E.th.id] || C.EVART.recruiting, nb = nextBuy(C.evx());
    const cpp = C.cpp && C.cpp() ? (n => `<button class="passcard" data-act="passopen"><span>${ico({ cp: 60 })}</span><span><b>Career Progression Pass</b><small>Rewards · Daily Tasks · Target Tasks${C.cpp().closed ? ' · ended' : ''}</small></span>${n ? `<i class="mdot">${n}</i>` : ''}<em>›</em></button>`)(C.cppClaimable()) : '<p class="note">The Career Progression Pass starts with the season.</p>';
    const evc = `<div class="evcard17" style="background:linear-gradient(135deg,${ev.c1},${ev.c2})" data-act="evopen">${C.evArt(E.th.id, 'evc17')}<div class="evt17"><span class="evchip17">⏱ ${left((E.start + EVD()) * D - Date.now())} left</span><b>${esc(E.th.name)}</b>${nb ? `<div class="unl17"><b>Unlock ${nb === 1 ? 'Advanced' : 'Premium'} Rewards</b>${C.pill(nb === 1 ? '$4.99' : '$9.99', 'evbuy', nb, { worth: trackVal(E.th, nb === 1 ? 'p1' : 'p2') })}</div>` : '<small>All rewards unlocked · tap to open</small>'}</div></div>`;
    const club = card({ ico: ico({ gold: 25 }), name: "Coach's Club", tags: '<span class="ptag t-legendary">Monthly</span>', sub: '+1 training slot · +1 career slot · 25 Coins a day', foot: vip ? `Active · ${Math.ceil((a.vipUntil - C.now()) / D)} days left` : '30 days', btn: C.pill(vip ? '+30 days · $4.99' : '$4.99 / month', 'buy', 'vip') });
    const i = C.ppIdx(), act = C.ppActive();
    const pp = card({ cls: 'pp17', ico: ico({ spb60: 2 }), name: 'Program Pass', tags: `<span class="ptag t-legendary">${act ? `Day ${i + 1} of ${PPD}` : '30 days'}</span>`, r: act ? C.ppDay(i) : C.ppDay(0),
      sub: act ? `Today's share. VIP, Coach's Club and the Season Pass premium track are active.` : "30 days of VIP, Coach's Club and the Season Pass premium track, plus a share each day: 9,000 minutes of speed-ups, 1,500 Coins and 96 h of Booster $ in all.",
      foot: act ? `${PPD - i - 1} day${PPD - i - 1 === 1 ? '' : 's'} after today` : 'Claim daily for 30 days', btn: act ? (C.ppCanClaim() ? '<button class="btng17" data-act="ppclaim">Claim</button>' : '<button class="btng17" disabled>✔ Claimed today</button>') : C.pill('$19.99', 'ppbuy', '', { worth: C.valOf(ppTotal()) }) }).replace(/(<\/div><span class="itiles ktiles">)/, (_, x) => x + (act || !C.vTile ? '' : `<span class="itk">${C.vTile('30d', 2).replace('class="vtile"', 'class="ktile"')}</span>`));
    return `${cpp}${evc}${pp}${club}`; }

  const ITABS = [['packs', 'Packs'], ['crates', 'Crates'], ['builders', 'Builders'], ['slots', 'Slots'], ['kits', 'Kits']];
  const row3 = (name, keys, hint) => `<div class="pack"><div class="pkh">${ico(C.PACKS[keys[1]].r)}<b>${name}</b></div><p class="pdesc">${hint}</p><div class="r3_17">${keys.map((k, j) => `<div class="c3_17">${C.itemTiles(C.PACKS[k].r)}<small>${['Rare', 'Epic', 'Legendary'][j]}</small>${C.pill(C.PACKS[k].price, 'buypack', k)}</div>`).join('')}</div></div>`;
  function itemsHTML() { const a = C.acct(), L = C.lo();
    const chips = `<div class="chips17">${ITABS.map(([k, n]) => `<button class="${itTab === k ? 'on' : ''}" data-act="ittab" data-v="${k}">${n}</button>`).join('')}</div>`;
    let b = '';
    if (itTab === 'packs') b = ['packTrain', 'packRec', 'clinic'].map(k => { const P = C.PACKS[k]; return card({ ico: ico(P.r), name: esc(P.name), tags: `<span class="val17">×${C.valX(P.r, P.price)} value</span>`, r: P.r, btn: C.pill(P.price, 'buypack', k) }); }).join('');
    if (itTab === 'crates') b = row3('Booster Crates', ['crR', 'crE', 'crL'], 'Clubhouse output, sized when you open it') + row3('CP Crates', ['cpR', 'cpE', 'cpL'], "Coaches' Office CP output, sized when you open it");
    if (itTab === 'builders') b = C.builderPacksHTML();
    if (itTab === 'slots') b = card({ ico: ico({ spt60: 1 }), name: 'Extra training slot', sub: 'A permanent 3rd training-plan slot', btn: a.tslot3 ? owned('✔ Owned') : C.pill('$2.99', 'buy', 'tslot3') }) + card({ ico: ico({ tokens: 6 }), name: '6 Number Changes', sub: 'Give players the number they want', btn: C.pill('$0.99', 'buy', 'tokens') });
    if (itTab === 'kits') b = Object.keys(C.KITS).map(k => { const own = L.cos.includes('kit_' + k) || k === 'classic', wear = C.kit() === k;
      return card({ name: esc(C.KITS[k][1]), sub: wear ? 'Wearing now' : own ? 'Owned: tap to wear' : 'Changes how your team looks, nothing else', btn: wear ? owned('✔ Wearing') : own ? `<button class="btng17" data-act="kit" data-v="${k}">Wear</button>` : C.pill(C.KITS[k][2] || 'Free', 'kit', k) }); }).join('');
    return chips + b; }

  // Builder Packs in the new look (gold pill; in order)
  C.builderPacksHTML = () => { const nxt = C.nextBuilderPack(); return ['bp1', 'bp2', 'bp3'].map(k => { const P = C.PACKS[k], own = C.acct()['bq' + P.queue], can = nxt === k;
    return card({ ico: ico({ spb60: 1 }), name: esc(P.name), tags: `<span class="ptag">${['2nd', '3rd', '4th'][P.queue - 1]} builder, permanent</span>`, r: P.r, foot: own ? 'Owned' : can ? 'Adds a permanent builder' : 'After ' + C.PACKS[nxt].name, btn: own ? owned('✔ Owned') : can ? C.pill(P.price, 'buypack', k) : owned(P.price) }); }).join(''); };

  const storeTabs = () => { const on = C.boostOn && C.boostOn(); if (stTab === 'boost' && !on) stTab = 'deals'; const dot = { deals: C.car() && !giftDone() ? 1 : 0, boost: on ? C.boostReady() : 0, passes: C.ppCanClaim() ? 1 : 0, coins: C.spendReady(), items: 0 };
    return `<div class="bigtabs st17">${(on ? [['boost', 'Boost Week']] : []).concat([['deals', 'Deals'], ['passes', 'Passes'], ['coins', 'Coins'], ['items', 'Items']]).map(([k, n]) => `<button class="${stTab === k ? 'on' : ''}" data-act="sttab" data-v="${k}">${n}${dot[k] ? `<em>${dot[k]}</em>` : ''}</button>`).join('')}</div>`; };
  function storeHTML() { if (stTab === 'boost' && C.boostOn()) return C.boostHTML();
    const test = '<div class="test17">🧪 Test store. Purchases are simulated and no money is charged.</div>';
    const body = stTab === 'passes' ? passesHTML() : stTab === 'coins' ? coinsHTML() : stTab === 'items' ? itemsHTML() : dealsHTML();
    return test + (C.boostNote ? C.boostNote() : '') + body; }
  C.openStore = () => C.openStoreAt();

  // the Store tile / button red dot includes the gift, the Program Pass and spend rewards (where the game counts Store claims)
  if (C.loClaimable) { const o = C.loClaimable; C.loClaimable = () => o() + C.storeClaimable(); }
})(window.CFC);
