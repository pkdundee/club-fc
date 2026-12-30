// SoccerU 1.32 (SCOPE_1.32): approved icons instead of emoji, item art and names, button colors, Missing Resources, item popups,
// the boosts shown on time and cost, Totals, Recovery Kits and the Ultra recruit. The Store is in store132.js.
(function (C) {
  const A = C.ACTS, esc = C.esc, full = C.full, inv = () => C.meta().inv, app = () => document.getElementById('app') || document.body;
  const K = n => n >= 1e6 ? +(n / 1e6).toFixed(1) + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'K' : n >= 1e3 ? +(n / 1e3).toFixed(1) + 'K' : String(n);

  // ================= round Booster $ (item 14) =================
  C.kCash = (s = 18) => `<svg class="kcur" viewBox="0 0 100 100" width="${s}" height="${s}" aria-hidden="true"><circle cx="50" cy="50" r="42" fill="#22a35a" stroke="#14532d" stroke-width="7"/><text x="50" y="71" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="60" fill="#fff">$</text></svg>`;
  C.kLab132 = (s = 20) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#1d4ed8"/><g transform="translate(2.6 2.6) scale(.78)"><path d="M4.5 6.3c2.6-1.3 4.9-1.3 7.5 0v12c-2.6-1.3-4.9-1.3-7.5 0zM12 6.3c2.6-1.3 4.9-1.3 7.5 0v12c-2.6-1.3-4.9-1.3-7.5 0z" fill="#fff"/></g></svg>`;

  // ================= item art (items 10-13): kit bags, vouchers, pack crates, the Ultra recruit =================
  const O = 'stroke="#0f172a" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"', COL = { green: ['#4ade80', '#15803d'], blue: ['#60a5fa', '#1d4ed8'], purple: ['#c084fc', '#7e22ce'], gold: ['#fde047', '#c2760c'] };
  const starP = (x, y, r) => { let p = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; p += (i ? 'L' : 'M') + (x + q * Math.cos(a)).toFixed(1) + ' ' + (y + q * Math.sin(a)).toFixed(1); } return p + 'Z'; };
  const cp = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#14b8a6" stroke="#fff" stroke-width="2.2"/><path d="${starP(x, y + .6, r * .72)}" fill="#fff"/>`;
  const xp = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#dc2626" stroke="#fff" stroke-width="2.2"/><text x="${x}" y="${y + r * .5}" text-anchor="middle" font-family="Teko" font-weight="700" font-size="${r * 1.45}" fill="#fff">XP</text>`;
  const dl = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#16a34a" stroke="#fff" stroke-width="2.2"/><text x="${x}" y="${y + r * .55}" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="${r * 1.5}" fill="#fff">$</text>`;
  const bag = (c, b) => () => `<path d="M34 42c0-20 32-20 32 0" fill="none" stroke="#0f172a" stroke-width="8"/><path d="M34 42c0-20 32-20 32 0" fill="none" stroke="${COL[c][0]}" stroke-width="3.6"/><path d="M17 50c0-7 5-11 12-11h42c7 0 12 4 12 11v19c0 6-4 9-9 9H26c-5 0-9-3-9-9z" fill="${COL[c][1]}" ${O}/><path d="M22 47h56" stroke="#fff" stroke-width="2" stroke-dasharray="3 2.5" opacity=".8"/><path d="M31 40v38M69 40v38" stroke="${COL[c][0]}" stroke-width="4.5"/>${b(50, 60, 13)}`;
  const voucher = c => () => `<g transform="translate(2 8) scale(.96) rotate(-6 50 50)"><path d="M14 28h72v13a8 8 0 0 0 0 18v13H14V59a8 8 0 0 0 0-18z" fill="${COL[c][0]}" ${O}/><path d="M50 30v40" stroke="${COL[c][1]}" stroke-width="3" stroke-dasharray="4 4"/>${cp(33, 50, 13)}${dl(67, 50, 13)}</g>`;
  const card = (rot, op) => `<g transform="rotate(${rot} 50 80)"><rect x="28" y="14" width="44" height="60" rx="6" fill="${op ? '#fef3c7' : '#d9a441'}" stroke="#0f172a" stroke-width="2.4"/></g>`;
  const recruit = () => card(-13, 0) + card(13, 0) + card(0, 1) + `<rect x="32" y="18" width="36" height="52" rx="3.5" fill="#1e3a8a"/><circle cx="50" cy="38" r="8.6" fill="#fff"/><path d="M33 70c0-13 6.5-19 17-19s17 6 17 19z" fill="#fff"/><path d="${starP(50, 16, 9.5)}" fill="#fde047" stroke="#0f172a" stroke-width="2" stroke-linejoin="round"/>`;
  // the badge on a pack: what kind of pack it is
  const HAM = () => `<g transform="translate(12 12) scale(1.35)" stroke-linejoin="round"><path d="M-4.5 4.5L1.6-1.6" stroke="#fff" stroke-width="2.9" stroke-linecap="round"/><path d="M0-4.6L4.6 0 2.1 2.5-2.5-2.1Z" fill="#fff" stroke="#fff" stroke-width="1.7"/></g>`;
  const G = { build: ['#475569', HAM], builder: ['#d97706', HAM],
    research: ['#1d4ed8', c => `<path d="M4.5 6.3c2.6-1.3 4.9-1.3 7.5 0v12c-2.6-1.3-4.9-1.3-7.5 0zM12 6.3c2.6-1.3 4.9-1.3 7.5 0v12c-2.6-1.3-4.9-1.3-7.5 0z" fill="#fff"/><path d="M14.4 12.5l1.5 1.5 2.6-2.8" stroke="${c}" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`],
    recruit: ['#7c3aed', c => `<circle cx="6.3" cy="9" r="2.3" fill="#fff" opacity=".75"/><path d="M2.5 17.5c.3-3 1.8-4.8 3.8-4.8s3.5 1.8 3.8 4.8z" fill="#fff" opacity=".75"/><circle cx="17.7" cy="9" r="2.3" fill="#fff" opacity=".75"/><path d="M13.9 17.5c.3-3 1.8-4.8 3.8-4.8s3.5 1.8 3.8 4.8z" fill="#fff" opacity=".75"/><circle cx="12" cy="7.6" r="3" fill="#fff" stroke="${c}" stroke-width="1.2"/><path d="M6.8 19.5c.4-4 2.5-6.3 5.2-6.3s4.8 2.3 5.2 6.3z" fill="#fff" stroke="${c}" stroke-width="1.2"/>`],
    train: ['#ea580c', c => `<path d="M12 4l5 13.5H7z" fill="#fff"/><path d="M8.6 13.4h6.8" stroke="${c}" stroke-width="1.8"/><path d="M5 18.5h14" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`],
    med: ['#16a34a', () => '<path d="M9.3 4.5h5.4v4.8h4.8v5.4h-4.8v4.8H9.3v-4.8H4.5V9.3h4.8z" fill="#fff"/>'],
    coach: ['#b91c1c', () => '<path d="M5 15.5c0-4.6 3-7.6 7-7.6s7 3 7 7.6z" fill="#fff"/><path d="M4 16.2h12.5c2.200 0 4 .8 4.800 2.100H4z" fill="#fff"/><path d="M12 7.900V6" stroke="#fff" stroke-width="2" stroke-linecap="round"/>'],
    star: ['#0f766e', () => `<path d="${starP(12, 12.4, 8)}" fill="#fff"/>`] };
  const crate = c => { const f = C.kArt.chest(c); return typeof f === 'function' ? f : () => f; };
  const packArt = (c, g) => () => { const [bg, gl] = G[g] || G.star; return crate(c)() + `<circle cx="50" cy="53.2" r="15.6" fill="#0f172a" opacity=".4"/><circle cx="50" cy="52" r="15.6" fill="#fff"/><circle cx="50" cy="52" r="13.8" fill="${bg}"/><g transform="translate(${50 - 12 * .92} ${52 - 12 * .92}) scale(.92)">${gl(bg)}</g>`; };
  let uid = 0;
  const coachArt = k => () => { const id = 'cp132' + (++uid), g = C.car() && C.car().gender === 'w' ? 'w' : 'm'; return `<clipPath id="${id}"><rect x="1" y="1" width="98" height="95" rx="7"/></clipPath><image href="img/coaches/${k}_${g}_p.webp" x="-6" y="-9" width="112" height="112" clip-path="url(#${id})"/><g transform="translate(0 58) scale(.42)">${crate('gold')()}</g>`; };
  // [color, badge] of a pack, from its price and what it is
  const usdOf = p => +(/\$(\d+(?:\.\d\d)?)/.exec(String(p || '').replace(/<s>.*?<\/s>/g, '')) || [0, 0])[1];
  C.packLook132 = id => { const w = (C.WEEKLY || []).find(x => x.id === id) || C.PACKS[id] || {}, u = usdOf(w.price), c = w.queue ? ['green', 'blue', 'purple'][w.queue - 1] : u >= 99 ? 'gold' : u >= 49 ? 'purple' : u >= 9 ? 'blue' : 'green';
    const g = w.queue ? 'builder' : /^bpk|build/i.test(id) ? 'build' : /^rpk/.test(id) ? 'research' : /^cpk|coach|clinic|^xp$/i.test(id) ? 'coach' : /rec$/.test(id) && id !== 'packRec' ? 'recruit' : /train/i.test(id) ? 'train' : /med|packRec/.test(id) ? 'med' : 'star'; return [c, g]; };
  const OLDT = C.invTileHTML, CRC = ['green', 'green', 'blue', 'purple', 'gold'];
  C.invTileHTML = x => { const k = x.k, n = x.n; let m;
    if (k === 'crate') return C.kTile('green', bag('green', dl), '$5K', n);
    if ((m = /^cr([bp])(\d)$/.exec(k))) return C.kTile(CRC[m[2]], bag(CRC[m[2]], m[1] === 'p' ? cp : dl), C.CRH[k] + 'h', n);
    if (/^crc/.test(k)) { const c = k === 'crc4' ? 'gold' : 'blue'; return C.kTile(c, voucher(c), C.CRH[k] + 'h', n); }
    if (k === 'rare') return C.kTile('gold', recruit, '', n);
    if (/^pk:/.test(k)) { const id = k.slice(3), P = C.PACKS[id]; if (P && P.coach) return C.kTile('gold', coachArt(P.coach), '', n); const [c, g] = C.packLook132(id); return C.kTile(c, packArt(c, g), P && P.queue ? ['I', 'II', 'III'][P.queue - 1] : '', n); }
    if (C.XN[k] && C.XN[k][3]) { const mm = C.XN[k][2]; return C.kTile(mm >= 720 ? 'gold' : mm >= 60 ? 'purple' : mm >= 15 ? 'blue' : 'green', C.kArt.chev({ g: '', b: 'build', r: 'research', t: 'train' }[C.XN[k][3]] || ''), mm >= 60 ? mm / 60 + 'h' : mm + 'm', n); }   // item 12
    return OLDT(x); };
  { const o = C.tile28; C.tile28 = (k, n) => /^xpc/.test(k) ? (c => C.kTile(c, bag(c, xp), C.car() ? K(C.xpChest28(k)) : '', n))({ xpc1: 'blue', xpc2: 'purple', xpc3: 'gold' }[k]) : o(k, n); }
  Object.keys(C.XN).forEach(k => C.XN[k][0] = '');   // no emoji beside an item's name: its tile is the icon

  // ---------- item names and lines in purchase popups ----------
  { const o = C.itemLine122; C.itemLine122 = (k, n) => { const m = /^cr([bpc])(\d)$/.exec(k);
    return m ? `${C.XN[k][1]}${n > 1 ? ` ×${full(n)}` : ''}<small>${C.CRH[k]} hours of ${{ b: 'Booster $', p: 'Coaching Points', c: 'Booster $ or Coaching Points' }[m[1]]} each, sized when you open it</small>`
      : k === 'rare' ? `${n > 1 ? n + ' ' : ''}Ultra recruit${n > 1 ? 's' : ''}<small>Choose 1 of 3 players, 5 above your XI’s average</small>` : /^xpc/.test(k) ? `${C.rewardName(k)}${n > 1 ? ` ×${full(n)}` : ''}<small>${K(C.xpChest28(k))} Coach XP each at your HQ level</small>` : o(k, n); }; }

  // ================= item popups (item 13): the item's own tile, its name once, one line =================
  const ONE = { gold: 'Finish timers, coaching searches and more. Shared by all your careers.', cash: 'Pays for buildings, research and recruiting.', cp: 'Pays for research in the Performance Lab.', kit: 'Gives one player +25 Freshness.', tokens: 'Gives a player the shirt number they want.',
    rare: 'Choose 1 of 3 players, each rated 5 above your XI’s average.', gear: 'Used in the Technology Lab.', pts: 'Fills today’s Daily Task track.' };
  C.itemOne132 = k => { const X = C.XN[k]; if (ONE[k]) return ONE[k];
    if (X && X[3]) { const t = X[2] >= 60 ? `${X[2] / 60} hour${X[2] > 60 ? 's' : ''}` : `${X[2]} minute${X[2] > 1 ? 's' : ''}`; return `Takes ${t} off ${{ g: 'any building, research, training or crafting', b: 'a building', r: 'research', t: 'training' }[X[3]]}.`; }
    if (C.CRH[k]) return /^crc/.test(k) ? `Choose ${full(C.crateAmount(k, 'cp'))} Coaching Points or ${C.money(C.crateAmount(k, 'cash'))} Booster $.` : /^crp/.test(k) ? `Holds ${full(C.crateAmount(k, 'cp'))} Coaching Points at your level.` : `Holds ${C.money(C.crateAmount(k, 'cash'))} Booster $ at your level.`;
    if (k === 'crate') return 'Holds $5,000 Booster $.'; if (/^xpc|^vpi/.test(k)) return C.info28(k);
    const i = C.itemInfo(k); return String(i[2] || '').replace(/^[^:.]{2,24}: ?/, '').replace(/^./, c => c.toUpperCase()); };
  A.itemdet = v => { const [k, n] = String(v).split('|'), nm = C.rewardName(k), q = +n || 1, bigN = ['gold', 'cash', 'cp', 'cxp', 'sbk', 'pts'].includes(k);
    C.ui.open(nm, () => `<div class="item132"><span class="it132">${C.itemTiles({ [k]: q })}</span>${q > 1 && !bigN ? `<b>×${full(q)}</b>` : bigN ? `<b>${k === 'cash' ? C.money(q) : full(q)}</b>` : ''}<p>${C.itemOne132(k)}</p></div>`, { popup: true }); };

  // ================= emoji in the game's text become the approved icons (item 15) =================
  const kb = k => s => C.kBadge(k, s), i1 = k => s => C.I131[k](s), i2 = k => s => C.I132[k](s), ti = e => s => C.taskIco(e, s);
  const ring = (c, k) => s => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><circle cx="12" cy="12.9" r="11" fill="#0f172a" opacity=".35"/><circle cx="12" cy="12" r="11" fill="${c}"/><g transform="translate(3.6 3.6) scale(.7)">${C.kRingG[k]}</g></svg>`;
  const hurt = i1('injury'), cal = kb('events'), msg = kb('inbox'), book = s => C.kLab132(s), ok = ti('🎯'), clock = s => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><circle cx="12" cy="13" r="10" fill="#fde047" stroke="#a16207" stroke-width="2"/><circle cx="12" cy="13" r="7" fill="#fff"/><path d="M12 9v4.400l2.800 1.800" stroke="#0f172a" stroke-width="1.800" fill="none" stroke-linecap="round"/></svg>`;
  const crown = s => C.I132.captain(s), mor = v => s => C.kMorale(v, s), sk = k => s => C.kSkill(k, s), tkt = s => `<svg viewBox="0 0 100 100" width="${s}" height="${s}" aria-hidden="true">${typeof C.kArt.ticket === 'function' ? C.kArt.ticket() : C.kArt.ticket}</svg>`, power = s => C.kPow ? C.kPow(s) : kb('match')(s);
  const lock = s => (C.kStatus.Locked || '').replace('class="kst"', `class="kst" style="width:${s}px;height:${s}px"`);
  const MAP = {}, put = (es, f) => [...es.split(' ')].forEach(e => MAP[e.replace(/\uFE0F/g, '')] = f);
  put('💵 💰', s => C.kCash(s)); put('🪙', s => C.kCoin(s)); put('📋 🔬 📗 📕 📖 📜 📄 💡 🧪 🧠', book); put('📊 🎞 🎬 🏳', ring('#334155', 'report')); put('🏆 🥇 🎖', s => C.I131.cup('league', s * 1.05)); put('🏛 🏠 🏟', kb('campus')); put('🎁 🎉 📅 🗓 🔔 🥂', cal);
  put('🔨 🏗 👷 🔧 ⛏', ti('🔨')); put('🏋 💪', ti('🏋️')); put('🔒', lock); put('🎓 🏫 📚', i1('aid')); put('⭐ 🌟 ✨ 🏅', i1('rep')); put('⏩ 🚀', ti('⏩')); put('⚽', i1('goal')); put('🧴 🧰', s => `<span class="kitem132">${C.KITT()}</span>`);
  put('👕 🎽 👟 🎨 🪑', kb('squad')); put('🆕 📣 📢', ring('#3b82f6', 'info')); put('🚪', i1('portal')); put('⚡', power); put('📦 🎒 🧾', i1('store')); put('🧢 ☕ 🧩', kb('staff')); put('✉ 📨 ✍ 🤝 🌱', kb('recruit')); put('⏱ ⏳', clock); put('🎯 ✅ 👍 🙌 👏', ok);
  put('😀 🙂 😄 ❤ 👋', mor(90)); put('😐 🤔 😴', mor(60)); put('🙁 😟 😠 💔', mor(20)); put('🎫 🎟', tkt); put('🧑‍🏫 🎼', kb('staff')); put('🧑 👤 👥', i2('profile')); put('📈 🪜 🔙', ring('#22c55e', 'up')); put('📉', i1('off')); put('⬆', i1('on')); put('⬇', i1('off'));
  put('🩺', s => C.PHYS(s)); put('🩹 🤕 🤒 🦵 🦶 🦴 🫁', hurt); put('🔁 🌀 🎲', i1('swap')); put('🔄', i2('refresh')); put('🔩', i1('gear')); put('🚌 🚚 ✈ 🚶', i1('bus')); put('💼 🧳', i1('job')); put('👑', kb('store')); put('🅲', crown); put('🏁 ⚔', kb('match')); put('⚠', i2('warning')); put('🔍 👀 📡', i1('scout'));
  put('🔥', i1('streak')); put('🧤', sk('glove')); put('🛡 🧱', sk('defending')); put('🥅', i1('pens')); put('🏕 🥾', i2('camp')); put('🌍 🗺 🧭 📍', i2('map')); put('🟨', i1('yellow')); put('🟥', i1('red')); put('📻 📺', i1('tv')); put('⏸', i2('pause')); put('⏭', i2('skip')); put('💬 🗣', i2('talk')); put('➕', i1('slot'));
  put('⚙', i2('settings')); put('🔊', i2('soundon')); put('🔇', i2('soundoff')); put('❌', i2('remove')); put('🗑', i2('remove')); put('✏', i2('edit')); put('❓', i2('help')); put('🐷', i1('piggy')); put('🅰', i1('assist')); put('🥗', s => C.kDrop(s)); put('☀', i2('clear')); put('🌤', i2('mild')); put('🌧', i2('rain')); put('🌬', i2('wind')); put('🌙', i2('night')); put('🚩', i1('set0') || kb('tactics')); put('📼', kb('squad'));
  MAP['🚩'] = kb('tactics'); MAP['🎙'] = MAP['⚖'] = MAP['👉'] = () => '';
  const RX = /(?:🧑‍🏫|[\u{1F172}\u{1F170}\u{1F195}\u{1F300}-\u{1F5FF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{1F7E0}-\u{1F7EB}\u{1F900}-\u{1FAFF}\u{23E9}-\u{23FA}\u{231A}\u{231B}\u{2600}-\u{2604}\u{260E}\u{2615}\u{2693}-\u{26FF}\u{2705}\u{2708}-\u{270F}\u{274C}\u{2753}\u{2764}\u{2795}\u{2B06}\u{2B07}\u{2B22}\u{25B6}\u{2B50}])(?:[\uFE0E\uFE0F]|[\u{1F3FB}-\u{1F3FF}])?/gu;
  // Hexes keep the color of their text
  MAP['⬢'] = s => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><path d="M12 2l8.700 5v10L12 22l-8.700-5V7z" fill="currentColor" stroke="#0f172a" stroke-width="1.600" stroke-linejoin="round"/></svg>`;
  // the play arrow: some phones have no text version of it and draw a "?"
  MAP['▶'] = s => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><path d="M6.500 4.500v15L19 12z" fill="currentColor"/></svg>`;
  C.em132 = (e, s = 20) => { const f = MAP[e.replace(/[\uFE0E\uFE0F]|[\u{1F3FB}-\u{1F3FF}]/gu, '')]; if (!f) return null; try { return f(s); } catch (x) { return null; } };
  C.EMRX132 = RX;
  const skip = el => !el || el.closest('svg,script,style,textarea,option,select,.noem132');
  const fixText = t => { const v = t.data; RX.lastIndex = 0; if (!v || !RX.test(v) || skip(t.parentElement)) return; let out = '', last = 0, hit = 0; RX.lastIndex = 0;
    for (const m of v.matchAll(RX)) { const h = C.em132(m[0]); if (h == null) continue; hit = 1; out += esc(v.slice(last, m.index)) + (h ? `<i class="em132">${h}</i>` : ''); last = m.index + m[0].length; if (!h && v[last] === ' ') last++; }
    if (!hit) return; const d = document.createElement('span'); d.innerHTML = out + esc(v.slice(last)); t.replaceWith(...d.childNodes); };

  // ================= buttons (item 16) =================
  // Cancel and decline are red; a button that can't be used stays tappable, in mid-gray, and says why.
  const NO = /^\W*(Cancel|Decline|Reject|Discard|Not now|No thanks)\W*$/i, STATE = /(claimed|owned|bought|active|wearing|unlocked|premium|advanced|pack \d|sold out|held|injured)\b/i, WHY = 'button.btn,.uc .bt button,button.pill17,button.b9,button.big8,button.btng17,button.mbtn,button.claimall17,button.cta2';
  const whyOf = b => { if (b.dataset.why) return b.dataset.why; const uc = b.closest('.uc'), t = (b.textContent || '').trim();
    if (uc) { const bad = uc.querySelector('.cr.bad .ct'); if (bad) return `Not enough yet: ${bad.textContent.trim().replace(/\s+/g, ' ')}`; const o = uc.querySelector('.orig span'); if (o && o.textContent.trim()) return o.textContent.trim(); }
    if (/claim all/i.test(t)) return 'Nothing to claim yet'; if (/claim/i.test(t)) return 'Not ready to claim yet'; if (/delete/i.test(t)) return 'Nothing to delete'; if (/sign|recruit/i.test(t)) return 'Your roster is full'; if (/^[\W▲▼]*$/.test(t)) return ''; return 'Not available yet'; };
  A.why132 = (v, el) => { const w = el ? whyOf(el) : ''; if (w) C.toast(esc(w)); };
  const fixBtn = b => { if (!b.matches || !b.matches('button')) return; const t = (b.textContent || '').trim();
    if (NO.test(t) && !b.classList.contains('no132')) b.classList.add('no132');
    if (b.disabled && b.matches(WHY) && !STATE.test(t) && !/✔/.test(t)) { b.disabled = false; b.classList.add('off132'); b.setAttribute('aria-disabled', 'true'); if (b.dataset.act) b.dataset.was = b.dataset.act; b.dataset.act = 'why132'; delete b.dataset.cc; } };
  const sweep = n => { if (n.nodeType === 3) return fixText(n); if (n.nodeType !== 1 || n.namespaceURI !== 'http://www.w3.org/1999/xhtml') return;
    if (n.tagName === 'BUTTON') fixBtn(n); else n.querySelectorAll && n.querySelectorAll('button').forEach(fixBtn);
    RX.lastIndex = 0; if (!RX.test(n.textContent)) return; const w = document.createTreeWalker(n, 4), L = []; while (w.nextNode()) L.push(w.currentNode); L.forEach(fixText); };
  C.sweep132 = sweep;
  new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') fixText(m.target); else m.addedNodes.forEach(sweep); } }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  if (document.body) sweep(document.body);

  // ================= a half-second pause after Finish Now and other quick spends, so a double tap never spends twice =================
  let hold = 0; C.hold132 = (ms = 500) => hold = Date.now() + ms;
  document.addEventListener('click', e => { if (Date.now() < hold && e.isTrusted !== undefined && e.target.closest && e.target.closest('.uc .bt button,.mr132 button,.pop .btn')) { e.stopPropagation(); e.preventDefault(); } }, true);

  // ================= time and cost before your boosts (items 26) =================
  const bare = f => { const v = C.vipB, e = C.ecoV; C.vipB = () => 0; C.ecoV = () => 0; try { return f(); } finally { C.vipB = v; C.ecoV = e; } };
  const pct = (a, b) => a > b && a > 0 ? Math.round((1 - b / a) * 1000) / 10 : 0, tag = (p, src) => p >= .1 ? `<button class="cut132" data-act="cut132" data-v="${esc(src)}">−${p}%</button>` : '';
  const srcs = (eco, name, vip) => { const L = [], e = eco ? C.ecoV(eco) : 0, v = vip ? C.vipB(vip) : 0; if (e) L.push(`${name} research: −${Math.round(e * 1000) / 10}%`); if (v) L.push(`VIP ${C.vipLv()}: ${Math.round(v * 100)}% faster`); return L.join('|'); };
  A.cut132 = v => C.ui.open('Your boosts', () => `<div class="cuts132">${String(v).split('|').filter(Boolean).map(t => { const i = t.lastIndexOf(':'); return `<div class="srow"><span>${esc(t.slice(0, i))}</span><b>${esc(t.slice(i + 1).trim())}</b></div>`; }).join('')}</div>`, { popup: true });
  C.orig132 = (kind, key, to) => { const T = { r: () => C.pbTime(key, to), b: () => C.timeOf(key, to) }[kind], b = bare(T), n = T(); return `Original Time: ${C.dur(b)}${tag(pct(b, n), srcs(kind === 'r' ? 'rt' : 'bt', kind === 'r' ? 'Research Time' : 'Build Time', kind === 'r' ? 'research' : 'build'))}`; };
  // training: the time before the Training Ground, research, your development coach and VIP; the cut opens where the speed comes from
  C.trOrig132 = (p, f, tm) => { const n = C.planTime(p, f), b = f.startsWith('pos:') ? 7200 : 1200 + 40 * (p.a[f] || 40), c = pct(b, n); return c < .1 ? '' : `<div class="gp8"><span>Original Time</span><b class="ink8">${tm(b)}<button class="cut132" data-act="trspeed131" data-v="${p.id}">−${c}%</button></b></div>`; };
  C.origT132 = (p, f) => { const b = bare(() => C.planTime(p, f)), n = C.planTime(p, f); return `Original Time: ${C.dur(b)}${tag(pct(b, n), srcs('', '', 'train'))}`; };
  C.costH132 = kind => { const e = C.ecoV(kind === 'r' ? 'rc' : 'bc'), p = Math.round(e * 1000) / 10; return `<div class="costh">Cost${tag(p, `${kind === 'r' ? 'Research Cost' : 'Build Cost'} research: −${p}%`)}</div>`; };

  // ================= Missing Resources (items 21-24) =================
  const kindName = { cp: 'Coaching Points', cash: 'Booster $', cxp: 'Coach XP' }, XPK = ['xpc1', 'xpc2', 'xpc3'];
  const KEYS = { cp: ['crp1', 'crp2', 'crp3', 'crp4', 'crc2', 'crc4'], cash: ['crate', 'crb1', 'crb2', 'crb3', 'crb4', 'crc2', 'crc4'], cxp: XPK };
  const gives = (k, kind) => kind === 'cxp' ? C.xpChest28(k) : k === 'crate' ? 5000 : C.crateAmount(k, kind);
  const useN = (k, kind, n) => { let t = 0; if (kind === 'cxp') { const a = Math.min(n, inv()[k] || 0); return a ? C.use28(k, a) : 0; } for (let i = 0; i < n; i++) t += k === 'crate' ? (C.openCrate() ? 5000 : 0) : C.openCrateX(k, kind); return t; };
  const haveOf = kind => kind === 'cxp' ? inv().cxp || 0 : C.car()[kind];
  const show = (kind, n) => kind === 'cash' ? C.money(n) : n >= 1e5 ? K(n) : full(n);
  C.steps132 = n => n >= 100 ? [100, 10, 1] : n > 10 ? [n, 10, 1] : n > 1 ? [n, 1] : [1];   // largest on the left, 1x always on the right
  C.fill132 = (kind, short) => { const I = inv(), ks = KEYS[kind].filter(k => I[k] > 0).sort((a, b) => (/^crc/.test(a) - /^crc/.test(b)) || gives(b, kind) - gives(a, kind)), use = {}; let s = short;
    for (const k of ks.filter(k => !/^crc/.test(k)).concat(ks.filter(k => /^crc/.test(k)))) { const n = Math.min(I[k], Math.floor(s / gives(k, kind))); if (n > 0) { use[k] = n; s -= n * gives(k, kind); } }
    if (s > 0) { const L = ks.filter(k => (use[k] || 0) < I[k]).sort((a, b) => (/^crc/.test(a) - /^crc/.test(b)) || gives(a, kind) - gives(b, kind)); for (const k of L) while (s > 0 && (use[k] || 0) < I[k]) { use[k] = (use[k] || 0) + 1; s -= gives(k, kind); } }
    for (const k of ks.slice().sort((a, b) => gives(a, kind) - gives(b, kind))) while (use[k] > 0 && s + gives(k, kind) <= 0) { use[k]--; s += gives(k, kind); if (!use[k]) delete use[k]; }
    return { use, got: short - s }; };
  const holds = (r, ks) => Object.keys(C.conv121 ? C.conv121(r || {}) : r || {}).some(k => ks.includes(k));
  C.packsWith132 = ks => Object.keys(C.meta().pk || {}).filter(id => C.meta().pk[id].n > 0 && holds(C.meta().pk[id].r, ks));
  const packRow = id => { const e = C.meta().pk[id]; return `<div class="mrw r132"><span class="t132">${C.invTileHTML({ k: 'pk:' + id, n: e.n, tier: 3 })}</span><div><b>${esc(e.name)}</b><small>Not opened yet</small></div><span class="bts132"><button class="btn sm2 blu132" data-act="popen132" data-v="${id}">Open</button></span></div>`; };
  A.popen132 = id => { const e = (C.meta().pk || {})[id]; if (!e || !(e.n > 0)) return; C.hold132(); e.n--; C.giveReward(e.r); C.save(); C.toast(`${esc(e.name)} opened`); C.ui.refresh(); C.render(); };
  // for sale: cheapest first
  const sale = kind => { const L = [], left = w => w.lim - ((C.meta().wk === C.weekKey117() ? (C.meta().wbuy || {})[w.id] : 0) || 0), hq = C.level('hq');
    if (kind !== 'cxp') (kind === 'cp' ? ['cpE', 'cpL', 'cpT'] : ['crE', 'crL', 'crT']).forEach(id => { const P = C.PACKS[id]; if (P) { const k = Object.keys(P.r)[0]; L.push([usdOf(P.price), C.itemTiles(P.r), P.name, show(kind, gives(k, kind) * P.r[k]), P.price, 'buypack', id]); } });
    C.WEEKLY.filter(w => holds(w.r, KEYS[kind]) && left(w) > 0 && (!/^cpk/.test(w.id) || hq >= 10) && (!/^rpk/.test(w.id) || C.level('lab'))).forEach(w => { const amt = Object.keys(w.r).filter(k => KEYS[kind].includes(k) && !/^crc/.test(k)).reduce((s, k) => s + gives(k, kind) * w.r[k], 0); L.push([usdOf(w.price), `<span class="itiles ktiles"><span class="itk">${C.invTileHTML({ k: 'pk:' + w.id, n: null, tier: 3 })}</span></span>`, w.name, show(kind, amt) + (kind === 'cash' ? '' : ' ' + { cp: 'CPs', cxp: 'XP' }[kind]) + ' and more', w.price, 'buyweekly', w.id]); });
    return L.sort((a, b) => a[0] - b[0]).map(x => `<div class="mrw r132"><span class="t132">${x[1]}</span><div><b>${esc(x[2])}</b><small>${x[3]}</small></div>${C.pill(x[4], x[5], x[6])}</div>`).join(''); };
  let MR = null;
  const need = () => MR.kind === 'cxp' ? (c => c ? C.CO.xp[c.level + 1] || 0 : 0)(C.coach(MR.id)) : MR.need;
  const missHTML = () => { const { kind } = MR, n = need(), have = haveOf(kind), short = Math.max(0, n - have), I = inv(), own = KEYS[kind].filter(k => I[k] > 0).sort((a, b) => (/^crc/.test(a) - /^crc/.test(b)) || gives(a, kind) - gives(b, kind)), pk = C.packsWith132(KEYS[kind]);
    const head = n ? `<div class="mrhd"><p>${short ? `Need <b class="short">${show(kind, short)}</b> ${kindName[kind]}${kind === 'cxp' ? ` to reach Lv ${C.coach(MR.id).level + 1}` : ' to proceed'}.` : 'You have enough now.'}</p><div class="bq-bar big"><i style="width:${Math.min(100, Math.round(have / n * 100))}%"></i><span>${show(kind, have)} / ${show(kind, n)}</span></div></div>` : `<div class="mrhd"><p>You have <b>${show(kind, have)}</b> ${kindName[kind]}.</p></div>`;
    const rows = own.map(k => `<div class="mrw r132"><span class="t132">${C.itemTiles({ [k]: I[k] })}</span><div><b>${esc(C.rewardName(k))}</b><small>${show(kind, gives(k, kind))} each</small></div><span class="bts132">${C.steps132(I[k]).map(q => `<button class="btn sm2 blu132" data-act="mruse132" data-v="${k}|${q}">${q}x</button>`).join('')}</span></div>`).join('') + pk.map(packRow).join('');
    const buy = !rows || !n ? sale(kind) : '';
    return `<div class="mr132">${head}${rows}${own.length && short ? '<button class="btn full rep132" data-act="mrall132">Replenish All</button>' : ''}${buy ? `<div class="mrs132">${rows ? 'Get more' : 'Get some'}</div>${buy}` : ''}${kind === 'cp' ? `<button class="btn full blu132" data-act="mrhq132">Go to the Coaches’ Office</button>` : ''}</div>`; };
  const openM = o => { MR = o; C.ui.open(o.need || o.id ? 'Missing Resources' : kindName[o.kind], missHTML, { popup: true }); };
  { const o = C.openMissing; C.openMissing = (kind, n) => kind === 'cp' || kind === 'cash' ? openM({ kind, need: +n || 0 }) : kind === 'cxp' ? openM({ kind, id: n }) : o(kind, n); }
  A.cptop132 = () => openM({ kind: 'cp', need: 0 });
  const done = got => { const { kind } = MR; if (got && kind !== 'cxp') C.toast(`+${kind === 'cash' ? C.money(got) : full(got)} ${kindName[kind]}`); C.hold132(); const n = need(); if (n && haveOf(kind) >= n && C.ui.topTitle() === 'Missing Resources') C.ui.back(); C.ui.refresh(); C.render(); };
  A.mruse132 = (v, el) => { const [k, q] = v.split('|'), n = Math.min(+q, inv()[k] || 0); if (!n) return;
    if (n >= 10 && !(el && el.dataset.ok)) return C.confirm(`Use ${full(n)}?`, `<div class="item132"><span class="it132">${C.itemTiles({ [k]: n })}</span><p>${full(n)} ${esc(C.rewardName(k))} give <b>${show(MR.kind, gives(k, MR.kind) * n)}</b> ${kindName[MR.kind]}. They hold more as your ${MR.kind === 'cash' ? 'Clubhouse' : 'Coaches’ Office'} levels up.</p></div>`, 'Use', 'mruse132', v);
    done(useN(k, MR.kind, n)); };
  A.mrall132 = (v, el) => { const { kind } = MR, short = Math.max(0, need() - haveOf(kind)), P = C.fill132(kind, short); if (!Object.keys(P.use).length) return;
    if (!(el && el.dataset.ok)) return C.confirm('Use Items', `<div class="useit">${C.itemTiles(P.use)}</div><p class="note" style="text-align:center"><b style="color:var(--fit5)">+${show(kind, P.got)}</b> / ${show(kind, short)} needed</p>`, 'Confirm', 'mrall132', '');
    let t = 0; for (const k in P.use) t += useN(k, kind, P.use[k]); done(t); };
  A.mrhq132 = () => { C.ui.closeAll(); C.act('bgo', 'hq'); };
  // Coaching Points in the top bar open the same popup
  { const o = C.topBar; C.topBar = (...a) => { let h = o(...a), i = h.search(/<(?:span|div)[^>]*>(?:<i class="cpi"><\/i>|<svg class="kcur"[^>]*><circle[^>]*fill="#14b8a6")/); return i < 0 || /data-act/.test(h.slice(i, h.indexOf('>', i))) ? h : h.slice(0, i) + h.slice(i).replace(/^<(span|div)/, '<$1 data-act="cptop132" role="button"'); }; }

  // ================= Totals (item 25) =================
  let tot = 'res';
  const allItems = () => { const I = Object.assign({}, inv()); const add = r => { r = C.conv121(r || {}); for (const k in r) I[k] = (I[k] || 0) + r[k]; }; Object.values(C.meta().pk || {}).forEach(e => { for (let i = 0; i < e.n; i++) add(e.r); });
    const c = C.car(); I.kit = (I.kit || 0) + ((c.items || {}).kit || 0); I.tokens = (I.tokens || 0) + (c.tokens || 0); return I; };
  C.totals132 = () => { const I = allItems(), c = C.car(), s = (ks, kind) => ks.reduce((t, k) => t + (I[k] || 0) * gives(k, kind), 0), t = { cash: [s(['crate', 'crb1', 'crb2', 'crb3', 'crb4'], 'cash') + (I.cash || 0), c.cash], cp: [s(['crp1', 'crp2', 'crp3', 'crp4'], 'cp') + (I.cp || 0), c.cp], sp: { g: 0, b: 0, r: 0, t: 0 }, I };
    Object.keys(C.XN).forEach(k => { const X = C.XN[k]; if (X[3]) t.sp[X[3]] += (I[k] || 0) * X[2]; }); t.xp = (I.cxp || 0) + XPK.reduce((q, k) => q + (I[k] || 0) * C.xpChest28(k), 0); return t; };
  const mins = m => { const d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60), x = Math.round(m % 60); return (d ? d + 'd ' : '') + (d || h ? String(h).padStart(d ? 2 : 1, '0') + 'h ' : '') + String(x).padStart(d || h ? 2 : 1, '0') + 'm'; };
  const dot = (c, g) => `<svg viewBox="0 0 24 24" width="30" height="30"><circle cx="12" cy="12" r="11" fill="${c}"/>${g}</svg>`, SPI = { g: ['#d97706', '<path d="M6 7l6 5-6 5zM12 7l6 5-6 5z" fill="#fff"/>'], b: ['#475569', HAM()], r: ['#1d4ed8', `<g transform="translate(2.6 2.6) scale(.78)">${G.research[1]('#1d4ed8')}</g>`], t: ['#ea580c', `<g transform="translate(2.6 2.6) scale(.78)">${G.train[1]('#ea580c')}</g>`] };
  A.totals132 = () => { tot = 'res'; C.ui.open('Totals', () => { const T = C.totals132(), ln = (i, t, v, s) => `<div class="tl132">${i}<span>${t}${s ? `<small>${s}</small>` : ''}</span><b>${v}</b></div>`;
    const tabs = `<div class="tt132">${[['res', 'Resources'], ['speed', 'Speed-ups'], ['other', 'Other']].map(([k, n]) => `<button class="${tot === k ? 'on' : ''}" data-act="tot132" data-v="${k}">${n}</button>`).join('')}</div>`;
    const til = k => `<span class="t34">${C.itemTiles({ [k]: 1 }).replace(/ data-act="itemdet"/g, '').replace(/<text[^>]*>1<\/text>/g, '')}</span>`;
    const b = tot === 'res' ? `<div class="tr132 hd"><i></i><span></span><em>In Inventory</em><em>Ready now</em><em>Total</em></div>` + [['cash', C.kCash(30)], ['cp', C.kCP(30)]].map(([k, i]) => `<div class="tr132"><i>${i}</i><span>${kindName[k]}</span><em>${K(T[k][0])}</em><em>${K(T[k][1])}</em><b>${K(T[k][0] + T[k][1])}</b></div>`).join('') + '<p class="note">Counts unopened packs, at your level’s amounts. Choice Vouchers aren’t counted.</p>'
      : tot === 'speed' ? [['g', 'Universal', 'Use on anything'], ['b', 'Building'], ['r', 'Research'], ['t', 'Training']].map(([k, n, s]) => ln(dot(...SPI[k]), n, mins(T.sp[k]), s)).join('') + '<p class="note">Total time you own, counting unopened packs.</p>'
        : [['xpc3', 'Coach XP', K(T.xp)], ['sbk', 'Skill Books', K(T.I.sbk || 0)], ['kitp4', 'Ultra Kit parts', full(T.I.kitp4 || 0)], ['kitp3', 'Elite Kit parts', full(T.I.kitp3 || 0)], ['hexU', 'Ultra Hexes', full(T.I.hexU || 0)], ['kit', 'Recovery Kits', full(T.I.kit || 0)], ['tokens', 'Number Changes', full(T.I.tokens || 0)]].map(([k, n, v]) => ln(til(k), n, v)).join('') + '<p class="note">Counts unopened packs.</p>';
    return tabs + b; }, { popup: true }); };
  A.tot132 = v => { tot = v; C.ui.refresh(); };
  { const o = C.openInventory; C.openInventory = () => { const u = C.ui.open; C.ui.open = (t, f, op) => u(t, f, t === 'Inventory' ? Object.assign({}, op, { foot: () => (op.foot ? op.foot() : '') + '<button class="btn blu132 tot132" data-act="totals132"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M4 20V11M10 20V5M16 20v-7M21 20H3" stroke="#fff" stroke-width="3.2" stroke-linecap="round" fill="none"/></svg>Totals</button>' }) : op); try { o(); } finally { C.ui.open = u; } }; }

  // ================= the Ultra recruit (item 32): choose 1 of 3, five above your XI's average =================
  const urList = () => { const c = C.car(); if (c.ur132 && c.ur132.length === 3) return c.ur132; const xi = C.tac().xi.map(C.P).filter(Boolean), avg = xi.length ? xi.reduce((s, p) => s + p.rating, 0) / xi.length : 50, want = Math.min(99, Math.round(avg) + 5), r = C.rng((Date.now() ^ (Math.random() * 1e9)) & 0xffffff);
    const cv = C.coverage(c), grp = [['gk', ['GK']], ['def', ['CB', 'LB', 'RB']], ['mid', ['DM', 'CM', 'AM']], ['fwd', ['ST', 'LW', 'RW']]].sort((a, b) => (cv[a[0]] - C.COVER[a[0]]) - (cv[b[0]] - C.COVER[b[0]]) || r() - .5).slice(0, 3);
    c.ur132 = grp.map(([, L]) => { const p = C.genPlayer(r, { gender: c.gender, pos: L[Math.floor(r() * L.length)], rating: want, rar: 4, year: 1 }); for (let i = 0; i < 40 && p.rating !== want; i++) { const d = want > p.rating ? 1 : -1; Object.keys(p.a).forEach(k => p.a[k] = C.clamp(p.a[k] + d, 8, 99)); p.rating = C.calcRating(p); }
      p.pot = Math.min(99, Math.max(p.rating, p.pot, p.rating + 4)); p.acad = true; return p; }); C.save(); return c.ur132; };
  C.urList132 = urList;
  const fullUp = () => C.car().squad.length >= C.rosterCap();
  C.openUltra132 = () => { if (!((C.car().items || {}).rareRecruit > 0)) return; C.ui.open('Ultra recruit', () => { const L = urList();
    return `<div class="ur132"><p>${fullUp() ? '<b class="short">Your roster is full.</b> Release a player or upgrade the Dorms, then choose. These three will wait for you.' : 'Choose one player. No scholarship money needed.'}</p>${L.map((p, i) => `<div class="urc132"><span class="uf132">${C.faceOf(p)}</span><div><b>${esc(p.fn)} ${esc(p.ln)}</b><small>${p.pos} · Freshman</small><span class="un132"><em>Rating <b>${p.rating}</b></em><em>Potential <b>${p.pot}</b></em></span></div><button class="btn sm2 blu132 ${fullUp() ? 'off132' : ''}" data-act="${fullUp() ? 'urfull132' : 'urpick132'}" data-v="${i}">Choose</button></div>`).join('')}</div>`; }, { popup: true }); };
  A.rare = () => C.openUltra132();
  A.urfull132 = () => C.toast('Your roster is full: release a player or upgrade the Dorms');
  A.urpick132 = (v, el) => { const c = C.car(), p = urList()[+v]; if (!p || !((c.items || {}).rareRecruit > 0)) return; if (fullUp()) return A.urfull132();
    if (!(el && el.dataset.ok)) return C.confirm('Sign this player?', `<p class="note" style="text-align:center"><b>${esc(p.fn)} ${esc(p.ln)}</b>, ${p.pos}, rated ${p.rating}. The other two will leave.</p>`, 'Sign', 'urpick132', v);
    p.num = 0; c.squad.push(p); C.assignNumbers(c.squad); c.items.rareRecruit--; delete c.ur132; C.save(); C.ui.closeAll(); C.render(); C.openPlayer(p.id); C.toast(`${esc(p.fn)} ${esc(p.ln)} joins your squad`); };
  C.useRareRecruit = () => null;   // the old automatic signing

  // ---------- Recovery Kits (items 29-31) ----------
  C.kitDot132 = p => p.energy < 100 && !p.inj ? `<span class="kdot132" aria-hidden="true">${C.KITT()}</span>` : '';

  // ================= What's new =================
  const news = () => { const c = C.car(), M = C.meta(); if ((M.seenSys || (M.seenSys = [])).includes('132')) return; M.seenSys.push('132'); if (!((c.b && c.b.hq > 1) || (c.season || 1) > 1)) return C.save();
    C.mail('system', '🆕', 'What’s new in 1.32', '<b>Store:</b> Deals has four tabs, and you can buy any pack size in any order. A pack with a limit leaves the Store once you have bought it. Coaching Points and bigger Booster $ are on sale.<br><b>Items:</b> packs are crates in their size’s color, and Coaching Points, Coach XP and Booster $ are kit bags. Colors have one name each: Ultra, Elite, Pro, Uncommon and Common.<br><b>Universal speed-ups</b> are back: rewards and the Program Pass give them instead of building, research or training ones, for the same time.<br><b>Missing Resources</b> lets you use 1, 10 or 100 at once and open packs you own.<br><b>Totals,</b> in the Inventory, adds up everything you have.<br><b>Ultra recruit:</b> choose 1 of 3 players, each 5 above your XI’s average.<br><b>Campus:</b> new art for eight buildings.', null); C.save(); };
  { const o = C.render; C.render = (...a) => { try { if (C.car() && C.meta) news(); } catch (e) { console.error(e); } return o(...a); }; }
})(window.CFC);
