// Built-in fallback seed words for instant 0ms startup before chunk #1 finishes loading
const SEED_WORDS = [
  { zh: "苹果", en: "apple" },
  { zh: "知识就是力量", en: "knowledge is power" },
  { zh: "熟能生巧", en: "practice makes perfect" },
  { zh: "早安", en: "good morning" },
  { zh: "永不放弃", en: "never give up" },
  { zh: "时间飞逝", en: "time flies" },
  { zh: "保持冷静", en: "keep calm" },
  { zh: "旅途愉快", en: "have a safe trip" },
  { zh: "图书馆", en: "library" },
  { zh: "相信你自己", en: "believe in yourself" }
];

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
  currentMode: 1,
  volume: 0.8,
  selectedHero: "goggles",
  currentChunkId: 1, // 1 (easiest/most frequent) -> 20 (hardest)
  questionsAnsweredInChunk: 0,
  loadedChunks: {}, // chunkId -> Array of {en, zh}
  loadingChunks: {}, // chunkId -> Promise
  activePool: [...SEED_WORDS],
  currentQuestionIndex: 0,
  shuffledQuestions: [],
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
  hadMistakeOnCurrent: false,
  missedWords: [],
  isPaused: false,
  isGameOver: false
};

// Restore saved hero choice if available
try {
  const savedHero = localStorage.getItem("word_survivor_hero");
  if (savedHero && window.SurvivorEngine?.HERO_CATALOG.some((h) => h.id === savedHero)) {
    state.selectedHero = savedHero;
  }
} catch (_) {
  // Ignore storage restrictions under strict file:// contexts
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
      const loaded = state.loadedChunks[id] || SEED_WORDS;
      if (id === state.currentChunkId) {
        activateChunkPool(id);
      }
      resolve(loaded);
    };
    script.onerror = () => {
      resolve(SEED_WORDS);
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
  state.shuffledQuestions = shuffleArray(state.activePool);
  state.currentQuestionIndex = 0;
}

// Preload Chunk #1 (top 5,000 core vocabulary) immediately in background
loadWordChunk(1).then(() => {
  loadWordChunk(2);
});

// Expose external API for Educineva Game integration (e.g. set difficulty level 1..20)
window.DictationGame = {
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
  }
};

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

// Punchy arcade blaster shot + completion chime
function playGunshotAndSuccessSound(isCrit = false) {
  if (state.volume <= 0) return;
  ensureAudioContext();

  const now = audioCtx.currentTime;

  // Blaster punch
  const shotOsc = audioCtx.createOscillator();
  const shotGain = audioCtx.createGain();
  shotOsc.type = "triangle";
  shotOsc.frequency.setValueAtTime(isCrit ? 620 : 480, now);
  shotOsc.frequency.exponentialRampToValueAtTime(75, now + 0.09);

  shotGain.gain.setValueAtTime(state.volume * 0.42, now);
  shotGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

  shotOsc.connect(shotGain);
  shotGain.connect(audioCtx.destination);
  shotOsc.start(now);
  shotOsc.stop(now + 0.11);

  // Crisp completion chime
  const chime = audioCtx.createOscillator();
  const chimeGain = audioCtx.createGain();
  chime.type = "sine";
  chime.frequency.setValueAtTime(523.25, now + 0.05);
  chime.frequency.setValueAtTime(isCrit ? 783.99 : 659.25, now + 0.12);

  chimeGain.gain.setValueAtTime(state.volume * 0.22, now + 0.05);
  chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

  chime.connect(chimeGain);
  chimeGain.connect(audioCtx.destination);
  chime.start(now + 0.05);
  chime.stop(now + 0.28);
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

// Speech Synthesis (TTS)
function speakText(text, lang = "en-US") {
  if (!("speechSynthesis" in window) || state.volume <= 0) return;
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.volume = state.volume;
  utterance.rate = 0.95;
  window.speechSynthesis.speak(utterance);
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

const btnBack = document.getElementById("btn-back");
const btnPause = document.getElementById("btn-pause");
const iconPause = document.getElementById("icon-pause");
const iconPlay = document.getElementById("icon-play");
const btnSettings = document.getElementById("btn-settings");
const btnStart = document.getElementById("btn-start");
const btnHome = document.getElementById("btn-home");
const btnResumeFromSettings = document.getElementById("btn-resume-from-settings");
const volumeSlider = document.getElementById("volume-slider");
const volumeValueEl = document.getElementById("volume-value");
const modeButtons = document.querySelectorAll(".mode-btn");

const homeHeroCanvas = document.getElementById("home-hero-canvas");
const homeHeroGrid = document.getElementById("home-hero-grid");
const settingsHeroGrid = document.getElementById("settings-hero-grid");
const survivorCanvas = document.getElementById("survivor-canvas");

// Game HUD & Divider Elements
const hudWaveText = document.getElementById("hud-wave-text");
const hudHp = document.getElementById("hud-hp");
const hudKills = document.getElementById("hud-kills");
const dividerModeLabel = document.getElementById("divider-mode-label");
const dividerLevelBadge = document.getElementById("divider-level-badge");
const dividerStreak = document.getElementById("divider-streak");
const dividerScore = document.getElementById("divider-score");

// Overlays
const overlayPause = document.getElementById("overlay-pause");
const overlayGameover = document.getElementById("overlay-gameover");
const btnResume = document.getElementById("btn-resume");
const btnPauseRestart = document.getElementById("btn-pause-restart");
const btnRetry = document.getElementById("btn-retry");
const btnSwitchMode = document.getElementById("btn-switch-mode");
const statKills = document.getElementById("stat-kills");
const statWave = document.getElementById("stat-wave");
const statStreak = document.getElementById("stat-streak");
const statScore = document.getElementById("stat-score");
const missedWordsBox = document.getElementById("missed-words-box");
const missedWordsList = document.getElementById("missed-words-list");

// Practice Panel Elements
const questionTextEl = document.getElementById("question-text");
const btnInlineReplay = document.getElementById("btn-inline-replay");
const btnReplayAudio = document.getElementById("btn-replay-audio");
const typingArea = document.getElementById("typing-area");
const rollerViewport = document.getElementById("roller-viewport");
const letterSlotsEl = document.getElementById("letter-slots");
const typingProgressEl = document.getElementById("typing-progress");
const typingShortcutHintEl = document.getElementById("typing-shortcut-hint");
const mobileInput = document.getElementById("mobile-input");
const choicesArea = document.getElementById("choices-area");
const choiceCards = document.querySelectorAll(".choice-card");

// =========================================================================
// Hero Selector UI & Animated Home Hero Showcase
// =========================================================================
let homePreviewRaf = null;
let homePreviewTime = 0;

function buildHeroPickers() {
  const grids = [homeHeroGrid, settingsHeroGrid];
  grids.forEach((grid) => {
    if (!grid) return;
    grid.innerHTML = "";
    window.SurvivorEngine.HERO_CATALOG.forEach((hero) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hero-chip";
      btn.dataset.heroId = hero.id;
      btn.title = hero.fullName;

      const miniCanvas = document.createElement("canvas");
      miniCanvas.width = 48;
      miniCanvas.height = 48;

      const label = document.createElement("span");
      label.textContent = hero.name;

      btn.appendChild(miniCanvas);
      btn.appendChild(label);
      grid.appendChild(btn);

      // Draw static crisp avatar
      window.SurvivorEngine.drawHeroPortrait(miniCanvas, hero.id, 0, false);

      btn.addEventListener("click", () => {
        playKeystrokeSound(false);
        selectHero(hero.id);
      });
    });
  });
  syncHeroSelectionUI();
}

function selectHero(heroId) {
  state.selectedHero = heroId;
  window.SurvivorEngine.setHero(heroId);
  try {
    localStorage.setItem("word_survivor_hero", heroId);
  } catch (_) {}
  syncHeroSelectionUI();
}

function syncHeroSelectionUI() {
  document.querySelectorAll(".hero-chip").forEach((chip) => {
    chip.classList.toggle("selected", chip.dataset.heroId === state.selectedHero);
  });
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
    window.SurvivorEngine.drawHeroPortrait(homeHeroCanvas, state.selectedHero, homePreviewTime, true);
    homePreviewRaf = requestAnimationFrame(tick);
  }
  homePreviewRaf = requestAnimationFrame(tick);
}

// =========================================================================
// Initialize Survivor Engine
// =========================================================================
window.SurvivorEngine.init(survivorCanvas, {
  onHudUpdate({ hp, maxHp, kills, wave }) {
    hudWaveText.textContent = `第 ${wave} 波`;
    hudHp.textContent = "♥".repeat(hp) + "♡".repeat(Math.max(0, maxHp - hp));
    hudKills.textContent = String(kills);
  },
  onDamage() {
    playDamageSound();
  },
  onGameOver({ kills, wave }) {
    handleGameOver(kills, wave);
  }
});
window.SurvivorEngine.setHero(state.selectedHero);

// =========================================================================
// Page Navigation & Auto-Pause Management
// =========================================================================
function isGameSessionActive() {
  return state.history.includes("page-game") && !state.isGameOver;
}

function updateNavigationUI() {
  const currentPage = state.history[state.history.length - 1];

  Object.entries(pages).forEach(([id, el]) => {
    el.classList.toggle("active", id === currentPage);
  });

  btnBack.classList.toggle("hidden", currentPage === "page-home");
  btnSettings.classList.toggle("hidden", currentPage === "page-settings");
  btnPause.classList.toggle("hidden", currentPage !== "page-game" || state.isGameOver);

  if (btnResumeFromSettings) {
    btnResumeFromSettings.classList.toggle(
      "hidden",
      !(currentPage === "page-settings" && state.history[state.history.length - 2] === "page-game" && !state.isGameOver)
    );
  }

  if (currentPage === "page-home") {
    window.SurvivorEngine.stop();
    startHomeHeroAnimation();
  } else if (currentPage === "page-game") {
    window.SurvivorEngine.resize();
    if (!state.isPaused && !state.isGameOver) {
      window.SurvivorEngine.resume();
    }
    // Re-center roller track once page-game becomes visible
    requestAnimationFrame(() => centerActiveSlot(true));
  } else {
    // Settings or Modes: freeze zombie horde so player never loses HP off-screen
    if (window.SurvivorEngine.running) {
      window.SurvivorEngine.pause();
    }
  }

  if (currentPage !== "page-game" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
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
      window.SurvivorEngine.stop();
    }
    updateNavigationUI();
  }
}

function navigateHome() {
  window.SurvivorEngine.stop();
  state.history = ["page-home"];
  updateNavigationUI();
}

function setPaused(paused) {
  if (state.isGameOver) return;
  state.isPaused = paused;
  overlayPause.classList.toggle("hidden", !paused);
  iconPause.classList.toggle("hidden", paused);
  iconPlay.classList.toggle("hidden", !paused);

  if (paused) {
    window.SurvivorEngine.pause();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  } else {
    window.SurvivorEngine.resume();
  }
}

// =========================================================================
// Utility Functions
// =========================================================================
function pickRandomItems(arr, count, excludeEn = null) {
  const result = [];
  const usedIndices = new Set();
  const maxAttempts = count * 12;
  let attempts = 0;

  while (result.length < count && attempts < maxAttempts) {
    attempts++;
    const idx = Math.floor(Math.random() * arr.length);
    if (usedIndices.has(idx)) continue;
    const candidate = arr[idx];
    if (excludeEn && candidate.en === excludeEn) continue;
    usedIndices.add(idx);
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
  dividerModeLabel.textContent = MODE_LABELS[state.currentMode] || "我的练习";
  dividerLevelBadge.textContent = `Lv.${state.currentChunkId}`;
  dividerStreak.textContent = `🔥 ${state.streak} 连击`;
  dividerScore.textContent = `${state.score} 分`;
}

function recordMissedWord(q) {
  if (!q) return;
  state.hadMistakeOnCurrent = true;
  if (!state.missedWords.some((item) => item.en === q.en)) {
    state.missedWords.push(q);
  }
}

// =========================================================================
// Game Lifecycle & Question Progression
// =========================================================================
function startGameMode(mode) {
  state.currentMode = mode;
  state.score = 0;
  state.streak = 0;
  state.maxStreak = 0;
  state.missedWords = [];
  state.isPaused = false;
  state.isGameOver = false;
  state.isTransitioning = false;

  overlayPause.classList.add("hidden");
  overlayGameover.classList.add("hidden");
  iconPause.classList.remove("hidden");
  iconPlay.classList.add("hidden");

  if (state.loadedChunks[state.currentChunkId]) {
    state.activePool = state.loadedChunks[state.currentChunkId];
  }
  state.shuffledQuestions = shuffleArray(state.activePool);
  state.currentQuestionIndex = 0;

  // Ensure navigation lands on page-game cleanly
  const currentPage = state.history[state.history.length - 1];
  if (currentPage !== "page-game") {
    navigateTo("page-game");
  } else {
    updateNavigationUI();
  }

  updateDividerUI();
  window.SurvivorEngine.setHero(state.selectedHero);
  window.SurvivorEngine.start();
  loadQuestion();
}

function advanceToNextQuestion() {
  if (state.isGameOver) return;
  state.currentQuestionIndex++;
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
  playGunshotAndSuccessSound(isCrit);
  window.SurvivorEngine.onAnswerCorrect(state.streak);

  setTimeout(() => {
    if (!state.isGameOver) {
      advanceToNextQuestion();
    }
  }, 420);
}

function handleGameOver(kills, wave) {
  state.isGameOver = true;
  state.isPaused = false;
  btnPause.classList.add("hidden");
  overlayPause.classList.add("hidden");
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  if (document.activeElement === mobileInput) mobileInput.blur();

  statKills.textContent = String(kills);
  statWave.textContent = String(wave);
  statStreak.textContent = String(state.maxStreak);
  statScore.textContent = String(state.score);

  if (state.missedWords.length > 0) {
    missedWordsBox.classList.remove("hidden");
    missedWordsList.innerHTML = "";
    state.missedWords.slice(0, 12).forEach((item) => {
      const pill = document.createElement("button");
      pill.type = "button";
      pill.className = "missed-word-pill";
      pill.textContent = `${item.en} · ${item.zh}`;
      pill.addEventListener("click", () => speakText(item.en, "en-US"));
      missedWordsList.appendChild(pill);
    });
  } else {
    missedWordsBox.classList.add("hidden");
  }

  overlayGameover.classList.remove("hidden");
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

function loadQuestion() {
  state.isTransitioning = false;
  state.hadMistakeOnCurrent = false;

  if (state.currentQuestionIndex >= state.shuffledQuestions.length) {
    state.shuffledQuestions = shuffleArray(state.activePool);
    state.currentQuestionIndex = 0;
  }

  const q = state.shuffledQuestions[state.currentQuestionIndex];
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

  if (state.currentMode === 1) {
    // Mode 1: Translation + Audio
    questionTextEl.textContent = q.zh;
    questionTextEl.classList.remove("hidden");
    questionTextEl.classList.add("clickable");
    questionTextEl.onclick = () => speakText(q.en, "en-US");

    btnInlineReplay.classList.remove("hidden");
    btnInlineReplay.onclick = () => speakText(q.en, "en-US");

    typingArea.classList.remove("hidden");
    renderLetterSlots(state.targetText);
    speakText(q.en, "en-US");
  } else if (state.currentMode === 2) {
    // Mode 2: Translation Only
    questionTextEl.textContent = q.zh;
    questionTextEl.classList.remove("hidden");

    typingArea.classList.remove("hidden");
    renderLetterSlots(state.targetText);
  } else if (state.currentMode === 3) {
    // Mode 3: Audio Only
    btnReplayAudio.classList.remove("hidden");
    btnReplayAudio.onclick = () => speakText(q.en, "en-US");

    typingArea.classList.remove("hidden");
    renderLetterSlots(state.targetText);
    speakText(q.en, "en-US");
  } else if (state.currentMode === 4) {
    // Mode 4: Translation + 4 Audio Options
    questionTextEl.textContent = q.zh;
    questionTextEl.classList.remove("hidden");
    questionTextEl.classList.add("clickable");
    questionTextEl.onclick = () => speakText(q.zh, "zh-CN");

    btnInlineReplay.classList.remove("hidden");
    btnInlineReplay.onclick = () => speakText(q.zh, "zh-CN");

    choicesArea.classList.remove("hidden");
    setupMode4Choices(q);
    speakText(q.zh, "zh-CN");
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
        // Non-letter punctuation (e.g. hyphen or apostrophe) shown as passive separator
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
    letterSlotsEl.offsetHeight; // Force layout flush before re-enabling transition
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
    state.isGameOver
  ) {
    return;
  }

  if (key === "Backspace") {
    if (state.typedChars.length > 0) {
      playKeystrokeSound(false);
      state.typedChars.pop();
      const slot = state.slotElements[state.typedChars.length];
      slot.textContent = "";
      slot.classList.remove("filled", "wrong", "correct");
      updateActiveSlot(false);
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
    slot.classList.remove("wrong");
    slot.classList.add("filled");
    updateActiveSlot(false);

    if (state.typedChars.length === state.slotElements.length) {
      state.slotElements.forEach((s) => s.classList.add("correct"));
      handleQuestionComplete();
    } else {
      window.SurvivorEngine.onLetterTyped();
    }
  } else {
    playKeystrokeSound(true);
    state.streak = 0;
    recordMissedWord(state.currentQuestion);
    updateDividerUI();
    window.SurvivorEngine.onWrongInput();

    slot.textContent = typedChar;
    slot.classList.add("wrong");
    setTimeout(() => {
      if (state.typedChars.length === currentIdx) {
        slot.textContent = "";
        slot.classList.remove("wrong");
      }
    }, 260);
  }
}

// =========================================================================
// Mode 4: Audio Selection (Preserved 4-Card Flow)
// =========================================================================
function setupMode4Choices(correctQuestion) {
  const pickedDistractors = pickRandomItems(state.activePool, 3, correctQuestion.en);
  state.mode4Options = shuffleArray([correctQuestion, ...pickedDistractors]);

  choiceCards.forEach((card, index) => {
    card.classList.remove("correct", "wrong");
    const option = state.mode4Options[index];
    const playBtn = card.querySelector(".play-choice-btn");
    const selectBtn = card.querySelector(".select-choice-btn");

    playBtn.onclick = (e) => {
      e.stopPropagation();
      if (state.isPaused || state.isGameOver) return;
      playKeystrokeSound(false);
      speakText(option.en, "en-US");
    };

    selectBtn.onclick = () => {
      if (state.isTransitioning || state.isPaused || state.isGameOver) return;
      if (option.en === correctQuestion.en) {
        card.classList.add("correct");
        handleQuestionComplete();
      } else {
        playKeystrokeSound(true);
        state.streak = 0;
        recordMissedWord(correctQuestion);
        updateDividerUI();
        window.SurvivorEngine.onWrongInput();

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
  if (state.currentMode !== 4 && !state.isPaused && !state.isGameOver) {
    mobileInput.focus({ preventScroll: true });
  }
});

// Handle mobile/iPad IME & soft-keyboard character input without duplicating physical keydowns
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

// Re-center roller track cleanly when screen rotates or mobile virtual keyboard opens
window.addEventListener("resize", () => centerActiveSlot(true));
if (window.visualViewport) {
  window.visualViewport.addEventListener("resize", () => {
    window.SurvivorEngine.resize();
    centerActiveSlot(true);
  });
}

// =========================================================================
// Event Listeners
// =========================================================================
btnStart.addEventListener("click", () => {
  playKeystrokeSound(false);
  navigateTo("page-modes");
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

volumeSlider.addEventListener("input", (e) => {
  state.volume = parseFloat(e.target.value);
  volumeValueEl.textContent = `${Math.round(state.volume * 100)}%`;
  playKeystrokeSound(false);
});

modeButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    playKeystrokeSound(false);
    const mode = parseInt(btn.dataset.mode, 10);
    startGameMode(mode);
  });
});

// Unified Keyboard Handler (Physical keyboard on PC/iPad + non-duplicate bridge with mobileInput)
window.addEventListener("keydown", (e) => {
  const currentPage = state.history[state.history.length - 1];
  if (currentPage !== "page-game" || state.isGameOver) return;

  if (e.key === "Escape") {
    e.preventDefault();
    setPaused(!state.isPaused);
    return;
  }

  if (state.isPaused) return;

  if (e.key === "Tab") {
    e.preventDefault();
    replayCurrentQuestionAudio();
    return;
  }

  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;

  // Mode 4 convenience: pressing 1-4 previews the matching option audio
  if (state.currentMode === 4 && /^[1-4]$/.test(e.key)) {
    const idx = parseInt(e.key, 10) - 1;
    const option = state.mode4Options[idx];
    if (option) {
      playKeystrokeSound(false);
      speakText(option.en, "en-US");
    }
    return;
  }

  // If mobileInput has focus, preventDefault on physical letters/Backspace so input event won't double-fire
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

// Auto-pause real-time zombie horde when user leaves tab so they never lose HP unfairly
document.addEventListener("visibilitychange", () => {
  const currentPage = state.history[state.history.length - 1];
  if (document.hidden && currentPage === "page-game" && !state.isGameOver && !state.isPaused) {
    setPaused(true);
  }
});

// Initialize UI
updateDeviceHint();
buildHeroPickers();
updateNavigationUI();
