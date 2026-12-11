const MEASUREMENT_ID = 'G-3G8T5MM6CR';
export const ANALYTICS_CONSENT_KEY = 'pathcv-analytics-consent';
export const OPEN_ANALYTICS_PREFERENCES_EVENT = 'pathcv:open-analytics-preferences';

export type AnalyticsConsentChoice = 'accepted' | 'rejected' | null;

let analyticsLoaded = false;

declare global {
  interface Window {
    dataLayer?: unknown[][];
    gtag?: (...args: unknown[]) => void;
  }
}

export function getAnalyticsConsent(): AnalyticsConsentChoice {
  if (typeof window === 'undefined') return null;
  try {
    const choice = window.localStorage.getItem(ANALYTICS_CONSENT_KEY);
    return choice === 'accepted' || choice === 'rejected' ? choice : null;
  } catch {
    return null;
  }
}

export function setAnalyticsConsent(choice: Exclude<AnalyticsConsentChoice, null>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ANALYTICS_CONSENT_KEY, choice);
  } catch {
    // Analytics remains session-only when local storage is unavailable.
  }
  if (choice === 'rejected') clearAnalyticsCookies();
}

export function startAnalytics(): void {
  if (typeof window === 'undefined' || analyticsLoaded) return;
  analyticsLoaded = true;

  const dataLayer = window.dataLayer ?? (window.dataLayer = []);
  window.gtag = (...args: unknown[]) => { dataLayer.push(args); };

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
  script.onerror = () => { analyticsLoaded = false; };
  document.head.appendChild(script);

  window.gtag('js', new Date());
  // The React Router tracker sends one sanitized page view per route change.
  window.gtag('config', MEASUREMENT_ID, { send_page_view: false });
}

export function trackPageView(pathname: string): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  const pagePath = pathname || '/';
  const pageLocation = `${window.location.origin}${pagePath}`;
  window.gtag('set', { page_location: pageLocation });
  window.gtag('event', 'page_view', {
    page_title: document.title,
    page_location: pageLocation,
    page_path: pagePath,
  });
}

function clearAnalyticsCookies(): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const names = document.cookie
    .split(';')
    .map((cookie) => cookie.trim().split('=')[0])
    .filter((name) => /^_ga(?:_|$)|^_gid$|^_gat(?:_|$)/.test(name));
  const domains = ['', window.location.hostname, `.${window.location.hostname}`];
  for (const name of names) {
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; Path=/${domain ? `; Domain=${domain}` : ''}; SameSite=Lax`;
    }
  }
}
