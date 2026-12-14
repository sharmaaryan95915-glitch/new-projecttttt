import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { PortalProvider } from './context/PortalContext';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PortalProvider>
      <App />
    </PortalProvider>
  </StrictMode>,
);
