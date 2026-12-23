import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './tailwind.css';
import App from './App.jsx';
import { AuthProvider } from './components/auth-provider';
import { startMeasurement } from './lib/measurement';

startMeasurement();

const app = (
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider><App /></AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
const root = document.getElementById('root');
if (location.pathname === '/' && root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);

import './components/ui/motion-footer.css';

import './components/ui/dock.css';

import './components/ui/scroll-product-hero.css';

import './home-shell.css';
