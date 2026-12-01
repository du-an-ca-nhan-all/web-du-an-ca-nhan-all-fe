import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import { readClientSsrState } from './utils/ssrState';

const container = document.getElementById('root');

if (container) {
  const ssrState = readClientSsrState();
  const hasSsrMarkup =
    container.hasChildNodes() && container.innerHTML.trim() !== '<!--app-html-->';

  if (hasSsrMarkup) {
    hydrateRoot(container, <App initialState={ssrState ?? undefined} />);
  } else {
    createRoot(container).render(<App initialState={ssrState ?? undefined} />);
  }
}
