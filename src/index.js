import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// tell the boot loader in index.html that the app has painted (fonts included)
const signalReady = () => requestAnimationFrame(() => requestAnimationFrame(() => window.__portfolioReady && window.__portfolioReady()));
if (document.fonts && document.fonts.ready) document.fonts.ready.then(signalReady, signalReady);
else signalReady();
