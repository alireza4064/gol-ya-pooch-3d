// Complete Playable 3D Cinematic Gol ya Pooch Engine (Iranian Qahveh-Khaneh Edition)
import { GolYaPoochScene3D } from './scene3d.js';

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

// Lightweight Web Audio Persian SFX (works 100% standalone & offline!)
class Sfx3D {
  constructor() {
    this.enabled = true;
    this.ctx = null;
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
  hideLock() { this.tone(440, 0.14, 'triangle', 0.14, 0); this.tone(587.3, 0.2, 'triangle', 0.16, 0.09); }
  pooch() { this.tone(360, 0.09, 'sine', 0.16, 0, 620); this.tone(784, 0.16, 'triangle', 0.14, 0.07); }
  win() {
    [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => this.tone(n, 0.22, 'triangle', 0.15, i * 0.08));
  }
  lose() {
    this.tone(349, 0.18, 'sawtooth', 0.08, 0, 310);
    this.tone(293, 0.35, 'sawtooth', 0.09, 0.18, 220);
  }
  card() { this.tone(620, 0.12, 'triangle', 0.14, 0, 920); }
  tableHit() {
    // Punchy wooden table thump (ضربه روی میز)
    this.tone(118, 0.15, 'sine', 0.34, 0, 44);
    this.tone(240, 0.08, 'triangle', 0.16, 0, 72);
  }
  whoosh() {
    // Fast camera whip-pan air whoosh (ووش دوربین)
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
    gn.gain.linearRampToValueAtTime(0.26, c.currentTime + 0.08);
    gn.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.24);
    src.connect(flt);
    flt.connect(gn);
    gn.connect(c.destination);
    src.start();
  }
  heartbeat(delay = 0, vol = 1.0) {
    // Deep cinematic "lub-dub" heartbeat (ضربان قلب)
    this.tone(68, 0.14, 'sine', 0.32 * vol, delay, 36);
    this.tone(58, 0.16, 'sine', 0.24 * vol, delay + 0.18, 32);
  }
  riser() {
    // Suspense tension swell (اوج)
    this.tone(130, 1.25, 'sawtooth', 0.055, 0.05, 390);
    this.tone(195, 1.25, 'triangle', 0.075, 0.05, 585);
  }
}

const $ = (id) => document.getElementById(id);
const toFa = (v) => String(v).replace(/[0-9]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);

const sfx = new Sfx3D();
let scene3d = null;

// Game State
const state = {
  myChar: CHARACTERS[1], // Default: Haj Morteza
  oppChar: CHARACTERS[0], // Default: Agha Taghi
  difficulty: 'easy',
  targetScore: 5,
  round: 1,
  myScore: 0,
  oppScore: 0,
  holder: 'opp', // 'me' | 'opp'
  phase: 'LOBBY', // 'LOBBY' | 'HIDING' | 'GUESSING' | 'RESULT' | 'GAME_OVER'
  golHand: null, // 'left' | 'right'
  openedHands: [], // ['left']
  selectedHand: null, // 'left' | 'right'
  multiplier: 1,
  cards: { double: 1, poochReveal: 1, swap: 1 },
  timerSec: 30,
  timerInterval: null,
  botTimeout: null,
  pulseTimer: null,
  roundTellProfile: null, // { leftBpm, rightBpm, leftNervous, rightNervous }
};

function buildRoundTellProfile() {
  // Subtle psychological pulse tell: NOT 100% obvious — opponent can keep a poker face or bluff!
  const honestChance = state.difficulty === 'hard' ? 0.6 : 0.74;
  const isHonest = Math.random() < honestChance;
  const isDecoyBluff = !isHonest && Math.random() < 0.45;
  const calmBpm = () => 60 + Math.floor(Math.random() * 9);    // 60–68 BPM (calm)
  const tenseBpm = () => 82 + Math.floor(Math.random() * 11);  // 82–92 BPM (subtly elevated!)

  let leftBpm = calmBpm();
  let rightBpm = calmBpm();
  if (isHonest) {
    if (state.golHand === 'left') leftBpm = tenseBpm();
    else rightBpm = tenseBpm();
  } else if (isDecoyBluff) {
    // Opponent fakes nervousness on the empty hand!
    if (state.golHand === 'left') rightBpm = tenseBpm();
    else leftBpm = tenseBpm();
  }
  state.roundTellProfile = {
    leftBpm,
    rightBpm,
    leftNervous: leftBpm >= 80,
    rightNervous: rightBpm >= 80,
  };
}

function stopInspectPulse() {
  clearInterval(state.pulseTimer);
  state.pulseTimer = null;
  if (scene3d) {
    scene3d.clearAllTremors();
  }
}

function startInspectPulse(side) {
  stopInspectPulse();
  if (!state.roundTellProfile) buildRoundTellProfile();
  const bpm = side === 'left' ? state.roundTellProfile.leftBpm : state.roundTellProfile.rightBpm;
  const nervous = side === 'left' ? state.roundTellProfile.leftNervous : state.roundTellProfile.rightNervous;
  const intervalMs = Math.round(60000 / bpm);

  // Subtle visual tell on the real 3D character + tiny knuckle micro-tremor (not obvious!)
  if (scene3d) {
    scene3d.setOpponentMood(nervous ? 'nervous' : 'bluff');
    scene3d.setHandTremor(`opp_${side}`, nervous ? 0.65 : 0.0);
  }

  // Quiet atmospheric heartbeat loop while inspecting the opponent's fist
  const beatVol = nervous ? 0.56 : 0.36;
  sfx.heartbeat(0.05, beatVol);
  state.pulseTimer = setInterval(() => {
    if (state.phase !== 'GUESSING' || state.selectedHand !== side) {
      stopInspectPulse();
      return;
    }
    sfx.heartbeat(0, beatVol);
  }, intervalMs);
}

function renderCharGrid() {
  const grid = $('char-grid');
  grid.innerHTML = CHARACTERS.map((c) => `
    <div class="char-card ${state.myChar.id === c.id ? 'selected' : ''}" data-char="${c.id}">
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
      state.myChar = CHARACTERS.find((c) => c.id === el.dataset.char) || CHARACTERS[0];
      renderCharGrid();
    };
  });
}

function showSpeech(text, ms = 3200) {
  const box = $('opp-speech');
  $('opp-speech-text').textContent = text;
  box.classList.remove('hidden');
  clearTimeout(showSpeech._t);
  showSpeech._t = setTimeout(() => box.classList.add('hidden'), ms);
}

function showCutIn(caption, ms = 2600) {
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
  if (!el) {
    if (onDone) onDone();
    return;
  }
  $('eye-opp-img').src = state.oppChar.img;
  $('eye-opp-label').textContent = state.oppChar.name;
  $('eye-me-img').src = state.myChar.img;
  $('eye-me-label').textContent = state.myChar.name;
  $('eye-vs-badge').textContent = badgeText || 'گُل یا پوچ؟!';
  el.classList.remove('hidden');

  // Double heartbeat + tension riser (ضربان قلب + اوج)
  sfx.heartbeat(0);
  sfx.heartbeat(0.58);
  sfx.riser();

  clearTimeout(playEyeStandoff._t);
  playEyeStandoff._t = setTimeout(() => {
    el.classList.add('hidden');
    sfx.tableHit();
    if (scene3d) scene3d.triggerImpact(0.2);
    if (onDone) onDone();
  }, 1320);
}

function pickQuip(kind) {
  const arr = state.oppChar.quips[kind] || ['...'];
  return arr[Math.floor(Math.random() * arr.length)];
}

function syncHud() {
  $('hud-opp-img').src = state.oppChar.img;
  $('hud-opp-name').textContent = state.oppChar.name;
  $('hud-me-img').src = state.myChar.img;
  $('hud-me-name').textContent = state.myChar.name;
  $('hud-opp-score').textContent = toFa(state.oppScore);
  $('hud-me-score').textContent = toFa(state.myScore);
  $('hud-opp-role').textContent = state.holder === 'opp' ? 'گل‌دار' : 'حدس‌زننده';
  $('hud-me-role').textContent = state.holder === 'me' ? 'گل‌دار' : 'حدس‌زننده';
  const isShah = state.myScore >= state.targetScore - 1 || state.oppScore >= state.targetScore - 1;
  $('hud-round-tag').textContent = isShah ? 'شاه‌گل!' : `راند ${toFa(state.round)}`;
  renderCards();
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
    state.timerSec = Math.max(0, state.timerSec - 1);
    update();
    if (state.timerSec === 0) {
      clearInterval(state.timerInterval);
      if (onExpire) onExpire();
    }
  }, 1000);
}

function renderCards() {
  const bar = $('cards-bar');
  const canDouble = state.phase === 'GUESSING' && state.cards.double > 0 && state.multiplier === 1 && state.openedHands.length === 0;
  const canReveal = state.phase === 'GUESSING' && state.holder === 'opp' && state.cards.poochReveal > 0 && state.openedHands.length === 0;
  const canSwap = state.phase === 'GUESSING' && state.holder === 'me' && state.cards.swap > 0 && state.openedHands.length === 0;

  bar.innerHTML = `
    <button type="button" class="tactical-card" id="card-double" ${canDouble ? '' : 'disabled'}>
      <span class="tc-name">دوبل ۲× (${toFa(state.cards.double)})</span>
      <span class="tc-desc">امتیاز این راند ۲ برابر</span>
    </button>
    <button type="button" class="tactical-card" id="card-reveal" ${canReveal ? '' : 'disabled'}>
      <span class="tc-name">جفت پوچ (${toFa(state.cards.poochReveal)})</span>
      <span class="tc-desc">یک دست پوچ رو می‌کنه</span>
    </button>
    <button type="button" class="tactical-card" id="card-swap" ${canSwap ? '' : 'disabled'}>
      <span class="tc-name">فریب (${toFa(state.cards.swap)})</span>
      <span class="tc-desc">جابه‌جایی مخفی گل</span>
    </button>
  `;

  $('card-double').onclick = () => {
    if (!canDouble) return;
    sfx.card();
    sfx.tableHit();
    scene3d.triggerImpact(0.15);
    state.cards.double--;
    state.multiplier = 2;
    showSpeech('اوه! راند رو ۲ برابر کردی؟ قبوله!');
    renderCards();
  };
  $('card-reveal').onclick = () => {
    if (!canReveal) return;
    sfx.card();
    sfx.tableHit();
    scene3d.triggerImpact(0.16);
    state.cards.poochReveal--;
    const emptyHand = state.golHand === 'left' ? 'right' : 'left';
    state.openedHands.push(emptyHand);
    sync3DHands();
    showCutIn('ای بابا! دست پوچمو رو کردی!');
    renderCards();
  };
  $('card-swap').onclick = () => {
    if (!canSwap) return;
    sfx.card();
    sfx.tableHit();
    scene3d.triggerImpact(0.12);
    state.cards.swap--;
    state.golHand = state.golHand === 'left' ? 'right' : 'left';
    scene3d.triggerWiggle('me_left');
    scene3d.triggerWiggle('me_right');
    showSpeech('عه! دستاتو قاطی کردی؟ حواسم هست!');
    renderCards();
  };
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

function startRound() {
  clearTimeout(state.botTimeout);
  stopInspectPulse();
  state.phase = 'HIDING';
  state.golHand = null;
  state.openedHands = [];
  state.selectedHand = null;
  state.multiplier = 1;
  state.roundTellProfile = null;
  if (scene3d) scene3d.setOpponentMood('idle');
  $('result-overlay').classList.add('hidden');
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
    showCutIn(pickQuip('hide'), 2400);
    startTimer(10);
    state.botTimeout = setTimeout(() => {
      state.golHand = Math.random() < 0.5 ? 'left' : 'right';
      buildRoundTellProfile();
      scene3d.triggerWiggle('opp_left');
      scene3d.triggerWiggle('opp_right');
      enterGuessingPhase();
    }, 2400);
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
    $('phase-sub').textContent = 'روی یکی از مشت‌های حریف روی میز کلیک کن';
    $('action-controls').innerHTML = '';
    startTimer(30, () => finishRound('opp', 1, 'وقتت تموم شد! امتیاز به حریف رسید.'));

    // Opponent randomly wiggles a hand to bluff!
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
    // Bot thinks & guesses with suspense!
    state.botTimeout = setTimeout(() => botMakeGuess(), state.difficulty === 'hard' ? 2800 : 3400);
  }
}

function botMakeGuess() {
  if (state.phase !== 'GUESSING' || state.holder !== 'me') return;
  const closed = ['left', 'right'].filter((h) => !state.openedHands.includes(h));
  const smartChance = state.difficulty === 'hard' ? 0.58 : 0.45;
  const pickGol = Math.random() < smartChance;
  const guess = pickGol && closed.includes(state.golHand) ? state.golHand : closed[Math.floor(Math.random() * closed.length)];
  const sayGol = closed.length === 1 || Math.random() < 0.65;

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
    // Bot guessed Pooch
    if (guess !== state.golHand) {
      sfx.pooch();
      sfx.tableHit();
      scene3d.triggerImpact(0.12);
      state.openedHands.push(guess);
      sync3DHands();
      showSpeech('این یکی پوچ بود! پس گُل تو اون یکی دسته!');
      state.botTimeout = setTimeout(() => botMakeGuess(), 1800);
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
    const outOfPooch = state.openedHands.length >= 1;
    $('phase-title').textContent = side === 'left' ? 'دست چپ حریف رو انتخاب کردی' : 'دست راست حریف رو انتخاب کردی';
    $('phase-sub').textContent = outOfPooch ? 'فقط همین یک دست مونده — باید بگی گُل!' : 'خوب گوش بده به ضربان قلبش و به نگاهش دقت کن... گُله یا پوچ؟';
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
          finishRound('me', (isTak ? 2 : 1) * state.multiplier, isTak ? 'تک گُل زدی! ۲ امتیاز شیرین گرفتی!' : 'گُل رو پیدا کردی و امتیاز گرفتی!');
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
          sync3DHands();
          renderCards();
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
  if (winner === 'me') state.myScore += pts;
  else state.oppScore += pts;

  syncHud();
  sync3DHands();
  scene3d.setOpponentMood(winner === 'me' ? 'lose' : 'win');
  scene3d.setModeView('establishing');

  const isOver = state.myScore >= state.targetScore || state.oppScore >= state.targetScore;
  if (isOver) state.phase = 'GAME_OVER';

  if (winner === 'me') sfx.win();
  else sfx.lose();

  showCutIn(pickQuip(winner === 'me' ? 'lose' : 'win'), 2600);

  setTimeout(() => {
    $('res-char-img').src = winner === 'me' ? state.myChar.img : state.oppChar.img;
    $('res-title').textContent = isOver
      ? (state.myScore >= state.targetScore ? 'قهرمان میز شدی!' : `${state.oppChar.name} بُرد!`)
      : (winner === 'me' ? 'دست خوش!' : 'نشد که بشه!');
    $('res-sub').textContent = desc;
    $('res-score-line').textContent = `شما ${toFa(state.myScore)} — ${toFa(state.oppScore)} ${state.oppChar.name}`;
    $('btn-res-continue').textContent = isOver ? 'بازی جدید' : 'راند بعدی';
    $('result-overlay').classList.remove('hidden');
  }, 950);
}

// ==================== INIT ====================
window.addEventListener('DOMContentLoaded', () => {
  scene3d = new GolYaPoochScene3D($('scene-canvas'), handleHandClick);
  renderCharGrid();

  $('diff-group').querySelectorAll('.seg-btn').forEach((b) => {
    b.onclick = () => {
      sfx.click();
      $('diff-group').querySelectorAll('.seg-btn').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      state.difficulty = b.dataset.diff;
    };
  });
  $('score-group').querySelectorAll('.seg-btn').forEach((b) => {
    b.onclick = () => {
      sfx.click();
      $('score-group').querySelectorAll('.seg-btn').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      state.targetScore = Number(b.dataset.score);
    };
  });

  $('btn-start-3d').onclick = () => {
    sfx.click();
    const others = CHARACTERS.filter((c) => c.id !== state.myChar.id);
    state.oppChar = others[Math.floor(Math.random() * others.length)];
    scene3d.setOpponentCharacter(state.oppChar.id);
    state.round = 1;
    state.myScore = 0;
    state.oppScore = 0;
    state.holder = Math.random() < 0.5 ? 'me' : 'opp';
    state.cards = { double: 1, poochReveal: 1, swap: 1 };
    $('screen-lobby').classList.add('hidden');
    $('screen-game').classList.remove('hidden');
    startRound();
  };

  $('btn-res-continue').onclick = () => {
    sfx.click();
    if (state.phase === 'GAME_OVER') {
      $('result-overlay').classList.add('hidden');
      $('screen-game').classList.add('hidden');
      $('screen-lobby').classList.remove('hidden');
      return;
    }
    state.round += 1;
    state.holder = state.holder === 'me' ? 'opp' : 'me';
    startRound();
  };

  $('btn-sound-3d').onclick = () => {
    sfx.enabled = !sfx.enabled;
    $('btn-sound-3d').textContent = sfx.enabled ? '🔊' : '🔇';
    if (sfx.enabled) sfx.click();
  };

  $('btn-exit-3d').onclick = () => {
    stopInspectPulse();
    sfx.click();
    clearInterval(state.timerInterval);
    clearTimeout(state.botTimeout);
    $('screen-game').classList.add('hidden');
    $('result-overlay').classList.add('hidden');
    $('screen-lobby').classList.remove('hidden');
  };
});
