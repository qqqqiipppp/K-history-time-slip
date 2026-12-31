// 두 번째 생: 약 5천 년 전, 한강 가의 마을. 인물은 모두 지어낸 인물이에요.
import { END, hi, lo, later, sky, met, o, byJob, told } from './make.js';
const is = (life, id, v) => life.flags[id] === v;
const CRAFT = { pot: '토기 빚기', farm: '밭일', net: '그물 엮기', cloth: '옷 짓기', boat: '배 젓기', heal: '아픈 사람 돌보기' };

export const neo = {
  name: '신석기 시대',
  when: '약 5천 년 전 · 한강 가',
  home: 'village',
  names: ['누리', '하늘', '보름', '나리', '한결', '이든', '단비', '가온'],
  roleTitle: '집에서 주로 하는 일',
  roles: {
    pot: { name: '토기를 빚는 집', path: 'pot', fx: { skill: 1 }, desc: '마당에 늘 흙 반죽과 마른 토기가 가득해요.' },
    farm: { name: '밭을 일구는 집', path: 'farm', fx: { food: 1 }, desc: '봄이면 온 식구가 돌괭이를 들고 나가요.' },
    net: { name: '물고기를 잡는 집', path: 'net', fx: { trust: 4 }, desc: '새벽마다 강에 그물을 놓으러 가요.' },
  },
  birth: '또 태어났어요! 그런데 이번에는 짐을 싸지 않네요? 날씨는 따뜻해졌고, 사람들은 강가에 움집을 짓고 한곳에 머물러 살아요. 화덕에서 구수한 냄새가 나요.',
  birthNote: '교과서에서는 신석기 시대도 신분이 나뉘지 않은 사회로 설명합니다. 글자가 없어 어떤 말을 썼는지는 모릅니다. 그래서 이번에도 몸짓과 표정으로 마음을 알아차립니다. 태어날 때는 신분 대신 집에서 주로 하는 일을 뽑습니다. 성별에 따라 할 수 있는 일도 달라지지 않습니다.',
  lastAge: 56,
  earlyAge: 40,
  wishes: {
    full: {
      name: '흉년에도 굶는 사람 없게 하기', desc: '흉년에 먹을 것 구해 오기, 윗마을과의 약속을 지키거나 먹을 것을 나누기, 마을의 곡식을 함께 모으기 가운데 두 가지를 하면 이루어집니다. 씨앗을 빌리러 온 윗마을 어른을 돌려보내면 안 됩니다.',
      done: (l) => { // 쌓아 둔 식량이 아니라 함께 먹은 일을 봐요
        const n = [l.flags.fed, l.flags.gave || l.flags.kept, l.flags.stored].filter(Boolean).length;
        return n >= 2 && !is(l, 'visitor', 'refuse') ? 2 : n ? 1 : 0;
      },
      ends: told('흉년에도 마을 사람들은 먹을 것을 함께 나눠 먹었고, 굶는 집이 없었어요.', ['fed', '흉년에 먹을 것 구해 오기'], ['gave|kept', '윗마을과 약속 지키거나 나누기'], ['stored', '곡식 함께 모으기'], [(l) => (met(l, 'visitor=refuse') ? false : null), '씨앗을 빌리러 온 윗마을 어른 돕기'], 2),
    },
    best: {
      name: '마을에서 솜씨가 가장 좋은 사람 되기', desc: '기술이 9 이상이면 이루어집니다. 토기나 도구를 만들고 솜씨를 배우면 기술이 늘어납니다.',
      done: (l) => (l.stats.skill >= 9 ? 2 : l.stats.skill >= 6 ? 1 : 0),
      ends: told('{이름}의 솜씨가 마을에서 가장 좋다고 소문나서, 먼 마을에서도 배우러 왔어요.', ['skill', 9]),
    },
    near: {
      name: '윗마을 사람들과 친하게 지내기', desc: '윗마을과 한 약속을 지키거나 먹을 것을 나누고, 나중에 윗마을 어른이 찾아오면 함께 지낼 길을 찾으면 이루어집니다.',
      done: (l) => { // 마지막에 제안을 거절하면 ‘조금 이룸’까지만 돼요
        const helped = l.flags.kept || l.flags.gave;
        if (is(l, 'joint', 'apart')) return helped ? 1 : 0;
        return l.flags.joined || ((is(l, 'joint', 'meet') || l.flags.together) && helped) ? 2 : helped || l.flags.near || l.flags.together || is(l, 'joint', 'meet') ? 1 : 0;
      },
      ends: told('윗마을과 우리 마을은 먹을 것과 일을 나누며 가까운 이웃으로 지냈어요.', ['kept|gave', '약속을 지키거나 먹을 것 나누기'], ['joined|joint=meet', '윗마을과 함께 지낼 길 찾기']),
    },
  },
  either: [['land', 'blaze'], ['acorn', 'flood']], // 한 생에 둘 중 하나는 일어나지 않아요
  jobs: {
    pot: { name: '토기 빚는 사람', desc: '흙과 불을 다뤄 온 마을의 그릇을 만드는 일.', lean: { craft: 1 }, talent: 'hand', home: ['pot'], fx: { skill: 2, food: -1 }, text: '흙을 길게 말아 쌓아 올렸어요. 내가 처음 빚은 그릇은 옆으로 픽 쓰러졌지만, 토기를 잘 빚는 할아버지는 말없이 흙을 더 건네주었어요.', log: '할아버지에게 토기 빚는 법을 배움.' },
    farm: { name: '밭을 가꾸는 사람', desc: '조와 기장을 길러 마을의 먹을거리를 마련하는 일.', lean: { field: 1 }, talent: 'body', home: ['farm'], fx: { food: 2, skill: 1, health: -3 }, text: '돌괭이로 땅을 파고 조와 기장 씨를 뿌렸어요. 잡초를 싹인 줄 알고 정성껏 키우기도 했지 뭐예요.', log: '조와 기장 기르는 법을 배움.' },
    net: { name: '고기 잡는 사람', desc: '그물과 물때를 알아 강에서 먹을 것을 건지는 일.', lean: { road: 0.5, mind: 1 }, talent: 'eye', home: ['net'], fx: { food: 2, skill: 1, health: -3 }, text: '가락바퀴로 실을 뽑아 그물을 엮고, 돌 그물추를 달았어요. 찬물에 오래 서 있어 몸이 떨렸어요.', log: '그물을 엮어 물고기 잡는 법을 배움.' },
    cloth: { name: '옷 짓는 사람', desc: '실을 뽑고 뼈바늘로 마을 사람들의 옷을 짓는 일.', lean: { craft: 0.6, care: 0.6 }, talent: 'hand', fx: { skill: 2, trust: 2, morale: -2 }, text: '가락바퀴를 돌려 실을 뽑고 뼈바늘로 한 땀씩 이었어요. 손끝은 따가웠지만, 내가 지은 옷을 입은 아이가 뛰어갔어요.', log: '실을 뽑아 옷 짓는 법을 배움.' },
    boat: { name: '배 타는 사람', desc: '통나무배로 강을 오르내리며 먼 마을과 물건을 바꾸는 일.', lean: { road: 1, lead: 0.7 }, talent: 'talk', home: ['net'], fx: { morale: 5, skill: 1, food: -1, health: -2 }, text: '통나무 속을 파낸 배에 처음 올랐어요. 강은 생각보다 넓고, 가는 마을마다 냄새가 달랐어요.', log: '통나무배를 저어 먼 마을을 다니기 시작함.' },
    heal: { name: '아픈 이를 돌보는 사람', desc: '풀과 불을 써서 다치고 아픈 이웃을 살피는 일.', lean: { care: 1 }, talent: 'talk', stat: 'trust', fx: { trust: 5, skill: 1, food: -1 }, text: '어느 풀을 달여야 배가 편한지, 언제 가만히 손만 잡아야 하는지 배웠어요. 밤중에 나를 부르러 오는 이웃이 늘었어요.', log: '아픈 이웃을 돌보는 법을 배움.' },
  },
  voice: (l) => {
    if (l.flags.taught) return '이웃집 젊은이는 이제 혼자서도 곡식을 고르게 나눠요. 첫 그릇은 {이름|이/가} 앉던 자리에 놓아요.';
    if (l.flags.kept) return '윗마을 어른은 씨 뿌리는 날이면 {이름|이/가} 걸어오던 강둑을 한참 바라봐요.';
    if (met(l, 'visitor=give|visitor=deal|visitor=plain') && l.flags.gave) return '윗마을 어른은 가을마다 가장 굵은 이삭 하나를 강둑에 놓고 가요. {이름|이/가} 나눠 준 씨앗에서 난 거예요.';
    if (l.flags.broke) return '친구는 윗마을 쪽을 볼 때마다 {이름}의 토기를 쓰다듬어요. {이름|이/가} 윗마을에 오래 미안해한 것을 아나 봐요.';
    return '갈돌 소리가 들리면 친구는 {이름|이/가} 왔나 하고 고개를 들어요.';
  },
  // 배운 내용은 두 장면쯤 지난 뒤에 물어요. review는 앞선 생에서 끝내 틀린 문제예요.
  flow: ['birth', 'acorn', 'review', 'flood', 'comb', 'craft', 'teen', 'q1', 'field', 'evening', 'q2', 'farm', 'store', 'land', 'q3', 'dry', 'famine', 'promise', 'visitor', 'rite', 'q4', 'calm', 'q5', 'work', 'sea', 'blaze', 'cough', 'fate', 'older', 'q6', 'council', 'joint', 'q7', 'death', 'above', 'retry', 'book'],
  nodes: {
    birth: {
      type: 'passage', scene: 'village', ages: '0~7살', title: '움집에서 자라요',
      lines: (l) => [
        '[[n-house.a|땅을 파고 기둥을 세워 지붕을 덮은 움집]]은 겨울에도 따뜻해요. ' + { pot: '마당에는 마른 토기가 줄지어 있어서 뛰면 혼나요.', farm: '봄이면 식구를 따라 밭에 나가 흙장난을 했어요.', net: '새벽마다 젖은 그물 냄새에 잠을 깼어요.' }[l.role],
        '옆집 아이와 친구가 되었어요. ' + { hand: '친구가 부러뜨린 것은 내가 다 고쳐 줘요.', body: '둘이 강가 끝까지 달리면 늘 내가 먼저예요.', eye: '숨바꼭질을 하면 친구는 늘 금방 들켜요.', talk: '친구는 내가 하는 짐승 흉내를 보러 매일 와요.' }[l.talent],
        '우리 부족은 곰을 조상으로 섬겨요. 강을 따라 반나절을 가면 새를 섬기는 윗마을 부족이 살아요. 먼 뒷날에는 [[n-spirit.b|동물이나 식물을 섬기는 이런 믿음을 토테미즘]]이라고 부른대요.',
      ],
    },
    acorn: {
      type: 'choice', scene: 'forest', age: 8, title: '도토리 바구니',
      text: '가을이에요! 온 마을이 도토리를 주웠어요. 그런데 도토리는 그냥 먹으면 몹시 떫어요. 배에서는 꼬르륵 소리가 나요.',
      why: '도토리의 떫은맛은 물에 담가 두면 천천히 빠집니다.',
      fact: '신석기 사람들은 [[n-grind|갈판에 도토리를 놓고 갈돌로 갈아 가루]]를 냈습니다. 창녕 비봉리에서는 도토리를 담가 둔 구덩이도 나왔습니다.',
      choices: [
        { id: 'soak', lean: { mind: 1, field: 1 }, label: '물에 담가 떫은맛을 빼요', result: { text: '도토리를 며칠 동안 물에 담가 두었어요. 떫은맛이 빠진 도토리를 갈돌로 곱게 갈아 끓이자 움집에 고소한 냄새가 퍼졌어요. 먹을 양도 넉넉했어요.', fx: { food: 3, morale: -3, trust: 2 }, log: '떫은맛이 빠지길 기다려 도토리를 넉넉히 갈았음.' } },
        {
          id: 'taste', lean: { road: 1, guard: 1 }, label: '한 줌만 바로 먹어 봐요', check: { base: 0.35, talent: 'body' },
          good: { text: '떫다! 혀가 얼얼해도 하나씩 맛을 보며 덜 떫은 도토리를 골라냈어요. 친구와 깔깔 웃었어요.', fx: { morale: 8, food: 1 }, log: '떫은 도토리를 맛보며 덜 떫은 것을 가려냄.' },
          mid: { text: '퉤퉤! 너무 떫어서 뱉었어요. 어른들이 배를 잡고 웃었어요.', fx: { morale: 3, trust: 2 }, log: '떫은 도토리를 먹고 온 마을을 웃김.' },
          bad: { text: '밤새 배가 아파 데굴데굴 굴렀어요. 다음부터는 꼭 기다리기로 했어요.', fx: { health: -8, morale: -2 }, log: '떫은 도토리를 먹고 배탈이 났음.' },
        },
        {
          id: 'pair', lean: { care: 1, lead: 1 }, label: '친구와 일을 나눠 도토리를 갈아요', check: { base: 0.5, talent: 'talk' },
          good: { text: '한 사람은 도토리를 담근 물을 새로 갈아 주고, 한 사람은 갈돌로 도토리를 갈았어요. 콧노래에 맞춰 박자를 타니 금세 끝났어요.', fx: { food: 2, trust: 7, morale: 4 }, flags: { mate: true }, log: '친구와 일을 나눠 도토리를 갈았음.' },
          mid: { text: '친구는 빨리 하고 싶고, 나는 꼼꼼히 하고 싶었어요. 그래도 끝까지 함께했어요.', fx: { food: 1, trust: 4 }, flags: { mate: true }, log: '티격태격하면서도 친구와 도토리를 갈았음.' },
          bad: { text: '친구가 제 가루와 내 가루를 번갈아 가리키며 눈을 흘겨요. 내가 덜 갈았다는 거예요! 바구니를 밀고 당기다 가루를 쏟고 말았어요. 며칠 뒤에야 화해했어요.', fx: { food: 1, trust: -4, morale: -4 }, log: '도토리를 갈다 친구와 다툼.' },
        },
      ],
    },
    flood: {
      type: 'choice', scene: 'river', age: 11, title: '떠내려온 것들',
      text: '큰비가 그친 아침, 강가에 별것이 다 떠내려왔어요. 윗마을의 부서진 통나무배, 엉킨 그물, 울고 있는 새끼 멧돼지까지! 무엇부터 할까요?',
      why: '무엇을 고르느냐에 따라 나중에 마을에서 맡는 일이 달라집니다.',
      choices: [
        { id: 'boat', lean: { road: 2, lead: 0.5 }, label: '부서진 배를 타고 놀아요', check: { base: 0.45, talent: 'body' }, good: { text: '구멍 난 배가 기우뚱기우뚱! 강 건너까지 갔다가 돌아왔어요. 강 건너에서도 연기가 올라왔어요. 거기에도 사람이 사나 봐요.', fx: { morale: 9, trust: -2 }, log: '큰비에 떠내려온 배를 타고 강 건너를 구경함.' }, mid: { text: '몇 번 젓지도 못하고 물에 빠져 흠뻑 젖었어요. 친구가 배꼽을 잡고 웃었어요.', fx: { morale: 5, health: -3 }, log: '큰비에 떠내려온 배를 타다 물에 빠짐.' }, bad: { text: '내가 물살에 휩쓸리자 어른들이 나를 건져 주었어요. 어른들에게 크게 혼이 났어요.', fx: { health: -8, trust: -4 }, log: '큰비에 떠내려온 배를 타다 어른들에게 구조됨.' } },
        { id: 'net', lean: { craft: 1, mind: 1.5 }, label: '엉킨 그물을 풀어 살펴봐요', result: { text: '하루 종일 매듭을 한 번에 하나씩 풀면서 그물 매듭을 묶는 법을 배웠어요. 놀 시간은 다 갔지만요.', fx: { skill: 1, food: 1, morale: -3 }, log: '큰비에 떠내려온 그물을 풀며 매듭 묶는 법을 익힘.' } },
        { id: 'pig', lean: { care: 2 }, label: '새끼 멧돼지를 품에 안아요', result: { text: '덜덜 떠는 새끼를 품에 넣고 도토리죽을 먹였어요. 기운을 차리자 숲으로 돌려보냈어요. 자꾸 뒤를 돌아보던걸요.', fx: { morale: 5, food: -1, trust: 2 }, log: '큰비에 떠내려온 새끼 멧돼지를 돌봐 숲으로 돌려보냄.' } },
        { id: 'bank', lean: { field: 2, guard: 1 }, label: '무너진 밭둑을 함께 쌓아요', result: { text: '어른들 틈에서 흙을 날랐어요. 손바닥이 까졌지만, 밭둑을 다시 쌓아 흙탕물이 밭에 들어오지 않게 막았어요.', fx: { trust: 5, food: 1, health: -5 }, log: '큰비가 그친 뒤 어른들과 무너진 밭둑을 쌓음.' } },
      ],
    },
    craft: {
      type: 'job', scene: 'village', age: 15, title: '마을에서 맡을 일',
      text: '이제 어른 몫을 할 나이예요. 마을 어른들이 내 손의 굳은살을 살피더니 고개를 끄덕여요. 한 어른이 쓰던 도구를 내밀어요. 함께 일하자는 뜻이에요.',
      why: '지금까지의 선택과 재능을 더해 나온 길입니다. 고른 일과 관계있는 선택은 성공하기 쉬워집니다.',
      fact: '[[n-spin|가락바퀴로 풀 줄기에서 실을 뽑고, 뼈바늘로 옷과 그물]]을 만들었습니다.',
    },
    comb: {
      type: 'mini', game: 'comb', lean: { craft: 1 }, scene: 'kiln', age: 14, title: '토기에 무늬 새기기',
      text: '마을 아이들이 모여 토기를 만드는 날이에요. 토기를 잘 빚는 할아버지가 젖은 흙을 꾹 눌러 보이고 해를 가리켜요. 흙이 마르기 전에 무늬를 새기라는 뜻이에요. 점선을 따라 그어 봐요.',
      why: '겉에 빗살 같은 무늬가 있어 빗살무늬 토기라고 합니다. [[n-pot.b|신석기 시대에 널리]] 썼고, [[n-pot.a|먹을 것을 담거나 음식을 끓이는]] 그릇이었습니다.',
      skip: { text: '할아버지 옆에서 따라 그었어요. 조금 삐뚤지만 빗살무늬가 생겼어요.', fx: { skill: 1, morale: 2 }, log: '할아버지를 따라 첫 토기에 무늬를 새김.' },
      scores: [
        { text: '무늬가 삐뚤빼뚤 고르지 않았어요. 할아버지가 토기를 살펴보더니 웃으며 불에 구워 주었어요.', fx: { skill: 1, morale: -2 }, log: '고르지 않은 무늬를 새긴 첫 토기를 만듦.' },
        { text: '조금 삐뚤지만 빗살무늬가 생겼어요. 물도 새지 않아요.', fx: { skill: 1, morale: 2 }, log: '조금 삐뚤어진 빗살무늬를 새긴 첫 토기를 만듦.' },
        { text: '토기 둘레에 가지런한 무늬를 새겼어요. 친구가 자기 것과 바꾸자고 조르네요.', fx: { skill: 2, morale: 4 }, log: '가지런한 빗살무늬 토기를 만듦.' },
        { text: '토기 둘레를 따라 무늬가 끊기지 않고 이어졌어요! 할아버지가 토기를 들고 한참을 바라보았어요.', fx: { skill: 2, morale: 7 }, log: '할아버지도 감탄한 빗살무늬 토기를 만듦.' },
      ],
    },
    q1: { type: 'quiz', scene: 'river', level: 'basic', topics: ['n-grind', 'n-house', 'n-spin'], title: '할아버지의 눈짓', text: '강가에서 쉬던 할아버지가 마을 물건을 하나씩 들어 보이며 눈짓해요. 어디에 쓰는지 떠올려 보라는 거예요.' },
    teen: {
      type: 'passage', scene: 'village', ages: '15~18살', title: '움집 마을의 네 계절', eat: 1,
      lines: ['봄에는 씨를 뿌리고, 여름에는 그물을 놓고, 가을에는 도토리를 주워요. [[n-farm.b|농사만으로는 모자라 고기잡이와 사냥도]] 계속해요.', '씨 뿌리는 날에는 떠오르는 해와 강에 절해요. 우리는 해에도 강에도 나무에도 영혼이 있다고 믿어요. 먼 뒷날에는 [[n-spirit.a|이런 믿음을 애니미즘]]이라고 부른대요.', '마을에 움집이 두 채 더 늘었어요. 마을 사람이 늘어 먹을 것도 더 많이 필요해요.'],
    },
    field: {
      type: 'choice', scene: 'field', age: 18, title: '새 밭 만들기',
      text: '마을 사람이 늘어 밭이 더 필요해요. 어른들이 내 손에 돌괭이를 쥐여 줘요. 이번에는 나더러 자리를 고르라는 뜻이에요. 강가 땅은 기름지지만 물이 넘칠 수 있어요. 언덕은 안전하지만 돌이 많고 메말라요.',
      why: '몇 해 뒤 가물거나 큰물이 나면, 여기서 고른 밭에 따라 거두는 곡식이 달라집니다. 어느 쪽이든 약한 점이 있습니다.',
      fact: '서울 암사동은 한강 가의 신석기 마을 유적입니다. [[n-amsa.a|움집터와 빗살무늬 토기]], 갈돌과 갈판이 나왔습니다. [[n-amsa.b|돌 그물추가 많이 나와 고기잡이가 중요했음]]을 알 수 있습니다.',
      choices: [
        { id: 'river', label: '기름진 강가에 밭을 만들어요', result: { text: '흙이 부드러워 돌괭이가 쑥쑥 들어갔어요. 첫해부터 이삭이 묵직했어요. 강물 소리가 바로 옆에서 들려요.', fx: { food: 4, morale: 3 }, log: '강가 기름진 땅에 새 밭을 만듦.' } },
        { id: 'hill', label: '안전한 언덕에 밭을 만들어요', result: { text: '돌을 고르고 또 골랐어요. 손바닥에 굳은살이 박였어요. 수확은 적지만 큰물 걱정은 없어요.', fx: { food: 1, skill: 1, trust: 3, health: -5 }, log: '언덕의 돌을 골라내고 새 밭을 만듦.' } },
        {
          id: 'both', label: '두 곳에 조금씩 나눠 일궈요', check: { base: 0.4, talent: 'body', trust: true, path: 'farm' },
          good: { text: '사람들이 두 무리로 나뉘어 도와주었어요. 강가 밭과 언덕 밭에서 모두 싹이 푸르게 자랐어요.', fx: { food: 3, trust: 5 }, log: '사람들과 힘을 모아 밭을 두 곳에 만듦.' },
          mid: { text: '두 밭을 오가느라 온몸이 지쳤어요. 그래도 둘 다 싹이 났어요.', fx: { food: 2, health: -5 }, log: '언덕과 강가의 새 밭을 바쁘게 오가며 일굼.' },
          bad: { text: '욕심이 컸나 봐요. 어느 밭도 제대로 돌보지 못했고, 도와준 사람들도 지쳤어요.', fx: { food: 1, health: -8, trust: -3 }, log: '밭 두 곳을 함께 돌보려다 모두 지치고 말았음.' },
        },
      ],
    },
    evening: { type: 'passage', scene: 'night', ages: '19살', title: '화덕 불빛', lines: ['저녁이면 [[n-house.b|화덕이 음식을 익히고 움집을 덥혀]] 줘요. 불빛이 벽에 어른거려요.', '어쩐지 이 불빛을 아주 오래전에도 본 것 같아요.'] },
    farm: {
      type: 'mini', game: 'farm', scene: 'field', age: 21, title: '조밭을 돌봐요',
      text: '조가 무릎까지 자랐어요. 밭에 잡초가 자라고, 흙이 마르고, 새 떼도 몰려와요! 알맞은 도구를 고르고 밭을 눌러 돌봐요.',
      why: '신석기 사람들은 주로 [[n-farm.a|조와 기장]] 같은 잡곡을 길렀습니다. 벼농사는 청동기 시대에 널리 퍼졌습니다.',
      fact: '돌괭이와 돌낫처럼 [[n-polish|돌을 갈아 날을 세운 도구를 간석기]]라고 합니다.',
      skip: { text: '식구들과 번갈아 밭을 지켰어요. 반은 거두고 반은 잃었지만, 첫 농사치고는 괜찮은가 봐요. 식구들이 웃어요.', fx: { food: 4 }, log: '식구들과 밭을 지켜 반을 거둠.' },
      scores: [
        { text: '새들이 이삭을 거의 다 쪼아 먹었어요. 남은 이삭을 하나하나 주워 모았어요.', fx: { food: 2, morale: -3 }, log: '새들이 조를 먹어 버려 남은 이삭만 거둠.' },
        { text: '반은 거두고 반은 잃었어요. 그래도 첫 농사치고는 괜찮은가 봐요. 식구들이 웃어요.', fx: { food: 4 }, log: '첫 조밭 농사에서 반을 거둠.' },
        { text: '이삭이 잘 여물었어요. 돌낫으로 사각사각 거두었어요.', fx: { food: 5, skill: 1 }, log: '조밭을 잘 돌봐 넉넉히 거둠.' },
        { text: '이삭이 하나도 상하지 않았어요! 토기가 모자랄 만큼 거두었어요.', fx: { food: 7, skill: 1 }, log: '조밭을 완벽하게 돌봐 큰 풍년을 맞음.' },
      ],
    },
    store: {
      type: 'choice', scene: 'village', age: 22, title: '거둔 곡식을 어떻게 할까요?',
      text: (l) => (l.flags.farm >= 2 ? '토기마다 곡식이 가득해요. ' : '많지는 않지만 소중한 곡식이에요. ') + '친구는 배를 두드리며 덩실덩실 춤을 춰요. 잔치를 하자는 거예요. 할아버지는 이삭 하나를 흙에 묻는 시늉을 해요. 내년에 심을 씨앗을 남겨 두라는 뜻이에요.',
      why: '농사를 지으면서 먹을 것을 쌓아 두는 일이 중요해집니다. 지금 곡식을 먹으면 나중에 쓸 곡식이 그만큼 줄어듭니다.',
      choices: [
        { id: 'seed', label: '좋은 이삭을 골라 씨앗으로 남겨요', result: { text: '가장 굵은 이삭만 골라 따로 두었어요. 당장 먹을 것은 줄었지만, 이듬해 싹이 더 고르게 났어요.', fx: { food: -1, skill: 1, trust: 4 }, flags: { seed: true }, log: '좋은 이삭을 골라 씨앗으로 남김.' } },
        { id: 'feast', label: '온 마을이 잔치를 열어요', when: (l) => l.stats.food >= 3, result: { text: '조로 끓인 죽을 다 함께 나눠 먹었어요. 노래하고 춤추다 보니 서먹하던 이웃과도 가까워졌어요.', fx: { food: -4, trust: 7, morale: 9 }, log: '거둔 곡식으로 온 마을 잔치를 열었음.' } },
        {
          id: 'jars', label: '큰 토기를 구워 저장해요', check: { base: 0.35, talent: 'hand', path: 'pot', skill: true },
          good: { text: '어른이 두 팔로 안을 만큼 큰 토기를 구웠어요. 그 안에 곡식을 넣어 쥐와 습기를 피했어요.', fx: { food: 4, skill: 1 }, log: '커다란 토기를 구워 곡식을 안전하게 저장함.' },
          mid: { text: '크기는 작아졌지만 단단하게 구워졌어요. 담을 수 있는 만큼 담았어요.', fx: { food: 2 }, log: '토기를 구워 곡식을 저장함.' },
          bad: { text: '쩍! 불 속에서 토기가 갈라졌어요. 곡식을 담을 토기가 없어졌어요.', fx: { food: -2, morale: -3 }, log: '저장할 토기가 굽는 도중에 갈라짐.', next: 'crack' },
        },
      ],
    },
    crack: {
      type: 'choice', scene: 'kiln', age: 22, title: '갈라진 토기',
      text: '금 간 토기 앞에 쪼그려 앉았어요. 비구름이 몰려와요. 곡식이 젖기 전에 방법을 찾아야 해요.',
      why: '다시 해 볼지, 도움을 구할지, 다른 방법을 찾을지 고릅니다.',
      fact: '금 간 토기 양쪽에 구멍을 뚫고 끈으로 묶어 고쳐 쓴 것으로 보이는 토기도 남아 있습니다.',
      choices: [
        {
          id: 'mend', label: '구멍을 뚫고 끈으로 묶어 고쳐요', check: { base: 0.45, talent: 'hand', skill: true },
          good: { text: '금이 간 곳 양쪽에 작은 구멍을 내고 끈을 꽉 조였어요. 새것보다 정이 가요. 담아 둔 곡식도 무사해요!', fx: { food: 3, skill: 2 }, log: '곡식을 담을 갈라진 토기를 끈으로 묶어 고쳐 씀.' },
          mid: { text: '물은 새지만 곡식은 담을 수 있어요. 담아 둔 곡식의 반은 지켰어요.', fx: { food: 1, skill: 1 }, log: '곡식을 담을 갈라진 토기를 서툴게나마 고쳐 씀.' },
          bad: { text: '구멍을 뚫다가 토기가 더 깨졌어요. 젖은 곡식을 화덕 옆에 널어 말렸어요.', fx: { morale: -5 }, log: '곡식을 담을 갈라진 토기를 고치다 더 깨뜨림.' },
        },
        {
          id: 'borrow', label: '친구네 토기를 빌려요', check: { base: 0.45, trust: true, talent: 'talk' },
          good: { text: '친구가 까닭도 묻지 않고 토기 두 개를 품에 안겨 주었어요.', fx: { food: 3, trust: 2 }, log: '친구에게 토기를 빌려 곡식을 지킴.' },
          mid: { text: '친구네도 토기가 모자라 하나만 빌렸어요.', fx: { food: 2 }, log: '친구에게 토기 하나를 빌림.' },
          bad: { text: '친구네 토기도 이미 가득 찼어요. 미안해하는 친구에게 괜찮다고 웃어 보였어요.', fx: { morale: -4 }, log: '곡식 담은 토기가 갈라졌는데 새 토기를 빌리지 못해 곡식이 젖음.' },
        },
        { id: 'pit', label: '땅을 파고 묻어 저장해요', result: { text: '비를 맞으며 구덩이를 팠어요. 풀을 두껍게 깔고 곡식을 묻었어요. 나는 비를 맞아 흠뻑 젖었지만, 묻어 둔 곡식은 무사해요.', fx: { food: 2, health: -4 }, log: '빗속에서 구덩이를 파 곡식을 지킴.' } },
      ],
    },
    land: {
      type: 'choice', scene: 'village', age: 24, title: '밭 끝에 짓는 움집',
      text: '친구네 식구가 늘어 새로 움집을 지으려 해요. 우리 밭 끝에 막대기로 동그라미를 그리고 나를 봐요. 거기에 움집을 짓고 싶은 거예요. 물이 들지 않는 좋은 자리는 우리 밭 끝뿐이에요. [[n-settle.b|옮겨 다니지 않고 움집에 머물러 사니]], 땅을 두고 이런 일이 생겨요.',
      why: '밭을 내주면 거두는 곡식이 줄어듭니다. 거절하면 친구가 서운해할 수 있습니다.',
      fact: '신석기 사람들은 강가나 바닷가에 움집을 짓고 마을을 이루어 살았습니다. [[n-settle.a|물고기를 잡고 농사짓기에 좋은 곳입니다.]]',
      choices: [
        { id: 'give', label: '밭 끝을 내주고 함께 지어요', result: { text: '땅을 파고 기둥을 세우고 풀을 덮었어요. 우리 밭은 줄었지만, 친구네 새 움집 화덕에서 처음으로 연기가 올랐어요. 콧등이 시큰했어요.', fx: { food: -3, trust: 6, health: -4 }, flags: { mate: true }, memory: 'share', memoryScene: '{이름|이/가} 밭 끝을 내주고 친구의 움집을 함께 짓던 날', log: '우리 밭 끝을 친구에게 내주고 새 움집을 함께 지음.' } },
        { id: 'refuse', label: '고개를 젓고 동그라미를 지워요', result: { text: '친구는 강물이 자주 넘쳐 들어오는 낮은 자리에 집을 지었어요. 비 오는 밤이면 그쪽으로 자꾸 눈이 갔어요.', fx: { food: 2, trust: -7, morale: -4 }, flags: { mate: false }, log: '우리 밭 끝에 움집을 짓고 싶다는 친구의 부탁을 거절함.' } },
        {
          id: 'find', label: '다른 자리를 함께 찾아봐요', check: { base: 0.42, talent: 'eye', path: 'farm' },
          good: { text: '풀이 마른 모양을 보고 언덕 아래 땅이 단단한 걸 알아냈어요. 친구는 집을 짓고, 우리 밭도 그대로 지켰어요.', fx: { trust: 6, morale: 4 }, flags: { mate: true }, log: '땅을 살펴 친구가 새 움집을 지을 자리를 찾아 줌.' },
          mid: { text: '조금 먼 자리를 찾았어요. 친구가 다리를 두드리며 웃었어요. 놀러 오려면 한참 걸어야 하니까요.', fx: { trust: 3, health: -3 }, log: '친구가 새 움집을 지을 자리를 먼 곳에서 함께 찾음.' },
          bad: { text: '좋아 보이던 자리에서 물이 솟았어요. 파던 구덩이를 메우고, 결국 밭을 조금 떼어 주었어요.', fx: { food: -2, health: -5 }, log: '친구가 새 움집을 지을 자리를 잘못 골라 헛수고를 함.' },
        },
      ],
    },
    review: { type: 'quiz', review: true, scene: 'night', title: '꿈속의 물음', text: '이상한 꿈을 꾸었어요. 추운 강가에서 누군가 돌을 들고 나를 봐요. 전에도 헷갈렸던 것 같아요.' },
    q2: { type: 'quiz', scene: 'village', level: 'basic', topics: ['n-pot', 'n-spin', 'n-grind'], title: '화덕가의 겨울밤', text: '겨울밤, 아이들이 화덕가에 둘러앉았어요. 이웃집 꼬마가 집 안 물건을 하나씩 가리키며 눈을 반짝여요.' },
    dry: {
      type: 'passage', scene: 'field', ages: '24~27살', title: '이상한 날씨', eat: 3,
      lines: (l) => [
        l.flags.field === 'river' ? '봄부터 비가 그치지 않더니, 강물이 밭둑까지 차올랐어요.' : l.flags.field === 'hill' ? '여름 내내 비가 오지 않아 언덕 밭이 쩍쩍 갈라졌어요.' : '봄에는 가물어서 언덕 밭이 상했고, 여름에는 강물이 넘쳐 강가 밭이 상했어요.',
        l.flags.seed ? '그래도 골라 둔 좋은 씨앗 덕분에 싹이 조금은 버텨 주었어요.' : '이삭이 제대로 여물지 못했어요.',
        '도토리도 적게 열렸어요. 모아 둔 곡식을 꺼내 먹기 시작했어요.',
      ],
      fx: (l) => (l.flags.seed ? { food: 2 } : {}),
    },
    famine: {
      type: 'choice', scene: 'field', age: 27, title: '흉년', key: true,
      text: (l) => (l.flags.field === 'river' ? '큰물이 밭을 쓸어 갔어요. ' : l.flags.field === 'hill' ? '가뭄에 밭이 말라 버렸어요. ' : '두 밭 모두 거둘 것이 거의 없어요. ') + (l.stats.food >= 4 ? '저장해 둔 곡식으로 얼마나 버틸지 몰라요. ' : '토기 바닥이 벌써 보여요. ') + '강 건너 윗마을에서도 연기가 드문드문 올라요. 그곳에도 먹을 것이 넉넉하지 않은가 봐요. 이 겨울을 어떻게 넘길까요?',
      why: '지금 식량은 전에 고른 밭과 거둔 곡식을 쓴 방법에 따라 달라집니다.',
      fact: '농사를 시작했지만 거두는 양은 많지 않았습니다. 그래서 사냥과 고기잡이를 하고, 열매나 풀도 계속 모았습니다.',
      choices: [
        { id: 'save', label: '하루 한 끼로 아껴 먹어요', road: '먹는 양을 줄여 봄까지 버텼을 거예요. 모아 둔 곡식이 적으면 온 마을이 배를 곯았을 거예요.', result: (l) => (l.stats.food >= 6 ? { text: '저장한 곡식을 아껴 써서 한 끼도 거르지 않았어요. 마을 사람들도 차분히 따라 주었어요.', fx: { food: 1, trust: 5, health: -5 }, flags: { fed: true }, log: '모아 둔 곡식을 아껴 먹으며 흉년을 넘김.' } : { text: '죽이 점점 묽어졌어요. 모두 배에서 꼬르륵 소리가 났지만 서로 못 들은 척해 주었어요. 봄까지 겨우 버텼어요.', fx: { food: 1, trust: 5, health: -12 }, log: '묽은 죽 한 끼로 흉년을 버팀.' }) },
        {
          id: 'search', label: '산과 강에서 먹을 것을 찾아요', check: { base: 0.35, talent: 'eye', path: ['net', 'boat'], health: true }, road: '물고기를 많이 잡아 마을이 나눠 먹었거나, 얼음이 깨져 그물을 잃고 돌아왔을 거예요.',
          good: { text: '물이 깊은 곳에 그물을 내렸더니 물고기가 가득 걸렸어요! 온 마을이 물고기를 나눠 먹었어요.', fx: { food: 6, trust: 5 }, flags: { fed: true }, log: '흉년에 깊은 물에서 물고기를 잡아 마을 사람들을 먹임.' },
          mid: { text: '칡뿌리와 작은 물고기를 모았어요. 손이 얼어 며칠 동안 그물을 못 잡았어요.', fx: { food: 3, health: -6 }, log: '흉년 겨울에 언 손으로 칡뿌리와 물고기를 모음.' },
          bad: { text: '얇은 얼음이 깨지며 그물을 잃었어요. 이를 딱딱 부딪치며 빈손으로 돌아왔어요.', fx: { health: -13 }, log: '흉년 겨울에 고기를 잡다 얼음이 깨져 그물을 잃음.', next: 'famine2' },
        },
        { id: 'eatseed', when: (l) => !is(l, 'store', 'feast'), label: '씨앗으로 둔 곡식을 먹어요', road: '그 겨울에는 배불리 먹었겠지만, 봄에 밭에 뿌릴 씨앗이 모자랐을 거예요.', result: { text: '오랜만에 배가 불렀어요. 하지만 빈 씨앗 토기를 볼 때마다 봄이 걱정되었어요.', fx: { food: 4, health: 3, morale: -7 }, flags: { noseed: true }, log: '씨앗으로 둔 곡식까지 먹으며 흉년을 넘김.' } },
        {
          id: 'share', memory: 'share', label: '곡식을 들고 윗마을로 가요', note: '봄에 윗마을 일을 돕기로 약속함', check: { base: 0.5, trust: true, talent: 'talk' },
          good: { text: '남은 곡식을 먼저 들고 윗마을로 갔어요. 윗마을 어른이 내 손을 한참 보더니 말린 물고기를 꺼냈어요. 우리 마을은 곡식을 나누고 윗마을은 말린 물고기를 나눠 줬어요. 두 마을은 함께 겨울을 넘겼어요.', fx: { food: 3, trust: 8, morale: 7, health: -3 }, flags: { pact: true, fed: true }, log: '윗마을과 식량을 나누어 두 마을이 함께 흉년을 넘김.' },
          mid: { text: '우리 곡식을 내놓자 윗마을도 조금 내주었어요. 윗마을 어른이 씨 뿌리는 시늉을 하고 나를 가리켜요. 봄에 일을 도와 달라는 뜻이에요.', fx: { food: 2, trust: 4, health: -5 }, flags: { pact: true, fed: true }, log: '윗마을과 조금씩 식량을 나누며 봄 일손을 약속함.' },
          bad: { text: '먼저 곡식을 내놓았지만, 윗마을 사람들은 팔짱을 낀 채 고개를 저었어요. 윗마을 사람들은 아직 나를 믿지 못해, 내민 곡식을 받지 않았어요.', fx: { food: -2, morale: -7 }, log: '윗마을에 식량을 나누자고 했지만 믿음을 얻지 못함.', next: 'famine2' },
        },
        {
          id: 'honest', memory: 'broken', label: '빈 토기까지 윗마을에 보여 줘요', note: '봄에 윗마을 일을 돕기로 약속함', check: { base: 0.55, trust: true },
          good: { text: '남은 곡식과 빈 토기를 모두 늘어놓았어요. 윗마을 어른의 윗마을 어른의 굳은 얼굴이 풀렸어요. 말없이 자기 빈 토기도 들고 나와 옆에 놓아요. 두 마을은 남은 것을 모아 다시 나누었어요.', fx: { food: 4, trust: 8, morale: 8, health: -3 }, flags: { pact: true, fed: true }, log: '사정을 숨김없이 보여 윗마을과 함께 흉년을 넘김.' },
          mid: { text: '윗마을 사람들은 고개를 끄덕이며 식량을 조금 내주었어요. 그러고는 괭이질하는 시늉을 해요. 봄에 일을 도와 달라는 뜻이에요.', fx: { food: 2, trust: 5, health: -5 }, flags: { pact: true, fed: true }, log: '솔직하게 부탁해 윗마을에서 식량을 조금 얻음.' },
          bad: { text: '사정은 알아주었지만 윗마을도 나눌 것이 없었어요. 사정을 다 보여 주었지만 먹을 것은 얻지 못했어요.', fx: { trust: 3, morale: -5, health: -4 }, log: '윗마을에 사정을 털어놓았지만 그들도 빈손이었음.', next: 'famine2' },
        },
        {
          id: 'lesson', memory: 'teach', label: '기술을 가르쳐 주고 식량을 빌려요', note: '봄에 윗마을 일을 돕기로 약속함', check: { base: 0.35, skill: true, trust: true },
          good: (l) => ({ text: `윗마을 사람들에게 ${CRAFT[l.path]} 기술을 하나하나 보여 주었어요. 서툰 손들이 점점 빨라졌어요. 윗마을 어른이 말린 물고기를 한 바구니 내밀었어요. 그리고 온 길을 가리키며 손을 까딱여요. 모자라면 또 오라는 뜻이에요.`, fx: { food: 5, trust: 6, skill: 1, health: -3 }, flags: { pact: true, fed: true }, log: `윗마을에 ${CRAFT[l.path]} 기술을 가르치고 식량을 빌림.` }),
          mid: { text: '윗마을 아이들이 열심히 따라 했지만 시간이 모자랐어요. 나머지는 봄에 가르치기로 했어요.', fx: { food: 2, trust: 3, health: -4 }, flags: { pact: true, fed: true }, log: '윗마을에 기술을 가르치고 식량을 조금 빌림.' },
          bad: { text: '내 솜씨가 아직 서툴러 배우던 사람들이 고개를 갸웃했어요. 먹을 것을 빌리지 못해 빈 바구니를 들고 돌아왔어요.', fx: { morale: -7, health: -3 }, log: '윗마을에 기술을 가르치려 했지만 솜씨가 모자랐음.', next: 'famine2' },
        },
        {
          id: 'weak', memory: 'care', label: '아이와 어르신, 아픈 사람에게 먼저 음식을 나눠요', note: '내 몫은 맨 나중', check: { base: 0.5, trust: true, talent: 'talk' },
          good: { text: '아이와 노인, 아픈 사람부터 그릇을 채웠어요. 누가 먼저랄 것 없이 남은 곡식을 꺼내 왔어요. 그 겨울, 마을에서는 아무도 떠나지 않았어요.', fx: { trust: 9, morale: 6, food: 1, health: -7 }, flags: { fed: true }, log: '어린아이와 노인, 아픈 사람부터 먹이며 온 마을이 흉년을 넘김.' },
          mid: { text: '고개를 끄덕이는 집도, 고개를 젓는 집도 있었어요. 모인 만큼 끓여 어린아이부터 먹였어요.', fx: { trust: 4, food: -1, health: -7 }, flags: { fed: true }, log: '모인 곡식으로 어린아이부터 먹이며 겨울을 났음.' },
          bad: { text: '저마다 제집 아이들을 끌어안고 고개를 숙여요. 아무도 곡식을 내놓지 못했어요. 내 몫만 나눠 주고 돌아왔어요.', fx: { food: -2, health: -6, trust: 2 }, log: '약한 사람부터 먹이자고 했지만 이웃들이 곡식을 내놓지 못함.', next: 'famine2' },
        },
      ],
    },
    famine2: {
      type: 'choice', scene: 'snow', age: 27, title: '빈 바구니를 들고',
      text: '겨울은 아직 한 달이나 남았어요. 친구가 움집 앞에서 기다리고 있었어요. 빈 바구니를 보더니 내 어깨에 제 가죽을 둘러 줘요.',
      why: '아직 먹을 것을 구할 방법이 남아 있습니다.',
      choices: [
        {
          id: 'again', label: '친구와 함께 강으로 나가요', check: { base: 0.45, health: true, bonus: [{ when: (l) => l.flags.mate, v: 0.15, text: '친구와는 어려울 때 서로 도와 온 사이.' }] },
          good: { text: '친구가 얼음을 깨고 내가 그물을 당겼어요. 그물에 큰 물고기가 걸렸어요.', fx: { food: 5, trust: 4 }, flags: { fed: true }, log: '친구와 함께 언 강에서 물고기를 잡음.' },
          mid: { text: '작은 물고기 몇 마리뿐이었지만, 꼬마네까지 나눠 먹었어요.', fx: { food: 2, trust: 3, health: -4 }, log: '흉년에 친구와 잡은 작은 물고기를 나눠 먹음.' },
          bad: { text: '온종일 떨다가 빈손으로 돌아왔어요. 친구가 마지막 도토리 가루로 죽을 끓여 반을 덜어 주었어요.', fx: { health: -9 }, log: '빈손으로 돌아와 친구의 도토리를 나눠 먹음.' },
        },
        { id: 'meet', label: '마을 사람들과 남은 것을 모아요', result: { text: '집집마다 남은 것을 화덕가에 모았어요. 모인 양은 적었지만, 함께 끓이니 모두 한 그릇씩 먹었어요.', fx: { trust: 6, food: -2, health: -4 }, flags: { fed: true }, log: '흉년에 마을의 남은 식량을 모아 함께 버팀.' } },
        { id: 'rest', label: '움집에서 힘을 아껴요', result: { text: '화덕 곁에 모여 손 그림자놀이를 하며 겨울을 났어요. 많이 야위었지만 봄은 왔어요.', fx: { health: -5, morale: 5, food: -1 }, log: '흉년에 움집에서 힘을 아끼며 겨울을 났음.' } },
      ],
    },
    promise: {
      type: 'choice', scene: 'field', age: 28, title: '약속한 봄날', when: (l) => !!l.flags.pact,
      text: '지난 흉년 때, 봄이 오면 윗마을 일을 돕기로 약속했어요. 오늘이 그날이에요. 그런데 하필 우리 밭에도 씨 뿌리기 가장 좋은 날이에요. 내일부터는 큰비가 올 것 같아요. 하루에 두 곳에 갈 수는 없어요.',
      why: '지난겨울에 한 약속을 지킬 때입니다. 약속을 지키면 윗마을의 믿음을 얻고, 우리 밭을 돌보면 거두는 곡식이 늘어납니다.',
      choices: [
        { id: 'keep', label: '약속대로 윗마을로 가요', result: (l) => (l.flags.mate
          ? { text: '윗마을 밭에 온종일 씨를 뿌렸어요. 돌아와 보니 친구가 우리 밭 반을 대신 심어 놓았어요. 흙투성이 손으로 윗마을 쪽을 가리키며 씩 웃어요. 약속을 지키러 간 줄 알았나 봐요. 그래도 나머지 반에는 비가 오기 전에 씨를 뿌리지 못했어요.', fx: { trust: 9, morale: 5, food: -3 }, flags: { kept: true }, log: '씨 뿌릴 날에도 윗마을과 한 약속을 지킴.' }
          : { text: '윗마을 밭에 온종일 씨를 뿌렸어요. 우리 밭은 비가 그친 뒤에야 심어 수확이 줄었어요. 윗마을 어른이 깊이 고개를 숙였어요.', fx: { trust: 9, food: -5 }, flags: { kept: true }, log: '우리 밭을 미루고 윗마을과 한 약속을 지킴.' }) },
        { id: 'own', label: '우리 밭에 먼저 씨를 뿌려요', result: { text: '비가 오기 전에 씨를 다 뿌렸어요. 가을 수확은 넉넉했어요. 하지만 그 뒤로 윗마을 사람들은 강가에서 마주쳐도 고개를 돌려요.', fx: { food: 5, trust: -12, morale: -5 }, flags: { broke: true }, memory: 'broken', memoryScene: '{이름|이/가} 윗마을과 한 약속을 지키지 못한 봄날', log: '우리 밭을 돌보느라 윗마을과 한 약속을 어김.' } },
        {
          id: 'split', label: '친구와 우리 밭일을 나누고 윗마을에도 가요', check: { base: 0.4, trust: true, talent: 'talk', bonus: [{ when: (l) => l.flags.mate, v: 0.15, text: '친구와는 어려울 때 서로 도와 온 사이.' }] },
          good: { text: '아침에는 윗마을, 저녁에는 우리 밭! 친구와 달빛 아래에서 마지막 씨를 뿌리고 벌렁 누웠어요.', fx: { trust: 9, food: 2, health: -4 }, flags: { kept: true }, log: '친구와 힘을 합쳐 약속도 밭도 지킴.' },
          mid: { text: '둘 다 하기는 했지만 어느 쪽도 다 끝내지는 못했어요. 허리를 펼 수가 없어요.', fx: { trust: 4, health: -7 }, flags: { kept: true }, log: '윗마을 밭과 우리 밭을 뛰어다니다 녹초가 됨.' },
          bad: { text: '윗마을에는 늦게 도착했고, 우리 밭은 비가 쏟아져 씨 뿌릴 때를 놓쳤어요. 양쪽 모두 아쉬운 얼굴이에요.', fx: { trust: -5, food: -2, health: -5 }, flags: { broke: true }, log: '둘 다 하려다 약속한 때에도 늦고 씨 뿌릴 때도 놓침.' },
        },
        {
          id: 'plain', memory: 'broken', label: '미리 찾아가 사정을 알려요', note: '날을 미루는 대신 이틀을 일함', check: { base: 0.5, trust: true, talent: 'talk' },
          good: { text: '동트기 전에 달려갔어요. 먹구름과 우리 밭을 가리키고 손가락 두 개를 펴 보였어요. 비가 그치면 이틀을 일하겠다는 뜻이에요. 윗마을 어른이 내 손가락 두 개를 꼭 쥐었어요.', fx: { trust: 8, food: 2, health: -7 }, flags: { kept: true }, log: '못 지킬 약속을 숨기지 않고 미리 알려 다시 지킴.' },
          mid: { text: '윗마을 어른은 한숨을 쉬었지만 고개를 끄덕였어요. 이틀을 꼬박 일하고 나서야 표정이 풀렸어요.', fx: { trust: 4, food: 1, health: -8 }, flags: { kept: true }, log: '약속한 날을 미루고 대신 이틀을 일함.' },
          bad: { text: '윗마을 어른이 씨앗 그릇을 들어 보이고 돌아섰어요. 씨는 기다려 주지 않으니까요. 우리 밭 씨는 뿌렸지만 마음은 무거웠어요.', fx: { trust: -5, food: 3, morale: -5 }, flags: { broke: true }, log: '사정을 알렸지만, 윗마을 어른은 서운한 얼굴로 돌아섬.' },
        },
      ],
    },
    visitor: {
      type: 'choice', scene: 'field', age: 28, title: '윗마을에서 온 손님', when: (l) => !l.flags.pact,
      text: (l) => '봄이 되자 윗마을 어른이 찾아왔어요. 빈 씨앗 그릇을 내밀고, 이삭이 고개 숙인 모습을 손으로 그려요. 씨앗을 빌려주면 가을에 갚겠다는 뜻이에요. ' + (l.flags.noseed ? '우리도 씨앗을 먹어 버려 거의 남지 않았어요.' : '우리도 넉넉하지는 않아요.'),
      why: '이웃 마을과 가까이 지내면 어려울 때 기댈 곳이 생깁니다. 하지만 지금 우리 몫은 줄어듭니다.',
      choices: [
        { id: 'give', label: '씨앗을 나눠 줘요', result: { text: '씨앗 한 그릇을 덜어 주었어요. 윗마을 어른은 몇 번이나 뒤를 돌아보며 갔어요.', fx: { food: -4, trust: 8, morale: 3 }, flags: { gave: true }, log: '씨앗이 없는 윗마을에 귀한 씨앗을 나눠 줌.' } },
        { id: 'refuse', label: '고개를 숙여 거절하고 우리 밭에 심어요', result: { text: '씨앗을 모두 우리 밭에 뿌렸어요. 가을에 조금 더 거두었지만, 윗마을 쪽 연기를 볼 때마다 마음이 쓰였어요.', fx: { food: 3, trust: -6, morale: -4 }, log: '씨앗을 빌려 달라는 윗마을의 부탁을 거절함.' } },
        {
          id: 'deal', label: '손을 잡고 우리 밭으로 데려가요', note: '함께 심고 함께 거둠', check: { base: 0.45, talent: 'talk', path: 'farm' },
          good: { text: '두 마을이 함께 심으니 일이 반으로 줄었어요. 가을에는 이삭을 똑같이 나누었어요.', fx: { food: 3, trust: 7 }, flags: { gave: true }, log: '씨앗이 모자란 윗마을과 한 밭에 심고 함께 거둠.' },
          mid: { text: '일하는 방법이 서로 달라 자주 멈췄어요. 그래도 거둔 만큼은 나누었어요.', fx: { trust: 4, food: 1, health: -4 }, flags: { gave: true }, log: '윗마을과 서툴게나마 함께 농사지음.' },
          bad: { text: '심는 날을 두고 다투다가 때를 놓쳤어요. 두 마을 모두 거둔 것이 적었어요.', fx: { food: -2, morale: -5, trust: 1 }, log: '씨앗이 모자란 윗마을과 함께 심으려다 심을 때를 놓침.' },
        },
        { id: 'plain', memory: 'broken', label: '줄 수 있는 만큼만 덜어 보여 줘요', note: '못 지킬 약속은 하지 않음', result: { text: '씨앗을 한 줌 덜어 주고 빈 토기 바닥까지 보여 주었어요. 윗마을 어른이 웃으며 가슴을 쓸어내려요. 남은 씨앗을 다 보여 주자 윗마을 어른도 마음이 놓이나 봐요.', fx: { food: -2, trust: 7, morale: 4 }, flags: { gave: true }, log: '줄 수 있는 만큼을 솔직히 보여 주고 씨앗을 나눔.' } },
      ],
    },
    rite: {
      type: 'choice', scene: 'river', age: 29, title: '해와 곰에게 비는 날', when: (l) => l.decisions <= 8, // 한 생의 결정이 15번을 넘지 않게 해요
      text: '흉년이 지나가자 온 부족이 강가에 모였어요. 떠오르는 해에 절하고, 부족을 지켜 준다고 믿는 곰에게 고마움을 전하는 날이에요. 무엇을 맡을까요?',
      why: '비와 바람은 사람 힘으로 어쩔 수 없습니다. 함께 비는 동안 부족 사람들은 더 가까워졌습니다.',
      fact: '[[n-spirit.a|자연에도 영혼이 있다는 믿음을 애니미즘]], [[n-spirit.b|동물이나 식물을 부족의 조상처럼 섬기는 믿음을 토테미즘]]이라고 합니다. 신석기 사람들에게도 이런 믿음이 있었을 것으로 보입니다. 양양 오산리와 부산 동삼동에서는 흙으로 빚은 곰이 나왔습니다.',
      choices: [
        {
          id: 'clay', label: '흙으로 작은 곰을 빚어요', check: { base: 0.42, talent: 'hand', path: 'pot', skill: true },
          good: { text: '엉덩이가 통통한 곰이 나왔어요! 어른들이 차례로 쓰다듬으며 소원을 빌었어요. 저녁에는 곰의 등이 반들반들해졌어요.', fx: { skill: 1, trust: 4, morale: 3 }, log: '흙으로 통통한 곰을 빚어 부족의 소원을 담음.' },
          mid: { text: '곰인지 멧돼지인지 모르겠어요. 친구가 네발로 기며 새끼 곰 흉내를 내요. 새끼 곰은 이렇게 생겼다고 내 편을 들어 주나 봐요.', fx: { skill: 1, morale: 2 }, log: '부족을 지켜 준다는 곰을 흙으로 빚었는데 멧돼지를 닮음.' },
          bad: { text: '굽다가 두 귀가 똑 떨어졌어요. 소원을 잘 못 들을까 봐 모두 크게 외쳤어요.', fx: { morale: -3, trust: 1 }, log: '흙으로 빚다 귀가 떨어진 곰에게 큰 소리로 소원을 빌었음.' },
        },
        { id: 'grain', label: '강에 곡식 한 줌을 바쳐요', when: (l) => l.stats.food >= 2, result: { text: '조 한 줌이 반짝이며 떠내려갔어요. 올해는 넘치지 말아 달라고 속으로 빌었어요. 그런데 물고기들이 모여들어 다 먹어 버렸어요.', fx: { food: -2, trust: 6, morale: 3 }, log: '강에 곡식을 바치며 큰물이 지지 않기를 빌었음.' } },
        {
          id: 'dance', label: '곰 걸음으로 춤을 춰요', check: { base: 0.45, talent: 'body' },
          good: { text: '쿵, 쿵! 어깨를 흔들며 곰처럼 걷자 아이들이 줄줄이 따라 하며 춤췄어요.', fx: { morale: 8, trust: 3, health: -3 }, log: '해와 곰에게 비는 날에 아이들을 이끌고 곰 춤을 추었음.' },
          mid: { text: '두 바퀴 만에 숨이 찼어요. 그래도 다들 웃으며 손뼉을 쳐 주었어요.', fx: { morale: 5, health: -3 }, log: '해와 곰에게 비는 날에 숨이 차도록 곰 춤을 추었음.' },
          bad: { text: '비틀거리다 강에 풍덩 빠졌어요. 춤은 거기서 끝났고, 옷이 다 젖어 덜덜 떨었어요.', fx: { morale: 2, health: -6 }, log: '해와 곰에게 비는 날에 곰 춤을 추다 강에 빠짐.' },
        },
        {
          id: 'bird', label: '새를 섬기는 윗마을도 불러요',
          result: (l) => (l.flags.broke || is(l, 'visitor', 'refuse')
            ? { text: '서운함이 남은 윗마을에서는 아이들만 몇 명 왔어요. 그래도 새처럼 두 팔을 젓는 춤을 가르쳐 주고 갔어요.', fx: { trust: 3, food: -1 }, log: '해와 곰에게 비는 날에 윗마을 아이들에게 새 춤을 배움.' }
            : { text: '윗마을 사람들이 새처럼 두 팔을 저으며 왔어요. 우리는 곰 걸음으로, 윗마을 사람들은 새처럼 두 팔을 흔들며 뒤섞여 춤췄어요.', fx: { trust: 6, morale: 4, food: -3 }, log: '해와 곰에게 비는 날에 윗마을을 불러 곰 춤과 새 춤을 함께 추었음.' }),
        },
      ],
    },
    calm: {
      type: 'passage', scene: 'river', ages: '29~34살', title: '다시 찾아온 평온', eat: 2,
      lines: (l) => ['비가 알맞게 내리는 해가 이어졌어요.', l.flags.kept ? '윗마을 사람들이 지나갈 때마다 물고기를 한 마리씩 놓고 가요.' : l.flags.broke ? '윗마을 사람들은 강 건너로 돌아서 다녀요.' : '윗마을 사람들과는 눈인사를 나누는 사이예요.', '토기 빚던 할아버지는 마지막 토기를 구운 뒤 세상을 떠났어요. 무늬 새기는 뾰족한 뼈를 물려받았어요.'],
      fx: (l) => (l.flags.kept ? { food: 1 } : {}),
    },
    sea: {
      type: 'choice', scene: 'river', age: 34, title: '바다에서 온 사람',
      text: '통나무배를 탄 사람이 왔어요. 두 팔로 큰 물결을 그려요. 먼 바닷가에서 왔나 봐요! 하얀 조개팔찌와 뼈로 만든 낚싯바늘을 펼쳐 보이며, 곡식과 바꾸자고 손짓해요.',
      why: '곡식을 주면 겨울에 먹을 것이 줄고, 그냥 보내면 이런 물건을 다시 못 볼지도 모릅니다.',
      fact: '[[n-trade.b|바닷가의 조개팔찌가 내륙의 동굴]]에서 나왔고, 부산 동삼동 조개더미에서는 [[n-dong.b|조개 가면]]과 [[n-trade.a|일본 규슈의 흑요석]]이 나왔습니다. 신석기 사람들도 [[n-trade|먼 곳과 물건을 주고받은]] 것으로 보입니다. [[n-dong.a|먹고 쓰고 버린 것이 쌓인]] 조개더미 덕분에 옛사람들이 먼 곳과 물건을 나눴다는 것을 알 수 있습니다.',
      choices: [
        { id: 'shell', label: '곡식을 주고 조개팔찌를 얻어요', when: (l) => l.stats.food >= 3, result: { text: '팔찌를 차고 흔들자 달그락 소리가 났어요. 온 마을 사람이 돌아가며 차 보았어요. 조개껍데기가 이렇게 하얀 줄은 처음 알았어요.', fx: { food: -3, morale: 11, trust: 3 }, log: '곡식을 주고 바닷가 조개팔찌를 얻음.' } },
        { id: 'hook', label: '곡식을 주고 낚싯바늘을 얻어요', when: (l) => l.stats.food >= 3, result: { text: '두 조각을 묶어 만든 낚싯바늘이에요. 풀어 보고 따라 만들어 보니 솜씨가 늘었어요.', fx: { food: -3, skill: 2 }, log: '바닷가 사람의 낚싯바늘을 얻어 만드는 법을 익힘.' } },
        {
          id: 'tale', label: '하룻밤 재워 주고 몸짓을 지켜봐요', check: { base: 0.45, talent: 'talk', trust: true },
          good: { text: '손님이 팔을 끝까지 벌리고도 모자라 움집을 한 바퀴 돌아요. 집채만 한 물고기, 고래래요! 떠날 때 낚싯바늘 만드는 법을 알려 주었어요.', fx: { food: -1, skill: 2, morale: 6, trust: 3 }, log: '바닷가 사람을 재워 주고 고래가 있다는 것을 알게 됨.' },
          mid: { text: '무슨 뜻인지 다는 몰랐지만 함께 웃었어요. 아침에 조개껍데기 하나가 놓여 있었어요.', fx: { food: -1, morale: 5 }, log: '바닷가 사람과 마음이 통하는 하룻밤을 보냄.' },
          bad: { text: '서로의 손짓을 알아듣지 못했어요. 손님은 서운한 얼굴로 새벽에 떠났고, 대접한 만큼 죽만 줄었어요.', fx: { food: -2, morale: -2 }, log: '바닷가 사람과 마음이 엇갈린 채 헤어짐.' },
        },
        {
          id: 'swap', memory: 'teach', label: '내 솜씨를 보여 주고 손님 것도 배워요', note: '일을 며칠 쉬어야 함', check: { base: 0.45, skill: true, talent: 'hand' },
          good: (l) => ({ text: `${CRAFT[l.path]} 기술을 보여 주자 손님의 눈이 커졌어요. 손님은 뼈를 갈아 낚싯바늘 만드는 법을 알려 주었어요. 서로 솜씨를 보여 주는 사이에 금세 친구가 되었어요.`, fx: { skill: 3, morale: 7, food: -2 }, log: '바닷가 사람과 서로의 기술을 가르쳐 줌.' }),
          mid: { text: '서로 흉내 내다 웃음이 터졌어요. 낚싯바늘은 삐뚤지만 물고기를 잡을 수는 있을 것 같아요.', fx: { skill: 1, morale: 5, food: -2 }, log: '바닷가 사람과 서툴게 기술을 나눔.' },
          bad: { text: '내 솜씨를 제대로 보여 주지 못했어요. 손님은 고개를 갸웃하며 배에 올랐어요.', fx: { morale: -4, food: -2 }, log: '바닷가 사람에게 기술을 보여 주려다 실패함.' },
        },
        { id: 'keep', label: '식량을 지키기로 해요', result: { text: '고개를 저었어요. 배는 물결을 따라 멀어졌어요. 곡식은 그대로지만, 하얀 조개팔찌가 자꾸 생각났어요.', fx: { food: 1, morale: -5 }, log: '바닷가 물건을 바꾸지 않고 식량을 지킴.' } },
        { id: 'empty', label: '빈 곡식 토기를 거꾸로 들어 보여요', ...lo('f', 2), result: { text: '토기에서 먼지만 떨어졌어요. 손님이 껄껄 웃더니 배에서 말린 물고기를 꺼내 나눠 줘요. 나는 손가락으로 이삭을 그려 보였어요. 다음에는 우리 곡식을 나눠 주겠다는 뜻이에요.', fx: { food: 3, morale: 4, trust: 2 }, log: '빈 토기를 보여 주고 바닷가 사람에게 말린 물고기를 얻음.' } },
      ],
    },
    q3: { type: 'quiz', scene: 'village', level: 'basic', topics: ['n-farm', 'n-settle', 'n-house'], title: '갸웃하는 꼬마', text: '새 움집 앞에서 꼬마가 집과 강을 번갈아 보며 고개를 갸웃해요. 우리가 왜 여기 모여 사는지 떠올려 봐요.' },
    q4: { type: 'quiz', scene: 'field', level: 'basic', topics: ['n-polish', 'n-settle', 'n-pot'], title: '밭둑의 꼬마', text: '밭둑에서 쉬는데 꼬마가 돌괭이 날을 쓰다듬으며 나를 봐요. 어떻게 만든 도구인지 궁금한 얼굴이에요.' },
    q5: { type: 'quiz', scene: 'river', level: 'deep', topics: ['n-spirit', 'n-amsa'], title: '먼 훗날의 꿈', text: '또 그 꿈이에요. 먼 훗날의 사람들이 우리 마을 자리를 조심조심 파고 있어요. 이번 물음은 조금 어려워요.' },
    blaze: {
      type: 'choice', scene: 'fire', age: 39, title: '움집에 난 불',
      text: '한밤중, 끝 집 지붕에 불이 붙었어요! 마른 풀로 덮은 지붕이라 불길이 빨라요. 바람은 옆집 쪽으로 불어요. 안에는 겨울 곡식도 있어요.',
      why: '이때 크게 다쳐 건강이 낮아지면 나중에 병에 걸렸을 때 버티기 더 어렵습니다.',
      fact: '움집은 풀이나 갈대로 지붕을 덮고 안에서 불을 피웠습니다. 그래서 불이 나기 쉬웠을 것으로 보입니다.',
      choices: [
        {
          id: 'rescue', label: '곡식 토기를 꺼내러 들어가요', check: { base: 0.38, talent: 'body', health: true },
          good: { text: '숨을 참고 뛰어들어 토기 둘을 안고 나왔어요! 등 뒤에서 지붕이 내려앉았어요.', fx: { food: 4, trust: 5 }, log: '불 속에서 겨울 곡식을 구해 냄.' },
          mid: { text: '토기 하나를 꺼냈지만 연기를 많이 마셨어요. 기침이 며칠이나 이어졌어요.', fx: { food: 2, health: -9 }, log: '곡식이 든 토기 하나를 꺼내다 연기를 많이 마심.' },
          bad: { text: '연기에 갇혀 쓰러질 뻔했어요. 친구가 끌어내 주었어요. 곡식은 모두 탔어요.', fx: { health: -16, food: -2 }, log: '불 속에 들어갔다가 친구에게 구조됨.' },
        },
        {
          id: 'call', label: '사람들을 깨워 강물을 날라요', check: { base: 0.45, talent: 'talk', trust: true },
          good: { text: '토기를 두드려 모두를 깨우고 강을 가리켰어요. 사람들이 강에서 움집까지 줄을 섰어요. 토기에 담은 강물을 차례로 건네 불을 껐어요. 옆집까지 번지지는 않았어요.', fx: { trust: 8, food: 1 }, log: '온 마을을 줄 세워 강물로 불을 끔.' },
          mid: { text: '불은 껐지만 곡식이 물에 젖었어요. 다친 사람은 없어요.', fx: { trust: 4, food: -2 }, log: '사람들과 강물을 날라 불을 끔.' },
          bad: { text: '모두 잠결에 허둥대다 부딪혔어요. 두 집이 탄 뒤에야 불이 꺼졌어요.', fx: { food: -3, health: -5 }, log: '허둥대는 사이 움집 두 채가 탔음.' },
        },
        { id: 'roof', label: '옆집 지붕을 걷어 불길을 막아요', result: (l) => ({ text: '옆집 지붕의 풀을 걷어 냈어요. 불길은 더 번지지 못했어요. ' + (l.stats.trust >= 60 ? '지붕을 잃은 집주인이 먼저 고개를 숙여 고마움을 보였어요.' : '발을 구르며 화내던 집주인도 아침에는 고개를 끄덕였어요.'), fx: { trust: l.stats.trust >= 60 ? 7 : 4, food: -1, health: -5 }, log: '옆집 지붕을 걷어 불이 번지는 것을 막음.' }) },
      ],
    },
    'work.pot': {
      type: 'choice', scene: 'kiln', age: 31, title: '토기 굽는 날의 먹구름',
      text: '온 마을이 겨울에 쓸 토기를 한꺼번에 굽는 날이에요. 불을 막 붙였는데 먹구름이 몰려와요!',
      why: '이 시대의 토기는 지붕 없는 곳에서 장작을 쌓아 구운 것으로 보입니다.',
      choices: [
        { id: 'keep', label: '불을 더 키워 빨리 구워요', check: { base: 0.4, skill: true, talent: 'hand' }, good: { text: '장작을 높이 쌓아 불을 키웠어요. 빗방울이 떨어지기 직전, 토기가 모두 단단하게 구워졌어요!', fx: { trust: 7, skill: 1 }, log: '비가 오기 전에 마을 토기를 모두 구워 냄.' }, mid: { text: '절반은 단단하고 절반은 무르게 구워졌어요. 무른 것은 마른 열매를 담기로 했어요.', fx: { trust: 3 }, log: '비를 피해 토기 절반을 구움.' }, bad: { text: '퍽, 퍽! 갑자기 세진 불에 토기가 줄줄이 터졌어요. 온 마을이 조용해졌어요.', fx: { trust: -6, morale: -6 }, log: '서두르다 마을 토기를 여럿 깨뜨림.' } },
        { id: 'stop', label: '불을 끄고 다시 빚어요', result: { text: '아직 굽지 않은 젖은 토기를 흙으로 뭉쳐 다시 빚었어요. 열흘이 늦어졌지만 하나도 버리지 않았어요.', fx: { food: -3, skill: 1, trust: 2 }, log: '비 때문에 불을 끄고 토기를 다시 빚음.' } },
        { id: 'roof', label: '사람들을 불러 가죽으로 비를 막아요', result: { text: '스무 사람이 가죽을 펴 들고 빙 둘러서서 비를 막았어요. 팔이 몹시 아팠지만 불은 꺼지지 않았어요.', fx: { trust: 5, health: -6, morale: 3 }, log: '마을 사람들과 가죽으로 비를 막으며 토기를 구움.' } },
      ],
    },
    'work.farm': {
      type: 'choice', scene: 'field', age: 31, title: '멧돼지가 다녀간 밤',
      text: '아침에 나가 보니 밭 한쪽이 파헤쳐졌어요. 멧돼지 식구가 다녀갔나 봐요. 이삭이 익으려면 보름은 더 있어야 해요.',
      why: '한곳에 머물러 농사를 지으면서 밭을 지키는 일도 생겼습니다.',
      choices: [
        { id: 'guard', label: '밤마다 불을 피우고 지켜요', result: { text: '보름 동안 밤을 새워 밭을 지켰어요. 눈 밑이 까매졌지만 이삭은 하나도 잃지 않았어요.', fx: { food: 5, health: -9 }, log: '보름 밤을 새워 멧돼지에게서 밭을 지킴.' } },
        { id: 'fence', label: '가지를 엮어 울타리를 쳐요', check: { base: 0.42, talent: 'hand', path: 'farm', skill: true }, good: { text: '촘촘한 울타리 앞에서 멧돼지가 코를 킁킁거리다 돌아갔어요. 이웃들도 따라 만들었어요.', fx: { food: 3, trust: 5 }, log: '울타리를 엮어 밭을 지키고 이웃에게도 알려 줌.' }, mid: { text: '울타리 한쪽이 뚫렸지만 나머지 밭은 지켰어요.', fx: { food: 2 }, log: '울타리로 밭을 반쯤 지킴.' }, bad: { text: '하룻밤 만에 멧돼지가 울타리를 다 무너뜨렸어요.', fx: { food: -2, morale: -4 }, log: '서툰 울타리가 멧돼지에게 무너짐.' } },
        { id: 'early', label: '덜 익었어도 먼저 거둬요', result: { text: '풋내 나는 이삭을 서둘러 거두었어요. 양은 적지만 이웃 밭 거두는 일까지 도울 틈이 생겼어요.', fx: { food: 1, trust: 5 }, log: '밭을 일찍 거두고 이웃의 밭일을 도왔음.' } },
      ],
    },
    'work.net': {
      type: 'choice', scene: 'river', age: 31, title: '강을 가로막은 그물',
      text: '올해는 물고기가 유난히 많이 올라와요. 강을 다 막는 큰 그물을 치면 겨울 걱정이 없을 거예요. 그런데 위쪽 마을도 이 물고기를 기다려요.',
      why: '물고기는 강 아래에서 위로 올라옵니다. 강 아래쪽에서 물고기를 다 잡으면 윗마을까지 올라가는 물고기가 줄어듭니다.',
      choices: [
        { id: 'half', label: '물길 반쪽만 막아요', result: { text: '반은 잡고 반은 올려 보냈어요. 며칠 뒤 윗마을에서 말린 산나물을 한 꾸러미 보내왔어요.', fx: { food: 3, trust: 5, health: -3 }, log: '강의 반만 막아 윗마을과 물고기를 나눔.' } },
        { id: 'all', label: '강을 다 막고 잡아요', result: { text: '그물이 찢어질 만큼 잡았어요! 온 마을에 비린내가 가득했어요. 물고기를 못 잡은 윗마을 사람들은 나를 봐도 인사를 하지 않았어요.', fx: { food: 7, trust: -7 }, log: '강을 다 막아 물고기를 산더미처럼 잡음.' } },
        { id: 'deep', label: '밤에 깊은 곳에서 큰 고기를 노려요', check: { base: 0.38, talent: 'eye', path: 'net' }, good: { text: '달빛 아래 물결이 다르게 움직이는 곳이 보였어요. 아이만 한 물고기가 걸렸어요!', fx: { food: 5, skill: 1, morale: 5 }, log: '달밤에 아이만 한 물고기를 잡음.' }, mid: { text: '큰 놈은 놓쳤지만 그물코를 어떻게 바꿔야 할지 알았어요.', fx: { food: 1, skill: 1 }, log: '큰 물고기를 놓치고 그물을 고침.' }, bad: { text: '그물이 바위에 걸려 다 찢어졌어요. 밤새 물속에서 떨었어요.', fx: { health: -9, food: -1 }, log: '밤 고기잡이에서 그물을 잃음.' } },
      ],
    },
    'work.cloth': {
      type: 'choice', scene: 'village', age: 31, title: '하나뿐인 옷감',
      text: '겨울이 오는데 실이 모자라요. 이웃의 갓난아기, 고기잡이 나가는 친구, 해마다 떠는 할아버지네 식구들까지 모두 옷을 기다려요.',
      why: '풀 줄기에서 실을 뽑아 옷을 짓는 일은 아주 오래 걸렸습니다.',
      choices: [
        { id: 'baby', label: '아기 옷부터 지어요', result: { text: '손바닥만 한 옷을 지었어요. 새 옷을 입히자 아기가 울음을 그쳤어요. 친구는 얇은 옷으로 강에 나갔어요.', fx: { trust: 5, morale: 5, food: -2 }, log: '실이 모자란 겨울에 아기 옷부터 지음.' } },
        { id: 'patch', label: '헌 옷을 모아 이어 붙여요', check: { base: 0.42, talent: 'hand', skill: true }, good: { text: '천 조각을 이어 붙이니 새 무늬가 되었어요! 온 마을이 알록달록한 겨울옷을 입고 겨울을 났어요.', fx: { trust: 7, skill: 1 }, log: '헌 옷을 이어 붙여 온 마을의 겨울옷을 지음.' }, mid: { text: '헌 옷을 기워 겨울옷을 만들었어요. 꿰맨 곳은 조금 뜯어졌지만 옷이 바람은 막아 줬어요.', fx: { trust: 3 }, log: '헌 옷을 기워 이웃의 겨울옷을 만듦.' }, bad: { text: '낡은 천이 자꾸 찢어졌어요. 손끝만 온통 바늘에 찔렸어요.', fx: { morale: -5, health: -3 }, log: '헌 옷을 기우다 천이 찢어지고 바늘에 찔림.' } },
        { id: 'teach', label: '실 뽑는 법을 여럿에게 알려 줘요', result: { text: '이웃들이 화덕 곁에 앉아 배운 대로 가락바퀴를 돌려 실을 뽑았어요. 첫해 겨울은 추웠지만, 이듬해에는 떠는 사람이 줄었어요.', fx: { trust: 5, skill: 1, health: -5 }, memory: 'teach', memoryScene: '{이름|이/가} 화덕가에서 이웃들에게 실 뽑는 법을 알려 주던 겨울밤', log: '이웃들에게 실 뽑는 법을 가르침.' } },
      ],
    },
    'work.boat': {
      type: 'choice', scene: 'river', age: 31, title: '처음 가는 물길',
      text: '강 아래쪽, 아무도 가 보지 않은 곳에서 연기가 올라요. 배에는 토기와 말린 물고기가 실려 있어요. 물살은 세고, 사흘은 걸릴 거예요.',
      why: '흑요석이나 조개팔찌는 이렇게 여러 사람의 손을 거쳐 먼 곳까지 갔을 것으로 보입니다.',
      choices: [
        { id: 'go', label: '물살을 읽으며 내려가요', check: { base: 0.4, talent: 'eye', path: 'boat' }, good: { text: '바위 사이를 지나 처음 보는 마을에 닿았어요. 그곳에서 반짝이는 검은 돌인 흑요석을 얻었어요.', fx: { skill: 2, morale: 6, trust: 4 }, log: '처음 가는 물길을 열고 흑요석을 얻어 옴.' }, mid: { text: '짐이 반쯤 젖었지만 새 마을 사람들과 서로 손을 흔들어 인사했어요. 다음엔 꼭 다시 오기로 했어요.', fx: { morale: 4, food: -2 }, log: '짐을 적셔 가며 새로운 마을에 닿음.' }, bad: { text: '소용돌이에 배가 뒤집혔어요. 짐을 모두 잃고, 노를 붙든 채 하루를 떠내려갔어요.', fx: { health: -11, food: -3 }, log: '물살에 배가 뒤집혀 짐을 모두 잃음.' } },
        { id: 'pair', label: '윗마을 사공과 함께 가요', result: { text: '둘이 번갈아 노를 저으니 힘이 덜 들었어요. 바꿔 온 물건도 꼭 반으로 나누었어요.', fx: { trust: 5, food: 1, health: -4 }, flags: { gave: true }, log: '윗마을 사공과 함께 새 물길을 다녀옴.' } },
        { id: 'near', label: '아는 마을만 다녀와요', result: { text: '늘 가던 곳에서 늘 바꾸던 것을 바꿨어요. 집에 돌아와 강 아래쪽을 한참 바라보았어요.', fx: { food: 3, morale: -5 }, log: '새 물길 대신 아는 마을을 다녀옴.' } },
      ],
    },
    'work.heal': {
      type: 'choice', scene: 'night', age: 31, title: '두 집에서 부르는 밤',
      text: '한밤중에 두 집 사람이 동시에 뛰어와 내 팔을 잡아당겨요. 한 집에서는 아기가 태어나려 하고, 한 집에는 윗마을에서 업혀 온 아픈 나그네가 있어요.',
      why: '혼자서 두 집을 한꺼번에 돌볼 수는 없습니다. 어느 집부터 갈지 정해야 합니다.',
      choices: [
        { id: 'baby', label: '아기가 태어나는 집으로 가요', result: { text: '새벽녘에 우렁찬 울음소리가 터졌어요. 나그네는 날이 밝은 뒤에야 돌봤는데, 다행히 숨을 고르고 있었어요.', fx: { trust: 6, health: -5 }, log: '밤새 새 아기가 태어나는 것을 도왔음.' } },
        { id: 'guest', label: '나그네에게 먼저 가요', check: { base: 0.45, skill: true, talent: 'eye' }, good: { text: '물을 끓여 나그네에게 천천히 떠먹였어요. 새벽에 나그네의 열이 내렸고, 다른 집의 아기도 건강하게 태어났어요. 윗마을에서 고맙다며 찾아왔어요.', fx: { trust: 6, morale: 4 }, flags: { gave: true }, log: '윗마을에서 온 아픈 나그네를 살려 냄.' }, mid: { text: '나그네는 며칠을 더 앓고 일어났어요. 아기 집에서는 조금 서운해했어요.', fx: { trust: 1, health: -4 }, flags: { gave: true }, log: '아픈 나그네를 며칠 동안 돌봄.' }, bad: { text: '할 수 있는 것을 다 했지만 나그네는 깨어나지 못했어요. 마을 사람들이 함께 묻어 주었어요.', fx: { morale: -9 }, log: '아픈 나그네의 마지막 밤을 지킴.' } },
        { id: 'call', label: '이웃을 깨워 나눠 맡겨요', result: { text: '할 일을 하나씩 일러 주고 두 집을 뛰어다녔어요. 아침이 되자 온 마을이 밤을 새운 얼굴로 웃었어요.', fx: { trust: 4, morale: 4, health: -8 }, memory: 'care', memoryScene: '{이름|이/가} 두 집을 뛰어다니며 아픈 이들 곁을 지키던 밤', log: '이웃들과 일을 나눠, 아기가 태어난 집과 아픈 나그네를 함께 돌봄.' } },
      ],
    },
    cough: {
      type: 'choice', scene: 'snow', age: 40, title: '겨울 기침',
      text: (l) => (is(l, 'blaze', 'rescue') ? '불난 집에서 마신 연기 탓인지 기침이 멎지 않아요. ' : '찬 바람이 불자 기침이 나기 시작했어요. ') + '밤이면 숨이 차요. 하지만 겨울 먹을거리는 아직 모자라요.',
      why: '건강이 낮을수록 병으로 목숨을 잃기 쉽습니다.',
      choices: [
        { id: 'rest', label: '화덕 곁에서 푹 쉬어요', result: { text: '따뜻한 죽을 먹고 며칠을 내리 잤어요. 숨쉬기는 편해졌지만 토기 안에 든 곡식은 눈에 띄게 줄었어요.', fx: { health: 12, food: -3 }, log: '겨울 기침이 들자 화덕 곁에서 몸을 돌봄.' } },
        { id: 'work', label: '참고 겨울 준비를 해요', result: { text: '콜록거리며 물고기를 말리고 땔감을 날랐어요. 겨울 준비는 끝냈지만 몸이 무겁고 힘이 빠졌어요.', fx: { food: 3, trust: 2, health: -12 }, log: '기침을 참으며 겨울 준비를 마침.' } },
        {
          id: 'lean', label: '친구네 움집을 찾아가요', check: { base: 0.42, trust: true, bonus: [{ when: (l) => l.flags.mate, v: 0.15, text: '친구와는 어려울 때 서로 도와 온 사이.' }, { when: (l) => is(l, 'land', 'refuse'), v: -0.1, text: '친구가 움집 자리를 거절당한 일을 기억함.' }] },
          good: { text: '친구네 식구가 땔감까지 날라 주었어요. 친구가 왜 이제야 왔느냐는 듯 눈을 흘겨요. 웃다가 기침이 나왔어요.', fx: { health: 12, morale: 4, food: -1 }, log: '친구네 도움으로 겨울 기침을 이겨 냄.' },
          mid: { text: '친구가 반나절을 거들었어요. 조금은 쉴 수 있었어요.', fx: { health: 5, food: -1 }, log: '친구가 거들어 준 덕분에 조금 쉬었음.' },
          bad: { text: '친구네도 모두 앓아누워 있어요. 하는 수 없이 콜록거리며 땔감을 주웠어요.', fx: { health: -7, morale: -3 }, log: '도움을 구하지 못해 아픈 몸으로 겨울을 준비함.' },
        },
        { id: 'watch', memory: 'care', label: '아픈 집을 서로 돌아가며 돌봐요', note: '다 나으면 나도 다른 집을 돌봄', result: { text: '아픈 집마다 한 사람씩 들러 물과 죽을 챙기기로 했어요. 내가 나은 뒤에는 꼬마네 화덕을 지켜 주었어요.', fx: { health: 10, trust: 5, food: -3 }, log: '마을 사람들과 돌아가며 아픈 집을 돌봄.' } },
        { id: 'open', label: '움집 문을 열어 두고 누워요', ...hi('t', 75), result: { text: '기침 소리가 새어 나가자, 부르지도 않았는데 이웃이 하나씩 들러요. 한 사람은 땔감을, 한 사람은 죽을 놓고 가요. 이웃이 죽을 담아 온 토기들이 움집 앞에 놓였어요.', fx: { health: 14, food: 1, morale: 3 }, log: '이웃들이 놓고 간 죽을 먹고 겨울 기침을 이겨 냄.' } },
      ],
    },
    fate: { type: 'fate' },
    older: {
      type: 'passage', scene: 'village', ages: '40~46살', title: '아이들이 자라는 소리', eat: 2,
      lines: (l) => [l.flags.blaze ? '불탄 자리에 새 움집을 지었어요. 마을 사람 모두가 함께 기둥을 세웠어요.' : '마을에 움집이 몇 채 더 늘었어요. 새집을 지을 때마다 모두가 기둥을 하나씩 세웠어요.', '늘 고개를 갸웃하던 꼬마는 이제 어른 키만큼 자랐어요. 궁금한 것은 여전히 많아요.', '아침에 일어나면 무릎에서 뚝뚝 소리가 나요.', ...later(l, ['sea', 'empty', '풍년이 든 해에는, 우리가 굶을 때 말린 물고기를 준 바닷가 사람에게 조 한 자루를 안겨 주었어요.'], ['cough', 'open', '앓아누웠을 때 이웃들이 죽을 담아 준 토기를 하나씩 돌려주러 다니느라 봄 내내 바빴어요.'])],
    },
    q6: { type: 'quiz', scene: 'river', level: 'deep', topics: ['n-trade', 'n-dong'], title: '바다가 남긴 것', text: '이제 젊은이가 된 꼬마가 강 아래쪽을 가리키며 조개팔찌를 찬 듯 손목을 흔들어요. 바닷가 손님이 온 날이에요. 그날 일을 떠올려 봐요. 이번에는 조금 어려워요.' },
    council: {
      type: 'choice', scene: 'village', age: 46, title: '마을 회의', key: true,
      text: '큰 움집에 온 마을이 모였어요. 곡식을 많이 거둔 집도, 토기가 빈 집도 있어요. 겨울 곡식을 어떻게 할지 모두 나를 봐요. 구석에서 이웃집 젊은이가 눈을 반짝이며 지켜봐요.',
      why: '곡식을 함께 모으면 구덩이를 파고 나누는 일이 늘어납니다. 집마다 따로 두면 굶는 집이 생길 수 있습니다. 어느 쪽이 옳다고 정해져 있지는 않습니다.',
      fact: '신석기 마을에서 곡식을 어떻게 나눴는지는 기록이 없어 알기 어렵습니다. 청동기 시대에는 남는 곡식이 늘면서 가진 것이 달라지고 신분이 나뉘기 시작했습니다.',
      choices: [
        {
          id: 'pool', label: '큰 구덩이를 파서 함께 모아요', check: { base: 0.42, talent: 'body', trust: true }, road: '마을 한가운데에 큰 저장 구덩이를 파고, 흉년에 온 마을이 그 곡식을 나눠 먹었을 거예요.',
          good: { text: '한 사람이 파기 시작하자 열 사람이 모였어요. 어른 키만큼 깊은 구덩이에 온 마을이 겨울에 먹을 곡식을 가득 넣었어요.', fx: { food: 3, trust: 7, health: -4 }, flags: { stored: true }, log: '온 마을과 함께 커다란 저장 구덩이를 만듦.' },
          mid: { text: '몇 집은 빠졌지만 작고 튼튼한 구덩이가 생겼어요. 구덩이를 파고 나니 며칠 동안 허리가 아팠어요.', fx: { food: 1, trust: 3, health: -7 }, flags: { stored: true }, log: '함께하겠다는 몇 집끼리 저장 구덩이를 팠음.' },
          bad: { text: '파던 구덩이에 물이 찼어요. 모아 온 곡식이 젖어 저마다 도로 가져갔어요.', fx: { food: -3, health: -8, morale: -3 }, log: '저장 구덩이를 팠지만 물이 차고 말았음.' },
        },
        { id: 'own', label: '거둔 만큼 저마다 갖기로 해요', road: '우리 집은 곡식이 넉넉했겠지만, 적게 거둔 이웃집은 굶었을 거예요.', result: { text: '많이 거둔 집은 많이, 적게 거둔 집은 적게 가졌어요. 우리 토기는 그득해요. 이웃집 식구가 빈 토기를 안고 조용히 나갔어요.', fx: { food: 6, trust: -9, morale: -3 }, log: '곡식을 거둔 만큼 저마다 갖기로 정함.' } },
        { id: 'young', label: '이웃집 젊은이에게 곡식을 나누는 법을 알려 주고 일을 맡겨요', road: '이웃집 젊은이가 곡식을 고르게 나누는 법을 배워, 그 뒤로 마을의 곡식을 나누었을 거예요.', result: (l) => ({ text: '집마다 식구를 세고 토기를 헤아리는 법을 곁에서 알려 주었어요. ' + (l.stats.trust >= 60 ? '젊은이가 떨리는 손으로 나누자, 어른들이 고개를 끄덕이며 받아 주었어요.' : '못마땅해하는 이웃도 있었지만 젊은이는 집마다 곡식을 나눠 줬어요.') + ' 모자란 만큼은 우리 집에서 채웠어요.', fx: { trust: 5, morale: 7, food: -4 }, flags: { taught: true }, memory: 'teach', memoryScene: '{이름|이/가} 이웃집 젊은이에게 곡식을 고르게 나누는 법을 가르치던 날', log: '이웃집 젊은이에게 곡식 나누는 일을 가르쳐 맡김.' }) },
        { id: 'table', memory: 'share', label: '다 함께 나눠 먹는 날을 만들어요', note: '우리 곡식을 가장 먼저 내놓음', road: '달마다 하루씩 온 마을이 함께 죽을 끓여 먹어서, 그날만은 굶는 집이 없었을 거예요.', result: { text: '초승달이 뜨는 날마다 온 마을이 큰 토기를 걸고 함께 끓여 먹기로 했어요. 첫날, 어디선가 이런 밤이 있었던 것 같아 한참 불을 바라보았어요.', fx: { food: -5, trust: 9, morale: 9 }, flags: { stored: true }, log: '온 마을이 함께 나눠 먹는 날을 만듦.' } },
        { id: 'sit', label: '정하지 말고 불가에 함께 앉아요', ...lo('m', 65), road: '규칙은 정하지 못했겠지만, 사람들이 가진 곡식을 스스로 조금씩 내놓았을 거예요.', result: { text: '기운이 없어 고개만 저었어요. 둘러보니 지친 얼굴이 여럿이에요. 말없이 불을 쬐는데 한 집이 제 토기를 가운데로 밀어 놓았어요. 다른 집들도 하나둘 따라 해요.', fx: { trust: 5, morale: 8, food: -1 }, log: '지친 마을 사람들과 말없이 불을 쬐며 마음을 모음.' } },
      ],
    },
    joint: {
      type: 'choice', scene: 'river', age: 53, title: '윗마을 어른의 제안',
      text: (l) => '윗마을 어른이 지팡이를 짚고 왔어요. ' + (l.flags.kept ? '씨 뿌리는 시늉을 하고 내 손을 꼭 잡아요. 그날의 약속을 기억하나 봐요.' : l.flags.broke ? '한참을 망설이더니 뛰노는 아이들을 바라봐요. 내가 약속을 못 지킨 일은 잊지 않았지만, 아이들을 위해 온 거예요.' : l.flags.gave ? '품에서 굵은 이삭을 꺼내 내 손에 놓아요. 그 봄에 나눈 씨앗을 기억하나 봐요.' : '무슨 일로 왔는지 몰라 멋쩍게 마주 보기만 했어요.') + ' 그러고는 땅에 동그라미 두 개를 그리더니 하나로 이어요. 두 마을이 함께 살자는 뜻이에요!',
      why: '젊을 때 윗마을과 한 약속을 지켰는지에 따라 결과가 달라집니다. 함께 살면 힘이 커지지만 다툴 일도 늘어납니다.',
      fact: '신석기 사람들은 핏줄로 이어진 씨족끼리 마을을 이루었고, 이웃한 씨족들이 모여 부족이 되었습니다.',
      choices: [
        {
          id: 'join', label: '두 마을을 하나로 합쳐요',
          check: { base: 0.4, trust: true, talent: 'talk', bonus: [{ when: (l) => l.flags.kept, v: 0.15, text: '윗마을은 약속을 지킨 날을 기억함.' }, { when: (l) => l.flags.gave, v: 0.1, text: '윗마을은 나눠 준 씨앗을 기억함.' }, { when: (l) => l.flags.broke, v: -0.15, text: '윗마을은 내가 약속을 못 지킨 일을 기억함.' }] },
          good: { text: '움집이 강을 따라 길게 늘어섰어요. 첫날 밤, 두 마을 사람들이 강가에 나란히 움집을 짓고 불을 피웠어요. 화덕 불빛이 강가를 따라 길게 이어졌어요.', fx: { trust: 10, morale: 6, food: 2 }, flags: { joined: true }, log: '두 마을을 하나로 합침.' },
          mid: { text: '몇 집만 옮겨 왔어요. 천천히 가까워지기로 했어요.', fx: { trust: 4, food: 1 }, flags: { near: true }, log: '윗마을 몇 집과 함께 살기 시작함.' },
          bad: { text: '밭을 어떻게 나눌지를 두고 땅에 금을 그었다 지웠다 했어요. 결국 다음 세대에 맡기기로 했어요.', fx: { trust: -3, morale: -5 }, log: '두 마을을 합치려 했지만 밭 나누는 방법을 정하지 못함.' },
        },
        { id: 'meet', label: '따로 살되 가을마다 모여요', result: (l) => ({ text: '해마다 도토리가 떨어질 때 강가에 모이기로 했어요. ' + (is(l, 'acorn', 'pair') ? '친구가 벌써 바구니를 챙겨 갈돌 미는 시늉을 해요. 여덟 살 때처럼 함께 도토리를 갈자는 거예요.' : '첫해에는 서먹했지만, 아이들은 하루 만에 친구가 되었어요.'), fx: { trust: 6, morale: 4, food: -1 }, log: '해마다 가을에 두 마을이 모이는 날을 만듦.' }) },
        { id: 'apart', label: '우리 마을은 우리끼리 살아요', result: { text: '윗마을 어른은 고개를 끄덕이고 돌아갔어요. 익숙한 하루가 이어졌어요. 토기는 그득하고, 강 건너는 조용해요.', fx: { food: 3, trust: -3 }, log: '윗마을의 제안을 거절하고 우리 마을을 지킴.' } },
        { id: 'walk', label: '윗마을까지 함께 걸어가 봐요', ...hi('h', 60), result: { text: '아직 다리가 튼튼해요. 어른을 부축해 반나절 길을 걸었어요. 윗마을 아이들이 새처럼 두 팔을 저으며 마중 나왔어요. 걸어 보니 그리 멀지 않았어요.', fx: { trust: 7, morale: 5, health: -4 }, flags: { near: true }, log: '윗마을 어른과 함께 걸어 두 마을 사이에 길을 냄.' } },
        byJob('pot', '두 마을이 함께 쓸 큰 토기를 빚어요', o('t6 m4 h-4', '윗마을 흙과 우리 마을 흙을 섞어 어른 허리까지 오는 토기를 빚었어요. 사흘 동안 허리를 펴지 못했어요. 굽는 날에는 두 마을 사람이 함께 불을 지켰어요.', '두 마을의 흙을 섞어 함께 쓸 큰 토기를 빚음.', { flags: { together: true } })),
        byJob('farm', '두 마을 사이의 빈 땅을 함께 갈아요', [o('f4 t6 h-2', '돌을 골라내고 조를 뿌렸어요. 가을에 두 마을이 한 줄로 서서 이삭을 거뒀어요. 똑같이 나눴는데도 토기가 가득 찼어요.', '윗마을과 함께 새 밭을 일구어 조를 거둠.', { flags: { together: true } }), o('f2 t2 h-6', '돌이 많아 밭은 반만 갈았어요. 그래도 두 마을 아이들이 새를 함께 쫓았어요.', '윗마을과 작은 밭을 일굼.', { flags: { together: true } }), o('h-9 m-3', '큰비가 와서 씨앗이 다 쓸려 갔어요. 돌을 나르던 허리만 아파요.', '함께 일구던 밭이 큰비에 쓸려 감.')], { check: { base: 0.42, talent: 'body', path: 'farm', health: true } }),
        byJob('net', '강에 큰 그물을 치고 끝을 하나씩 잡자고 해요', o('f3 t5 h-4', '그물 한쪽은 우리가, 다른 쪽은 윗마을이 잡았어요. 찬물에 반나절을 서 있느라 다리가 저렸어요. 잡은 물고기는 똑같이 나눴어요.', '윗마을 사람들과 그물을 함께 당김.', { flags: { together: true } })),
        byJob('cloth', '윗마을 아이들의 해진 옷을 기워 줘요', o('t7 m3 h-5', '뼈바늘로 옷 일곱 벌을 기웠어요. 며칠 동안 눈이 침침하고 손끝이 따가웠어요. 아이들이 기운 자리를 자랑하며 우리 마을로 놀러 와요.', '윗마을 아이들의 해진 옷을 기워 줌.', { flags: { together: true } })),
        byJob('boat', '통나무배로 두 마을 사람을 건네줘요', o('t7 m5 h-6', '아침에는 윗마을로, 저녁에는 우리 마을로 배를 저었어요. 어깨가 뻐근했지만, 배가 닿을 때마다 아이들이 물가로 달려 나왔어요.', '통나무배로 두 마을 사람을 날마다 건네줌.', { flags: { together: true } })),
        byJob('heal', '말린 풀을 챙겨 윗마을의 아픈 사람을 살피러 가요', o('t9 f-2 h-3', '윗마을에는 배앓이하는 아이가 셋 있었어요. 묽은 죽을 끓여 먹이고 밤새 배를 문질러 줬어요. 아침에 아이 어머니가 내 손을 오래 잡고 있었어요.', '윗마을의 아픈 아이들을 밤새 돌봄.', { flags: { together: true } })),
      ],
    },
    death: {
      type: 'passage', scene: 'night', ages: (l) => (l.early ? '40살' : '56살'), title: '강물 소리',
      lines: (l) => (l.early
        ? ['마흔 살이에요. 겨울에 걸린 병이 낫지 않아요. 기침을 하느라 밤에 잠도 못 자요.', l.stats.health < 45 ? '그동안 지쳐 있던 몸이라 병을 이겨 내지 못했어요.' : '늘 튼튼했지만 이번 병은 이겨 내지 못했어요. 약이 없던 시대였어요.', '친구가 화덕에 불을 지피며 곁을 지켜 주었어요. 나는 병 때문에 마흔 살에 세상을 떠났어요.']
        : ['쉰여섯 살이에요. 이 시대에는 아주 오래 산 편으로 보여요. 허리가 굽었고, 봄이 왔는데도 밭에 나갈 힘이 없어요.', l.flags.taught ? '곡식 나누는 법을 배운 이웃집 젊은이가 곡식 한 줌을 내 머리맡에 놓아 주었어요.' : '친구가 머리맡에 도토리 한 알을 놓았어요.', ...later(l, ['council', 'sit', '이웃들이 말없이 화덕 둘레에 앉아 있어요. 그날 밤처럼 따뜻해요.'], ['joint', 'walk', '윗마을로 가는 길은 이제 사람 발에 다져져 풀도 나지 않아요.']), '나는 나이가 들어, 강물 소리가 들리는 집에서 세상을 떠났어요. 그런데 이 강은 어쩐지 처음이 아닌 것 같아요.']),
    },
    q7: { type: 'quiz', scene: 'village', level: 'basic', title: '손주들의 보물', text: '손주들이 갈돌, 토기 조각, 조개껍데기를 들고 와 무릎에 매달려요. 하나씩 만져 보며 지나온 날을 떠올려 봐요.' },
    retry: { type: 'quiz', scene: 'soul', end: true, retryAll: true, title: '다시 떠오른 물음', text: '아까 헷갈린 것이 다른 모습으로 다시 떠올라요. 맞히면 도감이 열려요.' },
    above: sky([
      ['joined|joint=meet|together', '가을이 되자 두 마을 사람들이 한자리에 모여요. 처음 손을 잡자고 한 사람 가운데 내가 있었어요. 이제는 누가 어느 마을 사람인지 헷갈려요.'],
      ['joint=walk', '두 마을 사이의 길이 넓어졌어요. 내가 윗마을 어른과 처음 걸은 길이에요. 오늘은 신랑 신부가 그 길을 걸어가요.'],
      ['joint=apart', '두 마을은 아직 따로 살아요. 내가 제안을 거절한 뒤로 길에 풀이 자랐어요. 그런데 아이들이 풀숲에 몰래 새 길을 냈어요.'],
      ['council=table', '초승달이 뜨면 온 마을이 큰 토기 앞에 모여요. 함께 끓여 먹자고 한 첫날 밤부터예요. 혼자 굶는 집이 없어요.'],
      ['council=pool', '흉년이 왔는데 마을이 조용해요. 내가 모두와 함께 판 저장 구덩이 덕분이에요. 집집마다 필요한 만큼 곡식을 꺼내 가요.'],
      ['council=own', '흉년이 오자 배부른 움집과 배고픈 움집이 생겼어요. 저마다 갖기로 정한 그날이 마음에 걸려요. 밤에 누가 몰래 옆집 문 앞에 토기를 놓고 가요.'],
      ['taught', '내가 곡식 나누는 법을 가르친 젊은이가 어느새 마을 어른이 되었어요. 곡식을 나눌 때 배고픈 집부터 살펴요.'],
      ['visitor=give|visitor=deal|visitor=plain', '윗마을 밭에 우리 마을 조 이삭이 흔들려요. 내가 나눠 준 씨앗을 심고, 거기서 난 씨앗을 해마다 다시 심은 거예요.'],
      ['broke', '윗마을 사람들은 우리 마을과 약속할 때 매듭을 두 번 묶어요. 내가 약속을 어긴 뒤로 생긴 버릇이에요.'],
      ['kept', '우리 마을 말은 믿을 수 있다고들 해요. 내가 애써 지킨 약속 하나가 이렇게 오래가요.'],
      ['land=give|land=find', '친구의 움집 옆에 작은 움집이 셋 더 생겼어요. 내가 마련해 준 그 자리에서 아이들이 시끌벅적하게 뛰어놀아요.'],
      ['crack=mend', '아이가 금 간 토기에 끈 구멍을 뚫어요. 버리지 않고 고쳐 쓰는 건 나한테 배운 거예요.'],
      ['', '마을 밭에 조 이삭이 누렇게 익었어요. 내가 일구던 밭이에요. 아이들이 새를 쫓으며 뛰어다녀요.'],
      ['', '친구가 저녁마다 그릇을 하나 더 놓아요. 함께 밥을 먹던 내가 생각나나 봐요.'],
    ], [['기원전 1500년 무렵', '긴 시간이 흘렀습니다. 반짝이는 <strong>청동</strong>으로 칼과 거울을 만드는 사람들이 나타났습니다. 벼농사가 퍼지고 마을이 커졌습니다. 그런데 가진 것이 많은 사람과 적은 사람이 생겼습니다.']], '우리 마을 화덕이 저 아래 아주 작게 보여요. 그 너머에는 반짝이는 청동 물건을 쓰는 마을이 있어요. 거기서 아기 울음소리가 들려요. 내가 다시 태어날 차례예요.'),
    recall: END.recall,
    book: { type: 'book' },
  },
};
