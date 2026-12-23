/* Contextual in-body links from guides to the core tools.
   Keyed by article slug, then by exact section heading. Each entry renders
   one short sentence at the end of that section, so the pages search
   engines crawl pass descriptive-anchor relevance to the tool pages —
   nav/footer links alone are identical sitewide. */
export interface ArticleToolLink {
  href: string;
  anchor: string;
  lead: string;
  tail: string;
}

export const ARTICLE_TOOL_LINKS: Record<string, Record<string, ArticleToolLink>> = {
  'tailor-cv-for-ats': {
    'A 15-minute tailoring routine': { href: '/ats-checker', anchor: 'free ATS score checker', lead: 'After each tailoring pass, run your CV through the ', tail: ' to see how clearly the text parses before you apply.' },
    'Formatting that parses cleanly': { href: '/templates', anchor: 'ATS-friendly CV templates', lead: 'If your current layout fights the parser, start from one of the ', tail: ' instead of reformatting by hand.' },
  },
  'cv-vs-resume': {
    'Turning one into the other': { href: '/builder', anchor: 'no signup CV builder', lead: 'You can keep both versions side by side in the ', tail: ' and export whichever the job post asks for.' },
    'Regional formats at a glance': { href: '/templates', anchor: 'free CV templates', lead: 'Browse the ', tail: ' to match the format your target region expects.' },
  },
  'common-cv-mistakes': {
    'Bonus: the 5-minute pre-send ritual': { href: '/ats-checker', anchor: 'free ATS score checker', lead: 'Make the last step of the ritual a pass through the ', tail: ' so parsing problems surface before the employer sees them.' },
    '4. Typos and inconsistent formatting': { href: '/builder', anchor: 'free CV maker', lead: 'Consistent formatting is easier when one ', tail: ' handles spacing, dates and headings for every section.' },
  },
  'cover-letter-that-gets-read': {
    'A final checklist': { href: '/cover-letter', anchor: 'free cover letter builder', lead: 'Draft and export the letter with the ', tail: ' so it matches your CV styling.' },
    'A structure that works': { href: '/builder', anchor: 'no signup CV builder', lead: 'Write the CV first in the ', tail: ', then mirror its strongest evidence in the letter.' },
  },
  'cv-tips-software-engineers': {
    'Best CV templates for software engineers in 2026: what to look for': { href: '/templates', anchor: 'free CV and resume templates', lead: 'Compare the ', tail: ' and pick the layout that keeps projects and skills scannable.' },
    'Format for humans and parsers': { href: '/ats-checker', anchor: 'ATS resume checker', lead: 'Check the exported file in the ', tail: ' to confirm parsers read your stack and dates correctly.' },
  },
  'cv-with-no-experience': {
    'Keep it to one honest page': { href: '/templates', anchor: 'free CV templates', lead: 'A one-page layout from the ', tail: ' keeps a short history looking deliberate, not empty.' },
    'A first-job application checklist': { href: '/builder', anchor: 'free CV maker', lead: 'Build the first version with the ', tail: ' and save a copy for each application.' },
  },
  'cv-professional-summary': {
    'Tailoring the summary per application': { href: '/builder', anchor: 'no signup CV builder', lead: 'Keep a master CV and tailored copies in the ', tail: ' so each summary matches its job post.' },
    'Summary rewrites, worked live': { href: '/ats-checker', anchor: 'free ATS score checker', lead: 'Test whether your rewritten summary keywords register with the ', tail: ' before sending.' },
  },
  'cv-skills-section': {
    'Match the job post — honestly': { href: '/ats-checker', anchor: 'ATS resume checker', lead: 'Paste the job description into the ', tail: ' to see which of your real skills are missing from the page.' },
    'Where the section belongs': { href: '/builder', anchor: 'free CV builder', lead: 'In the ', tail: ', the skills section sits where both parsers and recruiters expect it.' },
  },
  'cv-employment-gaps': {
    'Rebuilding momentum after a long break': { href: '/builder', anchor: 'free CV maker', lead: 'Start the updated version in the ', tail: ' and export a clean PDF when it reads honestly.' },
    'Formats for common situations': { href: '/templates', anchor: 'CV templates', lead: 'The ', tail: ' include skills-led layouts that suit a return after a break.' },
  },
  'cv-length-guide': {
    'How to cut without losing substance': { href: '/templates', anchor: 'free resume templates', lead: 'A tighter layout from the ', tail: ' often saves a page without cutting evidence.' },
    'The real test': { href: '/builder', anchor: 'no signup CV builder', lead: 'Export both lengths from the ', tail: ' and keep the one that stays readable.' },
  },
  'cv-action-verbs': {
    'A 10-minute bullet audit': { href: '/builder', anchor: 'free CV maker', lead: 'Edit the bullets in the ', tail: ' and watch the preview update as verbs get stronger.' },
    'Before and after: verbs in action': { href: '/ats-checker', anchor: 'free ATS score checker', lead: 'Run the revised CV through the ', tail: ' to confirm the stronger bullets still parse cleanly.' },
  },
  'email-cv-to-employer': {
    'Before you press send': { href: '/ats-checker', anchor: 'free ATS score checker', lead: 'One last pass through the ', tail: ' catches parsing problems while you can still fix them.' },
    'Attachment rules': { href: '/builder', anchor: 'no signup CV builder', lead: 'Export the PDF attachment from the ', tail: ' so the file the employer opens matches your preview.' },
  },
  'cv-formatting-guide': {
    'Structure that scans in seconds': { href: '/templates', anchor: 'ATS-friendly CV templates', lead: 'The ', tail: ' already follow this structure, so you can focus on wording.' },
    'The 30-second format test': { href: '/ats-checker', anchor: 'ATS resume checker', lead: 'Finish the test by running the file through the ', tail: ' for a parser’s-eye view.' },
  },
  'cv-tips-teachers': {
    'Format for school hiring': { href: '/templates', anchor: 'free CV templates', lead: 'Choose a calm, education-friendly layout from the ', tail: ' before writing.' },
    'Evidence beyond exam results': { href: '/builder', anchor: 'free CV maker', lead: 'Build the evidence-led version in the ', tail: ' and export it as a PDF for the school.' },
  },
  'cv-refresh-30-minutes': {
    'Minutes 25–30: verify and store': { href: '/ats-checker', anchor: 'free ATS score checker', lead: 'Verify the refreshed file in the ', tail: ' before storing the final copy.' },
    'When to rewrite instead of refresh': { href: '/builder', anchor: 'no signup CV builder', lead: 'A rewrite is faster in the ', tail: ', where sections can be rebuilt without reformatting.' },
  },
  'follow-up-after-applying': {
    'Tracking applications without chaos': { href: '/builder', anchor: 'free CV maker', lead: 'Keep a tailored CV version per application in the ', tail: ' so follow-ups reference the right document.' },
    'What to actually say': { href: '/cover-letter', anchor: 'free cover letter builder', lead: 'If the follow-up needs a fresh letter, draft it with the ', tail: '.' },
  },
  'cv-format-pakistan': {
    'The section order that works': { href: '/builder', anchor: 'no signup CV builder', lead: 'Build the Pakistan-format CV in the ', tail: ' and export a print-ready PDF free.' },
    'Before you send it': { href: '/ats-checker', anchor: 'free ATS score checker', lead: 'Before sending, run the file through the ', tail: ' — private-sector portals in Pakistan parse CVs the same way.' },
  },
};
