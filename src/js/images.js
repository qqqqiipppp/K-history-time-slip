// 장면에 맞는 그림의 이름을 정하는 곳이에요. 그림을 넣는 법은 assets/images/README.md에 있어요.
// 앞에 있는 이름부터 찾고, 하나도 없으면 skin.js의 임시 그림을 보여 줘요.
export const SOUL = ['title', 'soul']; // 시대가 없는 화면
export function namesOf({ era, scene, node, choice, grade }) {
  if (SOUL.includes(scene)) return [`common/${scene}`];
  return [
    ...(choice !== undefined && grade !== null && grade !== undefined ? [`${era}/results/${node}.${choice}.${grade}`] : []),
    ...(choice !== undefined ? [`${era}/results/${node}.${choice}`] : []),
    ...(node ? [`${era}/scenes/${node}`] : []),
    `${era}/locations/${scene}`,
    `${era}/default`,
  ];
}
export const imageOf = (where, files) => namesOf(where).find((name) => files.includes(name));

// 나이를 먹는 캐릭터
export const AGES = ['baby', 'child', 'youth', 'adult', 'old'];
export const ageName = (age) => AGES[[7, 13, 20, 50].filter((x) => age >= x).length];
export const faceOf = (era, gender, age, files) => [`characters/${era}.${gender}.${ageName(age)}`, `characters/${gender}.${ageName(age)}`].find((name) => files.includes(name));
