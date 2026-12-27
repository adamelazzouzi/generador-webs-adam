import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  const teniaControlador = Boolean(navigator.serviceWorker.controller);
  let recargandoPorActualizacion = false;

  if (!import.meta.env.DEV) {
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!teniaControlador || recargandoPorActualizacion) return;
      recargandoPorActualizacion = true;
      window.location.reload();
    });
  }

  registerSW({
    immediate: true,
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;
      const comprobar = () => {
        if (!registration.installing && navigator.onLine) {
          void registration.update().catch(() => {});
        }
      };
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') comprobar();
      });
      window.addEventListener('online', comprobar);
      window.setInterval(comprobar, 60_000 * 15);
    },
  });
}

createRoot(document.getElementById('root')!).render(<App />);
