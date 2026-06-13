import { BookOpen, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import styles from './index.module.less';

export default function HomePage() {
  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <p className={styles.eyebrow}>Tarot Studio</p>
        <h1>塔罗占卜小站</h1>
        <p className={styles.copy}>先把问题放到桌面上，再抽出一组牌。这里不会替你决定命运，只帮你把直觉和选择看得更清楚。</p>
        <div className={styles.actions}>
          <Link className={styles.primaryLink} to="/draw">
            <Sparkles size={18} />
            开始抽牌
          </Link>
          <Link className={styles.mutedLink} to="/cards">
            <BookOpen size={18} />
            查看牌库
          </Link>
        </div>
      </section>
    </main>
  );
}
