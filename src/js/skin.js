// 그림을 바꾸는 곳이에요. assets/art/ 에 그림을 넣고 아래 주소를 적으면 기본 그림 대신 보여요.
// 예) camp: 'assets/art/camp.webp'   권장 크기: 가로 1200 × 세로 900 (가운데에 중요한 것을 두세요)
export const ART = {
  // 구석기: camp, river, night, plain, snow, fire
  // 신석기: village, forest, kiln, field, river, snow, night, fire
  // 그 뒤 시대: dolmen(고인돌), town(초가 마을), wall(성), market(장터), port(포구), sea(바다), room(방 안), school(배움터), temple(절), street(근대 거리)
  // 공통: soul(되돌아보는 길), title(첫 화면)
  // 시대마다 다른 그림을 쓰려면 'paleo.river', 'neo.river'처럼 적어요.
};

const PALETTES = {
  camp: ['#2b3d52', '#c96f3b', '#3c4a3f', '#26302a'], river: ['#9fc3cf', '#e9ddc0', '#5f7f78', '#33524f'],
  night: ['#0c1526', '#22314f', '#1a2838', '#0f1a26'], plain: ['#b9ced6', '#efe3c4', '#8f9a68', '#5d6b43'],
  snow: ['#8fa6b8', '#dfe8ee', '#c3d2dc', '#eef4f7'], fire: ['#1d1a26', '#7a3420', '#33262a', '#1c1619'],
  village: ['#a9cfd0', '#f0e2bd', '#7c9a5e', '#55703f'], forest: ['#c7a45c', '#eed9a0', '#8a5a2c', '#5a3c20'],
  kiln: ['#d2a071', '#f1dcb4', '#a86f48', '#6d4530'], field: ['#a8d0dc', '#f3e7b4', '#c0a04a', '#8b7431'],
  dolmen: ['#a9b9c4', '#e9dcc0', '#8b9a74', '#66764f'], town: ['#aecbd3', '#f2e4c2', '#86a06a', '#6b7f48'],
  wall: ['#8fb0c4', '#ead9bb', '#7d8f6b', '#5b6a4a'], market: ['#b7cdd2', '#f4e0b5', '#a08d63', '#8a7347'],
  port: ['#8db7cb', '#e8e0c6', '#6f9095', '#3c6070'], room: ['#3a2a20', '#7a5434', '#5b3f28', '#3b2818'],
  sea: ['#86b8d2', '#f0e4c4', '#5f94a8', '#4b7d92'],
  school: ['#b3c9cf', '#efe2c0', '#93a176', '#75683f'], temple: ['#9db7c4', '#eddcb6', '#6f8a68', '#4c6448'],
  street: ['#9fb2c0', '#e6d6bd', '#8c8a86', '#6a645c'],
  sky: ['#8fb4d8', '#f3e3c8', '#8aa588', '#6f8a63'],
  soul: ['#191433', '#4b3a86', '#2d2358', '#1a1438'], title: ['#0d1a2b', '#8c4a2f', '#22303a', '#121d25'],
};
const hut = (x, y, k, c) => `<path d="M${x - 46 * k} ${y}Q${x} ${y - 82 * k} ${x + 46 * k} ${y}z" fill="${c}"/><path d="M${x - 9 * k} ${y}q${9 * k} ${-34 * k} ${18 * k} 0z" fill="#1a1410"/>`;
const tent = (x, y, k, c) => `<path d="M${x - 44 * k} ${y}L${x} ${y - 74 * k}L${x + 44 * k} ${y}z" fill="${c}"/><path d="M${x} ${y - 74 * k}l${-7 * k} ${-14 * k}M${x} ${y - 74 * k}l${8 * k} ${-13 * k}" stroke="${c}" stroke-width="4"/><path d="M${x - 10 * k} ${y}L${x} ${y - 40 * k}L${x + 10 * k} ${y}z" fill="#1a1410"/>`;
const flame = (x, y, k) => `<circle cx="${x}" cy="${y - 10 * k}" r="${46 * k}" fill="#f2a13c" opacity=".22"/><path d="M${x} ${y - 40 * k}q${18 * k} ${20 * k} ${12 * k} ${34 * k}q${-12 * k} ${10 * k} ${-24 * k} 0q${-4 * k} ${-14 * k} ${12 * k} ${-34 * k}z" fill="#f0742c"/><path d="M${x} ${y - 22 * k}q${9 * k} ${12 * k} ${4 * k} ${19 * k}h${-9 * k}q${-3 * k} ${-8 * k} ${5 * k} ${-19 * k}z" fill="#ffd66b"/>`;
const person = (x, y, k, c = '#1a1f24') => `<circle cx="${x}" cy="${y - 44 * k}" r="${8 * k}" fill="${c}"/><path d="M${x - 11 * k} ${y}l${3 * k} ${-34 * k}q${8 * k} ${-6 * k} ${16 * k} 0l${3 * k} ${34 * k}z" fill="${c}"/>`;
const tree = (x, y, k, c) => `<path d="M${x - 20 * k} ${y - 14 * k}L${x} ${y - 76 * k}L${x + 20 * k} ${y - 14 * k}z" fill="${c}"/><path d="M${x} ${y}v${-16 * k}" stroke="#3a2a1c" stroke-width="${6 * k}"/>`;
const stars = (n) => Array.from({ length: n }, (_, i) => `<circle cx="${(i * 97) % 480}" cy="${(i * 53) % 130 + 8}" r="${i % 3 ? 1.2 : 2}" fill="#fff" opacity=".8"/>`).join('');
const jar = (x, y, k) => `<path d="M${x - 22 * k} ${y - 48 * k}h${44 * k}q${2 * k} ${30 * k} ${-22 * k} ${50 * k}q${-24 * k} ${-20 * k} ${-22 * k} ${-50 * k}z" fill="#8d4f2f"/><path d="M${x - 18 * k} ${y - 38 * k}l${9 * k} ${8 * k}l${9 * k} ${-8 * k}l${9 * k} ${8 * k}l${9 * k} ${-8 * k}M${x - 16 * k} ${y - 26 * k}l${8 * k} ${8 * k}l${8 * k} ${-8 * k}l${8 * k} ${8 * k}l${8 * k} ${-8 * k}" fill="none" stroke="#e8b98d" stroke-width="2"/>`;
const water = '<path d="M0 214q120-14 240 0t240 0v86H0z" fill="#3f7486"/><path d="M30 240q30-6 60 0M200 256q36-6 72 0M350 236q30-6 60 0" stroke="#a9ced6" stroke-width="3" fill="none"/>';
const thatch = (x, y, k, c) => `<path d="M${x - 40 * k} ${y}v${-30 * k}h${80 * k}v${30 * k}z" fill="#d9c39a"/><path d="M${x - 54 * k} ${y - 26 * k}q${54 * k} ${-52 * k} ${108 * k} 0z" fill="${c}"/><path d="M${x - 9 * k} ${y}v${-20 * k}h${18 * k}v${20 * k}z" fill="#4a3522"/>`;
const tile = (x, y, k, c = '#39434a') => `<path d="M${x - 46 * k} ${y}v${-34 * k}h${92 * k}v${34 * k}z" fill="#e6dcc4"/><path d="M${x - 66 * k} ${y - 30 * k}q${20 * k} ${-4 * k} ${30 * k} ${-26 * k}h${72 * k}q${10 * k} ${22 * k} ${30 * k} ${26 * k}z" fill="${c}"/><path d="M${x - 30 * k} ${y}v${-30 * k}M${x} ${y}v${-30 * k}M${x + 30 * k} ${y}v${-30 * k}" stroke="#7c3b2a" stroke-width="${5 * k}"/>`;
const boat = (x, y, k) => `<path d="M${x - 50 * k} ${y}q${50 * k} ${34 * k} ${100 * k} 0z" fill="#5d4128"/><path d="M${x} ${y}v${-70 * k}" stroke="#4a3522" stroke-width="${4 * k}"/><path d="M${x + 3 * k} ${y - 68 * k}l${40 * k} ${12 * k}v${36 * k}l${-40 * k} ${10 * k}z" fill="#d8b987"/>`;
const EARLY = { paleo: tent, neo: hut, bronze: hut, gojo: hut };
const home = (era) => EARLY[era] ?? thatch;

const PROPS = {
  camp: () => tent(120, 236, 1.1, '#8a6a4c') + tent(372, 228, .85, '#75583f') + flame(246, 256, 1) + person(206, 262, .9) + person(292, 262, .8),
  river: (e) => water + home(e)(96, 210, .8, '#7c5f45') + person(322, 214, .8),
  night: (e) => stars(30) + home(e)(110, 246, 1, '#2c2620') + flame(262, 262, .8) + person(306, 266, .9, '#0b1016'),
  plain: () => person(90, 250, .8) + person(126, 256, .7) + `<g transform="translate(330 196)" fill="#5a4028"><path d="M0 24q30-14 58 0l4 34h-8l-6-20H18l-5 20H5z"/><path d="M56 26l12-26 14 4-12 26z"/><path d="M76 2l6-18M78 2l12-14M82-8l8-2" stroke="#5a4028" stroke-width="3"/></g>`,
  snow: (e) => home(e)(120, 244, 1, '#6f7f8c') + tree(330, 236, 1, '#5e7480') + tree(380, 244, 1.2, '#54697a') + Array.from({ length: 46 }, (_, i) => `<circle cx="${(i * 71) % 480}" cy="${(i * 43) % 290}" r="${1.5 + (i % 3)}" fill="#fff"/>`).join(''),
  fire: (e) => home(e)(104, 236, 1, '#4a372b') + flame(244, 262, 1.7) + person(176, 270, .9, '#0f0c0e') + person(316, 270, .9, '#0f0c0e') + person(352, 266, .75, '#0f0c0e'),
  village: (e) => hut(96, 224, 1, '#8c6b45') + hut(214, 214, .8, '#7d5f3c') + hut(372, 230, 1.15, '#94724b') + person(286, 254, .8) + (e === 'neo' ? jar(244, 268, .6) : ''),
  forest: () => tree(70, 238, 1.4, '#7b5a24') + tree(150, 228, 1.1, '#93692a') + tree(390, 238, 1.5, '#6e4f20') + person(250, 258, .8) + '<ellipse cx="286" cy="256" rx="18" ry="8" fill="#3b2817"/>',
  kiln: () => flame(250, 262, 1.2) + jar(140, 262, 1.1) + jar(352, 264, 1.3) + person(196, 266, .9),
  field: () => Array.from({ length: 22 }, (_, i) => `<path d="M${18 + i * 21} 282q4-26 ${i % 2 ? 9 : -5}-46" stroke="#6b5a1f" stroke-width="3" fill="none"/><ellipse cx="${(i % 2 ? 27 : 13) + i * 21}" cy="234" rx="4" ry="10" fill="#d9a92f"/>`).join('') + hut(400, 206, .6, '#8c6b45') + person(214, 246, .8),
  dolmen: () => '<path d="M150 250v-62l18-4v66zM300 250v-66l18 4v62z" fill="#77706a"/><path d="M112 190l22-34 206-8 28 32-14 14-226 8z" fill="#8f877f"/>' + person(396, 262, .9) + person(84, 262, .8),
  town: (e) => home(e)(100, 236, 1.1, '#b08d4c') + home(e)(236, 222, .8, '#a4823f') + home(e)(382, 240, 1.2, '#b8954f') + person(298, 262, .85) + tree(30, 238, .9, '#5c7a45'),
  wall: () => '<path d="M0 252v-70h24v-14h24v14h40v-14h24v14h40v-14h24v14h128v-14h24v14h40v-14h24v14h40v-14h24v14h24v70z" fill="#8c877c"/><path d="M204 252v-44q36-34 72 0v44z" fill="#2d2a26"/>' + tile(240, 170, .9) + person(150, 280, .8) + person(330, 282, .85),
  market: (e) => [70, 200, 330].map((x, i) => `<path d="M${x} 250v-54h92v54" fill="none" stroke="#5d4128" stroke-width="5"/><path d="M${x - 12} 200l14-26h88l14 26z" fill="${['#b5533c', '#d8b25a', '#5f7f78'][i]}"/><path d="M${x + 6} 250v-20h80v20z" fill="#8a6a3f"/>`).join('') + person(182, 276, .9) + person(300, 280, .95) + person(420, 276, .85),
  port: () => water + boat(130, 226, 1.1) + boat(340, 244, .9) + person(440, 214, .8),
  sea: () => water + '<circle cx="386" cy="74" r="26" fill="#fbeec4"/><path d="M0 214q80-40 150-6z" fill="#55786a"/><path d="M120 96q10-10 18 0q8-10 18 0M196 70q8-8 14 0q6-8 14 0" fill="none" stroke="#3a4a52" stroke-width="3"/>' + boat(280, 238, 1.2),
  room: () => '<path d="M0 0h480v300H0z" fill="#5b3f28"/><path d="M40 40h180v150H40z" fill="#efe2c4"/><path d="M85 40v150M130 40v150M175 40v150M40 90h180M40 140h180" stroke="#7b5836" stroke-width="4"/><path d="M0 232h480v68H0z" fill="#caa268"/><path d="M280 236h130v10H280z" fill="#4a3018"/>' + flame(360, 236, .7) + person(230, 286, 1.1),
  school: () => tile(130, 226, 1.2) + person(280, 262, .7) + person(320, 266, .7) + person(362, 262, .7) + person(420, 258, .95) + tree(26, 238, 1, '#5c7a45'),
  temple: () => tile(120, 226, 1.3, '#334a44') + '<path d="M326 252h70v-10h-70zM336 242v-26h50v26zM322 216h78l-10-10h-58zM342 206v-22h38v22zM328 184h66l-10-9h-46zM348 175v-18h26v18zM336 157h50l-12-12h-26zM359 145v-24h4v24z" fill="#a8a196"/>' + person(250, 262, .85),
  street: () => tile(80, 224, 1) + '<path d="M170 232v-92h96v92zM290 232v-70h80v70z" fill="#a4604a"/><path d="M184 156h16v22h-16zM210 156h16v22h-16zM236 156h16v22h-16zM184 192h16v22h-16zM210 192h16v22h-16zM236 192h16v22h-16zM304 176h16v22h-16zM334 176h16v22h-16z" fill="#efe2c4"/><path d="M0 60h480M400 232V40" stroke="#2b2b2b" stroke-width="3"/><path d="M0 268h480" stroke="#4d4842" stroke-width="4"/>' + person(300, 264, .9) + person(420, 268, .9),
  // 하늘에서 내려다본 마을
  sky: (e) => '<path d="M0 0h480v300H0z" fill="#7f9b6d"/><path d="M0 60q120 40 220 10t260 30v-100H0z" fill="#6b8a60"/><path d="M300 0q-60 90 10 150t-40 150h60q60-90-10-150t50-150z" fill="#6fa3b8"/><path d="M40 190l90-18 20 60-96 20zM140 170l70-14 18 58-68 16z" fill="#c9b765"/><path d="M52 204l86-17M58 222l84-17M150 184l66-13M156 202l64-13" stroke="#a08f45" stroke-width="3"/><path d="M0 268q160-46 250-20" fill="none" stroke="#d8c79c" stroke-width="7"/>'
    + [[96, 128, .5], [150, 112, .45], [206, 134, .5], [392, 150, .5], [432, 178, .45], [404, 214, .5]].map(([x, y, k]) => home(e)(x, y, k, '#b08d4c')).join('')
    + person(250, 238, .32) + person(264, 240, .28) + person(238, 246, .28)
    + '<g fill="#fff"><path d="M-20 60q30-44 74-18q40-30 70 8q36 0 30 26H-20z" opacity=".9"/><path d="M330 40q20-30 56-14q34-20 54 10q40-4 50 24H330z" opacity=".85"/><path d="M-10 300q20-40 70-28q40-20 66 28zM350 300q30-44 74-24q40-10 60 24z" opacity=".75"/></g>',
  soul: () => stars(40) + '<path d="M180 300q-60-50 40-80t20-70q60 30 10 66t70 84z" fill="#a99be8" opacity=".55"/>' + person(250, 226, .8, '#f3effe'),
  title: () => stars(34) + '<circle cx="380" cy="62" r="24" fill="#f4e3b8"/>' + tent(110, 246, 1, '#5b4636') + hut(372, 250, 1.1, '#6b5137') + flame(240, 264, 1.1) + person(200, 268, .85, '#0b1016') + person(284, 268, .85, '#0b1016'),
};

export function art(scene, era, alt = '') {
  const src = ART[`${era}.${scene}`] ?? ART[scene];
  if (src) return `<img src="${src}" alt="${alt}">`;
  const [a, b, c, d] = PALETTES[scene];
  const id = `sky-${scene}`;
  return `<svg viewBox="0 0 480 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="480" height="300" fill="url(#${id})"/><path d="M0 180l80-62 66 44 92-84 98 92 62-40 82 56v114H0z" fill="${c}" opacity=".75"/><path d="M0 216q120-28 240-8t240-6v98H0z" fill="${d}"/>${PROPS[scene](era)}</svg>`;
}
