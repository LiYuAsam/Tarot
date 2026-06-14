import type { SpreadDefinition } from '../data/tarotSpreads.ts';
import type { CardOrientation } from '../utils/tarotDraw.ts';

export interface TarotReadingCardRecord {
  cardId: string;
  cardName: string;
  positionId: string;
  positionName: string;
  orientation: CardOrientation;
}

export interface TarotReadingRecord {
  id: string;
  createdAt: string;
  question: string;
  spreadId: SpreadDefinition['id'];
  spreadName: string;
  cards: TarotReadingCardRecord[];
}

export type ExtensionToWebviewMessage =
  | {
      type: 'newReading';
    }
  | {
      type: 'openReading';
      record: TarotReadingRecord;
    };

export type WebviewToExtensionMessage =
  | {
      type: 'webviewReady';
    }
  | {
      type: 'saveReading';
      record: TarotReadingRecord;
    };

export type DrawPageRequest =
  | {
      kind: 'new';
      nonce: number;
    }
  | {
      kind: 'open';
      nonce: number;
      record: TarotReadingRecord;
    };
