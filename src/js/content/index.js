import { paleo } from './paleo.js';
import { neo } from './neo.js';
import { bronze } from './bronze.js';
import { gojo } from './gojo.js';
import { three } from './three.js';
import { ns } from './ns.js';
import { goryeo1 } from './goryeo1.js';
import { goryeo2 } from './goryeo2.js';
import { goryeo3 } from './goryeo3.js';
import { joseon0 } from './joseon0.js';
import { joseon1 } from './joseon1.js';
import { imjin } from './imjin.js';
import { joseon2 } from './joseon2.js';
import { open } from './open.js';
import { empire } from './empire.js';
import { colony } from './colony.js';

// 새 시대는 파일을 만들고 여기 두 곳에 더하면 이어져요.
export const ERAS = { paleo, neo, bronze, gojo, three, ns, goryeo1, goryeo2, goryeo3, joseon0, joseon1, imjin, joseon2, open, empire, colony };
export const ERA_ORDER = ['paleo', 'neo', 'bronze', 'gojo', 'three', 'ns', 'goryeo1', 'goryeo2', 'goryeo3', 'joseon0', 'joseon1', 'imjin', 'joseon2', 'open', 'empire', 'colony']; // 스토리 모드 순서
for (const era of Object.values(ERAS)) {
  const next = era.flow.indexOf('heir');
  for (const id of next < 0 ? [] : era.flow.slice(next + 1)) if (era.nodes[id].age || /\d살/.test(era.nodes[id].ages)) era.nodes[id].kin = true; // 물려받은 사람의 나이로 세는 장면
  for (const [id, node] of Object.entries(era.nodes)) {
    node.id = id;
    if (/\d살/.test(node.ages)) node.until = Number(String(node.ages).match(/(\d+)살/)[1]);
  }
}

// 선택마다 쌓이는 결이에요. 직업을 정할 때 써요: craft 만들기, field 땅 돌보기, road 다니기, care 돌보기, lead 이끌기, guard 지키기, mind 헤아리기

export const TALENTS = {
  hand: { name: '손재주', desc: '손끝이 꼼꼼합니다. 만들고 고치는 일을 잘합니다.' },
  body: { name: '튼튼한 몸', desc: '쉽게 지치지 않습니다. 힘쓰고 버티는 일을 잘합니다.' },
  eye: { name: '관찰력', desc: '작은 차이를 빨리 알아봅니다. 찾고 살피는 일을 잘합니다.' },
  talk: { name: '말재주', desc: '마음을 잘 전합니다. 부탁하고 달래는 일을 잘합니다.' },
  write: { name: '글재주', desc: '글을 빨리 익힙니다. 읽고 쓰는 일을 잘합니다.' },
  count: { name: '계산력', desc: '셈이 빠릅니다. 재고 헤아리는 일을 잘합니다.' },
};

// 전생 기억: 앞선 생에서 실제로 한 행동으로 얻고, 다음 생의 정해진 장면에서 새 선택지를 열어요.
export const MEMORIES = {
  share: {
    name: '함께 나눈 날',
    scene: '{이름|이/가} 사슴 한 마리를 온 무리와 똑같이 나눠 먹던 밤',
    spark: '어디선가 함께 나눠 먹던 기억이 떠올라요.',
    burden: '나누자고 하려면 우리 식량을 먼저 내놓아야 해요.',
  },
  broken: {
    name: '마음에 걸린 날',
    scene: '{이름|이/가} 마루의 몫을 챙기겠다던 약속을 지키지 못한 날',
    spark: '언젠가 마음에 걸렸던 일이 가슴을 콕 찔러요.',
    burden: '마음 한구석이 무거워서 사기가 5 낮게 시작해요.',
    carry: { morale: -5 },
  },
  teach: {
    name: '손에서 손으로',
    scene: '{이름|이/가} 새벽의 작은 손을 잡고 함께 돌을 떼던 날',
    spark: '작은 손을 잡고 무언가를 가르치던 기억이 떠올라요.',
    burden: '내 기술이 모자라면 잘 통하지 않아요.',
  },
  care: {
    name: '곁을 지킨 밤',
    scene: '{이름|이/가} 열이 나는 마루 곁을 밤새 지키던 날',
    spark: '누군가의 뜨거운 이마를 짚어 주던 기억이 떠올라요.',
    burden: '돌보는 만큼 내 몫과 힘이 줄어요.',
  },
};
