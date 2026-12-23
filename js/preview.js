/*
 * Geometry previews: dimensioned SVG sketches generated from a calculator's inputs.
 * Each preview receives the SI inputs, the calculation result and a colour set, and returns
 * {svg, notes}. Thin features and deformations are exaggerated so they stay visible; the
 * sketch says so whenever that happens.
 */
(function (root) {
  'use strict';
  var PEC = root.PEC, PI = Math.PI;
  var uid = 0;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // "F_z" → F with a lowered, smaller z (SVG has no portable subscript).
  function subs(s) {
    return s.replace(/_([A-Za-z0-9]+)/g, '<tspan font-size="0.75em" dy="0.3em">$1</tspan><tspan dy="-0.3em">\u200b</tspan>');
  }
  function n(v) { return Math.round(v * 10) / 10; }
  function attrs(a) {
    return Object.keys(a || {}).map(function (k) { return a[k] === undefined || a[k] === null ? '' : ' ' + k + '="' + esc(a[k]) + '"'; }).join('');
  }
  // "value unit" label for an SI value, in the current unit system (`unit` is the metric unit).
  function qty(v, unit) { return PEC.units.q(v, unit, 3); }
  // Format a length (SI metres) in mm (or inches) for labels.
  function mm(v) { return qty(v, 'mm'); }
  // Translate sketch text (notes stay in English here and are translated where they are shown).
  function T(str, vars) { return PEC.t(str, vars); }

  // Small SVG builder bound to one colour set and one id namespace.
  function Sketch(W, H, c) {
    var id = 'pv' + (++uid);
    var parts = [];
    var s = {
      W: W, H: H, c: c, id: id,
      add: function (str) { parts.push(str); return s; },
      line: function (x1, y1, x2, y2, a) {
        return s.add('<line' + attrs(Object.assign({ x1: n(x1), y1: n(y1), x2: n(x2), y2: n(y2), stroke: c.fg, 'stroke-width': 1.5 }, a)) + '/>');
      },
      rect: function (x, y, w, h, a) {
        return s.add('<rect' + attrs(Object.assign({ x: n(x), y: n(y), width: n(Math.max(w, 0)), height: n(Math.max(h, 0)), fill: c.fill, stroke: c.fg, 'stroke-width': 1.5 }, a)) + '/>');
      },
      path: function (d, a) { return s.add('<path' + attrs(Object.assign({ d: d, fill: 'none', stroke: c.fg, 'stroke-width': 1.5 }, a)) + '/>'); },
      circle: function (x, y, r, a) { return s.add('<circle' + attrs(Object.assign({ cx: n(x), cy: n(y), r: n(r), fill: c.fill, stroke: c.fg, 'stroke-width': 1.5 }, a)) + '/>'); },
      text: function (x, y, str, a) {
        return s.add('<text' + attrs(Object.assign({ x: n(x), y: n(y), fill: c.fg, 'font-size': 12, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, a)) + '>' + subs(esc(str)) + '</text>');
      },
      // Hatched fixed support.
      ground: function (x, y, w, h) { return s.rect(x, y, w, h, { fill: 'url(#' + id + 'h)' }); },
      arrow: function (x1, y1, x2, y2, a) {
        return s.line(x1, y1, x2, y2, Object.assign({ stroke: c.accent, 'stroke-width': 2, 'marker-end': 'url(#' + id + 'a)' }, a));
      },
      // Dimension between two points, drawn at a perpendicular offset `off` (px).
      dim: function (x1, y1, x2, y2, label, off, a) {
        a = a || {};
        var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1;
        var ux = -dy / L, uy = dx / L, e = off >= 0 ? 1 : -1;
        var ax = x1 + ux * off, ay = y1 + uy * off, bx = x2 + ux * off, by = y2 + uy * off;
        if (Math.abs(off) > 1) {
          s.line(x1, y1, ax + ux * 4 * e, ay + uy * 4 * e, { stroke: c.muted, 'stroke-width': 0.8 });
          s.line(x2, y2, bx + ux * 4 * e, by + uy * 4 * e, { stroke: c.muted, 'stroke-width': 0.8 });
        }
        var inner = L > 22;
        s.line(ax, ay, bx, by, { stroke: c.muted, 'stroke-width': 1, 'marker-start': inner ? 'url(#' + id + 'd)' : null, 'marker-end': inner ? 'url(#' + id + 'd)' : null });
        var ang = Math.atan2(dy, dx) * 180 / PI;
        if (ang > 90) ang -= 180;
        if (ang <= -90) ang += 180;
        var tx = (ax + bx) / 2 + ux * 9 * e, ty = (ay + by) / 2 + uy * 9 * e;
        if (a.labelAt) { tx = a.labelAt[0]; ty = a.labelAt[1]; ang = 0; }
        return s.text(tx, ty, label, { transform: 'rotate(' + n(ang) + ' ' + n(tx) + ' ' + n(ty) + ')', fill: c.muted, 'font-size': 11 });
      },
      toString: function () {
        var defs = '<defs>' +
          '<pattern id="' + id + 'h" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="' + c.bg + '"/><line x1="0" y1="0" x2="0" y2="6" stroke="' + c.muted + '" stroke-width="1.2"/></pattern>' +
          '<marker id="' + id + 'a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="' + c.accent + '"/></marker>' +
          '<marker id="' + id + 'd" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1L10 5L0 9z" fill="' + c.muted + '"/></marker>' +
          '</defs>';
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" font-family="system-ui, -apple-system, Segoe UI, sans-serif">' +
          '<rect width="' + W + '" height="' + H + '" fill="' + c.bg + '"/>' + defs + parts.join('') + '</svg>';
      }
    };
    return s;
  }

  // Animation: `anim` is the cycle phase in [0, 1). Static sketches (anim undefined) show full load;
  // animated ones ramp the load up and back down so the motion is visible.
  function loadOf(anim) { return anim === undefined ? 1 : Math.sin(PI * anim); }
  function resItem(res, sym) { return ((res && res.results) || []).filter(function (r) { return r.sym === sym; })[0]; }
  // "sym = value unit" for a result, with its value scaled by `f` (the current load fraction).
  function resText(res, sym, f) {
    var r = resItem(res, sym);
    if (!r || typeof r.value !== 'number') return '';
    var v = (f === undefined ? 1 : f) * r.value;
    return sym + ' = ' + PEC.fmt(r.unit && r.unit !== '-' ? PEC.fromSI(v, r.unit) : v, 3) + (r.unit && r.unit !== '-' ? ' ' + r.unit : '');
  }
  function caption(f, parts) {
    return [T('load {p} %', { p: Math.round(f * 100) })].concat(parts.filter(Boolean)).join(' · ');
  }
  function rotPt(p, o, deg) {
    var a = deg * PI / 180, cs = Math.cos(a), sn = Math.sin(a), dx = p[0] - o[0], dy = p[1] - o[1];
    return [o[0] + dx * cs - dy * sn, o[1] + dx * sn + dy * cs];
  }

  function polyline(pts) {
    return pts.map(function (p, k) { return (k ? 'L' : 'M') + n(p[0]) + ' ' + n(p[1]); }).join(' ');
  }

  // Visual size of a thin feature: true scale, but never thinner than `min` px.
  function vis(v, scale, min) { return Math.max(v * scale, min); }

  // ---------------------------------------------------------------- cross-sections
  // Draws a section centred at (cx, cy) inside a box of size `box`. Returns notes.
  function drawSection(s, i, cx, cy, box, opts) {
    opts = opts || {};
    var c = s.c, notes = [];
    var dims = { rect: [i.w, i.h], hollowRect: [i.wo, i.ho], circle: [i.d, i.d], tube: [i.do, i.do], ibeam: [i.w, i.h], triangle: [i.w, i.h], ellipse: [2 * i.r1, 2 * i.r2] }[i.shape];
    if (!dims || !(dims[0] > 0) || !(dims[1] > 0)) return notes;
    var k = box / Math.max(dims[0], dims[1]);
    var W = dims[0] * k, H = dims[1] * k, x0 = cx - W / 2, y0 = cy - H / 2;
    var thin = function (v) { var p = v * k; if (p < 2.5) { notes.push('section walls drawn thicker than scale'); } return Math.max(p, 2.5); };
    switch (i.shape) {
      case 'rect':
        s.rect(x0, y0, Math.max(W, 2.5), Math.max(H, 2.5));
        if (W < 2.5 || H < 2.5) notes.push('thin section drawn thicker than scale');
        break;
      case 'hollowRect': {
        var tw = thin((i.wo - i.wi) / 2), th = thin((i.ho - i.hi) / 2);
        s.path('M' + n(x0) + ' ' + n(y0) + 'h' + n(W) + 'v' + n(H) + 'h' + n(-W) + 'z M' + n(x0 + tw) + ' ' + n(y0 + th) + 'v' + n(H - 2 * th) + 'h' + n(W - 2 * tw) + 'v' + n(-(H - 2 * th)) + 'z', { fill: c.fill, 'fill-rule': 'evenodd' });
        break;
      }
      case 'circle': s.circle(cx, cy, W / 2); break;
      case 'tube': {
        var ri = Math.min(i.di * k / 2, W / 2 - 2.5);
        s.path('M' + n(cx - W / 2) + ' ' + n(cy) + 'a' + n(W / 2) + ' ' + n(W / 2) + ' 0 1 0 ' + n(W) + ' 0a' + n(W / 2) + ' ' + n(W / 2) + ' 0 1 0 ' + n(-W) + ' 0z' +
          'M' + n(cx - ri) + ' ' + n(cy) + 'a' + n(ri) + ' ' + n(ri) + ' 0 1 0 ' + n(2 * ri) + ' 0a' + n(ri) + ' ' + n(ri) + ' 0 1 0 ' + n(-2 * ri) + ' 0z', { fill: c.fill, 'fill-rule': 'evenodd' });
        if (i.di * k / 2 > W / 2 - 2.5) notes.push('tube wall drawn thicker than scale');
        break;
      }
      case 'ibeam': {
        var tf = thin(i.t1), tw2 = thin(i.t2);
        s.path(polyline([[x0, y0], [x0 + W, y0], [x0 + W, y0 + tf], [cx + tw2 / 2, y0 + tf], [cx + tw2 / 2, y0 + H - tf], [x0 + W, y0 + H - tf], [x0 + W, y0 + H], [x0, y0 + H], [x0, y0 + H - tf], [cx - tw2 / 2, y0 + H - tf], [cx - tw2 / 2, y0 + tf], [x0, y0 + tf]]) + 'z', { fill: c.fill });
        break;
      }
      case 'triangle':
        s.path(polyline([[x0, y0 + H], [x0 + W, y0 + H], [cx, y0]]) + 'z', { fill: c.fill });
        break;
      case 'ellipse':
        s.add('<ellipse' + attrs({ cx: n(cx), cy: n(cy), rx: n(W / 2), ry: n(H / 2), fill: c.fill, stroke: c.fg, 'stroke-width': 1.5 }) + '/>');
        break;
    }
    // Neutral axes
    var cyN = i.shape === 'triangle' ? y0 + H * 2 / 3 : cy;
    s.line(x0 - 10, cyN, x0 + W + 10, cyN, { stroke: c.accent, 'stroke-width': 0.8, 'stroke-dasharray': '6 3 1 3' });
    s.line(cx, y0 - 10, cx, y0 + H + 10, { stroke: c.accent, 'stroke-width': 0.8, 'stroke-dasharray': '6 3 1 3' });
    s.text(x0 + W + 16, cyN, 'x', { fill: c.accent, 'font-size': 11, 'font-style': 'italic' });
    s.text(cx, y0 - 16, 'y', { fill: c.accent, 'font-size': 11, 'font-style': 'italic' });
    if (opts.dims !== false) {
      var lab = { rect: ['w', 'h'], hollowRect: ['wₒ', 'hₒ'], circle: ['d', null], tube: ['dₒ', null], ibeam: ['w', 'h'], triangle: ['w', 'h'], ellipse: ['2r₁', '2r₂'] }[i.shape];
      s.dim(x0, y0 + H, x0 + W, y0 + H, lab[0] + ' = ' + mm(dims[0]), 16);
      if (lab[1]) s.dim(x0, y0, x0, y0 + H, lab[1] + ' = ' + mm(dims[1]), 16);
      if (i.shape === 'tube') s.text(cx, y0 + H + 42, 'dᵢ = ' + mm(i.di), { fill: c.muted, 'font-size': 11 });
      if (i.shape === 'hollowRect') s.text(cx, y0 + H + 42, 'wᵢ × hᵢ = ' + PEC.fmt(PEC.units.toDisplay(i.wi * 1e3, 'mm'), 3) + ' × ' + mm(i.hi), { fill: c.muted, 'font-size': 11 });
      if (i.shape === 'ibeam') s.text(cx, y0 + H + 42, 't₁ = ' + mm(i.t1) + ', t₂ = ' + mm(i.t2), { fill: c.muted, 'font-size': 11 });
    }
    return notes;
  }

  function sectionPreview(i, res, c) {
    var s = Sketch(360, 250, c);
    var notes = drawSection(s, i, 180, 115, 140);
    return { svg: s.toString(), notes: notes };
  }

  // ---------------------------------------------------------------- leaf / rod spring
  function springPreview(i, res, c, rod, anim) {
    var s = Sketch(440, 320, c), notes = [], lf = loadOf(anim);
    var L = i.L, thick = rod ? i.d : i.t, S = i.shape === 'S';
    var k = 210 / L, xc = 120, yb = 270, yt = yb - L * k;
    var tp = vis(thick, k, 3);
    if (thick * k < 3) notes.push(rod ? 'diameter drawn thicker than scale' : 'thickness drawn thicker than scale');
    // Exaggerated deflection for visibility
    var uxFull = Math.min(Math.max(i.ux * k, 18), 55), uxPx = uxFull * lf;
    if (Math.abs(uxFull - i.ux * k) > 0.5) notes.push(i.ux * k < uxFull ? 'deflection exaggerated for clarity' : 'deflection reduced for clarity');
    var shapeFn = S ? function (z) { return 3 * z * z - 2 * z * z * z; } : function (z) { return (3 * z * z - z * z * z) / 2; };

    s.ground(xc - 60, yb, 120, 22);
    s.rect(xc - tp / 2, yt, tp, yb - yt);
    if (S) s.rect(xc - 45, yt - 22, 90, 22, { fill: c.fill2 });
    // Deformed shape
    var pts = [];
    for (var q = 0; q <= 40; q++) { var z = q / 40; pts.push([xc + uxPx * shapeFn(z), yb - z * (yb - yt)]); }
    s.path(polyline(pts), { stroke: c.accent, 'stroke-dasharray': '5 4', 'stroke-width': 1.5 });
    if (S) s.rect(xc - 45 + uxPx, yt - 22, 90, 22, { fill: 'none', stroke: c.accent, 'stroke-dasharray': '5 4' });
    // Force
    var fy = S ? yt - 11 : yt, fx = xc + uxPx + (S ? 45 : 0) + 8;
    if (lf > 0.05) s.arrow(fx, fy, fx + 40 * lf, fy);
    s.text(fx + 22, fy - 12, 'Fₓ', { fill: c.accent, 'font-style': 'italic' });
    // Dimensions
    s.dim(xc - tp / 2, yb, xc - tp / 2, yt, 'L = ' + mm(L), -42);
    s.dim(xc, S ? yt - 30 : yt - 8, xc + uxFull, S ? yt - 30 : yt - 8, 'uₓ = ' + mm(i.ux), -14);
    s.text(xc, yb + 34, T(S ? 'S-shape (end guided)' : 'C-shape (end free)'), { fill: c.muted, 'font-size': 11 });

    // Cross-section (view from above)
    var sx = 330, sy = 120;
    s.text(sx, 30, T('Cross-section'), { 'font-weight': 600 });
    if (rod) {
      s.circle(sx, sy, 34);
      s.dim(sx - 34, sy + 34, sx + 34, sy + 34, 'd = ' + mm(i.d), 18);
    } else {
      var bw = 140, kk = bw / i.b, tt = vis(i.t, kk, 3);
      if (i.t * kk < 3) notes.push('section thickness drawn thicker than scale');
      s.rect(sx - tt / 2, sy - bw / 2, tt, bw);
      s.dim(sx + tt / 2, sy - bw / 2, sx + tt / 2, sy + bw / 2, 'b = ' + mm(i.b), -16);
      s.dim(sx - tt / 2, sy + bw / 2, sx + tt / 2, sy + bw / 2, 't = ' + mm(i.t), 14, { labelAt: [sx, sy + bw / 2 + 32] });
    }
    s.arrow(sx - 70, sy + 130, sx - 30, sy + 130, { stroke: c.muted, 'stroke-width': 1 });
    s.text(sx - 20, sy + 130, 'x', { fill: c.muted, 'font-style': 'italic' });
    return { svg: s.toString(), notes: notes, caption: caption(lf, ['uₓ = ' + mm(lf * i.ux), resText(res, 'Fₓ', lf), resText(res, 'σ_max', lf)]) };
  }

  // ---------------------------------------------------------------- folded leaf spring
  function foldedPreview(i, res, c, anim) {
    var s = Sketch(420, 320, c), notes = [], lf = loadOf(anim);
    var k = 200 / Math.max(i.L1, i.L2), x0 = 90, y0 = 270;
    var tp = vis(i.t, k, 3);
    if (i.t * k < 3) notes.push('thickness drawn thicker than scale');
    var xe = x0 + i.L2 * k, yt = y0 - i.L1 * k;
    s.ground(x0 - 40, y0, 80, 20);
    s.rect(x0 - tp / 2, yt - tp / 2, tp, y0 - yt + tp / 2);
    s.rect(x0 - tp / 2, yt - tp / 2, xe - x0 + tp / 2, tp);
    s.rect(xe, yt - 14, 26, 28, { fill: c.fill2 });
    // Force at angle θ (x to the right, y up)
    var fx = Math.cos(i.theta), fy = Math.sin(i.theta), px = xe + 13, py = yt;
    s.arrow(px + fx * 12, py - fy * 12, px + fx * 62, py - fy * 62);
    s.text(px + fx * 74, py - fy * 74, 'F, θ = ' + PEC.fmt(i.theta * 180 / PI, 3) + '°', { fill: c.accent, 'font-size': 11 });
    // Displacement direction φ
    var dxs = res.results.filter(function (r) { return r.sym === 'φ'; })[0];
    if (dxs) {
      var ph = dxs.value;
      s.line(px, py, px + Math.cos(ph) * 40, py - Math.sin(ph) * 40, { stroke: c.muted, 'stroke-dasharray': '4 3', 'marker-end': 'url(#' + s.id + 'd)' });
      s.text(px + Math.cos(ph) * 50, py - Math.sin(ph) * 50 + 10, 'δs', { fill: c.muted, 'font-size': 11, 'font-style': 'italic' });
      if (anim !== undefined) {
        // Deflected legs (exaggerated): the corner follows part of the end displacement.
        var ddx = Math.cos(ph) * 30 * lf, ddy = -Math.sin(ph) * 30 * lf;
        var cpts = [], q;
        for (q = 0; q <= 20; q++) { var z = q / 20; cpts.push([x0 + ddx * 0.5 * z * z, y0 - (y0 - yt) * z + ddy * 0.5 * z * z]); }
        for (q = 1; q <= 20; q++) { var w = q / 20; cpts.push([x0 + ddx * 0.5 + (xe - x0) * w + ddx * 0.5 * w, yt + ddy * (0.5 + 0.5 * w)]); }
        s.path(polyline(cpts), { stroke: c.accent, 'stroke-dasharray': '5 4' });
        s.rect(xe + ddx, yt - 14 + ddy, 26, 28, { fill: 'none', stroke: c.accent, 'stroke-dasharray': '5 4' });
      }
    }
    s.dim(x0, y0, x0, yt, 'L₁ = ' + mm(i.L1), 30);
    s.dim(x0, yt, xe, yt, 'L₂ = ' + mm(i.L2), -34);
    s.text(xe - (xe - x0) / 2, y0 + 34, T('width b = {b}, thickness t = {t}', { b: mm(i.b), t: mm(i.t) }), { fill: c.muted, 'font-size': 11 });
    s.arrow(330, 290, 370, 290, { stroke: c.muted, 'stroke-width': 1 }); s.text(380, 290, 'x', { fill: c.muted, 'font-style': 'italic' });
    s.arrow(330, 290, 330, 250, { stroke: c.muted, 'stroke-width': 1 }); s.text(330, 240, 'y', { fill: c.muted, 'font-style': 'italic' });
    if (anim !== undefined) notes.push('deflection exaggerated for clarity');
    return { svg: s.toString(), notes: notes, caption: caption(lf, [resText(res, 'δs_abs', lf), resText(res, 'σ_max', lf)]) };
  }

  // ---------------------------------------------------------------- notch hinge
  function hingeNotch(s, cx, cy, h, r1, r2, half, c) {
    // Body edges at cx ± (h/2 + r); circular cuts centred on the edges, a flat side has no cut.
    var xl = cx - h / 2 - r1, xr = cx + h / 2 + (isFinite(r2) ? r2 : 0);
    s.rect(xl, cy - half, xr - xl, 2 * half, { stroke: 'none' });
    s.line(xl, cy - half, xl, cy + half); s.line(xr, cy - half, xr, cy + half);
    if (r1 > 0) s.path('M' + n(xl) + ' ' + n(cy - r1) + 'A' + n(r1) + ' ' + n(r1) + ' 0 0 1 ' + n(xl) + ' ' + n(cy + r1), { fill: c.bg });
    if (isFinite(r2) && r2 > 0) s.path('M' + n(xr) + ' ' + n(cy - r2) + 'A' + n(r2) + ' ' + n(r2) + ' 0 0 0 ' + n(xr) + ' ' + n(cy + r2), { fill: c.bg });
    return { xl: xl, xr: xr };
  }

  // Draws a notch block whose upper half is rotated by `rot` degrees about the neck centre (cx, cy):
  // the rotation is concentrated in the thin neck and both halves stay rigid. Returns the body edges.
  function bentNotch(s, cx, cy, h, r1, r2, half, c, rot) {
    var w = h + r1 + (isFinite(r2) ? r2 : 0);
    var top = s.id + 'ct' + (++uid), bot = s.id + 'cb' + uid;
    s.add('<clipPath id="' + bot + '"><rect x="' + n(cx - w - 50) + '" y="' + n(cy - 0.6) + '" width="' + n(2 * w + 100) + '" height="' + n(half + 50) + '"/></clipPath>'); // small overlap hides the seam
    s.add('<clipPath id="' + top + '"><rect x="' + n(cx - w - 50) + '" y="' + n(cy - half - 50) + '" width="' + n(2 * w + 100) + '" height="' + n(half + 50) + '"/></clipPath>');
    s.add('<g clip-path="url(#' + bot + ')">');
    var out = hingeNotch(s, cx, cy, h, r1, r2, half, c);
    s.add('</g><g transform="rotate(' + n(rot) + ' ' + n(cx) + ' ' + n(cy) + ')"><g clip-path="url(#' + top + ')">');
    hingeNotch(s, cx, cy, h, r1, r2, half, c);
    s.add('</g></g>');
    return out;
  }

  function hingePreview(i, res, c, anim) {
    var s = Sketch(460, 320, c), notes = [], lf = loadOf(anim), rot = anim === undefined ? 0 : 6 * lf;
    var d1 = PEC.inf(i.d1), d2 = PEC.inf(i.d2);
    var r1 = isFinite(d1) ? d1 / 2 : 0, r2 = isFinite(d2) ? d2 / 2 : Infinity;
    // Overview: base, hinge at A, lever of length L to point B.
    var k = 200 / (i.L + Math.max(r1, isFinite(r2) ? r2 : 0) * 2), cx = 110, yA = 240;
    var hp = vis(i.h, k, 2.5), rp1 = r1 * k, rp2 = isFinite(r2) ? r2 * k : Infinity;
    if (i.h * k < 2.5) notes.push('overview: hinge thickness drawn thicker than scale');
    var half = Math.max(rp1, isFinite(rp2) ? rp2 : 0, 6) + 6;
    var e = rot ? bentNotch(s, cx, yA, hp, rp1, rp2, half, c, rot) : hingeNotch(s, cx, yA, hp, rp1, rp2, half, c);
    s.ground(e.xl - 20, yA + half, e.xr - e.xl + 40, 18);
    var yB = yA - i.L * k;
    // The lever is rigid and turns with the upper half of the notch about the neck at A.
    if (rot) s.add('<g transform="rotate(' + n(rot) + ' ' + n(cx) + ' ' + n(yA) + ')">');
    s.rect(e.xl, yB, e.xr - e.xl, yA - half - yB, { stroke: 'none' });
    s.line(e.xl, yB, e.xl, yA - half); s.line(e.xr, yB, e.xr, yA - half); s.line(e.xl, yB, e.xr, yB);
    s.circle(cx, yB, 3, { fill: c.accent, stroke: 'none' });
    s.text(cx - 26, yB + 2, 'B', { 'font-weight': 600 });
    s.arrow(e.xr + 6, yB + 8, e.xr + 46, yB + 8);
    s.text(e.xr + 30, yB - 4, 'F_z', { fill: c.accent, 'font-style': 'italic' });
    if (rot) s.add('</g>');
    s.circle(cx, yA, 3, { fill: c.accent, stroke: 'none' });
    s.text(cx - 26, yA, 'A', { 'font-weight': 600 });
    s.path('M' + n(cx + 28) + ' ' + n(yA - 34) + 'A 44 44 0 0 1 ' + n(cx + 40) + ' ' + n(yA - 14), { stroke: c.accent, 'marker-end': 'url(#' + s.id + 'a)' });
    s.text(cx + 54, yA - 36, 'R_y', { fill: c.accent, 'font-style': 'italic', 'font-size': 11 });
    s.dim(e.xl, yA, e.xl, yB, 'L = ' + mm(i.L), -22);

    // Detail of the notch at its own scale.
    var dx = 340, dy = 150, span = 2 * r1 + i.h + (isFinite(r2) ? 2 * r2 : r1);
    var kd = 170 / span, hd = vis(i.h, kd, 2.5), rd1 = r1 * kd, rd2 = isFinite(r2) ? r2 * kd : Infinity;
    if (i.h * kd < 2.5) notes.push('detail: hinge thickness drawn thicker than scale');
    s.text(dx, 24, T('Notch detail'), { 'font-weight': 600 });
    var hf = Math.max(rd1, isFinite(rd2) ? rd2 : 0) + 20;
    var ed = rot ? bentNotch(s, dx, dy, hd, rd1, rd2, hf, c, rot) : hingeNotch(s, dx, dy, hd, rd1, rd2, hf, c);
    s.line(dx - hd / 2, dy, dx + hd / 2, dy, { stroke: c.accent, 'stroke-width': 1.5 });
    if (rot) s.text(dx, dy + hf + 46, T('rotation happens in the thin neck'), { fill: c.accent, 'font-size': 11 });
    s.line(dx, dy + 2, dx, dy + hf + 6, { stroke: c.muted, 'stroke-width': 0.8, 'stroke-dasharray': '3 2' });
    s.text(dx, dy + hf + 14, 'h = ' + mm(i.h), { fill: c.muted, 'font-size': 11 });
    if (r1 > 0) s.dim(ed.xl, dy - rd1, ed.xl, dy + rd1, 'd₁ = ' + mm(2 * r1), 14);
    if (isFinite(r2) && r2 > 0) s.dim(ed.xr, dy - rd2, ed.xr, dy + rd2, 'd₂ = ' + mm(2 * r2), -14);
    else s.text(ed.xr + 16, dy, T('flat'), { fill: c.muted, 'font-size': 11, transform: 'rotate(90 ' + n(ed.xr + 16) + ' ' + n(dy) + ')' });
    s.text(dx, dy + hf + 30, T('width t = {t} (into page)', { t: mm(i.t) }), { fill: c.muted, 'font-size': 11 });
    if (rot) notes.push('rotation exaggerated for clarity');
    return { svg: s.toString(), notes: notes, caption: caption(lf, [resText(res, 'F_z', lf), 'R_y = ' + PEC.fmt(lf * i.Ry * 1e3, 3) + ' mrad', resText(res, 'σ_max', lf)]) };
  }

  // ---------------------------------------------------------------- cross spring pivot
  function pivotPreview(i, res, c, anim) {
    var s = Sketch(400, 320, c), notes = [], lf = loadOf(anim), rot = anim === undefined ? 0 : 8 * lf;
    var k = 190 / i.L, Lp = i.L * k, a = i.a, cx = 200, yb = 260;
    var tp = vis(i.t, k, 3);
    if (i.t * k < 3) notes.push('thickness drawn thicker than scale');
    var cs = Math.cos(PI / 4), sn = Math.sin(PI / 4);
    // Spring 1 starts left-bottom going up-right; spring 2 mirrored. They cross at a·L.
    var p1 = [cx - a * Lp * cs, yb], p2 = [cx + a * Lp * cs, yb];
    var e1 = [p1[0] + Lp * cs, yb - Lp * sn], e2 = [p2[0] - Lp * cs, yb - Lp * sn];
    var pole = [cx, yb - a * Lp * sn];
    // Animated: the top body rotates about the pole and the springs follow (approximately).
    var yTop = e1[1];
    if (rot) { e1 = rotPt(e1, pole, rot); e2 = rotPt(e2, pole, rot); }
    var xs = [p1[0], p2[0], e1[0], e2[0]];
    var gx = Math.min.apply(null, xs) - 20, gw = Math.max.apply(null, xs) - gx + 20;
    s.ground(gx, yb, gw, 18);
    if (rot) s.add('<g transform="rotate(' + n(rot) + ' ' + n(pole[0]) + ' ' + n(pole[1]) + ')">');
    s.rect(gx, yTop - 20, gw, 20, { fill: c.fill2 });
    if (rot) s.add('</g>');
    if (rot) {
      // Bent springs: a cubic that leaves the base at the original angle and meets the body at the rotated one.
      [[p1, e1, 1], [p2, e2, -1]].forEach(function (sp) {
        var b = sp[0], e = sp[1], raw = [sp[2] * Lp * cs / 3, -Lp * sn / 3], rr = rotPt(raw, [0, 0], rot);
        var c1 = [b[0] + raw[0], b[1] + raw[1]], c2 = [e[0] - rr[0], e[1] - rr[1]];
        s.path('M' + n(b[0]) + ' ' + n(b[1]) + 'C' + n(c1[0]) + ' ' + n(c1[1]) + ' ' + n(c2[0]) + ' ' + n(c2[1]) + ' ' + n(e[0]) + ' ' + n(e[1]), { 'stroke-width': tp, stroke: c.fg });
      });
    } else {
      s.line(p1[0], p1[1], e1[0], e1[1], { 'stroke-width': tp, stroke: c.fg, 'stroke-linecap': 'butt' });
      s.line(p2[0], p2[1], e2[0], e2[1], { 'stroke-width': tp, stroke: c.fg, 'stroke-linecap': 'butt' });
    }
    if (a < 0 || a > 1) {
      var end1 = a < 0 ? p1 : e1, end2 = a < 0 ? p2 : e2;
      s.line(end1[0], end1[1], pole[0], pole[1], { stroke: c.muted, 'stroke-dasharray': '4 3' });
      s.line(end2[0], end2[1], pole[0], pole[1], { stroke: c.muted, 'stroke-dasharray': '4 3' });
    }
    s.circle(pole[0], pole[1], 4, { fill: c.accent, stroke: 'none' });
    s.text(pole[0] + 40, pole[1], T('pole, a = {a}', { a: PEC.fmt(a, 3) }), { fill: c.accent, 'font-size': 11 });
    s.dim(p1[0], p1[1], e1[0], e1[1], 'L = ' + mm(i.L), -28);
    s.text(cx, yb + 36, T('w = {w}, t = {t} per leaf spring', { w: mm(i.w), t: mm(i.t) }), { fill: c.muted, 'font-size': 11 });
    if (pole[1] < 20 || pole[1] > 300) notes.push('pole lies outside the drawing');
    if (rot) notes.push('rotation exaggerated for clarity');
    return { svg: s.toString(), notes: notes, caption: caption(lf, ['θ = ' + PEC.fmt(lf * i.theta * 1e3, 3) + ' mrad', resText(res, 'M', lf), resText(res, 'σ', lf)]) };
  }

  // ---------------------------------------------------------------- beam bending
  function support(s, kind, x, y, side) {
    var c = s.c;
    if (kind === 'clamp') {
      s.ground(side < 0 ? x - 18 : x, y - 30, 18, 60);
    } else if (kind === 'pin' || kind === 'roller') {
      s.path(polyline([[x, y], [x - 10, y + 16], [x + 10, y + 16]]) + 'z', { fill: c.fill });
      if (kind === 'roller') { s.circle(x - 6, y + 21, 4, { fill: c.bg }); s.circle(x + 6, y + 21, 4, { fill: c.bg }); s.ground(x - 16, y + 25, 32, 6); }
      else s.ground(x - 16, y + 16, 32, 8);
    } else if (kind === 'guide') {
      s.rect(x, y - 30, 8, 60, { fill: c.fill2 });
      s.circle(x + 12, y - 18, 4, { fill: c.bg }); s.circle(x + 12, y + 18, 4, { fill: c.bg });
      s.ground(x + 16, y - 30, 12, 60);
    }
  }

  function bendingPreview(i, res, c, anim) {
    var s = Sketch(460, 300, c), notes = [], lf = loadOf(anim);
    var x0 = 50, x1 = 330, y = 120, Lp = x1 - x0;
    var sup = {
      'cant-F': ['clamp', null], 'cant-M': ['clamp', null], 'cant-q': ['clamp', null],
      'ss-F': ['pin', 'roller'], 'ss-M': ['pin', 'roller'], 'ss-q': ['pin', 'roller'],
      'ff-q': ['clamp', 'clamp'], 'fg-F': ['clamp', 'guide']
    }[i.case] || ['clamp', null];
    s.rect(x0, y - 5, Lp, 10);
    support(s, sup[0], x0, sup[0] === 'clamp' ? y : y + 5, -1);
    if (sup[1]) support(s, sup[1], x1, sup[1] === 'roller' ? y + 5 : y, 1);
    s.text(x0, y - 44, 'A', { 'font-weight': 600 });
    s.text(/-F$/.test(i.case) && i.case !== 'ss-F' ? x1 + 16 : x1, y - 44, 'B', { 'font-weight': 600 });
    // Loads
    if (/-F$/.test(i.case)) {
      var xf = i.case === 'ss-F' ? x0 + Lp * Math.min(Math.max(i.a / i.L, 0), 1) : x1;
      if (lf > 0.05) s.arrow(xf, y - 8 - 40 * lf, xf, y - 8);
      s.text(xf === x1 ? xf - 14 : xf + 12, y - 40, 'F', { fill: c.accent, 'font-style': 'italic' });
      if (i.case === 'ss-F') s.dim(x0, y, xf, y, 'a = ' + mm(i.a), -60);
    } else if (/-M$/.test(i.case)) {
      s.path('M' + n(x1 - 14) + ' ' + n(y - 24) + 'A 22 22 0 1 1 ' + n(x1 + 12) + ' ' + n(y + 20), { stroke: c.accent, 'stroke-width': 2, 'marker-end': 'url(#' + s.id + 'a)', opacity: n(0.25 + 0.75 * lf) });
      s.text(x1 + 30, y - 26, 'M', { fill: c.accent, 'font-style': 'italic' });
    } else {
      var qh = 26 * lf;
      if (lf > 0.05) for (var q = 0; q <= 10; q++) { var xq = x0 + Lp * q / 10; s.arrow(xq, y - 8 - qh, xq, y - 8, { 'stroke-width': 1.3 }); }
      s.line(x0, y - 8 - qh, x1, y - 8 - qh, { stroke: c.accent, 'stroke-width': 1.3 });
      s.text((x0 + x1) / 2, y - 46, 'q', { fill: c.accent, 'font-style': 'italic' });
    }
    // Deflection curve (exaggerated)
    var ch = res.chart;
    if (ch) {
      var vals = ch.series[0].values, mx = Math.max.apply(null, vals.map(Math.abs)) || 1;
      var pts = vals.map(function (v, k) { return [x0 + Lp * k / (vals.length - 1), y + v / mx * 40 * lf]; });
      s.path(polyline(pts), { stroke: c.accent, 'stroke-dasharray': '5 4' });
      s.text((x0 + x1) / 2, y + 58, T('deflected shape (exaggerated)'), { fill: c.accent, 'font-size': 11 });
    }
    s.dim(x0, y + 60, x1, y + 60, 'L = ' + mm(i.L), 26);
    // Section inset
    s.text(400, 190, T('Section'), { 'font-weight': 600, 'font-size': 11 });
    notes = notes.concat(drawSection(s, i, 400, 245, 50, { dims: false }));
    s.text(400, 290, T(i.axis === 'y' ? 'bending about y' : 'bending about x'), { fill: c.muted, 'font-size': 10 });
    return { svg: s.toString(), notes: notes, schematic: true, caption: caption(lf, [resText(res, 'δy_max', lf), resText(res, 'σ_max', lf)]) };
  }

  // ---------------------------------------------------------------- buckling
  function modeShape(k) {
    // Normalised lateral buckling shape along ζ ∈ [0, 1] (ζ = 0 at the lower support).
    if (k === '2') return function (z) { return 1 - Math.cos(PI * z / 2); };
    if (k === '1') return function (z) { return Math.sin(PI * z); };
    if (k === '1g') return function (z) { return (1 - Math.cos(PI * z)) / 2; };
    if (k === '2p') return function (z) { return Math.sin(PI * z / 2); };
    if (k === '0.5') return function (z) { return (1 - Math.cos(2 * PI * z)) / 2; };
    // Clamped (ζ = 0) – pinned (ζ = 1): w = A(1 − cos βz) + B(sin βz − βz), βL = 4.4934.
    var b = 4.4934, A = Math.tan(b), f = function (z) { return A * (1 - Math.cos(b * z)) + (Math.sin(b * z) - b * z); };
    var m = 0; for (var q = 0; q <= 100; q++) m = Math.max(m, Math.abs(f(q / 100)));
    return function (z) { return f(z) / m; };
  }

  function smooth(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }

  function bucklingPreview(i, res, c, anim) {
    var s = Sketch(420, 340, c), notes = [], k = String(i.k);
    var ends = { '2': ['clamp', 'free'], '1': ['pin', 'pin'], '1g': ['clamp', 'guide'], '2p': ['pin', 'guide'], '0.7': ['clamp', 'pin'], '0.5': ['clamp', 'clamp'] }[k];
    // Part of the column that bends like one half sine wave of length L_b = k·L (the pinned–pinned equivalent).
    // For k = 2 the whole column is only half of that wave.
    var seg = { '2': [0, 1], '1': [0, 1], '1g': [0, 1], '2p': [0, 1], '0.7': [1 - PI / 4.4934, 1], '0.5': [0.25, 0.75] }[k];
    var bLab = { '2': '½·L_b', '1': 'L_b = L', '1g': 'L_b = L', '2p': '½·L_b', '0.7': 'L_b = 0.7·L', '0.5': 'L_b = 0.5·L' }[k];
    var cx = 120, yb = 296, Lp = 196, yt = yb - Lp;

    // Animation: load F ramps up to F_b with the column straight, it buckles at F_b, then the load is removed.
    var fr = 1, bow = 1, cap = '', fb = resItem(res, 'F_b');
    if (anim !== undefined) {
      if (anim < 0.4) { fr = smooth(anim / 0.4); bow = 0; cap = T('F < F_b: the column stays straight'); }
      else if (anim < 0.7) { fr = 1; bow = smooth((anim - 0.4) / 0.15); cap = T('F = F_b: the column buckles sideways in this mode'); }
      else { fr = 1 - smooth((anim - 0.7) / 0.25); bow = fr; cap = T('load removed: the column springs back (elastic)'); }
      if (fb) cap = T('F = {F} ({p} % of F_b)', { F: qty(fr * fb.value, 'N'), p: Math.round(fr * 100) }) + ' · ' + cap;
    }
    var amp = 30 * bow, f = modeShape(k), tip = amp * f(1), q, z, pts = [];

    // Straight reference axis and the (deflected) column, drawn as a solid outlined bar.
    s.line(cx, yb + 4, cx, yt - 4, { stroke: c.muted, 'stroke-width': 0.8, 'stroke-dasharray': '6 3 1 3' });
    for (q = 0; q <= 40; q++) { z = q / 40; pts.push([cx + amp * f(z), yb - z * Lp]); }
    s.path(polyline(pts), { stroke: c.fg, 'stroke-width': 9, 'stroke-linecap': 'butt' });
    s.path(polyline(pts), { stroke: c.fill2, 'stroke-width': 6, 'stroke-linecap': 'butt' });

    function end(kind, x, y, top) {
      if (!top) {
        if (kind === 'clamp') s.ground(x - 30, y, 60, 16);
        else { s.path(polyline([[x, y], [x - 10, y + 16], [x + 10, y + 16]]) + 'z', { fill: c.fill }); s.ground(x - 18, y + 16, 36, 8); }
        return 0;
      }
      // Top end: the load acts on it, so it must be free to move down; walls show what is restrained sideways.
      var wall = function () { s.ground(x - 26, y - 34, 8, 34); s.ground(x + 18, y - 34, 8, 34); };
      if (kind === 'pin') { s.circle(x, y - 6, 6, { fill: c.bg }); wall(); return 12; }
      if (kind === 'clamp') { s.rect(x - 18, y - 16, 36, 16, { fill: c.fill2 }); wall(); return 16; }
      if (kind === 'guide') {
        s.rect(x - 18, y - 16, 36, 16, { fill: c.fill2 });
        s.text(x - 24, y - 8, T('guided'), { fill: c.muted, 'font-size': 10, 'text-anchor': 'end', x: x - 24 });
        return 16;
      }
      return 0;
    }
    end(ends[0], cx, yb, false);
    var topY = yt - end(ends[1], cx + tip, yt, true);
    // Axial load on the top end; it moves with the end when the end can move sideways.
    var al = 12 + 30 * fr, ax = cx + tip;
    s.arrow(ax, topY - 4 - al, ax, topY - 4);
    s.text(ax + 12, topY - al + 2, 'F', { fill: c.accent, 'font-style': 'italic' });

    // Dimensions: column length L and the buckling length L_b = k·L (one half sine wave).
    s.dim(cx - 5, yb, cx - 5, yt, 'L = ' + mm(i.L), -40);
    var bx = cx + 74, y0 = yb - seg[0] * Lp, y1 = yb - seg[1] * Lp;
    s.dim(bx, y0, bx, y1, bLab, -14, { labelAt: [bx + 36, (y0 + y1) / 2] });
    if (seg[0] > 0) s.line(cx, y0, bx + 4, y0, { stroke: c.muted, 'stroke-width': 0.6, 'stroke-dasharray': '2 2' });
    if (seg[1] < 1) s.line(cx, y1, bx + 4, y1, { stroke: c.muted, 'stroke-width': 0.6, 'stroke-dasharray': '2 2' });
    if (k === '2' || k === '2p') s.text(bx + 36, (y0 + y1) / 2 + 16, 'L_b = 2·L', { fill: c.muted, 'font-size': 11 });

    s.text(320, 60, T('Section'), { 'font-weight': 600, 'font-size': 11 });
    notes = notes.concat(drawSection(s, i, 320, 140, 90));
    if (anim !== undefined) notes.push('sideways deflection exaggerated');
    return { svg: s.toString(), notes: notes, schematic: true, caption: cap };
  }

  // ---------------------------------------------------------------- Hertz contact
  function hertzView(s, cx, cy, rTop, rBot, label, kpx, dz, flat) {
    var c = s.c, w = 70;
    function body(r, top) {
      var d = top ? -1 : 1; // direction away from the contact
      if (!isFinite(r) || r === 0) {
        s.rect(cx - w, top ? cy - 40 : cy, 2 * w, 40, { fill: top ? c.fill2 : c.fill });
        return;
      }
      var R = Math.abs(r) * kpx;
      if (r > 0) {
        // Convex: circle (or arc) touching the contact point.
        if (R < w) s.circle(cx, cy + d * R, R, { fill: top ? c.fill2 : c.fill });
        else {
          var sag = R - Math.sqrt(R * R - w * w);
          s.path('M' + n(cx - w) + ' ' + n(cy + d * sag) + 'A' + n(R) + ' ' + n(R) + ' 0 0 ' + (top ? 0 : 1) + ' ' + n(cx + w) + ' ' + n(cy + d * sag) + 'L' + n(cx + w) + ' ' + n(cy + d * 40) + 'L' + n(cx - w) + ' ' + n(cy + d * 40) + 'z', { fill: top ? c.fill2 : c.fill });
        }
      } else {
        // Concave: block with a circular cavity of radius R opening towards the contact.
        var hw = Math.min(R, w), sg = R - Math.sqrt(Math.max(R * R - hw * hw, 0));
        s.path('M' + n(cx - w) + ' ' + n(cy - d * sg) + 'L' + n(cx - hw) + ' ' + n(cy - d * sg) + 'A' + n(R) + ' ' + n(R) + ' 0 0 ' + (top ? 1 : 0) + ' ' + n(cx + hw) + ' ' + n(cy - d * sg) + 'L' + n(cx + w) + ' ' + n(cy - d * sg) + 'L' + n(cx + w) + ' ' + n(cy + d * 40) + 'L' + n(cx - w) + ' ' + n(cy + d * 40) + 'z', { fill: top ? c.fill2 : c.fill });
      }
    }
    body(rBot, false);
    // Animated: the top body moves down by the (exaggerated) approach and the contact flattens.
    if (dz) s.add('<g transform="translate(0 ' + n(dz) + ')">');
    body(rTop, true);
    if (dz) s.add('</g>');
    if (flat) s.line(cx - flat, cy + (dz || 0) / 2, cx + flat, cy + (dz || 0) / 2, { stroke: c.accent, 'stroke-width': 3 });
    s.text(cx, cy + 100, label, { fill: c.muted, 'font-size': 11 });
  }

  function hertzPreview(i, res, c, anim) {
    var s = Sketch(460, 300, c), notes = [], lf = loadOf(anim);
    var dz = anim === undefined ? 0 : 6 * Math.pow(lf, 2 / 3), fl = anim === undefined ? 0 : 10 * Math.cbrt(lf);
    var rs = [i.r1x, i.r1y, i.r2x, i.r2y].map(PEC.inf).filter(isFinite).map(Math.abs);
    var kpx = rs.length ? 40 / Math.min.apply(null, rs) : 1;
    function lab(r) { r = PEC.inf(r); return isFinite(r) ? mm(r) : T('flat'); }
    hertzView(s, 110, 140, PEC.inf(i.r1x), PEC.inf(i.r2x), 'x–z: r₁ₓ = ' + lab(i.r1x) + ', r₂ₓ = ' + lab(i.r2x), kpx, dz, fl);
    hertzView(s, 300, 140, PEC.inf(i.r1y), PEC.inf(i.r2y), 'y–z: r₁ᵧ = ' + lab(i.r1y) + ', r₂ᵧ = ' + lab(i.r2y), kpx, dz, fl);
    if (lf > 0.05) s.arrow(205, 80 - 40 * lf, 205, 80);
    s.text(218, 40, 'F', { fill: c.accent, 'font-style': 'italic' });
    s.text(110, 18, T('body 1 (top), body 2 (bottom)'), { fill: c.muted, 'font-size': 11, 'text-anchor': 'start', x: 20 });
    if (Math.abs(i.theta) > 1e-9) notes.push('views drawn without the misalignment angle θ');
    notes.push('contact ellipse enlarged');
    // Contact ellipse
    var A = res.results.filter(function (r) { return r.sym === 'a'; })[0], B = res.results.filter(function (r) { return r.sym === 'b'; })[0];
    if (A && B && A.value > 0) {
      var ex = 410, ey = 140, ka = 30 / A.value, ce = Math.cbrt(lf);
      s.text(ex, 60, T('Contact'), { 'font-weight': 600, 'font-size': 11 });
      s.add('<ellipse' + attrs({ cx: ex, cy: ey, rx: n(30 * ce), ry: n(Math.max(B.value * ka * ce, 1.5)), fill: c.accentSoft, stroke: c.accent, 'stroke-width': 1.5 }) + '/>');
      s.text(ex, ey + 50, '2a = ' + qty(2 * A.value, 'µm'), { fill: c.muted, 'font-size': 10 });
      s.text(ex, ey + 64, '2b = ' + qty(2 * B.value, 'µm'), { fill: c.muted, 'font-size': 10 });
    }
    if (dz) notes.push('approach exaggerated for clarity');
    // Hertz: δ ∝ F^(2/3), contact size ∝ F^(1/3), pressure ∝ F^(1/3).
    var dl = resItem(res, 'δ'), pm = resItem(res, 'σ_max');
    return { svg: s.toString(), notes: notes, caption: caption(lf, [
      'F = ' + qty(lf * i.F, 'N'),
      dl ? 'δ = ' + qty(Math.pow(lf, 2 / 3) * dl.value, 'µm') : '',
      pm ? 'σ_max = ' + qty(Math.cbrt(lf) * pm.value, 'MPa') : ''
    ]) };
  }

  // ---------------------------------------------------------------- springs, impact, bolt stack
  function zigzag(x1, y1, x2, y2, coils) {
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L, px = -uy, py = ux;
    var pts = [[x1, y1], [x1 + ux * 8, y1 + uy * 8]], seg = (L - 16) / (coils * 2);
    for (var q = 1; q <= coils * 2; q++) {
      var t = 8 + seg * (q - 0.5), sgn = q % 2 ? 1 : -1;
      pts.push([x1 + ux * t + px * 8 * sgn, y1 + uy * t + py * 8 * sgn]);
    }
    pts.push([x2 - ux * 8, y2 - uy * 8], [x2, y2]);
    return polyline(pts);
  }

  function stiffnessPreview(i, res, c, anim) {
    var cs = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'].map(function (k, q) { return { v: i[k], name: 'C' + '₁₂₃₄₅₆'[q] }; })
      .filter(function (o) { return o.v !== null && !isNaN(o.v) && o.v !== 0; });
    if (!cs.length) return null;
    var s = Sketch(420, 260, c);
    s.ground(30, 20, 360, 16);
    var mass = i.m > 0;
    // Animated: free vibration of the mass on the springs (amplitude exaggerated).
    var off = anim === undefined ? 0 : 14 * Math.sin(2 * PI * anim);
    if (i.mode === 'series') {
      var top = 36, seg = (150 + off) / cs.length, x = 210;
      cs.forEach(function (o, q) {
        var y1 = top + q * seg, y2 = y1 + seg - 6;
        s.path(zigzag(x, y1, x, y2, 4), { 'stroke-width': 1.5 });
        s.text(x + 60, (y1 + y2) / 2, o.name + ' = ' + qty(o.v, 'N/µm'), { 'font-size': 11, 'text-anchor': 'start', x: x + 20 });
        if (q < cs.length - 1) s.rect(x - 14, y2, 28, 6, { fill: c.fill2 });
      });
      s.rect(x - 50, top + 150 + off - 6, 100, 34, { fill: mass ? c.fill2 : c.fill });
      if (mass) s.text(x, top + 161 + off, 'm = ' + qty(i.m, 'kg'), { 'font-size': 11 });
    } else {
      var w = 300 / cs.length;
      cs.forEach(function (o, q) {
        var xq = 60 + w * (q + 0.5);
        s.path(zigzag(xq, 36, xq, 170 + off, 5), { 'stroke-width': 1.5 });
        s.text(xq, 216, o.name, { 'font-size': 11 });
        s.text(xq, 230, qty(o.v, 'N/µm'), { 'font-size': 10, fill: c.muted });
      });
      s.rect(40, 170 + off, 340, 26, { fill: mass ? c.fill2 : c.fill });
      if (mass) s.text(210, 183 + off, 'm = ' + qty(i.m, 'kg'), { 'font-size': 11 });
    }
    var f0 = resText(res, 'f₀');
    return { svg: s.toString(), notes: [], schematic: true, caption: anim === undefined ? '' : (f0 ? T('free vibration at {f} (slowed down, amplitude exaggerated)', { f: f0 }) : T('enter a mass m to get the eigenfrequency')) };
  }

  function impactPreview(i, res, c, anim) {
    var s = Sketch(420, 170, c);
    var rigid = !isFinite(PEC.inf(i.C2));
    // Animated: approach (0–0.4), contact as a half sine (0.4–0.6, compression exaggerated), rebound (0.6–1).
    var xm = 40, u = 0, dir = 1, cap = '';
    if (anim !== undefined) {
      var Fm = resItem(res, 'F'), fr = 0;
      if (anim < 0.4) { xm = 60 * anim / 0.4; cap = T('approach at v₀'); }
      else if (anim < 0.6) { fr = Math.sin(PI * (anim - 0.4) / 0.2); xm = 60; u = 45 * fr; cap = T('contact: the spring decelerates the mass'); dir = anim < 0.5 ? 1 : -1; }
      else { xm = 60 * (1 - (anim - 0.6) / 0.4); dir = -1; cap = T('rebound at −v₀ (no damping)'); }
      if (Fm) cap += ' · F = ' + qty(fr * Fm.value, 'N');
    }
    var C = rigid ? i.C1 : 1 / (1 / i.C1 + 1 / i.C2), u2 = rigid ? 0 : u * C / i.C2;
    s.rect(xm + u, 50, 80, 60, { fill: c.fill2 });
    s.text(xm + u + 40, 80, 'm = ' + qty(i.m, 'kg'), { 'font-size': 11 });
    if (anim === undefined || u < 40) {
      var ax = xm + u + 20;
      if (dir > 0) s.arrow(ax, 130, ax + 60, 130); else s.arrow(ax + 60, 130, ax, 130);
      s.text(ax + 30, 146, (anim !== undefined && dir < 0 ? '−' : '') + 'v₀ = ' + qty(i.v0, 'mm/s'), { fill: c.accent, 'font-size': 11 });
    }
    s.path(zigzag(140 + u, 80, rigid ? 360 : 250 + u2, 80, 5));
    s.text(rigid ? 250 : 195, 58, 'C₁ = ' + qty(i.C1, 'N/µm'), { 'font-size': 11 });
    if (!rigid) {
      s.rect(250 + u2, 70, 8, 20, { fill: c.fill2 });
      s.path(zigzag(258 + u2, 80, 360, 80, 4));
      s.text(309, 58, 'C₂ = ' + qty(i.C2, 'N/µm'), { 'font-size': 11 });
    }
    s.ground(360, 30, 20, 100);
    return { svg: s.toString(), notes: [], schematic: true, caption: cap };
  }

  // ---------------------------------------------------------------- motion profile (animated carriage)
  function motionPreview(i, res, c, anim) {
    if (!(i.s > 0 && i.v > 0 && i.a > 0 && i.j > 0)) return null;
    var m = PEC.motionProfile(i.s, i.v, i.a, i.j), T = m.T[7];
    // The move takes 80 % of the cycle, then the carriage rests at the end.
    var t = anim === undefined ? T : Math.min(anim / 0.8, 1) * T, st = m.at(t);
    var s = Sketch(440, 190, c), x0 = 60, x1 = 340, w = 60;
    var xp = x0 + (x1 - x0) * Math.min(Math.max(st.p / i.s, 0), 1);
    s.rect(x0 - 10, 110, x1 - x0 + w + 20, 10, { fill: c.fill });
    s.ground(x0 - 10, 120, x1 - x0 + w + 20, 10);
    s.line(x0 + w / 2, 70, x0 + w / 2, 132, { stroke: c.muted, 'stroke-dasharray': '3 3', 'stroke-width': 1 });
    s.line(x1 + w / 2, 70, x1 + w / 2, 132, { stroke: c.muted, 'stroke-dasharray': '3 3', 'stroke-width': 1 });
    s.rect(xp, 74, w, 36, { fill: c.fill2 });
    s.circle(xp + w / 2, 92, 3, { fill: c.accent, stroke: 'none' });
    var vl = 60 * st.v / i.v;
    if (vl > 3) s.arrow(xp + w / 2, 58, xp + w / 2 + vl, 58);
    s.text(xp + w / 2, 44, 'v', { fill: c.accent, 'font-style': 'italic' });
    s.dim(x0 + w / 2, 150, x1 + w / 2, 150, 's = ' + mm(i.s), 14);
    var cap = anim === undefined ? '' : 't = ' + PEC.fmt(t * 1e3, 3) + ' ms · p = ' + qty(st.p, 'mm') + ' · v = ' + qty(st.v, 'mm/s') + ' · a = ' + qty(Math.abs(st.a) < 1e-9 * i.a ? 0 : st.a, 'm/s²');
    return { svg: s.toString(), notes: anim === undefined ? [] : ['slowed down to about 2.5 s per move'], schematic: true, caption: cap };
  }

  function boltPreview(i, res, c, anim) {
    var Ls = i.Lc * (i.rB - i.rC) / (i.rS - i.rB);
    if (!(Ls > 0) || !isFinite(Ls)) return null;
    var s = Sketch(380, 330, c), notes = ['widths schematic, lengths to scale'];
    var k = 200 / (i.Lc + Ls), x = 150, top = 50, hS = Ls * k, hC = i.Lc * k, cap = '';
    if (anim !== undefined) {
      // Temperature change, hugely exaggerated: spacer and clamped part change by different
      // amounts, but their sum equals the bolt's change, so the head stays seated.
      var f = loadOf(anim), g = 0.14 / Math.max(Math.abs(i.rS), Math.abs(i.rC), Math.abs(i.rB), 1e-12) * f;
      var base = top + hS + hC;
      hS *= 1 + g * i.rS; hC *= 1 + g * i.rC;
      top = base - hS - hC;
      cap = T('temperature change {p} %: spacer and part together change as much as the bolt', { p: Math.round(f * 100) });
      notes.push('length changes hugely exaggerated');
    }
    s.rect(x - 60, top + hS + hC, 120, 40, { fill: 'url(#' + s.id + 'h)' });
    s.text(x, top + hS + hC + 54, T('base (thread)'), { fill: c.muted, 'font-size': 11 });
    s.rect(x - 45, top, 90, hS, { fill: c.accentSoft });
    s.rect(x - 60, top + hS, 120, hC, { fill: c.fill });
    s.rect(x - 7, top - 4, 14, hS + hC + 30, { fill: c.fill2 });
    s.rect(x - 22, top - 18, 44, 14, { fill: c.fill2 });
    s.text(x + 110, top + hS / 2, T('spacer'), { fill: c.muted, 'font-size': 11 });
    s.text(x + 110, top + hS + hC / 2, T('clamped part'), { fill: c.muted, 'font-size': 11 });
    s.dim(x - 45, top, x - 45, top + hS, 'L_S = ' + mm(Ls), 26);
    s.dim(x - 60, top + hS, x - 60, top + hS + hC, 'L_C = ' + mm(i.Lc), 14);
    return { svg: s.toString(), notes: notes, caption: cap };
  }

  // ---------------------------------------------------------------- mass moment of inertia
  function inertiaPreview(i, res, c, anim) {
    var s = Sketch(440, 280, c), notes = [], sh = i.shape, zStart = 30;
    var cx = 200, cy = 150, ax = c.accent, ox = 0.45 * Math.cos(PI / 6), oy = -0.45 * Math.sin(PI / 6);
    var axis = function (x1, y1, x2, y2, lab) {
      s.line(x1, y1, x2, y2, { stroke: ax, 'stroke-width': 1, 'stroke-dasharray': '6 3 1 3' });
      s.arrow(x2 - (x2 - x1) * 0.001, y2 - (y2 - y1) * 0.001, x2, y2, { 'stroke-width': 1.5 });
      s.text(x2 + (x2 - x1 > 0 ? 10 : x2 - x1 < 0 ? -10 : 0), y2 + (y2 - y1 > 0 ? 10 : y2 - y1 < 0 ? -10 : 0), lab, { fill: ax, 'font-style': 'italic' });
    };
    var zx0, zx1, half;
    if (sh === 'cyl' || sh === 'tube') {
      var k = Math.min(260 / i.L, 150 / i.D), Lp = i.L * k, R = i.D * k / 2, e = R * 0.35;
      zx0 = cx - Lp / 2; zx1 = cx + Lp / 2; half = R;
      s.path('M' + n(zx0) + ' ' + n(cy - R) + 'H' + n(zx1) + 'A' + n(e) + ' ' + n(R) + ' 0 0 1 ' + n(zx1) + ' ' + n(cy + R) + 'H' + n(zx0) + 'A' + n(e) + ' ' + n(R) + ' 0 0 1 ' + n(zx0) + ' ' + n(cy - R) + 'z', { fill: c.fill });
      s.add('<ellipse' + attrs({ cx: n(zx0), cy: n(cy), rx: n(e), ry: n(R), fill: c.fill2, stroke: c.fg, 'stroke-width': 1.5 }) + '/>');
      if (sh === 'tube' && i.di > 0) s.add('<ellipse' + attrs({ cx: n(zx0), cy: n(cy), rx: n(e * i.di / i.D), ry: n(R * i.di / i.D), fill: c.bg, stroke: c.fg, 'stroke-width': 1.2 }) + '/>');
      s.dim(zx0, cy + R, zx1, cy + R, 'L = ' + mm(i.L), 22);
      s.dim(zx0 - e, cy + R, zx0 - e, cy - R, 'D = ' + mm(i.D), -18);
      zStart = e + 4;
      if (sh === 'tube') s.text(zx0, cy - R - 14, 'd = ' + mm(i.di), { fill: c.muted, 'font-size': 11 });
    } else if (sh === 'block') {
      var kb = Math.min(230 / (i.L + ox * i.w), 140 / (i.hh + 0.25 * i.w)), Lb = i.L * kb, Hb = i.hh * kb, dx = i.w * kb * ox, dy = i.w * kb * oy;
      var x0 = cx - Lb / 2 - dx / 2, y0 = cy - Hb / 2 - dy / 2;
      s.path('M' + n(x0) + ' ' + n(y0) + 'l' + n(dx) + ' ' + n(dy) + 'h' + n(Lb) + 'l' + n(-dx) + ' ' + n(-dy) + 'z', { fill: c.fill2 });
      s.path('M' + n(x0 + Lb) + ' ' + n(y0) + 'l' + n(dx) + ' ' + n(dy) + 'v' + n(Hb) + 'l' + n(-dx) + ' ' + n(-dy) + 'z', { fill: c.fill2 });
      s.rect(x0, y0, Lb, Hb);
      zx0 = x0; zx1 = x0 + Lb + dx; half = Hb / 2;
      s.dim(x0, y0 + Hb, x0 + Lb, y0 + Hb, 'L = ' + mm(i.L), 22);
      s.dim(x0, y0, x0, y0 + Hb, 'h = ' + mm(i.hh), 16);
      s.dim(x0 + Lb, y0 + Hb, x0 + Lb + dx, y0 + Hb + dy, 'w = ' + mm(i.w), -8, { labelAt: [x0 + Lb + dx + 34, y0 + Hb + dy / 2 + 8] });
      notes.push('depth w foreshortened in the oblique view');
      cx = x0 + Lb / 2 + dx / 2; cy = y0 + Hb / 2 + dy / 2;
    } else {
      var Rs = 75;
      s.circle(cx, cy, Rs);
      s.add('<ellipse' + attrs({ cx: cx, cy: cy, rx: Rs, ry: Rs * 0.3, fill: 'none', stroke: c.muted, 'stroke-width': 1, 'stroke-dasharray': '3 3' }) + '/>');
      s.dim(cx - Rs, cy + Rs + 6, cx + Rs, cy + Rs + 6, 'D = ' + mm(i.D), 12);
      zx0 = cx - Rs; zx1 = cx + Rs; half = Rs;
    }
    axis(zx0 - zStart, cy, zx1 + 40, cy, 'z');
    axis(cx, cy + half + 10, cx, cy - half - 30, sh === 'block' ? 'y' : 'x');
    axis(cx - 40 * ox / 0.45, cy - 40 * oy / 0.45, cx + 60 * ox / 0.45, cy + 60 * oy / 0.45, sh === 'block' ? 'x' : 'y');
    s.circle(cx, cy, 3, { fill: ax, stroke: 'none' });
    if (anim !== undefined) {
      // Spin about z: a marker runs round an ellipse around the axis, with the rotation arrow.
      var ex = zx1 + 22, ry = Math.min(half * 0.55, 40), rx = ry * 0.32, a0 = 2 * PI * anim;
      s.add('<ellipse' + attrs({ cx: n(ex), cy: n(cy), rx: n(rx), ry: n(ry), fill: 'none', stroke: ax, 'stroke-width': 1.2, 'stroke-dasharray': '3 3' }) + '/>');
      for (var q = 0; q < 3; q++) {
        var aq = a0 + q * 2 * PI / 3, px = ex + rx * Math.sin(aq), py = cy - ry * Math.cos(aq);
        s.circle(px, py, Math.cos(aq) > 0 ? 4 : 3, { fill: Math.cos(aq) > 0 ? ax : c.bg, stroke: ax, 'stroke-width': 1.2 });
      }
      s.text(ex + rx + 14, cy - ry - 4, 'ω', { fill: ax, 'font-style': 'italic' });
    }
    if (i.dp > 0) {
      var yp = Math.max(cy - half - 40, 22);
      s.line(zx0 - 30, yp, zx1 + 40, yp, { stroke: c.muted, 'stroke-width': 1, 'stroke-dasharray': '6 3 1 3' });
      s.text(zx1 + 52, yp, "z'", { fill: c.muted, 'font-style': 'italic' });
      s.dim(zx1 + 20, yp, zx1 + 20, cy, '', 0);
      s.text(zx1 + 26, (yp + cy) / 2, 'd_p = ' + mm(i.dp), { fill: c.muted, 'font-size': 11, 'text-anchor': 'start' });
      notes.push('parallel axis distance not to scale');
    }
    var m = resItem(res, 'm');
    return { svg: s.toString(), notes: notes, caption: m ? resText(res, 'm') + ' · ' + resText(res, 'J_z') : '' };
  }

  // ---------------------------------------------------------------- kinematic coupling
  function couplingPreview(i, res, c, anim) {
    var s = Sketch(480, 270, c), th = i.theta, f = loadOf(anim);
    if (!(th > 0 && th < PI / 2)) return null;
    // Top view: ball circle, three radial grooves at 90°, 210°, 330°.
    var cx = 120, cy = 140, Rp = 80, rb = Math.min(Math.max(i.Db / i.Rc * Rp / 2, 6), 22);
    s.text(cx, 22, T('top view'), { fill: c.muted, 'font-size': 11 });
    s.circle(cx, cy, Rp, { fill: 'none', stroke: c.muted, 'stroke-width': 1, 'stroke-dasharray': '4 3' });
    [90, 210, 330].forEach(function (deg) {
      var a = -deg * PI / 180, ux = Math.cos(a), uy = Math.sin(a), px = -uy, py = ux, bx = cx + Rp * ux, by = cy + Rp * uy;
      var g = rb * 0.75, l1 = Rp - 2.2 * rb, l2 = Rp + 2.2 * rb;
      s.path('M' + n(cx + l1 * ux + g * px) + ' ' + n(cy + l1 * uy + g * py) + 'L' + n(cx + l2 * ux + g * px) + ' ' + n(cy + l2 * uy + g * py) +
        'L' + n(cx + l2 * ux - g * px) + ' ' + n(cy + l2 * uy - g * py) + 'L' + n(cx + l1 * ux - g * px) + ' ' + n(cy + l1 * uy - g * py) + 'z', { fill: c.fill });
      s.line(cx + l1 * ux, cy + l1 * uy, cx + l2 * ux, cy + l2 * uy, { stroke: c.muted, 'stroke-width': 0.8 });
      s.circle(bx, by, rb, { fill: c.fill2 });
    });
    s.dim(cx, cy, cx + Rp * Math.cos(PI / 6), cy + Rp * Math.sin(PI / 6), 'R_c', 0, { labelAt: [cx + 34, cy + 6] });
    s.circle(cx, cy, 2.5, { fill: c.fg, stroke: 'none' });
    // Section through one ball in its V-groove.
    var sx = 345, sy0 = 135, R = 48, ct = Math.cos(th), st = Math.sin(th), sy = sy0;
    s.text(sx, 22, T('section through one groove'), { fill: c.muted, 'font-size': 11 });
    var pL = [sx - R * st, sy + R * ct], pR = [sx + R * st, sy + R * ct], tL = [-ct, -st], tR = [ct, -st], ext = 70;
    var bottom = sy + R / ct;
    s.path('M' + n(pL[0] + tL[0] * ext) + ' ' + n(pL[1] + tL[1] * ext) + 'L' + n(sx) + ' ' + n(bottom) + 'L' + n(pR[0] + tR[0] * ext) + ' ' + n(pR[1] + tR[1] * ext) +
      'L' + n(pR[0] + tR[0] * ext) + ' ' + n(bottom + 30) + 'L' + n(pL[0] + tL[0] * ext) + ' ' + n(bottom + 30) + 'z', { fill: 'url(#' + s.id + 'h)' });
    // Animated: the ball is lowered into the groove, then the preload builds up and is released.
    var lift = anim === undefined ? 0 : Math.max(0, 1 - anim / 0.25) * 26;
    s.circle(sx, sy - lift, R, { fill: c.fill2 });
    s.line(sx, sy - R - 6, sx, bottom + 10, { stroke: c.muted, 'stroke-width': 0.8, 'stroke-dasharray': '4 3' });
    var fl = anim === undefined ? 1 : lift > 0 ? 0 : Math.sin(PI * Math.min(1, (anim - 0.25) / 0.75));
    if (fl > 0.03) [[pL, -1], [pR, 1]].forEach(function (q) {
      var p = q[0], sg = q[1];
      s.arrow(p[0] + sg * st * 34 * fl, p[1] + ct * 34 * fl, p[0], p[1]);
      s.line(p[0], p[1], sx, sy, { stroke: c.muted, 'stroke-width': 0.8, 'stroke-dasharray': '2 3' });
    });
    if (fl > 0.03) s.text(pR[0] + st * 34 * fl + 12, pR[1] + ct * 34 * fl + 4, 'N', { fill: c.accent, 'font-style': 'italic' });
    s.path('M' + n(sx) + ' ' + n(sy + 22) + 'A22 22 0 0 0 ' + n(sx + 22 * st) + ' ' + n(sy + 22 * ct), { stroke: c.accent, 'stroke-width': 1 });
    s.text(sx + 12, sy + 34, 'θ', { fill: c.accent, 'font-size': 11 });
    if (fl > 0.03) {
      s.arrow(sx, sy - lift - R - 4 - 36 * fl, sx, sy - lift - R - 4);
      s.text(sx + 26, sy - lift - R - 30, 'F/3', { fill: c.accent, 'font-style': 'italic' });
    }
    if (anim === undefined) s.dim(sx - R, sy, sx + R, sy, 'D_b = ' + mm(i.Db), 0, { labelAt: [sx, sy - 10] });
    var parts = [resText(res, 'N', fl), resText(res, 'p_max', Math.cbrt(fl))].filter(Boolean);
    return { svg: s.toString(), notes: ['ball and groove enlarged in the top view'], caption: anim === undefined ? parts.join(' · ') : lift > 0 ? T('the ball settles into the V-groove') : caption(fl, parts) };
  }

  // ---------------------------------------------------------------- bolt preload: joint section and torque split
  var BOLT_DIMS = { M3: [3, 5.5, 4.57, 3.4], M4: [4, 7, 5.88, 4.5], M5: [5, 8.5, 6.88, 5.5], M6: [6, 10, 8.88, 6.6], M8: [8, 13, 11.63, 9],
    M10: [10, 16, 14.63, 11], M12: [12, 18, 16.63, 13.5], M16: [16, 24, 22.49, 17.5], M20: [20, 30, 28.19, 22], M24: [24, 36, 33.61, 26] };
  function boltTorquePreview(i, res, c, anim) {
    var prog = anim === undefined ? 1 : smooth(Math.min(1, anim / 0.75));
    var b = BOLT_DIMS[i.size];
    if (!b) return null;
    var s = Sketch(460, 330, c), k = 64 / b[1], cx = 130, d = b[0] * k, dw = (i.head === 'hex' ? b[2] : b[1]) * k, dh = b[3] * k;
    var top = 56, hk = (i.head === 'hex' ? 0.65 : 1) * d, t1 = 1.6 * d, t2 = 1.8 * d, W = 3.2 * b[1] * k;
    // Clamped plate with clearance hole, threaded base below.
    s.rect(cx - W / 2, top + hk, (W - dh) / 2, t1, { fill: c.fill });
    s.rect(cx + dh / 2, top + hk, (W - dh) / 2, t1, { fill: c.fill });
    s.rect(cx - W / 2, top + hk + t1, W, t2, { fill: 'url(#' + s.id + 'h)' });
    // Bolt: head, shank, thread.
    s.rect(cx - dw / 2, top, dw, hk, { fill: c.fill2 });
    if (i.head !== 'hex') s.rect(cx - 0.25 * d, top, 0.5 * d, 0.5 * hk, { fill: c.bg });
    s.rect(cx - d / 2, top + hk, d, t1 + 0.85 * t2, { fill: c.fill2 });
    for (var y = top + hk + t1 + 4; y < top + hk + t1 + 0.85 * t2 - 2; y += 6) s.line(cx - d / 2, y, cx + d / 2, y + 3, { stroke: c.muted, 'stroke-width': 0.8 });
    s.line(cx, top - 12, cx, top + hk + t1 + t2 + 10, { stroke: c.muted, 'stroke-width': 0.8, 'stroke-dasharray': '6 3 1 3' });
    var dkm = resItem(res, 'D_Km'), Dk = dkm ? dkm.value * 1e3 * k : (dw + dh) / 2;
    s.dim(cx - Dk / 2, top + hk, cx + Dk / 2, top + hk, 'D_Km = ' + mm(dkm ? dkm.value : 0), 0, { labelAt: [cx, top - 24] });
    s.line(cx - Dk / 2, top + hk, cx - Dk / 2, top - 12, { stroke: c.accent, 'stroke-width': 0.8, 'stroke-dasharray': '2 2' });
    s.line(cx + Dk / 2, top + hk, cx + Dk / 2, top - 12, { stroke: c.accent, 'stroke-width': 0.8, 'stroke-dasharray': '2 2' });
    s.dim(cx - dh / 2, top + hk + t1 * 0.55, cx + dh / 2, top + hk + t1 * 0.55, '', 0);
    s.text(cx + W / 2 + 8, top + hk + t1 * 0.55, 'd_h = ' + mm(b[3] * 1e-3), { fill: c.muted, 'font-size': 11, 'text-anchor': 'start' });
    s.text(cx + W / 2 + 8, top + hk / 2, i.size + ' · ' + i.cls, { 'font-size': 12, 'font-weight': 600, 'text-anchor': 'start' });
    var Fm = resItem(res, 'F_Mzul');
    if (anim !== undefined) {
      // Turning arrow over the head while it is being tightened.
      var rot = 2 * PI * 3 * prog, rr = dw / 2 + 10, a1 = rot - 1.2, a2 = rot + 1.2;
      if (prog < 1) s.path('M' + n(cx + rr * Math.cos(a1)) + ' ' + n(top - 8 + 0.3 * rr * Math.sin(a1)) + 'A' + n(rr) + ' ' + n(0.3 * rr) + ' 0 0 1 ' + n(cx + rr * Math.cos(a2)) + ' ' + n(top - 8 + 0.3 * rr * Math.sin(a2)),
        { stroke: c.accent, 'stroke-width': 2, 'marker-end': 'url(#' + s.id + 'a)' });
    }
    if (Fm && prog > 0.03) {
      s.arrow(cx + W / 2 + 30, top + hk + t1 + 30, cx + W / 2 + 30, top + hk + t1 + 30 - 50 * prog);
      s.text(cx + W / 2 + 40, top + hk + t1 + 6, 'F_M', { fill: c.accent, 'font-style': 'italic', 'text-anchor': 'start' });
    }
    // Torque split bar.
    var parts = [['M_P', T('pitch')], ['M_G', T('thread friction')], ['M_K', T('head friction')]].map(function (p) { var r = resItem(res, p[0]); return [p[1], r ? r.value : 0]; });
    var bx = 30, by = 270, bw = 400, x = bx, fills = [c.accent, c.fill2, c.fill];
    s.text(bx, by - 12, T('Where the tightening torque goes'), { 'font-size': 11, 'font-weight': 600, 'text-anchor': 'start' });
    var left = prog;
    s.rect(bx, by, bw, 16, { fill: 'none', stroke: c.muted, 'stroke-width': 0.8, 'stroke-dasharray': '3 3' });
    parts.forEach(function (p, q) {
      var w = bw * Math.max(0, Math.min(p[1], left));
      left -= p[1];
      s.rect(x, by, w, 16, { fill: fills[q], 'stroke-width': 1 });
      s.rect(bx + q * 135, by + 28, 10, 10, { fill: fills[q], 'stroke-width': 1 });
      s.text(bx + q * 135 + 16, by + 33, p[0] + ' ' + Math.round(p[1] * 100) + ' %', { 'font-size': 11, 'text-anchor': 'start' });
      x += w;
    });
    var MA = resItem(res, 'M_A');
    return { svg: s.toString(), notes: ['plate and thread lengths schematic'], caption: anim === undefined ? '' : caption(prog, [MA ? resText(res, 'M_A', prog) : '', Fm ? resText(res, 'F_Mzul', prog) : '']) };
  }

  // ---------------------------------------------------------------- press fit: half-section and stress across the wall
  function pressFitPreview(i, res, c, anim) {
    var DF = i.DF, Da = i.Da, Di = i.Di > 0 ? i.Di : 0;
    if (!(Da > DF) || !(Di < DF)) return null;
    var p = resItem(res, 'p');
    var s = Sketch(500, 280, c), notes = [];
    // Full longitudinal section: the hub (hatched) is cut through, the shaft sits in its bore.
    // By drafting convention a solid shaft is not hatched; a hollow one shows its bore.
    var k = Math.min(85 / (Da / 2), 150 / (i.L * 1.6)), ax = 145, Lh = i.L * k, ls = Lh * 1.6, x0 = 52, hx = x0 + ls - Lh - 8;
    var y = function (r) { return ax - r * k; };
    var hatch = { fill: 'url(#' + s.id + 'h)' };
    s.rect(hx, y(Da / 2), Lh, (Da - DF) / 2 * k, hatch);
    s.rect(hx, y(-DF / 2), Lh, (Da - DF) / 2 * k, hatch);
    // Animated: the shaft is pressed into the hub, then the stresses build up and relax again.
    var push = anim === undefined ? 0 : (1 - smooth(Math.min(1, anim / 0.45))) * (Lh + 14);
    var fs = anim === undefined ? 1 : anim < 0.45 ? 0 : smooth((anim - 0.45) / 0.3);
    s.rect(x0 - push, y(DF / 2), ls, DF * k, { fill: c.fill2 });
    if (Di > 0) s.rect(x0 - push, y(Di / 2), ls, Di * k, { fill: c.bg });
    if (anim !== undefined && push > 1) s.arrow(x0 - push - 34, ax, x0 - push - 4, ax);
    s.line(x0 - 10, ax, x0 + ls + 10, ax, { stroke: c.muted, 'stroke-width': 0.8, 'stroke-dasharray': '8 3 2 3' });
    s.text(x0 + (hx - x0) / 2, y(DF / 2) - 10, T('shaft'), { 'font-size': 11 });
    s.text(hx + Lh / 2, y(-Da / 2) + 13, T('hub'), { 'font-size': 11, 'dominant-baseline': 'hanging' });
    s.dim(hx, y(Da / 2), hx + Lh, y(Da / 2), 'L_F = ' + mm(i.L), -12);
    s.dim(x0, y(DF / 2), x0, y(-DF / 2), 'D_F', 14, { labelAt: [x0 - 30, ax - 12] });
    s.dim(hx + Lh, y(Da / 2), hx + Lh, y(-Da / 2), 'D_a', -26, { labelAt: [hx + Lh + 40, ax - 12] });
    if (Di > 0) s.dim(x0 + 14, y(Di / 2), x0 + 14, y(-Di / 2), 'D_i', 0, { labelAt: [x0 + 30, ax - 10] });
    if (!p || !(p.value > 0)) return { svg: s.toString(), notes: notes };
    // Lamé stresses through shaft and hub, plotted against the radius.
    var P = p.value * (fs || 1e-9), a = Di / 2, b = DF / 2, cR = Da / 2, pts = { t: [], r: [] };
    var shaft = function (r) { var f = P * b * b / (b * b - a * a); return a > 0 ? [-f * (1 + a * a / (r * r)), -f * (1 - a * a / (r * r))] : [-P, -P]; };
    var hub = function (r) { var f = P * b * b / (cR * cR - b * b); return [f * (1 + cR * cR / (r * r)), f * (1 - cR * cR / (r * r))]; };
    for (var q = 0; q <= 30; q++) { var r = a + (b - a) * q / 30, v = shaft(Math.max(r, 1e-12)); pts.t.push([r, v[0]]); pts.r.push([r, v[1]]); }
    for (q = 0; q <= 30; q++) { r = b + (cR - b) * q / 30; v = hub(r); pts.t.push([r, v[0]]); pts.r.push([r, v[1]]); }
    var all = pts.t.concat(pts.r).map(function (e) { return e[1] / (fs || 1e-9); }), vmax = Math.max.apply(null, all), vmin = Math.min.apply(null, all);
    var gx = 330, gw = 155, gy0 = 40, gh = 200, sy = function (v) { return gy0 + (vmax - v) / (vmax - vmin) * gh; }, sx = function (r) { return gx + r / cR * gw; };
    s.text(gx + gw / 2, 12, T('stress across the wall'), { fill: c.muted, 'font-size': 11 });
    s.line(gx, sy(0), gx + gw, sy(0), { stroke: c.muted, 'stroke-width': 0.8 });
    s.line(sx(b), gy0, sx(b), gy0 + gh, { stroke: c.muted, 'stroke-width': 0.8, 'stroke-dasharray': '3 3' });
    var line = function (arr) { return polyline(arr.map(function (e) { return [sx(e[0]), sy(e[1])]; })); };
    var split = function (arr) { return [arr.slice(0, 31), arr.slice(31)]; };
    split(pts.t).forEach(function (seg) { s.path(line(seg), { stroke: c.accent, 'stroke-width': 2 }); });
    split(pts.r).forEach(function (seg) { s.path(line(seg), { stroke: c.fg, 'stroke-width': 1.5, 'stroke-dasharray': '5 3' }); });
    s.text(sx(b) + 6, sy(pts.t[31][1]) - 10, 'σ_t', { fill: c.accent, 'font-style': 'italic', 'text-anchor': 'start' });
    s.text(gx + gw - 4, sy(0) + 14, 'σ_r', { 'font-style': 'italic', 'text-anchor': 'end' });
    s.text(sx(b), gy0 + gh + 14, 'r = D_F/2', { fill: c.muted, 'font-size': 10 });
    s.text(gx - 4, sy(vmax), qty(vmax * fs || 0, 'MPa'), { fill: c.muted, 'font-size': 10, 'text-anchor': 'end' });
    s.text(gx - 4, sy(vmin), qty(vmin * fs || 0, 'MPa'), { fill: c.muted, 'font-size': 10, 'text-anchor': 'end' });
    return { svg: s.toString(), notes: notes, caption: anim === undefined ? resText(res, 'p') : push > 1 ? T('pressing the shaft into the hub') : T('joint pressure {p}', { p: resText(res, 'p', fs).replace(/^p = /, '') }) };
  }

  var PREVIEWS = {
    'leaf-spring': function (i, r, c, a) { return springPreview(i, r, c, false, a); },
    'rod-spring': function (i, r, c, a) { return springPreview(i, r, c, true, a); },
    'folded-leaf-spring': foldedPreview,
    'flexure-hinge': hingePreview,
    'cross-spring-pivot': pivotPreview,
    'cross-section': sectionPreview,
    'tension-shear': sectionPreview,
    'torsion': sectionPreview,
    'beam-bending': bendingPreview,
    'buckling': bucklingPreview,
    'hertz-contact': hertzPreview,
    'equivalent-stiffness': stiffnessPreview,
    'impact-force': impactPreview,
    'thermal-bolt-compensation': boltPreview,
    'motion-profile': motionPreview,
    'mass-moment-of-inertia': inertiaPreview,
    'kinematic-coupling': couplingPreview,
    'bolt-preload': boltTorquePreview,
    'press-fit': pressFitPreview
  };
  // Calculators whose sketch can be animated (render with an `anim` phase).
  var ANIMATED = ['leaf-spring', 'rod-spring', 'folded-leaf-spring', 'flexure-hinge', 'cross-spring-pivot', 'beam-bending',
    'buckling', 'hertz-contact', 'equivalent-stiffness', 'impact-force', 'motion-profile',
    'thermal-bolt-compensation', 'mass-moment-of-inertia', 'kinematic-coupling', 'bolt-preload', 'press-fit'];

  // Returns {svg, notes, caption?} or null when the calculator has no preview or the inputs can't be drawn.
  // `anim` (optional) is the animation phase in [0, 1); leave it out for the static sketch.
  function render(calcId, si, res, colors, anim) {
    var fn = PREVIEWS[calcId];
    if (!fn) return null;
    if (anim !== undefined && ANIMATED.indexOf(calcId) < 0) anim = undefined;
    try {
      var out = fn(si, res, colors, anim);
      if (!out) return null;
      out.notes = out.notes.filter(function (v, k, a) { return a.indexOf(v) === k; });
      return out;
    } catch (e) {
      return null;
    }
  }

  // Rasterise an SVG string to a JPEG data URL (for the PDF report).
  function toImage(svg, width, height, scale) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () {
        var cv = document.createElement('canvas');
        cv.width = width * scale; cv.height = height * scale;
        var ctx = cv.getContext('2d');
        ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, cv.width, cv.height);
        ctx.drawImage(img, 0, 0, cv.width, cv.height);
        resolve(cv.toDataURL('image/jpeg', 0.92));
      };
      img.onerror = function () { reject(new Error('Could not render the geometry preview')); };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  }

  function size(svg) {
    var m = /viewBox="0 0 (\d+) (\d+)"/.exec(svg);
    return m ? { w: +m[1], h: +m[2] } : { w: 400, h: 300 };
  }

  PEC.preview = { render: render, toImage: toImage, size: size, has: function (id) { return !!PREVIEWS[id]; },
    animates: function (id) { return ANIMATED.indexOf(id) >= 0; } };
})(typeof window !== 'undefined' ? window : globalThis);
