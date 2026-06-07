import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AppProvider } from '@providers/AppProvider';
import { LiveKitProvider } from '@providers/LiveKitProvider';
import { SidePanelApp } from './SidePanelApp';
import '@/styles/globals.css';

const container = document.getElementById('root');
if (!container) throw new Error('Root element #root not found');

createRoot(container).render(
  <StrictMode>
    <AppProvider>
      <LiveKitProvider>
        <SidePanelApp />
      </LiveKitProvider>
    </AppProvider>
  </StrictMode>,
);
