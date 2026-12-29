// 유물과 유적의 실제 사진이에요. 사진 파일은 src/assets/photo/에, 원본 주소와 이용 조건 기록은 docs/photos.md에 있어요.
// at: 사진이 나오는 곳. 퀴즈 주제 id('p-handaxe')나 '시대.장면 id'('paleo.knap')를 적어요.
export const PHOTOS = [
  { file: 'tanged.jpg', w: 586, h: 241, at: ['p-tang', 'paleo.hunt'], caption: '슴베찌르개. 뾰족한 날 아래에 자루에 끼우는 슴베가 있어요.', alt: '뾰족한 슴베찌르개 여섯 점을 줄지어 놓은 모습', by: 'Ismoon', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/deed.ko', source: 'https://commons.wikimedia.org/wiki/File:Tanged_Points._National_Museum_of_Korea.jpg' },
  { file: 'chopper.jpg', w: 319, h: 317, at: ['p-flake'], caption: '연천에서 나온 찍개예요. 돌의 한쪽을 떼어 내 날을 세웠어요.', alt: '한쪽 끝을 거칠게 떼어 낸 큼직한 돌 찍개', by: 'Ismoon', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/deed.ko', source: 'https://commons.wikimedia.org/wiki/File:Choppers_and_Chopping_tools.National_Museum_of_Korea.jpg' },
  { file: 'handaxes.jpg', w: 800, h: 347, at: ['p-handaxe', 'paleo.knap'], caption: '전곡선사박물관에 전시된 주먹도끼예요.', alt: '받침 위에 세워 둔 주먹도끼 네 점', by: 'Aspere', license: 'CC0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/deed.ko', source: 'https://commons.wikimedia.org/wiki/File:250207_%EC%A0%84%EA%B3%A1%EC%84%A0%EC%82%AC%EB%B0%95%EB%AC%BC%EA%B4%80_29.jpg' },
];

export const photoAt = (id) => PHOTOS.find((p) => p.at.includes(id));
