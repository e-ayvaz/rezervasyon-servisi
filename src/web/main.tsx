import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { PageCrash } from '../features/refund/ui/PageCrash.tsx';
import { RefundPage } from '../features/refund/ui/RefundPage.tsx';
import { ErrorBoundary } from '../shared/ui/ErrorBoundary.tsx';
import { LocaleProvider } from '../shared/ui/LocaleProvider.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LocaleProvider>
      <ErrorBoundary fallback={<PageCrash />}>
        <RefundPage />
      </ErrorBoundary>
    </LocaleProvider>
  </StrictMode>,
);
