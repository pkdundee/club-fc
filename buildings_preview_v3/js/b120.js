// CLUB FC 1.20 (SCOPE_1.20, FEEDBACK 389): the 24 coaches and their art in the game (art preview build).
// 1. every staff coach becomes one of the 24 for their specialism; 2. the painted portrait replaces the drawn face;
// 3. the Coaches gallery on Staff; 4. saved coaches are matched when the game opens. Staff works as in 1.19.
(function (C) {
  const A = C.ACTS, esc = C.esc, R = C.ROSTER || [], BY = {}; R.forEach(r => { BY[r.k] = r; });
  const TIER = { Ultra: 2, Elite: 1, Pro: 0 }, RC = { Ultra: '#f5b301', Elite: '#8b5cf6', Pro: '#2f80ed' }, SC = { Press: '#e8283c', Possession: '#1fb550', Counter: '#1d8cf0' };
  const img = (k, g, kind) => `img/coaches/${k}_${g}_${kind}.webp`;
  const gOf = c => c.female ? 'w' : 'm';
  const hash = s => [...String(s)].reduce((a, ch) => a * 31 + ch.charCodeAt(0) >>> 0, 7);

  // ================= 1 and 4: match every coach to a roster coach =================
  const prefer = c => c.rar >= 3 ? [2, 1, 0] : c.rar >= 1 ? [1, 2, 0] : [0, 1, 2];   // a higher rarity draws an Ultra first
  function pick(c, used) {
    if (c.id === 'ray') return 'sullivan';
    const pool = R.filter(r => r.spec === c.spec && r.k !== 'sullivan'); if (!pool.length) return null;
    const h = hash(c.id);
    for (const t of prefer(c)) { const free = pool.filter(r => TIER[r.rar] === t && !used.has(r.k)); if (free.length) return free[h % free.length].k; }
    const free = pool.filter(r => !used.has(r.k)); return (free.length ? free : pool)[h % (free.length || pool.length)].k;   // all taken: a repeat
  }
  function apply(c) {
    const r = BY[c.rc], g = gOf(c), v = r[g], was = c.fn + c.ln + c.age + (c.look && c.look.rc) + (c.look && c.look.g);
    c.fn = c.id === 'ray' ? (g === 'w' ? 'Rae' : 'Ray') : v.fn; c.ln = r.sur; c.age = v.age;
    c.look = c.look || {}; c.look.rc = r.k; c.look.g = g;
    return was !== c.fn + c.ln + c.age + r.k + g;
  }
  let busy = false;
  C.rosterSync = () => {
    if (busy || !R.length) return; const car = C.car && C.car(); if (!car || !car.staff) return; busy = true;
    try {
      if (C.staffSync) C.staffSync();   // gender first (1.13.03), then the names
      const S = car.staff, all = [...new Set([...(S.list || []), ...(S.market || []), ...(S.cands || [])])];
      const ok = c => c.rc && BY[c.rc] && (c.id === 'ray' ? c.rc === 'sullivan' : BY[c.rc].spec === c.spec);
      const used = new Set(); let ch = false;
      // your own coaches keep theirs first, then the market and draws; a coach already taken is matched again
      for (const c of [...new Set([...(S.list || []), ...all])]) {
        if (!ok(c) || (c.id !== 'ray' && used.has(c.rc))) { const k = pick(c, used); if (k && k !== c.rc) { c.rc = k; ch = true; } }
        if (c.rc) { used.add(c.rc); if (apply(c)) ch = true; } }
      if (ch && C.save) C.save();
    } catch (e) { console.error(e); } finally { busy = false; }
  };
  const oR = C.render; C.render = (...a) => { C.rosterSync(); return oR(...a); };
  const oOpen = C.ui.open, oRep = C.ui.replace;
  let coachId = null;
  const wrapR = (title, f) => typeof f !== 'function' ? f : (...a) => { C.rosterSync(); let out = f(...a); if (title === 'Coach' && f._cid) out = coachHero(out, f._cid); return out; };
  C.ui.open = (t, f, o) => { if (t === 'Coach' && typeof f === 'function') { f._cid = coachId; coachId = null; } return oOpen(t, wrapR(t, f), o); };
  C.ui.replace = (t, f, o) => oRep(t, wrapR(t, f), o);
  const oCoach = C.openCoach; C.openCoach = id => { coachId = id; return oCoach(id); };
  // a Coaching Search repeat (same specialism and rarity) is the coach you already have
  const oSearch = C.search; C.search = (...a) => { const res = oSearch(...a);
    if (res && res.dup) { const own = C.staffState().list.find(x => x.spec === res.dup.spec && x.rar === res.dup.rar); C.rosterSync();
      if (own && own.rc) { res.dup.rc = own.rc; res.dup.female = own.female; apply(res.dup); } }
    else C.rosterSync(); return res; };

  // ================= 2: the painted portrait replaces the drawn face =================
  const oF = window.faceV4;
  window.faceV4 = window.faceV5 = o => o && o.role === 'coach' && o.rc && BY[o.rc]
    ? `<image href="${img(o.rc, o.g || 'm', 'p')}" x="0" y="0" width="120" height="120" preserveAspectRatio="xMidYMid slice"/>` : oF(o);

  // the coach card: the full art (head to waist) and the nickname under the name
  const find = id => { const S = C.staffState(); return (S.cands || []).find(x => x.id === id) || C.coach(id) || (S.market || []).find(x => x.id === id); };
  function coachHero(out, id) {
    const c = find(id), r = c && BY[c.rc]; if (!r) return out;
    out = out.replace(/<svg class="cport"[\s\S]*?<\/svg>/, `<img class="cport20" src="${img(r.k, gOf(c), 'f')}" alt="">`);
    return out.replace(/(<div class="nameplate"><b>[\s\S]*?<\/b>)/, `$1<small class="nick20">“${esc(r.nick)}” – ${esc(r.tag)} · <i style="color:${RC[r.rar]}">${r.rar}</i></small>`);
  }

  // ================= 3: the Coaches gallery =================
  const g0 = () => { const car = C.car && C.car(); return car && car.gender === 'w' ? 'w' : 'm'; };
  const have = () => { const car = C.car && C.car(); return new Set(car && car.staff ? (car.staff.list || []).map(c => c.rc) : []); };
  const oStaff = C.staffHTML;
  C.staffHTML = () => oStaff().replace(/(<button class="stile" data-act="market">[\s\S]*?<\/button>)/,
    `$1<button class="stile cg20" data-act="cgal"><span class="cg20f">${['grant', 'hayes', 'kelly'].map(k => `<img src="${img(k, g0(), 'p')}" alt="">`).join('')}</span><b>Coaches</b><small>All 24 · ${have().size} on your staff</small></button>`);
  C.openCoachGallery = () => C.ui.open('Coaches', () => {
    const g = g0(), H = have(), tiers = [['Ultra', 'Ultra coaches'], ['Elite', 'Elite coaches'], ['Pro', 'Pro coaches']];
    return `<p class="note" style="margin-top:0">The 24 coaches, in the order they arrive. Your assistant coaches are drawn from them by specialism. Tap a coach to see them in full.</p>`
      + tiers.map(([t, h]) => `<h3 class="jh">${h} <small class="mutey">${R.filter(r => r.rar === t).length}</small></h3><div class="cg20grid">${R.filter(r => r.rar === t).map(r => `
        <button class="cg20c" data-act="cgone" data-v="${r.k}" style="--rc:${RC[r.rar]}">${H.has(r.k) ? '<em class="cg20on">YOURS</em>' : ''}
          <span class="cg20p"><img src="${img(r.k, g, 'p')}" alt="" loading="lazy"></span><b>Coach ${esc(r.sur)}</b><small>“${esc(r.nick)}”</small>
          <span class="cg20s"><i style="color:${SC[r.style]}">${r.style}</i> · ${r.cls}</span></button>`).join('')}</div>`).join('');
  });
  C.openCoachOne = k => { const r = BY[k]; if (!r) return; const g = g0(), v = r[g], spec = C.SPECS[r.spec];
    C.ui.open('Coach ' + r.sur, () => `<div class="cg20hero" style="--rc:${RC[r.rar]}"><img src="${img(k, g, 'f')}" alt=""><span class="cg20rar">${r.rar.toUpperCase()}</span></div>
      <div class="card cg20info"><b class="cg20nm">Coach ${esc(r.sur)}</b><div class="cg20nk">“${esc(r.nick)}” – ${esc(r.tag)}</div>
        <div class="cg20row"><span>Style · class</span><b><i style="color:${SC[r.style]}">${r.style}</i> · ${r.cls}</b></div>
        <div class="cg20row"><span>Special</span><b>${esc(r.move)}</b></div><p class="note" style="margin:2px 0 8px">${esc(r.desc)}</p>
        <div class="cg20row"><span>Specialism on your staff</span><b>${spec ? spec[1] : ''}</b></div>
        <div class="cg20row"><span>Full name, age</span><b>${esc(r.k === 'sullivan' ? (g === 'w' ? 'Rae' : 'Ray') : v.fn)} ${esc(r.sur)}, ${v.age}</b></div>
        <p class="note" style="margin:8px 0 0">Ultra, Elite and Pro, the style, class and special come with the Coaches as Heroes build. In 1.20 coaches work as before: their rarity, level, licence and trait are their own.</p></div>`); };
  A.cgal = () => C.openCoachGallery();
  A.cgone = v => C.openCoachOne(v);
})(window.CFC);
