// 받침에 맞춰 조사를 고르고, {이름|은/는} 자리를 채워요.
export function josa(word, pair) {
  const [withFinal, without] = pair.split('/');
  const final = last(word.at(-1));
  if (pair === '으로/로') return final && final !== 8 ? withFinal : without;
  return final ? withFinal : without;
}
// 마지막 소리의 받침 번호예요(8은 ㄹ). 직접 쓴 이름에는 숫자, 영어, 낱자도 올 수 있어서 읽는 소리로 어림해요.
function last(ch) {
  const code = ch.charCodeAt(0) - 0xac00;
  if (code >= 0 && code <= 11171) return code % 28;
  if (/[1378ㄹlL]/.test(ch)) return ch === '3' ? 16 : 8;
  return /[06ㄱ-ㅎbcgkmnptBCGKMNPT]/.test(ch) ? 1 : 0;
}
// {어른}은 살림을 물려준 사람을 부르는 말, {나}는 물려받은 사람의 이름이에요.
export function fill(text, name, heir) {
  const words = { 이름: name, 어른: heir?.call ?? '어른', 나: heir?.name ?? '나' };
  return text.replace(/\{(이름|어른|나)(?:\|([^}]+))?\}/g, (_, who, pair) => words[who] + (pair ? josa(words[who], pair) : ''));
}
// 이야기 속 퀴즈의 근거: [[주제|글자]]라고 쓰면 굵게 보여요. [[주제.a|글자]]는 그 주제의 첫째 문제, .b는 둘째 문제만의 근거예요.
const CLUE = /\[\[([^|\]]+)\|([^\]]+)\]\]/g;
const ids = (list) => list.split(',').flatMap((id) => (/\.[ab]$/.test(id) ? [id] : [`${id}.a`, `${id}.b`]));
// only를 주면 그 문제의 근거만 굵게 보여 줘요
export const bold = (text, only) => text.replace(CLUE, (_, list, word) => (!only || ids(list).includes(only) ? `<strong class="key">${word}</strong>` : word));
export const clues = (text) => [...text.matchAll(CLUE)].flatMap((m) => ids(m[1]));
// 이야기에 나온 중요한 역사 낱말도 굵게 보여 줘요. seen에 든 낱말은 이 화면에서 이미 표시한 것이라 건너뛰어요.
export function mark(html, words, seen = new Set()) {
  const find = new RegExp(`(?<![가-힣])(?:${[...words].sort((a, b) => b.length - a.length).join('|')})`, 'g');
  return html.split(/(<strong class="key">.*?<\/strong>|<[^>]*>)/).map((part) => {
    if (part.startsWith('<strong class="key">')) for (const [w] of part.matchAll(find)) seen.add(w);
    return part.startsWith('<') ? part : part.replace(find, (w) => { if (seen.has(w)) return w; seen.add(w); return `<strong class="key word">${w}</strong>`; });
  }).join('');
}
