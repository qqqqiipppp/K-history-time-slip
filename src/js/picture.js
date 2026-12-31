// 장면 그림 자리. 그림을 불러와 바꾸고, 움직이는 효과를 그 위에 겹쳐요.
import { FILES, INFO } from './image-list.js';
import { imageOf } from './images.js';
import { EFFECTS } from './effects.js';
import { art } from './skin.js';

export { FILES };
export const url = (name) => `assets/images/${name}.webp`;
const box = document.querySelector('#pic'); const shot = box.querySelector('.shot'); const button = box.querySelector('#pause');
let now = null; // 지금 보여 주는 그림. 늦게 온 앞 장면의 그림이 끼어들지 않게 견줘요
let stop = () => {};
let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;

function effects(list) { // 그림과 같은 자리에 겹치는 투명한 판
  stop(); stop = () => {};
  button.hidden = !list;
  if (!list) return;
  const cv = document.createElement('canvas'); cv.width = 960; cv.height = 320; cv.style.objectPosition = shot.firstChild.style.objectPosition;
  shot.append(cv);
  const c = cv.getContext('2d'); let time = 0; let timer;
  const draw = () => { c.clearRect(0, 0, 960, 320); for (const [name, ...at] of list) EFFECTS[name](c, time, ...at); };
  const tick = () => { if (!document.hidden) { time += 0.1; draw(); } timer = setTimeout(tick, 100); };
  const play = () => {
    clearTimeout(timer); draw(); if (!paused) tick();
    button.textContent = paused ? '▶' : 'Ⅱ'; button.setAttribute('aria-label', paused ? '그림 움직이기' : '그림 멈추기');
  };
  button.onclick = () => { paused = !paused; play(); };
  stop = () => clearTimeout(timer);
  play();
}
export function setPicture(where) { // null이면 그림 자리를 접어요
  box.hidden = !where;
  const name = where && imageOf(where, FILES);
  const key = where && (name ?? `${where.era}.${where.scene}`);
  if (key === now) return;
  now = key; effects(null);
  if (!where) { shot.replaceChildren(); return; }
  box.classList.toggle('sky', !name && where.scene === 'sky');
  const simple = () => { shot.innerHTML = art(where.scene, where.era); };
  if (!name) return simple();
  const im = new Image(); const info = INFO[name] ?? {};
  im.alt = info.alt ?? ''; im.style.objectPosition = info.focus ?? '';
  im.onload = () => { if (now === key) { shot.replaceChildren(im); effects(info.effects); } };
  im.onerror = () => { if (now === key) simple(); };
  shot.replaceChildren(); im.src = url(name);
}
const asked = new Set();
export function preload(places) { // 다음에 나올 그림을 미리 받아 둬요
  for (const name of places.map((p) => imageOf(p, FILES))) if (name && !asked.has(name)) { asked.add(name); new Image().src = url(name); }
}
