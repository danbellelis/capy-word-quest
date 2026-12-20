// Capy's Word Quest - world mini-games designed by Chris (English teacher).
// River World: paddle a kayak up a winding river and collect the letters of the word.
// Golf World:  aim, set the power and land the ball on the letter blocks in order.
// Both run on one canvas driven by the shared game Clock and plug into game.js through G.
const Mini = (() => {
  const L = (boy, girl, en) => isEn() ? en : g(boy, girl);
  const has = bid => bid === 'river' || bid === 'golf';
  const FONT = "RubikLocal, Rubik, 'Segoe UI', system-ui, sans-serif";
  const rnd = (a, b) => a + Math.random() * (b - a);
  const lerp = (a, b, k) => a + (b - a) * k;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  let st = null;               // live mini-game state
  let lastSay = '';

  // ---------- target: a word (letters) or a sentence (words) ----------
  function makeTarget(bid, n, lo, hi) {
    if (n >= 8) {
      const rows = BANK[bid].grammar.filter(r => r.s.split(' ').length <= 7 && r.s.replace('___', r.ok) !== lastSay);
      const r = pick(rows.length ? rows : BANK[bid].grammar);
      const raw = r.s.split(' ');
      const shown = r.s.replace('___', r.ok).split(' ');
      lastSay = r.s.replace('___', r.ok);
      return { kind: 'sentence', units: shown.map(w => w.replace(/[.?!,]+$/, '')), shown, blank: raw.findIndex(w => w.includes('___')), bad: r.bad.slice(), say: lastSay };
    }
    let pool = BANK[bid].words.filter(w => /^[a-z]+$/i.test(w.en) && w.en.length >= lo && w.en.length <= hi && w.en !== lastSay);
    if (!pool.length) pool = BANK[bid].words.filter(w => /^[a-z]+$/i.test(w.en));
    const w = pick(pool);
    lastSay = w.en;
    const units = w.en.toUpperCase().split('');
    return { kind: 'word', units, shown: units, bad: [], say: w.en, he: w.he, emoji: w.emoji };
  }
  const ALPHA = 'ABCDEFGHIJKLMNOPRSTUWY'.split('');
  function wrongLetters(T, k) { const pool = shuffle(ALPHA.filter(c => !T.units.includes(c))); return pool.slice(0, k); }
  function wrongWords(bid, T, k) {
    const extra = shuffle(BANK[bid].words.filter(w => !w.en.includes(' ') && !T.units.map(u => u.toLowerCase()).includes(w.en))).map(w => w.en);
    return T.bad.concat(extra).slice(0, k);
  }

  // ---------- DOM shell ----------
  function targetHTML(T, ghost) {
    const clue = T.kind === 'word'
      ? `<div class="mt-clue"><span class="mt-emoji">${T.emoji || ''}</span><b>${esc(T.he)}</b><button class="say" id="mSay" aria-label="${t('listen')}">${icon('speaker')}</button></div>`
      : `<div class="mt-clue"><b>${L('בנה את המשפט', 'בני את המשפט', 'Build the sentence')}</b><button class="say" id="mSay" aria-label="${t('listen')}">${icon('speaker')}</button></div>`;
    const slots = T.shown.map((s, i) => {
      const gh = T.kind === 'sentence' ? (i === T.blank ? '?' : esc(s)) : ghost ? esc(s) : '';
      return `<span class="mt-slot" data-i="${i}"><i>${gh}</i></span>`;
    }).join('');
    return `<div class="mini-target" id="mTarget">${clue}<div class="mt-slots ${T.kind} ltr">${slots}</div></div>`;
  }
  function fillSlot(i) {
    const el = document.querySelector(`#mTarget .mt-slot[data-i="${i}"]`); if (!el) return;
    el.innerHTML = `<b>${esc(st.T.shown[i])}</b>`; el.classList.add('got');
  }
  function shell(G, extraHTML, ctrlHTML) {
    $('#play').innerHTML = `
      <div class="mini mini-${G.bid}" id="mini">
        <canvas class="mini-cv" id="miniCv"></canvas>
        <div class="hud">
          <button class="btn round paper" id="pauseBtn" aria-label="${t('pause')}">${icon('pause')}</button>
          <span class="where">${worldName(G.b)} · ${t('stage', G.n)}${G.phase === 'boss' ? ' · ' + t('boss') : ''}</span>
          <span class="spacer"></span>
          <span class="hearts" id="hearts" aria-label="${t('hearts')}"></span>
        </div>
        ${targetHTML(st.T, G.n <= 3)}
        ${extraHTML}
        <div class="mini-hint" id="mHint">${st.hint}</div>
        <div class="mini-ctrl ltr">${ctrlHTML}</div>
        <div class="stage-banner ${G.phase === 'boss' ? 'is-boss' : ''}" aria-hidden="true"><div class="sb-stripe"></div><div class="sb-text"><small>${worldName(G.b)}</small><b>${G.phase === 'boss' ? t('boss') : t('stage', G.n)}</b><small>${st.title}</small></div></div>
        <div class="flash"></div>
      </div>`;
    $('#pauseBtn').onclick = pause;
    $('#mSay').onclick = () => Sound.speak(st.T.say);
    buildPause(); drawHearts();
    show('play', G.bid);
    Sound.music(G.bid);
  }
  // hold-to-press buttons (touch and mouse)
  function bindHold(sel, key) {
    document.querySelectorAll(sel).forEach(b => {
      const on = e => { e.preventDefault(); st.hold.add(key); b.classList.add('down'); try { b.setPointerCapture(e.pointerId); } catch (_) { /* old browsers */ } };
      const off = () => { st.hold.delete(key); b.classList.remove('down'); };
      b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off);
      b.addEventListener('contextmenu', e => e.preventDefault());
    });
  }
  const KEYMAP = { ArrowLeft: 'L', a: 'L', A: 'L', ArrowRight: 'R', d: 'R', D: 'R', ArrowUp: 'U', w: 'U', W: 'U', ArrowDown: 'D', s: 'D', S: 'D' };
  function onKeyDown(e) {
    if (!st || current !== 'play' || G.paused || G.over) return;
    const k = KEYMAP[e.key];
    if (k) { e.preventDefault(); st.hold.add(k); }
    if ((e.key === ' ' || e.key === 'Enter') && st.swing) { e.preventDefault(); if (!e.repeat) st.swing(); }
  }
  function onKeyUp(e) { const k = KEYMAP[e.key]; if (k && st) st.hold.delete(k); }
  const input = () => {
    const h = st.hold;
    return { x: (h.has('R') ? 1 : 0) - (h.has('L') ? 1 : 0), y: (h.has('U') ? 1 : 0) - (h.has('D') ? 1 : 0) };
  };

  // ---------- canvas + particles ----------
  function fitCanvas() {
    const cv = st.cv, r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    st.W = r.width; st.H = r.height;
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    st.cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    st.dpr = dpr;
  }
  function spawn(p) { st.parts.push(Object.assign({ life: 0, max: .6, vx: 0, vy: 0, r: 4, rot: 0, vr: 0 }, p)); }
  function splash(x, y, n = 10, c = '#E8F7FF') {
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = rnd(40, 170); spawn({ type: 'drop', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(2, 4.5), max: rnd(.35, .7), c }); }
    spawn({ type: 'ring', x, y, r: 6, grow: 70, max: .55, c: 'rgba(255,255,255,.8)' });
  }
  function sparkle(x, y, n = 12, c = '#FFE27A') {
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = rnd(60, 220); spawn({ type: 'star', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(4, 8), max: rnd(.5, .9), c, vr: rnd(-6, 6) }); }
    spawn({ type: 'ring', x, y, r: 10, grow: 110, max: .5, c: 'rgba(255,240,170,.95)', w: 5 });
  }
  function confetti(x, y, n = 60) {
    const cs = ['#F7C93B', '#3DB86A', '#E8433A', '#4AA3E8', '#B66BE8', '#FFFFFF'];
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = rnd(120, 420); spawn({ type: 'conf', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(4, 7), max: rnd(1, 1.8), c: pick(cs), vr: rnd(-10, 10) }); }
  }
  function floatText(x, y, txt, c = '#fff') { spawn({ type: 'text', x, y, vy: -60, max: 1, txt, c }); }
  function stepParts(dt) {
    for (const p of st.parts) {
      p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      const k = Math.exp(-3 * dt); p.vx *= k; p.vy *= k;
    }
    st.parts = st.parts.filter(p => p.life < p.max);
  }
  function drawParts(toS) {
    const c = st.cx;
    for (const p of st.parts) {
      const k = p.life / p.max, [sx, sy] = toS(p.x, p.y);
      c.globalAlpha = 1 - k;
      if (p.type === 'drop') { c.fillStyle = p.c; c.beginPath(); c.arc(sx, sy, p.r * (1 - k * .5), 0, 6.28); c.fill(); }
      else if (p.type === 'ring') { c.strokeStyle = p.c; c.lineWidth = (p.w || 3) * (1 - k); c.beginPath(); c.arc(sx, sy, p.r + p.grow * k, 0, 6.28); c.stroke(); }
      else if (p.type === 'star') { c.save(); c.translate(sx, sy); c.rotate(p.rot); c.fillStyle = p.c; starPath(c, p.r * (1 - k * .4)); c.fill(); c.restore(); }
      else if (p.type === 'conf') { c.save(); c.translate(sx, sy); c.rotate(p.rot); c.fillStyle = p.c; c.fillRect(-p.r, -p.r * .45, p.r * 2, p.r * .9); c.restore(); }
      else if (p.type === 'text') { c.font = `900 26px ${FONT}`; c.textAlign = 'center'; c.direction = 'ltr'; c.lineWidth = 5; c.strokeStyle = '#3B2412'; c.strokeText(p.txt, sx, sy); c.fillStyle = p.c; c.fillText(p.txt, sx, sy); }
      else if (p.type === 'dust') { c.fillStyle = p.c; c.beginPath(); c.arc(sx, sy, p.r * (1 + k * 1.5), 0, 6.28); c.fill(); }
    }
    c.globalAlpha = 1;
  }
  function starPath(c, r) {
    c.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    c.closePath();
  }
  function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  // a capybara seen from above; faces up (-y). s = scale
  function capyTop(c, s = 1, cap = null) {
    c.save(); c.scale(s, s);
    c.fillStyle = '#7F4E26'; c.beginPath(); c.ellipse(0, 10, 12, 14, 0, 0, 6.28); c.fill();
    const body = c.createRadialGradient(-3, 4, 2, 0, 9, 14); body.addColorStop(0, '#D99A5B'); body.addColorStop(1, '#A8682F');
    c.fillStyle = body; c.beginPath(); c.ellipse(0, 9, 11, 13, 0, 0, 6.28); c.fill();
    c.fillStyle = '#7F4E26'; [-6.5, 6.5].forEach(x => { c.beginPath(); c.arc(x, -11, 3.4, 0, 6.28); c.fill(); });
    const head = c.createRadialGradient(-2, -8, 1, 0, -5, 11); head.addColorStop(0, '#E8B477'); head.addColorStop(1, '#B9773F');
    c.fillStyle = head; c.beginPath(); c.ellipse(0, -5, 9.5, 10, 0, 0, 6.28); c.fill();
    c.fillStyle = '#8A5730'; c.beginPath(); c.ellipse(0, -13, 6, 4.6, 0, 0, 6.28); c.fill();
    c.fillStyle = '#3A2210'; [-2.2, 2.2].forEach(x => { c.beginPath(); c.arc(x, -14.5, 1.1, 0, 6.28); c.fill(); });
    [-4.4, 4.4].forEach(x => { c.fillStyle = '#2A1708'; c.beginPath(); c.arc(x, -7, 1.9, 0, 6.28); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x - .6, -7.6, .7, 0, 6.28); c.fill(); });
    if (cap) { c.fillStyle = cap; c.beginPath(); c.ellipse(0, -2, 8.5, 7, 0, 0, 6.28); c.fill(); c.beginPath(); c.ellipse(0, -9, 7, 3.4, 0, Math.PI, 0); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-2.5, -3.5, 3, 2, -.4, 0, 6.28); c.fill(); }
    c.restore();
  }
  // letter / word tag (rounded rect) at screen x,y
  function tagDraw(c, x, y, text, style, bob, scale = 1) {
    c.font = `900 ${text.length > 1 ? 22 : 28}px ${FONT}`;
    const w = Math.max(46, c.measureText(text).width + 24) * scale, h = 46 * scale;
    c.save(); c.translate(x, y + bob); c.rotate(Math.sin(bob * .4) * .06);
    c.fillStyle = 'rgba(0,30,60,.28)'; c.beginPath(); c.ellipse(3, h * .55, w * .55, h * .2, 0, 0, 6.28); c.fill();
    const pal = style === 'good' ? ['#4CCB6E', '#2E9C4F', '#1D6E36', '#fff'] : style === 'bad' ? ['#FF9A3D', '#E0701C', '#9A4610', '#fff'] : ['#FFF8EC', '#F0DDBE', '#5B8DB8', '#3B2412'];
    if (style === 'good') { c.shadowColor = 'rgba(120,255,160,.9)'; c.shadowBlur = 14 + 6 * Math.sin(bob); }
    rrect(c, -w / 2, -h / 2 + 4, w, h, 11); c.fillStyle = pal[2]; c.fill();
    c.shadowBlur = 0;
    rrect(c, -w / 2, -h / 2, w, h, 11);
    const gr = c.createLinearGradient(0, -h / 2, 0, h / 2); gr.addColorStop(0, pal[0]); gr.addColorStop(1, pal[1]);
    c.fillStyle = gr; c.fill(); c.lineWidth = 3; c.strokeStyle = pal[2]; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.35)'; rrect(c, -w / 2 + 5, -h / 2 + 4, w - 10, h * .28, 6); c.fill();
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'ltr';
    if (pal[3] === '#fff') { c.lineWidth = 4; c.strokeStyle = pal[2]; c.strokeText(text, 0, 2); }
    c.fillStyle = pal[3]; c.fillText(text, 0, 2);
    c.restore();
  }

  // ---------- common lifecycle ----------
  function begin(G, kind) {
    if (st) stop();
    G.mini = {};
    G.hearts = G.heartsMax = G.phase === 'boss' ? 2 : 3;
    st = { kind, G, me: G, hold: new Set(), parts: [], shake: 0, t: 0, intro: 1.7, done: false, swing: null, toastT: 0 };
  }
  function attach(update, draw) {
    st.cv = $('#miniCv'); st.cx = st.cv.getContext('2d');
    fitCanvas(); st.layout && st.layout();
    st.onResize = () => { if (!st) return; fitCanvas(); st.layout && st.layout(); };
    window.addEventListener('resize', st.onResize);
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
    const me = st.me, mine = st;
    st.loop = dt => {
      if (st !== mine || G !== me || current !== 'play') { if (st === mine) stop(); else Clock.off(mine.loop); return; }
      if (!G.paused) {
        st.t += dt;
        if (st.intro > 0) st.intro -= dt;
        st.shake = Math.max(0, st.shake - dt * 2.4);
        if (st.toastT > 0) st.toastT -= dt;
        update(dt);
        stepParts(dt);
      }
      draw();
    };
    Clock.on(st.loop);
    setTimeout(() => { const h = $('#mHint'); h && h.classList.add('on'); }, 900);
    setTimeout(() => { const h = $('#mHint'); h && h.classList.remove('on'); }, 6500);
  }
  function stop() {
    if (!st) return;
    Clock.off(st.loop);
    window.removeEventListener('resize', st.onResize);
    document.removeEventListener('keydown', onKeyDown);
    document.removeEventListener('keyup', onKeyUp);
    st = null;
  }
  function say(msg) { if (st.toastT > 0) return; st.toastT = 2.2; toast(msg); }
  function flash(cls) { const f = document.querySelector('#mini .flash'); if (!f) return; f.className = 'flash'; void f.offsetWidth; f.className = 'flash ' + cls; }
  function loseHeart() {
    const G = st.G;
    G.mistakes++; G.hearts--; drawHearts(G.hearts);
    Sound.play('wrong'); st.shake = 1; flash('bad');
    if (G.hearts <= 0) { st.done = true; setTimeout(() => { if (G === st?.me) lose(); }, 700); }
  }
  function finish() {
    const G = st.G;
    st.done = true;
    setTimeout(() => Sound.speak(st ? st.T.say : ''), 200);
    win();
    Sound.play('clear');
    G.locked = true;
  }

  // ======================= RIVER: kayak =======================
  function riverStart(G) {
    begin(G, 'river');
    const n = G.n, easy = n <= 3, boss = n >= 8;
    const T = st.T = makeTarget('river', n, easy ? 3 : 4, easy ? 5 : 7);
    st.title = L('קאפי בקיאק', 'קאפי בקיאק', 'Capy in a Kayak');
    st.hint = boss ? L('אסוף את המילים של המשפט ושוט לקו הסיום. האנקונדה רודפת אחריך!', 'אספי את המילים של המשפט ושוטי לקו הסיום. האנקונדה רודפת אחרייך!', 'Collect the words of the sentence and reach the finish. The anaconda is chasing you!')
      : easy ? L('חתור עם החצים ואסוף את האותיות הירוקות כדי לאיית את המילה. היזהר מהכתומות!', 'חתרי עם החצים ואספי את האותיות הירוקות כדי לאיית את המילה. היזהרי מהכתומות!', 'Paddle with the arrows and collect the green letters to spell the word. Avoid the orange ones!')
        : L('עכשיו בלי צבעים: אסוף רק את האותיות של המילה!', 'עכשיו בלי צבעים: אספי רק את האותיות של המילה!', 'No colours now: collect only the letters of the word!');
    G.mini.winTitle = L('חצית את קו הסיום!', 'חצית את קו הסיום!', 'You crossed the finish line!');
    G.mini.loseTitle = boss ? t('caught', predName(G.b), false) : L('הקיאק נתקע בנהר', 'הקיאק נתקע בנהר', 'Your kayak got stuck');
    // course
    const good = T.units.map((u, i) => ({ text: u, ix: i }));
    const nBad = T.kind === 'sentence' ? 4 : easy ? Math.max(2, T.units.length - 1) : T.units.length + 1;
    const bad = (T.kind === 'sentence' ? wrongWords('river', T, nBad) : wrongLetters(T, nBad)).map(x => ({ text: x, ix: -1 }));
    const seq = good.slice();
    bad.forEach(b => seq.splice(1 + Math.floor(Math.random() * seq.length), 0, b));
    const gap = easy ? 240 : boss ? 200 : 215;
    st.seed = rnd(0, 6);
    st.tags = seq.map((x, i) => Object.assign(x, { y: 300 + i * gap + rnd(-30, 30), u: (i % 2 ? 1 : -1) * rnd(.15, .8), taken: false, ph: rnd(0, 6) }));
    st.len = 300 + seq.length * gap + 200;
    st.rocks = []; st.sands = [];
    const bridgeGap = Math.floor(seq.length / 2);
    for (let i = 0; i < seq.length; i++) {
      const y = 300 + i * gap + gap / 2;
      if (i === bridgeGap) { st.bridgeY = y; continue; }
      if (i % 3 === 2) st.sands.push({ y, u: Math.random() < .5 ? -.62 : .62, rx: 58, ry: 30 });
      else if (Math.random() < (easy ? .55 : .85)) st.rocks.push({ y: y + rnd(-25, 25), u: rnd(-.7, .7), r: rnd(17, 25) });
    }
    st.current = easy ? 60 : boss ? 95 : 80;
    st.limit = Math.round(st.len / 105 + 14 + (T.kind === 'sentence' ? 8 : 0));
    st.time = 0;
    st.k = { x: 0, y: 70, vx: 0, vy: 0, ang: 0, pad: 0, wake: 0 };
    st.cam = 70;
    if (boss) st.snake = { y: -460, sp: 112 + (n - 8) * 16 };
    st.layout = () => {
      st.RW = cl(st.W * .62, 220, 440);
      st.A = cl((st.W - st.RW) / 2 - 26, 0, 230);
      if (!st.k.x) st.k.x = cxAt(st.k.y);
    };
    shell(G, `<div class="timer" id="timer"><div class="fill"></div></div>`,
      `<div class="pad pad-l"><button class="pbtn" data-k="L" aria-label="left">${arrow(180)}</button><button class="pbtn" data-k="R" aria-label="right">${arrow(0)}</button></div>
       <div class="pad pad-r"><button class="pbtn" data-k="U" aria-label="forward">${arrow(-90)}</button><button class="pbtn" data-k="D" aria-label="back">${arrow(90)}</button></div>`);
    ['L', 'R', 'U', 'D'].forEach(k => bindHold(`.pbtn[data-k="${k}"]`, k));
    attach(riverUpdate, riverDraw);
    setTimeout(() => Sound.speak(T.say), 1300);
  }
  const arrow = deg => `<svg viewBox="0 0 24 24" style="transform:rotate(${deg}deg)"><path d="M5 12h12M12 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const cxAt = y => st.W / 2 + st.A * (.62 * Math.sin(y / 300 + st.seed) + .38 * Math.sin(y / 170 + st.seed * 2.1));
  const rwAt = y => st.RW * (1 + .13 * Math.sin(y / 330 + st.seed * 3));
  const tagPos = tg => [cxAt(tg.y) + tg.u * (rwAt(tg.y) / 2 - 34), tg.y];
  const toSR = (x, y) => [x, st.H * .7 - (y - st.cam)];

  function riverUpdate(dt) {
    const G = st.G, k = st.k;
    const live = st.intro <= 0 && !st.done;
    const inp = live ? input() : { x: 0, y: st.done && !G.hearts ? 0 : st.done ? 1 : 0 };
    // sand: shallow water drags
    let drag = 1.9;
    for (const s of st.sands) { const sx = cxAt(s.y) + s.u * rwAt(s.y) / 2; if (((k.x - sx) / s.rx) ** 2 + ((k.y - s.y) / s.ry) ** 2 < 1) { drag = 6; if (Math.random() < .3) spawn({ type: 'dust', x: k.x + rnd(-10, 10), y: k.y - 30, r: 3, max: .5, c: 'rgba(233,210,154,.7)' }); } }
    const ACC = 560, cur = live || st.done ? st.current : 0;
    k.vx += inp.x * ACC * dt; k.vy += inp.y * ACC * dt;
    const f = Math.exp(-drag * dt);
    k.vx *= f; k.vy = -cur + (k.vy + cur) * f;
    k.x += k.vx * dt; k.y += k.vy * dt;
    if (k.y < 40) { k.y = 40; k.vy = Math.max(0, k.vy); }
    // banks
    const off = k.x - cxAt(k.y), half = rwAt(k.y) / 2 - 15;
    if (Math.abs(off) > half) {
      const sg = Math.sign(off); k.x = cxAt(k.y) + sg * half;
      if (Math.abs(k.vx) > 50) { Sound.play('tap'); splash(k.x + sg * 12, k.y, 6, 'rgba(255,255,255,.9)'); st.shake = Math.max(st.shake, .35); }
      k.vx = -sg * Math.max(40, Math.abs(k.vx) * .45);
    }
    // rocks
    for (const r of st.rocks) {
      const rx = cxAt(r.y) + r.u * (rwAt(r.y) / 2 - 30), dx = k.x - rx, dy = k.y - r.y, d = Math.hypot(dx, dy), min = r.r + 17;
      if (d < min && d > 0) {
        const nx = dx / d, ny = dy / d; k.x = rx + nx * min; k.y = r.y + ny * min;
        const vn = k.vx * nx + k.vy * ny;
        if (vn < 0) { k.vx -= 1.7 * vn * nx; k.vy -= 1.7 * vn * ny; if (vn < -60) { Sound.play('hit'); splash(rx + nx * r.r, r.y + ny * r.r, 9); st.shake = Math.max(st.shake, .5); } }
      }
    }
    // tags
    for (const tg of st.tags) {
      if (tg.taken || st.done) continue;
      const [tx, ty] = tagPos(tg);
      if (Math.hypot(k.x - tx, k.y - ty) < 36) {
        tg.taken = true;
        if (tg.ix >= 0) {
          fillSlot(tg.ix); sparkle(tx, ty); Sound.play('correct'); G.xpGain += 8; floatText(tx, ty - 20, '+8');
          if (st.tags.every(x => x.ix < 0 || x.taken)) { setTimeout(() => Sound.speak(st ? st.T.say : ''), 350); say(L('כל הכבוד! עכשיו שוט לקו הסיום', 'כל הכבוד! עכשיו שוטי לקו הסיום', 'Well done! Now paddle to the finish')); $('#mTarget').classList.add('done'); }
        } else { splash(tx, ty, 14, '#FFB066'); k.vy -= 140; loseHeart(); }
      }
    }
    // finish line
    if (k.y > st.len - 12 && !st.done) {
      if (st.tags.every(x => x.ix < 0 || x.taken)) { confetti(k.x, k.y + 40, 90); G.xpGain += Math.max(0, Math.round((st.limit - st.time) / 2)); finish(); }
      else { k.y = st.len - 14; k.vy = -170; Sound.play('tap'); say(L('קודם אסוף את כל המילה!', 'קודם אספי את כל המילה!', 'Collect the whole word first!')); }
    }
    // anaconda (boss)
    const sn = st.snake;
    if (sn && live) {
      sn.y += sn.sp * dt; sn.y = Math.max(sn.y, k.y - 640);
      const sx = cxAt(sn.y) + Math.sin(st.t * 2.6) * rwAt(sn.y) * .22;
      if (sn.y > k.y - 34 && Math.abs(sx - k.x) < 62) { splash(k.x, k.y - 20, 16); k.vy += 200; sn.y = k.y - 430; Sound.play('growl'); loseHeart(); }
    }
    // paddling look
    const mv = Math.abs(inp.x) + Math.abs(inp.y);
    k.pad += dt * (mv ? 9 : 1.4);
    k.ang = lerp(k.ang, cl(k.vx / 320, -.45, .45), 1 - Math.exp(-8 * dt));
    k.wake -= dt;
    if (Math.hypot(k.vx, k.vy + st.current) > 50 && k.wake <= 0) { k.wake = .07; spawn({ type: 'ring', x: k.x - Math.sin(k.ang) * -34, y: k.y - 34, r: 5, grow: 26, max: .9, c: 'rgba(255,255,255,.55)', w: 2.5 }); }
    if (mv && Math.sin(k.pad) * Math.sin(k.pad - dt * 9) < 0) { const side = Math.cos(k.pad) > 0 ? 1 : -1; splash(k.x + side * 34, k.y, 4, 'rgba(255,255,255,.9)'); }
    // camera + timer
    st.cam = lerp(st.cam, k.y + 40, 1 - Math.exp(-5 * dt));
    if (live) {
      st.time += dt;
      const frac = st.time / st.limit, tm = $('#timer');
      if (tm) { tm.firstElementChild.style.transform = `scaleX(${Math.max(0, 1 - frac)})`; tm.className = 'timer' + (frac > .82 ? ' danger' : frac > .6 ? ' warn' : ''); }
      if (frac >= 1) { st.done = true; G.mistakes++; G.mini.loseTitle = L('נגמר הזמן בנהר', 'נגמר הזמן בנהר', "Time's up on the river"); Sound.play('wrong'); setTimeout(() => { if (G === st?.me) lose(); }, 500); }
    }
  }

  function riverDraw() {
    const c = st.cx, W = st.W, H = st.H, k = st.k, t = st.t;
    c.save();
    if (st.shake > 0) c.translate((Math.random() - .5) * 14 * st.shake, (Math.random() - .5) * 14 * st.shake);
    const yTop = st.cam + H * .7 + 80, yBot = st.cam - H * .3 - 80;
    // banks
    const gg = c.createLinearGradient(0, 0, W, 0); gg.addColorStop(0, '#3D8A35'); gg.addColorStop(.5, '#4FA043'); gg.addColorStop(1, '#3D8A35');
    c.fillStyle = gg; c.fillRect(-20, -20, W + 40, H + 40);
    const step0 = Math.floor(yBot / 46);
    for (let i = step0; i * 46 < yTop; i++) {
      for (let j = 0; j < 5; j++) {
        const x = hash(i * 7 + j) * W, [, sy] = toSR(0, i * 46 + hash(i + j * 3) * 40);
        c.strokeStyle = j % 2 ? 'rgba(30,90,30,.45)' : 'rgba(140,210,110,.4)'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(x, sy); c.lineTo(x - 3, sy - 7); c.moveTo(x + 3, sy); c.lineTo(x + 5, sy - 8); c.stroke();
      }
    }
    // shore + water polygon
    const ys = []; for (let y = yBot; y <= yTop; y += 14) ys.push(y);
    const edge = (sg, pad) => ys.map(y => toSR(cxAt(y) + sg * (rwAt(y) / 2 + pad), y));
    const poly = pad => { const a = edge(-1, pad), b = edge(1, pad).reverse(); c.beginPath(); a.concat(b).forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
    poly(16); c.fillStyle = '#D9C08A'; c.fill();
    poly(7); c.fillStyle = '#B9A06A'; c.fill();
    poly(0); const wg = c.createLinearGradient(0, 0, 0, H); wg.addColorStop(0, '#2A86BC'); wg.addColorStop(1, '#2373A6'); c.fillStyle = wg; c.fill();
    c.save(); poly(0); c.clip();
    c.strokeStyle = 'rgba(110,200,240,.28)'; c.lineWidth = st.RW * .5; c.lineJoin = 'round';
    c.beginPath(); ys.forEach((y, i) => { const [x, sy] = toSR(cxAt(y), y); i ? c.lineTo(x, sy) : c.moveTo(x, sy); }); c.stroke();
    // flow streaks drift downstream
    c.strokeStyle = 'rgba(255,255,255,.32)'; c.lineWidth = 2.2; c.lineCap = 'round';
    const span = 900, drift = (t * st.current) % span;
    for (let i = 0; i < 46; i++) {
      const base = Math.floor((yBot) / span) * span + hash(i) * span;
      for (let rep = 0; rep < 3; rep++) {
        const y = base + rep * span - drift; if (y < yBot || y > yTop) continue;
        const u = hash(i * 3.3) * 1.6 - .8, x = cxAt(y) + u * rwAt(y) / 2, [sx, sy] = toSR(x, y);
        c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx, sy + 16 + hash(i * 9) * 14); c.stroke();
      }
    }
    // shore foam
    c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 5;
    [-1, 1].forEach(sg => { c.beginPath(); edge(sg, -2).forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); });
    c.restore();
    // trees on banks
    for (let i = Math.floor(yBot / 110); i * 110 < yTop; i++) {
      [-1, 1].forEach(sg => {
        const y = i * 110 + hash(i * 5 + sg) * 60, dist = 40 + hash(i * 11 + sg) * 160;
        const x = cxAt(y) + sg * (rwAt(y) / 2 + 16 + dist); if (x < -60 || x > W + 60) return;
        tree(c, ...toSR(x, y), 26 + hash(i * 13 + sg) * 22, hash(i + sg));
      });
    }
    // start dock + finish line
    stripeLine(0, '#8A5A33', 'START');
    finishLine();
    // sand banks + rocks
    for (const s of st.sands) {
      const [sx, sy] = toSR(cxAt(s.y) + s.u * rwAt(s.y) / 2, s.y);
      c.fillStyle = '#C9AE6E'; c.beginPath(); c.ellipse(sx, sy, s.rx + 6, s.ry + 6, 0, 0, 6.28); c.fill();
      c.fillStyle = '#E9D29A'; c.beginPath(); c.ellipse(sx, sy, s.rx, s.ry, 0, 0, 6.28); c.fill();
      c.fillStyle = 'rgba(160,120,60,.35)'; for (let j = 0; j < 7; j++) { c.beginPath(); c.arc(sx + (hash(j + s.y) - .5) * s.rx * 1.4, sy + (hash(j * 2 + s.y) - .5) * s.ry, 2, 0, 6.28); c.fill(); }
    }
    for (const r of st.rocks) {
      const [sx, sy] = toSR(cxAt(r.y) + r.u * (rwAt(r.y) / 2 - 30), r.y);
      if (sy < -60 || sy > H + 60) continue;
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3; c.beginPath(); c.arc(sx, sy + 3, r.r + 5 + Math.sin(t * 3 + r.y) * 2, 0, 6.28); c.stroke();
      const rg = c.createRadialGradient(sx - r.r * .35, sy - r.r * .4, 2, sx, sy, r.r); rg.addColorStop(0, '#B5BDC2'); rg.addColorStop(1, '#5A6368');
      c.fillStyle = rg; c.beginPath(); c.ellipse(sx, sy, r.r, r.r * .86, .3, 0, 6.28); c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(sx - r.r * .3, sy - r.r * .35, r.r * .35, r.r * .18, -.5, 0, 6.28); c.fill();
    }
    // bridge shadow under the kayak layer
    if (st.bridgeY) { const [, by] = toSR(0, st.bridgeY); c.fillStyle = 'rgba(0,20,40,.25)'; c.fillRect(0, by - 10, W, 44); }
    // tags
    const easy = st.G.n <= 3;
    for (const tg of st.tags) {
      if (tg.taken) continue;
      const [tx, ty] = tagPos(tg), [sx, sy] = toSR(tx, ty);
      if (sy < -60 || sy > H + 60) continue;
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; c.beginPath(); c.ellipse(sx, sy + 22, 30 + Math.sin(t * 2 + tg.ph) * 4, 9, 0, 0, 6.28); c.stroke();
      tagDraw(c, sx, sy, tg.text, easy ? (tg.ix >= 0 ? 'good' : 'bad') : 'plain', Math.sin(t * 2.2 + tg.ph) * 3);
    }
    if (st.snake) snakeDraw(c);
    // kayak
    kayak(c, ...toSR(k.x, k.y), k);
    drawParts(toSR);
    if (st.bridgeY) bridge(c, st.bridgeY);
    c.restore();
    // progress rail
    const prog = cl(k.y / st.len, 0, 1);
    c.fillStyle = 'rgba(0,0,0,.25)'; rrect(c, W - 16, H * .3, 7, H * .4, 4); c.fill();
    c.fillStyle = '#F7C93B'; rrect(c, W - 16, H * .3 + H * .4 * (1 - prog), 7, H * .4 * prog, 4); c.fill();
  }
  function tree(c, x, y, r, h) {
    c.fillStyle = 'rgba(0,40,0,.28)'; c.beginPath(); c.ellipse(x + r * .35, y + r * .35, r, r * .8, 0, 0, 6.28); c.fill();
    const cols = h > .5 ? ['#2B6B2A', '#3A8A35', '#5DB04A'] : ['#2F6E3B', '#3F8F4A', '#6CBF5E'];
    c.fillStyle = cols[0]; c.beginPath(); c.arc(x, y, r, 0, 6.28); c.fill();
    c.fillStyle = cols[1]; c.beginPath(); c.arc(x - r * .2, y - r * .2, r * .72, 0, 6.28); c.fill();
    c.fillStyle = cols[2]; c.beginPath(); c.arc(x - r * .35, y - r * .38, r * .36, 0, 6.28); c.fill();
  }
  function stripeLine(y, col, label) {
    const c = st.cx, [, sy] = toSR(0, y); if (sy < -80 || sy > st.H + 80) return;
    const x0 = cxAt(y) - rwAt(y) / 2 - 20, w = rwAt(y) + 40;
    c.fillStyle = col; c.fillRect(x0, sy, w, 26);
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; for (let x = x0 + 22; x < x0 + w; x += 22) { c.beginPath(); c.moveTo(x, sy); c.lineTo(x, sy + 26); c.stroke(); }
    c.font = `900 18px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'ltr'; c.fillStyle = '#FFF3D6'; c.fillText(label, cxAt(y), sy + 14);
  }
  function finishLine() {
    const c = st.cx, y = st.len, [, sy] = toSR(0, y); if (sy < -140 || sy > st.H + 60) return;
    const x0 = cxAt(y) - rwAt(y) / 2 - 10, w = rwAt(y) + 20, sq = 13;
    for (let i = 0; i * sq < w; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#222' : '#fff'; c.fillRect(x0 + i * sq, sy - j * sq, sq, sq); }
    const open = st.tags.every(x => x.ix < 0 || x.taken);
    [x0 - 6, x0 + w + 6].forEach((px, i) => {
      c.fillStyle = '#5A3A22'; c.fillRect(px - 4, sy - 70, 8, 84);
      c.fillStyle = open ? '#3DB86A' : '#E8433A'; c.beginPath(); c.moveTo(px, sy - 70); c.lineTo(px + (i ? -30 : 30), sy - 60 + Math.sin(st.t * 6 + i) * 3); c.lineTo(px, sy - 48); c.fill();
    });
    c.fillStyle = open ? 'rgba(61,184,106,.92)' : 'rgba(40,30,50,.85)'; rrect(c, cxAt(y) - 64, sy - 66, 128, 34, 10); c.fill();
    c.font = `900 20px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'ltr'; c.fillStyle = '#fff'; c.fillText('FINISH', cxAt(y), sy - 48);
  }
  function bridge(c, y) {
    const [, sy] = toSR(0, y); if (sy < -80 || sy > st.H + 80) return;
    const x0 = cxAt(y) - rwAt(y) / 2 - 46, w = rwAt(y) + 92;
    c.fillStyle = '#7A4E2C'; c.fillRect(x0, sy - 24, w, 46);
    for (let x = x0; x < x0 + w; x += 16) { c.fillStyle = (x / 16) % 2 < 1 ? '#9A6A3E' : '#8A5C34'; c.fillRect(x + 1, sy - 22, 14, 42); }
    c.fillStyle = '#4E3018'; c.fillRect(x0, sy - 30, w, 8); c.fillRect(x0, sy + 22, w, 8);
    for (let x = x0 + 8; x < x0 + w; x += 48) { c.fillStyle = '#3A2210'; c.fillRect(x, sy - 34, 8, 16); c.fillRect(x, sy + 18, 8, 16); }
  }
  function kayak(c, x, y, k) {
    c.save(); c.translate(x, y); c.rotate(k.ang);
    c.fillStyle = 'rgba(0,25,50,.3)'; c.beginPath(); c.ellipse(5, 8, 17, 44, 0, 0, 6.28); c.fill();
    c.beginPath(); c.moveTo(0, -46); c.quadraticCurveTo(17, -18, 15, 10); c.quadraticCurveTo(12, 36, 0, 46); c.quadraticCurveTo(-12, 36, -15, 10); c.quadraticCurveTo(-17, -18, 0, -46); c.closePath();
    const hg = c.createLinearGradient(-15, 0, 15, 0); hg.addColorStop(0, '#C83E14'); hg.addColorStop(.45, '#FFB04A'); hg.addColorStop(1, '#D9481B');
    c.fillStyle = hg; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#6E250C'; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -42); c.lineTo(0, -20); c.moveTo(0, 26); c.lineTo(0, 40); c.stroke();
    c.fillStyle = '#3A2210'; c.beginPath(); c.ellipse(0, 4, 10, 17, 0, 0, 6.28); c.fill();
    // paddle sweeps
    const sw = Math.sin(k.pad) * .55;
    c.save(); c.translate(0, -1); c.rotate(sw);
    c.strokeStyle = '#5A3A1E'; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-36, 0); c.lineTo(36, 0); c.stroke();
    c.fillStyle = '#F7C93B'; c.strokeStyle = '#9A6A10'; c.lineWidth = 1.5;
    [-1, 1].forEach(s => { c.beginPath(); c.ellipse(s * 38, 0, 9, 4.5, 0, 0, 6.28); c.fill(); c.stroke(); });
    c.restore();
    c.save(); c.translate(0, 8); capyTop(c, .95); c.restore();
    c.strokeStyle = '#A8682F'; c.lineWidth = 4; c.lineCap = 'round';
    [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * 8, 6); c.lineTo(Math.cos(sw) * s * 15, Math.sin(sw) * s * 15 - 1); c.stroke(); });
    c.restore();
  }
  function snakeDraw(c) {
    const sn = st.snake;
    for (let j = 16; j >= 0; j--) {
      const y = sn.y - j * 15, x = cxAt(y) + Math.sin(st.t * 2.6 - j * .45) * rwAt(y) * .22, [sx, sy] = toSR(x, y);
      if (sy < -40 || sy > st.H + 40) continue;
      const r = j === 0 ? 17 : 13 - j * .4;
      c.fillStyle = j % 2 ? '#2F6B2A' : '#3E8A33'; c.beginPath(); c.arc(sx, sy, r, 0, 6.28); c.fill();
      c.fillStyle = 'rgba(20,40,10,.55)'; c.beginPath(); c.arc(sx + r * .2, sy, r * .35, 0, 6.28); c.fill();
      if (j === 0) {
        c.fillStyle = '#F7E04A'; [-7, 7].forEach(dx => { c.beginPath(); c.ellipse(sx + dx, sy - 5, 4.5, 3.5, 0, 0, 6.28); c.fill(); });
        c.fillStyle = '#111'; [-7, 7].forEach(dx => { c.fillRect(sx + dx - .8, sy - 8, 1.6, 6); });
        c.strokeStyle = '#E8433A'; c.lineWidth = 2; c.beginPath(); c.moveTo(sx, sy - 16); c.lineTo(sx, sy - 24 - Math.abs(Math.sin(st.t * 12)) * 6); c.stroke();
      }
    }
  }

  // ======================= GOLF: aim + power =======================
  function golfStart(G) {
    begin(G, 'golf');
    const n = G.n, easy = n <= 3, boss = n >= 8;
    const T = st.T = makeTarget('golf', n, easy ? 3 : 4, easy ? 4 : 5);
    st.title = L('קאפי על הגרין', 'קאפי על הגרין', 'Capy on the Green');
    st.hint = L('כוון עם החצים, לחץ "חבטה" להפעלת מד הכוח ולחץ שוב כדי לחבוט. נחת על האותיות לפי הסדר!', 'כווני עם החצים, לחצי "חבטה" להפעלת מד הכוח ולחצי שוב כדי לחבוט. נחתי על האותיות לפי הסדר!', 'Aim with the arrows, tap SWING to start the power bar and tap again to hit. Land on the letters in order!');
    if (boss) st.hint = L('נחת על המילים לפי סדר המשפט. החפרפרת תנסה לחסום אותך!', 'נחתי על המילים לפי סדר המשפט. החפרפרת תנסה לחסום אותך!', 'Land on the words in sentence order. The mole will try to block you!');
    G.mini.winTitle = L('איזה גולף!', 'איזה גולף!', 'What a golfer!');
    G.mini.loseTitle = L('נגמרו הלבבות במגרש', 'נגמרו הלבבות במגרש', 'Out of hearts on the course');
    const words = T.kind === 'sentence';
    st.cols = words ? 3 : easy ? 4 : 5; st.rows = 4;
    const cells = st.cols * st.rows;
    const fill = words ? wrongWords('golf', T, cells - T.units.length) : Array.from({ length: cells - T.units.length }, () => pick(ALPHA));
    st.cells = shuffle(T.units.concat(fill)).map(text => ({ text, ok: false, flash: 0 }));
    st.next = 0;
    st.aim = 0; st.power = 0; st.pph = 0; st.state = 'aim'; st.club = 0; st.swingT = 0;
    st.ball = { x: 0, y: 0, vx: 0, vy: 0, h: 0, s: 0, D: 1 };
    st.windOn = n >= 4 && !boss; st.wind = 0;
    st.pspeed = easy ? .9 : boss ? 1.5 : 1.2;
    if (boss) st.mole = { cell: -1, up: 0, t: 1.5 };
    st.layout = golfLayout;
    shell(G, `<div class="mini-power" id="mPow"><div class="mp-bar"><div class="mp-fill" id="mPowF"></div><i class="mp-mark" id="mPowM"></i></div><small>${L('כוח', 'כוח', 'Power')}</small></div>
      ${st.windOn ? `<div class="mini-wind" id="mWind"></div>` : ''}`,
      `<div class="pad pad-l"><button class="pbtn" data-k="L" aria-label="aim left">${arrow(180)}</button><button class="pbtn" data-k="R" aria-label="aim right">${arrow(0)}</button></div>
       <div class="pad pad-r"><button class="swing" id="mSwing">${L('חבטה', 'חבטה', 'SWING')}</button></div>`);
    bindHold('.pbtn[data-k="L"]', 'L'); bindHold('.pbtn[data-k="R"]', 'R');
    st.swing = golfSwing;
    $('#mSwing').addEventListener('pointerdown', e => { e.preventDefault(); golfSwing(); });
    // drag on the field to aim
    const cv = $('#miniCv');
    const aimAt = e => { if (!st || st.state !== 'aim' || st.intro > 0) return; const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (y < st.teeY - 10) st.aim = cl(Math.atan2(x - st.teeX, st.teeY - y), -1.25, 1.25); };
    cv.addEventListener('pointerdown', e => { st && (st.drag = true); aimAt(e); });
    cv.addEventListener('pointermove', e => { if (st && st.drag) aimAt(e); });
    cv.addEventListener('pointerup', () => { st && (st.drag = false); });
    newWind();
    attach(golfUpdate, golfDraw);
    setTimeout(() => Sound.speak(T.say), 1300);
  }
  function newWind() {
    if (!st.windOn) return;
    st.wind = (Math.random() < .5 ? -1 : 1) * rnd(25, 25 + st.G.n * 9);
    const el = $('#mWind'); if (!el) return;
    const lv = Math.min(3, Math.ceil(Math.abs(st.wind) / 30));
    el.innerHTML = `<span>${L('רוח', 'רוח', 'Wind')}</span><b class="ltr" style="transform:scaleX(${st.wind < 0 ? -1 : 1})">${'➤'.repeat(lv)}</b>`;
  }
  function golfLayout() {
    const W = st.W, H = st.H, words = st.T.kind === 'sentence';
    st.fx0 = Math.max(8, W / 2 - Math.min(W - 16, 620) / 2); st.fx1 = W - st.fx0;
    const tb = $('#mTarget'); st.fy0 = tb ? Math.round(tb.getBoundingClientRect().bottom - st.cv.getBoundingClientRect().top + 10) : 150; st.fy1 = H - 108;
    st.teeX = W / 2; st.teeY = st.fy1 - 60;
    const room = st.teeY - 150 - st.fy0;
    let gw = Math.min(st.fx1 - st.fx0 - 28, st.cols * (words ? 120 : 84));
    let cw = gw / st.cols, ch = words ? cw * .5 : cw;
    if (ch * st.rows > room * .78) { ch = room * .78 / st.rows; cw = words ? ch * 2 : ch; gw = cw * st.cols; }
    st.cw = cw; st.ch = ch; st.gx0 = W / 2 - gw / 2; st.gy0 = st.fy0 + 18;
    st.Dmax = (st.teeY - st.gy0) * 1.04;
    if (st.state === 'aim' || st.state === 'power') { st.ball.x = st.teeX; st.ball.y = st.teeY; }
  }
  const cellRect = i => { const r = Math.floor(i / st.cols), c = i % st.cols; return [st.gx0 + c * st.cw, st.gy0 + r * st.ch, st.cw, st.ch]; };
  function golfSwing() {
    if (!st || st.intro > 0 || st.done || st.G.paused) return;
    if (st.state === 'aim') { st.state = 'power'; st.pph = 0; Sound.play('tap'); return; }
    if (st.state === 'power') {
      const p = Math.max(.08, st.power), b = st.ball;
      b.D = p * st.Dmax; const v0 = Math.sqrt(2 * 420 * b.D);
      b.vx = Math.sin(st.aim) * v0; b.vy = -Math.cos(st.aim) * v0; b.s = 0; b.p = p; b.h = 0;
      st.state = 'roll'; st.swingT = .35;
      Sound.play('hit'); setTimeout(() => Sound.play('whoosh'), 60);
      for (let i = 0; i < 8; i++) spawn({ type: 'dust', x: b.x + rnd(-8, 8), y: b.y + rnd(-4, 6), vx: rnd(-60, 60), vy: rnd(-20, 40), r: 3, max: .5, c: 'rgba(120,200,90,.8)' });
    }
  }
  function golfUpdate(dt) {
    const b = st.ball, inp = st.intro > 0 || st.done ? { x: 0 } : input();
    if (st.state === 'aim') st.aim = cl(st.aim + inp.x * 1.1 * dt, -1.25, 1.25);
    if (st.state === 'power') { st.pph += dt * st.pspeed * 2; const ph = st.pph % 2; st.power = ph < 1 ? ph : 2 - ph; }
    st.club = st.state === 'power' ? st.power : Math.max(-.6, st.club - dt * 9);
    if (st.swingT > 0) st.swingT -= dt;
    const pf = $('#mPowF'); if (pf) { pf.style.transform = `scaleY(${st.state === 'power' ? st.power : 0})`; $('#mPowM').style.bottom = `${(st.state === 'power' ? st.power : 0) * 100}%`; }
    // mole pops between cells
    const m = st.mole;
    if (m && !st.done) {
      m.t -= dt;
      if (m.t <= 0) {
        if (m.up > .5) { m.target = 0; m.t = rnd(.7, 1.2); }
        else { const free = st.cells.map((x, i) => i).filter(i => !st.cells[i].ok); m.cell = pick(free); m.target = 1; m.t = rnd(2.4, 3.6); Sound.play('growl'); }
      }
      m.up = lerp(m.up, m.target || 0, 1 - Math.exp(-10 * dt));
    }
    if (st.state === 'roll') {
      const sp = Math.hypot(b.vx, b.vy), ns = Math.max(0, sp - 420 * dt);
      if (sp > 0) { b.vx *= ns / sp; b.vy *= ns / sp; }
      if (st.windOn && b.h > 1) b.vx += st.wind * dt * 2.2;
      b.x += b.vx * dt; b.y += b.vy * dt; b.s += sp * dt;
      const air = b.D * .45, wasUp = b.h > 0;
      b.h = b.s < air ? Math.sin(Math.PI * b.s / air) * (10 + 46 * b.p) : 0;
      if (wasUp && b.h === 0) for (let i = 0; i < 6; i++) spawn({ type: 'dust', x: b.x, y: b.y, vx: rnd(-50, 50), vy: rnd(-50, 50), r: 2.5, max: .4, c: 'rgba(90,160,70,.8)' });
      const R = 7;
      if (b.x < st.fx0 + R) { b.x = st.fx0 + R; b.vx = Math.abs(b.vx) * .55; Sound.play('tap'); }
      if (b.x > st.fx1 - R) { b.x = st.fx1 - R; b.vx = -Math.abs(b.vx) * .55; Sound.play('tap'); }
      if (b.y < st.fy0 + R) { b.y = st.fy0 + R; b.vy = Math.abs(b.vy) * .55; Sound.play('tap'); }
      if (b.y > st.fy1 - R) { b.y = st.fy1 - R; b.vy = -Math.abs(b.vy) * .55; }
      if (m && m.up > .6 && b.h < 8) {
        const [x, y, w, h] = cellRect(m.cell), mx = x + w / 2, my = y + h / 2, dx = b.x - mx, dy = b.y - my, d = Math.hypot(dx, dy), min = Math.min(w, h) * .34 + R;
        if (d < min && d > 0) { const nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny; b.x = mx + nx * min; b.y = my + ny * min; if (vn < 0) { b.vx -= 1.8 * vn * nx; b.vy -= 1.8 * vn * ny; Sound.play('hit'); st.shake = .4; sparkle(b.x, b.y, 5, '#fff'); } }
      }
      if (ns < 5) { b.vx = b.vy = 0; st.state = 'result'; golfResult(); }
    }
    if (st.state === 'return') {
      st.retT += dt * 2.4; const k = Math.min(1, st.retT), e = 1 - Math.pow(1 - k, 3);
      b.x = lerp(st.retFrom[0], st.teeX, e); b.y = lerp(st.retFrom[1], st.teeY, e); b.h = Math.sin(Math.PI * k) * 30;
      if (k >= 1) { b.h = 0; st.state = 'aim'; newWind(); }
    }
    st.cells.forEach(c => { c.flash = Math.max(0, c.flash - dt * 1.6); });
  }
  function golfResult() {
    const G = st.G, b = st.ball;
    const i = st.cells.findIndex((_, k) => { const [x, y, w, h] = cellRect(k); return b.x >= x && b.x <= x + w && b.y >= y && b.y <= y + h; });
    const cell = st.cells[i];
    const back = (ms = 750) => setTimeout(() => { if (!st || st.done) return; st.retFrom = [b.x, b.y]; st.retT = 0; st.state = 'return'; }, ms);
    if (!cell) { say(L('פספוס, נסה שוב', 'פספוס, נסי שוב', 'Missed, try again')); Sound.play('whoosh'); return back(); }
    if (st.mole && st.mole.up > .6 && st.mole.cell === i) { say(L('החפרפרת חוסמת!', 'החפרפרת חוסמת!', 'The mole is blocking!')); return back(); }
    if (cell.ok) { say(L('את האות הזאת כבר אספת', 'את האות הזאת כבר אספת', 'Already used')); return back(); }
    const [x, y, w, h] = cellRect(i);
    if (cell.text === st.T.units[st.next]) {
      cell.ok = true; fillSlot(st.next); st.next++;
      sparkle(x + w / 2, y + h / 2, 16); Sound.play('correct'); G.xpGain += 12; floatText(x + w / 2, y, '+12');
      if (st.next >= st.T.units.length) { confetti(x + w / 2, y + h / 2, 90); $('#mTarget').classList.add('done'); G.xpGain += 10; finish(); return; }
      if (st.T.kind === 'sentence' || st.G.n <= 3) setTimeout(() => Sound.speak(cell.text), 150);
    } else {
      cell.flash = 1;
      say(st.T.kind === 'sentence' ? L('לא המילה הבאה', 'לא המילה הבאה', 'Not the next word') : L('לא האות הבאה', 'לא האות הבאה', 'Not the next letter'));
      loseHeart();
      if (st.done) return;
    }
    back(900);
  }

  function golfDraw() {
    const c = st.cx, W = st.W, H = st.H, t = st.t;
    c.save();
    if (st.shake > 0) c.translate((Math.random() - .5) * 12 * st.shake, (Math.random() - .5) * 12 * st.shake);
    // rough
    c.fillStyle = '#3F8A36'; c.fillRect(-20, -20, W + 40, H + 40);
    for (let i = 0; i < 70; i++) { const x = hash(i) * W, y = hash(i * 3.7) * H; c.strokeStyle = 'rgba(20,70,20,.4)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 3, y - 7); c.moveTo(x + 4, y); c.lineTo(x + 6, y - 8); c.stroke(); }
    // decor: bunker + pond + trees outside the fairway
    if (st.fx0 > 70) {
      c.fillStyle = '#E6D29C'; c.beginPath(); c.ellipse(st.fx0 * .5, H * .62, st.fx0 * .32, 34, .3, 0, 6.28); c.fill();
      c.fillStyle = '#3C9AD0'; c.beginPath(); c.ellipse(W - st.fx0 * .5, H * .45, st.fx0 * .3, 48, -.2, 0, 6.28); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.beginPath(); c.ellipse(W - st.fx0 * .5, H * .45, st.fx0 * .3 - 8, 40, -.2, 0, 6.28); c.stroke();
      [[.4, .2], [.6, .85], [.3, .9]].forEach(([u, v], j) => { tree(c, st.fx0 * u, H * v, 30, j / 3); tree(c, W - st.fx0 * u, H * (1 - v * .6), 34, (j + 1) / 3); });
    }
    // fairway with mowing stripes
    c.save(); rrect(c, st.fx0, st.fy0, st.fx1 - st.fx0, st.fy1 - st.fy0, 26); c.clip();
    for (let y = st.fy0, i = 0; y < st.fy1; y += 34, i++) { c.fillStyle = i % 2 ? '#5BB04C' : '#66BC55'; c.fillRect(st.fx0, y, st.fx1 - st.fx0, 34); }
    c.restore();
    c.strokeStyle = '#2F6E2A'; c.lineWidth = 5; rrect(c, st.fx0, st.fy0, st.fx1 - st.fx0, st.fy1 - st.fy0, 26); c.stroke();
    // tee box
    c.fillStyle = 'rgba(255,255,255,.14)'; rrect(c, st.teeX - 60, st.teeY - 28, 120, 56, 12); c.fill();
    [-44, 44].forEach(dx => { c.fillStyle = '#E8433A'; c.beginPath(); c.arc(st.teeX + dx, st.teeY + 14, 5, 0, 6.28); c.fill(); });
    // blocks
    const words = st.T.kind === 'sentence';
    st.cells.forEach((cell, i) => {
      const [x, y, w, h] = cellRect(i), pad = Math.min(w, h) * .07, bw = w - pad * 2, bh = h - pad * 2, bx = x + pad, by = y + pad;
      c.fillStyle = cell.ok ? '#1F7A3E' : '#C9B48E'; rrect(c, bx, by + 5, bw, bh, 10); c.fill();
      const face = cell.ok ? ['#53D07A', '#2FA457'] : cell.flash > 0 ? ['#FF7A70', '#E8433A'] : ['#FFFDF6', '#F3E6CC'];
      const gr = c.createLinearGradient(0, by, 0, by + bh); gr.addColorStop(0, face[0]); gr.addColorStop(1, face[1]);
      const jig = cell.flash > 0 ? Math.sin(t * 60) * 3 * cell.flash : 0;
      rrect(c, bx + jig, by, bw, bh, 10); c.fillStyle = gr; c.fill(); c.lineWidth = 2.5; c.strokeStyle = cell.ok ? '#1F7A3E' : '#B79C70'; c.stroke();
      c.font = `900 ${words ? Math.min(bh * .48, 24) : bh * .52}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'ltr';
      c.fillStyle = cell.ok || cell.flash > 0 ? '#fff' : '#3B2412'; c.fillText(cell.text, bx + bw / 2 + jig, by + bh / 2 + 2);
    });
    // mole
    const m = st.mole;
    if (m && m.cell >= 0 && m.up > .03) {
      const [x, y, w, h] = cellRect(m.cell), mx = x + w / 2, my = y + h / 2, r = Math.min(w, h) * .36;
      c.fillStyle = '#4A2E1A'; c.beginPath(); c.ellipse(mx, my + r * .4, r * 1.05, r * .55, 0, 0, 6.28); c.fill();
      c.save(); c.beginPath(); c.rect(mx - r * 1.2, my - r * 2, r * 2.4, r * 2.4 + r * .4); c.clip();
      const up = (1 - m.up) * r * 1.6;
      c.fillStyle = '#6B4A3A'; c.beginPath(); c.ellipse(mx, my + up, r * .78, r * .9, 0, 0, 6.28); c.fill();
      c.fillStyle = '#F2A0A8'; c.beginPath(); c.ellipse(mx, my + up + r * .25, r * .22, r * .16, 0, 0, 6.28); c.fill();
      c.fillStyle = '#1B1B1B'; rrect(c, mx - r * .62, my + up - r * .25, r * 1.24, r * .3, r * .12); c.fill();
      c.fillStyle = '#E8433A'; c.beginPath(); c.ellipse(mx, my + up - r * .55, r * .7, r * .38, 0, Math.PI, 0); c.fill();
      c.restore();
    }
    // aim line + landing ring
    const b = st.ball;
    if (st.state === 'aim' || st.state === 'power') {
      const len = (st.G.n >= 8 ? .62 : 1) * Math.min(st.Dmax, (b.y - st.fy0 - 10) / Math.max(.3, Math.cos(st.aim)));
      const dx = Math.sin(st.aim), dy = -Math.cos(st.aim);
      c.save(); c.setLineDash([12, 10]); c.lineDashOffset = -t * 40; c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 4; c.lineCap = 'round';
      c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 4;
      c.beginPath(); c.moveTo(b.x + dx * 16, b.y + dy * 16); c.lineTo(b.x + dx * len, b.y + dy * len); c.stroke(); c.restore();
      for (let d = ((t * 60) % 46) + 30; d < len - 10; d += 46) { // chevrons running out
        const px = b.x + dx * d, py = b.y + dy * d;
        c.save(); c.translate(px, py); c.rotate(st.aim); c.strokeStyle = 'rgba(255,240,150,.95)'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(-7, 5); c.lineTo(0, -3); c.lineTo(7, 5); c.stroke(); c.restore();
      }
      if (st.state === 'power' && st.G.n <= 3) {
        const d = Math.max(.08, st.power) * st.Dmax, px = b.x + dx * d, py = b.y + dy * d;
        c.strokeStyle = '#F7C93B'; c.lineWidth = 3; c.beginPath(); c.arc(px, py, 14, 0, 6.28); c.stroke();
        c.beginPath(); c.moveTo(px - 20, py); c.lineTo(px - 8, py); c.moveTo(px + 8, py); c.lineTo(px + 20, py); c.moveTo(px, py - 20); c.lineTo(px, py - 8); c.moveTo(px, py + 8); c.lineTo(px, py + 20); c.stroke();
      }
    }
    // golfer (rotates with the aim), club swings
    c.save(); c.translate(st.teeX, st.teeY); c.rotate(st.aim);
    c.translate(-46, 8);
    const swing = st.state === 'roll' || st.swingT > 0 ? -.6 + Math.max(0, st.swingT) * 2 : st.club * 1.6;
    c.save(); c.translate(4, -2); c.rotate(-Math.PI / 2 + .25 + swing);
    c.strokeStyle = '#C9CED2'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 40); c.stroke();
    c.fillStyle = '#5E676C'; rrect(c, -4, 37, 11, 7, 2); c.fill();
    c.restore();
    c.rotate(Math.PI / 2); capyTop(c, 1.5, '#E8433A');
    c.restore();
    // ball
    {
      c.fillStyle = 'rgba(0,30,0,.3)'; c.beginPath(); c.ellipse(b.x + b.h * .3, b.y + 4 + b.h * .2, 7, 4, 0, 0, 6.28); c.fill();
      const by = b.y - b.h, br = 8 + b.h * .06;
      const bg = c.createRadialGradient(b.x - 2, by - 2, 1, b.x, by, br); bg.addColorStop(0, '#fff'); bg.addColorStop(1, '#C9D2D8');
      c.fillStyle = bg; c.beginPath(); c.arc(b.x, by, br, 0, 6.28); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1; c.stroke();
      if (st.state === 'roll' && Math.hypot(b.vx, b.vy) > 200) spawn({ type: 'dust', x: b.x, y: by, r: 3, max: .25, c: 'rgba(255,255,255,.6)' });
    }
    drawParts((x, y) => [x, y]);
    c.restore();
  }

  function start(G) { (G.bid === 'river' ? riverStart : golfStart)(G); }
  return { has, start, stop, get live() { return st; } };
})();
