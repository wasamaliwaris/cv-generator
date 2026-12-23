export const MEASUREMENT_ID = 'G-3G8T5MM6CR';

type Gtag = (...args: unknown[]) => void;
type AnalyticsWindow = { dataLayer?: unknown[]; gtag?: Gtag };

const analyticsWindow = () => window as unknown as AnalyticsWindow;

/* gtag.js only runs commands queued as a real `arguments` object. Do not
   rewrite this with rest parameters: arrays are silently ignored, so the
   script loads but no visit is ever recorded. */
export function installGtag() {
  const w = analyticsWindow();
  const queue: unknown[] = (w.dataLayer = w.dataLayer ?? []);
  w.gtag = function gtag() { queue.push(arguments); };
  w.gtag('js', new Date());
  w.gtag('config', MEASUREMENT_ID, { send_page_view: false, anonymize_ip: true });
}

export function loadAnalytics() {
  if (analyticsWindow().gtag) return;
  installGtag();
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
  document.head.appendChild(script);
}

/* Path only: query strings can contain local CV ids. */
export function sendPageView(pathname: string) {
  analyticsWindow().gtag?.('event', 'page_view', { page_path: pathname, page_location: `https://www.pathcv.com${pathname}` });
}
