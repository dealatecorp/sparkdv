import './tailwind.css';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { LazyMotion, domAnimation } from 'motion/react';
import '@fontsource/dm-sans/latin-400.css';
import '@fontsource/dm-sans/latin-500.css';
import '@fontsource/dm-sans/latin-600.css';
import '@fontsource/dm-sans/latin-700.css';
import App from './App.jsx';
import { AuthProvider } from './components/auth-provider';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <LazyMotion features={domAnimation}><AuthProvider><App /></AuthProvider></LazyMotion>
    </BrowserRouter>
  </React.StrictMode>,
);

import './redesign.css';

import './components/ui/motion-footer.css';

import './components/ui/dock.css';

import './components/ui/scroll-product-hero.css';

import './commerce.css';
