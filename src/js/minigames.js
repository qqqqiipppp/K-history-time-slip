// 미니게임. play(box, done, opts)를 부르면 box 안에 게임을 그리고, 끝나면 done(0~3점, 탁월하게 해낸 횟수)를 불러요.
// 돌려주는 함수를 부르면 게임을 멈춰요. opts로 시대에 맞게 말과 모양을 바꿔요.
import { josa } from './text.js';

const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
let speed = 1; // ‘천천히 하기’를 고르면 모든 미니게임의 시간이 느리게 가요
export const setSpeed = (v) => { speed = v; };
function loop(step) {
  let id; let last = performance.now();
  const tick = (now) => { const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; id = requestAnimationFrame(tick); step(dt * speed); };
  id = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(id);
}

// 잘못 누른 것을 흔들어 알려 줘요
const shake = (el) => el.animate([{ transform: 'none' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 160, iterations: 2 });

// ── 돌 떼기: 돌 망치가 강돌에 맞닿는 순간에 때려요 ──
const ROUND = [[240, 40], [300, 52], [342, 96], [350, 150], [322, 204], [270, 232], [210, 232], [158, 204], [130, 150], [138, 96], [180, 52]];
const POINT = [[240, 16], [262, 70], [278, 122], [284, 176], [258, 196], [252, 246], [228, 246], [222, 196], [196, 176], [202, 122], [218, 70]]; // 슴베찌르개
const SPOTS = [2, 9, 3, 8, 4]; // 한 번씩 때리는 자리 (ROUND의 번호)
export const knap = {
  how: '두 돌이 맞닿을 때 ‘때리기’를 누릅니다. 막대 한가운데 흰 줄에 딱 맞으면 더 날카로운 뗀석기가 됩니다.',
  play(box, done, opts = {}) {
    let hits = 0; let great = 0; let turn = 0; let x = 0; let dir = 1; let blow = null; let practice = true;
    const el = h(`<div class="game"><p class="score" aria-live="polite">연습 한 번 해 볼까요?</p>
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
        blow = null; x = 0; if (practice) { practice = false; hits = 0; $('.score').textContent = '이제 진짜예요! 남은 기회 5번'; } else turn += 1;
        dir = 1; $('.chips').innerHTML = ''; draw();
        if (turn === 5) { stop(); done(hits === 5 ? 3 : hits >= 3 ? 2 : hits >= 1 ? 1 : 0, great); return; }
      }
      if (practice === 'wait') return; // 연습: 맞닿는 순간에 멈춰 누를 때까지 기다려요
      x += dir * dt * (practice ? 0.4 : 0.6 + turn * 0.08);
      if (practice && x >= 0.5) { x = 0.5; practice = 'wait'; $('button').classList.add('tap'); $('.score').textContent = '지금이에요! 눌러 봐요'; }
      if (x > 1) { x = 1; dir = -1; } if (x < 0) { x = 0; dir = 1; }
      $('.mark').setAttribute('transform', `translate(${40 + x * 400} 0)`);
      hammer(Math.abs(x - 0.5) * 150, spot());
    });
    $('button').addEventListener('click', () => {
      if (blow || turn >= 5) return;
      if (practice === true && Math.abs(x - 0.5) > half()) { $('.score').textContent = '아직이에요. 두 돌이 맞닿을 때까지 기다려요'; return; }
      $('button').classList.remove('tap');
      const off = Math.abs(x - 0.5);
      const kind = off <= BEST + 0.004 ? 'great' : off <= half() + 0.01 ? 'good' : 'miss';
      great += kind === 'great' && !practice;
      blow = { t: 0, from: off * 150, at: spot(), kind };
      $('.score').textContent = `${{ great: '탁월해요!', good: '톡! 떨어졌어요.', miss: '빗나갔어요.' }[kind]} ${practice ? '바로 이때예요' : `남은 기회 ${4 - turn}번`}`;
    });
    draw();
    return stop;
  },
};

// ── 막집 짓기: 가지를 세워 뼈대를 만들고, 바람 드는 틈을 가죽과 풀로 덮어요 ──
export const hut = {
  how: '나뭇가지가 점선과 겹칠 때 ‘세우기’를 누릅니다. 뼈대가 서면 바람이 드는 하늘색 틈을 눌러 덮습니다.',
  play(box, done, opts = {}) {
    const BASE = [90, 190, 290, 390]; const TOP = [240, 40]; const FLOOR = 250;
    const lean = BASE.map((x) => (Math.atan2(TOP[0] - x, FLOOR - TOP[1]) * 180) / Math.PI);
    const long = BASE.map((x) => Math.hypot(TOP[0] - x, FLOOR - TOP[1]) + 14);
    const edge = (i, k) => [BASE[i] + (TOP[0] - BASE[i]) * k, FLOOR + (TOP[1] - FLOOR) * k];
    const GAPS = [0, 1, 2].flatMap((i) => [[0, 0.36], [0.36, 0.76]].map(([lo, hi]) => [edge(i, lo), edge(i + 1, lo), edge(i + 1, hi), edge(i, hi)].map((p) => p.join()).join(' ')));
    let pole = 0; let time = 0; let good = 0; let great = 0; let covered = 0; let wait = 0; let open = null; let left = 0; let over = false; let practice = true;
    const order = GAPS.map((_, i) => i).sort(() => Math.random() - 0.5);
    const line = (i, deg, cls) => `<path class="${cls}" d="M${BASE[i]} ${FLOOR}v${-long[i]}" transform="rotate(${deg} ${BASE[i]} ${FLOOR})"/>`;
    const el = h(`<div class="game"><p class="score" aria-live="polite">점선과 겹칠 때까지 기다려요</p>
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
      if (practice === 'wait') return; // 첫 가지는 점선과 겹친 채 멈춰서 언제 누르는지 보여 줘요
      if (pole < 4) { time += dt; if (practice && time > 1 && Math.abs(swing()) < 1.5) { practice = 'wait'; $('button').classList.add('tap'); $('.score').textContent = '지금이에요! 눌러 봐요'; }
        $('.now').innerHTML = line(pole, lean[pole] + swing(), ''); return; }
      if (open === null) { if (order.length) gap(); else { $('.score').textContent = `다 지었어요! 바로 선 가지 ${good}개, 막은 틈 ${covered}곳`; end(); } return; }
      left -= dt;
      if (left <= 0) { const g = $(`[data-gap="${open}"]`); g.setAttribute('fill', '#2d3a42'); g.setAttribute('fill-opacity', '.55'); open = null; wait = 0.3; $('.score').textContent = '휘잉, 틈으로 바람이 들어와요!'; }
    });
    $('button').addEventListener('click', () => {
      if (pole > 3 || wait > 0) return;
      if (practice === true) { $('.score').textContent = '아직이에요. 점선과 겹칠 때까지 기다려요'; return; }
      practice = false; $('button').classList.remove('tap');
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
      else $('.score').textContent = '거기는 괜찮아요. 하늘색으로 빛나는 틈을 눌러요';
    });
    $('.gaps').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cover(Number(e.target.dataset.gap)); } });
    aim();
    return () => { over = true; stop(); };
  },
};

// ── 사냥: 사슴이 풀을 뜯을 때만 다가가요 ──
export const hunt = {
  how: '사슴이 풀을 뜯을 때만 ‘살금살금’을 꾹 누릅니다. 고개를 들면 손을 뗍니다. 세 번 들키면 달아납니다.',
  play(box, done, opts = {}) {
    let pos = 0; let seen = 0; let mode = 'eat'; let left = 2; let hold = false; let held = 0; let grace = 0; let over = false;
    const el = h(`<div class="game"><p class="score" aria-live="polite">사슴이 풀을 뜯고 있어요</p>
      <svg viewBox="0 0 480 240"><rect class="sky" width="480" height="240" fill="#dfe6cf"/><path d="M0 190q120-22 240-6t240-6v62H0z" fill="#93a067"/>
      <g class="me"><circle cx="0" cy="146" r="10" fill="#26302a"/><path d="M-14 200l4-42q10-8 20 0l4 42z" fill="#26302a"/><path d="M8 172l46-22" stroke="#6b4a2a" stroke-width="4"/></g>
      <g class="deer" transform="translate(380 200)"><path d="M-34-46q34-14 64 0l4 46h-9l-7-28h-34l-7 28h-9z" fill="#7a5230"/><g class="head" ><path d="M-30-44l-20-24 10-12 24 26z" fill="#7a5230"/><path d="M-44-78l-20 8 4 10 24-4z" fill="#7a5230"/><path class="ear" d="M-42-78l2-14 8 10z" fill="#7a5230"/><path d="M-38-80l2-26M-36-94l10-12M-36-94l-12-10" stroke="#5a3a1e" stroke-width="3" fill="none"/></g></g>
      <text class="mark" x="330" y="70" font-size="34" font-weight="700" fill="#a32a2a"></text></svg>
      <button type="button" class="btn tap">살금살금 (꾹 누르기)</button></div>`);
    box.replaceChildren(el);
    const $ = (q) => el.querySelector(q);
    const btn = $('button');
    const press = (v) => (e) => { if (e.type.startsWith('key') && e.key !== ' ' && e.key !== 'Enter') return; if (e.type !== 'blur' && e.type !== 'pointerleave') e.preventDefault(); if (hold && !v && held < 0.25 && !over) $('.score').textContent = '톡톡 누르지 말고 꾹 누르고 있어요'; if (v && !hold) held = 0; hold = v; if (v) btn.classList.remove('tap'); };
    btn.addEventListener('pointerdown', press(true)); btn.addEventListener('keydown', press(true));
    ['pointerup', 'pointerleave', 'pointercancel', 'keyup', 'blur'].forEach((t) => btn.addEventListener(t, press(false)));
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
    const show = () => {
      $('.head').setAttribute('transform', mode === 'eat' ? 'rotate(-68 -30 -46)' : '');
      $('.sky').setAttribute('fill', { eat: '#cfe8c4', warn: '#f7e3a1', look: '#f3b9ae' }[mode]); // 가도 될 때는 초록, 멈출 때는 빨강
      $('.mark').textContent = mode === 'warn' ? '?' : mode === 'look' ? '!' : '';
      $('.score').textContent = `${{ eat: '사슴이 풀을 뜯고 있어요', warn: '귀를 세웠어요. 멈출 준비!', look: '고개를 들었어요. 멈춰요!' }[mode]} · 들킨 횟수 ${seen}`;
    };
    const finish = (score, text) => { over = true; stop(); $('.score').textContent = text; setTimeout(() => done(score), 1000); };
    const stop = loop((dt) => {
      if (over) return;
      left -= dt; grace -= dt; held += dt;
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
const TOOLS = { hoe: '돌괭이<br>🌿 잡초', water: '물 주기<br>🟤 마른 흙', shout: '쫓기<br>🐦 새' };
export const farm = {
  how: '아래에서 도구를 고르고, 문제가 생긴 밭을 누릅니다. 40초 동안 밭을 지킵니다.',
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
      else { const p = plots[b.dataset.i]; if (p.bad && TROUBLE[p.bad][2] === tool) p.bad = null; else if (p.bad) { p.wait -= 1; shake(b); shake(el.querySelector(`[data-tool="${TROUBLE[p.bad][2]}"]`)); } } // 도구가 다르면 밭과 알맞은 도구가 함께 흔들려요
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
export function combFit(drawn, guides = GUIDES) { // 점선을 얼마나 덮었는지, 얼마나 벗어났는지
  const dots = guides.flatMap((g) => along(g));
  const near = (p, list, d) => list.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) <= d);
  const cover = dots.filter((p) => near(p, drawn, 13)).length / dots.length;
  return { cover, stray: drawn.length ? drawn.filter((p) => !near(p, dots, 22)).length / drawn.length : 1 };
}
export function combScore(drawn, guides) {
  const { cover, stray } = combFit(drawn, guides);
  return cover >= 0.9 && stray < 0.12 ? 3 : cover >= 0.7 && stray < 0.35 ? 2 : cover >= 0.35 ? 1 : 0;
}
export const comb = {
  how: '점선 세 줄을 손가락으로 따라 긋습니다. 다 그으면 ‘굽기’를 누릅니다.',
  play(box, done, opts = {}) {
    const el = h(`<div class="game"><p class="score" aria-live="polite">점선을 손가락으로 따라 그려요</p><canvas width="480" height="300"></canvas><div class="row"><button type="button" class="btn quiet">다시 하기</button><button type="button" class="btn">${opts.end ?? '굽기'}</button></div></div>`);
    box.replaceChildren(el);
    const guides = opts.guides ?? GUIDES;
    const cv = el.querySelector('canvas'); const c = cv.getContext('2d');
    let lines = []; let on = false; const end = opts.end ?? '굽기';
    const say = (x) => { el.querySelector('.score').textContent = x; };
    const drawn = () => lines.flatMap((l) => (l.length > 1 ? along(l) : l));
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
    ['pointerup', 'pointercancel'].forEach((t) => cv.addEventListener(t, () => {
      if (!on) return;
      on = false; const { cover, stray } = combFit(drawn(), guides);
      say(stray >= 0.12 ? '점선에서 벗어났어요. 다시 해도 돼요' : cover >= 0.9 ? `점선을 모두 덮었어요! 이제 ‘${end}’${josa(end, '을/를')} 눌러요` : `점선을 ${Math.round(cover * 100)}% 덮었어요`);
    }));
    const [again, bake] = el.querySelectorAll('button');
    again.addEventListener('click', () => { lines = []; draw(); say('점선을 손가락으로 따라 그려요'); });
    bake.addEventListener('click', () => { if (!lines.length) { say('먼저 점선을 따라 그려요'); return; } bake.disabled = true; done(combScore(drawn(), guides)); });
    draw();
    const path = along(guides[0], 3); let at0 = 0;
    const stop = loop((dt) => { // 그리기 시작할 때까지 손가락이 첫 줄을 따라가며 보여 줘요
      if (lines.length) { stop(); return; }
      at0 = (at0 + dt * 55) % (path.length + 30); draw();
      const p = path[Math.min(path.length - 1, Math.floor(at0))];
      c.strokeStyle = opts.ink ?? '#3d1f10'; c.globalAlpha = 0.35; c.beginPath(); path.slice(0, Math.floor(at0) + 1).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.globalAlpha = 1;
      c.font = '44px sans-serif'; c.fillText('👆', p[0] - 20, p[1] + 44);
    });
    return stop;
  },
};
// ── 골라 따기: 다 익은 것(또는 맞는 것)만 골라 눌러요 ──
export const reap = {
  how: '누렇게 익은 이삭만 누릅니다. 푸른 이삭은 그대로 둡니다.',
  play(box, done, opts = {}) {
    const [yes, no] = opts.pair ?? [['🌾', '익었어요'], ['🌱', '덜 익었어요']];
    let time = 30; let gap = 0.8; let left = 12; let got = 0; let miss = 0; let over = false;
    const cells = Array.from({ length: 9 }, () => ({ kind: null, wait: 0 }));
    const el = h(`<div class="game"><p class="which"><b>눌러요 ${yes[0]} ${yes[1]}</b> <span>그냥 둬요 ${no[0]} ${no[1]}</span></p><p class="score"></p><div class="plots">${cells.map((_, i) => `<button type="button" class="plot" data-i="${i}"></button>`).join('')}</div></div>`);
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
    el.addEventListener('click', (e) => { const b = e.target.closest('.plot'); if (!b || over) return; const x = cells[b.dataset.i]; if (x.kind === 'yes') got += 1; else if (x.kind === 'no') { miss += 1; shake(b); } x.kind = null; draw(); });
    draw();
    return () => { over = true; stop(); };
  },
};

// ── 붓기: 누르고 있다가 표시한 높이에서 손을 떼요 ──
const MOLD = 'M240 26q10 30 14 62 4 18 26 34 14 14 0 34-14 22-22 34l-4 40h-28l-4-40q-8-12-22-34-14-20 0-34 22-16 26-34 4-32 14-62z'; // 비파를 닮은 칼 모양
export const cast = {
  how: '단추를 꾹 누르면 쇳물이 차오릅니다. 노란 칸까지 차면 손을 뗍니다. 한가운데 흰 줄이면 더 좋습니다. 세 번 붓습니다.',
  play(box, done, opts = {}) {
    let level = 0; let hold = false; let down = false; let turn = 0; let hit = 0; let great = 0; let wait = 0; let goal = 0.7; let over = false;
    const el = h(`<div class="game"><p class="score" aria-live="polite">첫 번째예요</p>
      <svg viewBox="0 0 480 260"><path d="M150 14h180v232h-180z" fill="#8a7f72"/><clipPath id="mold"><path d="${MOLD}"/></clipPath><path d="${MOLD}" fill="#2d2a26"/><rect class="fill" x="170" width="140" clip-path="url(#mold)" fill="${opts.color ?? '#f0742c'}"/><g class="pot" transform="translate(350 24)"><path d="M-34-14h58v26q0 16-16 16h-26q-16 0-16-16z" fill="#4d565c"/></g><path class="flow" d="M314 24Q250 10 240 60V228" stroke="${opts.color ?? '#f0742c'}" stroke-width="9" fill="none" clip-path="url(#mold)" opacity="0"/><rect class="goal" x="180" width="120" fill="none" stroke="#f2b63c" stroke-width="6"/><rect class="best" x="176" width="128" height="4" fill="#fff"/></svg>
      <button type="button" class="btn tap">${opts.verb ?? '붓기'} (꾹 누르기)</button></div>`);
    box.replaceChildren(el);
    const $ = (q) => el.querySelector(q); const btn = $('button');
    const size = () => 0.16 - turn * 0.025;
    const draw = () => {
      $('.pot').setAttribute('transform', `translate(350 24) rotate(${hold ? -38 : 0})`); $('.flow').setAttribute('opacity', hold ? 1 : 0);
      $('.fill').setAttribute('y', 230 - level * 200); $('.fill').setAttribute('height', level * 200);
      $('.goal').setAttribute('y', 230 - (goal + size()) * 200); $('.goal').setAttribute('height', size() * 200); $('.best').setAttribute('y', 228 - (goal + size() / 2) * 200);
    };
    const release = () => {
      down = false; if (!hold || over) return;
      hold = false;
      if (level < 0.08) { level = 0; $('.score').textContent = '손을 떼지 말고 꾹 누르고 있어요'; return; }
      turn += 1;
      const s = 0.16 - (turn - 1) * 0.025;
      const ok = level >= goal - 0.015 && level <= goal + s + 0.015;
      const best = Math.abs(level - goal - s / 2) <= 0.02; hit += ok; great += best; wait = 0.9;
      $('.score').textContent = best ? '탁월해요! 한가운데예요.' : ok ? '딱 맞았어요!' : level < goal ? '조금 모자라요.' : '넘쳤어요!';
    };
    const press = (e) => { if (e.type === 'keydown' && e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); down = true; if (wait <= 0 && !over) { hold = true; btn.classList.remove('tap'); } };
    btn.addEventListener('pointerdown', press); btn.addEventListener('keydown', press);
    ['pointerup', 'pointerleave', 'pointercancel', 'keyup', 'blur'].forEach((x) => btn.addEventListener(x, release));
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
    const stop = loop((dt) => {
      if (over) return;
      if (wait > 0) { wait -= dt; if (wait <= 0) { if (turn === 3) { over = true; stop(); done(hit, great); return; } level = 0; hold = down; goal = 0.45 + Math.random() * 0.35; $('.score').textContent = `${turn + 1}번째예요`; } }
      if (hold) { level += dt * (0.3 + turn * 0.08 + level * 0.25); if (level >= 1) { level = 1; release(); } }
      draw();
    });
    draw();
    return () => { over = true; stop(); };
  },
};

// ── 장단 맞추기: 표시가 한가운데 올 때 눌러요. 누르면 하는 일(노 젓기, 메 치기…)이 그대로 보여요 ──
const line = (x1, y1, x2, y2, c, w) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
const folk = (x, y, lean = 0, k = 1, c = '#26302a') => `<g transform="translate(${x} ${y}) rotate(${lean}) scale(${k})"><circle cx="0" cy="-50" r="9" fill="${c}"/><path d="M-12 0l4-38q8-7 16 0l4 38z" fill="${c}"/></g>`;
const rope = (x1, y1, x2, y2, jam) => (jam ? `<path d="M${x1} ${y1}Q${x1 + 26} ${(y1 + y2) / 2 - 24} ${(x1 + x2) / 2} ${(y1 + y2) / 2}T${x2} ${y2}" stroke="#b3261a" stroke-width="5" fill="none"/><path d="M${(x1 + x2) / 2 - 14} ${(y1 + y2) / 2}q14-24 24 0t-24 6" stroke="#b3261a" stroke-width="5" fill="none"/>` : line(x1, y1, x2, y2, '#8a6238', 4));
// d: 때가 될 때까지 남은 정도(0이면 지금), k: 해낸 만큼(0~1), hit: 방금 맞힘, jam: 엉킴
const ACTS = {
  crane: ({ d, k, hit, jam }) => { // 거중기: 줄을 당길 때마다 돌이 올라가요
    const y = 150 - k * 88 + (jam ? Math.sin(d * 60) * 3 : 0); const lean = hit ? 24 : 6 + d * 8;
    return `<path d="M0 214h480v26H0z" fill="#8b9a74"/><path d="M286 62h110v152H286z" fill="#b7ada0" opacity=".35"/>
      ${line(140, 214, 176, 24, '#6b4a2a', 11)}${line(340, 214, 304, 24, '#6b4a2a', 11)}${line(160, 22, 320, 22, '#6b4a2a', 13)}
      ${[196, 224, 256, 284].map((x) => `${line(x, 40, x, y - 20, '#8a6238', 3)}<circle cx="${x}" cy="38" r="10" fill="#3d3228"/><circle cx="${x}" cy="${y - 20}" r="9" fill="#3d3228"/>`).join('')}
      ${line(186, y - 10, 294, y - 10, '#6b4a2a', 8)}<rect x="196" y="${y}" width="88" height="46" rx="4" fill="#a59c90" stroke="#6f675d" stroke-width="3"/>
      <path d="M150 62h36M294 62h36" stroke="#b23a12" stroke-width="4" stroke-dasharray="4 6"/>
      ${rope(188, 32, 72, 176, jam)}${rope(292, 32, 408, 176, jam)}${folk(62, 216, -lean)}${folk(30, 216, -lean, 0.9)}${folk(418, 216, lean)}${folk(450, 216, lean, 0.9)}`;
  },
  row: ({ d, side, k, hit, jam }) => { // 노 젓기: 맞을 때마다 배가 섬으로 다가가요
    const x = 70 + k * 210; const a = jam ? 0 : side * d * 34;
    return `<path d="M0 0h480v150H0z" fill="#cfe3ea"/><path d="M380 150q46-70 100-46v46z" fill="#6f8a5a"/><path d="M0 146h480v94H0z" fill="#4b7d92"/>
      <g transform="translate(${x} 160) rotate(${jam ? Math.sin(d * 14) * 14 : 0})">${[-34, 0, 34].map((q, i) => folk(q, -4, a / 3, 0.75)).join('')}<path d="M-78-10h156q-16 40-50 40h-60q-34 0-46-40z" fill="#5d4128"/>
      ${[-34, 0, 34].map((q, i) => `<g transform="translate(${q} 2) rotate(${jam ? (i - 1) * 40 : a})">${line(0, 0, 0, 52, '#c99a5f', 6)}<path d="M-6 44h12v18h-12z" fill="#c99a5f"/></g>`).join('')}</g>
      ${hit ? [-40, 0, 40].map((q) => `<path d="M${x + q - 12} 214q-8-18-18-20M${x + q + 8} 214q6-20 16-22" stroke="#fff" stroke-width="4" fill="none"/>`).join('') : ''}`;
  },
  pound: ({ d, k, hit, jam }) => { // 땅 다지기: 줄에 매단 무거운 돌이 쿵 떨어져요
    const top = 208 - k * 34; const y = top - 34 - (jam ? 40 : d * 74); const tilt = jam ? 16 : 0;
    return `<path d="M0 214h480v26H0z" fill="#8b7a55"/>${Array.from({ length: Math.round(k * 10) }, (_, i) => `<rect x="150" y="${210 - i * 3.6}" width="180" height="4" fill="${i % 2 ? '#a5835a' : '#8a6b45'}"/>`).join('')}
      ${rope(214, y + 8, 92, 172, jam)}${rope(266, y + 8, 388, 172, jam)}<g transform="rotate(${tilt} 240 ${y})"><rect x="208" y="${y}" width="64" height="34" rx="8" fill="#8f877f" stroke="#5d5750" stroke-width="3"/></g>
      ${[34, 78].map((x) => folk(x, 216, -4 - d * 18, 0.8)).join('')}${[402, 446].map((x) => folk(x, 216, 4 + d * 18, 0.8)).join('')}
      ${hit ? '<path d="M196 206l-26-14M190 212l-34-2M284 206l26-14M290 212l34-2" stroke="#e6dcc4" stroke-width="5" stroke-linecap="round"/>' : ''}`;
  },
  forge: ({ d, k, hit, jam }) => { // 메 치기: 맞을 때마다 쇳덩이가 괭이 모양이 되어 가요
    const w = 34 + k * 52; const hgt = 34 - k * 20;
    return `<path d="M0 214h480v26H0z" fill="#4a3a30"/><path d="M190 214l16-44h-22v-20h134v20h-24l16 44z" fill="#4d565c"/>
      <path d="M${240 - w} ${150}v${-hgt}h${w * 1.3}l${w * 0.7} ${hgt * 0.3}v${hgt * 0.7}z" fill="${hit ? '#ffb347' : '#e8622a'}"/>
      ${folk(372, 216, jam ? 12 : 0, 1.3)}<g transform="translate(352 150) rotate(${jam ? 62 : d * 58})">${line(0, 0, -104, -16, '#8a6238', 8)}<rect x="-126" y="-38" width="32" height="42" rx="4" fill="#33393d"/></g>
      ${hit ? [-50, -25, 0, 25, 50].map((q) => line(240 + q * 0.6, 112, 240 + q * 1.5, 84 - (q % 2) * 6, '#ffd36b', 5)).join('') : ''}`;
  },
  drum: ({ d, k, hit, jam }) => { // 북 치기: 맞을 때마다 등이 하나씩 켜져요
    const lit = Math.round(k * 10);
    return `<path d="M0 0h480v240H0z" fill="#26364a"/><path d="M0 214h480v26H0z" fill="#3b4a3a"/>${line(20, 26, 460, 26, '#8a6238', 3)}
      ${Array.from({ length: 10 }, (_, i) => `<ellipse cx="${42 + i * 44}" cy="46" rx="14" ry="17" fill="${i < lit ? '#ffcf5c' : '#55606c'}"/>`).join('')}
      ${line(196, 214, 218, 180, '#6b4a2a', 9)}${line(284, 214, 262, 180, '#6b4a2a', 9)}<circle cx="240" cy="144" r="52" fill="#a5303a"/><circle cx="240" cy="144" r="42" fill="#efe0c0"/>
      ${folk(368, 216, 0, 1.3)}<g transform="translate(346 150) rotate(${jam ? 60 : d * 52})">${line(0, 0, -78, 0, '#c99a5f', 8)}<circle cx="-82" cy="0" r="10" fill="#8a3a2a"/></g>
      ${hit ? '<path d="M176 104q-24 40 0 80M158 92q-34 52 0 104" stroke="#ffe9b0" stroke-width="5" fill="none" stroke-linecap="round"/>' : ''}`;
  },
};
export const rhythm = {
  how: '표시가 막대 한가운데 올 때마다 한 번씩 누릅니다. 마구 누르면 엉켜서 그 장단을 놓칩니다.',
  play(box, done, opts = {}) {
    const N = 10; const HALF = 0.13; const BEST = 0.032;
    let x = 0; let dir = 1; let turn = 0; let hit = 0; let great = 0; let used = false; let jam = false; let flash = 0; let practice = true; let over = false;
    const el = h(`<div class="game"><p class="score" aria-live="polite">연습 한 번 해 볼까요?</p>
      <svg viewBox="0 0 480 290"><path d="M0 0h480v240H0z" fill="#dfe8ea"/><g class="act"></g><rect y="240" width="480" height="50" fill="#e6ebea"/>
      <rect x="40" y="260" width="400" height="20" rx="10" fill="#5d676b"/><rect x="${40 + (0.5 - HALF) * 400}" y="260" width="${HALF * 800}" height="20" rx="6" fill="#f2b63c"/><rect x="${40 + (0.5 - BEST) * 400}" y="256" width="${BEST * 800}" height="28" rx="3" fill="#fff" stroke="#b23a12" stroke-width="2"/><path class="mark" d="M0 258l-12-17h24z" fill="#b23a12"/></svg>
      <button type="button" class="btn">${opts.verb ?? '젓기'}</button></div>`);
    box.replaceChildren(el);
    const $ = (q) => el.querySelector(q); const btn = $('button'); const say = (v) => { $('.score').textContent = v; };
    const draw = () => {
      $('.mark').setAttribute('transform', `translate(${40 + x * 400} 0)`);
      $('.act').innerHTML = ACTS[opts.act ?? 'row']({ d: Math.min(1, Math.abs(x - 0.5) * 2), side: x < 0.5 ? -1 : 1, k: hit / N, hit: flash > 0, jam });
    };
    const stop = loop((dt) => {
      if (over) return;
      flash -= dt;
      if (practice === 'wait') { draw(); return; } // 연습: 한가운데서 멈춰 누를 때까지 기다려요
      const was = x;
      x += dir * dt * (practice ? 0.5 : 0.72 + turn * 0.025);
      if (practice === true && was < 0.5 && x >= 0.5) { x = 0.5; practice = 'wait'; btn.classList.add('tap'); say('지금이에요! 눌러 봐요'); }
      if (x > 1 || x < 0) {
        x = x > 1 ? 1 : 0; dir = -dir;
        if (practice === 'go') { practice = false; say(`시작! 남은 장단 ${N}번`); } else if (!practice) {
          turn += 1;
          if (!used) say(`놓쳤어요. 남은 장단 ${N - turn}번`);
          if (turn === N) { over = true; stop(); say(`다 했어요! ${hit}번 맞았어요`); setTimeout(() => done(hit >= 9 ? 3 : hit >= 6 ? 2 : hit >= 3 ? 1 : 0, great), 900); }
        }
        used = false; jam = false;
      }
      draw();
    });
    btn.addEventListener('click', () => {
      if (over || jam) return;
      const off = Math.abs(x - 0.5);
      if (practice) { if (practice !== 'go' && off <= HALF) { practice = 'go'; used = true; flash = 0.25; btn.classList.remove('tap'); say('좋아요! 바로 이때예요'); } else if (!used) say('아직이에요. 한가운데 올 때까지 기다려요'); return; }
      if (used && flash > 0) return; // 한 번 누르려다 두 번 눌린 것은 봐줘요
      if (!used && off <= HALF + 0.01) {
        used = true; hit += 1; flash = 0.25; const best = off <= BEST + 0.004; great += best;
        say(`${best ? '탁월해요!' : '딱 맞았어요!'} 남은 장단 ${N - turn - 1}번`);
      } else { const late = !used && (x - 0.5) * dir > 0; used = true; jam = true; say(late ? '조금 늦었어요! 다음 장단을 기다려요' : opts.jam ?? '너무 서둘러서 엉켰어요!'); }
    });
    draw();
    return () => { over = true; stop(); };
  },
};

// ── 봉수: 바다에서 벌어진 일을 보고, 정해진 개수만큼 불을 피워요 ──
const FIRES = ['평안해요', '적의 배가 나타났어요', '바닷가 가까이 왔어요', '뭍에 올라왔어요', '싸움이 벌어졌어요'];
const ship = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-34 0h68l-12 18h-44z" fill="#3d2f27"/><path d="M-3-44h30v38h-30z" fill="#b3463a"/><path d="M-5-48v48" stroke="#3d2f27" stroke-width="4"/></g>`;
export const beacon = {
  how: '바다를 살펴보고, 알맞은 개수만큼 봉수대에 불을 피웁니다.',
  play(box, done) {
    const order = [0, 1, 2, 3, 4].sort(() => Math.random() - 0.5); let n = 0; let right = 0; let lit = 0; let busy = false; let timer;
    const el = h(`<div class="game"><p class="score" aria-live="polite"></p><svg viewBox="0 0 480 210"></svg>
      <ol class="fires">${FIRES.map((x, i) => `<li>${'🔥'.repeat(i + 1)} <span>${x}</span></li>`).join('')}</ol>
      <div class="signals">${FIRES.map((_, i) => `<button type="button" class="sig" data-i="${i}" aria-label="불 ${i + 1}개">🔥</button>`).join('')}</div><button type="button" class="btn">신호 보내기</button></div>`);
    box.replaceChildren(el);
    const $ = (q) => el.querySelector(q); const say = (x) => { $('.score').textContent = x; };
    const draw = () => el.querySelectorAll('.sig').forEach((b, i) => b.classList.toggle('lit', i < lit));
    const start = () => {
      lit = 0; busy = false; draw(); const k = order[n];
      say(`${n + 1}번째 · 불을 몇 개 피울까요?`);
      $('.fires').classList.toggle('hide', n > 2); // 네 번째부터는 외운 대로 해요
      $('svg').innerHTML = `<path d="M0 0h480v84H0z" fill="#cfe3ea"/><path d="M0 84h480v126H0z" fill="#4b7d92"/><path d="M0 210V120q90-6 150 40 30 26 40 50z" fill="#d9c79a"/><path d="M0 210v-70q50 0 84 70z" fill="#6f8a5a"/>
        ${[() => `<g transform="translate(330 140)"><path d="M-30 0h60l-10 14h-40z" fill="#8a6238"/>${folk(0, 0, 0, 0.6)}</g>`, () => ship(330, 80, 0.45) + ship(392, 82, 0.45), () => ship(236, 138, 1) + ship(330, 128, 0.9), () => ship(214, 170, 1.1) + [110, 136, 162].map((x) => folk(x, 178, 0, 0.7, '#b3463a')).join(''), () => ship(236, 170, 1.1) + [126, 154].map((x) => folk(x, 182, -10, 0.7, '#b3463a')).join('') + [62, 90].map((x) => folk(x, 186, 10, 0.7)).join('') + '<text x="96" y="132" font-size="34">💥</text>'][k]()}`;
    };
    el.addEventListener('click', (e) => { const b = e.target.closest('.sig'); if (!b || busy) return; const i = Number(b.dataset.i) + 1; lit = lit === i ? i - 1 : i; draw(); });
    $('.btn').addEventListener('click', () => {
      if (busy) return;
      if (!lit) { say('불을 눌러서 피워요'); return; }
      busy = true; const k = order[n]; const ok = lit === k + 1; right += ok; n += 1;
      say(ok ? `맞았어요! ${FIRES[k]}, 불 ${k + 1}개` : `불 ${k + 1}개가 맞아요. ‘${FIRES[k]}’`);
      timer = setTimeout(() => (n === 5 ? done(right === 5 ? 3 : right >= 3 ? 2 : right >= 1 ? 1 : 0) : start()), 2000);
    });
    start();
    return () => clearTimeout(timer);
  },
};

// ── 신호 외우기: 켜진 차례대로 눌러요 ──
export const signal = {
  how: '불이 켜지는 차례를 보고 똑같이 누릅니다. 갈수록 길어집니다.',
  play(box, done, opts = {}) {
    const icons = opts.icons ?? ['🔥', '🔥', '🔥', '🔥', '🔥'];
    let round = 0; let win = 0; let seq = []; let at = 0; let ready = false; let shown = false; let timers = [];
    const el = h(`<div class="game"><p class="score" aria-live="polite">잘 보세요</p><div class="signals">${icons.map((x, i) => `<button type="button" class="sig" data-i="${i}" aria-label="${i + 1}번">${x}</button>`).join('')}</div></div>`);
    box.replaceChildren(el);
    const btns = [...el.querySelectorAll('.sig')]; const say = (x) => { el.querySelector('.score').textContent = x; };
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const start = () => {
      ready = shown = false; at = 0; seq = Array.from({ length: 3 + round }, () => Math.floor(Math.random() * icons.length)); say(`👀 ${round + 1}번째 신호예요. 눈으로 봐요`);
      seq.forEach((x, i) => { later(() => btns[x].classList.add('lit'), 700 + i * 750); later(() => btns[x].classList.remove('lit'), 1200 + i * 750); });
      later(() => { ready = shown = true; say('👆 이제 똑같이 눌러요'); }, 800 + seq.length * 750);
    };
    el.addEventListener('click', (e) => {
      const b = e.target.closest('.sig'); if (!b) return;
      if (!ready) { if (at < seq.length && !shown) say('아직이에요. 끝까지 보고 눌러요'); return; }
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
  how: '셈을 해서 알맞은 답을 누릅니다. 다섯 문제입니다. 시간은 넉넉합니다.',
  play(box, done, opts = {}) {
    let n = 0; let right = 0; let over = false; let timer;
    const unit = opts.unit ?? '냥'; const goods = opts.goods ?? ['베', '소금', '그릇'];
    const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    const el = h('<div class="game"><p class="score"></p><div class="wares"></div><p class="ask"></p><div class="cards"></div></div>');
    box.replaceChildren(el);
    const start = () => {
      const g = goods[n % goods.length]; const [a, b] = [R(3, 9), R(3, 8)]; const kind = n % 3;
      const paid = Math.ceil((a * b) / 10) * 10 + 10;
      const [ask, ans] = kind === 0 ? [`${g} 하나에 ${a}${unit}이에요. ${b}개를 사면 모두 얼마일까요?`, a * b] : kind === 1 ? [`${g} ${b}개 값이 ${a * b}${unit}이에요. 하나에 얼마일까요?`, a] : [`${g} 값 ${a * b}${unit}을 내려고 ${paid}${unit}을 주었어요. 얼마를 돌려받을까요?`, paid - a * b];
      const ware = (x) => `<span>${g}<b>${x}</b></span>`; const coin = (x) => `<span class="coin">${x}${unit}</span>`; // 물건과 돈을 그림으로 늘어놓아요
      el.querySelector('.wares').innerHTML = kind === 0 ? ware(a + unit).repeat(b) : kind === 1 ? `${ware('?').repeat(b)} = ${coin(a * b)}` : `낸 돈 ${coin(paid)} 값 ${coin(a * b)} 거스름돈 ${coin('?')}`;
      const set = new Set([ans]); while (set.size < 4) { const x = ans + R(-6, 6); if (x > 0) set.add(x); }
      el.querySelector('.score').textContent = `${n + 1}번째 · 맞음 ${right}`; el.querySelector('.ask').textContent = ask;
      const list = el.querySelector('.cards'); list.innerHTML = [...set].sort((x, y) => x - y).map((x) => `<button type="button" class="option" data-v="${x}">${x}${unit}</button>`).join('');
      list.onclick = (e) => { const b2 = e.target.closest('.option'); if (!b2 || over) return; over = true; const ok = Number(b2.dataset.v) === ans; right += ok; b2.classList.add(ok ? 'right' : 'wrong'); list.querySelector(`[data-v="${ans}"]`).classList.add('right'); timer = setTimeout(() => { over = false; n += 1; if (n === 5) done(right === 5 ? 3 : right >= 3 ? 2 : right >= 1 ? 1 : 0); else start(); }, 1100); };
    };
    start();
    return () => clearTimeout(timer);
  },
};
export const GAMES = { knap, hut, hunt, farm, comb, reap, cast, rhythm, signal, beacon, sums };
