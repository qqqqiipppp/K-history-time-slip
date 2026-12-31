// src/assets/images 안의 그림을 찾아 목록(js/image-list.js)을 만들어요. 이름이 틀려서 영영 안 나올 그림도 찾아내요.
import { readFile, readdir } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { ERAS } from '../src/js/content/index.js';
import { AGES, SOUL } from '../src/js/images.js';

const GRADES = ['good', 'mid', 'bad'];
export function goodNames() {
  const names = new Set(SOUL.map((x) => `common/${x}`));
  for (const g of ['f', 'm']) for (const a of AGES) { names.add(`characters/${g}.${a}`); for (const e in ERAS) names.add(`characters/${e}.${g}.${a}`); }
  for (const [e, era] of Object.entries(ERAS)) {
    names.add(`${e}/default`).add(`${e}/locations/${era.home}`);
    for (const n of Object.values(era.nodes)) {
      if (n.scene) names.add(`${e}/locations/${n.scene}`);
      names.add(`${e}/scenes/${n.id}`);
      for (const c of n.choices ?? []) { names.add(`${e}/results/${n.id}.${c.id}`); if (c.check) for (const g of GRADES) names.add(`${e}/results/${n.id}.${c.id}.${g}`); }
      if (n.type === 'job') for (const j in era.jobs) names.add(`${e}/results/${n.id}.${j}`);
      if (n.type === 'mini') for (const i of [0, 1, 2, 3]) names.add(`${e}/results/${n.id}.${i}`);
    }
  }
  return names;
}
export async function imageList(dir) {
  const all = (await readdir(dir, { recursive: true, withFileTypes: true })).filter((f) => f.isFile()).map((f) => relative(dir, join(f.parentPath, f.name)).split(sep).join('/')).filter((f) => !['README.md', 'info.json'].includes(f)).sort();
  const good = goodNames();
  const info = JSON.parse(await readFile(join(dir, 'info.json'), 'utf8'));
  const files = all.map((f) => f.replace(/\.webp$/, ''));
  const problems = [
    ...all.filter((f) => !f.endsWith('.webp')).map((f) => `assets/images/${f}: webp 그림만 넣을 수 있어요`),
    ...files.filter((f, i) => all[i].endsWith('.webp') && !good.has(f)).map((f) => `assets/images/${f}.webp: 게임에 없는 시대나 장면 이름이에요`),
    ...Object.keys(info).filter((k) => !files.includes(k)).map((k) => `assets/images/info.json: '${k}' 그림이 없어요`),
  ];
  return { problems, code: `export const FILES = ${JSON.stringify(files)};\nexport const INFO = ${JSON.stringify(info)};\n` };
}
