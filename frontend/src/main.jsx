import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
// Self-hosted fonts (no render-blocking third-party stylesheet)
import './styles/fonts.css';
import './index.css';
import './i18n/config';
import { useAuthStore } from './store/authStore';
import { useCatalogStore } from './services/catalog';

// Validate persisted auth token on startup
useAuthStore.getState().checkAuth();
// Start fetching the catalog before the first route renders.
useCatalogStore.getState().load();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
