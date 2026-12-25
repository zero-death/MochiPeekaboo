/**
 * Peekaboo Mochi: Open Island V4 (Phase 3) — Feature Island Mini-Games
 * Implements kid-friendly (ages 4-8), zero-penalty interactive mechanics for:
 *   1. Crystal Volcano Isle  (volcano_crystals, volcano_totem, volcano_gold)
 *   2. Candy Bakery Isle     (candy_orders, candy_jump, candy_wheel)
 *   3. Aurora Glacier Isle   (glacier_curling, glacier_snowman, glacier_penguins)
 *   4. Sunken Ship Cove      (pirate_cannon, pirate_sonar, pirate_mushrooms)
 */
(function () {
  "use strict";

  const CRYSTAL_COLORS = ["red", "blue", "yellow"];
  const CRYSTAL_LABELS = { red: "Red", blue: "Blue", yellow: "Yellow" };

  const BAKERY_ORDERS = [
    { customerKind: "duck", needs: ["strawberry", "cake"] },
    { customerKind: "frog", needs: ["chocolate", "candy_cane"] },
    { customerKind: "bird", needs: ["strawberry", "chocolate"] },
    { customerKind: "dog",  needs: ["candy_cane", "cake"] }
  ];

  const PENGUIN_DANCE_NOTES = [
    { frame: 135, sfx: "piano_0", idx: 0 },
    { frame: 110, sfx: "piano_2", idx: 1 },
    { frame: 85,  sfx: "piano_4", idx: 2 },
    { frame: 60,  sfx: "piano_7", idx: 3 }
  ];

  const TWO_PI = Math.PI * 2;
  const HALF_PI = Math.PI / 2;

  // ==================== 5. FUNFAIR RIDE KINEMATICS HELPERS ====================
  function getSlideCurvePoint(sl, t) {
    const p0x = sl.x - 72;
    const p0y = sl.y - 122;
    const p1x = sl.x - 10;
    const p1y = sl.y + 38;
    const p2x = sl.x + 110;
    const p2y = sl.y + 42;
    const inv = 1 - t;
    const x = inv * inv * p0x + 2 * inv * t * p1x + t * t * p2x;
    const y = inv * inv * p0y + 2 * inv * t * p1y + t * t * p2y;
    const dx = 2 * inv * (p1x - p0x) + 2 * t * (p2x - p1x);
    const dy = 2 * inv * (p1y - p0y) + 2 * t * (p2y - p1y);
    const angle = Math.atan2(dy, dx);
    return { x, y, angle };
  }

  function getCarouselHorsePos(car, horseIdx) {
    const horses = car.horses || [];
    const h = horses[horseIdx % Math.max(1, horses.length)] || { phase: 0 };
    const ang = (car.angle || 0) + (h.phase || 0);
    const x = car.x + Math.cos(ang) * (car.orbitRx || 88);
    const y = car.y + Math.sin(ang) * (car.orbitRy || 38);
    const bob = Math.sin((car.angle || 0) * 3 + (h.phase || 0) * 2) * 13;
    const facingLeft = Math.sin(ang) > 0;
    return { x, y, bob, ang, facingLeft, horse: h };
  }

  function getFerrisCabinPos(fw, cabinIdx) {
    const count = fw.cabins || 6;
    const hubX = fw.x;
    const hubY = fw.y + (fw.hubYOffset || -158);
    const ca = (fw.angle || 0) + (cabinIdx * TWO_PI) / count;
    const pinX = hubX + Math.cos(ca) * (fw.radius || 118);
    const pinY = hubY + Math.sin(ca) * (fw.radius || 118);
    return { pinX, pinY, seatX: pinX, seatY: pinY + 42, angle: ca, sinA: Math.sin(ca) };
  }

  function getTeacupPos(tc, cupIdx) {
    const count = (tc.cups && tc.cups.length) || 3;
    const ang = (tc.angle || 0) + (cupIdx * TWO_PI) / count;
    const x = tc.x + Math.cos(ang) * (tc.orbitRx || 78);
    const y = tc.y + Math.sin(ang) * (tc.orbitRy || 35);
    return { x, y, ang };
  }

  function getCloudSwingPos(sw) {
    const pivotX = sw.x;
    const pivotY = sw.y - 108;
    const theta = Math.sin(sw.phase || 0) * (sw.amp || 0.16);
    const seatX = pivotX + Math.sin(theta) * 96;
    const seatY = pivotY + Math.cos(theta) * 92;
    return { pivotX, pivotY, seatX, seatY, theta };
  }

  function dismountRide(state, api, playful = true) {
    if (!state || !state.mochi || !state.mochi.riding) return false;
    const m = state.mochi;
    const w = state.world;
    const r = m.riding;
    let exitX = m.x;
    let exitY = m.y + 40;

    if (r.type === "carousel" && w && w.carousel) {
      exitX = w.carousel.x;
      exitY = w.carousel.y + 114;
    } else if (r.type === "ferris" && w && w.ferrisWheel) {
      exitX = w.ferrisWheel.x;
      exitY = w.ferrisWheel.y + 68;
    } else if (r.type === "teacups" && w && w.teacupRide) {
      exitX = w.teacupRide.x;
      exitY = w.teacupRide.y + 106;
    } else if (r.type === "swing" && w && w.cloudSwing) {
      exitX = w.cloudSwing.x;
      exitY = w.cloudSwing.y + 62;
    } else if (r.type === "slide" && w && w.rainbowSlide) {
      exitX = w.rainbowSlide.endX + 40;
      exitY = w.rainbowSlide.endY + 12;
    }

    const safe = clampPoint(api, w, exitX, exitY);
    m.riding = null;
    m.x = safe.x;
    m.y = safe.y;
    m.tx = safe.x;
    m.ty = safe.y;
    m.vx = 0;
    m.vy = 0;
    m.moving = false;
    m.jumpZ = 0;
    m.jumpVz = playful ? 8.5 : 0;

    if (playful) {
      sfx(api, "pop");
      burst(api, m.x, m.y - 14, 10, ["✨", "🐾"]);
      if ((w && (w._hopOffVoiceCd || 0) <= 0)) {
        w._hopOffVoiceCd = 220;
        say(api, "🐾 Wheee! That was fun!", "ig_ride_hop_off", "That was so fun! Let's play more!");
      }
    }
    return true;
  }

  function boostActiveRide(state, api) {
    if (!state || !state.mochi || !state.mochi.riding || !state.world) return false;
    const m = state.mochi;
    const w = state.world;
    const r = m.riding;

    if (r.type === "carousel" && w.carousel) {
      w.carousel.boostTimer = 110;
      sfx(api, "carousel_chime");
      react(api, "star_love", 95);
      burst(api, m.x, m.y - 36, 16, ["🎠", "🦄", "🌈", "✨"]);
      say(api, "🎠 Faster, pony! Hehe!", "ig_carousel_fast", "Faster, pony! Hehe, round and round!");
      if ((r._boostStarCd || 0) <= 0) {
        r._boostStarCd = 160;
        stars(api, 1, m.x, m.y - 44);
      }
      return true;
    }

    if (r.type === "ferris" && w.ferrisWheel) {
      w.ferrisWheel.fireworkTimer = 75;
      sfx(api, "ferris_bell");
      react(api, "star_love", 95);
      burst(api, m.x, m.y - 34, 18, ["🎡", "🎆", "⭐", "✨"]);
      say(api, "🎡 Sparkle sky view!", "ig_ferris_ride", "Up into the sky on the big Ferris wheel!");
      if ((r._boostStarCd || 0) <= 0) {
        r._boostStarCd = 160;
        stars(api, 1, m.x, m.y - 38);
      }
      return true;
    }

    if (r.type === "teacups" && w.teacupRide) {
      w.teacupRide.boostTimer = 110;
      sfx(api, "teacup_spin");
      react(api, "giggle", 100);
      burst(api, m.x, m.y - 26, 16, ["☕", "🌈", "😆", "✨"]);
      say(api, "☕ Super spinny teacups!", "ig_teacup_ride", "Wheee! Spinny rainbow teacups! Dizzy giggles!");
      if ((r._boostStarCd || 0) <= 0) {
        r._boostStarCd = 160;
        stars(api, 1, m.x, m.y - 32);
      }
      return true;
    }

    if (r.type === "swing" && w.cloudSwing) {
      w.cloudSwing.boostTimer = 110;
      sfx(api, "swing_whoosh");
      sfx(api, "giggle");
      react(api, "star_love", 95);
      burst(api, m.x, m.y - 24, 16, ["☁️", "🌈", "⭐", "✨"]);
      say(api, "🪢 Higher into the clouds!", "ig_swing_ride", "Swing high into the clouds! Wheee!");
      if ((r._boostStarCd || 0) <= 0) {
        r._boostStarCd = 160;
        stars(api, 1, m.x, m.y - 28);
      }
      return true;
    }

    return false;
  }

  function updateFunfair(state, world, api) {
    const m = state.mochi;
    if (world._hopOffVoiceCd > 0) world._hopOffVoiceCd--;

    // 1. Carousel ambient & riding physics
    const car = world.carousel;
    if (car) {
      const ridingCar = Boolean(m.riding && m.riding.type === "carousel");
      if (car.boostTimer > 0) car.boostTimer--;
      const targetSpd = ridingCar ? (car.boostTimer > 0 ? 0.058 : 0.032) : 0.012;
      car.speed += (targetSpd - car.speed) * 0.08;
      car.angle = (car.angle + car.speed) % TWO_PI;

      if (ridingCar) {
        const r = m.riding;
        r.elapsed = (r.elapsed || 0) + 1;
        if (r._boostStarCd > 0) r._boostStarCd--;
        car.totalSpin = (car.totalSpin || 0) + car.speed;
        const pos = getCarouselHorsePos(car, r.horseIdx || 0);
        m.x = pos.x;
        m.y = pos.y;
        m.tx = pos.x;
        m.ty = pos.y;
        m.jumpZ = 22 + pos.bob;
        m.moving = false;
        m.reaction = car.boostTimer > 0 ? "star_love" : "giggle";
        m.reactionTimer = Math.max(m.reactionTimer || 0, 20);

        car.musicTick = (car.musicTick || 0) + 1;
        if (car.musicTick % 125 === 1) {
          sfx(api, "carousel_chime");
        }
        if (car.musicTick % 24 === 0) {
          burst(api, m.x, m.y - m.jumpZ - 26, 2, car.boostTimer > 0 ? ["🌈", "⭐"] : ["♪", "✨"]);
        }

        if (!r.rewarded && r.elapsed >= 165) {
          r.rewarded = true;
          car.completed = true;
          stars(api, 3, car.x, car.y - 45);
          burst(api, m.x, m.y - m.jumpZ - 20, 20, ["🎠", "🦄", "⭐", "🎉"]);
          stamp(api, "funfair_carousel", car.x, car.y - 20);
        }
      }
    }

    // 2. Rainbow Mega Slide 4-phase choreography
    const sl = world.rainbowSlide;
    if (sl) {
      if (sl.sparkleTimer > 0) sl.sparkleTimer--;
      if (m.riding && m.riding.type === "slide") {
        const r = m.riding;
        r.phaseTimer = (r.phaseTimer || 0) + 1;
        m.moving = false;

        if (r.phase === "climbing") {
          const dur = 50;
          const u = Math.min(1, r.phaseTimer / dur);
          m.x = (sl.x - 104) + u * 10;
          m.y = (sl.y + 34) - u * 156;
          m.jumpZ = 0;
          m.walkPhase = (m.walkPhase || 0) + 0.34;
          r.tilt = 0;
          if (r.phaseTimer % 14 === 1) sfx(api, "step_wood");
          if (r.phaseTimer >= dur) {
            r.phase = "top";
            r.phaseTimer = 0;
            sfx(api, "sparkle");
            react(api, "star_love", 110);
            burst(api, m.x, m.y - 26, 10, ["⭐", "✨"]);
            say(api, "🛝 Ready... Wheee!", "ig_slide_whee", "Wheee! Rainbow slide! So fast and fun!");
          }
        } else if (r.phase === "top") {
          const dur = 22;
          const u = Math.min(1, r.phaseTimer / dur);
          m.x = (sl.x - 94) + u * 22;
          m.y = (sl.y - 122) - Math.sin(u * Math.PI) * 14;
          m.jumpZ = 0;
          r.tilt = u * 0.28;
          if (r.phaseTimer >= dur) {
            r.phase = "sliding";
            r.phaseTimer = 0;
            sfx(api, "slide_whoosh");
          }
        } else if (r.phase === "sliding") {
          const dur = 58;
          const u = Math.min(1, r.phaseTimer / dur);
          // Smooth accelerating ease-in then gentle glide-out at chute bottom
          const t = u * u * (1.75 - 0.75 * u);
          const pt = getSlideCurvePoint(sl, Math.min(1, t));
          m.x = pt.x;
          m.y = pt.y - 12;
          m.jumpZ = 0;
          r.tilt = pt.angle * 0.42;
          m.reaction = "star_love";
          m.reactionTimer = Math.max(m.reactionTimer || 0, 25);
          if (r.phaseTimer % 5 === 0) {
            burst(api, m.x - 10, m.y + 6, 3, ["🌈", "✨", "⭐"]);
          }
          if (r.phaseTimer >= dur) {
            r.phase = "landing";
            r.phaseTimer = 0;
            sfx(api, "boing");
          }
        } else if (r.phase === "landing") {
          const dur = 24;
          const u = Math.min(1, r.phaseTimer / dur);
          m.x = (sl.x + 110) + u * 44;
          m.y = (sl.y + 30) + u * 24;
          m.jumpZ = Math.sin(u * Math.PI) * 34;
          r.tilt = (1 - u) * 0.25;
          if (r.phaseTimer >= dur) {
            sl.ridesDone = (sl.ridesDone || 0) + 1;
            sl.completed = true;
            sl.sparkleTimer = 60;
            m.riding = null;
            m.jumpZ = 0;
            m.jumpVz = 0;
            m.tx = m.x;
            m.ty = m.y;
            sfx(api, "win");
            react(api, "giggle", 100);
            stars(api, 2, m.x, m.y - 20);
            burst(api, m.x, m.y - 20, 22, ["🛝", "🌈", "⭐", "🎉"]);
            stamp(api, "funfair_slide", m.x, m.y - 20);
          }
        }
      }
    }

    // 3. Starlight Ferris Wheel rotation & sky-summit celebration
    const fw = world.ferrisWheel;
    if (fw) {
      const ridingFw = Boolean(m.riding && m.riding.type === "ferris");
      if (fw.fireworkTimer > 0) fw.fireworkTimer--;
      const targetSpd = ridingFw ? (fw.fireworkTimer > 0 ? 0.024 : 0.017) : 0.0075;
      fw.speed += (targetSpd - fw.speed) * 0.08;
      fw.angle = (fw.angle + fw.speed) % TWO_PI;

      if (ridingFw) {
        const r = m.riding;
        r.elapsed = (r.elapsed || 0) + 1;
        if (r._boostStarCd > 0) r._boostStarCd--;
        const pos = getFerrisCabinPos(fw, r.cabinIdx || 0);
        m.x = pos.seatX;
        m.y = pos.seatY;
        m.tx = pos.seatX;
        m.ty = pos.seatY;
        m.jumpZ = 0;
        m.moving = false;

        if (r.elapsed % 34 === 0) {
          burst(api, m.x, m.y - 32, 2, ["✨", "⭐"]);
        }

        // Reached the very top of the Ferris Wheel!
        if (!r.topCelebrated && pos.sinA < -0.92) {
          r.topCelebrated = true;
          fw.reachedTop = true;
          fw.completed = true;
          fw.fireworkTimer = 100;
          sfx(api, "ferris_bell");
          sfx(api, "win");
          react(api, "star_love", 145);
          stars(api, 3, m.x, m.y - 32);
          burst(api, m.x, m.y - 36, 26, ["🎡", "🎆", "🌈", "⭐", "✨"]);
          say(api, "🎡 Wow! So high in the sky!", "ig_ferris_top", "Wow! Top of the Ferris wheel! I can see the whole island!");
          stamp(api, "funfair_ferris", m.x, m.y - 24);
        }
      }
    }

    // 4. Spinning Rainbow Teacups
    const tc = world.teacupRide;
    if (tc) {
      const ridingTc = Boolean(m.riding && m.riding.type === "teacups");
      if (tc.boostTimer > 0) tc.boostTimer--;
      const targetSpd = ridingTc ? (tc.boostTimer > 0 ? 0.068 : 0.036) : 0.013;
      tc.speed += (targetSpd - tc.speed) * 0.09;
      tc.angle = (tc.angle + tc.speed) % TWO_PI;
      tc.cupSpin = (tc.cupSpin + tc.speed * (tc.boostTimer > 0 ? 3.2 : 1.9)) % TWO_PI;

      if (ridingTc) {
        const r = m.riding;
        r.elapsed = (r.elapsed || 0) + 1;
        if (r._boostStarCd > 0) r._boostStarCd--;
        const pos = getTeacupPos(tc, r.cupIdx || 0);
        m.x = pos.x;
        m.y = pos.y - 8;
        m.tx = m.x;
        m.ty = m.y;
        m.jumpZ = 0;
        m.moving = false;
        m.reaction = tc.boostTimer > 0 ? "star_love" : "giggle";
        m.reactionTimer = Math.max(m.reactionTimer || 0, 20);

        if (r.elapsed % 20 === 0) {
          burst(api, m.x, m.y - 24, 2, tc.boostTimer > 0 ? ["🌈", "💖"] : ["☕", "✨"]);
        }
        if (!r.rewarded && r.elapsed >= 150) {
          r.rewarded = true;
          tc.ridesDone = (tc.ridesDone || 0) + 1;
          stars(api, 2, tc.x, tc.y - 30);
          burst(api, m.x, m.y - 20, 18, ["☕", "💖", "⭐", "🎉"]);
        }
      }
    }

    // 5. Rainbow Cloud Swing
    const sw = world.cloudSwing;
    if (sw) {
      const ridingSw = Boolean(m.riding && m.riding.type === "swing");
      if (sw.boostTimer > 0) sw.boostTimer--;
      sw.targetAmp = ridingSw ? (sw.boostTimer > 0 ? 1.08 : 0.84) : 0.15;
      sw.amp += (sw.targetAmp - sw.amp) * 0.045;
      const prevSin = Math.sin(sw.phase || 0);
      sw.phase = ((sw.phase || 0) + (ridingSw ? 0.068 : 0.036)) % TWO_PI;
      const currSin = Math.sin(sw.phase);

      if (ridingSw) {
        const r = m.riding;
        r.elapsed = (r.elapsed || 0) + 1;
        if (r._boostStarCd > 0) r._boostStarCd--;
        const pos = getCloudSwingPos(sw);
        m.x = pos.seatX;
        m.y = pos.seatY - 12;
        m.tx = m.x;
        m.ty = m.y;
        m.jumpZ = 0;
        m.moving = false;
        r.tilt = -pos.theta * 0.45;
        m.reaction = sw.boostTimer > 0 ? "star_love" : "giggle";
        m.reactionTimer = Math.max(m.reactionTimer || 0, 20);

        // Swoosh & sparkle when cresting each high peak!
        if (Math.abs(currSin) > 0.96 && Math.abs(prevSin) <= 0.96 && sw.amp > 0.5) {
          sfx(api, "swing_whoosh");
          sw.highPeaks = (sw.highPeaks || 0) + 1;
          burst(api, m.x, m.y - 18, 6, ["☁️", "✨", "⭐"]);
          if (!r.rewarded && sw.highPeaks >= 3) {
            r.rewarded = true;
            sw.ridesDone = (sw.ridesDone || 0) + 1;
            stars(api, 2, m.x, m.y - 24);
            burst(api, m.x, m.y - 22, 16, ["☁️", "🌈", "⭐", "🎉"]);
          }
        }
      }
    }

    // 6. Cotton Candy Stand animation
    const ccs = world.cottonCandyStand;
    if (ccs) {
      if (ccs.shake > 0) ccs.shake--;
      if (ccs.rewardCd > 0) ccs.rewardCd--;
    }
  }

  // ==================== DEFENSIVE API HELPERS ====================
  function getData() {
    return window.MOCHI_DATA || {};
  }

  function getGen() {
    return window.MochiWorldGen || null;
  }

  function sfx(api, name) {
    if (api && typeof api.playSfx === "function") api.playSfx(name);
  }

  function say(api, text, voiceId, fallbackText) {
    if (api && typeof api.mochiSay === "function") api.mochiSay(text, voiceId, fallbackText);
  }

  function burst(api, x, y, count, symbols) {
    if (api && typeof api.spawnBurst === "function") api.spawnBurst(x, y, count, symbols);
  }

  function stars(api, amount, x, y) {
    if (api && typeof api.awardStars === "function") api.awardStars(amount, x, y);
  }

  function stamp(api, stampId, x, y) {
    if (api && typeof api.awardStamp === "function") return api.awardStamp(stampId, x, y);
    return false;
  }

  function react(api, name, frames) {
    if (api && typeof api.triggerMochiReaction === "function") api.triggerMochiReaction(name, frames);
  }

  function unlock(api, itemId, x, y, autoHold) {
    if (api && typeof api.unlockTreasure === "function") api.unlockTreasure(itemId, x, y, autoHold);
  }

  function hud(api) {
    if (api && typeof api.refreshHud === "function") api.refreshHud();
  }

  function clampPoint(api, world, x, y) {
    if (api && typeof api.clampTargetToWalkable === "function") {
      return api.clampTargetToWalkable(x, y);
    }
    const gen = getGen();
    if (gen && gen.isOnLand && gen.getIslandRadius && world) {
      if (gen.isOnLand(world, x, y, 65)) return { x, y };
      const ang = Math.atan2((y - world.cy) / world.ryScale, (x - world.cx) / world.rxScale);
      const maxR = gen.getIslandRadius(ang, world.islandRadius, world.coastSeed) - 75;
      return {
        x: world.cx + Math.cos(ang) * maxR * world.rxScale,
        y: world.cy + Math.sin(ang) * maxR * world.ryScale
      };
    }
    return { x, y };
  }

  function isStampDone(state, stampId) {
    return Boolean(state && state.save && state.save.stamps && state.save.stamps[stampId]);
  }

  // ==================== ITEM DISPLAY LOOKUP ====================
  function getItemDisplay(itemId) {
    const data = getData();
    if (Array.isArray(data.items)) {
      const found = data.items.find((it) => it && it.id === itemId);
      if (found) return { word: found.word, emoji: found.emoji };
    }
    if (data.islandTreasures && data.islandTreasures[itemId]) {
      const tr = data.islandTreasures[itemId];
      return { word: tr.word, emoji: tr.emoji };
    }
    const label = String(itemId || "Item")
      .replace(/_/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
    return { word: label, emoji: "✨" };
  }

  // ==================== 1. VOLCANO HELPERS ====================
  function getNeededCrystalColors(totem) {
    if (!totem || !totem.slots) return CRYSTAL_COLORS.slice();
    return CRYSTAL_COLORS.filter((c) => !totem.slots[c]);
  }

  function heldCrystalColor(mochi) {
    const item = mochi && mochi.heldItem;
    if (typeof item !== "string" || !item.startsWith("crystal_")) return null;
    const color = item.slice("crystal_".length);
    return CRYSTAL_COLORS.includes(color) ? color : null;
  }

  function collectGoldOre(world, goldOre, api) {
    if (!goldOre || goldOre.collected) return;
    goldOre.collected = true;
    sfx(api, "win");
    stars(api, 3, goldOre.x, goldOre.y);
    burst(api, goldOre.x, goldOre.y - 20, 20, ["🏆", "⭐", "✨"]);
    say(api, "Golden Ore! Shiny!", "ig_volcano_gold", "Yay! Shiny golden ore!");
    stamp(api, "volcano_gold", goldOre.x, goldOre.y);
  }

  function updateVolcano(state, world, api) {
    const m = state.mochi;

    // Interactive Soakable Volcano Hot Spring Pool!
    const vp = world.volcanoPool;
    if (vp) {
      if (vp.soakRewardCd > 0) vp.soakRewardCd--;
      if (vp.splashTimer > 0) vp.splashTimer--;
      if (vp.duckJump > 0) vp.duckJump--;
      const inPool =
        ((m.x - vp.x) ** 2) / ((vp.rx * 0.94) ** 2) +
        ((m.y - vp.y) ** 2) / ((vp.ry * 0.92) ** 2) <= 1;

      if (inPool) {
        if (!m.inHotSpring) {
          m.inHotSpring = true;
          vp.splashTimer = 30;
          vp.duckJump = 24;
          sfx(api, "hot_spring");
          react(api, "cozy_soak", 120);
          burst(api, m.x, m.y - 18, 16, ["♨️", "🫧", "💛", "✨"]);
          say(api, "♨️ Ahhh! Warm hot spring!", "ig_hotspring_soak", "Ahhh! Warm hot spring! So cozy and relaxing!");
          if ((vp.soakRewardCd || 0) <= 0) {
            vp.soakRewardCd = 420;
            stars(api, 2, m.x, m.y - 26);
          }
        } else {
          // Keep blissful cozy face while soaking + gentle rising steam bubbles!
          m.reaction = "cozy_soak";
          m.reactionTimer = Math.max(m.reactionTimer || 0, 20);
          vp._steamTick = (vp._steamTick || 0) + 1;
          if (vp._steamTick % 42 === 0) {
            burst(api, m.x + (Math.random() * 34 - 17), m.y - 26, 2, ["♨️", "🫧", "💛"]);
          }
        }
      } else if (m.inHotSpring) {
        m.inHotSpring = false;
        if (m.reaction === "cozy_soak") {
          m.reaction = null;
          m.reactionTimer = 0;
        }
        sfx(api, "splash");
        burst(api, m.x, m.y, 8, ["💧", "🫧"]);
      }
    }

    for (const node of world.crystalNodes || []) {
      if (node.shake > 0) node.shake--;
      if (node.mined && node.respawnTimer > 0) {
        node.respawnTimer--;
        if (node.respawnTimer <= 0) {
          node.mined = false;
          node.hp = node.maxHp || 3;
        }
      }
    }

    for (const g of world.geysers || []) {
      g.phase = (g.phase || 0) + 0.05;
      g._spouting = Math.sin(g.phase) > 0.15;
      if (g.eruptTimer > 0) g.eruptTimer--;
      if (g._voiceCd > 0) g._voiceCd--;

      if (Math.hypot(m.x - g.x, m.y - g.y) <= (g.r || 44) + 12 && (m.jumpZ || 0) === 0) {
        m.jumpVz = 19.5;
        g.eruptTimer = 35;
        sfx(api, "geyser");
        burst(api, g.x, g.y - 10, 16, ["💨", "💧", "✨"]);
        if (!g.starCollected) {
          g.starCollected = true;
          g._voiceCd = 160;
          stars(api, 2, g.x, g.y - 60);
          burst(api, g.x, g.y - 60, 14, ["⭐", "✨"]);
          say(api, "Wheee! Hot geyser boost!", "ig_geyser_jump", "Wheee! Hot geyser boost! Up, up, up!");
        } else if ((g._voiceCd || 0) <= 0) {
          g._voiceCd = 180;
          say(api, "Wheee! Up, up, up!", "ig_geyser_jump", "Wheee! Hot geyser boost! Up, up, up!");
        }
      }
    }

    if (world.volcanoTotem && world.volcanoTotem.glowAnim > 0) {
      world.volcanoTotem.glowAnim--;
    }

    const bl = world.boulderLane;
    if (bl) {
      if (bl._bounceCd > 0) bl._bounceCd--;
      for (const b of bl.boulders || []) {
        b.x += b.vx;
        b.angle = (b.angle || 0) + b.vx * 0.04;
        if (b.x <= bl.x1) {
          b.x = bl.x1;
          b.vx = Math.abs(b.vx);
        } else if (b.x >= bl.x2) {
          b.x = bl.x2;
          b.vx = -Math.abs(b.vx);
        }

        if (!bl._bounceCd && Math.hypot(m.x - b.x, m.y - b.y) < (b.r || 28) + 22 && (m.jumpZ || 0) < 14) {
          bl._bounceCd = 32;
          m.jumpVz = 10;
          const pushY = m.y + (m.y >= b.y ? 48 : -48);
          const clamped = clampPoint(api, world, m.x, pushY);
          m.x = clamped.x;
          m.y = clamped.y;
          m.tx = m.x;
          m.ty = m.y;
          sfx(api, "boing");
          burst(api, m.x, m.y - 12, 12, ["🫧", "😆"]);
          say(api, "Boing! Bouncy rock!", "ig_boulder_boing", "Boing! Silly bouncy volcano rock!");
        }
      }

      if (bl.goldOre && !bl.goldOre.collected) {
        if (Math.hypot(m.x - bl.goldOre.x, m.y - bl.goldOre.y) <= 54) {
          collectGoldOre(world, bl.goldOre, api);
        }
      }
    }
  }

  // ==================== 2. CANDY HELPERS ====================
  function ensureBakeryOrder(bc) {
    if (!bc) return null;
    if (!bc.currentOrder || !Array.isArray(bc.currentOrder.needs)) {
      const idx = (bc._orderIdx || 0) % BAKERY_ORDERS.length;
      const tpl = BAKERY_ORDERS[idx];
      bc._orderIdx = idx;
      bc.currentOrder = {
        customerKind: tpl.customerKind,
        needs: tpl.needs.slice(),
        delivered: []
      };
    }
    if (!Array.isArray(bc.currentOrder.delivered)) {
      bc.currentOrder.delivered = [];
    }
    return bc.currentOrder;
  }

  function getMissingOrderItems(order) {
    if (!order) return [];
    return order.needs.filter((id) => !order.delivered.includes(id));
  }

  function stopCandyWheel(cm, api) {
    if (!cm) return;
    cm.spinning = false;
    cm.spinVel = 0;
    cm._spinTicks = 0;

    const targetIdx = (cm.targetIdx || 0) % 4;
    const norm = (((-cm.spinAngle - HALF_PI) % TWO_PI) + TWO_PI) % TWO_PI;
    const landed = Math.floor(norm / HALF_PI) % 4;
    const tries = cm._tries || 0;
    const colorNames = cm.colorNames || ["Pink", "Yellow", "Blue", "Mint"];

    if (landed === targetIdx || tries >= 1) {
      if (landed !== targetIdx) {
        // Gently center the pointer on targetIdx on the 2nd try so young kids always succeed joyfully.
        cm.spinAngle = (((-HALF_PI - (targetIdx + 0.5) * HALF_PI) % TWO_PI) + TWO_PI) % TWO_PI;
      }
      cm.wins = (cm.wins || 0) + 1;
      cm.won = true;
      cm._tries = 0;
      sfx(api, "win");
      stars(api, 3, cm.x, cm.y);
      burst(api, cm.x, cm.y - 24, 24, ["🍬", "🍭", "🍫", "⭐", "🌈"]);
      say(api, "Candy Rain! Yay!", "ig_candy_wheel_win", "Yay! Candy rain! So sweet!");
      stamp(api, "candy_wheel", cm.x, cm.y);
      cm.targetIdx = (targetIdx + 1) % 4;
    } else {
      cm._tries = tries + 1;
      sfx(api, "pop");
      stars(api, 1, cm.x, cm.y);
      burst(api, cm.x, cm.y - 18, 12, ["🍬", "✨"]);
      say(api, `Ooh! Try again for ${colorNames[targetIdx]}!`, "try_again", "Haha, no!");
    }
  }

  function updateCandy(state, world, api) {
    const m = state.mochi;

    for (const src of world.candySources || []) {
      if (src.shake > 0) src.shake--;
      if (src.cooldown > 0) src.cooldown--;
    }

    // Interactive Strawberry Milkshake River!
    const sr = world.strawberryRiver;
    if (sr) {
      if (sr._voiceCd > 0) sr._voiceCd--;
      if (sr._rewardCd > 0) sr._rewardCd--;
      const inRiver =
        Math.abs(m.y - sr.y) < (sr.width || 105) * 0.48 &&
        Math.abs(m.x - sr.bridgeX) > (sr.bridgeW || 165) * 0.48 &&
        (m.jumpZ || 0) < 10;

      if (inRiver) {
        if (!m.inStrawberryRiver) {
          m.inStrawberryRiver = true;
          sfx(api, "splash");
          react(api, "milk_mustache", 110);
          burst(api, m.x, m.y, 14, ["🍓", "🥛", "🫧", "✨"]);
          if ((sr._voiceCd || 0) <= 0) {
            sr._voiceCd = 240;
            say(api, "🍓 Yummy strawberry river! Slurp!", "ig_strawberry_river", "Mmmm! Yummy strawberry milkshake river! Slurp!");
          }
          if ((sr._rewardCd || 0) <= 0) {
            sr._rewardCd = 420;
            stars(api, 1, m.x, m.y - 20);
          }
        } else if (m.moving) {
          sr._stepTick = (sr._stepTick || 0) + 1;
          if (sr._stepTick % 16 === 0) {
            sfx(api, "splash");
            burst(api, m.x, m.y + 12, 4, ["🍓", "🫧"]);
          }
        }
      } else {
        m.inStrawberryRiver = false;
      }
    }

    const trampolines = world.trampolines || [];
    if ((m.jumpZ || 0) === 0) {
      m._groundTicks = (m._groundTicks || 0) + 1;
      if (m._groundTicks > 24) m._trampolineCombo = 0;
    } else {
      m._groundTicks = 0;
    }
    for (const tr of trampolines) {
      if (tr.bounceAnim > 0) tr.bounceAnim--;
      if (tr._voiceCd > 0) tr._voiceCd--;
      if (Math.hypot(m.x - tr.x, m.y - tr.y) <= (tr.r || 52) + 8 && (m.jumpZ || 0) === 0) {
        tr.bounceAnim = 24;
        m._trampolineCombo = Math.min(3, (m._trampolineCombo || 0) + 1);
        m.jumpVz = 18.5 + (m._trampolineCombo - 1) * 2.8;
        sfx(api, "boing");
        burst(api, tr.x, tr.y - 12, 14 + m._trampolineCombo * 4, ["☁️", "🍬", "🌈", "✨"]);
        if (!tr.skyStarCollected) {
          tr.skyStarCollected = true;
          tr._voiceCd = 160;
          stars(api, 2, tr.x, tr.y - 60);
          burst(api, tr.x, tr.y - 60, 14, ["⭐", "🌈"]);
          say(api, "Boing! Marshmallow jump!", "ig_marshmallow_bounce", "Boing boing! Soft marshmallow trampoline!");
        } else if ((tr._voiceCd || 0) <= 0) {
          tr._voiceCd = 180;
          const msg = m._trampolineCombo >= 3 ? "🌈 Super Marshmallow Boing!" : "☁️ Boing boing!";
          say(api, msg, "ig_marshmallow_bounce", "Boing boing! Soft marshmallow trampoline!");
        }
        if (trampolines.length > 0 && trampolines.every((t) => t.skyStarCollected)) {
          stamp(api, "candy_jump", tr.x, tr.y);
        }
      }
    }

    const cm = world.candyMachine;
    if (cm && cm.spinning) {
      cm.spinAngle = ((cm.spinAngle || 0) + (cm.spinVel || 0.085)) % TWO_PI;
      cm._spinTicks = (cm._spinTicks || 0) + 1;
      if (cm._spinTicks > 240) {
        stopCandyWheel(cm, api);
      }
    }
  }

  // ==================== 3. GLACIER HELPERS ====================
  function pushCurlingStone(cl, api) {
    if (!cl || !cl.stone || cl.stone.moving || cl._resetTimer > 0) return false;
    const stone = cl.stone;
    const baseAngle = Math.atan2(cl.targetY - stone.y, cl.targetX - stone.x);
    const angle = baseAngle + (Math.random() - 0.5) * 0.04;
    const speed = 12.4 + (Math.random() - 0.5) * 0.6;
    stone.vx = Math.cos(angle) * speed;
    stone.vy = Math.sin(angle) * speed;
    stone.moving = true;
    cl.attempts = (cl.attempts || 0) + 1;
    sfx(api, "ice_bump");
    burst(api, stone.x, stone.y - 10, 10, ["❄️", "✨"]);
    return true;
  }

  function checkSnowmanComplete(sc, api) {
    if (!sc || !sc.ball || !sc.base || sc.base.completed) return false;
    const { ball, base } = sc;
    if (ball.r >= 36 && Math.hypot(ball.x - base.x, ball.y - base.y) < 92) {
      base.completed = true;
      ball.x = base.x;
      ball.y = base.y - 36;
      ball.r = ball.maxR || 48;
      sfx(api, "win");
      stars(api, 4, base.x, base.y);
      burst(api, base.x, base.y - 28, 22, ["⛄", "❄️", "🎁", "⭐"]);
      say(api, "Yay! Giant Snowman!", "round_win", "Giant Snowman!");
      stamp(api, "glacier_snowman", base.x, base.y);
      return true;
    }
    return false;
  }

  function triggerPenguinDance(pp, api) {
    if (!pp || pp.danceTimer > 0) return;
    pp.danceTimer = 145;
    for (const p of pp.penguins || []) {
      p.dancing = true;
    }
    sfx(api, "sparkle");
    stars(api, 2, pp.x, pp.y);
    say(api, "🐧 Waddle dance with Penguins!", "ig_penguin_dance", "Waddle waddle! Dance with the cute penguins!");
    if (!pp.danced) {
      pp.danced = true;
      stamp(api, "glacier_penguins", pp.x, pp.y);
    }
  }

  function updateGlacier(state, world, api) {
    const m = state.mochi;
    const gen = getGen();
    world.auroraPhase = (world.auroraPhase || 0) + 0.015;

    const cl = world.curlingLane;
    if (cl && cl.stone) {
      const stone = cl.stone;
      if (cl._resetTimer > 0) {
        cl._resetTimer--;
        if (cl._resetTimer <= 0) {
          stone.x = cl.x;
          stone.y = cl.y;
          stone.vx = 0;
          stone.vy = 0;
          stone.moving = false;
        }
      } else if (stone.moving) {
        stone.x += stone.vx;
        stone.y += stone.vy;
        stone.vx *= 0.976;
        stone.vy *= 0.976;

        const spd = Math.hypot(stone.vx, stone.vy);
        const offLand = gen && gen.isOnLand ? !gen.isOnLand(world, stone.x, stone.y, 80) : false;
        if (spd < 0.28 || stone.x > cl.targetX + 220 || offLand) {
          stone.moving = false;
          stone.vx = 0;
          stone.vy = 0;

          if (Math.hypot(stone.x - cl.targetX, stone.y - cl.targetY) <= (cl.targetR || 74) + 22) {
            cl.scored = true;
            sfx(api, "win");
            stars(api, 3, cl.targetX, cl.targetY);
            burst(api, cl.targetX, cl.targetY - 20, 22, ["🥌", "❄️", "⭐", "🎉"]);
            say(api, "Bullseye! Super curl!", "ig_curling_win", "Slide! Bullseye! Super curling!");
            stamp(api, "glacier_curling", cl.targetX, cl.targetY);
            cl._resetTimer = 110;
          } else {
            sfx(api, "pop");
            say(api, "Slide again! Aim for target!", "try_again", "Haha, no!");
            cl._resetTimer = 60;
          }
        }
      } else if (m.moving && Math.hypot(m.x - stone.x, m.y - stone.y) < (stone.r || 24) + 24) {
        pushCurlingStone(cl, api);
      }
    }

    const sc = world.snowballCraft;
    if (sc && sc.base && sc.base.wiggleAnim > 0) {
      sc.base.wiggleAnim--;
    }
    if (sc && sc.ball && sc.base && !sc.base.completed) {
      if (sc._rollVoiceCd > 0) sc._rollVoiceCd--;
      const prevX = world._prevMochiX;
      const prevY = world._prevMochiY;
      let moveDx = 0;
      let moveDy = 0;
      if (typeof prevX === "number" && typeof prevY === "number") {
        const d = Math.hypot(m.x - prevX, m.y - prevY);
        if (d > 0.2 && d < 120) {
          moveDx = m.x - prevX;
          moveDy = m.y - prevY;
        }
      }
      const ball = sc.ball;
      const dist = Math.hypot(m.x - ball.x, m.y - ball.y);
      if (m.moving && dist < ball.r + 36) {
        let dirX = moveDx;
        let dirY = moveDy;
        let moved = Math.hypot(dirX, dirY);
        if (moved < 0.5 && dist > 1) {
          dirX = (ball.x - m.x) / dist;
          dirY = (ball.y - m.y) / dist;
          moved = 2.6;
        } else if (moved > 0) {
          dirX /= moved;
          dirY /= moved;
        }
        if (moved > 0) {
          const next = clampPoint(api, world, ball.x + dirX * moved * 1.1, ball.y + dirY * moved * 1.1);
          const actualMoved = Math.hypot(next.x - ball.x, next.y - ball.y);
          ball.x = next.x;
          ball.y = next.y;
          ball.growth = (ball.growth || 0) + actualMoved;
          ball.r = Math.min(ball.maxR || 48, 18 + ball.growth * 0.075);
          if ((sc._rollVoiceCd || 0) <= 0 && actualMoved > 1.2) {
            sc._rollVoiceCd = 240;
            say(api, "⛄ Roll, roll! Bigger snowball!", "ig_snowball_roll", "Roll, roll, roll! Bigger snowball!");
          }
          checkSnowmanComplete(sc, api);
        }
      }
    }
    world._prevMochiX = m.x;
    world._prevMochiY = m.y;

    const pp = world.penguinPond;
    if (pp) {
      for (const p of pp.penguins || []) {
        p.phase = (p.phase || 0) + 0.06;
      }
      if (pp._nearCooldown > 0) pp._nearCooldown--;

      if (pp.danceTimer > 0) {
        pp.danceTimer--;
        const cue = PENGUIN_DANCE_NOTES.find((n) => n.frame === pp.danceTimer);
        if (cue) {
          const pg = (pp.penguins && pp.penguins[cue.idx % pp.penguins.length]) || pp;
          sfx(api, cue.sfx);
          burst(api, pg.x, pg.y - 24, 10, ["♪", "🐧", "❄️"]);
        }
        if (pp.danceTimer === 0) {
          for (const p of pp.penguins || []) {
            p.dancing = false;
          }
        }
      } else if (!pp._nearCooldown && Math.hypot(m.x - pp.x, m.y - pp.y) < 215) {
        pp._nearCooldown = 260;
        triggerPenguinDance(pp, api);
      }
    }
  }

  // ==================== 4. PIRATE HELPERS ====================
  function startMushroomDemo(gm, initialDelay = 12) {
    if (!gm) return;
    gm.demoPlaying = true;
    gm.demoIdx = 0;
    gm.demoTimer = initialDelay;
    gm.step = 0;
  }

  function handleMushroomNode(gm, node, api) {
    if (!gm || !node || gm.solved || gm.demoPlaying) return;
    node.lit = 28;
    sfx(api, `piano_${node.noteIdx}`);
    burst(api, node.x, node.y - 16, 10, ["♪", "✨"]);

    if (node.id === gm.sequence[gm.step]) {
      gm.step++;
      if (gm.step >= gm.sequence.length) {
        gm.solved = true;
        sfx(api, "win");
        stars(api, 3, gm.chestX, gm.chestY);
        burst(api, gm.chestX, gm.chestY - 20, 22, ["🍄", "🎵", "⭐", "🎉"]);
        say(api, "Magical melody!", "ig_mushroom_melody", "Magical glowing mushroom song! Amazing!");
        stamp(api, "pirate_mushrooms", gm.chestX, gm.chestY);
      }
    } else {
      gm.step = 0;
      say(api, "Listen again! 🎵", "ow_zone_music", "Music time!");
      startMushroomDemo(gm, 35);
    }
  }

  function updatePirate(state, world, api) {
    const m = state.mochi;

    const sw = world.shipwreck;
    if (sw) {
      if (sw.wheelSpin > 0) {
        sw.wheelSpin--;
        sw.wheelAngle = (sw.wheelAngle || 0) + 0.22 * (sw.wheelSpin / 65 + 0.25);
      }
      if (sw.parrotTimer > 0) sw.parrotTimer--;
      if (sw.rewardCd > 0) sw.rewardCd--;
    }

    const pc = world.pirateCannon;
    if (pc) {
      if (pc.cooldown > 0) pc.cooldown--;
      if (pc._voiceCd > 0) pc._voiceCd--;
      pc._t = (pc._t || 0) + 1;
      pc.angle = Math.sin(pc._t * 0.03) * 0.45;
      pc.bubbles = pc.bubbles || [];
      const targets = pc.targets || [];

      for (const t of targets) {
        if (!t.popped) {
          t.phase = (t.phase || 0) + 0.035;
          t.y = t.baseY + Math.sin(t.phase) * 75;
        }
      }

      for (let i = pc.bubbles.length - 1; i >= 0; i--) {
        const b = pc.bubbles[i];
        b.x += b.vx;
        b.y += b.vy;
        b.life--;
        let popped = false;
        for (const t of targets) {
          if (!t.popped && Math.hypot(b.x - t.x, b.y - t.y) < 50) {
            t.popped = true;
            pc.hits = (pc.hits || 0) + 1;
            sfx(api, "balloon_pop");
            stars(api, 2, t.x, t.y);
            burst(api, t.x, t.y, 16, ["🎈", "🫧", "⭐"]);
            popped = true;
            if (pc.hits >= (pc.targetHits || 3) && !pc.completed) {
              pc.completed = true;
              stamp(api, "pirate_cannon", pc.x, pc.y);
              say(api, "Bubble Captain! Yay!", "ig_cannon_win", "Hooray! Bubble Captain Mochi!");
            }
            break;
          }
        }
        if (popped || b.life <= 0) {
          pc.bubbles.splice(i, 1);
        }
      }

      if (targets.length > 0 && targets.every((t) => t.popped)) {
        pc._respawnTimer = (pc._respawnTimer || 0) + 1;
        if (pc._respawnTimer >= 180) {
          pc._respawnTimer = 0;
          for (const t of targets) t.popped = false;
        }
      } else {
        pc._respawnTimer = 0;
      }
    }

    const treasures = (world.hiddenTreasures || []).filter((ht) => !ht.dug);
    if (treasures.length === 0) {
      world._sonarInfo = { active: false };
    } else {
      let nearest = treasures[0];
      let minDist = Math.hypot(m.x - nearest.x, m.y - nearest.y);
      for (let i = 1; i < treasures.length; i++) {
        const d = Math.hypot(m.x - treasures[i].x, m.y - treasures[i].y);
        if (d < minDist) {
          minDist = d;
          nearest = treasures[i];
        }
      }
      const level = minDist < 150 ? "hot" : (minDist < 420 ? "warm" : "cold");
      world._sonarInfo = {
        active: true,
        dist: minDist,
        level,
        targetX: nearest.x,
        targetY: nearest.y
      };
      if (minDist < 580) {
        world._sonarPingTimer = (world._sonarPingTimer || 0) - 1;
        if (world._sonarPingTimer <= 0) {
          const pingSfx = level === "hot" ? "radar_ping_hot" : (level === "warm" ? "radar_ping_warm" : "radar_ping");
          sfx(api, pingSfx);
          world._sonarPingTimer = level === "hot" ? 26 : (level === "warm" ? 52 : 90);
        }
      }
    }

    const gm = world.glowMushrooms;
    if (gm) {
      const nodes = gm.nodes || [];
      for (const node of nodes) {
        if (node.lit > 0) node.lit--;
      }
      if (gm._stepCd > 0) gm._stepCd--;

      if (!gm.solved && !gm.demoPlaying && !gm._demoStarted && Math.hypot(m.x - gm.x, m.y - gm.y) < 230) {
        gm._demoStarted = true;
        startMushroomDemo(gm, 12);
      }

      if (gm.demoPlaying) {
        gm.demoTimer--;
        if (gm.demoTimer <= 0) {
          if (gm.demoIdx < gm.sequence.length) {
            const node = nodes[gm.sequence[gm.demoIdx]];
            if (node) {
              node.lit = 32;
              sfx(api, `piano_${node.noteIdx}`);
              burst(api, node.x, node.y - 16, 8, ["♪", "✨"]);
            }
            gm.demoIdx++;
            gm.demoTimer = 38;
          } else {
            gm.demoPlaying = false;
          }
        }
      } else if (!gm.solved && !gm._stepCd) {
        for (const node of nodes) {
          if (Math.hypot(m.x - node.x, m.y - node.y) < 32) {
            gm._stepCd = 28;
            handleMushroomNode(gm, node, api);
            break;
          }
        }
      }
    }
  }

  // ==================== PUBLIC API ====================
  function updateIslandGames(state, api) {
    if (!state || state.mode !== "island" || !state.world || !state.world.isFeatureIsland || !state.mochi) {
      return;
    }
    const world = state.world;
    switch (world.islandType) {
      case "volcano": updateVolcano(state, world, api); break;
      case "candy":   updateCandy(state, world, api);   break;
      case "glacier": updateGlacier(state, world, api); break;
      case "pirate":  updatePirate(state, world, api);  break;
      case "funfair": updateFunfair(state, world, api); break;
      default: break;
    }
  }

  function findIslandGameInteractive(state, wx, wy, radius = 92) {
    const out = [];
    if (!state || !state.world || !state.world.isFeatureIsland) return out;
    const world = state.world;
    const m = state.mochi || {};

    const check = (type, obj, ox, oy, r, icon, label) => {
      const d = Math.hypot(wx - ox, wy - oy);
      if (d <= r) out.push({ type, obj, x: ox, y: oy, d, icon, label });
    };

    if (world.islandType === "volcano") {
      if (world.volcanoPool) {
        const vp = world.volcanoPool;
        const dxN = (wx - vp.x) / (vp.rx + radius * 0.65);
        const dyN = (wy - vp.y) / (vp.ry + radius * 0.65);
        if (dxN * dxN + dyN * dyN <= 1) {
          const d = Math.hypot(wx - vp.x, wy - vp.y) * 0.35;
          out.push({
            type: "ig_hot_spring",
            obj: vp,
            x: vp.x,
            y: vp.y + 8,
            d,
            icon: m.inHotSpring ? "🫧" : "♨️",
            label: m.inHotSpring ? "Warm Splash!" : "Soak Hot Spring!"
          });
        }
      }
      for (const node of world.crystalNodes || []) {
        if (!node.mined) {
          check("ig_crystal", node, node.x, node.y, radius + 16, "⛏️", "Mine Crystal!");
        }
      }
      const totem = world.volcanoTotem;
      if (totem) {
        if (totem.activated && !totem.chestOpened) {
          check("ig_totem", totem, totem.x, totem.y, radius + 24, "🎁", "Totem Chest!");
        } else if (!totem.activated) {
          const c = heldCrystalColor(m);
          if (c && (!totem.slots || !totem.slots[c])) {
            check("ig_totem", totem, totem.x, totem.y, radius + 24, "💎", "Place Crystal!");
          } else {
            check("ig_totem", totem, totem.x, totem.y, radius + 24, "🗿", "3 Crystals");
          }
        }
      }
      const goldOre = world.boulderLane && world.boulderLane.goldOre;
      if (goldOre && !goldOre.collected) {
        check("ig_gold_ore", goldOre, goldOre.x, goldOre.y, radius + 14, "🏆", "Golden Ore!");
      }
    } else if (world.islandType === "candy") {
      for (const src of world.candySources || []) {
        check("ig_candy_source", src, src.x, src.y, radius + 16, src.icon, `Pick ${src.label}`);
      }
      const bc = world.bakeryCounter;
      if (bc) {
        const order = ensureBakeryOrder(bc);
        const canDeliver = order && m.heldItem && order.needs.includes(m.heldItem) && !order.delivered.includes(m.heldItem);
        check("ig_bakery", bc, bc.x, bc.y, radius + 28, canDeliver ? "🧁" : "🍰", canDeliver ? "Deliver!" : "Order Info");
      }
      const cm = world.candyMachine;
      if (cm) {
        check("ig_candy_wheel", cm, cm.x, cm.y, radius + 26, cm.spinning ? "🛑" : "🎡", cm.spinning ? "Stop Wheel!" : "Spin Wheel!");
      }
    } else if (world.islandType === "glacier") {
      const cl = world.curlingLane;
      if (cl && cl.stone && !cl.stone.moving && !(cl._resetTimer > 0)) {
        check("ig_curling", cl, cl.stone.x, cl.stone.y, radius + 18, "🥌", "Push Stone!");
      }
      const sc = world.snowballCraft;
      if (sc && sc.ball && sc.base) {
        if (!sc.base.completed) {
          check("ig_snowball", sc, sc.ball.x, sc.ball.y, radius + 20, "⛄", "Roll Snowball!");
        } else if (!sc.base.giftOpened) {
          check("ig_snowman_gift", sc, sc.base.x, sc.base.y, radius + 28, "🎁", "Snowman Gift!");
        } else {
          check("ig_snowman_play", sc, sc.base.x, sc.base.y, radius + 24, "⛄", "Play Snowman!");
        }
      }
      const pp = world.penguinPond;
      if (pp && !(pp.danceTimer > 0)) {
        check("ig_penguins", pp, pp.x, pp.y, radius + 65, "🐧", "Penguin Dance!");
      }
    } else if (world.islandType === "pirate") {
      const sw = world.shipwreck;
      if (sw) {
        const wheelX = sw.x - sw.w / 2 + 60;
        const wheelY = sw.y - 10;
        check("ig_pirate_wheel", sw, wheelX, wheelY, radius + 26, "☸️", "Captain Wheel!");
      }
      const pc = world.pirateCannon;
      if (pc) {
        check("ig_cannon", pc, pc.x, pc.y, radius + 34, "🫧", "Fire Bubble!");
      }
      for (const ht of world.hiddenTreasures || []) {
        if (!ht.dug) {
          check("ig_sonar_dig", ht, ht.x, ht.y, Math.max(radius, 125), "⛏️", "Dig Treasure!");
        }
      }
      const gm = world.glowMushrooms;
      if (gm) {
        if (gm.solved && !gm.chestOpened) {
          check("ig_mushroom_chest", gm, gm.chestX, gm.chestY, radius + 20, "🎁", "Ancient Chest!");
        } else if (!gm.solved && !gm.demoPlaying) {
          const nodeRadius = Math.min(radius, 70);
          for (const node of gm.nodes || []) {
            check("ig_mushroom_node", { gm, node }, node.x, node.y, nodeRadius, "🍄", "Tap Note!");
          }
        }
      }
    } else if (world.islandType === "funfair") {
      if (world.carousel) {
        const car = world.carousel;
        const onThis = m.riding && m.riding.type === "carousel";
        const d = Math.hypot(wx - car.x, wy - (car.y - 20));
        if (d <= radius + 95) {
          out.push({
            type: "ig_carousel", obj: car, x: car.x, y: car.y, d,
            boardX: car.x, boardY: car.y + 92,
            icon: "🎠", label: onThis ? "Faster Pony!" : "Ride Carousel!"
          });
        }
      }
      if (world.rainbowSlide) {
        const sl = world.rainbowSlide;
        const d = Math.min(
          Math.hypot(wx - sl.x, wy - (sl.y - 24)),
          Math.hypot(wx - sl.climbX, wy - sl.climbY)
        );
        if (d <= radius + 95) {
          out.push({
            type: "ig_slide", obj: sl, x: sl.x, y: sl.y - 16, d,
            boardX: sl.climbX, boardY: sl.climbY,
            icon: "🛝", label: "Climb Slide!"
          });
        }
      }
      if (world.ferrisWheel) {
        const fw = world.ferrisWheel;
        const onThis = m.riding && m.riding.type === "ferris";
        const d = Math.min(
          Math.hypot(wx - fw.x, wy - (fw.y - 110)),
          Math.hypot(wx - fw.x, wy - fw.y)
        );
        if (d <= radius + 130) {
          out.push({
            type: "ig_ferris", obj: fw, x: fw.x, y: fw.y - 20, d,
            boardX: fw.x, boardY: fw.y + 42,
            icon: "🎡", label: onThis ? "Sparkle Sky!" : "Ride Wheel!"
          });
        }
      }
      if (world.teacupRide) {
        const tc = world.teacupRide;
        const onThis = m.riding && m.riding.type === "teacups";
        const d = Math.hypot(wx - tc.x, wy - (tc.y - 10));
        if (d <= radius + 82) {
          out.push({
            type: "ig_teacups", obj: tc, x: tc.x, y: tc.y, d,
            boardX: tc.x, boardY: tc.y + 82,
            icon: "☕", label: onThis ? "Spin Faster!" : "Ride Teacups!"
          });
        }
      }
      if (world.cloudSwing) {
        const sw = world.cloudSwing;
        const onThis = m.riding && m.riding.type === "swing";
        const d = Math.hypot(wx - sw.x, wy - (sw.y - 36));
        if (d <= radius + 72) {
          out.push({
            type: "ig_swing", obj: sw, x: sw.x, y: sw.y - 18, d,
            boardX: sw.x, boardY: sw.y + 32,
            icon: "🪢", label: onThis ? "Swing Higher!" : "Play Swing!"
          });
        }
      }
      if (world.cottonCandyStand) {
        const ccs = world.cottonCandyStand;
        check("ig_cotton_candy", ccs, ccs.x, ccs.y, radius + 38, "🍥", "Sweet Treat!");
      }
    }

    return out;
  }

  function executeIslandGameInteraction(state, act, api) {
    if (!state || !state.world || !act || typeof act.type !== "string" || !act.type.startsWith("ig_")) {
      return false;
    }
    const world = state.world;
    const m = state.mochi;

    switch (act.type) {
      // -------- Volcano --------
      case "ig_hot_spring": {
        const vp = act.obj || world.volcanoPool;
        if (!vp) return true;
        if (!m.inHotSpring) {
          // Hop happily right into the steaming hot spring!
          m.x = vp.x;
          m.y = vp.y + 8;
          m.tx = vp.x;
          m.ty = vp.y + 8;
          m.inHotSpring = true;
          vp.splashTimer = 32;
          vp.duckJump = 26;
          sfx(api, "hot_spring");
          react(api, "cozy_soak", 120);
          burst(api, m.x, m.y - 16, 18, ["♨️", "🫧", "💛", "🦆"]);
          say(api, "♨️ Ahhh! Warm hot spring!", "ig_hotspring_soak", "Ahhh! Warm hot spring! So cozy and relaxing!");
          if ((vp.soakRewardCd || 0) <= 0) {
            vp.soakRewardCd = 420;
            stars(api, 2, m.x, m.y - 26);
          }
        } else {
          // Splash playful warm bubbles & bounce the spa ducky!
          vp.splashTimer = 28;
          vp.duckJump = 28;
          sfx(api, "hot_spring");
          sfx(api, "splash");
          react(api, "cozy_soak", 120);
          burst(api, m.x, m.y - 14, 16, ["🫧", "♨️", "🦆", "💛"]);
          say(api, "🫧 Warm bubbly splash! Hehe!", "ig_hotspring_splash", "Splish! Warm bubbly water! Hehe!");
        }
        return true;
      }

      case "ig_crystal": {
        const node = act.obj;
        if (!node || node.mined) return true;
        node.hp = (node.hp || 3) - 1;
        node.shake = 18;
        sfx(api, "mine");
        burst(api, node.x, node.y - 16, 12, ["💎", "✨"]);
        if (node.hp <= 0) {
          node.mined = true;
          node.respawnTimer = 1800;
          m.heldItem = `crystal_${node.color}`;
          stars(api, 1, node.x, node.y);
          world._crystalsMined = (world._crystalsMined || 0) + 1;
          hud(api);
          const disp = getItemDisplay(m.heldItem);
          say(api, `${disp.emoji} ${disp.word}!`, "ig_crystal_mine", "Sparkly crystal! So shiny!");
          if (world._crystalsMined >= 3) {
            stamp(api, "volcano_crystals", node.x, node.y);
          }
        }
        return true;
      }

      case "ig_totem": {
        const totem = act.obj;
        if (!totem) return true;
        if (totem.activated && !totem.chestOpened) {
          totem.chestOpened = true;
          sfx(api, "win");
          stars(api, 5, totem.x, totem.y);
          burst(api, totem.x, totem.y - 24, 26, ["🎆", "💎", "⭐", "🎉"]);
          say(api, "Yay! Volcano treasure!", "ig_totem_win", "Whoa! The volcano totem is glowing! Fireworks!");
          return true;
        }
        if (!totem.activated) {
          totem.slots = totem.slots || { red: false, blue: false, yellow: false };
          const c = heldCrystalColor(m);
          if (c && !totem.slots[c]) {
            totem.slots[c] = true;
            m.heldItem = null;
            totem.glowAnim = 45;
            sfx(api, "sparkle");
            stars(api, 2, totem.x, totem.y);
            burst(api, totem.x, totem.y - 24, 16, ["💎", "✨", "🔥"]);
            hud(api);
            if (totem.slots.red && totem.slots.blue && totem.slots.yellow) {
              totem.activated = true;
              totem.glowAnim = 140;
              stamp(api, "volcano_totem", totem.x, totem.y);
              burst(api, totem.x, totem.y - 30, 26, ["🌋", "🎆", "⭐", "🎉"]);
              say(api, "🌋 Totem glowing! Fireworks!", "ig_totem_win", "Whoa! The volcano totem is glowing! Fireworks!");
            } else {
              const need = getNeededCrystalColors(totem).map((col) => CRYSTAL_LABELS[col]);
              say(api, `Need ${need.join(" & ")}!`, "ig_totem_place", "Click! One glowing crystal in the totem!");
            }
          } else {
            const need = getNeededCrystalColors(totem).map((col) => CRYSTAL_LABELS[col]);
            say(api, `Bring ${need.join(" & ")} crystals!`, "ig_crystal_mine", "Sparkly crystal! So shiny!");
          }
        }
        return true;
      }

      case "ig_gold_ore": {
        collectGoldOre(world, act.obj, api);
        return true;
      }

      // -------- Candy --------
      case "ig_candy_source": {
        const src = act.obj;
        if (!src) return true;
        m.heldItem = src.kind;
        src.shake = 18;
        sfx(api, "pop");
        burst(api, src.x, src.y - 18, 12, [src.icon, "✨"]);
        const candyVoiceMap = {
          strawberry: ["ig_pick_strawberry", "Sweet red strawberry!"],
          chocolate:  ["ig_pick_chocolate", "Yummy chocolate!"],
          candy_cane: ["ig_pick_candycane", "Stripy candy cane!"],
          cake:       ["word_cake", "Cake!"]
        };
        const cv = candyVoiceMap[src.kind] || [null, src.label];
        say(api, `${src.icon} ${src.label}!`, cv[0], cv[1]);
        hud(api);
        return true;
      }

      case "ig_bakery": {
        const bc = act.obj;
        if (!bc) return true;
        const order = ensureBakeryOrder(bc);
        if (m.heldItem && order.needs.includes(m.heldItem) && !order.delivered.includes(m.heldItem)) {
          order.delivered.push(m.heldItem);
          m.heldItem = null;
          sfx(api, "sparkle");
          stars(api, 1, bc.x, bc.y);
          burst(api, bc.x, bc.y - 24, 14, ["✨", "🧁"]);
          hud(api);
          if (order.delivered.length >= order.needs.length) {
            bc.ordersCompleted = (bc.ordersCompleted || 0) + 1;
            sfx(api, "win");
            stars(api, 3, bc.x, bc.y);
            react(api, "star_love", 110);
            burst(api, bc.x, bc.y - 28, 22, ["🧁", "🍰", "⭐", "🎉"]);
            say(api, "Yummy order done!", "ig_bakery_done", "Yummy treat ready! Thank you, Chef Mochi!");
            if (bc.ordersCompleted >= (bc.targetOrders || 3) && !bc.rewardGiven) {
              bc.rewardGiven = true;
              stamp(api, "candy_orders", bc.x, bc.y);
            }
            const nextIdx = ((bc._orderIdx || 0) + 1) % BAKERY_ORDERS.length;
            const tpl = BAKERY_ORDERS[nextIdx];
            bc._orderIdx = nextIdx;
            bc.currentOrder = {
              customerKind: tpl.customerKind,
              needs: tpl.needs.slice(),
              delivered: []
            };
          } else {
            const left = getMissingOrderItems(order).map((id) => getItemDisplay(id).word);
            say(api, `Yum! Now bring ${left.join(" & ")}!`, "ow_hungry_pal", "I'm hungry! Help please!");
          }
        } else {
          const left = getMissingOrderItems(order).map((id) => getItemDisplay(id).word);
          say(api, `Order needs ${left.join(" & ")}!`, "ow_hungry_pal", "I'm hungry! Help please!");
        }
        return true;
      }

      case "ig_candy_wheel": {
        const cm = act.obj;
        if (!cm) return true;
        const colorNames = cm.colorNames || ["Pink", "Yellow", "Blue", "Mint"];
        if (!cm.spinning) {
          cm.spinning = true;
          cm.spinVel = 0.085;
          cm._spinTicks = 0;
          sfx(api, "sparkle");
          say(api, `Tap Stop on ${colorNames[(cm.targetIdx || 0) % 4]}!`, "ig_candy_wheel_spin", "Round and round goes the candy wheel!");
        } else {
          stopCandyWheel(cm, api);
        }
        return true;
      }

      // -------- Glacier --------
      case "ig_curling": {
        pushCurlingStone(act.obj, api);
        return true;
      }

      case "ig_snowball": {
        const sc = act.obj;
        if (!sc || !sc.ball || !sc.base || sc.base.completed) return true;
        const { ball, base } = sc;
        const dx = base.x - ball.x;
        const dy = base.y - ball.y;
        const d = Math.hypot(dx, dy);
        const step = d > 1 ? Math.min(75, d) : 0;
        if (step > 0) {
          ball.x += (dx / d) * step;
          ball.y += (dy / d) * step;
        }
        ball.growth = (ball.growth || 0) + 75;
        ball.r = Math.min(ball.maxR || 48, 18 + ball.growth * 0.075);
        sfx(api, "step_snow");
        burst(api, ball.x, ball.y - 10, 12, ["❄️", "✨"]);
        if (!checkSnowmanComplete(sc, api)) {
          say(api, "⛄ Roll, roll! Bigger snowball!", "ig_snowball_roll", "Roll, roll, roll! Bigger snowball!");
        }
        return true;
      }

      case "ig_snowman_gift": {
        const sc = act.obj;
        if (!sc || !sc.base || sc.base.giftOpened) return true;
        sc.base.giftOpened = true;
        sc.base.wiggleAnim = 28;
        sfx(api, "win");
        stars(api, 4, sc.base.x, sc.base.y);
        burst(api, sc.base.x, sc.base.y - 24, 22, ["🎁", "🧣", "❄️", "⭐"]);
        say(api, "Snowman gift! Yay!", "ig_snowman_hi", "Hehe! Hello, big frosty snowman!");
        return true;
      }

      case "ig_snowman_play": {
        const sc = act.obj;
        if (!sc || !sc.base) return true;
        sc.base.wiggleAnim = 30;
        sfx(api, "giggle");
        sfx(api, "freeze");
        react(api, "giggle", 85);
        burst(api, sc.base.x, sc.base.y - 60, 18, ["❄️", "⛄", "✨"]);
        say(api, "⛄ Hehe! Hi, frosty snowman!", "ig_snowman_hi", "Hehe! Hello, big frosty snowman!");
        return true;
      }

      case "ig_penguins": {
        triggerPenguinDance(act.obj, api);
        return true;
      }

      // -------- Pirate --------
      case "ig_pirate_wheel": {
        const sw = act.obj || world.shipwreck;
        if (!sw) return true;
        sw.wheelSpin = 65;
        sw.parrotTimer = 165;
        sfx(api, "ship_bell");
        sfx(api, "parrot");
        react(api, "star_love", 105);
        burst(api, sw.x - sw.w / 2 + 60, sw.y - 34, 18, ["🦜", "⚓", "🪙", "✨"]);
        say(api, "☸️ Ahoy! Captain Mochi!", "ig_pirate_wheel", "Ahoy matey! I'm Captain Mochi! Full speed ahead!");
        if ((sw.rewardCd || 0) <= 0) {
          sw.rewardCd = 360;
          stars(api, 2, sw.x, sw.y - 40);
        }
        return true;
      }

      case "ig_cannon": {
        const pc = act.obj;
        if (!pc) return true;
        if (pc.cooldown > 0) return true;
        const unpopped = (pc.targets || []).filter((t) => !t.popped);
        let ang = pc.angle || 0;
        if (unpopped.length > 0) {
          let best = unpopped[0];
          let bestD = Math.hypot(best.x - pc.x, best.y - pc.y);
          for (let i = 1; i < unpopped.length; i++) {
            const d = Math.hypot(unpopped[i].x - pc.x, unpopped[i].y - pc.y);
            if (d < bestD) {
              bestD = d;
              best = unpopped[i];
            }
          }
          ang = Math.atan2(best.y - pc.y, best.x - pc.x);
        }
        const spawnX = pc.x + Math.cos(ang) * 36;
        const spawnY = pc.y + Math.sin(ang) * 36;
        pc.bubbles = pc.bubbles || [];
        pc.bubbles.push({
          x: spawnX,
          y: spawnY,
          vx: Math.cos(ang) * 11.5,
          vy: Math.sin(ang) * 11.5,
          r: 16,
          life: 95
        });
        pc.cooldown = 16;
        sfx(api, "cannon");
        burst(api, spawnX, spawnY, 12, ["🫧", "✨"]);
        if ((pc._voiceCd || 0) <= 0) {
          pc._voiceCd = 190;
          say(api, "🫧 Boom! Bubble cannon!", "ig_cannon_fire", "Pop! Boom! Silly bubble cannon!");
        }
        return true;
      }

      case "ig_sonar_dig": {
        const ht = act.obj;
        if (!ht || ht.dug) return true;
        ht.dug = true;
        sfx(api, "dig");
        sfx(api, "win");
        stars(api, 4, ht.x, ht.y);
        burst(api, ht.x, ht.y - 18, 22, ["💎", "👑", "⭐", "✨"]);
        if (ht.rewardId === "crown") {
          unlock(api, "crown", ht.x, ht.y, false);
        }
        say(api, "Treasure found! Yay!", "ig_pirate_treasure", "Dig, dig! We found pirate treasure!");
        stamp(api, "pirate_sonar", ht.x, ht.y);
        return true;
      }

      case "ig_mushroom_node": {
        const payload = act.obj;
        if (payload && payload.gm && payload.node) {
          handleMushroomNode(payload.gm, payload.node, api);
        }
        return true;
      }

      case "ig_mushroom_chest": {
        const gm = act.obj;
        if (!gm || gm.chestOpened) return true;
        gm.chestOpened = true;
        sfx(api, "win");
        stars(api, 5, gm.chestX, gm.chestY);
        burst(api, gm.chestX, gm.chestY - 22, 24, ["🎁", "💎", "⭐", "🎉"]);
        say(api, "Ancient pirate chest!", "round_win", "Treasure!");
        return true;
      }

      // -------- Starlight Funfair Rides! --------
      case "ig_carousel": {
        const car = act.obj || world.carousel;
        if (!car) return true;
        if (m.riding && m.riding.type === "carousel") {
          boostActiveRide(state, api);
          return true;
        }
        if (m.riding) dismountRide(state, api, false);
        m.riding = { type: "carousel", horseIdx: 0, elapsed: 0, rewarded: false, _boostStarCd: 0 };
        car.boostTimer = 0;
        car.musicTick = 0;
        const pos = getCarouselHorsePos(car, 0);
        m.x = pos.x;
        m.y = pos.y;
        m.tx = pos.x;
        m.ty = pos.y;
        m.jumpZ = 22 + pos.bob;
        sfx(api, "carousel_chime");
        react(api, "giggle", 110);
        burst(api, m.x, m.y - 36, 16, ["🎠", "🦄", "♪", "✨"]);
        say(api, "🎠 Yay! Merry-go-round!", "ig_carousel_ride", "Yay! Merry-go-round! Round and round on my pony!");
        return true;
      }

      case "ig_slide": {
        const sl = act.obj || world.rainbowSlide;
        if (!sl) return true;
        if (m.riding && m.riding.type === "slide") return true;
        if (m.riding) dismountRide(state, api, false);
        m.riding = { type: "slide", phase: "climbing", phaseTimer: 0, tilt: 0 };
        m.x = sl.x - 104;
        m.y = sl.y + 34;
        m.tx = m.x;
        m.ty = m.y;
        m.jumpZ = 0;
        sfx(api, "pop");
        burst(api, m.x, m.y - 16, 10, ["🛝", "✨"]);
        say(api, "🛝 Up the rainbow slide!", "ig_slide_climb", "Up, up, up the rainbow slide!");
        return true;
      }

      case "ig_ferris": {
        const fw = act.obj || world.ferrisWheel;
        if (!fw) return true;
        if (m.riding && m.riding.type === "ferris") {
          boostActiveRide(state, api);
          return true;
        }
        if (m.riding) dismountRide(state, api, false);
        // Pick the cabin closest to the bottom boarding platform!
        let bestIdx = 0;
        let bestSin = -2;
        const count = fw.cabins || 6;
        for (let i = 0; i < count; i++) {
          const p = getFerrisCabinPos(fw, i);
          if (p.sinA > bestSin) {
            bestSin = p.sinA;
            bestIdx = i;
          }
        }
        m.riding = { type: "ferris", cabinIdx: bestIdx, elapsed: 0, topCelebrated: false, _boostStarCd: 0 };
        const pos = getFerrisCabinPos(fw, bestIdx);
        m.x = pos.seatX;
        m.y = pos.seatY;
        m.tx = m.x;
        m.ty = m.y;
        m.jumpZ = 0;
        sfx(api, "ferris_bell");
        react(api, "star_love", 110);
        burst(api, m.x, m.y - 26, 16, ["🎡", "⭐", "✨"]);
        say(api, "🎡 Up on the Ferris Wheel!", "ig_ferris_ride", "Up into the sky on the big Ferris wheel!");
        return true;
      }

      case "ig_teacups": {
        const tc = act.obj || world.teacupRide;
        if (!tc) return true;
        if (m.riding && m.riding.type === "teacups") {
          boostActiveRide(state, api);
          return true;
        }
        if (m.riding) dismountRide(state, api, false);
        m.riding = { type: "teacups", cupIdx: 0, elapsed: 0, rewarded: false, _boostStarCd: 0 };
        tc.boostTimer = 0;
        const pos = getTeacupPos(tc, 0);
        m.x = pos.x;
        m.y = pos.y - 8;
        m.tx = m.x;
        m.ty = m.y;
        m.jumpZ = 0;
        sfx(api, "teacup_spin");
        react(api, "giggle", 110);
        burst(api, m.x, m.y - 22, 16, ["☕", "💖", "✨"]);
        say(api, "☕ Wheee! Spinny teacups!", "ig_teacup_ride", "Wheee! Spinny rainbow teacups! Dizzy giggles!");
        return true;
      }

      case "ig_swing": {
        const sw = act.obj || world.cloudSwing;
        if (!sw) return true;
        if (m.riding && m.riding.type === "swing") {
          boostActiveRide(state, api);
          return true;
        }
        if (m.riding) dismountRide(state, api, false);
        m.riding = { type: "swing", elapsed: 0, rewarded: false, tilt: 0, _boostStarCd: 0 };
        sw.boostTimer = 0;
        sw.highPeaks = 0;
        const pos = getCloudSwingPos(sw);
        m.x = pos.seatX;
        m.y = pos.seatY - 12;
        m.tx = m.x;
        m.ty = m.y;
        m.jumpZ = 0;
        sfx(api, "swing_whoosh");
        react(api, "giggle", 110);
        burst(api, m.x, m.y - 20, 14, ["☁️", "🪢", "✨"]);
        say(api, "🪢 Swing high in the clouds!", "ig_swing_ride", "Swing high into the clouds! Wheee!");
        return true;
      }

      case "ig_cotton_candy": {
        const ccs = act.obj || world.cottonCandyStand;
        if (!ccs) return true;
        ccs.shake = 20;
        const giveCotton = (ccs.treatToggle || 0) % 2 === 0;
        ccs.treatToggle = (ccs.treatToggle || 0) + 1;
        m.heldItem = giveCotton ? "cotton_candy" : "popcorn";
        sfx(api, "sparkle");
        react(api, giveCotton ? "cake_cream" : "yummy_crunch", 95);
        burst(api, ccs.x, ccs.y - 34, 16, giveCotton ? ["🍥", "💖", "✨"] : ["🍿", "⭐", "✨"]);
        say(
          api,
          giveCotton ? "🍥 Fluffy Cotton Candy!" : "🍿 Yummy Popcorn!",
          "ig_cotton_candy",
          "Mmmm! Fluffy pink cotton candy! So sweet!"
        );
        if ((ccs.rewardCd || 0) <= 0) {
          ccs.rewardCd = 320;
          stars(api, 1, ccs.x, ccs.y - 24);
        }
        hud(api);
        return true;
      }

      default:
        return false;
    }
  }

  function nearestPoint(mx, my, list) {
    let best = null;
    let bestD = Infinity;
    for (const item of list) {
      const d = Math.hypot(item.x - mx, item.y - my);
      if (d < bestD) {
        bestD = d;
        best = item;
      }
    }
    return best;
  }

  function getIslandQuestTarget(state) {
    if (!state || !state.world || !state.world.isFeatureIsland || !state.mochi) return null;
    const world = state.world;
    const m = state.mochi;
    const goals = [];

    if (world.islandType === "volcano") {
      const crystals = (world.crystalNodes || []).filter((n) => !n.mined);
      if ((world._crystalsMined || 0) < 3 && !isStampDone(state, "volcano_crystals") && crystals.length > 0) {
        const n = nearestPoint(m.x, m.y, crystals);
        if (n) goals.push({ x: n.x, y: n.y, icon: "💎" });
      }
      const totem = world.volcanoTotem;
      if (totem && !totem.activated && !isStampDone(state, "volcano_totem")) {
        const held = heldCrystalColor(m);
        const need = getNeededCrystalColors(totem);
        if (held && need.includes(held)) {
          goals.push({ x: totem.x, y: totem.y, icon: "🗿" });
        } else {
          const matching = crystals.filter((n) => need.includes(n.color));
          const pick = nearestPoint(m.x, m.y, matching.length > 0 ? matching : crystals);
          if (pick) goals.push({ x: pick.x, y: pick.y, icon: "💎" });
          else goals.push({ x: totem.x, y: totem.y, icon: "🗿" });
        }
      }
      const go = world.boulderLane && world.boulderLane.goldOre;
      if (go && !go.collected && !isStampDone(state, "volcano_gold")) {
        goals.push({ x: go.x, y: go.y, icon: "🏆" });
      }
    } else if (world.islandType === "candy") {
      const bc = world.bakeryCounter;
      if (bc && !bc.rewardGiven && (bc.ordersCompleted || 0) < (bc.targetOrders || 3) && !isStampDone(state, "candy_orders")) {
        const order = ensureBakeryOrder(bc);
        const missing = getMissingOrderItems(order);
        if (m.heldItem && missing.includes(m.heldItem)) {
          goals.push({ x: bc.x, y: bc.y, icon: "🧁" });
        } else {
          const srcs = (world.candySources || []).filter((s) => missing.includes(s.kind));
          const pick = nearestPoint(m.x, m.y, srcs);
          if (pick) goals.push({ x: pick.x, y: pick.y, icon: pick.icon || "🍬" });
          else goals.push({ x: bc.x, y: bc.y, icon: "🧁" });
        }
      }
      const trs = (world.trampolines || []).filter((t) => !t.skyStarCollected);
      if (trs.length > 0 && !isStampDone(state, "candy_jump")) {
        const tr = nearestPoint(m.x, m.y, trs);
        if (tr) goals.push({ x: tr.x, y: tr.y, icon: "☁️" });
      }
      const cm = world.candyMachine;
      if (cm && !cm.won && !isStampDone(state, "candy_wheel")) {
        goals.push({ x: cm.x, y: cm.y, icon: "🎡" });
      }
    } else if (world.islandType === "glacier") {
      const cl = world.curlingLane;
      if (cl && cl.stone && !cl.scored && !isStampDone(state, "glacier_curling")) {
        goals.push({ x: cl.stone.x, y: cl.stone.y, icon: "🥌" });
      }
      const sc = world.snowballCraft;
      if (sc && sc.ball && sc.base && !sc.base.completed && !isStampDone(state, "glacier_snowman")) {
        goals.push({ x: sc.ball.x, y: sc.ball.y, icon: "⛄" });
      }
      const pp = world.penguinPond;
      if (pp && !pp.danced && !isStampDone(state, "glacier_penguins")) {
        goals.push({ x: pp.x, y: pp.y, icon: "🐧" });
      }
    } else if (world.islandType === "pirate") {
      const pc = world.pirateCannon;
      if (pc && !pc.completed && !isStampDone(state, "pirate_cannon")) {
        goals.push({ x: pc.x, y: pc.y, icon: "🫧" });
      }
      const hts = (world.hiddenTreasures || []).filter((ht) => !ht.dug);
      if (hts.length > 0 && !isStampDone(state, "pirate_sonar")) {
        const ht = nearestPoint(m.x, m.y, hts);
        if (ht) goals.push({ x: ht.x, y: ht.y, icon: "🧭" });
      }
      const gm = world.glowMushrooms;
      if (gm && !gm.solved && !isStampDone(state, "pirate_mushrooms")) {
        goals.push({ x: gm.x, y: gm.y, icon: "🍄" });
      }
    } else if (world.islandType === "funfair") {
      const sl = world.rainbowSlide;
      if (sl && !sl.completed && !isStampDone(state, "funfair_slide")) {
        goals.push({ x: sl.x, y: sl.y, icon: "🛝" });
      }
      const car = world.carousel;
      if (car && !car.completed && !isStampDone(state, "funfair_carousel")) {
        goals.push({ x: car.x, y: car.y, icon: "🎠" });
      }
      const fw = world.ferrisWheel;
      if (fw && !fw.completed && !isStampDone(state, "funfair_ferris")) {
        goals.push({ x: fw.x, y: fw.y, icon: "🎡" });
      }
    }

    return nearestPoint(m.x, m.y, goals);
  }

  window.MochiIslandGames = {
    updateIslandGames,
    findIslandGameInteractive,
    executeIslandGameInteraction,
    getIslandQuestTarget,
    getItemDisplay,
    getSlideCurvePoint,
    getCarouselHorsePos,
    getFerrisCabinPos,
    getTeacupPos,
    getCloudSwingPos,
    dismountRide,
    boostActiveRide
  };
})();
