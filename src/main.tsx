import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource/cormorant-garamond/latin-400.css';
import '@fontsource/cormorant-garamond/latin-400-italic.css';
import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/cormorant-garamond/latin-600.css';
import '@fontsource/noto-serif-gujarati/gujarati-400.css';
import '@fontsource/noto-serif-gujarati/gujarati-500.css';
import '@fontsource/noto-serif-gujarati/gujarati-600.css';
import '@fontsource/italiana/latin-400.css';
import { InvitationProvider } from './hooks/useInvitation';
import App from './App';
import './styles/global.css';
import './styles/opening.css';
import './styles/sections.css';
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <InvitationProvider>
      <App />
    </InvitationProvider>
  </React.StrictMode>,
);

import './styles/wedding-updates.css';
import './styles/celebration-themes.css';
import './styles/browser-background.css';
