// 그림을 바꾸는 곳이에요. assets/art/ 에 그림을 넣고 아래 주소를 적으면 기본 그림 대신 보여요.
// 예) camp: 'assets/art/camp.webp'   권장 크기: 가로 1200 × 세로 900 (가운데에 중요한 것을 두세요)
export const ART = {
  // 구석기: camp, river, night, plain, snow, fire
  // 신석기: village, forest, kiln, field, river, snow, night, fire
  // 공통: soul(되돌아보는 길), title(첫 화면)
  // 시대마다 다른 그림을 쓰려면 'paleo.river', 'neo.river'처럼 적어요.
};

const PALETTES = {
  camp: ['#2b3d52', '#c96f3b', '#3c4a3f', '#26302a'], river: ['#9fc3cf', '#e9ddc0', '#5f7f78', '#33524f'],
  night: ['#0c1526', '#22314f', '#1a2838', '#0f1a26'], plain: ['#b9ced6', '#efe3c4', '#8f9a68', '#5d6b43'],
  snow: ['#8fa6b8', '#dfe8ee', '#c3d2dc', '#eef4f7'], fire: ['#1d1a26', '#7a3420', '#33262a', '#1c1619'],
  village: ['#a9cfd0', '#f0e2bd', '#7c9a5e', '#55703f'], forest: ['#c7a45c', '#eed9a0', '#8a5a2c', '#5a3c20'],
  kiln: ['#d2a071', '#f1dcb4', '#a86f48', '#6d4530'], field: ['#a8d0dc', '#f3e7b4', '#c0a04a', '#8b7431'],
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
const home = (era) => (era === 'neo' ? hut : tent);

const PROPS = {
  camp: () => tent(120, 236, 1.1, '#8a6a4c') + tent(372, 228, .85, '#75583f') + flame(246, 256, 1) + person(206, 262, .9) + person(292, 262, .8),
  river: (e) => water + home(e)(96, 210, .8, '#7c5f45') + person(322, 214, .8),
  night: (e) => stars(30) + home(e)(110, 246, 1, '#2c2620') + flame(262, 262, .8) + person(306, 266, .9, '#0b1016'),
  plain: () => person(90, 250, .8) + person(126, 256, .7) + `<g transform="translate(330 196)" fill="#5a4028"><path d="M0 24q30-14 58 0l4 34h-8l-6-20H18l-5 20H5z"/><path d="M56 26l12-26 14 4-12 26z"/><path d="M76 2l6-18M78 2l12-14M82-8l8-2" stroke="#5a4028" stroke-width="3"/></g>`,
  snow: (e) => home(e)(120, 244, 1, '#6f7f8c') + tree(330, 236, 1, '#5e7480') + tree(380, 244, 1.2, '#54697a') + Array.from({ length: 46 }, (_, i) => `<circle cx="${(i * 71) % 480}" cy="${(i * 43) % 290}" r="${1.5 + (i % 3)}" fill="#fff"/>`).join(''),
  fire: (e) => home(e)(104, 236, 1, '#4a372b') + flame(244, 262, 1.7) + person(176, 270, .9, '#0f0c0e') + person(316, 270, .9, '#0f0c0e') + person(352, 266, .75, '#0f0c0e'),
  village: () => hut(96, 224, 1, '#8c6b45') + hut(214, 214, .8, '#7d5f3c') + hut(372, 230, 1.15, '#94724b') + person(286, 254, .8) + jar(244, 268, .6),
  forest: () => tree(70, 238, 1.4, '#7b5a24') + tree(150, 228, 1.1, '#93692a') + tree(390, 238, 1.5, '#6e4f20') + person(250, 258, .8) + '<ellipse cx="286" cy="256" rx="18" ry="8" fill="#3b2817"/>',
  kiln: () => flame(250, 262, 1.2) + jar(140, 262, 1.1) + jar(352, 264, 1.3) + person(196, 266, .9),
  field: () => Array.from({ length: 22 }, (_, i) => `<path d="M${18 + i * 21} 282q4-26 ${i % 2 ? 9 : -5}-46" stroke="#6b5a1f" stroke-width="3" fill="none"/><ellipse cx="${(i % 2 ? 27 : 13) + i * 21}" cy="234" rx="4" ry="10" fill="#d9a92f"/>`).join('') + hut(400, 206, .6, '#8c6b45') + person(214, 246, .8),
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
