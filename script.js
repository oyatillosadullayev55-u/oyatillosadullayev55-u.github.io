/* Oyatillo Sa'dullayev — portfolio interactions (vanilla JS, no deps) */
(function () {
  'use strict';

  var GH_USER = 'oyatillosadullayev55-u';
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function store(key, val) {
    try {
      if (val === undefined) return localStorage.getItem(key);
      localStorage.setItem(key, val);
    } catch (e) { return null; }
  }

  /* ---------- year ---------- */
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- theme ---------- */
  var root = document.documentElement;
  var themeBtn = $('#themeBtn');
  function setTheme(t) {
    root.setAttribute('data-theme', t);
    store('theme', t);
  }
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      setTheme(root.getAttribute('data-theme') === 'light' ? 'dark' : 'light');
    });
  }

  /* ---------- header + progress + active nav ---------- */
  var header = $('#siteHeader');
  var progress = $('#scrollProgress');
  var navLinks = $$('.nav a[href^="#"]');
  var sections = navLinks.map(function (a) { return $(a.getAttribute('href')); }).filter(Boolean);
  var ticking = false;

  function onScroll() {
    ticking = false;
    var y = window.scrollY;
    if (header && !header.hasAttribute('data-static')) header.classList.toggle('is-scrolled', y > 8);
    if (progress) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (max > 0 ? Math.min(1, y / max) * 100 : 0).toFixed(2) + '%';
    }
    var current = null;
    sections.forEach(function (s) { if (s.getBoundingClientRect().top < window.innerHeight * 0.35) current = s; });
    navLinks.forEach(function (a) { a.classList.toggle('is-active', current && a.getAttribute('href') === '#' + current.id); });
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- mobile menu ---------- */
  var menuBtn = $('#menuBtn');
  var nav = $('#nav');
  function closeMenu() {
    if (!menuBtn || !nav) return;
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Menyuni ochish');
    nav.classList.remove('is-open');
  }
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!open));
      menuBtn.setAttribute('aria-label', open ? 'Menyuni ochish' : 'Menyuni yopish');
      nav.classList.toggle('is-open', !open);
    });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
    window.addEventListener('resize', function () { if (window.innerWidth > 820) closeMenu(); });
  }

  /* ---------- reveal on scroll ---------- */
  var revealItems = $$('.reveal');
  var io = null;
  if ('IntersectionObserver' in window && !reduced) {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); io.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    revealItems.forEach(function (el, i) {
      el.style.transitionDelay = (i % 3) * 70 + 'ms';
      io.observe(el);
    });
    window.setTimeout(function () { revealItems.forEach(function (el) { el.classList.add('is-visible'); }); }, 4000);
  } else {
    revealItems.forEach(function (el) { el.classList.add('is-visible'); });
  }
  function reveal(el) {
    if (io) io.observe(el); else el.classList.add('is-visible');
  }

  /* ---------- portrait tilt ---------- */
  var portrait = $('#portrait');
  if (portrait && !reduced && window.matchMedia('(hover: hover)').matches) {
    portrait.addEventListener('pointermove', function (e) {
      var r = portrait.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      portrait.style.transform = 'perspective(900px) rotateY(' + (x * 8).toFixed(2) + 'deg) rotateX(' + (-y * 8).toFixed(2) + 'deg)';
    });
    portrait.addEventListener('pointerleave', function () { portrait.style.transform = ''; });
  }

  /* ---------- project filters ---------- */
  var filters = $$('.filter');
  var cards = $$('.work-card');
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      filters.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      cards.forEach(function (card) {
        var cats = (card.getAttribute('data-cat') || '').split(' ');
        card.classList.toggle('is-hidden', f !== 'all' && cats.indexOf(f) === -1);
      });
    });
  });

  /* ---------- code tabs ---------- */
  var tabs = $$('.tab');
  tabs.forEach(function (tab, idx) {
    tab.addEventListener('click', function () { selectTab(tab); });
    tab.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var next = tabs[(idx + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      selectTab(next); next.focus();
    });
  });
  function selectTab(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      var pane = document.getElementById(t.getAttribute('aria-controls'));
      if (pane) pane.hidden = !on;
    });
  }

  /* ---------- toast + copy email ---------- */
  var toastEl = $('#toast');
  var toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-visible'); }, 2200);
  }
  var copyBtn = $('#copyEmail');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var email = copyBtn.getAttribute('data-email');
      var done = function () { toast('Email nusxalandi ✓'); };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(done, function () { window.location.href = 'mailto:' + email; });
      } else {
        window.location.href = 'mailto:' + email;
      }
    });
  }

  /* ---------- GitHub live data ---------- */
  var LANG_COLORS = {
    Dart: '#00b4ab', TypeScript: '#3178c6', JavaScript: '#f1e05a', Python: '#3572a5',
    HTML: '#e34c26', CSS: '#663399', 'C++': '#f34b7d', Kotlin: '#a97bff', Swift: '#f05138'
  };

  function timeAgo(iso) {
    var s = (Date.now() - new Date(iso).getTime()) / 1000;
    if (s < 3600) return Math.max(1, Math.round(s / 60)) + ' daq oldin';
    if (s < 86400) return Math.round(s / 3600) + ' soat oldin';
    if (s < 86400 * 30) return Math.round(s / 86400) + ' kun oldin';
    return Math.round(s / (86400 * 30)) + ' oy oldin';
  }

  function esc(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function countUp(el, to) {
    if (!el) return;
    if (reduced) { el.textContent = to; return; }
    var from = 0, start = null, dur = 1200;
    function stepFn(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(stepFn);
    }
    requestAnimationFrame(stepFn);
  }

  function renderRepos(repos) {
    var grid = $('#activityGrid');
    if (!grid) return;
    var list = repos
      .filter(function (r) { return !r.fork && r.name !== GH_USER && r.name !== GH_USER + '.github.io'; })
      .sort(function (a, b) { return new Date(b.pushed_at) - new Date(a.pushed_at); })
      .slice(0, 6);
    if (!list.length) return;
    grid.innerHTML = list.map(function (r) {
      var color = LANG_COLORS[r.language] || '#8b93a3';
      return '<a class="repo reveal" href="' + esc(r.html_url) + '" target="_blank" rel="noopener">' +
        '<b>' + esc(r.name) + '</b>' +
        '<p>' + esc(r.description || 'Tavsif hali qo\'shilmagan.') + '</p>' +
        '<span class="repo-foot">' +
          (r.language ? '<span class="lang" style="--lc:' + color + '">' + esc(r.language) + '</span>' : '<span></span>') +
          '<span class="ago">' + timeAgo(r.pushed_at) + '</span>' +
        '</span></a>';
    }).join('');
    $$('.repo', grid).forEach(reveal);
  }

  function renderLangs(repos) {
    var bar = $('#langBar');
    if (!bar) return;
    var counts = {};
    repos.forEach(function (r) { if (r.language && !r.fork) counts[r.language] = (counts[r.language] || 0) + 1; });
    var entries = Object.keys(counts).map(function (k) { return [k, counts[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
    var total = entries.reduce(function (s, e) { return s + e[1]; }, 0);
    if (!total) return;
    bar.innerHTML =
      '<div class="lang-track">' + entries.map(function (e) {
        return '<span style="flex-grow:' + e[1] + ';background:' + (LANG_COLORS[e[0]] || '#8b93a3') + '" title="' + esc(e[0]) + '"></span>';
      }).join('') + '</div>' +
      '<ul class="lang-legend">' + entries.map(function (e) {
        return '<li><i style="background:' + (LANG_COLORS[e[0]] || '#8b93a3') + '"></i>' + esc(e[0]) + ' <b>' + Math.round(e[1] / total * 100) + '%</b></li>';
      }).join('') + '</ul>';
    reveal(bar);
  }

  function loadGitHub() {
    if (!window.fetch) return;
    var CACHE_KEY = 'gh-cache-v1';
    var cached = null;
    try { cached = JSON.parse(store(CACHE_KEY) || 'null'); } catch (e) { cached = null; }
    if (cached && Date.now() - cached.t < 30 * 60 * 1000) { apply(cached.repos); return; }

    fetch('https://api.github.com/users/' + GH_USER + '/repos?per_page=100&sort=pushed')
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (repos) {
        if (!Array.isArray(repos)) return;
        var slim = repos.map(function (r) {
          return { name: r.name, html_url: r.html_url, description: r.description, language: r.language, fork: r.fork, pushed_at: r.pushed_at };
        });
        store(CACHE_KEY, JSON.stringify({ t: Date.now(), repos: slim }));
        apply(slim);
      })
      .catch(function () { if (cached) apply(cached.repos); });

    function apply(repos) {
      var own = repos.filter(function (r) { return !r.fork; });
      countUp($('#repoCount'), own.length);
      renderRepos(repos);
      renderLangs(repos);
    }
  }
  if ($('#activityGrid')) {
    if ('IntersectionObserver' in window) {
      var gio = new IntersectionObserver(function (entries) {
        if (entries.some(function (e) { return e.isIntersecting; })) { gio.disconnect(); loadGitHub(); }
      }, { rootMargin: '600px 0px' });
      gio.observe($('#heroMetrics') || $('#activityGrid'));
    } else {
      loadGitHub();
    }
  }

  /* ---------- command palette (Ctrl/⌘ + K) ---------- */
  var palette = $('#palette');
  var pInput = $('#paletteInput');
  var pList = $('#paletteList');
  var paletteBtn = $('#paletteBtn');
  if (palette && pInput && pList) {
    var commands = [
      { label: 'Flagship: AI National Certificate', hint: 'bo\'lim', href: '#work' },
      { label: 'Tanlangan ishlar', hint: 'bo\'lim', href: '#workGrid' },
      { label: 'Muhandislik yondashuvi', hint: 'bo\'lim', href: '#engineering' },
      { label: 'Ish jarayoni', hint: 'bo\'lim', href: '#process' },
      { label: 'Texnologiyalar steki', hint: 'bo\'lim', href: '#stack' },
      { label: 'GitHub faolligi', hint: 'bo\'lim', href: '#activity' },
      { label: 'Xizmatlar va narxlar', hint: 'bo\'lim', href: '#services' },
      { label: 'Aloqa', hint: 'bo\'lim', href: '#contact' },
      { label: 'FoodGO', hint: 'loyiha ↗', href: 'https://github.com/' + GH_USER + '/FoodGO' },
      { label: 'Valyuta Kursi', hint: 'loyiha ↗', href: 'https://github.com/' + GH_USER + '/valyuta-kursi-app' },
      { label: 'Football Legends (Unity)', hint: 'loyiha ↗', href: 'https://github.com/' + GH_USER + '/fodball-apk' },
      { label: 'Valyuta kursi — jonli demo', hint: 'demo ↗', href: 'https://' + GH_USER + '.github.io/valyuta-kursi-web/' },
      { label: 'Snake Neon Ultimate', hint: 'loyiha ↗', href: 'https://github.com/' + GH_USER + '/ilon-o-yini' },
      { label: 'AI Sales Agent', hint: 'loyiha ↗', href: 'https://github.com/' + GH_USER + '/ai-sales-agent' },
      { label: 'Telegram: @Oyatillo_4349', hint: 'aloqa ↗', href: 'https://t.me/Oyatillo_4349' },
      { label: 'GitHub profil', hint: 'havola ↗', href: 'https://github.com/' + GH_USER },
      { label: 'Instagram: @oyatillo_4349', hint: 'havola ↗', href: 'https://instagram.com/oyatillo_4349' },
      { label: 'Mavzuni almashtirish (yorug\' / qorong\'i)', hint: 'amal', action: function () { themeBtn && themeBtn.click(); } },
      { label: 'Email manzilni nusxalash', hint: 'amal', action: function () { copyBtn && copyBtn.click(); } }
    ];
    var filtered = commands;
    var sel = 0;
    var lastFocus = null;

    var render = function () {
      var q = pInput.value.trim().toLowerCase();
      filtered = commands.filter(function (c) { return !q || c.label.toLowerCase().indexOf(q) !== -1 || c.hint.indexOf(q) !== -1; });
      sel = Math.min(sel, Math.max(0, filtered.length - 1));
      pList.innerHTML = filtered.length
        ? filtered.map(function (c, i) {
            return '<li role="option" id="pc-' + i + '" data-i="' + i + '" aria-selected="' + (i === sel) + '">' + esc(c.label) + '<small>' + esc(c.hint) + '</small></li>';
          }).join('')
        : '<li class="palette-empty">Hech narsa topilmadi</li>';
      pInput.setAttribute('aria-activedescendant', filtered.length ? 'pc-' + sel : '');
      var active = pList.querySelector('[aria-selected="true"]');
      if (active) active.scrollIntoView({ block: 'nearest' });
    };
    var open = function () {
      lastFocus = document.activeElement;
      palette.hidden = false;
      pInput.value = ''; sel = 0; render();
      setTimeout(function () { pInput.focus(); }, 10);
      document.body.style.overflow = 'hidden';
    };
    var close = function () {
      palette.hidden = true;
      document.body.style.overflow = '';
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    };
    var run = function (c) {
      if (!c) return;
      close();
      if (c.action) { c.action(); return; }
      if (c.href.charAt(0) === '#') {
        var t = $(c.href);
        if (t) t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
        history.replaceState(null, '', c.href);
      } else {
        window.open(c.href, '_blank', 'noopener');
      }
    };

    if (paletteBtn) paletteBtn.addEventListener('click', open);
    pInput.addEventListener('input', function () { sel = 0; render(); });
    pInput.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % Math.max(1, filtered.length); render(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + filtered.length) % Math.max(1, filtered.length); render(); }
      else if (e.key === 'Enter') { e.preventDefault(); run(filtered[sel]); }
      else if (e.key === 'Tab') { e.preventDefault(); }
    });
    pList.addEventListener('click', function (e) {
      var li = e.target.closest('li[data-i]');
      if (li) run(filtered[+li.getAttribute('data-i')]);
    });
    pList.addEventListener('mousemove', function (e) {
      var li = e.target.closest('li[data-i]');
      if (li && +li.getAttribute('data-i') !== sel) { sel = +li.getAttribute('data-i'); render(); }
    });
    palette.addEventListener('click', function (e) { if (e.target.hasAttribute('data-close')) close(); });
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (palette.hidden) open(); else close();
      } else if (e.key === 'Escape') {
        if (!palette.hidden) close(); else closeMenu();
      }
    });
  } else {
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  }
})();
