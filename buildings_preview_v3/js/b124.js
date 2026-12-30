// CLUB FC 1.24 (SCOPE_1.24): the painted players. Every player is put together from the painted parts
// (js/players124data.js and img/players/, made by tools/art/export_players124.py) with the same steps as the review tools
// (art-guides/player_kit/hair_on_faces.py and face_extras.py), on a canvas, once per look, and kept.
(function (C) {
  const D = window.PLAYERS124; if (!D) return;
  const N = D.size, NN = N * N, X0 = D.box[0], Y0 = D.box[1], K = (D.box[2] - D.box[0]) / N;   // output pixel -> 512 cell coordinates
  const LUM = [.3, .59, .11], LREF = D.lref, LIP = .32;
  const VKEY = 'clubfc_v124_v5faces';   // Settings -> Test scenarios: the drawn v5 faces instead (SCOPE G.3)
  C.v5faces = () => { try { return localStorage.getItem(VKEY) === '1'; } catch (e) { return false; } };
  C.setV5faces = on => { try { on ? localStorage.setItem(VKEY, '1') : localStorage.removeItem(VKEY); } catch (e) { } };
  const hx = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const lum = c => c[0] * LUM[0] + c[1] * LUM[1] + c[2] * LUM[2];
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;

  // ================= the parts rules (v1-planning/PLAYER_PARTS_RULES_v1.md, FEEDBACK 550-552) =================
  const Q = ['tl', 'tr', 'bl', 'br'], all = (g, n) => Q.map(q => `${g}${String(n).padStart(2, '0')}${q}`);
  const FAM = {
    w: { tex: ['w03br', ...all('w', 4), ...all('w', 5), 'w06tl', 'w06tr', 'w06bl', 'w11tl', 'w12br'],
      str: ['w07tr', 'w07bl', 'w07br', ...all('w', 8), 'w09tl', 'w09br', 'w10tl', 'w12tr', 'w12bl', 'w13tr', 'w13bl'] },
    m: { tex: ['m02tl', 'm02tr', ...all('m', 3), ...all('m', 4), 'm05tl', 'm05tr', 'm05bl', 'm13bl'],
      str: ['m06tr', 'm06bl', ...all('m', 8), ...all('m', 9), 'm10tl', 'm10tr', 'm10bl', 'm12bl', 'm12br', 'm13tr', 'm13br'] } };
  ['m', 'w'].forEach(g => { const s = new Set([...FAM[g].tex, ...FAM[g].str]); FAM[g].any = Object.keys(D.hairL).filter(k => k[0] === g && !s.has(k)); });
  const FAMW = { dark: { tex: 65, any: 35, str: 0 }, other: { tex: 3, any: 50, str: 47 } };
  const COLW = { light: [6, 27, 27, 16, 11, 13], olive: [45, 40, 10, 3, 1, 1], lbrown: [45, 40, 10, 3, 1, 1], ea: [70, 25, 3, 1, 0, 1], dark: [75, 20, 2, 1, 1, 1] };
  const COLN = ['black', 'dark brown', 'brown', 'light brown', 'auburn', 'blonde'];
  const BEARDW = [7, 4, 3, 1.5, 1, 1.5, 2, 1, 2, .5, .5, 1];   // light stubble, heavier, patchy, short full, boxed, chin strap, goatee, thin mustache, mustache + stubble, soul patch, chin beard, circle
  const BEARDAGE = { 18: .6, 20: 1, 22: 1.2, 24: 1.4 };
  const FRECK = { w: { light: .20, olive: .06 }, m: { light: .10, olive: .03 } }, FRECK0 = { w: .02, m: .01 };
  const EXTRA = { w: { mole: .03, ear: .05, band: .04 }, m: { mole: .03, ear: .02, band: .02 } };
  const NOBLONDE = new Set(D.noBlonde);
  const FG = { m: {}, w: {} }; Object.keys(D.groups).forEach(k => { const g = k[0], gr = D.groups[k]; (FG[g][gr] = FG[g][gr] || []).push(k); });
  const SKINL = {}; Object.keys(D.groups).forEach(k => { const f = D.fit[k + '_20']; SKINL[k] = f ? lum(f.sk) : 150; });
  const PAIR = {}; ['m', 'w'].forEach(g => D.siblings[g].forEach(([a, b]) => { PAIR[a.toLowerCase()] = b.toLowerCase(); PAIR[b.toLowerCase()] = a.toLowerCase(); }));
  const wpick = (r, w) => { let t = 0; w.forEach(v => t += v); let x = r() * t; for (let i = 0; i < w.length; i++) { x -= w[i]; if (x <= 0 && w[i] > 0) return i; } return w.findIndex(v => v > 0); };
  const ageOf = p => ({ 1: 18, 2: 20, 3: 22 })[p.year] || 24;   // freshman 18, sophomore 20, junior 22, senior and fifth year 24 (SCOPE A)
  const genderOf = p => p.look && p.look.female ? 'w' : p.look && p.look.female === 0 ? 'm' : (C.car() && C.car().gender === 'w' ? 'w' : 'm');
  const groupOf = p => { const g = p.grp || (C.groupOf ? C.groupOf(p) : 'light'); return g === 'brown' ? 'lbrown' : FG.m[g] ? g : 'light'; };

  // a player's parts, from the player's own seed; used = faces already taken in this squad
  function pickParts(p, used) {
    const g = genderOf(p), grp = groupOf(p), r = C.rng(C.hashStr((p.id || p.fn + p.ln) + '|124'));
    let f = null;
    const sib = p.sibOf && C.P && C.P(p.sibOf);
    if (sib && sib.l24 && PAIR[sib.l24.f] && !used.has(PAIR[sib.l24.f])) f = PAIR[sib.l24.f];   // look-alike siblings (486, 525)
    if (!f) { const free = (FG[g][grp] || []).filter(k => !used.has(k)); if (free.length) f = free[Math.floor(r() * free.length)]; else r(); }
    if (!f) {   // more of one group than it has faces: the nearest skin tone that is free (SCOPE C)
      const want = sib && sib.l24 ? SKINL[sib.l24.f] : (FG[g][grp] || []).reduce((s, k) => s + SKINL[k], 0) / Math.max(1, (FG[g][grp] || []).length);
      f = Object.keys(D.groups).filter(k => k[0] === g && !used.has(k)).sort((a, b) => Math.abs(SKINL[a] - want) - Math.abs(SKINL[b] - want))[0] || (FG[g][grp] || FG[g].light)[0];
    }
    const fw = FAMW[grp === 'dark' ? 'dark' : 'other'], fam = ['tex', 'any', 'str'][wpick(r, [fw.tex, fw.any, fw.str])], hl = FAM[g][fam];
    const h = hl[Math.floor(r() * hl.length)];
    const cw = COLW[grp].slice(); if (NOBLONDE.has(f)) cw[5] = 0; const c = COLN[wpick(r, cw)];
    const bu = r(), bs = wpick(r, BEARDW);
    const fu = r(), fp = (FRECK[g][grp] != null ? FRECK[g][grp] : FRECK0[g]), fr = fu < fp ? (r() < .25 ? 2 : 1) : (r(), 0);
    const E = EXTRA[g], mo = r() < E.mole ? 1 : 0, ea = r() < E.ear ? 1 : 0, band = r() < E.band ? Math.floor(r() * 4) : (r(), -1), bt = r() < .5 ? 1 : 0;
    return { v: 1, f, h, c, bu: +bu.toFixed(3), bs, fr, mo, ea, hb: band, bt };
  }
  // give every player in a list (a squad, a team sheet) a look, no two with the same face; existing looks are kept
  C.assign124 = (list, extra) => {
    const used = new Set(); (extra || []).forEach(q => q && q.l24 && used.add(q.l24.f));
    const todo = [];
    list.forEach(p => { if (!p) return; const ok = p.l24 && p.l24.v === 1 && D.groups[p.l24.f] && p.l24.f[0] === genderOf(p);
      if (ok && !used.has(p.l24.f)) used.add(p.l24.f); else todo.push(p); });
    todo.sort((a, b) => String(a.id).localeCompare(String(b.id))).forEach(p => { p.l24 = pickParts(p, used); used.add(p.l24.f); });
    return list;
  };
  // your program: squad, recruit list and tryouts share one set of faces, so a signing keeps the face it was shown with
  const mine = () => { const car = C.car && C.car(); if (!car) return []; return (car.squad || []).concat((car.rec && car.rec.list) || []); };
  const lookOf = p => {
    if (p.l24 && p.l24.v === 1 && D.groups[p.l24.f]) return p.l24;
    const id = String(p.id || ''); if (/^[ot]\d/.test(id)) { C.assign124([p]); return p.l24; }   // a rival player met on his own: still one look
    const car = C.car && C.car(); if (car) { C.assign124(car.squad || []); C.assign124([p], car.squad || []); C.assign124((car.rec && car.rec.list) || [], car.squad || []); }
    if (!p.l24) C.assign124([p], mine());
    return p.l24;
  };
  C.look124 = lookOf;
  // rival squads are rebuilt from a seed every time: their looks are given in the same order each time, so they never change
  const oAN = C.assignNumbers; if (oAN) C.assignNumbers = (list, ...a) => { const out = oAN(list, ...a); try { if (list && list.length && /^[ot]\d/.test(String(list[0].id))) C.assign124(list); } catch (e) { } return out; };
  const oOT = C.oppTeam; if (oOT) C.oppTeam = (...a) => { const t = oOT(...a); try { t.xi.concat(t.bench).forEach(p => p.kit = [t.c1, t.c2]); } catch (e) { } return t; };

  // ================= the compositor =================
  const imgs = new Map(), pixc = new Map();
  const ROOT = 'img/players/';
  const loadImg = src => { if (!imgs.has(src)) imgs.set(src, new Promise((res, rej) => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = () => { imgs.delete(src); rej(new Error('missing ' + src)); }; i.src = src; })); return imgs.get(src); };
  let scratch = null;
  const canvas = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c; };
  async function pixels(src) {
    if (pixc.has(src)) { const v = pixc.get(src); pixc.delete(src); pixc.set(src, v); return v; }
    const im = await loadImg(src); if (!scratch) scratch = canvas().getContext('2d', { willReadFrequently: true });
    scratch.clearRect(0, 0, N, N); scratch.drawImage(im, 0, 0, N, N); const d = scratch.getImageData(0, 0, N, N).data;
    pixc.set(src, d); if (pixc.size > 90) pixc.delete(pixc.keys().next().value);
    return d;
  }
  // gaussian blur (sigma in output pixels): a 3-tap kernel for small sigmas, three running-sum box passes for larger ones
  function blur(src, s) {
    const out = new Float32Array(src); if (s <= .2) return out;
    const tmp = new Float32Array(NN);
    if (s < 1.2) { const a = Math.min(.33, s * s / 2), c = 1 - 2 * a;
      for (let y = 0; y < N; y++) { const o = y * N; for (let x = 0; x < N; x++) { const i = o + x; tmp[i] = out[i] * c + (out[x ? i - 1 : i] + out[x < N - 1 ? i + 1 : i]) * a; } }
      for (let y = 0; y < N; y++) { const o = y * N, up = y ? -N : 0, dn = y < N - 1 ? N : 0; for (let x = 0; x < N; x++) { const i = o + x; out[i] = tmp[i] * c + (tmp[i + up] + tmp[i + dn]) * a; } }
      return out; }
    const r = Math.max(1, Math.round((Math.sqrt(4 * s * s + 1) - 1) / 2)), w = 2 * r + 1;
    const pass = (a, b, stride, step) => {   // one box pass along rows (step 1) or columns (step N)
      for (let l = 0; l < N; l++) { const o = l * stride; let t = a[o] * (r + 1); for (let k = 1; k <= r; k++) t += a[o + Math.min(k, N - 1) * step];
        for (let x = 0; x < N; x++) { b[o + x * step] = t / w; t += a[o + Math.min(x + r + 1, N - 1) * step] - a[o + Math.max(x - r, 0) * step]; } } };
    for (let k = 0; k < 3; k++) { pass(out, tmp, N, 1); pass(tmp, out, 1, N); }
    return out;
  }
  // bilinear sample of one layer (grey or rgba) at source positions per output row (and column); outside the layer: nothing
  function warp(px, rowSrc, colSrc, grey) {
    const L = grey ? new Float32Array(NN) : null, A = new Float32Array(NN), R = grey ? null : new Float32Array(NN), G = grey ? null : new Float32Array(NN), B = grey ? null : new Float32Array(NN);
    const perRow = colSrc.length > 1, cs = new Float32Array(N); if (!perRow) for (let u = 0; u < N; u++) cs[u] = colSrc(u);
    const lim = N - 1.001, N4 = N * 4;
    for (let v = 0; v < N; v++) {
      const sv = rowSrc(v); if (!(sv >= 0 && sv <= lim)) continue;
      if (perRow) for (let u = 0; u < N; u++) cs[u] = colSrc(u, v);
      const y0 = sv | 0, fy = sv - y0, gy = 1 - fy, base = y0 * N4, o = v * N;
      for (let u = 0; u < N; u++) {
        const su = cs[u]; if (!(su >= 0 && su <= lim)) continue;
        const x0 = su | 0, fx = su - x0, gx = 1 - fx, j = base + x0 * 4, k = j + N4;
        const w00 = gx * gy, w01 = fx * gy, w10 = gx * fy, w11 = fx * fy, i = o + u;
        const a = px[j + 3] * w00 + px[j + 7] * w01 + px[k + 3] * w10 + px[k + 7] * w11; if (a <= 0) continue;
        A[i] = a / 255;
        const r = px[j] * w00 + px[j + 4] * w01 + px[k] * w10 + px[k + 4] * w11, g = px[j + 1] * w00 + px[j + 5] * w01 + px[k + 1] * w10 + px[k + 5] * w11, b = px[j + 2] * w00 + px[j + 6] * w01 + px[k + 2] * w10 + px[k + 6] * w11;
        if (grey) L[i] = r * .3 + g * .59 + b * .11; else { R[i] = r; G[i] = g; B[i] = b; }
      }
    }
    return grey ? { L, A } : { R, G, B, A };
  }
  const Xof = u => X0 + (u + .5) * K - .5, Yof = v => Y0 + (v + .5) * K - .5, Uof = X => (X + .5 - X0) / K - .5, Vof = Y => (Y + .5 - Y0) / K - .5;
  // hair_on_faces.fit(): across, to the face's width at the temples; down, the fringe follows the eyes, below the eyes shifted
  const headFit = M => {
    const sx = cl((M.r - M.l) / 176, .88, 1.12), cx = (M.l + M.r) / 2, e = cl(M.e, 183, 223), sy = (e - 70) / (203 - 70);
    return { row: v => { const Y = Yof(v); return Vof(Y <= e ? 70 + (Y - 70) / sy : Y - (e - 203)); }, col: u => Uof(256 + (Xof(u) - cx) / sx) };
  };
  // face_extras.fit_low(): the guide's nose, top lip and chin land on the face's own; across, the jaw width (mustache rows: the mouth width)
  const lowFit = M => {
    const g = D.guide, ft = M.m - LIP * (M.m - M.n), py = [M.n, ft, M.c], gy = [g.nose, g.mouth, g.chin];
    const sj = cl((M.xr - M.xl) / (g.xr - g.xl), .85, 1.2), sm = cl((M.mr - M.ml) / Math.max(g.mr - g.ml, 1), .85, 1.3), cx = (M.xl + M.xr) / 2;
    const gyOf = Y => Y < py[0] ? gy[0] + (Y - py[0]) * (gy[1] - gy[0]) / (py[1] - py[0]) : Y > py[2] ? gy[2] + (Y - py[2]) : Y <= py[1] ? gy[0] + (Y - py[0]) * (gy[1] - gy[0]) / (py[1] - py[0]) : gy[1] + (Y - py[1]) * (gy[2] - gy[1]) / (py[2] - py[1]);
    const sxOf = Y => { const w = cl((M.m + 4 - Y) / 12, 0, 1); return sj * (1 - w) + (.5 * sj + .5 * sm) * w; };
    return { row: v => Vof(gyOf(Yof(v))), col: (u, v) => Uof(256 + (Xof(u) - cx) / sxOf(Yof(v))) };
  };
  const tintL = (L, col, ref, o) => {   // hair_on_faces.tint() on one pixel
    let sh = Math.pow(Math.max(L, 0) / ref, .9); if (sh > 1) sh = 1 + (sh - 1) * .35;
    const k = lum(col) > 110 ? cl((1 - sh) * 1.4, 0, .85) : 0;
    o[0] = (col[0] * (1 - k) + 122 * k) * sh; o[1] = (col[1] * (1 - k) + 74 * k) * sh; o[2] = (col[2] * (1 - k) + 38 * k) * sh; return o;
  };
  const shadowCol = (medL, col) => {   // hair_on_faces.shadow(): the hair's own color, darker and a little richer
    const t = tintL(medL, col, LREF, [0, 0, 0]).map(v => cl(v, 0, 255) / 255), mx = Math.max(...t), mn = Math.min(...t);
    let h = 0; const d = mx - mn; if (d) { h = mx === t[0] ? ((t[1] - t[2]) / d) % 6 : mx === t[1] ? (t[2] - t[0]) / d + 2 : (t[0] - t[1]) / d + 4; h /= 6; if (h < 0) h += 1; }
    const s = Math.min(1, (mx ? d / mx : 0) * 1.35 + .08), v = mx * .66, i = Math.floor(h * 6), f = h * 6 - i, p = v * (1 - s), q = v * (1 - f * s), tt = v * (1 - (1 - f) * s);
    return [[v, tt, p], [q, v, p], [p, v, tt], [p, q, v], [tt, p, v], [v, p, q]][i % 6].map(x => x * 255);
  };

  async function compose(L, age, kit) {
    const fk = `${L.f}_${age}`, M = D.fit[fk];
    const [fd, km, hd] = await Promise.all([pixels(`${ROOT}f/${fk}.webp`), pixels(`${ROOT}k/${fk}.webp`), pixels(`${ROOT}h/${L.h}.webp`)]);
    const g = L.f[0], beard = g === 'm' && L.bu < .25 * (BEARDAGE[age] || 1) ? L.bs : -1;
    const xs = {}; const need = []; if (beard >= 0) need.push(['b', `${ROOT}b/b${beard}.webp`]); if (L.fr) need.push(['fr', `${ROOT}x/x${L.fr === 2 ? 5 : 4}.webp`]);
    if (L.mo) need.push(['mo', `${ROOT}x/x7.webp`]); if (L.ea) need.push(['ea', `${ROOT}x/x6.webp`]); if (L.hb >= 0) need.push(['hb', `${ROOT}x/x${L.hb}.webp`]);
    await Promise.all(need.map(async ([k, s]) => { xs[k] = await pixels(s); }));
    const col = hx(D.colors[L.c] || '#2b1a10'), head = headFit(M);
    const H = warp(hd, head.row, head.col, true), hA = H.A;
    // the face, its jersey in the team's colors
    const R = new Float32Array(NN), G = new Float32Array(NN), B = new Float32Array(NN), fa = new Float32Array(NN);
    const k1 = hx(kit[0]), k2 = hx(kit[1]);
    for (let v = 0; v < N; v++) { const Y = Yof(v); for (let u = 0; u < N; u++) {
      const i = v * N + u, j = i * 4; let r = fd[j], gg = fd[j + 1], b = fd[j + 2]; fa[i] = fd[j + 3] / 255;
      if (Y > M.cy - 4) { const Lp = r * .3 + gg * .59 + b * .11, wb = cl((b - Math.max(r, gg) - 15) / 35, 0, 1), wg = Y > M.m + 20 ? cl((gg - Math.max(r, b) - 15) / 35, 0, 1) : 0;
        if (wb > 0) { const s = Lp / M.jb; r = r * (1 - wb) + k1[0] * s * wb; gg = gg * (1 - wb) + k1[1] * s * wb; b = b * (1 - wb) + k1[2] * s * wb; }
        else if (wg > 0) { const s = Lp / M.jc; r = r * (1 - wg) + k2[0] * s * wg; gg = gg * (1 - wg) + k2[1] * s * wg; b = b * (1 - wg) + k2[2] * s * wg; } }
      R[i] = r; G[i] = gg; B[i] = b; } }
    // the face's own side hair, recolored as the new hair in shadow where the new style is close; the brows take the hair color
    const bk = shadowCol(D.hairL[L.h] || 90, col), hb8 = blur(hA, 8 / K), o3 = [0, 0, 0], bref = Math.max(20, M.bl || 60), skL = lum(M.sk), bc = lum(col) > 110 ? col.map((v, i) => v * .35 + [122, 80, 44][i] * .65) : lum(col) > 60 ? col.map(v => v * .85) : col, bdye = cl((skL - 95) / 50, 0, 1);   // brows: the hair color, a shade darker on light hair, keeping the brows' own shading
    for (let v = 0; v < N; v++) for (let u = 0; u < N; u++) {
      const i = v * N + u, m = km[i * 4] / 255; if (m <= 0) continue;
      if (Math.abs(Xof(u) - 256) > 62) { const w = m * cl((hb8[i] - .25) / .1, 0, 1) * cl((.98 - hA[i]) / .04, 0, 1); if (w > 0) { R[i] = R[i] * (1 - w) + bk[0] * w; G[i] = G[i] * (1 - w) + bk[1] * w; B[i] = B[i] * (1 - w) + bk[2] * w; } }
      else { const Lp = R[i] * .3 + G[i] * .59 + B[i] * .11, w = m * .8 * cl((skL - Lp - 14) / 26, 0, 1) * (lum(col) > 60 ? bdye : 1), s = Math.min(1.15, Lp / bref); if (w <= 0) continue; R[i] = R[i] * (1 - w) + bc[0] * s * w; G[i] = G[i] * (1 - w) + bc[1] * s * w; B[i] = B[i] * (1 - w) + bc[2] * s * w; }
    }
    // a light shadow the hair casts just below its edge
    const hb4 = blur(hA, 4 / K);
    for (let i = NN - 1; i >= N; i--) { const s = cl(hb4[i - N] * 1.4 - hA[i - N], 0, 1) * (1 - hA[i - N]) * .18 * fa[i]; if (s > 0) { R[i] *= 1 - s; G[i] *= 1 - s; B[i] *= 1 - s; } }
    // gaps behind the head (between hair and face, or closed in by them) are filled with the hair in shadow (540)
    const U = new Uint8Array(NN); for (let i = 0; i < NN; i++) U[i] = hA[i] > .4 || fa[i] > .4 ? 1 : 0;
    const out = new Uint8Array(NN), st = new Int32Array(NN + 8); let sp = 0;
    const push = n => { if (!out[n] && !U[n]) { out[n] = 1; st[sp++] = n; } };
    push(0); push(N - 1);
    while (sp) { const i = st[--sp], x = i % N; if (x > 0) push(i - 1); if (x < N - 1) push(i + 1); if (i >= N) push(i - N); if (i < NN - N) push(i + N); }
    const Hb = new Uint8Array(NN), Fb = new Uint8Array(NN); for (let i = 0; i < NN; i++) { Hb[i] = hA[i] > .4 ? 1 : 0; Fb[i] = fa[i] > .4 ? 1 : 0; }
    const hl = new Uint8Array(N), hr = new Uint8Array(N), fl = new Uint8Array(N), fr = new Uint8Array(N);
    const hole = new Float32Array(NN), maxw = 70 / K;
    for (let v = 0; v < N; v++) {
      const Y = Yof(v), row = v * N; for (let u = 0; u < N; u++) if (!U[row + u] && !out[row + u]) hole[row + u] = 1;
      if (Y <= 90 || Y >= 430) continue;
      const Hh = u => Hb[row + u], Ff = u => Fb[row + u];
      for (let u = 0; u < N; u++) { hl[u] = (u ? hl[u - 1] : 0) | Hh(u); fl[u] = (u ? fl[u - 1] : 0) | Ff(u); }
      for (let u = N - 1; u >= 0; u--) { hr[u] = (u < N - 1 ? hr[u + 1] : 0) | Hh(u); fr[u] = (u < N - 1 ? fr[u + 1] : 0) | Ff(u); }
      let s0 = -1; for (let u = 0; u <= N; u++) { const X = u < N ? Xof(u) : 0, gp = u < N && !Hh(u) && !Ff(u) && ((hl[u] && fr[u] && X < 256) || (hr[u] && fl[u] && X > 256));
        if (gp && s0 < 0) s0 = u; if (!gp && s0 >= 0) { if (u - s0 <= maxw) for (let x = s0; x < u; x++) hole[row + x] = 1; s0 = -1; } }
    }
    const hg = new Float32Array(NN); for (let v = 0; v < N; v++) for (let u = 0; u < N; u++) { const i = v * N + u; if (hole[i] || (u && hole[i - 1]) || (u < N - 1 && hole[i + 1]) || (v && hole[i - N]) || (v < N - 1 && hole[i + N])) hg[i] = 1; }
    const hs = blur(hg, 1.2 / K);
    // put it together, front to back as compose() and on_face(): behind the head, face, freckles, moles, studs, facial hair, hair, headband
    const oR = new Float32Array(NN), oG = new Float32Array(NN), oB = new Float32Array(NN), oA = new Float32Array(NN);
    const over = (i, r, g2, b, a) => { if (a <= 0) return; a = a > 1 ? 1 : a; oR[i] = r * a + oR[i] * (1 - a); oG[i] = g2 * a + oG[i] * (1 - a); oB[i] = b * a + oB[i] * (1 - a); oA[i] = a + oA[i] * (1 - a); };
    for (let i = 0; i < NN; i++) { over(i, bk[0], bk[1], bk[2], hs[i] * (1 - fa[i])); over(i, R[i], G[i], B[i], fa[i]); }
    const layer = (px, fit) => warp(px, fit.row, fit.col, false);
    if (xs.fr) { const X = layer(xs.fr, head); for (let i = 0; i < NN; i++) over(i, X.R[i], X.G[i], X.B[i], X.A[i] * fa[i]); }
    if (xs.mo) { const X = layer(xs.mo, head); for (let i = 0; i < NN; i++) over(i, X.R[i], X.G[i], X.B[i], X.A[i] * fa[i]); }
    if (xs.ea) for (let s = 0; s < 2; s++) {   // face_extras.put_ears(): each stud moved from the guide's lobe to this face's
      const [gy, gx] = D.gear[s], [ny, sx] = M.ear[s], dy = gy - (ny - 9), dx = gx - sx;
      const X = warp(xs.ea, v => Vof(Yof(v) + dy), u => { const xs2 = Xof(u) + dx; return (s === 0 ? xs2 < 256 : xs2 >= 256) ? Uof(xs2) : -9; }, false);
      for (let i = 0; i < NN; i++) over(i, X.R[i], X.G[i], X.B[i], X.A[i]);
    }
    if (beard >= 0) {
      const lf = lowFit(M), X = warp(xs.b, lf.row, lf.col, true), fb = blur(fa, 1.5 / K);
      const lip = LIP * (M.m - M.n), lcx = (M.ml + M.mr) / 2, rx = (M.mr - M.ml) / 2 + 1, top = M.m - lip * .55, bot = M.m + lip * 1.25, lcy = (top + bot) / 2, ry = (bot - top) / 2;
      const Lc = lum(col), dark = cl((95 - Lc) / 75, 0, 1);
      for (let v = 0; v < N; v++) { const Y = Yof(v); for (let u = 0; u < N; u++) { const i = v * N + u; if (X.A[i] <= 0) continue;
        const ex = ((Xof(u) - lcx) / rx) ** 2 + ((Y - lcy) / ry) ** 2, a = X.A[i] * (1 - .9 * cl((1.25 - ex) / .5, 0, 1)) * cl((fb[i] - .5) * 2.2, 0, 1);
        tintL(X.L[i], col, LREF, o3); if (dark > 0) { const lit = Math.pow(cl((X.L[i] / LREF - .85) / .8, 0, 1), 1.6) * dark; o3[0] += lit * 46; o3[1] += lit * 32; o3[2] += lit * 22; }
        over(i, o3[0], o3[1], o3[2], a); } }
    }
    for (let i = 0; i < NN; i++) if (hA[i] > 0) { tintL(H.L[i], col, LREF, o3); over(i, o3[0], o3[1], o3[2], hA[i]); }
    if (xs.hb) { const bc = L.bt ? k1 : [255, 255, 255], X = layer(xs.hb, head); for (let i = 0; i < NN; i++) over(i, X.R[i] / 255 * bc[0], X.G[i] / 255 * bc[1], X.B[i] / 255 * bc[2], X.A[i]); }
    const cv = canvas(), cx = cv.getContext('2d'), id = cx.createImageData(N, N), d = id.data;
    for (let i = 0; i < NN; i++) { const a = oA[i], j = i * 4; if (a <= 0) continue; d[j] = oR[i] / a; d[j + 1] = oG[i] / a; d[j + 2] = oB[i] / a; d[j + 3] = a * 255; }
    cx.putImageData(id, 0, 0); return cv;
  }
  C.compose124 = compose;

  // ================= kept portraits: in memory, and on the phone (IndexedDB) so they aren't made again =================
  const VER = 'p124.1', urls = new Map(), queue = [], waiting = new Map();
  let db = null; const dbp = new Promise(res => { try { const q = indexedDB.open('clubfc_players124', 1); q.onupgradeneeded = () => q.result.createObjectStore('p'); q.onsuccess = () => { db = q.result; res(db); }; q.onerror = () => res(null); } catch (e) { res(null); } });
  // a read or write that hasn't answered in 400 ms is given up (the portrait is then simply made again)
  let NOIDB = false, NOBLOB = false;   // once storage or the encoder has stopped answering, they aren't asked again this session
  const idb = (mode, fn) => NOIDB ? Promise.resolve(null) : Promise.race([dbp.then(d => d ? new Promise(res => { try { const t = d.transaction('p', mode), s = t.objectStore('p'), r = fn(s); r.onsuccess = () => res(r.result); r.onerror = () => res(null); } catch (e) { res(null); } }) : null), new Promise(res => setTimeout(() => { NOIDB = true; res(null); }, 400))]);
  const keep = (key, url) => { urls.set(key, url); if (urls.size > 260) { const k0 = urls.keys().next().value, u0 = urls.get(k0); if (u0.startsWith('blob:')) URL.revokeObjectURL(u0); urls.delete(k0); } };
  const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
  let running = false; const ERRS = []; let STAGE = '';
  async function pump() {
    if (running) return; running = true;
    while (queue.length) {
      const [key, L, age, kit] = queue.shift(); let url = urls.get(key);
      if (!url) { try {
        STAGE = 'idb'; let blob = await idb('readonly', s => s.get(VER + key));
        if (!blob) { STAGE = 'compose'; const cv = await compose(L, age, kit); STAGE = 'blob';
          // the image file is made in the background; if that never finishes (some browsers, headless tests), the canvas is read directly
          blob = NOBLOB ? null : await new Promise(res => { let done = false; const t = setTimeout(() => { if (!done) { done = true; NOBLOB = true; res(null); } }, 600); try { cv.toBlob(b => { if (!done) { done = true; clearTimeout(t); res(b); } }, 'image/webp', .9); } catch (e) { done = true; clearTimeout(t); res(null); } });
          STAGE = 'put'; if (blob) idb('readwrite', s => s.put(blob, VER + key)); else { url = cv.toDataURL('image/webp', .9); keep(key, url); } }
        if (blob && !url) { url = URL.createObjectURL(blob); keep(key, url); }
      } catch (e) { ERRS.push(String(e && e.message || e)); console.warn('portrait', key, e); } }
      const h = waiting.get(key); waiting.delete(key);
      if (url) document.querySelectorAll(`img[data-pp="${h}"]`).forEach(im => { im.src = url; im.classList.add('on'); });
      await new Promise(r => setTimeout(r, 0));
    }
    running = false;
  }
  C.dbg124 = () => ({ queue: queue.length, running, made: urls.size, waiting: waiting.size, errs: ERRS.slice(0, 3), stage: STAGE });
  const kitFor = (p, kit) => { if (kit) return kit; if (p.pos === 'GK') return ['#facc15', '#111827']; if (p.kit) return p.kit; const col = C.college ? C.college() : null; const k = col && C.kitColours ? C.kitColours(col.c1, col.c2) : ['#1d4ed8', '#16a34a']; return [k[0], k[1]]; };
  // the portrait as HTML, the same size and place as the drawn faces it replaces
  C.portrait124 = (p, kit) => {
    const L = lookOf(p), age = ageOf(p), k = kitFor(p, kit && p.pos !== 'GK' ? kit : null);
    const key = [L.f, age, L.h, L.c, L.f[0] === 'm' && L.bu < .25 * (BEARDAGE[age] || 1) ? L.bs : -1, L.fr, L.mo, L.ea, L.hb, L.hb >= 0 && L.bt ? k[0] : '', k[0], k[1]].join('|');
    const url = urls.get(key), h = 'h' + C.hashStr(key).toString(36);
    if (!url && !waiting.has(key)) { waiting.set(key, h); queue.push([key, L, age, k]); setTimeout(pump, 0); }
    return `<span class="pp24"><img data-pp="${h}" class="${url ? 'on' : ''}" src="${url || BLANK}" alt=""></span>`;
  };
  const oFace = C.faceOf;
  C.faceOf = (p, vb) => !p ? '' : C.v5faces() || !p.look ? oFace(p, vb) : C.portrait124(p);
  C.recruitFace = (x, vb, old) => !x ? '' : C.v5faces() || !x.look ? old(x, vb) : C.portrait124(x, x.kit);

  // your squad's portraits are made in the background soon after the game opens, so the Squad page shows them at once
  C.prewarm124 = () => { try { if (C.v5faces()) return; const car = C.car && C.car(); if (car && car.squad) car.squad.forEach(p => p.look && C.portrait124(p)); } catch (e) { } };
  setTimeout(C.prewarm124, 1200);
  // one "What's new" message for a save that was already playing
  const news = () => { const c = C.car(), M = C.meta && C.meta(); if (!M) return; if ((M.seenSys || (M.seenSys = [])).includes('124')) return; M.seenSys.push('124'); if (!((c.b && c.b.hq > 1) || (c.season || 1) > 1)) return C.save();
    C.mail('system', '🆕', 'What\u2019s new in 1.24', `<b>Painted players:</b> every player, yours and every other college's, now has a painted portrait in the style of your coaches. Your players keep their names, ratings and history; each has been given a face from his or her background, a hairstyle and hair color, and for some, facial hair, freckles, earrings or a headband.<br><b>They grow up:</b> a freshman's face matures each year to senior.<br><b>Team colors:</b> jerseys are in each team's own colors.`); C.save(); };
  { const o = C.render; C.render = (...a) => { try { if (C.car()) news(); } catch (e) { console.error(e); } return o(...a); }; }
  // carried saves: every player gets a look from the rules on load, once (SCOPE C)
  const oLoad = C.load; if (oLoad) C.load = (...a) => { const r = oLoad(...a); try { (C.db.careers || []).forEach(car => { if (car && car.squad) { C.assign124(car.squad); if (car.rec && car.rec.list) C.assign124(car.rec.list, car.squad); } }); } catch (e) { console.warn(e); } return r; };
  // Settings -> Test scenarios: switch to the drawn faces and back (SCOPE G.3), and a gallery of new players from the rules
  C.ACTS = C.ACTS || {};
  C.ACTS.pfaces124 = () => { C.setV5faces(!C.v5faces()); C.toast(C.v5faces() ? 'Drawn v5 faces on this device' : 'Painted players on this device'); C.ui.refresh(); };
  C.ACTS.pgal124 = g => C.ui.open('Painted players', () => {
    const mix = ['light', 'light', 'light', 'olive', 'olive', 'olive', 'lbrown', 'ea', 'dark', 'dark'], car = C.car && C.car(), seed = (car && car.id) || 'gal';
    const list = Array.from({ length: 40 }, (_, i) => ({ id: `gal${g}${seed}${i}`, fn: '', ln: '', grp: mix[i % 10], pos: i % 11 ? 'CM' : 'GK', year: 1 + (i >> 2) % 4, look: { female: g === 'w' ? 1 : 0 } }));
    C.assign124(list);
    return `<div class="seg124"><button class="btn sm2 ${g === 'm' ? 'go' : ''}" data-act="pgal124" data-v="m">Men</button><button class="btn sm2 ${g === 'w' ? 'go' : ''}" data-act="pgal124" data-v="w">Women</button></div>
      <p class="note">Each is a new player made from the parts rules (face by group, hairstyle family, hair color, facial hair by age, extras). Year 1 to 4 shows the face at 18, 20, 22 and 24.</p>
      <div class="gal124">${list.map(p => `<div class="g124"><div class="gf">${C.portrait124(p)}</div><small>${p.l24.f.toUpperCase()} · ${({ 1: 18, 2: 20, 3: 22 })[p.year] || 24}<br>${p.l24.h.toUpperCase()} ${C.esc(p.l24.c)}</small></div>`).join('')}</div>`;
  });
})(window.CFC);
