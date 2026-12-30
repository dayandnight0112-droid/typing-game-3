// =========================================================================
// Survivor.io Style Vector Canvas Engine (6 Reference Heroes + Real-time Horde)
// Zero external image dependencies — crisp high-DPI vector rendering on PC/iPad/Mobile
// =========================================================================

(function (global) {
  const TUMBLER_ASSET_BASE = "assets/characters/tumbler/";

  // Modular Character Part Registry (extensible via SurvivorEngine.registerCharacterPart)
  const CHARACTER_PART_CATALOG = {
    bases: [
      { id: "t_base_000", name: "粉红底座", src: `${TUMBLER_ASSET_BASE}t_base_000.webp` },
      { id: "t_base_001", name: "活力橙底座", src: `${TUMBLER_ASSET_BASE}t_base_001.webp` },
      { id: "t_base_002", name: "西瓜底座", src: `${TUMBLER_ASSET_BASE}t_base_002.webp` }
    ],
    tops: [
      { id: "t_top_000", name: "EDU HERO T恤", src: `${TUMBLER_ASSET_BASE}t_top_000.webp` },
      { id: "t_top_001", name: "牛仔背带装", src: `${TUMBLER_ASSET_BASE}t_top_001.webp` }
    ],
    heads: [
      { id: "t_head_000", name: "粉蓬蓬头", src: `${TUMBLER_ASSET_BASE}t_head_000.webp` }
    ],
    hats: [
      { id: "none", name: "无帽子", backSrc: null, frontSrc: null },
      {
        id: "t_hat_001",
        name: "麦穗草帽",
        backSrc: `${TUMBLER_ASSET_BASE}t_hat_001_base.webp`,
        frontSrc: `${TUMBLER_ASSET_BASE}t_hat_001_f.webp`
      }
    ]
  };

  // Extensible Hero Preset Catalog (new characters can be added here or via SurvivorEngine.registerHero)
  const HERO_CATALOG = [
    {
      id: "tumbler_eduhero",
      name: "EDU HERO",
      fullName: "EDU HERO 不倒翁",
      renderer: "layered",
      style: "tumbler",
      parts: { base: "t_base_000", top: "t_top_000", head: "t_head_000", hat: "none" }
    },
    {
      id: "tumbler_farmer",
      name: "麦田农夫",
      fullName: "麦田农夫不倒翁",
      renderer: "layered",
      style: "tumbler",
      parts: { base: "t_base_001", top: "t_top_001", head: "t_head_000", hat: "t_hat_001" }
    },
    {
      id: "tumbler_melon",
      name: "西瓜勇士",
      fullName: "西瓜草帽不倒翁",
      renderer: "layered",
      style: "tumbler",
      parts: { base: "t_base_002", top: "t_top_000", head: "t_head_000", hat: "t_hat_001" }
    },
    { id: "goggles", name: "护目镜", fullName: "护目镜特工", renderer: "vector", legacy: true },
    { id: "rocker", name: "摇滚", fullName: "摇滚乐手", renderer: "vector", legacy: true },
    { id: "punk", name: "朋克", fullName: "朋克刺客", renderer: "vector", legacy: true },
    { id: "mask", name: "面具", fullName: "面具游侠", renderer: "vector", legacy: true },
    { id: "detective", name: "侦探", fullName: "橘发侦探", renderer: "vector", legacy: true },
    { id: "cat", name: "猫咪", fullName: "猫咪医生", renderer: "vector", legacy: true }
  ];

  // Cached Image Loader for Modular Layered Characters & Future Character Assets
  const characterImageCache = new Map(); // src -> { img, loaded, error }

  function getCachedCharacterImage(src) {
    if (!src || typeof src !== "string") return null;
    let entry = characterImageCache.get(src);
    if (entry) return entry;

    const img = new Image();
    if (/^https?:\/\//i.test(src)) {
      img.crossOrigin = "anonymous";
    }
    entry = { img, loaded: false, error: false };
    img.onload = () => {
      entry.loaded = true;
    };
    img.onerror = () => {
      entry.error = true;
    };
    img.src = src;
    characterImageCache.set(src, entry);
    return entry;
  }

  function findPartInCatalog(category, id) {
    const list = CHARACTER_PART_CATALOG[category];
    if (!Array.isArray(list)) return null;
    return list.find((p) => p.id === id) || null;
  }

  // Resolve ordered back-to-front layer URLs from either explicit layer array, part IDs/URLs, or a hero preset
  function resolveCharacterLayerUrls(heroId, customParts = null) {
    const heroDef = HERO_CATALOG.find((h) => h.id === heroId) || null;

    // Explicit ordered layers array takes top priority (ideal for arbitrary future multi-layer characters)
    if (customParts && Array.isArray(customParts.layers) && customParts.layers.length > 0) {
      return {
        urls: customParts.layers.filter((u) => typeof u === "string" && u.trim()),
        style: customParts.style || (heroDef && heroDef.style) || "tumbler"
      };
    }

    if (heroDef && Array.isArray(heroDef.layers) && heroDef.layers.length > 0 && !customParts) {
      return {
        urls: heroDef.layers.filter((u) => typeof u === "string" && u.trim()),
        style: heroDef.style || "tumbler"
      };
    }

    const activeParts =
      customParts && typeof customParts === "object"
        ? { ...(heroDef && heroDef.parts ? heroDef.parts : {}), ...customParts }
        : heroDef && heroDef.renderer === "layered" && heroDef.parts
        ? heroDef.parts
        : null;

    if (!activeParts) return null;

    const basePart = activeParts.base ? findPartInCatalog("bases", activeParts.base) : null;
    const topPart = activeParts.top ? findPartInCatalog("tops", activeParts.top) : null;
    const headPart = activeParts.head ? findPartInCatalog("heads", activeParts.head) : null;
    const hatPart = activeParts.hat ? findPartInCatalog("hats", activeParts.hat) : null;

    const hatBackUrl = activeParts.hatBackUrl || (hatPart ? hatPart.backSrc : null);
    const baseUrl = activeParts.baseUrl || (basePart ? basePart.src : null);
    const topUrl = activeParts.topUrl || (topPart ? topPart.src : null);
    const headUrl = activeParts.headUrl || (headPart ? headPart.src : null);
    const hatFrontUrl = activeParts.hatFrontUrl || (hatPart ? hatPart.frontSrc : null);

    // Exact Z-order: Hat Back -> Tumbler Base -> Outfit Top -> Head -> Hat Front
    const urls = [hatBackUrl, baseUrl, topUrl, headUrl, hatFrontUrl].filter(Boolean);
    if (urls.length === 0) return null;

    return {
      urls,
      style: activeParts.style || (heroDef && heroDef.style) || "tumbler"
    };
  }

  function preloadCharacterLayers(urls) {
    if (!Array.isArray(urls)) return;
    urls.forEach((src) => getCachedCharacterImage(src));
  }

  // Warm-preload default Edu Hero tumbler layers immediately
  preloadCharacterLayers(resolveCharacterLayerUrls("tumbler_eduhero")?.urls);

  // -----------------------------------------------------------------------
  // Custom 3D Tumbler Zombie Sprite Catalog (All Non-Boss Zombies + Helmet Debris)
  // Lazy-preloaded when entering Zombie Mode (0 KB downloaded on Home / Minimalist Mode)
  // -----------------------------------------------------------------------
  const ZOMBIE_SPRITE_BASE = "assets/zombies/";
  const ZOMBIE_SPRITE_CATALOG = {
    normal:           { src: `${ZOMBIE_SPRITE_BASE}normal.png`,           drawH: 56 },
    cone:             { src: `${ZOMBIE_SPRITE_BASE}cone.png`,             drawH: 68 },
    helmet:           { src: `${ZOMBIE_SPRITE_BASE}helmet.png`,           drawH: 66 },
    brute:            { src: `${ZOMBIE_SPRITE_BASE}brute.png`,            drawH: 66 },
    football_armored: { src: `${ZOMBIE_SPRITE_BASE}football_armored.png?v=2`, drawH: 68 },
    football_broken:  { src: `${ZOMBIE_SPRITE_BASE}football_broken.png?v=2`,  drawH: 64 },
    football_helmet:  { src: `${ZOMBIE_SPRITE_BASE}football_helmet.png?v=2`,  drawH: 34 }
  };

  function getZombieSpriteEntry(key) {
    const spec = ZOMBIE_SPRITE_CATALOG[key];
    if (!spec) return null;
    const entry = getCachedCharacterImage(spec.src);
    return entry ? { ...entry, drawH: spec.drawH } : null;
  }

  function preloadZombieSprites() {
    Object.values(ZOMBIE_SPRITE_CATALOG).forEach((spec) => {
      if (spec && spec.src) getCachedCharacterImage(spec.src);
    });
  }

  // -----------------------------------------------------------------------
  // In-Game Battlefield Background Catalog (5 Painted Stage Maps + Flowing Ocean FX)
  // Switches once every 10 stages, starting with the grassland highway map (Stage 1-10).
  // Bottom foreground scenery is cropped off so the asphalt road stays wide & roomy
  // (like the classic spacious road) while upper scenery keeps natural proportions!
  // -----------------------------------------------------------------------
  const STAGES_PER_BATTLE_BG = 10;

  const BATTLE_BG_CATALOG = [
    {
      id: "highway",
      name: "阳光森林公路",
      src: "background/highway.jpg",
      // Full-screen proportions: generous bright sky/trees above road for transparent typing overlay
      cropTopNorm: 0.03,
      roadTopNorm: 0.498,
      dashTopNorm: 0.580,
      dashBottomNorm: 0.602,
      roadBottomNorm: 0.696,
      cropBottomNorm: 0.815,
      targetRoadTop: 0.47,
      targetRoadBottom: 0.90
    },
    {
      id: "toytown",
      name: "玩具小镇街道",
      src: "background/toytown.jpg",
      // Full-screen proportions: sky + cozy shops above road, spacious road below
      cropTopNorm: 0.04,
      roadTopNorm: 0.506,
      dashTopNorm: 0.573,
      dashBottomNorm: 0.592,
      roadBottomNorm: 0.692,
      cropBottomNorm: 0.775,
      targetRoadTop: 0.47,
      targetRoadBottom: 0.90
    },
    {
      id: "ocean_bridge",
      name: "碧海跨海高桥",
      src: "background/ocean_bridge.jpg",
      // Full-screen proportions: sunny sky + flowing upper ocean above bridge rail, wide bridge road below
      cropTopNorm: 0.03,
      roadTopNorm: 0.508,
      dashTopNorm: 0.580,
      dashBottomNorm: 0.602,
      roadBottomNorm: 0.688,
      cropBottomNorm: 0.805,
      targetRoadTop: 0.47,
      targetRoadBottom: 0.90,
      animatedOcean: true,
      ocean: {
        horizonNorm: 0.295,
        upperWaterEndNorm: 0.449
      }
    },
    {
      id: "dunes",
      name: "金色沙丘公路",
      src: "background/dunes.jpg",
      // Full-screen proportions: golden sky + dunes above road, sand shoulder at bottom
      cropTopNorm: 0.02,
      roadTopNorm: 0.478,
      dashTopNorm: 0.531,
      dashBottomNorm: 0.549,
      roadBottomNorm: 0.622,
      cropBottomNorm: 0.725,
      targetRoadTop: 0.47,
      targetRoadBottom: 0.90
    },
    {
      id: "snowy",
      name: "雪松冬日公路",
      src: "background/snowy.jpg",
      // Full-screen proportions: snowy sky + pine forest above road, snowbank at bottom
      cropTopNorm: 0.02,
      roadTopNorm: 0.480,
      dashTopNorm: 0.531,
      dashBottomNorm: 0.549,
      roadBottomNorm: 0.606,
      cropBottomNorm: 0.715,
      targetRoadTop: 0.47,
      targetRoadBottom: 0.90
    }
  ];

  function getBattleBgIndexForStage(stageNumber) {
    const safeStage = Math.max(1, Math.floor(stageNumber || 1));
    return Math.floor((safeStage - 1) / STAGES_PER_BATTLE_BG) % BATTLE_BG_CATALOG.length;
  }

  const battleBgCache = new Map(); // id -> { img, loaded, error, oceanCache }

  function buildOceanWaterCache(img, oceanSpec) {
    if (!img || !img.naturalWidth || !oceanSpec) return null;
    try {
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;

      // Seamless horizontally mirrored strip for Upper Ocean (horizon -> bridge top rail)
      const uY = Math.round(oceanSpec.horizonNorm * ih);
      const uH = Math.max(8, Math.round((oceanSpec.upperWaterEndNorm - oceanSpec.horizonNorm) * ih));
      const upperCanvas = document.createElement("canvas");
      upperCanvas.width = iw * 2;
      upperCanvas.height = uH;
      const uCtx = upperCanvas.getContext("2d");
      uCtx.drawImage(img, 0, uY, iw, uH, 0, 0, iw, uH);
      uCtx.save();
      uCtx.translate(iw * 2, 0);
      uCtx.scale(-1, 1);
      uCtx.drawImage(img, 0, uY, iw, uH, 0, 0, iw, uH);
      uCtx.restore();

      return {
        upperCanvas,
        upperPeriodW: iw * 2,
        upperSrcH: uH
      };
    } catch (_) {
      return null;
    }
  }

  function getBattleBgEntry(bgDef) {
    if (!bgDef) return null;
    let entry = battleBgCache.get(bgDef.id);
    if (entry) return entry;

    const img = new Image();
    entry = { img, loaded: false, error: false, oceanCache: null };
    img.onload = () => {
      entry.loaded = true;
      if (bgDef.animatedOcean && bgDef.ocean) {
        entry.oceanCache = buildOceanWaterCache(img, bgDef.ocean);
      }
    };
    img.onerror = () => {
      entry.error = true;
    };
    img.src = encodeURI(bgDef.src);
    battleBgCache.set(bgDef.id, entry);
    return entry;
  }

  // Lazy-load battlefield backgrounds on demand (never download all 5 maps on Home or Minimalist Mode)
  function preloadBattleBgForStage(stageNumber) {
    const idx = getBattleBgIndexForStage(stageNumber);
    const currentBg = BATTLE_BG_CATALOG[idx];
    if (currentBg) getBattleBgEntry(currentBg);
    const nextBg = BATTLE_BG_CATALOG[(idx + 1) % BATTLE_BG_CATALOG.length];
    if (nextBg) getBattleBgEntry(nextBg);
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const radius = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  // -----------------------------------------------------------------------
  // Reference-Matched Weapon & Supply Vector Renderers (Zero White Boxes)
  // -----------------------------------------------------------------------

  // 1. Survivor.io Revolver Pistol (design example/162942.png)
  function drawRevolverWeapon(ctx, x, y, scale = 0.78, angle = 0, chargeGlow = 0, muzzleFlash = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // Back hammer
    ctx.fillStyle = "#94a3b8";
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-10, -8);
    ctx.lineTo(-16, -13);
    ctx.lineTo(-12, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Trigger guard
    ctx.fillStyle = "#64748b";
    roundRectPath(ctx, -4, 2, 14, 9, 4);
    ctx.fill();
    ctx.stroke();

    // Brown curved revolver grip + gold bottom cap + gold rivet
    ctx.fillStyle = "#92400e";
    ctx.beginPath();
    ctx.moveTo(-13, -1);
    ctx.quadraticCurveTo(-5, -3, -3, 15);
    ctx.lineTo(-16, 17);
    ctx.quadraticCurveTo(-18, 6, -13, -1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f59e0b";
    roundRectPath(ctx, -16.5, 13.5, 14, 4.5, 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#facc15";
    ctx.strokeStyle = "#b45309";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(-9.5, 4.5, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Metallic barrel + tiny front sight
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 3.2;
    ctx.fillStyle = "#cbd5e1";
    roundRectPath(ctx, 12, -11, 14, 13, 3);
    ctx.fill();
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(13, -4, 12, 5);
    roundRectPath(ctx, 12, -11, 14, 13, 3);
    ctx.stroke();

    ctx.fillStyle = "#94a3b8";
    ctx.beginPath();
    ctx.arc(22, -12, 2.5, Math.PI, 0);
    ctx.fill();
    ctx.stroke();

    // Chunky Revolver Cylinder
    ctx.fillStyle = "#cbd5e1";
    roundRectPath(ctx, -6, -13, 21, 18, 4);
    ctx.fill();
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(-5, -4, 19, 8);
    roundRectPath(ctx, -6, -13, 21, 18, 4);
    ctx.stroke();

    // Twin Glowing Orange-Gold Cylinder Slots
    [-9.5, -2.5].forEach((sy) => {
      ctx.fillStyle = chargeGlow > 0 ? "#22c55e" : "#f97316";
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 1.8;
      roundRectPath(ctx, -2, sy, 12, 4.4, 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = chargeGlow > 0 ? "#bbf7d0" : "#fde047";
      ctx.fillRect(0, sy + 1.1, 8, 2);
    });

    if (chargeGlow > 0) {
      ctx.fillStyle = `rgba(74, 222, 128, ${Math.min(0.85, chargeGlow * 2.5)})`;
      ctx.beginPath();
      ctx.arc(27, -4.5, 4 + chargeGlow * 8, 0, Math.PI * 2);
      ctx.fill();
    }

    if (muzzleFlash > 0) {
      ctx.fillStyle = "#fef08a";
      ctx.strokeStyle = "#f97316";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(27, -4.5);
      ctx.lineTo(41, -16);
      ctx.lineTo(35, -6);
      ctx.lineTo(49, -4.5);
      ctx.lineTo(35, -1);
      ctx.lineTo(41, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  // 2. Survivor.io Double-Barrel Shotgun (design example/163003.png)
  function drawShotgunWeapon(ctx, x, y, scale = 0.88, angle = 0, chargeGlow = 0, muzzleFlash = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 3;

    // Orange Wooden Grip
    ctx.fillStyle = "#ea580c";
    roundRectPath(ctx, -8, 4, 8, 12, 2.5);
    ctx.fill();
    ctx.stroke();

    // Angled Orange-Amber Wooden Stock
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.moveTo(-25, 0);
    ctx.lineTo(-9, -3);
    ctx.lineTo(-9, 9);
    ctx.lineTo(-26, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fde047";
    ctx.fillRect(-23, 1, 12, 2.2);

    // Stacked Silver-Steel Barrels
    ctx.fillStyle = "#cbd5e1";
    roundRectPath(ctx, 4, -10, 29, 6.5, 2);
    ctx.fill();
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(5, -9, 27, 2);
    roundRectPath(ctx, 4, -10, 29, 6.5, 2);
    ctx.stroke();

    ctx.fillStyle = "#94a3b8";
    roundRectPath(ctx, 4, -3.5, 28, 6.2, 2);
    ctx.fill();
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(5, -2.5, 26, 1.8);
    roundRectPath(ctx, 4, -3.5, 28, 6.2, 2);
    ctx.stroke();

    // Front sight
    ctx.fillStyle = "#64748b";
    ctx.fillRect(28, -12.5, 4, 2.5);
    ctx.strokeRect(28, -12.5, 4, 2.5);

    // Dark Slate Receiver
    ctx.fillStyle = "#475569";
    roundRectPath(ctx, -11, -9.5, 18, 16, 3.5);
    ctx.fill();
    ctx.fillStyle = "#64748b";
    ctx.fillRect(-9, -8, 14, 3);
    roundRectPath(ctx, -11, -9.5, 18, 16, 3.5);
    ctx.stroke();

    if (chargeGlow > 0) {
      ctx.fillStyle = `rgba(250, 204, 21, ${Math.min(0.85, chargeGlow * 2.5)})`;
      ctx.beginPath();
      ctx.arc(34, -4, 5 + chargeGlow * 9, 0, Math.PI * 2);
      ctx.fill();
    }

    if (muzzleFlash > 0) {
      ctx.fillStyle = "#fef08a";
      ctx.strokeStyle = "#f97316";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(34, -4);
      ctx.lineTo(54, -20);
      ctx.lineTo(45, -7);
      ctx.lineTo(63, -4);
      ctx.lineTo(45, 3);
      ctx.lineTo(54, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  // 3. Cyan Snowflake Frost Bomb (design example/202631.png — standalone, no white box)
  function drawFreezeBombSprite(ctx, x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 2.8;

    // Curling Frost Vapor/Fuse
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.moveTo(-3, -20);
    ctx.quadraticCurveTo(-5, -29, 5, -33);
    ctx.quadraticCurveTo(9, -31, 4, -26);
    ctx.quadraticCurveTo(1, -24, 3, -20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bottom Cyan Rim
    ctx.fillStyle = "#0891b2";
    roundRectPath(ctx, -13, 13, 26, 7, 3.5);
    ctx.fill();
    ctx.stroke();

    // Glowing Aqua-Cyan Orb
    ctx.fillStyle = "#22d3ee";
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = "#06b6d4";
    ctx.beginPath();
    ctx.arc(6, 2, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#22d3ee";
    ctx.beginPath();
    ctx.arc(-2, -1, 14, 0, Math.PI * 2);
    ctx.fill();

    // Top White Ice Scallop Collar
    ctx.fillStyle = "#e0f2fe";
    ctx.beginPath();
    ctx.moveTo(-19, -18);
    ctx.lineTo(19, -18);
    ctx.lineTo(19, -10);
    ctx.quadraticCurveTo(12, -5, 6, -10);
    ctx.quadraticCurveTo(0, -4, -6, -10);
    ctx.quadraticCurveTo(-13, -5, -19, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bottom White Ice Scallop Base
    ctx.fillStyle = "#bae6fd";
    ctx.beginPath();
    ctx.moveTo(-19, 18);
    ctx.lineTo(19, 18);
    ctx.lineTo(19, 9);
    ctx.quadraticCurveTo(11, 5, 5, 11);
    ctx.quadraticCurveTo(0, 15, -5, 11);
    ctx.quadraticCurveTo(-12, 5, -19, 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.stroke();

    // Top Neck Ring
    ctx.fillStyle = "#22d3ee";
    roundRectPath(ctx, -10, -22, 20, 7.5, 4);
    ctx.fill();
    ctx.stroke();

    // Glossy Highlight
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(-11.5, -2.5, 2.2, 4.5, 0.3, 0, Math.PI * 2);
    ctx.fill();

    // Center 6-Point Snowflake
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 3.2;
    for (let a = 0; a < 3; a++) {
      const ang = (a * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * -8, Math.sin(ang) * -8);
      ctx.lineTo(Math.cos(ang) * 8, Math.sin(ang) * 8);
      ctx.stroke();
    }
    ctx.strokeStyle = "#f0f9ff";
    ctx.lineWidth = 1.9;
    for (let a = 0; a < 3; a++) {
      const ang = (a * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * -7.5, Math.sin(ang) * -7.5);
      ctx.lineTo(Math.cos(ang) * 7.5, Math.sin(ang) * 7.5);
      ctx.stroke();
    }

    // Twin Diamond Sparkles
    [-11.5, 11.5].forEach((sx) => {
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#111111";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(sx, -3.5);
      ctx.lineTo(sx + 2.2, 0);
      ctx.lineTo(sx, 3.5);
      ctx.lineTo(sx - 2.2, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    ctx.restore();
  }

  // 4. Yellow-Band Cartoon Hazard Bomb (design example/165005.png)
  function drawHazardBombSprite(ctx, x, y, scale = 1, angle = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 2.8;

    // Tail Fins
    ctx.fillStyle = "#52525b";
    ctx.beginPath();
    ctx.moveTo(-6, -14);
    ctx.lineTo(-15, -24);
    ctx.lineTo(-11, -30);
    ctx.lineTo(-3, -24);
    ctx.lineTo(3, -24);
    ctx.lineTo(11, -30);
    ctx.lineTo(15, -24);
    ctx.lineTo(6, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#71717a";
    roundRectPath(ctx, -2.5, -28, 5, 13, 2);
    ctx.fill();
    ctx.stroke();

    // Gunmetal Body + Bright Yellow Hazard Band
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 2, 15, 20, 0, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = "#52525b";
    ctx.fillRect(-18, -22, 36, 48);
    ctx.fillStyle = "#3f3f46";
    ctx.fillRect(5, -22, 15, 48);

    ctx.fillStyle = "#facc15";
    ctx.fillRect(-18, -8, 36, 18);
    ctx.fillStyle = "#eab308";
    ctx.fillRect(6, -8, 14, 18);

    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-18, -8);
    ctx.lineTo(18, -8);
    ctx.moveTo(-18, 10);
    ctx.lineTo(18, 10);
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(-9.5, -11, 2.2, 4.5, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-12, -5, 2.8, 11);
    ctx.restore();

    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(0, 2, 15, 20, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Trefoil Hazard Emblem
    ctx.save();
    ctx.translate(0, 1);
    ctx.fillStyle = "#27272a";
    for (let i = 0; i < 3; i++) {
      const a0 = -Math.PI / 2 + (i * Math.PI * 2) / 3 - 0.42;
      const a1 = a0 + 0.84;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 7.2, a0, a1);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(0, 0, 2.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#27272a";
    ctx.beginPath();
    ctx.arc(0, 0, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  // 5. Sleek Heavy Bomber Ground Shadow (glides across road surface)
  function drawBomberSilhouettePath(ctx, s) {
    ctx.beginPath();
    ctx.moveTo(95 * s, 0);
    ctx.quadraticCurveTo(75 * s, -12 * s, 32 * s, -14 * s);
    ctx.lineTo(-18 * s, -98 * s);
    ctx.lineTo(-42 * s, -94 * s);
    ctx.lineTo(-22 * s, -34 * s);
    ctx.lineTo(-68 * s, -12 * s);
    ctx.lineTo(-92 * s, -36 * s);
    ctx.lineTo(-104 * s, -32 * s);
    ctx.lineTo(-88 * s, 0);
    ctx.lineTo(-104 * s, 32 * s);
    ctx.lineTo(-92 * s, 36 * s);
    ctx.lineTo(-68 * s, 12 * s);
    ctx.lineTo(-22 * s, 34 * s);
    ctx.lineTo(-42 * s, 94 * s);
    ctx.lineTo(-18 * s, 98 * s);
    ctx.lineTo(32 * s, 14 * s);
    ctx.quadraticCurveTo(75 * s, 12 * s, 95 * s, 0);
    ctx.closePath();
  }

  function drawBomberGroundShadow(ctx, bs, entityScale) {
    ctx.save();
    ctx.translate(bs.x, bs.y);
    ctx.scale(1.18 * entityScale, 0.92 * entityScale);

    ctx.fillStyle = "rgba(15, 23, 42, 0.14)";
    drawBomberSilhouettePath(ctx, 1.07);
    ctx.fill();

    ctx.fillStyle = "rgba(15, 23, 42, 0.34)";
    drawBomberSilhouettePath(ctx, 1.0);
    ctx.fill();

    ctx.restore();
  }

  // 6. Standalone Glossy Red Heart Pickup (zero white box)
  function drawHeartPickupSprite(ctx, x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    ctx.fillStyle = "#ef4444";
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.bezierCurveTo(-18, 4, -19, -12, -8, -14);
    ctx.bezierCurveTo(-2, -15, 0, -9, 0, -7);
    ctx.bezierCurveTo(0, -9, 2, -15, 8, -14);
    ctx.bezierCurveTo(19, -12, 18, 4, 0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fecdd3";
    ctx.beginPath();
    ctx.ellipse(-7, -7, 3.4, 2.2, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const SUPPLY_SHOWCASE_META = {
    heal: { label: "生命回复 +1", accent: "#fb7185" },
    shotgun: { label: "散弹枪 · 10秒", accent: "#facc15" },
    freeze: { label: "冰冻炸弹", accent: "#38bdf8" },
    missile: { label: "空袭导弹", accent: "#fb923c" }
  };

  // Clockwise rotating alternating yellow & white sunburst rays behind revealed items
  function drawSunburstRays(ctx, x, y, outerR, rotation, alpha) {
    if (alpha <= 0.01 || outerR <= 2) return;
    const rayCount = 16; // 8 yellow + 8 white alternating beams
    const sliceAngle = (Math.PI * 2) / rayCount;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation); // Positive angle rotates clockwise in Canvas 2D
    ctx.globalAlpha = alpha;

    const yellowGrad = ctx.createRadialGradient(0, 0, outerR * 0.06, 0, 0, outerR);
    yellowGrad.addColorStop(0, "rgba(254, 240, 138, 0.98)");
    yellowGrad.addColorStop(0.54, "rgba(250, 204, 21, 0.84)");
    yellowGrad.addColorStop(0.86, "rgba(250, 204, 21, 0.28)");
    yellowGrad.addColorStop(1, "rgba(250, 204, 21, 0)");

    const whiteGrad = ctx.createRadialGradient(0, 0, outerR * 0.06, 0, 0, outerR);
    whiteGrad.addColorStop(0, "rgba(255, 255, 255, 0.98)");
    whiteGrad.addColorStop(0.54, "rgba(255, 255, 255, 0.78)");
    whiteGrad.addColorStop(0.86, "rgba(255, 255, 255, 0.22)");
    whiteGrad.addColorStop(1, "rgba(255, 255, 255, 0)");

    for (let i = 0; i < rayCount; i++) {
      const startA = i * sliceAngle;
      const endA = startA + sliceAngle;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, outerR, startA, endA);
      ctx.closePath();
      ctx.fillStyle = i % 2 === 0 ? yellowGrad : whiteGrad;
      ctx.fill();
    }

    // Soft bright center glow so the item silhouette pops sharply over the rays
    const coreGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, outerR * 0.46);
    coreGrad.addColorStop(0, "rgba(255, 255, 255, 0.96)");
    coreGrad.addColorStop(0.55, "rgba(254, 240, 138, 0.58)");
    coreGrad.addColorStop(1, "rgba(250, 204, 21, 0)");
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(0, 0, outerR * 0.46, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawFourPointSparkle(ctx, x, y, r, color, alpha = 1) {
    if (alpha <= 0.01 || r <= 0.5) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(0, 0, r, 0);
    ctx.quadraticCurveTo(0, 0, 0, r);
    ctx.quadraticCurveTo(0, 0, -r, 0);
    ctx.quadraticCurveTo(0, 0, 0, -r);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Standalone Floating Supply Drop with Sunburst Showcase -> Flight to Hero
  function drawFloatingSupply(ctx, d, time, entityScale) {
    const itemScale = (typeof d.scale === "number" ? d.scale : 1) * entityScale;
    const rayAlpha = typeof d.rayAlpha === "number" ? d.rayAlpha : 0;
    const rayRadiusScale = typeof d.rayRadiusScale === "number" ? d.rayRadiusScale : 1;
    const rayAngle = typeof d.rayAngle === "number" ? d.rayAngle : time * 1.25;
    const meta = SUPPLY_SHOWCASE_META[d.kind] || SUPPLY_SHOWCASE_META.shotgun;

    ctx.save();

    // 1. Clockwise yellow & white sunburst rays behind the item during pop & showcase
    if (rayAlpha > 0.01) {
      const outerR = 66 * entityScale * rayRadiusScale;
      drawSunburstRays(ctx, d.x, d.y, outerR, rayAngle, rayAlpha);

      // Subtle orbiting sparkles during showcase
      for (let i = 0; i < 4; i++) {
        const ang = rayAngle * 0.7 + (Math.PI * 2 * i) / 4;
        const dist = (32 + Math.sin(time * 7 + i * 1.7) * 6) * entityScale * rayRadiusScale;
        const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(time * 8 + i * 2.1));
        drawFourPointSparkle(
          ctx,
          d.x + Math.cos(ang) * dist,
          d.y + Math.sin(ang) * dist,
          (i % 2 === 0 ? 6.5 : 5) * entityScale * twinkle,
          i % 2 === 0 ? "#ffffff" : "#fde047",
          rayAlpha * twinkle
        );
      }
    } else {
      // Soft trailing aura while flying to hero
      const auraColor =
        d.kind === "heal"
          ? "rgba(244, 63, 94, 0.3)"
          : d.kind === "shotgun"
          ? "rgba(250, 204, 21, 0.34)"
          : d.kind === "freeze"
          ? "rgba(34, 211, 238, 0.34)"
          : "rgba(251, 146, 60, 0.34)";
      ctx.fillStyle = auraColor;
      ctx.beginPath();
      ctx.arc(d.x, d.y, 22 * itemScale, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Item sprite on top of the sunburst
    if (d.kind === "heal") drawHeartPickupSprite(ctx, d.x, d.y, 0.92 * itemScale);
    else if (d.kind === "shotgun") drawShotgunWeapon(ctx, d.x - 4 * itemScale, d.y + 2 * itemScale, 0.82 * itemScale, -0.2);
    else if (d.kind === "freeze") drawFreezeBombSprite(ctx, d.x, d.y + 3 * itemScale, 0.84 * itemScale);
    else if (d.kind === "missile") drawHazardBombSprite(ctx, d.x, d.y, 0.78 * itemScale, 0.38);

    // 3. Item name callout badge below the item during showcase
    if (rayAlpha > 0.15) {
      const labelAlpha = Math.min(1, rayAlpha * 1.15);
      const fontSize = Math.max(12, Math.round(13.5 * entityScale));
      const labelText = `获得 ${meta.label}!`;
      ctx.save();
      ctx.globalAlpha = labelAlpha;
      ctx.font = `900 ${fontSize}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const textW = ctx.measureText(labelText).width;
      const pillW = textW + 22 * entityScale;
      const pillH = Math.max(22, 24 * entityScale);
      const pillX = d.x - pillW / 2;
      const pillY = d.y + 34 * entityScale;

      ctx.fillStyle = "rgba(17, 24, 39, 0.88)";
      ctx.strokeStyle = meta.accent;
      ctx.lineWidth = 2.2;
      roundRectPath(ctx, pillX, pillY, pillW, pillH, pillH / 2);
      ctx.fill();
      ctx.stroke();

      ctx.lineWidth = 3;
      ctx.strokeStyle = "#111111";
      ctx.fillStyle = "#fef9c3";
      ctx.strokeText(labelText, d.x, pillY + pillH / 2 + 0.5);
      ctx.fillText(labelText, d.x, pillY + pillH / 2 + 0.5);
      ctx.restore();
    }

    ctx.restore();
  }

  // -----------------------------------------------------------------------
  // Draw any of the 6 Survivor.io heroes (or a backend-supplied custom avatar)
  // Centered at (0, 0), nominal height ~56px before scaling
  // -----------------------------------------------------------------------
  function drawTumblerLeftHandGrip(ctx, x, y, angle = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // Cute soft-3D peach paw matching the tumbler's arm shading, gripping the weapon handle
    const grad = ctx.createRadialGradient(-1.4, -1.4, 0.6, 0, 0, 5.0);
    grad.addColorStop(0, "#ffefe3");
    grad.addColorStop(0.55, "#fac6a3");
    grad.addColorStop(1, "#df946e");

    ctx.fillStyle = grad;
    ctx.strokeStyle = "rgba(165, 92, 58, 0.55)";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(0, 0, 4.1, 3.3, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Soft glossy highlight dot on top of knuckle
    ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
    ctx.beginPath();
    ctx.ellipse(-1.2, -1.2, 1.5, 0.9, -0.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawTumblerShootFace(ctx, drawX, drawY, drawSize) {
    // Exact normalized coordinates matching t_head_000.webp right-facing eyes
    const lx = drawX + 0.58 * drawSize;
    const ly = drawY + 0.49 * drawSize;
    const rx = drawX + 0.651 * drawSize;
    const ry = drawY + 0.483 * drawSize;

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Soft peach eye-mask ovals covering the idle black oval eyes cleanly without touching pink hair
    ctx.fillStyle = "#fde0ca";
    ctx.beginPath();
    ctx.ellipse(lx, ly, 2.2, 3.1, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fbd4b8";
    ctx.beginPath();
    ctx.ellipse(rx, ry, 2.0, 3.0, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle rosy cheek blushes
    ctx.fillStyle = "rgba(244, 114, 146, 0.36)";
    ctx.beginPath();
    ctx.ellipse(lx - 1.9, ly + 2.3, 1.45, 0.85, 0, 0, Math.PI * 2);
    ctx.ellipse(rx + 1.4, ry + 2.2, 1.25, 0.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cute shooting expression: "> 。<"
    ctx.strokeStyle = "#231815";
    ctx.lineWidth = 1.65;

    // Left eye ">"
    ctx.beginPath();
    ctx.moveTo(lx - 1.45, ly - 1.6);
    ctx.lineTo(lx + 1.15, ly);
    ctx.lineTo(lx - 1.45, ly + 1.6);
    ctx.stroke();

    // Right eye "<"
    ctx.beginPath();
    ctx.moveTo(rx + 1.35, ry - 1.55);
    ctx.lineTo(rx - 1.05, ry);
    ctx.lineTo(rx + 1.35, ry + 1.55);
    ctx.stroke();

    // Tiny cute "。" mouth centered below the squinting eyes
    const mx = (lx + rx) * 0.5 + 0.25;
    const my = (ly + ry) * 0.5 + 2.75;
    ctx.fillStyle = "#fda4af";
    ctx.strokeStyle = "#231815";
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.arc(mx, my, 1.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  function drawHeroSprite(ctx, heroId, opts = {}) {
    const {
      time = 0,
      scale = 1,
      recoil = 0,
      muzzleFlash = 0,
      chargeGlow = 0,
      hitFlash = 0,
      healGlow = 0,
      hasShotgun = false,
      showWeapon = true,
      showShadow = true,
      aimAngle = 0,
      shootFace = false,
      customAvatarImg = null,
      characterParts = null
    } = opts;

    const layeredSpec =
      !(customAvatarImg && customAvatarImg.complete && customAvatarImg.naturalWidth > 0)
        ? resolveCharacterLayerUrls(heroId, characterParts)
        : null;
    const isTumbler = Boolean(layeredSpec && layeredSpec.style === "tumbler");
    const bob = isTumbler ? Math.abs(Math.sin(time * 4.4)) * 1.1 : Math.sin(time * 6.5) * 2.1;
    const wobbleAngle = isTumbler ? Math.sin(time * 4.4) * 0.068 - recoil * 0.017 : 0;

    ctx.save();
    ctx.scale(scale, scale);
    ctx.translate(-recoil, isTumbler ? 0 : bob);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // Soft Healing Aura
    if (healGlow > 0) {
      ctx.fillStyle = `rgba(74, 222, 128, ${Math.min(0.42, healGlow * 0.45)})`;
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ground Oval Shadow
    if (showShadow) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
      ctx.beginPath();
      ctx.ellipse(0, 26 - (isTumbler ? 0 : bob), isTumbler ? 18 : 20, 6.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    let drewLayered = false;

    // 1. Single-image backend custom avatar override
    if (customAvatarImg && customAvatarImg.complete && customAvatarImg.naturalWidth > 0) {
      const maxDim = 58;
      const ratio = Math.min(maxDim / customAvatarImg.naturalWidth, maxDim / customAvatarImg.naturalHeight);
      const dw = customAvatarImg.naturalWidth * ratio;
      const dh = customAvatarImg.naturalHeight * ratio;
      ctx.drawImage(customAvatarImg, -dw / 2, 24 - dh, dw, dh);
    } else if (layeredSpec && layeredSpec.urls.length > 0) {
      // 2. Modular Layered Character Renderer (Tumbler & future multi-layer characters)
      const entries = layeredSpec.urls.map((src) => getCachedCharacterImage(src));
      const readyEntries = entries.filter((e) => e && e.loaded && e.img.naturalWidth > 0);
      if (readyEntries.length > 0) {
        drewLayered = true;
        const drawSize = 68;
        ctx.save();
        if (isTumbler) {
          // Authentic tumbler rock pivoting cleanly around the rounded base bottom
          ctx.translate(0, 25);
          ctx.rotate(wobbleAngle);
          ctx.translate(0, -25 - bob);
        }
        const drawX = -drawSize / 2;
        const drawY = 26 - drawSize * 0.97;
        for (const entry of readyEntries) {
          ctx.drawImage(entry.img, drawX, drawY, drawSize, drawSize);
        }

        // Cute "> 。<" shooting expression drawn directly on face inside tumbler transform!
        if (shootFace) {
          drawTumblerShootFace(ctx, drawX, drawY, drawSize);
        }

        // Weapon held naturally by the character's forward Left Hand (moves with tumbler wobble!)
        if (showWeapon) {
          if (hasShotgun) {
            drawShotgunWeapon(ctx, 24.5, 6.8, 0.54, aimAngle, chargeGlow, muzzleFlash);
            drawTumblerLeftHandGrip(ctx, 21.6, 11.4, aimAngle);
          } else {
            drawRevolverWeapon(ctx, 23.0, 6.8, 0.5, aimAngle, chargeGlow, muzzleFlash);
            drawTumblerLeftHandGrip(ctx, 17.8, 10.6, aimAngle);
          }
        }
        ctx.restore();
      }
    }

    if (!drewLayered && !(customAvatarImg && customAvatarImg.complete && customAvatarImg.naturalWidth > 0)) {
      // 3. Built-in vector fallback (for legacy hero IDs or while layered images warm up on first frame)
      // Two Pointy Chibi Black Legs
      ctx.fillStyle = "#111111";
      ctx.beginPath();
      ctx.moveTo(-10, 14);
      ctx.lineTo(-7, 25);
      ctx.lineTo(-2, 16);
      ctx.moveTo(4, 16);
      ctx.lineTo(8, 25);
      ctx.lineTo(12, 14);
      ctx.fill();

      ctx.strokeStyle = "#111111";
      ctx.lineWidth = 3.5;

      if (heroId === "goggles") {
      // 1. Goggle Survivor (Screenshot 111151)
      ctx.fillStyle = "#272226";
      roundRectPath(ctx, -24, -6, 12, 22, 5);
      ctx.fill();
      ctx.stroke();

      // Main brown hoodie body
      ctx.fillStyle = "#5c343d";
      roundRectPath(ctx, -17, -25, 34, 42, 11);
      ctx.fill();
      ctx.stroke();

      // Grey inner shirt triangle
      ctx.fillStyle = "#b4b6be";
      ctx.beginPath();
      ctx.moveTo(-8, 17);
      ctx.lineTo(0, 4);
      ctx.lineTo(9, 17);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Face window
      ctx.fillStyle = "#f2c6b6";
      roundRectPath(ctx, -10, -14, 24, 15, 5);
      ctx.fill();
      ctx.stroke();

      // Eyes
      ctx.fillStyle = "#111111";
      ctx.beginPath();
      ctx.arc(-2, -7, 3.1, 0, Math.PI * 2);
      ctx.arc(9, -7, 3.1, 0, Math.PI * 2);
      ctx.fill();

      // Red bandana scarf
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.moveTo(-17, -1);
      ctx.lineTo(17, -1);
      ctx.lineTo(17, 7);
      ctx.lineTo(4, 13);
      ctx.lineTo(-17, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Oversized sky-blue ski goggles
      ctx.fillStyle = "#7dd3fc";
      roundRectPath(ctx, -14, -27, 31, 14, 7);
      ctx.fill();
      ctx.fillStyle = "#e0f2fe";
      ctx.beginPath();
      ctx.moveTo(-4, -25);
      ctx.lineTo(5, -25);
      ctx.lineTo(-1, -15);
      ctx.lineTo(-10, -15);
      ctx.closePath();
      ctx.fill();
      roundRectPath(ctx, -14, -27, 31, 14, 7);
      ctx.stroke();
    } else if (heroId === "rocker") {
      // 2. Rock Musician (Screenshot 111157)
      // Yellow ribbon bow on back-left
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.moveTo(-12, -18);
      ctx.lineTo(-22, -31);
      ctx.lineTo(-6, -26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Flowing red ponytail on left
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.moveTo(-15, -16);
      ctx.quadraticCurveTo(-24, -4, -26, 8);
      ctx.lineTo(-14, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Dark torso + crimson cape
      ctx.fillStyle = "#271b24";
      roundRectPath(ctx, -16, -21, 32, 38, 10);
      ctx.fill();
      ctx.stroke();

      // Left/Right crimson cape sides
      ctx.fillStyle = "#9f1d35";
      ctx.beginPath();
      ctx.moveTo(-16, 1);
      ctx.lineTo(-6, 1);
      ctx.lineTo(-12, 20);
      ctx.lineTo(-20, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Orange music note on chest
      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.arc(2, 11, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(3.5, 2, 2.6, 9);
      ctx.beginPath();
      ctx.moveTo(4, 2);
      ctx.lineTo(11, 5);
      ctx.lineTo(11, 8.5);
      ctx.lineTo(4, 5.5);
      ctx.closePath();
      ctx.fill();

      // Face
      ctx.fillStyle = "#f5d0c5";
      roundRectPath(ctx, -14, -15, 29, 17, 4);
      ctx.fill();
      ctx.stroke();

      // Cool half-lidded eyes
      ctx.fillStyle = "#111111";
      ctx.beginPath();
      ctx.arc(-4, -6, 3.1, 0, Math.PI);
      ctx.arc(8, -6, 3.1, 0, Math.PI);
      ctx.fill();
      ctx.fillRect(-7.5, -7.5, 7, 2.2);
      ctx.fillRect(4.5, -7.5, 7, 2.2);

      // Spiky bright red bangs
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.moveTo(-16, -12);
      ctx.quadraticCurveTo(-14, -27, 2, -26);
      ctx.quadraticCurveTo(16, -25, 17, -9);
      ctx.lineTo(10, -15);
      ctx.lineTo(4, -9);
      ctx.lineTo(-3, -16);
      ctx.lineTo(-10, -9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Spiked grey collar bands
      ctx.fillStyle = "#78716c";
      roundRectPath(ctx, -18, -2, 15, 7, 2);
      ctx.fill();
      ctx.stroke();
      roundRectPath(ctx, 6, -2, 12, 7, 2);
      ctx.fill();
      ctx.stroke();
    } else if (heroId === "punk") {
      // 3. Neon Punk Assassin (Screenshot 111204)
      // Face & undercut head
      ctx.fillStyle = "#f2c6c2";
      roundRectPath(ctx, -16, -22, 32, 38, 10);
      ctx.fill();

      // Brown shaved undercut side on left
      ctx.fillStyle = "#7f3848";
      roundRectPath(ctx, -16, -20, 10, 20, 4);
      ctx.fill();
      ctx.fillStyle = "#f2c6c2";
      ctx.fillRect(-15, -10, 8, 2.4);

      // Dark grey high collar & cloak
      ctx.fillStyle = "#4b4a59";
      roundRectPath(ctx, -18, 1, 36, 17, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#717182";
      roundRectPath(ctx, -18, -3, 36, 8, 3);
      ctx.fill();
      ctx.stroke();

      // Re-stroke head outline
      roundRectPath(ctx, -16, -22, 32, 22, 9);
      ctx.stroke();

      // Eyes
      ctx.fillStyle = "#111111";
      ctx.beginPath();
      ctx.arc(-2, -9, 3.2, 0, Math.PI * 2);
      ctx.arc(9, -9, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Sweeping hot-pink punk hair
      ctx.fillStyle = "#f43f8e";
      ctx.beginPath();
      ctx.moveTo(-13, -22);
      ctx.lineTo(4, -31);
      ctx.lineTo(8, -24);
      ctx.lineTo(22, -16);
      ctx.quadraticCurveTo(10, -11, 2, -16);
      ctx.lineTo(-1, -13);
      ctx.quadraticCurveTo(-10, -16, -13, -22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Neon lime-green clasp on cloak
      ctx.save();
      ctx.translate(10, 9);
      ctx.rotate(-0.6);
      ctx.fillStyle = "#a3e635";
      ctx.lineWidth = 2.6;
      roundRectPath(ctx, -6, -4, 5, 8, 1.5);
      ctx.fill();
      ctx.stroke();
      roundRectPath(ctx, 1, -4, 5, 8, 1.5);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (heroId === "mask") {
      // 4. Wasteland Gas Mask Ranger (Screenshot 111209)
      ctx.fillStyle = "#f5cfa0";
      ctx.beginPath();
      ctx.moveTo(-18, -26);
      ctx.quadraticCurveTo(10, -24, 17, -12);
      ctx.lineTo(17, 15);
      ctx.lineTo(-17, 15);
      ctx.lineTo(-19, -8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Brown coat underside
      ctx.fillStyle = "#4c2c24";
      roundRectPath(ctx, -13, 2, 26, 15, 4);
      ctx.fill();
      ctx.stroke();

      // Orange triangle scarf
      ctx.fillStyle = "#ea580c";
      ctx.beginPath();
      ctx.moveTo(-14, 1);
      ctx.lineTo(14, 1);
      ctx.lineTo(1, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Grey Gas Mask
      ctx.fillStyle = "#71717a";
      roundRectPath(ctx, -11, -17, 25, 20, 6);
      ctx.fill();
      ctx.stroke();

      // Glowing hot-pink eyes
      ctx.fillStyle = "#f43f5e";
      ctx.beginPath();
      ctx.ellipse(-2, -8, 3.1, 4.1, 0, 0, Math.PI * 2);
      ctx.ellipse(9, -8, 3.1, 4.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Dual breather filters
      ctx.fillStyle = "#52525b";
      roundRectPath(ctx, -16, -4, 9, 7, 3);
      ctx.fill();
      ctx.stroke();
      roundRectPath(ctx, 9, -4, 9, 7, 3);
      ctx.fill();
      ctx.stroke();
    } else if (heroId === "detective") {
      // 5. Orange-Haired Detective (Screenshot 111218)
      // White shirt + dark lower trim
      ctx.fillStyle = "#f1f5f9";
      roundRectPath(ctx, -15, -18, 30, 35, 9);
      ctx.fill();
      ctx.stroke();

      // Two shirt buttons
      ctx.fillStyle = "#332938";
      ctx.beginPath();
      ctx.arc(2, 6, 2.2, 0, Math.PI * 2);
      ctx.arc(2, 12, 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Face upper half
      ctx.fillStyle = "#f4cfc4";
      roundRectPath(ctx, -14, -16, 28, 18, 6);
      ctx.fill();
      ctx.stroke();

      // Eyes
      ctx.fillStyle = "#111111";
      ctx.beginPath();
      ctx.arc(-4, -7, 3.2, 0, Math.PI * 2);
      ctx.arc(8, -7, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // High-collar slate trench coat wings
      ctx.fillStyle = "#524c5c";
      ctx.beginPath();
      ctx.moveTo(-18, -1);
      ctx.lineTo(-2, -1);
      ctx.lineTo(-10, 20);
      ctx.lineTo(-21, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(7, -1);
      ctx.lineTo(18, -1);
      ctx.lineTo(17, 17);
      ctx.lineTo(11, 19);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Wavy voluminous orange hair
      ctx.fillStyle = "#ea580c";
      ctx.beginPath();
      ctx.moveTo(-21, -8);
      ctx.quadraticCurveTo(-18, -29, 0, -27);
      ctx.quadraticCurveTo(18, -28, 21, -8);
      ctx.lineTo(14, -10);
      ctx.quadraticCurveTo(10, -18, 2, -15);
      ctx.quadraticCurveTo(-8, -10, -21, -8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      // 6. Cat Medic (Screenshot 111228)
      // Cat Ears
      ctx.fillStyle = "#7b7882";
      ctx.beginPath();
      ctx.moveTo(-15, -16);
      ctx.lineTo(-12, -31);
      ctx.lineTo(-1, -21);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(4, -21);
      ctx.lineTo(14, -30);
      ctx.lineTo(16, -15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner pink ears
      ctx.fillStyle = "#e7b9c4";
      ctx.beginPath();
      ctx.moveTo(-12, -19);
      ctx.lineTo(-10, -26);
      ctx.lineTo(-4, -20);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(7, -20);
      ctx.lineTo(12, -25);
      ctx.lineTo(13, -18);
      ctx.fill();

      // Suit Bean Body
      ctx.fillStyle = "#484554";
      roundRectPath(ctx, -17, -22, 34, 39, 12);
      ctx.fill();
      ctx.stroke();

      // Grey Cat Head + White Triangle Chin
      ctx.fillStyle = "#7b7882";
      roundRectPath(ctx, -16, -21, 32, 22, 10);
      ctx.fill();
      ctx.fillStyle = "#f4f3f6";
      ctx.beginPath();
      ctx.moveTo(-16, -5);
      ctx.lineTo(2, -14);
      ctx.lineTo(16, -5);
      ctx.lineTo(16, 1);
      ctx.lineTo(-16, 1);
      ctx.closePath();
      ctx.fill();
      roundRectPath(ctx, -17, -22, 34, 39, 12);
      ctx.stroke();

      // Eyes + :3 mouth
      ctx.fillStyle = "#111111";
      ctx.beginPath();
      ctx.arc(-3, -11, 3.1, 0, Math.PI * 2);
      ctx.arc(9, -11, 3.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.lineWidth = 2.2;
      ctx.arc(0, -5, 2.4, 0, Math.PI);
      ctx.arc(5, -5, 2.4, 0, Math.PI);
      ctx.stroke();

      // Lime Medic Cross
      ctx.fillStyle = "#a3e635";
      ctx.fillRect(0, 4, 8, 3);
      ctx.fillRect(2.5, 1.5, 3, 8);

      // Golden Yellow Cape
      ctx.fillStyle = "#fbbf24";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-17, 0);
      ctx.lineTo(-3, 0);
      ctx.lineTo(-9, 20);
      ctx.lineTo(-22, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    } // end built-in vector hero branch

    // Held Weapon for legacy vector / single-avatar branch (layered tumbler draws weapon inside wobble transform)
    if (showWeapon && !drewLayered) {
      if (hasShotgun) {
        drawShotgunWeapon(ctx, 21, 5, 0.85, aimAngle, chargeGlow, muzzleFlash);
      } else {
        drawRevolverWeapon(ctx, 21, 7, 0.76, aimAngle, chargeGlow, muzzleFlash);
      }
    }

    // Hero Damage Red Flash Overlay
    if (hitFlash > 0) {
      ctx.fillStyle = `rgba(239, 68, 68, ${Math.min(0.55, hitFlash * 2)})`;
      roundRectPath(ctx, -20, -28, 40, 52, 12);
      ctx.fill();
    }

    ctx.restore();
  }

  // -----------------------------------------------------------------------
  // Draw Tumbler Zombie Football Helmet (uses custom 3D sprite with vector fallback)
  // -----------------------------------------------------------------------
  function drawFootballHelmet(ctx, x, y, scale = 1, cracked = false) {
    const sprite = getZombieSpriteEntry("football_helmet");
    if (sprite && sprite.loaded && sprite.img.naturalWidth > 0) {
      const h = sprite.drawH;
      const w = h * (sprite.img.naturalWidth / sprite.img.naturalHeight);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.drawImage(sprite.img, -w / 2, -h / 2, w, h);
      ctx.restore();
      return;
    }

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // Helmet outer crimson shell
    ctx.fillStyle = "#b91c1c";
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 16.5, Math.PI * 0.92, Math.PI * 2.12);
    ctx.lineTo(15, 7);
    ctx.lineTo(4, 7);
    ctx.lineTo(1, 1);
    ctx.lineTo(-14, 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crisp white racing stripe across helmet crown
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(0, -2, 13.5, Math.PI * 1.15, Math.PI * 1.82);
    ctx.lineTo(8, -11);
    ctx.lineTo(-9, -11);
    ctx.closePath();
    ctx.fill();

    // Gold/white side emblem dot
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(6.5, -2.5, 3, 0, Math.PI * 2);
    ctx.fill();

    // Steel faceguard cage protecting the front-left of the face
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(-19, 2);
    ctx.lineTo(-18, 9);
    ctx.lineTo(-5, 9);
    ctx.moveTo(-19, 5.5);
    ctx.lineTo(-7, 5.5);
    ctx.moveTo(-13, 1);
    ctx.lineTo(-13, 9);
    ctx.stroke();

    // Dark outline accents for cage readability
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-18.5, 1.5, 11.5, 7.5);

    if (cracked) {
      ctx.strokeStyle = "#111111";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-4, -14);
      ctx.lineTo(0, -7);
      ctx.lineTo(-4, -2);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawBossHead(ctx, boss, time, scale, isFrozen = false, isTargeted = false) {
    const s = scale * 1.05;
    const isHurt = boss.hurtTimer > 0;
    const isDowned = boss.knockdownTimer > 0 && !boss.defeated;
    const isSummoning = boss.summonAnimTimer > 0 && !isDowned && !boss.defeated;
    const mouthOpen = isSummoning
      ? Math.sin(Math.min(1, 1 - boss.summonAnimTimer / 1.15) * Math.PI)
      : 0;
    const bob = isFrozen || isDowned || boss.defeated ? 0 : Math.sin(time * 3.1) * 4.5 * s;
    const dropY = isDowned ? 22 * s : boss.defeated ? 10 * s : 0;
    const recoilX = isHurt ? Math.sin(boss.hurtTimer * 52) * 4.5 * s + 7 * s * Math.min(1, boss.hurtTimer / 0.25) : 0;
    const baseTilt = isDowned ? -0.26 : boss.defeated ? 0.12 : 0;
    const recoilTilt = baseTilt + (isHurt ? 0.08 * Math.min(1, boss.hurtTimer / 0.25) : 0);

    ctx.save();
    ctx.translate(boss.x + recoilX, boss.y + bob + dropY);
    ctx.scale(s, s);
    ctx.rotate(recoilTilt);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // Ground menacing shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.34)";
    ctx.beginPath();
    ctx.ellipse(-6, 62 - (bob + dropY) / s, 54, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    // Heavy mechanical collar / neck tube connecting to right edge (PvZ Zomboss silhouette)
    ctx.fillStyle = "#334155";
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 4;
    roundRectPath(ctx, 22, -26, 56, 56, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#64748b";
    roundRectPath(ctx, 30, -18, 12, 40, 4);
    ctx.fill();
    ctx.stroke();

    // Articulated Lower Jaw (drops wide open when summoning zombies!)
    const jawDrop = mouthOpen * 26;
    ctx.save();
    ctx.translate(-8, 22 + jawDrop);
    ctx.fillStyle = boss.skinColor;
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 4;
    roundRectPath(ctx, -38, -6, 64, 28, 13);
    ctx.fill();
    ctx.stroke();

    // Lower jaw jagged teeth when mouth opens
    if (jawDrop > 2) {
      ctx.fillStyle = "#fef9c3";
      ctx.strokeStyle = "#111111";
      ctx.lineWidth = 2.2;
      for (let tx = -28; tx <= 10; tx += 12) {
        ctx.beginPath();
        ctx.moveTo(tx, -5);
        ctx.lineTo(tx + 5, -15);
        ctx.lineTo(tx + 10, -5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();

    // Dark cavernous open mouth & glowing summon throat behind upper skull
    if (jawDrop > 2 || isHurt) {
      const cavityH = Math.max(isHurt ? 18 : 0, jawDrop + 16);
      ctx.fillStyle = "#2b0918";
      ctx.strokeStyle = "#111111";
      ctx.lineWidth = 3.5;
      roundRectPath(ctx, -44, 6, 56, cavityH, 10);
      ctx.fill();
      ctx.stroke();

      if (jawDrop > 4) {
        const glowGrad = ctx.createRadialGradient(-18, 12 + cavityH * 0.45, 3, -18, 12 + cavityH * 0.45, 28);
        glowGrad.addColorStop(0, "rgba(163, 230, 53, 0.92)");
        glowGrad.addColorStop(0.55, "rgba(132, 204, 22, 0.45)");
        glowGrad.addColorStop(1, "rgba(132, 204, 22, 0)");
        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.arc(-18, 12 + cavityH * 0.45, 28, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Main Colossal Zombie Cranium (PvZ giant head shape)
    ctx.fillStyle = boss.skinColor;
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-46, 12);
    ctx.quadraticCurveTo(-52, -38, -14, -52);
    ctx.quadraticCurveTo(28, -56, 36, -12);
    ctx.quadraticCurveTo(38, 16, 16, 20);
    ctx.lineTo(-42, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Forehead brain-ridge wrinkles (when not fully covered by helmet)
    if (!boss.hasHelmet) {
      ctx.strokeStyle = "rgba(17, 24, 39, 0.45)";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-26, -34);
      ctx.quadraticCurveTo(-8, -40, 12, -33);
      ctx.moveTo(-22, -25);
      ctx.quadraticCurveTo(-6, -30, 10, -24);
      ctx.stroke();
    }

    // Upper jagged teeth along upper lip
    ctx.fillStyle = "#fef9c3";
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 2.2;
    for (let tx = -38; tx <= 2; tx += 12) {
      ctx.beginPath();
      ctx.moveTo(tx, 16);
      ctx.lineTo(tx + 5, 25);
      ctx.lineTo(tx + 10, 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Boss Facial Expressions: Hurt / Stunned Downed vs Summoning vs Menacing Idle
    if (isHurt || isDowned || boss.defeated) {
      // Squeezed "> <" pain / knocked-out eyes
      ctx.strokeStyle = "#111111";
      ctx.lineWidth = 4.5;
      // Left eye ">"
      ctx.beginPath();
      ctx.moveTo(-36, -14);
      ctx.lineTo(-24, -7);
      ctx.lineTo(-36, 0);
      ctx.stroke();
      // Right eye "<"
      ctx.beginPath();
      ctx.moveTo(4, -14);
      ctx.lineTo(-8, -7);
      ctx.lineTo(4, 0);
      ctx.stroke();

      // Comic pain burst marks when actively taking hits
      if (isHurt) {
        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-54, -22);
        ctx.lineTo(-64, -28);
        ctx.moveTo(-56, -8);
        ctx.lineTo(-67, -8);
        ctx.stroke();
      }
    } else {
      // Glowing fierce eyes (bigger & wider when roaring to summon!)
      const eyeR = isSummoning ? 11.5 : 9.5;
      ctx.fillStyle = isSummoning ? "#fef08a" : "#fde047";
      ctx.strokeStyle = "#111111";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-28, -8, eyeR, 0, Math.PI * 2);
      ctx.arc(-2, -8, eyeR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Angry crimson pupils staring down the hero
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.arc(-31, -8, isSummoning ? 4.8 : 4, 0, Math.PI * 2);
      ctx.arc(-5, -8, isSummoning ? 4.8 : 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#111111";
      ctx.beginPath();
      ctx.arc(-32, -8, 2, 0, Math.PI * 2);
      ctx.arc(-6, -8, 2, 0, Math.PI * 2);
      ctx.fill();

      // Heavy furrowed villain eyebrows
      ctx.strokeStyle = "#111111";
      ctx.lineWidth = 4.5;
      const browLift = isSummoning ? -4 : 0;
      ctx.beginPath();
      ctx.moveTo(-40, -22 + browLift);
      ctx.lineTo(-18, -15 + browLift);
      ctx.moveTo(10, -22 + browLift);
      ctx.lineTo(-12, -15 + browLift);
      ctx.stroke();
    }

    // Tier 2+ Boss Armored Helmet (Stage 20+ distinctive upgrade!)
    if (boss.hasHelmet) {
      ctx.save();
      ctx.fillStyle = boss.helmetColor;
      ctx.strokeStyle = "#111111";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(-4, -18, 46, Math.PI * 1.02, Math.PI * 2.04);
      ctx.lineTo(42, -4);
      ctx.lineTo(14, -10);
      ctx.lineTo(10, -22);
      ctx.lineTo(-46, -20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Bold gold/white racing stripes on giant helmet
      ctx.fillStyle = boss.tier >= 3 ? "#facc15" : "#ffffff";
      ctx.beginPath();
      ctx.arc(-4, -22, 41, Math.PI * 1.24, Math.PI * 1.76);
      ctx.lineTo(22, -48);
      ctx.lineTo(-30, -48);
      ctx.closePath();
      ctx.fill();

      // Metallic rivets & cheek armor plate
      ctx.fillStyle = "#cbd5e1";
      ctx.strokeStyle = "#111111";
      ctx.lineWidth = 2.5;
      roundRectPath(ctx, 12, -22, 26, 22, 6);
      ctx.fill();
      ctx.stroke();

      // Heavy steel faceguard bar across forehead/jaw bridge
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-44, -16);
      ctx.lineTo(-54, -12);
      ctx.lineTo(-52, 4);
      ctx.lineTo(-32, 4);
      ctx.stroke();

      // Tier 3+ Overlord Spikes & Glowing Red Visor
      if (boss.hasSpikes) {
        ctx.fillStyle = "#facc15";
        ctx.strokeStyle = "#111111";
        ctx.lineWidth = 3;
        [-22, -4, 14].forEach((sx) => {
          ctx.beginPath();
          ctx.moveTo(sx - 7, -56);
          ctx.lineTo(sx, -74);
          ctx.lineTo(sx + 7, -56);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        });
      }
      if (boss.hasVisor && !isHurt) {
        ctx.fillStyle = "rgba(239, 68, 68, 0.52)";
        ctx.strokeStyle = "#f87171";
        ctx.lineWidth = 2;
        roundRectPath(ctx, -43, -18, 52, 16, 6);
        ctx.fill();
        ctx.stroke();
      }

      // Cracks on helmet when Boss is below 50% HP
      if (boss.helmetBroken) {
        ctx.strokeStyle = "#111111";
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(-18, -56);
        ctx.lineTo(-10, -42);
        ctx.lineTo(-20, -32);
        ctx.lineTo(-12, -22);
        ctx.stroke();
      }
      ctx.restore();
    }

    // White/red damage flash overlay when struck
    if (isHurt) {
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.45, boss.hurtTimer * 0.9)})`;
      ctx.beginPath();
      ctx.arc(-8, -10, 48, 0, Math.PI * 2);
      ctx.fill();
    }

    // Frosty sheen when Freeze pauses Boss summoning
    if (isFrozen) {
      ctx.fillStyle = "rgba(103, 232, 249, 0.34)";
      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-8, -8, 50, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Orbiting cartoon dizzy stars + pulsing tap prompt while Boss is knocked down!
    if (isDowned) {
      ctx.save();
      ctx.strokeStyle = "rgba(250, 204, 21, 0.72)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(-10, -56, 30, 8, 0, 0, Math.PI * 2);
      ctx.stroke();

      for (let st = 0; st < 3; st++) {
        const ang = time * 5.2 + (st * Math.PI * 2) / 3;
        const sx = -10 + Math.cos(ang) * 30;
        const sy = -56 + Math.sin(ang) * 8;
        ctx.fillStyle = "#facc15";
        ctx.strokeStyle = "#111111";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Pulsing tap crosshair ring inviting rapid clicks/taps!
      const tapPulse = 1 + Math.sin(time * 16) * 0.08;
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 3.2;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(-14, -4, 46 * tapPulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Yellow target crosshair when hero is directly locked onto the Boss
    if (isTargeted && !boss.defeated && !isDowned) {
      ctx.strokeStyle = "rgba(250, 204, 21, 0.92)";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(-20, -4, 30, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawBossTauntBubble(ctx, boss, m) {
    if (!boss || !boss.defeated || !boss.retreatTaunt) return;
    ctx.save();
    ctx.font = "900 13px sans-serif";
    const text = boss.retreatTaunt;
    const textW = ctx.measureText(text).width;
    const bw = Math.min(m.W - 40, Math.max(180, Math.ceil(textW) + 28));
    const bh = 38;
    const bx = Math.max(16, Math.min(m.W - bw - 16, boss.x - bw - 48 * m.entityScale));
    const by = Math.max(m.roadTop + 4, boss.y - 68 * m.entityScale);

    // Comic white speech bubble with bold black border
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 3;
    roundRectPath(ctx, bx, by, bw, bh, 12);
    ctx.fill();
    ctx.stroke();

    // Tail pointing right toward the retreating Boss
    ctx.beginPath();
    ctx.moveTo(bx + bw - 4, by + bh * 0.45);
    ctx.lineTo(bx + bw + 14, by + bh * 0.65);
    ctx.lineTo(bx + bw - 4, by + bh * 0.78);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Seam cover inside bubble
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(bx + bw - 7, by + bh * 0.46, 6, bh * 0.31);

    ctx.fillStyle = "#18181b";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, bx + bw / 2, by + bh / 2 + 1);
    ctx.restore();
  }

  function drawBossHealthBar(ctx, boss, m, isFrozen = false) {
    if (!boss || boss.defeated) return;
    const barW = Math.min(350, Math.max(220, m.W * 0.46));
    const barH = 14;
    const padX = 12;
    const panelW = barW + padX * 2;
    const panelH = 56;
    const px = Math.round((m.W - panelW) / 2);
    const py = m.W >= 660 ? 8 : 44;
    const isDowned = boss.knockdownTimer > 0;

    const jitterX = boss.hurtTimer > 0 ? Math.sin(boss.hurtTimer * 50) * 3 : 0;

    ctx.save();
    ctx.translate(jitterX, 0);

    // Imposing dark crimson-gold panel backdrop
    ctx.fillStyle = isDowned ? "rgba(69, 26, 3, 0.94)" : "rgba(15, 23, 42, 0.9)";
    ctx.strokeStyle = isDowned ? "#facc15" : boss.hurtTimer > 0 ? "#fef08a" : "#f59e0b";
    ctx.lineWidth = 2.8;
    roundRectPath(ctx, px, py, panelW, panelH, 12);
    ctx.fill();
    ctx.stroke();

    // Header row: Boss badge + name + HP readout
    ctx.fillStyle = isDowned ? "#f59e0b" : "#ef4444";
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 1.6;
    roundRectPath(ctx, px + padX, py + 5, 42, 15, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isDowned ? "#18181b" : "#ffffff";
    ctx.font = "900 10px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(isDowned ? "倒地!" : "BOSS", px + padX + 21, py + 13);

    ctx.fillStyle = "#fef08a";
    ctx.font = "900 12px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(boss.name, px + padX + 49, py + 13);

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 12px ui-monospace, SFMono-Regular, Menlo, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(`${boss.hp} / ${boss.maxHp}`, px + panelW - padX, py + 13);

    // Main HP bar track
    const bx = px + padX;
    const by = py + 23;
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#09090b";
    ctx.lineWidth = 2;
    roundRectPath(ctx, bx, by, barW, barH, 6);
    ctx.fill();

    // Lagging white-amber damage drain bar
    const lagRatio = Math.max(0, Math.min(1, boss.displayHp / boss.maxHp));
    if (lagRatio > 0) {
      ctx.fillStyle = "#fef08a";
      roundRectPath(ctx, bx + 1, by + 1, Math.max(0, (barW - 2) * lagRatio), barH - 2, 5);
      ctx.fill();
    }

    // Active crimson-to-orange HP gradient fill
    const hpRatio = Math.max(0, Math.min(1, boss.hp / boss.maxHp));
    if (hpRatio > 0) {
      const grad = ctx.createLinearGradient(bx, by, bx + barW, by);
      grad.addColorStop(0, "#dc2626");
      grad.addColorStop(0.55, "#ef4444");
      grad.addColorStop(1, "#f97316");
      ctx.fillStyle = grad;
      roundRectPath(ctx, bx + 1, by + 1, Math.max(0, (barW - 2) * hpRatio), barH - 2, 5);
      ctx.fill();
    }

    // 10 crisp major HP percentage ticks
    ctx.strokeStyle = "rgba(15, 23, 42, 0.55)";
    ctx.lineWidth = 1.4;
    for (let seg = 1; seg < 10; seg++) {
      const sx = bx + (barW * seg) / 10;
      ctx.beginPath();
      ctx.moveTo(sx, by + 1);
      ctx.lineTo(sx, by + barH - 1);
      ctx.stroke();
    }

    // Outer stroke of HP bar
    ctx.strokeStyle = "#09090b";
    ctx.lineWidth = 2;
    roundRectPath(ctx, bx, by, barW, barH, 6);
    ctx.stroke();

    // Bottom sub-row: either 5s Tap Frenzy countdown bar OR 5-hit Knockdown (Stagger) pip gauge
    const subY = by + barH + 5;
    if (isDowned) {
      const frenzyRatio = Math.max(0, Math.min(1, boss.knockdownTimer / boss.tapFrenzyDuration));
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      roundRectPath(ctx, bx, subY, barW, 10, 5);
      ctx.fill();
      ctx.fillStyle = "#facc15";
      roundRectPath(ctx, bx + 1, subY + 1, Math.max(0, (barW - 2) * frenzyRatio), 8, 4);
      ctx.fill();

      ctx.fillStyle = "#18181b";
      ctx.font = "900 9.5px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(
        `⚡ 狂点射击! ${boss.knockdownTimer.toFixed(1)}s · 已点 ${boss.tapHitsThisWindow} 下`,
        bx + barW / 2,
        subY + 5.5
      );
    } else {
      // 5-pip Stagger / Knockdown Gauge on the left
      ctx.fillStyle = "#fde68a";
      ctx.font = "800 9.5px sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(`击倒 ${boss.staggerHits}/${boss.staggerThreshold}`, bx, subY + 5);

      const pipsStartX = bx + 54;
      const pipW = 14;
      const pipGap = 4;
      for (let i = 0; i < boss.staggerThreshold; i++) {
        const filled = i < boss.staggerHits;
        ctx.fillStyle = filled ? "#facc15" : "rgba(255, 255, 255, 0.16)";
        ctx.strokeStyle = "#09090b";
        ctx.lineWidth = 1.2;
        roundRectPath(ctx, pipsStartX + i * (pipW + pipGap), subY + 1, pipW, 8, 3);
        ctx.fill();
        ctx.stroke();
      }

      // Compact summon countdown strip on the right
      const summonX = pipsStartX + boss.staggerThreshold * (pipW + pipGap) + 10;
      const summonW = Math.max(36, bx + barW - summonX);
      const summonProgress =
        boss.summonAnimTimer > 0
          ? 1
          : Math.max(0, Math.min(1, 1 - boss.summonTimer / boss.summonInterval));
      ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
      roundRectPath(ctx, summonX, subY + 2, summonW, 6, 3);
      ctx.fill();
      ctx.fillStyle = isFrozen ? "#22d3ee" : "#84cc16";
      roundRectPath(ctx, summonX, subY + 2, Math.max(0, summonW * summonProgress), 6, 3);
      ctx.fill();
    }

    ctx.restore();
  }

  // -----------------------------------------------------------------------
  function drawZombieSprite(ctx, z, time, isRushing, scale, isFrozen = false) {
    const spriteKey =
      z.type === "football"
        ? z.armorBroken
          ? "football_broken"
          : "football_armored"
        : ZOMBIE_SPRITE_CATALOG[z.type]
        ? z.type
        : "normal";
    const spriteEntry = getZombieSpriteEntry(spriteKey);

    if (spriteEntry && spriteEntry.loaded && spriteEntry.img.naturalWidth > 0) {
      const img = spriteEntry.img;
      const drawH = spriteEntry.drawH;
      const drawW = drawH * (img.naturalWidth / img.naturalHeight);
      const freq = isRushing ? 13.5 : z.type === "football" ? 6.8 : 5.6;
      const wobble = isFrozen ? 0 : Math.sin(time * freq + z.phase) * (isRushing ? 0.15 : 0.105);
      const hop = isFrozen ? 0 : Math.abs(Math.sin(time * freq + z.phase)) * (isRushing ? 3.2 : 1.6);
      const baseBottomY = 24;
      const topY = baseBottomY - drawH;

      ctx.save();
      ctx.translate(z.x, z.y);
      ctx.scale(scale, scale);
      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      // Ground Oval Shadow directly beneath rounded tumbler bottom
      ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
      ctx.beginPath();
      ctx.ellipse(0, baseBottomY + 1, Math.max(15, drawW * 0.42), 5.8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Authentic Roly-Poly Tumbler Rock pivoting cleanly around the rounded base bottom
      ctx.save();
      ctx.translate(0, baseBottomY);
      ctx.rotate(wobble);
      ctx.translate(0, -baseBottomY - hop);
      ctx.drawImage(img, -drawW / 2, topY, drawW, drawH);

      // Brief bright white hit flash on armored hit
      if (z.hurtFlash > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(0.62, z.hurtFlash * 2.4);
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.ellipse(0, topY + drawH * 0.52, drawW * 0.46, drawH * 0.46, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      // Compact Multi-HP Pip Bar for Elites (2 pips -> 1 pip cleanly above helmet/head)
      if ((z.maxHp || 1) > 1) {
        const pipCount = z.maxHp;
        const pipW = 11;
        const pipGap = 3.5;
        const totalW = pipCount * pipW + (pipCount - 1) * pipGap;
        const startX = -totalW / 2;
        const barY = topY - 10;
        for (let p = 0; p < pipCount; p++) {
          const filled = p < (z.hp || 0);
          ctx.fillStyle = filled ? (p === 1 ? "#facc15" : "#ef4444") : "rgba(15, 23, 42, 0.65)";
          ctx.strokeStyle = "#111111";
          ctx.lineWidth = 1.6;
          roundRectPath(ctx, startX + p * (pipW + pipGap), barY, pipW, 5.2, 2);
          ctx.fill();
          ctx.stroke();
        }
      }

      // Lock-on target reticle if nearest zombie
      if (z.isTargeted) {
        ctx.strokeStyle = "rgba(250, 204, 21, 0.92)";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, baseBottomY - drawH * 0.45, Math.max(22, drawW * 0.56), 0, Math.PI * 2);
        ctx.stroke();
      }

      // Semi-transparent Bold-Outlined Ice Block when Frozen
      if (isFrozen) {
        const iceW = drawW * 1.18;
        const iceH = drawH + 8;
        const iceX = -iceW / 2;
        const iceY = topY - 4;
        ctx.fillStyle = "rgba(103, 232, 249, 0.52)";
        ctx.strokeStyle = "#0284c7";
        ctx.lineWidth = 3;
        roundRectPath(ctx, iceX, iceY, iceW, iceH, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "rgba(255, 255, 255, 0.52)";
        ctx.beginPath();
        ctx.moveTo(iceX + iceW * 0.18, iceY + 4);
        ctx.lineTo(iceX + iceW * 0.42, iceY + 4);
        ctx.lineTo(iceX + iceW * 0.16, iceY + iceH * 0.56);
        ctx.lineTo(iceX + iceW * 0.06, iceY + iceH * 0.36);
        ctx.closePath();
        ctx.fill();
      }

      // Rush Alert "!" (suppressed while frozen solid)
      if (isRushing && !isFrozen) {
        const alertY = topY - ((z.maxHp || 1) > 1 ? 16 : 6);
        ctx.fillStyle = "#ef4444";
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 3.6;
        ctx.font = "900 19px sans-serif";
        ctx.textAlign = "center";
        ctx.strokeText("!", 0, alertY);
        ctx.fillText("!", 0, alertY);
      }

      ctx.restore();
      return;
    }

    // Automatic vector fallback while sprite PNGs finish warming up on first frame
    const zScale =
      scale * (z.type === "football" ? 1.12 : z.type === "brute" ? 1.18 : 1.0);
    const freq = isRushing ? 16 : z.type === "football" ? 8.6 : 7.2;
    const bob = isFrozen ? 0 : Math.abs(Math.sin(time * freq + z.phase)) * 4.2;
    const tilt = isFrozen ? 0 : Math.sin(time * freq + z.phase) * 0.085;

    ctx.save();
    ctx.translate(z.x, z.y - bob);
    ctx.scale(zScale, zScale);
    ctx.rotate(tilt);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // Ground Shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.27)";
    ctx.beginPath();
    ctx.ellipse(0, 23 + bob / zScale, 17, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pointy Legs
    ctx.fillStyle = "#111111";
    ctx.beginPath();
    ctx.moveTo(-8, 12);
    ctx.lineTo(-5, 22);
    ctx.lineTo(-1, 14);
    ctx.moveTo(3, 14);
    ctx.lineTo(7, 22);
    ctx.lineTo(10, 12);
    ctx.fill();

    const skin =
      z.type === "football"
        ? "#84cc16"
        : z.type === "helmet"
        ? "#94a3b8"
        : z.type === "brute"
        ? "#a855f7"
        : "#84cc16";
    const shirt =
      z.type === "football"
        ? "#b91c1c"
        : z.type === "cone"
        ? "#7c3aed"
        : z.type === "helmet"
        ? "#334155"
        : z.type === "brute"
        ? "#991b1b"
        : "#2563eb";

    // Outstretched Left-Pointing Zombie Arm
    ctx.fillStyle = skin;
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 3.2;
    roundRectPath(ctx, -23, -3, 13, 7, 3);
    ctx.fill();
    ctx.stroke();

    // Football Elite Broad Shoulder Pads (behind torso outline)
    if (z.type === "football") {
      ctx.fillStyle = "#dc2626";
      ctx.strokeStyle = "#111111";
      ctx.lineWidth = 3;
      roundRectPath(ctx, -18, -3, 36, 12, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-15, -1, 5, 8);
      ctx.fillRect(10, -1, 5, 8);
    }

    // Main Bean Torso
    ctx.fillStyle = shirt;
    roundRectPath(ctx, -14, -20, 28, 35, 10);
    ctx.fill();

    // Football Jersey White Chest Stripe
    if (z.type === "football") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-10, 4, 20, 4);
      ctx.fillStyle = "#facc15";
      ctx.fillRect(-4, 9, 8, 3);
    }

    // Upper Head Fill
    ctx.fillStyle = skin;
    roundRectPath(ctx, -14, -20, 28, 20, 9);
    ctx.fill();

    // Unified Bold Outline
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 3.5;
    roundRectPath(ctx, -14, -20, 28, 35, 10);
    ctx.stroke();

    // Collar divider
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(14, 0);
    ctx.stroke();

    // Eyes (facing left)
    ctx.fillStyle =
      z.type === "football" || z.type === "helmet" || z.type === "brute" ? "#ef4444" : "#fef08a";
    ctx.beginPath();
    ctx.arc(-7, -9, 3.6, 0, Math.PI * 2);
    ctx.arc(3, -9, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#111111";
    ctx.beginPath();
    ctx.arc(-8, -9, 1.5, 0, Math.PI * 2);
    ctx.arc(2, -9, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Headgear Accessories
    if (z.type === "football") {
      if (!z.armorBroken) {
        drawFootballHelmet(ctx, 0, -14, 1.0, false);
      } else {
        // Unhelmeted scruffy hair tuft + angry brows so player sees 1 HP remaining immediately!
        ctx.strokeStyle = "#111111";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-11, -14);
        ctx.lineTo(-4, -12);
        ctx.moveTo(7, -14);
        ctx.lineTo(0, -12);
        ctx.stroke();
        ctx.fillStyle = "#1e293b";
        ctx.beginPath();
        ctx.moveTo(-6, -20);
        ctx.lineTo(-2, -26);
        ctx.lineTo(2, -21);
        ctx.lineTo(6, -25);
        ctx.lineTo(8, -20);
        ctx.closePath();
        ctx.fill();
      }
    } else if (z.type === "cone") {
      ctx.fillStyle = "#f97316";
      ctx.strokeStyle = "#111111";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-13, -17);
      ctx.lineTo(13, -17);
      ctx.lineTo(2, -37);
      ctx.lineTo(-4, -37);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-6, -27, 11, 4);
    } else if (z.type === "helmet") {
      ctx.fillStyle = "#cbd5e1";
      ctx.strokeStyle = "#111111";
      ctx.lineWidth = 3;
      roundRectPath(ctx, -15, -28, 30, 14, 5);
      ctx.fill();
      ctx.stroke();
    } else if (z.type === "brute") {
      // Spiky dark mohawk
      ctx.fillStyle = "#1e1b4b";
      ctx.strokeStyle = "#111111";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-8, -20);
      ctx.lineTo(-4, -31);
      ctx.lineTo(1, -22);
      ctx.lineTo(7, -30);
      ctx.lineTo(10, -20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Brief white damage flash on armored hit
    if (z.hurtFlash > 0) {
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.65, z.hurtFlash * 2.5)})`;
      roundRectPath(ctx, -16, -22, 32, 38, 10);
      ctx.fill();
    }

    // Compact Multi-HP Pip Bar for Elites (shows 2 pips -> 1 pip cleanly!)
    if ((z.maxHp || 1) > 1) {
      const pipCount = z.maxHp;
      const pipW = 10;
      const pipGap = 3;
      const totalW = pipCount * pipW + (pipCount - 1) * pipGap;
      const startX = -totalW / 2;
      const barY = z.armorBroken ? -33 : -37;
      for (let p = 0; p < pipCount; p++) {
        const filled = p < (z.hp || 0);
        ctx.fillStyle = filled ? (p === 1 ? "#facc15" : "#ef4444") : "rgba(15, 23, 42, 0.65)";
        ctx.strokeStyle = "#111111";
        ctx.lineWidth = 1.6;
        roundRectPath(ctx, startX + p * (pipW + pipGap), barY, pipW, 4.8, 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Lock-on target reticle if nearest zombie
    if (z.isTargeted) {
      ctx.strokeStyle = "rgba(250, 204, 21, 0.9)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, -3, 21, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Semi-transparent Bold-Outlined Ice Block when Frozen
    if (isFrozen) {
      ctx.fillStyle = "rgba(103, 232, 249, 0.52)";
      ctx.strokeStyle = "#0284c7";
      ctx.lineWidth = 3;
      roundRectPath(ctx, -24, -26, 45, 50, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "rgba(255, 255, 255, 0.56)";
      ctx.beginPath();
      ctx.moveTo(-16, -22);
      ctx.lineTo(-5, -22);
      ctx.lineTo(-18, 8);
      ctx.lineTo(-22, -2);
      ctx.closePath();
      ctx.fill();
    }

    // Rush Alert "!" (suppressed while frozen solid)
    if (isRushing && !isFrozen) {
      ctx.fillStyle = "#ef4444";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3.5;
      ctx.font = "900 18px sans-serif";
      ctx.textAlign = "center";
      ctx.strokeText("!", 0, -35);
      ctx.fillText("!", 0, -35);
    }

    ctx.restore();
  }

  // -----------------------------------------------------------------------
  // Stage, Elite & Boss Configuration Catalogs (Extensible Architecture)
  // -----------------------------------------------------------------------
  const STAGE_BASE_LAYOUTS = {
    1: { normal: 5, elite: 0 },
    2: { normal: 7, elite: 0 },
    3: { normal: 6, elite: 2 },
    4: { normal: 7, elite: 3 },
    5: { normal: 8, elite: 3 },
    6: { normal: 8, elite: 4 },
    7: { normal: 9, elite: 4 },
    8: { normal: 10, elite: 5 },
    9: { normal: 10, elite: 6 }
  };

  const ELITE_CATALOG = {
    football: {
      id: "football",
      maxHp: 2,
      hasArmor: true,
      speedMult: 1.06,
      scaleMult: 1.12
    }
  };

  const DEFAULT_DIFFICULTY_CONFIG = {
    id: "normal",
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
    consecutiveWrongPenaltyCount: 0
  };

  function getBossConfigForStage(stage, diffCfg = DEFAULT_DIFFICULTY_CONFIG) {
    const bossTier = Math.max(1, Math.floor(stage / 10));
    const hpScale = diffCfg && typeof diffCfg.bossHpScale === "number" ? diffCfg.bossHpScale : 1.0;
    const rawHp = 100 + (bossTier - 1) * 50; // Stage 10: 100, Stage 20: 150, Stage 30: 200...
    const maxHp = Math.max(40, Math.round((rawHp * hpScale) / 5) * 5);
    const summonInterval = Math.max(9.0, 12.0 - Math.max(0, bossTier - 2) * 0.8);

    if (bossTier === 1) {
      return {
        tier: 1,
        variant: "giant_head",
        name: "巨首尸王",
        maxHp,
        staggerThreshold: 5,
        tapFrenzyDuration: 5.0,
        summonInterval,
        eliteEveryN: 0,
        hasHelmet: false,
        hasVisor: false,
        hasSpikes: false,
        skinColor: "#84cc16",
        helmetColor: "#b91c1c",
        retreatTaunt: "可恶！别得意，第 20 关我会戴着铁盔回来！"
      };
    }

    if (bossTier === 2) {
      return {
        tier: 2,
        variant: "helmet_warlord",
        name: "铁盔暴君",
        maxHp,
        staggerThreshold: 5,
        tapFrenzyDuration: 5.0,
        summonInterval,
        eliteEveryN: 3, // Every 2 normal zombies -> 1 elite zombie
        hasHelmet: true,
        hasVisor: false,
        hasSpikes: false,
        skinColor: "#65a30d",
        helmetColor: "#b91c1c",
        retreatTaunt: "不可能！我的铁盔居然撑不住…第 30 关等着瞧！"
      };
    }

    return {
      tier: bossTier,
      variant: "cyber_overlord",
      name: `重装尸皇 Lv.${bossTier}`,
      maxHp,
      staggerThreshold: 5,
      tapFrenzyDuration: 5.0,
      summonInterval,
      eliteEveryN: 2, // Alternating normal & elite on high endless tiers
      hasHelmet: true,
      hasVisor: true,
      hasSpikes: true,
      skinColor: "#4d7c0f",
      helmetColor: "#1e293b",
      retreatTaunt: `哼…记住今天，第 ${(bossTier + 1) * 10} 关我会更强地回来！`
    };
  }

  function getStageConfig(stage, diffCfg = DEFAULT_DIFFICULTY_CONFIG) {
    const safeStage = Math.max(1, Math.floor(stage));
    const slot = ((safeStage - 1) % 10) + 1;
    const cycle = Math.floor((safeStage - 1) / 10);
    const cfg = diffCfg || DEFAULT_DIFFICULTY_CONFIG;

    if (slot === 10) {
      return {
        stage: safeStage,
        isBoss: true,
        boss: getBossConfigForStage(safeStage, cfg)
      };
    }

    const base = STAGE_BASE_LAYOUTS[slot] || { normal: 8, elite: 2 };
    const normalCount = base.normal + cycle * 2;
    const rawElite = cycle > 0 ? Math.max(2, base.elite + cycle * 2) : base.elite;
    const eliteStartStage = typeof cfg.eliteStartStage === "number" ? cfg.eliteStartStage : 3;
    const eliteScale = typeof cfg.eliteScale === "number" ? cfg.eliteScale : 1.0;

    let eliteCount = 0;
    if (safeStage >= eliteStartStage) {
      const baseline = rawElite > 0 ? rawElite : Math.max(1, Math.floor(safeStage / 2));
      eliteCount = Math.max(0, Math.round(baseline * eliteScale));
    }

    return {
      stage: safeStage,
      isBoss: false,
      normalCount,
      eliteCount,
      totalCount: normalCount + eliteCount
    };
  }

  function buildStageSpawnQueue(stageCfg) {
    const queue = [];
    const total = stageCfg.normalCount + stageCfg.eliteCount;
    if (stageCfg.eliteCount <= 0) {
      for (let i = 0; i < total; i++) {
        queue.push({ kind: "normal", eliteType: null });
      }
      return queue;
    }

    // Spread elites evenly across the stage while keeping the opening zombie normal
    const elitePositions = new Set();
    const usableSlots = Math.max(1, total - 1);
    for (let e = 0; e < stageCfg.eliteCount; e++) {
      let pos = 1 + Math.floor(((e + 0.5) * usableSlots) / stageCfg.eliteCount);
      while (elitePositions.has(pos) && pos < total - 1) pos++;
      while (elitePositions.has(pos) && pos > 1) pos--;
      elitePositions.add(pos);
    }

    const eliteKeys = Object.keys(ELITE_CATALOG);
    for (let i = 0; i < total; i++) {
      if (elitePositions.has(i)) {
        const eliteType = eliteKeys[i % eliteKeys.length] || "football";
        queue.push({ kind: "elite", eliteType });
      } else {
        queue.push({ kind: "normal", eliteType: null });
      }
    }
    return queue;
  }

  // -----------------------------------------------------------------------
  // Main Real-time Game Engine Instance
  // -----------------------------------------------------------------------
  const SurvivorEngine = {
    HERO_CATALOG,
    CHARACTER_PART_CATALOG,
    ELITE_CATALOG,
    BATTLE_BG_CATALOG,
    getStageConfig,
    getBossConfigForStage,
    canvas: null,
    ctx: null,
    resizeObserver: null,
    rafId: null,
    lastTs: 0,

    // Dimensions
    W: 800,
    H: 340,
    dpr: 1,

    // Core Gameplay State
    running: false,
    paused: false,
    waitingCountdown: false,
    stageIntroHold: false,
    gameOver: false,
    tutorialMode: false,
    tutorialRushDemo: false,
    tutorialHoldPosition: false,
    difficultyConfig: { ...DEFAULT_DIFFICULTY_CONFIG },
    battleBgOverride: null, // Optional index (0..4) or id string to lock a specific stage background
    heroId: "tumbler_eduhero",
    characterParts: null,
    customAvatarUrl: null,
    customAvatarImg: null,
    maxHp: 3,
    hp: 3,
    kills: 0,
    wave: 1,
    stage: 1,
    stageTotalCount: 0,
    stageSpawnQueue: [],
    stageClearTimer: 0,
    waveBannerIsBoss: false,
    boss: null,
    time: 0,

    // FX & Supply Timers
    shakeTime: 0,
    rushTimer: 0,
    heroRecoil: 0,
    heroShootFaceTimer: 0,
    muzzleFlash: 0,
    chargeGlow: 0,
    heroHitFlash: 0,
    healGlow: 0,
    invulnTimer: 0,
    waveBannerTimer: 0,
    waveBannerText: "",
    shockwaves: [],

    // Supply Drop & Power-Up State (14% drop chance on answer-kill)
    SUPPLY_DROP_CHANCE: 0.14,
    SHOTGUN_DURATION: 10.0,
    FREEZE_DURATION: 5.0,
    shotgunTimer: 0,
    freezeTimer: 0,
    freezeWaveR: 0,
    supplyDrops: [],
    bomberShadow: null,
    airstrikeBombs: [],
    explosions: [],
    explosionFlash: 0,
    snowflakes: [],

    // Entities
    zombies: [],
    bullets: [],
    tapTracers: [],
    particles: [],
    flyingDebris: [],
    floatingTexts: [],
    expGems: [],
    spawnCooldown: 0.6,

    // Callbacks provided by script.js
    callbacks: {
      onHudUpdate: null,
      onStageChange: null,
      onStageIntro: null,
      onBgChange: null,
      onArmorBreak: null,
      onBossHit: null,
      onBossKnockdown: null,
      onTapFrenzyEnd: null,
      onTapFire: null,
      onBossDefeat: null,
      onDamage: null,
      onKill: null,
      onSupplyReveal: null,
      onSupplyPickup: null,
      onBomberFlyby: null,
      onAirstrikeExplosion: null,
      onLayoutUpdate: null,
      onGameOver: null
    },

    init(canvasEl, callbacks = {}) {
      this.canvas = canvasEl;
      this.ctx = canvasEl.getContext("2d");
      this.callbacks = { ...this.callbacks, ...callbacks };

      const handleResize = () => this.resize();
      if (typeof ResizeObserver !== "undefined" && canvasEl.parentElement) {
        this.resizeObserver = new ResizeObserver(handleResize);
        this.resizeObserver.observe(canvasEl.parentElement);
      }
      window.addEventListener("resize", handleResize);
      this.resize();
    },

    resize() {
      if (!this.canvas || !this.canvas.parentElement) return;
      const rect = this.canvas.parentElement.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      this.W = rect.width;
      this.H = rect.height;
      // Cap DPR at 1.75 for crisp rendering without overheating low-end laptops/Chromebooks
      this.dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      this.canvas.width = Math.floor(this.W * this.dpr);
      this.canvas.height = Math.floor(this.H * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.emitLayoutMetrics();
      if ((this.paused || this.gameOver) && !this.rafId) {
        this.render();
      }
    },

    emitLayoutMetrics() {
      if (typeof this.callbacks.onLayoutUpdate === "function" && this.W > 10 && this.H > 10) {
        this.callbacks.onLayoutUpdate(this.getLayoutMetrics());
      }
    },

    getActiveBattleBg() {
      if (this.battleBgOverride !== null && this.battleBgOverride !== undefined) {
        if (typeof this.battleBgOverride === "number") {
          const idx =
            ((Math.floor(this.battleBgOverride) % BATTLE_BG_CATALOG.length) +
              BATTLE_BG_CATALOG.length) %
            BATTLE_BG_CATALOG.length;
          return BATTLE_BG_CATALOG[idx];
        }
        const byId = BATTLE_BG_CATALOG.find((b) => b.id === this.battleBgOverride);
        if (byId) return byId;
      }
      const stageIdx = getBattleBgIndexForStage(this.stage);
      return BATTLE_BG_CATALOG[stageIdx] || BATTLE_BG_CATALOG[0];
    },

    // Lock or reset battlefield background (pass 0..4, bg id like "ocean_bridge", or null for auto per-stage)
    setBattleBackground(idOrIndex = null) {
      this.battleBgOverride = idOrIndex;
      const bg = this.getActiveBattleBg();
      if (bg) getBattleBgEntry(bg);
      if (bg && typeof this.callbacks.onBgChange === "function") {
        this.callbacks.onBgChange({ bgId: bg.id, bgName: bg.name, stage: this.stage });
      }
      return bg ? bg.id : null;
    },

    getLayoutMetrics() {
      const W = this.W;
      const H = this.H;
      const bg = this.getActiveBattleBg();
      const topRatio = bg && typeof bg.targetRoadTop === "number" ? bg.targetRoadTop : 0.47;
      const botRatio = bg && typeof bg.targetRoadBottom === "number" ? bg.targetRoadBottom : 0.90;
      // Guarantee generous headroom above the road on every laptop/monitor height so floating typing never touches the road
      const rawRoadTop = Math.round(H * topRatio);
      const minTypingHeadroom = Math.min(Math.round(H * 0.54), 210);
      const roadTop = Math.max(rawRoadTop, minTypingHeadroom);
      const roadBottom = Math.max(roadTop + 110, Math.round(H * botRatio));
      const roadHeight = Math.max(110, roadBottom - roadTop);
      // Safe upper boundary stays cleanly above both the asphalt road AND the upper silver guardrail
      const safeTypingBottom = Math.round(roadTop * 0.87);
      const topLawnH = Math.max(10, roadTop - 10);
      const curbH = 10;
      const bottomMarginH = Math.max(10, H - roadBottom);
      const entityScale = Math.max(0.76, Math.min(1.42, roadHeight / 230));
      const defenseX = Math.max(96, Math.min(220, W * 0.155));
      const heroX = Math.max(50, defenseX - Math.round(52 * entityScale));
      const heroY = Math.round(roadTop + roadHeight * 0.50);
      return {
        W,
        H,
        topLawnH,
        curbH,
        bottomMarginH,
        roadTop,
        roadBottom,
        roadHeight,
        safeTypingBottom,
        defenseX,
        heroX,
        heroY,
        entityScale,
        battleBg: bg
      };
    },

    registerCharacterPart(category, partDef) {
      if (!category || !partDef || !partDef.id) return false;
      if (!Array.isArray(CHARACTER_PART_CATALOG[category])) {
        CHARACTER_PART_CATALOG[category] = [];
      }
      const list = CHARACTER_PART_CATALOG[category];
      const idx = list.findIndex((p) => p.id === partDef.id);
      if (idx >= 0) {
        list[idx] = { ...list[idx], ...partDef };
      } else {
        list.push({ ...partDef });
      }
      if (partDef.src) getCachedCharacterImage(partDef.src);
      if (partDef.backSrc) getCachedCharacterImage(partDef.backSrc);
      if (partDef.frontSrc) getCachedCharacterImage(partDef.frontSrc);
      return true;
    },

    registerHero(heroDef) {
      if (!heroDef || !heroDef.id) return false;
      const entry = {
        renderer: heroDef.layers || heroDef.parts ? "layered" : "vector",
        style: "tumbler",
        ...heroDef
      };
      const idx = HERO_CATALOG.findIndex((h) => h.id === entry.id);
      if (idx >= 0) {
        HERO_CATALOG[idx] = entry;
      } else {
        // Insert new custom characters before legacy vector fallbacks
        const firstLegacyIdx = HERO_CATALOG.findIndex((h) => h.legacy);
        if (firstLegacyIdx >= 0) {
          HERO_CATALOG.splice(firstLegacyIdx, 0, entry);
        } else {
          HERO_CATALOG.push(entry);
        }
      }
      const spec = resolveCharacterLayerUrls(entry.id, null);
      if (spec) preloadCharacterLayers(spec.urls);
      return true;
    },

    setHero(heroId) {
      if (HERO_CATALOG.some((h) => h.id === heroId)) {
        this.heroId = heroId;
        const spec = resolveCharacterLayerUrls(this.heroId, this.characterParts);
        if (spec) preloadCharacterLayers(spec.urls);
      }
    },

    setCharacterParts(parts) {
      if (!parts || typeof parts !== "object") {
        this.characterParts = null;
      } else {
        this.characterParts = { ...parts };
      }
      const spec = resolveCharacterLayerUrls(this.heroId, this.characterParts);
      if (spec) preloadCharacterLayers(spec.urls);
    },

    setCustomAvatar(url) {
      if (!url || typeof url !== "string") {
        this.customAvatarUrl = null;
        this.customAvatarImg = null;
        return;
      }
      if (this.customAvatarUrl === url && this.customAvatarImg) return;
      this.customAvatarUrl = url;
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        if (this.customAvatarUrl === url) {
          this.customAvatarImg = img;
        }
      };
      img.onerror = () => {
        if (this.customAvatarUrl === url) {
          this.customAvatarImg = null;
        }
      };
      img.src = url;
    },

    start(options = {}) {
      this.resize();
      const diffCfg = {
        ...DEFAULT_DIFFICULTY_CONFIG,
        ...(options.difficultyConfig && typeof options.difficultyConfig === "object"
          ? options.difficultyConfig
          : {})
      };
      this.difficultyConfig = diffCfg;
      this.maxHp = Math.max(1, diffCfg.maxHp || 3);
      this.FREEZE_DURATION = typeof diffCfg.freezeDuration === "number" ? diffCfg.freezeDuration : 5.0;
      this.SUPPLY_DROP_CHANCE =
        typeof diffCfg.supplyDropChance === "number" ? diffCfg.supplyDropChance : 0.14;

      this.running = true;
      this.paused = false;
      this.waitingCountdown = Boolean(options.waitForCountdown);
      this.stageIntroHold = false;
      this.gameOver = false;
      this.tutorialMode = Boolean(options.tutorialMode);
      this.tutorialRushDemo = false;
      this.tutorialHoldPosition = false;
      this.hp = this.maxHp;
      this.kills = 0;
      this.stage = 1;
      this.wave = 1;
      this.stageTotalCount = 0;
      this.stageSpawnQueue = [];
      this.stageClearTimer = 0;
      this.waveBannerIsBoss = false;
      this.boss = null;
      this.time = 0;
      this.shakeTime = 0;
      this.rushTimer = 0;
      this.heroRecoil = 0;
      this.heroShootFaceTimer = 0;
      this.muzzleFlash = 0;
      this.chargeGlow = 0;
      this.heroHitFlash = 0;
      this.healGlow = 0;
      this.invulnTimer = 0;
      this.shotgunTimer = 0;
      this.freezeTimer = 0;
      this.freezeWaveR = 0;
      this.supplyDrops = [];
      this.bomberShadow = null;
      this.airstrikeBombs = [];
      this.explosions = [];
      this.explosionFlash = 0;
      this.snowflakes = [];
      this.waveBannerTimer = 0;
      this.waveBannerText = "";
      this.zombies = [];
      this.bullets = [];
      this.tapTracers = [];
      this.particles = [];
      this.flyingDebris = [];
      this.floatingTexts = [];
      this.expGems = [];
      this.shockwaves = [];
      this.spawnCooldown = 1.4;

      if (this.tutorialMode) {
        // Showcase zombie enters naturally from the right edge into view
        const m = this.getLayoutMetrics();
        this.zombies.push({
          id: 1001,
          x: m.W + 26,
          y: m.heroY,
          type: "normal",
          isElite: false,
          hp: 1,
          maxHp: 1,
          armorBroken: false,
          hurtFlash: 0,
          baseSpeed: 20,
          phase: 0,
          isTargeted: true
        });
      } else if (!this.waitingCountdown) {
        this.setupStage(1, { showBanner: true, spawnImmediately: true });
      }

      // Lazy-load only current stage map (+ warm next stage) & custom zombie sprites when entering Zombie Mode
      preloadZombieSprites();
      const initialBg = this.getActiveBattleBg();
      if (initialBg) getBattleBgEntry(initialBg);
      preloadBattleBgForStage(this.stage);
      this.emitLayoutMetrics();

      this.emitHud();
      this.lastTs = performance.now();
      if (!this.rafId) {
        this.rafId = requestAnimationFrame((ts) => this.loop(ts));
      }
    },

    setupStage(stageNumber, options = {}) {
      const { showBanner = true, spawnImmediately = true, triggerIntro = false } = options;
      const m = this.getLayoutMetrics();
      const cfg = getStageConfig(stageNumber, this.difficultyConfig);

      this.stage = cfg.stage;
      this.wave = cfg.stage;
      this.stageClearTimer = 0;
      this.stageSpawnQueue = [];
      this.boss = null;
      this.waveBannerIsBoss = Boolean(cfg.isBoss);

      const useExternalIntro =
        Boolean(triggerIntro) && typeof this.callbacks.onStageIntro === "function";

      if (cfg.isBoss) {
        const b = cfg.boss;
        this.stageTotalCount = 1;
        this.boss = {
          id: `boss_${cfg.stage}_${Date.now()}`,
          tier: b.tier,
          variant: b.variant,
          name: b.name,
          hp: b.maxHp,
          maxHp: b.maxHp,
          displayHp: b.maxHp,
          staggerHits: 0,
          staggerThreshold: b.staggerThreshold || 5,
          knockdownTimer: 0,
          tapFrenzyDuration: b.tapFrenzyDuration || 5.0,
          tapHitsThisWindow: 0,
          retreatTaunt: b.retreatTaunt || "可恶！下次我还会回来的！",
          hasHelmet: b.hasHelmet,
          hasVisor: b.hasVisor,
          hasSpikes: b.hasSpikes,
          helmetBroken: false,
          skinColor: b.skinColor,
          helmetColor: b.helmetColor,
          x: m.W + 130,
          targetX: m.W - 76 * m.entityScale,
          y: m.roadTop + m.roadHeight * 0.5,
          enterDone: false,
          hurtTimer: 0,
          summonInterval: b.summonInterval,
          summonTimer: Math.min(9.0, b.summonInterval),
          summonAnimTimer: 0,
          summonDidRelease: false,
          summonCount: 0,
          eliteEveryN: b.eliteEveryN,
          defeated: false,
          defeatTimer: 0
        };
        if (showBanner && !useExternalIntro) {
          this.waveBannerText = `STAGE ${cfg.stage} · ⚠️ BOSS ${b.name}来袭!`;
          this.waveBannerTimer = 2.3;
        }
        this.shakeTime = Math.max(this.shakeTime, 0.32);
      } else {
        this.stageSpawnQueue = buildStageSpawnQueue(cfg);
        this.stageTotalCount = this.stageSpawnQueue.length;
        if (showBanner && !useExternalIntro) {
          this.waveBannerText =
            cfg.eliteCount > 0
              ? `STAGE ${cfg.stage} · 含 ${cfg.eliteCount} 只精英!`
              : `STAGE ${cfg.stage} · 消灭 ${cfg.totalCount} 只僵尸!`;
          this.waveBannerTimer = 1.8;
        }
        if (spawnImmediately && !useExternalIntro) {
          this.spawnNextStageEnemy();
        }
        this.spawnCooldown = 1.65;
      }

      if (useExternalIntro) {
        this.stageIntroHold = true;
        this.callbacks.onStageIntro({
          stage: this.stage,
          isBoss: Boolean(cfg.isBoss),
          bossName: cfg.boss ? cfg.boss.name : null,
          totalCount: cfg.isBoss ? 1 : cfg.totalCount,
          eliteCount: cfg.isBoss ? 0 : cfg.eliteCount
        });
      } else {
        this.stageIntroHold = false;
      }

      if (typeof this.callbacks.onStageChange === "function") {
        this.callbacks.onStageChange({
          stage: this.stage,
          isBoss: Boolean(cfg.isBoss),
          bossName: cfg.boss ? cfg.boss.name : null
        });
      }
      const activeBg = this.getActiveBattleBg();
      if (activeBg) getBattleBgEntry(activeBg);
      preloadBattleBgForStage(this.stage);
      if (activeBg && typeof this.callbacks.onBgChange === "function") {
        this.callbacks.onBgChange({
          bgId: activeBg.id,
          bgName: activeBg.name,
          stage: this.stage
        });
      }
      this.emitHud();
    },

    releaseStageIntro() {
      if (!this.running || this.gameOver) return;
      this.stageIntroHold = false;
      if (!this.boss && this.zombies.length === 0 && this.stageSpawnQueue.length > 0) {
        this.spawnNextStageEnemy();
        this.spawnCooldown = 1.65;
      }
      this.emitHud();
    },

    // QA/Dev helper to test any stage (e.g. SurvivorEngine.jumpToStage(3), (10), (20))
    jumpToStage(stageNumber) {
      if (!this.running || this.gameOver) return;
      this.tutorialMode = false;
      this.waitingCountdown = false;
      this.stageIntroHold = false;
      this.zombies = [];
      this.bullets = [];
      this.airstrikeBombs = [];
      this.flyingDebris = [];
      this.setupStage(stageNumber, { showBanner: true, spawnImmediately: true, triggerIntro: true });
    },

    beginLiveWave() {
      this.waitingCountdown = false;
      this.stageIntroHold = false;
      this.tutorialMode = false;
      this.tutorialRushDemo = false;
      this.tutorialHoldPosition = false;
      this.rushTimer = 0;
      this.zombies = [];
      this.bullets = [];
      this.setupStage(1, { showBanner: false, spawnImmediately: true, triggerIntro: false });
    },

    holdForCountdown() {
      this.waitingCountdown = true;
      this.tutorialMode = false;
      this.tutorialRushDemo = false;
      this.tutorialHoldPosition = false;
      this.rushTimer = 0;
    },

    setTutorialRushDemo(active) {
      this.tutorialRushDemo = Boolean(active);
      this.tutorialHoldPosition = false;
      this.rushTimer = active ? 99 : 0;
      if (active) {
        this.shakeTime = 0.22;
      }
    },

    resetTutorialZombie() {
      this.tutorialRushDemo = false;
      this.tutorialHoldPosition = false;
      this.rushTimer = 0;
    },

    triggerTutorialRushSurge() {
      if (!this.running || this.paused || this.gameOver || !this.tutorialMode) return;
      const m = this.getLayoutMetrics();
      if (this.zombies.length === 0) {
        this.zombies.push({
          id: 1001,
          x: m.W * 0.72,
          y: m.heroY,
          type: "normal",
          baseSpeed: 20,
          phase: 0,
          isTargeted: true
        });
      }
      const z = this.zombies[0];
      // If zombie is already near defense line from a previous test, pull back so the new surge is clearly visible
      if (z.x < m.defenseX + 120 * m.entityScale) {
        z.x = m.W * 0.72;
      }
      this.tutorialRushDemo = false;
      this.tutorialHoldPosition = true;
      this.rushTimer = 1.15;
      this.shakeTime = 0.24;
      this.floatingTexts.push({
        x: z.x,
        y: z.y - 46 * m.entityScale,
        text: "暴走加速!",
        color: "#ef4444",
        life: 1.05
      });
    },

    exitTutorialMode() {
      this.tutorialMode = false;
      this.tutorialRushDemo = false;
      this.tutorialHoldPosition = false;
      this.rushTimer = 0;
      this.zombies = [];
      this.bullets = [];
      this.setupStage(1, { showBanner: true, spawnImmediately: true });
    },

    // Return viewport-relative coordinates (inside canvas) for spotlighting canvas elements
    getCanvasSpotlightBox(kind) {
      const m = this.getLayoutMetrics();
      if (kind === "zombie") {
        const target = this.zombies[0];
        // Ensure showcase zombie is visible inside frame if player clicked tutorial Next very fast
        if (target && this.tutorialMode && target.x > m.W * 0.72) {
          target.x = m.W * 0.66;
        }
        const zx = target ? target.x : m.W * 0.66;
        const zy = target ? target.y : m.heroY;
        const boxW = Math.round(92 * m.entityScale);
        const boxH = Math.round(112 * m.entityScale);
        return {
          x: zx - boxW / 2,
          y: zy - boxH * 0.6,
          width: boxW,
          height: boxH
        };
      }
      // Default: defense line & hero
      return {
        x: Math.max(8, m.heroX - 42),
        y: m.roadTop - 6,
        width: m.defenseX - m.heroX + 76,
        height: m.roadHeight + 12
      };
    },

    stop() {
      this.running = false;
      this.paused = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    },

    pause() {
      if (!this.running || this.gameOver) return;
      this.paused = true;
      this.shakeTime = 0;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      // Render one steady unshaken frame, then halt 60fps loop to save CPU/GPU
      this.render();
    },

    resume() {
      if (!this.running || this.gameOver) return;
      this.paused = false;
      this.lastTs = performance.now();
      if (!this.rafId) {
        this.rafId = requestAnimationFrame((ts) => this.loop(ts));
      }
    },

    spawnZombie(customX = null, options = {}) {
      const m = this.getLayoutMetrics();
      const { kind = "normal", eliteType = "football", customY = null, fromBossMouth = false } = options;

      const lanes = 4;
      const laneIdx = Math.floor(Math.random() * lanes);
      // Spread zombies generously across the spacious painted asphalt road (4 distinct lanes)
      const minY = m.roadTop + Math.max(18 * m.entityScale, m.roadHeight * 0.14);
      const maxY = Math.max(minY + 12, m.roadBottom - Math.max(30 * m.entityScale, m.roadHeight * 0.18));
      const t = lanes > 1 ? laneIdx / (lanes - 1) : 0.5;
      const laneY = Math.max(minY, Math.min(maxY, minY + (maxY - minY) * t + (Math.random() * 8 - 4)));

      const isElite = kind === "elite";
      const eliteSpec = isElite ? ELITE_CATALOG[eliteType] || ELITE_CATALOG.football : null;
      let type = "normal";
      if (isElite) {
        type = eliteSpec.id;
      } else {
        const pool = ["normal", "normal", "cone"];
        if (this.stage >= 2) pool.push("helmet");
        if (this.stage >= 4) pool.push("brute");
        type = pool[Math.floor(Math.random() * pool.length)];
      }

      // Width-normalized speed scaling gently across stages & difficulty
      const diff = this.difficultyConfig || DEFAULT_DIFFICULTY_CONFIG;
      const travelDist = Math.max(240, m.W - m.defenseX);
      const baseCrossSeconds = Math.max(
        diff.crossSecondsMin,
        diff.crossSecondsBase - (this.stage - 1) * diff.crossSecondsStep
      );
      const baseSpeed =
        (travelDist / baseCrossSeconds) *
        (0.9 + Math.random() * 0.2) *
        (eliteSpec ? eliteSpec.speedMult : 1.0);

      const eliteHp = typeof diff.eliteHp === "number" ? diff.eliteHp : 2;
      const maxHp = eliteSpec ? Math.max(1, eliteHp) : 1;

      const zombie = {
        id: Math.random() + performance.now(),
        x: customX !== null ? customX : m.W + 26 + Math.random() * 24,
        y: customY !== null ? customY : laneY,
        targetY: laneY,
        fromBossMouth: Boolean(fromBossMouth),
        type,
        isElite,
        hp: maxHp,
        maxHp,
        armorBroken: false,
        hurtFlash: 0,
        baseSpeed,
        phase: Math.random() * Math.PI * 2,
        isTargeted: false
      };

      this.zombies.push(zombie);
      return zombie;
    },

    spawnNextStageEnemy(customX = null) {
      if (this.stageSpawnQueue.length === 0) return null;
      const next = this.stageSpawnQueue.shift();
      const z = this.spawnZombie(customX, {
        kind: next.kind,
        eliteType: next.eliteType || "football"
      });
      this.emitHud();
      return z;
    },

    // Subtle charge feedback on each correctly typed letter
    onLetterTyped() {
      if (!this.running || this.paused || this.gameOver) return;
      this.chargeGlow = 0.22;
    },

    // Completed a full question -> Revolver (1 target) or Shotgun (up to 3 targets for 10s)
    onAnswerCorrect(streak = 1) {
      if (!this.running || this.paused || this.gameOver) return { isShotgun: false };
      const m = this.getLayoutMetrics();

      // If road is currently empty during a live normal stage, pull the next queued enemy in right away
      if (!this.tutorialMode && this.zombies.length === 0 && !this.boss && this.stageSpawnQueue.length > 0) {
        this.spawnNextStageEnemy(m.W + 14);
      }

      this.zombies.sort((a, b) => a.x - b.x);
      const isCrit = streak >= 5;
      const useShotgun = this.shotgunTimer > 0 && !this.tutorialMode;
      const hasLiveBoss = Boolean(this.boss && !this.boss.defeated);

      if (useShotgun) {
        this.heroRecoil = 11.5;
        this.heroShootFaceTimer = 0.44;
        this.muzzleFlash = 0.16;
        this.chargeGlow = 0;
        this.shakeTime = Math.max(this.shakeTime, 0.14);

        const targets = this.zombies.slice(0, 3);
        targets.forEach((target) => {
          this.bullets.push({
            x: m.heroX + 38 * m.entityScale,
            y: m.heroY + 2 * m.entityScale,
            tx: target.x,
            ty: target.y - 4,
            targetId: target.id,
            targetBoss: false,
            speed: Math.max(960, m.W * 1.5),
            isCrit,
            isShotgun: true,
            streak
          });
        });

        // If fewer than 3 minions exist during a Boss fight, also blast the Boss (at most 1 hit per answer)
        if (hasLiveBoss && targets.length < 3) {
          this.bullets.push({
            x: m.heroX + 38 * m.entityScale,
            y: m.heroY + 2 * m.entityScale,
            tx: this.boss.x - 24 * m.entityScale,
            ty: this.boss.y,
            targetId: null,
            targetBoss: true,
            speed: Math.max(960, m.W * 1.5),
            isCrit,
            isShotgun: true,
            streak
          });
        }
        return { isShotgun: true };
      }

      this.heroRecoil = 7.5;
      this.heroShootFaceTimer = 0.42;
      this.muzzleFlash = 0.12;
      this.chargeGlow = 0;

      if (this.zombies.length > 0) {
        const target = this.zombies[0];
        this.bullets.push({
          x: m.heroX + 32 * m.entityScale,
          y: m.heroY + 2 * m.entityScale,
          tx: target.x,
          ty: target.y - 4,
          targetId: target.id,
          targetBoss: false,
          speed: Math.max(920, m.W * 1.45),
          isCrit,
          isShotgun: false,
          streak
        });
      } else if (hasLiveBoss) {
        this.bullets.push({
          x: m.heroX + 32 * m.entityScale,
          y: m.heroY + 2 * m.entityScale,
          tx: this.boss.x - 24 * m.entityScale,
          ty: this.boss.y,
          targetId: null,
          targetBoss: true,
          speed: Math.max(920, m.W * 1.45),
          isCrit,
          isShotgun: false,
          streak
        });
      }

      return { isShotgun: false };
    },

    // Wrong keystroke, wrong Mode 4 card, or Skip -> Difficulty-aware Rush penalty!
    onWrongInput(opts = {}) {
      if (!this.running || this.paused || this.gameOver || this.stageIntroHold) return;
      const diff = this.difficultyConfig || DEFAULT_DIFFICULTY_CONFIG;
      const consecutiveWrong = opts.consecutiveWrong || 1;
      const extraSpawn = opts.extraSpawn || 0;

      if (this.freezeTimer > 0) {
        if (diff.freezeWrongPenaltySec > 0) {
          this.freezeTimer = Math.max(0, this.freezeTimer - diff.freezeWrongPenaltySec);
          const m = this.getLayoutMetrics();
          this.floatingTexts.push({
            x: m.W * 0.5,
            y: m.roadTop + 42,
            text: `❄️ -${diff.freezeWrongPenaltySec}s`,
            color: "#fca5a5",
            life: 0.75
          });
          this.emitHud();
        }
        return;
      }

      const surgeBonus =
        diff.consecutiveWrongPenaltyCount > 0 && consecutiveWrong >= diff.consecutiveWrongPenaltyCount
          ? 0.45
          : 0;
      this.rushTimer = Math.max(this.rushTimer, (diff.rushDuration || 0.95) + surgeBonus);
      this.shakeTime = Math.max(this.shakeTime, 0.2);

      if (!this.tutorialMode && !this.boss) {
        if (this.zombies.length === 0 && this.stageSpawnQueue.length > 0) {
          this.spawnNextStageEnemy();
        }
        // Extra reinforcement on Hard skip or 3x consecutive mistakes
        let spawnsToRun = extraSpawn;
        if (
          diff.consecutiveWrongPenaltyCount > 0 &&
          consecutiveWrong > 0 &&
          consecutiveWrong % diff.consecutiveWrongPenaltyCount === 0
        ) {
          spawnsToRun += 1;
        }
        for (let s = 0; s < spawnsToRun; s++) {
          if (this.stageSpawnQueue.length > 0) {
            this.spawnNextStageEnemy();
          } else {
            this.spawnZombie();
          }
        }
      }
    },

    applyDamageToZombie(target, damage, options = {}) {
      const { isCrit = false, streak = 1, customLabel = null, allowSupplyDrop = true, skipKillSfx = false } = options;
      const m = this.getLayoutMetrics();

      target.hp = Math.max(0, (target.hp || 1) - damage);
      if (target.hp > 0) {
        // Football Elite first hit: knock helmet off cleanly + spark burst + knockback
        const brokeHelmet = target.isElite && !target.armorBroken;
        if (brokeHelmet) {
          target.armorBroken = true;
          this.flyingDebris.push({
            kind: "football_helmet",
            x: target.x,
            y: target.y - 30 * m.entityScale,
            vx: 60 + Math.random() * 40,
            vy: -175 - Math.random() * 35,
            rot: 0,
            vrot: 8.5,
            life: 0.85,
            maxLife: 0.85,
            scale: m.entityScale
          });
        }

        target.hurtFlash = 0.24;
        target.x = Math.min(m.W - 18, target.x + 26 * m.entityScale);
        this.shakeTime = Math.max(this.shakeTime, 0.14);

        for (let i = 0; i < 9; i++) {
          const ang = (Math.PI * 2 * i) / 9 + Math.random() * 0.3;
          const spd = 70 + Math.random() * 110;
          this.particles.push({
            x: target.x,
            y: target.y - 16 * m.entityScale,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            r: 3 + Math.random() * 3.5,
            color: i % 2 === 0 ? "#facc15" : "#e2e8f0",
            life: 0.38
          });
        }

        this.floatingTexts.push({
          x: target.x,
          y: target.y - 34 * m.entityScale,
          text: brokeHelmet ? "头盔破了!" : `-${damage}`,
          color: "#facc15",
          life: 0.82
        });

        if (typeof this.callbacks.onArmorBreak === "function") {
          this.callbacks.onArmorBreak();
        }
        return false;
      }

      const idx = this.zombies.indexOf(target);
      if (idx !== -1) this.zombies.splice(idx, 1);
      this.createKillEffects(target.x, target.y, isCrit, streak, {
        customLabel,
        allowSupplyDrop,
        skipKillSfx
      });
      return true;
    },

    isStageTransitionPending() {
      if (!this.running || this.tutorialMode || this.gameOver) return false;
      if (this.stageIntroHold) return true;
      if (this.boss) {
        return Boolean(this.boss.defeated);
      }
      if (this.stageClearTimer > 0) return true;
      if (this.stageSpawnQueue.length > 0) return false;
      if (this.zombies.length === 0) return true;
      // Check if in-flight lethal bullets will finish off every remaining zombie in this stage
      if (this.bullets.length > 0) {
        const allDoomed = this.zombies.every((z) => {
          const incomingHits = this.bullets.filter((b) => !b.targetBoss && b.targetId === z.id).length;
          return incomingHits >= (z.hp || 1);
        });
        if (allDoomed) return true;
      }
      return false;
    },

    isTapFrenzyActive() {
      return Boolean(
        this.running &&
          !this.paused &&
          !this.gameOver &&
          !this.waitingCountdown &&
          !this.tutorialMode &&
          this.boss &&
          !this.boss.defeated &&
          this.boss.knockdownTimer > 0
      );
    },

    // Tap / Click shooting during the 5-second Boss Knockdown window
    handleCanvasTap(canvasX, canvasY) {
      if (!this.isTapFrenzyActive()) return { hit: "inactive" };
      const m = this.getLayoutMetrics();
      const s = m.entityScale;
      const gunX = m.heroX + 34 * s;
      const gunY = m.heroY + 2 * s;

      // 1. Check zombies first (front-most / closest to tap point within generous hit radius)
      let hitZombie = null;
      let bestDist = 36 * s;
      for (const z of this.zombies) {
        const d = Math.hypot(canvasX - z.x, canvasY - (z.y - 4 * s));
        if (d < bestDist) {
          bestDist = d;
          hitZombie = z;
        }
      }

      if (hitZombie) {
        this.heroRecoil = 5.5;
        this.heroShootFaceTimer = 0.28;
        this.muzzleFlash = 0.08;
        this.tapTracers.push({
          x1: gunX,
          y1: gunY,
          x2: hitZombie.x,
          y2: hitZombie.y - 4 * s,
          color: "#fde047",
          life: 0.1
        });
        this.applyDamageToZombie(hitZombie, 1, {
          isCrit: false,
          streak: 1,
          allowSupplyDrop: true,
          skipKillSfx: false
        });
        if (typeof this.callbacks.onTapFire === "function") {
          this.callbacks.onTapFire({ target: "zombie" });
        }
        return { hit: "zombie" };
      }

      // 2. Check downed Boss generous hitbox
      const boss = this.boss;
      const bossCenterX = boss.x - 10 * s;
      const bossCenterY = boss.y + 18 * s;
      const hitBoss =
        Math.hypot(canvasX - bossCenterX, canvasY - bossCenterY) <= 78 * s ||
        (canvasX >= boss.x - 86 * s &&
          canvasX <= m.W + 10 &&
          canvasY >= boss.y - 60 * s &&
          canvasY <= boss.y + 84 * s);

      if (hitBoss) {
        this.heroRecoil = 5.0;
        this.heroShootFaceTimer = 0.28;
        this.muzzleFlash = 0.08;
        this.tapTracers.push({
          x1: gunX,
          y1: gunY,
          x2: canvasX,
          y2: canvasY,
          color: "#fb923c",
          life: 0.1
        });
        this.applyDamageToBoss(1, {
          isTapShot: true,
          hitX: canvasX,
          hitY: canvasY,
          customLabel: "-1",
          skipSfx: true
        });
        if (typeof this.callbacks.onTapFire === "function") {
          this.callbacks.onTapFire({ target: "boss", hp: boss.hp, maxHp: boss.maxHp });
        }
        return { hit: "boss", hp: boss.hp };
      }

      // 3. Missed shot on empty road -> snappy visual tracer & tiny dust puff
      this.heroRecoil = 4.0;
      this.heroShootFaceTimer = 0.22;
      this.muzzleFlash = 0.06;
      this.tapTracers.push({
        x1: gunX,
        y1: gunY,
        x2: canvasX,
        y2: canvasY,
        color: "rgba(254, 240, 138, 0.75)",
        life: 0.08
      });
      this.particles.push({
        x: canvasX,
        y: canvasY,
        vx: (Math.random() - 0.5) * 40,
        vy: -30 - Math.random() * 25,
        r: 3,
        color: "#cbd5e1",
        life: 0.22
      });
      if (typeof this.callbacks.onTapFire === "function") {
        this.callbacks.onTapFire({ target: "miss" });
      }
      return { hit: "miss" };
    },

    applyDamageToBoss(damage, options = {}) {
      if (!this.boss || this.boss.defeated) return;
      const {
        customLabel = null,
        skipSfx = false,
        isTapShot = false,
        staggerGain = 1,
        hitX = null,
        hitY = null
      } = options;
      const m = this.getLayoutMetrics();
      const boss = this.boss;

      boss.hp = Math.max(0, boss.hp - damage);
      boss.hurtTimer = isTapShot ? 0.16 : 0.48;
      this.shakeTime = Math.max(this.shakeTime, isTapShot ? 0.065 : damage >= 2 ? 0.3 : 0.2);

      // Track 5-hit knockdown progress on regular answer / airstrike hits while standing
      let triggeredKnockdown = false;
      if (!isTapShot && boss.knockdownTimer <= 0 && boss.hp > 0) {
        boss.staggerHits = Math.min(boss.staggerThreshold, boss.staggerHits + staggerGain);
        if (boss.staggerHits >= boss.staggerThreshold) {
          triggeredKnockdown = true;
          boss.knockdownTimer = boss.tapFrenzyDuration;
          boss.tapHitsThisWindow = 0;
          boss.summonAnimTimer = 0;
          this.shakeTime = Math.max(this.shakeTime, 0.36);
          this.waveBannerIsBoss = true;
          this.waveBannerText = "⚡ BOSS 倒下！限时 5 秒狂点射击！";
          this.waveBannerTimer = 1.65;
          if (typeof this.callbacks.onBossKnockdown === "function") {
            this.callbacks.onBossKnockdown({
              duration: boss.tapFrenzyDuration,
              stage: this.stage,
              bossName: boss.name
            });
          }
        }
      } else if (isTapShot) {
        boss.tapHitsThisWindow++;
      }

      // Crack Tier 2+ Boss helmet at half HP for visual escalation
      if (boss.hasHelmet && !boss.helmetBroken && boss.hp > 0 && boss.hp <= Math.ceil(boss.maxHp / 2)) {
        boss.helmetBroken = true;
        this.floatingTexts.push({
          x: boss.x - 16 * m.entityScale,
          y: boss.y - 54 * m.entityScale,
          text: "头盔受损!",
          color: "#facc15",
          life: 1.0
        });
      }

      const fxX = hitX !== null ? hitX : boss.x - 24 * m.entityScale;
      const fxY = hitY !== null ? hitY : boss.y + (Math.random() - 0.5) * 26;
      const sparkCount = isTapShot ? 4 : 12;
      for (let i = 0; i < sparkCount; i++) {
        const ang = (Math.PI * 2 * i) / sparkCount + Math.random() * 0.4;
        const spd = isTapShot ? 55 + Math.random() * 95 : 80 + Math.random() * 145;
        this.particles.push({
          x: fxX,
          y: fxY,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: isTapShot ? 2.5 + Math.random() * 2.5 : 3.5 + Math.random() * 4.5,
          color: i % 2 === 0 ? "#facc15" : "#ef4444",
          life: isTapShot ? 0.26 : 0.44
        });
      }

      this.floatingTexts.push({
        x: fxX + (isTapShot ? (Math.random() - 0.5) * 22 : 0),
        y: fxY - (isTapShot ? 10 : 34 * m.entityScale),
        text: triggeredKnockdown ? "倒下了! 狂点!" : customLabel || `-${damage}`,
        color: triggeredKnockdown ? "#fde047" : damage >= 2 ? "#fb923c" : "#facc15",
        life: isTapShot ? 0.5 : 0.88
      });

      if (!skipSfx && typeof this.callbacks.onBossHit === "function") {
        this.callbacks.onBossHit({ hp: boss.hp, maxHp: boss.maxHp });
      }

      if (boss.hp <= 0) {
        boss.defeated = true;
        boss.knockdownTimer = 0;
        boss.summonAnimTimer = 0;
        boss.defeatTimer = 2.6;
        this.kills++;
        this.shakeTime = 0.42;

        // Every surviving zombie collapses immediately on Boss defeat
        for (const z of this.zombies) {
          this.explosions.push({ x: z.x, y: z.y, r: 12, life: 0.46 });
          this.floatingTexts.push({
            x: z.x,
            y: z.y - 18,
            text: "KO!",
            color: "#fde047",
            life: 0.65
          });
        }
        this.zombies = [];
        this.bullets = [];

        for (let k = 0; k < 3; k++) {
          this.explosions.push({
            x: boss.x - 18 * m.entityScale + (Math.random() - 0.5) * 55,
            y: boss.y + (Math.random() - 0.5) * 55,
            r: 18 + k * 8,
            life: 0.52
          });
        }

        this.waveBannerIsBoss = false;
        this.waveBannerText = `🎉 第 ${this.stage} 关 BOSS 击破!`;
        this.waveBannerTimer = 2.2;

        if (typeof this.callbacks.onBossDefeat === "function") {
          this.callbacks.onBossDefeat({ stage: this.stage, tier: boss.tier, kills: this.kills });
        }
      }

      this.emitHud();
    },

    maybeSpawnSupplyDrop(x, y) {
      if (this.tutorialMode || this.gameOver || this.waitingCountdown || this.stageIntroHold) return;
      if (this.supplyDrops.length >= 2) return;
      if (Math.random() >= this.SUPPLY_DROP_CHANCE) return;

      const diff = this.difficultyConfig || DEFAULT_DIFFICULTY_CONFIG;
      // Smart weighted pool: only roll "heal" when player is missing HP and difficulty permits healing
      const pool = ["shotgun", "freeze", "missile"];
      if (this.hp < this.maxHp && diff.allowHealDrop !== false) {
        const healSlots = Math.max(1, Math.round(diff.healWeight || 1));
        for (let i = 0; i < healSlots; i++) {
          pool.push("heal");
        }
      }
      const kind = pool[Math.floor(Math.random() * pool.length)];
      this.spawnSupplyDrop(kind, x, y);
    },

    spawnSupplyDrop(kind, x, y) {
      const m = this.getLayoutMetrics();
      const activeShowcases = this.supplyDrops.filter((item) => item.phase !== "fly").length;
      const offsetX =
        activeShowcases === 0
          ? 0
          : activeShowcases % 2 === 1
          ? 92 * m.entityScale
          : -92 * m.entityScale;
      const showcaseX = Math.max(
        m.defenseX + 80 * m.entityScale,
        Math.min(m.W - 80 * m.entityScale, m.W * 0.52 + offsetX)
      );
      const showcaseY = m.roadTop + m.roadHeight * 0.43;

      this.supplyDrops.push({
        kind,
        phase: "pop", // "pop" -> "showcase" (rotating sunburst) -> "fly" (zoom to hero)
        startX: x,
        startY: y,
        showcaseX,
        showcaseY,
        x,
        y,
        age: 0,
        phaseTime: 0,
        rayAngle: 0,
        scale: 0.45,
        rayAlpha: 0,
        rayRadiusScale: 0.25,
        trailAcc: 0
      });

      if (typeof this.callbacks.onSupplyReveal === "function") {
        this.callbacks.onSupplyReveal(kind);
      }
    },

    // Helper for QA/testing deterministic supply triggers
    triggerSupplyDrop(kind) {
      if (!this.running || this.gameOver) return;
      const m = this.getLayoutMetrics();
      this.spawnSupplyDrop(kind, m.W * 0.5, m.heroY);
    },

    applySupplyPickup(kind) {
      const m = this.getLayoutMetrics();
      if (typeof this.callbacks.onSupplyPickup === "function") {
        this.callbacks.onSupplyPickup(kind);
      }

      if (kind === "heal") {
        if (this.hp < this.maxHp) {
          this.hp = Math.min(this.maxHp, this.hp + 1);
        }
        this.healGlow = 0.9;
        this.floatingTexts.push({
          x: m.heroX + 6,
          y: m.heroY - 36,
          text: "+1 ♥ 生命回复!",
          color: "#4ade80",
          life: 1.15
        });
        for (let i = 0; i < 12; i++) {
          this.particles.push({
            x: m.heroX + (Math.random() - 0.5) * 32,
            y: m.heroY + (Math.random() - 0.5) * 32,
            vx: (Math.random() - 0.5) * 42,
            vy: -45 - Math.random() * 55,
            r: 4,
            color: i % 2 === 0 ? "#4ade80" : "#fb7185",
            life: 0.72
          });
        }
      } else if (kind === "shotgun") {
        this.shotgunTimer = this.SHOTGUN_DURATION;
        this.shockwaves.push({
          x: m.heroX,
          y: m.heroY,
          r: 12,
          maxR: 115,
          life: 0.34,
          fullCircle: true,
          color: "#f97316"
        });
        for (let i = 0; i < 18; i++) {
          const ang = (Math.PI * 2 * i) / 18 + Math.random() * 0.25;
          const spd = 75 + Math.random() * 115;
          this.particles.push({
            x: m.heroX + (Math.random() - 0.5) * 18,
            y: m.heroY + (Math.random() - 0.5) * 18,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 18,
            r: 3.5 + Math.random() * 4,
            color: i % 3 === 0 ? "#ef4444" : i % 3 === 1 ? "#f97316" : "#facc15",
            life: 0.52
          });
        }
        this.floatingTexts.push({
          x: m.heroX + 26,
          y: m.heroY - 38,
          text: "🔥 散弹枪 10 秒!",
          color: "#facc15",
          life: 1.15
        });
      } else if (kind === "freeze") {
        this.freezeTimer = this.FREEZE_DURATION;
        this.rushTimer = 0;
        this.freezeWaveR = 16;
        this.snowflakes = [];
        for (let i = 0; i < 24; i++) {
          this.snowflakes.push({
            x: Math.random() * m.W,
            y: m.roadTop + Math.random() * m.roadHeight,
            vy: 18 + Math.random() * 24,
            r: 2.2 + Math.random() * 2.4
          });
        }
        const freezeSecsLabel = Number.isInteger(this.FREEZE_DURATION)
          ? String(this.FREEZE_DURATION)
          : this.FREEZE_DURATION.toFixed(1);
        this.floatingTexts.push({
          x: m.W * 0.52,
          y: m.roadTop + 42,
          text: `❄️ 全场冰冻 ${freezeSecsLabel} 秒!`,
          color: "#67e8f9",
          life: 1.25
        });
      } else if (kind === "missile") {
        this.bomberShadow = {
          x: -240,
          y: m.roadTop + m.roadHeight * 0.5,
          dropped: false,
          flybyTriggered: false,
          elapsed: 0
        };
        this.floatingTexts.push({
          x: m.W * 0.52,
          y: m.roadTop + 40,
          text: "✈️ 空袭支援来袭!",
          color: "#facc15",
          life: 1.35
        });
      }

      this.emitHud();
    },

    createKillEffects(x, y, isCrit, streak, options = {}) {
      const { customLabel = null, allowSupplyDrop = true, skipKillSfx = false } = options;
      this.kills++;

      this.shakeTime = Math.max(this.shakeTime, isCrit ? 0.18 : 0.12);

      const count = isCrit ? 16 : 11;
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const spd = 65 + Math.random() * 145;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: 3.5 + Math.random() * 5,
          color: i % 2 === 0 ? "#84cc16" : isCrit ? "#f97316" : "#fef08a",
          life: 0.44
        });
      }

      this.floatingTexts.push({
        x,
        y: y - 22,
        text: customLabel || (isCrit ? `CRIT! x${streak}` : "KO!"),
        color: isCrit || customLabel === "BOOM!" ? "#fb923c" : "#facc15",
        life: 0.78
      });

      this.expGems.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 85,
        vy: -75,
        age: 0
      });

      if (allowSupplyDrop) {
        this.maybeSpawnSupplyDrop(x, y);
      }

      this.emitHud();
      if (typeof this.callbacks.onKill === "function") {
        this.callbacks.onKill({ kills: this.kills, wave: this.stage, stage: this.stage, isCrit, skipKillSfx });
      }
    },

    emitHud() {
      if (typeof this.callbacks.onHudUpdate === "function") {
        const isBossStage = Boolean(this.boss);
        const remaining = isBossStage
          ? this.boss && !this.boss.defeated
            ? 1
            : 0
          : this.stageSpawnQueue.length + this.zombies.length;

        this.callbacks.onHudUpdate({
          hp: this.hp,
          maxHp: this.maxHp,
          kills: this.kills,
          wave: this.stage,
          stage: this.stage,
          isBossStage,
          bossName: this.boss ? this.boss.name : null,
          bossHp: this.boss ? this.boss.hp : 0,
          bossMaxHp: this.boss ? this.boss.maxHp : 0,
          tapFrenzyActive: this.isTapFrenzyActive(),
          tapFrenzyTimer: this.boss ? this.boss.knockdownTimer : 0,
          bossTapHits: this.boss ? this.boss.tapHitsThisWindow : 0,
          stageRemaining: remaining,
          stageTotal: this.stageTotalCount,
          shotgunTimer: this.shotgunTimer,
          shotgunDuration: this.SHOTGUN_DURATION,
          freezeTimer: this.freezeTimer,
          freezeDuration: this.FREEZE_DURATION
        });
      }
    },

    update(dt) {
      if (this.paused || this.gameOver) return;
      const m = this.getLayoutMetrics();

      this.time += dt;
      if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - dt);
      if (this.rushTimer > 0 && !this.tutorialRushDemo) {
        this.rushTimer = Math.max(0, this.rushTimer - dt);
      }
      if (this.heroRecoil > 0) this.heroRecoil = Math.max(0, this.heroRecoil - dt * 44);
      if (this.heroShootFaceTimer > 0) this.heroShootFaceTimer = Math.max(0, this.heroShootFaceTimer - dt);
      if (this.muzzleFlash > 0) this.muzzleFlash = Math.max(0, this.muzzleFlash - dt);
      if (this.chargeGlow > 0) this.chargeGlow = Math.max(0, this.chargeGlow - dt);
      if (this.heroHitFlash > 0) this.heroHitFlash = Math.max(0, this.heroHitFlash - dt);
      if (this.healGlow > 0) this.healGlow = Math.max(0, this.healGlow - dt);
      if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      if (this.explosionFlash > 0) this.explosionFlash = Math.max(0, this.explosionFlash - dt);
      if (this.waveBannerTimer > 0) this.waveBannerTimer = Math.max(0, this.waveBannerTimer - dt);

      let buffHudDirty = false;
      if (this.shotgunTimer > 0 && !this.waitingCountdown && !this.stageIntroHold) {
        this.shotgunTimer = Math.max(0, this.shotgunTimer - dt);
        buffHudDirty = true;
      }
      if (this.freezeTimer > 0 && !this.waitingCountdown && !this.stageIntroHold) {
        this.freezeTimer = Math.max(0, this.freezeTimer - dt);
        buffHudDirty = true;
      }
      if (buffHudDirty) {
        this.emitHud();
      }
      if (this.freezeWaveR > 0) {
        this.freezeWaveR += 780 * dt;
        if (this.freezeWaveR > m.W * 1.15) this.freezeWaveR = 0;
      }

      if (this.waitingCountdown || this.stageIntroHold) {
        return;
      }

      if (this.tutorialMode) {
        // Keep showcase zombie visibly animated and safely positioned (never crosses defense line)
        if (this.zombies.length > 0) {
          const z = this.zombies[0];
          z.isTargeted = true;
          z.y = m.heroY;
          if (this.tutorialRushDemo) {
            // Live animated rush surge loop so player sees fast red-alert movement clearly
            const anchorX = m.W * 0.64;
            const minSafeX = m.defenseX + 90;
            z.x -= 95 * dt;
            if (z.x < minSafeX) z.x = anchorX;
          } else if (this.rushTimer > 0) {
            // Interactive tutorial Step 3: real player-triggered rush surge toward defense line (safely stops before breach)
            const minSafeX = m.defenseX + 46 * m.entityScale;
            const surgeSpeed = Math.max(150, (m.W - m.defenseX) * 0.3);
            z.x = Math.max(minSafeX, z.x - surgeSpeed * dt);
          } else if (this.tutorialHoldPosition) {
            // Hold the post-surge position so player clearly sees how much closer the zombie got
          } else {
            // Walk smoothly in from right edge to showcase anchor point
            const targetX = m.W * 0.68;
            if (z.x > targetX) {
              z.x = Math.max(targetX, z.x - 165 * dt);
            } else {
              z.x += (targetX - z.x) * Math.min(1, dt * 4);
            }
          }
        }
      } else {
        const isFrozen = this.freezeTimer > 0;

        // Boss Stage Lifecycle (entrance, mouth-open zombie summon every 12s, defeat transition)
        if (this.boss) {
          const boss = this.boss;
          boss.targetX = m.W - 76 * m.entityScale;
          boss.y = m.roadTop + m.roadHeight * 0.5;
          boss.displayHp += (boss.hp - boss.displayHp) * Math.min(1, dt * 6.5);
          if (boss.hurtTimer > 0) boss.hurtTimer = Math.max(0, boss.hurtTimer - dt);

          if (boss.defeated) {
            boss.defeatTimer -= dt;
            // Hold briefly while shouting parting taunt, then retreat off-screen right
            if (boss.defeatTimer < 1.35) {
              boss.x += 135 * dt;
            }
            if (boss.defeatTimer <= 0) {
              this.setupStage(this.stage + 1, { showBanner: true, spawnImmediately: true, triggerIntro: true });
            }
          } else {
            if (!boss.enterDone) {
              boss.x = Math.max(boss.targetX, boss.x - 240 * dt);
              if (boss.x <= boss.targetX + 1) {
                boss.x = boss.targetX;
                boss.enterDone = true;
              }
            } else {
              boss.x += (boss.targetX - boss.x) * Math.min(1, dt * 6);
            }

            if (boss.knockdownTimer > 0) {
              // Downed 5-second Tap Frenzy phase: Boss stays stunned (does not summon); zombies keep advancing!
              boss.knockdownTimer = Math.max(0, boss.knockdownTimer - dt);
              this.emitHud();
              if (boss.knockdownTimer <= 0 && !boss.defeated) {
                // Time up without clearing Boss HP -> Boss recovers, keep reduced HP, reset 5-hit stagger!
                boss.staggerHits = 0;
                boss.summonTimer = Math.max(4.0, boss.summonTimer);
                this.waveBannerIsBoss = true;
                this.waveBannerText = `${boss.name} 站起来了！再打 5 下击倒它！`;
                this.waveBannerTimer = 1.65;
                if (typeof this.callbacks.onTapFrenzyEnd === "function") {
                  this.callbacks.onTapFrenzyEnd({ hp: boss.hp, maxHp: boss.maxHp });
                }
                this.emitHud();
              }
            } else if (boss.enterDone && !isFrozen) {
              // Standing phase: Boss summons a zombie every 12s (paused while frozen)
              if (boss.summonAnimTimer > 0) {
                boss.summonAnimTimer = Math.max(0, boss.summonAnimTimer - dt);
                if (!boss.summonDidRelease && boss.summonAnimTimer <= 0.52) {
                  boss.summonDidRelease = true;
                  boss.summonCount++;
                  const spawnElite =
                    boss.eliteEveryN > 0 && boss.summonCount % boss.eliteEveryN === 0;
                  const spawnX = boss.x - 42 * m.entityScale;
                  const spawnY = boss.y + 18 * m.entityScale;
                  this.spawnZombie(spawnX, {
                    kind: spawnElite ? "elite" : "normal",
                    eliteType: "football",
                    customY: spawnY,
                    fromBossMouth: true
                  });
                  for (let p = 0; p < 10; p++) {
                    const ang = Math.PI + (Math.random() - 0.5) * 1.1;
                    const spd = 65 + Math.random() * 95;
                    this.particles.push({
                      x: spawnX,
                      y: spawnY,
                      vx: Math.cos(ang) * spd,
                      vy: Math.sin(ang) * spd,
                      r: 3 + Math.random() * 3.5,
                      color: spawnElite ? "#f97316" : "#84cc16",
                      life: 0.42
                    });
                  }
                  this.floatingTexts.push({
                    x: spawnX - 10,
                    y: spawnY - 26 * m.entityScale,
                    text: spawnElite ? "召唤精英!" : "召唤僵尸!",
                    color: spawnElite ? "#fb923c" : "#a3e635",
                    life: 0.9
                  });
                  this.emitHud();
                }
              } else {
                boss.summonTimer -= dt;
                if (boss.summonTimer <= 0) {
                  boss.summonTimer = boss.summonInterval;
                  boss.summonAnimTimer = 1.15;
                  boss.summonDidRelease = false;
                }
              }
            }
          }
        } else {
          // Normal Stage Spawn Queue & Stage Clear Transition
          const diff = this.difficultyConfig || DEFAULT_DIFFICULTY_CONFIG;
          if (this.stageClearTimer > 0) {
            this.stageClearTimer -= dt;
            if (this.stageClearTimer <= 0) {
              this.setupStage(this.stage + 1, { showBanner: true, spawnImmediately: true, triggerIntro: true });
            }
          } else if (this.stageSpawnQueue.length > 0) {
            const maxOnScreen = Math.max(
              3,
              Math.min(10, 3 + Math.ceil(this.stage * 0.55) + (diff.maxOnScreenBonus || 0))
            );
            const spawnInterval = Math.max(
              diff.spawnIntervalMin || 1.35,
              (diff.spawnIntervalBase || 2.75) - (this.stage - 1) * 0.14
            );
            this.spawnCooldown -= dt;
            if (this.spawnCooldown <= 0 && this.zombies.length < maxOnScreen) {
              this.spawnNextStageEnemy();
              this.spawnCooldown = spawnInterval;
            }
          } else if (this.zombies.length === 0 && this.supplyDrops.length === 0) {
            // Stage completely cleared! Brief 0.28s KO pop, then immediately show the next Stage Intro Banner
            this.stageClearTimer = 0.28;
            this.waveBannerIsBoss = false;
            this.waveBannerText = `🎉 STAGE ${this.stage} CLEAR!`;
            this.waveBannerTimer = 0.5;
            this.emitHud();
          }
        }

        // Mark nearest zombie for subtle lock-on ring
        let nearestId = null;
        let minX = Infinity;
        for (const z of this.zombies) {
          if (z.x < minX) {
            minX = z.x;
            nearestId = z.id;
          }
        }

        // Update zombies (frozen = completely immobilized!)
        const activeDiff = this.difficultyConfig || DEFAULT_DIFFICULTY_CONFIG;
        const rushMult = activeDiff.rushSpeedMult || 3.2;
        const speedMult = isFrozen ? 0 : this.rushTimer > 0 ? rushMult : 1.0;
        for (let i = this.zombies.length - 1; i >= 0; i--) {
          const z = this.zombies[i];
          z.isTargeted = z.id === nearestId;
          if (z.hurtFlash > 0) z.hurtFlash = Math.max(0, z.hurtFlash - dt);
          z.x -= z.baseSpeed * speedMult * dt;
          if (typeof z.targetY === "number" && Math.abs(z.y - z.targetY) > 0.5) {
            z.y += (z.targetY - z.y) * Math.min(1, dt * 4.5);
          }

          // Defense Line Breach Check
          if (z.x <= m.defenseX + 16) {
            this.zombies.splice(i, 1);

            if (this.invulnTimer <= 0) {
              this.hp = Math.max(0, this.hp - 1);
              this.heroHitFlash = 0.35;
              this.shakeTime = 0.3;
              this.invulnTimer = 1.25;

              // Knockback wave pushing other close zombies slightly back for fair recovery
              this.shockwaves.push({ x: m.defenseX + 10, y: m.heroY, r: 10, maxR: 130, life: 0.32 });
              for (const other of this.zombies) {
                if (other.x < m.defenseX + 135) {
                  other.x += 75;
                }
              }

              this.floatingTexts.push({
                x: m.heroX + 8,
                y: m.heroY - 32,
                text: "-1 HP!",
                color: "#f87171",
                life: 0.9
              });

              this.emitHud();
              if (typeof this.callbacks.onDamage === "function") {
                this.callbacks.onDamage(this.hp);
              }

              if (this.hp <= 0) {
                this.shakeTime = 0;
                this.gameOver = true;
                this.running = false;
                if (this.rafId) {
                  cancelAnimationFrame(this.rafId);
                  this.rafId = null;
                }
                // Draw one clean, steady final frame before showing the Game Over modal
                this.render();
                if (typeof this.callbacks.onGameOver === "function") {
                  this.callbacks.onGameOver({
                    kills: this.kills,
                    wave: this.stage,
                    stage: this.stage
                  });
                }
                return;
              }
            } else {
              this.emitHud();
            }
          }
        }
      }

      // Update Floating Supply Drops:
      // Phase 1 (pop): arc into center showcase & expand yellow-white sunburst rays
      // Phase 2 (showcase): hold prominently with clockwise rotating sunburst so player clearly sees the item
      // Phase 3 (fly): fade rays out and zip swiftly into the Hero with sparkle trail
      const POP_DURATION = 0.26;
      const SHOWCASE_DURATION = 0.92;
      for (let i = this.supplyDrops.length - 1; i >= 0; i--) {
        const d = this.supplyDrops[i];
        d.age += dt;
        d.phaseTime += dt;

        if (d.phase === "pop") {
          const t = Math.min(1, d.phaseTime / POP_DURATION);
          const easeOut = 1 - Math.pow(1 - t, 3);
          const c1 = 1.70158;
          const c3 = c1 + 1;
          const easeBack = 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);

          d.x = d.startX + (d.showcaseX - d.startX) * easeOut;
          d.y = d.startY + (d.showcaseY - d.startY) * easeOut - Math.sin(t * Math.PI) * 26 * m.entityScale;
          d.scale = 0.45 + (1.52 - 0.45) * Math.max(0, easeBack);
          d.rayAlpha = Math.min(1, t * 1.45);
          d.rayRadiusScale = 0.28 + 0.72 * easeOut;
          d.rayAngle += dt * 1.2; // Clockwise rotation

          if (d.phaseTime >= POP_DURATION) {
            d.phase = "showcase";
            d.phaseTime = 0;
          }
        } else if (d.phase === "showcase") {
          d.x = d.showcaseX;
          d.y = d.showcaseY + Math.sin(d.phaseTime * 7.5) * 3.8 * m.entityScale;
          d.scale = 1.52 + Math.sin(d.phaseTime * 8.5) * 0.06;
          d.rayAlpha = 1;
          d.rayRadiusScale = 1 + Math.sin(d.phaseTime * 6) * 0.05;
          d.rayAngle += dt * 1.35; // Smooth clockwise spin

          if (d.phaseTime >= SHOWCASE_DURATION) {
            d.phase = "fly";
            d.phaseTime = 0;
          }
        } else {
          // Fly smoothly from showcase position to Hero
          d.rayAngle += dt * 2.2;
          d.rayAlpha = Math.max(0, 1 - d.phaseTime / 0.16);
          d.rayRadiusScale = Math.max(0.25, 1 - d.phaseTime / 0.18);
          d.scale = Math.max(0.92, 1.52 - d.phaseTime * 2.6);

          const dx = m.heroX - d.x;
          const dy = m.heroY - d.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 26) {
            this.applySupplyPickup(d.kind);
            this.supplyDrops.splice(i, 1);
          } else {
            const pull = Math.max(580, m.W * 1.05) * (0.78 + Math.min(0.85, d.phaseTime * 3.2));
            d.x += (dx / dist) * pull * dt;
            d.y += (dy / dist) * pull * dt;

            // Golden & white sparkle trail while flying to Hero
            d.trailAcc = (d.trailAcc || 0) + dt;
            if (d.trailAcc >= 0.028) {
              d.trailAcc = 0;
              this.particles.push({
                x: d.x + (Math.random() - 0.5) * 8,
                y: d.y + (Math.random() - 0.5) * 8,
                vx: (Math.random() - 0.5) * 30,
                vy: (Math.random() - 0.5) * 30 - 10,
                r: 2.5 + Math.random() * 2.5,
                color: Math.random() < 0.5 ? "#fde047" : "#ffffff",
                life: 0.28
              });
            }
          }
        }
      }

      // Update Sleek Bomber Ground Shadow + Flyby SFX before Dropping Hazard Bombs
      if (this.bomberShadow) {
        this.bomberShadow.elapsed = (this.bomberShadow.elapsed || 0) + dt;
        // Play roaring plane flyby right after item-collect chime & clearly before bombs drop
        if (!this.bomberShadow.flybyTriggered && this.bomberShadow.elapsed >= 0.14) {
          this.bomberShadow.flybyTriggered = true;
          if (typeof this.callbacks.onBomberFlyby === "function") {
            this.callbacks.onBomberFlyby();
          }
        }
        this.bomberShadow.x += Math.max(460, m.W * 0.68) * dt;
        if (!this.bomberShadow.dropped && this.bomberShadow.x > m.W * 0.30) {
          this.bomberShadow.dropped = true;
          const onScreenZombies = this.zombies.filter((z) => z.x <= m.W + 30);
          let droppedAny = false;
          if (onScreenZombies.length > 0) {
            droppedAny = true;
            onScreenZombies.forEach((z, idx) => {
              this.airstrikeBombs.push({
                x: z.x - 95,
                y: -36 - idx * 28,
                tx: z.x,
                ty: z.y,
                targetId: z.id,
                targetBoss: false,
                speed: 560
              });
            });
          }
          if (this.boss && !this.boss.defeated) {
            droppedAny = true;
            this.airstrikeBombs.push({
              x: this.boss.x - 115,
              y: -40,
              tx: this.boss.x - 18 * m.entityScale,
              ty: this.boss.y,
              targetId: null,
              targetBoss: true,
              speed: 560
            });
          }
          if (!droppedAny) {
            // Scenic bombs if road happens to be empty at drop instant
            [0.45, 0.72].forEach((ratio, idx) => {
              this.airstrikeBombs.push({
                x: m.W * ratio - 85,
                y: -36 - idx * 32,
                tx: m.W * ratio,
                ty: m.roadTop + m.roadHeight * (idx === 0 ? 0.4 : 0.65),
                targetId: null,
                targetBoss: false,
                speed: 560
              });
            });
          }
        }
        if (this.bomberShadow.x > m.W + 220) {
          this.bomberShadow = null;
        }
      }

      for (let i = this.airstrikeBombs.length - 1; i >= 0; i--) {
        const bomb = this.airstrikeBombs[i];
        const target = bomb.targetId ? this.zombies.find((z) => z.id === bomb.targetId) : null;
        if (target) {
          bomb.tx = target.x;
          bomb.ty = target.y;
        } else if (bomb.targetBoss && this.boss && !this.boss.defeated) {
          bomb.tx = this.boss.x - 18 * m.entityScale;
          bomb.ty = this.boss.y;
        }
        const dx = bomb.tx - bomb.x;
        const dy = bomb.ty - bomb.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 26) {
          // Big dramatic multi-layered cartoon explosion + shockwave + fiery debris burst
          const baseScale = Math.max(0.85, m.entityScale);
          this.explosions.push({
            x: bomb.tx,
            y: bomb.ty,
            r: 26 * baseScale,
            maxR: 132 * baseScale,
            life: 0.72,
            maxLife: 0.72,
            seed: Math.random() * Math.PI * 2
          });
          this.shockwaves.push({
            x: bomb.tx,
            y: bomb.ty,
            r: 18 * baseScale,
            maxR: 168 * baseScale,
            life: 0.42,
            fullCircle: true,
            color: "#fb923c"
          });
          for (let p = 0; p < 18; p++) {
            const ang = (Math.PI * 2 * p) / 18 + (Math.random() - 0.5) * 0.25;
            const spd = (95 + Math.random() * 195) * baseScale;
            this.particles.push({
              x: bomb.tx + (Math.random() - 0.5) * 18,
              y: bomb.ty + (Math.random() - 0.5) * 18,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 35,
              r: (4 + Math.random() * 5.5) * baseScale,
              color:
                p % 4 === 0
                  ? "#ef4444"
                  : p % 4 === 1
                  ? "#f97316"
                  : p % 4 === 2
                  ? "#fde047"
                  : "#475569",
              life: 0.44 + Math.random() * 0.22
            });
          }
          this.explosionFlash = Math.max(this.explosionFlash, 0.22);
          this.shakeTime = Math.max(this.shakeTime, 0.38);
          if (typeof this.callbacks.onAirstrikeExplosion === "function") {
            this.callbacks.onAirstrikeExplosion();
          }
          if (bomb.targetBoss && this.boss && !this.boss.defeated) {
            this.applyDamageToBoss(2, { customLabel: "-2 BOOM!", skipSfx: true, staggerGain: 2 });
          } else if (target) {
            this.applyDamageToZombie(target, 99, {
              isCrit: true,
              streak: 1,
              customLabel: "BOOM!",
              allowSupplyDrop: false,
              skipKillSfx: true
            });
          }
          this.airstrikeBombs.splice(i, 1);
        } else {
          bomb.x += (dx / dist) * bomb.speed * dt;
          bomb.y += (dy / dist) * bomb.speed * dt;
        }
      }

      // Update Big Cartoon Explosions (rapid initial blast burst -> lingering billowing fireball)
      for (let i = this.explosions.length - 1; i >= 0; i--) {
        const ex = this.explosions[i];
        ex.life -= dt;
        const maxLife = ex.maxLife || 0.72;
        const progress = Math.max(0, Math.min(1, 1 - ex.life / maxLife));
        const easeOut = 1 - Math.pow(1 - progress, 3.2);
        const startR = 26 * Math.max(0.85, m.entityScale);
        const targetR = ex.maxR || 132 * Math.max(0.85, m.entityScale);
        ex.r = startR + (targetR - startR) * easeOut;
        if (ex.life <= 0) this.explosions.splice(i, 1);
      }

      // Update Snowflakes while frozen
      if (this.freezeTimer > 0) {
        this.snowflakes.forEach((sf) => {
          sf.y += sf.vy * dt;
          if (sf.y > m.roadBottom) sf.y = m.roadTop;
        });
      }

      // Update Bullets
      for (let i = this.bullets.length - 1; i >= 0; i--) {
        const b = this.bullets[i];
        let target = b.targetId ? this.zombies.find((z) => z.id === b.targetId) : null;
        if (!b.targetBoss && !target) {
          // Retarget nearest surviving enemy if original target died mid-flight
          if (this.zombies.length > 0) {
            target = this.zombies.reduce((best, z) => (z.x < best.x ? z : best), this.zombies[0]);
            b.targetId = target.id;
          } else if (this.boss && !this.boss.defeated) {
            b.targetBoss = true;
          }
        }
        if (b.targetBoss && this.boss && !this.boss.defeated) {
          b.tx = this.boss.x - 24 * m.entityScale;
          b.ty = this.boss.y;
        } else if (target) {
          b.tx = target.x;
          b.ty = target.y - 4;
        }
        const dx = b.tx - b.x;
        const dy = b.ty - b.y;
        const dist = Math.hypot(dx, dy);

        if (dist < 28 || b.x > m.W + 30) {
          if (b.targetBoss && this.boss && !this.boss.defeated) {
            this.applyDamageToBoss(1, {
              customLabel: b.isShotgun ? "-1 BLAST!" : b.isCrit ? "-1 CRIT!" : "-1"
            });
          } else if (target) {
            this.applyDamageToZombie(target, 1, {
              isCrit: b.isCrit || b.isShotgun,
              streak: b.streak,
              customLabel: b.isShotgun ? "BLAST!" : null,
              allowSupplyDrop: true
            });
          }
          this.bullets.splice(i, 1);
        } else {
          b.x += (dx / dist) * b.speed * dt;
          b.y += (dy / dist) * b.speed * dt;
        }
      }

      // Update Flying Debris (e.g., knocked-off Football Helmet)
      for (let i = this.flyingDebris.length - 1; i >= 0; i--) {
        const d = this.flyingDebris[i];
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.vy += 460 * dt;
        d.rot += d.vrot * dt;
        d.life -= dt;
        if (d.life <= 0) this.flyingDebris.splice(i, 1);
      }

      // Update Tap Frenzy bullet tracers
      for (let i = this.tapTracers.length - 1; i >= 0; i--) {
        this.tapTracers[i].life -= dt;
        if (this.tapTracers[i].life <= 0) this.tapTracers.splice(i, 1);
      }

      // Update Particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }

      // Update Shockwaves
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.life -= dt;
        sw.r += 340 * dt;
        if (sw.life <= 0) this.shockwaves.splice(i, 1);
      }

      // Update EXP Gems
      for (let i = this.expGems.length - 1; i >= 0; i--) {
        const g = this.expGems[i];
        g.age += dt;
        if (g.age < 0.24) {
          g.x += g.vx * dt;
          g.y += g.vy * dt;
          g.vy += 280 * dt;
        } else {
          const dx = m.heroX - g.x;
          const dy = m.heroY - g.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 18) {
            this.expGems.splice(i, 1);
          } else {
            const pull = Math.max(520, m.W * 0.9);
            g.x += (dx / dist) * pull * dt;
            g.y += (dy / dist) * pull * dt;
          }
        }
      }

      // Update Floating Texts
      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        this.floatingTexts[i].y -= 36 * dt;
        this.floatingTexts[i].life -= dt;
        if (this.floatingTexts[i].life <= 0) this.floatingTexts.splice(i, 1);
      }
    },

    // Smooth horizontal-slice seawater motion (NO white waves/foam — pure fluid turquoise current!)
    drawFlowingWaterBand(ctx, srcCanvas, periodW, srcH, dstX, dstY, dstW, dstH, options) {
      if (!srcCanvas || dstH <= 0 || dstW <= 0) return;
      const {
        minSpeed = 12,
        maxSpeed = 30,
        minSway = 2,
        maxSway = 5,
        sliceCount = 24,
        phaseOffset = 0,
        sheenAlpha = 0.055
      } = options || {};

      const t = this.time;
      const steps = Math.max(10, Math.min(36, Math.round(sliceCount)));
      const srcSliceH = srcH / steps;
      const dstSliceH = dstH / steps;
      // Match natural horizontal scale of the painted background (no horizontal stretching!)
      const visibleSrcW = Math.min(
        srcCanvas.width - 1,
        typeof options?.visibleSrcW === "number" ? options.visibleSrcW : Math.min(periodW, dstW * 1.6)
      );

      ctx.save();
      ctx.beginPath();
      ctx.rect(dstX, dstY, dstW, dstH + 1);
      ctx.clip();

      for (let i = 0; i < steps; i++) {
        const d = steps > 1 ? i / (steps - 1) : 0.5; // 0 = far, 1 = near
        const speed = minSpeed + (maxSpeed - minSpeed) * Math.pow(d, 1.2);
        const swayAmp = minSway + (maxSway - minSway) * d;
        const sway =
          Math.sin(t * 1.35 + d * 7.2 + phaseOffset) * swayAmp +
          Math.cos(t * 0.85 - d * 4.5 + phaseOffset) * (swayAmp * 0.45);
        const rawOffset = (t * speed + sway) % periodW;
        const offsetX = rawOffset < 0 ? rawOffset + periodW : rawOffset;

        const sy = i * srcSliceH;
        const dy = dstY + i * dstSliceH;
        const dh = dstSliceH + 0.9; // Tiny overlap eliminates subpixel hairline gaps

        // Wrap seamlessly if visibleSrcW crosses periodW boundary
        if (offsetX + visibleSrcW <= srcCanvas.width) {
          ctx.drawImage(srcCanvas, offsetX, sy, visibleSrcW, srcSliceH, dstX, dy, dstW, dh);
        } else {
          const firstW = srcCanvas.width - offsetX;
          const remainW = visibleSrcW - firstW;
          const firstDstW = (firstW / visibleSrcW) * dstW;
          ctx.drawImage(srcCanvas, offsetX, sy, firstW, srcSliceH, dstX, dy, firstDstW + 0.5, dh);
          ctx.drawImage(srcCanvas, 0, sy, remainW, srcSliceH, dstX + firstDstW, dy, dstW - firstDstW + 0.5, dh);
        }
      }

      // Subtle drifting aqua tonal sheen (pure blue-teal current glint, strictly NO white waves!)
      if (sheenAlpha > 0) {
        for (let b = 0; b < 3; b++) {
          const bandY = dstY + dstH * (0.22 + b * 0.28) + Math.sin(t * 0.9 + b * 2.1 + phaseOffset) * 4;
          const bandH = Math.max(8, dstH * 0.16);
          const grad = ctx.createLinearGradient(0, bandY - bandH / 2, 0, bandY + bandH / 2);
          grad.addColorStop(0, "rgba(56, 189, 248, 0)");
          grad.addColorStop(0.5, `rgba(56, 189, 248, ${sheenAlpha})`);
          grad.addColorStop(1, "rgba(56, 189, 248, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(dstX, bandY - bandH / 2, dstW, bandH);
        }
      }

      ctx.restore();
    },

    // Expand painted asphalt road cleanly while keeping painted yellow center dashes 1:1 crisp (zero chunkiness!)
    drawExpandedRoadBand(ctx, img, cropX, desiredImgSpanW, bg, roadTop, roadBottom, W) {
      const ih = img.naturalHeight;
      const srcRoadTopY = Math.round(bg.roadTopNorm * ih);
      const srcRoadBotY = Math.round(bg.roadBottomNorm * ih);
      const dstRoadH = Math.max(20, roadBottom - roadTop);

      if (
        typeof bg.dashTopNorm === "number" &&
        typeof bg.dashBottomNorm === "number" &&
        bg.dashTopNorm > bg.roadTopNorm + 0.01 &&
        bg.dashBottomNorm < bg.roadBottomNorm - 0.01
      ) {
        const srcDashTopY = Math.round(bg.dashTopNorm * ih);
        const srcDashBotY = Math.round(bg.dashBottomNorm * ih);
        const dashSrcH = Math.max(4, srcDashBotY - srcDashTopY);
        // Preserve natural 1:1 aspect ratio of the painted yellow dashes relative to horizontal scale
        const natScaleX = W / Math.max(1, desiredImgSpanW);
        const dashDstH = Math.max(6, Math.min(dstRoadH * 0.22, Math.round(dashSrcH * natScaleX)));
        const dashDstTop = Math.round(roadTop + (dstRoadH - dashDstH) * 0.5);
        const dashDstBot = dashDstTop + dashDstH;

        // Upper asphalt lane
        ctx.drawImage(
          img,
          cropX,
          srcRoadTopY,
          desiredImgSpanW,
          Math.max(2, srcDashTopY - srcRoadTopY),
          0,
          roadTop,
          W,
          dashDstTop - roadTop + 1
        );
        // Crisp 1:1 painted yellow center line strip
        ctx.drawImage(
          img,
          cropX,
          srcDashTopY,
          desiredImgSpanW,
          dashSrcH,
          0,
          dashDstTop,
          W,
          dashDstH + 1
        );
        // Lower asphalt lane
        ctx.drawImage(
          img,
          cropX,
          srcDashBotY,
          desiredImgSpanW,
          Math.max(2, srcRoadBotY - srcDashBotY),
          0,
          dashDstBot,
          W,
          roadBottom - dashDstBot + 1
        );
      } else {
        ctx.drawImage(
          img,
          cropX,
          srcRoadTopY,
          desiredImgSpanW,
          Math.max(2, srcRoadBotY - srcRoadTopY),
          0,
          roadTop,
          W,
          dstRoadH + 1
        );
      }
    },

    drawOceanBridgeBackground(ctx, m, bg, entry) {
      const { W, H, roadTop, roadBottom } = m;
      const img = entry.img;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const o = bg.ocean;

      // Clean cropped vertical bands (lower ocean/pillars cropped off for a wide spacious bridge road!):
      // [0 .. skyBotY] = Sunny Sky & Clouds
      // [skyBotY .. upperRailY] = Smoothly Flowing Turquoise Seawater (NO white waves/foam!)
      // [upperRailY .. roadTop] = Top Silver Bridge Guardrail
      // [roadTop .. roadBottom] = Spacious Wide Bridge Asphalt Road (1:1 crisp yellow dashes)
      // [roadBottom .. H] = Crisp Bottom Silver Guardrail + Concrete Bridge Deck Lip
      const topSrcSpan = bg.roadTopNorm - bg.cropTopNorm;
      const skyBotY = Math.round(((o.horizonNorm - bg.cropTopNorm) / topSrcSpan) * roadTop);
      const upperRailY = Math.round(((o.upperWaterEndNorm - bg.cropTopNorm) / topSrcSpan) * roadTop);

      // Horizontal crop for narrow screens so bridge proportions stay natural
      const desiredImgSpanW = Math.min(iw, Math.max(iw * 0.56, iw * Math.min(1, W / (H * 1.65))));
      const cropX = Math.round((iw - desiredImgSpanW) * 0.5);

      // 1. Static Blue Sky + Sun + Clouds (0 .. skyBotY)
      const skySrcY = Math.round(bg.cropTopNorm * ih);
      const skySrcH = Math.max(2, Math.round((o.horizonNorm - bg.cropTopNorm) * ih));
      if (skyBotY > 0) {
        ctx.drawImage(img, cropX, skySrcY, desiredImgSpanW, skySrcH, 0, 0, W, skyBotY + 1);
      }

      // 2. Upper Flowing Turquoise Seawater (skyBotY .. upperRailY) — pure current motion, NO white waves!
      if (entry.oceanCache && upperRailY > skyBotY) {
        this.drawFlowingWaterBand(
          ctx,
          entry.oceanCache.upperCanvas,
          entry.oceanCache.upperPeriodW,
          entry.oceanCache.upperSrcH,
          0,
          skyBotY,
          W,
          upperRailY - skyBotY,
          {
            minSpeed: 12,
            maxSpeed: 32,
            minSway: 2.0,
            maxSway: 5.0,
            sliceCount: 24,
            phaseOffset: 0.4,
            sheenAlpha: 0.055,
            visibleSrcW: desiredImgSpanW
          }
        );
      } else if (upperRailY > skyBotY) {
        ctx.drawImage(
          img,
          cropX,
          Math.round(o.horizonNorm * ih),
          desiredImgSpanW,
          Math.round((o.upperWaterEndNorm - o.horizonNorm) * ih),
          0,
          skyBotY,
          W,
          upperRailY - skyBotY + 1
        );
      }

      // 3. Top Silver Guardrail (upperRailY .. roadTop)
      ctx.drawImage(
        img,
        cropX,
        Math.round(o.upperWaterEndNorm * ih),
        desiredImgSpanW,
        Math.max(2, Math.round((bg.roadTopNorm - o.upperWaterEndNorm) * ih)),
        0,
        upperRailY - 1,
        W,
        roadTop - upperRailY + 2
      );

      // 4. Wide Spacious Asphalt Bridge Road (roadTop .. roadBottom)
      this.drawExpandedRoadBand(ctx, img, cropX, desiredImgSpanW, bg, roadTop, roadBottom, W);

      // 5. Crisp Bottom Silver Guardrail + Concrete Bridge Lip (roadBottom .. H)
      const botSrcY = Math.round(bg.roadBottomNorm * ih);
      const botSrcEndY = Math.round(bg.cropBottomNorm * ih);
      ctx.drawImage(
        img,
        cropX,
        botSrcY,
        desiredImgSpanW,
        Math.max(2, botSrcEndY - botSrcY),
        0,
        roadBottom,
        W,
        H - roadBottom + 1
      );
    },

    drawPaintedBattleBackground(ctx, m, bg, entry) {
      const { W, H, roadTop, roadBottom } = m;
      const img = entry.img;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;

      if (bg.animatedOcean && bg.ocean) {
        this.drawOceanBridgeBackground(ctx, m, bg, entry);
        return;
      }

      // Aspect-friendly horizontal window (full panorama on desktop; centered crop on narrow mobile)
      const desiredImgSpanW = Math.min(iw, Math.max(iw * 0.56, iw * Math.min(1, W / (H * 1.65))));
      const cropX = Math.round((iw - desiredImgSpanW) * 0.5);

      const srcTopY = Math.round(bg.cropTopNorm * ih);
      const srcRoadTopY = Math.round(bg.roadTopNorm * ih);
      const srcRoadBotY = Math.round(bg.roadBottomNorm * ih);
      const srcBotY = Math.round(bg.cropBottomNorm * ih);

      // Band 1: Upper Scenery (Sky / Shops / Mountains / Snow Pines / Dunes) — crisp & un-squished
      ctx.drawImage(
        img,
        cropX,
        srcTopY,
        desiredImgSpanW,
        Math.max(2, srcRoadTopY - srcTopY),
        0,
        0,
        W,
        roadTop + 1
      );

      // Band 2: Spacious Wide Asphalt Road (1:1 crisp yellow center dashes)
      this.drawExpandedRoadBand(ctx, img, cropX, desiredImgSpanW, bg, roadTop, roadBottom, W);

      // Band 3: Slim Bottom Edge (curb / guardrail / snowbank / sand shoulder)
      ctx.drawImage(
        img,
        cropX,
        srcRoadBotY,
        desiredImgSpanW,
        Math.max(2, srcBotY - srcRoadBotY),
        0,
        roadBottom,
        W,
        H - roadBottom + 1
      );
    },

    drawBackground(ctx, m) {
      const { W, H, topLawnH, curbH, roadTop, roadBottom, defenseX, battleBg } = m;
      const bgEntry = battleBg ? getBattleBgEntry(battleBg) : null;

      if (bgEntry && bgEntry.loaded && bgEntry.img.naturalWidth > 0) {
        this.drawPaintedBattleBackground(ctx, m, battleBg, bgEntry);
      } else {
        // Fallback procedural road while background image warms up on first frame
        ctx.fillStyle = "#4d7c3f";
        ctx.fillRect(0, 0, W, topLawnH);
        ctx.fillStyle = "#cbd5e1";
        ctx.fillRect(0, topLawnH, W, curbH);
        ctx.fillStyle = "#475569";
        ctx.fillRect(0, roadTop, W, roadBottom - roadTop);
        const centerY = roadTop + (roadBottom - roadTop) * 0.5;
        ctx.fillStyle = "rgba(254, 240, 138, 0.52)";
        for (let dx = defenseX + 24; dx < W; dx += 54) {
          ctx.fillRect(dx, centerY - 2.5, 28, 5);
        }
        ctx.fillStyle = "#94a3b8";
        ctx.fillRect(0, roadBottom, W, 8);
        ctx.fillStyle = "#3f6234";
        ctx.fillRect(0, roadBottom + 8, W, H - roadBottom - 8);
      }

      // Left Defense Hazard Line (Yellow/Black Caution Stripes cleanly painted onto the asphalt road)
      const stripW = 12;
      ctx.save();
      ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
      ctx.fillRect(defenseX + 2, roadTop + 2, stripW, roadBottom - roadTop);
      ctx.beginPath();
      ctx.rect(defenseX, roadTop, stripW, roadBottom - roadTop);
      ctx.clip();
      ctx.fillStyle = "#facc15";
      ctx.fillRect(defenseX, roadTop, stripW, roadBottom - roadTop);
      ctx.fillStyle = "#18181b";
      for (let sy = roadTop - 16; sy < roadBottom + 16; sy += 18) {
        ctx.beginPath();
        ctx.moveTo(defenseX - 4, sy);
        ctx.lineTo(defenseX + stripW + 4, sy + 10);
        ctx.lineTo(defenseX + stripW + 4, sy + 19);
        ctx.lineTo(defenseX - 4, sy + 9);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = "#18181b";
      ctx.lineWidth = 2.2;
      ctx.strokeRect(defenseX, roadTop, stripW, roadBottom - roadTop);

      // Frost Screen Tint when Frozen
      if (this.freezeTimer > 0) {
        ctx.fillStyle = "rgba(34, 211, 238, 0.14)";
        ctx.fillRect(0, 0, W, H);
      }

      // Rush Red Edge Warning Vignette
      if (this.rushTimer > 0 && this.freezeTimer <= 0) {
        ctx.fillStyle = `rgba(239, 68, 68, ${Math.min(0.22, this.rushTimer * 0.25)})`;
        ctx.fillRect(0, 0, W, H);
      }
    },

    render() {
      if (!this.ctx) return;
      const ctx = this.ctx;
      const m = this.getLayoutMetrics();

      ctx.save();
      if (this.shakeTime > 0 && !this.paused && !this.gameOver) {
        const mag = 6 * (this.shakeTime / 0.25);
        ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
      }

      this.drawBackground(ctx, m);

      // Sleek Bomber Ground Shadow glides cleanly ON the road surface under characters
      if (this.bomberShadow) {
        drawBomberGroundShadow(ctx, this.bomberShadow, m.entityScale);
      }

      // Red target rings on road under incoming bombs
      this.airstrikeBombs.forEach((bomb) => {
        ctx.save();
        ctx.strokeStyle = "rgba(239, 68, 68, 0.85)";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(bomb.tx, bomb.ty + 14, 18 * m.entityScale, 7 * m.entityScale, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      // Compute slight gun aim angle toward nearest zombie (or Boss when road is clear)
      let aimAngle = 0;
      const nearest = this.zombies.find((z) => z.isTargeted);
      if (nearest) {
        const rawAng = Math.atan2(nearest.y - m.heroY, nearest.x - m.heroX);
        aimAngle = Math.max(-0.35, Math.min(0.35, rawAng));
      } else if (this.boss && !this.boss.defeated) {
        const rawAng = Math.atan2(this.boss.y - m.heroY, this.boss.x - m.heroX);
        aimAngle = Math.max(-0.35, Math.min(0.35, rawAng));
      }

      const isFrozen = this.freezeTimer > 0;

      // Render PvZ-style Giant Boss Head behind minions so spawned zombies emerge cleanly out of its mouth!
      if (this.boss) {
        const bossIsTargeted = this.zombies.length === 0 && !this.boss.defeated;
        drawBossHead(ctx, this.boss, this.time, m.entityScale, isFrozen, bossIsTargeted);
      }

      // Depth-sort hero & zombies by Y coordinate
      const drawQueue = [
        {
          y: m.heroY,
          fn: () => {
            ctx.save();
            ctx.translate(m.heroX, m.heroY);
            drawHeroSprite(ctx, this.heroId, {
              time: this.time,
              scale: m.entityScale,
              recoil: this.heroRecoil,
              muzzleFlash: this.muzzleFlash,
              chargeGlow: this.chargeGlow,
              hitFlash: this.heroHitFlash,
              healGlow: this.healGlow,
              hasShotgun: this.shotgunTimer > 0,
              aimAngle,
              shootFace: this.heroShootFaceTimer > 0,
              customAvatarImg: this.customAvatarImg,
              characterParts: this.characterParts
            });
            ctx.restore();
          }
        },
        ...this.zombies.map((z) => ({
          y: z.y,
          fn: () => drawZombieSprite(ctx, z, this.time, this.rushTimer > 0, m.entityScale, isFrozen)
        }))
      ];
      drawQueue.sort((a, b) => a.y - b.y);
      drawQueue.forEach((item) => item.fn());

      // Flying detached debris (e.g., knocked-off Football Helmet spinning away!)
      this.flyingDebris.forEach((d) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, d.life / (d.maxLife * 0.45)));
        ctx.translate(d.x, d.y);
        ctx.rotate(d.rot);
        if (d.kind === "football_helmet") {
          drawFootballHelmet(ctx, 0, 0, d.scale, true);
        }
        ctx.restore();
      });

      // Small yellow circular countdown rings above Hero for active Shotgun / Freeze buffs
      this.drawHeroBuffTimers(ctx, m);

      // Expanding Cyan Freeze Shockwave
      if (this.freezeWaveR > 0) {
        ctx.save();
        ctx.strokeStyle = "#22d3ee";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(m.heroX + 80, m.heroY, this.freezeWaveR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Falling Snowflakes while Frozen
      if (isFrozen) {
        ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
        this.snowflakes.forEach((sf) => {
          ctx.beginPath();
          ctx.arc(sf.x, sf.y, sf.r, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      // Defense Breach & Fiery Power-Up Shockwaves
      this.shockwaves.forEach((sw) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, sw.life / 0.34);
        ctx.strokeStyle = sw.color || "#f87171";
        ctx.lineWidth = sw.fullCircle ? 4.5 : 4;
        ctx.beginPath();
        if (sw.fullCircle) {
          ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        } else {
          ctx.arc(sw.x, sw.y, sw.r, -Math.PI / 2, Math.PI / 2);
        }
        ctx.stroke();
        ctx.restore();
      });

      // EXP Gems
      this.expGems.forEach((g) => {
        ctx.save();
        ctx.translate(g.x, g.y);
        ctx.fillStyle = "#22c55e";
        ctx.strokeStyle = "#111111";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, -8);
        ctx.lineTo(6, 0);
        ctx.lineTo(0, 8);
        ctx.lineTo(-6, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });

      // Tap Frenzy rapid-fire tracer beams
      this.tapTracers.forEach((tr) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, tr.life / 0.1);
        ctx.strokeStyle = tr.color;
        ctx.lineWidth = 4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(tr.x1, tr.y1);
        ctx.lineTo(tr.x2, tr.y2);
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(tr.x2, tr.y2, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Bullets
      this.bullets.forEach((b) => {
        ctx.save();
        const ang = Math.atan2(b.ty - b.y, b.tx - b.x);
        ctx.translate(b.x, b.y);
        ctx.rotate(ang);
        ctx.fillStyle = b.isShotgun || b.isCrit ? "#fb923c" : "#fde047";
        ctx.strokeStyle = "#111111";
        ctx.lineWidth = 2.5;
        roundRectPath(ctx, -11, -4.5, 22, 9, 4.5);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });

      // Dropping Yellow-Band Cartoon Hazard Bombs (exact 165005.png!)
      this.airstrikeBombs.forEach((bomb) => {
        const ang = Math.atan2(bomb.ty - bomb.y, bomb.tx - bomb.x) - Math.PI / 2;
        drawHazardBombSprite(ctx, bomb.x, bomb.y, 0.82 * m.entityScale, ang);
      });

      // Big Multi-Layer Comic Fireball Explosions (blast glow + billowing smoke + jagged flame burst + hot core)
      this.explosions.forEach((ex) => {
        const maxLife = ex.maxLife || 0.72;
        const lifeRatio = Math.max(0, Math.min(1, ex.life / maxLife));
        const progress = 1 - lifeRatio;
        const fadeAlpha = lifeRatio < 0.38 ? lifeRatio / 0.38 : 1;
        const seed = ex.seed || 0;

        ctx.save();
        ctx.translate(ex.x, ex.y);
        ctx.globalAlpha = fadeAlpha;

        // 1. Radiant warm outer blast glow
        const blastGlow = ctx.createRadialGradient(0, 0, ex.r * 0.25, 0, 0, ex.r * 1.42);
        blastGlow.addColorStop(0, "rgba(254, 240, 138, 0.52)");
        blastGlow.addColorStop(0.55, "rgba(249, 115, 22, 0.36)");
        blastGlow.addColorStop(1, "rgba(239, 68, 68, 0)");
        ctx.fillStyle = blastGlow;
        ctx.beginPath();
        ctx.arc(0, 0, ex.r * 1.42, 0, Math.PI * 2);
        ctx.fill();

        // 2. Billowing outer smoke puffs (grow prominent in the second half of the blast)
        const puffCount = 7;
        for (let i = 0; i < puffCount; i++) {
          const ang = seed + (Math.PI * 2 * i) / puffCount;
          const dist = ex.r * (0.64 + progress * 0.26);
          const puffR = ex.r * (0.34 + (i % 2) * 0.08);
          ctx.fillStyle = i % 2 === 0 ? "#334155" : "#475569";
          ctx.strokeStyle = "#111111";
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.arc(Math.cos(ang) * dist, Math.sin(ang) * dist, puffR, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        // 3. Jagged crimson-orange comic explosion starburst spikes
        const spikeCount = 10;
        ctx.beginPath();
        for (let i = 0; i < spikeCount * 2; i++) {
          const ang = seed * 0.7 + (Math.PI * i) / spikeCount;
          const rad = i % 2 === 0 ? ex.r * 1.06 : ex.r * 0.68;
          const px = Math.cos(ang) * rad;
          const py = Math.sin(ang) * rad;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = "#ea580c";
        ctx.strokeStyle = "#111111";
        ctx.lineWidth = 3.2;
        ctx.fill();
        ctx.stroke();

        // 4. Main bright orange fireball + golden-yellow inner fire + blinding white-hot flash core
        ctx.fillStyle = "#f97316";
        ctx.beginPath();
        ctx.arc(0, 0, ex.r * 0.78, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.arc(0, 0, ex.r * 0.56, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = progress < 0.28 ? "#ffffff" : "#fef9c3";
        ctx.beginPath();
        ctx.arc(0, 0, ex.r * (progress < 0.28 ? 0.42 : 0.3), 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      });

      // Brief warm impact flash across the battlefield on bomb detonation
      if (this.explosionFlash > 0) {
        ctx.save();
        ctx.fillStyle = `rgba(255, 237, 213, ${Math.min(0.28, (this.explosionFlash / 0.22) * 0.26)})`;
        ctx.fillRect(0, 0, m.W, m.H);
        ctx.restore();
      }

      // Particles
      this.particles.forEach((p) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / 0.44);
        ctx.fillStyle = p.color;
        ctx.strokeStyle = "#111111";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });

      // Standalone Floating Supply Drops & Sunburst Reveal Showcase (rendered prominently above battlefield FX)
      this.supplyDrops.forEach((d) => drawFloatingSupply(ctx, d, this.time, m.entityScale));

      // Floating Comic Texts
      this.floatingTexts.forEach((ft) => {
        ctx.save();
        ctx.globalAlpha = Math.min(1, ft.life * 2.2);
        ctx.font = "900 17px sans-serif";
        ctx.textAlign = "center";
        ctx.lineWidth = 4;
        ctx.strokeStyle = "#111111";
        ctx.fillStyle = ft.color;
        ctx.strokeText(ft.text, ft.x, ft.y);
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      });

      // Fiery Red Flame Border Aura during Shotgun power-up or 5s Boss Tap Frenzy
      const frenzyActive = this.isTapFrenzyActive();
      const shotgunActive = this.shotgunTimer > 0 && !this.tutorialMode;
      if (frenzyActive || shotgunActive) {
        const remaining = frenzyActive
          ? Math.max(this.boss ? this.boss.knockdownTimer : 0, shotgunActive ? this.shotgunTimer : 0)
          : this.shotgunTimer;
        const intensity = Math.min(1, remaining / 0.45) * (frenzyActive ? 1.12 : 0.96);
        this.drawFlameBorderEffect(ctx, m, intensity, frenzyActive);
      }

      // Imposing Top-Center Boss Health Bar (Stage 10, 20, 30...)
      if (this.boss && !this.boss.defeated) {
        drawBossHealthBar(ctx, this.boss, m, isFrozen);
      }

      // Comic parting taunt speech bubble while defeated Boss retreats!
      if (this.boss && this.boss.defeated) {
        drawBossTauntBubble(ctx, this.boss, m);
      }

      // Stage / Boss Banner Announcement
      if (this.waveBannerTimer > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, this.waveBannerTimer * 1.4);
        ctx.font = "900 14px sans-serif";
        const measuredW = ctx.measureText(this.waveBannerText).width;
        const bw = Math.min(m.W - 24, Math.max(220, Math.ceil(measuredW) + 42));
        const bh = 34;
        const bx = (m.W - bw) / 2;
        const by = this.boss && !this.boss.defeated ? m.roadTop + 26 : m.roadTop + 10;
        ctx.fillStyle = this.waveBannerIsBoss ? "rgba(127, 29, 29, 0.92)" : "rgba(24, 24, 27, 0.86)";
        ctx.strokeStyle = this.waveBannerIsBoss ? "#f87171" : "#facc15";
        ctx.lineWidth = 2.6;
        roundRectPath(ctx, bx, by, bw, bh, 17);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = this.waveBannerIsBoss ? "#fef2f2" : "#fef08a";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(this.waveBannerText, m.W / 2, by + bh / 2 + 1);
        ctx.restore();
      }

      ctx.restore();
    },

    loop(ts) {
      if (!this.running || this.paused || this.gameOver) {
        this.rafId = null;
        return;
      }
      const dt = Math.min(0.05, Math.max(0, (ts - this.lastTs) / 1000));
      this.lastTs = ts;

      this.update(dt);
      if (!this.running || this.paused || this.gameOver) {
        this.rafId = null;
        return;
      }
      this.render();

      this.rafId = requestAnimationFrame((nextTs) => this.loop(nextTs));
    },

    // Animated Red Flame Border Aura for Shotgun (10s) and Boss Free-Shoot Tap Frenzy (5s)
    drawFlameBorderEffect(ctx, m, intensity = 1, isTapFrenzy = false) {
      const { W, H } = m;
      const t = this.time;
      const pulse = 0.88 + Math.sin(t * (isTapFrenzy ? 13 : 9)) * 0.12;
      const alpha = Math.max(0, Math.min(1, intensity)) * pulse;
      const edgeDepth = Math.round(Math.min(44, Math.max(24, H * 0.11)));
      const sideDepth = Math.round(Math.min(42, Math.max(22, W * 0.055)));

      ctx.save();

      // 1. Pulsing crimson-to-orange fiery vignette along all 4 borders
      const topGrad = ctx.createLinearGradient(0, 0, 0, edgeDepth * 1.45);
      topGrad.addColorStop(0, `rgba(220, 38, 38, ${0.56 * alpha})`);
      topGrad.addColorStop(0.55, `rgba(249, 115, 22, ${0.22 * alpha})`);
      topGrad.addColorStop(1, "rgba(249, 115, 22, 0)");
      ctx.fillStyle = topGrad;
      ctx.fillRect(0, 0, W, edgeDepth * 1.45);

      const botGrad = ctx.createLinearGradient(0, H, 0, H - edgeDepth * 1.55);
      botGrad.addColorStop(0, `rgba(220, 38, 38, ${0.62 * alpha})`);
      botGrad.addColorStop(0.5, `rgba(249, 115, 22, ${0.26 * alpha})`);
      botGrad.addColorStop(1, "rgba(249, 115, 22, 0)");
      ctx.fillStyle = botGrad;
      ctx.fillRect(0, H - edgeDepth * 1.55, W, edgeDepth * 1.55);

      const leftGrad = ctx.createLinearGradient(0, 0, sideDepth * 1.45, 0);
      leftGrad.addColorStop(0, `rgba(220, 38, 38, ${0.56 * alpha})`);
      leftGrad.addColorStop(0.55, `rgba(249, 115, 22, ${0.2 * alpha})`);
      leftGrad.addColorStop(1, "rgba(249, 115, 22, 0)");
      ctx.fillStyle = leftGrad;
      ctx.fillRect(0, 0, sideDepth * 1.45, H);

      const rightGrad = ctx.createLinearGradient(W, 0, W - sideDepth * 1.45, 0);
      rightGrad.addColorStop(0, `rgba(220, 38, 38, ${0.56 * alpha})`);
      rightGrad.addColorStop(0.55, `rgba(249, 115, 22, ${0.2 * alpha})`);
      rightGrad.addColorStop(1, "rgba(249, 115, 22, 0)");
      ctx.fillStyle = rightGrad;
      ctx.fillRect(W - sideDepth * 1.45, 0, sideDepth * 1.45, H);

      // 2. Layered dancing flame tongues along bottom, top, left, and right edges
      const drawHorizontalFlames = (isBottom, maxH, color, speed, phaseOffset) => {
        const count = Math.max(12, Math.floor(W / 34));
        const segW = W / count;
        const baseY = isBottom ? H : 0;
        const dir = isBottom ? -1 : 1;

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, baseY);
        for (let i = 0; i < count; i++) {
          const x0 = i * segW;
          const xMid = x0 + segW * 0.5;
          const x1 = x0 + segW;
          const wave =
            0.55 +
            0.3 * Math.sin(t * speed + i * 1.7 + phaseOffset) +
            0.15 * Math.cos(t * (speed * 1.37) - i * 2.4 + phaseOffset);
          const peakH = maxH * wave;
          const tipSway = Math.sin(t * (speed * 0.9) + i * 2.1) * (segW * 0.18);
          ctx.quadraticCurveTo(xMid + tipSway, baseY + dir * peakH, x1, baseY + dir * (peakH * 0.2));
        }
        ctx.lineTo(W, baseY);
        ctx.closePath();
        ctx.fill();
      };

      const drawVerticalFlames = (isRight, maxW, color, speed, phaseOffset) => {
        const count = Math.max(7, Math.floor(H / 34));
        const segH = H / count;
        const baseX = isRight ? W : 0;
        const dir = isRight ? -1 : 1;

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(baseX, 0);
        for (let i = 0; i < count; i++) {
          const y0 = i * segH;
          const yMid = y0 + segH * 0.5;
          const y1 = y0 + segH;
          const wave =
            0.55 +
            0.3 * Math.sin(t * speed + i * 1.9 + phaseOffset) +
            0.15 * Math.cos(t * (speed * 1.3) - i * 2.1 + phaseOffset);
          const peakW = maxW * wave;
          const tipSway = Math.sin(t * (speed * 0.85) + i * 2.3) * (segH * 0.16);
          ctx.quadraticCurveTo(baseX + dir * peakW, yMid + tipSway, baseX + dir * (peakW * 0.2), y1);
        }
        ctx.lineTo(baseX, H);
        ctx.closePath();
        ctx.fill();
      };

      const outerH = edgeDepth * (isTapFrenzy ? 1.05 : 0.9);
      const innerH = outerH * 0.58;
      const outerW = sideDepth * (isTapFrenzy ? 0.95 : 0.82);
      const innerW = outerW * 0.56;

      // Outer crimson flames
      const outerColor = `rgba(220, 38, 38, ${0.58 * alpha})`;
      drawHorizontalFlames(true, outerH, outerColor, 10.5, 0);
      drawHorizontalFlames(false, outerH * 0.78, outerColor, 9.8, 1.4);
      drawVerticalFlames(false, outerW, outerColor, 10.2, 2.3);
      drawVerticalFlames(true, outerW, outerColor, 10.8, 3.7);

      // Inner bright orange-gold flame cores
      const innerColor = `rgba(251, 146, 60, ${0.52 * alpha})`;
      drawHorizontalFlames(true, innerH, innerColor, 13.5, 0.8);
      drawHorizontalFlames(false, innerH * 0.75, innerColor, 12.6, 2.2);
      drawVerticalFlames(false, innerW, innerColor, 13.0, 3.1);
      drawVerticalFlames(true, innerW, innerColor, 13.8, 4.5);

      // 3. Drifting glowing embers around the fiery edges (zero per-frame allocation)
      const emberCount = isTapFrenzy ? 22 : 16;
      for (let i = 0; i < emberCount; i++) {
        const cycle = (t * (0.65 + (i % 4) * 0.16) + i * 0.37) % 1;
        const side = i % 4;
        let ex;
        let ey;
        if (side === 0) {
          // Bottom edge drifting up
          ex = ((i * 97 + 43) % Math.max(40, Math.floor(W - 24))) + 12;
          ey = H - cycle * (edgeDepth * 1.65);
        } else if (side === 1) {
          // Top edge drifting down
          ex = ((i * 113 + 29) % Math.max(40, Math.floor(W - 24))) + 12;
          ey = cycle * (edgeDepth * 1.25);
        } else if (side === 2) {
          // Left edge drifting right & up
          ex = cycle * (sideDepth * 1.5);
          ey = ((i * 71 + 31) % Math.max(40, Math.floor(H - 24))) + 12 - cycle * 12;
        } else {
          // Right edge drifting left & up
          ex = W - cycle * (sideDepth * 1.5);
          ey = ((i * 83 + 19) % Math.max(40, Math.floor(H - 24))) + 12 - cycle * 12;
        }

        const emberAlpha = Math.sin(cycle * Math.PI) * alpha;
        ctx.fillStyle = i % 2 === 0 ? `rgba(250, 204, 21, ${0.9 * emberAlpha})` : `rgba(249, 115, 22, ${0.85 * emberAlpha})`;
        ctx.beginPath();
        ctx.arc(ex, ey, 2.2 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    },

    // Helper: Draw a static or animated portrait of any hero onto small UI canvases
    drawHeroBuffTimers(ctx, m) {
      const activeTimers = [];
      if (this.shotgunTimer > 0) {
        activeTimers.push({
          kind: "shotgun",
          remaining: this.shotgunTimer,
          duration: this.SHOTGUN_DURATION
        });
      }
      if (this.freezeTimer > 0) {
        activeTimers.push({
          kind: "freeze",
          remaining: this.freezeTimer,
          duration: this.FREEZE_DURATION
        });
      }
      if (activeTimers.length === 0) return;

      const scale = m.entityScale;
      const r = 13.5 * scale;
      const spacing = r * 2.6;
      const baseY = Math.max(46, m.heroY - 56 * scale);
      const centerX =
        activeTimers.length === 1
          ? m.heroX
          : Math.max(r + 8 + spacing / 2, m.heroX + 4);

      activeTimers.forEach((item, idx) => {
        const offsetX = activeTimers.length === 1 ? 0 : (idx - (activeTimers.length - 1) / 2) * spacing;
        const cx = centerX + offsetX;
        const cy = baseY;
        const ratio = Math.max(0, Math.min(1, item.remaining / item.duration));
        const pulse = item.remaining <= 2.0 ? 1 + Math.sin(this.time * 14) * 0.06 : 1;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(pulse, pulse);

        // Dark badge backing with crisp cartoon outline
        ctx.fillStyle = "rgba(15, 23, 42, 0.84)";
        ctx.strokeStyle = "#111111";
        ctx.lineWidth = 2.4 * scale;
        ctx.beginPath();
        ctx.arc(0, 0, r + 2.2 * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Background track ring
        ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
        ctx.lineWidth = 3.2 * scale;
        ctx.beginPath();
        ctx.arc(0, 0, r - 0.5 * scale, 0, Math.PI * 2);
        ctx.stroke();

        // Yellow circular countdown progress ring
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 3.5 * scale;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(0, 0, r - 0.5 * scale, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
        ctx.stroke();

        // Remaining seconds label inside circle
        ctx.fillStyle = "#fef9c3";
        ctx.font = `900 ${Math.round(11.5 * scale)}px ui-monospace, SFMono-Regular, Menlo, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(Math.ceil(item.remaining)), 0, 0.5 * scale);

        // Mini distinguishing badge pip at bottom-right (Shotgun vs Freeze)
        const px = r * 0.78;
        const py = r * 0.72;
        const pr = 5.4 * scale;
        ctx.fillStyle = item.kind === "shotgun" ? "#f97316" : "#22d3ee";
        ctx.strokeStyle = "#111111";
        ctx.lineWidth = 1.8 * scale;
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        if (item.kind === "shotgun") {
          // Mini double-barrel dot mark
          ctx.fillStyle = "#fffbeb";
          ctx.fillRect(px - 2.6 * scale, py - 1.6 * scale, 5.2 * scale, 1.3 * scale);
          ctx.fillRect(px - 2.6 * scale, py + 0.4 * scale, 5.2 * scale, 1.3 * scale);
        } else {
          // Mini crisp snowflake cross
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.35 * scale;
          ctx.lineCap = "round";
          const arm = 2.8 * scale;
          for (let a = 0; a < 3; a++) {
            const ang = (Math.PI / 3) * a;
            ctx.beginPath();
            ctx.moveTo(px - Math.cos(ang) * arm, py - Math.sin(ang) * arm);
            ctx.lineTo(px + Math.cos(ang) * arm, py + Math.sin(ang) * arm);
            ctx.stroke();
          }
        }

        ctx.restore();
      });
    },

    drawHeroPortrait(canvasEl, heroId, animTime = 0, showWeapon = false, characterPartsOverride = undefined, extraOpts = null) {
      if (!canvasEl) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvasEl.clientWidth || canvasEl.width || 48;
      const cssH = canvasEl.clientHeight || canvasEl.height || 48;
      if (canvasEl.width !== Math.floor(cssW * dpr) || canvasEl.height !== Math.floor(cssH * dpr)) {
        canvasEl.width = Math.floor(cssW * dpr);
        canvasEl.height = Math.floor(cssH * dpr);
      }
      const ctx = canvasEl.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);

      const opts = extraOpts && typeof extraOpts === "object" ? extraOpts : {};
      const resolvedParts =
        characterPartsOverride !== undefined ? characterPartsOverride : this.characterParts;
      const divisor = typeof opts.scaleDivisor === "number" ? opts.scaleDivisor : 76;
      const yAnchor = typeof opts.yAnchor === "number" ? opts.yAnchor : 0.6;
      const showShadow = opts.showShadow !== undefined ? Boolean(opts.showShadow) : true;
      const scale = Math.min(cssW, cssH) / divisor;
      ctx.save();
      ctx.translate(showWeapon ? cssW * 0.45 : cssW * 0.5, cssH * yAnchor);
      drawHeroSprite(ctx, heroId, {
        time: animTime,
        scale,
        showWeapon,
        showShadow,
        customAvatarImg: characterPartsOverride !== undefined ? null : this.customAvatarImg,
        characterParts: resolvedParts
      });
      ctx.restore();
    }
  };

  global.SurvivorEngine = SurvivorEngine;
})(window);
