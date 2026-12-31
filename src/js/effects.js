// 그림 위에 겹치는 움직임. 그림 크기(960×320) 안의 자리를 받아요. c: 그릴 판, t: 흐른 시간(초)
const dot = (c, color, x, y, w, h) => { c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), w, h); };
const range = (n) => Array.from({ length: n }, (_, i) => i);
export const EFFECTS = {
  light: (c, t, x, y, w, h) => range(11).forEach((i) => dot(c, i % 2 ? '#fff4a4' : '#ffce77', x + ((i * 97 + t * 20) % w) + Math.sin(t + i) * 9, y + ((i * 37 + t * 13) % h), 4, 2)),
  birds: (c, t, x, y) => range(3).forEach((i) => { // x에서 오른쪽 306칸까지 날아다녀요
    const bx = x + 306 - ((t * 21 + i * 18) % 306); const by = y + Math.sin(t + i) * 6 + i * 5; const flap = Math.sin(6 * t + i) > 0 ? -2 : 1;
    dot(c, '#30415b', bx, by, 4, 2); dot(c, '#30415b', bx - 4, by + flap, 4, 2); dot(c, '#30415b', bx + 4, by + flap, 4, 2);
  }),
  shine: (c, t, x, y) => range(3).forEach((i) => { const sy = y - ((t * 25 + i * 12) % 36); dot(c, '#fff1ad', x + i * 12, sy, 2, 6); dot(c, '#fff1ad', x + i * 12 - 2, sy + 2, 6, 2); }),
  sleep: (c, t, x, y) => range(2).forEach((i) => { const up = (t * 16 + i * 30) % 60; c.fillStyle = '#fff6d8'; c.font = 'bold 18px monospace'; c.fillText('z', x + up / 3, y - up); }),
};
