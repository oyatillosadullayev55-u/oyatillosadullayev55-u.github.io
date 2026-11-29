/* Hanging lamp: pull the cord (drag down, click, or Enter/Space) to toggle
   day (light) / night (dark) mode. The new theme spreads out from the bulb. */
(function () {
  'use strict';

  var root = document.documentElement;
  var pull = document.getElementById('lampPull');
  var swing = document.getElementById('lampSwing');
  var hint = document.getElementById('pullHint');
  var bulb = document.querySelector('.lamp-bulb');
  if (!pull || !swing) return;

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MAX = 70, THRESHOLD = 22;

  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  if (store('lamp-pulled') && hint) hint.classList.add('gone');

  function updateLabel() {
    var on = root.getAttribute('data-theme') === 'light';
    pull.setAttribute('aria-label', on
      ? "Chiroq ipini tortish: chiroqni o'chirib tungi rejimga o'tish"
      : "Chiroq ipini tortish: chiroqni yoqib kunduzgi rejimga o'tish");
    pull.setAttribute('aria-pressed', String(on));
  }
  updateLabel();
  new MutationObserver(updateLabel).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  function applyTheme(next) {
    root.setAttribute('data-theme', next);
    store('theme', next);
  }

  function toggle() {
    var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    if (hint) hint.classList.add('gone');
    store('lamp-pulled', '1');

    // swing the lamp
    swing.classList.remove('swing'); void swing.offsetWidth; swing.classList.add('swing');

    if (!document.startViewTransition || reduced) { applyTheme(next); return; }

    var r = (bulb || pull).getBoundingClientRect();
    var x = r.left + r.width / 2, y = r.top + r.height / 2;
    var end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    var t = document.startViewTransition(function () { applyTheme(next); });
    t.ready.then(function () {
      root.animate(
        { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + end + 'px at ' + x + 'px ' + y + 'px)'] },
        { duration: 900, easing: 'cubic-bezier(.76,0,.24,1)', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(function () {});
  }

  swing.addEventListener('animationend', function (e) {
    if (e.animationName === 'lampSwing') swing.classList.remove('swing');
  });

  /* drag the cord down */
  var startY = 0, dy = 0, dragging = false, pid = null;

  pull.addEventListener('pointerdown', function (e) {
    if (e.button !== undefined && e.button !== 0) return;
    dragging = true; pid = e.pointerId; startY = e.clientY; dy = 0;
    pull.classList.add('dragging');
    try { pull.setPointerCapture(pid); } catch (err) {}
    e.preventDefault();
  });

  pull.addEventListener('pointermove', function (e) {
    if (!dragging || e.pointerId !== pid) return;
    dy = Math.max(0, Math.min(MAX, e.clientY - startY));
    // rubber-band feel: resistance grows the further you pull
    var eased = MAX * (1 - Math.exp(-dy / 45));
    pull.style.setProperty('--pull', eased.toFixed(1) + 'px');
  });

  function release(e) {
    if (!dragging || (e && e.pointerId !== pid)) return;
    dragging = false;
    pull.classList.remove('dragging');
    pull.style.setProperty('--pull', '0px');   // springs back via CSS transition
    // a real pull, or a simple tap/click, both flip the switch
    if (dy >= THRESHOLD || dy < 4) toggle();
    dy = 0;
  }
  pull.addEventListener('pointerup', release);
  pull.addEventListener('pointercancel', function () {
    dragging = false; pull.classList.remove('dragging'); pull.style.setProperty('--pull', '0px');
  });

  /* keyboard (Enter / Space) — pointer clicks are already handled above */
  pull.addEventListener('click', function (e) {
    if (e.detail === 0) {
      pull.style.setProperty('--pull', '28px');
      setTimeout(function () { pull.style.setProperty('--pull', '0px'); }, 120);
      toggle();
    }
  });
})();
