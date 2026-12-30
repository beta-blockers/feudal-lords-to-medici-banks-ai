'use strict';

const $ = id => document.getElementById(id);
const { rows, spreads } = JSON.parse($('book').textContent);
const total = rows.length;
const canvas = $('canvas');
const art = $('art');
const page = $('page');
const landscape = matchMedia('(min-width: 700px) and (min-aspect-ratio: 1/1)');
const pad = n => String(n).padStart(2, '0');
const clamp = n => Math.min(total, Math.max(1, n));
const jump = () => clamp(Number(location.hash.match(/^#(\d+)$/)?.[1]) || 1);
const pair = n => landscape.matches && spreads.find(start => start === n || start + 1 === n);
const file = n => pair(n) ? 'spreads/' + pad(pair(n)) + '.jpg' : 'pages/' + pad(n) + '.jpg';
let first, last, touch, prefetch;

function fit() {
  canvas.classList.remove('large');
  art.setAttribute('aria-label', 'Enlarge page');
  canvas.scrollTo(0, 0);
}

function show() {
  fit();
  const n = jump();
  first = pair(n) || n;
  last = pair(n) ? first + 1 : first;
  const path = file(n);
  const label = pad(first) + (last > first ? '–' + pad(last) : '') + ' / ' + total;
  const sheet = rows.slice(first - 1, last);
  if (page.getAttribute('src') !== path) page.src = path;
  art.setAttribute('href', path);
  page.alt = sheet.map(row => row.title).join(' · ');
  $('transcript').textContent = sheet.flatMap(row => [row.title, row.desc, ...row.words]).filter(Boolean).join('\n');
  $('count').textContent = label;
  $('prev').disabled = first === 1;
  $('next').hidden = last === total;
  $('endlink').hidden = last !== total;
  $('scrub').value = n;
  $('scrub').setAttribute('aria-valuetext', label);
  if (last < total) {
    prefetch = new Image();
    prefetch.fetchPriority = 'low';
    prefetch.src = file(last + 1);
  }
}

// Keep the page in the URL while letting Back return directly to the shelf.
function go(n) {
  const target = clamp(n);
  if (target === jump()) return;
  history.replaceState(null, '', '#' + target);
  show();
}

function zoom(event) {
  if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  event.preventDefault();
  if (canvas.classList.contains('large')) return fit();
  const rect = page.getBoundingClientRect();
  if (!rect.width || !page.naturalWidth) return;
  const fraction = x => Math.max(0, Math.min(1, x));
  const x = event.detail ? fraction((event.clientX - rect.left) / rect.width) : .5;
  const y = event.detail ? fraction((event.clientY - rect.top) / rect.height) : 0;
  const width = Math.max(page.naturalWidth, rect.width * 1.65);
  page.style.setProperty('--zoom-width', Math.ceil(width) + 'px');
  canvas.classList.add('large');
  art.setAttribute('aria-label', 'Fit page to screen');
  canvas.scrollTo(x * canvas.scrollWidth - canvas.clientWidth / 2, y * canvas.scrollHeight - canvas.clientHeight / 2);
}

art.addEventListener('click', zoom);
$('prev').onclick = () => go(first - 1);
$('next').onclick = () => go(last + 1);
$('scrub').onchange = e => go(Number(e.target.value));
document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === 'Escape') return fit();
  if (event.target === $('scrub')) return;
  switch (event.key) {
    case 'ArrowLeft': go(first - 1); break;
    case 'ArrowRight': go(last + 1); break;
    case 'Home': go(1); break;
    case 'End': go(total); break;
    default: return;
  }
  event.preventDefault();
});

art.addEventListener('touchstart', event => {
  touch = event.touches.length === 1 && !canvas.classList.contains('large') ? event.touches[0] : null;
}, { passive: true });
art.addEventListener('touchend', event => {
  if (!touch || event.touches.length || window.visualViewport?.scale > 1) return;
  const dx = event.changedTouches[0].clientX - touch.clientX;
  const dy = event.changedTouches[0].clientY - touch.clientY;
  if (Math.abs(dx) > 48 && Math.abs(dx) > 1.6 * Math.abs(dy)) go(dx < 0 ? last + 1 : first - 1);
  touch = null;
}, { passive: true });
art.addEventListener('touchcancel', () => { touch = null; });
landscape.addEventListener('change', show);
window.addEventListener('hashchange', show);
show();
