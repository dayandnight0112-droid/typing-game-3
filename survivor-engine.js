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

  // Standalone Floating Supply Drop (soft colored glow aura, zero white boxes!)
  function drawFloatingSupply(ctx, d, time, entityScale) {
    const pulse = (1 + Math.sin(time * 9) * 0.06) * entityScale;
    const auraColor =
      d.kind === "heal"
        ? "rgba(244, 63, 94, 0.28)"
        : d.kind === "shotgun"
        ? "rgba(250, 204, 21, 0.32)"
        : d.kind === "freeze"
        ? "rgba(34, 211, 238, 0.32)"
        : "rgba(250, 204, 21, 0.32)";

    ctx.save();
    ctx.fillStyle = auraColor;
    ctx.beginPath();
    ctx.arc(d.x, d.y, 22 * pulse, 0, Math.PI * 2);
    ctx.fill();

    if (d.kind === "heal") drawHeartPickupSprite(ctx, d.x, d.y, 0.9 * pulse);
    else if (d.kind === "shotgun") drawShotgunWeapon(ctx, d.x - 4, d.y + 2, 0.8 * pulse, -0.22);
    else if (d.kind === "freeze") drawFreezeBombSprite(ctx, d.x, d.y + 3, 0.82 * pulse);
    else if (d.kind === "missile") drawHazardBombSprite(ctx, d.x, d.y, 0.76 * pulse, 0.38);
    ctx.restore();
  }

  // -----------------------------------------------------------------------
  // Draw any of the 6 Survivor.io heroes (or a backend-supplied custom avatar)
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
      healGlow = 0,
      hasShotgun = false,
      showWeapon = true,
      showShadow = true,
      aimAngle = 0,
      customAvatarImg = null
    } = opts;

    const bob = Math.sin(time * 6.5) * 2.1;

    ctx.save();
    ctx.scale(scale, scale);
    ctx.translate(-recoil, bob);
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
      ctx.ellipse(0, 26 - bob, 20, 6.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // If backend supplied a custom student character image, draw it cleanly inside hero bounds
    if (customAvatarImg && customAvatarImg.complete && customAvatarImg.naturalWidth > 0) {
      const maxDim = 54;
      const ratio = Math.min(maxDim / customAvatarImg.naturalWidth, maxDim / customAvatarImg.naturalHeight);
      const dw = customAvatarImg.naturalWidth * ratio;
      const dh = customAvatarImg.naturalHeight * ratio;
      ctx.drawImage(customAvatarImg, -dw / 2, 24 - dh, dw, dh);
    } else {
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

    // Held Weapon: Exact Survivor.io Revolver or Double-Barrel Shotgun!
    if (showWeapon) {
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
  // Draw Survivor.io Style Zombie (4 variants + Frozen Ice Cube Overlay)
  // -----------------------------------------------------------------------
  function drawZombieSprite(ctx, z, time, isRushing, scale, isFrozen = false) {
    const zScale = scale * (z.type === "brute" ? 1.18 : 1.0);
    const freq = isRushing ? 16 : 7.2;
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
    waitingCountdown: false,
    gameOver: false,
    tutorialMode: false,
    tutorialRushDemo: false,
    heroId: "goggles",
    customAvatarUrl: null,
    customAvatarImg: null,
    maxHp: 3,
    hp: 3,
    kills: 0,
    wave: 1,
    time: 0,

    // FX & Supply Timers
    shakeTime: 0,
    rushTimer: 0,
    heroRecoil: 0,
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
    SHOTGUN_MAX_AMMO: 5,
    FREEZE_DURATION: 5.0,
    shotgunAmmo: 0,
    freezeTimer: 0,
    freezeWaveR: 0,
    supplyDrops: [],
    bomberShadow: null,
    airstrikeBombs: [],
    explosions: [],
    snowflakes: [],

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
      onSupplyPickup: null,
      onAirstrikeExplosion: null,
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
      this.running = true;
      this.paused = false;
      this.waitingCountdown = Boolean(options.waitForCountdown);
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
      this.healGlow = 0;
      this.invulnTimer = 0;
      this.shotgunAmmo = 0;
      this.freezeTimer = 0;
      this.freezeWaveR = 0;
      this.supplyDrops = [];
      this.bomberShadow = null;
      this.airstrikeBombs = [];
      this.explosions = [];
      this.snowflakes = [];
      this.waveBannerTimer = this.tutorialMode || this.waitingCountdown ? 0 : 1.6;
      this.waveBannerText = "第 1 波 · 守住防线!";
      this.zombies = [];
      this.bullets = [];
      this.particles = [];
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
          baseSpeed: 20,
          phase: 0,
          isTargeted: true
        });
      } else if (!this.waitingCountdown) {
        // Start with a clean road; first zombie enters strictly from off-screen right edge
        this.spawnZombie();
        this.spawnCooldown = 1.8;
      }

      this.emitHud();
      this.lastTs = performance.now();
      if (!this.rafId) {
        this.rafId = requestAnimationFrame((ts) => this.loop(ts));
      }
    },

    beginLiveWave() {
      this.waitingCountdown = false;
      this.tutorialMode = false;
      this.tutorialRushDemo = false;
      this.rushTimer = 0;
      this.waveBannerText = "第 1 波 · 守住防线!";
      this.waveBannerTimer = 1.6;
      if (this.zombies.length === 0) {
        this.spawnZombie();
      }
      this.spawnCooldown = 1.8;
    },

    holdForCountdown() {
      this.waitingCountdown = true;
      this.tutorialMode = false;
      this.tutorialRushDemo = false;
      this.rushTimer = 0;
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
      // Spawn upcoming zombie strictly from off-screen right edge
      this.spawnZombie();
      this.spawnCooldown = 1.8;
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

    // Completed a full question -> Revolver (1 target) or Shotgun (up to 3 targets, 5 shells)
    onAnswerCorrect(streak = 1) {
      if (!this.running || this.paused || this.gameOver) return { isShotgun: false };
      const m = this.getLayoutMetrics();

      if (this.zombies.length === 0) {
        this.spawnZombie(m.W + 18);
      }

      this.zombies.sort((a, b) => a.x - b.x);
      const isCrit = streak >= 5;
      const useShotgun = this.shotgunAmmo > 0 && !this.tutorialMode;

      if (useShotgun) {
        this.shotgunAmmo = Math.max(0, this.shotgunAmmo - 1);
        this.heroRecoil = 11.5;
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
            speed: Math.max(960, m.W * 1.5),
            isCrit,
            isShotgun: true,
            streak
          });
        });
        this.emitHud();
        return { isShotgun: true };
      }

      const target = this.zombies[0];
      this.heroRecoil = 7.5;
      this.muzzleFlash = 0.12;
      this.chargeGlow = 0;

      this.bullets.push({
        x: m.heroX + 32 * m.entityScale,
        y: m.heroY + 2 * m.entityScale,
        tx: target.x,
        ty: target.y - 4,
        targetId: target.id,
        speed: Math.max(920, m.W * 1.45),
        isCrit,
        isShotgun: false,
        streak
      });
      return { isShotgun: false };
    },

    // Wrong keystroke or wrong Mode 4 card -> Rush penalty!
    onWrongInput() {
      if (!this.running || this.paused || this.gameOver) return;
      if (this.freezeTimer > 0) return; // Frozen zombies stay immobilized
      this.rushTimer = 0.95;
      this.shakeTime = 0.2;
      if (this.zombies.length === 0) {
        this.spawnZombie();
      }
    },

    maybeSpawnSupplyDrop(x, y) {
      if (this.tutorialMode || this.gameOver || this.waitingCountdown) return;
      if (this.supplyDrops.length >= 2) return;
      if (Math.random() >= this.SUPPLY_DROP_CHANCE) return;

      // Smart weighted pool: only roll "heal" when player is missing HP so drops are never wasted
      const pool = ["shotgun", "freeze", "missile"];
      if (this.hp < this.maxHp) {
        pool.push("heal");
      }
      const kind = pool[Math.floor(Math.random() * pool.length)];
      this.spawnSupplyDrop(kind, x, y);
    },

    spawnSupplyDrop(kind, x, y) {
      this.supplyDrops.push({
        kind,
        x,
        y,
        vx: (Math.random() - 0.5) * 45,
        vy: -95,
        age: 0
      });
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
        this.shotgunAmmo = this.SHOTGUN_MAX_AMMO;
        this.floatingTexts.push({
          x: m.heroX + 14,
          y: m.heroY - 38,
          text: "散弹枪 x5!",
          color: "#facc15",
          life: 1.15
        });
      } else if (kind === "freeze") {
        this.freezeTimer = this.FREEZE_DURATION;
        this.rushTimer = 0;
        this.freezeWaveR = 16;
        this.shakeTime = Math.max(this.shakeTime, 0.2);
        this.snowflakes = [];
        for (let i = 0; i < 24; i++) {
          this.snowflakes.push({
            x: Math.random() * m.W,
            y: m.roadTop + Math.random() * m.roadHeight,
            vy: 18 + Math.random() * 24,
            r: 2.2 + Math.random() * 2.4
          });
        }
        this.floatingTexts.push({
          x: m.W * 0.52,
          y: m.roadTop + 42,
          text: "❄️ 全场冰冻 5 秒!",
          color: "#67e8f9",
          life: 1.25
        });
      } else if (kind === "missile") {
        this.bomberShadow = {
          x: -140,
          y: m.roadTop + m.roadHeight * 0.5,
          dropped: false
        };
        this.floatingTexts.push({
          x: m.W * 0.52,
          y: m.roadTop + 40,
          text: "☢️ 空袭导弹来袭!",
          color: "#facc15",
          life: 1.25
        });
      }

      this.emitHud();
    },

    createKillEffects(x, y, isCrit, streak, options = {}) {
      const { customLabel = null, allowSupplyDrop = true, skipKillSfx = false } = options;
      this.kills++;
      const newWave = Math.floor(this.kills / 10) + 1;
      if (newWave > this.wave) {
        this.wave = newWave;
        this.waveBannerText = `第 ${this.wave} 波 · 尸潮增强!`;
        this.waveBannerTimer = 1.8;
      }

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
        this.callbacks.onKill({ kills: this.kills, wave: this.wave, isCrit, skipKillSfx });
      }
    },

    emitHud() {
      if (typeof this.callbacks.onHudUpdate === "function") {
        this.callbacks.onHudUpdate({
          hp: this.hp,
          maxHp: this.maxHp,
          kills: this.kills,
          wave: this.wave,
          shotgunAmmo: this.shotgunAmmo,
          shotgunMaxAmmo: this.SHOTGUN_MAX_AMMO,
          freezeTimer: this.freezeTimer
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
      if (this.healGlow > 0) this.healGlow = Math.max(0, this.healGlow - dt);
      if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      if (this.waveBannerTimer > 0) this.waveBannerTimer = Math.max(0, this.waveBannerTimer - dt);

      if (this.freezeTimer > 0) {
        this.freezeTimer = Math.max(0, this.freezeTimer - dt);
        this.emitHud();
      }
      if (this.freezeWaveR > 0) {
        this.freezeWaveR += 780 * dt;
        if (this.freezeWaveR > m.W * 1.15) this.freezeWaveR = 0;
      }

      if (this.waitingCountdown) {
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
          } else {
            // Walk smoothly in from right edge to showcase anchor point
            const targetX = m.W * 0.66;
            if (z.x > targetX) {
              z.x = Math.max(targetX, z.x - 165 * dt);
            } else {
              z.x += (targetX - z.x) * Math.min(1, dt * 4);
            }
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

        // Update zombies (frozen = completely immobilized!)
        const isFrozen = this.freezeTimer > 0;
        const speedMult = isFrozen ? 0 : this.rushTimer > 0 ? 3.4 : 1.0;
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

      // Update Floating Supply Drops (bounce out & fly to Hero)
      for (let i = this.supplyDrops.length - 1; i >= 0; i--) {
        const d = this.supplyDrops[i];
        d.age += dt;
        if (d.age < 0.36) {
          d.x += d.vx * dt;
          d.y += d.vy * dt;
          d.vy += 320 * dt;
        } else {
          const dx = m.heroX - d.x;
          const dy = m.heroY - d.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 24) {
            this.applySupplyPickup(d.kind);
            this.supplyDrops.splice(i, 1);
          } else {
            const pull = Math.max(540, m.W * 0.95);
            d.x += (dx / dist) * pull * dt;
            d.y += (dy / dist) * pull * dt;
          }
        }
      }

      // Update Sleek Bomber Ground Shadow + Dropping Hazard Bombs
      if (this.bomberShadow) {
        this.bomberShadow.x += Math.max(520, m.W * 0.78) * dt;
        if (!this.bomberShadow.dropped && this.bomberShadow.x > m.W * 0.24) {
          this.bomberShadow.dropped = true;
          const onScreenZombies = this.zombies.filter((z) => z.x <= m.W + 30);
          if (onScreenZombies.length > 0) {
            onScreenZombies.forEach((z, idx) => {
              this.airstrikeBombs.push({
                x: z.x - 90,
                y: -36 - idx * 28,
                tx: z.x,
                ty: z.y,
                targetId: z.id,
                speed: 540
              });
            });
          } else {
            // Scenic bombs if road happens to be empty at drop instant
            [0.45, 0.72].forEach((ratio, idx) => {
              this.airstrikeBombs.push({
                x: m.W * ratio - 80,
                y: -36 - idx * 32,
                tx: m.W * ratio,
                ty: m.roadTop + m.roadHeight * (idx === 0 ? 0.4 : 0.65),
                targetId: null,
                speed: 540
              });
            });
          }
        }
        if (this.bomberShadow.x > m.W + 180) {
          this.bomberShadow = null;
        }
      }

      for (let i = this.airstrikeBombs.length - 1; i >= 0; i--) {
        const bomb = this.airstrikeBombs[i];
        const target = bomb.targetId ? this.zombies.find((z) => z.id === bomb.targetId) : null;
        if (target) {
          bomb.tx = target.x;
          bomb.ty = target.y;
        }
        const dx = bomb.tx - bomb.x;
        const dy = bomb.ty - bomb.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 24) {
          this.explosions.push({ x: bomb.tx, y: bomb.ty, r: 14, life: 0.48 });
          this.shakeTime = Math.max(this.shakeTime, 0.3);
          if (typeof this.callbacks.onAirstrikeExplosion === "function") {
            this.callbacks.onAirstrikeExplosion();
          }
          if (target) {
            const idx = this.zombies.indexOf(target);
            if (idx !== -1) this.zombies.splice(idx, 1);
            this.createKillEffects(target.x, target.y, true, 1, {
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

      // Update Cartoon Explosions
      for (let i = this.explosions.length - 1; i >= 0; i--) {
        this.explosions[i].r += 145 * dt;
        this.explosions[i].life -= dt;
        if (this.explosions[i].life <= 0) this.explosions.splice(i, 1);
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
            this.createKillEffects(target.x, target.y, b.isCrit || b.isShotgun, b.streak, {
              customLabel: b.isShotgun ? "BLAST!" : null,
              allowSupplyDrop: true
            });
          } else {
            this.createKillEffects(b.tx, b.ty, b.isCrit || b.isShotgun, b.streak, {
              customLabel: b.isShotgun ? "BLAST!" : null,
              allowSupplyDrop: false
            });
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
      if (this.shakeTime > 0) {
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

      // Compute slight gun aim angle toward nearest zombie
      let aimAngle = 0;
      const nearest = this.zombies.find((z) => z.isTargeted);
      if (nearest) {
        const rawAng = Math.atan2(nearest.y - m.heroY, nearest.x - m.heroX);
        aimAngle = Math.max(-0.35, Math.min(0.35, rawAng));
      }

      const isFrozen = this.freezeTimer > 0;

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
              hasShotgun: this.shotgunAmmo > 0,
              aimAngle,
              customAvatarImg: this.customAvatarImg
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

      // Standalone Floating Supply Drops (zero white boxes!)
      this.supplyDrops.forEach((d) => drawFloatingSupply(ctx, d, this.time, m.entityScale));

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

      // Multi-Layer Cartoon Fireball Explosions
      this.explosions.forEach((ex) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, ex.life / 0.48);
        ctx.fillStyle = "#f97316";
        ctx.strokeStyle = "#111111";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(ex.x, ex.y, ex.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.arc(ex.x, ex.y, ex.r * 0.65, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fef9c3";
        ctx.beginPath();
        ctx.arc(ex.x, ex.y, ex.r * 0.34, 0, Math.PI * 2);
        ctx.fill();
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
        showShadow: true,
        customAvatarImg: this.customAvatarImg
      });
      ctx.restore();
    }
  };

  global.SurvivorEngine = SurvivorEngine;
})(window);
