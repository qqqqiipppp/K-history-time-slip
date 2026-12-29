// 미니게임. play(box, done, opts)를 부르면 box 안에 게임을 그리고, 끝나면 done(0~3점, 탁월하게 해낸 횟수)를 불러요.
// 돌려주는 함수를 부르면 게임을 멈춰요. opts로 시대에 맞게 말과 모양을 바꿔요.
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
function loop(step) {
  let id; let last = performance.now();
  const tick = (now) => { const dt = Math.min(0.05, (now - last) / 1000); last = now; id = requestAnimationFrame(tick); step(dt); };
  id = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(id);
}

// ── 돌 떼기: 돌 망치가 강돌에 맞닿는 순간에 때려요 ──
const ROUND = [[240, 40], [300, 52], [342, 96], [350, 150], [322, 204], [270, 232], [210, 232], [158, 204], [130, 150], [138, 96], [180, 52]];
const POINT = [[240, 16], [262, 70], [278, 122], [284, 176], [258, 196], [252, 246], [228, 246], [222, 196], [196, 176], [202, 122], [218, 70]]; // 슴베찌르개
const SPOTS = [2, 9, 3, 8, 4]; // 한 번씩 때리는 자리 (ROUND의 번호)
export const knap = {
  how: '돌 망치가 강돌에 다가갔다 멀어져요. 두 돌이 맞닿을 때 표시도 막대 한가운데에 와요. 그때 ‘때리기’를 눌러요. 다섯 번 때리고, 한가운데 흰 줄에 딱 맞으면 ‘탁월함’이에요. 탁월할수록 더 좋은 뗀석기가 돼요!',
  play(box, done, opts = {}) {
    let hits = 0; let great = 0; let turn = 0; let x = 0; let dir = 1; let blow = null;
    const el = h(`<div class="game"><p class="score" aria-live="polite">남은 기회 5번</p>
      <svg viewBox="0 0 480 300"><polygon class="stone" fill="#8d979b" stroke="#5d676b" stroke-width="4"/><path class="ridge" stroke="#c3cbce" stroke-width="3" fill="none"/>
      <g class="chips" fill="#aab3b6" stroke="#5d676b" stroke-width="2"></g><path class="spark" stroke="#f2b63c" stroke-width="5" stroke-linecap="round"/>
      <path class="hammer" d="M-28 4q-4-24 18-30 26-6 36 14 8 22-10 34-30 14-44-18z" fill="#6b5a4a" stroke="#40352b" stroke-width="4"/>
      <rect x="40" y="262" width="400" height="22" rx="11" fill="#5d676b"/><rect class="zone" y="262" height="22" rx="6" fill="#f2b63c"/><rect class="best" y="258" height="30" rx="3" fill="#fff" stroke="#b23a12" stroke-width="2"/><path class="mark" d="M0 256l-12-18h24z" fill="#b23a12"/></svg>
      <button type="button" class="btn">때리기</button></div>`);
    box.replaceChildren(el);
    const $ = (q) => el.querySelector(q);
    const half = () => 0.11 - turn * 0.008; const BEST = 0.028; // 가운데에서 얼마나 떨어져도 되는지
    const points = () => ROUND.map(([a, b], i) => { const k = hits / 5; return [a + (POINT[i][0] - a) * k, b + (POINT[i][1] - b) * k]; });
    const spot = () => { const [a, b] = points()[SPOTS[Math.min(turn, 4)]]; const side = Math.sign(a - 240); return { a, b, side }; };
    const draw = () => {
      const pts = points();
      $('.stone').setAttribute('points', pts.map((p) => p.join()).join(' '));
      $('.ridge').setAttribute('d', SPOTS.slice(0, hits).map((i) => pts[i]).map(([a, b]) => `M${a} ${b}L${240 + (a - 240) * 0.4} ${140 + (b - 140) * 0.5}`).join(''));
      $('.zone').setAttribute('x', 40 + (0.5 - half()) * 400); $('.zone').setAttribute('width', half() * 800);
      $('.best').setAttribute('x', 40 + (0.5 - BEST) * 400); $('.best').setAttribute('width', BEST * 800);
    };
    const hammer = (gap, { a, b, side }) => $('.hammer').setAttribute('transform', `translate(${a + side * (27 + gap)} ${b - gap * 0.5}) rotate(${side * (12 + gap * 0.25)})`);
    // 때린 뒤 0.8초: 망치가 가서 부딪히고, 맞았으면 조각이 떨어져요
    const strike = (t) => {
      const { from, at, kind } = blow; const go = Math.min(1, t / 0.08);
      if (kind === 'miss') { hammer(from * (1 - go) + 6, { ...at, b: at.b - go * 34 }); return; } // 너무 이르거나 늦으면 모서리를 스치고 지나가요
      hammer(t < 0.08 ? from * (1 - go) - 3 * go : Math.min(26, (t - 0.08) * 120), at);
      if (t < 0.08) return;
      if (!blow.hit) { blow.hit = true; hits += 1; draw(); }
      const f = t - 0.08; const n = kind === 'great' ? 4 : 2;
      $('.chips').innerHTML = Array.from({ length: n }, (_, i) => `<path d="M0-9l${8 + i * 2} 14-${15 + i} 4z" transform="translate(${at.a + at.side * (10 + f * (60 + i * 45))} ${at.b - f * (90 - i * 30) + f * f * 420}) rotate(${f * 400 + i * 80})"/>`).join('');
      $('.spark').setAttribute('d', kind === 'great' && f < 0.3 ? [0, 60, 120, 180, 240, 300].map((d) => { const [cx, cy] = [Math.cos(d * Math.PI / 180), Math.sin(d * Math.PI / 180)]; return `M${at.a + cx * 16} ${at.b + cy * 16}L${at.a + cx * 32} ${at.b + cy * 32}`; }).join('') : '');
    };
    const stop = loop((dt) => {
      if (blow) {
        blow.t += dt; strike(blow.t);
        if (blow.t < 0.85) return;
        blow = null; turn += 1; x = 0; dir = 1; $('.chips').innerHTML = ''; draw();
        if (turn === 5) { stop(); done(hits === 5 ? 3 : hits >= 3 ? 2 : hits >= 1 ? 1 : 0, great); return; }
      }
      x += dir * dt * (0.6 + turn * 0.08);
      if (x > 1) { x = 1; dir = -1; } if (x < 0) { x = 0; dir = 1; }
      $('.mark').setAttribute('transform', `translate(${40 + x * 400} 0)`);
      hammer(Math.abs(x - 0.5) * 150, spot());
    });
    $('button').addEventListener('click', () => {
      if (blow || turn >= 5) return;
      const off = Math.abs(x - 0.5);
      const kind = off <= BEST + 0.004 ? 'great' : off <= half() + 0.01 ? 'good' : 'miss';
      great += kind === 'great';
      blow = { t: 0, from: off * 150, at: spot(), kind };
      $('.score').textContent = `${{ great: '탁월해요!', good: '톡! 떨어졌어요.', miss: '빗나갔어요.' }[kind]} 남은 기회 ${4 - turn}번`;
    });
    draw();
    return stop;
  },
};

// ── 막집 짓기: 가지를 세워 뼈대를 만들고, 바람 드는 틈을 가죽과 풀로 덮어요 ──
export const hut = {
  how: '먼저 뼈대를 세워요. 흔들리는 나뭇가지가 점선과 겹칠 때 ‘세우기’를 눌러요. 네 번이에요. 다 세우면 바람이 드는 틈이 하늘색으로 보여요. 그 틈을 눌러 풀과 가죽으로 덮어요.',
  play(box, done, opts = {}) {
    const BASE = [90, 190, 290, 390]; const TOP = [240, 40]; const FLOOR = 250;
    const lean = BASE.map((x) => (Math.atan2(TOP[0] - x, FLOOR - TOP[1]) * 180) / Math.PI);
    const long = BASE.map((x) => Math.hypot(TOP[0] - x, FLOOR - TOP[1]) + 14);
    const edge = (i, k) => [BASE[i] + (TOP[0] - BASE[i]) * k, FLOOR + (TOP[1] - FLOOR) * k];
    const GAPS = [0, 1, 2].flatMap((i) => [[0, 0.36], [0.36, 0.76]].map(([lo, hi]) => [edge(i, lo), edge(i + 1, lo), edge(i + 1, hi), edge(i, hi)].map((p) => p.join()).join(' ')));
    let pole = 0; let time = 0; let good = 0; let great = 0; let covered = 0; let wait = 0; let open = null; let left = 0; let over = false;
    const order = GAPS.map((_, i) => i).sort(() => Math.random() - 0.5);
    const line = (i, deg, cls) => `<path class="${cls}" d="M${BASE[i]} ${FLOOR}v${-long[i]}" transform="rotate(${deg} ${BASE[i]} ${FLOOR})"/>`;
    const el = h(`<div class="game"><p class="score" aria-live="polite">첫 번째 가지예요</p>
      <svg viewBox="0 0 480 290"><path d="M0 0h480v290H0z" fill="#cfdde2"/><path d="M0 232q240-22 480 0v58H0z" fill="#8f9a68"/>
      <g class="gaps"></g><g class="poles" stroke="#6b4a2a" stroke-width="10" stroke-linecap="round"></g><path class="aim" stroke="#b23a12" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round"/><g class="now" stroke="#8a6238" stroke-width="10" stroke-linecap="round"></g></svg>
      <button type="button" class="btn">세우기</button></div>`);
    box.replaceChildren(el);
    const $ = (q) => el.querySelector(q);
    const aim = () => { const a = $('.aim'); a.setAttribute('d', `M${BASE[pole]} ${FLOOR}v${-long[pole]}`); a.setAttribute('transform', `rotate(${lean[pole]} ${BASE[pole]} ${FLOOR})`); };
    const swing = () => Math.sin(time * (1.9 + pole * 0.25) + 1.2) * 26; // 점선에서 벗어난 각도
    const end = () => { over = true; stop(); const n = good + covered; setTimeout(() => done(n >= 9 ? 3 : n >= 6 ? 2 : n >= 3 ? 1 : 0, great), 900); };
    const gap = () => { open = order.shift(); left = 2.2; const g = $(`[data-gap="${open}"]`); g.setAttribute('fill', '#6fc3ee'); g.setAttribute('fill-opacity', '1'); };
    const cover = (i) => {
      if (over || i !== open) return;
      const g = $(`[data-gap="${i}"]`); g.setAttribute('fill', i % 2 ? '#a9814f' : '#b9a45a'); covered += 1; open = null; wait = 0.35;
      $('.score').textContent = `덮었어요! 막은 틈 ${covered}곳`;
    };
    const stop = loop((dt) => {
      if (over) return;
      if (wait > 0) { wait -= dt; return; }
      if (pole < 4) { time += dt; $('.now').innerHTML = line(pole, lean[pole] + swing(), ''); return; }
      if (open === null) { if (order.length) gap(); else { $('.score').textContent = `다 지었어요! 바로 선 가지 ${good}개, 막은 틈 ${covered}곳`; end(); } return; }
      left -= dt;
      if (left <= 0) { const g = $(`[data-gap="${open}"]`); g.setAttribute('fill', '#2d3a42'); g.setAttribute('fill-opacity', '.55'); open = null; wait = 0.3; $('.score').textContent = '휘잉, 틈으로 바람이 들어와요!'; }
    });
    $('button').addEventListener('click', () => {
      if (pole > 3 || wait > 0) return;
      const off = swing(); const ok = Math.abs(off) <= 7; const best = Math.abs(off) <= 2;
      good += ok; great += best;
      $('.poles').insertAdjacentHTML('beforeend', line(pole, lean[pole] + off, ''));
      $('.score').textContent = best ? '탁월해요! 가지가 딱 맞게 섰어요.' : ok ? '단단히 섰어요.' : '조금 삐딱하게 섰어요.';
      $('.now').innerHTML = ''; pole += 1; time = pole * 0.7; wait = 0.6;
      if (pole < 4) { aim(); return; }
      $('.aim').remove(); $('button').style.display = 'none'; wait = 1.2;
      $('.score').textContent = '뼈대가 섰어요! 하늘색 틈을 눌러 덮어요.';
      $('.gaps').innerHTML = GAPS.map((p, i) => `<polygon data-gap="${i}" points="${p}" fill="#fff" fill-opacity=".25" tabindex="0" role="button" aria-label="${i + 1}번 틈"/>`).join('');
    });
    // 좁은 틈도 손가락으로 누를 수 있게, 틈 가까이만 눌러도 덮어요
    $('svg').addEventListener('pointerdown', (e) => {
      if (open === null) return;
      const area = $(`[data-gap="${open}"]`).getBoundingClientRect();
      if (Math.abs(e.clientX - area.x - area.width / 2) < Math.max(28, area.width / 2) && Math.abs(e.clientY - area.y - area.height / 2) < area.height / 2 + 8) cover(open);
    });
    $('.gaps').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cover(Number(e.target.dataset.gap)); } });
    aim();
    return () => { over = true; stop(); };
  },
};

// ── 사냥: 사슴이 풀을 뜯을 때만 다가가요 ──
export const hunt = {
  how: '‘살금살금’을 누르고 있으면 다가가요. 사슴이 귀를 세우면 곧 고개를 들어요. 고개를 들었을 때 움직이면 들켜요. 세 번 들키면 달아나요.',
  play(box, done, opts = {}) {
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
  play(box, done, opts = {}) {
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
export function combScore(drawn, guides = GUIDES) { // 점선을 얼마나 덮었는지, 얼마나 벗어났는지로 점수를 매겨요
  const dots = guides.flatMap((g) => along(g));
  const near = (p, list, d) => list.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) <= d);
  const cover = dots.filter((p) => near(p, drawn, 13)).length / dots.length;
  const stray = drawn.length ? drawn.filter((p) => !near(p, dots, 22)).length / drawn.length : 1;
  return cover >= 0.9 && stray < 0.12 ? 3 : cover >= 0.7 && stray < 0.35 ? 2 : cover >= 0.35 ? 1 : 0;
}
export const comb = {
  how: '손가락이나 마우스로 점선 세 줄을 따라 그어요. 다 그으면 ‘굽기’를 눌러요.',
  play(box, done, opts = {}) {
    const el = h(`<div class="game"><canvas width="480" height="300"></canvas><div class="row"><button type="button" class="btn quiet">다시 하기</button><button type="button" class="btn">${opts.end ?? '굽기'}</button></div></div>`);
    box.replaceChildren(el);
    const guides = opts.guides ?? GUIDES;
    const cv = el.querySelector('canvas'); const c = cv.getContext('2d');
    let lines = []; let on = false;
    const draw = () => {
      c.fillStyle = '#e6ebea'; c.fillRect(0, 0, 480, 300);
      c.beginPath();
      if (opts.guides) c.rect(20, 10, 440, 280); else { c.moveTo(40, 40); c.lineTo(440, 40); c.quadraticCurveTo(446, 220, 240, 292); c.quadraticCurveTo(34, 220, 40, 40); }
      c.fillStyle = opts.paper ?? '#a9623c'; c.fill();
      c.lineCap = c.lineJoin = 'round';
      c.setLineDash([2, 10]); c.lineWidth = 5; c.strokeStyle = opts.dot ?? '#f4d9b8';
      guides.forEach((g) => { c.beginPath(); g.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); });
      c.setLineDash([]); c.lineCap = 'butt'; c.lineWidth = 9; c.strokeStyle = '#1f2328';
      (opts.base ?? []).forEach(([x1, y1, x2, y2]) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }); // 미리 찍힌 그림
      c.lineCap = 'round'; c.lineWidth = opts.width ?? 7; c.strokeStyle = opts.ink ?? '#3d1f10';
      lines.forEach((l) => { c.beginPath(); l.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); });
    };
    const at = (e) => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) * 480) / r.width, ((e.clientY - r.top) * 300) / r.height]; };
    cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); on = true; lines.push([at(e)]); draw(); });
    cv.addEventListener('pointermove', (e) => { if (on) { lines.at(-1).push(at(e)); draw(); } });
    ['pointerup', 'pointercancel'].forEach((t) => cv.addEventListener(t, () => { on = false; }));
    const [again, bake] = el.querySelectorAll('button');
    again.addEventListener('click', () => { lines = []; draw(); });
    bake.addEventListener('click', () => { bake.disabled = true; done(combScore(lines.flatMap((l) => (l.length > 1 ? along(l) : l)), guides)); });
    draw();
    return () => {};
  },
};
// ── 골라 따기: 다 익은 것(또는 맞는 것)만 골라 눌러요 ──
export const reap = {
  how: '누렇게 익은 이삭만 눌러요. 덜 익은 푸른 이삭을 누르면 한 번 틀린 것으로 세요. 30초 동안 열두 번 나와요.',
  play(box, done, opts = {}) {
    const [yes, no] = opts.pair ?? [['🌾', '익었어요'], ['🌱', '덜 익었어요']];
    let time = 30; let gap = 0.8; let left = 12; let got = 0; let miss = 0; let over = false;
    const cells = Array.from({ length: 9 }, () => ({ kind: null, wait: 0 }));
    const el = h(`<div class="game"><p class="score"></p><div class="plots">${cells.map((_, i) => `<button type="button" class="plot" data-i="${i}"></button>`).join('')}</div></div>`);
    box.replaceChildren(el);
    const btns = [...el.querySelectorAll('.plot')];
    const draw = () => {
      cells.forEach((x, i) => { const [icon, name] = x.kind === 'yes' ? yes : x.kind === 'no' ? no : ['', '']; const key = icon + name; if (btns[i].dataset.key !== key) { btns[i].dataset.key = key; btns[i].innerHTML = `${icon}<small>${name || '&nbsp;'}</small>`; } });
      el.querySelector('.score').textContent = `남은 시간 ${Math.max(0, Math.ceil(time))}초 · 맞음 ${got} · 틀림 ${miss}`;
    };
    const stop = loop((dt) => {
      if (over) return;
      time -= dt; gap -= dt;
      cells.forEach((x) => { if (x.kind && (x.wait -= dt) <= 0) x.kind = null; });
      if (gap <= 0) {
        const free = cells.filter((x) => !x.kind);
        const x = free[Math.floor(Math.random() * free.length)];
        if (x) { x.kind = left > 0 && Math.random() < 0.55 ? 'yes' : 'no'; if (x.kind === 'yes') left -= 1; x.wait = 2.4; }
        gap = 1.15;
      }
      draw();
      if (time <= 0) { over = true; stop(); const n = got - miss; setTimeout(() => done(n >= 9 ? 3 : n >= 6 ? 2 : n >= 2 ? 1 : 0), 700); }
    });
    el.addEventListener('click', (e) => { const b = e.target.closest('.plot'); if (!b || over) return; const x = cells[b.dataset.i]; if (x.kind === 'yes') got += 1; else if (x.kind === 'no') miss += 1; x.kind = null; draw(); });
    draw();
    return () => { over = true; stop(); };
  },
};

// ── 붓기: 누르고 있다가 표시한 높이에서 손을 떼요 ──
export const cast = {
  how: '단추를 누르고 있으면 쇳물이 차올라요. 밝은 칸에 왔을 때 손을 떼요. 칸 한가운데 줄에 딱 맞으면 ‘탁월함’이에요. 세 번 부어요.',
  play(box, done, opts = {}) {
    let level = 0; let hold = false; let turn = 0; let hit = 0; let great = 0; let wait = 0; let goal = 0.7; let over = false;
    const el = h(`<div class="game"><p class="score" aria-live="polite">첫 번째예요</p>
      <svg viewBox="0 0 480 260"><path d="M170 20h140v220h-140z" fill="#6f685f"/><path d="M190 30h100v200h-100z" fill="#2d2a26"/><rect class="fill" x="190" width="100" fill="${opts.color ?? '#f0742c'}"/><rect class="goal" x="180" width="120" fill="none" stroke="#f2b63c" stroke-width="6"/><rect class="best" x="176" width="128" height="4" fill="#fff"/></svg>
      <button type="button" class="btn">${opts.verb ?? '붓기'} (누르고 있기)</button></div>`);
    box.replaceChildren(el);
    const $ = (q) => el.querySelector(q); const btn = $('button');
    const size = () => 0.16 - turn * 0.025;
    const draw = () => {
      $('.fill').setAttribute('y', 230 - level * 200); $('.fill').setAttribute('height', level * 200);
      $('.goal').setAttribute('y', 230 - (goal + size()) * 200); $('.goal').setAttribute('height', size() * 200); $('.best').setAttribute('y', 228 - (goal + size() / 2) * 200);
    };
    const release = () => {
      if (!hold || over) return;
      hold = false; turn += 1;
      const s = 0.16 - (turn - 1) * 0.025;
      const ok = level >= goal - 0.015 && level <= goal + s + 0.015;
      const best = Math.abs(level - goal - s / 2) <= 0.02; hit += ok; great += best; wait = 0.9;
      $('.score').textContent = best ? '탁월해요! 한가운데예요.' : ok ? '딱 맞았어요!' : level < goal ? '조금 모자라요.' : '넘쳤어요!';
    };
    const press = (e) => { if (e.type === 'keydown' && e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); if (wait <= 0 && !over) hold = true; };
    btn.addEventListener('pointerdown', press); btn.addEventListener('keydown', press);
    ['pointerup', 'pointerleave', 'pointercancel', 'keyup', 'blur'].forEach((x) => btn.addEventListener(x, release));
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
    const stop = loop((dt) => {
      if (over) return;
      if (wait > 0) { wait -= dt; if (wait <= 0) { if (turn === 3) { over = true; stop(); done(hit, great); return; } level = 0; goal = 0.45 + Math.random() * 0.35; $('.score').textContent = `${turn + 1}번째예요`; } }
      if (hold) { level += dt * (0.3 + turn * 0.08 + level * 0.25); if (level >= 1) { level = 1; release(); } }
      draw();
    });
    draw();
    return () => { over = true; stop(); };
  },
};

// ── 박자 맞추기: 동그라미가 겹칠 때 눌러요 ──
export const rhythm = {
  how: '큰 동그라미가 줄어들어 가운데 동그라미와 겹칠 때 눌러요. 꼭 겹친 순간이면 ‘탁월함’이에요. 열 번이에요.',
  play(box, done, opts = {}) {
    let r = 1; let turn = 0; let hit = 0; let great = 0; let tapped = false; let over = false;
    const el = h(`<div class="game"><p class="score" aria-live="polite">준비!</p>
      <svg viewBox="0 0 480 240"><circle cx="240" cy="120" r="34" fill="#f2b63c"/><circle class="ring" cx="240" cy="120" fill="none" stroke="#b23a12" stroke-width="7"/><text x="240" y="132" font-size="34" text-anchor="middle">${opts.icon ?? '🛶'}</text></svg>
      <button type="button" class="btn">${opts.verb ?? '젓기'}</button></div>`);
    box.replaceChildren(el);
    const $ = (q) => el.querySelector(q);
    const stop = loop((dt) => {
      if (over) return;
      r -= dt * (0.62 + turn * 0.03);
      if (r <= -0.12) { if (!tapped) $('.score').textContent = `놓쳤어요 · 맞음 ${hit}번`; turn += 1; r = 1; tapped = false; if (turn === 10) { over = true; stop(); setTimeout(() => done(hit >= 9 ? 3 : hit >= 6 ? 2 : hit >= 3 ? 1 : 0, great), 700); } }
      $('.ring').setAttribute('r', 34 + Math.max(0, r) * 76);
    });
    $('button').addEventListener('click', () => { if (tapped || over) return; tapped = true; const ok = Math.abs(r) <= 0.13; const best = Math.abs(r) <= 0.04; hit += ok; great += best; $('.score').textContent = `${best ? '탁월해요!' : ok ? '딱 맞았어요!' : r > 0 ? '조금 빨랐어요.' : '조금 늦었어요.'} 맞음 ${hit}번`; });
    return () => { over = true; stop(); };
  },
};

// ── 신호 외우기: 켜진 차례대로 눌러요 ──
export const signal = {
  how: '불이 켜지는 차례를 잘 보고, 똑같은 차례로 눌러요. 세 번이고, 갈수록 길어져요.',
  play(box, done, opts = {}) {
    const icons = opts.icons ?? ['🔥', '🔥', '🔥', '🔥', '🔥'];
    let round = 0; let win = 0; let seq = []; let at = 0; let ready = false; let timers = [];
    const el = h(`<div class="game"><p class="score" aria-live="polite">잘 보세요</p><div class="signals">${icons.map((x, i) => `<button type="button" class="sig" data-i="${i}" aria-label="${i + 1}번">${x}</button>`).join('')}</div></div>`);
    box.replaceChildren(el);
    const btns = [...el.querySelectorAll('.sig')]; const say = (x) => { el.querySelector('.score').textContent = x; };
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const start = () => {
      ready = false; at = 0; seq = Array.from({ length: 3 + round }, () => Math.floor(Math.random() * icons.length)); say(`${round + 1}번째 신호예요. 잘 보세요`);
      seq.forEach((x, i) => { later(() => btns[x].classList.add('lit'), 700 + i * 750); later(() => btns[x].classList.remove('lit'), 1200 + i * 750); });
      later(() => { ready = true; say('이제 차례대로 눌러요'); }, 800 + seq.length * 750);
    };
    el.addEventListener('click', (e) => {
      const b = e.target.closest('.sig'); if (!b || !ready) return;
      b.classList.add('lit'); later(() => b.classList.remove('lit'), 200);
      const ok = seq[at] === Number(b.dataset.i); at += 1;
      if (ok && at < seq.length) return;
      ready = false; win += ok; round += 1; say(ok ? '맞았어요!' : '차례가 달랐어요.');
      later(round === 3 ? () => done(win) : start, 1000);
    });
    start();
    return () => timers.forEach(clearTimeout);
  },
};

// ── 셈하기: 값을 맞혀요 ──
export const sums = {
  how: '셈을 해서 알맞은 답을 눌러요. 다섯 문제예요. 시간은 넉넉해요.',
  play(box, done, opts = {}) {
    let n = 0; let right = 0; let over = false; let timer;
    const unit = opts.unit ?? '냥'; const goods = opts.goods ?? ['베', '소금', '그릇'];
    const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    const el = h('<div class="game"><p class="score"></p><p class="ask"></p><div class="cards"></div></div>');
    box.replaceChildren(el);
    const start = () => {
      const g = goods[n % goods.length]; const [a, b] = [R(3, 9), R(3, 8)]; const kind = n % 3;
      const paid = Math.ceil((a * b) / 10) * 10 + 10;
      const [ask, ans] = kind === 0 ? [`${g} 하나에 ${a}${unit}이에요. ${b}개를 사면 모두 얼마일까요?`, a * b] : kind === 1 ? [`${g} ${b}개 값이 ${a * b}${unit}이에요. 하나에 얼마일까요?`, a] : [`${g} 값 ${a * b}${unit}을 내려고 ${paid}${unit}을 주었어요. 얼마를 돌려받을까요?`, paid - a * b];
      const set = new Set([ans]); while (set.size < 4) { const x = ans + R(-6, 6); if (x > 0) set.add(x); }
      el.querySelector('.score').textContent = `${n + 1}번째 · 맞음 ${right}`; el.querySelector('.ask').textContent = ask;
      const list = el.querySelector('.cards'); list.innerHTML = [...set].sort((x, y) => x - y).map((x) => `<button type="button" class="option" data-v="${x}">${x}${unit}</button>`).join('');
      list.onclick = (e) => { const b2 = e.target.closest('.option'); if (!b2 || over) return; over = true; const ok = Number(b2.dataset.v) === ans; right += ok; b2.classList.add(ok ? 'right' : 'wrong'); list.querySelector(`[data-v="${ans}"]`).classList.add('right'); timer = setTimeout(() => { over = false; n += 1; if (n === 5) done(right === 5 ? 3 : right >= 3 ? 2 : right >= 1 ? 1 : 0); else start(); }, 1100); };
    };
    start();
    return () => clearTimeout(timer);
  },
};
export const GAMES = { knap, hut, hunt, farm, comb, reap, cast, rhythm, signal, sums };
