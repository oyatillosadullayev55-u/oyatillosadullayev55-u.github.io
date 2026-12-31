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
