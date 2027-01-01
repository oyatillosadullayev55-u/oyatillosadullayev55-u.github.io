'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const owner = 'oyatillosadullayev55-u';
const api = 'https://api.github.com';
const lang = document.documentElement.lang;

$('#language').onchange = event => {
  location.assign(event.target.value + location.hash);
};
$('#theme').onclick = () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  try { localStorage.theme = root.dataset.theme; } catch {}
};
function menu(open) {
  $('#nav').classList.toggle('open', open);
  $('#menu').setAttribute('aria-expanded', String(open));
  $('#menu').textContent = open ? '×' : '☰';
}
$('#menu').onclick = () => menu(!$('#nav').classList.contains('open'));
document.addEventListener('click', event => {
  if (!event.target.closest('#menu')) menu(false);
});
const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Tashkent', hour:'2-digit', minute:'2-digit'
});
function tick() { $('#clock').textContent = clock.format(new Date()) + ' UZT'; }
tick();
setInterval(tick, 15000);

for (const button of $$('[data-filter]')) {
  button.onclick = () => {
    for (const item of $$('[data-filter]')) {
      item.setAttribute('aria-pressed', String(button === item));
    }
    for (const card of $$('[data-category]')) {
      card.hidden = button.dataset.filter !== 'all' && card.dataset.category !== button.dataset.filter;
    }
  };
}

const copy = $('#copy');
const label = copy.textContent;
let restore;
copy.onclick = async () => {
  try {
    await navigator.clipboard.writeText($('.email').textContent);
    copy.textContent = copy.dataset.done;
    clearTimeout(restore);
    restore = setTimeout(() => { copy.textContent = label; }, 2000);
  } catch {
    const range = document.createRange();
    range.selectNodeContents($('.email'));
    getSelection().removeAllRanges();
    getSelection().addRange(range);
  }
};

// The project links double as the search index, so URLs have one source.
const dialog = $('dialog');
const input = $('dialog input');
const results = $('dialog div');
function search() {
  results.replaceChildren();
  for (const a of $$('nav a,article h3 a,details a,.buttons a')) {
    if (!a.textContent.toLowerCase().includes(input.value.toLowerCase().trim())) continue;
    const item = document.createElement('a');
    item.href = a.href;
    if (a.hasAttribute('download')) item.download = '';
    item.textContent = a.textContent;
    item.onclick = () => dialog.close();
    results.append(item);
  }
  if (!results.childElementCount) {
    results.textContent = {uz:'Topilmadi',en:'No results',ru:'Ничего не найдено'}[lang];
  }
}
input.oninput = search;
input.onkeydown = event => {
  if (event.key === 'Enter') {
    event.preventDefault();
    results.querySelector('a')?.click();
  }
};
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && dialog.open) {
    event.preventDefault();
    dialog.close();
    return;
  }
  if (event.key === 'Escape' && $('#nav').classList.contains('open')) {
    menu(false);
    $('#menu').focus();
  }
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    openSearch();
  }
});
function openSearch() {
  menu(false);
  input.value = '';
  search();
  if (!dialog.open) dialog.showModal();
  input.focus();
}
$('#find').onclick = openSearch;
const sections = $$('#nav a').map(link => [link, $(link.hash)]);
function updateNav() {
  const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const active = bottom ? sections.at(-1) : sections.filter(([,el]) => el.getBoundingClientRect().top < 150).at(-1);
  for (const pair of sections) {
    if (pair === active) pair[0].setAttribute('aria-current','location');
    else pair[0].removeAttribute('aria-current');
  }
}
updateNav();
window.addEventListener('scroll', updateNav, {passive:true});
window.addEventListener('resize', updateNav);

async function getJSON(path) {
  const response = await fetch(api + path, {signal: AbortSignal.timeout(6500)});
  if (!response.ok) throw Error(String(response.status));
  return response.json();
}
async function recent() {
  const data = await getJSON('/users/' + owner + '/repos?sort=pushed&per_page=30');
  const entries = data.filter(r => !r.fork && !r.archived && !r.disabled &&
    r.name !== owner && r.name !== owner + '.github.io').slice(0, 4);
  if (entries.length) $('#recent').replaceChildren(...entries.map(repo => {
    const a = document.createElement('a');
    a.textContent = repo.name + ' ↗';
    a.href = 'https://github.com/' + owner + '/' + encodeURIComponent(repo.name);
    return a;
  }));
}
async function release(card) {
  const repo = owner + '/' + card.dataset.release;
  const data = await getJSON('/repos/' + repo + '/releases/latest');
  if (data.draft || data.prerelease) return;
  const assets = data.assets.filter(a => a.state === 'uploaded' && a.size > 0 &&
    a.browser_download_url.startsWith('https://github.com/' + repo + '/releases/download/') &&
    /\.apk$/i.test(a.name) && !/debug/i.test(a.name));
  for (const file of assets) {
    const link = document.createElement('a');
    link.className = 'apk';
    link.textContent = '↓ ' + file.name + ' · ' + (file.size / 1048576).toFixed(1) + ' MB';
    link.href = file.browser_download_url;
    card.querySelector('.body').append(link);
  }
}
// Keep static links usable when the API is offline or rate-limited.
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      const action = entry.target.id === 'recent' ? recent() : release(entry.target);
      action.catch(() => {});
    }
  }, {rootMargin: '180px'});
  for (const el of $$('#recent,[data-release]')) observer.observe(el);
}

// Manual carousel. The reading position never changes on a timer.
const scene = $('.scene');
const screens = $$('.device');
const motion = $('#motion');
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
// Stop the one-time fan-out before any manual slide change.
function finishOpening() {
  scene.classList.remove('opening');
}
if (animated()) {
  scene.classList.add('opening');
  scene.addEventListener('animationend', event => {
    if (event.animationName === 'unfold') finishOpening();
  });
}
let current = 0;
function selectScreen(delta) {
  finishOpening();
  current = (current + delta + screens.length) % screens.length;
  screens.forEach((screen, i) => {
    const position = (i - current + screens.length) % screens.length;
    screen.className = 'device ' + ['front','right','left'][position];
    screen.setAttribute('aria-hidden', String(position !== 0));
  });
  $('#slide').textContent = '0' + (current + 1) + ' / 03';
  $('#slide').setAttribute('aria-label', screens[current].querySelector('img').alt);
}
$('#prev').onclick = () => selectScreen(-1);
$('#next').onclick = () => selectScreen(1);
$('.showcase').addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') selectScreen(-1);
  if (event.key === 'ArrowRight') selectScreen(1);
});
let origin;
scene.onpointerdown = event => {
  if (!event.isPrimary || event.button !== 0) return;
  origin = {x:event.clientX, y:event.clientY, target:event.target.closest('.device')};
  scene.setPointerCapture(event.pointerId);
};
scene.onpointerup = event => {
  if (!origin || !event.isPrimary) return;
  const dx = event.clientX - origin.x;
  const dy = event.clientY - origin.y;
  if (Math.abs(dx) > 32 && Math.abs(dx) > Math.abs(dy)) selectScreen(dx < 0 ? 1 : -1);
  else if (Math.hypot(dx,dy) < 9 && origin.target) {
    selectScreen(origin.target.classList.contains('left') ? -1 : 1);
  }
  origin = null;
};
scene.onpointercancel = () => { origin = null; };
scene.ondragstart = () => false;
function animated() {
  return !reduced.matches && !root.classList.contains('paused');
}
function resetTilt() {
  finishOpening();
  scene.style.removeProperty('--tilt');
  scene.style.removeProperty('--yaw');
}
scene.onpointermove = event => {
  if (!animated() || event.pointerType !== 'mouse') return;
  const rect = scene.getBoundingClientRect();
  scene.style.setProperty('--yaw', ((event.clientX - rect.left) / rect.width - .5) * 15 + 'deg');
  scene.style.setProperty('--tilt', (.5 - (event.clientY - rect.top) / rect.height) * 12 + 'deg');
};
scene.onpointerleave = resetTilt;
// The OS preference stays in effect unless the visitor explicitly plays
// scroll effects for this page. Other decorative motion still stays off.
const pauseLabel = motion.getAttribute('aria-label');
let scrollOptIn = false;
const running = new Map();
function scrollEnabled() {
  return !root.classList.contains('paused') && (!reduced.matches || scrollOptIn);
}
function syncMotion() {
  resetTilt();
  const off = !scrollEnabled();
  motion.setAttribute('aria-pressed', String(off));
  motion.title = off ? (reduced.matches ? motion.dataset.scroll : motion.dataset.start) : pauseLabel;
  motion.setAttribute('aria-label', motion.title);
  if (off) {
    for (const animation of running.values()) animation.cancel();
    running.clear();
    for (const item of $$('.waiting')) item.classList.remove('waiting');
  }
}
reduced.addEventListener('change', () => {
  scrollOptIn = false;
  syncMotion();
});
motion.onclick = () => {
  const pause = scrollEnabled();
  scrollOptIn = reduced.matches && !pause;
  root.classList.toggle('paused', pause);
  try { localStorage.pauseMotion = pause ? '1' : '0'; } catch {}
  syncMotion();
};
syncMotion();

// Start a full timed entrance even when a fast swipe skips the viewport edge.
if ('IntersectionObserver' in window && Element.prototype.animate) {
  const items = $$('.row b,#work .head,article,#work details,.split>div:first-child,#engineering>div:last-child,#services li,#process,.contact-inner');
  const ready = new WeakSet();
  function stage(item) {
    ready.add(item);
    item.classList.toggle('waiting', scrollEnabled());
  }
  function show(item, order) {
    ready.delete(item);
    item.classList.remove('waiting');
    if (!scrollEnabled() || item.matches(':focus-within')) return;
    const card = item.matches('article,.contact-inner');
    const distance = card ? 96 : 48;
    const animation = item.animate([
      {opacity:0, transform:'translateY(' + distance + 'px) scale(' + (card ? .89 : .96) + ')'},
      {opacity:1, transform:'translateY(0) scale(1)'}
    ], {
      duration:card ? 900 : 700, delay:Math.min(order, 2) * 135,
      easing:'cubic-bezier(.2,.68,.25,1)', fill:'backwards'
    });
    running.set(item, animation);
    animation.onfinish = () => {
      running.delete(item);
      if (item.getBoundingClientRect().top >= innerHeight) stage(item);
    };
  }
  const observer = new IntersectionObserver(entries => {
    let order = 0;
    for (const entry of entries) {
      const item = entry.target;
      if (running.has(item)) continue;
      const top = entry.boundingClientRect.top;
      if (top >= innerHeight) stage(item);
      else if (ready.has(item) && (entry.intersectionRatio >= .1 || top < 0)) {
        if (entry.isIntersecting) show(item, order++);
        else {
          ready.delete(item);
          item.classList.remove('waiting');
        }
      }
    }
  }, {threshold:[0,.1]});
  for (const item of items) {
    observer.observe(item);
    item.addEventListener('focusin', () => {
      running.get(item)?.cancel();
      running.delete(item);
      ready.delete(item);
      item.classList.remove('waiting');
    });
  }
}
