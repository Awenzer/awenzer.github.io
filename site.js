/* =========================================================
   AWEN ESCOULAN — SCRIPT DU SITE
   (contenus, fiches projet, archive, contact)
   ========================================================= */
(function () {
  'use strict';

  var D = window.projectsData || {};
  var W = window.World || {};
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var page = document.body.dataset.page;

  /* ---------- utilitaires ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ytId(url) { var m = String(url || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/); return m ? m[1] : null; }
  function ytThumb(id, q) { return 'https://img.youtube.com/vi/' + id + '/' + (q || 'maxresdefault') + '.jpg'; }
  function cover(p) { return p.cover || (p.imgs && p.imgs[0]) || (p.photos && p.photos[0]) || (p.videoId ? ytThumb(p.videoId) : ''); }
  function year(p) { var m = p.meta || {}; return p.year || m["ANNÉE"] || m.YEAR || m["PÉRIODE"] || m.PERIOD || ""; }
  function kind(p) { return (p.meta && p.meta.TYPE) || ''; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function plain(html, n) { var t = String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); return n && t.length > n ? t.slice(0, n - 1) + '…' : t; }
  function img(src, alt, fb) { return src ? '<img src="' + esc(src) + '" alt="' + esc(alt || '') + '"' + (fb ? ' data-fallback="' + esc(fb) + '"' : '') + '>' : ''; }
  var THEME = { lgm: 'green', youtube: 'red', shortfilm: 'green', galian: 'green', montage: 'blue', journalisme: 'blue' };
  var DOT = { youtube: '#B23C3E', shortfilm: '#367F6B', galian: '#367F6B', montage: '#3C5E9C', journalisme: '#3C5E9C' };
  var CAT_LABEL = { youtube: 'YouTube', shortfilm: 'Shortfilm', galian: 'Galian', montage: 'Montage', journalisme: 'Journalisme', graphisme: 'Graphisme', autres: 'Autres' };

  /* image manquante : miniature YouTube réduite, sinon aplat aquarelle */
  window.addEventListener('error', function (e) {
    var el = e.target;
    if (!el || el.tagName !== 'IMG') return;
    if (el.src.indexOf('maxresdefault') > -1) { el.src = el.src.replace('maxresdefault', 'hqdefault'); return; }
    var fb = el.dataset.fallback;
    if (fb && el.src.indexOf(fb) === -1) { el.src = fb; return; }
    var box = el.parentElement; el.remove();
    if (box) box.classList.add('img-missing');
  }, true);
  var st = document.createElement('style');
  st.textContent = '.img-missing{background:radial-gradient(circle at 30% 30%,#E9B9BF,transparent 60%),radial-gradient(circle at 75% 70%,#94B1D8,transparent 60%),#EFE9E2!important;min-height:120px}';
  document.head.appendChild(st);

  /* ---------- menu ---------- */
  var burger = $('.nav-burger');
  if (burger) burger.addEventListener('click', function () { document.body.classList.toggle('nav-open'); });
  $$('.drawer a').forEach(function (a) { a.addEventListener('click', function () { document.body.classList.remove('nav-open'); }); });

  /* ---------- curseur ---------- */
  var cursor = $('.cursor'), mx = -100, my = -100, cx = -100, cy = -100;
  if (cursor && window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; });
    document.addEventListener('mouseover', function (e) {
      var t = e.target.closest('[data-cursor]');
      cursor.classList.toggle('big', !!t);
      if (t) cursor.firstElementChild.textContent = t.dataset.cursor;
    });
  }

  /* ---------- aperçu au survol ---------- */
  var preview = document.createElement('div');
  preview.className = 'hover-preview'; preview.innerHTML = '<img alt="">';
  document.body.appendChild(preview);
  var px = 0, py = 0;
  function bindPreview(root) {
    $$('[data-preview]', root).forEach(function (row) {
      row.addEventListener('mouseenter', function () { if (!row.dataset.preview) return; preview.firstChild.src = row.dataset.preview; preview.classList.add('on'); });
      row.addEventListener('mouseleave', function () { preview.classList.remove('on'); });
    });
  }

  /* ---------- révélations ---------- */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0.1 });
  function observe(root) { $$('.rv', root).forEach(function (el) { io.observe(el); }); }

  /* ---------- compteurs ---------- */
  function counters() {
    $$('[data-count]').forEach(function (el) {
      var o = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) return;
        o.disconnect();
        var end = +el.dataset.count, t0 = performance.now();
        (function tick(t) { var k = Math.min(1, (t - t0) / 2200); k = 1 - Math.pow(1 - k, 4); el.textContent = Math.round(end * k).toLocaleString(document.documentElement.lang === "en" ? "en-GB" : "fr-FR"); if (k < 1) requestAnimationFrame(tick); })(t0);
      }, { threshold: .4 });
      o.observe(el);
    });
  }

  /* =========================================================
     COMPOSANTS
     ========================================================= */
  var I = window.I18N || { T: function (s) { return s; }, P: function (k) { return D[k]; }, lang: 'fr' };
  var T = I.T;
  function G(key) { return I.P(key); }
  /* un seul axe de classement : œuvres personnelles / projets clients */
  function group(cat) { return cat === 'youtube' || cat === 'shortfilm' ? 'perso' : 'pro'; }
  function kindLabel(p) {
    if (p.photos) return T('Galerie') + ' · ' + p.photos.length;
    if (p.links) return T(ytId(p.links[0].url) ? 'Épisodes' : 'Publications') + ' · ' + p.links.length;
    return '';
  }
  function easel(key, size, i) {
    var p = G(key); if (!p) return '';
    var h = [5, 12, 7, 15, 4, 10, 13, 6, 9, 14, 5, 11][i % 12];
    var fb = p.videoId ? ytThumb(p.videoId) : '';
    var k = kindLabel(p);
    return '<article class="easel ' + size + '" data-open="' + key + '" data-cursor="' + T(p.videoId ? 'Lire' : 'Voir') + '" style="--h:' + h + 'vh">' +
      '<div class="sign"><div class="sign-media">' + img(cover(p), p.title, fb) +
        (p.views ? '<span class="badge">▶ ' + esc(p.views) + ' ' + T('vues') + '</span>' : '') +
        (k ? '<span class="kind">' + esc(k) + '</span>' : '') +
        (p.videoId && size !== 'portrait' ? '<span class="play"></span>' : '') + '</div>' +
        '<div class="sign-cap"><h3 class="sign-title">' + esc(p.title) + '</h3>' +
        '<p class="sign-sub">' + esc([kind(p), year(p)].filter(Boolean).join(' · ')) + '</p></div></div>' +
      '<div class="post"><i></i><i></i></div><div class="base"></div></article>';
  }
  function signpost(title, sub) {
    return '<div class="signpost"><div class="plank">' + esc(title) + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div><div class="pole"></div></div>';
  }
  function client(p) { var m = p.meta || {}; return m.CLIENT || m.SUJET || m.SUBJECT || m.ENTREPRISE || m.COMPANY || m['MÉDIA'] || m.MEDIA || m.ARTISTE || m.ARTIST || 'Awenzer'; }
  function row(key, i) {
    var p = G(key); if (!p) return '';
    var g = group(p.cat);
    return '<li class="index-row" data-open="' + key + '" data-group="' + g + '" data-preview="' + esc(cover(p)) + '">' +
      '<span class="num">' + pad(i + 1) + '</span>' +
      '<span class="r-title"><span class="dot dot-' + g + '"></span>' + esc(p.title) + '</span>' +
      '<span class="r-hide muted">' + esc(kind(p)) + '</span>' +
      '<span class="r-hide muted">' + esc(client(p)) + '</span>' +
      '<span class="r-hide eyebrow">' + esc(year(p)) + '</span>' +
      '<span class="r-arrow">→</span></li>';
  }
  function card(key) {
    var p = G(key); if (!p) return '';
    return '<article class="card rv" data-open="' + key + '" data-group="' + group(p.cat) + '" data-cursor="' + T(p.videoId ? 'Lire' : 'Voir') + '">' +
      '<div class="card-media">' + img(cover(p), p.title, p.videoId ? ytThumb(p.videoId) : '') + (kindLabel(p) ? '<span class="kind">' + esc(kindLabel(p)) + '</span>' : '') + (p.videoId ? '<span class="play"></span>' : '') + '</div>' +
      '<div class="card-meta"><h3 class="card-title">' + esc(p.title) + '</h3><span class="eyebrow">' + esc(year(p)) + '</span></div>' +
      '<p class="muted">' + esc(kind(p)) + '</p></article>';
  }

  /* =========================================================
     ACCUEIL — une sélection resserrée (le reste est dans l'archive)
     ========================================================= */
  var PERSO = ['docGreenzer', 'docVald', 'docGreenzer2', 'docSkyrim', 'docCAS', 'editGreenMontana'];
  var PRO_LGM = ['lgmEcoperf'];
  var PRO_GALIAN = ['galianOctobreRose', 'galianSpecialiste', 'galianCinema'];
  var PRO_FREE = ['krt', 'pullboy'];
  function buildHome() {
    var f = $('#films'); if (f) f.innerHTML = PERSO.map(function (k, i) { return easel(k, 'portrait', i); }).join('');
    var c = $('#clients');
    if (c) c.innerHTML =
      signpost('LGM Studio', T('En poste')) + PRO_LGM.map(function (k, i) { return easel(k, 'portrait', i + 1); }).join('') +
      signpost('Galian', T('Alternance · Paris')) + PRO_GALIAN.map(function (k, i) { return easel(k, 'land', i + 2); }).join('') +
      signpost('Freelance', T('Freelance & stage')) + PRO_FREE.map(function (k, i) { return easel(k, 'land', i + 6); }).join('');

    var hs = $('#hard-skills');
    if (hs) {
      var skills = [['Création de contenu', 96], ['Réalisation vidéo', 95], ['Montage vidéo', 92], ['Écriture de script', 88], ['Direction artistique', 88], ['Stratégie contenu digital', 78], ['Motion design', 60], ['Modélisation 3D', 60], ['Colorimétrie', 60], ['Sound design', null]];
      hs.insertAdjacentHTML('beforeend', skills.map(function (k) {
        return '<div class="skill"><div class="skill-top"><span class="skill-name">' + T(k[0]) + '</span><span class="num">' + (k[1] ? k[1] + '%' : '—') + '</span></div>' + (k[1] ? '<div class="skill-bar"><i style="--v:' + k[1] + '%"></i></div>' : '') + '</div>';
      }).join(''));
    }
    var css = document.createElement('style');
    css.textContent = '.easel .sign{width:min-content}';
    document.head.appendChild(css);
    counters();
    if (W.home) W.home();
  }

  /* =========================================================
     ARCHIVE — tout, classé en deux familles
     ========================================================= */
  var ARCHIVE_ORDER = Object.keys(D).filter(function (k) { var p = D[k]; return p.title && ['apropos', 'graphisme', 'autres'].indexOf(p.cat) === -1 && k !== 'galianSocial'; });
  (function () { var i = ARCHIVE_ORDER.indexOf('lgmEcoperf'); if (i < 0) return; ARCHIVE_ORDER.splice(i, 1); var at = ARCHIVE_ORDER.indexOf('galianOctobreRose'); ARCHIVE_ORDER.splice(at < 0 ? ARCHIVE_ORDER.length : at, 0, 'lgmEcoperf'); })();
  function buildArchive() {
    if (W.band) W.band($('#band'), 'red', 7);
    var list = $('#archive-list'), grid = $('#archive-grid'), filters = $('#filters');
    if (!list) return;
    var groups = [['perso', 'Œuvres personnelles'], ['pro', 'Projets clients']];
    var counts = { perso: 0, pro: 0 }; ARCHIVE_ORDER.forEach(function (k) { counts[group(D[k].cat)]++; });
    filters.innerHTML = '<button class="filter active" data-f="all">' + T('Tout') + '<sup>' + ARCHIVE_ORDER.length + '</sup></button>' +
      groups.map(function (g) { return '<button class="filter" data-f="' + g[0] + '"><span class="dot dot-' + g[0] + '"></span>' + T(g[1]) + '<sup>' + counts[g[0]] + '</sup></button>'; }).join('');
    list.innerHTML = ARCHIVE_ORDER.map(row).join('');
    grid.innerHTML = ARCHIVE_ORDER.map(card).join('');
    bindPreview(list);
    function apply(f) {
      $$('.filter', filters).forEach(function (b) { b.classList.toggle('active', b.dataset.f === f); });
      var n = 0;
      $$('[data-group]', list).concat($$('[data-group]', grid)).forEach(function (el) { el.classList.toggle('is-hidden', !(f === 'all' || el.dataset.group === f)); });
      $$('.index-row:not(.is-hidden) .num', list).forEach(function (s) { s.textContent = pad(++n); });
      $$('.card', grid).forEach(function (c) { c.classList.add('in'); });
    }
    filters.addEventListener('click', function (e) { var b = e.target.closest('.filter'); if (b) { apply(b.dataset.f); try { history.replaceState(null, '', '#' + b.dataset.f); } catch (_) {} } });
    $$('.view-toggle button').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.view-toggle button').forEach(function (x) { x.classList.toggle('active', x === b); });
        list.classList.toggle('is-hidden', b.dataset.view !== 'list');
        grid.classList.toggle('is-hidden', b.dataset.view !== 'grid');
        if (b.dataset.view === 'grid') $$('.card', grid).forEach(function (c) { c.classList.add('in'); });
        try { localStorage.setItem('archiveView', b.dataset.view); } catch (_) {}
      });
    });
    var v = 'list'; try { v = localStorage.getItem('archiveView') || 'list'; } catch (_) {}
    var vb = $('.view-toggle [data-view="' + v + '"]'); if (vb) vb.click();
    var h = location.hash.slice(1); if (h === 'perso' || h === 'pro') apply(h);
  }

  /* =========================================================
     PROJET — le monde s'ouvre : une stèle sort du sol,
     un gardien de la zone présente le projet
     ========================================================= */
  var GUIDE = { lgm: 'cerf', youtube: 'gardien', shortfilm: 'cerf', galian: 'cerf', montage: 'raie', journalisme: 'raie' };
  var SAY = I.lang === "en" ? {
    gardien: function (t, s) { return "Halt, traveller. Beneath this sand sleeps \u201c" + t + "\u201d. " + s; },
    cerf: function (t, s) { return "Come closer, gently\u2026 Here is \u201c" + t + "\u201d. " + s; },
    raie: function (t, s) { return "From the depths rises \u201c" + t + "\u201d. " + s; },
    lanterne: function (t, s) { return "Look: \u201c" + t + "\u201d. " + s; }
  } : {
    gardien: function (t, s) { return "Halte, voyageur. Sous ce sable dort \u00ab " + t + " \u00bb. " + s; },
    cerf: function (t, s) { return "Approche doucement\u2026 Voici \u00ab " + t + " \u00bb. " + s; },
    raie: function (t, s) { return "Des profondeurs remonte \u00ab " + t + " \u00bb. " + s; },
    lanterne: function (t, s) { return "Regarde : \u00ab " + t + " \u00bb. " + s; }
  };
  var dossier = document.createElement('div');
  dossier.className = 'stage';
  dossier.innerHTML =
    '<div class="stage-bg" id="stage-bg"></div><div class="stage-veil" data-close></div><div class="stage-glow"></div>' +
    '<div class="guide"><div class="bubble" id="bubble"><span class="bubble-name" id="bubble-name"></span><p class="bubble-text" id="bubble-text"></p></div><div class="guide-body" id="guide-body"></div></div>' +
    '<article class="stele" role="dialog" aria-modal="true" aria-label="Projet">' +
      '<div class="stele-bar"><button class="stele-close" data-close>' + T('← Reprendre la route') + '</button><span class="eyebrow" id="dossier-pos"></span>' +
      '<div class="dossier-nav"><button data-step="-1" aria-label="' + T('Projet précédent') + '">←</button><button data-step="1" aria-label="' + T('Projet suivant') + '">→</button></div></div>' +
      '<div class="stele-scroll" id="dossier-content"></div></article>';
  document.body.appendChild(dossier);
  var content = $('#dossier-content', dossier);
  var sequence = [], currentKey = null, lastFocus = null, dImgs = [], typeT = null, guideKind = null;

  function player(id, poster) { return '<div class="player" data-yt="' + id + '" data-cursor="' + T('Lire') + '">' + img(poster || ytThumb(id), '', ytThumb(id)) + '<span class="play"></span></div>'; }
  function playIn(el, id) {
    el.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&modestbranding=1" title="Lecteur vidéo" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
    el.removeAttribute('data-cursor'); if (cursor) cursor.classList.remove('big');
  }
  function say(kind, p) {
    var snip = plain(p.desc, 400).split(/(?<=[.!?])\s/)[0] || '';
    if (snip.length > 190) snip = snip.slice(0, 186) + '…';
    var txt = (SAY[kind] || SAY.lanterne)(p.title, snip), el = $('#bubble-text', dossier), i = 0;
    $('#bubble-name', dossier).textContent = T((W.ENTITY_NAMES && W.ENTITY_NAMES[kind]) || "") || '';
    el.textContent = ''; el._full = txt;
    clearInterval(typeT);
    setTimeout(function () {
      typeT = setInterval(function () { i += 2; el.textContent = txt.slice(0, i); if (i >= txt.length) clearInterval(typeT); }, 22);
    }, dossier.classList.contains('shown') ? 250 : 1300);
  }

  function renderDossier(key) {
    var p = G(key); if (!p) return;
    var yLinks = (p.links || []).filter(function (l) { return ytId(l.url); });
    var oLinks = (p.links || []).filter(function (l) { return !ytId(l.url); });
    var ext = p.link || (yLinks[0] && yLinks[0].url);
    var h = '<header class="stele-head"><span class="eyebrow">' + esc(p.tag || "") + '</span><h2>' + esc(p.title) + '</h2>' +
      (ext ? '<a class="pill" href="' + esc(ext) + '" target="_blank" rel="noopener">' + T(ytId(ext) ? 'Voir sur YouTube ↗' : 'Voir la vidéo ↗') + '</a>' : '') + '</header>';

    var lc = cover(p);
    if (p.videoId) h += player(p.videoId, lc && lc.indexOf('http') !== 0 ? lc : null);
    else if (yLinks.length) h += '<div id="ep-player">' + player(ytId(yLinks[0].url), p.cover) + '</div>';
    else if (p.vertical && p.link) h += '<a class="cover-still vertical" href="' + esc(p.link) + '" target="_blank" rel="noopener" data-cursor="' + T('Lire') + '">' + img(lc, p.title) + '<span class="play"></span></a>';
    else if (cover(p) && !p.photos) h += '<div class="cover-still">' + img(cover(p), p.title) + '</div>';

    var facts = '';
    if (p.meta) Object.keys(p.meta).forEach(function (k) { facts += '<dt>' + esc(k.toLowerCase()) + '</dt><dd>' + esc(p.meta[k]) + '</dd>'; });
    if (p.views) facts += '<dt>' + T('vues') + '</dt><dd>' + esc(p.views) + '</dd>';
    h += '<div class="dossier-body"><aside class="dossier-side"><dl class="facts">' + facts + '</dl>' +
      (p.skills ? '<div class="side-block"><span class="eyebrow">' + T('Compétences mobilisées') + '</span><div class="chips">' + p.skills.map(function (s) { return '<span class="chip">' + esc(s) + '</span>'; }).join('') + '</div></div>' : '') +
      (p.tools ? '<div class="side-block"><span class="eyebrow">' + T('Outils') + '</span><div class="chips">' + p.tools.map(function (s) { return '<span class="chip">' + esc(s) + '</span>'; }).join('') + '</div></div>' : '') +
      '</aside><div class="dossier-text">' + (p.desc || '') + '</div></div>';

    if (p.imgs && p.imgs.length > 1) h += '<div class="stills">' + p.imgs.map(function (s, i) { return '<figure data-lb="' + i + '">' + img(s, p.title) + '</figure>'; }).join('') + '</div>';
    if (p.photos) h += '<div class="episodes"><span class="eyebrow">' + T('Galerie') + ' — ' + p.photos.length + ' ' + T('images') + '</span><div class="masonry">' + p.photos.map(function (s, i) { return '<figure data-lb="' + i + '">' + img(s, p.title) + '</figure>'; }).join('') + '</div></div>';
    if (yLinks.length > 1) h += '<div class="episodes"><span class="eyebrow">' + yLinks.length + ' ' + T('vidéos') + '</span><div class="episodes-grid">' + yLinks.map(function (l, i) { var id = ytId(l.url); return '<div class="ep' + (i === 0 ? ' current' : '') + '" data-ep="' + id + '"><div class="ep-media">' + img(ytThumb(id, 'mqdefault'), l.label) + '<span class="play"></span></div><p>' + esc(l.label) + '</p></div>'; }).join('') + '</div></div>';
    if (oLinks.length) h += '<div class="episodes"><span class="eyebrow">' + oLinks.length + ' ' + T('publications · Instagram') + '</span><ul class="links-list">' + oLinks.map(function (l, i) { return '<li><a href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label) + '<span>' + pad(i + 1) + ' ↗</span></a></li>'; }).join('') + '</ul></div>';

    var i = sequence.indexOf(key), nk = sequence[(i + 1) % sequence.length];
    if (nk && nk !== key) h += '<a class="dossier-next" data-goto="' + nk + '"><span class="eyebrow">' + T('Projet suivant') + '</span><p>' + esc(G(nk).title) + ' →</p></a>';

    content.innerHTML = h;
    content.scrollTop = 0;
    dossier.dataset.cat = p.cat;
    $('#dossier-pos', dossier).textContent = sequence.length > 1 ? pad(i + 1) + ' / ' + pad(sequence.length) : '';
    currentKey = key;
    dImgs = p.photos || p.imgs || [];

    var kind = GUIDE[p.cat] || 'lanterne';
    if (kind !== guideKind) {
      guideKind = kind;
      var gb = $('#guide-body', dossier);
      gb.classList.remove('in'); void gb.offsetWidth;
      gb.innerHTML = W.entity ? W.entity(kind) : '';
      gb.dataset.kind = kind;
      gb.classList.add('in');
    }
    say(kind, p);
    if (page !== 'home' && W.band) {
      var th = THEME[p.cat] || 'white', bg = $('#stage-bg', dossier);
      W.band(bg, th, (key.length * 7) % 50 + 1);
      var skx = document.documentElement.classList.contains("dark") && W.NIGHT ? W.NIGHT[th] : W.PAL[th].sky; bg.style.background = "linear-gradient(180deg," + skx[0] + " 20%," + skx[1] + ")";
    }
    setTimeout(function () {
      $$('.masonry', content).forEach(function (m) { if (!m.querySelector('img')) m.outerHTML = '<p class="empty-note">' + T('Les visuels arrivent bientôt.') + '</p>'; });
    }, 1500);
  }

  function openDossier(key, seq) {
    if (!D[key]) return;
    if (seq && seq.length) sequence = seq;
    else if (sequence.indexOf(key) === -1) sequence = ARCHIVE_ORDER.indexOf(key) > -1 ? ARCHIVE_ORDER : [key];
    var already = dossier.classList.contains('open');
    if (!already) { lastFocus = document.activeElement; guideKind = null; }
    if (already) { content.classList.remove('swap'); void content.offsetWidth; content.classList.add('swap'); }
    renderDossier(key);
    dossier.classList.add('open');
    document.documentElement.classList.add('focus');
    document.body.classList.add('locked');
    preview.classList.remove('on');
    if (!already) setTimeout(function () { if (dossier.classList.contains('open')) dossier.classList.add('shown'); }, 1200);
    if (location.hash !== '#p/' + key) { try { history.pushState({ p: key }, '', '#p/' + key); } catch (_) {} }
    setTimeout(function () { var c = $('.stele-close', dossier); if (c) c.focus({ preventScroll: true }); }, 60);
  }
  function closeDossier(fromHistory) {
    if (!dossier.classList.contains('open')) return;
    dossier.classList.remove('open', 'shown');
    document.documentElement.classList.remove('focus');
    document.body.classList.remove('locked');
    clearInterval(typeT);
    setTimeout(function () { if (!dossier.classList.contains('open')) content.innerHTML = ''; }, 900);
    if (!fromHistory && /^#p\//.test(location.hash)) { try { history.pushState(null, '', location.pathname + location.search); } catch (_) {} }
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  function step(d) { var i = sequence.indexOf(currentKey); if (i < 0) return; openDossier(sequence[(i + d + sequence.length) % sequence.length]); }

  dossier.addEventListener('click', function (e) {
    if (e.target.closest('[data-close]')) return closeDossier();
    if (e.target.closest('#bubble')) { var bt = $('#bubble-text', dossier); clearInterval(typeT); bt.textContent = bt._full || bt.textContent; return; }
    var s = e.target.closest('[data-step]'); if (s) return step(+s.dataset.step);
    var g = e.target.closest('[data-goto]'); if (g) return openDossier(g.dataset.goto);
    var pl = e.target.closest('.player[data-yt]'); if (pl && !pl.querySelector('iframe')) return playIn(pl, pl.dataset.yt);
    var ep = e.target.closest('[data-ep]');
    if (ep) {
      var box = $('#ep-player .player', dossier);
      if (box) { box.dataset.yt = ep.dataset.ep; playIn(box, ep.dataset.ep); box.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      $$('.ep', dossier).forEach(function (x) { x.classList.toggle('current', x === ep); });
      return;
    }
    var f = e.target.closest('[data-lb]'); if (f) openLightbox(dImgs, +f.dataset.lb);
  });

  document.addEventListener('click', function (e) {
    var o = e.target.closest('[data-open]');
    if (!o || dossier.contains(o)) return;
    e.preventDefault();
    var seq;
    if (page === 'home') seq = $$('[data-open]', o.closest('.zone')).map(function (x) { return x.dataset.open; });
    else seq = $$('[data-open]', o.parentElement).filter(function (x) { return !x.classList.contains('is-hidden'); }).map(function (x) { return x.dataset.open; });
    openDossier(o.dataset.open, seq.filter(function (k, i, a) { return a.indexOf(k) === i; }));
  });

  function fromHash() { var m = location.hash.match(/^#p\/(\w+)/); if (m && D[m[1]]) openDossier(m[1]); else closeDossier(true); }
  window.addEventListener('popstate', fromHash);
  (function () { var q = new URLSearchParams(location.search), k = q.get('key') || q.get('p'); if (k && D[k]) { try { history.replaceState(null, '', location.pathname + '#p/' + k); } catch (_) {} } })();

  /* ---------- lightbox ---------- */
  var lb = document.createElement('div');
  lb.className = 'lightbox';
  lb.innerHTML = '<button class="lb-close link-line">Fermer ✕</button><button class="lb-btn lb-prev" aria-label="Précédente">←</button><img alt=""><button class="lb-btn lb-next" aria-label="Suivante">→</button><span class="lb-count eyebrow"></span>';
  document.body.appendChild(lb);
  var lbList = [], lbI = 0;
  function lbShow() { $('img', lb).src = lbList[lbI]; $('.lb-count', lb).textContent = pad(lbI + 1) + ' / ' + pad(lbList.length); }
  function openLightbox(list, i) { lbList = list; lbI = i || 0; lbShow(); lb.classList.add('open'); }
  lb.addEventListener('click', function (e) {
    if (e.target.closest('.lb-prev')) { lbI = (lbI - 1 + lbList.length) % lbList.length; return lbShow(); }
    if (e.target.closest('.lb-next')) { lbI = (lbI + 1) % lbList.length; return lbShow(); }
    if (e.target.tagName !== 'IMG') lb.classList.remove('open');
  });

  /* ---------- CV ---------- */
  var cv = $('#modal-cv');
  function openCV() { if (!cv) return; var f = $('iframe', cv); if (!f.src) f.src = f.dataset.src; cv.classList.add('open'); document.body.classList.add('locked'); }
  function closeCV() { if (!cv) return; cv.classList.remove('open'); if (!dossier.classList.contains('open')) document.body.classList.remove('locked'); }
  $$('[data-open-cv]').forEach(function (b) { b.addEventListener('click', openCV); });
  $$('[data-close-cv]').forEach(function (b) { b.addEventListener('click', closeCV); });
  if (cv) cv.addEventListener('click', function (e) { if (e.target === cv) closeCV(); });

  document.addEventListener('keydown', function (e) {
    if (lb.classList.contains('open')) {
      if (e.key === 'Escape') lb.classList.remove('open');
      if (e.key === 'ArrowRight') { lbI = (lbI + 1) % lbList.length; lbShow(); }
      if (e.key === 'ArrowLeft') { lbI = (lbI - 1 + lbList.length) % lbList.length; lbShow(); }
      return;
    }
    if (cv && cv.classList.contains('open') && e.key === 'Escape') return closeCV();
    if (dossier.classList.contains('open')) {
      if (e.key === 'Escape') closeDossier();
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    }
    if (e.key === 'Escape') document.body.classList.remove('nav-open');
  });

  /* =========================================================
     CONTACT
     ========================================================= */
  function buildContact() {
    if (W.band) W.band($('#band'), 'dawn', 9);
    var form = $('#contact-form'); if (!form) return;
    var out = $('#form-out'), btn = $('#submit-btn');
    function show(t) { out.textContent = t; out.classList.add('show'); }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('#f-name').value.trim(), email = $('#f-email').value.trim(), msg = $('#f-message').value.trim();
      $('#f-replyto').value = email;
      if (!name || !email || !msg) return show(T('Merci de remplir votre nom, votre email et votre message.'));
      var action = form.getAttribute('action');
      if (!action || action === 'YOUR_FORMSPREE_ENDPOINT') return show(I.lang === "en" ? "Demo mode \u2014 this form is not connected to Formspree yet.\nMeanwhile, write directly to awen.escoulan@gmail.com.\nThank you " + name + "!" : "Formulaire en mode d\u00e9mo \u2014 il n\u2019est pas encore reli\u00e9 \u00e0 Formspree.\nEn attendant, \u00e9crivez directement \u00e0 awen.escoulan@gmail.com.\nMerci " + name + " !");
      btn.disabled = true; btn.textContent = T('Envoi en cours…');
      fetch(action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (r) {
          if (r.ok) { show(I.lang === "en" ? "Message received, thank you " + name + ".\nReply within 48h." : "Message bien re\u00e7u, merci " + name + ".\nR\u00e9ponse sous 48h."); form.reset(); btn.textContent = T('Message envoyé ✓'); }
          else return r.json().then(function (j) { throw new Error(j.error || 'Échec de l\'envoi'); });
        })
        .catch(function (err) { show('Erreur : ' + (err.message || 'vérifiez votre connexion') + '. Réessayez ou écrivez à awen.escoulan@gmail.com.'); btn.disabled = false; btn.textContent = T('Envoyer le message →'); });
    });
  }

  /* ---------- boucle curseur / aperçu ---------- */
  (function loop() {
    if (cursor) { cx += (mx - cx) * .2; cy += (my - cy) * .2; cursor.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)'; }
    px += (mx - px) * .14; py += (my - py) * .14;
    preview.style.transform = 'translate3d(' + (px + 24) + 'px,' + (py - 110) + 'px,0)';
    requestAnimationFrame(loop);
  })();

  var rz; window.addEventListener('resize', function () {
    clearTimeout(rz); rz = setTimeout(function () { if (page !== 'home' && W.band && $('#band')) W.band($('#band'), page === 'contact' ? 'dawn' : 'red', page === 'contact' ? 9 : 7); }, 200);
  });

  if (page === 'home') buildHome();
  if (page === 'archive') buildArchive();
  if (page === 'contact') buildContact();
  observe(document);
  fromHash();
})();
