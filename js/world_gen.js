/**
 * Handcrafted Boutique Storybook World & Procedural Mystery Island Generator (V3)
 *  - Replaces empty copy-paste tree spam with a dense, handcrafted 3800 x 3000 island
 *    where every 3 seconds of walking reveals a unique landmark, shelter, or interactive station!
 *  - 6 Roofed Shelters (Cozy Cottage, Berry Café Awning, Woods Gazebo, Music Bandstand,
 *    Beach Parasols, Frosty Igloo) + 3 Umbrella Stands + Ice-Cream Cart + Dairy Milk Barn + Doghouse!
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
        y: 1365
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
      duckPond:     { x: 2210, y: 780,  rx: 155, ry: 95 },
      lighthouse:   { x: 1320, y: 2360 },
      treehouse:    { x: 1490, y: 690,  shake: 0 },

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

  window.MochiWorldGen = {
    getIslandRadius,
    isOnLand,
    getBiomeAt,
    getShelterAt,
    generateMainland,
    generateMysteryIsland
  };
})();
