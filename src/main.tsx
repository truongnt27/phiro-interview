import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { JOBS_STORAGE_KEY } from './constants';
import { store } from './store/store';
import App from './App.tsx';
import './index.css';

store.subscribe(() => {
  try {
    localStorage.setItem(
      JOBS_STORAGE_KEY,
      JSON.stringify(store.getState().jobs.items),
    );
  } catch {
    // Storage can be unavailable in private browsing contexts.
  }
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </StrictMode>,
);
