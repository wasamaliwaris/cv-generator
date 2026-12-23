import { Link, Navigate, useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { JsonLd, PageHeading, usePageMeta } from './ui';
import { SITE_URL } from './site';

interface RolePage {
  slug: string; kit: string; audience: string; title: string; description: string; h1: string;
  intro: string; include: string[]; bullets: string[]; avoid: string; templateTip: string;
}

export const ROLE_PAGES: RolePage[] = [
  {
    slug: 'cv-for-students', kit: 'student', audience: 'Students',
    title: 'CV for Students — Free Student CV Maker | PathCV',
    description: 'Make a free student CV with no signup: education, projects, volunteering and part-time work, 16 templates and PDF download with no watermark.',
    h1: 'A CV for students, even with no job history yet.',
    intro: 'Employers hiring students and recent graduates expect a short, honest CV — not a long work history. Lead with your education, then prove reliability and skills through projects, volunteering, societies and any part-time work.',
    include: ['Degree, institution and expected graduation date, plus relevant modules or grades only if they help', 'Projects with what you built, the tools you used and the result', 'Volunteering, societies and part-time roles with concrete responsibilities', 'Skills you can actually demonstrate in an interview'],
    bullets: ['Built a coursework project in [tool] used by [number] classmates', 'Volunteered [hours] per week at [organisation], helping [who] with [task]', 'Served customers during peak shifts while studying full-time'],
    avoid: 'Padding with every school subject or claiming skills from a single tutorial. One page, specific and honest, beats two pages of filler.',
    templateTip: 'A clean one-column template keeps a short student CV looking confident rather than sparse.',
  },
  {
    slug: 'cv-for-engineers', kit: 'engineer', audience: 'Engineers',
    title: 'CV for Engineers — Free Engineering CV Maker | PathCV',
    description: 'Build a free engineer CV with no signup: stack, shipped work and measurable impact, ATS-friendly templates and PDF download.',
    h1: 'An engineer CV that shows shipped work, not just a stack.',
    intro: 'Hiring managers scan engineer CVs for three things: what you built, the scale it ran at, and the measurable difference it made. List your stack, then back every claim with a shipped result.',
    include: ['Core stack grouped by area (languages, frameworks, infrastructure) — only tools you could discuss in depth', 'Shipped projects with users, scale or performance numbers', 'Ownership: design decisions, reviews, mentoring, on-call', 'Links to GitHub or a portfolio if they show real work'],
    bullets: ['Shipped [feature] to [number] users with [stack], cutting [metric] by [number]%', 'Reduced build/deploy time from [x] to [y] by [change]', 'Led migration of [system] with zero downtime across [number] services'],
    avoid: 'A wall of every technology you have touched. Depth with evidence reads senior; breadth without proof reads junior.',
    templateTip: 'Choose a structured template with clear headings so both recruiters and ATS software parse your stack and roles correctly.',
  },
  {
    slug: 'cv-for-designers', kit: 'designer', audience: 'Designers',
    title: 'CV for Designers — Free Designer CV Maker | PathCV',
    description: 'Create a free designer CV with no signup: process, systems and outcomes, creative templates and print-ready PDF download.',
    h1: 'A designer CV that leads with process and outcomes.',
    intro: 'Design hiring is portfolio-first, but your CV is what gets the portfolio opened. Show how you work — research, systems, collaboration — and tie each project to an outcome a business cared about.',
    include: ['Portfolio link near the top, with your strongest case studies first', 'Process: research methods, testing, design systems you built or maintained', 'Outcomes: conversion, completion, satisfaction or adoption changes', 'Tools, listed briefly — judgement matters more than software'],
    bullets: ['Redesigned [flow] after [number] usability sessions; completion rose [number]%', 'Built a component library used by [number] designers across [number] products', 'Partnered with engineering to ship [feature] in [timeframe]'],
    avoid: 'Letting visual flair hurt readability. If an ATS or a busy hiring manager cannot scan it in seconds, the design is working against you.',
    templateTip: 'A creative-but-structured template shows taste while keeping headings and dates machine-readable.',
  },
  {
    slug: 'cv-for-teachers', kit: 'teacher', audience: 'Teachers',
    title: 'CV for Teachers — Free Teacher CV Maker | PathCV',
    description: 'Make a free teacher CV with no signup: classes, results and learner care, 16 templates and PDF download with no watermark.',
    h1: 'A teacher CV centred on learners and results.',
    intro: 'Schools hire for classroom impact and trust. Show the ages and subjects you teach, the progress your learners made, and the wider contribution you bring to school life.',
    include: ['Subjects, key stages or age groups, and class sizes', 'Learner progress or results you can evidence honestly', 'Safeguarding, pastoral care and behaviour approaches', 'Clubs, trips, mentoring and parent communication'],
    bullets: ['Planned and delivered lessons for classes of [number] students in [subject]', 'Raised [measure] from [x] to [y] over [period] through [approach]', 'Organised [club/event] involving [number] learners and [number] colleagues'],
    avoid: 'Generic claims like “passionate about education” with no classroom evidence behind them. Specifics build trust.',
    templateTip: 'A classic, calm template suits education hiring and prints cleanly for interview panels.',
  },
  {
    slug: 'cv-for-healthcare', kit: 'nurse', audience: 'Healthcare',
    title: 'CV for Healthcare — Free Healthcare CV Maker | PathCV',
    description: 'Build a free healthcare CV with no signup: wards, clinical skills and trusted experience, ATS-friendly templates and PDF download.',
    h1: 'A healthcare CV that shows calm, trusted experience.',
    intro: 'Healthcare employers need to see your setting, your clinical skills and your registration status at a glance — plus the calm reliability patients and teams depend on.',
    include: ['Role, setting (ward, clinic, community) and patient group', 'Clinical skills and procedures you are trained and signed off for', 'Registration or licence details and expiry, where relevant', 'Teamwork, handovers, record-keeping and escalation experience'],
    bullets: ['Cared for [number] patients per shift on a [type] ward, including [tasks]', 'Completed [training/certification] and applied it in [setting]', 'Supported new starters with supervised practice and clear handovers'],
    avoid: 'Listing procedures you are not currently competent or authorised to perform. Accuracy here is a safety issue, not just honesty.',
    templateTip: 'A clear one-column template with standard headings helps busy clinical recruiters and ATS checks alike.',
  },
  {
    slug: 'cv-for-retail-service', kit: 'retail', audience: 'Retail & service',
    title: 'CV for Retail & Service — Free CV Maker | PathCV',
    description: 'Make a free retail and customer service CV with no signup: customers served, teams trained and shifts owned, PDF download included.',
    h1: 'A retail & service CV that proves reliability.',
    intro: 'Retail and hospitality managers hire for reliability, pace and customer care. Quantify your shifts: customers served, tills handled, targets met and people trained.',
    include: ['Customer volume, peak periods and service standards you worked to', 'Cash handling, POS systems and stock duties', 'Targets, upselling or loyalty sign-ups where relevant', 'Training new starters, opening/closing and shift ownership'],
    bullets: ['Served [number] customers per shift during peak trading', 'Trained [number] new team members on till and service standards', 'Trusted with opening/closing, cashing up and key-holder duties'],
    avoid: 'Vague “good with people” claims. One concrete shift story proves more than a paragraph of adjectives.',
    templateTip: 'A compact template that fits one page suits fast-moving retail and service applications.',
  },
];

export function RolePageView() {
  const slug = useLocation().pathname.replace(/^\//, '');
  const page = ROLE_PAGES.find((item) => item.slug === slug);
  usePageMeta(page
    ? { title: page.title, description: page.description, path: `/${page.slug}` }
    : { title: 'Page not found — PathCV', description: 'That page could not be found on PathCV.', path: `/${slug ?? ''}`, robots: 'noindex,follow' });
  if (!page) return <Navigate to="/" replace />;
  const others = ROLE_PAGES.filter((item) => item.slug !== page.slug);
  return <main className="page-width standard-page">
    <JsonLd data={{ '@context': 'https://schema.org', '@type': 'WebPage', name: page.title, description: page.description, url: `${SITE_URL}/${page.slug}`, isPartOf: { '@type': 'WebSite', name: 'PathCV', url: SITE_URL } }} />
    <PageHeading eyebrow={`CV FOR ${page.audience.toUpperCase()}`} title={page.h1} description={page.intro} />
    <div className="article-body">
      <section>
        <h2>What to include</h2>
        <ul>{page.include.map((item) => <li key={item}>{item}</li>)}</ul>
      </section>
      <section>
        <h2>Example bullet points to adapt</h2>
        <p>Replace the brackets with your real numbers — never invent results.</p>
        <ul>{page.bullets.map((item) => <li key={item}>{item}</li>)}</ul>
      </section>
      <section>
        <h2>What to avoid</h2>
        <p>{page.avoid}</p>
        <p>{page.templateTip} Browse the <Link to="/templates">16 free CV templates</Link>, then check your draft with the <Link to="/ats-checker">free ATS score checker</Link> before you apply.</p>
      </section>
      <section>
        <h2>Start your {page.audience.toLowerCase()} CV free</h2>
        <p>PathCV is a no signup CV builder: your draft stays on your device, and PDF download is free with no watermark. Use the guided builder, or start from the {page.audience.toLowerCase()} starter kit in Express mode.</p>
        <p>
          <Link to="/builder" className="button button-primary button-large">Make my CV free <ArrowRight size={16} /></Link>{' '}
          <Link to={`/express?kit=${page.kit}`} rel="nofollow">Start with the {page.audience} starter kit</Link>
        </p>
      </section>
      <section>
        <h2>CVs for other roles</h2>
        <ul>{others.map((item) => <li key={item.slug}><Link to={`/${item.slug}`}>CV for {item.audience}</Link></li>)}</ul>
      </section>
    </div>
  </main>;
}
