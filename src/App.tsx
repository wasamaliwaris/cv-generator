import { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './app-context';
import { ThemeProvider } from './theme';
import { ErrorBoundary } from './error-boundary';
import { Footer, SiteHeader, SkipLink } from './ui';
import { getAnalyticsConsent, OPEN_ANALYTICS_PREFERENCES_EVENT, setAnalyticsConsent, startAnalytics, trackPageView, type AnalyticsConsentChoice } from './analytics';

const LandingPage = lazy(() => import('./landing').then((m) => ({ default: m.LandingPage })));
const AtsCheckerPage = lazy(() => import('./ats-checker').then((m) => ({ default: m.AtsCheckerPage })));
const BuilderPage = lazy(() => import('./builder').then((m) => ({ default: m.BuilderPage })));
const ExpressPage = lazy(() => import('./express').then((m) => ({ default: m.ExpressPage })));
const CoverLetterPage = lazy(() => import('./cover-letter').then((m) => ({ default: m.CoverLetterPage })));
const AboutPage = lazy(() => import('./pages').then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() => import('./pages').then((m) => ({ default: m.ContactPage })));
const HelpPage = lazy(() => import('./pages').then((m) => ({ default: m.HelpPage })));
const MyCVsPage = lazy(() => import('./pages').then((m) => ({ default: m.MyCVsPage })));
const PrivacyPage = lazy(() => import('./pages').then((m) => ({ default: m.PrivacyPage })));
const ProfilePage = lazy(() => import('./pages').then((m) => ({ default: m.ProfilePage })));
const TemplatesPage = lazy(() => import('./pages').then((m) => ({ default: m.TemplatesPage })));
const TermsPage = lazy(() => import('./pages').then((m) => ({ default: m.TermsPage })));
const ArticlePage = lazy(() => import('./resources').then((m) => ({ default: m.ArticlePage })));
const ResourcesPage = lazy(() => import('./resources').then((m) => ({ default: m.ResourcesPage })));

function NotFoundPage() {
  return <main className="page-width not-found-page"><div className="not-found-mark">?</div><div className="eyebrow">PAGE NOT FOUND</div><h1>That path is not here.</h1><p>The page may have moved, or the address may be incomplete.</p><Link to="/" className="button button-primary button-large">Back to PathCV</Link></main>;
}

function AnalyticsConsent() {
  const { pathname } = useLocation();
  const [choice, setChoice] = useState<AnalyticsConsentChoice>(() => getAnalyticsConsent());
  const [isOpen, setIsOpen] = useState(() => getAnalyticsConsent() === null);

  useEffect(() => {
    const openPreferences = () => setIsOpen(true);
    window.addEventListener(OPEN_ANALYTICS_PREFERENCES_EVENT, openPreferences);
    return () => window.removeEventListener(OPEN_ANALYTICS_PREFERENCES_EVENT, openPreferences);
  }, []);

  useEffect(() => {
    if (choice !== 'accepted') return;
    startAnalytics();
    const frame = window.requestAnimationFrame(() => trackPageView(pathname));
    return () => window.cancelAnimationFrame(frame);
  }, [choice, pathname]);

  const choose = (next: Exclude<AnalyticsConsentChoice, null>) => {
    const wasAccepted = choice === 'accepted';
    setAnalyticsConsent(next);
    setChoice(next);
    setIsOpen(false);
    if (wasAccepted && next === 'rejected') window.location.reload();
  };

  if (!isOpen) return null;
  return <aside className="analytics-consent" role="region" aria-labelledby="analytics-consent-title">
    <div className="analytics-consent-copy">
      <strong id="analytics-consent-title">Optional analytics</strong>
      <p>Allow Google Analytics to measure page visits so we can improve PathCV? It receives page paths—not query-string CV IDs or CV text. Analytics loads only if you allow it. <Link to="/privacy">Privacy details</Link>.</p>
    </div>
    <div className="analytics-consent-actions">
      {choice && <button type="button" className="button button-outline" onClick={() => setIsOpen(false)}>Keep current choice</button>}
      <button type="button" className="button button-outline" onClick={() => choose('rejected')}>Reject analytics</button>
      <button type="button" className="button button-primary" onClick={() => choose('accepted')}>Allow analytics</button>
    </div>
  </aside>;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function RouteLoading() {
  return <main className="page-width route-loading" aria-label="Loading page"><span className="route-spinner" aria-hidden="true" /><p>Loading…</p></main>;
}

function AppShell() {
  const { pathname } = useLocation();
  return <div className="app-shell"><AnalyticsConsent /><SkipLink /><SiteHeader /><ErrorBoundary key={pathname}><ScrollToTop /><Suspense fallback={<RouteLoading />}><Routes>
    <Route path="/" element={<LandingPage />} />
    <Route path="/ai-cv" element={<Navigate to="/builder" replace />} />
    <Route path="/ats-checker" element={<AtsCheckerPage />} />
    <Route path="/builder" element={<BuilderPage />} />
    <Route path="/express" element={<ExpressPage />} />
    <Route path="/templates" element={<TemplatesPage />} />
    <Route path="/profile" element={<ProfilePage />} />
    <Route path="/my-cvs" element={<MyCVsPage />} />
    <Route path="/cover-letter" element={<CoverLetterPage />} />
    <Route path="/help" element={<HelpPage />} />
    <Route path="/privacy" element={<PrivacyPage />} />
    <Route path="/terms" element={<TermsPage />} />
    <Route path="/about" element={<AboutPage />} />
    <Route path="/contact" element={<ContactPage />} />
    <Route path="/resources" element={<ResourcesPage />} />
    <Route path="/resources/:slug" element={<ArticlePage />} />
    <Route path="*" element={<NotFoundPage />} />
  </Routes></Suspense></ErrorBoundary><Footer /></div>;
}

export default function App() {
  return <AppProvider><ThemeProvider><BrowserRouter><AppShell /></BrowserRouter></ThemeProvider></AppProvider>;
}
