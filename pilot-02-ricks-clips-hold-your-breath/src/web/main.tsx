import '@fontsource-variable/inter';
import '@fontsource-variable/space-grotesk';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles.css';

// Keep Remotion static assets under Vite's deployment base (e.g. /pilot-02/).
// The renderer/studio has its own staticBase and does not use this web entry.
if (import.meta.env.BASE_URL !== '/') {
  window.remotion_staticBase = import.meta.env.BASE_URL.replace(/\/$/, '');
}

createRoot(document.getElementById('root')!).render(<App />);
