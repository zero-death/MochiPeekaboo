/**
 * Peekaboo Mochi: Open Island! (V4 Phase 4 - Dynamic Events Director)
 *  - Orchestrates all 16 catalog events (6 classic land + 7 new land + 3 new sea)
 *  - Kid-friendly (ages 4-8), zero-penalty, bright storybook visuals, auto + tap interactions
 *  - Supports Mainland, all 4 Feature Islands, and the 4200 x 3400 Archipelago Sea
 */
(function () {
  "use strict";

  const SEA_WIDTH = 4200;
  const SEA_HEIGHT = 3400;
  const SEA_PAD = 260;

  const CLASSIC_EVENTS = new Set([
    "rainstorm",
    "windy_hat",
    "hot_sun",
    "lost_puppy",
    "cook_smoothie",
    "sleepy_night"
  ]);

  const MAX_HISTORY = 3;

  // ==================== SAFE HELPERS ====================
  function getCatalog() {
    const data = window.MOCHI_DATA;
    return data && Array.isArray(data.eventCatalog) ? data.eventCatalog : [];
  }

  function findCatalogEntry(id) {
    return getCatalog().find((ev) => ev.id === id) || null;
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function clampSeaPos(x, y) {
    return {
      x: clamp(x, SEA_PAD, SEA_WIDTH - SEA_PAD),
      y: clamp(y, SEA_PAD, SEA_HEIGHT - SEA_PAD)
    };
  }

  function avoidSeaIslands(x, y) {
    let p = clampSeaPos(x, y);
    const islands = window.MOCHI_DATA && Array.isArray(window.MOCHI_DATA.islands)
      ? window.MOCHI_DATA.islands
      : [];
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < islands.length; i++) {
        const isl = islands[i];
        const minR = (isl.seaR || 200) + 140;
        const dx = p.x - isl.seaX;
        const dy = p.y - isl.seaY;
        const d = Math.hypot(dx, dy);
        if (d < minR) {
          const ang = d > 1 ? Math.atan2(dy, dx) : Math.random() * Math.PI * 2;
          p = clampSeaPos(
            isl.seaX + Math.cos(ang) * minR,
            isl.seaY + Math.sin(ang) * minR
          );
        }
      }
    }
    return p;
  }

  function safeLandPos(world, cx, cy, minDist, maxDist, api) {
    const wg = window.MochiWorldGen;
    if (wg && typeof wg.isOnLand === "function" && world) {
      for (let i = 0; i < 36; i++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = minDist + Math.random() * Math.max(10, maxDist - minDist);
        const tx = cx + Math.cos(ang) * dist;
        const ty = cy + Math.sin(ang) * dist;
        if (wg.isOnLand(world, tx, ty, 160)) {
          return { x: tx, y: ty };
        }
      }
      for (let i = 0; i < 18; i++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = minDist + Math.random() * Math.max(10, maxDist - minDist) * 0.7;
        const tx = cx + Math.cos(ang) * dist;
        const ty = cy + Math.sin(ang) * dist;
        if (wg.isOnLand(world, tx, ty, 110)) {
          return { x: tx, y: ty };
        }
      }
    }
    if (api && typeof api.clampTargetToWalkable === "function") {
      const clamped = api.clampTargetToWalkable(cx, cy);
      if (clamped && Number.isFinite(clamped.x) && Number.isFinite(clamped.y)) {
        return { x: clamped.x, y: clamped.y };
      }
    }
    return { x: cx, y: cy };
  }

  function isOnWalkableLand(world, x, y, margin) {
    const wg = window.MochiWorldGen;
    if (!wg || typeof wg.isOnLand !== "function" || !world) return true;
    return wg.isOnLand(world, x, y, margin);
  }

  function callSfx(api, id) {
    if (api && typeof api.playSfx === "function") {
      try { api.playSfx(id); } catch (_) {}
    }
  }

  function callBurst(api, x, y, emojis, count) {
    if (api && typeof api.spawnBurst === "function") {
      // game.js signature: spawnBurst(wx, wy, count = 14, symbols = null)
      try { api.spawnBurst(x, y, Number.isFinite(count) ? count : 12, Array.isArray(emojis) ? emojis : null); } catch (_) {}
    }
  }

  function callAwardStars(api, n, x, y) {
    if (api && typeof api.awardStars === "function") {
      try { api.awardStars(n, x, y); } catch (_) {}
    }
  }

  function callSay(api, text, voiceId, fallbackText) {
    if (api && typeof api.mochiSay === "function") {
      try { api.mochiSay(text, voiceId, fallbackText); } catch (_) {}
    }
  }

  function callReaction(api, kind, duration) {
    if (api && typeof api.triggerMochiReaction === "function") {
      try { api.triggerMochiReaction(kind, duration); } catch (_) {}
    }
  }

  function callSetQuest(api, questObj, speakNow) {
    if (api && typeof api.setQuest === "function") {
      try { api.setQuest(questObj, speakNow); } catch (_) {}
    }
  }

  function callComplete(api) {
    if (api && typeof api.completeCurrentSituation === "function") {
      try { api.completeCurrentSituation(); } catch (_) {}
    }
  }

  function callRefreshHud(api) {
    if (api && typeof api.refreshHud === "function") {
      try { api.refreshHud(); } catch (_) {}
    }
  }

  function callSave(api) {
    if (api && typeof api.save === "function") {
      try { api.save(); } catch (_) {}
    }
  }

  function finishLandEvent(state, api, stars, burstX, burstY, burstEmojis, message, voiceId) {
    callSfx(api, "win");
    if (stars > 0) callAwardStars(api, stars, burstX, burstY);
    if (burstEmojis) callBurst(api, burstX, burstY, burstEmojis, 14);
    callReaction(api, "star_love", 100);
    if (message) callSay(api, message, voiceId || "round_win");
    state.dynamicEvent = null;
    callRefreshHud(api);
    callSave(api);
    callComplete(api);
  }

  function finishSeaEvent(state, api, stars, burstX, burstY, burstEmojis, message, voiceId) {
    callSfx(api, "win");
    if (stars > 0) callAwardStars(api, stars, burstX, burstY);
    if (burstEmojis) callBurst(api, burstX, burstY, burstEmojis, 16);
    if (message) callSay(api, message, voiceId || "round_win");
    state.dynamicEvent = null;
    state._nextSeaEventTimer = 1250 + Math.floor(Math.random() * 400);
    callSetQuest(api, {
      type: "explore",
      formula: "⛵ ➔ 🏝️",
      title: "Explore the Archipelago!",
      urgency: "",
      voiceId: ""
    }, false);
    callRefreshHud(api);
    callSave(api);
  }

  function recordHistory(state, id) {
    if (!Array.isArray(state._recentEventIds)) {
      state._recentEventIds = [];
    }
    state._recentEventIds.push(id);
    if (state._recentEventIds.length > MAX_HISTORY) {
      state._recentEventIds.splice(0, state._recentEventIds.length - MAX_HISTORY);
    }
  }

  function pickWeightedEvent(pool) {
    let total = 0;
    for (let i = 0; i < pool.length; i++) {
      total += Math.max(1, pool[i].weight || 1);
    }
    let roll = Math.random() * total;
    for (let i = 0; i < pool.length; i++) {
      roll -= Math.max(1, pool[i].weight || 1);
      if (roll <= 0) return pool[i];
    }
    return pool[pool.length - 1];
  }

  function shuffleArray(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  // ==================== EVENT SPAWNERS ====================
  function spawnCrabThief(state, api, entry) {
    const m = state.mochi;
    const p = safeLandPos(state.world, m.x, m.y, 250, 320, api);
    state.dynamicEvent = {
      type: "crab_thief",
      x: p.x,
      y: p.y,
      angle: Math.atan2(p.y - m.y, p.x - m.x) + Math.PI * 0.45,
      fruit: "🍎",
      scurryPhase: 0,
      turnTimer: 90,
      age: 0
    };
    callSetQuest(api, {
      type: "crab_thief",
      formula: "🦀 🍎 ➔ 🐾",
      title: entry.title || "Catch Crab!",
      urgency: "urgent-event",
      voiceId: entry.voiceId || "ow_follow_me",
      speech: entry.fallbackText || "Stop! Cheeky crab took the golden fruit!"
    }, true);
    callSfx(api, "pop");
    callBurst(api, p.x, p.y, ["🦀", "🍎", "✨"], 8);
  }

  function spawnMeteorShower(state, api, entry) {
    const m = state.mochi;
    const stars = [];
    for (let i = 0; i < 5; i++) {
      const p = safeLandPos(state.world, m.x, m.y, 180, 480, api);
      stars.push({
        id: "star_" + i,
        x: p.x,
        y: p.y,
        collected: false,
        dropZ: 220 + i * 40,
        twinkle: Math.random() * Math.PI * 2,
        landedBurst: false
      });
    }
    state.dynamicEvent = {
      type: "meteor_shower",
      stars,
      collectedCount: 0,
      targetCount: 3,
      timer: 1600,
      age: 0
    };
    callSetQuest(api, {
      type: "meteor_shower",
      formula: "🌠 0/3 ⭐",
      title: entry.title || "Meteor Shower",
      urgency: "urgent-event",
      voiceId: entry.voiceId || "ow_shooting_star",
      speech: entry.fallbackText || "Look up! Shooting stars! Catch wishing stars!"
    }, true);
    callSfx(api, "sparkle");
  }

  function spawnBalloonAirdrop(state, api, entry) {
    const m = state.mochi;
    const colors = ["#FB7185", "#FACC15", "#38BDF8"];
    const balloons = [];
    for (let i = 0; i < 3; i++) {
      const p = safeLandPos(state.world, m.x, m.y, 180, 420, api);
      balloons.push({
        id: "balloon_" + i,
        x: p.x,
        y: p.y,
        color: colors[i % colors.length],
        popped: false,
        phase: i * 1.9
      });
    }
    const carrierPos = safeLandPos(state.world, m.x, m.y, 160, 260, api);
    state.dynamicEvent = {
      type: "balloon_airdrop",
      carrier: {
        x: carrierPos.x,
        y: carrierPos.y,
        vx: 0.45,
        vy: -0.18,
        phase: 0
      },
      balloons,
      poppedCount: 0,
      age: 0
    };
    callSetQuest(api, {
      type: "balloon_airdrop",
      formula: "🎈 0/3 🎁",
      title: entry.title || "Rainbow Balloon Drop",
      urgency: "urgent-event",
      voiceId: entry.voiceId || "ev_rainbow_spawn",
      speech: entry.fallbackText || "A rainbow balloon dropped gift boxes!"
    }, true);
    callSfx(api, "sparkle");
  }

  function spawnPicnicScatter(state, api, entry) {
    const m = state.mochi;
    const basketPos = safeLandPos(state.world, m.x, m.y, 120, 180, api);
    const emojis = ["🥪", "🍓", "🧁"];
    const foods = [];
    for (let i = 0; i < emojis.length; i++) {
      const p = safeLandPos(state.world, m.x, m.y, 220, 420, api);
      foods.push({
        id: "picnic_" + i,
        x: p.x,
        y: p.y,
        emoji: emojis[i],
        collected: false,
        phase: i * 1.7
      });
    }
    state.dynamicEvent = {
      type: "picnic_scatter",
      basket: basketPos,
      foods,
      collectedCount: 0,
      age: 0
    };
    callSetQuest(api, {
      type: "picnic_scatter",
      formula: "🧺 0/3 🍓",
      title: entry.title || "Picnic Rescue",
      urgency: "urgent-event",
      voiceId: entry.voiceId || "ow_hungry_pal",
      speech: entry.fallbackText || "Oh no! Help our animal pal find the picnic food!"
    }, true);
    callSfx(api, "pop");
    callBurst(api, basketPos.x, basketPos.y, ["🧺", "🥪", "🍓", "🧁"], 8);
  }

  function spawnMusicSimon(state, api, entry) {
    const m = state.mochi;
    const specs = [
      { id: 0, dx: -130, dy: -22, color: "#FB7185", noteIdx: 0, emoji: "🎵" },
      { id: 1, dx: 0,    dy: -132, color: "#FACC15", noteIdx: 2, emoji: "🎶" },
      { id: 2, dx: 130,  dy: -22, color: "#38BDF8", noteIdx: 4, emoji: "🎼" }
    ];
    const pads = specs.map((sp) => {
      let px = m.x + sp.dx;
      let py = m.y + sp.dy;
      if (!isOnWalkableLand(state.world, px, py, 110)) {
        const fallback = safeLandPos(state.world, m.x, m.y, 90, 150, api);
        px = fallback.x;
        py = fallback.y;
      }
      return {
        id: sp.id,
        x: px,
        y: py,
        color: sp.color,
        noteIdx: sp.noteIdx,
        emoji: sp.emoji,
        lit: 0
      };
    });
    const sequence = shuffleArray([0, 1, 2]);
    state.dynamicEvent = {
      type: "music_simon",
      pads,
      sequence,
      step: 0,
      demoPlaying: true,
      demoIdx: 0,
      demoTimer: 26,
      padCooldown: 0,
      age: 0
    };
    callSetQuest(api, {
      type: "music_simon",
      formula: "🎵 ➔ 0/3 🎶",
      title: entry.title || "Mini Music Concert",
      urgency: "urgent-event",
      voiceId: entry.voiceId || "ow_zone_music",
      speech: entry.fallbackText || "Music time! Tap the notes in order!"
    }, true);
  }

  function spawnBottleTreasure(state, api, entry) {
    const m = state.mochi;
    const p = safeLandPos(state.world, m.x, m.y, 210, 290, api);
    state.dynamicEvent = {
      type: "bottle_treasure",
      stage: "bottle",
      bottle: { x: p.x, y: p.y },
      digSpot: null,
      age: 0
    };
    callSetQuest(api, {
      type: "bottle_treasure",
      formula: "🍾 ➔ 🗺️",
      title: entry.title || "Bottle Treasure Map",
      urgency: "urgent-event",
      voiceId: entry.voiceId || "ow_dig_treasure",
      speech: entry.fallbackText || "A mystery bottle! Follow the sparkles to dig!"
    }, true);
    callSfx(api, "sparkle");
    callBurst(api, p.x, p.y, ["🍾", "✨"], 8);
  }

  function spawnFireflyMist(state, api, entry) {
    const m = state.mochi;
    const owlPos = safeLandPos(state.world, m.x, m.y, 330, 430, api);
    const fireflies = [];
    for (let i = 0; i < 6; i++) {
      const t = (i + 1) / 7;
      fireflies.push({
        t,
        x: m.x + (owlPos.x - m.x) * t,
        y: m.y + (owlPos.y - m.y) * t,
        phase: i * 1.15,
        swayAmp: 18 + (i % 3) * 9
      });
    }
    state.dynamicEvent = {
      type: "firefly_mist",
      owl: { x: owlPos.x, y: owlPos.y, bobPhase: 0 },
      fireflies,
      age: 0
    };
    callSetQuest(api, {
      type: "firefly_mist",
      formula: "🌫️ ✨ ➔ 🦉",
      title: entry.title || "Firefly Mist Owl",
      urgency: "urgent-event",
      voiceId: entry.voiceId || "ow_night_start",
      speech: entry.fallbackText || "Glowy mist! Follow fireflies to find the owl!"
    }, true);
    callSfx(api, "sparkle");
  }

  // ---- Sea Event Spawners ----
  function getBoatAnchor(state) {
    if (state.sea && state.sea.boat) {
      return state.sea.boat;
    }
    return { x: 2100, y: 2040, angle: Math.PI * 0.5, boostTimer: 0 };
  }

  function spawnDolphinRings(state, api, entry) {
    const boat = getBoatAnchor(state);
    const baseAng = Number.isFinite(boat.angle) ? boat.angle : 0;
    const rings = [];
    for (let i = 0; i < 3; i++) {
      const curve = (i === 1 ? 0.22 : i === 2 ? -0.1 : 0);
      const dist = 240 + i * 240;
      const rawX = boat.x + Math.cos(baseAng + curve) * dist;
      const rawY = boat.y + Math.sin(baseAng + curve) * dist;
      const p = avoidSeaIslands(rawX, rawY);
      rings.push({
        id: "ring_" + i,
        x: p.x,
        y: p.y,
        r: 68,
        passed: false,
        phase: i * 1.4
      });
    }
    state.dynamicEvent = {
      type: "dolphin_rings",
      rings,
      passedCount: 0,
      dolphin: {
        x: rings[0].x + 88,
        y: rings[0].y - 50,
        jumpPhase: 0
      },
      age: 0
    };
    callSetQuest(api, {
      type: "dolphin_rings",
      formula: "🐬 0/3 ⭕",
      title: entry.title || "Dolphin Ring Race",
      urgency: "urgent-event",
      voiceId: entry.voiceId || "ow_follow_me",
      speech: entry.fallbackText || "Dolphins! Sail through the sparkling water rings!"
    }, true);
    callSfx(api, "dolphin");
  }

  function spawnWhaleFountain(state, api, entry) {
    const boat = getBoatAnchor(state);
    const ang = Number.isFinite(boat.angle) ? boat.angle : 0;
    const whalePos = avoidSeaIslands(
      boat.x + Math.cos(ang) * 340,
      boat.y + Math.sin(ang) * 340
    );
    const crates = [];
    for (let i = 0; i < 3; i++) {
      const ca = (i / 3) * Math.PI * 2 + 0.4;
      const cp = avoidSeaIslands(
        whalePos.x + Math.cos(ca) * 140,
        whalePos.y + Math.sin(ca) * 140
      );
      crates.push({
        id: "crate_" + i,
        x: cp.x,
        y: cp.y,
        collected: false,
        phase: i * 1.8
      });
    }
    state.dynamicEvent = {
      type: "whale_fountain",
      whale: { x: whalePos.x, y: whalePos.y, spoutTimer: 0, phase: 0 },
      crates,
      collectedCount: 0,
      firstCollected: false,
      age: 0
    };
    callSetQuest(api, {
      type: "whale_fountain",
      formula: "🐋 0/3 📦",
      title: entry.title || "Whale Star Fountain",
      urgency: "urgent-event",
      voiceId: entry.voiceId || "ow_shooting_star",
      speech: entry.fallbackText || "Splash! Friendly whale tossed star crates!"
    }, true);
    callSfx(api, "whale");
  }

  function spawnBubbleWhirlpool(state, api, entry) {
    const boat = getBoatAnchor(state);
    const ang = Number.isFinite(boat.angle) ? boat.angle : 0;
    const center = avoidSeaIslands(
      boat.x + Math.cos(ang) * 360,
      boat.y + Math.sin(ang) * 360
    );
    const starfish = [];
    for (let i = 0; i < 4; i++) {
      const oa = (i / 4) * Math.PI * 2;
      starfish.push({
        id: "starfish_" + i,
        orbitAngle: oa,
        x: center.x + Math.cos(oa) * 155,
        y: center.y + Math.sin(oa) * 155,
        collected: false,
        phase: i * 1.2
      });
    }
    state.dynamicEvent = {
      type: "bubble_whirlpool",
      whirlpool: { x: center.x, y: center.y, r: 95, angle: 0, giggleCooldown: 0 },
      starfish,
      collectedCount: 0,
      targetCount: 3,
      age: 0
    };
    callSetQuest(api, {
      type: "bubble_whirlpool",
      formula: "🌀 0/3 ⭐",
      title: entry.title || "Bubble Whirlpool",
      urgency: "urgent-event",
      voiceId: entry.voiceId || "ow_bubble_drop",
      speech: entry.fallbackText || "Whoa! Bubble whirlpool! Scoop up the starfish!"
    }, true);
    callSfx(api, "sparkle");
  }

  // ==================== PUBLIC API: TRIGGER & CLEAR ====================
  function triggerRandomEvent(state, api, forcedId) {
    if (!state) return null;
    const catalog = getCatalog();
    if (catalog.length === 0) return null;

    let entry = null;
    if (forcedId) {
      entry = findCatalogEntry(forcedId);
      if (!entry) return null;
    } else {
      const mode = state.mode === "sea" ? "sea" : "land";
      const islandId = state.currentIslandId || "mainland";
      const eligible = catalog.filter((ev) => {
        if (ev.mode !== mode) return false;
        if (ev.islands === "all") return true;
        return Array.isArray(ev.islands) && ev.islands.includes(islandId);
      });
      if (eligible.length === 0) return null;

      const history = Array.isArray(state._recentEventIds) ? state._recentEventIds : [];
      const fresh = eligible.filter((ev) => !history.includes(ev.id));
      const pool = fresh.length > 0 ? fresh : eligible;
      entry = pickWeightedEvent(pool);
    }

    recordHistory(state, entry.id);

    // Classic 6 land events delegate cleanly to game.js
    if (CLASSIC_EVENTS.has(entry.id)) {
      state.dynamicEvent = null;
      if (api && typeof api.startClassicEvent === "function") {
        api.startClassicEvent(entry.id);
      }
      return entry;
    }

    // Clear previous dynamic event before spawning new one
    state.dynamicEvent = null;

    switch (entry.id) {
      case "crab_thief":      spawnCrabThief(state, api, entry); break;
      case "meteor_shower":   spawnMeteorShower(state, api, entry); break;
      case "balloon_airdrop": spawnBalloonAirdrop(state, api, entry); break;
      case "picnic_scatter":  spawnPicnicScatter(state, api, entry); break;
      case "music_simon":     spawnMusicSimon(state, api, entry); break;
      case "bottle_treasure": spawnBottleTreasure(state, api, entry); break;
      case "firefly_mist":    spawnFireflyMist(state, api, entry); break;
      case "dolphin_rings":   spawnDolphinRings(state, api, entry); break;
      case "whale_fountain":  spawnWhaleFountain(state, api, entry); break;
      case "bubble_whirlpool":spawnBubbleWhirlpool(state, api, entry); break;
      default: return null;
    }
    return entry;
  }

  function clearEvent(state) {
    if (state) {
      state.dynamicEvent = null;
    }
  }

  // ==================== COLLECTION / COMPLETION ACTIONS ====================
  function catchCrab(state, api) {
    const ev = state.dynamicEvent;
    if (!ev || ev.type !== "crab_thief") return false;
    finishLandEvent(
      state,
      api,
      4,
      ev.x,
      ev.y,
      ["🦀", "🍎", "⭐", "✨"],
      "Got the golden fruit! Yay!",
      "round_win"
    );
    return true;
  }

  function collectWishStar(state, star, api) {
    const ev = state.dynamicEvent;
    if (!ev || ev.type !== "meteor_shower" || !star || star.collected) return false;
    star.collected = true;
    star.dropZ = 0;
    ev.collectedCount += 1;
    callSfx(api, "sparkle");
    callAwardStars(api, 1, star.x, star.y);
    callBurst(api, star.x, star.y, ["🌠", "⭐", "✨"], 9);
    callSetQuest(api, {
      type: "meteor_shower",
      formula: `🌠 ${ev.collectedCount}/${ev.targetCount} ⭐`,
      title: "Meteor Shower",
      urgency: "urgent-event",
      voiceId: ""
    }, false);

    if (ev.collectedCount >= ev.targetCount) {
      finishLandEvent(
        state,
        api,
        5,
        star.x,
        star.y,
        ["🌠", "⭐", "✨", "🎉"],
        "Wish stars caught! Make a wish!",
        "round_win"
      );
    } else {
      callSay(api, `Star ${ev.collectedCount} of ${ev.targetCount}! Yay!`, "");
    }
    return true;
  }

  function popGiftBalloon(state, balloon, api) {
    const ev = state.dynamicEvent;
    if (!ev || ev.type !== "balloon_airdrop" || !balloon || balloon.popped) return false;
    balloon.popped = true;
    ev.poppedCount += 1;
    callSfx(api, "balloon_pop");
    callAwardStars(api, 1, balloon.x, balloon.y);
    callBurst(api, balloon.x, balloon.y, ["🎈", "🎁", "✨"], 10);
    callSetQuest(api, {
      type: "balloon_airdrop",
      formula: `🎈 ${ev.poppedCount}/3 🎁`,
      title: "Rainbow Balloon Drop",
      urgency: "urgent-event",
      voiceId: ""
    }, false);

    if (ev.poppedCount >= ev.balloons.length) {
      finishLandEvent(
        state,
        api,
        4,
        balloon.x,
        balloon.y,
        ["🎈", "🎁", "⭐", "🎉"],
        "All rainbow gifts popped! Hooray!",
        "round_win"
      );
    } else {
      callSay(api, `Pop! ${3 - ev.poppedCount} gift left!`, "");
    }
    return true;
  }

  function collectPicnicFood(state, food, api) {
    const ev = state.dynamicEvent;
    if (!ev || ev.type !== "picnic_scatter" || !food || food.collected) return false;
    food.collected = true;
    ev.collectedCount += 1;
    callSfx(api, "pop");
    callAwardStars(api, 1, food.x, food.y);
    callBurst(api, food.x, food.y, [food.emoji, "✨", "⭐"], 9);
    callSetQuest(api, {
      type: "picnic_scatter",
      formula: `🧺 ${ev.collectedCount}/3 🍓`,
      title: "Picnic Rescue",
      urgency: "urgent-event",
      voiceId: ""
    }, false);

    if (ev.collectedCount >= ev.foods.length) {
      finishLandEvent(
        state,
        api,
        4,
        ev.basket.x,
        ev.basket.y,
        ["🧺", "🍓", "🧁", "⭐"],
        "Yummy picnic saved! Cheer!",
        "round_win"
      );
    } else {
      callSay(api, `Yum! ${ev.collectedCount} of 3 foods found!`, "");
    }
    return true;
  }

  function pressMusicPad(state, pad, api) {
    const ev = state.dynamicEvent;
    if (!ev || ev.type !== "music_simon" || !pad) return false;
    if (ev.demoPlaying) return false;
    if (ev.padCooldown > 0) return false;

    ev.padCooldown = 26;
    pad.lit = 22;
    callSfx(api, "piano_" + pad.noteIdx);
    callBurst(api, pad.x, pad.y, [pad.emoji, "✨"], 6);

    const expectedPadId = ev.sequence[ev.step];
    if (pad.id === expectedPadId) {
      ev.step += 1;
      callSetQuest(api, {
        type: "music_simon",
        formula: `🎵 ➔ ${ev.step}/${ev.sequence.length} 🎶`,
        title: "Mini Music Concert",
        urgency: "urgent-event",
        voiceId: ""
      }, false);
      if (ev.step >= ev.sequence.length) {
        finishLandEvent(
          state,
          api,
          4,
          pad.x,
          pad.y,
          ["🎵", "🎶", "⭐", "✨", "🎉"],
          "Super song! Music star!",
          "round_win"
        );
      }
    } else {
      // Zero-punishment gentle replay
      ev.step = 0;
      ev.demoPlaying = true;
      ev.demoIdx = 0;
      ev.demoTimer = 30;
      callSay(api, "Listen again! 🎵", "ow_zone_music");
      callSetQuest(api, {
        type: "music_simon",
        formula: `🎵 ➔ 0/${ev.sequence.length} 🎶`,
        title: "Mini Music Concert",
        urgency: "urgent-event",
        voiceId: ""
      }, false);
    }
    return true;
  }

  function openTreasureBottle(state, api) {
    const ev = state.dynamicEvent;
    if (!ev || ev.type !== "bottle_treasure" || ev.stage !== "bottle") return false;
    const bx = ev.bottle.x;
    const by = ev.bottle.y;
    const digPos = safeLandPos(state.world, bx, by, 290, 390, api);
    ev.stage = "dig";
    ev.digSpot = { x: digPos.x, y: digPos.y };
    callSfx(api, "pop");
    callSfx(api, "sparkle");
    callBurst(api, bx, by, ["🍾", "🗺️", "✨"], 10);
    callSay(api, "A map! Follow the golden X to dig!", "ow_dig_treasure");
    callSetQuest(api, {
      type: "bottle_treasure",
      formula: "🗺️ ➔ ❌⛏️",
      title: "Dig the Treasure X!",
      urgency: "urgent-event",
      voiceId: ""
    }, false);
    return true;
  }

  function digTreasureX(state, api) {
    const ev = state.dynamicEvent;
    if (!ev || ev.type !== "bottle_treasure" || ev.stage !== "dig" || !ev.digSpot) return false;
    callSfx(api, "dig");
    finishLandEvent(
      state,
      api,
      5,
      ev.digSpot.x,
      ev.digSpot.y,
      ["💎", "👑", "⭐", "🎉"],
      "Treasure found! Sparkly gems!",
      "round_win"
    );
    return true;
  }

  function greetFireflyOwl(state, api) {
    const ev = state.dynamicEvent;
    if (!ev || ev.type !== "firefly_mist" || !ev.owl) return false;
    finishLandEvent(
      state,
      api,
      4,
      ev.owl.x,
      ev.owl.y,
      ["🦉", "✨", "⭐", "🎁"],
      "Hi Owl! Thanks fireflies!",
      "round_win"
    );
    return true;
  }

  // ==================== UPDATE LOOP (LAND + SEA) ====================
  function updateLandEvent(state, api) {
    const ev = state.dynamicEvent;
    const m = state.mochi;
    if (!ev || !m) return;
    ev.age = (ev.age || 0) + 1;

    switch (ev.type) {
      case "crab_thief": {
        ev.scurryPhase += 0.25;
        ev.turnTimer -= 1;
        if (ev.turnTimer <= 0) {
          ev.angle += (Math.random() - 0.5) * 0.9;
          ev.turnTimer = 70 + Math.floor(Math.random() * 60);
        }
        const speed = 2.0;
        let nx = ev.x + Math.cos(ev.angle) * speed;
        let ny = ev.y + Math.sin(ev.angle) * speed;
        if (!isOnWalkableLand(state.world, nx, ny, 155)) {
          // Gently steer back toward island center / Mochi area
          const toCenter = Math.atan2(state.world.cy - ev.y, state.world.cx - ev.x);
          ev.angle = toCenter + (Math.random() - 0.5) * 0.8;
          nx = ev.x + Math.cos(ev.angle) * speed;
          ny = ev.y + Math.sin(ev.angle) * speed;
          if (!isOnWalkableLand(state.world, nx, ny, 120)) {
            nx = ev.x;
            ny = ev.y;
          }
        }
        ev.x = nx;
        ev.y = ny;

        if (Math.hypot(m.x - ev.x, m.y - ev.y) < 56) {
          catchCrab(state, api);
        }
        break;
      }

      case "meteor_shower": {
        ev.timer -= 1;
        for (let i = 0; i < ev.stars.length; i++) {
          const s = ev.stars[i];
          if (s.collected) continue;
          s.twinkle += 0.08;
          if (s.dropZ > 0) {
            s.dropZ = Math.max(0, s.dropZ - 3.2);
            if (s.dropZ <= 0 && !s.landedBurst) {
              s.landedBurst = true;
              callBurst(api, s.x, s.y, ["✨", "⭐"], 4);
            }
          } else if (Math.hypot(m.x - s.x, m.y - s.y) < 54) {
            collectWishStar(state, s, api);
            if (!state.dynamicEvent) return;
          }
        }
        if (ev.timer <= 0 && state.dynamicEvent) {
          if (ev.collectedCount >= 1) {
            finishLandEvent(
              state,
              api,
              5,
              m.x,
              m.y,
              ["🌠", "⭐", "✨", "🎉"],
              "Great wishing! Stars are glowing!",
              "round_win"
            );
          } else {
            callSay(api, "Stars faded! Look for next surprise!", "");
            state.dynamicEvent = null;
            callComplete(api);
          }
        }
        break;
      }

      case "balloon_airdrop": {
        if (ev.carrier) {
          ev.carrier.phase += 0.03;
          ev.carrier.x += ev.carrier.vx;
          ev.carrier.y += Math.sin(ev.carrier.phase) * 0.25 + ev.carrier.vy * 0.25;
        }
        for (let i = 0; i < ev.balloons.length; i++) {
          const b = ev.balloons[i];
          if (b.popped) continue;
          b.phase += 0.06;
          if (Math.hypot(m.x - b.x, m.y - b.y) < 54) {
            popGiftBalloon(state, b, api);
            if (!state.dynamicEvent) return;
          }
        }
        break;
      }

      case "picnic_scatter": {
        for (let i = 0; i < ev.foods.length; i++) {
          const f = ev.foods[i];
          if (f.collected) continue;
          f.phase += 0.06;
          if (Math.hypot(m.x - f.x, m.y - f.y) < 54) {
            collectPicnicFood(state, f, api);
            if (!state.dynamicEvent) return;
          }
        }
        break;
      }

      case "music_simon": {
        if (ev.padCooldown > 0) ev.padCooldown -= 1;
        for (let i = 0; i < ev.pads.length; i++) {
          if (ev.pads[i].lit > 0) ev.pads[i].lit -= 1;
        }

        if (ev.demoPlaying) {
          ev.demoTimer -= 1;
          if (ev.demoTimer <= 0) {
            if (ev.demoIdx < ev.sequence.length) {
              const padId = ev.sequence[ev.demoIdx];
              const pad = ev.pads.find((p) => p.id === padId);
              if (pad) {
                pad.lit = 26;
                callSfx(api, "piano_" + pad.noteIdx);
                callBurst(api, pad.x, pad.y, ["🎵", "✨"], 3);
              }
              ev.demoIdx += 1;
              ev.demoTimer = 36;
            } else {
              ev.demoPlaying = false;
              callSay(api, "Your turn! Tap the notes!", "");
            }
          }
        } else if (ev.padCooldown <= 0) {
          for (let i = 0; i < ev.pads.length; i++) {
            const pad = ev.pads[i];
            if (Math.hypot(m.x - pad.x, m.y - pad.y) < 38) {
              pressMusicPad(state, pad, api);
              break;
            }
          }
        }
        break;
      }

      case "bottle_treasure": {
        if (ev.stage === "bottle" && ev.bottle) {
          if (Math.hypot(m.x - ev.bottle.x, m.y - ev.bottle.y) < 54) {
            openTreasureBottle(state, api);
          }
        }
        break;
      }

      case "firefly_mist": {
        if (!ev.owl) break;
        ev.owl.bobPhase += 0.05;
        for (let i = 0; i < ev.fireflies.length; i++) {
          const ff = ev.fireflies[i];
          ff.phase += 0.045;
          const baseX = m.x + (ev.owl.x - m.x) * ff.t;
          const baseY = m.y + (ev.owl.y - m.y) * ff.t;
          const perpAng = Math.atan2(ev.owl.y - m.y, ev.owl.x - m.x) + Math.PI * 0.5;
          const sway = Math.sin(ff.phase) * ff.swayAmp;
          ff.x += (baseX + Math.cos(perpAng) * sway - ff.x) * 0.12;
          ff.y += (baseY + Math.sin(perpAng) * sway - ff.y) * 0.12;
        }
        if (Math.hypot(m.x - ev.owl.x, m.y - ev.owl.y) < 62) {
          greetFireflyOwl(state, api);
        }
        break;
      }
    }
  }

  function updateSeaEvent(state, api) {
    const ev = state.dynamicEvent;
    const boat = state.sea && state.sea.boat;
    if (!ev || !boat) return;
    ev.age = (ev.age || 0) + 1;

    switch (ev.type) {
      case "dolphin_rings": {
        let nextRing = null;
        for (let i = 0; i < ev.rings.length; i++) {
          const r = ev.rings[i];
          r.phase += 0.06;
          if (r.passed) continue;
          if (!nextRing) nextRing = r;
          if (Math.hypot(boat.x - r.x, boat.y - r.y) < r.r + 24) {
            r.passed = true;
            ev.passedCount += 1;
            boat.boostTimer = 70;
            callSfx(api, "dolphin");
            callAwardStars(api, 2, r.x, r.y);
            callBurst(api, r.x, r.y, ["🐬", "💧", "✨"], 12);
            callSetQuest(api, {
              type: "dolphin_rings",
              formula: `🐬 ${ev.passedCount}/3 ⭕`,
              title: "Dolphin Ring Race",
              urgency: "urgent-event",
              voiceId: ""
            }, false);

            if (ev.passedCount >= ev.rings.length) {
              finishSeaEvent(
                state,
                api,
                5,
                r.x,
                r.y,
                ["🐬", "⭐", "💧", "🎉"],
                "Splashy winner! Dolphins cheer!",
                "round_win"
              );
              return;
            }
          }
        }
        // Companion dolphin playfully orbits beside the next unpassed ring
        if (ev.dolphin && nextRing) {
          ev.dolphin.jumpPhase += 0.07;
          const targetX = nextRing.x + Math.cos(ev.dolphin.jumpPhase * 0.45) * 98;
          const targetY = nextRing.y + Math.sin(ev.dolphin.jumpPhase * 0.45) * 98;
          ev.dolphin.x += (targetX - ev.dolphin.x) * 0.08;
          ev.dolphin.y += (targetY - ev.dolphin.y) * 0.08;
        }
        break;
      }

      case "whale_fountain": {
        if (ev.whale) {
          ev.whale.phase += 0.04;
          ev.whale.spoutTimer = (ev.whale.spoutTimer + 1) % 140;
        }
        for (let i = 0; i < ev.crates.length; i++) {
          const c = ev.crates[i];
          if (c.collected) continue;
          c.phase += 0.06;
          if (Math.hypot(boat.x - c.x, boat.y - c.y) < 66) {
            c.collected = true;
            ev.collectedCount += 1;
            if (!ev.firstCollected) {
              ev.firstCollected = true;
              callSfx(api, "whale");
            } else {
              callSfx(api, "pop");
            }
            callAwardStars(api, 2, c.x, c.y);
            callBurst(api, c.x, c.y, ["⭐", "📦", "💦"], 11);
            callSetQuest(api, {
              type: "whale_fountain",
              formula: `🐋 ${ev.collectedCount}/3 📦`,
              title: "Whale Star Fountain",
              urgency: "urgent-event",
              voiceId: ""
            }, false);

            if (ev.collectedCount >= ev.crates.length) {
              finishSeaEvent(
                state,
                api,
                5,
                ev.whale.x,
                ev.whale.y,
                ["🐋", "💦", "⭐", "🎉"],
                "Thank you whale! Star crates saved!",
                "round_win"
              );
              return;
            }
          }
        }
        break;
      }

      case "bubble_whirlpool": {
        const wp = ev.whirlpool;
        if (!wp) break;
        wp.angle += 0.045;
        if (wp.giggleCooldown > 0) wp.giggleCooldown -= 1;

        for (let i = 0; i < ev.starfish.length; i++) {
          const sf = ev.starfish[i];
          if (sf.collected) continue;
          sf.orbitAngle += 0.012;
          sf.phase += 0.07;
          sf.x = wp.x + Math.cos(sf.orbitAngle) * 155;
          sf.y = wp.y + Math.sin(sf.orbitAngle) * 155;
          if (Math.hypot(boat.x - sf.x, boat.y - sf.y) < 62) {
            sf.collected = true;
            ev.collectedCount += 1;
            callSfx(api, "sparkle");
            callAwardStars(api, 2, sf.x, sf.y);
            callBurst(api, sf.x, sf.y, ["⭐", "🫧", "✨"], 10);
            callSetQuest(api, {
              type: "bubble_whirlpool",
              formula: `🌀 ${ev.collectedCount}/${ev.targetCount} ⭐`,
              title: "Bubble Whirlpool",
              urgency: "urgent-event",
              voiceId: ""
            }, false);

            if (ev.collectedCount >= ev.targetCount) {
              finishSeaEvent(
                state,
                api,
                5,
                wp.x,
                wp.y,
                ["🌀", "🫧", "⭐", "🎉"],
                "Bubbly win! Starfish scooped!",
                "round_win"
              );
              return;
            }
          }
        }

        // Playful giggle spin if touching inner whirlpool (zero hurt!)
        if (wp.giggleCooldown <= 0 && Math.hypot(boat.x - wp.x, boat.y - wp.y) < 65) {
          wp.giggleCooldown = 55;
          boat.angle += Math.PI * 0.75;
          callSfx(api, "pop");
          callBurst(api, boat.x, boat.y, ["🫧", "✨"], 8);
          callSay(api, "Wheee! Bubbly spin!", "");
        }
        break;
      }
    }
  }

  function updateEvents(state, api) {
    if (!state) return;
    if (state.mode === "sea") {
      if (!state.dynamicEvent) {
        if (!Number.isFinite(state._nextSeaEventTimer)) {
          state._nextSeaEventTimer = 1300;
        }
        state._nextSeaEventTimer -= 1;
        if (state._nextSeaEventTimer <= 0) {
          state._nextSeaEventTimer = 1250 + Math.floor(Math.random() * 400);
          triggerRandomEvent(state, api);
        }
      } else {
        updateSeaEvent(state, api);
      }
    } else {
      if (state.dynamicEvent) {
        updateLandEvent(state, api);
      }
    }
  }

  // ==================== INTERACTIONS & QUEST TARGET ====================
  function findEventInteractive(state, wx, wy, radius) {
    const out = [];
    if (!state || state.mode === "sea" || !state.dynamicEvent) return out;
    const ev = state.dynamicEvent;
    const maxR = Number.isFinite(radius) ? radius : 130;

    function maybePush(type, obj, x, y, icon, label) {
      const d = Math.hypot(x - wx, y - wy);
      if (d <= maxR) {
        out.push({ type, obj, x, y, d, icon, label });
      }
    }

    switch (ev.type) {
      case "crab_thief":
        maybePush("ev_crab", ev, ev.x, ev.y, "🦀", "Catch Crab!");
        break;

      case "meteor_shower":
        for (let i = 0; i < ev.stars.length; i++) {
          const s = ev.stars[i];
          if (!s.collected && s.dropZ < 140) {
            maybePush("ev_star", s, s.x, s.y, "🌠", "Wish Star!");
          }
        }
        break;

      case "balloon_airdrop":
        for (let i = 0; i < ev.balloons.length; i++) {
          const b = ev.balloons[i];
          if (!b.popped) {
            maybePush("ev_balloon", b, b.x, b.y, "🎈", "Pop Gift!");
          }
        }
        break;

      case "picnic_scatter":
        for (let i = 0; i < ev.foods.length; i++) {
          const f = ev.foods[i];
          if (!f.collected) {
            maybePush("ev_picnic_food", f, f.x, f.y, f.emoji, "Pick Up!");
          }
        }
        break;

      case "music_simon":
        if (!ev.demoPlaying) {
          for (let i = 0; i < ev.pads.length; i++) {
            const p = ev.pads[i];
            maybePush("ev_music_pad", p, p.x, p.y, "🎵", "Tap Note!");
          }
        }
        break;

      case "bottle_treasure":
        if (ev.stage === "bottle" && ev.bottle) {
          maybePush("ev_bottle", ev.bottle, ev.bottle.x, ev.bottle.y, "🍾", "Open Bottle!");
        } else if (ev.stage === "dig" && ev.digSpot) {
          maybePush("ev_dig_x", ev.digSpot, ev.digSpot.x, ev.digSpot.y, "⛏️", "Dig Treasure!");
        }
        break;

      case "firefly_mist":
        if (ev.owl) {
          maybePush("ev_owl", ev.owl, ev.owl.x, ev.owl.y, "🦉", "Say Hi Owl!");
        }
        break;
    }

    return out;
  }

  function executeEventInteraction(state, act, api) {
    if (!state || !act || typeof act.type !== "string") return false;
    if (!act.type.startsWith("ev_")) return false;
    if (!state.dynamicEvent) return false;

    switch (act.type) {
      case "ev_crab":        return catchCrab(state, api);
      case "ev_star":        return collectWishStar(state, act.obj, api);
      case "ev_balloon":     return popGiftBalloon(state, act.obj, api);
      case "ev_picnic_food": return collectPicnicFood(state, act.obj, api);
      case "ev_music_pad":   return pressMusicPad(state, act.obj, api);
      case "ev_bottle":      return openTreasureBottle(state, api);
      case "ev_dig_x":       return digTreasureX(state, api);
      case "ev_owl":         return greetFireflyOwl(state, api);
      default: return false;
    }
  }

  function findNearestTarget(list, refX, refY, filterFn) {
    let best = null;
    let bestD = Infinity;
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      if (!filterFn(item)) continue;
      const d = Math.hypot(item.x - refX, item.y - refY);
      if (d < bestD) {
        bestD = d;
        best = item;
      }
    }
    return best;
  }

  function getEventQuestTarget(state) {
    if (!state || !state.dynamicEvent) return null;
    const ev = state.dynamicEvent;
    const ref = state.mode === "sea" ? getBoatAnchor(state) : (state.mochi || { x: 0, y: 0 });

    switch (ev.type) {
      case "crab_thief":
        return { x: ev.x, y: ev.y, icon: "🦀" };

      case "meteor_shower": {
        const s = findNearestTarget(ev.stars, ref.x, ref.y, (it) => !it.collected);
        return s ? { x: s.x, y: s.y, icon: "🌠" } : null;
      }

      case "balloon_airdrop": {
        const b = findNearestTarget(ev.balloons, ref.x, ref.y, (it) => !it.popped);
        return b ? { x: b.x, y: b.y, icon: "🎈" } : null;
      }

      case "picnic_scatter": {
        const f = findNearestTarget(ev.foods, ref.x, ref.y, (it) => !it.collected);
        return f ? { x: f.x, y: f.y, icon: f.emoji } : null;
      }

      case "music_simon": {
        const expectedId = ev.sequence[ev.step];
        const pad = ev.pads.find((p) => p.id === expectedId) || ev.pads[0];
        return pad ? { x: pad.x, y: pad.y, icon: "🎵" } : null;
      }

      case "bottle_treasure":
        if (ev.stage === "bottle" && ev.bottle) {
          return { x: ev.bottle.x, y: ev.bottle.y, icon: "🍾" };
        }
        if (ev.stage === "dig" && ev.digSpot) {
          return { x: ev.digSpot.x, y: ev.digSpot.y, icon: "❌" };
        }
        return null;

      case "firefly_mist":
        return ev.owl ? { x: ev.owl.x, y: ev.owl.y, icon: "🦉" } : null;

      case "dolphin_rings": {
        const r = findNearestTarget(ev.rings, ref.x, ref.y, (it) => !it.passed);
        return r ? { x: r.x, y: r.y, icon: "🐬" } : null;
      }

      case "whale_fountain": {
        const c = findNearestTarget(ev.crates, ref.x, ref.y, (it) => !it.collected);
        return c ? { x: c.x, y: c.y, icon: "📦" } : (ev.whale ? { x: ev.whale.x, y: ev.whale.y, icon: "🐋" } : null);
      }

      case "bubble_whirlpool": {
        const sf = findNearestTarget(ev.starfish, ref.x, ref.y, (it) => !it.collected);
        return sf ? { x: sf.x, y: sf.y, icon: "⭐" } : (ev.whirlpool ? { x: ev.whirlpool.x, y: ev.whirlpool.y, icon: "🌀" } : null);
      }

      default:
        return null;
    }
  }

  // ==================== WORLD-SPACE VISUAL HELPERS ====================
  function drawPulseHalo(ctx, x, y, r, color, timeMs) {
    const pulse = 0.88 + Math.sin(timeMs * 0.006) * 0.14;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.globalAlpha = 0.55 + Math.sin(timeMs * 0.006) * 0.25;
    ctx.beginPath();
    ctx.arc(x, y, r * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawEmoji(ctx, emoji, x, y, size) {
    ctx.font = `${size}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(emoji, x, y);
  }

  // ==================== RENDER: LAND WORLD-SPACE ====================
  function renderEventWorld(ctx, state, timeMs) {
    if (!ctx || !state || state.mode === "sea" || !state.dynamicEvent) return;
    const ev = state.dynamicEvent;
    const t = Number.isFinite(timeMs) ? timeMs : performance.now();

    ctx.save();
    switch (ev.type) {
      case "crab_thief": {
        const bob = Math.sin(ev.scurryPhase) * 4;
        // Ground shadow
        ctx.fillStyle = "rgba(0,0,0,0.2)";
        ctx.beginPath();
        ctx.ellipse(ev.x, ev.y + 22, 26, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        drawPulseHalo(ctx, ev.x, ev.y, 38, "#FB7185", t);
        // Crab & golden apple overhead
        drawEmoji(ctx, "🦀", ev.x, ev.y + bob, 46);
        drawEmoji(ctx, ev.fruit || "🍎", ev.x + 2, ev.y - 32 + Math.sin(t * 0.009) * 4, 28);
        break;
      }

      case "meteor_shower": {
        for (let i = 0; i < ev.stars.length; i++) {
          const s = ev.stars[i];
          if (s.collected) continue;
          const sy = s.y - s.dropZ;
          // Target landing ring on grass
          drawPulseHalo(ctx, s.x, s.y, 28, "#FDE047", t + i * 200);
          ctx.fillStyle = "rgba(253, 224, 71, 0.25)";
          ctx.beginPath();
          ctx.ellipse(s.x, s.y + 6, 22, 10, 0, 0, Math.PI * 2);
          ctx.fill();

          // Sparkle tail while falling
          if (s.dropZ > 2) {
            const grad = ctx.createLinearGradient(s.x, sy, s.x - 16, sy - 64);
            grad.addColorStop(0, "rgba(254, 240, 138, 0.95)");
            grad.addColorStop(1, "rgba(56, 189, 248, 0)");
            ctx.strokeStyle = grad;
            ctx.lineWidth = 8;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(s.x, sy);
            ctx.lineTo(s.x - 16, sy - 64);
            ctx.stroke();
          }

          // Glowing star aura
          const glow = ctx.createRadialGradient(s.x, sy, 4, s.x, sy, 34);
          glow.addColorStop(0, "rgba(255, 251, 200, 0.9)");
          glow.addColorStop(1, "rgba(250, 204, 21, 0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(s.x, sy, 34, 0, Math.PI * 2);
          ctx.fill();

          drawEmoji(ctx, "🌠", s.x, sy + Math.sin(s.twinkle) * 4, 40);
        }
        break;
      }

      case "balloon_airdrop": {
        // Giant rainbow carrier balloon floating high
        if (ev.carrier) {
          const cx = ev.carrier.x;
          const cy = ev.carrier.y - 125 + Math.sin(ev.carrier.phase) * 10;
          ctx.fillStyle = "rgba(0,0,0,0.12)";
          ctx.beginPath();
          ctx.ellipse(ev.carrier.x, ev.carrier.y, 28, 10, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = "#92400E";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cx - 10, cy + 28);
          ctx.lineTo(cx - 6, cy + 52);
          ctx.moveTo(cx + 10, cy + 28);
          ctx.lineTo(cx + 6, cy + 52);
          ctx.stroke();

          const g = ctx.createLinearGradient(cx - 34, cy - 34, cx + 34, cy + 34);
          g.addColorStop(0, "#FB7185");
          g.addColorStop(0.5, "#FACC15");
          g.addColorStop(1, "#38BDF8");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cx, cy, 34, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#FFFFFF";
          ctx.lineWidth = 3;
          ctx.stroke();
          drawEmoji(ctx, "🧺", cx, cy + 56, 22);
        }

        // 3 tappable gift balloons
        for (let i = 0; i < ev.balloons.length; i++) {
          const b = ev.balloons[i];
          if (b.popped) continue;
          const bob = Math.sin(b.phase) * 9;
          ctx.fillStyle = "rgba(0,0,0,0.18)";
          ctx.beginPath();
          ctx.ellipse(b.x, b.y + 26, 20, 8, 0, 0, Math.PI * 2);
          ctx.fill();

          drawPulseHalo(ctx, b.x, b.y - 6 + bob, 32, b.color, t + i * 250);

          // Balloon string
          ctx.strokeStyle = "#FFFFFF";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(b.x, b.y - 2 + bob);
          ctx.lineTo(b.x, b.y + 18 + bob * 0.4);
          ctx.stroke();

          // Balloon circle
          ctx.fillStyle = b.color;
          ctx.beginPath();
          ctx.ellipse(b.x, b.y - 22 + bob, 22, 26, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "rgba(255,255,255,0.45)";
          ctx.beginPath();
          ctx.ellipse(b.x - 7, b.y - 31 + bob, 6, 9, -0.4, 0, Math.PI * 2);
          ctx.fill();

          // Gift box dangling underneath
          drawEmoji(ctx, "🎁", b.x, b.y + 18 + bob * 0.4, 28);
        }
        break;
      }

      case "picnic_scatter": {
        // Cozy checkered blanket + picnic basket
        if (ev.basket) {
          const bx = ev.basket.x;
          const by = ev.basket.y;
          ctx.save();
          ctx.translate(bx, by + 10);
          ctx.fillStyle = "#FEF3C7";
          ctx.strokeStyle = "#FB7185";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.roundRect(-42, -26, 84, 52, 12);
          ctx.fill();
          ctx.stroke();
          // Simple red stripes
          ctx.fillStyle = "rgba(251, 113, 133, 0.35)";
          ctx.fillRect(-40, -10, 80, 10);
          ctx.fillRect(-14, -24, 14, 48);
          ctx.restore();
          drawEmoji(ctx, "🧺", bx, by, 44);
        }

        // Scattered foods
        for (let i = 0; i < ev.foods.length; i++) {
          const f = ev.foods[i];
          if (f.collected) continue;
          const bob = Math.sin(f.phase) * 5;
          drawPulseHalo(ctx, f.x, f.y, 32, "#FBBF24", t + i * 240);
          ctx.fillStyle = "rgba(255,255,255,0.88)";
          ctx.beginPath();
          ctx.arc(f.x, f.y + bob, 24, 0, Math.PI * 2);
          ctx.fill();
          drawEmoji(ctx, f.emoji, f.x, f.y + bob, 32);
        }
        break;
      }

      case "music_simon": {
        for (let i = 0; i < ev.pads.length; i++) {
          const p = ev.pads[i];
          const isLit = p.lit > 0;
          const r = isLit ? 44 : 38;
          ctx.save();
          if (isLit) {
            const g = ctx.createRadialGradient(p.x, p.y, 6, p.x, p.y, 68);
            g.addColorStop(0, "rgba(255,255,255,0.95)");
            g.addColorStop(0.5, p.color);
            g.addColorStop(1, "rgba(255,255,255,0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 68, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = isLit ? "#FFFFFF" : p.color;
          ctx.strokeStyle = isLit ? p.color : "#FFFFFF";
          ctx.lineWidth = isLit ? 7 : 5;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          if (!ev.demoPlaying && ev.sequence[ev.step] === p.id) {
            drawPulseHalo(ctx, p.x, p.y, 48, "#FFFFFF", t);
          }
          drawEmoji(ctx, p.emoji, p.x, p.y, isLit ? 38 : 30);
          ctx.restore();
        }
        break;
      }

      case "bottle_treasure": {
        if (ev.stage === "bottle" && ev.bottle) {
          const bob = Math.sin(t * 0.005) * 5;
          drawPulseHalo(ctx, ev.bottle.x, ev.bottle.y, 34, "#34D399", t);
          drawEmoji(ctx, "🍾", ev.bottle.x, ev.bottle.y + bob, 44);
          drawEmoji(ctx, "✨", ev.bottle.x + 22, ev.bottle.y - 22 + bob, 20);
        } else if (ev.stage === "dig" && ev.digSpot) {
          const x = ev.digSpot.x;
          const y = ev.digSpot.y;
          drawPulseHalo(ctx, x, y, 42, "#FACC15", t);
          ctx.fillStyle = "rgba(180, 120, 48, 0.45)";
          ctx.beginPath();
          ctx.ellipse(x, y + 6, 36, 18, 0, 0, Math.PI * 2);
          ctx.fill();
          drawEmoji(ctx, "❌", x, y, 46);
          drawEmoji(ctx, "⛏️", x + 28, y - 24 + Math.sin(t * 0.008) * 6, 26);
        }
        break;
      }

      case "firefly_mist": {
        // Soft glowing trail fireflies
        for (let i = 0; i < ev.fireflies.length; i++) {
          const ff = ev.fireflies[i];
          const glowR = 18 + Math.sin(ff.phase * 1.4) * 5;
          const g = ctx.createRadialGradient(ff.x, ff.y, 2, ff.x, ff.y, glowR);
          g.addColorStop(0, "rgba(254, 249, 195, 1)");
          g.addColorStop(0.4, "rgba(163, 230, 53, 0.65)");
          g.addColorStop(1, "rgba(45, 212, 191, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(ff.x, ff.y, glowR, 0, Math.PI * 2);
          ctx.fill();
        }
        // Friendly glowing Owl
        if (ev.owl) {
          const bob = Math.sin(ev.owl.bobPhase) * 6;
          const g = ctx.createRadialGradient(ev.owl.x, ev.owl.y, 8, ev.owl.x, ev.owl.y, 70);
          g.addColorStop(0, "rgba(254, 249, 195, 0.85)");
          g.addColorStop(1, "rgba(45, 212, 191, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(ev.owl.x, ev.owl.y, 70, 0, Math.PI * 2);
          ctx.fill();
          drawPulseHalo(ctx, ev.owl.x, ev.owl.y, 40, "#99F6E4", t);
          drawEmoji(ctx, "🦉", ev.owl.x, ev.owl.y + bob, 48);
        }
        break;
      }
    }
    ctx.restore();
  }

  // ==================== RENDER: SCREEN-SPACE OVERLAY ====================
  function renderEventScreenOverlay(ctx, vw, vh, state, timeMs) {
    if (!ctx || !state || state.mode === "sea" || !state.dynamicEvent) return;
    const ev = state.dynamicEvent;
    const t = Number.isFinite(timeMs) ? timeMs : performance.now();

    if (ev.type === "firefly_mist") {
      const zoom = state.camZoom || 1;
      const camX = state.cam ? state.cam.x : state.mochi.x;
      const camY = state.cam ? state.cam.y : state.mochi.y;
      const mx = vw / 2 + (state.mochi.x - camX) * zoom;
      const my = vh / 2 + (state.mochi.y - camY) * zoom;
      const hasGlasses = Boolean(state.outfit && state.outfit.eyes === "glasses");
      const innerR = hasGlasses ? 150 : 90;
      const outerR = hasGlasses ? 320 : 205;

      ctx.save();
      const mist = ctx.createRadialGradient(mx, my, innerR, mx, my, outerR);
      mist.addColorStop(0, "rgba(20, 184, 166, 0.0)");
      mist.addColorStop(0.55, "rgba(15, 118, 110, 0.28)");
      mist.addColorStop(1, "rgba(13, 74, 88, 0.56)");
      ctx.fillStyle = mist;
      ctx.fillRect(0, 0, vw, vh);

      // Gentle warm lantern halo around Mochi
      const halo = ctx.createRadialGradient(mx, my, 8, mx, my, innerR * 1.1);
      halo.addColorStop(0, "rgba(254, 249, 195, 0.22)");
      halo.addColorStop(1, "rgba(254, 249, 195, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(mx, my, innerR * 1.1, 0, Math.PI * 2);
      ctx.fill();

      // Subtle floating mist sparkles
      for (let i = 0; i < 10; i++) {
        const sx = ((i * 197 + t * 0.03) % (vw + 60)) - 30;
        const sy = ((i * 131 + Math.sin(t * 0.001 + i) * 40) % vh + vh) % vh;
        const alpha = 0.25 + 0.3 * Math.sin(t * 0.004 + i * 1.7);
        ctx.fillStyle = `rgba(254, 249, 195, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (ev.type === "meteor_shower") {
      ctx.save();
      // Gentle twilight tint
      ctx.fillStyle = "rgba(30, 41, 82, 0.14)";
      ctx.fillRect(0, 0, vw, vh);

      // Soft starlight shimmer specks
      for (let i = 0; i < 14; i++) {
        const sx = (i * 163 + 47) % vw;
        const sy = (i * 89 + 29) % Math.max(120, Math.floor(vh * 0.55));
        const a = 0.25 + 0.45 * Math.abs(Math.sin(t * 0.003 + i * 0.9));
        ctx.fillStyle = `rgba(254, 240, 138, ${a.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 2.2 + (i % 2), 0, Math.PI * 2);
        ctx.fill();
      }

      // 2 gentle streaking meteors
      for (let i = 0; i < 2; i++) {
        const prog = ((t * 0.00045 + i * 0.52) % 1);
        const hx = vw * (0.15 + i * 0.42) + prog * 260;
        const hy = vh * (0.04 + i * 0.08) + prog * 150;
        const alpha = Math.sin(prog * Math.PI) * 0.65;
        if (alpha > 0.05) {
          const grad = ctx.createLinearGradient(hx, hy, hx - 70, hy - 38);
          grad.addColorStop(0, `rgba(255, 251, 200, ${alpha.toFixed(2)})`);
          grad.addColorStop(1, "rgba(56, 189, 248, 0)");
          ctx.strokeStyle = grad;
          ctx.lineWidth = 3;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(hx, hy);
          ctx.lineTo(hx - 70, hy - 38);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
  }

  // ==================== RENDER: SEA WORLD-SPACE ====================
  function renderSeaEvent(ctx, state, timeMs) {
    if (!ctx || !state || state.mode !== "sea" || !state.dynamicEvent) return;
    const ev = state.dynamicEvent;
    const t = Number.isFinite(timeMs) ? timeMs : performance.now();

    ctx.save();
    switch (ev.type) {
      case "dolphin_rings": {
        for (let i = 0; i < ev.rings.length; i++) {
          const r = ev.rings[i];
          if (r.passed) continue;
          const pulse = 1 + Math.sin(r.phase) * 0.07;
          ctx.save();
          ctx.translate(r.x, r.y);
          // Outer turquoise glow ring
          ctx.strokeStyle = "rgba(103, 232, 249, 0.55)";
          ctx.lineWidth = 18;
          ctx.beginPath();
          ctx.arc(0, 0, r.r * pulse, 0, Math.PI * 2);
          ctx.stroke();
          // Crisp bright ring core
          ctx.strokeStyle = "#ECFEFF";
          ctx.lineWidth = 6;
          ctx.setLineDash([20, 12]);
          ctx.lineDashOffset = -t * 0.05;
          ctx.beginPath();
          ctx.arc(0, 0, r.r * pulse, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          drawEmoji(ctx, "✨", r.x, r.y - r.r * 0.72, 24);
        }
        if (ev.dolphin) {
          const hop = Math.abs(Math.sin(ev.dolphin.jumpPhase)) * 16;
          ctx.fillStyle = "rgba(255,255,255,0.45)";
          ctx.beginPath();
          ctx.ellipse(ev.dolphin.x, ev.dolphin.y + 14, 24, 9, 0, 0, Math.PI * 2);
          ctx.fill();
          drawEmoji(ctx, "🐬", ev.dolphin.x, ev.dolphin.y - hop, 48);
        }
        break;
      }

      case "whale_fountain": {
        if (ev.whale) {
          const bob = Math.sin(ev.whale.phase) * 6;
          ctx.fillStyle = "rgba(255,255,255,0.35)";
          ctx.beginPath();
          ctx.ellipse(ev.whale.x, ev.whale.y + 18, 56, 22, 0, 0, Math.PI * 2);
          ctx.fill();
          drawEmoji(ctx, "🐋", ev.whale.x, ev.whale.y + bob, 68);
          // Happy water spout animation
          const spoutLift = Math.abs(Math.sin(t * 0.005)) * 18;
          drawEmoji(ctx, "💦", ev.whale.x - 10, ev.whale.y - 44 - spoutLift, 32);
        }
        for (let i = 0; i < ev.crates.length; i++) {
          const c = ev.crates[i];
          if (c.collected) continue;
          const bob = Math.sin(c.phase) * 6;
          drawPulseHalo(ctx, c.x, c.y, 40, "#FDE047", t + i * 240);
          drawEmoji(ctx, "📦", c.x, c.y + bob, 40);
          drawEmoji(ctx, "⭐", c.x + 18, c.y - 20 + bob, 22);
        }
        break;
      }

      case "bubble_whirlpool": {
        const wp = ev.whirlpool;
        if (wp) {
          ctx.save();
          ctx.translate(wp.x, wp.y);
          ctx.rotate(wp.angle);
          for (let ring = 0; ring < 3; ring++) {
            const rad = wp.r - ring * 24;
            ctx.strokeStyle = ring === 0 ? "rgba(186, 230, 253, 0.75)" : "rgba(56, 189, 248, 0.7)";
            ctx.lineWidth = 10 - ring * 2;
            ctx.beginPath();
            ctx.arc(0, 0, rad, ring * 0.8, ring * 0.8 + Math.PI * 1.55);
            ctx.stroke();
          }
          ctx.restore();
          drawEmoji(ctx, "🫧", wp.x, wp.y + Math.sin(t * 0.006) * 5, 36);
        }

        for (let i = 0; i < ev.starfish.length; i++) {
          const sf = ev.starfish[i];
          if (sf.collected) continue;
          const bob = Math.sin(sf.phase) * 5;
          drawPulseHalo(ctx, sf.x, sf.y, 32, "#FB923C", t + i * 200);
          drawEmoji(ctx, "⭐", sf.x, sf.y + bob, 36);
          drawEmoji(ctx, "🫧", sf.x - 16, sf.y - 16 + bob, 18);
        }
        break;
      }
    }
    ctx.restore();
  }

  window.MochiEventsDirector = {
    triggerRandomEvent,
    clearEvent,
    updateEvents,
    findEventInteractive,
    executeEventInteraction,
    getEventQuestTarget,
    renderEventWorld,
    renderEventScreenOverlay,
    renderSeaEvent
  };
})();
