/* FX layer 2 — custom cursor, mouse trail, click bursts, intro and more motion.
   Mouse effects only run on devices with a real mouse; everything backs off
   for prefers-reduced-motion. */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var mm = function (q) { return window.matchMedia && window.matchMedia(q).matches; };
  var reduced = mm('(prefers-reduced-motion: reduce)');
  var finePointer = mm('(hover: hover) and (pointer: fine)');
  var raf = window.requestAnimationFrame.bind(window);
  var root = document.documentElement;
  var brand = function () { return getComputedStyle(root).getPropertyValue('--brand').trim() || '#54c5f8'; };
  var accent = function () { return getComputedStyle(root).getPropertyValue('--accent').trim() || '#a78bfa'; };

  /* ---------- 1. Intro screen (first visit per session) ---------- */
  var intro = $('#intro');
  if (intro) {
    var count = $('#introCount');
    if (root.classList.contains('intro-seen') || reduced) {
      intro.remove();
    } else {
      var start = performance.now(), DUR = 1100;
      var stepIntro = function (t) {
        var p = Math.min(1, (t - start) / DUR);
        var eased = 1 - Math.pow(1 - p, 3);
        if (count) count.textContent = Math.round(eased * 100);
        intro.style.setProperty('--p', eased.toFixed(3));
        if (p < 1) return raf(stepIntro);
        intro.classList.add('done');
        setTimeout(function () { intro.remove(); }, 900);
      };
      raf(stepIntro);
    }
  }

  /* ---------- 2. Custom cursor: dot + lagging ring with labels ---------- */
  if (finePointer && !reduced) {
    var dot = document.createElement('div'); dot.className = 'cur-dot';
    var ring = document.createElement('div'); ring.className = 'cur-ring';
    var label = document.createElement('span'); label.className = 'cur-label';
    ring.appendChild(label);
    document.body.appendChild(ring); document.body.appendChild(dot);
    root.classList.add('has-cursor');

    var mx = -100, my = -100, rx = -100, ry = -100, visible = false;
    document.addEventListener('pointermove', function (e) {
      mx = e.clientX; my = e.clientY;
      if (!visible) { visible = true; rx = mx; ry = my; root.classList.add('cur-on'); }
    }, { passive: true });
    document.addEventListener('pointerleave', function () { visible = false; root.classList.remove('cur-on'); });
    document.addEventListener('pointerdown', function () { root.classList.add('cur-down'); });
    document.addEventListener('pointerup', function () { root.classList.remove('cur-down'); });

    var loopCursor = function () {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
      ring.style.transform = 'translate(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px)';
      raf(loopCursor);
    };
    raf(loopCursor);

    // label for the big hover targets
    $$('.work-card').forEach(function (c) { c.setAttribute('data-cursor', "Ko'rish ↗"); });
    $$('.portrait').forEach(function (c) { c.setAttribute('data-cursor', 'Salom 👋'); });
    $$('.repo').forEach(function (c) { c.setAttribute('data-cursor', 'GitHub ↗'); });
    $$('.code-panel pre, .code-card').forEach(function (c) { c.setAttribute('data-cursor', '</>'); });
    $$('.arch').forEach(function (c) { c.setAttribute('data-cursor', 'API'); });

    var current = null;
    document.addEventListener('pointerover', function (e) {
      var t = e.target;
      var big = t.closest && t.closest('[data-cursor]');
      var link = t.closest && t.closest('a, button, summary, [role="tab"], input, label');
      var text = t.closest && t.closest('p, h1, h2, h3, li, dd');
      var mode = big ? 'big' : link ? 'link' : text ? 'text' : '';
      if (big) label.textContent = big.getAttribute('data-cursor');
      if (mode !== current) {
        root.classList.remove('cur-big', 'cur-link', 'cur-text');
        if (mode) root.classList.add('cur-' + mode);
        current = mode;
      }
    });
  }

  /* ---------- 3. Sparkle trail that follows the mouse ---------- */
  if (finePointer && !reduced) {
    var tc = document.createElement('canvas');
    tc.className = 'trail-canvas';
    document.body.appendChild(tc);
    var tctx = tc.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var sparks = [], lastX = null, lastY = null, active = false;
    var sizeTrail = function () {
      tc.width = innerWidth * dpr; tc.height = innerHeight * dpr;
      tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    sizeTrail();
    window.addEventListener('resize', sizeTrail);
    var colors = [brand(), accent()];
    new MutationObserver(function () { colors = [brand(), accent()]; })
      .observe(root, { attributes: true, attributeFilter: ['data-theme'] });

    var addSpark = function (x, y, burst) {
      var a = Math.random() * Math.PI * 2;
      var sp = burst ? 2 + Math.random() * 4 : Math.random() * .6;
      sparks.push({
        x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (burst ? 1 : .3),
        life: 1, decay: burst ? .018 + Math.random() * .015 : .03 + Math.random() * .02,
        r: burst ? 2 + Math.random() * 2.5 : 1 + Math.random() * 1.8,
        c: colors[Math.random() < .6 ? 0 : 1], star: burst && Math.random() < .5
      });
    };

    document.addEventListener('pointermove', function (e) {
      if (lastX !== null) {
        var dx = e.clientX - lastX, dy = e.clientY - lastY, dist = Math.sqrt(dx * dx + dy * dy);
        var n = Math.min(4, Math.floor(dist / 12));
        for (var i = 0; i < n; i++) addSpark(lastX + dx * (i / n), lastY + dy * (i / n), false);
      }
      lastX = e.clientX; lastY = e.clientY;
      if (!active) { active = true; raf(drawTrail); }
    }, { passive: true });

    // click → firework burst
    document.addEventListener('pointerdown', function (e) {
      for (var i = 0; i < 22; i++) addSpark(e.clientX, e.clientY, true);
      if (!active) { active = true; raf(drawTrail); }
    });

    var drawStar = function (x, y, r) {
      tctx.beginPath();
      for (var i = 0; i < 4; i++) {
        var a = i * Math.PI / 2;
        tctx.lineTo(x + Math.cos(a) * r * 2.2, y + Math.sin(a) * r * 2.2);
        tctx.lineTo(x + Math.cos(a + Math.PI / 4) * r * .6, y + Math.sin(a + Math.PI / 4) * r * .6);
      }
      tctx.closePath(); tctx.fill();
    };

    var drawTrail = function () {
      tctx.clearRect(0, 0, tc.width, tc.height);
      for (var i = sparks.length - 1; i >= 0; i--) {
        var s = sparks[i];
        s.x += s.vx; s.y += s.vy; s.vy += .06; s.vx *= .97;
        s.life -= s.decay;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        tctx.globalAlpha = s.life;
        tctx.fillStyle = s.c;
        tctx.shadowColor = s.c; tctx.shadowBlur = 8;
        if (s.star) drawStar(s.x, s.y, s.r * s.life);
        else { tctx.beginPath(); tctx.arc(s.x, s.y, s.r * s.life, 0, Math.PI * 2); tctx.fill(); }
      }
      tctx.globalAlpha = 1; tctx.shadowBlur = 0;
      if (sparks.length) raf(drawTrail); else active = false;
    };
  }

  /* ---------- 4. Hero letters jump when the mouse touches them ---------- */
  if (!reduced) {
    $$('.hero-title .line').forEach(function (line) {
      if (line.querySelector('.rotator')) return; // keep the typewriter line intact
      var text = line.textContent;
      line.textContent = '';
      text.split(/(\s+)/).forEach(function (word) {
        if (/^\s+$/.test(word)) { line.appendChild(document.createTextNode(word)); return; }
        var w = document.createElement('span'); w.className = 'hw';
        word.split('').forEach(function (ch) {
          var c = document.createElement('span'); c.className = 'hc'; c.textContent = ch;
          w.appendChild(c);
        });
        line.appendChild(w);
      });
    });
    $$('.hero-title .hc').forEach(function (c) {
      c.addEventListener('pointerenter', function () {
        c.classList.remove('jump'); void c.offsetWidth; c.classList.add('jump');
      });
      c.addEventListener('animationend', function () { c.classList.remove('jump'); });
    });
  }

  /* ---------- 5. Rolling text on nav links ---------- */
  $$('.nav a, .footer-inner nav a').forEach(function (a) {
    var t = a.textContent.trim();
    a.innerHTML = '<span class="roll" data-text="' + t.replace(/"/g, '&quot;') + '"><span>' + t + '</span></span>';
  });

  /* ---------- 6. Confetti when the email is copied ---------- */
  var copyBtn = $('#copyEmail');
  if (copyBtn && !reduced) {
    copyBtn.addEventListener('click', function () {
      var r = copyBtn.getBoundingClientRect();
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var palette = [brand(), accent(), '#34d399', '#fbbf24', '#f472b6'];
      for (var i = 0; i < 40; i++) {
        var p = document.createElement('i');
        p.className = 'confetti';
        var a = -Math.PI / 2 + (Math.random() - .5) * Math.PI * 1.2;
        var v = 120 + Math.random() * 220;
        p.style.left = cx + 'px'; p.style.top = cy + 'px';
        p.style.background = palette[i % palette.length];
        p.style.setProperty('--dx', (Math.cos(a) * v).toFixed(0) + 'px');
        p.style.setProperty('--dy', (Math.sin(a) * v).toFixed(0) + 'px');
        p.style.setProperty('--rot', (Math.random() * 720 - 360).toFixed(0) + 'deg');
        p.style.animationDelay = (Math.random() * 80) + 'ms';
        document.body.appendChild(p);
        setTimeout(function (el) { el.remove(); }.bind(null, p), 1500);
      }
    });
  }

  /* ---------- 7. Project mockups wipe in, numbers tick up ---------- */
  if ('IntersectionObserver' in window && !reduced) {
    // Observe the parent: a fully clipped element never reports as intersecting.
    var targets = new Map();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        targets.get(e.target).classList.add('wiped');
        io.unobserve(e.target);
      });
    }, { threshold: .2 });
    $$('.work-visual, .arch, .code-panel, .stack-ico').forEach(function (el) {
      el.classList.add('wipe');
      targets.set(el.parentElement, el);
      io.observe(el.parentElement);
    });
    // safety net: never leave something clipped
    setTimeout(function () { targets.forEach(function (el) { el.classList.add('wiped'); }); }, 12000);
  }

  /* ---------- 8. Portrait follows the mouse a little (parallax depth) ---------- */
  var heroVisual = $('.hero-visual');
  var hero = $('.hero');
  if (heroVisual && hero && finePointer && !reduced) {
    var codeCard = $('.code-card'), perf = $('.perf-chip');
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      if (codeCard) codeCard.style.translate = (x * -26).toFixed(1) + 'px ' + (y * -18).toFixed(1) + 'px';
      if (perf) perf.style.translate = (x * 30).toFixed(1) + 'px ' + (y * 22).toFixed(1) + 'px';
    });
    hero.addEventListener('pointerleave', function () {
      if (codeCard) codeCard.style.translate = '';
      if (perf) perf.style.translate = '';
    });
  }
})();
