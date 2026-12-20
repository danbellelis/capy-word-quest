// Capy's Word Quest - signature moves.
// Every predator attacks in its own way, Capy has three strikes (dash, stomp, combo super),
// and boss stages open with an entrance. All of it runs on the Fight rig from fx.js.

const Moves = (() => {
  const R = Fight.rig;

  // ---------- shared contact beats ----------
  // The predator's blow lands on Capy: freeze, shake, world debris, heart pop, hurt reaction.
  function hitCapy(x, y, { big = false, onContact = null, slash = false } = {}) {
    const capy = R.capy;
    R.hitstop(big ? .15 : .11); R.shake(big ? 1 : .8); R.punch(big ? 1 : .7);
    FX.impact(x, y, big ? 1.25 : 1, 'red');
    FX.flavor(x, y, 1);
    if (slash) FX.slash(x, y, Math.max(.8, capy.w / 190));
    FX.screenFlash('#E8433A', .12);
    FX.number(x, y - capy.h * .7, '-♥', '#FF6B8A');
    Sound.play('hit'); if (onContact) onContact();
    capy.tint = 1; capy.tintColor = 'red'; R.setMood('hurt');
    capy.play(big ? HURT_BIG : R.HURT);
    FX.dizzy(() => [capy.baseX + capy.dx + capy.w * .3, R.ground() - capy.h * 1.02 + capy.dy], 1.4);
  }
  // Capy launched high by a heavy hit (bull, robot shockwave).
  const HURT_BIG = {
    dur: 1.1,
    pose: p => {
      const air = Math.min(1, p / .6), land = Math.sin(Math.PI * Math.max(0, Math.min(1, (p - .6) / .14))), ret = E.inOutSine(Math.max(0, (p - .7) / .3));
      return { dx: 60 * E.outCubic(air) * (1 - ret), dy: -150 * Math.sin(Math.PI * air), rot: p < .6 ? 360 * E.outCubic(air) : 0,
        sx: 1 + .16 * land, sy: 1 - .2 * land, tuck: 26 * Math.sin(Math.PI * air), head: 14 * (1 - ret) };
    }
  };
  const contactX = () => R.capy.baseX + R.capy.w * .4;
  const reachCapy = () => R.capy.baseX + R.capy.w * .3 - R.predFront();

  // ---------- predator signature attacks ----------
  // Snow leopard: a high pounce that shatters into ice.
  function icePounce(o) {
    let c = 0; const pred = R.pred;
    return pred.play({
      dur: 1.35,
      events: [
        [0, () => { c = reachCapy(); }],
        [.22, () => { Sound.play('growl'); FX.shards(pred.baseX + pred.w * .3, R.ground(), ['#FFFFFF', '#CFEFFF'], 8, .8); FX.dust(pred.baseX + pred.w * .3, R.ground(), -1, 5); }],
        [.44, () => hitCapy(contactX(), R.midY(R.capy), { ...o, slash: true })]
      ],
      pose: p => {
        const wind = E.outCubic(seg(p, 0, .22)), leap = seg(p, .22, .44), hold = seg(p, .44, .56), back = seg(p, .56, 1);
        let r = { dx: -26 * wind + (p > .08 && p < .22 ? Math.sin(p * 220) * 2 : 0), rot: -8 * wind, sx: 1 + .14 * wind, sy: 1 - .22 * wind, head: -12 * wind };
        if (leap > 0) r = { dx: lerp(-26, c, E.inQuad(leap)), dy: -175 * Math.sin(Math.PI * Math.min(1, leap * 1.05)), rot: lerp(-14, 18, leap), sx: 1.24, sy: .82, head: 16, tuck: -28 };
        if (hold > 0) { const w = Math.sin(Math.PI * hold); r = { dx: c, rot: 6, sx: 1 - .12 * w, sy: 1 + .12 * w, head: 18 * (1 - hold) }; }
        if (back > 0) r = { dx: lerp(c, 0, E.inOutSine(back)), dy: back < .5 ? -50 * Math.sin(Math.PI * back * 2) : 0, rot: lerp(6, 0, back), tuck: back < .5 ? 20 : 0 };
        return r;
      }
    });
  }
  // Jaguar: leaps up into the canopy, then drops on Capy from above in a shower of leaves.
  function canopyDrop(o) {
    let c = 0; const pred = R.pred;
    return pred.play({
      dur: 1.6,
      events: [
        [0, () => { c = reachCapy(); }],
        [.18, () => { Sound.play('whoosh'); FX.leaves(pred.baseX + pred.w * .5, R.ground() - pred.h, 8); }],
        [.5, () => { FX.leaves(R.capy.baseX + R.capy.w * .4, 20, 14, 1.1); Sound.play('growl'); }],
        [.62, () => hitCapy(contactX(), R.midY(R.capy), { ...o, slash: true })]
      ],
      pose: (p, a) => {
        const wind = E.outCubic(seg(p, 0, .18)), up = seg(p, .18, .34), over = seg(p, .34, .5), drop = seg(p, .5, .62), hold = seg(p, .62, .72), back = seg(p, .72, 1);
        const top = -(R.H() + a.h);
        if (up <= 0) return { dx: -10 * wind, sx: 1 + .12 * wind, sy: 1 - .2 * wind, head: -16 * wind };
        if (over <= 0) return { dx: -10 + 40 * up, dy: top * E.inQuad(up), rot: -20 * up, sx: .9, sy: 1.15, tuck: 30 };
        if (drop <= 0) return { dx: lerp(30, c - 40, over), dy: top, rot: 30 };
        if (hold <= 0) return { dx: lerp(c - 40, c, drop), dy: top * (1 - E.inQuad(drop)), rot: lerp(35, 10, drop), sx: .86, sy: 1.22, head: 18, tuck: -30 };
        if (back <= 0) { const w = Math.sin(Math.PI * hold); return { dx: c, sx: 1 + .22 * w, sy: 1 - .24 * w, head: 10 }; }
        return { dx: lerp(c, 0, E.inOutSine(back)), dy: back < .45 ? -60 * Math.sin(Math.PI * back / .45) : 0, rot: back < .45 ? -8 : 0, tuck: back < .45 ? 20 : 0 };
      }
    });
  }
  // Anaconda: coils, then strikes like a whip, stretching its whole length, with a splash.
  function whipStrike(o) {
    let c = 0; const pred = R.pred;
    return pred.play({
      dur: 1.3,
      events: [
        [0, () => { c = reachCapy(); }],
        [.1, () => Sound.play('growl')],
        [.36, () => { FX.splash(pred.baseX + pred.w * .6, R.ground(), 10, .8); Sound.play('whoosh'); }],
        [.46, () => hitCapy(contactX(), R.midY(R.capy) + R.capy.h * .1, o)]
      ],
      pose: p => {
        const coil = seg(p, 0, .36), go = seg(p, .36, .46), hold = seg(p, .46, .58), back = seg(p, .58, 1);
        if (go <= 0) { const k = E.outCubic(coil); return { dx: -30 * k, sx: 1 - .22 * k, sy: 1 + .16 * k, rot: Math.sin(p * 40) * 6 * k, head: -18 * k }; }
        if (hold <= 0) { const e = E.outExpo(go); return { dx: lerp(-30, c * .7, e), sx: lerp(.78, 1.55, e), sy: lerp(1.16, .78, e), head: 22, rot: -4 }; }
        if (back <= 0) { const w = Math.exp(-5 * hold) * Math.sin(hold * 30); return { dx: c * .7, sx: 1.5 - .1 * w, sy: .8 + .06 * w, head: 18 }; }
        const e = E.inOutSine(back); return { dx: lerp(c * .7, 0, e), sx: lerp(1.5, 1, e), sy: lerp(.8, 1, e), rot: Math.sin(back * 18) * 8 * (1 - back) };
      }
    });
  }
  // Stray dog pack: two barking hops, then a rush that lands three quick bites.
  function packRush(o) {
    let c = 0; const pred = R.pred;
    const bite = (k, last) => () => {
      const x = contactX() + (k - 1) * 14, y = R.midY(R.capy) + (k - 1) * 10;
      if (last) return hitCapy(x, y, o);
      R.hitstop(.05); R.shake(.4); FX.impact(x, y, .55, 'red'); FX.dust(x, R.ground(), 1, 3); Sound.play('hit');
      R.capy.tint = .8; R.capy.tintColor = 'red';
    };
    return pred.play({
      dur: 1.45,
      events: [
        [0, () => { c = reachCapy(); Sound.play('growl'); }],
        [.12, () => FX.dust(pred.baseX + pred.w * .5, R.ground(), 0, 4)],
        [.26, () => FX.dust(pred.baseX + pred.w * .5, R.ground(), 0, 4)],
        [.4, bite(0)], [.47, bite(1)], [.54, bite(2, true)]
      ],
      pose: p => {
        const hops = seg(p, 0, .3), rush = seg(p, .3, .4), chew = seg(p, .4, .6), back = seg(p, .6, 1);
        if (rush <= 0) return { dy: -34 * Math.abs(Math.sin(Math.PI * hops * 2)), sx: 1 - .06 * Math.sin(Math.PI * hops * 2), sy: 1 + .08 * Math.abs(Math.sin(Math.PI * hops * 2)), head: -10 };
        if (chew <= 0) { if (Math.random() < .8) FX.dust(pred.baseX + pred.w * .2 + lerp(0, c, rush), R.ground(), -1, 1, .7); return { dx: lerp(0, c, E.inQuad(rush)), dy: -8, sx: 1.2, sy: .86, rot: 6, head: 12, tuck: -24 }; }
        if (back <= 0) return { dx: c + Math.sin(chew * 40) * 8, rot: Math.sin(chew * 40) * 6, head: 16 + Math.sin(chew * 40) * 10 };
        return { dx: lerp(c, 0, E.inOutSine(back)), dy: back < .5 ? -24 * Math.abs(Math.sin(Math.PI * back * 4)) : 0 };
      }
    });
  }
  // Alien hunter: hovers, charges a glowing orb, and fires a laser beam across the arena.
  function laserBlast(o) {
    const pred = R.pred;
    const muzzle = () => [pred.baseX + pred.dx + pred.w * .95, R.ground() - pred.h * .62 + pred.dy];
    return pred.play({
      dur: 1.6,
      events: [
        [.12, () => { FX.orb(muzzle, .5, '#7CF7C0'); Sound.play('whoosh'); }],
        [.44, () => { const [x, y] = muzzle(); FX.beam(x, contactX() + 30, y, .42, '#7CF7C0', 20); R.shake(.3); Sound.play('growl'); }],
        [.47, () => { hitCapy(contactX(), muzzle()[1], o); FX.bolts(contactX(), muzzle()[1], 5, 1.1, '#9BFFD6'); }]
      ],
      pose: p => {
        const rise = E.outCubic(seg(p, 0, .12)), charge = seg(p, .12, .44), fire = seg(p, .44, .72), land = seg(p, .72, 1);
        const hover = -46 * rise + Math.sin(p * 30) * 4;
        if (fire <= 0) return { dy: hover, rot: -4 * charge, sx: 1 - .04 * charge, sy: 1 + .05 * charge, head: -8 * charge };
        if (land <= 0) return { dx: -30 * E.outCubic(Math.min(1, fire * 4)) + Math.sin(fire * 80) * 3, dy: hover, rot: -10, head: 10 };
        const e = E.inOutSine(land); return { dx: lerp(-30, 0, e), dy: lerp(hover, 0, e) };
      }
    });
  }
  // Shark: dives under, then breaches right under Capy in a fountain of water.
  function breach(o) {
    let c = 0; const pred = R.pred;
    return pred.play({
      dur: 1.75,
      events: [
        [0, () => { c = reachCapy(); }],
        [.04, () => FX.splash(pred.baseX + pred.w * .5, R.ground(), 12, 1)],
        [.3, () => FX.ripple(R.capy.baseX + R.capy.w * .2, R.ground(), 1.2)],
        [.38, () => FX.ripple(R.capy.baseX + R.capy.w * .2, R.ground(), 1.6)],
        [.46, () => { FX.splash(R.capy.baseX + R.capy.w * .2, R.ground(), 26, 1.4); Sound.play('whoosh'); }],
        [.54, () => hitCapy(contactX(), R.midY(R.capy) - 20, { ...o, big: true })],
        [.76, () => FX.splash(pred.baseX + c + pred.w * .5, R.ground(), 14, 1)],
        [.92, () => FX.splash(pred.baseX + pred.w * .5, R.ground(), 8, .7)]
      ],
      pose: (p, a) => {
        const dive = seg(p, 0, .2), under = seg(p, .2, .46), up = seg(p, .46, .62), sink = seg(p, .62, .78), home = seg(p, .78, 1);
        if (under <= 0) { a.alpha = 1 - dive; return { dy: a.h * .7 * E.inQuad(dive), rot: 20 * dive, sy: 1 - .3 * dive }; }
        if (up <= 0) { a.alpha = 0; return { dx: c * under, dy: a.h }; }
        if (sink <= 0) { a.alpha = 1; return { dx: c, dy: lerp(a.h * .6, -180, Math.sin(Math.PI * up * .5)), rot: lerp(-50, -10, up), sx: .9, sy: 1.15, head: 20 }; }
        if (home <= 0) { a.alpha = 1 - sink; return { dx: c, dy: lerp(-180, a.h * .7, E.inQuad(sink)), rot: lerp(-10, 60, sink) }; }
        a.alpha = E.outCubic(home); return { dy: a.h * .5 * (1 - E.outCubic(home)) };
      }
    });
  }
  // Robot guard: jumps and slams the floor; a shockwave races along the ground into Capy.
  function groundPound(o) {
    const pred = R.pred;
    let dist = 0;
    return pred.play({
      dur: 1.6,
      events: [
        [.08, () => { FX.dust(pred.baseX + pred.w * .5, R.ground(), 0, 6, .8); FX.bolts(pred.baseX + pred.w * .5, R.ground() - pred.h * .7, 2, .8, '#FFD36B'); }],
        [.42, () => {
          const x = pred.baseX + pred.dx + pred.w * .9; dist = contactX() - x;
          R.hitstop(.07); R.shake(.9); R.punch(.6); FX.dust(x - pred.w * .4, R.ground(), -1, 8, 1.2); FX.dust(x, R.ground(), 1, 8, 1.2);
          FX.wave(x, R.ground(), 1, dist / .3, .32, 1.2); Sound.play('hit');
        }],
        [.62, () => hitCapy(contactX(), R.midY(R.capy) + 10, { ...o, big: true })]
      ],
      pose: p => {
        const crouch = E.outCubic(seg(p, 0, .2)), jump = seg(p, .2, .42), slam = seg(p, .42, .52), back = seg(p, .52, 1);
        if (jump <= 0) return { sx: 1 + .14 * crouch, sy: 1 - .2 * crouch, dx: Math.sin(p * 120) * 2 * crouch };
        if (slam <= 0) return { dx: 40 * jump, dy: -170 * Math.sin(Math.PI * jump), sx: .9, sy: 1.14, tuck: -20 };
        if (back <= 0) { const w = Math.sin(Math.PI * slam); return { dx: 40, sx: 1 + .26 * w, sy: 1 - .3 * w }; }
        return { dx: lerp(40, 0, E.inOutSine(back)) };
      }
    });
  }
  // Bull: paws the ground twice, lowers its horns and charges straight through Capy.
  function hornCharge(o) {
    let c = 0; const pred = R.pred;
    return pred.play({
      dur: 1.6,
      events: [
        [0, () => { c = reachCapy() + R.capy.w * .25; }],
        [.06, () => { FX.dust(pred.baseX + pred.w * .15, R.ground(), -1, 5, 1); Sound.play('growl'); }],
        [.2, () => FX.dust(pred.baseX + pred.w * .15, R.ground(), -1, 5, 1)],
        [.3, () => { FX.dust(pred.baseX + pred.w * .95, R.ground() - pred.h * .45, 1, 2, .5); Sound.play('whoosh'); }],
        [.44, () => hitCapy(contactX(), R.midY(R.capy), { ...o, big: true })]
      ],
      pose: p => {
        const paw = seg(p, 0, .3), run = seg(p, .3, .46), skid = seg(p, .46, .6), back = seg(p, .6, 1);
        if (run <= 0) return { dx: -12 * paw, rot: 6 + Math.sin(paw * Math.PI * 4) * 3, head: 16, sx: 1 + .08 * paw, sy: 1 - .1 * paw };
        if (skid <= 0) { if (Math.random() < .9) FX.dust(pred.baseX + lerp(-12, c, run) + pred.w * .1, R.ground(), -1, 1, .9); FX.speedLines(pred.baseX + lerp(-12, c, run), R.midY(pred), pred.h * .6, 1); return { dx: lerp(-12, c, E.inQuad(run)), rot: 8, sx: 1.18, sy: .88, head: 20, tuck: -24 }; }
        if (back <= 0) { if (Math.random() < .6) FX.dust(pred.baseX + c + pred.w * .8, R.ground(), 1, 1, .8); return { dx: c + 30 * E.outCubic(skid), rot: -8 * Math.sin(Math.PI * skid), head: 10 }; }
        return { dx: lerp(c + 30, 0, E.inOutSine(back)), dy: -Math.abs(Math.sin(back * Math.PI * 4)) * 6 };
      }
    });
  }
  const ATTACKS = { leopard: icePounce, jaguar: canopyDrop, anaconda: whipStrike, dogs: packRush, alien: laserBlast, shark: breach, robot: groundPound, bull: hornCharge };
  function attack(predId, o = {}) { return (ATTACKS[predId] || icePounce)(o); }

  // ---------- Capy's strikes ----------
  // The predator is squashed flat from above (stomp).
  const SQUASHED = {
    dur: .8,
    events: [[0, a => { FX.dust(a.baseX + a.w * .2, R.ground(), -1, 6); FX.dust(a.baseX + a.w * .8, R.ground(), 1, 6); }]],
    pose: p => { const k = Math.exp(-6 * p) * Math.cos(p * 22); return { sx: 1 + .32 * k, sy: 1 - .42 * k, dx: -30 * E.outCubic(Math.min(1, p * 3)) * (1 - p), head: -20 * (1 - p) }; }
  };
  function contactFx({ x, y, final, label, super: sup, onContact }) {
    const pred = R.pred;
    R.hitstop(final ? .18 : sup ? .14 : .09); R.shake(final ? .9 : sup ? .8 : .55); R.punch(1);
    FX.impact(x, y, final ? 1.5 : sup ? 1.45 : 1.15); FX.flavor(x, y, sup ? 1.3 : 1);
    FX.screenFlash(sup ? '#FFE27A' : '#FFF6D0', final ? .16 : sup ? .14 : .07);
    if (label) FX.number(x - 30, y - pred.h * .45, label, sup ? '#FFB3F0' : '#FFE066');
    Sound.play('hit'); if (onContact) onContact();
    pred.tint = 1; pred.tintColor = 'white';
  }
  // Leaps high and lands on the predator's head.
  function stomp(o) {
    const capy = R.capy, pred = R.pred;
    let c = 0;
    return capy.play({
      dur: 1.15,
      events: [
        [0, () => { c = (pred.baseX + pred.w * .5) - (capy.baseX + capy.w * .5); }],
        [.16, () => { Sound.play('whoosh'); FX.dust(capy.baseX + capy.w * .5, R.ground(), 0, 6, .9); }],
        [.44, () => { contactFx({ ...o, x: pred.baseX + pred.w * .55, y: R.ground() - pred.h * .9 }); pred.play(o.final ? R.KO : SQUASHED); }],
        [.9, () => FX.dust(capy.baseX + capy.w * .5, R.ground(), 0, 5, .8)]
      ],
      pose: p => {
        const crouch = E.outCubic(seg(p, 0, .16)), air = seg(p, .16, .44), bounce = seg(p, .44, .9), land = seg(p, .9, 1);
        if (air <= 0) return { sx: 1 + .16 * crouch, sy: 1 - .22 * crouch, head: -10 * crouch };
        const ph = R.pred.h * .55;
        if (bounce <= 0) return { dx: lerp(0, c, E.inOutSine(air)), dy: lerp(0, -ph, air) - 210 * Math.sin(Math.PI * air), rot: -360 * E.inOutSine(air), sx: .92, sy: 1.1, tuck: 30 };
        if (land <= 0) return { dx: lerp(c, 0, E.inOutSine(bounce)), dy: -ph - 140 * Math.sin(Math.PI * bounce) + ph * bounce, rot: 20 * Math.sin(Math.PI * bounce), tuck: 20 };
        const w = Math.sin(Math.PI * land); return { sx: 1 + .14 * w, sy: 1 - .16 * w };
      }
    });
  }
  // Combo super: a spinning rainbow dash that hits twice.
  function superSpin(o) {
    const capy = R.capy, pred = R.pred;
    let c = 0;
    const rainbow = ['#FF6FAE', '#FFD23F', '#7FD86A', '#5BB8FF', '#B98CFF'];
    return capy.play({
      dur: 1.3,
      events: [
        [0, () => { c = R.predFront() - R.capyFront() + 10; Sound.play('levelup'); R.zoomTo(1.06); }],
        [.36, () => { contactFx({ ...o, label: '', super: true, x: R.predFront() - 6, y: R.midY(pred) }); pred.play(R.RECOIL); }],
        [.5, () => { contactFx({ ...o, super: true, onContact: null, x: R.predFront() - 30, y: R.midY(pred) - 20 }); if (o.final) pred.play(R.KO); R.zoomTo(1); }],
        [.92, () => FX.dust(capy.baseX + capy.w * .5, R.ground(), 0, 6, .8)]
      ],
      pose: (p, a) => {
        const wind = seg(p, 0, .22), go = seg(p, .22, .36), spin = seg(p, .36, .55), back = seg(p, .55, .92), land = seg(p, .92, 1);
        if (go <= 0) { if (Math.random() < .5) FX.trail(a.baseX + a.w * .5 + rand(-40, 40), R.ground() - a.h * rand(.2, 1)); return { dx: 20 * wind, rot: 720 * wind * wind, sx: .9, sy: .9, dy: -20 * wind }; }
        const tx = a.baseX + a.dx + a.w * .5, ty = R.ground() - a.h * .5 + a.dy;
        if (Math.random() < .9) FX.trail(tx + rand(-30, 30), ty + rand(-30, 30));
        if (spin <= 0) { FX.speedLines(tx + a.w * .4, ty, a.h * .7, -1); return { dx: lerp(20, c, E.inQuad(go)), dy: -30, rot: 720 + 720 * go, sx: 1.15, sy: .85 }; }
        if (back <= 0) return { dx: c + Math.sin(spin * 20) * 6, dy: -30 - 20 * Math.sin(Math.PI * spin), rot: 1440 + 720 * spin, sx: .95, sy: .95 };
        if (land <= 0) return { dx: lerp(c, 0, E.inOutSine(back)), dy: -30 * (1 - back) - 70 * Math.sin(Math.PI * back), rot: 360 * (1 - back) };
        const w = Math.sin(Math.PI * land); return { sx: 1 + .14 * w, sy: 1 - .16 * w };
      }
    });
  }
  function heroStrike(kind, o) {
    if (kind === 'super') return superSpin(o);
    if (kind === 'stomp') return stomp(o);
    return Fight.strike(o);
  }

  // ---------- stage entrances ----------
  // A boss roars in: camera pushes in on it, ground shakes, embers.
  async function bossEntrance() {
    const pred = R.pred;
    R.zoomTo(1.12);
    await pred.play({
      dur: 1.3,
      events: [[.35, () => { Sound.play('growl'); R.shake(1); FX.dust(pred.baseX + pred.w * .2, R.ground(), -1, 8, 1.2); FX.dust(pred.baseX + pred.w * .8, R.ground(), 1, 8, 1.2); }]],
      pose: p => {
        const up = E.outCubic(seg(p, 0, .35)), roar = seg(p, .35, .8), settle = E.inOutSine(seg(p, .8, 1));
        const shake = roar > 0 && roar < 1 ? Math.sin(p * 160) * 3 : 0;
        return { dy: -30 * Math.sin(Math.PI * up) * (roar > 0 ? 0 : 1), sx: 1 + .12 * Math.sin(Math.PI * roar) * (1 - settle), sy: 1 + .1 * Math.sin(Math.PI * roar) * (1 - settle), dx: shake, head: -22 * Math.sin(Math.PI * roar), rot: -4 * Math.sin(Math.PI * roar) };
      }
    });
    R.zoomTo(1);
  }
  return { attack, heroStrike, bossEntrance };
})();
