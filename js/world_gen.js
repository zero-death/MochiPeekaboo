/**
 * Handcrafted Boutique Storybook World, 4 Feature Islands & Procedural Mystery Island Generator (V4)
 *  - Mainland (3800 x 3180): dense handcrafted landmarks, 6 roofed shelters, 3 umbrella stands.
 *  - 4 Distinct Persistent Feature Islands (2600 x 2400 each, zero mainland landmark clones!):
 *      volcano (Crystal Volcano Isle), candy (Candy Bakery Isle),
 *      glacier (Aurora Glacier Isle), pirate (Sunken Ship Cove).
 *  - Module-level islandCache preserves persistent island progress across sea voyages.
 */
(function () {
  "use strict";

  const DATA = window.MOCHI_DATA;

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function pick(rng, arr) {
    return arr[Math.floor(rng() * arr.length)];
  }

  // Elliptical organic island boundary (wider horizontally for natural landscape play)
  function getIslandRadius(theta, baseR, seedOffset = 0) {
    return (
      baseR +
      Math.cos(theta * 3 + 0.6 + seedOffset) * (baseR * 0.055) +
      Math.sin(theta * 5 + 1.7 + seedOffset * 1.4) * (baseR * 0.035)
    );
  }

  function isOnLand(world, x, y, margin = 0) {
    const dx = (x - world.cx) / world.rxScale;
    const dy = (y - world.cy) / world.ryScale;
    const dist = Math.hypot(dx, dy);
    const theta = Math.atan2(dy, dx);
    const r = getIslandRadius(theta, world.islandRadius, world.coastSeed) - margin;
    return dist <= r;
  }

  function getBiomeAt(world, x, y) {
    if (world.isFeatureIsland) return world.islandType;
    if (world.isMystery) return world.theme.id;
    if (y > 2180) return "beach";
    if (x > 2420 && y < 1160) return "snow";
    if (y < 1120) return "forest";
    if (x < 1340) return "orchard";
    if (x > 2450) return "music";
    return "village";
  }

  // Check if Mochi is currently under ANY roofed shelter!
  function getShelterAt(world, x, y) {
    if (world.cottage) {
      const c = world.cottage;
      if (Math.abs(x - c.x) < c.w / 2 + 16 && Math.abs(y - c.y) < c.h / 2 + 20) {
        return { id: "cottage", name: "Cozy House", x: c.x, y: c.y };
      }
    }
    if (world.shelters) {
      for (const s of world.shelters) {
        if (Math.hypot(x - s.x, y - s.y) <= s.r) {
          return s;
        }
      }
    }
    return null;
  }

  // ==================== HANDCRAFTED MAINLAND (3800 x 3180) ====================
  function generateMainland() {
    const W = 3800;
    const H = 3180;
    const world = {
      id: "mainland",
      isMystery: false,
      width: W,
      height: H,
      cx: 1900,
      cy: 1520,
      rxScale: 1.18,
      ryScale: 0.94,
      islandRadius: 1380,
      coastSeed: 0.35,
      title: "Mochi's Paw Island",

      // 1. Center Village Handcrafted Landmarks
      cottage: {
        x: 1900,
        y: 1310,
        w: 310,
        h: 210,
        doorX: 1900,
        doorY: 1415,
        bed: { x: 1800, y: 1285 },
        wardrobe: { x: 2000, y: 1285 }
      },
      doghouse: {
        x: 2150,
        y: 1365,
        pupPopTimer: 0,
        rewardCd: 0
      },
      wok: {
        x: 1680,
        y: 1610,
        slots: []
      },
      bell: {
        x: 2120,
        y: 1590,
        ringAnim: 0
      },

      // 6 Distinct Handcrafted Roofed Shelters (blocks Rainstorm & Hot Sun!)
      shelters: [
        { id: "cafe_awning",   style: "cafe",      name: "Berry Café Roof",  x: 920,  y: 1510, r: 115 },
        { id: "woods_gazebo",  style: "gazebo",    name: "Woods Gazebo",     x: 1860, y: 760,  r: 115 },
        { id: "music_stage",   style: "bandstand", name: "Music Stage Roof", x: 2940, y: 1430, r: 115 },
        { id: "snow_igloo",    style: "igloo",     name: "Cozy Igloo",       x: 2940, y: 650,  r: 100 },
        { id: "beach_shade_1", style: "parasol",   name: "Beach Parasol",    x: 1820, y: 2360, r: 92 },
        { id: "beach_shade_2", style: "parasol",   name: "Beach Parasol",    x: 2160, y: 2360, r: 92 }
      ],

      // 3 Umbrella Stands placed conveniently across the island!
      umbrellaStands: [
        { id: "umb_village", x: 1720, y: 1445, hasUmbrella: true },
        { id: "umb_cafe",    x: 1045, y: 1545, hasUmbrella: true },
        { id: "umb_woods",   x: 1985, y: 790,  hasUmbrella: true }
      ],

      // Specialized Boutique Stations (instead of generic tree spam!)
      milkBarn:     { x: 760,  y: 1790, shake: 0 },
      iceCreamCart: { x: 1620, y: 2320, bounce: 0 },
      duckPond:     { x: 2210, y: 780,  rx: 155, ry: 95, rewardCd: 0, frogHop: 0 },
      lighthouse:   { x: 1320, y: 2360, beamMode: 0, beamAngle: 0, rewardCd: 0 },
      treehouse:    { x: 1490, y: 690,  shake: 0, peekTimer: 0, rewardCd: 0 },

      iceRink: { x: 2900, y: 890, rx: 270, ry: 165 },
      piano:   { x: 2940, y: 1660, w: 420, h: 100, activeKey: -1, activeTimer: 0 },
      soccer: {
        goalX: 3260,
        goalY: 1930,
        ball: { x: 2940, y: 1930, vx: 0, vy: 0, r: 24 }
      },
      car: {
        x: 1520,
        y: 2080,
        angle: 0,
        occupied: false,
        facingLeft: false
      },
      piers: {
        fish: {
          x: 1740,
          y: 2775,
          w: 108,
          h: 250,
          fishShadows: [
            { angle: 0, dist: 76, speed: 0.014 },
            { angle: 2.1, dist: 94, speed: 0.011 },
            { angle: 4.2, dist: 84, speed: 0.013 }
          ]
        },
        sail: { x: 2080, y: 2780, w: 114, h: 250 }
      },
      bridges: [
        { x: 2420, y: 1580, w: 155, h: 90 },
        { x: 2380, y: 880,  w: 150, h: 86 },
        { x: 2460, y: 2220, w: 155, h: 86 }
      ],

      // ONLY 8 Hand-Placed Big Signature Trees (curated, zero forest spam!)
      trees: [
        { id: "t_village_apple", x: 1540, y: 1520, kind: "apple",    style: "round", golden: false, fruitsLeft: 2, regrowTimer: 0, shake: 0 },
        { id: "t_orchard_apple", x: 740,  y: 1360, kind: "apple",    style: "round", golden: true,  fruitsLeft: 3, regrowTimer: 0, shake: 0 },
        { id: "t_orchard_lemon", x: 1110, y: 1350, kind: "lemon",    style: "round", golden: false, fruitsLeft: 2, regrowTimer: 0, shake: 0 },
        { id: "t_orchard_ban",   x: 1090, y: 1820, kind: "banana",   style: "round", golden: false, fruitsLeft: 2, regrowTimer: 0, shake: 0 },
        { id: "t_woods_apple",   x: 1640, y: 610,  kind: "apple",    style: "oak",   golden: false, fruitsLeft: 2, regrowTimer: 0, shake: 0 },
        { id: "t_music_lemon",   x: 2680, y: 1410, kind: "lemon",    style: "round", golden: false, fruitsLeft: 2, regrowTimer: 0, shake: 0 },
        { id: "t_beach_banana",  x: 2320, y: 2350, kind: "banana",   style: "round", golden: true,  fruitsLeft: 3, regrowTimer: 0, shake: 0 },
        { id: "t_snow_treat",    x: 2680, y: 690,  kind: "icecream", style: "pine",  golden: false, fruitsLeft: 2, regrowTimer: 0, shake: 0 }
      ],

      // 8 Hand-Placed Distinct Peekaboo Hiding Landmarks
      hidingSpots: [
        { id: "h_woods_tent",   x: 2050, y: 600,  style: "tent",    contentKind: "item",       contentId: "frog",    revealed: false, rustlePhase: 0.4, soundPulse: 10 },
        { id: "h_woods_bush",   x: 1710, y: 860,  style: "bush",    contentKind: "item",       contentId: "bird",    revealed: false, rustlePhase: 1.5, soundPulse: 35 },
        { id: "h_orchard_bar",  x: 650,  y: 1580, style: "barrel",  contentKind: "item",       contentId: "cookie",  revealed: false, rustlePhase: 2.3, soundPulse: 55 },
        { id: "h_village_bush", x: 2220, y: 1760, style: "bush",    contentKind: "distractor", contentId: "bubbles", revealed: false, rustlePhase: 3.1, soundPulse: 20 },
        { id: "h_snow_man",     x: 3160, y: 820,  style: "snowman", contentKind: "item",       contentId: "scarf",   revealed: false, rustlePhase: 0.9, soundPulse: 40 },
        { id: "h_music_bush",   x: 3210, y: 1560, style: "bush",    contentKind: "item",       contentId: "bowtie",  revealed: false, rustlePhase: 2.7, soundPulse: 65 },
        { id: "h_music_tent",   x: 2700, y: 1850, style: "tent",    contentKind: "distractor", contentId: "sock",    revealed: false, rustlePhase: 1.9, soundPulse: 15 },
        { id: "h_beach_bar",    x: 1440, y: 2440, style: "barrel",  contentKind: "item",       contentId: "glasses", revealed: false, rustlePhase: 4.0, soundPulse: 50 }
      ],

      chests: [
        { id: "cafe_cake_stand",  style: "basket", x: 890,  y: 1545, rewardId: "cake",   opened: false, respawnTimer: 0 },
        { id: "cafe_cookie_tray", style: "basket", x: 965,  y: 1545, rewardId: "cookie", opened: false, respawnTimer: 0 }
      ],

      mushrooms: [
        { id: "mush_1", x: 1590, y: 950, boingAnim: 0 },
        { id: "mush_2", x: 1680, y: 980, boingAnim: 0 },
        { id: "mush_3", x: 1635, y: 1035, boingAnim: 0 }
      ],

      ruinPlates: [
        { id: "rp_crown", x: 1320, y: 960,  chestX: 1320, chestY: 890,  color: "#FBBF24", activated: false, opened: false, rewardId: "crown" },
        { id: "rp_cape",  x: 2680, y: 1120, chestX: 2680, chestY: 1050, color: "#FB7185", activated: false, opened: false, rewardId: "cape" },
        { id: "rp_flwr",  x: 1180, y: 2040, chestX: 1180, chestY: 1970, color: "#38BDF8", activated: false, opened: false, rewardId: "flower" }
      ],

      sandMounds: [
        { id: "sand_1", x: 1730, y: 2440, dug: false, rewardId: "hat",     regrowTimer: 0 },
        { id: "sand_2", x: 1980, y: 2460, dug: false, rewardId: "ball",    regrowTimer: 0 },
        { id: "sand_3", x: 2260, y: 2440, dug: false, rewardId: "bubbles", regrowTimer: 0 }
      ],

      puddles: [
        { id: "pud_1", x: 1840, y: 1710, r: 44, alwaysWet: false, splashCooldown: 0 },
        { id: "pud_2", x: 2040, y: 1730, r: 40, alwaysWet: false, splashCooldown: 0 },
        { id: "pud_3", x: 1360, y: 1590, r: 46, alwaysWet: false, splashCooldown: 0 },
        { id: "pud_4", x: 1880, y: 1060, r: 42, alwaysWet: false, splashCooldown: 0 },
        { id: "pud_5", x: 2620, y: 1620, r: 44, alwaysWet: false, splashCooldown: 0 },
        { id: "pud_6", x: 1920, y: 2140, r: 45, alwaysWet: false, splashCooldown: 0 }
      ],

      groundDrops: [
        { id: "music_guitar", itemId: "guitar", x: 2890, y: 1465 },
        { id: "music_drum",   itemId: "drum",   x: 3000, y: 1465 }
      ],

      wanderingPals: [
        { id: "npc_duck_village", kind: "duck", x: 1810, y: 1760, homeX: 1810, homeY: 1760, tx: 1810, ty: 1760, wanderTimer: 80,  cravingId: "apple",    following: false, hopAnim: 0 },
        { id: "npc_dog_orchard",  kind: "dog",  x: 1180, y: 1640, homeX: 1180, homeY: 1640, tx: 1180, ty: 1640, wanderTimer: 110, cravingId: "cookie",   following: false, hopAnim: 0 },
        { id: "npc_frog_pond",    kind: "frog", x: 2140, y: 880,  homeX: 2140, homeY: 880,  tx: 2140, ty: 880,  wanderTimer: 90,  cravingId: "lemon",    following: false, hopAnim: 0 },
        { id: "npc_bird_music",   kind: "bird", x: 2790, y: 1580, homeX: 2790, homeY: 1580, tx: 2790, ty: 1580, wanderTimer: 100, cravingId: "banana",   following: false, hopAnim: 0 }
      ],

      // Dynamic Situational Story Entities
      rainbow: null,      // { x, y, opened: false, rewardId }
      flyingHat: null,    // { x, y, vx, vy, baseY, phase }
      lostPuppy: null,    // { x, y, followingToHome: false }
      floatingBubbles: [],
      decor: []
    };

    // Subtle wildflowers along paths (light & tasteful)
    const rng = mulberry32(20261222);
    for (let i = 0; i < 48; i++) {
      const dx = 620 + rng() * 2560;
      const dy = 540 + rng() * 1950;
      if (isOnLand(world, dx, dy, 180)) {
        world.decor.push({
          x: Math.round(dx),
          y: Math.round(dy),
          color: pick(rng, ["#FB7185", "#FDE047", "#FFFFFF", "#A78BFA"])
        });
      }
    }

    return world;
  }

  // ==================== COMPACT BOUTIQUE MYSTERY ISLAND (2400 x 2200) ====================
  function generateMysteryIsland(seedInput) {
    const seed = seedInput || ((Date.now() ^ Math.floor(Math.random() * 999999)) & 0x7fffffff);
    const rng = mulberry32(seed);
    const theme = pick(rng, DATA.mysteryThemes);

    const W = 2400;
    const H = 2320;
    const world = {
      id: `mystery_${seed}`,
      isMystery: true,
      theme,
      seed,
      width: W,
      height: H,
      cx: 1200,
      cy: 1080,
      rxScale: 1.08,
      ryScale: 0.95,
      islandRadius: 920,
      coastSeed: rng() * 6.28,
      title: theme.title,
      cottage: null,
      doghouse: null,
      wok: { x: 1200, y: 1080, slots: [] },
      bell: { x: 1360, y: 1080, ringAnim: 0 },
      shelters: [
        { id: "myst_gazebo", style: "gazebo", name: "Island Gazebo", x: 1040, y: 960, r: 110 },
        { id: "myst_parasol", style: "parasol", name: "Beach Parasol", x: 1380, y: 1560, r: 92 }
      ],
      umbrellaStands: [
        { id: "umb_myst", x: 1140, y: 995, hasUmbrella: true }
      ],
      milkBarn: null,
      iceCreamCart: { x: 1020, y: 1540, bounce: 0 },
      duckPond: null,
      lighthouse: null,
      treehouse: null,
      iceRink: theme.id === "frosty" ? { x: 1240, y: 780, rx: 220, ry: 135 } : null,
      piano: { x: 1450, y: 1260, w: 340, h: 92, activeKey: -1, activeTimer: 0 },
      soccer: null,
      car: null,
      piers: {
        fish: {
          x: 1040,
          y: 1925,
          w: 98,
          h: 220,
          fishShadows: [
            { angle: 0, dist: 72, speed: 0.015 },
            { angle: 3.1, dist: 84, speed: 0.012 }
          ]
        },
        sail: { x: 1320, y: 1925, w: 108, h: 220, isReturnDock: true }
      },
      bridges: [],
      trees: [],
      hidingSpots: [],
      chests: [],
      mushrooms: [{ id: "mm_1", x: 920, y: 1220, boingAnim: 0 }, { id: "mm_2", x: 1000, y: 1250, boingAnim: 0 }],
      ruinPlates: [],
      sandMounds: [
        { id: "ms_1", x: 1160, y: 1680, dug: false, rewardId: "crown", regrowTimer: 0 },
        { id: "ms_2", x: 1460, y: 1660, dug: false, rewardId: "fish",  regrowTimer: 0 }
      ],
      puddles: [
        { id: "mp_1", x: 1200, y: 1320, r: 42, alwaysWet: false, splashCooldown: 0 },
        { id: "mp_2", x: 1060, y: 1140, r: 40, alwaysWet: false, splashCooldown: 0 }
      ],
      groundDrops: [],
      wanderingPals: [],
      rainbow: null,
      flyingHat: null,
      lostPuppy: null,
      floatingBubbles: [],
      decor: []
    };

    // Just 5 curated themed trees (zero spam!)
    const treePositions = [[860, 860], [1520, 880], [820, 1380], [1580, 1380], [1200, 720]];
    treePositions.forEach(([tx, ty], i) => {
      world.trees.push({
        id: `mt_${i}`,
        x: tx,
        y: ty,
        kind: theme.trees[i % theme.trees.length],
        style: theme.id === "frosty" ? "pine" : "round",
        golden: i === 4,
        fruitsLeft: 3,
        regrowTimer: 0,
        shake: 0
      });
    });

    const allIds = DATA.items.map((it) => it.id);
    const hidePos = [[960, 760], [1440, 760], [880, 1100], [1540, 1080]];
    hidePos.forEach(([hx, hy], i) => {
      world.hidingSpots.push({
        id: `mh_${i}`,
        x: hx,
        y: hy,
        style: theme.id === "frosty" ? "snowman" : pick(rng, ["tent", "bush", "barrel"]),
        contentKind: "item",
        contentId: pick(rng, allIds),
        revealed: false,
        rustlePhase: i * 1.4,
        soundPulse: i * 25
      });
    });

    world.ruinPlates.push({
      id: "mrp_1",
      x: 1200,
      y: 860,
      chestX: 1200,
      chestY: 790,
      color: "#FBBF24",
      activated: false,
      opened: false,
      rewardId: pick(rng, ["crown", "cape", "glasses", "bowtie", "flower"])
    });

    world.wanderingPals.push({
      id: "mnpc_1",
      kind: pick(rng, ["duck", "frog", "dog", "bird"]),
      x: 1240,
      y: 1420,
      homeX: 1240,
      homeY: 1420,
      tx: 1240,
      ty: 1420,
      wanderTimer: 70,
      cravingId: theme.trees[0],
      following: false,
      hopAnim: 0
    });

    return world;
  }

  // ==================== V4 FEATURE ISLANDS (2600 x 2400 EACH) ====================
  function getIslandMeta(islandId, fallback) {
    const islands =
      window.MOCHI_DATA && Array.isArray(window.MOCHI_DATA.islands)
        ? window.MOCHI_DATA.islands
        : null;
    const found = islands ? islands.find((it) => it && it.id === islandId) : null;
    return {
      title: (found && found.title) || fallback.title,
      icon: (found && found.icon) || fallback.icon,
      palette: Object.assign({}, fallback.palette, (found && found.palette) || {})
    };
  }

  function createFeatureWorldBase(islandId, coastSeed, fallbackMeta) {
    const meta = getIslandMeta(islandId, fallbackMeta);
    return {
      id: islandId,
      islandType: islandId,
      isMystery: false,
      isFeatureIsland: true,
      width: 2600,
      height: 2400,
      cx: 1300,
      cy: 1180,
      rxScale: 1.12,
      ryScale: 0.96,
      islandRadius: 960,
      coastSeed,
      title: meta.title,
      icon: meta.icon,
      palette: meta.palette,
      stampsEarned: {},

      // Mainland landmarks explicitly null on feature islands (zero copy-paste!)
      cottage: null,
      doghouse: null,
      wok: null,
      bell: null,
      milkBarn: null,
      iceCreamCart: null,
      duckPond: null,
      lighthouse: null,
      treehouse: null,
      iceRink: null,
      piano: null,
      soccer: null,
      car: null,

      // Return sail pier only
      piers: {
        sail: { x: 1300, y: 2040, w: 120, h: 220, isReturnDock: true },
        fish: null
      },

      // Standard fields kept for safe rendering / loop compatibility
      bridges: [],
      shelters: [],
      umbrellaStands: [],
      trees: [],
      hidingSpots: [],
      chests: [],
      mushrooms: [],
      ruinPlates: [],
      sandMounds: [],
      puddles: [],
      groundDrops: [],
      wanderingPals: [],
      rainbow: null,
      flyingHat: null,
      lostPuppy: null,
      floatingBubbles: [],
      decor: []
    };
  }

  function populateFeatureDecor(world, seed, colors, count, filterFn) {
    const rng = mulberry32(seed);
    for (let i = 0; i < count; i++) {
      const dx = 420 + rng() * 1760;
      const dy = 420 + rng() * 1480;
      if (isOnLand(world, dx, dy, 160) && (!filterFn || filterFn(dx, dy))) {
        world.decor.push({
          x: Math.round(dx),
          y: Math.round(dy),
          color: pick(rng, colors)
        });
      }
    }
  }

  // 1) Crystal Volcano Isle
  function generateVolcanoIsland() {
    const world = createFeatureWorldBase("volcano", 1.15, {
      title: "Crystal Volcano Isle",
      icon: "🌋",
      palette: {
        ground: "#6B5252",
        groundAlt: "#7F615A",
        sand: "#9E7E6C",
        water: "#2295B2",
        foam: "#E0F2FE",
        accent: "#FB7185"
      }
    });

    world.volcanoPool = { x: 1300, y: 760, rx: 220, ry: 125, soakRewardCd: 0, splashTimer: 0, duckJump: 0 };

    world.crystalNodes = [
      { id: "vc_red_1",    x: 840,  y: 880,  color: "red",    hex: "#FB7185", hp: 3, maxHp: 3, mined: false, shake: 0, respawnTimer: 0 },
      { id: "vc_red_2",    x: 1700, y: 860,  color: "red",    hex: "#FB7185", hp: 3, maxHp: 3, mined: false, shake: 0, respawnTimer: 0 },
      { id: "vc_blue_1",   x: 760,  y: 1180, color: "blue",   hex: "#38BDF8", hp: 3, maxHp: 3, mined: false, shake: 0, respawnTimer: 0 },
      { id: "vc_blue_2",   x: 1860, y: 1020, color: "blue",   hex: "#38BDF8", hp: 3, maxHp: 3, mined: false, shake: 0, respawnTimer: 0 },
      { id: "vc_yellow_1", x: 1000, y: 1020, color: "yellow", hex: "#FACC15", hp: 3, maxHp: 3, mined: false, shake: 0, respawnTimer: 0 },
      { id: "vc_yellow_2", x: 1580, y: 1560, color: "yellow", hex: "#FACC15", hp: 3, maxHp: 3, mined: false, shake: 0, respawnTimer: 0 }
    ];

    world.geysers = [
      { id: "vg_1", x: 1040, y: 1250, r: 44, phase: 0,   active: true, eruptTimer: 0, starCollected: false },
      { id: "vg_2", x: 1520, y: 1110, r: 44, phase: 2.1, active: true, eruptTimer: 0, starCollected: false },
      { id: "vg_3", x: 1320, y: 1580, r: 44, phase: 4.2, active: true, eruptTimer: 0, starCollected: false }
    ];

    world.volcanoTotem = {
      x: 1300,
      y: 1180,
      slots: { red: false, blue: false, yellow: false },
      activated: false,
      chestOpened: false,
      glowAnim: 0
    };

    world.boulderLane = {
      x1: 680,
      y1: 1520,
      x2: 1180,
      y2: 1520,
      boulders: [
        { x: 960, y: 1520, vx: -1.8, r: 28, angle: 0 },
        { x: 780, y: 1520, vx: 1.8,  r: 28, angle: 1.5 }
      ],
      goldOre: { x: 640, y: 1520, collected: false }
    };

    world.shelters = [
      { id: "vol_shelter", style: "gazebo", name: "Obsidian Arch", x: 1740, y: 1240, r: 108 }
    ];

    world.umbrellaStands = [
      { id: "umb_vol", x: 1640, y: 1280, hasUmbrella: true }
    ];

    world.hidingSpots = [
      { id: "hv_1", x: 920,  y: 1700, style: "barrel", contentKind: "item", contentId: "crown",   revealed: false, rustlePhase: 0.4, soundPulse: 15 },
      { id: "hv_2", x: 1740, y: 1640, style: "barrel", contentKind: "item", contentId: "glasses", revealed: false, rustlePhase: 1.8, soundPulse: 40 },
      { id: "hv_3", x: 1920, y: 1380, style: "rock",   contentKind: "item", contentId: "cookie",  revealed: false, rustlePhase: 3.1, soundPulse: 60 }
    ];

    world.trees = [
      { id: "vt_1", x: 1120, y: 1740, kind: "apple", style: "round", golden: false, fruitsLeft: 2, regrowTimer: 0, shake: 0 },
      { id: "vt_2", x: 1560, y: 1780, kind: "lemon", style: "round", golden: true,  fruitsLeft: 3, regrowTimer: 0, shake: 0 }
    ];

    world.wanderingPals = [
      { id: "npc_vol_bird", kind: "bird", skin: "volcano", x: 1460, y: 1340, homeX: 1460, homeY: 1340, tx: 1460, ty: 1340, wanderTimer: 80, cravingId: "apple", following: false, hopAnim: 0 }
    ];

    populateFeatureDecor(world, 4101, ["#FB7185", "#FACC15", "#FDBA74", "#38BDF8"], 28, (dx, dy) => {
      return Math.hypot((dx - 1300) / 260, (dy - 760) / 160) > 1;
    });

    return world;
  }

  // 2) Candy Bakery Isle
  function generateCandyIsland() {
    const world = createFeatureWorldBase("candy", 2.3, {
      title: "Candy Bakery Isle",
      icon: "🍭",
      palette: {
        ground: "#FFD6EC",
        groundAlt: "#FFE8F4",
        sand: "#FFF0C8",
        water: "#58CCED",
        foam: "#FFFFFF",
        accent: "#EC4899"
      }
    });

    world.strawberryRiver = { y: 1260, width: 105, bridgeX: 1300, bridgeW: 165 };

    world.bakeryCounter = {
      x: 1300,
      y: 920,
      ordersCompleted: 0,
      targetOrders: 3,
      currentOrder: { customerKind: "duck", needs: ["strawberry", "cake"], delivered: [] },
      rewardGiven: false
    };

    world.candySources = [
      { id: "cs_strawberry", x: 860,  y: 960,  kind: "strawberry", icon: "🍓", label: "Strawberry", shake: 0, cooldown: 0 },
      { id: "cs_chocolate",  x: 1740, y: 960,  kind: "chocolate",  icon: "🍫", label: "Chocolate",  shake: 0, cooldown: 0 },
      { id: "cs_candy_cane", x: 880,  y: 1560, kind: "candy_cane", icon: "🍭", label: "Candy Cane", shake: 0, cooldown: 0 },
      { id: "cs_cake",       x: 1720, y: 1560, kind: "cake",       icon: "🍰", label: "Cake",       shake: 0, cooldown: 0 }
    ];

    world.trampolines = [
      { id: "tr_1", x: 1040, y: 1460, r: 52, bounceAnim: 0, skyStarCollected: false },
      { id: "tr_2", x: 1300, y: 1560, r: 52, bounceAnim: 0, skyStarCollected: false },
      { id: "tr_3", x: 1560, y: 1460, r: 52, bounceAnim: 0, skyStarCollected: false }
    ];

    world.candyMachine = {
      x: 1820,
      y: 1420,
      spinning: false,
      spinAngle: 0,
      spinVel: 0,
      targetIdx: 0,
      colors: ["#FB7185", "#FACC15", "#38BDF8", "#34D399"],
      colorNames: ["Pink", "Yellow", "Blue", "Mint"],
      wins: 0,
      won: false
    };

    world.shelters = [
      { id: "candy_roof", style: "cafe", name: "Gingerbread Roof", x: 1300, y: 840, r: 125 }
    ];

    world.umbrellaStands = [
      { id: "umb_candy", x: 1170, y: 880, hasUmbrella: true }
    ];

    world.trees = [
      { id: "ct_1", x: 740,  y: 1110, kind: "cake",     style: "candy", golden: false, fruitsLeft: 2, regrowTimer: 0, shake: 0 },
      { id: "ct_2", x: 1860, y: 1120, kind: "cookie",   style: "candy", golden: false, fruitsLeft: 2, regrowTimer: 0, shake: 0 },
      { id: "ct_3", x: 1040, y: 1740, kind: "icecream", style: "candy", golden: true,  fruitsLeft: 3, regrowTimer: 0, shake: 0 }
    ];

    world.hidingSpots = [
      { id: "hc_1", x: 1000, y: 740,  style: "bush", contentKind: "item", contentId: "cookie", revealed: false, rustlePhase: 0.6, soundPulse: 20 },
      { id: "hc_2", x: 1620, y: 760,  style: "bush", contentKind: "item", contentId: "bowtie", revealed: false, rustlePhase: 1.9, soundPulse: 45 },
      { id: "hc_3", x: 1580, y: 1740, style: "bush", contentKind: "item", contentId: "flower", revealed: false, rustlePhase: 3.2, soundPulse: 65 }
    ];

    world.wanderingPals = [
      { id: "npc_candy_duck", kind: "duck", skin: "candy", x: 1460, y: 1040, homeX: 1460, homeY: 1040, tx: 1460, ty: 1040, wanderTimer: 75, cravingId: "cake", following: false, hopAnim: 0 }
    ];

    populateFeatureDecor(world, 4202, ["#FB7185", "#FDE047", "#FFFFFF", "#34D399", "#C084FC"], 36, (_dx, dy) => {
      return Math.abs(dy - 1260) > 85;
    });

    return world;
  }

  // 3) Aurora Glacier Isle
  function generateGlacierIsland() {
    const world = createFeatureWorldBase("glacier", 3.45, {
      title: "Aurora Glacier Isle",
      icon: "❄️",
      palette: {
        ground: "#E2F4FF",
        groundAlt: "#CBEAFF",
        sand: "#B8E1FA",
        water: "#2A7EC4",
        foam: "#F0F9FF",
        accent: "#38BDF8"
      }
    });

    world.auroraPhase = 0;

    world.curlingLane = {
      x: 840,
      y: 1360,
      targetX: 1360,
      targetY: 1360,
      targetR: 74,
      stone: { x: 840, y: 1360, vx: 0, vy: 0, r: 24, moving: false },
      scored: false,
      attempts: 0
    };

    world.snowballCraft = {
      ball: { x: 1580, y: 1500, r: 18, maxR: 48, growth: 0 },
      base: { x: 1820, y: 1140, completed: false, giftOpened: false }
    };

    world.penguinPond = {
      x: 1260,
      y: 860,
      rx: 195,
      ry: 115,
      danced: false,
      danceTimer: 0,
      penguins: [
        { id: "pg_0", x: 1160, y: 840, phase: 0,   dancing: false },
        { id: "pg_1", x: 1230, y: 820, phase: 1.2, dancing: false },
        { id: "pg_2", x: 1310, y: 830, phase: 2.4, dancing: false },
        { id: "pg_3", x: 1380, y: 855, phase: 3.6, dancing: false }
      ]
    };

    world.iceRink = { x: 1100, y: 1360, rx: 330, ry: 145 };

    world.shelters = [
      { id: "glac_igloo", style: "igloo", name: "Aurora Igloo", x: 1760, y: 860, r: 110 }
    ];

    world.umbrellaStands = [
      { id: "umb_glac", x: 1650, y: 900, hasUmbrella: true }
    ];

    world.trees = [
      { id: "gt_1", x: 820,  y: 920,  kind: "icecream", style: "pine", golden: false, fruitsLeft: 2, regrowTimer: 0, shake: 0 },
      { id: "gt_2", x: 960,  y: 740,  kind: "milk",     style: "pine", golden: false, fruitsLeft: 2, regrowTimer: 0, shake: 0 },
      { id: "gt_3", x: 1020, y: 1720, kind: "apple",    style: "pine", golden: false, fruitsLeft: 2, regrowTimer: 0, shake: 0 },
      { id: "gt_4", x: 1720, y: 1680, kind: "icecream", style: "pine", golden: true,  fruitsLeft: 3, regrowTimer: 0, shake: 0 }
    ];

    world.hidingSpots = [
      { id: "hg_1", x: 760,  y: 1140, style: "snowman", contentKind: "item", contentId: "scarf", revealed: false, rustlePhase: 0.7, soundPulse: 15 },
      { id: "hg_2", x: 1540, y: 690,  style: "tent",    contentKind: "item", contentId: "hat",   revealed: false, rustlePhase: 2.0, soundPulse: 40 },
      { id: "hg_3", x: 1460, y: 1740, style: "snowman", contentKind: "item", contentId: "boots", revealed: false, rustlePhase: 3.3, soundPulse: 60 }
    ];

    world.wanderingPals = [
      { id: "npc_glac_frog", kind: "frog", skin: "glacier", x: 1480, y: 1060, homeX: 1480, homeY: 1060, tx: 1480, ty: 1060, wanderTimer: 85, cravingId: "icecream", following: false, hopAnim: 0 }
    ];

    populateFeatureDecor(world, 4303, ["#FFFFFF", "#7DD3FC", "#A78BFA", "#6EE7B7"], 32, (dx, dy) => {
      const inPond = Math.hypot((dx - 1260) / 220, (dy - 860) / 140) <= 1;
      const inRink = Math.hypot((dx - 1100) / 350, (dy - 1360) / 165) <= 1;
      return !inPond && !inRink;
    });

    return world;
  }

  // 4) Sunken Ship Cove
  function generatePirateIsland() {
    const world = createFeatureWorldBase("pirate", 4.7, {
      title: "Sunken Ship Cove",
      icon: "🏴‍☠️",
      palette: {
        ground: "#84D98A",
        groundAlt: "#6EC779",
        sand: "#F6DA99",
        water: "#1FA6C4",
        foam: "#E0F7FA",
        accent: "#F59E0B"
      }
    });

    world.shipwreck = { x: 1280, y: 1020, w: 430, h: 175, wheelAngle: 0, wheelSpin: 0, parrotTimer: 0, rewardCd: 0 };

    world.pirateCannon = {
      x: 1470,
      y: 1080,
      angle: 0.35,
      cooldown: 0,
      hits: 0,
      targetHits: 3,
      completed: false,
      bubbles: [],
      targets: [
        { id: "bt_0", x: 1760, y: 960,  baseY: 960,  vy: 1.2,  color: "#FB7185", popped: false, phase: 0 },
        { id: "bt_1", x: 1860, y: 1120, baseY: 1120, vy: -1.1, color: "#FACC15", popped: false, phase: 1.8 },
        { id: "bt_2", x: 1780, y: 1280, baseY: 1280, vy: 1.3,  color: "#38BDF8", popped: false, phase: 3.2 },
        { id: "bt_3", x: 1920, y: 1050, baseY: 1050, vy: -1.2, color: "#34D399", popped: false, phase: 4.5 }
      ]
    };

    world.hiddenTreasures = [
      { id: "pt_1", x: 860,  y: 1520, dug: false, rewardId: "crown" },
      { id: "pt_2", x: 1720, y: 1480, dug: false, rewardId: "pirate_gem" }
    ];

    world.glowMushrooms = {
      x: 880,
      y: 940,
      nodes: [
        { id: 0, x: 790, y: 920,  color: "#FB7185", noteIdx: 0, lit: 0 },
        { id: 1, x: 880, y: 840,  color: "#FACC15", noteIdx: 2, lit: 0 },
        { id: 2, x: 970, y: 920,  color: "#38BDF8", noteIdx: 4, lit: 0 },
        { id: 3, x: 880, y: 1000, color: "#34D399", noteIdx: 7, lit: 0 }
      ],
      sequence: [0, 2, 1],
      step: 0,
      demoPlaying: false,
      demoIdx: 0,
      demoTimer: 0,
      solved: false,
      chestX: 880,
      chestY: 750,
      chestOpened: false
    };

    world.shelters = [
      { id: "pirate_cabin", style: "gazebo", name: "Captain Cabin", x: 1160, y: 990, r: 112 }
    ];

    world.umbrellaStands = [
      { id: "umb_pirate", x: 1060, y: 1040, hasUmbrella: true }
    ];

    world.trees = [
      { id: "pt_t1", x: 1040, y: 1680, kind: "banana", style: "round", golden: false, fruitsLeft: 2, regrowTimer: 0, shake: 0 },
      { id: "pt_t2", x: 1580, y: 1720, kind: "lemon",  style: "round", golden: false, fruitsLeft: 2, regrowTimer: 0, shake: 0 },
      { id: "pt_t3", x: 1560, y: 740,  kind: "banana", style: "round", golden: true,  fruitsLeft: 3, regrowTimer: 0, shake: 0 },
      { id: "pt_t4", x: 720,  y: 1280, kind: "lemon",  style: "round", golden: false, fruitsLeft: 2, regrowTimer: 0, shake: 0 }
    ];

    world.hidingSpots = [
      { id: "hp_1", x: 1140, y: 1300, style: "barrel", contentKind: "item", contentId: "glasses", revealed: false, rustlePhase: 0.5, soundPulse: 15 },
      { id: "hp_2", x: 1460, y: 1420, style: "bush",   contentKind: "item", contentId: "cape",    revealed: false, rustlePhase: 1.7, soundPulse: 40 },
      { id: "hp_3", x: 1660, y: 1660, style: "barrel", contentKind: "item", contentId: "fish",    revealed: false, rustlePhase: 2.9, soundPulse: 65 }
    ];

    world.wanderingPals = [
      { id: "npc_pirate_duck", kind: "duck", skin: "pirate", x: 1320, y: 1340, homeX: 1320, homeY: 1340, tx: 1320, ty: 1340, wanderTimer: 75, cravingId: "banana", following: false, hopAnim: 0 }
    ];

    populateFeatureDecor(world, 4404, ["#FDE047", "#FFFFFF", "#FB7185", "#38BDF8"], 30, (dx, dy) => {
      return Math.abs(dx - 1280) > 240 || Math.abs(dy - 1020) > 120;
    });

    return world;
  }

  // 5) Starlight Funfair Isle (Amusement Park with 5 Rideable Attractions!)
  function generateFunfairIsland() {
    const world = createFeatureWorldBase("funfair", 5.25, {
      title: "Starlight Funfair Isle",
      icon: "🎡",
      palette: {
        ground: "#96E689",
        groundAlt: "#FFF5DC",
        sand: "#FFE3A3",
        water: "#2ABCE8",
        foam: "#FFFFFF",
        accent: "#F43F5E"
      }
    });

    world.funfairGate = { x: 1300, y: 1700 };

    // 1. Dreamy Merry-Go-Round (Carousel) - Centerpiece!
    world.carousel = {
      x: 1300,
      y: 1180,
      rx: 132,
      ry: 74,
      orbitRx: 88,
      orbitRy: 38,
      angle: 0,
      speed: 0.02,
      boostTimer: 0,
      musicTick: 0,
      riderHorseIdx: 0,
      totalSpin: 0,
      completed: false,
      horses: [
        { id: "h_pink", body: "#F9A8D4", mane: "#FB7185", saddle: "#FDE047", unicorn: true,  phase: 0 },
        { id: "h_sky",  body: "#7DD3FC", mane: "#2563EB", saddle: "#F472B6", unicorn: false, phase: Math.PI * 0.5 },
        { id: "h_sun",  body: "#FDE047", mane: "#F97316", saddle: "#38BDF8", unicorn: true,  phase: Math.PI },
        { id: "h_mint", body: "#6EE7B7", mane: "#059669", saddle: "#C084FC", unicorn: false, phase: Math.PI * 1.5 }
      ]
    };

    // 2. Rainbow Mega Slide - West Meadow!
    world.rainbowSlide = {
      x: 790,
      y: 1180,
      climbX: 688,
      climbY: 1218,
      topX: 696,
      topY: 1052,
      endX: 916,
      endY: 1236,
      ridesDone: 0,
      completed: false,
      sparkleTimer: 0
    };

    // 3. Starlight Ferris Wheel - North Crown!
    world.ferrisWheel = {
      x: 1300,
      y: 760,
      hubYOffset: -158,
      radius: 118,
      angle: Math.PI * 0.5,
      speed: 0.015,
      cabins: 6,
      cabinColors: ["#FB7185", "#FACC15", "#34D399", "#38BDF8", "#A78BFA", "#FB923C"],
      riderCabinIdx: 0,
      reachedTop: false,
      completed: false,
      fireworkTimer: 0
    };

    // 4. Spinning Rainbow Teacups - East Plaza!
    world.teacupRide = {
      x: 1810,
      y: 1180,
      rx: 122,
      ry: 68,
      orbitRx: 78,
      orbitRy: 35,
      angle: 0,
      cupSpin: 0,
      speed: 0.022,
      boostTimer: 0,
      riderCupIdx: 0,
      ridesDone: 0,
      cups: [
        { id: "cup_pink", color: "#FB7185", trim: "#FDE047", inner: "#FFF1F2" },
        { id: "cup_sky",  color: "#38BDF8", trim: "#FFFFFF", inner: "#E0F2FE" },
        { id: "cup_sun",  color: "#FACC15", trim: "#EC4899", inner: "#FEF9C3" }
      ]
    };

    // 5. Rainbow Cloud Swing - South-West Garden!
    world.cloudSwing = {
      x: 920,
      y: 1550,
      phase: 0,
      amp: 0.16,
      targetAmp: 0.16,
      boostTimer: 0,
      highPeaks: 0,
      ridesDone: 0
    };

    // 6. Cotton Candy & Popcorn Carnival Stand - South-East Plaza!
    world.cottonCandyStand = {
      x: 1680,
      y: 1530,
      shake: 0,
      treatToggle: 0,
      rewardCd: 0
    };

    world.shelters = [
      { id: "funfair_gazebo", style: "cafe", name: "Carnival Pavilion", x: 1680, y: 840, r: 110 }
    ];

    world.umbrellaStands = [
      { id: "umb_funfair", x: 1575, y: 880, hasUmbrella: true }
    ];

    world.trees = [
      { id: "ft_1", x: 620,  y: 940,  kind: "apple",    style: "candy", golden: false, fruitsLeft: 2, regrowTimer: 0, shake: 0 },
      { id: "ft_2", x: 1940, y: 940,  kind: "cake",     style: "candy", golden: true,  fruitsLeft: 3, regrowTimer: 0, shake: 0 },
      { id: "ft_3", x: 700,  y: 1440, kind: "icecream", style: "round", golden: false, fruitsLeft: 2, regrowTimer: 0, shake: 0 },
      { id: "ft_4", x: 1900, y: 1470, kind: "cookie",   style: "candy", golden: false, fruitsLeft: 2, regrowTimer: 0, shake: 0 }
    ];

    world.hidingSpots = [
      { id: "hf_1", x: 960,  y: 780,  style: "tent",   contentKind: "item", contentId: "bowtie", revealed: false, rustlePhase: 0.5, soundPulse: 15 },
      { id: "hf_2", x: 1530, y: 1690, style: "barrel", contentKind: "item", contentId: "ball",   revealed: false, rustlePhase: 1.9, soundPulse: 40 },
      { id: "hf_3", x: 1080, y: 1710, style: "bush",   contentKind: "item", contentId: "flower", revealed: false, rustlePhase: 3.1, soundPulse: 60 }
    ];

    world.wanderingPals = [
      { id: "npc_funfair_dog", kind: "dog", skin: "funfair", x: 1470, y: 1430, homeX: 1470, homeY: 1430, tx: 1470, ty: 1430, wanderTimer: 75, cravingId: "icecream", following: false, hopAnim: 0 }
    ];

    populateFeatureDecor(world, 4505, ["#FB7185", "#FDE047", "#38BDF8", "#A78BFA", "#FFFFFF"], 34, (dx, dy) => {
      const nearCarousel = Math.hypot(dx - 1300, dy - 1180) < 220;
      const nearSlide = Math.hypot(dx - 790, dy - 1180) < 185;
      const nearFerris = Math.hypot(dx - 1300, dy - 760) < 190;
      const nearTeacups = Math.hypot(dx - 1810, dy - 1180) < 180;
      return !nearCarousel && !nearSlide && !nearFerris && !nearTeacups;
    });

    return world;
  }

  // ==================== PERSISTENT ISLAND FACTORY & CACHE ====================
  const islandCache = new Map();
  const PERSISTENT_ISLAND_IDS = new Set(["mainland", "volcano", "candy", "glacier", "pirate", "funfair"]);

  function generateIslandById(islandId) {
    switch (islandId) {
      case "mainland": return generateMainland();
      case "volcano":  return generateVolcanoIsland();
      case "candy":    return generateCandyIsland();
      case "glacier":  return generateGlacierIsland();
      case "pirate":   return generatePirateIsland();
      case "funfair":  return generateFunfairIsland();
      default:         return generateMysteryIsland();
    }
  }

  function getOrCreateIsland(islandId) {
    const id = islandId || "mainland";
    if (PERSISTENT_ISLAND_IDS.has(id)) {
      if (!islandCache.has(id)) {
        islandCache.set(id, generateIslandById(id));
      }
      return islandCache.get(id);
    }
    return generateMysteryIsland();
  }

  function resetIslandCache() {
    islandCache.clear();
  }

  window.MochiWorldGen = {
    getIslandRadius,
    isOnLand,
    getBiomeAt,
    getShelterAt,
    generateMainland,
    generateMysteryIsland,
    generateVolcanoIsland,
    generateCandyIsland,
    generateGlacierIsland,
    generatePirateIsland,
    generateFunfairIsland,
    generateIslandById,
    getOrCreateIsland,
    resetIslandCache
  };
})();
