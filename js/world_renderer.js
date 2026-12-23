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

  // ==================== MOCHI 2.5D RIG + OVERHEAD UMBRELLA & THOUGHT BUBBLES ====================
  function drawMochiActor(ctx, mochi, outfit, state, timeMs) {
    const bob = mochi.moving ? Math.abs(Math.sin(mochi.walkPhase)) * 7 : Math.sin(timeMs * 0.003) * 1.5;
    const jumpOffset = mochi.jumpZ || 0;
    const hasUmbrella = outfit.hand === "umbrella";
    const inShelter = Boolean(state.currentShelter);
    const gettingWet = state.weather === "rainy" && !hasUmbrella && !inShelter;
    const gettingHot = state.activeQuest?.type === "hot_sun" && outfit.head !== "hat" && !hasUmbrella && !inShelter;

    ctx.save();
    ctx.translate(mochi.x, mochi.y);

    // Ground shadow
    const shadowScale = Math.max(0.55, 1 - jumpOffset / 160);
    ctx.fillStyle = "rgba(30, 20, 15, 0.24)";
    ctx.beginPath();
    ctx.ellipse(0, 30, 34 * shadowScale, 12 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, -bob - jumpOffset);

    // Shiver if caught in rain or eating sour/icecream!
    if (gettingWet || mochi.reaction === "sour_pucker" || mochi.reaction === "cold_freeze") {
      ctx.translate(Math.sin(timeMs * 0.07) * (gettingWet ? 2.2 : 3.5), 0);
    }

    // 1. Back Slot: Crimson Hero Cape
    if (outfit.back === "cape") {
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

    // Tail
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

    // Velvet Charcoal Body
    const bodyGrad = ctx.createRadialGradient(-6, 4, 4, 0, 12, 32);
    bodyGrad.addColorStop(0, "#4E4962");
    bodyGrad.addColorStop(0.6, "#2A2638");
    bodyGrad.addColorStop(1, "#181522");
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = "#14111D";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(0, 13, 26, 21, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Feet / 2. Rain Boots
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

    // Rosy cheeks
    ctx.fillStyle = gettingHot ? "rgba(251, 113, 133, 0.78)" : "rgba(251, 113, 133, 0.45)";
    ctx.beginPath();
    ctx.ellipse(-22, -6, 6.5, 3.8, 0, 0, Math.PI * 2);
    ctx.ellipse(22, -6, 6.5, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // STRICT HETEROCHROMIA EYES: Screen-LEFT Sky-Blue (#38BDF8), Screen-RIGHT Rosy-Pink (#FB7185)
    const isBlinking = (timeMs % 3600) > 3470 && !mochi.reaction;
    if (mochi.reaction === "sour_pucker" || mochi.reaction === "ew") {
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

    // 5. Head Slot: Hat or Crown
    if (outfit.head === "crown") {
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

    // Held Item in Paws (temporarily tucked away while actively holding the fishing rod!)
    const isActivelyFishing = Boolean(state.fishing && state.fishing.phase !== "result");
    if (mochi.reaction === "play_guitar") {
      drawSprite(ctx, "guitar", 4, 14, 42);
    } else if (mochi.reaction === "play_drum") {
      drawSprite(ctx, "drum", 0, 18, 40);
    } else if (mochi.heldItem && !isActivelyFishing) {
      drawSprite(ctx, mochi.heldItem, -4, 14, 34);
      ctx.fillStyle = "#282436"; ctx.strokeStyle = "#14111D"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(-15, 15, 6.5, 0, Math.PI * 2); ctx.arc(10, 15, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      ctx.fillStyle = "#282436"; ctx.strokeStyle = "#14111D"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(-13, 14, 6.5, 0, Math.PI * 2); ctx.arc(13, 14, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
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
      ctx.fillText("🍰 Berry Café", 0, -100);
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

  // ==================== MAIN WORLD RENDER ====================
  function renderWorld(ctx, vw, vh, state, timeMs) {
    const { world, mochi, cam, outfit, weather, particles, tapRing } = state;
    const isNight = weather === "night";
    const isRain = weather === "rainy";
    const isHotSun = state.activeQuest?.type === "hot_sun";
    const needShelterVisual = (isRain && outfit.hand !== "umbrella") || (isHotSun && outfit.head !== "hat" && outfit.hand !== "umbrella");

    const zoom = state.camZoom || 1;
    ctx.fillStyle = world.isMystery ? world.theme.water : "#35B6E6";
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
    ctx.fillStyle = world.isMystery ? world.theme.sand : "#FFE49C";
    ctx.fill();
    ctx.lineWidth = 8; ctx.strokeStyle = "#F2BF65"; ctx.stroke();

    traceIslandPath(ctx, world, -205);
    ctx.fillStyle = world.isMystery ? world.theme.ground : (isRain ? "#73C476" : "#8DE477");
    ctx.fill();

    if (!world.isMystery) {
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

      for (const b of world.bridges) {
        if (!inView(b.x, b.y, 120)) continue;
        ctx.fillStyle = "#D99455"; ctx.strokeStyle = "#7C471E"; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.roundRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, 12); ctx.fill(); ctx.stroke();
      }
    }

    // Duck Pond in North Woods
    if (world.duckPond && inView(world.duckPond.x, world.duckPond.y, 200)) {
      const dp = world.duckPond;
      ctx.fillStyle = "#38BDF8"; ctx.strokeStyle = "#BAE6FD"; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.ellipse(dp.x, dp.y, dp.rx, dp.ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#4ADE80";
      ctx.beginPath(); ctx.arc(dp.x - 50, dp.y + 15, 18, 0.2, Math.PI * 1.9); ctx.fill();
      ctx.beginPath(); ctx.arc(dp.x + 55, dp.y - 18, 15, 0.4, Math.PI * 2.1); ctx.fill();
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
    for (const d of world.decor) {
      if (!inView(d.x, d.y, 20)) continue;
      ctx.fillStyle = d.color; ctx.beginPath(); ctx.arc(d.x, d.y, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#FDE047"; ctx.beginPath(); ctx.arc(d.x, d.y, 2.2, 0, Math.PI * 2); ctx.fill();
    }

    // Rain Puddles
    for (const p of world.puddles) {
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
        for (const fs of fp.fishShadows) {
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
    for (const rp of world.ruinPlates) {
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

    // Village Doghouse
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

    // South Striped Lighthouse
    if (world.lighthouse && inView(world.lighthouse.x, world.lighthouse.y, 160)) {
      const lh = world.lighthouse;
      renderList.push({
        y: lh.y,
        draw: () => {
          ctx.save();
          ctx.translate(lh.x, lh.y);
          ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = "#991B1B"; ctx.lineWidth = 4.5;
          ctx.beginPath(); ctx.moveTo(-32, 24); ctx.lineTo(-20, -110); ctx.lineTo(20, -110); ctx.lineTo(32, 24); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#EF4444";
          ctx.fillRect(-25, -72, 50, 24);
          ctx.fillRect(-28, -22, 56, 24);
          ctx.fillStyle = "#FEF08A"; ctx.strokeStyle = "#B45309";
          ctx.beginPath(); ctx.roundRect(-22, -134, 44, 24, 6); ctx.fill(); ctx.stroke();
          ctx.restore();
        }
      });
    }

    // North Giant Hollow Oak Treehouse
    if (world.treehouse && inView(world.treehouse.x, world.treehouse.y, 160)) {
      const th = world.treehouse;
      renderList.push({
        y: th.y,
        draw: () => {
          ctx.save();
          ctx.translate(th.x, th.y);
          ctx.fillStyle = "#8D5524"; ctx.strokeStyle = "#5C3409"; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.roundRect(-30, -55, 60, 82, 12); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#22C55E"; ctx.strokeStyle = "#14532D";
          ctx.beginPath(); ctx.arc(0, -108, 72, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // Cozy treehouse cabin in canopy!
          ctx.fillStyle = "#FDE68A"; ctx.strokeStyle = "#92400E"; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.roundRect(-34, -124, 68, 48, 10); ctx.fill(); ctx.stroke();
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
    for (const t of world.trees) {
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
    for (const h of world.hidingSpots) {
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
    for (const m of world.mushrooms) {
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

    for (const ch of world.chests) {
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

    for (const rp of world.ruinPlates) {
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

    for (const sm of world.sandMounds) {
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

    for (const gd of world.groundDrops) {
      if (!inView(gd.x, gd.y, 60)) continue;
      renderList.push({
        y: gd.y,
        draw: () => {
          const bob = Math.sin(timeMs * 0.005 + gd.x) * 4;
          drawSprite(ctx, gd.itemId, gd.x, gd.y + bob, 42);
        }
      });
    }

    if (world.soccer && inView(world.soccer.ball.x, world.soccer.ball.y, 70)) {
      const b = world.soccer.ball;
      renderList.push({ y: b.y, draw: () => drawSprite(ctx, "ball", b.x, b.y, 46) });
    }

    // Wandering Animal Friends
    for (const npc of world.wanderingPals) {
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

    if (!world.car || !world.car.occupied) {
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

    // Draw Mochi's speech & situational thought bubble OVER all roofs so it is never occluded!
    drawMochiThoughtOverlay(ctx, mochi, outfit, state, timeMs);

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

    // Off-Screen Quest Compass Bubble!
    if (state.questTarget) {
      const ex = vw / 2 + (state.questTarget.x - cam.x) * zoom;
      const ey = vh / 2 + (state.questTarget.y - cam.y) * zoom;
      if (ex < 55 || ex > vw - 55 || ey < 85 || ey > vh - 55) {
        const ang = Math.atan2(ey - vh / 2, ex - vw / 2);
        const px = Math.max(58, Math.min(vw - 58, vw / 2 + Math.cos(ang) * (Math.min(vw, vh) * 0.37)));
        const py = Math.max(96, Math.min(vh - 60, vh / 2 + Math.sin(ang) * (Math.min(vw, vh) * 0.38)));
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
    const { world, mochi, fogGrid, fogCols } = state;
    mapCtx.clearRect(0, 0, mw, mh);
    mapCtx.fillStyle = world.isMystery ? world.theme.water : "#38BDF8";
    mapCtx.fillRect(0, 0, mw, mh);

    const scale = Math.min(mw / world.width, mh / world.height);
    const ox = (mw - world.width * scale) / 2;
    const oy = (mh - world.height * scale) / 2;

    mapCtx.save();
    mapCtx.translate(ox, oy);
    mapCtx.scale(scale, scale);

    traceIslandPath(mapCtx, world, 0, 56);
    mapCtx.fillStyle = "#FFE399"; mapCtx.fill();

    traceIslandPath(mapCtx, world, -195, 56);
    mapCtx.fillStyle = world.isMystery ? world.theme.ground : "#89E274"; mapCtx.fill();

    if (!world.isMystery) {
      mapCtx.fillStyle = "#EFF8FF";
      mapCtx.beginPath(); mapCtx.ellipse(2920, 780, 520, 390, 0, 0, Math.PI * 2); mapCtx.fill();
      mapCtx.strokeStyle = "#38BDF8"; mapCtx.lineWidth = 90;
      mapCtx.beginPath(); mapCtx.moveTo(2410, 440); mapCtx.lineTo(2450, 2680); mapCtx.stroke();
    }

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

    if (isBigMap && !world.isMystery) {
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
