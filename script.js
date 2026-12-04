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
  totalAnsweredInRun: 0, // Drives smooth word-length ramp-up (<=4 -> <=5 -> 5-6 -> 6-8 -> full)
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
  hadMistakeOnCurrent: false,
  missedWords: [],
  isPaused: false,
  isGameOver: false,
  // Tutorial State
  tutorialActive: false,
  tutorialStep: 0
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

  // Combine loaded chunk with curated short starter words for early tiers so words are super approachable
  const sourcePool =
    tier.max <= 5
      ? [...STARTER_SHORT_WORDS, ...state.activePool]
      : state.activePool;

  // Filter candidates matching target letter length and not yet used in this run
  let candidates = sourcePool.filter((item) => {
    const len = getLetterLength(item.en);
    return len >= tier.min && len <= tier.max && !state.usedWordsInRun.has(item.en.toLowerCase());
  });

  // Fallback 1: allow slightly wider length if exhausted
  if (candidates.length === 0) {
    candidates = sourcePool.filter((item) => {
      const len = getLetterLength(item.en);
      return len <= Math.max(tier.max + 2, 6) && !state.usedWordsInRun.has(item.en.toLowerCase());
    });
  }

  // Fallback 2: reset used history if pool exhausted
  if (candidates.length === 0) {
    state.usedWordsInRun.clear();
    candidates = sourcePool;
  }

  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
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

// Punchy arcade blaster shot + completion chime
function playGunshotAndSuccessSound(isCrit = false) {
  if (state.volume <= 0) return;
  ensureAudioContext();

  const now = audioCtx.currentTime;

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

const pageGameEl = document.getElementById("page-game");
const btnBack = document.getElementById("btn-back");
const btnPause = document.getElementById("btn-pause");
const iconPause = document.getElementById("icon-pause");
const iconPlay = document.getElementById("icon-play");
const btnSettings = document.getElementById("btn-settings");
const btnStart = document.getElementById("btn-start");
const btnHome = document.getElementById("btn-home");
const btnResumeFromSettings = document.getElementById("btn-resume-from-settings");
const btnReplayTutorial = document.getElementById("btn-replay-tutorial");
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

function endTutorial(completed = true) {
  state.tutorialActive = false;
  tutorialOverlay.classList.add("hidden");
  tutorialOverlay.classList.remove("interactive-step");
  choiceCards.forEach((c) => c.classList.remove("tutorial-target"));
  markTutorialCompleted();

  window.SurvivorEngine.exitTutorialMode();
  btnPause.classList.remove("hidden");

  if (!completed) {
    // If skipped before killing the tutorial word, immediately load a fresh real question
    loadQuestion();
  }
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

  Object.entries(pages).forEach(([id, el]) => {
    el.classList.toggle("active", id === currentPage);
  });

  btnBack.classList.toggle("hidden", currentPage === "page-home");
  btnSettings.classList.toggle("hidden", currentPage === "page-settings");
  btnPause.classList.toggle("hidden", currentPage !== "page-game" || state.isGameOver || state.tutorialActive);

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
    requestAnimationFrame(() => {
      centerActiveSlot(true);
      if (state.tutorialActive) renderTutorialStep();
    });
  } else {
    if (window.SurvivorEngine.running) {
      window.SurvivorEngine.pause();
    }
  }

  if (currentPage !== "page-game") {
    overlayPause.classList.add("hidden");
    overlayGameover.classList.add("hidden");
    if (skipRevealToast) skipRevealToast.classList.add("hidden");
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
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
  if (state.isGameOver || state.tutorialActive) return;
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
  dividerModeLabel.textContent = MODE_LABELS[state.currentMode] || "我的练习";
  dividerLevelBadge.textContent = `Lv.${state.currentChunkId} · ${tier.label}`;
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
  const shouldRunTutorial = Boolean(options.forceTutorial) || !hasCompletedTutorial();

  state.currentMode = mode;
  state.score = 0;
  state.streak = 0;
  state.maxStreak = 0;
  state.totalAnsweredInRun = 0;
  state.questionsAnsweredInChunk = 0;
  state.usedWordsInRun = new Set();
  state.missedWords = [];
  state.isPaused = false;
  state.isGameOver = false;
  state.isTransitioning = false;
  state.tutorialActive = shouldRunTutorial;

  overlayPause.classList.add("hidden");
  overlayGameover.classList.add("hidden");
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
  window.SurvivorEngine.setHero(state.selectedHero);
  window.SurvivorEngine.start({ tutorialMode: shouldRunTutorial });

  if (shouldRunTutorial) {
    loadQuestion(TUTORIAL_WORD);
    startTutorial();
  } else {
    tutorialOverlay.classList.add("hidden");
    loadQuestion();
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
  playGunshotAndSuccessSound(isCrit);
  window.SurvivorEngine.onAnswerCorrect(state.streak);

  if (state.tutorialActive && state.tutorialStep === TUTORIAL_PRACTICE_STEP) {
    // Celebrate killing the very first tutorial zombie, then launch real wave!
    tutorialActionRow.innerHTML =
      '<span class="tutorial-live-badge">🎉 击杀成功！正式尸潮即将开始...</span>';
    setTimeout(() => {
      endTutorial(true);
      advanceToNextQuestion();
    }, 900);
    return;
  }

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

function loadQuestion(overrideQuestion = null) {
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

  const shouldSpeakNow = !(state.tutorialActive && state.tutorialStep < TUTORIAL_PRACTICE_STEP);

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
      window.SurvivorEngine.onLetterTyped();
      updateTutorialTypingGuidance();
    }
  } else {
    playKeystrokeSound(true);
    state.streak = 0;
    recordMissedWord(state.currentQuestion);
    updateDividerUI();

    if (!state.tutorialActive) {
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
    tier.max <= 5
      ? [...STARTER_SHORT_WORDS, ...state.activePool]
      : state.activePool;
  const pickedDistractors = pickRandomItems(pool, 3, correctQuestion.en, Math.max(tier.max, 5));
  state.mode4Options = shuffleArray([correctQuestion, ...pickedDistractors]);

  choiceCards.forEach((card, index) => {
    card.classList.remove("correct", "wrong", "tutorial-target");
    const option = state.mode4Options[index];
    const playBtn = card.querySelector(".play-choice-btn");
    const selectBtn = card.querySelector(".select-choice-btn");

    if (state.tutorialActive && state.tutorialStep === TUTORIAL_PRACTICE_STEP && option.en === correctQuestion.en) {
      card.classList.add("tutorial-target");
    }

    playBtn.onclick = (e) => {
      e.stopPropagation();
      if (state.isPaused || state.isGameOver || (state.tutorialActive && state.tutorialStep < TUTORIAL_PRACTICE_STEP)) return;
      playKeystrokeSound(false);
      speakText(option.en, "en-US");
    };

    selectBtn.onclick = () => {
      if (state.isTransitioning || state.isPaused || state.isGameOver || (state.tutorialActive && state.tutorialStep < TUTORIAL_PRACTICE_STEP)) {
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
        if (!state.tutorialActive) {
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

btnReplayTutorial.addEventListener("click", () => {
  playKeystrokeSound(false);
  try {
    localStorage.removeItem(TUTORIAL_STORAGE_KEY);
  } catch (_) {}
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
  if (document.hidden && currentPage === "page-game" && !state.isGameOver && !state.isPaused && !state.tutorialActive) {
    setPaused(true);
  }
});

// Initialize UI
updateDeviceHint();
buildHeroPickers();
updateNavigationUI();
