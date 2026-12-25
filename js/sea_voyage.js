/**
 * Peekaboo Mochi: Open Island! (V4 Phase 2 - Real Archipelago Sea Voyage)
 *  - 4200 x 3400 storybook archipelago sea connecting Paw Island + 4 featured islands
 *  - 4 unlockable boats (Raft, Rowboat, Sailboat, Speedboat) with distinct visuals & speeds
 *  - Ocean currents, floating pickups, playful jumping dolphins, spouting whales, bouncy bubble reefs
 *  - Gentle auto-docking, glowing parent/child navigation arrows, full mini-map & big-map rendering
 */
(function () {
  "use strict";

  const DATA = window.MOCHI_DATA;

  const SEA_WIDTH = 4200;
  const SEA_HEIGHT = 3400;

  // ==================== BOAT HELPERS ====================
  function getBoatsList() {
    if (DATA && Array.isArray(DATA.boats) && DATA.boats.length > 0) {
      return DATA.boats;
    }
    return [
      { id: "raft", name: "Cozy Raft", icon: "🪵", speedMult: 1.0, unlockStars: 0, unlockStamps: 0, color: "#D97706", accent: "#FDE047", desc: "Mochi's first wooden raft!" }
    ];
  }

  function getIslandsList() {
    return DATA && Array.isArray(DATA.islands) ? DATA.islands : [];
  }

  function getIslandById(islandId) {
    const islands = getIslandsList();
    return islands.find((isl) => isl.id === islandId) || islands[0] || null;
  }

  function getBoatById(boatId) {
    const boats = getBoatsList();
    return boats.find((b) => b.id === boatId) || boats[0];
  }

  function getUnlockedBoats(save) {
    const boats = getBoatsList();
    const stars = save && typeof save.stars === "number" ? save.stars : 0;
    const stampCount = save && save.stamps && typeof save.stamps === "object"
      ? Object.keys(save.stamps).length
      : 0;

    const unlocked = boats.filter((b) => {
      if (b.id === "raft") return true;
      return stars >= (b.unlockStars || 0) || stampCount >= (b.unlockStamps || 0);
    });
    return unlocked.length > 0 ? unlocked : [boats[0]];
  }

  function getIslandDockPoint(island) {
    if (!island) return { x: 2100, y: 2040 };
    const r = island.seaR + 26;
    return {
      x: island.seaX + Math.cos(island.dockAngle) * r,
      y: island.seaY + Math.sin(island.dockAngle) * r
    };
  }

  function countIslandStamps(island, stampsObj) {
    if (!island || !Array.isArray(island.stamps) || island.stamps.length === 0) return 0;
    if (!stampsObj || typeof stampsObj !== "object") return 0;
    let count = 0;
    for (let i = 0; i < island.stamps.length; i++) {
      if (stampsObj[island.stamps[i].id]) count++;
    }
    return count;
  }

  // ==================== MATH UTILITIES ====================
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerpAngle(a, b, t) {
    let diff = b - a;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    return a + diff * t;
  }

  function pointToSegmentDist(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq < 1e-6) return Math.hypot(px - x1, py - y1);
    const t = clamp(((px - x1) * dx + (py - y1) * dy) / lenSq, 0, 1);
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  function isKeyActive(keysDown, keyList) {
    if (!keysDown) return false;
    const isSet = typeof keysDown.has === "function";
    for (let i = 0; i < keyList.length; i++) {
      const k = keyList[i];
      if (isSet ? keysDown.has(k) : Boolean(keysDown[k])) return true;
    }
    return false;
  }

  // ==================== SEA STATE FACTORY ====================
  function buildCurrents() {
    const mainland = getIslandById("mainland") || { seaX: 2100, seaY: 1700, seaR: 260 };
    const targets = ["volcano", "candy", "glacier", "pirate", "funfair"];
    const currents = [];
    for (let i = 0; i < targets.length; i++) {
      const isl = getIslandById(targets[i]);
      if (!isl) continue;
      const dx = isl.seaX - mainland.seaX;
      const dy = isl.seaY - mainland.seaY;
      const dist = Math.hypot(dx, dy) || 1;
      const ux = dx / dist;
      const uy = dy / dist;
      currents.push({
        id: "current_" + isl.id,
        x1: Math.round(mainland.seaX + ux * (mainland.seaR + 115)),
        y1: Math.round(mainland.seaY + uy * (mainland.seaR + 115)),
        x2: Math.round(isl.seaX - ux * (isl.seaR + 115)),
        y2: Math.round(isl.seaY - uy * (isl.seaR + 115)),
        width: 120,
        speedBoost: 1.5
      });
    }
    return currents;
  }

  function isSafeSeaSpot(x, y, pad) {
    if (x < 180 || x > SEA_WIDTH - 180 || y < 180 || y > SEA_HEIGHT - 180) return false;
    const islands = getIslandsList();
    for (let i = 0; i < islands.length; i++) {
      const isl = islands[i];
      if (Math.hypot(x - isl.seaX, y - isl.seaY) < isl.seaR + pad) return false;
    }
    return true;
  }

  function buildPickups() {
    const emojiByKind = {
      bottle: "🍾",
      starfish: "⭐",
      shell: "🐚",
      barrel: "🛢️"
    };
    const specs = [
      // North-west lane (toward Volcano)
      { kind: "bottle",   x: 1580, y: 1290 },
      { kind: "starfish", x: 1360, y: 1460 },
      { kind: "barrel",   x: 610,  y: 1180 },
      { kind: "shell",    x: 1420, y: 690  },
      // South-west lane (toward Candy)
      { kind: "starfish", x: 1570, y: 2150 },
      { kind: "bottle",   x: 1480, y: 2450 },
      { kind: "shell",    x: 590,  y: 2300 },
      { kind: "barrel",   x: 1410, y: 2860 },
      // North-east lane (toward Glacier)
      { kind: "shell",    x: 2640, y: 1240 },
      { kind: "bottle",   x: 2740, y: 740  },
      { kind: "starfish", x: 3580, y: 1340 },
      { kind: "barrel",   x: 2980, y: 1480 },
      // South-east lane (toward Pirate)
      { kind: "bottle",   x: 2650, y: 2160 },
      { kind: "barrel",   x: 2860, y: 2880 },
      { kind: "shell",    x: 3630, y: 2180 },
      { kind: "starfish", x: 2100, y: 2720 }
    ];

    return specs.map((s, idx) => {
      let px = s.x;
      let py = s.y;
      if (!isSafeSeaSpot(px, py, 95)) {
        px = clamp(px + 120, 220, SEA_WIDTH - 220);
        py = clamp(py + 120, 220, SEA_HEIGHT - 220);
      }
      return {
        id: "pickup_" + idx,
        kind: s.kind,
        emoji: emojiByKind[s.kind] || "⭐",
        x: px,
        y: py,
        collected: false,
        respawnTimer: 0,
        phase: idx * 0.7
      };
    });
  }

  function createSeaState() {
    return {
      width: SEA_WIDTH,
      height: SEA_HEIGHT,
      boat: {
        x: 2100,
        y: 2040,
        tx: 2100,
        ty: 2040,
        vx: 0,
        vy: 0,
        angle: Math.PI * 0.5,
        moving: false,
        paddlePhase: 0,
        paddleSfxCooldown: 0,
        bobPhase: 0,
        wakeTimer: 0,
        boostTimer: 0,
        jumpZ: 0,
        jumpVz: 0,
        startleTimer: 0,
        tilt: 0,
        whaleRideId: null
      },
      boatId: "raft",
      navTargetId: "volcano",
      nearIslandId: null,
      lastLeftIslandId: "mainland",
      autoDockCooldown: 0,
      currents: buildCurrents(),
      pickups: buildPickups(),
      dolphins: [
        { id: "dolphin_1", x: 1840, y: 1120, homeX: 1840, homeY: 1120, angle: 0,   jumpPhase: 0, jumpCount: 0, speed: 0.015, cheerCooldown: 0 },
        { id: "dolphin_2", x: 2180, y: 2560, homeX: 2100, homeY: 2480, angle: 2.1, jumpPhase: 0, jumpCount: 0, speed: 0.013, cheerCooldown: 0 },
        { id: "dolphin_3", x: 3560, y: 1740, homeX: 3480, homeY: 1720, angle: 4.2, jumpPhase: 0, jumpCount: 0, speed: 0.014, cheerCooldown: 0 }
      ],
      whales: [
        { id: "whale_1", x: 1520, y: 1880, homeX: 1520, homeY: 1880, patrolAngle: 0.4, heading: 0, state: "cruising", stateTimer: 0, spoutHeight: 0, spoutTimer: 0, cooldown: 0, phase: 0.4 },
        { id: "whale_2", x: 2620, y: 1960, homeX: 2620, homeY: 1960, patrolAngle: 2.3, heading: 0, state: "cruising", stateTimer: 0, spoutHeight: 0, spoutTimer: 0, cooldown: 0, phase: 2.3 },
        { id: "whale_3", x: 2340, y: 1160, homeX: 2340, homeY: 1160, patrolAngle: 4.1, heading: 0, state: "cruising", stateTimer: 0, spoutHeight: 0, spoutTimer: 0, cooldown: 0, phase: 4.1 }
      ],
      sharks: [
        { id: "shark_1", x: 1560, y: 1360, homeX: 1560, homeY: 1360, patrolAngle: 0.2, heading: 0, state: "cruising", stateTimer: 0, leapStartX: 0, leapStartY: 0, leapTargetX: 0, leapTargetY: 0, leapZ: 0, cooldown: 0 },
        { id: "shark_2", x: 2640, y: 1360, homeX: 2640, homeY: 1360, patrolAngle: 2.1, heading: 0, state: "cruising", stateTimer: 0, leapStartX: 0, leapStartY: 0, leapTargetX: 0, leapTargetY: 0, leapZ: 0, cooldown: 0 },
        { id: "shark_3", x: 1840, y: 2280, homeX: 1840, homeY: 2280, patrolAngle: 4.0, heading: 0, state: "cruising", stateTimer: 0, leapStartX: 0, leapStartY: 0, leapTargetX: 0, leapTargetY: 0, leapZ: 0, cooldown: 0 }
      ],
      turtles: [
        { id: "turtle_1", x: 1680, y: 1680, homeX: 1680, homeY: 1680, angle: 0.6, waveTimer: 0, cooldown: 0 },
        { id: "turtle_2", x: 2520, y: 1680, homeX: 2520, homeY: 1680, angle: 3.4, waveTimer: 0, cooldown: 0 }
      ],
      hazards: [
        { id: "hazard_1", kind: "reef",      x: 1180, y: 1700, r: 58, phase: 0.2, bounceCooldown: 0, voiceCooldown: 0 },
        { id: "hazard_2", kind: "whirlpool", x: 1620, y: 920,  r: 58, phase: 1.5, bounceCooldown: 0, voiceCooldown: 0 },
        { id: "hazard_3", kind: "reef",      x: 2560, y: 960,  r: 58, phase: 2.6, bounceCooldown: 0, voiceCooldown: 0 },
        { id: "hazard_4", kind: "whirlpool", x: 3020, y: 1740, r: 58, phase: 3.4, bounceCooldown: 0, voiceCooldown: 0 },
        { id: "hazard_5", kind: "reef",      x: 1610, y: 2590, r: 58, phase: 4.3, bounceCooldown: 0, voiceCooldown: 0 },
        { id: "hazard_6", kind: "whirlpool", x: 2580, y: 2590, r: 58, phase: 5.1, bounceCooldown: 0, voiceCooldown: 0 }
      ],
      wakes: [],
      seaEvent: null,
      stampsCache: null
    };
  }

  // ==================== NAVIGATION & TRANSITIONS ====================
  function pickSuggestedNavIsland(excludeId, stampsObj) {
    const featured = getIslandsList().filter((isl) => isl.id !== "mainland");
    const incomplete = featured.find(
      (isl) => isl.id !== excludeId && countIslandStamps(isl, stampsObj) < (isl.stamps ? isl.stamps.length : 0)
    );
    if (incomplete) return incomplete.id;
    const alt = featured.find((isl) => isl.id !== excludeId);
    return alt ? alt.id : "volcano";
  }

  function enterSeaFromIsland(state, islandId) {
    if (!state.sea) state.sea = createSeaState();
    const sea = state.sea;
    state.mode = "sea";

    const isl = getIslandById(islandId || "mainland");
    const dist = isl.seaR + 95;
    const bx = clamp(isl.seaX + Math.cos(isl.dockAngle) * dist, 120, SEA_WIDTH - 120);
    const by = clamp(isl.seaY + Math.sin(isl.dockAngle) * dist, 120, SEA_HEIGHT - 120);

    sea.boat.x = bx;
    sea.boat.y = by;
    sea.boat.tx = bx;
    sea.boat.ty = by;
    sea.boat.vx = 0;
    sea.boat.vy = 0;
    sea.boat.angle = isl.dockAngle;
    sea.boat.moving = false;
    sea.boat.boostTimer = 0;
    sea.boat.jumpZ = 0;
    sea.boat.jumpVz = 0;
    sea.boat.startleTimer = 0;
    sea.boat.tilt = 0;
    sea.boat.whaleRideId = null;
    sea.autoDockCooldown = 110;
    sea.lastLeftIslandId = isl.id;
    sea.nearIslandId = null;
    sea.wakes = [];

    if (!state.cam) state.cam = { x: bx, y: by };
    state.cam.x = bx;
    state.cam.y = by;

    const stampsObj = state.stamps || (state.save && state.save.stamps) || sea.stampsCache || null;
    if (!sea.navTargetId || sea.navTargetId === isl.id) {
      sea.navTargetId = pickSuggestedNavIsland(isl.id, stampsObj);
    }
  }

  function setSeaTarget(state, wx, wy) {
    if (!state || !state.sea) return;
    const sea = state.sea;
    const islands = getIslandsList();

    for (let i = 0; i < islands.length; i++) {
      const isl = islands[i];
      if (Math.hypot(wx - isl.seaX, wy - isl.seaY) < isl.seaR + 60) {
        sea.navTargetId = isl.id;
        const dock = getIslandDockPoint(isl);
        sea.boat.tx = clamp(dock.x + Math.cos(isl.dockAngle) * 14, 120, SEA_WIDTH - 120);
        sea.boat.ty = clamp(dock.y + Math.sin(isl.dockAngle) * 14, 120, SEA_HEIGHT - 120);
        return;
      }
    }

    // Tap directly on a Whale, Shark, Dolphin, or Sea Turtle to sail right over & play!
    const allCreatures = []
      .concat(sea.whales || [], sea.sharks || [], sea.dolphins || [], sea.turtles || []);
    for (let i = 0; i < allCreatures.length; i++) {
      const cr = allCreatures[i];
      if (Math.hypot(wx - cr.x, wy - cr.y) < 95) {
        if (cr.cooldown > 25) cr.cooldown = 25;
        if (cr.cheerCooldown > 25) cr.cheerCooldown = 25;
        sea.boat.tx = clamp(cr.x, 120, SEA_WIDTH - 120);
        sea.boat.ty = clamp(cr.y, 120, SEA_HEIGHT - 120);
        return;
      }
    }

    sea.boat.tx = clamp(wx, 120, SEA_WIDTH - 120);
    sea.boat.ty = clamp(wy, 120, SEA_HEIGHT - 120);
  }

  function setNavTarget(state, islandId) {
    if (!state || !state.sea) return;
    state.sea.navTargetId = islandId;
  }

  // ==================== UPDATE SIMULATION ====================
  function updateSea(state, keysDown, helpers) {
    if (!state || !state.sea) return null;
    const sea = state.sea;
    const boat = sea.boat;
    const h = helpers || {};

    const awardStars = typeof h.awardStars === "function" ? h.awardStars : null;
    const spawnBurst = typeof h.spawnBurst === "function" ? h.spawnBurst : null;
    const mochiSay = typeof h.mochiSay === "function" ? h.mochiSay : null;
    const playSfx = typeof h.playSfx === "function" ? h.playSfx : null;
    const landOnIsland = typeof h.landOnIsland === "function" ? h.landOnIsland : null;
    const triggerReact = (name, frames) => {
      if (typeof h.triggerMochiReaction === "function") {
        h.triggerMochiReaction(name, frames);
      } else if (state.mochi) {
        state.mochi.reaction = name;
        state.mochi.reactionTimer = frames;
      }
    };

    if (h.save && h.save.stamps) sea.stampsCache = h.save.stamps;
    const boatCfg = getBoatById(h.save && h.save.selectedBoat ? h.save.selectedBoat : "raft");
    sea.boatId = boatCfg.id;

    boat.bobPhase = (boat.bobPhase || 0) + 0.055;
    if (boat.paddleSfxCooldown > 0) boat.paddleSfxCooldown--;
    if (boat.boostTimer > 0) boat.boostTimer--;
    if (boat.startleTimer > 0) boat.startleTimer--;
    if (sea.autoDockCooldown > 0) sea.autoDockCooldown--;

    // Vertical Boat Physics (Whale Sky-Launch & Shark Startle Hop!)
    if ((boat.jumpZ || 0) > 0 || (boat.jumpVz || 0) !== 0) {
      const wasHigh = (boat.jumpZ || 0) > 38;
      boat.jumpZ = (boat.jumpZ || 0) + (boat.jumpVz || 0);
      const grav = boat.whaleRideId ? 0.44 : 0.62;
      boat.jumpVz = (boat.jumpVz || 0) - grav;
      if (boat.jumpZ > 195) {
        boat.jumpZ = 195;
        if (boat.jumpVz > 0) boat.jumpVz *= 0.35;
      }
      if (boat.jumpZ <= 0) {
        boat.jumpZ = 0;
        boat.jumpVz = 0;
        boat.whaleRideId = null;
        boat.tilt = 0;
        if (wasHigh) {
          if (playSfx) playSfx("splash");
          if (spawnBurst) spawnBurst(boat.x, boat.y + 8, 14, ["💦", "🫧", "✨"]);
        }
      } else {
        boat.tilt = Math.sin(boat.bobPhase * 2.4) * (boat.whaleRideId ? 0.22 : 0.14);
      }
    } else if (boat.startleTimer > 0) {
      boat.tilt = Math.sin(boat.startleTimer * 0.9) * 0.24;
    } else {
      boat.tilt = (boat.tilt || 0) * 0.85;
    }

    // 1. Directional Input (keyboard overrides tap target)
    let inputX = 0;
    let inputY = 0;
    if (isKeyActive(keysDown, ["ArrowLeft", "KeyA", "a", "A"])) inputX -= 1;
    if (isKeyActive(keysDown, ["ArrowRight", "KeyD", "d", "D"])) inputX += 1;
    if (isKeyActive(keysDown, ["ArrowUp", "KeyW", "w", "W"])) inputY -= 1;
    if (isKeyActive(keysDown, ["ArrowDown", "KeyS", "s", "S"])) inputY += 1;

    let wantMove = false;
    let dirX = 0;
    let dirY = 0;
    let distToTarget = 0;

    if (inputX !== 0 || inputY !== 0) {
      const len = Math.hypot(inputX, inputY) || 1;
      dirX = inputX / len;
      dirY = inputY / len;
      wantMove = true;
      boat.tx = clamp(boat.x + dirX * 90, 90, SEA_WIDTH - 90);
      boat.ty = clamp(boat.y + dirY * 90, 90, SEA_HEIGHT - 90);
      distToTarget = 90;
    } else {
      const dx = boat.tx - boat.x;
      const dy = boat.ty - boat.y;
      distToTarget = Math.hypot(dx, dy);
      if (distToTarget > 12) {
        dirX = dx / distToTarget;
        dirY = dy / distToTarget;
        wantMove = true;
      }
    }

    // 2. Ocean Current Boost Check
    let currentBoost = 1.0;
    let inCurrent = false;
    for (let i = 0; i < sea.currents.length; i++) {
      const cur = sea.currents[i];
      if (pointToSegmentDist(boat.x, boat.y, cur.x1, cur.y1, cur.x2, cur.y2) <= cur.width * 0.5) {
        currentBoost = Math.max(currentBoost, cur.speedBoost || 1.5);
        inCurrent = true;
        break;
      }
    }
    if (inCurrent && wantMove) {
      boat.boostTimer = 20;
      if (Math.random() < 0.28 && spawnBurst) {
        spawnBurst(boat.x - Math.cos(boat.angle) * 26, boat.y - Math.sin(boat.angle) * 26, 2, ["✨", "💦"]);
      }
    }

    // 3. Smooth Water Physics
    const maxSpeed = 5.6 * (boatCfg.speedMult || 1.0) * currentBoost;
    if (wantMove) {
      const arrivalScale = inputX === 0 && inputY === 0 && distToTarget < 70
        ? Math.max(0.35, distToTarget / 70)
        : 1.0;
      const targetVx = dirX * maxSpeed * arrivalScale;
      const targetVy = dirY * maxSpeed * arrivalScale;
      boat.vx += (targetVx - boat.vx) * 0.2;
      boat.vy += (targetVy - boat.vy) * 0.2;
      const targetAngle = Math.atan2(dirY, dirX);
      boat.angle = lerpAngle(boat.angle, targetAngle, 0.16);
      boat.moving = true;
    } else {
      boat.vx *= 0.86;
      boat.vy *= 0.86;
      if (Math.hypot(boat.vx, boat.vy) < 0.22) {
        boat.vx = 0;
        boat.vy = 0;
        boat.moving = false;
      } else {
        boat.moving = true;
      }
    }

    boat.x = clamp(boat.x + boat.vx, 90, SEA_WIDTH - 90);
    boat.y = clamp(boat.y + boat.vy, 90, SEA_HEIGHT - 90);

    // 4. Paddling Rhythm & V-Shaped White Wakes
    const speedMag = Math.hypot(boat.vx, boat.vy);
    if (boat.moving && speedMag > 0.5) {
      boat.paddlePhase += 0.16;
      if (boat.paddleSfxCooldown <= 0) {
        if (playSfx) playSfx("paddle");
        boat.paddleSfxCooldown = 28;
      }
      boat.wakeTimer++;
      if (boat.wakeTimer >= 3) {
        boat.wakeTimer = 0;
        const backX = boat.x - Math.cos(boat.angle) * 28;
        const backY = boat.y - Math.sin(boat.angle) * 28;
        const perpX = -Math.sin(boat.angle);
        const perpY = Math.cos(boat.angle);
        sea.wakes.push(
          {
            x: backX + perpX * 14,
            y: backY + perpY * 14,
            r: inCurrent ? 10 : 7,
            life: 1.0,
            color: inCurrent ? "#CFFAFE" : "#FFFFFF"
          },
          {
            x: backX - perpX * 14,
            y: backY - perpY * 14,
            r: inCurrent ? 10 : 7,
            life: 1.0,
            color: inCurrent ? "#CFFAFE" : "#FFFFFF"
          }
        );
        if (sea.wakes.length > 80) {
          sea.wakes.splice(0, sea.wakes.length - 80);
        }
      }
    }

    for (let i = sea.wakes.length - 1; i >= 0; i--) {
      const wk = sea.wakes[i];
      wk.life -= 0.025;
      wk.r += 0.32;
      if (wk.life <= 0) sea.wakes.splice(i, 1);
    }

    // 5. Floating Pickups (with immersive voice lines!)
    for (let i = 0; i < sea.pickups.length; i++) {
      const p = sea.pickups[i];
      p.phase += 0.04;
      if (p.collected) {
        p.respawnTimer--;
        if (p.respawnTimer <= 0) {
          p.collected = false;
          p.respawnTimer = 0;
        }
        continue;
      }
      if (Math.hypot(boat.x - p.x, boat.y - p.y) < 70) {
        p.collected = true;
        p.respawnTimer = 600;
        if (p.kind === "bottle") {
          if (awardStars) awardStars(3, p.x, p.y);
          if (mochiSay) mochiSay("🍾 Message bottle! +3 ⭐", "sea_pickup_bottle", "Ooh! A message bottle! Lucky surprise!");
          if (playSfx) playSfx("sparkle");
          if (spawnBurst) spawnBurst(p.x, p.y, 14, ["🍾", "⭐", "✨"]);
        } else if (p.kind === "barrel") {
          if (awardStars) awardStars(2, p.x, p.y);
          if (mochiSay) mochiSay("🛢️ Sea barrel! +2 ⭐", "sea_pickup_barrel", "Surprise sea barrel! Treasure inside!");
          if (playSfx) playSfx("sparkle");
          if (spawnBurst) spawnBurst(p.x, p.y, 12, ["⭐", "✨", "💦"]);
        } else if (p.kind === "starfish") {
          if (awardStars) awardStars(1, p.x, p.y);
          if (mochiSay) mochiSay("⭐ Starfish! +1 ⭐", "sea_pickup_starfish", "Pretty starfish! Twinkle, twinkle!");
          if (playSfx) playSfx("pop");
          if (spawnBurst) spawnBurst(p.x, p.y, 10, ["⭐", "🫧"]);
        } else {
          if (awardStars) awardStars(1, p.x, p.y);
          if (mochiSay) mochiSay("🐚 Pretty shell! +1 ⭐", "sea_pickup_shell", "Shiny seashell! Listen to the ocean!");
          if (playSfx) playSfx("pop");
          if (spawnBurst) spawnBurst(p.x, p.y, 10, ["🐚", "✨"]);
        }
      }
    }

    // 6. Playful Jumping Dolphins (double-flip escort + speed boost + voice!)
    for (let i = 0; i < sea.dolphins.length; i++) {
      const d = sea.dolphins[i];
      if (d.cheerCooldown > 0) d.cheerCooldown--;
      d.angle += d.speed;
      d.x = d.homeX + Math.cos(d.angle) * 145;
      d.y = d.homeY + Math.sin(d.angle * 0.9) * 105;
      if (d.jumpPhase > 0) {
        d.jumpPhase += 0.048;
        if (d.jumpPhase >= 1) {
          if ((d.jumpCount || 0) > 1) {
            d.jumpCount--;
            d.jumpPhase = 0.02;
            if (playSfx) playSfx("splash");
            if (spawnBurst) spawnBurst(d.x, d.y, 8, ["💦", "🌈"]);
          } else {
            d.jumpPhase = 0;
            d.jumpCount = 0;
          }
        }
      }
      if (d.cheerCooldown <= 0 && Math.hypot(boat.x - d.x, boat.y - d.y) < 230) {
        d.jumpPhase = 0.02;
        d.jumpCount = 2;
        d.cheerCooldown = 300;
        boat.boostTimer = Math.max(boat.boostTimer, 50);
        triggerReact("giggle", 80);
        if (playSfx) playSfx("dolphin");
        if (spawnBurst) spawnBurst(d.x, d.y - 24, 14, ["🐬", "💖", "🌈", "✨"]);
        if (awardStars) awardStars(1, d.x, d.y - 10);
        if (mochiSay) mochiSay("🐬 Jumping dolphin! Splash!", "sea_dolphin_hi", "Yay! Look at the jumping dolphin! Splash!");
      }
    }

    // 6.5 Friendly Sea Turtles (flipper wave + cozy turbo boost + voice!)
    for (let i = 0; i < (sea.turtles || []).length; i++) {
      const t = sea.turtles[i];
      if (t.cooldown > 0) t.cooldown--;
      if (t.waveTimer > 0) t.waveTimer--;
      t.angle += 0.008;
      t.x = t.homeX + Math.cos(t.angle) * 120;
      t.y = t.homeY + Math.sin(t.angle * 0.85) * 95;
      if (t.cooldown <= 0 && Math.hypot(boat.x - t.x, boat.y - t.y) < 165) {
        t.cooldown = 340;
        t.waveTimer = 95;
        boat.boostTimer = Math.max(boat.boostTimer, 60);
        triggerReact("giggle", 75);
        if (playSfx) playSfx("turtle_pop");
        if (awardStars) awardStars(2, t.x, t.y - 12);
        if (spawnBurst) spawnBurst(t.x, t.y - 12, 14, ["🐢", "🫧", "⭐", "✨"]);
        if (mochiSay) mochiSay("🐢 Hi, little sea turtle!", "sea_turtle_hi", "Hi, little sea turtle! Swim, swim, swim!");
      }
    }

    // 7. Swim-Under & Sky-Launch Friendly Whales!
    for (let i = 0; i < (sea.whales || []).length; i++) {
      const w = sea.whales[i];
      w.phase = (w.phase || 0) + 0.025;
      if (w.cooldown > 0) w.cooldown--;

      if (w.state === "diving_under") {
        // Swim directly underneath Mochi's boat with rising bubbles!
        w.stateTimer--;
        const dx = boat.x - w.x;
        const dy = boat.y - w.y;
        w.heading = Math.atan2(dy, dx);
        w.x += dx * 0.16;
        w.y += dy * 0.16;
        if (w.stateTimer % 8 === 0 && spawnBurst) {
          spawnBurst(w.x + (Math.random() * 44 - 22), w.y + (Math.random() * 24 - 12), 2, ["🫧", "💦"]);
        }
        if (w.stateTimer <= 0) {
          // WHOOSH!! Surface right under the boat & spout Mochi sky-high!
          w.state = "spouting_launch";
          w.stateTimer = 96;
          w.spoutTimer = 96;
          w.spoutHeight = 20;
          w.x = boat.x;
          w.y = boat.y + 8;
          boat.jumpVz = 17.5;
          boat.jumpZ = Math.max(boat.jumpZ || 0, 18);
          boat.whaleRideId = w.id;
          triggerReact("star_love", 115);
          if (playSfx) playSfx("whale_launch");
          if (awardStars) awardStars(3, boat.x, boat.y - 75);
          if (spawnBurst) spawnBurst(boat.x, boat.y - 65, 22, ["💦", "⭐", "🌈", "🐋", "✨"]);
          if (mochiSay) mochiSay("🐋 Wheee! So high! Thank you, whale!", "sea_whale_launch", "Wheee! So high! Thank you, big whale!");
        }
      } else if (w.state === "spouting_launch") {
        w.stateTimer--;
        w.spoutTimer = w.stateTimer;
        // Keep whale positioned gently under the soaring boat while spouting!
        w.x += (boat.x - w.x) * 0.18;
        w.y += ((boat.y + 8) - w.y) * 0.18;
        if (w.stateTimer > 62) {
          // Rising roaring water column lifts Mochi smoothly high into the sky!
          w.spoutHeight = Math.min(185, (w.spoutHeight || 20) + 12);
          if (boat.whaleRideId === w.id && boat.jumpVz < 4.5 && boat.jumpZ < 170) {
            boat.jumpVz += 0.52;
          }
        } else {
          w.spoutHeight = Math.max(0, (w.spoutHeight || 0) - 3.2);
        }
        if (w.stateTimer % 10 === 0 && spawnBurst) {
          spawnBurst(w.x, w.y - Math.min(150, w.spoutHeight), 4, ["💦", "✨", "⭐"]);
        }
        if (w.stateTimer <= 0) {
          w.state = "cruising";
          w.cooldown = 360;
          w.spoutHeight = 0;
          w.spoutTimer = 0;
          if (boat.whaleRideId === w.id) boat.whaleRideId = null;
        }
      } else {
        // Gentle patrol loop across open waters
        const prevX = w.x;
        const prevY = w.y;
        w.patrolAngle = (w.patrolAngle || 0) + 0.0065;
        const tx = (w.homeX || w.x) + Math.cos(w.patrolAngle) * 165;
        const ty = (w.homeY || w.y) + Math.sin(w.patrolAngle * 0.8) * 115;
        w.x += (tx - w.x) * 0.05;
        w.y += (ty - w.y) * 0.05;
        if (Math.hypot(w.x - prevX, w.y - prevY) > 0.1) {
          w.heading = Math.atan2(w.y - prevY, w.x - prevX);
        }
        if (w.cooldown <= 0 && !boat.whaleRideId && Math.hypot(boat.x - w.x, boat.y - w.y) < 225) {
          w.state = "diving_under";
          w.stateTimer = 46;
          if (playSfx) playSfx("whale_dive");
          if (spawnBurst) spawnBurst(w.x, w.y, 12, ["💦", "🫧"]);
          if (mochiSay) mochiSay("🐋 Ooh! Whale under my boat!", "sea_whale_under", "Ooh! Big whale under my boat! Hold on!");
        }
      }
    }

    // 7.5 Playful Peekaboo Sharks (suddenly jump out to startle Mochi while boating!)
    for (let i = 0; i < (sea.sharks || []).length; i++) {
      const sh = sea.sharks[i];
      if (sh.cooldown > 0) sh.cooldown--;

      if (sh.state === "stalking") {
        // Fin darts cheekily toward Mochi's boat with "dun-dun!" bubbles!
        sh.stateTimer--;
        const sideAng = boat.angle + (i % 2 === 0 ? Math.PI * 0.55 : -Math.PI * 0.55);
        const goalX = boat.x + Math.cos(sideAng) * 78;
        const goalY = boat.y + Math.sin(sideAng) * 78;
        const dx = goalX - sh.x;
        const dy = goalY - sh.y;
        sh.heading = Math.atan2(dy, dx);
        sh.x += dx * 0.12;
        sh.y += dy * 0.12;
        if (sh.stateTimer % 7 === 0 && spawnBurst) {
          spawnBurst(sh.x, sh.y, 2, ["💦", "🫧"]);
        }
        if (sh.stateTimer <= 0) {
          // BOO!! Sudden Peekaboo Shark Leap right beside Mochi's boat!
          sh.state = "leaping";
          sh.stateTimer = 64;
          sh.leapStartX = sh.x;
          sh.leapStartY = sh.y;
          const jumpDir = Math.atan2(boat.y - sh.y, boat.x - sh.x);
          sh.heading = jumpDir;
          sh.leapTargetX = clamp(boat.x + Math.cos(jumpDir) * 95, 130, SEA_WIDTH - 130);
          sh.leapTargetY = clamp(boat.y + Math.sin(jumpDir) * 95, 130, SEA_HEIGHT - 130);
          sh.leapZ = 0;

          // Startle Mochi & the Boat (comical hop + surprised eyes + giggles!)
          if (!boat.whaleRideId) {
            boat.jumpVz = Math.max(boat.jumpVz || 0, 10.8);
            boat.jumpZ = Math.max(boat.jumpZ || 0, 6);
          }
          boat.startleTimer = 48;
          triggerReact("surprised", 95);
          if (playSfx) playSfx("shark_jump");
          if (awardStars) awardStars(2, boat.x, boat.y - 38);
          if (spawnBurst) spawnBurst(boat.x, boat.y - 34, 18, ["🦈", "💦", "❗", "😆", "⭐"]);
          if (mochiSay) mochiSay("🦈 Whoa! Peekaboo shark! Haha!", "sea_shark_boo", "Whoa! Peekaboo shark! Haha, you scared me!");
        }
      } else if (sh.state === "leaping") {
        sh.stateTimer--;
        const t = 1 - sh.stateTimer / 64;
        sh.x = sh.leapStartX + (sh.leapTargetX - sh.leapStartX) * t;
        sh.y = sh.leapStartY + (sh.leapTargetY - sh.leapStartY) * t;
        sh.leapZ = Math.sin(t * Math.PI) * 118;
        if (sh.stateTimer === 32 && spawnBurst) {
          spawnBurst(sh.x, sh.y - sh.leapZ, 6, ["💦", "✨"]);
        }
        if (sh.stateTimer <= 0) {
          sh.state = "cruising";
          sh.leapZ = 0;
          sh.cooldown = 340;
          if (playSfx) playSfx("splash");
          if (spawnBurst) spawnBurst(sh.x, sh.y, 10, ["💦", "🫧"]);
        }
      } else {
        // Shark fin patrols open water lanes
        const prevX = sh.x;
        const prevY = sh.y;
        sh.patrolAngle = (sh.patrolAngle || 0) + 0.013;
        const tx = (sh.homeX || sh.x) + Math.cos(sh.patrolAngle) * 185;
        const ty = (sh.homeY || sh.y) + Math.sin(sh.patrolAngle * 1.15) * 130;
        sh.x += (tx - sh.x) * 0.06;
        sh.y += (ty - sh.y) * 0.06;
        if (Math.hypot(sh.x - prevX, sh.y - prevY) > 0.1) {
          sh.heading = Math.atan2(sh.y - prevY, sh.x - prevX);
        }
        if (sh.cooldown <= 0 && !boat.whaleRideId && (boat.jumpZ || 0) < 15 && Math.hypot(boat.x - sh.x, boat.y - sh.y) < 245) {
          sh.state = "stalking";
          sh.stateTimer = 34;
          if (playSfx) playSfx("shark_stalk");
          if (spawnBurst) spawnBurst(sh.x, sh.y, 6, ["💦", "🫧"]);
        }
      }
    }

    // 8. Bouncy Bubble Reefs & Whirlpools (gentle bounce, playful voice, never traps or hurts!)
    for (let i = 0; i < sea.hazards.length; i++) {
      const hz = sea.hazards[i];
      hz.phase += hz.kind === "whirlpool" ? 0.055 : 0.035;
      if (hz.bounceCooldown > 0) hz.bounceCooldown--;
      if (hz.voiceCooldown > 0) hz.voiceCooldown--;
      const dx = boat.x - hz.x;
      const dy = boat.y - hz.y;
      const dist = Math.hypot(dx, dy);
      const minR = hz.r + 32;
      if (dist < minR && (boat.jumpZ || 0) < 28) {
        const nx = dist > 0.01 ? dx / dist : 1;
        const ny = dist > 0.01 ? dy / dist : 0;
        boat.x = clamp(hz.x + nx * (minR + 8), 90, SEA_WIDTH - 90);
        boat.y = clamp(hz.y + ny * (minR + 8), 90, SEA_HEIGHT - 90);
        boat.vx = nx * 5.8;
        boat.vy = ny * 5.8;
        if (hz.bounceCooldown <= 0) {
          hz.bounceCooldown = 28;
          if (hz.kind === "whirlpool") {
            boat.angle += Math.PI * 0.65;
            triggerReact("giggle", 60);
            if (playSfx) playSfx("boing");
            if (spawnBurst) spawnBurst(hz.x + nx * hz.r, hz.y + ny * hz.r, 12, ["🌀", "🫧", "✨"]);
            if ((hz.voiceCooldown || 0) <= 0 && mochiSay) {
              hz.voiceCooldown = 260;
              mochiSay("🌀 Wheee! Spinny whirlpool!", "sea_whirlpool_spin", "Wheee! Spinny bubbly whirlpool!");
            }
          } else {
            boat.jumpVz = Math.max(boat.jumpVz || 0, 7.5);
            triggerReact("giggle", 55);
            if (playSfx) playSfx("boing");
            if (spawnBurst) spawnBurst(hz.x + nx * hz.r, hz.y + ny * hz.r, 12, ["🫧", "✨"]);
            if ((hz.voiceCooldown || 0) <= 0 && mochiSay) {
              hz.voiceCooldown = 260;
              mochiSay("🫧 Boing! Bouncy bubble reef!", "sea_reef_boing", "Boing! Bouncy bubble reef! Hehe!");
            }
          }
        }
      }
    }

    // 9. Island Boundary Collision & Dock Proximity / Auto-Dock
    const islands = getIslandsList();
    let bestDock = null;
    let bestDockDist = Infinity;

    for (let i = 0; i < islands.length; i++) {
      const isl = islands[i];
      const dx = boat.x - isl.seaX;
      const dy = boat.y - isl.seaY;
      const distCenter = Math.hypot(dx, dy);
      const minDist = isl.seaR + 32;

      if (distCenter < minDist) {
        const nx = distCenter > 0.01 ? dx / distCenter : Math.cos(isl.dockAngle);
        const ny = distCenter > 0.01 ? dy / distCenter : Math.sin(isl.dockAngle);
        boat.x = isl.seaX + nx * minDist;
        boat.y = isl.seaY + ny * minDist;
        const vn = boat.vx * nx + boat.vy * ny;
        if (vn < 0) {
          boat.vx -= vn * nx * 1.1;
          boat.vy -= vn * ny * 1.1;
        }
      }

      const dock = getIslandDockPoint(isl);
      const dockDist = Math.hypot(boat.x - dock.x, boat.y - dock.y);
      const rimDist = distCenter - isl.seaR;

      // Auto-dock when sailing smoothly into the dock ring
      if (sea.autoDockCooldown <= 0 && dockDist < 56) {
        const toDockX = dock.x - boat.x;
        const toDockY = dock.y - boat.y;
        const movingToward =
          (boat.moving && (boat.vx * toDockX + boat.vy * toDockY > -1.0)) ||
          Math.hypot(boat.tx - dock.x, boat.ty - dock.y) < 120 ||
          sea.navTargetId === isl.id;
        if (movingToward && landOnIsland) {
          sea.nearIslandId = isl.id;
          landOnIsland(isl.id);
          return null;
        }
      }

      if ((dockDist < 130 || rimDist < 72) && dockDist < bestDockDist) {
        bestDockDist = dockDist;
        bestDock = { isl, dock };
      }
    }

    // 10. Smooth Camera Follow
    if (state.cam) {
      state.cam.x += (boat.x - state.cam.x) * 0.14;
      state.cam.y += (boat.y - state.cam.y) * 0.14;
    }

    if (bestDock) {
      sea.nearIslandId = bestDock.isl.id;
      return {
        type: "sea_land",
        islandId: bestDock.isl.id,
        icon: "⚓",
        label: "Land: " + bestDock.isl.shortTitle,
        x: bestDock.dock.x,
        y: bestDock.dock.y
      };
    }

    sea.nearIslandId = null;
    return null;
  }

  // ==================== DRAWING HELPERS ====================
  function drawWoodenPier(ctx, isl, dock, isNear, isTarget, timeMs) {
    const a = isl.dockAngle;
    ctx.save();
    ctx.translate(isl.seaX, isl.seaY);
    ctx.rotate(a);

    const pierStart = isl.seaR - 26;
    const pierLen = 58;
    // Pier shadow
    ctx.fillStyle = "rgba(15, 65, 95, 0.25)";
    ctx.beginPath();
    ctx.roundRect(pierStart, -20, pierLen, 46, 8);
    ctx.fill();

    // Wooden planks
    ctx.fillStyle = "#B47A44";
    ctx.strokeStyle = "#6B4226";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(pierStart, -22, pierLen, 44, 6);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#7C4D2A";
    ctx.lineWidth = 2;
    for (let px = pierStart + 10; px < pierStart + pierLen - 4; px += 12) {
      ctx.beginPath();
      ctx.moveTo(px, -20);
      ctx.lineTo(px, 20);
      ctx.stroke();
    }

    // Mooring posts
    ctx.fillStyle = "#D69E66";
    ctx.strokeStyle = "#5C381F";
    ctx.lineWidth = 2;
    const postX = pierStart + pierLen - 6;
    ctx.beginPath(); ctx.arc(postX, -20, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(postX, 20, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();

    // Pulsing cyan-gold docking halo
    const pulse = 0.5 + 0.5 * Math.sin(timeMs * 0.0055);
    const ringR = (isNear ? 48 : isTarget ? 44 : 36) + pulse * 10;
    ctx.save();
    ctx.translate(dock.x, dock.y);
    ctx.fillStyle = isNear
      ? `rgba(253, 224, 71, ${0.26 + pulse * 0.14})`
      : `rgba(103, 232, 249, ${0.18 + pulse * 0.12})`;
    ctx.beginPath();
    ctx.arc(0, 0, ringR, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = isNear ? "#FDE047" : isTarget ? "#FACC15" : "#67E8F9";
    ctx.lineWidth = isNear ? 5 : 3.5;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, ringR, timeMs * 0.001, timeMs * 0.001 + Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = "22px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("⚓", 0, -2);
    ctx.restore();
  }

  function drawOrganicBlob(ctx, r, seed, wobble) {
    const steps = 42;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const th = (Math.PI * 2 * i) / steps;
      const rad = r + Math.sin(th * 5 + seed) * wobble + Math.cos(th * 3 - seed * 1.4) * (wobble * 0.65);
      const px = Math.cos(th) * rad;
      const py = Math.sin(th) * rad * 0.94;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawMiniatureIsland(ctx, isl, sea, timeMs, stampsObj) {
    const dock = getIslandDockPoint(isl);
    const isNear = sea.nearIslandId === isl.id;
    const isTarget = sea.navTargetId === isl.id;
    const pal = isl.palette || {};
    const r = isl.seaR;

    // Shallow turquoise water halo
    const foamPulse = Math.sin(timeMs * 0.0025 + isl.seaX * 0.01) * 6;
    ctx.save();
    ctx.translate(isl.seaX, isl.seaY);

    ctx.fillStyle = "rgba(103, 232, 249, 0.28)";
    drawOrganicBlob(ctx, r + 42 + foamPulse, isl.seaX * 0.003, 12);
    ctx.fill();

    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    drawOrganicBlob(ctx, r + 14 + foamPulse * 0.5, isl.seaX * 0.003, 10);
    ctx.fill();

    // Sand / shore base
    ctx.fillStyle = pal.sand || "#FFE59E";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
    ctx.lineWidth = 4;
    drawOrganicBlob(ctx, r, isl.seaX * 0.003, 10);
    ctx.fill();
    ctx.stroke();

    // Main biome landmass
    ctx.fillStyle = pal.ground || "#84D96C";
    drawOrganicBlob(ctx, r - 28, isl.seaX * 0.003 + 0.5, 9);
    ctx.fill();

    // Secondary accent patch
    ctx.fillStyle = pal.groundAlt || "#72CC5D";
    ctx.beginPath();
    ctx.ellipse(-r * 0.2, -r * 0.12, r * 0.44, r * 0.34, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // === Unique Miniature Landmarks per Island ===
    if (isl.id === "mainland") {
      // Cozy meadow trees
      const trees = [[-110, -55], [-135, 35], [-55, -120], [115, -70], [125, 45]];
      trees.forEach(([tx, ty]) => {
        ctx.fillStyle = "#92400E";
        ctx.fillRect(tx - 4, ty, 8, 16);
        ctx.fillStyle = "#22C55E";
        ctx.beginPath(); ctx.arc(tx, ty - 8, 22, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#4ADE80";
        ctx.beginPath(); ctx.arc(tx - 5, ty - 14, 12, 0, Math.PI * 2); ctx.fill();
      });
      // Red-roof cozy cottage
      ctx.fillStyle = "#FEF3C7";
      ctx.strokeStyle = "#78350F";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-56, -24, 92, 62, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#FB7185";
      ctx.beginPath();
      ctx.moveTo(-68, -20); ctx.lineTo(-10, -76); ctx.lineTo(48, -20); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#B45309";
      ctx.beginPath(); ctx.roundRect(-24, 6, 28, 32, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#BAE6FD";
      ctx.beginPath(); ctx.roundRect(12, 4, 16, 16, 3); ctx.fill(); ctx.stroke();

      // Lighthouse
      ctx.save();
      ctx.translate(78, 16);
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-16, 48); ctx.lineTo(-10, -34); ctx.lineTo(10, -34); ctx.lineTo(16, 48); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#EF4444";
      ctx.fillRect(-13, -10, 26, 16);
      ctx.fillRect(-15, 22, 30, 14);
      ctx.fillStyle = "#FDE047";
      ctx.beginPath(); ctx.arc(0, -40, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#EF4444";
      ctx.beginPath(); ctx.moveTo(-12, -48); ctx.lineTo(0, -64); ctx.lineTo(12, -48); ctx.closePath(); ctx.fill();
      // Rotating light beam
      const beamA = timeMs * 0.0014;
      ctx.save();
      ctx.translate(0, -40);
      ctx.rotate(beamA);
      ctx.fillStyle = "rgba(254, 240, 138, 0.25)";
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(115, -24); ctx.lineTo(115, 24); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.restore();
    } else if (isl.id === "volcano") {
      // Dark rocky volcano cone
      ctx.fillStyle = "#524457";
      ctx.strokeStyle = "#2E2433";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-110, 56); ctx.quadraticCurveTo(-50, -35, -34, -95);
      ctx.lineTo(34, -95); ctx.quadraticCurveTo(50, -35, 110, 56);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Lava streams
      ctx.strokeStyle = "#FB923C";
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-10, -82); ctx.quadraticCurveTo(-24, -22, -42, 36); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(12, -80); ctx.quadraticCurveTo(32, -32, 48, 22); ctx.stroke();

      // Glowing magma crater
      const glow = 0.75 + 0.25 * Math.sin(timeMs * 0.006);
      ctx.fillStyle = `rgba(251, 146, 60, ${glow})`;
      ctx.beginPath(); ctx.ellipse(0, -92, 36, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#FEF08A";
      ctx.beginPath(); ctx.ellipse(0, -92, 20, 7, 0, 0, Math.PI * 2); ctx.fill();

      // Animated smoke rings
      for (let s = 0; s < 3; s++) {
        const sp = ((timeMs * 0.0005 + s * 0.33) % 1);
        ctx.fillStyle = `rgba(241, 245, 249, ${(1 - sp) * 0.55})`;
        ctx.beginPath();
        ctx.arc(Math.sin(sp * 5 + s) * 14, -108 - sp * 70, 14 + sp * 18, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3 glowing crystals (Red, Blue, Yellow)
      const crystals = [
        { x: -82, y: 12, c: "#EF4444", hi: "#FCA5A5" },
        { x: 0,   y: 78, c: "#38BDF8", hi: "#BAE6FD" },
        { x: 86,  y: 8,  c: "#FACC15", hi: "#FEF08A" }
      ];
      crystals.forEach((cr) => {
        ctx.fillStyle = cr.c;
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cr.x, cr.y - 34);
        ctx.lineTo(cr.x + 15, cr.y - 6);
        ctx.lineTo(cr.x + 8, cr.y + 14);
        ctx.lineTo(cr.x - 8, cr.y + 14);
        ctx.lineTo(cr.x - 15, cr.y - 6);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = cr.hi;
        ctx.beginPath();
        ctx.moveTo(cr.x, cr.y - 28); ctx.lineTo(cr.x + 7, cr.y - 8); ctx.lineTo(cr.x, cr.y + 6); ctx.closePath();
        ctx.fill();
      });
    } else if (isl.id === "candy") {
      // Strawberry river stripe
      ctx.strokeStyle = "#FDA4AF";
      ctx.lineWidth = 30;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-145, 50);
      ctx.bezierCurveTo(-55, -20, 40, 75, 145, -18);
      ctx.stroke();
      ctx.strokeStyle = "#FFF1F2";
      ctx.lineWidth = 6;
      ctx.setLineDash([14, 16]);
      ctx.beginPath();
      ctx.moveTo(-140, 50);
      ctx.bezierCurveTo(-55, -20, 40, 75, 140, -18);
      ctx.stroke();
      ctx.setLineDash([]);

      // Gingerbread bakery house
      ctx.fillStyle = "#B45309";
      ctx.strokeStyle = "#78350F";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-58, -32, 96, 62, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#F472B6";
      ctx.beginPath();
      ctx.moveTo(-70, -28); ctx.lineTo(-10, -84); ctx.lineTo(50, -28); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // White icing drips
      ctx.fillStyle = "#FFFFFF";
      for (let ix = -56; ix <= 36; ix += 18) {
        ctx.beginPath(); ctx.arc(ix, -27, 8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = "#FDE047";
      ctx.beginPath(); ctx.roundRect(-24, 0, 26, 30, 8); ctx.fill();

      // Giant swirl lollipop
      ctx.save();
      ctx.translate(78, -22);
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 62); ctx.stroke();
      ctx.fillStyle = "#EC4899";
      ctx.beginPath(); ctx.arc(0, -10, 32, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, -10, 20, 0, Math.PI * 1.6); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -10, 9, 0.8, Math.PI * 2.2); ctx.stroke();
      ctx.restore();

      // Sprinkles / candy drops
      const candies = [[-105, -20, "#34D399"], [-90, 85, "#F472B6"], [95, 72, "#FBBF24"]];
      candies.forEach(([cx, cy, cc]) => {
        ctx.fillStyle = cc;
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(cx, cy, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
    } else if (isl.id === "glacier") {
      // Shimmering aurora ribbons behind the island crest
      ctx.save();
      const shift = Math.sin(timeMs * 0.002) * 14;
      const aurGrad = ctx.createLinearGradient(-120, -140, 120, -80);
      aurGrad.addColorStop(0, "rgba(52, 211, 153, 0.0)");
      aurGrad.addColorStop(0.3, "rgba(52, 211, 153, 0.65)");
      aurGrad.addColorStop(0.65, "rgba(56, 189, 248, 0.7)");
      aurGrad.addColorStop(1, "rgba(167, 139, 250, 0.0)");
      ctx.strokeStyle = aurGrad;
      ctx.lineWidth = 22;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-125, -92);
      ctx.bezierCurveTo(-45, -145 + shift, 45, -155 - shift, 125, -96);
      ctx.stroke();
      ctx.restore();

      // Snow igloo
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = "#93C5FD";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(-18, 12, 48, Math.PI, 0, false); ctx.lineTo(30, 18); ctx.lineTo(-66, 18); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#38BDF8";
      ctx.beginPath(); ctx.arc(-18, 18, 16, Math.PI, 0, false); ctx.fill();

      // Crystal pine trees
      const pines = [[-96, 18], [76, -12], [98, 38], [32, -62]];
      pines.forEach(([px, py]) => {
        ctx.fillStyle = "#7DD3FC";
        ctx.strokeStyle = "#0284C7";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(px, py - 46); ctx.lineTo(px + 20, py + 4); ctx.lineTo(px - 20, py + 4); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#E0F2FE";
        ctx.beginPath(); ctx.moveTo(px, py - 46); ctx.lineTo(px + 10, py - 22); ctx.lineTo(px - 10, py - 22); ctx.closePath(); ctx.fill();
      });

      // Tiny curling ice patch
      ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
      ctx.beginPath(); ctx.ellipse(-28, 86, 48, 22, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(-28, 86, 26, 12, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (isl.id === "pirate") {
      // Stranded tilted wooden pirate ship
      ctx.save();
      ctx.translate(10, -14);
      ctx.rotate(-0.14);
      ctx.fillStyle = "#92400E";
      ctx.strokeStyle = "#451A03";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-78, 0); ctx.lineTo(78, 0); ctx.lineTo(54, 42); ctx.lineTo(-60, 42); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Mast & sail
      ctx.fillStyle = "#78350F";
      ctx.fillRect(-5, -82, 10, 84);
      ctx.fillStyle = "#FEF3C7";
      ctx.strokeStyle = "#92400E";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(5, -72); ctx.quadraticCurveTo(54, -46, 5, -14); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Pirate flag
      ctx.fillStyle = "#1E1B4B";
      ctx.fillRect(-34, -84, 30, 18);
      ctx.fillStyle = "#FACC15";
      ctx.font = "12px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("★", -19, -74);
      ctx.restore();

      // Palm tree
      ctx.strokeStyle = "#B45309";
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-104, 44); ctx.quadraticCurveTo(-92, -4, -76, -34); ctx.stroke();
      ctx.fillStyle = "#16A34A";
      for (let f = 0; f < 5; f++) {
        const fa = -Math.PI * 0.9 + f * 0.65;
        ctx.beginPath();
        ctx.ellipse(-76 + Math.cos(fa) * 22, -34 + Math.sin(fa) * 14, 24, 9, fa, 0, Math.PI * 2);
        ctx.fill();
      }

      // Glowing bioluminescent mushrooms
      const shrooms = [[-70, 68, "#C084FC"], [-34, 88, "#34D399"], [96, 36, "#F472B6"]];
      const glowPulse = 0.5 + 0.5 * Math.sin(timeMs * 0.006);
      shrooms.forEach(([sx, sy, sc]) => {
        ctx.fillStyle = sc;
        ctx.globalAlpha = 0.25 + glowPulse * 0.2;
        ctx.beginPath(); ctx.arc(sx, sy - 6, 20, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#FEF3C7";
        ctx.fillRect(sx - 4, sy - 4, 8, 12);
        ctx.fillStyle = sc;
        ctx.beginPath(); ctx.arc(sx, sy - 6, 12, Math.PI, 0, false); ctx.fill();
      });
    } else if (isl.id === "funfair") {
      // Pastel carnival plaza oval
      ctx.fillStyle = "#FFF5DC";
      ctx.strokeStyle = "#FDBA74";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 12, 118, 74, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Rotating miniature Ferris Wheel at top-right!
      ctx.save();
      ctx.translate(48, -42);
      ctx.strokeStyle = "#0284C7";
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-28, 56); ctx.moveTo(0, 0); ctx.lineTo(28, 56); ctx.stroke();
      const fwAng = timeMs * 0.0012;
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.stroke();
      const cabCols = ["#FB7185", "#FACC15", "#34D399", "#38BDF8", "#A78BFA", "#FB923C"];
      for (let c = 0; c < 6; c++) {
        const ca = fwAng + (Math.PI * 2 * c) / 6;
        const cx = Math.cos(ca) * 44;
        const cy = Math.sin(ca) * 44;
        ctx.strokeStyle = "#BAE6FD";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(cx, cy); ctx.stroke();
        ctx.fillStyle = cabCols[c];
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = "#FACC15";
      ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Striped Carousel Tent on left-center!
      ctx.save();
      ctx.translate(-34, 16);
      ctx.fillStyle = "#FEF3C7";
      ctx.strokeStyle = "#B45309";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-42, -16, 84, 38, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#FB7185";
      ctx.strokeStyle = "#9F1239";
      ctx.beginPath(); ctx.moveTo(-50, -14); ctx.lineTo(0, -64); ctx.lineTo(50, -14); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath(); ctx.moveTo(-18, -14); ctx.lineTo(0, -64); ctx.lineTo(18, -14); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#FACC15";
      ctx.beginPath(); ctx.arc(0, -66, 6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Miniature Rainbow Slide on bottom-left!
      ctx.save();
      ctx.translate(-98, 42);
      ctx.strokeStyle = "#FB7185"; ctx.lineWidth = 8; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-18, -22); ctx.quadraticCurveTo(2, 6, 26, 18); ctx.stroke();
      ctx.strokeStyle = "#FACC15"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-18, -20); ctx.quadraticCurveTo(2, 8, 26, 20); ctx.stroke();
      ctx.restore();

      // Floating festive balloons!
      const bals = [[-96, -44, "#FB7185"], [-82, -56, "#FACC15"], [92, 34, "#38BDF8"], [104, 24, "#A78BFA"]];
      bals.forEach(([bx, by, bc], bi) => {
        const bob = Math.sin(timeMs * 0.005 + bi) * 5;
        ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(bx, by + 12 + bob); ctx.lineTo(bx, by + 30); ctx.stroke();
        ctx.fillStyle = bc; ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(bx, by + bob, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
    }

    ctx.restore();

    // Wooden Pier & Docking Ring (world coordinates)
    drawWoodenPier(ctx, isl, dock, isNear, isTarget, timeMs);

    // Island Nameplate Pill & Stamp Badge below island
    const labelY = isl.seaY + r + 52;
    const titleStr = `${isl.icon} ${isl.shortTitle}`;
    ctx.save();
    ctx.font = "900 28px system-ui, -apple-system, sans-serif";
    const textW = ctx.measureText(titleStr).width;
    const pillW = textW + 40;
    const pillH = 48;

    ctx.fillStyle = "rgba(15, 23, 42, 0.22)";
    ctx.beginPath();
    ctx.roundRect(isl.seaX - pillW / 2, labelY - pillH / 2 + 4, pillW, pillH, 24);
    ctx.fill();

    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = isTarget ? "#FACC15" : (pal.accent || "#38BDF8");
    ctx.lineWidth = isTarget ? 5 : 4;
    ctx.beginPath();
    ctx.roundRect(isl.seaX - pillW / 2, labelY - pillH / 2, pillW, pillH, 24);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#1E293B";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(titleStr, isl.seaX, labelY + 1);

    // Stamp progress badge for featured islands
    if (Array.isArray(isl.stamps) && isl.stamps.length > 0) {
      const done = countIslandStamps(isl, stampsObj);
      const total = isl.stamps.length;
      const badgeStr = `🏅 ${done}/${total}`;
      ctx.font = "800 22px system-ui, -apple-system, sans-serif";
      const bw = ctx.measureText(badgeStr).width + 28;
      const by = labelY + 42;
      ctx.fillStyle = done >= total ? "#FDE047" : "#FFFBEB";
      ctx.strokeStyle = done >= total ? "#CA8A04" : "#F59E0B";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(isl.seaX - bw / 2, by - 19, bw, 38, 19);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#92400E";
      ctx.fillText(badgeStr, isl.seaX, by + 1);
    }
    ctx.restore();
  }

  function drawOceanCurrent(ctx, cur, timeMs) {
    const dx = cur.x2 - cur.x1;
    const dy = cur.y2 - cur.y1;
    const len = Math.hypot(dx, dy) || 1;
    const ang = Math.atan2(dy, dx);

    ctx.save();
    ctx.translate(cur.x1, cur.y1);
    ctx.rotate(ang);

    // Wide translucent turquoise lane
    ctx.fillStyle = "rgba(103, 232, 249, 0.24)";
    ctx.beginPath();
    ctx.roundRect(0, -cur.width * 0.45, len, cur.width * 0.9, cur.width * 0.45);
    ctx.fill();

    // Soft dashed gold/cyan border streams
    ctx.strokeStyle = "rgba(224, 242, 254, 0.65)";
    ctx.lineWidth = 4;
    ctx.setLineDash([28, 22]);
    ctx.lineDashOffset = -(timeMs * 0.14);
    ctx.beginPath(); ctx.moveTo(20, -cur.width * 0.34); ctx.lineTo(len - 20, -cur.width * 0.34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(20, cur.width * 0.34); ctx.lineTo(len - 20, cur.width * 0.34); ctx.stroke();
    ctx.setLineDash([]);

    // Flowing chevrons
    const spacing = 120;
    const offset = (timeMs * 0.12) % spacing;
    for (let x = offset; x < len - 36; x += spacing) {
      const alpha = Math.min(1, Math.min(x / 80, (len - x) / 80)) * 0.72;
      ctx.strokeStyle = `rgba(254, 249, 195, ${alpha})`;
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(x - 16, -24);
      ctx.lineTo(x + 12, 0);
      ctx.lineTo(x - 16, 24);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawHazard(ctx, hz, timeMs) {
    ctx.save();
    ctx.translate(hz.x, hz.y);
    if (hz.kind === "whirlpool") {
      // Swirling playful mini-whirlpool
      ctx.fillStyle = "rgba(14, 116, 144, 0.34)";
      ctx.beginPath(); ctx.arc(0, 0, hz.r + 6, 0, Math.PI * 2); ctx.fill();
      ctx.rotate(hz.phase);
      for (let arm = 0; arm < 3; arm++) {
        ctx.save();
        ctx.rotate((Math.PI * 2 * arm) / 3);
        ctx.strokeStyle = "rgba(224, 242, 254, 0.85)";
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(10, 0, 14, 0, Math.PI * 1.15);
        ctx.stroke();
        ctx.strokeStyle = "rgba(103, 232, 249, 0.75)";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(16, 4, 30, 0.2, Math.PI * 1.05);
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = "rgba(15, 23, 42, 0.35)";
      ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
    } else {
      // Bouncy colorful bubble coral reef
      const pulse = Math.sin(timeMs * 0.004 + hz.phase) * 3;
      ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
      ctx.beginPath(); ctx.arc(0, 0, hz.r + 4 + pulse, 0, Math.PI * 2); ctx.fill();
      const bubbles = [
        { x: -20, y: -12, r: 22, c: "#FB7185" },
        { x: 22,  y: -8,  r: 20, c: "#A78BFA" },
        { x: 0,   y: 18,  r: 24, c: "#FBBF24" },
        { x: -12, y: 12,  r: 14, c: "#34D399" },
        { x: 14,  y: 14,  r: 14, c: "#38BDF8" }
      ];
      bubbles.forEach((b) => {
        ctx.fillStyle = b.c;
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r + pulse * 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
        ctx.beginPath(); ctx.arc(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.28, 0, Math.PI * 2); ctx.fill();
      });
    }
    ctx.restore();
  }

  function drawPickup(ctx, p, timeMs) {
    if (p.collected) return;
    const bob = Math.sin(timeMs * 0.004 + p.phase) * 6;
    ctx.save();
    ctx.translate(p.x, p.y);

    // Water ripple ring
    const rip = 28 + Math.sin(timeMs * 0.0045 + p.phase) * 6;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.65)";
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(0, 10, rip, rip * 0.55, 0, 0, Math.PI * 2); ctx.stroke();

    // Glowing bubble halo
    ctx.fillStyle = p.kind === "bottle"
      ? "rgba(254, 240, 138, 0.45)"
      : "rgba(224, 242, 254, 0.42)";
    ctx.beginPath(); ctx.arc(0, bob, 26, 0, Math.PI * 2); ctx.fill();

    ctx.font = "36px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(p.emoji, 0, bob);
    ctx.restore();
  }

  function drawDolphin(ctx, d, timeMs) {
    const jumping = d.jumpPhase > 0;
    const jumpArc = jumping ? Math.sin(d.jumpPhase * Math.PI) * 62 : Math.sin(timeMs * 0.004 + d.angle) * 5;
    const heading = d.angle + Math.PI * 0.5;

    ctx.save();
    ctx.translate(d.x, d.y);

    // Water splash ring
    ctx.strokeStyle = jumping ? "rgba(255, 255, 255, 0.9)" : "rgba(224, 242, 254, 0.55)";
    ctx.lineWidth = jumping ? 4 : 2.5;
    const rw = jumping ? 38 + Math.sin(d.jumpPhase * Math.PI) * 18 : 26;
    ctx.beginPath(); ctx.ellipse(0, 6, rw, rw * 0.45, 0, 0, Math.PI * 2); ctx.stroke();

    ctx.translate(0, -jumpArc);
    ctx.rotate(heading);
    if (jumping) ctx.scale(1.12, 1.12);

    // Sleek dolphin body
    ctx.fillStyle = "#60A5FA";
    ctx.strokeStyle = "#1D4ED8";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 30, 13, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Belly highlight
    ctx.fillStyle = "#E0F2FE";
    ctx.beginPath(); ctx.ellipse(4, 5, 20, 6, 0, 0, Math.PI * 2); ctx.fill();

    // Tail fluke
    ctx.fillStyle = "#3B82F6";
    ctx.beginPath();
    ctx.moveTo(-26, 0); ctx.lineTo(-42, -13); ctx.lineTo(-37, 0); ctx.lineTo(-42, 13); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Dorsal fin
    ctx.beginPath();
    ctx.moveTo(-6, -10); ctx.lineTo(-14, -24); ctx.lineTo(6, -11); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Happy eye
    ctx.fillStyle = "#0F172A";
    ctx.beginPath(); ctx.arc(17, -3, 2.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawWhale(ctx, w, timeMs) {
    const bob = Math.sin(timeMs * 0.002 + (w.phase || 0)) * 5;
    ctx.save();
    ctx.translate(w.x, w.y + bob);

    // Phase 1: Diving directly UNDERNEATH Mochi's boat!
    if (w.state === "diving_under") {
      const pulse = 1 + Math.sin(timeMs * 0.014) * 0.08;
      ctx.save();
      ctx.rotate(w.heading || 0);
      ctx.scale(pulse, pulse);
      // Giant deep-sea submerged whale silhouette glowing under water
      ctx.fillStyle = "rgba(12, 74, 110, 0.42)";
      ctx.beginPath(); ctx.ellipse(0, 0, 68, 42, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-54, 0); ctx.lineTo(-92, -28); ctx.lineTo(-78, 0); ctx.lineTo(-92, 28); ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Exciting bubbling foam warning ring right beneath the boat!
      const ringR = 52 + ((timeMs * 0.06) % 34);
      ctx.strokeStyle = "rgba(224, 242, 254, 0.85)";
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(0, 0, ringR, ringR * 0.56, 0, 0, Math.PI * 2); ctx.stroke();
      for (let b = 0; b < 5; b++) {
        const ba = timeMs * 0.006 + b * 1.25;
        ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
        ctx.beginPath(); ctx.arc(Math.cos(ba) * 32, Math.sin(ba) * 18, 5 + (b % 2) * 2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      return;
    }

    // Ripple ring
    const ripBoost = w.state === "spouting_launch" ? 20 + Math.sin(timeMs * 0.02) * 8 : 0;
    ctx.strokeStyle = w.state === "spouting_launch" ? "rgba(255, 255, 255, 0.9)" : "rgba(255, 255, 255, 0.55)";
    ctx.lineWidth = w.state === "spouting_launch" ? 4.5 : 3;
    ctx.beginPath(); ctx.ellipse(0, 14, 72 + ripBoost, 34 + ripBoost * 0.48, 0, 0, Math.PI * 2); ctx.stroke();

    // Whale shadow
    ctx.fillStyle = "rgba(12, 74, 110, 0.25)";
    ctx.beginPath(); ctx.ellipse(0, 10, 62, 32, 0, 0, Math.PI * 2); ctx.fill();

    // Whale tail
    ctx.fillStyle = "#1D4ED8";
    ctx.strokeStyle = "#1E3A8A";
    ctx.lineWidth = 3;
    const tailWag = Math.sin(timeMs * 0.006 + (w.phase || 0)) * 5;
    ctx.beginPath();
    ctx.moveTo(-50, 0); ctx.lineTo(-82, -24 + tailWag); ctx.lineTo(-70, tailWag * 0.4); ctx.lineTo(-82, 24 + tailWag); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Rounded storybook blue whale body
    ctx.fillStyle = "#2563EB";
    ctx.beginPath(); ctx.ellipse(0, 0, 56, 36, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Cream spotted belly
    ctx.fillStyle = "#DBEAFE";
    ctx.beginPath(); ctx.ellipse(12, 16, 34, 16, 0, 0, Math.PI * 2); ctx.fill();

    // Happy eyes & blush
    if (w.state === "spouting_launch") {
      // Joyful laughing curved eye while launching Mochi!
      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = 3.5;
      ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(32, -3, 5.5, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    } else {
      ctx.fillStyle = "#0F172A";
      ctx.beginPath(); ctx.arc(32, -4, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath(); ctx.arc(33.5, -5.5, 1.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "rgba(251, 113, 133, 0.62)";
    ctx.beginPath(); ctx.arc(24, 6, 5.5, 0, Math.PI * 2); ctx.fill();

    // Blowhole & towering animated water spout column!
    ctx.fillStyle = "#1E3A8A";
    ctx.beginPath(); ctx.ellipse(4, -22, 7, 4, 0, 0, Math.PI * 2); ctx.fill();

    const h = w.state === "spouting_launch"
      ? Math.max(24, w.spoutHeight || 0)
      : (w.spoutTimer > 0 ? (58 + Math.sin(timeMs * 0.02) * 10) * Math.min(1, w.spoutTimer / 20) : 0);

    if (h > 4) {
      const colW = w.state === "spouting_launch" ? 26 : 12;
      const jetGrad = ctx.createLinearGradient(0, -24, 0, -24 - h);
      jetGrad.addColorStop(0, "rgba(103, 232, 249, 0.95)");
      jetGrad.addColorStop(0.55, "rgba(224, 242, 254, 0.92)");
      jetGrad.addColorStop(1, "rgba(255, 255, 255, 0.98)");
      ctx.fillStyle = jetGrad;
      ctx.beginPath();
      ctx.moveTo(4 - colW * 0.42, -22);
      ctx.quadraticCurveTo(4 - colW * 0.72, -22 - h * 0.55, 4 - colW, -22 - h);
      ctx.lineTo(4 + colW, -22 - h);
      ctx.quadraticCurveTo(4 + colW * 0.72, -22 - h * 0.55, 4 + colW * 0.42, -22);
      ctx.closePath();
      ctx.fill();

      // Side waterfall spray arcs & frothy cap
      ctx.strokeStyle = "#E0F2FE";
      ctx.lineWidth = w.state === "spouting_launch" ? 8 : 5;
      ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(4, -22 - h); ctx.quadraticCurveTo(-30, -40 - h, -48, -6 - h * 0.55); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(4, -22 - h); ctx.quadraticCurveTo(38, -40 - h, 56, -6 - h * 0.55); ctx.stroke();

      // Frothy foam cushion lifting Mochi's boat!
      ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
      ctx.beginPath();
      ctx.arc(-14, -20 - h, 14, 0, Math.PI * 2);
      ctx.arc(4, -24 - h, 17, 0, Math.PI * 2);
      ctx.arc(22, -20 - h, 14, 0, Math.PI * 2);
      ctx.fill();

      if (w.state === "spouting_launch") {
        // Mini rainbow mist shimmer around the fountain!
        ctx.strokeStyle = "rgba(251, 113, 133, 0.42)";
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(4, -20 - h * 0.5, 44, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
        ctx.strokeStyle = "rgba(250, 204, 21, 0.42)";
        ctx.beginPath(); ctx.arc(4, -20 - h * 0.5, 39, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
        ctx.strokeStyle = "rgba(56, 189, 248, 0.42)";
        ctx.beginPath(); ctx.arc(4, -20 - h * 0.5, 34, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      }
    }

    ctx.restore();
  }

  function drawShark(ctx, sh, timeMs, foregroundPass) {
    const isLeaping = sh.state === "leaping";
    if (foregroundPass !== isLeaping) return;

    ctx.save();
    ctx.translate(sh.x, sh.y);

    if (!isLeaping) {
      // Submerged body shadow + iconic curved cartoon shark fin slicing the waves!
      const isStalking = sh.state === "stalking";
      const wiggle = isStalking ? Math.sin(timeMs * 0.04) * 0.24 : Math.sin(timeMs * 0.008 + sh.x * 0.01) * 0.08;
      const facingLeft = Math.cos(sh.heading || 0) < 0;

      // Water surface V-ripple
      ctx.strokeStyle = isStalking ? "rgba(255, 255, 255, 0.92)" : "rgba(224, 242, 254, 0.65)";
      ctx.lineWidth = isStalking ? 4 : 2.8;
      ctx.beginPath();
      ctx.ellipse(0, 6, isStalking ? 38 : 30, isStalking ? 18 : 13, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Dark underwater body shadow
      ctx.save();
      ctx.rotate(sh.heading || 0);
      ctx.fillStyle = "rgba(15, 65, 95, 0.34)";
      ctx.beginPath(); ctx.ellipse(-4, 0, 34, 14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Curved Shark Dorsal Fin poking high out of water!
      ctx.save();
      if (facingLeft) ctx.scale(-1, 1);
      ctx.rotate(wiggle);
      ctx.fillStyle = "#475569";
      ctx.strokeStyle = "#1E293B";
      ctx.lineWidth = 3;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(-16, 4);
      ctx.quadraticCurveTo(-2, -32, 14, -26);
      ctx.quadraticCurveTo(4, -10, 12, 4);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Cute pale fin highlight
      ctx.fillStyle = "#94A3B8";
      ctx.beginPath();
      ctx.moveTo(-8, 1);
      ctx.quadraticCurveTo(0, -22, 8, -20);
      ctx.quadraticCurveTo(2, -8, 4, 1);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      if (isStalking) {
        // Playful cheeky "👀" tease bubble right before jump!
        ctx.font = "20px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("❗", 0, -36 - Math.abs(Math.sin(timeMs * 0.025)) * 6);
      }
      ctx.restore();
      return;
    }

    // === FOREGROUND PASS: DRAMATIC GOOFY PEEKABOO SHARK LEAPING OUT OF WATER! ===
    const t = 1 - (sh.stateTimer || 0) / 64;
    const z = sh.leapZ || 0;
    const facingLeft = Math.cos(sh.heading || 0) < 0;
    const pitch = (0.5 - t) * 1.15; // points upward on ascent, noses down on splash-in!

    // Big splash ring on sea surface below leaping shark
    ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
    ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.ellipse(0, 8, 46 + (1 - Math.abs(0.5 - t) * 2) * 18, 22, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "rgba(15, 23, 42, 0.22)";
    ctx.beginPath(); ctx.ellipse(0, 8, Math.max(18, 40 - z * 0.16), 14, 0, 0, Math.PI * 2); ctx.fill();

    ctx.translate(0, -z);
    if (facingLeft) ctx.scale(-1, 1);
    ctx.rotate(-pitch);

    // Tail fluke
    ctx.fillStyle = "#475569";
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-36, 0); ctx.lineTo(-62, -22); ctx.lineTo(-52, 0); ctx.lineTo(-60, 20); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Top dorsal fin
    ctx.beginPath();
    ctx.moveTo(-10, -18); ctx.quadraticCurveTo(0, -46, 14, -36); ctx.quadraticCurveTo(6, -24, 12, -16); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Chunky storybook shark body
    ctx.fillStyle = "#64748B";
    ctx.beginPath();
    ctx.ellipse(0, 0, 46, 24, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Bright white shark belly
    ctx.fillStyle = "#F8FAFC";
    ctx.beginPath();
    ctx.ellipse(8, 10, 32, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Flapping side fin
    ctx.fillStyle = "#475569";
    ctx.beginPath();
    ctx.moveTo(-2, 8); ctx.lineTo(-16, 30); ctx.lineTo(12, 16); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Goofy friendly big smiling mouth with rounded cartoon teeth (zero scariness!)
    ctx.fillStyle = "#FB7185";
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(26, 6, 13, -0.15, Math.PI * 0.95);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Cute tiny rounded teeth
    ctx.fillStyle = "#FFFFFF";
    for (let tx = 17; tx <= 33; tx += 5.5) {
      ctx.beginPath();
      ctx.arc(tx, 7.5, 2.5, 0, Math.PI);
      ctx.fill();
    }

    // Big cheerful cartoon eye & rosy cheek!
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath(); ctx.arc(24, -7, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0F172A";
    ctx.beginPath(); ctx.arc(26, -7, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath(); ctx.arc(27, -8.5, 1.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(251, 113, 133, 0.55)";
    ctx.beginPath(); ctx.arc(16, 0, 4.5, 0, Math.PI * 2); ctx.fill();

    // Cheeky "BOO!" speech pop above leaping shark!
    if (z > 48) {
      ctx.save();
      if (facingLeft) ctx.scale(-1, 1);
      ctx.rotate(pitch * (facingLeft ? -1 : 1));
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-36, -62, 72, 26, 13); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#0284C7";
      ctx.font = "900 14px Nunito, system-ui, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("BOO! 😜", 0, -49);
      ctx.restore();
    }

    ctx.restore();
  }

  function drawSeaTurtle(ctx, t, timeMs) {
    const bob = Math.sin(timeMs * 0.004 + t.angle) * 4;
    const flap = Math.sin(timeMs * (t.waveTimer > 0 ? 0.022 : 0.008) + t.angle) * 0.35;
    ctx.save();
    ctx.translate(t.x, t.y + bob);

    ctx.strokeStyle = "rgba(224, 242, 254, 0.58)";
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(0, 6, 32, 20, 0, 0, Math.PI * 2); ctx.stroke();

    ctx.rotate(t.angle + Math.PI * 0.5);

    // Flippers
    ctx.fillStyle = "#34D399";
    ctx.strokeStyle = "#065F46";
    ctx.lineWidth = 2.5;
    ctx.save(); ctx.translate(6, -16); ctx.rotate(flap);
    ctx.beginPath(); ctx.ellipse(0, -6, 12, 6, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.save(); ctx.translate(6, 16); ctx.rotate(-flap);
    ctx.beginPath(); ctx.ellipse(0, 6, 12, 6, 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.beginPath(); ctx.ellipse(-18, -12, 8, 4.5, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-18, 12, 8, 4.5, -0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Cute head
    ctx.beginPath(); ctx.arc(24, 0, 9.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#0F172A";
    ctx.beginPath(); ctx.arc(27, -3.5, 2, 0, Math.PI * 2); ctx.arc(27, 3.5, 2, 0, Math.PI * 2); ctx.fill();

    // Emerald hexagon shell
    ctx.fillStyle = "#10B981";
    ctx.strokeStyle = "#065F46";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, 0, 21, 17, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#A7F3D0";
    ctx.beginPath(); ctx.ellipse(0, 0, 10, 8, 0, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  function drawNavArrows(ctx, sea, timeMs) {
    if (!sea.navTargetId) return;
    const isl = getIslandById(sea.navTargetId);
    if (!isl) return;
    const dock = getIslandDockPoint(isl);
    const dx = dock.x - sea.boat.x;
    const dy = dock.y - sea.boat.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 130) return;

    const ang = Math.atan2(dy, dx);
    const pulse = (timeMs * 0.0022) % 1;

    ctx.save();
    ctx.translate(sea.boat.x, sea.boat.y);
    ctx.rotate(ang);
    const count = 4;
    for (let i = 0; i < count; i++) {
      const x = 86 + i * 38 + pulse * 26;
      if (x > dist - 50) break;
      const alpha = (1 - i / (count + 0.5)) * 0.92;
      ctx.strokeStyle = `rgba(253, 224, 71, ${alpha})`;
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.7})`;
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(x - 10, -14);
      ctx.lineTo(x + 12, 0);
      ctx.lineTo(x - 10, 14);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawMochiInBoat(ctx, boat, boatCfg, outfit, mochi, timeMs) {
    const jumpZ = boat.jumpZ || 0;
    const bob = jumpZ > 2 ? 0 : Math.sin(boat.bobPhase || timeMs * 0.004) * 3.5;
    const paddleSwing = boat.moving ? Math.sin(boat.paddlePhase || 0) * 0.55 : Math.sin(timeMs * 0.002) * 0.08;
    const startleShake = boat.startleTimer > 0 ? Math.sin(timeMs * 0.09) * 4.5 : 0;
    const airScale = 1 + Math.min(0.24, jumpZ / 720);

    ctx.save();
    ctx.translate(boat.x, boat.y);

    // Water shadow remains on sea surface and shrinks smoothly as Mochi flies high!
    const shadowScale = Math.max(0.42, 1 - jumpZ / 260);
    ctx.save();
    ctx.rotate(boat.angle);
    ctx.fillStyle = "rgba(12, 74, 110, 0.28)";
    ctx.beginPath(); ctx.ellipse(-2, 6, 48 * shadowScale, 28 * shadowScale, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Lift boat into the air for Whale Sky-Launch & Shark Startle Hop!
    ctx.translate(startleShake, bob - jumpZ);
    ctx.scale(airScale, airScale);
    if (boat.tilt) ctx.rotate(boat.tilt);

    ctx.save();
    ctx.rotate(boat.angle);

    // Animated Left & Right Wooden Oars (alternating with paddlePhase)
    if (boatCfg.id === "raft" || boatCfg.id === "rowboat") {
      // Top oar
      ctx.save();
      ctx.translate(-2, -24);
      ctx.rotate(-0.45 + paddleSwing);
      ctx.strokeStyle = "#78350F";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(0, -34); ctx.stroke();
      ctx.fillStyle = "#FDE68A";
      ctx.beginPath(); ctx.ellipse(0, -34, 6, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();

      // Bottom oar
      ctx.save();
      ctx.translate(-2, 24);
      ctx.rotate(0.45 - paddleSwing);
      ctx.strokeStyle = "#78350F";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(0, 34); ctx.stroke();
      ctx.fillStyle = "#FDE68A";
      ctx.beginPath(); ctx.ellipse(0, 34, 6, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    } else if (boatCfg.id === "sailboat") {
      // Small side steering paddles subtly swaying
      ctx.save();
      ctx.translate(-18, -22);
      ctx.rotate(-0.5 + paddleSwing * 0.5);
      ctx.strokeStyle = "#78350F";
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -18); ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.translate(-18, 22);
      ctx.rotate(0.5 - paddleSwing * 0.5);
      ctx.strokeStyle = "#78350F";
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 18); ctx.stroke();
      ctx.restore();
    } else {
      // Speedboat sparkling side wake jets
      if (boat.moving) {
        ctx.fillStyle = "rgba(110, 231, 183, 0.85)";
        const jet = 12 + Math.abs(Math.sin(boat.paddlePhase * 2)) * 10;
        ctx.beginPath(); ctx.ellipse(-44, -10, jet, 5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(-44, 10, jet, 5, 0, 0, Math.PI * 2); ctx.fill();
      }
    }

    // === 4 Distinct Boat Hull Designs ===
    if (boatCfg.id === "raft") {
      // Tied wooden logs
      for (let i = -2; i <= 2; i++) {
        ctx.fillStyle = i % 2 === 0 ? "#D97706" : "#B45309";
        ctx.strokeStyle = "#78350F";
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.roundRect(-40, i * 10 - 5, 80, 10, 5); ctx.fill(); ctx.stroke();
      }
      // Rope ties
      ctx.fillStyle = "#FDE047";
      ctx.fillRect(-24, -26, 7, 52);
      ctx.fillRect(17, -26, 7, 52);
    } else if (boatCfg.id === "rowboat") {
      // Coral-pink classic curved rowboat
      ctx.fillStyle = "#FB7185";
      ctx.strokeStyle = "#9F1239";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(46, 0);
      ctx.quadraticCurveTo(22, -30, -38, -22);
      ctx.lineTo(-42, 22);
      ctx.quadraticCurveTo(22, 30, 46, 0);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Cream inner deck
      ctx.fillStyle = "#FFF7ED";
      ctx.beginPath();
      ctx.moveTo(32, 0);
      ctx.quadraticCurveTo(14, -20, -30, -15);
      ctx.lineTo(-32, 15);
      ctx.quadraticCurveTo(14, 20, 32, 0);
      ctx.closePath();
      ctx.fill();
      // Wooden bench
      ctx.fillStyle = "#F59E0B";
      ctx.fillRect(-10, -16, 12, 32);
    } else if (boatCfg.id === "sailboat") {
      // Sky-blue sleek hull
      ctx.fillStyle = "#38BDF8";
      ctx.strokeStyle = "#0369A1";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(52, 0);
      ctx.quadraticCurveTo(26, -32, -40, -22);
      ctx.lineTo(-44, 22);
      ctx.quadraticCurveTo(26, 32, 52, 0);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#E0F2FE";
      ctx.beginPath(); ctx.ellipse(-4, 0, 28, 15, 0, 0, Math.PI * 2); ctx.fill();
      // Rainbow triangular sail (angled sideways for top-down clarity)
      ctx.fillStyle = "#F472B6";
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(6, -2);
      ctx.quadraticCurveTo(28, -28, -14, -46);
      ctx.lineTo(-10, -2);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#FDE047";
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-4, -18); ctx.quadraticCurveTo(10, -26, -8, -32); ctx.stroke();
      ctx.fillStyle = "#92400E";
      ctx.beginPath(); ctx.arc(0, -2, 5, 0, Math.PI * 2); ctx.fill();
    } else {
      // Bubble Speedboat (purple + emerald racing stripes + windshield)
      ctx.fillStyle = "#8B5CF6";
      ctx.strokeStyle = "#4C1D95";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(56, 0);
      ctx.quadraticCurveTo(28, -28, -42, -24);
      ctx.lineTo(-46, 24);
      ctx.quadraticCurveTo(28, 28, 56, 0);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Racing stripes
      ctx.fillStyle = "#34D399";
      ctx.fillRect(-34, -13, 62, 6);
      ctx.fillRect(-34, 7, 62, 6);
      // Curved cyan windshield
      ctx.fillStyle = "#BAE6FD";
      ctx.strokeStyle = "#0284C7";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(16, 0, 14, -Math.PI * 0.48, Math.PI * 0.48); ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    ctx.restore();

    // === Mochi Sitting Inside Boat (always upright, heterochromia eyes & full expressions!) ===
    const reaction = mochi && mochi.reaction ? mochi.reaction : null;
    const mochiY = -8;
    ctx.save();
    if (boat.tilt) ctx.rotate(-boat.tilt * 0.5);
    ctx.translate(0, mochiY);

    // Scarf / bowtie
    if (outfit && outfit.neck === "scarf") {
      ctx.fillStyle = "#EF4444";
      ctx.strokeStyle = "#991B1B";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-16, 12, 32, 9, 4); ctx.fill(); ctx.stroke();
    } else if (outfit && outfit.neck === "bowtie") {
      ctx.fillStyle = "#EC4899";
      ctx.beginPath(); ctx.arc(0, 16, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, 16); ctx.lineTo(-10, 10); ctx.lineTo(-10, 22); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, 16); ctx.lineTo(10, 10); ctx.lineTo(10, 22); ctx.closePath(); ctx.fill();
    }

    // Cat ears (perk straight up when startled by shark!)
    const earLift = reaction === "surprised" ? -5 : 0;
    ctx.fillStyle = "#2A2638";
    ctx.strokeStyle = "#14111D";
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-18, -8); ctx.lineTo(-22, -28 + earLift); ctx.lineTo(-4, -18); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(18, -8); ctx.lineTo(22, -28 + earLift); ctx.lineTo(4, -18); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#FDA4AF";
    ctx.beginPath(); ctx.moveTo(-15, -10); ctx.lineTo(-17, -22 + earLift); ctx.lineTo(-8, -16); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(15, -10); ctx.lineTo(17, -22 + earLift); ctx.lineTo(8, -16); ctx.closePath(); ctx.fill();

    // Cat head
    const hGrad = ctx.createRadialGradient(-5, -6, 3, 0, 0, 22);
    hGrad.addColorStop(0, "#4E4962");
    hGrad.addColorStop(1, "#1D1928");
    ctx.fillStyle = hGrad;
    ctx.beginPath(); ctx.ellipse(0, 0, 22, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Expressive Heterochromia Eyes (LEFT Sky-Blue #38BDF8, RIGHT Rosy-Pink #FB7185!)
    if (outfit && outfit.eyes === "glasses") {
      ctx.fillStyle = "#1E293B";
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-16, -6, 13, 9, 3); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(3, -6, 13, 9, 3); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-3, -2); ctx.lineTo(3, -2); ctx.stroke();
    } else if (reaction === "star_love") {
      ctx.fillStyle = "#38BDF8"; ctx.beginPath(); ctx.arc(-8.5, -1, 6.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#FB7185"; ctx.beginPath(); ctx.arc(8.5, -1, 6.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#FEF08A"; ctx.font = "900 10px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("★", -8.5, -1); ctx.fillText("★", 8.5, -1);
    } else if (reaction === "giggle") {
      ctx.strokeStyle = "#38BDF8"; ctx.lineWidth = 2.8; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-13, 0); ctx.quadraticCurveTo(-8.5, -7, -4, 0); ctx.stroke();
      ctx.strokeStyle = "#FB7185";
      ctx.beginPath(); ctx.moveTo(4, 0); ctx.quadraticCurveTo(8.5, -7, 13, 0); ctx.stroke();
    } else {
      const eyeR = reaction === "surprised" ? 6.6 : 5.6;
      const irisR = reaction === "surprised" ? 4.4 : 4.2;
      const pupilR = reaction === "surprised" ? 2.1 : 2.3;
      // LEFT Sky-Blue Eye
      ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.arc(-8.5, -1, eyeR, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#38BDF8"; ctx.beginPath(); ctx.arc(-8.5, -1, irisR, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#0F172A"; ctx.beginPath(); ctx.arc(-8.5, -1, pupilR, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.arc(-10, -2.8, 1.5, 0, Math.PI * 2); ctx.fill();
      // RIGHT Rosy-Pink Eye
      ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.arc(8.5, -1, eyeR, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#FB7185"; ctx.beginPath(); ctx.arc(8.5, -1, irisR, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#260E17"; ctx.beginPath(); ctx.arc(8.5, -1, pupilR, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.arc(7, -2.8, 1.5, 0, Math.PI * 2); ctx.fill();
    }

    // Rosy cheeks & reactive mouth
    ctx.fillStyle = "rgba(251, 113, 133, 0.7)";
    ctx.beginPath(); ctx.ellipse(-13.5, 6, 4.5, 2.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(13.5, 6, 4.5, 2.6, 0, 0, Math.PI * 2); ctx.fill();
    if (reaction === "surprised") {
      // Surprised "O" mouth & sweat drop!
      ctx.fillStyle = "#FB7185";
      ctx.beginPath(); ctx.arc(0, 7.5, 4.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#7DD3FC";
      ctx.beginPath(); ctx.arc(19, -12, 3.5, 0, Math.PI * 2); ctx.fill();
    } else if (reaction === "star_love" || jumpZ > 35) {
      // Big joyful open grin + cheering paws thrown up in the air!
      ctx.fillStyle = "#FB7185";
      ctx.beginPath(); ctx.arc(0, 6.5, 4.8, 0, Math.PI); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#282436"; ctx.strokeStyle = "#14111D"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(-22, -6, 5.5, 0, Math.PI * 2); ctx.arc(22, -6, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      ctx.strokeStyle = "#FDA4AF";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-4, 6); ctx.quadraticCurveTo(-2, 9, 0, 6); ctx.quadraticCurveTo(2, 9, 4, 6); ctx.stroke();
    }

    // Ear flower
    if (outfit && outfit.ear === "flower") {
      ctx.fillStyle = "#FB7185";
      ctx.beginPath(); ctx.arc(16, -15, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#FDE047";
      ctx.beginPath(); ctx.arc(16, -15, 2.8, 0, Math.PI * 2); ctx.fill();
    }

    // Head accessory (Hat or Crown)
    if (outfit && outfit.head === "hat") {
      ctx.fillStyle = "#FCD34D";
      ctx.strokeStyle = "#B45309";
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.ellipse(0, -17, 25, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -19, 13, Math.PI, 0, false); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#FB7185";
      ctx.fillRect(-12, -21, 24, 4);
    } else if (outfit && outfit.head === "crown") {
      ctx.fillStyle = "#FACC15";
      ctx.strokeStyle = "#A16207";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-13, -15);
      ctx.lineTo(-15, -31);
      ctx.lineTo(-6, -23);
      ctx.lineTo(0, -35);
      ctx.lineTo(6, -23);
      ctx.lineTo(15, -31);
      ctx.lineTo(13, -15);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#EF4444";
      ctx.beginPath(); ctx.arc(0, -21, 2.8, 0, Math.PI * 2); ctx.fill();
    }

    ctx.restore();
    ctx.restore();

    // Floating Speech Bubble above Mochi in Boat!
    if (mochi && mochi.speechText && mochi.speechTimer > 0) {
      ctx.save();
      ctx.translate(boat.x, boat.y + bob - jumpZ - 76);
      ctx.font = "900 17px Nunito, system-ui, sans-serif";
      const tw = ctx.measureText(mochi.speechText).width + 30;
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = reaction === "surprised" ? "#38BDF8" : "#FBBF24";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-tw / 2, -18, tw, 34, 17);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#3B2B25";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(mochi.speechText, 0, -1);
      ctx.restore();
    }
  }

  // ==================== MAIN SEA RENDER ====================
  function renderSea(ctx, vw, vh, state, timeMs) {
    if (!state || !state.sea) return;
    const sea = state.sea;
    const cam = state.cam || { x: sea.boat.x, y: sea.boat.y };
    const zoom = state.camZoom || 0.78;
    const stampsObj = state.stamps || (state.save && state.save.stamps) || sea.stampsCache || null;
    const boatCfg = getBoatById(
      (state.save && state.save.selectedBoat) || sea.boatId || "raft"
    );

    // 1. Warm Storybook Azure Sea Gradient Background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, vh);
    bgGrad.addColorStop(0, "#1D9FD6");
    bgGrad.addColorStop(0.5, "#28B5DF");
    bgGrad.addColorStop(1, "#1895C4");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, vw, vh);

    // Camera World Transform
    ctx.save();
    ctx.translate(vw / 2, vh / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-cam.x, -cam.y);

    // Outer gentle deep-water border
    ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
    ctx.lineWidth = 10;
    ctx.setLineDash([24, 24]);
    ctx.strokeRect(60, 60, SEA_WIDTH - 120, SEA_HEIGHT - 120);
    ctx.setLineDash([]);

    // 2. Gentle Drifting White Wave Crests (culled to visible viewport!)
    const halfW = vw / (2 * zoom) + 120;
    const halfH = vh / (2 * zoom) + 120;
    const minX = Math.max(0, Math.floor((cam.x - halfW) / 220) * 220);
    const maxX = Math.min(SEA_WIDTH, cam.x + halfW);
    const minY = Math.max(0, Math.floor((cam.y - halfH) / 160) * 160);
    const maxY = Math.min(SEA_HEIGHT, cam.y + halfH);

    ctx.strokeStyle = "rgba(255, 255, 255, 0.30)";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    for (let wy = minY; wy <= maxY; wy += 160) {
      const rowOffset = ((Math.round(wy / 160) % 2) * 110);
      for (let wx = minX; wx <= maxX; wx += 220) {
        const drift = Math.sin(timeMs * 0.0014 + wy * 0.01 + wx * 0.005) * 18;
        const cx = wx + rowOffset + drift;
        ctx.beginPath();
        ctx.moveTo(cx - 28, wy);
        ctx.quadraticCurveTo(cx - 14, wy - 10, cx, wy);
        ctx.quadraticCurveTo(cx + 14, wy - 10, cx + 28, wy);
        ctx.stroke();
      }
    }

    // 3. Ocean Currents
    for (let i = 0; i < sea.currents.length; i++) {
      drawOceanCurrent(ctx, sea.currents[i], timeMs);
    }

    // 4. Hazards (Bubble Reefs / Whirlpools)
    for (let i = 0; i < sea.hazards.length; i++) {
      drawHazard(ctx, sea.hazards[i], timeMs);
    }

    // 5. Islands (with landmarks, docks & stamp badges)
    const islands = getIslandsList();
    for (let i = 0; i < islands.length; i++) {
      drawMiniatureIsland(ctx, islands[i], sea, timeMs, stampsObj);
    }

    // 6. Floating Pickups
    for (let i = 0; i < sea.pickups.length; i++) {
      drawPickup(ctx, sea.pickups[i], timeMs);
    }

    // 7. Tap-to-sail water ripple ring (reuses state.tapRing)
    if (state.tapRing && state.tapRing.life > 0) {
      ctx.save();
      ctx.strokeStyle = `rgba(255, 255, 255, ${state.tapRing.life})`;
      ctx.fillStyle = `rgba(103, 232, 249, ${state.tapRing.life * 0.35})`;
      ctx.lineWidth = 4;
      const rScale = 1.6 - state.tapRing.life * 0.55;
      ctx.beginPath();
      ctx.ellipse(state.tapRing.x, state.tapRing.y, 30 * rScale, 18 * rScale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 8. Boat V-Shaped Foam Wakes
    for (let i = 0; i < sea.wakes.length; i++) {
      const wk = sea.wakes[i];
      ctx.fillStyle = wk.color || "#FFFFFF";
      ctx.globalAlpha = Math.max(0, wk.life * 0.65);
      ctx.beginPath();
      ctx.arc(wk.x, wk.y, wk.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 9. Sea Turtles, Cruising/Stalking Shark Fins, Whales (with spouts under soaring boat!) & Dolphins
    for (let i = 0; i < (sea.turtles || []).length; i++) {
      drawSeaTurtle(ctx, sea.turtles[i], timeMs);
    }
    for (let i = 0; i < (sea.sharks || []).length; i++) {
      drawShark(ctx, sea.sharks[i], timeMs, false);
    }
    for (let i = 0; i < (sea.whales || []).length; i++) {
      drawWhale(ctx, sea.whales[i], timeMs);
    }
    for (let i = 0; i < sea.dolphins.length; i++) {
      drawDolphin(ctx, sea.dolphins[i], timeMs);
    }

    // 10. Glowing Navigation Arrow Trail from Boat -> Target Island
    drawNavArrows(ctx, sea, timeMs);

    // 10.5 Dynamic Sea Events (Dolphin rings, Whale star fountain, Bubble whirlpool!)
    if (window.MochiEventsDirector) {
      window.MochiEventsDirector.renderSeaEvent(ctx, state, timeMs);
    }

    // 11. Player Boat & Expressive Mochi
    drawMochiInBoat(ctx, sea.boat, boatCfg, state.outfit || {}, state.mochi || null, timeMs);

    // 11.5 Foreground Leaping Peekaboo Sharks (pop right out in front of Mochi!)
    for (let i = 0; i < (sea.sharks || []).length; i++) {
      drawShark(ctx, sea.sharks[i], timeMs, true);
    }

    // 12. Shared Burst Particles (reuses state.particles)
    if (Array.isArray(state.particles)) {
      for (let i = 0; i < state.particles.length; i++) {
        const p = state.particles[i];
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        if (p.symbol) {
          ctx.font = `900 ${p.size || 22}px system-ui, sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(p.symbol, p.x, p.y);
        } else {
          ctx.fillStyle = p.color || "#FDE047";
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size || 6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    ctx.restore();

    // 13. Subtle Screen-Space Sunlit Horizon Glow
    const sunGrad = ctx.createRadialGradient(vw * 0.85, 0, 20, vw * 0.85, 0, vw * 0.55);
    sunGrad.addColorStop(0, "rgba(254, 249, 195, 0.25)");
    sunGrad.addColorStop(1, "rgba(254, 249, 195, 0)");
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, vw, vh);

    // 14. Off-Screen Target Island Compass Bubble
    if (sea.navTargetId) {
      const targetIsl = getIslandById(sea.navTargetId);
      if (targetIsl) {
        const sx = vw / 2 + (targetIsl.seaX - cam.x) * zoom;
        const sy = vh / 2 + (targetIsl.seaY - cam.y) * zoom;
        if (sx < 60 || sx > vw - 60 || sy < 90 || sy > vh - 76) {
          const ang = Math.atan2(sy - vh / 2, sx - vw / 2);
          const px = clamp(vw / 2 + Math.cos(ang) * (Math.min(vw, vh) * 0.37), 60, vw - 60);
          const py = clamp(vh / 2 + Math.sin(ang) * (Math.min(vw, vh) * 0.37), 108, vh - 88);
          ctx.save();
          ctx.translate(px, py);
          ctx.fillStyle = "#FFFFFF";
          ctx.strokeStyle = "#FACC15";
          ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.font = "24px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(targetIsl.icon, 0, 1);
          ctx.restore();
        }
      }
    }
  }

  // ==================== MINI-MAP & BIG SEA MAP ====================
  function renderSeaMap(mapCtx, mw, mh, state, isBigMap) {
    if (!mapCtx || !state || !state.sea) return;
    const sea = state.sea;
    const stampsObj = state.stamps || (state.save && state.save.stamps) || sea.stampsCache || null;

    mapCtx.clearRect(0, 0, mw, mh);
    const bgGrad = mapCtx.createLinearGradient(0, 0, 0, mh);
    bgGrad.addColorStop(0, "#1D9FD6");
    bgGrad.addColorStop(1, "#22A6D8");
    mapCtx.fillStyle = bgGrad;
    mapCtx.fillRect(0, 0, mw, mh);

    const scale = Math.min(mw / SEA_WIDTH, mh / SEA_HEIGHT);
    const ox = (mw - SEA_WIDTH * scale) / 2;
    const oy = (mh - SEA_HEIGHT * scale) / 2;

    mapCtx.save();
    mapCtx.translate(ox, oy);
    mapCtx.scale(scale, scale);

    // 1. Ocean current dashed lines
    mapCtx.strokeStyle = "rgba(186, 230, 253, 0.72)";
    mapCtx.lineWidth = isBigMap ? 38 : 65;
    mapCtx.setLineDash([120, 85]);
    for (let i = 0; i < sea.currents.length; i++) {
      const c = sea.currents[i];
      mapCtx.beginPath();
      mapCtx.moveTo(c.x1, c.y1);
      mapCtx.lineTo(c.x2, c.y2);
      mapCtx.stroke();
    }
    mapCtx.setLineDash([]);

    // 2. Navigation target dashed line
    if (sea.navTargetId) {
      const targetIsl = getIslandById(sea.navTargetId);
      if (targetIsl) {
        const dock = getIslandDockPoint(targetIsl);
        mapCtx.strokeStyle = "#FDE047";
        mapCtx.lineWidth = isBigMap ? 30 : 52;
        mapCtx.setLineDash([90, 65]);
        mapCtx.beginPath();
        mapCtx.moveTo(sea.boat.x, sea.boat.y);
        mapCtx.lineTo(dock.x, dock.y);
        mapCtx.stroke();
        mapCtx.setLineDash([]);
      }
    }

    // 3. Islands
    const islands = getIslandsList();
    for (let i = 0; i < islands.length; i++) {
      const isl = islands[i];
      const pal = isl.palette || {};
      const isTarget = sea.navTargetId === isl.id;

      // Shallow ring
      mapCtx.fillStyle = "rgba(103, 232, 249, 0.35)";
      mapCtx.beginPath(); mapCtx.arc(isl.seaX, isl.seaY, isl.seaR + 75, 0, Math.PI * 2); mapCtx.fill();

      // Sand rim
      mapCtx.fillStyle = pal.sand || "#FFE59E";
      mapCtx.beginPath(); mapCtx.arc(isl.seaX, isl.seaY, isl.seaR + 12, 0, Math.PI * 2); mapCtx.fill();

      // Ground
      mapCtx.fillStyle = pal.ground || "#84D96C";
      mapCtx.strokeStyle = isTarget ? "#FDE047" : "#FFFFFF";
      mapCtx.lineWidth = isTarget ? 48 : 26;
      mapCtx.beginPath(); mapCtx.arc(isl.seaX, isl.seaY, isl.seaR - 22, 0, Math.PI * 2); mapCtx.fill(); mapCtx.stroke();

      // Icon
      mapCtx.font = isBigMap ? "220px sans-serif" : "290px sans-serif";
      mapCtx.textAlign = "center";
      mapCtx.textBaseline = "middle";
      mapCtx.fillText(isl.icon, isl.seaX, isl.seaY - (isBigMap ? 20 : 0));

      // Big map name + stamp badge
      if (isBigMap) {
        mapCtx.font = "900 120px system-ui, -apple-system, sans-serif";
        mapCtx.fillStyle = "#FFFFFF";
        mapCtx.strokeStyle = "#0F172A";
        mapCtx.lineWidth = 18;
        mapCtx.strokeText(isl.shortTitle, isl.seaX, isl.seaY + isl.seaR + 115);
        mapCtx.fillText(isl.shortTitle, isl.seaX, isl.seaY + isl.seaR + 115);

        if (Array.isArray(isl.stamps) && isl.stamps.length > 0) {
          const done = countIslandStamps(isl, stampsObj);
          const total = isl.stamps.length;
          const badge = `🏅 ${done}/${total}`;
          mapCtx.font = "800 105px system-ui, -apple-system, sans-serif";
          mapCtx.strokeText(badge, isl.seaX, isl.seaY + isl.seaR + 240);
          mapCtx.fillStyle = done >= total ? "#FDE047" : "#FEF9C3";
          mapCtx.fillText(badge, isl.seaX, isl.seaY + isl.seaR + 240);
        }
      }
    }

    // 4. Boat Position Marker
    const bx = sea.boat.x;
    const by = sea.boat.y;
    const mr = isBigMap ? 120 : 185;
    mapCtx.fillStyle = "#23202E";
    mapCtx.strokeStyle = "#FDE047";
    mapCtx.lineWidth = isBigMap ? 38 : 62;
    mapCtx.beginPath(); mapCtx.arc(bx, by, mr, 0, Math.PI * 2); mapCtx.fill(); mapCtx.stroke();

    mapCtx.save();
    mapCtx.translate(bx, by);
    mapCtx.rotate(sea.boat.angle || 0);
    mapCtx.fillStyle = "#FFFFFF";
    mapCtx.beginPath();
    mapCtx.moveTo(mr * 0.65, 0);
    mapCtx.lineTo(-mr * 0.45, -mr * 0.45);
    mapCtx.lineTo(-mr * 0.25, 0);
    mapCtx.lineTo(-mr * 0.45, mr * 0.45);
    mapCtx.closePath();
    mapCtx.fill();
    mapCtx.restore();

    mapCtx.restore();
  }

  window.MochiSeaVoyage = {
    SEA_WIDTH,
    SEA_HEIGHT,
    getUnlockedBoats,
    getBoatById,
    createSeaState,
    getIslandDockPoint,
    enterSeaFromIsland,
    setSeaTarget,
    setNavTarget,
    updateSea,
    renderSea,
    renderSeaMap
  };
})();
