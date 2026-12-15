import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

/* Google Analytics 4, loaded only after explicit consent.
   Page views send the path only — never query strings, which can contain
   local CV ids. No CV content is ever sent to analytics. */
const MEASUREMENT_ID = 'G-3G8T5MM6CR';
const CONSENT_KEY = 'pathcv-analytics-consent';

type Gtag = (...args: unknown[]) => void;

function loadAnalytics() {
  const w = window as unknown as { dataLayer?: unknown[]; gtag?: Gtag };
  if (w.gtag) return;
  w.dataLayer = w.dataLayer ?? [];
  w.gtag = (...args: unknown[]) => { w.dataLayer?.push(args); };
  w.gtag('js', new Date());
  w.gtag('config', MEASUREMENT_ID, { send_page_view: false, anonymize_ip: true });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
  document.head.appendChild(script);
}

function sendPageView(pathname: string) {
  const w = window as unknown as { gtag?: Gtag };
  w.gtag?.('event', 'page_view', { page_path: pathname, page_location: `https://www.pathcv.com${pathname}` });
}

export function AnalyticsConsent() {
  const { pathname } = useLocation();
  const [choice, setChoice] = useState<'granted' | 'denied' | 'unset' | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CONSENT_KEY);
      setChoice(saved === 'granted' || saved === 'denied' ? saved : 'unset');
    } catch {
      setChoice('denied');
    }
  }, []);

  useEffect(() => {
    if (choice !== 'granted') return;
    loadAnalytics();
    sendPageView(pathname);
  }, [choice, pathname]);

  if (choice !== 'unset') return null;

  const decide = (value: 'granted' | 'denied') => {
    try { localStorage.setItem(CONSENT_KEY, value); } catch { /* private mode */ }
    setChoice(value);
  };

  return (
    <div className="analytics-consent" role="dialog" aria-label="Analytics choice">
      <p>PathCV can use Google Analytics to count visits and see which pages help people. It never receives your CV content. <Link to="/privacy">Privacy</Link></p>
      <div className="analytics-consent-actions">
        <button type="button" className="button button-outline" onClick={() => decide('denied')}>No thanks</button>
        <button type="button" className="button button-primary" onClick={() => decide('granted')}>Allow analytics</button>
      </div>
    </div>
  );
}
