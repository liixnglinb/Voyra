// Choose once per visit. SPA routing and all homepage renderers share this module,
// so StrictMode, tab switches and route remounts cannot roll a second time.
import { homeStyles, editionImage } from './home-themes';
export { homeStyles };

const key = 'voyra-home-style-v1';
const ids = Object.keys(homeStyles);
const isHome = !location.hash || location.hash === '#/' || location.hash.startsWith('#/?');

export function drawStyle(exclude) {
  const choices = ids.filter(id => id !== exclude);
  return choices[Math.floor(Math.random() * choices.length)] ?? ids[0];
}

function initialStyle() {
  // Consume a shared preview once. Keeping a search string here would turn
  // the HashRouter card links into full document navigations.
  const url = new URL(location.href);
  const linkedStyle = url.searchParams.get('style');
  if (isHome && ids.includes(linkedStyle)) {
    url.searchParams.delete('style');
    history.replaceState(history.state, '', url);
    return { style: linkedStyle, manual: true };
  }
  const navigation = performance.getEntriesByType?.('navigation')[0]?.type;
  const internal = document.referrer.startsWith(location.origin + '/');
  try {
    const stored = JSON.parse(sessionStorage.getItem(key));
    const resume = navigation === 'back_forward' || (navigation === 'reload'
      ? stored?.manual
      : internal);
    if (resume && ids.includes(stored?.style)) return stored;
  } catch { /* Storage is optional. */ }
  return { style: drawStyle(), manual: false };
}

function apply(selection) {
  document.documentElement.dataset.voyraStyle = selection.style;
  try { sessionStorage.setItem(key, JSON.stringify(selection)); } catch { /* In-memory choice still works. */ }
  return selection.style;
}

export let homeStyle = apply(initialStyle());

export function chooseStyle(style) {
  homeStyle = apply({ style, manual: true });
}

const classicLayers = [
  '/hero/voyra-person-skin-v3.webp',
  '/hero/voyra-person-body-v2.webp',
  '/hero/voyra-person-hair-v2.webp',
  '/hero/voyra-person-collar-v2.webp',
];

function heroImages(style) {
  if (style === 'classic') return classicLayers;
  const mobile = matchMedia('(max-width: 640px)').matches;
  if (style === 'ink') return [mobile ? '/hero/voyra-ink-mobile.webp' : '/hero/voyra-ink.webp'];
  if (style !== 'coast') return [editionImage(style, mobile)];
  let scene = 'day';
  try {
    if (localStorage.getItem('voyra-home-scene') === 'night') scene = 'night';
  } catch { /* Use the day scene. */ }
  return ['/hero/coast-' + scene + (mobile ? '-mobile' : '') + '.webp'];
}

// Only hint the initial scene. Later draws decode the incoming art during the
// dial animation without accumulating preload links or retaining old Images.
function preloadStyle(style) {
  const images = heroImages(style);
  for (const href of images) {
    if (document.head.querySelector('link[rel=preload][href="' + href + '"]')) continue;
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    link.href = href;
    link.fetchPriority = href.includes('body') || style !== 'classic' ? 'high' : 'auto';
    link.onload = link.onerror = () => link.remove();
    document.head.appendChild(link);
  }
}

export function prepareStyle(style) {
  return Promise.all(heroImages(style).map(src => {
    const image = new Image();
    image.fetchPriority = 'high';
    image.src = src;
    return image.decode?.().catch(() => {});
  }));
}

if (isHome) {
  preloadStyle(homeStyle);
}
