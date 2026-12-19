import React from 'react';
import '../styles/edition-details.css';

// Regions are in the common 2048 x 1152 design space. The real texture is
// supplied by the responsive picture selection. Each hinge is a tiny layer,
// so the figure's face, hands, legs and the framing stay completely still.
const parts = {
  sky: [
    ['cumulus', 1362, 95, 497, 310],
    ['fringe', 1210, 189, 147, 115],
    ['cuff-left', 1165, 376, 77, 125],
    ['cuff-right', 1336, 370, 73, 128],
    ['tail-left', 1173, 487, 65, 134],
    ['tail-right', 1274, 479, 90, 159],
  ],
  jade: [
    ['far-ridge', 105, 334, 493, 383],
    ['near-ridge', 1447, 409, 525, 431],
    ['canopy', 1585, 0, 437, 401],
  ],
  clay: [['fringe', 1221, 194, 126, 95]],
  studio: [['fringe', 1431, 156, 154, 115], ['ribbon', 1477, 343, 63, 96]],
  bricks: [['stud', 1170, 318, 42, 44], ['stud', 1396, 713, 46, 48]],
  brass: [['sprocket', 1084, 895, 57, 55], ['lamp', 1340, 466, 35, 58], ['lamp', 1485, 466, 35, 58]],
  neon: [['tube', 605, 495, 440, 184], ['pulse', 1080, 768, 43, 42]],
  prism: [['spark', 1442, 396, 64, 64], ['spark', 773, 658, 62, 62], ['spark', 1772, 160, 87, 87]],
  holo: [['lightfield', 1092, 875, 375, 125], ['readout', 1175, 218, 225, 712]],
};

const percent = n => n * 100 + '%';
function region([,x,y,w,h]) {
  return {
    left: percent(x/2048), top: percent(y/1152), width: percent(w/2048), height: percent(h/1152),
    '--swatch-size': percent(2048/w) + ' ' + percent(1152/h),
    '--swatch-origin': percent(x/(2048-w)) + ' ' + percent(y/(1152-h)),
  };
}

export default function EditionDetails({ themeId }) {
  return <div className="ed-parts">
    {parts[themeId]?.map((part,i) => <span key={i} className={'ed-part ep-' + part[0]} style={region(part)} />)}
    {themeId === 'sky' && <svg className="ep-locks" viewBox="0 0 160 100" fill="#393539">
      <path d="M61 20Q35 35 19 19Q31 38 49 29Z" fill="#79675a" />
      <path d="M39 37Q27 58 8 61Q21 64 34 54Z" fill="#5e5049"/>
      <path d="M111 36Q124 57 151 55Q137 61 122 52Z"/>
      <path d="M89 22Q77 10 68 4Q84 9 95 23" />
    </svg>}
  </div>;
}
