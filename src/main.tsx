import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { renderPath } from './routes/renderPaths'

const root = document.getElementById('root') as HTMLElement;
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

const currentPath = renderPath(window.location.pathname, window.location.search);

// Hidrata o HTML estático, sem descartá-lo. No desenvolvimento ou em
// rotas legadas, o shell continua sendo renderizado no cliente.
if (root.hasChildNodes() && root.dataset.prerenderedPath === currentPath) {
  hydrateRoot(root, app);
} else {
  createRoot(root).render(app);
}
