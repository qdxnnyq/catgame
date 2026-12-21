/* =========================================================
   Danai's Cat House — mini-games
   Exports: startScoopGame, startBathGame, closeMiniGame
   Self-contained apart from one local import: the game's official Ash
   illustration, catSvg() from ./art.js, used by the bubble-bath scene.
   No network, no audio.
   Each game mounts its own overlay on <body> and removes it on close.
   Styles live in css/minigames.css (all classes prefixed mg-).
   ========================================================= */

import { catSvg } from './art.js';

let activeGame = null;
let gameSeq = 0;

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const r3 = (v) => Math.round(v * 1000) / 1000;

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function notify(onFinish, result) {
  if (typeof onFinish === 'function') onFinish(result);
}

/* ---------------- shared overlay plumbing ---------------- */

function buildOverlay({ kind, eyebrow, title, instr }) {
  const id = `mgTitle${++gameSeq}`;
  const root = document.createElement('div');
  root.className = `mg-overlay mg-${kind}`;
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-labelledby', id);
  root.innerHTML = `
    <div class="mg-card" tabindex="-1">
      <div class="mg-head">
        <div class="mg-head-copy">
          <p class="mg-eyebrow">${eyebrow}</p>
          <h2 class="mg-title" id="${id}">${title}</h2>
        </div>
        <button class="mg-close" type="button" aria-label="Close ${title}"><span class="mg-sr">Close</span></button>
      </div>
      <p class="mg-instr">${instr}</p>
      <div class="mg-body"></div>
    </div>`;
  return {
    root,
    card: root.querySelector('.mg-card'),
    body: root.querySelector('.mg-body'),
    closeBtn: root.querySelector('.mg-close'),
  };
}

function mountGame(game) {
  game._prevOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  game._prevFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;

  game._onKey = (e) => {
    if (activeGame !== game) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      game.cancel();
      return;
    }
    if (e.key === 'Tab') {
      const focusables = Array.from(
        game.root.querySelectorAll('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')
      ).filter((el) => el.getClientRects().length > 0);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const cur = document.activeElement;
      if (e.shiftKey) {
        if (!focusables.includes(cur)) { e.preventDefault(); last.focus(); }
      } else if (cur === last) {
        e.preventDefault(); first.focus();
      }
    }
  };
  window.addEventListener('keydown', game._onKey, true);

  document.body.appendChild(game.root);
  activeGame = game;
  requestAnimationFrame(() => {
    if (!game._finished && !game._tornDown && document.contains(game.card)) {
      try { game.card.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
    }
  });
}

function teardown(game) {
  if (game._tornDown) return;
  game._tornDown = true;
  window.removeEventListener('keydown', game._onKey, true);
  try { if (typeof game._cleanup === 'function') game._cleanup(); } catch (err) { console.error(err); }
  if (game.root && game.root.parentNode) game.root.parentNode.removeChild(game.root);
  if (activeGame === game) activeGame = null;
  document.body.style.overflow = game._prevOverflow || '';
  if (game._prevFocus && document.contains(game._prevFocus)) {
    try { game._prevFocus.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
  }
}

/* ---------------- 1. Scoop the litter tray ---------------- */

const CLUMP_SVG = `<svg viewBox="0 0 64 48" focusable="false" aria-hidden="true">
  <ellipse cx="32" cy="41" rx="22" ry="5.5" fill="rgba(58,36,22,0.25)"/>
  <path d="M10 35 Q5 25 15 20 Q17 10 29 12 Q37 4 46 12 Q58 13 54 25 Q61 33 49 38 Q37 45 24 40 Q14 42 10 35 Z" fill="#8d6b4c" stroke="#5c4330" stroke-width="2.6" stroke-linejoin="round"/>
  <path d="M19 25 Q23 19 30 21" fill="none" stroke="#b69572" stroke-width="3" stroke-linecap="round"/>
  <circle cx="38" cy="26" r="4.2" fill="#6b4f39"/>
  <circle cx="45" cy="34" r="2.8" fill="#6b4f39"/>
  <circle cx="26" cy="34" r="2.2" fill="#6b4f39"/>
</svg>`;

// Scoop-the-litter economy: every round starts with 8 scoops; each clump found adds 3 more.
const TRIES_START = 8;
const TRIES_PER_FIND = 3;
// Below this many scoops left the counter switches to its "low" look.
const TRIES_LOW = 2;
// Perfect trays earn a base tip of 3 coins plus up to 2 more for scoops saved.
const TIP_BASE = 3;
const TIP_MAX_EXTRA = 2;

export function startScoopGame({ litter = 80, onFinish } = {}) {
  closeMiniGame();

  const litterNum = Number(litter);
  const litterVal = clamp(Number.isFinite(litterNum) ? litterNum : 80, 0, 100);
  const COLS = 6;
  const ROWS = 4;
  const TILE_COUNT = COLS * ROWS;
  // Dirtier tray (low litter) hides more clumps: 4 at 100 litter up to 9 at 0 litter.
  const totalClumps = clamp(Math.round(4 + (1 - litterVal / 100) * 5), 4, 10);

  const order = shuffle(Array.from({ length: TILE_COUNT }, (_, i) => i));
  const clumpTiles = new Set(order.slice(0, totalClumps));
  const dug = new Set();
  let found = 0;
  let triesLeft = TRIES_START;

  const ui = buildOverlay({
    kind: 'scoop',
    eyebrow: 'Mini-game · Chore day',
    title: 'Scoop the Litter Tray',
    instr: `Ash buried ${totalClumps} clumps in the tray. You start with ${TRIES_START} scoops — every tile you dig costs 1 scoop, and every clump you find adds +${TRIES_PER_FIND} more. Dig out every clump for a perfectly clean tray and a bigger treat-coin tip!`,
  });

  const game = {
    root: ui.root,
    card: ui.card,
    _finished: false,
    _tornDown: false,
    _cleanup: null,
  };

  ui.body.innerHTML = `
    <div class="mg-scoop-board" role="group" aria-label="Litter tray, ${COLS} by ${ROWS} sand tiles">
      ${Array.from({ length: TILE_COUNT }, (_, i) => `
        <button class="mg-tile" type="button" data-tile="${i}" aria-label="Sand tile ${i + 1}">
          <span class="mg-sand" aria-hidden="true"></span>
          <span class="mg-hole" aria-hidden="true"></span>
          <span class="mg-clump" aria-hidden="true">${CLUMP_SVG}</span>
          <span class="mg-plus" aria-hidden="true">+1</span>
        </button>`).join('')}
    </div>
    <p class="mg-progress" role="status" aria-live="polite"><span class="mg-progress-main">Clumps found: 0 / ${totalClumps}</span><span class="mg-progress-tries">Scoops left: ${TRIES_START}</span></p>
    <div class="mg-actions">
      <button class="mg-btn mg-btn-primary mg-done" type="button" disabled>Done</button>
    </div>
    <p class="mg-hint">Start with ${TRIES_START} scoops; each tap uses 1, and every clump you find adds +${TRIES_PER_FIND} more.</p>`;

  const board = ui.body.querySelector('.mg-scoop-board');
  const tiles = Array.from(ui.body.querySelectorAll('.mg-tile'));
  const progressEl = ui.body.querySelector('.mg-progress');
  const progressMainEl = ui.body.querySelector('.mg-progress-main');
  const progressTriesEl = ui.body.querySelector('.mg-progress-tries');
  const doneBtn = ui.body.querySelector('.mg-done');
  const hintEl = ui.body.querySelector('.mg-hint');

  // Round state is derived from found / triesLeft:
  //   allFound  → every clump is out, tray is perfect.
  //   exhausted → scoops ran out while clumps are still buried.
  // Either way the round is over: the board locks and Done becomes available.
  const isAllFound = () => found >= totalClumps;
  const isExhausted = () => found < totalClumps && triesLeft <= 0;
  const isRoundOver = () => isAllFound() || isExhausted();

  const updateUI = () => {
    const allFound = isAllFound();
    const exhausted = isExhausted();
    const roundOver = allFound || exhausted;
    const low = !roundOver && triesLeft <= TRIES_LOW;

    progressMainEl.textContent = `Clumps found: ${found} / ${totalClumps}`;
    progressTriesEl.textContent = `Scoops left: ${triesLeft}`;
    progressTriesEl.classList.toggle('is-low', low);
    progressEl.classList.toggle('is-low', low);
    progressEl.classList.toggle('is-over', roundOver);

    // Nothing left to dig once every clump is out or the scoops are gone.
    board.classList.toggle('is-over', roundOver);
    tiles.forEach((tile) => { tile.disabled = roundOver; });

    doneBtn.disabled = !roundOver;
    doneBtn.classList.toggle('is-ready', roundOver);
    doneBtn.classList.toggle('is-partial', exhausted);

    if (allFound) {
      doneBtn.textContent = 'Done — all clean!';
      hintEl.textContent = 'Every clump is out — the tray is fresh and clean! Tap Done to collect your treat coins.';
    } else if (exhausted) {
      doneBtn.textContent = 'Done';
      hintEl.textContent = "Out of scoops — the tray isn't perfectly clean yet. Tap Done to finish.";
    } else {
      doneBtn.textContent = 'Done';
      const left = totalClumps - found;
      hintEl.textContent = `Start with ${TRIES_START} scoops; each tap uses 1, and every clump you find adds +${TRIES_PER_FIND} more. ${left} clump${left === 1 ? ' is' : 's are'} still buried — find them all for the full tip!`;
    }
  };

  board.addEventListener('click', (e) => {
    if (game._finished || isRoundOver()) return;
    const target = e.target instanceof Element ? e.target : null;
    const tile = target ? target.closest('.mg-tile') : null;
    if (!tile || !board.contains(tile) || tile.disabled) return;
    const idx = Number(tile.dataset.tile);
    if (!Number.isInteger(idx) || dug.has(idx)) return;

    dug.add(idx);
    triesLeft -= 1;
    const hit = clumpTiles.has(idx);
    if (hit) {
      found += 1;
      triesLeft += TRIES_PER_FIND;
    }

    tile.classList.add('is-dug');
    tile.classList.toggle('is-clump', hit);
    tile.dataset.state = hit ? 'clump' : 'sand';
    tile.setAttribute('aria-label', `Sand tile ${idx + 1}: ${hit ? 'clump found' : 'scooped, just sand'}`);
    updateUI();
  });

  const finish = (cancelled) => {
    if (game._finished) return;
    game._finished = true;
    const isCancelled = Boolean(cancelled);
    const perfect = found === totalClumps;
    const score = totalClumps > 0 ? clamp(found / totalClumps) : 0;
    // Tip only for a perfect tray: 3 coins + up to 2 more for scoops saved (1 per 3 left).
    const bonus = isCancelled
      ? 0
      : (perfect ? TIP_BASE + clamp(Math.floor(triesLeft / TRIES_PER_FIND), 0, TIP_MAX_EXTRA) : 0);
    teardown(game);
    notify(onFinish, {
      score: r3(score),
      bonus,
      cancelled: isCancelled,
      found,
      totalClumps,
      triesLeft,
      perfect,
    });
  };

  game.cancel = () => finish(true);

  doneBtn.addEventListener('click', () => finish(false));
  ui.closeBtn.addEventListener('click', () => game.cancel());

  updateUI();
  mountGame(game);
}

/* ---------------- 2. Bubble bath for Ash ---------------- */

// Mud patches in % of the 400×320 bath scene (x/y = patch centre, size = % of scene width).
// They are placed on the official Ash (see bathAshSvg): with the nested cat SVG at
// x=55, y=0, width=290, height=306 that is scene = (55 + catX*1.318, catY*1.319), so
// forehead → cat(110, 52), crowns → cat(88|132, 46), cheeks → cat(64|144, 110), muzzle → cat(110, 124).
// Order is head-first so BATH_PATCHES.slice(0, cfg.patches) (5 for light, 6 otherwise)
// always keeps a symmetrical spread: light drops only the muzzle patch.
const BATH_PATCHES = [
  { id: 'forehead', x: 50, y: 21.4, size: 13.5, rot: -12 },
  { id: 'crown-left', x: 42.8, y: 19, size: 11, rot: 18 },
  { id: 'crown-right', x: 57.2, y: 19, size: 11, rot: -19 },
  { id: 'cheek-left', x: 34.8, y: 45.3, size: 11.5, rot: 24 },
  { id: 'cheek-right', x: 65.2, y: 45.3, size: 11.5, rot: -22 },
  { id: 'muzzle', x: 50, y: 51, size: 11, rot: 9 },
];

const BATH_MODES = {
  light: { patches: 5, rate: 1.25, fastMs: 20000 },
  medium: { patches: 6, rate: 1.0, fastMs: 26000 },
  heavy: { patches: 6, rate: 0.74, fastMs: 32000 },
};

function resolveDirtMode(dirt) {
  if (typeof dirt === 'number' && Number.isFinite(dirt)) {
    // Numbers in 0..1 are dirtiness (0 = clean, 1 = filthy).
    // Numbers above 1 are a 0..100 cleanliness value (0 = filthy, 90 = mostly clean, 100 = spotless).
    const dirtiness = dirt > 1 ? 1 - clamp(dirt / 100, 0, 1) : dirt;
    if (dirtiness <= 0.34) return 'light';
    if (dirtiness >= 0.67) return 'heavy';
    return 'medium';
  }
  const key = String(dirt || '').toLowerCase();
  return BATH_MODES[key] ? key : 'medium';
}

/* Ash in the tub: the game's official Ash illustration from art.js (catSvg), nested
   as an <svg> inside the 400×320 bath scene so he is drawn in scene coordinates.
   The nested viewport (x=55, y=0, width=290, height=306 over the 220×232 cat
   viewBox) maps cat → scene as  sceneX = 55 + catX * 290/220 (≈ ×1.318)  and
   sceneY = catY * 306/232 (≈ ×1.319):
     ear tips   → scene y ≈ 10.5
     head       → scene y ≈ 45..187, centred on x = 200
     chin end   → scene y ≈ 187, just above the tub's front rim / water line (≈ 200..204)
   The tub's front rim, blue band and front bubbles are drawn AFTER him, so his
   lower body is hidden and he sits in the water. */
let bathLook = null;     // Ash's current look { fur, eyes, nose }, set by startBathGame so the bath matches him
function bathAshSvg() {
  const raw = String(catSvg(bathLook || undefined) || '');
  const open = raw.match(/<svg\b[^>]*>/i);
  const closeAt = raw.toLowerCase().lastIndexOf('</svg>');
  const start = open ? open.index + open[0].length : 0;
  const inner = closeAt > start ? raw.slice(start, closeAt) : raw;
  return `<svg class="mg-ash" x="55" y="0" width="290" height="306" viewBox="0 0 220 232" aria-hidden="true" focusable="false">${inner}</svg>`;
}

// Built per game start so catSvg() is called fresh for every bath.
function bathSvg() {
  return `<svg class="mg-bath-art" viewBox="0 0 400 320" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="mgWall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f9eedf"/><stop offset="1" stop-color="#ecd6bd"/>
    </linearGradient>
    <linearGradient id="mgTubFront" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff"/><stop offset="0.62" stop-color="#e9f1f6"/><stop offset="1" stop-color="#c6d9e5"/>
    </linearGradient>
    <linearGradient id="mgWater" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#d4f0f7"/><stop offset="1" stop-color="#8fc8dc"/>
    </linearGradient>
    <linearGradient id="mgTubBand" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#bfe0ec"/><stop offset="1" stop-color="#8fc0d6"/>
    </linearGradient>
  </defs>

  <!-- tiled bathroom wall -->
  <rect width="400" height="320" fill="url(#mgWall)"/>
  <g stroke="#d8bda0" stroke-width="1.4" opacity="0.6" fill="none">
    <path d="M0 44 H400 M0 88 H400 M0 132 H400 M0 176 H400"/>
    <path d="M50 0 V176 M100 0 V176 M150 0 V176 M200 0 V176 M250 0 V176 M300 0 V176 M350 0 V176 M25 44 V88 M75 44 V88 M125 44 V88 M175 44 V88 M225 44 V88 M275 44 V88 M325 44 V88 M375 44 V88"/>
  </g>
  <!-- floor + bath mat -->
  <rect y="284" width="400" height="36" fill="#d8b591"/>
  <rect y="284" width="400" height="5" fill="#bd9773"/>
  <ellipse cx="200" cy="302" rx="128" ry="10" fill="#b7d2e0" opacity="0.9"/>

  <!-- shampoo bottle on the floor -->
  <g>
    <rect x="346" y="242" width="26" height="44" rx="8" fill="#79adc8"/>
    <rect x="354" y="229" width="10" height="17" rx="4" fill="#3f7f9f"/>
    <rect x="350" y="257" width="18" height="14" rx="4" fill="#eaf6fb" opacity="0.9"/>
    <circle cx="359" cy="266" r="3.6" fill="#f3c15e"/>
  </g>

  <!-- tub feet -->
  <path d="M104 268 Q100 288 116 290 L132 290 Q136 280 134 268 Z" fill="#d9a54f" stroke="#a97a30" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M296 268 Q300 288 284 290 L268 290 Q264 280 266 268 Z" fill="#d9a54f" stroke="#a97a30" stroke-width="2.4" stroke-linejoin="round"/>

  <!-- tub inside (back rim + water) -->
  <ellipse cx="200" cy="200" rx="140" ry="26" fill="#f3f9fc" stroke="#8fb0c4" stroke-width="3"/>
  <ellipse cx="200" cy="204" rx="124" ry="17" fill="url(#mgWater)"/>
  <path d="M96 204 Q132 196 168 204 T240 204 T304 204" fill="none" stroke="#ffffff" stroke-width="2.4" opacity="0.65" stroke-linecap="round"/>

  <!-- back bubbles peeking over the water -->
  <g class="mg-bath-bubbles mg-bath-bubbles-back">
    <circle cx="96" cy="196" r="15" fill="#ffffff" opacity="0.9"/>
    <circle cx="118" cy="190" r="11" fill="#ffffff" opacity="0.85"/>
    <circle cx="304" cy="196" r="16" fill="#ffffff" opacity="0.9"/>
    <circle cx="282" cy="189" r="10" fill="#ffffff" opacity="0.85"/>
    <circle cx="326" cy="204" r="8" fill="#ffffff" opacity="0.8"/>
    <circle cx="72" cy="204" r="7" fill="#ffffff" opacity="0.8"/>
  </g>

  <!-- ===== Ash the cinnamon tabby: the real Ash from art.js, sitting in the tub ===== -->
  ${bathAshSvg()}

  <!-- front rim of the tub (drawn after Ash, so it hides his lower half) -->
  <path d="M60 200 A140 26 0 0 0 340 200 L333 252 Q326 276 292 278 L108 278 Q74 276 67 252 Z" fill="url(#mgTubFront)" stroke="#8fb0c4" stroke-width="3" stroke-linejoin="round"/>
  <path d="M60 200 A140 26 0 0 0 340 200" fill="none" stroke="#ffffff" stroke-width="5" opacity="0.75" stroke-linecap="round"/>
  <path d="M62 206 A140 26 0 0 0 338 206" fill="none" stroke="#8fb0c4" stroke-width="2.4"/>
  <!-- painted blue band on the tub -->
  <path d="M72 236 Q200 258 328 236 L326 246 Q200 268 74 246 Z" fill="url(#mgTubBand)" opacity="0.92"/>
  <ellipse cx="200" cy="262" rx="14" ry="5.5" fill="none" stroke="#6f9db6" stroke-width="2.4"/>
  <g fill="#f3c15e" opacity="0.95">
    <circle cx="104" cy="243" r="3"/><circle cx="296" cy="243" r="3"/>
  </g>

  <!-- front bubbles along the rim -->
  <g class="mg-bath-bubbles mg-bath-bubbles-front">
    <circle cx="82" cy="206" r="13" fill="#ffffff" opacity="0.95"/>
    <circle cx="103" cy="214" r="9" fill="#ffffff" opacity="0.9"/>
    <circle cx="112" cy="205" r="6" fill="#ffffff" opacity="0.85"/>
    <circle cx="318" cy="206" r="14" fill="#ffffff" opacity="0.95"/>
    <circle cx="297" cy="214" r="8.5" fill="#ffffff" opacity="0.9"/>
    <circle cx="288" cy="204" r="6" fill="#ffffff" opacity="0.85"/>
    <!-- three bubbles tucked under Ash's chin, on his chest (chin ends at y≈187) -->
    <circle cx="198" cy="197" r="9" fill="#ffffff" opacity="0.9"/>
    <circle cx="213" cy="193" r="6" fill="#ffffff" opacity="0.85"/>
    <circle cx="184" cy="193" r="5" fill="#ffffff" opacity="0.85"/>
  </g>
  <!-- bubble shine + floating bubbles -->
  <g class="mg-bath-float" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.9">
    <circle cx="66" cy="150" r="8"/><circle cx="340" cy="128" r="10"/><circle cx="352" cy="96" r="5"/>
    <circle cx="52" cy="112" r="5"/><circle cx="118" cy="70" r="6"/><circle cx="292" cy="58" r="4.5"/>
  </g>

  <!-- lather foam: a pile on Ash's crown, blobs on both cheeks and along his shoulders,
       all on fur above the tub rim (head spans scene x≈122..278, y≈45..187, centre x=200) -->
  <g class="mg-bath-foam" aria-hidden="true">
    <!-- crown pile, heaped between the ears around (200, 50) -->
    <circle cx="200" cy="55" r="15" fill="#ffffff" opacity="0.95"/>
    <circle cx="183" cy="60" r="10.5" fill="#ffffff" opacity="0.9"/>
    <circle cx="217" cy="60" r="10.5" fill="#ffffff" opacity="0.9"/>
    <circle cx="191" cy="45" r="8.5" fill="#ffffff" opacity="0.9"/>
    <circle cx="208" cy="45" r="8" fill="#ffffff" opacity="0.9"/>
    <circle cx="200" cy="40" r="6" fill="#ffffff" opacity="0.9"/>
    <!-- left cheek, around (140, 146) -->
    <circle cx="140" cy="146" r="13.5" fill="#ffffff" opacity="0.95"/>
    <circle cx="129" cy="157" r="8.5" fill="#ffffff" opacity="0.9"/>
    <circle cx="144" cy="136" r="6" fill="#ffffff" opacity="0.9"/>
    <circle cx="154" cy="154" r="7" fill="#ffffff" opacity="0.9"/>
    <!-- right cheek, around (260, 146) -->
    <circle cx="260" cy="146" r="13.5" fill="#ffffff" opacity="0.95"/>
    <circle cx="271" cy="157" r="8.5" fill="#ffffff" opacity="0.9"/>
    <circle cx="256" cy="136" r="6" fill="#ffffff" opacity="0.9"/>
    <circle cx="246" cy="154" r="7" fill="#ffffff" opacity="0.9"/>
    <!-- shoulders, left and right, y≈180..199 (body peeks above the rim on both sides of the head) -->
    <circle cx="152" cy="186" r="11" fill="#ffffff" opacity="0.95"/>
    <circle cx="134" cy="192" r="8" fill="#ffffff" opacity="0.9"/>
    <circle cx="168" cy="191" r="7" fill="#ffffff" opacity="0.9"/>
    <circle cx="248" cy="186" r="11" fill="#ffffff" opacity="0.95"/>
    <circle cx="266" cy="192" r="8" fill="#ffffff" opacity="0.9"/>
    <circle cx="232" cy="191" r="7" fill="#ffffff" opacity="0.9"/>
  </g>

  <!-- rinse sparkles: five stars orbiting the new head (head spans scene x≈122..278, y≈45..187) -->
  <g class="mg-bath-sparkles" fill="#ffe9a8" aria-hidden="true">
    <!-- above-left of the left ear -->
    <path d="M100 31 l5 12 12 5 -12 5 -5 12 -5 -12 -12 -5 12 -5 z"/>
    <!-- right of the head -->
    <path d="M306 72 l4.2 10.2 10.2 4.2 -10.2 4.2 -4.2 10.2 -4.2 -10.2 -10.2 -4.2 10.2 -4.2 z"/>
    <!-- top centre, above the crown -->
    <path d="M200 7 l3.8 9 9 3.8 -9 3.8 -3.8 9 -3.8 -9 -9 -3.8 9 -3.8 z"/>
    <!-- beside the left cheek -->
    <path d="M112 114 l4 9.6 9.6 4 -9.6 4 -4 9.6 -4 -9.6 -9.6 -4 9.6 -4 z"/>
    <!-- beside the right cheek / shoulder -->
    <path d="M290 138 l3.5 8.4 8.4 3.5 -8.4 3.5 -3.5 8.4 -3.5 -8.4 -8.4 -3.5 8.4 -3.5 z"/>
  </g>
</svg>`;
}

/**
 * Bubble-bath mini-game.
 * `dirt` picks the difficulty: 'light' | 'medium' | 'heavy' (anything else → 'medium'),
 * or a finite number: 0..1 is dirtiness (0 = clean → light, 1 = filthy → heavy);
 * a number above 1 is a 0..100 cleanliness value, dirtiness = 1 - clamp(n / 100)
 * (e.g. 90 → mostly clean → light, 0 → heavy, 50 → medium).
 */
export function startBathGame({ dirt = 'medium', look = null, onFinish } = {}) {
  bathLook = look || null;
  closeMiniGame();

  const mode = resolveDirtMode(dirt);
  const cfg = BATH_MODES[mode];
  const patchDefs = BATH_PATCHES.slice(0, cfg.patches).map((p) => ({ ...p, dirt: 1 }));
  const totalDirt = patchDefs.length;
  const FADE_MS = 520;
  const RINSE_MS = 900;

  const ui = buildOverlay({
    kind: 'bath',
    eyebrow: 'Mini-game · Splash time',
    title: 'Bubble Bath for Ash',
    instr: 'Rub the mud patches on Ash with your finger or mouse to work up a lather. When Ash is fully soapy, hit Rinse! Clean faster for a bigger treat-coin tip.',
  });

  const game = {
    root: ui.root,
    card: ui.card,
    _finished: false,
    _tornDown: false,
    _cleanup: null,
  };

  ui.body.innerHTML = `
    <div class="mg-bath-scene">
      ${bathSvg()}
      <div class="mg-dirt-layer" aria-hidden="true">
        ${patchDefs.map((p, i) => `<div class="mg-dirt mg-dirt-${p.id}" data-patch="${i}" style="left:${p.x}%;top:${p.y}%;width:${p.size}%;--mg-rot:${p.rot}deg"></div>`).join('')}
      </div>
      <div class="mg-bubbles" aria-hidden="true"></div>
      <div class="mg-rinse-fx" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
    </div>
    <div class="mg-lather-row">
      <div class="mg-lather-meter" role="progressbar" aria-label="Lather" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <div class="mg-lather-fill"></div>
      </div>
      <output class="mg-lather-out" aria-live="off">0%</output>
    </div>
    <div class="mg-actions">
      <button class="mg-btn mg-btn-primary mg-rinse" type="button" disabled>Rinse!</button>
    </div>
    <p class="mg-hint" role="status" aria-live="polite">Rub the mud spots to start making bubbles.</p>`;

  const card = ui.card;
  const scene = ui.body.querySelector('.mg-bath-scene');
  const bubbleLayer = ui.body.querySelector('.mg-bubbles');
  const dirtEls = Array.from(ui.body.querySelectorAll('.mg-dirt'));
  const meter = ui.body.querySelector('.mg-lather-meter');
  const meterFill = ui.body.querySelector('.mg-lather-fill');
  const meterOut = ui.body.querySelector('.mg-lather-out');
  const rinseBtn = ui.body.querySelector('.mg-rinse');
  const hintEl = ui.body.querySelector('.mg-hint');

  const startedAt = performance.now();
  let lather = 0;
  let cleaned = 0;
  let rinsing = false;
  let rafId = 0;
  let lastFrame = startedAt;
  let lastBubbleAt = 0;
  let lastHint = '';
  // Every pending timeout (rinse + bubble cleanup fallbacks) is tracked here so _cleanup can clear them.
  const timers = [];

  // pointer state (one active pointer at a time is plenty for rubbing)
  const pointer = { id: null, x: 0, y: 0, inside: false, touch: false };

  const setHint = (text) => {
    if (text !== lastHint) { lastHint = text; hintEl.textContent = text; }
  };

  const scenePoint = (clientX, clientY) => {
    const rect = scene.getBoundingClientRect();
    if (!rect.width || !rect.height) return { nx: 0, ny: 0, aspect: 0.8 };
    return {
      nx: (clientX - rect.left) / rect.width,
      ny: (clientY - rect.top) / rect.height,
      aspect: rect.height / rect.width,
    };
  };

  const spawnBubble = (nx, ny, opts = {}) => {
    if (!bubbleLayer) return;
    const dot = document.createElement('span');
    dot.className = 'mg-bub';
    // --mg-size is a % of the scene's width; --mg-dx / --mg-dy are % of the bubble's own size.
    const sizePct = opts.size ?? (1.9 + Math.random() * 2.6);
    const dx = opts.dx ?? (Math.random() * 110 - 55);
    const dy = opts.dy ?? -(180 + Math.random() * 160);
    dot.style.left = `${(nx * 100).toFixed(2)}%`;
    dot.style.top = `${(ny * 100).toFixed(2)}%`;
    dot.style.setProperty('--mg-size', `${sizePct.toFixed(2)}%`);
    dot.style.setProperty('--mg-dx', `${dx.toFixed(0)}%`);
    dot.style.setProperty('--mg-dy', `${dy.toFixed(0)}%`);
    dot.style.setProperty('--mg-dur', `${Math.round(opts.dur || 620 + Math.random() * 380)}ms`);
    bubbleLayer.appendChild(dot);
    let fallbackId = 0;
    const untrack = () => {
      if (!fallbackId) return;
      const i = timers.indexOf(fallbackId);
      if (i !== -1) timers.splice(i, 1);
      fallbackId = 0;
    };
    const remove = () => {
      untrack();
      if (dot.parentNode) dot.parentNode.removeChild(dot);
    };
    dot.addEventListener('animationend', remove, { once: true });
    // Safety net in case animationend never fires (reduced motion, hidden tab, etc.)
    fallbackId = setTimeout(remove, 1600);
    timers.push(fallbackId);
  };

  const burstBubbles = (patch, count) => {
    for (let i = 0; i < count; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * patch.size * 0.0075; // a little scatter in scene fractions
      spawnBubble(patch.x / 100 + Math.cos(a) * r, patch.y / 100 + Math.sin(a) * r * 0.8, {
        size: 2.2 + Math.random() * 3.2,
        dx: Math.cos(a) * 120,
        dy: -190 - Math.random() * 220,
        dur: 700 + Math.random() * 420,
      });
    }
  };

  const updateLatherUI = () => {
    const pct = Math.round(lather * 100);
    meterFill.style.width = `${(lather * 100).toFixed(1)}%`;
    meter.setAttribute('aria-valuenow', String(pct));
    meterOut.textContent = `${pct}%`;
    scene.style.setProperty('--mg-lather', lather.toFixed(3));
  };

  const refreshPatchEl = (i) => {
    const p = patchDefs[i];
    const el = dirtEls[i];
    if (!el) return;
    const clean = 1 - clamp(p.dirt, 0, 1); // 0 = fully muddy, 1 = clean
    el.style.setProperty('--mg-clean', clean.toFixed(3));
    if (p.dirt <= 0.02 && !el.classList.contains('is-gone')) {
      el.classList.add('is-gone');
    }
  };

  const computeBonus = () => {
    const elapsed = performance.now() - startedAt;
    const extra = elapsed <= cfg.fastMs * 0.5 ? 2 : elapsed <= cfg.fastMs ? 1 : 0;
    return clamp(3 + extra, 3, 5);
  };

  /* ----- rubbing ----- */

  const RUB_RADIUS = 0.085; // scene-width fraction; a touch enlarged below

  const frame = (now) => {
    if (game._finished || game._tornDown || rinsing) { rafId = 0; return; }
    const dt = Math.min(0.05, Math.max(0, (now - lastFrame) / 1000));
    lastFrame = now;

    if (pointer.id !== null && pointer.inside && lather < 1 && dt > 0) {
      const radius = pointer.touch ? RUB_RADIUS * 1.45 : RUB_RADIUS;
      const pt = scenePoint(pointer.x, pointer.y);
      let rubbed = false;
      for (let i = 0; i < patchDefs.length; i += 1) {
        const p = patchDefs[i];
        if (p.dirt <= 0) continue;
        const dx = pt.nx - p.x / 100;
        const dy = (pt.ny - p.y / 100) * pt.aspect;
        const dist = Math.hypot(dx, dy);
        const reach = radius + (p.size / 100) * 0.35;
        if (dist > reach) continue;
        // closer to the middle of the patch = a bit more scrubbing power
        const falloff = 1 - 0.45 * clamp(dist / reach);
        p.dirt = Math.max(0, p.dirt - cfg.rate * falloff * dt);
        rubbed = true;
        const justCleaned = p.dirt <= 0.02;
        if (justCleaned) {
          p.dirt = 0;
          cleaned += 1;
          burstBubbles(p, 5);
          setHint(cleaned >= totalDirt
            ? 'Squeaky clean and fully lathered — hit Rinse!'
            : `Nice scrubbing! ${totalDirt - cleaned} muddy spot${totalDirt - cleaned === 1 ? '' : 's'} to go.`);
        }
        refreshPatchEl(i);
      }

      if (rubbed) {
        // Lather tracks overall dirt removed, so even a half-scrubbed patch shows progress.
        let remaining = 0;
        for (let i = 0; i < patchDefs.length; i += 1) remaining += patchDefs[i].dirt;
        lather = clamp(1 - remaining / totalDirt, 0, 1);
        updateLatherUI();

        if (now - lastBubbleAt > 55) {
          lastBubbleAt = now;
          const jitterX = (Math.random() - 0.5) * 0.035;
          const jitterY = (Math.random() - 0.5) * 0.03;
          spawnBubble(pt.nx + jitterX, pt.ny + jitterY, { size: 1.5 + Math.random() * 2.2 });
        }

        if (lather >= 1 && rinseBtn.disabled) {
          rinseBtn.disabled = false;
          rinseBtn.classList.add('is-ready');
          setHint('Squeaky clean and fully lathered — hit Rinse!');
        } else if (lather < 1 && !lastHint) {
          setHint('Keep rubbing — bubbles are building up!');
        }
      }
    }

    rafId = requestAnimationFrame(frame);
  };

  const updatePointer = (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
  };

  const onPointerDown = (e) => {
    if (game._finished || rinsing) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    // only track one pointer; ignore extra fingers
    if (pointer.id !== null && pointer.id !== e.pointerId) return;
    pointer.id = e.pointerId;
    pointer.touch = e.pointerType !== 'mouse';
    pointer.inside = true;
    updatePointer(e);
    try { scene.setPointerCapture(e.pointerId); } catch (err) { /* not fatal */ }
    scene.classList.add('is-rubbing');
    if (e.cancelable) e.preventDefault();
  };

  const onPointerMove = (e) => {
    if (pointer.id !== e.pointerId) return;
    updatePointer(e);
    pointer.inside = true;
    if (e.cancelable) e.preventDefault();
  };

  const releasePointer = (e) => {
    if (e && pointer.id !== e.pointerId) return;
    if (e && pointer.id !== null) {
      try { scene.releasePointerCapture(pointer.id); } catch (err) { /* ignore */ }
    }
    pointer.id = null;
    pointer.inside = false;
    scene.classList.remove('is-rubbing');
  };

  scene.addEventListener('pointerdown', onPointerDown);
  scene.addEventListener('pointermove', onPointerMove);
  scene.addEventListener('pointerup', releasePointer);
  scene.addEventListener('pointercancel', releasePointer);
  scene.addEventListener('lostpointercapture', releasePointer);
  scene.addEventListener('dragstart', (e) => e.preventDefault());
  // keep the page from scrolling/zooming under a rubbing finger
  const blockTouch = (e) => { if (e.cancelable) e.preventDefault(); };
  scene.addEventListener('touchmove', blockTouch, { passive: false });

  /* ----- rinse + finish ----- */

  const finish = (cancelled) => {
    if (game._finished) return;
    game._finished = true;
    const score = cancelled ? r3(clamp(lather)) : 1;
    const bonus = cancelled ? 0 : computeBonus();
    teardown(game);
    notify(onFinish, { score, bonus, cancelled: Boolean(cancelled) });
  };

  game.cancel = () => finish(true);

  rinseBtn.addEventListener('click', () => {
    if (game._finished || rinsing || rinseBtn.disabled) return;
    rinsing = true;
    releasePointer();
    const bonus = computeBonus(); // lock the tip at the moment Rinse is pressed
    card.classList.add('is-rinsing');
    rinseBtn.disabled = true;
    rinseBtn.textContent = 'Rinsing…';
    setHint('Whoosh — rinsing off the bubbles…');
    timers.push(setTimeout(() => {
      if (game._finished) return;
      game._finished = true;
      teardown(game);
      notify(onFinish, { score: 1, bonus: clamp(bonus, 0, 5), cancelled: false });
    }, RINSE_MS));
  });

  ui.closeBtn.addEventListener('click', () => game.cancel());

  game._cleanup = () => {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    timers.forEach(clearTimeout);
    timers.length = 0;
  };

  updateLatherUI();
  rafId = requestAnimationFrame((now) => { lastFrame = now; frame(now); });
  mountGame(game);
}

/* ---------------- force close ---------------- */

/**
 * Force-closes whichever mini-game is currently open (safe to call when none is).
 * Closing early reports onFinish({ ..., bonus: 0, cancelled: true }) exactly once.
 */
export function closeMiniGame() {
  // Loop: a finish callback may open another game (its start* calls closeMiniGame()
  // re-entrantly, which already closes it); loop so nothing is left open either way.
  while (activeGame) {
    const g = activeGame;
    try {
      if (typeof g.cancel === 'function') g.cancel();
    } finally {
      if (!g._tornDown) teardown(g);
      // Safety: never spin forever if a cancel() failed to clear activeGame.
      if (activeGame === g) activeGame = null;
    }
  }
}
