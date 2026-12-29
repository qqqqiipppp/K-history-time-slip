// 미니게임 네 가지. play(box, done)을 부르면 box 안에 게임을 그리고, 끝나면 done(0~3점)을 불러요.
// 돌려주는 함수를 부르면 게임을 멈춰요.
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
function loop(step) {
  let id; let last = performance.now();
  const tick = (now) => { const dt = Math.min(0.05, (now - last) / 1000); last = now; id = requestAnimationFrame(tick); step(dt); };
  id = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(id);
}

// ── 돌 떼기: 움직이는 돌 망치가 밝은 자리에 올 때 때려요 ──
const ROUND = [[240, 40], [300, 52], [342, 96], [350, 150], [322, 204], [270, 232], [210, 232], [158, 204], [130, 150], [138, 96], [180, 52]];
const POINT = [[240, 16], [262, 70], [278, 122], [284, 176], [258, 196], [252, 246], [228, 246], [222, 196], [196, 176], [202, 122], [218, 70]]; // 슴베찌르개
export const knap = {
  how: '망치가 밝은 자리에 왔을 때 ‘때리기’를 눌러요. 다섯 번 때릴 수 있어요. 갈수록 조금 빨라져요.',
  play(box, done) {
    let hits = 0; let turn = 0; let x = 0; let dir = 1; let zone = 0.3; let wait = 0;
    const el = h(`<div class="game"><p class="score" aria-live="polite">남은 기회 5번</p>
      <svg viewBox="0 0 480 300"><polygon class="stone" fill="#8d979b" stroke="#5d676b" stroke-width="4"/><path class="ridge" stroke="#c3cbce" stroke-width="3" fill="none"/>
      <rect x="40" y="262" width="400" height="22" rx="11" fill="#5d676b"/><rect class="zone" y="262" height="22" rx="11" fill="#f2b63c"/><path class="hammer" d="M0 252l-12-18h24z" fill="#b23a12"/></svg>
      <button type="button" class="btn">때리기</button></div>`);
    box.replaceChildren(el);
    const $ = (q) => el.querySelector(q);
    const width = () => 0.24 - turn * 0.018;
    const draw = () => {
      const pts = ROUND.map(([a, b], i) => { const k = hits / 5; return [a + (POINT[i][0] - a) * k, b + (POINT[i][1] - b) * k]; });
      $('.stone').setAttribute('points', pts.map((p) => p.join()).join(' '));
      $('.ridge').setAttribute('d', pts.slice(0, hits * 2).map(([a, b]) => `M${a} ${b}L${240 + (a - 240) * 0.45} ${150 + (b - 150) * 0.45}`).join(''));
      $('.zone').setAttribute('x', 40 + zone * 400); $('.zone').setAttribute('width', width() * 400);
    };
    const place = () => { zone = Math.random() * (1 - width()); draw(); };
    const stop = loop((dt) => {
      if (wait > 0) { wait -= dt; return; }
      x += dir * dt * (0.55 + turn * 0.07);
      if (x > 1) { x = 1; dir = -1; } if (x < 0) { x = 0; dir = 1; }
      $('.hammer').setAttribute('transform', `translate(${40 + x * 400} 0)`);
    });
    $('button').addEventListener('click', () => {
      if (wait > 0 || turn >= 5) return;
      const ok = x >= zone - 0.01 && x <= zone + width() + 0.01;
      hits += ok; turn += 1; wait = 0.5;
      $('.score').textContent = `${ok ? '톡! 조각이 떨어졌어요.' : '빗나갔어요.'} 남은 기회 ${5 - turn}번`;
      draw();
      if (turn === 5) { stop(); setTimeout(() => done(hits === 5 ? 3 : hits >= 3 ? 2 : hits >= 1 ? 1 : 0), 900); } else place();
    });
    place();
    return stop;
  },
};

// ── 사냥: 사슴이 풀을 뜯을 때만 다가가요 ──
export const hunt = {
  how: '‘살금살금’을 누르고 있으면 다가가요. 사슴이 귀를 세우면 곧 고개를 들어요. 고개를 들었을 때 움직이면 들켜요. 세 번 들키면 달아나요.',
  play(box, done) {
    let pos = 0; let seen = 0; let mode = 'eat'; let left = 2; let hold = false; let grace = 0; let over = false;
    const el = h(`<div class="game"><p class="score" aria-live="polite">사슴이 풀을 뜯고 있어요</p>
      <svg viewBox="0 0 480 240"><rect width="480" height="240" fill="#dfe6cf"/><path d="M0 190q120-22 240-6t240-6v62H0z" fill="#93a067"/>
      <g class="me"><circle cx="0" cy="146" r="10" fill="#26302a"/><path d="M-14 200l4-42q10-8 20 0l4 42z" fill="#26302a"/><path d="M8 172l46-22" stroke="#6b4a2a" stroke-width="4"/></g>
      <g class="deer" transform="translate(380 200)"><path d="M-34-46q34-14 64 0l4 46h-9l-7-28h-34l-7 28h-9z" fill="#7a5230"/><g class="head" ><path d="M-30-44l-20-24 10-12 24 26z" fill="#7a5230"/><path d="M-44-78l-20 8 4 10 24-4z" fill="#7a5230"/><path class="ear" d="M-42-78l2-14 8 10z" fill="#7a5230"/><path d="M-38-80l2-26M-36-94l10-12M-36-94l-12-10" stroke="#5a3a1e" stroke-width="3" fill="none"/></g></g>
      <text class="mark" x="330" y="70" font-size="34" font-weight="700" fill="#a32a2a"></text></svg>
      <button type="button" class="btn">살금살금 (누르고 있기)</button></div>`);
    box.replaceChildren(el);
    const $ = (q) => el.querySelector(q);
    const btn = $('button');
    const press = (v) => (e) => { if (e.type.startsWith('key') && e.key !== ' ' && e.key !== 'Enter') return; if (e.type !== 'blur' && e.type !== 'pointerleave') e.preventDefault(); hold = v; };
    btn.addEventListener('pointerdown', press(true)); btn.addEventListener('keydown', press(true));
    ['pointerup', 'pointerleave', 'pointercancel', 'keyup', 'blur'].forEach((t) => btn.addEventListener(t, press(false)));
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
    const show = () => {
      $('.head').setAttribute('transform', mode === 'eat' ? 'rotate(-68 -30 -46)' : '');
      $('.mark').textContent = mode === 'warn' ? '?' : mode === 'look' ? '!' : '';
      $('.score').textContent = `${{ eat: '사슴이 풀을 뜯고 있어요', warn: '귀를 세웠어요. 멈출 준비!', look: '고개를 들었어요. 멈춰요!' }[mode]} · 들킨 횟수 ${seen}`;
    };
    const finish = (score, text) => { over = true; stop(); $('.score').textContent = text; setTimeout(() => done(score), 1000); };
    const stop = loop((dt) => {
      if (over) return;
      left -= dt; grace -= dt;
      if (left <= 0) {
        mode = { eat: 'warn', warn: 'look', look: 'eat' }[mode];
        left = { eat: 1.4 + Math.random() * 1.8, warn: 0.8, look: 1.3 + Math.random() * 0.8 }[mode];
        if (mode === 'look') grace = 0.25; // 고개를 드는 순간에는 조금 봐줘요
        show();
      }
      if (hold && mode === 'look' && grace <= 0) { seen += 1; grace = 9; show(); if (seen >= 3) { finish(0, '들켰어요! 사슴이 달아났어요.'); return; } }
      if (hold && mode !== 'look') pos += dt * 0.085;
      $('.me').setAttribute('transform', `translate(${30 + pos * 250} ${hold ? 2 : 0})`);
      if (pos >= 1) finish(3 - seen, '충분히 다가갔어요!');
    });
    show();
    return () => { over = true; stop(); };
  },
};

// ── 조밭 돌보기: 알맞은 도구를 고르고 밭을 눌러요 ──
const TROUBLE = { weed: ['🌿', '잡초', 'hoe'], dry: ['🟤', '마른 흙', 'water'], bird: ['🐦', '새', 'shout'] };
const TOOLS = { hoe: '🪨 돌괭이', water: '💧 물 주기', shout: '📣 쫓기' };
export const farm = {
  how: '잡초에는 돌괭이, 마른 흙에는 물, 새에게는 쫓기! 도구를 고른 다음 문제가 생긴 밭을 눌러요. 40초 동안 아홉 칸을 지켜요.',
  play(box, done) {
    let tool = 'hoe'; let time = 40; let nextUp = 1; let over = false;
    const plots = Array.from({ length: 9 }, () => ({ bad: null, wait: 0, lost: false }));
    const el = h(`<div class="game"><p class="score"></p><div class="plots">${plots.map((_, i) => `<button type="button" class="plot" data-i="${i}"></button>`).join('')}</div>
      <div class="speed">${Object.entries(TOOLS).map(([id, t]) => `<button type="button" data-tool="${id}">${t}</button>`).join('')}</div></div>`);
    box.replaceChildren(el);
    const cells = [...el.querySelectorAll('.plot')];
    const draw = () => {
      plots.forEach((p, i) => {
        const [icon, name] = p.lost ? ['🥀', '시들었어요'] : p.bad ? TROUBLE[p.bad] : ['🌾', '잘 자라요'];
        const key = icon + name;
        if (cells[i].dataset.key !== key) { cells[i].dataset.key = key; cells[i].innerHTML = `${icon}<small>${name}</small>`; cells[i].className = `plot ${p.lost ? 'lost' : p.bad ? 'need' : ''}`; }
      });
      el.querySelectorAll('[data-tool]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.tool === tool));
    };
    const stop = loop((dt) => {
      if (over) return;
      time -= dt; nextUp -= dt;
      plots.forEach((p) => { if (p.bad && (p.wait -= dt) <= 0) { p.bad = null; p.lost = true; } });
      if (nextUp <= 0 && time > 5) {
        const free = plots.filter((p) => !p.bad && !p.lost);
        if (free.length) { const p = free[Math.floor(Math.random() * free.length)]; p.bad = Object.keys(TROUBLE)[Math.floor(Math.random() * 3)]; p.wait = 6; }
        nextUp = 1.9 - (40 - time) * 0.018;
      }
      draw();
      const good = plots.filter((p) => !p.lost).length;
      el.querySelector('.score').textContent = `남은 시간 ${Math.max(0, Math.ceil(time))}초 · 자라는 밭 ${good}칸`;
      if (time <= 0 || good === 0) { over = true; stop(); setTimeout(() => done(good === 9 ? 3 : good >= 6 ? 2 : good >= 3 ? 1 : 0), 700); }
    });
    el.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || over) return;
      if (b.dataset.tool) tool = b.dataset.tool;
      else { const p = plots[b.dataset.i]; if (p.bad && TROUBLE[p.bad][2] === tool) p.bad = null; else if (p.bad) p.wait -= 1; }
      draw();
    });
    draw();
    return () => { over = true; stop(); };
  },
};

// ── 빗살무늬 새기기: 점선을 따라 그려요 ──
const GUIDES = [[70, 90, 18], [84, 140, 18], [108, 190, 16]].map(([x0, y, amp]) => {
  const pts = []; const n = 8; const w = 480 - x0 * 2;
  for (let i = 0; i <= n; i++) pts.push([x0 + (w * i) / n, y + (i % 2 ? amp : -amp)]);
  return pts;
});
const along = (pts, step = 8) => pts.slice(1).flatMap(([x, y], i) => { const [a, b] = pts[i]; const k = Math.ceil(Math.hypot(x - a, y - b) / step); return Array.from({ length: k }, (_, j) => [a + ((x - a) * j) / k, b + ((y - b) * j) / k]); });
export function combScore(drawn) { // 점선을 얼마나 덮었는지, 얼마나 벗어났는지로 점수를 매겨요
  const dots = GUIDES.flatMap((g) => along(g));
  const near = (p, list, d) => list.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) <= d);
  const cover = dots.filter((p) => near(p, drawn, 13)).length / dots.length;
  const stray = drawn.length ? drawn.filter((p) => !near(p, dots, 22)).length / drawn.length : 1;
  return cover >= 0.9 && stray < 0.12 ? 3 : cover >= 0.7 && stray < 0.35 ? 2 : cover >= 0.35 ? 1 : 0;
}
export const comb = {
  how: '손가락이나 마우스로 점선 세 줄을 따라 그어요. 다 그으면 ‘굽기’를 눌러요.',
  play(box, done) {
    const el = h('<div class="game"><canvas width="480" height="300"></canvas><div class="row"><button type="button" class="btn quiet">다시 새기기</button><button type="button" class="btn">굽기</button></div></div>');
    box.replaceChildren(el);
    const cv = el.querySelector('canvas'); const c = cv.getContext('2d');
    let lines = []; let on = false;
    const draw = () => {
      c.fillStyle = '#e6ebea'; c.fillRect(0, 0, 480, 300);
      c.beginPath(); c.moveTo(40, 40); c.lineTo(440, 40); c.quadraticCurveTo(446, 220, 240, 292); c.quadraticCurveTo(34, 220, 40, 40);
      c.fillStyle = '#a9623c'; c.fill();
      c.lineCap = c.lineJoin = 'round';
      c.setLineDash([2, 10]); c.lineWidth = 5; c.strokeStyle = '#f4d9b8';
      GUIDES.forEach((g) => { c.beginPath(); g.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); });
      c.setLineDash([]); c.lineWidth = 7; c.strokeStyle = '#3d1f10';
      lines.forEach((l) => { c.beginPath(); l.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); });
    };
    const at = (e) => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) * 480) / r.width, ((e.clientY - r.top) * 300) / r.height]; };
    cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); on = true; lines.push([at(e)]); draw(); });
    cv.addEventListener('pointermove', (e) => { if (on) { lines.at(-1).push(at(e)); draw(); } });
    ['pointerup', 'pointercancel'].forEach((t) => cv.addEventListener(t, () => { on = false; }));
    const [again, bake] = el.querySelectorAll('button');
    again.addEventListener('click', () => { lines = []; draw(); });
    bake.addEventListener('click', () => { bake.disabled = true; done(combScore(lines.flatMap((l) => (l.length > 1 ? along(l) : l)))); });
    draw();
    return () => {};
  },
};
export const GAMES = { knap, hunt, farm, comb };
