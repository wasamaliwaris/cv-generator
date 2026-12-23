import { EMPTY_SAVED_ATS_SCORES, removeAtsScore, savedAtsScores, subscribeAtsScores } from './ats-storage';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Copy, FilePlus2, FolderOpen, Heart, Mail, Pencil, Send, ShieldCheck, Trash2 } from 'lucide-react';
import type { CVDocument, TemplateId } from './model';
import { TEMPLATE_META, TEMPLATE_ORDER, isValidEmail, uid } from './model';
import { PREVIEW_PERSONA_LABELS, TEMPLATE_PREVIEW_PERSONA, templatePreviewAlt, templatePreviewFull, templatePreviewThumb } from './template-previews';
import { scoreCV } from './cv-utils';
import { MAX_OPEN_BYTES, OPEN_FILE_ACCEPT, fileKind, openCvDocument, readBackupFile } from './cv-file-import';
import { useAppData } from './app-context';
import { AdditionalSectionFields, EducationFields, LanguageFields, PersonalFields, SkillsFields, SummaryFields, WorkExperienceFields } from './forms';
import { DataTools } from './data-tools';
import { TemplateMini } from './landing';
import { CONTACT_EMAIL, CONTACT_PHONE, SOCIAL_WHATSAPP } from './site';
import { Button, EmptyState, Field, HelpAboutTabs, InlineNotice, JsonLd, LocalDataNotice, PageHeading, SelectField, SocialLinks, TextAreaField, usePageMeta } from './ui';

const templateIds: TemplateId[] = TEMPLATE_ORDER;

export function TemplatesPage() {
  usePageMeta({ title: '16 Free CV & Resume Templates | ATS-Friendly | PathCV', description: 'Browse sixteen free CV and resume templates for the no signup CV builder. Compare classic, modern and creative layouts, switch designs, save a clean PDF.', path: '/templates' });
  const [filter, setFilter] = useState('All');
  const [previewId, setPreviewId] = useState<TemplateId | null>(null);
  const navigate = useNavigate();
  const filters = ['All', 'Classic', 'Modern', 'Compact', 'Creative'];
  const visible = templateIds.filter((id) => filter === 'All' || TEMPLATE_META[id].category === filter);
  return <main className="page-width standard-page templates-page">
    <PageHeading eyebrow="SIXTEEN ORIGINAL LAYOUTS" title="Free CV and resume templates for your next move." description="Every preview shows a fictional sample CV, so you can compare designs fairly. Use any template in the no signup CV builder — switching designs never removes your content." />
    <div className="template-filters" role="group" aria-label="Filter templates">{filters.map((item) => <button type="button" key={item} className={filter === item ? 'active' : ''} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}</div>
    <div className="gallery-grid">{visible.map((id, index) => <article className="gallery-card" key={id}><button type="button" className="gallery-preview" onClick={() => setPreviewId(id)} aria-label={`Preview the ${TEMPLATE_META[id].name} CV template full size`}><img className="gallery-thumb" src={templatePreviewThumb(id)} alt={templatePreviewAlt(id)} width={480} height={679} loading={index < 4 ? 'eager' : 'lazy'} {...({ fetchpriority: index < 4 ? 'high' : 'auto' } as React.ImgHTMLAttributes<HTMLImageElement>)} decoding="async" /><span className="gallery-stamp">Fictional sample</span><span className="gallery-category">{TEMPLATE_META[id].category}</span>{id === 'modern' && <span className="gallery-popular">Most popular</span>}</button><div className="gallery-card-body"><h2>{TEMPLATE_META[id].name} CV template</h2><p>{TEMPLATE_META[id].descriptor}</p><p className="fictional-copy">Previewed with a fictional sample {PREVIEW_PERSONA_LABELS[TEMPLATE_PREVIEW_PERSONA[id]]} CV</p><div className="gallery-card-actions"><Button type="button" onClick={() => navigate(`/builder?template=${id}`)}>Use this template <ArrowRight size={16} /></Button><Button type="button" variant="secondary" onClick={() => setPreviewId(id)}>Preview full CV</Button></div></div></article>)}</div>
    <InlineNotice tone="info">Every preview shows a fictional sample CV, so designs are easy to compare. Your own details are never used in this gallery.</InlineNotice>
    {previewId && <TemplatePreviewModal id={previewId} onClose={() => setPreviewId(null)} onUse={() => navigate(`/builder?template=${previewId}`)} />}
  </main>;
}

function TemplatePreviewModal({ id, onClose, onUse }: { id: TemplateId; onClose: () => void; onUse: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = previousOverflow; };
  }, [onClose]);
  return <div className="template-modal-backdrop" onClick={onClose}>
    <div className="template-modal" role="dialog" aria-modal="true" aria-label={`${TEMPLATE_META[id].name} CV template full preview`} onClick={(event) => event.stopPropagation()}>
      <div className="template-modal-head"><div><h2>{TEMPLATE_META[id].name} CV template</h2><p>{TEMPLATE_META[id].descriptor} Fictional sample {PREVIEW_PERSONA_LABELS[TEMPLATE_PREVIEW_PERSONA[id]]} CV.</p></div><button type="button" ref={closeRef} className="template-modal-close" onClick={onClose} aria-label="Close preview">×</button></div>
      <img className="template-modal-image" src={templatePreviewFull(id)} alt={templatePreviewAlt(id)} width={960} height={1358} loading="lazy" decoding="async" />
      <div className="template-modal-actions"><Button type="button" onClick={onUse}>Use this template <ArrowRight size={16} /></Button></div>
    </div>
  </div>;
}

const faqGroups = [
  { q: 'Is PathCV free?', a: 'Yes. Building, all sixteen templates, and PDF export are free. There is no paywall, watermark, or signup requirement.' },
  { q: 'Do I need an account?', a: 'No. There is no account in this build. Your CV data is saved only in localStorage in this browser on this device.' },
  { q: 'Where is my data saved?', a: 'In this browser on this device only. It is not synced to an account or cloud. Clearing browser data removes it; you can export a JSON backup from Profile or Saved CVs.' },
  { q: 'Can I open a CV I already made elsewhere?', a: 'Yes. Use Open a CV file in the builder or on Saved CVs, then browse to a PDF, Word (.docx), text, or PathCV .json file. The file is read in this browser only. Its text is placed into an editable draft — layout and formatting are not copied, so check each field and move content into the right sections.' },
  { q: 'Can I create multiple CVs?', a: 'Yes. Each saved CV is a separate local document with its own snapshot. Open another version without changing the source profile.' },
  { q: 'Can I change sections and their order?', a: 'Yes. In Choose design, show or hide sections and move them up or down. Empty sections are omitted from the preview.' },
  { q: 'Does PathCV translate my content?', a: 'No. The interface is structured so more languages can be added later, but it is English-only today. Your CV content is not automatically translated.' },
  { q: 'Is the CV guaranteed to pass ATS?', a: 'No. These templates are designed to be straightforward and readable, but no tool can guarantee how a particular system or employer will handle a CV.' },
  { q: 'How do I remove my data?', a: 'Use Clear all data on Profile or Saved CVs and confirm the action. You can also clear this site’s browser storage through your browser settings.' },
  { q: 'How do I save a PDF?', a: 'Choose “Download PDF (opens print dialog)” and select “Save as PDF” in your browser. For the intended layout, select A4 and turn off browser headers and footers.' },
  { q: 'Can I try a template with sample data?', a: 'Yes. On Templates, every design shows a fictional sample CV. Choose “Try with sample data” to open it in the builder, then replace each detail with your own.' },
  { q: 'What is Express mode?', a: 'Express mode builds a CV from one short page of essentials in about 2 minutes. You land in the builder at the design step, where everything stays editable and you can download the PDF.' },
  { q: 'Are there keyboard shortcuts?', a: 'In the builder: Ctrl (or ⌘) + Z undoes, Ctrl/⌘ + Shift + Z or Ctrl + Y redoes, and Alt + Left/Right arrows move between steps. Shortcuts never trigger while you are typing.' },
  { q: 'Can I get a plain-text version of my CV?', a: 'Yes. On the Review step, copy a clean plain-text version for “paste your CV” boxes on job portals, or download it as a .txt file.' },
  { q: 'What is the completeness score?', a: 'A friendly 0–100 guide showing how much of the essentials your CV covers — name, contact, summary, roles, skills, and more. Each missing item shows its point value on the Review step.' },
  { q: 'Can I contact PathCV?', a: 'Yes. The Contact page lets you send a question, bug report, or idea through your own email app. We read every message.' },
];

const helpFaqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqGroups.map((item) => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: item.a } })),
};

export function HelpPage() {
  usePageMeta({ title: 'Help & FAQs — Free CV Builder | PathCV', description: 'Straight answers about the builder, templates, PDF export, privacy, and your data.', path: '/help' });
  return <main className="page-width standard-page help-page"><JsonLd data={helpFaqJsonLd} /><HelpAboutTabs /><PageHeading eyebrow="HELP, WITHOUT THE MYSTERY" title="Straight answers." description="What the builder does, what it does not do, and where your information lives." /><div className="help-top-note"><LocalDataNotice /></div><div className="help-top-note"><InlineNotice tone="info">Want the full story behind these answers? Our <Link to="/resources">guides & articles</Link> cover ATS tailoring, cover letters, and role-specific advice.</InlineNotice></div><div className="help-faq-list">{faqGroups.map((item) => <details key={item.q}><summary>{item.q}<span>+</span></summary><p>{item.a}</p></details>)}</div><section id="contact" className="contact-placeholder"><div className="eyebrow">CONTACT</div><h2>Prefer to ask directly?</h2><p>Send us a question, a bug report, or a template idea — we read every message and reply from a real inbox.</p><div className="contact-placeholder-actions"><Link to="/contact" className="button button-primary">Contact us <ArrowRight size={15} /></Link><Link to="/privacy" className="text-link">Read the privacy details</Link></div></section></main>;
}

export function PrivacyPage() {
  const { hash } = useLocation();
  useEffect(() => { if (hash === '#ats-processing') requestAnimationFrame(() => document.getElementById('ats-processing')?.scrollIntoView()); }, [hash]);
  usePageMeta({ title: 'Privacy by Design — PathCV', description: 'How PathCV stores builder drafts locally, processes ATS submissions, and handles the optional $1 AI CV creator, payments and license keys.', path: '/privacy' });
  return <main className="page-width standard-page privacy-page"><PageHeading eyebrow="YOUR DATA, YOUR DEVICE" title="Privacy by design." description="A plain-language explanation of how this version of PathCV handles your CV information." /><div className="privacy-callout"><div className="privacy-symbol">◎</div><div><h2>Stored in this browser only</h2><p>Builder and cover-letter tools have no account or cloud sync. Your profile, saved CV versions, photo, and cover-letter draft are held in browser localStorage on this device.</p></div></div><div className="privacy-content-grid"><aside className="privacy-toc"><strong>On this page</strong><a href="#storage">Storage</a><a href="#backup">Backups and imports</a><a href="#ats-processing">ATS checker</a><a href="#ai-cv-payments">AI CV creator & payments</a><a href="#advertising">Advertising & cookies</a><a href="#removal">Removing data</a><a href="#limits">Current limitations</a></aside><div className="privacy-article"><section id="storage"><h2>What is stored, and where?</h2><p>PathCV stores the profile, CV snapshots, template preferences, and cover-letter draft in this browser’s localStorage. The builder does not send CV content to a server. The ATS checker, described below, processes only what you submit to it. The browser still downloads the app itself like any website.</p><p>Local storage is tied to this browser and device. It is not a secure vault: anyone with access to this browser profile may be able to use or inspect its saved data. Avoid entering information you do not want stored here, especially on a shared device.</p></section><section id="backup"><h2>Exporting and importing</h2><p>Opening a CV you already have — a PDF, Word, text, or PathCV file — also happens entirely in this browser: the file is read locally to build an editable draft and is never uploaded to a server.</p><p>Export JSON creates a file containing your local profile, saved CV documents, and cover-letter draft. The file is downloaded to your device; keep it somewhere private. Import reads a JSON file you choose, validates its basic structure, and asks before replacing current PathCV data.</p></section><section id="ats-processing"><h2>ATS checker processing</h2><p>When you select Analyze My CV, the CV or saved CV text and any job details you entered are sent over HTTPS to PathCV’s server for analysis. They are not kept as a server-side record. Image recognition runs in your browser: PNG, JPG and WebP files are not uploaded. For a previously submitted scanned PDF, you can recognize text locally and submit the reviewed text for scoring. Where larger uploads are enabled, encrypted file fragments are temporarily staged, deleted as they are retrieved, and expire after two minutes if unattended.</p><p>If you choose to save a score, the name, numeric score and category breakdown are stored in this browser, not the submitted CV or job description. The checker limits requests to prevent abuse and uses a short-lived, first-party access cookie when you verify Premium access.</p><p>Optional Premium AI suggestions are separate: if you agree and request them, PathCV sends the displayed CV text and optional job details to OpenAI for processing under its <a href="https://openai.com/policies/privacy-policy/" rel="noreferrer">privacy policy</a>. Remove sensitive content before sharing. Basic scoring and manual editing do not call OpenAI.</p></section><section id="ai-cv-payments"><h2>AI CV creator, payments and license keys</h2><p>The optional AI CV creator costs a one-time $1 (Rs 280 in Pakistan). Online payments are being set up and checkout is temporarily unavailable; the payment provider will be announced here before checkout opens. The free builder, templates, ATS checker and PDF download remain free. When checkout opens it will be hosted by the payment provider: PathCV will never receive or store your card number, wallet PIN or payment password.</p><p>To issue and recover your permanent unlock, PathCV stores your email address, order and payment-provider reference, amount, and a hashed license key in its server database. The license key itself is stored encrypted so it can be shown or emailed to you after payment. We use this only to verify payment, unlock the AI CV creator, prevent abuse, and provide support or refunds. If email delivery is enabled, your license key is emailed through our email provider.</p><p>When you unlock, a long-lived first-party cookie remembers that this browser is licensed; your email and license key can unlock another device. When you generate a CV and agree on that page, the details you enter are sent to OpenAI to draft the CV. Generated drafts are saved in your browser like other PathCV drafts. Remove sensitive information you do not want processed, and review every generated line before using it.</p></section><section id="advertising"><h2>Advertising and cookies</h2><p>PathCV uses Google Analytics only if you choose “Allow analytics” in the banner. It counts page visits using the page path only — never query strings, CV content, or anything you type — and IP addresses are anonymized. If you decline, no analytics script loads. You can change your mind by clearing this site’s browser storage, which resets the choice. PathCV does not serve ads, and its fonts are self-hosted rather than requested from a third party. The ATS checker may set an access cookie after you verify Premium access, and the AI CV creator sets a license cookie after payment or unlock.</p><p>If we introduce advertising in the future — for example through Google AdSense — third-party vendors, including Google, may use cookies to serve ads on this site. Google’s use of advertising cookies enables it and its partners to serve ads based on visits to this and other sites. You can opt out of personalized advertising at <a href="https://www.google.com/settings/ads" target="_blank" rel="noreferrer">Google’s Ads Settings</a> and learn more at <a href="https://www.aboutads.info/choices/" target="_blank" rel="noreferrer">aboutads.info</a>. You can also block or delete cookies at any time through your browser settings; PathCV’s builder features do not depend on cookies.</p><p>This page will be updated before any advertising begins, so what you read here always matches what the site actually does.</p></section><section id="removal"><h2>Removing your data</h2><p>Use “Clear all data” on the Profile or Saved CVs page and confirm. This removes PathCV’s local data from this browser. Clearing site data or browser storage has the same effect. If you previously exported JSON, remove that file separately.</p></section><section id="limits"><h2>What this build does not do</h2><ul><li>No password account, cloud save of drafts, or public CV sharing link. The paid AI license is tied to email plus license key.</li><li>No automatic translation. AI assistance is optional and requires verified access and configuration.</li><li>No guarantee of interviews, employment, or ATS results.</li><li>No DOCX export. PDF saving uses the browser print dialog, where you can choose “Save as PDF”.</li></ul><p>PathCV is English-only in this build. Dates use your browser locale when a month name is displayed; your CV wording remains as you entered it.</p></section></div></div></main>;
}

export function ProfilePage() {
  usePageMeta({ title: 'Your Career Profile — PathCV', description: 'Keep reusable career details in one private local profile, ready for every future CV version.', path: '/profile', robots: 'noindex,follow' });
  const { data, updateProfile, saveState } = useAppData();
  const profile = data.profile;
  const sectionNames = ['Personal details', 'Profile summary', 'Work experience', 'Education and training', 'Skills', 'Languages', 'Additional sections'];
  return <main className="page-width standard-page profile-page"><PageHeading eyebrow="LOCAL CAREER PROFILE" title="Your reusable profile." description="Keep useful career details here, then copy them into a new CV when you choose. Editing a saved CV does not change this profile automatically." actions={<Link to="/builder?template=clear&amp;profile=1" rel="nofollow" className="button button-primary"><FilePlus2 size={16} /> Create CV from profile</Link>} /><LocalDataNotice /><div className="profile-save-line"><span className={`save-status ${saveState}`}><span className="status-dot" />{saveState === 'saving' ? 'Saving…' : saveState === 'quota' ? 'Storage full' : saveState === 'error' ? 'Could not save' : 'Saved locally'}</span>{saveState === 'quota' ? <span>Storage is full — delete old CV versions or remove photos to save again.</span> : <span>This profile is stored in this browser and is not synced to PathCV. Anyone with access to this browser profile may be able to view it.</span>}</div>
    <div className="profile-edit-sections">{sectionNames.map((name, index) => <details className="profile-accordion" key={name} open><summary><span className="profile-accordion-number">{String(index + 1).padStart(2, '0')}</span><strong>{name}</strong><span className="accordion-chevron">⌄</span></summary><div className="profile-accordion-content">
      {index === 0 && <PersonalFields profile={profile} onChange={updateProfile} />}
      {index === 1 && <SummaryFields profile={profile} onChange={updateProfile} />}
      {index === 2 && <WorkExperienceFields profile={profile} onChange={updateProfile} />}
      {index === 3 && <EducationFields profile={profile} onChange={updateProfile} />}
      {index === 4 && <SkillsFields profile={profile} onChange={updateProfile} />}
      {index === 5 && <LanguageFields profile={profile} onChange={updateProfile} />}
      {index === 6 && <AdditionalSectionFields profile={profile} onChange={updateProfile} />}
    </div></details>)}</div>
    <DataTools />
  </main>;
}

function formatUpdated(value: string) {
  try { return new Intl.DateTimeFormat(typeof navigator !== 'undefined' ? navigator.language : 'en', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)); }
  catch { return 'Recently updated'; }
}

export function MyCVsPage() {
  usePageMeta({ title: 'My Saved CVs — PathCV', description: 'Open, duplicate, rename, and manage the CV versions saved privately in this browser.', path: '/my-cvs', robots: 'noindex,follow' });
  const { data, setData, saveState } = useAppData();
  const navigate = useNavigate();
  const scores = useSyncExternalStore(subscribeAtsScores, savedAtsScores, () => EMPTY_SAVED_ATS_SCORES);
  const [scoreError, setScoreError] = useState('');
  const { hash } = useLocation();
  useEffect(() => { if (hash === '#ats-scores') requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView()); }, [hash]);
  const [renameId, setRenameId] = useState('');
  const [renameValue, setRenameValue] = useState('');
  const documents = useMemo(() => [...data.documents].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)), [data.documents]);
  const duplicate = (doc: CVDocument) => {
    const copy = { ...structuredClone(doc), id: uid(), name: `${doc.name || 'My CV'} — copy`, updatedAt: new Date().toISOString() };
    setData((current) => ({ ...current, documents: [copy, ...current.documents] }));
  };
  const deleteDocument = (doc: CVDocument) => {
    if (!window.confirm(`Delete “${doc.name}” from this browser? This cannot be undone.`)) return;
    try { scores.filter(item => item.docId === doc.id).forEach(item => removeAtsScore(item.id)); } catch { setScoreError("Couldn't remove the associated ATS score. Try removing it from the list below."); }
    setData((current) => ({ ...current, documents: current.documents.filter((item) => item.id !== doc.id) }));
  };
  const openFileRef = useRef<HTMLInputElement | null>(null);
  const [openingFile, setOpeningFile] = useState(false);
  const [openError, setOpenError] = useState('');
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
        setData((current) => ({ ...current, documents: [...incoming.documents.filter((doc) => !current.documents.some((item) => item.id === doc.id)), ...current.documents] }));
        const newest = [...merged].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
        navigate(`/builder?id=${encodeURIComponent(newest.id)}`);
      } else {
        const { document: imported } = await openCvDocument(file);
        setData((current) => ({ ...current, documents: [imported, ...current.documents] }));
        navigate(`/builder?id=${encodeURIComponent(imported.id)}`);
      }
    } catch (error) {
      setOpenError(error instanceof Error ? error.message : 'That file could not be opened.');
    } finally {
      setOpeningFile(false);
      if (openFileRef.current) openFileRef.current.value = '';
    }
  };
  const startRename = (doc: CVDocument) => { setRenameId(doc.id); setRenameValue(doc.name); };
  const saveRename = (doc: CVDocument) => {
    const name = renameValue.trim() || 'Untitled CV';
    setData((current) => ({ ...current, documents: current.documents.map((item) => item.id === doc.id ? { ...item, name, updatedAt: new Date().toISOString() } : item) }));
    setRenameId('');
  };

  return <main className="page-width standard-page my-cvs-page"><PageHeading eyebrow="SAVED ON THIS DEVICE" title="Your CV versions." description="Each version has its own saved snapshot. Open one to continue editing without replacing the others." actions={<div className="page-heading-button-row"><button type="button" className="button button-secondary" disabled={openingFile} onClick={() => openFileRef.current?.click()}><FolderOpen size={16} /> {openingFile ? 'Opening\u2026' : 'Open a CV file'}</button><Link to="/builder?template=clear&amp;profile=1" rel="nofollow" className="button button-primary"><FilePlus2 size={16} /> New CV from profile</Link></div>} /><LocalDataNotice /><div className="profile-save-line"><span className={`save-status ${saveState}`}><span className="status-dot" />{saveState === 'saving' ? 'Saving…' : saveState === 'quota' ? 'Storage full' : saveState === 'error' ? 'Save issue' : 'Saved locally'}</span>{saveState === 'quota' ? <span>Storage is full — delete old versions or remove photos, then re-add.</span> : <span>{documents.length} {documents.length === 1 ? 'version' : 'versions'} stored in this browser</span>}</div>
    <input ref={openFileRef} type="file" accept={OPEN_FILE_ACCEPT} className="sr-only" aria-label="Open a CV file from your device" onChange={(e) => { void openFromDevice(e.target.files?.[0]); }} />
    {openError && <InlineNotice tone="error">{openError}</InlineNotice>}
    {documents.length === 0 ? <EmptyState title="No saved CVs yet" description="Start a new CV from your reusable profile, or begin with a blank one. Your first draft will save here automatically." action={<div className="empty-actions"><Link className="button button-primary" to="/builder?template=clear&amp;profile=1" rel="nofollow">Create from profile</Link><Link className="button button-secondary" to="/builder?new=1" rel="nofollow">Start from scratch</Link></div>} /> : <div className="saved-cv-grid">{documents.map((doc) => {
      const p = doc.profileSnapshot;
      const person = [p.personal.firstName, p.personal.lastName].filter(Boolean).join(' ') || 'Name not added';
      const count = p.workExperience.length + p.education.length + p.skills.length + p.languages.length + p.optionalSections.length;
      const ats = scores.find(item => item.docId === doc.id);
      return <article className="saved-cv-card" key={doc.id}><div className="saved-cv-card-top"><TemplateMini id={doc.templateId} /><div className="saved-cv-label"><span className="template-label">{TEMPLATE_META[doc.templateId].name}</span><span>{formatUpdated(doc.updatedAt)}</span></div></div><div className="saved-cv-card-body">{renameId === doc.id ? <div className="rename-form"><label htmlFor={`rename-${doc.id}`}>CV version name</label><input id={`rename-${doc.id}`} value={renameValue} autoFocus onChange={(e) => setRenameValue(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') saveRename(doc); if (e.key === 'Escape') setRenameId(''); }} /><div><Button type="button" onClick={() => saveRename(doc)}>Save name</Button><Button type="button" variant="ghost" onClick={() => setRenameId('')}>Cancel</Button></div></div> : <><h2>{doc.name || 'Untitled CV'}</h2><p>{person}{p.personal.headline ? ` · ${p.personal.headline}` : ''}</p><p className="saved-cv-count">{count} {count === 1 ? 'entry' : 'entries'} · {p.workExperience.length} work roles</p><p className="saved-cv-score"><span className="score-pill">{scoreCV(doc).score}% complete</span>{ats && <> <span className="score-pill" title={ats.label}>{ats.score}% ATS{ats.version !== doc.updatedAt ? ' (earlier version)' : ''}</span></>}</p><Link className="text-link" to={`/ats-checker?cv=${encodeURIComponent(doc.id)}`} rel="nofollow">Check ATS score <ArrowRight size={14} /></Link><div className="saved-cv-actions"><Link className="button button-primary" to={`/builder?id=${encodeURIComponent(doc.id)}`} rel="nofollow">Open version <ArrowRight size={15} /></Link><div className="saved-icon-actions"><button type="button" aria-label={`Rename ${doc.name}`} onClick={() => startRename(doc)}><Pencil size={15} /></button><button type="button" aria-label={`Duplicate ${doc.name}`} onClick={() => duplicate(doc)}><Copy size={15} /></button><button type="button" aria-label={`Delete ${doc.name}`} onClick={() => deleteDocument(doc)}><Trash2 size={15} /></button></div></div></>}</div></article>;
    })}</div>}
    <section className="ats-history" id="ats-scores" aria-labelledby="saved-ats-title">
      <div className="page-heading-button-row"><h2 id="saved-ats-title">Saved ATS scores</h2><Link to="/ats-checker" className="button button-secondary">ATS Score Checker <ArrowRight size={15} /></Link></div>
      <p>These snapshots are saved in this browser only. They are separate from builder completeness and aren’t included in CV backups.</p>
      {scoreError && <InlineNotice tone="error">{scoreError}</InlineNotice>}
      {scores.length ? <div className="ats-history-grid">{scores.map(item => <article className="ats-history-item" key={item.id}><h3>{item.name}</h3><p><strong>{item.score}% ATS · {item.classification}</strong></p><p>{item.label}</p><p>{formatUpdated(item.savedAt)}</p><details><summary>Category breakdown ({item.points}/{item.max})</summary><ul>{item.categories.map(c => <li key={c.name}>{c.name}: {c.score}/{c.max}</li>)}</ul></details><Button type="button" variant="ghost" aria-label={`Remove score for ${item.name}`} onClick={() => { try { removeAtsScore(item.id); setScoreError(''); } catch { setScoreError("Couldn't remove this score."); } }}><Trash2 size={14} /> Remove score</Button></article>)}</div> : <p>No ATS scores saved yet.</p>}
    </section>
    <DataTools />
  </main>;
}

export function AboutPage() {
  usePageMeta({ title: 'About PathCV — Free CV Builder by Muhammad Wasam', description: 'PathCV is a free, private CV builder by Muhammad Wasam: no accounts, no watermarks, no paywalled downloads. Read our story and principles.', path: '/about' });
  return <main className="page-width standard-page about-page"><HelpAboutTabs /><PageHeading eyebrow="ABOUT PATHCV" title="Built for job-seekers, not for signups." description="PathCV is a free CV builder that runs entirely in your browser. No accounts, no watermarks, no paywalled download — just a calm tool and honest guides." />
    <div className="about-grid"><div className="about-story"><h2>Why we built this</h2><p>PathCV started with a familiar frustration: most “free” CV builders let you build for an hour, then charge you at the download button. We thought the tool should respect the effort people put into it — so we made the builder, all sixteen templates, and the PDF export free, with no account standing between you and your own work.</p><p>PathCV is a one-person project built on a simple belief: career tools should be private by default. A CV holds your life story; it should not have to travel to a server to become a PDF. That is why PathCV stores everything in your own browser, on your own device.</p><h2>Who PathCV is for</h2><p>Students writing a first CV, professionals changing roles or countries, freelancers juggling versions, and anyone who has ever lost an hour’s work to a paywalled download button. If you want a clean, tailored CV without signing up for anything, this was built for you.</p><h2>Who’s behind PathCV</h2><p>PathCV is built and maintained by Muhammad Wasam, based in Lahore, Pakistan — one person who got tired of paywalled download buttons and decided to make the tool he wished existed. Every template and guide on this site is written and tested by hand. If something is not working, or you have an idea, reach out through the <Link to="/contact">Contact page</Link> — you will hear back from a real human.</p><div className="about-connect"><span>Connect with Muhammad directly:</span><SocialLinks /></div><h2>What we believe</h2><div className="about-principles"><div className="about-principle"><span className="about-icon"><Heart size={20} /></span><h3>Free means free</h3><p>Building, templates, and PDF export cost nothing. You don’t need Premium ATS tools to build or download your CV.</p></div><div className="about-principle"><span className="about-icon"><ShieldCheck size={20} /></span><h3>Private by design</h3><p>Your drafts stay in your browser. The ATS checker only processes the CV you choose to send.</p></div><div className="about-principle"><span className="about-icon"><BadgeCheck size={20} /></span><h3>Honest by default</h3><p>We make no promises about interviews or ATS scores. Our guides say what works, what is myth, and what nobody can guarantee.</p></div></div></div>
    <aside className="about-facts"><div className="about-facts-card"><h2>PathCV in numbers</h2><ul><li><strong>16</strong><span>original CV templates</span></li><li><strong>16</strong><span>in-depth career guides</span></li><li><strong>6</strong><span>role kits for fast starts</span></li><li><strong>0</strong><span>accounts required, ever</span></li></ul><div className="about-facts-actions"><Link to="/builder" className="button button-primary">Build my CV <ArrowRight size={16} /></Link><Link to="/contact" className="button button-secondary">Contact us</Link></div></div></aside></div>
  </main>;
}

const CONTACT_TOPICS = ['General question', 'Bug report', 'Template or feature idea', 'Privacy & your data', 'Something else'];

export function ContactPage() {
  usePageMeta({ title: 'Contact — PathCV', description: 'Questions, bug reports, or ideas? Reach the human behind PathCV by email, phone, or WhatsApp.', path: '/contact' });
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState(CONTACT_TOPICS[0]);
  const [details, setDetails] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!details.trim()) { setError('Please write a few words about how we can help.'); return; }
    if (email.trim() && !isValidEmail(email)) { setError('That email address does not look complete.'); return; }
    setError('');
    const subject = encodeURIComponent(`[PathCV] ${topic}${name.trim() ? ` — ${name.trim()}` : ''}`);
    const body = encodeURIComponent(`${details.trim()}${email.trim() ? `\n\nReply to: ${email.trim()}` : ''}${name.trim() ? `\nFrom: ${name.trim()}` : ''}`);
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    setSent(true);
  };
  return <main className="page-width standard-page contact-page"><PageHeading eyebrow="CONTACT" title="Talk to us." description="Questions, bug reports, template ideas, or privacy concerns — we read every message." />
    <div className="contact-grid"><form className="contact-form" onSubmit={submit}><div className="form-grid form-grid-two"><Field label="Your name (optional)" value={name} onChange={(e) => setName(e.target.value)} placeholder="Maya Rahman" autoComplete="name" /><Field label="Email for reply (optional)" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" inputMode="email" /></div><SelectField label="Topic" value={topic} onChange={(e) => setTopic(e.target.value)}>{CONTACT_TOPICS.map((item) => <option key={item} value={item}>{item}</option>)}</SelectField><TextAreaField label="Message" rows={7} value={details} onChange={(e) => setDetails(e.target.value)} placeholder="How can we help?" hint="A few sentences is plenty. Please do not paste sensitive documents — describe the issue instead." />{error && <p className="field-error" role="alert">{error}</p>}{sent && <InlineNotice tone="success">Your email app should have opened with your message ready to send. Nothing goes out until you press send there.</InlineNotice>}<div><Button type="submit">Send via email <Send size={16} /></Button></div><p className="contact-note">This opens your own email app addressed to {CONTACT_EMAIL}. We usually reply within a few days.</p></form>
    <aside className="contact-side"><div className="contact-card"><span className="about-icon"><Mail size={20} /></span><h2>Prefer email directly?</h2><p>Write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> any time, or call <a href={`tel:${CONTACT_PHONE}`}>+92 309 5372673</a>, or message us on <a href={SOCIAL_WHATSAPP} target="_blank" rel="noopener noreferrer">WhatsApp</a>. Send only what we need to help; please do not attach sensitive documents.</p></div><div className="contact-card"><h2>Follow along</h2><p>Career tips and PathCV updates on social media.</p><SocialLinks /></div><div className="contact-card"><h2>Looking for answers?</h2><p>Most questions are covered in <Link to="/help">Help</Link> or our <Link to="/resources">guides & articles</Link>, including ATS tailoring and cover letters.</p></div></aside></div>
  </main>;
}

export function TermsPage() {
  usePageMeta({ title: 'Terms of use — PathCV', description: 'Short, readable rules for PathCV: the builder stays free, the optional AI CV creator is a one-time $1 permanent unlock.', path: '/terms' });
  return <main className="page-width standard-page privacy-page"><PageHeading eyebrow="TERMS OF USE" title="The fine print, in plain words." description="Short, readable rules for using PathCV. Last updated December 2026." /><div className="privacy-content-grid"><aside className="privacy-toc"><strong>On this page</strong><a href="#service">The service</a><a href="#paid-ai">Paid AI CV creator</a><a href="#content">Your content</a><a href="#conduct">Acceptable use</a><a href="#guarantees">No guarantees</a><a href="#liability">Liability</a><a href="#changes">Changes</a></aside><div className="privacy-article"><section id="service"><h2>The service</h2><p>PathCV provides a free, browser-based CV builder, sixteen templates, a cover-letter draft tool, a free ATS score checker, and career guides. The builder runs locally in your browser. The ATS checker processes submitted CVs on the server. We offer no cloud sync or hosted profiles. An optional AI CV creator is available for a one-time payment described below.</p></section><section id="paid-ai"><h2>Paid AI CV creator — $1 permanent unlock</h2><p>The AI CV creator costs a one-time $1.00 USD, or Rs 280 in Pakistan. Online payments are being set up and checkout is temporarily unavailable; the payment provider and final checkout price will be shown before you pay. Taxes, currency conversion, or provider/bank fees outside PathCV may affect the final amount your provider shows.</p><p>One successful payment permanently unlocks the AI CV creator for the email address used at checkout. Your license key is shown after payment and, where email delivery is enabled, emailed to you. Keep it private: anyone with your email and key can unlock the creator. Fair-use and anti-abuse limits may apply to generation volume, and access may be suspended for fraud, chargebacks, or abuse.</p><p>AI drafts are generated from facts you provide and must be reviewed and corrected by you before use. PathCV does not guarantee interviews, employment, ATS scores, or any other outcome. If payment succeeds but your license is not issued, or the AI creator cannot be used because of a PathCV fault, contact us through the <Link to="/contact">Contact page</Link> with your payment reference for help or a refund. Refunds are returned through the original payment provider where that provider supports them; otherwise we will arrange an equivalent refund. Change-of-mind refunds may be declined after a license has been used to generate CVs, except where consumer law requires otherwise.</p></section><section id="content"><h2>Your content, your responsibility</h2><p>Your content remains yours. The builder saves drafts locally. The optional ATS checker processes the CV and job details you submit, as described in our privacy notice. You are responsible for its accuracy and honesty — including dates, qualifications, and employment claims. Do not enter information you would not want stored in this browser, especially on a shared device.</p></section><section id="conduct"><h2>Acceptable use</h2><p>Use PathCV for lawful, personal career purposes. Do not use the site to misrepresent yourself to employers, to generate misleading documents at scale, to share or resell license keys, or to probe, disrupt, or abuse the service.</p></section><section id="guarantees"><h2>No guarantees</h2><p>PathCV helps you present your experience clearly. We do not guarantee interviews, employment, ATS outcomes, or any particular result from using the builder, templates, or guides.</p></section><section id="liability"><h2>Liability</h2><p>The service is provided “as is,” without warranties of any kind. To the maximum extent permitted by law, PathCV is not liable for employers’ hiring decisions, for data lost through browser clearing or device issues (please keep JSON backups), or for any indirect or consequential loss.</p></section><section id="changes"><h2>Changes and contact</h2><p>We may update these terms as the service evolves; the latest version always applies, and significant changes will be noted here with a new date. Questions? Reach us through the <Link to="/contact">Contact page</Link>.</p></section></div></div></main>;
}
