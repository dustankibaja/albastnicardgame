import { getDeck } from './content.js';

const gallery = document.querySelector('.showcase');
const image = gallery.querySelector('.deck-image');
const views = [...gallery.querySelectorAll('.deck-views button')];
const toggle = document.querySelector('[data-lang]');
const captions = [
  ['Safari Edition box with three aces.', 'Boksi la Safari Edition na karata tatu za A.'],
  ['Three aces in black, red and blue.', 'Karata tatu za A, nyeusi, nyekundu na bluu.'],
  ['Black card back with Tanzanian wildlife.', 'Upande wa nyuma wenye picha za wanyama wa Tanzania.']
];
const strings = [...document.querySelectorAll('[data-sw]')].map(el => [el, el.textContent]);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let lang = 'en', item, selected = 0;
try { if (localStorage.getItem('albastini-lang') === 'sw') lang = 'sw'; } catch {}
const tr = (en, sw) => lang === 'sw' ? sw : en;

function showView(index) {
  selected = (index + views.length) % views.length;
  gallery.dataset.view = String(selected);
  views.forEach((button, i) => button.setAttribute('aria-pressed', String(i === selected)));
  document.querySelector('#view-caption').textContent = tr(...captions[selected]);
}
views.forEach((button, i) => button.addEventListener('click', () => showView(i)));
gallery.addEventListener('keydown', event => {
  if (event.altKey || event.metaKey || event.ctrlKey) return;
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  showView(selected + (event.key === 'ArrowRight' ? 1 : -1));
  if (views.includes(event.target)) views[selected].focus({ preventScroll: true });
});

let start = null, swiped = false;
image.addEventListener('pointerdown', e => {
  if (!e.isPrimary || e.button !== 0) return;
  swiped = false;
  start = { x: e.clientX, y: e.clientY, id: e.pointerId };
  image.setPointerCapture(e.pointerId);
});
image.addEventListener('pointerup', e => {
  if (start?.id !== e.pointerId) return;
  const dx = e.clientX - start.x, dy = e.clientY - start.y;
  start = null;
  swiped = Math.abs(dx) > 32 && Math.abs(dx) > Math.abs(dy);
  if (swiped) showView(selected + (dx < 0 ? 1 : -1));
});
image.addEventListener('pointercancel', () => { start = null; });
image.addEventListener('click', e => {
  if (!swiped || e.detail === 0) showView(selected + 1);
  swiped = false;
});
image.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || reduced.matches) return;
  const rect = image.getBoundingClientRect();
  image.style.setProperty('--tilt-y', ((e.clientX - rect.left) / rect.width - .5) * 16 + 'deg');
  image.style.setProperty('--tilt-x', (.5 - (e.clientY - rect.top) / rect.height) * 13 + 'deg');
});
image.addEventListener('pointerleave', () => {
  image.style.removeProperty('--tilt-x');
  image.style.removeProperty('--tilt-y');
});

function product() {
  const available = item?.availability === 'available';
  const description = document.querySelector('#product-description');
  const price = document.querySelector('#price');
  const stock = document.querySelector('#stock');
  description.textContent = (lang === 'sw' && item?.description_sw?.trim()) || item?.description?.trim() ||
    tr('Gather your friends and deal the first hand with the physical Albastini deck.',
       'Kusanya marafiki zako, gawanya karata za Albastini, muanze kucheza.');
  const amount = Number(item?.price_amount);
  const priced = available && Number.isFinite(amount) && amount > 0 && item.currency;
  price.hidden = !priced;
  price.textContent = priced ? item.currency + ' ' + amount.toLocaleString('en') : '';
  stock.textContent = available ? tr('Available', 'Zinapatikana')
    : item?.availability === 'unavailable' ? tr('Currently unavailable', 'Hazipatikani kwa sasa')
    : item?.availability === 'coming_soon' ? tr('Coming soon', 'Zinakuja hivi karibuni')
    : '';
  stock.parentElement.hidden = !stock.textContent;
  document.querySelector('#enquire').textContent = stock.textContent
    ? tr('Ask on Instagram', 'Tuandikie Instagram')
    : tr('Check availability', 'Uliza kama zipo');
}
function language() {
  document.documentElement.lang = lang;
  document.title = tr('Safari Edition — Albastini Shop', 'Safari Edition — Duka la Albastini');
  strings.forEach(([el, en]) => { el.textContent = tr(en, el.dataset.sw); });
  toggle.querySelector('span').textContent = lang.toUpperCase();
  toggle.setAttribute('aria-label', tr('Switch to Kiswahili', 'Badili kwenda Kiingereza'));
  image.setAttribute('aria-label', tr('Show next view', 'Onyesha picha inayofuata'));
  gallery.querySelector('.deck-views').setAttribute('aria-label', tr('Deck views', 'Picha za karata'));
  showView(selected);
  product();
}
toggle.addEventListener('click', () => {
  lang = tr('sw', 'en');
  try { localStorage.setItem('albastini-lang', lang); } catch {}
  language();
});
async function refresh() {
  try { item = await getDeck(); } catch { item = undefined; }
  product();
}
language();
refresh();
window.addEventListener('pageshow', e => { if (e.persisted) refresh(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
