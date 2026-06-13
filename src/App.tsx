import { Navigate, Route, Routes } from 'react-router-dom';
import CardDetailPage from './pages/CardDetail/CardDetailPage.tsx';
import DrawPage from './pages/CardDraw/DrawPage.tsx';
import CardWikiPage from './pages/CardWiki/CardWikiPage.tsx';
import HomePage from './pages/Home/HomePage.tsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/draw" element={<DrawPage />} />
      <Route path="/cards" element={<CardWikiPage />} />
      <Route path="/cards/:cardId" element={<CardDetailPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
