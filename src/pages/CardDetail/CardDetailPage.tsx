import { ArrowLeft } from 'lucide-react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { findTarotCard } from '../../data/tarotCards.ts';
import styles from './index.module.less';

export default function CardDetailPage() {
  const { cardId } = useParams();
  const card = findTarotCard(cardId);

  if (!card) {
    return <Navigate to="/cards" replace />;
  }

  return (
    <main className={styles.page}>
      <Link className={styles.backLink} to="/cards">
        <ArrowLeft size={18} />
        返回牌库
      </Link>

      <article className={styles.layout}>
        <div className={styles.imageWrap}>
          <img src={card.imageUrl} alt={`${card.name} 牌面`} />
        </div>

        <div className={styles.copy}>
          <p className={styles.eyebrow}>{card.group}</p>
          <h1>{card.name}</h1>
          <p className={styles.englishName}>{card.englishName}</p>

          <section className={styles.section}>
            <h2>关键词</h2>
            <div className={styles.keywordRow}>
              {card.keywords.map((keyword) => (
                <span key={keyword}>{keyword}</span>
              ))}
            </div>
          </section>

          <section className={styles.section}>
            <h2>正位</h2>
            <p>{card.upright}</p>
          </section>

          <section className={styles.section}>
            <h2>逆位</h2>
            <p>{card.reversed}</p>
          </section>
        </div>
      </article>
    </main>
  );
}
