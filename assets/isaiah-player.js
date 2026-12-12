import { t as consent } from '../_astro/cookieConsentStore.CHgfkqpX.js';

const tracks = [
  'https://klubjumpers.com/wp-content/uploads/2026/09/ISAIAH-GRASS-Comin-For-Ya-Klubjumpers-Remix-feat.-Klubjumpers.mp3',
  'https://klubjumpers.com/wp-content/uploads/2026/08/ISAIAH-GRASS-Wherever-You-Are-KlubJumpers-Remix-feat.-KlubJumpers.mp3',
];
const events = new EventTarget();
const audio = new Audio();
audio.preload = 'none';
audio.volume = .58;

const quietKey = 'isaiah-quiet-entry';
let quiet = false;
try { quiet = sessionStorage.getItem(quietKey) === 'true'; } catch {}
export const mix = { musica: 1, efectos: quiet ? 0 : 1 };

let status = 'inactive';
let selected = 0;
let attempt = 0;
let skipNextEntrance = false;

export function subscribe(type, callback) {
  events.addEventListener(type, callback);
  return () => events.removeEventListener(type, callback);
}

function getIsPaused() { return status !== 'playing'; }
function getEstadoVolumen() { return { nivel: quiet ? 0 : 1, muteado: quiet, deviceVolume: true }; }

function render() {
  const control = document.querySelector('[data-songs-trigger]');
  if (!control) return;
  control.setAttribute('aria-pressed', String(status === 'playing'));
  control.dataset.playbackState = status;
  const live = document.querySelector('[data-songs-status]');
  if (live) live.textContent = {
    loading: 'Starting background music.',
    blocked: 'Select Sound to start background music.',
    error: 'Background music is unavailable. Select Sound to try again.',
  }[status] ?? '';
}

function update(nextStatus) {
  if (status === nextStatus) return;
  status = nextStatus;
  render();
  events.dispatchEvent(new CustomEvent('musica:playstate', { detail: getIsPaused() }));
}

function setQuiet(value) {
  quiet = value;
  mix.efectos = value ? 0 : 1;
  try { sessionStorage.setItem(quietKey, String(value)); } catch {}
  events.dispatchEvent(new CustomEvent('musica:volumen', { detail: getEstadoVolumen() }));
}

function start() {
  if (status === 'playing' || status === 'loading') return;
  const preferences = consent.value;
  if (!preferences.media) consent.savePreferences({ ...preferences, media: true });
  setQuiet(false);
  if (audio.src !== tracks[selected] || audio.error) audio.src = tracks[selected];
  const current = ++attempt;
  update('loading');
  // Keep play() in the trusted switch or Sound button event for Safari and Chrome.
  audio.play().catch(error => {
    if (current !== attempt) return;
    update(error.name === 'NotAllowedError' ? 'blocked' : 'error');
  });
}

function pause() {
  if (status !== 'playing' && status !== 'loading') return;
  attempt++;
  audio.pause();
  update('paused');
}

function stop() {
  attempt++;
  update('inactive');
  if (!audio.hasAttribute('src')) return;
  audio.pause();
  audio.removeAttribute('src');
  audio.load();
  selected = 0;
}

function quietEntrance() {
  skipNextEntrance = true;
  queueMicrotask(() => { skipNextEntrance = false; });
  setQuiet(true);
  stop();
  if (!consent.hasConsentDecision) consent.rejectAll();
}

function toggle() {
  if (status === 'playing' || status === 'loading') pause();
  else start();
}

audio.addEventListener('playing', () => {
  if (consent.value.media && !audio.paused) update('playing');
});
audio.addEventListener('pause', () => {
  if (audio.paused && !audio.ended && status === 'playing') update('paused');
});
audio.addEventListener('error', () => {
  if (audio.hasAttribute('src') && audio.error) update('error');
});
audio.addEventListener('ended', () => {
  if (status !== 'playing' || !consent.value.media) return;
  selected = (selected + 1) % tracks.length;
  update('paused');
  start();
});

const controls = {
  connectDock: render,
  desbloquear: () => { if (!skipNextEntrance) start(); },
  fundirEntrada() {},
  precargar() {},
  prepararEntrada() {},
  pause,
  silenciar: quietEntrance,
  getEstadoVolumen,
};
export const getPlayer = () => controls;

consent.hydrateFromStorage();
consent.on('change', ({ media }) => { if (!media) stop(); });
document.addEventListener('click', event => {
  if (event.target.closest?.('[data-songs-trigger]')) toggle();
});
