/* Concept gears (the Mastery Engine's visual layer; plan in curriculum/k10/MASTERY-ENGINE.md).
   A concept is a gear. Its teeth are its Practice to 100 skills; its hub is the understanding shown in lessons. Practice
   and understanding are drawn separately and never change each other: a score of 100 fills a tooth, never the hub.

   Real gear geometry, so neighbouring gears fit together like real gears (no connecting lines):
     - every gear uses the same tooth size (module m), so any two gears can mesh;
     - pitch radius R = m·N/2 for N teeth, so a gear with more skills is bigger;
     - two gears mesh when their centres are R1 + R2 apart;
     - the second gear is turned so its teeth sit in the first gear's gaps:
         phase2 = θ + 180° + 180°/N2 − (phase1 − θ)·N1/N2   (θ = direction from gear 1 to gear 2);
     - when the chain turns, each gear's speed is proportional to 1/N and neighbours turn opposite ways, so the teeth
       stay meshed.
   Teeth are stub teeth, the standard engineering answer for gears with few teeth (AGMA 20° stub: shorter teeth so
   small gears don't undercut): addendum 0.7 m, dedendum 0.9 m, straight flanks (a simplified involute), 0.44 of the
   circular pitch thick at the pitch circle and broad at the root, with backlash. Even two 8-tooth gears never touch
   flank to flank (checked by g23/tools/validate-gears.js). Fewer than 8 teeth would undercut, so a gear always
   has at least 8 (a concept with no practice yet gets 8 blank,
   dashed teeth).

   G23Gear.geom(n, m)                 -> { n, m, R, Ra, Rr, Rh }
   G23Gear.gear(o)                    -> SVG markup for one gear centred on (0, 0) (no <svg> wrapper)
       o: { teeth: [score 0..100 | null], hub: 0..1 (fill), hubStyle: 'none'|'emerging'|'developing'|'secure'|'transfer',
            icon, num, planned, phase (deg), m, dur (s, for turning), dir (1 | -1) }
   G23Gear.figure(o)                  -> a standalone <svg> of one gear, role="img" with a text label (o.label)
   G23Gear.layout(sizes, width, m)    -> [{ x, y, phase, dir, brk }] a chain in which each gear meshes with the one before
                                         it, snaking left and right inside `width` without touching any other gear
                                         (brk: no room was left, so this gear starts a new chain on a new row)
   G23Gear.assembly(items, width, o)  -> { svg, pos }: the chain drawn as one <svg>; each gear is a focusable button
                                         (data-i) with an aria-label
   G23Gear.state(teeth, hubStyle)     -> { key, label }: discovered, constructing, practice, operational, mastered
   G23Gear.milestone(score)           -> { key, label }: the five practice milestones
   G23Gear.turn(svgEl, on)            -> starts or stops the turning (off when the reader prefers reduced motion)
   Colours (VISUALS.md section 4 meanings): steel = not yet, blue = practice under way, brass = practice at 100,
   teal = understanding. Never colour alone: a tooth's fill height is its score, and the hub's fill level and outline
   style show the understanding. */
(function () {
  'use strict';
  var C = { steel: '#A7B1BC', steelD: '#6E7A87', rim: '#C5CDD6', face: '#F3F5F7', blank: '#E4E8ED', blue: '#4F86B5', blueL: '#DCE8F2',
    brass: '#C8962E', brassD: '#8E6A1E', teal: '#9ED8CA', tealD: '#1F7A66', tealL: '#E3F4F0', ink: '#24313F' };
  var DEG = Math.PI / 180;
  function f(x) { return Math.round(x * 100) / 100; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function geom(n, m) {
    m = m || 12; n = Math.max(8, n || 8);
    var R = m * n / 2, Ra = R + 0.7 * m, Rr = R - 0.9 * m;
    return { n: n, m: m, R: R, Ra: Ra, Rr: Rr, Rh: Math.max(10, Rr * 0.62) };
  }
  // tooth outline pointing along +x, as [radius, half-width] pairs from root to tip (widths along the arc, in px)
  function toothPts(g, frac) {
    var p = Math.PI * g.m, r0 = g.Rr - 1, rP = g.R, rA = g.Ra;
    var prof = [[r0, 0.62 * p / 2], [rP, 0.44 * p / 2], [rA - 0.25 * g.m, 0.3 * p / 2], [rA, 0.24 * p / 2]];
    if (frac != null && frac < 1) { // the filled part: from the root up to frac of the tooth's height
      var top = r0 + (rA - r0) * frac, cut = [];
      for (var i = 0; i < prof.length; i++) {
        if (prof[i][0] <= top) cut.push(prof[i]);
        else { var a = prof[i - 1], b = prof[i], t = (top - a[0]) / (b[0] - a[0]); cut.push([top, a[1] + (b[1] - a[1]) * t]); break; }
      }
      prof = cut;
    }
    var left = prof.map(function (q) { var ang = q[1] / q[0]; return [q[0] * Math.cos(ang), -q[0] * Math.sin(ang)]; });
    var right = prof.slice().reverse().map(function (q) { var ang = q[1] / q[0]; return [q[0] * Math.cos(ang), q[0] * Math.sin(ang)]; });
    return left.concat(right).map(function (q) { return f(q[0]) + ',' + f(q[1]); }).join(' ');
  }
  function milestone(s) {
    if (s == null || s <= 0) return { key: 'none', label: 'Not started' };
    if (s >= 100) return { key: 'gold', label: 'Mastered' };
    if (s >= 90) return { key: 'nearly', label: 'Nearly mastered' };
    if (s >= 50) return { key: 'strong', label: 'Strengthening' };
    return { key: 'build', label: 'Building' };
  }
  function state(teeth, hubStyle) {
    var t = (teeth || []).filter(function (x) { return x != null; }), done = t.filter(function (x) { return x >= 100; }).length;
    var allDone = t.length > 0 && done === (teeth || []).length, sec = hubStyle === 'secure' || hubStyle === 'transfer';
    if (sec && allDone) return { key: 'mastered', label: 'Fully mastered' };
    if (sec) return { key: 'operational', label: 'Operational' };
    if (allDone) return { key: 'practice', label: 'Practice complete' };
    if (t.some(function (x) { return x > 0; }) || hubStyle === 'emerging' || hubStyle === 'developing') return { key: 'constructing', label: 'Constructing' };
    return { key: 'discovered', label: 'Not started' };
  }

  function gear(o) {
    o = o || {};
    var teeth = o.teeth && o.teeth.length ? o.teeth : null, g = geom(teeth ? teeth.length : 8, o.m), n = g.n, out = [];
    var blankN = teeth ? n - teeth.length : n; // padded teeth (fewer than 8 skills) are blank
    out.push('<g class="gr-rot" transform="rotate(' + f(o.phase || 0) + ')">');
    if (o.dur) out.push('<animateTransform attributeName="transform" type="rotate" from="' + f(o.phase || 0) + '" to="' + f((o.phase || 0) + 360 * (o.dir || 1)) + '" dur="' + f(o.dur) + 's" repeatCount="indefinite"/>');
    for (var k = 0; k < n; k++) {
      var s = teeth && k < teeth.length ? teeth[k] : null, rot = 'rotate(' + f(k * 360 / n) + ')';
      var planned = o.planned || !teeth || k >= teeth.length, ms = milestone(s);
      if (planned) { out.push('<polygon transform="' + rot + '" points="' + toothPts(g) + '" fill="' + C.face + '" stroke="' + C.steel + '" stroke-width="1.2" stroke-dasharray="3 2"/>'); continue; }
      if (ms.key === 'gold') { out.push('<polygon class="gr-tooth gold" transform="' + rot + '" points="' + toothPts(g) + '" fill="' + C.brass + '" stroke="' + C.brassD + '" stroke-width="1.6"/>'); continue; }
      out.push('<polygon class="gr-tooth" transform="' + rot + '" points="' + toothPts(g) + '" fill="' + C.blank + '" stroke="' + C.steelD + '" stroke-width="1.2"/>');
      if (s > 0) out.push('<polygon transform="' + rot + '" points="' + toothPts(g, Math.max(0.12, s / 100)) + '" fill="' + C.blue + '" stroke="none"/>');
    }
    void blankN;
    // body: rim, face, spokes ring, hub
    out.push('<circle r="' + f(g.Rr) + '" fill="' + (o.planned ? C.face : C.rim) + '" stroke="' + C.steelD + '" stroke-width="1.4"' + (o.planned ? ' stroke-dasharray="4 3"' : '') + '/>');
    out.push('<circle r="' + f(g.Rr - 0.55 * g.m) + '" fill="' + C.face + '" stroke="' + C.steel + '" stroke-width="1"/>');
    out.push('</g>');
    // hub: does not turn its contents upside down; the fill rises like a level
    var rh = g.Rh, hs = o.planned ? 'none' : (o.hubStyle || 'none'), lvl = Math.max(0, Math.min(1, o.hub != null ? o.hub : { none: 0, emerging: 0.25, developing: 0.5, secure: 1, transfer: 1 }[hs] || 0));
    var cid = 'grc' + Math.random().toString(36).slice(2, 8);
    out.push('<clipPath id="' + cid + '"><circle r="' + f(rh) + '"/></clipPath>');
    out.push('<circle r="' + f(rh) + '" fill="#fff"/>');
    if (lvl > 0) out.push('<rect clip-path="url(#' + cid + ')" x="' + f(-rh) + '" y="' + f(rh - 2 * rh * lvl) + '" width="' + f(2 * rh) + '" height="' + f(2 * rh * lvl) + '" fill="' + C.teal + '"/>');
    var hubStroke = hs === 'secure' || hs === 'transfer' ? C.tealD : hs === 'none' ? C.steelD : C.tealD;
    out.push('<circle r="' + f(rh) + '" fill="none" stroke="' + hubStroke + '" stroke-width="' + (hs === 'secure' || hs === 'transfer' ? 2.4 : 1.4) + '"' + (hs === 'emerging' ? ' stroke-dasharray="3 2"' : '') + (o.planned ? ' stroke-dasharray="4 3"' : '') + '/>');
    if (hs === 'transfer') out.push('<circle r="' + f(rh + 3.5) + '" fill="none" stroke="' + C.tealD + '" stroke-width="1.4"/>');
    if (o.icon || o.num != null) {
      var big = rh >= 22, fs = Math.max(13, Math.min(26, rh * 0.75));
      if (o.icon) out.push('<text class="gr-ic" y="' + f(big && o.num != null ? -rh * 0.12 : 0) + '" text-anchor="middle" dominant-baseline="central" font-size="' + f(fs) + '" aria-hidden="true">' + esc(o.icon) + '</text>');
      if (o.num != null && (big || !o.icon)) out.push('<text class="gr-num" y="' + f(o.icon ? rh * 0.52 : 0) + '" text-anchor="middle" dominant-baseline="central" font-size="13" font-weight="800" fill="' + C.ink + '" paint-order="stroke" stroke="#fff" stroke-width="3">' + esc(o.num) + '</text>');
    }
    return out.join('');
  }

  function figure(o) {
    var g = geom(o.teeth && o.teeth.length ? o.teeth.length : 8, o.m), pad = 6, s = 2 * (g.Ra + pad) + (o.phase == null ? 0 : 0);
    return '<svg class="gr-fig" viewBox="' + f(-s / 2) + ' ' + f(-s / 2) + ' ' + f(s) + ' ' + f(s) + '" width="' + f(o.size || s) + '" height="' + f(o.size || s) + '" role="img" aria-label="' + esc(o.label || '') + '">' + gear(o) + '</svg>';
  }

  // a meshing chain: gear i meshes with gear i-1 only; it snakes right, wraps down, snakes left, inside `width`
  function layout(sizes, width, m) {
    m = m || 12;
    var G = sizes.map(function (n) { return geom(n, m); }), pos = [], pad = 4, gap = 0.6 * m, zig = 24, dir = 1;
    function clear(c, i) {
      for (var j = 0; j < i - 1; j++) { var d = Math.hypot(c.x - pos[j].x, c.y - pos[j].y); if (d < G[i].Ra + G[j].Ra + gap) return false; }
      return true;
    }
    G.forEach(function (g, i) {
      if (!i) { pos.push({ x: pad + g.Ra, y: pad + g.Ra + zig * 0.5, phase: -90, dir: 1 }); return; }
      var p = pos[i - 1], d = G[i - 1].R + g.R, pick = null;
      function at(deg) { return { x: p.x + d * Math.cos(deg * DEG), y: p.y + d * Math.sin(deg * DEG), th: deg }; }
      function fits(c) { return c.x - g.Ra >= pad - 0.5 && c.x + g.Ra <= width - pad + 0.5 && c.y - g.Ra >= pad - 0.5 && clear(c, i); }
      var side = i % 2 ? 1 : -1, base = dir > 0 ? 0 : 180;
      [side * zig, -side * zig, 0, side * 45, -side * 45].some(function (a) { var c = at(base + dir * a); if (fits(c)) { pick = c; return true; } return false; });
      if (!pick) { // wrap: go down, then turn round
        [90, 90 - dir * 25, 90 + dir * 25, 90 - dir * 50, 90 + dir * 50].some(function (a) { var c = at(a); if (fits(c)) { pick = c; return true; } return false; });
        if (pick) dir = -dir;
      }
      if (!pick) for (var a = 0; a < 360 && !pick; a += 5) { var c = at(90 + a); if (fits(c)) pick = c; }
      if (!pick) { // boxed in: start a new chain on a fresh row below everything (this gear does not mesh with the last)
        var low = 0; pos.forEach(function (q, j) { low = Math.max(low, q.y + G[j].Ra); });
        dir = 1; pos.push({ x: pad + g.Ra, y: low + gap + g.Ra + zig * 0.5, phase: -90, dir: 1, brk: true }); return;
      }
      var th = pick.th, ph = th + 180 + 180 / g.n - (p.phase - th) * G[i - 1].n / g.n;
      pos.push({ x: pick.x, y: pick.y, phase: ((ph % 360) + 360) % 360, dir: -(p.dir || 1) });
    });
    return pos;
  }

  function assembly(items, width, o) {
    o = o || {}; var m = o.m || 12;
    var sizes = items.map(function (it) { return it.teeth && it.teeth.length ? it.teeth.length : 8; }), pos = layout(sizes, width, m);
    var G = sizes.map(function (n) { return geom(n, m); }), maxY = 0, maxX = 0, T0 = o.period || 14;
    pos.forEach(function (p, i) { maxY = Math.max(maxY, p.y + G[i].Ra); maxX = Math.max(maxX, p.x + G[i].Ra); });
    var body = items.map(function (it, i) {
      var g = G[i], dirn = pos[i].dir || 1;
      return '<g class="gr-gear' + (it.planned ? ' planned' : '') + (it.sel ? ' sel' : '') + '" data-i="' + i + '" transform="translate(' + f(pos[i].x) + ' ' + f(pos[i].y) + ')" tabindex="0" role="button" aria-label="' + esc(it.label || '') + '">' +
        '<circle class="gr-focus" r="' + f(g.Ra + 3) + '" fill="none"/>' +
        gear({ teeth: it.teeth, hub: it.hub, hubStyle: it.hubStyle, icon: it.icon, num: it.num, planned: it.planned, phase: pos[i].phase, m: m, dur: T0 * g.n / 10, dir: dirn }) + '</g>';
    }).join('');
    var h = Math.ceil(maxY + 4), w = Math.ceil(Math.min(width, maxX + 4));
    return { svg: '<svg class="gr-asm" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="group" aria-label="' + esc(o.label || '') + '">' + body + '</svg>', pos: pos };
  }

  function reduced() { try { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function turn(svg, on) {
    if (!svg || !svg.pauseAnimations) return false;
    if (on && !reduced()) { svg.unpauseAnimations(); return true; }
    svg.pauseAnimations(); return false;
  }
  // gears start still: pause every assembly as soon as it is in the page
  function still(root) { [].forEach.call((root || document).querySelectorAll('svg.gr-asm, svg.gr-fig'), function (s) { if (s.pauseAnimations) { s.pauseAnimations(); s.setCurrentTime && s.setCurrentTime(0); } }); }

  window.G23Gear = { _tooth: toothPts, geom: geom, gear: gear, figure: figure, layout: layout, assembly: assembly, state: state, milestone: milestone, turn: turn, still: still, reduced: reduced, colours: C };
})();
