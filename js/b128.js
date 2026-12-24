// SoccerU 1.28 (SCOPE_1.28): Coach XP Chests, VIP items, the four Coach packs, Missing Resources for Coach XP, the percentages beside each
// attack / defense setting, and moving a 1.27 save over. The match rules are in b123.js, engine.js and season.js (marked 1.28).
(function (C) {
  const A = C.ACTS, esc = C.esc, full = C.full, CO = C.CO, inv = () => C.meta().inv, hq = () => Math.max(1, Math.min(30, C.level('hq') || 1));
  const two = n => { const e = Math.pow(10, Math.max(0, Math.floor(Math.log10(n)) - 1)); return Math.round(n / e) * e; };
  const K = n => n >= 1e6 ? +(n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? (n < 1e4 ? +(n / 1e3).toFixed(1) : Math.round(n / 1e3)) + 'K' : String(n);

  // ---------- attack and defense settings: what each one does ----------
  C.mentTxt28 = i => { const [a, d] = C.MENTPC[i], s = x => (x > 0 ? '+' : '−') + Math.abs(x * 100) + '%'; return !a ? 'No change' : `${s(a)} attack · ${s(d)} defense`; };

  // ---------- art, from COACH_PACKS_MOCKUP_v2 (approved) ----------
  const O='stroke="#172033" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const PC=[['#9fb3c8','#4b6179','#253649'],['#7db7ff','#2563eb','#172f7a'],['#d6a8ff','#8b2fe0','#43107a'],['#fde58a','#e58a0b','#7a3606']];
const CC=[['#64748b','#e2e8f0','#94a3b8','#334155'],['#2563eb','#dbeafe','#60a5fa','#1d4ed8'],['#9333ea','#f3e8ff','#b66bf2','#7e22ce'],['#f59e0b','#fff7d6','#f7b733','#b45309']];
let gid=0;
const star=(x,y,s)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0-8 2.3-2.5 8-2.3 3.5 1.3 5 7 0 3.7-5 7-3.5 1.3-8-2.3-2.3-2.5Z" fill="#fff7c2" stroke="#92400e" stroke-width="1.6"/>`;
const bag=(t,cls='')=>{const [a,b,c]=PC[t],g='cbg'+(++gid);
 const clip=`<g transform="rotate(-14 46 44)"><rect x="24" y="12" width="44" height="62" rx="5" fill="#b7793f" ${O}/><rect x="30" y="20" width="32" height="50" rx="2" fill="#f8fafc"/><rect x="37" y="7" width="18" height="10" rx="3" fill="#cbd5e1" ${O}/><path d="M35 32c6-6 12 6 20 0M37 44l5 5M42 44l-5 5M50 46h7" stroke="#2563eb" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>`;
 const watch=`<g transform="translate(106 40)"><rect x="-5" y="-29" width="10" height="9" rx="2" fill="#94a3b8" ${O}/><circle r="20" fill="#e2e8f0" ${O}/><circle r="13" fill="#fff" stroke="#64748b" stroke-width="2"/><path d="M0 0V-9M0 0 6 4" stroke="#dc2626" stroke-width="2.8" stroke-linecap="round"/></g>`;
 const tablet=`<g transform="rotate(5 77 40)"><rect x="62" y="6" width="32" height="60" rx="5" fill="#1e293b" ${O}/><rect x="66" y="12" width="24" height="48" rx="2" fill="#16a34a"/><path d="M66 36H90" stroke="#fff" stroke-width="1.8"/><circle cx="78" cy="36" r="6" fill="none" stroke="#fff" stroke-width="1.8"/></g>`;
 const cup=`<g transform="translate(103 95) scale(.95)"><path d="M8 0H34V10C34 22 28 27 21 27S8 22 8 10Z" fill="#fde047" ${O}/><path d="M8 4H0C0 14 4 18 10 18M34 4H42C42 14 38 18 32 18" fill="none" ${O}/><path d="M18 27H24V33H31V38H11V33H18Z" fill="#f59e0b" ${O}/></g>`;
 const whistle=`<g transform="translate(29 112)"><path d="M-14-22C-6-30 6-26 8-14" fill="none" stroke="#dc2626" stroke-width="3.5"/><circle r="11" fill="#facc15" ${O}/><path d="M0-11H22V-2H10" fill="#facc15" ${O}/><circle r="4" fill="#854d0e"/></g>`;
 const rays=t===3?`<g fill="#fff" opacity=".32">${Array.from({length:12},(_,i)=>`<path transform="rotate(${i*30} 75 70)" d="M75 70 68-6H82Z"/>`).join('')}</g>`:'';
 return `<svg class="${cls}" viewBox="0 0 150 146"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>${rays}<ellipse cx="75" cy="134" rx="62" ry="7" fill="#000" opacity=".25"/>${clip}${t>0?watch:''}${t>1?tablet:''}<path d="M48 66C48 46 102 46 102 66" fill="none" stroke="#172033" stroke-width="10" stroke-linecap="round"/><path d="M48 66C48 46 102 46 102 66" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/><path d="M28 64H122C134 72 137 90 137 104C137 120 132 130 122 130H28C18 130 13 120 13 104C13 90 16 72 28 64Z" fill="url(#${g})" ${O}/><path d="M24 76H126" stroke="${c}" stroke-width="4" stroke-dasharray="5 4"/><path d="M36 64V130M114 64V130" stroke="${c}" stroke-width="7" opacity=".55"/><g transform="translate(75 103)"><path d="M0-21 18-10.500V10.500L0 21-18 10.500V-10.500Z" fill="${c}" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M0-12 3.500-4 12-3.500 5.500 2 7.500 10.500 0 5.800-7.500 10.500-5.500 2-12-3.500-3.500-4Z" fill="#fde047"/></g>${t>1?whistle:''}${t>2?cup+star(14,30,1.2)+star(138,34,1.1)+star(126,10,.8):''}</svg>`};
const xpArt=()=>`<g stroke="#172033" stroke-width="4" stroke-linejoin="round"><path d="M10 47V38C10 29 16 24 24 24H76C84 24 90 29 90 38V47Z" fill="#b45309"/><rect x="10" y="47" width="80" height="31" rx="3" fill="#92400e"/><path d="M25 24V78M75 24V78" stroke="#fde047" stroke-width="7"/><path d="M10 47H90"/><rect x="35" y="35" width="30" height="25" rx="5" fill="#fff7d6"/></g><text x="50" y="54.500" text-anchor="middle" font-family="Teko,sans-serif" font-weight="700" font-size="21" fill="#14532d">XP</text>`;

  // ================= Coach XP Chests: Purple holds a third of Gold, Blue 1/24; sized at your Coaches' Office level when opened =================
  C.xpChest28 = (k, L = hq()) => { const g = CO.chest[Math.max(1, Math.min(30, L))]; return k === 'xpc3' ? g : two(g / (k === 'xpc2' ? 3 : 24)); };
  const VIPP = { vpi1: 100, vpi2: 500, vpi3: 1000, vpi4: 2500 }, XPK = ['xpc1', 'xpc2', 'xpc3'];
  C.tile28 = (k, n) => /^xpc/.test(k) ? C.kTile({ xpc1: 'blue', xpc2: 'purple', xpc3: 'gold' }[k], xpArt, C.car() ? K(C.xpChest28(k)) : '', n)
    : C.vTile(K(VIPP[k]), { vpi1: 3, vpi2: 0, vpi3: 1, vpi4: 2 }[k]).replace('class="vtile"', 'class="ktile"').replace(/<\/svg>$/, n == null ? '</svg>' : `<text x="94" y="93" text-anchor="end" font-family="Teko" font-weight="600" font-size="33" fill="#fff" stroke="#0f172a" stroke-width="4" paint-order="stroke">${n}</text></svg>`);
  C.info28 = k => /^xpc/.test(k) ? `At your HQ level, each holds ${full(C.xpChest28(k))} Coach XP.` : `Adds ${full(VIPP[k])} VIP points when you use it.`;
  C.use28 = (k, n) => { const I = inv(); n = Math.min(n, I[k] || 0); if (!(n > 0)) return 0; I[k] -= n; let got;
    if (VIPP[k]) { got = VIPP[k] * n; C.toast(`+${full(got)} VIP points`); C.vipPts(got); } else { got = C.xpChest28(k) * n; I.cxp = (I.cxp || 0) + got; C.toast(`+${full(got)} Coach XP`); }
    C.save(); return got; };
  // the Inventory's Coach tab
  C.invCoach28 = add => { const I = inv(), one = k => C.rewardName(k).replace(/s$/, '');
    XPK.forEach((k, i) => add('coach', k, '', one(k), I[k], i + 2, C.info28(k), 'xpc'));
    Object.keys(VIPP).forEach(k => add('coach', k, '', one(k), I[k], 3, C.info28(k), 'vpi'));
    [['cxp', "Levels up your coaches. Used on a coach's page."], ['sbk', "Upgrades your coaches' skills. Used on a coach's page."], ['rtk', 'One hire on Hire Coaches.'], ['hexU', 'Promotes any Ultra coach you own.'], ['hexE', 'Promotes any Elite coach you own.'], ['hexP', 'Promotes any Pro coach you own.']]
      .forEach(([k, d]) => add('coach', k, '', C.rewardName(k), I[k], 3, d)); };

  // ================= VIP items: 100 points for each $1, in the fewest items =================
  C.vipItems28 = usd => { let p = C.vipPtsFor(usd); const r = {}; for (const k of ['vpi4', 'vpi3', 'vpi2', 'vpi1']) { const n = Math.floor(p / VIPP[k]); if (n) { r[k] = n; p -= n * VIPP[k]; } } return r; };
  const usdOf = p => { const m = String(p).replace(/<s>.*?<\/s>/g, '').match(/\$(\d+(?:\.\d\d)?)/); return m ? +m[1] : 0; };
  C.bare28 = r => C.itemTiles(r).replace(/^<span class="itiles ktiles">|<\/span>$/g, '');
  C.vipTiles28 = price => C.bare28(C.vipItems28(usdOf(price)));
  const line = C.itemLine122; C.itemLine122 = (k, n) => /^xpc/.test(k) ? `${full(n)} ${n > 1 ? C.rewardName(k) : C.rewardName(k).replace(/s$/, '')}<small>${K(C.xpChest28(k))} Coach XP each at your HQ level</small>` : line(k, n);
  const row = (tiles, txt) => `<div class="tr tr17"><span class="k">${tiles}<em>${txt}</em></span></div>`;
  { const o = C.buyPopup; C.buyPopup = x => { const u = usdOf(x.price); if (u) x = Object.assign({}, x, { body: (x.body || '') + row(C.itemTiles(C.vipItems28(u)), `${full(C.vipPtsFor(u))} VIP points<small>Use them from your Inventory</small>`) }); return o(x); }; }

  // ================= the four Coach packs (Store → Deals, from HQ 10, new every Monday) =================
  const PKS = [['cpk1', 'Coach Pack', '$4.99', 1, { gold: 500, hexU: 30, xpc3: 20, sbk: 10000 }, 'Elite'], ['cpk2', 'Pro Coach Pack', '$9.99', 1, { gold: 1000, hexU: 60, xpc3: 40, sbk: 20000 }, 'Elite'],
    ['cpk3', 'Elite Coach Pack', '$49.99', 1, { gold: 5000, hexU: 300, xpc3: 200, sbk: 100000 }, 'Epic'], ['cpk4', 'Ultra Coach Pack', '$99.99', 2, { gold: 10000, hexU: 600, xpc3: 400, sbk: 200000 }, 'Legendary']];
  C.CPACKS28 = PKS; C.WEEKLY.push(...PKS.map(p => ({ id: p[0], icon: '🧢', name: p[1], r: p[4], price: p[2], lim: p[3], tag: p[5], cp28: 1 })));
  const leftOf = p => { const M = C.meta(), n = M.wk === C.weekKey117() ? (M.wbuy || {})[p[0]] || 0 : 0; return Math.max(0, p[3] - n); };
  C.cpHTML28 = () => hq() < 10 ? '' : `<h3 class="jh" id="cps">Coach packs <small class="tmrw17">new every Monday</small></h3>` + PKS.map((p, t) => { const l = leftOf(p);
    return `<div class="bp cp28 ${l ? '' : 'out'}" style="--c:${CC[t][0]};--c1:${CC[t][1]};--c2:${CC[t][2]};--t:${CC[t][3]}"><div class="art">${bag(t)}</div><div class="bd"><h4>${p[1]}</h4><div class="tl">${C.bare28(p[4])}${C.vipTiles28(p[2])}</div><div class="ft"><small>${l} left of ${p[3]}</small>${l ? C.pill(p[2], 'buyweekly', p[0]) : '<button class="pill17 own" disabled><b>Sold out</b></button>'}</div></div></div>`; }).join('');
  { const o = C.buyPop117; C.buyPop117 = (a, id) => { const t = a === 'buyweekly' ? PKS.findIndex(p => p[0] === id) : -1; if (t < 0) return o(a, id); const p = PKS[t], r = p[4], l = leftOf(p); if (!l) { C.toast('Purchase limit reached this week'); return true; }
    C.buyPopup({ title: p[1], pic: bag(t, 'pa'), lv: `${l} left of ${p[3]} this week`, desc: 'Arrives in your Inventory.', price: p[2], act: 'buyweekly', v: id,
      body: `<div class="sh17">You get</div>${row(C.itemTiles({ gold: r.gold }), full(r.gold) + ' Coins')}${row(C.itemTiles({ hexU: r.hexU }), `${full(r.hexU)} Ultra Hexes<small>Promote any Ultra coach you own</small>`)}${row(C.itemTiles({ xpc3: r.xpc3 }), C.itemLine122('xpc3', r.xpc3))}${row(C.itemTiles({ sbk: r.sbk }), `${full(r.sbk)} Skill Books<small>Upgrade coaches’ skills</small>`)}` }); return true; }; }
  { const o = C.buyWeekly; C.buyWeekly = id => /^cpk/.test(id) && hq() < 10 ? 'limit' : o(id); }

  // ================= Missing Resources: not enough Coach XP =================
  const needOf = id => { const c = C.coach(id); return c ? CO.xp[c.level + 1] || 0 : 0; };
  // the chests to open: just enough, biggest first, then the smallest that covers what's left
  C.xpPlan28 = short => { const I = inv(), use = {}, left = {}; XPK.forEach(k => left[k] = I[k] || 0); let s = short;
    for (const k of ['xpc3', 'xpc2', 'xpc1']) { const n = Math.min(left[k], Math.floor(s / C.xpChest28(k))); if (n > 0) { use[k] = n; left[k] -= n; s -= n * C.xpChest28(k); } }
    if (s > 0) for (const k of XPK) if (left[k] > 0) { use[k] = (use[k] || 0) + 1; s -= C.xpChest28(k); if (s <= 0) break; }
    for (const k of XPK) while (use[k] > 0 && s + C.xpChest28(k) <= 0) { use[k]--; s += C.xpChest28(k); if (!use[k]) delete use[k]; }
    return { use, got: short - s }; };
  let pop = null;
  const missing = id => { pop = null; C.ui.open('Missing Resources', () => { const c = C.coach(id), need = needOf(id), have = inv().cxp || 0, short = Math.max(0, need - have), own = XPK.filter(k => inv()[k] > 0);
    const rows = own.map(k => { const n = Math.min(inv()[k], Math.max(1, Math.ceil(short / C.xpChest28(k))));
      return `<div class="mrw">${C.itemTiles({ [k]: inv()[k] })}<div><b>${C.rewardName(k).replace(/s$/, '')}</b><small>Owned: ${full(inv()[k])} · holds ${K(C.xpChest28(k))}</small></div>${pop === k && n > 1 ? `<span class="use28"><button class="btn sm2 pri" data-act="xpgo28" data-v="${id}|${k}|${n}">×${full(n)}</button><button class="btn sm2 pri" data-act="xpgo28" data-v="${id}|${k}|1">×1</button></span>` : `<button class="btn sm2 pri" data-act="${n > 1 ? 'xppop28' : 'xpgo28'}" data-v="${n > 1 ? k : `${id}|${k}|1`}">Use</button>`}</div>`; }).join('');
    return `<div class="mrhd"><p>Need <b class="short">${full(short)}</b> Coach XP to reach Lv ${c.level + 1}.</p><div class="bq-bar big"><i style="width:${Math.min(100, Math.round(have / need * 100))}%"></i><span>${full(have)} / ${full(need)}</span></div></div>
      ${rows || `<p class="note">You have no Coach XP Chests. They come from matches, the daily gift, Coaches' Office tasks, Hire Coaches and the Coach packs.</p>`}
      ${rows ? `<button class="btn full pri" data-act="xpall28" data-v="${id}" style="background:#16a34a">Replenish All</button>` : '<button class="btn full sec2" data-act="xpstore28">Store</button>'}`; }, { popup: true }); };
  { const o = C.openMissing; C.openMissing = (kind, need) => kind === 'cxp' ? missing(need) : o(kind, need); }
  const after = id => { if ((inv().cxp || 0) >= needOf(id) && C.ui.topTitle() === 'Missing Resources') C.ui.back(); pop = null; C.ui.refresh(); C.render(); };
  A.xppop28 = k => { pop = k; C.ui.refresh(); };
  A.xpgo28 = v => { const [id, k, n] = v.split('|'); C.use28(k, +n); after(id); };
  A.xpall28 = id => { const P = C.xpPlan28(Math.max(0, needOf(id) - (inv().cxp || 0))); let t = 0; for (const k in P.use) t += C.use28(k, P.use[k]); if (t) C.toast(`+${full(t)} Coach XP`); after(id); };
  A.xpstore28 = () => { C.ui.closeAll(); C.openStoreAt('deals'); };

  // ================= a 1.27 save =================
  // Coach XP held is worth the same number of chests as before (below HQ 10, the same share of a level)
  C.xpFactor28 = (L = hq()) => L >= 10 ? CO.chest[L] / CO.old127[L] : 20000 / 49000;
  const oNew = C.newCareer; C.newCareer = o => { const c = oNew(o); c.m128 = 1; C.meta().xp28 = 1; C.save(); return c; };
  { const o = C.load; C.load = () => { o(); try { C.db.careers.forEach(c => { if (c.m128) { if (c.myCol && c.sea && c.sea.teams && c.sea.teams[0]) c.sea.teams[0].col = c.college; return; } c.m128 = 1;
      if (c.sea && c.sea.teams && c.sea.teams[0]) c.sea.teams[0].col = c.college;   // 112 colleges joined the list, so your own college's number moved
      if (c.live) { delete c.live; c.liveGone28 = 1; } }); C.save(); } catch (e) { console.error('1.28 upgrade', e); } }; }   // a match in progress starts again under the new rules
  const news = () => { const c = C.car(), M = C.meta(); if (!M.xp28) { M.xp28 = 1; const f = C.xpFactor28(), I = M.inv || {}, cv = r => { if (r && r.cxp) r.cxp = Math.max(1, Math.round(r.cxp * f)); };
      M.xp28was = I.cxp || 0; cv(I); (M.inbox || []).forEach(x => { if (!x.claimed) cv(x.r); }); Object.values(M.pk || {}).forEach(e => cv(e.r)); C.save(); }
    if ((M.seenSys || (M.seenSys = [])).includes('128')) return; M.seenSys.push('128'); if (!((c.b && c.b.hq > 1) || (c.season || 1) > 1)) return C.save();
    const was = M.xp28was || 0; delete M.xp28was;
    C.mail('system', '🆕', 'What’s new in 1.28', `<b>Opponents:</b> each division has its own standard, with two strong and two weak teams in every conference, and every division has 12 teams. This starts with your next season; the one you are playing finishes as it began.<br><b>Matches:</b> the full difference in match power now counts. Attack and defense settings show what they do, and your coaches’ Style works the same at home and away.<br><b>Team research</b> follows the Performance Lab’s level. Everything you finished is kept.<br><b>Coach levels cost far less Coach XP,</b> and Coach XP now comes in Blue, Purple and Gold chests, sized when you open them. Your coaches keep their levels.${was ? ` The ${full(was)} Coach XP you held is now <b>${full(M.inv.cxp)}</b>, worth the same number of chests.` : ''}<br><b>Store:</b> four weekly Coach packs from Coaches’ Office Lv 10. Purchases now give VIP items to use from your Inventory; the points you have stay.${c.liveGone28 ? '<br><b>The match you were playing</b> starts again under the new rules.' : ''}`, null); delete c.liveGone28; C.save(); };
  { const o = C.render; C.render = (...a) => { try { if (C.car() && C.meta) news(); } catch (e) { console.error(e); } return o(...a); }; }
})(window.CFC);
