// SoccerU 1.32 (SCOPE_1.32 items 1-8): the Store's Deals tabs, limited packs that leave once bought, "You got" after every purchase,
// Coaching Points and bigger Booster $ on sale, and the 60-day limit on Coach's Club.
(function (C) {
  const A = C.ACTS, S = C.st17, esc = C.esc, full = C.full, D = 864e5;
  const TABS = [['today', 'Today'], ['build', 'Building'], ['coach', 'Coaches'], ['research', 'Research']]; let tab = 'today';
  A.dtab132 = v => { tab = v; C.ui.refresh(); const b = document.querySelector('.page .pgbody'); if (b) b.scrollTop = 0; };
  const hq = () => C.level('hq') || 0, rollWk = () => { const M = C.meta(); if (M.wk !== S.weekKey()) { M.wk = S.weekKey(); M.wbuy = {}; } return M; };
  const left = w => { const M = rollWk(); return Math.max(0, w.lim - ((M.wbuy || {})[w.id] || 0)); };
  const foot = w => w.lim === 1 ? '1 a week' : `${left(w)} left this week`;
  C.allIn132 = (t, s = 'New packs Monday') => `<div class="allin132"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#16a34a"/><path d="M6 12.500l4 4 8-8.500" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg><span>${t}<small>${s}</small></span></div>`;
  const hd = (t, s) => `<h3 class="jh">${t}${s ? ` <small class="tmrw17">${s}</small>` : ''}</h3>`, MON = 'new every Monday';
  const crateTile = (id, n) => `<span class="itiles ktiles"><span class="itk">${C.invTileHTML({ k: 'pk:' + id, n: n == null ? null : n, tier: 3 })}</span></span>`;
  // one family of packs: every size that can still be bought, in any order
  const fam = (html, ids, all) => { const d = document.createElement('div'); d.innerHTML = html; const L = [...d.querySelectorAll('.bp')].map((b, i) => { const w = C.WEEKLY.find(x => x.id === ids[i]); if (!w || !left(w)) return ''; const f = b.querySelector('.ft small'); if (f) f.textContent = foot(w); return b.outerHTML; }).join(''); return L || C.allIn132(all); };
  const three = L => `<div class="pack"><div class="r3_17">${L.map(([id, a]) => { const P = C.PACKS[id]; return `<div class="c3_17">${C.itemTiles(P.r)}<small>${esc(P.name.replace(/ ×3$/, ''))}</small><small class="amt132">${a}</small>${C.pill(P.price, 'buypack', id)}</div>`; }).join('')}</div></div>`;
  const tag = w => `<span class="ptag t-${w.tag.toLowerCase()}">${w.tag}</span>`;
  const today = () => { const dl = C.todayDeal(), wk = ['wk_rec', 'wk_med'].map(id => C.WEEKLY.find(w => w.id === id)).filter(w => w && left(w));
    const gift = `<div class="gift17">${S.ico(S.GIFT17)}<b>Free daily gift<small>A 15m speed-up · new every day</small></b>${S.giftDone() ? '<button class="btng17" disabled>✔ Claimed</button>' : '<button class="btng17" data-act="gift117">Claim</button>'}</div>`;
    const deal = C.dealBought() ? C.allIn132('Today’s deal bought', 'A new deal tomorrow') : S.card({ ico: S.ico(dl.r), name: "Today's deal: " + esc(dl.name), tags: `<span class="ptag">Daily</span><span class="off17">${S.pct(dl)}% off</span>`, r: dl.r, foot: '1 purchase a day', btn: C.pill(`<s>${dl.was}</s> ${dl.price}`, 'buydeal', '') });
    return S.feat() + gift + deal + hd('Weekly deals', `ends in ${S.left(S.wkEnd() - Date.now())}`) + (wk.map(w => S.card({ ico: `<span class="ico17">${crateTile(w.id)}</span>`, name: esc(w.name), tags: tag(w) + `<span class="val17">×${C.valX(w.r, w.price)} value</span>`, r: w.r, foot: foot(w), btn: C.pill(w.price, 'buyweekly', w.id) })).join('') || C.allIn132('All weekly deals bought')) + (C.piggyHTML ? C.piggyHTML() : ''); };
  const kits = () => { const L = C.WEEKLY.filter(w => w.kp && left(w)); return hd('Kit Parts', MON) + (L.map(w => S.card({ name: esc(w.name), tags: tag(w), r: w.r, foot: foot(w), btn: C.pill(w.price, 'buyweekly', w.id) })).join('') || C.allIn132('All Kit Parts packs bought')); };
  const strip = h => h.replace(/<h3[\s\S]*?<\/h3>/, '');
  const body = { today,
    build: () => hd('Building packs', MON) + fam(C.bpHTML(), C.BPACKS.map(p => p[0]), 'All Building packs bought') + hd('Booster $') + three([['crE', C.money(C.crateAmount('crb3', 'cash'))], ['crL', C.money(C.crateAmount('crb4', 'cash'))], ['crT', C.money(3 * C.crateAmount('crb4', 'cash'))]]),
    coach: () => (hq() < 10 ? hd('Coach packs') + '<p class="note">Coach packs open at Coaches’ Office Lv 10.</p>' : hd('Coach packs', MON) + fam(C.cpHTML28(), C.CPACKS28.map(p => p[0]), 'All Coach packs bought')) + kits() + (C.coachDeals122 ? C.coachDeals122() : ''),
    research: () => (C.level('lab') ? hd('Research packs', MON) + fam(C.rpHTML131(), C.RPACKS131.map(p => p[0]), 'All Research packs bought') : hd('Research packs') + '<p class="note">Build the Performance Lab to see these.</p>') + hd('Coaching Points') + three([['cpE', full(C.crateAmount('crp3', 'cp'))], ['cpL', full(C.crateAmount('crp4', 'cp'))], ['cpT', full(3 * C.crateAmount('crp4', 'cp'))]]) };
  C.deals132 = () => { rollWk(); const dot = S.giftDone() ? 0 : 1; return `<div class="chips17 dt132">${TABS.map(([k, n]) => `<button class="${tab === k ? 'on' : ''}" data-act="dtab132" data-v="${k}">${n}${k === 'today' && dot ? '<em></em>' : ''}</button>`).join('')}</div>${body[tab]()}`; };
  { const o = C.openStoreAt; C.openStoreAt = t => { const m = { build: 'build', coach: 'coach', research: 'research' }[t]; if (m) { tab = m; return o('deals'); } if (!t || t === 'deals') tab = C.keep132 || 'today'; C.keep132 = 0; return o(t); }; C.openDeals132 = t => { C.keep132 = t; C.openStoreAt('deals'); }; }

  // the picture and colors in each purchase popup: the pack's own crate
  { const o = C.buyPopup; C.buyPopup = x => { const P = C.PACKS[x.v], crate = x.act === 'buypack' && P && P.r && (P.queue || P.coach || Object.keys(P.r).length > 1) || x.act === 'buyweekly' && /^wk_/.test(x.v); return o(crate ? Object.assign({}, x, { pic: `<span class="pic17">${crateTile(x.v)}</span>` }) : x); }; }

  // ================= "You got" after every purchase (item 4) =================
  const WHERE = k => k === 'gold' ? 'In your Coins' : /^sp/.test(k) ? 'Inventory · Speed-ups' : /^cr/.test(k) ? (/^crc/.test(k) ? 'Inventory · Special' : 'Inventory · Resources') : /^xpc|^vpi|^cxp/.test(k) ? 'Inventory · Coach' : /^kitp/.test(k) ? 'Inventory · Gear' : /^hx_/.test(k) ? 'On the coach’s page' : /^hex/.test(k) ? 'Ready to use on any of those coaches' : k === 'sbk' ? 'Ready to use on a coach’s page' : k === 'rtk' ? 'Ready to use on Hire Coaches' : k === 'cash' || k === 'cp' ? 'Added to your total' : 'Inventory · Special';
  const line = (k, n, w) => `<div class="tl132">${`<span class="t44">${C.itemTiles({ [k]: n })}</span>`}<span>${C.XN[k] && C.XN[k][3] ? `${esc(C.rewardName(k))}${n > 1 ? ` ×${full(n)}` : ''}` : `${k === 'cash' ? C.money(n) : k === 'gold' || n > 1 || /^hx|^hex/.test(k) ? full(n) : ''} ${esc(C.rewardName(k) + (k === 'tokens' && n > 1 ? 's' : ''))}`}<small>${w}</small></span></div>`;
  C.youGot132 = (name, r, price, inPack) => { r = C.conv121(r || {}); const v = C.vipItems28(S.usd(price)), rows = Object.keys(r).map(k => line(k, r[k], inPack ? 'In the pack' : WHERE(k))).join('') + Object.keys(v).map(k => line(k, v[k], WHERE(k))).join('');
    C.ui.open('You got', () => `<div class="yg132"><b class="ygn132">${esc(name)}</b>${inPack ? '<p class="note">It’s in your Inventory, on the Special tab. Open it there to add these.</p>' : ''}${rows}<button class="btn full pri" data-act="back">OK</button></div>`, { popup: true }); };
  const after = () => { C.ui.refresh(); C.render(); };
  const packed = id => !!((C.meta().pk || {})[id] || {}).n;
  const cnt = id => ((C.meta().pk || {})[id] || {}).n || 0;
  A.buypack = v => { const P = C.PACKS[v], n0 = cnt(v), r0 = P && P.r ? Object.assign({}, P.r) : null, g0 = C.acct().gold, r = C.buyPack(v); if (r !== true) return C.toast(r === 'order' ? 'Builder Packs are bought in order' : 'Already bought');
    if (r0 && r0.gold && Object.keys(r0).length === 1) r0.gold = C.acct().gold - g0;   // the first-buy double Coins
    after(); if (r0) C.youGot132(P.name, r0, P.price, cnt(v) > n0); else C.toast('Purchase complete'); };
  A.buyweekly = v => { const w = C.WEEKLY.find(x => x.id === v), n0 = cnt(v), r = C.buyWeekly(v); if (r !== true) { after(); return C.toast('Already bought this week'); } after(); C.youGot132(w.name, w.r, w.price, cnt(v) > n0); };
  A.buydeal = () => { const dl = C.todayDeal(), id = 'deal_' + dl.name, n0 = cnt(id), r = C.buyDeal(); after(); if (r !== true) return C.toast('Already bought today'); C.youGot132(dl.name, dl.r, dl.price, cnt(id) > n0); };

  // ================= the $100 spend reward: one chest on the bar; its popup lists what is inside (item 8) =================
  C.bigChest132 = () => `<span class="itiles ktiles"><span class="itk">${C.kTile('gold', C.kArt.chest('gold'), '', null)}</span></span>`;
  A.spbig132 = () => C.ui.open('$100 spend reward', () => { const [m, r] = S.SPEND[3], s = S.sp(), got = s.got.includes(3), can = s.usd >= m && !got; return `<div class="yg132">${Object.keys(r).map(k => line(k, r[k], C.XN[k] && C.XN[k][3] ? 'Use on anything' : C.itemOne132(k))).join('')}${got ? C.allIn132('Claimed', 'Resets Monday') : `<button class="btn full pri ${can ? '' : 'off132'}" data-act="${can ? 'spbigget132' : 'why132'}" data-why="Spend $${(m - s.usd).toFixed(2)} more this week">Claim</button>`}</div>`; }, { popup: true });
  A.spbigget132 = () => { C.ui.back(); A.spclaim(3); };

  // ================= Coach's Club (items 6, 7): up to 60 days; the Program Pass's days are used first =================
  C.clubBought132 = () => { const a = C.acct(), now = C.now(); return Math.max(0, (a.vipUntil || 0) - Math.max(now, a.clubPP132 || 0)) / D; };
  C.clubOK132 = () => C.clubBought132() <= 30;
  C.clubText132 = () => { const a = C.acct(), b = Math.ceil(C.clubBought132()), p = Math.max(0, Math.ceil(((a.clubPP132 || 0) - C.now()) / D)), t = Math.ceil(((a.vipUntil || 0) - C.now()) / D); return t <= 0 ? '30 days' : p && C.isVip() ? `${p} day${p > 1 ? 's' : ''} from the Pass${b ? `, then ${b} bought` : ''}` : `Active · ${t} day${t > 1 ? 's' : ''} left`; };
  A.clubfull132 = () => C.toast(`You can hold up to 60 days. Buy again at 30 days or fewer.`);
  // a Program Pass already running when 1.32 starts: its remaining days are the Pass's
  { const o = C.render; C.render = (...a) => { try { const x = C.acct(); if (C.car() && x.clubPP132 === undefined) { const p = x.pp117; x.clubPP132 = p && C.ppActive() ? Math.min(x.vipUntil || 0, (p.at || C.now()) + 30 * D) : 0; C.save(); } } catch (e) { console.error(e); } return o(...a); }; }
})(window.CFC);
