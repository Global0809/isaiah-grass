import { c as onPageEvent, s as pageHasStarted } from './transition-events.CF8puATB.js';
import { n as mountHover } from './hover-pixel.Cearw6G-.js';
import { t as getPlayer } from './reproductor.K4RbChR4.js';
import { t as getReact } from './react.Cq4ubQsR.js';
import { t as consent } from './cookieConsentStore.CHgfkqpX.js';
import { t as getJSX } from './jsx-runtime.BiHbpIcm.js';

const { useEffect, useRef, useState } = getReact();
const { jsx, jsxs } = getJSX();
const links = [
  { label: 'Instagram', href: 'https://www.instagram.com/isaiahgmusic/', external: true },
  { label: 'About', href: '/isaiah-grass/about' },
  { label: 'Cookies', href: '/isaiah-grass/cookies' },
  { label: 'Privacy', href: '/isaiah-grass/privacy' },
];

function instagramIcon() {
  return jsxs('svg', {
    viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: '1.8',
    'aria-hidden': 'true', focusable: 'false',
    children: [
      jsx('rect', { x: '3', y: '3', width: '18', height: '18', rx: '5' }),
      jsx('circle', { cx: '12', cy: '12', r: '4.2' }),
      jsx('circle', { cx: '17.4', cy: '6.6', r: '1.1', fill: 'currentColor', stroke: 'none' }),
    ],
  });
}

function footerLink({ label, href, external }) {
  return jsx('a', {
    href, className: '_enlace_c07n7_199',
    'aria-label': external ? label : undefined,
    target: external ? '_blank' : undefined,
    rel: external ? 'noopener noreferrer' : undefined,
    children: external ? [
      jsx('span', { className: '_icono_c07n7_235', children: instagramIcon() }, 'icon'),
      jsx('span', { className: '_textoConIcono_c07n7_249', children: label }, 'label'),
    ] : label,
  }, href);
}

export default function Footer() {
  const footer = useRef(null);
  const [started, setStarted] = useState(false);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    if (!footer.current) return;
    const removeHover = mountHover(footer.current, { fuente: 'region' });
    const start = onPageEvent('page:started', () => setStarted(true));
    const leave = onPageEvent('page:leave', () => setStarted(false));
    const syncConsent = () => setHidden(!consent.hasConsentDecision);
    consent.hydrateFromStorage();
    setStarted(pageHasStarted());
    syncConsent();
    consent.on('change', syncConsent);
    getPlayer().connectDock();
    return () => {
      removeHover();
      start();
      leave();
      consent.off('change', syncConsent);
    };
  }, []);

  return jsxs('footer', {
    ref: footer, className: '_footer_c07n7_1', 'data-arrancado': started, 'data-hidden': hidden,
    children: [
      jsx('div', {
        className: '_mando_c07n7_40',
        children: jsx('button', {
          className: 'songs-trigger', type: 'button', 'data-songs-trigger': true,
          'aria-label': 'Background music', 'aria-pressed': 'false', children: 'Sound',
        }),
      }),
      jsxs('nav', {
        className: '_enlaces_c07n7_199', 'aria-label': 'Site links',
        children: [
          links.map(footerLink),
          jsx('p', { className: '_copyright_c07n7_258', children: 'Isaiah Grass · Concept' }),
        ],
      }),
    ],
  });
}
