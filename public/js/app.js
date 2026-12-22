/* =========================================================
   Danai's Cat House — game logic (3D rooms, Ash, no photo album)
   ========================================================= */

import { CAT_NAME, ROOMS, ROOM_ORDER, NEEDS, FOODS, TOYS, FURNITURE, ALL_ITEMS, ITEM_BY_ID, QUEST_POOL, MEMORIES, LINES, TIPS, DANAI_LOOKS, DANAI_DEFAULT_LOOK, danaiLookValue, MUSIC_PACKS, CAT_WEAR, CAT_LOOKS, CAT_DEFAULT_LOOK, catLookValue } from './data.js';
import { catSvg, ICONS, ITEM_EMOJI, ITEM_ART, TOY_ART } from './art.js';
import { roomBackdropSvg, ROOM2D_ANCHORS } from './rooms2d.js';
import { createDiorama } from './scene3d.js';
import { startScoopGame, startBathGame, closeMiniGame } from './minigames.js';

/* ---------------- storage ---------------- */

const SAVE_KEY = 'danai-cat-house-v2';
const MAX_PHOTOS = 10;
const $ = (sel, root = document) => root.querySelector(sel);
const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, min = 0, max = 100) => Math.max(min, Math.min(max, v));
const pad = (n) => String(n).padStart(2, '0');
const dateKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fmtTime = (mins) => { const m = ((Math.floor(mins) % 1440) + 1440) % 1440; return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; };

function freshState() {
  return {
    onboarded: false, catName: CAT_NAME, room: 'living', catRoom: 'living', carrying: false, catWear: 'none', catLook: { ...CAT_DEFAULT_LOOK }, coins: 60, bond: 0,
    totalMinutes: 510, lastTick: Date.now(),
    needs: { hunger: 72, water: 68, joy: 66, energy: 70, coat: 74, clean: 78, litter: 86 },
    bowls: { food: 0.6, water: 0.65 },
    foods: ['kibble'], toys: ['feather'], furniture: [], stowed: [],
    photos: [], memories: [],
    counters: { feeds: 0, waters: 0, pets: 0, brushes: 0, treats: 0, photos: 0, plays: 0, buys: 0, catches: 0, naps: 0, bestCombo: 0, stories: 0, tosses: 0, washes: 0, scoops: 0 },
    quests: { date: '', ids: [], progress: {}, claimed: [], roomsToday: [] },
    danai: { ...DANAI_DEFAULT_LOOK },
    settings: { sound: true, volume: { master: 0.75, sfx: 0.8, music: 0.65, ambient: 0.38 }, musicPack: MUSIC_PACKS[0].id, ambRev: 2 },
    cooldown: {}, napUntil: 0,
    actionMood: null, nightMeal: false,
  };
}

let state = freshState();

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return freshState();
    const saved = JSON.parse(raw);
    const base = freshState();
    const merged = {
      ...base, ...saved,
      needs: { ...base.needs, ...(saved.needs || {}) },
      bowls: { ...base.bowls, ...(saved.bowls || {}) },
      counters: { ...base.counters, ...(saved.counters || {}) },
      quests: { ...base.quests, ...(saved.quests || {}) },
      settings: { ...base.settings, ...(saved.settings || {}) },
      danai: { ...base.danai, ...(saved.danai || {}) },
      catLook: { ...base.catLook, ...(saved.catLook || {}) },
    };
    // Volume sliders and the music pack must stay valid whatever an older save held.
    merged.settings.volume = { ...base.settings.volume };
    for (const k of Object.keys(base.settings.volume)) {
      const v = Number(saved.settings && saved.settings.volume ? saved.settings.volume[k] : NaN);
      if (Number.isFinite(v)) merged.settings.volume[k] = clamp(v, 0, 1);
    }
    // the old low rumble was replaced by a much quieter sea breeze: reset its level once for existing saves
    if (!(saved.settings && saved.settings.ambRev === 2)) merged.settings.volume.ambient = Math.min(merged.settings.volume.ambient, base.settings.volume.ambient);
    merged.settings.ambRev = 2;
    if (!MUSIC_PACKS.some((p) => p.id === merged.settings.musicPack)) merged.settings.musicPack = base.settings.musicPack;
    for (const grp of Object.keys(DANAI_LOOKS)) {
      if (!DANAI_LOOKS[grp].some((o) => o.id === merged.danai[grp])) merged.danai[grp] = DANAI_DEFAULT_LOOK[grp];
    }
    // Ash's outfit and the room Ash is in (older saves only know where Danai is).
    merged.catWear = CAT_WEAR.some((w) => w.id === merged.catWear) ? merged.catWear : 'none';
    // Ash's own look (coat, eyes, nose): anything unknown falls back to his everyday cinnamon tabby coat.
    merged.catLook = { fur: catLookValue('fur', merged.catLook.fur), eyes: catLookValue('eyes', merged.catLook.eyes), nose: catLookValue('nose', merged.catLook.nose) };
    merged.catRoom = ROOMS[merged.catRoom] ? merged.catRoom : merged.room;
    merged.carrying = false;          // nobody is mid-carry across a reload; he is simply in his room
    // The tabby is always Ash, whatever an older save might have said.
    merged.catName = CAT_NAME;
    merged.actionMood = null;
    merged.cooldown = saved.cooldown && typeof saved.cooldown === 'object' ? saved.cooldown : {};
    merged.napUntil = Number(saved.napUntil) || 0;
    // Only keep real 3D snapshots captured by the game camera.
    merged.photos = (Array.isArray(saved.photos) ? saved.photos : [])
      .filter((p) => p && typeof p.img === 'string' && p.img.startsWith('data:image/'))
      .slice(0, MAX_PHOTOS);
    // a hung snapshot only stays hung while its room still exists
    merged.photos.forEach((p) => { if (!ROOMS[p.hung]) p.hung = null; p.hungAt = Number(p.hungAt) || 0; });
    merged.memories = Array.isArray(saved.memories) ? saved.memories : [];
    return merged;
  } catch (e) { return freshState(); }
}

function saveState() {
  try {
    const copy = { ...state, actionMood: state.actionMood && state.actionMood.until > Date.now() ? state.actionMood : null };
    localStorage.setItem(SAVE_KEY, JSON.stringify(copy));
    return true;
  } catch (e) {
    /* private mode or full storage: the game in this tab still runs */
    return false;
  }
}

function applyOffline() {
  const now = Date.now();
  const elapsed = clamp(now - (state.lastTick || now), 0, 4 * 60 * 60 * 1000);
  if (elapsed > 60000) {
    const mins = elapsed / 60000;
    const decay = mins * 0.25;
    state.needs.hunger = Math.max(8, state.needs.hunger - decay * 0.55);
    state.needs.water = Math.max(8, state.needs.water - decay * 0.65);
    state.needs.joy = Math.max(8, state.needs.joy - decay * 0.5);
    state.needs.energy = Math.max(10, state.needs.energy - decay * 0.3);
    state.needs.coat = Math.max(12, state.needs.coat - decay * 0.25);
    state.needs.clean = Math.max(10, state.needs.clean - decay * 0.22);
    state.needs.litter = Math.max(8, (state.needs.litter ?? 86) - decay * 0.5);
    state.bowls.food = clamp(state.bowls.food - decay * 0.012, 0, 1);
    state.bowls.water = clamp(state.bowls.water - decay * 0.014, 0, 1);
    state.totalMinutes += (elapsed / 96000) * 60;
    state.returnedAfterAway = elapsed > 2.5 * 3600 * 1000;
  }
  state.lastTick = now;
}

/* ---------------- helpers ---------------- */

function hourNow() { return (Math.floor(state.totalMinutes) % 1440) / 60; }
function dayNow() { return Math.floor(state.totalMinutes / 1440) + 1; }
function phaseNow() {
  const h = hourNow();
  if (h >= 5 && h < 9) return 'dawn';
  if (h >= 9 && h < 17.5) return 'day';
  if (h >= 17.5 && h < 21) return 'dusk';
  return 'night';
}
function phaseInfo() {
  const h = hourNow(); const p = phaseNow();
  const names = { dawn: 'Early morning', day: 'Daytime', dusk: 'Golden hour', night: 'Night' };
  const icons = { dawn: ICONS.sun, day: ICONS.sun, dusk: ICONS.cloud, night: ICONS.moon };
  return { key: p, name: names[p], icon: icons[p], greeting: h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening' };
}
function ownedFoods() { return FOODS.filter((f) => state.foods.includes(f.id)); }
function bestToy() { return TOYS.filter((t) => state.toys.includes(t.id)).sort((a, b) => b.joyMul - a.joyMul)[0] || TOYS[0]; }
function placedFurniture() { return FURNITURE.filter((f) => state.furniture.includes(f.id) && !state.stowed.includes(f.id)); }
function fxTotals() {
  const totals = { playBonus: 0, slowDecay: 0, coinBonus: 0, xpBonus: 0, photoBonus: 0, treatBonus: 0, waterBonus: 0, feedBonus: 0, mealCoins: 0, napBonus: 0, washBonus: 0, washJoy: 0, washCoins: 0 };
  for (const f of placedFurniture()) for (const [k, v] of Object.entries(f.fx || {})) totals[k] += v;
  totals.slowDecay = Math.min(totals.slowDecay, 0.45);
  return totals;
}
function bondLevel() { return 1 + Math.floor(state.bond / 80); }
const BOND_TITLES = ['New roommates', 'Purr pals', 'Best buds', 'Heart mates', 'Family'];
function bondTitle(lvl = bondLevel()) { return BOND_TITLES[Math.min(BOND_TITLES.length - 1, lvl - 1)]; }
function addBond(amount) {
  const before = bondLevel();
  state.bond += Math.round(amount * (1 + fxTotals().xpBonus));
  const after = bondLevel();
  if (after > before) {
    state.coins += 15 * (after - before);
    showToast(`Bond level ${after} — ${bondTitle(after)}! +${15 * (after - before)} coins`, 'heart');
    sound('chime');
  }
}
function isNapping() { return state.napUntil > Date.now(); }
function escapeHtml(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

/* ---------------- daily quests ---------------- */

function ensureDaily() {
  const key = dateKey();
  if (state.quests.date === key && state.quests.ids.length) return;
  const pool = QUEST_POOL.slice();
  let seed = [...key].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const rng = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const picked = [];
  const easy = ['breakfast', 'fresh-pour', 'snuggle', 'say-cheese', 'story-time', 'treat-toss'];
  const first = pool.find((q) => q.id === easy[Math.floor(rng() * easy.length)]);
  picked.push(first.id);
  while (picked.length < 3) {
    const q = pool[Math.floor(rng() * pool.length)];
    if (!picked.includes(q.id)) picked.push(q.id);
  }
  state.quests = { date: key, ids: picked, progress: {}, claimed: [], roomsToday: [] };
}

function bumpQuest(metric, amount = 1) {
  if (!state.quests.ids.length) return;
  let changed = false;
  for (const id of state.quests.ids) {
    const q = QUEST_POOL.find((x) => x.id === id);
    if (!q || q.metric !== metric || state.quests.claimed.includes(id)) continue;
    const prev = state.quests.progress[id] || 0;
    if (prev >= q.goal) continue;
    state.quests.progress[id] = Math.min(q.goal, prev + amount);
    changed = true;
    if (state.quests.progress[id] >= q.goal && prev < q.goal) {
      showToast(`Daily moment complete: ${q.title}. Collect ${q.reward} coins in the care panel.`, 'sparkle');
      sound('chime');
    }
  }
  if (changed) renderCarePanel();
}

function claimQuest(id) {
  const q = QUEST_POOL.find((x) => x.id === id);
  if (!q || state.quests.claimed.includes(id)) return;
  if ((state.quests.progress[id] || 0) < q.goal) return;
  state.quests.claimed.push(id);
  state.coins += q.reward;
  showToast(`+${q.reward} treat coins — ${q.title}`, 'coin');
  sound('coin');
  syncMemories(); saveState(); renderCarePanel(); updateHUD(); renderShopIfOpen();
}

function syncMemories() {
  const has = (id) => state.memories.some((m) => m.id === id);
  const add = (id) => { if (!has(id)) { state.memories.push({ id, at: Date.now() }); const m = MEMORIES.find((x) => x.id === id); if (m) showToast(`New memory: ${m.title}`, 'heart'); } };
  if (state.counters.feeds >= 1) add('first-feed');
  if (state.counters.plays >= 1) add('first-play');
  if (state.photos.length >= 1) add('first-photo');
  if (bondLevel() >= 3) add('bond-3');
  if (state.furniture.filter((id) => ITEM_BY_ID[id] && ITEM_BY_ID[id].room).length >= 3) add('decor-3');
  if (state.counters.bestCombo >= 10) add('combo-10');
  if (state.foods.includes('roast')) add('big-spend');
  if (state.nightMeal) add('night-owl');
}

/* ---------------- derived mood ---------------- */

let currentRoom = 'living';
let shopTab = 'food';
let albumTab = 'snaps';
let pickerCallback = null;
let overlayStack = [];
let lastFocus = null;

function getMood() {
  const now = Date.now();
  const n = state.needs;
  if (isNapping()) return { key: 'sleeping', label: 'Fast asleep', low: false, line: '' };
  if (state.actionMood && state.actionMood.until > now) return { key: state.actionMood.key, label: state.actionMood.label, low: false, line: state.actionMood.line || '' };
  const lowest = NEEDS.map((nd) => ({ ...nd, value: n[nd.key] })).sort((a, b) => a.value - b.value)[0];
  const avg = NEEDS.reduce((s, nd) => s + n[nd.key], 0) / NEEDS.length;
  if (lowest.value < 45) {
    const labels = { hunger: lowest.value < 22 ? 'Very hungry' : 'A little hungry', water: lowest.value < 22 ? 'Very thirsty' : 'A little thirsty', joy: lowest.value < 22 ? 'Bored stiff' : 'Wants to play', energy: lowest.value < 22 ? 'Very sleepy' : 'A little sleepy', coat: lowest.value < 22 ? 'Scruffy coat' : 'A bit scruffy', clean: lowest.value < 22 ? 'Needs a wash' : 'A bit dusty' };
    return { key: 'idle', label: labels[lowest.key], low: lowest.value < 26, lowNeed: lowest };
  }
  if (avg >= 84) return { key: 'happy', label: 'Feeling wonderful', low: false };
  if (avg >= 62) return { key: 'idle', label: 'Feeling cozy', low: false };
  return { key: 'idle', label: 'Doing okay', low: false };
}

/* ---------------- sound: a small WebAudio synth (purrs, crunches, paw steps, doors…) ---------------- */

const audio = { ctx: null, master: null, sfx: null, music: null, ambient: null, noise: null, amb: null };
const MUSIC = { playing: false, pack: null, step: 0, next: 0, timer: 0 };

/* Creates the AudioContext, the volume buses (sfx / music / ambient under master) and one cached noise buffer. */
function audioSetup() {
  if (audio.ctx) return audio.ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    const ctx = audio.ctx = new AC();
    audio.master = ctx.createGain(); audio.master.connect(ctx.destination);
    audio.sfx = ctx.createGain(); audio.sfx.connect(audio.master);
    audio.music = ctx.createGain(); audio.music.connect(audio.master);
    audio.ambient = ctx.createGain(); audio.ambient.connect(audio.master);
    const len = Math.floor(ctx.sampleRate * 2);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.025 * w) / 1.025; d[i] = last * 4; }
    audio.noise = buf;
    // a smooth, uncorrelated white-noise buffer for the surf, foam hiss and everyday sound effects
    const lenHi = Math.floor(ctx.sampleRate * 3);
    const bufHi = ctx.createBuffer(1, lenHi, ctx.sampleRate);
    const dh = bufHi.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < lenHi; i++) {
      const w = Math.random() * 2 - 1;
      // gentle pink-ish tilt so the surf is soft rather than piercing
      b0 = 0.99765 * b0 + w * 0.0990460; b1 = 0.96300 * b1 + w * 0.2965164; b2 = 0.57000 * b2 + w * 1.0526913;
      dh[i] = (b0 + b1 + b2 + w * 0.1848) * 0.22;
    }
    audio.noiseHi = bufHi;
    audioVolumes();
  } catch (e) { audio.ctx = null; }
  return audio.ctx;
}

/* Applies the Settings sliders to the live gain nodes. */
function audioVolumes() {
  if (!audio.ctx) return;
  const v = state.settings.volume || {};
  const on = state.settings.sound ? 1 : 0;
  const t = audio.ctx.currentTime;
  const set = (node, val) => { try { node.gain.setTargetAtTime(val, t, 0.04); } catch (e) { node.gain.value = val; } };
  if (audio.master) set(audio.master, on * (v.master ?? 0.8));
  if (audio.sfx) set(audio.sfx, v.sfx ?? 0.85);
  if (audio.music) set(audio.music, v.music ?? 0.7);
  if (audio.ambient) set(audio.ambient, v.ambient ?? 0.6);
}

/* ---- synth voices ---- */
function sTone({ f = 440, f2 = null, dur = 0.15, type = 'sine', gain = 0.08, at = 0, attack = 0.008, bus = 'sfx', filter = null }) {
  const ctx = audio.ctx; const t = ctx.currentTime + Math.max(0, at);
  const o = ctx.createOscillator(); const g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let node = o;
  if (filter) {
    const bq = ctx.createBiquadFilter(); bq.type = filter.type || 'lowpass';
    bq.frequency.setValueAtTime(filter.f || 800, t);
    if (filter.f2) bq.frequency.exponentialRampToValueAtTime(Math.max(40, filter.f2), t + dur);
    bq.Q.value = filter.q ?? 1;
    o.connect(bq); node = bq;
  }
  node.connect(g).connect(audio[bus] || audio.sfx);
  o.start(t); o.stop(t + dur + 0.04);
}
function sNoise({ dur = 0.15, gain = 0.08, at = 0, type = 'bandpass', f = 1200, f2 = null, q = 1, attack = 0.006, bus = 'sfx' }) {
  const ctx = audio.ctx; const t = ctx.currentTime + Math.max(0, at);
  const src = ctx.createBufferSource(); src.buffer = audio.noise; src.loop = true;
  const bq = ctx.createBiquadFilter(); bq.type = type; bq.frequency.setValueAtTime(f, t);
  if (f2) bq.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + dur);
  bq.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(bq).connect(g).connect(audio[bus] || audio.sfx);
  src.start(t); src.stop(t + dur + 0.06);
}
/* muffled paw steps on the floorboards */
function pawSteps(count = 3, gap = 0.13, gain = 0.055, at = 0) {
  for (let i = 0; i < count; i++) {
    sTone({ f: 150 + (i % 2) * 26, f2: 62, dur: 0.07, type: 'sine', gain, at: at + i * gap });
    sNoise({ dur: 0.05, gain: gain * 0.45, at: at + i * gap, f: 520, q: 0.8 });
  }
}

function sound(kind) {
  if (!state.settings.sound) return;
  const ctx = audioSetup(); if (!ctx) return;
  try {
    if (ctx.state === 'suspended') ctx.resume();
    switch (kind) {
      case 'meow':   // "mrr-ow": a rising then falling nasal glide
        sTone({ f: 500, f2: 780, dur: 0.22, type: 'sawtooth', gain: 0.075, filter: { type: 'bandpass', f: 1250, q: 2.6 } });
        sTone({ f: 780, f2: 480, dur: 0.28, type: 'sawtooth', gain: 0.06, at: 0.2, filter: { type: 'bandpass', f: 1050, f2: 760, q: 2.6 } });
        break;
      case 'purr': {   // a low 62 Hz hum with a 24–29 Hz chest wobble and warm lowpass
        const t = ctx.currentTime, dur = 1.15;
        const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 62;
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 230; lp.Q.value = 0.7;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.0001 + 0.03, t + 0.08);
        g.gain.setValueAtTime(0.03, t + dur - 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        const lfo = ctx.createOscillator(); lfo.type = 'sine'; lfo.frequency.setValueAtTime(24, t); lfo.frequency.linearRampToValueAtTime(29, t + dur);
        const lg = ctx.createGain(); lg.gain.value = 0.026;
        lfo.connect(lg).connect(g.gain);
        o.connect(lp).connect(g).connect(audio.sfx);
        o.start(t); lfo.start(t); o.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05);
        sNoise({ dur, gain: 0.018, type: 'lowpass', f: 260, q: 0.5 });
        break; }
      case 'nom': case 'eat':   // three crunchy bites
        for (let i = 0; i < 3; i++) sNoise({ dur: 0.075, gain: 0.1 - i * 0.02, at: i * 0.17, f: 1900 - i * 250, f2: 800, q: 1.6 });
        sTone({ f: 190, f2: 120, dur: 0.06, type: 'triangle', gain: 0.04, at: 0.02 });
        break;
      case 'drink':   // quick little laps
        for (let i = 0; i < 4; i++) sTone({ f: 420, f2: 720, dur: 0.05, type: 'sine', gain: 0.045, at: i * 0.13 });
        break;
      case 'step': pawSteps(2, 0.12, 0.045); break;
      case 'roomwalk': pawSteps(5, 0.14, 0.05); break;
      case 'door':   // latch click, short wooden creak, soft thud
        sTone({ f: 1400, f2: 900, dur: 0.03, type: 'square', gain: 0.035 });
        sTone({ f: 180, f2: 120, dur: 0.24, type: 'sawtooth', gain: 0.05, at: 0.04, filter: { type: 'lowpass', f: 620, f2: 300, q: 3 } });
        sTone({ f: 90, f2: 55, dur: 0.12, type: 'sine', gain: 0.08, at: 0.26 });
        sNoise({ dur: 0.06, gain: 0.03, at: 0.26, f: 700, q: 0.9 });
        break;
      case 'wash':   // sloshing water + bubbly pops
        sNoise({ dur: 0.75, gain: 0.05, type: 'bandpass', f: 700, f2: 1500, q: 0.8 });
        sNoise({ dur: 0.65, gain: 0.035, at: 0.25, type: 'bandpass', f: 1500, f2: 650, q: 0.9 });
        for (let i = 0; i < 5; i++) sTone({ f: 320 + i * 45, f2: 640 + i * 60, dur: 0.06, type: 'sine', gain: 0.035, at: 0.1 + i * 0.14 });
        break;
      case 'pour':   // glugging stream
        sNoise({ dur: 0.7, gain: 0.055, type: 'bandpass', f: 1400, f2: 650, q: 1.3, attack: 0.05 });
        for (let i = 0; i < 4; i++) sTone({ f: 230, f2: 300, dur: 0.09, type: 'sine', gain: 0.035, at: 0.05 + i * 0.16 });
        break;
      case 'brush':   // soft bristle sweeps
        for (let i = 0; i < 4; i++) sNoise({ dur: 0.09, gain: 0.045, at: i * 0.15, type: 'highpass', f: 3200, q: 0.7, attack: 0.02 });
        break;
      case 'page': sNoise({ dur: 0.14, gain: 0.045, type: 'highpass', f: 2400, q: 0.6, attack: 0.03 }); break;
      case 'coin':
        sTone({ f: 988, dur: 0.09, type: 'square', gain: 0.035, filter: { type: 'lowpass', f: 4000 } });
        sTone({ f: 1319, dur: 0.22, type: 'square', gain: 0.035, at: 0.07, filter: { type: 'lowpass', f: 4000 } });
        break;
      case 'chime':   // little brass bells
        sTone({ f: 660, dur: 0.5, type: 'sine', gain: 0.07 });
        sTone({ f: 990, dur: 0.55, type: 'sine', gain: 0.045, at: 0.02 });
        sTone({ f: 880, dur: 0.6, type: 'sine', gain: 0.06, at: 0.14 });
        sTone({ f: 1320, dur: 0.7, type: 'sine', gain: 0.045, at: 0.28 });
        break;
      case 'pop': sTone({ f: 380, f2: 760, dur: 0.09, type: 'sine', gain: 0.075 }); break;
      case 'catch': sTone({ f: 620, f2: 930, dur: 0.09, type: 'triangle', gain: 0.07 }); break;
      case 'click': sTone({ f: 1800, dur: 0.018, type: 'square', gain: 0.025 }); break;
      default: sTone({ f: 520, f2: 640, dur: 0.08, type: 'sine', gain: 0.05 });
    }
  } catch (e) { /* audio is a nice-to-have */ }
}

/* ---------------- ambient: a soft Aegean sea sighing in the background ---------------- */

/* A soft, quiet Aegean shore: a slow tide (about every 9 s) swells a band of pink noise, a whisper of foam
   hiss appears only on the crest, and a very low sea-air bed sits underneath. Mixed through the ambient bus,
   so the Ambience slider (default ~0.38) and the master mute still control it. A distant gull now and then. */
function startAmbient() {
  const ctx = audioSetup(); if (!ctx || audio.amb) return;
  try {
    if (ctx.state === 'suspended') ctx.resume();
    const t0 = ctx.currentTime;
    const out = ctx.createGain(); out.gain.value = 1; out.connect(audio.ambient);
    const stereo = (v) => {
      try { if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = v; p.connect(out); return p; } } catch (e) { /* ignore */ }
      return out;
    };
    // one slow tide plus an even slower drift, so no two waves are quite the same
    const tide = ctx.createOscillator(); tide.type = 'sine'; tide.frequency.value = 0.112;
    const drift = ctx.createOscillator(); drift.type = 'sine'; drift.frequency.value = 0.037;
    const swell = ctx.createGain(); swell.gain.value = 1; tide.connect(swell);
    const driftG = ctx.createGain(); driftG.gain.value = 0.3; drift.connect(driftG);
    const level = ctx.createGain(); level.gain.value = 0.5; swell.connect(level); driftG.connect(level);   // ~0..0.8 in phase

    // 1) the wash of the wave: a warm band of noise that rises, brightens and falls with the tide
    const washSrc = ctx.createBufferSource(); washSrc.buffer = audio.noiseHi || audio.noise; washSrc.loop = true;
    const washBp = ctx.createBiquadFilter(); washBp.type = 'bandpass'; washBp.frequency.value = 700; washBp.Q.value = 0.5;
    const sweep = ctx.createGain(); sweep.gain.value = 240; tide.connect(sweep); sweep.connect(washBp.frequency);
    const washG = ctx.createGain(); washG.gain.value = 0.008;
    const washAmt = ctx.createGain(); washAmt.gain.value = 0.125; level.connect(washAmt); washAmt.connect(washG.gain);
    washSrc.connect(washBp).connect(washG).connect(stereo(-0.28));

    // 2) the fizzing lace of foam: a hush of high noise that only shows up on the crest
    const fizzSrc = ctx.createBufferSource(); fizzSrc.buffer = audio.noiseHi || audio.noise; fizzSrc.loop = true; fizzSrc.playbackRate.value = 1.27;
    const fizzBp = ctx.createBiquadFilter(); fizzBp.type = 'bandpass'; fizzBp.frequency.value = 2500; fizzBp.Q.value = 0.45;
    const fizzG = ctx.createGain(); fizzG.gain.value = 0.0006;
    const fizzAmt = ctx.createGain(); fizzAmt.gain.value = 0.02; level.connect(fizzAmt); fizzAmt.connect(fizzG.gain);
    fizzSrc.connect(fizzBp).connect(fizzG).connect(stereo(0.32));

    // 3) soft sea air underneath: very quiet, low-passed
    const airSrc = ctx.createBufferSource(); airSrc.buffer = audio.noise; airSrc.loop = true; airSrc.playbackRate.value = 0.7;
    const airLp = ctx.createBiquadFilter(); airLp.type = 'lowpass'; airLp.frequency.value = 230; airLp.Q.value = 0.4;
    const airG = ctx.createGain(); airG.gain.value = 0.012;
    airSrc.connect(airLp).connect(airG).connect(out);

    [washSrc, fizzSrc, airSrc].forEach((s) => { try { s.start(t0); } catch (e) { /* ignore */ } });
    [tide, drift].forEach((o) => { try { o.start(t0); } catch (e) { /* ignore */ } });
    audio.amb = { nodes: [washSrc, fizzSrc, airSrc, tide, drift], out, gullTimer: 0 };
    scheduleGull();
  } catch (e) { /* ignore */ }
}

/* A far-off seagull: two or three soft falling cries, now and then, at a whisper of volume. */
function seagullCall() {
  const ctx = audio.ctx;
  if (!ctx || !audio.amb || ctx.state !== 'running' || !state.settings.sound) return;
  const t = ctx.currentTime + 0.05;
  const n = 2 + Math.floor(Math.random() * 3);
  const base = 1450 + Math.random() * 320;
  for (let i = 0; i < n; i++) {
    const at = t + i * (0.34 + Math.random() * 0.08);
    const o = ctx.createOscillator(); o.type = 'triangle';
    o.frequency.setValueAtTime(base * 0.8, at);
    o.frequency.linearRampToValueAtTime(base * 1.2, at + 0.09);
    o.frequency.exponentialRampToValueAtTime(base * 0.74, at + 0.3);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(0.018, at + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.33);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2300; lp.Q.value = 0.5;
    o.connect(lp).connect(g).connect(audio.ambient);
    o.start(at); o.stop(at + 0.38);
  }
}
function scheduleGull() {
  if (!audio.amb) return;
  clearTimeout(audio.amb.gullTimer);
  audio.amb.gullTimer = setTimeout(() => { try { seagullCall(); } catch (e) { /* ignore */ } scheduleGull(); }, 18000 + Math.random() * 30000);
}

/* ---------------- music packs: plucked strings, bass and a light hand drum ---------------- */

const MIDI = (m) => 440 * Math.pow(2, (m - 69) / 12);
/* Each score is written in eighth-notes: metre = eighths per bar, one bass note per bar, one melody slot per eighth. */
const SCORES = {
  kalami: {
    metre: 7, perc: 'shaker',
    bass: [50, 50, 57, 50, 55, 57, 50, 50],
    melody: [74, null, 74, 76, 78, 76, 74, 69, null, 69, 71, 74, 72, 71, 69, 66, 69, 71, 74, 71, 69, 67, 69, 66, 62, 64, 66, 69, null, 69, 66, 64, 62, 64, 66, 69, 71, 74, 78, 76, 74, 71, 69, 71, 74, 76, 74, 69, 66, 69, 67, 66, 64, 66, 62, 62],
  },
  lullaby: {
    metre: 6, perc: 'none',
    bass: [50, 46, 43, 45, 50, 46, 43, 45],
    melody: [74, null, null, 77, null, null, 81, null, 77, null, null, 74, 72, 74, null, 69, null, null, 71, null, null, 74, null, null, 77, null, 74, null, 72, null, 69, null, null, 66, null, null],
  },
  taverna: {
    metre: 9, perc: 'drum',
    bass: [52, 52, 52, 57, 52, 52, 45, 47, 52, 52, 50, 50],
    melody: [76, null, 78, null, 76, null, 74, 76, 71, 69, null, 71, null, 74, null, 76, 74, 71, 69, null, 67, null, 69, 71, 76, null, 79, null, 78, 76, 74, 71, 74, 76, 78, 76, 74, 71, 69, 67, 69, 71, 74, null, 71, 69, 67, 64, 66, 69, 71, 69, 67, 66],
  },
};

/* A short plucked-string note (saw + octave triangle through a closing lowpass) — bouzouki-ish for melody, soft for bass. */
function mPluck(t, midi, dur, gain, kind = 'mel') {
  const ctx = audio.ctx; if (!ctx) return;
  const f = MIDI(midi);
  const o1 = ctx.createOscillator(); o1.type = kind === 'bass' ? 'triangle' : 'sawtooth'; o1.frequency.value = f;
  const o2 = ctx.createOscillator(); o2.type = 'triangle'; o2.frequency.value = f * 2.004;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 2;
  lp.frequency.setValueAtTime(kind === 'bass' ? 640 : 4200, t);
  lp.frequency.exponentialRampToValueAtTime(kind === 'bass' ? 170 : 600, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  const g2 = ctx.createGain(); g2.gain.value = 0.32;
  o1.connect(lp); o2.connect(g2).connect(lp); lp.connect(g).connect(audio.music);
  o1.start(t); o2.start(t); o1.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
}

function musicStep() {
  const ctx = audio.ctx; if (!ctx || !MUSIC.playing) return;
  const sc = SCORES[MUSIC.pack] || SCORES.kalami;
  const pack = MUSIC_PACKS.find((p) => p.id === MUSIC.pack) || MUSIC_PACKS[0];
  const dur = 60 / pack.bpm / 2;                      // length of one eighth-note
  if (MUSIC.next < ctx.currentTime - 0.4) MUSIC.next = ctx.currentTime + 0.05;   // tab was asleep: resync
  while (MUSIC.next < ctx.currentTime + 0.25) {
    const s = MUSIC.step, t = MUSIC.next, inBar = s % sc.metre, bar = Math.floor(s / sc.metre);
    const rel = t - ctx.currentTime;
    const mel = sc.melody[s % sc.melody.length];
    if (mel) mPluck(t, mel, dur * 2.6, 0.15);
    if (inBar === 0 || (sc.perc === 'drum' && inBar === 6)) mPluck(t, sc.bass[bar % sc.bass.length] - 12, dur * 3.2, 0.22, 'bass');
    if (sc.perc === 'shaker' && inBar % 2 === 1) sNoise({ dur: 0.06, gain: 0.03, f: 6200, q: 0.9, at: rel, bus: 'music' });
    if (sc.perc === 'drum') {
      if (inBar % 2 === 0) sTone({ f: 98, f2: 58, dur: 0.16, type: 'sine', gain: (inBar === 0 || inBar === 6) ? 0.17 : 0.08, at: rel, bus: 'music' });
      else sNoise({ dur: 0.05, gain: 0.028, f: 5600, q: 0.9, at: rel, bus: 'music' });
    }
    MUSIC.step++; MUSIC.next += dur;
  }
}

function startMusic(packId = state.settings.musicPack, announce = false) {
  const ctx = audioSetup(); if (!ctx) { if (announce) showToast('This browser cannot play music.', 'music'); return false; }
  try { if (ctx.state === 'suspended') ctx.resume(); } catch (e) { /* ignore */ }
  audioVolumes();
  if (!MUSIC_PACKS.some((p) => p.id === packId)) packId = MUSIC_PACKS[0].id;
  if (MUSIC.playing && MUSIC.pack === packId) return true;
  stopMusic();
  MUSIC.pack = packId; MUSIC.step = 0; MUSIC.next = ctx.currentTime + 0.12; MUSIC.playing = true;
  MUSIC.timer = setInterval(musicStep, 60);
  musicStep();
  if (announce) { const p = MUSIC_PACKS.find((x) => x.id === packId); showToast(`Record player: ${p.name}`, 'music'); }
  return true;
}
function stopMusic() {
  MUSIC.playing = false;
  if (MUSIC.timer) { clearInterval(MUSIC.timer); MUSIC.timer = 0; }
}

/* ---------------- small UI helpers ---------------- */

let bubbleTimer = null;
function showBubble(text, ms = 3600) {
  const el = $('#bubble'); if (!el) return;
  el.innerHTML = text; el.classList.add('show');
  clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => el.classList.remove('show'), ms);
}

function showToast(text, icon = '') {
  const stack = $('#toastStack'); if (!stack) return;
  const t = document.createElement('div'); t.className = 'toast';
  const iconHtml = icon === 'coin' ? '<span class="toast-coin"></span>' : icon && (ICONS[icon] || icon === 'heart') ? `<span class="toast-icon">${icon === 'heart' ? ICONS.heart : ICONS[icon]}</span>` : '';
  t.innerHTML = `${iconHtml}<span>${text}</span>`;
  stack.appendChild(t);
  setTimeout(() => t.remove(), 3100);
}

function spawnFx(kind, count = 1, origin = null) {
  const layer = $('#fxLayer'); if (!layer) return;
  const baseX = origin ? origin.x : 48 + (Math.random() * 14 - 7);
  const baseY = origin ? origin.y : 48 + (Math.random() * 12 - 6);
  for (let i = 0; i < count; i++) {
    const el = document.createElement('span');
    el.className = kind === 'coin' ? 'fx-coin' : kind === 'star' ? 'fx-star' : 'fx-heart';
    if (kind === 'heart') el.textContent = rand(['♥', '♡', '♥']);
    if (kind === 'star') el.textContent = rand(['✦', '✧', '★']);
    el.style.left = `${clamp(baseX + (Math.random() * 16 - 8), 4, 96)}%`;
    el.style.top = `${clamp(baseY + (Math.random() * 8 - 4), 4, 96)}%`;
    el.style.animationDelay = `${i * 0.08}s`;
    layer.appendChild(el);
    setTimeout(() => el.remove(), 1800);
  }
}

/* Where Ash is on screen right now, as a percentage of the stage (for floating hearts/coins). */
function catFxOrigin() {
  if (diorama) {
    try {
      const p = diorama.catScreen();
      if (p) return { x: clamp(p.x, 10, 90), y: clamp(p.y, 10, 90) };
    } catch (e) { /* fall through */ }
  }
  return { x: 50, y: 50 };
}

function heartBurst(count = 4) { spawnFx('heart', count, catFxOrigin()); }

function setActionMood(key, label, ms = 2600, line = '') {
  state.actionMood = { key, label, until: Date.now() + ms, line };
  updateHUD();
}

/* ---------------- overlay stack ---------------- */

const DYNAMIC_OVERLAYS = ['pickerOverlay', 'settingsOverlay', 'musicOverlay', 'danaiOverlay'];

function openOverlay(id) {
  const el = typeof id === 'string' ? document.getElementById(id) : id;
  if (!el) return;
  closeMiniGame();
  lastFocus = document.activeElement;
  if (!overlayStack.includes(el)) overlayStack.push(el);
  el.hidden = false;
  document.body.style.overflow = 'hidden';
  const close = el.querySelector('.close-btn, .btn, button');
  if (close) setTimeout(() => close.focus({ preventScroll: true }), 40);
}

function closeOverlay(el = null) {
  const target = el || overlayStack[overlayStack.length - 1];
  if (!target) return;
  if (target.id === 'welcomeOverlay' && !state.onboarded) return;
  target.hidden = true;
  overlayStack = overlayStack.filter((o) => o !== target);
  if (DYNAMIC_OVERLAYS.includes(target.id)) target.remove();
  if (target.id === 'mouseOverlay') stopMouseRound();
  if (!overlayStack.length) document.body.style.overflow = '';
  if (lastFocus && document.contains(lastFocus)) { lastFocus.focus({ preventScroll: true }); lastFocus = null; }
}

function closeTopOverlay() {
  if (overlayStack.length) closeOverlay(overlayStack[overlayStack.length - 1]);
}

/* ---------------- 3D diorama glue ---------------- */

let diorama = null;
let activeAnchors = [];
let chase = null;
let tossMode = false;
let lastAppliedPhase = '';
let lastBowlSig = '';
let lastLitterSig = '';
let pendingDoorEnter = false;      // next renderStage should place Danai in the doorway of the new room
let pendingCatEnter = false;       // ...and Ash too (he followed her through the door)

/* No text hint bar any more: the room itself teaches the controls. When WebGL is unavailable the
   hotspots come from ROOM2D_ANCHORS (rooms2d.js) and sit on the illustrated 2D room backdrop. */

function webglSupported() {
  try {
    const test = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (test.getContext('webgl2') || test.getContext('webgl') || test.getContext('experimental-webgl')));
  } catch (e) { return false; }
}

function showWebglFallback() {
  const fb = $('#webglFallback'); if (fb) fb.hidden = false;
  const c = $('#scene3d'); if (c) c.classList.add('is-hidden');
  const stage = $('#stage'); if (stage) stage.classList.add('no-webgl');
}

function initDiorama() {
  const canvas = $('#scene3d');
  if (!canvas || !webglSupported()) { showWebglFallback(); return false; }
  try {
    diorama = createDiorama(canvas);
    diorama.onLitter = (amt) => { try { ashUsedLitter(amt); } catch (e) { /* ignore */ } };
    // Danai wanders between rooms on her own; the stage (and camera) follows her there.
    diorama.onDanaiRoom = (id) => { try { autoFollowDanai(id); } catch (e) { /* ignore */ } };
  } catch (e) {
    console.warn('3D view could not start:', e);
    diorama = null;
    showWebglFallback();
    return false;
  }
  canvas.addEventListener('click', onCanvasClick);
  canvas.addEventListener('pointermove', onCanvasMove);
  return true;
}

/* No-WebGL fallback: an illustrated 2D room fills the stage behind the hotspot buttons. */
function renderRoomBackdrop() {
  const stage = $('#stage'); if (!stage) return;
  let host = $('#room2d');
  if (diorama) { if (host) host.remove(); return; }
  if (!host) {
    host = document.createElement('div');
    host.id = 'room2d'; host.className = 'room2d'; host.setAttribute('aria-hidden', 'true');
    stage.insertBefore(host, stage.firstChild);
  }
  host.dataset.room = currentRoom;
  host.innerHTML = roomBackdropSvg(currentRoom);
}

function anchorList() {
  if (diorama) {
    try {
      const list = diorama.getAnchors();
      if (list && list.length) return list;
    } catch (e) { /* fall through */ }
  }
  return (ROOM2D_ANCHORS[currentRoom] || []).map((a) => ({ ...a }));
}

function onCanvasClick(e) {
  if (!diorama) return;
  if (chase && chase.active) return;
  if (tossMode) {
    let pt = null;
    try { pt = diorama.floorPoint(e.clientX, e.clientY); } catch (err) { pt = null; }
    tossTreatAt(pt ? pt.x : 0.4, pt ? pt.z : 0.9);
    return;
  }
  let hit = null;
  try { hit = diorama.pointerPick(e.clientX, e.clientY); } catch (err) { hit = null; }
  if (hit === 'cat') petCat(1);
  else if (hit === 'danai') talkToDanai();
  else if (hit && hit.indexOf('act:') === 0) onFurnitureAction(hit.slice(4));
  else if (hit === 'room' || hit === null) {
    // tap the floor: Danai walks over to that spot (a ring marks it); a tap on furniture is handled above
    if (hit === 'room') {
      let pt = null;
      try { pt = diorama.floorPoint(e.clientX, e.clientY); } catch (err) { pt = null; }
      if (pt) { try { diorama.walkDanaiTo(pt.x, pt.z); } catch (err) { /* ignore */ } }
    }
  }
}

/* Clicking furniture in the 3D room triggers the matching activity. */
function onFurnitureAction(act) {
  if (!diorama || (chase && chase.active)) return;
  try {
    if (act === 'cuddle') { petCat(2.2); return; }
    if (act === 'wash') { if (tooSoon('wash-door', 1500)) return; washCat(); return; }
    if (act === 'mirror') {
      if (tooSoon('mirror', 10000)) return;
      if (diorama) diorama.goTo('lookself');
      state.needs.clean = clamp(state.needs.clean + 5); state.needs.joy = clamp(state.needs.joy + 3); addBond(1); saveState(); updateHUD();
      showBubble(`<b>Mirror check.</b> ${escapeHtml(CAT_NAME)} inspects his whiskers, gives one approving blink and grooms a paw.`, 3200);
      sound('purr'); return;
    }
    if (act === 'nap') { tryStartNap(); return; }
    if (act === 'window') { windowWatch(); return; }
    if (act === 'treat') { giveTreat(); return; }
    if (act === 'lamp') {
      if (tooSoon('lamp', 700)) return;
      const on = diorama.toggleLamp();
      showBubble(on ? '<b>Lamp on.</b> A warm glow over the room.' : '<b>Lamp off.</b> The room settles into the daylight.', 2400);
      return;
    }
    if (act === 'fairy') {
      if (tooSoon('fairy', 700)) return;
      const on = diorama.toggleFairy();
      showBubble(on ? '<b>Fairy lights on.</b> Tiny bulbs twinkle along the wall.' : '<b>Fairy lights off.</b>', 2400);
      return;
    }
    if (act === 'fountain') {
      if (tooSoon('fountain', 1500)) return;
      const on = diorama.toggleFountain();
      showBubble(on ? '<b>Water fountain on.</b> Fresh water burbles for Ash.' : '<b>Water fountain off.</b>', 2400);
      if (on) { state.needs.water = clamp(state.needs.water + 6); saveState(); updateHUD(); }
      return;
    }
    if (act === 'vinyl') {
      if (tooSoon('vinyl', 3000)) return;
      const on = diorama.spinVinyl();
      musicOn = on;
      if (on) {
        state.needs.joy = clamp(state.needs.joy + 4); state.coins += 1; addBond(1); saveState(); sound('chime');
        setActionMood('playful', 'Music on', 3200);
        startMusic(state.settings.musicPack);
        const pack = MUSIC_PACKS.find((p) => p.id === state.settings.musicPack) || MUSIC_PACKS[0];
        showBubble(`<b>Record on.</b> Danai drops the needle — <i>${escapeHtml(pack.name)}</i>. Ash\u2019s ears swivel and the two of them dance round the rug together! Click the player again to pick another record.`, 3800);
      } else {
        stopMusic();
        showBubble('<b>Record off.</b> The music stops and the dancing breaks up. The room is quiet again.', 2600);
      }
      updateHUD(); return;
    }
    if (act === 'wardrobe') {
      if (tooSoon('wardrobe', 500)) return;
      openDanaiCustomiser();
      return;
    }
    if (act === 'scoop') { cleanLitter(); return; }
    if (act === 'plant' || act === 'fiddle') {
      if (tooSoon('plant', 9000)) return;
      const label = act === 'plant' ? 'the potted olive tree' : 'the fiddle-leaf fig';
      state.needs.joy = clamp(state.needs.joy + 3); addBond(1); saveState();
      setActionMood('playful', 'Leaf watching', 2600);
      showBubble(`Ash noses ${label}, sneezes once, and decides it is his friend.`, 3000);
      sound('meow'); updateHUD(); return;
    }
    if (act === 'nook') {
      if (tooSoon('nook', 12000)) return;
      diorama.goTo('nook'); diorama.danaiDo('read');
      state.needs.joy = clamp(state.needs.joy + 3); addBond(1); saveState();
      setActionMood('happy', 'In the reading chair', 4200);
      showBubble('<b>Reading nook.</b> Ash curls up in the little blue chair while Danai reads aloud.', 3400);
      sound('purr'); updateHUD(); return;
    }
    if (act === 'cattree') {
      if (tooSoon('cattree', 9000)) return;
      diorama.goTo('cattree');
      setTimeout(() => { try { diorama.swatTree(); } catch (e) { /* ignore */ } }, 1500);
      state.needs.joy = clamp(state.needs.joy + 6); state.coins += 1; addBond(2); saveState();
      setActionMood('playful', 'Cat tree climb', 3800);
      showBubble('<b>Cat tree!</b> Ash climbs up and bats at the pom-pom.', 3000);
      sound('meow'); updateHUD(); return;
    }
  } catch (e) { /* ignore */ }
}

function onCanvasMove(e) {
  if (!diorama) return;
  const c = e.currentTarget;
  if (tossMode) { c.style.cursor = 'crosshair'; return; }
  if (chase && chase.active) { c.style.cursor = 'default'; return; }
  let hit = null;
  try { hit = diorama.pointerPick(e.clientX, e.clientY); } catch (err) { hit = null; }
  c.style.cursor = (hit === 'cat' || hit === 'danai' || (hit && hit.indexOf('act:') === 0)) ? 'pointer' : 'grab';
}

/* Re-project the 3D anchor points and the fluttering toy into DOM positions every frame. */
function syncStageOverlays() {
  if (diorama && activeAnchors.length) {
    const rect = $('#scene3d') ? $('#scene3d').getBoundingClientRect() : null;
    for (const a of activeAnchors) {
      const el = a.el;
      if (!el || !el.isConnected) continue;
      let p = null;
      try { p = diorama.project(a.pos); } catch (e) { p = null; }
      if (!p || !p.visible || !rect || rect.width === 0) { el.style.opacity = '0'; el.style.pointerEvents = 'none'; continue; }
      el.style.opacity = '';
      el.style.pointerEvents = '';
      el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, -50%)`;
    }
  }
  if (chase && chase.active) syncToyTarget();
}

function syncToyTarget() {
  const btn = $('#toyTarget'); if (!btn || btn.hidden) return;
  if (diorama) {
    let p = null;
    try { p = diorama.toyScreen(); } catch (e) { p = null; }
    if (!p || !p.visible) { btn.style.opacity = '0'; return; }
    btn.style.opacity = '';
    btn.style.left = '0px'; btn.style.top = '0px';
    btn.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, -50%)`;
  } else {
    btn.style.opacity = '';
    btn.style.left = `${chase.domX.toFixed(1)}%`;
    btn.style.top = `${chase.domY.toFixed(1)}%`;
    btn.style.transform = 'translate(-50%, -50%)';
  }
}

function overlayLoop() {
  syncStageOverlays();
  requestAnimationFrame(overlayLoop);
}

/* ---------------- rendering: static chrome ---------------- */

function setupChrome() {
  $('#brandMark').innerHTML = ICONS.paw;
  $('#albumIcon').innerHTML = ICONS.album;
  $('#shopIcon').innerHTML = ICONS.shop;
  $('#cameraIcon').innerHTML = ICONS.camera;
  const tagIcon = $('#welcomeTagIcon'); if (tagIcon) tagIcon.innerHTML = ICONS.paw;
  const setIcon = $('#settingsBtn'); if (setIcon) setIcon.innerHTML = ICONS.settings;
  const custIcon = $('#customiseIcon'); if (custIcon) custIcon.innerHTML = ICONS.wardrobe;
  $('#roomNav').innerHTML = ROOM_ORDER.map((id) => `<button class="room-tab" type="button" role="tab" data-action="switch-room" data-arg="${id}" aria-selected="${id === currentRoom}" aria-label="${ROOMS[id].name}">${ICONS[id]}<span>${ROOMS[id].short}</span></button>`).join('');
  renderSoundButton();
}

function renderSoundButton() {
  const btn = $('#soundBtn');
  btn.innerHTML = state.settings.sound ? ICONS.soundOn : ICONS.soundOff;
  btn.setAttribute('aria-label', state.settings.sound ? 'Mute sound' : 'Turn sound on');
}

/* ---------------- rendering: stage ---------------- */

function renderStage() {
  const room = ROOMS[currentRoom];
  const stage = $('#stage');
  if (chase) endPlayRound({ silent: true });
  cancelTreatToss(true);
  stage.dataset.room = currentRoom;
  const phase = phaseNow();
  stage.dataset.phase = phase;
  renderRoomBackdrop();
  if (diorama) {
    try {
      diorama.setPhase(phase);
      lastAppliedPhase = phase;
      const viaDoor = pendingDoorEnter;      // set by switchRoom when Danai walked out through the old room's door
      const catCame = pendingCatEnter;       // ...and Ash followed her
      pendingDoorEnter = false; pendingCatEnter = false;
      // Ash only appears in the room he is actually in (or in Danai's arms while she carries him);
      // Danai can be anywhere on her own.
      const catHere = (state.catRoom === currentRoom || state.carrying) && !(isNapping() && state.catRoom !== 'bedroom');
      diorama.setRoom(currentRoom, state, { fromDoor: viaDoor, fromCat: catCame, catHere });
      diorama.setCatCarried(!!state.carrying && catHere);
      if (isNapping() && currentRoom === 'bedroom') diorama.goTo('nap');
    } catch (e) { console.warn('Room could not be built:', e); }
  }
  lastBowlSig = '';
  $('#roomPill').textContent = room.name;
  $('#phasePill').textContent = phaseInfo().name;
  lastHotspotSig = '';
  renderHotspots();
  renderDock();
  updateHUD();
}

/* How much is left in a bowl (0..1) as a rounded percentage plus its hover label. */
function bowlStat(kind) {
  const pct = Math.round(clamp(Number(state.bowls[kind]) || 0, 0, 1) * 100);
  return { pct, text: pct <= 0 ? 'Empty' : `${pct}%` };
}

function anchorBadge(action, n, sleeping) {
  if (action === 'feed') return n.hunger < 45;
  if (action === 'water') return n.water < 45;
  if (action === 'window') return n.joy < 42;
  if (action === 'cuddle') return n.joy < 42;
  if (action === 'nap') return !sleeping && n.energy < 42;
  if (action === 'story') return !sleeping && n.joy < 42;
  return false;
}

function renderHotspots() {
  const host = $('#hotspots'); if (!host) return;
  const n = state.needs;
  const sleeping = isNapping();
  const list = anchorList();
  const use3d = !!diorama;
  host.innerHTML = list.map((a) => {
    let action = a.action;
    let label = a.label || '';
    let extra = '';
    if (action === 'nap' && sleeping) { action = 'wake'; label = 'Wake gently'; }
    else if (action === 'nap') { label = state.carrying ? `Tuck ${CAT_NAME} into bed` : `${CAT_NAME}'s bed`; }
    let aria = label;
    // the food and water bowls show how much is left in them while you hover over the anchor
    if (a.action === 'feed' || a.action === 'water') {
      label = a.action === 'feed' ? 'Food bowl' : 'Fresh water';
      const st = bowlStat(a.action === 'feed' ? 'food' : 'water');
      extra = `<span class="hotspot-stat" aria-hidden="true"><i style="width:${st.pct}%"></i></span><span class="hotspot-pct">${st.text}</span>`;
      aria = `${label} — ${st.pct <= 0 ? 'empty' : `${st.text} full`}`;
    }
    const badge = anchorBadge(a.action, n, sleeping);
    const posStyle = use3d ? 'opacity:0' : `left:${a.x}%;top:${a.y}%`;
    return `<button class="hotspot${use3d ? '' : ' static'}" type="button" data-action="${action}" data-anchor="${a.action}" aria-label="${escapeHtml(aria)}" style="${posStyle}">${badge ? '<span class="badge-dot" aria-hidden="true"></span>' : ''}<span class="hotspot-dot" aria-hidden="true"></span><span class="hotspot-label">${escapeHtml(label)}${extra}</span></button>`;
  }).join('');
  if (use3d) {
    activeAnchors = Array.from(host.querySelectorAll('.hotspot'))
      .map((el, i) => ({ el, pos: list[i] ? list[i].pos : null }))
      .filter((a) => a.pos);
  } else {
    activeAnchors = [];
  }
}

function toyRoundName(toy) {
  return toy.id === 'bubbles' ? 'Bubble chase' : toy.id === 'laser' ? 'Red dot chase' : (toy.id === 'mouse' || toy.id === 'banana' || toy.id === 'puzzle') ? 'Mouse chase' : toy.id === 'paper' ? 'Crinkly paper chase' : 'Feather chase';
}

/* Scooping the litter tray has a rest period after every finished round: the tray needs time
   before it can be scooped again. `state.cooldown.litter` holds the next allowed timestamp. */
const LITTER_COOLDOWN_MS = 60000;
function fmtCd(ms) { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${pad(s % 60)}`; }
function litterCooldownLeft(now = Date.now()) { return Math.max(0, (Number(state.cooldown && state.cooldown.litter) || 0) - now); }
function litterSubText(now = Date.now()) {
  const cd = litterCooldownLeft(now);
  if (cd > 0) return `Scoop again in ${fmtCd(cd)}`;
  const lit = state.needs.litter ?? 86;
  return lit < 35 ? 'Smelly — needs scooping!' : lit < 60 ? 'Getting used' : 'Fresh sand';
}
/* What the dock depends on besides the needs it is rendered with; updateHUD re-renders it when this changes. */
function dockStateSig() {
  return [currentRoom, state.carrying ? 1 : 0, state.catRoom, isNapping() ? 1 : 0, musicOn ? 1 : 0].join('|');
}
let lastDockSig = '';

function renderDock() {
  const n = state.needs;
  const items = [];
  if (currentRoom === 'living') {
    items.push({ action: 'play', icon: 'feather', title: toyRoundName(bestToy()), sub: `12s · in the 3D room`, accent: !tossMode, alert: n.joy < 50 });
    items.push({ action: 'mouse-hunt', icon: 'sparkle', title: 'Mouse Hunt', sub: '15s mini-game · swat the toy mice', accent: !isNapping() && n.joy < 30 });
    items.push({ action: 'treat-toss', icon: 'sparkle', title: 'Treat toss', sub: tossMode ? 'Click the floor…' : 'Throw one across the room', accent: tossMode, active: tossMode });
    items.push({ action: 'cuddle', icon: 'heart', title: 'Couch cuddle', sub: '+joy & bond', alert: n.joy < 35 });
    items.push({ action: 'pet', icon: 'paw', title: 'Pet', sub: 'Quick fuss' });
    items.push({ action: 'brush', icon: 'brush', title: 'Brush coat', sub: 'Make it glossy', alert: n.coat < 40 });
    if (hasVinyl()) {
      const pack = MUSIC_PACKS.find((p) => p.id === state.settings.musicPack) || MUSIC_PACKS[0];
      items.push({ action: 'music', icon: 'music', title: 'Record player', sub: musicOn ? `Playing: ${pack.name}` : `Pick a record · ${pack.name}`, active: musicOn });
    }
  } else if (currentRoom === 'kitchen') {
    items.push({ action: 'feed', icon: 'bowl', title: 'Serve dinner', sub: 'Pick a bowl', accent: true, alert: n.hunger < 55 });
    items.push({ action: 'water', icon: 'drop', title: 'Fresh water', sub: 'Top up the bowl', accent: n.hunger >= 55, alert: n.water < 55 });
    items.push({ action: 'treat', icon: 'sparkle', title: 'Give a treat', sub: 'A little crunch' });
    items.push({ action: 'treat-toss', icon: 'sparkle', title: 'Treat toss', sub: tossMode ? 'Click the floor…' : 'Throw one across the room', accent: tossMode, active: tossMode });
  } else if (currentRoom === 'bathroom') {
    const tubOwned = true;                 // the painted hamam tub is always part of the bathroom
    const lit = n.litter ?? 86;
    items.push({ action: 'wash', icon: 'bubbles', title: tubOwned ? 'Bubble bath' : 'Wash at the basin', sub: tubOwned ? 'Warm tub, clean coat' : 'Warm flannel & soap', accent: true, alert: n.clean < 55 });
    items.push({ action: 'litter', icon: 'sponge', title: 'Scoop the cat toilet', sub: litterSubText(), accent: lit < 35 && litterCooldownLeft() <= 0, alert: lit < 50 && litterCooldownLeft() <= 0 });
    items.push({ action: 'brush', icon: 'brush', title: 'Brush coat', sub: 'Make it glossy', alert: n.coat < 40 });
    items.push({ action: 'pet', icon: 'paw', title: 'Pet', sub: 'Quick fuss' });
  } else {
    const sleeping = isNapping();
    const awayName = (ROOMS[state.catRoom] || ROOMS.living).name.toLowerCase();
    const napSub = state.carrying ? 'Tuck Ash in — you\u2019re carrying him' : state.catRoom !== 'bedroom' ? `Ash is in the ${awayName} — go get him` : 'Pick Ash up first';
    items.push(sleeping ? { action: 'wake', icon: 'sun', title: 'Wake gently', sub: 'Back to the day', accent: true } : { action: 'nap', icon: 'moon', title: 'Tuck in for a nap', sub: napSub, accent: true, alert: n.energy < 50 && state.carrying });
    items.push({ action: 'story', icon: 'cloud', title: 'Bedtime story', sub: 'Read to Ash on the bed', alert: n.joy < 45 });
    items.push({ action: 'cuddle', icon: 'heart', title: 'Bedtime cuddle', sub: '+joy & bond' });
    items.push({ action: 'brush', icon: 'brush', title: 'Brush coat', sub: 'Make it glossy', alert: n.coat < 40 });
    items.push({ action: 'pet', icon: 'paw', title: 'Pet', sub: 'Quick fuss' });
    items.push({ action: 'danai-style', icon: 'wardrobe', title: 'Danai\u2019s wardrobe', sub: 'Restyle her hair & clothes' });
  }
  // in every room: pick Ash up (or put him down while carrying), and call him over when he is elsewhere
  if (state.carrying) {
    items.push({ action: 'put-down', icon: 'paw', title: 'Put Ash down', sub: 'Set him on the floor', accent: true });
  } else {
    const ashAway = state.catRoom !== currentRoom;
    if (!isNapping() && !ashAway) items.push({ action: 'pick-up', icon: 'heart', title: 'Pick up Ash', sub: 'Carry him to his bed' });
    items.push({ action: 'call-ash', icon: 'call', title: 'Call Ash', sub: isNapping() ? 'He is fast asleep' : ashAway ? `He's in the ${(ROOMS[state.catRoom] || ROOMS.living).name.toLowerCase()} — call him over` : 'Come here, kitty' });
  }
  $('#actionDock').innerHTML = items.map((it) => `<button class="dock-btn ${it.accent ? 'accent' : ''} ${it.alert ? 'needs-attention' : ''} ${it.active ? 'active' : ''}" type="button" data-action="${it.action}"><span class="dock-icon">${ICONS[it.icon] || ICONS.paw}</span><span class="dock-meta">${it.title}<small>${it.sub}</small></span></button>`).join('');
  lastDockSig = dockStateSig();
}

function renderCarePanel() {
  const tip = TIPS[(dayNow() + new Date().getDate()) % TIPS.length];
  const questsHtml = state.quests.ids.map((id) => {
    const q = QUEST_POOL.find((x) => x.id === id); if (!q) return '';
    const prog = Math.min(q.goal, state.quests.progress[id] || 0);
    const claimed = state.quests.claimed.includes(id);
    const done = prog >= q.goal && !claimed;
    return `<div class="quest ${done || claimed ? 'done' : ''}">
      <span class="quest-check">✓</span>
      <span class="quest-copy"><b>${q.title}</b><small>${q.desc} · ${prog}/${q.goal}</small></span>
      ${claimed ? '<span class="quest-reward">Collected</span>' : done ? `<button class="quest-reward" type="button" data-action="claim-quest" data-arg="${q.id}" style="border:0;cursor:pointer;font-family:inherit">Collect +${q.reward}</button>` : `<span class="quest-reward">+${q.reward} coins</span>`}
    </div>`;
  }).join('');
  $('#carePanel').innerHTML = `
    <section class="panel-card">
      <div class="cat-card-head">
        <span class="cat-avatar" aria-hidden="true">${catSvg(catLookOf())}</span>
        <div><h2>${escapeHtml(CAT_NAME)}</h2><p>${catLookLine()} · Bond Lv ${bondLevel()} ${bondTitle()}</p></div>
      </div>
      <div class="needs">
        ${NEEDS.map((nd) => `<div class="need-row" data-need="${nd.key}" data-state="good">
          <span class="need-icon" aria-hidden="true">${ICONS[nd.icon]}</span>
          <div class="need-body">
            <div class="need-label"><span>${nd.label}</span><small id="need-note-${nd.key}"></small></div>
            <div class="need-track" id="need-track-${nd.key}" role="progressbar" aria-label="${nd.label} out of 100" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
              <span class="need-fill" id="need-fill-${nd.key}"></span>
              <span class="need-ticks" aria-hidden="true"></span>
            </div>
          </div>
          <span class="need-value"><b id="need-val-${nd.key}">0</b><small>/100</small></span>
        </div>`).join('')}
      </div>
    </section>
    <section class="panel-card">
      <div class="panel-head"><h2>Today's little moments</h2><span class="panel-note">Day ${dayNow()}</span></div>
      <div class="quest-list">${questsHtml}</div>
    </section>
    <section class="panel-card">
      <div class="panel-head"><h2>Danai's note</h2></div>
      <p class="panel-tip"><b>${hourNow() < 12 ? 'Morning' : hourNow() < 18 ? 'Afternoon' : 'Evening'} tip:</b> ${tip}</p>
    </section>`;
  updateNeedsUI();
}

function updateNeedsUI() {
  for (const nd of NEEDS) {
    const raw = state.needs[nd.key];
    const val = Math.round(clamp(raw));
    const fill = document.getElementById(`need-fill-${nd.key}`);
    const valEl = document.getElementById(`need-val-${nd.key}`);
    const note = document.getElementById(`need-note-${nd.key}`);
    const track = document.getElementById(`need-track-${nd.key}`);
    const row = track ? track.closest('.need-row') : null;
    const level = raw < 25 ? 'empty' : raw < 35 ? 'low' : raw < 60 ? 'watch' : 'good';
    if (fill) {
      fill.style.width = `${val}%`;
      fill.dataset.level = level;
      fill.classList.toggle('low', raw < 35);
      fill.classList.toggle('watch', raw >= 35 && raw < 60);
    }
    if (track) track.setAttribute('aria-valuenow', String(val));
    if (row) row.dataset.state = level;
    if (valEl) valEl.textContent = val;
    if (note) note.textContent = raw < 25 ? nd.empty : raw < 50 ? nd.low : '';
  }
}

/* ---------------- rendering: HUD ---------------- */

let lastClockIcon = '';

function updateHUD() {
  const now = Date.now();
  const p = phaseInfo();
  const phase = p.key;

  // day/night lighting in the 3D room
  if (diorama && phase !== lastAppliedPhase) {
    lastAppliedPhase = phase;
    try { diorama.setPhase(phase); } catch (e) { /* ignore */ }
  }
  // bowl contents in the 3D kitchen
  if (diorama) {
    const sig = `${currentRoom}|${state.bowls.food > 0.06}|${state.bowls.water > 0.06}`;
    if (sig !== lastBowlSig) {
      lastBowlSig = sig;
      try { diorama.syncBowls(state); } catch (e) { /* ignore */ }
    }
    const lSig = `${currentRoom}|${Math.round((state.needs.litter ?? 86) / 5)}`;
    if (lSig !== lastLitterSig) {
      lastLitterSig = lSig;
      try { diorama.syncLitter(state); } catch (e) { /* ignore */ }
    }
  }

  const stage = $('#stage');
  if (stage.dataset.phase !== phase) { stage.dataset.phase = phase; $('#phasePill').textContent = p.name; }
  if (lastClockIcon !== p.key) { lastClockIcon = p.key; $('#clockGlyph').innerHTML = p.icon; }
  $('#clockText').textContent = fmtTime(state.totalMinutes);
  $('#dayText').textContent = `Day ${dayNow()} · ${p.name.toLowerCase()}`;
  $('#coinText').textContent = state.coins;
  const lvl = bondLevel();
  $('#bondText').textContent = `Bond ${lvl}`;
  $('#bondTitleText').textContent = bondTitle(lvl);
  $('#bondBarFill').style.width = `${Math.round(((state.bond % 80) / 80) * 100)}%`;
  $('#brandSub').textContent = `a little 3D home for ${CAT_NAME}`;

  const mood = getMood();
  stage.dataset.mood = mood.key;
  const moodPill = $('#moodPill');
  const moodText = $('#moodText');
  if (moodText.textContent !== mood.label) moodText.textContent = mood.label;
  moodPill.classList.toggle('low', !!mood.low);

  updateNeedsUI();
  // keep the litter dock button's cooldown countdown and the carry / nap buttons in sync
  const litSub = document.querySelector('#actionDock [data-action="litter"] small');
  if (litSub) { const txt = litterSubText(now); if (litSub.textContent !== txt) litSub.textContent = txt; }
  if (dockStateSig() !== lastDockSig && !tossMode && !(chase && chase.active)) renderDock();
  renderHotspotsIfNeeded();
}

let lastHotspotSig = '';
function renderHotspotsIfNeeded() {
  const n = state.needs;
  // bowl levels are bucketed to 5% steps so the hover meter stays live without rebuilding every frame
  const sig = [currentRoom, state.catRoom, state.carrying ? 1 : 0, !!diorama, isNapping(),
    n.hunger < 45, n.water < 45, n.joy < 42, n.energy < 42, n.coat < 35,
    Math.round(clamp(Number(state.bowls.food) || 0, 0, 1) * 20), Math.round(clamp(Number(state.bowls.water) || 0, 0, 1) * 20)].join('|');
  if (sig !== lastHotspotSig) { lastHotspotSig = sig; renderHotspots(); }
}

/* ---------------- rendering: shop ---------------- */

/* Furniture shop pictures: a matching drawn icon per item (items not listed keep their emoji). */
const FURNITURE_ICON = {
  perch: 'sun', 'cat-tree': 'feather', vinyl: 'music', 'treat-jar': 'fish', fountain: 'drop', feeder: 'bowl',
  'moon-lamp': 'moon', fairy: 'sparkle', 'cloud-bed': 'cloud', 'bath-sponge': 'sponge', 'hamam-towels': 'bubbles', 'bath-shelf': 'drop',
};

const SHOP_TABS = [
  { id: 'food', label: 'Pantry', icon: '🥣' },
  { id: 'toy', label: 'Toys', icon: '🪶' },
  { id: 'furniture', label: 'Furniture', icon: '🛋️' },
  { id: 'wear', label: "Ash's wardrobe", icon: '🎀' },
];
const WEAR_ITEMS = FURNITURE.filter((i) => i.catWear);

function renderShop() {
  if (!SHOP_TABS.some((t) => t.id === shopTab)) shopTab = 'food';
  const ownedWear = WEAR_ITEMS.filter((i) => state.furniture.includes(i.id)).length;
  const tabs = SHOP_TABS.map((t) => `<button class="tab-pill" type="button" role="tab" data-action="shop-tab" data-arg="${t.id}" aria-selected="${shopTab === t.id}"><span>${t.icon}</span>${t.label}${t.id === 'wear' ? `<span class="tab-count">${ownedWear}/${WEAR_ITEMS.length}</span>` : ''}</button>`).join('');
  $('#shopTabs').innerHTML = tabs;
  $('#shopWallet').innerHTML = `<span class="coin-glyph" aria-hidden="true"></span><b>${state.coins}</b> treat coins`;
  const list = shopTab === 'food' ? FOODS : shopTab === 'toy' ? TOYS : shopTab === 'wear' ? WEAR_ITEMS : FURNITURE.filter((i) => !i.catWear);
  $('#shopBody').innerHTML = `<div class="shop-grid">${list.map((item) => shopCard(item)).join('')}</div>`;
  const notes = {
    food: 'Owned foods stay in the pantry. Serving a meal fills the bowl in the 3D kitchen and tops up Ash\'s hunger.',
    toy: 'Toys are used automatically in the 3D chase — the best toy you own is always picked and modelled in the room.',
    furniture: 'Bought furniture appears in its 3D room straight away. Use "Put away" to swap the look; its bonus only counts while placed.',
    wear: 'Outfits for Ash! Buy one here and press "Put on Ash" straight away, or pick it later at Danai\'s wardrobe. He wears one outfit at a time and keeps it on in every room.',
  };
  $('#shopFootNote').innerHTML = `<b>${notes[shopTab]}</b> You have ${state.coins} treat coins.`;
}

function shopCard(item) {
  const owned = item.price === 0 || state.foods.includes(item.id) || state.toys.includes(item.id) || state.furniture.includes(item.id);
  const isFurniture = !!item.room;
  const isWear = !!item.catWear;
  const stowed = state.stowed.includes(item.id);
  const canAfford = state.coins >= item.price;
  const icon = isWear
    ? `<span>${ITEM_EMOJI[item.id] || '🎀'}</span>`
    : shopTab === 'furniture'
      ? (ICONS[FURNITURE_ICON[item.id]] || `<span>${ITEM_EMOJI[item.id] || '🪑'}</span>`)
      : (TOY_ART[item.id] || ITEM_ART[item.id] || `<span>${ITEM_EMOJI[item.id] || '🍽️'}</span>`);
  let foot = '';
  if (isWear && owned) {
    const on = state.catWear === item.id;
    foot = `<span class="owned-mark">${on ? `✓ On ${escapeHtml(CAT_NAME)} now` : '✓ In the wardrobe'}</span><button class="buy-btn alt${on ? ' is-on' : ''}" type="button" data-action="wear-cat" data-arg="${item.id}">${on ? 'Take off' : 'Put on Ash'}</button>`;
  }
  else if (item.price === 0) foot = `<span class="owned-mark">✓ In your pantry</span>`;
  else if (!owned) foot = `<span class="item-price"><span class="coin-glyph"></span>${item.price}</span><button class="buy-btn" type="button" data-action="buy-item" data-arg="${item.id}" ${canAfford ? '' : 'disabled'}>${canAfford ? 'Buy' : 'Need more coins'}</button>`;
  else if (isFurniture) foot = `<span class="owned-mark">${stowed ? 'Stored away' : '✓ Placed in room'}</span><button class="buy-btn alt" type="button" data-action="toggle-furniture" data-arg="${item.id}">${stowed ? 'Place' : 'Put away'}</button>`;
  else foot = `<span class="owned-mark">✓ Owned</span><button class="buy-btn alt" type="button" data-action="go-use" data-arg="${item.id}">${shopTab === 'food' ? 'Serve it' : 'Play with it'}</button>`;
  return `<article class="shop-item ${owned ? 'owned' : ''}">
    <div class="item-icon tone-${item.tone || shopTab}">${icon}</div>
    <div class="item-main">
      <div class="item-title-row"><span class="item-name">${item.name}</span>${item.room ? `<span class="item-room-tag">${ROOMS[item.room].short}</span>` : ''}</div>
      <p class="item-desc">${item.note}</p>
      <div class="item-effect">${(item.effect || []).map((e) => `<span class="effect-chip">${e}</span>`).join('')}</div>
      <div class="item-foot">${foot}</div>
    </div>
  </article>`;
}

function renderShopIfOpen() { if (!$('#shopOverlay').hidden) renderShop(); }

function buyItem(id) {
  const item = ITEM_BY_ID[id]; if (!item) return;
  if (state.coins < item.price) { showToast('Not enough treat coins yet. Try a daily moment or a game of toy chase.', 'coin'); return; }
  state.coins -= item.price;
  if (item.room || item.catWear) state.furniture.push(id);
  else if (FOODS.some((f) => f.id === id)) state.foods.push(id);
  else if (TOYS.some((t) => t.id === id)) state.toys.push(id);
  state.counters.buys++;
  addBond(5);
  bumpQuest('buys', 1);
  syncMemories(); saveState();
  sound('coin');
  const where = item.room ? `Placed in the ${ROOMS[item.room].name.toLowerCase()}.` : item.catWear ? `In Ash's wardrobe — press "Put on Ash" or dress him at Danai's wardrobe.` : FOODS.some((f) => f.id === id) ? 'Added to your pantry.' : 'Added to the toy basket.';
  showToast(`${item.name} — ${where}`, 'sparkle');
  if (item.room) renderStage();
  renderShop(); updateHUD();
}

function toggleFurniture(id) {
  const idx = state.stowed.indexOf(id);
  if (idx >= 0) state.stowed.splice(idx, 1); else state.stowed.push(id);
  saveState(); sound('pop');
  showToast(idx >= 0 ? `${ITEM_BY_ID[id].name} is back in the room.` : `${ITEM_BY_ID[id].name} tucked away.`, 'sparkle');
  renderShop(); renderStage();
}

/* ---------------- rendering: album (3D snapshots + memories only) ---------------- */

function renderAlbum() {
  if (albumTab !== 'snaps' && albumTab !== 'memories') albumTab = 'snaps';
  const tabs = [['snaps', 'Room snapshots'], ['memories', 'Memories']].map(([id, label]) => `<button class="tab-pill" type="button" role="tab" data-action="album-tab" data-arg="${id}" aria-selected="${albumTab === id}">${label}${id === 'snaps' ? `<span class="tab-count">${state.photos.length}</span>` : ''}</button>`).join('');
  $('#albumTabs').innerHTML = tabs;
  const body = $('#albumBody');
  if (albumTab === 'memories') {
    const has = (id) => state.memories.some((m) => m.id === id);
    body.innerHTML = `<div class="memories">${MEMORIES.map((m) => `<div class="memory ${has(m.id) ? '' : 'locked'}"><span class="memory-badge">${has(m.id) ? m.icon : '🔒'}</span><span class="memory-copy"><b>${m.title}</b><small>${has(m.id) ? m.desc : 'Not unlocked yet — keep caring for Ash.'}</small></span><span class="memory-mark">${has(m.id) ? 'Unlocked' : 'Locked'}</span></div>`).join('')}</div>`;
  } else if (!state.photos.length) {
    body.innerHTML = `<div class="empty-state"><span class="empty-icon">📷</span><b>No snapshots yet</b><p>Press the little camera button in the corner of any 3D room. A snapshot of Ash and the room will be saved here, with +${1 + fxTotals().photoBonus} coins as a thank-you.</p></div>`;
  } else {
    const hereName = ROOMS[currentRoom].name.toLowerCase();
    body.innerHTML = `<p class="snap-hint">Tap a snapshot to view it, or hang it on the wall of the room you are in right now — hung snapshots show up in a frame in that 3D room (up to ${MAX_HUNG_PER_ROOM} per room).</p><div class="snap-grid">${state.photos.map((ph) => {
      const hungRoom = ph.hung && ROOMS[ph.hung] ? ROOMS[ph.hung] : null;
      const atCurrent = ph.hung === currentRoom;
      return `<div class="snap-card${atCurrent ? ' is-hung' : ''}"><button class="snap-view" type="button" data-action="view-photo" data-arg="${ph.id}" aria-label="View snapshot: ${escapeHtml(ph.title)}"><div class="snap-frame"><img class="snap-img" src="${escapeHtml(ph.img)}" alt="${escapeHtml(ph.title)}" loading="lazy" /></div><div class="snap-meta"><b>${escapeHtml(ph.title)}</b><small>${escapeHtml(ph.caption)}</small><span class="snap-date">Day ${ph.day} · ${fmtTime(ph.minutes)} · ${ROOMS[ph.room] ? ROOMS[ph.room].name : 'Home'}</span></div></button><div class="snap-foot"><span class="snap-where">${hungRoom ? `On the ${hungRoom.name.toLowerCase()} wall` : 'In the album only'}</span><button class="snap-hang${atCurrent ? ' is-on' : ''}" type="button" data-action="hang-photo" data-arg="${ph.id}">${atCurrent ? 'Take down' : `Hang in the ${hereName}`}</button></div></div>`;
    }).join('')}</div>`;
  }
}

/* Hanging a snapshot in the room Danai is standing in. Only a few frames fit on each wall, so the oldest comes down. */
const MAX_HUNG_PER_ROOM = 4;
function hangPhoto(id) {
  const ph = state.photos.find((p) => p.id === id); if (!ph) return;
  const roomName = ROOMS[currentRoom].name.toLowerCase();
  if (ph.hung === currentRoom) {
    ph.hung = null; ph.hungAt = 0;
    showToast(`Took the snapshot down from the ${roomName} wall.`, 'camera');
  } else {
    const already = state.photos
      .filter((p) => p.hung === currentRoom && p.id !== ph.id)
      .sort((a, b) => (a.hungAt || 0) - (b.hungAt || 0));
    if (already.length >= MAX_HUNG_PER_ROOM) {
      const oldest = already[0];
      oldest.hung = null; oldest.hungAt = 0;
      showToast(`The ${roomName} wall was full, so an older snapshot came down.`, 'camera');
    }
    ph.hung = currentRoom; ph.hungAt = Date.now();
    showToast(`Hung on the ${roomName} wall — it's in a frame in the 3D room now.`, 'camera');
  }
  saveState();
  renderAlbumIfOpen();
  renderStage();
  sound('pop');
}

function takePhoto() {
  const now = Date.now();
  if (chase && chase.active) return;
  if (!diorama) { showToast('Snapshots need the 3D view, which is unavailable in this browser.', 'camera'); return; }
  if (state.cooldown.photo && now < state.cooldown.photo) { showToast('Hold still — the last snapshot is still developing.', 'camera'); return; }
  let img = '';
  try { img = diorama.capture(0.72, 720); } catch (e) { img = ''; }
  if (!img || !img.startsWith('data:image/')) { showToast('The camera missed that shot. Try again in a moment.', 'camera'); return; }
  state.cooldown.photo = now + 4000;
  const mood = getMood();
  const room = ROOMS[currentRoom];
  const roomLower = room.name.toLowerCase();
  const captions = {
    sleeping: `${CAT_NAME} is fast asleep. Danai tiptoed past with the camera.`,
    happy: `That slow, satisfied blink. ${CAT_NAME} is very at home in the ${roomLower}.`,
    eating: `Caught mid-munch in the ${roomLower}. Five stars.`,
    playful: `A little blur of tabby mischief in the ${roomLower}.`,
    idle: `${CAT_NAME} surveys the ${roomLower} like a tiny landlord.`,
  };
  const title = rand([`${CAT_NAME} in the ${roomLower}`, 'A quiet 3D moment', `${CAT_NAME} at home`, 'Danai\'s favourite view']);
  const photo = {
    id: `p${now}`, createdAt: now, room: currentRoom, day: dayNow(), minutes: Math.floor(state.totalMinutes),
    title, caption: captions[mood.key] || captions.idle, img,
  };
  state.photos.unshift(photo);
  state.photos = state.photos.slice(0, MAX_PHOTOS);
  const bonus = 1 + fxTotals().photoBonus;
  state.coins += bonus;
  state.counters.photos++;
  addBond(4);
  bumpQuest('photos', 1);
  if (mood.key === 'idle' || mood.key === 'happy') { state.actionMood = { key: 'happy', label: 'Camera ready', until: now + 2200 }; }
  syncMemories();
  // If the browser's save space is tight, quietly drop the oldest snapshots until the new one fits.
  let saved = saveState();
  while (!saved && state.photos.length > 1) { state.photos.pop(); saved = saveState(); }
  sound('pop');
  spawnFx('star', 3, { x: 88, y: 12 });
  showToast(saved ? `Snapshot saved to the album. +${bonus} coins` : `Snapshot taken, but this browser is out of save space. +${bonus} coins`, 'camera');
  showBubble(`<b>Click!</b> ${rand(LINES.photo)}`);
  updateHUD(); renderAlbumIfOpen();
}

function renderAlbumIfOpen() { if (!$('#albumOverlay').hidden) renderAlbum(); }

function viewPhoto(id) {
  const ph = state.photos.find((p) => p.id === id); if (!ph) return;
  const viewer = $('#photoViewer');
  viewer.innerHTML = `<div class="pv-frame"><img class="snap-img" src="${escapeHtml(ph.img)}" alt="${escapeHtml(ph.title)}" /></div>
    <div class="pv-copy"><div><h3>${escapeHtml(ph.title)}</h3><p>${escapeHtml(ph.caption)}</p></div><small>Day ${ph.day} · ${fmtTime(ph.minutes)} · ${ROOMS[ph.room] ? ROOMS[ph.room].name : 'Home'}</small></div>`;
  openOverlay('photoOverlay');
}

/* ---------------- rendering: help ---------------- */

function renderHelp() {
  $('#helpBody').innerHTML = `
    <div class="help-card"><h3><span>🐾</span>The daily routine</h3><p>Visit the <b>kitchen</b> to serve food, refill water and hand out a treat. The <b>living room</b> is for toy chase, treat toss, cuddles and brushing. The <b>bathroom</b> is where Ash gets a warm bubble bath in the painted tub and where his <b>cat toilet</b> (litter tray) lives — scoop it when the sand gets dirty or it starts to smell. Each scooping round gives 8 scoops and every clump you find adds 3 more; find them all for a perfectly clean tray and a tip, or run out and it is only part-clean. Either way the tray then rests for a minute before you can scoop again. The <b>bedroom</b> is for naps, bedtime stories, Danai's wardrobe and another good brush — to put Ash to bed, <b>pick him up</b>, carry him to his bed and tap the bed to tuck him in.</p><p>Needs drift down slowly while you play and a little while you are away. Nothing bad ever happens — Ash just gets a bit grumpy and lets you know.</p></div>
    <div class="help-card"><h3><span>🪶</span>The 3D room</h3><p>Each room is a little 3D dollhouse. <b>Drag</b> anywhere on the room to turn it and look from every side, tilt while dragging, and use the mouse wheel (or the ⟲ ⟳ + − ⌂ buttons in the corner) to zoom and reset. Click (or tap) <b>Ash</b> to pet him, click <b>Danai</b> to chat, and click furniture to use it — the sofa, window, bed, wardrobe, record player, bath and litter tray all react. Small glass buttons appear over furniture when you hover above it (on a touch screen they stay visible) — the food and water bowls show how much is left.</p><p>Rooms are joined by the blue door, and Danai walks through it alone: <b>Ash stays in whichever room you left him in</b> and never wanders off by himself. Tap <b>Call Ash</b> and he slips in through the cat flap to join you — or go back and pick him up. A carried Ash rides in Danai's arms from room to room, and you can only tuck him into bed while you are carrying him.</p></div>
    <div class="help-card"><h3><span>🎵</span>Music, sound &amp; settings</h3><p>The gear button at the top right opens <b>Sound &amp; volume</b>: switch all sound on or off and set separate levels for master, effects, music and the sea ambience. Buy the <b>retro record player</b> for the living room, click it (or use the Record player button in the dock) to drop the needle, and pick between three records — a 7/8 island bounce, a sleepy lullaby and a taverna tune. Everything is synthesised live in the browser.</p></div>
    <div class="help-card"><h3><span>👗</span>Danai's look</h3><p>Style Danai from the welcome card before moving in, or any time at her <b>wardrobe</b> in the bedroom (or the wardrobe button in the bedroom dock). Choose her skin tone, hairstyle, hair colour, cardigan, trousers and accessory — she changes live in the 3D room and on the welcome illustration.</p></div>
    <div class="help-card"><h3><span>🎯</span>Toy chase</h3><p>Press the chase button in the living room. A glowing toy (feather wand, yarn ball, toy mouse or laser dot) flutters around the 3D room for 12 seconds — tap it every time it appears. Keyboard: Space or Enter. Better toys from the market make every catch count for more.</p></div>
    <div class="help-card"><h3><span>🍪</span>Treat toss &amp; bedtime stories</h3><p><b>Treat toss</b> (living room and kitchen): press the button, then click or tap a spot on the floor. The treat arcs through the room and Ash trots off to catch it. <b>Bedtime story</b> (bedroom): Danai reads to Ash and the story unfolds in the speech bubble — Ash has to be in the bedroom with you first (call him or carry him in). Both earn joy, bond and a coin.</p></div>
    <div class="help-card"><h3><span>🪙</span>Treat coins &amp; the market</h3><p>Earn coins by caring for Ash, playing, taking snapshots, collecting finished daily moments and levelling up your bond. Spend them on pantry food, toys and furniture in the Market.</p></div>
    <div class="help-card"><h3><span>🛋️</span>Furniture bonuses</h3><p>Furniture is placed in its 3D room automatically when bought. Each piece adds a small perk — slower need decay, richer naps, more joy from play, herbs on the kitchen sill or extra coins from meals. Put pieces away if you prefer a simpler room.</p></div>
    <div class="help-card"><h3><span>📸</span>Snapshots</h3><p>The camera button in the corner of the room saves a snapshot of the 3D scene to the album, along with any furniture you have placed. The album also keeps a list of memories you have unlocked.</p></div>
    <div class="help-card"><h3><span>💾</span>Your home &amp; sharing</h3><p>Your progress is saved in this browser under the name <b>${escapeHtml(CAT_NAME)}</b>, so you can close the tab and come back. Share this page's link with a friend and they get their own little home to look after.</p><div class="settings-row"><button class="btn btn-paper" type="button" data-action="share">Copy share link</button><button class="btn btn-paper" type="button" data-action="toggle-sound">${state.settings.sound ? 'Sound: on' : 'Sound: off'}</button></div></div>
    <div class="help-card danger"><h3><span>🧹</span>Start over</h3><p>This erases Ash's home, the snapshots, furniture and coins saved in this browser and begins a brand-new home.</p><button class="btn btn-ghost" type="button" data-action="reset-game" id="resetBtn">Reset this home</button></div>`;
}

/* ---------------- rendering: picker ---------------- */

function openPicker({ title, eyebrow, note, options }) {
  const existing = document.getElementById('pickerOverlay');
  if (existing) { existing.remove(); overlayStack = overlayStack.filter((o) => o !== existing); }
  const el = document.createElement('div');
  el.className = 'overlay'; el.id = 'pickerOverlay'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', title);
  el.innerHTML = `<div class="sheet sheet-picker">
    <div class="sheet-head"><div><p class="eyebrow">${eyebrow}</p><h2>${title}</h2></div><button class="close-btn" type="button" data-action="close-overlay" aria-label="Close"></button></div>
    <div class="sheet-body"><div class="picker-list">${options.map((o) => `<button class="picker-row" type="button" data-picker="${o.id}"><span class="item-icon tone-${o.tone || 'food'}">${o.icon}</span><span><b>${o.name}</b><small>${o.sub}</small></span><span class="picker-go">${o.go}</span></button>`).join('')}</div>${note ? `<p class="picker-note">${note}</p>` : ''}</div>
  </div>`;
  document.body.appendChild(el);
  openOverlay(el);
  el.addEventListener('click', (e) => {
    if (e.target === el) { closeOverlay(el); return; }
    const row = e.target.closest('[data-picker]');
    if (row && pickerCallback) { const cb = pickerCallback; pickerCallback = null; closeOverlay(el); cb(row.dataset.picker); }
  });
  el.querySelector('.close-btn').addEventListener('click', () => closeOverlay(el));
}

/* ---------------- settings, music packs & Danai's look ---------------- */

let musicOn = false;
let toastSeq = 0;

function hasVinyl() { return state.furniture.includes('vinyl') && !state.stowed.includes('vinyl'); }

function shadeHex(hex, amt) {
  const h = String(hex || '#888888').replace('#', '');
  const n = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const num = parseInt(n, 16) || 0;
  const ch = [(num >> 16) & 255, (num >> 8) & 255, num & 255].map((c) => Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt));
  return `#${ch.map((c) => clamp(c, 0, 255).toString(16).padStart(2, '0')).join('')}`;
}

function normaliseLook(look) {
  const out = {};
  for (const grp of Object.keys(DANAI_LOOKS)) {
    const id = look && look[grp];
    out[grp] = DANAI_LOOKS[grp].some((o) => o.id === id) ? id : DANAI_DEFAULT_LOOK[grp];
  }
  return out;
}

/* Paints a copy of the welcome-card illustration (and the wardrobe preview) to match Danai's look. */
function paintDanaiSvg(svg) {
  if (!svg) return;
  const look = normaliseLook(state.danai);
  const skin = danaiLookValue('skin', look.skin).hex;
  const hair = danaiLookValue('hairColor', look.hairColor).hex;
  const top = danaiLookValue('top', look.top).hex;
  const bottom = danaiLookValue('bottom', look.bottom);
  const acc = danaiLookValue('accessory', look.accessory);
  const s = svg.style;
  s.setProperty('--d-skin', skin);
  s.setProperty('--d-hair', hair);
  s.setProperty('--d-top', top);
  s.setProperty('--d-top-deep', shadeHex(top, -0.24));
  s.setProperty('--d-bottom', bottom.hex);
  s.setProperty('--d-bottom-b', shadeHex(bottom.hex, 0.13));
  s.setProperty('--d-stripe', bottom.stripe || '#8fb9d9');
  s.setProperty('--d-acc', acc.hex || '#2f7dbb');
  svg.dataset.hair = look.hair;
  svg.dataset.acc = ['glasses', 'flower', 'headscarf', 'sunhat', 'hoops', 'none'].includes(look.accessory) ? look.accessory : 'band';
  svg.dataset.top = look.top;
}
function applyDanaiLookToWelcome() { document.querySelectorAll('svg.ws-danai').forEach(paintDanaiSvg); }

function applyLookEverywhere(persist = true) {
  state.danai = normaliseLook(state.danai);
  if (diorama) { try { diorama.setDanaiLook(state.danai); } catch (e) { /* ignore */ } }
  applyDanaiLookToWelcome();
  if (persist) saveState();
  refreshDanaiCustomiser();
}

function setDanaiLookPart(group, id) {
  if (!DANAI_LOOKS[group] || !DANAI_LOOKS[group].some((o) => o.id === id)) return;
  state.danai = normaliseLook({ ...state.danai, [group]: id });
  applyLookEverywhere(true);
  sound('click');
}

/* Put an outfit on Ash (or take it off). Outfits are bought in the market, then chosen here or at the wardrobe. */
function equipCatWear(id) {
  if (id !== 'none' && !(ITEM_BY_ID[id] && ITEM_BY_ID[id].catWear)) return;
  if (id === 'none' && state.catWear === 'none') { showToast(`${CAT_NAME} is already in his everyday tabby coat.`, 'paw'); return; }
  if (id !== 'none' && !state.furniture.includes(id)) {
    showToast(`${ITEM_BY_ID[id].name} isn't in Ash's wardrobe yet — pick it up from the Market's "Ash's wardrobe" tab.`, 'coin');
    return;
  }
  state.catWear = state.catWear === id ? 'none' : id;
  if (diorama) { try { diorama.setCatWear(state.catWear); } catch (e) { /* ignore */ } }
  saveState();
  sound('pop');
  const it = ITEM_BY_ID[state.catWear];
  showToast(state.catWear === 'none' ? `${CAT_NAME} shakes off his outfit and is back in his own coat.` : `${CAT_NAME} is wearing the ${it ? it.name.toLowerCase() : 'outfit'}!`, 'sparkle');
  refreshDanaiCustomiser();
  renderShopIfOpen();
}

/* Outfit chips for the wardrobe: owned ones can be put on / taken off; the rest show their market price. */
function wearChipsHtml() {
  return CAT_WEAR.map((w) => {
    const item = ITEM_BY_ID[w.id];
    const owned = w.id === 'none' || state.furniture.includes(w.id);
    const on = (state.catWear || 'none') === w.id;
    const emoji = w.id === 'none' ? '🐾' : (ITEM_EMOJI[w.id] || '🎀');
    const label = w.id === 'none' ? w.name : `${w.name}${owned ? '' : ` · ${item ? item.price : '?'} coins`}`;
    return `<button class="look-chip wear-chip${owned ? '' : ' is-locked'}${on ? ' is-on' : ''}" type="button" data-action="wear-cat" data-arg="${w.id}" data-wear-id="${w.id}" aria-pressed="${on ? 'true' : 'false'}"><span class="wear-emoji" aria-hidden="true">${emoji}</span><span>${escapeHtml(label)}</span></button>`;
  }).join('');
}

const LOOK_GROUPS = [
  { key: 'skin', label: 'Skin tone' },
  { key: 'hair', label: 'Hairstyle' },
  { key: 'hairColor', label: 'Hair colour' },
  { key: 'top', label: 'Cardigan' },
  { key: 'bottom', label: 'Trousers' },
  { key: 'accessory', label: 'Accessory' },
];

/* ---------- Ash's own look: coat, eyes and nose (chosen at the wardrobe, saved in state.catLook) ---------- */
const CAT_LOOK_GROUPS = [
  { key: 'fur', label: 'Coat' },
  { key: 'eyes', label: 'Eyes' },
  { key: 'nose', label: 'Nose' },
];

function catLookOf() {
  const l = state.catLook || {};
  return { fur: catLookValue('fur', l.fur), eyes: catLookValue('eyes', l.eyes), nose: catLookValue('nose', l.nose) };
}

/* One-line description of Ash's look for his card, e.g. "Snow lynx · sea blue eyes · rose pink nose". */
function catLookLine() {
  const look = catLookOf();
  const name = (grp) => (CAT_LOOKS[grp].find((o) => o.id === look[grp]) || {}).name || '';
  return `${escapeHtml(name('fur'))} · ${escapeHtml(name('eyes').toLowerCase())} eyes · ${escapeHtml(name('nose').toLowerCase())} nose`;
}

function catLookChipsHtml() {
  const look = catLookOf();
  return CAT_LOOK_GROUPS.map((g) => {
    const opts = CAT_LOOKS[g.key] || [];
    return `<div class="look-group" role="group" aria-label="Ash's ${g.label.toLowerCase()}">
      <span class="look-title">${g.label}</span>
      <div class="look-chips">${opts.map((o) => {
        const on = look[g.key] === o.id;
        const pair = !!o.swatch2;
        const style = ` style="--sw:${o.swatch}${o.swatch2 ? `;--sw2:${o.swatch2}` : ''}"`;
        return `<button class="look-chip has-sw${pair ? ' has-pair' : ''}${on ? ' is-on' : ''}" type="button" data-action="cat-look" data-arg="${g.key}:${o.id}" data-catlook-group="${g.key}" data-catlook-id="${o.id}" aria-pressed="${on ? 'true' : 'false'}"${style}><span class="look-sw" aria-hidden="true"></span><span>${escapeHtml(o.name)}</span></button>`;
      }).join('')}</div>
    </div>`;
  }).join('');
}

/* Recolour Ash (fur / eyes / nose) from the wardrobe: updates the 3D cat, the preview, his card and the save. */
function setCatLookPart(group, id) {
  if (!CAT_LOOKS[group] || !CAT_LOOKS[group].some((o) => o.id === id)) return;
  const cur = catLookOf();
  if (cur[group] === id) return;
  state.catLook = { ...cur, [group]: id };
  if (diorama) { try { diorama.setCatLook(state.catLook); } catch (e) { /* ignore */ } }
  saveState();
  sound('pop');
  refreshDanaiCustomiser();
  renderCarePanel();
}

function lookChipsHtml() {
  return LOOK_GROUPS.map((g) => {
    const opts = DANAI_LOOKS[g.key] || [];
    return `<div class="look-group" role="group" aria-label="${g.label}">
      <span class="look-title">${g.label}</span>
      <div class="look-chips">${opts.map((o) => {
        const on = state.danai[g.key] === o.id;
        const pair = g.key === 'bottom' || (g.key === 'accessory' && String(o.id).indexOf('scarf') === 0);
        const style = o.hex ? ` style="--sw:${o.hex}${o.stripe ? `;--sw2:${o.stripe}` : ''}"` : '';
        return `<button class="look-chip${o.hex ? ' has-sw' : ''}${pair ? ' has-pair' : ''}${on ? ' is-on' : ''}" type="button" data-action="look-set" data-arg="${g.key}:${o.id}" data-look-group="${g.key}" data-look-id="${o.id}" aria-pressed="${on ? 'true' : 'false'}"${style}><span class="look-sw" aria-hidden="true"></span><span>${escapeHtml(o.name)}</span></button>`;
      }).join('')}</div>
    </div>`;
  }).join('');
}

function refreshDanaiCustomiser() {
  const el = document.getElementById('danaiOverlay');
  if (!el) return;
  el.querySelectorAll('[data-look-group]').forEach((btn) => {
    const on = state.danai[btn.dataset.lookGroup] === btn.dataset.lookId;
    btn.classList.toggle('is-on', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  el.querySelectorAll('[data-wear-id]').forEach((btn) => {
    const w = btn.dataset.wearId;
    const on = (state.catWear || 'none') === w;
    const owned = w === 'none' || state.furniture.includes(w);
    btn.classList.toggle('is-on', on);
    btn.classList.toggle('is-locked', !owned);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    const item = ITEM_BY_ID[w];
    btn.lastElementChild.textContent = w === 'none' ? CAT_WEAR[0].name : `${item ? item.name : w}${owned ? '' : ` · ${item ? item.price : '?'} coins`}`;
  });
  // Ash's own look chips + his little live preview
  const catLook = catLookOf();
  el.querySelectorAll('[data-catlook-group]').forEach((btn) => {
    const on = catLook[btn.dataset.catlookGroup] === btn.dataset.catlookId;
    btn.classList.toggle('is-on', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  const ap = el.querySelector('#ashLookPreview');
  if (ap) ap.innerHTML = catSvg(catLook);
  const big = el.querySelector('#ashBigPreview');
  if (big) big.innerHTML = catSvg(catLook);
  const outfitLine = el.querySelector('#ashOutfitLine');
  if (outfitLine) {
    const wid = state.catWear || 'none';
    const item = ITEM_BY_ID[wid];
    const owned = wid === 'none' || state.furniture.includes(wid);
    outfitLine.textContent = wid === 'none' ? 'Wearing nothing — just his own sleek coat' : `Wearing: ${item ? item.name : wid}${owned ? '' : ' (preview — not bought yet)'}`;
  }
  paintDanaiSvg(el.querySelector('.danai-preview'));
  syncWardrobeTabs(el);
}

/* Clones the welcome-card illustration, gives its defs fresh ids and crops it to Danai for the wardrobe preview. */
function danaiPreviewHtml() {
  const src = document.querySelector('#welcomeOverlay svg.ws-danai');
  if (!src) return '';
  const clone = src.cloneNode(true);
  clone.querySelectorAll('[id]').forEach((n) => { n.id = `pv-${n.id}`; });
  clone.querySelectorAll('*').forEach((n) => {
    for (const a of ['fill', 'stroke', 'filter', 'clip-path', 'style']) {
      const v = n.getAttribute(a);
      if (v && v.indexOf('url(#') !== -1) n.setAttribute(a, v.replace(/url\(#([^)]+)\)/g, 'url(#pv-$1)'));
    }
    const href = n.getAttribute('href');
    if (href && href.indexOf('#') === 0) n.setAttribute('href', `#pv-${href.slice(1)}`);
  });
  clone.removeAttribute('id');
  clone.setAttribute('viewBox', '55 95 320 425');                 // Danai head-to-toe, with Ash peeking in
  clone.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  clone.removeAttribute('role'); clone.setAttribute('aria-hidden', 'true');
  // drop the welcome-scene class: it pins the drawing absolutely to the whole screen, which covered the options
  // drop the welcome-scene class (it pins the drawing to the whole screen and covered the options);
  // keep `ws-danai` so the recolour + hair/accessory rules apply to the preview too
  clone.classList.remove('welcome-scene', 'ws-danai-art');
  clone.classList.add('danai-preview');
  return clone.outerHTML;
}

/* The wardrobe is split into two tabs so the two looks never get mixed up:
   "Danai's look" (her hair, clothes and accessories) and "Ash's look" (Ash's coat, eyes, nose, outfits). */
let wardrobeTab = 'danai';

function syncWardrobeTabs(el) {
  if (!el) return;
  el.querySelectorAll('[data-action="wardrobe-tab"]').forEach((b) => {
    const on = b.dataset.arg === wardrobeTab;
    b.classList.toggle('is-on', on);
    b.setAttribute('aria-selected', on ? 'true' : 'false');
    b.tabIndex = on ? 0 : -1;
  });
  el.querySelectorAll('.wardrobe-pane').forEach((p) => { p.hidden = p.dataset.pane !== wardrobeTab; });
  const title = el.querySelector('#wardrobeTitle');
  if (title) title.textContent = wardrobeTab === 'ash' ? `Ash’s look` : `Danai’s look`;
}

function openDanaiCustomiser(tab) {
  if (tab === 'danai' || tab === 'ash') wardrobeTab = tab;
  const existing = document.getElementById('danaiOverlay');
  if (existing) { existing.remove(); overlayStack = overlayStack.filter((o) => o !== existing); }
  const el = document.createElement('div');
  el.className = 'overlay'; el.id = 'danaiOverlay'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Wardrobe: Danai’s look and Ash’s look');
  el.innerHTML = `<div class="sheet sheet-danai">
    <div class="sheet-head"><div><p class="eyebrow">Wardrobe</p><h2 id="wardrobeTitle">Danai’s look</h2></div><button class="close-btn" type="button" data-action="close-overlay" aria-label="Close"></button></div>
    <div class="sheet-body danai-body">
      <div class="wardrobe-tabs" role="tablist" aria-label="Whose look do you want to change?">
        <button class="wardrobe-tab" type="button" role="tab" id="wardrobeTabDanai" data-action="wardrobe-tab" data-arg="danai" aria-controls="wardrobePaneDanai" aria-selected="true"><b><span class="wardrobe-tab-ico" aria-hidden="true">${ICONS.wardrobe}</span>Danai’s look</b><small>Her hair, clothes &amp; accessories</small></button>
        <button class="wardrobe-tab" type="button" role="tab" id="wardrobeTabAsh" data-action="wardrobe-tab" data-arg="ash" aria-controls="wardrobePaneAsh" aria-selected="false"><b><span class="wardrobe-tab-ico" aria-hidden="true">${ICONS.heart}</span>Ash’s look</b><small>His coat, eyes, nose &amp; outfits</small></button>
      </div>
      <div class="wardrobe-pane" id="wardrobePaneDanai" data-pane="danai" role="tabpanel" aria-labelledby="wardrobeTabDanai">
        <div class="danai-stage">
          <div class="danai-frame">${danaiPreviewHtml()}</div>
          <div class="danai-stage-copy"><p class="danai-hint">Danai restyles live in the 3D room too — and this is the same Danai who greets you on the welcome card.</p></div>
        </div>
        <div class="danai-options">
          <div class="look-group look-wear look-wear-top look-danai-only">
            <div class="look-head"><span class="look-title">Danai’s look</span></div>
            <p class="danai-hint">Pick her skin tone, hair style and colour, top, bottom and accessory. Every change shows on her in the room straight away.</p>
          </div>
          ${lookChipsHtml()}
        </div>
      </div>
      <div class="wardrobe-pane" id="wardrobePaneAsh" data-pane="ash" role="tabpanel" aria-labelledby="wardrobeTabAsh" hidden>
        <div class="danai-stage">
          <div class="danai-frame ash-frame"><div class="ash-big-preview" id="ashBigPreview" aria-hidden="true">${catSvg(catLookOf())}</div></div>
          <div class="danai-stage-copy">
            <p class="ash-outfit-line" id="ashOutfitLine"></p>
            <p class="danai-hint">Ash restyles live in the 3D room too — every coat, eye and nose change shows on him straight away.</p>
          </div>
        </div>
        <div class="danai-options">
          <div class="look-group look-wear look-wear-top look-catlook" role="group" aria-label="Ash's look">
            <div class="look-head"><span class="look-title">Ash's coat, eyes &amp; nose</span><span class="ash-look-preview" id="ashLookPreview" aria-hidden="true">${catSvg(catLookOf())}</span></div>
            <div class="cat-look-groups">${catLookChipsHtml()}</div>
            <p class="danai-hint">Pick Ash's coat, eyes and nose — he changes in the room straight away. His cinnamon tabby coat, olive eyes and terracotta nose are his own everyday look.</p>
          </div>
          <div class="look-group look-wear" role="group" aria-label="Ash's outfits">
            <div class="look-head"><span class="look-title">Dress Ash</span><button class="look-more" type="button" data-action="open-shop" data-arg="wear">Get more outfits →</button></div>
            <div class="look-chips">${wearChipsHtml()}</div>
            <p class="danai-hint">Tap an outfit to put it on Ash (tap it again to take it off). Outfits showing a price can be bought from the Market's <b>Ash's wardrobe</b> tab.</p>
          </div>
        </div>
      </div>
    </div>
    <div class="danai-foot"><button class="btn btn-ghost" type="button" data-action="open-shop" data-arg="wear">Ash's wardrobe in the Market</button><button class="btn btn-primary" type="button" data-action="close-overlay">Done</button></div>
  </div>`;
  document.body.appendChild(el);
  refreshDanaiCustomiser();
  openOverlay(el);
}

function openSettings() {
  const existing = document.getElementById('settingsOverlay');
  if (existing) { existing.remove(); overlayStack = overlayStack.filter((o) => o !== existing); }
  const v = state.settings.volume || {};
  const slider = (key, label, note) => `<label class="vol-row"><span class="vol-name">${label}<small>${note}</small></span><input type="range" min="0" max="1" step="0.05" value="${v[key] ?? 0.8}" data-setting="${key}" aria-label="${label} volume"><output data-vol-out="${key}">${Math.round((v[key] ?? 0.8) * 100)}%</output></label>`;
  const el = document.createElement('div');
  el.className = 'overlay'; el.id = 'settingsOverlay'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Sound and volume settings');
  el.innerHTML = `<div class="sheet sheet-settings">
    <div class="sheet-head"><div><p class="eyebrow">Settings</p><h2>Sound &amp; volume</h2></div><button class="close-btn" type="button" data-action="close-overlay" aria-label="Close"></button></div>
    <div class="sheet-body">
      <div class="settings-toggle-row"><span><b>All sound</b><small>Purrs, paw steps, doors and music</small></span><button class="toggle-pill${state.settings.sound ? ' is-on' : ''}" type="button" data-action="toggle-sound" id="settingsSoundToggle" aria-pressed="${state.settings.sound ? 'true' : 'false'}">${state.settings.sound ? 'On' : 'Off'}</button></div>
      <div class="vol-list">${slider('master', 'Master', 'Everything together')}${slider('sfx', 'Effects', 'Meows, crunches, bubbles, doors')}${slider('music', 'Music', 'The record player')}${slider('ambient', 'Ambience', 'Sea breeze in the background')}</div>
      <p class="picker-note">Every sound is synthesised live in your browser — nothing is downloaded. Start the record player in the living room, then choose a record from it or from the dock button.</p>
    </div>
  </div>`;
  document.body.appendChild(el);
  openOverlay(el);
}

function refreshSettingsUI() {
  const el = document.getElementById('settingsOverlay');
  if (!el) return;
  const tg = el.querySelector('#settingsSoundToggle');
  if (tg) { tg.classList.toggle('is-on', state.settings.sound); tg.setAttribute('aria-pressed', state.settings.sound ? 'true' : 'false'); tg.textContent = state.settings.sound ? 'On' : 'Off'; }
  const v = state.settings.volume || {};
  el.querySelectorAll('input[data-setting]').forEach((inp) => {
    const key = inp.dataset.setting; inp.value = v[key] ?? 0.8;
    const out = el.querySelector(`[data-vol-out="${key}"]`); if (out) out.textContent = `${Math.round((v[key] ?? 0.8) * 100)}%`;
  });
}

function musicListHtml() {
  return MUSIC_PACKS.map((p) => {
    const sel = state.settings.musicPack === p.id;
    return `<button class="music-row${sel ? ' is-on' : ''}" type="button" data-action="music-pack" data-arg="${p.id}" aria-pressed="${sel ? 'true' : 'false'}">
      <span class="music-disc" aria-hidden="true"></span>
      <span class="music-copy"><b>${escapeHtml(p.name)}</b><small>${escapeHtml(p.note)}</small></span>
      <span class="music-tag">${sel ? (musicOn ? 'Playing' : 'Selected') : `${p.bpm} bpm`}</span>
    </button>`;
  }).join('');
}

function refreshMusicUI() {
  const el = document.getElementById('musicOverlay');
  if (!el) return;
  const list = el.querySelector('.music-list'); if (list) list.innerHTML = musicListHtml();
  const power = el.querySelector('[data-action="music-power"]'); if (power) power.textContent = musicOn ? 'Stop the record' : 'Start the record';
}

function openMusic() {
  if (chase && chase.active) return;
  if (existingClose('musicOverlay')) { /* rebuilt just below */ }
  const el = document.createElement('div');
  el.className = 'overlay'; el.id = 'musicOverlay'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Record player');
  el.innerHTML = `<div class="sheet sheet-music">
    <div class="sheet-head"><div><p class="eyebrow">Record player</p><h2>Pick a record</h2></div><button class="close-btn" type="button" data-action="close-overlay" aria-label="Close"></button></div>
    <div class="sheet-body">
      <div class="music-list">${musicListHtml()}</div>
      <div class="settings-row"><button class="btn btn-paper" type="button" data-action="music-power">${musicOn ? 'Stop the record' : 'Start the record'}</button><button class="btn btn-paper" type="button" data-action="open-settings">Volume settings</button></div>
      <p class="picker-note">The deck spins in the living room while the record plays. Choosing a record starts it straight away, and the music keeps playing softly as you visit the other rooms.</p>
    </div>
  </div>`;
  document.body.appendChild(el);
  openOverlay(el);
}

function existingClose(id) {
  const old = document.getElementById(id);
  if (!old) return false;
  old.remove();
  overlayStack = overlayStack.filter((o) => o !== old);
  return true;
}

/* Turns the record player on/off from the dock or the record picker (keeps the deck's spinning state in sync). */
function setMusicPower(on, announce = true) {
  if (!hasVinyl()) { showToast('Buy the record player from the market first.', 'music'); return; }
  musicOn = !!on;
  let spun = false;
  if (diorama) { try { spun = diorama.spinVinyl(musicOn); } catch (e) { spun = musicOn; } }
  musicOn = typeof spun === 'boolean' ? spun : musicOn;
  if (musicOn) {
    startMusic(state.settings.musicPack);
    if (announce) { const p = MUSIC_PACKS.find((x) => x.id === state.settings.musicPack) || MUSIC_PACKS[0]; showToast(`Record player: ${escapeHtml(p.name)}`, 'music'); }
  } else {
    stopMusic();
    if (announce) showToast('Record player off', 'music');
  }
  refreshMusicUI();
  renderDockIfIdle();
}

function chooseMusicPack(id) {
  const pack = MUSIC_PACKS.find((p) => p.id === id);
  if (!pack) return;
  state.settings.musicPack = id;
  // spin the deck in the 3D room (if it is owned) and start the new record straight away
  if (diorama) { try { diorama.spinVinyl(true); } catch (e) { /* ignore */ } }
  musicOn = true;
  stopMusic();
  startMusic(id);
  saveState();
  refreshMusicUI();
  renderDockIfIdle();
  sound('pop');
  showToast(`Now playing: ${escapeHtml(pack.name)}`, 'music');
}

/* ---------------- actions ---------------- */

function tooSoon(key, ms) {
  const now = Date.now();
  if (state.cooldown[key] && now < state.cooldown[key]) { showBubble(rand(LINES.tooSoon)); return true; }
  state.cooldown[key] = now + ms; return false;
}

function openFeedPicker() {
  if (chase && chase.active) return;
  cancelTreatToss(true);
  if (state.needs.hunger >= 97) { showBubble(`<b>Belly full!</b> ${escapeHtml(CAT_NAME)} is too full for another meal right now.`); return; }
  if (tooSoon('feed', 7000)) return;
  const fb = fxTotals().feedBonus, mc = fxTotals().mealCoins;
  openPicker({
    eyebrow: 'Kitchen · dinner time', title: `What's for ${escapeHtml(CAT_NAME)}?`,
    note: mc ? `The herb pots add +${mc} coin to every meal. Unplaced furniture bonuses do not count.` : 'Each meal fills the bowl in the 3D kitchen, boosts hunger and earns a couple of treat coins.',
    options: ownedFoods().map((f) => ({
      id: f.id, name: f.name, tone: 'food', icon: ITEM_ART[f.id] || ITEM_EMOJI[f.id],
      sub: f.note, go: `+${Math.round(f.hunger * (1 + fb))} hunger${f.water ? ` · +${f.water} water` : ''}`,
    })),
  });
  pickerCallback = serveFood;
}

function serveFood(foodId) {
  const f = FOOD_BY_ID(foodId); if (!f) return;
  bringAshHere();
  const fx = fxTotals(); const now = Date.now();
  const h = hourNow();
  state.needs.hunger = clamp(state.needs.hunger + f.hunger * (1 + fx.feedBonus));
  state.needs.water = clamp(state.needs.water + (f.water || 0));
  state.needs.joy = clamp(state.needs.joy + f.joy);
  state.bowls.food = 1;
  const coins = 2 + fx.mealCoins;
  state.coins += coins;
  state.counters.feeds++;
  if (h >= 22 || h < 5) state.nightMeal = true;
  addBond(6);
  state.cooldown.feed = now + 12000;
  setActionMood('eating', 'Enjoying dinner', 2800);
  bumpQuest('feeds', 1);
  syncMemories(); saveState();
  sound('nom');
  spawnFx('heart', 2, { x: 36, y: 68 });
  spawnFx('coin', coins, { x: 36, y: 68 });
  if (diorama && currentRoom === 'kitchen') { try { diorama.syncBowls(state); diorama.eat(); diorama.danaiDo('serve'); } catch (e) { /* ignore */ } }
  lastBowlSig = '';
  renderDock(); renderHotspotsIfNeeded(); updateHUD();
  showBubble(`<b>Dinner is served!</b> ${f.name} for ${escapeHtml(CAT_NAME)}. +${coins} coins`);
  setTimeout(() => {
    if (!isNapping()) {
      state.actionMood = { key: 'happy', label: 'Dinner was delicious', until: Date.now() + 3200 };
      updateHUD();
      if (currentRoom === 'kitchen') showBubble(rand(LINES.full));
    }
  }, 3000);
}

function waterBowl() {
  if (chase && chase.active) return;
  cancelTreatToss(true);
  if (state.needs.water >= 98 && state.bowls.water > 0.8) { showBubble('The water bowl is already fresh and full.'); return; }
  if (tooSoon('water', 5000)) return;
  bringAshHere();
  const gain = 34 * (1 + fxTotals().waterBonus);
  state.needs.water = clamp(state.needs.water + gain);
  state.bowls.water = 1;
  state.coins += 1;
  state.counters.waters++;
  addBond(3);
  setActionMood('idle', 'Refreshed', 1600);
  bumpQuest('waters', 1);
  saveState(); sound('pop');
  spawnFx('star', 2, { x: 44, y: 74 });
  if (diorama && currentRoom === 'kitchen') { try { diorama.syncBowls(state); diorama.drink(); diorama.danaiDo('water'); } catch (e) { /* ignore */ } }
  lastBowlSig = '';
  renderHotspotsIfNeeded(); updateHUD();
  showBubble(`<b>Fresh water!</b> ${rand(Math.random() < 0.5 ? LINES.waterFull : LINES.waterDone)}`);
}

function giveTreat() {
  if (chase && chase.active) return;
  cancelTreatToss(true);
  if (state.needs.hunger >= 92) { showBubble(rand(LINES.treatFull)); return; }
  if (tooSoon('treat', 5000)) return;
  bringAshHere();
  const bonus = fxTotals().treatBonus;
  state.needs.hunger = clamp(state.needs.hunger + 6);
  state.needs.joy = clamp(state.needs.joy + 10 + bonus);
  state.counters.treats++;
  addBond(4);
  setActionMood('eating', 'Crunching a treat', 2000);
  bumpQuest('treats', 1);
  saveState(); sound('nom');
  spawnFx('heart', 2, catFxOrigin());
  renderDock();
  showBubble(`<b>A treat!</b> ${rand(LINES.treat)}${bonus ? ` <small>(+${bonus} joy from the treat jar)</small>` : ''}`);
}

function petCat(mult = 1, quiet = false) {
  if (isNapping()) { if (!quiet) showBubble(`Shhh… ${escapeHtml(CAT_NAME)} is asleep. Let those paws dream.`); return; }
  if (state.needs.joy >= 99 && state.needs.coat >= 99 && mult === 1) { showBubble(`${escapeHtml(CAT_NAME)} is already perfectly content — full of purrs.`); return; }
  if (tooSoon('pet', 3500)) return;
  if (mult > 1 && tooSoon('cuddle', 7000)) return;
  bringAshHere();
  state.needs.joy = clamp(state.needs.joy + 4 * mult);
  state.coins += 1;
  state.counters.pets++;
  addBond(3);
  setActionMood('happy', mult > 1 ? 'Full of purrs' : 'Enjoying a fuss', 2400);
  bumpQuest('pets', 1);
  saveState(); sound('purr');
  // Proper cuddles happen on the furniture: Ash hops up and Danai climbs up and sits beside him —
  // the blue sofa in the living room, the big bed in the bedroom. In the other rooms (or the fallback
  // view) it is a big standing cuddle where Ash already is.
  const onSofa = mult > 1 && currentRoom === 'living';
  const onBed = mult > 1 && currentRoom === 'bedroom';
  if (diorama) {
    try {
      if (onSofa || onBed) { diorama.goTo('cuddle'); diorama.danaiDo('cuddle'); }
      else { diorama.petCat(); diorama.danaiDo('pet'); }
    } catch (e) { /* ignore */ }
  }
  heartBurst(mult > 1 ? 5 : 4);
  spawnFx('coin', 1, catFxOrigin());
  showBubble(onSofa
    ? `Sofa cuddles! ${escapeHtml(CAT_NAME)} hops up beside Danai and melts into her cardigan.`
    : onBed ? `Bedtime cuddles! ${escapeHtml(CAT_NAME)} hops up onto the bed beside Danai and melts into her cardigan.`
      : mult > 1 ? `Cuddled up close. ${escapeHtml(CAT_NAME)} melts into your arms.` : rand(LINES.pet));
  updateHUD();
}

function brushCat() {
  if (tooSoon('brush', 9000)) return;
  if (state.needs.coat >= 97) { showBubble(rand(LINES.brushDone)); return; }
  bringAshHere();
  state.needs.coat = clamp(state.needs.coat + 42);
  state.needs.joy = clamp(state.needs.joy + 5);
  state.coins += 2;
  state.counters.brushes++;
  addBond(4);
  setActionMood('happy', 'Silky smooth', 2600);
  bumpQuest('brushes', 1);
  saveState(); sound('purr');
  if (diorama) { try { diorama.petCat(); diorama.danaiDo('brush'); } catch (e) { /* ignore */ } }
  heartBurst(4); spawnFx('star', 3, catFxOrigin());
  showBubble(rand(LINES.brush));
  updateHUD();
}

function washCat() {
  if (chase && chase.active) return;
  cancelTreatToss(true);
  if (isNapping()) { showBubble(`Shhh… ${escapeHtml(CAT_NAME)} is asleep. Bath time can wait.`); return; }
  if (tooSoon('wash', 12000)) return;
  if (state.needs.clean >= 97 && state.needs.coat >= 97) { showBubble(`${escapeHtml(CAT_NAME)} is already squeaky clean and smells of olive-oil soap.`); return; }
  bringAshHere();
  const dirt = state.needs.clean < 45 ? 'heavy' : state.needs.clean < 78 ? 'medium' : 'light';
  if (diorama) { try { diorama.goTo('wash'); diorama.danaiDo('wash'); } catch (e) { /* ignore */ } }
  sound('wash');
  showBubble(`<b>Bath time!</b> Rub the soapy patches on ${escapeHtml(CAT_NAME)} until he's all lather, then rinse!`, 3600);
  startBathGame({
    dirt,
    look: catLookOf(),
    onFinish: ({ score = 0, bonus = 0, cancelled = false } = {}) => {
      const completed = !cancelled || score >= 0.98;      // closing during the rinse still counts as a full bath
      if (!completed && score < 0.08) {
        showBubble(`Bath paused — ${escapeHtml(CAT_NAME)} shook the suds everywhere and hopped out. Try again in a moment.`, 3000);
        updateHUD();
        return;
      }
      const fx = fxTotals();
      state.needs.coat = clamp(state.needs.coat + 22 + fx.washBonus);
      state.needs.clean = clamp(state.needs.clean + 30);
      state.needs.joy = clamp(state.needs.joy + 6 + fx.washJoy);
      const coins = 1 + fx.washCoins + (completed ? bonus : 0);
      state.coins += coins;
      state.counters.washes++;
      addBond(4);
      setActionMood('happy', 'Warm and bubbly', 4200);
      saveState(); sound('purr');
      if (diorama) { try { diorama.goTo('wash'); diorama.danaiDo('wash'); } catch (e) { /* ignore */ } }
      updateLitterScene();
      heartBurst(4); spawnFx('star', 3, catFxOrigin()); spawnFx('coin', coins, catFxOrigin());
      showBubble(!completed
        ? `<b>Half a bath!</b> ${escapeHtml(CAT_NAME)} is mostly clean — coat and cleanliness still went up. +${coins} coin`
        : `<b>Squeaky clean!</b> Danai rinses the last of the bubbles off ${escapeHtml(CAT_NAME)}. Clean coat, shiny fur, one deeply offended expression. +${coins} coin${coins > 1 ? 's' : ''}${bonus ? ' (speed bonus!)' : ''}`, 3600);
      updateHUD();
    },
  });
}

function updateLitterScene() {
  if (!diorama) return;
  try { diorama.syncLitter(state); } catch (e) { /* ignore */ }
  lastLitterSig = `${currentRoom}|${Math.round((state.needs.litter ?? 86) / 5)}`;
}

/* Scooping the cat toilet in the bathroom. Each round gives 8 scoop tries and every clump found adds
   3 more. Finding every clump makes the tray perfectly clean (full gain + coins); running out of tries
   first only leaves it part-fresh (partial gain, no coins). Either way the tray then rests for a minute
   before it can be scooped again. Closing the game early is a pause: partial gain and no coins. */
function cleanLitter() {
  if (chase && chase.active) return;
  cancelTreatToss(true);
  const cd = litterCooldownLeft();
  if (cd > 0) {
    showBubble(`<b>Just scooped!</b> The tray needs a little while to get messy again — you can scoop in ${fmtCd(cd)}.`, 3000);
    return;
  }
  const before = state.needs.litter ?? 86;
  if (before >= 97) { showBubble(`The litter tray is already fresh and sandy. ${escapeHtml(CAT_NAME)} approves.`); return; }
  bringAshHere();
  if (diorama) {
    try {
      diorama.goTo('toilet');
      diorama.danaiDo('scoop');
    } catch (e) { /* ignore */ }
  }
  showBubble(`<b>Time to scoop!</b> You get 8 scoops, and every clump you dig out adds 3 more. Find them all for a perfectly clean tray!`, 3800);
  startScoopGame({
    litter: before,
    onFinish: ({ score = 0, bonus = 0, cancelled = false, found = 0, totalClumps = 0, perfect = false } = {}) => {
      const name = escapeHtml(CAT_NAME);
      // a round that was played to the end (all clumps found, or out of scoops) starts the rest period
      if (!cancelled) state.cooldown.litter = Date.now() + LITTER_COOLDOWN_MS;
      const full = !cancelled && perfect;
      const gain = full ? 42 : Math.round(42 * clamp(Number(score) || 0, 0, 1) * (cancelled ? 0.6 : 1));
      if (gain < 3) {
        showBubble(cancelled
          ? `Scooping paused — the tray is still waiting. ${name} supervises from a distance.`
          : `<b>Nothing found!</b> Not a single clump scooped, so the tray is still dirty. Give it another go once it's ready.`, 3000);
        saveState(); updateHUD();
        return;
      }
      state.needs.litter = clamp(state.needs.litter + gain);
      state.needs.clean = clamp(state.needs.clean + (full ? 3 : 1));
      const coins = full ? 1 + bonus : 0;
      state.counters.scoops = (state.counters.scoops || 0) + 1;
      state.coins += coins;
      addBond(full ? 1 : 0);
      setActionMood('happy', full ? 'Tidy bathroom' : 'Mostly tidy', 2800);
      saveState(); sound('pour');
      if (full) sound('purr');
      if (diorama) {
        try {
          diorama.goTo('toilet');
          diorama.danaiDo('scoop');
        } catch (e) { /* ignore */ }
      }
      updateLitterScene();
      spawnFx('star', full ? 2 : 1, catFxOrigin());
      if (coins) spawnFx('coin', coins, catFxOrigin());
      showBubble(cancelled
        ? `<b>Half scooped.</b> The tray is a little fresher already.`
        : full
          ? `<b>Perfectly clean!</b> Every clump is out — fresh sand, no more smell, and one very satisfied little digger. +${coins} coin${coins > 1 ? 's' : ''}${bonus ? ' (thorough bonus!)' : ''}`
          : `<b>Not perfectly clean.</b> You found ${found} of ${totalClumps} clumps — the tray is only part-fresh${gain ? ` (+${gain} cleanliness)` : ''}. Come back in a minute to finish the job.`, 3800);
      updateHUD();
    },
  });
}

/* Danai calls Ash: he trots straight to her feet. If he is not in this room (and not asleep) he comes in
   through the blue door instead. */
/* ----- carrying Ash -----
   Ash never wanders off on his own and never teleports into bed. The player picks him up in the room
   he is in, carries him (he rides in Danai's arms through rooms too) and sets him down or tucks him
   into his bed. Any activity that needs him on the floor drops him first via bringAshHere(). */
function dropCarry() {
  if (!state.carrying) return false;
  state.carrying = false;
  if (diorama) { try { diorama.setCatCarried(false); } catch (e) { /* ignore */ } }
  saveState();
  return true;
}

function pickUpAsh() {
  if ((chase && chase.active) || tossMode || state.carrying) return;
  const name = escapeHtml(CAT_NAME);
  if (isNapping()) { showBubble(`Shhh… ${name} is fast asleep in his bed. Tap <b>Wake gently</b> first if you want him up.`, 3000); return; }
  if (state.catRoom !== currentRoom) {
    const where = (ROOMS[state.catRoom] || ROOMS.living).name.toLowerCase();
    showBubble(`${name} is in the ${escapeHtml(where)} — go to that room to pick him up (or use <b>Call Ash</b> to call him here first).`, 3400);
    return;
  }
  cancelTreatToss(true);
  if (diorama) {
    let ok = false;
    try { ok = diorama.setCatCarried(true) !== false; } catch (e) { ok = false; }
    if (!ok) { showBubble(`${name} is busy right now — give him a second, then pick him up.`, 2400); return; }
  }
  state.carrying = true;
  saveState(); sound('purr');
  setActionMood('happy', 'Carrying Ash', 3600);
  spawnFx('heart', 2, catFxOrigin());
  showBubble(`<b>Up you come!</b> Danai scoops ${name} into her arms. Carry him to his bed in the bedroom and tap the bed to tuck him in — or put him down whenever you like.`, 4200);
  renderDock(); lastHotspotSig = ''; updateHUD();
}

function putDownAsh() {
  if (!state.carrying) return;
  dropCarry();
  sound('pop');
  showBubble(`${escapeHtml(CAT_NAME)} hops down onto the floor and stretches his paws.`, 2400);
  renderDock(); lastHotspotSig = ''; updateHUD();
}

/* Ash is in another room but Danai wants to pet / feed / wash him here: the cat flap lifts and he slips in.
   Returns true if he had to be fetched. Does nothing while he is asleep. */
function bringAshHere(spot) {
  dropCarry();                       // any activity sets him down from Danai's arms first
  if (state.catRoom === currentRoom) return false;
  if (isNapping()) return false;
  state.catRoom = currentRoom;
  saveState();
  if (diorama) { try { diorama.catWalkIn(spot && spot.length === 2 ? spot : undefined); } catch (e) { /* ignore */ } }
  updateHUD();
  return true;
}

function callAsh() {
  if ((chase && chase.active) || tossMode) return;
  if (state.carrying) { showBubble(`${escapeHtml(CAT_NAME)} is already snuggled in Danai's arms.`, 2200); return; }
  if (isNapping() && state.catRoom !== currentRoom) { showBubble(`Shhh… ${escapeHtml(CAT_NAME)} is fast asleep in the bedroom. He'll come when he wakes up.`, 3000); return; }
  if (isNapping()) { showBubble(`Shhh… ${escapeHtml(CAT_NAME)} is fast asleep. Wake him first and he will come running.`, 3000); return; }
  if (tooSoon('callAsh', 1600)) return;
  let res = 'here';
  const away = state.catRoom !== currentRoom;
  if (diorama) { try { res = diorama.callAsh() || 'here'; } catch (e) { res = 'here'; } }
  else if (away) res = 'incoming';
  if (res === 'busy') return;
  if (res === 'sleeping') { showBubble(`Shhh… ${escapeHtml(CAT_NAME)} is fast asleep.`, 2600); return; }
  sound('click');
  setActionMood('happy', 'Calling Ash', 2200);
  if (res === 'incoming') {
    state.catRoom = currentRoom;
    saveState(); updateHUD();
    sound('door'); sound('meow');
    showBubble(`Danai calls “${escapeHtml(CAT_NAME)}, pspsps!” — the little cat flap lifts and in he trots.`, 3400);
  } else if (res === 'coming') {
    sound('meow');
    showBubble(`“${escapeHtml(CAT_NAME)}! Come here, kitty.” He trots straight over to Danai's feet.`, 2800);
  } else {
    sound('purr');
    showBubble(`${escapeHtml(CAT_NAME)} is already right beside Danai, tail up.`, 2400);
  }
  spawnFx('heart', 2, catFxOrigin());
}

/* Ash used his litter tray all by himself (the 3D scene calls this): the tray gets a little smellier. */
let lastLitterNote = 0;
function ashUsedLitter(amt = 7) {
  const before = state.needs.litter ?? 86;
  state.needs.litter = Math.max(8, before - amt);
  state.counters.ashPoops = (state.counters.ashPoops || 0) + 1;
  saveState();
  updateLitterScene();
  updateHUD();
  if (Date.now() - lastLitterNote > 14000) {
    lastLitterNote = Date.now();
    sound('pour');
    showToast(`${CAT_NAME} used his litter tray all by himself — it needs scooping soon.`, 'sponge');
  }
}

/* The bed only takes Ash when Danai is actually carrying him: tapping it otherwise just explains
   where he is or that he needs picking up first. Tapping it while he sleeps wakes him gently. */
function tryStartNap() {
  if (isNapping()) { wakeCat(true); return; }
  const name = escapeHtml(CAT_NAME);
  if (state.carrying) {
    if (currentRoom !== 'bedroom') {
      showBubble(`<b>Almost!</b> Carry ${name} to his bed in the bedroom — his bed is up there, not in the ${escapeHtml(ROOMS[currentRoom].name.toLowerCase())}.`, 3400);
      return;
    }
    startNap();
    return;
  }
  if (state.catRoom !== currentRoom) {
    const where = (ROOMS[state.catRoom] || ROOMS.living).name.toLowerCase();
    showBubble(`<b>${name} isn't here!</b> He's in the ${escapeHtml(where)} — go and pick him up, carry him to his bed and tuck him in.`, 3800);
    return;
  }
  showBubble(`<b>Not so fast!</b> ${name} won't teleport into bed. Tap <b>Pick up Ash</b> first, then carry him over to his bed and tap it to tuck him in.`, 4000);
}

function startNap() {
  if (isNapping()) return;
  cancelTreatToss(true);
  if (state.needs.energy >= 96) { showBubble(rand(LINES.napFull)); return; }
  closeMiniGame();
  // set him down from her arms: he trots the last step to the bed, hops up and curls into a ball
  state.carrying = false;
  if (diorama) { try { diorama.setCatCarried(false); } catch (e) { /* ignore */ } }
  state.catRoom = 'bedroom';
  state.napUntil = Date.now() + 20000;
  state.actionMood = null;
  state.counters.naps++;
  bumpQuest('naps', 1);
  saveState(); sound('chime');
  showBubble(rand(LINES.napStart), 4200);
  renderStage();                                     // rebuilds the room and sends Ash to his bed (goTo('nap'))
  if (diorama) { try { diorama.danaiDo('tuck'); } catch (e) { /* ignore */ } }   // after renderStage, so the tucking isn't wiped
  updateHUD();
}

function wakeCat(early = true) {
  if (!isNapping()) return;
  state.napUntil = 0;
  state.needs.joy = clamp(state.needs.joy + (early ? 2 : 5));
  addBond(early ? 3 : 8);
  if (diorama) { try { diorama.wake(); } catch (e) { /* ignore */ } }
  if (!early) {
    state.needs.energy = clamp(state.needs.energy + 18 * (1 + fxTotals().napBonus));
    state.coins += 3;
    spawnFx('coin', 3, catFxOrigin());
    sound('chime');
    showBubble(`<b>Nap complete!</b> ${rand(LINES.napDone)} +3 coins`);
  } else if (currentRoom === 'bedroom') {
    showBubble('A sleepy blink. Up a little early, but happy to see you.');
  }
  state.actionMood = { key: 'happy', label: 'Just woken up', until: Date.now() + 2600 };
  saveState(); renderStage(); updateHUD();
}

function windowWatch() {
  if (tooSoon('window', 15000)) return;
  bringAshHere();
  state.needs.joy = clamp(state.needs.joy + 5);
  state.coins += 1; addBond(2);
  setActionMood('playful', 'Birdwatching', 3000);
  saveState(); sound('meow');
  if (diorama && currentRoom === 'living') { try { diorama.goTo('window'); diorama.danaiDo('window'); } catch (e) { /* ignore */ } }
  spawnFx('star', 2, { x: 20, y: 28 });
  showBubble(rand(LINES.window));
  updateHUD();
}

function talkToDanai() {
  if (diorama) { try { diorama.danaiWave(); } catch (e) { /* ignore */ } }
  showBubble(rand(LINES.danai[currentRoom]));
  sound('meow');
}

/* Bedtime story: a new cozy activity of our own, only in the bedroom. */
const STORY_ROUNDS = 2;
let storyTimers = [];
function storyTime() {
  if (chase && chase.active) return;
  cancelTreatToss(true);
  if (isNapping()) { showBubble(`Shhh… ${escapeHtml(CAT_NAME)} is already asleep. Sweet dreams!`); return; }
  if (tooSoon('story', 22000)) return;
  // If Ash is still in another room he trots in through the blue cat flap by himself and hops up onto
  // the bed — story time never makes you go and fetch him first. (bringAshHere also sets him down from her arms.)
  bringAshHere();                   // he settles down on the bed beside Danai for the story
  const bonus = fxTotals().treatBonus > 0 ? 1 : 0;
  state.counters.stories++;
  state.needs.joy = clamp(state.needs.joy + 8);
  state.coins += 1 + bonus;
  addBond(4);
  bumpQuest('stories', 1);
  setActionMood('happy', 'Story time', 9000);
  saveState(); sound('chime');
  if (diorama && currentRoom === 'bedroom') { try { diorama.goTo('story'); diorama.danaiDo('story'); } catch (e) { /* ignore */ } }
  storyTimers.forEach((t) => clearTimeout(t)); storyTimers = [];
  const lines = [rand(LINES.storyStart), rand(LINES.storyStart), rand(LINES.storyEnd)];
  const ms = [0, 3000, 6000];
  showBubble(`<b>Story time.</b> ${lines[0]}`, 3400);
  storyTimers.push(setTimeout(() => { if (currentRoom === 'bedroom') { showBubble(lines[1], 3400); spawnFx('heart', 2, catFxOrigin()); } }, ms[1]));
  storyTimers.push(setTimeout(() => {
    if (currentRoom !== 'bedroom') return;
    showBubble(`<b>The end.</b> ${lines[2]}`, 4200);
    spawnFx('star', 3, catFxOrigin());
    spawnFx('coin', 1 + bonus, catFxOrigin());
    updateHUD();
  }, ms[2]));
  updateHUD();
}

/* Treat toss: press the button, then click anywhere on the 3D floor. */
function startTreatToss() {
  if (chase && chase.active) return;
  if (isNapping()) { showBubble(`Shhh… ${escapeHtml(CAT_NAME)} is asleep. A treat toss after the nap?`); return; }
  if (tossMode) { cancelTreatToss(); return; }
  if (state.needs.hunger >= 96) { showBubble(`${escapeHtml(CAT_NAME)} is too full to chase a treat right now.`); return; }
  closeMiniGame();
  const now = Date.now();
  if (state.cooldown.toss && now < state.cooldown.toss) { showBubble(rand(LINES.tooSoon)); return; }
  bringAshHere();
  tossMode = true;
  const stage = $('#stage'); if (stage) stage.classList.add('tossing');
  document.querySelectorAll('.dock-btn').forEach((b) => b.classList.toggle('active', b.dataset.action === 'treat-toss'));
  sound('pop');
  if (!diorama) { tossTreatAt(0.5, 1.0); return; }
  showBubble('<b>Treat toss!</b> Click a spot on the floor and watch it fly across the room · Esc cancels.', 3200);
}

function cancelTreatToss(quiet = false) {
  if (!tossMode) return;
  tossMode = false;
  const stage = $('#stage'); if (stage) stage.classList.remove('tossing');
  document.querySelectorAll('.dock-btn').forEach((b) => b.classList.remove('active'));
  if (!quiet) showBubble('Treat toss cancelled. No crumbs wasted.', 2200);
}

function tossTreatAt(x, z) {
  const now = Date.now();
  cancelTreatToss(true);
  if (now < (state.cooldown.toss || 0)) { showBubble(rand(LINES.tooSoon)); return; }
  if (state.needs.hunger >= 96) { showBubble(`${escapeHtml(CAT_NAME)} is too full for another treat right now.`); return; }
  const bonus = fxTotals().treatBonus;
  state.cooldown.toss = now + 6000;
  if (diorama) { try { diorama.tossTreat(x, z); } catch (e) { /* ignore */ } }
  sound('catch');
  showBubble(`<b>Treat toss!</b> ${rand(LINES.toss)}`, 2600);
  setTimeout(() => {
    state.needs.hunger = clamp(state.needs.hunger + 5);
    state.needs.joy = clamp(state.needs.joy + 9 + bonus);
    state.coins += 1;
    state.counters.tosses++;
    addBond(3);
    setActionMood('happy', 'Treat toss champion', 3200);
    bumpQuest('tosses', 1);
    saveState(); sound('nom');
    const o = catFxOrigin();
    spawnFx('heart', 3, o); spawnFx('coin', 1, o);
    if (currentRoom === 'living' || currentRoom === 'kitchen') showBubble(`<b>Caught it!</b> ${rand(LINES.tossCatch)}${bonus ? ` <small>(+${bonus} joy from the treat jar)</small>` : ''}`, 3600);
    renderDockIfIdle();
    updateHUD();
  }, 900);
}

function renderDockIfIdle() { if (!tossMode && !(chase && chase.active)) renderDock(); }

/* ---------------- toy chase (plays directly inside the 3D room) ---------------- */

function engineToyId(toyId) {
  // every toy now has its own 3D model that matches its shop picture
  if (['paper', 'bubbles', 'banana', 'puzzle', 'mouse', 'laser'].includes(toyId)) return toyId;
  return 'feather';
}

function placeDomToy() {
  if (!chase) return;
  chase.domX = 18 + Math.random() * 64;
  chase.domY = 24 + Math.random() * 44;
}

function openPlay() {
  cancelTreatToss(true);
  if (isNapping()) { showBubble(`Shhh… ${escapeHtml(CAT_NAME)} is napping. Playtime after the nap.`); return; }
  if (state.needs.energy < 15) { showBubble(rand(LINES.playTired)); return; }
  startChaseRound();
}

function startChaseRound() {
  if (isNapping()) { closeOverlay($('#chaseResultOverlay')); showBubble(`Shhh… ${escapeHtml(CAT_NAME)} is napping. Playtime after the nap.`); return; }
  if (state.needs.energy < 10) { closeOverlay($('#chaseResultOverlay')); showBubble(rand(LINES.playTired)); return; }
  closeMiniGame();
  dropCarry();                      // Ash needs all four paws on the floor for chase
  // Playtime happens in the living room, and Ash is brought there too if he was elsewhere.
  let needStage = false;
  if (currentRoom !== 'living') {
    clearTimeout(roomWalkTimer); roomWalkTimer = 0;
    currentRoom = 'living'; state.room = 'living'; pendingDoorEnter = false; pendingCatEnter = false;
    document.querySelectorAll('.room-tab').forEach((b) => b.setAttribute('aria-selected', b.dataset.arg === 'living' ? 'true' : 'false'));
    needStage = true;
  }
  if (state.catRoom !== 'living') { state.catRoom = 'living'; saveState(); needStage = true; }
  if (needStage) renderStage();
  cancelTreatToss(true);
  if (chase) { clearInterval(chase.tick); chase = null; }
  const toy = bestToy();
  chase = { active: true, caught: 0, joy: 0, timeLeft: 12, tick: null, toy, domX: 58, domY: 36 };
  if (diorama) { try { diorama.chaseStart(engineToyId(toy.id)); } catch (e) { /* ignore */ } }
  else placeDomToy();
  const tt = $('#toyTarget');
  $('#toyTargetArt').innerHTML = TOY_ART[toy.id] || TOY_ART.feather;
  tt.hidden = false; tt.classList.remove('caught');
  tt.setAttribute('aria-label', `Catch the ${toy.name.toLowerCase()}`);
  const stage = $('#stage');
  stage.classList.add('chasing'); stage.dataset.chasing = 'true';
  const hud = $('#chaseHud'); hud.hidden = false;
  $('#chaseName').textContent = toyRoundName(toy).replace(/ chase$/i, '') + ' · ' + toy.name;
  $('#playScore').textContent = '0';
  $('#playTime').textContent = '12.0s';
  $('#playMeterFill').style.width = '100%';
  showBubble(`<b>${escapeHtml(toyRoundName(toy))}!</b> ${escapeHtml(toy.name)} is out. Tap the glowing toy as often as you can in 12 seconds!`, 3400);
  sound('meow');
  syncToyTarget();
  chase.tick = setInterval(() => {
    if (!chase || !chase.active) return;
    chase.timeLeft = Math.max(0, chase.timeLeft - 0.1);
    const pt = $('#playTime'); if (pt) pt.textContent = `${chase.timeLeft.toFixed(1)}s`;
    const pm = $('#playMeterFill'); if (pm) pm.style.width = `${(chase.timeLeft / 12) * 100}%`;
    if (chase.timeLeft <= 0) endPlayRound();
  }, 100);
}

function onToyHit() {
  if (!chase || !chase.active) return;
  chase.caught++;
  const joyGain = 2.2 * (chase.toy.joyMul + fxTotals().playBonus);
  state.needs.joy = clamp(state.needs.joy + joyGain);
  state.needs.energy = Math.max(0, state.needs.energy - 0.55);
  chase.joy += joyGain;
  state.counters.catches++;
  state.counters.bestCombo = Math.max(state.counters.bestCombo || 0, chase.caught);
  const score = $('#playScore'); if (score) score.textContent = chase.caught;
  const tt = $('#toyTarget');
  if (tt) { tt.classList.remove('caught'); void tt.offsetWidth; tt.classList.add('caught'); }
  const art = $('#toyTargetArt');
  if (art) { art.classList.remove('pop'); void art.offsetWidth; art.classList.add('pop'); }
  if (diorama) { try { diorama.chaseCaught(); } catch (e) { /* ignore */ } }
  else placeDomToy();
  sound('catch');
  spawnFx('star', 1, { x: 50, y: 46 });
  updateHUD();
}

function endPlayRound({ silent = false } = {}) {
  if (!chase) return;
  const round = chase;
  clearInterval(round.tick);
  round.active = false;
  chase = null;
  if (diorama) { try { diorama.chaseStop(); } catch (e) { /* ignore */ } }
  const stage = $('#stage');
  stage.classList.remove('chasing'); stage.dataset.chasing = 'false';
  const tt = $('#toyTarget'); if (tt) { tt.hidden = true; tt.classList.remove('caught'); }
  const hud = $('#chaseHud'); if (hud) hud.hidden = true;
  if (silent) { renderDock(); return; }
  const { caught, joy, toy } = round;
  const extra = caught >= 8 ? 2 : 0;
  const coins = caught + (caught > 0 ? toy.coinBonus + extra : 0);
  const bond = 4 + Math.min(caught, 10);
  state.coins += coins;
  state.counters.plays++;
  state.counters.bestCombo = Math.max(state.counters.bestCombo || 0, caught);
  addBond(bond);
  const title = caught === 0 ? 'A thoughtful stare' : caught < 4 ? 'Gentle swats' : caught < 8 ? 'Proper pouncing' : caught < 12 ? 'Toy frenzy!' : 'Legend of the living room';
  $('#chaseResultTitle').textContent = title;
  $('#chaseResultText').innerHTML = caught === 0
    ? `${escapeHtml(CAT_NAME)} watched the toy with great seriousness and decided not to move. Maybe next time! You still had fun together.`
    : `Caught <b>${caught}</b> ${caught === 1 ? 'time' : 'times'}! +${Math.round(joy)} joy, +${coins} treat coins and +${bond} bond${extra ? ' (8+ catch bonus!)' : ''}.`;
  state.actionMood = { key: 'happy', label: 'Gloriously puffed out', until: Date.now() + 5000 };
  syncMemories(); saveState();
  sound(caught >= 8 ? 'chime' : 'meow');
  if (caught > 0) spawnFx('star', Math.min(6, Math.ceil(caught / 2)), { x: 50, y: 40 });
  renderDock(); updateHUD();
  if ($('#welcomeOverlay').hidden === false) return;
  openOverlay('chaseResultOverlay');
}

function stopChaseFromButton() {
  if (chase && chase.active) endPlayRound();
}

/* ---------------- shop/album interactions ---------------- */

function toggleSound() {
  state.settings.sound = !state.settings.sound;
  audioSetup(); audioVolumes();
  if (state.settings.sound) { startAmbient(); sound('chime'); showToast('Sound on', 'soundOn'); } else showToast('Sound off', 'soundOff');
  saveState(); renderSoundButton(); refreshSettingsUI(); if (!$('#helpOverlay').hidden) renderHelp();
}

/* The browser only lets audio start after a tap or click — this unlocks sound, the sea ambience and the volume buses. */
function unlockAudio() {
  const ctx = audioSetup(); if (!ctx) return;
  try { if (ctx.state === 'suspended') ctx.resume(); } catch (e) { /* ignore */ }
  audioVolumes();
  startAmbient();
}

async function shareGame() {
  const url = location.href;
  try {
    if (navigator.share) { await navigator.share({ title: "Danai's Cat House", text: `Come and look after Ash the tabby with me in this cozy 3D flat!`, url }); return; }
    await navigator.clipboard.writeText(url);
    showToast('Share link copied — send it to a friend!', 'heart');
  } catch (e) {
    window.prompt('Copy this link to share Danai\'s Cat House:', url);
  }
}

function resetGame() {
  closeMiniGame();                 // before clearing the save, so a cancelled bath cannot write it back
  if (chase) endPlayRound({ silent: true });
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ }
  tossMode = false;
  state = freshState(); state.totalMinutes = 510;
  currentRoom = 'living';
  overlayStack.forEach((o) => { o.hidden = true; if (DYNAMIC_OVERLAYS.includes(o.id)) o.remove(); });
  overlayStack = [];
  musicOn = false; stopMusic();
  document.body.style.overflow = '';
  $('#welcomeOverlay').hidden = false; overlayStack = [$('#welcomeOverlay')]; document.body.style.overflow = 'hidden';
  setupChrome(); ensureDaily(); renderStage(); renderCarePanel(); updateHUD();
  applyDanaiLookToWelcome();
}

/* ---------------- event delegation ---------------- */

function handleAction(action, arg, el) {
  switch (action) {
    case 'switch-room': switchRoom(arg); break;
    case 'open-shop': if (chase) return; if (arg && SHOP_TABS.some((t) => t.id === arg)) shopTab = arg; { const dn = document.getElementById('danaiOverlay'); if (dn) closeOverlay(dn); } renderShop(); openOverlay('shopOverlay'); break;
    case 'open-album': if (chase) return; renderAlbum(); openOverlay('albumOverlay'); break;
    case 'open-help': renderHelp(); openOverlay('helpOverlay'); break;
    case 'close-overlay': {
      const ov = el.closest('.overlay');
      if (ov) closeOverlay(ov);
      break;
    }
    case 'shop-tab': shopTab = arg; renderShop(); break;
    case 'album-tab': albumTab = arg; renderAlbum(); break;
    case 'buy-item': buyItem(arg); break;
    case 'toggle-furniture': toggleFurniture(arg); break;
    case 'go-use':
      closeOverlay($('#shopOverlay'));
      // wait for Ash's little walk into the room before opening the picker / starting play
      if (FOODS.some((f) => f.id === arg)) { switchRoom('kitchen', () => { state.cooldown.feed = 0; openFeedPicker(); }); }
      else { switchRoom('living', openPlay); }
      break;
    case 'claim-quest': claimQuest(arg); break;
    case 'view-photo': viewPhoto(arg); break;
    case 'hang-photo': hangPhoto(arg); break;
    case 'toggle-sound': toggleSound(); break;
    case 'open-settings': unlockAudio(); openSettings(); break;
    case 'danai-customise': case 'danai-style': openDanaiCustomiser(); break;
    case 'look-set': { const i = String(arg || '').indexOf(':'); if (i > 0) setDanaiLookPart(arg.slice(0, i), arg.slice(i + 1)); break; }
    case 'wardrobe-tab': {
      if (arg === 'danai' || arg === 'ash') wardrobeTab = arg;
      const ov = document.getElementById('danaiOverlay');
      syncWardrobeTabs(ov);
      sound('pop');
      if (ov) { const on = ov.querySelector('.wardrobe-tab.is-on'); if (on) { try { on.focus({ preventScroll: true }); } catch (e) { /* ignore */ } } }
      break;
    }
    case 'cat-look': { const i = String(arg || '').indexOf(':'); if (i > 0) setCatLookPart(arg.slice(0, i), arg.slice(i + 1)); break; }
    case 'music': openMusic(); break;
    case 'music-pack': chooseMusicPack(arg); break;
    case 'music-power': setMusicPower(!musicOn); break;
    case 'share': shareGame(); break;
    case 'reset-game': {
      if (el.dataset.confirm === '1') { resetGame(); }
      else { el.dataset.confirm = '1'; el.textContent = 'Tap again to erase everything'; el.style.background = 'rgba(221,106,79,.2)'; showToast('Tap "Reset this home" once more to confirm.'); }
      break;
    }
    case 'take-photo': takePhoto(); break;
    case 'pet-cat': case 'pet': petCat(1); break;
    case 'cuddle': petCat(2.2); break;
    case 'talk-danai': talkToDanai(); break;
    case 'window': windowWatch(); break;
    case 'feed': openFeedPicker(); break;
    case 'water': waterBowl(); break;
    case 'treat': giveTreat(); break;
    case 'treat-toss': startTreatToss(); break;
    case 'story': storyTime(); break;
    case 'brush': brushCat(); break;
    case 'wash': washCat(); break;
    case 'wardrobe': openDanaiCustomiser(); break;
    case 'wear-cat': equipCatWear(arg || 'none'); break;
    case 'scoop': case 'litter': cleanLitter(); break;
    case 'call-ash': callAsh(); break;
    case 'pick-up': pickUpAsh(); break;
    case 'put-down': putDownAsh(); break;
    case 'view-rotate': if (diorama) { try { diorama.rotateView(arg); } catch (e) { /* ignore */ } } break;
    case 'nap': tryStartNap(); break;
    case 'wake': wakeCat(true); break;
    case 'play': openPlay(); break;
    case 'mouse-hunt': openMouseHunt(); break;
    default: onFurnitureAction(action); break;
  }
}

document.addEventListener('click', (e) => {
  const target = e.target.closest('[data-action]');
  if (!target) return;
  if (target.closest('#pickerOverlay') && target.dataset.action !== 'close-overlay') return;
  handleAction(target.dataset.action, target.dataset.arg, target);
});

document.addEventListener('click', (e) => {
  if (e.target.classList && e.target.classList.contains('overlay')) {
    if (e.target.id === 'welcomeOverlay') return;
    closeOverlay(e.target);
  }
});

/* Volume sliders in the Settings sheet update the live audio buses as you drag. */
document.addEventListener('input', (e) => {
  const inp = e.target && e.target.closest ? e.target.closest('input[data-setting]') : null;
  if (!inp) return;
  const key = inp.dataset.setting;
  if (!['master', 'sfx', 'music', 'ambient'].includes(key)) return;
  const val = Math.min(1, Math.max(0, Number(inp.value) || 0));
  state.settings.volume = { ...(state.settings.volume || {}), [key]: val };
  const out = document.querySelector(`[data-vol-out="${key}"]`); if (out) out.textContent = `${Math.round(val * 100)}%`;
  unlockAudio();
  audioVolumes();
  if (key === 'sfx' || key === 'master') sound('click');
  saveState();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (tossMode) { cancelTreatToss(); return; }
    if (overlayStack.length) { closeTopOverlay(); return; }
    if (chase && chase.active) stopChaseFromButton();
    return;
  }
  if ((e.key === ' ' || e.key === 'Enter') && chase && chase.active) {
    const ae = document.activeElement;
    if (ae && ae.id === 'chaseStopBtn') return;
    const tag = ae && ae.tagName ? ae.tagName : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    e.preventDefault();
    onToyHit();
  }
});

/* ---------------- Mouse Hunt mini-game ---------------- */

const MOUSE_MS = 15000;
const mouseGame = { active: false, score: 0, hits: 0, misses: 0, tick: 0, spawn: 0, timers: [], up: new Set(), startedAt: 0 };

function mouseBest() { return state.counters.bestMice || 0; }

function buildMouseBoard() {
  const board = $('#mouseBoard');
  if (!board || board.childElementCount) return;
  board.innerHTML = Array.from({ length: 9 }, (_, i) =>
    `<button class="mouse-hole" type="button" data-hole="${i}" aria-label="Mouse hole ${i + 1}"><span class="hole-arch"><span class="hole-mouse">${TOY_ART.mouse}</span></span><span class="hole-bonk" aria-hidden="true">+1</span></button>`
  ).join('');
}

function clearMouseTimers() {
  clearInterval(mouseGame.tick); clearTimeout(mouseGame.spawn);
  mouseGame.timers.forEach((t) => clearTimeout(t));
  mouseGame.timers = [];
  mouseGame.tick = 0; mouseGame.spawn = 0;
}

function resetMouseBoard() {
  document.querySelectorAll('#mouseBoard .mouse-hole').forEach((h) => h.classList.remove('up', 'gold', 'bonk', 'miss'));
  mouseGame.up.clear();
}

function stopMouseRound() {
  clearMouseTimers();
  mouseGame.active = false;
  const board = $('#mouseBoard'); if (board) board.classList.remove('is-live');
  resetMouseBoard();
}

function resetMouseHunt() {
  stopMouseRound();
  mouseGame.score = 0; mouseGame.hits = 0; mouseGame.misses = 0;
  const set = (sel, txt) => { const el = $(sel); if (el) el.textContent = txt; };
  set('#mouseScore', '0');
  set('#mouseTime', `${(MOUSE_MS / 1000).toFixed(1)}s`);
  set('#mouseBest', String(mouseBest()));
  set('#mouseMsg', `Press Start, then swat every toy mouse before it ducks back in. Golden mice are worth three!`);
  set('#mouseStartBtn', 'Start hunting');
}

function openMouseHunt() {
  if (isNapping()) { showBubble(`Shhh… ${escapeHtml(CAT_NAME)} is napping. Mouse hunting after the nap.`); return; }
  if (state.needs.energy < 8) { showBubble(rand(LINES.playTired)); return; }
  bringAshHere();
  cancelTreatToss(true);
  buildMouseBoard();
  resetMouseHunt();
  openOverlay('mouseOverlay');
}

function scheduleMouseSpawn(delay) {
  clearTimeout(mouseGame.spawn);
  mouseGame.spawn = setTimeout(() => {
    if (!mouseGame.active) return;
    popMouse();
    const elapsed = performance.now() - mouseGame.startedAt;
    const base = Math.max(340, 700 - elapsed * 0.022);   // mice come a little faster as the round goes on
    scheduleMouseSpawn(base + Math.random() * 360);
  }, delay);
}

function popMouse() {
  const holes = Array.from(document.querySelectorAll('#mouseBoard .mouse-hole'));
  const free = holes.filter((h) => !mouseGame.up.has(Number(h.dataset.hole)) && !h.classList.contains('bonk'));
  const elapsed = performance.now() - mouseGame.startedAt;
  const maxUp = elapsed > 9000 ? 3 : elapsed > 4000 ? 2 : 1;
  if (!free.length || mouseGame.up.size >= maxUp) return;
  const hole = free[Math.floor(Math.random() * free.length)];
  const idx = Number(hole.dataset.hole);
  const gold = Math.random() < 0.14;
  hole.classList.remove('miss', 'bonk');
  hole.classList.add('up');
  hole.classList.toggle('gold', gold);
  mouseGame.up.add(idx);
  const stay = (gold ? 1100 : Math.max(620, 1150 - elapsed * 0.03)) + Math.random() * 240;
  mouseGame.timers.push(setTimeout(() => {
    if (!mouseGame.up.has(idx)) return;
    mouseGame.up.delete(idx);
    hole.classList.remove('up');
    mouseGame.timers.push(setTimeout(() => hole.classList.remove('gold'), 220));
  }, stay));
}

function onMouseHoleClick(e) {
  const hole = e.target.closest('.mouse-hole');
  if (!hole || !mouseGame.active) return;
  const idx = Number(hole.dataset.hole);
  if (!mouseGame.up.has(idx)) {
    // swatted the wall instead — harmless, just a little miss mark
    mouseGame.misses++;
    hole.classList.remove('miss'); void hole.offsetWidth; hole.classList.add('miss');
    return;
  }
  const gold = hole.classList.contains('gold');
  const pts = gold ? 3 : 1;
  mouseGame.up.delete(idx);
  mouseGame.score += pts; mouseGame.hits++;
  hole.classList.remove('up'); hole.classList.add('bonk');
  const tag = hole.querySelector('.hole-bonk');
  if (tag) { tag.textContent = `+${pts}`; tag.classList.toggle('gold', gold); }
  const sc = $('#mouseScore'); if (sc) sc.textContent = String(mouseGame.score);
  sound(gold ? 'chime' : 'catch');
  mouseGame.timers.push(setTimeout(() => hole.classList.remove('bonk', 'gold'), 260));
}

function startMouseRound() {
  buildMouseBoard();
  clearMouseTimers();
  resetMouseBoard();
  mouseGame.active = true; mouseGame.score = 0; mouseGame.hits = 0; mouseGame.misses = 0;
  mouseGame.startedAt = performance.now();
  const set = (sel, txt) => { const el = $(sel); if (el) el.textContent = txt; };
  set('#mouseScore', '0');
  set('#mouseTime', `${(MOUSE_MS / 1000).toFixed(1)}s`);
  set('#mouseStartBtn', 'Restart');
  set('#mouseMsg', 'Go! Swat every mouse before it ducks away.');
  const board = $('#mouseBoard'); if (board) board.classList.add('is-live');
  sound('pop');
  mouseGame.tick = setInterval(() => {
    if (!mouseGame.active) return;
    const left = Math.max(0, MOUSE_MS - (performance.now() - mouseGame.startedAt));
    const tm = $('#mouseTime'); if (tm) tm.textContent = `${(left / 1000).toFixed(1)}s`;
    if (left <= 0) endMouseRound();
  }, 80);
  scheduleMouseSpawn(420);
}

function endMouseRound() {
  if (!mouseGame.active) return;
  const score = mouseGame.score, hits = mouseGame.hits;
  const wasBest = mouseBest();
  stopMouseRound();
  const coins = score;
  const joy = Math.min(24, 5 + score * 1.3);
  const bond = 4 + Math.min(7, Math.ceil(score / 2));
  state.coins += coins;
  state.needs.joy = clamp(state.needs.joy + joy);
  state.needs.energy = clamp(state.needs.energy - 5);
  addBond(bond);
  state.counters.mice = (state.counters.mice || 0) + 1;
  const newBest = score > wasBest;
  if (newBest) state.counters.bestMice = score;
  state.actionMood = { key: 'playful', label: score >= 15 ? 'Mouse-hunting champion' : 'Paws still twitching', until: Date.now() + 4500 };
  syncMemories(); saveState(); updateHUD();
  const set = (sel, txt) => { const el = $(sel); if (el) el.textContent = txt; };
  set('#mouseBest', String(mouseBest()));
  set('#mouseStartBtn', score === 0 ? 'Try again' : 'Play again');
  const msg = $('#mouseMsg');
  if (msg) msg.innerHTML = score === 0
    ? `No toy mice caught this time — ${escapeHtml(CAT_NAME)} blinked and they were gone. +${Math.round(joy)} joy and +${bond} bond for trying.`
    : `Swatted <b>${hits}</b> ${hits === 1 ? 'mouse' : 'mice'} for <b>${score}</b> points! +${coins} treat coins, +${Math.round(joy)} joy and +${bond} bond.${newBest ? ' <b>New best!</b>' : ''}`;
  sound(score >= 10 ? 'chime' : 'meow');
  if (diorama) { try { diorama.petCat(); diorama.danaiDo('cheer'); } catch (e) { /* ignore */ } }
  heartBurst(score > 0 ? 4 : 2);
}

/* ---------------- room switching ---------------- */

let roomWalkTimer = 0;
let roomWalkGuard = 0;
let autoFollowTimer = 0;

/* Danai lives her own life across the flat: she finishes a chore, decides to go and do something in
   another room, and walks out through the blue door. When she is through, the stage swaps to that
   room (with the same soft fade as changing tabs) and the camera stays with her. Nothing is said
   about Ash being left behind — he is simply shown in the room he is really in, as with the tabs. */
function autoFollowDanai(id) {
  if (!ROOMS[id] || id === currentRoom) return;
  if (roomWalkTimer || roomWalkGuard) return;               // the player is already switching rooms
  if (chase && chase.active) return;
  currentRoom = id;
  state.room = id;
  if (state.carrying) state.catRoom = id;
  document.querySelectorAll('.room-tab').forEach((b) => b.setAttribute('aria-selected', b.dataset.arg === id ? 'true' : 'false'));
  saveState();
  const stage = $('#stage');
  const bub = $('#bubble'); if (bub) bub.classList.remove('show');
  clearTimeout(autoFollowTimer);
  sound('door');
  if (stage) stage.classList.add('is-switching');
  autoFollowTimer = setTimeout(() => {
    autoFollowTimer = 0;
    if (currentRoom !== id) { if (stage) stage.classList.remove('is-switching'); return; }
    pendingDoorEnter = true;                                // Danai steps in through this room's blue door
    pendingCatEnter = false;
    renderStage();
    if (stage) stage.classList.remove('is-switching');
    sound('pop');
    updateHUD();
  }, 150);
}

/* Changing rooms (Danai moves; Ash stays where he is unless he is already here).
   The stage fades for a moment while Danai steps out through the blue door, then the new room
   appears with Danai stepping through its door. Ash is only shown in the room he is actually in:
   if he is elsewhere the room is just Danai's, and the Call Ash button brings him through the cat flap. */
function switchRoom(id, after) {
  if (!ROOMS[id] || id === currentRoom) return;
  if (chase) endPlayRound({ silent: true });
  closeMiniGame();
  cancelTreatToss(true);
  clearTimeout(autoFollowTimer); autoFollowTimer = 0;       // the player's choice wins over a follow swap in flight
  currentRoom = id;
  state.room = id;
  // a carried Ash comes along in Danai's arms; otherwise he stays in the room you left him in
  if (state.carrying) state.catRoom = id;
  document.querySelectorAll('.room-tab').forEach((b) => b.setAttribute('aria-selected', b.dataset.arg === id ? 'true' : 'false'));
  if (!state.quests.roomsToday.includes(id)) {
    state.quests.roomsToday.push(id);
    bumpQuest('rooms', 1);
  }
  saveState();

  const stage = $('#stage');
  const bub = $('#bubble'); if (bub) bub.classList.remove('show');
  clearTimeout(roomWalkTimer); roomWalkTimer = 0;
  clearTimeout(roomWalkGuard); roomWalkGuard = 0;
  const canWalk = !!diorama;

  const swap = () => {
    clearTimeout(roomWalkGuard); roomWalkGuard = 0;
    if (roomWalkTimer) return;                        // the swap is already under way
    if (bub) bub.classList.remove('show');
    sound('door');
    if (stage) stage.classList.add('is-switching');
    roomWalkTimer = setTimeout(() => {
      roomWalkTimer = 0;
      pendingDoorEnter = canWalk;                     // Danai steps in through the new room's blue door
      pendingCatEnter = false;                        // Ash is never dragged along
      renderStage();
      if (stage) stage.classList.remove('is-switching');
      sound('pop');
      updateHUD();
      if (state.catRoom !== id && !state.carrying) {
        const where = (ROOMS[state.catRoom] || ROOMS.living).name.toLowerCase();
        showBubble(`${escapeHtml(CAT_NAME)} is still in the ${escapeHtml(where)} — he stays where you leave him. Tap <b>Call Ash</b> and he'll come through the cat flap, or go back and pick him up.`, 3600);
      }
      if (typeof after === 'function') { const fn = after; after = null; try { fn(); } catch (e) { /* ignore */ } }
    }, 150);
  };

  if (canWalk && stage) {
    // quick fade: Danai walks out through the blue door in the 3D room, then the rooms are swapped
    try { diorama.walkThroughDoor({ cat: false, onGone: swap }); } catch (e) { swap(); }
    roomWalkGuard = setTimeout(swap, 6500);           // safety net if the walk never finishes
  } else {
    swap();
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ---------------- main loop ---------------- */

let lastFrame = Date.now();
let lastSave = Date.now();
let lastDaySeen = dayNow();

function tick() {
  const now = Date.now();
  const dt = clamp(now - lastFrame, 0, 5000); lastFrame = now;
  if (state.onboarded) {
    const mins = dt / 60000;
    state.totalMinutes += (dt / 96000) * 60;
    if (isNapping()) {
      state.needs.energy = clamp(state.needs.energy + (dt / 1000) * 2.55 * (1 + fxTotals().napBonus));
      if (now >= state.napUntil) { state.napUntil = 0; wakeCat(false); }
    } else {
      const mult = 1 - fxTotals().slowDecay;
      const dh = mins * 0.5 * mult; const dw = mins * 0.58 * mult; const dj = mins * 0.46 * mult; const de = mins * 0.3 * mult; const dc = mins * 0.26 * mult;
      state.needs.hunger = clamp(state.needs.hunger - dh);
      state.needs.water = clamp(state.needs.water - dw);
      state.needs.joy = clamp(state.needs.joy - dj);
      state.needs.energy = clamp(state.needs.energy - de);
      state.needs.coat = clamp(state.needs.coat - dc);
      state.needs.clean = clamp(state.needs.clean - mins * 0.24 * mult);
      state.needs.litter = clamp((state.needs.litter ?? 86) - mins * 0.5 * mult);
      state.bowls.food = clamp(state.bowls.food - dh / 46, 0, 1);
      state.bowls.water = clamp(state.bowls.water - dw / 46, 0, 1);
    }
    // Ash no longer wanders between rooms on his own: he stays in whichever room you left him in
    // (saved in state.catRoom) until you call him with Call Ash, carry him through the door, or go and
    // pick him up there. Inside his room he still potters about, grooms and naps by himself.
    if (state.actionMood && state.actionMood.until <= now) { state.actionMood = null; renderDockIfIdle(); }
    if (dayNow() !== lastDaySeen) {
      lastDaySeen = dayNow();
      ensureDaily(); renderCarePanel();
      showToast(`A new day in the flat — Day ${dayNow()}. Fresh daily moments are ready!`, 'sun');
    }
    updateHUD();
    if (now - lastSave > 5000) { lastSave = now; saveState(); }
  }
  requestAnimationFrame(tick);
}

/* ---------------- boot ---------------- */

function startFromWelcome() {
  state.catName = CAT_NAME;
  state.onboarded = true;
  state.lastTick = Date.now();
  state.totalMinutes = 510;
  ensureDaily();
  unlockAudio();
  closeOverlay($('#welcomeOverlay'));
  sound('chime');
  setupChrome(); renderCarePanel(); renderStage(); updateHUD();
  applyLookEverywhere(true);
  saveState();
  setTimeout(() => {
    showBubble(`<b>Welcome home!</b> Danai here. This is Ash — a cinnamon tabby with a white chin and very strong dinner opinions. Try the rooms on the left; the kitchen is just a click away, and you can click Ash for a fuss anytime. Watch me potter about — I water, sweep and cook, and Ash supervises.`, 7600);
  }, 500);
}

function boot() {
  state = loadState();
  applyOffline();
  ensureDaily();
  currentRoom = ROOMS[state.room] ? state.room : 'living';
  setupChrome();
  initDiorama();
  if (diorama) { try { diorama.setDanaiLook(state.danai); } catch (e) { /* ignore */ } }
  applyDanaiLookToWelcome();
  const unlockOnce = () => { unlockAudio(); document.removeEventListener('pointerdown', unlockOnce); document.removeEventListener('keydown', unlockOnce); };
  document.addEventListener('pointerdown', unlockOnce);
  document.addEventListener('keydown', unlockOnce);
  $('#welcomeOverlay').hidden = state.onboarded;
  if (!state.onboarded) { overlayStack = [$('#welcomeOverlay')]; document.body.style.overflow = 'hidden'; } else { document.body.style.overflow = ''; }
  renderCarePanel();
  renderStage();
  renderHelp();
  updateHUD();
  lastFrame = Date.now();
  requestAnimationFrame(tick);
  requestAnimationFrame(overlayLoop);

  $('#startBtn').addEventListener('click', startFromWelcome);
  $('#playAgainBtn').addEventListener('click', () => { closeOverlay($('#chaseResultOverlay')); startChaseRound(); });
  $('#playDoneBtn').addEventListener('click', () => closeOverlay($('#chaseResultOverlay')));
  $('#chaseStopBtn').addEventListener('click', stopChaseFromButton);
  $('#toyTarget').addEventListener('click', onToyHit);
  $('#mouseStartBtn').addEventListener('click', startMouseRound);
  $('#mouseCloseBtn').addEventListener('click', () => closeOverlay($('#mouseOverlay')));
  $('#mouseBoard').addEventListener('click', onMouseHoleClick);

  if (state.onboarded) {
    setTimeout(() => {
      if (state.returnedAfterAway) showBubble(rand(LINES.welcomeBack), 4800);
      else showBubble(`${phaseInfo().greeting}! ${rand(LINES.welcomeBack)}`, 4200);
    }, 700);
  }
  window.addEventListener('beforeunload', saveState);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) saveState();
    else { applyOffline(); lastFrame = Date.now(); updateHUD(); }
  });
}

function FOOD_BY_ID(id) { return FOODS.find((f) => f.id === id); }

boot();
