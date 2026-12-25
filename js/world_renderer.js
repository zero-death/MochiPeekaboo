/**
 * 2.5D Picture-Book Open-World Renderer (V3 Handcrafted Landmarks & Situational Events)
 *  - Renders handcrafted landmarks: Cozy Cut-Away House, Doghouse, Berry Café Awning,
 *    Dairy Milk Barn, Woods Rain Gazebo, Giant Treehouse, Duck Pond, Cozy Snow Igloo,
 *    Music Bandstand, Lighthouse, Mint Ice-Cream Cart, Beach Parasols & Umbrella Stands!
 *  - Renders Mochi's Open Overhead Umbrella (with raindrops bouncing off!), Urgent Situational
 *    Thought Bubbles ([☂️/🏠!], [🍦/👒!], [🛏️💤]), Glowing Golden Paw-Print Quest Trail,
 *    Post-Rain Giant Rainbow Arch, Tumbling Windy Hat, and Lost Puppy Rescue!
 */
(function () {
  "use strict";

  const DATA = window.MOCHI_DATA;
  const ART = window.MOCHI_ART;
  const GEN = window.MochiWorldGen;

  const spriteCache = new Map();

  function getSprite(id, isDistractor = false) {
    const key = (isDistractor ? "dist:" : "item:") + id;
    if (spriteCache.has(key)) return spriteCache.get(key);

    let raw = isDistractor ? ART.getDistractorSVG(id) : ART.getItemSVG(id);
    if (!raw.includes("xmlns=")) {
      raw = raw.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
    }
    const img = new Image();
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(raw);
    spriteCache.set(key, img);
    return img;
  }

  function preloadAllSprites() {
    DATA.items.forEach((it) => getSprite(it.id, false));
    DATA.distractors.forEach((d) => getSprite(d.id, true));
    Object.keys(DATA.islandTreasures || {}).forEach((id) => getSprite(id, false));
  }

  function drawSprite(ctx, id, x, y, size, isDistractor = false) {
    const img = getSprite(id, isDistractor);
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, x - size / 2, y - size / 2, size, size);
    } else {
      ctx.fillStyle = "#FBBF24";
      ctx.beginPath();
      ctx.arc(x, y, size * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function traceIslandPath(ctx, world, radiusOffset = 0, steps = 80) {
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const theta = (Math.PI * 2 * i) / steps;
      const r = GEN.getIslandRadius(theta, world.islandRadius, world.coastSeed) + radiusOffset;
      const px = world.cx + Math.cos(theta) * r * world.rxScale;
      const py = world.cy + Math.sin(theta) * r * world.ryScale;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  // ==================== MOCHI 2.5D RIG + OVERHEAD UMBRELLA, HOT SPRING SOAK & POND FLOAT ====================
  function drawMochiActor(ctx, mochi, outfit, state, timeMs) {
    const rideSeated = Boolean(mochi.rideSeated);
    const rideScale = mochi.rideScale || 1;
    const rideTilt = mochi.rideTilt || 0;
    const rideArmsUp = Boolean(mochi.rideArmsUp);
    const inHotSpring = Boolean(mochi.inHotSpring) && !rideSeated;
    const inDuckPond = Boolean(mochi.inDuckPond) && !rideSeated;
    const inStrawberryRiver = Boolean(mochi.inStrawberryRiver) && !rideSeated;
    const inWater = inHotSpring || inDuckPond;
    const bob = rideSeated
      ? 0
      : (inWater
        ? Math.sin(timeMs * 0.0055) * 2.6
        : (mochi.moving ? Math.abs(Math.sin(mochi.walkPhase)) * 7 : Math.sin(timeMs * 0.003) * 1.5));
    const jumpOffset = rideSeated ? 0 : (mochi.jumpZ || 0);
    const hasUmbrella = outfit.hand === "umbrella" && !inHotSpring && !rideSeated;
    const inShelter = Boolean(state.currentShelter);
    const gettingWet = state.weather === "rainy" && !hasUmbrella && !inShelter && !inWater && !rideSeated;
    const gettingHot = state.activeQuest?.type === "hot_sun" && outfit.head !== "hat" && !hasUmbrella && !inShelter && !rideSeated;

    ctx.save();
    ctx.translate(mochi.x, mochi.y);

    // Water ripple rings or ground shadow (omitted when seated inside/on an elevated ride)
    if (rideSeated) {
      if (rideTilt) ctx.rotate(rideTilt);
      if (rideScale !== 1) ctx.scale(rideScale, rideScale);
    } else if (inHotSpring) {
      const rPulse = 1 + Math.sin(timeMs * 0.006) * 0.08;
      ctx.strokeStyle = "rgba(224, 242, 254, 0.85)";
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.ellipse(0, 12, 42 * rPulse, 18 * rPulse, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "rgba(103, 232, 249, 0.32)";
      ctx.beginPath(); ctx.ellipse(0, 12, 36, 15, 0, 0, Math.PI * 2); ctx.fill();
    } else if (inDuckPond) {
      const rPulse = 1 + Math.sin(timeMs * 0.007) * 0.09;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.ellipse(0, 14, 46 * rPulse, 19 * rPulse, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (inStrawberryRiver) {
      const rPulse = 1 + Math.sin(timeMs * 0.009) * 0.1;
      ctx.strokeStyle = "rgba(255, 241, 242, 0.9)";
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.ellipse(0, 26, 38 * rPulse, 14 * rPulse, 0, 0, Math.PI * 2); ctx.stroke();
    } else {
      const shadowScale = Math.max(0.55, 1 - jumpOffset / 160);
      ctx.fillStyle = "rgba(30, 20, 15, 0.24)";
      ctx.beginPath();
      ctx.ellipse(0, 30, 34 * shadowScale, 12 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.translate(0, (inHotSpring ? 6 : 0) - bob - jumpOffset);

    // Shiver if caught in rain or eating sour/icecream!
    if (gettingWet || mochi.reaction === "sour_pucker" || mochi.reaction === "cold_freeze") {
      ctx.translate(Math.sin(timeMs * 0.07) * (gettingWet ? 2.2 : 3.5), 0);
    }

    // Back half of yellow ducky swim ring when splashing in Duck Pond!
    if (inDuckPond) {
      ctx.fillStyle = "#FACC15";
      ctx.strokeStyle = "#CA8A04";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(0, 14, 38, 16, 0, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.fill();
    }

    // 1. Back Slot: Crimson Hero Cape (tucked dry when soaking!)
    if (outfit.back === "cape" && !inWater) {
      const flutter = mochi.moving ? Math.sin(mochi.walkPhase * 1.3) * 5 : 0;
      ctx.fillStyle = "#E11D48";
      ctx.strokeStyle = "#881337";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-20, -2);
      ctx.quadraticCurveTo(-44 - flutter, 16, -38 - flutter, 30);
      ctx.quadraticCurveTo(0, 36, 38 + flutter, 30);
      ctx.quadraticCurveTo(44 + flutter, 16, 20, -2);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    // Tail (hidden under water while soaking)
    if (!inWater) {
      const tailWag = Math.sin(timeMs * 0.006 + (mochi.moving ? mochi.walkPhase : 0)) * 0.25;
      ctx.save();
      ctx.translate(22, 16);
      ctx.rotate(tailWag);
      ctx.strokeStyle = "#232030";
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(22, -6, 20, -24);
      ctx.stroke();
      ctx.restore();
    }

    // Velvet Charcoal Body (submerged chest-deep when in hot spring or duck pond!)
    const bodyGrad = ctx.createRadialGradient(-6, 4, 4, 0, 12, 32);
    bodyGrad.addColorStop(0, "#4E4962");
    bodyGrad.addColorStop(0.6, "#2A2638");
    bodyGrad.addColorStop(1, "#181522");
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = "#14111D";
    ctx.lineWidth = 2.8;
    if (inWater) {
      ctx.beginPath();
      ctx.ellipse(0, 8, 24, 14, 0, Math.PI, Math.PI * 2);
      ctx.lineTo(24, 14);
      ctx.lineTo(-24, 14);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.ellipse(0, 13, 26, 21, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }

    // Feet / 2. Rain Boots (tucked below water when soaking!)
    if (!inWater) {
      const leftStep = mochi.moving ? Math.sin(mochi.walkPhase) * 5 : 0;
      const rightStep = mochi.moving ? -Math.sin(mochi.walkPhase) * 5 : 0;
      if (outfit.feet === "boots") {
        ctx.fillStyle = "#FACC15";
        ctx.strokeStyle = "#B45309";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(-22, 23 - Math.max(0, leftStep), 16, 13, 5);
        ctx.roundRect(6, 23 - Math.max(0, rightStep), 16, 13, 5);
        ctx.fill(); ctx.stroke();
      } else {
        ctx.fillStyle = "#282436";
        ctx.beginPath();
        ctx.ellipse(-13, 30 - Math.max(0, leftStep), 9, 6, 0, 0, Math.PI * 2);
        ctx.ellipse(13, 30 - Math.max(0, rightStep), 9, 6, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 3. Neck Slot: Scarf / Bowtie
    if (outfit.neck === "scarf") {
      ctx.fillStyle = "#EF4444";
      ctx.strokeStyle = "#991B1B";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-21, -2, 42, 11, 5);
      ctx.roundRect(8, 5, 10, 18, 4);
      ctx.fill(); ctx.stroke();
    } else if (outfit.neck === "bowtie") {
      ctx.fillStyle = "#EC4899";
      ctx.strokeStyle = "#9D174D";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 3); ctx.lineTo(-14, -4); ctx.lineTo(-14, 10); ctx.closePath();
      ctx.moveTo(0, 3); ctx.lineTo(14, -4); ctx.lineTo(14, 10); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#F9A8D4";
      ctx.beginPath(); ctx.arc(0, 3, 4.5, 0, Math.PI * 2); ctx.fill();
    }

    // Ears (slightly drooped when getting rained on!)
    const earDrop = gettingWet ? 5 : 0;
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = "#14111D";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-29, -15); ctx.lineTo(-26 - earDrop, -45 + earDrop); ctx.lineTo(-6, -28); ctx.closePath();
    ctx.moveTo(29, -15); ctx.lineTo(26 + earDrop, -45 + earDrop); ctx.lineTo(6, -28); ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = "#FDA4AF";
    ctx.beginPath();
    ctx.moveTo(-24, -19); ctx.lineTo(-22 - earDrop, -37 + earDrop); ctx.lineTo(-10, -27); ctx.closePath();
    ctx.moveTo(24, -19); ctx.lineTo(22 + earDrop, -37 + earDrop); ctx.lineTo(10, -27); ctx.closePath();
    ctx.fill();

    // Fluffy Head
    const headGrad = ctx.createRadialGradient(-8, -24, 4, 0, -14, 34);
    headGrad.addColorStop(0, "#534E68");
    headGrad.addColorStop(0.58, "#2B2738");
    headGrad.addColorStop(1, "#181522");
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.ellipse(0, -14, 32, 25, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Rosy cheeks (extra warm & glowing when soaking in the hot spring!)
    ctx.fillStyle = (gettingHot || inHotSpring) ? "rgba(251, 113, 133, 0.82)" : "rgba(251, 113, 133, 0.45)";
    ctx.beginPath();
    ctx.ellipse(-22, -6, inHotSpring ? 8 : 6.5, inHotSpring ? 4.8 : 3.8, 0, 0, Math.PI * 2);
    ctx.ellipse(22, -6, inHotSpring ? 8 : 6.5, inHotSpring ? 4.8 : 3.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // STRICT HETEROCHROMIA EYES: Screen-LEFT Sky-Blue (#38BDF8), Screen-RIGHT Rosy-Pink (#FB7185)
    const isBlinking = (timeMs % 3600) > 3470 && !mochi.reaction;
    if (mochi.reaction === "cozy_soak" || inHotSpring) {
      // Pure hot-spring bliss curved smiling eyes!
      ctx.strokeStyle = "#38BDF8"; ctx.lineWidth = 3.6; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-20, -13); ctx.quadraticCurveTo(-12.5, -21, -5, -13); ctx.stroke();
      ctx.strokeStyle = "#FB7185";
      ctx.beginPath(); ctx.moveTo(5, -13); ctx.quadraticCurveTo(12.5, -21, 20, -13); ctx.stroke();
    } else if (mochi.reaction === "sour_pucker" || mochi.reaction === "ew") {
      ctx.strokeStyle = "#FDE047";
      ctx.lineWidth = 3.8;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(-19, -20); ctx.lineTo(-7, -14); ctx.lineTo(-19, -8);
      ctx.moveTo(19, -20); ctx.lineTo(7, -14); ctx.lineTo(19, -8);
      ctx.stroke();
    } else if (mochi.reaction === "star_love") {
      ctx.fillStyle = "#38BDF8"; ctx.beginPath(); ctx.arc(-12, -14, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#FB7185"; ctx.beginPath(); ctx.arc(12, -14, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#FEF08A"; ctx.font = "900 13px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("★", -12, -14); ctx.fillText("★", 12, -14);
    } else if (mochi.reaction === "giggle") {
      ctx.strokeStyle = "#38BDF8"; ctx.lineWidth = 3.6; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-20, -13); ctx.quadraticCurveTo(-12.5, -22, -5, -13); ctx.stroke();
      ctx.strokeStyle = "#FB7185";
      ctx.beginPath(); ctx.moveTo(5, -13); ctx.quadraticCurveTo(12.5, -22, 20, -13); ctx.stroke();
    } else if (isBlinking) {
      ctx.strokeStyle = "#38BDF8"; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(-20, -14); ctx.quadraticCurveTo(-12, -10, -4, -14); ctx.stroke();
      ctx.strokeStyle = "#FB7185";
      ctx.beginPath(); ctx.moveTo(4, -14); ctx.quadraticCurveTo(12, -10, 20, -14); ctx.stroke();
    } else {
      const lx = Math.max(-2.4, Math.min(2.4, mochi.lookX || 0));
      const ly = Math.max(-2.0, Math.min(2.0, mochi.lookY || 0));

      // Screen-LEFT Eye (#38BDF8)
      ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.arc(-12.5, -14, 9.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#38BDF8"; ctx.beginPath(); ctx.arc(-12.5 + lx, -14 + ly, 7.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#0F172A"; ctx.beginPath(); ctx.arc(-12.5 + lx, -14 + ly, 3.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.arc(-15 + lx * 0.5, -17 + ly * 0.5, 2.3, 0, Math.PI * 2); ctx.fill();

      // Screen-RIGHT Eye (#FB7185)
      ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.arc(12.5, -14, 9.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#FB7185"; ctx.beginPath(); ctx.arc(12.5 + lx, -14 + ly, 7.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#260E17"; ctx.beginPath(); ctx.arc(12.5 + lx, -14 + ly, 3.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.arc(10 + lx * 0.5, -17 + ly * 0.5, 2.3, 0, Math.PI * 2); ctx.fill();
    }

    // Pink Nose & Expression Mouths
    ctx.fillStyle = "#FDA4AF";
    ctx.beginPath(); ctx.ellipse(0, -6, 4, 2.8, 0, 0, Math.PI * 2); ctx.fill();

    if (mochi.reaction === "milk_mustache") {
      ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.roundRect(-12, -4, 24, 5, 2.5); ctx.fill();
    } else if (mochi.reaction === "cake_cream") {
      ctx.fillStyle = "#FFFDF8"; ctx.beginPath(); ctx.arc(0, -8, 4.5, 0, Math.PI * 2); ctx.fill();
    }

    if (gettingWet) {
      // Worried cute wavy mouth + water droplets!
      ctx.strokeStyle = "#FDA4AF"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(0, 2, 4.5, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      ctx.fillStyle = "#7DD3FC";
      ctx.beginPath(); ctx.arc(-26, -24 + ((timeMs * 0.04) % 12), 3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(27, -20 + ((timeMs * 0.05 + 5) % 12), 3, 0, Math.PI * 2); ctx.fill();
    } else if (gettingHot) {
      ctx.fillStyle = "#FB7185"; ctx.beginPath(); ctx.ellipse(0, 0, 3.8, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#38BDF8"; ctx.beginPath(); ctx.arc(25, -22, 3.5, 0, Math.PI * 2); ctx.fill();
    } else if (mochi.reaction === "sour_pucker") {
      ctx.strokeStyle = "#FDE047"; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-7, -1); ctx.lineTo(-3, -4); ctx.lineTo(0, 0); ctx.lineTo(3, -4); ctx.lineTo(7, -1); ctx.stroke();
    } else if (mochi.reaction === "surprised") {
      ctx.fillStyle = "#FB7185";
      ctx.beginPath(); ctx.arc(0, 0, 4.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#7DD3FC";
      ctx.beginPath(); ctx.arc(25, -24, 3.6, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.strokeStyle = "#FDA4AF"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-6, -1); ctx.quadraticCurveTo(-3, 3, 0, -1); ctx.quadraticCurveTo(3, 3, 6, -1); ctx.stroke();
    }

    // 4. Glasses
    if (outfit.eyes === "glasses") {
      ctx.strokeStyle = "#2563EB"; ctx.lineWidth = 3.2; ctx.fillStyle = "rgba(186, 230, 253, 0.16)";
      ctx.beginPath(); ctx.arc(-12.5, -14, 11.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(12.5, -14, 11.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-1, -15); ctx.lineTo(1, -15); ctx.stroke();
    }

    // 5. Head Slot: Spa Towel (in Hot Spring!) OR Hat / Crown
    if (inHotSpring) {
      // Adorable folded white Japanese onsen spa towel + tiny golden yuzu orange on Mochi's head!
      ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = "#94A3B8"; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.roundRect(-18, -44, 36, 12, 6); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#E2E8F0"; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-12, -38); ctx.lineTo(12, -38); ctx.stroke();
      // Tiny golden yuzu citrus resting on towel!
      ctx.fillStyle = "#FACC15"; ctx.strokeStyle = "#CA8A04"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(9, -46, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#22C55E";
      ctx.beginPath(); ctx.ellipse(12, -52, 4, 2.2, -0.4, 0, Math.PI * 2); ctx.fill();
    } else if (outfit.head === "crown") {
      ctx.fillStyle = "#FBBF24"; ctx.strokeStyle = "#B45309"; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-16, -36); ctx.lineTo(-19, -53); ctx.lineTo(-7, -44); ctx.lineTo(0, -57);
      ctx.lineTo(7, -44); ctx.lineTo(19, -53); ctx.lineTo(16, -36); ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else if (outfit.head === "hat") {
      ctx.fillStyle = "#FBBF24"; ctx.strokeStyle = "#B45309"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(0, -35, 27, 7.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#FDE047";
      ctx.beginPath(); ctx.arc(0, -36, 16, Math.PI, 0); ctx.fill(); ctx.stroke();
    }

    // 6. Ear Flower
    if (outfit.ear === "flower") {
      ctx.save();
      ctx.translate(21, -33);
      ctx.fillStyle = "#FB7185";
      for (let a = 0; a < 5; a++) {
        const ang = (Math.PI * 2 * a) / 5;
        ctx.beginPath(); ctx.arc(Math.cos(ang) * 5.5, Math.sin(ang) * 5.5, 4.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = "#FDE047"; ctx.beginPath(); ctx.arc(0, 0, 3.8, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Held Item in Paws (temporarily tucked away while actively holding the fishing rod or cheering on rides!)
    const isActivelyFishing = Boolean(state.fishing && state.fishing.phase !== "result");
    if (rideArmsUp) {
      // Joyful cheering paws thrown high up in the air ("Wheee!")
      ctx.fillStyle = "#282436"; ctx.strokeStyle = "#14111D"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(-28, -4, 7, 0, Math.PI * 2); ctx.arc(28, -4, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#FDA4AF";
      ctx.beginPath(); ctx.arc(-28, -4, 2.8, 0, Math.PI * 2); ctx.arc(28, -4, 2.8, 0, Math.PI * 2); ctx.fill();
    } else if (mochi.reaction === "play_guitar") {
      drawSprite(ctx, "guitar", 4, 14, 42);
    } else if (mochi.reaction === "play_drum") {
      drawSprite(ctx, "drum", 0, 18, 40);
    } else if (mochi.heldItem && !isActivelyFishing && !rideSeated) {
      drawSprite(ctx, mochi.heldItem, -4, 14, 34);
      ctx.fillStyle = "#282436"; ctx.strokeStyle = "#14111D"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(-15, 15, 6.5, 0, Math.PI * 2); ctx.arc(10, 15, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      ctx.fillStyle = "#282436"; ctx.strokeStyle = "#14111D"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(-13, 14, 6.5, 0, Math.PI * 2); ctx.arc(13, 14, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // Foreground water collar / cute ducky swim ring wrapping over Mochi's waist!
    if (inHotSpring) {
      ctx.fillStyle = "rgba(34, 211, 238, 0.72)";
      ctx.strokeStyle = "rgba(224, 242, 254, 0.92)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 14, 30, 9.5, 0, 0, Math.PI);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else if (inDuckPond) {
      // Front half of bright yellow rubber-ducky swim tube!
      ctx.fillStyle = "#FDE047";
      ctx.strokeStyle = "#CA8A04";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(0, 14, 38, 16, 0, 0, Math.PI);
      ctx.quadraticCurveTo(0, 22, -38, 14);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Cute tiny ducky head on front of swim ring!
      ctx.fillStyle = "#FACC15";
      ctx.beginPath(); ctx.arc(28, 6, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#F97316";
      ctx.beginPath(); ctx.moveTo(35, 5); ctx.lineTo(43, 8); ctx.lineTo(35, 11); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#0F172A";
      ctx.beginPath(); ctx.arc(31, 4, 1.8, 0, Math.PI * 2); ctx.fill();
    }

    // 7. OPEN OVERHEAD UMBRELLA SHIELD! (Blocks Rain & Hot Sun!)
    if (hasUmbrella) {
      const uTilt = Math.sin(timeMs * 0.004) * 0.05;
      ctx.save();
      ctx.translate(16, 12);
      ctx.rotate(uTilt);
      // Wooden Umbrella Handle reaching above head
      ctx.strokeStyle = "#92400E";
      ctx.lineWidth = 4.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.lineTo(-14, -74);
      ctx.stroke();

      // Colorful Scalloped Canopy arching right over Mochi!
      ctx.translate(-14, -74);
      ctx.fillStyle = "#FB7185";
      ctx.strokeStyle = "#9F1239";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-48, 12);
      ctx.quadraticCurveTo(-42, -26, 0, -26);
      ctx.quadraticCurveTo(42, -26, 48, 12);
      ctx.quadraticCurveTo(32, 4, 16, 12);
      ctx.quadraticCurveTo(0, 4, -16, 12);
      ctx.quadraticCurveTo(-32, 4, -48, 12);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Yellow central stripe
      ctx.fillStyle = "#FDE047";
      ctx.beginPath();
      ctx.moveTo(-16, 11);
      ctx.quadraticCurveTo(-10, -24, 0, -25);
      ctx.quadraticCurveTo(10, -24, 16, 11);
      ctx.quadraticCurveTo(0, 4, -16, 11);
      ctx.fill();

      // Raindrops bouncing off Umbrella canopy during Rain!
      if (state.weather === "rainy") {
        ctx.strokeStyle = "#E0F2FE";
        ctx.lineWidth = 2.5;
        const bouncePhase = (timeMs * 0.02) % 10;
        ctx.beginPath();
        ctx.arc(-24, -18 - bouncePhase * 0.6, 4, Math.PI, 0);
        ctx.arc(22, -16 - ((bouncePhase + 5) % 10) * 0.6, 4, Math.PI, 0);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  function drawMochiThoughtOverlay(ctx, mochi, outfit, state, timeMs) {
    const bob = mochi.moving ? Math.abs(Math.sin(mochi.walkPhase)) * 7 : Math.sin(timeMs * 0.003) * 1.5;
    const jumpOffset = mochi.jumpZ || 0;
    const hasUmbrella = outfit.hand === "umbrella";
    const inShelter = Boolean(state.currentShelter);
    const gettingWet = state.weather === "rainy" && !hasUmbrella && !inShelter;
    const gettingHot = state.activeQuest?.type === "hot_sun" && outfit.head !== "hat" && !hasUmbrella && !inShelter;

    ctx.save();
    ctx.translate(mochi.x, mochi.y - bob - jumpOffset);

    const thoughtY = hasUmbrella ? -116 : -78;
    if (mochi.speechText && mochi.speechTimer > 0) {
      ctx.font = "900 15px Nunito, system-ui, sans-serif";
      const tw = ctx.measureText(mochi.speechText).width + 26;
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = "#FBBF24";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(-tw / 2, thoughtY - 16, tw, 30, 15);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#3B2B25";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(mochi.speechText, 0, thoughtY - 1);
    } else if (gettingWet) {
      const pulse = 1 + Math.sin(timeMs * 0.01) * 0.08;
      ctx.save();
      ctx.translate(0, thoughtY);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.roundRect(-46, -18, 92, 34, 17); ctx.fill(); ctx.stroke();
      ctx.font = "900 17px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = "#0284C7";
      ctx.fillText("☂️ / 🏠!", 0, -1);
      ctx.restore();
    } else if (gettingHot) {
      const pulse = 1 + Math.sin(timeMs * 0.01) * 0.08;
      ctx.save();
      ctx.translate(0, thoughtY);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.roundRect(-46, -18, 92, 34, 17); ctx.fill(); ctx.stroke();
      ctx.font = "900 17px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = "#D97706";
      ctx.fillText("🍦 / 👒!", 0, -1);
      ctx.restore();
    } else if (state.activeQuest?.type === "sleepy_night") {
      ctx.save();
      ctx.translate(0, thoughtY);
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = "#A78BFA";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-38, -16, 76, 30, 15); ctx.fill(); ctx.stroke();
      ctx.font = "900 16px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("🥱 🛏️", 0, -1);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawRedCar(ctx, car, mochi, outfit, state, timeMs, isNight) {
    ctx.save();
    ctx.translate(car.x, car.y);
    ctx.fillStyle = "rgba(25,18,12,0.28)";
    ctx.beginPath(); ctx.ellipse(0, 28, 56, 18, 0, 0, Math.PI * 2); ctx.fill();

    if (isNight && car.occupied) {
      const dir = car.facingLeft ? -1 : 1;
      const beam = ctx.createRadialGradient(dir * 45, 6, 6, dir * 130, 6, 130);
      beam.addColorStop(0, "rgba(254, 240, 138, 0.55)");
      beam.addColorStop(1, "rgba(254, 240, 138, 0)");
      ctx.fillStyle = beam;
      ctx.beginPath(); ctx.arc(dir * 110, 6, 120, 0, Math.PI * 2); ctx.fill();
    }

    if (car.occupied) {
      ctx.save();
      ctx.translate(0, -10);
      drawMochiActor(ctx, { ...mochi, x: 0, y: 0, moving: false, jumpZ: 0, heldItem: null }, outfit, state, timeMs);
      ctx.restore();
    }

    const bounce = car.occupied && mochi.moving ? Math.sin(timeMs * 0.03) * 2 : 0;
    ctx.translate(0, bounce);
    ctx.fillStyle = "#EF4444"; ctx.strokeStyle = "#991B1B"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(-52, -8, 104, 34, 15); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(186, 230, 253, 0.72)";
    ctx.beginPath(); ctx.moveTo(-22, -8); ctx.lineTo(-12, -26); ctx.lineTo(18, -26); ctx.lineTo(26, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#1E293B"; ctx.strokeStyle = "#0F172A"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(-30, 26, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(30, 26, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#FACC15";
    ctx.beginPath(); ctx.arc(-30, 26, 5, 0, Math.PI * 2); ctx.arc(30, 26, 5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // ==================== HANDCRAFTED SHELTER CANOPY RENDERER ====================
  function drawShelterRoof(ctx, s, mochiUnder, highlightShelter) {
    ctx.save();
    ctx.translate(s.x, s.y);
    if (mochiUnder) ctx.globalAlpha = 0.36;

    if (s.style === "cafe") {
      // Red-and-White Striped Berry Café Patio Roof
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = "#B91C1C";
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(-96, -88, 192, 92, 20); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#EF4444";
      for (let sx = -84; sx <= 60; sx += 48) {
        ctx.beginPath(); ctx.roundRect(sx, -85, 24, 86, 6); ctx.fill();
      }
      ctx.font = "900 16px Nunito, sans-serif"; ctx.fillStyle = "#7F1D1D"; ctx.textAlign = "center";
      ctx.fillText(s.label || (s.id === "cafe_awning" ? "🍰 Berry Café" : (s.id === "candy_roof" ? "🍪 Gingerbread Bakery" : `🎪 ${s.name || "Carnival Tent"}`)), 0, -100);
    } else if (s.style === "gazebo") {
      // Wooden Forest Rain Gazebo Pavilion
      ctx.fillStyle = "#D97706";
      ctx.strokeStyle = "#78350F";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-98, -28); ctx.lineTo(0, -105); ctx.lineTo(98, -28); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#FBBF24";
      ctx.beginPath(); ctx.arc(0, -108, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (s.style === "bandstand") {
      // Pastel Lavender Music Stage Canopy
      ctx.fillStyle = "#A78BFA";
      ctx.strokeStyle = "#5B21B6";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-98, -28); ctx.quadraticCurveTo(0, -110, 98, -28); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.font = "24px sans-serif"; ctx.textAlign = "center"; ctx.fillText("🎵", 0, -56);
    } else if (s.style === "igloo") {
      ctx.fillStyle = "#E0F2FE";
      ctx.strokeStyle = "#0284C7";
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, 6, 76, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#0F172A";
      ctx.beginPath(); ctx.arc(0, 6, 24, Math.PI, 0); ctx.fill();
    } else {
      // Beach Striped Parasol
      ctx.strokeStyle = "#78350F"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(0, 18); ctx.lineTo(0, -56); ctx.stroke();
      ctx.fillStyle = "#38BDF8"; ctx.strokeStyle = "#0369A1"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, -34, 68, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#FEF08A";
      ctx.beginPath(); ctx.moveTo(-24, -34); ctx.quadraticCurveTo(0, -102, 24, -34); ctx.closePath(); ctx.fill();
    }

    if (highlightShelter && !mochiUnder) {
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = "#0284C7";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-44, -128, 88, 28, 14); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#0369A1";
      ctx.font = "900 13px Nunito, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("🏠 Hide Here!", 0, -114);
    }
    ctx.restore();
  }

  // ==================== V4 FEATURE ISLAND GROUND LAYERS ====================
  function drawFeatureIslandGround(ctx, world, timeMs, inView) {
    const type = world.islandType;

    if (type === "volcano") {
      // Warm obsidian stepping paths linking totem, hot spring, crystal fields & boulder lane
      const paths = [
        [1300, 1180, 1300, 900],
        [1300, 1180, 840, 880],
        [1300, 1180, 1700, 860],
        [1300, 1180, 760, 1180],
        [1300, 1180, 1860, 1020],
        [1300, 1180, 1000, 1020],
        [1300, 1180, 1320, 1580],
        [1300, 1180, 930, 1520],
        [1300, 1180, 1580, 1560]
      ];
      for (const [x1, y1, x2, y2] of paths) {
        const len = Math.hypot(x2 - x1, y2 - y1);
        const steps = Math.max(2, Math.floor(len / 56));
        for (let i = 1; i < steps; i++) {
          const t = i / steps;
          const px = x1 + (x2 - x1) * t;
          const py = y1 + (y2 - y1) * t;
          if (!inView(px, py, 60)) continue;
          ctx.fillStyle = (i % 2 === 0) ? "#4A3A3D" : "#5B4649";
          ctx.strokeStyle = "#332629";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.ellipse(px, py, 21, 14, Math.atan2(y2 - y1, x2 - x1), 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
        }
      }

      // Volcano Hot Spring Pool
      if (world.volcanoPool && inView(world.volcanoPool.x, world.volcanoPool.y, 290)) {
        const vp = world.volcanoPool;
        ctx.save();
        ctx.translate(vp.x, vp.y);
        // Rocky rim
        ctx.fillStyle = "#524044";
        ctx.strokeStyle = "#2E2225";
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.ellipse(0, 0, vp.rx + 26, vp.ry + 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Pebble bumps around rim
        for (let i = 0; i < 14; i++) {
          const a = (Math.PI * 2 * i) / 14;
          const rx = Math.cos(a) * (vp.rx + 18);
          const ry = Math.sin(a) * (vp.ry + 14);
          ctx.fillStyle = (i % 2 === 0) ? "#6E575B" : "#443437";
          ctx.beginPath(); ctx.ellipse(rx, ry, 22 + (i % 3) * 4, 15, a, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        // Turquoise steaming water
        const poolGrad = ctx.createRadialGradient(-30, -18, 22, 0, 0, vp.rx);
        poolGrad.addColorStop(0, "#67E8F9");
        poolGrad.addColorStop(0.55, "#22D3EE");
        poolGrad.addColorStop(1, "#0E7490");
        ctx.fillStyle = poolGrad;
        ctx.strokeStyle = "#CFFAFE";
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.ellipse(0, 0, vp.rx, vp.ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Shimmering water ripples
        ctx.strokeStyle = "rgba(224, 242, 254, 0.55)";
        ctx.lineWidth = 3.5;
        const rPulse = (timeMs * 0.0012) % 1;
        ctx.beginPath(); ctx.ellipse(-45, 10, 42 + rPulse * 30, 18 + rPulse * 12, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(55, -20, 32 + ((rPulse + 0.5) % 1) * 28, 14 + ((rPulse + 0.5) % 1) * 10, 0, 0, Math.PI * 2); ctx.stroke();
        // Rising animated steam puffs
        for (let i = 0; i < 6; i++) {
          const prog = ((timeMs * 0.00055 + i * 0.17) % 1);
          const sx = -120 + i * 48 + Math.sin(timeMs * 0.002 + i * 1.4) * 14;
          const sy = 15 - prog * 92;
          const sr = 14 + prog * 24;
          ctx.fillStyle = `rgba(240, 249, 255, ${(1 - prog) * 0.42})`;
          ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
        }
        // Cute floating yellow rubber ducky bobbing in the Hot Spring!
        const duckJump = vp.duckJump > 0 ? Math.sin((vp.duckJump / 26) * Math.PI) * 26 : 0;
        const duckX = 88 + Math.sin(timeMs * 0.0018) * 16;
        const duckY = 24 + Math.cos(timeMs * 0.0024) * 8 - duckJump;
        ctx.save();
        ctx.translate(duckX, duckY);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(0, 8, 18, 8, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = "#FACC15"; ctx.strokeStyle = "#B45309"; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(0, 2, 13, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(-7, -8, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#F97316";
        ctx.beginPath(); ctx.moveTo(-14, -9); ctx.lineTo(-21, -6); ctx.lineTo(-14, -4); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#0F172A";
        ctx.beginPath(); ctx.arc(-9, -9, 1.8, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        // Cozy wooden "♨️ Hot Spring" sign at upper rim!
        ctx.fillStyle = "#92400E"; ctx.strokeStyle = "#451A03"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(-62, -vp.ry - 46, 124, 30, 10); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#FEF3C7";
        ctx.font = "900 14px Nunito, sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("♨️ Hot Spring", 0, -vp.ry - 31);
        ctx.restore();
      }

      // Boulder Lane Canyon Track
      if (world.boulderLane && inView((world.boulderLane.x1 + world.boulderLane.x2) / 2, world.boulderLane.y1, 360)) {
        const bl = world.boulderLane;
        const left = Math.min(bl.x1, bl.x2) - 48;
        const right = Math.max(bl.x1, bl.x2) + 48;
        const midY = bl.y1;
        ctx.save();
        ctx.fillStyle = "#4B3532";
        ctx.strokeStyle = "#2E1F1D";
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.roundRect(left, midY - 46, right - left, 92, 26); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#7C5242";
        ctx.beginPath(); ctx.roundRect(left + 10, midY - 34, right - left - 20, 68, 20); ctx.fill();
        // Fun hazard chevron markers
        ctx.strokeStyle = "rgba(253, 224, 71, 0.72)";
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        for (let cx = left + 52; cx < right - 44; cx += 62) {
          ctx.beginPath();
          ctx.moveTo(cx + 12, midY - 16);
          ctx.lineTo(cx - 4, midY);
          ctx.lineTo(cx + 12, midY + 16);
          ctx.stroke();
        }
        // Subtle warm rim stripes
        ctx.strokeStyle = "rgba(251, 146, 60, 0.45)";
        ctx.lineWidth = 4;
        ctx.setLineDash([16, 14]);
        ctx.beginPath();
        ctx.moveTo(left + 20, midY - 40); ctx.lineTo(right - 20, midY - 40);
        ctx.moveTo(left + 20, midY + 40); ctx.lineTo(right - 20, midY + 40);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // Hot Spring Geysers
      for (const g of world.geysers || []) {
        if (!inView(g.x, g.y, 120)) continue;
        const spouting = Boolean(g._spouting || g.eruptTimer > 0);
        ctx.save();
        ctx.translate(g.x, g.y);
        // Stony vent ring
        ctx.fillStyle = "#5A474A";
        ctx.strokeStyle = "#2E2225";
        ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.ellipse(0, 4, g.r + 12, (g.r + 10) * 0.65, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Bubbling water center
        const bubPulse = 0.85 + Math.sin(timeMs * 0.012 + g.phase) * 0.12;
        ctx.fillStyle = spouting ? "#67E8F9" : "#22D3EE";
        ctx.strokeStyle = "#E0F2FE";
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(0, 2, g.r * 0.72 * bubPulse, g.r * 0.46 * bubPulse, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Small bubbles when idle
        for (let b = 0; b < 3; b++) {
          const bp = ((timeMs * 0.002 + g.phase + b * 0.33) % 1);
          ctx.fillStyle = `rgba(255,255,255,${(1 - bp) * 0.75})`;
          ctx.beginPath(); ctx.arc(-14 + b * 14, 4 - bp * 16, 4 + bp * 3, 0, Math.PI * 2); ctx.fill();
        }
        // Dramatic vertical steam/water jet when spouting!
        if (spouting) {
          const jetH = 88 + Math.sin(timeMs * 0.03) * 16;
          const jetGrad = ctx.createLinearGradient(0, 0, 0, -jetH);
          jetGrad.addColorStop(0, "rgba(103, 232, 249, 0.92)");
          jetGrad.addColorStop(0.65, "rgba(224, 242, 254, 0.85)");
          jetGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
          ctx.fillStyle = jetGrad;
          ctx.beginPath();
          ctx.moveTo(-18, 2);
          ctx.quadraticCurveTo(-24, -jetH * 0.6, -28, -jetH);
          ctx.lineTo(28, -jetH);
          ctx.quadraticCurveTo(24, -jetH * 0.6, 18, 2);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
          ctx.beginPath();
          ctx.arc(-12, -jetH + 14, 14, 0, Math.PI * 2);
          ctx.arc(12, -jetH + 10, 15, 0, Math.PI * 2);
          ctx.arc(0, -jetH + 2, 16, 0, Math.PI * 2);
          ctx.fill();
        }
        // Floating golden star if not collected!
        if (!g.starCollected) {
          const starY = spouting ? -102 + Math.sin(timeMs * 0.014) * 6 : -34 + Math.sin(timeMs * 0.006 + g.phase) * 8;
          ctx.fillStyle = "rgba(254, 240, 138, 0.45)";
          ctx.beginPath(); ctx.arc(0, starY, 22 + Math.sin(timeMs * 0.01) * 3, 0, Math.PI * 2); ctx.fill();
          ctx.font = "28px sans-serif";
          ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText("⭐", 0, starY);
        }
        ctx.restore();
      }
    } else if (type === "candy") {
      // Pastel frosting meadow patches
      const alt = world.palette?.groundAlt || "#FFE8F4";
      ctx.fillStyle = alt;
      [[980, 960, 260, 175], [1620, 960, 260, 175], [1000, 1590, 270, 165], [1630, 1580, 270, 165]].forEach(([px, py, rx, ry]) => {
        if (!inView(px, py, rx + 40)) return;
        ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      });

      // Strawberry Milkshake River & Waffle Bridge
      if (world.strawberryRiver) {
        const sr = world.strawberryRiver;
        const rLeft = world.cx - 880;
        const rRight = world.cx + 880;
        ctx.save();
        // Clip river cleanly inside the island grass so it doesn't spill into ocean
        traceIslandPath(ctx, world, -120, 64);
        ctx.clip();

        // River bank frosting trim
        ctx.fillStyle = "#FFF5F9";
        ctx.fillRect(rLeft, sr.y - sr.width / 2 - 12, rRight - rLeft, sr.width + 24);
        // Creamy pink milkshake river
        const riverGrad = ctx.createLinearGradient(0, sr.y - sr.width / 2, 0, sr.y + sr.width / 2);
        riverGrad.addColorStop(0, "#FDA4AF");
        riverGrad.addColorStop(0.5, "#FB7185");
        riverGrad.addColorStop(1, "#F472B6");
        ctx.fillStyle = riverGrad;
        ctx.fillRect(rLeft, sr.y - sr.width / 2, rRight - rLeft, sr.width);

        // Flowing white cream swirl ripples
        ctx.strokeStyle = "rgba(255, 255, 255, 0.78)";
        ctx.lineWidth = 4.5;
        ctx.lineCap = "round";
        const flow = (timeMs * 0.08) % 180;
        for (let sx = rLeft - 180 + flow; sx < rRight + 180; sx += 180) {
          ctx.beginPath();
          ctx.moveTo(sx, sr.y - 20);
          ctx.bezierCurveTo(sx + 32, sr.y - 36, sx + 64, sr.y - 4, sx + 96, sr.y - 20);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(sx + 70, sr.y + 22);
          ctx.bezierCurveTo(sx + 98, sr.y + 8, sx + 126, sr.y + 36, sx + 154, sr.y + 22);
          ctx.stroke();
        }
        ctx.restore();

        // Delicious Waffle Bridge!
        if (inView(sr.bridgeX, sr.y, 180)) {
          const bw = sr.bridgeW;
          const bh = sr.width + 44;
          const bx = sr.bridgeX - bw / 2;
          const by = sr.y - bh / 2;
          ctx.save();
          ctx.fillStyle = "rgba(157, 23, 77, 0.2)";
          ctx.beginPath(); ctx.roundRect(bx + 6, by + 10, bw, bh, 18); ctx.fill();
          ctx.fillStyle = "#F5B041";
          ctx.strokeStyle = "#92400E";
          ctx.lineWidth = 5;
          ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 18); ctx.fill(); ctx.stroke();
          // Golden waffle grid lines
          ctx.strokeStyle = "#C2701A";
          ctx.lineWidth = 4;
          for (let gx = bx + 26; gx < bx + bw - 14; gx += 28) {
            ctx.beginPath(); ctx.moveTo(gx, by + 8); ctx.lineTo(gx, by + bh - 8); ctx.stroke();
          }
          for (let gy = by + 24; gy < by + bh - 12; gy += 28) {
            ctx.beginPath(); ctx.moveTo(bx + 8, gy); ctx.lineTo(bx + bw - 8, gy); ctx.stroke();
          }
          // Cream wafer side rails
          ctx.fillStyle = "#FFF7ED";
          ctx.strokeStyle = "#DB2777";
          ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.roundRect(bx - 6, by - 4, 14, bh + 8, 7); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.roundRect(bx + bw - 8, by - 4, 14, bh + 8, 7); ctx.fill(); ctx.stroke();
          ctx.restore();
        }
      }

      // Marshmallow Trampolines
      for (const tr of world.trampolines || []) {
        if (!inView(tr.x, tr.y, 120)) continue;
        const b = tr.bounceAnim || 0;
        const squash = b > 0 ? Math.sin(b * 0.7) * 0.18 : 0;
        const sx = 1 + squash;
        const sy = 1 - squash;
        ctx.save();
        ctx.translate(tr.x, tr.y);
        // Shadow
        ctx.fillStyle = "rgba(157, 23, 77, 0.2)";
        ctx.beginPath(); ctx.ellipse(0, 18, tr.r * 1.02, tr.r * 0.56, 0, 0, Math.PI * 2); ctx.fill();
        ctx.scale(sx, sy);
        // Puffy cylindrical base
        ctx.fillStyle = "#F9A8D4";
        ctx.strokeStyle = "#BE185D";
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(0, 8, tr.r, tr.r * 0.58, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Top pastel white marshmallow pad
        ctx.fillStyle = "#FFF5FA";
        ctx.beginPath(); ctx.ellipse(0, -4, tr.r * 0.98, tr.r * 0.55, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Pink swirl stripes on top pad
        ctx.strokeStyle = "#F472B6";
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.ellipse(0, -4, tr.r * 0.62, tr.r * 0.34, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = "#FDE047";
        ctx.beginPath(); ctx.ellipse(0, -4, tr.r * 0.22, tr.r * 0.12, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        // Floating rainbow star above if not collected!
        if (!tr.skyStarCollected) {
          const starY = tr.y - 68 + Math.sin(timeMs * 0.007 + tr.x) * 9;
          ctx.save();
          ctx.strokeStyle = "rgba(244, 114, 182, 0.55)";
          ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(tr.x, starY, 22 + Math.sin(timeMs * 0.01) * 3, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = "rgba(254, 240, 138, 0.55)";
          ctx.beginPath(); ctx.arc(tr.x, starY, 19, 0, Math.PI * 2); ctx.fill();
          ctx.font = "26px sans-serif";
          ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText("⭐", tr.x, starY);
          ctx.restore();
        }
      }
    } else if (type === "glacier") {
      // Crisp snowdrift accents
      const drift = world.palette?.groundAlt || "#CBEAFF";
      ctx.fillStyle = drift;
      [[900, 820, 190, 95], [1660, 1360, 210, 105], [1160, 1680, 240, 90], [1640, 1640, 180, 85]].forEach(([dx, dy, rx, ry]) => {
        if (!inView(dx, dy, rx + 40)) return;
        ctx.beginPath(); ctx.ellipse(dx, dy, rx, ry, -0.06, 0, Math.PI * 2); ctx.fill();
      });

      // Penguin Ice Pond
      if (world.penguinPond && inView(world.penguinPond.x, world.penguinPond.y, 260)) {
        const pp = world.penguinPond;
        ctx.save();
        ctx.translate(pp.x, pp.y);
        // Floating ice floe rim
        ctx.fillStyle = "#F0F9FF";
        ctx.strokeStyle = "#7DD3FC";
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.ellipse(0, 0, pp.rx + 18, pp.ry + 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Shimmering deep-icy oval pond
        const pGrad = ctx.createRadialGradient(-30, -16, 15, 0, 0, pp.rx);
        pGrad.addColorStop(0, "#7DD3FC");
        pGrad.addColorStop(0.58, "#0EA5E9");
        pGrad.addColorStop(1, "#0369A1");
        ctx.fillStyle = pGrad;
        ctx.strokeStyle = "#E0F2FE";
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(0, 0, pp.rx, pp.ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Ice sheen streak
        ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
        ctx.lineWidth = 8;
        ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(-110, -28); ctx.lineTo(-40, -52); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(20, 42); ctx.lineTo(105, 16); ctx.stroke();
        ctx.restore();
      }

      // Ice Curling Lane & Bullseye House
      if (world.curlingLane && inView((world.curlingLane.x + world.curlingLane.targetX) / 2, world.curlingLane.y, 380)) {
        const cl = world.curlingLane;
        ctx.save();
        const laneLeft = Math.min(cl.x, cl.targetX) - 70;
        const laneRight = Math.max(cl.x, cl.targetX) + cl.targetR + 28;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.78)";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(laneLeft, cl.y - 76); ctx.lineTo(laneRight, cl.y - 76);
        ctx.moveTo(laneLeft, cl.y + 76); ctx.lineTo(laneRight, cl.y + 76);
        ctx.stroke();
        // Dashed guide center line
        ctx.strokeStyle = "rgba(56, 189, 248, 0.65)";
        ctx.lineWidth = 4;
        ctx.setLineDash([14, 14]);
        ctx.beginPath(); ctx.moveTo(cl.x, cl.y); ctx.lineTo(cl.targetX, cl.targetY); ctx.stroke();
        ctx.setLineDash([]);
        // Start tee mark
        ctx.strokeStyle = "#0284C7";
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(cl.x, cl.y, 26, 0, Math.PI * 2); ctx.stroke();
        // Concentric Bullseye Curling House
        const tr = cl.targetR || 74;
        ctx.fillStyle = "#2563EB";
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(cl.targetX, cl.targetY, tr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath(); ctx.arc(cl.targetX, cl.targetY, tr * 0.62, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#EF4444";
        ctx.beginPath(); ctx.arc(cl.targetX, cl.targetY, tr * 0.3, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    } else if (type === "pirate") {
      // Warm tropical sand cove & wooden trail
      ctx.save();
      ctx.fillStyle = "rgba(246, 218, 153, 0.72)";
      ctx.beginPath(); ctx.ellipse(1790, 1460, 200, 130, 0.15, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(880, 1510, 190, 120, -0.1, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#D4A35F";
      ctx.lineWidth = 42;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(880, 1020); ctx.lineTo(1260, 1140); ctx.lineTo(1720, 1480);
      ctx.moveTo(1260, 1140); ctx.lineTo(860, 1520);
      ctx.stroke();
      ctx.restore();

      // Stranded Wooden Pirate Shipwreck Deck
      if (world.shipwreck && inView(world.shipwreck.x, world.shipwreck.y, 320)) {
        const sw = world.shipwreck;
        const hw = sw.w / 2;
        const hh = sw.h / 2;
        ctx.save();
        ctx.translate(sw.x, sw.y);
        // Ground shadow
        ctx.fillStyle = "rgba(40, 24, 10, 0.28)";
        ctx.beginPath(); ctx.ellipse(0, 24, hw + 18, hh + 12, 0, 0, Math.PI * 2); ctx.fill();
        // Curved wooden ship hull
        ctx.fillStyle = "#7C3E1D";
        ctx.strokeStyle = "#451A03";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(-hw, -hh * 0.72);
        ctx.lineTo(hw * 0.62, -hh * 0.85);
        ctx.quadraticCurveTo(hw + 38, 0, hw * 0.62, hh * 0.85);
        ctx.lineTo(-hw, hh * 0.72);
        ctx.quadraticCurveTo(-hw - 20, 0, -hw, -hh * 0.72);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Plank deck surface
        ctx.fillStyle = "#B97236";
        ctx.strokeStyle = "#6B3412";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(-hw + 14, -hh * 0.58);
        ctx.lineTo(hw * 0.56, -hh * 0.7);
        ctx.quadraticCurveTo(hw + 14, 0, hw * 0.56, hh * 0.7);
        ctx.lineTo(-hw + 14, hh * 0.58);
        ctx.quadraticCurveTo(-hw, 0, -hw + 14, -hh * 0.58);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Wooden plank seams
        ctx.strokeStyle = "rgba(69, 26, 3, 0.42)";
        ctx.lineWidth = 2.5;
        for (let py = -hh * 0.46; py <= hh * 0.48; py += 22) {
          ctx.beginPath(); ctx.moveTo(-hw + 18, py); ctx.lineTo(hw * 0.78, py); ctx.stroke();
        }
        // Mast stump & waving skull-and-paw flag!
        ctx.fillStyle = "#6B3A14";
        ctx.strokeStyle = "#3E1F08";
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.roundRect(-24, -120, 18, 122, 6); ctx.fill(); ctx.stroke();
        const wave = Math.sin(timeMs * 0.005) * 6;
        ctx.fillStyle = "#1E293B";
        ctx.strokeStyle = "#0F172A";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-6, -116);
        ctx.quadraticCurveTo(28, -124 + wave, 62, -108 + wave);
        ctx.lineTo(54, -84 + wave);
        ctx.quadraticCurveTo(26, -74 + wave, -6, -80);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.font = "18px sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("🐾", 26, -98 + wave * 0.7);
        // Interactive spinning wooden captain wheel!
        ctx.save();
        ctx.translate(-hw + 60, -10);
        ctx.rotate(sw.wheelAngle || 0);
        ctx.strokeStyle = "#5C2D0C";
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.stroke();
        for (let s = 0; s < 6; s++) {
          const sa = (Math.PI * 2 * s) / 6;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(sa) * 29, Math.sin(sa) * 29); ctx.stroke();
        }
        ctx.fillStyle = "#FACC15";
        ctx.beginPath(); ctx.arc(0, 0, 6.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        // Friendly Pirate Parrot fluttering above mast when Captain Mochi spins the wheel!
        if (sw.parrotTimer > 0) {
          const pAng = timeMs * 0.008;
          const px = Math.cos(pAng) * 58;
          const py = -124 + Math.sin(pAng * 2) * 16;
          ctx.font = "34px sans-serif";
          ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText("🦜", px, py);
        }
        ctx.restore();
      }

      // Glow Mushroom Ring Floor
      if (world.glowMushrooms && inView(world.glowMushrooms.x, world.glowMushrooms.y, 200)) {
        const gm = world.glowMushrooms;
        ctx.save();
        ctx.translate(gm.x, gm.y);
        // Mystical mossy circle
        const mGrad = ctx.createRadialGradient(0, -10, 12, 0, -10, 130);
        mGrad.addColorStop(0, "rgba(52, 211, 153, 0.38)");
        mGrad.addColorStop(0.65, "rgba(16, 185, 129, 0.2)");
        mGrad.addColorStop(1, "rgba(15, 118, 110, 0)");
        ctx.fillStyle = mGrad;
        ctx.beginPath(); ctx.ellipse(0, -6, 138, 114, 0, 0, Math.PI * 2); ctx.fill();
        // Faint connecting rune ring
        const glowPulse = 0.45 + Math.sin(timeMs * 0.004) * 0.2;
        ctx.strokeStyle = gm.solved ? `rgba(250, 204, 21, ${glowPulse + 0.3})` : `rgba(110, 231, 183, ${glowPulse})`;
        ctx.lineWidth = 4;
        ctx.setLineDash([12, 10]);
        ctx.beginPath(); ctx.ellipse(0, -6, 98, 82, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
    } else if (type === "funfair") {
      // Pastel Starlight Carnival Midway Promenades connecting all 5 rides!
      ctx.save();
      ctx.strokeStyle = "#FFF2D6";
      ctx.lineWidth = 88;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(1300, 1930); ctx.lineTo(1300, 760);
      ctx.moveTo(790, 1180);  ctx.lineTo(1810, 1180);
      ctx.moveTo(1300, 1340); ctx.lineTo(920, 1550);
      ctx.moveTo(1300, 1340); ctx.lineTo(1680, 1530);
      ctx.moveTo(1300, 960);  ctx.lineTo(1680, 840);
      ctx.stroke();

      // Subtle festive dashed pink/gold promenade edge stripes
      ctx.strokeStyle = "rgba(251, 113, 133, 0.32)";
      ctx.lineWidth = 6;
      ctx.setLineDash([18, 16]);
      ctx.beginPath();
      ctx.moveTo(1300, 1880); ctx.lineTo(1300, 790);
      ctx.moveTo(830, 1180);  ctx.lineTo(1770, 1180);
      ctx.stroke();
      ctx.setLineDash([]);

      // Grand Central Starlight Carnival Plaza Oval
      if (inView(1300, 1180, 320)) {
        ctx.fillStyle = "#FFF8E7";
        ctx.strokeStyle = "#FDBA74";
        ctx.lineWidth = 8;
        ctx.beginPath(); ctx.ellipse(1300, 1180, 240, 152, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#F472B6";
        ctx.lineWidth = 4;
        ctx.setLineDash([14, 12]);
        ctx.beginPath(); ctx.ellipse(1300, 1180, 218, 136, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
      }

      // Soft Cushioned Rainbow Landing Mat at bottom of Rainbow Slide!
      if (world.rainbowSlide && inView(world.rainbowSlide.x, world.rainbowSlide.y, 260)) {
        const sl = world.rainbowSlide;
        const mx = sl.x + 138;
        const my = sl.y + 52;
        ctx.fillStyle = "#E0F2FE";
        ctx.strokeStyle = "#38BDF8";
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.ellipse(mx, my, 68, 38, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        const pitCols = ["#FB7185", "#FACC15", "#34D399", "#A78BFA", "#38BDF8"];
        for (let b = 0; b < 9; b++) {
          const ba = (Math.PI * 2 * b) / 9;
          const br = b % 2 === 0 ? 34 : 18;
          ctx.fillStyle = pitCols[b % pitCols.length];
          ctx.beginPath();
          ctx.arc(mx + Math.cos(ba) * br, my + Math.sin(ba) * br * 0.55, 7, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Ferris Wheel Wooden Boarding Deck
      if (world.ferrisWheel && inView(world.ferrisWheel.x, world.ferrisWheel.y, 240)) {
        const fw = world.ferrisWheel;
        ctx.fillStyle = "#F3C78C";
        ctx.strokeStyle = "#9A5B25";
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.roundRect(fw.x - 135, fw.y - 26, 270, 74, 18); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "rgba(154, 91, 37, 0.3)";
        ctx.lineWidth = 2.5;
        for (let py = fw.y - 8; py < fw.y + 40; py += 16) {
          ctx.beginPath(); ctx.moveTo(fw.x - 126, py); ctx.lineTo(fw.x + 126, py); ctx.stroke();
        }
      }

      // Teacup Ride Pastel Swirling Turntable Floor
      if (world.teacupRide && inView(world.teacupRide.x, world.teacupRide.y, 190)) {
        const tc = world.teacupRide;
        ctx.save();
        ctx.translate(tc.x, tc.y);
        ctx.fillStyle = "rgba(76, 29, 149, 0.16)";
        ctx.beginPath(); ctx.ellipse(0, 14, tc.rx + 12, tc.ry + 10, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#EDE9FE";
        ctx.strokeStyle = "#8B5CF6";
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.ellipse(0, 0, tc.rx, tc.ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Rotating pastel pinwheel wedges on the turntable floor
        ctx.save();
        ctx.scale(1, tc.ry / tc.rx);
        ctx.rotate(tc.angle || 0);
        const wedgeCols = ["rgba(244, 114, 182, 0.28)", "rgba(56, 189, 248, 0.25)", "rgba(250, 204, 21, 0.28)"];
        for (let w = 0; w < 6; w++) {
          ctx.fillStyle = wedgeCols[w % 3];
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.arc(0, 0, tc.rx - 8, (w * Math.PI) / 3, ((w + 1) * Math.PI) / 3);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
        // Twinkling lights around teacup turntable rim
        for (let i = 0; i < 12; i++) {
          const la = (Math.PI * 2 * i) / 12;
          const lit = (Math.floor(timeMs / 260) + i) % 2 === 0;
          ctx.fillStyle = lit ? "#FEF08A" : "#C4B5FD";
          ctx.beginPath();
          ctx.arc(Math.cos(la) * (tc.rx - 2), Math.sin(la) * (tc.ry - 2), 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Carousel Circular Stage Base Floor
      if (world.carousel && inView(world.carousel.x, world.carousel.y, 200)) {
        const car = world.carousel;
        ctx.save();
        ctx.translate(car.x, car.y);
        ctx.fillStyle = "rgba(157, 23, 77, 0.2)";
        ctx.beginPath(); ctx.ellipse(0, 18, car.rx + 12, car.ry + 12, 0, 0, Math.PI * 2); ctx.fill();
        // Outer golden rim step
        ctx.fillStyle = "#F59E0B";
        ctx.strokeStyle = "#92400E";
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.ellipse(0, 8, car.rx + 6, car.ry + 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Inner warm cream carousel floor
        ctx.fillStyle = "#FFFBEB";
        ctx.strokeStyle = "#FB7185";
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(0, 0, car.rx - 4, car.ry - 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Twinkling marquee bulbs along the carousel stage rim!
        for (let i = 0; i < 16; i++) {
          const a = (Math.PI * 2 * i) / 16 + (car.angle || 0) * 0.5;
          const lit = (Math.floor(timeMs / 200) + i) % 2 === 0;
          ctx.fillStyle = lit ? "#FEF08A" : "#FB7185";
          ctx.beginPath();
          ctx.arc(Math.cos(a) * (car.rx - 2), Math.sin(a) * (car.ry - 2) + 4, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      ctx.restore();
    }
  }

  // ==================== V4 FEATURE ISLAND Y-SORTED ENTITIES ====================
  function pushFeatureIslandEntities(ctx, world, mochi, outfit, state, renderList, timeMs, inView) {
    const type = world.islandType;

    if (type === "volcano") {
      // Crystal Nodes
      for (const node of world.crystalNodes || []) {
        if (!inView(node.x, node.y, 100)) continue;
        renderList.push({
          y: node.y,
          draw: () => {
            const jx = node.shake > 0 ? Math.sin(node.shake * 2.1) * 6 : 0;
            ctx.save();
            ctx.translate(node.x + jx, node.y);
            ctx.fillStyle = "rgba(0,0,0,0.22)";
            ctx.beginPath(); ctx.ellipse(0, 12, 30, 11, 0, 0, Math.PI * 2); ctx.fill();
            if (node.mined) {
              ctx.fillStyle = "#57484C";
              ctx.strokeStyle = "#2E2225";
              ctx.lineWidth = 3;
              ctx.beginPath(); ctx.ellipse(0, 4, 16, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
              ctx.fillStyle = node.hex;
              ctx.globalAlpha = 0.5;
              ctx.beginPath(); ctx.moveTo(-6, 4); ctx.lineTo(0, -8); ctx.lineTo(6, 4); ctx.closePath(); ctx.fill();
            } else {
              const hpRatio = Math.max(0.45, node.hp / Math.max(1, node.maxHp));
              ctx.scale(hpRatio, hpRatio);
              // Soft glow aura
              ctx.fillStyle = node.hex;
              ctx.globalAlpha = 0.25 + Math.sin(timeMs * 0.005 + node.x) * 0.08;
              ctx.beginPath(); ctx.arc(0, -24, 42, 0, Math.PI * 2); ctx.fill();
              ctx.globalAlpha = 1;
              // Faceted cluster (3 crystal shards)
              const shards = [
                { ox: -16, h: 38, w: 13, rot: -0.32 },
                { ox: 16,  h: 34, w: 12, rot: 0.34 },
                { ox: 0,   h: 58, w: 18, rot: 0 }
              ];
              for (const sh of shards) {
                ctx.save();
                ctx.translate(sh.ox, 6);
                ctx.rotate(sh.rot);
                ctx.fillStyle = node.hex;
                ctx.strokeStyle = "#1F1622";
                ctx.lineWidth = 3.5;
                ctx.lineJoin = "round";
                ctx.beginPath();
                ctx.moveTo(-sh.w, 0);
                ctx.lineTo(-sh.w * 0.65, -sh.h * 0.72);
                ctx.lineTo(0, -sh.h);
                ctx.lineTo(sh.w * 0.65, -sh.h * 0.72);
                ctx.lineTo(sh.w, 0);
                ctx.closePath();
                ctx.fill(); ctx.stroke();
                // Bright facet highlight
                ctx.fillStyle = "rgba(255,255,255,0.48)";
                ctx.beginPath();
                ctx.moveTo(-sh.w * 0.55, -sh.h * 0.65);
                ctx.lineTo(0, -sh.h + 3);
                ctx.lineTo(0, -sh.h * 0.16);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
              }
            }
            ctx.restore();
          }
        });
      }

      // Volcano Totem
      if (world.volcanoTotem && inView(world.volcanoTotem.x, world.volcanoTotem.y, 170)) {
        const vt = world.volcanoTotem;
        renderList.push({
          y: vt.y,
          draw: () => {
            ctx.save();
            ctx.translate(vt.x, vt.y);
            // Rainbow aura when activated!
            if (vt.activated) {
              const colors = ["#FB7185", "#FACC15", "#38BDF8", "#A78BFA"];
              colors.forEach((col, idx) => {
                const r = 64 + idx * 14 + Math.sin(timeMs * 0.008 + idx) * 6;
                ctx.strokeStyle = col;
                ctx.globalAlpha = 0.52 - idx * 0.08;
                ctx.lineWidth = 6;
                ctx.beginPath(); ctx.ellipse(0, -34, r, r * 0.86, 0, 0, Math.PI * 2); ctx.stroke();
              });
              ctx.globalAlpha = 1;
            }
            // Shadow
            ctx.fillStyle = "rgba(0,0,0,0.28)";
            ctx.beginPath(); ctx.ellipse(0, 14, 48, 16, 0, 0, Math.PI * 2); ctx.fill();
            // Stone base pedestal
            ctx.fillStyle = "#57484C";
            ctx.strokeStyle = "#2E2225";
            ctx.lineWidth = 5;
            ctx.beginPath(); ctx.roundRect(-42, -16, 84, 30, 10); ctx.fill(); ctx.stroke();
            // Carved tiki/volcano pillar
            ctx.fillStyle = "#6E5B5E";
            ctx.beginPath(); ctx.roundRect(-34, -126, 68, 114, 14); ctx.fill(); ctx.stroke();
            // Top carved crown ridge
            ctx.fillStyle = "#4A3A3D";
            ctx.beginPath(); ctx.moveTo(-42, -120); ctx.lineTo(-22, -144); ctx.lineTo(22, -144); ctx.lineTo(42, -120); ctx.closePath(); ctx.fill(); ctx.stroke();
            // Carved friendly tiki brow & eyes
            ctx.fillStyle = vt.activated ? "#FDE047" : "#3A2D30";
            ctx.beginPath(); ctx.arc(-14, -96, 6, 0, Math.PI * 2); ctx.arc(14, -96, 6, 0, Math.PI * 2); ctx.fill();
            // 3 Circular Crystal Socket Gems (red, blue, yellow)
            const sockets = [
              { key: "red",    ox: -20, hex: "#FB7185" },
              { key: "yellow", ox: 0,   hex: "#FACC15" },
              { key: "blue",   ox: 20,  hex: "#38BDF8" }
            ];
            for (const sk of sockets) {
              const filled = Boolean(vt.slots && vt.slots[sk.key]);
              ctx.save();
              ctx.translate(sk.ox, -54);
              ctx.fillStyle = filled ? sk.hex : "#2E2225";
              ctx.strokeStyle = filled ? "#FFFFFF" : sk.hex;
              ctx.lineWidth = filled ? 3 : 2.5;
              ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
              if (filled) {
                ctx.fillStyle = "rgba(255,255,255,0.65)";
                ctx.beginPath(); ctx.arc(-3, -3, 3.2, 0, Math.PI * 2); ctx.fill();
              }
              ctx.restore();
            }
            // Treasure chest badge when activated && !chestOpened
            if (vt.activated && !vt.chestOpened) {
              const bob = Math.sin(timeMs * 0.01) * 5;
              ctx.fillStyle = "#FEF08A";
              ctx.strokeStyle = "#B45309";
              ctx.lineWidth = 3.5;
              ctx.beginPath(); ctx.arc(0, -166 + bob, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
              ctx.font = "24px sans-serif";
              ctx.textAlign = "center"; ctx.textBaseline = "middle";
              ctx.fillText("🎁", 0, -165 + bob);
            }
            ctx.restore();
          }
        });
      }

      // Rolling Boulders & Golden Ore
      if (world.boulderLane) {
        for (const b of world.boulderLane.boulders || []) {
          if (!inView(b.x, b.y, 80)) continue;
          renderList.push({
            y: b.y,
            draw: () => {
              ctx.save();
              ctx.translate(b.x, b.y);
              ctx.fillStyle = "rgba(0,0,0,0.24)";
              ctx.beginPath(); ctx.ellipse(0, b.r * 0.72, b.r * 0.95, b.r * 0.34, 0, 0, Math.PI * 2); ctx.fill();
              ctx.rotate(b.angle || 0);
              ctx.fillStyle = "#6B5B5E";
              ctx.strokeStyle = "#2E2225";
              ctx.lineWidth = 4;
              ctx.beginPath(); ctx.arc(0, 0, b.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
              // Mossy volcano patches
              ctx.fillStyle = "#4D7C0F";
              ctx.beginPath(); ctx.arc(-b.r * 0.35, -b.r * 0.42, b.r * 0.28, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = "#FB923C";
              ctx.beginPath(); ctx.arc(b.r * 0.4, b.r * 0.22, b.r * 0.16, 0, Math.PI * 2); ctx.fill();
              // Playful cute eyes!
              ctx.fillStyle = "#FFFFFF";
              ctx.beginPath(); ctx.arc(-7, -4, 5.5, 0, Math.PI * 2); ctx.arc(7, -4, 5.5, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = "#0F172A";
              ctx.beginPath(); ctx.arc(-7, -4, 2.8, 0, Math.PI * 2); ctx.arc(7, -4, 2.8, 0, Math.PI * 2); ctx.fill();
              ctx.restore();
            }
          });
        }

        const go = world.boulderLane.goldOre;
        if (go && !go.collected && inView(go.x, go.y, 100)) {
          renderList.push({
            y: go.y,
            draw: () => {
              const bob = Math.sin(timeMs * 0.008) * 5;
              ctx.save();
              ctx.translate(go.x, go.y);
              ctx.fillStyle = "rgba(250, 204, 21, 0.4)";
              ctx.beginPath(); ctx.arc(0, -14, 34 + Math.sin(timeMs * 0.01) * 4, 0, Math.PI * 2); ctx.fill();
              drawSprite(ctx, "golden_ore", 0, -12 + bob, 56);
              ctx.restore();
            }
          });
        }
      }
    } else if (type === "candy") {
      // Gingerbread Bakery Counter & Customer Order Bubble
      if (world.bakeryCounter && inView(world.bakeryCounter.x, world.bakeryCounter.y, 200)) {
        const bc = world.bakeryCounter;
        renderList.push({
          y: bc.y,
          draw: () => {
            ctx.save();
            ctx.translate(bc.x, bc.y);
            ctx.fillStyle = "rgba(157, 23, 77, 0.2)";
            ctx.beginPath(); ctx.ellipse(0, 22, 118, 28, 0, 0, Math.PI * 2); ctx.fill();
            // Gingerbread counter body
            ctx.fillStyle = "#C27035";
            ctx.strokeStyle = "#7C3B14";
            ctx.lineWidth = 5;
            ctx.beginPath(); ctx.roundRect(-102, -48, 204, 70, 16); ctx.fill(); ctx.stroke();
            // Candy-cane pillars
            [-92, 78].forEach((px) => {
              ctx.fillStyle = "#FFFFFF";
              ctx.strokeStyle = "#BE123C";
              ctx.lineWidth = 3.5;
              ctx.beginPath(); ctx.roundRect(px, -84, 16, 104, 8); ctx.fill(); ctx.stroke();
              ctx.fillStyle = "#FB7185";
              for (let sy = -70; sy < 10; sy += 22) {
                ctx.fillRect(px + 2, sy, 12, 8);
              }
            });
            // White frosting trim along counter top
            ctx.fillStyle = "#FFF7ED";
            ctx.strokeStyle = "#EC4899";
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.moveTo(-108, -46);
            ctx.lineTo(108, -46);
            ctx.lineTo(108, -32);
            for (let fx = 108; fx > -108; fx -= 36) {
              ctx.quadraticCurveTo(fx - 18, -16, fx - 36, -32);
            }
            ctx.closePath();
            ctx.fill(); ctx.stroke();
            // Orders counter pill
            ctx.fillStyle = "#EC4899";
            ctx.strokeStyle = "#FFFFFF";
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.roundRect(-48, -16, 96, 26, 13); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#FFFFFF";
            ctx.font = "900 13px Nunito, sans-serif";
            ctx.textAlign = "center"; ctx.textBaseline = "middle";
            ctx.fillText(`🧁 ${bc.ordersCompleted}/${bc.targetOrders}`, 0, -3);

            // Floating Customer Order Speech Bubble!
            if (bc.currentOrder && bc.ordersCompleted < bc.targetOrders) {
              const ord = bc.currentOrder;
              const needs = ord.needs || [];
              const delivCounts = {};
              (ord.delivered || []).forEach((id) => { delivCounts[id] = (delivCounts[id] || 0) + 1; });
              const bubW = Math.max(136, 74 + needs.length * 46);
              const bob = Math.sin(timeMs * 0.005) * 4;
              ctx.save();
              ctx.translate(0, -124 + bob);
              ctx.fillStyle = "#FFFFFF";
              ctx.strokeStyle = "#EC4899";
              ctx.lineWidth = 4;
              ctx.beginPath(); ctx.roundRect(-bubW / 2, -28, bubW, 56, 22); ctx.fill(); ctx.stroke();
              // Customer animal icon on left
              drawSprite(ctx, ord.customerKind || "duck", -bubW / 2 + 28, 0, 38);
              ctx.fillStyle = "#EC4899";
              ctx.font = "900 16px Nunito, sans-serif";
              ctx.fillText("➔", -bubW / 2 + 56, 1);
              needs.forEach((reqId, idx) => {
                const ix = -bubW / 2 + 86 + idx * 44;
                const done = delivCounts[reqId] > 0;
                if (done) delivCounts[reqId]--;
                ctx.globalAlpha = done ? 0.55 : 1;
                drawSprite(ctx, reqId, ix, 0, 32);
                ctx.globalAlpha = 1;
                if (done) {
                  ctx.font = "18px sans-serif";
                  ctx.fillText("✅", ix + 8, 8);
                }
              });
              ctx.restore();
            } else {
              ctx.fillStyle = "#FFFFFF";
              ctx.strokeStyle = "#34D399";
              ctx.lineWidth = 4;
              ctx.beginPath(); ctx.roundRect(-58, -138, 116, 40, 20); ctx.fill(); ctx.stroke();
              ctx.fillStyle = "#059669";
              ctx.font = "900 16px Nunito, sans-serif";
              ctx.fillText("🧁 All Done! ✅", 0, -118);
            }
            ctx.restore();
          }
        });
      }

      // Candy Sources
      for (const src of world.candySources || []) {
        if (!inView(src.x, src.y, 110)) continue;
        renderList.push({
          y: src.y,
          draw: () => {
            const jx = src.shake > 0 ? Math.sin(src.shake * 2) * 5 : 0;
            const bob = Math.sin(timeMs * 0.005 + src.x) * 4;
            ctx.save();
            ctx.translate(src.x + jx, src.y);
            ctx.fillStyle = "rgba(157, 23, 77, 0.16)";
            ctx.beginPath(); ctx.ellipse(0, 14, 38, 13, 0, 0, Math.PI * 2); ctx.fill();
            // Themed stand base
            const baseColors = {
              strawberry: ["#4ADE80", "#15803D"],
              chocolate:  ["#78350F", "#451A03"],
              candy_cane: ["#FFFFFF", "#DB2777"],
              cake:       ["#FDE68A", "#B45309"]
            };
            const [fillC, strokeC] = baseColors[src.kind] || ["#FBCFE8", "#DB2777"];
            ctx.fillStyle = fillC;
            ctx.strokeStyle = strokeC;
            ctx.lineWidth = 4;
            if (src.kind === "strawberry") {
              ctx.beginPath();
              ctx.arc(-16, -6, 20, 0, Math.PI * 2);
              ctx.arc(16, -6, 20, 0, Math.PI * 2);
              ctx.arc(0, -18, 22, 0, Math.PI * 2);
              ctx.fill(); ctx.stroke();
            } else {
              ctx.beginPath(); ctx.roundRect(-28, -24, 56, 36, 12); ctx.fill(); ctx.stroke();
            }
            // Bobbing icon / sprite
            drawSprite(ctx, src.kind === "cake" ? "cake" : src.kind, 0, -28 + bob, 40);
            // Label pill
            ctx.fillStyle = "#FFFFFF";
            ctx.strokeStyle = strokeC;
            ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.roundRect(-48, 16, 96, 24, 12); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#3B2B25";
            ctx.font = "900 12px Nunito, sans-serif";
            ctx.textAlign = "center"; ctx.textBaseline = "middle";
            ctx.fillText(`${src.icon || ""} ${src.label || ""}`.trim(), 0, 28);
            ctx.restore();
          }
        });
      }

      // Rainbow Candy Wheel Machine
      if (world.candyMachine && inView(world.candyMachine.x, world.candyMachine.y, 140)) {
        const cm = world.candyMachine;
        renderList.push({
          y: cm.y,
          draw: () => {
            ctx.save();
            ctx.translate(cm.x, cm.y);
            ctx.fillStyle = "rgba(0,0,0,0.2)";
            ctx.beginPath(); ctx.ellipse(0, 16, 38, 13, 0, 0, Math.PI * 2); ctx.fill();
            // Stand
            ctx.fillStyle = "#EC4899";
            ctx.strokeStyle = "#9D174D";
            ctx.lineWidth = 4;
            ctx.beginPath(); ctx.roundRect(-14, -46, 28, 60, 8); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.roundRect(-30, 4, 60, 14, 7); ctx.fill(); ctx.stroke();
            // Rotating 4-color pie wheel
            const r = 46;
            const colors = cm.colors || ["#FB7185", "#FACC15", "#38BDF8", "#34D399"];
            ctx.save();
            ctx.translate(0, -68);
            ctx.rotate(cm.spinAngle || 0);
            for (let i = 0; i < 4; i++) {
              ctx.fillStyle = colors[i % colors.length];
              ctx.strokeStyle = "#FFFFFF";
              ctx.lineWidth = 3.5;
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.arc(0, 0, r, (i * Math.PI) / 2, ((i + 1) * Math.PI) / 2);
              ctx.closePath();
              ctx.fill(); ctx.stroke();
            }
            ctx.strokeStyle = "#9D174D";
            ctx.lineWidth = 4.5;
            ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.restore();
            // Fixed pointer triangle at top
            ctx.fillStyle = "#FDE047";
            ctx.strokeStyle = "#92400E";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(0, -104);
            ctx.lineTo(-10, -124);
            ctx.lineTo(10, -124);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
            // Target color dot badge
            const tIdx = (cm.targetIdx || 0) % colors.length;
            ctx.fillStyle = "#FFFFFF";
            ctx.strokeStyle = "#9D174D";
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.roundRect(-42, -162, 84, 30, 15); ctx.fill(); ctx.stroke();
            ctx.fillStyle = colors[tIdx];
            ctx.beginPath(); ctx.arc(-20, -147, 9, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = "#1E293B"; ctx.lineWidth = 1.5; ctx.stroke();
            ctx.fillStyle = "#3B2B25";
            ctx.font = "900 12px Nunito, sans-serif";
            ctx.textAlign = "left"; ctx.textBaseline = "middle";
            ctx.fillText(cm.won ? "Won! ✅" : "Target!", -6, -147);
            ctx.restore();
          }
        });
      }
    } else if (type === "glacier") {
      // Curling Stone
      if (world.curlingLane && world.curlingLane.stone && inView(world.curlingLane.stone.x, world.curlingLane.stone.y, 70)) {
        const st = world.curlingLane.stone;
        renderList.push({
          y: st.y,
          draw: () => {
            ctx.save();
            ctx.translate(st.x, st.y);
            ctx.fillStyle = "rgba(15, 23, 42, 0.25)";
            ctx.beginPath(); ctx.ellipse(0, 10, st.r + 2, st.r * 0.42, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#64748B";
            ctx.strokeStyle = "#1E293B";
            ctx.lineWidth = 4;
            ctx.beginPath(); ctx.ellipse(0, 2, st.r, st.r * 0.65, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#CBD5E1";
            ctx.beginPath(); ctx.ellipse(0, -4, st.r * 0.85, st.r * 0.48, 0, 0, Math.PI * 2); ctx.fill();
            // Red/yellow curling handle
            ctx.strokeStyle = "#EF4444";
            ctx.lineWidth = 6;
            ctx.lineCap = "round";
            ctx.beginPath(); ctx.moveTo(-10, -8); ctx.quadraticCurveTo(0, -22, 10, -8); ctx.stroke();
            ctx.fillStyle = "#FACC15";
            ctx.beginPath(); ctx.arc(0, -14, 3.5, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
          }
        });
      }

      // Snowball Craft & Giant Snowman
      if (world.snowballCraft) {
        const { ball, base } = world.snowballCraft;
        if (ball && base && !base.completed && inView(ball.x, ball.y, 90)) {
          renderList.push({
            y: ball.y,
            draw: () => {
              ctx.save();
              ctx.translate(ball.x, ball.y);
              ctx.fillStyle = "rgba(56, 189, 248, 0.32)";
              ctx.beginPath(); ctx.ellipse(0, ball.r * 0.62, ball.r * 0.96, ball.r * 0.34, 0, 0, Math.PI * 2); ctx.fill();
              const sGrad = ctx.createRadialGradient(-ball.r * 0.3, -ball.r * 0.35, 3, 0, 0, ball.r);
              sGrad.addColorStop(0, "#FFFFFF");
              sGrad.addColorStop(1, "#BAE6FD");
              ctx.fillStyle = sGrad;
              ctx.strokeStyle = "#38BDF8";
              ctx.lineWidth = 3.5;
              ctx.beginPath(); ctx.arc(0, -ball.r * 0.2, ball.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
              // Sparkle dot
              ctx.fillStyle = "#FFFFFF";
              ctx.beginPath(); ctx.arc(-ball.r * 0.32, -ball.r * 0.5, Math.max(3, ball.r * 0.16), 0, Math.PI * 2); ctx.fill();
              ctx.restore();
            }
          });
        }
        if (base && inView(base.x, base.y, 130)) {
          renderList.push({
            y: base.y,
            draw: () => {
              ctx.save();
              ctx.translate(base.x, base.y);
              if (!base.completed) {
                ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
                ctx.strokeStyle = "#0284C7";
                ctx.lineWidth = 4;
                ctx.setLineDash([10, 8]);
                ctx.beginPath(); ctx.ellipse(0, 6, 48, 28, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                ctx.setLineDash([]);
                ctx.font = "26px sans-serif";
                ctx.textAlign = "center"; ctx.textBaseline = "middle";
                ctx.fillText("⛄?", 0, -4);
              } else {
                // Giant Smiling Snowman! (wiggles & tips hat when tapped!)
                const wig = base.wiggleAnim > 0 ? Math.sin(base.wiggleAnim * 0.7) * 0.14 : 0;
                const hatLift = base.wiggleAnim > 0 ? Math.sin((base.wiggleAnim / 30) * Math.PI) * 18 : 0;
                ctx.fillStyle = "rgba(14, 116, 144, 0.2)";
                ctx.beginPath(); ctx.ellipse(0, 18, 52, 18, 0, 0, Math.PI * 2); ctx.fill();
                ctx.rotate(wig);
                ctx.fillStyle = "#FFFFFF";
                ctx.strokeStyle = "#7DD3FC";
                ctx.lineWidth = 4;
                ctx.beginPath(); ctx.arc(0, -6, 40, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                ctx.beginPath(); ctx.arc(0, -56, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                ctx.beginPath(); ctx.arc(0, -96, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                // Cozy red scarf
                ctx.fillStyle = "#EF4444";
                ctx.strokeStyle = "#991B1B";
                ctx.lineWidth = 2.5;
                ctx.beginPath(); ctx.roundRect(-24, -80, 48, 12, 6); ctx.fill(); ctx.stroke();
                ctx.beginPath(); ctx.roundRect(10, -72, 11, 24, 5); ctx.fill(); ctx.stroke();
                // Carrot nose & eyes
                ctx.fillStyle = "#0F172A";
                ctx.beginPath(); ctx.arc(-8, -101, 3.5, 0, Math.PI * 2); ctx.arc(8, -101, 3.5, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = "#F97316";
                ctx.beginPath(); ctx.moveTo(0, -96); ctx.lineTo(18, -92); ctx.lineTo(0, -88); ctx.closePath(); ctx.fill();
                // Top hat (tips joyfully!)
                ctx.save();
                ctx.translate(0, -hatLift);
                ctx.fillStyle = "#1E293B";
                ctx.beginPath(); ctx.roundRect(-26, -118, 52, 8, 4); ctx.fill();
                ctx.beginPath(); ctx.roundRect(-16, -142, 32, 26, 4); ctx.fill();
                ctx.fillStyle = "#FB7185";
                ctx.fillRect(-16, -124, 32, 6);
                ctx.restore();
                // Bouncy gift beside snowman until opened
                if (!base.giftOpened) {
                  const bob = Math.sin(timeMs * 0.009) * 6;
                  ctx.font = "36px sans-serif";
                  ctx.textAlign = "center"; ctx.textBaseline = "middle";
                  ctx.fillText("🎁", 58, -6 + bob);
                }
              }
              ctx.restore();
            }
          });
        }
      }

      // Tuxedo Penguins
      for (const pg of world.penguinPond?.penguins || []) {
        if (!inView(pg.x, pg.y, 90)) continue;
        renderList.push({
          y: pg.y,
          draw: () => {
            const hop = pg.dancing
              ? Math.abs(Math.sin(timeMs * 0.015 + pg.phase)) * 20
              : Math.abs(Math.sin(timeMs * 0.005 + pg.phase)) * 4;
            const wobble = pg.dancing
              ? Math.sin(timeMs * 0.015 + pg.phase) * 0.28
              : Math.sin(timeMs * 0.004 + pg.phase) * 0.09;
            ctx.save();
            ctx.translate(pg.x, pg.y - hop);
            ctx.rotate(wobble);
            // Tuxedo body
            ctx.fillStyle = "#1E293B";
            ctx.strokeStyle = "#0F172A";
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.ellipse(0, -14, 15, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            // White belly
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath(); ctx.ellipse(0, -11, 9.5, 14, 0, 0, Math.PI * 2); ctx.fill();
            // Head & eyes
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath(); ctx.arc(-5, -24, 3, 0, Math.PI * 2); ctx.arc(5, -24, 3, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#0F172A";
            ctx.beginPath(); ctx.arc(-5, -24, 1.6, 0, Math.PI * 2); ctx.arc(5, -24, 1.6, 0, Math.PI * 2); ctx.fill();
            // Cute orange beak & feet
            ctx.fillStyle = "#F97316";
            ctx.beginPath(); ctx.moveTo(-4, -19); ctx.lineTo(4, -19); ctx.lineTo(0, -14); ctx.closePath(); ctx.fill();
            ctx.beginPath(); ctx.ellipse(-7, 5, 5, 3, 0, 0, Math.PI * 2); ctx.ellipse(7, 5, 5, 3, 0, 0, Math.PI * 2); ctx.fill();
            if (pg.dancing) {
              ctx.font = "16px sans-serif";
              ctx.fillStyle = "#FDE047";
              ctx.textAlign = "center";
              ctx.fillText("♪", Math.sin(timeMs * 0.008 + pg.phase) * 14, -44);
            }
            ctx.restore();
          }
        });
      }
    } else if (type === "pirate") {
      // Pirate Bubble Cannon, Bubbles & Sea Balloon Targets
      if (world.pirateCannon) {
        const pc = world.pirateCannon;
        if (inView(pc.x, pc.y, 130)) {
          renderList.push({
            y: pc.y,
            draw: () => {
              ctx.save();
              ctx.translate(pc.x, pc.y);
              ctx.fillStyle = "rgba(0,0,0,0.25)";
              ctx.beginPath(); ctx.ellipse(0, 14, 34, 12, 0, 0, Math.PI * 2); ctx.fill();
              // Chunky wooden carriage
              ctx.fillStyle = "#92400E";
              ctx.strokeStyle = "#451A03";
              ctx.lineWidth = 4;
              ctx.beginPath(); ctx.roundRect(-24, -10, 48, 22, 8); ctx.fill(); ctx.stroke();
              // Rotating gold/wood barrel
              ctx.save();
              ctx.translate(0, -8);
              ctx.rotate(pc.angle || 0);
              ctx.fillStyle = "#F59E0B";
              ctx.strokeStyle = "#78350F";
              ctx.lineWidth = 4;
              ctx.beginPath(); ctx.roundRect(-14, -16, 54, 32, 12); ctx.fill(); ctx.stroke();
              ctx.fillStyle = "#38BDF8";
              ctx.beginPath(); ctx.ellipse(38, 0, 7, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
              ctx.restore();
              // Hit counter badge
              ctx.fillStyle = "#FFFFFF";
              ctx.strokeStyle = "#0284C7";
              ctx.lineWidth = 3;
              ctx.beginPath(); ctx.roundRect(-42, -58, 84, 26, 13); ctx.fill(); ctx.stroke();
              ctx.fillStyle = "#0369A1";
              ctx.font = "900 13px Nunito, sans-serif";
              ctx.textAlign = "center"; ctx.textBaseline = "middle";
              ctx.fillText(`🫧 ${pc.hits}/${pc.targetHits}`, 0, -45);
              ctx.restore();
            }
          });
        }

        // Flying glossy iridescent bubbles
        for (const bub of pc.bubbles || []) {
          if (!inView(bub.x, bub.y, 40)) continue;
          renderList.push({
            y: bub.y + 4,
            draw: () => {
              const br = bub.r || 15;
              ctx.save();
              ctx.translate(bub.x, bub.y);
              const bg = ctx.createRadialGradient(-br * 0.3, -br * 0.3, 2, 0, 0, br);
              bg.addColorStop(0, "rgba(255, 255, 255, 0.92)");
              bg.addColorStop(0.6, "rgba(125, 211, 252, 0.55)");
              bg.addColorStop(1, "rgba(244, 114, 182, 0.7)");
              ctx.fillStyle = bg;
              ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
              ctx.lineWidth = 2.5;
              ctx.beginPath(); ctx.arc(0, 0, br, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
              ctx.fillStyle = "#FFFFFF";
              ctx.beginPath(); ctx.arc(-br * 0.35, -br * 0.32, Math.max(2.5, br * 0.22), 0, Math.PI * 2); ctx.fill();
              ctx.restore();
            }
          });
        }

        // Floating Sea Balloon Targets
        for (const tg of pc.targets || []) {
          if (tg.popped || !inView(tg.x, tg.y, 80)) continue;
          renderList.push({
            y: tg.y,
            draw: () => {
              const sway = Math.sin(timeMs * 0.005 + tg.phase) * 5;
              ctx.save();
              ctx.translate(tg.x + sway, tg.y);
              // String
              ctx.strokeStyle = "rgba(255,255,255,0.85)";
              ctx.lineWidth = 2.5;
              ctx.beginPath(); ctx.moveTo(0, 22); ctx.quadraticCurveTo(-8, 42, 2, 58); ctx.stroke();
              // Balloon body
              ctx.fillStyle = tg.color || "#FB7185";
              ctx.strokeStyle = "#1E293B";
              ctx.lineWidth = 3.5;
              ctx.beginPath(); ctx.ellipse(0, 0, 22, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
              // Gloss highlight
              ctx.fillStyle = "rgba(255,255,255,0.6)";
              ctx.beginPath(); ctx.ellipse(-7, -9, 5, 9, -0.35, 0, Math.PI * 2); ctx.fill();
              // Knot
              ctx.fillStyle = tg.color || "#FB7185";
              ctx.beginPath(); ctx.moveTo(-4, 24); ctx.lineTo(4, 24); ctx.lineTo(0, 30); ctx.closePath(); ctx.fill();
              ctx.restore();
            }
          });
        }
      }

      // Hidden Buried Treasures
      for (const ht of world.hiddenTreasures || []) {
        if (!inView(ht.x, ht.y, 100)) continue;
        if (ht.dug) {
          renderList.push({
            y: ht.y,
            draw: () => {
              ctx.save();
              ctx.translate(ht.x, ht.y);
              ctx.fillStyle = "#9A6F3A";
              ctx.strokeStyle = "#5C3D18";
              ctx.lineWidth = 3;
              ctx.beginPath(); ctx.ellipse(0, 6, 30, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
              ctx.fillStyle = "#F59E0B";
              ctx.strokeStyle = "#78350F";
              ctx.lineWidth = 3.5;
              ctx.beginPath(); ctx.roundRect(-22, -20, 44, 28, 6); ctx.fill(); ctx.stroke();
              ctx.fillStyle = "#FDE047";
              ctx.beginPath(); ctx.roundRect(-22, -32, 44, 14, 6); ctx.fill(); ctx.stroke();
              ctx.restore();
            }
          });
        } else if (Math.hypot(mochi.x - ht.x, mochi.y - ht.y) <= 140) {
          renderList.push({
            y: ht.y - 40,
            draw: () => {
              const pulse = 1 + Math.sin(timeMs * 0.012) * 0.16;
              ctx.save();
              ctx.translate(ht.x, ht.y);
              ctx.scale(pulse, pulse);
              ctx.fillStyle = "rgba(250, 204, 21, 0.32)";
              ctx.beginPath(); ctx.ellipse(0, 0, 32, 20, 0, 0, Math.PI * 2); ctx.fill();
              ctx.font = "34px sans-serif";
              ctx.textAlign = "center"; ctx.textBaseline = "middle";
              ctx.fillText("❌", 0, 0);
              ctx.restore();
            }
          });
        }
      }

      // Glow Mushrooms & Ancient Chest
      if (world.glowMushrooms) {
        const gm = world.glowMushrooms;
        for (const node of gm.nodes || []) {
          if (!inView(node.x, node.y, 90)) continue;
          renderList.push({
            y: node.y,
            draw: () => {
              const isLit = node.lit > 0;
              ctx.save();
              ctx.translate(node.x, node.y);
              if (isLit) {
                ctx.fillStyle = node.color;
                ctx.globalAlpha = 0.45;
                ctx.beginPath(); ctx.arc(0, -18, 42, 0, Math.PI * 2); ctx.fill();
                ctx.globalAlpha = 1;
              }
              ctx.fillStyle = "#FEF3C7";
              ctx.strokeStyle = "#78350F";
              ctx.lineWidth = 3;
              ctx.beginPath(); ctx.roundRect(-10, -14, 20, 22, 6); ctx.fill(); ctx.stroke();
              ctx.fillStyle = node.color;
              ctx.strokeStyle = isLit ? "#FFFFFF" : "#1E293B";
              ctx.lineWidth = isLit ? 4 : 3.5;
              ctx.beginPath(); ctx.ellipse(0, -18, 28, 17, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
              ctx.fillStyle = "rgba(255,255,255,0.75)";
              ctx.beginPath(); ctx.arc(-9, -24, 4, 0, Math.PI * 2); ctx.arc(9, -22, 3.5, 0, Math.PI * 2); ctx.fill();
              if (isLit) {
                ctx.font = "22px sans-serif";
                ctx.textAlign = "center"; ctx.textBaseline = "middle";
                ctx.fillStyle = "#FFFFFF";
                ctx.fillText("♪", 0, -48 - (node.lit > 10 ? 4 : 0));
              }
              ctx.restore();
            }
          });
        }

        if (gm.chestX != null && gm.chestY != null && !gm.chestOpened && inView(gm.chestX, gm.chestY, 100)) {
          renderList.push({
            y: gm.chestY,
            draw: () => {
              const bob = gm.solved ? Math.sin(timeMs * 0.01) * 5 : 0;
              ctx.save();
              ctx.translate(gm.chestX, gm.chestY);
              ctx.fillStyle = gm.solved ? "#FACC15" : "#64748B";
              ctx.strokeStyle = gm.solved ? "#92400E" : "#334155";
              ctx.lineWidth = 4;
              ctx.beginPath(); ctx.roundRect(-28, -24, 56, 38, 10); ctx.fill(); ctx.stroke();
              ctx.font = "24px sans-serif";
              ctx.textAlign = "center"; ctx.textBaseline = "middle";
              ctx.fillText(gm.solved ? "🎁" : "🔒", 0, -5 + bob);
              ctx.restore();
            }
          });
        }
      }
    } else if (type === "funfair") {
      const IG = window.MochiIslandGames;

      const drawMochiRiding = (x, y, opts = {}) => {
        drawMochiActor(
          ctx,
          Object.assign({}, mochi, {
            x,
            y,
            moving: false,
            jumpZ: 0,
            rideSeated: true,
            rideScale: opts.scale != null ? opts.scale : 0.86,
            rideTilt: opts.tilt || 0,
            rideArmsUp: Boolean(opts.armsUp)
          }),
          outfit,
          state,
          timeMs
        );
      };

      // 0. Festive Starlight Funfair Entrance Arch!
      if (world.funfairGate && inView(world.funfairGate.x, world.funfairGate.y, 240)) {
        const fg = world.funfairGate;
        renderList.push({
          y: fg.y - 18,
          draw: () => {
            ctx.save();
            ctx.translate(fg.x, fg.y);
            // Twin red-and-white striped carnival pillars
            [-112, 112].forEach((px, pIdx) => {
              ctx.fillStyle = "rgba(0,0,0,0.18)";
              ctx.beginPath(); ctx.ellipse(px, 12, 22, 9, 0, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = "#FFFFFF";
              ctx.strokeStyle = "#BE123C";
              ctx.lineWidth = 4;
              ctx.beginPath(); ctx.roundRect(px - 14, -108, 28, 120, 10); ctx.fill(); ctx.stroke();
              ctx.fillStyle = "#FB7185";
              for (let sy = -94; sy < 0; sy += 24) {
                ctx.fillRect(px - 12, sy, 24, 10);
              }
              // Festive balloon cluster atop each pillar
              const bCols = pIdx === 0 ? ["#FB7185", "#FACC15", "#38BDF8"] : ["#A78BFA", "#34D399", "#FB923C"];
              [[-14, -124], [0, -138], [14, -122]].forEach(([bx, by], bi) => {
                const bob = Math.sin(timeMs * 0.005 + bi + pIdx * 2) * 4;
                ctx.fillStyle = bCols[bi];
                ctx.strokeStyle = "#FFFFFF";
                ctx.lineWidth = 2.5;
                ctx.beginPath(); ctx.ellipse(px + bx, by + bob, 13, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
              });
            });
            // Overhead rainbow arch banner
            ctx.fillStyle = "#FFFBEB";
            ctx.strokeStyle = "#F43F5E";
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.roundRect(-126, -134, 252, 42, 21);
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#BE123C";
            ctx.font = "900 18px Nunito, system-ui, sans-serif";
            ctx.textAlign = "center"; ctx.textBaseline = "middle";
            ctx.fillText("🎡 STARLIGHT FUNFAIR 🎪", 0, -113);
            ctx.restore();
          }
        });
      }

      // 1. Dreamy Merry-Go-Round (Carousel) with Mochi riding the Pink Unicorn Pony!
      if (world.carousel && inView(world.carousel.x, world.carousel.y, 260)) {
        const car = world.carousel;
        const ridingCar = Boolean(mochi.riding && mochi.riding.type === "carousel");
        const riderIdx = ridingCar ? (mochi.riding.horseIdx || 0) : -1;

        const drawCarouselHorse = (horseInfo, isRider) => {
          const { x, y, bob, facingLeft, horse } = horseInfo;
          const hy = y - 22 - bob;
          ctx.save();
          ctx.translate(x, y);
          // Horse ground shadow on carousel stage
          ctx.fillStyle = "rgba(120, 53, 15, 0.2)";
          ctx.beginPath(); ctx.ellipse(0, 4, 24, 9, 0, 0, Math.PI * 2); ctx.fill();

          // Vertical brass carousel pole running up into canopy
          ctx.strokeStyle = "#D97706";
          ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(0, -162); ctx.stroke();
          ctx.strokeStyle = "#FEF08A";
          ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.moveTo(-1.5, 2); ctx.lineTo(-1.5, -162); ctx.stroke();

          ctx.save();
          ctx.translate(0, -22 - bob);
          if (facingLeft) ctx.scale(-1, 1);

          // Flowing tail
          ctx.strokeStyle = horse.mane || "#FB7185";
          ctx.lineWidth = 6;
          ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(-22, -2); ctx.quadraticCurveTo(-34, 4, -30, 14); ctx.stroke();

          // Prancing legs
          ctx.strokeStyle = horse.body || "#F9A8D4";
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(-14, 8); ctx.lineTo(-20, 22);
          ctx.moveTo(14, 8);  ctx.lineTo(22, 18);
          ctx.stroke();

          // Rounded storybook pony body
          ctx.fillStyle = horse.body || "#F9A8D4";
          ctx.strokeStyle = "#5B21B6";
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.ellipse(0, 0, 24, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

          // Saddle blanket
          ctx.fillStyle = horse.saddle || "#FDE047";
          ctx.beginPath(); ctx.ellipse(-1, -6, 12, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

          // Curved neck & cute pony head
          ctx.fillStyle = horse.body || "#F9A8D4";
          ctx.beginPath();
          ctx.moveTo(12, -4);
          ctx.quadraticCurveTo(22, -26, 30, -24);
          ctx.quadraticCurveTo(36, -16, 28, -8);
          ctx.quadraticCurveTo(22, -2, 16, 6);
          ctx.closePath();
          ctx.fill(); ctx.stroke();

          // Mane & Golden Unicorn Horn!
          ctx.fillStyle = horse.mane || "#FB7185";
          ctx.beginPath(); ctx.ellipse(17, -17, 5, 9, -0.4, 0, Math.PI * 2); ctx.fill();
          if (horse.unicorn) {
            ctx.fillStyle = "#FACC15";
            ctx.strokeStyle = "#A16207";
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(25, -24); ctx.lineTo(34, -38); ctx.lineTo(30, -20); ctx.closePath(); ctx.fill(); ctx.stroke();
          }
          // Cute pony eye
          ctx.fillStyle = "#0F172A";
          ctx.beginPath(); ctx.arc(25, -18, 2.3, 0, Math.PI * 2); ctx.fill();
          ctx.restore();

          // Draw Mochi sitting right on top of the pony's saddle!!
          if (isRider) {
            drawMochiRiding(0, -34 - bob, {
              scale: 0.9,
              tilt: facingLeft ? -0.05 : 0.05,
              armsUp: car.boostTimer > 0
            });
          }

          ctx.restore();
          void hy;
        };

        renderList.push({
          y: car.y,
          draw: () => {
            const horses = (car.horses || []).map((_, idx) => ({
              idx,
              info: IG ? IG.getCarouselHorsePos(car, idx) : { x: car.x, y: car.y, bob: 0, ang: 0, facingLeft: false, horse: car.horses[idx] }
            }));
            const backHorses = horses.filter((h) => Math.sin(h.info.ang) < 0).sort((a, b) => a.info.y - b.info.y);
            const frontHorses = horses.filter((h) => Math.sin(h.info.ang) >= 0).sort((a, b) => a.info.y - b.info.y);

            // Back horses
            for (const bh of backHorses) {
              drawCarouselHorse(bh.info, bh.idx === riderIdx);
            }

            // Central Ornate Golden Music Column
            ctx.save();
            ctx.translate(car.x, car.y);
            ctx.fillStyle = "#FDE68A";
            ctx.strokeStyle = "#B45309";
            ctx.lineWidth = 4.5;
            ctx.beginPath(); ctx.roundRect(-24, -164, 48, 168, 12); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#FB7185";
            ctx.beginPath(); ctx.roundRect(-16, -144, 32, 128, 8); ctx.fill();
            ctx.fillStyle = "#FEF08A";
            ctx.font = "22px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
            ctx.fillText("🎵", 0, -82 + Math.sin(timeMs * 0.006) * 4);
            ctx.restore();

            // Front horses (so Mochi on the front pink unicorn rides cleanly in front of the center pillar!)
            for (const fh of frontHorses) {
              drawCarouselHorse(fh.info, fh.idx === riderIdx);
            }

            // Overhead Red-and-Cream Striped Carousel Canopy Tent Roof (high enough so Mochi is 100% visible!)
            ctx.save();
            ctx.translate(car.x, car.y - 156);
            // Striped cone roof
            ctx.fillStyle = "#FB7185";
            ctx.strokeStyle = "#9F1239";
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(-144, 0);
            ctx.quadraticCurveTo(-72, -62, 0, -86);
            ctx.quadraticCurveTo(72, -62, 144, 0);
            ctx.closePath();
            ctx.fill(); ctx.stroke();

            // Cream festive stripes
            ctx.fillStyle = "#FFFBEB";
            [[-86, -34], [-18, 18], [34, 86]].forEach(([x1, x2]) => {
              ctx.beginPath();
              ctx.moveTo(x1, 0);
              ctx.lineTo(0, -82);
              ctx.lineTo(x2, 0);
              ctx.closePath();
              ctx.fill();
            });
            ctx.strokeStyle = "#9F1239";
            ctx.lineWidth = 4.5;
            ctx.beginPath();
            ctx.moveTo(-144, 0);
            ctx.quadraticCurveTo(-72, -62, 0, -86);
            ctx.quadraticCurveTo(72, -62, 144, 0);
            ctx.closePath();
            ctx.stroke();

            // Scalloped golden valance trim + blinking marquee lights!
            ctx.fillStyle = "#FACC15";
            ctx.strokeStyle = "#B45309";
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.moveTo(-144, 0);
            ctx.lineTo(144, 0);
            ctx.lineTo(144, 14);
            for (let sx = 144; sx > -144; sx -= 36) {
              ctx.quadraticCurveTo(sx - 18, 28, sx - 36, 14);
            }
            ctx.closePath();
            ctx.fill(); ctx.stroke();

            for (let i = 0; i < 9; i++) {
              const bx = -128 + i * 32;
              const lit = (Math.floor(timeMs / 220) + i) % 2 === 0;
              ctx.fillStyle = lit ? "#FFFFFF" : "#F43F5E";
              ctx.beginPath(); ctx.arc(bx, 9, 4.5, 0, Math.PI * 2); ctx.fill();
            }

            // Golden spire & waving carnival flag at top
            ctx.strokeStyle = "#B45309"; ctx.lineWidth = 4.5;
            ctx.beginPath(); ctx.moveTo(0, -84); ctx.lineTo(0, -118); ctx.stroke();
            const fWave = Math.sin(timeMs * 0.008) * 5;
            ctx.fillStyle = "#38BDF8";
            ctx.strokeStyle = "#0369A1";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(0, -116);
            ctx.quadraticCurveTo(22, -120 + fWave, 40, -108 + fWave);
            ctx.lineTo(0, -96);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#FACC15";
            ctx.beginPath(); ctx.arc(0, -118, 6, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
          }
        });
      }

      // 2. Rainbow Mega Slide with Mochi climbing the ladder & zooming down the curved rainbow chute!
      if (world.rainbowSlide && inView(world.rainbowSlide.x, world.rainbowSlide.y, 280)) {
        const sl = world.rainbowSlide;
        const ridingSlide = Boolean(mochi.riding && mochi.riding.type === "slide");
        const slidePhase = ridingSlide ? mochi.riding.phase : null;

        renderList.push({
          y: sl.y + 42,
          draw: () => {
            ctx.save();
            // Ground shadow
            ctx.fillStyle = "rgba(30, 58, 40, 0.2)";
            ctx.beginPath(); ctx.ellipse(sl.x - 10, sl.y + 46, 136, 36, 0, 0, Math.PI * 2); ctx.fill();

            // Wooden Tower Support Legs & Mid-Slide Support Pillar
            ctx.strokeStyle = "#92400E";
            ctx.lineWidth = 10;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(sl.x - 118, sl.y + 38); ctx.lineTo(sl.x - 114, sl.y - 116);
            ctx.moveTo(sl.x - 76,  sl.y + 38); ctx.lineTo(sl.x - 76,  sl.y - 116);
            ctx.moveTo(sl.x - 8,   sl.y + 44); ctx.lineTo(sl.x - 8,   sl.y - 8);
            ctx.stroke();

            // Wooden Ladder Rungs on Left Tower
            ctx.strokeStyle = "#FBBF24";
            ctx.lineWidth = 6.5;
            for (let r = 0; r < 6; r++) {
              const ry = sl.y + 20 - r * 24;
              ctx.beginPath(); ctx.moveTo(sl.x - 116, ry); ctx.lineTo(sl.x - 76, ry); ctx.stroke();
            }

            // Launch Platform Deck + Cute Pastel Castle Turret Top
            ctx.fillStyle = "#FEF3C7";
            ctx.strokeStyle = "#B45309";
            ctx.lineWidth = 4.5;
            ctx.beginPath(); ctx.roundRect(sl.x - 126, sl.y - 128, 66, 20, 8); ctx.fill(); ctx.stroke();
            // Safety rail behind top deck
            ctx.strokeStyle = "#FB7185"; ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(sl.x - 120, sl.y - 128); ctx.lineTo(sl.x - 120, sl.y - 160);
            ctx.lineTo(sl.x - 66, sl.y - 160);  ctx.lineTo(sl.x - 66, sl.y - 128);
            ctx.stroke();
            // Cute star pennant on top!
            ctx.fillStyle = "#FACC15"; ctx.strokeStyle = "#B45309"; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.arc(sl.x - 120, sl.y - 166, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

            // Draw Mochi while climbing ladder or pausing on top platform!
            if (ridingSlide && (slidePhase === "climbing" || slidePhase === "top")) {
              drawMochiRiding(mochi.x, mochi.y - 10, {
                scale: 0.88,
                tilt: mochi.riding.tilt || 0,
                armsUp: slidePhase === "top"
              });
            }

            // Sweeping Curved 4-Stripe Rainbow Slide Chute!
            const p0x = sl.x - 72, p0y = sl.y - 122;
            const p1x = sl.x - 10, p1y = sl.y + 38;
            const p2x = sl.x + 110, p2y = sl.y + 42;

            // Back/outer white glossy slide trough
            ctx.lineCap = "round";
            ctx.strokeStyle = "#9F1239";
            ctx.lineWidth = 56;
            ctx.beginPath(); ctx.moveTo(p0x, p0y); ctx.quadraticCurveTo(p1x, p1y, p2x, p2y); ctx.stroke();
            ctx.strokeStyle = "#FFFFFF";
            ctx.lineWidth = 48;
            ctx.beginPath(); ctx.moveTo(p0x, p0y); ctx.quadraticCurveTo(p1x, p1y, p2x, p2y); ctx.stroke();

            // 4 Vibrant Rainbow Slide Lanes!
            const lanes = [
              { dy: -13, col: "#FB7185" },
              { dy: -4,  col: "#FACC15" },
              { dy: 5,   col: "#34D399" },
              { dy: 14,  col: "#38BDF8" }
            ];
            for (const ln of lanes) {
              ctx.strokeStyle = ln.col;
              ctx.lineWidth = 10;
              ctx.beginPath();
              ctx.moveTo(p0x, p0y + ln.dy);
              ctx.quadraticCurveTo(p1x, p1y + ln.dy, p2x, p2y + ln.dy);
              ctx.stroke();
            }

            // Draw Mochi ZOOMING down the Rainbow Slide or bouncing onto the mat!!
            if (ridingSlide && (slidePhase === "sliding" || slidePhase === "landing")) {
              drawMochiRiding(mochi.x, mochi.y - (mochi.jumpZ || 0), {
                scale: 0.9,
                tilt: mochi.riding.tilt || 0.25,
                armsUp: true
              });
            }

            // Glossy front raised slide rail (overlaps Mochi's bottom edge slightly so she sits INSIDE the chute!)
            ctx.strokeStyle = "#FFFFFF";
            ctx.lineWidth = 9;
            ctx.beginPath();
            ctx.moveTo(p0x, p0y + 22);
            ctx.quadraticCurveTo(p1x, p1y + 22, p2x, p2y + 22);
            ctx.stroke();
            ctx.strokeStyle = "#FB7185";
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.moveTo(p0x, p0y + 22);
            ctx.quadraticCurveTo(p1x, p1y + 22, p2x, p2y + 22);
            ctx.stroke();

            // Rainbow Slide Sign Badge
            ctx.fillStyle = "#FFFFFF";
            ctx.strokeStyle = "#FB7185";
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.roundRect(sl.x - 148, sl.y - 196, 114, 26, 13); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#BE123C";
            ctx.font = "900 12.5px Nunito, sans-serif";
            ctx.textAlign = "center"; ctx.textBaseline = "middle";
            ctx.fillText(sl.completed ? "🛝 Rainbow Slide ✅" : "🛝 Rainbow Slide", sl.x - 91, sl.y - 183);
            ctx.restore();
          }
        });
      }

      // 3. Starlight Ferris Wheel with Mochi sitting INSIDE a swinging gondola cabin!
      if (world.ferrisWheel && inView(world.ferrisWheel.x, world.ferrisWheel.y - 120, 340)) {
        const fw = world.ferrisWheel;
        const hubX = fw.x;
        const hubY = fw.y + (fw.hubYOffset || -158);
        const R = fw.radius || 118;
        const ridingFw = Boolean(mochi.riding && mochi.riding.type === "ferris");
        const riderCabin = ridingFw ? (mochi.riding.cabinIdx || 0) : -1;

        renderList.push({
          y: fw.y,
          draw: () => {
            ctx.save();

            // Celebration sky halo when Mochi hits the summit!
            if (fw.fireworkTimer > 0) {
              const pulse = 1 + Math.sin(timeMs * 0.015) * 0.08;
              const halo = ctx.createRadialGradient(hubX, hubY, 20, hubX, hubY, R * 1.55 * pulse);
              halo.addColorStop(0, "rgba(254, 240, 138, 0.55)");
              halo.addColorStop(0.6, "rgba(244, 114, 182, 0.25)");
              halo.addColorStop(1, "rgba(56, 189, 248, 0)");
              ctx.fillStyle = halo;
              ctx.beginPath(); ctx.arc(hubX, hubY, R * 1.55 * pulse, 0, Math.PI * 2); ctx.fill();
            }

            // Sturdy A-Frame Support Legs planted on the wooden boardwalk
            ctx.strokeStyle = "#0369A1";
            ctx.lineWidth = 14;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(hubX, hubY); ctx.lineTo(fw.x - 86, fw.y + 16);
            ctx.moveTo(hubX, hubY); ctx.lineTo(fw.x + 86, fw.y + 16);
            ctx.stroke();
            ctx.strokeStyle = "#7DD3FC";
            ctx.lineWidth = 7;
            ctx.beginPath();
            ctx.moveTo(hubX, hubY); ctx.lineTo(fw.x - 86, fw.y + 16);
            ctx.moveTo(hubX, hubY); ctx.lineTo(fw.x + 86, fw.y + 16);
            ctx.stroke();

            // Rotating Spokes & Concentric Starlight Wheel Rims
            const count = fw.cabins || 6;
            for (let i = 0; i < count; i++) {
              const p = IG ? IG.getFerrisCabinPos(fw, i) : { pinX: hubX, pinY: hubY };
              ctx.strokeStyle = "#FFFFFF";
              ctx.lineWidth = 5;
              ctx.beginPath(); ctx.moveTo(hubX, hubY); ctx.lineTo(p.pinX, p.pinY); ctx.stroke();
              ctx.strokeStyle = "#38BDF8";
              ctx.lineWidth = 2.5;
              ctx.beginPath(); ctx.moveTo(hubX, hubY); ctx.lineTo(p.pinX, p.pinY); ctx.stroke();
            }

            ctx.strokeStyle = "#0284C7";
            ctx.lineWidth = 11;
            ctx.beginPath(); ctx.arc(hubX, hubY, R, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = "#FFFFFF";
            ctx.lineWidth = 6;
            ctx.beginPath(); ctx.arc(hubX, hubY, R, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = "rgba(254, 240, 138, 0.85)";
            ctx.lineWidth = 3.5;
            ctx.beginPath(); ctx.arc(hubX, hubY, R * 0.72, 0, Math.PI * 2); ctx.stroke();

            // Blinking golden fairy lights along outer wheel rim!
            for (let b = 0; b < 18; b++) {
              const ba = (fw.angle || 0) + (Math.PI * 2 * b) / 18;
              const lit = (Math.floor(timeMs / 240) + b) % 2 === 0;
              ctx.fillStyle = lit ? "#FEF08A" : "#FDA4AF";
              ctx.beginPath();
              ctx.arc(hubX + Math.cos(ba) * R, hubY + Math.sin(ba) * R, 4.5, 0, Math.PI * 2);
              ctx.fill();
            }

            // Center Star Medallion Hub
            ctx.fillStyle = "#FACC15";
            ctx.strokeStyle = "#B45309";
            ctx.lineWidth = 4;
            ctx.beginPath(); ctx.arc(hubX, hubY, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.font = "22px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
            ctx.fillText("⭐", hubX, hubY + 1);

            // 6 Swinging Gondola Cabins (draw Mochi's cabin last so she's always prominent!)
            const order = [];
            for (let i = 0; i < count; i++) {
              if (i !== riderCabin) order.push(i);
            }
            if (riderCabin >= 0) order.push(riderCabin);

            for (const i of order) {
              const p = IG ? IG.getFerrisCabinPos(fw, i) : { pinX: hubX, pinY: hubY };
              const col = (fw.cabinColors && fw.cabinColors[i % fw.cabinColors.length]) || "#FB7185";
              const isMochiCab = i === riderCabin;
              const sway = Math.sin(timeMs * 0.004 + i) * 0.05;

              ctx.save();
              ctx.translate(p.pinX, p.pinY);
              ctx.rotate(sway);

              // Top hanger bar & cabin roof
              ctx.strokeStyle = "#475569"; ctx.lineWidth = 3.5;
              ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 8); ctx.stroke();
              ctx.fillStyle = col; ctx.strokeStyle = "#1E293B"; ctx.lineWidth = 3;
              ctx.beginPath(); ctx.roundRect(-28, 5, 56, 11, 5); ctx.fill(); ctx.stroke();

              // Cabin side window struts & back interior wall
              ctx.fillStyle = "#FFFBEB";
              ctx.fillRect(-23, 16, 46, 30);
              ctx.strokeStyle = "#334155"; ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.moveTo(-24, 16); ctx.lineTo(-26, 44);
              ctx.moveTo(24, 16);  ctx.lineTo(26, 44);
              ctx.stroke();

              // Mochi sitting happily inside the Ferris Wheel Gondola peeking out!!
              if (isMochiCab) {
                drawMochiRiding(0, 46, {
                  scale: 0.68,
                  tilt: -sway * 0.5,
                  armsUp: fw.fireworkTimer > 0
                });
              }

              // Front rounded Gondola basket shell overlapping Mochi's waist!
              ctx.fillStyle = col;
              ctx.strokeStyle = "#1E293B";
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.moveTo(-28, 42);
              ctx.lineTo(28, 42);
              ctx.quadraticCurveTo(25, 64, 0, 64);
              ctx.quadraticCurveTo(-25, 64, -28, 42);
              ctx.closePath();
              ctx.fill(); ctx.stroke();

              // Golden trim stripe on gondola front
              ctx.strokeStyle = "#FEF08A";
              ctx.lineWidth = 3;
              ctx.beginPath(); ctx.moveTo(-22, 50); ctx.lineTo(22, 50); ctx.stroke();

              ctx.restore();
            }

            ctx.restore();
          }
        });
      }

      // 4. Spinning Rainbow Teacups with Giant Smiling Teapot & Mochi sitting INSIDE the Pink Cup!
      if (world.teacupRide && inView(world.teacupRide.x, world.teacupRide.y, 200)) {
        const tc = world.teacupRide;
        const ridingTc = Boolean(mochi.riding && mochi.riding.type === "teacups");
        const riderCup = ridingTc ? (mochi.riding.cupIdx || 0) : -1;

        renderList.push({
          y: tc.y,
          draw: () => {
            const parts = [];

            // Center giant smiling Golden Teapot!
            parts.push({
              y: tc.y,
              draw: () => {
                ctx.save();
                ctx.translate(tc.x, tc.y);
                ctx.fillStyle = "rgba(76, 29, 149, 0.22)";
                ctx.beginPath(); ctx.ellipse(0, 10, 32, 13, 0, 0, Math.PI * 2); ctx.fill();
                // Curved spout & handle
                ctx.strokeStyle = "#D97706"; ctx.lineWidth = 8; ctx.lineCap = "round";
                ctx.beginPath(); ctx.moveTo(22, -16); ctx.quadraticCurveTo(44, -22, 42, -38); ctx.stroke();
                ctx.beginPath(); ctx.arc(-24, -20, 13, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
                // Glossy golden kettle body
                ctx.fillStyle = "#FACC15"; ctx.strokeStyle = "#92400E"; ctx.lineWidth = 4;
                ctx.beginPath(); ctx.ellipse(0, -18, 28, 24, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                // Lid & knob
                ctx.fillStyle = "#FB7185";
                ctx.beginPath(); ctx.ellipse(0, -39, 17, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                ctx.beginPath(); ctx.arc(0, -47, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                // Cute smiling teapot face!
                ctx.fillStyle = "#1E293B";
                ctx.beginPath(); ctx.arc(-8, -20, 3, 0, Math.PI * 2); ctx.arc(8, -20, 3, 0, Math.PI * 2); ctx.fill();
                ctx.strokeStyle = "#9F1239"; ctx.lineWidth = 2.5;
                ctx.beginPath(); ctx.arc(0, -15, 6, 0.15, Math.PI - 0.15); ctx.stroke();
                // Rising cute heart puff from spout!
                const sp = (timeMs * 0.0014) % 1;
                ctx.globalAlpha = 1 - sp;
                ctx.font = "16px sans-serif"; ctx.textAlign = "center";
                ctx.fillText("💖", 44 + Math.sin(sp * 5) * 6, -44 - sp * 32);
                ctx.globalAlpha = 1;
                ctx.restore();
              }
            });

            // 3 Spinning Porcelain Teacups!
            (tc.cups || []).forEach((cup, idx) => {
              const p = IG ? IG.getTeacupPos(tc, idx) : { x: tc.x, y: tc.y };
              const isRiderCup = idx === riderCup;
              parts.push({
                y: p.y,
                draw: () => {
                  const spinA = (tc.cupSpin || 0) + idx * 2.1;
                  const handleX = Math.cos(spinA) * 32;
                  ctx.save();
                  ctx.translate(p.x, p.y);
                  // Saucer shadow + plate
                  ctx.fillStyle = "rgba(76, 29, 149, 0.2)";
                  ctx.beginPath(); ctx.ellipse(0, 12, 36, 15, 0, 0, Math.PI * 2); ctx.fill();
                  ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = "#8B5CF6"; ctx.lineWidth = 3;
                  ctx.beginPath(); ctx.ellipse(0, 8, 34, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

                  // Rotating porcelain cup handle
                  ctx.strokeStyle = cup.color; ctx.lineWidth = 7;
                  ctx.beginPath(); ctx.arc(handleX * 0.85, -10, 11, 0, Math.PI * 2); ctx.stroke();
                  ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 2.5;
                  ctx.beginPath(); ctx.arc(handleX * 0.85, -10, 11, 0, Math.PI * 2); ctx.stroke();

                  // Back rim & pastel interior of teacup
                  ctx.fillStyle = cup.inner || "#FFF1F2";
                  ctx.strokeStyle = "#4C1D95"; ctx.lineWidth = 3.5;
                  ctx.beginPath(); ctx.ellipse(0, -18, 28, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

                  // Mochi sitting snugly INSIDE the spinning teacup!!
                  if (isRiderCup) {
                    drawMochiRiding(0, -18, {
                      scale: 0.8,
                      tilt: Math.sin(spinA) * 0.14,
                      armsUp: tc.boostTimer > 0
                    });
                  }

                  // Front rounded teacup bowl wrapping over Mochi's waist!
                  ctx.fillStyle = cup.color;
                  ctx.strokeStyle = "#4C1D95"; ctx.lineWidth = 3.5;
                  ctx.beginPath();
                  ctx.moveTo(-28, -18);
                  ctx.quadraticCurveTo(-28, 12, 0, 12);
                  ctx.quadraticCurveTo(28, 12, 28, -18);
                  ctx.quadraticCurveTo(0, -6, -28, -18);
                  ctx.closePath();
                  ctx.fill(); ctx.stroke();

                  // Decorative polka dots / trim stripe
                  ctx.fillStyle = cup.trim || "#FDE047";
                  ctx.beginPath();
                  ctx.arc(-12, -2, 4, 0, Math.PI * 2);
                  ctx.arc(0, 2, 4.5, 0, Math.PI * 2);
                  ctx.arc(12, -2, 4, 0, Math.PI * 2);
                  ctx.fill();
                  ctx.restore();
                }
              });
            });

            parts.sort((a, b) => a.y - b.y);
            for (const part of parts) part.draw();
          }
        });
      }

      // 5. Rainbow Cloud Swing with Mochi swinging high into the sky!
      if (world.cloudSwing && inView(world.cloudSwing.x, world.cloudSwing.y, 200)) {
        const sw = world.cloudSwing;
        const ridingSw = Boolean(mochi.riding && mochi.riding.type === "swing");

        renderList.push({
          y: sw.y,
          draw: () => {
            const pos = IG ? IG.getCloudSwingPos(sw) : { pivotX: sw.x, pivotY: sw.y - 108, seatX: sw.x, seatY: sw.y - 16, theta: 0 };
            ctx.save();
            // Ground shadow beneath swinging seat
            ctx.fillStyle = "rgba(20, 60, 30, 0.2)";
            ctx.beginPath(); ctx.ellipse(pos.seatX, sw.y + 12, 34, 11, 0, 0, Math.PI * 2); ctx.fill();

            // Sturdy Pastel A-frame Swing Posts
            ctx.strokeStyle = "#0284C7";
            ctx.lineWidth = 10;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(sw.x - 82, sw.y + 12); ctx.lineTo(sw.x - 62, sw.y - 108);
            ctx.moveTo(sw.x + 82, sw.y + 12); ctx.lineTo(sw.x + 62, sw.y - 108);
            ctx.stroke();

            // Rainbow top crossbar!
            ctx.strokeStyle = "#FB7185"; ctx.lineWidth = 11;
            ctx.beginPath(); ctx.moveTo(sw.x - 66, sw.y - 108); ctx.lineTo(sw.x + 66, sw.y - 108); ctx.stroke();
            ctx.strokeStyle = "#FDE047"; ctx.lineWidth = 4.5;
            ctx.beginPath(); ctx.moveTo(sw.x - 62, sw.y - 108); ctx.lineTo(sw.x + 62, sw.y - 108); ctx.stroke();

            // Fluffy decorative cloud medallions on top corners!
            [-64, 64].forEach((cx) => {
              ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = "#7DD3FC"; ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.arc(sw.x + cx - 10, sw.y - 110, 12, 0, Math.PI * 2);
              ctx.arc(sw.x + cx + 10, sw.y - 110, 12, 0, Math.PI * 2);
              ctx.arc(sw.x + cx, sw.y - 118, 15, 0, Math.PI * 2);
              ctx.fill(); ctx.stroke();
            });

            // Back golden chain
            ctx.strokeStyle = "#D97706"; ctx.lineWidth = 3.8;
            ctx.beginPath();
            ctx.moveTo(pos.pivotX - 24, pos.pivotY);
            ctx.lineTo(pos.seatX - 24, pos.seatY);
            ctx.stroke();

            // Wooden Swing Seat!
            ctx.save();
            ctx.translate(pos.seatX, pos.seatY);
            ctx.rotate(-pos.theta * 0.45);
            ctx.fillStyle = "#F59E0B"; ctx.strokeStyle = "#78350F"; ctx.lineWidth = 3.5;
            ctx.beginPath(); ctx.roundRect(-32, -5, 64, 13, 6); ctx.fill(); ctx.stroke();
            ctx.restore();

            // Mochi sitting happily on the Cloud Swing!
            if (ridingSw) {
              drawMochiRiding(pos.seatX, pos.seatY - 16, {
                scale: 0.86,
                tilt: -pos.theta * 0.45,
                armsUp: Math.abs(pos.theta) > 0.62
              });
            }

            // Front golden chain
            ctx.strokeStyle = "#F59E0B"; ctx.lineWidth = 3.8;
            ctx.beginPath();
            ctx.moveTo(pos.pivotX + 24, pos.pivotY);
            ctx.lineTo(pos.seatX + 24, pos.seatY);
            ctx.stroke();

            ctx.restore();
          }
        });
      }

      // 6. Cotton Candy & Popcorn Carnival Stand!
      if (world.cottonCandyStand && inView(world.cottonCandyStand.x, world.cottonCandyStand.y, 160)) {
        const ccs = world.cottonCandyStand;
        renderList.push({
          y: ccs.y,
          draw: () => {
            const jx = ccs.shake > 0 ? Math.sin(ccs.shake * 1.9) * 5 : 0;
            const bob = Math.sin(timeMs * 0.005) * 3;
            ctx.save();
            ctx.translate(ccs.x + jx, ccs.y);
            ctx.fillStyle = "rgba(157, 23, 77, 0.2)";
            ctx.beginPath(); ctx.ellipse(0, 18, 66, 20, 0, 0, Math.PI * 2); ctx.fill();
            // Striped carnival cart counter
            ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = "#BE123C"; ctx.lineWidth = 4.5;
            ctx.beginPath(); ctx.roundRect(-54, -26, 108, 44, 12); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#FB7185";
            for (let sx = -42; sx <= 30; sx += 24) {
              ctx.fillRect(sx, -24, 12, 40);
            }
            // Side poles + striped roof awning
            ctx.strokeStyle = "#B45309"; ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(-46, -26); ctx.lineTo(-46, -74);
            ctx.moveTo(46, -26);  ctx.lineTo(46, -74);
            ctx.stroke();
            ctx.fillStyle = "#F472B6"; ctx.strokeStyle = "#9D174D"; ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(-62, -72); ctx.lineTo(-48, -98); ctx.lineTo(48, -98); ctx.lineTo(62, -72); ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath(); ctx.moveTo(-22, -72); ctx.lineTo(-16, -98); ctx.lineTo(16, -98); ctx.lineTo(22, -72); ctx.closePath(); ctx.fill();
            // Fluffy Cotton Candy & Popcorn displayed on counter!
            drawSprite(ctx, "cotton_candy", -22, -44 + bob, 40);
            drawSprite(ctx, "popcorn", 22, -44 - bob, 38);
            // Label pill
            ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = "#EC4899"; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.roundRect(-54, -124, 108, 24, 12); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#9D174D"; ctx.font = "900 12px Nunito, sans-serif";
            ctx.textAlign = "center"; ctx.textBaseline = "middle";
            ctx.fillText("🍥 Sweets & 🍿", 0, -112);
            ctx.restore();
          }
        });
      }
    }
  }

  // ==================== MAIN WORLD RENDER ====================
  function renderWorld(ctx, vw, vh, state, timeMs) {
    if (state.mode === "sea" && window.MochiSeaVoyage) {
      window.MochiSeaVoyage.renderSea(ctx, vw, vh, state, timeMs);
      return;
    }

    const { world, mochi, cam, outfit, weather, particles, tapRing } = state;
    const isNight = weather === "night";
    const isRain = weather === "rainy";
    const isHotSun = state.activeQuest?.type === "hot_sun";
    const needShelterVisual = (isRain && outfit.hand !== "umbrella") || (isHotSun && outfit.head !== "hat" && outfit.hand !== "umbrella");

    const waterColor = world.palette?.water || (world.isMystery && world.theme ? world.theme.water : "#35B6E6");
    const sandColor = world.palette?.sand || (world.isMystery && world.theme ? world.theme.sand : "#FFE49C");
    const groundColor = world.palette?.ground || (world.isMystery && world.theme ? world.theme.ground : (isRain ? "#73C476" : "#8DE477"));

    const zoom = state.camZoom || 1;
    ctx.fillStyle = waterColor;
    ctx.fillRect(0, 0, vw, vh);

    ctx.save();
    ctx.translate(vw / 2, vh / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-cam.x, -cam.y);

    const halfViewW = (vw / 2) / zoom;
    const halfViewH = (vh / 2) / zoom;
    const viewLeft = cam.x - halfViewW - 260;
    const viewRight = cam.x + halfViewW + 260;
    const viewTop = cam.y - halfViewH - 260;
    const viewBottom = cam.y + halfViewH + 260;
    const inView = (x, y, pad = 0) =>
      x >= viewLeft - pad && x <= viewRight + pad && y >= viewTop - pad && y <= viewBottom + pad;

    // Ocean Ripples
    ctx.strokeStyle = "rgba(210, 246, 255, 0.45)";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    for (let wx = Math.floor(viewLeft / 300) * 300; wx < viewRight; wx += 300) {
      for (let wy = Math.floor(viewTop / 260) * 260; wy < viewBottom; wy += 260) {
        if (!GEN.isOnLand(world, wx, wy, -60)) {
          const shift = Math.sin(timeMs * 0.002 + wx * 0.01) * 12;
          ctx.beginPath();
          ctx.moveTo(wx + shift, wy);
          ctx.quadraticCurveTo(wx + 22 + shift, wy - 7, wx + 44 + shift, wy);
          ctx.stroke();
        }
      }
    }

    // Island Shoreline & Meadow
    traceIslandPath(ctx, world, 42);
    ctx.fillStyle = "rgba(205, 247, 255, 0.65)";
    ctx.fill();

    traceIslandPath(ctx, world, 0);
    ctx.fillStyle = sandColor;
    ctx.fill();
    ctx.lineWidth = 8; ctx.strokeStyle = "#F2BF65"; ctx.stroke();

    traceIslandPath(ctx, world, -205);
    ctx.fillStyle = groundColor;
    ctx.fill();

    if (!world.isMystery && !world.isFeatureIsland) {
      // NE Frosty Snow Hill Patch
      ctx.fillStyle = "#EFF8FF"; ctx.strokeStyle = "#BAE6FD"; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.ellipse(2920, 780, 560, 420, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // North Woods Emerald Patch
      ctx.fillStyle = "rgba(46, 160, 78, 0.28)";
      ctx.beginPath(); ctx.ellipse(1820, 760, 620, 360, 0, 0, Math.PI * 2); ctx.fill();

      // Clear Connecting Cobblestone Roads!
      ctx.strokeStyle = "#F7D9A8";
      ctx.lineWidth = 82;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(820, 1600); ctx.lineTo(1900, 1560); ctx.lineTo(2960, 1600);
      ctx.moveTo(1880, 760); ctx.lineTo(1900, 1560); ctx.lineTo(1900, 2520);
      ctx.moveTo(1880, 820); ctx.lineTo(2880, 850);
      ctx.moveTo(1380, 2240); ctx.quadraticCurveTo(1900, 2400, 2520, 2220);
      ctx.stroke();

      // Village Central Plaza
      ctx.fillStyle = "#FCE7C6"; ctx.strokeStyle = "#E8BE8B"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(1900, 1550, 360, 230, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Sparkling Stream & 3 Bridges
      ctx.strokeStyle = "#38BDF8"; ctx.lineWidth = 94;
      ctx.beginPath();
      for (let ry = 420; ry <= 2720; ry += 100) {
        const rx = 2410 + Math.sin(ry / 420) * 70;
        if (ry === 420) ctx.moveTo(rx, ry);
        else ctx.lineTo(rx, ry);
      }
      ctx.stroke();

      for (const b of world.bridges || []) {
        if (!inView(b.x, b.y, 120)) continue;
        ctx.fillStyle = "#D99455"; ctx.strokeStyle = "#7C471E"; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.roundRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, 12); ctx.fill(); ctx.stroke();
      }
    }

    if (world.isFeatureIsland) {
      drawFeatureIslandGround(ctx, world, timeMs, inView);
    }

    // Duck Pond in North Woods (with circling ducklings & hopping lily-pad frog!)
    if (world.duckPond && inView(world.duckPond.x, world.duckPond.y, 200)) {
      const dp = world.duckPond;
      ctx.save();
      ctx.fillStyle = "#38BDF8"; ctx.strokeStyle = "#BAE6FD"; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.ellipse(dp.x, dp.y, dp.rx, dp.ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Shimmering water ripples
      ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
      ctx.lineWidth = 3;
      const rShift = (timeMs * 0.001) % 1;
      ctx.beginPath(); ctx.ellipse(dp.x, dp.y, 46 + rShift * 36, 22 + rShift * 18, 0, 0, Math.PI * 2); ctx.stroke();
      // Lily pads
      ctx.fillStyle = "#4ADE80";
      ctx.beginPath(); ctx.arc(dp.x - 54, dp.y + 18, 19, 0.2, Math.PI * 1.9); ctx.fill();
      ctx.beginPath(); ctx.arc(dp.x + 60, dp.y - 18, 16, 0.4, Math.PI * 2.1); ctx.fill();
      // Hopping frog on left lily pad!
      const fHop = dp.frogHop > 0 ? Math.sin((dp.frogHop / 32) * Math.PI) * 32 : Math.abs(Math.sin(timeMs * 0.004)) * 4;
      ctx.font = "22px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("🐸", dp.x - 54, dp.y + 10 - fHop);
      // 2 little yellow ducklings swimming in gentle circle!
      for (let d = 0; d < 2; d++) {
        const da = timeMs * 0.0015 + d * Math.PI;
        const dx = dp.x + Math.cos(da) * 68;
        const dy = dp.y + Math.sin(da) * 34;
        ctx.font = "20px sans-serif";
        ctx.fillText("🐥", dx, dy);
      }
      ctx.restore();
    }

    // Ice Rink
    if (world.iceRink && inView(world.iceRink.x, world.iceRink.y, 320)) {
      const ir = world.iceRink;
      ctx.fillStyle = "#BAE6FD"; ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.ellipse(ir.x, ir.y, ir.rx, ir.ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // Shelter Cozy Dry/Shade Floor Rings!
    if (world.shelters) {
      for (const s of world.shelters) {
        if (!inView(s.x, s.y, 140)) continue;
        ctx.fillStyle = needShelterVisual ? "rgba(254, 240, 138, 0.42)" : "rgba(255, 248, 232, 0.45)";
        ctx.strokeStyle = needShelterVisual ? "#F59E0B" : "#E7C69C";
        ctx.lineWidth = needShelterVisual ? 4 : 2.5;
        ctx.setLineDash([10, 8]);
        ctx.beginPath(); ctx.ellipse(s.x, s.y + 10, s.r, s.r * 0.62, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // Ambient Wildflowers
    for (const d of world.decor || []) {
      if (!inView(d.x, d.y, 20)) continue;
      ctx.fillStyle = d.color; ctx.beginPath(); ctx.arc(d.x, d.y, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#FDE047"; ctx.beginPath(); ctx.arc(d.x, d.y, 2.2, 0, Math.PI * 2); ctx.fill();
    }

    // Rain Puddles
    for (const p of world.puddles || []) {
      if (!isRain && !p.alwaysWet) continue;
      if (!inView(p.x, p.y, 60)) continue;
      ctx.fillStyle = "rgba(56, 189, 248, 0.6)"; ctx.strokeStyle = "#BAE6FD"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r, p.r * 0.54, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // 8-Key Rainbow Piano & Soccer Pitch
    if (world.piano && inView(world.piano.x, world.piano.y, 260)) {
      const pn = world.piano;
      const keyColors = ["#FF4D6D", "#FF9F43", "#FACC15", "#4ADE80", "#2DD4BF", "#38BDF8", "#818CF8", "#EC4899"];
      ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = "#4C1D95"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(pn.x - pn.w / 2 - 8, pn.y - pn.h / 2 - 8, pn.w + 16, pn.h + 16, 16); ctx.fill(); ctx.stroke();
      const kw = pn.w / 8;
      for (let k = 0; k < 8; k++) {
        const kx = pn.x - pn.w / 2 + k * kw;
        const active = pn.activeKey === k && pn.activeTimer > 0;
        ctx.fillStyle = keyColors[k];
        ctx.beginPath(); ctx.roundRect(kx + 3, pn.y - pn.h / 2 + (active ? -4 : 0), kw - 6, pn.h, 7); ctx.fill();
      }
    }

    if (world.soccer && inView(world.soccer.goalX, world.soccer.goalY, 400)) {
      const sc = world.soccer;
      ctx.strokeStyle = "rgba(255,255,255,0.72)"; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.roundRect(sc.goalX - 460, sc.goalY - 145, 500, 290, 18); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.48)"; ctx.strokeStyle = "#FB7185"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.roundRect(sc.goalX - 16, sc.goalY - 78, 58, 156, 10); ctx.fill(); ctx.stroke();
    }

    // Fishing & Mystery Sailboat Piers
    if (world.piers) {
      const fp = world.piers.fish;
      if (fp && inView(fp.x, fp.y, 290)) {
        const drawFishSilhouette = (fx, fy, heading, alpha, wagSpeed = 0.012, scale = 1) => {
          const tailWag = Math.sin(timeMs * wagSpeed + fx * 0.05) * 4.5;
          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate(heading);
          ctx.scale(scale, scale);
          ctx.fillStyle = `rgba(12, 74, 110, ${alpha})`;
          // Fish body
          ctx.beginPath();
          ctx.ellipse(2, 0, 15, 7.2, 0, 0, Math.PI * 2);
          ctx.fill();
          // Wagging tail fin
          ctx.beginPath();
          ctx.moveTo(-10, 0);
          ctx.lineTo(-22, -7 + tailWag);
          ctx.lineTo(-22, 7 + tailWag);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        };

        // Swimming fish shadows in the open water right off the fishing pier
        for (const fs of fp.fishShadows || []) {
          const fx = fs.x != null ? fs.x : fp.x + Math.cos(fs.angle) * fs.dist;
          const fy = fs.y != null ? fs.y : fp.y + fp.h / 2 + 82 + Math.sin(fs.angle) * (fs.dist * 0.38);
          const heading = fs.heading != null ? fs.heading : fs.angle + Math.PI / 2;
          drawFishSilhouette(fx, fy, heading, 0.36, 0.013, 1);
        }

        // Escaping fish shadow zooming rapidly away on a missed catch!
        if (state.fishing && state.fishing.pier === fp && state.fishing.escapeFish) {
          const ef = state.fishing.escapeFish;
          drawFishSilhouette(ef.x, ef.y, Math.atan2(ef.vy, ef.vx), Math.max(0, ef.alpha * 0.55), 0.045, 1.12);
        }

        // Handcrafted wooden plank fishing pier
        const px = fp.x - fp.w / 2;
        const py = fp.y - fp.h / 2;
        ctx.fillStyle = "rgba(14, 75, 115, 0.24)";
        ctx.beginPath(); ctx.roundRect(px + 6, py + 10, fp.w, fp.h, 12); ctx.fill();

        ctx.fillStyle = "#D99B66"; ctx.strokeStyle = "#7F4A1E"; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.roundRect(px, py, fp.w, fp.h, 12); ctx.fill(); ctx.stroke();

        // Wooden plank seams
        ctx.strokeStyle = "rgba(127, 74, 30, 0.35)";
        ctx.lineWidth = 2.5;
        for (let ly = py + 24; ly < py + fp.h - 14; ly += 22) {
          ctx.beginPath();
          ctx.moveTo(px + 6, ly);
          ctx.lineTo(px + fp.w - 6, ly);
          ctx.stroke();
        }

        // Pier corner posts
        ctx.fillStyle = "#9A5B25"; ctx.strokeStyle = "#5C2D0C"; ctx.lineWidth = 3;
        [[px + 8, py + 10], [px + fp.w - 8, py + 10], [px + 8, py + fp.h - 10], [px + fp.w - 8, py + fp.h - 10]].forEach(([cx, cy]) => {
          ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });

        // Cute fishing spot icon near edge of pier (when not actively fishing)
        if (!state.fishing || state.fishing.pier !== fp) {
          ctx.font = "22px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("🎣", fp.x - fp.w * 0.26, fp.y + fp.h / 2 - 26);
        }
      }

      const sp = world.piers.sail;
      if (sp && inView(sp.x, sp.y, 260)) {
        ctx.fillStyle = "#D99B66"; ctx.strokeStyle = "#7F4A1E"; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.roundRect(sp.x - sp.w / 2, sp.y - sp.h / 2, sp.w, sp.h, 12); ctx.fill(); ctx.stroke();
        const boatBob = Math.sin(timeMs * 0.004) * 5;
        const bx = sp.x + 88;
        const by = sp.y + 56 + boatBob;
        ctx.fillStyle = "#B45309"; ctx.strokeStyle = "#5C2D0C"; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(bx - 48, by); ctx.lineTo(bx + 48, by); ctx.lineTo(bx + 34, by + 24); ctx.lineTo(bx - 34, by + 24); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#78350F"; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by - 68); ctx.stroke();
        ctx.fillStyle = sp.isReturnDock ? "#7DD3FC" : "#FB7185";
        ctx.beginPath(); ctx.moveTo(bx + 3, by - 65); ctx.lineTo(bx + 42, by - 20); ctx.lineTo(bx + 3, by - 12); ctx.closePath(); ctx.fill();
      }
    }

    // Starlight Paw Plates
    for (const rp of world.ruinPlates || []) {
      if (!inView(rp.x, rp.y, 110)) continue;
      ctx.fillStyle = rp.activated ? "#4ADE80" : rp.color;
      ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(rp.x, rp.y, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.font = "20px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("🐾", rp.x, rp.y);
    }

    // ===== GLOWING GOLDEN PAW-PRINT QUEST TRAIL ON GROUND! =====
    if (state.questTarget && Math.hypot(state.questTarget.x - mochi.x, state.questTarget.y - mochi.y) > 95) {
      const qdx = state.questTarget.x - mochi.x;
      const qdy = state.questTarget.y - mochi.y;
      const qDist = Math.hypot(qdx, qdy);
      const stepCount = Math.min(7, Math.max(2, Math.floor(qDist / 90)));
      const animShift = (timeMs * 0.0025) % 1;

      for (let i = 1; i <= stepCount; i++) {
        const t = Math.min(0.94, (i - 0.5 + animShift * 0.5) / stepCount);
        const px = mochi.x + qdx * t;
        const py = mochi.y + qdy * t;
        if (!inView(px, py, 40)) continue;
        const pulse = 0.85 + Math.sin(timeMs * 0.008 - i * 0.7) * 0.18;
        ctx.save();
        ctx.translate(px, py);
        ctx.scale(pulse, pulse);
        ctx.fillStyle = "rgba(254, 240, 138, 0.82)";
        ctx.strokeStyle = "#F59E0B";
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.font = "15px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("🐾", 0, 1);
        ctx.restore();
      }

      // Target Spotlight Halo!
      if (inView(state.questTarget.x, state.questTarget.y, 120)) {
        const hR = 46 + Math.sin(timeMs * 0.008) * 6;
        ctx.strokeStyle = "#FBBF24";
        ctx.fillStyle = "rgba(254, 240, 138, 0.28)";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(state.questTarget.x, state.questTarget.y + 10, hR, hR * 0.58, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }
    }

    // Tap-to-walk ring
    if (tapRing && tapRing.life > 0) {
      ctx.save();
      ctx.strokeStyle = `rgba(56, 189, 248, ${tapRing.life})`;
      ctx.fillStyle = `rgba(255, 255, 255, ${tapRing.life * 0.45})`;
      ctx.lineWidth = 4;
      const rScale = 1.35 - tapRing.life * 0.4;
      ctx.beginPath(); ctx.ellipse(tapRing.x, tapRing.y, 26 * rScale, 14 * rScale, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // Cozy Cottage Indoor Floor
    let insideCottage = false;
    if (world.cottage) {
      const c = world.cottage;
      insideCottage = Math.abs(mochi.x - c.x) < c.w / 2 + 16 && Math.abs(mochi.y - c.y) < c.h / 2 + 20;
      if (inView(c.x, c.y, 250)) {
        ctx.fillStyle = "#F5CFA0";
        ctx.strokeStyle = needShelterVisual ? "#0284C7" : "#B85D28";
        ctx.lineWidth = 8;
        ctx.beginPath(); ctx.roundRect(c.x - c.w / 2, c.y - c.h / 2, c.w, c.h, 18); ctx.fill(); ctx.stroke();

        ctx.fillStyle = "#FBCFE8"; ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(c.x, c.y + 15, 88, 44, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        ctx.fillStyle = "#A78BFA"; ctx.strokeStyle = "#5B21B6"; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.roundRect(c.bed.x - 34, c.bed.y - 42, 68, 84, 14); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#FFF"; ctx.beginPath(); ctx.roundRect(c.bed.x - 24, c.bed.y - 34, 48, 22, 8); ctx.fill();

        ctx.fillStyle = "#FBBF24"; ctx.strokeStyle = "#92400E"; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.roundRect(c.wardrobe.x - 32, c.wardrobe.y - 42, 64, 78, 12); ctx.fill(); ctx.stroke();
        ctx.font = "24px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("👗", c.wardrobe.x, c.wardrobe.y - 4);
      }
    }

    // ==================== Y-SORTED 2.5D LANDMARKS & ACTORS ====================
    const renderList = [];

    // Village Doghouse (puppy pops out with hearts when knocked!)
    if (world.doghouse && inView(world.doghouse.x, world.doghouse.y, 100)) {
      const dh = world.doghouse;
      renderList.push({
        y: dh.y,
        draw: () => {
          ctx.save();
          ctx.translate(dh.x, dh.y);
          ctx.fillStyle = "#FEF3C7"; ctx.strokeStyle = "#B45309"; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.roundRect(-36, -24, 72, 48, 10); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#EF4444"; ctx.strokeStyle = "#991B1B";
          ctx.beginPath(); ctx.moveTo(-46, -20); ctx.lineTo(0, -58); ctx.lineTo(46, -20); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#451A03";
          ctx.beginPath(); ctx.arc(0, 10, 16, Math.PI, 0); ctx.lineTo(16, 24); ctx.lineTo(-16, 24); ctx.closePath(); ctx.fill();
          ctx.font = "18px sans-serif"; ctx.textAlign = "center"; ctx.fillText("🦴", 0, -30);
          if (dh.pupPopTimer > 0) {
            const hop = Math.abs(Math.sin(timeMs * 0.018)) * 7;
            drawSprite(ctx, "dog", 0, 10 - hop, 36);
            ctx.font = "18px sans-serif";
            ctx.fillText("❤️", 20, -14 - hop);
          }
          ctx.restore();
        }
      });
    }

    // 3 Umbrella Stands!
    if (world.umbrellaStands) {
      for (const us of world.umbrellaStands) {
        if (!inView(us.x, us.y, 90)) continue;
        renderList.push({
          y: us.y,
          draw: () => {
            ctx.save();
            ctx.translate(us.x, us.y);
            ctx.fillStyle = "#FDBA74"; ctx.strokeStyle = "#9A3412"; ctx.lineWidth = 3.5;
            ctx.beginPath(); ctx.roundRect(-18, -14, 36, 30, 8); ctx.fill(); ctx.stroke();
            if (us.hasUmbrella) {
              const bob = isRain ? Math.sin(timeMs * 0.01) * 4 : 0;
              drawSprite(ctx, "umbrella", 0, -28 + bob, 48);
            }
            ctx.restore();
          }
        });
      }
    }

    // West Dairy Milk Barn
    if (world.milkBarn && inView(world.milkBarn.x, world.milkBarn.y, 140)) {
      const mb = world.milkBarn;
      renderList.push({
        y: mb.y,
        draw: () => {
          ctx.save();
          ctx.translate(mb.x, mb.y);
          ctx.fillStyle = "#EF4444"; ctx.strokeStyle = "#7F1D1D"; ctx.lineWidth = 4.5;
          ctx.beginPath(); ctx.roundRect(-64, -52, 128, 76, 12); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#B91C1C";
          ctx.beginPath(); ctx.moveTo(-76, -48); ctx.lineTo(0, -104); ctx.lineTo(76, -48); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 4;
          ctx.strokeRect(-24, -22, 48, 44);
          drawSprite(ctx, "milk", 0, -68, 38);
          ctx.restore();
        }
      });
    }

    // South Mint-Striped Ice-Cream Cart!
    if (world.iceCreamCart && inView(world.iceCreamCart.x, world.iceCreamCart.y, 120)) {
      const ic = world.iceCreamCart;
      renderList.push({
        y: ic.y,
        draw: () => {
          ctx.save();
          ctx.translate(ic.x, ic.y);
          ctx.fillStyle = "#FFFDF7"; ctx.strokeStyle = "#0D9488"; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.roundRect(-48, -24, 96, 46, 12); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#5EEAD4";
          ctx.beginPath(); ctx.arc(0, -56, 52, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
          drawSprite(ctx, "icecream", 0, -2, 40);
          ctx.restore();
        }
      });
    }

    // South Striped Lighthouse (interactive glowing golden / rainbow rotating beam!)
    if (world.lighthouse && inView(world.lighthouse.x, world.lighthouse.y, 320)) {
      const lh = world.lighthouse;
      renderList.push({
        y: lh.y,
        draw: () => {
          ctx.save();
          ctx.translate(lh.x, lh.y);
          // Rotating glowing beam when switched ON!
          if (lh.beamMode > 0) {
            const ang = lh.beamAngle || timeMs * 0.0018;
            ctx.save();
            ctx.translate(0, -122);
            const beamColors = lh.beamMode === 2
              ? ["rgba(251, 113, 133, 0.34)", "rgba(250, 204, 21, 0.34)", "rgba(56, 189, 248, 0.34)"]
              : ["rgba(254, 240, 138, 0.42)", "rgba(254, 240, 138, 0.32)"];
            beamColors.forEach((col, idx) => {
              ctx.save();
              ctx.rotate(ang + idx * (Math.PI * 2 / beamColors.length));
              ctx.fillStyle = col;
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.lineTo(290, -56);
              ctx.lineTo(290, 56);
              ctx.closePath();
              ctx.fill();
              ctx.restore();
            });
            // Warm glowing lantern halo
            const halo = ctx.createRadialGradient(0, 0, 8, 0, 0, 54);
            halo.addColorStop(0, "rgba(254, 249, 195, 0.9)");
            halo.addColorStop(1, "rgba(254, 249, 195, 0)");
            ctx.fillStyle = halo;
            ctx.beginPath(); ctx.arc(0, 0, 54, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
          }
          ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = "#991B1B"; ctx.lineWidth = 4.5;
          ctx.beginPath(); ctx.moveTo(-32, 24); ctx.lineTo(-20, -110); ctx.lineTo(20, -110); ctx.lineTo(32, 24); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#EF4444";
          ctx.fillRect(-25, -72, 50, 24);
          ctx.fillRect(-28, -22, 56, 24);
          ctx.fillStyle = lh.beamMode > 0 ? "#FEF08A" : "#E0F2FE";
          ctx.strokeStyle = "#B45309";
          ctx.beginPath(); ctx.roundRect(-22, -134, 44, 24, 6); ctx.fill(); ctx.stroke();
          ctx.restore();
        }
      });
    }

    // North Giant Hollow Oak Treehouse (shakes & owl/squirrel peek out when tapped!)
    if (world.treehouse && inView(world.treehouse.x, world.treehouse.y, 160)) {
      const th = world.treehouse;
      renderList.push({
        y: th.y,
        draw: () => {
          const sx = th.shake > 0 ? Math.sin(th.shake * 1.8) * 6 : 0;
          ctx.save();
          ctx.translate(th.x + sx, th.y);
          ctx.fillStyle = "#8D5524"; ctx.strokeStyle = "#5C3409"; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.roundRect(-30, -55, 60, 82, 12); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#22C55E"; ctx.strokeStyle = "#14532D";
          ctx.beginPath(); ctx.arc(0, -108, 72, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // Cozy treehouse cabin in canopy!
          ctx.fillStyle = "#FDE68A"; ctx.strokeStyle = "#92400E"; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.roundRect(-34, -124, 68, 48, 10); ctx.fill(); ctx.stroke();
          // Cabin window (lights up & owl peeks out when tapped!)
          ctx.fillStyle = th.peekTimer > 0 ? "#FEF08A" : "#38BDF8";
          ctx.strokeStyle = "#78350F"; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(0, -100, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          if (th.peekTimer > 0) {
            const pop = Math.sin(timeMs * 0.015) * 3;
            ctx.font = "22px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
            ctx.fillText("🦉", 0, -100 + pop);
            ctx.font = "18px sans-serif";
            ctx.fillText("🐿️", 36, -126 - pop);
          }
          ctx.fillStyle = "#FB7185";
          ctx.beginPath(); ctx.moveTo(-42, -122); ctx.lineTo(0, -152); ctx.lineTo(42, -122); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
        }
      });
    }

    // Post-Rain GIANT RAINBOW ARCH & Treasure Gift!
    if (world.rainbow && !world.rainbow.opened && inView(world.rainbow.x, world.rainbow.y, 240)) {
      const rb = world.rainbow;
      renderList.push({
        y: rb.y,
        draw: () => {
          ctx.save();
          ctx.translate(rb.x, rb.y);
          const colors = ["#FF4D6D", "#FF9F43", "#FACC15", "#4ADE80", "#38BDF8", "#A78BFA"];
          colors.forEach((col, idx) => {
            ctx.strokeStyle = col;
            ctx.lineWidth = 8;
            ctx.globalAlpha = 0.82;
            ctx.beginPath();
            ctx.arc(-95, 0, 115 - idx * 8, Math.PI, 0);
            ctx.stroke();
          });
          ctx.globalAlpha = 1;
          const bob = Math.sin(timeMs * 0.008) * 5;
          ctx.font = "44px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText("🎁", 18, -10 + bob);
          ctx.restore();
        }
      });
    }

    // Tumbling Windy Sun Hat!
    if (world.flyingHat && inView(world.flyingHat.x, world.flyingHat.y, 90)) {
      const fh = world.flyingHat;
      renderList.push({
        y: fh.y,
        draw: () => {
          const hop = Math.abs(Math.sin(timeMs * 0.01)) * 18;
          ctx.save();
          ctx.translate(fh.x, fh.y - hop);
          ctx.rotate(Math.sin(timeMs * 0.012) * 0.35);
          drawSprite(ctx, "hat", 0, 0, 52);
          ctx.restore();
        }
      });
    }

    // Lost Shivering Puppy Event!
    if (world.lostPuppy && inView(world.lostPuppy.x, world.lostPuppy.y, 90)) {
      const lp = world.lostPuppy;
      renderList.push({
        y: lp.y,
        draw: () => {
          const shiv = lp.followingToHome ? 0 : Math.sin(timeMs * 0.06) * 2.5;
          drawSprite(ctx, "dog", lp.x + shiv, lp.y, 56);
          ctx.save();
          ctx.translate(lp.x, lp.y - 48);
          ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = "#FB7185"; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.roundRect(-32, -16, 64, 30, 15); ctx.fill(); ctx.stroke();
          ctx.font = "900 15px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillStyle = "#E11D48";
          ctx.fillText(lp.followingToHome ? "❤️🏡" : "😢🏠?", 0, 0);
          ctx.restore();
        }
      });
    }

    // Curated Signature Fruit Trees
    for (const t of world.trees || []) {
      if (!inView(t.x, t.y, 120)) continue;
      renderList.push({
        y: t.y,
        draw: () => {
          const sx = t.shake > 0 ? Math.sin(t.shake * 1.6) * 7 : 0;
          ctx.save();
          ctx.translate(t.x + sx, t.y);
          ctx.fillStyle = "rgba(0,0,0,0.18)";
          ctx.beginPath(); ctx.ellipse(0, 14, 48, 16, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#8D5524"; ctx.strokeStyle = "#5C3409"; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.roundRect(-14, -38, 28, 52, 6); ctx.fill(); ctx.stroke();

          if (t.style === "pine") {
            ctx.fillStyle = "#38BDF8"; ctx.strokeStyle = "#0369A1";
            ctx.beginPath(); ctx.moveTo(0, -135); ctx.lineTo(54, -32); ctx.lineTo(-54, -32); ctx.closePath(); ctx.fill(); ctx.stroke();
          } else if (t.style === "candy") {
            ctx.fillStyle = t.golden ? "#FDE047" : "#F9A8D4";
            ctx.strokeStyle = t.golden ? "#B45309" : "#DB2777";
            ctx.lineWidth = 4.5;
            ctx.beginPath();
            ctx.arc(-28, -56, 34, 0, Math.PI * 2);
            ctx.arc(28, -56, 34, 0, Math.PI * 2);
            ctx.arc(0, -82, 44, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = t.golden ? "#FEF9C3" : "#F472B6";
            ctx.beginPath(); ctx.arc(-14, -76, 20, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = t.golden ? "#FFFFFF" : "#A7F3D0";
            ctx.beginPath(); ctx.arc(20, -68, 12, 0, Math.PI * 2); ctx.fill();
          } else {
            ctx.fillStyle = t.golden ? "#FACC15" : (t.style === "oak" ? "#22C55E" : "#4ADE80");
            ctx.strokeStyle = t.golden ? "#B45309" : "#15803D"; ctx.lineWidth = 4.5;
            ctx.beginPath();
            ctx.arc(-28, -56, 34, 0, Math.PI * 2);
            ctx.arc(28, -56, 34, 0, Math.PI * 2);
            ctx.arc(0, -82, 44, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
          }
          const spots = [[-22, -62], [22, -58], [0, -90]];
          for (let f = 0; f < t.fruitsLeft; f++) {
            drawSprite(ctx, t.kind, spots[f][0], spots[f][1], 30);
          }
          ctx.restore();
        }
      });
    }

    // Hiding Spots
    for (const h of world.hidingSpots || []) {
      if (!inView(h.x, h.y, 100)) continue;
      renderList.push({
        y: h.y,
        draw: () => {
          const wig = !h.revealed ? Math.sin(timeMs * 0.005 + h.rustlePhase) * 3 : 0;
          ctx.save();
          ctx.translate(h.x + wig, h.y);
          if (!h.revealed) {
            const bob = Math.sin(timeMs * 0.006 + h.rustlePhase) * 4;
            drawSprite(ctx, h.contentId, 18, -34 + bob, 32, h.contentKind === "distractor");
          }
          if (h.style === "tent") {
            ctx.fillStyle = h.revealed ? "rgba(56,189,248,0.45)" : "#38BDF8"; ctx.strokeStyle = "#0369A1"; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(0, -56); ctx.lineTo(46, 12); ctx.lineTo(-46, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
          } else if (h.style === "snowman") {
            ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = "#7DD3FC"; ctx.lineWidth = 3.5;
            ctx.beginPath(); ctx.arc(0, -6, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.arc(0, -38, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          } else if (h.style === "barrel") {
            ctx.fillStyle = "#D97706"; ctx.strokeStyle = "#78350F"; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.roundRect(-24, -36, 48, 48, 10); ctx.fill(); ctx.stroke();
          } else {
            ctx.fillStyle = h.revealed ? "rgba(34, 197, 94, 0.45)" : "#22C55E"; ctx.strokeStyle = "#15803D"; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.arc(-20, -4, 24, 0, Math.PI * 2); ctx.arc(20, -4, 24, 0, Math.PI * 2); ctx.arc(0, -20, 28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }
          ctx.restore();
        }
      });
    }

    // Mushrooms, Chests, Ruin Chests, Sandcastles, Wok, Bell, Ground Drops, Soccer Ball
    for (const m of world.mushrooms || []) {
      if (!inView(m.x, m.y, 80)) continue;
      renderList.push({
        y: m.y,
        draw: () => {
          const sy = m.boingAnim > 0 ? 1 + Math.sin(m.boingAnim * 0.8) * 0.25 : 1;
          ctx.save(); ctx.translate(m.x, m.y); ctx.scale(2 - sy, sy);
          ctx.fillStyle = "#FEF3C7"; ctx.strokeStyle = "#92400E"; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.roundRect(-12, -18, 24, 26, 6); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#FB7185"; ctx.strokeStyle = "#9F1239";
          ctx.beginPath(); ctx.ellipse(0, -22, 32, 18, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
        }
      });
    }

    for (const ch of world.chests || []) {
      if (ch.opened || !inView(ch.x, ch.y, 80)) continue;
      renderList.push({
        y: ch.y,
        draw: () => {
          ctx.save(); ctx.translate(ch.x, ch.y);
          ctx.fillStyle = "#F59E0B"; ctx.strokeStyle = "#78350F"; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.roundRect(-22, -18, 44, 28, 8); ctx.fill(); ctx.stroke();
          drawSprite(ctx, ch.rewardId, 0, -24, 30);
          ctx.restore();
        }
      });
    }

    for (const rp of world.ruinPlates || []) {
      if (rp.opened || !inView(rp.chestX, rp.chestY, 90)) continue;
      renderList.push({
        y: rp.chestY,
        draw: () => {
          ctx.save(); ctx.translate(rp.chestX, rp.chestY);
          ctx.fillStyle = rp.activated ? "#FACC15" : "#94A3B8";
          ctx.strokeStyle = rp.activated ? "#92400E" : "#475569"; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.roundRect(-26, -24, 52, 36, 10); ctx.fill(); ctx.stroke();
          ctx.font = "20px sans-serif"; ctx.textAlign = "center";
          ctx.fillText(rp.activated ? "✨🎁" : "🔒", 0, -4);
          ctx.restore();
        }
      });
    }

    for (const sm of world.sandMounds || []) {
      if (sm.dug || !inView(sm.x, sm.y, 80)) continue;
      renderList.push({
        y: sm.y,
        draw: () => {
          ctx.save(); ctx.translate(sm.x, sm.y);
          ctx.fillStyle = "#F59E0B"; ctx.strokeStyle = "#B45309"; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.moveTo(-28, 10); ctx.quadraticCurveTo(0, -32, 28, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.font = "20px sans-serif"; ctx.textAlign = "center"; ctx.fillText("🚩", 4, -22);
          ctx.restore();
        }
      });
    }

    if (world.wok && inView(world.wok.x, world.wok.y, 120)) {
      const wk = world.wok;
      renderList.push({
        y: wk.y,
        draw: () => {
          ctx.save(); ctx.translate(wk.x, wk.y);
          ctx.fillStyle = "#FFAE78"; ctx.strokeStyle = "#B85014"; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.roundRect(-52, -22, 104, 48, 14); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#1E293B"; ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill();
          if (wk.slots[0]) drawSprite(ctx, wk.slots[0], -10, -2, 24);
          if (wk.slots[1]) drawSprite(ctx, wk.slots[1], 10, -2, 24);
          ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = "#FF8A5B"; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.roundRect(-52, -62, 104, 28, 14); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#3B2B25"; ctx.font = "900 13px Nunito, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText(`🍳 Cook (${wk.slots.length}/2)`, 0, -48);
          ctx.restore();
        }
      });
    }

    if (world.bell && inView(world.bell.x, world.bell.y, 110)) {
      const bl = world.bell;
      renderList.push({
        y: bl.y,
        draw: () => {
          const swing = bl.ringAnim > 0 ? Math.sin(bl.ringAnim * 1.4) * 0.35 : 0;
          ctx.save(); ctx.translate(bl.x, bl.y);
          ctx.fillStyle = "#92400E";
          ctx.fillRect(-28, -66, 9, 76); ctx.fillRect(19, -66, 9, 76); ctx.fillRect(-34, -72, 68, 11);
          ctx.save(); ctx.translate(0, -60); ctx.rotate(swing);
          ctx.font = "38px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "top";
          ctx.fillText("🔔", 0, 0);
          ctx.restore(); ctx.restore();
        }
      });
    }

    for (const gd of world.groundDrops || []) {
      if (!inView(gd.x, gd.y, 60)) continue;
      renderList.push({
        y: gd.y,
        draw: () => {
          const bob = Math.sin(timeMs * 0.005 + gd.x) * 4;
          drawSprite(ctx, gd.itemId, gd.x, gd.y + bob, 42);
        }
      });
    }

    if (world.soccer && world.soccer.ball && inView(world.soccer.ball.x, world.soccer.ball.y, 70)) {
      const b = world.soccer.ball;
      renderList.push({ y: b.y, draw: () => drawSprite(ctx, "ball", b.x, b.y, 46) });
    }

    // Wandering Animal Friends
    for (const npc of world.wanderingPals || []) {
      if (npc.following || !inView(npc.x, npc.y, 100)) continue;
      renderList.push({
        y: npc.y,
        draw: () => {
          const hop = npc.hopAnim > 0 ? Math.abs(Math.sin(npc.hopAnim * 0.4)) * 14 : Math.abs(Math.sin(timeMs * 0.004 + npc.homeX)) * 3;
          drawSprite(ctx, npc.kind, npc.x, npc.y - hop, 56);
          if (npc.cravingId) {
            ctx.save(); ctx.translate(npc.x, npc.y - 52 - hop * 0.4);
            ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = "#FB7185"; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.roundRect(-30, -18, 60, 34, 16); ctx.fill(); ctx.stroke();
            drawSprite(ctx, npc.cravingId, -8, -1, 24);
            ctx.fillStyle = "#FB7185"; ctx.font = "900 18px Nunito, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
            ctx.fillText("?", 15, 0);
            ctx.restore();
          }
        }
      });
    }

    // Following Parade Friends!
    for (const f of state.followers) {
      if (!inView(f.x, f.y, 80)) continue;
      renderList.push({
        y: f.y,
        draw: () => {
          const hop = Math.abs(Math.sin(timeMs * 0.009 + f.offset)) * 6;
          drawSprite(ctx, f.kind, f.x, f.y - hop, 50);
        }
      });
    }

    if (world.car && inView(world.car.x, world.car.y, 120)) {
      renderList.push({
        y: world.car.y,
        draw: () => drawRedCar(ctx, world.car, mochi, outfit, state, timeMs, isNight)
      });
    }

    if (world.isFeatureIsland) {
      pushFeatureIslandEntities(ctx, world, mochi, outfit, state, renderList, timeMs, inView);
    }

    if ((!world.car || !world.car.occupied) && !mochi.riding) {
      renderList.push({
        y: mochi.y,
        draw: () => drawMochiActor(ctx, mochi, outfit, state, timeMs)
      });
    }

    renderList.sort((a, b) => a.y - b.y);
    for (const item of renderList) item.draw();

    // Active Fishing Overlay: Water Ripples, Fishing Rod, Taut/Slack Line, Bobber & Catch Arc!
    if (state.fishing) {
      const f = state.fishing;
      const handX = mochi.x + 15;
      const handY = mochi.y + 12;

      // 1. Water Ripples on ocean surface
      for (const rp of f.ripples) {
        ctx.save();
        ctx.strokeStyle = `rgba(255, 255, 255, ${rp.alpha * 0.85})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.5, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 2. Compute animated fishing rod tip position (clear curved angling pole extending out over ocean!)
      let tipX = handX + 26;
      let tipY = handY + 52;
      let bendY = 0;
      if (f.phase === "casting") {
        const t = Math.min(1, f.timer / f.duration);
        const ease = 1 - Math.pow(1 - t, 3);
        tipX = handX + 10 + ease * 24;
        tipY = handY - 52 + ease * 102;
        bendY = -14 * (1 - ease);
      } else if (f.phase === "waiting") {
        const nibbleDip = f.nibbleAnim > 0 ? Math.sin((f.nibbleAnim / 18) * Math.PI) * 14 : 0;
        tipX = handX + 18 + (f.targetX - mochi.x) * 0.34;
        tipY = handY + 46 + Math.sin(timeMs * 0.0045) * 3 + nibbleDip;
        bendY = 8 + nibbleDip * 0.6;
      } else if (f.phase === "biting") {
        const tug = Math.sin(timeMs * 0.075) * 6;
        tipX = handX + 18 + (f.targetX - mochi.x) * 0.42 + tug * 0.6;
        tipY = handY + 74 + Math.abs(tug);
        bendY = 28;
      } else if (f.phase === "reeling") {
        const t = Math.min(1, f.timer / f.duration);
        tipX = handX + 24 + (1 - t) * 14;
        tipY = handY + 52 - Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.65) * 98;
        bendY = f.outcome === "caught" ? 20 : 8;
      } else {
        // result
        tipX = handX + 24;
        tipY = handY - 44;
        bendY = -4;
      }

      // 3. Draw bamboo/wood fishing rod + gold reel
      const ctrlX = (handX + tipX) * 0.5 + 16;
      const ctrlY = (handY + tipY) * 0.5 - 16 + bendY;
      ctx.save();
      ctx.strokeStyle = "#6B3A14";
      ctx.lineWidth = 6.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(handX - 4, handY - 4);
      ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
      ctx.stroke();

      ctx.strokeStyle = "#D98A3C";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(handX - 2, handY - 2);
      ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
      ctx.stroke();

      // Tiny golden fishing reel near Mochi's paw
      ctx.fillStyle = "#FBBF24";
      ctx.strokeStyle = "#92400E";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(handX + 6, handY + 5, 5.5, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // 4. Fishing line & bobber/catch payload
      if (f.phase !== "result") {
        const bobFloat = f.phase === "waiting"
          ? Math.sin(timeMs * 0.0065) * 2.5 + (f.nibbleAnim > 0 ? Math.sin((f.nibbleAnim / 18) * Math.PI) * 9 : 0)
          : 0;
        const bx = f.bobberX;
        const by = f.bobberY + bobFloat;

        // Fishing line from rod tip to bobber/catch
        ctx.strokeStyle = "rgba(255, 255, 255, 0.88)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(tipX, tipY);
        if (f.phase === "waiting") {
          ctx.quadraticCurveTo((tipX + bx) * 0.5, (tipY + by) * 0.5 + 14, bx, by);
        } else {
          ctx.lineTo(bx, by);
        }
        ctx.stroke();

        if (f.phase === "reeling") {
          if (f.outcome === "caught") {
            // Leaping shiny fish flying up out of the ocean!
            ctx.save();
            ctx.translate(bx, by);
            ctx.rotate(Math.sin(f.timer * 0.55) * 0.35);
            drawSprite(ctx, "fish", 0, 0, 48);
            ctx.restore();
          } else if (f.outcome === "bubbles") {
            ctx.font = "28px sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("🫧", bx, by);
          } else {
            // Empty silver J-hook & dripping water drops (missed!)
            ctx.strokeStyle = "#E2E8F0";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(bx, by - 4);
            ctx.lineTo(bx, by + 8);
            ctx.arc(bx - 5, by + 8, 5, 0, Math.PI);
            ctx.stroke();
            ctx.fillStyle = "#BAE6FD";
            ctx.beginPath();
            ctx.arc(bx + 2, by + 18, 3, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          // Classic Red-and-White Floating Bobber (浮漂)
          const submerged = f.phase === "biting";
          ctx.save();
          ctx.translate(bx, by);

          // Tiny water foam splash around bobber when biting
          if (submerged) {
            ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(-10, -2, 6, Math.PI * 1.1, Math.PI * 1.9);
            ctx.arc(10, -2, 6, Math.PI * 1.1, Math.PI * 1.9);
            ctx.stroke();
          }

          // Bottom white half
          ctx.fillStyle = "#FFFFFF";
          ctx.strokeStyle = "#1E293B";
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(0, 0, submerged ? 7.5 : 9, 0, Math.PI);
          ctx.closePath();
          ctx.fill(); ctx.stroke();

          // Top red half
          ctx.fillStyle = "#EF4444";
          ctx.beginPath();
          ctx.arc(0, 0, submerged ? 7.5 : 9, Math.PI, Math.PI * 2);
          ctx.closePath();
          ctx.fill(); ctx.stroke();

          // Tiny yellow float antenna tip
          ctx.strokeStyle = "#FACC15";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(0, -8);
          ctx.lineTo(0, -15);
          ctx.stroke();

          // Bouncy exclamation alert badge above bobber when a fish bites!
          if (submerged) {
            const pop = 1 + Math.sin(timeMs * 0.025) * 0.14;
            ctx.save();
            ctx.translate(0, -34);
            ctx.scale(pop, pop);
            ctx.fillStyle = "#FFF1F2";
            ctx.strokeStyle = "#E11D48";
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.arc(0, 0, 17, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#E11D48";
            ctx.font = "900 22px Nunito, sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("!", 0, 1);
            ctx.restore();
          }
          ctx.restore();
        }
      }
      ctx.restore();
    }

    // Shelter Roof Canopies rendered OVER actors (fading transparent when Mochi stands underneath!)
    if (world.shelters) {
      for (const s of world.shelters) {
        if (!inView(s.x, s.y, 160)) continue;
        const under = state.currentShelter && state.currentShelter.id === s.id;
        drawShelterRoof(ctx, s, under, needShelterVisual);
      }
    }

    // Cottage Roof (fades out when Mochi walks inside!)
    if (world.cottage && inView(world.cottage.x, world.cottage.y, 280)) {
      const c = world.cottage;
      ctx.save();
      ctx.globalAlpha = insideCottage ? 0.14 : 1.0;
      ctx.fillStyle = "#FFF7EB"; ctx.strokeStyle = "#B85D28"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(c.x - c.w / 2, c.y + c.h / 2 - 44, c.w, 46, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#5C3422";
      ctx.beginPath(); ctx.roundRect(c.doorX - 28, c.y + c.h / 2 - 40, 56, 42, 14); ctx.fill();

      ctx.fillStyle = "#FB7185"; ctx.strokeStyle = "#9F1239"; ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(c.x - c.w / 2 - 22, c.y - c.h / 2 + 20);
      ctx.lineTo(c.x, c.y - c.h / 2 - 84);
      ctx.lineTo(c.x + c.w / 2 + 22, c.y - c.h / 2 + 20);
      ctx.lineTo(c.x + c.w / 2 + 16, c.y + c.h / 2 - 36);
      ctx.lineTo(c.x - c.w / 2 - 16, c.y + c.h / 2 - 36);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      if (needShelterVisual && !insideCottage) {
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = "#0284C7"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(c.doorX - 54, c.y + c.h / 2 + 6, 108, 26, 13); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#0369A1"; ctx.font = "900 13px Nunito, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("🏠 Safe Inside!", c.doorX, c.y + c.h / 2 + 19);
      }
      ctx.restore();
    }

    // Dynamic Event World-Space Layer (V4)
    if (window.MochiEventsDirector) {
      window.MochiEventsDirector.renderEventWorld(ctx, state, timeMs);
    }

    // Draw Mochi's speech & situational thought bubble OVER all roofs so it is never occluded!
    drawMochiThoughtOverlay(ctx, mochi, outfit, state, timeMs);

    // Pirate Hot/Cold Sonar Compass Ring above Mochi!
    if (world.isFeatureIsland && world.islandType === "pirate" && world._sonarInfo && world._sonarInfo.active) {
      const sn = world._sonarInfo;
      const heat = String(sn.level || sn.temp || sn.state || sn.zone || "cold").toLowerCase();
      const sColor = sn.color || (heat === "hot" ? "#EF4444" : (heat === "warm" ? "#FACC15" : "#38BDF8"));
      const speed = heat === "hot" ? 0.016 : (heat === "warm" ? 0.009 : 0.004);
      const sx = mochi.x;
      const sy = mochi.y - 118;
      ctx.save();
      ctx.translate(sx, sy);
      // Expanding sonar wave rings
      for (let rIdx = 0; rIdx < 2; rIdx++) {
        const p = (timeMs * speed * 0.25 + rIdx * 0.5) % 1;
        ctx.strokeStyle = sColor;
        ctx.globalAlpha = (1 - p) * 0.72;
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(0, 0, 20 + p * 28, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      const badgeScale = heat === "hot" ? 1 + Math.sin(timeMs * 0.02) * 0.1 : 1;
      ctx.scale(badgeScale, badgeScale);
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = sColor;
      ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.font = "22px sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("🧭", 0, 1);
      ctx.restore();
    }

    // Particles
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      if (p.symbol) {
        ctx.font = `900 ${p.size || 22}px system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText(p.symbol, p.x, p.y);
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size || 5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore();

    // ==================== GLACIER AURORA BOREALIS SKY CURTAIN ====================
    if (world.isFeatureIsland && world.islandType === "glacier") {
      const aPhase = (world.auroraPhase || 0) + timeMs * 0.0008;
      const bands = [
        { y: 68,  amp: 24, col: "rgba(52, 211, 153, 0.24)", lw: 52, freq: 0.0042, shift: 0 },
        { y: 98,  amp: 30, col: "rgba(56, 189, 248, 0.22)", lw: 42, freq: 0.0036, shift: 1.9 },
        { y: 126, amp: 20, col: "rgba(167, 139, 250, 0.18)", lw: 34, freq: 0.0051, shift: 3.7 }
      ];
      ctx.save();
      ctx.lineCap = "round";
      for (const b of bands) {
        ctx.strokeStyle = b.col;
        ctx.lineWidth = b.lw;
        ctx.beginPath();
        for (let ax = -40; ax <= vw + 40; ax += 48) {
          const ay = b.y + Math.sin(ax * b.freq + aPhase + b.shift) * b.amp;
          if (ax === -40) ctx.moveTo(ax, ay);
          else ctx.lineTo(ax, ay);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    // ==================== SCREEN-SPACE WEATHER ATMOSPHERE ====================
    if (isNight) {
      const mx = vw / 2 + (mochi.x - cam.x) * zoom;
      const my = vh / 2 + (mochi.y - cam.y) * zoom;
      const haloR = (outfit.eyes === "glasses" ? 350 : 235) * zoom;
      const nightGrad = ctx.createRadialGradient(mx, my, 50 * zoom, mx, my, haloR);
      nightGrad.addColorStop(0, "rgba(15, 23, 52, 0.05)");
      nightGrad.addColorStop(1, "rgba(15, 23, 58, 0.54)");
      ctx.fillStyle = nightGrad;
      ctx.fillRect(0, 0, vw, vh);

      for (let i = 0; i < 18; i++) {
        const fx = ((i * 197 + timeMs * 0.03) % vw);
        const fy = ((i * 131 + Math.sin(timeMs * 0.002 + i) * 50 + vh) % vh);
        ctx.fillStyle = `rgba(253, 224, 71, ${0.4 + Math.sin(timeMs * 0.006 + i) * 0.35})`;
        ctx.beginPath(); ctx.arc(fx, fy, 4, 0, Math.PI * 2); ctx.fill();
      }
    } else if (isRain) {
      // Cozy rain clouds tint + raindrops!
      ctx.fillStyle = "rgba(30, 58, 95, 0.14)";
      ctx.fillRect(0, 0, vw, vh);
      ctx.strokeStyle = "rgba(224, 242, 254, 0.72)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i < 65; i++) {
        const rx = ((i * 97 + timeMs * 0.38) % vw);
        const ry = ((i * 71 + timeMs * 0.92) % vh);
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 9, ry + 20);
      }
      ctx.stroke();
    } else if (isHotSun) {
      // Golden sunbeam glow from top-right!
      const sunGrad = ctx.createRadialGradient(vw - 80, 60, 20, vw - 80, 60, 460);
      sunGrad.addColorStop(0, "rgba(253, 224, 71, 0.42)");
      sunGrad.addColorStop(1, "rgba(253, 224, 71, 0)");
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, vw, vh);
    } else if (weather === "windy") {
      // Breezy swirling wind ribbons!
      ctx.strokeStyle = "rgba(255, 255, 255, 0.52)";
      ctx.lineWidth = 3;
      for (let i = 0; i < 8; i++) {
        const wx = ((i * 210 + timeMs * 0.55) % (vw + 160)) - 80;
        const wy = ((i * 120 + 90) % vh);
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.quadraticCurveTo(wx + 40, wy - 14, wx + 85, wy);
        ctx.stroke();
      }
    }

    if (window.MochiEventsDirector) {
      window.MochiEventsDirector.renderEventScreenOverlay(ctx, vw, vh, state, timeMs);
    }

    // Off-Screen Quest Compass Bubble!
    if (state.questTarget) {
      const ex = vw / 2 + (state.questTarget.x - cam.x) * zoom;
      const ey = vh / 2 + (state.questTarget.y - cam.y) * zoom;
      if (ex < 55 || ex > vw - 55 || ey < 85 || ey > vh - 76) {
        const ang = Math.atan2(ey - vh / 2, ex - vw / 2);
        const px = Math.max(58, Math.min(vw - 58, vw / 2 + Math.cos(ang) * (Math.min(vw, vh) * 0.37)));
        const py = Math.max(108, Math.min(vh - 88, vh / 2 + Math.sin(ang) * (Math.min(vw, vh) * 0.38)));
        ctx.save();
        ctx.translate(px, py);
        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = "#F59E0B";
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.font = "22px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(state.questTarget.icon || "🐾", 0, 0);
        ctx.restore();
      }
    }
  }

  // ==================== FOG-OF-WAR MINI-MAP & BIG MAP ====================
  function renderMapCanvas(mapCtx, mw, mh, state, isBigMap) {
    if ((state.mode === "sea" || (isBigMap && state.mapViewMode === "archipelago")) && window.MochiSeaVoyage) {
      window.MochiSeaVoyage.renderSeaMap(mapCtx, mw, mh, state, isBigMap);
      return;
    }

    const { world, mochi, fogGrid, fogCols } = state;
    const mapWater = world.palette?.water || (world.isMystery && world.theme ? world.theme.water : "#38BDF8");
    const mapSand = world.palette?.sand || (world.isMystery && world.theme ? world.theme.sand : "#FFE399");
    const mapGround = world.palette?.ground || (world.isMystery && world.theme ? world.theme.ground : "#89E274");

    mapCtx.clearRect(0, 0, mw, mh);
    mapCtx.fillStyle = mapWater;
    mapCtx.fillRect(0, 0, mw, mh);

    const scale = Math.min(mw / world.width, mh / world.height);
    const ox = (mw - world.width * scale) / 2;
    const oy = (mh - world.height * scale) / 2;

    mapCtx.save();
    mapCtx.translate(ox, oy);
    mapCtx.scale(scale, scale);

    traceIslandPath(mapCtx, world, 0, 56);
    mapCtx.fillStyle = mapSand; mapCtx.fill();

    traceIslandPath(mapCtx, world, -195, 56);
    mapCtx.fillStyle = mapGround; mapCtx.fill();

    if (!world.isMystery && !world.isFeatureIsland) {
      mapCtx.fillStyle = "#EFF8FF";
      mapCtx.beginPath(); mapCtx.ellipse(2920, 780, 520, 390, 0, 0, Math.PI * 2); mapCtx.fill();
      mapCtx.strokeStyle = "#38BDF8"; mapCtx.lineWidth = 90;
      mapCtx.beginPath(); mapCtx.moveTo(2410, 440); mapCtx.lineTo(2450, 2680); mapCtx.stroke();
    } else if (world.isFeatureIsland) {
      const fType = world.islandType;
      mapCtx.font = isBigMap ? "155px sans-serif" : "240px sans-serif";
      mapCtx.textAlign = "center"; mapCtx.textBaseline = "middle";
      if (fType === "volcano") {
        if (world.volcanoPool) {
          mapCtx.fillStyle = "#22D3EE";
          mapCtx.beginPath();
          mapCtx.ellipse(world.volcanoPool.x, world.volcanoPool.y, world.volcanoPool.rx, world.volcanoPool.ry, 0, 0, Math.PI * 2);
          mapCtx.fill();
        }
        if (isBigMap) {
          mapCtx.fillText("🌋", world.cx, 760);
          if (world.volcanoTotem) mapCtx.fillText("🗿", world.volcanoTotem.x, world.volcanoTotem.y);
        }
      } else if (fType === "candy") {
        if (world.strawberryRiver) {
          const sr = world.strawberryRiver;
          mapCtx.strokeStyle = "#FB7185";
          mapCtx.lineWidth = sr.width;
          mapCtx.beginPath();
          mapCtx.moveTo(world.cx - 820, sr.y);
          mapCtx.lineTo(world.cx + 820, sr.y);
          mapCtx.stroke();
        }
        if (isBigMap) {
          mapCtx.fillText("🍭", 920, 1540);
          if (world.bakeryCounter) mapCtx.fillText("🍰", world.bakeryCounter.x, world.bakeryCounter.y);
        }
      } else if (fType === "glacier") {
        if (world.iceRink) {
          mapCtx.fillStyle = "#BAE6FD";
          mapCtx.beginPath();
          mapCtx.ellipse(world.iceRink.x, world.iceRink.y, world.iceRink.rx, world.iceRink.ry, 0, 0, Math.PI * 2);
          mapCtx.fill();
        }
        if (world.penguinPond) {
          mapCtx.fillStyle = "#0EA5E9";
          mapCtx.beginPath();
          mapCtx.ellipse(world.penguinPond.x, world.penguinPond.y, world.penguinPond.rx, world.penguinPond.ry, 0, 0, Math.PI * 2);
          mapCtx.fill();
        }
        if (isBigMap) {
          mapCtx.fillText("❄️", world.penguinPond?.x || world.cx, world.penguinPond?.y || 860);
          if (world.snowballCraft?.base) mapCtx.fillText("⛄", world.snowballCraft.base.x, world.snowballCraft.base.y);
        }
      } else if (fType === "pirate") {
        if (world.shipwreck) {
          const sw = world.shipwreck;
          mapCtx.fillStyle = "#92400E";
          mapCtx.beginPath();
          mapCtx.roundRect(sw.x - sw.w / 2, sw.y - sw.h / 2, sw.w, sw.h, 30);
          mapCtx.fill();
        }
        if (isBigMap) {
          if (world.shipwreck) mapCtx.fillText("🏴‍☠️", world.shipwreck.x, world.shipwreck.y);
          if (world.glowMushrooms) mapCtx.fillText("🍄", world.glowMushrooms.x, world.glowMushrooms.y);
        }
      } else if (fType === "funfair") {
        mapCtx.fillStyle = "#FFF5DC";
        mapCtx.beginPath(); mapCtx.ellipse(1300, 1180, 260, 170, 0, 0, Math.PI * 2); mapCtx.fill();
        if (isBigMap) {
          if (world.ferrisWheel) mapCtx.fillText("🎡", world.ferrisWheel.x, world.ferrisWheel.y);
          if (world.carousel) mapCtx.fillText("🎠", world.carousel.x, world.carousel.y);
          if (world.rainbowSlide) mapCtx.fillText("🛝", world.rainbowSlide.x, world.rainbowSlide.y);
          if (world.teacupRide) mapCtx.fillText("☕", world.teacupRide.x, world.teacupRide.y);
        }
      }
    }

    if (fogGrid) {
      const cellW = world.width / fogCols;
      const cellH = world.height / fogCols;
      mapCtx.fillStyle = "rgba(255, 255, 255, 0.82)";
      for (let gy = 0; gy < fogCols; gy++) {
        for (let gx = 0; gx < fogCols; gx++) {
          if (!fogGrid[gy * fogCols + gx]) {
            const cx = (gx + 0.5) * cellW;
            const cy = (gy + 0.5) * cellH;
            if (GEN.isOnLand(world, cx, cy, -80)) {
              mapCtx.beginPath(); mapCtx.arc(cx, cy, cellW * 0.75, 0, Math.PI * 2); mapCtx.fill();
            }
          }
        }
      }
    }

    if (isBigMap && !world.isMystery && !world.isFeatureIsland) {
      mapCtx.font = "155px sans-serif";
      mapCtx.textAlign = "center"; mapCtx.textBaseline = "middle";
      DATA.biomes.forEach((b) => mapCtx.fillText(b.icon, b.cx, b.cy));
    }

    if (state.questTarget) {
      mapCtx.fillStyle = "#FB7185"; mapCtx.strokeStyle = "#FFFFFF"; mapCtx.lineWidth = 35;
      mapCtx.beginPath(); mapCtx.arc(state.questTarget.x, state.questTarget.y, isBigMap ? 95 : 155, 0, Math.PI * 2); mapCtx.fill(); mapCtx.stroke();
    }

    mapCtx.fillStyle = "#23202E"; mapCtx.strokeStyle = "#FFFFFF"; mapCtx.lineWidth = isBigMap ? 45 : 75;
    mapCtx.beginPath(); mapCtx.arc(mochi.x, mochi.y, isBigMap ? 105 : 175, 0, Math.PI * 2); mapCtx.fill(); mapCtx.stroke();

    mapCtx.restore();
  }

  window.MochiWorldRenderer = {
    preloadAllSprites,
    renderWorld,
    renderMapCanvas
  };
})();
