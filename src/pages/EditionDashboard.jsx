import React, { useState } from 'react';
import { ArrowDown, Github } from 'lucide-react';
import CoastDashboard from './CoastDashboard';
import EditionOrnaments from '../components/EditionOrnaments';
import EditionScene from '../components/EditionScene';
import { editionImage } from '../lib/home-themes';
import cards from '../styles/edition-cards.css?inline';
import gallery from '../styles/edition-gallery.css?inline';
import '../styles/edition-hero.css';

export const editionCSS = cards + gallery;

// Each print has its own lettering and portrait. A responsive art layer keeps
// the lighting between them continuous. The masthead, credits, scroll cue and
// links are HTML and reflow independently from the original composition.
function EditionHero({ themeId, stylePicker, github, onHome, onExplore }) {
  const [painted, setPainted] = useState(false);
  const sky = themeId === 'sky';
  return <section className="edition-hero" aria-label="Voyra" data-painted={painted}>
    <header className="vr-top">
      <a className="vr-brand" href="#/" aria-label="Voyra 主页" onClick={onHome}>VOYRA<sup>®</sup></a>
      {stylePicker}
      <a className="vr-github" href={github} target="_blank" rel="noopener noreferrer" aria-label="GitHub（新标签页）">
        <Github size={18} strokeWidth={1.8} /><span>{github.replace('https://', '')}</span>
      </a>
    </header>
    <div className="edition-composition">
      <div className="edition-canvas">
        <picture>
          <source media="(max-width: 640px)" srcSet={editionImage(themeId, true)} />
          <img className="edition-art" alt="" width="16" height="9" fetchpriority="high"
            ref={image => { if (image?.complete && image.naturalWidth && !painted) setPainted(true); }}
            src={editionImage(themeId)} onLoad={() => setPainted(true)} onError={() => setPainted(false)} />
        </picture>
        <h1 lang="en" aria-label="Voyra makes ideas useful.">Voyra<br />makes<br />ideas<br />useful.</h1>
      </div>
      <EditionOrnaments themeId={themeId} />
      <div className="edition-credits">
        {sky && <p lang="ja">アイデアを、もっと身近で、役に立つものに。</p>}
        <div className="edition-signature">
          <span>2026 EDITION</span><strong>帅帅你阿历</strong><small>PERSONAL TOOLS / AI / OPEN-SOURCE</small>
        </div>
        <button className="edition-explore" type="button" onClick={onExplore}>
          <ArrowDown size={16} strokeWidth={1.8} aria-hidden="true" />向下探索{sky && <span> / SCROLL DOWN</span>}
        </button>
      </div>
    </div>
    <div className="edition-rail" aria-hidden="true"><i />00</div>
  </section>;
}

export default function EditionDashboard({ styleId, ...props }) {
  // Resolve the ornament and the picture in the same frame, even with the
  // HTTP cache disabled. Custom properties remain inert until actually used.
  const prints = {
    '--print-wide': 'url("' + editionImage(styleId) + '")',
    '--print-small': 'url("' + editionImage(styleId, true) + '")',
  };
  return <CoastDashboard {...props} themeId={styleId} Hero={EditionHero} Scene={EditionScene}
    prints={prints} marginArt={<EditionOrnaments themeId={styleId} margin />} />;
}
