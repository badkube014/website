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
  if (cv.open) { cv.open = false; cv.querySelector('summary').focus(); }
  if (nav.classList.contains('open')) { toggleMenu(false); menu.focus(); }
});

const motion = one('#motion');
function showMotionState() {
  const nl = document.documentElement.lang === 'nl';
  const paused = document.documentElement.hasAttribute('data-still');
  motion.setAttribute('aria-pressed', String(paused));
  motion.textContent = paused ? (nl ? 'Animaties hervatten' : 'Resume motion') : (nl ? 'Animaties pauzeren' : 'Pause motion');
}
motion.addEventListener('click', () => {
  document.documentElement.toggleAttribute('data-still');
  showMotionState();
});

const translations = all('[data-en]').map(node => [node, node.textContent]);
function language(code) {
  const nl = code !== 'en';
  document.documentElement.lang = nl ? 'nl' : 'en';
  document.title = 'Faezeh Badkoubeh | ' + (nl ? 'Huisartsenzorg & klinisch onderzoek' : 'Primary Care & Clinical Research');
  translations.forEach(([node, original]) => { node.textContent = nl ? original : node.dataset.en; });
  all('.languages button').forEach(button => button.setAttribute('aria-pressed', String(button.lang === document.documentElement.lang)));
  one('.seal textPath').textContent = nl ? 'HUISARTSENZORG ✦ KLINISCH ONDERZOEK ✦ ' : 'PRIMARY CARE ✦ CLINICAL RESEARCH ✦ ';
  const choices = one('.options');
  choices.prepend(choices.querySelector('a[lang='+document.documentElement.lang+']'));
  nav.setAttribute('aria-label', nl ? 'Onderdelen' : 'Sections');
  showMotionState();
  if (!one('#draft-help').hidden) draftHelp();
}
const url = new URL(location.href);
language(url.searchParams.get('lang'));
all('.languages button').forEach(button => button.addEventListener('click', () => {
  language(button.lang);
  highlight();
  const current = new URL(location.href);
  current.searchParams.set('lang', button.lang);
  history.replaceState(null, '', current);
}));

// Reuse the translated nodes and retain each disclosure's state across resizes.
const compactTimeline = matchMedia('screen and (max-width:760px)');
all('.timeline article').forEach((article, index) => {
  const details = document.createElement('details');
  const summary = document.createElement('summary');
  const labels = article.querySelectorAll('.milestone, .date, h3');
  details.open = index === 0;

  function layoutRole(compact) {
    if (compact && !details.isConnected) {
      summary.append(...labels);
      details.append(summary, ...article.childNodes);
      article.append(details);
    } else if (!compact && details.isConnected) {
      summary.remove();
      details.replaceWith(...labels, ...details.childNodes);
    }
  }
  layoutRole(compactTimeline.matches);
  compactTimeline.addEventListener('change', event => layoutRole(event.matches));
  addEventListener('beforeprint', () => layoutRole(false));
  addEventListener('afterprint', () => layoutRole(compactTimeline.matches));
});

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

// Drafts stay on the visitor's device. The recipient is visible to the sender.
const enquiry = one('#enquiry');
const composeTarget = 'mailto:badkube014@gmail.com';
const recipient = composeTarget.split(':')[1];
const isDutch = () => document.documentElement.lang === 'nl';
const draftNotice = one('#draft-help [role="status"]');
function draftHelp() {
  one('#draft-help').hidden = false;
  const prompt = isDutch() ? 'Geen e-mailapp geopend? Mail naar ' : 'No email app opened? Write to ';
  draftNotice.textContent = prompt + recipient;
}
enquiry.querySelector('button[type="submit"]').disabled = false;
enquiry.addEventListener('input', event => {
  event.target.setCustomValidity('');
  one('#draft-help').hidden = true;
});
enquiry.addEventListener('submit', event => {
  event.preventDefault();
  const {name, email, message} = enquiry.elements;
  if (!message.value.trim()) {
    message.setCustomValidity(isDutch() ? 'Vul uw bericht in.' : 'Enter a message.');
    message.reportValidity();
    return;
  }
  const subject = isDutch() ? 'Contact via fbadkoubeh.com' : 'Enquiry via fbadkoubeh.com';
  const body = [message.value.trim(), '', name.value.trim(), email.value.trim()].join('\r\n');
  draftHelp();
  window.location.href = composeTarget + '?subject=' + encodeURIComponent(subject) +
    '&body=' + encodeURIComponent(body);
});
one('.copy-contact').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(recipient);
    draftNotice.textContent = isDutch() ? 'E-mailadres gekopieerd.' : 'Email address copied.';
  } catch {
    draftHelp();
    const selection = window.getSelection();
    const range = document.createRange();
    const text = draftNotice.firstChild;
    range.setStart(text, text.length - recipient.length);
    range.setEnd(text, text.length);
    selection.removeAllRanges();
    selection.addRange(range);
  }
});

const filters = all('.filters button');
filters.forEach(button => button.addEventListener('click', () => {
  filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  all('.certificates a').forEach(item => {
    item.hidden = button.dataset.show !== 'all' && item.dataset.type !== button.dataset.show;
  });
  highlight();
}));
