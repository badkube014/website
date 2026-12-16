'use strict';
const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const menu = one('.menu'), nav = one('nav'), cv = one('#cv');

function toggleMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
  if (!cv.contains(event.target) || event.target.closest('.options a')) cv.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (cv.open) { cv.open = false; one('summary').focus(); }
  if (nav.classList.contains('open')) { toggleMenu(false); menu.focus(); }
});

const translations = all('[data-nl]').map(node => [node, node.textContent]);
function language(code) {
  const nl = code === 'nl';
  document.documentElement.lang = nl ? 'nl' : 'en';
  document.title = 'Faezeh Badkoubeh | ' + (nl ? 'Eerstelijnszorg & klinisch onderzoek' : 'Primary Care & Clinical Research');
  translations.forEach(([node, en]) => { node.textContent = nl ? node.dataset.nl : en; });
  all('.languages button').forEach(button => button.setAttribute('aria-pressed', String(button.lang === document.documentElement.lang)));
  one('.seal textPath').textContent = nl ? 'EERSTELIJNSZORG ✦ KLINISCH ONDERZOEK ✦ ' : 'PRIMARY CARE ✦ CLINICAL RESEARCH ✦ ';
  nav.setAttribute('aria-label', nl ? 'Onderdelen' : 'Sections');
}
const url = new URL(location.href);
language(url.searchParams.get('lang'));
all('.languages button').forEach(button => button.addEventListener('click', () => {
  language(button.lang);
  const current = new URL(location.href);
  current.searchParams.set('lang', button.lang);
  history.replaceState(null, '', current);
}));

const sections = all('nav a').map(link => [link, one(link.hash)]);
function highlight() {
  let active;
  for (const [link,section] of sections) if (section.getBoundingClientRect().top < innerHeight*.38) active = link;
  for (const [link] of sections) {
    if (link === active) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
highlight();
addEventListener('scroll', highlight, {passive:true});

// Decorative traces, with a different rhythm at each transition.
all('.ecg').forEach((band, i) => {
  const peaks = [[180,590,1000,1410],[80,390,700,1010,1320],[230,730,1230]][i];
  let d = 'M-60 50';
  peaks.forEach(x => {
    d += 'H'+(x-79)+'q10 0 16 -7t14 0t15 7h15l5 8 8 -51 9 81 7 -38h16q9 0 20 -12t24 0t24 12';
  });
  d += 'H1560';
  band.innerHTML = '<svg viewBox="0 0 1500 100" preserveAspectRatio="none"><path d="'+d+'"/><path pathLength="100" d="'+d+'"/></svg>';
});
all('a[href^="https:"], .certificates a').forEach(link => {
  link.target='_blank'; link.rel='noopener noreferrer';
});
