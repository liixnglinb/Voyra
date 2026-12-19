import React from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { toHashUrl } from '../lib/hash-url';
import { openCard } from './CardLoading';
import ClassicScene from './ClassicScene';

export default function ClassicCard({ card, index }) {
  const { id, external, staticPage, name, href, cta } = card;
  // Keep both clauses intact even when a line could fit a few more characters.
  const summary = (card.summary || card.desc).replace('，', '，\n');
  const Arrow = external ? ArrowUpRight : ArrowRight;

  return (
    <div className="vc-slot" style={{ '--vc-delay': index * 55 + 'ms' }}>
      <a
        className="vc-card"
        data-voyra-card
        data-card-id={id}
        onClick={event => openCard(event, card)}
        href={external || staticPage ? href : toHashUrl(href)}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
        aria-label={name + '：' + cta + (external ? '（新标签页）' : '')}
      >
        <div className="vc-art" aria-hidden="true">
          <ClassicScene card={card} />
        </div>
        <div className="vc-copy">
          <div className="vc-label"><span>{card.seq}</span>{card.no.split('/').at(-1).trim()}</div>
          <h2>{name}</h2>
          <p>{summary}</p>
          <span className="vc-action">{cta}<Arrow size={17} strokeWidth={2.1} aria-hidden="true" /></span>
        </div>
      </a>
    </div>
  );
}
