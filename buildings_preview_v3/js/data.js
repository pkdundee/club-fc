// Club FC: static game data (colleges, tiers, buildings).
(function (C) {
  // ---- colleges: 4 name forms each (Q19). Original names, no near-copies of real colleges. ----
  // [full, short, mascot, abbr, state, colour1, colour2, public?]
  C.COLLEGES = [
    ['Cactus Flats College', 'Cactus Flats', 'Jackrabbits', 'CFC', 'TX', '#1e3a8a', '#f97316', true],
    ['Bayou State College', 'Bayou State', 'Crawdads', 'BSC', 'LA', '#5b21b6', '#fbbf24', true],
    ['Prairie Wind College', 'Prairie Wind', 'Pheasants', 'PWC', 'SD', '#166534', '#facc15', false],
    ['Taconite College', 'Taconite', 'Miners', 'TAC', 'MN', '#7f1d1d', '#cbd5e1', true],
    ['Hickory Ridge College', 'Hickory Ridge', 'Ridgebacks', 'HRC', 'NC', '#0f766e', '#f8fafc', false],
    ['Driftwood Shores College', 'Driftwood Shores', 'Gulls', 'DSC', 'MI', '#0369a1', '#fde047', true],
    ['Painted Mesa College', 'Painted Mesa', 'Roadrunners', 'PMC', 'NM', '#b91c1c', '#fcd34d', true],
    ['Saltmarsh College', 'Saltmarsh', 'Herons', 'SMC', 'MD', '#0c4a6e', '#86efac', false],
    ['Sandcrane State', 'Sandcrane State', 'Cranes', 'SCS', 'NE', '#9a3412', '#fef3c7', true],
    ['Pine Hollow College', 'Pine Hollow', 'Bobcats', 'PHC', 'AR', '#14532d', '#f97316', false],
    ['Copper Canyon College', 'Copper Canyon', 'Prospectors', 'CCC', 'AZ', '#78350f', '#38bdf8', true],
    ['Harbor Point College', 'Harbor Point', 'Mariners', 'HPC', 'ME', '#1e293b', '#ef4444', false]
  ].map(([full, short, mascot, abbr, state, c1, c2, pub], id) => ({ id, full, short, mascot, abbr, state, c1, c2, pub, tier: 5 }));
  // 1.14.01 (QA-319): nicknames are gender-neutral (Stallions, Minutemen, Mountaineers, Lumberjacks and Rams renamed)
  // Higher tiers (phase-9i): invented names, none based on a real school. Appended so existing saves keep their college ids.
  [[1, [['Ironhorse University', 'Ironhorse', 'Express', 'IHU', 'TX', '#7c2d12', '#fbbf24', true], ['Crown Valley University', 'Crown Valley', 'Monarchs', 'CVU', 'CA', '#4c1d95', '#fde047', false],
      ['Summit Lakes University', 'Summit Lakes', 'Elk', 'SLU', 'CO', '#064e3b', '#e5e7eb', true], ['Bluewater University', 'Bluewater', 'Marlins', 'BWU', 'FL', '#075985', '#f97316', true],
      ['Northgate State University', 'Northgate State', 'Wolves', 'NSU', 'OH', '#991b1b', '#f8fafc', true], ['Stormhaven University', 'Stormhaven', 'Thunder', 'SHU', 'NC', '#1e3a8a', '#93c5fd', false],
      ['Kingsbridge University', 'Kingsbridge', 'Lions', 'KBU', 'VA', '#78350f', '#facc15', false], ['Silverpine University', 'Silverpine', 'Timberwolves', 'SPU', 'WA', '#334155', '#4ade80', true],
      ['Goldleaf University', 'Goldleaf', 'Owls', 'GLU', 'IN', '#3f6212', '#fcd34d', true]]],
   [2, [['Cobblestone University', 'Cobblestone', 'Foxes', 'CSU', 'PA', '#9f1239', '#fef3c7', false], ['Willowbrook State', 'Willowbrook State', 'Kestrels', 'WBS', 'IL', '#0f766e', '#fde68a', true],
      ['Thistledown University', 'Thistledown', 'Ravens', 'TDU', 'OR', '#581c87', '#a3e635', false], ['Granitecrest University', 'Granitecrest', 'Highlanders', 'GCU', 'NH', '#374151', '#f59e0b', true],
      ['Sunfield State', 'Sunfield State', 'Sunbirds', 'SFS', 'KS', '#ca8a04', '#1e3a8a', true], ['Kettle River University', 'Kettle River', 'Otters', 'KRU', 'WI', '#1d4ed8', '#fbbf24', true],
      ['Cedar Hollow University', 'Cedar Hollow', 'Hounds', 'CHU', 'TN', '#166534', '#f97316', false], ['Starfield University', 'Starfield', 'Comets', 'SFU', 'GA', '#111827', '#38bdf8', false],
      ['Bramblewood State', 'Bramblewood State', 'Hedgehogs', 'BWS', 'MO', '#6b21a8', '#fca5a5', true]]],
   [3, [['Larkspur University', 'Larkspur', 'Larks', 'LKU', 'KY', '#1e40af', '#c4b5fd', false], ['Flintlock State', 'Flintlock State', 'Patriots', 'FLS', 'VA', '#7f1d1d', '#d6d3d1', true],
      ['Quarry Ridge University', 'Quarry Ridge', 'Stonecutters', 'QRU', 'VT', '#57534e', '#22c55e', false], ['Windmill State', 'Windmill State', 'Whirlwinds', 'WMS', 'OK', '#b45309', '#e0f2fe', true],
      ['Juniper Gap University', 'Juniper Gap', 'Coyotes', 'JGU', 'UT', '#365314', '#fdba74', true], ['Tumbleweed State', 'Tumbleweed State', 'Drifters', 'TWS', 'NV', '#a16207', '#0f172a', true],
      ['Lantern Bay University', 'Lantern Bay', 'Pelicans', 'LBU', 'SC', '#0e7490', '#fef08a', false], ['Maplecroft University', 'Maplecroft', 'Grey Owls', 'MCU', 'CT', '#9a3412', '#cbd5e1', false],
      ['Bellwether University', 'Bellwether', 'Bighorns', 'BLU', 'OH', '#312e81', '#fbbf24', true]]],
   [4, [['Pebble Creek College', 'Pebble Creek', 'Trout', 'PCC', 'ID', '#0369a1', '#bbf7d0', true], ['Sawmill State', 'Sawmill State', 'Loggers', 'SMS', 'MT', '#854d0e', '#e5e7eb', true],
      ['Bluebonnet College', 'Bluebonnet', 'Armadillos', 'BBC', 'TX', '#4338ca', '#fde047', false], ['Gristmill College', 'Gristmill', 'Millers', 'GMC', 'IA', '#92400e', '#f8fafc', true],
      ['Shady Grove College', 'Shady Grove', 'Possums', 'SGC', 'MS', '#14532d', '#d9f99d', false], ['Sagebrush State', 'Sagebrush State', 'Wranglers', 'SBS', 'WY', '#713f12', '#93c5fd', true],
      ['Lighthouse Point College', 'Lighthouse Point', 'Keepers', 'LPC', 'DE', '#b91c1c', '#f8fafc', false], ['Orchard Hill College', 'Orchard Hill', 'Pippins', 'OHC', 'WA', '#15803d', '#fca5a5', true],
      ['Kiln Creek College', 'Kiln Creek', 'Potters', 'KCC', 'AL', '#7c2d12', '#67e8f9', true]]],
   // 1.04 (SCOPE_1.04 s1): T2 conferences have 10 teams and T1 12, so one more T2 and three more T1 colleges (original names)
   [2, [['Ridgeline State', 'Ridgeline State', 'Ridgerunners', 'RLS', 'CO', '#0f766e', '#fde68a', true]]],
   [1, [['Granite Peak University', 'Granite Peak', 'Summiteers', 'GPK', 'NH', '#334155', '#facc15', false], ['Cascade Falls University', 'Cascade Falls', 'Otters', 'CFU', 'OR', '#075985', '#f1f5f9', true],
      ['Prairie Wind University', 'Prairie Wind', 'Twisters', 'PWU', 'KS', '#6d28d9', '#fcd34d', true]]]
  ].forEach(([tier, list]) => list.forEach(([full, short, mascot, abbr, state, c1, c2, pub]) => C.COLLEGES.push({ id: C.COLLEGES.length, full, short, mascot, abbr, state, c1, c2, pub, tier })));
  // colleges at a tier (with neighbours if a tier ever runs short)
  C.collegesAt = (tier, skip = []) => { let out = C.COLLEGES.filter(c => c.tier === tier && !skip.includes(c.id)); for (let d = 1; out.length < 8 && d < 5; d++) out = out.concat(C.COLLEGES.filter(c => Math.abs(c.tier - tier) === d && !skip.includes(c.id) && !out.includes(c))); return out; };

  // ---- tiers (Q27): each caps building levels ----
  C.TIERS = [
    null,
    { n: 'Tier 1', name: 'FCSA Division I', cap: 30 },      // 1.04 (FEEDBACK 108): the five college tiers; 1.06 (QA-91): the Federated College Soccer Association
    { n: 'Tier 2', name: 'FCSA Division II', cap: 24 },
    { n: 'Tier 3', name: 'FCSA Division III', cap: 18 },
    { n: 'Tier 4', name: 'FCSA Division IV', cap: 12 },
    { n: 'Tier 5', name: 'FCSA Division V', cap: 6 }
  ];
  // 1.04 (FEEDBACK 108, 207, 212): conference size (matches = 2 x (size - 1)), the Campus HQ level needed to be promoted INTO a tier,
  // and each tier's cost to attend and funded scholarships (working values, 205/207)
  C.CONF_SIZE = { 5: 12, 4: 12, 3: 12, 2: 12, 1: 12 };   // 1.28: 12 teams everywhere (a season begun before 1.28 keeps its own size)
  // 1.05 (FEEDBACK 229): 8 regional conferences per tier; yours is your state's region. The National Championship is national.
  C.REGIONS = { Northeast: ['ME', 'NH', 'VT', 'MA', 'RI', 'CT', 'NY'], 'Mid-Atlantic': ['NJ', 'PA', 'DE', 'MD', 'VA', 'WV'], Southeast: ['NC', 'SC', 'GA', 'FL', 'AL', 'MS', 'TN', 'KY'],
    'Great Lakes': ['OH', 'MI', 'IN', 'IL', 'WI'], 'Midwest Plains': ['MN', 'IA', 'MO', 'ND', 'SD', 'NE', 'KS'], 'South Central': ['TX', 'OK', 'AR', 'LA'], Mountain: ['MT', 'ID', 'WY', 'CO', 'UT', 'NV', 'AZ', 'NM'], Pacific: ['WA', 'OR', 'CA', 'AK', 'HI'] };
  C.regionOf = st => Object.keys(C.REGIONS).find(k => C.REGIONS[k].includes(st)) || 'Midwest Plains';
  // 1.05 (QA-55): every AI college has a fixed strength within its tier, spread evenly from -5 to +7 around the tier's starting level
  C.tierBase = t => C.ECON.tierRating[t] + 2;   // T5 42 (a new squad), T4 50, T3 57, T2 64, T1 71
  const hash = n => { let h = (n + 1) * 2654435761 >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; return h >>> 0; };
  const OFF = {}; C.collegeOffset = id => { if (OFF[id] != null) return OFF[id]; const c = C.COLLEGES[id]; if (!c || c.custom) return 0;
    const same = C.COLLEGES.filter(x => x.tier === c.tier && !x.custom && x.region === c.region).sort((a, b) => hash(a.id) - hash(b.id)), n = same.length;   // 1.16: spread within each region's tier, so every conference has the full range
    same.forEach((x, i) => OFF[x.id] = Math.round(-5 + 12 * i / Math.max(1, n - 1))); return OFF[id]; };
  C.collegeRating = (id, season) => { const c = C.COLLEGES[id]; return C.tierBase(c.tier) + C.collegeOffset(id) + ((hash(id * 31 + (season || 0)) % 3) - 1); };   // +/-1 each season
  C.TIER_GATE = { 4: 10, 3: 15, 2: 20, 1: 25 };
  C.footballCostMult = (car = C.car()) => { const F = C.ECON.footballCost; return (F && car && F[car.tier]) || 1; };   // 1.11 Foundation (B-2)
  C.tierCost = (v, step = 100) => Math.round(v * C.footballCostMult() / step) * step;
  C.TIER_COA = { 5: 30000, 4: 31500, 3: 33000, 2: 34500, 1: 36000 };
  C.TIER_FUNDED = { 5: 6, 4: 8, 3: 10, 2: 12, 1: 14 };

  // ---- buildings (Q25c, Q27): owner 'program' moves with the coach, 'school' stays ----
  const pct = v => (Math.round(v * 10) / 10) + '%';
  const seats = l => { const S = C.ECON.seats; return Math.round(S.base + S.perLv * l + S.perLv2 * l * l); };
  C.prod = {
    booster: l => { const P = C.ECON.prod; return l ? Math.round((P.clubBase + P.clubPerLv * l * Math.pow(P.clubGrowth, l)) * (P.clubMult ?? 1)) : 0; },   // 1.11: x clubMult // Booster $ per hour (Clubhouse fundraising)
    lab: l => C.ECON.prod.labBase + C.ECON.prod.labPerLv * l,                                       // the CP curve (1.13: read at the Coaches' Office level)
    workshop: l => { if (!l) return 0; const T = [[1, 4], [5, 16], [10, 30], [15, 46], [20, 60], [25, 76], [30, 90]]; for (let i = 1; i < T.length; i++) if (l <= T[i][0]) { const a = T[i - 1], b = T[i]; return Math.round(2 * (a[1] + (b[1] - a[1]) * (l - a[0]) / (b[0] - a[0]))); } return 180; },   // 1.27: Kit parts an hour, twice Last War's
    hq: l => l ? C.prod.lab(l) : 0                                                                   // 1.13: Coaching Points per hour, made by the Coaches' Office
  };
  // Media Center (9p, FEEDBACK 67): exposure, not hourly income. Broadcast money after each home match, more for a win and at higher tiers,
  // and extra Reputation from every win.
  C.broadcastPay = (l, win, tier) => { const W = C.ECON.broadcast; return l ? Math.round((W.base + W.perLv * l) * (win ? W.winMult : 1) * (1 + (5 - tier) * W.perTierUp) / 10) * 10 : 0; };
  C.mediaRep = l => Math.min(30, l);   // % extra Reputation from wins
  C.WIN_REP = .5;                      // Reputation for a league or cup win, before the Media Center bonus
  // Transport and Nutrition (9p, FEEDBACK 69; numbers to tune)
  C.travelCut = l => Math.min(75, 2.5 * l);   // % of the home side's advantage removed on away days
  C.reportStage131 = l => l ? [1, 5, 10, 15, 20, 25, 30, 40, 45, 50].filter(x => l >= x).length + ' of 10' : '0 of 10';   // 1.31 (item 13)
  C.physGrowth = l => 2 * l;                   // % faster Pace and Physical growth from matches
  C.nutMorale = l => l * .05;                  // morale after each match
  C.STORE_HOURS = l => C.ECON.prod.storeBase + l * C.ECON.prod.storePerLv;   // 1.03 (B5): 8 h + 0.2 h a level

  C.hoursOf = (k, l) => C.STORE_HOURS(l);

  C.BUILDINGS = {
    hq: { name: "Coaches' Office", icon: '🏛', owner: 'program', start: 0, mult: 1.6,
      desc: 'Your headquarters. Its level caps every other building, and your coaches here turn out Coaching Points for the Playbook.',
      stats: l => [['🧱', 'Building cap', 'Lv ' + l], ['<i class="cpi"></i>', 'Coaching Points / hour', C.prod.hq(l)]] },   // 1.13 (FEEDBACK 264 #3): CP here; Coach slots row removed
    stadium: { name: 'Stadium', icon: '🏟', owner: 'school', start: 0, mult: 1.3,
      desc: 'Seats, gate income and home advantage. Bigger crowds, louder atmosphere.',
      stats: l => [['seat', 'Seats', seats(l).toLocaleString()], ['💵', 'Gate income / home game', C.money(seats(l) * 3)], ['📣', 'Home advantage', pct(1 + .2 * l)]] },
    training: { name: 'Training Ground', icon: '⚽', owner: 'program', start: 0, mult: 1.2,
      desc: 'How fast training plans run, and a second training slot at Lv 10.',   // 1.03.01 (QA-27): +1.5% a level, code and card
      stats: l => [['🏋️', 'Training plan speed', '+' + pct(1.5 * l)], ['➕', 'Training slots', l >= 10 ? '2' : '1', l < 10 ? '2nd slot at Lv 10' : '']] },
    gym: { name: 'Gym', icon: '🏋️', owner: 'program', start: 0, mult: 1.1,
      desc: 'Strength and conditioning: players get their Freshness back faster. (Fewer injuries: Injury Resilience research.)',   // 1.14 boosts rule
      stats: l => [['<i class="dropi"></i>', 'Freshness recovery', '+' + pct(1.5 * l)]] },
    med: { name: 'Sports Medicine', icon: '🩺', owner: 'program', start: 0, mult: 1.1,
      desc: 'Physio and team sessions after matches. (Shorter injuries: Rehab research.)',   // 1.14 boosts rule
      stats: l => [['🩺', 'Physio session, one every 3 matches', '+1'], ['👥', 'Team session, one every 3 matches', '+1']] },
    lab: { name: 'Performance Lab', icon: '🔬', owner: 'program', start: 0, mult: 1.15,
      desc: 'Sports science and data. Runs your Playbook research: a second research slot at Lv 10, and its level sets which Economy research you can start.',
      stats: l => [['🔬', 'Research slots', l >= 10 ? '2' : '1', l < 9 ? '2nd slot at Lv 10' : ''], ['📈', 'Economy research up to', 'Lv ' + l]] },   // 1.13: CP moved to the Coaches' Office   // 1.12: research speed moved into Research Time research
    recruit: { name: 'Recruiting Office', icon: '✉️', owner: 'program', start: 0, mult: 1.15,
      desc: 'More applications and more campus jobs to offer recruits. (Sharper scouting: Scouting Accuracy research.)',   // 1.14 boosts rule
      stats: l => [['📨', 'Applications / day', 3 + l], ['💼', 'Campus job places', 2 + Math.floor(l / 3)]] },
    video: { name: 'Analysis Suite', icon: '🎞', owner: 'program', start: 0, mult: 1.15,
      desc: "Coaches' film and opponent analysis: a report before every match. (The edge against the scouted side: Opposition Analysis research.)",   // 1.14 boosts rule   // 1.03: listed effects weren't applied; the card shows only the truth
      stats: l => [['📄', 'Opponent report, stage', C.reportStage131(l)]] },
    media: { name: 'Media Center', icon: '📡', owner: 'school', start: 0, mult: 1.1,
      desc: 'Broadcasts and streams your matches, and gets the program noticed. Earns money after every home match and adds Reputation for every win.',
      stats: l => [['📺', 'Broadcast money / home match', C.money(C.broadcastPay(l, false, C.car ? (C.car() || {}).tier || 5 : 5))], ['🏆', 'After a win', '×1.5'], ['⭐', 'Reputation from wins', '+' + pct(C.mediaRep(l))]] },
    dorms: { name: 'Dorms', icon: '🏠', owner: 'school', start: 0, mult: 1.1,
      desc: 'Campus life: bigger roster, housing, and Helpers: students who walk over and speed up every construction and research job.',
      stats: l => [['👕', 'Roster size', Math.min(28, 24 + Math.ceil(l / 3))], ['🏠', 'Housing places', 1 + Math.floor(l / 3)],
        ['🤝', 'Helpers', (() => { const S = C.ECON.staffHelp; return S && S.on ? Math.max(0, Math.min(S.max, S.base + Math.floor(l * S.perDorms))) : 'off'; })()]] },   // 1.12: Helpers: N (1 a Dorms level)
    academic: { name: 'Academic Center', icon: '📚', owner: 'school', start: 0, mult: 1.2,
      desc: "Every player's package and grades in one place. Academic aid for recruits, and players are less likely to enter the portal.",   // 1.14 boosts rule
      stats: l => [['📚', 'Academic aid', '+' + pct(l)], ['🚪', 'Transfer portal risk', '−' + pct(Math.min(30, l * 1.5))]] },
    kitroom: { name: 'Kit Room', icon: '🎒', owner: 'program', start: 0, mult: 1.1,
      desc: "Sets how far your coaches' gear can be upgraded: 10 levels above its own. Gear is crafted in the Technology Lab.",   // 1.29
      stats: l => [['⬆', 'Gear upgrade limit', l ? 'Lv ' + Math.min(40, 10 + l) : '—']] },
    workshop: { name: 'Technology Lab', icon: '🔧', owner: 'program', start: 0, mult: 1.1,
      desc: 'Makes Common Kit parts all the time, even while you are away. They go straight into your Inventory. Craft, merge and dismantle coach gear here. (Faster crafting: Kit Deals research.)',
      stats: l => [['<i class="kpi27"></i>', 'Kit parts / hour', C.workRate27 ? C.workRate27(l) : C.prod.workshop(l)]] },   // 1.29: no storage
    booster: { name: 'Clubhouse', icon: '🥂', owner: 'school', start: 0, mult: 1.0,
      desc: 'Where players relax and supporters meet. Fundraisers here bring in Booster $ every hour.',
      stats: l => [['💵', 'Booster $ / hour', C.money(C.prod.booster(l))], ['📦', 'Storage', C.STORE_HOURS(l).toFixed(1) + 'h']] },
    transport: { name: 'Transport', icon: '🚌', owner: 'school', start: 0, mult: 1.1,
      desc: 'Team buses and travel planning. Players arrive fresher for away games, so the home side has less of an edge.',
      stats: l => [['🚌', "Home side's edge on away days", '−' + pct(C.travelCut(l))]] },
    nutrition: { name: 'Nutrition', icon: '🥗', owner: 'program', start: 0, mult: 1.1,
      desc: 'Team meals and a fueling station. Players earn Pace and Physical (strength) faster from matches, up to their own limits, and feel better after them.',
      stats: l => [['💪', 'Players earn Pace and Physical faster', '+' + pct(C.physGrowth(l))], ['😀', 'Morale after each match', '+' + C.nutMorale(l).toFixed(2)]] },
    skills: { name: 'Skills Field', icon: '🎯', owner: 'school', start: 0, mult: 1.0,
      desc: 'Skills sessions: finished training plans can earn an extra point.',
      stats: l => [['🎯', 'Chance of an extra point from a training plan', pct(2 * l)]] }
  };

  // Unlocks (9q, FEEDBACK 84): a new career starts with blank plots; the Coaches' Office is built first, then 7 more.
  // These appear as the Coaches' Office grows. Before that their plot is blank ground with nothing on the map.
  Object.entries({ booster: 2, kitroom: 2, workshop: 2, video: 3, academic: 3, gym: 4, skills: 4, transport: 5, nutrition: 10 }).forEach(([k, l]) => C.BUILDINGS[k].needHQ = l);
  // Building types for the builders drawer and the full list (FEEDBACK 87)
  C.BTYPE = { hq: 'economy', booster: 'economy', media: 'economy', lab: 'economy', recruit: 'economy', transport: 'economy', academic: 'economy', workshop: 'economy',
    stadium: 'soccer', training: 'soccer', gym: 'soccer', med: 'soccer', video: 'soccer', nutrition: 'soccer', kitroom: 'soccer', dorms: 'soccer', skills: 'soccer' };
  C.BJOB = { hq: 'Leads the campus: no building goes above it', stadium: 'Seats, gate money and home advantage', training: 'Training plan speed and a training slot',
    gym: 'Freshness recovery', med: 'Physio and team sessions', lab: 'Research slots and Economy gates', recruit: 'Applications and campus jobs',
    video: 'Opponent reports', media: 'Broadcast money and Reputation', dorms: 'Roster size, housing and Helpers',
    academic: 'Academic aid and portal risk', kitroom: 'Raises the level coach gear can reach', workshop: 'Makes Kit parts and coach gear', booster: 'Fundraising: Booster $ every hour',
    transport: 'Fresher legs on away days', nutrition: 'Faster physical growth', skills: 'Skills mini-games (coming later)' };

  // Cost to reach level `to` (Booster $, Coaching Points) and build time in seconds.
  C.costOf = (key, to) => { const m = C.BUILDINGS[key].mult; if (to <= 1) return { cash: 0, cp: 0 };   // first build is free (FEEDBACK 85)
    const B = C.ECON.build; return { cash: Math.max(B.round, Math.round(B.base * m * Math.pow(B.growth, to - 1) * (B.costMult ?? 1) / B.round) * B.round), cp: 0 }; };   // 1.11: x costMult  // buildings cost Booster $ only (Coaching Points are for the Playbook)
  // 1.03 (PROVISIONAL): the Coaches' Office timer table. 1.13: Lv 1-4 equal to the Office for every building; from Lv 5 the group share.
  C.timeOf = (key, to) => { const B = C.ECON.build, T = B.hqSecs; if (to <= 1) return B.firstBuildSecs;
    const base = to < T.length ? T[to] : T[T.length - 1] * Math.pow(T[T.length - 1] / T[T.length - 2], to - T.length + 1);
    const share = to < (B.groupFrom || 1e9) ? 1 : (B.groups && B.groups[key] != null ? B.groups[key] : B.groupOther ?? 1);   // 1.13: groups from Lv 5
    return Math.round(base * share); };

  // Painted art (9p): one render per band of levels. Renders 8 to 10 are for later levels.
  C.renderOf = l => l >= 50 ? 10 : l >= 45 ? 9 : l >= 40 ? 8 : l >= 30 ? 7 : Math.max(1, Math.min(6, Math.floor(l / 5) + 1));
  C.featureAt = (key, l) => l === 30 ? 'New look: gold finish' : C.renderOf(l) !== C.renderOf(l - 1) ? 'New look: a bigger building' : '';

  // Build queue slots. 1.03 (FEEDBACK 212): 4 in all, 1 free + 3 permanent paid, bought in order (Builder Packs I-III).
  // No earned (Coaches' Office Lv 10) or Coach's Club build slot any more.
  C.SLOTS = [
    { id: 'free', name: 'Free builder' },
    { id: 'bq1', name: '2nd builder', why: 'Builder Pack I', pack: 'bp1' },
    { id: 'bq2', name: '3rd builder', why: 'Builder Pack II', pack: 'bp2' },
    { id: 'bq3', name: '4th builder', why: 'Builder Pack III', pack: 'bp3' }
  ];

  // Campus plot layout: s = row down the screen, d = column (honeycomb)
  C.PLOTS = [
    { s: 0, d: -2, k: 'trees' }, { s: 0, d: 0, k: 'water' }, { s: 0, d: 2, k: 'trees' },
    { s: 1, d: -1, b: 'lab' }, { s: 1, d: 1, b: 'med' },
    { s: 2, d: -2, b: 'recruit' }, { s: 2, d: 0, b: 'hq' }, { s: 2, d: 2, b: 'skills' },
    { s: 3, d: -1, b: 'dorms' }, { s: 3, d: 1, b: 'training' },
    { s: 4, d: -2, b: 'gym' }, { s: 4, d: 0, b: 'stadium', span: 1 }, { s: 4, d: 2, b: 'video' },
    { s: 6, d: -2, b: 'booster' }, { s: 6, d: 2, b: 'academic' },
    { s: 7, d: -1, b: 'media' }, { s: 7, d: 1, k: 'lake' },
    { s: 8, d: -2, b: 'transport' }, { s: 8, d: 0, b: 'workshop' }, { s: 8, d: 2, b: 'kitroom' },
    { s: 9, d: -1, k: 'trees' }, { s: 9, d: 1, b: 'nutrition' },
    { s: 10, d: -2, k: 'trees' }, { s: 10, d: 0, k: 'land', tier: 3 }, { s: 10, d: 2, k: 'trees' }
  ];
})(window.CFC);
