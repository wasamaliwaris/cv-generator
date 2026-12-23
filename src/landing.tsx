import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowDownRight, ArrowRight, BadgeCheck, BookOpen, BookmarkCheck, Check, Code2, Download, FileDown, FileText, GraduationCap, HeartPulse, Info, Languages, Layers3, ListChecks, LockKeyhole, Palette, PenLine, RefreshCw, ShieldCheck, Sparkles, Store } from 'lucide-react';
import { TEMPLATE_META, TEMPLATE_ORDER, type TemplateId } from './model';
import { useAppData } from './app-context';
import { Reveal } from './reveal';
import { message } from './strings';
import { SITE_URL } from './site';
import { JsonLd, usePageMeta } from './ui';
import { MAX_OPEN_BYTES, OPEN_FILE_ACCEPT, fileKind, openCvDocument, readBackupFile } from './cv-file-import';

const features = [
  { icon: <BookmarkCheck size={20} />, title: 'A reusable profile', text: 'Keep the career details you use often in one local profile, ready for the next version.' },
  { icon: <Layers3 size={20} />, title: 'More than one version', text: 'Save different CVs for different opportunities without changing their source snapshots.' },
  { icon: <FileText size={20} />, title: 'A live preview', text: 'See your writing take shape as you edit, with selectable text and print-ready styling.' },
  { icon: <ListChecks size={20} />, title: 'Sections you control', text: 'Skip, reorder, show, or hide sections. Empty sections stay out of the final document.' },
  { icon: <PenLine size={20} />, title: 'Sixteen free CV templates', text: 'Choose from sixteen CV and resume templates — classic to creative — without changing your content.' },
  { icon: <RefreshCw size={20} />, title: 'A matching cover letter', text: 'Optional, editable, and never a requirement for building your CV.' },
  { icon: <Languages size={20} />, title: 'International date & phone formats', text: 'Write dates and phone numbers the way employers in your country expect. The interface is in English.' },
  { icon: <LockKeyhole size={20} />, title: 'A portable backup', text: 'Export or import your local data as JSON when you want to move or back it up.' },
];

const advice = [
  ['Tailor to the vacancy', 'Move the most relevant experience and skills forward. Keep the underlying facts accurate.'],
  ['Choose clear language', 'Prefer direct verbs and concrete details over a dense list of buzzwords.'],
  ['Use reverse chronology', 'For most work histories, start with your most recent role and move backwards.'],
  ['Show the action', 'Where useful, explain what you changed, delivered, supported, or learned.'],
  ['Proofread the final file', 'Check names, dates, links, and how the saved PDF looks at its actual size.'],
  ['Explain a gap only when useful', 'A short, honest note can add context; you do not have to include personal details.'],
];

const trustDetails = [
  { icon: <Download size={18} />, title: 'Free PDF download', sub: 'No paywall, no watermark' },
  { icon: <FileText size={18} />, title: 'No account needed', sub: 'Start writing right away' },
  { icon: <LockKeyhole size={18} />, title: 'Data stays on your device', sub: 'Private by design' },
];

const personas = [
  { slug: 'cv-for-students', kit: 'student', icon: <GraduationCap size={20} />, title: 'Students', text: 'First CV? Start with strengths, projects, and volunteering.' },
  { slug: 'cv-for-engineers', kit: 'engineer', icon: <Code2 size={20} />, title: 'Engineers', text: 'Show stack, shipped work, and measurable impact.' },
  { slug: 'cv-for-designers', kit: 'designer', icon: <Palette size={20} />, title: 'Designers', text: 'Lead with process, systems, and outcomes.' },
  { slug: 'cv-for-teachers', kit: 'teacher', icon: <BookOpen size={20} />, title: 'Teachers', text: 'Highlight classes, results, and care for learners.' },
  { slug: 'cv-for-healthcare', kit: 'nurse', icon: <HeartPulse size={20} />, title: 'Healthcare', text: 'Wards, skills, and calm, trusted experience.' },
  { slug: 'cv-for-retail-service', kit: 'retail', icon: <Store size={20} />, title: 'Retail & service', text: 'Customers served, teams trained, shifts owned.' },
];

const stats = [
  { value: 6, suffix: '', label: 'Role starter kits' },
  { value: 16, suffix: '', label: 'Original templates' },
  { value: 9, suffix: '', label: 'Guided builder steps' },
  { value: 100, suffix: '%', label: 'Private & free' },
];

function LandingTemplateCard({ id }: { id: TemplateId }) {
  return <Link className="landing-template-card" to="/templates"><TemplateMini id={id} /><div className="landing-template-meta"><div><strong>{TEMPLATE_META[id].name}</strong><span>{TEMPLATE_META[id].descriptor}</span></div><span className="template-arrow"><ArrowRight size={16} /></span></div></Link>;
}

export function TemplateMini({ id, fictional = false }: { id: TemplateId; fictional?: boolean }) {
  return <div className={`template-mini template-mini-${id}`} role="img" aria-label={`${TEMPLATE_META[id].name} free CV template preview — ${TEMPLATE_META[id].descriptor}`}>
    {fictional && <span className="mini-fictional">FICTIONAL SAMPLE</span>}
    <div className="mini-paper-head"><span className="mini-paper-name">Ayesha Khan</span><span className="mini-paper-role">Product Designer</span><span className="mini-paper-accent" /><span className="mini-paper-avatar">AK</span></div><div className="mini-paper-body"><span className="mini-paper-heading">Experience</span><span className="mini-paper-line">Senior Designer — Studio North</span><span className="mini-paper-line">Led redesign used by 40k customers</span><span className="mini-paper-heading">Skills</span><span className="mini-paper-line">UX research · Prototyping · Systems</span></div>
  </div>;
}

const homeFaqs = [
  {
    question: "How do I make a CV for free?",
    answer: "Open the free CV maker, add your experience, education and skills in the guided steps, pick one of sixteen templates, then download a print-ready PDF. PathCV is free to use and does not ask you to sign up or pay at the download step.",
  },
  {
    question: "Is there a free CV generator with no signup?",
    answer: "Yes. PathCV works as a CV generator without signup: start writing straight away, with no account, no email wall and no watermark on your PDF. Your drafts are stored in your own browser on your device.",
  },
  {
    question: "Can I use PathCV as a free resume maker?",
    answer: "Yes. The same free resume builder makes a resume or a CV: choose a template, write or import your details, check your text with the free ATS score checker, and save a PDF without creating an account.",
  },
  {
    question: "What is the best free CV template to use?",
    answer: "For most applications, start with a simple one-column CV template with standard section headings and contact details in the main body. PathCV has sixteen free CV templates, from classic to creative, and switching designs never removes your content.",
  },
  {
    question: "How do I check if my resume is ATS-friendly?",
    answer: "Use the free ATS score checker: upload or paste your CV, optionally add the job description, and review the score and suggestions. Treat it as a guide — no checker can promise how a particular employer's system will screen your application.",
  },
  {
    question: "Can I download my CV as a PDF for free?",
    answer: "Yes. In the Review step, choose Download PDF and save it through your browser's print dialog. The PDF download is free, with no watermark and no paywall.",
  },
  {
    question: "Can I make a CV from a resume I already have?",
    answer: "Yes. Choose Browse a CV on the homepage and select a PDF, Word or text file. PathCV reads it in your browser and turns recognized content into an editable draft — review the imported details before sending.",
  },
  {
    question: "How long does it take to make a CV online?",
    answer: "With Express mode, about two minutes for a first draft from the essentials. The full guided builder takes longer if you tailor each section, and everything stays editable afterwards.",
  },
];

const homeJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebApplication', '@id': `${SITE_URL}/#webapplication`, name: 'PathCV', alternateName: 'PathCV Free CV Maker', url: SITE_URL, publisher: { '@id': `${SITE_URL}/#organization` }, applicationCategory: 'BusinessApplication', description: 'Free browser-based CV and resume builder with sixteen templates, Express mode, a cover letter builder, a free ATS score checker, and print-ready PDF export. No account or signup required; drafts stay on the user\u2019s device.', featureList: ['16 free CV templates', 'Express CV mode', 'Free ATS score checker', 'Cover letter builder', 'PDF, Word and text CV import', 'Print-ready PDF export', 'No account required'], inLanguage: 'en', operatingSystem: 'Any', isAccessibleForFree: true, offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' } },
    { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: 'PathCV', url: SITE_URL, publisher: { '@id': `${SITE_URL}/#organization` } },
    { '@type': 'FAQPage', mainEntity: homeFaqs.map(({ question, answer }) => ({
      '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer },
    })) },
  ],
};

export function LandingPage() {
  const { data, setData } = useAppData();
  const navigate = useNavigate();
  const openFileRef = useRef<HTMLInputElement | null>(null);
  const [openingFile, setOpeningFile] = useState(false);
  const [openError, setOpenError] = useState('');
  const [pendingId, setPendingId] = useState('');

  useEffect(() => {
    if (pendingId) navigate(`/builder?id=${encodeURIComponent(pendingId)}`);
  }, [pendingId, navigate]);

  const openFromDevice = async (file?: File) => {
    if (!file) return;
    setOpenError('');
    setOpeningFile(true);
    try {
      const kind = fileKind(file);
      if (kind === 'unknown') throw new Error('Choose a PDF, Word (.docx), text, or PathCV .json file.');
      if (file.size > MAX_OPEN_BYTES) throw new Error('That file is larger than 20 MB. Choose a smaller file.');
      if (kind === 'backup') {
        const incoming = await readBackupFile(file);
        const merged = [...incoming.documents.filter((doc) => !data.documents.some((item) => item.id === doc.id)), ...data.documents];
        if (!merged.length) throw new Error('That backup does not contain any CV versions.');
        const keepProfile = Boolean(data.profile.personal.firstName.trim() || data.profile.personal.email.trim());
        flushSync(() => {
          setData((current) => ({
            ...current,
            documents: [...incoming.documents.filter((doc) => !current.documents.some((item) => item.id === doc.id)), ...current.documents],
            profile: keepProfile ? current.profile : incoming.profile,
          }));
        });
        setPendingId([...merged].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0].id);
      } else {
        const { document: imported } = await openCvDocument(file);
        flushSync(() => setData((current) => ({ ...current, documents: [imported, ...current.documents] })));
        setPendingId(imported.id);
      }
    } catch (error) {
      setOpenError(error instanceof Error ? error.message : 'That file could not be opened.');
    } finally {
      setOpeningFile(false);
      if (openFileRef.current) openFileRef.current.value = '';
    }
  };
  usePageMeta({ title: 'Free CV Maker | No Signup CV Builder | PathCV', description: 'No signup CV builder with 16 free CV templates, a free ATS score checker and PDF download. No watermark — drafts stay on your device.', path: '/' });
  return <main className="landing-page"><JsonLd data={homeJsonLd} />
    <section className="hero-section">
      <div className="hero-glow" aria-hidden="true" />
      <div className="hero-orb hero-orb-a" aria-hidden="true" />
      <div className="hero-orb hero-orb-b" aria-hidden="true" />
      <div className="page-width hero-grid">
        <div className="hero-copy">
          <div className="hero-badge"><span className="hero-badge-dot"><Sparkles size={12} /></span> Free forever · No signup needed</div>
          <div className="hero-overline"><span className="overline-rule" />YOUR WORK, YOUR WAY</div>
          <h1>Free CV maker &amp; resume builder,<br /><em>without signup.</em></h1>
          <p className="hero-subtitle">PathCV is a no signup CV builder, free CV generator and resume maker with sixteen CV templates, a free ATS score checker, and print-ready PDF download — no watermark, and your drafts stay on your device.</p>
          <div className="hero-actions"><Link to="/builder" className="button button-primary button-large">Make my CV free <ArrowRight size={18} /></Link><Link to="/templates" className="button button-outline button-large">Browse free CV templates</Link></div>
          <p className="hero-promise"><ShieldCheck size={15} />{message('promise')}</p>
          <div className="hero-secondary-links">
            <Link to="/ats-checker">Check my ATS score</Link>
            <span aria-hidden="true">·</span>
            <button type="button" className="hero-text-button" disabled={openingFile} onClick={() => openFileRef.current?.click()}>{openingFile ? 'Opening your file\u2026' : 'Browse a CV from your device'}</button>
            <span aria-hidden="true">·</span>
            <Link to="/express">Try Express mode (about 2 minutes)</Link>
          </div>
          <p className="hero-privacy-note">Builder drafts stay on your device. The ATS checker only analyses the CV and job details you choose to submit.</p>
          <input ref={openFileRef} type="file" accept={OPEN_FILE_ACCEPT} className="sr-only" aria-label="Browse for a CV file on your device" onChange={(e) => { void openFromDevice(e.target.files?.[0]); }} />
          {openError && <p className="hero-open-error" role="alert">{openError}</p>}
          <div className="hero-stats">
            <div className="hero-stat"><strong>16</strong><span>Original templates</span></div>
            <div className="hero-stat"><strong>A4</strong><span>Print-ready PDF</span></div>
            <div className="hero-stat"><strong>100%</strong><span>Private &amp; local</span></div>
          </div>
        </div>
        <div className="hero-visual" aria-label="Illustration of a CV being edited and previewed">
          <div className="mock-note"><span className="mock-note-dot" /> YOUR NEXT CHAPTER</div>
          <div className="hero-paper-stack">
            <div className="hero-paper-back" aria-hidden="true" />
            <div className="hero-paper">
              <div className="mock-person"><div><span className="mock-name-line" /><span className="mock-role-line" /></div><div className="mock-avatar">M</div></div>
              <div className="mock-contact"><span /><span /><span /></div>
              <div className="mock-section"><strong>PROFILE</strong><span /><span /><span className="short" /></div>
              <div className="mock-section"><strong>EXPERIENCE</strong><div className="mock-experience"><span className="mock-bullet" /><div><span className="mock-role" /><span /><span /></div></div><div className="mock-experience"><span className="mock-bullet" /><div><span className="mock-role" /><span /><span /></div></div></div>
              <div className="mock-section mock-skills"><strong>SKILLS</strong><div><span className="mock-skill-chip" /><span className="mock-skill-chip" /><span className="mock-skill-chip" /></div></div>
              <span className="paper-stamp">PATHCV · PREVIEW</span>
            </div>
          </div>
          <div className="mock-pdf-chip"><FileDown size={14} /> Print-ready PDF</div>
          <div className="mock-floating-card"><span className="floating-check"><Check size={15} /></span><span><strong>Your draft</strong><small>Every detail stays editable.</small></span></div>
          <div className="hero-side-label">A calmer way to get started <ArrowDownRight size={16} /></div>
        </div>
      </div>
      <div className="hero-wave" aria-hidden="true"><svg viewBox="0 0 1440 70" preserveAspectRatio="none"><path d="M0,40 C240,75 480,5 720,30 C960,55 1200,70 1440,35 L1440,70 L0,70 Z" /></svg></div>
    </section>

    <section className="trust-strip page-width" aria-label="PathCV promises">{trustDetails.map((item, i) => <Reveal key={item.title} delay={i * 90}><div className="trust-card"><span className="trust-icon">{item.icon}</span><span>{item.title}<small>{item.sub}</small></span></div></Reveal>)}</section>

    <section className="stats-band" aria-label="PathCV at a glance"><div className="page-width stats-grid">{stats.map((s) => <div className="stat-item" key={s.label}><strong>{s.value}{s.suffix}</strong><span>{s.label}</span></div>)}</div></section>

    <section className="how-section section-space" id="how-it-works"><div className="page-width"><Reveal><div className="section-heading-row"><div><div className="eyebrow">A SIMPLE ROUTE FORWARD</div><h2>How to make a CV for free, in three steps.</h2></div><p>Start anywhere. Leave out what does not fit. You can change the order whenever you like.</p></div></Reveal><div className="steps-grid">
      <Reveal delay={0}><article><div className="step-top"><span className="step-number">01</span><span className="step-icon"><PenLine size={19} /></span></div><div className="step-rule" /><h3>Add your details</h3><p>Write your experience, education, and strengths in the guided CV builder — or import a CV you already have.</p></article></Reveal>
      <Reveal delay={110}><article><div className="step-top"><span className="step-number">02</span><span className="step-icon"><Layers3 size={19} /></span></div><div className="step-rule" /><h3>Tailor for the opportunity</h3><p>Save a separate version and bring the most relevant details into focus.</p></article></Reveal>
      <Reveal delay={220}><article><div className="step-top"><span className="step-number">03</span><span className="step-icon"><BadgeCheck size={19} /></span></div><div className="step-rule" /><h3>Download your CV as PDF</h3><p>Review the live layout, check it with the ATS resume checker, then save a clean, print-ready PDF from your browser.</p></article></Reveal>
    </div></div></section>

    <section className="features-section section-space"><div className="page-width"><Reveal><div className="eyebrow">BUILT AROUND YOUR CHOICES</div></Reveal><Reveal delay={80}><div className="section-heading-row feature-heading"><h2>A free resume builder that's useful, not complicated.</h2><p>No hidden steps or surprise gates. Just the parts that help you make a document that feels like yours.</p></div></Reveal><div className="feature-grid">{features.map((feature, i) => <Reveal key={feature.title} delay={(i % 4) * 80}><article className="feature-card"><span className="feature-icon">{feature.icon}</span><h3>{feature.title}</h3><p>{feature.text}</p></article></Reveal>)}</div></div></section>

    <section className="personas-section section-space"><div className="page-width"><Reveal><div className="section-heading-row"><div><div className="eyebrow">MADE FOR EVERY STAGE</div><h2>A CV maker for every stage.</h2></div><Link to="/express" className="arrow-link">Try Express mode <ArrowRight size={16} /></Link></div></Reveal><div className="personas-grid">{personas.map((persona, i) => <Reveal key={persona.kit} delay={(i % 3) * 90}><Link className="persona-card" to={`/${persona.slug}`}><span className="persona-icon">{persona.icon}</span><div><strong>{persona.title}</strong><p>{persona.text}</p></div><span className="persona-go"><ArrowRight size={16} /></span></Link></Reveal>)}</div></div></section>

    <section className="templates-section section-space"><div className="page-width"><Reveal><div className="section-heading-row"><div><div className="eyebrow">SIXTEEN WAYS TO FRAME IT</div><h2>16 free CV templates &amp; resume templates.<br /><em>Make one yours.</em></h2></div><Link to="/templates" className="arrow-link">See all free CV templates <ArrowRight size={16} /></Link></div></Reveal><div className="landing-templates-grid">{TEMPLATE_ORDER.slice(0, 8).map((id, i) => <Reveal key={id} delay={i * 90}><LandingTemplateCard id={id} /></Reveal>)}</div><Reveal><p className="sample-disclaimer"><Info size={14} /> Template previews use fictional sample text so you can judge the layout and typography. Your own content stays editable and is not shared.</p></Reveal></div></section>

    <section className="ai-cv-home-section section-space"><div className="page-width"><Reveal><div className="ai-cv-home-card"><div><div className="eyebrow">OPTIONAL AI CREATOR</div><h2>Create CV using AI — $1.</h2><p>Prefer a first draft written for you? Pay once when online checkout opens, unlock the AI CV creator permanently with email and license key, then edit it in the same 16 templates. The free no signup CV builder and free ATS score checker stay free.</p></div><div className="ai-cv-home-actions"><Link to="/ai-cv" className="button button-primary button-large"><Sparkles size={17} /> Create CV Using AI — $1</Link><small>One-time unlock · No account password</small></div></div></Reveal></div></section>

    <section className="advice-section section-space"><div className="page-width advice-layout"><Reveal><div className="advice-intro"><div className="eyebrow">A FEW GOOD HABITS</div><h2>Free ATS score checker tips for readers — and ATS software.</h2><p>A CV cannot promise an outcome. Clear choices can help someone understand your experience.</p><Link to="/help" className="text-link">Read the practical FAQs <ArrowRight size={15} /></Link></div></Reveal><div className="advice-list">{advice.map(([title, body], index) => <Reveal key={title} delay={(index % 2) * 90}><article><span>{String(index + 1).padStart(2, '0')}</span><div><h3>{title}</h3><p>{body}</p></div></article></Reveal>)}</div></div></section>

    <section className="faq-section section-space"><div className="page-width faq-layout"><Reveal><div><div className="eyebrow">GOOD TO KNOW</div><h2>Free CV maker FAQs,<br /><em>no fine print.</em></h2><Link to="/help" className="arrow-link">Browse FAQs <ArrowRight size={16} /></Link><Link to="/resources" className="arrow-link">Explore free CV guides <ArrowRight size={16} /></Link></div></Reveal><Reveal delay={120}><div className="faq-list">{homeFaqs.map(({ question, answer }) => <details key={question}><summary>{question}</summary><p>{answer}{question === 'How do I check if my resume is ATS-friendly?' && <> <Link to="/resources/tailor-cv-for-ats">Read the ATS tailoring guide</Link>.</>}</p></details>)}</div></Reveal></div></section>

    <section className="maker-note-section" aria-labelledby="maker-note-title"><div className="page-width"><div className="maker-note"><div className="eyebrow">INDEPENDENTLY BUILT</div><h2 id="maker-note-title">A real person behind PathCV.</h2><p>PathCV is built and maintained by Muhammad Wasam as a one-person project. The templates and guides are written and tested by hand.</p><p className="maker-note-reviewed">PathCV details last reviewed <time dateTime="2026-12">December 2026</time>.</p><Link to="/about" className="text-link">Meet the maker and read our story <ArrowRight size={15} /></Link></div></div></section>

    <section className="last-cta-section"><div className="page-width"><Reveal><div className="last-cta">
      <div className="last-cta-copy"><div className="eyebrow">READY WHEN YOU ARE</div><h2>Make your CV for free, the calm way.</h2><p>Use the free CV maker, keep every version, and download a polished PDF — no signup, no watermark.</p></div>
      <div className="last-cta-actions"><Link to="/builder" className="button button-light button-large">Make my CV free <ArrowRight size={18} /></Link><Link to="/templates" className="button button-outline button-large">Browse templates</Link></div>
    </div></Reveal></div></section>

  </main>;
}
