/**
 * Studio-Polished Audio Engine, Warm Reverb Mastering, Adaptive Storybook BGM & Nature Ambience
 *  - Warm Studio Voice Chain: Low-Shelf Warmth + Air Presence EQ + Cozy Room Convolver Reverb
 *    (eliminates "dry" TTS voice feel!) + Smooth BGM Ducking while Mochi speaks
 *  - Generative Multi-Instrument Storybook BGM (Kalimba/Marimba + Plucked Ukulele + Soft Bass)
 *    adapting automatically to Sunny / Rainstorm / Starry Lullaby / Beach & Snow!
 *  - Continuous Nature Soundscape: Gentle Rain Patter, Chirping Birds, Night Crickets,
 *    Ocean Surf near beach, & Rhythmic Footsteps (grass / wood / puddle / snow / car)
 */
(function () {
  "use strict";

  const BASE_PATH = "assets/audio/en/";
  const VOICE_CACHE_VER = "cherry1";
  const MAX_DECODED_BUFFERS = 48;
  let audioCtx = null;
  let unlocked = false;
  let bgmEnabled = true;
  let isVoiceSpeaking = false;
  let sharedHtmlAudio = null;

  // Mastering & Bus Nodes
  let masterOut = null;
  let voiceDryGain = null;
  let voiceWetGain = null;
  let sfxBus = null;
  let bgmBus = null;
  let ambienceBus = null;
  let reverbNode = null;

  // Continuous rain/surf noise nodes
  let rainGainNode = null;
  let surfGainNode = null;
  let currentWeatherMode = "sunny";
  let oceanProximity = 0; // 0..1

  let currentVoiceSource = null;
  let currentHtmlAudio = null;
  let voicePlayToken = 0;

  const bufferCache = new Map();
  const pendingBufferLoads = new Map();
  const missingIds = new Set();
  const nativeVoiceResolvers = new Map();

  function setWebAudioSessionPlayback() {
    // Safari 16.4+ / iPadOS: route Web Audio through .playback so sound works even with Silent Mode ON!
    try {
      if (navigator.audioSession && navigator.audioSession.type !== "playback") {
        navigator.audioSession.type = "playback";
      }
    } catch (_) {}
  }

  function cacheDecodedBuffer(voiceId, buf) {
    if (bufferCache.has(voiceId)) {
      bufferCache.delete(voiceId);
    }
    bufferCache.set(voiceId, buf);
    while (bufferCache.size > MAX_DECODED_BUFFERS) {
      const oldestKey = bufferCache.keys().next().value;
      if (oldestKey === undefined) break;
      bufferCache.delete(oldestKey);
    }
  }

  function getNativeAudioBridge() {
    try {
      if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.mochiAudio) {
        return window.webkit.messageHandlers.mochiAudio;
      }
    } catch (_) {}
    return null;
  }

  function isNativeApp() {
    return Boolean(getNativeAudioBridge());
  }

  function decodeAudioDataCompat(ctx, arrayBuffer) {
    return new Promise((resolve, reject) => {
      try {
        const p = ctx.decodeAudioData(
          arrayBuffer,
          (decoded) => resolve(decoded),
          (err) => reject(err || new Error("decodeAudioData failed"))
        );
        if (p && typeof p.then === "function") {
          p.then(resolve).catch(reject);
        }
      } catch (err) {
        reject(err);
      }
    });
  }

  // Build warm stereo exponential room reverb impulse (0.58s cozy wooden storybook room)
  function createWarmRoomImpulse(ctx) {
    const rate = ctx.sampleRate;
    const duration = 0.58;
    const length = Math.floor(rate * duration);
    const impulse = ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const t = i / length;
        // Early reflections + smooth warm damped tail
        const env = Math.pow(1 - t, 2.6);
        const early = i < rate * 0.035 && i % 180 < 8 ? 0.45 : 0;
        data[i] = ((Math.random() * 2 - 1) * 0.7 + early) * env;
      }
    }
    return impulse;
  }

  function createPinkNoiseBuffer(ctx, seconds = 3.0) {
    const rate = ctx.sampleRate;
    const len = Math.floor(rate * seconds);
    const buf = ctx.createBuffer(1, len, rate);
    const out = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
      b6 = white * 0.115926;
    }
    return buf;
  }

  function ensureContext() {
    setWebAudioSessionPlayback();
    if (!audioCtx || audioCtx.state === "closed") {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
      audioCtx.onstatechange = () => {
        if (audioCtx && audioCtx.state === "running") {
          updateAmbienceGains();
          duckBgm(isVoiceSpeaking);
        }
      };
      setupAudioGraph(audioCtx);
    }
    if (audioCtx && (audioCtx.state === "suspended" || audioCtx.state === "interrupted")) {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function setupAudioGraph(ctx) {
    // Master gentle compressor so voices, BGM & SFX blend smoothly without clipping
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 18;
    comp.ratio.value = 3.5;
    comp.attack.value = 0.006;
    comp.release.value = 0.18;
    comp.connect(ctx.destination);
    masterOut = comp;

    // Cozy Room Convolver Reverb with warm lowpass damping (3400 Hz)
    reverbNode = ctx.createConvolver();
    reverbNode.buffer = createWarmRoomImpulse(ctx);
    const revFilter = ctx.createBiquadFilter();
    revFilter.type = "lowpass";
    revFilter.frequency.value = 3400;
    reverbNode.connect(revFilter);
    revFilter.connect(masterOut);

    // Voice Mastering EQ Chain (adds body warmth + sweet clarity + stereo room ambience)
    voiceDryGain = ctx.createGain();
    voiceDryGain.gain.value = 0.96;
    voiceDryGain.connect(masterOut);

    voiceWetGain = ctx.createGain();
    voiceWetGain.gain.value = 0.13; // Gentle studio air tailored for warm Bailian Cherry voice
    voiceWetGain.connect(reverbNode);

    // SFX Bus (also sends 26% to warm room reverb!)
    sfxBus = ctx.createGain();
    sfxBus.gain.value = 0.9;
    sfxBus.connect(masterOut);
    const sfxRevSend = ctx.createGain();
    sfxRevSend.gain.value = 0.28;
    sfxBus.connect(sfxRevSend);
    sfxRevSend.connect(reverbNode);

    // BGM Bus (ducks smoothly when Mochi speaks!)
    bgmBus = ctx.createGain();
    bgmBus.gain.value = 0.55;
    bgmBus.connect(masterOut);
    const bgmRevSend = ctx.createGain();
    bgmRevSend.gain.value = 0.34;
    bgmBus.connect(bgmRevSend);
    bgmRevSend.connect(reverbNode);

    // Nature Ambience Bus (Rain patter + Ocean surf + Birds/Crickets)
    ambienceBus = ctx.createGain();
    ambienceBus.gain.value = 0.75;
    ambienceBus.connect(masterOut);

    // Continuous looping Pink-Noise Rain Patter & Ocean Surf
    const noiseBuf = createPinkNoiseBuffer(ctx, 3.2);

    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = noiseBuf;
    rainSrc.loop = true;
    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = "bandpass";
    rainFilter.frequency.value = 1350;
    rainFilter.Q.value = 0.65;
    rainGainNode = ctx.createGain();
    rainGainNode.gain.value = 0.0001;
    rainSrc.connect(rainFilter);
    rainFilter.connect(rainGainNode);
    rainGainNode.connect(ambienceBus);
    rainSrc.start(0);

    const surfSrc = ctx.createBufferSource();
    surfSrc.buffer = noiseBuf;
    surfSrc.loop = true;
    const surfFilter = ctx.createBiquadFilter();
    surfFilter.type = "lowpass";
    surfFilter.frequency.value = 460;
    surfGainNode = ctx.createGain();
    surfGainNode.gain.value = 0.0001;
    surfSrc.connect(surfFilter);
    surfFilter.connect(surfGainNode);
    surfGainNode.connect(ambienceBus);
    surfSrc.start(0);

    startStorybookMusicScheduler();
  }

  function duckBgm(isSpeaking) {
    isVoiceSpeaking = Boolean(isSpeaking);
    if (!audioCtx || !bgmBus) return;
    const now = audioCtx.currentTime;
    const target = !bgmEnabled ? 0.0001 : (isVoiceSpeaking ? 0.22 : 0.55);
    bgmBus.gain.cancelScheduledValues(now);
    bgmBus.gain.setTargetAtTime(target, now, isVoiceSpeaking ? 0.05 : 0.22);
  }

  function kickSilentBuffer(ctx) {
    try {
      const silent = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = silent;
      src.connect(ctx.destination);
      src.start(0);
    } catch (_) {}
  }

  function unlock() {
    setWebAudioSessionPlayback();
    const bridge = getNativeAudioBridge();
    if (bridge) {
      try { bridge.postMessage({ action: "ensureSession" }); } catch (_) {}
    }

    if (!sharedHtmlAudio) {
      try {
        sharedHtmlAudio = new Audio();
        sharedHtmlAudio.preload = "auto";
        sharedHtmlAudio.playsInline = true;
      } catch (_) {}
    }

    const ctx = ensureContext();
    if (!ctx) return;

    const needsWake = !unlocked || ctx.state === "suspended" || ctx.state === "interrupted";
    if (ctx.state === "suspended" || ctx.state === "interrupted") {
      ctx.resume().then(() => {
        updateAmbienceGains();
        duckBgm(isVoiceSpeaking);
      }).catch(() => {});
    }
    if (needsWake) {
      kickSilentBuffer(ctx);
      unlocked = true;
      updateAmbienceGains();
      duckBgm(isVoiceSpeaking);
    }
  }

  function recoverAudio() {
    setWebAudioSessionPlayback();
    const bridge = getNativeAudioBridge();
    if (bridge) {
      try { bridge.postMessage({ action: "ensureSession" }); } catch (_) {}
    }
    if (!audioCtx) return;
    if (audioCtx.state === "closed") {
      ensureContext();
      return;
    }
    if (audioCtx.state === "suspended" || audioCtx.state === "interrupted") {
      audioCtx.resume().then(() => {
        kickSilentBuffer(audioCtx);
        updateAmbienceGains();
        duckBgm(isVoiceSpeaking);
      }).catch(() => {});
    } else if (audioCtx.state === "running") {
      updateAmbienceGains();
      duckBgm(isVoiceSpeaking);
    }
  }

  ["pointerdown", "touchstart", "touchend", "click", "keydown"].forEach((ev) => {
    window.addEventListener(ev, unlock, { passive: true, capture: true });
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      recoverAudio();
    }
  });
  window.addEventListener("pageshow", recoverAudio);
  window.addEventListener("focus", recoverAudio);

  // ==================== GENERATIVE STORYBOOK BGM & NATURE SOUNDSCAPE ====================
  let bgmTimer = null;
  let stepIndex = 0;

  // Cheerful C-major / F-major pentatonic storybook progressions (Kalimba + Ukulele + Soft Bass)
  const CHORDS_SUNNY = [
    [261.63, 329.63, 392.00, 523.25], // C
    [220.00, 261.63, 329.63, 440.00], // Am7
    [174.61, 261.63, 349.23, 440.00], // Fadd9
    [196.00, 293.66, 392.00, 493.88]  // G6
  ];
  const MELODY_SUNNY = [
    523.25, 659.25, 783.99, 659.25,  880.00, 783.99, 659.25, 587.33,
    523.25, 587.33, 659.25, 783.99,  659.25, 0,      587.33, 0,
    698.46, 880.00, 783.99, 659.25,  587.33, 659.25, 523.25, 440.00,
    392.00, 523.25, 587.33, 659.25,  523.25, 0,      0,      0
  ];

  // Cozy Rainy Day mellow marimba & warm pad progression
  const MELODY_RAIN = [
    659.25, 0, 587.33, 523.25,  0, 440.00, 523.25, 0,
    587.33, 0, 523.25, 440.00,  392.00, 0, 0, 0
  ];

  // Starry Lullaby celesta music-box melody
  const MELODY_NIGHT = [
    783.99, 0, 659.25, 0,  1046.5, 0, 880.00, 0,
    783.99, 0, 587.33, 0,  659.25, 0, 0,      0
  ];

  function playKalimbaNote(ctx, freq, time, dur = 0.34, vol = 0.12, type = "sine") {
    if (!freq || !bgmBus) return;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const otGain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);
    // Tiny warm kalimba tine chime overtone (3x harmonic, very brief)
    overtone.type = "sine";
    overtone.frequency.setValueAtTime(freq * 3, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    otGain.gain.setValueAtTime(vol * 0.18, time);
    otGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.045);

    osc.connect(gain);
    overtone.connect(otGain);
    otGain.connect(gain);
    gain.connect(bgmBus);

    osc.start(time);
    overtone.start(time);
    osc.stop(time + dur + 0.03);
    overtone.stop(time + 0.06);
  }

  function playBirdChirp(ctx) {
    if (!ambienceBus || currentWeatherMode !== "sunny") return;
    const t = ctx.currentTime + 0.05;
    const base = 1850 + Math.random() * 550;
    [0, 0.11].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(base + idx * 140, t + offset);
      osc.frequency.exponentialRampToValueAtTime(base + 620, t + offset + 0.075);
      g.gain.setValueAtTime(0.0001, t + offset);
      g.gain.linearRampToValueAtTime(0.045, t + offset + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + offset + 0.085);
      osc.connect(g);
      g.connect(ambienceBus);
      osc.start(t + offset);
      osc.stop(t + offset + 0.1);
    });
  }

  function playNightCricket(ctx) {
    if (!ambienceBus || currentWeatherMode !== "night") return;
    const t = ctx.currentTime + 0.04;
    for (let i = 0; i < 3; i++) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(4150, t + i * 0.045);
      g.gain.setValueAtTime(0.0001, t + i * 0.045);
      g.gain.linearRampToValueAtTime(0.022, t + i * 0.045 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.045 + 0.032);
      osc.connect(g);
      g.connect(ambienceBus);
      osc.start(t + i * 0.045);
      osc.stop(t + i * 0.045 + 0.038);
    }
  }

  function startStorybookMusicScheduler() {
    if (bgmTimer) clearInterval(bgmTimer);
    // 260ms per 8th-note step (~115 BPM gentle cozy bounce)
    bgmTimer = setInterval(() => {
      if (!audioCtx || audioCtx.state !== "running") return;
      const now = audioCtx.currentTime + 0.03;

      // Ambient nature life (birds in sunny weather, crickets at night, ocean wave swell)
      if (stepIndex % 19 === 3 && Math.random() < 0.65) {
        if (currentWeatherMode === "sunny") playBirdChirp(audioCtx);
        else if (currentWeatherMode === "night") playNightCricket(audioCtx);
      }

      if (surfGainNode && oceanProximity > 0.05) {
        const swell = 0.04 + Math.sin(now * 0.7) * 0.025;
        surfGainNode.gain.setTargetAtTime(oceanProximity * Math.max(0.015, swell), now, 0.25);
      }

      if (!bgmEnabled) {
        stepIndex++;
        return;
      }

      const chordIdx = Math.floor(stepIndex / 8) % CHORDS_SUNNY.length;
      const chord = CHORDS_SUNNY[chordIdx];
      const beatInBar = stepIndex % 8;

      if (currentWeatherMode === "rainy") {
        // Gentle soothing rainy-day marimba drops
        const note = MELODY_RAIN[stepIndex % MELODY_RAIN.length];
        if (note) playKalimbaNote(audioCtx, note, now, 0.45, 0.09, "sine");
        if (beatInBar === 0) {
          playKalimbaNote(audioCtx, chord[0], now, 0.9, 0.08, "triangle");
          playKalimbaNote(audioCtx, chord[2], now + 0.04, 0.7, 0.06, "sine");
        }
      } else if (currentWeatherMode === "night") {
        // Dreamy music-box lullaby
        const note = MELODY_NIGHT[stepIndex % MELODY_NIGHT.length];
        if (note) playKalimbaNote(audioCtx, note, now, 0.65, 0.085, "sine");
        if (beatInBar === 0) {
          playKalimbaNote(audioCtx, chord[0] * 2, now, 0.85, 0.05, "sine");
        }
      } else {
        // Cheerful Sunny Storybook Ukulele + Kalimba Stroll!
        const note = MELODY_SUNNY[stepIndex % MELODY_SUNNY.length];
        if (note) {
          playKalimbaNote(audioCtx, note, now, 0.32, 0.11, "sine");
        }
        // Warm pizzicato bass on beats 0 and 4
        if (beatInBar === 0 || beatInBar === 4) {
          const bassFreq = beatInBar === 0 ? chord[0] * 0.5 : chord[2] * 0.5;
          playKalimbaNote(audioCtx, bassFreq, now, 0.38, 0.13, "triangle");
        }
        // Plucked ukulele off-beat strum on beats 2 and 6
        if (beatInBar === 2 || beatInBar === 6) {
          chord.slice(1).forEach((cf, i) => {
            playKalimbaNote(audioCtx, cf, now + i * 0.018, 0.22, 0.048, "triangle");
          });
        }
      }

      stepIndex++;
    }, 260);
  }

  function updateAmbienceGains() {
    if (!audioCtx || !rainGainNode || !surfGainNode) return;
    const now = audioCtx.currentTime;
    const rainVol = currentWeatherMode === "rainy" ? 0.36 : 0.0001;
    rainGainNode.gain.setTargetAtTime(rainVol, now, 0.35);
    if (oceanProximity <= 0.05) {
      surfGainNode.gain.setTargetAtTime(0.0001, now, 0.3);
    }
  }

  function setAmbienceState(weatherMode, beachProximity = 0) {
    currentWeatherMode = weatherMode || "sunny";
    oceanProximity = Math.max(0, Math.min(1, beachProximity || 0));
    updateAmbienceGains();
  }

  function toggleBgm() {
    unlock();
    bgmEnabled = !bgmEnabled;
    duckBgm(false);
    return bgmEnabled;
  }

  function isBgmEnabled() {
    return bgmEnabled;
  }

  // ==================== WARM REVERB & NATIVE iPAD VOICE PLAYBACK ====================
  function stopVoice() {
    voicePlayToken += 1;

    const bridge = getNativeAudioBridge();
    if (bridge) {
      try { bridge.postMessage({ action: "stopVoice" }); } catch (_) {}
    }
    nativeVoiceResolvers.forEach((cb) => {
      try { cb(true); } catch (_) {}
    });
    nativeVoiceResolvers.clear();

    if (currentVoiceSource) {
      try {
        currentVoiceSource.onended = null;
        currentVoiceSource.stop();
      } catch (_) {}
      currentVoiceSource = null;
    }
    if (currentHtmlAudio) {
      try {
        currentHtmlAudio.pause();
        currentHtmlAudio.currentTime = 0;
      } catch (_) {}
      currentHtmlAudio = null;
    }
    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
    duckBgm(false);
  }

  async function loadBuffer(voiceId) {
    if (bufferCache.has(voiceId)) {
      const hit = bufferCache.get(voiceId);
      cacheDecodedBuffer(voiceId, hit); // refresh LRU recency
      return hit;
    }
    if (missingIds.has(voiceId)) return null;
    if (pendingBufferLoads.has(voiceId)) return pendingBufferLoads.get(voiceId);

    const ctx = ensureContext();
    if (!ctx) return null;

    const loader = (async () => {
      try {
        const res = await fetch(`${BASE_PATH}${voiceId}.mp3?v=${VOICE_CACHE_VER}`);
        if (!res.ok) {
          missingIds.add(voiceId);
          return null;
        }
        const arr = await res.arrayBuffer();
        const buf = await decodeAudioDataCompat(ctx, arr.slice(0));
        cacheDecodedBuffer(voiceId, buf);
        return buf;
      } catch (_) {
        return null;
      } finally {
        pendingBufferLoads.delete(voiceId);
      }
    })();

    pendingBufferLoads.set(voiceId, loader);
    return loader;
  }

  function hasBundledMp3(voiceId) {
    if (!voiceId) return false;
    const manifest = window.MOCHI_VOICE_FILES;
    if (manifest && typeof manifest.has === "function") {
      return manifest.has(String(voiceId));
    }
    if (Array.isArray(manifest)) {
      return manifest.includes(String(voiceId));
    }
    return true;
  }

  function lookupVoiceText(voiceId) {
    const data = window.MOCHI_DATA;
    if (!data || !voiceId) return "";
    if (Array.isArray(data.commonVoices)) {
      const hit = data.commonVoices.find((v) => v && v.id === voiceId);
      if (hit && hit.text) return hit.text;
    }
    if (Array.isArray(data.distractors)) {
      const hit = data.distractors.find((d) => d && d.voiceId === voiceId);
      if (hit && hit.text) return hit.text;
    }
    if (Array.isArray(data.items)) {
      for (const it of data.items) {
        if (`ask_${it.id}` === voiceId) return it.askText;
        if (`word_${it.id}` === voiceId) return it.wordText;
        if (`react_${it.id}` === voiceId) return it.reactText;
      }
    }
    return "";
  }

  function pickFriendlyEnglishVoice() {
    try {
      const voices = window.speechSynthesis ? window.speechSynthesis.getVoices() : [];
      if (!voices || voices.length === 0) return null;
      const enVoices = voices.filter((v) => /^en(-|_)/i.test(v.lang || ""));
      const preferred = ["Samantha", "Aria", "Jenny", "Ana", "Karen", "Google US English", "Zira", "Ava", "Nicky"];
      for (const name of preferred) {
        const match = enVoices.find((v) => (v.name || "").includes(name));
        if (match) return match;
      }
      return enVoices[0] || null;
    } catch (_) {
      return null;
    }
  }

  function speakFallback(text, token, maxWaitMs) {
    return new Promise((resolve) => {
      if (!window.speechSynthesis || !text || token !== voicePlayToken) return resolve(false);
      let settled = false;
      const done = (ok) => { if (!settled) { settled = true; resolve(ok); } };
      const timer = setTimeout(() => done(true), maxWaitMs);
      try {
        const cleanText = String(text).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "").trim();
        if (!cleanText) { clearTimeout(timer); return done(false); }
        const utter = new SpeechSynthesisUtterance(cleanText);
        utter.lang = "en-US";
        const friendly = pickFriendlyEnglishVoice();
        if (friendly) utter.voice = friendly;
        utter.rate = 0.98;
        utter.pitch = 1.15;
        utter.onend = () => { clearTimeout(timer); done(true); };
        utter.onerror = () => { clearTimeout(timer); done(false); };
        window.speechSynthesis.speak(utter);
      } catch (_) {
        clearTimeout(timer);
        done(false);
      }
    });
  }

  function _onNativeVoiceEnded(token, ok) {
    const cb = nativeVoiceResolvers.get(token);
    if (cb) {
      nativeVoiceResolvers.delete(token);
      cb(Boolean(ok));
    }
  }

  function _onNativeAudioRecover() {
    recoverAudio();
  }

  function playVoice(voiceId, fallbackText, options = {}) {
    stopVoice();
    const myToken = voicePlayToken;
    const maxWaitMs = options.maxWaitMs || 3800;
    const volume = options.volume != null ? options.volume : 1.05;
    const resolvedFallback = lookupVoiceText(voiceId) || fallbackText || "";

    return new Promise(async (resolve) => {
      let settled = false;
      let safetyTimer = null;
      const finish = () => {
        if (settled) return;
        settled = true;
        if (safetyTimer) clearTimeout(safetyTimer);
        nativeVoiceResolvers.delete(myToken);
        if (myToken === voicePlayToken) duckBgm(false);
        resolve();
      };
      safetyTimer = setTimeout(finish, Math.max(maxWaitMs, 4800));

      try {
        const ctx = ensureContext();
        duckBgm(true);

        // 0. If this voiceId has no pre-generated MP3 yet, speak immediately via Web Speech (zero 404s!)
        const mp3Available = Boolean(voiceId) && !missingIds.has(voiceId) && hasBundledMp3(voiceId);
        if (!mp3Available) {
          await speakFallback(resolvedFallback, myToken, Math.max(2200, maxWaitMs));
          return finish();
        }

        // 1. NATIVE iPAD APP FAST PATH (AVAudioPlayer from bundled .app resources - zero latency, ignores mute!)
        const bridge = getNativeAudioBridge();
        if (bridge && voiceId && !missingIds.has(voiceId)) {
          const nativeOk = await new Promise((resNative) => {
            nativeVoiceResolvers.set(myToken, (ok) => resNative(ok));
            try {
              bridge.postMessage({
                action: "playVoice",
                voiceId: String(voiceId),
                token: myToken,
                volume: Math.min(1.0, Math.max(0.1, volume))
              });
            } catch (_) {
              nativeVoiceResolvers.delete(myToken);
              resNative(false);
            }
          });
          if (myToken !== voicePlayToken) return finish();
          if (nativeOk) return finish();
          // If native couldn't find file, fall through to Web Audio / TTS fallback
        }

        // 2. WEB AUDIO PATH (with iOS suspended/interrupted recovery wait)
        if (ctx && (ctx.state === "suspended" || ctx.state === "interrupted")) {
          try {
            await Promise.race([
              ctx.resume(),
              new Promise((r) => setTimeout(r, 350))
            ]);
          } catch (_) {}
        }

        const buf = await loadBuffer(voiceId);
        if (myToken !== voicePlayToken) return finish();

        if (buf && ctx) {
          if (ctx.state === "suspended" || ctx.state === "interrupted") {
            try {
              await Promise.race([
                ctx.resume(),
                new Promise((r) => setTimeout(r, 250))
              ]);
            } catch (_) {}
          }
          if (myToken !== voicePlayToken) return finish();

          if (ctx.state === "running") {
            clearTimeout(safetyTimer);
            safetyTimer = setTimeout(finish, Math.max(maxWaitMs, Math.ceil(buf.duration * 1000) + 600));

            const src = ctx.createBufferSource();
            src.buffer = buf;

            // Subtle Studio Voice Polish tuned for Bailian Qwen3-TTS Cherry
            const warmEQ = ctx.createBiquadFilter();
            warmEQ.type = "lowshelf";
            warmEQ.frequency.value = 240;
            warmEQ.gain.value = 1.2;

            const airEQ = ctx.createBiquadFilter();
            airEQ.type = "peaking";
            airEQ.frequency.value = 3600;
            airEQ.Q.value = 0.9;
            airEQ.gain.value = 1.1;

            const gain = ctx.createGain();
            gain.gain.value = volume;

            src.connect(warmEQ);
            warmEQ.connect(airEQ);
            airEQ.connect(gain);
            gain.connect(voiceDryGain);
            gain.connect(voiceWetGain); // Sends to cozy room reverb!

            currentVoiceSource = src;
            src.onended = () => {
              if (currentVoiceSource === src) currentVoiceSource = null;
              finish();
            };
            src.start(0);
            return;
          }
        }

        // 3. HTML5 AUDIO FALLBACK (reuse pre-unlocked element on iPadOS if available)
        if (!missingIds.has(voiceId)) {
          const audio = sharedHtmlAudio || new Audio();
          audio.pause();
          audio.preload = "auto";
          audio.playsInline = true;
          audio.volume = Math.min(1, volume);
          audio.src = `${BASE_PATH}${voiceId}.mp3?v=${VOICE_CACHE_VER}`;
          currentHtmlAudio = audio;
          const cleanup = () => {
            audio.onended = null;
            audio.onerror = null;
            if (currentHtmlAudio === audio) currentHtmlAudio = null;
            finish();
          };
          audio.onended = cleanup;
          audio.onerror = async () => {
            if (myToken !== voicePlayToken) return cleanup();
            await speakFallback(resolvedFallback, myToken, 2200);
            cleanup();
          };
          const p = audio.play();
          if (p && typeof p.catch === "function") {
            p.catch(async () => {
              if (myToken !== voicePlayToken) return cleanup();
              await speakFallback(resolvedFallback, myToken, 2200);
              cleanup();
            });
          }
          return;
        }

        await speakFallback(resolvedFallback, myToken, 2200);
        finish();
      } catch (_) {
        finish();
      }
    });
  }

  function preload(voiceIds) {
    if (!Array.isArray(voiceIds) || isNativeApp()) return;
    voiceIds.forEach((id) => {
      if (id && !bufferCache.has(id) && !missingIds.has(id) && hasBundledMp3(id)) {
        loadBuffer(id).catch(() => {});
      }
    });
  }

  // ==================== REVERB-ENHANCED FOLEY & FOOTSTEPS ====================
  function tone(ctx, freqStart, freqEnd, dur, type = "sine", vol = 0.16, delay = 0) {
    const out = sfxBus || ctx.destination;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(35, freqStart), t);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(35, freqEnd), t + dur);
    }
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + Math.min(0.015, dur * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(out);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function noiseBurst(ctx, dur, filterFreq, vol = 0.12, delay = 0, q = 1.2) {
    const out = sfxBus || ctx.destination;
    const t = ctx.currentTime + delay;
    const sampleRate = ctx.sampleRate;
    const len = Math.floor(sampleRate * dur);
    const buf = ctx.createBuffer(1, len, sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(filterFreq, t);
    filter.Q.setValueAtTime(q, t);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    src.start(t);
  }

  function playSfx(name) {
    const ctx = ensureContext();
    if (!ctx) return;
    if (ctx.state === "suspended" || ctx.state === "interrupted") {
      ctx.resume().catch(() => {});
    }
    if (ctx.state !== "running") return;

    try {
      switch (name) {
        case "step_grass":
          noiseBurst(ctx, 0.045, 950 + Math.random() * 220, 0.045, 0, 1.4);
          tone(ctx, 150, 95, 0.04, "sine", 0.035);
          break;
        case "step_wood":
          tone(ctx, 260 + Math.random() * 40, 140, 0.045, "triangle", 0.06);
          break;
        case "step_snow":
          noiseBurst(ctx, 0.055, 2400, 0.05, 0, 1.1);
          break;
        case "step_car":
          tone(ctx, 95 + Math.random() * 15, 78, 0.06, "triangle", 0.045);
          break;
        case "thunder_soft":
          noiseBurst(ctx, 0.75, 130, 0.22, 0, 0.7);
          tone(ctx, 95, 42, 0.65, "sine", 0.14);
          break;
        case "umbrella_open":
          noiseBurst(ctx, 0.14, 1500, 0.14, 0, 1.0);
          tone(ctx, 340, 760, 0.16, "triangle", 0.18, 0.03);
          break;
        case "pop":
          tone(ctx, 310, 700, 0.13, "sine", 0.2);
          break;
        case "open_door":
          tone(ctx, 240, 440, 0.12, "triangle", 0.15);
          tone(ctx, 440, 760, 0.15, "sine", 0.16, 0.08);
          break;
        case "open_lid":
          noiseBurst(ctx, 0.09, 1400, 0.1, 0, 1.4);
          tone(ctx, 340, 780, 0.16, "sine", 0.18, 0.04);
          break;
        case "close":
          tone(ctx, 340, 170, 0.11, "triangle", 0.12);
          break;
        case "whoosh":
          noiseBurst(ctx, 0.22, 950, 0.11, 0, 0.9);
          tone(ctx, 560, 260, 0.2, "sine", 0.09);
          break;
        case "snap":
          tone(ctx, 523.25, 783.99, 0.14, "sine", 0.18);
          tone(ctx, 783.99, 1046.5, 0.2, "triangle", 0.16, 0.06);
          break;
        case "crunch":
        case "munch":
          noiseBurst(ctx, 0.07, 2200, 0.16, 0, 1.8);
          noiseBurst(ctx, 0.06, 1750, 0.15, 0.11, 1.6);
          noiseBurst(ctx, 0.07, 2400, 0.15, 0.22, 2.0);
          break;
        case "sparkle":
        case "dress":
          [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
            tone(ctx, f, f * 1.02, 0.24, "sine", 0.12, i * 0.055);
          });
          break;
        case "sour":
          tone(ctx, 640, 210, 0.24, "sawtooth", 0.09);
          tone(ctx, 420, 880, 0.15, "triangle", 0.12, 0.18);
          break;
        case "freeze":
          [1318, 1568, 1760, 2093].forEach((f, i) => {
            tone(ctx, f, f + 30, 0.16, "sine", 0.09, i * 0.05);
          });
          break;
        case "ew":
          tone(ctx, 320, 145, 0.22, "sawtooth", 0.09);
          tone(ctx, 210, 115, 0.24, "triangle", 0.1, 0.16);
          break;
        case "giggle":
        case "tickle":
          [560, 740, 620, 860].forEach((f, i) => {
            tone(ctx, f, f + 120, 0.09, "sine", 0.14, i * 0.065);
          });
          break;
        case "boing":
          tone(ctx, 190, 580, 0.2, "sine", 0.2);
          tone(ctx, 580, 310, 0.18, "sine", 0.15, 0.14);
          break;
        case "quack":
          tone(ctx, 520, 360, 0.11, "sawtooth", 0.08);
          tone(ctx, 490, 310, 0.14, "sawtooth", 0.08, 0.14);
          break;
        case "bark":
          tone(ctx, 290, 190, 0.09, "triangle", 0.13);
          tone(ctx, 330, 210, 0.11, "triangle", 0.13, 0.13);
          break;
        case "tweet":
          tone(ctx, 1320, 1980, 0.11, "sine", 0.12);
          tone(ctx, 1480, 2240, 0.13, "sine", 0.12, 0.12);
          break;
        case "beep":
          tone(ctx, 660, 660, 0.1, "triangle", 0.15);
          tone(ctx, 830, 830, 0.15, "triangle", 0.15, 0.12);
          break;
        case "guitar":
          [261.63, 329.63, 392.0, 523.25, 659.25].forEach((f, i) => {
            tone(ctx, f, f * 0.997, 0.72, "triangle", 0.12, i * 0.032);
          });
          break;
        case "drum":
          tone(ctx, 175, 58, 0.25, "sine", 0.28);
          noiseBurst(ctx, 0.06, 900, 0.14, 0);
          tone(ctx, 220, 78, 0.2, "sine", 0.24, 0.17);
          break;
        case "win":
          [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((f, i) => {
            const d = i < 4 ? i * 0.1 : 0.44 + (i - 4) * 0.12;
            tone(ctx, f, f, 0.34, "triangle", 0.18, d);
            tone(ctx, f * 2, f * 2, 0.22, "sine", 0.08, d);
          });
          break;
        case "splash":
          noiseBurst(ctx, 0.2, 1250, 0.18, 0, 0.9);
          tone(ctx, 380, 690, 0.15, "sine", 0.14, 0.02);
          break;
        case "cast":
          noiseBurst(ctx, 0.16, 1750, 0.11, 0, 1.0);
          tone(ctx, 290, 620, 0.13, "sine", 0.11, 0.01);
          tone(ctx, 620, 340, 0.12, "sine", 0.08, 0.1);
          break;
        case "plop":
          tone(ctx, 480, 210, 0.07, "sine", 0.16, 0);
          tone(ctx, 260, 690, 0.1, "sine", 0.14, 0.055);
          noiseBurst(ctx, 0.08, 1300, 0.08, 0.02, 1.2);
          break;
        case "nibble":
          tone(ctx, 420, 580, 0.075, "sine", 0.1, 0);
          noiseBurst(ctx, 0.045, 1600, 0.05, 0.01, 1.4);
          break;
        case "bite":
          noiseBurst(ctx, 0.18, 1450, 0.16, 0, 0.9);
          tone(ctx, 340, 180, 0.09, "sine", 0.15, 0);
          tone(ctx, 783.99, 783.99, 0.14, "triangle", 0.16, 0.04);
          tone(ctx, 1046.5, 1174.66, 0.2, "triangle", 0.16, 0.14);
          break;
        case "reel":
          for (let i = 0; i < 5; i++) {
            tone(ctx, 560 + i * 38, 420 + i * 28, 0.032, "triangle", 0.075, i * 0.05);
          }
          noiseBurst(ctx, 0.14, 1500, 0.08, 0.04, 1.2);
          break;
        case "fish_miss":
          tone(ctx, 440, 310, 0.16, "triangle", 0.14, 0);
          tone(ctx, 310, 200, 0.24, "sine", 0.13, 0.14);
          noiseBurst(ctx, 0.1, 950, 0.07, 0.02, 1.1);
          break;
        case "dig":
          noiseBurst(ctx, 0.09, 800, 0.16, 0, 1.4);
          noiseBurst(ctx, 0.09, 980, 0.16, 0.12, 1.4);
          tone(ctx, 440, 880, 0.18, "triangle", 0.16, 0.22);
          break;
        case "sizzle":
          noiseBurst(ctx, 0.36, 2500, 0.13, 0, 1.1);
          tone(ctx, 523.25, 783.99, 0.2, "sine", 0.15, 0.24);
          break;
        case "sail":
          tone(ctx, 392, 523.25, 0.26, "triangle", 0.18, 0);
          tone(ctx, 523.25, 659.25, 0.36, "triangle", 0.18, 0.18);
          break;
        case "radar":
          tone(ctx, 784, 1046.5, 0.14, "sine", 0.14, 0);
          tone(ctx, 1046.5, 1318.5, 0.18, "sine", 0.13, 0.12);
          break;
        case "paddle":
          noiseBurst(ctx, 0.2, 620, 0.12, 0, 0.9);
          tone(ctx, 210, 120, 0.22, "sine", 0.08, 0.02);
          break;
        case "mine":
          tone(ctx, 1318.5, 1396.9, 0.09, "triangle", 0.16, 0);
          tone(ctx, 1760, 2093, 0.18, "sine", 0.14, 0.045);
          break;
        case "geyser":
          noiseBurst(ctx, 0.42, 1150, 0.16, 0, 0.7);
          noiseBurst(ctx, 0.3, 1850, 0.12, 0.08, 0.8);
          tone(ctx, 180, 680, 0.36, "sine", 0.11, 0);
          break;
        case "cannon":
          tone(ctx, 165, 58, 0.2, "sine", 0.26, 0);
          noiseBurst(ctx, 0.14, 480, 0.16, 0, 0.9);
          tone(ctx, 280, 760, 0.14, "sine", 0.15, 0.04);
          break;
        case "balloon_pop":
          noiseBurst(ctx, 0.055, 2900, 0.22, 0, 1.4);
          tone(ctx, 740, 180, 0.08, "sine", 0.18, 0);
          break;
        case "ice_bump":
          tone(ctx, 1567.98, 1661.22, 0.11, "sine", 0.14, 0);
          tone(ctx, 2349.32, 2217.46, 0.14, "triangle", 0.11, 0.025);
          break;
        case "radar_ping":
          tone(ctx, 698.46, 698.46, 0.08, "sine", 0.12, 0);
          break;
        case "radar_ping_warm":
          tone(ctx, 880, 880, 0.07, "sine", 0.13, 0);
          tone(ctx, 1046.5, 1046.5, 0.09, "sine", 0.13, 0.08);
          break;
        case "radar_ping_hot":
          tone(ctx, 1174.66, 1244.51, 0.065, "triangle", 0.15, 0);
          tone(ctx, 1567.98, 1567.98, 0.085, "sine", 0.15, 0.07);
          break;
        case "dolphin":
          tone(ctx, 1250, 2100, 0.12, "sine", 0.13, 0);
          tone(ctx, 2100, 1500, 0.09, "sine", 0.11, 0.11);
          tone(ctx, 1480, 2360, 0.14, "sine", 0.13, 0.19);
          break;
        case "whale":
          tone(ctx, 175, 92, 0.72, "sine", 0.18, 0);
          tone(ctx, 262, 138, 0.56, "triangle", 0.07, 0.06);
          noiseBurst(ctx, 0.34, 1350, 0.1, 0.28, 0.8);
          break;
        case "shark_stalk":
          // Playful cartoon "dun-dun!" tease before peekaboo shark leaps
          tone(ctx, 110, 102, 0.14, "triangle", 0.18, 0);
          tone(ctx, 123.5, 116, 0.16, "triangle", 0.2, 0.18);
          noiseBurst(ctx, 0.14, 900, 0.09, 0.1, 1.0);
          break;
        case "shark_jump":
          // Big splash + startled cartoon spring-boing + playful giggle!
          noiseBurst(ctx, 0.34, 1450, 0.22, 0, 0.75);
          tone(ctx, 220, 760, 0.18, "sine", 0.22, 0.02);
          tone(ctx, 760, 320, 0.16, "triangle", 0.16, 0.16);
          tone(ctx, 560, 880, 0.1, "sine", 0.13, 0.3);
          tone(ctx, 640, 960, 0.1, "sine", 0.13, 0.39);
          break;
        case "whale_dive":
          // Bubbly rumble as the friendly whale glides under Mochi's boat
          tone(ctx, 155, 88, 0.45, "sine", 0.17, 0);
          [0, 0.12, 0.24, 0.36].forEach((d, i) => {
            tone(ctx, 320 + i * 75, 580 + i * 95, 0.09, "sine", 0.11, d);
          });
          noiseBurst(ctx, 0.35, 780, 0.11, 0.05, 0.9);
          break;
        case "whale_launch":
          // Towering water spout + joyous ascending harp glissando!
          noiseBurst(ctx, 0.65, 1300, 0.22, 0, 0.65);
          noiseBurst(ctx, 0.45, 2200, 0.15, 0.1, 0.8);
          tone(ctx, 180, 110, 0.45, "sine", 0.18, 0);
          [392, 523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
            tone(ctx, f, f * 1.03, 0.28, "triangle", 0.14, 0.06 + i * 0.055);
          });
          break;
        case "hot_spring":
          // Warm soothing spa bubbles + cozy pentatonic chime!
          [0, 0.11, 0.23, 0.36].forEach((d, i) => {
            tone(ctx, 290 + i * 65, 520 + i * 85, 0.1, "sine", 0.1, d);
          });
          noiseBurst(ctx, 0.38, 680, 0.08, 0.02, 0.85);
          [261.63, 329.63, 392.0, 523.25].forEach((f, i) => {
            tone(ctx, f, f, 0.55, "sine", 0.1, 0.14 + i * 0.065);
          });
          break;
        case "foghorn":
          // Friendly cheerful lighthouse harbor horn + sparkle bell!
          tone(ctx, 196, 194, 0.52, "triangle", 0.18, 0);
          tone(ctx, 293.66, 291, 0.48, "sine", 0.12, 0.02);
          tone(ctx, 783.99, 1046.5, 0.25, "sine", 0.13, 0.38);
          break;
        case "ship_bell":
          // Bright nautical brass ship bell (ding-ding!)
          [0, 0.18].forEach((d) => {
            tone(ctx, 1174.66, 1168, 0.36, "triangle", 0.17, d);
            tone(ctx, 2349.32, 2338, 0.22, "sine", 0.1, d);
          });
          break;
        case "parrot":
          // Playful pirate parrot squawk!
          tone(ctx, 1250, 1950, 0.1, "sawtooth", 0.075, 0);
          tone(ctx, 1950, 1180, 0.11, "sawtooth", 0.07, 0.09);
          tone(ctx, 1380, 2120, 0.12, "triangle", 0.11, 0.22);
          break;
        case "turtle_pop":
          tone(ctx, 340, 620, 0.11, "sine", 0.16, 0);
          tone(ctx, 480, 820, 0.13, "sine", 0.14, 0.09);
          noiseBurst(ctx, 0.12, 1100, 0.09, 0.04, 1.1);
          break;
        case "slide_whoosh":
          // Glossy playful downward rainbow-slide whistle + sparkle pop!
          tone(ctx, 980, 310, 0.56, "sine", 0.17, 0);
          tone(ctx, 1320, 440, 0.48, "triangle", 0.08, 0.04);
          noiseBurst(ctx, 0.44, 1750, 0.09, 0.02, 0.85);
          break;
        case "carousel_chime":
          // Dreamy calliope / music-box merry-go-round chord!
          [523.25, 659.25, 783.99, 1046.5, 783.99].forEach((f, i) => {
            tone(ctx, f, f * 1.005, 0.24, "triangle", 0.11, i * 0.085);
            tone(ctx, f * 2, f * 2, 0.16, "sine", 0.045, i * 0.085);
          });
          break;
        case "ferris_bell":
          // Starlight bell chime for Ferris wheel climb & sky summit!
          [783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => {
            tone(ctx, f, f, 0.36, "sine", 0.12, i * 0.08);
            tone(ctx, f * 2, f * 2, 0.18, "triangle", 0.05, i * 0.08);
          });
          break;
        case "teacup_spin":
          // Whimsical bubbly teacup twirl glissando!
          [440, 554.37, 659.25, 880, 1108.73].forEach((f, i) => {
            tone(ctx, f, f * 1.1, 0.12, "sine", 0.11, i * 0.045);
          });
          break;
        case "swing_whoosh":
          // Gentle breezy sky swing swoosh!
          noiseBurst(ctx, 0.28, 1150, 0.08, 0, 0.8);
          tone(ctx, 320, 560, 0.24, "sine", 0.08, 0.02);
          break;
        case "stamp_win":
          [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
            tone(ctx, f, f, 0.32, "triangle", 0.15, i * 0.07);
          });
          [523.25, 659.25, 783.99, 1046.5].forEach((f) => {
            tone(ctx, f, f, 0.5, "sine", 0.09, 0.32);
          });
          break;
        case "piano_0":
        case "piano_1":
        case "piano_2":
        case "piano_3":
        case "piano_4":
        case "piano_5":
        case "piano_6":
        case "piano_7": {
          const idx = Number(name.split("_")[1]) || 0;
          const notes = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25];
          const f = notes[idx % notes.length];
          tone(ctx, f, f, 0.5, "triangle", 0.22, 0);
          tone(ctx, f * 2, f * 2, 0.26, "sine", 0.08, 0);
          break;
        }
        default:
          tone(ctx, 523, 659, 0.14, "sine", 0.14);
      }
    } catch (_) {}
  }

  window.MochiAudio = {
    unlock,
    recoverAudio,
    stopVoice,
    playVoice,
    playSfx,
    preload,
    setAmbienceState,
    toggleBgm,
    isBgmEnabled,
    isNativeApp,
    _onNativeVoiceEnded,
    _onNativeAudioRecover
  };
})();
