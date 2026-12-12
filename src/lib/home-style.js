// Choose once per visit. SPA routing and the two renderers share this module,
// so StrictMode, tab switches and route remounts cannot roll a second time.
const key = 'voyra-home-style-v1';

function initialStyle() {
  const navigation = performance.getEntriesByType?.('navigation')[0]?.type;
  const internal = document.referrer.startsWith(location.origin + '/');
  try {
    const stored = JSON.parse(sessionStorage.getItem(key));
    const resume = navigation === 'back_forward' || (navigation === 'reload'
      ? stored?.manual
      : internal);
    if (resume && ['classic', 'coast'].includes(stored?.style)) return stored;
  } catch { /* Storage is optional. */ }
  return { style: Math.random() < 0.5 ? 'classic' : 'coast', manual: false };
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

export const classicLayers = [
  '/hero/voyra-person-skin-v3.webp',
  '/hero/voyra-person-body-v2.webp',
  '/hero/voyra-person-hair-v2.webp',
  '/hero/voyra-person-collar-v2.webp',
];

// Preload only the visible scene. A direct link to a tool needs neither hero.
if (!location.hash || location.hash === '#/' || location.hash.startsWith('#/?')) {
  let scene = 'day';
  try {
    if (localStorage.getItem('voyra-home-scene') === 'night') scene = 'night';
  } catch { /* Use the day scene. */ }
  const mobile = matchMedia('(max-width: 640px)').matches;
  const images = homeStyle === 'classic' ? classicLayers : [
    '/hero/coast-' + scene + (mobile ? '-mobile' : '') + '.webp',
  ];
  for (const href of images) {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    link.href = href;
    link.fetchPriority = href.includes('body') || homeStyle === 'coast' ? 'high' : 'auto';
    document.head.appendChild(link);
  }
}
