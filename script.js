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
const TUTORIAL_STORAGE_KEY = "word_survivor_tutorial_v4_modes";
const TUTORIAL_STEP_FLOW = {
  1: ["hp", "zombie", "audio", "rush", "skip", "practice"],
  2: ["hp", "zombie", "mode2_intro", "rush", "skip", "practice"],
  3: ["hp", "zombie", "audio", "rush", "skip", "practice"],
  4: ["hp", "zombie", "audio", "rush", "skip", "practice"]
};
// Dedicated zero-zombie onboarding tutorial flows for Minimalist (Original) Mode
const ORIGINAL_TUTORIAL_STEP_FLOW = {
  1: ["orig_timer", "audio", "skip", "practice"],
  2: ["orig_timer", "mode2_intro", "skip", "practice"],
  3: ["orig_timer", "audio", "skip", "practice"],
  4: ["orig_timer", "audio", "skip", "practice"]
};
const ORIGINAL_COUNTDOWN_MS = 5 * 60 * 1000; // 5-minute countdown for Original Mode
const CHARACTER_STORAGE_KEY = "word_survivor_character_v1";
const DIFFICULTY_STORAGE_KEY = "word_survivor_difficulty_v1";

// Custom Zombie Head SVG Badges for Difficulty Levels:
// Easy = Normal Zombie | Normal = Buckethead (铁桶僵尸) | Hard = Boss Zombie (巨首尸王/Boss)
const ZOMBIE_HEAD_SVGS = {
  easy: `<svg class="zombie-head-icon" viewBox="0 0 36 36" width="22" height="22" aria-hidden="true">
    <rect x="5" y="7" width="26" height="23" rx="8" fill="#84cc16" stroke="#18181b" stroke-width="2.8" />
    <circle cx="13" cy="17.5" r="3.4" fill="#fef08a" stroke="#18181b" stroke-width="2" />
    <circle cx="23" cy="17.5" r="3.4" fill="#fef08a" stroke="#18181b" stroke-width="2" />
    <circle cx="12.2" cy="17.5" r="1.4" fill="#18181b" />
    <circle cx="22.2" cy="17.5" r="1.4" fill="#18181b" />
    <path d="M13 24.5h10" stroke="#18181b" stroke-width="2.4" stroke-linecap="round" />
  </svg>`,
  normal: `<svg class="zombie-head-icon" viewBox="0 0 36 36" width="22" height="22" aria-hidden="true">
    <rect x="6" y="13" width="24" height="18" rx="7" fill="#84cc16" stroke="#18181b" stroke-width="2.6" />
    <circle cx="13.5" cy="21" r="2.9" fill="#fef08a" stroke="#18181b" stroke-width="1.8" />
    <circle cx="22.5" cy="21" r="2.9" fill="#fef08a" stroke="#18181b" stroke-width="1.8" />
    <circle cx="13" cy="21" r="1.2" fill="#18181b" />
    <circle cx="22" cy="21" r="1.2" fill="#18181b" />
    <path d="M14 26.8h8" stroke="#18181b" stroke-width="2.2" stroke-linecap="round" />
    <path d="M7.5 16.5L10.5 4.5h15l3 12z" fill="#cbd5e1" stroke="#18181b" stroke-width="2.6" stroke-linejoin="round" />
    <path d="M10.5 4.5h5l-1.5 12h-6.5z" fill="#f1f5f9" opacity="0.65" />
    <path d="M21 4.5h4.5l3 12h-5z" fill="#94a3b8" opacity="0.7" />
    <path d="M7.5 16.5L10.5 4.5h15l3 12z" fill="none" stroke="#18181b" stroke-width="2.6" stroke-linejoin="round" />
    <rect x="5" y="14.5" width="26" height="4" rx="2" fill="#94a3b8" stroke="#18181b" stroke-width="2.2" />
    <path d="M9 12.5Q18 19.5 27 12.5" fill="none" stroke="#475569" stroke-width="1.8" stroke-linecap="round" />
  </svg>`,
  hard: `<svg class="zombie-head-icon" viewBox="0 0 36 36" width="22" height="22" aria-hidden="true">
    <path d="M7 11L4 3.5l7.5 4.5L18 2.5l6.5 5.5L32 3.5L29 11z" fill="#dc2626" stroke="#18181b" stroke-width="2.2" stroke-linejoin="round" />
    <rect x="5" y="9" width="26" height="23" rx="8" fill="#65a30d" stroke="#18181b" stroke-width="2.8" />
    <path d="M10 15.5l6 2.2M26 15.5l-6 2.2" stroke="#18181b" stroke-width="2.4" stroke-linecap="round" />
    <circle cx="13" cy="19.5" r="3.2" fill="#ef4444" stroke="#18181b" stroke-width="1.8" />
    <circle cx="23" cy="19.5" r="3.2" fill="#ef4444" stroke="#18181b" stroke-width="1.8" />
    <circle cx="12.6" cy="19.2" r="1.1" fill="#fef08a" />
    <circle cx="22.6" cy="19.2" r="1.1" fill="#fef08a" />
    <path d="M11 26.5h14l-1.5 3h-11z" fill="#450a0a" stroke="#18181b" stroke-width="1.8" stroke-linejoin="round" />
    <path d="M13.5 26.5v2.2M18 26.5v2.4M22.5 26.5v2.2" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" />
  </svg>`
};

const DIFFICULTY_ORDER = ["easy", "normal", "hard"];

const DIFFICULTY_PRESETS = {
  easy: {
    id: "easy",
    label: "简单",
    fullLabel: "简单模式",
    maxHp: 5,
    freezeDuration: 6.0,
    supplyDropChance: 0.22,
    allowHealDrop: true,
    healWeight: 2,
    crossSecondsBase: 31.0,
    crossSecondsMin: 17.0,
    crossSecondsStep: 0.55,
    spawnIntervalBase: 3.15,
    spawnIntervalMin: 1.75,
    maxOnScreenBonus: -1,
    rushDuration: 0.65,
    rushSpeedMult: 1.9,
    freezeWrongPenaltySec: 0,
    eliteStartStage: 5,
    eliteScale: 0.5,
    eliteHp: 1,
    bossHpScale: 0.7,
    consecutiveWrongPenaltyCount: 0,
    skipLimit: 8,
    skipCooldownMs: 1800,
    skipTriggersRush: false,
    skipExtraSpawn: 0,
    scoreMultiplier: 1.0,
    firstLetterHint: true,
    stayInCoreVocab: true
  },
  normal: {
    id: "normal",
    label: "普通",
    fullLabel: "普通模式",
    maxHp: 3,
    freezeDuration: 5.0,
    supplyDropChance: 0.14,
    allowHealDrop: true,
    healWeight: 1,
    crossSecondsBase: 25.5,
    crossSecondsMin: 12.5,
    crossSecondsStep: 0.72,
    spawnIntervalBase: 2.75,
    spawnIntervalMin: 1.35,
    maxOnScreenBonus: 0,
    rushDuration: 0.95,
    rushSpeedMult: 3.2,
    freezeWrongPenaltySec: 0.8,
    eliteStartStage: 3,
    eliteScale: 1.0,
    eliteHp: 2,
    bossHpScale: 1.0,
    consecutiveWrongPenaltyCount: 0,
    skipLimit: 5,
    skipCooldownMs: 2200,
    skipTriggersRush: true,
    skipExtraSpawn: 0,
    scoreMultiplier: 1.5,
    firstLetterHint: false,
    stayInCoreVocab: false
  },
  hard: {
    id: "hard",
    label: "困难",
    fullLabel: "困难模式",
    maxHp: 3,
    freezeDuration: 4.0,
    supplyDropChance: 0.10,
    allowHealDrop: false,
    healWeight: 0,
    crossSecondsBase: 19.0,
    crossSecondsMin: 10.0,
    crossSecondsStep: 0.82,
    spawnIntervalBase: 2.25,
    spawnIntervalMin: 1.15,
    maxOnScreenBonus: 1,
    rushDuration: 1.15,
    rushSpeedMult: 3.8,
    freezeWrongPenaltySec: 1.2,
    eliteStartStage: 2,
    eliteScale: 1.35,
    eliteHp: 2,
    bossHpScale: 1.3,
    consecutiveWrongPenaltyCount: 3,
    skipLimit: 2,
    skipCooldownMs: 2500,
    skipTriggersRush: true,
    skipExtraSpawn: 1,
    scoreMultiplier: 2.5,
    firstLetterHint: false,
    stayInCoreVocab: false
  }
};

function getZombieHeadSvg(diffId) {
  return ZOMBIE_HEAD_SVGS[diffId] || ZOMBIE_HEAD_SVGS.normal;
}

function getActiveDifficultyConfig() {
  return DIFFICULTY_PRESETS[state.difficulty] || DIFFICULTY_PRESETS.normal;
}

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

const MODE_SHORT_NAMES = {
  1: "译文+朗读",
  2: "纯译文拼写",
  3: "纯盲听拼写",
  4: "听音选词"
};

const MAX_HISTORY_RECORDS = 50;

// App State
const state = {
  history: ["page-home"],
  visualMode: "game", // "original" (minimalist) | "game" (Survivor.io zombie game)
  difficulty: "normal", // "easy" | "normal" | "hard"
  practiceTarget: "normal", // "normal" | "rewrite"
  currentMode: 1,
  volume: 0.8,
  bgmEnabled: true,
  studentProfile: {
    studentId: null,
    name: "",
    heroId: "tumbler_eduhero",
    characterParts: null,
    avatarUrl: null
  },
  currentChunkId: 1, // 1 (easiest/most frequent) -> 20 (hardest)
  questionsAnsweredInChunk: 0,
  totalAnsweredInRun: 0, // Drives smooth word-length ramp-up
  vocabSource: "malaysia", // "malaysia" (Priority 1) -> "extended" (Priority 2: remaining 100k words)
  usedWordsInRun: new Set(),
  loadedChunks: {}, // chunkId -> Array of {en, zh}
  loadingChunks: {}, // chunkId -> Promise
  activePool: [...STARTER_SHORT_WORDS],
  currentQuestion: null,
  queuedNextQuestions: [], // 3-word lookahead buffer [{ question, stage }] for 0ms fast-typist audio
  targetText: "",
  typedChars: [],
  slotElements: [],
  isTransitioning: false,
  pendingNextQuestionAfterStageIntro: false,
  mode4Options: [],
  mode4SelectedIndex: -1,
  // History & Rewrite Practice State
  historyTab: "rewrite", // "rewrite" | "records"
  historyRecords: [],
  rewriteQueue: [],
  rewriteCustomWords: null,
  rewriteSessionWords: [],
  rewriteSessionIndex: 0,
  // Run Stats
  currentStage: 1,
  score: 0,
  streak: 0,
  maxStreak: 0,
  bestKillsByDifficulty: { easy: 0, normal: 0, hard: 0 },
  bestKills: 0,
  runStartBestKills: 0,
  elapsedMs: 0,
  hadMistakeOnCurrent: false,
  wrongCountOnCurrent: 0,
  missedWords: [],
  skipsUsed: 0,
  lastSkipAt: 0,
  isPaused: false,
  isQuitConfirmOpen: false,
  isCountingDown: false,
  isStageBannerOpen: false,
  isTapFrenzy: false,
  isGameOver: false,
  runSavedToHistory: false,
  // Tutorial State
  tutorialActive: false,
  tutorialStep: 0,
  tutorialAudioTested: false,
  tutorialRushTriggered: false
};

const sessionCompleteListeners = [];
let countdownTimers = [];
let nextQuestionTimerId = null;
let playTimerInterval = null;
let lastTimerTick = 0;

// Restore saved BGM toggle & Difficulty preference
try {
  const savedBgm = localStorage.getItem("word_survivor_bgm");
  if (savedBgm === "0") state.bgmEnabled = false;
  const savedDiff = localStorage.getItem(DIFFICULTY_STORAGE_KEY);
  if (savedDiff && DIFFICULTY_PRESETS[savedDiff]) {
    state.difficulty = savedDiff;
  }
} catch (_) {}

function getBestKillsStorageKey(diffId = state.difficulty) {
  const sid = state.studentProfile.studentId ? String(state.studentProfile.studentId) : "guest";
  const safeDiff = DIFFICULTY_PRESETS[diffId] ? diffId : "normal";
  return `word_survivor_best_kills_${sid}_${safeDiff}`;
}

function getLegacyBestKillsStorageKey() {
  const sid = state.studentProfile.studentId ? String(state.studentProfile.studentId) : "guest";
  return `word_survivor_best_kills_${sid}`;
}

function getHistoryStorageKey() {
  const sid = state.studentProfile.studentId ? String(state.studentProfile.studentId) : "guest";
  return `word_survivor_history_${sid}`;
}

function getRewriteStorageKey() {
  const sid = state.studentProfile.studentId ? String(state.studentProfile.studentId) : "guest";
  return `word_survivor_rewrite_${sid}`;
}

function loadHistoryAndRewrite() {
  try {
    const rawHistory = localStorage.getItem(getHistoryStorageKey());
    const parsedHistory = rawHistory ? JSON.parse(rawHistory) : [];
    state.historyRecords = Array.isArray(parsedHistory) ? parsedHistory : [];
  } catch (_) {
    state.historyRecords = [];
  }

  try {
    const rawRewrite = localStorage.getItem(getRewriteStorageKey());
    const parsedRewrite = rawRewrite ? JSON.parse(rawRewrite) : [];
    state.rewriteQueue = Array.isArray(parsedRewrite)
      ? parsedRewrite.filter((w) => w && typeof w.en === "string" && w.en.trim())
      : [];
  } catch (_) {
    state.rewriteQueue = [];
  }

  syncHomeRewriteUI();
}

function saveHistoryRecords() {
  try {
    localStorage.setItem(getHistoryStorageKey(), JSON.stringify(state.historyRecords));
  } catch (_) {}
}

function saveRewriteQueue() {
  try {
    localStorage.setItem(getRewriteStorageKey(), JSON.stringify(state.rewriteQueue));
  } catch (_) {}
  syncHomeRewriteUI();
}

function addWordsToRewriteQueue(words) {
  if (!Array.isArray(words) || words.length === 0) return;
  const now = Date.now();
  words.forEach((w) => {
    if (!w || !w.en) return;
    const key = w.en.trim().toLowerCase();
    if (!key) return;
    const existing = state.rewriteQueue.find((item) => item.en.toLowerCase() === key);
    if (existing) {
      existing.wrongCount = (existing.wrongCount || 1) + 1;
      existing.lastMissedAt = now;
      if (w.reason === "skipped") existing.reason = "skipped";
      if (w.zh) existing.zh = w.zh;
    } else {
      state.rewriteQueue.unshift({
        en: w.en.trim(),
        zh: w.zh || "",
        reason: w.reason === "skipped" ? "skipped" : "mistake",
        wrongCount: 1,
        lastMissedAt: now
      });
    }
  });
  saveRewriteQueue();
}

function removeWordFromRewriteQueue(en) {
  if (!en) return;
  const key = en.trim().toLowerCase();
  const next = state.rewriteQueue.filter((item) => item.en.toLowerCase() !== key);
  if (next.length !== state.rewriteQueue.length) {
    state.rewriteQueue = next;
    saveRewriteQueue();
  }
}

function savePracticeRecord(record) {
  state.historyRecords.unshift({
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: Date.now(),
    ...record
  });
  if (state.historyRecords.length > MAX_HISTORY_RECORDS) {
    state.historyRecords = state.historyRecords.slice(0, MAX_HISTORY_RECORDS);
  }
  saveHistoryRecords();
}

function formatRecordTimestamp(ts) {
  try {
    const d = new Date(ts);
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    const hour = String(d.getHours()).padStart(2, "0");
    const min = String(d.getMinutes()).padStart(2, "0");
    return `${month}-${day} ${hour}:${min}`;
  } catch (_) {
    return "";
  }
}

function syncHomeRewriteUI() {
  const count = state.rewriteQueue.length;
  const btnRewrite = document.getElementById("btn-home-rewrite");
  const countEl = document.getElementById("home-rewrite-count");
  if (countEl) {
    countEl.textContent = String(count);
  }
  if (btnRewrite) {
    btnRewrite.classList.toggle("has-pending", count > 0);
    btnRewrite.title =
      count > 0
        ? `有 ${count} 个待重写练习，点击进入历史记录立即重写`
        : "暂无待重写练习，点击查看历史记录";
  }
  syncRewriteBanners();
}

function getActiveRewriteBatchCount() {
  if (state.rewriteCustomWords && state.rewriteCustomWords.length > 0) {
    return state.rewriteCustomWords.length;
  }
  return state.rewriteQueue.length;
}

function syncRewriteBanners() {
  const isRewrite = state.practiceTarget === "rewrite";
  const count = getActiveRewriteBatchCount();

  const visualBanner = document.getElementById("visual-rewrite-banner");
  const visualCount = document.getElementById("visual-rewrite-count");
  if (visualBanner) {
    visualBanner.classList.toggle("hidden", !isRewrite || count <= 0);
  }
  if (visualCount) {
    visualCount.textContent = String(count);
  }

  const modesPill = document.getElementById("modes-rewrite-pill");
  if (modesPill) {
    modesPill.classList.toggle("hidden", !isRewrite || count <= 0);
    modesPill.textContent = `✍️ 重写专项 · ${count} 词`;
  }
}

function loadBestKills(backendBest = 0) {
  let legacyStored = 0;
  try {
    legacyStored = parseInt(localStorage.getItem(getLegacyBestKillsStorageKey()) || "0", 10) || 0;
  } catch (_) {}

  DIFFICULTY_ORDER.forEach((diffId) => {
    let stored = 0;
    try {
      stored = parseInt(localStorage.getItem(getBestKillsStorageKey(diffId)) || "0", 10) || 0;
    } catch (_) {}
    let incoming = 0;
    if (backendBest && typeof backendBest === "object") {
      incoming = Math.max(0, parseInt(backendBest[diffId], 10) || 0);
    } else if (diffId === "normal") {
      incoming = Math.max(0, parseInt(backendBest, 10) || 0);
    }
    const migrated = diffId === "normal" ? Math.max(stored, legacyStored, incoming) : Math.max(stored, incoming);
    state.bestKillsByDifficulty[diffId] = migrated;
  });

  state.bestKills = state.bestKillsByDifficulty[state.difficulty] || 0;
  syncBestKillsUI();
}

function updateBestKillsIfHigher(kills, diffId = state.difficulty) {
  const safeDiff = DIFFICULTY_PRESETS[diffId] ? diffId : "normal";
  const k = Math.max(0, parseInt(kills, 10) || 0);
  if (k > (state.bestKillsByDifficulty[safeDiff] || 0)) {
    state.bestKillsByDifficulty[safeDiff] = k;
    try {
      localStorage.setItem(getBestKillsStorageKey(safeDiff), String(k));
    } catch (_) {}
    if (safeDiff === state.difficulty) {
      state.bestKills = k;
    }
    syncBestKillsUI();
  }
}

function hydrateStaticZombieIcons() {
  document.querySelectorAll("[data-zombie-icon]").forEach((el) => {
    const diffId = el.getAttribute("data-zombie-icon");
    el.innerHTML = getZombieHeadSvg(diffId);
  });
}

function setDifficulty(diffId) {
  if (!DIFFICULTY_PRESETS[diffId]) return;
  state.difficulty = diffId;
  state.bestKills = state.bestKillsByDifficulty[diffId] || 0;
  try {
    localStorage.setItem(DIFFICULTY_STORAGE_KEY, diffId);
  } catch (_) {}
  syncDifficultyUI();
  syncBestKillsUI();
}

function setBestKillsAccordionOpen(open) {
  const acc = document.getElementById("best-kills-accordion");
  const toggleBtn = document.getElementById("btn-best-kills-toggle");
  const panel = document.getElementById("best-kills-panel");
  if (!acc) return;
  const isOpen = Boolean(open);
  acc.classList.toggle("is-open", isOpen);
  if (toggleBtn) toggleBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
  if (panel) panel.setAttribute("aria-hidden", isOpen ? "false" : "true");
}

function syncDifficultyUI() {
  const cfg = getActiveDifficultyConfig();
  const btns = document.querySelectorAll("#difficulty-selector .difficulty-btn");
  btns.forEach((btn) => {
    const isSelected = btn.dataset.difficulty === cfg.id;
    btn.classList.toggle("active", isSelected);
    btn.setAttribute("aria-checked", isSelected ? "true" : "false");
  });

  const hudDiffIcon = document.getElementById("hud-diff-icon");
  if (hudDiffIcon) {
    hudDiffIcon.innerHTML = getZombieHeadSvg(cfg.id);
  }

  document.querySelectorAll(".best-kills-row").forEach((row) => {
    row.classList.toggle("is-active", row.dataset.difficulty === cfg.id);
  });
}

function syncBestKillsUI() {
  const cfg = getActiveDifficultyConfig();
  state.bestKills = state.bestKillsByDifficulty[cfg.id] || 0;

  const homeBestEl = document.getElementById("home-best-kills-val");
  if (homeBestEl) {
    homeBestEl.textContent = String(state.bestKills);
  }
  const activeIconEl = document.getElementById("best-kills-active-icon");
  if (activeIconEl) {
    activeIconEl.innerHTML = getZombieHeadSvg(cfg.id);
  }
  const activeLabelEl = document.getElementById("best-kills-active-label");
  if (activeLabelEl) {
    activeLabelEl.textContent = cfg.label;
  }

  DIFFICULTY_ORDER.forEach((diffId) => {
    const el = document.getElementById(`best-kills-val-${diffId}`);
    if (el) {
      el.textContent = String(state.bestKillsByDifficulty[diffId] || 0);
    }
  });

  document.querySelectorAll(".best-kills-row").forEach((row) => {
    row.classList.toggle("is-active", row.dataset.difficulty === cfg.id);
  });
}

function formatDuration(totalSeconds) {
  const sec = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function loadSavedCharacterSelection() {
  try {
    const raw = localStorage.getItem(CHARACTER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch (_) {
    return null;
  }
}

function saveCharacterSelection() {
  try {
    localStorage.setItem(
      CHARACTER_STORAGE_KEY,
      JSON.stringify({
        heroId: state.studentProfile.heroId,
        characterParts: state.studentProfile.characterParts
      })
    );
  } catch (_) {}
}

function applyStudentProfile(profile = {}) {
  if (!profile || typeof profile !== "object") return;
  if (profile.studentId !== undefined) state.studentProfile.studentId = profile.studentId;
  if (profile.name !== undefined) state.studentProfile.name = String(profile.name || "");
  if (profile.heroId && window.SurvivorEngine?.HERO_CATALOG.some((h) => h.id === profile.heroId)) {
    state.studentProfile.heroId = profile.heroId;
    if (profile.characterParts === undefined && profile.characterLayers === undefined) {
      state.studentProfile.characterParts = null;
    }
  }
  if (profile.characterParts !== undefined) {
    state.studentProfile.characterParts = profile.characterParts ? { ...profile.characterParts } : null;
  }
  if (Array.isArray(profile.characterLayers) && profile.characterLayers.length > 0) {
    state.studentProfile.characterParts = {
      ...(state.studentProfile.characterParts || {}),
      layers: [...profile.characterLayers]
    };
  }
  if (profile.avatarUrl !== undefined) {
    state.studentProfile.avatarUrl = profile.avatarUrl || null;
  }

  window.SurvivorEngine.setHero(state.studentProfile.heroId);
  window.SurvivorEngine.setCharacterParts(state.studentProfile.characterParts);
  window.SurvivorEngine.setCustomAvatar(state.studentProfile.avatarUrl);
  loadBestKills(profile.bestKills || 0);
  loadHistoryAndRewrite();
  if (Array.isArray(profile.rewriteWords) && profile.rewriteWords.length > 0) {
    addWordsToRewriteQueue(profile.rewriteWords);
  }
  if (typeof renderCharacterSelector === "function") {
    renderCharacterSelector();
  }

  const badgeEl = document.getElementById("home-student-badge");
  if (badgeEl) {
    if (state.studentProfile.name) {
      badgeEl.textContent = `欢迎回来 · ${state.studentProfile.name}`;
    } else if (state.studentProfile.studentId) {
      badgeEl.textContent = `学员 #${state.studentProfile.studentId} · 专属角色已同步`;
    } else {
      badgeEl.textContent = "英语闯关游戏";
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

function getCompletedTutorialMap() {
  try {
    const raw = localStorage.getItem(TUTORIAL_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch (_) {
    return {};
  }
}

function hasCompletedTutorial(mode = state.currentMode, visualMode = state.visualMode) {
  const vm = visualMode === "original" ? "original" : "game";
  const key = `${vm}_${mode || 1}`;
  return Boolean(getCompletedTutorialMap()[key]);
}

function markTutorialCompleted(mode = state.currentMode, visualMode = state.visualMode) {
  try {
    const vm = visualMode === "original" ? "original" : "game";
    const map = getCompletedTutorialMap();
    map[`${vm}_${mode || 1}`] = true;
    localStorage.setItem(TUTORIAL_STORAGE_KEY, JSON.stringify(map));
  } catch (_) {}
}

function resetTutorialsForVisualMode(visualMode = state.visualMode) {
  try {
    const vm = visualMode === "original" ? "original" : "game";
    const map = getCompletedTutorialMap();
    Object.keys(map).forEach((k) => {
      if (k.startsWith(`${vm}_`)) delete map[k];
    });
    localStorage.setItem(TUTORIAL_STORAGE_KEY, JSON.stringify(map));
  } catch (_) {}
}

function resetAllTutorials() {
  try {
    localStorage.removeItem(TUTORIAL_STORAGE_KEY);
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
    return {
      ...state.studentProfile,
      characterParts: state.studentProfile.characterParts ? { ...state.studentProfile.characterParts } : null
    };
  },
  registerHero(heroDef) {
    const ok = Boolean(window.SurvivorEngine && window.SurvivorEngine.registerHero(heroDef));
    if (ok) renderCharacterSelector();
    return ok;
  },
  registerCharacterPart(category, partDef) {
    const ok = Boolean(window.SurvivorEngine && window.SurvivorEngine.registerCharacterPart(category, partDef));
    if (ok) renderCharacterSelector();
    return ok;
  },
  setCharacterParts(parts) {
    state.studentProfile.characterParts = parts ? { ...parts } : null;
    window.SurvivorEngine.setCharacterParts(state.studentProfile.characterParts);
    saveCharacterSelection();
    renderCharacterSelector();
  },
  getHeroCatalog() {
    return window.SurvivorEngine ? window.SurvivorEngine.HERO_CATALOG.map((h) => ({ ...h })) : [];
  },
  getCharacterPartCatalog() {
    return window.SurvivorEngine ? { ...window.SurvivorEngine.CHARACTER_PART_CATALOG } : {};
  },
  setVisualMode(mode) {
    if (mode === "original" || mode === "game") {
      state.visualMode = mode;
      syncVisualModeUI();
    }
  },
  setDifficulty(diffId) {
    setDifficulty(diffId);
  },
  getDifficulty() {
    return state.difficulty;
  },
  previewStageBanner(stageNumber = 1, durationMs = 2400) {
    const s = Math.max(1, parseInt(stageNumber, 10) || 1);
    const isBoss = s % 10 === 0;
    const bossCfg = window.SurvivorEngine?.getBossConfigForStage
      ? window.SurvivorEngine.getBossConfigForStage(s, getActiveDifficultyConfig())
      : null;
    showStageBanner(s, {
      isBoss,
      bossName: bossCfg ? bossCfg.name : null,
      durationMs
    });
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
  },
  getHistory() {
    return state.historyRecords.map((r) => ({ ...r }));
  },
  getRewriteQueue() {
    return state.rewriteQueue.map((w) => ({ ...w }));
  },
  setRewriteQueue(words) {
    if (!Array.isArray(words)) return;
    state.rewriteQueue = words
      .filter((w) => w && typeof w.en === "string" && w.en.trim())
      .map((w) => ({
        en: w.en.trim(),
        zh: w.zh || "",
        reason: w.reason === "skipped" ? "skipped" : "mistake",
        wrongCount: w.wrongCount || 1,
        lastMissedAt: w.lastMissedAt || Date.now()
      }));
    saveRewriteQueue();
    if (state.history[state.history.length - 1] === "page-history") {
      renderHistoryPage();
    }
  },
  openHistory(tab = "rewrite") {
    openHistoryPage(tab);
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

function getStageWordLengthTier(stage) {
  const s = Math.max(1, Math.floor(stage || 1));
  if (state.difficulty === "easy") {
    if (s === 1) return { min: 3, max: 4, label: "简单 · 3-4字" };
    if (s <= 4) return { min: 3, max: 5, label: "简单 · 3-5字" };
    return { min: 3, max: 6, label: "简单 · 3-6字" };
  }
  if (state.difficulty === "hard") {
    if (s === 1) return { min: 5, max: 6, label: "困难 · 5-6字" };
    if (s <= 3) return { min: 5, max: 7, label: "困难 · 5-7字" };
    if (s <= 6) return { min: 6, max: 8, label: "困难 · 6-8字" };
    return { min: 6, max: 12, label: "困难 · 长词挑战" };
  }
  if (s === 1) {
    return { min: 3, max: 4, label: "3-4字热身" };
  }
  if (s <= 3) {
    return { min: 4, max: 5, label: "4-5字进阶" };
  }
  if (s <= 6) {
    return { min: 5, max: 6, label: "5-6字强化" };
  }
  return { min: 4, max: 7, label: "4-7字综合" };
}

function getWordLengthTier(answeredCount) {
  if (state.difficulty === "easy") {
    if (answeredCount < 6) return { min: 2, max: 4, label: "简单 · 短词" };
    if (answeredCount < 15) return { min: 3, max: 5, label: "简单 · 5字" };
    return { min: 3, max: 6, label: "简单 · 6字内" };
  }
  if (state.difficulty === "hard") {
    if (answeredCount < 8) return { min: 5, max: 6, label: "困难 · 5-6字" };
    if (answeredCount < 18) return { min: 6, max: 8, label: "困难 · 长词" };
    return { min: 6, max: 99, label: "困难 · 进阶词库" };
  }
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

function getActiveWordLengthTier() {
  if (state.visualMode === "game") {
    return getStageWordLengthTier(state.currentStage);
  }
  return getWordLengthTier(state.totalAnsweredInRun);
}

function getExtendedDictionaryPool() {
  const chunks = Object.values(state.loadedChunks);
  if (chunks.length > 0) {
    const merged = [];
    for (const arr of chunks) {
      if (Array.isArray(arr)) {
        for (const item of arr) merged.push(item);
      }
    }
    if (merged.length > 0) return merged;
  }
  return state.activePool;
}

function pickProgressiveQuestion() {
  if (state.practiceTarget === "rewrite" && state.rewriteSessionWords.length > 0) {
    const idx = Math.min(state.rewriteSessionIndex, state.rewriteSessionWords.length - 1);
    return state.rewriteSessionWords[idx];
  }

  const isGameStageMode = state.visualMode === "game";
  const tier = getActiveWordLengthTier();

  // Priority 1: Malaysia KSSR/KSSM/CEFR everyday vocabulary matching current stage length tier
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

  // Priority 1b: In Easy mode stay strictly inside friendly Malaysia core vocab; in Original Mode relax length slightly
  const diffCfg = getActiveDifficultyConfig();
  if (diffCfg.stayInCoreVocab) {
    myCandidates = MALAYSIA_CORE_POOL.filter(
      (item) => !state.usedWordsInRun.has(item.en.toLowerCase()) && getLetterLength(item.en) <= 6
    );
    if (myCandidates.length === 0) {
      state.usedWordsInRun.clear();
      myCandidates = MALAYSIA_CORE_POOL.filter((item) => getLetterLength(item.en) <= 6);
    }
    if (myCandidates.length > 0) {
      state.vocabSource = "malaysia";
      const chosen = myCandidates[Math.floor(Math.random() * myCandidates.length)];
      state.usedWordsInRun.add(chosen.en.toLowerCase());
      return chosen;
    }
  } else if (!isGameStageMode) {
    myCandidates = MALAYSIA_CORE_POOL.filter(
      (item) => !state.usedWordsInRun.has(item.en.toLowerCase()) && getLetterLength(item.en) <= Math.max(tier.max + 2, 7)
    );
    if (myCandidates.length > 0) {
      state.vocabSource = "malaysia";
      const chosen = myCandidates[Math.floor(Math.random() * myCandidates.length)];
      state.usedWordsInRun.add(chosen.en.toLowerCase());
      return chosen;
    }
  }

  // Priority 2: Extended dictionary matching current stage length tier (after Malaysia core tier is exhausted)
  state.vocabSource = "extended";
  const extPool = getExtendedDictionaryPool();
  let extCandidates = extPool.filter((item) => {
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
    extCandidates = extPool.filter((item) => {
      const key = item.en.toLowerCase();
      return !MALAYSIA_CORE_SET.has(key) && !state.usedWordsInRun.has(key);
    });
  }

  if (extCandidates.length === 0) {
    state.usedWordsInRun.clear();
    extCandidates = extPool.length > 0 ? extPool : MALAYSIA_CORE_POOL;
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

// Metallic helmet crack SFX for Football Elite first hit
function playArmorBreakSound() {
  if (state.volume <= 0) return;
  ensureAudioContext();

  const now = audioCtx.currentTime;
  const osc1 = audioCtx.createOscillator();
  const gain1 = audioCtx.createGain();
  osc1.type = "triangle";
  osc1.frequency.setValueAtTime(1180, now);
  osc1.frequency.exponentialRampToValueAtTime(420, now + 0.14);
  gain1.gain.setValueAtTime(state.volume * 0.48, now);
  gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
  osc1.connect(gain1);
  gain1.connect(audioCtx.destination);
  osc1.start(now);
  osc1.stop(now + 0.17);

  const osc2 = audioCtx.createOscillator();
  const gain2 = audioCtx.createGain();
  osc2.type = "square";
  osc2.frequency.setValueAtTime(760, now + 0.02);
  osc2.frequency.exponentialRampToValueAtTime(280, now + 0.12);
  gain2.gain.setValueAtTime(state.volume * 0.24, now + 0.02);
  gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
  osc2.connect(gain2);
  gain2.connect(audioCtx.destination);
  osc2.start(now + 0.02);
  osc2.stop(now + 0.14);
}

// Heavy thud + groan SFX when Boss takes damage
function playBossHitSound() {
  if (state.volume <= 0) return;
  ensureAudioContext();

  const now = audioCtx.currentTime;
  const thud = audioCtx.createOscillator();
  const thudGain = audioCtx.createGain();
  thud.type = "sawtooth";
  thud.frequency.setValueAtTime(170, now);
  thud.frequency.exponentialRampToValueAtTime(48, now + 0.16);
  thudGain.gain.setValueAtTime(state.volume * 0.52, now);
  thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
  thud.connect(thudGain);
  thudGain.connect(audioCtx.destination);
  thud.start(now);
  thud.stop(now + 0.19);
}

// Boss knockdown stun SFX
function playBossKnockdownSound() {
  if (state.volume <= 0) return;
  ensureAudioContext();

  const now = audioCtx.currentTime;
  const drop = audioCtx.createOscillator();
  const dropGain = audioCtx.createGain();
  drop.type = "sawtooth";
  drop.frequency.setValueAtTime(320, now);
  drop.frequency.exponentialRampToValueAtTime(52, now + 0.32);
  dropGain.gain.setValueAtTime(state.volume * 0.52, now);
  dropGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
  drop.connect(dropGain);
  dropGain.connect(audioCtx.destination);
  drop.start(now);
  drop.stop(now + 0.36);

  const chime = audioCtx.createOscillator();
  const chimeGain = audioCtx.createGain();
  chime.type = "triangle";
  chime.frequency.setValueAtTime(659.25, now + 0.08);
  chime.frequency.setValueAtTime(880, now + 0.16);
  chimeGain.gain.setValueAtTime(state.volume * 0.32, now + 0.08);
  chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
  chime.connect(chimeGain);
  chimeGain.connect(audioCtx.destination);
  chime.start(now + 0.08);
  chime.stop(now + 0.34);
}

// Rapid-fire snappy tap-shot SFX during 5s Tap Frenzy (lightweight to avoid clipping at high CPS)
function playTapFireSound(target = "boss") {
  if (state.volume <= 0) return;
  ensureAudioContext();

  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = target === "miss" ? "sine" : "triangle";
  const baseFreq = target === "boss" ? 560 + Math.random() * 140 : target === "zombie" ? 440 : 280;
  osc.frequency.setValueAtTime(baseFreq, now);
  osc.frequency.exponentialRampToValueAtTime(target === "miss" ? 120 : 110, now + 0.055);

  gain.gain.setValueAtTime(state.volume * (target === "miss" ? 0.14 : 0.28), now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.065);
}

// Triumphant victory fanfare when a Boss is defeated
function playBossDefeatSound() {
  if (state.volume <= 0) return;
  ensureAudioContext();

  const now = audioCtx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    const t = now + idx * 0.09;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(state.volume * 0.36, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.3);
  });
}

// Supply Reveal SFX: bright, sparkling arcade "Got Item!" fanfare when the sunburst showcase pops up
function playSupplyRevealSound(kind) {
  if (state.volume <= 0) return;
  ensureAudioContext();

  const now = audioCtx.currentTime;
  const vol = state.volume;

  // Cheerful ascending bell-arpeggio (major triad + octave sparkle)
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => {
    const start = now + i * 0.055;
    const isLast = i === notes.length - 1;
    const dur = isLast ? 0.34 : 0.16;

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(vol * (isLast ? 0.28 : 0.2), start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0008, start + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(start);
    osc.stop(start + dur + 0.02);

    // Delicate crystalline high overtone for classic "treasure / game item" gleam
    const shimmer = audioCtx.createOscillator();
    const sGain = audioCtx.createGain();
    shimmer.type = "sine";
    shimmer.frequency.setValueAtTime(freq * 2, start);
    sGain.gain.setValueAtTime(0.0001, start);
    sGain.gain.linearRampToValueAtTime(vol * (isLast ? 0.12 : 0.07), start + 0.008);
    sGain.gain.exponentialRampToValueAtTime(0.0008, start + dur * 0.85);
    shimmer.connect(sGain);
    sGain.connect(audioCtx.destination);
    shimmer.start(start);
    shimmer.stop(start + dur + 0.02);
  });
}

// Supply Pickup SFX: joyful, crisp "Power-Up Collect!" chime when the item reaches the hero
function playSupplyPickupSound(kind) {
  if (state.volume <= 0) return;
  ensureAudioContext();

  const now = audioCtx.currentTime;
  const vol = state.volume;

  // Positive ascending game-item power-up motifs (zero harsh downward buzz or hit sounds)
  const motifMap = {
    heal: [587.33, 739.99, 880.0, 1174.66], // D major warm heal chime
    shotgun: [659.25, 830.61, 987.77, 1318.51], // E major energetic power-up fanfare
    freeze: [783.99, 987.77, 1174.66, 1567.98], // G major crystalline bell chime
    missile: [698.46, 880.0, 1046.5, 1396.91] // F major heroic super-item chime
  };
  const notes = motifMap[kind] || motifMap.shotgun;

  notes.forEach((freq, i) => {
    const start = now + i * 0.048;
    const isLast = i === notes.length - 1;
    const dur = isLast ? 0.32 : 0.14;

    // Warm crisp triangle lead (classic arcade item-get timbre)
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = kind === "freeze" ? "sine" : "triangle";
    osc.frequency.setValueAtTime(freq, start);
    if (isLast) {
      // Gentle bright pitch sparkle on the final note
      osc.frequency.exponentialRampToValueAtTime(freq * 1.015, start + 0.06);
      osc.frequency.exponentialRampToValueAtTime(freq, start + 0.14);
    }
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(vol * (isLast ? 0.3 : 0.22), start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0008, start + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(start);
    osc.stop(start + dur + 0.02);

    // Bright octave bell harmonic for coin/item sparkle
    const bell = audioCtx.createOscillator();
    const bGain = audioCtx.createGain();
    bell.type = "sine";
    bell.frequency.setValueAtTime(freq * 2, start);
    bGain.gain.setValueAtTime(0.0001, start);
    bGain.gain.linearRampToValueAtTime(vol * (isLast ? 0.14 : 0.08), start + 0.006);
    bGain.gain.exponentialRampToValueAtTime(0.0008, start + dur * 0.9);
    bell.connect(bGain);
    bGain.connect(audioCtx.destination);
    bell.start(start);
    bell.stop(start + dur + 0.02);
  });
}

// Overhead Airplane Flyby SFX (pure airy sky jet-whoosh, zero car-engine oscillators)
function playBomberFlybySound() {
  if (state.volume <= 0) return;
  ensureAudioContext();

  const now = audioCtx.currentTime;
  const vol = state.volume;
  const dur = 1.25;
  const sr = audioCtx.sampleRate;
  const len = Math.floor(sr * dur);

  // Build smooth pink-tinted airflow buffer (sounds like real sky/jet air rush, never harsh static)
  const buf = audioCtx.createBuffer(1, len, sr);
  const data = buf.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.12;
    b6 = white * 0.115926;
    const t = i / len;
    const env = Math.sin(Math.pow(t, 0.85) * Math.PI);
    data[i] = pink * env;
  }

  // Layer 1: Wide airy overhead jet-wash roar (approaches -> peaks overhead -> drifts away)
  const mainSrc = audioCtx.createBufferSource();
  mainSrc.buffer = buf;

  const mainLp = audioCtx.createBiquadFilter();
  mainLp.type = "lowpass";
  mainLp.Q.setValueAtTime(0.65, now);
  mainLp.frequency.setValueAtTime(420, now);
  mainLp.frequency.exponentialRampToValueAtTime(1450, now + 0.46);
  mainLp.frequency.exponentialRampToValueAtTime(280, now + dur);

  const mainHp = audioCtx.createBiquadFilter();
  mainHp.type = "highpass";
  mainHp.frequency.setValueAtTime(95, now);

  const mainGain = audioCtx.createGain();
  mainGain.gain.setValueAtTime(0.0001, now);
  mainGain.gain.linearRampToValueAtTime(vol * 0.95, now + 0.45);
  mainGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

  mainSrc.connect(mainHp);
  mainHp.connect(mainLp);
  mainLp.connect(mainGain);
  mainGain.connect(audioCtx.destination);
  mainSrc.start(now);

  // Layer 2: Soft high-altitude airy jet shimmer ("shhhhh-hoooosh" tail)
  const airSrc = audioCtx.createBufferSource();
  airSrc.buffer = buf;

  const airBp = audioCtx.createBiquadFilter();
  airBp.type = "bandpass";
  airBp.Q.setValueAtTime(0.9, now);
  airBp.frequency.setValueAtTime(1600, now);
  airBp.frequency.exponentialRampToValueAtTime(2300, now + 0.42);
  airBp.frequency.exponentialRampToValueAtTime(780, now + dur);

  const airGain = audioCtx.createGain();
  airGain.gain.setValueAtTime(0.0001, now);
  airGain.gain.linearRampToValueAtTime(vol * 0.28, now + 0.42);
  airGain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

  airSrc.connect(airBp);
  airBp.connect(airGain);
  airGain.connect(audioCtx.destination);
  airSrc.start(now);

  // Layer 3: Subtle brief bomb-drop whistle as payloads detach overhead
  const whistle = audioCtx.createOscillator();
  const wGain = audioCtx.createGain();
  whistle.type = "sine";
  whistle.frequency.setValueAtTime(840, now + 0.52);
  whistle.frequency.exponentialRampToValueAtTime(360, now + 0.88);
  wGain.gain.setValueAtTime(0.0001, now + 0.52);
  wGain.gain.linearRampToValueAtTime(vol * 0.1, now + 0.58);
  wGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.9);
  whistle.connect(wGain);
  wGain.connect(audioCtx.destination);
  whistle.start(now + 0.52);
  whistle.stop(now + 0.92);
}

// Heavy Airstrike Bomb Detonation SFX (big cinematic boom + fiery crackle)
function playExplosionSound() {
  if (state.volume <= 0) return;
  ensureAudioContext();

  const now = audioCtx.currentTime;
  const vol = state.volume;
  const dur = 0.46;
  const buf = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * dur), audioCtx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) {
    d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audioCtx.sampleRate * 0.13));
  }
  const src = audioCtx.createBufferSource();
  src.buffer = buf;
  const filter = audioCtx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(760, now);
  filter.frequency.exponentialRampToValueAtTime(85, now + dur);
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(vol * 0.82, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(audioCtx.destination);
  src.start(now);

  const sub = audioCtx.createOscillator();
  const sGain = audioCtx.createGain();
  sub.type = "sine";
  sub.frequency.setValueAtTime(112, now);
  sub.frequency.exponentialRampToValueAtTime(24, now + 0.38);
  sGain.gain.setValueAtTime(vol * 0.72, now);
  sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
  sub.connect(sGain);
  sGain.connect(audioCtx.destination);
  sub.start(now);
  sub.stop(now + 0.44);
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
    AmbientSfxPlayer.setDucked(true);
    clearTimeout(this.duckResetTimer);
    this.duckResetTimer = setTimeout(() => {
      this.isDucked = false;
      this.updateVolume();
      AmbientSfxPlayer.setDucked(false);
    }, durationMs);
  },

  releaseDuck() {
    clearTimeout(this.duckResetTimer);
    this.isDucked = false;
    this.updateVolume();
    AmbientSfxPlayer.setDucked(false);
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

// =========================================================================
// Per-Background Ambient Soundscape Player (repeats naturally every 3–5s)
// Syncs with active battlefield map & automatically ducks during TTS speech
// =========================================================================
const AmbientSfxPlayer = {
  isPlaying: false,
  sceneId: "highway",
  timerId: null,
  masterGain: null,
  pinkNoiseBuffer: null,
  isDucked: false,
  cycleCount: 0,

  ensureBus() {
    ensureAudioContext();
    if (!this.masterGain) {
      this.masterGain = audioCtx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
      this.masterGain.connect(audioCtx.destination);
    }
    if (!this.pinkNoiseBuffer) {
      // Reusable 3.6s smooth pink/brown-tinted noise buffer for waves & wind
      const sr = audioCtx.sampleRate;
      const len = Math.floor(sr * 3.6);
      const buf = audioCtx.createBuffer(1, len, sr);
      const data = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
        b6 = white * 0.115926;
      }
      this.pinkNoiseBuffer = buf;
    }
  },

  targetGainValue() {
    if (state.volume <= 0 || !this.isPlaying) return 0.0001;
    // Stay gently balanced below BGM & crystal clear behind TTS pronunciation
    const base = state.volume * (state.bgmEnabled ? 0.28 : 0.36);
    return this.isDucked ? base * 0.2 : base;
  },

  updateVolume() {
    if (!this.masterGain || !audioCtx) return;
    const now = audioCtx.currentTime;
    this.masterGain.gain.setTargetAtTime(this.targetGainValue(), now, 0.08);
  },

  setDucked(ducked) {
    this.isDucked = Boolean(ducked);
    this.updateVolume();
  },

  setScene(bgId) {
    const normalized = bgId || "highway";
    if (this.sceneId === normalized) return;
    this.sceneId = normalized;
    this.cycleCount = 0;
    if (this.isPlaying) {
      clearTimeout(this.timerId);
      this.scheduleNext(550);
    }
  },

  // 1. Ocean Bridge: gentle rolling ocean wave swell every 3–5s
  playOceanWave(now) {
    const dur = 2.75 + Math.random() * 0.45;
    const src = audioCtx.createBufferSource();
    src.buffer = this.pinkNoiseBuffer;
    src.loop = true;

    const lp = audioCtx.createBiquadFilter();
    lp.type = "lowpass";
    lp.Q.setValueAtTime(1.1, now);
    lp.frequency.setValueAtTime(175, now);
    lp.frequency.exponentialRampToValueAtTime(520 + Math.random() * 90, now + dur * 0.36);
    lp.frequency.exponentialRampToValueAtTime(165, now + dur);

    const waveGain = audioCtx.createGain();
    waveGain.gain.setValueAtTime(0.0001, now);
    waveGain.gain.linearRampToValueAtTime(0.72, now + dur * 0.34);
    waveGain.gain.exponentialRampToValueAtTime(0.45, now + dur * 0.56);
    waveGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(lp);
    lp.connect(waveGain);
    waveGain.connect(this.masterGain);
    src.start(now, Math.random() * 0.5);
    src.stop(now + dur + 0.05);

    // Subtle airy sea-spray shimmer at the wave crest
    const spray = audioCtx.createBufferSource();
    spray.buffer = this.pinkNoiseBuffer;
    spray.loop = true;
    const bp = audioCtx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1280, now);
    bp.Q.setValueAtTime(0.9, now);
    const sprayGain = audioCtx.createGain();
    sprayGain.gain.setValueAtTime(0.0001, now + dur * 0.16);
    sprayGain.gain.linearRampToValueAtTime(0.16, now + dur * 0.38);
    sprayGain.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.85);

    spray.connect(bp);
    bp.connect(sprayGain);
    sprayGain.connect(this.masterGain);
    spray.start(now + dur * 0.15, Math.random() * 0.6);
    spray.stop(now + dur * 0.9);
  },

  // 2. Toy Town: cozy town breeze + warm distant shop wind-chime / bell
  playToyTownAmbience(now) {
    // Gentle warm street breeze
    const dur = 1.65;
    const src = audioCtx.createBufferSource();
    src.buffer = this.pinkNoiseBuffer;
    const bp = audioCtx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(420, now);
    bp.frequency.linearRampToValueAtTime(560, now + dur * 0.5);
    bp.frequency.linearRampToValueAtTime(380, now + dur);
    bp.Q.setValueAtTime(1.4, now);
    const bGain = audioCtx.createGain();
    bGain.gain.setValueAtTime(0.0001, now);
    bGain.gain.linearRampToValueAtTime(0.24, now + dur * 0.45);
    bGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(bp);
    bp.connect(bGain);
    bGain.connect(this.masterGain);
    src.start(now, Math.random() * 0.8);
    src.stop(now + dur + 0.05);

    // Subtle cozy shop-door bell / wooden chime motif (alternates gently)
    const motifs = [
      [1046.5, 1318.5],
      [783.99, 987.77, 1174.66],
      [880.0, 1046.5]
    ];
    const notes = motifs[this.cycleCount % motifs.length];
    notes.forEach((freq, idx) => {
      const t0 = now + 0.25 + idx * 0.22;
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.11, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.65);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t0);
      osc.stop(t0 + 0.7);
    });
  },

  // 3. Sunny Forest Highway: leafy wind rustle + cheerful distant woodland bird chirp
  playHighwayAmbience(now) {
    const dur = 1.9;
    const src = audioCtx.createBufferSource();
    src.buffer = this.pinkNoiseBuffer;
    const bp = audioCtx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(720, now);
    bp.frequency.exponentialRampToValueAtTime(1180, now + dur * 0.45);
    bp.frequency.exponentialRampToValueAtTime(640, now + dur);
    bp.Q.setValueAtTime(1.1, now);
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.32, now + dur * 0.42);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.masterGain);
    src.start(now, Math.random() * 0.8);
    src.stop(now + dur + 0.05);

    // Distant sunlit 2-note bird tweet
    const baseHz = this.cycleCount % 2 === 0 ? 2350 : 2620;
    [0, 0.19].forEach((offset, i) => {
      const t0 = now + 0.32 + offset;
      const osc = audioCtx.createOscillator();
      const bg = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(baseHz * (i === 0 ? 1 : 1.08), t0);
      osc.frequency.exponentialRampToValueAtTime(baseHz * (i === 0 ? 1.32 : 1.24), t0 + 0.065);
      osc.frequency.exponentialRampToValueAtTime(baseHz * 0.96, t0 + 0.14);
      bg.gain.setValueAtTime(0.0001, t0);
      bg.gain.linearRampToValueAtTime(0.09, t0 + 0.025);
      bg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.15);
      osc.connect(bg);
      bg.connect(this.masterGain);
      osc.start(t0);
      osc.stop(t0 + 0.16);
    });
  },

  // 4. Golden Dunes: warm sweeping desert wind gust & fine drifting sand
  playDunesAmbience(now) {
    const dur = 2.45 + Math.random() * 0.4;
    const src = audioCtx.createBufferSource();
    src.buffer = this.pinkNoiseBuffer;
    src.loop = true;

    const bp = audioCtx.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.setValueAtTime(2.3, now);
    bp.frequency.setValueAtTime(290, now);
    bp.frequency.exponentialRampToValueAtTime(760 + Math.random() * 110, now + dur * 0.44);
    bp.frequency.exponentialRampToValueAtTime(270, now + dur);

    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.54, now + dur * 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.masterGain);
    src.start(now, Math.random() * 0.6);
    src.stop(now + dur + 0.05);

    // Fine drifting sand hiss near peak of gust
    const sand = audioCtx.createBufferSource();
    sand.buffer = this.pinkNoiseBuffer;
    const hp = audioCtx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.setValueAtTime(3600, now);
    const sg = audioCtx.createGain();
    sg.gain.setValueAtTime(0.0001, now + dur * 0.22);
    sg.gain.linearRampToValueAtTime(0.075, now + dur * 0.48);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.86);
    sand.connect(hp);
    hp.connect(sg);
    sg.connect(this.masterGain);
    sand.start(now + dur * 0.2, Math.random() * 0.6);
    sand.stop(now + dur * 0.9);
  },

  // 5. Snowy Cedar Road: crisp winter chill wind + icy crystalline chime sparkle
  playSnowyAmbience(now) {
    const dur = 2.25 + Math.random() * 0.35;
    const src = audioCtx.createBufferSource();
    src.buffer = this.pinkNoiseBuffer;
    src.loop = true;

    const bp = audioCtx.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.setValueAtTime(2.8, now);
    bp.frequency.setValueAtTime(560, now);
    bp.frequency.exponentialRampToValueAtTime(1260 + Math.random() * 140, now + dur * 0.42);
    bp.frequency.exponentialRampToValueAtTime(490, now + dur);

    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.42, now + dur * 0.38);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.masterGain);
    src.start(now, Math.random() * 0.6);
    src.stop(now + dur + 0.05);

    // Delicate icy crystal wind-chime shimmer
    const iceNotes = this.cycleCount % 2 === 0 ? [1760, 2637] : [1975.5, 2959.96];
    iceNotes.forEach((freq, idx) => {
      const t0 = now + 0.38 + idx * 0.28;
      const osc = audioCtx.createOscillator();
      const ig = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t0);
      ig.gain.setValueAtTime(0.0001, t0);
      ig.gain.linearRampToValueAtTime(0.065, t0 + 0.025);
      ig.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.85);
      osc.connect(ig);
      ig.connect(this.masterGain);
      osc.start(t0);
      osc.stop(t0 + 0.9);
    });
  },

  playCurrentCue() {
    if (!this.isPlaying || state.volume <= 0 || document.hidden) return;
    this.ensureBus();
    if (!audioCtx || audioCtx.state === "suspended") return;
    const now = audioCtx.currentTime + 0.02;
    this.cycleCount += 1;

    switch (this.sceneId) {
      case "ocean_bridge":
        this.playOceanWave(now);
        break;
      case "highway":
        this.playHighwayAmbience(now);
        break;
      case "dunes":
        this.playDunesAmbience(now);
        break;
      case "snowy":
        this.playSnowyAmbience(now);
        break;
      case "toytown":
      default:
        this.playToyTownAmbience(now);
        break;
    }
  },

  scheduleNext(customDelayMs = null) {
    clearTimeout(this.timerId);
    if (!this.isPlaying) return;
    // Repeat naturally every 3 to 5 seconds
    const delayMs =
      typeof customDelayMs === "number"
        ? customDelayMs
        : Math.round(3000 + Math.random() * 2000);
    this.timerId = setTimeout(() => {
      if (!this.isPlaying) return;
      this.playCurrentCue();
      this.scheduleNext();
    }, delayMs);
  },

  start(sceneId = null) {
    if (sceneId) this.sceneId = sceneId;
    if (state.volume <= 0 || state.visualMode !== "game" || document.hidden) return;
    this.ensureBus();
    if (this.isPlaying) {
      this.updateVolume();
      return;
    }
    this.isPlaying = true;
    this.updateVolume();
    // Play an initial gentle ambient cue right away, then repeat every 3–5s
    this.scheduleNext(650);
  },

  stop() {
    this.isPlaying = false;
    clearTimeout(this.timerId);
    this.timerId = null;
    if (this.masterGain && audioCtx) {
      this.masterGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.06);
    }
  }
};
window.AmbientSfxPlayer = AmbientSfxPlayer;

function syncBgmPlayback() {
  const currentPage = state.history[state.history.length - 1];
  const inActiveGame =
    state.volume > 0 &&
    state.visualMode === "game" &&
    currentPage === "page-game" &&
    !state.isPaused &&
    !state.isGameOver &&
    !state.isCountingDown &&
    !state.isStageBannerOpen &&
    !state.tutorialActive &&
    !document.hidden;

  if (inActiveGame && state.bgmEnabled) {
    BgmPlayer.start();
  } else {
    BgmPlayer.stop();
  }

  if (inActiveGame) {
    const activeBg =
      window.SurvivorEngine && typeof window.SurvivorEngine.getActiveBattleBg === "function"
        ? window.SurvivorEngine.getActiveBattleBg()
        : null;
    AmbientSfxPlayer.start(activeBg ? activeBg.id : AmbientSfxPlayer.sceneId);
  } else {
    AmbientSfxPlayer.stop();
  }
}

document.addEventListener("visibilitychange", () => {
  syncBgmPlayback();
});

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

// Dramatic arcade Stage Intro Fanfare / Boss Warning SFX
function playStageBannerSound(stage = 1, isBoss = false) {
  if (state.volume <= 0) return;
  ensureAudioContext();

  const now = audioCtx.currentTime;
  if (isBoss) {
    // Deep ominous war horn + blazing brass warning chord
    [130.81, 155.56, 196.0].forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sawtooth";
      const filter = audioCtx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(920, now);
      osc.frequency.setValueAtTime(freq, now + idx * 0.06);
      gain.gain.setValueAtTime(state.volume * 0.22, now + idx * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + idx * 0.06);
      osc.stop(now + 0.75);
    });
    return;
  }

  const baseNotes = stage >= 5 ? [440, 554.37, 659.25, 880] : [392, 523.25, 659.25];
  baseNotes.forEach((freq, idx) => {
    const t = now + idx * 0.075;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(state.volume * 0.28, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.28);
  });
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
// Studio American English Pronunciation Engine + In-Memory Cache & Reliable TTS Fallback
// =========================================================================
// Studio American English Pronunciation Engine:
// Priority 1: Bundled Local/CDN Static MP3s (897 core words) via Web Audio API (<1ms, 500+ same-IP safe, iOS Safari safe)
// Priority 2: Cached Remote Studio Voice (extended 100k words) + 320ms Fast Native TTS Fallback
// =========================================================================
const LOCAL_AUDIO_WORDS =
  window.LOCAL_ENGLISH_AUDIO_WORDS instanceof Set ? window.LOCAL_ENGLISH_AUDIO_WORDS : new Set();
const CAN_FETCH_LOCAL_AUDIO =
  typeof window !== "undefined" &&
  window.location &&
  (window.location.protocol === "http:" || window.location.protocol === "https:");

const ENGLISH_AUDIO_CACHE_LIMIT = 60;
const AUDIO_PREFETCH_LOOKAHEAD = 3; // Pre-buffer 3 upcoming words so fast typists hear 0ms instant audio
const YOUDAO_TIMEOUT_MS = 320;      // Fast-typist cap: never leave >320ms silence waiting on network
const YOUDAO_READY_TIMEOUT_MS = 220;
const YOUDAO_COOLDOWN_MS = 120000;  // 2-min cooldown if shared-IP school network gets rate-limited
const NEXT_QUESTION_DELAY_MS = 120; // Snappy 120ms beat (down from 420ms) so fast typists stay in flow

const englishAudioCache = new Map();  // normalizedWord -> { audio, status: "loading"|"ready"|"error", url, isLocal }
const decodedSpeechCache = new Map(); // normalizedWord -> { buffer, promise, status: "loading"|"ready"|"error" }
let activeSpeechAudio = null;
let activeSpeechSourceNode = null;
let activeSpeechUtterance = null; // Global ref prevents Chromium mid-speech garbage collection
let speechSeqId = 0;
let speechFallbackTimer = null;
let speechDeferTimer = null;
let cachedVoices = [];
let youdaoFailStreak = 0;
let youdaoCooldownUntil = 0;
let mobileAudioUnlocked = false;

// Tiny 44-byte silent WAV data URI for one-time iOS Safari / Mobile HTML5 Audio unlock
const SILENT_WAV_DATA_URI =
  "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";

// Unlock Web Audio, HTML5 Audio, and SpeechSynthesis inside first user gesture (fixes iPad/iPhone Safari mute after countdown)
function unlockMobileAudio() {
  if (mobileAudioUnlocked) {
    ensureAudioContext();
    return;
  }
  mobileAudioUnlocked = true;

  // 1. Unlock Web Audio API (plays 1-sample silent buffer)
  try {
    ensureAudioContext();
    if (audioCtx) {
      const silentBuf = audioCtx.createBuffer(1, 1, audioCtx.sampleRate);
      const src = audioCtx.createBufferSource();
      src.buffer = silentBuf;
      src.connect(audioCtx.destination);
      src.start(0);
    }
  } catch (_) {}

  // 2. Unlock HTML5 Audio pipeline
  try {
    const a = new Audio(SILENT_WAV_DATA_URI);
    a.volume = 0;
    const p = a.play();
    if (p && typeof p.catch === "function") p.catch(() => {});
  } catch (_) {}

  // 3. Prime iOS Safari SpeechSynthesis inside user gesture
  try {
    if ("speechSynthesis" in window && !window.speechSynthesis.speaking) {
      const u = new SpeechSynthesisUtterance("");
      u.volume = 0;
      window.speechSynthesis.speak(u);
    }
  } catch (_) {}
}

["pointerdown", "touchstart", "keydown"].forEach((evt) => {
  window.addEventListener(evt, unlockMobileAudio, { once: true, passive: true });
});

function hasLocalEnglishAudio(word) {
  if (!word || typeof word !== "string") return false;
  return LOCAL_AUDIO_WORDS.has(word.trim().toLowerCase());
}

function buildLocalEnglishAudioUrl(word) {
  return `audio/en/${encodeURIComponent(word.trim().toLowerCase())}.mp3`;
}

function refreshCachedVoices() {
  if (!("speechSynthesis" in window)) return;
  const list = window.speechSynthesis.getVoices();
  if (list && list.length > 0) {
    cachedVoices = list;
  }
}

if ("speechSynthesis" in window) {
  refreshCachedVoices();
  window.speechSynthesis.onvoiceschanged = refreshCachedVoices;
}

function buildYoudaoVoiceUrl(word) {
  return `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(word.trim())}&type=2`;
}

// Fetch & decode bundled local/CDN MP3 into Web Audio AudioBuffer (<1ms playback, immune to Safari autoplay blocks)
function preloadDecodedLocalAudio(word) {
  if (!CAN_FETCH_LOCAL_AUDIO || !hasLocalEnglishAudio(word)) return null;
  const key = word.trim().toLowerCase();
  const existing = decodedSpeechCache.get(key);
  if (existing && existing.status !== "error") {
    return existing;
  }

  const entry = { buffer: null, status: "loading", promise: null };
  const url = buildLocalEnglishAudioUrl(key);

  entry.promise = fetch(url)
    .then((resp) => {
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return resp.arrayBuffer();
    })
    .then((arrBuf) => {
      ensureAudioContext();
      return audioCtx.decodeAudioData(arrBuf);
    })
    .then((audioBuffer) => {
      entry.buffer = audioBuffer;
      entry.status = "ready";
      return audioBuffer;
    })
    .catch(() => {
      entry.status = "error";
      return null;
    });

  if (decodedSpeechCache.size >= ENGLISH_AUDIO_CACHE_LIMIT) {
    const oldestKey = decodedSpeechCache.keys().next().value;
    if (oldestKey) decodedSpeechCache.delete(oldestKey);
  }
  decodedSpeechCache.set(key, entry);
  return entry;
}

// Persistent warm-preload cache so Mode 1, 3, and 4 play buffered words with ~0ms latency
function preloadEnglishWordAudio(word) {
  if (!word || typeof word !== "string") return null;
  const trimmed = word.trim();
  if (!trimmed) return null;
  const key = trimmed.toLowerCase();
  const isLocal = hasLocalEnglishAudio(key);

  // On HTTP/HTTPS (GitHub Pages / Educineva CDN), pre-decode bundled MP3 into Web Audio RAM
  if (isLocal && CAN_FETCH_LOCAL_AUDIO) {
    preloadDecodedLocalAudio(key);
    return null;
  }

  const existing = englishAudioCache.get(key);
  if (existing && existing.status !== "error") {
    return existing;
  }

  // Respect cooldown only for remote third-party endpoint (never block local static MP3s!)
  if (!isLocal && Date.now() < youdaoCooldownUntil) {
    return null;
  }

  try {
    const url = isLocal ? buildLocalEnglishAudioUrl(key) : buildYoudaoVoiceUrl(trimmed);
    const audio = new Audio();
    audio.preload = "auto";
    const entry = { audio, status: "loading", url, isLocal };

    const markReady = () => {
      if (isFinite(audio.duration) && audio.duration > 0.05) {
        entry.status = "ready";
      } else if (audio.readyState >= 2 && (isNaN(audio.duration) || audio.duration > 0.05)) {
        entry.status = "ready";
      } else if (audio.readyState >= 1 && audio.duration === 0) {
        entry.status = "error";
      }
    };

    audio.addEventListener("loadeddata", markReady);
    audio.addEventListener("canplaythrough", markReady);
    audio.addEventListener("error", () => {
      entry.status = "error";
    });

    audio.src = url;
    audio.load();

    if (englishAudioCache.size >= ENGLISH_AUDIO_CACHE_LIMIT) {
      const oldestKey = englishAudioCache.keys().next().value;
      if (oldestKey && englishAudioCache.get(oldestKey)?.audio !== activeSpeechAudio) {
        englishAudioCache.delete(oldestKey);
      }
    }
    englishAudioCache.set(key, entry);
    return entry;
  } catch (_) {
    return null;
  }
}

function stopSpeech() {
  speechSeqId++;
  clearTimeout(speechFallbackTimer);
  clearTimeout(speechDeferTimer);
  speechFallbackTimer = null;
  speechDeferTimer = null;

  if (activeSpeechSourceNode) {
    try {
      activeSpeechSourceNode.onended = null;
      activeSpeechSourceNode.stop();
      activeSpeechSourceNode.disconnect();
    } catch (_) {}
    activeSpeechSourceNode = null;
  }

  if (activeSpeechAudio) {
    try {
      activeSpeechAudio.onplaying = null;
      activeSpeechAudio.onended = null;
      activeSpeechAudio.onerror = null;
      activeSpeechAudio.onstalled = null;
      activeSpeechAudio.pause();
      activeSpeechAudio.currentTime = 0;
    } catch (_) {}
    activeSpeechAudio = null;
  }

  activeSpeechUtterance = null;
  if ("speechSynthesis" in window && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) {
    try {
      window.speechSynthesis.cancel();
    } catch (_) {}
  }
  BgmPlayer.releaseDuck();
}

function playDecodedSpeechBuffer(audioBuffer, seq) {
  if (!audioBuffer || seq !== speechSeqId || state.volume <= 0) return false;
  try {
    ensureAudioContext();
    if (!audioCtx) return false;
    const src = audioCtx.createBufferSource();
    const gain = audioCtx.createGain();
    src.buffer = audioBuffer;
    gain.gain.setValueAtTime(Math.min(1.2, state.volume * 1.05), audioCtx.currentTime);
    src.connect(gain);
    gain.connect(audioCtx.destination);

    activeSpeechSourceNode = src;
    BgmPlayer.duckForSpeech(Math.max(1200, Math.ceil(audioBuffer.duration * 1000) + 250));
    src.onended = () => {
      if (activeSpeechSourceNode === src) {
        activeSpeechSourceNode = null;
      }
      if (seq === speechSeqId) {
        BgmPlayer.releaseDuck();
      }
    };
    src.start(0);
    return true;
  } catch (_) {
    return false;
  }
}

function pickBestNativeEnglishVoice() {
  if (!("speechSynthesis" in window)) return null;
  refreshCachedVoices();
  const voices = cachedVoices.length > 0 ? cachedVoices : window.speechSynthesis.getVoices() || [];

  // Strictly block Chinese / Mandarin voices so English NEVER gets a Chinese accent
  const englishVoices = voices.filter((v) => {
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
    return l.startsWith("en");
  });

  const usVoices = englishVoices.filter((v) => (v.lang || "").toLowerCase().startsWith("en-us"));
  const pool = usVoices.length > 0 ? usVoices : englishVoices;
  if (pool.length === 0) return null;

  const preferred = ["jenny", "aria", "guy", "google us", "samantha", "natural", "neural", "zira", "david"];
  for (const kw of preferred) {
    const found = pool.find((v) => v.name.toLowerCase().includes(kw));
    if (found) return found;
  }
  return pool[0] || null;
}

function speakWithBrowserTts(text, lang = "en-US", expectedSeq = speechSeqId, forceDefer = false) {
  if (!("speechSynthesis" in window) || state.volume <= 0 || !text) return;

  const needsCancel = window.speechSynthesis.speaking || window.speechSynthesis.pending;
  if (needsCancel) {
    try {
      window.speechSynthesis.cancel();
    } catch (_) {}
  }

  const runSpeak = () => {
    if (expectedSeq !== speechSeqId || state.volume <= 0) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.volume = state.volume;
    utterance.rate = lang.toLowerCase().startsWith("en") ? 0.98 : 1.02;
    if (lang.toLowerCase().startsWith("en")) {
      const enVoice = pickBestNativeEnglishVoice();
      if (enVoice) utterance.voice = enVoice;
    }

    activeSpeechUtterance = utterance;
    BgmPlayer.duckForSpeech(2200);

    const cleanup = () => {
      if (activeSpeechUtterance === utterance) {
        activeSpeechUtterance = null;
      }
      BgmPlayer.releaseDuck();
    };
    utterance.onend = cleanup;
    utterance.onerror = cleanup;

    try {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
      window.speechSynthesis.speak(utterance);
      // Guard against Chromium Windows stuck-paused synthesis queue
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
    } catch (_) {
      cleanup();
    }
  };

  // Chromium silently drops utterances queued in the exact same tick as cancel(); keep defer ultra-short (18ms)
  if (needsCancel || forceDefer) {
    clearTimeout(speechDeferTimer);
    speechDeferTimer = setTimeout(runSpeak, 18);
  } else {
    runSpeak();
  }
}

// Primary pronunciation:
// 1) Bundled Local/CDN MP3 via Web Audio API (<1ms, 500+ same-IP safe, iOS Safari safe)
// 2) Local file:// MP3 fallback
// 3) Cached Remote Studio Voice (extended 100k words) + 320ms Fast Native TTS Fallback
function speakText(text, lang = "en-US") {
  if (!text || state.volume <= 0) return;
  const trimmed = text.trim();
  if (!trimmed) return;

  const wasTtsBusy =
    "speechSynthesis" in window && (window.speechSynthesis.speaking || window.speechSynthesis.pending);
  stopSpeech();
  const seq = speechSeqId;

  if (!lang.toLowerCase().startsWith("en")) {
    speakWithBrowserTts(trimmed, lang, seq, wasTtsBusy);
    return;
  }

  const key = trimmed.toLowerCase();
  const isLocal = hasLocalEnglishAudio(key);

  // Priority 1A: Bundled Static MP3 via Web Audio API (GitHub Pages / Educineva CDN)
  if (isLocal && CAN_FETCH_LOCAL_AUDIO) {
    const decEntry = preloadDecodedLocalAudio(key);
    if (decEntry && decEntry.status === "ready" && decEntry.buffer) {
      if (playDecodedSpeechBuffer(decEntry.buffer, seq)) {
        return;
      }
    } else if (decEntry && decEntry.promise) {
      let localSettled = false;
      speechFallbackTimer = setTimeout(() => {
        if (localSettled || seq !== speechSeqId) return;
        localSettled = true;
        speakWithBrowserTts(trimmed, "en-US", seq, wasTtsBusy);
      }, 420);

      decEntry.promise.then((buf) => {
        if (localSettled || seq !== speechSeqId) return;
        localSettled = true;
        clearTimeout(speechFallbackTimer);
        speechFallbackTimer = null;
        if (!buf || !playDecodedSpeechBuffer(buf, seq)) {
          speakWithBrowserTts(trimmed, "en-US", seq);
        }
      });
      return;
    }
  }

  // Priority 2: Remote dictionary voice cooldown check (ONLY applies to non-local extended words)
  if (!isLocal && Date.now() < youdaoCooldownUntil) {
    speakWithBrowserTts(trimmed, "en-US", seq, wasTtsBusy);
    return;
  }

  const cached = preloadEnglishWordAudio(trimmed);
  const audio =
    cached && cached.status !== "error"
      ? cached.audio
      : new Audio(isLocal ? buildLocalEnglishAudioUrl(key) : buildYoudaoVoiceUrl(trimmed));

  try {
    audio.pause();
    audio.currentTime = 0;
  } catch (_) {}
  audio.volume = state.volume;
  activeSpeechAudio = audio;

  let settled = false;
  const triggerFallback = (countFailure = true) => {
    if (settled || seq !== speechSeqId) return;
    settled = true;
    clearTimeout(speechFallbackTimer);
    speechFallbackTimer = null;
    if (countFailure && !isLocal) {
      youdaoFailStreak++;
      if (youdaoFailStreak >= 2) {
        youdaoCooldownUntil = Date.now() + YOUDAO_COOLDOWN_MS;
      }
      if (cached) cached.status = "error";
    }
    try {
      audio.onplaying = null;
      audio.onended = null;
      audio.onerror = null;
      audio.onstalled = null;
      audio.pause();
      audio.currentTime = 0;
    } catch (_) {}
    if (activeSpeechAudio === audio) {
      activeSpeechAudio = null;
    }
    speakWithBrowserTts(trimmed, "en-US", seq);
  };

  // Use onplaying (actual audio output started), NOT onplay (which fires before buffering!)
  audio.onplaying = () => {
    if (seq !== speechSeqId) {
      try { audio.pause(); } catch (_) {}
      return;
    }
    // Reject empty/0-second clips returned for missing words -> immediate TTS fallback!
    if (isFinite(audio.duration) && audio.duration <= 0.05) {
      triggerFallback(false);
      return;
    }
    settled = true;
    if (!isLocal) youdaoFailStreak = 0;
    if (cached) cached.status = "ready";
    clearTimeout(speechFallbackTimer);
    speechFallbackTimer = null;
    BgmPlayer.duckForSpeech(3000);
  };

  audio.onended = () => {
    if (seq !== speechSeqId) return;
    if (!settled) {
      // Ended without ever really playing audio -> fall back to TTS
      triggerFallback(false);
      return;
    }
    if (activeSpeechAudio === audio) activeSpeechAudio = null;
    BgmPlayer.releaseDuck();
  };

  audio.onerror = () => triggerFallback(true);

  // Ultra-fast fallback timeout so fast typists never lose flow waiting on network buffering
  const isBuffered = Boolean(cached && (cached.status === "ready" || cached.audio.readyState >= 2));
  const timeoutMs = isBuffered ? YOUDAO_READY_TIMEOUT_MS : YOUDAO_TIMEOUT_MS;
  speechFallbackTimer = setTimeout(() => triggerFallback(true), timeoutMs);

  const playPromise = audio.play();
  if (playPromise && typeof playPromise.catch === "function") {
    playPromise.catch(() => triggerFallback(true));
  }
}

// =========================================================================
// DOM Elements
// =========================================================================
const pages = {
  "page-home": document.getElementById("page-home"),
  "page-visual-mode": document.getElementById("page-visual-mode"),
  "page-modes": document.getElementById("page-modes"),
  "page-history": document.getElementById("page-history"),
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

// Home Page & History Page Buttons
const btnHomeStart = document.getElementById("btn-home-start");
const btnHomeHistory = document.getElementById("btn-home-history");
const btnHomeSettings = document.getElementById("btn-home-settings");
const btnHomeRewrite = document.getElementById("btn-home-rewrite");

const tabBtnRewrite = document.getElementById("tab-btn-rewrite");
const tabBtnRecords = document.getElementById("tab-btn-records");
const historyPanelRewrite = document.getElementById("history-panel-rewrite");
const historyPanelRecords = document.getElementById("history-panel-records");
const historyTotalRunsEl = document.getElementById("history-total-runs");
const historyPendingCountEl = document.getElementById("history-pending-count");
const tabRewriteBadge = document.getElementById("tab-rewrite-badge");
const tabRecordsBadge = document.getElementById("tab-records-badge");
const rewriteToolbar = document.getElementById("rewrite-toolbar");
const recordsToolbar = document.getElementById("records-toolbar");
const recordsToolbarTip = document.getElementById("records-toolbar-tip");
const rewriteListEl = document.getElementById("rewrite-list");
const recordsListEl = document.getElementById("records-list");
const btnStartRewriteAll = document.getElementById("btn-start-rewrite-all");
const btnClearRewrite = document.getElementById("btn-clear-rewrite");
const btnClearRecords = document.getElementById("btn-clear-records");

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

const homeMainHeroCanvas = document.getElementById("home-main-hero-canvas");
const homeHeroCanvas = document.getElementById("home-hero-canvas");
const settingsHeroCanvas = document.getElementById("settings-hero-canvas");
const pregameBgSlideshow = document.getElementById("pregame-bg-slideshow");
const pregameBgA = document.getElementById("pregame-bg-a");
const pregameBgB = document.getElementById("pregame-bg-b");
const settingsHeroNameEl = document.getElementById("settings-hero-name");
const heroPresetGridEl = document.getElementById("hero-preset-grid");
const heroPartsRowsEl = document.getElementById("hero-parts-rows");
const survivorCanvas = document.getElementById("survivor-canvas");
const stageViewport = document.querySelector(".stage-viewport");

// Game HUD & Divider Elements
const hudWavePill = document.getElementById("hud-wave-pill");
const hudWaveText = document.getElementById("hud-wave-text");
const hudHp = document.getElementById("hud-hp");
const hudShotgun = document.getElementById("hud-shotgun");
const hudFreeze = document.getElementById("hud-freeze");
const hudTimer = document.getElementById("hud-timer");
const hudStreak = document.getElementById("hud-streak");
const hudKills = document.getElementById("hud-kills");
const dividerModeLabel = document.getElementById("divider-mode-label");
const dividerLevelBadge = document.getElementById("divider-level-badge");
const dividerTimer = document.getElementById("divider-timer");
const dividerStreak = document.getElementById("divider-streak");
const dividerScore = document.getElementById("divider-score");

// Overlays
const overlayStageBanner = document.getElementById("overlay-stage-banner");
const stageFireCanvas = document.getElementById("stage-fire-canvas");
const stageBannerFrame = document.getElementById("stage-banner-frame");
const stageBannerCrown = document.getElementById("stage-banner-crown");
const stageBannerDiffIcon = document.getElementById("stage-banner-diff-icon");
const stageBannerKickerText = document.getElementById("stage-banner-kicker-text");
const stageBannerTitle = document.getElementById("stage-banner-title");
const stageBannerSub = document.getElementById("stage-banner-sub");

const overlayCountdown = document.getElementById("overlay-countdown");
const countdownNumberEl = document.getElementById("countdown-number");
const countdownSubEl = document.getElementById("countdown-sub");
const overlayPause = document.getElementById("overlay-pause");
const overlayQuitConfirm = document.getElementById("overlay-quit-confirm");
const quitConfirmDesc = document.getElementById("quit-confirm-desc");
const overlayGameover = document.getElementById("overlay-gameover");
const gameoverBadge = document.getElementById("gameover-badge");
const gameoverDiffBadge = document.getElementById("gameover-diff-badge");
const gameoverDiffIcon = document.getElementById("gameover-diff-icon");
const gameoverDiffLabel = document.getElementById("gameover-diff-label");
const gameoverTitle = document.getElementById("gameover-title");
const gameoverDiffTip = document.getElementById("gameover-diff-tip");
const gameoverDiffTipText = document.getElementById("gameover-diff-tip-text");
const btnGameoverSwitchDiff = document.getElementById("btn-gameover-switch-diff");
const statLabelKills = document.getElementById("stat-label-kills");
const statLabelWave = document.getElementById("stat-label-wave");
const statZombieIcon = document.getElementById("stat-zombie-icon");
const statBestKillsRow = document.getElementById("stat-best-kills-row");
const statBestKillsVal = document.getElementById("stat-best-kills-val");
const statNewBestTag = document.getElementById("stat-new-best-tag");
const statDuration = document.getElementById("stat-duration");
const btnResume = document.getElementById("btn-resume");
const btnPauseRestart = document.getElementById("btn-pause-restart");
const btnPauseQuit = document.getElementById("btn-pause-quit");
const btnQuitCancel = document.getElementById("btn-quit-cancel");
const btnQuitConfirm = document.getElementById("btn-quit-confirm");
const btnRetry = document.getElementById("btn-retry");
const btnSwitchMode = document.getElementById("btn-switch-mode");
const btnGameoverHistory = document.getElementById("btn-gameover-history");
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
const tapFrenzyBanner = document.getElementById("tap-frenzy-banner");
const tapFrenzyTimerEl = document.getElementById("tap-frenzy-timer");
const tapFrenzyHitsEl = document.getElementById("tap-frenzy-hits");
const questionTextEl = document.getElementById("question-text");
const btnInlineReplay = document.getElementById("btn-inline-replay");
const btnReplayAudio = document.getElementById("btn-replay-audio");
const btnSkipQuestion = document.getElementById("btn-skip-question");
const skipBtnLabel = document.getElementById("skip-btn-label");
const skipRevealToast = document.getElementById("skip-reveal-toast");
const typingArea = document.getElementById("typing-area");
const rollerViewport = document.getElementById("roller-viewport");
const letterSlotsEl = document.getElementById("letter-slots");
const typingProgressEl = document.getElementById("typing-progress");
const typingShortcutHintEl = document.getElementById("typing-shortcut-hint");
const mobileInput = document.getElementById("mobile-input");
const choicesArea = document.getElementById("choices-area");
const choiceCards = document.querySelectorAll(".choice-card");
const mode4ShortcutHintEl = document.getElementById("mode4-shortcut-hint");

// =========================================================================
// Shared 3-Second Rotating Pre-Game Background Slideshow (Optimized JPGs)
// =========================================================================
const PREGAME_BACKGROUNDS = [
  "background/toytown.jpg",
  "background/highway.jpg",
  "background/snowy.jpg",
  "background/ocean_bridge.jpg",
  "background/dunes.jpg"
];

const PregameBgSlideshow = {
  intervalMs: 3000,
  currentIndex: 0,
  activeSlot: "a",
  timerId: null,
  initialized: false,
  preloadedIndices: new Set(),

  preloadIndex(idx) {
    const safeIdx = ((idx % PREGAME_BACKGROUNDS.length) + PREGAME_BACKGROUNDS.length) % PREGAME_BACKGROUNDS.length;
    if (this.preloadedIndices.has(safeIdx)) return;
    this.preloadedIndices.add(safeIdx);
    const img = new Image();
    img.src = encodeURI(PREGAME_BACKGROUNDS[safeIdx]);
  },

  init() {
    if (this.initialized || !pregameBgA || !pregameBgB) return;
    this.initialized = true;
    // Load first slide immediately and warm only the next slide to keep 500-user bandwidth low
    this.preloadIndex(0);
    this.preloadIndex(1);
    pregameBgA.style.backgroundImage = `url("${encodeURI(PREGAME_BACKGROUNDS[0])}")`;
    pregameBgA.classList.add("is-visible");
    pregameBgB.classList.remove("is-visible");
  },

  advance() {
    if (!pregameBgA || !pregameBgB || PREGAME_BACKGROUNDS.length <= 1) return;
    this.currentIndex = (this.currentIndex + 1) % PREGAME_BACKGROUNDS.length;
    const nextUrl = encodeURI(PREGAME_BACKGROUNDS[this.currentIndex]);
    const incoming = this.activeSlot === "a" ? pregameBgB : pregameBgA;
    const outgoing = this.activeSlot === "a" ? pregameBgA : pregameBgB;

    incoming.style.backgroundImage = `url("${nextUrl}")`;
    // Force reflow so subtle zoom-out restarts smoothly on the incoming slide
    incoming.offsetHeight;
    incoming.classList.add("is-visible");
    outgoing.classList.remove("is-visible");
    this.activeSlot = this.activeSlot === "a" ? "b" : "a";
    // Preload one slide ahead for smooth crossfade
    this.preloadIndex(this.currentIndex + 1);
  },

  syncVisibility(currentPage) {
    this.init();
    const isPreGamePage = currentPage !== "page-game";
    const hideForOriginal = document.body.classList.contains("theme-original");
    const shouldShow = isPreGamePage && !hideForOriginal;

    if (pregameBgSlideshow) {
      pregameBgSlideshow.classList.toggle("hidden", !shouldShow);
    }

    if (shouldShow) {
      if (!this.timerId) {
        this.timerId = setInterval(() => {
          if (!document.hidden) {
            this.advance();
          }
        }, this.intervalMs);
      }
    } else if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }
};

// =========================================================================
// Animated Home Student Hero Preview & Visual Mode Sync
// =========================================================================
let homePreviewRaf = null;
let homeMainHeroRaf = null;
let homePreviewTime = 0;

function syncVisualModeUI() {
  const currentPage = state.history[state.history.length - 1];
  const isOriginal = state.visualMode === "original";
  const inOriginalFlow =
    currentPage === "page-modes" ||
    currentPage === "page-game" ||
    (currentPage === "page-settings" &&
      state.history.some((p) => p === "page-modes" || p === "page-game"));
  const applyOriginalTheme = isOriginal && inOriginalFlow;
  const applyFullscreenZombie = !isOriginal && currentPage === "page-game";

  document.body.classList.toggle("theme-original", applyOriginalTheme);
  document.body.classList.toggle("fullscreen-zombie-game", applyFullscreenZombie);
  pageGameEl.classList.toggle("mode-original", isOriginal);

  if (selectedVisualModePill) {
    selectedVisualModePill.textContent = isOriginal
      ? "当前画面：简洁模式"
      : "当前画面：僵尸模式";
    selectedVisualModePill.classList.toggle("is-original", isOriginal);
  }
  syncRewriteBanners();
  updateSkipButtonUI();
}

let settingsPreviewRaf = null;

function getResolvedActiveCharacterParts() {
  const catalog = window.SurvivorEngine?.HERO_CATALOG || [];
  const heroDef = catalog.find((h) => h.id === state.studentProfile.heroId);
  const baseParts = heroDef && heroDef.parts ? { ...heroDef.parts } : { base: "t_base_000", top: "t_top_000", head: "t_head_000", hat: "none" };
  return state.studentProfile.characterParts
    ? { ...baseParts, ...state.studentProfile.characterParts }
    : baseParts;
}

function renderCharacterSelector() {
  if (!heroPresetGridEl || !heroPartsRowsEl || !window.SurvivorEngine) return;
  const catalog = window.SurvivorEngine.HERO_CATALOG.filter((h) => !h.legacy);
  const partsCatalog = window.SurvivorEngine.CHARACTER_PART_CATALOG || {};
  const activeHero = window.SurvivorEngine.HERO_CATALOG.find((h) => h.id === state.studentProfile.heroId);
  const activeParts = getResolvedActiveCharacterParts();

  if (settingsHeroNameEl) {
    const label = activeHero ? activeHero.fullName || activeHero.name : state.studentProfile.heroId;
    settingsHeroNameEl.textContent = state.studentProfile.characterParts
      ? `当前：自定义搭配（${label}）`
      : `当前：${label}`;
  }

  // Render hero presets dynamically (automatically shows any future heroes added to HERO_CATALOG)
  heroPresetGridEl.innerHTML = "";
  catalog.forEach((hero) => {
    const btn = document.createElement("button");
    btn.type = "button";
    const isSelected = hero.id === state.studentProfile.heroId && !state.studentProfile.characterParts;
    btn.className = isSelected ? "hero-preset-btn active" : "hero-preset-btn";
    btn.textContent = hero.name;
    btn.addEventListener("click", () => {
      playKeystrokeSound(false);
      state.studentProfile.heroId = hero.id;
      state.studentProfile.characterParts = null;
      state.studentProfile.avatarUrl = null;
      window.SurvivorEngine.setHero(hero.id);
      window.SurvivorEngine.setCharacterParts(null);
      window.SurvivorEngine.setCustomAvatar(null);
      saveCharacterSelection();
      renderCharacterSelector();
    });
    heroPresetGridEl.appendChild(btn);
  });

  // Render modular part pickers dynamically (only categories with > 1 option need a picker row)
  heroPartsRowsEl.innerHTML = "";
  const partRows = [
    { key: "base", category: "bases", label: "底座" },
    { key: "top", category: "tops", label: "上衣" },
    { key: "head", category: "heads", label: "头部" },
    { key: "hat", category: "hats", label: "帽子" }
  ];

  partRows.forEach(({ key, category, label }) => {
    const items = partsCatalog[category];
    if (!Array.isArray(items) || items.length <= 1) return;

    const row = document.createElement("div");
    row.className = "hero-part-row";

    const lbl = document.createElement("span");
    lbl.className = "hero-part-label";
    lbl.textContent = label;
    row.appendChild(lbl);

    items.forEach((part) => {
      const chip = document.createElement("button");
      chip.type = "button";
      const isActive = activeParts[key] === part.id;
      chip.className = isActive ? "hero-part-chip active" : "hero-part-chip";
      chip.textContent = part.name;
      chip.addEventListener("click", () => {
        playKeystrokeSound(false);
        const nextParts = { ...getResolvedActiveCharacterParts(), [key]: part.id };
        state.studentProfile.characterParts = nextParts;
        state.studentProfile.avatarUrl = null;
        window.SurvivorEngine.setCharacterParts(nextParts);
        window.SurvivorEngine.setCustomAvatar(null);
        saveCharacterSelection();
        renderCharacterSelector();
      });
      row.appendChild(chip);
    });

    heroPartsRowsEl.appendChild(row);
  });
}

function startSettingsHeroAnimation() {
  if (settingsPreviewRaf || !settingsHeroCanvas) return;
  let last = performance.now();
  function tick(ts) {
    const currentPage = state.history[state.history.length - 1];
    if (currentPage !== "page-settings") {
      settingsPreviewRaf = null;
      return;
    }
    const dt = Math.min(0.05, (ts - last) / 1000);
    last = ts;
    homePreviewTime += dt;
    window.SurvivorEngine.drawHeroPortrait(
      settingsHeroCanvas,
      state.studentProfile.heroId,
      homePreviewTime,
      true
    );
    settingsPreviewRaf = requestAnimationFrame(tick);
  }
  settingsPreviewRaf = requestAnimationFrame(tick);
}

function startHomeMainHeroAnimation() {
  if (homeMainHeroRaf || !homeMainHeroCanvas) return;
  let last = performance.now();
  function tick(ts) {
    const currentPage = state.history[state.history.length - 1];
    if (currentPage !== "page-home") {
      homeMainHeroRaf = null;
      return;
    }
    const dt = Math.min(0.05, (ts - last) / 1000);
    last = ts;
    homePreviewTime += dt;
    window.SurvivorEngine.drawHeroPortrait(
      homeMainHeroCanvas,
      state.studentProfile.heroId,
      homePreviewTime,
      false,
      undefined,
      { scaleDivisor: 64, yAnchor: 0.62, showShadow: false }
    );
    homeMainHeroRaf = requestAnimationFrame(tick);
  }
  homeMainHeroRaf = requestAnimationFrame(tick);
}

function startHomeHeroAnimation() {
  if (homePreviewRaf || !homeHeroCanvas) return;
  let last = performance.now();
  function tick(ts) {
    const currentPage = state.history[state.history.length - 1];
    if (currentPage !== "page-visual-mode") {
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

function syncTapFrenzyUI(active, timer = 0, bossHits = 0) {
  const isActive = Boolean(active) && !state.isGameOver && !state.isPaused;
  state.isTapFrenzy = isActive;
  if (survivorCanvas) {
    survivorCanvas.classList.toggle("tap-frenzy-active", isActive);
  }
  if (tapFrenzyBanner) {
    tapFrenzyBanner.classList.toggle("hidden", !isActive);
  }
  if (isActive) {
    if (document.activeElement === mobileInput) mobileInput.blur();
    if (tapFrenzyTimerEl) tapFrenzyTimerEl.textContent = `${Math.max(0, timer).toFixed(1)}s`;
    if (tapFrenzyHitsEl) tapFrenzyHitsEl.textContent = `已命中 Boss ${bossHits} 下`;
  }
}

// =========================================================================
// Initialize Survivor Engine & Read Optional Backend Query Params
// =========================================================================
window.SurvivorEngine.init(survivorCanvas, {
  onHudUpdate({
    hp,
    maxHp,
    kills,
    wave,
    stage = wave,
    isBossStage = false,
    stageRemaining = 0,
    tapFrenzyActive = false,
    tapFrenzyTimer = 0,
    bossTapHits = 0,
    shotgunTimer = 0,
    freezeTimer = 0
  }) {
    state.currentStage = stage;
    if (state.tutorialActive) {
      hudWaveText.textContent = "STAGE 1 · 教学";
    } else if (isBossStage) {
      hudWaveText.textContent = `STAGE ${stage} · BOSS`;
    } else {
      hudWaveText.textContent = `STAGE ${stage} · 剩 ${stageRemaining}`;
    }
    if (hudWavePill) {
      const fireTier = stage >= 10 || isBossStage ? 3 : stage >= 5 ? 2 : 1;
      hudWavePill.classList.toggle("fire-tier-2", fireTier === 2);
      hudWavePill.classList.toggle("fire-tier-3", fireTier === 3);
    }
    hudHp.textContent = "♥".repeat(hp) + "♡".repeat(Math.max(0, maxHp - hp));
    hudKills.textContent = String(kills);

    syncTapFrenzyUI(tapFrenzyActive, tapFrenzyTimer, bossTapHits);

    if (hudShotgun) {
      hudShotgun.classList.toggle("hidden", shotgunTimer <= 0);
      if (shotgunTimer > 0) {
        hudShotgun.textContent = `散弹 ${shotgunTimer.toFixed(1)}s`;
      }
    }
    if (hudFreeze) {
      hudFreeze.classList.toggle("hidden", freezeTimer <= 0);
      if (freezeTimer > 0) {
        hudFreeze.textContent = `❄️ ${freezeTimer.toFixed(1)}s`;
      }
    }
  },
  onStageChange({ stage }) {
    state.currentStage = stage;
    syncTapFrenzyUI(false);
    updateDividerUI();
  },
  onBgChange({ bgId }) {
    if (bgId) {
      AmbientSfxPlayer.setScene(bgId);
    }
  },
  onStageIntro({ stage, isBoss, bossName, totalCount, eliteCount }) {
    state.currentStage = stage;
    syncTapFrenzyUI(false);
    updateDividerUI();

    // If a question transition was queued (or player just killed the final enemy of the stage),
    // hold loading/speaking the next word until this Stage Intro Banner finishes!
    if (nextQuestionTimerId) {
      clearTimeout(nextQuestionTimerId);
      nextQuestionTimerId = null;
      state.pendingNextQuestionAfterStageIntro = true;
    } else if (state.isTransitioning) {
      state.pendingNextQuestionAfterStageIntro = true;
    }
    stopSpeech();
    // Pre-warm the new stage's upcoming 3 words while the Stage Banner plays so first word has 0ms audio latency
    prefetchNextQuestionAudio();

    showStageBanner(stage, {
      isBoss,
      bossName,
      totalCount,
      eliteCount,
      durationMs: isBoss ? 2100 : 1750,
      onComplete: () => {
        if (!state.isGameOver && state.history[state.history.length - 1] === "page-game") {
          window.SurvivorEngine.releaseStageIntro();
          syncBgmPlayback();
          if (state.pendingNextQuestionAfterStageIntro) {
            state.pendingNextQuestionAfterStageIntro = false;
            advanceToNextQuestion();
          }
        }
      }
    });
  },
  onArmorBreak() {
    playArmorBreakSound();
  },
  onBossHit() {
    playBossHitSound();
  },
  onBossKnockdown({ duration }) {
    playBossKnockdownSound();
    syncTapFrenzyUI(true, duration, 0);
  },
  onTapFrenzyEnd() {
    syncTapFrenzyUI(false);
  },
  onTapFire({ target }) {
    playTapFireSound(target);
  },
  onBossDefeat({ kills }) {
    syncTapFrenzyUI(false);
    playBossDefeatSound();
    updateBestKillsIfHigher(kills);
  },
  onKill({ kills, isCrit, skipKillSfx }) {
    if (!skipKillSfx) {
      playZombieHitSound(isCrit);
    }
    updateBestKillsIfHigher(kills);
  },
  onSupplyReveal(kind) {
    playSupplyRevealSound(kind);
  },
  onSupplyPickup(kind) {
    playSupplyPickupSound(kind);
  },
  onBomberFlyby() {
    playBomberFlybySound();
  },
  onAirstrikeExplosion() {
    playExplosionSound();
  },
  onDamage() {
    playDamageSound();
  },
  onLayoutUpdate(metrics) {
    if (pageGameEl && metrics && typeof metrics.safeTypingBottom === "number") {
      pageGameEl.style.setProperty("--above-road-limit", `${metrics.safeTypingBottom}px`);
      centerActiveSlot(true);
    }
  },
  onGameOver({ kills, wave }) {
    handleGameOver(kills, wave);
  }
});

// Auto-apply saved character or student character passed via URL params
// Supports ?studentId=...&hero=tumbler_farmer&base=t_base_002&top=t_top_001&head=t_head_000&hat=t_hat_001&avatar=...
(function readInitialStudentParams() {
  try {
    const savedChar = loadSavedCharacterSelection();
    const params = new URLSearchParams(window.location.search);
    const profile = {};
    if (savedChar) {
      if (savedChar.heroId) profile.heroId = savedChar.heroId;
      if (savedChar.characterParts) profile.characterParts = savedChar.characterParts;
    }
    if (params.get("studentId")) profile.studentId = params.get("studentId");
    if (params.get("studentName")) profile.name = params.get("studentName");
    if (params.get("hero")) {
      profile.heroId = params.get("hero");
      profile.characterParts = null;
    }
    const urlParts = {};
    if (params.get("base")) urlParts.base = params.get("base");
    if (params.get("top")) urlParts.top = params.get("top");
    if (params.get("head")) urlParts.head = params.get("head");
    if (params.get("hat")) urlParts.hat = params.get("hat");
    if (Object.keys(urlParts).length > 0) {
      profile.characterParts = { ...(profile.characterParts || {}), ...urlParts };
    }
    if (params.get("avatar")) profile.avatarUrl = params.get("avatar");
    applyStudentProfile(profile);
  } catch (_) {
    applyStudentProfile({});
  }
})();

// =========================================================================
// Interactive Spotlight Onboarding Tutorial ("外暗内亮" + Per-Mode Guidance)
// =========================================================================
function getTutorialStepsForMode(mode = state.currentMode, visualMode = state.visualMode) {
  const table = visualMode === "original" ? ORIGINAL_TUTORIAL_STEP_FLOW : TUTORIAL_STEP_FLOW;
  return table[mode] || table[1];
}

function getCurrentTutorialStepId() {
  if (!state.tutorialActive) return null;
  const steps = getTutorialStepsForMode(state.currentMode);
  return steps[state.tutorialStep] || null;
}

function isTutorialInteractiveStep() {
  const stepId = getCurrentTutorialStepId();
  return stepId === "audio" || stepId === "rush" || stepId === "practice";
}

function getTutorialLockedMode4Index() {
  if (!state.tutorialActive || state.currentMode !== 4 || !state.currentQuestion) return -1;
  const stepId = getCurrentTutorialStepId();
  if (stepId === "rush") {
    return state.mode4Options.findIndex((opt) => opt && opt.en !== state.currentQuestion.en);
  }
  if (stepId === "practice") {
    return state.mode4Options.findIndex((opt) => opt && opt.en === TUTORIAL_WORD.en);
  }
  return -1;
}

function applyMode4TutorialBlurLock(targetIdx) {
  choiceCards.forEach((card, index) => {
    const isDimmed = targetIdx >= 0 && index !== targetIdx;
    card.classList.toggle("tutorial-dimmed", isDimmed);
    card.setAttribute("aria-disabled", isDimmed ? "true" : "false");
  });
}

function clearTutorialVisualHighlights() {
  choiceCards.forEach((c) => {
    c.classList.remove("tutorial-target", "tutorial-wrong-target", "tutorial-dimmed");
    c.removeAttribute("aria-disabled");
    const playBtn = c.querySelector(".play-choice-btn");
    if (playBtn) playBtn.classList.remove("tutorial-audio-pulse");
  });
  if (btnInlineReplay) btnInlineReplay.classList.remove("tutorial-audio-pulse");
  if (btnReplayAudio) btnReplayAudio.classList.remove("tutorial-audio-pulse");
}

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
  const cardW = tutorialCard.offsetWidth || Math.min(360, pageRect.width - 24);
  const cardH = tutorialCard.offsetHeight || 156;
  let cardLeft = left + width / 2 - cardW / 2;
  cardLeft = Math.max(12, Math.min(pageRect.width - cardW - 12, cardLeft));

  let cardTop;
  if (cardPlacement === "top-center") {
    cardLeft = Math.max(12, Math.min(pageRect.width - cardW - 12, (pageRect.width - cardW) / 2));
    cardTop = Math.max(8, top + 8);
  } else if (cardPlacement === "bottom-center") {
    cardLeft = Math.max(12, Math.min(pageRect.width - cardW - 12, (pageRect.width - cardW) / 2));
    cardTop = Math.max(12, pageRect.height - cardH - 16);
  } else if (cardPlacement === "above") {
    cardTop = top - cardH - 14;
    // Flip cleanly below when there isn't enough room above (e.g. full-screen top practice panel)
    if (cardTop < 12) {
      cardTop = Math.min(pageRect.height - cardH - 12, top + height + 16);
    }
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

function getRushInteractiveArenaRect() {
  const pageRect = pageGameEl.getBoundingClientRect();
  const stageRect = stageViewport ? stageViewport.getBoundingClientRect() : survivorCanvas.getBoundingClientRect();
  const panelRect = practicePanel.getBoundingClientRect();
  const left = Math.min(stageRect.left, panelRect.left) - pageRect.left - 3;
  const right = Math.max(stageRect.right, panelRect.right) - pageRect.left + 3;
  const top = Math.min(stageRect.top, panelRect.top) - pageRect.top - 3;
  const bottom = Math.max(stageRect.bottom, panelRect.bottom) - pageRect.top + 3;
  return {
    left,
    top,
    width: right - left,
    height: bottom - top
  };
}

function getRushCardPlacement() {
  return document.body.classList.contains("fullscreen-zombie-game") ? "bottom-center" : "top-center";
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
  state.tutorialAudioTested = false;
  state.tutorialRushTriggered = false;
  tutorialOverlay.classList.remove("hidden");
  btnPause.classList.add("hidden");
  renderTutorialStep();
}

// =========================================================================
// Active Play Duration Timer & Start 3-2-1-GO Countdown
// =========================================================================
function updateTimerDisplay() {
  if (!dividerTimer) return;
  if (state.visualMode === "original") {
    const remainingMs = Math.max(0, ORIGINAL_COUNTDOWN_MS - state.elapsedMs);
    const remainingSec = Math.ceil(remainingMs / 1000);
    const label = `⏱ ${formatDuration(remainingSec)}`;
    dividerTimer.textContent = label;
    dividerTimer.classList.toggle("is-urgent", remainingSec > 0 && remainingSec <= 30);
    if (hudTimer) hudTimer.textContent = label;
  } else {
    const label = `⏱ ${formatDuration(state.elapsedMs / 1000)}`;
    dividerTimer.textContent = label;
    dividerTimer.classList.remove("is-urgent");
    if (hudTimer) hudTimer.textContent = label;
  }
}

function startPlayTimerLoop() {
  stopPlayTimerLoop();
  lastTimerTick = performance.now();
  playTimerInterval = setInterval(() => {
    const now = performance.now();
    const dt = Math.min(1000, Math.max(0, now - lastTimerTick));
    lastTimerTick = now;

    const currentPage = state.history[state.history.length - 1];
    if (
      !document.hidden &&
      currentPage === "page-game" &&
      !state.isPaused &&
      !state.isGameOver &&
      !state.isCountingDown &&
      !state.isStageBannerOpen &&
      !state.tutorialActive
    ) {
      state.elapsedMs += dt;
      if (state.visualMode === "original" && state.elapsedMs >= ORIGINAL_COUNTDOWN_MS) {
        state.elapsedMs = ORIGINAL_COUNTDOWN_MS;
        updateTimerDisplay();
        playSuccessChime(true);
        handleGameOver(0, state.currentChunkId, true, false, true);
        return;
      }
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

// =========================================================================
// Big Stage Intro Banner + 3-Tier Procedural Canvas Fire FX Around Frame
// Stage 1-4: Small Fire | Stage 5-9: Medium Fire | Stage 10+: Big Inferno Fire
// =========================================================================
const StageBannerFX = {
  rafId: null,
  timerId: null,
  time: 0,
  lastTs: 0,
  fireTier: 1, // 1 = 小火, 2 = 中火, 3 = 大火
  sparks: [],
  onCompleteCb: null,

  getFireTierForStage(stage) {
    const s = Math.max(1, Math.floor(stage || 1));
    if (s >= 10) return 3;
    if (s >= 5) return 2;
    return 1;
  },

  initSparks(tier) {
    const count = tier === 3 ? 74 : tier === 2 ? 40 : 18;
    this.sparks = [];
    for (let i = 0; i < count; i++) {
      this.sparks.push({
        side: i % 4,
        pos: Math.random(),
        phase: Math.random(),
        speed: (tier === 3 ? 0.95 : tier === 2 ? 0.72 : 0.5) + Math.random() * 0.55,
        size: (tier === 3 ? 3.2 : tier === 2 ? 2.4 : 1.8) + Math.random() * 2.2,
        drift: (Math.random() - 0.5) * 26
      });
    }
  },

  renderFrame() {
    if (!stageFireCanvas || !overlayStageBanner || !stageBannerFrame) return;
    const overlayRect = overlayStageBanner.getBoundingClientRect();
    const frameRect = stageBannerFrame.getBoundingClientRect();
    if (overlayRect.width < 10 || overlayRect.height < 10) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = overlayRect.width;
    const H = overlayRect.height;
    if (stageFireCanvas.width !== Math.floor(W * dpr) || stageFireCanvas.height !== Math.floor(H * dpr)) {
      stageFireCanvas.width = Math.floor(W * dpr);
      stageFireCanvas.height = Math.floor(H * dpr);
    }

    const ctx = stageFireCanvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const fx = frameRect.left - overlayRect.left;
    const fy = frameRect.top - overlayRect.top;
    const fw = frameRect.width;
    const fh = frameRect.height;
    const cx = fx + fw / 2;
    const cy = fy + fh / 2;
    const tier = this.fireTier;
    const t = this.time;

    // Tier scaling: Small (1-4) -> Medium (5-9) -> Big Inferno (10+)
    const flameOutH = tier === 3 ? 66 : tier === 2 ? 38 : 20;
    const flameOutSide = tier === 3 ? 58 : tier === 2 ? 32 : 16;
    const glowSpread = tier === 3 ? 96 : tier === 2 ? 56 : 30;
    const speedBase = tier === 3 ? 13.5 : tier === 2 ? 10.2 : 7.5;

    ctx.save();

    // 1. Ambient fiery heat halo behind frame
    const haloR = Math.max(fw, fh) * 0.62 + glowSpread;
    const halo = ctx.createRadialGradient(cx, cy, Math.min(fw, fh) * 0.28, cx, cy, haloR);
    if (tier === 3) {
      halo.addColorStop(0, "rgba(250, 204, 21, 0.55)");
      halo.addColorStop(0.45, "rgba(239, 68, 68, 0.45)");
      halo.addColorStop(0.78, "rgba(249, 115, 22, 0.2)");
      halo.addColorStop(1, "rgba(239, 68, 68, 0)");
    } else if (tier === 2) {
      halo.addColorStop(0, "rgba(251, 146, 60, 0.42)");
      halo.addColorStop(0.58, "rgba(239, 68, 68, 0.24)");
      halo.addColorStop(1, "rgba(249, 115, 22, 0)");
    } else {
      halo.addColorStop(0, "rgba(251, 191, 36, 0.28)");
      halo.addColorStop(0.65, "rgba(249, 115, 22, 0.14)");
      halo.addColorStop(1, "rgba(249, 115, 22, 0)");
    }
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
    ctx.fill();

    // Helper: draw animated flame tongues along top/bottom edge of the Stage Frame
    const drawEdgeFlamesHorizontal = (edgeY, dir, maxH, color, spd, phaseOff, densityScale) => {
      const count = Math.max(8, Math.floor((fw / (tier === 1 ? 36 : 24)) * densityScale));
      const segW = fw / count;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(fx + 6, edgeY);
      for (let i = 0; i < count; i++) {
        const x0 = fx + i * segW;
        const xMid = x0 + segW * 0.5;
        const x1 = x0 + segW;
        // For Tier 1 (small fire), accent corners & subtle side flickers
        const normPos = (i + 0.5) / count;
        const cornerBoost = tier === 1 ? 0.52 + 0.72 * Math.abs(normPos - 0.5) * 2 : 1.0;
        const wave =
          0.5 +
          0.32 * Math.sin(t * spd + i * 1.9 + phaseOff) +
          0.18 * Math.cos(t * (spd * 1.35) - i * 2.5 + phaseOff);
        const peak = maxH * wave * cornerBoost;
        const sway = Math.sin(t * (spd * 0.85) + i * 2.2 + phaseOff) * (segW * 0.28);
        ctx.quadraticCurveTo(xMid + sway, edgeY + dir * peak, x1, edgeY + dir * (peak * 0.14));
      }
      ctx.lineTo(fx + fw - 6, edgeY);
      ctx.closePath();
      ctx.fill();
    };

    // Helper: draw animated flame tongues along left/right edge of the Stage Frame
    const drawEdgeFlamesVertical = (edgeX, dir, maxW, color, spd, phaseOff, densityScale) => {
      const count = Math.max(5, Math.floor((fh / (tier === 1 ? 32 : 22)) * densityScale));
      const segH = fh / count;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(edgeX, fy + 6);
      for (let i = 0; i < count; i++) {
        const y0 = fy + i * segH;
        const yMid = y0 + segH * 0.5;
        const y1 = y0 + segH;
        const wave =
          0.52 +
          0.3 * Math.sin(t * spd + i * 2.1 + phaseOff) +
          0.18 * Math.cos(t * (spd * 1.3) - i * 2.3 + phaseOff);
        const peak = maxW * wave;
        // Flames naturally curl slightly upward!
        const upwardCurl = -Math.min(18, peak * 0.34);
        ctx.quadraticCurveTo(edgeX + dir * peak, yMid + upwardCurl, edgeX + dir * (peak * 0.14), y1);
      }
      ctx.lineTo(edgeX, fy + fh - 6);
      ctx.closePath();
      ctx.fill();
    };

    // 2. Outer Crimson/Red Flame Layer
    const outerColor = tier === 3 ? "rgba(220, 38, 38, 0.92)" : tier === 2 ? "rgba(234, 88, 12, 0.86)" : "rgba(249, 115, 22, 0.78)";
    drawEdgeFlamesHorizontal(fy + 3, -1, flameOutH, outerColor, speedBase, 0, 1);
    drawEdgeFlamesHorizontal(fy + fh - 3, 1, flameOutH * 0.62, outerColor, speedBase * 0.92, 1.5, 1);
    drawEdgeFlamesVertical(fx + 3, -1, flameOutSide, outerColor, speedBase * 1.05, 2.4, 1);
    drawEdgeFlamesVertical(fx + fw - 3, 1, flameOutSide, outerColor, speedBase * 1.02, 3.8, 1);

    // 3. Mid Bright Orange-Gold Flame Layer
    const midColor = tier === 3 ? "rgba(249, 115, 22, 0.9)" : tier === 2 ? "rgba(251, 146, 60, 0.84)" : "rgba(251, 191, 36, 0.75)";
    drawEdgeFlamesHorizontal(fy + 3, -1, flameOutH * 0.68, midColor, speedBase * 1.24, 0.9, 1.15);
    drawEdgeFlamesHorizontal(fy + fh - 3, 1, flameOutH * 0.42, midColor, speedBase * 1.15, 2.1, 1.1);
    drawEdgeFlamesVertical(fx + 3, -1, flameOutSide * 0.68, midColor, speedBase * 1.22, 3.2, 1.1);
    drawEdgeFlamesVertical(fx + fw - 3, 1, flameOutSide * 0.68, midColor, speedBase * 1.2, 4.4, 1.1);

    // 4. Inner White-Hot Yellow Core (Medium & Big Fire)
    if (tier >= 2) {
      const coreColor = tier === 3 ? "rgba(254, 249, 195, 0.92)" : "rgba(254, 240, 138, 0.78)";
      drawEdgeFlamesHorizontal(fy + 3, -1, flameOutH * 0.4, coreColor, speedBase * 1.48, 1.7, 1.25);
      drawEdgeFlamesVertical(fx + 3, -1, flameOutSide * 0.42, coreColor, speedBase * 1.42, 0.4, 1.15);
      drawEdgeFlamesVertical(fx + fw - 3, 1, flameOutSide * 0.42, coreColor, speedBase * 1.45, 2.9, 1.15);
    }

    // 5. Rising Glowing Ember Sparks around the Stage Frame
    for (let i = 0; i < this.sparks.length; i++) {
      const sp = this.sparks[i];
      const life = (t * sp.speed + sp.phase) % 1;
      const alpha = Math.sin(life * Math.PI);
      const travel = life * (tier === 3 ? 115 : tier === 2 ? 72 : 42);
      let sx;
      let sy;
      if (sp.side === 0) {
        sx = fx + sp.pos * fw + Math.sin(life * 5 + i) * sp.drift * 0.5;
        sy = fy - travel;
      } else if (sp.side === 1) {
        sx = fx - travel * 0.85;
        sy = fy + sp.pos * fh - life * 34;
      } else if (sp.side === 2) {
        sx = fx + fw + travel * 0.85;
        sy = fy + sp.pos * fh - life * 34;
      } else {
        sx = fx + sp.pos * fw + Math.cos(life * 4 + i) * sp.drift * 0.4;
        sy = fy + fh + travel * 0.45;
      }

      ctx.fillStyle =
        i % 3 === 0
          ? `rgba(254, 249, 195, ${0.95 * alpha})`
          : i % 3 === 1
          ? `rgba(250, 204, 21, ${0.9 * alpha})`
          : `rgba(249, 115, 22, ${0.88 * alpha})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sp.size * (1 - life * 0.45), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  },

  start(stage, options = {}) {
    this.stop();
    if (!overlayStageBanner || !stageBannerFrame) {
      if (typeof options.onComplete === "function") options.onComplete();
      return;
    }

    const safeStage = Math.max(1, Math.floor(stage || 1));
    const slot = ((safeStage - 1) % 10) + 1;
    const isBoss = Boolean(options.isBoss || slot === 10);
    const diffCfg = getActiveDifficultyConfig();

    this.fireTier = this.getFireTierForStage(safeStage);
    this.time = 0;
    this.lastTs = performance.now();
    this.onCompleteCb = typeof options.onComplete === "function" ? options.onComplete : null;
    this.initSparks(this.fireTier);

    // Apply per-stage unique frame theme class (stage-theme-1 .. stage-theme-10)
    for (let i = 1; i <= 10; i++) {
      stageBannerFrame.classList.remove(`stage-theme-${i}`);
    }
    stageBannerFrame.classList.add(`stage-theme-${slot}`);

    // Retrigger crisp pop-in animation
    stageBannerFrame.style.animation = "none";
    stageBannerFrame.offsetHeight;
    stageBannerFrame.style.animation = "";

    if (stageBannerCrown) {
      stageBannerCrown.classList.toggle("hidden", !isBoss);
    }
    if (stageBannerDiffIcon) {
      stageBannerDiffIcon.innerHTML = getZombieHeadSvg(diffCfg.id);
    }
    if (stageBannerKickerText) {
      stageBannerKickerText.textContent = isBoss
        ? `WARNING · ${diffCfg.fullLabel}`
        : `${diffCfg.fullLabel}`;
    }
    if (stageBannerTitle) {
      stageBannerTitle.textContent = `STAGE ${safeStage}`;
    }
    if (stageBannerSub) {
      if (isBoss) {
        stageBannerSub.textContent = options.bossName
          ? `⚠️ BOSS「${options.bossName}」来袭！`
          : "⚠️ 终极 BOSS 来袭！";
      } else if (options.eliteCount > 0) {
        stageBannerSub.textContent = `消灭 ${options.totalCount} 只僵尸 · 含 ${options.eliteCount} 只精英`;
      } else if (options.totalCount > 0) {
        stageBannerSub.textContent = `消灭 ${options.totalCount} 只僵尸 · 守住防线`;
      } else {
        stageBannerSub.textContent = "守住防线 · 消灭尸潮";
      }
    }

    state.isStageBannerOpen = true;
    overlayStageBanner.classList.remove("hidden");
    btnPause.classList.add("hidden");
    playStageBannerSound(safeStage, isBoss);

    const tick = (ts) => {
      if (!state.isStageBannerOpen) {
        this.rafId = null;
        return;
      }
      const dt = Math.min(0.05, Math.max(0, (ts - this.lastTs) / 1000));
      this.lastTs = ts;
      this.time += dt;
      this.renderFrame();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);

    const durationMs = options.durationMs || (isBoss ? 2100 : 1650);
    this.timerId = setTimeout(() => {
      const cb = this.onCompleteCb;
      this.stop();
      lastTimerTick = performance.now();
      const currentPage = state.history[state.history.length - 1];
      if (
        currentPage === "page-game" &&
        state.visualMode === "game" &&
        !state.isGameOver &&
        !state.isCountingDown &&
        !state.tutorialActive
      ) {
        btnPause.classList.remove("hidden");
      }
      if (typeof cb === "function") cb();
    }, durationMs);
  },

  stop() {
    state.isStageBannerOpen = false;
    this.onCompleteCb = null;
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (overlayStageBanner) {
      overlayStageBanner.classList.add("hidden");
    }
  }
};

function showStageBanner(stage, options = {}) {
  StageBannerFX.start(stage, options);
}

function cancelStageBanner() {
  StageBannerFX.stop();
}

function cancelCountdown() {
  cancelStageBanner();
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

function runStartCountdown(onComplete, options = {}) {
  cancelCountdown();
  const showStageOneIntro = Boolean(options.showStageIntro) && state.visualMode === "game";

  const launchNumbers = () => {
    state.isCountingDown = true;
    overlayCountdown.classList.remove("hidden");
    btnPause.classList.add("hidden");

    showCountdownStep("3", "准备开始", false);
    countdownTimers.push(setTimeout(() => showCountdownStep("2", "集中注意力", false), 620));
    countdownTimers.push(setTimeout(() => showCountdownStep("1", "即将开始", false), 1240));
    countdownTimers.push(
      setTimeout(
        () => showCountdownStep("GO!", state.visualMode === "original" ? "开始练习!" : "开始作战!", true),
        1860
      )
    );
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
      }, 2200)
    );
  };

  if (showStageOneIntro) {
    const stage1Cfg = window.SurvivorEngine?.getStageConfig
      ? window.SurvivorEngine.getStageConfig(1, getActiveDifficultyConfig())
      : { totalCount: 5, eliteCount: 0, isBoss: false };
    showStageBanner(1, {
      isBoss: false,
      totalCount: stage1Cfg.totalCount,
      eliteCount: stage1Cfg.eliteCount,
      durationMs: 1550,
      onComplete: launchNumbers
    });
  } else {
    launchNumbers();
  }
}

function endTutorial(completed = true) {
  const isOriginal = state.visualMode === "original";
  state.tutorialActive = false;
  state.tutorialAudioTested = false;
  state.tutorialRushTriggered = false;
  tutorialOverlay.classList.add("hidden");
  tutorialOverlay.classList.remove("interactive-step", "rush-interactive-step");
  clearTutorialVisualHighlights();
  markTutorialCompleted(state.currentMode, state.visualMode);

  if (isOriginal) {
    window.SurvivorEngine.stop();
    if (!completed) {
      loadQuestion(null, { silent: true });
    }
    runStartCountdown(() => {
      if (completed) {
        advanceToNextQuestion();
      } else {
        replayCurrentQuestionAudio();
      }
    });
    return;
  }

  window.SurvivorEngine.holdForCountdown();

  if (!completed) {
    loadQuestion(null, { silent: true });
  }

  runStartCountdown(
    () => {
      window.SurvivorEngine.beginLiveWave();
      if (completed) {
        advanceToNextQuestion();
      } else {
        replayCurrentQuestionAudio();
      }
    },
    { showStageIntro: true }
  );
}

function advanceTutorialStep() {
  if (!state.tutorialActive) return;
  const steps = getTutorialStepsForMode(state.currentMode);
  const nextIdx = state.tutorialStep + 1;
  if (nextIdx >= steps.length) {
    endTutorial(true);
    return;
  }
  const nextStepId = steps[nextIdx];
  if (nextStepId === "audio") {
    state.tutorialAudioTested = false;
  } else if (nextStepId === "rush") {
    state.tutorialRushTriggered = false;
  }
  state.tutorialStep = nextIdx;
  if (nextStepId === "practice") {
    loadQuestion(TUTORIAL_WORD);
  }
  renderTutorialStep();
}

function getTutorialAudioSpotlightConfig() {
  if (state.currentMode === 1 && btnInlineReplay && !btnInlineReplay.classList.contains("hidden")) {
    return { rect: getElementRectInGamePage(btnInlineReplay, 12, 8), radius: 999, placement: "above" };
  }
  if (state.currentMode === 3 && btnReplayAudio && !btnReplayAudio.classList.contains("hidden")) {
    return { rect: getElementRectInGamePage(btnReplayAudio, 12, 12), radius: 999, placement: "above" };
  }
  return { rect: getElementRectInGamePage(practicePanel, 4, 4), radius: 16, placement: "above" };
}

function syncTutorialAudioStepUI(nudgeMessage = null) {
  if (!state.tutorialActive || getCurrentTutorialStepId() !== "audio") return;

  clearTutorialVisualHighlights();
  const mode = state.currentMode;
  const stepNum = state.tutorialStep + 1;
  const isOriginal = state.visualMode === "original";

  if (mode === 1) {
    if (btnInlineReplay) btnInlineReplay.classList.add("tutorial-audio-pulse");
    tutorialTitle.textContent = `${stepNum}. 点击「听发音」重播单词`;
    if (!state.tutorialAudioTested) {
      tutorialDesc.innerHTML =
        "点击高亮的<strong>「听发音」</strong>按钮（或点击中文词 / 按键盘 <strong>Tab</strong> 键），即可随时反复听英文发音！先点一次听听看吧。";
      tutorialActionRow.innerHTML = nudgeMessage
        ? `<span class="tutorial-live-badge">💡 ${nudgeMessage}</span>`
        : '<span class="tutorial-live-badge">🔊 请点击高亮的「听发音」按钮试听</span>';
    } else {
      tutorialDesc.innerHTML =
        "听到了吗！在<strong>译文+朗读</strong>模式中，不确定读音时随时点<strong>「听发音」</strong>或按 <strong>Tab</strong> 就能重播。";
      tutorialActionRow.innerHTML =
        '<span class="tutorial-live-badge is-done">✅ 已体验听发音（可再点重听）</span>' +
        '<button id="btn-tutorial-next" class="primary-btn small-btn" type="button">下一步 →</button>';
    }
  } else if (mode === 3) {
    if (btnReplayAudio) btnReplayAudio.classList.add("tutorial-audio-pulse");
    tutorialTitle.textContent = `${stepNum}. 盲听模式：点击大喇叭听发音`;
    if (!state.tutorialAudioTested) {
      tutorialDesc.innerHTML =
        "<strong>纯听发音模式</strong>不会显示中文！请点击高亮的<strong>大喇叭按钮</strong>（或按键盘 <strong>Tab</strong> 键）听英文发音，再盲听拼写。先点一次听听看！";
      tutorialActionRow.innerHTML = nudgeMessage
        ? `<span class="tutorial-live-badge">💡 ${nudgeMessage}</span>`
        : '<span class="tutorial-live-badge">🔊 请点击高亮的大喇叭按钮试听发音</span>';
    } else {
      tutorialDesc.innerHTML =
        "听清楚了吗！盲听时没听清别着急，随时点<strong>大喇叭</strong>或按 <strong>Tab</strong> 就能无限次重播发音。";
      tutorialActionRow.innerHTML =
        '<span class="tutorial-live-badge is-done">✅ 已体验重播发音（可再点重听）</span>' +
        '<button id="btn-tutorial-next" class="primary-btn small-btn" type="button">下一步 →</button>';
    }
  } else if (mode === 4) {
    choiceCards.forEach((card) => {
      const playBtn = card.querySelector(".play-choice-btn");
      if (playBtn) playBtn.classList.add("tutorial-audio-pulse");
    });
    if (btnInlineReplay) btnInlineReplay.classList.add("tutorial-audio-pulse");
    tutorialTitle.textContent = `${stepNum}. 听音 4 选 1：试听并选中选项`;
    if (!state.tutorialAudioTested) {
      tutorialDesc.innerHTML =
        "在<strong>听音 4 选 1</strong> 模式中，点卡片上的<strong>喇叭按钮 🔊</strong>，或直接按键盘 <strong>1–4</strong>（也可 <strong>← / →</strong>）即可试听并选中选项！先试听一个选项吧。";
      tutorialActionRow.innerHTML = nudgeMessage
        ? `<span class="tutorial-live-badge">💡 ${nudgeMessage}</span>`
        : '<span class="tutorial-live-badge">🔊 按键盘 1–4 或点击喇叭按钮试听发音</span>';
    } else {
      const submitPhrase = isOriginal ? "直接提交答案" : "直接提交开火";
      tutorialDesc.innerHTML =
        `太棒了！键盘全程不用鼠标：按 <strong>1–4</strong> 听音并选中卡片，确认答案后按 <strong>空格 / Enter</strong> 即可${submitPhrase}（也可点击下方数字按钮）！`;
      tutorialActionRow.innerHTML =
        '<span class="tutorial-live-badge is-done">✅ 已体验试听（按 1–4 选卡 · 空格/Enter 提交）</span>' +
        '<button id="btn-tutorial-next" class="primary-btn small-btn" type="button">下一步 →</button>';
    }
  }

  const nextBtn = document.getElementById("btn-tutorial-next");
  if (nextBtn) {
    nextBtn.onclick = () => {
      playKeystrokeSound(false);
      advanceTutorialStep();
    };
  }
}

function triggerTutorialAudioExperience() {
  if (!state.tutorialActive || getCurrentTutorialStepId() !== "audio") return;
  const wasTested = state.tutorialAudioTested;
  state.tutorialAudioTested = true;
  if (!wasTested) {
    syncTutorialAudioStepUI();
    requestAnimationFrame(() => {
      const cfg = getTutorialAudioSpotlightConfig();
      positionSpotlightBox(cfg.rect, cfg.radius, cfg.placement);
    });
  }
}

function syncTutorialRushStepUI(nudgeMessage = null) {
  if (!state.tutorialActive || getCurrentTutorialStepId() !== "rush") return;

  clearTutorialVisualHighlights();

  let suggestedWrongNum = 1;
  if (state.currentMode === 4 && state.currentQuestion) {
    const wrongIdx = getTutorialLockedMode4Index();
    if (wrongIdx >= 0) {
      suggestedWrongNum = wrongIdx + 1;
      choiceCards[wrongIdx].classList.add("tutorial-wrong-target");
      applyMode4TutorialBlurLock(wrongIdx);
    }
  }

  const expectedChar = (state.slotElements[0]?.dataset.expected || "c").toUpperCase();
  const sampleWrongChar = expectedChar === "X" ? "Z" : "X";

  if (!state.tutorialRushTriggered) {
    tutorialTitle.textContent = "4. 试试看！按错会让僵尸暴走";
    if (state.currentMode === 4) {
      tutorialDesc.innerHTML =
        `现在故意选错下方<strong>红色高亮的错误卡片（数字 ${suggestedWrongNum}）</strong>：直接点击数字 ${suggestedWrongNum}，或按键盘 <strong>${suggestedWrongNum}</strong> 选中后再按 <strong>空格 / Enter</strong> 提交，看看僵尸会怎样冲向防线！`;
      tutorialActionRow.innerHTML = nudgeMessage
        ? `<span class="tutorial-live-badge">💡 ${nudgeMessage}</span>`
        : `<span class="tutorial-live-badge is-danger">⚠️ 点击数字 ${suggestedWrongNum}，或按 ${suggestedWrongNum} → 空格/Enter 触发暴走</span>`;
    } else {
      tutorialDesc.innerHTML =
        `现在故意按一个<strong>错误字母</strong>（如按键盘 <strong>${sampleWrongChar}</strong>，不要按 ${expectedChar}），亲眼看看打错字时僵尸会怎样暴走！（触屏轻点下方轨道呼出键盘）`;
      tutorialActionRow.innerHTML = nudgeMessage
        ? `<span class="tutorial-live-badge">💡 ${nudgeMessage}</span>`
        : `<span class="tutorial-live-badge is-danger">⚠️ 请按任意错误字母（如 ${sampleWrongChar}）触发暴走</span>`;
    }
  } else {
    tutorialTitle.textContent = "4. 看到了吗！僵尸暴走加速冲过来了";
    tutorialDesc.innerHTML =
      "答错字母或选错发音时，僵尸头顶会冒出红色 <strong>【!】</strong> 并立刻<strong>暴走加速冲刺</strong>！稳住准确率才能守住防线。";
    tutorialActionRow.innerHTML =
      '<span class="tutorial-live-badge is-done">✅ 已体验暴走（可再按错重试）</span>' +
      '<button id="btn-tutorial-next" class="primary-btn small-btn" type="button">明白了，下一步 →</button>';
    document.getElementById("btn-tutorial-next").onclick = () => {
      playKeystrokeSound(false);
      advanceFromTutorialRushStep();
    };
  }
}

function triggerTutorialRushExperience() {
  if (!state.tutorialActive || getCurrentTutorialStepId() !== "rush") return;
  state.tutorialRushTriggered = true;
  if (state.visualMode === "game") {
    window.SurvivorEngine.triggerTutorialRushSurge();
  }
  syncTutorialRushStepUI();
  requestAnimationFrame(() => {
    positionSpotlightBox(getRushInteractiveArenaRect(), 16, getRushCardPlacement());
  });
}

function advanceFromTutorialRushStep() {
  if (document.activeElement === mobileInput) mobileInput.blur();
  clearTutorialVisualHighlights();
  window.SurvivorEngine.resetTutorialZombie();
  advanceTutorialStep();
}

function renderTutorialStep() {
  if (!state.tutorialActive) return;
  const isOriginal = state.visualMode === "original";
  const steps = getTutorialStepsForMode(state.currentMode, state.visualMode);
  const stepIdx = state.tutorialStep;
  const stepNum = stepIdx + 1;
  const stepId = steps[stepIdx];
  const modeShort = MODE_SHORT_NAMES[state.currentMode] || `模式 ${state.currentMode}`;
  const prefixLabel = isOriginal ? "简洁教程" : "新手教程";
  tutorialStepBadge.textContent = `${prefixLabel}（${modeShort}）${stepNum} / ${steps.length}`;

  if (stepId === "orig_timer") {
    // Minimalist Step 1: 5-Minute Focus Timer & Anytime Finish
    tutorialOverlay.classList.remove("interactive-step", "rush-interactive-step");
    clearTutorialVisualHighlights();
    if (!state.currentQuestion || state.currentQuestion.en !== TUTORIAL_WORD.en) {
      loadQuestion(TUTORIAL_WORD, { silent: true });
    }
    tutorialTitle.textContent = `${stepNum}. 5 分钟专注计时与随时结束`;
    tutorialDesc.innerHTML =
      "<strong>简洁模式</strong>没有游戏画面干扰，提供 <strong>5 分钟倒计时</strong> 纯净听写训练。想提前结束并查看结算与错题，可随时点击右上角<strong>「结束练习」</strong>按钮！";
    tutorialActionRow.innerHTML =
      '<button id="btn-tutorial-next" class="primary-btn small-btn" type="button">下一步 →</button>';
    document.getElementById("btn-tutorial-next").onclick = () => {
      playKeystrokeSound(false);
      advanceTutorialStep();
    };
    const dividerEl = document.querySelector(".practice-divider") || dividerTimer;
    requestAnimationFrame(() => {
      positionSpotlightBox(getElementRectInGamePage(dividerEl, 10, 8), 14, "below");
    });
  } else if (stepId === "hp") {
    // Step 1 (Zombie): Character Health & Defense Line
    tutorialOverlay.classList.remove("interactive-step", "rush-interactive-step");
    clearTutorialVisualHighlights();
    window.SurvivorEngine.resetTutorialZombie();
    tutorialTitle.textContent = `${stepNum}. 看准角色生命值`;
    tutorialDesc.innerHTML =
      "这里是你的<strong>生命值（♥♥♥）</strong>。僵尸一旦冲过左侧的<strong>黄黑防线</strong>就会扣 1 颗心，红心归零即防线失守！";
    tutorialActionRow.innerHTML =
      '<button id="btn-tutorial-next" class="primary-btn small-btn" type="button">下一步 →</button>';
    document.getElementById("btn-tutorial-next").onclick = () => {
      playKeystrokeSound(false);
      advanceTutorialStep();
    };
    requestAnimationFrame(() => {
      positionSpotlightBox(getElementRectInGamePage(hudHp, 10, 7), 999, "below");
    });
  } else if (stepId === "zombie") {
    // Step 2 (Zombie): Zombie Appearance & Lock-on Target
    tutorialOverlay.classList.remove("interactive-step", "rush-interactive-step");
    clearTutorialVisualHighlights();
    window.SurvivorEngine.resetTutorialZombie();
    tutorialTitle.textContent = `${stepNum}. 僵尸的出现与逼近`;
    tutorialDesc.innerHTML =
      "僵尸会从画面右侧不断出现并向防线逼近。身上带有<strong>黄色瞄准圈</strong>的，就是主角优先锁定的最近目标！";
    tutorialActionRow.innerHTML =
      '<button id="btn-tutorial-next" class="primary-btn small-btn" type="button">下一步 →</button>';
    document.getElementById("btn-tutorial-next").onclick = () => {
      playKeystrokeSound(false);
      advanceTutorialStep();
    };
    requestAnimationFrame(() => {
      positionSpotlightBox(getCanvasRegionRectInGamePage("zombie", 8), 22, "left-of");
    });
  } else if (stepId === "audio") {
    // Interactive Hands-On Pronunciation Button Teaching (Modes 1, 3, 4)
    tutorialOverlay.classList.add("interactive-step");
    tutorialOverlay.classList.remove("rush-interactive-step");
    if (!isOriginal) window.SurvivorEngine.resetTutorialZombie();
    if (!state.currentQuestion || state.currentQuestion.en !== TUTORIAL_WORD.en) {
      loadQuestion(TUTORIAL_WORD, { silent: true });
    }
    syncTutorialAudioStepUI();
    requestAnimationFrame(() => {
      const cfg = getTutorialAudioSpotlightConfig();
      positionSpotlightBox(cfg.rect, cfg.radius, cfg.placement);
    });
  } else if (stepId === "mode2_intro") {
    // Mode 2 Translation-Only Guidance (no audio button by design)
    tutorialOverlay.classList.remove("interactive-step", "rush-interactive-step");
    clearTutorialVisualHighlights();
    if (!isOriginal) window.SurvivorEngine.resetTutorialZombie();
    if (!state.currentQuestion || state.currentQuestion.en !== TUTORIAL_WORD.en) {
      loadQuestion(TUTORIAL_WORD, { silent: true });
    }
    tutorialTitle.textContent = `${stepNum}. 纯看中文模式：无发音提示`;
    tutorialDesc.innerHTML =
      "在<strong>纯看中文拼写</strong>模式中，题目只显示这里的中文翻译，<strong>没有英文发音按钮</strong>，专门考验你直接拼写英文单词的能力！";
    tutorialActionRow.innerHTML =
      '<button id="btn-tutorial-next" class="primary-btn small-btn" type="button">下一步 →</button>';
    document.getElementById("btn-tutorial-next").onclick = () => {
      playKeystrokeSound(false);
      advanceTutorialStep();
    };
    requestAnimationFrame(() => {
      positionSpotlightBox(getElementRectInGamePage(questionTextEl, 16, 8), 16, "above");
    });
  } else if (stepId === "rush") {
    // Zombie Only: Interactive Hands-On Zombie Rush Penalty Experience
    tutorialOverlay.classList.add("interactive-step", "rush-interactive-step");
    if (!state.tutorialRushTriggered) {
      window.SurvivorEngine.resetTutorialZombie();
    }
    if (!state.currentQuestion || state.currentQuestion.en !== TUTORIAL_WORD.en) {
      loadQuestion(TUTORIAL_WORD, { silent: true });
    } else if (state.currentMode === 4 && !state.tutorialRushTriggered) {
      state.mode4SelectedIndex = -1;
      updateMode4SelectionUI();
    }
    syncTutorialRushStepUI();
    requestAnimationFrame(() => {
      positionSpotlightBox(getRushInteractiveArenaRect(), 16, getRushCardPlacement());
    });
  } else if (stepId === "skip") {
    // Skip Button Explanation (tailored separately for Minimalist vs Zombie Mode)
    tutorialOverlay.classList.remove("interactive-step", "rush-interactive-step");
    clearTutorialVisualHighlights();
    if (!isOriginal) window.SurvivorEngine.resetTutorialZombie();
    const diffCfg = getActiveDifficultyConfig();
    tutorialTitle.textContent = `${stepNum}. 不会的词可点击「跳过」`;
    if (isOriginal) {
      tutorialDesc.innerHTML =
        "遇到实在不会的生词时，可点击题目旁的<strong>「跳过」</strong>直接揭晓答案并切下一题。注意：跳过的词会<strong>自动记入错题与「待重写练习」</strong>，方便后续集中复习！";
      tutorialActionRow.innerHTML =
        '<button id="btn-tutorial-next" class="primary-btn small-btn" type="button">去试答第一道题 →</button>';
    } else {
      tutorialDesc.innerHTML =
        `遇到实在不会的生词时，可点击题目旁的<strong>「跳过」</strong>切下一题（<strong>当前难度每局最多 ${diffCfg.skipLimit} 次</strong>）。注意：跳过不仅会让僵尸短暂暴走，还会<strong>记录为错误</strong>，并在结束结算与历史记录中列出供你复盘！`;
      tutorialActionRow.innerHTML =
        '<button id="btn-tutorial-next" class="primary-btn small-btn" type="button">去打倒第一只僵尸 →</button>';
    }
    document.getElementById("btn-tutorial-next").onclick = () => {
      playKeystrokeSound(false);
      advanceTutorialStep();
    };
    requestAnimationFrame(() => {
      positionSpotlightBox(getElementRectInGamePage(btnSkipQuestion, 10, 7), 999, "below");
    });
  } else if (stepId === "practice") {
    // Final Step: Live Hand-Holding Practice (tailored to Minimalist vs Zombie & each mode!)
    tutorialOverlay.classList.add("interactive-step");
    tutorialOverlay.classList.remove("rush-interactive-step");
    clearTutorialVisualHighlights();
    if (!isOriginal) window.SurvivorEngine.resetTutorialZombie();

    if (!state.currentQuestion || state.currentQuestion.en !== TUTORIAL_WORD.en) {
      loadQuestion(TUTORIAL_WORD);
    }

    tutorialTitle.textContent = isOriginal
      ? `${stepNum}. 手把手完成第一道练习`
      : `${stepNum}. 手把手打倒第一只僵尸`;
    if (state.currentMode === 4) {
      state.mode4SelectedIndex = -1;
      updateMode4SelectionUI();
      const correctIdx = getTutorialLockedMode4Index();
      choiceCards.forEach((card, index) => {
        card.classList.toggle("tutorial-target", index === correctIdx);
      });
      applyMode4TutorialBlurLock(correctIdx);
      updateTutorialMode4PracticeGuidance();
    } else {
      updateTutorialTypingGuidance();
    }

    requestAnimationFrame(() => {
      positionSpotlightBox(getElementRectInGamePage(practicePanel, 4, 4), 16, isOriginal ? "above" : "below");
    });
  }
}

function updateTutorialMode4PracticeGuidance(nudgeMessage = null) {
  if (!state.tutorialActive || getCurrentTutorialStepId() !== "practice" || state.currentMode !== 4) return;
  const isOriginal = state.visualMode === "original";
  const correctIdx = state.mode4Options.findIndex((opt) => opt && opt.en === TUTORIAL_WORD.en);
  const correctNum = correctIdx >= 0 ? correctIdx + 1 : 1;
  const actionVerb = isOriginal ? "提交完成练习" : "开火击杀";

  tutorialDesc.innerHTML =
    `找到对应 <strong>「猫 (cat)」</strong> 的高亮卡片（数字 <strong>${correctNum}</strong>）：按键盘 <strong>${correctNum}</strong> 听发音并选中，再按 <strong>空格 / Enter</strong> ${actionVerb}（也可直接点击数字 ${correctNum}）！`;

  if (nudgeMessage) {
    tutorialActionRow.innerHTML = `<span class="tutorial-live-badge">💡 ${nudgeMessage}</span>`;
  } else if (state.mode4SelectedIndex === correctIdx && correctIdx >= 0) {
    tutorialActionRow.innerHTML =
      `<span class="tutorial-live-badge is-done">✅ 已选中选项 ${correctNum}！现在按 空格 / Enter（或点数字 ${correctNum}）${actionVerb}</span>`;
  } else if (state.mode4SelectedIndex >= 0) {
    tutorialActionRow.innerHTML =
      `<span class="tutorial-live-badge">🎯 已选中选项 ${state.mode4SelectedIndex + 1}，请按 ${correctNum} 选中高亮卡片后再按 空格 / Enter</span>`;
  } else {
    tutorialActionRow.innerHTML =
      `<span class="tutorial-live-badge">🎯 按键盘 ${correctNum} → 空格/Enter，或直接点数字 ${correctNum} ${actionVerb}</span>`;
  }
}

function updateTutorialTypingGuidance() {
  if (!state.tutorialActive || getCurrentTutorialStepId() !== "practice" || state.currentMode === 4) return;
  const isOriginal = state.visualMode === "original";
  const word = state.targetText;
  const nextIdx = state.typedChars.length;
  const nextChar = word[nextIdx];

  if (nextChar) {
    const modeExtra =
      state.currentMode === 3
        ? "（随时可点大喇叭或按 <strong>Tab</strong> 重听发音）"
        : state.currentMode === 1
        ? "（随时可点「听发音」或按 <strong>Tab</strong> 重听）"
        : "（触屏轻点下方轨道呼出键盘）";
    const finishPhrase = isOriginal ? "拼完即完成第一道示范练习！" : "拼完立即开火击杀僵尸！";
    tutorialDesc.innerHTML =
      `轮到你出手了！请按键盘依次输入 <strong>${word.split("").join(" → ")}</strong>${modeExtra}，${finishPhrase}`;
    tutorialActionRow.innerHTML =
      `<span class="tutorial-live-badge">⌨️ 下一个按键：<strong>${nextChar.toUpperCase()}</strong>（${nextIdx}/${word.length}）</span>`;
  } else {
    tutorialActionRow.innerHTML = isOriginal
      ? '<span class="tutorial-live-badge is-done">🎉 拼写完成！</span>'
      : '<span class="tutorial-live-badge">💥 发射！击杀第一只僵尸！</span>';
  }

  // Show faint ghost letter in active slot during tutorial practice step so player never gets stuck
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

  btnBack.classList.toggle("hidden", currentPage === "page-home" || currentPage === "page-game");
  if (btnHomeRewrite) {
    btnHomeRewrite.classList.toggle("hidden", currentPage !== "page-home");
  }
  btnSettings.classList.toggle("hidden", currentPage === "page-home" || currentPage === "page-settings");
  btnPause.classList.toggle(
    "hidden",
    currentPage !== "page-game" ||
      isOriginal ||
      state.isGameOver ||
      state.tutorialActive ||
      state.isCountingDown ||
      state.isStageBannerOpen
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
    syncHomeRewriteUI();
    syncBestKillsUI();
    startHomeMainHeroAnimation();
  } else if (currentPage === "page-visual-mode") {
    cancelCountdown();
    stopPlayTimerLoop();
    window.SurvivorEngine.stop();
    setBestKillsAccordionOpen(false);
    syncDifficultyUI();
    syncBestKillsUI();
    syncRewriteBanners();
    startHomeHeroAnimation();
  } else if (currentPage === "page-modes") {
    cancelCountdown();
    if (window.SurvivorEngine.running) {
      window.SurvivorEngine.pause();
    }
    syncDifficultyUI();
    syncBestKillsUI();
  } else if (currentPage === "page-history") {
    cancelCountdown();
    stopPlayTimerLoop();
    if (window.SurvivorEngine.running) {
      window.SurvivorEngine.pause();
    }
    renderHistoryPage();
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
      if (state.tutorialActive) renderTutorialStep();
    });
  } else if (currentPage === "page-settings") {
    cancelCountdown();
    if (window.SurvivorEngine.running) {
      window.SurvivorEngine.pause();
    }
    renderCharacterSelector();
    startSettingsHeroAnimation();
  } else {
    cancelCountdown();
    if (window.SurvivorEngine.running) {
      window.SurvivorEngine.pause();
    }
  }

  if (currentPage !== "page-game") {
    state.isPaused = false;
    state.isQuitConfirmOpen = false;
    overlayPause.classList.add("hidden");
    if (overlayQuitConfirm) overlayQuitConfirm.classList.add("hidden");
    overlayGameover.classList.add("hidden");
    if (skipRevealToast) skipRevealToast.classList.add("hidden");
    stopSpeech();
  }
  PregameBgSlideshow.syncVisibility(currentPage);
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
      state.tutorialAudioTested = false;
      state.tutorialRushTriggered = false;
      syncTapFrenzyUI(false);
      tutorialOverlay.classList.add("hidden");
      tutorialOverlay.classList.remove("interactive-step", "rush-interactive-step");
      clearTutorialVisualHighlights();
      window.SurvivorEngine.stop();
    }
    updateNavigationUI();
  }
}

function recordExitedRunToHistory() {
  if (state.runSavedToHistory || state.tutorialActive) return;
  const durationSeconds = Math.floor(state.elapsedMs / 1000);
  const kills = state.visualMode === "game" ? window.SurvivorEngine.kills || 0 : 0;
  const stage = state.visualMode === "game" ? window.SurvivorEngine.wave || state.currentStage || 1 : state.currentChunkId;

  if (state.missedWords.length > 0) {
    addWordsToRewriteQueue(state.missedWords);
  }
  if (state.missedWords.length > 0 || state.totalAnsweredInRun > 0 || kills > 0) {
    state.runSavedToHistory = true;
    savePracticeRecord({
      visualMode: state.visualMode,
      difficulty: state.difficulty,
      dictationMode: state.currentMode,
      isRewriteSession: state.practiceTarget === "rewrite",
      exitedEarly: true,
      kills,
      completedCount: state.totalAnsweredInRun,
      wave: stage,
      score: state.score,
      maxStreak: state.maxStreak,
      durationSeconds,
      missedWords: state.missedWords.map((w) => ({ ...w }))
    });
  }
}

function openQuitConfirmModal() {
  if (!overlayQuitConfirm || state.isGameOver) return;
  state.isQuitConfirmOpen = true;
  if (quitConfirmDesc) {
    if (state.missedWords.length > 0) {
      quitConfirmDesc.textContent = `本局已有 ${state.missedWords.length} 个答错或跳过的单词，退出后仍会计入历史记录与待重写列表。`;
    } else {
      quitConfirmDesc.textContent = "退出后将返回上一页，本局答错或跳过的单词仍会计入历史记录。";
    }
  }
  overlayQuitConfirm.classList.remove("hidden");
}

function closeQuitConfirmModal() {
  state.isQuitConfirmOpen = false;
  if (overlayQuitConfirm) overlayQuitConfirm.classList.add("hidden");
}

function confirmQuitGame() {
  closeQuitConfirmModal();
  if (nextQuestionTimerId) {
    clearTimeout(nextQuestionTimerId);
    nextQuestionTimerId = null;
  }
  state.pendingNextQuestionAfterStageIntro = false;
  recordExitedRunToHistory();
  cancelCountdown();
  stopPlayTimerLoop();
  BgmPlayer.stop();
  AmbientSfxPlayer.stop();
  stopSpeech();
  state.isPaused = false;
  overlayPause.classList.add("hidden");
  iconPause.classList.remove("hidden");
  iconPlay.classList.add("hidden");
  if (document.activeElement === mobileInput) mobileInput.blur();
  navigateBack();
}

function hasPendingRewriteWords(record) {
  if (!record || !Array.isArray(record.missedWords) || record.missedWords.length === 0) {
    return false;
  }
  const pendingSet = new Set(state.rewriteQueue.map((w) => (w.en || "").toLowerCase()));
  return record.missedWords.some((mw) => pendingSet.has((mw.en || "").toLowerCase()));
}

function canClearHistoryRecord(record) {
  return !hasPendingRewriteWords(record);
}

function navigateHome() {
  if (state.history.includes("page-game") && !state.isGameOver && !state.tutorialActive) {
    recordExitedRunToHistory();
  }
  closeQuitConfirmModal();
  state.tutorialActive = false;
  state.tutorialRushTriggered = false;
  syncTapFrenzyUI(false);
  state.practiceTarget = "normal";
  state.rewriteCustomWords = null;
  tutorialOverlay.classList.add("hidden");
  tutorialOverlay.classList.remove("interactive-step", "rush-interactive-step");
  choiceCards.forEach((c) => c.classList.remove("tutorial-target", "tutorial-wrong-target"));
  window.SurvivorEngine.stop();
  state.history = ["page-home"];
  updateNavigationUI();
}

function openHistoryPage(tab = "records", resetStack = false) {
  state.historyTab = tab === "rewrite" ? "rewrite" : "records";
  if (resetStack) {
    window.SurvivorEngine.stop();
    state.history = ["page-home", "page-history"];
    updateNavigationUI();
  } else {
    navigateTo("page-history");
  }
}

function launchRewriteSelection(customWords = null) {
  const sourceWords =
    Array.isArray(customWords) && customWords.length > 0 ? customWords : state.rewriteQueue;
  if (!sourceWords || sourceWords.length === 0) return;
  state.practiceTarget = "rewrite";
  state.rewriteCustomWords =
    Array.isArray(customWords) && customWords.length > 0
      ? customWords.map((w) => ({ en: w.en, zh: w.zh || "" }))
      : null;
  syncRewriteBanners();
  navigateTo("page-visual-mode");
}

function renderHistoryPage() {
  const pendingCount = state.rewriteQueue.length;
  const recordCount = state.historyRecords.length;

  if (historyTotalRunsEl) historyTotalRunsEl.textContent = String(recordCount);
  if (historyPendingCountEl) historyPendingCountEl.textContent = String(pendingCount);
  if (tabRewriteBadge) tabRewriteBadge.textContent = String(pendingCount);
  if (tabRecordsBadge) tabRecordsBadge.textContent = String(recordCount);

  const isRewriteTab = state.historyTab === "rewrite";
  if (tabBtnRewrite) {
    tabBtnRewrite.classList.toggle("active", isRewriteTab);
    tabBtnRewrite.setAttribute("aria-selected", isRewriteTab ? "true" : "false");
  }
  if (tabBtnRecords) {
    tabBtnRecords.classList.toggle("active", !isRewriteTab);
    tabBtnRecords.setAttribute("aria-selected", !isRewriteTab ? "true" : "false");
  }
  if (historyPanelRewrite) historyPanelRewrite.classList.toggle("hidden", !isRewriteTab);
  if (historyPanelRecords) historyPanelRecords.classList.toggle("hidden", isRewriteTab);

  // Render Rewrite Queue List
  if (rewriteListEl) {
    rewriteListEl.innerHTML = "";
    if (rewriteToolbar) rewriteToolbar.classList.toggle("hidden", pendingCount === 0);

    if (pendingCount === 0) {
      const empty = document.createElement("div");
      empty.className = "history-empty";
      empty.innerHTML =
        '<div class="history-empty-icon">🎉</div>' +
        '<div class="history-empty-title">目前没有待重写的练习</div>' +
        '<div class="history-empty-desc">练习中答错或跳过的单词会自动收录到这里，方便集中重写巩固</div>';
      const cta = document.createElement("button");
      cta.type = "button";
      cta.className = "primary-btn small-btn";
      cta.textContent = "开始新练习";
      cta.addEventListener("click", () => {
        playKeystrokeSound(false);
        state.practiceTarget = "normal";
        state.rewriteCustomWords = null;
        navigateTo("page-visual-mode");
      });
      empty.appendChild(cta);
      rewriteListEl.appendChild(empty);
    } else {
      state.rewriteQueue.forEach((item) => {
        const row = document.createElement("div");
        row.className = "rewrite-item";

        const main = document.createElement("div");
        main.className = "rewrite-item-main";
        main.title = "点击听英文发音";
        main.addEventListener("click", () => {
          playKeystrokeSound(false);
          speakText(item.en, "en-US");
        });

        const icon = document.createElement("span");
        icon.className = "rewrite-audio-icon";
        icon.innerHTML =
          '<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
          '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>' +
          '<path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>' +
          "</svg>";

        const info = document.createElement("div");
        info.className = "rewrite-word-info";

        const enEl = document.createElement("span");
        enEl.className = "rewrite-word-en";
        enEl.textContent = item.en;

        const zhEl = document.createElement("span");
        zhEl.className = "rewrite-word-zh";
        zhEl.textContent = item.zh || "点击收听发音";

        info.appendChild(enEl);
        info.appendChild(zhEl);
        main.appendChild(icon);
        main.appendChild(info);

        const right = document.createElement("div");
        right.className = "rewrite-item-right";

        const badge = document.createElement("span");
        const isSkipped = item.reason === "skipped";
        badge.className = isSkipped ? "rewrite-reason-badge is-skipped" : "rewrite-reason-badge";
        const countSuffix = item.wrongCount > 1 ? ` ×${item.wrongCount}` : "";
        badge.textContent = (isSkipped ? "跳过" : "答错") + countSuffix;

        right.appendChild(badge);
        row.appendChild(main);
        row.appendChild(right);
        rewriteListEl.appendChild(row);
      });
    }
  }

  // Render Practice History Records List
  if (recordsListEl) {
    recordsListEl.innerHTML = "";
    if (recordsToolbar) recordsToolbar.classList.toggle("hidden", recordCount === 0);

    const clearableCount = state.historyRecords.filter(canClearHistoryRecord).length;
    const lockedCount = recordCount - clearableCount;

    if (btnClearRecords) {
      btnClearRecords.disabled = clearableCount === 0;
      if (clearableCount === 0) {
        btnClearRecords.textContent = "需先完成重写";
        btnClearRecords.title = "存在未完成重写的错题记录，完成重写后才可清除";
      } else if (lockedCount > 0) {
        btnClearRecords.textContent = `清空已重写 (${clearableCount})`;
        btnClearRecords.title = "仅清除已完成重写或无错题的记录，未重写记录将保留";
      } else {
        btnClearRecords.textContent = "清空记录";
        btnClearRecords.title = "清空全部已完成重写的练习记录";
      }
    }

    if (recordsToolbarTip) {
      if (lockedCount > 0) {
        recordsToolbarTip.textContent = `有 ${lockedCount} 条记录尚未完成重写，完成重写后才可清除`;
      } else {
        recordsToolbarTip.textContent = "保留最近 50 次练习记录（已完成重写的记录可清除）";
      }
    }

    if (recordCount === 0) {
      const empty = document.createElement("div");
      empty.className = "history-empty";
      empty.innerHTML =
        '<div class="history-empty-icon">📋</div>' +
        '<div class="history-empty-title">还没有练习记录</div>' +
        '<div class="history-empty-desc">完成一局简洁模式或僵尸模式练习后，战绩与错题会自动保存在这里</div>';
      const cta = document.createElement("button");
      cta.type = "button";
      cta.className = "primary-btn small-btn";
      cta.textContent = "去开始游戏";
      cta.addEventListener("click", () => {
        playKeystrokeSound(false);
        state.practiceTarget = "normal";
        state.rewriteCustomWords = null;
        navigateTo("page-visual-mode");
      });
      empty.appendChild(cta);
      recordsListEl.appendChild(empty);
    } else {
      state.historyRecords.forEach((rec) => {
        const card = document.createElement("div");
        card.className = "record-card";

        const topRow = document.createElement("div");
        topRow.className = "record-top-row";

        const badges = document.createElement("div");
        badges.className = "record-badges";

        const visualBadge = document.createElement("span");
        visualBadge.className =
          rec.visualMode === "original" ? "record-badge is-original" : "record-badge";
        visualBadge.textContent = rec.visualMode === "original" ? "简洁模式" : "僵尸模式";
        badges.appendChild(visualBadge);

        const modeBadge = document.createElement("span");
        modeBadge.className = "record-badge is-mode";
        modeBadge.textContent = MODE_SHORT_NAMES[rec.dictationMode] || `Mode ${rec.dictationMode}`;
        badges.appendChild(modeBadge);

        if (rec.difficulty && DIFFICULTY_PRESETS[rec.difficulty]) {
          const diffBadge = document.createElement("span");
          diffBadge.className = "record-badge is-difficulty";
          diffBadge.innerHTML = `${getZombieHeadSvg(rec.difficulty)}<span>${DIFFICULTY_PRESETS[rec.difficulty].label}</span>`;
          badges.appendChild(diffBadge);
        }

        if (rec.isRewriteSession) {
          const rwBadge = document.createElement("span");
          rwBadge.className = "record-badge is-rewrite";
          rwBadge.textContent = "重写练习";
          badges.appendChild(rwBadge);
        }

        if (rec.exitedEarly) {
          const exitBadge = document.createElement("span");
          exitBadge.className = "record-badge is-exited";
          exitBadge.textContent = "中途退出";
          badges.appendChild(exitBadge);
        }

        const recordHasPending = hasPendingRewriteWords(rec);
        const recMissedCount = Array.isArray(rec.missedWords) ? rec.missedWords.length : 0;
        if (recordHasPending) {
          const lockBadge = document.createElement("span");
          lockBadge.className = "record-badge is-locked";
          lockBadge.textContent = "🔒 尚未重写";
          badges.appendChild(lockBadge);
        } else if (recMissedCount > 0) {
          const doneBadge = document.createElement("span");
          doneBadge.className = "record-badge is-cleared-ok";
          doneBadge.textContent = "✅ 已重写";
          badges.appendChild(doneBadge);
        }

        const timeEl = document.createElement("span");
        timeEl.className = "record-time";
        timeEl.textContent = formatRecordTimestamp(rec.timestamp);

        topRow.appendChild(badges);
        topRow.appendChild(timeEl);
        card.appendChild(topRow);

        const metrics = document.createElement("div");
        metrics.className = "record-metrics";
        const primaryMetric =
          rec.visualMode === "original"
            ? `<span>完成 <strong>${rec.completedCount || 0}</strong> 题</span>`
            : `<span>击杀 <strong>${rec.kills || 0}</strong></span><span>STAGE <strong>${rec.wave || 1}</strong></span>`;
        const missedCount = Array.isArray(rec.missedWords) ? rec.missedWords.length : 0;
        metrics.innerHTML =
          primaryMetric +
          `<span>得分 <strong>${rec.score || 0}</strong></span>` +
          `<span>最高连击 <strong>${rec.maxStreak || 0}</strong></span>` +
          `<span>用时 <strong>${formatDuration(rec.durationSeconds || 0)}</strong></span>` +
          `<span>错题 <strong>${missedCount}</strong></span>`;
        card.appendChild(metrics);

        if (missedCount > 0) {
          const missedRow = document.createElement("div");
          missedRow.className = "record-missed-row";

          const pillsWrap = document.createElement("div");
          pillsWrap.className = "record-missed-pills";

          rec.missedWords.forEach((mw) => {
            const pill = document.createElement("button");
            pill.type = "button";
            pill.className =
              mw.reason === "skipped" ? "missed-word-pill is-skipped" : "missed-word-pill";
            pill.textContent = `${mw.en}${mw.zh ? ` · ${mw.zh}` : ""}`;
            pill.addEventListener("click", () => speakText(mw.en, "en-US"));
            pillsWrap.appendChild(pill);
          });

          const retryBtn = document.createElement("button");
          retryBtn.type = "button";
          retryBtn.className = "record-retry-btn";
          retryBtn.textContent = `重写这 ${missedCount} 词`;
          retryBtn.addEventListener("click", () => {
            playKeystrokeSound(false);
            launchRewriteSelection(rec.missedWords);
          });

          missedRow.appendChild(pillsWrap);
          missedRow.appendChild(retryBtn);
          card.appendChild(missedRow);
        }

        recordsListEl.appendChild(card);
      });
    }
  }
}

function setPaused(paused) {
  if (state.isGameOver || state.tutorialActive || state.isCountingDown || state.isStageBannerOpen) return;
  state.isPaused = paused;
  lastTimerTick = performance.now();
  overlayPause.classList.toggle("hidden", !paused);
  iconPause.classList.toggle("hidden", paused);
  iconPlay.classList.toggle("hidden", !paused);

  if (paused) {
    window.SurvivorEngine.pause();
    stopSpeech();
  } else {
    closeQuitConfirmModal();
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
  dividerModeLabel.textContent = MODE_LABELS[state.currentMode] || "我的练习";
  if (state.practiceTarget === "rewrite" && state.rewriteSessionWords.length > 0) {
    const done = Math.min(state.rewriteSessionIndex + 1, state.rewriteSessionWords.length);
    dividerLevelBadge.textContent = `✍️ 重写练习 ${done}/${state.rewriteSessionWords.length}`;
  } else {
    const tier = getActiveWordLengthTier();
    const sourceTag = state.vocabSource === "malaysia" ? "大马常用" : `词典Lv.${state.currentChunkId}`;
    const stageTag = state.visualMode === "game" ? `STAGE ${state.currentStage} · ` : "";
    dividerLevelBadge.textContent = `${stageTag}${sourceTag} · ${tier.label}`;
  }
  dividerStreak.textContent = `🔥 ${state.streak} 连击`;
  dividerScore.textContent = `${state.score} 分`;
  if (hudStreak) {
    hudStreak.textContent = `🔥 ${state.streak}`;
  }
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

function updateSkipButtonUI() {
  if (!btnSkipQuestion) return;
  const diffCfg = getActiveDifficultyConfig();
  const maxSkips = diffCfg.skipLimit;
  if (state.visualMode === "game") {
    const remaining = Math.max(0, maxSkips - state.skipsUsed);
    const exhausted = remaining <= 0;
    if (skipBtnLabel) {
      skipBtnLabel.textContent = `跳过 ${remaining}/${maxSkips}`;
    }
    btnSkipQuestion.disabled = exhausted;
    btnSkipQuestion.classList.toggle("is-exhausted", exhausted);
    btnSkipQuestion.classList.toggle("is-low", remaining === 1);
    btnSkipQuestion.title = exhausted
      ? `本局跳过次数已用完（上限 ${maxSkips} 次）`
      : `不会可跳过（将记为错误，本局剩余 ${remaining}/${maxSkips} 次）`;
  } else {
    if (skipBtnLabel) {
      skipBtnLabel.textContent = "跳过";
    }
    btnSkipQuestion.disabled = false;
    btnSkipQuestion.classList.remove("is-exhausted", "is-low");
    btnSkipQuestion.title = "不会可跳过（将记为错误）";
  }
}

let skipToastTimer = null;
function showSkipRevealToast(answerEn, remaining = null, maxSkips = null) {
  if (!skipRevealToast) return;
  if (remaining === 0 && typeof maxSkips === "number") {
    skipRevealToast.textContent = `已跳过（本局 ${maxSkips} 次已用完）· 答案：${answerEn}`;
  } else if (typeof remaining === "number") {
    skipRevealToast.textContent = `已跳过（记为错误 · 剩 ${remaining} 次）· 答案：${answerEn}`;
  } else {
    skipRevealToast.textContent = `已跳过（记为错误）· 答案：${answerEn}`;
  }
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
    state.isStageBannerOpen ||
    state.isTapFrenzy ||
    state.isGameOver ||
    state.tutorialActive
  ) {
    return;
  }
  const q = state.currentQuestion;
  if (!q) return;

  const diffCfg = getActiveDifficultyConfig();
  const isGameMode = state.visualMode === "game";
  const now = performance.now();
  if (isGameMode && state.lastSkipAt > 0 && now - state.lastSkipAt < (diffCfg.skipCooldownMs || 1800)) {
    return;
  }

  const maxSkips = diffCfg.skipLimit;
  if (isGameMode && state.skipsUsed >= maxSkips) {
    updateSkipButtonUI();
    return;
  }

  let remaining = null;
  if (isGameMode) {
    state.lastSkipAt = now;
    state.skipsUsed++;
    remaining = Math.max(0, maxSkips - state.skipsUsed);
    updateSkipButtonUI();
    if (diffCfg.skipTriggersRush) {
      window.SurvivorEngine.onWrongInput({
        isSkip: true,
        extraSpawn: diffCfg.skipExtraSpawn || 0
      });
    }
  }

  playKeystrokeSound(true);
  state.streak = 0;
  recordMissedWord(q, "skipped");
  updateDividerUI();
  showSkipRevealToast(q.en, remaining, maxSkips);

  if (state.practiceTarget === "rewrite" && state.rewriteSessionWords.length > 0) {
    state.rewriteSessionIndex++;
    if (state.rewriteSessionIndex >= state.rewriteSessionWords.length) {
      window.SurvivorEngine.stop();
      handleGameOver(
        state.visualMode === "game" ? window.SurvivorEngine.kills || 0 : 0,
        state.visualMode === "game" ? window.SurvivorEngine.wave || 1 : state.currentChunkId,
        true,
        true
      );
      return;
    }
    updateDividerUI();
  }

  // Immediately advance to a fresh word without killing a zombie
  loadQuestion();
}

// =========================================================================
// Game Lifecycle & Question Progression
// =========================================================================
function startGameMode(mode, options = {}) {
  unlockMobileAudio();
  const isOriginal = state.visualMode === "original";
  const isRewrite = state.practiceTarget === "rewrite";
  const diffCfg = getActiveDifficultyConfig();
  const shouldRunTutorial =
    !isRewrite && (Boolean(options.forceTutorial) || !hasCompletedTutorial(mode, state.visualMode));

  cancelCountdown();
  if (nextQuestionTimerId) {
    clearTimeout(nextQuestionTimerId);
    nextQuestionTimerId = null;
  }
  state.pendingNextQuestionAfterStageIntro = false;
  state.currentMode = mode;
  state.currentChunkId = 1;
  state.currentStage = 1;
  state.score = 0;
  state.streak = 0;
  state.maxStreak = 0;
  state.bestKills = state.bestKillsByDifficulty[state.difficulty] || 0;
  state.runStartBestKills = state.bestKills;
  state.elapsedMs = 0;
  state.totalAnsweredInRun = 0;
  state.questionsAnsweredInChunk = 0;
  state.usedWordsInRun = new Set();
  state.queuedNextQuestions = [];
  state.missedWords = [];
  state.wrongCountOnCurrent = 0;
  state.skipsUsed = 0;
  state.lastSkipAt = 0;
  state.isPaused = false;
  state.isQuitConfirmOpen = false;
  state.isCountingDown = false;
  state.isStageBannerOpen = false;
  state.isTapFrenzy = false;
  state.isGameOver = false;
  state.runSavedToHistory = false;
  syncTapFrenzyUI(false);
  closeQuitConfirmModal();
  state.isTransitioning = false;
  state.tutorialActive = shouldRunTutorial;

  if (isRewrite) {
    const sourceBatch =
      state.rewriteCustomWords && state.rewriteCustomWords.length > 0
        ? state.rewriteCustomWords
        : state.rewriteQueue;
    if (sourceBatch.length > 0) {
      state.rewriteSessionWords = shuffleArray(sourceBatch.map((w) => ({ en: w.en, zh: w.zh || "" })));
      state.rewriteSessionIndex = 0;
    } else {
      state.practiceTarget = "normal";
      state.rewriteSessionWords = [];
      state.rewriteSessionIndex = 0;
    }
  } else {
    state.rewriteSessionWords = [];
    state.rewriteSessionIndex = 0;
  }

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
  updateSkipButtonUI();
  updateDeviceHint();
  syncDifficultyUI();
  updateTimerDisplay();
  startPlayTimerLoop();

  if (isOriginal) {
    window.SurvivorEngine.stop();
    if (shouldRunTutorial) {
      loadQuestion(TUTORIAL_WORD, { silent: true });
      startTutorial();
    } else {
      tutorialOverlay.classList.add("hidden");
      loadQuestion(null, { silent: true });
      runStartCountdown(() => {
        replayCurrentQuestionAudio();
      });
    }
    return;
  }

  window.SurvivorEngine.setHero(state.studentProfile.heroId);
  window.SurvivorEngine.setCharacterParts(state.studentProfile.characterParts);
  window.SurvivorEngine.setCustomAvatar(state.studentProfile.avatarUrl);
  window.SurvivorEngine.start({
    tutorialMode: shouldRunTutorial,
    waitForCountdown: !shouldRunTutorial,
    difficultyConfig: diffCfg
  });

  if (shouldRunTutorial) {
    loadQuestion(TUTORIAL_WORD);
    startTutorial();
  } else {
    tutorialOverlay.classList.add("hidden");
    loadQuestion(null, { silent: true });
    runStartCountdown(
      () => {
        window.SurvivorEngine.beginLiveWave();
        replayCurrentQuestionAudio();
      },
      { showStageIntro: true }
    );
  }
}

function advanceToNextQuestion() {
  if (state.isGameOver) return;
  state.totalAnsweredInRun++;

  if (state.practiceTarget === "rewrite" && state.rewriteSessionWords.length > 0) {
    state.rewriteSessionIndex++;
    if (state.rewriteSessionIndex >= state.rewriteSessionWords.length) {
      window.SurvivorEngine.stop();
      handleGameOver(
        state.visualMode === "game" ? window.SurvivorEngine.kills || 0 : 0,
        state.visualMode === "game" ? window.SurvivorEngine.wave || 1 : state.currentChunkId,
        state.visualMode === "original",
        true
      );
      return;
    }
    updateDividerUI();
    loadQuestion();
    return;
  }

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
  const diffCfg = getActiveDifficultyConfig();
  const baseBonus = state.streak >= 5 ? 150 : 100;
  const bonus = Math.round(baseBonus * (diffCfg.scoreMultiplier || 1.0));
  state.score += bonus;

  // If player cleanly answered a word in Rewrite Practice without mistake, clear it from pending queue
  if (
    state.practiceTarget === "rewrite" &&
    !state.hadMistakeOnCurrent &&
    state.currentQuestion &&
    state.currentQuestion.en
  ) {
    removeWordFromRewriteQueue(state.currentQuestion.en);
  }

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

  if (state.tutorialActive && getCurrentTutorialStepId() === "practice") {
    // Celebrate completing the practice word, then launch 3-2-1 countdown & real run!
    tutorialActionRow.innerHTML =
      state.visualMode === "original"
        ? '<span class="tutorial-live-badge is-done">🎉 示范完成！准备倒数开始正式练习...</span>'
        : '<span class="tutorial-live-badge">🎉 击杀成功！准备正式倒数开战...</span>';
    setTimeout(() => {
      endTutorial(true);
    }, 850);
    return;
  }

  if (nextQuestionTimerId) {
    clearTimeout(nextQuestionTimerId);
    nextQuestionTimerId = null;
  }

  const isFinalRewriteWord =
    state.practiceTarget === "rewrite" &&
    state.rewriteSessionWords.length > 0 &&
    state.rewriteSessionIndex + 1 >= state.rewriteSessionWords.length;

  // If this shot is clearing the final zombie of the Stage, wait for the Stage Banner to finish
  // before loading & speaking the next word so the player never starts typing mid-transition!
  if (
    !isFinalRewriteWord &&
    state.visualMode === "game" &&
    window.SurvivorEngine &&
    typeof window.SurvivorEngine.isStageTransitionPending === "function" &&
    window.SurvivorEngine.isStageTransitionPending()
  ) {
    state.pendingNextQuestionAfterStageIntro = true;
    return;
  }

  nextQuestionTimerId = setTimeout(() => {
    nextQuestionTimerId = null;
    if (state.isGameOver) return;
    if (
      state.isStageBannerOpen ||
      (state.visualMode === "game" &&
        window.SurvivorEngine &&
        typeof window.SurvivorEngine.isStageTransitionPending === "function" &&
        window.SurvivorEngine.isStageTransitionPending())
    ) {
      state.pendingNextQuestionAfterStageIntro = true;
      return;
    }
    advanceToNextQuestion();
  }, NEXT_QUESTION_DELAY_MS);
}

function handleGameOver(kills, wave, isOriginalFinish = false, isRewriteComplete = false, isTimeUp = false) {
  cancelCountdown();
  if (nextQuestionTimerId) {
    clearTimeout(nextQuestionTimerId);
    nextQuestionTimerId = null;
  }
  state.pendingNextQuestionAfterStageIntro = false;
  stopPlayTimerLoop();
  BgmPlayer.stop();
  // Halt battlefield 60fps loop & screen shake cleanly so Game Over modal never jitters or overheats GPU
  if (window.SurvivorEngine) {
    window.SurvivorEngine.shakeTime = 0;
    window.SurvivorEngine.gameOver = true;
    if (window.SurvivorEngine.running) {
      window.SurvivorEngine.stop();
    }
    if (state.visualMode === "game") {
      window.SurvivorEngine.render();
    }
  }
  state.isGameOver = true;
  state.isPaused = false;
  syncTapFrenzyUI(false);
  btnPause.classList.add("hidden");
  btnFinishOriginal.classList.add("hidden");
  overlayPause.classList.add("hidden");
  stopSpeech();
  if (document.activeElement === mobileInput) mobileInput.blur();

  const durationSeconds = Math.floor(state.elapsedMs / 1000);
  if (statDuration) {
    statDuration.textContent = formatDuration(durationSeconds);
  }

  const diffCfg = getActiveDifficultyConfig();
  if (gameoverDiffIcon) {
    gameoverDiffIcon.innerHTML = getZombieHeadSvg(diffCfg.id);
  }
  if (gameoverDiffLabel) {
    gameoverDiffLabel.textContent = diffCfg.fullLabel;
  }
  if (gameoverDiffBadge) {
    gameoverDiffBadge.classList.toggle("hidden", state.practiceTarget === "rewrite");
  }
  if (statZombieIcon) {
    statZombieIcon.innerHTML = getZombieHeadSvg(diffCfg.id);
  }

  if (isRewriteComplete) {
    if (state.visualMode === "game") {
      updateBestKillsIfHigher(kills);
    }
    gameoverBadge.textContent = "重写完成";
    gameoverBadge.classList.add("is-success");
    gameoverTitle.textContent = "重写专项结算";
    statLabelKills.textContent = state.visualMode === "game" ? "击杀僵尸" : "完成题数";
    statLabelWave.textContent = "剩余待重写";
    statKills.textContent = String(state.visualMode === "game" ? kills : state.totalAnsweredInRun);
    statWave.textContent = `${state.rewriteQueue.length} 词`;
    if (statZombieIcon) statZombieIcon.classList.toggle("hidden", state.visualMode !== "game");
    if (statBestKillsRow) statBestKillsRow.classList.add("hidden");
  } else if (isOriginalFinish) {
    gameoverBadge.textContent = isTimeUp ? "时间到" : "练习完成";
    gameoverBadge.classList.add("is-success");
    gameoverTitle.textContent = isTimeUp ? "5 分钟练习完成" : "简洁模式结算";
    statLabelKills.textContent = "完成题数";
    statLabelWave.textContent = "词库等级";
    statKills.textContent = String(state.totalAnsweredInRun);
    statWave.textContent = `Lv.${state.currentChunkId}`;
    if (statZombieIcon) statZombieIcon.classList.add("hidden");
    if (statBestKillsRow) statBestKillsRow.classList.add("hidden");
  } else {
    updateBestKillsIfHigher(kills);
    const currentBest = state.bestKillsByDifficulty[state.difficulty] || 0;
    const isNewBest = kills > 0 && kills > state.runStartBestKills;

    gameoverBadge.textContent = "防线失守";
    gameoverBadge.classList.remove("is-success");
    gameoverTitle.textContent = "本轮特训结算";
    statLabelKills.textContent = "击杀僵尸";
    statLabelWave.textContent = "到达关卡";
    statKills.textContent = String(kills);
    statWave.textContent = `STAGE ${wave}`;
    if (statZombieIcon) statZombieIcon.classList.remove("hidden");
    if (statBestKillsRow) statBestKillsRow.classList.remove("hidden");
    if (statBestKillsVal) statBestKillsVal.textContent = String(currentBest);
    if (statNewBestTag) statNewBestTag.classList.toggle("hidden", !isNewBest);
  }

  // Gentle dynamic difficulty suggestion when appropriate
  if (gameoverDiffTip && gameoverDiffTipText && btnGameoverSwitchDiff) {
    let tipText = "";
    let tipBtn = "";
    let targetDiff = null;
    if (!isOriginalFinish && !isRewriteComplete) {
      if (state.difficulty === "easy" && kills >= 20 && state.missedWords.length <= 2) {
        tipText = "太轻松啦！要不要挑战【普通模式】赢取更高积分？";
        tipBtn = "切换普通模式 →";
        targetDiff = "normal";
      } else if (state.difficulty === "normal" && kills <= 4 && durationSeconds <= 45) {
        tipText = "节奏有点快？可以先在【简单模式】热热身！";
        tipBtn = "试试简单模式";
        targetDiff = "easy";
      } else if (state.difficulty === "hard" && kills <= 3 && durationSeconds <= 35) {
        tipText = "困难模式尸潮很凶猛，先去【普通模式】稳住手感？";
        tipBtn = "切回普通模式";
        targetDiff = "normal";
      }
    }
    if (targetDiff) {
      gameoverDiffTipText.textContent = tipText;
      btnGameoverSwitchDiff.textContent = tipBtn;
      btnGameoverSwitchDiff.dataset.targetDifficulty = targetDiff;
      gameoverDiffTip.classList.remove("hidden");
    } else {
      gameoverDiffTip.classList.add("hidden");
    }
  }

  // Persist missed/skipped words into Rewrite Queue & save run into History
  if (!state.runSavedToHistory) {
    state.runSavedToHistory = true;
    if (state.missedWords.length > 0) {
      addWordsToRewriteQueue(state.missedWords);
    }
    if (
      state.totalAnsweredInRun > 0 ||
      state.missedWords.length > 0 ||
      kills > 0 ||
      durationSeconds >= 3
    ) {
      savePracticeRecord({
        visualMode: state.visualMode,
        difficulty: state.difficulty,
        dictationMode: state.currentMode,
        isRewriteSession: state.practiceTarget === "rewrite",
        kills: state.visualMode === "game" ? kills : 0,
        completedCount: state.totalAnsweredInRun,
        wave: state.visualMode === "game" ? wave : state.currentChunkId,
        score: state.score,
        maxStreak: state.maxStreak,
        durationSeconds,
        missedWords: state.missedWords.map((w) => ({ ...w }))
      });
    }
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
    difficulty: state.difficulty,
    dictationMode: state.currentMode,
    kills: isOriginalFinish ? 0 : kills,
    bestKills: state.bestKillsByDifficulty[state.difficulty] || 0,
    bestKillsByDifficulty: { ...state.bestKillsByDifficulty },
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

function prefetchNextQuestionAudio() {
  if (state.tutorialActive || state.isGameOver) return;
  if (state.currentMode !== 1 && state.currentMode !== 3) return;

  if (state.practiceTarget === "rewrite") {
    for (let offset = 1; offset <= AUDIO_PREFETCH_LOOKAHEAD; offset++) {
      const nextRewrite = state.rewriteSessionWords[state.rewriteSessionIndex + offset];
      if (nextRewrite && nextRewrite.en) {
        preloadEnglishWordAudio(nextRewrite.en);
      }
    }
    return;
  }

  // Keep only queued items matching the active stage, then top up to 3 pre-buffered words ahead
  state.queuedNextQuestions = state.queuedNextQuestions.filter(
    (entry) => entry && entry.stage === state.currentStage && entry.question && entry.question.en
  );

  while (state.queuedNextQuestions.length < AUDIO_PREFETCH_LOOKAHEAD) {
    const upcoming = pickProgressiveQuestion();
    if (!upcoming || !upcoming.en) break;
    state.queuedNextQuestions.push({ question: upcoming, stage: state.currentStage });
    preloadEnglishWordAudio(upcoming.en);
  }
}

function loadQuestion(overrideQuestion = null, options = {}) {
  state.isTransitioning = false;
  state.hadMistakeOnCurrent = false;
  state.wrongCountOnCurrent = 0;

  let q = overrideQuestion;
  if (!q) {
    if (state.practiceTarget !== "rewrite" && state.queuedNextQuestions.length > 0) {
      while (state.queuedNextQuestions.length > 0) {
        const nextEntry = state.queuedNextQuestions.shift();
        if (nextEntry && nextEntry.stage === state.currentStage && nextEntry.question) {
          q = nextEntry.question;
          break;
        }
      }
    }
    if (!q) {
      q = pickProgressiveQuestion();
    }
  }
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
  if (mode4ShortcutHintEl) mode4ShortcutHintEl.classList.add("hidden");

  const shouldSpeakNow =
    !options.silent && !(state.tutorialActive && getCurrentTutorialStepId() !== "practice");

  if (state.currentMode === 1) {
    questionTextEl.textContent = q.zh;
    questionTextEl.classList.remove("hidden");
    questionTextEl.classList.add("clickable");
    questionTextEl.onclick = () => {
      speakText(q.en, "en-US");
      triggerTutorialAudioExperience();
    };

    btnInlineReplay.classList.remove("hidden");
    btnInlineReplay.onclick = () => {
      speakText(q.en, "en-US");
      triggerTutorialAudioExperience();
    };

    typingArea.classList.remove("hidden");
    renderLetterSlots(state.targetText);
    if (shouldSpeakNow) {
      speakText(q.en, "en-US");
    } else {
      preloadEnglishWordAudio(q.en);
    }
    prefetchNextQuestionAudio();
  } else if (state.currentMode === 2) {
    questionTextEl.textContent = q.zh;
    questionTextEl.classList.remove("hidden");

    typingArea.classList.remove("hidden");
    renderLetterSlots(state.targetText);
  } else if (state.currentMode === 3) {
    btnReplayAudio.classList.remove("hidden");
    btnReplayAudio.onclick = () => {
      speakText(q.en, "en-US");
      triggerTutorialAudioExperience();
    };

    typingArea.classList.remove("hidden");
    renderLetterSlots(state.targetText);
    if (shouldSpeakNow) {
      speakText(q.en, "en-US");
    } else {
      preloadEnglishWordAudio(q.en);
    }
    prefetchNextQuestionAudio();
  } else if (state.currentMode === 4) {
    questionTextEl.textContent = q.zh;
    questionTextEl.classList.remove("hidden");
    questionTextEl.classList.add("clickable");
    questionTextEl.onclick = () => {
      speakText(q.zh, "zh-CN");
      triggerTutorialAudioExperience();
    };

    btnInlineReplay.classList.remove("hidden");
    btnInlineReplay.onclick = () => {
      speakText(q.zh, "zh-CN");
      triggerTutorialAudioExperience();
    };

    choicesArea.classList.remove("hidden");
    if (mode4ShortcutHintEl) mode4ShortcutHintEl.classList.remove("hidden");
    setupMode4Choices(q);
    if (shouldSpeakNow) speakText(q.zh, "zh-CN");
  }

  if (state.tutorialActive && getCurrentTutorialStepId() === "practice") {
    if (state.currentMode === 4) {
      updateTutorialMode4PracticeGuidance();
    } else {
      updateTutorialTypingGuidance();
    }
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
  applyEasyFirstLetterHint();
}

function applyEasyFirstLetterHint() {
  if (state.tutorialActive || state.slotElements.length === 0) return;
  const diffCfg = getActiveDifficultyConfig();
  const firstSlot = state.slotElements[0];
  if (!firstSlot) return;
  if (diffCfg.firstLetterHint && state.typedChars.length === 0 && !firstSlot.classList.contains("wrong")) {
    firstSlot.textContent = firstSlot.dataset.expected;
    firstSlot.classList.add("easy-hint");
  } else if (firstSlot.classList.contains("easy-hint") && state.typedChars.length > 0) {
    firstSlot.classList.remove("easy-hint");
  }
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
    state.isStageBannerOpen ||
    state.isTapFrenzy ||
    state.isGameOver ||
    (state.tutorialActive && !isTutorialInteractiveStep())
  ) {
    return;
  }

  // During interactive Audio step, focus on clicking the speaker button / pressing Tab rather than typing
  if (state.tutorialActive && getCurrentTutorialStepId() === "audio") {
    return;
  }

  // Interactive Tutorial Rush Step: Let player intentionally press a wrong letter to trigger zombie rush
  if (state.tutorialActive && getCurrentTutorialStepId() === "rush") {
    if (!/^[a-zA-Z]$/.test(key)) return;
    const slot = state.slotElements[0];
    if (!slot) return;
    const expectedChar = slot.dataset.expected;
    const typedChar = key.toLowerCase();

    if (typedChar === expectedChar) {
      playKeystrokeSound(false);
      const sampleWrong = expectedChar === "x" ? "Z" : "X";
      syncTutorialRushStepUI(`你按了正确字母 ${expectedChar.toUpperCase()}！这一步请先故意按错（如 ${sampleWrong}），看看僵尸暴走`);
      return;
    }

    playKeystrokeSound(true);
    slot.classList.remove("tutorial-ghost");
    slot.textContent = typedChar;
    slot.classList.add("wrong");
    setTimeout(() => {
      if (state.tutorialActive && getCurrentTutorialStepId() === "rush") {
        slot.textContent = "";
        slot.classList.remove("wrong");
      }
    }, 320);

    triggerTutorialRushExperience();
    return;
  }

  if (key === "Backspace") {
    if (state.typedChars.length > 0) {
      playKeystrokeSound(false);
      state.typedChars.pop();
      const slot = state.slotElements[state.typedChars.length];
      slot.textContent = "";
      slot.classList.remove("filled", "wrong", "correct", "tutorial-ghost", "easy-hint");
      updateActiveSlot(false);
      updateTutorialTypingGuidance();
      applyEasyFirstLetterHint();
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
    slot.classList.remove("wrong", "tutorial-ghost", "easy-hint");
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
    state.wrongCountOnCurrent++;
    recordMissedWord(state.currentQuestion);
    updateDividerUI();

    if (state.visualMode === "game" && !state.tutorialActive) {
      window.SurvivorEngine.onWrongInput({
        consecutiveWrong: state.wrongCountOnCurrent
      });
    }

    slot.classList.remove("tutorial-ghost", "easy-hint");
    slot.textContent = typedChar;
    slot.classList.add("wrong");
    setTimeout(() => {
      if (state.typedChars.length === currentIdx) {
        slot.textContent = "";
        slot.classList.remove("wrong");
        updateTutorialTypingGuidance();
        applyEasyFirstLetterHint();
      }
    }, 260);
  }
}

// =========================================================================
// Mode 4: Audio Selection (Mouse + Full Keyboard 1–4 / ←→ + Space/Enter)
// =========================================================================
function updateMode4SelectionUI(nudgeNoSelection = false) {
  const selectedIdx = state.mode4SelectedIndex;
  choiceCards.forEach((card, index) => {
    const isSelected = index === selectedIdx;
    card.classList.toggle("is-selected", isSelected);
    card.setAttribute("aria-selected", isSelected ? "true" : "false");
  });

  if (mode4ShortcutHintEl) {
    const isTouch = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    mode4ShortcutHintEl.classList.toggle("is-armed", selectedIdx >= 0 && !nudgeNoSelection);
    if (nudgeNoSelection) {
      mode4ShortcutHintEl.textContent = "请先按键盘 1–4 选中一个选项，再按 空格 / Enter 提交！";
      mode4ShortcutHintEl.classList.remove("is-nudge");
      void mode4ShortcutHintEl.offsetWidth;
      mode4ShortcutHintEl.classList.add("is-nudge");
    } else {
      mode4ShortcutHintEl.classList.remove("is-nudge");
      if (isTouch) {
        mode4ShortcutHintEl.textContent =
          selectedIdx >= 0
            ? `已选中选项 ${selectedIdx + 1} · 点数字提交（或按 空格 / Enter）`
            : "点喇叭听发音 · 点数字作答";
      } else if (selectedIdx >= 0) {
        mode4ShortcutHintEl.textContent = `已选中选项 ${selectedIdx + 1} · 按 空格 / Enter 提交答案（按 1–4 切换）`;
      } else {
        mode4ShortcutHintEl.textContent = "按 1–4 试听并选中 · 按 空格 / Enter 提交答案 · 按 Tab 重听题目";
      }
    }
  }

  if (state.tutorialActive && getCurrentTutorialStepId() === "practice" && state.currentMode === 4) {
    updateTutorialMode4PracticeGuidance();
  }
}

function selectMode4Option(index, options = {}) {
  const { speak = true } = options;
  if (
    state.currentMode !== 4 ||
    state.isPaused ||
    state.isCountingDown ||
    state.isStageBannerOpen ||
    state.isTapFrenzy ||
    state.isGameOver ||
    (state.tutorialActive && !isTutorialInteractiveStep())
  ) {
    return;
  }
  const option = state.mode4Options[index];
  if (!option) return;

  // Safety lock in Mode 4 tutorial (Rush & Practice steps): blur & lock non-target choices
  const lockedIdx = getTutorialLockedMode4Index();
  if (lockedIdx >= 0 && index !== lockedIdx) {
    playKeystrokeSound(false);
    const stepId = getCurrentTutorialStepId();
    if (stepId === "rush") {
      syncTutorialRushStepUI(`其他选项已锁定，请直接选红色高亮的卡片（数字 ${lockedIdx + 1}）触发暴走！`);
    } else if (stepId === "practice") {
      updateTutorialMode4PracticeGuidance(`其他选项已锁定，请直接按高亮卡片的数字 ${lockedIdx + 1}！`);
    }
    return;
  }

  if (document.activeElement && document.activeElement !== document.body && typeof document.activeElement.blur === "function") {
    document.activeElement.blur();
  }

  state.mode4SelectedIndex = index;
  updateMode4SelectionUI();
  playKeystrokeSound(false);
  if (speak) {
    speakText(option.en, "en-US");
  }
  if (state.tutorialActive && getCurrentTutorialStepId() === "audio") {
    triggerTutorialAudioExperience();
  }
}

function submitMode4Choice(index) {
  const correctQuestion = state.currentQuestion;
  const option = state.mode4Options[index];
  const card = choiceCards[index];
  if (
    !correctQuestion ||
    !option ||
    !card ||
    state.isTransitioning ||
    state.isPaused ||
    state.isCountingDown ||
    state.isStageBannerOpen ||
    state.isTapFrenzy ||
    state.isGameOver ||
    (state.tutorialActive && !isTutorialInteractiveStep())
  ) {
    return;
  }

  if (document.activeElement && document.activeElement !== document.body && typeof document.activeElement.blur === "function") {
    document.activeElement.blur();
  }

  // Safety lock in Mode 4 tutorial (Rush & Practice steps)
  const lockedIdx = getTutorialLockedMode4Index();
  if (lockedIdx >= 0 && index !== lockedIdx) {
    playKeystrokeSound(false);
    const stepId = getCurrentTutorialStepId();
    if (stepId === "rush") {
      syncTutorialRushStepUI(`其他选项已锁定，请直接选红色高亮的卡片（数字 ${lockedIdx + 1}）触发暴走！`);
    } else if (stepId === "practice") {
      updateTutorialMode4PracticeGuidance(`其他选项已锁定，请直接选高亮卡片（数字 ${lockedIdx + 1}）开火击杀！`);
    }
    return;
  }

  state.mode4SelectedIndex = index;
  updateMode4SelectionUI();

  // Interactive Audio Step: teach student to listen before picking a number
  if (state.tutorialActive && getCurrentTutorialStepId() === "audio") {
    playKeystrokeSound(false);
    syncTutorialAudioStepUI("这一步先按 1–4 或点击黄色喇叭 🔊 试听英文发音，听完按空格/回车或「下一步」继续！");
    return;
  }

  // Interactive Tutorial Rush Step: Let player intentionally pick a wrong card to experience zombie rush
  if (state.tutorialActive && getCurrentTutorialStepId() === "rush") {
    if (option.en === correctQuestion.en) {
      playKeystrokeSound(false);
      syncTutorialRushStepUI("这是正确答案！这一步请先故意选红色高亮的错误卡片，体验僵尸暴走");
      return;
    }
    playKeystrokeSound(true);
    card.classList.add("wrong");
    setTimeout(() => {
      card.classList.remove("wrong");
    }, 380);
    triggerTutorialRushExperience();
    return;
  }

  if (option.en === correctQuestion.en) {
    card.classList.remove("tutorial-target", "is-selected");
    card.classList.add("correct");
    handleQuestionComplete();
  } else {
    playKeystrokeSound(true);
    state.streak = 0;
    state.wrongCountOnCurrent++;
    recordMissedWord(correctQuestion);
    updateDividerUI();
    if (state.visualMode === "game" && !state.tutorialActive) {
      window.SurvivorEngine.onWrongInput({
        consecutiveWrong: state.wrongCountOnCurrent
      });
    }

    card.classList.add("wrong");
    setTimeout(() => {
      card.classList.remove("wrong");
    }, 350);
  }
}

function setupMode4Choices(correctQuestion) {
  const tier = getActiveWordLengthTier();
  const pool =
    state.vocabSource === "malaysia"
      ? MALAYSIA_CORE_POOL
      : getExtendedDictionaryPool();
  const pickedDistractors = pickRandomItems(pool, 3, correctQuestion.en, Math.max(tier.max, 5));
  state.mode4Options = shuffleArray([correctQuestion, ...pickedDistractors]);
  state.mode4SelectedIndex = -1;

  const lockedIdx = getTutorialLockedMode4Index();
  choiceCards.forEach((card, index) => {
    card.classList.remove("correct", "wrong", "is-selected", "tutorial-target", "tutorial-wrong-target", "tutorial-dimmed");
    card.removeAttribute("aria-disabled");
    const option = state.mode4Options[index];
    preloadEnglishWordAudio(option.en);
    const playBtn = card.querySelector(".play-choice-btn");
    const selectBtn = card.querySelector(".select-choice-btn");

    if (state.tutorialActive && getCurrentTutorialStepId() === "practice" && option.en === correctQuestion.en) {
      card.classList.add("tutorial-target");
    }

    playBtn.onclick = (e) => {
      e.stopPropagation();
      playBtn.blur();
      selectMode4Option(index, { speak: true });
    };

    selectBtn.onclick = () => {
      selectBtn.blur();
      submitMode4Choice(index);
    };
  });

  if (lockedIdx >= 0) {
    applyMode4TutorialBlurLock(lockedIdx);
  }

  updateMode4SelectionUI();
}

// =========================================================================
// iPad / Mobile Soft Keyboard Bridge & Responsive Hinting
// =========================================================================
function updateDeviceHint() {
  const isTouch = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
  if (typingShortcutHintEl) {
    if (state.currentMode === 2) {
      typingShortcutHintEl.textContent = isTouch
        ? "轻点轨道呼出键盘输入拼写"
        : "直接键盘输入拼写";
    } else {
      typingShortcutHintEl.textContent = isTouch
        ? "轻点轨道呼出键盘 · 点按钮重播发音"
        : "按 Tab 重播发音 · 直接键盘输入";
    }
  }
  if (state.currentMode === 4) {
    updateMode4SelectionUI();
  }
}

rollerViewport.addEventListener("click", () => {
  if (
    state.currentMode !== 4 &&
    !state.isPaused &&
    !state.isTapFrenzy &&
    !state.isGameOver &&
    !(state.tutorialActive && !isTutorialInteractiveStep())
  ) {
    mobileInput.focus({ preventScroll: true });
  }
});

// Battlefield canvas direct click / tap shooting during 5-second Boss Knockdown
if (survivorCanvas) {
  survivorCanvas.addEventListener("pointerdown", (e) => {
    if (!window.SurvivorEngine || !window.SurvivorEngine.isTapFrenzyActive()) return;
    e.preventDefault();
    const rect = survivorCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    window.SurvivorEngine.handleCanvasTap(x, y);
  });
}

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

// Page 1: Home Page Menu & Top-Right Rewrite Alert Button
if (btnHomeStart) {
  btnHomeStart.addEventListener("click", () => {
    playKeystrokeSound(false);
    state.practiceTarget = "normal";
    state.rewriteCustomWords = null;
    syncRewriteBanners();
    navigateTo("page-visual-mode");
  });
}

if (btnHomeHistory) {
  btnHomeHistory.addEventListener("click", () => {
    playKeystrokeSound(false);
    openHistoryPage("records");
  });
}

if (btnHomeSettings) {
  btnHomeSettings.addEventListener("click", () => {
    playKeystrokeSound(false);
    navigateTo("page-settings");
  });
}

if (btnHomeRewrite) {
  btnHomeRewrite.addEventListener("click", () => {
    playKeystrokeSound(false);
    openHistoryPage("rewrite");
  });
}

// History Page Tabs & Actions
if (tabBtnRewrite) {
  tabBtnRewrite.addEventListener("click", () => {
    playKeystrokeSound(false);
    state.historyTab = "rewrite";
    renderHistoryPage();
  });
}

if (tabBtnRecords) {
  tabBtnRecords.addEventListener("click", () => {
    playKeystrokeSound(false);
    state.historyTab = "records";
    renderHistoryPage();
  });
}

if (btnStartRewriteAll) {
  btnStartRewriteAll.addEventListener("click", () => {
    playKeystrokeSound(false);
    launchRewriteSelection(null);
  });
}

if (btnClearRecords) {
  btnClearRecords.addEventListener("click", () => {
    const clearableCount = state.historyRecords.filter(canClearHistoryRecord).length;
    if (clearableCount === 0) return;
    playKeystrokeSound(false);
    // Keep any record that still has un-rewritten missed words!
    state.historyRecords = state.historyRecords.filter((rec) => !canClearHistoryRecord(rec));
    saveHistoryRecords();
    renderHistoryPage();
  });
}

// Page 2: Visual Mode Selection (简洁模式 / 僵尸模式)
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

if (btnHome) {
  btnHome.addEventListener("click", () => {
    playKeystrokeSound(false);
    navigateHome();
  });
}

btnResumeFromSettings.addEventListener("click", () => {
  playKeystrokeSound(false);
  navigateBack();
});

btnReplayTutorial.addEventListener("click", () => {
  playKeystrokeSound(false);
  // Preserve the player's current visualMode (Original Mode replays Minimalist tutorial & stays in Original Mode!)
  const inSessionOrModes =
    state.history.includes("page-game") || state.history.includes("page-modes");
  const targetVisualMode = inSessionOrModes ? state.visualMode : state.visualMode || "game";
  resetTutorialsForVisualMode(targetVisualMode);
  state.practiceTarget = "normal";
  state.rewriteCustomWords = null;
  state.visualMode = targetVisualMode;
  syncVisualModeUI();
  const modeToRun = state.history.includes("page-game") ? state.currentMode : 1;
  state.history = ["page-home", "page-visual-mode", "page-modes"];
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
  if (state.missedWords.length > 0) {
    recordExitedRunToHistory();
  }
  startGameMode(state.currentMode);
});

if (btnPauseQuit) {
  btnPauseQuit.addEventListener("click", () => {
    playKeystrokeSound(false);
    openQuitConfirmModal();
  });
}

if (btnQuitCancel) {
  btnQuitCancel.addEventListener("click", () => {
    playKeystrokeSound(false);
    closeQuitConfirmModal();
  });
}

if (btnQuitConfirm) {
  btnQuitConfirm.addEventListener("click", () => {
    playKeystrokeSound(false);
    confirmQuitGame();
  });
}

btnRetry.addEventListener("click", () => {
  playKeystrokeSound(false);
  startGameMode(state.currentMode);
});

btnSwitchMode.addEventListener("click", () => {
  playKeystrokeSound(false);
  window.SurvivorEngine.stop();
  state.history = ["page-home", "page-visual-mode", "page-modes"];
  updateNavigationUI();
});

if (btnGameoverHistory) {
  btnGameoverHistory.addEventListener("click", () => {
    playKeystrokeSound(false);
    const targetTab = state.missedWords.length > 0 ? "rewrite" : "records";
    openHistoryPage(targetTab, true);
  });
}

if (btnGameoverSwitchDiff) {
  btnGameoverSwitchDiff.addEventListener("click", () => {
    const targetDiff = btnGameoverSwitchDiff.dataset.targetDifficulty;
    if (targetDiff && DIFFICULTY_PRESETS[targetDiff]) {
      playKeystrokeSound(false);
      setDifficulty(targetDiff);
      startGameMode(state.currentMode);
    }
  });
}

// Best Kills Accordion on Visual Mode Page (Collapsed shows ONLY active difficulty)
const bestKillsAccordionEl = document.getElementById("best-kills-accordion");
const btnBestKillsToggle = document.getElementById("btn-best-kills-toggle");
if (btnBestKillsToggle && bestKillsAccordionEl) {
  btnBestKillsToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    playKeystrokeSound(false);
    const willOpen = !bestKillsAccordionEl.classList.contains("is-open");
    setBestKillsAccordionOpen(willOpen);
  });

  document.querySelectorAll("#best-kills-panel .best-kills-row").forEach((row) => {
    row.addEventListener("click", (e) => {
      e.stopPropagation();
      const diffId = row.dataset.difficulty;
      if (diffId && DIFFICULTY_PRESETS[diffId]) {
        playKeystrokeSound(false);
        setDifficulty(diffId);
        setBestKillsAccordionOpen(false);
      }
    });
  });

  document.addEventListener("click", (e) => {
    if (
      bestKillsAccordionEl.classList.contains("is-open") &&
      !bestKillsAccordionEl.contains(e.target)
    ) {
      setBestKillsAccordionOpen(false);
    }
  });
}

// Difficulty Selector on Mode Selection Page
document.querySelectorAll("#difficulty-selector .difficulty-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const diffId = btn.dataset.difficulty;
    if (diffId && DIFFICULTY_PRESETS[diffId]) {
      playKeystrokeSound(false);
      setDifficulty(diffId);
    }
  });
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
  AmbientSfxPlayer.updateVolume();
  syncBgmPlayback();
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

  const isConfirmKey = e.key === "Enter" || e.key === " " || e.code === "Space";

  // During non-interactive tutorial steps, Enter/Space advances smoothly
  if (state.tutorialActive && !isTutorialInteractiveStep()) {
    if (isConfirmKey) {
      e.preventDefault();
      playKeystrokeSound(false);
      advanceTutorialStep();
    }
    return;
  }

  // During interactive Audio step, Enter/Space advances only AFTER player has tried playing pronunciation
  if (state.tutorialActive && getCurrentTutorialStepId() === "audio") {
    if (isConfirmKey) {
      e.preventDefault();
      if (state.tutorialAudioTested) {
        playKeystrokeSound(false);
        advanceTutorialStep();
      } else if (state.currentMode === 4) {
        playKeystrokeSound(false);
        syncTutorialAudioStepUI("请先按键盘 1–4 或点击黄色喇叭 🔊 试听任意选项的发音！");
      }
      return;
    }
  }

  // During interactive Rush step, Enter/Space submits selected card in Mode 4 (before rush), or advances AFTER rush
  if (state.tutorialActive && getCurrentTutorialStepId() === "rush") {
    if (isConfirmKey) {
      e.preventDefault();
      if (state.tutorialRushTriggered) {
        playKeystrokeSound(false);
        advanceFromTutorialRushStep();
      } else if (state.currentMode === 4) {
        if (state.mode4SelectedIndex >= 0) {
          submitMode4Choice(state.mode4SelectedIndex);
        } else {
          playKeystrokeSound(false);
          syncTutorialRushStepUI("请先按键盘 1–4 选中红色高亮的错误卡片，再按空格或回车提交！");
        }
      }
      return;
    }
  }

  if (e.key === "Escape") {
    e.preventDefault();
    if (state.isQuitConfirmOpen) {
      closeQuitConfirmModal();
      return;
    }
    if (state.visualMode === "game") {
      setPaused(!state.isPaused);
    }
    return;
  }

  if (state.isPaused || state.isCountingDown || state.isStageBannerOpen || state.isTapFrenzy) return;

  if (e.key === "Tab") {
    e.preventDefault();
    replayCurrentQuestionAudio();
    if (state.tutorialActive && getCurrentTutorialStepId() === "audio" && state.currentMode !== 2) {
      triggerTutorialAudioExperience();
    }
    return;
  }

  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;

  if (state.currentMode === 4) {
    if (/^[1-4]$/.test(e.key)) {
      e.preventDefault();
      const idx = parseInt(e.key, 10) - 1;
      selectMode4Option(idx, { speak: true });
      return;
    }
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      const lockedIdx = getTutorialLockedMode4Index();
      if (lockedIdx >= 0) {
        selectMode4Option(lockedIdx, { speak: true });
        return;
      }
      const count = state.mode4Options.length || 4;
      const nextIdx =
        state.mode4SelectedIndex < 0
          ? e.key === "ArrowLeft"
            ? count - 1
            : 0
          : (state.mode4SelectedIndex + (e.key === "ArrowRight" ? 1 : -1) + count) % count;
      selectMode4Option(nextIdx, { speak: true });
      return;
    }
    if (isConfirmKey) {
      e.preventDefault();
      if (state.mode4SelectedIndex >= 0) {
        submitMode4Choice(state.mode4SelectedIndex);
      } else {
        playKeystrokeSound(false);
        updateMode4SelectionUI(true);
        if (state.tutorialActive && getCurrentTutorialStepId() === "practice") {
          updateTutorialMode4PracticeGuidance("请先按键盘 1–4 试听并选中卡片，再按空格或回车提交！");
        }
      }
      return;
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
hydrateStaticZombieIcons();
syncDifficultyUI();
syncBestKillsUI();
updateDeviceHint();
syncBgmToggleUI();
syncVisualModeUI();
updateNavigationUI();
