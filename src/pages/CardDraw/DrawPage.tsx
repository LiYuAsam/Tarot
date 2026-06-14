import { Copy, PanelBottomOpen, RefreshCcw, X } from 'lucide-react';
import { type CSSProperties, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { TransformComponent, TransformWrapper, useControls } from 'react-zoom-pan-pinch';
import cardBackUrl from '../../assets/card-back.svg';
import { findTarotCard } from '../../data/tarotCards.ts';
import { findTarotSpread, tarotSpreads, type SpreadDefinition, type SpreadPosition } from '../../data/tarotSpreads.ts';
import type { DrawPageRequest, TarotReadingRecord } from '../../types/tarotReading.ts';
import { buildInterpretationPrompt, createShuffledDeck, type DeckCard, type DrawnCard } from '../../utils/tarotDraw.ts';
import { isVsCodeWebview, postVsCodeMessage } from '../../utils/vscode.ts';
import styles from './index.module.less';

const defaultSpread = tarotSpreads[0];

function getBoardClass(spreadId: SpreadDefinition['id']) {
  const boardClasses: Record<SpreadDefinition['id'], string> = {
    'single-card': styles.singleCardSpread,
    'three-card': styles.threeCardSpread,
    choice: styles.choiceSpread,
    'celtic-cross': styles.celticCrossSpread,
  };

  return `${styles.spreadBoard} ${boardClasses[spreadId]}`;
}

function getSlotClass(position: SpreadPosition) {
  const slotClasses: Record<string, string> = {
    guidance: styles.slotGuidance,
    past: styles.slotPast,
    present: styles.slotPresent,
    future: styles.slotFuture,
    current: styles.slotCurrent,
    'choice-a': styles.slotChoiceA,
    'choice-a-flow': styles.slotChoiceAFlow,
    'choice-b': styles.slotChoiceB,
    'choice-b-flow': styles.slotChoiceBFlow,
    situation: styles.slotSituation,
    challenge: styles.slotChallenge,
    foundation: styles.slotFoundation,
    goal: styles.slotGoal,
    'near-future': styles.slotNearFuture,
    self: styles.slotSelf,
    environment: styles.slotEnvironment,
    'hopes-fears': styles.slotHopesFears,
    outcome: styles.slotOutcome,
  };

  return `${styles.spreadSlot} ${slotClasses[position.id] ?? ''}`;
}

function getDeckCardStyle(index: number, total: number) {
  const rowSize = Math.ceil(total / 2);
  const rowIndex = index < rowSize ? 0 : 1;
  const indexInRow = rowIndex === 0 ? index : index - rowSize;
  const rowProgress = rowSize <= 1 ? 0.5 : indexInRow / (rowSize - 1);
  const centeredProgress = rowProgress - 0.5;
  const arcLift = Math.sin(rowProgress * Math.PI);
  const rowBaseY = rowIndex === 0 ? -52 : 68;

  return {
    '--card-x': `${centeredProgress * 660}px`,
    '--card-y': `${rowBaseY - arcLift * 32}px`,
    '--card-rotate': `${centeredProgress * 24}deg`,
    '--card-z': `${Math.round(arcLift * 100)}`,
  } as CSSProperties;
}

function CanvasControls() {
  const { resetTransform, zoomIn, zoomOut } = useControls();

  return (
    <div className={styles.canvasToolbar}>
      <button type="button" onClick={() => zoomOut(0.18)}>
        -
      </button>
      <button type="button" onClick={() => zoomIn(0.18)}>
        +
      </button>
      <button type="button" onClick={() => resetTransform()}>
        复位
      </button>
    </div>
  );
}

function DeckControls() {
  const { resetTransform, zoomIn, zoomOut } = useControls();

  return (
    <div className={styles.deckToolbar}>
      <button type="button" onClick={() => zoomOut(0.12)}>
        -
      </button>
      <button type="button" onClick={() => zoomIn(0.12)}>
        +
      </button>
      <button type="button" onClick={() => resetTransform()}>
        复位
      </button>
    </div>
  );
}

interface DrawPageProps {
  drawRequest: DrawPageRequest | null;
}

export default function DrawPage({ drawRequest }: DrawPageProps) {
  const [question, setQuestion] = useState('');
  const [selectedSpreadId, setSelectedSpreadId] = useState<SpreadDefinition['id']>(defaultSpread.id);
  const [deck, setDeck] = useState<DeckCard[]>(() => createShuffledDeck());
  const [drawnCards, setDrawnCards] = useState<DrawnCard[]>([]);
  const [copyStatus, setCopyStatus] = useState('');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedDetail, setSelectedDetail] = useState<DrawnCard | null>(null);
  const [currentReadingId, setCurrentReadingId] = useState<string | null>(null);
  const deckDrawerRef = useRef<HTMLElement | null>(null);
  const drawButtonRef = useRef<HTMLButtonElement | null>(null);

  const selectedSpread = useMemo(
    () => tarotSpreads.find((spread) => spread.id === selectedSpreadId) ?? defaultSpread,
    [selectedSpreadId],
  );
  const nextPosition = selectedSpread.positions[drawnCards.length];
  const isComplete = drawnCards.length === selectedSpread.positions.length;

  const interpretationPrompt = useMemo(
    () => buildInterpretationPrompt(question, selectedSpread, drawnCards),
    [drawnCards, question, selectedSpread],
  );

  useEffect(() => {
    function handleDocumentPointerDown(event: PointerEvent) {
      if (!isDrawerOpen) {
        return;
      }

      const target = event.target as Node;
      if (deckDrawerRef.current?.contains(target) || drawButtonRef.current?.contains(target)) {
        return;
      }

      setIsDrawerOpen(false);
    }

    document.addEventListener('pointerdown', handleDocumentPointerDown);
    return () => document.removeEventListener('pointerdown', handleDocumentPointerDown);
  }, [isDrawerOpen]);

  useEffect(() => {
    if (!drawRequest) {
      return;
    }

    if (drawRequest.kind === 'new') {
      setQuestion('');
      setCurrentReadingId(null);
      resetDraw(defaultSpread.id);
      return;
    }

    restoreReading(drawRequest.record);
  }, [drawRequest]);

  useEffect(() => {
    if (!isComplete || !isVsCodeWebview()) {
      return;
    }

    const readingId = currentReadingId ?? crypto.randomUUID();
    if (!currentReadingId) {
      setCurrentReadingId(readingId);
    }

    postVsCodeMessage({
      type: 'saveReading',
      record: buildReadingRecord(readingId),
    });
  }, [currentReadingId, drawnCards, isComplete, question, selectedSpread]);

  function resetDraw(nextSpreadId = selectedSpreadId) {
    setSelectedSpreadId(nextSpreadId);
    setDeck(createShuffledDeck());
    setDrawnCards([]);
    setCopyStatus('');
    setIsDrawerOpen(false);
    setSelectedDetail(null);
    setCurrentReadingId(null);
  }

  function handleSpreadChange(nextSpreadId: SpreadDefinition['id']) {
    resetDraw(nextSpreadId);
  }

  function handleSelectCard(deckCard: DeckCard) {
    if (!nextPosition) {
      return;
    }

    const nextDrawnCount = drawnCards.length + 1;

    setDrawnCards((currentDrawnCards) => [
      ...currentDrawnCards,
      {
        card: deckCard.card,
        position: selectedSpread.positions[currentDrawnCards.length],
        orientation: deckCard.orientation,
      },
    ]);
    setDeck((currentDeck) => currentDeck.filter((card) => card.id !== deckCard.id));
    setCopyStatus('');

    if (nextDrawnCount === selectedSpread.positions.length) {
      setIsDrawerOpen(false);
    }
  }

  async function handleCopyPrompt() {
    if (!isComplete) {
      return;
    }

    try {
      await navigator.clipboard.writeText(interpretationPrompt);
      setCopyStatus('已复制解读提示词');
    } catch {
      setCopyStatus('复制失败，请手动选择文本复制');
    }
  }

  function buildReadingRecord(readingId: string): TarotReadingRecord {
    return {
      id: readingId,
      createdAt: new Date().toISOString(),
      question: question.trim(),
      spreadId: selectedSpread.id,
      spreadName: selectedSpread.name,
      cards: drawnCards.map((drawnCard) => ({
        cardId: drawnCard.card.id,
        cardName: drawnCard.card.name,
        positionId: drawnCard.position.id,
        positionName: drawnCard.position.name,
        orientation: drawnCard.orientation,
      })),
    };
  }

  function restoreReading(record: TarotReadingRecord) {
    const spread = findTarotSpread(record.spreadId);
    const nextDrawnCards = record.cards
      .map((savedCard, index) => {
        const card = findTarotCard(savedCard.cardId);
        const position =
          spread.positions.find((candidate) => candidate.id === savedCard.positionId) ?? spread.positions[index];

        if (!card || !position) {
          return null;
        }

        return {
          card,
          position,
          orientation: savedCard.orientation,
        } satisfies DrawnCard;
      })
      .filter((card): card is DrawnCard => card !== null);

    setQuestion(record.question);
    setSelectedSpreadId(spread.id);
    setDrawnCards(nextDrawnCards);
    setDeck(createShuffledDeck().filter((deckCard) => !record.cards.some((card) => card.cardId === deckCard.card.id)));
    setCopyStatus('');
    setIsDrawerOpen(false);
    setSelectedDetail(null);
    setCurrentReadingId(record.id);
  }

  return (
    <main className={styles.page}>
      <aside className={styles.sidebar}>
        <div>
          <p className={styles.eyebrow}>Draw</p>
          <h1>抽牌</h1>
        </div>

        <nav className={styles.navLinks} aria-label="页面导航">
          <Link className={styles.textLink} to="/cards">
            牌库
          </Link>
          <Link className={styles.textLink} to="/">
            返回首页
          </Link>
        </nav>

        <section className={styles.sidebarSection} aria-label="选择牌阵">
          <h2>牌阵</h2>
          <div className={styles.spreadChooser}>
            {tarotSpreads.map((spread) => (
              <button
                className={spread.id === selectedSpread.id ? styles.spreadButtonActive : styles.spreadButton}
                key={spread.id}
                type="button"
                onClick={() => handleSpreadChange(spread.id)}
              >
                <strong>{spread.name}</strong>
                <span>{spread.positions.length} 张牌</span>
              </button>
            ))}
          </div>
          <p className={styles.spreadDescription}>{selectedSpread.description}</p>
        </section>

        <section className={styles.promptPanel} aria-label="AI 解读提示词">
          <div className={styles.promptHeader}>
            <h2>AI 提示词</h2>
            <button className={styles.iconButton} type="button" disabled={!isComplete} onClick={handleCopyPrompt}>
              <Copy size={17} />
            </button>
          </div>
          {isComplete ? (
            <>
              <textarea className={styles.promptPreview} readOnly value={interpretationPrompt} />
              {copyStatus ? <p className={styles.copyStatus}>{copyStatus}</p> : null}
            </>
          ) : (
            <p className={styles.promptEmpty}>抽完整个牌阵后，这里会生成可复制给 AI 的解读提示词。</p>
          )}
        </section>
      </aside>

      <section className={styles.workspace}>
        <div className={styles.questionBar}>
          <label className={styles.fieldLabel} htmlFor="question">
            你想问什么？
          </label>
          <textarea
            className={styles.questionInput}
            id="question"
            placeholder="可以写下具体问题，也可以留空做开放式指引。"
            rows={2}
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
          />
        </div>

        <section className={styles.tablePanel} aria-label={`${selectedSpread.name} 抽牌桌面`}>
          <div className={styles.drawGuide}>
            <div>
              <p className={styles.eyebrow}>{isComplete ? 'Complete' : 'Next Card'}</p>
              <h2>{isComplete ? '牌阵已完成' : `请抽取「${nextPosition?.name ?? ''}」`}</h2>
              <p>{isComplete ? '提示词已经在左侧生成，可以复制给 AI 解读。' : nextPosition?.hint}</p>
            </div>
            <div className={styles.tableActions}>
              <button
                className={styles.primaryButton}
                ref={drawButtonRef}
                type="button"
                disabled={isComplete}
                onClick={() => setIsDrawerOpen(true)}
              >
                <PanelBottomOpen size={18} />
                抽牌
              </button>
              <button className={styles.secondaryButton} type="button" onClick={() => resetDraw()}>
                <RefreshCcw size={18} />
                重新洗牌
              </button>
            </div>
          </div>

          <div className={styles.canvasShell}>
            <TransformWrapper
              centerOnInit
              doubleClick={{ disabled: true }}
              initialScale={0.82}
              limitToBounds={false}
              maxScale={1.8}
              minScale={0.45}
              wheel={{ step: 0.08 }}
            >
              <CanvasControls />
              <TransformComponent contentClass={styles.canvasContent} wrapperClass={styles.canvasViewport}>
                <div className={getBoardClass(selectedSpread.id)}>
                  {selectedSpread.positions.map((position, index) => {
                    const drawnCard = drawnCards[index];

                    return (
                      <div className={getSlotClass(position)} key={position.id}>
                        <span className={styles.positionName}>{position.name}</span>
                        {drawnCard ? (
                          <button
                            className={styles.placedCard}
                            type="button"
                            onClick={() => setSelectedDetail(drawnCard)}
                            onPointerDown={(event) => event.stopPropagation()}
                          >
                            <img
                              className={drawnCard.orientation === 'reversed' ? styles.reversedCardImage : undefined}
                              src={drawnCard.card.imageUrl}
                              alt={`${drawnCard.card.name} ${drawnCard.orientation === 'upright' ? '正位' : '逆位'}`}
                            />
                            <strong>{drawnCard.card.name}</strong>
                            <em>{drawnCard.orientation === 'upright' ? '正位' : '逆位'}</em>
                          </button>
                        ) : (
                          <div className={index === drawnCards.length ? styles.emptySlotActive : styles.emptySlot}>
                            <img src={cardBackUrl} alt="" />
                            <small>{position.hint}</small>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </TransformComponent>
            </TransformWrapper>
          </div>
        </section>

        {selectedDetail ? (
          <aside className={styles.cardDetailPanel} aria-label="牌面详情">
            <div className={styles.cardDetailHeader}>
              <div>
                <p className={styles.eyebrow}>{selectedDetail.position.name}</p>
                <h2>{selectedDetail.card.name}</h2>
                <span>{selectedDetail.card.englishName}</span>
              </div>
              <button className={styles.iconButton} type="button" onClick={() => setSelectedDetail(null)}>
                <X size={18} />
              </button>
            </div>

            <img
              className={
                selectedDetail.orientation === 'reversed' ? styles.cardDetailImageReversed : styles.cardDetailImage
              }
              src={selectedDetail.card.imageUrl}
              alt={`${selectedDetail.card.name} 牌面`}
            />

            <div className={styles.cardDetailMeta}>
              <span>{selectedDetail.orientation === 'upright' ? '正位' : '逆位'}</span>
              <span>{selectedDetail.card.group}</span>
            </div>

            <section className={styles.cardDetailSection}>
              <h3>关键词</h3>
              <div className={styles.keywordRow}>
                {selectedDetail.card.keywords.map((keyword) => (
                  <span key={keyword}>{keyword}</span>
                ))}
              </div>
            </section>

            <section className={styles.cardDetailSection}>
              <h3>正位</h3>
              <p>{selectedDetail.card.upright}</p>
            </section>

            <section className={styles.cardDetailSection}>
              <h3>逆位</h3>
              <p>{selectedDetail.card.reversed}</p>
            </section>
          </aside>
        ) : null}

        <section
          className={isDrawerOpen ? styles.deckDrawerOpen : styles.deckDrawer}
          ref={deckDrawerRef}
          aria-label="可抽取牌堆"
        >
          <div className={styles.drawerHeader}>
            <div>
              <p className={styles.eyebrow}>Choose</p>
              <h2>{nextPosition ? `为「${nextPosition.name}」抽一张牌` : '牌阵已完成'}</h2>
            </div>
            <button className={styles.iconButton} type="button" onClick={() => setIsDrawerOpen(false)}>
              <X size={18} />
            </button>
          </div>

          <div className={styles.deckCanvasShell}>
            <TransformWrapper
              centerOnInit
              doubleClick={{ disabled: true }}
              initialScale={1}
              limitToBounds={false}
              maxScale={1.35}
              minScale={0.72}
              panning={{ disabled: false }}
              wheel={{ step: 0.06 }}
            >
              <DeckControls />
              <TransformComponent contentClass={styles.deckContent} wrapperClass={styles.deckViewport}>
                <div className={styles.deckCircle}>
                  {deck.map((deckCard, index) => (
                    <button
                      aria-label={`抽取第 ${index + 1} 张隐藏牌`}
                      className={styles.deckCard}
                      key={deckCard.id}
                      style={getDeckCardStyle(index, deck.length)}
                      type="button"
                      onClick={() => handleSelectCard(deckCard)}
                    >
                      <img src={cardBackUrl} alt="" />
                    </button>
                  ))}
                </div>
              </TransformComponent>
            </TransformWrapper>
          </div>
        </section>
      </section>
    </main>
  );
}
