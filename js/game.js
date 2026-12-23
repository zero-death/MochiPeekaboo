/**
 * Peekaboo Mochi: Open Island! (V3 Story-Guided & Weather-Reactive Open World)
 *  - Solves "what am I supposed to do?": Always-clear Top Visual Story Card +
 *    Mochi Urgent Thought Bubbles + Glowing Golden Paw-Print Ground Guide Trail!
 *  - Solves "copy-paste trees": Handcrafted boutique landmarks + Meaningful Situational
 *    Random Events:
 *      1. Sudden Rainstorm! (Voice + [☂️/🏠] Icon -> Grab Umbrella OR Hide under any Roof Shelter -> Rainbow!)
 *      2. Post-Rain Giant Rainbow Gift! (Follow Rainbow Arch -> Open Treasure!)
 *      3. Hot Sunny Heatwave! (Voice + [🍦/👒] Icon -> Get Ice Cream at Cart OR Wear Hat/Shade!)
 *      4. Windy Hat Chase! (Voice + [🌬️➔👒] Icon -> Catch tumbling Sun Hat!)
 *      5. Lost Puppy Rescue! (Voice + [🐶➔🏠] Icon -> Find shivering Puppy & lead to Doghouse!)
 *      6. Hungry Smoothie Cook! (Voice + [🍎+🥛➔🥤] -> Shake Apple + Grab Barn Milk -> Cook at Wok!)
 *      7. Sleepy Nightfall! (Voice + [🌙➔🛏️] -> Walk inside Cut-Away House & sleep into Morning!)
 *  - Studio Reverb Audio + Dynamic BGM + Nature Rain/Birds/Crickets/Ocean + Rhythmic Footsteps!
 */
(function () {
  "use strict";

  const DATA = window.MOCHI_DATA;
  const ART = window.MOCHI_ART;
  const AUDIO = window.MochiAudio;
  const GEN = window.MochiWorldGen;
  const RENDER = window.MochiWorldRenderer;

  const SAVE_KEY = "mochi_openworld_save_v3";
  const OUTFIT_SLOTS = ["hand", "head", "ear", "eyes", "neck", "back", "feet"];
  const FOG_COLS = 24;

  // ==================== PERSISTENT SAVE ====================
  function createDefaultSave() {
    const unlocked = {};
    DATA.items.forEach((it) => { unlocked[it.id] = false; });
    unlocked.apple = true;
    unlocked.boots = true;

    return {
      stars: 0,
      unlocked,
      recipesFound: {},
      onboardingDone: false,
      outfit: { hand: null, head: null, ear: null, eyes: null, neck: null, back: null, feet: "boots" },
      fogMainland: new Array(FOG_COLS * FOG_COLS).fill(false),
      hasNew: false
    };
  }

  function loadSave() {
    const def = createDefaultSave();
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return def;
      const p = JSON.parse(raw);
      def.stars = Math.max(0, Number(p.stars) || 0);
      def.onboardingDone = Boolean(p.onboardingDone);
      if (p.unlocked) {
        DATA.items.forEach((it) => { if (p.unlocked[it.id]) def.unlocked[it.id] = true; });
      }
      if (p.recipesFound && typeof p.recipesFound === "object") def.recipesFound = p.recipesFound;
      if (p.outfit) {
        OUTFIT_SLOTS.forEach((s) => { def.outfit[s] = p.outfit[s] || null; });
      }
      if (Array.isArray(p.fogMainland) && p.fogMainland.length === FOG_COLS * FOG_COLS) {
        def.fogMainland = p.fogMainland.map(Boolean);
      }
      def.hasNew = Boolean(p.hasNew);
      return def;
    } catch (_) {
      return def;
    }
  }

  const save = loadSave();
  function persistSave() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (_) {}
  }

  function getItem(id) { return DATA.items.find((it) => it.id === id); }
  function getDistractor(id) { return DATA.distractors.find((d) => d.id === id); }

  // ==================== WORLD & PLAYER STATE ====================
  const mainlandWorld = GEN.generateMainland();
  const state = {
    world: mainlandWorld,
    weather: "sunny", // 'sunny' | 'rainy' | 'windy' | 'night'
    fogCols: FOG_COLS,
    fogGrid: save.fogMainland,
    outfit: save.outfit,
    currentShelter: null,
    mochi: {
      x: 1900,
      y: 1540,
      tx: 1900,
      ty: 1540,
      vx: 0,
      vy: 0,
      moving: false,
      walkPhase: 0,
      lastStepTick: 0,
      jumpZ: 0,
      jumpVz: 0,
      lookX: 0,
      lookY: 0,
      heldItem: null,
      reaction: null,
      reactionTimer: 0,
      speechText: "Tap Apple Tree!",
      speechTimer: 180
    },
    cam: { x: 1900, y: 1540 },
    camZoom: 0.75,
    zoomPresetIdx: 0,
    viewW: window.innerWidth || 1024,
    viewH: window.innerHeight || 768,
    followers: [],
    particles: [],
    tapRing: null,
    pendingInteraction: null,
    nearestAction: null,
    fishing: null,
    activeQuest: null,
    questTarget: null, // { x, y, icon }
    nextSituationTimer: 1500, // ~25s between spontaneous weather/story situations
    lastSituationIdx: -1,
    currentBiomeId: "village",
    activeBagTab: "kitchen"
  };

  // ==================== DOM REFERENCES ====================
  const canvas = document.getElementById("world-canvas");
  const ctx = canvas.getContext("2d");
  const minimapCanvas = document.getElementById("minimap-canvas");
  const minimapCtx = minimapCanvas.getContext("2d");
  const bigMapCanvas = document.getElementById("big-map-canvas");
  const bigMapCtx = bigMapCanvas.getContext("2d");

  const ctxBtn = document.getElementById("context-action-btn");
  const ctxIcon = document.getElementById("context-action-icon");
  const ctxLabel = document.getElementById("context-action-label");
  const questCardBtn = document.getElementById("quest-card-btn");
  const questFormulaEl = document.getElementById("quest-visual-formula");
  const questTitleEl = document.getElementById("quest-title-text");

  const ZOOM_PRESETS = [
    { id: "wide", mult: 1.0,  icon: "🔍", title: "Wide Island View" },
    { id: "far",  mult: 0.78, icon: "🔭", title: "Panoramic View" },
    { id: "cozy", mult: 1.18, icon: "🔎", title: "Closer View" }
  ];

  function computeCamZoom(vw, vh) {
    // Frame ~1560x1060 world units on iPad so village landmarks & paw trail are all visible at once
    const base = Math.min(vw / 1560, vh / 1060);
    const preset = ZOOM_PRESETS[state.zoomPresetIdx] || ZOOM_PRESETS[0];
    return Math.max(0.42, Math.min(1.12, base * preset.mult));
  }

  let lastCanvasW = 0;
  let lastCanvasH = 0;
  let lastCanvasDpr = 0;

  function resizeCanvas(force = false) {
    const rect = canvas.getBoundingClientRect();
    const vw = Math.max(320, Math.round(rect.width || window.innerWidth || 1024));
    const vh = Math.max(240, Math.round(rect.height || window.innerHeight || 768));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    if (force || vw !== lastCanvasW || vh !== lastCanvasH || dpr !== lastCanvasDpr) {
      lastCanvasW = vw;
      lastCanvasH = vh;
      lastCanvasDpr = dpr;
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      state.viewW = vw;
      state.viewH = vh;
    }
    state.camZoom = computeCamZoom(state.viewW, state.viewH);

    // Defensively prevent accidental viewport scroll offset on iOS WebKit
    if (window.scrollX !== 0 || window.scrollY !== 0) {
      window.scrollTo(0, 0);
    }
  }

  window.addEventListener("resize", () => resizeCanvas(true));
  window.addEventListener("orientationchange", () => {
    resizeCanvas(true);
    setTimeout(() => resizeCanvas(true), 120);
    setTimeout(() => resizeCanvas(true), 350);
  });
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", () => resizeCanvas(true));
  }

  // Strictly block iOS Safari / WebKit pinch-zoom & double-tap zoom so screen never locks zoomed-in!
  ["gesturestart", "gesturechange", "gestureend"].forEach((ev) => {
    document.addEventListener(ev, (e) => e.preventDefault(), { passive: false });
  });
  document.addEventListener("touchstart", (e) => {
    if (e.touches && e.touches.length > 1) e.preventDefault();
  }, { passive: false });
  document.addEventListener("touchmove", (e) => {
    if (e.touches && e.touches.length > 1) e.preventDefault();
  }, { passive: false });
  let lastCanvasTouchEnd = 0;
  canvas.addEventListener("touchend", (e) => {
    const now = Date.now();
    if (now - lastCanvasTouchEnd < 350) {
      e.preventDefault();
    }
    lastCanvasTouchEnd = now;
  }, { passive: false });

  resizeCanvas(true);

  // ==================== SPEECH, STARS & UNLOCK HELPERS ====================
  function mochiSay(text, voiceId, fallbackText) {
    state.mochi.speechText = text;
    state.mochi.speechTimer = 155;
    if (voiceId) {
      AUDIO.playVoice(voiceId, fallbackText || text, { maxWaitMs: 2800 });
    }
  }

  function triggerMochiReaction(name, frames = 115) {
    state.mochi.reaction = name;
    state.mochi.reactionTimer = frames;
  }

  function spawnBurst(wx, wy, count = 14, symbols = null) {
    const colors = ["#FBBF24", "#FB7185", "#38BDF8", "#4ADE80", "#A78BFA"];
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = 1.8 + Math.random() * 3.4;
      state.particles.push({
        x: wx, y: wy,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 1.8,
        size: symbols ? 22 : 5 + Math.random() * 4,
        color: colors[i % colors.length],
        symbol: symbols ? symbols[i % symbols.length] : null,
        life: 1
      });
    }
  }

  function awardStars(amount, wx, wy) {
    const bonus = state.outfit.head === "crown" ? 1 : 0;
    save.stars += amount + bonus;
    persistSave();
    spawnBurst(wx, wy - 16, 15);
    refreshHud();
  }

  function unlockTreasure(itemId, wx, wy, autoHold = false) {
    const item = getItem(itemId);
    if (!item) return;

    if (!save.unlocked[itemId]) {
      save.unlocked[itemId] = true;
      save.hasNew = true;
      persistSave();
      spawnBurst(wx, wy - 20, 18, ["⭐", "✨", item.emoji]);
    }

    if (item.type === "food" && autoHold) {
      state.mochi.heldItem = item.id;
    } else if (item.id === "umbrella") {
      state.outfit.hand = "umbrella";
      persistSave();
    } else if (item.type === "outfit" && !state.outfit[item.slot]) {
      state.outfit[item.slot] = item.id;
      persistSave();
    } else if (item.isPal) {
      addFollowerPal(item.id, wx, wy);
    }
    refreshHud();
  }

  function addFollowerPal(kind, sx, sy) {
    if (state.followers.length >= 5) state.followers.shift();
    if (!state.followers.some((f) => f.kind === kind)) {
      state.followers.push({ kind, x: sx, y: sy, offset: Math.random() * 6.28 });
    }
    refreshHud();
  }

  // ==================== STORY QUEST & SITUATIONAL WEATHER DIRECTOR ====================
  function setQuest(questObj, speakNow = true) {
    state.activeQuest = questObj;
    questFormulaEl.textContent = questObj.formula;
    questTitleEl.textContent = questObj.title;

    questCardBtn.classList.remove("urgent-rain", "urgent-sun", "urgent-event");
    if (questObj.urgency) {
      questCardBtn.classList.add(questObj.urgency);
    }

    updateQuestTargetCoords();
    if (speakNow && questObj.voiceId) {
      mochiSay(questObj.speech || questObj.title, questObj.voiceId, questObj.voiceText);
    }
    refreshHud();
  }

  // Dynamically compute nearest target for the Glowing Golden Paw-Print Trail!
  function updateQuestTargetCoords() {
    const q = state.activeQuest;
    const w = state.world;
    const m = state.mochi;
    if (!q) {
      state.questTarget = null;
      return;
    }

    if (q.type === "onboard_apple") {
      const drop = w.groundDrops.find((d) => d.itemId === "apple");
      if (drop) {
        state.questTarget = { x: drop.x, y: drop.y, icon: "🍎" };
      } else {
        const tree = w.trees.find((t) => t.kind === "apple") || w.trees[0];
        state.questTarget = tree ? { x: tree.x, y: tree.y, icon: "🍎" } : null;
      }
      return;
    }

    if (q.type === "onboard_duck") {
      const duck = w.wanderingPals.find((n) => n.kind === "duck" && !n.following) || w.wanderingPals[0];
      state.questTarget = duck ? { x: duck.x, y: duck.y, icon: "🦆" } : null;
      return;
    }

    if (q.type === "rainstorm") {
      // Strongly prefer guiding to an available Umbrella Stand first so toddler sees Umbrella right away!
      const options = [];
      (w.umbrellaStands || []).forEach((u) => {
        if (u.hasUmbrella) options.push({ x: u.x, y: u.y, icon: "☂️", d: Math.hypot(u.x - m.x, u.y - m.y) * 0.55 });
      });
      if (w.cottage) {
        options.push({ x: w.cottage.doorX, y: w.cottage.doorY - 20, icon: "🏠", d: Math.hypot(w.cottage.doorX - m.x, w.cottage.doorY - m.y) });
      }
      (w.shelters || []).forEach((s) => {
        options.push({ x: s.x, y: s.y, icon: "🏠", d: Math.hypot(s.x - m.x, s.y - m.y) });
      });
      options.sort((a, b) => a.d - b.d);
      state.questTarget = options[0] || null;
      return;
    }

    if (q.type === "rainbow_gift" && w.rainbow && !w.rainbow.opened) {
      state.questTarget = { x: w.rainbow.x + 18, y: w.rainbow.y, icon: "🌈" };
      return;
    }

    if (q.type === "hot_sun") {
      if (w.iceCreamCart) {
        state.questTarget = { x: w.iceCreamCart.x, y: w.iceCreamCart.y, icon: "🍦" };
      } else if (w.shelters?.[0]) {
        state.questTarget = { x: w.shelters[0].x, y: w.shelters[0].y, icon: "⛱️" };
      }
      return;
    }

    if (q.type === "windy_hat" && w.flyingHat) {
      state.questTarget = { x: w.flyingHat.x, y: w.flyingHat.y, icon: "👒" };
      return;
    }

    if (q.type === "lost_puppy" && w.lostPuppy) {
      if (!w.lostPuppy.followingToHome) {
        state.questTarget = { x: w.lostPuppy.x, y: w.lostPuppy.y, icon: "🐶" };
      } else if (w.doghouse) {
        state.questTarget = { x: w.doghouse.x, y: w.doghouse.y + 15, icon: "🏠" };
      }
      return;
    }

    if (q.type === "cook_smoothie" && w.wok) {
      const hasApple = m.heldItem === "apple" || w.wok.slots.includes("apple");
      const hasMilk = m.heldItem === "milk" || w.wok.slots.includes("milk");
      if (m.heldItem === "apple" || m.heldItem === "milk") {
        state.questTarget = { x: w.wok.x, y: w.wok.y, icon: "🍳" };
      } else if (!hasApple) {
        const at = w.trees.find((t) => t.kind === "apple") || w.trees[0];
        state.questTarget = at ? { x: at.x, y: at.y, icon: "🍎" } : null;
      } else if (!hasMilk && w.milkBarn) {
        state.questTarget = { x: w.milkBarn.x, y: w.milkBarn.y, icon: "🥛" };
      } else {
        state.questTarget = { x: w.wok.x, y: w.wok.y, icon: "🍳" };
      }
      return;
    }

    if (q.type === "sleepy_night") {
      if (w.cottage) {
        state.questTarget = { x: w.cottage.bed.x, y: w.cottage.bed.y, icon: "🛏️" };
      } else if (w.shelters?.[0]) {
        state.questTarget = { x: w.shelters[0].x, y: w.shelters[0].y, icon: "🌙" };
      }
      return;
    }

    if (q.type === "peekaboo_hunt") {
      const unrevealed = w.hidingSpots.filter((h) => !h.revealed && h.contentKind === "item");
      if (unrevealed.length > 0) {
        unrevealed.sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(b.x - m.x, b.y - m.y));
        state.questTarget = { x: unrevealed[0].x, y: unrevealed[0].y, icon: "👀" };
      } else {
        state.questTarget = null;
      }
      return;
    }

    state.questTarget = null;
  }

  // Trigger a Dramatic Situational Story Event!
  function startRainstormEvent() {
    state.weather = "rainy";
    // Fold away umbrella at start of sudden shower if Mochi wasn't actively holding it, or keep umbrella stands stocked!
    state.outfit.hand = null;
    (state.world.umbrellaStands || []).forEach((u) => { u.hasUmbrella = true; });
    AUDIO.playSfx("thunder_soft");
    setQuest({
      type: "rainstorm",
      urgency: "urgent-rain",
      formula: "🌧️ ➔ ☂️ / 🏠",
      title: "Rain! Find Umbrella or Roof!",
      speech: "Uh-oh! Rain! Find Umbrella!",
      voiceId: "ev_rain_alert",
      voiceText: "Uh-oh! Rain! Find an umbrella, or hide inside!"
    }, true);
  }

  function spawnRainbowAfterRain() {
    state.weather = "sunny";
    const w = state.world;
    const rx = Math.max(700, Math.min(w.width - 700, state.mochi.x + (state.mochi.x > w.cx ? -380 : 380)));
    const ry = Math.max(650, Math.min(w.height - 650, state.mochi.y + 80));
    const prizes = ["crown", "cape", "flower", "guitar", "cake", "bowtie"];
    w.rainbow = {
      x: rx,
      y: ry,
      opened: false,
      rewardId: prizes[Math.floor(Math.random() * prizes.length)]
    };
    AUDIO.playSfx("sparkle");
    setQuest({
      type: "rainbow_gift",
      urgency: "urgent-event",
      formula: "🌈 ➔ 🎁",
      title: "Follow the Rainbow!",
      speech: "Wow! A rainbow!",
      voiceId: "ev_rainbow_spawn",
      voiceText: "Wow! A rainbow! Follow the rainbow!"
    }, true);
  }

  function startHotSunEvent() {
    state.weather = "sunny";
    state.outfit.hand = null;
    if (state.outfit.head === "hat") state.outfit.head = null;
    AUDIO.playSfx("radar");
    setQuest({
      type: "hot_sun",
      urgency: "urgent-sun",
      formula: "☀️🥵 ➔ 🍦 / ⛱️",
      title: "Hot Sun! Get Ice Cream or Shade!",
      speech: "Phew! Hot sun! Get Ice Cream!",
      voiceId: "ev_hot_alert",
      voiceText: "Phew! Hot sun! Find ice cream or shade!"
    }, true);
  }

  function startWindyHatEvent() {
    state.weather = "windy";
    if (state.outfit.head === "hat") state.outfit.head = null;
    const w = state.world;
    w.flyingHat = {
      x: Math.max(700, Math.min(w.width - 700, state.mochi.x + 260)),
      y: Math.max(650, Math.min(w.height - 650, state.mochi.y - 60)),
      angle: Math.random() * 6.28
    };
    AUDIO.playSfx("whoosh");
    setQuest({
      type: "windy_hat",
      urgency: "urgent-event",
      formula: "🍃💨 ➔ 👒",
      title: "Windy! Catch Flying Hat!",
      speech: "Oh no! Catch the hat!",
      voiceId: "ev_wind_alert",
      voiceText: "Oh no! Windy! Catch the flying hat!"
    }, true);
  }

  function startLostPuppyEvent() {
    if (state.world.isMystery || !state.world.doghouse) {
      startRainstormEvent();
      return;
    }
    state.weather = "sunny";
    state.world.lostPuppy = {
      x: 1680,
      y: 980,
      followingToHome: false
    };
    AUDIO.playSfx("bark");
    setQuest({
      type: "lost_puppy",
      urgency: "urgent-event",
      formula: "🐶😢 ➔ 🏠🦴",
      title: "Lead Lost Puppy to Doghouse!",
      speech: "Puppy is lost! Let's help!",
      voiceId: "ev_lost_puppy",
      voiceText: "Listen! Puppy is lost! Let's find Dog!"
    }, true);
  }

  function startCookSmoothieEvent() {
    state.weather = "sunny";
    AUDIO.playSfx("radar");
    setQuest({
      type: "cook_smoothie",
      urgency: "",
      formula: "🍎 + 🥛 ➔ 🍳",
      title: "Hungry! Cook Apple + Milk!",
      speech: "Let's cook Apple Milk!",
      voiceId: "ev_cook_quest",
      voiceText: "Tummy hungry! Let's cook apple milk!"
    }, true);
  }

  function startSleepyNightEvent() {
    state.weather = "night";
    AUDIO.playSfx("sparkle");
    setQuest({
      type: "sleepy_night",
      urgency: "",
      formula: "🌙🥱 ➔ 🛏️",
      title: "Sleepy Night! Go Home to Bed!",
      speech: "Yawn! Time for bed!",
      voiceId: "ev_sleepy_night",
      voiceText: "Yawn! Sleepy night! Go to bed!"
    }, true);
  }

  function startGentlePeekabooQuest() {
    state.weather = "sunny";
    state.world.flyingHat = null;
    // Refresh a couple hiding spots if needed
    const unrevealed = state.world.hidingSpots.filter((h) => !h.revealed && h.contentKind === "item");
    if (unrevealed.length === 0) {
      state.world.hidingSpots.forEach((h, i) => { if (i % 2 === 0) h.revealed = false; });
    }
    setQuest({
      type: "peekaboo_hunt",
      urgency: "",
      formula: "🌿👀 ➔ 🐾",
      title: "Find Hiding Peekaboo Friend!",
      speech: "Peekaboo! Find friends!",
      voiceId: "peekaboo",
      voiceText: "Peekaboo!"
    }, false);
  }

  function triggerNextRandomSituation() {
    const events = [
      startRainstormEvent,
      startWindyHatEvent,
      startHotSunEvent,
      startLostPuppyEvent,
      startCookSmoothieEvent,
      startSleepyNightEvent
    ];
    let idx = (state.lastSituationIdx + 1) % events.length;
    if (state.world.isMystery && events[idx] === startLostPuppyEvent) {
      idx = 0;
    }
    state.lastSituationIdx = idx;
    state.nextSituationTimer = 2100; // ~35s breathing room per event
    events[idx]();
  }

  function completeCurrentSituation() {
    state.nextSituationTimer = 1150; // ~19s peaceful free play before next surprise situation!
    startGentlePeekabooQuest();
  }

  // ==================== BOOT ONBOARDING OR STORY ====================
  function initStartingQuest(speakNow = false) {
    if (!save.onboardingDone) {
      setQuest({
        type: "onboard_apple",
        urgency: "",
        formula: "🍎🌳 ➔ 🤚",
        title: "Tap Apple Tree to get Apple!",
        speech: "Tap the Apple Tree!",
        voiceId: "ev_first_apple",
        voiceText: "Hi! Tap the apple tree to shake an apple!"
      }, speakNow);
    } else if (speakNow) {
      startRainstormEvent();
    } else {
      startGentlePeekabooQuest();
    }
  }

  // ==================== HUD REFRESH ====================
  function refreshHud() {
    document.getElementById("hud-star-count").textContent = String(save.stars);
    const unlockedCount = DATA.items.filter((it) => save.unlocked[it.id]).length;
    document.getElementById("hud-dex-count").textContent = `${unlockedCount}/${DATA.items.length}`;

    document.getElementById("hud-new-dot").classList.toggle("hidden", !save.hasNew);
    document.getElementById("btn-sail-home-hud").classList.toggle("hidden", !state.world.isMystery);

    const paradeEl = document.getElementById("hud-parade-icons");
    paradeEl.textContent = state.followers.length === 0
      ? "🐾 0"
      : state.followers.map((f) => getItem(f.kind)?.emoji || "🐾").join("");

    // Weather Pill Active Highlight
    document.querySelectorAll(".weather-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.weather === state.weather);
    });

    // BGM Button state
    const bgmBtn = document.getElementById("btn-bgm-toggle");
    const on = AUDIO.isBgmEnabled();
    bgmBtn.className = `hud-circle-btn ${on ? "music-on" : "music-off"}`;
    document.getElementById("bgm-icon").textContent = on ? "🎵" : "🔇";

    // Camera Zoom Button state
    const zoomBtn = document.getElementById("btn-zoom-toggle");
    const zoomIcon = document.getElementById("zoom-icon");
    if (zoomBtn && zoomIcon) {
      const preset = ZOOM_PRESETS[state.zoomPresetIdx] || ZOOM_PRESETS[0];
      zoomIcon.textContent = preset.icon;
      zoomBtn.title = preset.title;
    }
  }

  // ==================== FOG OF WAR ====================
  function revealFogAround(wx, wy) {
    const w = state.world;
    const gxC = Math.floor((wx / w.width) * FOG_COLS);
    const gyC = Math.floor((wy / w.height) * FOG_COLS);
    let changed = false;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy > 10) continue;
        const gx = gxC + dx;
        const gy = gyC + dy;
        if (gx >= 0 && gx < FOG_COLS && gy >= 0 && gy < FOG_COLS) {
          const idx = gy * FOG_COLS + gx;
          if (!state.fogGrid[idx]) {
            state.fogGrid[idx] = true;
            changed = true;
          }
        }
      }
    }
    if (changed && !w.isMystery) persistSave();
  }

  function getExploredPercent() {
    let land = 0, open = 0;
    const w = state.world;
    const cw = w.width / FOG_COLS, ch = w.height / FOG_COLS;
    for (let gy = 0; gy < FOG_COLS; gy++) {
      for (let gx = 0; gx < FOG_COLS; gx++) {
        if (GEN.isOnLand(w, (gx + 0.5) * cw, (gy + 0.5) * ch, -60)) {
          land++;
          if (state.fogGrid[gy * FOG_COLS + gx]) open++;
        }
      }
    }
    return Math.min(100, Math.round((open / Math.max(1, land)) * 100));
  }

  // ==================== INTERACTION TARGETING ====================
  function clampTargetToWalkable(wx, wy) {
    const w = state.world;
    if (w.piers) {
      for (const key of ["fish", "sail"]) {
        const p = w.piers[key];
        if (p && Math.abs(wx - p.x) < p.w * 0.95 && wy >= p.y - p.h * 0.7 && wy <= p.y + p.h * 1.15) {
          return { x: p.x, y: key === "fish" ? p.y + p.h / 2 - 34 : p.y + 34 };
        }
      }
    }
    if (GEN.isOnLand(w, wx, wy, 65)) return { x: wx, y: wy };
    const ang = Math.atan2((wy - w.cy) / w.ryScale, (wx - w.cx) / w.rxScale);
    const maxR = GEN.getIslandRadius(ang, w.islandRadius, w.coastSeed) - 75;
    return {
      x: w.cx + Math.cos(ang) * maxR * w.rxScale,
      y: w.cy + Math.sin(ang) * maxR * w.ryScale
    };
  }

  function findInteractiveAt(wx, wy, radius = 92) {
    const w = state.world;
    const candidates = [];
    const check = (type, obj, ox, oy, r, icon, label) => {
      const d = Math.hypot(wx - ox, wy - oy);
      if (d <= r) candidates.push({ type, obj, x: ox, y: oy, d, icon, label });
    };

    if (w.rainbow && !w.rainbow.opened) {
      check("rainbow", w.rainbow, w.rainbow.x + 18, w.rainbow.y, radius + 35, "🌈", "Rainbow Gift!");
    }
    if (w.flyingHat) {
      check("flying_hat", w.flyingHat, w.flyingHat.x, w.flyingHat.y, radius + 30, "👒", "Catch Hat!");
    }
    if (w.lostPuppy && !w.lostPuppy.followingToHome) {
      check("lost_puppy", w.lostPuppy, w.lostPuppy.x, w.lostPuppy.y, radius + 20, "🐶", "Help Puppy!");
    }
    for (const us of w.umbrellaStands || []) {
      if (us.hasUmbrella) check("umbrella_stand", us, us.x, us.y, radius + 20, "☂️", "Get Umbrella!");
    }
    if (w.iceCreamCart) {
      check("icecream_cart", w.iceCreamCart, w.iceCreamCart.x, w.iceCreamCart.y, radius + 25, "🍦", "Ice Cream!");
    }
    if (w.milkBarn) {
      check("milk_barn", w.milkBarn, w.milkBarn.x, w.milkBarn.y, radius + 35, "🥛", "Fresh Milk!");
    }
    for (const gd of w.groundDrops) {
      const it = getItem(gd.itemId);
      check("drop", gd, gd.x, gd.y, radius, it?.emoji || "✨", `Pick ${it?.word || ""}!`);
    }
    for (const npc of w.wanderingPals) {
      if (!npc.following) {
        const want = getItem(npc.cravingId);
        const canFeed = state.mochi.heldItem === npc.cravingId;
        check("npc", npc, npc.x, npc.y, radius + 15, canFeed ? "🎁" : npc.kind === "duck" ? "🦆" : "🐶", canFeed ? `Give ${want.word}!` : `${want.word}?`);
      }
    }
    for (const h of w.hidingSpots) {
      if (!h.revealed) check("hide", h, h.x, h.y, radius + 10, "👀", "Peekaboo!");
    }
    for (const t of w.trees) {
      if (t.fruitsLeft > 0) check("tree", t, t.x, t.y, radius + 20, "🤚", "Shake!");
    }
    if (w.wok) {
      check("wok", w.wok, w.wok.x, w.wok.y, radius + 25, "🍳", state.mochi.heldItem ? "Add Food!" : "Cook!");
    }
    if (w.bell) {
      check("bell", w.bell, w.bell.x, w.bell.y, radius + 20, "🔔", "Next Event!");
    }
    if (w.cottage) {
      check("bed", w.cottage.bed, w.cottage.bed.x, w.cottage.bed.y, radius, "🛏️", "Sleep!");
      check("wardrobe", w.cottage.wardrobe, w.cottage.wardrobe.x, w.cottage.wardrobe.y, radius, "👗", "Dress Up!");
    }
    for (const ch of w.chests) {
      if (!ch.opened) check("chest", ch, ch.x, ch.y, radius, "🍰", "Take!");
    }
    for (const rp of w.ruinPlates) {
      if (!rp.opened && rp.activated) check("ruin_chest", rp, rp.chestX, rp.chestY, radius + 10, "🎁", "Treasure!");
    }
    for (const sm of w.sandMounds) {
      if (!sm.dug) check("sand", sm, sm.x, sm.y, radius, "⛏️", "Dig!");
    }
    if (w.car && !w.car.occupied) {
      check("car", w.car, w.car.x, w.car.y, radius + 25, "🚗", "Drive!");
    }
    if (w.piers?.fish) {
      check("fish_pier", w.piers.fish, w.piers.fish.x, w.piers.fish.y + w.piers.fish.h * 0.32, radius + 78, "🎣", "Fish!");
    }
    if (w.piers?.sail) {
      const isHome = w.piers.sail.isReturnDock;
      check("sail_pier", w.piers.sail, w.piers.sail.x, w.piers.sail.y + w.piers.sail.h * 0.25, radius + 62, "⛵", isHome ? "Sail Home!" : "Mystery Island!");
    }

    candidates.sort((a, b) => a.d - b.d);
    return candidates[0] || null;
  }

  // ==================== EXECUTE INTERACTIONS ====================
  function executeInteraction(act) {
    if (!act) return;
    const w = state.world;
    const m = state.mochi;
    AUDIO.unlock();

    switch (act.type) {
      case "umbrella_stand": {
        act.obj.hasUmbrella = false;
        save.unlocked.umbrella = true;
        state.outfit.hand = "umbrella";
        persistSave();
        AUDIO.playSfx("umbrella_open");
        spawnBurst(m.x, m.y - 50, 18, ["☂️", "✨", "⭐"]);
        awardStars(3, m.x, m.y);
        mochiSay("Yay! My umbrella!", "ev_umbrella_safe", "Yay! My umbrella! Dry and cozy!");
        if (state.activeQuest?.type === "rainstorm") {
          setTimeout(() => {
            if (state.activeQuest?.type === "rainstorm") spawnRainbowAfterRain();
          }, 3600);
        }
        refreshHud();
        break;
      }

      case "rainbow": {
        w.rainbow.opened = true;
        AUDIO.playSfx("win");
        const it = getItem(w.rainbow.rewardId);
        unlockTreasure(it.id, act.x, act.y, false);
        awardStars(4, act.x, act.y);
        spawnBurst(act.x, act.y - 30, 24, ["🌈", "⭐", it.emoji]);
        mochiSay(`Rainbow ${it.word}!`, "ev_rainbow_win", "Yay! Rainbow treasure!");
        completeCurrentSituation();
        break;
      }

      case "flying_hat": {
        w.flyingHat = null;
        state.weather = "sunny";
        save.unlocked.hat = true;
        state.outfit.head = "hat";
        persistSave();
        AUDIO.playSfx("win");
        awardStars(3, m.x, m.y);
        spawnBurst(m.x, m.y - 40, 18, ["👒", "⭐", "✨"]);
        mochiSay("Got it! Cute hat!", "ev_wind_catch", "Got it! Cute hat!");
        completeCurrentSituation();
        break;
      }

      case "lost_puppy": {
        w.lostPuppy.followingToHome = true;
        AUDIO.playSfx("bark");
        spawnBurst(act.x, act.y - 20, 12, ["🐶", "❤️"]);
        mochiSay("Follow me home, Dog!", "ow_follow_me", "Yay! Follow me!");
        updateQuestTargetCoords();
        break;
      }

      case "icecream_cart": {
        AUDIO.playSfx("freeze");
        unlockTreasure("icecream", act.x, act.y, false);
        triggerMochiReaction("cold_freeze", 125);
        awardStars(2, act.x, act.y);
        spawnBurst(m.x, m.y - 30, 16, ["🍦", "❄️", "✨"]);
        if (state.activeQuest?.type === "hot_sun") {
          mochiSay("Mmm! Cool ice cream!", "ev_hot_cool", "Mmm! Cool and yummy!");
          completeCurrentSituation();
        } else {
          mochiSay("Brrr! Cold ice cream!", "react_icecream", "Brrr! Cold ice cream!");
        }
        break;
      }

      case "milk_barn": {
        AUDIO.playSfx("pop");
        unlockTreasure("milk", act.x, act.y, true);
        spawnBurst(act.x, act.y - 30, 12, ["🥛", "✨"]);
        mochiSay("Fresh Milk!", "word_milk", "Milk!");
        updateQuestTargetCoords();
        break;
      }

      case "tree": {
        const t = act.obj;
        t.shake = 22;
        AUDIO.playSfx("open_lid");
        if (t.fruitsLeft > 0) {
          t.fruitsLeft--;
          t.regrowTimer = 850;
          const dropX = t.x + (Math.random() * 70 - 35);
          const dropY = t.y + 42;
          w.groundDrops.push({ id: `drop_${Date.now()}`, itemId: t.kind, x: dropX, y: dropY });
          const item = getItem(t.kind);
          unlockTreasure(t.kind, dropX, dropY, false);
          if (t.golden) awardStars(2, t.x, t.y - 40);
          mochiSay(`${item.word}!`, `word_${item.id}`, item.wordText);
          updateQuestTargetCoords();
        }
        break;
      }

      case "drop": {
        const idx = w.groundDrops.indexOf(act.obj);
        if (idx >= 0) w.groundDrops.splice(idx, 1);
        const item = getItem(act.obj.itemId);
        if (item) {
          AUDIO.playSfx("pop");
          unlockTreasure(item.id, act.x, act.y, item.type === "food");
          awardStars(1, act.x, act.y);
          if (item.type === "toy" && !item.isPal) {
            playWithToy(item);
          } else {
            mochiSay(item.wordText, `word_${item.id}`, item.wordText);
          }

          if (state.activeQuest?.type === "onboard_apple" && item.id === "apple") {
            setQuest({
              type: "onboard_duck",
              urgency: "",
              formula: "🍎 ➔ 🦆",
              title: "Give Apple to Hungry Duck!",
              speech: "Give Apple to Duck!",
              voiceId: "ev_feed_duck",
              voiceText: "Look! Hungry Duck wants apple!"
            }, true);
          } else {
            updateQuestTargetCoords();
          }
        }
        break;
      }

      case "hide": {
        const h = act.obj;
        if (h.revealed) break;
        h.revealed = true;
        AUDIO.playSfx("open_door");
        if (h.contentKind === "distractor") {
          const dist = getDistractor(h.contentId);
          AUDIO.playSfx(dist.id === "sock" ? "ew" : "giggle");
          triggerMochiReaction(dist.mochiFace || "surprised", 105);
          spawnBurst(h.x, h.y - 20, 12, [dist.emoji, "✨"]);
          mochiSay(dist.text, dist.voiceId, dist.text);
        } else {
          const item = getItem(h.contentId);
          AUDIO.playSfx(item.sfxType || "snap");
          unlockTreasure(item.id, h.x, h.y, item.type === "food");
          awardStars(2, h.x, h.y);
          mochiSay(`Peekaboo! ${item.word}!`, `react_${item.id}`, item.reactText);
          if (state.activeQuest?.type === "peekaboo_hunt") {
            updateQuestTargetCoords();
          }
        }
        break;
      }

      case "npc": {
        const npc = act.obj;
        const want = getItem(npc.cravingId);
        if (m.heldItem === npc.cravingId) {
          m.heldItem = null;
          npc.following = true;
          npc.hopAnim = 28;
          AUDIO.playSfx("win");
          addFollowerPal(npc.kind, npc.x, npc.y);
          unlockTreasure(npc.kind, npc.x, npc.y, false);
          awardStars(3, npc.x, npc.y);
          mochiSay("Yay! Follow me!", "ow_follow_me", "Yay! Follow me!");

          if (state.activeQuest?.type === "onboard_duck") {
            save.onboardingDone = true;
            persistSave();
            setTimeout(() => startRainstormEvent(), 2200);
          }
        } else {
          npc.hopAnim = 18;
          const palItem = getItem(npc.kind);
          AUDIO.playSfx(palItem?.sfxType || "pop");
          mochiSay(`${want.word}, please!`, `ask_${want.id}`, want.askText);
        }
        break;
      }

      case "wok": {
        const wk = act.obj;
        if (m.heldItem && getItem(m.heldItem)?.type === "food") {
          wk.slots.push(m.heldItem);
          const added = getItem(m.heldItem);
          m.heldItem = null;
          AUDIO.playSfx("sizzle");
          refreshHud();
          if (wk.slots.length >= 2) {
            const [a, b] = wk.slots;
            wk.slots = [];
            cookTwoIngredients(a, b, wk.x, wk.y);
            if (state.activeQuest?.type === "cook_smoothie") {
              completeCurrentSituation();
            }
          } else {
            mochiSay(`Added ${added.word}! +1 more!`, `word_${added.id}`, added.wordText);
            updateQuestTargetCoords();
          }
        } else {
          openBagModal("kitchen");
        }
        break;
      }

      case "bell": {
        act.obj.ringAnim = 30;
        AUDIO.playSfx("sparkle");
        triggerNextRandomSituation();
        break;
      }

      case "bed": {
        if (state.weather === "night" || state.activeQuest?.type === "sleepy_night") {
          state.weather = "sunny";
          AUDIO.playSfx("win");
          awardStars(3, m.x, m.y);
          spawnBurst(m.x, m.y - 30, 18, ["☀️", "⭐", "✨"]);
          mochiSay("Good morning! Sunny day!", "ev_good_morning", "Good morning! Sunny day!");
          completeCurrentSituation();
        } else {
          startSleepyNightEvent();
        }
        break;
      }

      case "wardrobe":
        openBagModal("bedroom");
        break;

      case "chest": {
        const ch = act.obj;
        ch.opened = true;
        ch.respawnTimer = 1100;
        AUDIO.playSfx("open_lid");
        const it = getItem(ch.rewardId);
        unlockTreasure(it.id, ch.x, ch.y, it.type === "food");
        awardStars(1, ch.x, ch.y);
        mochiSay(it.wordText, `word_${it.id}`, it.wordText);
        break;
      }

      case "ruin_chest": {
        const rp = act.obj;
        rp.opened = true;
        AUDIO.playSfx("win");
        const it = getItem(rp.rewardId);
        unlockTreasure(it.id, rp.chestX, rp.chestY, false);
        if (it.type === "outfit") {
          state.outfit[it.slot] = it.id;
          persistSave();
        }
        awardStars(3, rp.chestX, rp.chestY);
        mochiSay(it.reactText, `react_${it.id}`, it.reactText);
        refreshHud();
        break;
      }

      case "sand": {
        const sm = act.obj;
        sm.dug = true;
        sm.regrowTimer = 1200;
        AUDIO.playSfx("dig");
        if (sm.rewardId === "bubbles") {
          const dist = getDistractor("bubbles");
          spawnBurst(sm.x, sm.y, 14, ["🫧", "✨"]);
          mochiSay(dist.text, dist.voiceId, dist.text);
        } else {
          const it = getItem(sm.rewardId);
          unlockTreasure(it.id, sm.x, sm.y, it.type === "food");
          awardStars(2, sm.x, sm.y);
          mochiSay(`Dig! ${it.word}!`, `word_${it.id}`, it.wordText);
        }
        break;
      }

      case "car": {
        w.car.occupied = true;
        m.x = w.car.x; m.y = w.car.y;
        save.unlocked.car = true;
        persistSave();
        AUDIO.playSfx("beep");
        mochiSay("Vroom! Red car!", "react_car", "Vroom! Red car!");
        refreshHud();
        break;
      }

      case "fish_pier": {
        startFishing(act.obj);
        break;
      }

      case "sail_pier": {
        cancelFishing();
        if (w.isMystery) sailBackToMainland();
        else sailToNewMysteryIsland();
        break;
      }
    }
  }

  // ==================== INTERACTIVE FISHING (ANGLING WITH MISS CHANCE) ====================
  function ensureFishShadowsInitialized(fp) {
    if (!fp || !Array.isArray(fp.fishShadows)) return;
    const baseY = fp.y + fp.h / 2 + 82;
    fp.fishShadows.forEach((fs, idx) => {
      if (fs.x == null || fs.y == null) {
        fs.x = fp.x + Math.cos(fs.angle) * fs.dist;
        fs.y = baseY + Math.sin(fs.angle) * (fs.dist * 0.38);
        fs.heading = fs.angle + Math.PI / 2;
        fs.baseOffset = idx * 1.7;
      }
    });
  }

  function cancelFishing() {
    if (!state.fishing) return;
    state.fishing = null;
    ctxBtn.classList.remove("urgent-pull");
  }

  function startFishing(fp) {
    if (!fp) return;
    if (state.fishing) {
      if (state.fishing.phase === "biting") {
        pullFishingLine(false, false);
      } else if (state.fishing.phase === "waiting") {
        pullFishingLine(true, false);
      }
      return;
    }

    const w = state.world;
    const m = state.mochi;

    // Step out of the Red Car nicely onto the wooden pier before casting!
    if (w.car && w.car.occupied) {
      w.car.occupied = false;
      w.car.x = fp.x;
      w.car.y = fp.y - fp.h / 2 - 44;
      AUDIO.playSfx("pop");
      refreshHud();
    }

    ensureFishShadowsInitialized(fp);

    const standX = fp.x;
    const standY = fp.y + fp.h / 2 - 34;
    m.x = standX;
    m.y = standY;
    m.tx = standX;
    m.ty = standY;
    m.vx = 0;
    m.vy = 0;
    m.moving = false;
    m.lookX = 0;
    m.lookY = 2.0;

    const targetX = fp.x + (Math.random() * 96 - 48);
    const targetY = fp.y + fp.h / 2 + 68 + Math.random() * 44;
    const willBite = Math.random() < 0.76; // 76% chance a fish bites; 24% chance fish are shy (no bite)
    const waitDuration = 95 + Math.floor(Math.random() * 90);
    const nibbleTimes = willBite
      ? (Math.random() < 0.55
          ? [Math.floor(waitDuration * 0.36), Math.floor(waitDuration * 0.72)]
          : [Math.floor(waitDuration * 0.52)])
      : [Math.floor(waitDuration * 0.54)];

    state.fishing = {
      pier: fp,
      phase: "casting",
      timer: 0,
      duration: 26,
      waitDuration,
      bobberStartX: standX + 20,
      bobberStartY: standY - 10,
      bobberX: standX + 20,
      bobberY: standY - 10,
      targetX,
      targetY,
      willBite,
      nibbleTimes,
      nibbleAnim: 0,
      outcome: null,
      ripples: [],
      activeFishIdx: Math.floor(Math.random() * Math.max(1, (fp.fishShadows || []).length)),
      escapeFish: null
    };

    AUDIO.playSfx("cast");
    mochiSay("Casting... 🎣", null);
  }

  function addFishingRipple(f, x, y, maxR = 38) {
    if (!f) return;
    f.ripples.push({ x, y, r: 5, maxR, alpha: 0.92 });
  }

  function pullFishingLine(isEarly, isAuto = false) {
    const f = state.fishing;
    if (!f || (f.phase !== "waiting" && f.phase !== "biting")) return;

    if (isEarly) {
      f.outcome = "too_early";
      f.phase = "reeling";
      f.timer = 0;
      f.duration = 28;
      AUDIO.playSfx("reel");
      addFishingRipple(f, f.targetX, f.targetY, 34);
      mochiSay("Pulling up...", null);
      return;
    }

    // Decide catch vs miss with genuine chance of not catching a fish!
    const roll = Math.random();
    if (!isAuto) {
      // Timely player pull: ~76% catch (overall ~58% catch, ~42% miss including no-bite!)
      if (roll < 0.76) f.outcome = "caught";
      else if (roll < 0.92) f.outcome = "escaped";
      else f.outcome = "bubbles";
    } else {
      // Late auto-pull (didn't tap Pull in time): ~45% catch, ~55% miss!
      if (roll < 0.45) f.outcome = "caught";
      else if (roll < 0.88) f.outcome = "escaped";
      else f.outcome = "bubbles";
    }

    f.phase = "reeling";
    f.timer = 0;
    f.duration = 36;
    AUDIO.playSfx("reel");
    addFishingRipple(f, f.targetX, f.targetY, 52);

    if (f.outcome === "escaped") {
      AUDIO.playSfx("splash");
      const dir = Math.random() < 0.5 ? -1 : 1;
      f.escapeFish = {
        x: f.targetX,
        y: f.targetY,
        vx: dir * (3.4 + Math.random() * 1.4),
        vy: 2.3 + Math.random() * 1.2,
        alpha: 0.82
      };
      spawnBurst(f.targetX, f.targetY, 10, ["💦", "💧"]);
    }
  }

  function updateFishShadowsAndFishing() {
    const w = state.world;
    const m = state.mochi;
    const fp = w.piers?.fish;

    if (fp && Array.isArray(fp.fishShadows)) {
      ensureFishShadowsInitialized(fp);
      const baseY = fp.y + fp.h / 2 + 82;
      const f = state.fishing && state.fishing.pier === fp ? state.fishing : null;

      fp.fishShadows.forEach((fs, idx) => {
        const isActive = Boolean(f && idx === f.activeFishIdx);
        if (isActive && (f.phase === "waiting" || f.phase === "biting")) {
          // Curious fish swims toward the bobber, sniffs it, and either bites or turns away!
          const shyRetreat = !f.willBite && f.phase === "waiting" && f.timer > f.waitDuration * 0.62;
          let gx = f.targetX + Math.cos(f.timer * 0.06) * (f.phase === "biting" ? 4 : 18);
          let gy = f.targetY + Math.sin(f.timer * 0.06) * (f.phase === "biting" ? 3 : 10);
          if (shyRetreat) {
            gx = fp.x + (idx % 2 === 0 ? -125 : 125);
            gy = baseY + 56;
          }
          const dx = gx - fs.x;
          const dy = gy - fs.y;
          const d = Math.hypot(dx, dy);
          if (d > 2) {
            const spd = shyRetreat ? 2.1 : (f.phase === "biting" ? 3.2 : 1.55);
            fs.x += (dx / d) * Math.min(spd, d);
            fs.y += (dy / d) * Math.min(spd, d);
            fs.heading = Math.atan2(dy, dx);
          }
        } else {
          fs.angle += fs.speed;
          const ox = fp.x + Math.cos(fs.angle) * fs.dist;
          const oy = baseY + Math.sin(fs.angle) * (fs.dist * 0.38);
          const dx = ox - fs.x;
          const dy = oy - fs.y;
          fs.x += dx * 0.08;
          fs.y += dy * 0.08;
          if (Math.hypot(dx, dy) > 0.2) {
            fs.heading = Math.atan2(dy, dx);
          } else {
            fs.heading = fs.angle + Math.PI / 2;
          }
        }
      });
    }

    const f = state.fishing;
    if (!f) return;

    f.timer++;

    // Update water ripples
    for (let i = f.ripples.length - 1; i >= 0; i--) {
      const rp = f.ripples[i];
      rp.r += 0.95;
      rp.alpha = Math.max(0, 1 - rp.r / rp.maxR);
      if (rp.r >= rp.maxR) f.ripples.splice(i, 1);
    }

    // Update escaping fish shadow
    if (f.escapeFish) {
      f.escapeFish.x += f.escapeFish.vx;
      f.escapeFish.y += f.escapeFish.vy;
      f.escapeFish.alpha -= 0.018;
      if (f.escapeFish.alpha <= 0) f.escapeFish = null;
    }

    // Eyes track the bobber
    const bdx = f.bobberX - m.x;
    const bdy = f.bobberY - m.y;
    const bd = Math.hypot(bdx, bdy) || 1;
    m.lookX = (bdx / bd) * 2.2;
    m.lookY = (bdy / bd) * 2.0;

    if (f.phase === "casting") {
      const t = Math.min(1, f.timer / f.duration);
      f.bobberX = f.bobberStartX + (f.targetX - f.bobberStartX) * t;
      f.bobberY = f.bobberStartY + (f.targetY - f.bobberStartY) * t - Math.sin(t * Math.PI) * 58;
      if (f.timer >= f.duration) {
        f.bobberX = f.targetX;
        f.bobberY = f.targetY;
        AUDIO.playSfx("plop");
        addFishingRipple(f, f.targetX, f.targetY, 44);
        addFishingRipple(f, f.targetX, f.targetY, 26);
        spawnBurst(f.targetX, f.targetY, 5, ["💧"]);
        f.phase = "waiting";
        f.timer = 0;
        f.duration = f.waitDuration;
        mochiSay("Shhh... waiting 🎣", null);
      }
    } else if (f.phase === "waiting") {
      f.bobberX = f.targetX;
      f.bobberY = f.targetY;
      if (f.nibbleAnim > 0) f.nibbleAnim--;
      if (f.timer % 44 === 12) {
        addFishingRipple(f, f.targetX, f.targetY, 32);
      }
      if (f.nibbleTimes.includes(f.timer)) {
        f.nibbleAnim = 18;
        AUDIO.playSfx("nibble");
        addFishingRipple(f, f.targetX, f.targetY, 40);
      }
      if (f.timer >= f.duration) {
        if (f.willBite) {
          f.phase = "biting";
          f.timer = 0;
          f.duration = 128; // ~2.1s bite window to tap Pull!
          AUDIO.playSfx("bite");
          addFishingRipple(f, f.targetX, f.targetY, 54);
          addFishingRipple(f, f.targetX, f.targetY, 32);
          spawnBurst(f.targetX, f.targetY, 8, ["💧", "💦"]);
          mochiSay("Bite! Pull! ❗", null);
        } else {
          // Shy fish didn't bite -> reel in empty hook!
          f.outcome = "no_bite";
          f.phase = "reeling";
          f.timer = 0;
          f.duration = 32;
          AUDIO.playSfx("reel");
          addFishingRipple(f, f.targetX, f.targetY, 32);
          mochiSay("Hmm... no bite!", null);
        }
      }
    } else if (f.phase === "biting") {
      f.bobberX = f.targetX + Math.sin(f.timer * 0.9) * 3.5;
      f.bobberY = f.targetY + 7 + Math.abs(Math.sin(f.timer * 0.65)) * 4;
      if (f.timer % 14 === 0) {
        addFishingRipple(f, f.targetX, f.targetY, 50);
        spawnBurst(f.targetX, f.targetY, 3, ["💧"]);
      }
      if (f.timer >= f.duration) {
        pullFishingLine(false, true);
      }
    } else if (f.phase === "reeling") {
      const t = Math.min(1, f.timer / f.duration);
      const endX = m.x;
      const endY = m.y - 14;
      f.bobberX = f.targetX + (endX - f.targetX) * t;
      f.bobberY = f.targetY + (endY - f.targetY) * t - Math.sin(t * Math.PI) * 86;

      if (f.timer >= f.duration) {
        f.phase = "result";
        f.timer = 0;
        f.duration = 48;

        if (f.outcome === "caught") {
          AUDIO.playSfx("splash");
          AUDIO.playSfx("snap");
          unlockTreasure("fish", m.x, m.y, true);
          awardStars(2, m.x, m.y);
          triggerMochiReaction("star_love", 105);
          spawnBurst(m.x, m.y - 24, 18, ["🐟", "💧", "⭐", "✨"]);
          mochiSay("Splash! Yummy fish!", "react_fish", "Wow! Yummy fish!");
        } else if (f.outcome === "bubbles") {
          AUDIO.playSfx("giggle");
          triggerMochiReaction("giggle", 95);
          spawnBurst(m.x, m.y - 26, 14, ["🫧", "💧", "✨"]);
          mochiSay("Just bubbles! No fish!", "dist_bubbles", "Pop! Silly bubbles!");
        } else if (f.outcome === "escaped") {
          AUDIO.playSfx("fish_miss");
          triggerMochiReaction("surprised", 85);
          spawnBurst(m.x, m.y - 16, 8, ["💧", "💨"]);
          mochiSay("Oops! Fish got away!", "try_again", "Haha, no!");
        } else if (f.outcome === "too_early") {
          AUDIO.playSfx("fish_miss");
          triggerMochiReaction("surprised", 75);
          spawnBurst(m.x, m.y - 16, 6, ["💧"]);
          mochiSay("Too early! No fish!", "try_again", "Haha, no!");
        } else {
          // no_bite
          AUDIO.playSfx("fish_miss");
          triggerMochiReaction("surprised", 75);
          spawnBurst(m.x, m.y - 16, 6, ["💧"]);
          mochiSay("No fish this time!", "try_again", "Haha, no!");
        }
      }
    } else if (f.phase === "result") {
      if (f.timer >= f.duration) {
        cancelFishing();
      }
    }
  }

  function cookTwoIngredients(a, b, wx, wy) {
    const recipe = DATA.recipes.find(
      (r) => (r.pair[0] === a && r.pair[1] === b) || (r.pair[0] === b && r.pair[1] === a)
    );
    AUDIO.playSfx("win");
    if (recipe) {
      save.recipesFound[recipe.id] = true;
      save.hasNew = true;
      persistSave();
      triggerMochiReaction(recipe.reaction, 140);
      if (recipe.reaction === "sour_pucker") AUDIO.playSfx("sour");
      if (recipe.reaction === "cold_freeze") AUDIO.playSfx("freeze");
      spawnBurst(wx, wy - 30, 20, [recipe.emoji, "✨", "⭐"]);
      awardStars(3, wx, wy);
      mochiSay(`${recipe.emoji} ${recipe.name}!`, recipe.voiceId, recipe.name);
    } else {
      triggerMochiReaction("star_love", 120);
      spawnBurst(wx, wy - 30, 16, ["🍲", "✨", "⭐"]);
      awardStars(2, wx, wy);
      mochiSay("Wow! Yummy surprise!", "ow_cook_surprise", "Wow! Yummy surprise!");
    }
  }

  function eatOrUseFood(item) {
    triggerMochiReaction(item.reaction || "yummy_crunch", 125);
    if (item.reaction === "sour_pucker") AUDIO.playSfx("sour");
    else if (item.reaction === "cold_freeze") AUDIO.playSfx("freeze");
    else AUDIO.playSfx("crunch");
    spawnBurst(state.mochi.x, state.mochi.y - 24, 14, [item.emoji, "✨"]);
    mochiSay(item.reactText, `react_${item.id}`, item.reactText);
    if (item.id === "icecream" && state.activeQuest?.type === "hot_sun") {
      completeCurrentSituation();
    }
  }

  function playWithToy(item) {
    AUDIO.playSfx(item.sfxType || "sparkle");
    if (item.id === "guitar") {
      triggerMochiReaction("play_guitar", 130);
      spawnBurst(state.mochi.x, state.mochi.y - 35, 10, ["♪", "♫", "✨"]);
    } else if (item.id === "drum") {
      triggerMochiReaction("play_drum", 130);
      spawnBurst(state.mochi.x, state.mochi.y - 35, 10, ["🥁", "♫", "✨"]);
    } else if (item.id === "car") {
      summonOrToggleCar();
      return;
    }
    mochiSay(item.reactText, `react_${item.id}`, item.reactText);
  }

  // ==================== SAILING ====================
  function sailToNewMysteryIsland() {
    cancelFishing();
    AUDIO.playSfx("sail");
    const newIsland = GEN.generateMysteryIsland();
    if (state.world.car) state.world.car.occupied = false;
    state.world = newIsland;
    state.fogGrid = new Array(FOG_COLS * FOG_COLS).fill(false);
    state.mochi.x = 1320; state.mochi.y = 1720;
    state.mochi.tx = 1320; state.mochi.ty = 1600;
    state.cam.x = 1320; state.cam.y = 1680;
    state.followers.forEach((f, i) => { f.x = 1320 + (i - 1) * 40; f.y = 1770; });
    revealFogAround(state.mochi.x, state.mochi.y);
    spawnBurst(state.mochi.x, state.mochi.y - 30, 22, [newIsland.theme.icon, "⛵", "✨"]);
    startGentlePeekabooQuest();
    mochiSay(`${newIsland.theme.icon} ${newIsland.title}!`, "ow_sail_away", "Let's sail! Mystery Island!");
    refreshHud();
  }

  function sailBackToMainland() {
    cancelFishing();
    AUDIO.playSfx("sail");
    state.world = mainlandWorld;
    state.fogGrid = save.fogMainland;
    state.mochi.x = 2080; state.mochi.y = 2460;
    state.mochi.tx = 2080; state.mochi.ty = 2360;
    state.cam.x = 2080; state.cam.y = 2420;
    state.followers.forEach((f) => { f.x = 2080; f.y = 2500; });
    startGentlePeekabooQuest();
    mochiSay("Home sweet home!", "ow_sail_home", "Going home!");
    refreshHud();
  }

  // ==================== ZERO-JOYSTICK POINTER & KEYBOARD CONTROLS ====================
  let pointerActive = false;
  const keysDown = new Set();

  function worldToScreen(wx, wy) {
    const zoom = state.camZoom || 1;
    return {
      x: state.viewW / 2 + (wx - state.cam.x) * zoom,
      y: state.viewH / 2 + (wy - state.cam.y) * zoom
    };
  }

  function screenToWorld(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const zoom = state.camZoom || 1;
    return {
      x: state.cam.x + (sx - state.viewW / 2) / zoom,
      y: state.cam.y + (sy - state.viewH / 2) / zoom
    };
  }

  canvas.addEventListener("pointerdown", (e) => {
    AUDIO.unlock();
    pointerActive = true;
    const wp = screenToWorld(e.clientX, e.clientY);

    // Handle taps during active fishing: tap bobber/pier to pull or recast; tap elsewhere to walk away
    if (state.fishing) {
      const f = state.fishing;
      const nearBobber = Math.hypot(wp.x - f.targetX, wp.y - f.targetY) < 115;
      const nearPier = Math.hypot(wp.x - f.pier.x, wp.y - (f.pier.y + 45)) < 135;
      if (nearBobber || nearPier) {
        pointerActive = false;
        if (f.phase === "biting") {
          pullFishingLine(false, false);
        } else if (f.phase === "waiting") {
          pullFishingLine(true, false);
        } else if (f.phase === "result") {
          const pierRef = f.pier;
          cancelFishing();
          startFishing(pierRef);
        }
        return;
      }
      cancelFishing();
    }

    const hit = findInteractiveAt(wp.x, wp.y, 90);
    if (hit) {
      state.pendingInteraction = hit;
      const clamped = clampTargetToWalkable(hit.x, hit.y + 30);
      state.mochi.tx = clamped.x;
      state.mochi.ty = clamped.y;
      state.tapRing = { x: hit.x, y: hit.y, life: 1 };
      return;
    }

    // Direct tap on Mochi when stopped: exit Red Car or eat held food (since bottom quick dock is removed)
    if (!state.mochi.moving && Math.hypot(wp.x - state.mochi.x, wp.y - state.mochi.y) < 40) {
      if (state.world.car && state.world.car.occupied) {
        pointerActive = false;
        summonOrToggleCar();
        return;
      }
      if (state.mochi.heldItem) {
        pointerActive = false;
        const it = getItem(state.mochi.heldItem);
        state.mochi.heldItem = null;
        refreshHud();
        if (it) eatOrUseFood(it);
        return;
      }
    }

    state.pendingInteraction = null;
    const dest = clampTargetToWalkable(wp.x, wp.y);
    state.mochi.tx = dest.x;
    state.mochi.ty = dest.y;
    state.tapRing = { x: dest.x, y: dest.y, life: 1 };
  });

  window.addEventListener("pointermove", (e) => {
    const wp = screenToWorld(e.clientX, e.clientY);
    const dx = wp.x - state.mochi.x;
    const dy = wp.y - state.mochi.y;
    const d = Math.hypot(dx, dy) || 1;
    state.mochi.lookX = (dx / d) * 2.2;
    state.mochi.lookY = (dy / d) * 1.8;

    if (!pointerActive) return;
    const dest = clampTargetToWalkable(wp.x, wp.y);
    state.mochi.tx = dest.x;
    state.mochi.ty = dest.y;
    state.pendingInteraction = null;
  }, { passive: true });

  window.addEventListener("pointerup", () => { pointerActive = false; });
  window.addEventListener("pointercancel", () => { pointerActive = false; });

  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "KeyW", "KeyA", "KeyS", "KeyD"].includes(e.code)) {
      keysDown.add(e.code);
    }
  });
  window.addEventListener("keyup", (e) => keysDown.delete(e.code));

  ctxBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (state.fishing) {
      if (state.fishing.phase === "biting") {
        pullFishingLine(false, false);
      }
      return;
    }
    if (state.nearestAction) executeInteraction(state.nearestAction);
  });

  // ==================== TOP HUD & DOCK BINDINGS ====================
  // Tapping Weather Buttons triggers the full playable Situational Story Event!
  document.querySelectorAll(".weather-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      AUDIO.unlock();
      const mode = btn.dataset.weather;
      if (mode === "rainy") startRainstormEvent();
      else if (mode === "windy") startWindyHatEvent();
      else if (mode === "night") startSleepyNightEvent();
      else {
        // Toggle between pleasant Sunny & Hot Sun Ice-Cream quest!
        if (state.weather === "sunny" && state.activeQuest?.type !== "hot_sun") {
          startHotSunEvent();
        } else {
          state.weather = "sunny";
          startGentlePeekabooQuest();
          mochiSay("Sunny day!", "ow_sun_start", "Sunny day!");
        }
      }
      refreshHud();
    });
  });

  // Tapping the Top Story Mission Card speaks the English hint & pulses guide!
  questCardBtn.addEventListener("click", () => {
    AUDIO.unlock();
    updateQuestTargetCoords();
    if (state.activeQuest) {
      AUDIO.playSfx("radar");
      mochiSay(state.activeQuest.speech || state.activeQuest.title, state.activeQuest.voiceId, state.activeQuest.voiceText);
      if (state.questTarget) {
        spawnBurst(state.questTarget.x, state.questTarget.y, 12, ["✨", state.questTarget.icon]);
      }
    }
  });

  const zoomToggleBtn = document.getElementById("btn-zoom-toggle");
  if (zoomToggleBtn) {
    zoomToggleBtn.addEventListener("click", () => {
      AUDIO.unlock();
      state.zoomPresetIdx = (state.zoomPresetIdx + 1) % ZOOM_PRESETS.length;
      state.camZoom = computeCamZoom(state.viewW, state.viewH);
      AUDIO.playSfx("pop");
      refreshHud();
    });
  }

  document.getElementById("btn-bgm-toggle").addEventListener("click", () => {
    AUDIO.toggleBgm();
    refreshHud();
  });

  document.getElementById("btn-sail-home-hud").addEventListener("click", sailBackToMainland);

  function summonOrToggleCar() {
    AUDIO.unlock();
    cancelFishing();
    if (state.world.isMystery) {
      mochiSay("Sail home for Red Car!", "ow_sail_home", "Going home!");
      return;
    }
    const car = state.world.car;
    if (!car) return;
    save.unlocked.car = true;
    if (car.occupied) {
      car.occupied = false;
      state.mochi.x = car.x; state.mochi.y = car.y + 42;
      state.mochi.tx = state.mochi.x; state.mochi.ty = state.mochi.y;
      AUDIO.playSfx("pop");
    } else {
      car.x = state.mochi.x; car.y = state.mochi.y;
      car.occupied = true;
      AUDIO.playSfx("beep");
      mochiSay("Vroom! Red car!", "react_car", "Vroom! Red car!");
    }
    persistSave();
    refreshHud();
  }

  // Full-Screen Explorer Map
  const mapModal = document.getElementById("map-modal");
  document.getElementById("btn-open-map").addEventListener("click", () => {
    AUDIO.unlock();
    AUDIO.playSfx("pop");
    document.getElementById("map-modal-title").textContent = state.world.title;
    document.getElementById("map-explored-pill").textContent = `${getExploredPercent()}% Explored`;
    mapModal.classList.remove("hidden");
    RENDER.renderMapCanvas(bigMapCtx, bigMapCanvas.width, bigMapCanvas.height, state, true);
  });
  document.getElementById("btn-close-map").addEventListener("click", () => mapModal.classList.add("hidden"));

  bigMapCanvas.addEventListener("click", (e) => {
    cancelFishing();
    const r = bigMapCanvas.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width;
    const ny = (e.clientY - r.top) / r.height;
    const scale = Math.min(bigMapCanvas.width / state.world.width, bigMapCanvas.height / state.world.height);
    const ox = (bigMapCanvas.width - state.world.width * scale) / 2;
    const oy = (bigMapCanvas.height - state.world.height * scale) / 2;
    const dest = clampTargetToWalkable((nx * bigMapCanvas.width - ox) / scale, (ny * bigMapCanvas.height - oy) / scale);
    state.mochi.tx = dest.x;
    state.mochi.ty = dest.y;
    mapModal.classList.add("hidden");
    AUDIO.playSfx("pop");
  });

  function fastTravelTo(wx, wy, voiceId, text) {
    cancelFishing();
    if (state.world.isMystery) sailBackToMainland();
    state.mochi.x = wx; state.mochi.y = wy;
    state.mochi.tx = wx; state.mochi.ty = wy;
    if (state.world.car?.occupied) { state.world.car.x = wx; state.world.car.y = wy; }
    state.cam.x = wx; state.cam.y = wy;
    state.followers.forEach((f, i) => { f.x = wx - 42 * (i + 1); f.y = wy + 12; });
    revealFogAround(wx, wy);
    mapModal.classList.add("hidden");
    AUDIO.playSfx("whoosh");
    spawnBurst(wx, wy, 14);
    mochiSay(text, voiceId, text);
  }

  document.getElementById("btn-travel-home").addEventListener("click", () => fastTravelTo(1900, 1520, "ow_zone_village", "Cozy Village!"));
  document.getElementById("btn-travel-orchard").addEventListener("click", () => fastTravelTo(920, 1540, "ow_zone_orchard", "Berry Café!"));
  document.getElementById("btn-travel-forest").addEventListener("click", () => fastTravelTo(1860, 820, "ow_zone_forest", "Treehouse Woods!"));
  document.getElementById("btn-travel-snow").addEventListener("click", () => fastTravelTo(2920, 820, "ow_zone_snow", "Brrr! Snowy Peak!"));
  document.getElementById("btn-travel-music").addEventListener("click", () => fastTravelTo(2940, 1560, "ow_zone_music", "Music Stage!"));
  document.getElementById("btn-travel-beach").addEventListener("click", () => fastTravelTo(1860, 2360, "ow_zone_beach", "Sunny Beach!"));
  document.getElementById("btn-travel-pier").addEventListener("click", () => {
    mapModal.classList.add("hidden");
    sailToNewMysteryIsland();
  });

  // Backpack & Wardrobe Modal
  const bagModal = document.getElementById("bag-modal");
  function openBagModal(tabName) {
    AUDIO.unlock();
    AUDIO.playSfx("pop");
    save.hasNew = false;
    persistSave();
    if (tabName) state.activeBagTab = tabName;
    renderBagModal();
    bagModal.classList.remove("hidden");
    refreshHud();
  }

  document.getElementById("btn-open-dex").addEventListener("click", () => openBagModal());
  document.getElementById("btn-close-bag").addEventListener("click", () => bagModal.classList.add("hidden"));

  document.getElementById("btn-bag-clear-outfit").addEventListener("click", () => {
    OUTFIT_SLOTS.forEach((s) => { state.outfit[s] = null; });
    persistSave();
    AUDIO.playSfx("sparkle");
    mochiSay("All fresh!", "all_clean", "All fresh!");
    renderBagModal();
    refreshHud();
  });

  document.querySelectorAll(".drawer-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      AUDIO.playSfx("pop");
      state.activeBagTab = tab.dataset.bagtab;
      renderBagModal();
    });
  });

  function renderBagModal() {
    ["kitchen", "bedroom", "garden"].forEach((r) => {
      const total = DATA.items.filter((i) => i.room === r).length;
      const n = DATA.items.filter((i) => i.room === r && save.unlocked[i.id]).length;
      document.getElementById(`bag-count-${r}`).textContent = `${n}/${total}`;
    });
    const recCount = Object.keys(save.recipesFound).filter((k) => save.recipesFound[k]).length;
    document.getElementById("bag-count-recipes").textContent = `${recCount}/${DATA.recipes.length}`;

    document.querySelectorAll(".drawer-tab").forEach((t) => {
      t.classList.toggle("active", t.dataset.bagtab === state.activeBagTab);
    });

    const grid = document.getElementById("bag-items-grid");
    grid.innerHTML = "";

    if (state.activeBagTab === "recipes") {
      DATA.recipes.forEach((rec) => {
        const found = Boolean(save.recipesFound[rec.id]);
        const card = document.createElement("div");
        card.className = `bag-card-item${found ? "" : " locked"}`;
        const aEmoji = getItem(rec.pair[0])?.emoji || "🍎";
        const bEmoji = getItem(rec.pair[1])?.emoji || "🥛";
        card.innerHTML = `
          <div class="bag-svg-wrap">${found ? rec.emoji : "🍲"}</div>
          <div class="bag-item-title">${found ? rec.name : "???"}</div>
          <div class="bag-item-sub">${aEmoji} + ${bEmoji}</div>
        `;
        card.addEventListener("click", () => {
          if (found) {
            bagModal.classList.add("hidden");
            triggerMochiReaction(rec.reaction, 125);
            mochiSay(`${rec.emoji} ${rec.name}!`, rec.voiceId, rec.name);
          } else AUDIO.playSfx("close");
        });
        grid.appendChild(card);
      });
      return;
    }

    const items = DATA.items.filter((i) => i.room === state.activeBagTab);
    items.forEach((item) => {
      const isUnlocked = Boolean(save.unlocked[item.id]);
      const isEquipped = item.type === "outfit" && state.outfit[item.slot] === item.id;
      const card = document.createElement("div");
      card.className = `bag-card-item${isUnlocked ? "" : " locked"}${isEquipped ? " equipped" : ""}`;
      card.innerHTML = `
        <div class="bag-svg-wrap">${ART.getItemSVG(item.id)}</div>
        <div class="bag-item-title">${item.word}</div>
        <div class="bag-item-sub">${!isUnlocked ? "🔒 Explore Island" : (item.skill || (item.type === "food" ? "Hold / Cook / Eat" : "Tap to Play!"))}</div>
      `;

      card.addEventListener("click", () => {
        if (!isUnlocked) {
          AUDIO.playSfx("close");
          AUDIO.playVoice(`word_${item.id}`, item.wordText);
          return;
        }
        if (item.type === "outfit") {
          const wear = state.outfit[item.slot] !== item.id;
          state.outfit[item.slot] = wear ? item.id : null;
          persistSave();
          AUDIO.playSfx(item.id === "umbrella" ? "umbrella_open" : "dress");
          if (wear) {
            mochiSay(item.reactText, `react_${item.id}`, item.reactText);
            if (item.id === "umbrella" && state.activeQuest?.type === "rainstorm") {
              awardStars(3, state.mochi.x, state.mochi.y);
              setTimeout(() => { if (state.activeQuest?.type === "rainstorm") spawnRainbowAfterRain(); }, 3200);
            }
            if (item.id === "hat" && state.activeQuest?.type === "hot_sun") {
              awardStars(3, state.mochi.x, state.mochi.y);
              completeCurrentSituation();
            }
          }
          renderBagModal();
          refreshHud();
        } else if (item.type === "food") {
          bagModal.classList.add("hidden");
          if (state.world.wok && Math.hypot(state.mochi.x - state.world.wok.x, state.mochi.y - state.world.wok.y) < 220) {
            state.mochi.heldItem = item.id;
            executeInteraction({ type: "wok", obj: state.world.wok });
          } else {
            state.mochi.heldItem = item.id;
            AUDIO.playSfx("pop");
            mochiSay(item.wordText, `word_${item.id}`, item.wordText);
            refreshHud();
          }
        } else if (item.type === "toy") {
          bagModal.classList.add("hidden");
          if (item.isPal) {
            addFollowerPal(item.id, state.mochi.x - 45, state.mochi.y + 15);
            AUDIO.playSfx(item.sfxType || "pop");
            mochiSay(item.reactText, `react_${item.id}`, item.reactText);
          } else {
            playWithToy(item);
          }
        }
      });

      grid.appendChild(card);
    });
  }

  // ==================== MAIN 60FPS SIMULATION LOOP ====================
  function updateSimulation() {
    const w = state.world;
    const m = state.mochi;

    // Keyboard support
    let kx = 0, ky = 0;
    if (keysDown.has("ArrowLeft") || keysDown.has("KeyA")) kx -= 1;
    if (keysDown.has("ArrowRight") || keysDown.has("KeyD")) kx += 1;
    if (keysDown.has("ArrowUp") || keysDown.has("KeyW")) ky -= 1;
    if (keysDown.has("ArrowDown") || keysDown.has("KeyS")) ky += 1;
    if (kx !== 0 || ky !== 0) {
      cancelFishing();
      const kd = Math.hypot(kx, ky);
      const dest = clampTargetToWalkable(m.x + (kx / kd) * 90, m.y + (ky / kd) * 90);
      m.tx = dest.x; m.ty = dest.y;
      state.pendingInteraction = null;
    }

    const inCar = Boolean(w.car && w.car.occupied);
    let baseSpeed = 4.5;
    if (inCar) baseSpeed = 9.0;
    else if (state.outfit.back === "cape") baseSpeed = 5.9;
    else if (state.outfit.feet === "boots") baseSpeed = 5.0;

    const onIce = w.iceRink &&
      ((m.x - w.iceRink.x) ** 2) / (w.iceRink.rx ** 2) + ((m.y - w.iceRink.y) ** 2) / (w.iceRink.ry ** 2) <= 1;

    const dx = m.tx - m.x;
    const dy = m.ty - m.y;
    const dist = Math.hypot(dx, dy);

    if (dist > 5) {
      m.moving = true;
      const step = Math.min(baseSpeed, dist);
      const desiredVx = (dx / dist) * step;
      const desiredVy = (dy / dist) * step;
      if (onIce && !inCar) {
        m.vx = m.vx * 0.92 + desiredVx * 0.11;
        m.vy = m.vy * 0.92 + desiredVy * 0.11;
      } else {
        m.vx = desiredVx;
        m.vy = desiredVy;
      }
      m.x += m.vx;
      m.y += m.vy;
      m.walkPhase += inCar ? 0.38 : 0.27;

      // Soft Rhythmic Footstep / Car Foley!
      const stepCycle = Math.floor(m.walkPhase / Math.PI);
      if (stepCycle !== m.lastStepTick) {
        m.lastStepTick = stepCycle;
        if (inCar) AUDIO.playSfx("step_car");
        else if (GEN.getBiomeAt(w, m.x, m.y) === "snow") AUDIO.playSfx("step_snow");
        else if (state.currentShelter) AUDIO.playSfx("step_wood");
        else AUDIO.playSfx("step_grass");
      }

      if (inCar) {
        w.car.x = m.x;
        w.car.y = m.y;
        w.car.facingLeft = m.vx < -0.2;
      }
      revealFogAround(m.x, m.y);
    } else {
      m.moving = false;
      if (onIce && !inCar && Math.hypot(m.vx, m.vy) > 0.3) {
        m.x += m.vx; m.y += m.vy;
        m.vx *= 0.93; m.vy *= 0.93;
      } else {
        m.vx = 0; m.vy = 0;
      }
      if (state.pendingInteraction) {
        const act = state.pendingInteraction;
        state.pendingInteraction = null;
        executeInteraction(act);
      }
    }

    // Sync Dynamic Weather & Ocean Surf Ambience!
    const beachProx = m.y > w.height - 950 ? Math.min(1, (m.y - (w.height - 950)) / 600) : 0;
    AUDIO.setAmbienceState(state.weather === "windy" ? "sunny" : state.weather, beachProx);

    // Check Shelter Roof Protection! (Solves Rainstorm & Hot Sun!)
    state.currentShelter = GEN.getShelterAt(w, m.x, m.y);
    if (state.currentShelter) {
      if (state.activeQuest?.type === "rainstorm") {
        AUDIO.playSfx("win");
        awardStars(3, m.x, m.y);
        spawnBurst(m.x, m.y - 30, 18, ["🏠", "✨", "⭐"]);
        mochiSay(`Safe in ${state.currentShelter.name}!`, "ev_shelter_safe", "Phew! Safe and dry under the roof!");
        state.activeQuest.type = "rain_clearing";
        setTimeout(() => spawnRainbowAfterRain(), 2600);
      } else if (state.activeQuest?.type === "hot_sun") {
        AUDIO.playSfx("win");
        awardStars(3, m.x, m.y);
        spawnBurst(m.x, m.y - 30, 16, ["⛱️", "✨", "⭐"]);
        mochiSay("Cool shade!", "ev_hot_cool", "Mmm! Cool and yummy!");
        completeCurrentSituation();
      }
    }

    // Tumbling Windy Hat physics & Auto-Catch when close!
    if (w.flyingHat) {
      w.flyingHat.angle += 0.022;
      const nx = w.flyingHat.x + Math.cos(w.flyingHat.angle) * 2.1;
      const ny = w.flyingHat.y + Math.sin(w.flyingHat.angle * 1.4) * 1.7;
      if (GEN.isOnLand(w, nx, ny, 220)) {
        w.flyingHat.x = nx;
        w.flyingHat.y = ny;
      } else {
        w.flyingHat.angle += Math.PI;
      }
      if (Math.hypot(m.x - w.flyingHat.x, m.y - w.flyingHat.y) < 58) {
        executeInteraction({ type: "flying_hat", obj: w.flyingHat, x: w.flyingHat.x, y: w.flyingHat.y });
      }
    }

    // Lost Puppy following Mochi home to Doghouse!
    if (w.lostPuppy) {
      if (!w.lostPuppy.followingToHome && Math.hypot(m.x - w.lostPuppy.x, m.y - w.lostPuppy.y) < 62) {
        executeInteraction({ type: "lost_puppy", obj: w.lostPuppy, x: w.lostPuppy.x, y: w.lostPuppy.y });
      } else if (w.lostPuppy.followingToHome) {
        const pdx = m.x - w.lostPuppy.x;
        const pdy = m.y - w.lostPuppy.y;
        const pd = Math.hypot(pdx, pdy);
        if (pd > 54) {
          w.lostPuppy.x += (pdx / pd) * (baseSpeed * 0.96);
          w.lostPuppy.y += (pdy / pd) * (baseSpeed * 0.96);
        }
        if (w.doghouse && Math.hypot(w.lostPuppy.x - w.doghouse.x, w.lostPuppy.y - w.doghouse.y) < 115) {
          const px = w.doghouse.x, py = w.doghouse.y;
          w.lostPuppy = null;
          AUDIO.playSfx("win");
          unlockTreasure("dog", px, py, false);
          awardStars(4, px, py);
          spawnBurst(px, py - 24, 22, ["🐶", "❤️", "🏠", "⭐"]);
          mochiSay("Woof! Puppy is home!", "ev_puppy_home", "Woof! Puppy is happy!");
          completeCurrentSituation();
        }
      }
    }

    // Parabolic Jump (Mushroom Boing)
    if (m.jumpZ > 0 || m.jumpVz !== 0) {
      m.jumpZ += m.jumpVz;
      m.jumpVz -= 0.85;
      if (m.jumpZ <= 0) { m.jumpZ = 0; m.jumpVz = 0; }
    }

    // Auto-pickup ground drops
    if (!m.heldItem) {
      for (let i = w.groundDrops.length - 1; i >= 0; i--) {
        const gd = w.groundDrops[i];
        if (Math.hypot(m.x - gd.x, m.y - gd.y) < 46) {
          executeInteraction({ type: "drop", obj: gd, x: gd.x, y: gd.y });
          break;
        }
      }
    }

    // Mushrooms, Piano, Soccer Ball, Paw Plates, Rain Puddles
    for (const mush of w.mushrooms) {
      if (mush.boingAnim > 0) mush.boingAnim--;
      if (m.jumpZ === 0 && Math.hypot(m.x - mush.x, m.y - mush.y) < 42) {
        mush.boingAnim = 20;
        m.jumpVz = 15.5;
        AUDIO.playSfx("boing");
        mochiSay("Boing! Big jump!", "ow_boing", "Boing! Big jump!");
      }
    }

    if (w.piano) {
      if (w.piano.activeTimer > 0) w.piano.activeTimer--;
      const pn = w.piano;
      if (Math.abs(m.x - pn.x) < pn.w / 2 && Math.abs(m.y - pn.y) < pn.h / 2 + 12) {
        const keyIdx = Math.max(0, Math.min(7, Math.floor(((m.x - (pn.x - pn.w / 2)) / pn.w) * 8)));
        if (pn.activeKey !== keyIdx || pn.activeTimer === 0) {
          pn.activeKey = keyIdx;
          pn.activeTimer = 22;
          AUDIO.playSfx(`piano_${keyIdx}`);
          spawnBurst(m.x, m.y - 30, 3, ["♪", "♫", "✨"]);
        }
      }
    }

    if (w.soccer) {
      const ball = w.soccer.ball;
      if (Math.hypot(m.x - ball.x, m.y - ball.y) < 46) {
        const ang = Math.atan2(ball.y - m.y, ball.x - m.x);
        ball.vx = Math.cos(ang) * 9.5;
        ball.vy = Math.sin(ang) * 9.5;
        AUDIO.playSfx("boing");
      }
      ball.x += ball.vx; ball.y += ball.vy;
      ball.vx *= 0.96; ball.vy *= 0.96;
      if (!GEN.isOnLand(w, ball.x, ball.y, 120)) { ball.vx *= -0.8; ball.vy *= -0.8; }
      if (Math.abs(ball.x - w.soccer.goalX) < 44 && Math.abs(ball.y - w.soccer.goalY) < 82 && Math.hypot(ball.vx, ball.vy) > 0.8) {
        AUDIO.playSfx("win");
        awardStars(3, w.soccer.goalX, w.soccer.goalY);
        spawnBurst(w.soccer.goalX, w.soccer.goalY - 30, 22, ["⚽", "⭐", "🎉"]);
        mochiSay("Goal! Super kick!", "ow_goal", "Goal! Super kick!");
        ball.x = w.soccer.goalX - 300; ball.y = w.soccer.goalY;
        ball.vx = 0; ball.vy = 0;
      }
    }

    for (const rp of w.ruinPlates) {
      if (!rp.activated && Math.hypot(m.x - rp.x, m.y - rp.y) < 40) {
        rp.activated = true;
        AUDIO.playSfx("sparkle");
        spawnBurst(rp.chestX, rp.chestY, 14, ["✨", "🔓"]);
      }
    }

    for (const p of w.puddles) {
      if (p.splashCooldown > 0) p.splashCooldown--;
      if ((state.weather === "rainy" || p.alwaysWet) && m.moving && !inCar && p.splashCooldown === 0) {
        if (Math.hypot(m.x - p.x, m.y - p.y) < p.r * 0.75) {
          p.splashCooldown = 55;
          if (state.outfit.feet === "boots") {
            AUDIO.playSfx("splash");
            spawnBurst(m.x, m.y + 12, 10);
          } else {
            AUDIO.playSfx("boing");
            mochiSay("Wet! Put on Boots!", "ow_need_boots", "Wet puddle! Put on Boots!");
          }
        }
      }
    }

    // Regrow resources
    for (const t of w.trees) {
      if (t.shake > 0) t.shake--;
      if (t.fruitsLeft < 2) {
        t.regrowTimer--;
        if (t.regrowTimer <= 0) { t.fruitsLeft++; t.regrowTimer = 850; }
      }
    }
    for (const ch of w.chests) {
      if (ch.opened && --ch.respawnTimer <= 0) ch.opened = false;
    }
    for (const sm of w.sandMounds) {
      if (sm.dug && --sm.regrowTimer <= 0) sm.dug = false;
    }
    if (w.bell && w.bell.ringAnim > 0) w.bell.ringAnim--;

    // Wandering Animal Pals
    for (const npc of w.wanderingPals) {
      if (npc.following) continue;
      if (npc.hopAnim > 0) npc.hopAnim--;
      if (--npc.wanderTimer <= 0) {
        npc.wanderTimer = 150 + Math.floor(Math.random() * 160);
        const ang = Math.random() * 6.28;
        const nx = npc.homeX + Math.cos(ang) * 95;
        const ny = npc.homeY + Math.sin(ang) * 95;
        if (GEN.isOnLand(w, nx, ny, 190)) { npc.tx = nx; npc.ty = ny; }
      }
      const ndx = npc.tx - npc.x, ndy = npc.ty - npc.y;
      const nd = Math.hypot(ndx, ndy);
      if (nd > 3) { npc.x += (ndx / nd) * 1.2; npc.y += (ndy / nd) * 1.2; }
    }

    // Following Parade Chain (huddles closer under Mochi's Umbrella when raining!)
    let leadX = m.x, leadY = m.y;
    const spacing = (state.weather === "rainy" && state.outfit.hand === "umbrella") ? 42 : 58;
    for (const f of state.followers) {
      const fdx = leadX - f.x, fdy = leadY - f.y;
      const fd = Math.hypot(fdx, fdy);
      if (fd > spacing) {
        f.x += (fdx / fd) * Math.min(baseSpeed * 0.96, fd - (spacing - 4));
        f.y += (fdy / fd) * Math.min(baseSpeed * 0.96, fd - (spacing - 4));
      }
      leadX = f.x; leadY = f.y;
    }

    // Update Biome Label
    if (!w.isMystery) {
      const bId = GEN.getBiomeAt(w, m.x, m.y);
      if (bId !== state.currentBiomeId) {
        state.currentBiomeId = bId;
        const b = DATA.biomes.find((bm) => bm.id === bId);
        if (b) document.getElementById("hud-biome-chip").textContent = `${b.icon} ${b.title}`;
      }
    } else {
      document.getElementById("hud-biome-chip").textContent = `${w.theme.icon} ${w.title}`;
    }

    // Periodic Situational Story Director (only advances when not in middle of onboarding)
    if (save.onboardingDone && state.activeQuest?.type === "peekaboo_hunt") {
      state.nextSituationTimer--;
      if (state.nextSituationTimer <= 0) {
        triggerNextRandomSituation();
      }
    }

    updateFishShadowsAndFishing();

    updateQuestTargetCoords();

    // Nearest Contextual Action Bubble (placed cleanly below object; becomes urgent Pull! when a fish bites)
    const modalsClosed = mapModal.classList.contains("hidden") && bagModal.classList.contains("hidden");
    const vw = state.viewW;
    const vh = state.viewH;
    const zoom = state.camZoom || 1;

    if (state.fishing) {
      state.nearestAction = null;
      if (state.fishing.phase === "biting" && modalsClosed) {
        const ms = worldToScreen(m.x, m.y);
        ctxIcon.textContent = "🎣";
        ctxLabel.textContent = "Pull!";
        ctxBtn.style.left = `${Math.max(88, Math.min(vw - 88, ms.x + 115 * zoom))}px`;
        ctxBtn.style.top = `${Math.max(105, Math.min(vh - 36, ms.y + 20))}px`;
        ctxBtn.classList.add("urgent-pull");
        ctxBtn.classList.remove("hidden");
      } else {
        ctxBtn.classList.remove("urgent-pull");
        ctxBtn.classList.add("hidden");
      }
    } else {
      ctxBtn.classList.remove("urgent-pull");
      state.nearestAction = findInteractiveAt(m.x, m.y, 145);
      if (state.nearestAction && modalsClosed) {
        const act = state.nearestAction;
        const ms = worldToScreen(m.x, m.y);
        const as = worldToScreen(act.x, act.y);
        let sx = as.x;
        let sy = as.y + 72 * zoom;
        if (Math.abs(sx - ms.x) < 100 && Math.abs(sy - ms.y) < 70) {
          sx = ms.x + (act.x >= m.x ? 116 : -116);
        }
        if (sx > 75 && sx < vw - 75 && sy > 96 && sy < vh - 32) {
          ctxIcon.textContent = act.icon;
          ctxLabel.textContent = act.label;
          ctxBtn.style.left = `${sx}px`;
          ctxBtn.style.top = `${sy}px`;
          ctxBtn.classList.remove("hidden");
        } else ctxBtn.classList.add("hidden");
      } else {
        ctxBtn.classList.add("hidden");
      }
    }

    // Smooth Camera Follow (zoom-aware clamping!)
    const halfW = (vw / 2) / zoom;
    const halfH = (vh / 2) / zoom;
    const tcx = w.width <= halfW * 2 ? w.width / 2 : Math.max(halfW, Math.min(w.width - halfW, m.x));
    const tcy = w.height <= halfH * 2 ? w.height / 2 : Math.max(halfH, Math.min(w.height - halfH, m.y));
    state.cam.x += (tcx - state.cam.x) * 0.14;
    state.cam.y += (tcy - state.cam.y) * 0.14;

    if (m.speechTimer > 0) m.speechTimer--;
    if (m.reactionTimer > 0 && --m.reactionTimer <= 0) m.reaction = null;
    if (state.tapRing) {
      state.tapRing.life -= 0.04;
      if (state.tapRing.life <= 0) state.tapRing = null;
    }
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx; p.y += p.vy;
      if (!p.symbol) p.vy += 0.12;
      p.life -= 0.025;
      if (p.life <= 0) state.particles.splice(i, 1);
    }
  }

  let frameCount = 0;
  function mainLoop(timeMs) {
    resizeCanvas(false);
    updateSimulation();
    RENDER.renderWorld(ctx, state.viewW, state.viewH, state, timeMs);
    if (++frameCount % 12 === 0) {
      RENDER.renderMapCanvas(minimapCtx, minimapCanvas.width, minimapCanvas.height, state, false);
    }
    requestAnimationFrame(mainLoop);
  }

  // ==================== START SPLASH & OFFLINE PWA SERVICE WORKER ====================
  const startOverlay = document.getElementById("start-overlay");
  const startPlayBtn = document.getElementById("btn-start-play");
  const offlinePill = document.getElementById("offline-status-pill");
  const safariInstallTip = document.getElementById("safari-install-tip");
  let gameStarted = false;

  function isStandalonePwa() {
    return (
      window.navigator.standalone === true ||
      (window.matchMedia && (
        window.matchMedia("(display-mode: standalone)").matches ||
        window.matchMedia("(display-mode: fullscreen)").matches
      ))
    );
  }

  function isIosDevice() {
    const ua = navigator.userAgent || "";
    return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }

  function startGameFromSplash() {
    if (gameStarted) return;
    gameStarted = true;

    // Synchronously unlock iPadOS AudioSession + AudioContext inside the tap gesture!
    AUDIO.unlock();
    AUDIO.playSfx("pop");

    if (startOverlay) {
      startOverlay.classList.add("fade-out");
      setTimeout(() => {
        startOverlay.classList.add("hidden");
      }, 340);
    }

    // Launch the opening quest with voice now that audio is 100% unlocked!
    if (!save.onboardingDone) {
      initStartingQuest(true);
    } else {
      startRainstormEvent();
    }
  }

  if (startPlayBtn) {
    startPlayBtn.addEventListener("click", startGameFromSplash);
  }

  // Show Add-to-Home-Screen hint on iPad Safari when not yet launched from Home Screen
  if (safariInstallTip && !AUDIO.isNativeApp() && isIosDevice() && !isStandalonePwa()) {
    safariInstallTip.classList.remove("hidden");
  }

  function updateOfflineStatusUI(cached, total, done) {
    if (!offlinePill || AUDIO.isNativeApp()) return;
    offlinePill.classList.remove("hidden");
    if (done && total > 0 && cached >= total) {
      offlinePill.classList.add("ready");
      offlinePill.textContent = `✅ 离线语音包已就绪 (${cached}/${total})，断网也能玩！`;
    } else if (total > 0) {
      offlinePill.classList.remove("ready");
      offlinePill.textContent = `📥 正在保存离线语音包 ${cached}/${total}...`;
    } else {
      offlinePill.classList.remove("ready");
      offlinePill.textContent = "📥 正在准备离线包...";
    }
  }

  function setupOfflineServiceWorker() {
    if (AUDIO.isNativeApp()) return;
    const isSecure = location.protocol === "https:" || location.hostname === "127.0.0.1" || location.hostname === "localhost";
    if (!("serviceWorker" in navigator) || !isSecure) return;

    if (offlinePill) {
      offlinePill.classList.remove("hidden");
      offlinePill.textContent = "📥 正在检查离线语音包...";
    }

    navigator.serviceWorker.addEventListener("message", (event) => {
      const data = event.data;
      if (!data || data.type !== "OFFLINE_PROGRESS") return;
      updateOfflineStatusUI(Number(data.cached) || 0, Number(data.total) || 0, Boolean(data.done));
    });

    const askWorkerStatus = (worker) => {
      if (!worker) return;
      try { worker.postMessage({ type: "TRIGGER_OFFLINE_SYNC" }); } catch (_) {}
    };

    navigator.serviceWorker.register("./sw.js", { scope: "./" }).then((reg) => {
      if (reg.active) askWorkerStatus(reg.active);
      if (reg.installing) {
        reg.installing.addEventListener("statechange", (e) => {
          if (e.target.state === "activated") askWorkerStatus(e.target);
        });
      }
      navigator.serviceWorker.ready.then((readyReg) => {
        askWorkerStatus(readyReg.active);
      }).catch(() => {});
    }).catch(() => {
      if (offlinePill) offlinePill.classList.add("hidden");
    });
  }

  // ==================== BOOT ====================
  RENDER.preloadAllSprites();
  revealFogAround(state.mochi.x, state.mochi.y);
  initStartingQuest(false);
  refreshHud();
  setupOfflineServiceWorker();
  AUDIO.preload(["ev_first_apple", "ev_feed_duck", "ev_rain_alert", "ev_umbrella_safe", "ev_shelter_safe", "ev_rainbow_spawn"]);
  requestAnimationFrame(mainLoop);
})();
