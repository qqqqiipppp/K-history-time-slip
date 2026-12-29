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
export function fill(text, name) {
  return text.replace(/\{이름(?:\|([^}]+))?\}/g, (_, pair) => name + (pair ? josa(name, pair) : ''));
}
