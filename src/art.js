// Dibujos de Futari: grullas de origami, patrones sashiko, iconos y la escena de la puerta.
export const crane = (flip = false, cls = '') => `<g class="${cls}" ${flip ? 'transform="translate(100 0) scale(-1 1)"' : ''} stroke-linejoin="round">
<path d="M58 52L97 20L70 62Z" opacity=".72"/><path d="M34 54L15 17L27 60Z" opacity=".86"/><path d="M15 17L1 27L18 27Z"/>
<path d="M44 50L70 2L64 56Z" opacity=".62"/><path d="M34 54L40 3L62 54Z"/><path d="M27 60L34 54L64 54L70 62L48 74Z" opacity=".9"/></g>`;
export const cranes = (w = 96) => `<svg class="cranes" viewBox="0 0 200 92" width="${w}" fill="currentColor" aria-hidden="true"><g transform="translate(2 14)">${crane(true)}</g><g transform="translate(98 2)">${crane()}</g></svg>`;

const st = 'fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="4 3.2"';
const uri = (w, h, b) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><g ${st}>${b}</g></svg>`)}")`;
const waves = [[24, 24], [0, 36], [48, 36], [24, 48], [0, 12], [48, 12]].map(([x, y]) => [22, 14.5, 7].map((r) => `<path d="M${x - r} ${y}A${r} ${r} 0 0 1 ${x + r} ${y}"/>`).join('')).join('');
const S3 = 34.64;
export const PATTERNS = {
  seigaiha: uri(48, 24, `<g>${waves}</g>`),
  asanoha: uri(S3, 60, `<path d="M0 0V60M${S3} 0V60M${S3 / 2} 0V60M0 10L${S3} 30L0 50M${S3} 10L0 30L${S3} 50M0 10L${S3 / 2} 0L${S3} 10M0 50L${S3 / 2} 60L${S3} 50M0 30H${S3}"/>`),
  shippo: uri(40, 40, '<circle cx="20" cy="20" r="20"/><circle cx="0" cy="0" r="20"/><circle cx="40" cy="0" r="20"/><circle cx="0" cy="40" r="20"/><circle cx="40" cy="40" r="20"/>'),
  yabane: uri(28, 44, '<path d="M0 0L14 14L28 0M0 22L14 36L28 22M0 44L14 58L28 44M0 -22L14 -8L28 -22M14 0V44M0 0V44M28 0V44"/>'),
  kikko: uri(52, 30, '<path d="M0 15L9 0H26L35 15L26 30H9ZM35 15H52M12 15L15 9H20L23 15L20 21H15Z"/>'),
};
const I = (b) => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${b}</svg>`;
export const ICON = {
  back: I('<path d="M15 5l-7 7 7 7"/>'), gear: I('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>'),
  plan: I('<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4"/>'), surprise: I('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M10 12a2 2 0 004 0"/>'), eat: I('<path d="M3 11h18a9 9 0 01-6 8.5V21H9v-1.500A9 9 0 013 11zM8 8c0-2 2-2 2-4M13 8c0-2 2-2 2-4"/>'),
  want: I('<path d="M12 21c5-5.5 7-8.5 7-12a7 7 0 10-14 0c0 3.5 2 6.5 7 12z"/><path d="M12 6v6M9 9h6"/>'), ours: I('<path d="M5 4h14v17l-7-4-7 4z"/><path d="M9 9h6"/>'),
  nature: I('<path d="M2 19l7-12 4.5 7.500L16 11l6 8z"/>'), temple: I('<path d="M3 5c6 2 12 2 18 0M5 10h14M7 6v15M17 6v15"/>'), castle: I('<path d="M12 3l5 4H7zM6 12h12l-2-5H8zM4 18h16l-2.5-6h-11zM6 18v3h12v-3"/>'), art: I('<path d="M4 4h16v16H4z"/><path d="M4 16l5-5 4 4 2.5-2.500L20 17"/><circle cx="15" cy="8.5" r="1.2"/>'),
  onsen: I('<path d="M4 13c-3 9 19 9 16 0M8 15c-2-3 2-5 0-9M12 15c-2-3 2-6 0-11M16 15c-2-3 2-5 0-9"/>'), geek: I('<path d="M7 7h10a5 5 0 014.8 6.500L21 17a2.3 2.3 0 01-4 1l-2-2.500H9L7 18a2.3 2.3 0 01-4-1l-.8-3.500A5 5 0 017 7zM8 10v3M6.5 11.500h3M16 11.500h.01"/>'), shop: I('<path d="M5 8h14l1 13H4zM9 8V6a3 3 0 016 0v2"/>'), active: I('<circle cx="6" cy="16.5" r="3.5"/><circle cx="18" cy="16.5" r="3.5"/><path d="M6 16.500L9.5 9H15l3 7.500M9.5 9l3.5 7.500M8 9h3M15 9l-1-3h-2"/>'),
  camera: I('<path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13.5" r="3.5"/>'), check: I('<path d="M5 12.500l4.5 4.500L19 7"/>'), x: I('<path d="M6 6l12 12M18 6L6 18"/>'), out: I('<path d="M12 21c5-5.5 7-8.5 7-12a7 7 0 10-14 0c0 3.5 2 6.5 7 12z"/><circle cx="12" cy="9" r="2.5"/>'),
  sun: I('<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.600L7 7M17 17l1.4 1.400M18.4 5.600L17 7M7 17l-1.4 1.4"/>'), cloud: I('<path d="M7 18a4 4 0 01-.5-8A6 6 0 0118 9.500a4.3 4.3 0 01-.5 8.500z"/>'), rain: I('<path d="M7 14a4 4 0 01-.5-8A6 6 0 0118 5.500a4.3 4.3 0 01-.5 8.500zM8 17l-1 3M12.5 17l-1 3M17 17l-1 3"/>'), snow: I('<path d="M12 3v18M4 7.500l16 9M20 7.500l-16 9"/>'),
};

// Dibujo impreso en el cartón del calendario: Fuji nevado, pagoda, abetos y luna.
const fir = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-70L20-38H11L28-14H15L34 12H-34L-15-14H-28L-11-38H-20Z" fill="#1d4a4f"/><path d="M0-70L20-38H11L6-44-2-37-9-42-11-38H-20ZM-28-14L-15-14-8-20 2-13 10-19 15-14H28L18-28 8-22-3-28-12-23-18-28Z" fill="#eaf2fb"/><rect x="-4" y="12" width="8" height="10" fill="#5b3b2a"/></g>`;
const roof = (y, w) => `<path d="M${-w} ${y}Q${-w * .55} ${y - 5} ${-w * .4} ${y - 17}H${w * .4}Q${w * .55} ${y - 5} ${w} ${y}Q0 ${y - 7} ${-w} ${y}Z" fill="#7d1e2d"/><path d="M${-w * .92} ${y - 3}Q${-w * .55} ${y - 7} ${-w * .4} ${y - 19}H${w * .4}Q${w * .55} ${y - 7} ${w * .92} ${y - 3}Q0 ${y - 14} ${-w * .92} ${y - 3}Z" fill="#f3f7fd"/>`;
export const calendarArt = () => `<svg class="calart" viewBox="0 0 360 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<defs><linearGradient id="cs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14284b"/><stop offset=".6" stop-color="#35609a"/><stop offset="1" stop-color="#8fb2d9"/></linearGradient></defs>
<rect width="360" height="640" fill="url(#cs)"/><circle cx="286" cy="84" r="34" fill="#fdf3d7"/>
<g fill="#fff" opacity=".8">${Array.from({ length: 34 }, (_, i) => `<circle cx="${(i * 97) % 360}" cy="${(i * 53) % 260}" r="${.7 + (i % 3) * .5}"/>`).join('')}</g>
<path d="M-40 520L128 262Q150 246 172 262L380 520Z" fill="#26497d"/><path d="M128 262Q150 246 172 262L214 314 198 326 186 306 170 334 152 308 134 336 118 308 100 324 92 317Z" fill="#fff"/>
<path d="M-10 520Q80 470 170 500T380 480V640H-10Z" fill="#dfeaf7"/>
<g transform="translate(300 520)"><rect x="-1.5" y="-168" width="3" height="34" fill="#c9a24b"/>${[[-128, 24], [-94, 31], [-58, 38], [-20, 45]].map(([y, w]) => `<rect x="${-w * .52}" y="${y}" width="${w * 1.040}" height="24" fill="#f6d9a0"/><path d="M${-w * .2} ${y}V${y + 24}M${w * .2} ${y}V${y + 24}" stroke="#7d1e2d" stroke-width="3"/>${roof(y, w)}`).join('')}</g>
${fir(48, 540, 1.250)}${fir(112, 566, .9)}${fir(236, 566, .7)}
<path d="M-10 566Q90 540 190 566T380 552V640H-10Z" fill="#fff"/></svg>`;
