import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import CardDetailPage from './pages/CardDetail/CardDetailPage.tsx';
import DrawPage from './pages/CardDraw/DrawPage.tsx';
import CardWikiPage from './pages/CardWiki/CardWikiPage.tsx';
import HomePage from './pages/Home/HomePage.tsx';
import type { DrawPageRequest } from './types/tarotReading.ts';
import { addVsCodeMessageListener, isVsCodeWebview, postVsCodeMessage } from './utils/vscode.ts';

export default function App() {
  const navigate = useNavigate();
  const [drawRequest, setDrawRequest] = useState<DrawPageRequest | null>(null);

  useEffect(() => {
    if (!isVsCodeWebview()) {
      return;
    }

    postVsCodeMessage({ type: 'webviewReady' });

    return addVsCodeMessageListener((message) => {
      if (message.type === 'newReading') {
        setDrawRequest({ kind: 'new', nonce: Date.now() });
        navigate('/draw');
        return;
      }

      if (message.type === 'openReading') {
        setDrawRequest({
          kind: 'open',
          nonce: Date.now(),
          record: message.record,
        });
        navigate('/draw');
      }
    });
  }, [navigate]);

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/draw" element={<DrawPage drawRequest={drawRequest} />} />
      <Route path="/cards" element={<CardWikiPage />} />
      <Route path="/cards/:cardId" element={<CardDetailPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
