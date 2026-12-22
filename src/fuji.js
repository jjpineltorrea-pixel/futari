// Fuji-chan, invitada desde su propia app.
// Dibujos en SVG: el Fuji, sus complementos, los compañeros, el paisaje y los personajes.

// Estilo v2: contorno oscuro, cara en sombra, brillos, ojos con reflejo y animaciones (parpadeo, bote).
const SKIN = {
  classic: { a: '#5b8fe0', b: '#3f6fc4', line: '#1c2a55', hl: '#8fb6f2', snow: '#ffffff', ss: '#cfe0fa', cheek: '#ff8fab' },
  sunset: { a: '#f08d7e', b: '#c9607a', line: '#5a1f33', hl: '#ffc1b0', snow: '#ffe6cf', ss: '#f6caa8', cheek: '#ff5f86' },
  night: { a: '#4a58b0', b: '#2c3580', line: '#12163d', hl: '#7b88d8', snow: '#dfe6ff', ss: '#b7c3f0', cheek: '#c58cff' },
  autumn: { a: '#e0823f', b: '#b45726', line: '#4f2110', hl: '#f6b27a', snow: '#fff2db', ss: '#f0d6ae', cheek: '#ff7a5c' },
  sakura: { a: '#f2a7c3', b: '#d47a9e', line: '#6b2a47', hl: '#ffd3e3', snow: '#fff4f9', ss: '#f7d2e2', cheek: '#ff5f97' },
};
const INK = '#1c1c2e';

// Ojos redondos con reflejo (parpadean). r = tamaño.
const eyePair = (x1, x2, y, rx = 7, ry = 9, look = 0) => `<g class="blink">${[x1, x2].map((x) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${INK}"/><circle cx="${x + 2.5 + look}" cy="${y - ry * 0.45}" r="${rx * 0.42}" fill="#fff"/><circle cx="${x - 2 + look}" cy="${y + ry * 0.45}" r="${rx * 0.2}" fill="#fff"/>`).join('')}</g>`;
const smile = (cx, y, w = 10) => `<path d="M${cx - w} ${y}Q${cx} ${y} ${cx + w} ${y}Q${cx + w * 0.8} ${y + w * 1.2} ${cx} ${y + w * 1.2}Q${cx - w * 0.8} ${y + w * 1.2} ${cx - w} ${y}Z" fill="${INK}"/><path d="M${cx - w * 0.6} ${y + w * 0.8}Q${cx} ${y + w * 0.3} ${cx + w * 0.6} ${y + w * 0.8}Q${cx} ${y + w * 1.25} ${cx - w * 0.6} ${y + w * 0.8}Z" fill="#ff7b93"/>`;

let uid = 0;

// mood: happy | wink | cool | kawaii | cheer | sad | think | sleep
export function fujiSVG({ skin = 'classic', acc = 'none', comp = 'none', face = 'happy', mood = null, size = 200, cls = '' } = {}) {
  const p = SKIN[skin] || SKIN.classic;
  const m = mood || face;
  const L = p.line;
  const arc = (x, up = true) => `<path d="M${x - 7} ${up ? 105 : 101}q7 ${up ? -10 : 8} 14 0" stroke="${INK}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
  const eyes = {
    happy: eyePair(84, 116, 103),
    cheer: arc(84) + arc(116),
    wink: `<g class="blink"><ellipse cx="84" cy="103" rx="7" ry="9" fill="${INK}"/><circle cx="86.5" cy="99" r="3" fill="#fff"/></g>${arc(116)}`,
    cool: eyePair(84, 116, 103),
    kawaii: eyePair(84, 116, 102, 8.5, 10.5) + `<path d="M140 92l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fff"/>`,
    sad: eyePair(84, 116, 105, 6, 7.5) + `<path d="M74 97l14-5M126 97l-14-5" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><path d="M124 112q4 9 0 12q-5-3 0-12z" fill="#7cc6ff" stroke="#3d8fd1" stroke-width="1.2"/>`,
    think: eyePair(84, 116, 103, 7, 9, 2) + `<path d="M108 88l14-4" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`,
    sleep: arc(84, false) + arc(116, false),
  }[m] || '';
  const mouth = {
    happy: smile(100, 116, 9),
    wink: smile(100, 116, 9),
    cool: `<path d="M92 119q10 5 17-4" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    kawaii: `<path d="M93 116q3.5 5 7 0q3.5 5 7 0" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
    cheer: smile(100, 114, 12),
    sad: `<path d="M92 123q8-8 16 0" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    think: `<ellipse cx="100" cy="120" rx="4" ry="5" fill="${INK}"/>`,
    sleep: `<path d="M94 118h12" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><g class="zz" fill="#fff" stroke="${L}" stroke-width="1.5" font-weight="900" font-family="sans-serif"><text x="140" y="74" font-size="18">z</text><text x="152" y="58" font-size="13">z</text></g>`,
  }[m] || '';
  const blush = m === 'kawaii' || m === 'cheer' ? 0.95 : 0.7;
  const skinExtra = {
    night: '<g fill="#fff"><path d="M60 140l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z"/><circle cx="142" cy="132" r="1.6"/><circle cx="74" cy="126" r="1.2"/><circle cx="128" cy="150" r="1.6"/></g>',
    autumn: `<g fill="#ffcf5c" stroke="${L}" stroke-width="1.5" stroke-linejoin="round"><path d="M56 142l5-8 5 8-5 3z"/><path d="M136 134l5-8 5 8-5 3z"/></g>`,
    sakura: `<g fill="#fff" stroke="${L}" stroke-width="1.2">${[[60, 140, 4], [140, 146, 4], [128, 128, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`,
  }[skin] || '';
  const accs = {
    hachimaki: `<path d="M58 78Q100 70 142 78L146 90Q100 82 54 90Z" fill="#fff" stroke="${L}" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="82" r="6" fill="#e8412c" stroke="${L}" stroke-width="2"/><path d="M144 82l20-8-3 9 11 5-24 2z" fill="#fff" stroke="${L}" stroke-width="2.5" stroke-linejoin="round"/>`,
    shades: `<g><path d="M68 96q0-4 4-4h22q4 0 4 4v4q0 10-11 10h-8q-11 0-11-10z" fill="#16161f" stroke="${L}" stroke-width="2"/><path d="M102 96q0-4 4-4h22q4 0 4 4v4q0 10-11 10h-8q-11 0-11-10z" fill="#16161f" stroke="${L}" stroke-width="2"/><path d="M98 96h4" stroke="#16161f" stroke-width="4"/><path d="M74 97l9-1M108 97l9-1" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".7"/></g>`,
    winter: `<path d="M77 40Q78 6 100 6Q122 6 123 40Z" fill="#e8412c" stroke="${L}" stroke-width="3" stroke-linejoin="round"/><path d="M84 22q16-6 32 0" stroke="#fff" stroke-width="4" fill="none" opacity=".8"/><rect x="72" y="34" width="56" height="11" rx="5.5" fill="#fff" stroke="${L}" stroke-width="3"/><circle cx="100" cy="6" r="7" fill="#fff" stroke="${L}" stroke-width="2.5"/><path d="M36 132Q100 148 164 132L170 146Q100 164 30 146Z" fill="#e8412c" stroke="${L}" stroke-width="3" stroke-linejoin="round"/><path d="M128 148l6 24h13l-5-26z" fill="#c4321f" stroke="${L}" stroke-width="3" stroke-linejoin="round"/><path d="M136 160h9" stroke="#fff" stroke-width="3" opacity=".7"/>`,
    crown: `<path d="M78 34l4-24 10 12 8-17 8 17 10-12 4 24z" fill="#ffcc33" stroke="${L}" stroke-width="3" stroke-linejoin="round"/><path d="M82 30h36" stroke="#e0a400" stroke-width="3"/><circle cx="100" cy="22" r="3.5" fill="#e8412c" stroke="${L}" stroke-width="1.5"/><circle cx="88" cy="26" r="2.2" fill="#4fc3f7"/><circle cx="112" cy="26" r="2.2" fill="#4fc3f7"/>`,
    flower: `<g transform="translate(134 56)" stroke="${L}" stroke-width="2.5">${[0, 72, 144, 216, 288].map((a) => `<path transform="rotate(${a})" d="M0 0Q-12 -10 -6 -21L0 -17L6 -21Q12 -10 0 0Z" fill="#ff9fc2" stroke-linejoin="round"/>`).join('')}<circle r="4.5" fill="#ffe08a" stroke-width="2"/></g>`,
    phones: `<path d="M52 104Q50 46 100 44Q150 46 148 104" stroke="${L}" stroke-width="12" fill="none"/><path d="M52 104Q50 46 100 44Q150 46 148 104" stroke="#e8412c" stroke-width="6" fill="none"/><rect x="41" y="90" width="20" height="32" rx="9" fill="#2b2b3a" stroke="${L}" stroke-width="3"/><rect x="139" y="90" width="20" height="32" rx="9" fill="#2b2b3a" stroke="${L}" stroke-width="3"/><path d="M47 98v14M153 98v14" stroke="#e8412c" stroke-width="3" stroke-linecap="round"/>`,
    kasa: `<path d="M34 60Q72 40 100 4Q128 40 166 60Q100 78 34 60Z" fill="#e8c983" stroke="${L}" stroke-width="3.5" stroke-linejoin="round"/><path d="M100 8Q92 40 70 65M100 8Q108 40 130 65M100 8V69M58 51Q100 62 142 51M76 36Q100 43 124 36" stroke="#b98f45" stroke-width="2.2" fill="none"/>`,
    kabuto: `<path d="M80 26Q56 14 54 -8Q72 8 94 16ZM120 26Q144 14 146 -8Q128 8 106 16Z" fill="#ffcc33" stroke="${L}" stroke-width="3" stroke-linejoin="round"/><path d="M62 66Q62 14 100 12Q138 14 138 66Q100 52 62 66Z" fill="#9c1f2e" stroke="${L}" stroke-width="3.5" stroke-linejoin="round"/><path d="M62 66Q48 74 44 92L60 88Q62 78 70 72ZM138 66Q152 74 156 92L140 88Q138 78 130 72Z" fill="#7a1522" stroke="${L}" stroke-width="3" stroke-linejoin="round"/><path d="M58 70Q100 50 142 70L140 77Q100 60 60 77Z" fill="#ffcc33" stroke="${L}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="100" cy="36" r="8" fill="#ffcc33" stroke="${L}" stroke-width="2.5"/>`,
  }[acc] || '';
  const coolShades = m === 'cool' && acc !== 'shades' ? `<g><path d="M68 96q0-4 4-4h22q4 0 4 4v4q0 10-11 10h-8q-11 0-11-10z" fill="#16161f"/><path d="M102 96q0-4 4-4h22q4 0 4 4v4q0 10-11 10h-8q-11 0-11-10z" fill="#16161f"/><path d="M98 96h4" stroke="#16161f" stroke-width="4"/><path d="M74 97l9-1M108 97l9-1" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".7"/></g>` : '';
  return `<svg class="fuji ${cls}" viewBox="0 0 200 180" width="${size}" height="${size * 0.9}" aria-hidden="true">
  <ellipse cx="100" cy="174" rx="80" ry="6" fill="#000" opacity=".14"/>
  <g class="fbody">
  <ellipse cx="70" cy="167" rx="16" ry="8" fill="${p.b}" stroke="${L}" stroke-width="4"/><ellipse cx="130" cy="167" rx="16" ry="8" fill="${p.b}" stroke="${L}" stroke-width="4"/>
  <ellipse cx="37" cy="128" rx="9" ry="14" fill="${p.a}" stroke="${L}" stroke-width="4" transform="rotate(35 37 128)"/>
  <ellipse cx="163" cy="128" rx="9" ry="14" fill="${p.b}" stroke="${L}" stroke-width="4" transform="rotate(-35 163 128)"/>
  <path d="M84 28Q100 18 116 28L168 147Q176 165 156 165H44Q24 165 32 147Z" fill="${p.a}" stroke="${L}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M118 34L166 147Q172 161 156 161H128Q150 110 118 34Z" fill="${p.b}"/>
  <path d="M52 140Q60 120 70 112" stroke="${p.hl}" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M84 28Q100 18 116 28L134 68Q127 76 120 69Q115 82 107 71Q100 84 93 71Q85 82 80 69Q73 76 66 68Z" fill="${p.snow}" stroke="${L}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M90 32Q100 26 110 32" stroke="${p.ss}" stroke-width="4" fill="none" stroke-linecap="round"/>
  ${skinExtra}
  <ellipse cx="70" cy="118" rx="10" ry="6" fill="${p.cheek}" opacity="${blush}"/><ellipse cx="130" cy="118" rx="10" ry="6" fill="${p.cheek}" opacity="${blush}"/>
  ${eyes}${mouth}${accs}${coolShades}
  </g>
  
</svg>`;
}
