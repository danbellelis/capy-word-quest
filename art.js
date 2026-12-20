// Capy's Word Quest - all artwork, drawn as SVG strings. No image files.

// ---------- Icons: one 24px grid, 2.2 stroke, round caps ----------
const ICON_PATHS = {
  heart: '<path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z" fill="currentColor" stroke="none"/>',
  heartEmpty: '<path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z"/>',
  star: '<path d="M12 3.2l2.6 5.5 6 .8-4.4 4.1 1.1 5.9L12 16.6l-5.3 2.9 1.1-5.9-4.4-4.1 6-.8z" fill="currentColor" stroke-linejoin="round"/>',
  starEmpty: '<path d="M12 3.2l2.6 5.5 6 .8-4.4 4.1 1.1 5.9L12 16.6l-5.3 2.9 1.1-5.9-4.4-4.1 6-.8z" stroke-linejoin="round"/>',
  pause: '<path d="M8.5 5.5v13M15.5 5.5v13"/>',
  play: '<path d="M8 5.2v13.6L19 12z" fill="currentColor" stroke-linejoin="round"/>',
  home: '<path d="M4 11.5 12 4.5l8 7M6.5 10v9.5h11V10"/><path d="M10 19.5v-5h4v5"/>',
  back: '<path d="M9 5l7 7-7 7"/>',
  lock: '<rect x="5.5" y="10.5" width="13" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
  sound: '<path d="M4.5 9.5h3l4.5-4v13l-4.5-4h-3z" fill="currentColor" stroke-linejoin="round"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  mute: '<path d="M4.5 9.5h3l4.5-4v13l-4.5-4h-3z" fill="currentColor" stroke-linejoin="round"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
  music: '<path d="M9 17.5V6l10-2v11.5"/><circle cx="6.5" cy="17.5" r="2.5" fill="currentColor"/><circle cx="16.5" cy="15.5" r="2.5" fill="currentColor"/>',
  hanger: '<path d="M12 8.5a2.2 2.2 0 1 1 2.2-2.2c0 1.4-2.2 1.6-2.2 3.2l8 5.6a1.4 1.4 0 0 1-.8 2.4H4.8a1.4 1.4 0 0 1-.8-2.4l8-5.6"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.6M12 18.6v2.6M21.2 12h-2.6M5.4 12H2.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8M18.5 18.5l-1.8-1.8M7.3 7.3 5.5 5.5"/>',
  speaker: '<path d="M4.5 9.5h3l4.5-4v13l-4.5-4h-3z" fill="currentColor" stroke-linejoin="round"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  bolt: '<path d="M13.5 2.8 5.5 13.5h6l-1 7.7 8-10.7h-6z" fill="currentColor" stroke-linejoin="round"/>',
  retry: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/>',
  crown: '<path d="M3.5 17.5 2.8 8l5.2 3.6L12 5l4 6.6L21.2 8l-.7 9.5z" fill="currentColor" stroke-linejoin="round"/>',
  erase: '<path d="M9 5.5h11v13H9l-6-6.5z" stroke-linejoin="round"/><path d="M12 9.5l5 5M17 9.5l-5 5"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 3.6 5.2 3.6 8.5s-1 6.1-3.6 8.5c-2.6-2.4-3.6-5.2-3.6-8.5s1-6.1 3.6-8.5z"/>',
  map: '<path d="M3.5 6.5 9 4.5l6 2 5.5-2v13l-5.5 2-6-2-5.5 2z" stroke-linejoin="round"/><path d="M9 4.5v13M15 6.5v13"/>'
};
function icon(name, cls = '') {
  return `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">${ICON_PATHS[name]}</svg>`;
}

// ---------- Capy ----------
// Facing left (towards the predator). viewBox 0 0 240 180.
const SKINS = [
  { id: 'classic',  name: 'קאפי',          en: 'Classic Capy',   level: 1 },
  { id: 'brave',    name: 'קאפי האמיץ',    en: 'Brave Capy',     level: 2 },
  { id: 'robin',    name: 'קאפי רובין הוד', en: 'Robin Hood Capy', level: 4 },
  { id: 'magician', name: 'קאפי הקוסם',    en: 'Magician Capy',  level: 7 },
  { id: 'mystical', name: 'קאפי המיסטי',   en: 'Mystical Capy',  level: 10 },
  { id: 'unicorn',  name: 'קאפי חד-קרן',   en: 'Unicorn Capy',   level: 14 },
  { id: 'princess', name: 'קאפי הנסיכה',   en: 'Princess Capy',  level: 18 }
];

// ---------- shared painting helpers: gradients for volume, outline, rim light ----------
// Every character uses the same light: from the top-left, a warm key light and a cool bounce from below.
const OUT = (c, w = 3.2) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
function lin(id, stops, x2 = 0, y2 = 1) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
}
function rad(id, stops, cx = .35, cy = .3, r = .85) {
  return `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
}
// a shiny cartoon eye: white, coloured iris with depth, pupil, two highlights
function eyeSVG(cx, cy, r, iris, pupilSlit = false, look = 1) {
  const ix = cx + r * .22 * look;
  return `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * 1.04}" fill="#FFFFFF" stroke="#1E1412" stroke-width="2.4"/>
    <circle cx="${ix}" cy="${cy + r * .06}" r="${r * .66}" fill="${iris}"/>
    <circle cx="${ix}" cy="${cy + r * .06}" r="${r * .66}" fill="#000" opacity=".22"/>
    <ellipse cx="${ix}" cy="${cy + r * .18}" rx="${r * .5}" ry="${r * .36}" fill="${iris}" opacity=".9"/>
    ${pupilSlit ? `<ellipse cx="${ix + r * .04}" cy="${cy + r * .06}" rx="${r * .16}" ry="${r * .52}" fill="#120C0A"/>` : `<circle cx="${ix + r * .04}" cy="${cy + r * .08}" r="${r * .34}" fill="#120C0A"/>`}
    <circle cx="${ix - r * .26}" cy="${cy - r * .26}" r="${r * .22}" fill="#FFFFFF"/>
    <circle cx="${ix + r * .26}" cy="${cy + r * .3}" r="${r * .1}" fill="#FFFFFF" opacity=".85"/>`;
}

// ---------- Capy ----------
function capySVG(skin = 'classic', mood = 'idle', uid = 'c') {
  const fur = '#B9773F', furDark = '#7F4E26', furLight = '#E2AE74', ink = '#3A2210', muzzle = '#8A5730';
  const U = s => `${s}-${uid}`;
  const eyes = mood === 'hurt'
    ? `<path d="M56 58l12 10M68 58l-12 10" stroke="${ink}" stroke-width="4" stroke-linecap="round"/><path d="M50 52 q8 -6 18 -2" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`
    : mood === 'happy'
      ? `<path d="M54 67q8-11 16 0" stroke="${ink}" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="M52 52 q8 -6 18 -2" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>`
      : `<g class="capy-eye"><ellipse cx="62" cy="63" rx="7.2" ry="8.2" fill="#1A0F08"/><ellipse cx="62" cy="65" rx="5.4" ry="5.6" fill="#4A2A14"/>
          <circle cx="59.4" cy="59.6" r="2.9" fill="#fff"/><circle cx="65" cy="67.4" r="1.4" fill="#fff" opacity=".85"/></g>
         <path d="M52 51 q8 -5 18 -2" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".75"/>`;

  // costume pieces (outlined as a group so they sit in the same style as Capy)
  let back = '', front = '', head = '', aura = '';
  if (skin === 'brave') {
    back = `<path d="M112 70 Q150 62 196 78 Q214 112 206 148 Q178 132 160 146 Q150 118 112 104z" fill="url(#${U('cape')})"/><path d="M160 146 Q150 118 112 104" stroke="#8E1A14" stroke-width="3" fill="none"/>`;
    head = `<path d="M34 50 Q62 34 98 44 L98 54 Q64 46 36 60z" fill="#E8433A"/><path d="M96 46 q14 -2 22 -12 M97 52 q16 4 24 -2" stroke="#E8433A" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M40 52 Q64 40 94 46" stroke="#FF8A7A" stroke-width="2.4" fill="none"/>`;
  }
  if (skin === 'robin') {
    back = `<path d="M150 40 Q188 70 164 128" stroke="#7A4A1E" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M150 40 L164 128" stroke="#EFE3C4" stroke-width="1.6"/><rect x="168" y="58" width="16" height="44" rx="5" transform="rotate(18 176 80)" fill="#6B3E1A"/><path d="M178 50 l-4 12 M184 52 l-3 12 M172 50 l-2 12" stroke="#E8433A" stroke-width="4" stroke-linecap="round"/>`;
    head = `<path d="M30 52 Q52 12 100 30 Q90 44 102 52 Q64 40 30 52z" fill="url(#${U('hood')})"/><path d="M30 52 Q64 42 102 52" stroke="#2C6B29" stroke-width="4" fill="none"/><path d="M84 34 Q110 8 128 4 Q114 24 92 40z" fill="#E8433A"/><path d="M90 38 Q108 18 126 6" stroke="#B42A22" stroke-width="1.6" fill="none"/>`;
  }
  if (skin === 'magician') {
    back = `<path d="M108 70 Q152 60 200 74 Q216 114 208 150 L112 112z" fill="#2B2350"/><path d="M200 74 Q216 114 208 150" stroke="#E2B53E" stroke-width="3" fill="none"/>`;
    head = `<ellipse cx="66" cy="44" rx="38" ry="7" fill="#1C1830"/><rect x="44" y="2" width="44" height="42" rx="5" fill="#231E3D"/><rect x="44" y="30" width="44" height="8" fill="#8E4DE0"/><path d="M50 8 v26" stroke="#4A4378" stroke-width="4" stroke-linecap="round"/>`;
    front = `<g class="wand"><path d="M22 128 L-2 100" stroke="#1C1830" stroke-width="6" stroke-linecap="round"/><path d="M-2 100 L2 104" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M-6 82 l3 7 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1z" fill="#F7D046"/></g>`;
    aura = `<g class="sparkles" fill="#F7D046"><circle cx="120" cy="30" r="3"/><circle cx="20" cy="40" r="2.4"/><circle cx="150" cy="18" r="2"/></g>`;
  }
  if (skin === 'mystical') {
    aura = `<ellipse cx="120" cy="98" rx="112" ry="74" fill="url(#${U('mysticGlow')})"/><g class="orbs"><circle cx="24" cy="30" r="6" fill="#9DF0FF"/><circle cx="206" cy="40" r="5" fill="#E3A6FF"/><circle cx="214" cy="120" r="4" fill="#9DF0FF"/></g>`;
    back = `<path d="M98 58 Q150 44 204 70 Q222 116 212 156 Q160 146 110 152 Q96 110 98 58z" fill="#4B2C83"/><g fill="#9DF0FF" stroke="none" opacity=".9"><path d="M150 86 l3 7 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1z"/><circle cx="180" cy="120" r="3"/><circle cx="130" cy="130" r="2.4"/><circle cx="190" cy="92" r="2"/></g>`;
    head = `<path d="M26 66 Q28 22 70 18 Q108 18 112 60 Q100 40 70 36 Q40 38 26 66z" fill="#5B36A0"/><path d="M60 20 Q70 4 86 6" stroke="#5B36A0" stroke-width="8" stroke-linecap="round" fill="none"/>`;
  }
  if (skin === 'unicorn') {
    back = `<path d="M196 84 Q232 80 226 118 Q220 92 198 98z" fill="#FF8CC6"/><path d="M200 92 Q236 96 222 134" stroke="#8FD3FF" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    head = `<path d="M60 40 L52 2 L74 36z" fill="url(#${U('horn')})"/><path d="M56 30 L70 26 M54 20 L66 16" stroke="#E0A92A" stroke-width="2.4"/><g stroke-linecap="round" fill="none" stroke-width="9"><path d="M92 40 Q118 44 120 70" stroke="#FF6FAE"/><path d="M98 34 Q130 40 134 70" stroke="#FFB13D"/><path d="M104 30 Q142 34 150 66" stroke="#7FD86A"/><path d="M110 28 Q156 30 166 64" stroke="#5BB8FF"/></g>`;
  }
  if (skin === 'princess') {
    back = `<path d="M106 66 Q152 56 202 72 Q220 116 210 154 Q172 138 150 150 Q140 112 106 104z" fill="#FF7BB5"/><path d="M106 66 Q152 56 202 72" stroke="#FFD6E8" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    head = `<path d="M44 40 L40 14 L54 28 L64 8 L74 28 L88 14 L86 40z" fill="url(#${U('gold')})" stroke="#B9831A" stroke-width="2.4" stroke-linejoin="round"/><circle cx="64" cy="30" r="4" fill="#FF4F8E"/><circle cx="50" cy="33" r="2.6" fill="#5BB8FF"/><circle cx="78" cy="33" r="2.6" fill="#5BB8FF"/>`;
    front = `<path d="M84 104 Q98 116 112 106" stroke="#fff" stroke-width="4" fill="none" stroke-dasharray="1 6" stroke-linecap="round"/>`;
  }
  const caped = ['brave', 'magician', 'mystical', 'princess'].includes(skin);
  const cape = caped ? back : ''; if (caped) back = '';
  const BODY = 'M60 84 Q66 58 112 56 Q176 52 204 80 Q222 104 206 132 Q190 152 140 152 Q84 154 66 132 Q54 112 60 84z';
  const HEAD = 'M18 70 Q20 42 52 40 L84 40 Q108 42 108 70 L106 100 Q104 120 80 120 L36 120 Q14 118 12 98z';
  const leg = (cls, x, y, h, fill) => `<g class="leg ${cls}"><rect x="${x}" y="${y}" width="23" height="${h}" rx="10.5" fill="${fill}" ${OUT(ink, 2.8)}/><path d="M${x + 3} ${y + h - 7} h17" stroke="${ink}" stroke-width="2" opacity=".35" stroke-linecap="round"/></g>`;
  return `<svg class="capy" viewBox="-10 0 250 180" aria-hidden="true">
  <defs>
    ${rad(U('mysticGlow'), [[0, '#B98CFF', .55], [1, '#B98CFF', 0]], .5, .5, .5)}
    ${rad(U('capyBody'), [[0, furLight], [.5, fur], [1, furDark]], .4, .22, .95)}
    ${rad(U('capyHead'), [[0, '#EDBE86'], [.55, fur], [1, furDark]], .55, .2, .9)}
    ${lin(U('legFar'), [[0, '#9A6234'], [1, '#6A3F1E']])}
    ${lin(U('legNear'), [[0, fur], [1, '#8C5A2E']])}
    ${lin(U('cape'), [[0, '#FF5A4E'], [1, '#B3241C']], 1, 1)}
    ${lin(U('hood'), [[0, '#56B04F'], [1, '#2E7A2B']], 1, 1)}
    ${lin(U('horn'), [[0, '#FFF2A8'], [1, '#E9AE28']], 1, 0)}
    ${lin(U('gold'), [[0, '#FFE58A'], [1, '#E9A922']])}
    <clipPath id="${U('cb')}"><path d="${BODY}"/></clipPath>
    <clipPath id="${U('ch')}"><path d="${HEAD}"/></clipPath>
  </defs>
  ${aura}
  <ellipse cx="120" cy="166" rx="86" ry="9" fill="#000" opacity=".16"/>
  <g ${OUT(ink, 2.6)}>${back}</g>
  <g class="capy-legs">${leg('leg-b1', 166, 118, 44, `url(#${U('legFar')})`)}${leg('leg-f1', 70, 120, 42, `url(#${U('legFar')})`)}</g>
  <path d="${BODY}" fill="url(#${U('capyBody')})" ${OUT(ink)}/>
  <g clip-path="url(#${U('cb')})">
    <path d="M50 128 Q120 112 230 120 L230 170 L50 170z" fill="${furDark}" opacity=".45"/>
    <path d="M90 150 Q140 138 200 140" stroke="#5E3818" stroke-width="10" opacity=".25" fill="none"/>
    <ellipse cx="128" cy="70" rx="56" ry="13" fill="#FFE2B8" opacity=".35"/>
  </g>
  <path d="M80 64 Q120 52 176 58 Q198 64 210 82" stroke="#FFD9A6" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".75"/>
  <path d="M150 76 q7 -5 15 0 M170 88 q7 -5 15 0 M130 72 q7 -5 15 0 M118 92 q7 -5 15 0 M160 104 q7 -5 15 0" stroke="${furDark}" stroke-width="2.4" fill="none" opacity=".55" stroke-linecap="round"/>
  <g ${OUT(ink, 2.6)}>${cape}</g>
  <g class="capy-legs">${leg('leg-b2', 184, 122, 40, `url(#${U('legNear')})`)}${leg('leg-f2', 88, 124, 38, `url(#${U('legNear')})`)}</g>
  <g class="capy-head">
    <path d="${HEAD}" fill="url(#${U('capyHead')})" ${OUT(ink)}/>
    <g clip-path="url(#${U('ch')})">
      <path d="M8 88 Q12 70 34 72 Q56 76 56 100 Q54 124 32 124 Q8 122 8 100z" fill="${muzzle}" opacity=".75"/>
      <path d="M10 112 Q60 128 112 110 L112 130 L10 130z" fill="#5E3818" opacity=".3"/>
    </g>
    <path d="M26 50 Q50 40 84 42 Q100 46 104 60" stroke="#FFE0B0" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>
    <ellipse cx="21" cy="85" rx="3.8" ry="2.8" fill="${ink}"/><ellipse cx="20" cy="84" rx="1.2" ry=".8" fill="#fff" opacity=".6"/>
    <path d="M18 104 q8 7 19 2" stroke="${ink}" stroke-width="2.8" fill="none" stroke-linecap="round"/>
    <ellipse cx="92" cy="40" rx="10" ry="8" fill="${furDark}" ${OUT(ink, 2.6)}/><ellipse cx="92" cy="41.5" rx="5" ry="3.8" fill="#C88A6A"/>
    ${eyes}
    <ellipse cx="68" cy="92" rx="10" ry="5.4" fill="#FF7E7E" opacity=".42"/>
    <g ${OUT(ink, 2.4)}>${head}</g>
  </g>
  <g ${OUT(ink, 2.4)}>${front}</g>
</svg>`;
}

// ---------- Predators: facing right (towards Capy). viewBox 0 0 280 180 ----------
function catSVG(c, uid) {
  const U = s => `${s}-${uid}`, ol = c.ol;
  const BODY = 'M44 96 Q48 64 96 62 Q154 58 186 72 Q204 92 190 124 Q170 142 110 140 Q56 140 46 120z';
  const spots = c.spots.map(([x, y, r]) => c.rosette
    ? `<circle cx="${x}" cy="${y}" r="${r * 1.15}" fill="${c.dark}" opacity=".55"/><circle cx="${x}" cy="${y}" r="${r * 1.15}" fill="none" stroke="${c.spot}" stroke-width="${r * .62}" stroke-dasharray="${r * 1.5} ${r * .7}" stroke-linecap="round" transform="rotate(${(x * 7) % 90} ${x} ${y})"/>`
    : `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.spot}"/>`).join('');
  const leg = (cls, x, y, h, fill) => `<g class="leg ${cls}"><rect x="${x}" y="${y}" width="21" height="${h}" rx="9.5" fill="${fill}" ${OUT(ol, 2.8)}/><path d="M${x + 4} ${y + h - 2} v-6 M${x + 10.5} ${y + h - 2} v-7 M${x + 17} ${y + h - 2} v-6" stroke="${ol}" stroke-width="1.8" opacity=".5"/></g>`;
  return `<defs>
    ${rad(U('body'), [[0, c.light], [.55, c.body], [1, c.dark]], .45, .2, .95)}
    ${rad(U('head'), [[0, c.light], [.6, c.body], [1, c.dark]], .4, .25, .9)}
    ${lin(U('far'), [[0, c.dark], [1, c.deep]])}
    ${lin(U('near'), [[0, c.body], [1, c.dark]])}
    <clipPath id="${U('cb')}"><path d="${BODY}"/></clipPath>
  </defs>
  <ellipse cx="130" cy="168" rx="100" ry="9" fill="#000" opacity=".16"/>
  <g class="tail"><path d="M52 100 Q10 96 14 56 Q16 34 34 38" stroke="${ol}" stroke-width="22" fill="none" stroke-linecap="round"/>
    <path d="M52 100 Q10 96 14 56 Q16 34 34 38" stroke="${c.body}" stroke-width="16" fill="none" stroke-linecap="round"/>
    <path d="M14 56 Q16 34 34 38" stroke="${c.spot}" stroke-width="16" fill="none" stroke-linecap="round" stroke-dasharray="6 9"/>
    <path d="M48 96 Q20 92 18 62" stroke="${c.light}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/></g>
  ${leg('leg-b1', 60, 112, 50, `url(#${U('far')})`)}${leg('leg-f1', 150, 112, 50, `url(#${U('far')})`)}
  <path d="${BODY}" fill="url(#${U('body')})" ${OUT(ol)}/>
  <g clip-path="url(#${U('cb')})">
    <path d="M60 128 Q120 146 190 126 L196 150 L40 150z" fill="${c.belly}" opacity=".95"/>
    ${spots}
    <path d="M40 118 Q110 108 200 112 L200 150 L40 150z" fill="${c.deep}" opacity=".28"/>
    <ellipse cx="120" cy="70" rx="60" ry="10" fill="#FFFFFF" opacity=".28"/>
  </g>
  <path d="M60 72 Q100 60 150 62 Q178 64 192 78" stroke="${c.rim}" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".85"/>
  ${leg('leg-b2', 78, 116, 48, `url(#${U('near')})`)}${leg('leg-f2', 168, 114, 50, `url(#${U('near')})`)}
  <g class="pred-head">
    <path d="M178 48 L182 16 L202 40z" fill="${c.body}" ${OUT(ol, 2.8)}/><path d="M222 40 L236 12 L242 44z" fill="${c.body}" ${OUT(ol, 2.8)}/>
    <path d="M184 40 L185 25 L195 38z M228 38 L234 22 L237 40z" fill="${c.ear}"/>
    <path d="M182 62 l-12 4 l9 6 l-12 6 l12 4 l-8 8 l14 -2 l2 8 l10 -8z" fill="${c.body}" ${OUT(ol, 2.4)}/>
    <path d="M176 70 Q176 36 212 34 Q246 36 248 66 Q250 94 228 104 Q208 110 192 102 Q176 92 176 70z" fill="url(#${U('head')})" ${OUT(ol)}/>
    <path d="M184 50 Q206 38 234 42" stroke="${c.rim}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/>
    ${c.spots.slice(0, 4).map(([x, y], i) => `<circle cx="${190 + i * 7 + (x % 5)}" cy="${48 + (i % 2) * 5}" r="${2.2 + (i % 2)}" fill="${c.spot}"/>`).join('')}
    <ellipse cx="230" cy="90" rx="20" ry="14" fill="${c.belly}" ${OUT(ol, 2)}/>
    <ellipse cx="222" cy="88" rx="9" ry="7.6" fill="${c.belly}"/><ellipse cx="238" cy="88" rx="9" ry="7.6" fill="${c.belly}"/>
    <g fill="${c.deep}" opacity=".55"><circle cx="220" cy="88" r="1.3"/><circle cx="225" cy="91" r="1.3"/><circle cx="236" cy="91" r="1.3"/><circle cx="241" cy="88" r="1.3"/></g>
    <path d="M240 76 l9 2 q-1 7 -6 8 q-5 -2 -5 -8z" fill="#E28A9A" stroke="#1E1412" stroke-width="1.8" stroke-linejoin="round"/>
    ${eyeSVG(214, 64, 9, c.eye, true)}
    <path d="M201 50 Q213 50 225 58" stroke="${c.deep}" stroke-width="5" stroke-linecap="round" fill="none"/>
    <path d="M218 100 Q231 108 244 99" stroke="#1E1412" stroke-width="2.8" fill="#8E2E3A" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M223 101 l2.4 7 2.6 -6 M236 101 l2.4 6.6 2.4 -6.8" fill="#fff" stroke="#1E1412" stroke-width="1" stroke-linejoin="round"/>
    <path d="M246 88 l16 -4 M246 92 l16 2 M214 90 l-14 -3 M214 94 l-14 2" stroke="${c.deep}" stroke-width="1.5" opacity=".55" stroke-linecap="round"/>
  </g>`;
}

function dogSVG(x, y, s, body, dark, uid, k) {
  const U = n => `${n}-${uid}-${k}`, ol = '#24180F';
  const leg = (cls, lx, ly, fill) => `<rect class="leg ${cls}" x="${lx}" y="${ly}" width="14" height="34" rx="6.5" fill="${fill}" ${OUT(ol, 2.4)}/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <defs>${rad(U('b'), [[0, '#FFFFFF'], [.08, body], [1, dark]], .4, .2, 1)}</defs>
    <ellipse cx="60" cy="96" rx="50" ry="6" fill="#000" opacity=".14"/>
    <path class="tail" d="M14 52 Q-6 34 6 18" stroke="${body}" stroke-width="9" fill="none" stroke-linecap="round" style="paint-order:stroke"/>
    ${leg('leg-b1', 20, 60, dark)}${leg('leg-f1', 74, 60, dark)}
    <ellipse cx="54" cy="56" rx="44" ry="22" fill="url(#${U('b')})" ${OUT(ol, 2.8)}/>
    <path d="M22 50 Q50 36 86 44" stroke="#FFFFFF" stroke-width="2.6" fill="none" opacity=".45" stroke-linecap="round"/>
    <path d="M24 66 Q54 78 92 64" stroke="${dark}" stroke-width="6" fill="none" opacity=".45" stroke-linecap="round"/>
    ${leg('leg-b2', 32, 62, body)}${leg('leg-f2', 86, 62, body)}
    <g class="pred-head">
      <ellipse cx="100" cy="36" rx="22" ry="20" fill="url(#${U('b')})" ${OUT(ol, 2.8)}/>
      <path d="M112 36 L136 40 Q142 52 128 56 L108 54z" fill="${body}" ${OUT(ol, 2.6)}/>
      <ellipse cx="136" cy="43" rx="5.4" ry="4.2" fill="#1A1210"/><circle cx="134.6" cy="41.8" r="1.4" fill="#fff" opacity=".7"/>
      <path d="M86 18 Q76 40 90 52 Q96 32 100 22z" fill="${dark}" ${OUT(ol, 2.4)}/>
      <path d="M100 24 l13 6" stroke="#1A1210" stroke-width="3.6" stroke-linecap="round"/>
      ${eyeSVG(106, 35, 5, '#8A5A2A')}
      <path d="M112 56 q10 5 20 0" stroke="#1A1210" stroke-width="2.4" fill="#7E2633" stroke-linejoin="round"/><path d="M117 57 l2 4.4 2-4.4 M126 57 l2 4.4 2-4.4" fill="#fff" stroke="#1A1210" stroke-width=".8"/>
    </g>
  </g>`;
}

const PREDATORS = {
  leopard: (uid) => catSVG({ body: '#E3EAF0', light: '#FFFFFF', dark: '#AEBBC8', deep: '#6E7E8E', belly: '#FFFFFF', spot: '#4E5B69', ear: '#F3B8C4', eye: '#4FC3F0', rim: '#FFFFFF', ol: '#2A3440', rosette: true,
    spots: [[80, 84, 7], [104, 74, 6], [128, 88, 7], [152, 76, 6], [176, 94, 6], [92, 106, 6], [140, 110, 6], [64, 108, 5]] }, uid),
  jaguar: (uid) => catSVG({ body: '#EBA23A', light: '#FFD27A', dark: '#C07624', deep: '#7A4512', belly: '#FFE6B4', spot: '#2E1B0A', ear: '#F0A0A0', eye: '#F7D046', rim: '#FFE3A0', ol: '#3A200A', rosette: true,
    spots: [[82, 82, 7], [108, 72, 6], [130, 90, 7], [156, 78, 6], [178, 96, 6], [94, 108, 6], [142, 112, 6], [64, 106, 5]] }, uid),
  anaconda: (uid) => {
    const U = s => `${s}-${uid}`, ol = '#163A12', PATH = 'M70 130 Q120 98 176 120 Q206 134 198 102 Q190 64 212 44';
    return `<defs>${lin(U('tube'), [[0, '#8AD06A'], [.45, '#4E9A3C'], [1, '#24561C']])}${rad(U('coil'), [[0, '#78C25A'], [.6, '#3F7A30'], [1, '#22501A']], .4, .2, 1)}${rad(U('hd'), [[0, '#9BE07A'], [.55, '#4E9A3C'], [1, '#2A6020']], .4, .2, .9)}</defs>
    <ellipse cx="130" cy="168" rx="104" ry="9" fill="#000" opacity=".16"/>
    <path d="M36 150 Q36 112 90 112 Q150 112 150 140 Q150 162 96 162 Q40 162 36 150z" fill="url(#${U('coil')})" ${OUT(ol)}/>
    <path d="M50 128 Q90 116 136 126" stroke="#A8E58A" stroke-width="3" fill="none" opacity=".7" stroke-linecap="round"/>
    <path d="M60 150 Q100 140 140 150" stroke="#D6EC9A" stroke-width="9" fill="none" stroke-linecap="round" opacity=".8"/>
    <path d="${PATH}" stroke="${ol}" stroke-width="37" fill="none" stroke-linecap="round"/>
    <path d="${PATH}" stroke="#4E9A3C" stroke-width="31" fill="none" stroke-linecap="round" class="snake-body"/>
    <path d="${PATH}" stroke="#2A5E20" stroke-width="20" fill="none" stroke-linecap="round" stroke-dasharray="9 17" opacity=".85"/>
    <path d="${PATH}" stroke="#E8C24A" stroke-width="6" fill="none" stroke-linecap="round" stroke-dasharray="3 23" stroke-dashoffset="-7" opacity=".9"/>
    <path d="M74 122 Q120 92 176 112 Q198 120 192 100 Q186 70 204 50" stroke="#B9F09A" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".75"/>
    <g class="pred-head">
      <path d="M194 46 Q198 16 230 18 Q258 22 254 44 Q250 62 220 62 Q198 62 194 46z" fill="url(#${U('hd')})" ${OUT(ol)}/>
      <path d="M204 55 Q228 64 252 49" stroke="#D6EC9A" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M206 24 Q226 16 248 26" stroke="#C4F5A6" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".8"/>
      <circle cx="214" cy="40" r="3" fill="#2A5E20" opacity=".7"/><circle cx="240" cy="36" r="2.4" fill="#2A5E20" opacity=".7"/>
      ${eyeSVG(225, 32, 7.4, '#F7D046', true)}
      <path d="M210 24 l18 -3" stroke="#1E4A16" stroke-width="4.4" stroke-linecap="round"/>
      <circle cx="250" cy="40" r="1.6" fill="#163A12"/>
      <path class="tongue" d="M252 47 l14 2 l6 -5 M266 49 l6 4" stroke="#E8433A" stroke-width="3" fill="none" stroke-linecap="round"/>
    </g>`;
  },
  dogs: (uid) => `${dogSVG(0, 40, .9, '#9A7656', '#5E4330', uid, 1)}${dogSVG(96, 70, 1.05, '#6A6F78', '#383B42', uid, 2)}${dogSVG(40, 64, .95, '#D2A46A', '#9A7038', uid, 3)}`,
  alien: (uid) => {
    const U = s => `${s}-${uid}`, ol = '#1C1238';
    return `<defs>${lin(U('suit'), [[0, '#9A74E8'], [.5, '#6A44B8'], [1, '#3E2478']], 1, 1)}${lin(U('pack'), [[0, '#8C92AE'], [1, '#43475E']], 1, 0)}
      ${rad(U('skin'), [[0, '#C8FF9A'], [.6, '#7ED957'], [1, '#3E9A2A']], .4, .25, .9)}${rad(U('glass'), [[0, '#FFFFFF', .7], [.35, '#C8F1FF', .25], [1, '#7FD4FF', .35]], .35, .25, .9)}${lin(U('flame'), [[0, '#FFF2A8'], [.5, '#FF9F43'], [1, '#FF4F3A', 0]])}</defs>
    <ellipse cx="140" cy="168" rx="70" ry="8" fill="#000" opacity=".16"/>
    <rect x="94" y="70" width="32" height="58" rx="10" fill="url(#${U('pack')})" ${OUT(ol, 2.8)}/>
    <path d="M100 76 v44" stroke="#C4C9E0" stroke-width="2.6" opacity=".6" stroke-linecap="round"/>
    <path d="M100 128 l-6 22 h22 l-4 -22z" fill="url(#${U('flame')})" class="flame"/>
    <rect class="leg leg-b1" x="124" y="118" width="21" height="46" rx="8" fill="#3E2478" ${OUT(ol, 2.8)}/>
    <rect class="leg leg-f1" x="148" y="118" width="21" height="46" rx="8" fill="#4E2E92" ${OUT(ol, 2.8)}/>
    <path d="M114 72 Q118 56 146 54 Q180 54 182 76 L178 126 Q150 136 118 126z" fill="url(#${U('suit')})" ${OUT(ol)}/>
    <path d="M124 92 h46 M126 108 h42" stroke="#9DF0FF" stroke-width="3" opacity=".85" stroke-linecap="round"/>
    <path d="M120 70 Q140 60 172 64" stroke="#C9B2FF" stroke-width="3" fill="none" opacity=".8" stroke-linecap="round"/>
    <circle cx="146" cy="84" r="7" fill="#9DF0FF" ${OUT(ol, 2.2)}/><circle cx="144" cy="82" r="2.4" fill="#fff"/>
    <g class="pred-head">
      <ellipse cx="152" cy="44" rx="19" ry="21" fill="url(#${U('skin')})" ${OUT(ol, 2.8)}/>
      <ellipse cx="160" cy="40" rx="7.4" ry="9.6" fill="#0E0A14" transform="rotate(-20 160 40)"/><ellipse cx="143.5" cy="40" rx="5.4" ry="8.6" fill="#0E0A14" transform="rotate(20 143.5 40)"/>
      <circle cx="162" cy="36" r="2.4" fill="#fff"/><circle cx="145" cy="36.4" r="1.6" fill="#fff"/><circle cx="158" cy="44" r="1" fill="#9DF0FF"/>
      <path d="M146 56 q6 3.4 12 0" stroke="#2E6B1F" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <circle cx="152" cy="38" r="31" fill="url(#${U('glass')})" stroke="#E8FBFF" stroke-width="3"/>
      <path d="M128 26 Q136 12 152 9" stroke="#FFFFFF" stroke-width="4" fill="none" stroke-linecap="round" opacity=".85"/>
      <path d="M152 7 v-6" stroke="#E8FBFF" stroke-width="3"/><circle cx="152" cy="-1" r="4.4" fill="#FF4F8E" ${OUT(ol, 1.6)}/>
    </g>
    <g class="gun"><path d="M170 86 l40 -6 v14 l-40 4z" fill="#3C3F58" ${OUT(ol, 2.4)}/><rect x="206" y="78" width="18" height="18" rx="4" fill="#FF4F8E" ${OUT(ol, 2.4)}/><circle cx="230" cy="87" r="5.4" fill="#FFB6D3" class="glow"/></g>`;
  },
  shark: (uid) => {
    const U = s => `${s}-${uid}`, ol = '#1A2A3C';
    return `<defs>${lin(U('sk'), [[0, '#9DB8D2'], [.5, '#6F8FAE'], [1, '#4A6683']])}${lin(U('fin'), [[0, '#7E9CBA'], [1, '#3F5A75']], 1, 1)}${lin(U('sea'), [[0, '#46B4EA'], [1, '#1F7FB8']])}</defs>
    <path d="M10 138 Q40 128 70 138 T130 138 T190 138 T250 138 V180 H10z" fill="url(#${U('sea')})" opacity=".92"/>
    <path class="tail" d="M40 106 L2 74 Q14 106 2 138z" fill="url(#${U('fin')})" ${OUT(ol, 2.8)}/>
    <path d="M118 68 L132 20 Q154 52 162 66z" fill="url(#${U('fin')})" ${OUT(ol, 2.8)}/>
    <path d="M36 108 Q60 70 140 66 Q214 66 246 98 Q226 128 150 132 Q70 136 36 108z" fill="url(#${U('sk')})" ${OUT(ol)}/>
    <path d="M70 120 Q150 138 236 106 Q214 128 150 132 Q90 134 70 120z" fill="#F2F7FA"/>
    <path d="M60 86 Q120 66 200 74" stroke="#D2E4F2" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".85"/>
    <path d="M130 116 L110 148 L152 124z" fill="url(#${U('fin')})" ${OUT(ol, 2.6)}/>
    <path d="M176 94 q-3 9 0 18 M185 92 q-3 9 0 18 M194 92 q-3 9 0 18" stroke="#3E5A76" stroke-width="2.8" fill="none" stroke-linecap="round"/>
    <g class="pred-head">
      ${eyeSVG(214, 88, 6.2, '#1A1A22')}
      <path d="M202 79 l19 3" stroke="#2B4258" stroke-width="4.4" stroke-linecap="round"/>
      <path d="M198 110 Q224 124 245 104" stroke="#1E1412" stroke-width="3" fill="#7E2633" stroke-linejoin="round"/>
      <path d="M204 112 l3 6 3-5 4 6 3-6 4 5 3-6 4 4 3-5" stroke="#fff" stroke-width="2.6" fill="none" stroke-linejoin="round"/>
    </g>
    <path d="M10 150 Q40 140 70 150 T130 150 T190 150 T250 150 V180 H10z" fill="#62C8F4" opacity=".88"/>
    <path d="M20 148 Q40 142 60 148 M140 148 Q160 142 180 148" stroke="#FFFFFF" stroke-width="2.6" fill="none" opacity=".8" stroke-linecap="round"/>`;
  },
  robot: (uid) => {
    const U = s => `${s}-${uid}`, ol = '#1C1E2E';
    return `<defs>${lin(U('m'), [[0, '#E2E8F4'], [.45, '#A9B4CC'], [1, '#6A7591']], 1, 1)}${lin(U('mh'), [[0, '#F0F4FA'], [.5, '#C2CBDE'], [1, '#7E89A6']], 0, 1)}${lin(U('dark'), [[0, '#4A4E6A'], [1, '#22243A']])}${rad(U('vis'), [[0, '#FFD0C8'], [.4, '#FF3B3B'], [1, '#9A0E0E']], .5, .5, .7)}</defs>
    <ellipse cx="140" cy="170" rx="86" ry="8" fill="#000" opacity=".16"/>
    <rect x="70" y="140" width="140" height="28" rx="14" fill="url(#${U('dark')})" ${OUT(ol, 2.8)}/>
    <g fill="#9AA0C2" ${OUT(ol, 2.2)}><circle cx="90" cy="154" r="9"/><circle cx="122" cy="154" r="9"/><circle cx="156" cy="154" r="9"/><circle cx="190" cy="154" r="9"/></g>
    <g fill="#3C3F58"><circle cx="90" cy="154" r="3"/><circle cx="122" cy="154" r="3"/><circle cx="156" cy="154" r="3"/><circle cx="190" cy="154" r="3"/></g>
    <rect x="86" y="70" width="110" height="74" rx="14" fill="url(#${U('m')})" ${OUT(ol)}/>
    <path d="M94 78 h94" stroke="#FFFFFF" stroke-width="3" opacity=".7" stroke-linecap="round"/>
    <rect x="98" y="84" width="54" height="34" rx="6" fill="url(#${U('dark')})" ${OUT(ol, 2.2)}/>
    <g stroke="none"><rect x="104" y="92" width="8" height="8" rx="2" fill="#7ED957" class="blink"/><rect x="118" y="92" width="8" height="8" rx="2" fill="#F7D046"/><rect x="132" y="92" width="8" height="8" rx="2" fill="#FF4F4F"/></g>
    <path d="M104 108 h40" stroke="#5BB8FF" stroke-width="3" stroke-linecap="round"/>
    <circle cx="176" cy="100" r="11" fill="#9AA0C2" ${OUT(ol, 2.4)}/><circle cx="176" cy="100" r="4.4" fill="#3C3F58"/>
    <g fill="#6A7591"><circle cx="94" cy="134" r="2.4"/><circle cx="188" cy="134" r="2.4"/><circle cx="94" cy="80" r="2.4"/><circle cx="188" cy="80" r="2.4"/></g>
    <g class="arm"><path d="M196 92 h30 v24" stroke="${ol}" stroke-width="15" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M196 92 h30 v24" stroke="#9AA0C2" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M216 116 l10 16 l10 -16" stroke="#3C3F58" stroke-width="7" fill="none" stroke-linecap="round"/></g>
    <g class="pred-head">
      <rect x="104" y="22" width="80" height="50" rx="14" fill="url(#${U('mh')})" ${OUT(ol)}/>
      <path d="M112 28 h62" stroke="#FFFFFF" stroke-width="3" opacity=".8" stroke-linecap="round"/>
      <rect x="114" y="36" width="64" height="18" rx="9" fill="#14162A" ${OUT(ol, 2)}/>
      <rect class="visor" x="146" y="39" width="28" height="12" rx="6" fill="url(#${U('vis')})"/>
      <ellipse cx="160" cy="45" rx="20" ry="9" fill="#FF3B3B" opacity=".25"/>
      <path d="M144 22 v-12" stroke="#8D93B5" stroke-width="4"/><circle cx="144" cy="8" r="5.4" fill="#FF3B3B" class="blink" ${OUT(ol, 1.8)}/>
      <path d="M122 62 h44" stroke="#6A7591" stroke-width="3" stroke-dasharray="4 4"/>
    </g>`;
  },
  mole: (uid) => {
    const U = s => `${s}-${uid}`, ol = '#2A1A12';
    return `<defs>${rad(U('b'), [[0, '#A8826A'], [.55, '#6E5243'], [1, '#3E2C22']], .4, .2, .95)}${lin(U('cap'), [[0, '#FF6B5A'], [1, '#C92A20']])}</defs>
    <ellipse cx="140" cy="168" rx="90" ry="9" fill="#000" opacity=".16"/>
    <ellipse cx="140" cy="160" rx="96" ry="18" fill="#6B4A2A" ${OUT(ol, 2.8)}/><ellipse cx="140" cy="154" rx="74" ry="10" fill="#4A321C"/>
    <g class="leg leg-b1"><ellipse cx="96" cy="150" rx="18" ry="10" fill="#F2B8A8" ${OUT(ol, 2.4)}/></g>
    <g class="leg leg-f1"><ellipse cx="184" cy="150" rx="18" ry="10" fill="#F2B8A8" ${OUT(ol, 2.4)}/></g>
    <path d="M86 156 Q80 76 140 66 Q200 76 194 156z" fill="url(#${U('b')})" ${OUT(ol)}/>
    <path d="M100 96 Q140 74 180 96" stroke="#C4A28A" stroke-width="3.4" fill="none" opacity=".8" stroke-linecap="round"/>
    <ellipse cx="140" cy="128" rx="34" ry="24" fill="#C9A68E"/>
    <g class="pred-head">
      <path d="M96 76 Q100 40 140 38 Q180 40 184 76z" fill="url(#${U('cap')})" ${OUT(ol, 2.8)}/><path d="M176 70 h44 q6 4 0 9 h-44z" fill="#C92A20" ${OUT(ol, 2.4)}/>
      <circle cx="140" cy="44" r="5" fill="#fff" ${OUT(ol, 1.6)}/>
      <ellipse cx="124" cy="96" rx="13" ry="11" fill="#111"/><ellipse cx="160" cy="96" rx="13" ry="11" fill="#111"/><path d="M137 96 h10" stroke="#111" stroke-width="3"/>
      <circle cx="119" cy="92" r="3.6" fill="#fff" opacity=".8"/><circle cx="155" cy="92" r="3.6" fill="#fff" opacity=".8"/>
      <ellipse cx="142" cy="116" rx="12" ry="9" fill="#FF8FA8" ${OUT(ol, 2.4)}/><ellipse cx="138" cy="113" rx="4" ry="2.4" fill="#fff" opacity=".7"/>
      <path d="M128 132 q14 10 28 0" stroke="${ol}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M137 135 h10 v6 h-10z" fill="#fff" ${OUT(ol, 1.4)}/>
      <path d="M118 120 l-20 -3 M118 125 l-20 3 M166 120 l20 -3 M166 125 l20 3" stroke="${ol}" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>
    </g>`;
  },
  bull: (uid) => {
    const U = s => `${s}-${uid}`, ol = '#1E1008';
    return `<defs>${rad(U('b'), [[0, '#A06A44'], [.55, '#6B4129'], [1, '#3E2414']], .45, .2, .95)}${rad(U('h'), [[0, '#9A6440'], [.6, '#6B4129'], [1, '#3E2414']], .4, .25, .9)}${lin(U('horn'), [[0, '#FFF6DE'], [1, '#C9B48A']], 1, 0)}${lin(U('far'), [[0, '#4A2C1A'], [1, '#2A180C']])}${lin(U('near'), [[0, '#7A4A2E'], [1, '#4A2C1A']])}</defs>
    <ellipse cx="130" cy="168" rx="104" ry="9" fill="#000" opacity=".16"/>
    <g class="tail"><path d="M40 84 Q18 100 24 130" stroke="#5A3622" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="24" cy="132" r="7.4" fill="#2E1B10" ${OUT(ol, 2)}/></g>
    <g class="leg leg-b1"><rect x="56" y="110" width="24" height="52" rx="9" fill="url(#${U('far')})" ${OUT(ol, 2.8)}/><rect x="56" y="154" width="24" height="9" rx="3" fill="#1E120A"/></g>
    <g class="leg leg-f1"><rect x="150" y="110" width="24" height="52" rx="9" fill="url(#${U('far')})" ${OUT(ol, 2.8)}/><rect x="150" y="154" width="24" height="9" rx="3" fill="#1E120A"/></g>
    <path d="M38 90 Q40 50 100 48 Q170 44 196 70 Q208 102 190 124 Q160 142 100 138 Q46 136 38 112z" fill="url(#${U('b')})" ${OUT(ol)}/>
    <path d="M120 52 Q168 50 192 72 Q170 66 140 74z" fill="#8A5636"/>
    <path d="M56 62 Q100 50 160 54" stroke="#C88E62" stroke-width="3.4" fill="none" opacity=".75" stroke-linecap="round"/>
    <path d="M60 120 Q110 134 180 120" stroke="#2E1A0C" stroke-width="8" fill="none" opacity=".35" stroke-linecap="round"/>
    <path d="M150 80 q12 10 8 30 M90 76 q-8 14 0 30" stroke="#3E2414" stroke-width="2.4" fill="none" opacity=".45" stroke-linecap="round"/>
    <g class="leg leg-b2"><rect x="76" y="114" width="24" height="50" rx="9" fill="url(#${U('near')})" ${OUT(ol, 2.8)}/><rect x="76" y="156" width="24" height="9" rx="3" fill="#1E120A"/></g>
    <g class="leg leg-f2"><rect x="170" y="114" width="24" height="50" rx="9" fill="url(#${U('near')})" ${OUT(ol, 2.8)}/><rect x="170" y="156" width="24" height="9" rx="3" fill="#1E120A"/></g>
    <g class="pred-head">
      <path d="M186 52 Q176 18 150 16 Q172 30 174 56z" fill="url(#${U('horn')})" ${OUT(ol, 2.6)}/><path d="M226 50 Q246 24 270 26 Q252 34 238 58z" fill="url(#${U('horn')})" ${OUT(ol, 2.6)}/>
      <path d="M180 60 Q182 36 210 36 Q240 38 242 66 L240 96 Q236 116 212 116 Q188 116 184 96z" fill="url(#${U('h')})" ${OUT(ol)}/>
      <path d="M188 44 Q208 36 232 44" stroke="#C88E62" stroke-width="3" fill="none" opacity=".8" stroke-linecap="round"/>
      <ellipse cx="216" cy="102" rx="24" ry="16" fill="#C9907A" ${OUT(ol, 2.6)}/><ellipse cx="210" cy="96" rx="10" ry="4" fill="#E6B8A2" opacity=".7"/>
      <ellipse cx="206" cy="103" rx="3.8" ry="4.8" fill="#2E1A0E"/><ellipse cx="226" cy="103" rx="3.8" ry="4.8" fill="#2E1A0E"/>
      <path d="M204 113 Q216 125 228 113" stroke="#E9B83C" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M206 115 Q216 123 226 115" stroke="#FFE58A" stroke-width="1.6" fill="none"/>
      ${eyeSVG(204, 74, 5.6, '#C0222A')}${eyeSVG(228, 74, 5.6, '#C0222A')}
      <path d="M194 63 l15 7 M238 63 l-15 7" stroke="#140A04" stroke-width="5" stroke-linecap="round"/>
      <g class="steam" fill="#fff" opacity=".85"><circle cx="252" cy="104" r="6"/><circle cx="262" cy="98" r="4"/></g>
    </g>`;
  }
};

function predatorSVG(id, uid = 'p') {
  return `<svg class="predator pred-${id}" viewBox="0 0 280 180" aria-hidden="true">${PREDATORS[id](uid)}</svg>`;
}

// ---------- Biome scenes: viewBox 0 0 1200 600, sliced to fill ----------
function seeded(seed) { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }

const SCENES = {
  ice: () => {
    const r = seeded(7);
    return `
    <defs><linearGradient id="g-ice-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7FC6F0"/><stop offset=".6" stop-color="#CDEBFF"/><stop offset="1" stop-color="#F2FAFF"/></linearGradient>
    <linearGradient id="g-ice-aur" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7DFFC8" stop-opacity="0"/><stop offset=".5" stop-color="#7DFFC8" stop-opacity=".55"/><stop offset="1" stop-color="#B98CFF" stop-opacity="0"/></linearGradient></defs>
    <rect width="1200" height="600" fill="url(#g-ice-sky)"/>
    <path class="aurora" d="M0 120 Q300 40 600 110 T1200 80 V150 Q900 180 600 160 T0 190z" fill="url(#g-ice-aur)"/>
    <path d="M0 360 L120 220 L210 300 L330 160 L470 330 L560 250 L700 360z" fill="#A9CBE6"/>
    <path d="M500 360 L640 190 L760 300 L880 170 L1040 330 L1120 260 L1200 320 V360z" fill="#9EC1DE"/>
    <path d="M330 160 L380 220 L352 214 L330 236 L300 206z M640 190 L690 250 L660 240 L640 262 L612 232z M880 170 L930 232 L900 226 L878 248 L852 214z" fill="#fff"/>
    <path d="M0 400 Q200 340 420 380 T820 370 T1200 380 V600 H0z" fill="#DCEFFC"/>
    <path d="M0 460 Q260 410 560 450 T1200 440 V600 H0z" fill="#F4FBFF"/>
    <path d="M0 520 Q300 490 640 520 T1200 510" stroke="#C7E2F5" stroke-width="6" fill="none"/>
    ${Array.from({ length: 6 }, (_, i) => `<path d="M${120 + i * 190 + r() * 60} ${470 + r() * 40} l14 -30 l14 30z" fill="#BFE3FA" opacity=".9"/>`).join('')}`;
  },
  jungle: () => {
    const r = seeded(11);
    const leaf = (x, y, s, rot, c) => `<path transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" d="M0 0 Q40 -30 90 0 Q40 30 0 0z" fill="${c}"/>`;
    return `
    <defs><linearGradient id="g-jun-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ED98A"/><stop offset="1" stop-color="#E6F6C8"/></linearGradient>
    <radialGradient id="g-jun-sun" cx=".7" cy=".15" r=".5"><stop offset="0" stop-color="#FFF6C2" stop-opacity=".9"/><stop offset="1" stop-color="#FFF6C2" stop-opacity="0"/></radialGradient></defs>
    <rect width="1200" height="600" fill="url(#g-jun-sky)"/><rect width="1200" height="600" fill="url(#g-jun-sun)"/>
    ${Array.from({ length: 9 }, (_, i) => `<ellipse cx="${i * 150 + r() * 40}" cy="${250 + r() * 50}" rx="${110 + r() * 40}" ry="${120 + r() * 40}" fill="#5FA84A"/>`).join('')}
    ${Array.from({ length: 6 }, (_, i) => `<rect x="${80 + i * 210}" y="200" width="26" height="260" fill="#6B4A2A" opacity=".7"/>`).join('')}
    ${Array.from({ length: 10 }, (_, i) => `<ellipse cx="${i * 130 + r() * 30}" cy="${330 + r() * 40}" rx="${100 + r() * 30}" ry="${90 + r() * 30}" fill="#3F8A36"/>`).join('')}
    ${Array.from({ length: 8 }, (_, i) => `<path class="vine" d="M${60 + i * 150} 0 Q${80 + i * 150} ${90 + r() * 40} ${50 + i * 150} ${170 + r() * 60}" stroke="#2F6E2A" stroke-width="5" fill="none"/>`).join('')}
    <path d="M0 440 Q300 410 600 440 T1200 430 V600 H0z" fill="#6E9A3A"/>
    <path d="M0 500 Q320 470 640 500 T1200 495 V600 H0z" fill="#557D2C"/>
    ${leaf(-20, 560, 1.6, -40, '#2F7A2A')}${leaf(1080, 580, 1.8, -150, '#2F7A2A')}${leaf(40, 590, 1.2, -70, '#3E9A36')}${leaf(1150, 520, 1.2, -120, '#3E9A36')}
    ${Array.from({ length: 7 }, (_, i) => `<circle cx="${100 + i * 160 + r() * 50}" cy="${470 + r() * 50}" r="7" fill="${['#FF6FAE', '#F7D046', '#FF8C42'][i % 3]}"/>`).join('')}`;
  },
  river: () => `
    <defs><linearGradient id="g-riv-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FD0F2"/><stop offset="1" stop-color="#E4F6FF"/></linearGradient>
    <linearGradient id="g-riv-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4FB3E8"/><stop offset="1" stop-color="#2A86C7"/></linearGradient></defs>
    <rect width="1200" height="600" fill="url(#g-riv-sky)"/>
    <g fill="#fff" opacity=".9" class="clouds"><ellipse cx="200" cy="110" rx="80" ry="26"/><ellipse cx="250" cy="94" rx="50" ry="26"/><ellipse cx="860" cy="80" rx="90" ry="24"/><ellipse cx="910" cy="66" rx="50" ry="24"/></g>
    <path d="M0 330 Q200 250 420 300 T860 280 T1200 300 V420 H0z" fill="#8CC66B"/>
    <path d="M0 360 Q260 320 560 360 T1200 350 V430 H0z" fill="#6EAF52"/>
    <path d="M0 420 Q300 395 600 420 T1200 410 V600 H0z" fill="url(#g-riv-w)"/>
    <g stroke="#BFE8FF" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8" class="ripples"><path d="M80 470 q30 -10 60 0"/><path d="M380 500 q30 -10 60 0"/><path d="M720 460 q30 -10 60 0"/><path d="M980 520 q30 -10 60 0"/><path d="M220 560 q30 -10 60 0"/><path d="M620 560 q30 -10 60 0"/></g>
    <path d="M0 520 Q140 500 260 540 L260 600 H0z" fill="#7A9A4A"/><path d="M960 540 Q1080 500 1200 520 V600 H960z" fill="#7A9A4A"/>
    ${Array.from({ length: 9 }, (_, i) => `<path d="M${10 + i * 26} 560 q-6 -50 ${i % 2 ? 8 : -6} -86" stroke="#4E7A2E" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')}
    ${Array.from({ length: 7 }, (_, i) => `<path d="M${980 + i * 30} 560 q-6 -50 ${i % 2 ? 8 : -6} -80" stroke="#4E7A2E" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')}
    <ellipse cx="60" cy="478" rx="6" ry="16" fill="#7A4A24"/><ellipse cx="1040" cy="470" rx="6" ry="16" fill="#7A4A24"/>`,
  city: () => {
    const r = seeded(23);
    let b = '';
    for (let i = 0, x = -20; x < 1220; i++) {
      const w = 80 + r() * 70, h = 120 + r() * 200, y = 430 - h;
      const c = ['#5E5A8C', '#6E68A0', '#7A5E92', '#56507E'][i % 4];
      b += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
      for (let wy = y + 16; wy < 410; wy += 28) for (let wx = x + 12; wx < x + w - 16; wx += 22)
        if (r() > .35) b += `<rect x="${wx}" y="${wy}" width="10" height="14" rx="2" fill="${r() > .5 ? '#FFD98A' : '#8A84B8'}"/>`;
      x += w + 8;
    }
    return `
    <defs><linearGradient id="g-city-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF9E7A"/><stop offset=".55" stop-color="#FFC994"/><stop offset="1" stop-color="#FFE7C2"/></linearGradient></defs>
    <rect width="1200" height="600" fill="url(#g-city-sky)"/>
    <circle cx="900" cy="230" r="70" fill="#FFE29A" opacity=".9"/>
    <path d="M0 330 h60 v-60 h40 v-40 h50 v100 h70 v-80 h60 v80 h80 v-50 h70 v50 h90 v-70 h60 v70 h100 v-40 h60 v40 h90 v-90 h70 v90 h90 v-50 h60 v50 h90 V600 H0z" fill="#E49A8A" opacity=".6"/>
    ${b}
    <rect y="430" width="1200" height="170" fill="#5A5866"/>
    <rect y="430" width="1200" height="16" fill="#8E8B9C"/>
    <g fill="#F7D046">${Array.from({ length: 10 }, (_, i) => `<rect x="${i * 130 + 20}" y="516" width="70" height="8" rx="4"/>`).join('')}</g>
    <g><rect x="160" y="330" width="8" height="100" fill="#3C3F58"/><circle cx="164" cy="326" r="14" fill="#FFE29A"/><rect x="1020" y="330" width="8" height="100" fill="#3C3F58"/><circle cx="1024" cy="326" r="14" fill="#FFE29A"/></g>`;
  },
  space: () => {
    const r = seeded(5);
    return `
    <defs><linearGradient id="g-sp-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B0F2E"/><stop offset=".7" stop-color="#2B1F5E"/><stop offset="1" stop-color="#4A2C83"/></linearGradient>
    <radialGradient id="g-sp-neb" cx=".3" cy=".3" r=".5"><stop offset="0" stop-color="#FF6FAE" stop-opacity=".35"/><stop offset="1" stop-color="#FF6FAE" stop-opacity="0"/></radialGradient>
    <radialGradient id="g-sp-pl" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#FFB86B"/><stop offset="1" stop-color="#D9572B"/></radialGradient></defs>
    <rect width="1200" height="600" fill="url(#g-sp-sky)"/><rect width="1200" height="600" fill="url(#g-sp-neb)"/>
    <g fill="#fff">${Array.from({ length: 90 }, () => `<circle cx="${r() * 1200}" cy="${r() * 420}" r="${r() * 1.8 + .4}" opacity="${r() * .7 + .3}"/>`).join('')}</g>
    <circle cx="960" cy="150" r="80" fill="url(#g-sp-pl)"/><ellipse cx="960" cy="150" rx="130" ry="24" fill="none" stroke="#FFD9A8" stroke-width="8" opacity=".75" transform="rotate(-14 960 150)"/>
    <circle cx="220" cy="120" r="34" fill="#7FD3F7"/><path d="M196 110 q20 -10 40 4 M200 132 q16 6 32 -2" stroke="#4FA8D6" stroke-width="6" fill="none"/>
    <path d="M0 450 Q200 400 450 440 T900 430 T1200 440 V600 H0z" fill="#8D86A8"/>
    <path d="M0 500 Q300 470 620 500 T1200 495 V600 H0z" fill="#A69FC0"/>
    <g fill="#7A7396"><ellipse cx="200" cy="530" rx="50" ry="12"/><ellipse cx="700" cy="560" rx="70" ry="14"/><ellipse cx="1040" cy="520" rx="40" ry="10"/><ellipse cx="460" cy="470" rx="34" ry="8"/></g>`;
  },
  surf: () => `
    <defs><linearGradient id="g-surf-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4FC3F7"/><stop offset="1" stop-color="#D7F4FF"/></linearGradient>
    <linearGradient id="g-surf-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1FB5C9"/><stop offset="1" stop-color="#0E7FA8"/></linearGradient></defs>
    <rect width="1200" height="600" fill="url(#g-surf-sky)"/>
    <circle cx="1000" cy="110" r="60" fill="#FFE27A"/><circle cx="1000" cy="110" r="90" fill="#FFE27A" opacity=".25"/>
    <path d="M0 300 Q300 280 600 300 T1200 295 V470 H0z" fill="url(#g-surf-sea)"/>
    <g class="waves" fill="#7FE3EE" opacity=".75"><path d="M0 330 q50 -18 100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 V350 H0z"/><path d="M0 390 q60 -20 120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 V410 H0z" opacity=".7"/></g>
    <path d="M0 470 Q300 440 640 470 T1200 460 V600 H0z" fill="#F7DFA4"/>
    <path d="M0 520 Q320 500 660 520 T1200 515 V600 H0z" fill="#EFCF86"/>
    <path d="M90 520 Q100 380 150 290" stroke="#8C5A2E" stroke-width="16" fill="none" stroke-linecap="round"/>
    <g fill="#3E9A36"><path d="M150 290 Q90 250 30 290 Q90 270 150 300z"/><path d="M150 290 Q200 230 270 250 Q200 260 152 300z"/><path d="M150 290 Q130 220 170 180 Q150 240 156 296z"/><path d="M150 290 Q220 290 250 340 Q200 300 150 298z"/></g>
    <circle cx="146" cy="300" r="9" fill="#6B4129"/><circle cx="160" cy="304" r="9" fill="#6B4129"/>
    <g fill="#FF8C42" opacity=".9"><path d="M1060 560 l10 -20 10 20z"/><circle cx="980" cy="570" r="8" fill="#FF6FAE"/></g>`,
  escape: () => {
    const r = seeded(31);
    return `
    <defs><linearGradient id="g-esc-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3B2F55"/><stop offset="1" stop-color="#57447A"/></linearGradient>
    <radialGradient id="g-esc-lamp" cx=".5" cy=".1" r=".6"><stop offset="0" stop-color="#FFD98A" stop-opacity=".55"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/></radialGradient>
    <pattern id="p-esc" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M30 8 l6 10 -6 10 -6 -10z" fill="#6A5690" opacity=".5"/></pattern></defs>
    <rect width="1200" height="600" fill="url(#g-esc-wall)"/><rect width="1200" height="440" fill="url(#p-esc)"/>
    <rect width="1200" height="600" fill="url(#g-esc-lamp)"/>
    <path d="M560 0 v40" stroke="#2A2140" stroke-width="4"/><path d="M530 40 h60 l-12 26 h-36z" fill="#E2B53E"/>
    <rect x="820" y="170" width="170" height="270" rx="10" fill="#6B4129"/><rect x="836" y="186" width="138" height="254" rx="6" fill="#7E4E33"/>
    <circle cx="950" cy="320" r="9" fill="#F7C93B"/><rect x="944" y="330" width="12" height="20" rx="3" fill="#3B2412"/>
    <rect x="120" y="180" width="220" height="14" rx="4" fill="#6B4129"/><rect x="120" y="270" width="220" height="14" rx="4" fill="#6B4129"/>
    ${Array.from({ length: 7 }, (_, i) => `<rect x="${130 + i * 28}" y="${130 + r() * 10}" width="22" height="${50 - r() * 10}" rx="3" fill="${['#E8433A', '#5BB8FF', '#F7D046', '#7FD86A', '#FF8CC6'][i % 5]}"/>`).join('')}
    <circle cx="300" cy="240" r="24" fill="#F3E6C8" stroke="#6B4129" stroke-width="6"/><path d="M300 240 v-14 M300 240 l10 6" stroke="#3B2412" stroke-width="4" stroke-linecap="round" class="clock-hand"/>
    <rect x="160" y="226" width="40" height="40" rx="4" fill="#C48A6A"/><circle cx="180" cy="246" r="6" fill="#F7C93B"/>
    <rect y="440" width="1200" height="160" fill="#6B4A32"/>
    ${Array.from({ length: 13 }, (_, i) => `<path d="M${i * 100} 440 v160" stroke="#5A3D28" stroke-width="3"/>`).join('')}
    <path d="M0 440 h1200" stroke="#3B2412" stroke-width="8"/>
    <ellipse cx="600" cy="540" rx="300" ry="40" fill="#8E3A4A" opacity=".55"/>`;
  },
  sports: () => {
    const r = seeded(17);
    return `
    <defs><linearGradient id="g-sp2-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5DB8FF"/><stop offset="1" stop-color="#D6EEFF"/></linearGradient>
    <linearGradient id="g-field" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5FC45A"/><stop offset="1" stop-color="#3E9A3A"/></linearGradient></defs>
    <rect width="1200" height="600" fill="url(#g-sp2-sky)"/>
    <path d="M0 150 Q600 60 1200 150 V340 H0z" fill="#3C3F58"/>
    <g>${Array.from({ length: 220 }, () => `<circle cx="${r() * 1200}" cy="${150 + r() * 180}" r="6" fill="${['#FF6FAE', '#F7D046', '#5BB8FF', '#fff', '#FF8C42', '#7FD86A'][Math.floor(r() * 6)]}" opacity=".85"/>`).join('')}</g>
    <path d="M0 330 h1200 v20 H0z" fill="#E8433A"/><path d="M0 340 h1200" stroke="#fff" stroke-width="3" stroke-dasharray="20 14"/>
    <rect x="80" y="40" width="10" height="120" fill="#8D93B5"/><rect x="40" y="30" width="90" height="26" rx="6" fill="#fff"/>
    <rect x="1110" y="40" width="10" height="120" fill="#8D93B5"/><rect x="1070" y="30" width="90" height="26" rx="6" fill="#fff"/>
    <path d="M0 350 H1200 V600 H0z" fill="url(#g-field)"/>
    ${Array.from({ length: 6 }, (_, i) => `<rect x="${i * 200}" y="350" width="100" height="250" fill="#000" opacity=".05"/>`).join('')}
    <g stroke="#fff" stroke-width="6" fill="none" opacity=".9"><path d="M600 350 V600"/><ellipse cx="600" cy="480" rx="120" ry="50"/><path d="M0 380 H1200"/></g>`;
  }
};
SCENES.golf = () => {
  const r = seeded(29);
  return `
    <defs><linearGradient id="g-gf-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7CC8FF"/><stop offset="1" stop-color="#E4F6FF"/></linearGradient>
    <linearGradient id="g-gf-fair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7ED66A"/><stop offset="1" stop-color="#3F9E3C"/></linearGradient>
    <radialGradient id="g-gf-green" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#9BE88A"/><stop offset="1" stop-color="#5BBE52"/></radialGradient></defs>
    <rect width="1200" height="600" fill="url(#g-gf-sky)"/>
    <circle cx="1010" cy="90" r="46" fill="#FFF3B0"/><circle cx="1010" cy="90" r="70" fill="#FFF3B0" opacity=".25"/>
    <path d="M0 290 Q200 220 420 270 Q640 210 860 260 Q1040 220 1200 260 V400 H0z" fill="#6BB85E"/>
    ${Array.from({ length: 14 }, (_, i) => { const x = i * 92 + r() * 40, h = 60 + r() * 50; return `<rect x="${x + 14}" y="${300 - h * .3}" width="10" height="${h * .5}" fill="#6B4A2A"/><circle cx="${x + 19}" cy="${300 - h * .45}" r="${26 + r() * 14}" fill="#2F7A33"/><circle cx="${x + 10}" cy="${300 - h * .4}" r="${18 + r() * 8}" fill="#3E9440"/>`; }).join('')}
    <path d="M0 340 Q600 300 1200 340 V600 H0z" fill="url(#g-gf-fair)"/>
    ${Array.from({ length: 8 }, (_, i) => `<path d="M${i * 160 - 40} 600 L${i * 160 + 40} 330 L${i * 160 + 120} 330 L${i * 160 + 40} 600z" fill="#fff" opacity=".06"/>`).join('')}
    <ellipse cx="820" cy="420" rx="230" ry="62" fill="url(#g-gf-green)"/>
    <ellipse cx="420" cy="470" rx="140" ry="36" fill="#F2E2A8"/><ellipse cx="420" cy="466" rx="120" ry="26" fill="#F8EDC2"/>
    <ellipse cx="1080" cy="500" rx="150" ry="40" fill="#3FA6D8"/><path d="M960 500 q30 -8 60 0 M1060 510 q30 -8 60 0" stroke="#fff" stroke-width="4" fill="none" opacity=".7"/>
    <ellipse cx="860" cy="425" rx="14" ry="6" fill="#1E3A12"/><rect x="858" y="300" width="5" height="126" fill="#EEE"/><path d="M863 302 l64 20 l-64 22z" fill="#E8433A"/>`;
};
function sceneSVG(biome, cls = '') {
  return `<svg class="scene ${cls}" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${SCENES[biome]()}</svg>`;
}
