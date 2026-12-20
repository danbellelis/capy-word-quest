// Capy's Word Quest - sound effects and music, synthesized with Web Audio. No audio files.
const Sound = (() => {
  let ctx = null, master = null, sfxBus = null, musicBus = null, musicTimer = null, musicStep = 0;
  let sfxOn = true, musicOn = true, currentTrack = null;

  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = .8; master.connect(ctx.destination);
    sfxBus = ctx.createGain(); sfxBus.gain.value = .55; sfxBus.connect(master);
    musicBus = ctx.createGain(); musicBus.gain.value = .14; musicBus.connect(master);
    return true;
  }

  function tone(freq, start, dur, { type = 'sine', vol = .5, bus = sfxBus, slide = 0, attack = .01 } = {}) {
    const t = ctx.currentTime + start;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.connect(g).connect(bus); o.start(t); o.stop(t + dur + .05);
  }
  function noise(start, dur, { vol = .3, freq = 800, q = 1, type = 'lowpass' } = {}) {
    const t = ctx.currentTime + start;
    const len = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = buf; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    src.connect(f).connect(g).connect(sfxBus); src.start(t);
  }

  const SFX = {
    tap: () => tone(660, 0, .08, { type: 'triangle', vol: .3 }),
    correct: () => { tone(784, 0, .14, { type: 'triangle' }); tone(1047, .09, .22, { type: 'triangle' }); tone(1568, .18, .3, { type: 'sine', vol: .25 }); },
    wrong: () => { tone(220, 0, .22, { type: 'square', vol: .18, slide: -80 }); tone(160, .12, .3, { type: 'square', vol: .16, slide: -60 }); },
    tick: () => tone(1200, 0, .05, { type: 'square', vol: .12 }),
    hit: () => { noise(0, .18, { vol: .5, freq: 1400 }); tone(180, 0, .2, { type: 'sine', vol: .5, slide: -120 }); },
    growl: () => { noise(0, .55, { vol: .45, freq: 260, q: 4, type: 'bandpass' }); tone(90, 0, .5, { type: 'sawtooth', vol: .12, slide: -30 }); },
    whoosh: () => noise(0, .35, { vol: .35, freq: 2400, q: .7, type: 'bandpass' }),
    letter: () => tone(880 + Math.random() * 200, 0, .07, { type: 'triangle', vol: .22 }),
    clear: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .1, .4, { type: 'triangle', vol: .35 })),
    levelup: () => { [392, 523, 659, 784].forEach((f, i) => tone(f, i * .08, .25, { type: 'square', vol: .12 })); [1047, 1319, 1568].forEach((f, i) => tone(f, .36 + i * .07, .5, { type: 'triangle', vol: .3 })); },
    lose: () => [440, 392, 349, 262].forEach((f, i) => tone(f, i * .18, .35, { type: 'triangle', vol: .3 })),
    star: () => tone(1568, 0, .35, { type: 'sine', vol: .3, slide: 400 })
  };

  // One short loop per biome: scale, tempo and timbre give each world its mood.
  const TRACKS = {
    ice:    { bpm: 92,  type: 'sine',     root: 349, scale: [0, 2, 4, 7, 9, 12], pattern: [0, 4, 2, 5, 3, 1, 4, 2] },
    jungle: { bpm: 118, type: 'triangle', root: 294, scale: [0, 3, 5, 7, 10, 12], pattern: [0, 2, 1, 3, 4, 2, 5, 3] },
    river:  { bpm: 100, type: 'sine',     root: 330, scale: [0, 2, 4, 7, 9, 12], pattern: [2, 0, 3, 1, 4, 2, 5, 4] },
    city:   { bpm: 124, type: 'square',   root: 262, scale: [0, 2, 3, 7, 9, 10], pattern: [0, 3, 2, 4, 0, 5, 3, 1] },
    space:  { bpm: 84,  type: 'sine',     root: 220, scale: [0, 2, 5, 7, 9, 14], pattern: [0, 3, 5, 4, 2, 5, 1, 3] },
    surf:   { bpm: 132, type: 'triangle', root: 392, scale: [0, 2, 4, 7, 9, 12], pattern: [0, 2, 4, 5, 4, 2, 3, 1] },
    escape: { bpm: 96,  type: 'triangle', root: 247, scale: [0, 1, 4, 5, 7, 8],  pattern: [0, 2, 1, 3, 2, 4, 5, 1] },
    sports: { bpm: 136, type: 'square',   root: 294, scale: [0, 2, 4, 5, 7, 12], pattern: [0, 4, 3, 5, 4, 2, 1, 3] },
    menu:   { bpm: 104, type: 'triangle', root: 330, scale: [0, 2, 4, 7, 9, 12], pattern: [0, 2, 4, 3, 5, 4, 2, 1] }
  };
  function startMusic(name) {
    currentTrack = name;
    stopLoop();
    if (!musicOn || !ensure()) return;
    const tr = TRACKS[name] || TRACKS.menu, beat = 60 / tr.bpm / 2;
    musicStep = 0;
    musicTimer = setInterval(() => {
      if (ctx.state !== 'running') return;
      const i = musicStep % tr.pattern.length, bar = Math.floor(musicStep / tr.pattern.length) % 4;
      const lift = [0, 5, 7, 3][bar];
      const f = tr.root * Math.pow(2, (tr.scale[tr.pattern[i]] + lift) / 12);
      tone(f, 0, beat * 1.6, { type: tr.type, vol: tr.type === 'square' ? .18 : .4, bus: musicBus });
      if (i % 4 === 0) tone(tr.root / 2 * Math.pow(2, lift / 12), 0, beat * 3.2, { type: 'sine', vol: .6, bus: musicBus });
      musicStep++;
    }, beat * 1000);
  }
  function stopLoop() { if (musicTimer) clearInterval(musicTimer); musicTimer = null; }

  return {
    unlock: ensure,
    play(name) { if (!sfxOn || !ensure()) return; try { SFX[name] && SFX[name](); } catch (e) { /* audio is decoration */ } },
    music: startMusic,
    stopMusic: stopLoop,
    setSfx(on) { sfxOn = on; },
    setMusic(on) { musicOn = on; if (on) startMusic(currentTrack || 'menu'); else stopLoop(); },
    speak(text) {
      if (!('speechSynthesis' in window)) return;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US'; u.rate = .9;
      const v = speechSynthesis.getVoices().find(v => /^en[-_]US/i.test(v.lang) && /female|zira|aria|jenny|samantha|google us/i.test(v.name))
        || speechSynthesis.getVoices().find(v => /^en/i.test(v.lang));
      if (v) u.voice = v;
      speechSynthesis.speak(u);
    }
  };
})();
