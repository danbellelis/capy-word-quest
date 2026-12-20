// Capy's Word Quest - combat animation engine.
// One game clock drives everything in a fight: character rigs (squash, stretch, arcs, walk cycles), hit-stop,
// camera shake and punch-in, and a canvas of designed effects (impact bursts, sparks, dust, slashes, numbers).
// Time comes only from requestAnimationFrame timestamps, so a stepped clock films it frame by frame.

const Clock = (() => {
  const subs = new Set();
  let last = 0, t = 0, frozen = false;
  const run = dt => { t += dt; for (const f of subs) { try { f(dt, t); } catch (e) { console.error(e); } } };
  function frame(now) {
    const dt = last ? Math.min(.05, Math.max(0, (now - last) / 1000)) : 0;
    last = now;
    if (!frozen) run(dt);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  // review hook: freeze the game clock and step it by hand, so a capture sees every frame exactly
  window.__review = { freeze() { frozen = true; }, thaw() { frozen = false; }, step(dt = 1 / 60) { run(dt); } };
  return { on: f => subs.add(f), off: f => subs.delete(f), get t() { return t; } };
})();

// ---------- easing ----------
const E = {
  outCubic: p => 1 - Math.pow(1 - p, 3),
  inQuad: p => p * p,
  inOutSine: p => -(Math.cos(Math.PI * p) - 1) / 2,
  outBack: p => { const c = 1.9; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); },
  outExpo: p => p >= 1 ? 1 : 1 - Math.pow(2, -10 * p)
};
const clamp01 = v => Math.max(0, Math.min(1, v));
const seg = (p, a, b) => clamp01((p - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
const rand = (a, b) => a + Math.random() * (b - a);
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- effects canvas ----------
const FX = (() => {
  let cv = null, cx = null, W = 0, H = 0, dpr = 1, parts = [], flash = null;
  const DUST = { ice: '#FFFFFF', jungle: '#B8A06A', river: '#D8EEF8', city: '#B9B4C2', space: '#C9C2E0', surf: '#F7E2B0', escape: '#C8A27E', sports: '#CFE8B0', golf: '#E9E2B8' };
  let dustColor = '#D8C9B0', biomeId = '';

  function mount(canvas, biome) {
    cv = canvas; cx = cv.getContext('2d'); parts = []; flash = null; dustColor = DUST[biome] || dustColor; biomeId = biome; resize();
  }
  function resize() {
    if (!cv) return; dpr = Math.min(2, devicePixelRatio || 1);
    const r = cv.getBoundingClientRect(); W = r.width; H = r.height;
    cv.width = Math.max(1, W * dpr); cv.height = Math.max(1, H * dpr);
  }
  const add = p => { if (parts.length < 420) parts.push(Object.assign({ age: 0 }, p)); };

  function impact(x, y, scale = 1, hue = 'gold') {
    const core = hue === 'gold' ? ['#FFF8D6', '#FFD23F', '#FF9F1C'] : ['#FFFFFF', '#FF6B8A', '#E8433A'];
    add({ type: 'burst', x, y, life: .26, size: 74 * scale, rot: rand(0, 6), colors: core, spikes: 11 });
    add({ type: 'ring', x, y, life: .32, r0: 16 * scale, r1: 118 * scale, w: 12 * scale, color: '#FFFFFF' });
    const n = REDUCED ? 6 : Math.round(16 * scale);
    for (let i = 0; i < n; i++) {
      const a = rand(-Math.PI, Math.PI), sp = rand(380, 820) * scale;
      add({ type: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 120, life: rand(.22, .42), w: rand(3, 5.5) * scale, color: Math.random() < .5 ? '#FFFFFF' : core[1] });
    }
    for (let i = 0; i < (REDUCED ? 2 : 5); i++) {
      const a = rand(-Math.PI * .95, -Math.PI * .05), sp = rand(220, 420) * scale;
      add({ type: 'star', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: rand(.55, .8), size: rand(9, 15) * scale, spin: rand(-12, 12), rot: rand(0, 6), color: core[1] });
    }
  }
  function dust(x, y, dir = 0, n = 6, scale = 1) {
    for (let i = 0; i < n; i++) {
      add({ type: 'dust', x: x + rand(-18, 18), y: y + rand(-4, 4), vx: (dir || rand(-1, 1)) * rand(40, 150), vy: rand(-60, -14), life: rand(.45, .75), r0: rand(7, 12) * scale, r1: rand(22, 34) * scale, color: dustColor });
    }
  }
  function speedLines(x, y, h, dir) {
    for (let i = 0; i < 4; i++) add({ type: 'line', x: x + rand(0, 40) * -dir, y: y + rand(-h / 2, h / 2), len: rand(70, 140), dir, life: .2, w: rand(3, 6) });
  }
  function slash(x, y, size) {
    for (let k = 0; k < 3; k++) add({ type: 'slash', x: x + (k - 1) * 22 * size, y: y + (k - 1) * 8 * size, size, life: .42, delay: k * .035 });
  }
  function dizzy(getXY, life = 1.3) { for (let k = 0; k < 3; k++) add({ type: 'dizzy', getXY, life, phase: k * 2.09 }); }
  function number(x, y, text, color = '#FFE066') { add({ type: 'text', x, y, text, life: 1.05, color }); }
  function confetti(x, y, n = 60) {
    const cols = ['#FF6FAE', '#F7D046', '#5BB8FF', '#7FD86A', '#FF8C42', '#B98CFF'];
    for (let i = 0; i < (REDUCED ? 16 : n); i++) {
      const a = rand(-Math.PI * .92, -Math.PI * .08), sp = rand(260, 640);
      add({ type: 'conf', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: rand(1.2, 1.9), w: rand(7, 12), h: rand(4, 7), rot: rand(0, 6), spin: rand(-14, 14), color: cols[i % cols.length] });
    }
  }
  // ---- world-flavoured debris ----
  function shards(x, y, colors, n = 10, scale = 1) {
    for (let i = 0; i < (REDUCED ? 3 : n); i++) {
      const a = rand(-Math.PI * .95, -Math.PI * .05), sp = rand(260, 620) * scale;
      add({ type: 'shard', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: rand(.5, .85), size: rand(7, 15) * scale, rot: rand(0, 6), spin: rand(-16, 16), color: colors[i % colors.length] });
    }
  }
  function leaves(x, y, n = 10, scale = 1) {
    const cols = ['#3E9B3A', '#6CC04A', '#2E7A30', '#A4D65E'];
    for (let i = 0; i < (REDUCED ? 3 : n); i++) {
      const a = rand(-Math.PI * .95, -Math.PI * .05), sp = rand(160, 420) * scale;
      add({ type: 'leaf', x: x + rand(-20, 20), y: y + rand(-20, 20), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: rand(.9, 1.4), size: rand(8, 14) * scale, rot: rand(0, 6), spin: rand(-6, 6), sway: rand(0, 6), color: cols[i % cols.length] });
    }
  }
  function splash(x, y, n = 14, scale = 1, up = 1) {
    for (let i = 0; i < (REDUCED ? 4 : n); i++) {
      const a = -Math.PI / 2 + rand(-.9, .9), sp = rand(300, 700) * scale * up;
      add({ type: 'drop', x: x + rand(-14, 14), y, vx: Math.cos(a) * sp * .7, vy: Math.sin(a) * sp, life: rand(.5, .8), r: rand(4, 8) * scale });
    }
    add({ type: 'ring', x, y, life: .45, r0: 10 * scale, r1: 90 * scale, w: 6 * scale, color: '#E6F7FF', flat: true });
  }
  function bolts(x, y, n = 3, scale = 1, color = '#8FE9FF') {
    for (let i = 0; i < n; i++) add({ type: 'bolt', x, y, a: rand(0, Math.PI * 2), len: rand(40, 80) * scale, life: rand(.14, .24), delay: i * .03, color, seed: Math.random() * 99 });
  }
  function beam(x1, x2, y, life = .3, color = '#7CF7C0', w = 22) { add({ type: 'beam', x1, x2, y, life, color, w }); }
  function orb(getXY, life, color = '#7CF7C0') { add({ type: 'orb', getXY, life, color }); }
  function wave(x, y, dir, speed, life, scale = 1) { add({ type: 'wave', x, y, dir, speed, life, scale }); }
  function ember(x, y) { add({ type: 'ember', x, y, vx: rand(-20, 20), vy: rand(-90, -40), life: rand(.8, 1.4), r: rand(1.5, 3.5) }); }
  function ripple(x, y, scale = 1) { add({ type: 'ring', x, y, life: .7, r0: 8 * scale, r1: 70 * scale, w: 4 * scale, color: '#FFFFFF', flat: true }); }
  // the signature splash of each world, added to every contact
  function flavor(x, y, scale = 1) {
    switch (biomeId) {
      case 'ice': return shards(x, y, ['#FFFFFF', '#BFE8FF', '#7FC8F2'], 12, scale);
      case 'jungle': return leaves(x, y, 12, scale);
      case 'river': return splash(x, y + 20, 14, scale);
      case 'city': return shards(x, y, ['#9A97A6', '#C9C5D2', '#F2C14E'], 9, scale);
      case 'space': bolts(x, y, 4, scale, '#C9A8FF'); return shards(x, y, ['#B98CFF', '#7FE3FF', '#FFFFFF'], 8, scale);
      case 'surf': return splash(x, y + 20, 16, scale);
      case 'escape': bolts(x, y, 3, scale, '#FFD36B'); return shards(x, y, ['#E3A04B', '#8A6A4A', '#F7E3A0'], 9, scale);
      case 'sports': return confetti(x, y, 26);
    }
  }
  function trail(x, y) { add({ type: 'twinkle', x, y, life: .5, size: rand(6, 11), rot: rand(0, 6) }); }
  function screenFlash(color, a) { flash = { color, a, age: 0, life: .22 }; }

  function starPath(r, inner, pts = 5, rot = 0) {
    cx.beginPath();
    for (let i = 0; i < pts * 2; i++) {
      const rr = i % 2 ? r * inner : r, a = rot + i * Math.PI / pts - Math.PI / 2;
      i ? cx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : cx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    cx.closePath();
  }

  function update(dt, slow) {
    if (!cv) return;
    const d = dt * (slow ? .25 : 1);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
    parts = parts.filter(p => (p.age += d) < p.life + (p.delay || 0));
    for (const p of parts) {
      const q = (p.age - (p.delay || 0)) / p.life; if (q < 0) continue;
      cx.save();
      if (p.type === 'spark') {
        p.vx *= Math.pow(.02, d); p.vy = p.vy * Math.pow(.02, d) + 1400 * d; p.x += p.vx * d; p.y += p.vy * d;
        cx.globalAlpha = 1 - q; cx.strokeStyle = p.color; cx.lineCap = 'round'; cx.lineWidth = p.w * (1 - q * .7);
        cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - p.vx * .045, p.y - p.vy * .045); cx.stroke();
      } else if (p.type === 'burst') {
        const s = E.outBack(Math.min(1, q * 2.4)) * p.size * (1 - Math.max(0, q - .6) * .6);
        cx.translate(p.x, p.y); cx.globalAlpha = q < .55 ? 1 : 1 - (q - .55) / .45;
        const jag = [1, .62, .92, .55, 1.05, .6, .88, .5, 1, .58, .95];
        const shape = (k) => { cx.beginPath(); for (let i = 0; i < p.spikes * 2; i++) { const a = p.rot + i * Math.PI / p.spikes, r = (i % 2 ? .42 : jag[(i / 2) % jag.length]) * s * k; i ? cx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : cx.moveTo(Math.cos(a) * r, Math.sin(a) * r); } cx.closePath(); };
        shape(1); cx.fillStyle = p.colors[2]; cx.fill();
        shape(.74); cx.fillStyle = p.colors[1]; cx.fill();
        cx.beginPath(); cx.arc(0, 0, s * .3, 0, 7); cx.fillStyle = p.colors[0]; cx.fill();
      } else if (p.type === 'ring') {
        const r = lerp(p.r0, p.r1, E.outCubic(q));
        cx.globalAlpha = (1 - q) * .9; cx.strokeStyle = p.color; cx.lineWidth = p.w * (1 - q);
        cx.beginPath(); cx.ellipse(p.x, p.y, r, r * (p.flat ? .22 : .78), 0, 0, 7); cx.stroke();
      } else if (p.type === 'star') {
        p.vy += 900 * d; p.x += p.vx * d; p.y += p.vy * d; p.rot += p.spin * d;
        cx.translate(p.x, p.y); cx.rotate(p.rot); cx.globalAlpha = q > .7 ? (1 - q) / .3 : 1;
        starPath(p.size, .48); cx.fillStyle = p.color; cx.fill(); cx.lineWidth = 2.4; cx.strokeStyle = '#fff'; cx.stroke();
      } else if (p.type === 'dust') {
        p.x += p.vx * d; p.y += p.vy * d; p.vx *= Math.pow(.15, d);
        const r = lerp(p.r0, p.r1, E.outCubic(q));
        cx.globalAlpha = .75 * (1 - q); cx.fillStyle = p.color;
        cx.beginPath(); cx.arc(p.x, p.y - r * .4, r, 0, 7); cx.fill();
        cx.globalAlpha = .35 * (1 - q); cx.fillStyle = '#000'; cx.beginPath(); cx.arc(p.x + r * .25, p.y - r * .2, r * .7, 0, Math.PI); cx.fill();
      } else if (p.type === 'line') {
        cx.globalAlpha = .95 * (1 - q); cx.strokeStyle = '#fff'; cx.shadowColor = 'rgba(0,0,0,.25)'; cx.shadowBlur = 4; cx.lineCap = 'round'; cx.lineWidth = p.w;
        cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - p.dir * p.len * (1 - q * .5), p.y); cx.stroke();
      } else if (p.type === 'slash') {
        const reveal = E.outExpo(Math.min(1, q * 4)), fade = q < .35 ? 1 : 1 - (q - .35) / .65, s = p.size;
        cx.translate(p.x, p.y); cx.rotate(-.5);
        const arc = (w, col) => {
          cx.beginPath(); cx.lineCap = 'round'; cx.strokeStyle = col; cx.lineWidth = w;
          const L = 120 * s; cx.moveTo(-L / 2, -14 * s);
          cx.quadraticCurveTo(0, 26 * s, lerp(-L / 2, L / 2, reveal), -14 * s + (reveal > .5 ? 0 : 0)); cx.stroke();
        };
        cx.globalAlpha = fade * .55; arc(20 * s * (1 - q * .5), '#E8433A');
        cx.globalAlpha = fade; arc(9 * s * (1 - q * .6), '#FFFFFF');
      } else if (p.type === 'dizzy') {
        const [x, y] = p.getXY(); const a = p.phase + p.age * 7;
        cx.translate(x + Math.cos(a) * 34, y + Math.sin(a) * 10); cx.rotate(a);
        cx.globalAlpha = q > .8 ? (1 - q) / .2 : 1; starPath(9, .45); cx.fillStyle = '#FFD23F'; cx.fill(); cx.lineWidth = 2; cx.strokeStyle = '#fff'; cx.stroke();
      } else if (p.type === 'text') {
        const pop = E.outBack(Math.min(1, q * 4)), rise = E.outCubic(q) * 70;
        cx.translate(p.x, p.y - rise); cx.scale(pop, pop); cx.globalAlpha = q > .7 ? (1 - q) / .3 : 1;
        cx.font = '900 34px RubikLocal, Rubik, sans-serif'; cx.direction = 'ltr'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
        cx.lineJoin = 'round'; cx.lineWidth = 8; cx.strokeStyle = '#3B2412'; cx.strokeText(p.text, 0, 0);
        cx.fillStyle = p.color; cx.fillText(p.text, 0, 0);
      } else if (p.type === 'conf') {
        p.vx *= Math.pow(.4, d); p.vy = p.vy * Math.pow(.4, d) + 520 * d; p.x += p.vx * d; p.y += p.vy * d; p.rot += p.spin * d;
        cx.translate(p.x, p.y); cx.rotate(p.rot); cx.scale(1, Math.cos(p.rot * 1.7));
        cx.globalAlpha = q > .8 ? (1 - q) / .2 : 1; cx.fillStyle = p.color; cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      } else if (p.type === 'shard') {
        p.vy += 1300 * d; p.x += p.vx * d; p.y += p.vy * d; p.rot += p.spin * d; p.vx *= Math.pow(.5, d);
        cx.translate(p.x, p.y); cx.rotate(p.rot); cx.globalAlpha = q > .7 ? (1 - q) / .3 : 1;
        cx.beginPath(); cx.moveTo(0, -p.size); cx.lineTo(p.size * .55, p.size * .5); cx.lineTo(-p.size * .45, p.size * .35); cx.closePath();
        cx.fillStyle = p.color; cx.fill(); cx.lineWidth = 1.5; cx.strokeStyle = 'rgba(255,255,255,.9)'; cx.stroke();
      } else if (p.type === 'leaf') {
        p.vx *= Math.pow(.2, d); p.vy = p.vy * Math.pow(.2, d) + 260 * d; p.sway += d * 6;
        p.x += (p.vx + Math.sin(p.sway) * 60) * d; p.y += p.vy * d; p.rot += p.spin * d;
        cx.translate(p.x, p.y); cx.rotate(p.rot + Math.sin(p.sway) * .6); cx.globalAlpha = q > .75 ? (1 - q) / .25 : 1;
        cx.beginPath(); cx.ellipse(0, 0, p.size, p.size * .45, 0, 0, 7); cx.fillStyle = p.color; cx.fill();
        cx.strokeStyle = 'rgba(0,0,0,.2)'; cx.lineWidth = 1.2; cx.beginPath(); cx.moveTo(-p.size, 0); cx.lineTo(p.size, 0); cx.stroke();
      } else if (p.type === 'drop') {
        p.vy += 1500 * d; p.x += p.vx * d; p.y += p.vy * d;
        cx.globalAlpha = q > .7 ? (1 - q) / .3 : .95; const sp = Math.hypot(p.vx, p.vy), ang = Math.atan2(p.vy, p.vx);
        cx.translate(p.x, p.y); cx.rotate(ang); cx.beginPath(); cx.ellipse(0, 0, p.r * (1 + sp / 900), p.r * .8, 0, 0, 7);
        cx.fillStyle = '#9FDCFF'; cx.fill(); cx.beginPath(); cx.arc(p.r * .3, -p.r * .25, p.r * .3, 0, 7); cx.fillStyle = '#fff'; cx.fill();
      } else if (p.type === 'bolt') {
        cx.translate(p.x, p.y); cx.rotate(p.a); cx.globalAlpha = 1 - q; cx.strokeStyle = p.color; cx.lineWidth = 3.5; cx.lineJoin = 'round';
        cx.shadowColor = p.color; cx.shadowBlur = 12; cx.beginPath(); cx.moveTo(0, 0);
        let sd = p.seed; for (let i = 1; i <= 5; i++) { sd = (sd * 9301 + 49297) % 233280; cx.lineTo(p.len * i / 5, ((sd / 233280) - .5) * 26); }
        cx.stroke(); cx.strokeStyle = '#fff'; cx.lineWidth = 1.4; cx.shadowBlur = 0; cx.stroke();
      } else if (p.type === 'beam') {
        const on = q < .15 ? q / .15 : q > .7 ? (1 - q) / .3 : 1, w = p.w * on * (1 + Math.sin(p.age * 90) * .12);
        const x1 = Math.min(p.x1, p.x2), x2 = Math.max(p.x1, p.x2);
        cx.globalCompositeOperation = 'lighter';
        cx.fillStyle = p.color; cx.globalAlpha = .35; cx.fillRect(x1, p.y - w * 1.1, x2 - x1, w * 2.2);
        cx.globalAlpha = .8; cx.fillRect(x1, p.y - w * .5, x2 - x1, w);
        cx.fillStyle = '#FFFFFF'; cx.globalAlpha = 1; cx.fillRect(x1, p.y - w * .18, x2 - x1, w * .36);
        cx.beginPath(); cx.arc(p.x2, p.y, w * 1.4, 0, 7); cx.fillStyle = p.color; cx.globalAlpha = .6; cx.fill();
      } else if (p.type === 'orb') {
        const [x, y] = p.getXY(); const r = 6 + 30 * E.outCubic(q) + Math.sin(p.age * 50) * 2;
        cx.globalCompositeOperation = 'lighter';
        const g = cx.createRadialGradient(x, y, 0, x, y, r * 2.2); g.addColorStop(0, '#FFFFFF'); g.addColorStop(.3, p.color); g.addColorStop(1, 'rgba(0,0,0,0)');
        cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, r * 2.2, 0, 7); cx.fill();
        for (let k = 0; k < 3; k++) { const a = p.age * 9 + k * 2.1, rr = r * 2.6 * (1 - ((p.age * 2 + k / 3) % 1)); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(x + Math.cos(a) * rr, y + Math.sin(a) * rr, 2.2, 0, 7); cx.fill(); }
      } else if (p.type === 'wave') {
        const x = p.x + p.dir * p.speed * p.age, h = 34 * p.scale * (1 - q * .4);
        cx.globalAlpha = .85 * (1 - q * .6); cx.translate(x, p.y);
        cx.fillStyle = dustColor; cx.beginPath(); cx.moveTo(-50 * p.dir, 0); cx.quadraticCurveTo(-10 * p.dir, -h * 1.4, 18 * p.dir, 0); cx.closePath(); cx.fill();
        cx.strokeStyle = '#fff'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(-40 * p.dir, -2); cx.quadraticCurveTo(-8 * p.dir, -h * 1.25, 14 * p.dir, -2); cx.stroke();
        if (Math.random() < .5) add({ type: 'dust', x: x + rand(-10, 10), y: p.y, vx: rand(-40, 40), vy: rand(-80, -30), life: rand(.35, .55), r0: 6, r1: 18, color: dustColor });
      } else if (p.type === 'ember') {
        p.x += (p.vx + Math.sin(p.age * 5) * 20) * d; p.y += p.vy * d;
        cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = Math.sin(Math.PI * q);
        cx.fillStyle = '#FF7A3A'; cx.shadowColor = '#FF4A1A'; cx.shadowBlur = 8; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 7); cx.fill();
      } else if (p.type === 'twinkle') {
        cx.translate(p.x, p.y); cx.rotate(p.rot); cx.globalAlpha = 1 - q; starPath(p.size * (1 - q * .5), .4, 4);
        cx.fillStyle = '#FFF6C2'; cx.fill();
      }
      cx.restore();
    }
    if (flash) {
      flash.age += dt; const q = flash.age / flash.life;
      if (q >= 1) flash = null;
      else { cx.globalAlpha = flash.a * (1 - q); cx.fillStyle = flash.color; cx.fillRect(0, 0, W, H); cx.globalAlpha = 1; }
    }
  }
  return { mount, resize, update, impact, dust, speedLines, slash, dizzy, number, confetti, trail, screenFlash, shards, leaves, splash, bolts, beam, orb, wave, ember, ripple, flavor,
    get biome() { return biomeId; }, clear: () => { parts = []; flash = null; } };
})();

// ---------- a rigged character ----------
class Actor {
  constructor(el, shadow, facing) {
    this.el = el; this.shadow = shadow; this.facing = facing; // -1 faces left (Capy), 1 faces right (predators)
    this.x = 0; this.baseX = 0; this.targetX = 0; this.vx = 0;
    this.dx = 0; this.dy = 0; this.rot = 0; this.sx = 1; this.sy = 1; this.flip = 1; this.alpha = 1;
    this.move = null; this.walk = 0; this.time = Math.random() * 10; this.tint = 0; this.tintColor = 'white';
    this.danger = 0; this.legTuck = 0; this.headTilt = 0; this.blinkAt = 2 + Math.random() * 2;
    this.refresh();
  }
  refresh() {
    const s = this.el.querySelector('svg');
    this.svg = s;
    this.legs = s ? [...s.querySelectorAll('.leg')] : [];
    this.heads = s ? [...s.querySelectorAll('.pred-head, .capy-head')] : [];
    this.tails = s ? [...s.querySelectorAll('.tail')] : [];
    this.eyes = s ? [...s.querySelectorAll('.capy-eye')] : [];
    this.ears = s ? [...s.querySelectorAll('.ear')] : [];
  }
  get w() { return this.el.offsetWidth; }
  get h() { return this.el.offsetHeight; }
  play(move, ctx = {}) {
    return new Promise(res => { this.move = { ...move, ctx, t: 0, fired: new Set(), res }; });
  }
  update(dt) {
    this.time += dt;
    // smooth follow of the base position (the approach), critically damped
    const k = 14, a = k * k * (this.targetX - this.baseX) - 2 * k * this.vx;
    this.vx += a * dt; this.baseX += this.vx * dt;
    const speed = Math.abs(this.vx);
    let pose = { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1, tuck: 0, head: 0 };
    if (this.move) {
      const m = this.move; m.t += dt; const p = Math.min(1, m.t / m.dur);
      for (const [at, fn] of m.events || []) if (p >= at && !m.fired.has(at)) { m.fired.add(at); fn(this, m.ctx); }
      pose = Object.assign(pose, m.pose(p, this, m.ctx));
      if (p >= 1) { this.move = null; m.res(); }
    }
    // idle life: breathing, walk cycle, danger crouch and tremble
    const breathe = Math.sin(this.time * 2.6) * .022;
    const walking = speed > 6 && !this.move;
    if (walking) this.walk += dt * Math.min(16, 5 + speed * .05);
    const bob = walking ? -Math.abs(Math.sin(this.walk)) * 5 : 0;
    const crouch = this.move ? 0 : this.danger;
    const tremble = crouch > .5 ? Math.sin(this.time * 60) * 1.6 * crouch : 0;
    this.dx = pose.dx + tremble; this.dy = pose.dy + bob;
    this.rot = pose.rot + (walking ? Math.sin(this.walk * 2) * 1.5 : 0);
    this.sx = pose.sx * (1 - breathe * .6 + crouch * .06);
    this.sy = pose.sy * (1 + breathe - crouch * .1);
    // parts
    const legSwing = walking ? Math.sin(this.walk) * 22 : 0;
    this.legs.forEach((l, i) => {
      const ph = (i % 2 ? 1 : -1) * (i < 2 ? 1 : -1);
      l.style.transform = `rotate(${legSwing * ph + pose.tuck * (i % 2 ? 1 : -1) * this.facing}deg)`;
    });
    const look = pose.head + (walking ? Math.sin(this.walk * 2) * 2 : 0) + Math.sin(this.time * 1.3) * 1.2;
    this.heads.forEach(hd => hd.style.transform = `rotate(${look}deg)`);
    this.tails.forEach(t => t.style.transform = `rotate(${Math.sin(this.time * (walking ? 9 : 3)) * (walking ? 10 : 5)}deg)`);
    if (this.eyes.length) {
      if (this.time > this.blinkAt) this.blinkAt = this.time + 2.4 + Math.random() * 2.6;
      const b = this.blinkAt - this.time < .12 ? .1 : 1;
      this.eyes.forEach(e => e.style.transform = `scaleY(${b})`);
    }
    this.ears.forEach(e => e.style.transform = `rotate(${Math.max(0, Math.sin(this.time * 1.7) - .9) * 160}deg)`);
    this.tint = Math.max(0, this.tint - dt * (this.tintColor === 'white' ? 6 : 3.5));
  }
  render() {
    const x = this.baseX + this.dx;
    this.el.style.transform = `translate(${x}px, ${this.dy}px) rotate(${this.rot * this.flip}deg) scale(${this.sx * this.flip}, ${this.sy})`;
    this.el.style.opacity = this.alpha;
    this.el.style.filter = this.tint > .01
      ? (this.tintColor === 'white'
        ? `brightness(${1 + Math.min(1, this.tint * 1.6) * .9}) saturate(${1 - this.tint * .5}) drop-shadow(0 0 ${this.tint * 2}px #3B2412) drop-shadow(0 0 ${this.tint * 2}px #3B2412)`
        : `brightness(${1 + this.tint * .18}) drop-shadow(0 0 ${this.tint * 2.5}px #FF2D2D) drop-shadow(0 0 ${this.tint * 2.5}px #FF2D2D) drop-shadow(0 0 ${this.tint * 6}px rgba(255,60,60,.8))`)
      : '';
    if (this.shadow) {
      const lift = Math.max(0, -this.dy);
      this.shadow.style.transform = `translate(${x + this.w * .5}px, 0) translateX(-50%) scale(${Math.max(.35, 1 - lift / 160)}, 1)`;
      this.shadow.style.opacity = this.alpha * Math.max(.25, 1 - lift / 200);
      this.shadow.style.width = this.w * .72 + 'px';
    }
  }
}

// ---------- the fight director ----------
const Fight = (() => {
  let zoomBase = 1, focusX = .5, boss = false, hpEl = null, arena = null, cam = null, capy = null, pred = null, hitstop = 0, trauma = 0, punch = 0, approach = 0, mounted = false;
  const W = () => arena.clientWidth, H = () => arena.clientHeight;
  const ground = () => H() * .93;
  let camZ = 1;

  function mount(o) {
    arena = o.arena; cam = o.cam;
    capy = new Actor(o.capyEl, o.capyShadow, -1);
    pred = new Actor(o.predEl, o.predShadow, 1); hpEl = o.hpEl;
    FX.mount(o.fxCanvas, o.biome);
    hitstop = 0; trauma = 0; punch = 0; approach = 0; mounted = true; zoomBase = 1; boss = !!o.boss;
    layout(true);
  }
  function homes() {
    return { capy: W() * .95 - capy.w, pred: W() * .03, max: W() * .95 - capy.w - pred.w * .8 };
  }
  function layout(snap) {
    if (!mounted) return;
    FX.resize();
    const h = homes();
    capy.targetX = h.capy; if (snap) { capy.baseX = h.capy; capy.vx = 0; }
    pred.targetX = h.pred + (Math.max(h.pred, h.max) - h.pred) * Math.pow(approach, 1.15);
    if (snap) { pred.baseX = pred.targetX; pred.vx = 0; }
  }
  function setApproach(frac) {
    approach = frac; if (!mounted) return;
    const h = homes();
    pred.targetX = h.pred + (Math.max(h.pred, h.max) - h.pred) * Math.pow(frac, 1.15);
    pred.danger = clamp01((frac - .62) / .3); capy.danger = clamp01((frac - .75) / .25) * .4;
  }
  function setMood(m) { if (!capy) return; capy.el.innerHTML = capySVG(S.skin, m, 'fight'); capy.refresh(); }
  const capyFront = () => capy.baseX + capy.w * .05;
  const predFront = () => pred.baseX + pred.w * .9;
  const midY = a => ground() - a.h * .5;

  function shake(t) { trauma = Math.min(1, trauma + t); }

  function tick(dt) {
    if (!mounted || !arena.isConnected) return;
    const frozen = hitstop > 0; hitstop = Math.max(0, hitstop - dt);
    const adt = frozen ? 0 : dt;
    capy.update(adt); pred.update(adt);
    capy.render(); pred.render();
    if (hpEl) { hpEl.style.width = pred.w * .76 + 'px'; hpEl.style.transform = `translate(${pred.baseX + pred.w * .12 + pred.dx * .35}px, ${ground() - pred.h - 6}px)`; hpEl.style.opacity = pred.alpha; }
    FX.update(dt, frozen);
    trauma = Math.max(0, trauma - dt * 1.6); punch = Math.max(0, punch - dt * 2.2);
    const s = REDUCED ? 0 : trauma * trauma, t = Clock.t;
    const ox = s * 22 * Math.sin(t * 71.3) , oy = s * 16 * Math.sin(t * 57.9 + 1.3), r = s * 2.2 * Math.sin(t * 43.1);
    const z = zoomBase + (REDUCED ? 0 : punch * .07);
    camZ += (z - camZ) * Math.min(1, dt * 8);
    cam.style.transform = `translate(${ox}px, ${oy}px) rotate(${r}deg) scale(${camZ})`;
    if (boss && pred.alpha > .5 && Math.random() < dt * 14) FX.ember(pred.baseX + pred.dx + rand(.1, .9) * pred.w, ground() - rand(0, .8) * pred.h);
  }
  Clock.on(tick);

  // ---- moves ----
  // Capy charges, hits on the beat of contact, bounces home.
  function strike({ final = false, label = '', onContact = null } = {}) {
    const startFront = capyFront();
    const reach = () => predFront() - startFront + 6; // negative: towards the predator
    let contactDx = reach();
    return capy.play({
      dur: 1.0,
      events: [
        [.14, a => { contactDx = reach(); Sound.play('whoosh'); FX.dust(capy.baseX + capy.w * .8, ground(), 1, 4, .8); }],
        [.32, () => {
          const x = predFront() - 4, y = midY(pred) - pred.h * .05;
          hitstop = final ? .16 : .09; shake(final ? .85 : .55); punch = 1;
          FX.impact(x, y, final ? 1.45 : 1.2); FX.screenFlash('#FFF6D0', final ? .14 : .08);
          FX.dust(x - 10, ground(), -1, 6, 1);
          if (label) FX.number(x - 30, y - pred.h * .45, label);
          Sound.play('hit'); if (onContact) onContact();
          pred.tint = 1; pred.tintColor = 'white';
          pred.play(final ? KO : RECOIL);
        }],
        [.86, () => FX.dust(capy.baseX + capy.w * .5, ground(), 0, 5, .7)]
      ],
      pose: (p) => {
        const ant = E.outCubic(seg(p, 0, .14)), go = seg(p, .14, .32), stick = seg(p, .32, .44), back = seg(p, .44, .86), land = seg(p, .86, 1);
        let dx = 16 * ant, dy = 0, rot = 6 * ant, sx = 1 + .14 * ant, sy = 1 - .16 * ant, tuck = 0, head = -6 * ant;
        if (go > 0) {
          const e = E.inQuad(go); dx = lerp(16, contactDx, e); dy = -64 * Math.sin(Math.PI * go * .9);
          rot = lerp(6, -12, go); sx = 1.2; sy = .84; tuck = 28; head = 8;
          if (go < 1) FX.speedLines(capy.baseX + dx + capy.w * .9, midY(capy) + dy, capy.h * .6, -1);
        }
        if (stick > 0) { dx = contactDx; dy = 0; rot = -4; const w = Math.sin(Math.PI * stick); sx = 1 - .2 * w; sy = 1 + .18 * w; tuck = 0; head = 12 * (1 - stick); }
        if (back > 0) { const e = E.inOutSine(back); dx = lerp(contactDx, 0, e); dy = -58 * Math.sin(Math.PI * back); rot = 14 * Math.sin(Math.PI * back); sx = 1 - .06 * Math.sin(Math.PI * back); sy = 1 + .08 * Math.sin(Math.PI * back); tuck = 24 * Math.sin(Math.PI * back); }
        if (land > 0) { const w = Math.sin(Math.PI * land); dx = 0; dy = 0; rot = 0; sx = 1 + .12 * w; sy = 1 - .14 * w; }
        return { dx, dy, rot, sx, sy, tuck, head };
      }
    });
  }
  // The predator takes the hit: squash, thrown back, wobbles back to its feet.
  const RECOIL = {
    dur: .9,
    events: [[.36, a => FX.dust(a.baseX + a.w * .45, ground(), -1, 7, 1)]],
    pose: p => {
      const sq = Math.sin(Math.PI * seg(p, 0, .1)), fly = seg(p, .06, .36), land = Math.sin(Math.PI * seg(p, .36, .5)), ret = E.inOutSine(seg(p, .5, 1));
      const k = E.outCubic(fly), out = -110 * k * (1 - ret);
      return { dx: out, dy: -40 * Math.sin(Math.PI * fly), rot: -18 * Math.sin(Math.PI * fly) - 6 * land * (1 - ret),
        sx: 1 - .2 * sq + .14 * land, sy: 1 + .18 * sq - .16 * land, head: -20 * (1 - ret), tuck: 22 * Math.sin(Math.PI * fly) };
    }
  };
  // Final hit: thrown up and away, spinning, leaving a twinkle trail.
  const KO = {
    dur: 1.25,
    events: [[.02, () => Sound.play('growl')]],
    pose: (p, a) => {
      // a beat of stunned squash, then flung up and away into the sky with a twinkle trail
      const stun = seg(p, 0, .16), fly = seg(p, .16, 1), wob = Math.sin(Math.PI * stun);
      if (fly <= 0) return { dx: -14 * stun, sx: 1 + .16 * wob, sy: 1 - .2 * wob, rot: -6 * stun, head: -20 };
      const dx = -14 - W() * .16 * E.outCubic(fly), dy = -(H() + a.h) * E.inOutSine(fly) * 1.05;
      if (Math.random() < .7) FX.trail(a.baseX + dx + a.w * .5, ground() - a.h * .5 + dy);
      a.alpha = fly > .85 ? 1 - (fly - .85) / .15 : 1;
      const k = 1 - .45 * fly;
      return { dx, dy, rot: -6 - 600 * E.inOutSine(fly), sx: k, sy: k, head: -20, tuck: 30 };
    }
  };

  // The predator winds up, pounces on Capy, claws, and backs off.
  function pounce({ onContact = null } = {}) {
    let contactDx = 0;
    return pred.play({
      dur: 1.35,
      events: [
        [.0, () => { contactDx = capy.baseX + capy.w * .32 - predFront(); }],
        [.24, () => { Sound.play('growl'); FX.dust(pred.baseX + pred.w * .2, ground(), -1, 5, .9); }],
        [.44, () => {
          const x = capy.baseX + capy.w * .45, y = midY(capy);
          hitstop = .12; shake(.85); punch = .8;
          FX.impact(x, y, 1.05, 'red'); FX.dust(x + 20, ground(), 1, 7, 1); FX.slash(x, y, Math.max(.8, capy.w / 190)); FX.screenFlash('#E8433A', .12); FX.number(x, y - capy.h * .7, '-♥', '#FF6B8A');
          Sound.play('hit'); if (onContact) onContact();
          capy.tint = 1; capy.tintColor = 'red'; setMood('hurt');
          capy.play(HURT);
          FX.dizzy(() => [capy.baseX + capy.dx + capy.w * .3, ground() - capy.h * 1.02 + capy.dy], 1.4);
        }]
      ],
      pose: (p) => {
        const wind = E.outCubic(seg(p, 0, .24)), leap = seg(p, .24, .44), hold = seg(p, .44, .56), back = seg(p, .56, 1);
        let dx = -22 * wind, dy = 0, rot = -6 * wind, sx = 1 + .12 * wind, sy = 1 - .18 * wind, head = -10 * wind, tuck = 0;
        if (p < .24 && p > .1) dx += Math.sin(p * 220) * 2;
        if (leap > 0) { const e = E.inQuad(leap); dx = lerp(-22, contactDx, e); dy = -120 * Math.sin(Math.PI * Math.min(1, leap * 1.05)); rot = lerp(-6, 12, leap); sx = 1.22; sy = .84; head = 14; tuck = -26; }
        if (hold > 0) { const w = Math.sin(Math.PI * hold); dx = contactDx; dy = 0; rot = 6; sx = 1 - .12 * w; sy = 1 + .12 * w; head = 18 * (1 - hold); }
        if (back > 0) { const e = E.inOutSine(back); dx = lerp(contactDx, 0, e); dy = -44 * Math.sin(Math.PI * Math.min(1, back * 2)) * (back < .5 ? 1 : 0); rot = lerp(6, 0, e); tuck = back < .5 ? 20 : 0; }
        return { dx, dy, rot, sx, sy, head, tuck };
      }
    });
  }
  const HURT = {
    dur: .9,
    pose: p => {
      const k = E.outCubic(seg(p, 0, .3)), ret = E.inOutSine(seg(p, .45, 1)), wob = Math.exp(-6 * p) * Math.cos(24 * p);
      return { dx: 52 * k * (1 - ret), dy: -40 * Math.sin(Math.PI * seg(p, 0, .35)), rot: 20 * k * (1 - ret), sx: 1 + .14 * wob, sy: 1 - .14 * wob, head: 14 * (1 - ret) };
    }
  };
  const HOP = {
    dur: .5,
    pose: p => {
      const pre = seg(p, 0, .18), air = seg(p, .18, .78), land = seg(p, .78, 1);
      if (pre < 1) return { sx: 1 + .14 * E.outCubic(pre), sy: 1 - .16 * E.outCubic(pre) };
      if (air < 1) return { dy: -95 * Math.sin(Math.PI * air), sx: .9, sy: 1.12, rot: 6 * Math.sin(Math.PI * 2 * air), tuck: 20 };
      const w = Math.sin(Math.PI * land); return { sx: 1 + .12 * w, sy: 1 - .12 * w };
    }
  };
  async function victory() {
    setMood('happy');
    FX.confetti(capy.baseX + capy.w * .5, ground() - capy.h * 1.1, 70);
    Sound.play('clear');
    for (let i = 0; i < 3; i++) await capy.play(HOP);
  }
  function retreatReset() { pred.alpha = 1; pred.flip = 1; }

  window.addEventListener('resize', () => layout(false));
  const rig = {
    get capy() { return capy; }, get pred() { return pred; }, W, H, ground, midY, capyFront, predFront, shake, setMood,
    hitstop(v) { hitstop = Math.max(hitstop, v); }, punch(v) { punch = Math.max(punch, v); }, zoomTo(z) { zoomBase = z; },
    RECOIL, KO, HURT, HOP
  };
  return {
    mount, setApproach, setMood, strike, pounce, victory, retreatReset, layout, rig,
    unmount() { mounted = false; FX.clear(); },
    get busy() { return !!(capy && capy.move) || !!(pred && pred.move); }
  };
})();
