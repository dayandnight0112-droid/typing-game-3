// =========================================================================
// Survivor.io Style Vector Canvas Engine (6 Reference Heroes + Real-time Horde)
// Zero external image dependencies — crisp high-DPI vector rendering on PC/iPad/Mobile
// =========================================================================

(function (global) {
  const HERO_CATALOG = [
    { id: "goggles", name: "护目镜", fullName: "护目镜特工" },
    { id: "rocker", name: "摇滚", fullName: "摇滚乐手" },
    { id: "punk", name: "朋克", fullName: "朋克刺客" },
    { id: "mask", name: "面具", fullName: "面具游侠" },
    { id: "detective", name: "侦探", fullName: "橘发侦探" },
    { id: "cat", name: "猫咪", fullName: "猫咪医生" }
  ];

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
  // Draw any of the 6 Survivor.io heroes from design example/
  // Centered at (0, 0), nominal height ~56px before scaling
  // -----------------------------------------------------------------------
  function drawHeroSprite(ctx, heroId, opts = {}) {
    const {
      time = 0,
      scale = 1,
      recoil = 0,
      muzzleFlash = 0,
      chargeGlow = 0,
      hitFlash = 0,
      showWeapon = true,
      showShadow = true,
      aimAngle = 0
    } = opts;

    const bob = Math.sin(time * 6.5) * 2.1;

    ctx.save();
    ctx.scale(scale, scale);
    ctx.translate(-recoil, bob);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // Ground Oval Shadow
    if (showShadow) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
      ctx.beginPath();
      ctx.ellipse(0, 26 - bob, 20, 6.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }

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

    // Weapon (Stylized Blaster on right side)
    if (showWeapon) {
      ctx.save();
      ctx.translate(15, 5);
      ctx.rotate(aimAngle);
      ctx.fillStyle = "#3f3f46";
      ctx.strokeStyle = "#111111";
      ctx.lineWidth = 3;
      roundRectPath(ctx, 0, -5, 20, 9.5, 3);
      ctx.fill();
      ctx.stroke();

      // Accent Energy Core on Blaster
      ctx.fillStyle = chargeGlow > 0 ? "#4ade80" : "#facc15";
      ctx.fillRect(5, -2.5, 7, 4.5);

      // Subtle charge spark when player types correct letters
      if (chargeGlow > 0) {
        ctx.fillStyle = `rgba(74, 222, 128, ${Math.min(0.85, chargeGlow * 2.5)})`;
        ctx.beginPath();
        ctx.arc(21, 0, 4 + chargeGlow * 8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Comic Spiky Muzzle Flash
      if (muzzleFlash > 0) {
        ctx.fillStyle = "#fef08a";
        ctx.strokeStyle = "#f97316";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(21, 0);
        ctx.lineTo(33, -10);
        ctx.lineTo(28, -2);
        ctx.lineTo(40, 0);
        ctx.lineTo(28, 3);
        ctx.lineTo(33, 10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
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
  // Draw Survivor.io Style Zombie (4 variants: normal, cone, helmet, brute)
  // -----------------------------------------------------------------------
  function drawZombieSprite(ctx, z, time, isRushing, scale) {
    const zScale = scale * (z.type === "brute" ? 1.18 : 1.0);
    const freq = isRushing ? 16 : 7.2;
    const bob = Math.abs(Math.sin(time * freq + z.phase)) * 4.2;
    const tilt = Math.sin(time * freq + z.phase) * 0.085;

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
      z.type === "helmet"
        ? "#94a3b8"
        : z.type === "brute"
        ? "#a855f7"
        : "#84cc16";
    const shirt =
      z.type === "cone"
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

    // Main Bean Torso
    ctx.fillStyle = shirt;
    roundRectPath(ctx, -14, -20, 28, 35, 10);
    ctx.fill();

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
    ctx.fillStyle = z.type === "helmet" || z.type === "brute" ? "#ef4444" : "#fef08a";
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
    if (z.type === "cone") {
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

    // Lock-on target reticle if nearest zombie
    if (z.isTargeted) {
      ctx.strokeStyle = "rgba(250, 204, 21, 0.9)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, -3, 21, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Rush Alert "!"
    if (isRushing) {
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
  // Main Real-time Game Engine Instance
  // -----------------------------------------------------------------------
  const SurvivorEngine = {
    HERO_CATALOG,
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
    gameOver: false,
    tutorialMode: false,
    tutorialRushDemo: false,
    heroId: "goggles",
    maxHp: 3,
    hp: 3,
    kills: 0,
    wave: 1,
    time: 0,

    // FX Timers
    shakeTime: 0,
    rushTimer: 0,
    heroRecoil: 0,
    muzzleFlash: 0,
    chargeGlow: 0,
    heroHitFlash: 0,
    invulnTimer: 0,
    waveBannerTimer: 0,
    waveBannerText: "",
    shockwaves: [],

    // Entities
    zombies: [],
    bullets: [],
    particles: [],
    floatingTexts: [],
    expGems: [],
    spawnCooldown: 0.6,

    // Callbacks provided by script.js
    callbacks: {
      onHudUpdate: null,
      onDamage: null,
      onKill: null,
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
      this.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      this.canvas.width = Math.floor(this.W * this.dpr);
      this.canvas.height = Math.floor(this.H * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    },

    getLayoutMetrics() {
      const W = this.W;
      const H = this.H;
      const topLawnH = Math.round(H * 0.22);
      const curbH = Math.max(8, Math.round(H * 0.045));
      const bottomMarginH = Math.max(18, Math.round(H * 0.095));
      const roadTop = topLawnH + curbH;
      const roadBottom = H - bottomMarginH;
      const roadHeight = Math.max(80, roadBottom - roadTop);
      const defenseX = Math.max(86, Math.min(148, W * 0.165));
      const heroX = Math.max(46, defenseX - 42);
      const heroY = roadTop + roadHeight * 0.52;
      const entityScale = Math.max(0.74, Math.min(1.16, H / 305));
      return { W, H, topLawnH, curbH, bottomMarginH, roadTop, roadBottom, roadHeight, defenseX, heroX, heroY, entityScale };
    },

    setHero(heroId) {
      if (HERO_CATALOG.some((h) => h.id === heroId)) {
        this.heroId = heroId;
      }
    },

    start(options = {}) {
      this.resize();
      this.running = true;
      this.paused = false;
      this.gameOver = false;
      this.tutorialMode = Boolean(options.tutorialMode);
      this.tutorialRushDemo = false;
      this.hp = this.maxHp;
      this.kills = 0;
      this.wave = 1;
      this.time = 0;
      this.shakeTime = 0;
      this.rushTimer = 0;
      this.heroRecoil = 0;
      this.muzzleFlash = 0;
      this.chargeGlow = 0;
      this.heroHitFlash = 0;
      this.invulnTimer = 0;
      this.waveBannerTimer = this.tutorialMode ? 0 : 1.6;
      this.waveBannerText = "第 1 波 · 守住防线!";
      this.zombies = [];
      this.bullets = [];
      this.particles = [];
      this.floatingTexts = [];
      this.expGems = [];
      this.shockwaves = [];
      this.spawnCooldown = 1.4;

      if (this.tutorialMode) {
        // Place one clean showcase zombie in the center-right of the road
        const m = this.getLayoutMetrics();
        this.zombies.push({
          id: 1001,
          x: m.W * 0.64,
          y: m.heroY,
          type: "normal",
          baseSpeed: 20,
          phase: 0,
          isTargeted: true
        });
      } else {
        // Seed 3 well-spaced initial zombies so player sees immediate targets without instant panic
        this.spawnZombie(this.W * 0.64);
        this.spawnZombie(this.W * 0.80);
        this.spawnZombie(this.W * 0.94);
      }

      this.emitHud();
      this.lastTs = performance.now();
      if (!this.rafId) {
        this.rafId = requestAnimationFrame((ts) => this.loop(ts));
      }
    },

    setTutorialRushDemo(active) {
      this.tutorialRushDemo = Boolean(active);
      this.rushTimer = active ? 99 : 0;
      if (active) {
        this.shakeTime = 0.22;
      }
    },

    exitTutorialMode() {
      this.tutorialMode = false;
      this.tutorialRushDemo = false;
      this.rushTimer = 0;
      this.waveBannerText = "第 1 波 · 正式开始!";
      this.waveBannerTimer = 1.8;
      this.spawnCooldown = 1.2;
      // Gently seed upcoming zombies on the right edge
      this.spawnZombie(this.W * 0.78);
      this.spawnZombie(this.W * 0.95);
    },

    // Return viewport-relative coordinates (inside canvas) for spotlighting canvas elements
    getCanvasSpotlightBox(kind) {
      const m = this.getLayoutMetrics();
      if (kind === "zombie") {
        const target = this.zombies[0];
        const zx = target ? target.x : m.W * 0.64;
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
    },

    resume() {
      if (!this.running || this.gameOver) return;
      this.paused = false;
      this.lastTs = performance.now();
    },

    spawnZombie(customX = null) {
      const m = this.getLayoutMetrics();
      const lanes = 4;
      const laneIdx = Math.floor(Math.random() * lanes);
      const minY = m.roadTop + 32 * m.entityScale;
      const maxY = Math.max(minY + 10, m.roadBottom - 30 * m.entityScale);
      const t = lanes > 1 ? laneIdx / (lanes - 1) : 0.5;
      const y = Math.max(minY, Math.min(maxY, minY + (maxY - minY) * t + (Math.random() * 8 - 4)));

      // Unlock harder zombie looks as waves climb
      const pool = ["normal", "normal", "cone"];
      if (this.wave >= 2) pool.push("helmet");
      if (this.wave >= 3) pool.push("brute");
      const type = pool[Math.floor(Math.random() * pool.length)];

      // Width-normalized speed: ~24s crossing time on Wave 1 across PC & Mobile, scaling up gently per wave
      const travelDist = Math.max(240, m.W - m.defenseX);
      const baseCrossSeconds = Math.max(12.5, 25 - (this.wave - 1) * 1.4);
      const speedPx = (travelDist / baseCrossSeconds) * (0.88 + Math.random() * 0.24);

      this.zombies.push({
        id: Math.random() + performance.now(),
        x: customX !== null ? customX : m.W + 26 + Math.random() * 24,
        y,
        type,
        baseSpeed: speedPx,
        phase: Math.random() * Math.PI * 2,
        isTargeted: false
      });
    },

    // Subtle charge feedback on each correctly typed letter
    onLetterTyped() {
      if (!this.running || this.paused || this.gameOver) return;
      this.chargeGlow = 0.22;
    },

    // Completed a full question -> Shoot and kill the closest zombie!
    onAnswerCorrect(streak = 1) {
      if (!this.running || this.paused || this.gameOver) return;
      const m = this.getLayoutMetrics();

      if (this.zombies.length === 0) {
        this.spawnZombie(m.W * 0.74);
      }

      // Pick zombie closest to the defense line
      this.zombies.sort((a, b) => a.x - b.x);
      const target = this.zombies[0];

      this.heroRecoil = 7.5;
      this.muzzleFlash = 0.12;
      this.chargeGlow = 0;

      const isCrit = streak >= 5;
      this.bullets.push({
        x: m.heroX + 26 * m.entityScale,
        y: m.heroY + 3 * m.entityScale,
        tx: target.x,
        ty: target.y - 4,
        targetId: target.id,
        speed: Math.max(920, m.W * 1.45),
        isCrit,
        streak
      });
    },

    // Wrong keystroke or wrong Mode 4 card -> Rush penalty!
    onWrongInput() {
      if (!this.running || this.paused || this.gameOver) return;
      this.rushTimer = 0.95;
      this.shakeTime = 0.2;
      if (this.zombies.length === 0) {
        this.spawnZombie(this.W * 0.85);
      }
    },

    createKillEffects(x, y, isCrit, streak) {
      this.kills++;
      const newWave = Math.floor(this.kills / 10) + 1;
      if (newWave > this.wave) {
        this.wave = newWave;
        this.waveBannerText = `第 ${this.wave} 波 · 尸潮增强!`;
        this.waveBannerTimer = 1.8;
      }

      this.shakeTime = isCrit ? 0.18 : 0.12;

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
        text: isCrit ? `CRIT! x${streak}` : "KO!",
        color: isCrit ? "#fb923c" : "#facc15",
        life: 0.78
      });

      // Green EXP Gem bouncing out and magnetizing toward Hero
      this.expGems.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 85,
        vy: -75,
        age: 0
      });

      this.emitHud();
      if (typeof this.callbacks.onKill === "function") {
        this.callbacks.onKill({ kills: this.kills, wave: this.wave, isCrit });
      }
    },

    emitHud() {
      if (typeof this.callbacks.onHudUpdate === "function") {
        this.callbacks.onHudUpdate({
          hp: this.hp,
          maxHp: this.maxHp,
          kills: this.kills,
          wave: this.wave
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
      if (this.muzzleFlash > 0) this.muzzleFlash = Math.max(0, this.muzzleFlash - dt);
      if (this.chargeGlow > 0) this.chargeGlow = Math.max(0, this.chargeGlow - dt);
      if (this.heroHitFlash > 0) this.heroHitFlash = Math.max(0, this.heroHitFlash - dt);
      if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      if (this.waveBannerTimer > 0) this.waveBannerTimer = Math.max(0, this.waveBannerTimer - dt);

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
          } else {
            // Gentle idle step toward center-right
            const targetX = m.W * 0.64;
            z.x += (targetX - z.x) * Math.min(1, dt * 4);
          }
        }
      } else {
        // Spawn zombies steadily (capped cleanly so battlefield stays readable)
        const maxOnScreen = Math.min(9, 4 + this.wave);
        const spawnInterval = Math.max(1.45, 3.0 - (this.wave - 1) * 0.22);
        this.spawnCooldown -= dt;
        if (this.spawnCooldown <= 0 && this.zombies.length < maxOnScreen) {
          this.spawnZombie();
          this.spawnCooldown = spawnInterval;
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

        // Update zombies
        const speedMult = this.rushTimer > 0 ? 3.4 : 1.0;
        for (let i = this.zombies.length - 1; i >= 0; i--) {
          const z = this.zombies[i];
          z.isTargeted = z.id === nearestId;
          z.x -= z.baseSpeed * speedMult * dt;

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
                this.gameOver = true;
                if (typeof this.callbacks.onGameOver === "function") {
                  this.callbacks.onGameOver({
                    kills: this.kills,
                    wave: this.wave
                  });
                }
                return;
              }
            }
          }
        }
      }

      // Update Bullets
      for (let i = this.bullets.length - 1; i >= 0; i--) {
        const b = this.bullets[i];
        const target = this.zombies.find((z) => z.id === b.targetId);
        if (target) {
          b.tx = target.x;
          b.ty = target.y - 4;
        }
        const dx = b.tx - b.x;
        const dy = b.ty - b.y;
        const dist = Math.hypot(dx, dy);

        if (dist < 26 || b.x > m.W + 30) {
          if (target) {
            const idx = this.zombies.indexOf(target);
            if (idx !== -1) this.zombies.splice(idx, 1);
            this.createKillEffects(target.x, target.y, b.isCrit, b.streak);
          } else {
            // Even if target was removed right before hit, still reward effect
            this.createKillEffects(b.tx, b.ty, b.isCrit, b.streak);
          }
          this.bullets.splice(i, 1);
        } else {
          b.x += (dx / dist) * b.speed * dt;
          b.y += (dy / dist) * b.speed * dt;
        }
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

    drawBackground(ctx, m) {
      const { W, H, topLawnH, curbH, roadTop, roadBottom, defenseX } = m;

      // Top Green Lawn with subtle Survivor.io stripe pattern
      ctx.fillStyle = "#4d7c3f";
      ctx.fillRect(0, 0, W, topLawnH);
      ctx.fillStyle = "#568a46";
      const stripeW = 48;
      for (let gx = 0; gx < W; gx += stripeW) {
        ctx.fillRect(gx, 0, stripeW / 2, topLawnH);
      }

      // Cute stylized cartoon bushes along the top lawn edge (clean merged silhouette)
      for (let bx = 76; bx < W - 40; bx += 180) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(bx, topLawnH - 2, 13, Math.PI, 0);
        ctx.arc(bx + 15, topLawnH - 2, 10, Math.PI, 0);
        ctx.closePath();
        ctx.fillStyle = "#3a632e";
        ctx.fill();

        // Outer border arc without inner crossing line
        ctx.strokeStyle = "#18181b";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(bx, topLawnH - 2, 13, Math.PI, -0.25);
        ctx.arc(bx + 15, topLawnH - 2, 10, Math.PI + 0.35, 0);
        ctx.stroke();
        ctx.restore();
      }

      // Sidewalk Curb
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(0, topLawnH, W, curbH);
      ctx.fillStyle = "#64748b";
      ctx.fillRect(0, roadTop - 3, W, 3);

      // Asphalt Road
      ctx.fillStyle = "#475569";
      ctx.fillRect(0, roadTop, W, roadBottom - roadTop);

      // Subtle Urban Tile Grid
      ctx.strokeStyle = "rgba(255, 255, 255, 0.055)";
      ctx.lineWidth = 2;
      for (let rx = 0; rx < W; rx += 58) {
        ctx.beginPath();
        ctx.moveTo(rx, roadTop);
        ctx.lineTo(rx, roadBottom);
        ctx.stroke();
      }

      // Dashed Yellow Road Center Line
      const centerY = roadTop + (roadBottom - roadTop) * 0.5;
      ctx.fillStyle = "rgba(254, 240, 138, 0.52)";
      for (let dx = defenseX + 24; dx < W; dx += 54) {
        ctx.fillRect(dx, centerY - 2.5, 28, 5);
      }

      // Bottom Curb & Grass Strip
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(0, roadBottom, W, 8);
      ctx.fillStyle = "#3f6234";
      ctx.fillRect(0, roadBottom + 8, W, H - roadBottom - 8);

      // Left Defense Hazard Line (Yellow/Black Caution Stripes)
      const stripW = 12;
      ctx.save();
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

      // Rush Red Edge Warning Vignette
      if (this.rushTimer > 0) {
        ctx.fillStyle = `rgba(239, 68, 68, ${Math.min(0.22, this.rushTimer * 0.25)})`;
        ctx.fillRect(0, 0, W, H);
      }
    },

    render() {
      if (!this.ctx) return;
      const ctx = this.ctx;
      const m = this.getLayoutMetrics();

      ctx.save();
      if (this.shakeTime > 0) {
        const mag = 6 * (this.shakeTime / 0.25);
        ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
      }

      this.drawBackground(ctx, m);

      // Compute slight gun aim angle toward nearest zombie
      let aimAngle = 0;
      const nearest = this.zombies.find((z) => z.isTargeted);
      if (nearest) {
        const rawAng = Math.atan2(nearest.y - m.heroY, nearest.x - m.heroX);
        aimAngle = Math.max(-0.35, Math.min(0.35, rawAng));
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
              aimAngle
            });
            ctx.restore();
          }
        },
        ...this.zombies.map((z) => ({
          y: z.y,
          fn: () => drawZombieSprite(ctx, z, this.time, this.rushTimer > 0, m.entityScale)
        }))
      ];
      drawQueue.sort((a, b) => a.y - b.y);
      drawQueue.forEach((item) => item.fn());

      // Defense Breach Shockwaves
      this.shockwaves.forEach((sw) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, sw.life / 0.32);
        ctx.strokeStyle = "#f87171";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, -Math.PI / 2, Math.PI / 2);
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

      // Bullets
      this.bullets.forEach((b) => {
        ctx.save();
        const ang = Math.atan2(b.ty - b.y, b.tx - b.x);
        ctx.translate(b.x, b.y);
        ctx.rotate(ang);
        ctx.fillStyle = b.isCrit ? "#fb923c" : "#fde047";
        ctx.strokeStyle = "#111111";
        ctx.lineWidth = 2.5;
        roundRectPath(ctx, -11, -4.5, 22, 9, 4.5);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });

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

      // Wave Banner Announcement
      if (this.waveBannerTimer > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, this.waveBannerTimer * 1.4);
        const bw = 210;
        const bh = 34;
        const bx = (m.W - bw) / 2;
        const by = m.roadTop + 10;
        ctx.fillStyle = "rgba(24, 24, 27, 0.85)";
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 2.5;
        roundRectPath(ctx, bx, by, bw, bh, 17);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fef08a";
        ctx.font = "900 14px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(this.waveBannerText, m.W / 2, by + bh / 2 + 1);
        ctx.restore();
      }

      ctx.restore();
    },

    loop(ts) {
      if (!this.running) {
        this.rafId = null;
        return;
      }
      const dt = Math.min(0.05, Math.max(0, (ts - this.lastTs) / 1000));
      this.lastTs = ts;

      this.update(dt);
      this.render();

      this.rafId = requestAnimationFrame((nextTs) => this.loop(nextTs));
    },

    // Helper: Draw a static or animated portrait of any hero onto small UI canvases
    drawHeroPortrait(canvasEl, heroId, animTime = 0, showWeapon = false) {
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

      const scale = Math.min(cssW, cssH) / 68;
      ctx.save();
      ctx.translate(cssW / 2, cssH * 0.56);
      drawHeroSprite(ctx, heroId, {
        time: animTime,
        scale,
        showWeapon,
        showShadow: true
      });
      ctx.restore();
    }
  };

  global.SurvivorEngine = SurvivorEngine;
})(window);
