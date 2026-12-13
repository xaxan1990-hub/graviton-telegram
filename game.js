const ADSGRAM_REWARDED_BLOCK_ID = "65206";
const ADSGRAM_INTERSTITIAL_BLOCK_ID = "int-65207";
const ADSGRAM_DEBUG = false; // true — только для тестового режима AdsGram
const BOT_APP_URL = "https://t.me/graviton_merge_bot/play";

(() => {
  'use strict';

  /* ==========================================================================
     Constants & content
     ========================================================================== */

  const TAU = Math.PI * 2;
  const WORLD = Object.freeze({ width: 600, height: 920 });
  const GLASS = Object.freeze({ x: 28, y: 22, w: 544, h: 876, radius: 30 });
  const INNER = Object.freeze({ x: 40, y: 34, w: 520, h: 852, radius: 24 });
  const LINE_Y = 154;
  const DANGER_LIMIT = 2.5;
  const COMBO_WINDOW = 1400;
  const COMBO_DISPLAY_TIME = 1700;
  const FIXED_STEP = 1 / 120;
  const MAX_STEPS = 8;
  const GRAVITY = 1500;
  const WALL_RESTITUTION = 0.16;
  const BODY_RESTITUTION = 0.1;
  const INTERSTITIAL_COOLDOWN = 180 * 1000;
  const PRACTICE_AD_DELAY = 1000;
  const TAP_MAX_MOVE = 12;
  const TAP_MAX_DURATION = 300;
  const TAP_DROP_DELAY = 0.12;
  const MAX_PARTICLES = 520;
  const UI_FONT = '"Segoe UI", "Trebuchet MS", system-ui, -apple-system, sans-serif';

  const STORAGE_KEYS = Object.freeze({
    best: 'graviton.telegram.bestScore.v1',
    sound: 'graviton.telegram.sound.v1',
    lastInterstitial: 'graviton.telegram.lastInterstitialAt.v1'
  });

  const TELEGRAM_CLOUD_KEYS = Object.freeze({
    best: 'graviton_best_score_v1'
  });

  const LEVELS = [
    {
      r: 17,
      ru: 'Астероид',
      en: 'Asteroid',
      face: 'worried',
      light: '#f8ead7',
      mid: '#a99a8d',
      dark: '#585263',
      edge: '#3d3748',
      accent: '#ffd4a1',
      glow: 'rgba(255, 192, 127, 0.24)'
    },
    {
      r: 24,
      ru: 'Луна',
      en: 'Moon',
      face: 'sleepy',
      light: '#fbfcff',
      mid: '#c9cede',
      dark: '#777f9e',
      edge: '#4a506c',
      accent: '#f1f5ff',
      glow: 'rgba(161, 191, 255, 0.26)'
    },
    {
      r: 32,
      ru: 'Меркурий',
      en: 'Mercury',
      face: 'determined',
      light: '#ffe4c2',
      mid: '#bd9275',
      dark: '#6c5255',
      edge: '#4b373d',
      accent: '#ffce93',
      glow: 'rgba(255, 173, 111, 0.24)'
    },
    {
      r: 41,
      ru: 'Венера',
      en: 'Venus',
      face: 'joyful',
      light: '#fff3b4',
      mid: '#efb55f',
      dark: '#b65f3e',
      edge: '#7d4033',
      accent: '#ffe8a2',
      glow: 'rgba(255, 190, 93, 0.3)'
    },
    {
      r: 51,
      ru: 'Земля',
      en: 'Earth',
      face: 'happy',
      light: '#e1fff3',
      mid: '#45b7d2',
      dark: '#194e7d',
      edge: '#123b62',
      accent: '#87ffc2',
      glow: 'rgba(68, 214, 255, 0.3)'
    },
    {
      r: 62,
      ru: 'Марс',
      en: 'Mars',
      face: 'cheeky',
      light: '#ffd5ad',
      mid: '#dd7454',
      dark: '#843844',
      edge: '#5c2635',
      accent: '#ffb17e',
      glow: 'rgba(255, 111, 80, 0.27)'
    },
    {
      r: 75,
      ru: 'Юпитер',
      en: 'Jupiter',
      face: 'serene',
      light: '#fff1cf',
      mid: '#d5a16f',
      dark: '#905b4e',
      edge: '#5f3e37',
      accent: '#ff9f72',
      glow: 'rgba(255, 191, 120, 0.27)'
    },
    {
      r: 89,
      ru: 'Сатурн',
      en: 'Saturn',
      face: 'shy',
      light: '#fff9dc',
      mid: '#e4c07b',
      dark: '#9e7c4f',
      edge: '#675035',
      accent: '#ffe7a0',
      glow: 'rgba(255, 225, 140, 0.3)'
    },
    {
      r: 105,
      ru: 'Уран',
      en: 'Uranus',
      face: 'cool',
      light: '#e9ffff',
      mid: '#7fdfe3',
      dark: '#387f97',
      edge: '#24566b',
      accent: '#bdffff',
      glow: 'rgba(100, 255, 245, 0.26)'
    },
    {
      r: 123,
      ru: 'Нептун',
      en: 'Neptune',
      face: 'dreamy',
      light: '#b4e9ff',
      mid: '#3d8bd7',
      dark: '#1c3c84',
      edge: '#14285c',
      accent: '#8dd4ff',
      glow: 'rgba(70, 140, 255, 0.3)'
    },
    {
      r: 140,
      ru: 'Солнце',
      en: 'Sun',
      face: 'ecstatic',
      light: '#fffde4',
      mid: '#ffd454',
      dark: '#e85325',
      edge: '#99301e',
      accent: '#fff3a4',
      glow: 'rgba(255, 193, 64, 0.46)'
    }
  ];

  // Index = resulting level. Two asteroids become level 2 and award 15 points.
  const MERGE_POINTS = [0, 0, 15, 30, 60, 100, 160, 240, 350, 500, 700, 1000];
  const SUPERNOVA_POINTS = 5000;
  const SUN_BONUS = 1000;

  const SPAWN_LEVELS = [
    { level: 1, weight: 20 },
    { level: 2, weight: 25 },
    { level: 3, weight: 23 },
    { level: 4, weight: 19 },
    { level: 5, weight: 13 }
  ];
  const SPAWN_TOTAL_WEIGHT = SPAWN_LEVELS.reduce((sum, item) => sum + item.weight, 0);

  const STRINGS = {
    ru: {
      docTitle: 'Гравитон — космическая merge-головоломка',
      brand: 'Гравитон',
      brandSub: 'Орбитальная лаборатория',
      score: 'Счёт',
      best: 'Рекорд',
      next: 'Следующая',
      nextTitle: 'Следующая планета: {name}',
      combo: 'Комбо',
      danger: 'Переполнение',
      dangerSub: 'Опустите планеты ниже линии',
      shake: 'Встряхнуть',
      meteor: 'Метеорит',
      upgrade: 'Улучшить',
      adReward: 'за рекламу',
      missionFailed: 'Орбита потеряна',
      gameOver: 'Игра окончена',
      gameOverSub: 'Красная линия пройдена. Но у Вселенной всегда есть второй шанс.',
      newRecord: 'Новый рекорд!',
      resultScore: 'Ваш счёт',
      resultBest: 'Рекорд',
      secondChance: 'Второй шанс',
      secondChanceSub: 'Очистить верх стакана за рекламу',
      playAgain: 'Играть снова',
      playAgainSub: 'Новая вселенная',
      advertisement: 'Реклама',
      adLoading: 'Загрузка рекламы…',
      adLoadingText: 'Приготовьтесь продолжить путешествие.',
      testAd: 'Тестовая реклама',
      testAdText: 'Награда будет выдана через 1 секунду…',
      testAdInterstitial: 'Тестовый рекламный блок',
      testAdInterstitialText: 'Игра продолжится через 1 секунду…',
      testAdChip: 'ТЕСТОВЫЙ РЕЖИМ',
      rewardGranted: 'Награда получена!',
      adError: 'Реклама недоступна. Попробуйте позже.',
      startHint: 'Коснитесь колонки — планета упадёт туда. Можно перетащить для точности',
      shakeToast: 'Планеты трясутся — ловите цепную реакцию!',
      shakeEmpty: 'В стакане пока нет планет',
      upgradeToast: 'Улучшение: {name}',
      upgradeMax: 'Это уже максимальный уровень',
      meteorMode: 'Коснитесь планеты, чтобы уничтожить её',
      meteorHit: 'Прямое попадание! Планета уничтожена',
      meteorCancelled: 'Метеорит отменён',
      meteorEmpty: 'В стакане нет планет для метеорита',
      secondChanceToast: 'Верх стакана очищен. Продолжайте!',
      sunCreated: 'Солнце создано! Галактика ликует!',
      supernova: 'СВЕРХНОВАЯ! +{score}',
      soundMute: 'Выключить звук',
      soundUnmute: 'Включить звук',
      shareRecord: 'Поделиться рекордом',
      shareScore: 'Я набрал {score} очков в «Гравитоне»! Сможешь побить мой рекорд?',
      shareInvite: 'Играю в «Гравитон» — космическая merge-головоломка. Попробуй побить мой рекорд!',
      challengeToast: 'Друг набрал {score} очков. Побей его рекорд!',
      cancel: 'Отменить',
      stageLabel: 'Игровое поле «Гравитон»',
      canvasLabel: 'Игровое поле. Коснитесь места, чтобы сбросить планету, или перетащите палец для точности.',
      scoreboardLabel: 'Счёт и рекорд',
      boostersLabel: 'Бустеры за просмотр рекламы'
    },
    en: {
      docTitle: 'Graviton — a cosmic merge puzzle',
      brand: 'Graviton',
      brandSub: 'Orbital laboratory',
      score: 'Score',
      best: 'Best',
      next: 'Next',
      nextTitle: 'Next planet: {name}',
      combo: 'Combo',
      danger: 'Overflow',
      dangerSub: 'Bring planets below the line',
      shake: 'Shake',
      meteor: 'Meteor',
      upgrade: 'Upgrade',
      adReward: 'watch an ad',
      missionFailed: 'Orbit lost',
      gameOver: 'Game over',
      gameOverSub: 'You crossed the red line. But the universe always gives you one more chance.',
      newRecord: 'New record!',
      resultScore: 'Your score',
      resultBest: 'Best',
      secondChance: 'Second chance',
      secondChanceSub: 'Clear the top of the jar for an ad',
      playAgain: 'Play again',
      playAgainSub: 'A brand-new universe',
      advertisement: 'Advertisement',
      adLoading: 'Loading ad…',
      adLoadingText: 'Get ready for the journey to continue.',
      testAd: 'Test advertisement',
      testAdText: 'Your reward arrives in 1 second…',
      testAdInterstitial: 'Test interstitial',
      testAdInterstitialText: 'The game continues in 1 second…',
      testAdChip: 'TEST MODE',
      rewardGranted: 'Reward received!',
      adError: 'The ad is unavailable. Please try again later.',
      startHint: 'Tap a column to drop the planet there. Drag for precision',
      shakeToast: 'Planets are shaking — start a chain reaction!',
      shakeEmpty: 'There are no planets in the jar yet',
      upgradeToast: 'Upgrade: {name}',
      upgradeMax: 'This is already the maximum level',
      meteorMode: 'Tap any planet to destroy it',
      meteorHit: 'Direct hit! Planet destroyed',
      meteorCancelled: 'Meteor cancelled',
      meteorEmpty: 'There are no planets to hit with a meteor',
      secondChanceToast: 'The top of the jar is clear. Keep going!',
      sunCreated: 'The Sun is born! The galaxy rejoices!',
      supernova: 'SUPERNOVA! +{score}',
      soundMute: 'Mute sound',
      soundUnmute: 'Unmute sound',
      shareRecord: 'Share my record',
      shareScore: 'I scored {score} points in Graviton! Can you beat my record?',
      shareInvite: 'I am playing Graviton — a cosmic merge puzzle. Try to beat my record!',
      challengeToast: 'Your friend scored {score} points. Beat that record!',
      cancel: 'Cancel',
      stageLabel: 'Graviton playfield',
      canvasLabel: 'Game field. Tap where the planet should fall, or drag for precision.',
      scoreboardLabel: 'Score and best result',
      boostersLabel: 'Boosters for watching ads'
    }
  };

  /* ==========================================================================
     Tiny helpers
     ========================================================================== */

  const $ = (id) => document.getElementById(id);

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function pick(list) {
    return list[(Math.random() * list.length) | 0];
  }

  function normalizeLanguage(raw) {
    const value = String(raw || '').toLowerCase();
    if (value.startsWith('ru')) return 'ru';
    if (value.startsWith('en')) return 'en';
    return null;
  }

  function parseStoredInt(value) {
    const parsed = Number.parseInt(String(value == null ? '' : value), 10);
    return Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
  }

  function readStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, String(value));
    } catch (error) {
      /* Storage can be unavailable in private mode. The game still works. */
    }
  }

  function readSessionNumber(key) {
    try {
      return Number(sessionStorage.getItem(key)) || 0;
    } catch (error) {
      return 0;
    }
  }

  function writeSessionNumber(key, value) {
    try {
      sessionStorage.setItem(key, String(value));
    } catch (error) {
      /* Ignore unavailable session storage. */
    }
  }

  function mulberry32(seed) {
    let value = seed >>> 0;
    return function random() {
      value += 0x6d2b79f5;
      let t = value;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function roundedRectPath(context, x, y, width, height, radii) {
    const source = Array.isArray(radii) ? radii : [radii, radii, radii, radii];
    const topLeft = source[0] || 0;
    const topRight = source[1] == null ? topLeft : source[1];
    const bottomRight = source[2] == null ? topLeft : source[2];
    const bottomLeft = source[3] == null ? topLeft : source[3];
    context.beginPath();
    context.moveTo(x + topLeft, y);
    context.lineTo(x + width - topRight, y);
    context.quadraticCurveTo(x + width, y, x + width, y + topRight);
    context.lineTo(x + width, y + height - bottomRight);
    context.quadraticCurveTo(x + width, y + height, x + width - bottomRight, y + height);
    context.lineTo(x + bottomLeft, y + height);
    context.quadraticCurveTo(x, y + height, x, y + height - bottomLeft);
    context.lineTo(x, y + topLeft);
    context.quadraticCurveTo(x, y, x + topLeft, y);
    context.closePath();
  }

  function levelData(level) {
    return LEVELS[clamp(level, 1, LEVELS.length) - 1];
  }

  function randomSpawnLevel() {
    let roll = Math.random() * SPAWN_TOTAL_WEIGHT;
    for (const item of SPAWN_LEVELS) {
      roll -= item.weight;
      if (roll <= 0) return item.level;
    }
    return 1;
  }

  function handAimLimits(radius) {
    return {
      min: INNER.x + radius + 3,
      max: INNER.x + INNER.w - radius - 3
    };
  }

  function clampAimX(radius) {
    const limits = handAimLimits(radius);
    return clamp(game.aimX, limits.min, limits.max);
  }

  function getHandPosition(nowSeconds) {
    const data = levelData(game.current);
    const radius = data.r;
    const limits = handAimLimits(radius);
    const x = clamp(game.aimX, limits.min, limits.max);
    const y = LINE_Y - radius - 15 + Math.sin(nowSeconds * 2.2) * 3;
    return { x, y, radius, data };
  }

  /* ==========================================================================
     Audio
     ========================================================================== */

  class SoundEngine {
    constructor() {
      this.enabled = (() => {
        const value = readStorage(STORAGE_KEYS.sound);
        return value === null ? true : value !== '0';
      })();
      this.context = null;
      this.master = null;
      this.supported = Boolean(window.AudioContext || window.webkitAudioContext);
      this.externallyPaused = false;
    }

    unlock() {
      if (!this.supported || !this.enabled) return;
      if (!this.context) {
        try {
          const AudioContextClass = window.AudioContext || window.webkitAudioContext;
          this.context = new AudioContextClass();
          this.master = this.context.createGain();
          this.master.gain.value = 0.32;
          this.master.connect(this.context.destination);
        } catch (error) {
          this.supported = false;
          return;
        }
      }
      if (this.context.state === 'suspended' && !this.externallyPaused && !document.hidden) {
        this.context.resume().catch(() => {});
      }
    }

    suspend() {
      this.externallyPaused = true;
      if (this.context && this.context.state === 'running') {
        this.context.suspend().catch(() => {});
      }
    }

    resume() {
      this.externallyPaused = false;
      if (!this.supported || !this.enabled) return;
      if (this.context && this.context.state === 'suspended' && !document.hidden) {
        this.context.resume().catch(() => {});
      }
    }

    setEnabled(enabled) {
      this.enabled = Boolean(enabled);
      writeStorage(STORAGE_KEYS.sound, this.enabled ? '1' : '0');
      if (this.master && this.context) {
        const now = this.context.currentTime;
        this.master.gain.cancelScheduledValues(now);
        this.master.gain.setTargetAtTime(this.enabled ? 0.32 : 0.0001, now, 0.02);
      }
      if (this.enabled) {
        this.unlock();
      }
    }

    toggle() {
      this.setEnabled(!this.enabled);
      return this.enabled;
    }

    canPlay() {
      if (!this.supported || !this.enabled || !this.context || this.externallyPaused) {
        return false;
      }
      if (this.context.state === 'suspended' && !document.hidden) {
        // resume() is asynchronous, but oscillators may be scheduled while the
        // context is suspended; they start as soon as it wakes up.
        this.context.resume().catch(() => {});
        return true;
      }
      return this.context.state === 'running' && !document.hidden;
    }

    tone(frequency, duration, options = {}) {
      if (!this.canPlay()) return;
      const type = options.type || 'sine';
      const volume = options.volume == null ? 0.055 : options.volume;
      const delay = options.delay || 0;
      const attack = options.attack == null ? 0.012 : options.attack;
      const endFrequency = options.endFrequency;

      try {
        const now = this.context.currentTime + delay;
        const oscillator = this.context.createOscillator();
        const gain = this.context.createGain();
        oscillator.type = type;
        oscillator.frequency.setValueAtTime(Math.max(20, frequency), now);
        if (endFrequency) {
          oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), now + duration);
        }
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), now + attack);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        oscillator.connect(gain);
        gain.connect(this.master);
        oscillator.start(now);
        oscillator.stop(now + duration + 0.04);
      } catch (error) {
        /* Audio failures should never interrupt the game. */
      }
    }

    noise(duration, options = {}) {
      if (!this.canPlay()) return;
      try {
        const sampleRate = this.context.sampleRate;
        const buffer = this.context.createBuffer(1, Math.max(1, Math.floor(sampleRate * duration)), sampleRate);
        const channel = buffer.getChannelData(0);
        for (let index = 0; index < channel.length; index += 1) {
          const fade = 1 - index / channel.length;
          channel[index] = (Math.random() * 2 - 1) * fade * fade;
        }
        const source = this.context.createBufferSource();
        source.buffer = buffer;
        const filter = this.context.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(options.frequency || 900, this.context.currentTime);
        filter.frequency.exponentialRampToValueAtTime(
          Math.max(80, (options.frequency || 900) * 0.3),
          this.context.currentTime + duration
        );
        const gain = this.context.createGain();
        const volume = options.volume == null ? 0.08 : options.volume;
        const now = this.context.currentTime;
        gain.gain.setValueAtTime(volume, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        source.connect(filter);
        filter.connect(gain);
        gain.connect(this.master);
        source.start(now);
        source.stop(now + duration + 0.02);
      } catch (error) {
        /* Ignore. */
      }
    }

    playDrop() {
      this.tone(190, 0.13, { type: 'sine', volume: 0.075, endFrequency: 120 });
      this.tone(430, 0.08, { type: 'triangle', volume: 0.025, delay: 0.012, endFrequency: 350 });
    }

    playMerge(level, combo) {
      const comboPitch = Math.pow(1.065, Math.min(combo - 1, 10));
      const base = (185 + level * 34) * comboPitch;
      this.tone(base, 0.18, { type: 'sine', volume: 0.055, endFrequency: base * 1.35 });
      this.tone(base * 1.25, 0.2, { type: 'triangle', volume: 0.034, delay: 0.055 });
      this.tone(base * 1.5, 0.26, { type: 'sine', volume: 0.03, delay: 0.115 });
      if (level >= 8) {
        this.tone(base * 2.05, 0.26, { type: 'sine', volume: 0.018, delay: 0.16 });
      }
    }

    playWin() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((frequency, index) => {
        this.tone(frequency, 0.42 - index * 0.035, {
          type: index === 3 ? 'sine' : 'triangle',
          volume: index === 3 ? 0.06 : 0.045,
          delay: index * 0.095
        });
      });
      this.tone(1567.98, 0.65, { type: 'sine', volume: 0.028, delay: 0.4 });
      this.tone(2093, 0.5, { type: 'sine', volume: 0.017, delay: 0.48 });
    }

    playSupernova() {
      this.noise(0.65, { volume: 0.12, frequency: 1600 });
      this.tone(95, 0.6, { type: 'sine', volume: 0.09, endFrequency: 48 });
      this.playWin();
    }

    playGameOver() {
      [392, 329.63, 261.63, 196].forEach((frequency, index) => {
        this.tone(frequency, 0.36, {
          type: 'triangle',
          volume: 0.055 - index * 0.005,
          delay: index * 0.13
        });
      });
    }

    playBooster() {
      [520, 690, 930].forEach((frequency, index) => {
        this.tone(frequency, 0.2, {
          type: 'sine',
          volume: 0.045,
          delay: index * 0.06
        });
      });
    }

    playUpgrade() {
      this.tone(420, 0.22, { type: 'triangle', volume: 0.05, endFrequency: 880 });
      this.tone(1050, 0.24, { type: 'sine', volume: 0.03, delay: 0.09 });
      this.tone(1396.9, 0.3, { type: 'sine', volume: 0.02, delay: 0.15 });
    }

    playMeteor() {
      this.noise(0.42, { volume: 0.1, frequency: 1250 });
      this.tone(145, 0.35, { type: 'sine', volume: 0.075, endFrequency: 60 });
    }
  }

  const sound = new SoundEngine();

  /* ==========================================================================
     DOM & game state
     ========================================================================== */

  const dom = {
    stage: $('stage'),
    canvas: $('gameCanvas'),
    nextCard: $('nextCard'),
    nextCanvas: $('nextCanvas'),
    nextName: $('nextName'),
    scoreValue: $('scoreValue'),
    bestValue: $('bestValue'),
    soundButton: $('soundButton'),
    shareButton: $('shareButton'),
    shareOverButton: $('shareOverButton'),
    boosterShake: $('boosterShake'),
    boosterMeteor: $('boosterMeteor'),
    boosterUpgrade: $('boosterUpgrade'),
    boosterBar: $('boosterBar'),
    gameOverModal: $('gameOverModal'),
    finalScore: $('finalScore'),
    finalBest: $('finalBest'),
    newRecordBadge: $('newRecordBadge'),
    secondChanceButton: $('secondChanceButton'),
    restartButton: $('restartButton'),
    dangerPanel: $('dangerPanel'),
    dangerRing: $('dangerRing'),
    dangerTime: $('dangerTime'),
    comboBadge: $('comboBadge'),
    comboValue: $('comboValue'),
    toast: $('toast'),
    modeBanner: $('modeBanner'),
    modeText: $('modeText'),
    cancelMode: $('cancelMode'),
    stageFlash: $('stageFlash'),
    adOverlay: $('adOverlay'),
    adTitle: $('adTitle'),
    adText: $('adText'),
    adChip: $('adChip'),
    adProgress: $('adProgress'),
    adProgressFill: $('adProgressFill'),
    scoreboard: document.querySelector('.scoreboard')
  };

  const context = dom.canvas.getContext('2d', { alpha: true });
  const previewContext = dom.nextCanvas.getContext('2d', { alpha: true });

  const prefersReducedMotion = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false };

  const view = {
    width: 0,
    height: 0,
    dpr: 1,
    scale: 1,
    offsetX: 0,
    offsetY: 0,
    background: null,
    resizeFrame: 0
  };

  const game = {
    lang: normalizeLanguage(navigator.language || navigator.userLanguage) || 'en',
    state: 'playing',
    score: 0,
    best: parseStoredInt(readStorage(STORAGE_KEYS.best)),
    newRecord: false,
    bodies: [],
    current: 1,
    next: 1,
    aimX: WORLD.width / 2,
    pointerId: null,
    pointerActive: false,
    pointerStartAt: 0,
    pointerStartX: 0,
    pointerStartY: 0,
    pointerMoved: false,
    pendingDropIn: 0,
    dropCooldown: 0,
    physicsAccumulator: 0,
    dangerActive: false,
    dangerRemaining: DANGER_LIMIT,
    dangerBodyId: null,
    combo: 0,
    lastMergeAt: -Infinity,
    comboUntil: 0,
    particles: [],
    rings: [],
    floaters: [],
    shake: { amp: 0, time: 0, duration: 0.3 },
    bodySequence: 0,
    hasDropped: false,
    meteor: {
      active: false,
      hoverId: null
    }
  };

  const telegramCloudState = {
    loaded: false,
    timer: 0,
    saving: false,
    pending: false
  };

  let rewardedController = null;
  let interstitialController = null;
  let lastInterstitialAt = readSessionNumber(STORAGE_KEYS.lastInterstitial);
  let adBusy = false;
  let toastTimer = 0;
  let fallbackAdTimer = 0;
  let lastDangerText = '';
  let lastFrameTime = performance.now();

  const pauseReasons = new Set();
  const innerSpecks = [];
  let numberFormatter = new Intl.NumberFormat(game.lang === 'ru' ? 'ru-RU' : 'en-US');

  const staticRng = mulberry32(0x51c1f00d);
  for (let index = 0; index < 46; index += 1) {
    innerSpecks.push({
      x: INNER.x + 14 + staticRng() * (INNER.w - 28),
      y: INNER.y + 34 + staticRng() * (INNER.h - 70),
      radius: 0.4 + staticRng() * 1.4,
      alpha: 0.14 + staticRng() * 0.4,
      phase: staticRng() * TAU
    });
  }

  const targetRng = mulberry32(0xa77e4);
  const starMurmurs = [];
  for (let index = 0; index < 7; index += 1) {
    starMurmurs.push({
      x: 0.1 + targetRng() * 0.8,
      y: 0.1 + targetRng() * 0.8,
      phase: targetRng() * TAU,
      size: 1 + targetRng() * 2
    });
  }

  /* ==========================================================================
     Language & UI text
     ========================================================================== */

  function t(key, variables) {
    const languageStrings = STRINGS[game.lang] || STRINGS.en;
    let value = languageStrings[key] || STRINGS.ru[key] || key;
    if (variables) {
      Object.keys(variables).forEach((name) => {
        value = value.replace(new RegExp(`\\{${name}\\}`, 'g'), String(variables[name]));
      });
    }
    return value;
  }

  function getLevelName(level) {
    const data = levelData(level);
    return game.lang === 'ru' ? data.ru : data.en;
  }

  function formatNumber(value) {
    try {
      return numberFormatter.format(value);
    } catch (error) {
      return String(value);
    }
  }

  function setLanguage(rawLanguage) {
    const normalized = normalizeLanguage(rawLanguage);
    if (!normalized) return;
    if (normalized === game.lang && document.documentElement.lang === normalized) {
      updateLanguageBinding();
      return;
    }
    const languageChanged = normalized !== game.lang;
    game.lang = normalized;
    numberFormatter = new Intl.NumberFormat(game.lang === 'ru' ? 'ru-RU' : 'en-US');
    document.documentElement.lang = game.lang;
    updateLanguageBinding();
    if (languageChanged && dom.toast.classList.contains('is-visible')) {
      hideToast();
    }
  }

  function updateLanguageBinding() {
    document.title = t('docTitle');
    document.querySelectorAll('[data-i18n]').forEach((element) => {
      const key = element.getAttribute('data-i18n');
      if (key) element.textContent = t(key);
    });

    if (dom.stage) dom.stage.setAttribute('aria-label', t('stageLabel'));
    if (dom.canvas) dom.canvas.setAttribute('aria-label', t('canvasLabel'));
    if (dom.scoreboard) dom.scoreboard.setAttribute('aria-label', t('scoreboardLabel'));
    if (dom.boosterBar) dom.boosterBar.setAttribute('aria-label', t('boostersLabel'));
    if (dom.cancelMode) {
      dom.cancelMode.setAttribute('aria-label', t('cancel'));
      dom.cancelMode.title = t('cancel');
    }

    dom.boosterShake.setAttribute('aria-label', `${t('shake')} — ${t('adReward')}`);
    dom.boosterMeteor.setAttribute('aria-label', `${t('meteor')} — ${t('adReward')}`);
    dom.boosterUpgrade.setAttribute('aria-label', `${t('upgrade')} — ${t('adReward')}`);
    dom.boosterShake.title = `${t('shake')} — ${t('adReward')}`;
    dom.boosterMeteor.title = `${t('meteor')} — ${t('adReward')}`;
    dom.boosterUpgrade.title = `${t('upgrade')} — ${t('adReward')}`;
    dom.secondChanceButton.setAttribute('aria-label', `${t('secondChance')}. ${t('secondChanceSub')}`);
    dom.restartButton.setAttribute('aria-label', `${t('playAgain')}. ${t('playAgainSub')}`);

    const shareLabel = t('shareRecord');
    dom.shareButton.setAttribute('aria-label', shareLabel);
    dom.shareButton.title = shareLabel;
    dom.shareOverButton.setAttribute('aria-label', shareLabel);

    updateSoundButton();
    updateHUD();
    updateFinalHUD();
    updateNextPreview();
    updateDangerHUD(game.dangerActive, game.dangerRemaining, true);
    if (game.meteor.active) {
      dom.modeText.textContent = t('meteorMode');
      dom.modeBanner.setAttribute('aria-label', t('meteorMode'));
    }
    if (adBusy) {
      refreshLocalizedAdOverlay();
    }
  }

  function updateSoundButton() {
    document.body.classList.toggle('sound-muted', !sound.enabled);
    dom.soundButton.setAttribute('aria-pressed', String(sound.enabled));
    const label = sound.enabled ? t('soundMute') : t('soundUnmute');
    dom.soundButton.setAttribute('aria-label', label);
    dom.soundButton.title = label;
  }

  function buildShareMessage(score) {
    const value = Math.max(0, Math.floor(Number(score) || 0));
    return value > 0
      ? t('shareScore', { score: formatNumber(value) })
      : t('shareInvite');
  }

  function shareGameScore(score) {
    const value = Math.max(0, Math.floor(Number(score) || 0));
    const shareUrl = value > 0
      ? `${BOT_APP_URL}?startapp=s${value}`
      : BOT_APP_URL;
    const text = buildShareMessage(value);
    const href =
      'https://t.me/share/url?url=' +
      encodeURIComponent(shareUrl) +
      '&text=' +
      encodeURIComponent(text);
    const tg = getTelegramWebApp();

    try {
      if (tg && isTelegramRuntime() && typeof tg.openTelegramLink === 'function') {
        tg.openTelegramLink(href);
        return;
      }
    } catch (error) {
      /* Fall through to a regular browser tab. */
    }

    try {
      window.open(href, '_blank', 'noopener');
    } catch (error) {
      /* Sharing is an enhancement and must never break the game. */
    }
  }

  function readChallengeScore() {
    let param = '';
    const tg = getTelegramWebApp();
    if (tg && tg.initDataUnsafe && typeof tg.initDataUnsafe.start_param === 'string') {
      param = tg.initDataUnsafe.start_param;
    }
    if (!param) {
      try {
        param = new URLSearchParams(window.location.search).get('startapp') || '';
      } catch (error) {
        param = '';
      }
    }
    const match = /^s(\d{1,9})$/.exec(param);
    return match ? Math.max(0, Number(match[1]) || 0) : 0;
  }

  function announceChallenge() {
    const score = readChallengeScore();
    if (!score) return;
    showToast(t('challengeToast', { score: formatNumber(score) }), 'gold', 5600);
  }

  function pulseHaptic(style) {
    const tg = getTelegramWebApp();
    if (!tg || !isTelegramRuntime()) return;
    try {
      if (tg.HapticFeedback && typeof tg.HapticFeedback.impactOccurred === 'function') {
        tg.HapticFeedback.impactOccurred(style || 'light');
      }
    } catch (error) {
      /* Haptics are optional. */
    }
  }

  function bumpStat(element) {
    element.classList.remove('is-bumped');
    // Force a reflow so the animation can be restarted on rapid merges.
    void element.offsetWidth;
    element.classList.add('is-bumped');
  }

  function updateHUD(options = {}) {
    const scoreText = formatNumber(game.score);
    const bestText = formatNumber(game.best);
    if (dom.scoreValue.textContent !== scoreText) {
      dom.scoreValue.textContent = scoreText;
      if (options.bumpScore) bumpStat(dom.scoreValue);
    } else if (options.bumpScore) {
      bumpStat(dom.scoreValue);
    }
    if (dom.bestValue.textContent !== bestText) {
      dom.bestValue.textContent = bestText;
      if (options.bumpBest) bumpStat(dom.bestValue);
    } else if (options.bumpBest) {
      bumpStat(dom.bestValue);
    }
  }

  function updateFinalHUD() {
    dom.finalScore.textContent = formatNumber(game.score);
    dom.finalBest.textContent = formatNumber(game.best);
    dom.newRecordBadge.hidden = !game.newRecord;
  }

  function updateNextPreview() {
    const level = game.next;
    const name = getLevelName(level);
    dom.nextName.textContent = name;
    dom.nextCard.setAttribute('aria-label', t('nextTitle', { name }));
    drawNextPreview();
  }

  function showToast(message, variant = '', duration = 2500) {
    if (!message) return;
    clearTimeout(toastTimer);
    dom.toast.classList.remove('is-visible', 'is-gold', 'is-danger');
    dom.toast.textContent = message;
    if (variant === 'gold') dom.toast.classList.add('is-gold');
    if (variant === 'danger') dom.toast.classList.add('is-danger');
    // Restart the entrance transition even if a toast is already visible.
    void dom.toast.offsetWidth;
    dom.toast.classList.add('is-visible');
    toastTimer = window.setTimeout(() => {
      dom.toast.classList.remove('is-visible');
    }, duration);
  }

  function hideToast() {
    clearTimeout(toastTimer);
    dom.toast.classList.remove('is-visible');
  }

  function updateDangerHUD(active, remaining, force = false) {
    if (!active || game.state !== 'playing') {
      if (!dom.dangerPanel.hidden) dom.dangerPanel.hidden = true;
      lastDangerText = '';
      return;
    }
    if (dom.dangerPanel.hidden) dom.dangerPanel.hidden = false;
    const clamped = clamp(remaining, 0, DANGER_LIMIT);
    const localeCode = game.lang === 'ru' ? 'ru-RU' : 'en-US';
    let text;
    try {
      text = clamped.toLocaleString(localeCode, {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1
      });
    } catch (error) {
      text = clamped.toFixed(1);
    }
    if (force || text !== lastDangerText) {
      dom.dangerTime.textContent = text;
      lastDangerText = text;
    }
    dom.dangerRing.style.setProperty('--danger-progress', String(clamped / DANGER_LIMIT));
  }

  function updateComboHUD(now) {
    if (game.combo >= 2 && now < game.comboUntil) {
      const value = `×${game.combo}`;
      if (dom.comboValue.textContent !== value) dom.comboValue.textContent = value;
      if (dom.comboBadge.hidden) dom.comboBadge.hidden = false;
    } else if (!dom.comboBadge.hidden) {
      dom.comboBadge.hidden = true;
    }
  }

  function flashStage() {
    dom.stageFlash.classList.remove('is-active');
    void dom.stageFlash.offsetWidth;
    dom.stageFlash.classList.add('is-active');
  }

  /* ==========================================================================
     High score persistence
     ========================================================================== */

  function persistBestLocally() {
    writeStorage(STORAGE_KEYS.best, game.best);
  }

  function applyNewBestFromCloud(remoteBest) {
    if (!Number.isFinite(remoteBest) || remoteBest <= 0) return;
    const normalized = Math.floor(remoteBest);
    if (normalized > game.best) {
      game.best = normalized;
      persistBestLocally();
      updateHUD({ bumpBest: true });
      updateFinalHUD();
    }
  }

  function scheduleCloudSave(delay = 1600) {
    const cloud = getTelegramCloudStorage();
    if (!cloud) return;
    if (!telegramCloudState.loaded) {
      telegramCloudState.pending = true;
      return;
    }
    if (telegramCloudState.timer) return;
    telegramCloudState.timer = window.setTimeout(() => {
      telegramCloudState.timer = 0;
      saveBestToTelegramCloud();
    }, delay);
  }

  function saveBestToTelegramCloud() {
    const cloud = getTelegramCloudStorage();
    if (!cloud || game.best <= 0) return;
    if (telegramCloudState.saving) {
      telegramCloudState.pending = true;
      return;
    }
    telegramCloudState.saving = true;

    let settled = false;
    const finish = (error) => {
      if (settled) return;
      settled = true;
      telegramCloudState.saving = false;
      if (error) {
        /* Cloud storage is a duplicate of the local save, never a blocker. */
      }
      if (telegramCloudState.pending) {
        telegramCloudState.pending = false;
        scheduleCloudSave(700);
      }
    };

    try {
      cloud.setItem(TELEGRAM_CLOUD_KEYS.best, String(game.best), finish);
    } catch (error) {
      finish(true);
    }
  }

  function loadTelegramCloudProgress() {
    const cloud = getTelegramCloudStorage();
    if (!cloud) {
      telegramCloudState.loaded = true;
      return;
    }

    const finishLoad = (error, value) => {
      telegramCloudState.loaded = true;
      const remoteBest = error ? 0 : parseStoredInt(value);
      if (remoteBest > 0) applyNewBestFromCloud(remoteBest);
      if (telegramCloudState.pending || game.best > remoteBest) {
        telegramCloudState.pending = false;
        scheduleCloudSave(500);
      }
    };

    try {
      cloud.getItem(TELEGRAM_CLOUD_KEYS.best, finishLoad);
    } catch (error) {
      finishLoad(true, null);
    }
  }

  /* ==========================================================================
     Pause & visibility
     ========================================================================== */

  function addPause(reason) {
    pauseReasons.add(reason);
    sound.suspend();
    lastFrameTime = performance.now();
  }

  function removePause(reason) {
    pauseReasons.delete(reason);
    if (pauseReasons.size === 0 && !document.hidden) {
      sound.resume();
      lastFrameTime = performance.now();
    }
  }

  function isGameplayPaused() {
    return pauseReasons.size > 0 || document.hidden;
  }

  function syncControls() {
    const boostersLocked = adBusy || game.state !== 'playing' || game.meteor.active;
    dom.boosterShake.disabled = boostersLocked;
    dom.boosterMeteor.disabled = boostersLocked;
    dom.boosterUpgrade.disabled = boostersLocked;
    dom.secondChanceButton.disabled = adBusy || game.state === 'playing';
    dom.restartButton.disabled = adBusy;
    dom.stage.classList.toggle('is-targeting', game.meteor.active);
  }

    /* ==========================================================================
     Telegram WebApp
     ========================================================================== */

  function getTelegramWebApp() {
    return window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
  }

  function getTelegramCloudStorage() {
    const tg = getTelegramWebApp();
    if (!tg || !isTelegramRuntime()) return null;
    if (typeof tg.isVersionAtLeast === 'function') {
      try {
        if (!tg.isVersionAtLeast('6.9')) return null;
      } catch (error) {
        return null;
      }
    }
    const cloud = tg.CloudStorage;
    if (
      !cloud ||
      typeof cloud.getItem !== 'function' ||
      typeof cloud.setItem !== 'function'
    ) {
      return null;
    }
    return cloud;
  }

  function isTelegramRuntime() {
    const tg = getTelegramWebApp();
    if (!tg) return false;
    if (typeof tg.initData === 'string' && tg.initData.length > 0) return true;
    return Boolean(tg.platform && tg.platform !== 'unknown');
  }

  function isMobileTelegramPlatform() {
    const tg = getTelegramWebApp();
    if (tg && ['android', 'android_x', 'ios'].includes(tg.platform)) return true;
    return window.matchMedia
      ? window.matchMedia('(max-width: 768px)').matches
      : window.innerWidth <= 768;
  }

  function applyTelegramInsets() {
    const tg = getTelegramWebApp();
    const contentTop = Number(tg && tg.contentSafeAreaInset && tg.contentSafeAreaInset.top) || 0;
    const safeTop = Number(tg && tg.safeAreaInset && tg.safeAreaInset.top) || 0;
    const contentBottom = Number(tg && tg.contentSafeAreaInset && tg.contentSafeAreaInset.bottom) || 0;
    const safeBottom = Number(tg && tg.safeAreaInset && tg.safeAreaInset.bottom) || 0;
    const top = Math.max(contentTop, safeTop, isMobileTelegramPlatform() ? 48 : 0);
    const bottom = Math.max(contentBottom, safeBottom);

    document.documentElement.style.setProperty('--tg-safe-top', `${top}px`);
    document.documentElement.style.setProperty('--tg-safe-bottom', `${bottom}px`);
    document.documentElement.classList.add('telegram-mini-app');
    scheduleResize();
  }

  function setupTelegramWebApp() {
    const tg = getTelegramWebApp();
    if (!tg) {
      applyTelegramInsets();
      return;
    }

    try {
      tg.ready();
    } catch (error) {
      /* The page can still be played outside Telegram. */
    }

    try {
      tg.expand();
    } catch (error) {
      /* expand() is optional on older clients. */
    }

    if (typeof tg.disableVerticalSwipes === 'function') {
      try {
        tg.disableVerticalSwipes();
      } catch (error) {
        /* Older Telegram clients may not support this method. */
      }
    }

    if (typeof tg.setHeaderColor === 'function') {
      try {
        tg.setHeaderColor('#05040c');
      } catch (error) {
        /* Cosmetic only. */
      }
    }

    if (typeof tg.setBackgroundColor === 'function') {
      try {
        tg.setBackgroundColor('#05040c');
      } catch (error) {
        /* Cosmetic only. */
      }
    }

    const listen = (eventName, handler) => {
      if (typeof tg.onEvent !== 'function') return;
      try {
        tg.onEvent(eventName, handler);
      } catch (error) {
        /* Skip unsupported Telegram events. */
      }
    };

    listen('viewportChanged', applyTelegramInsets);
    listen('safeAreaChanged', applyTelegramInsets);
    listen('contentSafeAreaChanged', applyTelegramInsets);
    listen('deactivated', () => addPause('telegram'));
    listen('activated', () => removePause('telegram'));

    applyTelegramInsets();
  }

  /* ==========================================================================
     AdsGram advertising
     ========================================================================== */

  let adsGramInitialized = false;

  function isConfiguredAdBlockId(value) {
    return (
      typeof value === 'string' &&
      value.trim().length > 0 &&
      !/REPLACE_WITH_/i.test(value)
    );
  }

  function hasAdsGramSdk() {
    return Boolean(window.Adsgram && typeof window.Adsgram.init === 'function');
  }

  // A block that is still on moderation or was paused keeps throwing on every
  // show() call and the SDK pops its own technical alert. Once that happens we
  // drop the controller for the session so players only see our short toast.
  function isBlockUnavailableError(error) {
    const message = String(
      (error && (error.message || error.description || error.error)) || ''
    );
    return /not active|moderation|blocknotactive|not found this id/i.test(message);
  }

  function initAdsGramControllers() {
    if (adsGramInitialized) return;
    if (!isTelegramRuntime() || !hasAdsGramSdk()) return;
    adsGramInitialized = true;

    // Do not initialize AdsGram with placeholder IDs: the SDK may show its own
    // blocking alert. Once real block IDs are configured, both controllers are
    // created through the official API.
    if (isConfiguredAdBlockId(ADSGRAM_REWARDED_BLOCK_ID)) {
      try {
        rewardedController = window.Adsgram.init({
          blockId: ADSGRAM_REWARDED_BLOCK_ID,
          debug: ADSGRAM_DEBUG
        });
      } catch (error) {
        rewardedController = null;
      }
    }

    if (isConfiguredAdBlockId(ADSGRAM_INTERSTITIAL_BLOCK_ID)) {
      try {
        interstitialController = window.Adsgram.init({
          blockId: ADSGRAM_INTERSTITIAL_BLOCK_ID,
          debug: ADSGRAM_DEBUG
        });
      } catch (error) {
        interstitialController = null;
      }
    }
  }

  function shouldUseTestRewardedAd() {
    return (
      !isTelegramRuntime() ||
      !isConfiguredAdBlockId(ADSGRAM_REWARDED_BLOCK_ID)
    );
  }

  function shouldUseTestInterstitialAd() {
    return (
      !isTelegramRuntime() ||
      !isConfiguredAdBlockId(ADSGRAM_INTERSTITIAL_BLOCK_ID)
    );
  }

  function showAdOverlay(options = {}) {
    dom.adOverlay.hidden = false;
    dom.adTitle.textContent = options.title || t('adLoading');
    dom.adText.textContent = options.text || t('adLoadingText');
    dom.adChip.textContent = options.chip || 'ADSGRAM';
    dom.adProgress.hidden = !options.progress;
    dom.adProgressFill.style.transition = 'none';
    dom.adProgressFill.style.width = '0%';
    dom.adProgressFill.dataset.adKind = options.kind || 'test';

    if (options.progress) {
      requestAnimationFrame(() => {
        dom.adProgressFill.style.transition = `width ${PRACTICE_AD_DELAY}ms linear`;
        dom.adProgressFill.style.width = '100%';
      });
    }
  }

  function hideAdOverlay() {
    dom.adOverlay.hidden = true;
    dom.adProgress.hidden = true;
    dom.adProgressFill.style.transition = 'none';
    dom.adProgressFill.style.width = '0%';
    clearTimeout(fallbackAdTimer);
    fallbackAdTimer = 0;
  }

  function refreshLocalizedAdOverlay() {
    if (dom.adOverlay.hidden) return;
    const kind = dom.adProgressFill.dataset.adKind;
    if (kind === 'practice-interstitial') {
      dom.adTitle.textContent = t('testAdInterstitial');
      dom.adText.textContent = t('testAdInterstitialText');
    } else if (kind === 'practice-rewarded') {
      dom.adTitle.textContent = t('testAd');
      dom.adText.textContent = t('testAdText');
    } else {
      dom.adTitle.textContent = t('adLoading');
      dom.adText.textContent = t('adLoadingText');
    }
    dom.adChip.textContent = kind.indexOf('practice') === 0 ? t('testAdChip') : 'ADSGRAM';
  }

  function finishTestAd(onComplete) {
    if (!adBusy) return;
    hideAdOverlay();
    adBusy = false;
    if (document.hasFocus()) removePause('focus');
    removePause('ad');
    syncControls();
    if (onComplete) {
      try {
        onComplete();
      } catch (error) {
        /* Never leave the player stuck if a reward action throws. */
      }
      syncControls();
    }
  }

  function runTestAd(onComplete, interstitial) {
    adBusy = true;
    addPause('ad');
    syncControls();

    showAdOverlay({
      title: interstitial ? t('testAdInterstitial') : t('testAd'),
      text: interstitial ? t('testAdInterstitialText') : t('testAdText'),
      chip: t('testAdChip'),
      progress: true,
      kind: interstitial ? 'practice-interstitial' : 'practice-rewarded'
    });

    clearTimeout(fallbackAdTimer);
    fallbackAdTimer = window.setTimeout(() => {
      fallbackAdTimer = 0;
      finishTestAd(onComplete);
    }, PRACTICE_AD_DELAY);
  }

  function requestRewardedVideo(action) {
    if (adBusy) return;

    if (shouldUseTestRewardedAd()) {
      runTestAd(action, false);
      return;
    }

    if (!rewardedController) {
      showToast(t('adError'), 'danger', 3200);
      return;
    }

    adBusy = true;
    addPause('ad');
    syncControls();

    let finished = false;
    const finish = (rewarded, showError) => {
      if (finished) return;
      finished = true;
      adBusy = false;
      if (document.hasFocus()) removePause('focus');
      removePause('ad');
      syncControls();

      if (rewarded) {
        try {
          action();
        } catch (error) {
          /* Never leave the player stuck if a reward action throws. */
        }
        syncControls();
      } else if (showError) {
        showToast(t('adError'), 'danger', 3200);
      }
    };

    try {
      const showPromise = rewardedController.show();
      if (!showPromise || typeof showPromise.then !== 'function') {
        finish(false, true);
      } else {
        showPromise
          .then(() => finish(true, false))
          .catch((result) => {
            if (isBlockUnavailableError(result)) rewardedController = null;
            finish(false, Boolean(result && result.error));
          });
      }
    } catch (error) {
      finish(false, true);
    }
  }

  function requestInterstitialAd(onComplete) {
    if (adBusy) return;

    const now = Date.now();
    if (
      lastInterstitialAt > 0 &&
      now - lastInterstitialAt < INTERSTITIAL_COOLDOWN
    ) {
      onComplete();
      return;
    }

    if (shouldUseTestInterstitialAd()) {
      lastInterstitialAt = now;
      writeSessionNumber(STORAGE_KEYS.lastInterstitial, now);
      runTestAd(onComplete, true);
      return;
    }

    if (!interstitialController) {
      onComplete();
      return;
    }

    lastInterstitialAt = now;
    writeSessionNumber(STORAGE_KEYS.lastInterstitial, now);
    adBusy = true;
    addPause('ad');
    syncControls();

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      adBusy = false;
      if (document.hasFocus()) removePause('focus');
      removePause('ad');
      syncControls();
      try {
        onComplete();
      } catch (error) {
        /* The restart action must never leave the app stuck. */
      }
      syncControls();
    };

    try {
      const showPromise = interstitialController.show();
      if (!showPromise || typeof showPromise.then !== 'function') {
        finish();
      } else {
        showPromise.then(finish).catch((result) => {
          if (isBlockUnavailableError(result)) interstitialController = null;
          finish();
        });
      }
    } catch (error) {
      finish();
    }
  }

/* ==========================================================================
     Game lifecycle
     ========================================================================== */

  function startNewGame(options = {}) {
    window.clearTimeout(gameOverFocusTimer);
    game.state = 'playing';
    game.score = 0;
    game.newRecord = false;
    game.bodies.length = 0;
    game.particles.length = 0;
    game.rings.length = 0;
    game.floaters.length = 0;
    game.current = randomSpawnLevel();
    game.next = randomSpawnLevel();
    game.aimX = WORLD.width / 2;
    game.pointerId = null;
    game.pointerActive = false;
    game.pointerMoved = false;
    game.pendingDropIn = 0;
    game.dropCooldown = 0;
    game.physicsAccumulator = 0;
    game.dangerActive = false;
    game.dangerRemaining = DANGER_LIMIT;
    game.dangerBodyId = null;
    game.combo = 0;
    game.lastMergeAt = -Infinity;
    game.comboUntil = 0;
    game.hasDropped = false;
    game.shake.amp = 0;
    game.shake.time = 0;
    game.meteor.active = false;
    game.meteor.hoverId = null;
    dom.gameOverModal.hidden = true;
    dom.modeBanner.hidden = true;
    dom.comboBadge.hidden = true;
    dom.dangerPanel.hidden = true;
    dom.stageFlash.classList.remove('is-active');
    hideToast();
    updateHUD();
    updateFinalHUD();
    updateNextPreview();
    updateDangerHUD(false, DANGER_LIMIT, true);
    syncControls();
    lastFrameTime = performance.now();

    if (options.hint) {
      window.setTimeout(() => {
        if (game.state === 'playing' && !adBusy) {
          showToast(t('startHint'), '', 3900);
        }
      }, 600);
    }
  }

  function triggerGameOver() {
    if (game.state !== 'playing') return;
    game.state = 'over';
    game.pendingDropIn = 0;
    game.pointerActive = false;
    game.pointerMoved = false;
    game.dangerActive = false;
    game.dangerRemaining = DANGER_LIMIT;
    game.dangerBodyId = null;
    game.meteor.active = false;
    game.meteor.hoverId = null;
    dom.dangerPanel.hidden = true;
    dom.modeBanner.hidden = true;
    dom.comboBadge.hidden = true;
    hideToast();
    dom.stageFlash.classList.remove('is-active');

    hideComboEffects();
    updateHUD();
    updateFinalHUD();
    dom.gameOverModal.hidden = false;
    window.clearTimeout(gameOverFocusTimer);
    gameOverFocusTimer = window.setTimeout(() => {
      if (game.state === 'over') {
        const finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
        if (finePointer) dom.secondChanceButton.focus({ preventScroll: true });
      }
    }, 180);
    syncControls();
    sound.playGameOver();
    addShake(7, 0.5);
    persistBestLocally();
    scheduleCloudSave(500);
  }

  let gameOverFocusTimer = 0;

  function hideComboEffects() {
    game.combo = 0;
    game.comboUntil = 0;
    dom.comboBadge.hidden = true;
  }

  function grantSecondChance() {
    if (game.state !== 'over') return;

    window.clearTimeout(gameOverFocusTimer);
    const clearY = INNER.y + INNER.h * 0.45;
    const removed = [];
    game.bodies = game.bodies.filter((body) => {
      if (body.y - body.r * 0.15 < clearY) {
        removed.push(body);
        return false;
      }
      return true;
    });

    removed.slice(0, 10).forEach((body) => {
      spawnBurst(body.x, Math.min(body.y, clearY), [
        levelData(body.level).light,
        levelData(body.level).accent,
        levelData(body.level).mid
      ], 13, 1.05);
      addRing(body.x, Math.min(body.y, clearY), levelData(body.level).accent, body.r * 2.1, 0.42, 1.6);
    });

    game.state = 'playing';
    game.dangerActive = false;
    game.dangerRemaining = DANGER_LIMIT;
    game.dangerBodyId = null;
    game.physicsAccumulator = 0;
    game.dropCooldown = 0.35;
    game.combo = 0;
    game.comboUntil = 0;
    game.lastMergeAt = -Infinity;
    game.meteor.active = false;
    game.meteor.hoverId = null;
    dom.gameOverModal.hidden = true;
    dom.dangerPanel.hidden = true;
    dom.comboBadge.hidden = true;
    dom.modeBanner.hidden = true;
    updateDangerHUD(false, DANGER_LIMIT, true);
    updateFinalHUD();
    updateHUD();
    syncControls();
    addShake(5, 0.4);
    sound.playBooster();
    showToast(t('secondChanceToast'), 'gold', 3000);
    lastFrameTime = performance.now();
  }

  function attemptDrop() {
    if (
      game.state !== 'playing' ||
      isGameplayPaused() ||
      adBusy ||
      game.meteor.active ||
      game.dropCooldown > 0
    ) {
      return;
    }

    const hand = getHandPosition(performance.now() / 1000);
    const body = createBody(game.current, hand.x, hand.y, rand(-12, 12), 145 + hand.radius * 0.45);
    game.bodies.push(body);
    game.current = game.next;
    game.next = randomSpawnLevel();
    game.dropCooldown = 0.26;
    game.hasDropped = true;
    clampAimX(levelData(game.current).r);
    addRing(hand.x, LINE_Y + 24, levelData(body.level).accent, hand.radius * 1.4, 0.36, 1.2);
    sound.playDrop();
    pulseHaptic('light');
    updateNextPreview();
    syncControls();
  }

  function findBodyAt(worldX, worldY) {
    for (let index = game.bodies.length - 1; index >= 0; index -= 1) {
      const body = game.bodies[index];
      const dx = worldX - body.x;
      const dy = worldY - body.y;
      const hitRadius = body.r + 7;
      if (dx * dx + dy * dy <= hitRadius * hitRadius) return body;
    }
    return null;
  }

  function activateMeteorTarget() {
    if (game.state !== 'playing') return;
    if (game.bodies.length === 0) {
      showToast(t('meteorEmpty'), '', 2300);
      return;
    }
    game.meteor.active = true;
    game.meteor.hoverId = null;
    game.pointerId = null;
    game.pointerActive = false;
    dom.modeText.textContent = t('meteorMode');
    dom.modeBanner.hidden = false;
    syncControls();
  }

  function cancelMeteorTarget(announce = true) {
    if (!game.meteor.active) return;
    game.meteor.active = false;
    game.meteor.hoverId = null;
    dom.modeBanner.hidden = true;
    syncControls();
    if (announce) showToast(t('meteorCancelled'), '', 1800);
  }

  function destroyBodyWithMeteor(body) {
    if (!body || game.state !== 'playing') return;
    const index = game.bodies.indexOf(body);
    if (index === -1) return;
    game.bodies.splice(index, 1);
    game.meteor.active = false;
    game.meteor.hoverId = null;
    dom.modeBanner.hidden = true;
    const palette = [
      levelData(body.level).light,
      levelData(body.level).accent,
      '#ffbe63',
      '#ff7c46',
      '#ffffff'
    ];
    spawnBurst(body.x, body.y, palette, 34, 1.8);
    addRing(body.x, body.y, 'rgba(255, 185, 93, 0.95)', body.r * 2.8, 0.5, 2.5);
    addShake(13, 0.6);
    flashStage();
    sound.playMeteor();
    syncControls();
    showToast(t('meteorHit'), 'gold', 2100);
  }

  function activateShakeBooster() {
    if (game.state !== 'playing') return;
    if (game.bodies.length === 0) {
      showToast(t('shakeEmpty'), '', 2300);
      return;
    }
    const power = 1 + Math.min(0.7, game.bodies.length * 0.025);
    game.bodies.forEach((body) => {
      const direction = Math.random() < 0.5 ? -1 : 1;
      body.vx += rand(120, 420) * direction * power;
      body.vy -= rand(230, 650) * (0.85 + Math.random() * 0.35);
      body.av += rand(-4.5, 4.5);
      body.age = Math.max(body.age, 0.5);
    });
    addShake(11, 0.65);
    for (let index = 0; index < 4; index += 1) {
      addRing(rand(INNER.x + 60, INNER.x + INNER.w - 60), rand(INNER.y + 80, INNER.bottom - 80), 'rgba(104, 238, 255, 0.45)', rand(26, 65), 0.42, 1);
    }
    sound.playBooster();
    showToast(t('shakeToast'), '', 2600);
  }

  function activateUpgradeBooster() {
    if (game.state !== 'playing') return;
    if (game.current >= LEVELS.length) {
      showToast(t('upgradeMax'), '', 2100);
      return;
    }
    game.current += 1;
    const data = levelData(game.current);
    const hand = getHandPosition(performance.now() / 1000);
    addRing(hand.x, hand.y, data.accent, hand.radius * 1.8, 0.56, 2.2);
    spawnBurst(hand.x, hand.y, [data.light, data.accent, '#ffe5a0', '#ffffff'], 25, 1.35);
    addShake(2.5, 0.25);
    sound.playUpgrade();
    clampAimX(data.r);
    showToast(t('upgradeToast', { name: getLevelName(game.current) }), 'gold', 2300);
  }

  /* ==========================================================================
     Physics
     ========================================================================== */

  function createBody(level, x, y, velocityX = 0, velocityY = 0) {
    const data = levelData(level);
    const radius = data.r;
    return {
      id: ++game.bodySequence,
      level,
      r: radius,
      mass: radius * radius,
      x,
      y,
      vx: velocityX,
      vy: velocityY,
      angle: rand(-Math.PI, Math.PI),
      av: rand(-0.7, 0.7),
      age: 0
    };
  }

  function registerMergeCombo() {
    const now = performance.now();
    if (now - game.lastMergeAt <= COMBO_WINDOW) {
      game.combo += 1;
    } else {
      game.combo = 1;
    }
    game.lastMergeAt = now;
    game.comboUntil = now + COMBO_DISPLAY_TIME;

    if (game.combo >= 2) {
      dom.comboValue.textContent = `×${game.combo}`;
      if (dom.comboBadge.hidden) {
        dom.comboBadge.hidden = false;
      } else {
        dom.comboBadge.classList.remove('is-pulsing');
        void dom.comboBadge.offsetWidth;
        dom.comboBadge.classList.add('is-pulsing');
      }
    } else {
      dom.comboBadge.hidden = true;
    }
    updateComboHUD(now);
    return game.combo;
  }

  function addPoints(amount, bumpScore = true) {
    if (!Number.isFinite(amount) || amount <= 0) return;
    game.score += amount;
    let bestChanged = false;
    if (game.score > game.best) {
      game.best = game.score;
      game.newRecord = true;
      bestChanged = true;
      persistBestLocally();
      scheduleCloudSave(1800);
    }
    updateHUD({ bumpScore, bumpBest: bestChanged });
  }

  function mergeTwoBodies(first, second, now) {
    const isSupernova = first.level >= LEVELS.length;
    const resultLevel = isSupernova ? LEVELS.length : first.level + 1;
    const combo = registerMergeCombo();
    const x = (first.x * first.mass + second.x * second.mass) / (first.mass + second.mass);
    const y = (first.y * first.mass + second.y * second.mass) / (first.mass + second.mass);
    const vx = (first.vx * first.mass + second.vx * second.mass) / (first.mass + second.mass);
    const vy = (first.vy * first.mass + second.vy * second.mass) / (first.mass + second.mass);
    const palette = isSupernova
      ? ['#fff9c7', '#ffde6a', '#ff9844', '#ff5e52', '#ffffff']
      : [levelData(resultLevel).light, levelData(resultLevel).accent, levelData(resultLevel).mid, '#ffffff'];

    let gained = 0;
    let newBody = null;

    if (isSupernova) {
      gained = SUPERNOVA_POINTS * combo;
      spawnBurst(x, y, palette, 80, 2.6);
      addRing(x, y, '#fff4b0', 220, 0.8, 5);
      addRing(x, y, 'rgba(255, 116, 76, 0.8)', 310, 1.05, 3);
      addShake(17, 0.9);
      flashStage();
      sound.playSupernova();
      showToast(t('supernova', { score: formatNumber(gained) }), 'gold', 4200);
    } else {
      gained = (MERGE_POINTS[resultLevel] + (resultLevel === LEVELS.length ? SUN_BONUS : 0)) * combo;
      newBody = createBody(resultLevel, x, y, vx * 0.93, vy * 0.93 - 22);
      newBody.av = (first.av + second.av) * 0.35 + rand(-1.1, 1.1);
      spawnBurst(x, y, palette, 22 + resultLevel * 2, 1.15 + resultLevel * 0.04);
      addRing(x, y, levelData(resultLevel).accent, Math.max(34, levelData(resultLevel).r * 1.9), 0.48, 2.2);

      if (resultLevel === LEVELS.length) {
        spawnBurst(x, y - 8, ['#fffbd2', '#ffd85f', '#ff9d42', '#ffffff'], 52, 2.3);
        addRing(x, y, '#fff0a1', 250, 0.9, 5);
        addShake(14, 0.8);
        flashStage();
        sound.playWin();
        showToast(t('sunCreated'), 'gold', 3800);
      } else {
        addShake(3.2 + resultLevel * 0.48, 0.35 + resultLevel * 0.015);
        sound.playMerge(resultLevel, combo);
        pulseHaptic('medium');
      }
    }

    addPoints(gained, true);
    addFloater(x, y, `+${formatNumber(gained)}`, combo > 1 ? `×${combo}` : '', resultLevel === LEVELS.length || isSupernova ? '#ffe590' : '#f4fdff', 22 + Math.min(resultLevel, 8) * 0.8);
    return newBody;
  }

  function tryMerges(now) {
    if (game.bodies.length < 2) return;
    const used = new Set();
    const pairs = [];

    for (let firstIndex = 0; firstIndex < game.bodies.length; firstIndex += 1) {
      const first = game.bodies[firstIndex];
      if (!first || used.has(first.id)) continue;
      for (let secondIndex = firstIndex + 1; secondIndex < game.bodies.length; secondIndex += 1) {
        const second = game.bodies[secondIndex];
        if (!second || used.has(second.id) || first.level !== second.level) continue;
        const dx = second.x - first.x;
        const dy = second.y - first.y;
        const contactDistance = first.r + second.r + 2.4;
        if (dx * dx + dy * dy <= contactDistance * contactDistance) {
          used.add(first.id);
          used.add(second.id);
          pairs.push([first, second]);
          break;
        }
      }
    }

    if (pairs.length === 0) return;

    const removedIds = new Set();
    const created = [];
    pairs.forEach(([first, second]) => {
      removedIds.add(first.id);
      removedIds.add(second.id);
      const body = mergeTwoBodies(first, second, now);
      if (body) created.push(body);
    });

    if (removedIds.size) {
      game.bodies = game.bodies.filter((body) => !removedIds.has(body.id));
      if (created.length) game.bodies.push(...created);
    }
  }

  function constrainBody(body) {
    const left = INNER.x + body.r;
    const right = INNER.x + INNER.w - body.r;
    const bottom = INNER.y + INNER.h - body.r;

    if (body.x < left) {
      body.x = left;
      if (body.vx < 0) {
        body.vx = -body.vx * WALL_RESTITUTION;
        body.vy *= 0.985;
        body.av -= 0.18;
      }
    } else if (body.x > right) {
      body.x = right;
      if (body.vx > 0) {
        body.vx = -body.vx * WALL_RESTITUTION;
        body.vy *= 0.985;
        body.av += 0.18;
      }
    }

    if (body.y > bottom) {
      body.y = bottom;
      if (body.vy > 0) {
        body.vy = -body.vy * 0.14;
        if (Math.abs(body.vy) < 24) body.vy = 0;
      }
      body.vx *= 0.982;
      body.av += (body.vx / body.r) * 0.035;
    }

    const maxSpeed = 1950;
    const speedSquared = body.vx * body.vx + body.vy * body.vy;
    if (speedSquared > maxSpeed * maxSpeed) {
      const factor = maxSpeed / Math.sqrt(speedSquared);
      body.vx *= factor;
      body.vy *= factor;
    }
    body.av = clamp(body.av, -9, 9);
  }

  function resolveBodyPair(first, second) {
    let dx = second.x - first.x;
    let dy = second.y - first.y;
    const minimum = first.r + second.r;
    const distanceSquared = dx * dx + dy * dy;
    if (distanceSquared >= minimum * minimum) return false;

    let distance = Math.sqrt(distanceSquared);
    let nx;
    let ny;
    if (distance < 0.0001) {
      const angle = Math.random() * TAU;
      nx = Math.cos(angle);
      ny = Math.sin(angle);
      distance = 0.0001;
      dx = nx * distance;
      dy = ny * distance;
    } else {
      nx = dx / distance;
      ny = dy / distance;
    }

    const inverseMassA = 1 / first.mass;
    const inverseMassB = 1 / second.mass;
    const inverseTotal = inverseMassA + inverseMassB;
    const penetration = Math.max(0, minimum - distance);
    const correction = Math.max(0, penetration - 0.01) * 0.78 / inverseTotal;

    first.x -= nx * correction * inverseMassA;
    first.y -= ny * correction * inverseMassA;
    second.x += nx * correction * inverseMassB;
    second.y += ny * correction * inverseMassB;

    const relativeVelocityX = second.vx - first.vx;
    const relativeVelocityY = second.vy - first.vy;
    const normalVelocity = relativeVelocityX * nx + relativeVelocityY * ny;

    if (normalVelocity < 0) {
      const restitution = BODY_RESTITUTION;
      const impulse = -(1 + restitution) * normalVelocity / inverseTotal;
      first.vx -= nx * impulse * inverseMassA;
      first.vy -= ny * impulse * inverseMassA;
      second.vx += nx * impulse * inverseMassB;
      second.vy += ny * impulse * inverseMassB;

      const tangentX = -ny;
      const tangentY = nx;
      const tangentVelocity = relativeVelocityX * tangentX + relativeVelocityY * tangentY;
      const maxFriction = Math.abs(impulse) * 0.3;
      const friction = clamp(-tangentVelocity / inverseTotal, -maxFriction, maxFriction);
      first.vx -= tangentX * friction * inverseMassA;
      first.vy -= tangentY * friction * inverseMassA;
      second.vx += tangentX * friction * inverseMassB;
      second.vy += tangentY * friction * inverseMassB;

      const spin = tangentVelocity / Math.max(1, first.r + second.r);
      first.av = clamp(first.av + spin * 0.42, -9, 9);
      second.av = clamp(second.av - spin * 0.42, -9, 9);
    }
    return true;
  }

  function stepPhysics(dt, now) {
    const bodies = game.bodies;

    for (let index = 0; index < bodies.length; index += 1) {
      const body = bodies[index];
      body.age += dt;
      body.vx *= Math.pow(0.92, dt);
      body.vy *= Math.pow(0.996, dt);
      body.vy += GRAVITY * dt;
      body.x += body.vx * dt;
      body.y += body.vy * dt;
      body.angle += body.av * dt;
      body.av *= Math.pow(0.58, dt);
      constrainBody(body);
    }

    tryMerges(now);

    const activeBodies = game.bodies;
    for (let iteration = 0; iteration < 5; iteration += 1) {
      for (let firstIndex = 0; firstIndex < activeBodies.length; firstIndex += 1) {
        const first = activeBodies[firstIndex];
        for (let secondIndex = firstIndex + 1; secondIndex < activeBodies.length; secondIndex += 1) {
          resolveBodyPair(first, activeBodies[secondIndex]);
        }
      }
      for (let index = 0; index < activeBodies.length; index += 1) {
        constrainBody(activeBodies[index]);
      }
    }
  }

  function updateDanger(dt) {
    if (game.state !== 'playing') return;

    let offender = null;
    let highestTop = Infinity;
    for (const body of game.bodies) {
      if (body.age < 0.24) continue;
      const top = body.y - body.r;
      if (top < LINE_Y + 1 && top < highestTop) {
        highestTop = top;
        offender = body;
      }
    }

    if (!offender) {
      if (game.dangerActive) {
        game.dangerActive = false;
        game.dangerRemaining = DANGER_LIMIT;
        game.dangerBodyId = null;
        updateDangerHUD(false, DANGER_LIMIT, true);
      }
      return;
    }

    if (!game.dangerActive) {
      game.dangerActive = true;
      game.dangerRemaining = DANGER_LIMIT;
    }

    game.dangerBodyId = offender.id;
    game.dangerRemaining = Math.max(0, game.dangerRemaining - dt);
    updateDangerHUD(true, game.dangerRemaining);

    if (game.dangerRemaining <= 0) {
      triggerGameOver();
    }
  }

  function updateSimulation(dt, nowMs) {
    if (game.pendingDropIn > 0) {
      game.pendingDropIn = Math.max(0, game.pendingDropIn - dt);
      if (game.pendingDropIn === 0) attemptDrop();
    }

    if (game.dropCooldown > 0) {
      game.dropCooldown = Math.max(0, game.dropCooldown - dt);
    }

    game.physicsAccumulator += dt;
    let steps = 0;
    while (game.physicsAccumulator >= FIXED_STEP && steps < MAX_STEPS && game.state === 'playing') {
      stepPhysics(FIXED_STEP, nowMs);
      game.physicsAccumulator -= FIXED_STEP;
      steps += 1;
    }
    if (steps >= MAX_STEPS) {
      game.physicsAccumulator = Math.min(game.physicsAccumulator, FIXED_STEP);
    }

    if (game.state === 'playing') {
      updateDanger(dt);
    }
    updateComboHUD(nowMs);
  }

  /* ==========================================================================
     Visual effects
     ========================================================================== */

  function addShake(amount, duration) {
    const scale = prefersReducedMotion.matches ? 0.18 : 1;
    const applied = amount * scale;
    if (!game.shake.time) {
      game.shake.duration = duration;
      game.shake.amp = applied;
      game.shake.time = duration;
    } else {
      game.shake.duration = Math.max(game.shake.duration, duration);
      game.shake.amp = Math.max(game.shake.amp, applied);
      game.shake.time = Math.max(game.shake.time, duration);
    }
  }

  function addRing(x, y, color, maxRadius, duration, lineWidth = 2) {
    if (game.rings.length > 42) game.rings.shift();
    game.rings.push({
      x,
      y,
      color,
      maxRadius,
      life: duration,
      maxLife: duration,
      lineWidth
    });
  }

  function addFloater(x, y, text, subtext, color, size) {
    game.floaters.push({
      x,
      y,
      text,
      subtext,
      color,
      size,
      life: 1.15,
      maxLife: 1.15,
      vy: -56
    });
    if (game.floaters.length > 24) game.floaters.shift();
  }

  function spawnBurst(x, y, palette, count, power = 1) {
    const available = Math.max(0, MAX_PARTICLES - game.particles.length);
    const actualCount = Math.min(count, available);
    for (let index = 0; index < actualCount; index += 1) {
      const angle = Math.random() * TAU;
      const speed = rand(55, 265) * power;
      const life = rand(0.38, 0.92);
      game.particles.push({
        x: x + Math.cos(angle) * rand(0, 8),
        y: y + Math.sin(angle) * rand(0, 8),
        vx: Math.cos(angle) * speed + rand(-20, 20),
        vy: Math.sin(angle) * speed + rand(-38, 18),
        size: rand(1.5, 4.4),
        color: pick(palette),
        life,
        maxLife: life,
        shape: Math.random() < 0.2 ? 'spark' : 'dot',
        gravity: rand(160, 440),
        drag: rand(0.8, 2.2),
        spin: rand(-3, 3),
        angle: Math.random() * TAU
      });
    }
  }

  function updateVisuals(dt) {
    if (game.particles.length) {
      for (let index = game.particles.length - 1; index >= 0; index -= 1) {
        const particle = game.particles[index];
        particle.life -= dt;
        if (particle.life <= 0) {
          game.particles.splice(index, 1);
          continue;
        }
        particle.vy += particle.gravity * dt;
        particle.vx *= Math.exp(-particle.drag * dt);
        particle.vy *= Math.exp(-particle.drag * 0.28 * dt);
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        particle.angle += particle.spin * dt;
      }
    }

    if (game.rings.length) {
      for (let index = game.rings.length - 1; index >= 0; index -= 1) {
        game.rings[index].life -= dt;
        if (game.rings[index].life <= 0) game.rings.splice(index, 1);
      }
    }

    if (game.floaters.length) {
      for (let index = game.floaters.length - 1; index >= 0; index -= 1) {
        const floater = game.floaters[index];
        floater.life -= dt;
        floater.y += floater.vy * dt;
        floater.vy *= Math.exp(-1.2 * dt);
        if (floater.life <= 0) game.floaters.splice(index, 1);
      }
    }

    if (game.shake.time > 0) {
      game.shake.time = Math.max(0, game.shake.time - dt);
      if (game.shake.time === 0) game.shake.amp = 0;
    }
  }

  /* ==========================================================================
     Input
     ========================================================================== */

  function screenToWorld(clientX, clientY) {
    const rect = dom.canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left - view.offsetX) / Math.max(0.0001, view.scale),
      y: (clientY - rect.top - view.offsetY) / Math.max(0.0001, view.scale)
    };
  }

  function updateAimFromPointer(event) {
    if (game.state !== 'playing') return;
    const point = screenToWorld(event.clientX, event.clientY);
    const radius = levelData(game.current).r;
    const limits = handAimLimits(radius);
    game.aimX = clamp(point.x, limits.min, limits.max);
  }

  function handlePointerDown(event) {
    sound.unlock();
    if (event.button != null && event.button !== 0) return;
    if (game.state !== 'playing' || isGameplayPaused() || adBusy) return;
    if (game.pendingDropIn > 0) return;

    if (game.meteor.active) {
      event.preventDefault();
      const point = screenToWorld(event.clientX, event.clientY);
      const body = findBodyAt(point.x, point.y);
      if (body) {
        event.stopPropagation();
        destroyBodyWithMeteor(body);
      } else if (dom.modeBanner && !dom.modeBanner.hidden) {
        showToast(t('meteorMode'), '', 1500);
      }
      return;
    }

    event.preventDefault();
    updateAimFromPointer(event);
    game.pointerId = event.pointerId;
    game.pointerActive = true;
    game.pointerStartAt = performance.now();
    game.pointerStartX = event.clientX;
    game.pointerStartY = event.clientY;
    game.pointerMoved = false;
    try {
      dom.canvas.setPointerCapture(event.pointerId);
    } catch (error) {
      /* Pointer capture is an enhancement. */
    }
  }

  function handlePointerMove(event) {
    if (game.state !== 'playing' || isGameplayPaused() || adBusy) return;

    if (game.meteor.active) {
      const point = screenToWorld(event.clientX, event.clientY);
      const body = findBodyAt(point.x, point.y);
      const previous = game.meteor.hoverId;
      game.meteor.hoverId = body ? body.id : null;
      dom.canvas.style.cursor = body ? 'pointer' : 'crosshair';
      if (previous !== game.meteor.hoverId) {
        event.preventDefault();
      }
      return;
    }

    if (game.pointerActive && game.pointerId !== null && event.pointerId !== game.pointerId) return;
    if (!game.pointerActive && event.pointerType !== 'mouse') return;

    if (game.pointerActive && !game.pointerMoved) {
      const dx = event.clientX - game.pointerStartX;
      const dy = event.clientY - game.pointerStartY;
      if (dx * dx + dy * dy > TAP_MAX_MOVE * TAP_MAX_MOVE) {
        game.pointerMoved = true;
      }
    }

    updateAimFromPointer(event);
  }

  function handlePointerUp(event) {
    if (game.pointerActive && (game.pointerId === null || event.pointerId === game.pointerId)) {
      if (game.state === 'playing' && !isGameplayPaused() && !adBusy && !game.meteor.active) {
        updateAimFromPointer(event);

        const heldFor = performance.now() - game.pointerStartAt;
        const isTap = !game.pointerMoved && heldFor < TAP_MAX_DURATION;

        if (isTap) {
          // A quick tap picks the column and drops on its own, so the player
          // never has to keep the finger on the screen to aim.
          game.pendingDropIn = TAP_DROP_DELAY;
        } else {
          attemptDrop();
        }
      }
      game.pointerActive = false;
      game.pointerId = null;
      try {
        if (dom.canvas.hasPointerCapture(event.pointerId)) {
          dom.canvas.releasePointerCapture(event.pointerId);
        }
      } catch (error) {
        /* Ignore pointer capture cleanup. */
      }
      if (event.cancelable) event.preventDefault();
    }
  }

  function handlePointerCancel(event) {
    game.pointerActive = false;
    game.pointerId = null;
    if (game.meteor.active) game.meteor.hoverId = null;
    if (event && dom.canvas.hasPointerCapture && dom.canvas.hasPointerCapture(event.pointerId)) {
      try {
        dom.canvas.releasePointerCapture(event.pointerId);
      } catch (error) {
        /* Ignore. */
      }
    }
  }

  function handleKeyDown(event) {
    if (event.key === 'Escape') {
      if (game.meteor.active) {
        cancelMeteorTarget(true);
        event.preventDefault();
      }
      return;
    }

    if (game.state !== 'playing' || isGameplayPaused() || adBusy) return;

    const active = document.activeElement;
    if (active && active.closest && active.closest('button')) {
      return;
    }

    const radius = levelData(game.current).r;
    const limits = handAimLimits(radius);
    let handled = true;

    if (event.key === 'ArrowLeft') {
      game.aimX = clamp(game.aimX - 18, limits.min, limits.max);
    } else if (event.key === 'ArrowRight') {
      game.aimX = clamp(game.aimX + 18, limits.min, limits.max);
    } else if (event.key === ' ' || event.key === 'Enter') {
      if (!game.meteor.active) {
        sound.unlock();
        attemptDrop();
      }
    } else if (event.key === 'ArrowDown') {
      game.aimX = clamp(WORLD.width / 2, limits.min, limits.max);
    } else {
      handled = false;
    }

    if (handled) event.preventDefault();
  }

  /* ==========================================================================
     Render setup
     ========================================================================== */

  function scheduleResize() {
    if (view.resizeFrame) return;
    view.resizeFrame = requestAnimationFrame(() => {
      view.resizeFrame = 0;
      resizeView();
    });
  }

  function resizeView() {
    const rect = dom.stage.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    view.width = width;
    view.height = height;
    view.dpr = dpr;
    dom.canvas.width = Math.max(1, Math.round(width * dpr));
    dom.canvas.height = Math.max(1, Math.round(height * dpr));

    view.scale = Math.min(width / WORLD.width, height / WORLD.height) * 0.992;
    view.offsetX = (width - WORLD.width * view.scale) / 2;
    view.offsetY = (height - WORLD.height * view.scale) / 2;

    buildBackground();
    drawNextPreview();
  }

  function buildBackground() {
    if (!view.width || !view.height) return;
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(view.width * view.dpr));
    canvas.height = Math.max(1, Math.floor(view.height * view.dpr));
    const background = canvas.getContext('2d');
    if (!background) return;
    background.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);

    const width = view.width;
    const height = view.height;
    const base = background.createLinearGradient(0, 0, width, height);
    base.addColorStop(0, '#080619');
    base.addColorStop(0.5, '#05040f');
    base.addColorStop(1, '#090516');
    background.fillStyle = base;
    background.fillRect(0, 0, width, height);

    const purple = background.createRadialGradient(
      width * 0.15,
      height * 0.08,
      0,
      width * 0.15,
      height * 0.08,
      Math.max(width, height) * 0.72
    );
    purple.addColorStop(0, 'rgba(91, 63, 183, 0.2)');
    purple.addColorStop(0.52, 'rgba(43, 29, 104, 0.075)');
    purple.addColorStop(1, 'rgba(4, 3, 12, 0)');
    background.fillStyle = purple;
    background.fillRect(0, 0, width, height);

    const aqua = background.createRadialGradient(
      width * 0.92,
      height * 0.62,
      0,
      width * 0.92,
      height * 0.62,
      Math.max(width, height) * 0.58
    );
    aqua.addColorStop(0, 'rgba(29, 136, 190, 0.11)');
    aqua.addColorStop(0.58, 'rgba(18, 91, 149, 0.035)');
    aqua.addColorStop(1, 'rgba(4, 3, 12, 0)');
    background.fillStyle = aqua;
    background.fillRect(0, 0, width, height);

    const random = mulberry32(0x7a3f91c);
    const starCount = Math.round(clamp((width * height) / 4700, 55, 240));
    for (let index = 0; index < starCount; index += 1) {
      const x = random() * width;
      const y = random() * height;
      const radius = random() < 0.92 ? 0.35 + random() * 1.1 : 1.1 + random() * 1.8;
      const alpha = 0.12 + random() * 0.55;
      const hue = random();
      background.beginPath();
      background.fillStyle = hue < 0.15
        ? `rgba(159, 236, 255, ${alpha})`
        : hue > 0.88
          ? `rgba(255, 186, 235, ${alpha * 0.9})`
          : `rgba(230, 240, 255, ${alpha})`;
      background.arc(x, y, radius, 0, TAU);
      background.fill();
      if (radius > 1.8) {
        background.strokeStyle = `rgba(210, 246, 255, ${alpha * 0.38})`;
        background.lineWidth = 0.7;
        background.beginPath();
        background.moveTo(x - radius * 2.6, y);
        background.lineTo(x + radius * 2.6, y);
        background.moveTo(x, y - radius * 2.6);
        background.lineTo(x, y + radius * 2.6);
        background.stroke();
      }
    }

    const cx = view.offsetX + WORLD.width * 0.5 * view.scale;
    const cy = view.offsetY + WORLD.height * 0.45 * view.scale;
    background.save();
    background.translate(cx, cy);
    background.strokeStyle = 'rgba(150, 223, 255, 0.045)';
    background.lineWidth = 1;
    for (let index = 0; index < 3; index += 1) {
      background.beginPath();
      background.ellipse(0, 0, width * (0.23 + index * 0.12), width * (0.09 + index * 0.04), -0.25, 0, TAU);
      background.stroke();
    }
    background.restore();

    const vignette = background.createRadialGradient(
      width / 2,
      height * 0.48,
      Math.min(width, height) * 0.25,
      width / 2,
      height * 0.48,
      Math.max(width, height) * 0.8
    );
    vignette.addColorStop(0, 'rgba(1, 1, 7, 0)');
    vignette.addColorStop(0.72, 'rgba(1, 1, 7, 0.12)');
    vignette.addColorStop(1, 'rgba(1, 1, 7, 0.58)');
    background.fillStyle = vignette;
    background.fillRect(0, 0, width, height);

    view.background = canvas;
  }

  function getPreviewPixelSize(canvas) {
    const rect = canvas.getBoundingClientRect();
    return {
      width: Math.max(1, rect.width || canvas.clientWidth || 60),
      height: Math.max(1, rect.height || canvas.clientHeight || 56)
    };
  }

  function drawNextPreview() {
    if (!previewContext) return;
    const canvas = dom.nextCanvas;
    const size = getPreviewPixelSize(canvas);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pixelWidth = Math.max(1, Math.round(size.width * dpr));
    const pixelHeight = Math.max(1, Math.round(size.height * dpr));
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }

    previewContext.setTransform(dpr, 0, 0, dpr, 0, 0);
    previewContext.clearRect(0, 0, size.width, size.height);

    const level = game.next;
    const data = levelData(level);
    const ringMultiplier = level === 8 ? 1.72 : level === 9 ? 1.3 : level === 11 ? 1.3 : 1.06;
    const maxRadius = Math.min(size.width, size.height) * 0.405;
    const radius = Math.max(9, maxRadius / ringMultiplier);
    const cx = size.width / 2;
    const cy = size.height / 2;

    previewContext.save();
    previewContext.translate(cx, cy);
    previewContext.strokeStyle = 'rgba(131, 239, 255, 0.13)';
    previewContext.lineWidth = 1;
    previewContext.beginPath();
    previewContext.ellipse(0, 0, radius * 1.35, radius * 0.55, -0.35, 0, TAU);
    previewContext.stroke();
    drawPlanet(previewContext, 0, 0, radius, level, -0.48, {
      preview: true,
      now: performance.now() / 1000,
      seed: 1.2
    });
    previewContext.restore();
  }

/* ==========================================================================
     Rendering — scene
     ========================================================================== */

  function drawFrame(nowMilliseconds) {
    const now = nowMilliseconds / 1000;
    context.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
    context.clearRect(0, 0, view.width, view.height);

    if (view.background) {
      context.drawImage(view.background, 0, 0, view.width, view.height);
    }

    // A handful of screen-space stars softly shimmer over the baked backdrop.
    for (const star of starMurmurs) {
      const x = star.x * view.width;
      const y = star.y * view.height;
      const pulse = 0.1 + (Math.sin(now * 0.85 + star.phase) * 0.5 + 0.5) * 0.15;
      context.save();
      context.globalAlpha = pulse;
      drawSparkle(context, x, y, star.size, '#bff7ff', 0, 0.7);
      context.restore();
    }

    let shakeX = 0;
    let shakeY = 0;
    if (game.shake.time > 0 && game.shake.duration > 0) {
      const progress = clamp(game.shake.time / game.shake.duration, 0, 1);
      const strength = game.shake.amp * progress * progress;
      shakeX = (Math.random() * 2 - 1) * strength;
      shakeY = (Math.random() * 2 - 1) * strength;
    }

    context.save();
    context.translate(view.offsetX + shakeX, view.offsetY + shakeY);
    context.scale(view.scale, view.scale);
    drawWorld(now);
    context.restore();
  }

  function drawWorld(now) {
    drawContainerAmbient(now);

    context.save();
    roundedRectPath(context, INNER.x, INNER.y, INNER.w, INNER.h, INNER.radius);
    context.clip();

    drawInterior(now);
    drawBodies(now);

    if (game.state === 'playing' && !game.meteor.active) {
      drawAimGuide(now);
    }

    drawRings();
    drawParticles();
    drawDangerEffects(now);
    drawTargetHighlight(now);
    drawOverflowLine(now);
    drawFloaters();
    context.restore();

    drawContainerFrame(now);

    if (game.state === 'playing' && !game.meteor.active) {
      drawHand(now);
    }
  }

  function drawContainerAmbient(now) {
    const centerX = GLASS.x + GLASS.w / 2;
    const centerY = GLASS.y + GLASS.h * 0.5;

    context.save();
    context.globalCompositeOperation = 'lighter';
    const aura = context.createRadialGradient(
      centerX,
      centerY,
      60,
      centerX,
      centerY,
      Math.max(GLASS.w, GLASS.h) * 0.68
    );
    aura.addColorStop(0, 'rgba(83, 107, 235, 0.075)');
    aura.addColorStop(0.48, 'rgba(95, 54, 187, 0.045)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    context.fillStyle = aura;
    context.fillRect(0, 0, WORLD.width, WORLD.height);
    context.restore();

    context.save();
    roundedRectPath(context, GLASS.x, GLASS.y, GLASS.w, GLASS.h, GLASS.radius);
    const outerFill = context.createLinearGradient(0, GLASS.y, 0, GLASS.y + GLASS.h);
    outerFill.addColorStop(0, 'rgba(10, 14, 35, 0.22)');
    outerFill.addColorStop(0.48, 'rgba(6, 10, 25, 0.16)');
    outerFill.addColorStop(1, 'rgba(4, 8, 23, 0.32)');
    context.fillStyle = outerFill;
    context.fill();

    context.strokeStyle = 'rgba(128, 241, 255, 0.07)';
    context.lineWidth = 1;
    context.stroke();
    context.restore();

    const floorGlow = context.createRadialGradient(
      centerX,
      GLASS.y + GLASS.h - 12,
      10,
      centerX,
      GLASS.y + GLASS.h - 12,
      235
    );
    floorGlow.addColorStop(0, 'rgba(102, 220, 255, 0.12)');
    floorGlow.addColorStop(0.4, 'rgba(87, 86, 210, 0.04)');
    floorGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    context.save();
    context.globalCompositeOperation = 'lighter';
    context.fillStyle = floorGlow;
    context.beginPath();
    context.ellipse(centerX, GLASS.y + GLASS.h - 8, 250, 52, 0, 0, TAU);
    context.fill();
    context.restore();

    // Tiny glass corner light.
    context.save();
    context.globalCompositeOperation = 'lighter';
    const cornerGlow = context.createRadialGradient(INNER.x, INNER.y, 0, INNER.x, INNER.y, 150);
    cornerGlow.addColorStop(0, 'rgba(139, 249, 255, 0.09)');
    cornerGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    context.fillStyle = cornerGlow;
    context.fillRect(GLASS.x, GLASS.y, 170, 180);
    context.restore();
  }

  function drawInterior(now) {
    const fill = context.createLinearGradient(0, INNER.y, 0, INNER.y + INNER.h);
    fill.addColorStop(0, 'rgba(12, 11, 35, 0.16)');
    fill.addColorStop(0.26, 'rgba(18, 15, 46, 0.075)');
    fill.addColorStop(0.7, 'rgba(12, 12, 35, 0.045)');
    fill.addColorStop(1, 'rgba(3, 8, 22, 0.25)');
    context.fillStyle = fill;
    context.fillRect(INNER.x, INNER.y, INNER.w, INNER.h);

    const topHaze = context.createRadialGradient(
      INNER.x + INNER.w * 0.5,
      INNER.y + 40,
      10,
      INNER.x + INNER.w * 0.5,
      INNER.y + 40,
      300
    );
    topHaze.addColorStop(0, 'rgba(100, 103, 255, 0.045)');
    topHaze.addColorStop(0.6, 'rgba(63, 90, 209, 0.018)');
    topHaze.addColorStop(1, 'rgba(0, 0, 0, 0)');
    context.fillStyle = topHaze;
    context.fillRect(INNER.x, INNER.y, INNER.w, INNER.h * 0.6);

    for (const speck of innerSpecks) {
      const twinkle = 0.55 + Math.sin(now * 0.7 + speck.phase) * 0.3;
      context.globalAlpha = clamp(speck.alpha * twinkle, 0.04, 0.6);
      context.fillStyle = speck.phase > 4.2 ? '#bdeaff' : '#f0f6ff';
      context.beginPath();
      context.arc(speck.x, speck.y, speck.radius, 0, TAU);
      context.fill();
    }
    context.globalAlpha = 1;

    // Narrow, curved glass shine along the side wall.
    context.save();
    context.globalCompositeOperation = 'screen';
    const shine = context.createLinearGradient(INNER.x, 0, INNER.x + 46, 0);
    shine.addColorStop(0, 'rgba(221, 253, 255, 0.065)');
    shine.addColorStop(0.26, 'rgba(221, 253, 255, 0.018)');
    shine.addColorStop(1, 'rgba(221, 253, 255, 0)');
    context.fillStyle = shine;
    context.beginPath();
    context.moveTo(INNER.x + 8, INNER.y);
    context.lineTo(INNER.x + 22, INNER.y);
    context.quadraticCurveTo(INNER.x + 17, INNER.y + INNER.h * 0.55, INNER.x + 33, INNER.y + INNER.h);
    context.lineTo(INNER.x + 8, INNER.y + INNER.h);
    context.quadraticCurveTo(INNER.x + 2, INNER.y + INNER.h * 0.5, INNER.x + 8, INNER.y);
    context.closePath();
    context.fill();

    context.strokeStyle = 'rgba(226, 254, 255, 0.11)';
    context.lineWidth = 1.1;
    context.beginPath();
    context.moveTo(INNER.x + 17, INNER.y + INNER.h * 0.13);
    context.lineTo(INNER.x + 14, INNER.y + INNER.h * 0.48);
    context.stroke();
    context.restore();

    const bottomShade = context.createLinearGradient(0, INNER.y + INNER.h * 0.7, 0, INNER.y + INNER.h);
    bottomShade.addColorStop(0, 'rgba(2, 5, 17, 0)');
    bottomShade.addColorStop(1, 'rgba(1, 4, 14, 0.26)');
    context.fillStyle = bottomShade;
    context.fillRect(INNER.x, INNER.y + INNER.h * 0.7, INNER.w, INNER.h * 0.3);
  }

  function computeLandingY(x, radius) {
    let landing = INNER.y + INNER.h - radius - 8;
    for (const body of game.bodies) {
      if (Math.abs(x - body.x) < radius + body.r - 4) {
        const candidate = body.y - body.r - radius + 2;
        if (candidate < landing) landing = candidate;
      }
    }
    return Math.max(INNER.y + radius + 4, landing);
  }

  function drawAimGuide(now) {
    const hand = getHandPosition(now);
    const landingY = computeLandingY(hand.x, hand.radius);
    const lineEnd = Math.max(hand.y + hand.radius + 10, landingY - hand.radius + 4);
    const lineAlpha = game.dropCooldown > 0 ? 0.18 : 0.35;

    context.save();
    context.lineCap = 'round';

    const beam = context.createLinearGradient(0, hand.y, 0, landingY);
    beam.addColorStop(0, 'rgba(107, 238, 255, 0.055)');
    beam.addColorStop(0.55, 'rgba(107, 238, 255, 0.018)');
    beam.addColorStop(1, 'rgba(107, 238, 255, 0)');
    context.fillStyle = beam;
    context.fillRect(
      hand.x - hand.radius * 0.42,
      hand.y + hand.radius,
      hand.radius * 0.84,
      Math.max(0, landingY - hand.y - hand.radius)
    );

    context.strokeStyle = `rgba(148, 247, 255, ${lineAlpha})`;
    context.lineWidth = 1.4;
    context.setLineDash([5, 10]);
    context.lineDashOffset = -((now * 32) % 15);
    context.beginPath();
    context.moveTo(hand.x, hand.y + hand.radius + 7);
    context.lineTo(hand.x, lineEnd);
    context.stroke();
    context.setLineDash([]);

    // Ghost planet on top of the pile: shows exactly where the next drop lands.
    const data = levelData(game.current);
    context.globalAlpha = 0.34;
    context.strokeStyle = data.accent;
    context.lineWidth = 1.6;
    context.setLineDash([4, 7]);
    context.beginPath();
    context.arc(hand.x, landingY, hand.radius, 0, TAU);
    context.stroke();
    context.setLineDash([]);

    const ghost = context.createRadialGradient(
      hand.x - hand.radius * 0.3,
      landingY - hand.radius * 0.3,
      hand.radius * 0.12,
      hand.x,
      landingY,
      hand.radius
    );
    ghost.addColorStop(0, data.light);
    ghost.addColorStop(1, data.dark);
    context.globalAlpha = 0.14;
    context.fillStyle = ghost;
    context.beginPath();
    context.arc(hand.x, landingY, hand.radius, 0, TAU);
    context.fill();

    context.globalAlpha = 0.7;
    context.fillStyle = 'rgba(142, 245, 255, 0.85)';
    context.beginPath();
    context.arc(hand.x, landingY, 2.2, 0, TAU);
    context.fill();
    context.globalAlpha = 1;

    context.restore();
  }

  function drawHand(now) {
    const hand = getHandPosition(now);
    const data = levelData(game.current);
    const alpha = game.dropCooldown > 0 ? 0.58 : 1;
    const bob = Math.sin(now * 2.2) * 0.3;

    context.save();
    context.globalAlpha = alpha * (game.meteor.active ? 0.55 : 1);

    const halo = context.createRadialGradient(hand.x, hand.y, hand.radius * 0.2, hand.x, hand.y, hand.radius * 1.6);
    halo.addColorStop(0, 'rgba(137, 244, 255, 0.08)');
    halo.addColorStop(0.65, data.glow);
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    context.fillStyle = halo;
    context.beginPath();
    context.arc(hand.x, hand.y, hand.radius * 1.65, 0, TAU);
    context.fill();

    context.strokeStyle = 'rgba(143, 246, 255, 0.24)';
    context.lineWidth = 1;
    context.beginPath();
    context.ellipse(hand.x, hand.y + hand.radius + 9, hand.radius * 0.75, 5.5, 0, 0, TAU);
    context.stroke();

    drawPlanet(context, hand.x, hand.y, hand.radius, game.current, now * 0.24, {
      now,
      seed: 8.31,
      preview: false
    });
    context.restore();
  }

  function drawBodies(now) {
    for (const body of game.bodies) {
      drawPlanet(context, body.x, body.y, body.r, body.level, body.angle, {
        now,
        seed: body.id * 0.713,
        preview: false
      });
    }
  }

  function drawRings() {
    if (!game.rings.length) return;
    context.save();
    context.globalCompositeOperation = 'lighter';
    for (const ring of game.rings) {
      const progress = 1 - ring.life / ring.maxLife;
      const radius = Math.max(1, ring.maxRadius * (1 - Math.pow(1 - progress, 3)));
      const alpha = Math.max(0, 1 - progress) * 0.74;
      context.globalAlpha = alpha;
      context.strokeStyle = ring.color;
      context.lineWidth = Math.max(0.5, ring.lineWidth * (1 - progress * 0.55));
      context.beginPath();
      context.arc(ring.x, ring.y, radius, 0, TAU);
      context.stroke();
    }
    context.restore();
    context.globalAlpha = 1;
  }

  function drawParticles() {
    if (!game.particles.length) return;
    context.save();
    context.globalCompositeOperation = 'lighter';
    for (const particle of game.particles) {
      const alpha = clamp(particle.life / particle.maxLife, 0, 1);
      context.globalAlpha = alpha;
      if (particle.shape === 'spark') {
        drawSparkle(context, particle.x, particle.y, particle.size * 1.4, particle.color, particle.angle, 0.9);
      } else {
        context.fillStyle = particle.color;
        context.beginPath();
        context.arc(particle.x, particle.y, particle.size * (0.6 + alpha * 0.55), 0, TAU);
        context.fill();
      }
    }
    context.restore();
    context.globalAlpha = 1;
  }

  function drawFloaters() {
    if (!game.floaters.length) return;
    context.save();
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    for (const floater of game.floaters) {
      const progress = 1 - floater.life / floater.maxLife;
      const alpha = progress < 0.12 ? progress / 0.12 : 1 - Math.pow(clamp((progress - 0.12) / 0.88, 0, 1), 1.5);
      context.globalAlpha = clamp(alpha, 0, 1);
      context.font = `800 ${floater.size}px ${UI_FONT}`;
      context.lineWidth = 3.5;
      context.strokeStyle = 'rgba(3, 2, 12, 0.6)';
      context.strokeText(floater.text, floater.x, floater.y);
      context.fillStyle = floater.color;
      context.fillText(floater.text, floater.x, floater.y);
      if (floater.subtext) {
        context.font = `800 ${Math.max(11, floater.size * 0.58)}px ${UI_FONT}`;
        context.lineWidth = 2.5;
        context.strokeStyle = 'rgba(3, 2, 12, 0.55)';
        context.strokeText(floater.subtext, floater.x, floater.y + floater.size * 0.78);
        context.fillStyle = '#ffe8a0';
        context.fillText(floater.subtext, floater.x, floater.y + floater.size * 0.78);
      }
    }
    context.restore();
    context.globalAlpha = 1;
  }

  function drawDangerEffects(now) {
    if (!game.dangerActive) return;
    const pulse = 0.65 + Math.sin(now * 8.5) * 0.35;

    context.save();
    const warningWash = context.createLinearGradient(0, INNER.y, 0, LINE_Y + 45);
    warningWash.addColorStop(0, `rgba(255, 53, 92, ${0.075 * pulse})`);
    warningWash.addColorStop(0.55, `rgba(255, 45, 88, ${0.045 * pulse})`);
    warningWash.addColorStop(1, 'rgba(255, 45, 88, 0)');
    context.fillStyle = warningWash;
    context.fillRect(INNER.x, INNER.y, INNER.w, LINE_Y + 45 - INNER.y);

    const body = game.bodies.find((item) => item.id === game.dangerBodyId);
    if (body) {
      context.globalCompositeOperation = 'lighter';
      context.strokeStyle = `rgba(255, 77, 111, ${0.45 + pulse * 0.34})`;
      context.lineWidth = 2.2;
      context.setLineDash([4, 5]);
      context.lineDashOffset = -now * 22;
      context.beginPath();
      context.arc(body.x, body.y, body.r + 5 + pulse * 2.5, 0, TAU);
      context.stroke();
      context.setLineDash([]);

      context.fillStyle = `rgba(255, 153, 167, ${0.65 + pulse * 0.25})`;
      context.font = `800 ${Math.max(11, body.r * 0.2)}px ${UI_FONT}`;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText('!', body.x, body.y - body.r - 18);
    }
    context.restore();
    context.globalAlpha = 1;
  }

  function drawTargetHighlight(now) {
    if (!game.meteor.active) return;
    const body = game.bodies.find((item) => item.id === game.meteor.hoverId);
    if (!body) return;
    const pulse = 0.5 + Math.sin(now * 8) * 0.5;

    context.save();
    context.globalCompositeOperation = 'lighter';
    context.strokeStyle = `rgba(255, 170, 76, ${0.66 + pulse * 0.24})`;
    context.lineWidth = 2.4;
    context.setLineDash([8, 7]);
    context.lineDashOffset = now * 24;
    context.beginPath();
    context.arc(body.x, body.y, body.r + 8, 0, TAU);
    context.stroke();
    context.setLineDash([]);

    context.strokeStyle = `rgba(255, 214, 136, ${0.35 + pulse * 0.3})`;
    context.lineWidth = 1.2;
    context.beginPath();
    context.arc(body.x, body.y, body.r + 16, 0, TAU);
    context.stroke();

    context.fillStyle = 'rgba(255, 187, 92, 0.12)';
    context.beginPath();
    context.arc(body.x, body.y, body.r, 0, TAU);
    context.fill();
    context.restore();
  }

  function drawOverflowLine(now) {
    const alpha = game.dangerActive ? 0.82 + Math.sin(now * 8.5) * 0.14 : 0.66;
    const start = INNER.x + 7;
    const end = INNER.x + INNER.w - 7;

    context.save();
    context.globalCompositeOperation = 'lighter';
    context.strokeStyle = `rgba(255, 70, 106, ${alpha})`;
    context.lineWidth = game.dangerActive ? 3 : 2.2;
    context.setLineDash([9, 8]);
    context.lineDashOffset = game.dangerActive ? now * 18 : 0;
    context.beginPath();
    context.moveTo(start, LINE_Y);
    context.lineTo(end, LINE_Y);
    context.stroke();
    context.setLineDash([]);

    context.fillStyle = `rgba(255, 98, 127, ${alpha * 0.8})`;
    context.beginPath();
    context.moveTo(start - 3, LINE_Y - 4.5);
    context.lineTo(start + 5, LINE_Y);
    context.lineTo(start - 3, LINE_Y + 4.5);
    context.closePath();
    context.fill();
    context.beginPath();
    context.moveTo(end + 3, LINE_Y - 4.5);
    context.lineTo(end - 5, LINE_Y);
    context.lineTo(end + 3, LINE_Y + 4.5);
    context.closePath();
    context.fill();
    context.restore();
  }

  function drawContainerFrame(now) {
    const x = GLASS.x;
    const y = GLASS.y;
    const w = GLASS.w;
    const h = GLASS.h;
    const r = GLASS.radius;

    context.save();

    // Dark rim under the neon, keeps the silhouette clean over the starfield.
    context.beginPath();
    context.moveTo(x, y + 8);
    context.lineTo(x, y + h - r);
    context.quadraticCurveTo(x, y + h, x + r, y + h);
    context.lineTo(x + w - r, y + h);
    context.quadraticCurveTo(x + w, y + h, x + w, y + h - r);
    context.lineTo(x + w, y + 8);
    context.strokeStyle = 'rgba(2, 4, 12, 0.7)';
    context.lineWidth = 14;
    context.stroke();

    const edgeGradient = context.createLinearGradient(x, y, x + w, y + h);
    edgeGradient.addColorStop(0, 'rgba(99, 241, 255, 0.36)');
    edgeGradient.addColorStop(0.45, 'rgba(112, 244, 255, 0.72)');
    edgeGradient.addColorStop(0.8, 'rgba(130, 210, 255, 0.4)');
    edgeGradient.addColorStop(1, 'rgba(168, 136, 255, 0.46)');

    context.beginPath();
    context.moveTo(x, y + 10);
    context.lineTo(x, y + h - r);
    context.quadraticCurveTo(x, y + h, x + r, y + h);
    context.lineTo(x + w - r, y + h);
    context.quadraticCurveTo(x + w, y + h, x + w, y + h - r);
    context.lineTo(x + w, y + 10);
    context.shadowColor = 'rgba(92, 237, 255, 0.65)';
    context.shadowBlur = game.dangerActive ? 24 : 16;
    context.strokeStyle = edgeGradient;
    context.lineWidth = 3.1;
    context.stroke();
    context.shadowBlur = 0;

    context.strokeStyle = 'rgba(198, 252, 255, 0.42)';
    context.lineWidth = 0.85;
    context.beginPath();
    context.moveTo(x + 2.5, y + 12);
    context.lineTo(x + 2.5, y + h - r - 1);
    context.quadraticCurveTo(x + 2.5, y + h - 2.5, x + r, y + h - 2.5);
    context.lineTo(x + w - r, y + h - 2.5);
    context.quadraticCurveTo(x + w - 2.5, y + h - 2.5, x + w - 2.5, y + h - r - 1);
    context.lineTo(x + w - 2.5, y + 12);
    context.stroke();

    // Inner lip.
    context.strokeStyle = 'rgba(150, 239, 255, 0.11)';
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(INNER.x, INNER.y);
    context.lineTo(INNER.x, INNER.y + INNER.h - INNER.radius);
    context.quadraticCurveTo(INNER.x, INNER.y + INNER.h, INNER.x + INNER.radius, INNER.y + INNER.h);
    context.lineTo(INNER.x + INNER.w - INNER.radius, INNER.y + INNER.h);
    context.quadraticCurveTo(INNER.x + INNER.w, INNER.y + INNER.h, INNER.x + INNER.w, INNER.y + INNER.h - INNER.radius);
    context.lineTo(INNER.x + INNER.w, INNER.y);
    context.stroke();

    // Open-top rim.
    context.strokeStyle = 'rgba(151, 245, 255, 0.42)';
    context.lineWidth = 2.2;
    context.shadowColor = 'rgba(86, 232, 255, 0.35)';
    context.shadowBlur = 10;
    context.beginPath();
    context.moveTo(x + 1, y + 2);
    context.lineTo(x + 82, y + 2);
    context.moveTo(x + w - 82, y + 2);
    context.lineTo(x + w - 1, y + 2);
    context.stroke();
    context.shadowBlur = 0;

    // Calibration ticks.
    context.strokeStyle = 'rgba(148, 239, 255, 0.14)';
    context.lineWidth = 1;
    const levels = [0.23, 0.46, 0.69];
    for (const fraction of levels) {
      const tickY = INNER.y + INNER.h * fraction;
      context.beginPath();
      context.moveTo(x + 4, tickY);
      context.lineTo(x + 13, tickY);
      context.moveTo(x + w - 4, tickY);
      context.lineTo(x + w - 13, tickY);
      context.stroke();
    }

    // Base glow and corner gem lights.
    context.globalCompositeOperation = 'lighter';
    const baseGlow = context.createLinearGradient(x + 45, 0, x + w - 45, 0);
    baseGlow.addColorStop(0, 'rgba(95, 240, 255, 0)');
    baseGlow.addColorStop(0.18, 'rgba(95, 240, 255, 0.34)');
    baseGlow.addColorStop(0.82, 'rgba(154, 137, 255, 0.32)');
    baseGlow.addColorStop(1, 'rgba(154, 137, 255, 0)');
    context.strokeStyle = baseGlow;
    context.lineWidth = 1.3;
    context.beginPath();
    context.moveTo(x + 45, y + h - 5);
    context.lineTo(x + w - 45, y + h - 5);
    context.stroke();

    for (const gemX of [x + 16, x + w - 16]) {
      const gem = context.createRadialGradient(gemX, y + h - 15, 0, gemX, y + h - 15, 17);
      gem.addColorStop(0, 'rgba(160, 253, 255, 0.48)');
      gem.addColorStop(1, 'rgba(103, 242, 255, 0)');
      context.fillStyle = gem;
      context.beginPath();
      context.arc(gemX, y + h - 15, 17, 0, TAU);
      context.fill();
    }

    const rimPulse = 0.2 + Math.sin(now * 1.4) * 0.045;
    context.strokeStyle = `rgba(143, 238, 255, ${rimPulse})`;
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(x + 14, y + 9);
    context.lineTo(x + 14, y + h - r);
    context.stroke();
    context.restore();
    context.globalAlpha = 1;
    context.globalCompositeOperation = 'source-over';
  }

  /* ==========================================================================
     Rendering — planets
     ========================================================================== */

  function drawPlanet(drawContext, x, y, radius, level, angle, options = {}) {
    const data = levelData(level);
    const now = options.now == null ? performance.now() / 1000 : options.now;
    const preview = Boolean(options.preview);
    const seed = options.seed || 0;
    const isSun = level === LEVELS.length;
    const hasRing = level === 8 || level === 9;

    drawContext.save();
    drawContext.translate(x, y);

    // Soft planetary aura.
    if (!preview || isSun) {
      drawContext.save();
      drawContext.globalCompositeOperation = 'lighter';
      const auraRadius = radius * (isSun ? 2.0 : 1.42);
      const aura = drawContext.createRadialGradient(0, 0, radius * 0.58, 0, 0, auraRadius);
      aura.addColorStop(0, data.glow);
      aura.addColorStop(0.48, data.glow.replace(/[\d.]+\)$/g, '0.06)'));
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      drawContext.fillStyle = aura;
      drawContext.beginPath();
      drawContext.arc(0, 0, auraRadius, 0, TAU);
      drawContext.fill();
      drawContext.restore();
    }

    if (isSun) {
      drawSunCorona(drawContext, radius, now, seed, preview);
    }

    if (hasRing) {
      drawPlanetRing(drawContext, radius, level, false, preview);
    }

    // The planet body.
    drawContext.save();
    drawContext.beginPath();
    drawContext.arc(0, 0, radius, 0, TAU);
    drawContext.clip();

    const bodyGradient = drawContext.createRadialGradient(
      -radius * 0.38,
      -radius * 0.45,
      radius * 0.035,
      radius * 0.04,
      radius * 0.03,
      radius * 1.1
    );
    bodyGradient.addColorStop(0, data.light);
    bodyGradient.addColorStop(0.3, data.mid);
    bodyGradient.addColorStop(0.76, data.mid);
    bodyGradient.addColorStop(1, data.dark);
    drawContext.fillStyle = bodyGradient;
    drawContext.fillRect(-radius, -radius, radius * 2, radius * 2);

    drawPlanetSurface(drawContext, level, radius, angle, now, preview);

    // Shade the lower-right hemisphere to make the sphere feel volumetric.
    const shade = drawContext.createRadialGradient(
      -radius * 0.34,
      -radius * 0.44,
      radius * 0.08,
      radius * 0.25,
      radius * 0.33,
      radius * 1.23
    );
    shade.addColorStop(0, 'rgba(2, 3, 15, 0)');
    shade.addColorStop(0.54, 'rgba(2, 3, 15, 0.015)');
    shade.addColorStop(0.82, 'rgba(3, 4, 17, 0.19)');
    shade.addColorStop(1, 'rgba(2, 3, 14, 0.53)');
    drawContext.fillStyle = shade;
    drawContext.beginPath();
    drawContext.arc(0, 0, radius, 0, TAU);
    drawContext.fill();

    // Glassy upper-left specular highlight.
    drawContext.save();
    drawContext.globalCompositeOperation = 'screen';
    const gloss = drawContext.createLinearGradient(
      -radius * 0.72,
      -radius * 0.74,
      -radius * 0.02,
      -radius * 0.05
    );
    gloss.addColorStop(0, 'rgba(255, 255, 255, 0.21)');
    gloss.addColorStop(0.48, 'rgba(255, 255, 255, 0.06)');
    gloss.addColorStop(1, 'rgba(255, 255, 255, 0)');
    drawContext.fillStyle = gloss;
    drawContext.beginPath();
    drawContext.ellipse(-radius * 0.38, -radius * 0.45, radius * 0.34, radius * 0.17, -0.7, 0, TAU);
    drawContext.fill();
    drawContext.restore();

    // Inner rim glow.
    drawContext.strokeStyle = 'rgba(255, 255, 255, 0.11)';
    drawContext.lineWidth = Math.max(0.7, radius * 0.018);
    drawContext.beginPath();
    drawContext.arc(0, 0, radius * 0.94, Math.PI * 1.02, Math.PI * 1.7);
    drawContext.stroke();
    drawContext.restore();

    if (hasRing) {
      drawPlanetRing(drawContext, radius, level, true, preview);
    }

    drawPlanetFace(drawContext, radius, level, now, seed, preview);

    // Outer outline.
    drawContext.strokeStyle = isSun ? 'rgba(255, 228, 150, 0.36)' : 'rgba(6, 9, 22, 0.38)';
    drawContext.lineWidth = Math.max(1, radius * 0.026);
    drawContext.beginPath();
    drawContext.arc(0, 0, radius - drawContext.lineWidth * 0.35, 0, TAU);
    drawContext.stroke();

    drawContext.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    drawContext.lineWidth = Math.max(0.7, radius * 0.014);
    drawContext.beginPath();
    drawContext.arc(0, 0, radius * 0.965, Math.PI * 1.08, Math.PI * 1.55);
    drawContext.stroke();

    // Tiny highlight glint.
    drawContext.save();
    drawContext.globalCompositeOperation = 'lighter';
    drawContext.fillStyle = 'rgba(255, 255, 255, 0.52)';
    drawContext.beginPath();
    drawContext.arc(-radius * 0.46, -radius * 0.48, Math.max(0.65, radius * 0.025), 0, TAU);
    drawContext.fill();
    drawContext.restore();

    drawContext.restore();
  }

  function drawSunCorona(drawContext, radius, now, seed, preview) {
    drawContext.save();
    drawContext.globalCompositeOperation = 'lighter';

    const pulse = 1 + Math.sin(now * 2.2 + seed) * 0.025;
    const outerGlow = drawContext.createRadialGradient(0, 0, radius * 0.78, 0, 0, radius * 2.05 * pulse);
    outerGlow.addColorStop(0, 'rgba(255, 249, 185, 0.32)');
    outerGlow.addColorStop(0.33, 'rgba(255, 195, 65, 0.16)');
    outerGlow.addColorStop(0.7, 'rgba(255, 119, 47, 0.065)');
    outerGlow.addColorStop(1, 'rgba(255, 80, 31, 0)');
    drawContext.fillStyle = outerGlow;
    drawContext.beginPath();
    drawContext.arc(0, 0, radius * 2.05 * pulse, 0, TAU);
    drawContext.fill();

    const flameCount = preview ? 10 : 17;
    for (let index = 0; index < flameCount; index += 1) {
      const baseAngle = (index / flameCount) * TAU + now * 0.1 + seed * 0.11;
      const wobble = Math.sin(now * 2.4 + index * 1.63 + seed) * 0.055;
      const length = radius * (1.08 + 0.1 * Math.sin(index * 3.7 + now * 1.8 + seed) + 0.04);
      const width = radius * (0.065 + (index % 4) * 0.012);
      const flame = drawContext.createLinearGradient(radius * 0.88, 0, length, 0);
      flame.addColorStop(0, 'rgba(255, 240, 139, 0.5)');
      flame.addColorStop(0.45, 'rgba(255, 155, 58, 0.24)');
      flame.addColorStop(1, 'rgba(255, 101, 39, 0)');
      drawContext.save();
      drawContext.rotate(baseAngle + wobble);
      drawContext.fillStyle = flame;
      drawContext.beginPath();
      drawContext.moveTo(radius * 0.84, -width);
      drawContext.quadraticCurveTo(radius * 0.99, -width * 0.2, length, 0);
      drawContext.quadraticCurveTo(radius * 1.0, width * 0.22, radius * 0.84, width);
      drawContext.closePath();
      drawContext.fill();
      drawContext.restore();
    }

    drawContext.restore();
  }

  function drawPlanetRing(drawContext, radius, level, front, preview) {
    drawContext.save();
    const isSaturn = level === 8;
    const rotation = isSaturn ? -0.34 : -1.08;
    const specs = isSaturn
      ? [
        { rx: 1.74, ry: 0.34, width: 0.02, alpha: 0.45, color: 'rgba(255, 239, 184, 0.8)' },
        { rx: 1.64, ry: 0.3, width: 0.048, alpha: 0.36, color: 'rgba(255, 208, 123, 0.52)' },
        { rx: 1.84, ry: 0.39, width: 0.012, alpha: 0.28, color: 'rgba(255, 251, 220, 0.8)' }
      ]
      : [
        { rx: 1.28, ry: 0.16, width: 0.018, alpha: 0.55, color: 'rgba(196, 255, 255, 0.78)' },
        { rx: 1.36, ry: 0.2, width: 0.026, alpha: 0.23, color: 'rgba(111, 232, 237, 0.58)' }
      ];

    drawContext.rotate(rotation);
    const baseAlpha = front ? 1 : preview ? 0.45 : 0.58;
    for (const spec of specs) {
      drawContext.globalAlpha = spec.alpha * baseAlpha;
      drawContext.strokeStyle = spec.color;
      drawContext.lineWidth = Math.max(0.65, radius * spec.width);
      drawContext.beginPath();
      drawContext.ellipse(
        0,
        0,
        radius * spec.rx,
        radius * spec.ry,
        0,
        front ? 0 : Math.PI,
        front ? Math.PI : TAU
      );
      drawContext.stroke();
    }

    if (front) {
      const dustCount = isSaturn ? 5 : 3;
      for (let index = 0; index < dustCount; index += 1) {
        const angle = 0.25 + index * (Math.PI - 0.5) / Math.max(1, dustCount - 1);
        const x = Math.cos(angle) * radius * (isSaturn ? 1.7 : 1.3);
        const y = Math.sin(angle) * radius * (isSaturn ? 0.34 : 0.17);
        drawContext.globalAlpha = 0.38;
        drawContext.fillStyle = isSaturn ? '#fff4c6' : '#d7ffff';
        drawContext.beginPath();
        drawContext.arc(x, y, Math.max(0.6, radius * 0.012), 0, TAU);
        drawContext.fill();
      }
    }
    drawContext.restore();
    drawContext.globalAlpha = 1;
  }

  function drawPlanetSurface(drawContext, level, radius, angle, now, preview) {
    const r = radius;
    const rotateSurface = () => {
      drawContext.save();
      drawContext.rotate(angle);
    };

    switch (level) {
      case 1: {
        rotateSurface();
        drawContext.fillStyle = 'rgba(61, 52, 70, 0.2)';
        drawContext.beginPath();
        drawContext.ellipse(-r * 0.46, r * 0.12, r * 0.22, r * 0.16, 0.35, 0, TAU);
        drawContext.ellipse(r * 0.22, r * 0.42, r * 0.18, r * 0.13, -0.3, 0, TAU);
        drawContext.fill();
        drawCrater(drawContext, r * 0.33, -r * 0.28, r * 0.14, r * 0.1, 0.4);
        drawCrater(drawContext, -r * 0.28, -r * 0.46, r * 0.08, r * 0.06, -0.2);
        drawCrater(drawContext, -r * 0.02, r * 0.58, r * 0.07, r * 0.05, 0.1);
        drawContext.strokeStyle = 'rgba(255, 234, 200, 0.12)';
        drawContext.lineWidth = Math.max(0.6, r * 0.018);
        drawContext.beginPath();
        drawContext.moveTo(-r * 0.54, -r * 0.12);
        drawContext.quadraticCurveTo(-r * 0.2, -r * 0.01, r * 0.03, -r * 0.23);
        drawContext.quadraticCurveTo(r * 0.25, -r * 0.42, r * 0.52, -r * 0.28);
        drawContext.stroke();
        drawContext.restore();
        break;
      }
      case 2: {
        rotateSurface();
        drawContext.fillStyle = 'rgba(77, 86, 123, 0.19)';
        drawContext.beginPath();
        drawContext.ellipse(-r * 0.32, -r * 0.1, r * 0.27, r * 0.22, -0.2, 0, TAU);
        drawContext.ellipse(r * 0.22, r * 0.38, r * 0.2, r * 0.13, 0.25, 0, TAU);
        drawContext.fill();
        drawCrater(drawContext, r * 0.25, -r * 0.34, r * 0.13, r * 0.09, 0.2);
        drawCrater(drawContext, -r * 0.48, r * 0.4, r * 0.1, r * 0.07, -0.5);
        drawCrater(drawContext, r * 0.43, r * 0.12, r * 0.07, r * 0.05, 0.1);
        drawContext.fillStyle = 'rgba(255, 255, 255, 0.2)';
        drawContext.beginPath();
        drawContext.ellipse(-r * 0.34, -r * 0.55, r * 0.13, r * 0.05, -0.3, 0, TAU);
        drawContext.fill();
        drawContext.restore();
        break;
      }
      case 3: {
        rotateSurface();
        drawCrater(drawContext, 0.31 * r, -0.3 * r, 0.17 * r, 0.12 * r, 0.3);
        drawCrater(drawContext, -0.36 * r, 0.1 * r, 0.12 * r, 0.1 * r, -0.2);
        drawCrater(drawContext, 0.06 * r, 0.46 * r, 0.09 * r, 0.06 * r, 0.1);
        drawCrater(drawContext, -0.12 * r, -0.57 * r, 0.07 * r, 0.05 * r, 0);
        drawContext.strokeStyle = 'rgba(255, 246, 222, 0.15)';
        drawContext.lineWidth = Math.max(0.6, r * 0.014);
        drawContext.beginPath();
        drawContext.moveTo(-0.58 * r, -0.35 * r);
        drawContext.quadraticCurveTo(-0.28 * r, -0.4 * r, -0.12 * r, -0.2 * r);
        drawContext.moveTo(0.35 * r, 0.18 * r);
        drawContext.quadraticCurveTo(0.51 * r, 0.22 * r, 0.57 * r, 0.38 * r);
        drawContext.stroke();
        drawContext.restore();
        break;
      }
      case 4: {
        drawContext.save();
        drawContext.rotate(angle * 0.72);
        for (let index = 0; index < 4; index += 1) {
          const y = -r * 0.46 + index * r * 0.26;
          drawContext.strokeStyle = index % 2
            ? 'rgba(255, 244, 184, 0.3)'
            : 'rgba(178, 91, 60, 0.17)';
          drawContext.lineWidth = Math.max(1, r * (index % 2 ? 0.045 : 0.065));
          drawContext.lineCap = 'round';
          drawContext.beginPath();
          drawContext.moveTo(-r * 0.9, y + r * 0.08);
          drawContext.bezierCurveTo(-r * 0.4, y - r * 0.08, -r * 0.05, y + r * 0.13, r * 0.28, y - r * 0.01);
          drawContext.bezierCurveTo(r * 0.52, y - r * 0.1, r * 0.7, y + r * 0.025, r * 0.95, y - r * 0.03);
          drawContext.stroke();
        }
        drawContext.fillStyle = 'rgba(255, 253, 228, 0.24)';
        drawContext.beginPath();
        drawContext.ellipse(r * 0.26, -r * 0.24, r * 0.22, r * 0.06, 0.22, 0, TAU);
        drawContext.fill();
        drawContext.restore();
        break;
      }
      case 5: {
        drawContext.save();
        drawContext.rotate(angle);
        drawContext.fillStyle = 'rgba(74, 203, 139, 0.82)';
        drawContext.beginPath();
        drawContext.moveTo(-r * 0.2, -r * 0.57);
        drawContext.bezierCurveTo(-r * 0.44, -r * 0.44, -r * 0.47, -r * 0.18, -r * 0.29, -r * 0.14);
        drawContext.bezierCurveTo(-r * 0.2, -r * 0.1, -r * 0.24, r * 0.08, -r * 0.11, r * 0.2);
        drawContext.bezierCurveTo(r * 0.03, r * 0.3, -r * 0.01, r * 0.52, -r * 0.17, r * 0.59);
        drawContext.bezierCurveTo(-r * 0.37, r * 0.5, -r * 0.48, r * 0.24, -r * 0.46, r * 0.04);
        drawContext.bezierCurveTo(-r * 0.45, -r * 0.2, -r * 0.35, -r * 0.32, -r * 0.2, -r * 0.57);
        drawContext.closePath();
        drawContext.fill();

        drawContext.fillStyle = 'rgba(103, 222, 152, 0.7)';
        drawContext.beginPath();
        drawContext.moveTo(r * 0.18, -r * 0.42);
        drawContext.bezierCurveTo(r * 0.45, -r * 0.33, r * 0.57, -r * 0.08, r * 0.49, r * 0.12);
        drawContext.bezierCurveTo(r * 0.4, r * 0.23, r * 0.23, r * 0.15, r * 0.18, r * 0.3);
        drawContext.bezierCurveTo(r * 0.09, r * 0.16, r * 0.02, r * 0.04, r * 0.08, -r * 0.16);
        drawContext.bezierCurveTo(r * 0.12, -r * 0.26, r * 0.1, -r * 0.33, r * 0.18, -r * 0.42);
        drawContext.closePath();
        drawContext.fill();

        drawContext.fillStyle = 'rgba(130, 239, 171, 0.65)';
        drawContext.beginPath();
        drawContext.ellipse(r * 0.47, r * 0.46, r * 0.11, r * 0.07, -0.4, 0, TAU);
        drawContext.fill();
        drawContext.beginPath();
        drawContext.ellipse(-r * 0.52, -r * 0.05, r * 0.055, r * 0.04, 0.2, 0, TAU);
        drawContext.fill();

        drawContext.fillStyle = 'rgba(245, 255, 255, 0.5)';
        drawContext.beginPath();
        drawContext.ellipse(0, -r * 0.78, r * 0.35, r * 0.1, 0, 0, TAU);
        drawContext.fill();
        drawContext.beginPath();
        drawContext.ellipse(0, r * 0.8, r * 0.27, r * 0.08, 0, 0, TAU);
        drawContext.fill();

        drawContext.strokeStyle = 'rgba(238, 255, 255, 0.36)';
        drawContext.lineWidth = Math.max(0.9, r * 0.032);
        drawContext.lineCap = 'round';
        drawContext.beginPath();
        drawContext.moveTo(-r * 0.6, -r * 0.08);
        drawContext.quadraticCurveTo(-r * 0.25, -r * 0.25, r * 0.06, -r * 0.15);
        drawContext.quadraticCurveTo(r * 0.36, -r * 0.05, r * 0.66, -r * 0.2);
        drawContext.moveTo(-r * 0.46, r * 0.32);
        drawContext.quadraticCurveTo(-r * 0.18, r * 0.14, r * 0.2, r * 0.22);
        drawContext.quadraticCurveTo(r * 0.4, r * 0.28, r * 0.55, r * 0.16);
        drawContext.stroke();
        drawContext.restore();
        break;
      }
      case 6: {
        drawContext.save();
        drawContext.rotate(angle);
        drawContext.fillStyle = 'rgba(255, 231, 206, 0.28)';
        drawContext.beginPath();
        drawContext.ellipse(-r * 0.1, -r * 0.73, r * 0.33, r * 0.16, -0.1, 0, TAU);
        drawContext.fill();
        drawContext.strokeStyle = 'rgba(78, 37, 47, 0.27)';
        drawContext.lineWidth = Math.max(1, r * 0.065);
        drawContext.lineCap = 'round';
        drawContext.beginPath();
        drawContext.moveTo(-r * 0.56, r * 0.1);
        drawContext.bezierCurveTo(-r * 0.24, r * 0.03, -r * 0.12, r * 0.16, r * 0.1, r * 0.13);
        drawContext.bezierCurveTo(r * 0.31, r * 0.1, r * 0.44, -r * 0.02, r * 0.58, -r * 0.08);
        drawContext.stroke();
        drawContext.strokeStyle = 'rgba(255, 195, 143, 0.16)';
        drawContext.lineWidth = Math.max(0.7, r * 0.018);
        drawContext.beginPath();
        drawContext.moveTo(-r * 0.42, r * 0.22);
        drawContext.bezierCurveTo(-r * 0.1, r * 0.15, r * 0.18, r * 0.27, r * 0.5, r * 0.08);
        drawContext.stroke();
        drawCrater(drawContext, -r * 0.28, -r * 0.32, r * 0.12, r * 0.075, 0.2);
        drawCrater(drawContext, r * 0.32, r * 0.46, r * 0.08, r * 0.055, -0.3);
        drawContext.restore();
        break;
      }
      case 7: {
        const bands = [
          { y: -0.62, h: 0.15, color: 'rgba(255, 238, 205, 0.22)', wave: 0.018 },
          { y: -0.4, h: 0.2, color: 'rgba(107, 69, 55, 0.18)', wave: 0.024 },
          { y: -0.17, h: 0.13, color: 'rgba(255, 236, 201, 0.2)', wave: 0.015 },
          { y: -0.01, h: 0.09, color: 'rgba(255, 255, 235, 0.12)', wave: 0.018 },
          { y: 0.1, h: 0.19, color: 'rgba(116, 73, 59, 0.19)', wave: 0.025 },
          { y: 0.33, h: 0.12, color: 'rgba(255, 229, 187, 0.18)', wave: 0.016 },
          { y: 0.49, h: 0.15, color: 'rgba(99, 65, 59, 0.18)', wave: 0.02 }
        ];
        for (const band of bands) {
          drawGasBand(drawContext, r, band.y * r, band.h * r, band.color, band.wave * r);
        }

        const spotX = Math.cos(angle * 0.47) * r * 0.36 + r * 0.08;
        const spotY = r * 0.17 + Math.sin(angle * 0.47) * r * 0.06;
        drawContext.save();
        drawContext.translate(spotX, spotY);
        const spot = drawContext.createRadialGradient(-r * 0.03, -r * 0.02, 0, 0, 0, r * 0.2);
        spot.addColorStop(0, 'rgba(255, 179, 133, 0.76)');
        spot.addColorStop(0.35, 'rgba(190, 87, 68, 0.62)');
        spot.addColorStop(1, 'rgba(109, 49, 51, 0)');
        drawContext.fillStyle = spot;
        drawContext.beginPath();
        drawContext.ellipse(0, 0, r * 0.21, r * 0.13, -0.12, 0, TAU);
        drawContext.fill();
        drawContext.strokeStyle = 'rgba(255, 206, 162, 0.27)';
        drawContext.lineWidth = Math.max(0.6, r * 0.014);
        drawContext.beginPath();
        drawContext.ellipse(0, 0, r * 0.13, r * 0.075, 0.16, 0.2, Math.PI * 1.45);
        drawContext.stroke();
        drawContext.restore();

        drawContext.fillStyle = 'rgba(255, 247, 220, 0.22)';
        drawContext.beginPath();
        drawContext.ellipse(-r * 0.31, r * 0.31, r * 0.1, r * 0.04, 0.12, 0, TAU);
        drawContext.ellipse(r * 0.42, -r * 0.31, r * 0.06, r * 0.035, -0.1, 0, TAU);
        drawContext.fill();
        break;
      }
      case 8: {
        const bands = [
          { y: -0.55, h: 0.12, color: 'rgba(255, 247, 208, 0.19)', wave: 0.018 },
          { y: -0.29, h: 0.17, color: 'rgba(160, 120, 68, 0.11)', wave: 0.021 },
          { y: -0.04, h: 0.1, color: 'rgba(255, 246, 204, 0.16)', wave: 0.015 },
          { y: 0.18, h: 0.18, color: 'rgba(159, 120, 70, 0.1)', wave: 0.018 },
          { y: 0.44, h: 0.12, color: 'rgba(255, 243, 197, 0.16)', wave: 0.012 }
        ];
        for (const band of bands) {
          drawGasBand(drawContext, r, band.y * r, band.h * r, band.color, band.wave * r);
        }
        const glintAngle = angle * 0.42;
        drawContext.fillStyle = 'rgba(255, 251, 220, 0.18)';
        drawContext.beginPath();
        drawContext.ellipse(Math.cos(glintAngle) * r * 0.35, r * 0.1, r * 0.17, r * 0.055, 0.1, 0, TAU);
        drawContext.fill();
        break;
      }
      case 9: {
        const bands = [
          { y: -0.5, h: 0.12, color: 'rgba(226, 255, 255, 0.12)', wave: 0.012 },
          { y: -0.24, h: 0.16, color: 'rgba(50, 139, 163, 0.09)', wave: 0.015 },
          { y: 0.05, h: 0.1, color: 'rgba(229, 255, 255, 0.1)', wave: 0.012 },
          { y: 0.28, h: 0.15, color: 'rgba(46, 128, 156, 0.08)', wave: 0.015 }
        ];
        for (const band of bands) {
          drawGasBand(drawContext, r, band.y * r, band.h * r, band.color, band.wave * r);
        }
        drawContext.save();
        drawContext.translate(Math.cos(angle * 0.6) * r * 0.34, -r * 0.13);
        drawContext.save();
        drawContext.rotate(angle * 0.7);
        drawSnowflake(drawContext, 0, 0, r * 0.13, 'rgba(219, 255, 255, 0.48)');
        drawContext.restore();
        drawContext.restore();
        drawContext.fillStyle = 'rgba(197, 255, 255, 0.26)';
        for (let index = 0; index < 4; index += 1) {
          const sparkleAngle = angle + index * 1.9 + 0.6;
          const sparkleRadius = r * (0.22 + (index % 2) * 0.3);
          drawContext.beginPath();
          drawContext.arc(
            Math.cos(sparkleAngle) * sparkleRadius,
            Math.sin(sparkleAngle) * sparkleRadius,
            Math.max(0.7, r * 0.012),
            0,
            TAU
          );
          drawContext.fill();
        }
        break;
      }
      case 10: {
        const bands = [
          { y: -0.58, h: 0.13, color: 'rgba(157, 220, 255, 0.12)', wave: 0.018 },
          { y: -0.36, h: 0.18, color: 'rgba(16, 41, 111, 0.2)', wave: 0.022 },
          { y: -0.13, h: 0.14, color: 'rgba(115, 198, 255, 0.11)', wave: 0.014 },
          { y: 0.06, h: 0.22, color: 'rgba(16, 48, 111, 0.16)', wave: 0.022 },
          { y: 0.34, h: 0.14, color: 'rgba(139, 214, 255, 0.1)', wave: 0.018 }
        ];
        for (const band of bands) {
          drawGasBand(drawContext, r, band.y * r, band.h * r, band.color, band.wave * r);
        }
        drawContext.strokeStyle = 'rgba(206, 242, 255, 0.24)';
        drawContext.lineWidth = Math.max(0.7, r * 0.018);
        drawContext.lineCap = 'round';
        drawContext.beginPath();
        drawContext.moveTo(-r * 0.6, r * 0.05);
        drawContext.bezierCurveTo(-r * 0.18, -r * 0.13, r * 0.18, r * 0.23, r * 0.6, r * 0.02);
        drawContext.stroke();

        const stormX = Math.cos(angle * 0.5) * r * 0.4 + r * 0.04;
        const stormY = r * 0.21 + Math.sin(angle * 0.5) * r * 0.06;
        const storm = drawContext.createRadialGradient(stormX, stormY, 0, stormX, stormY, r * 0.2);
        storm.addColorStop(0, 'rgba(10, 33, 91, 0.55)');
        storm.addColorStop(0.62, 'rgba(24, 64, 137, 0.3)');
        storm.addColorStop(1, 'rgba(40, 96, 178, 0)');
        drawContext.fillStyle = storm;
        drawContext.beginPath();
        drawContext.ellipse(stormX, stormY, r * 0.2, r * 0.12, -0.2, 0, TAU);
        drawContext.fill();
        break;
      }
      case 11:
      default: {
        drawContext.save();
        drawContext.rotate(angle * 0.26);
        drawContext.globalCompositeOperation = 'screen';
        for (let index = 0; index < 9; index += 1) {
          const bandY = -r * 0.85 + index * r * 0.21;
          drawContext.strokeStyle = index % 2
            ? 'rgba(255, 255, 205, 0.14)'
            : 'rgba(255, 117, 43, 0.12)';
          drawContext.lineWidth = Math.max(1.2, r * 0.04);
          drawContext.beginPath();
          drawContext.moveTo(-r * 1.05, bandY);
          drawContext.bezierCurveTo(-r * 0.45, bandY - r * 0.08, r * 0.2, bandY + r * 0.07, r * 1.05, bandY - r * 0.02);
          drawContext.stroke();
        }
        drawContext.globalCompositeOperation = 'source-over';
        drawContext.fillStyle = 'rgba(195, 62, 28, 0.19)';
        drawContext.beginPath();
        drawContext.ellipse(r * 0.37, r * 0.25, r * 0.15, r * 0.095, 0.2, 0, TAU);
        drawContext.ellipse(-r * 0.48, -r * 0.24, r * 0.11, r * 0.07, -0.4, 0, TAU);
        drawContext.fill();
        drawContext.fillStyle = 'rgba(255, 255, 214, 0.24)';
        drawContext.beginPath();
        drawContext.ellipse(-r * 0.15, -r * 0.53, r * 0.25, r * 0.08, 0.15, 0, TAU);
        drawContext.fill();
        drawContext.restore();
        break;
      }
    }
  }

  function drawGasBand(drawContext, radius, y, height, color, wave) {
    drawContext.beginPath();
    drawContext.moveTo(-radius * 1.08, y + wave * 0.2);
    drawContext.bezierCurveTo(-radius * 0.5, y - wave, radius * 0.12, y + wave * 0.8, radius * 1.08, y - wave * 0.2);
    drawContext.lineTo(radius * 1.08, y + height - wave * 0.2);
    drawContext.bezierCurveTo(radius * 0.16, y + height + wave * 0.8, -radius * 0.52, y + height - wave, -radius * 1.08, y + height + wave * 0.2);
    drawContext.closePath();
    drawContext.fillStyle = color;
    drawContext.fill();
  }

  function drawCrater(drawContext, x, y, rx, ry, rotation = 0) {
    drawContext.save();
    drawContext.translate(x, y);
    drawContext.rotate(rotation);
    const crater = drawContext.createRadialGradient(-rx * 0.2, -ry * 0.25, 0, 0, 0, Math.max(rx, ry));
    crater.addColorStop(0, 'rgba(35, 28, 45, 0.26)');
    crater.addColorStop(0.6, 'rgba(32, 27, 43, 0.23)');
    crater.addColorStop(0.82, 'rgba(255, 243, 221, 0.12)');
    crater.addColorStop(1, 'rgba(255, 255, 255, 0)');
    drawContext.fillStyle = crater;
    drawContext.beginPath();
    drawContext.ellipse(0, 0, rx, ry, 0, 0, TAU);
    drawContext.fill();
    drawContext.strokeStyle = 'rgba(255, 243, 223, 0.12)';
    drawContext.lineWidth = Math.max(0.5, rx * 0.08);
    drawContext.beginPath();
    drawContext.ellipse(0, 0, rx * 0.92, ry * 0.92, 0, Math.PI * 1.03, Math.PI * 1.68);
    drawContext.stroke();
    drawContext.restore();
  }

  function drawPlanetFace(drawContext, radius, level, now, seed, preview) {
    const r = radius;
    const style = levelData(level).face;
    const isSun = level === LEVELS.length;
    const ink = isSun ? 'rgba(91, 42, 22, 0.88)' : 'rgba(35, 28, 43, 0.86)';
    const eyeSeparation = r * 0.255;
    const eyeY = -r * 0.055;
    const eyeWidth = r * (style === 'dreamy' || style === 'happy' ? 0.132 : 0.12);
    const eyeHeight = r * (style === 'dreamy' || style === 'happy' ? 0.168 : 0.148);
    const blink = !preview && Math.sin(now * 1.75 + seed * 9.13 + level * 0.7) > 0.991;
    const lineWidth = Math.max(0.75, r * 0.021);
    const openEyes = ['worried', 'determined', 'happy', 'cheeky', 'shy', 'dreamy'].includes(style);
    const closedHappy = ['joyful', 'serene', 'ecstatic'].includes(style);
    const closedSleepy = style === 'sleepy';
    const closedCool = style === 'cool';

    // Soft blush for almost every little celestial body.
    drawContext.save();
    const blushColor = isSun ? 'rgba(217, 91, 48, 0.3)' : 'rgba(255, 119, 151, 0.23)';
    drawContext.fillStyle = blushColor;
    drawContext.beginPath();
    drawContext.ellipse(-r * 0.42, r * 0.145, r * 0.135, r * 0.062, -0.1, 0, TAU);
    drawContext.fill();
    drawContext.beginPath();
    drawContext.ellipse(r * 0.42, r * 0.145, r * 0.135, r * 0.062, 0.1, 0, TAU);
    drawContext.fill();
    drawContext.restore();

    // Eyebrows.
    drawContext.save();
    drawContext.strokeStyle = ink;
    drawContext.fillStyle = ink;
    drawContext.lineWidth = Math.max(0.9, r * 0.028);
    drawContext.lineCap = 'round';
    if (style === 'worried') {
      drawContext.beginPath();
      drawContext.moveTo(-eyeSeparation - eyeWidth * 0.9, eyeY - eyeHeight * 1.65);
      drawContext.quadraticCurveTo(-eyeSeparation, eyeY - eyeHeight * 1.9, -eyeSeparation + eyeWidth * 0.7, eyeY - eyeHeight * 1.28);
      drawContext.moveTo(eyeSeparation + eyeWidth * 0.9, eyeY - eyeHeight * 1.65);
      drawContext.quadraticCurveTo(eyeSeparation, eyeY - eyeHeight * 1.9, eyeSeparation - eyeWidth * 0.7, eyeY - eyeHeight * 1.28);
      drawContext.stroke();
    } else if (style === 'determined') {
      drawContext.beginPath();
      drawContext.moveTo(-eyeSeparation - eyeWidth, eyeY - eyeHeight * 1.45);
      drawContext.lineTo(-eyeSeparation + eyeWidth * 0.5, eyeY - eyeHeight * 1.12);
      drawContext.moveTo(eyeSeparation + eyeWidth, eyeY - eyeHeight * 1.45);
      drawContext.lineTo(eyeSeparation - eyeWidth * 0.5, eyeY - eyeHeight * 1.12);
      drawContext.stroke();
    } else if (style === 'cheeky') {
      drawContext.beginPath();
      drawContext.moveTo(-eyeSeparation - eyeWidth, eyeY - eyeHeight * 1.28);
      drawContext.quadraticCurveTo(-eyeSeparation, eyeY - eyeHeight * 1.72, -eyeSeparation + eyeWidth, eyeY - eyeHeight * 1.2);
      drawContext.stroke();
      drawContext.beginPath();
      drawContext.moveTo(eyeSeparation - eyeWidth, eyeY - eyeHeight * 1.72);
      drawContext.quadraticCurveTo(eyeSeparation, eyeY - eyeHeight * 2.1, eyeSeparation + eyeWidth, eyeY - eyeHeight * 1.58);
      drawContext.stroke();
    } else if (style === 'shy') {
      drawContext.beginPath();
      drawContext.moveTo(-eyeSeparation - eyeWidth * 0.8, eyeY - eyeHeight * 1.25);
      drawContext.lineTo(-eyeSeparation + eyeWidth * 0.85, eyeY - eyeHeight * 1.4);
      drawContext.moveTo(eyeSeparation + eyeWidth * 0.8, eyeY - eyeHeight * 1.25);
      drawContext.lineTo(eyeSeparation - eyeWidth * 0.85, eyeY - eyeHeight * 1.4);
      drawContext.stroke();
    }
    drawContext.restore();

    const drawOpen = (eyeX, offsetX, offsetY, scale = 1) => {
      drawOpenEye(
        drawContext,
        eyeX,
        eyeY,
        eyeWidth * scale,
        eyeHeight * scale,
        ink,
        offsetX,
        offsetY
      );
    };

    if (openEyes && !blink) {
      if (style === 'cheeky') {
        drawClosedEye(drawContext, -eyeSeparation, eyeY, eyeWidth, eyeHeight, ink, 'up', false);
        drawOpen(eyeSeparation, 0.1, 0.08);
      } else if (style === 'shy') {
        drawOpen(-eyeSeparation, 0.16, 0.2);
        drawOpen(eyeSeparation, 0.16, 0.2);
      } else if (style === 'worried') {
        drawOpen(-eyeSeparation, -0.06, 0.22, 0.94);
        drawOpen(eyeSeparation, -0.06, 0.22, 0.94);
      } else if (style === 'determined') {
        drawOpen(-eyeSeparation, 0.08, 0.02, 0.9);
        drawOpen(eyeSeparation, 0.08, 0.02, 0.9);
        drawContext.save();
        drawContext.fillStyle = 'rgba(60, 43, 44, 0.2)';
        drawContext.beginPath();
        drawContext.ellipse(-eyeSeparation, eyeY - eyeHeight * 0.48, eyeWidth * 0.95, eyeHeight * 0.3, -0.06, 0, TAU);
        drawContext.ellipse(eyeSeparation, eyeY - eyeHeight * 0.48, eyeWidth * 0.95, eyeHeight * 0.3, 0.06, 0, TAU);
        drawContext.fill();
        drawContext.restore();
      } else {
        drawOpen(-eyeSeparation, 0.02, 0.04);
        drawOpen(eyeSeparation, 0.02, 0.04);
      }
    } else if (openEyes && blink) {
      drawClosedEye(drawContext, -eyeSeparation, eyeY, eyeWidth, eyeHeight, ink, 'down', false);
      drawClosedEye(drawContext, eyeSeparation, eyeY, eyeWidth, eyeHeight, ink, 'down', false);
    }

    if (closedHappy) {
      drawClosedEye(drawContext, -eyeSeparation, eyeY, eyeWidth, eyeHeight, ink, 'up', false);
      drawClosedEye(drawContext, eyeSeparation, eyeY, eyeWidth, eyeHeight, ink, 'up', false);
    }

    if (closedSleepy) {
      drawClosedEye(drawContext, -eyeSeparation, eyeY, eyeWidth, eyeHeight, ink, 'down', true);
      drawClosedEye(drawContext, eyeSeparation, eyeY, eyeWidth, eyeHeight, ink, 'down', true);
    }

    if (closedCool) {
      drawClosedEye(drawContext, -eyeSeparation, eyeY, eyeWidth, eyeHeight, ink, 'flat', true);
      drawClosedEye(drawContext, eyeSeparation, eyeY, eyeWidth, eyeHeight, ink, 'flat', true);
    }

    // Mouths.
    drawContext.save();
    drawContext.strokeStyle = ink;
    drawContext.fillStyle = ink;
    drawContext.lineWidth = Math.max(0.9, r * 0.026);
    drawContext.lineCap = 'round';
    const mouthY = r * 0.2;
    if (style === 'worried') {
      drawContext.beginPath();
      drawContext.moveTo(-r * 0.09, mouthY);
      drawContext.quadraticCurveTo(-r * 0.03, mouthY + r * 0.045, 0, mouthY);
      drawContext.quadraticCurveTo(r * 0.04, mouthY - r * 0.02, r * 0.09, mouthY + r * 0.012);
      drawContext.stroke();
    } else if (style === 'sleepy') {
      drawContext.beginPath();
      drawContext.ellipse(0, mouthY, r * 0.045, r * 0.055, 0, 0, TAU);
      drawContext.fillStyle = 'rgba(64, 39, 43, 0.44)';
      drawContext.fill();
    } else if (style === 'determined') {
      drawContext.beginPath();
      drawContext.moveTo(-r * 0.105, mouthY);
      drawContext.quadraticCurveTo(-r * 0.02, mouthY + r * 0.055, r * 0.09, mouthY - r * 0.01);
      drawContext.stroke();
    } else if (style === 'joyful' || style === 'serene') {
      drawContext.beginPath();
      drawContext.moveTo(-r * 0.092, mouthY - r * 0.015);
      drawContext.quadraticCurveTo(0, mouthY + r * 0.085, r * 0.092, mouthY - r * 0.015);
      drawContext.stroke();
    } else if (style === 'happy') {
      drawOpenMouth(drawContext, 0, mouthY, r * 0.1, r * 0.085, ink, false);
    } else if (style === 'cheeky') {
      drawContext.beginPath();
      drawContext.moveTo(-r * 0.09, mouthY - r * 0.005);
      drawContext.quadraticCurveTo(0, mouthY + r * 0.06, r * 0.12, mouthY - r * 0.045);
      drawContext.stroke();
      drawContext.fillStyle = '#fff6e5';
      drawContext.beginPath();
      drawContext.moveTo(r * 0.045, mouthY + r * 0.022);
      drawContext.lineTo(r * 0.078, mouthY + r * 0.068);
      drawContext.lineTo(r * 0.095, mouthY + r * 0.005);
      drawContext.closePath();
      drawContext.fill();
    } else if (style === 'shy') {
      drawContext.beginPath();
      drawContext.moveTo(-r * 0.065, mouthY);
      drawContext.quadraticCurveTo(0, mouthY + r * 0.042, r * 0.068, mouthY + r * 0.005);
      drawContext.stroke();
    } else if (style === 'cool') {
      drawContext.beginPath();
      drawContext.moveTo(-r * 0.085, mouthY);
      drawContext.quadraticCurveTo(0, mouthY + r * 0.028, r * 0.1, mouthY - r * 0.025);
      drawContext.stroke();
    } else if (style === 'dreamy') {
      drawOpenMouth(drawContext, 0, mouthY, r * 0.075, r * 0.063, ink, false);
    } else if (style === 'ecstatic') {
      drawOpenMouth(drawContext, 0, mouthY + r * 0.01, r * 0.14, r * 0.115, ink, true);
    }
    drawContext.restore();

    // Little personality details.
    drawContext.save();
    if (style === 'worried') {
      const sweat = drawContext.createLinearGradient(r * 0.48, -r * 0.18, r * 0.55, r * 0.02);
      sweat.addColorStop(0, 'rgba(193, 251, 255, 0.74)');
      sweat.addColorStop(1, 'rgba(105, 190, 235, 0.2)');
      drawContext.fillStyle = sweat;
      drawContext.beginPath();
      drawContext.moveTo(r * 0.5, -r * 0.29);
      drawContext.quadraticCurveTo(r * 0.58, -r * 0.13, r * 0.51, -r * 0.08);
      drawContext.quadraticCurveTo(r * 0.44, -r * 0.15, r * 0.5, -r * 0.29);
      drawContext.fill();
    } else if (style === 'sleepy') {
      drawContext.fillStyle = 'rgba(232, 247, 255, 0.56)';
      drawContext.textAlign = 'center';
      drawContext.textBaseline = 'middle';
      drawContext.font = `800 ${Math.max(5, r * 0.17)}px ${UI_FONT}`;
      drawContext.fillText('z', r * 0.44, -r * 0.36);
      drawContext.font = `800 ${Math.max(4, r * 0.11)}px ${UI_FONT}`;
      drawContext.fillText('z', r * 0.55, -r * 0.49);
    } else if (style === 'happy') {
      drawContext.fillStyle = 'rgba(89, 61, 71, 0.25)';
      for (const side of [-1, 1]) {
        for (let index = 0; index < 3; index += 1) {
          drawContext.beginPath();
          drawContext.arc(side * r * (0.35 + index * 0.055), r * 0.115 + (index % 2) * r * 0.025, Math.max(0.45, r * 0.007), 0, TAU);
          drawContext.fill();
        }
      }
    } else if (style === 'shy') {
      drawHeart(drawContext, r * 0.52, r * 0.29, r * 0.07, 'rgba(255, 137, 165, 0.48)');
    } else if (style === 'cool') {
      drawSnowflake(drawContext, -r * 0.51, -r * 0.32, r * 0.09, 'rgba(229, 255, 255, 0.5)');
    } else if (style === 'dreamy') {
      drawSparkle(drawContext, r * 0.53, -r * 0.3, r * 0.07, 'rgba(235, 255, 255, 0.8)', 0.2, 1);
      drawSparkle(drawContext, -r * 0.56, r * 0.05, r * 0.045, 'rgba(200, 239, 255, 0.65)', 0, 1);
    } else if (style === 'ecstatic') {
      drawSparkle(drawContext, r * 0.58, -r * 0.08, r * 0.055, 'rgba(255, 249, 199, 0.72)', 0, 1);
      drawSparkle(drawContext, -r * 0.6, -r * 0.2, r * 0.04, 'rgba(255, 241, 163, 0.55)', 0, 1);
    }
    drawContext.restore();
  }

  function drawOpenEye(drawContext, x, y, width, height, ink, lookX = 0, lookY = 0) {
    drawContext.save();
    drawContext.beginPath();
    drawContext.ellipse(x, y, width, height, 0, 0, TAU);
    drawContext.fillStyle = 'rgba(255, 249, 239, 0.96)';
    drawContext.fill();
    drawContext.strokeStyle = ink;
    drawContext.lineWidth = Math.max(0.7, width * 0.16);
    drawContext.stroke();

    const pupilX = x + width * (0.08 + lookX * 0.3);
    const pupilY = y + height * (0.07 + lookY * 0.2);
    drawContext.beginPath();
    drawContext.ellipse(pupilX, pupilY, width * 0.48, height * 0.54, 0, 0, TAU);
    drawContext.fillStyle = 'rgba(36, 29, 43, 0.94)';
    drawContext.fill();

    drawContext.fillStyle = 'rgba(255, 255, 255, 0.92)';
    drawContext.beginPath();
    drawContext.arc(pupilX - width * 0.16, pupilY - height * 0.2, Math.max(0.45, width * 0.19), 0, TAU);
    drawContext.fill();
    drawContext.globalAlpha = 0.6;
    drawContext.beginPath();
    drawContext.arc(pupilX + width * 0.15, pupilY + height * 0.16, Math.max(0.3, width * 0.09), 0, TAU);
    drawContext.fill();
    drawContext.restore();
  }

  function drawClosedEye(drawContext, x, y, width, height, ink, form, lashes) {
    drawContext.save();
    drawContext.strokeStyle = ink;
    drawContext.fillStyle = ink;
    drawContext.lineWidth = Math.max(0.8, width * 0.19);
    drawContext.lineCap = 'round';
    drawContext.beginPath();
    if (form === 'up') {
      drawContext.moveTo(x - width, y + height * 0.12);
      drawContext.quadraticCurveTo(x, y - height * 0.8, x + width, y + height * 0.12);
    } else if (form === 'down') {
      drawContext.moveTo(x - width, y - height * 0.04);
      drawContext.quadraticCurveTo(x, y + height * 0.55, x + width, y - height * 0.04);
    } else {
      drawContext.moveTo(x - width, y);
      drawContext.lineTo(x + width, y);
    }
    drawContext.stroke();

    if (lashes) {
      drawContext.lineWidth = Math.max(0.5, width * 0.1);
      drawContext.beginPath();
      drawContext.moveTo(x + width * 0.7, y + (form === 'down' ? height * 0.18 : 0));
      drawContext.lineTo(x + width * 0.96, y - height * 0.2);
      drawContext.stroke();
    }
    drawContext.restore();
  }

  function drawOpenMouth(drawContext, x, y, width, height, ink, tongue) {
    drawContext.save();
    drawContext.beginPath();
    drawContext.moveTo(x - width, y - height * 0.02);
    drawContext.quadraticCurveTo(x, y - height * 0.85, x + width, y - height * 0.02);
    drawContext.quadraticCurveTo(x + width * 0.72, y + height * 1.15, x, y + height);
    drawContext.quadraticCurveTo(x - width * 0.72, y + height * 1.15, x - width, y - height * 0.02);
    drawContext.closePath();
    drawContext.fillStyle = 'rgba(69, 37, 39, 0.82)';
    drawContext.fill();
    drawContext.strokeStyle = ink;
    drawContext.lineWidth = Math.max(0.6, width * 0.1);
    drawContext.stroke();

    if (tongue) {
      drawContext.save();
      drawContext.beginPath();
      drawContext.ellipse(x, y + height * 0.72, width * 0.55, height * 0.25, 0, 0, Math.PI);
      drawContext.fillStyle = 'rgba(255, 142, 143, 0.8)';
      drawContext.fill();
      drawContext.restore();
    }
    drawContext.restore();
  }

  function drawHeart(drawContext, x, y, size, color) {
    drawContext.save();
    drawContext.translate(x, y);
    drawContext.fillStyle = color;
    drawContext.beginPath();
    drawContext.moveTo(0, size * 0.82);
    drawContext.bezierCurveTo(-size * 1.25, -size * 0.02, -size * 0.8, -size * 0.85, 0, -size * 0.32);
    drawContext.bezierCurveTo(size * 0.8, -size * 0.85, size * 1.25, -size * 0.02, 0, size * 0.82);
    drawContext.fill();
    drawContext.restore();
  }

  function drawSnowflake(drawContext, x, y, size, color) {
    drawContext.save();
    drawContext.translate(x, y);
    drawContext.strokeStyle = color;
    drawContext.lineWidth = Math.max(0.5, size * 0.12);
    drawContext.lineCap = 'round';
    for (let index = 0; index < 3; index += 1) {
      const angle = (index / 3) * Math.PI;
      drawContext.beginPath();
      drawContext.moveTo(-Math.cos(angle) * size, -Math.sin(angle) * size);
      drawContext.lineTo(Math.cos(angle) * size, Math.sin(angle) * size);
      drawContext.stroke();
    }
    drawContext.restore();
  }

  function drawSparkle(drawContext, x, y, size, color, rotation = 0, alpha = 1) {
    drawContext.save();
    drawContext.translate(x, y);
    drawContext.rotate(rotation);
    drawContext.globalAlpha *= alpha;
    drawContext.fillStyle = color;
    drawContext.beginPath();
    drawContext.moveTo(0, -size);
    drawContext.quadraticCurveTo(size * 0.16, -size * 0.16, size, 0);
    drawContext.quadraticCurveTo(size * 0.16, size * 0.16, 0, size);
    drawContext.quadraticCurveTo(-size * 0.16, size * 0.16, -size, 0);
    drawContext.quadraticCurveTo(-size * 0.16, -size * 0.16, 0, -size);
    drawContext.fill();
    drawContext.restore();
  }

  /* ==========================================================================
     Event wiring & boot
     ========================================================================== */

  function bindEvents() {
    window.addEventListener('pointerdown', () => sound.unlock(), { capture: true, passive: true });

    dom.canvas.addEventListener('pointerdown', handlePointerDown);
    dom.canvas.addEventListener('pointermove', handlePointerMove);
    dom.canvas.addEventListener('pointerup', handlePointerUp);
    dom.canvas.addEventListener('pointercancel', handlePointerCancel);
    dom.canvas.addEventListener('pointerleave', () => {
      if (!game.pointerActive) {
        game.meteor.hoverId = null;
        dom.canvas.style.cursor = 'crosshair';
      }
    });
    dom.canvas.addEventListener('dblclick', (event) => event.preventDefault());
    dom.canvas.addEventListener('contextmenu', (event) => event.preventDefault());

    dom.soundButton.addEventListener('click', () => {
      sound.toggle();
      updateSoundButton();
    });

    dom.shareButton.addEventListener('click', () => {
      shareGameScore(game.score);
    });

    dom.shareOverButton.addEventListener('click', () => {
      shareGameScore(game.score);
    });

    dom.boosterShake.addEventListener('click', () => {
      sound.unlock();
      if (adBusy || game.state !== 'playing' || game.meteor.active) return;
      requestRewardedVideo(activateShakeBooster);
    });

    dom.boosterMeteor.addEventListener('click', () => {
      sound.unlock();
      if (adBusy || game.state !== 'playing' || game.meteor.active) return;
      if (game.bodies.length === 0) {
        showToast(t('meteorEmpty'), '', 2200);
        return;
      }
      requestRewardedVideo(activateMeteorTarget);
    });

    dom.boosterUpgrade.addEventListener('click', () => {
      sound.unlock();
      if (adBusy || game.state !== 'playing' || game.meteor.active) return;
      if (game.current >= LEVELS.length) {
        showToast(t('upgradeMax'), '', 2100);
        return;
      }
      requestRewardedVideo(activateUpgradeBooster);
    });

    dom.secondChanceButton.addEventListener('click', () => {
      sound.unlock();
      if (adBusy || game.state !== 'over') return;
      requestRewardedVideo(grantSecondChance);
    });

    dom.restartButton.addEventListener('click', () => {
      sound.unlock();
      if (adBusy) return;
      requestInterstitialAd(() => startNewGame());
    });

    dom.cancelMode.addEventListener('click', () => {
      sound.unlock();
      cancelMeteorTarget(true);
    });

    document.addEventListener('keydown', handleKeyDown);

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        addPause('visibility');
        sound.suspend();
        persistBestLocally();
      } else {
        removePause('visibility');
        if (document.hasFocus()) removePause('focus');
        lastFrameTime = performance.now();
        syncControls();
      }
    });

    window.addEventListener('blur', () => {
      if (!document.hidden) addPause('focus');
    });
    window.addEventListener('focus', () => {
      removePause('focus');
    });

    const handleViewportChange = () => {
      applyTelegramInsets();
      scheduleResize();
    };
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('orientationchange', () => {
      window.setTimeout(handleViewportChange, 120);
    });
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleViewportChange);
    }
    if (window.ResizeObserver) {
      const observer = new ResizeObserver(scheduleResize);
      observer.observe(dom.stage);
    }

    window.addEventListener('pagehide', () => {
      persistBestLocally();
      const cloud = getTelegramCloudStorage();
      if (cloud && game.best > 0) {
        try {
          cloud.setItem(TELEGRAM_CLOUD_KEYS.best, String(game.best));
        } catch (error) {
          /* Best effort on unload. */
        }
      }
    });

    document.addEventListener('contextmenu', (event) => {
      event.preventDefault();
    });
    document.addEventListener('selectstart', (event) => {
      if (!event.target.closest('input, textarea')) event.preventDefault();
    });
    document.addEventListener('gesturestart', (event) => {
      event.preventDefault();
    }, { passive: false });
    document.addEventListener('dblclick', (event) => {
      event.preventDefault();
    }, { passive: false });
  }

  function frameLoop(now) {
    const dt = clamp((now - lastFrameTime) / 1000, 0, 0.05);
    lastFrameTime = now;

    if (!isGameplayPaused()) {
      if (game.state === 'playing' && !game.meteor.active) {
        updateSimulation(dt, now);
      }
      updateVisuals(dt);
    }

    updateComboHUD(now);

    drawFrame(now);

    requestAnimationFrame(frameLoop);
  }

  function initialize() {
    setupTelegramWebApp();
    initAdsGramControllers();
    bindEvents();
    resizeView();

    const telegramLanguage = normalizeLanguage(
      window.Telegram &&
      window.Telegram.WebApp &&
      window.Telegram.WebApp.initDataUnsafe &&
      window.Telegram.WebApp.initDataUnsafe.user &&
      window.Telegram.WebApp.initDataUnsafe.user.language_code
    );
    const browserLanguage = normalizeLanguage(
      navigator.language || navigator.userLanguage
    );
    setLanguage(telegramLanguage || browserLanguage || 'en');
    updateSoundButton();

    startNewGame({ hint: !readChallengeScore() });
    requestAnimationFrame(frameLoop);
    loadTelegramCloudProgress();
    window.setTimeout(announceChallenge, 400);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize, { once: true });
  } else {
    initialize();
  }
})();
