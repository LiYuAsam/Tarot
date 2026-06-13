import { tarotCards, type TarotCard } from '../data/tarotCards.ts';
import type { SpreadDefinition, SpreadPosition } from '../data/tarotSpreads.ts';

export type CardOrientation = 'upright' | 'reversed';

export interface DeckCard {
  id: string;
  card: TarotCard;
  orientation: CardOrientation;
}

export interface DrawnCard {
  card: TarotCard;
  position: SpreadPosition;
  orientation: CardOrientation;
}

export function createShuffledDeck(): DeckCard[] {
  return [...tarotCards]
    .map((card) => ({
      id: `${card.id}-${crypto.randomUUID()}`,
      card,
      orientation: Math.random() >= 0.5 ? 'upright' : ('reversed' as CardOrientation),
      sortKey: Math.random(),
    }))
    .sort((left, right) => left.sortKey - right.sortKey)
    .map(({ sortKey: _sortKey, ...deckCard }) => deckCard);
}

export function buildInterpretationPrompt(question: string, spread: SpreadDefinition, drawnCards: DrawnCard[]) {
  const normalizedQuestion = question.trim();
  const questionText = normalizedQuestion || '用户没有输入具体问题，请做开放式指引。';
  const cardsText = drawnCards
    .map((drawnCard, index) => {
      const orientationText = drawnCard.orientation === 'upright' ? '正位' : '逆位';
      return `${index + 1}. ${drawnCard.position.name}：${drawnCard.card.name} (${drawnCard.card.englishName})，${orientationText}`;
    })
    .join('\n');

  return `请你作为一位温和、清晰、有心理洞察力的塔罗解读者，为这次抽牌做中文解析。

用户问题：
${questionText}

使用牌阵：
${spread.name} - ${spread.description}

抽牌结果：
${cardsText}

请按以下结构解读：
1. 整体主题：这组牌共同指向什么核心议题。
2. 单张牌义：结合每张牌的位置、正位或逆位解释它的意义。
3. 牌与牌之间的关系：说明这些牌如何互相补充、冲突或推进。
4. 行动建议：给出具体、现实、不过度宿命化的建议。

请避免绝对化断言，把解读当作帮助用户整理直觉和选择的参考。`;
}
