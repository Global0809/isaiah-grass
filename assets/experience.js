import { t as preferences } from '../_astro/cookieConsentStore.CHgfkqpX.js';
import { t as music } from '../_astro/reproductor.K4RbChR4.js';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let disposeEntrance = () => {};

function installEntrance() {
  disposeEntrance();
  if (location.pathname !== '/isaiah-grass/') return;
  const root = document.documentElement;
  const entry = document.querySelector('[data-intro-entrar]');
  const canvas = document.querySelector('#webgl-canvas');
  const loadingFailure = document.querySelector('[data-carga-fallida]');
  const footer = document.querySelector('footer[data-arrancado]');
  const fallback = Object.assign(document.createElement('a'), {
    className: 'explore-without-3d',
    href: '/isaiah-grass/explore/',
    textContent: 'Explore without 3D',
    hidden: true,
  });
  const error = document.createElement('section');
  error.className = 'experience-error';
  error.hidden = true;
  error.innerHTML = '<h1>Isaiah Grass</h1><p>The 3D tunnel could not start on this device.</p><a href="/isaiah-grass/explore/">Explore music and gallery</a>';
  document.body.append(fallback, error);
  root.classList.add('isaiah-home');
  let delayed = false;
  let lost = false;
  const update = () => {
    const failed = lost || root.classList.contains('no-webgl');
    const entered = footer?.dataset.arrancado === 'true';
    const needsRetry = loadingFailure?.hidden === false;
    error.hidden = !failed;
    fallback.hidden = failed || entered || !(reducedMotion.matches || needsRetry || (delayed && entry?.hidden));
  };
  const onLoss = () => { lost = true; update(); };
  const onRestore = () => { lost = false; update(); };
  const observer = new MutationObserver(update);
  for (const item of [root, entry, loadingFailure, footer]) {
    if (item) observer.observe(item, { attributes: true, attributeFilter: ['hidden', 'class', 'data-arrancado'] });
  }
  const timer = setTimeout(() => { delayed = true; update(); }, 10000);
  reducedMotion.addEventListener('change', update);
  canvas?.addEventListener('webglcontextlost', onLoss);
  canvas?.addEventListener('webglcontextrestored', onRestore);
  update();
  disposeEntrance = () => {
    clearTimeout(timer);
    observer.disconnect();
    reducedMotion.removeEventListener('change', update);
    canvas?.removeEventListener('webglcontextlost', onLoss);
    canvas?.removeEventListener('webglcontextrestored', onRestore);
    fallback.remove();
    error.remove();
    root.classList.remove('isaiah-home');
  };
}

function syncVideo(details) {
  const slot = details.querySelector('.artist-video-slot');
  if (!details.open) {
    slot.replaceChildren();
    return;
  }
  if (preferences.value.media) {
    if (slot.querySelector('iframe')) return;
    music().pause();
    const iframe = document.createElement('iframe');
    iframe.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(details.dataset.artistVideo) + '?rel=0';
    iframe.title = 'Isaiah Grass official music video';
    iframe.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    slot.replaceChildren(iframe);
    return;
  }
  const button = Object.assign(document.createElement('button'), {
    type: 'button', textContent: 'Allow external media',
  });
  button.addEventListener('click', () => preferences.configure());
  slot.replaceChildren(button);
}

document.addEventListener('toggle', event => {
  if (event.target.matches?.('details[data-artist-video]')) syncVideo(event.target);
}, true);
preferences.hydrateFromStorage();
preferences.on('change', () => document.querySelectorAll('details[data-artist-video][open]').forEach(syncVideo));
document.addEventListener('astro:before-swap', () => disposeEntrance());
document.addEventListener('astro:page-load', () => {
  installEntrance();
  music().connectDock();
});
installEntrance();
music().connectDock();
