const lightbox = document.getElementById('lightbox');
const view = document.getElementById('view');
const image = document.getElementById('large');
const compare = document.getElementById('compare');
const zoom = document.getElementById('zoom');
let current, partner;

function showPage(source) {
  current = source;
  image.src = current.src;
  image.alt = current.alt;
  const row = current.closest('tr');
  partner = row && Array.from(row.querySelectorAll('img')).find(item => item !== current);
  compare.hidden = !partner || Boolean(row.closest('details'));
  if (!compare.hidden) {
    compare.textContent = current.closest('td').cellIndex === 0 ? 'Show published' : 'Show draft';
  }
}
function toggleSize() {
  const full = view.classList.toggle('zoom');
  zoom.textContent = full ? 'Fit page' : 'Full size';
  view.scrollTop = 0;
  view.scrollLeft = Math.max(0,(view.scrollWidth-view.clientWidth)/2);
}
document.querySelectorAll('a[data-zoom]').forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();
    view.classList.remove('zoom');
    zoom.textContent = 'Full size';
    showPage(document.getElementById(link.dataset.zoom));
    lightbox.showModal();
    view.scrollTo(0,0);
  });
});
compare.addEventListener('click', () => showPage(partner));
lightbox.addEventListener('keydown', event => {
  if (!compare.hidden && ['ArrowLeft','ArrowRight'].includes(event.key) && !view.classList.contains('zoom')) {
    event.preventDefault();
    showPage(partner);
  }
});
zoom.addEventListener('click', toggleSize);
image.addEventListener('click', toggleSize);
document.getElementById('close').addEventListener('click', () => lightbox.close());
