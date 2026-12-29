// 마을과 사람 그림. 그림은 모두 여기서 그려요.
const LOOK = {
  yeon: { top: '#e9e2cf', bottom: '#5f7a78', hair: 'jjok', skirt: true, trim: '#8c4a3c' },
  bok: { top: '#e6ddc6', bottom: '#cfc3a6', hair: 'sangtu', trim: '#7b6a4c', beard: true },
  keun: { top: '#b9a783', bottom: '#d8ccb0', hair: 'band', trim: '#6d5b3e', wide: true },
  dal: { top: '#d9c08a', bottom: '#7d4c44', hair: 'jjok', skirt: true, trim: '#59413a' },
  bau: { top: '#c9d0c4', bottom: '#d6cab0', hair: 'sangtu', trim: '#4f6660' },
  dalKid: { top: '#d9c08a', bottom: '#7d4c44', hair: 'braid', skirt: true, trim: '#59413a', kid: true },
  bauKid: { top: '#c9d0c4', bottom: '#d6cab0', hair: 'braid', trim: '#4f6660', kid: true },
  deok: { top: '#ddd3bd', bottom: '#a5987c', hair: 'braid', trim: '#6a7a52', kid: true },
  deokBig: { top: '#cdbf9f', bottom: '#b8ab8c', hair: 'band', trim: '#6a7a52' },
  sun: { top: '#c3ab93', bottom: '#d9ccb2', hair: 'sangtu', trim: '#684c3d', beard: true, wide: true },
  mother: { top: '#ddd6c6', bottom: '#8b8470', hair: 'jjok', skirt: true, trim: '#6a7a52' },
};
const SKIN = '#e3b88f', SKIN2 = '#cf9f76', HAIR = '#2a211d';

function head(k, mood) {
  const mouth = { sad: 'M-4 -92q4 -4 8 0', smile: 'M-5 -94q5 5 10 0', calm: 'M-3 -93h6' }[mood];
  const hair = {
    jjok: `<path d="M-12.500 -99q-3-22 12.500-22t12.500 22q-2-13-12.500-18q-10.500 5-12.500 18z" fill="${HAIR}"/><path d="M0 -121v4" stroke="${SKIN2}" stroke-width="1"/>`,
    sangtu: `<path d="M-12 -103q-1-17 12-17t12 17q-4-8-12-8t-12 8z" fill="${HAIR}"/><path d="M-4 -118q-1-10 4-10t4 10z" fill="${HAIR}"/><path d="M-12 -106q12-6 24 0" stroke="#4a3d35" stroke-width="2.4" fill="none"/>`,
    band: `<path d="M-12 -103q-1-18 12-18t12 18q-4-9-12-9t-12 9z" fill="${HAIR}"/><path d="M-4 -119q-1-8 4-8t4 8z" fill="${HAIR}"/><path d="M-12 -109q12-5 24 0v4q-12-5-24 0z" fill="#efe8d8"/><path d="M11 -107l8 4-6 1z" fill="#efe8d8"/>`,
    braid: `<path d="M-12 -102q-1-19 12-19t12 19q-5-10-12-12q-7 2-12 12z" fill="${HAIR}"/><path d="M-10 -100q-8 14-5 30l4 0q-2-14 4-27z" fill="${HAIR}"/><path d="M-16 -72l3 9 4-9z" fill="#94463b"/>`,
  }[k.hair];
  const back = k.hair === 'jjok' ? `<path d="M8 -87h9" stroke="#c2a85e" stroke-width="2.200" stroke-linecap="round"/><ellipse cx="0" cy="-88" rx="9.500" ry="6" fill="${HAIR}"/>` : '';
  return `${back}<path d="M-4.5 -88h9v9h-9z" fill="${SKIN2}"/><ellipse cx="-12" cy="-100" rx="2.4" ry="3.6" fill="${SKIN2}"/><ellipse cx="12" cy="-100" rx="2.4" ry="3.6" fill="${SKIN2}"/>
  <path d="M-12 -106q0-12 12-12t12 12q0 9-3 14q-4 7-9 7t-9-7q-3-5-3-14z" fill="${SKIN}"/>
  <path d="M-8 -104q3-2.6 6-.4M2 -104.400q3-2.200 6 .4" stroke="${HAIR}" stroke-width="1.300" fill="none"/>
  <g class="eyes"><ellipse cx="-5" cy="-100.500" rx="1.500" ry="2" fill="#231a16"/><ellipse cx="5" cy="-100.500" rx="1.500" ry="2" fill="#231a16"/></g>
  <path d="M0 -100q1.800 3.400-.8 4" stroke="${SKIN2}" stroke-width="1.300" fill="none"/><path d="${mouth}" stroke="#7d3f33" stroke-width="1.600" fill="none" stroke-linecap="round"/>
  ${k.beard ? `<path d="M-6 -90q6 9 12 0q-1 9-6 11q-5-2-6-11z" fill="${HAIR}" opacity=".78"/>` : ''}${hair}`;
}
// act: idle, hoe(괭이질), carry(지게), water(물동이), build(기둥 나르기)
export function person(who, { x = 0, y = 0, s = 1, act = 'idle', mood = 'calm', flip = false, delay = 0 } = {}) {
  const k = LOOK[who], w = k.wide ? 3 : 0, z = s * (k.kid ? 0.72 : 1);
  const arm = (side, rot) => `<g transform="translate(${side * (12 + w)} -76) rotate(${rot})"><path d="M-5 -2q5-4 10 0l1 24q-6 4-12 0z" fill="${k.top}" stroke="#0000001f"/><circle cx="0" cy="25" r="3.600" fill="${SKIN}"/></g>`;
  const legs = k.skirt ? `<path d="M-13 -58q13-5 26 0q9 22 11 50q-24 9-48 0q2-28 11-50z" fill="${k.bottom}"/><path d="M-6 -52q-5 22-6 44M4 -54q3 24 4 46M12 -50q5 20 6 40" stroke="#00000024" stroke-width="1.500" fill="none"/><path d="M-12 -5q5-3 10 0v4h-11zM3 -5q5-3 10 0l1 4H3z" fill="#c9b27c"/>`
    : `<path d="M-${12 + w} -54h${24 + 2 * w}l2 30q-2 8-3 17h-9l-3-26-3 26h-9q-1-9-3-17z" fill="${k.bottom}"/><path d="M-12 -18l9 1v10l-8 0zM3 -17l9-1-1 11-8 0z" fill="#efe8d6"/><path d="M-14 -7h12v5h-13zM2 -7h12l1 5H2z" fill="#b99b5e"/>`;
  const body = `<path d="M-${13 + w} -76q${13 + w}-9 ${26 + 2 * w} 0l1 26q-${14 + w} 5-${28 + 2 * w} 0z" fill="${k.top}"/><path d="M-6 -81l7 17M6 -81l-9 17" stroke="#fbf7ea" stroke-width="3.200" fill="none"/><path d="M-2 -65q-5 8-4 17M-1 -65q4 6 3 13" stroke="${k.trim}" stroke-width="2.400" fill="none"/>`;
  const tool = {
    hoe: `<g class="hoe"><path d="M8 -58L46 -96" stroke="#7a5a36" stroke-width="3.400"/><path d="M43 -99l14 8-5 6-12-8z" fill="#5b5f61"/>${arm(1, -118)}${arm(0.2, -108)}</g>`,
    carry: `<g><path d="M-14 -40L-26 -112M-22 -40l-14-60" stroke="#7a5a36" stroke-width="3.400"/><path d="M-56 -112q20-12 36 0l3 26h-40z" fill="#9b968a"/><path d="M-54 -100h34M-40 -114v14M-30 -100v12M-46 -100v13" stroke="#6f6b61" stroke-width="1.500"/></g>`,
    water: '<path d="M-13 -122q-5-20 0-24h26q5 4 0 24q-13 5-26 0z" fill="#8a5f41"/><ellipse cx="0" cy="-146" rx="13" ry="3.500" fill="#a9ced6"/>',
    build: '<path d="M-50 -88L52 -80l0 9L-50 -79z" fill="#94693d"/><path d="M-50 -88v9" stroke="#caa06a" stroke-width="3"/>',
  }[act] ?? '';
  const arms = act === 'hoe' ? '' : act === 'water' ? arm(-1, 165) + arm(1, -165) : act === 'build' ? arm(-1, 120) + arm(1, -120) : act === 'carry' ? arm(-1, 14) + arm(1, -40) : arm(-1, 8) + arm(1, -8);
  return `<g transform="translate(${x} ${y}) scale(${flip ? -z : z} ${z})"><ellipse cx="0" cy="0" rx="20" ry="4.500" fill="#00000030"/><g class="bob ${act}" style="animation-delay:-${delay}s">${act === 'carry' ? tool : ''}${legs}${body}${act === 'carry' ? '' : ''}${head(k, mood)}${arms}${act === 'carry' ? '' : tool}</g></g>`;
}
export const face = (who, mood = 'smile') => `<svg class="face" viewBox="-24 -134 48 66" aria-hidden="true">${person(who, { mood, s: LOOK[who].kid ? 1 / 0.72 : 1 })}</svg>`;

function house(x, y, k, { roof = '#b89455', wall = '#d8c39b', lit = false, gone = false, smoke = true, jars = 0, inn = false, bare = false } = {}) {
  if (bare) return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-62 2h124v8H-62z" fill="#a39a88"/><path d="M-50 2v-46M-14 2v-30M50 2v-48M20 2v-14" stroke="#8a6238" stroke-width="7"/><path d="M-56 -44h62" stroke="#8a6238" stroke-width="7"/><path d="M-30 8q20-12 44 0z" fill="#b89455"/></g>`;
  const win = lit ? '#ffdf8e' : gone ? '#4e463b' : '#efe4c8';
  return `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="0" cy="8" rx="82" ry="10" fill="#00000026"/><path d="M-66 0h132l5 9H-71z" fill="#9f9788"/><path d="M-60 0v-42H60V0z" fill="${wall}"/><path d="M60 0v-42l12-5v43z" fill="#b59f77"/>
  <path d="M-60 -42v42M-22 -42v42M20 -42v42M60 -42v42" stroke="#77552f" stroke-width="4.500"/>
  <path d="M-52 -34h22v34h-22z" fill="${win}"/><path d="M-41 -34v34M-52 -23h22M-52 -12h22" stroke="#77552f" stroke-width="1.600"/><path d="M-16 -8h32v8h-32z" fill="#8d673c"/><path d="M-16 -36h32v28h-32z" fill="#4d3825"/><path d="M27 -32h26v17H27z" fill="${win}"/><path d="M36 -32v17M45 -32v17M27 -24h26" stroke="#77552f" stroke-width="1.600"/>
  <path d="M-84 -34q8-14 24-33q56-28 118-1q18 17 27 32q-4 6-10 4q-74-10-150 2q-7 1-9-4z" fill="${roof}"/><path d="M-84 -34q-1 5 9 4q76-12 150-2q8 1 10-4q-84-14-169 2z" fill="#00000033"/><path d="M-62 -58q60-18 124 0M-73 -46q74-16 147 0M-36 -78l-10 36M2 -84v38M40 -78l10 36" stroke="#8a6c38" stroke-width="1.700" fill="none" opacity=".75"/>
  ${gone ? '<path d="M-10 -80q14 26 40 8l-6-8z" fill="#3a332a"/><path d="M-70 8q4-22 1-30M-60 8q0-18 6-26M-6 8q-2-18-8-24M4 8q3-20 9-28M58 8q0-24 7-32M68 8q3-14 9-20" stroke="#6d7a45" stroke-width="3" fill="none"/>' : ''}
  <path d="M76 6v-44h13v44z" fill="#8f8677"/>${smoke && !gone ? '<g class="smoke" fill="#e9e6df"><circle cx="83" cy="-48" r="6"/><circle cx="87" cy="-62" r="8"/><circle cx="82" cy="-80" r="10"/></g>' : ''}
  ${jars ? '<path d="M-98 8q-9-12-3-23h18q6 11-3 23z" fill="#7b4a30"/><path d="M-102 -16h20v-4h-20z" fill="#96613f"/><path d="M-118 9q-6-9-2-16h13q4 8-2 16z" fill="#8d5a3b"/>' : ''}
  ${inn ? '<path d="M-18 14h62v6h-62zM-12 20v9M38 20v9" fill="#8d673c" stroke="#6b4a29" stroke-width="3"/><ellipse cx="0" cy="12" rx="7" ry="3" fill="#e9e2d2"/><ellipse cx="24" cy="12" rx="7" ry="3" fill="#e9e2d2"/><path d="M96 10v-74" stroke="#77552f" stroke-width="3"/><path d="M89 -62q7-10 14 0v26q-7 5-14 0z" fill="#c4553b"/>' : ''}</g>`;
}
function wall(p) {
  const seg = 16, w = 800 / seg; let out = '';
  for (let i = 0; i < seg; i++) {
    const x = i * w, order = Math.abs(i - 7.5) / 8, done = p > order;
    const y = 196 + Math.sin(i / 2.4) * 5;
    if (i === 7 || i === 8) continue;
    if (!done) { out += `<path d="M${x} ${y + 26}h${w}v10h-${w}z" fill="#a8916a"/>${i % 3 === 0 ? `<path d="M${x + 6} ${y + 30}l8-12h14l8 12z" fill="#958f82"/>` : `<path d="M${x + 24} ${y + 30}v-24" stroke="#7a5a36" stroke-width="2"/><path d="M${x + 24} ${y + 6}l13 4-13 5z" fill="#b5533c"/>`}`; continue; }
    out += `<path d="M${x} ${y}h${w + 1}v34h-${w + 1}z" fill="#99938599"/><path d="M${x} ${y}h${w + 1}v34h-${w + 1}z" fill="#9a9384"/><path d="M${x} ${y + 12}h${w}M${x} ${y + 23}h${w}M${x + 12} ${y}v12M${x + 34} ${y}v12M${x + 22} ${y + 12}v11M${x + 42} ${y + 23}v11M${x + 9} ${y + 23}v11" stroke="#777063" stroke-width="1.300"/><path d="M${x + 2} ${y}v-9h19v9zM${x + 27} ${y}v-9h19v9z" fill="#857868"/>`;
  }
  const gate = p < 0.3 ? '<path d="M352 232v-20h30v20zM418 232v-20h30v20z" fill="#8f897b"/><path d="M344 212l20-50M456 212l-20-50M352 190h96" stroke="#7a5a36" stroke-width="4"/>'
    : `<path d="M344 234v-52h112v52z" fill="#928b7d"/><path d="M344 199h112M344 216h112M362 182v17M438 182v17" stroke="#777063" stroke-width="1.400"/><path d="M380 234v-24q20-24 40 0v24z" fill="#30281f"/>${p < 0.5 ? '<path d="M352 182v-44M448 182v-44M400 182v-48M344 160h112M344 138h112" stroke="#7a5a36" stroke-width="4"/>'
      : '<path d="M356 182v-20h88v20z" fill="#7b3f30"/><path d="M372 182v-20M388 182v-20M412 182v-20M428 182v-20" stroke="#3f5e54" stroke-width="4"/><path d="M334 164q16-3 24-14h84q8 11 24 14-66-7-132 0z" fill="#3b4347"/><path d="M364 150v-13h72v13z" fill="#7b3f30"/><path d="M342 139q18-4 26-19h64q8 15 26 19-58-7-116 0z" fill="#3b4347"/><path d="M368 120h64" stroke="#e8e2d2" stroke-width="3"/><path d="M386 165h28v10h-28z" fill="#1f2426"/>'}`;
  return out + gate;
}
const plot = (pts, fill) => `<path d="M${pts}z" fill="${fill}"/>`;
function field(dry, well, half) {
  let s = plot('70 446L352 436L372 540L22 552', dry ? '#b99a69' : '#8d6b43');
  for (let i = 0; i < 9; i++) { const x = 88 + i * 31, x2 = 44 + i * 40; s += `<path d="M${x} ${446 - i}L${x2} ${551 - i}" stroke="${dry ? '#98784b' : '#6f5231'}" stroke-width="4"/>`; if (half && i > 3) continue;
    for (let j = 0; j < 4; j++) { const t = (j + 0.5) / 4, px = x + 14 + (x2 - x + 4) * t, py = 448 - i + 100 * t, h = 8 + j * 3; s += dry && (i + j) % 3 ? `<path d="M${px} ${py}q5-5 9 1" stroke="#8a7a3f" stroke-width="2" fill="none"/>` : `<path class="sway" style="animation-delay:-${(i * 7 + j * 3) % 5 / 2}s" d="M${px} ${py}q-2-${h} -6-${h}M${px} ${py}v-${h + 3}M${px} ${py}q2-${h} 6-${h}" stroke="${dry ? '#8d9150' : '#6c8a43'}" stroke-width="2.600" fill="none"/>`; } }
  if (dry) s += '<path d="M120 480l22 9 8 18M250 470l-14 16 10 14M180 520l20-8" stroke="#7d6038" stroke-width="2" fill="none"/>';
  if (half) s += '<path d="M214 441L206 546" stroke="#5d4128" stroke-width="3" stroke-dasharray="10 7"/><path d="M212 500v-30h34v16h-34" fill="#e8dcc0" stroke="#5d4128" stroke-width="2"/><path d="M219 475h20M219 480h14" stroke="#40362c" stroke-width="1.600"/>';
  if (well) s += '<ellipse cx="318" cy="456" rx="23" ry="9" fill="#8e8778"/><path d="M295 456v12q23 14 46 0v-12z" fill="#7b7466"/><ellipse cx="318" cy="456" rx="16" ry="5.500" fill="#2f4a50"/><path d="M300 452v-34M336 452v-34M296 419h44M318 419v24" stroke="#6b4a29" stroke-width="3.400"/>';
  return s;
}
function water(turnNo, mine, dry) {
  if (turnNo < 2) return plot('486 436L772 440L796 546L468 540', '#a99a74') + '<path d="M530 470q8-8 16 0M640 500q10-9 20 0M720 466q8-8 16 0M590 520q9-7 18 0" stroke="#7d7450" stroke-width="3" fill="none"/><path d="M690 512q-4-12 6-16q14 0 14 14zM556 494q-2-9 7-11q11 1 9 12z" fill="#8f897b"/>';
  const lake = turnNo === 2 ? '<ellipse cx="686" cy="372" rx="104" ry="30" fill="#9c7a4c"/><ellipse cx="686" cy="376" rx="84" ry="21" fill="#7f6039"/><path d="M600 372l24-20 16 8zM742 392l26-14 10 12z" fill="#b08c59"/>'
    : `<ellipse cx="686" cy="372" rx="106" ry="31" fill="#8c8a62"/><ellipse cx="686" cy="372" rx="${dry ? 70 : 96}" ry="${dry ? 16 : 25}" fill="#6d9aa3"/><path class="ripple" d="M640 368q14-5 28 0M690 378q16-5 32 0M664 360q10-4 20 0" stroke="#d5e7e8" stroke-width="2" fill="none"/>`;
  let p = plot('486 436L772 440L796 546L468 540', turnNo === 2 ? '#a48357' : dry ? '#8f9169' : '#7ea2a0');
  p += '<path d="M630 438l4 105M478 486L784 490" stroke="#8a7249" stroke-width="5"/>';
  if (turnNo > 2) for (let i = 0; i < 26; i++) { const x = 500 + (i % 9) * 32 + (i % 2) * 7, y = 462 + Math.floor(i / 9) * 32; if (!mine || !dry || i % 4) p += `<path class="sway" style="animation-delay:-${i % 5 / 2}s" d="M${x} ${y}q-1-10-5-13M${x} ${y}v-15M${x} ${y}q1-10 5-13" stroke="${dry ? '#a3a05a' : '#4f7d46'}" stroke-width="2.300" fill="none"/>`; }
  return lake + p;
}
const ox = (x, y, small) => `<g class="bob idle" transform="translate(${x} ${y}) scale(${small ? 0.6 : 1})"><path d="M-34 -40q34-10 62 0l3 14q-3 12-8 12v14h-7v-14h-32v14h-7V-14q-9-6-11-26z" fill="#a9713c"/><path d="M26 -42q12-10 22 0l4 13q-3 8-12 7l-14-8z" fill="#b67d45"/><path d="M30 -47q-4-9 3-12M42 -47q6-7 2-12" stroke="#e6dcc4" stroke-width="3" fill="none"/><circle cx="40" cy="-34" r="1.900" fill="#231a16"/><path class="tail" d="M-34 -38q-9 9-6 22" stroke="#8a5a2c" stroke-width="3" fill="none"/></g>`;
const SPOT = { field: [96, 512, 214], site: [306, 252, 178], move: [570, 292], water: [386, 424], dig: [614, 402, 120], newpaddy: [512, 528, 236], paddy: [512, 528, 236], thatch: [470, 380], market: [372, 306, 64], ditch: [650, 436] };
export const PIN = { field: [204, 484], site: [400, 150], move: [640, 168], water: [330, 292], dig: [714, 340], newpaddy: [630, 492], paddy: [630, 492], thatch: [520, 190], market: [400, 186], ditch: [706, 330] };
const ACT = { field: 'hoe', site: 'carry', move: 'build', water: 'water', dig: 'carry', newpaddy: 'hoe', paddy: 'hoe', thatch: 'build', market: 'carry', ditch: 'hoe' };

export function village(s, workers, view) {
  const t = s.turn, winter = ['winter'].includes(s.phase), dry = t === 1 || (t === 4 && !['end', 'tie', 'truth'].includes(s.phase)), kids = t < 4;
  const p = [0.15, 0.45, 0.62, 1, 1][t];
  const sky = winter ? ['#7f93a3', '#cfd8dc'] : dry ? ['#c4a977', '#f0dcae'] : t === 3 ? ['#93b3bf', '#f2dfb8'] : ['#93b9c6', '#eee5c6'];
  const ground = winter ? '#d9dedc' : dry ? '#b7a56d' : '#8da06a';
  const people = workers.map((w, i) => { const at = s.at[w]; if (!at || s.phase !== 'place') return person(w, { x: 88 + i * 44, y: 424 + (i % 2) * 8, s: 0.62, delay: i * 0.7, mood: winter ? 'sad' : 'calm' });
    const same = workers.filter((v) => s.at[v] === at).indexOf(w), [x, y, gap = 0] = SPOT[at]; return person(w, { x: x + same * gap, y, s: 0.66, act: ACT[at], delay: same * 0.6 + i * 0.2, flip: same % 2 === 1 }); }).join('');
  return `<svg viewBox="0 ${view.y} 800 ${view.h}" role="img" aria-label="성벽 아래 세 집이 있는 수원 마을"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>
  <rect y="${Math.min(0, view.y)}" width="800" height="${300 - Math.min(0, view.y)}" fill="url(#sky)"/>${dry && !winter ? '<circle cx="668" cy="62" r="30" fill="#f6e6b0"/><circle class="glare" cx="668" cy="62" r="46" fill="#f6e6b0" opacity=".3"/>' : '<g class="cloud" fill="#fff" opacity=".6"><path d="M90 70q10-22 34-14q18-16 36 2q26-2 24 16H84q-6-2 6-4z"/><path d="M560 48q10-16 28-9q18-11 30 4q18 0 16 12h-82q-2-5 8-7z"/></g>'}
  <path d="M0 200q70-96 170-92q80 2 130 70q60 20 110 0q90-60 190-30q110-40 200 40v70H0z" fill="${winter ? '#a9b5b5' : '#7f9170'}"/><path d="M40 170q14-26 28 0M96 140q14-28 28 0M160 134q12-24 24 0M700 176q14-26 28 0M640 160q12-22 24 0M750 190q12-24 26 0" fill="${winter ? '#8f9d9b' : '#657a58'}"/>
  <path d="M0 226q200-14 400 0t400 0v334H0z" fill="${ground}"/><path d="M372 232h56q6 90 32 150 24 70 30 178H372q8-130-8-190-6-70 8-138z" fill="${winter ? '#c8c5b9' : '#c9b183'}"/>
  <g data-tap="wall">${wall(p)}</g>${water(t, s.paddy, dry)}${field(dry || winter, s.well && t > 3, s.half)}
  ${t === 0 ? `<g data-tap="sun">${house(610, 278, 0.72, { roof: '#ab8a50' })}</g>` + person('sun', { x: 690, y: 300, s: 0.55, mood: 'sad' }) : `<g data-tap="sun">${house(556, 328, 0.74, { roof: s.trust.sun >= 3 ? '#c39c58' : '#a68a58', inn: true })}</g>` + person('sun', { x: 484, y: 348, s: 0.5, mood: winter || dry ? 'calm' : 'smile' })}
  <g data-tap="deok">${house(276, 318, 0.6, { roof: '#9d8350', wall: '#c9b48c', gone: s.deokGone, smoke: !(winter && t === 1) })}</g>${s.deokGone ? '' : person(kids ? 'deok' : 'deokBig', { x: 344, y: 346, s: 0.52, mood: dry || winter ? 'sad' : 'smile', delay: 1.3 })}
  ${t === 4 ? '<path d="M340 262v-26h44v26M430 268v-26h40v26" stroke="#6b4a29" stroke-width="3" fill="none"/><path d="M334 238l6-12h40l8 12zM424 244l6-12h38l6 12z" fill="#b8a27a"/><path d="M342 262v-8h40v8zM432 268v-8h36v8z" fill="#8a6a3f"/>' : ''}
  <g data-tap="home">${house(140, 366, 0.95, { lit: true, jars: 1 })}</g>${s.calf ? `<g data-tap="ox">${ox(268, 410, t < 4)}</g>` : ''}
  ${kids ? person('dalKid', { x: 226, y: 398, s: 0.6, mood: 'smile', delay: 0.4 }) + person('bauKid', { x: 252, y: 408, s: 0.6, delay: 0.9 }) : ''}
  ${t && s.log.some((l) => l.id === 'move') ? '<g data-tap="dog" class="dog" transform="translate(44 424)"><path d="M-14 -14q14-6 26 0l8-9 6 3-2 9-7 3-1 8h-4v-8h-18v8h-4v-9q-8-6-10-12z" fill="#e6d3a8"/><circle cx="20" cy="-17" r="1.400" fill="#231a16"/></g>' : ''}
  ${people}${winter ? Array.from({ length: 34 }, (_, i) => `<circle class="snow" style="animation-delay:-${(i * 1.7) % 7}s" cx="${(i * 71 + 13) % 800}" cy="-10" r="${2 + (i % 3)}" fill="#fff"/>`).join('') : ''}</svg>`;
}
