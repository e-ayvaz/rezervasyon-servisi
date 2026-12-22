import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RefundPage } from '../features/refund/ui/RefundPage.tsx';
import { LocaleProvider } from '../shared/ui/LocaleProvider.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LocaleProvider>
      <RefundPage />
    </LocaleProvider>
  </StrictMode>,
);
