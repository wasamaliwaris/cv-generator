import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Check, CreditCard, KeyRound, LockKeyhole, Sparkles } from 'lucide-react';
import { useAppData } from './app-context';
import {
  TEMPLATE_META, TEMPLATE_ORDER, emptyProfile, newDocument, uid,
  type MonthDate, type Profile, type TemplateId,
} from './model';
import { SITE_URL } from './site';
import { Button, Field, InlineNotice, JsonLd, SelectField, TextAreaField, usePageMeta } from './ui';

type Provider = 'stripe' | 'jazzcash' | 'easypaisa';
interface AiCvConfig {
  priceUsd: string;
  pricePkr: number;
  providers: Record<Provider, boolean>;
  aiReady: boolean;
  coreReady: boolean;
  unlocked: boolean;
}
interface GeneratedProfile {
  personal: { firstName: string; lastName: string; headline: string; email: string; phone: string; city: string; country: string; website: string; linkedin: string };
  summary: string;
  workExperience: { title: string; employer: string; location: string; startDate: MonthDate; endDate: MonthDate; current: boolean; description: string; achievements: string }[];
  education: { qualification: string; institution: string; location: string; startDate: MonthDate; endDate: MonthDate; currentlyStudying: boolean; fieldOfStudy: string; grade: string; coursework: string }[];
  skills: string[];
  languages: { language: string; proficiency: Profile['languages'][number]['proficiency'] }[];
  projects: { title: string; organization: string; description: string }[];
}

const PROVIDERS: { id: Provider; name: string; detail: string }[] = [
  { id: 'stripe', name: 'Stripe', detail: 'International cards · $1.00 USD' },
  { id: 'jazzcash', name: 'JazzCash', detail: 'Pakistan mobile wallet' },
  { id: 'easypaisa', name: 'EasyPaisa', detail: 'Pakistan mobile account' },
];

async function api(action: string, body?: Record<string, unknown>) {
  const response = await fetch(`/api/ai-cv?action=${action}`, body === undefined
    ? { credentials: 'same-origin' }
    : {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
  return data;
}

function toProfile(generated: GeneratedProfile): Profile {
  const profile = emptyProfile();
  profile.personal = { ...profile.personal, ...generated.personal };
  profile.summary = generated.summary;
  profile.workExperience = generated.workExperience.map((item, order) => ({ ...item, id: uid(), order, links: [] }));
  profile.education = generated.education.map((item, order) => ({ ...item, id: uid(), order, credentialLink: '' }));
  profile.skills = generated.skills.map((name, order) => ({
    id: uid(), order, category: 'Professional' as const, customCategory: '', name, proficiency: '',
  }));
  profile.languages = generated.languages.map((item, order) => ({ ...item, id: uid(), order, cefr: '' as const }));
  profile.optionalSections = generated.projects.map((item, order) => ({
    id: uid(), order, sectionKey: 'projects' as const, customTitle: '', title: item.title,
    organization: item.organization, location: '', startDate: null, endDate: null,
    description: item.description, link: '',
  }));
  return profile;
}

export function AiCvPage() {
  usePageMeta({
    title: 'Create CV Using AI — $1 | No Signup CV Builder | PathCV',
    description: 'Create a CV using AI for a one-time $1. Pay with Stripe, JazzCash or EasyPaisa, unlock permanently with email and license key, then edit in 16 free templates.',
    path: '/ai-cv',
  });
  const { setData } = useAppData();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [config, setConfig] = useState<AiCvConfig | null>(null);
  const [email, setEmail] = useState('');
  const [licenseKey, setLicenseKey] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [templateId, setTemplateId] = useState<TemplateId>('clear');
  const [form, setForm] = useState({ name: '', phone: '', targetRole: '', location: '', details: '' });
  const [consent, setConsent] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const claim = searchParams.get('claim');
        const payment = searchParams.get('payment');
        if (claim) {
          const result = await api('claim', { claim });
          if (cancelled) return;
          setEmail(result.email); setLicenseKey(result.licenseKey); setUnlocked(true);
          setNotice('Payment confirmed. Your AI CV creator is unlocked permanently — save your license key below.');
          setSearchParams({}, { replace: true });
        } else if (payment === 'cancelled') setNotice('Payment cancelled. Nothing was charged.');
        else if (payment === 'failed') setError('That payment could not be confirmed. Nothing was unlocked; please try again or contact PathCV.');
        const loaded = await api('config');
        if (!cancelled) { setConfig(loaded); setUnlocked((value) => value || loaded.unlocked); }
      } catch (caught) {
        if (!cancelled) setError(caught instanceof Error ? caught.message : 'The AI CV service is unavailable.');
        try { const loaded = await api('config'); if (!cancelled) setConfig(loaded); } catch { /* Keep the first error. */ }
      }
    })();
    return () => { cancelled = true; };
    // Run once on arrival; claim links are consumed and removed above.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const checkout = async (provider: Provider) => {
    setError(''); setNotice(''); setBusy(provider);
    try {
      const result = await api('checkout', { email, provider });
      if (result.url) { window.location.assign(result.url); return; }
      const formElement = document.createElement('form');
      formElement.method = 'POST';
      formElement.action = result.formAction;
      for (const [name, value] of Object.entries(result.fields as Record<string, string>)) {
        const input = document.createElement('input');
        input.type = 'hidden'; input.name = name; input.value = value;
        formElement.appendChild(input);
      }
      document.body.appendChild(formElement);
      formElement.submit();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Checkout could not be started.');
      setBusy('');
    }
  };

  const unlock = async () => {
    setError(''); setNotice(''); setBusy('unlock');
    try {
      await api('unlock', { email, licenseKey });
      setUnlocked(true);
      setNotice('Unlocked. Your license works permanently on any device with this email and key.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unlock failed.');
    } finally { setBusy(''); }
  };

  const generate = async () => {
    setError(''); setNotice(''); setBusy('generate');
    try {
      const result = await api('generate', { ...form, email, consent });
      const profile = toProfile(result.profile as GeneratedProfile);
      const document = newDocument(profile, templateId, form.targetRole ? `${form.targetRole} CV` : 'AI CV');
      document.setup = { ...document.setup, targetRole: form.targetRole };
      setData((current) => ({ ...current, documents: [document, ...current.documents] }));
      navigate(`/builder?id=${encodeURIComponent(document.id)}`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Generation failed.');
      setBusy('');
    }
  };

  const anyProvider = config ? Object.values(config.providers).some(Boolean) : false;

  return <main id="main-content" tabIndex={-1} className="page-width standard-page ai-cv-page">
    <JsonLd data={{
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'PathCV AI CV Creator',
      url: `${SITE_URL}/ai-cv`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      offers: { '@type': 'Offer', price: '1.00', priceCurrency: 'USD', availability: 'https://schema.org/InStock' },
    }} />
    <div className="ai-cv-hero">
      <div>
        <div className="eyebrow">OPTIONAL AI CREATOR</div>
        <h1>Create CV using AI — $1.</h1>
        <p>Pay once, unlock the AI CV creator permanently with your email and license key, then edit the draft in any of PathCV’s 16 templates. The free no signup CV builder, templates, ATS score checker and PDF download stay free.</p>
        <ul className="ai-cv-points">
          <li><Check size={16} /> One-time $1 USD international price</li>
          <li><Check size={16} /> JazzCash and EasyPaisa for Pakistan{config ? ` · Rs ${config.pricePkr}` : ''}</li>
          <li><Check size={16} /> Permanent email + license key unlock, no account password</li>
          <li><Check size={16} /> You review and edit everything before downloading</li>
        </ul>
      </div>
      <div className="ai-cv-price-card" aria-label="AI CV creator price">
        <Sparkles size={24} />
        <strong>$1</strong>
        <span>one-time permanent unlock</span>
        <small>Pakistan wallets are charged the rupee price shown at checkout.</small>
      </div>
    </div>

    {error && <InlineNotice tone="error">{error}</InlineNotice>}
    {notice && <InlineNotice tone="success">{notice}</InlineNotice>}

    <div className="ai-cv-grid">
      <section className="ai-cv-card" aria-labelledby="ai-cv-pay-heading">
        <h2 id="ai-cv-pay-heading"><CreditCard size={19} /> 1. Unlock for $1</h2>
        <Field label="Email for your license key" type="email" autoComplete="email" value={email}
          onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com"
          hint="Your permanent license is tied to this email. No password account is created." />
        <div className="ai-cv-providers">
          {PROVIDERS.map((provider) => {
            const enabled = Boolean(config?.providers[provider.id]);
            return <Button key={provider.id} type="button" variant={provider.id === 'stripe' ? 'primary' : 'secondary'}
              disabled={!enabled || busy !== ''} onClick={() => checkout(provider.id)}>
              {busy === provider.id ? 'Opening checkout…' : `Pay with ${provider.name}`}
              <span>{provider.id === 'stripe' ? provider.detail : `${provider.detail}${config ? ` · Rs ${config.pricePkr}` : ''}`}</span>
            </Button>;
          })}
        </div>
        {config && !anyProvider && <InlineNotice>Payments are being connected. The free builder remains fully available while checkout is switched on.</InlineNotice>}
        <p className="ai-cv-fineprint">Payment is confirmed by the provider on our server before a license is issued. Card details never touch PathCV. See <Link to="/terms">Terms</Link> and <Link to="/privacy">Privacy</Link>.</p>
        <hr />
        <h3><KeyRound size={17} /> Already paid?</h3>
        <Field label="License key" value={licenseKey} onChange={(event) => setLicenseKey(event.target.value)}
          placeholder="PATHCV-XXXXX-XXXXX-XXXXX-XXXXX" autoComplete="off" />
        <Button type="button" variant="secondary" disabled={busy !== ''} onClick={unlock}>
          {busy === 'unlock' ? 'Checking…' : 'Unlock with email + license key'}
        </Button>
        {unlocked && <p className="ai-cv-unlocked"><BadgeCheck size={17} /> AI CV creator unlocked on this device.</p>}
      </section>

      <section className="ai-cv-card" aria-labelledby="ai-cv-create-heading">
        <h2 id="ai-cv-create-heading"><Sparkles size={19} /> 2. Create your CV</h2>
        <div className="ai-cv-form-grid">
          <Field label="Full name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} autoComplete="name" />
          <Field label="Phone (optional)" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} autoComplete="tel" />
          <Field label="Target role" value={form.targetRole} onChange={(event) => setForm({ ...form, targetRole: event.target.value })} placeholder="e.g. Frontend Developer" />
          <Field label="City and country" value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} placeholder="e.g. Lahore, Pakistan" />
        </div>
        <SelectField label="Template" value={templateId} onChange={(event) => setTemplateId(event.target.value as TemplateId)}>
          {TEMPLATE_ORDER.map((id) => <option key={id} value={id}>{TEMPLATE_META[id].name} CV template — {TEMPLATE_META[id].descriptor}</option>)}
        </SelectField>
        <p className="ai-cv-fineprint">Uses the existing PathCV template system. You can switch templates later without losing content.</p>
        <TextAreaField label="Your experience, education and skills" rows={10} value={form.details}
          onChange={(event) => setForm({ ...form, details: event.target.value })}
          placeholder={'Paste rough notes or an old CV. Include real job titles, employers, dates, education, skills and achievements. The AI must not invent facts — give it the true details.'}
          hint="Only facts you provide are used. Check every line in the builder before sending your CV." />
        <label className="ai-cv-consent">
          <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
          <span>Send these details to OpenAI to draft my CV. I understand the draft needs my review and PathCV does not guarantee interviews or job outcomes.</span>
        </label>
        <Button type="button" className="button-large ai-cv-generate" disabled={!unlocked || !consent || busy !== ''} onClick={generate}>
          {busy === 'generate' ? 'Creating your CV…' : 'Create CV Using AI'} <ArrowRight size={17} />
        </Button>
        {!unlocked && <p className="ai-cv-fineprint"><LockKeyhole size={14} /> Unlock step 1 first, or use the <Link to="/builder">free no signup CV builder</Link> instead.</p>}
        {config && !config.aiReady && <InlineNotice>AI generation is being connected. Your license remains permanent once issued.</InlineNotice>}
      </section>
    </div>
  </main>;
}
