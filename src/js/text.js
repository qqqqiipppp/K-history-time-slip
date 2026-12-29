// 받침에 맞춰 조사를 고르고, {이름|은/는} 자리를 채워요.
export function josa(word, pair) {
  const [withFinal, without] = pair.split('/');
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  const final = code >= 0 && code <= 11171 ? code % 28 : 0;
  if (pair === '으로/로') return final && final !== 8 ? withFinal : without;
  return final ? withFinal : without;
}
export function fill(text, name) {
  return text.replace(/\{이름(?:\|([^}]+))?\}/g, (_, pair) => name + (pair ? josa(name, pair) : ''));
}
