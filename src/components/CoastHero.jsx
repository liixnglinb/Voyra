import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Github, Moon, Sun } from 'lucide-react';
import day from '../assets/home/coast-day.webp';
import nightSky from '../assets/home/coast-night.webp';
import dayMobile from '../assets/home/coast-day-mobile.webp';
import nightMobile from '../assets/home/coast-night-mobile.webp';
import '../styles/coast-motion.css';

export function VoyraMark() {
  return <svg className="vr-mark" aria-hidden="true" width="40" height="34" viewBox="0 0 44 36" fill="currentColor">
    <path d="M1 5.3c-.4-1 .4-2 1.5-1.7l11.2 3.2c1.5.5 2.5 1.3 3.1 2.7l3.2 7.8-6.3 10.1L1 5.3Z" />
    <path d="m15.3 30.1 11.3-22a5 5 0 0 1 3.2-2.6l12.3-4.2c1-.3 1.8.7 1.2 1.6L22.1 33c-1.6 2.1-4.7 1.9-6-.5l-.8-2.4Z" />
  </svg>;
}

// Two asynchronous bands of filtered noise create surf without loading an audio track.
function makeSurf() {
  const context = new AudioContext();
  const volume = context.createGain();
  volume.gain.value = 0;
  volume.connect(context.destination);
  for (const [frequency, period, pan] of [[430, 10.4, -.52], [1200, 7.3, .52]]) {
    const buffer = context.createBuffer(1, context.sampleRate * 6, context.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = frequency;
    const wave = context.createGain();
    wave.gain.value = .5;
    const tide = context.createOscillator();
    const depth = context.createGain();
    tide.frequency.value = 1 / period;
    depth.gain.value = .33;
    tide.connect(depth).connect(wave.gain);
    const stereo = context.createStereoPanner();
    stereo.pan.value = pan;
    source.connect(filter).connect(wave).connect(stereo).connect(volume);
    tide.start();
    source.start();
  }
  volume.gain.setTargetAtTime(.31, context.currentTime, .38);
  return context;
}

function SurfSwitch() {
  const audio = useRef(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const stop = () => {
      audio.current?.close();
      audio.current = null;
    };
    const onHide = () => {
      if (document.hidden) {
        stop();
        setPlaying(false);
      }
    };
    document.addEventListener('visibilitychange', onHide);
    return () => { document.removeEventListener('visibilitychange', onHide); stop(); };
  }, []);
  if (!window.AudioContext || !window.AudioContext.prototype.createStereoPanner) return null;
  const toggle = () => {
    if (audio.current) {
      audio.current.close();
      audio.current = null;
    } else {
      audio.current = makeSurf();
    }
    setPlaying(Boolean(audio.current));
  };
  const label = playing ? '关闭海浪声' : '听海浪声';
  return <button className="vr-icon-button vr-surf" type="button" onClick={toggle} aria-label={label} title={label} aria-pressed={playing}>
    <span aria-hidden="true">{[8, 15, 21, 13, 7].map((height, i) =>
      <i key={height} style={{ height, animationDelay: (-i * .21) + 's' }} />
    )}</span>
  </button>;
}

function Panorama({ scene, active, onReady }) {
  return <picture className={'vr-coast' + (active ? ' is-ready' : '')} aria-hidden="true">
    <source media="(max-width: 640px)" srcSet={'/hero/coast-' + scene + '-mobile.webp'} />
    <img alt="" fetchpriority="high" src={'/hero/coast-' + scene + '.webp'}
      onLoad={onReady} draggable="false" />
  </picture>;
}

function Seabreeze() {
  return <div className="ed-decor coast-air" aria-hidden="true">
    <div className="coast-flock">
      {[0, 1, 2].map(i => <svg key={i} viewBox="0 0 72 34" fill="currentColor">
        <g className="coast-wing">
          <path d="M36 18 21 6Q10 5 1 12L18 10 33 22Z" />
          <path d="M36 18 51 6Q62 5 71 12L54 10 39 22Z" />
          <path d="M1 12Q6 7 15 6L12 11ZM71 12Q66 7 57 6L60 11Z" fill="#284579" />
        </g>
        <path d="M30 21Q33 11 39 18L44 25 37 23 33 25Z" />
      </svg>)}
    </div>
    <i className="coast-meteor" />
    <svg className="coast-glints" viewBox="0 0 520 42" preserveAspectRatio="none" fill="currentColor">
      <g>
        <path d="M14 26H40L20 28ZM63 12H103L90 14ZM134 23H158L152 25ZM217 14H243L225 16ZM297 28H343L318 30ZM384 11H418L398 13Z" />
        <path d="M107 11Q108 21 116 21Q108 22 107 31Q106 22 97 21Q106 21 107 11M418 13Q419 20 426 21Q419 22 418 30Q417 22 410 21Q417 20 418 13" />
      </g>
      <g>
        <path d="M41 19H61L52 21ZM89 34H131L108 36ZM177 9H197L188 11ZM241 29H258L251 31ZM348 18H386L373 20ZM432 25H458L442 27Z" />
        <path d="M193 11Q194 19 202 19Q194 20 193 29Q192 20 184 19Q192 19 193 11M319 0Q320 9 329 10Q320 11 319 19Q318 11 309 10Q318 9 319 0" />
      </g>
    </svg>
  </div>;
}

export default function CoastHero({ stylePicker, night, onTheme, onExplore, onHome, github }) {
  // Request the second scene only after the visitor switches themes.
  const [ready, setReady] = useState({});
  const scene = night ? 'night' : 'day';
  const themeLabel = night ? '切换到日景' : '切换到夜景';
  return <section className="vr-hero-shell" aria-label="Voyra">
    <picture className="vr-coast vr-coast-preview" aria-hidden="true">
      <source media="(max-width: 640px)" srcSet={night ? nightMobile : dayMobile} />
      <img src={night ? nightSky : day} alt="" draggable="false" />
    </picture>
    {['day', 'night'].map(name => (name === scene || ready[name]) &&
      <Panorama key={name} scene={name} active={ready[name] && name === scene}
        onReady={() => setReady(prev => ({ ...prev, [name]: true }))} />
    )}
    <Seabreeze />
    <div className="vr-hero-inner vr-container">
      <header className="vr-top">
        <a href="#/" aria-label="Voyra 主页" className="vr-brand" onClick={onHome}>
          <VoyraMark />Voyra
        </a>
        {stylePicker}
        <div className="vr-actions">
          <SurfSwitch />
          <button title={themeLabel} aria-label={themeLabel} type="button" className="vr-icon-button vr-theme"
            onClick={onTheme}>
            {night ? <Sun size={21} /> : <Moon size={20} />}
          </button>
          <a href={github} target="_blank" rel="noopener noreferrer" className="vr-github" aria-label="GitHub（新标签页）">
            <Github size={18} strokeWidth={2.1} /><span>GitHub</span><ArrowUpRight size={15} />
          </a>
        </div>
      </header>
      <div className="vr-hero">
        <h1 lang="en" aria-label="Voyra makes ideas useful.">
          <span>Voyra makes</span>
          <span><em>ideas<svg viewBox="0 0 235 17" preserveAspectRatio="none" aria-hidden="true">
            <path fill="currentColor" d="M2 13C51 1 143-3 228 6c8 1 8 4 1 4C145 5 94 5 7 17c-4 .6-10-2-5-4Z" />
          </svg></em> useful.</span>
        </h1>
        <p>我是帅帅你阿历，<wbr />把日常灵感做成趁手的工具。</p>
        <button className="vr-explore" type="button" onClick={onExplore}>
          <ArrowDown size={17} strokeWidth={2.2} />探索作品
        </button>
      </div>
    </div>
  </section>;
}
