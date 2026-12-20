// Capy's Word Quest - game engine.
// States: SETUP, MENU, BIOME_SELECT (map + world path), GAMEPLAY, PAUSE, STAGE_CLEAR, GAME_OVER, plus wardrobe/settings.

const BIOMES = [
  { id: 'ice',    he: 'עולם הקרח',      en: 'Ice World',         pred: 'leopard',  predHe: 'נמר השלג',      particles: 'snow' },
  { id: 'jungle', he: 'עולם הג׳ונגל',   en: 'Jungle World',      pred: 'jaguar',   predHe: 'היגואר',        particles: 'leaves' },
  { id: 'river',  he: 'עולם הנהר',      en: 'River World',       pred: 'anaconda', predHe: 'האנקונדה',      particles: 'bubbles' },
  { id: 'city',   he: 'עולם העיר',      en: 'City World',        pred: 'dogs',     predHe: 'להקת הכלבים',   particles: 'dust' },
  { id: 'space',  he: 'עולם החלל',      en: 'Space World',       pred: 'alien',    predHe: 'צייד החייזרים', particles: 'stars' },
  { id: 'surf',   he: 'עולם הגלישה',    en: 'Surf World',        pred: 'shark',    predHe: 'הכריש',         particles: 'sparkle' },
  { id: 'escape', he: 'חדר הבריחה',     en: 'Escape Room World', pred: 'robot',    predHe: 'הרובוט השומר',  particles: 'dust' },
  { id: 'sports', he: 'עולם הספורט',    en: 'Sports World',      pred: 'bull',     predHe: 'השור',          particles: 'confetti' },
  { id: 'golf',   he: 'עולם הגולף',     en: 'Golf World',        pred: 'mole',     predHe: 'החפרפרת',       particles: 'sparkle' }
];
const STAGES = 10;
const KEY = 'capy-quest-v1';

// ---------- Save ----------
const blank = () => ({ name: '', gender: 'b', xp: 0, skin: 'classic', stars: {}, sfx: true, music: true, unlockAll: false, seenSkins: ['classic'], lang: 'he' });
let S = load();
function load() { try { return Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { return blank(); } }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode */ } }

// ---------- Helpers ----------
const $ = (sel, root = document) => root.querySelector(sel);
const g = (boy, girl) => S.gender === 'g' ? girl : boy;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
let uidN = 0; const uid = () => 'u' + (++uidN);

function levelInfo(xp = S.xp) {
  let level = 1, need = 120, into = xp;
  while (into >= need) { into -= need; level++; need = 120 + (level - 1) * 40; }
  return { level, into, need };
}
const stageStars = (b, n) => (S.stars[b] || [])[n - 1] || 0;
const worldStars = b => (S.stars[b] || []).reduce((a, x) => a + (x || 0), 0);
const worldDone = b => stageStars(b, STAGES) > 0;
function worldOpen(i) { return S.unlockAll || i === 0 || worldDone(BIOMES[i - 1].id); }
function stageOpen(b, n) { return S.unlockAll || n === 1 || stageStars(b, n - 1) > 0; }

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2200);
}

// ---------- Screens ----------
let current = null;
function show(id, biome = null) {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
  document.body.dataset.biome = biome || '';
  current = id;
  if (id !== 'play' && id !== 'world') Particles.stop();
}
function openOverlay(id) { $('#' + id).classList.add('on'); setTimeout(() => { const b = $('#' + id + ' button'); b && b.focus({ preventScroll: true }); }, 60); }
function closeOverlay(id) { $('#' + id).classList.remove('on'); }

// ---------- SETUP ----------
function renderSetup(gender = S.gender || 'b', nameDraft = S.name) {
  $('#setup').innerHTML = `
    <div class="setup-card">
      ${capySVG('classic', 'happy', uid())}
      ${langSwitch('setupLang')}
      <h2>${t('hi')}</h2>
      <p>${S.name ? t('setupEdit') : t('setupIntro')}</p>
      <label class="sr" for="nameIn">${t('nameLbl')}</label>
      <input id="nameIn" class="field" maxlength="16" autocomplete="off" placeholder="${t('namePh')}" value="${esc(nameDraft)}">
      <div class="seg gender" role="group" aria-label="${t('genderLbl')}">
        <button data-g="b" aria-pressed="${gender === 'b'}">${t('boy')}</button>
        <button data-g="g" aria-pressed="${gender === 'g'}">${t('girl')}</button>
      </div>
      <button class="btn big" id="setupGo">${icon('play')} ${t('go')}</button>
    </div>`;
  $('#setup').querySelectorAll('.seg.gender button').forEach(b => b.onclick = () => {
    gender = b.dataset.g; Sound.play('tap');
    $('#setup').querySelectorAll('.seg.gender button').forEach(x => x.setAttribute('aria-pressed', x === b));
  });
  bindLang('#setupLang', () => renderSetup(gender, $('#nameIn').value));
  const go = () => {
    const name = $('#nameIn').value.trim();
    if (!name) { $('#nameIn').focus(); $('#nameIn').animate([{ transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'none' }], 300); return; }
    S.name = name; S.gender = gender; save(); Sound.unlock(); Sound.play('clear'); goHome();
  };
  $('#setupGo').onclick = go;
  $('#nameIn').onkeydown = e => { if (e.key === 'Enter') go(); };
  show('setup');
  setTimeout(() => $('#nameIn').focus(), 300);
}

// ---------- MENU ----------
function goHome() {
  const L = levelInfo();
  $('#home').innerHTML = `
    ${sceneSVG('jungle')}<div class="veil"></div>
    <div class="topbar">
      <span class="chip lvl">${icon('bolt')} ${t('level', L.level)}</span>
      <span class="chip">${icon('star')} ${totalStars()}</span>
      <span style="flex:1"></span>
      <button class="btn round paper" id="toWardrobe" aria-label="${t('wardrobe')}">${icon('hanger')}</button>
      <button class="btn round paper" id="toSettings" aria-label="${t('settings')}">${icon('gear')}</button>
    </div>
    <div class="home-main">
      <h1 class="logo"><span class="l1">Capy's Word Quest</span><span class="l2">Survival of the Smartest</span></h1>
      <div class="home-capy">${capySVG(S.skin, 'idle', uid())}</div>
      <p class="hello">${t('ready', esc(S.name))}</p>
      <button class="btn big gold" id="playBtn">${icon('play')} ${t('play')}</button>
      <div class="xpbar"><div class="lbl"><span>${t('level', L.level)}</span><span class="ltr">${L.into} / ${L.need} XP</span></div><div class="track"><div class="fill" style="width:${L.into / L.need * 100}%"></div></div></div>
    </div>`;
  $('#playBtn').onclick = () => { Sound.unlock(); Sound.play('tap'); goMap(); };
  $('#toWardrobe').onclick = () => { Sound.play('tap'); goWardrobe(); };
  $('#toSettings').onclick = () => { Sound.play('tap'); goSettings(); };
  show('home');
  Sound.music('menu');
}
const totalStars = () => BIOMES.reduce((a, b) => a + worldStars(b.id), 0);

// ---------- BIOME_SELECT: world map ----------
function goMap() {
  $('#map').innerHTML = `
    <div class="topbar">
      <button class="btn round paper" id="mapBack" aria-label="${t('backHome')}">${icon('home')}</button>
      <h1>${t('chooseWorld')}</h1>
      <span class="chip">${icon('star')} ${totalStars()} / ${BIOMES.length * STAGES * 3}</span>
    </div>
    <div class="worlds">
      ${BIOMES.map((b, i) => {
        const open = worldOpen(i);
        return `<button class="world ${open ? '' : 'locked'}" data-i="${i}" ${open ? '' : 'aria-disabled="true"'} aria-label="${worldName(b)}${open ? '' : t('locked')}">
          ${sceneSVG(b.id)}${predatorSVG(b.pred, uid())}
          <div class="info"><div class="name"><b>${worldName(b)}</b><span>${worldAlt(b)}</span></div><span class="num">${i + 1}</span></div>
          ${open ? `<div class="stars">${icon('star')}<span class="count ltr">${worldStars(b.id)}/30</span></div>`
                 : `<div class="lockmsg">${icon('lock')} ${t('finishToOpen', worldName(BIOMES[i - 1]))}</div>`}
        </button>`;
      }).join('')}
    </div>`;
  $('#mapBack').onclick = () => { Sound.play('tap'); goHome(); };
  $('#map').querySelectorAll('.world').forEach(el => el.onclick = () => {
    const i = +el.dataset.i;
    if (!worldOpen(i)) { Sound.play('wrong'); toast(t('finishFirst', worldName(BIOMES[i - 1]))); return; }
    Sound.play('tap'); goWorld(BIOMES[i].id);
  });
  show('map');
  Sound.music('menu');
}

// ---------- BIOME_SELECT: stage path ----------
let worldBiome = null;
function goWorld(bid) {
  worldBiome = bid;
  const b = BIOMES.find(x => x.id === bid);
  const next = Array.from({ length: STAGES }, (_, k) => k + 1).find(n => stageStars(bid, n) === 0 && stageOpen(bid, n)) || 0;
  $('#world').innerHTML = `
    ${sceneSVG(bid)}<canvas class="particles"></canvas>
    <div class="topbar">
      <button class="btn round paper" id="worldBack" aria-label="${t('backMap')}">${icon('back', 'dirflip')}</button>
      <h1 style="color:${bid === 'space' || bid === 'escape' ? '#fff' : 'var(--ink)'}">${worldName(b)}</h1>
      <span class="chip">${icon('star')} <span class="ltr">${worldStars(bid)}/30</span></span>
    </div>
    <div class="world-head"><div class="foe-tag">${predatorSVG(b.pred, uid())}<div><small>${t('predHere')}</small>${cap(predName(b))}</div></div></div>
    <div class="path-wrap" id="pathWrap"></div>`;
  $('#worldBack').onclick = () => { Sound.play('tap'); goMap(); };
  show('world', bid);
  layoutPath(bid, next);
  Particles.start($('#world .particles'), b.particles);
  Sound.music(bid);
}
function pathPoints(w, h) {
  // A winding trail: 10 points snaking across the available box.
  const portrait = h > w * 1.1;
  const pts = [];
  for (let i = 0; i < STAGES; i++) {
    if (portrait) {
      const row = Math.floor(i / 2), col = row % 2 ? 1 - (i % 2) : i % 2;
      pts.push([.28 + col * .44 + (row % 2 ? -.04 : .04), .17 + row * .185]);
    } else {
      const row = Math.floor(i / 5), k = i % 5, col = row ? 4 - k : k;
      pts.push([.12 + col * .19, (row ? .72 : .3) + (k % 2 ? .1 : -.06)]);
    }
  }
  // RTL: the trail starts on the right; LTR: on the left
  return isEn() ? pts : pts.map(([x, y]) => [1 - x, y]);
}
function layoutPath(bid, next) {
  const wrap = $('#pathWrap'); if (!wrap) return;
  const w = wrap.clientWidth, h = wrap.clientHeight;
  const pts = pathPoints(w, h);
  const d = pts.map(([x, y], i) => {
    const X = x * w, Y = y * h;
    if (!i) return `M${X} ${Y}`;
    const [px, py] = pts[i - 1];
    const mx = (px * w + X) / 2, my = (py * h + Y) / 2 - 30;
    return `Q${mx} ${my} ${X} ${Y}`;
  }).join(' ');
  let html = `<svg class="trail" viewBox="0 0 ${w} ${h}"><path d="${d}" stroke="rgba(0,0,0,.22)" stroke-width="22" fill="none" stroke-linecap="round" transform="translate(0 6)"/><path d="${d}" stroke="#FFF8EC" stroke-width="18" fill="none" stroke-linecap="round"/><path d="${d}" stroke="var(--accent)" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="2 16"/></svg>`;
  pts.forEach(([x, y], i) => {
    const n = i + 1, st = stageStars(bid, n), open = stageOpen(bid, n), boss = n >= 8;
    const cls = !open ? 'locked' : st ? 'done' : 'next';
    html += `<button class="node ${cls} ${boss ? 'boss' : ''}" style="left:${x * 100}%;top:${y * 100}%" data-n="${n}" aria-label="${t('stage', n)}${boss ? t('bossStage') : ''}${open ? '' : t('locked')}">
      ${boss ? icon('crown', 'crown') : ''}
      ${open ? n : icon('lock')}
      ${n === (next || (st ? 0 : n)) && open ? `<span class="me">${capySVG(S.skin, 'idle', uid())}</span>` : ''}
      ${st ? `<span class="nstars">${[1, 2, 3].map(k => icon('star', k <= st ? '' : 'empty')).join('')}</span>` : ''}
    </button>`;
  });
  wrap.innerHTML = html;
  wrap.querySelectorAll('.node').forEach(el => el.onclick = () => { Sound.unlock(); Sound.play('tap'); startStage(bid, +el.dataset.n); });
}
window.addEventListener('resize', () => {
  if (current === 'world' && worldBiome) {
    const next = Array.from({ length: STAGES }, (_, k) => k + 1).find(n => stageStars(worldBiome, n) === 0 && stageOpen(worldBiome, n)) || 0;
    layoutPath(worldBiome, next);
  }
  Particles.resize();
});

// ---------- GAMEPLAY ----------
const PHASES = {
  warm: { label: 'חימום',   count: 5, hearts: 3, types: ['visual', 'trEnHe', 'visual', 'trHeEn'] },
  esc:  { label: 'הסלמה',   count: 6, hearts: 3, types: ['spelling', 'grammar', 'visual', 'grammar', 'trHeEn', 'spelling'] },
  boss: { label: 'בוס',     count: 8, hearts: 1, types: ['grammar', 'spelling', 'visual', 'trEnHe', 'trHeEn', 'grammar'] }
};
function phaseOf(n) { return n <= 3 ? 'warm' : n <= 7 ? 'esc' : 'boss'; }
function baseTime(n) { return n <= 3 ? 20 : n <= 7 ? 12 : [7, 6, 5][n - 8]; }

// blurred foreground props per world: depth in front of the fight
const FORE = { ice: ['#F4FBFF', '#CFE6F5', 'mound'], jungle: ['#1E5A26', '#2F7A33', 'fern'], river: ['#1F5E43', '#2F7D56', 'reed'], city: ['#2E2C3A', '#46435A', 'mound'],
  space: ['#231A42', '#3A2C66', 'rock'], surf: ['#E2BE7E', '#F0D49A', 'mound'], escape: ['#2E211B', '#4A362A', 'rock'], sports: ['#246B2B', '#3A8C3F', 'fern'], golf: ['#1F6B2E', '#2F8A3F', 'fern'] };
function foreSVG(bid) {
  const [c1, c2, kind] = FORE[bid] || FORE.ice;
  const clump = (x, flip) => {
    const f = flip ? -1 : 1;
    if (kind === 'fern') return [0, 1, 2, 3, 4].map(i => `<path d="M${x} 600 Q${x + f * (30 + i * 28)} ${470 - i * 22} ${x + f * (70 + i * 40)} ${420 - i * 10}" stroke="${i % 2 ? c1 : c2}" stroke-width="${26 - i * 3}" fill="none" stroke-linecap="round"/>`).join('');
    if (kind === 'reed') return [0, 1, 2, 3, 4, 5].map(i => `<path d="M${x + f * i * 18} 600 Q${x + f * (i * 18 + 14)} ${500 - i * 8} ${x + f * (i * 18 + 6)} ${380 + (i % 3) * 30}" stroke="${i % 2 ? c1 : c2}" stroke-width="10" fill="none" stroke-linecap="round"/>`).join('');
    if (kind === 'rock') return `<path d="M${x - f * 40} 600 Q${x - f * 30} 480 ${x + f * 60} 470 Q${x + f * 170} 470 ${x + f * 210} 600z" fill="${c1}"/><path d="M${x + f * 90} 600 Q${x + f * 120} 520 ${x + f * 190} 525 Q${x + f * 250} 535 ${x + f * 270} 600z" fill="${c2}"/>`;
    return `<ellipse cx="${x}" cy="610" rx="230" ry="110" fill="${c1}"/><ellipse cx="${x + f * 170}" cy="630" rx="150" ry="80" fill="${c2}"/>`;
  };
  return `<svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${clump(-20, false)}${clump(1220, true)}</svg>`;
}

let G = null; // live round
function startStage(bid, n) {
  const b = BIOMES.find(x => x.id === bid), ph = PHASES[phaseOf(n)];
  if (G) G.over = true;
  G = {
    bid, n, b, ph, phase: phaseOf(n),
    hp: ph.count, hpMax: ph.count, hearts: ph.hearts, heartsMax: ph.hearts,
    mistakes: 0, xpGain: 0, used: new Set(), typeIx: Math.floor(Math.random() * ph.types.length),
    q: null, t0: 0, limit: 0, raf: 0, paused: false, pausedAt: 0, locked: false, lastTick: -1, over: false, combo: 0, strikeIx: 0
  };
  Mini.stop();
  if (Mini.has(bid)) { Modes.stop(); Mini.start(G); return; }
  const tod = n <= 3 ? 'day' : n <= 7 ? 'dusk' : 'night';
  $('#play').innerHTML = `
    <div class="arena tod-${tod}" id="arena">
      <div class="cam" id="cam">
        ${sceneSVG(bid)}<canvas class="particles"></canvas>
        <div class="fighters">
          <div class="gshadow" id="predSh"></div><div class="gshadow" id="capySh"></div>
          <div class="fighter-pred${G.phase === 'boss' ? ' boss' : n <= 3 ? ' young' : ''}" id="pred">${predatorSVG(b.pred, uid())}</div><div class="pred-hp" id="predHp"></div>
          <div class="fighter-capy" id="capy">${capySVG(S.skin, 'idle', 'fight')}</div>
        </div>
        <div class="light"></div>
        <div class="fore">${foreSVG(bid)}</div>
        <canvas class="fx" id="fxCanvas"></canvas>
      </div>
      <div class="vignette"></div>
      <div class="stage-banner ${G.phase === 'boss' ? 'is-boss' : ''}" aria-hidden="true"><div class="sb-stripe"></div><div class="sb-text"><small>${worldName(b)}</small><b>${G.phase === 'boss' ? t('boss') : t('stage', n)}</b>${G.phase === 'boss' ? `<small>${predName(b)}</small>` : ''}</div></div>
      <div class="combo" id="combo"></div>
      <div class="flash"></div>
      <div class="hud">
        <button class="btn round paper" id="pauseBtn" aria-label="${t('pause')}">${icon('pause')}</button>
        <span class="where">${worldName(b)} · ${t('stage', n)}${G.phase === 'boss' ? ' · ' + t('boss') : ''}</span>
        <span class="spacer"></span>
        <span class="hearts" id="hearts" aria-label="${t('hearts')}"></span>
      </div>
      <div class="timer" id="timer"><div class="fill"></div></div>
    </div>
    <div class="panel"><div class="q" id="q"></div></div>`;
  $('#pauseBtn').onclick = pause;
  buildPause();
  drawHearts(); drawHp();
  show('play', bid);
  Fight.mount({ arena: $('#arena'), cam: $('#cam'), capyEl: $('#capy'), predEl: $('#pred'), capyShadow: $('#capySh'), predShadow: $('#predSh'), fxCanvas: $('#fxCanvas'), hpEl: $('#predHp'), biome: bid, boss: G.phase === 'boss' });
  Particles.start($('#arena .particles'), b.particles);
  Sound.music(bid);
  const me = G;
  (async () => {
    await sleep(G.phase === 'boss' ? 500 : 250);
    if (G !== me || G.over) return;
    if (G.phase === 'boss') await Moves.bossEntrance(); else { Sound.play('growl'); await sleep(700); }
    if (G === me && !G.over) nextQuestion();
  })();
}
function drawCombo() {
  const el = $('#combo'); if (!el) return;
  if (G.combo < 2) { el.className = 'combo'; el.innerHTML = ''; return; }
  el.innerHTML = `<span class="ltr">COMBO <b>x${G.combo}</b></span>`;
  el.className = 'combo on' + (G.combo % 3 === 0 ? ' hot' : ''); void el.offsetWidth; el.classList.add('pop');
}
function drawHearts(lost = -1) {
  $('#hearts').innerHTML = Array.from({ length: G.heartsMax }, (_, i) =>
    icon(i < G.hearts ? 'heart' : 'heartEmpty', (i < G.hearts ? '' : 'lost') + (i === lost ? ' pop' : ''))).join('');
}
function drawHp(brk = -1) { $('#predHp').innerHTML = Array.from({ length: G.hpMax }, (_, i) => `<i class="${i < G.hp ? '' : 'gone'}${i === brk ? ' break' : ''}"></i>`).join(''); }

// ---------- Question manager ----------
function wordsFor(bid) { return BANK[bid].words; }
function freshWord(bid, filter = () => true) {
  const all = wordsFor(bid).filter(filter);
  const pool = all.filter(w => !G.used.has(w.en));
  const w = pick(pool.length ? pool : all);
  G.used.add(w.en); return w;
}
function distractors(bid, w, key, n = 3) {
  const same = shuffle(wordsFor(bid).filter(x => x[key] !== w[key]));
  return same.slice(0, n);
}
function makeQuestion() {
  const { bid, ph, n } = G;
  let type = ph.types[G.typeIx++ % ph.types.length];
  let base = baseTime(n);
  if (type === 'visual' || type === 'trEnHe' || type === 'trHeEn') {
    const w = freshWord(bid, x => !!x.emoji);
    const ds = distractors(bid, w, 'en');
    if (type === 'visual') return { type, word: w, kind: t('kVisual'), time: base, answer: w.en, opts: shuffle([w, ...ds]).map(x => ({ label: x.en, ok: x === w, en: true })) };
    if (type === 'trEnHe') return { type, word: w, kind: t('kEnHe'), time: base, answer: w.he, opts: shuffle([w, ...ds]).map(x => ({ label: x.he, ok: x === w })) };
    return { type, word: w, kind: t('kHeEn'), time: base, answer: w.en, opts: shuffle([w, ...ds]).map(x => ({ label: x.en, ok: x === w, en: true })) };
  }
  if (type === 'spelling') {
    const w = freshWord(bid, x => !x.en.includes(' ') && x.en.length >= 3 && x.en.length <= 9);
    let letters; do { letters = shuffle(w.en.split('')); } while (letters.join('') === w.en && w.en.length > 1);
    return { type, word: w, kind: t('kSpell'), time: Math.round(base * 1.7 + w.en.length * .6), answer: w.en, letters };
  }
  // grammar
  const items = BANK[bid].grammar;
  let gq = items.filter(x => !G.used.has(x.s));
  gq = pick(gq.length ? gq : items); G.used.add(gq.s);
  return { type, g: gq, kind: t('kGrammar'), time: base + (n >= 8 ? 3 : 2), answer: gq.ok,
    opts: shuffle([gq.ok, ...gq.bad]).map(x => ({ label: x, ok: x === gq.ok, en: true })) };
}

function nextQuestion() {
  if (!G || G.over) return;
  const q = G.q = makeQuestion();
  G.locked = false;
  const box = $('#q');
  let html = `<span class="q-kind">${q.kind}</span>`;
  if (q.type === 'visual') html += `<div class="q-prompt q-emoji">${q.word.emoji}</div>`;
  if (q.type === 'trEnHe') html += `<div class="q-prompt q-word ltr">${esc(q.word.en)}<button class="say" aria-label="${t('listen')}">${icon('speaker')}</button></div>`;
  if (q.type === 'trHeEn') html += `<div class="q-prompt q-word he">${esc(q.word.he)}</div>`;
  if (q.type === 'grammar') html += `<div class="q-sentence">${esc(q.g.s).replace('___', '<span class="blank">&nbsp;</span>')}</div>`;
  if (q.type === 'spelling') {
    html += `<div class="spell-hint"><span class="q-emoji">${q.word.emoji}</span><b>${esc(q.word.he)}</b><button class="say" aria-label="${t('listen')}">${icon('speaker')}</button></div>
      <div class="slots" id="slots">${q.answer.split('').map(() => '<span class="slot"></span>').join('')}</div>
      <div class="tiles" id="tiles">${q.letters.map((l, i) => `<button class="tile" data-i="${i}" aria-label="${l}">${l}</button>`).join('')}</div>
      <button class="btn paper" id="undo" style="min-height:46px;font-size:1rem">${icon('erase')} ${t('erase')}</button>`;
  } else {
    html += Modes.html(G.bid, q);
  }
  html += `<div class="answer-reveal" id="reveal"></div>`;
  box.innerHTML = html; box.classList.remove('enter'); void box.offsetWidth; box.classList.add('enter');

  const say = box.querySelector('.say'); if (say) say.onclick = () => Sound.speak(q.word.en);
  if (q.type === 'spelling') setupSpelling(q);
  else box.querySelectorAll('.opt').forEach(b => b.onclick = () => { if (!b.classList.contains('blocked')) answerChoice(+b.dataset.i); });
  if (q.type === 'spelling') Modes.stop(); else Modes.start(G);

  // predator returns to the far edge, then the clock starts
  Fight.setApproach(0); Fight.setMood('idle');
  G.limit = q.time * 1000; G.t0 = nowMs(); G.lastTick = -1;
  if (q.type === 'trEnHe') setTimeout(() => Sound.speak(q.word.en), 250);
}

// the question timer runs on the same game clock as the animation
const nowMs = () => Clock.t * 1000;
Clock.on(() => tick(nowMs()));
function tick(now) {
  if (!G || !G.q || G.paused || G.locked || G.over || current !== 'play') return;
  const el = now - G.t0, frac = Math.min(1, el / G.limit), left = 1 - frac;
  const t = $('#timer');
  t.querySelector('.fill').style.transform = `scaleX(${left})`;
  t.classList.toggle('warn', left < .5 && left >= .25); t.classList.toggle('danger', left < .25);
  // predator closes in: from 3% to just in front of Capy
  Fight.setApproach(frac);
  const secs = Math.ceil((G.limit - el) / 1000);
  if (secs <= 3 && secs !== G.lastTick && secs > 0) { G.lastTick = secs; Sound.play('tick'); }
  if (frac >= 1) onMiss(true);
}

function answerChoice(i) {
  if (G.locked || G.paused) return;
  const q = G.q, btns = $('#q').querySelectorAll('.opt');
  const ok = q.opts[i].ok;
  $('#opts').classList.add('locked');
  btns[i].classList.add(ok ? 'right' : 'wrong');
  if (!ok) btns.forEach((b, k) => { if (q.opts[k].ok) b.classList.add('right'); });
  ok ? onHit() : onMiss(false);
}

function setupSpelling(q) {
  const typed = []; // tile indexes
  const slots = [...$('#slots').children], tiles = [...$('#tiles').children];
  const paint = () => slots.forEach((s, k) => { s.textContent = typed[k] != null ? q.letters[typed[k]] : ''; s.classList.toggle('filled', typed[k] != null); });
  const add = i => {
    if (G.locked || G.paused || typed.includes(i)) return;
    typed.push(i); tiles[i].classList.add('used'); Sound.play('letter'); paint();
    if (typed.length === q.answer.length) {
      const word = typed.map(k => q.letters[k]).join('');
      G.locked = true;
      if (word === q.answer) { $('#slots').classList.add('right'); onHit(); }
      else { $('#slots').classList.add('wrong'); onMiss(false); }
    }
  };
  const undo = () => { if (G.locked || !typed.length) return; const i = typed.pop(); tiles[i].classList.remove('used'); Sound.play('tap'); paint(); };
  tiles.forEach((t, i) => t.onclick = () => add(i));
  slots.forEach(s => s.onclick = undo);
  $('#undo').onclick = undo;
  G.spellKey = e => {
    if (e.key === 'Backspace') { undo(); return; }
    const k = e.key.toLowerCase();
    const i = q.letters.findIndex((l, ix) => l === k && !typed.includes(ix));
    if (i >= 0) add(i);
  };
}

async function onHit() {
  G.locked = true;
  const frac = Math.min(1, (nowMs() - G.t0) / G.limit);
  const gain = Math.round((10 + 10 * (1 - frac)) * (G.phase === 'boss' ? 1.5 : 1));
  const me = G, q = G.q;
  G.xpGain += gain; G.hp--;
  const final = G.hp <= 0;
  Sound.play('correct');
  if (q.type === 'visual' || q.type === 'trHeEn' || q.type === 'spelling') setTimeout(() => Sound.speak(q.answer), 250);
  G.combo++; drawCombo();
  const kind = G.combo >= 3 && G.combo % 3 === 0 ? 'super' : (G.strikeIx++ % 2 ? 'stomp' : 'dash');
  await Moves.heroStrike(kind, { final, label: `+${gain} XP`, onContact: () => { if (G === me) drawHp(G.hp); } });
  if (G !== me || G.over) return;
  if (final) return win();
  await sleep(150);
  if (G !== me || G.over) return;
  nextQuestion();
}

async function onMiss(timeout) {
  G.locked = true;
  const me = G, q = G.q;
  if (!q) return;
  G.mistakes++; G.hearts--;
  if (timeout && q.opts) { $('#opts').classList.add('locked'); $('#q').querySelectorAll('.opt').forEach((b, k) => { if (q.opts[k].ok) b.classList.add('right'); }); }
  if (timeout && q.type === 'spelling') $('#slots').classList.add('wrong');
  $('#reveal').innerHTML = `${timeout ? t('timeUp') : ''}${t('answer')}<b>${esc(q.answer)}</b>`;
  Sound.play('wrong');
  G.combo = 0; drawCombo();
  await Moves.attack(G.b.pred, { onContact: () => { if (G === me) drawHearts(G.hearts); } });
  if (G !== me || G.over) return;
  await sleep(timeout || q.type === 'spelling' ? 900 : 600);
  if (G !== me || G.over) return;
  if (G.hearts <= 0) return lose();
  nextQuestion();
}

// ---------- PAUSE ----------
function pause() {
  if (!G || G.over || G.locked) return;
  G.paused = true; G.pausedAt = nowMs();
  Sound.play('tap'); openOverlay('pauseOv');
}
function resume() {
  if (!G) return;
  closeOverlay('pauseOv'); Sound.play('tap');
  G.t0 += nowMs() - G.pausedAt; G.paused = false;
}
function quitToWorld() {
  if (G) G.over = true;
  Fight.unmount();
  ['pauseOv', 'clearOv', 'overOv'].forEach(closeOverlay);
  goWorld(G ? G.bid : worldBiome);
}
document.addEventListener('visibilitychange', () => { if (document.hidden && current === 'play' && G && !G.paused && !G.over && !G.locked) pause(); });

// ---------- STAGE_CLEAR ----------
function win() {
  G.over = true;
  if (!G.mini) Fight.victory();
  const stars = G.mistakes === 0 ? 3 : G.mistakes === 1 ? 2 : 1;
  const before = levelInfo().level;
  const arr = S.stars[G.bid] || (S.stars[G.bid] = []);
  const firstClear = !arr[G.n - 1];
  arr[G.n - 1] = Math.max(arr[G.n - 1] || 0, stars);
  const bonus = firstClear ? 30 : 0;
  S.xp += G.xpGain + bonus; save();
  const after = levelInfo().level;
  const newSkins = SKINS.filter(s => s.level > before && s.level <= after);
  const worldFinished = G.n === STAGES;
  const nextWorld = BIOMES[BIOMES.findIndex(b => b.id === G.bid) + 1];
  setTimeout(() => {
    $('#clearOv').innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-labelledby="clearT">
      <div class="art">${capySVG(S.skin, 'happy', uid())}</div>
      <h2 id="clearT">${G.mini ? G.mini.winTitle : worldFinished ? t('beat', predName(G.b)) : t('ran', predName(G.b), G.b.pred === 'dogs')}</h2>
      <p>${worldFinished ? t('worldDone', worldName(G.b), nextWorld && worldName(nextWorld)) : t('stagePassed', G.n)}</p>
      <div class="bigstars">${[1, 2, 3].map(k => icon('star', k <= stars ? 'got' : '')).join('')}</div>
      <div class="reward"><span class="chip lvl">${icon('bolt')} <span class="ltr">+${G.xpGain + bonus} XP</span></span>${after > before ? `<span class="chip">${icon('crown')} ${t('levelUp', after)}</span>` : ''}</div>
      ${newSkins.map(s => `<div class="unlock-note">${t('newSkin', skinName(s))}</div>`).join('')}
      <div class="actions">
        ${G.n < STAGES ? `<button class="btn big gold" id="nextSt">${icon('play')} ${t('nextStage')}</button>`
          : nextWorld ? `<button class="btn big gold" id="nextW">${icon('map')} ${t('toWorld', worldName(nextWorld))}</button>` : ''}
        <button class="btn paper" id="again">${icon('retry')} ${t('again')}</button>
        <button class="btn paper" id="toPath">${icon('back', 'dirflip')} ${t('toPath')}</button>
      </div></div>`;
    openOverlay('clearOv');
    if (after > before) setTimeout(() => Sound.play('levelup'), 900);
    const n = G.n, bid = G.bid;
    const nb = $('#nextSt'); if (nb) nb.onclick = () => { closeOverlay('clearOv'); startStage(bid, n + 1); };
    const nw = $('#nextW'); if (nw) nw.onclick = () => { closeOverlay('clearOv'); goWorld(nextWorld.id); };
    $('#again').onclick = () => { closeOverlay('clearOv'); startStage(bid, n); };
    $('#toPath').onclick = quitToWorld;
  }, 1900);
}

// ---------- GAME_OVER ----------
function lose() {
  G.over = true;
  Sound.play('lose');
  S.xp += Math.round(G.xpGain / 2); save();
  const b = G.b;
  $('#overOv').innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-labelledby="overT">
    <div class="art">${predatorSVG(b.pred, uid())}</div>
    <h2 id="overT">${G.mini ? G.mini.loseTitle : t('caught', predName(b), b.pred === 'dogs')}</h2>
    <p>${G.phase === 'boss' && !G.mini ? t('bossNoMistakes') : ''}${t('canRetry')}${G.xpGain >= 2 ? t('gotXp', Math.round(G.xpGain / 2)) : ''}</p>
    <div class="actions">
      <button class="btn big gold" id="retry">${icon('retry')} ${t('retry')}</button>
      <button class="btn paper" id="overPath">${icon('back', 'dirflip')} ${t('toPath')}</button>
    </div></div>`;
  openOverlay('overOv');
  const n = G.n, bid = G.bid;
  $('#retry').onclick = () => { closeOverlay('overOv'); startStage(bid, n); };
  $('#overPath').onclick = quitToWorld;
}

// ---------- Wardrobe ----------
function goWardrobe() {
  const L = levelInfo().level;
  const sel = SKINS.find(s => s.id === S.skin) || SKINS[0];
  $('#wardrobe').innerHTML = `
    <div class="topbar">
      <button class="btn round paper" id="wBack" aria-label="${t('backHome')}">${icon('home')}</button>
      <h1>${t('wardrobe')}</h1>
      <span class="chip lvl">${icon('bolt')} ${t('level', L)}</span>
    </div>
    <div class="wardrobe-body">
      <div class="stage-capy">${capySVG(sel.id, 'happy', uid())}</div>
      <p class="skin-name">${skinName(sel)}<small>${skinAlt(sel)}</small></p>
      <div class="skins">${SKINS.map(s => {
        const open = L >= s.level;
        return `<button class="skin ${open ? '' : 'locked'}" data-id="${s.id}" aria-pressed="${s.id === S.skin}" aria-label="${skinName(s)}${open ? '' : `, ${t('unlockAt', s.level)}`}">
          ${capySVG(s.id, 'idle', uid())}${open ? '' : `<span class="lv">${icon('lock')} ${t('level', s.level)}</span>`}</button>`;
      }).join('')}</div>
    </div>`;
  $('#wBack').onclick = () => { Sound.play('tap'); goHome(); };
  $('#wardrobe').querySelectorAll('.skin').forEach(b => b.onclick = () => {
    const s = SKINS.find(x => x.id === b.dataset.id);
    if (L < s.level) { Sound.play('wrong'); toast(`${skinName(s)}: ${t('unlockAt', s.level)}`); return; }
    S.skin = s.id; save(); Sound.play('star'); goWardrobe();
  });
  show('wardrobe');
}

// ---------- Settings ----------
function goSettings() {
  $('#settings').innerHTML = `
    <div class="topbar">
      <button class="btn round paper" id="sBack" aria-label="${t('backHome')}">${icon('home')}</button>
      <h1>${t('settings')}</h1>
    </div>
    <div class="settings-body">
      <div class="row"><span class="lbl">${icon('globe')} ${t('language')}</span>${langSwitch('setLang')}</div>
      <div class="row"><span class="lbl">${icon('sound')} ${t('sounds')}</span><button class="switch" role="switch" id="swSfx" aria-checked="${S.sfx}" aria-label="${t('sounds')}"></button></div>
      <div class="row"><span class="lbl">${icon('music')} ${t('music')}</span><button class="switch" role="switch" id="swMusic" aria-checked="${S.music}" aria-label="${t('music')}"></button></div>
      <div class="row"><span class="lbl">${t('player', esc(S.name))}</span><button class="btn paper" id="editPlayer">${t('change')}</button></div>
      <div class="row"><span class="lbl">${icon('lock')} ${t('unlockAll')}</span><button class="switch" role="switch" id="swAll" aria-checked="${S.unlockAll}" aria-label="${t('unlockAll')}"></button></div>
      <div class="row"><span class="lbl">${t('reset')}</span><button class="btn" id="resetBtn" style="--b:var(--bad);--bd:var(--bad-dark)">${t('resetBtn')}</button></div>
    </div>`;
  $('#sBack').onclick = () => { Sound.play('tap'); goHome(); };
  $('#swSfx').onclick = () => { S.sfx = !S.sfx; Sound.setSfx(S.sfx); save(); Sound.play('tap'); goSettings(); };
  $('#swMusic').onclick = () => { S.music = !S.music; Sound.setMusic(S.music); save(); goSettings(); };
  $('#editPlayer').onclick = () => { Sound.play('tap'); renderSetup(); };
  bindLang('#setLang', goSettings);
  $('#swAll').onclick = () => parentGate(() => { S.unlockAll = !S.unlockAll; save(); goSettings(); toast(S.unlockAll ? t('allOpen') : t('relocked')); });
  $('#resetBtn').onclick = () => parentGate(() => {
    $('#gateOv').innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-labelledby="rsT">
      <h2 id="rsT">${t('reset')}</h2><p>${t('confirmReset', esc(S.name))}</p>
      <div class="actions"><button class="btn big" id="rsYes" style="--b:var(--bad);--bd:var(--bad-dark)">${t('resetBtn')}</button><button class="btn paper" id="rsNo">${t('cancel')}</button></div></div>`;
    openOverlay('gateOv');
    $('#rsNo').onclick = () => closeOverlay('gateOv');
    $('#rsYes').onclick = () => { closeOverlay('gateOv'); const lang = S.lang; S = blank(); S.lang = lang; save(); renderSetup(); };
  });
  show('settings');
}
function parentGate(then) {
  const a = 12 + Math.floor(Math.random() * 18), b = 3 + Math.floor(Math.random() * 6);
  $('#gateOv').innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-labelledby="gateT">
    <h2 id="gateT">${t('gateT')}</h2><p>${t('gateP')}</p>
    <div class="gate-q">${a} × ${b} = ?</div>
    <input class="field ltr" id="gateIn" inputmode="numeric" autocomplete="off" aria-label="${t('gateA')}">
    <div class="actions"><button class="btn big good" id="gateOk">${icon('check')} ${t('ok')}</button><button class="btn paper" id="gateNo">${t('cancel')}</button></div></div>`;
  openOverlay('gateOv'); setTimeout(() => $('#gateIn').focus(), 100);
  const ok = () => {
    if (+$('#gateIn').value === a * b) { closeOverlay('gateOv'); then(); }
    else { $('#gateIn').value = ''; Sound.play('wrong'); toast(t('wrongAns')); }
  };
  $('#gateOk').onclick = ok; $('#gateIn').onkeydown = e => { if (e.key === 'Enter') ok(); };
  $('#gateNo').onclick = () => closeOverlay('gateOv');
}

// ---------- Keyboard ----------
document.addEventListener('keydown', e => {
  if (current !== 'play' || !G || G.over) return;
  if (e.key === 'Escape') { $('#pauseOv').classList.contains('on') ? resume() : pause(); return; }
  if (G.paused || G.locked) return;
  if (G.q && G.q.type === 'spelling') { G.spellKey && G.spellKey(e); return; }
  const n = +e.key; if (n >= 1 && n <= 4 && G.q && G.q.opts && n <= G.q.opts.length) answerChoice(n - 1);
});

// ---------- Particles (biome ambience) ----------
const Particles = (() => {
  let cv = null, cx = null, parts = [], kind = '', raf = 0, W = 0, H = 0;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CFG = {
    snow:     { n: 60, make: () => ({ r: 1.5 + Math.random() * 3, vy: .3 + Math.random() * .8, vx: -.3 + Math.random() * .6, c: '#fff', a: .9 }) },
    leaves:   { n: 18, make: () => ({ r: 5 + Math.random() * 5, vy: .4 + Math.random() * .6, vx: -.6 + Math.random() * 1.2, c: pick(['#3E9A36', '#7FD86A', '#F7D046']), a: .9, leaf: true }) },
    bubbles:  { n: 26, make: () => ({ r: 2 + Math.random() * 5, vy: -(.3 + Math.random() * .6), vx: 0, c: '#fff', a: .5, ring: true }) },
    dust:     { n: 30, make: () => ({ r: 1 + Math.random() * 2.2, vy: -.1 + Math.random() * .2, vx: -.2 + Math.random() * .4, c: '#FFE9B8', a: .55 }) },
    stars:    { n: 40, make: () => ({ r: .8 + Math.random() * 1.8, vy: 0, vx: -.15 - Math.random() * .3, c: '#fff', a: .9, twinkle: true }) },
    sparkle:  { n: 26, make: () => ({ r: 1 + Math.random() * 2.4, vy: -.05, vx: -.2 + Math.random() * .4, c: '#FFFBE0', a: .8, twinkle: true }) },
    confetti: { n: 40, make: () => ({ r: 3 + Math.random() * 3, vy: .6 + Math.random() * 1, vx: -.5 + Math.random(), c: pick(['#FF6FAE', '#F7D046', '#5BB8FF', '#7FD86A', '#FF8C42']), a: 1, rect: true }) }
  };
  function resize() { if (!cv) return; const r = cv.getBoundingClientRect(); W = cv.width = Math.max(1, r.width * devicePixelRatio); H = cv.height = Math.max(1, r.height * devicePixelRatio); }
  function spawn(p, any) { Object.assign(p, CFG[kind].make()); p.x = Math.random() * W; p.y = any ? Math.random() * H : (p.vy < 0 ? H + 10 : -10); p.t = Math.random() * 6; p.rot = Math.random() * 6; return p; }
  function frame() {
    cx.clearRect(0, 0, W, H);
    const d = devicePixelRatio;
    for (const p of parts) {
      p.t += .03; p.x += (p.vx + Math.sin(p.t) * .3) * d; p.y += p.vy * d; p.rot += .02;
      if (p.y > H + 20 || p.y < -20 || p.x < -20 || p.x > W + 20) spawn(p, p.vy === 0 || Math.abs(p.vy) < .2);
      cx.globalAlpha = p.twinkle ? p.a * (.4 + .6 * Math.abs(Math.sin(p.t))) : p.a;
      cx.fillStyle = p.c; cx.strokeStyle = p.c; cx.lineWidth = 1.5 * d;
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot);
      if (p.leaf) { cx.beginPath(); cx.ellipse(0, 0, p.r * d, p.r * d * .45, 0, 0, 7); cx.fill(); }
      else if (p.rect) cx.fillRect(-p.r * d / 2, -p.r * d / 4, p.r * d, p.r * d / 2);
      else if (p.ring) { cx.beginPath(); cx.arc(0, 0, p.r * d, 0, 7); cx.stroke(); }
      else { cx.beginPath(); cx.arc(0, 0, p.r * d, 0, 7); cx.fill(); }
      cx.restore();
    }
    raf = requestAnimationFrame(frame);
  }
  return {
    start(canvas, k) {
      this.stop(); if (reduce || !canvas || !CFG[k]) return;
      cv = canvas; cx = cv.getContext('2d'); kind = k; resize();
      parts = Array.from({ length: CFG[k].n }, () => spawn({}, true));
      raf = requestAnimationFrame(frame);
    },
    stop() { cancelAnimationFrame(raf); parts = []; cv = null; },
    resize
  };
})();

// ---------- Boot ----------
function buildPause() {
  $('#pauseOv').innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-labelledby="pauseT">
    <h2 id="pauseT">${t('paused')}</h2><p>${t('pausedP')}</p>
    <div class="actions">
      <button class="btn big gold" id="resumeBtn">${icon('play')} ${t('resume')}</button>
      <button class="btn paper" id="restartBtn">${icon('retry')} ${t('restart')}</button>
      <button class="btn paper" id="leaveBtn">${icon('back', 'dirflip')} ${t('leave')}</button>
    </div></div>`;
  $('#resumeBtn').onclick = resume;
  $('#restartBtn').onclick = () => { closeOverlay('pauseOv'); const { bid, n } = G; G.over = true; startStage(bid, n); };
  $('#leaveBtn').onclick = quitToWorld;
}
function bindLang(sel, rerender) {
  document.querySelectorAll(sel + ' button').forEach(b => b.onclick = () => {
    if (S.lang === b.dataset.lang) return;
    S.lang = b.dataset.lang; save(); applyLang(); Sound.play('tap'); rerender();
  });
}
function boot() {
  applyLang();
  Sound.setSfx(S.sfx); Sound.setMusic(S.music); Sound.stopMusic();
  document.addEventListener('pointerdown', () => Sound.unlock(), { once: true });
  if ('speechSynthesis' in window) speechSynthesis.getVoices();
  S.name ? goHome() : renderSetup();
}
boot();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
