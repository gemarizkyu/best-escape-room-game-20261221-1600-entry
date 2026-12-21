// The room itself: one hand-drawn SVG frame — riveted steel, brass, sea-light.
// Every puzzle object is a labelled hotspot; state changes redraw the same room.
import { PRESSURE_ZONE } from './state.js';

const rivets = (x0, x1, y, step = 64) => {
  let s = '';
  for (let x = x0; x <= x1; x += step) s += `<circle cx="${x}" cy="${y}" r="4" fill="#1b454d" stroke="#3d7078"/>`;
  return s;
};
const fish = (x, y, scale, flip = 1) => `
  <g transform="translate(${x} ${y}) scale(${scale * flip} ${scale})">
    <path d="M-26 0 Q-6 -15 18 -6 Q30 0 18 6 Q-6 15 -26 0Z" fill="#f2994a"/>
    <path d="M-24 0 L-40 -13 L-40 13Z" fill="#d97b2f"/>
    <circle cx="12" cy="-2" r="3" fill="#12303a"/>
    <path d="M-4 -11 Q2 0 -4 11" stroke="#d97b2f" stroke-width="3" fill="none"/>
  </g>`;
const star = (x, y, r) => {
  let pts = '';
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2; const rad = i % 2 ? r * 0.45 : r;
    pts += `${(x + rad * Math.cos(a)).toFixed(1)},${(y + rad * Math.sin(a)).toFixed(1)} `;
  }
  return `<polygon points="${pts}" fill="#ffd97a" stroke="#c98f1f" stroke-width="1.5"/>`;
};
const bubble = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="rgba(220,245,255,.18)" stroke="rgba(220,245,255,.75)" stroke-width="1.6"/>`;
const envelope = (x, y, w, rot, fill = '#e8dcc0') => `
  <g transform="translate(${x} ${y}) rotate(${rot})">
    <rect x="${-w / 2}" y="${-w * 0.32}" width="${w}" height="${w * 0.64}" rx="3" fill="${fill}" stroke="#b7a67f"/>
    <path d="M${-w / 2} ${-w * 0.32} L0 ${w * 0.08} L${w / 2} ${-w * 0.32}" fill="none" stroke="#b7a67f"/>
    <rect x="${w / 2 - 15}" y="${-w * 0.32 + 4}" width="11" height="13" fill="#c8553d"/>
  </g>`;

function porthole() {
  // The clue, hidden in plain sight: exactly 3 fish, 7 bubbles, 5 stars.
  return `
  <defs><clipPath id="porthole-clip"><circle cx="185" cy="180" r="96"/></clipPath></defs>
  <circle cx="185" cy="180" r="112" fill="#8a5a1d"/>
  <circle cx="185" cy="180" r="104" fill="#c98f2e"/>
  <g clip-path="url(#porthole-clip)">
    <rect x="80" y="75" width="210" height="210" fill="#0b4a63"/>
    <rect x="80" y="75" width="210" height="90" fill="#12708f" opacity=".65"/>
    <path d="M80 255 Q140 225 200 248 T295 240 L295 290 L80 290Z" fill="#08384c"/>
    ${fish(150, 150, 1)}${fish(225, 195, 0.8, -1)}${fish(140, 222, 0.62)}
    ${bubble(118, 128, 7)}${bubble(142, 108, 5)}${bubble(242, 122, 8)}${bubble(258, 152, 5)}
    ${bubble(205, 108, 6)}${bubble(122, 188, 5)}${bubble(252, 222, 6)}
    ${star(122, 248, 13)}${star(172, 260, 11)}${star(224, 252, 12)}${star(246, 100, 10)}${star(124, 100, 9)}
    <path d="M105 95 Q150 80 205 92" stroke="rgba(255,255,255,.35)" stroke-width="7" fill="none" stroke-linecap="round"/>
  </g>
  <circle cx="185" cy="180" r="96" fill="none" stroke="#5f3d10" stroke-width="5"/>
  ${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
    const r = (a * Math.PI) / 180;
    return `<circle cx="${185 + 104 * Math.cos(r)}" cy="${180 + 104 * Math.sin(r)}" r="6" fill="#6e4712" stroke="#e0a83c"/>`;
  }).join('')}
  <text x="185" y="318" text-anchor="middle" font-size="15" fill="#9fc4bd" font-style="italic">the morning sea, counting itself</text>`;
}

function chart() {
  return `
  <g transform="rotate(-1.5 425 160)">
    <rect x="330" y="62" width="196" height="196" rx="6" fill="#e9dcbc" stroke="#8a6f3c" stroke-width="3"/>
    <text x="428" y="94" text-anchor="middle" font-size="19" font-weight="bold" fill="#4a3510" letter-spacing="1">THE SEA KEEPS</text>
    <text x="428" y="117" text-anchor="middle" font-size="19" font-weight="bold" fill="#4a3510" letter-spacing="3">COUNT</text>
    ${fish(372, 152, 0.85)}
    <text x="428" y="160" text-anchor="middle" font-size="24" fill="#4a3510">→</text>
    ${bubble(468, 140, 10)}${bubble(486, 158, 7)}${bubble(456, 162, 6)}
    <text x="372" y="205" text-anchor="middle" font-size="24" fill="#4a3510">→</text>
    ${star(428, 200, 17)}
    <text x="486" y="208" text-anchor="middle" font-size="15" fill="#7a5c22" font-style="italic">in that order</text>
    <line x1="348" y1="226" x2="508" y2="226" stroke="#b7a67f"/>
    <text x="428" y="246" text-anchor="middle" font-size="13" fill="#7a5c22">tides 04:10 · 10:35 · 16:55 · 23:20</text>
  </g>`;
}

function vent(state) {
  const screws = [[572, 72], [668, 72], [572, 138], [668, 138]]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#9db8ba" stroke="#42585c"/><line x1="${x - 4}" y1="${y}" x2="${x + 4}" y2="${y}" stroke="#42585c" stroke-width="2"/>`).join('');
  if (!state.ventOpen) return `
    <rect x="558" y="58" width="124" height="94" rx="8" fill="#274b52" stroke="#4a7a80" stroke-width="3"/>
    ${[76, 92, 108, 124].map((y) => `<line x1="572" y1="${y}" x2="668" y2="${y}" stroke="#122e34" stroke-width="7" stroke-linecap="round"/>`).join('')}
    ${screws}<text x="620" y="170" text-anchor="middle" font-size="13" fill="#9fc4bd" font-style="italic">vent — four screws</text>`;
  return `
    <rect x="558" y="58" width="124" height="94" rx="8" fill="#04181b" stroke="#4a7a80" stroke-width="3"/>
    <text x="620" y="112" text-anchor="middle" font-size="14" fill="#57e6a3">empty now</text>
    <g transform="translate(700 128) rotate(24)"><rect x="-46" y="-34" width="92" height="68" rx="7" fill="#274b52" stroke="#4a7a80" stroke-width="3"/>
    ${[-16, 0, 16].map((y) => `<line x1="-34" y1="${y}" x2="34" y2="${y}" stroke="#122e34" stroke-width="6" stroke-linecap="round"/>`).join('')}</g>`;
}

function deskAndRug(state) {
  const drawer = state.drawerOpen
    ? `<rect x="318" y="372" width="216" height="62" rx="6" fill="#2a1c0e" stroke="#8a6f3c" stroke-width="3"/>
       <rect x="306" y="434" width="240" height="20" rx="5" fill="#6e4f24" stroke="#8a6f3c"/>
       <text x="426" y="408" text-anchor="middle" font-size="15" fill="#cbb27a" font-style="italic">drawer open — empty</text>`
    : `<rect x="318" y="372" width="216" height="62" rx="6" fill="#7d5a2a" stroke="#a67c3a" stroke-width="3"/>
       <rect x="332" y="384" width="188" height="38" rx="4" fill="none" stroke="#5f421a" stroke-width="2"/>
       <circle cx="426" cy="403" r="13" fill="#c98f2e" stroke="#6e4712" stroke-width="3"/>
       <circle cx="426" cy="399" r="4.5" fill="#3a2405"/><rect x="423.5" y="399" width="5" height="10" fill="#3a2405"/>
       <text x="426" y="456" text-anchor="middle" font-size="13" fill="#9fc4bd" font-style="italic">locked drawer</text>`;
  const rug = state.rugLifted
    ? `<polygon points="235,478 640,478 690,528 185,528" fill="#7a2e35" stroke="#c9a24a" stroke-width="3"/>
       <polygon points="235,478 360,478 300,528 185,528" fill="#93383f" stroke="#c9a24a" stroke-width="2"/>
       <text x="470" y="510" text-anchor="middle" font-size="14" fill="#e8c9a0" font-style="italic">rug lifted — nothing left under it</text>`
    : `<polygon points="235,478 640,478 690,528 185,528" fill="#7a2e35" stroke="#c9a24a" stroke-width="3"/>
       <polygon points="270,488 605,488 640,518 235,518" fill="none" stroke="#c9a24a" stroke-width="2" opacity=".7"/>
       <path d="M235 478 L300 478 L262 505Z" fill="#93383f" stroke="#c9a24a" stroke-width="2"/>
       <circle cx="272" cy="492" r="5" fill="#ffd97a" class="pulse"/>`;
  return `
  ${rug}
  <rect x="288" y="340" width="280" height="18" rx="4" fill="#8a6530"/>
  <rect x="300" y="358" width="18" height="112" fill="#5f421a"/><rect x="538" y="358" width="18" height="112" fill="#5f421a"/>
  ${drawer}
  ${envelope(360, 328, 74, -7)}${envelope(438, 332, 66, 5, '#dcc9a3')}
  <g><rect x="498" y="306" width="34" height="34" rx="5" fill="#c8553d"/><path d="M532 314 q18 8 0 18" fill="none" stroke="#c8553d" stroke-width="6"/>
  <path d="M506 296 q5 -9 0 -16 M520 296 q5 -9 0 -16" stroke="#cfe8e2" stroke-width="3" fill="none" opacity=".8"/></g>
  <g><line x1="318" y1="340" x2="338" y2="292" stroke="#42585c" stroke-width="7"/><circle cx="342" cy="286" r="17" fill="#ffd97a" opacity=".95"/>
  <circle cx="342" cy="286" r="34" fill="#ffd97a" opacity=".16"/></g>`;
}

function safe(state) {
  const inside = state.safeOpen
    ? `<rect x="618" y="322" width="112" height="118" rx="8" fill="#04181b"/>
       ${state.inventory.includes('valveHandle') || state.handleFitted
         ? '<text x="674" y="386" text-anchor="middle" font-size="14" fill="#57e6a3">empty now</text>'
         : '<text x="674" y="372" text-anchor="middle" font-size="40">☸️</text><text x="674" y="406" text-anchor="middle" font-size="14" fill="#ffd97a">a valve handle!</text>'}
       <g transform="translate(742 381) skewY(-7)"><rect x="0" y="-72" width="26" height="144" rx="8" fill="#33565e" stroke="#6e9aa0" stroke-width="3"/></g>`
    : `<rect x="618" y="322" width="112" height="118" rx="8" fill="#33565e" stroke="#6e9aa0" stroke-width="3"/>
       <rect x="700" y="336" width="18" height="52" rx="4" fill="#122e34"/>
       ${[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => `<circle cx="${704 + c * 5}" cy="${344 + r * 11}" r="1.8" fill="#ffd97a"/>`).join('')).join('')}
       <circle cx="656" cy="381" r="24" fill="none" stroke="#c98f2e" stroke-width="7"/>
       <circle cx="656" cy="381" r="6" fill="#c98f2e"/>
       <text x="674" y="462" text-anchor="middle" font-size="13" fill="#9fc4bd" font-style="italic">mail safe — keypad</text>`;
  return `<rect x="606" y="310" width="148" height="160" rx="12" fill="#274b52" stroke="#4a7a80" stroke-width="4"/>${inside}`;
}

function gaugeAndValve(state) {
  const angle = -120 + (state.pressure / 100) * 240;
  const zoneA = -120 + (PRESSURE_ZONE[0] / 100) * 240;
  const zoneB = -120 + (PRESSURE_ZONE[1] / 100) * 240;
  const arc = (a0, a1, r, color, w) => {
    const p = (a) => [850 + r * Math.sin((a * Math.PI) / 180), 208 - r * Math.cos((a * Math.PI) / 180)];
    const [x0, y0] = p(a0); const [x1, y1] = p(a1);
    return `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
  };
  const wheel = state.handleFitted
    ? `<g transform="rotate(${state.pressure * 2.4} 850 338)">
         <circle cx="850" cy="338" r="44" fill="none" stroke="#c8553d" stroke-width="11"/>
         ${[0, 60, 120].map((a) => `<line x1="850" y1="338" x2="${850 + 42 * Math.cos((a * Math.PI) / 180)}" y2="${338 + 42 * Math.sin((a * Math.PI) / 180)}" stroke="#c8553d" stroke-width="8"/>`).join('')}
         <circle cx="850" cy="338" r="12" fill="#8a3524"/></g>
       <text x="850" y="402" text-anchor="middle" font-size="13" fill="#9fc4bd" font-style="italic">valve — click to turn</text>`
    : `<rect x="838" y="318" width="24" height="34" rx="5" fill="#9db8ba" stroke="#42585c" stroke-width="3"/>
       <text x="850" y="378" text-anchor="middle" font-size="13" fill="#ffd97a" font-style="italic">bare valve stem —</text>
       <text x="850" y="396" text-anchor="middle" font-size="13" fill="#ffd97a" font-style="italic">its handle is missing</text>`;
  return `
  <path d="M810 40 L810 338 L850 338" fill="none" stroke="#3d7078" stroke-width="20"/>
  <path d="M810 40 L810 338" fill="none" stroke="#5b939b" stroke-width="7"/>
  <circle cx="850" cy="208" r="64" fill="#e9dcbc" stroke="#8a5a1d" stroke-width="8"/>
  ${arc(-120, 120, 48, '#b7a67f', 9)}${arc(zoneA, zoneB, 48, '#2fae72', 11)}${arc(96, 120, 48, '#c8553d', 11)}
  <g transform="rotate(${angle} 850 208)"><line x1="850" y1="208" x2="850" y2="162" stroke="#8a2e22" stroke-width="5" stroke-linecap="round"/></g>
  <circle cx="850" cy="208" r="8" fill="#4a3510"/>
  <text x="850" y="246" text-anchor="middle" font-size="15" font-weight="bold" fill="#4a3510">PRESSURE ${Math.round(state.pressure)}</text>
  <text x="850" y="132" text-anchor="middle" font-size="13" fill="#9fc4bd" font-style="italic">stop the needle in the green</text>
  ${wheel}`;
}

function hatch(state) {
  const boltLight = (x, label, open) => `
    <circle cx="${x}" cy="112" r="13" fill="${open ? '#57e6a3' : '#5a3a34'}" stroke="#0d2b30" stroke-width="3"/>
    ${open ? `<circle cx="${x}" cy="112" r="20" fill="#57e6a3" opacity=".18"/>` : ''}
    <text x="${x}" y="142" text-anchor="middle" font-size="13" font-weight="bold" fill="${open ? '#57e6a3' : '#9fc4bd'}">${label}</text>`;
  const glow = state.escaped
    ? '<rect x="982" y="82" width="236" height="388" rx="26" fill="#ffd97a" opacity=".85"/>'
    : '';
  return `
  <rect x="962" y="62" width="276" height="428" rx="34" fill="#1b454d" stroke="#c98f2e" stroke-width="6"/>
  ${glow}
  <rect x="982" y="82" width="236" height="388" rx="26" fill="${state.escaped ? '#ffe9b0' : '#274b52'}" stroke="#4a7a80" stroke-width="4"/>
  ${boltLight(1036, 'KEY', state.bolts.key)}${boltLight(1100, 'CODE', state.bolts.code)}${boltLight(1164, 'PRESSURE', state.bolts.pressure)}
  <circle cx="1100" cy="205" r="34" fill="#0b4a63" stroke="#c98f2e" stroke-width="7"/>
  ${fish(1100, 205, 0.55)}
  <g transform="rotate(${state.escaped ? 140 : 0} 1100 322)">
    <circle cx="1100" cy="322" r="66" fill="none" stroke="#c98f2e" stroke-width="13"/>
    ${[0, 45, 90, 135].map((a) => `<line x1="${1100 - 62 * Math.cos((a * Math.PI) / 180)}" y1="${322 - 62 * Math.sin((a * Math.PI) / 180)}" x2="${1100 + 62 * Math.cos((a * Math.PI) / 180)}" y2="${322 + 62 * Math.sin((a * Math.PI) / 180)}" stroke="#c98f2e" stroke-width="9"/>`).join('')}
    <circle cx="1100" cy="322" r="16" fill="#8a5a1d"/></g>
  <circle cx="1100" cy="428" r="15" fill="#122e34" stroke="#c98f2e" stroke-width="4"/>
  <circle cx="1100" cy="424" r="5" fill="#ffd97a"/><rect x="1097" y="424" width="6" height="12" fill="#ffd97a"/>
  <text x="1100" y="466" text-anchor="middle" font-size="13" fill="#9fc4bd" font-style="italic">hatch — wheel and keyhole</text>`;
}

function parcelsAndCat() {
  return `
  <g>
    <rect x="52" y="428" width="118" height="66" rx="8" fill="#a67c3a" stroke="#6e4f24" stroke-width="3"/>
    <rect x="72" y="376" width="96" height="56" rx="8" fill="#bd9048" stroke="#6e4f24" stroke-width="3"/>
    <path d="M52 461 H170 M120 376 V494" stroke="#6e4f24" stroke-width="4"/>
    ${envelope(120, 404, 58, -4)}
    <text x="111" y="514" text-anchor="middle" font-size="13" fill="#9fc4bd" font-style="italic">morning mail</text>
    <g transform="translate(845 458)">
      <ellipse cx="0" cy="18" rx="52" ry="24" fill="#3d4a55"/>
      <circle cx="-38" cy="4" r="20" fill="#46555f"/>
      <path d="M-52 -12 L-46 -28 L-36 -14 M-30 -15 L-20 -28 L-18 -11" fill="#46555f"/>
      <path d="M48 22 Q78 10 70 -14" fill="none" stroke="#3d4a55" stroke-width="11" stroke-linecap="round"/>
      <path d="M-46 4 q6 5 12 0" stroke="#0d2b30" stroke-width="3" fill="none"/>
      <text x="6" y="58" text-anchor="middle" font-size="13" fill="#9fc4bd" font-style="italic">the post cat, asleep on duty</text>
    </g>
  </g>`;
}

export const HOTSPOTS = [
  { id: 'porthole', label: 'Porthole — count what swims by', x: 68, y: 62, w: 234, h: 240 },
  { id: 'chart', label: 'Chart — THE SEA KEEPS COUNT', x: 326, y: 56, w: 204, h: 208 },
  { id: 'vent', label: 'Vent grille — four screws', x: 552, y: 52, w: 150, h: 106 },
  { id: 'rug', label: 'Rug — one corner curls up', x: 200, y: 468, w: 460, h: 62 },
  { id: 'drawer', label: 'Desk drawer — brass lock', x: 306, y: 362, w: 240, h: 84 },
  { id: 'safe', label: 'Mail safe — three-digit keypad', x: 600, y: 304, w: 160, h: 172 },
  { id: 'gauge', label: 'Pressure gauge — green is good', x: 780, y: 138, w: 140, h: 140 },
  { id: 'valve', label: 'Valve on the pipe', x: 792, y: 286, w: 116, h: 104 },
  { id: 'hatchWheel', label: 'Hatch wheel', x: 1026, y: 248, w: 148, h: 148 },
  { id: 'hatchKey', label: 'Hatch keyhole', x: 1072, y: 402, w: 56, h: 56 },
  { id: 'parcels', label: 'Parcels — morning mail', x: 44, y: 368, w: 140, h: 132 },
  { id: 'cat', label: 'Post cat', x: 782, y: 420, w: 140, h: 86 },
];

export function renderRoom(state) {
  const hotspots = HOTSPOTS.map((h) => `
    <g class="hotspot" data-hotspot="${h.id}" data-label="${h.label}" tabindex="0" role="button" aria-label="${h.label}">
      <rect class="halo" x="${h.x}" y="${h.y}" width="${h.w}" height="${h.h}" rx="14"/>
    </g>`).join('');
  return `<svg viewBox="0 0 1280 540" xmlns="http://www.w3.org/2000/svg" font-family="Georgia, serif">
  <defs>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#17505a"/><stop offset="1" stop-color="#0d343c"/>
    </linearGradient>
    <radialGradient id="lampGlow" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#ffd97a" stop-opacity=".34"/><stop offset="1" stop-color="#ffd97a" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect x="0" y="0" width="1280" height="440" fill="url(#wall)"/>
  <rect x="0" y="440" width="1280" height="100" fill="#3c2c18"/>
  ${[0, 1, 2, 3, 4, 5].map((i) => `<line x1="${i * 230}" y1="440" x2="${i * 230 - 60}" y2="540" stroke="#2c2010" stroke-width="4"/>`).join('')}
  <line x1="0" y1="440" x2="1280" y2="440" stroke="#c98f2e" stroke-width="4"/>
  ${[320, 640].map((x) => `<line x1="${x}" y1="0" x2="${x}" y2="440" stroke="#0a2a30" stroke-width="5"/>`).join('')}
  ${rivets(24, 1256, 22)}${rivets(24, 1256, 424)}
  <path d="M0 40 H1280" stroke="#3d7078" stroke-width="18"/>
  <path d="M0 36 H1280" stroke="#5b939b" stroke-width="6"/>
  <line x1="640" y1="0" x2="640" y2="66" stroke="#122e34" stroke-width="5"/>
  <path d="M606 96 L640 62 L674 96Z" fill="#8a5a1d"/>
  <circle cx="640" cy="104" r="15" fill="#ffe9b0"/>
  <circle cx="640" cy="130" r="190" fill="url(#lampGlow)"/>
  ${porthole()}${chart()}${vent(state)}${parcelsAndCat()}
  ${deskAndRug(state)}${safe(state)}${gaugeAndValve(state)}${hatch(state)}
  ${hotspots}
</svg>`;
}
