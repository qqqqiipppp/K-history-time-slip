import { paleo } from './paleo.js';
import { neo } from './neo.js';

// 새 시대는 파일을 만들고 여기 두 곳에 더하면 이어져요.
export const ERAS = { paleo, neo };
export const ERA_ORDER = ['paleo', 'neo'];
for (const era of Object.values(ERAS)) for (const [id, node] of Object.entries(era.nodes)) node.id = id;

export const TALENTS = {
  hand: { name: '손재주', desc: '손끝이 꼼꼼해요. 만들고 고치는 일에 유리해요.' },
  body: { name: '튼튼한 몸', desc: '쉽게 지치지 않아요. 힘쓰고 버티는 일에 유리해요.' },
  eye: { name: '관찰력', desc: '작은 차이를 빨리 알아봐요. 찾고 살피는 일에 유리해요.' },
  talk: { name: '말재주', desc: '마음을 잘 전해요. 부탁하고 설득하는 일에 유리해요.' },
};

// 전생 기억: 구석기에서 실제로 한 행동으로 얻고, 신석기에서 새 선택지를 열어요.
export const MEMORIES = {
  share: {
    name: '함께 나눈 날',
    scene: '{이름|이/가} 사슴 한 마리를 온 무리와 똑같이 나눠 먹던 밤',
    spark: '어디선가 함께 나눠 먹던 기억이 떠올라요.',
    opens: '먹을 것이 모자랄 때, 이웃 마을과 식량을 나누자고 말할 수 있어요.',
    burden: '나누자고 하려면 우리 식량을 먼저 내놓아야 해요.',
  },
  broken: {
    name: '지키지 못한 약속',
    scene: '{이름|이/가} 마루의 몫을 챙기겠다던 약속을 지키지 못한 날',
    spark: '언젠가 숨기고 후회했던 기억이 가슴을 콕 찔러요.',
    opens: '어려울 때, 숨기지 않고 사실대로 털어놓을 수 있어요.',
    burden: '마음 한구석이 무거워서 사기가 5 낮게 시작해요.',
    carry: { morale: -5 },
  },
  teach: {
    name: '손에서 손으로',
    scene: '{이름|이/가} 새벽의 작은 손을 잡고 함께 돌을 떼던 날',
    spark: '작은 손을 잡고 무언가를 가르치던 기억이 떠올라요.',
    opens: '이웃 마을에 기술을 가르쳐 주고 식량을 빌릴 수 있어요.',
    burden: '내 기술이 모자라면 잘 통하지 않아요.',
  },
};
