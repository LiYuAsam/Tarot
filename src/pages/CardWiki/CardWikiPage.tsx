import { Link } from 'react-router-dom';
import { tarotCards } from '../../data/tarotCards.ts';
import styles from './index.module.less';

export default function CardWikiPage() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Card Wiki</p>
          <h1>牌库</h1>
        </div>
        <div className={styles.headerActions}>
          <Link className={styles.textLink} to="/draw">
            开始抽牌
          </Link>
          <Link className={styles.textLink} to="/">
            返回首页
          </Link>
        </div>
      </header>

      <section className={styles.cardGrid} aria-label="塔罗牌列表">
        {tarotCards.map((card) => (
          <Link className={styles.cardTile} key={card.id} to={`/cards/${card.id}`}>
            <img src={card.imageUrl} alt={`${card.name} 牌面`} />
            <div>
              <strong>{card.name}</strong>
              <span>{card.englishName}</span>
            </div>
          </Link>
        ))}
      </section>
    </main>
  );
}
