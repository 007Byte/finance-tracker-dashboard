import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// ─── Error Tracking (IR-1) ────────────────────────────────────────────────────
// Set VITE_SENTRY_DSN in .env to enable Sentry error tracking.
// Install: npm install @sentry/react  (optional — app works without it)
if (import.meta.env.VITE_SENTRY_DSN) {
  // Dynamic import via runtime string prevents TS from resolving the optional module
  const sentryPkg = '@sentry/react';
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (import(/* @vite-ignore */ sentryPkg) as Promise<any>).then((Sentry) => {
    Sentry.init({
      dsn: import.meta.env.VITE_SENTRY_DSN as string,
      environment: import.meta.env.MODE,
      integrations: [Sentry.browserTracingIntegration()],
      tracesSampleRate: 0.1,
      enabled: import.meta.env.PROD,
    });
  }).catch(() => {
    console.warn('[WealthUp] VITE_SENTRY_DSN set but @sentry/react not installed. Run: npm install @sentry/react');
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
