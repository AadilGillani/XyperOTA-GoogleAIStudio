import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { initPublicAnalyticsAndAds } from './lib/publicConfig';

initPublicAnalyticsAndAds();

if (localStorage.getItem('xyper:simpleMode') === '1') {
  document.documentElement.classList.add('simple-mode');
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
