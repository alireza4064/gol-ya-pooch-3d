// Complete Playable 3D Cinematic Gol ya Pooch Engine (Iranian Qahveh-Khaneh Edition)
// Full 2D-style menus (Splash, First-Time Setup, Home, Online/Bot Mode Tabs, Bot Difficulty Modal,
// Matchmaking Roulette, Profile & History, Report, Pause-on-Background) + Heartbeat Meter Bar with Doubt Zone!
import { GolYaPoochScene3D, loadRosterConfig } from './scene3d.js';

const STORAGE_KEY = 'gol_ya_pooch_3d_profile_v1';

const CHARACTERS = [
  {
    id: 'taghi',
    name: 'آقا تقی',
    trait: 'زیرچشمی و بلوف‌باز',
    img: './assets/char-taghi.jpg',
    quips: {
      hide: ['به چشمام نگاه کن... مطمئنی می‌تونی پیداش کنی؟', 'یه جوری قایمش کردم که عمراً بفهمی!'],
      bluff: ['این دست چپه داره چشمک می‌زنه ها!', 'مطمئنی پوچه؟ دوباره فکر کن!'],
      win: ['هاها! بهت گفتم گول می‌خوری!', 'تجربه پنجاه سال قهوه‌خونه همینه پسرجان!'],
      lose: ['ای بابا! دستمو خوندی ناقلا!', 'این یکی شانسی بود، دور بعد ببینمت!'],
    },
  },
  {
    id: 'morteza',
    name: 'حاج مرتضی',
    trait: 'خوش‌خنده و زرنگ',
    img: './assets/char-morteza.jpg',
    quips: {
      hide: ['چایی‌تو بخور و خوب نگاه کن!', 'این دفعه دیگه شصتت خبردار نمی‌شه!'],
      bluff: ['خنده منو نبین، دلم قرصه!', 'دست راستم سنگین‌تر نیست به نظرت؟'],
      win: ['نوش جونت، این امتیاز مال ماست!', 'حاجی رو دست کم نگیر!'],
      lose: ['آفرین به چشمای تیزت!', 'عجب دست‌فرمونی داری تو!'],
    },
  },
  {
    id: 'nader',
    name: 'عمو نادر',
    trait: 'کارآگاه تیزبین',
    img: './assets/char-nader.jpg',
    quips: {
      hide: ['پشت این عینک هیچی پنهون نمی‌مونه!', 'ببینم حواست جمعه یا نه!'],
      bluff: ['یه تکون ریز دادی، حواسم بود!', 'این دست خالیه... یا شایدم نه!'],
      win: ['دقیقاً همون‌طور که حساب کرده بودم!', 'با عمو نادر کل‌کل نکن!'],
      lose: ['عجب! این دفعه رو خوب پیچوندی!', 'قبول، این دست مال تو بود!'],
    },
  },
  {
    id: 'mahin',
    name: 'خاله مهین',
    trait: 'با‌هوش و شکست‌ناپذیر',
    img: './assets/char-mahin.jpg',
    quips: {
      hide: ['خاله رو که نمی‌تونی گول بزنی مادر!', 'ببینم حدست چقدر قویه!'],
      bluff: ['اِوا! چرا دستت می‌لرزه؟', 'از نگاهت معلومه کدوم دسته!'],
      win: ['آفرین به خودم! این امتیاز رفت تو جیب خاله!', 'گفتم که حریف من نمی‌شی!'],
      lose: ['ای ناقلا! از کجا فهمیدی؟', 'دمت گرم، این یکی رو بردی!'],
    },
  },
];

// 5-Card Pool — 3 Smart-Balanced Random Cards dealt each match (just like 2D!)
const CARD_POOL = [
  { id: 'double', name: 'دوبل ۲×', desc: 'امتیاز این راند ۲ برابر', role: 'any' },
  { id: 'poochReveal', name: 'جفت پوچ', desc: 'یک دست پوچ رو می‌کنه', role: 'guess' },
  { id: 'swap', name: 'فریب', desc: 'جابه‌جایی مخفی گل', role: 'hide' },
  { id: 'shield', name: 'سپر بلا', desc: 'جلوگیری از امتیاز حریف', role: 'any' },
  { id: 'goldTak', name: 'تک‌گُل طلایی', desc: '+۱ امتیاز اضافه روی تک‌گل', role: 'guess' },
];

class Sfx3D {
  constructor() {
    this.enabled = true;
    this.ctx = null;
    this.bgmKey = null;
    this.bgmTracks = {
      home: this._makeTrack('./assets/audio/persian-santur.ogg', 0.42),
      waiting: this._makeTrack('./assets/audio/waiting-epic-mix.mp3', 0.34),
      gameplay: this._makeTrack('./assets/audio/gameplay-epic-mix.mp3', 0.28),
    };
    this.clips = {
      coin: new Audio('./assets/audio/coin-drop.ogg'),
      cheer: new Audio('./assets/audio/crowd-cheer.ogg'),
      applause: new Audio('./assets/audio/crowd-applause.ogg'),
      sad: new Audio('./assets/audio/sad-trombone.ogg'),
    };
    this.clips.coin.volume = 0.65;
    this.clips.cheer.volume = 0.55;
    this.clips.applause.volume = 0.45;
    this.clips.sad.volume = 0.55;
  }
  _makeTrack(src, vol) {
    const a = new Audio(src);
    a.loop = true;
    a.volume = vol;
    return a;
  }
  playBgm(key) {
    if (this.bgmKey === key) {
      if (this.enabled && this.bgmTracks[key]?.paused) {
        this.bgmTracks[key].play().catch(() => {});
      }
      return;
    }
    Object.entries(this.bgmTracks).forEach(([k, a]) => {
      if (k !== key) { a.pause(); a.currentTime = 0; }
    });
    this.bgmKey = key;
    if (this.enabled && this.bgmTracks[key]) {
      this.bgmTracks[key].play().catch(() => {});
    }
  }
  _playClip(name) {
    if (!this.enabled || !this.clips[name]) return;
    try {
      this.clips[name].currentTime = 0;
      this.clips[name].play().catch(() => {});
    } catch {}
  }
  _ctx() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }
  suspend() {
    if (this.ctx && this.ctx.state === 'running') this.ctx.suspend().catch(() => {});
    Object.values(this.bgmTracks).forEach((a) => a.pause());
  }
  resume() {
    if (!this.enabled) return;
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    if (this.bgmKey && this.bgmTracks[this.bgmKey]) {
      this.bgmTracks[this.bgmKey].play().catch(() => {});
    }
  }
  setEnabled(on) {
    this.enabled = on;
    if (!on) this.suspend();
    else this.resume();
  }
  tone(f, d = 0.14, type = 'triangle', g = 0.14, delay = 0, fEnd = null) {
    const c = this._ctx();
    if (!c) return;
    const t = c.currentTime + delay;
    const o = c.createOscillator();
    const gn = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (fEnd) o.frequency.exponentialRampToValueAtTime(fEnd, t + d);
    gn.gain.setValueAtTime(0.0001, t);
    gn.gain.linearRampToValueAtTime(g, t + 0.015);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(gn);
    gn.connect(c.destination);
    o.start(t);
    o.stop(t + d + 0.03);
  }
  click() { this.tone(540, 0.06, 'triangle', 0.12, 0, 290); }
  handTap() { this.tone(180, 0.1, 'sine', 0.2, 0, 90); this.tone(520, 0.06, 'triangle', 0.1, 0.01, 680); }
  hideLock() { this._playClip('coin'); this.tone(440, 0.14, 'triangle', 0.12, 0); }
  pooch() { this.tone(360, 0.09, 'sine', 0.16, 0, 620); this.tone(784, 0.16, 'triangle', 0.14, 0.07); }
  win() {
    this._playClip('cheer');
    this._playClip('applause');
    [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => this.tone(n, 0.2, 'triangle', 0.1, i * 0.08));
  }
  lose() {
    this._playClip('sad');
    this.tone(293, 0.3, 'sawtooth', 0.06, 0.12, 220);
  }
  card() { this.tone(620, 0.12, 'triangle', 0.14, 0, 920); }
  tableHit() {
    this.tone(118, 0.15, 'sine', 0.34, 0, 44);
    this.tone(240, 0.08, 'triangle', 0.16, 0, 72);
  }
  whoosh() {
    const c = this._ctx();
    if (!c) return;
    const len = Math.floor(c.sampleRate * 0.24);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
    const src = c.createBufferSource();
    src.buffer = buf;
    const flt = c.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime(280, c.currentTime);
    flt.frequency.exponentialRampToValueAtTime(1650, c.currentTime + 0.11);
    flt.frequency.exponentialRampToValueAtTime(340, c.currentTime + 0.23);
    flt.Q.value = 1.6;
    const gn = c.createGain();
    gn.gain.setValueAtTime(0.001, c.currentTime);
    gn.gain.linearRampToValueAtTime(0.24, c.currentTime + 0.08);
    gn.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.24);
    src.connect(flt);
    flt.connect(gn);
    gn.connect(c.destination);
    src.start();
  }
  heartbeat(delay = 0, vol = 1.0) {
    this.tone(68, 0.14, 'sine', 0.3 * vol, delay, 36);
    this.tone(58, 0.16, 'sine', 0.22 * vol, delay + 0.18, 32);
  }
  riser() {
    this.tone(130, 1.25, 'sawtooth', 0.05, 0.05, 390);
    this.tone(195, 1.25, 'triangle', 0.07, 0.05, 585);
  }
}

const $ = (id) => document.getElementById(id);
const toFa = (v) => String(v).replace(/[0-9]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
const sfx = new Sfx3D();
let scene3d = null;

// Persistent Profile (Saved in localStorage — never asks name twice!)
function loadProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return null;
}
function saveProfile(p) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch {}
}

let profile = loadProfile();

const state = {
  myChar: CHARACTERS[1],
  oppChar: CHARACTERS[0],
  modeTab: 'bot', // 'bot' | 'online'
  gameMode: '1v1', // '1v1' | '2v2' | '3v3'
  difficulty: 'medium', // 'easy' | 'medium' | 'hard'
  targetScore: 5,
  round: 1,
  myScore: 0,
  oppScore: 0,
  holder: 'opp',
  phase: 'SPLASH',
  golHand: null,
  openedHands: [],
  selectedHand: null,
  maxPooch: 1,
  multiplier: 1,
  shieldActive: false,
  goldTakActive: false,
  deck: [], // 3 smart-balanced random cards
  timerSec: 30,
  timerInterval: null,
  botTimeout: null,
  waitInterval: null,
  pulseTimer: null,
  ecgRaf: null,
  ecgPhase: 0,
  currentBpm: 66,
  roundTellProfile: null,
};

// ==================== SCREEN ROUTER ====================
function showScreen(id) {
  ['screen-splash', 'screen-setup', 'screen-home', 'screen-modes', 'screen-waiting', 'screen-game'].forEach((s) => {
    $(s).classList.toggle('hidden', s !== id);
  });
  if (id === 'screen-home' || id === 'screen-modes' || id === 'screen-setup') {
    if (id === 'screen-home') syncHomeProfile();
    if (scene3d) scene3d.setModeView('establishing');
    sfx.playBgm('home');
  } else if (id === 'screen-waiting') {
    sfx.playBgm('waiting');
  } else if (id === 'screen-game') {
    sfx.playBgm('gameplay');
  }
}

function showToast(msg, ms = 2400) {
  const el = $('cinema-toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add('hidden'), ms);
}

function renderCharSelector(containerId, selectedId, onPick) {
  const grid = $(containerId);
  grid.innerHTML = CHARACTERS.map((c) => `
    <div class="char-card ${selectedId === c.id ? 'selected' : ''}" data-char="${c.id}">
      <img src="${c.img}" alt="${c.name}" />
      <div class="char-card-info">
        <div class="char-card-name">${c.name}</div>
        <div class="char-card-trait">${c.trait}</div>
      </div>
    </div>
  `).join('');
  grid.querySelectorAll('.char-card').forEach((el) => {
    el.onclick = () => {
      sfx.click();
      onPick(el.dataset.char);
    };
  });
}

function syncHomeProfile() {
  if (!profile) return;
  const ch = CHARACTERS.find((c) => c.id === profile.charId) || CHARACTERS[1];
  state.myChar = ch;
  $('home-avatar').src = ch.img;
  $('home-player-name').textContent = profile.name || ch.name;
  $('home-player-stats').textContent = `${toFa(profile.wins || 0)} برد · ${toFa(profile.losses || 0)} باخت`;
}

// ==================== HEARTBEAT METER WITH DOUBT ZONE ====================
function buildRoundTellProfile() {
  // Subtle psychological pulse: often lands INSIDE or near the Doubt Zone (30%–70%) so player cannot rely 100%!
  const honestChance = state.difficulty === 'hard' ? 0.58 : state.difficulty === 'medium' ? 0.68 : 0.78;
  const isHonest = Math.random() < honestChance;
  const isDecoyBluff = !isHonest && Math.random() < 0.5;

  // Meter scale 0..100: [0..30 Calm] [30..70 DOUBT ZONE!] [70..100 Tense]
  const calmPos = () => 18 + Math.random() * 24;   // 18–42 (calm or edge of doubt)
  const tensePos = () => 56 + Math.random() * 28;  // 56–84 (inside doubt or leaning tense!)

  let leftPos = calmPos();
  let rightPos = calmPos();
  if (isHonest) {
    if (state.golHand === 'left') leftPos = tensePos();
    else rightPos = tensePos();
  } else if (isDecoyBluff) {
    if (state.golHand === 'left') rightPos = tensePos();
    else leftPos = tensePos();
  } else {
    // Pure poker face — both hover inside the Doubt Zone!
    leftPos = 42 + Math.random() * 18;
    rightPos = 42 + Math.random() * 18;
  }

  state.roundTellProfile = {
    leftPos,
    rightPos,
    leftBpm: Math.round(56 + leftPos * 0.44),
    rightBpm: Math.round(56 + rightPos * 0.44),
  };
}

function drawEcgWave(bpm) {
  const canvas = $('pm-ecg');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  state.ecgPhase += (bpm / 60) * 0.055;
  ctx.strokeStyle = bpm >= 82 ? '#ff8b7d' : bpm >= 70 ? '#f6c86e' : '#65dfb3';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (let x = 0; x < w; x++) {
    const p = ((x / 52) - state.ecgPhase) % 1;
    const q = p < 0 ? p + 1 : p;
    let y = h * 0.55;
    if (q > 0.12 && q < 0.18) y -= 3;
    else if (q >= 0.24 && q < 0.28) y += 4;
    else if (q >= 0.28 && q < 0.33) y -= 11;
    else if (q >= 0.33 && q < 0.38) y += 6;
    else if (q >= 0.46 && q < 0.56) y -= 3.5;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  if (state.pulseTimer) {
    state.ecgRaf = requestAnimationFrame(() => drawEcgWave(state.currentBpm));
  }
}

function stopInspectPulse() {
  clearInterval(state.pulseTimer);
  state.pulseTimer = null;
  cancelAnimationFrame(state.ecgRaf);
  state.ecgRaf = null;
  $('pulse-meter').classList.add('hidden');
  if (scene3d) scene3d.clearAllTremors();
}

function startInspectPulse(side) {
  stopInspectPulse();
  if (!state.roundTellProfile) buildRoundTellProfile();
  const basePos = side === 'left' ? state.roundTellProfile.leftPos : state.roundTellProfile.rightPos;
  const bpm = side === 'left' ? state.roundTellProfile.leftBpm : state.roundTellProfile.rightBpm;
  state.currentBpm = bpm;
  const nervous = basePos >= 64;
  const inDoubt = basePos >= 30 && basePos <= 70;

  $('pulse-meter').classList.remove('hidden');
  $('pm-status-tag').textContent = inDoubt
    ? 'محدوده شک · قابل استناد قطعی نیست!'
    : nervous ? 'ضربان کمی بالاست (یا بلوفه؟)' : 'نبض نسبتاً آرومه (یا خونسرده؟)';

  const moveNeedle = () => {
    const jitter = (Math.random() - 0.5) * 11; // subtle live drift so it feels organic & uncertain
    const pct = Math.max(8, Math.min(92, basePos + jitter));
    $('pm-needle').style.left = `${pct}%`;
  };
  moveNeedle();

  if (scene3d) {
    scene3d.setOpponentMood(nervous ? 'nervous' : 'bluff');
    scene3d.setHandTremor(`opp_${side}`, nervous ? 0.65 : 0.0);
  }

  const beatVol = nervous ? 0.52 : 0.34;
  const intervalMs = Math.round(60000 / bpm);
  sfx.heartbeat(0.04, beatVol);
  state.pulseTimer = setInterval(() => {
    if (state.phase !== 'GUESSING' || state.selectedHand !== side) {
      stopInspectPulse();
      return;
    }
    sfx.heartbeat(0, beatVol);
    moveNeedle();
  }, intervalMs);

  drawEcgWave(bpm);
}

// ==================== CINEMA FX HELPERS ====================
function showSpeech(text, ms = 3000) {
  const box = $('opp-speech');
  $('opp-speech-text').textContent = text;
  box.classList.remove('hidden');
  clearTimeout(showSpeech._t);
  showSpeech._t = setTimeout(() => box.classList.add('hidden'), ms);
}

function showCutIn(caption, ms = 2400) {
  const el = $('reaction-cutin');
  $('cutin-img').src = state.oppChar.img;
  $('cutin-caption').textContent = caption;
  el.classList.remove('hidden');
  clearTimeout(showCutIn._t);
  showCutIn._t = setTimeout(() => el.classList.add('hidden'), ms);
}

function triggerWhipPan(mode, snap = false) {
  const fx = $('whip-pan-fx');
  if (fx) {
    fx.classList.remove('active');
    void fx.offsetWidth;
    fx.classList.add('active');
  }
  sfx.whoosh();
  if (scene3d && mode) scene3d.setModeView(mode, snap);
}

function playEyeStandoff(badgeText, onDone) {
  const el = $('eye-standoff');
  $('eye-opp-img').src = state.oppChar.img;
  $('eye-opp-label').textContent = state.oppChar.name;
  $('eye-me-img').src = state.myChar.img;
  $('eye-me-label').textContent = profile?.name || state.myChar.name;
  $('eye-vs-badge').textContent = badgeText || 'گُل یا پوچ؟!';
  el.classList.remove('hidden');
  sfx.heartbeat(0, 0.9);
  sfx.heartbeat(0.56, 0.95);
  sfx.riser();
  clearTimeout(playEyeStandoff._t);
  playEyeStandoff._t = setTimeout(() => {
    el.classList.add('hidden');
    sfx.tableHit();
    if (scene3d) scene3d.triggerImpact(0.2);
    if (onDone) onDone();
  }, 1280);
}

function pickQuip(kind) {
  const arr = state.oppChar.quips[kind] || ['...'];
  return arr[Math.floor(Math.random() * arr.length)];
}

// ==================== GAMEPLAY HUD, POOCH & SMART 3-CARD DECK ====================
function dealSmartDeck() {
  const shuffled = [...CARD_POOL].sort(() => Math.random() - 0.5);
  state.deck = shuffled.slice(0, 3).map((c) => ({ ...c, used: false }));
}

function syncHud() {
  $('hud-opp-img').src = state.oppChar.img;
  $('hud-opp-name').textContent = state.oppChar.name;
  $('hud-me-img').src = state.myChar.img;
  $('hud-me-name').textContent = profile?.name || state.myChar.name;
  $('hud-opp-score').textContent = toFa(state.oppScore);
  $('hud-me-score').textContent = toFa(state.myScore);
  $('hud-opp-role').textContent = state.holder === 'opp' ? 'گل‌دار' : 'حدس‌زننده';
  $('hud-me-role').textContent = state.holder === 'me' ? 'گل‌دار' : 'حدس‌زننده';

  const isShah = state.myScore >= state.targetScore - 1 || state.oppScore >= state.targetScore - 1;
  $('hud-round-tag').textContent = isShah ? 'شاه‌گل!' : `راند ${toFa(state.round)}`;

  // Pooch counter dots (تعداد پوچز)
  const dotsWrap = $('hud-pooch-dots');
  const usedCount = state.openedHands.length;
  let dotsHtml = '';
  for (let i = 0; i < state.maxPooch; i++) {
    dotsHtml += `<span class="pooch-dot ${i < usedCount ? 'used' : ''}"></span>`;
  }
  dotsWrap.innerHTML = dotsHtml;
  renderCards();
}

function renderCards() {
  const bar = $('cards-bar');
  const isGuessing = state.phase === 'GUESSING';
  const myTurnGuess = isGuessing && state.holder === 'opp';
  const myTurnHide = isGuessing && state.holder === 'me';

  // Only show usable / remaining cards cleanly (no clutter!)
  bar.innerHTML = state.deck.map((c) => {
    if (c.used) return '';
    const canUse =
      (c.id === 'double' && isGuessing && state.multiplier === 1 && state.openedHands.length === 0) ||
      (c.id === 'poochReveal' && myTurnGuess && state.openedHands.length === 0) ||
      (c.id === 'swap' && myTurnHide && state.openedHands.length === 0) ||
      (c.id === 'shield' && isGuessing && !state.shieldActive) ||
      (c.id === 'goldTak' && myTurnGuess && state.openedHands.length === 0 && !state.goldTakActive);
    return `
      <button type="button" class="tactical-card" data-card="${c.id}" ${canUse ? '' : 'disabled'}>
        <span class="tc-name">${c.name}</span>
        <span class="tc-desc">${c.desc}</span>
      </button>
    `;
  }).join('');

  bar.querySelectorAll('.tactical-card').forEach((btn) => {
    btn.onclick = () => {
      const card = state.deck.find((x) => x.id === btn.dataset.card);
      if (!card || card.used) return;
      card.used = true;
      sfx.card();
      sfx.tableHit();
      scene3d.triggerImpact(0.14);
      if (card.id === 'double') {
        state.multiplier = 2;
        showSpeech('اوه! امتیاز این راند رو ۲ برابر کردی؟ قبوله!');
      } else if (card.id === 'poochReveal') {
        const emptyHand = state.golHand === 'left' ? 'right' : 'left';
        state.openedHands.push(emptyHand);
        sync3DHands();
        showCutIn('ای بابا! دست پوچمو رو کردی!');
      } else if (card.id === 'swap') {
        state.golHand = state.golHand === 'left' ? 'right' : 'left';
        scene3d.triggerWiggle('me_left');
        scene3d.triggerWiggle('me_right');
        showSpeech('عه! دستاتو قاطی کردی؟ حواسم هست!');
      } else if (card.id === 'shield') {
        state.shieldActive = true;
        showToast('سپر بلا فعال شد! این راند امتیاز از دست نمی‌دی.');
      } else if (card.id === 'goldTak') {
        state.goldTakActive = true;
        showToast('تک‌گُل طلایی فعال شد! تک‌گل بزنی +۱ امتیاز اضافه می‌گیری.');
      }
      syncHud();
    };
  });
}

function startTimer(sec, onExpire) {
  clearInterval(state.timerInterval);
  state.timerSec = sec;
  const update = () => {
    const mm = String(Math.floor(state.timerSec / 60)).padStart(2, '0');
    const ss = String(state.timerSec % 60).padStart(2, '0');
    $('hud-timer').textContent = toFa(`${mm}:${ss}`);
    $('hud-timer').classList.toggle('urgent', state.timerSec <= 6);
  };
  update();
  state.timerInterval = setInterval(() => {
    if (document.hidden) return;
    state.timerSec = Math.max(0, state.timerSec - 1);
    update();
    if (state.timerSec === 0) {
      clearInterval(state.timerInterval);
      if (onExpire) onExpire();
    }
  }, 1000);
}

function sync3DHands() {
  const isReveal = state.phase === 'RESULT' || state.phase === 'GAME_OVER';
  const oppHolding = state.holder === 'opp';
  const meHolding = state.holder === 'me';
  const hMap = {
    opp_left: {
      open: isReveal || (oppHolding && state.openedHands.includes('left')) || !oppHolding,
      hasGol: oppHolding && state.golHand === 'left' && isReveal,
    },
    opp_right: {
      open: isReveal || (oppHolding && state.openedHands.includes('right')) || !oppHolding,
      hasGol: oppHolding && state.golHand === 'right' && isReveal,
    },
    me_left: {
      open: isReveal || (meHolding && (state.phase === 'HIDING' || state.openedHands.includes('left'))) || !meHolding,
      hasGol: meHolding && state.golHand === 'left',
    },
    me_right: {
      open: isReveal || (meHolding && (state.phase === 'HIDING' || state.openedHands.includes('right'))) || !meHolding,
      hasGol: meHolding && state.golHand === 'right',
    },
  };
  const interactive =
    state.phase === 'HIDING' && meHolding ? 'me'
    : state.phase === 'GUESSING' && oppHolding ? 'opp'
    : null;
  const selKey = state.selectedHand ? `${interactive}_${state.selectedHand}` : null;
  scene3d.updateHands(hMap, interactive, selKey);
}

function startMatch() {
  clearInterval(state.waitInterval);
  const others = CHARACTERS.filter((c) => c.id !== state.myChar.id);
  // Prefer Agha Taghi first since char-taghi.glb is a full sculpted 3D model!
  state.oppChar = others.find((c) => c.id === 'taghi') || others[Math.floor(Math.random() * others.length)];
  scene3d.setOpponentCharacter(state.oppChar.id);
  state.targetScore = state.gameMode === '3v3' ? 9 : state.gameMode === '2v2' ? 7 : 5;
  state.round = 1;
  state.myScore = 0;
  state.oppScore = 0;
  state.holder = Math.random() < 0.5 ? 'me' : 'opp';
  dealSmartDeck();
  showScreen('screen-game');
  startRound();
}

function startRound() {
  clearTimeout(state.botTimeout);
  stopInspectPulse();
  state.phase = 'HIDING';
  state.golHand = null;
  state.openedHands = [];
  state.selectedHand = null;
  state.multiplier = 1;
  state.shieldActive = false;
  state.goldTakActive = false;
  state.roundTellProfile = null;
  $('result-overlay').classList.add('hidden');
  $('more-menu').classList.add('hidden');
  if (scene3d) scene3d.setOpponentMood('idle');
  syncHud();

  if (state.holder === 'me') {
    triggerWhipPan('top_down');
    $('phase-title').textContent = 'گُل رو تو یکی از دست‌ها قایم کن!';
    $('phase-sub').textContent = 'روی دست چپ یا راست خودت روی میز کلیک کن';
    $('action-controls').innerHTML = '';
    sync3DHands();
    startTimer(12, () => {
      state.golHand = Math.random() < 0.5 ? 'left' : 'right';
      confirmHide();
    });
  } else {
    triggerWhipPan('establishing');
    $('phase-title').textContent = `${state.oppChar.name} داره گُل رو قایم می‌کنه...`;
    $('phase-sub').textContent = 'حواست به دست‌ها و نگاهش باشه!';
    $('action-controls').innerHTML = '';
    sync3DHands();
    showCutIn(pickQuip('hide'), 2200);
    startTimer(10);
    state.botTimeout = setTimeout(() => {
      state.golHand = Math.random() < 0.5 ? 'left' : 'right';
      buildRoundTellProfile();
      scene3d.triggerWiggle('opp_left');
      scene3d.triggerWiggle('opp_right');
      enterGuessingPhase();
    }, 2300);
  }
}

function confirmHide() {
  if (!state.golHand) return;
  sfx.hideLock();
  sfx.tableHit();
  scene3d.triggerImpact(0.14);
  state.selectedHand = null;
  enterGuessingPhase();
}

function enterGuessingPhase() {
  state.phase = 'GUESSING';
  state.selectedHand = null;
  syncHud();
  sync3DHands();
  triggerWhipPan('over_shoulder');

  if (state.holder === 'opp') {
    $('phase-title').textContent = 'نوبت حدس توئه! گُل تو کدوم دسته؟';
    $('phase-sub').textContent = 'روی یکی از مشت‌های حریف کلیک کن تا نبضش رو بسنجی';
    $('action-controls').innerHTML = '';
    startTimer(30, () => finishRound('opp', 1, 'وقتت تموم شد! امتیاز به حریف رسید.'));

    state.botTimeout = setTimeout(() => {
      if (state.phase !== 'GUESSING') return;
      const decoy = Math.random() < 0.5 ? 'opp_left' : 'opp_right';
      scene3d.triggerWiggle(decoy);
      showSpeech(pickQuip('bluff'), 2800);
    }, 2600);
  } else {
    $('phase-title').textContent = `${state.oppChar.name} داره به دستات خیره می‌شه...`;
    $('phase-sub').textContent = 'می‌تونی با دکمه بلوف دستت رو تکون بدی و گمراهش کنی!';
    $('action-controls').innerHTML = `<button type="button" id="btn-bluff-now" class="btn-action btn-bluff">تکون دادن دست (بلوف)</button>`;
    $('btn-bluff-now').onclick = () => {
      sfx.handTap();
      const k = Math.random() < 0.5 ? 'me_left' : 'me_right';
      scene3d.triggerWiggle(k);
      showSpeech('ها؟ چرا اون دستت تکون خورد؟!');
    };
    startTimer(20);
    const delay = state.difficulty === 'hard' ? 2900 : 3500;
    state.botTimeout = setTimeout(() => botMakeGuess(), delay);
  }
}

function botMakeGuess() {
  if (state.phase !== 'GUESSING' || state.holder !== 'me') return;
  const closed = ['left', 'right'].filter((h) => !state.openedHands.includes(h));
  const smartChance = state.difficulty === 'hard' ? 0.6 : state.difficulty === 'medium' ? 0.5 : 0.4;
  const pickGol = Math.random() < smartChance;
  const guess = pickGol && closed.includes(state.golHand) ? state.golHand : closed[Math.floor(Math.random() * closed.length)];
  const sayGol = closed.length === 1 || Math.random() < 0.64;

  if (sayGol) {
    clearInterval(state.timerInterval);
    const badge = state.openedHands.length === 0 ? 'تک گُل حریف؟!' : 'گُل یا پوچ؟!';
    playEyeStandoff(badge, () => {
      if (guess === state.golHand) {
        const isTak = state.openedHands.length === 0;
        finishRound('opp', (isTak ? 2 : 1) * state.multiplier, `${state.oppChar.name} دقیقاً گُل رو پیدا کرد!`);
      } else {
        finishRound('me', 1 * state.multiplier, `${state.oppChar.name} اشتباه حدس زد! گُل دست تو موند!`);
      }
    });
  } else {
    if (guess !== state.golHand) {
      sfx.pooch();
      sfx.tableHit();
      scene3d.triggerImpact(0.12);
      state.openedHands.push(guess);
      syncHud();
      sync3DHands();
      showSpeech('این یکی پوچ بود! پس گُل تو اون یکی دسته!');
      state.botTimeout = setTimeout(() => botMakeGuess(), 2100);
    } else {
      finishRound('me', 1 * state.multiplier, `${state.oppChar.name} گُل رو پوچ اعلام کرد و سوخت!`);
    }
  }
}

function handleHandClick(handKey) {
  const side = handKey.endsWith('left') ? 'left' : 'right';
  if (state.phase === 'HIDING' && state.holder === 'me' && handKey.startsWith('me_')) {
    sfx.handTap();
    state.golHand = side;
    state.selectedHand = side;
    sync3DHands();
    $('phase-title').textContent = side === 'left' ? 'گُل توی دست چپت قرار گرفت!' : 'گُل توی دست راستت قرار گرفت!';
    $('phase-sub').textContent = 'اگه مطمئنی، دکمه تأیید رو بزن تا مشتت بسته بشه';
    $('action-controls').innerHTML = `<button type="button" id="btn-confirm-3d" class="btn-action btn-gol">قایم کردم، شروع کن!</button>`;
    $('btn-confirm-3d').onclick = () => confirmHide();
  } else if (state.phase === 'GUESSING' && state.holder === 'opp' && handKey.startsWith('opp_')) {
    if (state.openedHands.includes(side)) return;
    sfx.handTap();
    state.selectedHand = side;
    sync3DHands();
    scene3d.setModeView(side === 'left' ? 'zoom_opp_left' : 'zoom_opp_right');
    startInspectPulse(side);
    const outOfPooch = state.openedHands.length >= state.maxPooch;
    $('phase-title').textContent = side === 'left' ? 'دست چپ حریف رو انتخاب کردی' : 'دست راست حریف رو انتخاب کردی';
    $('phase-sub').textContent = outOfPooch ? 'تعداد پوچز‌هات تموم شده — باید بگی گُل!' : 'نوار نبضش رو ببین (حواست به محدوده شک باشه!)';
    $('action-controls').innerHTML = `
      <button type="button" id="btn-pick-gol" class="btn-action btn-gol">گُله!</button>
      ${outOfPooch ? '' : '<button type="button" id="btn-pick-pooch" class="btn-action btn-pooch">پوچه!</button>'}
      <button type="button" id="btn-pick-cancel" class="btn-action btn-cancel">انصراف</button>
    `;
    $('btn-pick-gol').onclick = () => {
      stopInspectPulse();
      clearInterval(state.timerInterval);
      $('action-controls').innerHTML = '';
      const isTak = state.openedHands.length === 0;
      const isShah = state.myScore >= state.targetScore - 1 || state.oppScore >= state.targetScore - 1;
      const badge = isShah ? 'شاه‌گُل!' : isTak ? 'تک گُل!' : 'گُل یا پوچ؟!';
      playEyeStandoff(badge, () => {
        if (side === state.golHand) {
          const bonus = isTak && state.goldTakActive ? 1 : 0;
          const pts = ((isTak ? 2 : 1) + bonus) * state.multiplier;
          if (isTak && profile) { profile.takGols = (profile.takGols || 0) + 1; saveProfile(profile); }
          finishRound('me', pts, isTak ? `تک گُل زدی! ${toFa(pts)} امتیاز شیرین گرفتی!` : 'گُل رو پیدا کردی و امتیاز گرفتی!');
        } else {
          finishRound('opp', 1 * state.multiplier, 'اوه! خالی بود! حریف امتیاز این راند رو گرفت.');
        }
      });
    };
    if ($('btn-pick-pooch')) {
      $('btn-pick-pooch').onclick = () => {
        stopInspectPulse();
        sfx.tableHit();
        scene3d.triggerImpact(0.14);
        if (side !== state.golHand) {
          sfx.pooch();
          state.openedHands.push(side);
          state.selectedHand = null;
          scene3d.setOpponentMood('nervous');
          scene3d.setModeView('over_shoulder');
          syncHud();
          sync3DHands();
          showCutIn('ای وای! این یکی پوچ بود!', 2000);
          $('phase-title').textContent = 'آفرین! پوچ بود! حالا دست دیگه رو بزن';
          $('action-controls').innerHTML = '';
        } else {
          finishRound('opp', 1 * state.multiplier, 'ای داد! گُل تو همین دست بود و پوچ گفتی!');
        }
      };
    }
    $('btn-pick-cancel').onclick = () => {
      stopInspectPulse();
      sfx.click();
      state.selectedHand = null;
      scene3d.setOpponentMood('idle');
      scene3d.setModeView('over_shoulder');
      sync3DHands();
      $('action-controls').innerHTML = '';
    };
  }
}

function finishRound(winner, pts, desc) {
  stopInspectPulse();
  clearInterval(state.timerInterval);
  clearTimeout(state.botTimeout);
  state.phase = 'RESULT';
  state.selectedHand = null;

  let finalPts = pts;
  let finalDesc = desc;
  if (winner === 'opp' && state.shieldActive) {
    finalPts = 0;
    finalDesc = 'سپر بلا نجاتت داد! حریف امتیازی نگرفت.';
  }

  if (winner === 'me') state.myScore += finalPts;
  else state.oppScore += finalPts;

  syncHud();
  sync3DHands();
  scene3d.setOpponentMood(winner === 'me' ? 'lose' : 'win');
  scene3d.setModeView('establishing');

  const isOver = state.myScore >= state.targetScore || state.oppScore >= state.targetScore;
  if (isOver) {
    state.phase = 'GAME_OVER';
    if (profile) {
      const iWon = state.myScore >= state.targetScore;
      profile.wins = (profile.wins || 0) + (iWon ? 1 : 0);
      profile.losses = (profile.losses || 0) + (iWon ? 0 : 1);
      profile.history = [
        { opp: state.oppChar.name, myScore: state.myScore, oppScore: state.oppScore, win: iWon, mode: state.gameMode },
        ...(profile.history || []).slice(0, 14),
      ];
      saveProfile(profile);
    }
  }

  if (winner === 'me') sfx.win();
  else sfx.lose();

  showCutIn(pickQuip(winner === 'me' ? 'lose' : 'win'), 2400);

  setTimeout(() => {
    $('res-char-img').src = winner === 'me' ? state.myChar.img : state.oppChar.img;
    $('res-title').textContent = isOver
      ? (state.myScore >= state.targetScore ? 'قهرمان میز شدی!' : `${state.oppChar.name} بُرد!`)
      : (winner === 'me' ? 'دست خوش!' : 'نشد که بشه!');
    $('res-sub').textContent = finalDesc;
    $('res-score-line').textContent = `شما ${toFa(state.myScore)} — ${toFa(state.oppScore)} ${state.oppChar.name}`;
    $('btn-res-continue').textContent = isOver ? 'بازگشت به منو' : 'راند بعدی';
    $('result-overlay').classList.remove('hidden');
  }, 950);
}

// ==================== WAITING ROOM ROULETTE ====================
function openWaitingRoom(customCode = null) {
  showScreen('screen-waiting');
  $('wait-me-img').src = state.myChar.img;
  $('wait-me-name').textContent = profile?.name || state.myChar.name;
  $('wait-room-code').textContent = customCode || `GYP-${Math.floor(1000 + Math.random() * 9000)}`;

  const pool = CHARACTERS.filter((c) => c.id !== state.myChar.id);
  let idx = 0;
  clearInterval(state.waitInterval);
  state.waitInterval = setInterval(() => {
    const c = pool[idx % pool.length];
    $('wait-opp-img').src = c.img;
    $('wait-opp-name').textContent = `${c.name}...`;
    idx++;
  }, 190);
}

// ==================== PROFILE MODAL ====================
function openProfileModal() {
  if (!profile) return;
  let draftChar = profile.charId || 'morteza';
  $('profile-name-input').value = profile.name || '';
  const redraw = () => renderCharSelector('profile-char-grid', draftChar, (id) => { draftChar = id; redraw(); });
  redraw();

  $('profile-stats-row').innerHTML = `
    <span class="stat-chip">برد: ${toFa(profile.wins || 0)}</span>
    <span class="stat-chip">باخت: ${toFa(profile.losses || 0)}</span>
    <span class="stat-chip">تک‌گل: ${toFa(profile.takGols || 0)}</span>
  `;
  const hist = profile.history || [];
  $('profile-history-list').innerHTML = hist.length
    ? hist.map((h) => `
        <div class="history-item ${h.win ? 'win' : 'lose'}">
          <span>${h.win ? 'برد' : 'باخت'} مقابل ${h.opp} (${h.mode})</span>
          <strong>${toFa(h.myScore)} - ${toFa(h.oppScore)}</strong>
        </div>
      `).join('')
    : '<div style="opacity:0.6;text-align:center;">هنوز بازی ثبت نشده!</div>';

  $('modal-profile').classList.remove('hidden');
  $('btn-profile-save').onclick = () => {
    sfx.click();
    profile.name = $('profile-name-input').value.trim() || 'بازیکن';
    profile.charId = draftChar;
    saveProfile(profile);
    syncHomeProfile();
    $('modal-profile').classList.add('hidden');
    showToast('پروفایل ذخیره شد!');
  };
}

// Merge any user-customized character names/traits/quips saved from the 3D Character Studio (editor.html)!
function applyCustomRosterMetadata() {
  const custom = loadRosterConfig();
  CHARACTERS.forEach((c) => {
    const ov = custom[c.id];
    if (!ov) return;
    if (ov.name && ov.name.trim()) c.name = ov.name.trim();
    if (ov.trait && ov.trait.trim()) c.trait = ov.trait.trim();
    if (ov.quip && ov.quip.trim()) c.quips.bluff = [ov.quip.trim(), ...c.quips.bluff];
  });
}

// ==================== INIT & EVENT WIRING ====================
window.addEventListener('DOMContentLoaded', () => {
  applyCustomRosterMetadata();
  scene3d = new GolYaPoochScene3D($('scene-canvas'), handleHandClick);
  scene3d.setOpponentCharacter('taghi');

  // Auto-pause audio & 3D render when app goes to background (just like 2D!)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (scene3d) scene3d.paused = true;
      sfx.suspend();
    } else {
      if (scene3d) scene3d.paused = false;
      sfx.resume();
    }
  });

  // 1. Splash loading animation -> First-Time Setup OR Main Home
  let pct = 15;
  const splashTimer = setInterval(() => {
    pct = Math.min(100, pct + 22);
    $('splash-bar-fill').style.width = `${pct}%`;
    if (pct >= 100) {
      clearInterval(splashTimer);
      setTimeout(() => {
        if (!profile) {
          let setupChar = 'morteza';
          const redraw = () => renderCharSelector('setup-char-grid', setupChar, (id) => { setupChar = id; redraw(); });
          redraw();
          showScreen('screen-setup');
          $('btn-setup-save').onclick = () => {
            sfx.click();
            const nm = $('setup-name-input').value.trim() || 'حاج مرتضی';
            profile = { name: nm, charId: setupChar, wins: 0, losses: 0, takGols: 0, history: [] };
            saveProfile(profile);
            showScreen('screen-home');
          };
        } else {
          showScreen('screen-home');
        }
      }, 280);
    }
  }, 180);

  // Home Buttons
  $('btn-home-play').onclick = () => { sfx.click(); showScreen('screen-modes'); };
  $('btn-home-join').onclick = () => { sfx.click(); $('modal-join-code').classList.remove('hidden'); };
  $('btn-home-history').onclick = () => { sfx.click(); openProfileModal(); };
  $('btn-open-profile').onclick = () => { sfx.click(); openProfileModal(); };
  $('btn-home-settings').onclick = () => { sfx.click(); openProfileModal(); };
  $('btn-profile-close').onclick = () => { sfx.click(); $('modal-profile').classList.add('hidden'); };

  // Join by Code Modal
  $('btn-join-cancel').onclick = () => { sfx.click(); $('modal-join-code').classList.add('hidden'); };
  $('btn-join-submit').onclick = () => {
    sfx.click();
    const code = $('join-code-input').value.trim().toUpperCase() || 'GYP-4821';
    $('modal-join-code').classList.add('hidden');
    openWaitingRoom(code);
  };

  // Mode Select Screen (Online / Bot Tabs)
  $('btn-modes-back').onclick = () => { sfx.click(); showScreen('screen-home'); };
  $('mode-tabs').querySelectorAll('.mode-tab').forEach((t) => {
    t.onclick = () => {
      sfx.click();
      $('mode-tabs').querySelectorAll('.mode-tab').forEach((x) => x.classList.remove('active'));
      t.classList.add('active');
      state.modeTab = t.dataset.tab;
    };
  });
  document.querySelectorAll('.mode-card').forEach((card) => {
    card.onclick = () => {
      sfx.click();
      state.gameMode = card.dataset.mode;
      if (state.modeTab === 'bot') {
        $('modal-bot-diff').classList.remove('hidden');
      } else {
        openWaitingRoom();
      }
    };
  });

  // Bot Difficulty Modal
  document.querySelectorAll('.diff-choice').forEach((b) => {
    b.onclick = () => {
      sfx.click();
      state.difficulty = b.dataset.diff;
      $('modal-bot-diff').classList.add('hidden');
      startMatch();
    };
  });
  $('btn-close-diff').onclick = () => { sfx.click(); $('modal-bot-diff').classList.add('hidden'); };

  // Waiting Room Buttons
  $('btn-wait-back').onclick = () => {
    sfx.click();
    clearInterval(state.waitInterval);
    showScreen('screen-modes');
  };
  $('btn-copy-code').onclick = () => {
    sfx.click();
    navigator.clipboard?.writeText($('wait-room-code').textContent).catch(() => {});
    showToast('کد اتاق کپی شد!');
  };
  $('btn-wait-switch-bot').onclick = () => {
    sfx.click();
    clearInterval(state.waitInterval);
    $('modal-bot-diff').classList.remove('hidden');
  };

  // Unlock real Persian BGM on first user tap/click (browser autoplay policy)
  const unlockBgm = () => {
    if (sfx.enabled && sfx.bgmKey) sfx.playBgm(sfx.bgmKey);
    window.removeEventListener('pointerdown', unlockBgm);
  };
  window.addEventListener('pointerdown', unlockBgm, { passive: true });

  // In-Game Top Tools
  const toggleSound = () => {
    sfx.setEnabled(!sfx.enabled);
    const ico = sfx.enabled ? '🔊' : '🔇';
    $('btn-sound-3d').textContent = ico;
    $('btn-home-sound').textContent = ico;
    if (sfx.enabled) sfx.click();
  };
  $('btn-sound-3d').onclick = toggleSound;
  $('btn-home-sound').onclick = toggleSound;

  $('btn-more-3d').onclick = () => {
    sfx.click();
    $('more-menu').classList.toggle('hidden');
  };
  $('btn-report-opp').onclick = () => {
    sfx.click();
    $('more-menu').classList.add('hidden');
    showToast('خیالت تخت، گزارشت ثبت شد و پیگیری می‌شه!');
  };

  $('btn-res-continue').onclick = () => {
    sfx.click();
    if (state.phase === 'GAME_OVER') {
      $('result-overlay').classList.add('hidden');
      showScreen('screen-home');
      return;
    }
    state.round += 1;
    state.holder = state.holder === 'me' ? 'opp' : 'me';
    startRound();
  };

  $('btn-exit-3d').onclick = () => {
    stopInspectPulse();
    sfx.click();
    clearInterval(state.timerInterval);
    clearTimeout(state.botTimeout);
    $('result-overlay').classList.add('hidden');
    $('more-menu').classList.add('hidden');
    showScreen('screen-home');
  };
});
