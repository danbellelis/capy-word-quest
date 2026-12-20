// Capy's Word Quest - a different way to answer in every world.
// The answers are moving targets in a small play field: ice floes, swinging vines, lily pads, cars,
// asteroids, surfboards, a spinning safe dial, or a goal with a moving goalkeeper.
// Tokens keep the .opt / #opts contract, so answerChoice() and the keyboard 1-4 still work.

const Modes = (() => {
  let st = null; // { bid, field, toks, t, sp, keeper }
  const HINT = {
    ice:    ['תפוס את גוש הקרח הנכון', 'תפסי את גוש הקרח הנכון', 'Catch the right ice floe'],
    jungle: ['תפוס את הליאנה הנכונה', 'תפסי את הליאנה הנכונה', 'Grab the right vine'],
    river:  ['קפוץ לעלה הנכון', 'קפצי לעלה הנכון', 'Hop onto the right lily pad'],
    city:   ['עצור את המכונית הנכונה', 'עצרי את המכונית הנכונה', 'Stop the right car'],
    space:  ['פוצץ את האסטרואיד הנכון', 'פוצצי את האסטרואיד הנכון', 'Blast the right asteroid'],
    surf:   ['עלה על הגלשן הנכון', 'עלי על הגלשן הנכון', 'Jump on the right surfboard'],
    escape: ['לחץ על הקוד הנכון', 'לחצי על הקוד הנכון', 'Press the right code'],
    sports: ['בעט לפינה הנכונה', 'בעטי לפינה הנכונה', 'Kick into the right corner']
  };
  const hint = bid => { const h = HINT[bid] || HINT.ice; return isEn() ? h[2] : g(h[0], h[1]); };
  const DECO = {
    ice: '<i class="deco floe"></i>', jungle: '<i class="deco rope"></i><i class="deco leafy"></i>', river: '<i class="deco pad"></i>',
    city: '<i class="deco car"></i><i class="deco wheel w1"></i><i class="deco wheel w2"></i>', space: '<i class="deco rock"></i>',
    surf: '<i class="deco board"></i>', escape: '<i class="deco dialbtn"></i>', sports: '<i class="deco target"></i>'
  };
  const CAR = ['#E8433A', '#5BB8FF', '#F7C93B', '#7FD86A'];

  function html(bid, q) {
    const extra = bid === 'sports' ? '<div class="keeper" aria-hidden="true"><i></i></div><div class="net" aria-hidden="true"></div>'
      : bid === 'escape' ? '<div class="lockcore" aria-hidden="true"></div>'
      : bid === 'river' || bid === 'surf' || bid === 'ice' ? '<div class="flow" aria-hidden="true"></div>'
      : bid === 'city' ? '<div class="road" aria-hidden="true"><i></i><i></i></div>' : '';
    return `<div class="field-hint">${hint(bid)}</div><div class="opts field mode-${bid}" id="opts">${extra}${q.opts.map((o, i) =>
      `<button class="opt token ${o.en ? 'en' : ''}" data-i="${i}" style="--c:${CAR[i % 4]}">${DECO[bid] || ''}<span class="lbl"><span class="k">${i + 1}</span>${esc(o.label)}</span></button>`).join('')}</div>`;
  }

  function start(round) {
    const field = $('#opts'); if (!field || !field.classList.contains('field')) { st = null; return; }
    const toks = [...field.querySelectorAll('.token')];
    const sp = round.phase === 'warm' ? .75 : round.phase === 'esc' ? 1 : 1.3;
    st = { bid: round.bid, field, toks, t: 0, sp, keeper: field.querySelector('.keeper'),
      vel: toks.map((_, i) => { const a = i * 2.1 + Math.random(); return [Math.cos(a), Math.sin(a)]; }), pos: null };
    tick(0);
  }

  const wrap = (v, m) => ((v % m) + m) % m;
  function tick(dt) {
    if (!st || !st.field.isConnected) { st = null; return; }
    const R = G; if (R && (R.paused || R.locked || R.over)) dt = 0;
    st.t += dt * st.sp;
    const t = st.t, F = st.field, W = F.clientWidth, H = F.clientHeight, n = st.toks.length;
    st.toks.forEach((el, i) => {
      const w = el.offsetWidth, h = el.offsetHeight;
      let x = 0, y = 0, rot = 0;
      switch (st.bid) {
        case 'ice': { // two lanes drifting opposite ways, bobbing
          const lane = i % 2, per = Math.ceil(n / 2), k = Math.floor(i / 2), span = W + w + 30;
          x = wrap((k / per) * span + (lane ? -1 : 1) * t * 46 + lane * span * .3, span) - w - 15;
          y = (lane ? H * .56 : H * .1) + Math.sin(t * 1.6 + i) * 6; rot = Math.sin(t * 1.2 + i * 2) * 4; break;
        }
        case 'jungle': { // vines hang from the canopy and swing
          const L = Math.max(24, H * (i % 2 ? .52 : .16)), slot = W / n; x = slot * (i + .5) - w / 2; y = L;
          rot = Math.sin(t * 1.7 + i * 1.3) * (W < 500 ? 9 : 15); el.style.transformOrigin = `50% ${-L}px`; break;
        }
        case 'river': { // lily pads drifting downstream on a wavy line
          const span = W + w + 30, lane = i % 2;
          x = wrap(i / n * span + t * 40, span) - w - 15;
          y = (lane ? H * .52 : H * .12) + Math.sin((x + i * 50) * .02) * 10; rot = Math.sin(t + i) * 6; break;
        }
        case 'city': { // cars in two lanes, opposite directions, a little bounce
          const lane = i % 2, per = Math.ceil(n / 2), k = Math.floor(i / 2), span = W + w + 40;
          x = lane ? W - wrap(k / per * span + t * 64, span) + 20 : wrap(k / per * span + t * 64 + span * .35, span) - w - 20;
          y = (lane ? H * .56 : H * .12) - Math.abs(Math.sin(t * 9 + i)) * 2.5;
          el.classList.toggle('flip', !!lane); break;
        }
        case 'space': { // asteroids bounce around the field
          if (!st.pos) st.pos = st.toks.map((e, k) => [((k + .5) / n) * (W - e.offsetWidth), k % 2 ? H * .55 : H * .1]);
          const p = st.pos[i], v = st.vel[i], s = 52 * dt * st.sp;
          p[0] += v[0] * s; p[1] += v[1] * s;
          if (p[0] < 0) { p[0] = 0; v[0] = Math.abs(v[0]); } if (p[0] > W - w) { p[0] = W - w; v[0] = -Math.abs(v[0]); }
          if (p[1] < 0) { p[1] = 0; v[1] = Math.abs(v[1]); } if (p[1] > H - h) { p[1] = H - h; v[1] = -Math.abs(v[1]); }
          x = p[0]; y = p[1]; el.style.setProperty('--spin', `${Math.sin(t * 1.4 + i) * 10}deg`); break;
        }
        case 'surf': { // boards ride a rolling wave sideways
          const span = W + w + 30; x = wrap(i / n * span - t * 34, span) - w - 15;
          y = H * .34 + Math.sin(t * 2.2 + x * .012) * H * .26; rot = Math.cos(t * 2.2 + x * .012) * 12; break;
        }
        case 'escape': { // a ring of code buttons turning around the lock
          const a = t * .55 + i / n * Math.PI * 2, rx = W / 2 - w / 2 - 6, ry = H / 2 - h / 2 - 4;
          x = W / 2 - w / 2 + Math.cos(a) * rx; y = H / 2 - h / 2 + Math.sin(a) * ry; break;
        }
        case 'sports': { // fixed corners of the goal; the keeper slides and blocks one
          const cols = n === 4 ? 2 : n, c = i % cols, r = n === 4 ? Math.floor(i / 2) : 0;
          x = (cols === 2 ? (c ? W * .74 : W * .26) : W * (c + .5) / cols) - w / 2;
          y = n === 4 ? (r ? H * .6 : H * .14) : H * .38; break;
        }
      }
      el.style.translate = `${x}px ${y}px`; el.style.rotate = `${rot}deg`;
    });
    if (st.keeper) { // goalkeeper glides across; the corner behind it is blocked
      const kw = st.keeper.offsetWidth, kx = (W - kw) / 2 + Math.sin(t * 1.3) * (W - kw) / 2 * .92;
      st.keeper.style.translate = `${kx}px 0px`;
      st.toks.forEach(el => {
        const tx = parseFloat(el.style.translate) + el.offsetWidth / 2;
        el.classList.toggle('blocked', Math.abs(tx - (kx + kw / 2)) < kw * .5);
      });
    }
  }
  Clock.on(tick);
  return { html, start, stop() { st = null; } };
})();
