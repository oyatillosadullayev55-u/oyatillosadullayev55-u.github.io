/* Visual effects layer — animations that grab attention.
   Everything here is progressive: the page works without it,
   and it backs off for reduced-motion users and touch devices. */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var mm = function (q) { return window.matchMedia && window.matchMedia(q).matches; };
  var reduced = mm('(prefers-reduced-motion: reduce)');
  var finePointer = mm('(hover: hover) and (pointer: fine)');
  var raf = window.requestAnimationFrame.bind(window);

  /* ---------- 1. Rotating typewriter headline ---------- */
  var rot = $('#rotator');
  if (rot && !reduced) {
    var words = (rot.getAttribute('data-words') || '').split('|');
    var wi = 0, ci = words[0].length, deleting = false;
    var tick = function () {
      var w = words[wi];
      if (!deleting) {
        ci++;
        rot.textContent = w.slice(0, ci);
        if (ci >= w.length) { deleting = true; return setTimeout(tick, 2200); }
        return setTimeout(tick, 70);
      }
      ci--;
      rot.textContent = w.slice(0, ci);
      if (ci <= 0) { deleting = false; wi = (wi + 1) % words.length; return setTimeout(tick, 250); }
      setTimeout(tick, 35);
    };
    setTimeout(function () { deleting = true; tick(); }, 3000);
  }

  /* ---------- 2. Interactive particle network in hero ---------- */
  var canvas = $('#heroCanvas');
  if (canvas && canvas.getContext && !reduced) {
    var ctx = canvas.getContext('2d');
    var hero = canvas.closest('.hero');
    var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var pts = [], mouse = { x: -9999, y: -9999 }, running = true;

    var color = function () {
      return getComputedStyle(document.documentElement).getPropertyValue('--brand').trim() || '#54c5f8';
    };
    var hexToRgb = function (hex) {
      var m = hex.replace('#', '').match(/.{2}/g);
      return m ? m.map(function (x) { return parseInt(x, 16); }).join(',') : '84,197,248';
    };
    var rgb = hexToRgb(color());

    var resize = function () {
      var r = hero.getBoundingClientRect();
      W = r.width; H = r.height;
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(90, (W * H) / 14000));
      pts = [];
      for (var i = 0; i < n; i++) {
        pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: Math.random() * 1.6 + .6 });
      }
    };

    var draw = function () {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        // gentle pull toward the cursor
        var dxm = mouse.x - p.x, dym = mouse.y - p.y, dm = Math.sqrt(dxm * dxm + dym * dym);
        if (dm < 180) { p.vx += dxm / dm * .02; p.vy += dym / dm * .02; }
        p.vx *= .985; p.vy *= .985;
        p.vx += (Math.random() - .5) * .02; p.vy += (Math.random() - .5) * .02;
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;

        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], dx = p.x - q.x, dy = p.y - q.y, d = dx * dx + dy * dy;
          if (d < 13000) {
            ctx.strokeStyle = 'rgba(' + rgb + ',' + (0.18 * (1 - d / 13000)).toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
        if (dm < 180) {
          ctx.strokeStyle = 'rgba(' + rgb + ',' + (0.35 * (1 - dm / 180)).toFixed(3) + ')';
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
        ctx.fillStyle = 'rgba(' + rgb + ',.7)';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      raf(draw);
    };

    resize();
    window.addEventListener('resize', resize);
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    hero.addEventListener('pointerleave', function () { mouse.x = mouse.y = -9999; });
    // pause when hero is off-screen (saves battery)
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        var vis = en[0].isIntersecting;
        if (vis && !running) { running = true; raf(draw); } else if (!vis) running = false;
      }).observe(hero);
    }
    // re-tint on theme change
    new MutationObserver(function () { rgb = hexToRgb(color()); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    raf(draw);
  }

  /* ---------- 3. Code card types itself line by line ---------- */
  var heroCode = $('.code-card code');
  if (heroCode && !reduced) {
    heroCode.innerHTML = heroCode.innerHTML.split('\n').map(function (line, i) {
      return '<span class="ln" style="--d:' + (0.9 + i * 0.32).toFixed(2) + 's">' + (line || ' ') + '</span>';
    }).join('\n');
    heroCode.classList.add('typing-code');
  }

  /* ---------- 4. Split headings into words that rise in ---------- */
  $$('.section-head h2, .contact h2').forEach(function (h) {
    var i = 0;
    var wrapNode = function (node) {
      if (node.nodeType === 3) {
        var frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          var outer = document.createElement('span'); outer.className = 'w';
          var inner = document.createElement('span'); inner.className = 'wi';
          inner.style.transitionDelay = (i++ * 60) + 'ms';
          inner.textContent = part; outer.appendChild(inner); frag.appendChild(outer);
        });
        node.parentNode.replaceChild(frag, node);
      } else if (node.nodeType === 1) {
        var outer2 = document.createElement('span'); outer2.className = 'w';
        var inner2 = document.createElement('span'); inner2.className = 'wi';
        inner2.style.transitionDelay = (i++ * 60) + 'ms';
        node.parentNode.replaceChild(outer2, node);
        inner2.appendChild(node); outer2.appendChild(inner2);
      }
    };
    Array.prototype.slice.call(h.childNodes).forEach(wrapNode);
    h.classList.add('split');
  });

  /* ---------- 5. Scramble the mono kicker labels when revealed ---------- */
  var GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/{}#*';
  var scramble = function (el) {
    var target = el.getAttribute('data-text');
    var frame = 0, total = 22;
    var step = function () {
      var out = '';
      for (var k = 0; k < target.length; k++) {
        out += (k < (frame / total) * target.length || target[k] === ' ')
          ? target[k] : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      el.textContent = out;
      if (++frame <= total) raf(step); else el.textContent = target;
    };
    step();
  };
  var kickerTexts = [];
  $$('.kicker').forEach(function (k) {
    // the last text node is the label after the <span>NN</span>
    var tn = Array.prototype.slice.call(k.childNodes).filter(function (n) { return n.nodeType === 3 && n.textContent.trim(); }).pop();
    if (!tn) return;
    var span = document.createElement('span');
    span.className = 'kt';
    span.setAttribute('data-text', tn.textContent.trim());
    span.textContent = tn.textContent.trim();
    k.replaceChild(span, tn);
    kickerTexts.push(span);
  });

  /* ---------- 6. Fire per-element effects when they scroll in ---------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        el.classList.add('in');
        if (el.classList.contains('kt') && !reduced) scramble(el);
        io.unobserve(el);
      });
    }, { threshold: 0.2 });
    $$('.split, .process, .principles').concat(kickerTexts).forEach(function (el) { io.observe(el); });
  } else {
    $$('.split, .process, .principles').forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- 7. Spotlight border + 3D tilt on cards ---------- */
  if (finePointer && !reduced) {
    var spotCards = $$('.work-card, .stack-card, .repo, .case, .more-work, .contact');
    document.addEventListener('pointermove', function (e) {
      var card = e.target.closest && e.target.closest('.work-card, .stack-card, .repo, .case, .more-work, .contact');
      if (!card) return;
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
    spotCards.forEach(function (c) { c.classList.add('spot'); });

    $$('.work-card, .stack-card').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        card.style.transform = 'perspective(900px) rotateX(' + (-y * 6).toFixed(2) + 'deg) rotateY(' + (x * 6).toFixed(2) + 'deg) translateY(-6px)';
      });
      card.addEventListener('pointerleave', function () { card.style.transform = ''; });
    });

    /* magnetic buttons */
    $$('.btn-primary, .btn-ghost, .card-link, .tg-icon').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        b.style.transform = 'translate(' + (x * .22).toFixed(1) + 'px,' + (y * .3).toFixed(1) + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });

    /* soft glow that trails the cursor */
    var glow = $('#cursorGlow');
    if (glow) {
      var gx = -500, gy = -500, tx = -500, ty = -500;
      document.addEventListener('pointermove', function (e) { tx = e.clientX; ty = e.clientY; glow.classList.add('on'); }, { passive: true });
      document.addEventListener('pointerleave', function () { glow.classList.remove('on'); });
      var follow = function () {
        gx += (tx - gx) * .12; gy += (ty - gy) * .12;
        glow.style.transform = 'translate(' + gx.toFixed(1) + 'px,' + gy.toFixed(1) + 'px)';
        raf(follow);
      };
      raf(follow);
    }
  }

  /* ---------- 8. Click ripple on buttons ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.btn, .filter, .tab');
    if (!b || reduced) return;
    var r = b.getBoundingClientRect();
    var s = document.createElement('span');
    s.className = 'ripple';
    var size = Math.max(r.width, r.height) * 2;
    s.style.width = s.style.height = size + 'px';
    s.style.left = (e.clientX - r.left - size / 2) + 'px';
    s.style.top = (e.clientY - r.top - size / 2) + 'px';
    b.appendChild(s);
    setTimeout(function () { s.remove(); }, 650);
  });

  /* ---------- 9. Scroll-driven: parallax, marquee skew, back-to-top ring ---------- */
  var glows = $$('.glow');
  var portrait = $('.hero-visual');
  var marquee = $('.marquee-track');
  var toTop = $('#toTop'), ring = $('#toTopRing');
  var CIRC = 2 * Math.PI * 21;
  if (ring) { ring.style.strokeDasharray = CIRC; ring.style.strokeDashoffset = CIRC; }
  var lastY = window.scrollY, skew = 0, ticking = false;

  var onScroll = function () {
    ticking = false;
    var y = window.scrollY;
    if (!reduced) {
      glows.forEach(function (g, i) { g.style.translate = '0 ' + (y * (i ? -.15 : .25)).toFixed(1) + 'px'; });
      if (portrait && y < 900) portrait.style.translate = '0 ' + (y * .08).toFixed(1) + 'px';
      var v = Math.max(-12, Math.min(12, (y - lastY) * .4));
      skew += (v - skew) * .5;
      if (marquee) marquee.parentNode.style.transform = 'skewX(' + (-skew).toFixed(2) + 'deg)';
      clearTimeout(onScroll._t);
      onScroll._t = setTimeout(function () { if (marquee) marquee.parentNode.style.transform = ''; skew = 0; }, 140);
    }
    lastY = y;
    if (toTop) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? y / max : 0;
      toTop.classList.toggle('show', y > 600);
      if (ring) ring.style.strokeDashoffset = (CIRC * (1 - p)).toFixed(1);
    }
  };
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; raf(onScroll); } }, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }); });

  /* ---------- 10. Telegram bubble says hi after a few seconds ---------- */
  var bubble = $('#tgBubble'), tg = $('#tgFloat');
  if (bubble && tg) {
    var shown = false;
    try { shown = sessionStorage.getItem('tg-bubble') === '1'; } catch (e) {}
    setTimeout(function () { tg.classList.add('show'); }, 1500);
    if (!shown) {
      setTimeout(function () {
        bubble.classList.add('show');
        try { sessionStorage.setItem('tg-bubble', '1'); } catch (e) {}
        setTimeout(function () { bubble.classList.remove('show'); }, 7000);
      }, 6000);
    }
  }
})();
