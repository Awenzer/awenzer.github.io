/* =========================================================
   AWEN ESCOULAN — LE MONDE
   Décors procéduraux (SVG aquarelle) + défilement horizontal
   Zones : white · red · green · blue · gold · dawn
   ========================================================= */
(function () {
  'use strict';

  /* ---------- palettes (inspirées de la progression chromatique de Gris) ---------- */
  var PAL = {
    white: { sky: ['#F3F0EC', '#D9D5D9'], far: '#D3CFD5', mid: '#B9B6C0', near: '#97959F', ground: '#E4DED7', deep: '#5F5D6A', acc: '#C4232C', hud: 'ink' },
    red:   { sky: ['#FADFD2', '#EC9784'], far: '#F0B09D', mid: '#DA6758', near: '#B23C3E', ground: '#8E2A31', deep: '#5E1A22', acc: '#FCE9D2', hud: 'light' },
    green: { sky: ['#E9F4E4', '#A5D3BC'], far: '#B8DCC8', mid: '#6DB197', near: '#367F6B', ground: '#245A4D', deep: '#153D35', acc: '#F4E6B4', hud: 'light' },
    blue:  { sky: ['#E1EDF9', '#83A6D9'], far: '#AAC3E7', mid: '#6A8FCB', near: '#3C5E9C', ground: '#263F71', deep: '#172A52', acc: '#F7E8AE', hud: 'light' },
    gold:  { sky: ['#B4A3D6', '#F3CB82'], far: '#EFD39C', mid: '#CF9F5B', near: '#8D6FA4', ground: '#5E4A7C', deep: '#3B2F57', acc: '#FFF5D6', hud: 'light' },
    dawn:  { sky: ['#FCEEEA', '#F2C4CB'], far: '#F2CFD4', mid: '#DFA2AE', near: '#C27D90', ground: '#EFE6E1', deep: '#8E5A6C', acc: '#C4232C', hud: 'ink' }
  };
  var LAYERS = [['far', 0.22], ['mid', 0.55], ['near', 1], ['fore', 1.3]];
  var INK = '#1D2030';
  var GROUND = 0.86; // ligne de sol (proportion de la hauteur)

  /* ---------- utilitaires ---------- */
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function n(v) { return Math.round(v * 10) / 10; }
  function hex(c) { c = c.replace('#', ''); return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)]; }
  function mix(a, b, t) { var x = hex(a), y = hex(b); return '#' + x.map(function (v, i) { var m = Math.round(v + (y[i] - v) * t); return (m < 16 ? '0' : '') + m.toString(16); }).join(''); }
  var uidN = 0;

  function Scene(theme, W, H, seed, layer) {
    this.p = PAL[theme] || PAL.white; this.W = W; this.H = H; this.r = rng(seed * 97 + layer.length * 13 + 7);
    this.gy = H * GROUND; this.out = []; this.defs = []; this.uid = 'w' + (uidN++);
  }
  Scene.prototype.grad = function (c, light) {
    var id = this.uid + 'g' + this.defs.length;
    this.defs.push('<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + mix(c, '#ffffff', light == null ? .28 : light) + '"/><stop offset="1" stop-color="' + c + '"/></linearGradient>');
    return 'url(#' + id + ')';
  };
  Scene.prototype.rad = function (c) {
    var id = this.uid + 'r' + this.defs.length;
    this.defs.push('<radialGradient id="' + id + '"><stop offset="0" stop-color="' + c + '" stop-opacity=".95"/><stop offset=".55" stop-color="' + c + '" stop-opacity=".35"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient>');
    return 'url(#' + id + ')';
  };
  Scene.prototype.add = function (s) { this.out.push(s); };
  Scene.prototype.each = function (step, jitter, fn) { var x = this.r() * step * .5; while (x < this.W + 40) { fn.call(this, x); x += step * (1 - jitter / 2 + this.r() * jitter); } };
  Scene.prototype.svg = function (filter) {
    var f = '';
    if (filter) {
      f = '<filter id="' + this.uid + 'f" x="-2%" y="-5%" width="104%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.011 0.028" numOctaves="2" seed="' + Math.floor(this.r() * 99) + '"/><feDisplacementMap in="SourceGraphic" scale="' + filter + '" xChannelSelector="R" yChannelSelector="G"/></filter>';
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + Math.ceil(this.W) + '" height="' + Math.ceil(this.H) + '" viewBox="0 0 ' + Math.ceil(this.W) + ' ' + Math.ceil(this.H) + '" aria-hidden="true"><defs>' + this.defs.join('') + f + '</defs><g' + (filter ? ' filter="url(#' + this.uid + 'f)"' : '') + '>' + this.out.join('') + '</g></svg>';
  };

  /* ---------- formes ---------- */
  Scene.prototype.ridge = function (base, amp, step, fill, sharp, op) {
    var pts = [], x = -60, r = this.r;
    while (x < this.W + 120) { pts.push([x, base - r() * amp]); x += step * (.6 + r() * .8); }
    var d = 'M-60,' + n(this.H + 10) + ' L' + n(pts[0][0]) + ',' + n(pts[0][1]);
    for (var i = 1; i < pts.length; i++) {
      if (sharp) d += ' L' + n(pts[i][0]) + ',' + n(pts[i][1]);
      else { var mx = (pts[i - 1][0] + pts[i][0]) / 2, my = (pts[i - 1][1] + pts[i][1]) / 2; d += ' Q' + n(pts[i - 1][0]) + ',' + n(pts[i - 1][1]) + ' ' + n(mx) + ',' + n(my); }
    }
    d += ' L' + n(this.W + 120) + ',' + n(this.H + 10) + ' Z';
    this.add('<path d="' + d + '" fill="' + fill + '"' + (op ? ' opacity="' + op + '"' : '') + '/>');
    return pts;
  };
  Scene.prototype.ground = function (fill, line) {
    if (!this.withGround) return;
    var gy = this.gy, d = 'M-20,' + n(gy), x = 0, r = this.r;
    while (x < this.W + 200) { var nx = x + 180 + r() * 220; d += ' Q' + n(x + (nx - x) / 2) + ',' + n(gy + (r() - .5) * 14) + ' ' + n(nx) + ',' + n(gy); x = nx; }
    d += ' L' + n(this.W + 200) + ',' + n(this.H + 10) + ' L-20,' + n(this.H + 10) + ' Z';
    this.add('<path d="' + d + '" fill="' + fill + '"/>');
    if (line) this.add('<line x1="0" y1="' + n(gy + 1) + '" x2="' + n(this.W) + '" y2="' + n(gy + 1) + '" stroke="' + line + '" stroke-width="1.2" opacity=".45"/>');
  };
  Scene.prototype.arch = function (x, gy, w, h, fill, ruined) {
    var iw = w * .54, ix1 = x + (w - iw) / 2, ix2 = ix1 + iw, rr = iw / 2, oh = h * .7, sy = gy - oh + rr;
    var top = gy - h;
    var d = 'M' + n(x) + ',' + n(gy) + ' V' + n(top) + ' H' + n(x + w) + ' V' + n(gy) + ' H' + n(ix2) + ' V' + n(sy) + ' A' + n(rr) + ',' + n(rr) + ' 0 0 0 ' + n(ix1) + ',' + n(sy) + ' V' + n(gy) + ' Z';
    this.add('<path d="' + d + '" fill="' + fill + '"/>');
    if (!ruined) this.add('<rect x="' + n(x - w * .08) + '" y="' + n(top - h * .06) + '" width="' + n(w * 1.16) + '" height="' + n(h * .07) + '" rx="2" fill="' + fill + '"/>');
    else this.add('<path d="M' + n(x + w * .55) + ',' + n(top) + ' l' + n(w * .18) + ',' + n(-h * .12) + ' l' + n(w * .1) + ',' + n(h * .07) + ' l' + n(w * .17) + ',' + n(-h * .04) + ' V' + n(top) + ' Z" fill="' + fill + '"/>');
  };
  Scene.prototype.aqueduct = function (x, gy, count, w, h, fill) {
    for (var i = 0; i < count; i++) this.arch(x + i * w * .92, gy, w, h, fill, this.r() < .35 && i === count - 1);
    this.add('<rect x="' + n(x - 10) + '" y="' + n(gy - h - 14) + '" width="' + n(count * w * .92 + w * .1) + '" height="14" fill="' + fill + '"/>');
  };
  Scene.prototype.column = function (x, gy, w, h, fill, broken) {
    var top = gy - h;
    this.add('<rect x="' + n(x - w * .15) + '" y="' + n(gy - w * .35) + '" width="' + n(w * 1.3) + '" height="' + n(w * .35) + '" fill="' + fill + '"/>');
    if (broken) {
      this.add('<path d="M' + n(x) + ',' + n(gy) + ' V' + n(top + h * .12) + ' l' + n(w * .3) + ',' + n(-h * .1) + ' l' + n(w * .25) + ',' + n(h * .07) + ' l' + n(w * .45) + ',' + n(-h * .05) + ' V' + n(gy) + ' Z" fill="' + fill + '"/>');
    } else {
      this.add('<rect x="' + n(x) + '" y="' + n(top) + '" width="' + n(w) + '" height="' + n(h) + '" fill="' + fill + '"/>');
      this.add('<rect x="' + n(x - w * .2) + '" y="' + n(top - w * .3) + '" width="' + n(w * 1.4) + '" height="' + n(w * .3) + '" fill="' + fill + '"/>');
    }
    for (var i = 1; i < 3; i++) this.add('<line x1="' + n(x + w * i / 3) + '" y1="' + n(top + h * .12) + '" x2="' + n(x + w * i / 3) + '" y2="' + n(gy - w * .4) + '" stroke="#fff" stroke-opacity=".18" stroke-width="1.5"/>');
  };
  Scene.prototype.tree = function (x, gy, w, h, fill, trunk) {
    var ct = gy - h, cb = gy - h * .22;
    this.add('<line x1="' + n(x + w / 2) + '" y1="' + n(cb - 4) + '" x2="' + n(x + w / 2) + '" y2="' + n(gy) + '" stroke="' + (trunk || fill) + '" stroke-width="' + n(Math.max(2, w * .07)) + '" stroke-linecap="round"/>');
    this.add('<rect x="' + n(x) + '" y="' + n(ct) + '" width="' + n(w) + '" height="' + n(cb - ct) + '" rx="' + n(w / 2) + '" fill="' + fill + '"/>');
    this.add('<path d="M' + n(x + w * .34) + ',' + n(ct + w * .45) + ' Q' + n(x + w * .26) + ',' + n((ct + cb) / 2) + ' ' + n(x + w * .36) + ',' + n(cb - w * .3) + '" stroke="#fff" stroke-opacity=".22" stroke-width="2" fill="none" stroke-linecap="round"/>');
  };
  Scene.prototype.cloud = function (x, y, w, fill, op) {
    var h = w * .16;
    this.add('<g opacity="' + (op || .9) + '"><rect x="' + n(x) + '" y="' + n(y) + '" width="' + n(w) + '" height="' + n(h) + '" rx="' + n(h / 2) + '" fill="' + fill + '"/><rect x="' + n(x + w * .18) + '" y="' + n(y - h * .8) + '" width="' + n(w * .5) + '" height="' + n(h * 1.2) + '" rx="' + n(h * .6) + '" fill="' + fill + '"/><rect x="' + n(x + w * .45) + '" y="' + n(y - h * .45) + '" width="' + n(w * .42) + '" height="' + n(h) + '" rx="' + n(h / 2) + '" fill="' + fill + '"/></g>');
  };
  Scene.prototype.disc = function (cx, cy, r, fill, op) { this.add('<circle cx="' + n(cx) + '" cy="' + n(cy) + '" r="' + n(r) + '" fill="' + fill + '"' + (op != null ? ' opacity="' + op + '"' : '') + '/>'); };
  Scene.prototype.ring = function (cx, cy, r, stroke, op, sw) { this.add('<circle cx="' + n(cx) + '" cy="' + n(cy) + '" r="' + n(r) + '" fill="none" stroke="' + stroke + '" stroke-width="' + (sw || 1) + '" opacity="' + (op || .25) + '"/>'); };
  Scene.prototype.monolith = function (x, gy, w, h, fill) {
    var cy = gy - h * .62, r = w * .26;
    this.add('<path fill-rule="evenodd" d="M' + n(x) + ',' + n(gy) + ' V' + n(gy - h) + ' H' + n(x + w) + ' V' + n(gy) + ' Z M' + n(x + w / 2 - r) + ',' + n(cy) + ' a' + n(r) + ',' + n(r) + ' 0 1 0 ' + n(r * 2) + ',0 a' + n(r) + ',' + n(r) + ' 0 1 0 ' + n(-r * 2) + ',0 Z" fill="' + fill + '"/>');
  };
  Scene.prototype.island = function (cx, y, w, fill, op) { this.add('<ellipse cx="' + n(cx) + '" cy="' + n(y) + '" rx="' + n(w / 2) + '" ry="' + n(w * .03 + 3) + '" fill="' + fill + '" opacity="' + (op || 1) + '"/>'); };
  Scene.prototype.birds = function (x, y, count, stroke) {
    var s = '';
    for (var i = 0; i < count; i++) { var bx = x + i * 26 + this.r() * 18, by = y + this.r() * 30, k = 6 + this.r() * 5; s += '<path d="M' + n(bx - k) + ',' + n(by - k * .4) + ' Q' + n(bx - k * .4) + ',' + n(by - k * .5) + ' ' + n(bx) + ',' + n(by) + ' Q' + n(bx + k * .4) + ',' + n(by - k * .5) + ' ' + n(bx + k) + ',' + n(by - k * .4) + '"/>'; }
    this.add('<g fill="none" stroke="' + stroke + '" stroke-width="1.6" stroke-linecap="round" opacity=".7">' + s + '</g>');
  };
  Scene.prototype.reeds = function (x, gy, count, stroke) {
    var s = '';
    for (var i = 0; i < count; i++) { var rx = x + i * 7 + this.r() * 5, h = 24 + this.r() * 46, b = (this.r() - .5) * 14; s += '<path d="M' + n(rx) + ',' + n(gy + 2) + ' Q' + n(rx + b * .3) + ',' + n(gy - h * .6) + ' ' + n(rx + b) + ',' + n(gy - h) + '"/>'; }
    this.add('<g fill="none" stroke="' + stroke + '" stroke-width="1.6" stroke-linecap="round">' + s + '</g>');
  };
  Scene.prototype.lines = function (y0, y1, stroke, count, op) {
    var s = '';
    for (var i = 0; i < count; i++) { var y = y0 + this.r() * (y1 - y0), x = this.r() * this.W, w = 40 + this.r() * 220; s += '<line x1="' + n(x) + '" y1="' + n(y) + '" x2="' + n(x + w) + '" y2="' + n(y) + '"/>'; }
    this.add('<g stroke="' + stroke + '" stroke-width="3" stroke-linecap="round" opacity="' + (op || .6) + '">' + s + '</g>');
  };
  Scene.prototype.ribbon = function (y, stroke, width, amp) {
    var d = 'M-40,' + n(y), x = -40, r = this.r;
    while (x < this.W + 200) { var nx = x + 260 + r() * 200; d += ' C' + n(x + 90) + ',' + n(y - amp * r()) + ' ' + n(nx - 90) + ',' + n(y + amp * r()) + ' ' + n(nx) + ',' + n(y + (r() - .5) * amp * .5); x = nx; }
    this.add('<path d="' + d + '" fill="none" stroke="' + stroke + '" stroke-width="' + width + '" stroke-linecap="round" opacity=".85"/>');
  };
  Scene.prototype.vine = function (x, len, stroke, leaf) {
    var d = 'M' + n(x) + ',-5', y = -5, s = '', side = 1;
    while (y < len) { var ny = y + 26 + this.r() * 20; d += ' Q' + n(x + side * 8) + ',' + n(y + (ny - y) / 2) + ' ' + n(x) + ',' + n(ny); s += '<ellipse cx="' + n(x + side * 9) + '" cy="' + n(ny - 6) + '" rx="8" ry="4" transform="rotate(' + (side * 30) + ' ' + n(x + side * 9) + ' ' + n(ny - 6) + ')" fill="' + leaf + '"/>'; side = -side; y = ny; }
    this.add('<path d="' + d + '" stroke="' + stroke + '" stroke-width="2" fill="none"/>' + s);
  };
  Scene.prototype.seaweed = function (x, gy, h, stroke) {
    var d = 'M' + n(x) + ',' + n(gy + 4), y = gy, side = 1;
    while (y > gy - h) { var ny = y - 30 - this.r() * 20; d += ' Q' + n(x + side * 14) + ',' + n(y - (y - ny) / 2) + ' ' + n(x) + ',' + n(ny); side = -side; y = ny; }
    this.add('<path d="' + d + '" stroke="' + stroke + '" stroke-width="' + n(3 + this.r() * 3) + '" stroke-linecap="round" fill="none"/>');
  };
  Scene.prototype.jelly = function (x, y, r, fill) {
    this.disc(x, y, r * 3.2, this.rad(fill), .9);
    this.add('<path d="M' + n(x - r) + ',' + n(y) + ' a' + n(r) + ',' + n(r) + ' 0 0 1 ' + n(r * 2) + ',0 Z" fill="' + fill + '"/>');
    var s = ''; for (var i = 0; i < 4; i++) { var tx = x - r * .7 + i * r * .47; s += '<path d="M' + n(tx) + ',' + n(y) + ' q4,' + n(r * .8) + ' 0,' + n(r * 1.6) + ' t0,' + n(r * 1.4) + '"/>'; }
    this.add('<g stroke="' + fill + '" stroke-width="1.4" fill="none" opacity=".8">' + s + '</g>');
  };
  Scene.prototype.tower = function (x, gy, w, h, fill, win) {
    this.add('<rect x="' + n(x) + '" y="' + n(gy - h) + '" width="' + n(w) + '" height="' + n(h) + '" fill="' + fill + '"/>');
    this.add('<path d="M' + n(x - w * .08) + ',' + n(gy - h) + ' a' + n(w * .58) + ',' + n(w * .58) + ' 0 0 1 ' + n(w * 1.16) + ',0 Z" fill="' + fill + '"/>');
    this.add('<rect x="' + n(x + w * .52) + '" y="' + n(gy - h - w * .5) + '" width="' + n(w * .1) + '" height="' + n(w * .32) + '" fill="' + win + '" transform="rotate(-25 ' + n(x + w * .57) + ' ' + n(gy - h - w * .3) + ')"/>');
    for (var i = 0; i < 3; i++) this.add('<rect x="' + n(x + w * .42) + '" y="' + n(gy - h + h * (.18 + i * .24)) + '" width="' + n(w * .16) + '" height="' + n(h * .1) + '" rx="' + n(w * .08) + '" fill="' + win + '"/>');
  };
  Scene.prototype.stairs = function (x, gy, steps, sw, sh, fill) {
    var d = 'M' + n(x) + ',' + n(gy);
    for (var i = 0; i < steps; i++) d += ' V' + n(gy - (i + 1) * sh) + ' H' + n(x + (i + 1) * sw);
    d += ' V' + n(gy) + ' Z';
    this.add('<path d="' + d + '" fill="' + fill + '"/>');
  };
  Scene.prototype.crystal = function (x, gy, w, h, fill) {
    this.add('<path d="M' + n(x) + ',' + n(gy) + ' L' + n(x - w / 2) + ',' + n(gy - h * .45) + ' L' + n(x) + ',' + n(gy - h) + ' L' + n(x + w / 2) + ',' + n(gy - h * .45) + ' Z" fill="' + fill + '"/><path d="M' + n(x) + ',' + n(gy - h) + ' L' + n(x) + ',' + n(gy) + '" stroke="#fff" stroke-opacity=".35" stroke-width="1.5"/>');
  };
  Scene.prototype.rock = function (x, y, w, fill) {
    this.add('<path d="M' + n(x) + ',' + n(y) + ' L' + n(x + w) + ',' + n(y) + ' L' + n(x + w * .7) + ',' + n(y + w * .55) + ' L' + n(x + w * .38) + ',' + n(y + w * .75) + ' L' + n(x + w * .12) + ',' + n(y + w * .4) + ' Z" fill="' + fill + '"/><rect x="' + n(x - 4) + '" y="' + n(y - 6) + '" width="' + n(w + 8) + '" height="8" rx="4" fill="' + mix(fill, '#ffffff', .25) + '"/>');
  };
  Scene.prototype.guides = function (count) {
    for (var i = 0; i < count; i++) {
      var cx = this.r() * this.W, cy = this.H * (.2 + this.r() * .5), rr = 60 + this.r() * 180;
      this.ring(cx, cy, rr, INK, .1); this.ring(cx, cy, rr * .618, INK, .08);
      this.add('<line x1="' + n(cx - rr * 1.4) + '" y1="' + n(cy) + '" x2="' + n(cx + rr * 1.4) + '" y2="' + n(cy) + '" stroke="' + INK + '" stroke-width="1" opacity=".07"/>');
    }
  };
  Scene.prototype.stars = function (count, fill) {
    var s = '';
    for (var i = 0; i < count; i++) { s += '<circle cx="' + n(this.r() * this.W) + '" cy="' + n(this.r() * this.H * .55) + '" r="' + n(.8 + this.r() * 2.2) + '"/>'; }
    this.add('<g fill="' + fill + '" opacity=".85">' + s + '</g>');
  };
  Scene.prototype.constellation = function (x, y, stroke) {
    var pts = [], s = '';
    for (var i = 0; i < 5 + this.r() * 3; i++) pts.push([x + i * (30 + this.r() * 40), y + (this.r() - .5) * 90]);
    s += '<polyline points="' + pts.map(function (p) { return n(p[0]) + ',' + n(p[1]); }).join(' ') + '" fill="none" stroke="' + stroke + '" stroke-width="1" opacity=".6"/>';
    pts.forEach(function (p) { s += '<circle cx="' + n(p[0]) + '" cy="' + n(p[1]) + '" r="3" fill="' + stroke + '"/>'; });
    this.add(s);
  };
  Scene.prototype.rays = function (fill) {
    var s = '';
    this.each(420, .6, function (x) { var w = 30 + this.r() * 70; s += '<polygon points="' + n(x) + ',-10 ' + n(x + w) + ',-10 ' + n(x + w + 260) + ',' + n(this.gy) + ' ' + n(x + 160) + ',' + n(this.gy) + '"/>'; });
    this.add('<g fill="' + fill + '" opacity=".16">' + s + '</g>');
  };

  /* ---------- compositions par zone ---------- */
  var COMPOSE = {
    white: {
      far: function (s) { s.ridge(s.H * .72, s.H * .26, 260, s.grad(s.p.far, .45), true); s.each(900, .6, function (x) { s.birds(x, s.H * (.16 + s.r() * .2), 3 + Math.floor(s.r() * 3), s.p.deep); }); },
      mid: function (s) {
        s.guides(Math.ceil(s.W / 1400));
        s.each(380, .8, function (x) { s.island(x, s.H * (.78 + s.r() * .06), 140 + s.r() * 260, s.p.mid, .55); });
        s.each(1100, .5, function (x) { s.monolith(x, s.H * .82, 40 + s.r() * 30, s.H * (.26 + s.r() * .14), s.grad(s.p.mid, .35)); });
      },
      near: function (s) { s.ground(s.grad(s.p.ground, .1), s.p.deep); s.each(520, .8, function (x) { s.reeds(x, s.gy, 5 + Math.floor(s.r() * 6), s.p.near); }); },
      fore: function (s) { s.each(700, .9, function (x) { s.disc(x, s.H * (.1 + s.r() * .7), 2 + s.r() * 4, '#ffffff', .7); }); }
    },
    red: {
      far: function (s) {
        s.each(1500, .4, function (x) { s.disc(x, s.H * .42, s.H * (.16 + s.r() * .08), s.p.acc, .85); });
        s.ridge(s.H * .66, s.H * .2, 230, s.grad(s.p.far, .3), true, .9);
      },
      mid: function (s) {
        s.ridge(s.H * .76, s.H * .1, 300, s.grad(s.p.mid, .3));
        s.each(820, .6, function (x) {
          var k = s.r();
          if (k < .45) s.aqueduct(x, s.H * .76, 2 + Math.floor(s.r() * 3), 70 + s.r() * 40, s.H * (.18 + s.r() * .1), s.grad(s.p.mid, .45));
          else if (k < .8) s.column(x, s.H * .76, 22 + s.r() * 14, s.H * (.16 + s.r() * .2), s.grad(s.p.mid, .4), s.r() < .5);
          else s.arch(x, s.H * .76, 120 + s.r() * 60, s.H * (.26 + s.r() * .1), s.grad(s.p.mid, .4), true);
        });
      },
      near: function (s) {
        s.ground(s.grad(s.p.ground, .18), s.p.deep);
        s.each(1300, .6, function (x) {
          if (s.r() < .5) s.column(x, s.gy + 2, 34 + s.r() * 18, s.H * (.18 + s.r() * .22), s.grad(s.p.near, .25), true);
          else s.arch(x, s.gy + 2, 170 + s.r() * 80, s.H * (.4 + s.r() * .12), s.grad(s.p.near, .2), s.r() < .6);
        });
      },
      fore: function (s) { s.each(1600, .7, function (x) { s.rock(x, s.H * (.1 + s.r() * .3), 40 + s.r() * 50, s.p.deep); }); }
    },
    green: {
      far: function (s) {
        s.ridge(s.H * .7, s.H * .16, 280, s.grad(s.p.far, .35));
        s.each(70, .9, function (x) { if (s.r() < .55) s.tree(x, s.H * .72, 22 + s.r() * 12, s.H * (.12 + s.r() * .12), s.p.far, mix(s.p.far, s.p.mid, .5)); });
      },
      mid: function (s) {
        s.guides(Math.ceil(s.W / 1800));
        s.each(110, .9, function (x) { if (s.r() < .7) s.tree(x, s.H * .8, 40 + s.r() * 30, s.H * (.22 + s.r() * .3), s.grad(s.p.mid, .3), mix(s.p.mid, s.p.deep, .4)); });
      },
      near: function (s) {
        s.ground(s.grad(s.p.ground, .15), s.p.deep);
        s.each(600, .8, function (x) {
          s.tree(x, s.gy + 2, 70 + s.r() * 40, s.H * (.45 + s.r() * .25), s.grad(s.p.near, .2), s.p.deep);
          s.add('<rect x="' + n(x + 90) + '" y="' + n(s.gy - 26) + '" width="' + n(80 + s.r() * 60) + '" height="30" rx="15" fill="' + s.p.near + '"/>');
          s.disc(x + 150, s.gy - 34, 7, s.p.acc);
        });
      },
      fore: function (s) { }
    },
    blue: {
      far: function (s) {
        s.rays(s.p.acc);
        s.each(1000, .6, function (x) { s.arch(x, s.H * .72, 110 + s.r() * 50, s.H * (.2 + s.r() * .1), s.p.far, true); });
        s.add('<rect x="0" y="' + n(s.H * .5) + '" width="' + n(s.W) + '" height="2" fill="#fff" opacity=".5"/>');
      },
      mid: function (s) {
        s.lines(s.H * .52, s.H * .8, s.p.mid, Math.ceil(s.W / 60), .55);
        s.lines(s.H * .55, s.H * .78, '#ffffff', Math.ceil(s.W / 140), .5);
        s.each(900, .6, function (x) { s.column(x, s.H * .82, 26 + s.r() * 14, s.H * (.14 + s.r() * .18), s.grad(s.p.mid, .3), true); });
      },
      near: function (s) {
        s.ground(s.grad(s.p.ground, .2), s.p.deep);
        s.each(140, .9, function (x) { if (s.r() < .6) s.seaweed(x, s.gy, s.H * (.08 + s.r() * .22), s.r() < .5 ? s.p.near : s.p.mid); });
        s.each(700, .8, function (x) { s.jelly(x, s.H * (.3 + s.r() * .3), 12 + s.r() * 10, s.p.acc); });
      },
      fore: function (s) { var b = ''; s.each(160, .9, function (x) { s.ring(x, s.H * (.15 + s.r() * .7), 3 + s.r() * 8, '#ffffff', .6, 1.5); }); }
    },
    gold: {
      far: function (s) {
        s.stars(Math.ceil(s.W / 18), '#ffffff');
        s.each(1300, .5, function (x) { s.constellation(x, s.H * (.15 + s.r() * .2), '#ffffff'); });
        s.each(1800, .4, function (x) { s.disc(x, s.H * .3, 50 + s.r() * 30, s.p.acc, .9); s.disc(x + 18, s.H * .3 - 10, 50, s.p.sky ? s.p.far : s.p.far, .0); });
        s.ridge(s.H * .7, s.H * .18, 260, s.grad(s.p.far, .3), true, .85);
      },
      mid: function (s) {
        s.guides(Math.ceil(s.W / 1300));
        s.each(900, .6, function (x) {
          if (s.r() < .5) s.tower(x, s.H * .8, 60 + s.r() * 30, s.H * (.3 + s.r() * .15), s.grad(s.p.mid, .3), s.p.acc);
          else s.stairs(x, s.H * .8, 5 + Math.floor(s.r() * 4), 26, 18 + s.r() * 10, s.grad(s.p.mid, .3));
          s.rock(x + 220, s.H * (.32 + s.r() * .15), 50 + s.r() * 40, s.p.mid);
        });
      },
      near: function (s) {
        s.ground(s.grad(s.p.ground, .2), s.p.deep);
        s.each(300, .9, function (x) { s.crystal(x, s.gy + 3, 20 + s.r() * 20, 40 + s.r() * 70, s.r() < .5 ? s.p.near : s.p.acc); });
      },
      fore: function (s) { s.each(260, .9, function (x) { s.disc(x, s.H * (.05 + s.r() * .8), 1.5 + s.r() * 2.5, s.p.acc, .9); }); }
    },
    dawn: {
      far: function (s) {
        s.disc(s.W * .55, s.H * .62, s.H * .34, s.grad('#F6A9A9', .6), .9);
        s.ring(s.W * .55, s.H * .62, s.H * .42, '#ffffff', .5, 1.5);
        s.each(700, .7, function (x) { s.cloud(x, s.H * (.14 + s.r() * .25), 180 + s.r() * 200, '#ffffff', .8); });
      },
      mid: function (s) {
        s.ridge(s.H * .78, s.H * .14, 300, s.grad(s.p.mid, .4));
        s.each(1100, .5, function (x) { s.arch(x, s.H * .8, 120, s.H * .3, s.grad(s.p.mid, .5)); });
      },
      near: function (s) {
        s.ground(s.grad(s.p.ground, .1), s.p.deep);
        s.each(260, .9, function (x) { s.reeds(x, s.gy, 3 + Math.floor(s.r() * 4), s.p.near); s.disc(x + 14, s.gy - 30 - s.r() * 20, 4, s.p.acc); });
      },
      fore: function (s) { s.each(300, .9, function (x) { s.add('<ellipse cx="' + n(x) + '" cy="' + n(s.H * (.1 + s.r() * .7)) + '" rx="6" ry="3" fill="#ffffff" opacity=".8" transform="rotate(' + Math.round(s.r() * 180) + ' ' + n(x) + ' ' + n(s.H * .4) + ')"/>'); }); }
    }
  };

  /* =========================================================
     COUCHE ANIMÉE (SMIL) — oiseaux, lucioles, méduses, étoiles…
     ========================================================= */
  Scene.prototype.cap = function (fn) { var keep = this.out; this.out = []; fn.call(this); var m = this.out.join(''); this.out = keep; return m; };
  Scene.prototype.flock = function (x, y, count, color, dist, dur) {
    var r = this.r, s = '';
    for (var i = 0; i < count; i++) {
      var bx = i * 22 + r() * 14 - count * 11, by = (r() - .5) * 26 + (i % 2) * 9, k = 6 + r() * 4, sp = (.45 + r() * .3).toFixed(2), b = -(r()).toFixed(2);
      var up = 'M' + n(bx - k) + ',' + n(by - k * .7) + ' Q' + n(bx - k * .4) + ',' + n(by - k * .9) + ' ' + n(bx) + ',' + n(by) + ' Q' + n(bx + k * .4) + ',' + n(by - k * .9) + ' ' + n(bx + k) + ',' + n(by - k * .7);
      var dn = 'M' + n(bx - k) + ',' + n(by + k * .35) + ' Q' + n(bx - k * .4) + ',' + n(by + k * .15) + ' ' + n(bx) + ',' + n(by) + ' Q' + n(bx + k * .4) + ',' + n(by + k * .15) + ' ' + n(bx + k) + ',' + n(by + k * .35);
      s += '<path d="' + up + '"><animate attributeName="d" values="' + up + ';' + dn + ';' + up + '" dur="' + sp + 's" begin="' + b + 's" repeatCount="indefinite"/></path>';
    }
    var bg = -(r() * dur).toFixed(1);
    this.add('<g transform="translate(' + n(x) + ',' + n(y) + ')"><g fill="none" stroke="' + color + '" stroke-width="1.8" stroke-linecap="round" opacity="0">' + s +
      '<animateTransform attributeName="transform" type="translate" values="0 0;' + n(dist / 2) + ' -50;' + n(dist) + ' -10" dur="' + dur + 's" begin="' + bg + 's" repeatCount="indefinite"/>' +
      '<animate attributeName="opacity" values="0;.85;.85;0" keyTimes="0;.12;.85;1" dur="' + dur + 's" begin="' + bg + 's" repeatCount="indefinite"/></g></g>');
  };
  Scene.prototype.particle = function (x, y, rad, fill, dx, dy, dur, op) {
    var b = -(this.r() * dur).toFixed(1);
    this.add('<circle cx="' + n(x) + '" cy="' + n(y) + '" r="' + n(rad) + '" fill="' + fill + '" opacity="0"><animateTransform attributeName="transform" type="translate" values="0 0;' + n(dx) + ' ' + n(dy) + '" dur="' + dur + 's" begin="' + b + 's" repeatCount="indefinite"/><animate attributeName="opacity" values="0;' + (op || .9) + ';0" dur="' + dur + 's" begin="' + b + 's" repeatCount="indefinite"/></circle>');
  };
  Scene.prototype.wander = function (x, y, rad, fill, range, dur) {
    var r = this.r, pts = ['0 0'];
    for (var i = 0; i < 4; i++) pts.push(n((r() - .5) * range) + ' ' + n((r() - .5) * range * .6));
    pts.push('0 0');
    var b = -(r() * dur).toFixed(1);
    this.add('<g transform="translate(' + n(x) + ',' + n(y) + ')"><circle r="' + n(rad * 4) + '" fill="' + this.rad(fill) + '" opacity=".6"><animate attributeName="opacity" values=".15;.7;.15" dur="' + (1.5 + r() * 2).toFixed(1) + 's" repeatCount="indefinite"/></circle><circle r="' + n(rad) + '" fill="' + fill + '"/><animateTransform attributeName="transform" type="translate" additive="sum" values="' + pts.join(';') + '" dur="' + dur + 's" begin="' + b + 's" repeatCount="indefinite"/></g>');
  };
  Scene.prototype.fall = function (x, y, w, h, fill, dx, dy, dur) {
    var b = -(this.r() * dur).toFixed(1), rs = (2 + this.r() * 3).toFixed(1);
    this.add('<g transform="translate(' + n(x) + ',' + n(y) + ')"><g opacity="0"><animateTransform attributeName="transform" type="translate" values="0 0;' + n(dx * .5) + ' ' + n(dy * .5) + ';' + n(dx) + ' ' + n(dy) + '" dur="' + dur + 's" begin="' + b + 's" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.85;1" dur="' + dur + 's" begin="' + b + 's" repeatCount="indefinite"/><ellipse rx="' + n(w) + '" ry="' + n(h) + '" fill="' + fill + '"><animateTransform attributeName="transform" type="rotate" values="0;360" dur="' + rs + 's" repeatCount="indefinite"/></ellipse></g></g>');
  };
  Scene.prototype.swayG = function (markup, cx, cy, deg, dur) {
    return '<g>' + markup + '<animateTransform attributeName="transform" type="rotate" values="' + (-deg) + ' ' + n(cx) + ' ' + n(cy) + ';' + deg + ' ' + n(cx) + ' ' + n(cy) + ';' + (-deg) + ' ' + n(cx) + ' ' + n(cy) + '" dur="' + dur + 's" begin="-' + (this.r() * dur).toFixed(1) + 's" repeatCount="indefinite"/></g>';
  };
  Scene.prototype.moveG = function (markup, dx, dy, dur) {
    return '<g>' + markup + '<animateTransform attributeName="transform" type="translate" values="0 0;' + n(dx) + ' ' + n(dy) + ';0 0" dur="' + dur + 's" begin="-' + (this.r() * dur).toFixed(1) + 's" repeatCount="indefinite"/></g>';
  };
  Scene.prototype.flowRibbon = function (y, stroke, width, amp, dur) {
    var m = this.cap(function () { this.ribbon(y, stroke, width, amp); });
    m = m.replace('/>', ' stroke-dasharray="380 90 60 90"><animate attributeName="stroke-dashoffset" values="0;-1240" dur="' + dur + 's" repeatCount="indefinite"/></path>');
    this.add(this.moveG(m, 0, 16, 7));
  };
  Scene.prototype.twinkle = function (count, fill) {
    for (var i = 0; i < count; i++) {
      var d = (1.5 + this.r() * 3).toFixed(1);
      this.add('<circle cx="' + n(this.r() * this.W) + '" cy="' + n(this.r() * this.H * .5) + '" r="' + n(1 + this.r() * 2.2) + '" fill="' + fill + '"><animate attributeName="opacity" values=".15;1;.15" dur="' + d + 's" begin="-' + d + 's" repeatCount="indefinite"/></circle>');
    }
  };
  Scene.prototype.shooting = function (x, y, color) {
    var dur = 7 + this.r() * 6, b = -(this.r() * dur).toFixed(1);
    this.add('<line x1="' + n(x) + '" y1="' + n(y) + '" x2="' + n(x - 90) + '" y2="' + n(y - 30) + '" stroke="' + color + '" stroke-width="2" stroke-linecap="round" opacity="0"><animateTransform attributeName="transform" type="translate" values="0 0;0 0;260 90;260 90" keyTimes="0;.8;.9;1" dur="' + n(dur) + 's" begin="' + b + 's" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;.8;.84;.9;1" dur="' + n(dur) + 's" begin="' + b + 's" repeatCount="indefinite"/></line>');
  };

  var AMB = {
    white: function (s) {
      s.each(900, .6, function (x) { if (x < s.W * .28) s.flock(x, s.H * (.15 + s.r() * .2), 3 + Math.floor(s.r() * 4), s.p.deep, 900 + s.r() * 500, 22 + s.r() * 12); });
      s.each(300, .9, function (x) { s.particle(x, s.H * (.6 + s.r() * .25), 1.5 + s.r() * 2, '#ffffff', (s.r() - .5) * 60, -s.H * (.25 + s.r() * .3), 8 + s.r() * 8, .8); });
      s.each(800, .7, function (x) { s.add(s.moveG(s.cap(function () { this.cloud(x, s.H * (.12 + s.r() * .15), 160 + s.r() * 160, '#ffffff', .65); }), 140, 0, 40 + s.r() * 30)); });
    },
    red: function (s) {
      s.flowRibbon(s.H * .14, s.p.near, 6, 70, 16);
      s.flowRibbon(s.H * .24, s.p.acc, 3, 50, 11);
      s.each(220, .9, function (x) { s.particle(x, s.H * (.55 + s.r() * .3), 1.2 + s.r() * 1.6, s.p.acc, 220 + s.r() * 260, -20 - s.r() * 40, 3 + s.r() * 4, .75); });
    },
    green: function (s) {
      s.each(420, .8, function (x) { var len = s.H * (.12 + s.r() * .22); s.add(s.swayG(s.cap(function () { this.vine(x, len, s.p.deep, s.p.near); }), x, 0, 3 + s.r() * 3, 4 + s.r() * 3)); });
      s.each(240, .9, function (x) { s.wander(x, s.H * (.35 + s.r() * .45), 2.4, s.p.acc, 140, 9 + s.r() * 8); });
      s.each(360, .9, function (x) { s.fall(x, -20, 6, 3, s.r() < .5 ? s.p.mid : s.p.near, 80 + s.r() * 160, s.H * .9, 10 + s.r() * 8); });
    },
    blue: function (s) {
      s.each(520, .8, function (x) {
        var y = s.H * (.25 + s.r() * .35), rr = 10 + s.r() * 12;
        s.add(s.moveG(s.cap(function () { this.jelly(x, y, rr, s.p.acc); }), (s.r() - .5) * 40, -40 - s.r() * 40, 6 + s.r() * 5));
      });
      s.each(170, .9, function (x) { var b = -(s.r() * 9).toFixed(1); s.add('<circle cx="' + n(x) + '" cy="' + n(s.gy) + '" r="' + n(2 + s.r() * 5) + '" fill="none" stroke="#fff" stroke-width="1.4" opacity="0"><animateTransform attributeName="transform" type="translate" values="0 0;' + n((s.r() - .5) * 30) + ' ' + n(-s.H * .75) + '" dur="' + (6 + s.r() * 6).toFixed(1) + 's" begin="' + b + 's" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.8;0" dur="' + (6 + s.r() * 6).toFixed(1) + 's" begin="' + b + 's" repeatCount="indefinite"/></circle>'); });
      s.each(900, .7, function (x) {
        var y = s.H * (.5 + s.r() * .25), fish = '';
        for (var i = 0; i < 7; i++) fish += '<path d="M' + n(x + i * 16 + s.r() * 8) + ',' + n(y + (s.r() - .5) * 30) + ' q8,-5 16,0 q-8,5 -16,0 l-6,-4 l0,8 z" fill="' + s.p.deep + '" opacity=".7"/>';
        s.add(s.moveG(fish, 380, -20, 14 + s.r() * 8));
      });
    },
    gold: function (s) {
      s.twinkle(Math.ceil(s.W / 70), '#ffffff');
      s.each(700, .7, function (x) { s.shooting(x, s.H * (.08 + s.r() * .2), '#ffffff'); });
      s.each(320, .9, function (x) { s.particle(x, s.gy - 10, 1.4 + s.r() * 1.8, s.p.acc, (s.r() - .5) * 40, -s.H * (.3 + s.r() * .3), 6 + s.r() * 6, .9); });
      s.each(1100, .6, function (x) { var y = s.H * (.22 + s.r() * .15), w = 40 + s.r() * 40; s.add(s.moveG(s.cap(function () { this.rock(x, y, w, s.p.mid); this.crystal(x + w / 2, y - 4, 14, 34, s.p.acc); }), 0, -18, 5 + s.r() * 4)); });
    },
    dawn: function (s) {
      s.each(700, .7, function (x) { s.add(s.moveG(s.cap(function () { this.cloud(x, s.H * (.1 + s.r() * .2), 160 + s.r() * 160, '#ffffff', .75); }), 160, 0, 45 + s.r() * 25)); });
      s.each(340, .9, function (x) { s.fall(x, -20, 5, 2.5, '#ffffff', 120 + s.r() * 160, s.H * .9, 11 + s.r() * 8); });
    }
  };

  function layerSVG(theme, layer, W, H, seed, withGround) {
    var s = new Scene(theme, W, H, seed, layer);
    s.withGround = withGround;
    if (layer === 'amb') { (AMB[theme] || AMB.white)(s); return s.svg(0); }
    var c = COMPOSE[theme] || COMPOSE.white;
    c[layer](s);
    return s.svg(layer === 'mid' || layer === 'near' ? 6 : 0);
  }

  var DEPTHS = [['far', 0.22], ['mid', 0.55], ['amb', 0.75], ['near', 1], ['fore', 1.3]];

  /* peint une zone ; o = { parallax, ground, ov, fadeL, fadeR } */
  function paint(zone, W, H, vw, o) {
    o = o || {};
    var theme = zone.dataset.theme, seed = +zone.dataset.seed || 1, ov = o.ov || 0;
    var box = zone.querySelector(':scope > .layers');
    if (!box) { box = document.createElement('div'); box.className = 'layers'; zone.insertBefore(box, zone.firstChild); }
    box.innerHTML = '';
    var BW = W + ov * 2;
    box.style.left = (-ov) + 'px';
    box.style.width = o.parallax ? BW + 'px' : '';
    if (ov) {
      var l = o.fadeL ? 'transparent 0,#000 ' + (ov * 2) + 'px' : '#000 0';
      var r = o.fadeR ? '#000 calc(100% - ' + (ov * 2) + 'px),transparent 100%' : '#000 100%';
      box.style.webkitMaskImage = box.style.maskImage = 'linear-gradient(90deg,' + l + ',' + r + ')';
    }
    zone._box = box;
    zone._layers = DEPTHS.map(function (L) {
      var d = o.parallax ? L[1] : 1;
      var lw = Math.max(vw, BW * d + vw * (1 - d));
      var el = document.createElement('div');
      el.className = 'layer layer-' + L[0];
      el.style.width = Math.ceil(lw) + 'px';
      el.innerHTML = layerSVG(theme, L[0], lw, H, seed, o.ground);
      box.appendChild(el);
      return { el: el, d: d };
    });
    zone._svgs = Array.prototype.slice.call(box.querySelectorAll('svg'));
    zone._paused = false;
    if (o.mist) {
      var m = document.createElement('div');
      m.className = 'mist';
      m.style.background = 'linear-gradient(180deg,' + o.mist[0] + ' 0%,' + o.mist[1] + ' 100%)';
      box.appendChild(m);
      zone._mist = m;
    } else zone._mist = null;
  }

  function band(el, theme, seed) {
    if (!el) return;
    el.dataset.theme = theme; el.dataset.seed = seed || 1;
    var W = el.offsetWidth || window.innerWidth, H = el.offsetHeight || window.innerHeight;
    paint(el, W, H, W, { ground: true });
  }

  /* sol continu sur tout le monde, les couleurs se fondent */
  function groundStrip(track, zones, T, H, ov) {
    var el = track.querySelector('.ground-strip');
    if (!el) { el = document.createElement('div'); el.className = 'ground-strip'; track.appendChild(el); }
    var gy = H * GROUND, top = gy - 24, h = H - top, r = rng(77), stops = '', lines = '';
    zones.forEach(function (z, i) {
      var c = PAL[z.dataset.theme].ground;
      var a = i === 0 ? 0 : (z._left + ov) / T, b = i === zones.length - 1 ? 1 : (z._left + z._w - ov) / T;
      stops += '<stop offset="' + a.toFixed(4) + '" stop-color="' + c + '"/><stop offset="' + Math.max(a, b).toFixed(4) + '" stop-color="' + c + '"/>';
      lines += '<stop offset="' + a.toFixed(4) + '" stop-color="' + PAL[z.dataset.theme].deep + '"/><stop offset="' + Math.max(a, b).toFixed(4) + '" stop-color="' + PAL[z.dataset.theme].deep + '"/>';
    });
    var d = 'M-20,24', x = 0;
    while (x < T + 200) { var nx = x + 180 + r() * 220; d += ' Q' + n(x + (nx - x) / 2) + ',' + n(24 + (r() - .5) * 14) + ' ' + n(nx) + ',24'; x = nx; }
    var fillD = d + ' L' + n(T + 200) + ',' + n(h + 10) + ' L-20,' + n(h + 10) + ' Z';
    el.style.width = Math.ceil(T) + 'px'; el.style.height = Math.ceil(h) + 'px';
    el.innerHTML = '<svg width="' + Math.ceil(T) + '" height="' + Math.ceil(h) + '" aria-hidden="true"><defs>' +
      '<linearGradient id="gs-c" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="' + n(T) + '" y2="0">' + stops + '</linearGradient>' +
      '<linearGradient id="gs-l" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="' + n(T) + '" y2="0">' + lines + '</linearGradient>' +
      '<linearGradient id="gs-v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient></defs>' +
      '<path d="' + fillD + '" fill="url(#gs-c)"/><path d="' + fillD + '" fill="url(#gs-v)"/><path d="' + d + '" fill="none" stroke="url(#gs-l)" stroke-width="1.5" opacity=".6"/></svg>';
  }

  /* =========================================================
     LES GARDIENS — entités qui présentent les projets
     ========================================================= */
  var ENTITY_NAMES = { gardien: 'Le Gardien des dunes', cerf: 'Le Cerf-lumière', raie: 'La Raie des abysses', lanterne: 'La Lanterne' };
  function entity(kind) {
    if (kind === 'gardien') return '<svg viewBox="0 0 220 340" aria-hidden="true"><defs><linearGradient id="gd-c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C2484A"/><stop offset="1" stop-color="#5E1A22"/></linearGradient><radialGradient id="gd-g"><stop offset="0" stop-color="#FCE9D2" stop-opacity=".95"/><stop offset="1" stop-color="#FCE9D2" stop-opacity="0"/></radialGradient></defs>' +
      '<line x1="168" y1="74" x2="176" y2="336" stroke="#3A2320" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="166" cy="62" r="40" fill="url(#gd-g)"><animate attributeName="r" values="32;46;32" dur="3s" repeatCount="indefinite"/></circle>' +
      '<circle cx="166" cy="62" r="22" fill="none" stroke="#FCE9D2" stroke-width="1.5" opacity=".7"><animateTransform attributeName="transform" type="rotate" values="0 166 62;360 166 62" dur="12s" repeatCount="indefinite"/></circle>' +
      '<circle cx="166" cy="62" r="14" fill="#FCE9D2" stroke="#5E1A22" stroke-width="2"/>' +
      '<path fill="url(#gd-c)" d="M110 70 C 78 110, 60 230, 40 334 H 182 C 160 230, 142 110, 110 70 Z"><animate attributeName="d" dur="4.5s" repeatCount="indefinite" values="M110 70 C 78 110, 60 230, 40 334 H 182 C 160 230, 142 110, 110 70 Z;M110 70 C 74 112, 52 232, 30 334 H 176 C 158 232, 144 112, 110 70 Z;M110 70 C 78 110, 60 230, 40 334 H 182 C 160 230, 142 110, 110 70 Z"/></path>' +
      '<g stroke="#3D0F16" stroke-opacity=".35" stroke-width="2" fill="none"><path d="M96 140 Q 86 230 76 330"/><path d="M112 150 Q 112 240 110 330"/><path d="M126 140 Q 136 230 148 330"/></g>' +
      '<path d="M40 326 H182" stroke="#FCE9D2" stroke-width="3" stroke-dasharray="6 6"/>' +
      '<path d="M138 152 Q 158 142 170 132" stroke="#5E1A22" stroke-width="13" stroke-linecap="round" fill="none"/><circle cx="171" cy="131" r="7" fill="#F3E9DA" stroke="#5E1A22" stroke-width="1.5"/>' +
      '<path d="M110 28 C 78 28, 70 70, 74 104 C 90 90, 130 90, 146 104 C 150 70, 142 28, 110 28 Z" fill="#8E2A31"/>' +
      '<ellipse cx="110" cy="74" rx="20" ry="26" fill="#F3E9DA" stroke="#5E1A22" stroke-width="1.5"/>' +
      '<rect x="96" y="67" width="10" height="3" rx="1.5" fill="#1D2030"/><rect x="114" y="67" width="10" height="3" rx="1.5" fill="#1D2030"/>' +
      '<line x1="110" y1="50" x2="110" y2="98" stroke="#C4232C" stroke-width="2"/>' +
      '</svg>';
    if (kind === 'cerf') return '<svg viewBox="0 0 300 340" aria-hidden="true"><defs><radialGradient id="cf-g"><stop offset="0" stop-color="#94C9C2" stop-opacity=".6"/><stop offset="1" stop-color="#94C9C2" stop-opacity="0"/></radialGradient></defs>' +
      '<ellipse cx="160" cy="180" rx="150" ry="130" fill="url(#cf-g)"><animate attributeName="opacity" values=".5;1;.5" dur="4s" repeatCount="indefinite"/></ellipse>' +
      '<g stroke-linecap="round"><g stroke="#153D35" stroke-width="10"><line x1="104" y1="200" x2="98" y2="330"/><line x1="124" y1="206" x2="128" y2="330"/><line x1="192" y1="202" x2="186" y2="330"/><line x1="212" y1="198" x2="220" y2="330"/></g><g stroke="#F2F5EF" stroke-width="6"><line x1="104" y1="200" x2="98" y2="328"/><line x1="124" y1="206" x2="128" y2="328"/><line x1="192" y1="202" x2="186" y2="328"/><line x1="212" y1="198" x2="220" y2="328"/></g></g>' +
      '<ellipse cx="80" cy="176" rx="10" ry="7" fill="#F2F5EF" stroke="#153D35" stroke-width="2"/>' +
      '<ellipse cx="158" cy="188" rx="80" ry="36" fill="#F2F5EF" stroke="#153D35" stroke-width="2"/>' +
      '<path d="M120 182 C 140 166, 170 200, 196 178" stroke="#6DB197" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M110 198 C 130 190, 150 206, 170 198" stroke="#94C9C2" stroke-width="2" fill="none"/>' +
      '<path d="M202 180 C 216 150 222 122 226 102 L 246 106 C 240 132 232 162 222 194 Z" fill="#F2F5EF" stroke="#153D35" stroke-width="2"/>' +
      '<g><animateTransform attributeName="transform" type="rotate" values="-4 236 104;5 236 104;-4 236 104" dur="5s" repeatCount="indefinite"/>' +
      '<g stroke="#153D35" stroke-width="3" fill="none" stroke-linecap="round"><path d="M232 86 C 226 62 214 46 200 32"/><path d="M222 62 C 210 60 198 64 190 68"/><path d="M214 48 C 212 36 214 26 220 16"/><path d="M242 84 C 248 60 260 46 274 36"/><path d="M252 62 C 264 58 276 60 284 64"/><path d="M264 46 C 268 34 268 24 264 14"/></g>' +
      '<g fill="#F4E6B4">' + [[200, 32], [190, 68], [220, 16], [274, 36], [284, 64], [264, 14]].map(function (p, i) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4"><animate attributeName="opacity" values=".3;1;.3" dur="' + (2 + i * .4) + 's" repeatCount="indefinite"/></circle>'; }).join('') + '</g>' +
      '<path d="M224 94 C 232 82, 252 80, 272 98 C 278 104, 274 112, 264 112 C 250 112, 236 110, 226 106 Z" fill="#F2F5EF" stroke="#153D35" stroke-width="2"/>' +
      '<ellipse cx="226" cy="88" rx="10" ry="4" transform="rotate(-30 226 88)" fill="#F2F5EF" stroke="#153D35" stroke-width="1.5"/>' +
      '<circle cx="250" cy="96" r="2.6" fill="#153D35"/><path d="M244 102 Q 236 110 240 118" stroke="#6DB197" stroke-width="2" fill="none"/></g>' +
      '</svg>';
    if (kind === 'raie') return '<svg viewBox="0 0 340 280" aria-hidden="true"><defs><linearGradient id="ra-c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7C9FD6"/><stop offset="1" stop-color="#172A52"/></linearGradient><radialGradient id="ra-g"><stop offset="0" stop-color="#F7E8AE" stop-opacity=".5"/><stop offset="1" stop-color="#F7E8AE" stop-opacity="0"/></radialGradient></defs><g>' +
      '<animateTransform attributeName="transform" type="translate" values="0 0;0 -16;0 0" dur="5s" repeatCount="indefinite"/>' +
      '<ellipse cx="170" cy="130" rx="170" ry="100" fill="url(#ra-g)"/>' +
      '<path d="M170 188 Q 174 232 160 270" stroke="#172A52" stroke-width="3" fill="none" stroke-linecap="round"><animate attributeName="d" values="M170 188 Q 174 232 160 270;M170 188 Q 162 232 180 270;M170 188 Q 174 232 160 270" dur="3s" repeatCount="indefinite"/></path>' +
      '<path fill="url(#ra-c)" stroke="#0F1D3A" stroke-width="1.5"><animate attributeName="d" dur="3.4s" repeatCount="indefinite" values="M170 60 C 130 62, 70 96, 12 120 C 70 128, 118 142, 146 156 C 154 170, 162 184, 170 190 C 178 184, 186 170, 194 156 C 222 142, 270 128, 328 120 C 270 96, 210 62, 170 60 Z;M170 60 C 130 62, 70 66, 18 80 C 70 100, 118 136, 146 156 C 154 170, 162 184, 170 190 C 178 184, 186 170, 194 156 C 222 136, 270 100, 322 80 C 270 66, 210 62, 170 60 Z;M170 60 C 130 62, 70 96, 12 120 C 70 128, 118 142, 146 156 C 154 170, 162 184, 170 190 C 178 184, 186 170, 194 156 C 222 142, 270 128, 328 120 C 270 96, 210 62, 170 60 Z"/></path>' +
      '<path d="M156 66 C 146 52 150 42 160 44" stroke="#172A52" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M184 66 C 194 52 190 42 180 44" stroke="#172A52" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<g fill="#F7E8AE">' + [[150, 100, 4], [190, 100, 4], [170, 120, 5], [130, 112, 3], [210, 112, 3], [160, 140, 3], [180, 140, 3]].map(function (p, i) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '"><animate attributeName="opacity" values=".35;1;.35" dur="' + (1.8 + i * .3) + 's" repeatCount="indefinite"/></circle>'; }).join('') + '</g>' +
      '<circle cx="158" cy="76" r="2.5" fill="#F7E8AE"/><circle cx="182" cy="76" r="2.5" fill="#F7E8AE"/></g></svg>';
    return '<svg viewBox="0 0 200 320" aria-hidden="true"><defs><radialGradient id="la-g"><stop offset="0" stop-color="#FFF1C4" stop-opacity=".9"/><stop offset="1" stop-color="#FFF1C4" stop-opacity="0"/></radialGradient></defs><g><animateTransform attributeName="transform" type="translate" values="0 0;0 -14;0 0" dur="4s" repeatCount="indefinite"/>' +
      '<circle cx="100" cy="140" r="90" fill="url(#la-g)"><animate attributeName="r" values="80;96;80" dur="3s" repeatCount="indefinite"/></circle>' +
      '<line x1="100" y1="40" x2="100" y2="82" stroke="#3B2F57" stroke-width="3"/><rect x="66" y="82" width="68" height="110" rx="30" fill="#F3CB82" stroke="#3B2F57" stroke-width="2.5"/>' +
      '<rect x="80" y="122" width="10" height="3" rx="1.5" fill="#3B2F57"/><rect x="110" y="122" width="10" height="3" rx="1.5" fill="#3B2F57"/>' +
      '<path d="M100 150 C 92 160 96 172 100 176 C 104 172 108 160 100 150 Z" fill="#C4232C"><animate attributeName="d" values="M100 150 C 92 160 96 172 100 176 C 104 172 108 160 100 150 Z;M100 146 C 90 160 96 172 100 176 C 104 172 110 160 100 146 Z;M100 150 C 92 160 96 172 100 176 C 104 172 108 160 100 150 Z" dur="1s" repeatCount="indefinite"/></path>' +
      '<path d="M80 196 Q 100 230 120 196" stroke="#3B2F57" stroke-width="2" fill="none"/></g></svg>';
  }

  /* =========================================================
     MOTEUR HORIZONTAL (accueil)
     ========================================================= */
  function home() {
    var world = document.getElementById('world'); if (!world) return;
    var html = document.documentElement, body = document.body;
    var track = document.getElementById('track');
    var zones = Array.prototype.slice.call(document.querySelectorAll('.zone'));
    var sky = document.querySelector('.sky');
    var ward = document.querySelector('.ward');
    var hudLinks = Array.prototype.slice.call(document.querySelectorAll('.hud [data-zone]'));
    var hudBar = document.querySelector('.hud-bar i');
    var hint = document.querySelector('.hint');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var mobile = false, vw = 0, vh = 0, maxX = 0, OV = 0;
    var X = 0, walkTimer = null, currentZone = -1;

    function measure() {
      vw = window.innerWidth; vh = window.innerHeight;
      mobile = vw <= 860 || vh <= 520;
      html.classList.toggle('world-mobile', mobile);
      OV = mobile ? 0 : Math.round(vw * .32);
      if (mobile) { body.style.height = ''; track.style.transform = ''; }
      zones.forEach(function (z) { z._left = z.offsetLeft; z._top = z.offsetTop; z._w = z.offsetWidth; z._h = z.offsetHeight; z._sat = -1; });
      if (!mobile) { maxX = track.scrollWidth - vw; body.style.height = (maxX + vh) + 'px'; }
      zones.forEach(function (z, i) {
        if (mobile) paint(z, z._w, z._h, z._w, { ground: true });
        else {
          var prev = zones[i - 1] ? PAL[zones[i - 1].dataset.theme] : null;
          paint(z, z._w, vh, vw, { parallax: true, ov: OV, fadeL: i > 0, fadeR: i < zones.length - 1, mist: prev ? [mix(prev.sky[0], '#ffffff', .25), mix(prev.ground, prev.sky[1], .5)] : null });
        }
      });
      var gs = track.querySelector('.ground-strip');
      if (!mobile) groundStrip(track, zones, track.scrollWidth, vh, OV); else if (gs) gs.innerHTML = '';
      X = mobile ? 0 : Math.min(window.scrollY, maxX);
      render(true);
    }

    function skyOf(t) { return html.classList.contains("dark") ? NIGHT[t] : PAL[t].sky; }
    function zoneAt(pos) { for (var i = zones.length - 1; i >= 0; i--) if (pos >= zones[i]._left) return i; return 0; }
    function skyAt(pos) {
      var i = zoneAt(pos), z = zones[i];
      var a = skyOf(z.dataset.theme), from = a, to = a, t = 0;
      var nz = zones[i + 1], pz = zones[i - 1], bR = z._left + z._w, bL = z._left;
      if (nz && pos > bR - OV) { from = a; to = skyOf(nz.dataset.theme); t = (pos - (bR - OV)) / (2 * OV); }
      else if (pz && pos < bL + OV) { from = skyOf(pz.dataset.theme); to = a; t = (pos - (bL - OV)) / (2 * OV); }
      t = Math.max(0, Math.min(1, t)); t = t * t * (3 - 2 * t);
      return [mix(from[0], to[0], t), mix(from[1], to[1], t), i];
    }

    function render(force) {
      if (mobile) {
        var mid = window.scrollY + vh * .4, idx = 0;
        zones.forEach(function (z, i) { if (z._top <= mid) idx = i; });
        setZone(idx);
        return;
      }
      track.style.transform = 'translate3d(' + (-X).toFixed(1) + 'px,0,0)';
      zones.forEach(function (z, i) {
        var bs = z._left - OV - X, BW = z._w + OV * 2;
        var off = bs > vw + 40 || bs + BW < -40;
        // les animations des mondes hors champ sont mises en pause
        if (off !== z._paused) { z._paused = off; (z._svgs || []).forEach(function (s) { if (s.pauseAnimations) { if (off) s.pauseAnimations(); else s.unpauseAnimations(); } }); }
        if (!force && off) return;
        (z._layers || []).forEach(function (l) { if (l.d !== 1) l.el.style.transform = 'translate3d(' + (-bs * (1 - l.d)).toFixed(1) + 'px,0,0)'; });
        // la couleur « s'ajoute » : le brouillard du monde précédent se dissipe
        if (z._mist) {
          var zs = z._left - X, p = Math.max(0, Math.min(1, (vw * 1.1 - zs) / (vw * 1.05)));
          var op = Math.round((1 - p) * (1 - p) * 85) / 100;
          if (op !== z._sat) { z._sat = op; z._mist.style.opacity = op; }
        }
      });
      var c = skyAt(X + vw * .5);
      sky.style.setProperty('--sky-a', c[0]); sky.style.setProperty('--sky-b', c[1]);
      setZone(c[2]);
      if (hudBar) hudBar.style.width = (maxX ? X / maxX * 100 : 0) + '%';
      if (hint) hint.classList.toggle('gone', X > 60);
    }
    function setZone(i) {
      if (i === currentZone) return;
      currentZone = i;
      var theme = zones[i].dataset.theme;
      html.dataset.zone = theme;
      html.classList.toggle("hud-light", PAL[theme].hud === "light" || html.classList.contains("dark"));
      wardColors(theme);
      hudLinks.forEach(function (a, k) { a.classList.toggle('active', k === i); });
      if (mobile && sky) { var sk = skyOf(theme); sky.style.setProperty("--sky-a", sk[0]); sky.style.setProperty("--sky-b", sk[1]); }
    }

    var lastT = performance.now();
    function loop(now) {
      now = now || performance.now();
      var dt = Math.min(64, now - lastT); lastT = now;
      if (!mobile && !body.classList.contains('locked')) {
        var target = Math.min(window.scrollY, maxX), dx = target - X;
        if (Math.abs(dx) > .3) {
          var stepX = dx * (1 - Math.pow(1 - .09, dt / 16.7)); X += stepX; window.World.speed = stepX / Math.max(1, dt) * 16.7;
          render();
          if (ward && !html.classList.contains('intro')) {
            ward.classList.add('walking');
            ward.classList.toggle('back', dx < 0);
            clearTimeout(walkTimer);
            walkTimer = setTimeout(function () { ward.classList.remove('walking'); }, 160);
          }
        } else window.World.speed = 0;
      } else window.World.speed = 0;
      requestAnimationFrame(loop);
    }

    /* couleurs de l'astronaute : celles du monde traversé (aplats) */
    function wardColors(theme) {
      var p = PAL[theme], dark = html.classList.contains('dark');
      var r = html.style;
      r.setProperty('--w-suit', dark ? mix(p.far, '#ffffff', .55) : mix('#F7F4EF', p.sky[1], .18));
      r.setProperty('--w-shade', dark ? mix(p.mid, '#1a1a2a', .25) : mix(p.far, p.mid, .35));
      r.setProperty('--w-dark', p.deep);
      r.setProperty('--w-visor', dark ? p.acc : p.near);
      r.setProperty('--w-acc', theme === 'red' ? p.acc : '#C4232C');
    }
    /* bascule Cosmos : on recolore le ciel et l'astronaute */
    document.addEventListener('cosmos', function () { var z = currentZone; currentZone = -1; if (mobile) render(); else render(true); if (z >= 0 && currentZone < 0) setZone(z); });

    window.addEventListener('wheel', function (e) {
      if (mobile || body.classList.contains('locked')) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) window.scrollBy(0, e.deltaX);
    }, { passive: true });
    document.addEventListener('keydown', function (e) {
      if (mobile || body.classList.contains('locked')) return;
      if (e.key === 'ArrowRight') window.scrollBy(0, vw * .6);
      if (e.key === 'ArrowLeft') window.scrollBy(0, -vw * .6);
    });

    function go(id) {
      var z = document.getElementById(id); if (!z) return;
      if (mobile) z.scrollIntoView({ behavior: 'smooth' });
      else window.scrollTo(0, Math.min(z._left, maxX));
    }
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a || a.getAttribute('href').indexOf('#p/') === 0) return;
      var t = document.getElementById(a.getAttribute('href').slice(1));
      if (t && t.classList.contains('zone')) { e.preventDefault(); go(t.id); body.classList.remove('nav-open'); }
    });

    /* ---------- particules (poussière, encre) ---------- */
    function burst(x, y, count, colors, spread, cls) {
      for (var i = 0; i < count; i++) {
        var s = document.createElement('i');
        s.className = 'fx ' + (cls || '');
        var a = cls === 'dust' ? Math.PI + Math.random() * Math.PI : Math.random() * Math.PI * 2;
        var d = spread * (.4 + Math.random() * .6);
        s.style.left = x + 'px'; s.style.top = y + 'px';
        s.style.setProperty('--dx', (Math.cos(a) * d).toFixed(0) + 'px');
        s.style.setProperty('--dy', (Math.sin(a) * d * (cls === 'dust' ? .35 : 1)).toFixed(0) + 'px');
        s.style.setProperty('--s', (4 + Math.random() * 8).toFixed(0) + 'px');
        s.style.background = colors[i % colors.length];
        document.body.appendChild(s);
        setTimeout(function (el) { return function () { el.remove(); }; }(s), 1300);
      }
    }
    function feet() { var r = ward.getBoundingClientRect(); return [r.left + r.width / 2, r.bottom - 4]; }

    /* ---------- scène d'ouverture : l'astronaute descend pendant le chargement ---------- */
    function intro() {
      var loader = document.getElementById('loader');
      var skip = false; try { skip = sessionStorage.getItem('skipIntro') === '1'; sessionStorage.removeItem('skipIntro'); } catch (_) {}
      if (!loader || !ward || reduce || skip || /^#p\//.test(location.hash)) { if (loader) loader.remove(); done(); return; }
      html.classList.add('intro'); body.classList.add('locked');

      var holder = loader.querySelector('.loader-astro');
      holder.appendChild(ward.querySelector('.astro').cloneNode(true));
      var alt = loader.querySelector('.loader-alt b');
      var t0 = performance.now(), MIN = 2400, MAX = 9000, shown = 0, landing = false;

      /* progression réelle : images de la page + polices + vidéo */
      var imgs = Array.prototype.slice.call(document.querySelectorAll('img')).filter(function (i) { return i.getAttribute('src') && i.getAttribute('src').indexOf('http') !== 0; });
      var total = imgs.length + 2, ok = 0, fontsOk = false, loadOk = false;
      imgs.forEach(function (i) { if (i.complete) ok++; else { i.addEventListener('load', function () { ok++; }); i.addEventListener('error', function () { ok++; }); } });
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fontsOk = true; }); else fontsOk = true;
      if (document.readyState === 'complete') loadOk = true; else window.addEventListener('load', function () { loadOk = true; });
      function real() { return Math.min(1, (ok + (fontsOk ? 1 : 0) + (loadOk ? 1 : 0)) / total); }

      var stageH = function () { return loader.clientHeight; };
      (function tick(now) {
        if (landing) return;
        var el = now - t0;
        var target = Math.min(real(), el / MIN);
        if (el > MAX) target = 1;
        shown += (target - shown) * .06;
        var h = stageH(), y = -h * .62 * (1 - shown) * .9 - h * .08 * (1 - shown);
        var rot = Math.sin(el / 900) * 10 * (1 - shown) - 6 * (1 - shown);
        holder.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0) rotate(' + rot.toFixed(2) + 'deg)';
        if (alt) alt.textContent = String(Math.round(4200 * (1 - shown))).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
        if (shown > .965 && el > MIN) return land();
        requestAnimationFrame(tick);
      })(t0);

      function land() {
        landing = true;
        holder.classList.add('drop');
        holder.style.transform = 'translate3d(0,0,0) rotate(0deg)';
        if (alt) alt.textContent = '0';
        setTimeout(function () {
          holder.classList.remove('drop'); holder.classList.add('impact');
          loader.classList.add('landed');
          var r = holder.getBoundingClientRect();
          burst(r.left + r.width / 2, r.bottom - 6, 34, html.classList.contains('dark') ? ['#ffffff', '#B9B6E8', '#8FA8F0'] : ['#ffffff', '#D3CFD5', '#B9B6C0', '#E4DED7'], 220, 'dust');
          var ring = document.createElement('i'); ring.className = 'fx shock'; ring.style.left = (r.left + r.width / 2) + 'px'; ring.style.top = (r.bottom - 6) + 'px'; document.body.appendChild(ring);
          setTimeout(function () { ring.remove(); }, 1000);
          loader.classList.add('shake'); setTimeout(function () { loader.classList.remove('shake'); }, 500);
        }, 380);
        setTimeout(reveal, 1700);
      }

      /* la scène s'ouvre ; l'astronaute rejoint sa place dans le monde */
      function reveal() {
        holder.classList.remove('impact');
        var from = holder.getBoundingClientRect(), to = ward.querySelector('.astro').getBoundingClientRect();
        loader.classList.add('reveal');
        if (!mobile && to.width) {
          var s = to.width / from.width;
          var dx = (to.left + to.width / 2) - (from.left + from.width / 2), dy = to.bottom - from.bottom;
          holder.style.transition = 'transform 1.2s cubic-bezier(.65,0,.35,1)';
          holder.style.transformOrigin = '50% 100%';
          holder.style.transform = 'translate3d(' + dx + 'px,' + dy + 'px,0) scale(' + s + ')';
          holder.classList.add('walk');
        } else holder.classList.add('fade');
        setTimeout(function () { html.classList.remove('intro'); body.classList.remove('locked'); }, 1150);
        setTimeout(function () { loader.remove(); done(); }, 1350);
      }
    }
    function done() { html.classList.add('ready'); }


    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(measure, 180); });
    window.addEventListener('scroll', function () { if (mobile) render(); }, { passive: true });
    measure();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (Math.abs(track.scrollWidth - (maxX + vw)) > 2 && !mobile) measure(); });
    var h = location.hash.slice(1); if (h && document.getElementById(h) && !/^p\//.test(h)) setTimeout(function () { go(h); }, 60);
    try { var sy = sessionStorage.getItem('scrollY'); if (sy) { sessionStorage.removeItem('scrollY'); window.scrollTo(0, +sy); X = Math.min(+sy, maxX); render(true); } } catch (_) {}
    intro();
    loop();
  }

  /* =========================================================
     MODE COSMOS — fuseaux de lumière dans l'espace
     Des traînées colorées filent en diagonale ; elles s'étirent
     et accélèrent quand on avance dans le monde.
     ========================================================= */
  var NIGHT = {
    white: ['#07070E', '#211E33'], red: ['#0C0409', '#43121D'], green: ['#030C0B', '#0F3A32'],
    blue: ['#02060F', '#13295A'], gold: ['#08051A', '#3A2862'], dawn: ['#0B050C', '#4A1F35']
  };
  var STREAK = {
    white: ['#B9B6E8', '#F3E9D8', '#8FA8F0', '#E8A6C2'], red: ['#F2A65A', '#E8735A', '#C4232C', '#F6D58E', '#9C6FD8'],
    green: ['#7FE3C4', '#C9F27A', '#5BC7D8', '#F4E6B4'], blue: ['#5B8DEF', '#7FD3F7', '#9C8CF0', '#F7E8AE'],
    gold: ['#F6D58E', '#F2A65A', '#9C6FD8', '#E8A6C2'], dawn: ['#F2A0B4', '#F6D58E', '#B48CF0', '#FFE3D6']
  };
  function warp() {
    var cv = document.querySelector('canvas.warp'); if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d'), html = document.documentElement, W = 0, H = 0, dpr = 1, parts = [], speed = 0, lastY = window.scrollY, ang = -1.08;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function size() { dpr = Math.min(2, window.devicePixelRatio || 1); W = window.innerWidth; H = window.innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function spawn(p, anywhere) {
      var pal = STREAK[html.dataset.zone || 'white'] || STREAK.white;
      p.x = Math.random() * (W + H) - H * .2; p.y = anywhere ? Math.random() * H * 1.4 : H + 40 + Math.random() * 200;
      p.big = Math.random() < .14; p.z = .25 + Math.random() * .75; p.len = (p.big ? 260 : 70) + Math.random() * (p.big ? 420 : 260); p.w = p.big ? 10 + Math.random() * 26 : .8 + p.z * 3;
      p.c = pal[Math.floor(Math.random() * pal.length)]; p.a = p.big ? .06 + Math.random() * .1 : .3 + Math.random() * .55; return p;
    }
    function init() { parts = []; var n = Math.round(Math.min(380, (W * H) / 3600)); for (var i = 0; i < n; i++) parts.push(spawn({}, true)); }
    size(); init();
    window.addEventListener('resize', function () { size(); init(); });
    document.addEventListener('cosmos', function (e) { if (e.detail) init(); });
    var cx = Math.cos(ang), sy = Math.sin(ang);
    (function frame() {
      requestAnimationFrame(frame);
      if (!html.classList.contains('dark')) { if (cv._on) { ctx.clearRect(0, 0, W, H); cv._on = false; } return; }
      cv._on = true;
      var v = window.World && window.World.speed != null && document.body.dataset.page === 'home' ? window.World.speed : (window.scrollY - lastY);
      lastY = window.scrollY;
      speed += (Math.min(60, Math.abs(v)) - speed) * .08;
      if (html.classList.contains('focus')) speed *= .9;
      var base = reduce ? 0 : .6, k = base + speed * .55;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i], step = (1.2 + k * 2.4) * p.z;
        p.x -= cx * -step; p.y += sy * step;
        if (p.y < -p.len * 3 || p.x > W + 300) spawn(p, false);
        var L = p.len * (1 + speed * .09) * p.z, x2 = p.x - cx * L, y2 = p.y - sy * L;
        var g = ctx.createLinearGradient(p.x, p.y, x2, y2);
        g.addColorStop(0, p.c); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.strokeStyle = g; ctx.globalAlpha = Math.min(1, p.a * (.7 + speed * .03)); ctx.lineWidth = p.w; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(x2, y2); ctx.stroke();
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    })();
  }

  window.World = { PAL: PAL, NIGHT: NIGHT, band: band, mix: mix, home: home, entity: entity, ENTITY_NAMES: ENTITY_NAMES, speed: 0 };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', warp); else warp();
})();
