import React from 'react';
import ReactDOM from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MotionConfig
      reducedMotion="user"
      transition={{ type: 'spring', duration: 0.3, bounce: 0 }}
    >
      <App />
    </MotionConfig>
  </React.StrictMode>
);
