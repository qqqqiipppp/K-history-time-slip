// 로컬에서 해 보기: npm start  (다른 폴더를 열려면 node tools/serve.mjs dist /저장소이름/ 4173)
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { imageList } from './images.mjs';

const [dir = 'src', base = '/', port = 4173] = process.argv.slice(2);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  try {
    if (!path.startsWith(base)) throw 0;
    const file = normalize(path.slice(base.length) || 'index.html');
    if (file.startsWith('..')) throw 0;
    const body = file === join('js', 'image-list.js') ? (await imageList(join(dir, 'assets', 'images'))).code : await readFile(join(dir, file)); // 그림 목록은 열 때마다 새로 만들어요
    res.writeHead(200, { 'content-type': `${TYPES[extname(file)] ?? 'application/octet-stream'}; charset=utf-8`, 'cache-control': 'no-store' }).end(body);
  } catch { res.writeHead(404).end('없는 주소예요'); }
}).listen(Number(port), () => console.log(`http://localhost:${port}${base}`));
