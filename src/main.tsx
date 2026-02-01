import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './styles/global.css';
import { ThemeProvider } from './context/ThemeContext';
import { ModalProvider } from './context/ModalContext';
import { RefreshProvider } from './context/RefreshContext';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider>
      <ModalProvider>
        <RefreshProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </RefreshProvider>
      </ModalProvider>
    </ThemeProvider>
  </React.StrictMode>
);
