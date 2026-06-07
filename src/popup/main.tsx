import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AppProvider } from '@providers/AppProvider';
import { PopupApp } from './PopupApp';
import '@/styles/globals.css';

const container = document.getElementById('root');
if (!container) throw new Error('Root element #root not found');

createRoot(container).render(
  <StrictMode>
    <AppProvider>
      <PopupApp />
    </AppProvider>
  </StrictMode>,
);
