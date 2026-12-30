// 교사용 화면이에요. 시대를 고르면 그 시대로 바로 가는 QR과 퀴즈 정답을 보여 줘요.
import { ERAS, ERA_ORDER } from './content/index.js';
import { TOPICS } from './content/quizzes.js';
import qrcode from './vendor/qrcode.js';

const app = document.getElementById('app');
const dialog = document.getElementById('dialog');
// 지금 열린 주소를 기준으로 만들어서, 게임 주소가 바뀌어도 고칠 것이 없어요
const link = (era) => new URL(era ? `./?era=${era}` : './', location.href).href;
const qr = (text) => {
  const code = qrcode(0, 'M');
  code.addData(text); code.make();
  return code.createSvgTag({ cellSize: 4, margin: 16, scalable: true, alt: '게임으로 가는 QR' });
};

const question = (q, i) => `<section><p><strong>${i + 1}. ${q.ask}</strong></p>
  <ul>${q.options.map((o, k) => `<li class="option ${k ? '' : 'right'}">${k ? '' : '<b>정답:</b> '}${o}</li>`).join('')}</ul><p class="soft">${q.why}</p></section>`;
const card = (t) => `<article><h3>${t.icon} ${t.name}${t.level === 'deep' ? ' <span class="level">조금 어려워요</span>' : ''}</h3>${t.q.map(question).join('')}</article>`;
const answers = (era) => `<h2>${ERAS[era].name}</h2>${TOPICS.filter((t) => t.era === era).map(card).join('')}`;

app.innerHTML = `<div class="teacher">
  <div class="panel tools">
    <label for="era">시대 고르기</label>
    <select id="era"><option value="">모든 시대 (게임 첫 화면)</option>${ERA_ORDER.map((id) => `<option value="${id}">${ERAS[id].name}</option>`).join('')}</select>
    <button type="button" class="qr" aria-label="QR 크게 보기"></button>
    <p class="soft" id="what"></p>
    <p class="url"></p>
    <div class="row"><button type="button" class="btn" id="big">QR 크게 보기</button><button type="button" class="btn quiet" id="copy">주소 복사하기</button></div>
  </div>
  <div class="panel answers">
    <p class="fact"><b>알아 두기</b> 이 화면은 비밀번호가 없습니다. 주소를 아는 학생은 정답을 볼 수 있으니, 학생에게는 QR이나 게임 주소만 알려 주십시오.</p>
    <p class="soft">주제마다 문제가 두 개 있습니다. 하나를 틀리면 나중에 다른 문제로 다시 묻습니다. 보기의 차례는 게임에서 섞입니다.</p>
    <div class="cards" id="list"></div>
  </div></div>`;

const $ = (q) => app.querySelector(q);
const select = $('#era');
function draw() {
  const era = select.value;
  $('.qr').innerHTML = qr(link(era));
  $('.url').textContent = link(era);
  $('#what').textContent = era ? `첫 화면에 ‘${ERAS[era].name}’ 단추가 나옵니다. 성별과 나이를 고르면 바로 시작합니다.` : '게임 첫 화면이 열립니다. 구석기부터 차례로 살거나 시대를 고릅니다.';
  $('#list').innerHTML = (era ? [era] : ERA_ORDER).map(answers).join('');
  $('#copy').textContent = '주소 복사하기';
}
function big() {
  const era = select.value;
  dialog.innerHTML = `<div class="dhead"><h2>${era ? ERAS[era].name : '70만 년째 환생 중'}</h2><button type="button">닫기</button></div><div class="big">${qr(link(era))}</div><p class="url">${link(era)}</p>`;
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.showModal();
}
select.addEventListener('change', () => { draw(); window.scrollTo(0, 0); });
$('.qr').addEventListener('click', big);
$('#big').addEventListener('click', big);
$('#copy').addEventListener('click', async (e) => {
  try { await navigator.clipboard.writeText(link(select.value)); e.target.textContent = '복사했습니다'; } catch { e.target.textContent = '위의 주소를 길게 눌러 복사해 주십시오'; }
});
draw();
