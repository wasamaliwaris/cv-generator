import type { Article } from './resources';

export const ARTICLES_F: Article[] = [
  {
    slug: 'cv-format-pakistan',
    title: 'CV Format for Jobs in Pakistan: What to Include',
    excerpt: 'The section order that works for Pakistani employers, when to add a photo, CNIC, or domicile, and how private, government, and Gulf CVs differ.',
    category: 'Job search',
    minutes: 7,
    updated: 'December 2026',
    intro: [
      'Most CV advice online is written for the US or UK. Applying in Pakistan raises different questions: should you add your father’s name and CNIC? Do Matric and Intermediate results still matter? Is a photo expected?',
      'The short answer: use a clean one- or two-page CV, put your newest job or degree first, and add personal details only when the advertisement asks. This guide covers the order, the details, and what changes between private, government, and Gulf applications.',
    ],
    sections: [
      {
        heading: 'The section order that works',
        paragraphs: [
          'For most private-sector jobs, use this order. Fresh graduates should move education above experience; everyone else should keep experience first.',
        ],
        bullets: [
          'Contact details: full name, mobile number with +92, a professional email address, city, and LinkedIn if you keep it current.',
          'Summary: two or three lines naming your field, strongest skill, and the role you want.',
          'Experience: job title, employer, city, dates, and two to five bullets showing what you did and what changed.',
          'Education: qualification, institution or board, year, and CGPA, percentage, or division if it helps you.',
          'Skills: tools, technical skills, and languages such as Urdu and English, each at an honest level.',
          'Extras: certifications, final-year project, freelance work, or volunteering that supports the application.',
        ],
      },
      {
        heading: 'CNIC, father’s name, and other personal details',
        paragraphs: [
          'Your CNIC number is sensitive. CVs are forwarded, printed, and uploaded to portals you cannot control, so leave it off unless the advertisement or form specifically asks. The same goes for your father’s name, domicile, religion, marital status, and full home address.',
          'When an employer does ask, give exactly what is requested and put it in a short “Personal details” section at the end. It should never push your experience off the first page.',
        ],
        tip: 'Be careful with any “employer” who wants CNIC scans, bank details, or a fee before a real interview. Confirm the company through its official website or phone number first.',
      },
      {
        heading: 'Do you need a photo?',
        paragraphs: [
          'Follow the advertisement. Some local employers and government forms ask for a passport-size photo; many private companies and multinationals do not need one. If nothing is mentioned, leaving it out is a reasonable choice.',
          'If you include one, use a recent, front-facing photo with a plain background and formal clothes. A cropped wedding picture or selfie does more harm than an empty corner.',
        ],
      },
      {
        heading: 'Matric, Intermediate, and grades',
        paragraphs: [
          'If you are a student or fresh graduate, list your degree first, then Intermediate or A Levels, then Matric or O Levels. After a few years of work, your highest qualification is usually enough unless the employer asks for your full record.',
          'Write grades in the form printed on your certificate: “CGPA 3.4/4.0” or “78%”. Do not convert between systems on your own. If a grade is weak and nobody asked for it, leave it out rather than changing it.',
        ],
        bullets: [
          'BS Computer Science, [university], Lahore — 2022–2026, CGPA 3.4/4.0',
          'Intermediate (ICS), [board] — 2022, 78%',
          'Matric (Science), [board] — 2020, 84%',
        ],
      },
      {
        heading: 'Government jobs work differently',
        paragraphs: [
          'Many public-sector posts are filled through an official application form rather than a CV. The information in that form, and the documents you show later, are what gets checked. Read the advertisement on the recruiting body’s own website before preparing anything.',
          'When a department does ask for a CV, match its instructions exactly: the requested personal details, the number of photographs, and the attestation rules. Keep dates and names identical to your certificates, because small differences can cause problems at document verification.',
        ],
      },
      {
        heading: 'Applying to the Gulf from Pakistan',
        paragraphs: [
          'For jobs in the UAE, Saudi Arabia, or Qatar, employers may want to know your nationality, current location, visa status, and how soon you can join. Add these in one line when the job post asks or when they help your case, such as a transferable visa.',
          'Use the job title in the advertisement if it truthfully describes your work, and explain local employers in a few words: “Khan Traders, a 40-person electronics distributor in Karachi”. A recruiter in Dubai may not know the company, but will understand its size and trade.',
        ],
      },
      {
        heading: 'Turn duties into evidence',
        paragraphs: [
          'The biggest improvement is rarely the format. Many CVs list responsibilities copied from a job description. Replace them with what you handled, how much of it, and what improved. Use only numbers you could explain in an interview.',
        ],
        bullets: [
          'Before: “Responsible for sales and customer dealing.”',
          'After: “Served about 60 walk-in customers a day and trained two new sales staff.”',
          'Before: “Worked on accounts.”',
          'After: “Prepared monthly payroll for 45 employees and reconciled bank statements in Excel.”',
        ],
      },
      {
        heading: 'Before you send it',
        paragraphs: [
          'Send a PDF unless the employer asks for Word. Name the file clearly, such as “Ayesha-Khan-Accountant-CV.pdf”, and put the job title in the email subject line.',
          'In PathCV, choose a simple one-column template, fill in the sections above, and hide any you do not need. You can add a photo in the personal details step, and use a custom section for details an advertisement requests, such as domicile.',
        ],
        bullets: [
          'Your mobile number works and WhatsApp shows a sensible name and picture.',
          'Dates match your certificates and experience letters.',
          'The CV is one page for a fresher, or two at most for an experienced candidate.',
          'You changed the summary and top skills for this particular job.',
        ],
      },
    ],
    closing: [
      'Keep the format simple, share personal details only when they are requested, and spend your time on specific evidence of what you can do.',
    ],
  },
];
