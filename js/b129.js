// SoccerU 1.29 (SCOPE_1.29): the Technology Lab. The parts and the gear page are in b127.js; this moves a 1.28 save over.
(function (C) {
  const news = () => { const c = C.car(), M = C.meta(); C.labTick29(); const w = c.lab29.was || 0, old = c.lab29.old;
    if ((M.seenSys || (M.seenSys = [])).includes('129')) return; M.seenSys.push('129'); delete c.lab29.was; delete c.lab29.old; if (!old || !((c.b && c.b.hq > 1) || (c.season || 1) > 1)) return C.save();
    C.mail('system', '🆕', 'What’s new in 1.29', `<b>The Parts Workshop is now the Technology Lab.</b> It makes Kit parts all the time, even while you are away, and they go straight into your Inventory. There is nothing to collect.${w ? ` The <b>${C.full(w)} Common Kit parts</b> that were waiting are in your Inventory.` : ''}<br><b>Coach gear moves there too:</b> craft, merge and dismantle in the Technology Lab.${C.craftQ27() ? ' The item you were crafting carries on and finishes at the same time.' : ''}<br><b>The Kit Room</b> still sets how far gear can be upgraded: 10 levels above its own.`, null); C.save(); };
  { const o = C.newCareer; C.newCareer = x => { const c = o(x); c.lab29 = { t: C.now(), lv: 0, f: 0 }; if (c.store) delete c.store.workshop; C.save(); return c; }; }
  { const o = C.render; C.render = (...a) => { try { if (C.car() && C.meta) news(); } catch (e) { console.error(e); } return o(...a); }; }
})(window.CFC);
