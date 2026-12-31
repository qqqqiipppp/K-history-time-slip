// 새 그림이 없는 장면에 나오는 임시 그림이에요. 새 그림을 넣는 법은 assets/images/README.md에 있어요.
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

// ── 하늘에서 내려다본 마을: 시대마다 땅과 물, 집의 모습이 달라요 ──
const land = (c, hill) => `<path d="M0 0h480v300H0z" fill="${c}"/><path d="M0 60q120 40 220 10t260 30v-100H0z" fill="${hill}"/>`;
const stream = (c = '#6fa3b8') => `<path d="M300 0q-60 90 10 150t-40 150h60q60-90-10-150t50-150z" fill="${c}"/>`;
const coast = '<path d="M0 196q110-26 200 6t280-26v124H0z" fill="#4f8ba3"/><path d="M0 196q110-26 200 6t280-26" fill="none" stroke="#e6d6a8" stroke-width="7"/><path d="M90 246q14-6 28 0M230 262q14-6 28 0M330 232q14-6 28 0" stroke="#b9d9e2" stroke-width="3" fill="none"/>';
const plot = (x, y, c = '#c9b765', line = '#a08f45') => `<path d="M${x} ${y}l84-16 18 50-90 17z" fill="${c}"/><path d="M${x + 5} ${y + 13}l84-16M${x + 9} ${y + 27}l84-16" stroke="${line}" stroke-width="3"/>`;
const road = (d, w = 8) => `<path d="${d}" fill="none" stroke="#d8c79c" stroke-width="${w}"/>`;
const all = (draw, list, c) => list.map(([x, y, k = .5]) => draw(x, y, k, c)).join('');
const folks = (x, y) => person(x, y, .34) + person(x + 15, y + 3, .29) + person(x - 13, y + 5, .29);
const ring = (cx, cy, rx, ry, c = '#a39a88', gate = '#5b5148') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${c}" stroke-width="13"/><ellipse cx="${cx}" cy="${cy - 4}" rx="${rx}" ry="${ry}" fill="none" stroke="#e4dac2" stroke-width="4" stroke-dasharray="8 6"/><path d="M${cx - 13} ${cy + ry + 9}v-20q13-14 26 0v20z" fill="${gate}"/>`;
const tower = (x, y, n, w = 30) => Array.from({ length: n }, (_, i) => { const q = w * (1 - (i * .62) / n); const t = y - i * 11; return `<path d="M${x - q * .6} ${t}v-9h${q * 1.2}v9z" fill="#b5533c"/><path d="M${x - q} ${t - 7}l${q * .3}-6h${q * 1.4}l${q * .3} 6z" fill="#39434a"/>`; }).join('') + `<path d="M${x} ${y - n * 11 - 2}v-14" stroke="#39434a" stroke-width="3"/>`;
const stone = (x, y, k) => `<path d="M${x - 12 * k} ${y}v${-14 * k}h${5 * k}v${14 * k}zM${x + 8 * k} ${y}v${-14 * k}h${5 * k}v${14 * k}z" fill="#77706a"/><path d="M${x - 22 * k} ${y - 13 * k}l${6 * k} ${-9 * k}h${34 * k}l${5 * k} ${9 * k}z" fill="#a39b92"/>`;
const deer = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0 0q9-6 18 0v9h-3v-5h-10v5h-3zM17 0l5-9 5 2-5 9z" fill="#6b4a2f"/></g>`;
const brick = (x, y, w, t) => `<path d="M${x} ${y}v${-t}h${w}v${t}z" fill="#a4604a"/><path d="M${x - 3} ${y - t}l6-8h${w - 6}l6 8z" fill="#4d4842"/><path d="M${x + 6} ${y - t + 8}h${w - 12}M${x + 6} ${y - t + 20}h${w - 12}" stroke="#efe2c4" stroke-width="6" stroke-dasharray="6 6"/>`;
const steam = (x, y) => `<path d="M${x - 50} ${y}h104l-12 20h-78z" fill="#33393d"/><path d="M${x - 28} ${y}v-14h54v14z" fill="#efe2c4"/><path d="M${x - 6} ${y - 14}v-24h13v24z" fill="#a5303a"/><path d="M${x} ${y - 42}q-20-12-4-20q-26-10-34-2" fill="none" stroke="#6b6b6b" stroke-width="8" stroke-linecap="round" opacity=".6"/>`;
const rail = (d) => `<path d="${d}" fill="none" stroke="#5b4a3a" stroke-width="14" stroke-dasharray="4 7"/><path d="${d}" fill="none" stroke="#2f3438" stroke-width="3" transform="translate(0 -4)"/><path d="${d}" fill="none" stroke="#2f3438" stroke-width="3" transform="translate(0 4)"/>`;
const VIEW = {
  // 막집 몇 채와 사슴 떼. 밭도 길도 없어요
  paleo: () => land('#9a9a6b', '#7f8a66') + stream('#7fb0c4') + all(tree, [[60, 120, .5], [84, 112, .42], [400, 120, .5], [430, 132, .45], [380, 236, .5]], '#4f6b4a') + all(tent, [[150, 190, .5], [204, 206, .44], [124, 226, .42]], '#8a6a4c') + flame(172, 228, .38) + folks(198, 238) + deer(376, 178) + deer(404, 188) + deer(384, 200) + deer(420, 172),
  // 강가의 움집과 작은 밭, 통나무배
  neo: () => land('#86a06b', '#6b8a60') + stream() + plot(56, 212, '#a98a55', '#7f6338') + all(hut, [[90, 150, .5], [148, 132, .45], [206, 152, .5], [196, 196, .42], [398, 160, .45]], '#8c6b45') + all(tree, [[48, 116, .5], [440, 200, .55], [418, 214, .45]], '#4c7350') + '<path d="M292 210q18 10 40 2l-6 9h-28z" fill="#5d4128"/>' + jar(170, 240, .28) + jar(188, 242, .24) + folks(216, 244),
  // 도랑과 울타리로 두른 마을, 고인돌, 넓은 논
  bronze: () => land('#8aa266', '#6b8a60') + '<ellipse cx="160" cy="158" rx="126" ry="58" fill="#9c8a5e"/><ellipse cx="160" cy="158" rx="126" ry="58" fill="none" stroke="#5f8fa0" stroke-width="10"/><ellipse cx="160" cy="156" rx="112" ry="48" fill="none" stroke="#6b4a2a" stroke-width="7" stroke-dasharray="4 4"/>' + all(hut, [[104, 156, .46], [156, 142, .5], [212, 158, .46], [138, 188, .44], [190, 192, .42]], '#94724b') + plot(300, 150) + plot(330, 210) + plot(210, 240) + stone(360, 116, 1.1) + stone(408, 126, .9) + folks(286, 226),
  // 높은 성벽 안의 마을과 쇠 다루는 불
  gojo: () => land('#93956a', '#737d5e') + stream() + '<ellipse cx="160" cy="166" rx="120" ry="60" fill="#a8996c"/>' + ring(160, 166, 120, 60, '#8b7a55') + all(thatch, [[100, 160, .42], [212, 162, .42], [128, 194, .4]], '#a4823f') + thatch(158, 154, .6, '#8a6a3a') + flame(196, 200, .36) + all(thatch, [[396, 170, .45], [430, 200, .42]], '#a4823f') + plot(358, 214) + folks(160, 262),
  // 서라벌: 아홉 층 탑과 첨성대, 바둑판 같은 길과 기와집
  three: () => land('#8aa46c', '#668760') + road('M30 176H450M30 226H450') + road('M130 130V290M330 120V290') + '<g fill="#7fa060"><path d="M352 134q30-46 60 0zM398 142q24-36 48 0z"/></g>' + all(tile, [[78, 166, .4], [182, 168, .4], [80, 216, .42], [386, 216, .42], [386, 168, .36]], '#39434a') + all(thatch, [[186, 216, .42], [292, 268, .42], [180, 270, .42]], '#b08d4c') + tower(254, 212, 9, 34) + '<path d="M296 214q4-22 2-36h16q-2 14 2 36z" fill="#a39b92"/><path d="M294 178h20v-5h-20z" fill="#8f877f"/>' + folks(236, 250),
  // 남쪽 바다의 섬과 큰 무역선
  ns: () => land('#7f9f6d', '#668760') + coast + '<path d="M330 236q40-34 88 0z" fill="#6f8f5e"/>' + ring(120, 142, 74, 34, '#8b7a55') + all(tile, [[98, 142, .36], [144, 146, .36]], '#39434a') + all(thatch, [[232, 166, .44], [288, 158, .42], [412, 150, .44]], '#b08d4c') + boat(120, 250, .7) + boat(236, 262, .85) + boat(320, 250, .5) + folks(210, 192),
  // 벽란도: 나루에 가득한 외국 배
  goryeo1: () => land('#8ba46d', '#6b8a60') + coast + '<path d="M150 190h16v44h-16zM262 200h16v42h-16z" fill="#8a6238"/>' + all(tile, [[96, 150, .5], [196, 152, .52], [302, 158, .5], [398, 146, .46]], '#4a6b5e') + all(thatch, [[148, 120, .4], [254, 124, .4], [348, 118, .4]], '#b08d4c') + boat(112, 236, .7) + boat(210, 256, .8) + boat(320, 238, .75) + boat(400, 222, .55) + folks(226, 190),
  // 가마 연기가 오르는 산골과 청자
  goryeo2: () => land('#7d9b67', '#54774f') + stream() + all(tree, [[46, 116, .6], [76, 108, .5], [408, 118, .6], [440, 128, .5], [376, 112, .46]], '#3f6545') + '<path d="M96 214q6-22 26-18q8-22 28-16q10-20 32-14q16-4 20 16l-6 26z" fill="#a4604a"/><path d="M96 214h104" stroke="#5b3a2a" stroke-width="5"/><path d="M196 160q-16-18 0-30q16-14 0-30" fill="none" stroke="#efeae0" stroke-width="9" stroke-linecap="round" opacity=".75"/>' + all(thatch, [[74, 170, .45], [134, 148, .42], [224, 226, .45], [400, 176, .46], [432, 214, .44]], '#b08d4c') + '<g fill="#7fb09a" stroke="#4d7f6c" stroke-width="2"><path d="M118 252q-9-14 0-22h8q9 8 0 22zM142 254q-9-14 0-22h8q9 8 0 22zM166 252q-9-14 0-22h8q9 8 0 22z"/></g>' + folks(244, 258),
  // 바다로 둘러싸인 강화섬과 성벽
  goryeo3: () => '<path d="M0 0h480v300H0z" fill="#4f8ba3"/><path d="M0 60q70 24 130 0t120-14q40-14 60-46H0z" fill="#7a9168"/><path d="M70 176q20-84 160-78t190 60q20 76-90 96t-200-10q-66-14-60-68z" fill="#8aa46c" stroke="#e6d6a8" stroke-width="7"/>' + ring(240, 176, 104, 46) + tile(240, 172, .56) + all(tile, [[186, 182, .34], [296, 184, .34]], '#39434a') + all(thatch, [[116, 180, .4], [380, 196, .4], [150, 226, .38]], '#b08d4c') + boat(60, 248, .55) + boat(420, 256, .6) + boat(300, 82, .42) + folks(270, 244),
  // 새 도읍 한양: 산을 따라 두른 성벽과 궁궐, 큰길
  joseon0: () => land('#8fa66f', '#5f7f5a') + '<path d="M150 96l44-60 34 44 40-56 62 72z" fill="#55744f"/>' + '<ellipse cx="240" cy="166" rx="186" ry="82" fill="#a9ab78"/>' + ring(240, 166, 186, 82) + road('M240 140V232', 16) + road('M80 190H400', 10) + tile(240, 134, .8) + tile(176, 142, .4) + tile(304, 142, .4) + all(tile, [[122, 182, .38], [362, 182, .38], [190, 180, .34]], '#39434a') + all(thatch, [[126, 220, .36], [184, 226, .36], [300, 226, .36], [348, 216, .36], [294, 180, .34]], '#b08d4c') + folks(242, 218),
  // 강릉: 바닷가 솔숲과 서당, 기와집 한 채
  joseon1: () => land('#8ba86b', '#5f8257') + '<path d="M360 0q-34 90 6 160t-20 140h134v-300z" fill="#4f8ba3"/><path d="M360 0q-34 90 6 160t-20 140" fill="none" stroke="#e6d6a8" stroke-width="8"/>' + all(tree, [[318, 116, .6], [332, 160, .6], [336, 206, .55], [322, 246, .6]], '#3f6545') + plot(44, 206) + plot(150, 222) + tile(126, 160, .74) + '<path d="M70 176h112" stroke="#b9ab8c" stroke-width="7"/>' + all(thatch, [[226, 150, .46], [270, 176, .44], [218, 198, .42]], '#b08d4c') + boat(420, 170, .5) + folks(150, 200),
  // 거제 바닷가: 고기잡이배와 길가의 솥, 등불
  imjin: () => land('#7f9b6d', '#5f8257') + coast + '<path d="M20 240q30-28 70 0zM392 252q34-34 80 0z" fill="#5f8257"/>' + all(thatch, [[84, 150, .5], [146, 132, .44], [206, 158, .5], [384, 158, .5], [430, 138, .44]], '#b08d4c') + plot(238, 116) + flame(276, 184, .34) + boat(150, 244, .55) + boat(250, 262, .6) + boat(342, 248, .5) + '<path d="M66 190h50M76 180v14M106 180v14" stroke="#6b4a2a" stroke-width="3"/>' + folks(302, 192),
  // 수원 화성: 벽돌 성벽과 문, 알록달록한 장터
  joseon2: () => land('#8aa46c', '#668760') + '<ellipse cx="236" cy="172" rx="166" ry="76" fill="#b3a878"/>' + ring(236, 172, 166, 76, '#8c877c') + tile(236, 106, .5) + tile(236, 236, .46) + tile(74, 178, .34) + tile(400, 178, .34) + road('M236 116V226', 12) + road('M90 178H384', 12) + all(thatch, [[132, 156, .4], [180, 146, .38], [292, 148, .4], [342, 160, .4], [150, 214, .38], [324, 214, .38]], '#b08d4c') + ['#b5533c', '#d8b25a', '#5f7f78', '#b5533c'].map((c, i) => `<path d="M${178 + i * 32} 194l5-13h16l5 13z" fill="${c}"/><path d="M${181 + i * 32} 194v10M${201 + i * 32} 194v10" stroke="#5d4128" stroke-width="3"/>`).join('') + plot(396, 226) + folks(206, 222),
  // 제물포: 증기선과 벽돌 건물, 전봇대
  open: () => land('#8b9f6f', '#6b8a60') + coast + brick(66, 164, 54, 40) + brick(136, 168, 44, 32) + all(thatch, [[232, 152, .46], [290, 164, .44], [350, 146, .46], [410, 152, .42]], '#b08d4c') + '<path d="M40 100h400M60 100v26M170 100v26M280 100v26M390 100v26" stroke="#3b3129" stroke-width="3"/><path d="M196 186h16v40h-16z" fill="#8a6238"/>' + steam(306, 232) + boat(110, 250, .55) + boat(180, 266, .5) + folks(236, 194),
  // 한성: 궁궐과 벽돌집 사이로 전차가 다녀요
  empire: () => land('#9aa079', '#5f7f5a') + '<path d="M150 90l50-52 36 38 46-48 58 62z" fill="#55744f"/>' + tile(236, 134, .74) + road('M20 200H460', 26) + rail('M20 200H460') + '<path d="M196 200v-28h74v28z" fill="#a5303a"/><path d="M204 188h58" stroke="#efe2c4" stroke-width="10" stroke-dasharray="9 5"/><path d="M233 172v-14" stroke="#33393d" stroke-width="3"/><path d="M20 156h440M60 156v38M150 156v38M330 156v38M420 156v38" stroke="#3b3129" stroke-width="3"/>' + brick(84, 150, 52, 44) + brick(346, 150, 52, 44) + all(tile, [[82, 250, .44], [170, 256, .44], [330, 252, .44]], '#39434a') + all(thatch, [[250, 260, .42], [404, 252, .42]], '#b08d4c') + folks(290, 224),
  // 영산강 마을: 넓은 들을 가로지르는 강과 기찻길
  colony: () => land('#8faa68', '#6b8a60') + '<path d="M0 224q120-46 240-10t240-34v44q-130 50-240 24t-240 24z" fill="#6fa3b8"/>' + plot(40, 128) + plot(142, 118) + plot(330, 122) + rail('M0 108q240-30 480 6') + '<path d="M196 88h34v-14h22v14h26v-9h26v24H196z" fill="#2f3438"/><path d="M214 72q-20-16 4-26" fill="none" stroke="#8b8b8b" stroke-width="8" stroke-linecap="round" opacity=".6"/>' + all(thatch, [[252, 176, .5], [308, 184, .46], [100, 196, .44], [420, 184, .46]], '#b08d4c') + brick(182, 192, 40, 26) + boat(140, 246, .4) + all(tree, [[346, 280, .5], [220, 288, .5]], '#4c7350') + folks(282, 268),
};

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
  sky: (e) => VIEW[e]()
    + '<g fill="#fff"><path d="M-20 60q30-44 74-18q40-30 70 8q36 0 30 26H-20z" opacity=".9"/><path d="M330 40q20-30 56-14q34-20 54 10q40-4 50 24H330z" opacity=".85"/><path d="M-10 300q20-40 70-28q40-20 66 28zM350 300q30-44 74-24q40-10 60 24z" opacity=".75"/></g>',
  soul: () => stars(40) + '<path d="M180 300q-60-50 40-80t20-70q60 30 10 66t70 84z" fill="#a99be8" opacity=".55"/>' + person(250, 226, .8, '#f3effe'),
  title: () => stars(34) + '<circle cx="380" cy="62" r="24" fill="#f4e3b8"/>' + tent(110, 246, 1, '#5b4636') + hut(372, 250, 1.1, '#6b5137') + flame(240, 264, 1.1) + person(200, 268, .85, '#0b1016') + person(284, 268, .85, '#0b1016'),
};

export function art(scene, era) {
  const [a, b, c, d] = PALETTES[scene];
  const id = `sky-${scene}`;
  return `<svg viewBox="${scene === 'sky' ? '0 0 480 300' : '0 116 480 170'}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="480" height="300" fill="url(#${id})"/><path d="M0 180l80-62 66 44 92-84 98 92 62-40 82 56v114H0z" fill="${c}" opacity=".75"/><path d="M0 216q120-28 240-8t240-6v98H0z" fill="${d}"/>${PROPS[scene](era)}</svg>`;
}

// 캐릭터 그림이 아직 없을 때 나오는 임시 얼굴 (가로세로 12칸). #머리 o살 .눈 =옷
const FACES = {
  f: ['   ######   ', '  ########  ', ' ########## ', ' ##oooooo## ', ' ##oooooo## ', ' ##o.oo.o## ', ' ##oooooo## ', ' ###oooo### ', ' ## oooo ## ', '  ========  ', ' ========== ', ' ========== '],
  m: ['    ####    ', '   ######   ', '  ########  ', '  ##oooo##  ', '  #oooooo#  ', '  oo.oo.oo  ', '  oooooooo  ', '   oooooo   ', '    oooo    ', '  ========  ', ' ========== ', ' ========== '],
};
export function faceArt(gender, age) {
  const color = { '#': age >= 50 ? '#b9b4aa' : '#2b211c', o: '#e7b88c', '.': '#2b211c', '=': gender === 'f' ? '#b8694b' : '#3f7486' };
  return `<svg viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">${FACES[gender].flatMap((row, y) => [...row].map((k, x) => (color[k] ? `<path d="M${x} ${y}h1v1h-1z" fill="${color[k]}"/>` : ''))).join('')}</svg>`;
}
// 돌아보기에 쓰는 상태 그림
const ICONS = {
  health: '<path d="M24 41C10 31 5 24 5 16.5a9.5 9.5 0 0 1 19-2.5a9.5 9.5 0 0 1 19 2.5C43 24 38 31 24 41z" fill="#c8553d"/><path d="M11 17a5 5 0 0 1 5-5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>',
  morale: '<path d="M24 4c3 8 13 13 13 25a13 13 0 0 1-26 0c0-6 3-9 5-13c1 4 3 5 4 5c2-5 1-11 4-17z" fill="#dd8a2e"/><path d="M24 24c2 4 6 6 6 11a6 6 0 0 1-12 0c0-5 4-7 6-11z" fill="#f7d774"/>',
  trust: '<circle cx="15" cy="13" r="7" fill="#e0b48c"/><path d="M3 42c0-13 4-19 12-19s11 6 11 19z" fill="#3f7486"/><circle cx="34" cy="16" r="6" fill="#d3a078"/><path d="M24 42c0-11 3-17 10-17s11 6 11 17z" fill="#7f9b5e"/><path d="M17 33q7 5 15 0" fill="none" stroke="#e0b48c" stroke-width="5" stroke-linecap="round"/>',
  food: '<path d="M9 24C10 12 17 7 24 7s14 5 15 17z" fill="#fffdf4" stroke="#b9ab8c" stroke-width="2"/><path d="M17 15l3 2M26 12l3 2M24 19l3 1M32 18l2 2" stroke="#b9ab8c" stroke-width="2" stroke-linecap="round"/><path d="M4 23h40c0 10-6 17-13 18H17C10 40 4 33 4 23z" fill="#8d4f2f"/>',
  wealth: '<path d="M17 13C6 21 4 29 6 36c1 5 6 6 18 6s17-1 18-6c2-7 0-15-11-23z" fill="#b98f56"/><path d="M17 13q-3-5-5-8q6 3 12 0q6 3 12 0q-2 3-5 8z" fill="#cfa86d"/><path d="M15 14h18" stroke="#8c3434" stroke-width="4" stroke-linecap="round"/><path d="M24 23l6 7-6 7-6-7z" fill="#f7d774"/>',
  skill: '<path d="M21 19l6 3-9 21q-4 1-6-3z" fill="#a4703f"/><path d="M12 6l25 11q5 3 6 9l-6-2-2 4L9 16z" fill="#6c7a82"/><path d="M12 6l-3 10 6 3 3-10z" fill="#4c585f"/>',
};
export const icon = (k) => `<svg class="icon" viewBox="0 0 48 48" aria-hidden="true">${ICONS[k]}</svg>`;
