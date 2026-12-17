import React from 'react';
import ReactDOM, { hydrateRoot } from 'react-dom/client';
import App from './App';
import './fonts.css';
import './styles.css';
import './ats.css';
import './analytics.css';
import './layout-fixes.css';
import './templates.css';
import './ai-cv.css';

const root = document.getElementById('root')!;
const app = <React.StrictMode><App /></React.StrictMode>;
if (root.dataset.hydrate === 'true') hydrateRoot(root, app);
else ReactDOM.createRoot(root).render(app);
