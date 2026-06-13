export type Arcana = 'major' | 'minor';

export interface TarotCard {
  id: string;
  name: string;
  englishName: string;
  image: string;
  imageUrl: string;
  arcana: Arcana;
  group: string;
  number: number | string;
  keywords: string[];
  upright: string;
  reversed: string;
  suit?: string;
  suitName?: string;
  element?: string;
}

type MajorCardTuple = [id: string, name: string, englishName: string, image: string];
type SuitTuple = [suit: string, suitName: string, suitEnglishName: string, element: string, theme: string];
type RankTuple = [rankNumber: string, rankSlug: string, rankName: string, rankEnglishName: string];

const majorCardTuples: MajorCardTuple[] = [
  ['major-00-fool', '愚者', 'The Fool', 'major-00-fool.jpg'],
  ['major-01-magician', '魔术师', 'The Magician', 'major-01-magician.jpg'],
  ['major-02-high-priestess', '女祭司', 'The High Priestess', 'major-02-high-priestess.jpg'],
  ['major-03-empress', '女皇', 'The Empress', 'major-03-empress.jpg'],
  ['major-04-emperor', '皇帝', 'The Emperor', 'major-04-emperor.jpg'],
  ['major-05-hierophant', '教皇', 'The Hierophant', 'major-05-hierophant.jpg'],
  ['major-06-lovers', '恋人', 'The Lovers', 'major-06-lovers.jpg'],
  ['major-07-chariot', '战车', 'The Chariot', 'major-07-chariot.jpg'],
  ['major-08-strength', '力量', 'Strength', 'major-08-strength.jpg'],
  ['major-09-hermit', '隐者', 'The Hermit', 'major-09-hermit.jpg'],
  ['major-10-wheel-of-fortune', '命运之轮', 'Wheel of Fortune', 'major-10-wheel-of-fortune.jpg'],
  ['major-11-justice', '正义', 'Justice', 'major-11-justice.jpg'],
  ['major-12-hanged-man', '倒吊人', 'The Hanged Man', 'major-12-hanged-man.jpg'],
  ['major-13-death', '死神', 'Death', 'major-13-death.jpg'],
  ['major-14-temperance', '节制', 'Temperance', 'major-14-temperance.jpg'],
  ['major-15-devil', '恶魔', 'The Devil', 'major-15-devil.jpg'],
  ['major-16-tower', '高塔', 'The Tower', 'major-16-tower.jpg'],
  ['major-17-star', '星星', 'The Star', 'major-17-star.jpg'],
  ['major-18-moon', '月亮', 'The Moon', 'major-18-moon.jpg'],
  ['major-19-sun', '太阳', 'The Sun', 'major-19-sun.jpg'],
  ['major-20-judgement', '审判', 'Judgement', 'major-20-judgement.jpg'],
  ['major-21-world', '世界', 'The World', 'major-21-world.jpg'],
];

const majorCards = majorCardTuples.map<TarotCard>(([id, name, englishName, image], index) => ({
  id,
  name,
  englishName,
  image,
  imageUrl: '',
  arcana: 'major',
  group: '大阿尔卡那',
  number: index,
  keywords: ['原型', '转折', '内在课题'],
  upright: '这张牌的正位说明还在整理中。',
  reversed: '这张牌的逆位说明还在整理中。',
}));

const suitDefinitions: SuitTuple[] = [
  ['wands', '权杖', 'Wands', '火', '行动、热情、创造力'],
  ['cups', '圣杯', 'Cups', '水', '情感、关系、直觉'],
  ['swords', '宝剑', 'Swords', '风', '思考、冲突、沟通'],
  ['pentacles', '星币', 'Pentacles', '土', '现实、资源、身体'],
];

const ranks: RankTuple[] = [
  ['01', 'ace', '一', 'Ace'],
  ['02', 'two', '二', 'Two'],
  ['03', 'three', '三', 'Three'],
  ['04', 'four', '四', 'Four'],
  ['05', 'five', '五', 'Five'],
  ['06', 'six', '六', 'Six'],
  ['07', 'seven', '七', 'Seven'],
  ['08', 'eight', '八', 'Eight'],
  ['09', 'nine', '九', 'Nine'],
  ['10', 'ten', '十', 'Ten'],
  ['11', 'page', '侍从', 'Page'],
  ['12', 'knight', '骑士', 'Knight'],
  ['13', 'queen', '王后', 'Queen'],
  ['14', 'king', '国王', 'King'],
];

const minorCards = suitDefinitions.flatMap<TarotCard>(([suit, suitName, suitEnglishName, element, theme]) =>
  ranks.map(([rankNumber, rankSlug, rankName, rankEnglishName]) => ({
    id: `${suit}-${rankNumber}-${rankSlug}`,
    name: `${suitName}${rankName}`,
    englishName: `${rankEnglishName} of ${suitEnglishName}`,
    image: `${suit}-${rankNumber}-${rankSlug}.jpg`,
    imageUrl: '',
    arcana: 'minor',
    group: `小阿尔卡那 / ${suitName}`,
    suit,
    suitName,
    element,
    number: rankNumber,
    keywords: [theme, element, rankName],
    upright: '这张牌的正位说明还在整理中。',
    reversed: '这张牌的逆位说明还在整理中。',
  })),
);

export const tarotCards: TarotCard[] = [...majorCards, ...minorCards].map((card) => ({
  ...card,
  imageUrl: new URL(`../../assets/cards/${card.image}`, import.meta.url).href,
}));

export function findTarotCard(cardId?: string) {
  return tarotCards.find((card) => card.id === cardId);
}
