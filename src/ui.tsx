import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AlertCircle, ArrowRight, Check, CheckCircle2, ChevronDown, Info, Menu, TriangleAlert, X } from 'lucide-react';
import { message } from './strings';
import { ThemeToggle } from './theme';
import { SITE_URL, SOCIAL_FACEBOOK, SOCIAL_INSTAGRAM, SOCIAL_LINKEDIN, SOCIAL_WHATSAPP } from './site';
import facebookIcon from './assets/facebook.svg';
import instagramIcon from './assets/instagram.svg';
import linkedinIcon from './assets/linkedin.svg';
import whatsappIcon from './assets/whatsapp.svg';

export function Button({ children, className = '', variant = 'primary', ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'danger' }) {
  return <button className={`button button-${variant} inline-flex items-center justify-center ${className}`} {...props}>{children}</button>;
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open]);
  const close = () => setOpen(false);
  return (
    <header ref={headerRef} className={`site-header ${scrolled ? 'scrolled' : ''}`}>
      <div className="site-header-inner page-width">
        <Link to="/" className="brand" aria-label="PathCV home" onClick={close}>
          <span className="brand-mark" aria-hidden="true">P</span><span>Path<span className="brand-light">CV</span></span>
        </Link>
        <button ref={menuButtonRef} className="mobile-menu-button" type="button" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} aria-controls="main-navigation-menu" onClick={() => setOpen(!open)}>
          {open ? <X size={21} /> : <Menu size={21} />}
        </button>
        <nav id="main-navigation-menu" className={`main-nav ${open ? 'main-nav-open' : ''}`} aria-label="Main navigation">
          <NavLink to="/#how-it-works" end onClick={close}>{message('nav').howItWorks}</NavLink>
          <NavLink to="/templates" onClick={close}>{message('nav').templates}</NavLink>
          <NavLink to="/resources" onClick={close}>Resources</NavLink>
          <NavLink to="/ats-checker" onClick={close}>ATS Score Checker</NavLink>
          <NavLink to="/my-cvs" onClick={close}>My CVs</NavLink>
          <NavLink to="/help" onClick={close}>{message('nav').help}</NavLink>
          <NavLink to="/about" onClick={close}>About</NavLink>
          <Link to="/builder?new=1" rel="nofollow" className="button button-primary nav-cta" onClick={close}>{message('nav').createMyCv} <ArrowRight size={16} /></Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}

export function SocialLinks({ className = '' }: { className?: string }) {
  const links: { href: string; label: string; cls: string; img: string }[] = [
    { href: SOCIAL_FACEBOOK, label: 'Facebook', cls: 'is-facebook', img: facebookIcon },
    { href: SOCIAL_INSTAGRAM, label: 'Instagram', cls: 'is-instagram', img: instagramIcon },
    { href: SOCIAL_LINKEDIN, label: 'LinkedIn', cls: 'is-linkedin', img: linkedinIcon },
    { href: SOCIAL_WHATSAPP, label: 'WhatsApp', cls: 'is-whatsapp', img: whatsappIcon },
  ];
  return (
    <div className={`social-links${className ? ` ${className}` : ''}`}>
      {links.map(({ href, label, cls, img }) => <a key={label} className={`social-link ${cls}`} href={href} target="_blank" rel="me noopener noreferrer" title={label}><img src={img} alt={`PathCV on ${label}`} /></a>)}
    </div>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="page-width footer-inner">
        <div className="footer-brand">
          <Link to="/" className="brand"><span className="brand-mark" aria-hidden="true">P</span><span>Path<span className="brand-light">CV</span></span></Link>
          <p>Make your next step your own. Build for free and keep your drafts on this device.</p>
          <p className="footer-contact">Questions or ideas? <Link to="/contact">Contact PathCV</Link>.</p>
          <div className="footer-badges"><span className="footer-badge">No signup</span><span className="footer-badge">No watermark</span><span className="footer-badge">Free PDF</span></div>
          <SocialLinks className="footer-social" />
        </div>
        <nav className="footer-grid" aria-label="Footer navigation">
          <div className="footer-col"><strong>Build</strong><Link to="/builder">CV builder</Link><Link to="/ai-cv">Create CV using AI — $1</Link><Link to="/express">Express mode</Link><Link to="/templates">{message('nav').templates}</Link><Link to="/cover-letter">{message('footer').coverLetter}</Link></div>
          <div className="footer-col"><strong>Workspace</strong><Link to="/ats-checker">ATS Score Checker</Link><Link to="/my-cvs">{message('footer').savedCvs}</Link><Link to="/profile">{message('footer').profile}</Link><Link to="/help">Export &amp; backup</Link></div>
          <div className="footer-col"><strong>Resources</strong><Link to="/#how-it-works">{message('nav').howItWorks}</Link><Link to="/resources">Guides &amp; articles</Link><Link to="/help">{message('nav').help}</Link><Link to="/privacy">{message('footer').privacy}</Link></div>
          <div className="footer-col"><strong>Company</strong><Link to="/about">About us</Link><Link to="/contact">Contact</Link><Link to="/terms">Terms of use</Link></div>
        </nav>
      </div>
      <div className="page-width footer-bottom"><span>© {new Date().getFullYear()} PathCV</span><span className="footer-note">Free to build. Yours to keep.</span></div>
    </footer>
  );
}

export function Field({ label, hint, error, className = '', children, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string; error?: string; children?: React.ReactNode; className?: string }) {
  return (
    <label className={`field ${className}`}>
      <span className="field-label">{label}</span>
      {children ?? <input {...props} aria-invalid={Boolean(error) || props['aria-invalid']} />}
      {hint && <span className="field-hint">{hint}</span>}
      {error && <span className="field-error" role="alert">{error}</span>}
    </label>
  );
}

export function TextAreaField({ label, hint, error, className = '', ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; hint?: string; error?: string; className?: string }) {
  return (
    <label className={`field ${className}`}>
      <span className="field-label">{label}</span>
      <textarea {...props} aria-invalid={Boolean(error) || props['aria-invalid']} />
      {hint && <span className="field-hint">{hint}</span>}
      {error && <span className="field-error" role="alert">{error}</span>}
    </label>
  );
}

export function SelectField({ label, children, className = '', ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { label: string; children: React.ReactNode; className?: string }) {
  return <label className={`field ${className}`}><span className="field-label">{label}</span><select {...props}>{children}</select></label>;
}

export function PageHeading({ eyebrow, title, description, actions }: { eyebrow?: string; title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="page-heading">
      <div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1>{description && <p>{description}</p>}</div>
      {actions && <div className="page-heading-actions">{actions}</div>}
    </div>
  );
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: React.ReactNode }) {
  return <div className="empty-state"><div className="empty-state-mark"><ChevronDown size={19} /></div><h3>{title}</h3><p>{description}</p>{action}</div>;
}

export function LocalDataNotice() {
  return <div className="local-note"><span className="local-note-check"><Check size={14} /></span><span><strong>Private by design.</strong> Your data stays in this browser on this device. Clearing browser data will remove it. Use Export JSON to back up.</span></div>;
}

const noticeIcons = {
  info: <Info size={16} />,
  success: <CheckCircle2 size={16} />,
  warning: <TriangleAlert size={16} />,
  error: <AlertCircle size={16} />,
};

export function InlineNotice({ children, tone = 'info' }: { children: React.ReactNode; tone?: 'info' | 'success' | 'warning' | 'error' }) {
  return <div className={`inline-notice notice-${tone}`} role={tone === 'error' ? 'alert' : undefined}><span className="notice-icon">{noticeIcons[tone]}</span><span>{children}</span></div>;
}

export function BackLink({ to, children, rel }: { to: string; children: React.ReactNode; rel?: string }) {
  return <Link to={to} rel={rel} className="back-link">← {children}</Link>;
}

export function HelpAboutTabs() {
  const { pathname } = useLocation();
  return <nav className="page-tabs" aria-label="Help and about">
    <NavLink to="/help" className={pathname === '/help' ? 'active' : ''}>Help</NavLink>
    <NavLink to="/about" className={pathname === '/about' ? 'active' : ''}>About</NavLink>
  </nav>;
}

const DEFAULT_META_DESCRIPTION = 'Build a clean, ATS-friendly CV in minutes — free, no account, no watermark. 16 templates, free ATS checker and PDF download. Your data stays on your device.';

export interface PageMetadata {
  title: string;
  description?: string;
  path: string;
  robots?: string;
}

export interface PageMetadataCollector { current?: PageMetadata }
const PageMetadataContext = createContext<PageMetadataCollector | null>(null);

export function PageMetadataProvider({ collector, children }: { collector: PageMetadataCollector; children: ReactNode }) {
  return <PageMetadataContext.Provider value={collector}>{children}</PageMetadataContext.Provider>;
}

export function usePageTitle(title: string) {
  usePageMeta({ title, path: '/' });
}

function updateHeadTag(selector: string, attribute: string, value: string | undefined): () => void {
  let element = document.head.querySelector<HTMLElement>(selector);
  const created = !element;
  if (!element && value !== undefined) {
    const isLink = selector.startsWith('link');
    element = document.createElement(isLink ? 'link' : 'meta');
    const match = selector.match(/\[(name|property|rel)="([^"]+)"\]/);
    if (match) element.setAttribute(match[1], match[2]);
    document.head.appendChild(element);
  }
  if (!element) return () => {};
  const previous = element.getAttribute(attribute);
  if (value === undefined) element.removeAttribute(attribute);
  else element.setAttribute(attribute, value);
  return () => {
    if (created) element?.remove();
    else if (previous === null) element?.removeAttribute(attribute);
    else element?.setAttribute(attribute, previous);
  };
}

export function usePageMeta(metadata: PageMetadata) {
  const collector = useContext(PageMetadataContext);
  if (collector) collector.current = metadata;
  const { title, description, path, robots } = metadata;
  useEffect(() => {
    const previousTitle = document.title;
    document.title = title;
    const canonical = `${SITE_URL}${path}`;
    const restore = [
      updateHeadTag('meta[name="description"]', 'content', description ?? DEFAULT_META_DESCRIPTION),
      updateHeadTag('link[rel="canonical"]', 'href', canonical),
      updateHeadTag('meta[property="og:title"]', 'content', title),
      updateHeadTag('meta[property="og:description"]', 'content', description ?? DEFAULT_META_DESCRIPTION),
      updateHeadTag('meta[property="og:url"]', 'content', canonical),
      updateHeadTag('meta[name="twitter:title"]', 'content', title),
      updateHeadTag('meta[name="twitter:description"]', 'content', description ?? DEFAULT_META_DESCRIPTION),
      updateHeadTag('meta[name="robots"]', 'content', robots),
    ];
    return () => {
      document.title = previousTitle;
      restore.reverse().forEach((restoreTag) => restoreTag());
    };
  }, [title, description, path, robots]);
}

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  const serialized = JSON.stringify(data).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialized }} />;
}

export function SkipLink() {
  useEffect(() => {
    const tagMain = () => {
      const main = document.querySelector('main');
      if (main) {
        if (!main.id) main.id = 'main-content';
        if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
      }
    };
    tagMain();
    const observer = new MutationObserver(tagMain);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);
  const jump = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const main = document.querySelector('main');
    if (main) {
      if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
      (main as HTMLElement).focus({ preventScroll: false });
    }
  };
  return <a href="#main-content" className="skip-link" onClick={jump}>Skip to content</a>;
}

export function ScoreRing({ score, size = 44, label = 'CV completeness', suffix = '' }: { score: number; size?: number; label?: string; suffix?: string }) {
  const radius = (size - 8) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, score)) / 100) * circumference;
  const tone = score >= 70 ? 'good' : score >= 40 ? 'ok' : 'low';
  return (
    <span className={`score-ring score-${tone}`} style={{ width: size, height: size }} role="img" aria-label={`${label} ${score} percent`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} className="score-track" />
        <circle cx={size / 2} cy={size / 2} r={radius} className="score-fill" strokeDasharray={circumference} strokeDashoffset={offset} />
      </svg>
      <strong>{score}{suffix}</strong>
    </span>
  );
}
