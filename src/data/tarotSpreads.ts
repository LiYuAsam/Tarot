export interface SpreadPosition {
  id: string;
  name: string;
  hint: string;
}

export interface SpreadDefinition {
  id: 'single-card' | 'three-card' | 'choice' | 'celtic-cross';
  name: string;
  description: string;
  positions: SpreadPosition[];
}

export const tarotSpreads: SpreadDefinition[] = [
  {
    id: 'single-card',
    name: '单张指引',
    description: '适合快速获得一个当下提醒。',
    positions: [{ id: 'guidance', name: '指引', hint: '此刻最需要被看见的信息' }],
  },
  {
    id: 'three-card',
    name: '三张牌阵',
    description: '用过去、现在、未来看清一件事的发展线索。',
    positions: [
      { id: 'past', name: '过去', hint: '形成当前局面的背景' },
      { id: 'present', name: '现在', hint: '正在发生的核心状态' },
      { id: 'future', name: '未来', hint: '如果延续当前能量，可能走向哪里' },
    ],
  },
  {
    id: 'choice',
    name: '关系二择一',
    description: '比较两个选择或两条路径的氛围与结果。',
    positions: [
      { id: 'current', name: '现状', hint: '你现在真正面对的问题' },
      { id: 'choice-a', name: '选择 A', hint: '选择 A 的关键特质' },
      { id: 'choice-a-flow', name: 'A 的走向', hint: '选择 A 可能带来的发展' },
      { id: 'choice-b', name: '选择 B', hint: '选择 B 的关键特质' },
      { id: 'choice-b-flow', name: 'B 的走向', hint: '选择 B 可能带来的发展' },
    ],
  },
  {
    id: 'celtic-cross',
    name: '凯尔特十字',
    description: '用于复杂问题，展开现状、背景、外部影响和可能结果。',
    positions: [
      { id: 'situation', name: '现状', hint: '问题的中心状态' },
      { id: 'challenge', name: '挑战', hint: '阻力或需要面对的课题' },
      { id: 'foundation', name: '根基', hint: '深层原因与潜在基础' },
      { id: 'past', name: '过去', hint: '正在退场的影响' },
      { id: 'goal', name: '目标', hint: '显意识的期待或方向' },
      { id: 'near-future', name: '近未来', hint: '即将显现的趋势' },
      { id: 'self', name: '自我', hint: '你在事件中的姿态' },
      { id: 'environment', name: '环境', hint: '他人或外部条件' },
      { id: 'hopes-fears', name: '希望与恐惧', hint: '内在拉扯与期待' },
      { id: 'outcome', name: '结果', hint: '当前轨迹下的可能落点' },
    ],
  },
];

export function findTarotSpread(spreadId: string) {
  return tarotSpreads.find((spread) => spread.id === spreadId) ?? tarotSpreads[0];
}
