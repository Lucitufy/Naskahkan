import '@fontsource/courier-prime/400.css';
import '@fontsource/courier-prime/700.css';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { load } from './storage';
import './styles.css';

// Satu tab saja yang boleh mengedit; kunci dipegang selama tab terbuka.
void navigator.locks.request('naskahkan-p1', { ifAvailable: true }, async (lock) => {
  const initial = await load();
  createRoot(document.getElementById('root')!).render(<App initial={initial} readOnly={!lock} />);
  if (lock) await new Promise(() => {});
});
