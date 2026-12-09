// Built-in short starter words (<= 5 letters) for gentle 0ms ramp-up & tutorial
const STARTER_SHORT_WORDS = [
  { zh: "猫", en: "cat" },
  { zh: "狗", en: "dog" },
  { zh: "太阳", en: "sun" },
  { zh: "杯子", en: "cup" },
  { zh: "书", en: "book" },
  { zh: "鱼", en: "fish" },
  { zh: "树", en: "tree" },
  { zh: "星星", en: "star" },
  { zh: "蛋糕", en: "cake" },
  { zh: "手", en: "hand" },
  { zh: "牛奶", en: "milk" },
  { zh: "鸟", en: "bird" },
  { zh: "雨", en: "rain" },
  { zh: "门", en: "door" },
  { zh: "蓝色", en: "blue" },
  { zh: "好", en: "good" },
  { zh: "快", en: "fast" },
  { zh: "跳", en: "jump" },
  { zh: "玩", en: "play" },
  { zh: "时间", en: "time" },
  { zh: "月亮", en: "moon" },
  { zh: "风", en: "wind" },
  { zh: "火", en: "fire" },
  { zh: "英雄", en: "hero" },
  { zh: "黄金", en: "gold" },
  { zh: "苹果", en: "apple" },
  { zh: "水", en: "water" },
  { zh: "音乐", en: "music" },
  { zh: "开心", en: "happy" },
  { zh: "绿色", en: "green" }
];

const TUTORIAL_WORD = { zh: "猫", en: "cat" };
const TUTORIAL_STORAGE_KEY = "word_survivor_tutorial_v2_done";
const TUTORIAL_TOTAL_STEPS = 5;
const TUTORIAL_PRACTICE_STEP = 4;

// Priority 1: Malaysia KSSR/KSSM/CEFR everyday vocabulary (897 curated words); Priority 2: remaining 100,000-word bank
const MALAYSIA_CORE_POOL =
  Array.isArray(window.MALAYSIA_CORE_WORDS) && window.MALAYSIA_CORE_WORDS.length > 0
    ? window.MALAYSIA_CORE_WORDS
    : STARTER_SHORT_WORDS;
const MALAYSIA_CORE_SET = new Set(MALAYSIA_CORE_POOL.map((w) => w.en.toLowerCase()));

const TOTAL_CHUNKS = 20;
const QUESTIONS_PER_DIFFICULTY_STEP = 10;

const MODE_LABELS = {
  1: "我的练习 · 译文+朗读",
  2: "我的练习 · 纯译文拼写",
  3: "我的练习 · 纯盲听拼写",
  4: "我的练习 · 听音选词"
};

// App State
const state = {
  history: ["page-home"],
  visualMode: "game", // "original" (minimalist) | "game" (Survivor.io zombie game)
  currentMode: 1,
  volume: 0.8,
  bgmEnabled: true,
  studentProfile: {
    studentId: null,
    name: "",
    heroId: "goggles",
    avatarUrl: null
  },
  currentChunkId: 1, // 1 (easiest/most frequent) -> 20 (hardest)
  questionsAnsweredInChunk: 0,
  totalAnsweredInRun: 0, // Drives smooth word-length ramp-up (<=4 -> <=5 -> 5-6 -> 6-8 -> full)
  vocabSource: "malaysia", // "malaysia" (Priority 1) -> "extended" (Priority 2: remaining 100k words)
  usedWordsInRun: new Set(),
  loadedChunks: {}, // chunkId -> Array of {en, zh}
  loadingChunks: {}, // chunkId -> Promise
  activePool: [...STARTER_SHORT_WORDS],
  currentQuestion: null,
  targetText: "",
  typedChars: [],
  slotElements: [],
  isTransitioning: false,
  mode4Options: [],
  // Run Stats
  score: 0,
  streak: 0,
  maxStreak: 0,
  bestKills: 0,
  runStartBestKills: 0,
  elapsedMs: 0,
  hadMistakeOnCurrent: false,
  missedWords: [],
  isPaused: false,
  isCountingDown: false,
  isGameOver: false,
  // Tutorial State
  tutorialActive: false,
  tutorialStep: 0
};

const sessionCompleteListeners = [];
let countdownTimers = [];
let playTimerInterval = null;
let lastTimerTick = 0;

// Restore saved BGM toggle preference
try {
  const savedBgm = localStorage.getItem("word_survivor_bgm");
  if (savedBgm === "0") state.bgmEnabled = false;
} catch (_) {}

function getBestKillsStorageKey() {
  const sid = state.studentProfile.studentId ? String(state.studentProfile.studentId) : "guest";
  return `word_survivor_best_kills_${sid}`;
}

function loadBestKills(backendBest = 0) {
  let stored = 0;
  try {
    stored = parseInt(localStorage.getItem(getBestKillsStorageKey()) || "0", 10) || 0;
  } catch (_) {}
  const incoming = Math.max(0, parseInt(backendBest, 10) || 0);
  state.bestKills = Math.max(stored, incoming);
  syncBestKillsUI();
}

function updateBestKillsIfHigher(kills) {
  const k = Math.max(0, parseInt(kills, 10) || 0);
  if (k > state.bestKills) {
    state.bestKills = k;
    try {
      localStorage.setItem(getBestKillsStorageKey(), String(k));
    } catch (_) {}
    syncBestKillsUI();
  }
}

function syncBestKillsUI() {
  const homeBestEl = document.getElementById("home-best-kills-val");
  if (homeBestEl) {
    homeBestEl.textContent = String(state.bestKills);
  }
}

function formatDuration(totalSeconds) {
  const sec = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function applyStudentProfile(profile = {}) {
  if (!profile || typeof profile !== "object") return;
  if (profile.studentId !== undefined) state.studentProfile.studentId = profile.studentId;
  if (profile.name !== undefined) state.studentProfile.name = String(profile.name || "");
  if (profile.heroId && window.SurvivorEngine?.HERO_CATALOG.some((h) => h.id === profile.heroId)) {
    state.studentProfile.heroId = profile.heroId;
  }
  if (profile.avatarUrl !== undefined) {
    state.studentProfile.avatarUrl = profile.avatarUrl || null;
  }

  window.SurvivorEngine.setHero(state.studentProfile.heroId);
  window.SurvivorEngine.setCustomAvatar(state.studentProfile.avatarUrl);
  loadBestKills(profile.bestKills || 0);

  const badgeEl = document.getElementById("home-student-badge");
  if (badgeEl) {
    if (state.studentProfile.name) {
      badgeEl.textContent = `欢迎回来 · ${state.studentProfile.name}`;
    } else if (state.studentProfile.studentId) {
      badgeEl.textContent = `学员 #${state.studentProfile.studentId} · 专属角色已同步`;
    } else {
      badgeEl.textContent = "英语听写特训 · 双模式选择";
    }
  }
}

function emitSessionComplete(summary) {
  sessionCompleteListeners.forEach((fn) => {
    try {
      fn(summary);
    } catch (_) {}
  });
  // Also notify parent window when embedded in a student portal iframe
  if (window.parent && window.parent !== window) {
    try {
      window.parent.postMessage({ type: "DICTATION_SESSION_COMPLETE", payload: summary }, "*");
    } catch (_) {}
  }
}

function hasCompletedTutorial() {
  try {
    return localStorage.getItem(TUTORIAL_STORAGE_KEY) === "1";
  } catch (_) {
    return false;
  }
}

function markTutorialCompleted() {
  try {
    localStorage.setItem(TUTORIAL_STORAGE_KEY, "1");
  } catch (_) {}
}

// Global callback for local file:// script-tag chunk loading (avoids CORS issues)
window.__onWordChunkLoaded = function (chunkId, data) {
  if (Array.isArray(data) && data.length > 0) {
    state.loadedChunks[chunkId] = data;
  }
};

// Load a 5,000-word chunk on demand (works both on GitHub Pages/HTTP and local file://)
function loadWordChunk(chunkId) {
  const id = Math.max(1, Math.min(TOTAL_CHUNKS, chunkId));
  if (state.loadedChunks[id]) {
    return Promise.resolve(state.loadedChunks[id]);
  }
  if (state.loadingChunks[id]) {
    return state.loadingChunks[id];
  }

  const padded = String(id).padStart(2, "0");

  const promise = new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = `data/words_${padded}.js`;
    script.async = true;
    script.onload = () => {
      const loaded = state.loadedChunks[id] || STARTER_SHORT_WORDS;
      if (id === state.currentChunkId) {
        activateChunkPool(id);
      }
      resolve(loaded);
    };
    script.onerror = () => {
      resolve(STARTER_SHORT_WORDS);
    };
    document.head.appendChild(script);
  });

  state.loadingChunks[id] = promise;
  return promise;
}

function activateChunkPool(chunkId) {
  const chunkData = state.loadedChunks[chunkId];
  if (!chunkData || chunkData.length === 0) return;
  state.activePool = chunkData;
}

// Preload Chunk #1 (top 5,000 core vocabulary) immediately in background
loadWordChunk(1).then(() => {
  loadWordChunk(2);
});

// Expose external API for backend student portal integration (Educineva / LMS)
window.DictationGame = {
  setStudentProfile(profile) {
    applyStudentProfile(profile);
  },
  getStudentProfile() {
    return { ...state.studentProfile };
  },
  setVisualMode(mode) {
    if (mode === "original" || mode === "game") {
      state.visualMode = mode;
      syncVisualModeUI();
    }
  },
  onSessionComplete(callback) {
    if (typeof callback === "function") {
      sessionCompleteListeners.push(callback);
    }
  },
  setDifficultyChunk(chunkId) {
    const id = Math.max(1, Math.min(TOTAL_CHUNKS, parseInt(chunkId, 10) || 1));
    state.currentChunkId = id;
    state.questionsAnsweredInChunk = 0;
    updateDividerUI();
    loadWordChunk(id).then(() => {
      activateChunkPool(id);
    });
  },
  getLoadedWordCount() {
    return Object.values(state.loadedChunks).reduce((acc, arr) => acc + arr.length, 0);
  },
  getVocabularyStats() {
    return {
      malaysiaCoreCount: MALAYSIA_CORE_POOL.length,
      extendedLoadedCount: Object.values(state.loadedChunks).reduce((acc, arr) => acc + arr.length, 0),
      currentSource: state.vocabSource
    };
  }
};

// Listen for postMessage student profile updates from parent backend iframe
window.addEventListener("message", (event) => {
  const msg = event.data;
  if (msg && msg.type === "DICTATION_SET_STUDENT" && msg.payload) {
    applyStudentProfile(msg.payload);
  }
});

// =========================================================================
// Smooth Word-Length Progression (<=4 -> <=5 -> 5-6 -> 6-8 -> Full)
// =========================================================================
function getLetterLength(en) {
  return (en || "").replace(/[^a-zA-Z]/g, "").length;
}

function getWordLengthTier(answeredCount) {
  if (answeredCount < 5) {
    return { min: 2, max: 4, label: "短词热身" };
  }
  if (answeredCount < 12) {
    return { min: 3, max: 5, label: "5字入门" };
  }
  if (answeredCount < 20) {
    return { min: 5, max: 6, label: "中等词汇" };
  }
  if (answeredCount < 30) {
    return { min: 6, max: 8, label: "长词进阶" };
  }
  return { min: 3, max: 99, label: "完整词库" };
}

function pickProgressiveQuestion() {
  const tier = getWordLengthTier(state.totalAnsweredInRun);

  // Priority 1: Malaysia KSSR/KSSM/CEFR everyday vocabulary matching current length tier
  let myCandidates = MALAYSIA_CORE_POOL.filter((item) => {
    const len = getLetterLength(item.en);
    return len >= tier.min && len <= tier.max && !state.usedWordsInRun.has(item.en.toLowerCase());
  });

  if (myCandidates.length > 0) {
    state.vocabSource = "malaysia";
    const chosen = myCandidates[Math.floor(Math.random() * myCandidates.length)];
    state.usedWordsInRun.add(chosen.en.toLowerCase());
    return chosen;
  }

  // Priority 1b: Any remaining Malaysia core words slightly outside strict length before moving to extended bank
  myCandidates = MALAYSIA_CORE_POOL.filter(
    (item) => !state.usedWordsInRun.has(item.en.toLowerCase()) && getLetterLength(item.en) <= Math.max(tier.max + 2, 7)
  );
  if (myCandidates.length > 0) {
    state.vocabSource = "malaysia";
    const chosen = myCandidates[Math.floor(Math.random() * myCandidates.length)];
    state.usedWordsInRun.add(chosen.en.toLowerCase());
    return chosen;
  }

  // Priority 2: Extended 100,000-word dictionary (zero waste — excludes duplicates already covered in Malaysia Core)
  state.vocabSource = "extended";
  let extCandidates = state.activePool.filter((item) => {
    const key = item.en.toLowerCase();
    const len = getLetterLength(item.en);
    return (
      !MALAYSIA_CORE_SET.has(key) &&
      !state.usedWordsInRun.has(key) &&
      len >= tier.min &&
      len <= tier.max
    );
  });

  if (extCandidates.length === 0) {
    extCandidates = state.activePool.filter((item) => {
      const key = item.en.toLowerCase();
      return !MALAYSIA_CORE_SET.has(key) && !state.usedWordsInRun.has(key);
    });
  }

  if (extCandidates.length === 0) {
    state.usedWordsInRun.clear();
    extCandidates = state.activePool;
  }

  const chosen = extCandidates[Math.floor(Math.random() * extCandidates.length)];
  state.usedWordsInRun.add(chosen.en.toLowerCase());
  return chosen;
}

// =========================================================================
// Web Audio API Synthesized Sound Effects (Mechanical Keys + Combat SFX)
// =========================================================================
let audioCtx = null;

function ensureAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
}

// Realistic mechanical keyboard switch & bottom-out sound ("Thock + Click")
function playKeystrokeSound(isError = false) {
  if (state.volume <= 0) return;
  ensureAudioContext();

  const now = audioCtx.currentTime;
  const pitchJitter = 0.94 + Math.random() * 0.12;

  if (isError) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(155, now);
    osc.frequency.exponentialRampToValueAtTime(62, now + 0.085);

    gain.gain.setValueAtTime(state.volume * 0.45, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.095);
    return;
  }

  // Layer 1: Crisp high-frequency switch leaf click
  const clickDuration = 0.008;
  const clickBuffer = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * clickDuration), audioCtx.sampleRate);
  const clickData = clickBuffer.getChannelData(0);
  for (let i = 0; i < clickData.length; i++) {
    clickData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audioCtx.sampleRate * 0.0018));
  }
  const clickSource = audioCtx.createBufferSource();
  clickSource.buffer = clickBuffer;

  const clickFilter = audioCtx.createBiquadFilter();
  clickFilter.type = "highpass";
  clickFilter.frequency.setValueAtTime(2600 * pitchJitter, now);

  const clickGain = audioCtx.createGain();
  clickGain.gain.setValueAtTime(state.volume * 0.9, now);
  clickGain.gain.exponentialRampToValueAtTime(0.001, now + clickDuration);

  clickSource.connect(clickFilter);
  clickFilter.connect(clickGain);
  clickGain.connect(audioCtx.destination);
  clickSource.start(now);

  // Layer 2: Woody PBT keycap body impact
  const bodyDuration = 0.035;
  const bodyBuffer = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * bodyDuration), audioCtx.sampleRate);
  const bodyData = bodyBuffer.getChannelData(0);
  for (let i = 0; i < bodyData.length; i++) {
    bodyData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audioCtx.sampleRate * 0.007));
  }
  const bodySource = audioCtx.createBufferSource();
  bodySource.buffer = bodyBuffer;

  const bodyFilter = audioCtx.createBiquadFilter();
  bodyFilter.type = "bandpass";
  bodyFilter.frequency.setValueAtTime(1150 * pitchJitter, now);
  bodyFilter.Q.setValueAtTime(2.2, now);

  const bodyGain = audioCtx.createGain();
  bodyGain.gain.setValueAtTime(state.volume * 0.85, now);
  bodyGain.gain.exponentialRampToValueAtTime(0.001, now + bodyDuration);

  bodySource.connect(bodyFilter);
  bodyFilter.connect(bodyGain);
  bodyGain.connect(audioCtx.destination);
  bodySource.start(now);

  // Layer 3: Deep switch bottom-out "Thock" resonance
  const thockOsc = audioCtx.createOscillator();
  const thockGain = audioCtx.createGain();
  thockOsc.type = "sine";
  thockOsc.frequency.setValueAtTime(210 * pitchJitter, now);
  thockOsc.frequency.exponentialRampToValueAtTime(52, now + 0.045);

  thockGain.gain.setValueAtTime(state.volume * 0.75, now);
  thockGain.gain.exponentialRampToValueAtTime(0.001, now + 0.048);

  thockOsc.connect(thockGain);
  thockGain.connect(audioCtx.destination);
  thockOsc.start(now);
  thockOsc.stop(now + 0.05);
}

// Clean gentle chime for Original Mode completion
function playSuccessChime(isStreak = false) {
  if (state.volume <= 0) return;
  ensureAudioContext();

  const now = audioCtx.currentTime;
  const chime = audioCtx.createOscillator();
  const chimeGain = audioCtx.createGain();
  chime.type = "sine";
  chime.frequency.setValueAtTime(523.25, now);
  chime.frequency.setValueAtTime(isStreak ? 783.99 : 659.25, now + 0.075);

  chimeGain.gain.setValueAtTime(state.volume * 0.24, now);
  chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

  chime.connect(chimeGain);
  chimeGain.connect(audioCtx.destination);
  chime.start(now);
  chime.stop(now + 0.26);
}

// =========================================================================
// Combat SFX: Layered Player Gunshot + Synchronized Zombie Hit Impact
// =========================================================================
function playGunshotSound(isCrit = false) {
  if (state.volume <= 0) return;
  ensureAudioContext();

  const now = audioCtx.currentTime;
  const jitter = 0.95 + Math.random() * 0.1;

  // Layer 1: Crisp tactical muzzle crack (filtered white noise burst)
  const crackDur = 0.042;
  const crackBuf = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * crackDur), audioCtx.sampleRate);
  const crackData = crackBuf.getChannelData(0);
  for (let i = 0; i < crackData.length; i++) {
    crackData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audioCtx.sampleRate * 0.009));
  }
  const crackSrc = audioCtx.createBufferSource();
  crackSrc.buffer = crackBuf;

  const crackFilter = audioCtx.createBiquadFilter();
  crackFilter.type = "bandpass";
  crackFilter.frequency.setValueAtTime((isCrit ? 2200 : 1750) * jitter, now);
  crackFilter.Q.setValueAtTime(1.1, now);

  const crackGain = audioCtx.createGain();
  crackGain.gain.setValueAtTime(state.volume * 0.72, now);
  crackGain.gain.exponentialRampToValueAtTime(0.001, now + crackDur);

  crackSrc.connect(crackFilter);
  crackFilter.connect(crackGain);
  crackGain.connect(audioCtx.destination);
  crackSrc.start(now);

  // Layer 2: Punchy chamber recoil thump (low-mid pitch sweep)
  const punchOsc = audioCtx.createOscillator();
  const punchGain = audioCtx.createGain();
  punchOsc.type = "triangle";
  punchOsc.frequency.setValueAtTime(340 * jitter, now);
  punchOsc.frequency.exponentialRampToValueAtTime(54, now + 0.085);

  punchGain.gain.setValueAtTime(state.volume * 0.56, now);
  punchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);

  punchOsc.connect(punchGain);
  punchGain.connect(audioCtx.destination);
  punchOsc.start(now);
  punchOsc.stop(now + 0.1);

  // Layer 3: High-energy crit laser overtone when streak >= 5
  if (isCrit) {
    const critOsc = audioCtx.createOscillator();
    const critGain = audioCtx.createGain();
    critOsc.type = "sawtooth";
    critOsc.frequency.setValueAtTime(980, now);
    critOsc.frequency.exponentialRampToValueAtTime(260, now + 0.09);

    const critFilter = audioCtx.createBiquadFilter();
    critFilter.type = "lowpass";
    critFilter.frequency.setValueAtTime(2400, now);

    critGain.gain.setValueAtTime(state.volume * 0.22, now);
    critGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    critOsc.connect(critFilter);
    critFilter.connect(critGain);
    critGain.connect(audioCtx.destination);
    critOsc.start(now);
    critOsc.stop(now + 0.11);
  }
}

// Synchronized bullet-to-zombie collision splat + kill pop + EXP chime
function playZombieHitSound(isCrit = false) {
  if (state.volume <= 0) return;
  ensureAudioContext();

  const now = audioCtx.currentTime;
  const jitter = 0.94 + Math.random() * 0.12;

  // Layer 1: Squishy cartoon zombie impact splat (sweeping bandpass noise)
  const splatDur = 0.068;
  const splatBuf = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * splatDur), audioCtx.sampleRate);
  const splatData = splatBuf.getChannelData(0);
  for (let i = 0; i < splatData.length; i++) {
    splatData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audioCtx.sampleRate * 0.018));
  }
  const splatSrc = audioCtx.createBufferSource();
  splatSrc.buffer = splatBuf;

  const splatFilter = audioCtx.createBiquadFilter();
  splatFilter.type = "bandpass";
  splatFilter.frequency.setValueAtTime(760 * jitter, now);
  splatFilter.frequency.exponentialRampToValueAtTime(210, now + splatDur);
  splatFilter.Q.setValueAtTime(2.6, now);

  const splatGain = audioCtx.createGain();
  splatGain.gain.setValueAtTime(state.volume * 0.62, now);
  splatGain.gain.exponentialRampToValueAtTime(0.001, now + splatDur);

  splatSrc.connect(splatFilter);
  splatFilter.connect(splatGain);
  splatGain.connect(audioCtx.destination);
  splatSrc.start(now);

  // Layer 2: Crisp knock-out body thud
  const hitOsc = audioCtx.createOscillator();
  const hitGain = audioCtx.createGain();
  hitOsc.type = "square";
  hitOsc.frequency.setValueAtTime(230 * jitter, now);
  hitOsc.frequency.exponentialRampToValueAtTime(66, now + 0.08);

  const hitFilter = audioCtx.createBiquadFilter();
  hitFilter.type = "lowpass";
  hitFilter.frequency.setValueAtTime(700, now);

  hitGain.gain.setValueAtTime(state.volume * 0.34, now);
  hitGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

  hitOsc.connect(hitFilter);
  hitFilter.connect(hitGain);
  hitGain.connect(audioCtx.destination);
  hitOsc.start(now);
  hitOsc.stop(now + 0.095);

  // Layer 3: Rewarding kill / EXP gem sparkle ding
  const dingOsc = audioCtx.createOscillator();
  const dingGain = audioCtx.createGain();
  dingOsc.type = "sine";
  dingOsc.frequency.setValueAtTime(isCrit ? 880 : 659.25, now + 0.035);
  dingOsc.frequency.setValueAtTime(isCrit ? 1174.66 : 880, now + 0.095);

  dingGain.gain.setValueAtTime(state.volume * 0.2, now + 0.035);
  dingGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

  dingOsc.connect(dingGain);
  dingGain.connect(audioCtx.destination);
  dingOsc.start(now + 0.035);
  dingOsc.stop(now + 0.24);
}

// Heavy Double-Barrel Shotgun Blast SFX
function playShotgunBlastSound() {
  if (state.volume <= 0) return;
  ensureAudioContext();

  const now = audioCtx.currentTime;

  // Wide roaring blast noise
  const dur = 0.14;
  const buf = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * dur), audioCtx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) {
    d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audioCtx.sampleRate * 0.036));
  }
  const src = audioCtx.createBufferSource();
  src.buffer = buf;

  const filter = audioCtx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(1650, now);
  filter.frequency.exponentialRampToValueAtTime(240, now + dur);

  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(state.volume * 0.88, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(audioCtx.destination);
  src.start(now);

  // Heavy bass cannon recoil
  const osc = audioCtx.createOscillator();
  const oGain = audioCtx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(210, now);
  osc.frequency.exponentialRampToValueAtTime(36, now + 0.14);

  oGain.gain.setValueAtTime(state.volume * 0.72, now);
  oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

  osc.connect(oGain);
  oGain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.16);
}

// Supply Pickup SFX: Heart Heal / Shotgun Equip / Freeze Bomb / Bomber Call
function playSupplyPickupSound(kind) {
  if (state.volume <= 0) return;
  ensureAudioContext();

  const now = audioCtx.currentTime;

  if (kind === "heal") {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.06);
      gain.gain.setValueAtTime(state.volume * 0.24, now + i * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.2);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.22);
    });
  } else if (kind === "shotgun") {
    // Crisp metallic cocking click-clack
    [0, 0.085].forEach((offset, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(i === 0 ? 420 : 620, now + offset);
      osc.frequency.exponentialRampToValueAtTime(160, now + offset + 0.055);
      gain.gain.setValueAtTime(state.volume * 0.28, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.065);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.07);
    });
  } else if (kind === "freeze") {
    // Icy swoosh + crystalline shimmer chimes
    const dur = 0.26;
    const buf = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * dur), audioCtx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audioCtx.sampleRate * 0.08));
    }
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    const filter = audioCtx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.setValueAtTime(3000, now);
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(state.volume * 0.42, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    src.start(now);

    [1318.5, 1760, 2093].forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + i * 0.045);
      g.gain.setValueAtTime(state.volume * 0.22, now + i * 0.045);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.28);
      osc.connect(g);
      g.connect(audioCtx.destination);
      osc.start(now + i * 0.045);
      osc.stop(now + i * 0.045 + 0.3);
    });
  } else if (kind === "missile") {
    // Overhead jet pass-by whoosh + bomb drop whistle
    const dur = 0.55;
    const buf = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * dur), audioCtx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      const env = Math.sin((i / d.length) * Math.PI);
      d[i] = (Math.random() * 2 - 1) * env;
    }
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    const filter = audioCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(340, now);
    filter.frequency.exponentialRampToValueAtTime(110, now + dur);
    filter.Q.setValueAtTime(1.4, now);
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(state.volume * 0.42, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    src.start(now);

    const whistle = audioCtx.createOscillator();
    const wGain = audioCtx.createGain();
    whistle.type = "sine";
    whistle.frequency.setValueAtTime(1100, now + 0.12);
    whistle.frequency.exponentialRampToValueAtTime(360, now + 0.52);
    wGain.gain.setValueAtTime(state.volume * 0.16, now + 0.12);
    wGain.gain.exponentialRampToValueAtTime(0.001, now + 0.54);
    whistle.connect(wGain);
    wGain.connect(audioCtx.destination);
    whistle.start(now + 0.12);
    whistle.stop(now + 0.55);
  }
}

// Heavy Airstrike Bomb Detonation SFX
function playExplosionSound() {
  if (state.volume <= 0) return;
  ensureAudioContext();

  const now = audioCtx.currentTime;
  const dur = 0.28;
  const buf = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * dur), audioCtx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) {
    d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audioCtx.sampleRate * 0.08));
  }
  const src = audioCtx.createBufferSource();
  src.buffer = buf;
  const filter = audioCtx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(520, now);
  filter.frequency.exponentialRampToValueAtTime(90, now + dur);
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(state.volume * 0.75, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(audioCtx.destination);
  src.start(now);

  const sub = audioCtx.createOscillator();
  const sGain = audioCtx.createGain();
  sub.type = "sine";
  sub.frequency.setValueAtTime(96, now);
  sub.frequency.exponentialRampToValueAtTime(28, now + 0.25);
  sGain.gain.setValueAtTime(state.volume * 0.65, now);
  sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.27);
  sub.connect(sGain);
  sGain.connect(audioCtx.destination);
  sub.start(now);
  sub.stop(now + 0.28);
}

// =========================================================================
// Procedural Arcade Background Music (BGM) with Automatic TTS Ducking
// =========================================================================
const BgmPlayer = {
  isPlaying: false,
  timerId: null,
  stepIndex: 0,
  nextStepTime: 0,
  masterGain: null,
  isDucked: false,
  duckResetTimer: null,
  tempoBpm: 124,
  // 4-bar minor adventure progression: Am -> F -> C -> G (MIDI frequencies in Hz)
  bassNotes: [
    110.0, 0, 110.0, 130.81, 110.0, 0, 164.81, 0,
    87.31, 0, 87.31, 110.0,  87.31, 0, 130.81, 0,
    130.81, 0, 130.81, 164.81, 130.81, 0, 196.0, 0,
    98.0, 0, 98.0, 123.47,   98.0, 0, 146.83, 0
  ],
  leadNotes: [
    440.0, 0, 523.25, 0, 659.25, 0, 587.33, 523.25,
    349.23, 0, 440.0, 0, 523.25, 0, 440.0, 0,
    523.25, 0, 659.25, 0, 783.99, 0, 659.25, 523.25,
    392.0, 0, 493.88, 0, 587.33, 0, 493.88, 0
  ],

  ensureBus() {
    ensureAudioContext();
    if (!this.masterGain) {
      this.masterGain = audioCtx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
      this.masterGain.connect(audioCtx.destination);
    }
  },

  targetGainValue() {
    if (!state.bgmEnabled || state.volume <= 0 || !this.isPlaying) return 0.0001;
    const base = state.volume * 0.22;
    return this.isDucked ? base * 0.22 : base;
  },

  updateVolume() {
    if (!this.masterGain || !audioCtx) return;
    const now = audioCtx.currentTime;
    this.masterGain.gain.setTargetAtTime(this.targetGainValue(), now, 0.06);
  },

  duckForSpeech(durationMs = 1800) {
    this.isDucked = true;
    this.updateVolume();
    clearTimeout(this.duckResetTimer);
    this.duckResetTimer = setTimeout(() => {
      this.isDucked = false;
      this.updateVolume();
    }, durationMs);
  },

  releaseDuck() {
    clearTimeout(this.duckResetTimer);
    this.isDucked = false;
    this.updateVolume();
  },

  scheduleStep(step, t) {
    const stepDur = 60 / this.tempoBpm / 2; // 8th-note steps

    // Kick drum on beat 1 & 3 (steps 0, 4, 8, 12...)
    if (step % 4 === 0) {
      const kickOsc = audioCtx.createOscillator();
      const kickGain = audioCtx.createGain();
      kickOsc.type = "sine";
      kickOsc.frequency.setValueAtTime(118, t);
      kickOsc.frequency.exponentialRampToValueAtTime(42, t + 0.09);
      kickGain.gain.setValueAtTime(0.55, t);
      kickGain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      kickOsc.connect(kickGain);
      kickGain.connect(this.masterGain);
      kickOsc.start(t);
      kickOsc.stop(t + 0.12);
    }

    // Soft hi-hat tick on off-beats
    if (step % 2 === 1) {
      const hatDur = 0.025;
      const hatBuf = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * hatDur), audioCtx.sampleRate);
      const d = hatBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audioCtx.sampleRate * 0.006));
      }
      const hatSrc = audioCtx.createBufferSource();
      hatSrc.buffer = hatBuf;
      const hatFilter = audioCtx.createBiquadFilter();
      hatFilter.type = "highpass";
      hatFilter.frequency.setValueAtTime(5500, t);
      const hatGain = audioCtx.createGain();
      hatGain.gain.setValueAtTime(0.14, t);
      hatGain.gain.exponentialRampToValueAtTime(0.001, t + hatDur);
      hatSrc.connect(hatFilter);
      hatFilter.connect(hatGain);
      hatGain.connect(this.masterGain);
      hatSrc.start(t);
    }

    // Warm bouncy bassline
    const bassFreq = this.bassNotes[step % this.bassNotes.length];
    if (bassFreq > 0) {
      const bOsc = audioCtx.createOscillator();
      const bFilter = audioCtx.createBiquadFilter();
      const bGain = audioCtx.createGain();
      bOsc.type = "triangle";
      bOsc.frequency.setValueAtTime(bassFreq, t);
      bFilter.type = "lowpass";
      bFilter.frequency.setValueAtTime(500, t);
      bGain.gain.setValueAtTime(0.42, t);
      bGain.gain.exponentialRampToValueAtTime(0.001, t + stepDur * 0.92);
      bOsc.connect(bFilter);
      bFilter.connect(bGain);
      bGain.connect(this.masterGain);
      bOsc.start(t);
      bOsc.stop(t + stepDur);
    }

    // Light plucky arcade melody (low-pass filtered so vocals/TTS stay crystal clear)
    const leadFreq = this.leadNotes[step % this.leadNotes.length];
    if (leadFreq > 0) {
      const lOsc = audioCtx.createOscillator();
      const lFilter = audioCtx.createBiquadFilter();
      const lGain = audioCtx.createGain();
      lOsc.type = "square";
      lOsc.frequency.setValueAtTime(leadFreq, t);
      lFilter.type = "lowpass";
      lFilter.frequency.setValueAtTime(1450, t);
      lGain.gain.setValueAtTime(0.11, t);
      lGain.gain.exponentialRampToValueAtTime(0.001, t + stepDur * 0.78);
      lOsc.connect(lFilter);
      lFilter.connect(lGain);
      lGain.connect(this.masterGain);
      lOsc.start(t);
      lOsc.stop(t + stepDur * 0.85);
    }
  },

  start() {
    if (!state.bgmEnabled || state.volume <= 0 || state.visualMode !== "game") return;
    this.ensureBus();
    if (this.isPlaying) {
      this.updateVolume();
      return;
    }
    this.isPlaying = true;
    this.stepIndex = 0;
    this.nextStepTime = audioCtx.currentTime + 0.05;
    this.updateVolume();

    const stepDur = 60 / this.tempoBpm / 2;
    this.timerId = setInterval(() => {
      if (!this.isPlaying || !audioCtx) return;
      while (this.nextStepTime < audioCtx.currentTime + 0.18) {
        this.scheduleStep(this.stepIndex, this.nextStepTime);
        this.nextStepTime += stepDur;
        this.stepIndex = (this.stepIndex + 1) % 32;
      }
    }, 60);
  },

  stop() {
    this.isPlaying = false;
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.masterGain && audioCtx) {
      this.masterGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.04);
    }
  }
};

function syncBgmPlayback() {
  const currentPage = state.history[state.history.length - 1];
  const shouldPlay =
    state.bgmEnabled &&
    state.volume > 0 &&
    state.visualMode === "game" &&
    currentPage === "page-game" &&
    !state.isPaused &&
    !state.isGameOver &&
    !state.isCountingDown &&
    !state.tutorialActive;

  if (shouldPlay) {
    BgmPlayer.start();
  } else {
    BgmPlayer.stop();
  }
}

// Heavy thud when zombie breaches defense line
function playDamageSound() {
  if (state.volume <= 0) return;
  ensureAudioContext();

  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(125, now);
  osc.frequency.exponentialRampToValueAtTime(38, now + 0.26);

  gain.gain.setValueAtTime(state.volume * 0.5, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.3);
}

// Crisp 3-2-1-GO countdown tone
function playCountdownBeep(isGo = false) {
  if (state.volume <= 0) return;
  ensureAudioContext();

  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = isGo ? "triangle" : "sine";
  osc.frequency.setValueAtTime(isGo ? 880 : 480, now);
  if (isGo) {
    osc.frequency.setValueAtTime(1046.5, now + 0.08);
  }

  gain.gain.setValueAtTime(state.volume * (isGo ? 0.34 : 0.24), now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + (isGo ? 0.26 : 0.14));

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + (isGo ? 0.28 : 0.16));
}

// =========================================================================
// Studio American English Pronunciation Engine (Type=2) + Zero-Chinese Fallback
// =========================================================================
let activeSpeechAudio = null;
let speechSeqId = 0;
let speechFallbackTimer = null;

function stopSpeech() {
  speechSeqId++;
  clearTimeout(speechFallbackTimer);
  if (activeSpeechAudio) {
    try {
      activeSpeechAudio.onplay = null;
      activeSpeechAudio.onended = null;
      activeSpeechAudio.onerror = null;
      activeSpeechAudio.pause();
      activeSpeechAudio.currentTime = 0;
    } catch (_) {}
    activeSpeechAudio = null;
  }
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
  BgmPlayer.releaseDuck();
}

function pickBestNativeUsVoice() {
  if (!("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  // Strictly block Chinese / Mandarin voices so English NEVER gets a Chinese accent
  const nativeUs = voices.filter((v) => {
    const l = (v.lang || "").toLowerCase();
    const n = (v.name || "").toLowerCase();
    if (
      l.startsWith("zh") ||
      n.includes("chinese") ||
      n.includes("huihui") ||
      n.includes("xiaoxiao") ||
      n.includes("kangkang") ||
      n.includes("yaoyao") ||
      n.includes("yunxi")
    ) {
      return false;
    }
    return l.startsWith("en-us");
  });

  const preferred = ["jenny", "aria", "guy", "google us", "samantha", "natural", "neural"];
  for (const kw of preferred) {
    const found = nativeUs.find((v) => v.name.toLowerCase().includes(kw));
    if (found) return found;
  }
  return nativeUs[0] || null;
}

function speakWithBrowserTts(text, lang = "en-US") {
  if (!("speechSynthesis" in window) || state.volume <= 0) return;
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.volume = state.volume;
  utterance.rate = lang.startsWith("en") ? 0.92 : 0.98;
  if (lang.startsWith("en")) {
    const usVoice = pickBestNativeUsVoice();
    if (usVoice) utterance.voice = usVoice;
  }

  BgmPlayer.duckForSpeech(2000);
  utterance.onend = () => BgmPlayer.releaseDuck();
  utterance.onerror = () => BgmPlayer.releaseDuck();

  window.speechSynthesis.speak(utterance);
}

// Primary pronunciation: Studio American English (type=2) with automatic offline fallback
function speakText(text, lang = "en-US") {
  if (!text || state.volume <= 0) return;
  stopSpeech();

  if (!lang.toLowerCase().startsWith("en")) {
    speakWithBrowserTts(text, lang);
    return;
  }

  const seq = speechSeqId;
  const url = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(text.trim())}&type=2`;
  const audio = new Audio(url);
  audio.volume = state.volume;
  activeSpeechAudio = audio;

  let settled = false;
  const triggerFallback = () => {
    if (settled || seq !== speechSeqId) return;
    settled = true;
    clearTimeout(speechFallbackTimer);
    if (activeSpeechAudio === audio) {
      activeSpeechAudio = null;
    }
    speakWithBrowserTts(text, "en-US");
  };

  audio.onplay = () => {
    if (seq !== speechSeqId) {
      try { audio.pause(); } catch (_) {}
      return;
    }
    settled = true;
    clearTimeout(speechFallbackTimer);
    BgmPlayer.duckForSpeech(3000);
  };

  audio.onended = () => {
    if (seq !== speechSeqId) return;
    if (activeSpeechAudio === audio) activeSpeechAudio = null;
    BgmPlayer.releaseDuck();
  };

  audio.onerror = triggerFallback;

  // If network stalls beyond 2.4s without playing, seamlessly fall back to native US voice
  speechFallbackTimer = setTimeout(triggerFallback, 2400);

  const playPromise = audio.play();
  if (playPromise && typeof playPromise.catch === "function") {
    playPromise.catch(triggerFallback);
  }
}

// Warm-preload studio US audio URLs (used for Mode 4's 4 cards so clicking plays immediately)
function preloadEnglishWordAudio(word) {
  if (!word) return;
  try {
    const a = new Audio(`https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(word.trim())}&type=2`);
    a.preload = "auto";
  } catch (_) {}
}

// =========================================================================
// DOM Elements
// =========================================================================
const pages = {
  "page-home": document.getElementById("page-home"),
  "page-modes": document.getElementById("page-modes"),
  "page-settings": document.getElementById("page-settings"),
  "page-game": document.getElementById("page-game")
};

const pageGameEl = document.getElementById("page-game");
const btnBack = document.getElementById("btn-back");
const btnFinishOriginal = document.getElementById("btn-finish-original");
const btnPause = document.getElementById("btn-pause");
const iconPause = document.getElementById("icon-pause");
const iconPlay = document.getElementById("icon-play");
const btnSettings = document.getElementById("btn-settings");
const btnModeOriginal = document.getElementById("btn-mode-original");
const btnModeGame = document.getElementById("btn-mode-game");
const selectedVisualModePill = document.getElementById("selected-visual-mode-pill");
const btnHome = document.getElementById("btn-home");
const btnResumeFromSettings = document.getElementById("btn-resume-from-settings");
const btnReplayTutorial = document.getElementById("btn-replay-tutorial");
const volumeSlider = document.getElementById("volume-slider");
const volumeValueEl = document.getElementById("volume-value");
const btnBgmToggle = document.getElementById("btn-bgm-toggle");
const modeButtons = document.querySelectorAll(".mode-btn");

const homeHeroCanvas = document.getElementById("home-hero-canvas");
const survivorCanvas = document.getElementById("survivor-canvas");

// Game HUD & Divider Elements
const hudWaveText = document.getElementById("hud-wave-text");
const hudHp = document.getElementById("hud-hp");
const hudShotgun = document.getElementById("hud-shotgun");
const hudFreeze = document.getElementById("hud-freeze");
const hudKills = document.getElementById("hud-kills");
const dividerModeLabel = document.getElementById("divider-mode-label");
const dividerLevelBadge = document.getElementById("divider-level-badge");
const dividerTimer = document.getElementById("divider-timer");
const dividerStreak = document.getElementById("divider-streak");
const dividerScore = document.getElementById("divider-score");

// Overlays
const overlayCountdown = document.getElementById("overlay-countdown");
const countdownNumberEl = document.getElementById("countdown-number");
const countdownSubEl = document.getElementById("countdown-sub");
const overlayPause = document.getElementById("overlay-pause");
const overlayGameover = document.getElementById("overlay-gameover");
const gameoverBadge = document.getElementById("gameover-badge");
const gameoverTitle = document.getElementById("gameover-title");
const statLabelKills = document.getElementById("stat-label-kills");
const statLabelWave = document.getElementById("stat-label-wave");
const statZombieIcon = document.getElementById("stat-zombie-icon");
const statBestKillsRow = document.getElementById("stat-best-kills-row");
const statBestKillsVal = document.getElementById("stat-best-kills-val");
const statNewBestTag = document.getElementById("stat-new-best-tag");
const statDuration = document.getElementById("stat-duration");
const btnResume = document.getElementById("btn-resume");
const btnPauseRestart = document.getElementById("btn-pause-restart");
const btnRetry = document.getElementById("btn-retry");
const btnSwitchMode = document.getElementById("btn-switch-mode");
const statKills = document.getElementById("stat-kills");
const statWave = document.getElementById("stat-wave");
const statStreak = document.getElementById("stat-streak");
const statScore = document.getElementById("stat-score");
const missedWordsBox = document.getElementById("missed-words-box");
const missedTitleEl = document.getElementById("missed-title");
const missedWordsList = document.getElementById("missed-words-list");

// Tutorial Overlay Elements
const tutorialOverlay = document.getElementById("tutorial-overlay");
const tutorialSpotlight = document.getElementById("tutorial-spotlight");
const tutorialCard = document.getElementById("tutorial-card");
const tutorialStepBadge = document.getElementById("tutorial-step-badge");
const tutorialTitle = document.getElementById("tutorial-title");
const tutorialDesc = document.getElementById("tutorial-desc");
const tutorialActionRow = document.getElementById("tutorial-action-row");
const btnTutorialSkip = document.getElementById("btn-tutorial-skip");

// Practice Panel Elements
const practicePanel = document.getElementById("practice-panel");
const questionTextEl = document.getElementById("question-text");
const btnInlineReplay = document.getElementById("btn-inline-replay");
const btnReplayAudio = document.getElementById("btn-replay-audio");
const btnSkipQuestion = document.getElementById("btn-skip-question");
const skipRevealToast = document.getElementById("skip-reveal-toast");
const typingArea = document.getElementById("typing-area");
const rollerViewport = document.getElementById("roller-viewport");
const letterSlotsEl = document.getElementById("letter-slots");
const typingProgressEl = document.getElementById("typing-progress");
const typingShortcutHintEl = document.getElementById("typing-shortcut-hint");
const mobileInput = document.getElementById("mobile-input");
const choicesArea = document.getElementById("choices-area");
const choiceCards = document.querySelectorAll(".choice-card");

// =========================================================================
// Animated Home Student Hero Preview & Visual Mode Sync
// =========================================================================
let homePreviewRaf = null;
let homePreviewTime = 0;

function syncVisualModeUI() {
  const currentPage = state.history[state.history.length - 1];
  const isOriginal = state.visualMode === "original";
  const applyOriginalTheme = isOriginal && currentPage !== "page-home";

  document.body.classList.toggle("theme-original", applyOriginalTheme);
  pageGameEl.classList.toggle("mode-original", isOriginal);

  if (selectedVisualModePill) {
    selectedVisualModePill.textContent = isOriginal
      ? "Original Mode · 极简白底"
      : "当前画面：Game Mode · 打僵尸模式";
    selectedVisualModePill.classList.toggle("is-original", isOriginal);
  }
}

function startHomeHeroAnimation() {
  if (homePreviewRaf) return;
  let last = performance.now();
  function tick(ts) {
    const currentPage = state.history[state.history.length - 1];
    if (currentPage !== "page-home") {
      homePreviewRaf = null;
      return;
    }
    const dt = Math.min(0.05, (ts - last) / 1000);
    last = ts;
    homePreviewTime += dt;
    window.SurvivorEngine.drawHeroPortrait(
      homeHeroCanvas,
      state.studentProfile.heroId,
      homePreviewTime,
      true
    );
    homePreviewRaf = requestAnimationFrame(tick);
  }
  homePreviewRaf = requestAnimationFrame(tick);
}

// =========================================================================
// Initialize Survivor Engine & Read Optional Backend Query Params
// =========================================================================
window.SurvivorEngine.init(survivorCanvas, {
  onHudUpdate({ hp, maxHp, kills, wave, shotgunAmmo = 0, shotgunMaxAmmo = 5, freezeTimer = 0 }) {
    hudWaveText.textContent = `第 ${wave} 波`;
    hudHp.textContent = "♥".repeat(hp) + "♡".repeat(Math.max(0, maxHp - hp));
    hudKills.textContent = String(kills);

    if (hudShotgun) {
      hudShotgun.classList.toggle("hidden", shotgunAmmo <= 0);
      if (shotgunAmmo > 0) {
        hudShotgun.textContent = `散弹 ${shotgunAmmo}/${shotgunMaxAmmo}`;
      }
    }
    if (hudFreeze) {
      hudFreeze.classList.toggle("hidden", freezeTimer <= 0);
      if (freezeTimer > 0) {
        hudFreeze.textContent = `❄️ ${freezeTimer.toFixed(1)}s`;
      }
    }
  },
  onKill({ kills, isCrit, skipKillSfx }) {
    if (!skipKillSfx) {
      playZombieHitSound(isCrit);
    }
    updateBestKillsIfHigher(kills);
  },
  onSupplyPickup(kind) {
    playSupplyPickupSound(kind);
  },
  onAirstrikeExplosion() {
    playExplosionSound();
  },
  onDamage() {
    playDamageSound();
  },
  onGameOver({ kills, wave }) {
    handleGameOver(kills, wave);
  }
});

// Auto-apply student character if passed via URL params (e.g. ?studentId=123&hero=cat&avatar=...)
(function readInitialStudentParams() {
  try {
    const params = new URLSearchParams(window.location.search);
    const profile = {};
    if (params.get("studentId")) profile.studentId = params.get("studentId");
    if (params.get("studentName")) profile.name = params.get("studentName");
    if (params.get("hero")) profile.heroId = params.get("hero");
    if (params.get("avatar")) profile.avatarUrl = params.get("avatar");
    applyStudentProfile(profile);
  } catch (_) {
    applyStudentProfile({});
  }
})();

// =========================================================================
// Interactive Spotlight Onboarding Tutorial ("外暗内亮" + 手把手教)
// =========================================================================
function positionSpotlightBox(rect, borderRadius = 16, cardPlacement = "below") {
  const pageRect = pageGameEl.getBoundingClientRect();
  if (pageRect.width < 10 || pageRect.height < 10) return;

  const left = Math.max(4, rect.left);
  const top = Math.max(4, rect.top);
  const width = Math.min(pageRect.width - left - 4, rect.width);
  const height = Math.min(pageRect.height - top - 4, rect.height);

  tutorialSpotlight.style.left = `${Math.round(left)}px`;
  tutorialSpotlight.style.top = `${Math.round(top)}px`;
  tutorialSpotlight.style.width = `${Math.round(width)}px`;
  tutorialSpotlight.style.height = `${Math.round(height)}px`;
  tutorialSpotlight.style.borderRadius = `${borderRadius}px`;

  // Smartly place the tooltip card so it never covers the highlighted spotlight
  const cardW = Math.min(360, pageRect.width - 24);
  const cardH = tutorialCard.offsetHeight || 156;
  let cardLeft = left + width / 2 - cardW / 2;
  cardLeft = Math.max(12, Math.min(pageRect.width - cardW - 12, cardLeft));

  let cardTop;
  if (cardPlacement === "above") {
    cardTop = Math.max(12, top - cardH - 14);
  } else if (cardPlacement === "left-of") {
    cardLeft = Math.max(12, left - cardW - 16);
    cardTop = Math.max(14, Math.min(pageRect.height - cardH - 14, top + height / 2 - cardH / 2));
    // Fallback below if screen is narrow (mobile)
    if (left < cardW + 24) {
      cardLeft = Math.max(12, Math.min(pageRect.width - cardW - 12, (pageRect.width - cardW) / 2));
      cardTop = Math.min(pageRect.height - cardH - 14, top + height + 14);
    }
  } else {
    // "below"
    cardTop = top + height + 14;
    if (cardTop + cardH > pageRect.height - 12) {
      cardTop = Math.max(12, top - cardH - 14);
    }
  }

  tutorialCard.style.left = `${Math.round(cardLeft)}px`;
  tutorialCard.style.top = `${Math.round(cardTop)}px`;
}

function getElementRectInGamePage(el, padX = 8, padY = 6) {
  const pageRect = pageGameEl.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  return {
    left: r.left - pageRect.left - padX,
    top: r.top - pageRect.top - padY,
    width: r.width + padX * 2,
    height: r.height + padY * 2
  };
}

function getCanvasRegionRectInGamePage(kind, extraPad = 0) {
  const pageRect = pageGameEl.getBoundingClientRect();
  const canvasRect = survivorCanvas.getBoundingClientRect();
  const box = window.SurvivorEngine.getCanvasSpotlightBox(kind);
  return {
    left: canvasRect.left - pageRect.left + box.x - extraPad,
    top: canvasRect.top - pageRect.top + box.y - extraPad,
    width: box.width + extraPad * 2,
    height: box.height + extraPad * 2
  };
}

function startTutorial() {
  state.tutorialActive = true;
  state.tutorialStep = 0;
  tutorialOverlay.classList.remove("hidden");
  btnPause.classList.add("hidden");
  renderTutorialStep();
}

// =========================================================================
// Active Play Duration Timer & Start 3-2-1-GO Countdown
// =========================================================================
function updateTimerDisplay() {
  if (dividerTimer) {
    dividerTimer.textContent = `⏱ ${formatDuration(state.elapsedMs / 1000)}`;
  }
}

function startPlayTimerLoop() {
  stopPlayTimerLoop();
  lastTimerTick = performance.now();
  playTimerInterval = setInterval(() => {
    const now = performance.now();
    const dt = now - lastTimerTick;
    lastTimerTick = now;

    const currentPage = state.history[state.history.length - 1];
    if (
      currentPage === "page-game" &&
      !state.isPaused &&
      !state.isGameOver &&
      !state.isCountingDown &&
      !state.tutorialActive
    ) {
      state.elapsedMs += dt;
      updateTimerDisplay();
    }
  }, 200);
}

function stopPlayTimerLoop() {
  if (playTimerInterval) {
    clearInterval(playTimerInterval);
    playTimerInterval = null;
  }
}

function cancelCountdown() {
  countdownTimers.forEach((id) => clearTimeout(id));
  countdownTimers = [];
  state.isCountingDown = false;
  if (overlayCountdown) overlayCountdown.classList.add("hidden");
}

function showCountdownStep(text, sub, isGo = false) {
  countdownNumberEl.textContent = text;
  countdownSubEl.textContent = sub;
  countdownNumberEl.style.animation = "none";
  countdownNumberEl.offsetHeight;
  countdownNumberEl.style.animation = "";
  playCountdownBeep(isGo);
}

function runStartCountdown(onComplete) {
  cancelCountdown();
  state.isCountingDown = true;
  overlayCountdown.classList.remove("hidden");
  btnPause.classList.add("hidden");

  showCountdownStep("3", "准备开始", false);
  countdownTimers.push(setTimeout(() => showCountdownStep("2", "集中注意力", false), 650));
  countdownTimers.push(setTimeout(() => showCountdownStep("1", "即将开始", false), 1300));
  countdownTimers.push(setTimeout(() => showCountdownStep("GO!", "开始作战!", true), 1950));
  countdownTimers.push(
    setTimeout(() => {
      cancelCountdown();
      lastTimerTick = performance.now();
      const currentPage = state.history[state.history.length - 1];
      if (currentPage === "page-game" && state.visualMode === "game" && !state.isGameOver) {
        btnPause.classList.remove("hidden");
      }
      if (typeof onComplete === "function") onComplete();
      syncBgmPlayback();
    }, 2300)
  );
}

function endTutorial(completed = true) {
  state.tutorialActive = false;
  tutorialOverlay.classList.add("hidden");
  tutorialOverlay.classList.remove("interactive-step");
  choiceCards.forEach((c) => c.classList.remove("tutorial-target"));
  markTutorialCompleted();

  window.SurvivorEngine.holdForCountdown();

  if (!completed) {
    loadQuestion(null, { silent: true });
  }

  runStartCountdown(() => {
    window.SurvivorEngine.beginLiveWave();
    if (completed) {
      advanceToNextQuestion();
    } else {
      replayCurrentQuestionAudio();
    }
  });
}

function renderTutorialStep() {
  if (!state.tutorialActive) return;
  const step = state.tutorialStep;
  tutorialStepBadge.textContent = `新手教程 ${step + 1} / ${TUTORIAL_TOTAL_STEPS}`;

  if (step === 0) {
    // Step 1: Character Health & Defense Line
    tutorialOverlay.classList.remove("interactive-step");
    window.SurvivorEngine.setTutorialRushDemo(false);
    tutorialTitle.textContent = "1. 看准角色生命值";
    tutorialDesc.innerHTML =
      "这里是你的<strong>生命值（♥♥♥）</strong>。僵尸一旦冲过左侧的<strong>黄黑防线</strong>就会扣 1 颗心，红心归零即防线失守！";
    tutorialActionRow.innerHTML =
      '<button id="btn-tutorial-next" class="primary-btn small-btn" type="button">下一步 →</button>';
    document.getElementById("btn-tutorial-next").onclick = () => {
      playKeystrokeSound(false);
      state.tutorialStep = 1;
      renderTutorialStep();
    };
    requestAnimationFrame(() => {
      positionSpotlightBox(getElementRectInGamePage(hudHp, 10, 7), 999, "below");
    });
  } else if (step === 1) {
    // Step 2: Zombie Appearance & Lock-on Target
    tutorialOverlay.classList.remove("interactive-step");
    window.SurvivorEngine.setTutorialRushDemo(false);
    tutorialTitle.textContent = "2. 僵尸的出现与逼近";
    tutorialDesc.innerHTML =
      "僵尸会从画面右侧不断出现并向防线逼近。脚下带有<strong>黄色瞄准圈</strong>的，就是主角优先锁定的最近目标！";
    tutorialActionRow.innerHTML =
      '<button id="btn-tutorial-next" class="primary-btn small-btn" type="button">下一步 →</button>';
    document.getElementById("btn-tutorial-next").onclick = () => {
      playKeystrokeSound(false);
      state.tutorialStep = 2;
      renderTutorialStep();
    };
    requestAnimationFrame(() => {
      positionSpotlightBox(getCanvasRegionRectInGamePage("zombie", 8), 22, "left-of");
    });
  } else if (step === 2) {
    // Step 3: Zombie Rush Penalty Demo
    tutorialOverlay.classList.remove("interactive-step");
    window.SurvivorEngine.setTutorialRushDemo(true);
    playKeystrokeSound(true);
    tutorialTitle.textContent = "3. 小心！僵尸暴走加速";
    tutorialDesc.innerHTML =
      "答错字母或选错发音时，僵尸头顶会冒出红色 <strong>【!】</strong> 并立刻<strong>暴走加速冲刺</strong>！稳住准确率才能守住防线。";
    tutorialActionRow.innerHTML =
      '<button id="btn-tutorial-next" class="primary-btn small-btn" type="button">下一步 →</button>';
    document.getElementById("btn-tutorial-next").onclick = () => {
      playKeystrokeSound(false);
      state.tutorialStep = 3;
      renderTutorialStep();
    };
    requestAnimationFrame(() => {
      const box = getCanvasRegionRectInGamePage("zombie", 18);
      box.left = Math.max(10, box.left - 70);
      box.width += 70;
      positionSpotlightBox(box, 22, "left-of");
    });
  } else if (step === 3) {
    // Step 4: Skip Button Explanation (explicitly notes skipped words are recorded as errors!)
    tutorialOverlay.classList.remove("interactive-step");
    window.SurvivorEngine.setTutorialRushDemo(false);
    tutorialTitle.textContent = "4. 不会的词可点击「跳过」";
    tutorialDesc.innerHTML =
      "遇到实在不会的生词时，可点击题目旁的<strong>「跳过」</strong>切下一题。注意：<strong>跳过的题目会记录为错误</strong>，并在结束结算弹窗中列出供你复盘！";
    tutorialActionRow.innerHTML =
      '<button id="btn-tutorial-next" class="primary-btn small-btn" type="button">去打倒第一只僵尸 →</button>';
    document.getElementById("btn-tutorial-next").onclick = () => {
      playKeystrokeSound(false);
      state.tutorialStep = TUTORIAL_PRACTICE_STEP;
      renderTutorialStep();
    };
    requestAnimationFrame(() => {
      positionSpotlightBox(getElementRectInGamePage(btnSkipQuestion, 10, 7), 999, "above");
    });
  } else if (step === TUTORIAL_PRACTICE_STEP) {
    // Step 5: Live Hand-Holding Kill of First Zombie!
    tutorialOverlay.classList.add("interactive-step");
    window.SurvivorEngine.setTutorialRushDemo(false);

    loadQuestion(TUTORIAL_WORD);

    tutorialTitle.textContent = "5. 手把手打倒第一只僵尸";
    if (state.currentMode === 4) {
      tutorialDesc.innerHTML =
        "先点击下方<strong>黄色喇叭按钮</strong>试听发音，找到对应 <strong>「猫 (cat)」</strong> 的高亮卡片，点数字按钮即可开火击杀！";
      tutorialActionRow.innerHTML =
        '<span class="tutorial-live-badge">🎯 请选择高亮卡片开火击杀</span>';
    } else {
      updateTutorialTypingGuidance();
    }

    requestAnimationFrame(() => {
      positionSpotlightBox(getElementRectInGamePage(practicePanel, 4, 4), 16, "above");
    });
  }
}

function updateTutorialTypingGuidance() {
  if (!state.tutorialActive || state.tutorialStep !== TUTORIAL_PRACTICE_STEP || state.currentMode === 4) return;
  const word = state.targetText;
  const nextIdx = state.typedChars.length;
  const nextChar = word[nextIdx];

  if (nextChar) {
    tutorialDesc.innerHTML =
      `轮到你出手了！请按键盘依次输入 <strong>${word.split("").join(" → ")}</strong>（触屏轻点下方轨道呼出键盘），拼完立即开火击杀僵尸！`;
    tutorialActionRow.innerHTML =
      `<span class="tutorial-live-badge">⌨️ 下一个按键：<strong>${nextChar.toUpperCase()}</strong>（${nextIdx}/${word.length}）</span>`;
  } else {
    tutorialActionRow.innerHTML =
      '<span class="tutorial-live-badge">💥 发射！击杀第一只僵尸！</span>';
  }

  // Show faint ghost letter in active slot during tutorial step 4 so player never gets stuck
  state.slotElements.forEach((slot, idx) => {
    slot.classList.remove("tutorial-ghost");
    if (idx === nextIdx && !slot.classList.contains("wrong")) {
      slot.textContent = slot.dataset.expected;
      slot.classList.add("tutorial-ghost");
    } else if (idx > nextIdx && !slot.classList.contains("filled")) {
      slot.textContent = "";
    }
  });
}

// =========================================================================
// Page Navigation & Auto-Pause Management
// =========================================================================
function updateNavigationUI() {
  const currentPage = state.history[state.history.length - 1];
  const isOriginal = state.visualMode === "original";

  Object.entries(pages).forEach(([id, el]) => {
    el.classList.toggle("active", id === currentPage);
  });

  syncVisualModeUI();

  btnBack.classList.toggle("hidden", currentPage === "page-home");
  btnSettings.classList.toggle("hidden", currentPage === "page-settings");
  btnPause.classList.toggle(
    "hidden",
    currentPage !== "page-game" || isOriginal || state.isGameOver || state.tutorialActive || state.isCountingDown
  );
  btnFinishOriginal.classList.toggle(
    "hidden",
    currentPage !== "page-game" || !isOriginal || state.isGameOver
  );

  if (btnResumeFromSettings) {
    btnResumeFromSettings.classList.toggle(
      "hidden",
      !(currentPage === "page-settings" && state.history[state.history.length - 2] === "page-game" && !state.isGameOver)
    );
  }

  if (currentPage === "page-home") {
    cancelCountdown();
    stopPlayTimerLoop();
    window.SurvivorEngine.stop();
    syncBestKillsUI();
    startHomeHeroAnimation();
  } else if (currentPage === "page-game") {
    lastTimerTick = performance.now();
    if (!isOriginal) {
      window.SurvivorEngine.resize();
      if (!state.isPaused && !state.isGameOver) {
        window.SurvivorEngine.resume();
      }
    }
    requestAnimationFrame(() => {
      centerActiveSlot(true);
      if (state.tutorialActive && !isOriginal) renderTutorialStep();
    });
  } else {
    cancelCountdown();
    if (window.SurvivorEngine.running) {
      window.SurvivorEngine.pause();
    }
  }

  if (currentPage !== "page-game") {
    overlayPause.classList.add("hidden");
    overlayGameover.classList.add("hidden");
    if (skipRevealToast) skipRevealToast.classList.add("hidden");
    stopSpeech();
  }
  syncBgmPlayback();
}

function navigateTo(pageId) {
  const currentPage = state.history[state.history.length - 1];
  if (currentPage === pageId) return;
  state.history.push(pageId);
  updateNavigationUI();
}

function navigateBack() {
  if (state.history.length > 1) {
    const leaving = state.history.pop();
    if (leaving === "page-game") {
      state.tutorialActive = false;
      tutorialOverlay.classList.add("hidden");
      window.SurvivorEngine.stop();
    }
    updateNavigationUI();
  }
}

function navigateHome() {
  state.tutorialActive = false;
  tutorialOverlay.classList.add("hidden");
  window.SurvivorEngine.stop();
  state.history = ["page-home"];
  updateNavigationUI();
}

function setPaused(paused) {
  if (state.isGameOver || state.tutorialActive || state.isCountingDown) return;
  state.isPaused = paused;
  lastTimerTick = performance.now();
  overlayPause.classList.toggle("hidden", !paused);
  iconPause.classList.toggle("hidden", paused);
  iconPlay.classList.toggle("hidden", !paused);

  if (paused) {
    window.SurvivorEngine.pause();
    stopSpeech();
  } else {
    window.SurvivorEngine.resume();
  }
  syncBgmPlayback();
}

// =========================================================================
// Utility Functions
// =========================================================================
function pickRandomItems(arr, count, excludeEn = null, maxLen = 99) {
  const filtered = arr.filter((item) => {
    if (excludeEn && item.en.toLowerCase() === excludeEn.toLowerCase()) return false;
    return getLetterLength(item.en) <= maxLen;
  });
  const pool = filtered.length >= count ? filtered : arr;
  const result = [];
  const used = new Set();
  const maxAttempts = count * 15;
  let attempts = 0;

  while (result.length < count && attempts < maxAttempts) {
    attempts++;
    const idx = Math.floor(Math.random() * pool.length);
    const candidate = pool[idx];
    const key = candidate.en.toLowerCase();
    if (used.has(key)) continue;
    if (excludeEn && key === excludeEn.toLowerCase()) continue;
    used.add(key);
    result.push(candidate);
  }
  return result;
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function updateDividerUI() {
  const tier = getWordLengthTier(state.totalAnsweredInRun);
  const sourceTag = state.vocabSource === "malaysia" ? "大马常用" : `拓展Lv.${state.currentChunkId}`;
  dividerModeLabel.textContent = MODE_LABELS[state.currentMode] || "我的练习";
  dividerLevelBadge.textContent = `${sourceTag} · ${tier.label}`;
  dividerStreak.textContent = `🔥 ${state.streak} 连击`;
  dividerScore.textContent = `${state.score} 分`;
}

function recordMissedWord(q, reason = "mistake") {
  if (!q || state.tutorialActive) return;
  state.hadMistakeOnCurrent = true;
  const existing = state.missedWords.find((item) => item.en === q.en);
  if (existing) {
    // Upgrade reason to "skipped" if player made a mistake and then skipped it
    if (reason === "skipped") existing.reason = "skipped";
  } else {
    state.missedWords.push({ en: q.en, zh: q.zh, reason });
  }
}

let skipToastTimer = null;
function showSkipRevealToast(answerEn) {
  if (!skipRevealToast) return;
  skipRevealToast.textContent = `已跳过（记为错误）· 答案：${answerEn}`;
  skipRevealToast.classList.remove("hidden");
  clearTimeout(skipToastTimer);
  skipToastTimer = setTimeout(() => {
    skipRevealToast.classList.add("hidden");
  }, 1450);
}

function skipCurrentQuestion() {
  const currentPage = state.history[state.history.length - 1];
  if (
    currentPage !== "page-game" ||
    state.isTransitioning ||
    state.isPaused ||
    state.isCountingDown ||
    state.isGameOver ||
    state.tutorialActive
  ) {
    return;
  }
  const q = state.currentQuestion;
  if (!q) return;

  playKeystrokeSound(true);
  state.streak = 0;
  recordMissedWord(q, "skipped");
  updateDividerUI();
  showSkipRevealToast(q.en);

  // Immediately advance to a fresh word without killing a zombie
  loadQuestion();
}

// =========================================================================
// Game Lifecycle & Question Progression
// =========================================================================
function startGameMode(mode, options = {}) {
  const isOriginal = state.visualMode === "original";
  const shouldRunTutorial = !isOriginal && (Boolean(options.forceTutorial) || !hasCompletedTutorial());

  cancelCountdown();
  state.currentMode = mode;
  state.score = 0;
  state.streak = 0;
  state.maxStreak = 0;
  state.runStartBestKills = state.bestKills;
  state.elapsedMs = 0;
  state.totalAnsweredInRun = 0;
  state.questionsAnsweredInChunk = 0;
  state.usedWordsInRun = new Set();
  state.missedWords = [];
  state.isPaused = false;
  state.isCountingDown = false;
  state.isGameOver = false;
  state.isTransitioning = false;
  state.tutorialActive = shouldRunTutorial;

  overlayPause.classList.add("hidden");
  overlayGameover.classList.add("hidden");
  if (skipRevealToast) skipRevealToast.classList.add("hidden");
  iconPause.classList.remove("hidden");
  iconPlay.classList.add("hidden");

  if (state.loadedChunks[state.currentChunkId]) {
    state.activePool = state.loadedChunks[state.currentChunkId];
  }

  const currentPage = state.history[state.history.length - 1];
  if (currentPage !== "page-game") {
    navigateTo("page-game");
  } else {
    updateNavigationUI();
  }

  updateDividerUI();
  updateTimerDisplay();
  startPlayTimerLoop();

  if (isOriginal) {
    window.SurvivorEngine.stop();
    tutorialOverlay.classList.add("hidden");
    loadQuestion(null, { silent: true });
    runStartCountdown(() => {
      replayCurrentQuestionAudio();
    });
    return;
  }

  window.SurvivorEngine.setHero(state.studentProfile.heroId);
  window.SurvivorEngine.setCustomAvatar(state.studentProfile.avatarUrl);
  window.SurvivorEngine.start({
    tutorialMode: shouldRunTutorial,
    waitForCountdown: !shouldRunTutorial
  });

  if (shouldRunTutorial) {
    loadQuestion(TUTORIAL_WORD);
    startTutorial();
  } else {
    tutorialOverlay.classList.add("hidden");
    loadQuestion(null, { silent: true });
    runStartCountdown(() => {
      window.SurvivorEngine.beginLiveWave();
      replayCurrentQuestionAudio();
    });
  }
}

function advanceToNextQuestion() {
  if (state.isGameOver) return;
  state.totalAnsweredInRun++;
  state.questionsAnsweredInChunk++;

  if (
    state.questionsAnsweredInChunk >= QUESTIONS_PER_DIFFICULTY_STEP &&
    state.currentChunkId < TOTAL_CHUNKS
  ) {
    const nextChunkId = state.currentChunkId + 1;
    state.questionsAnsweredInChunk = 0;
    state.currentChunkId = nextChunkId;

    if (state.loadedChunks[nextChunkId]) {
      activateChunkPool(nextChunkId);
    } else {
      loadWordChunk(nextChunkId);
    }
    if (nextChunkId + 1 <= TOTAL_CHUNKS) {
      loadWordChunk(nextChunkId + 1);
    }
  }

  updateDividerUI();
  loadQuestion();
}

function handleQuestionComplete() {
  state.isTransitioning = true;
  state.streak = state.hadMistakeOnCurrent ? 1 : state.streak + 1;
  state.maxStreak = Math.max(state.maxStreak, state.streak);
  const bonus = state.streak >= 5 ? 150 : 100;
  state.score += bonus;
  updateDividerUI();

  const isCrit = state.streak >= 5;
  if (state.visualMode === "original") {
    playSuccessChime(isCrit);
  } else {
    // Stage 1 SFX: Revolver or Heavy Shotgun Blast; Stage 2 (Zombie Hit SFX) plays on bullet collision in onKill!
    const fireResult = window.SurvivorEngine.onAnswerCorrect(state.streak);
    if (fireResult && fireResult.isShotgun) {
      playShotgunBlastSound();
    } else {
      playGunshotSound(isCrit);
    }
  }

  if (state.tutorialActive && state.tutorialStep === TUTORIAL_PRACTICE_STEP) {
    // Celebrate killing the very first tutorial zombie, then launch 3-2-1 countdown & real wave!
    tutorialActionRow.innerHTML =
      '<span class="tutorial-live-badge">🎉 击杀成功！准备正式倒数开战...</span>';
    setTimeout(() => {
      endTutorial(true);
    }, 900);
    return;
  }

  setTimeout(() => {
    if (!state.isGameOver) {
      advanceToNextQuestion();
    }
  }, 420);
}

function handleGameOver(kills, wave, isOriginalFinish = false) {
  cancelCountdown();
  stopPlayTimerLoop();
  BgmPlayer.stop();
  state.isGameOver = true;
  state.isPaused = false;
  btnPause.classList.add("hidden");
  btnFinishOriginal.classList.add("hidden");
  overlayPause.classList.add("hidden");
  stopSpeech();
  if (document.activeElement === mobileInput) mobileInput.blur();

  const durationSeconds = Math.floor(state.elapsedMs / 1000);
  if (statDuration) {
    statDuration.textContent = formatDuration(durationSeconds);
  }

  if (isOriginalFinish) {
    gameoverBadge.textContent = "练习完成";
    gameoverBadge.classList.add("is-success");
    gameoverTitle.textContent = "极简模式结算";
    statLabelKills.textContent = "完成题数";
    statLabelWave.textContent = "词库等级";
    statKills.textContent = String(state.totalAnsweredInRun);
    statWave.textContent = `Lv.${state.currentChunkId}`;
    if (statZombieIcon) statZombieIcon.classList.add("hidden");
    if (statBestKillsRow) statBestKillsRow.classList.add("hidden");
  } else {
    updateBestKillsIfHigher(kills);
    const isNewBest = kills > 0 && kills > state.runStartBestKills;

    gameoverBadge.textContent = "防线失守";
    gameoverBadge.classList.remove("is-success");
    gameoverTitle.textContent = "本轮特训结算";
    statLabelKills.textContent = "击杀僵尸";
    statLabelWave.textContent = "到达波次";
    statKills.textContent = String(kills);
    statWave.textContent = String(wave);
    if (statZombieIcon) statZombieIcon.classList.remove("hidden");
    if (statBestKillsRow) statBestKillsRow.classList.remove("hidden");
    if (statBestKillsVal) statBestKillsVal.textContent = String(state.bestKills);
    if (statNewBestTag) statNewBestTag.classList.toggle("hidden", !isNewBest);
  }

  statStreak.textContent = String(state.maxStreak);
  statScore.textContent = String(state.score);

  if (state.missedWords.length > 0) {
    const skippedCount = state.missedWords.filter((w) => w.reason === "skipped").length;
    const mistakeCount = state.missedWords.length - skippedCount;
    if (missedTitleEl) {
      missedTitleEl.textContent = `错题与跳过回顾（共 ${state.missedWords.length} 题：答错 ${mistakeCount} · 跳过 ${skippedCount}，点击可重听）`;
    }
    missedWordsBox.classList.remove("hidden");
    missedWordsList.innerHTML = "";
    state.missedWords.forEach((item) => {
      const pill = document.createElement("button");
      pill.type = "button";
      const isSkipped = item.reason === "skipped";
      pill.className = isSkipped ? "missed-word-pill is-skipped" : "missed-word-pill";

      const wordText = document.createElement("span");
      wordText.textContent = `${item.en} · ${item.zh}`;

      const tag = document.createElement("span");
      tag.className = "missed-reason-tag";
      tag.textContent = isSkipped ? "跳过" : "答错";

      pill.appendChild(wordText);
      pill.appendChild(tag);
      pill.addEventListener("click", () => speakText(item.en, "en-US"));
      missedWordsList.appendChild(pill);
    });
  } else {
    missedWordsBox.classList.add("hidden");
  }

  overlayGameover.classList.remove("hidden");

  emitSessionComplete({
    studentId: state.studentProfile.studentId,
    visualMode: state.visualMode,
    dictationMode: state.currentMode,
    kills: isOriginalFinish ? 0 : kills,
    bestKills: state.bestKills,
    completedCount: state.totalAnsweredInRun,
    durationSeconds,
    wave: isOriginalFinish ? state.currentChunkId : wave,
    score: state.score,
    maxStreak: state.maxStreak,
    missedWords: state.missedWords.map((w) => ({ ...w }))
  });
}

// =========================================================================
// Load Question for the 4 Preserved Modes
// =========================================================================
function replayCurrentQuestionAudio() {
  const q = state.currentQuestion;
  if (!q || state.isGameOver || state.isPaused) return;
  if (state.currentMode === 1 || state.currentMode === 3) {
    speakText(q.en, "en-US");
  } else if (state.currentMode === 4) {
    speakText(q.zh, "zh-CN");
  }
}

function loadQuestion(overrideQuestion = null, options = {}) {
  state.isTransitioning = false;
  state.hadMistakeOnCurrent = false;

  const q = overrideQuestion || pickProgressiveQuestion();
  state.currentQuestion = q;
  state.targetText = q.en.toLowerCase();
  state.typedChars = [];

  // Reset UI visibility
  questionTextEl.classList.add("hidden");
  questionTextEl.classList.remove("clickable");
  questionTextEl.onclick = null;
  btnInlineReplay.classList.add("hidden");
  btnInlineReplay.onclick = null;
  btnReplayAudio.classList.add("hidden");
  btnReplayAudio.onclick = null;
  typingArea.classList.add("hidden");
  choicesArea.classList.add("hidden");

  const shouldSpeakNow = !options.silent && !(state.tutorialActive && state.tutorialStep < TUTORIAL_PRACTICE_STEP);

  if (state.currentMode === 1) {
    questionTextEl.textContent = q.zh;
    questionTextEl.classList.remove("hidden");
    questionTextEl.classList.add("clickable");
    questionTextEl.onclick = () => speakText(q.en, "en-US");

    btnInlineReplay.classList.remove("hidden");
    btnInlineReplay.onclick = () => speakText(q.en, "en-US");

    typingArea.classList.remove("hidden");
    renderLetterSlots(state.targetText);
    if (shouldSpeakNow) speakText(q.en, "en-US");
  } else if (state.currentMode === 2) {
    questionTextEl.textContent = q.zh;
    questionTextEl.classList.remove("hidden");

    typingArea.classList.remove("hidden");
    renderLetterSlots(state.targetText);
  } else if (state.currentMode === 3) {
    btnReplayAudio.classList.remove("hidden");
    btnReplayAudio.onclick = () => speakText(q.en, "en-US");

    typingArea.classList.remove("hidden");
    renderLetterSlots(state.targetText);
    if (shouldSpeakNow) speakText(q.en, "en-US");
  } else if (state.currentMode === 4) {
    questionTextEl.textContent = q.zh;
    questionTextEl.classList.remove("hidden");
    questionTextEl.classList.add("clickable");
    questionTextEl.onclick = () => speakText(q.zh, "zh-CN");

    btnInlineReplay.classList.remove("hidden");
    btnInlineReplay.onclick = () => speakText(q.zh, "zh-CN");

    choicesArea.classList.remove("hidden");
    setupMode4Choices(q);
    if (shouldSpeakNow) speakText(q.zh, "zh-CN");
  }

  if (state.tutorialActive && state.tutorialStep === TUTORIAL_PRACTICE_STEP && state.currentMode !== 4) {
    updateTutorialTypingGuidance();
  }
}

// =========================================================================
// Single-Line Horizontal Roller Typing Slots (Modes 1, 2, 3)
// =========================================================================
function renderLetterSlots(target) {
  letterSlotsEl.innerHTML = "";
  state.slotElements = [];

  const words = target.trim().split(/\s+/);
  words.forEach((word, wordIdx) => {
    for (let i = 0; i < word.length; i++) {
      const ch = word[i];
      if (/^[a-zA-Z]$/.test(ch)) {
        const slot = document.createElement("div");
        slot.className = "char-slot";
        slot.dataset.expected = ch.toLowerCase();
        letterSlotsEl.appendChild(slot);
        state.slotElements.push(slot);
      } else {
        const sep = document.createElement("div");
        sep.className = "word-spacer";
        sep.textContent = ch;
        letterSlotsEl.appendChild(sep);
      }
    }

    if (wordIdx < words.length - 1) {
      const spacer = document.createElement("div");
      spacer.className = "word-spacer";
      spacer.textContent = "·";
      letterSlotsEl.appendChild(spacer);
    }
  });

  updateActiveSlot(true);
}

function centerActiveSlot(instant = false) {
  if (!rollerViewport || state.slotElements.length === 0) return;
  const activeIdx = Math.min(state.typedChars.length, state.slotElements.length - 1);
  const activeSlot = state.slotElements[activeIdx];
  if (!activeSlot) return;

  const viewportCenter = rollerViewport.clientWidth / 2;
  const slotCenter = activeSlot.offsetLeft + activeSlot.offsetWidth / 2;
  const shiftX = Math.round(viewportCenter - slotCenter);

  if (instant) {
    letterSlotsEl.style.transition = "none";
    letterSlotsEl.style.transform = `translateX(${shiftX}px)`;
    letterSlotsEl.offsetHeight;
    letterSlotsEl.style.transition = "";
  } else {
    letterSlotsEl.style.transform = `translateX(${shiftX}px)`;
  }
}

function updateActiveSlot(instant = false) {
  state.slotElements.forEach((slot, idx) => {
    slot.classList.toggle("active", idx === state.typedChars.length);
  });
  typingProgressEl.textContent = `${state.typedChars.length} / ${state.slotElements.length} 字母`;
  centerActiveSlot(instant);
}

// Handle Typing Input for Modes 1, 2, 3
function handleTypingKey(key) {
  const currentPage = state.history[state.history.length - 1];
  if (
    currentPage !== "page-game" ||
    state.currentMode === 4 ||
    state.isTransitioning ||
    state.isPaused ||
    state.isCountingDown ||
    state.isGameOver ||
    (state.tutorialActive && state.tutorialStep < TUTORIAL_PRACTICE_STEP)
  ) {
    return;
  }

  if (key === "Backspace") {
    if (state.typedChars.length > 0) {
      playKeystrokeSound(false);
      state.typedChars.pop();
      const slot = state.slotElements[state.typedChars.length];
      slot.textContent = "";
      slot.classList.remove("filled", "wrong", "correct", "tutorial-ghost");
      updateActiveSlot(false);
      updateTutorialTypingGuidance();
    }
    return;
  }

  if (!/^[a-zA-Z]$/.test(key)) return;

  const currentIdx = state.typedChars.length;
  if (currentIdx >= state.slotElements.length) return;

  const slot = state.slotElements[currentIdx];
  const expectedChar = slot.dataset.expected;
  const typedChar = key.toLowerCase();

  if (typedChar === expectedChar) {
    playKeystrokeSound(false);
    state.typedChars.push(typedChar);
    slot.textContent = typedChar;
    slot.classList.remove("wrong", "tutorial-ghost");
    slot.classList.add("filled");
    updateActiveSlot(false);

    if (state.typedChars.length === state.slotElements.length) {
      state.slotElements.forEach((s) => s.classList.add("correct"));
      updateTutorialTypingGuidance();
      handleQuestionComplete();
    } else {
      if (state.visualMode === "game") {
        window.SurvivorEngine.onLetterTyped();
      }
      updateTutorialTypingGuidance();
    }
  } else {
    playKeystrokeSound(true);
    state.streak = 0;
    recordMissedWord(state.currentQuestion);
    updateDividerUI();

    if (state.visualMode === "game" && !state.tutorialActive) {
      window.SurvivorEngine.onWrongInput();
    }

    slot.classList.remove("tutorial-ghost");
    slot.textContent = typedChar;
    slot.classList.add("wrong");
    setTimeout(() => {
      if (state.typedChars.length === currentIdx) {
        slot.textContent = "";
        slot.classList.remove("wrong");
        updateTutorialTypingGuidance();
      }
    }, 260);
  }
}

// =========================================================================
// Mode 4: Audio Selection (Preserved 4-Card Flow)
// =========================================================================
function setupMode4Choices(correctQuestion) {
  const tier = getWordLengthTier(state.totalAnsweredInRun);
  const pool =
    state.vocabSource === "malaysia"
      ? MALAYSIA_CORE_POOL
      : state.activePool;
  const pickedDistractors = pickRandomItems(pool, 3, correctQuestion.en, Math.max(tier.max, 5));
  state.mode4Options = shuffleArray([correctQuestion, ...pickedDistractors]);

  choiceCards.forEach((card, index) => {
    card.classList.remove("correct", "wrong", "tutorial-target");
    const option = state.mode4Options[index];
    preloadEnglishWordAudio(option.en);
    const playBtn = card.querySelector(".play-choice-btn");
    const selectBtn = card.querySelector(".select-choice-btn");

    if (state.tutorialActive && state.tutorialStep === TUTORIAL_PRACTICE_STEP && option.en === correctQuestion.en) {
      card.classList.add("tutorial-target");
    }

    playBtn.onclick = (e) => {
      e.stopPropagation();
      if (state.isPaused || state.isCountingDown || state.isGameOver || (state.tutorialActive && state.tutorialStep < TUTORIAL_PRACTICE_STEP)) return;
      playKeystrokeSound(false);
      speakText(option.en, "en-US");
    };

    selectBtn.onclick = () => {
      if (state.isTransitioning || state.isPaused || state.isCountingDown || state.isGameOver || (state.tutorialActive && state.tutorialStep < TUTORIAL_PRACTICE_STEP)) {
        return;
      }
      if (option.en === correctQuestion.en) {
        card.classList.remove("tutorial-target");
        card.classList.add("correct");
        handleQuestionComplete();
      } else {
        playKeystrokeSound(true);
        state.streak = 0;
        recordMissedWord(correctQuestion);
        updateDividerUI();
        if (state.visualMode === "game" && !state.tutorialActive) {
          window.SurvivorEngine.onWrongInput();
        }

        card.classList.add("wrong");
        setTimeout(() => {
          card.classList.remove("wrong");
        }, 350);
      }
    };
  });
}

// =========================================================================
// iPad / Mobile Soft Keyboard Bridge & Responsive Hinting
// =========================================================================
function updateDeviceHint() {
  const isTouch = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
  if (typingShortcutHintEl) {
    typingShortcutHintEl.textContent = isTouch
      ? "轻点轨道呼出键盘 · 点按钮重播发音"
      : "按 Tab 重播发音 · 直接键盘输入";
  }
}

rollerViewport.addEventListener("click", () => {
  if (
    state.currentMode !== 4 &&
    !state.isPaused &&
    !state.isGameOver &&
    !(state.tutorialActive && state.tutorialStep < TUTORIAL_PRACTICE_STEP)
  ) {
    mobileInput.focus({ preventScroll: true });
  }
});

mobileInput.addEventListener("input", () => {
  const val = mobileInput.value;
  mobileInput.value = "";
  if (!val) return;
  for (const ch of val) {
    if (/^[a-zA-Z]$/.test(ch)) {
      handleTypingKey(ch);
    }
  }
});

window.addEventListener("resize", () => {
  centerActiveSlot(true);
  if (state.tutorialActive) renderTutorialStep();
});
if (window.visualViewport) {
  window.visualViewport.addEventListener("resize", () => {
    window.SurvivorEngine.resize();
    centerActiveSlot(true);
    if (state.tutorialActive) renderTutorialStep();
  });
}

// =========================================================================
// Event Listeners
// =========================================================================
btnModeOriginal.addEventListener("click", () => {
  playKeystrokeSound(false);
  state.visualMode = "original";
  syncVisualModeUI();
  navigateTo("page-modes");
});

btnModeGame.addEventListener("click", () => {
  playKeystrokeSound(false);
  state.visualMode = "game";
  syncVisualModeUI();
  navigateTo("page-modes");
});

btnFinishOriginal.addEventListener("click", () => {
  playKeystrokeSound(false);
  if (state.visualMode === "original" && !state.isGameOver) {
    handleGameOver(0, state.currentChunkId, true);
  }
});

btnSettings.addEventListener("click", () => {
  playKeystrokeSound(false);
  navigateTo("page-settings");
});

btnBack.addEventListener("click", () => {
  playKeystrokeSound(false);
  navigateBack();
});

btnHome.addEventListener("click", () => {
  playKeystrokeSound(false);
  navigateHome();
});

btnResumeFromSettings.addEventListener("click", () => {
  playKeystrokeSound(false);
  navigateBack();
});

btnReplayTutorial.addEventListener("click", () => {
  playKeystrokeSound(false);
  try {
    localStorage.removeItem(TUTORIAL_STORAGE_KEY);
  } catch (_) {}
  state.visualMode = "game";
  syncVisualModeUI();
  const modeToRun = state.history.includes("page-game") ? state.currentMode : 1;
  state.history = ["page-home", "page-modes"];
  startGameMode(modeToRun, { forceTutorial: true });
});

btnTutorialSkip.addEventListener("click", () => {
  playKeystrokeSound(false);
  endTutorial(false);
});

btnSkipQuestion.addEventListener("click", () => {
  skipCurrentQuestion();
});

btnPause.addEventListener("click", () => {
  playKeystrokeSound(false);
  setPaused(!state.isPaused);
});

btnResume.addEventListener("click", () => {
  playKeystrokeSound(false);
  setPaused(false);
});

btnPauseRestart.addEventListener("click", () => {
  playKeystrokeSound(false);
  startGameMode(state.currentMode);
});

btnRetry.addEventListener("click", () => {
  playKeystrokeSound(false);
  startGameMode(state.currentMode);
});

btnSwitchMode.addEventListener("click", () => {
  playKeystrokeSound(false);
  window.SurvivorEngine.stop();
  state.history = ["page-home", "page-modes"];
  updateNavigationUI();
});

function syncBgmToggleUI() {
  if (!btnBgmToggle) return;
  btnBgmToggle.classList.toggle("active", state.bgmEnabled);
  btnBgmToggle.setAttribute("aria-checked", state.bgmEnabled ? "true" : "false");
}

volumeSlider.addEventListener("input", (e) => {
  state.volume = parseFloat(e.target.value);
  volumeValueEl.textContent = `${Math.round(state.volume * 100)}%`;
  BgmPlayer.updateVolume();
  playKeystrokeSound(false);
});

if (btnBgmToggle) {
  btnBgmToggle.addEventListener("click", () => {
    state.bgmEnabled = !state.bgmEnabled;
    try {
      localStorage.setItem("word_survivor_bgm", state.bgmEnabled ? "1" : "0");
    } catch (_) {}
    syncBgmToggleUI();
    playKeystrokeSound(false);
    syncBgmPlayback();
  });
}

modeButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    playKeystrokeSound(false);
    const mode = parseInt(btn.dataset.mode, 10);
    startGameMode(mode);
  });
});

// Unified Keyboard Handler
window.addEventListener("keydown", (e) => {
  const currentPage = state.history[state.history.length - 1];
  if (currentPage !== "page-game" || state.isGameOver) return;

  // During non-interactive tutorial steps 1-4, Enter/Space advances smoothly
  if (state.tutorialActive && state.tutorialStep < TUTORIAL_PRACTICE_STEP) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      playKeystrokeSound(false);
      state.tutorialStep++;
      renderTutorialStep();
    }
    return;
  }

  if (e.key === "Escape") {
    e.preventDefault();
    if (state.visualMode === "game") {
      setPaused(!state.isPaused);
    }
    return;
  }

  if (state.isPaused || state.isCountingDown) return;

  if (e.key === "Tab") {
    e.preventDefault();
    replayCurrentQuestionAudio();
    return;
  }

  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;

  if (state.currentMode === 4 && /^[1-4]$/.test(e.key)) {
    const idx = parseInt(e.key, 10) - 1;
    const option = state.mode4Options[idx];
    if (option) {
      playKeystrokeSound(false);
      speakText(option.en, "en-US");
    }
    return;
  }

  if (e.target === mobileInput) {
    if (e.key === "Unidentified" || e.isComposing) return;
    if (e.key === "Backspace" || /^[a-zA-Z]$/.test(e.key)) {
      e.preventDefault();
      handleTypingKey(e.key);
    }
    return;
  }

  handleTypingKey(e.key);
});

// Auto-pause real-time zombie horde when user leaves tab
document.addEventListener("visibilitychange", () => {
  const currentPage = state.history[state.history.length - 1];
  if (
    document.hidden &&
    currentPage === "page-game" &&
    state.visualMode === "game" &&
    !state.isGameOver &&
    !state.isPaused &&
    !state.tutorialActive
  ) {
    setPaused(true);
  }
});

// Initialize UI
updateDeviceHint();
syncBgmToggleUI();
syncVisualModeUI();
updateNavigationUI();
