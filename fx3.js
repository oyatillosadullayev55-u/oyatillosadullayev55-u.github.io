/* FX layer 3 — scroll choreography with GSAP + ScrollTrigger and Lenis smooth scroll.
   If the CDN libraries fail to load, the page falls back to native behaviour. */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var mm = function (q) { return window.matchMedia && window.matchMedia(q).matches; };
  var root = document.documentElement;
  var reduced = mm('(prefers-reduced-motion: reduce)');
  var gsap = window.gsap, ST = window.ScrollTrigger;

  /* ---------- live clock (works without GSAP) ---------- */
  var clock = $('#localTime');
  if (clock) {
    var fmt;
    try { fmt = new Intl.DateTimeFormat('uz-UZ', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: 'Asia/Tashkent' }); } catch (e) { fmt = null; }
    var tick = function () { if (fmt) clock.textContent = fmt.format(new Date()); };
    tick(); setInterval(tick, 1000);
  }

  /* ---------- theme switch with circular reveal ---------- */
  var themeBtn = $('#themeBtn');
  if (themeBtn && document.startViewTransition && !reduced) {
    document.addEventListener('click', function (e) {
      if (!e.target.closest || e.target.closest('#themeBtn') !== themeBtn) return;
      e.stopImmediatePropagation(); e.preventDefault();
      var r = themeBtn.getBoundingClientRect();
      var x = r.left + r.width / 2, y = r.top + r.height / 2;
      var end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      var t = document.startViewTransition(function () {
        root.setAttribute('data-theme', next);
        try { localStorage.setItem('theme', next); } catch (err) {}
      });
      t.ready.then(function () {
        root.animate(
          { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + end + 'px at ' + x + 'px ' + y + 'px)'] },
          { duration: 700, easing: 'cubic-bezier(.76,0,.24,1)', pseudoElement: '::view-transition-new(root)' }
        );
      });
    }, true);
  }

  /* ---------- live-clock giant footer letters (split once) ---------- */
  var giant = $('#footerGiant');
  var letters = [];
  if (giant) {
    var txt = giant.textContent;
    giant.textContent = '';
    txt.split('').forEach(function (ch) {
      var s = document.createElement('span'); s.className = 'gl'; s.textContent = ch;
      giant.appendChild(s); letters.push(s);
    });
  }

  if (!gsap || !ST || reduced) {
    root.classList.add('no-gsap');
    $$('.manifesto-meta b').forEach(function (b) { b.textContent = b.getAttribute('data-to') + (b.getAttribute('data-suffix') || ''); });
    var trackN = $('#hTrack'); if (trackN) trackN.classList.add('native');
    return;
  }

  gsap.registerPlugin(ST);

  /* ---------- Lenis smooth scroll (mouse wheel only; touch stays native) ---------- */
  var lenis = null;
  if (window.Lenis && mm('(hover: hover) and (pointer: fine)')) {
    root.style.scrollBehavior = 'auto';
    lenis = new window.Lenis({ duration: 1.15, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); }, smoothWheel: true });
    lenis.on('scroll', ST.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
    window.__lenis = lenis;

    // in-page anchors glide instead of jumping
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var target = $(id);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -80, duration: 1.4 });
      history.replaceState(null, '', id);
    });
    // stop smooth scroll while the command palette is open
    var palette = $('#palette');
    if (palette) {
      new MutationObserver(function () { if (palette.hidden) lenis.start(); else lenis.stop(); })
        .observe(palette, { attributes: true, attributeFilter: ['hidden'] });
    }
    $$('.code-pane, .palette-list, .tabs').forEach(function (el) { el.setAttribute('data-lenis-prevent', ''); });
  }

  /* ---------- hero: content drifts away, portrait recedes as you scroll ---------- */
  var hero = $('.hero');
  if (hero) {
    gsap.to('.hero-copy', {
      yPercent: -14, opacity: .15, ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
    });
    // CSS individual transforms (see fx3.css) so this composes with the hover tilt
    gsap.fromTo('.hero-visual', { '--ps': 1, '--pr': '0deg' }, {
      '--ps': .86, '--pr': '-3deg', ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
    });
    gsap.to('.hero .grid-lines', {
      yPercent: 25, opacity: 0, ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
    });
  }

  /* ---------- manifesto: words light up as you read ---------- */
  var mt = $('#manifestoText');
  if (mt) {
    var wrapWords = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var s = document.createElement('span'); s.className = 'mw'; s.textContent = part; frag.appendChild(s);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1) {
          n.classList.add('mw');
        }
      });
    };
    wrapWords(mt);
    var words = $$('.mw', mt);
    gsap.set(words, { opacity: .14 });
    gsap.to(words, {
      opacity: 1, ease: 'none', stagger: .5,
      scrollTrigger: { trigger: mt, start: 'top 82%', end: 'bottom 45%', scrub: .6 }
    });
    gsap.from(mt, { y: 40, ease: 'none', scrollTrigger: { trigger: mt, start: 'top bottom', end: 'top 40%', scrub: true } });
  }

  /* ---------- counters ---------- */
  $$('.manifesto-meta b').forEach(function (b) {
    var obj = { v: 0 };
    ST.create({
      trigger: b, start: 'top 90%', once: true,
      onEnter: function () {
        var to = parseInt(b.getAttribute('data-to'), 10);
        if (b.getAttribute('data-to') === '27') {
          var live = parseInt(($('#repoCount') || {}).textContent, 10);
          if (live > 0) to = live;
        }
        var suf = b.getAttribute('data-suffix') || '';
        gsap.to(obj, { v: to, duration: 1.8, ease: 'power3.out', onUpdate: function () { b.textContent = Math.round(obj.v) + suf; } });
      }
    });
  });
  gsap.from('.manifesto-meta > div', {
    y: 30, opacity: 0, stagger: .1, duration: .9, ease: 'power3.out',
    scrollTrigger: { trigger: '.manifesto-meta', start: 'top 90%' }
  });

  /* ---------- flagship: architecture nodes assemble ---------- */
  gsap.from('.arch .node, .arch .arch-link', {
    y: 24, opacity: 0, scale: .96, stagger: .12, duration: .8, ease: 'power3.out',
    scrollTrigger: { trigger: '.arch', start: 'top 75%' }
  });
  gsap.from('.case-facts > div', {
    x: -20, opacity: 0, stagger: .12, duration: .8, ease: 'power3.out',
    scrollTrigger: { trigger: '.case-facts', start: 'top 85%' }
  });

  /* ---------- tags & chips pop in ---------- */
  $$('.work-card .tags, .stack-card .chips').forEach(function (group) {
    gsap.from(group.children, {
      y: 10, opacity: 0, stagger: .05, duration: .5, ease: 'back.out(2)',
      scrollTrigger: { trigger: group, start: 'top 92%' }
    });
  });

  /* ---------- pinned horizontal process ---------- */
  var mq = gsap.matchMedia();
  mq.add('(min-width: 901px)', function () {
    var section = $('#process'), track = $('#hTrack'), bar = $('#hProgress');
    if (!section || !track) return;
    var cards = $$('.h-card', track);
    var dist = function () { return Math.max(0, track.scrollWidth - innerWidth); };
    var tween = gsap.to(track, {
      x: function () { return -dist(); }, ease: 'none',
      scrollTrigger: {
        trigger: section, start: 'top top', end: function () { return '+=' + dist(); },
        pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: function (self) {
          if (bar) bar.style.transform = 'scaleX(' + self.progress.toFixed(3) + ')';
          var idx = Math.min(cards.length - 1, Math.floor(self.progress * cards.length));
          cards.forEach(function (c, i) { c.classList.toggle('active', i <= idx); });
        }
      }
    });
    // each card tilts in as it enters from the right
    cards.forEach(function (card) {
      gsap.from(card, {
        rotateY: -18, opacity: .3, transformPerspective: 900, ease: 'none',
        scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left 95%', end: 'left 55%', scrub: true }
      });
    });
    return function () { gsap.set(track, { clearProps: 'x' }); };
  });
  mq.add('(max-width: 900px)', function () {
    var track = $('#hTrack');
    if (track) track.classList.add('native');
    $$('.h-card').forEach(function (c) { c.classList.add('active'); });
    return function () { if (track) track.classList.remove('native'); };
  });

  /* ---------- section headings: subtle scrubbed parallax ---------- */
  $$('.section-head h2').forEach(function (h) {
    gsap.fromTo(h, { y: 30 }, { y: -10, ease: 'none', scrollTrigger: { trigger: h, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* ---------- contact panel scales up into view ---------- */
  gsap.from('.contact', {
    scale: .92, borderRadius: 64, ease: 'none',
    scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'top 45%', scrub: true }
  });

  /* ---------- footer giant name: letters rise, then react to the mouse ---------- */
  if (letters.length) {
    gsap.from(letters, {
      yPercent: 110, opacity: 0, rotate: 8, stagger: .05, duration: 1.1, ease: 'power4.out',
      scrollTrigger: { trigger: '.footer-giant', start: 'top 95%' }
    });
    var giantWrap = $('.footer-giant');
    if (giantWrap && mm('(hover: hover) and (pointer: fine)')) {
      var setters = letters.map(function (l) { return gsap.quickTo(l, 'y', { duration: .5, ease: 'power3.out' }); });
      giantWrap.addEventListener('pointermove', function (e) {
        letters.forEach(function (l, i) {
          var r = l.getBoundingClientRect();
          var d = Math.abs(e.clientX - (r.left + r.width / 2));
          setters[i](-Math.max(0, 1 - d / 260) * 40);
        });
      });
      giantWrap.addEventListener('pointerleave', function () { setters.forEach(function (s) { s(0); }); });
    }
  }

  /* ---------- keep trigger positions correct as content changes ---------- */
  var refresh = function () { ST.refresh(); };
  window.addEventListener('load', refresh);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
  if ('ResizeObserver' in window) {
    var lastH = 0, rt;
    new ResizeObserver(function () {
      var h = document.body.scrollHeight;
      if (Math.abs(h - lastH) < 40) return;
      lastH = h; clearTimeout(rt); rt = setTimeout(refresh, 200);
    }).observe(document.body);
  }
})();
