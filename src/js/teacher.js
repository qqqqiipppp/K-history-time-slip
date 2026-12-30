// 교사용 화면이에요. 시대를 고르면 그 시대로 바로 가는 QR과 퀴즈 정답을 보여 줘요.
import { ERAS, ERA_ORDER } from './content/index.js';
import { TOPICS } from './content/quizzes.js';
import qrcode from './vendor/qrcode.js';

const app = document.getElementById('app');
const dialog = document.getElementById('dialog');
// 지금 열린 주소를 기준으로 만들어서, 게임 주소가 바뀌어도 고칠 것이 없어요
const link = (era) => new URL(era === 'try' ? './?try=bridge' : era ? `./?era=${era}` : './', location.href).href;
const nameOf = (era) => (era === 'try' ? '금 간 다리' : era ? ERAS[era].name : '70만 년째 환생 중');
const qr = (text) => {
  const code = qrcode(0, 'M');
  code.addData(text); code.make();
  return code.createSvgTag({ cellSize: 4, margin: 16, scalable: true, alt: '게임으로 가는 QR' });
};

const question = (q, i) => `<section><p><strong>${i + 1}. ${q.ask}</strong></p>
  <ul>${q.options.map((o, k) => `<li class="option ${k ? '' : 'right'}">${k ? '' : '<b>정답:</b> '}${o}</li>`).join('')}</ul><p class="soft">${q.why}</p></section>`;
const card = (t) => `<article><h3>${t.icon} ${t.name}${t.level === 'deep' ? ' <span class="level">조금 어려워요</span>' : ''}</h3>${t.q.map(question).join('')}</article>`;
const LESSON = `<h2>금 간 다리: 40분 수업</h2>
  <article><h3>흐름</h3><ul>
    <li class="option"><b>4분</b> QR로 들어가기. “두 번 고르고, 고른 일이 어떻게 돌아오는지 보세요.”</li>
    <li class="option"><b>8분</b> 혼자 한 판. 장면 세 개, 선택 두 번. 모두 같은 장면에서 시작하고 끝납니다.</li>
    <li class="option"><b>7분</b> 마지막 화면의 물음 두 개에 종이로 답하기</li>
    <li class="option"><b>6분</b> ‘다르게 골라 보기’로 다른 갈래 한 판 더</li>
    <li class="option"><b>10분</b> 짝과 갈래를 견주고 다 함께 이야기하기</li>
    <li class="option"><b>5분</b> 여유</li></ul></article>
  <article><h3>이야기 나눌 물음과 답의 예</h3>
    <section><p><strong>바로 알린 사람과 숨긴 사람에게 뒤에 일어난 일은 어떻게 달랐나요?</strong></p><p class="soft">숨기면 큰물에 다리가 무너지고 이웃들이 한 해 내내 먼 길로 돌아갑니다. 나중에 털어놓아도 이 일은 없어지지 않습니다.</p></section>
    <section><p><strong>옛 책에서 확인할 수 있는 것은 무엇인가요?</strong></p><p class="soft">『화성성역의궤』에 공사에 참여한 장인들의 이름과 일한 날이 있습니다. 마루와 부풀이, 다리 이야기는 지어낸 것입니다.</p></section>
    <section><p><strong>나라에서는 왜 장인의 이름과 일한 날을 적었을까요?</strong></p><p class="soft">정해진 답은 없습니다. 품삯을 정확하게 주는 일, 공사를 책임지는 일과 이어서 생각하게 해 주십시오.</p></section></article>
  <article><h3>알아 두기</h3><p>학생의 이름이나 답은 모으지 않고, 기기에도 저장하지 않습니다. 시간은 글자 수로 어림한 것이라 첫 수업에서 재어 보고 고쳐 주십시오.</p></article>`;
const answers = (era) => `<h2>${ERAS[era].name}</h2>${TOPICS.filter((t) => t.era === era).map(card).join('')}`;

app.innerHTML = `<div class="teacher">
  <div class="panel tools">
    <label for="era">시대 고르기</label>
    <select id="era"><option value="">모든 시대 (게임 첫 화면)</option><option value="try">40분 수업: 금 간 다리</option>${ERA_ORDER.map((id) => `<option value="${id}">${ERAS[id].name}</option>`).join('')}</select>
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
  $('#what').textContent = era === 'try' ? '모두 석수 마루로 시작해 같은 장면에서 멈춥니다. 오른쪽에 수업 흐름이 있습니다.' : era ? `첫 화면에 ‘${ERAS[era].name}’ 단추가 나옵니다. 성별과 나이를 고르면 바로 시작합니다.` : '게임 첫 화면이 열립니다. 구석기부터 차례로 살거나 시대를 고릅니다.';
  $('#list').innerHTML = era === 'try' ? LESSON : (era ? [era] : ERA_ORDER).map(answers).join('');
  $('#copy').textContent = '주소 복사하기';
}
function big() {
  const era = select.value;
  dialog.innerHTML = `<div class="dhead"><h2>${nameOf(era)}</h2><button type="button">닫기</button></div><div class="big">${qr(link(era))}</div><p class="url">${link(era)}</p>`;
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
