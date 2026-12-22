/* =========================================================
   Hand-built SVG art: the tabby, Danai, icons
   ========================================================= */

import { CAT_FUR, CAT_EYES, CAT_NOSE, CAT_DEFAULT_LOOK, CAT_LOOKS, catLookValue } from './data.js';

export const INK = '#3a2218';

/* ---------- Ash (default look: cinnamon tabby, white chin, olive-green eyes).
   `look` is { fur, eyes, nose } using ids from CAT_LOOKS; anything missing or
   unknown falls back to CAT_DEFAULT_LOOK, so catSvg() still draws the original Ash. ---------- */

const lookName = (group, id) => (CAT_LOOKS[group] || []).find((o) => o.id === id)?.name || '';

export function catSvg(look = {}) {
  const furId = catLookValue('fur', look && look.fur);
  const eyeId = catLookValue('eyes', look && look.eyes);
  const noseId = catLookValue('nose', look && look.nose);
  const f = CAT_FUR[furId] || CAT_FUR[CAT_DEFAULT_LOOK.fur];
  const e = CAT_EYES[eyeId] || CAT_EYES[CAT_DEFAULT_LOOK.eyes];
  const n = CAT_NOSE[noseId] || CAT_NOSE[CAT_DEFAULT_LOOK.nose];
  const furName = (lookName('fur', furId) || 'Cinnamon tabby').toLowerCase();
  const eyeName = (lookName('eyes', eyeId) || 'Olive green').toLowerCase();
  const noseName = (lookName('nose', noseId) || 'Terracotta').toLowerCase();
  const article = /^[aeiou]/i.test(noseName) ? 'an' : 'a';
  const ariaLabel = `Ash, a cat with ${furName} fur, ${eyeName} eyes and ${article} ${noseName} nose`;
  return `
<svg viewBox="0 0 220 232" role="img" aria-label="${ariaLabel}">
  <ellipse cx="112" cy="219" rx="76" ry="10" fill="rgba(28,14,20,.24)"/>

  <g class="cat-body-wrap">
    <!-- tail -->
    <g class="cat-tail">
      <path d="M152 198 C194 204 214 180 202 154 C194 137 172 140 176 158" fill="none" stroke="${INK}" stroke-width="21" stroke-linecap="round"/>
      <path d="M152 198 C194 204 214 180 202 154 C194 137 172 140 176 158" fill="none" stroke="${f.body}" stroke-width="14" stroke-linecap="round"/>
      <path d="M184 196 l8 -9 M198 176 l-2 -11 M190 148 l-8 8" fill="none" stroke="${f.dark}" stroke-width="5" stroke-linecap="round"/>
    </g>

    <!-- body -->
    <path d="M74 122 C48 140 36 176 44 204 C50 222 78 228 110 228 C142 228 172 222 178 204 C186 176 174 140 148 122 Z" fill="${f.body}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M82 134 C72 160 74 190 84 212 C94 222 128 222 138 212 C148 190 148 160 140 134 Z" fill="${f.chest}" opacity=".94"/>
    <g fill="none" stroke="${f.stripe}" stroke-width="6" stroke-linecap="round" opacity=".88">
      <path d="M57 166 q11 5 22 2"/><path d="M53 184 q13 5 27 1"/><path d="M60 202 q11 4 22 1"/>
      <path d="M165 166 q-11 5 -22 2"/><path d="M169 184 q-13 5 -27 1"/><path d="M162 202 q-11 4 -22 1"/>
    </g>

    <!-- front legs -->
    <path d="M82 172 C80 192 80 208 84 218 C88 227 104 227 107 218 C109 204 107 184 104 168 Z" fill="${f.body}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M116 168 C114 184 112 204 114 218 C117 227 133 227 137 218 C140 208 140 192 138 172 Z" fill="${f.body}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <g fill="none" stroke="${f.dark}" stroke-width="4.5" stroke-linecap="round">
      <path d="M86 192 h15"/><path d="M86 203 h14"/><path d="M120 192 h15"/><path d="M120 203 h14"/>
    </g>
    <g fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round">
      <path d="M91 216 v8"/><path d="M100 216 v8"/><path d="M121 216 v8"/><path d="M130 216 v8"/>
    </g>
  </g>

  <g class="cat-head">
    <!-- ears -->
    <path d="M60 64 L41 15 C39 8 46 6 52 10 L98 42 Z" fill="${f.earBack}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M68 55 L52 23 L86 43 Z" fill="${f.earIn}"/>
    <path d="M160 64 L179 15 C181 8 174 6 168 10 L122 42 Z" fill="${f.earBack}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M152 55 L168 23 L134 43 Z" fill="${f.earIn}"/>
    <path d="M46 16 l4 12 M50 13 l6 9 M174 16 l-4 12 M170 13 l-6 9" stroke="${f.earTuft}" stroke-width="2.5" stroke-linecap="round" fill="none" opacity=".8"/>

    <!-- head -->
    <path d="M52 88 C50 54 78 34 110 34 C142 34 170 54 168 88 C170 120 146 142 110 142 C74 142 50 120 52 88 Z" fill="${f.head}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>

    <!-- tabby markings -->
    <path d="M86 50 q3 8 8 14 M134 50 q-3 8 -8 14" fill="none" stroke="${f.stripe}" stroke-width="5" stroke-linecap="round" opacity=".75"/>
    <path d="M97 41 l3 20 M110 37 v22 M123 41 l-3 20" fill="none" stroke="${f.farStripe}" stroke-width="6" stroke-linecap="round"/>
    <path d="M57 93 l15 4 M55 107 l15 2 M61 120 l13 -2 M163 93 l-15 4 M165 107 l-15 2 M159 120 l-13 -2" fill="none" stroke="${f.dark}" stroke-width="5" stroke-linecap="round" opacity=".85"/>
    <ellipse cx="86" cy="78" rx="13" ry="7" fill="${f.eyePatch}" opacity=".55" transform="rotate(-10 86 78)"/>
    <ellipse cx="134" cy="78" rx="13" ry="7" fill="${f.eyePatch}" opacity=".55" transform="rotate(10 134 78)"/>

    <!-- eyes open -->
    <g class="eyes-open">
      <g class="eyes-blink">
        <ellipse cx="86" cy="92" rx="17" ry="18.5" fill="${e.iris}" stroke="${INK}" stroke-width="4.5"/>
        <ellipse cx="134" cy="92" rx="17" ry="18.5" fill="${e.iris}" stroke="${INK}" stroke-width="4.5"/>
        <ellipse cx="87" cy="92" rx="8" ry="13.5" fill="#261815"/>
        <ellipse cx="133" cy="92" rx="8" ry="13.5" fill="#261815"/>
        <circle cx="82" cy="85" r="4.2" fill="#fffdf4"/>
        <circle cx="128" cy="85" r="4.2" fill="#fffdf4"/>
        <circle cx="92" cy="99" r="2" fill="#fffdf4" opacity=".7"/>
        <circle cx="138" cy="99" r="2" fill="#fffdf4" opacity=".7"/>
      </g>
    </g>
    <!-- happy / sleepy closed eyes -->
    <g class="eyes-closed">
      <path d="M71 94 q15 -16 30 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <path d="M119 94 q15 -16 30 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g>

    <!-- muzzle -->
    <ellipse cx="99" cy="116" rx="17" ry="14.5" fill="${f.muzzle}"/>
    <ellipse cx="121" cy="116" rx="17" ry="14.5" fill="${f.muzzle}"/>
    <ellipse cx="110" cy="130" rx="17" ry="11.5" fill="${f.chin}"/>
    <!-- nose -->
    <path d="M103 106 Q110 102 117 106 L111.5 113 Q110 114.5 108.5 113 Z" fill="${n.hex}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <!-- mouth -->
    <g class="mouth-rest" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round">
      <path d="M110 114 v5"/>
      <path d="M110 119 q-8 8 -14 1"/>
      <path d="M110 119 q8 8 14 1"/>
    </g>
    <g class="mouth-open">
      <ellipse cx="110" cy="124" rx="7.5" ry="6.5" fill="#d36f6c" stroke="${INK}" stroke-width="2.8"/>
      <ellipse cx="110" cy="127.5" rx="4.2" ry="2.6" fill="#f29a96"/>
    </g>

    <!-- whiskers -->
    <g fill="none" stroke="${f.whisker}" stroke-width="2.4" stroke-linecap="round" opacity=".95">
      <path d="M90 114 Q62 104 30 106"/><path d="M88 120 Q58 118 24 122"/><path d="M92 124 Q64 128 36 134"/>
      <path d="M130 114 Q158 104 190 106"/><path d="M132 120 Q162 118 196 122"/><path d="M128 124 Q156 128 184 134"/>
      <path d="M94 70 Q82 60 68 62"/><path d="M126 70 Q138 60 152 62"/>
    </g>

  </g>
</svg>`;
}

/* ---------- Danai ---------- */

export function danaiSvg() {
  return `
<svg viewBox="0 0 150 276" role="img" aria-label="Danai, a smiling young woman with her hair in a bun">
  <ellipse cx="75" cy="267" rx="43" ry="7.5" fill="rgba(28,14,20,.24)"/>
  <g class="danai-body">
    <!-- legs -->
    <path d="M55 180 L74 180 L72 250 L53 250 Z" fill="#4f7561" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M77 180 L96 180 L98 250 L79 250 Z" fill="#557d68" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M53 240 h19 v10 h-20 Z" fill="#f3e2c7" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M78 240 h20 l1 10 h-20 Z" fill="#f3e2c7" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <!-- slippers -->
    <ellipse cx="60" cy="258" rx="17" ry="8.5" fill="#e58d72" stroke="${INK}" stroke-width="4.5"/>
    <ellipse cx="92" cy="258" rx="17" ry="8.5" fill="#e58d72" stroke="${INK}" stroke-width="4.5"/>
    <path d="M52 254 q8 -6 16 0 M84 254 q8 -6 16 0" fill="none" stroke="#fbe4cf" stroke-width="3" stroke-linecap="round"/>

    <!-- torso: cream tee + open apricot cardigan -->
    <path d="M64 99 L86 99 L91 184 L59 184 Z" fill="#fbf0dc" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M64 120 h22 M63 134 h24 M62 148 h26 M61 162 h28" stroke="#e9a48c" stroke-width="3" fill="none" opacity=".8"/>
    <path d="M64 100 Q46 102 40 122 L38 180 Q48 192 62 186 L66 132 Z" fill="#e08a55" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M86 100 Q104 102 110 122 L112 180 Q102 192 88 186 L84 132 Z" fill="#e59a63" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M42 168 q8 4 16 1 M98 169 q8 3 14 -1" fill="none" stroke="#b36540" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="52" cy="124" r="3.2" fill="#f7d28a" stroke="${INK}" stroke-width="2"/>
    <circle cx="49" cy="140" r="3.2" fill="#f7d28a" stroke="${INK}" stroke-width="2"/>

    <!-- left arm -->
    <g class="d-arm-l">
      <path d="M42 112 Q28 140 36 166" fill="none" stroke="${INK}" stroke-width="21" stroke-linecap="round"/>
      <path d="M42 112 Q28 140 36 166" fill="none" stroke="#e08a55" stroke-width="13" stroke-linecap="round"/>
      <circle cx="37" cy="171" r="9" fill="#cf9369" stroke="${INK}" stroke-width="4"/>
    </g>

    <!-- right arm + mug -->
    <g class="d-arm-r">
      <path d="M106 112 Q120 134 114 154" fill="none" stroke="${INK}" stroke-width="21" stroke-linecap="round"/>
      <path d="M106 112 Q120 134 114 154" fill="none" stroke="#e59a63" stroke-width="13" stroke-linecap="round"/>
      <circle cx="114" cy="160" r="8.5" fill="#cf9369" stroke="${INK}" stroke-width="4"/>
      <rect x="103" y="142" width="22" height="22" rx="5" fill="#fbf0dc" stroke="${INK}" stroke-width="4"/>
      <path d="M125 148 q9 0 9 6 q0 6 -9 6" fill="none" stroke="${INK}" stroke-width="4"/>
      <path d="M114 148.5 c-2.5 -3.5 -8 -2 -7 2.5 c0.8 3.5 7 6 7 6 s6.2 -2.5 7 -6 c1 -4.5 -4.5 -6 -7 -2.5 Z" fill="#dd6a4f"/>
    </g>

    <!-- neck -->
    <rect x="67" y="85" width="16" height="17" rx="5" fill="#c98d63" stroke="${INK}" stroke-width="4"/>

    <!-- head -->
    <g class="danai-head">
      <circle cx="47" cy="72" r="7" fill="#c98d63" stroke="${INK}" stroke-width="4"/>
      <circle cx="103" cy="72" r="7" fill="#c98d63" stroke="${INK}" stroke-width="4"/>
      <ellipse cx="75" cy="68" rx="28" ry="29" fill="#cf9369" stroke="${INK}" stroke-width="4.5"/>
      <!-- hair -->
      <path d="M46 76 C40 44 55 27 75 27 C96 27 111 44 104 76 C104 58 96 51 88 49 C74 55 59 50 53 68 Z" fill="#39231f" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
      <circle cx="83" cy="24" r="16" fill="#39231f" stroke="${INK}" stroke-width="4.5"/>
      <path d="M76 16 q8 2 12 8 M74 32 q9 3 18 -2" fill="none" stroke="#6a4a3e" stroke-width="3" stroke-linecap="round"/>
      <path d="M70 26 q4 -8 12 -8" fill="none" stroke="#e58d72" stroke-width="5" stroke-linecap="round"/>
      <!-- fringe -->
      <path d="M52 61 C57 42 88 37 99 58 C90 51 82 50 75 55 C67 48 58 53 52 61 Z" fill="#39231f"/>
      <!-- glasses + eyes -->
      <g class="d-eyes">
        <circle cx="64" cy="71" r="2.9" fill="#2c1b26"/>
        <circle cx="87" cy="71" r="2.9" fill="#2c1b26"/>
      </g>
      <circle cx="64" cy="71" r="10.5" fill="rgba(255,255,255,.16)" stroke="#efb05e" stroke-width="3" stroke="${INK}"/>
      <circle cx="87" cy="71" r="10.5" fill="rgba(255,255,255,.16)" stroke="#efb05e" stroke-width="3" stroke="${INK}"/>
      <path d="M74.5 70 h2.5 M53 68 l-5 -2 M98 68 l5 -2" fill="none" stroke="#efb05e" stroke-width="3" stroke-linecap="round"/>
      <!-- cheeks, nose, smile -->
      <ellipse cx="58" cy="83" rx="5" ry="3" fill="#e27f73" opacity=".5"/>
      <ellipse cx="92" cy="83" rx="5" ry="3" fill="#e27f73" opacity=".5"/>
      <path d="M75 74 q-2 4 1 6" fill="none" stroke="#8a563c" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M66 85 q9 8 18 0" fill="none" stroke="#5a2f2a" stroke-width="3.2" stroke-linecap="round"/>
      <!-- earrings -->
      <circle cx="44" cy="83" r="6" fill="none" stroke="#f2b65b" stroke-width="3"/>
      <circle cx="106" cy="83" r="6" fill="none" stroke="#f2b65b" stroke-width="3"/>
      <!-- clip -->
      <path d="M94 48 l7 -4 l2 7 l-7 3 Z" fill="#f6d27a" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    </g>
  </g>
</svg>`;
}

/* ---------- icons ---------- */

const svg = (inner, viewBox = '0 0 24 24', extra = '') =>
  `<svg viewBox="${viewBox}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${inner}</svg>`;

export const ICONS = {
  paw: `<svg viewBox="0 0 32 32" aria-hidden="true"><ellipse cx="16" cy="21" rx="8.4" ry="6.8" fill="#fff5e4"/><ellipse cx="7.2" cy="13.5" rx="3.5" ry="4.4" fill="#fff5e4" transform="rotate(-22 7.2 13.5)"/><ellipse cx="13" cy="8.6" rx="3.6" ry="4.7" fill="#fff5e4"/><ellipse cx="19.8" cy="8.8" rx="3.6" ry="4.7" fill="#fff5e4"/><ellipse cx="25.2" cy="13.9" rx="3.5" ry="4.4" fill="#fff5e4" transform="rotate(22 25.2 13.9)"/></svg>`,

  living: svg('<path d="M5 11V8.2A2.2 2.2 0 0 1 7.2 6h9.6A2.2 2.2 0 0 1 19 8.2V11"/><path d="M3.5 12.2a2 2 0 0 1 4 0V15h9v-2.8a2 2 0 0 1 4 0v5.3H3.5z"/><path d="M5.5 18v2M18.5 18v2"/>'),
  call: svg('<path d="M4 10.2v3.6h3.2l6.3 4.2V6L7.2 10.2z"/><path d="M16.6 9.2a4 4 0 0 1 0 5.6M18.8 7a7 7 0 0 1 0 10"/><path d="M7.2 13.8l1.1 4.2h2.2l-.9-3.6"/>'),
  kitchen: svg('<path d="M4 10h16v3a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M20 11h1.2a2.3 2.3 0 0 1 0 4.6H20"/><path d="M9 6.5c0-1.2 1-1.6 1-2.8M13 6.5c0-1.2 1-1.6 1-2.8"/>'),
  bedroom: svg('<path d="M3 18V7"/><path d="M3 15h18v3"/><path d="M21 15v-2.5a2.5 2.5 0 0 0-2.5-2.5H11V15"/><circle cx="7.3" cy="11.6" r="1.8"/>'),
  clock: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  album: svg('<rect x="3.5" y="5" width="17" height="14" rx="3"/><circle cx="9" cy="10" r="1.7"/><path d="M4.5 17l5-4.5 3.5 3 3-2.5 3.5 4"/>'),
  shop: svg('<path d="M5 8h14l1 11.5H4z"/><path d="M8.5 8V6.5a3.5 3.5 0 0 1 7 0V8"/>'),
  camera: svg('<path d="M4 8.5h3l1.2-2h7.6l1.2 2h3a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 20 19.5H4A1.5 1.5 0 0 1 2.5 18V10A1.5 1.5 0 0 1 4 8.5z"/><circle cx="12" cy="13.8" r="3.6"/>'),
  soundOn: svg('<path d="M4 9.5h3l4-3.5v12l-4-3.5H4z"/><path d="M15 9a4 4 0 0 1 0 6M17.5 6.5a7.5 7.5 0 0 1 0 11"/>'),
  soundOff: svg('<path d="M4 9.5h3l4-3.5v12l-4-3.5H4z"/><path d="M15.5 9.5l5 5M20.5 9.5l-5 5"/>'),
  heart: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3S4 15.7 4 9.9A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.9c0 5.8-8 10.4-8 10.4z" fill="#f19a8a" stroke="#fff0dd" stroke-width="1.3"/></svg>`,
  bowl: svg('<path d="M3.5 11h17l-1.8 4.8a3.5 3.5 0 0 1-3.3 2.2H8.6a3.5 3.5 0 0 1-3.3-2.2z"/><path d="M7 11c0-1.7 1.7-2.4 2.5-3.5M11.5 11c0-1.7 1.7-2.4 2.5-3.5M15.5 10.6c.2-1 .9-1.6 1.7-2.1"/>'),
  drop: svg('<path d="M12 3.5S5.8 10.6 5.8 14.6a6.2 6.2 0 0 0 12.4 0C18.2 10.6 12 3.5 12 3.5z"/><path d="M9.2 14.8a2.8 2.8 0 0 0 2.6 2.8"/>'),
  fish: svg('<path d="M3 12c2.8-4 8-4.5 11.5 0-3.5 4.5-8.7 4-11.5 0z"/><path d="M14.5 12l6-4v8z"/><circle cx="7" cy="11" r=".7" fill="currentColor"/>'),
  brush: svg('<path d="M4.5 19.5l3-1 9.8-9.8-2-2L5.5 16.5z"/><path d="M14.2 5.8l2 2 2.2-2.2a1.4 1.4 0 0 0-2-2z"/><path d="M5.5 15.5l1 3M8 15l.8 2.4M10.2 13l.7 2"/>'),
  moon: svg('<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8.2 8.2 0 1 0 10 10z"/><path d="M17 5.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z"/>'),
  sparkle: svg('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M18.5 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>'),
  feather: svg('<path d="M19.5 4.5c-5.5.5-10 4-11.8 10.2L5 19.5l4.8-2.7C16 15 19.2 10.2 19.5 4.5z"/><path d="M5 19.5L14 10M9.5 15.5l-.5-3.5M12.5 12.5l-.5-3.5"/>'),
  bowlEmpty: svg('<path d="M3.5 11h17l-1.8 4.8a3.5 3.5 0 0 1-3.3 2.2H8.6a3.5 3.5 0 0 1-3.3-2.2z"/><path d="M8 8l8 0"/>'),
  sun: svg('<circle cx="12" cy="12" r="4.2"/><path d="M12 2.8v2.2M12 19v2.2M2.8 12H5M19 12h2.2M5.5 5.5L7 7M17 17l1.5 1.5M18.5 5.5L17 7M7 17l-1.5 1.5"/>'),
  cloud: svg('<path d="M7 18h10a4 4 0 0 0 .6-8 6 6 0 0 0-11.4 1.6A3.3 3.3 0 0 0 7 18z"/>'),
  check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  home: svg('<path d="M4 11l8-7 8 7v8.5H4z"/><path d="M9.5 19.5V14h5v5.5"/>'),
  bathroom: svg('<path d="M3.5 12h17v2.5a4.5 4.5 0 0 1-4.5 4.5H8a4.5 4.5 0 0 1-4.5-4.5z"/><path d="M6 12V6.2A2.2 2.2 0 0 1 8.2 4a2.2 2.2 0 0 1 2.2 2.2"/><path d="M6.5 19.5L5.8 21M17.5 19.5l.7 1.5"/><circle cx="11" cy="7.2" r=".9" fill="currentColor" stroke="none"/><circle cx="14.2" cy="9" r=".7" fill="currentColor" stroke="none"/>'),
  settings: svg('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
  music: svg('<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.6"/><circle cx="16.5" cy="16" r="2.6"/>'),
  wardrobe: svg('<rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M12 4v16"/><path d="M9.6 11.5v2.2M14.4 11.5v2.2"/>'),
  sponge: svg('<path d="M4.5 13.5c0-3 2.4-5.2 5.4-5.2 2.2 0 3.6.9 4.6 2.1 2.9.1 5 1.9 5 4.3 0 2.4-2.2 4.3-5.2 4.3H9.2c-2.7 0-4.7-2.2-4.7-5.5z"/><circle cx="9" cy="13" r="1"/><circle cx="13.5" cy="15.5" r=".8"/><circle cx="15.5" cy="11.5" r=".6"/>'),
  soup: svg('<path d="M3.5 11.5h17a8.5 8.5 0 0 1-3.1 6.4H6.6a8.5 8.5 0 0 1-3.1-6.4z"/><path d="M8.5 19.5h7"/><path d="M8.5 8c0-1.4 1.2-1.6 1.2-3M12 8c0-1.4 1.2-1.6 1.2-3M15.5 8c0-1.4 1.2-1.6 1.2-3"/><circle cx="9.4" cy="13.4" r=".9" fill="currentColor"/><circle cx="13" cy="13.9" r=".9" fill="currentColor"/><circle cx="15.4" cy="12.9" r=".8" fill="currentColor"/>'),
  bubbles: svg('<circle cx="8" cy="15" r="4"/><circle cx="15" cy="9" r="5"/><circle cx="18" cy="17" r="2.2"/><path d="M13 7a2 2 0 0 1 2-2"/>'),
};

/* ---------- item emoji / art ---------- */

export const ITEM_EMOJI = {
  kibble: '🥣', salmon: '🐟', broth: '🍲', tuna: '🥫', medley: '🥕', roast: '🍗',
  paper: '🧶', feather: '🪶', mouse: '🐭', laser: '🔴', banana: '🍌', puzzle: '🧩', bubbles: '🫧',
  'cat-tree': '🪜', perch: '🪟', vinyl: '🎵', fiddle: '🪴',
  'treat-jar': '🍪', fountain: '⛲', feeder: '⚙️', herbs: '🌿',
  'cloud-bed': '☁️', fairy: '✨', 'moon-lamp': '🌙', nook: '📚',
  'kitty-plush': '🧿',
  'wear-bandana': '🧣', 'wear-bowtie': '🎀', 'wear-flower': '🌺', 'wear-sailor': '🧢', 'wear-sweater': '🧶', 'wear-party': '🎉',
  'wear-bell': '🔔', 'wear-scarf': '🧣', 'wear-glasses': '👓', 'wear-crown': '👑',
};

export const ITEM_ART = {
  feather: `<svg viewBox="0 0 64 64"><path d="M50 8C30 10 18 24 14 46l-5 10 11-6c18-2 29-16 30-42z" fill="#f4c675" stroke="#3a2218" stroke-width="3.5" stroke-linejoin="round"/><path d="M13 54C22 38 34 24 48 12" stroke="#3a2218" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M24 36l-2-9M31 29l-2-9M22 40l9 2M30 32l8 2" stroke="#c56a4b" stroke-width="3" stroke-linecap="round" fill="none"/></svg>`,
  mouse: `<svg viewBox="0 0 64 64"><ellipse cx="30" cy="38" rx="20" ry="14" fill="#9bb59c" stroke="#3a2218" stroke-width="3.5"/><circle cx="20" cy="27" r="8" fill="#b9cdb5" stroke="#3a2218" stroke-width="3.5"/><circle cx="33" cy="25" r="7" fill="#b9cdb5" stroke="#3a2218" stroke-width="3.5"/><circle cx="21" cy="28" r="3" fill="#e58d82"/><circle cx="32" cy="26" r="2.6" fill="#e58d82"/><circle cx="44" cy="36" r="2.2" fill="#2c1b26"/><path d="M49 40c5 2 7 7 4 10s-8 1-8-3" stroke="#c56a4b" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M14 34l-6-2M14 40l-7 2" stroke="#3a2218" stroke-width="2.4" stroke-linecap="round"/></svg>`,
  laser: `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="22" fill="rgba(255,107,96,.18)"/><circle cx="32" cy="32" r="13" fill="rgba(255,107,96,.3)"/><circle cx="32" cy="32" r="6.5" fill="#ff5f57"/><circle cx="30" cy="30" r="2" fill="#fff3ea"/></svg>`,
  banana: `<svg viewBox="0 0 64 64"><path d="M12 20c2 22 15 34 38 28 3-1 4-5 0-6-16 2-26-6-30-22-1-4-9-4-8 0z" fill="#f2c85d" stroke="#3a2218" stroke-width="3.5" stroke-linejoin="round"/><path d="M14 18l-2-6 6 2z" fill="#7d6a3a" stroke="#3a2218" stroke-width="3" stroke-linejoin="round"/><path d="M22 28c3 9 11 15 22 16" stroke="#c99a36" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`,
  puzzle: `<svg viewBox="0 0 64 64"><rect x="12" y="14" width="40" height="36" rx="7" fill="#8aa9c2" stroke="#3a2218" stroke-width="3.5"/><rect x="19" y="21" width="26" height="22" rx="4" fill="#3f5f7a"/><circle cx="26" cy="29" r="4" fill="#f4c675"/><circle cx="38" cy="29" r="4" fill="#f4c675"/><circle cx="32" cy="37" r="4" fill="#f19a8a"/><path d="M12 26H8M52 38h4" stroke="#3a2218" stroke-width="3.5" stroke-linecap="round"/></svg>`,
  bubbles: `<svg viewBox="0 0 64 64"><circle cx="22" cy="24" r="11" fill="rgba(168,214,228,.55)" stroke="#3a2218" stroke-width="3"/><circle cx="43" cy="18" r="6" fill="rgba(244,198,117,.7)" stroke="#3a2218" stroke-width="3"/><circle cx="42" cy="40" r="13" fill="rgba(241,154,138,.45)" stroke="#3a2218" stroke-width="3"/><circle cx="20" cy="45" r="6" fill="rgba(155,181,156,.7)" stroke="#3a2218" stroke-width="3"/><path d="M18 20a4 4 0 0 1 4-4M38 37a5 5 0 0 1 4-3" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>`,
};

export const TOY_ART = {
  paper: `<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="24" fill="#f4c675" stroke="#3a2218" stroke-width="3.5"/><path d="M22 30c14 0 28 10 34 24M25 50c10-16 24-22 36-20M40 16c-4 14 0 32 8 46" fill="none" stroke="#c56a4b" stroke-width="3" stroke-linecap="round"/><path d="M58 26c6-6 12-2 8 4s-10 6-10 0" fill="none" stroke="#3a2218" stroke-width="3"/></svg>`,
  feather: `<svg viewBox="0 0 80 80"><path d="M66 8C38 10 22 28 18 56L8 72l17-8c26-4 40-24 41-56z" fill="#f4c675" stroke="#3a2218" stroke-width="4" stroke-linejoin="round"/><path d="M14 70C28 50 44 32 62 14" stroke="#3a2218" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M32 44l-3-11M40 36l-3-11M31 48l12 2M40 38l10 2" stroke="#c56a4b" stroke-width="3.2" stroke-linecap="round" fill="none"/><circle cx="46" cy="22" r="5" fill="#e58d72" opacity=".85"/></svg>`,
  mouse: `<svg viewBox="0 0 80 80"><ellipse cx="36" cy="46" rx="25" ry="17" fill="#9bb59c" stroke="#3a2218" stroke-width="4"/><circle cx="24" cy="32" r="10" fill="#b9cdb5" stroke="#3a2218" stroke-width="4"/><circle cx="41" cy="29" r="9" fill="#b9cdb5" stroke="#3a2218" stroke-width="4"/><circle cx="25" cy="33" r="3.6" fill="#e58d82"/><circle cx="40" cy="30" r="3.2" fill="#e58d82"/><circle cx="53" cy="44" r="2.8" fill="#2c1b26"/><path d="M60 49c6 3 8 9 4 12s-9 1-9-4" stroke="#c56a4b" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M16 41l-8-2M16 49l-8 3" stroke="#3a2218" stroke-width="3" stroke-linecap="round"/><path d="M34 20l14-8" stroke="#3a2218" stroke-width="3" stroke-linecap="round"/><path d="M48 12l5 6M52 16l7-1" stroke="#f4c675" stroke-width="3" stroke-linecap="round"/></svg>`,
  laser: `<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="30" fill="rgba(255,107,96,.16)"/><circle cx="40" cy="40" r="18" fill="rgba(255,107,96,.3)"/><circle cx="40" cy="40" r="9" fill="#ff5f57"/><circle cx="37" cy="37" r="2.8" fill="#fff3ea"/></svg>`,
  banana: `<svg viewBox="0 0 80 80"><path d="M14 22c3 28 19 43 48 36 4-1 5-6 0-7-20 2-33-8-38-28-1-5-11-5-10-1z" fill="#f2c85d" stroke="#3a2218" stroke-width="4" stroke-linejoin="round"/><path d="M16 20l-2-8 8 2z" fill="#7d6a3a" stroke="#3a2218" stroke-width="3.5" stroke-linejoin="round"/><path d="M26 33c4 11 14 19 28 20" stroke="#c99a36" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>`,
  puzzle: `<svg viewBox="0 0 80 80"><rect x="14" y="18" width="52" height="46" rx="9" fill="#8aa9c2" stroke="#3a2218" stroke-width="4"/><rect x="23" y="27" width="34" height="28" rx="5" fill="#3f5f7a"/><circle cx="32" cy="37" r="5" fill="#f4c675"/><circle cx="48" cy="37" r="5" fill="#f4c675"/><circle cx="40" cy="47" r="5" fill="#f19a8a"/><path d="M14 32H9M66 48h5" stroke="#3a2218" stroke-width="4" stroke-linecap="round"/><path d="M28 14l6-5M52 14l-6-5" stroke="#f4c675" stroke-width="4" stroke-linecap="round"/></svg>`,
  bubbles: `<svg viewBox="0 0 80 80"><circle cx="28" cy="30" r="14" fill="rgba(168,214,228,.55)" stroke="#3a2218" stroke-width="3.5"/><circle cx="54" cy="22" r="8" fill="rgba(244,198,117,.75)" stroke="#3a2218" stroke-width="3.5"/><circle cx="52" cy="50" r="16" fill="rgba(241,154,138,.5)" stroke="#3a2218" stroke-width="3.5"/><circle cx="26" cy="56" r="8" fill="rgba(155,181,156,.75)" stroke="#3a2218" stroke-width="3.5"/><path d="M23 25a5 5 0 0 1 5-5M47 46a6 6 0 0 1 5-4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`,
};

/* ---------- Danny, the neighbour down the hall (same 150x276 portrait as Danai). ----------
   Straight dark centre-parted hair, round glasses, a light moustache and a charcoal tee
   printed with an Aegean wave motif. ---------- */

export function dannySvg() {
  return `
<svg viewBox="0 0 150 276" role="img" aria-label="Danny, a friendly young man with straight dark centre-parted hair falling to his ears, round glasses, a light moustache and a charcoal tee with an Aegean wave print">
  <ellipse cx="75" cy="267" rx="47" ry="7.5" fill="rgba(44,27,38,.22)"/>
  <g class="danny-body">
    <!-- back of the hair: a straight, ear/jaw-length bob silhouette with a little crown volume -->
    <path d="M29 92 C23 62 34 36 52 29 C62 25 88 25 98 29 C116 36 127 62 121 92 C120 102 118 110 113 116 C110 112 108 106 108 100 L42 100 C42 106 40 112 37 116 C32 110 30 102 29 92 Z" fill="#2f2428" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M33 96 C32 103 31 109 30 113 M117 96 C118 103 119 109 120 113" fill="none" stroke="#4a3a3c" stroke-width="3" stroke-linecap="round" opacity=".85"/>

    <!-- dark blue-grey jeans -->
    <path d="M56 170 L73 170 L69 246 L54 246 Z" fill="#46546e" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M77 170 L94 170 L96 246 L81 246 Z" fill="#46546e" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M58 179 L56.5 239 M92 179 L93.5 239" fill="none" stroke="#63728e" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>

    <!-- white sneakers with dark soles and laces -->
    <ellipse cx="60" cy="254" rx="17" ry="8.5" fill="#f8f4ea" stroke="${INK}" stroke-width="4.5"/>
    <ellipse cx="91" cy="254" rx="17" ry="8.5" fill="#f8f4ea" stroke="${INK}" stroke-width="4.5"/>
    <path d="M46 258 Q60 264 74.5 258 M76.5 258 Q91 264 105 258" fill="none" stroke="#2b2b33" stroke-width="4" stroke-linecap="round"/>
    <path d="M55 250 h9 M54 253.5 h11 M87 250 h9 M86 253.5 h11" fill="none" stroke="#2b2b33" stroke-width="2.4" stroke-linecap="round"/>

    <!-- left arm (down) and right arm (raised in a small wave) -->
    <g class="danny-arm-l">
      <path d="M48 140 Q35 158 36 179" fill="none" stroke="${INK}" stroke-width="17" stroke-linecap="round"/>
      <path d="M48 140 Q35 158 36 179" fill="none" stroke="#ffe1d4" stroke-width="9.5" stroke-linecap="round"/>
      <circle cx="36" cy="185.5" r="7.8" fill="#ffe1d4" stroke="${INK}" stroke-width="4"/>
    </g>
    <g class="danny-arm-r">
      <path d="M102 140 Q119 131 126 113" fill="none" stroke="${INK}" stroke-width="17" stroke-linecap="round"/>
      <path d="M102 140 Q119 131 126 113" fill="none" stroke="#ffe1d4" stroke-width="9.5" stroke-linecap="round"/>
      <circle cx="127.5" cy="106.5" r="8" fill="#ffe1d4" stroke="${INK}" stroke-width="4"/>
      <path d="M123.2 102.6 q-2.2 4 -.4 8 M128 100.4 q2.2 4 .8 8.6" fill="none" stroke="#d99b8c" stroke-width="1.8" stroke-linecap="round"/>
    </g>

    <!-- neck (the tee neckline is drawn over its base) -->
    <rect x="68.5" y="101" width="13" height="25" rx="5" fill="#ffe1d4" stroke="${INK}" stroke-width="4"/>

    <!-- charcoal tee with short sleeves -->
    <path d="M57 121 Q64 116 67 117 Q75 129 83 117 Q86 116 93 121 L97 175 Q75 183 53 175 Z" fill="#2b2b33" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M57 121 Q44 124 38 143 L51 149 L61 136 Z" fill="#2b2b33" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M93 121 Q106 124 112 143 L99 149 L89 136 Z" fill="#2b2b33" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M61 130 Q57 144 57 164 M89 130 Q93 144 93 164" fill="none" stroke="#3d3d4a" stroke-width="2.4" stroke-linecap="round"/>

    <!-- Aegean wave chest print: three rows of blue waves under a little gold sun -->
    <g class="danny-print">
      <g fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M62 146 q3 -5 6 0 t6 0 t6 0 t6 0" stroke="#9cc4e0" stroke-width="5.4"/>
        <path d="M62 146 q3 -5 6 0 t6 0 t6 0 t6 0" stroke="#1f6fb0" stroke-width="3.2"/>
        <path d="M62 155 q3 -5 6 0 t6 0 t6 0 t6 0" stroke="#9cc4e0" stroke-width="5.4"/>
        <path d="M62 155 q3 -5 6 0 t6 0 t6 0 t6 0" stroke="#15528a" stroke-width="3.2"/>
        <path d="M62 164 q3 -5 6 0 t6 0 t6 0 t6 0" stroke="#9cc4e0" stroke-width="5.4"/>
        <path d="M62 164 q3 -5 6 0 t6 0 t6 0 t6 0" stroke="#1f6fb0" stroke-width="3.2"/>
      </g>
      <circle cx="82.5" cy="136.6" r="3.6" fill="#efb05e" stroke="#f8f4ea" stroke-width="1.2"/>
      <path d="M82.5 130.2 v2.2 M82.5 140.8 v2.2 M76.1 136.6 h2.2 M86.7 136.6 h2.2 M78 132.1 l1.5 1.5 M85.5 139.6 l1.5 1.5 M87 132.1 l-1.5 1.5 M79.5 139.6 l-1.5 1.5" fill="none" stroke="#efb05e" stroke-width="1.4" stroke-linecap="round"/>
    </g>

    <!-- head, ears and face -->
    <g class="danny-head">
      <ellipse cx="43" cy="84" rx="5" ry="7.5" fill="#ffe1d4" stroke="${INK}" stroke-width="4"/>
      <ellipse cx="107" cy="84" rx="5" ry="7.5" fill="#ffe1d4" stroke="${INK}" stroke-width="4"/>
      <ellipse cx="75" cy="81" rx="33" ry="35" fill="#ffe1d4" stroke="${INK}" stroke-width="4.5"/>

      <!-- light stubble along the jaw and chin -->
      <g fill="none" stroke="#2f2428" stroke-width="3.6" stroke-linecap="round" opacity=".35">
        <path d="M48 96 C51 108 62 115 75 116 C88 115 99 108 102 96"/>
        <path d="M54 103 q4 6 10 8 M96 103 q-4 6 -10 8 M61 110 q4 2.2 8 2.6 M89 110 q-4 2.2 -8 2.6 M68 113 q3.5 1.2 7 1.2 M65.8 96.2 q1.7 1.4 3 1.7 M84.2 96.2 q-1.7 1.4 -3 1.7"/>
      </g>

      <!-- straight centre-parted curtains: two flat sections falling from the middle part
           past the temples, over the ears, with rounded ends at ear/jaw level -->
      <g class="danny-hair">
        <!-- viewer's left curtain -->
        <path d="M74.8 32.5 C69 29.6 58 31.6 49 41 C39 51 31.4 68 30 86 C29.2 98 32.5 111 41.5 115.4 C45.4 117.3 48.4 114.6 47.6 110.2 C45.6 102.5 46 92 47.8 83 C49.4 73 54.4 65.6 61.2 59.6 C67.4 54.4 71.6 44.6 74.8 32.5 Z" fill="#2f2428" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
        <!-- viewer's right curtain -->
        <path d="M75.2 32.5 C81 29.6 92 31.6 101 41 C111 51 118.6 68 120 86 C120.8 98 117.5 111 108.5 115.4 C104.6 117.3 101.6 114.6 102.4 110.2 C104.4 102.5 104 92 102.2 83 C100.6 73 95.6 65.6 88.8 59.6 C82.6 54.4 78.4 44.6 75.2 32.5 Z" fill="#2f2428" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>

        <!-- a sliver of scalp along the centre part so the parting reads clearly -->
        <path d="M75 30.4 Q72.5 34.2 73.4 39.6 Q75 42.2 76.6 39.6 Q77.5 34.2 75 30.4 Z" fill="#ecc0b2"/>

        <!-- thin lighter-brown strand lines following the fall of the hair -->
        <g fill="none" stroke="#4a3a3c" stroke-linecap="round" opacity=".9">
          <path d="M71.4 36.5 C68 46 63 54.5 56.5 61.5" stroke-width="2.6"/>
          <path d="M64 37 C54 44 46 56 42 72 C39.5 84 39 98 42 110.5" stroke-width="2.6"/>
          <path d="M56 45 C46 54 38 68 35.5 84" stroke-width="2.4"/>
          <path d="M78.6 36.5 C82 46 87 54.5 93.5 61.5" stroke-width="2.6"/>
          <path d="M86 37 C96 44 104 56 108 72 C110.5 84 111 98 108 110.5" stroke-width="2.6"/>
          <path d="M94 45 C104 54 112 68 114.5 84" stroke-width="2.4"/>
        </g>
      </g>

      <!-- soft brows, eyes and nose -->
      <path d="M55.5 73.5 Q62 70.5 68.5 73 M81.5 73 Q88 70.5 94.5 73.5" fill="none" stroke="#3a2b2e" stroke-width="3.4" stroke-linecap="round"/>
      <ellipse cx="62.5" cy="82.5" rx="2.7" ry="3.3" fill="#2f2428"/>
      <ellipse cx="87.5" cy="82.5" rx="2.7" ry="3.3" fill="#2f2428"/>
      <circle cx="61.7" cy="81.4" r=".9" fill="#ffffff"/>
      <circle cx="86.7" cy="81.4" r=".9" fill="#ffffff"/>
      <path d="M75 86.5 q-2 4.2 .4 5.8 q1.6 1 3.2 -.2" fill="none" stroke="#d99b8c" stroke-width="2.5" stroke-linecap="round"/>

      <!-- thin round glasses with a bridge and temple arms -->
      <g stroke="#f8f4ea" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="62.5" cy="82.5" r="10.2" fill="rgba(255,255,255,.28)"/>
        <circle cx="87.5" cy="82.5" r="10.2" fill="rgba(255,255,255,.28)"/>
        <path d="M72.7 81.4 Q75 79.4 77.3 81.4" fill="none"/>
        <path d="M52.3 81.2 L46.4 79.4 M97.7 81.2 L103.6 79.4" fill="none"/>
      </g>
      <path d="M56.3 76.6 q3 -2.6 7 -2.8 M81.3 73.8 q4 .2 7 2.8" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="1.6" stroke-linecap="round"/>

      <!-- light moustache, shy smile and a hint of blush -->
      <path d="M67.5 97.4 Q71.5 94.2 75 96.4 Q78.5 94.2 82.5 97.4 Q78 99 75 97.6 Q72 99 67.5 97.4 Z" fill="#3a2b2e" stroke="#3a2b2e" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M68.5 101 Q75 106.2 81.5 101" fill="none" stroke="#a0503f" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M73 105 q2 1 4 0" fill="none" stroke="#d99b8c" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>
      <ellipse cx="54" cy="96" rx="5.4" ry="3.2" fill="#e0906a" opacity=".3"/>
      <ellipse cx="96" cy="96" rx="5.4" ry="3.2" fill="#e0906a" opacity=".3"/>
    </g>
  </g>
</svg>`;
}

/* ---------- Collectible gift (90x110): the evil-eye "mati" charm Danny brings ----------
   A blue-and-white glass eye on a little wooden display stand, with beads and a tassel.
   (The internal function name is kept from the old figurine so both the 3D scene and the
   2D fallback pick it up.) ---------- */

/* Danny's housewarming gift: a warm bowl of Greek chickpea soup (revithia) with chickpeas,
   herbs, a swirl of oil, a wooden spoon and steam curling up from the rim. */
export function soupSvg() {
  return `
<svg viewBox="0 0 90 100" role="img" aria-label="A warm bowl of chickpea soup with chickpeas, herbs and steam">
  <ellipse cx="45" cy="92" rx="32" ry="5" fill="rgba(44,27,38,.18)"/>

  <!-- steam curling up from the bowl -->
  <g class="soup-steam" fill="none" stroke="#c9b79c" stroke-width="2.8" stroke-linecap="round" opacity=".85">
    <path d="M31 34 q-6 -7 0 -13 q6 -6 0 -11"/>
    <path d="M45 30 q-6 -7 0 -13 q6 -6 0 -11"/>
    <path d="M59 34 q-6 -7 0 -13 q6 -6 0 -11"/>
  </g>

  <!-- golden chickpea broth -->
  <ellipse cx="45" cy="52" rx="33" ry="11.5" fill="#f0b24a" stroke="${INK}" stroke-width="3.4"/>
  <ellipse cx="45" cy="53.2" rx="26" ry="7.6" fill="#f7c968"/>
  <!-- chickpeas floating in the broth -->
  <g stroke="${INK}" stroke-width="1.8">
    <circle cx="30" cy="52" r="4.2" fill="#f3d79a"/>
    <circle cx="40" cy="48.4" r="4" fill="#ecc47a"/>
    <circle cx="50" cy="54" r="4.3" fill="#f3d79a"/>
    <circle cx="60" cy="50.4" r="4" fill="#ecc47a"/>
    <circle cx="43.4" cy="56" r="3.6" fill="#f3d79a"/>
    <circle cx="55.4" cy="47" r="3.2" fill="#f3d79a"/>
  </g>
  <!-- chopped herbs and a swirl of oil -->
  <path d="M35 53.6 q3 -2 6 0 M48 50.6 q3 -2 6 .4 M53 56 q2.6 -1.6 5 0" fill="none" stroke="#5f8f3e" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M39 58.6 q8 3.4 17 -1.2" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2.2" stroke-linecap="round"/>

  <!-- white bowl with an Aegean-blue rim and a little Greek-key band -->
  <path d="M10 52 q0 30 35 32 q35 -2 35 -32 z" fill="#f8f4ea" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
  <path d="M13 52 q4 26 32 28" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M19 64 q26 8 52 0" fill="none" stroke="#1f6fb0" stroke-width="4.2" stroke-linecap="round"/>
  <path d="M23 69.5 h5 v4 h-5 M33 71 h5 v-3 M44 72 h4 M54 70.5 h5 v4 M64 68.5 h4" fill="none" stroke="#1f6fb0" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
  <!-- bowl foot -->
  <path d="M33 84 q12 5 24 0 l-2 6 q-10 3 -20 0 z" fill="#e9e3d6" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <!-- a wooden spoon resting on the rim -->
  <path d="M68 48 l14 -12" fill="none" stroke="${INK}" stroke-width="7.4" stroke-linecap="round"/>
  <path d="M68 48 l14 -12" fill="none" stroke="#b9855a" stroke-width="4" stroke-linecap="round"/>
</svg>`;
}
