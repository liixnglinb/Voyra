import React, { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react';
import '../styles/edition-scenes.css';

// Vite emits one small illustration module per theme. Nothing imports those
// modules until a card actually approaches the scroll viewport.
const drawings = import.meta.glob('./edition-scenes/*.jsx');
const scenes = Object.fromEntries(Object.entries(drawings).map(([path, load]) => [
  path.split('/').at(-1).slice(0, -4).toLowerCase(), lazy(load),
]));

export default function EditionScene({ themeId, card, demo }) {
  const placeholder = useRef(null);
  const [entered, setEntered] = useState(false);
  const Scene = scenes[themeId];
  useLayoutEffect(() => {
    const stage = placeholder.current;
    if (!stage) return;
    if (!('IntersectionObserver' in window)) {
      setEntered(true);
      return;
    }
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      setEntered(true);
    }, { rootMargin: '140px' });
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);
  const hint = <span ref={placeholder} className="es-waiting" aria-hidden="true" />;
  return entered && Scene ? <Suspense fallback={hint}><Scene card={card} demo={demo} /></Suspense> : hint;
}
