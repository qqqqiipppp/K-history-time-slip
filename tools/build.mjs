// src를 dist로 옮기고, 저장소 하위 주소에서도 열리는지 파일 연결을 검사해요.
import { cp, readFile, readdir, rm, access, writeFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { imageList } from './images.mjs';

await rm('dist', { recursive: true, force: true });
await cp('src', 'dist', { recursive: true });
await writeFile('dist/.nojekyll', '');

const images = await imageList('src/assets/images');
await writeFile('dist/js/image-list.js', images.code);
const problems = images.problems;
const files = (await readdir('dist', { recursive: true, withFileTypes: true })).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name));
for (const file of files.filter((f) => /\.(html|js|css)$/.test(f))) {
  const text = await readFile(file, 'utf8');
  const found = file.endsWith('.html') ? [...text.matchAll(/(?:src|href)="([^"]+)"/g)]
    : file.endsWith('.css') ? [...text.matchAll(/url\(["']?([^"')]+)/g)]
      : [...text.matchAll(/^(?:import|export)[^;]*?from '([^']+)'/gm)];
  const links = found.map((m) => [m[1], dirname(file)]);
  if (file.endsWith('skin.js')) for (const m of text.replace(/\/\/.*$/gm, '').matchAll(/'(assets\/[^']+)'/g)) links.push([m[1], 'dist']);
  for (const [link, from] of links) {
    if (/^(https?:|\/)/.test(link)) problems.push(`${relative('dist', file)}: '${link}' 는 상대 주소가 아니에요`);
    else await access(join(from, link)).catch(() => problems.push(`${relative('dist', file)}: '${link}' 파일이 없어요`));
  }
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`dist에 파일 ${files.length}개를 만들었어요.`);
