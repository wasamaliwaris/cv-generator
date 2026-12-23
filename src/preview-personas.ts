import type { Profile } from './model';
import { emptyProfile } from './model';
import type { PreviewPersonaId } from './template-previews';

/**
 * Fictional sample CVs used only to render the static template preview
 * thumbnails (scripts/generate-previews.mjs screenshots /_preview/:id).
 * Imported solely by the lazy internal preview route — never by the
 * gallery, homepage, or builder — so this content stays out of the
 * main bundle. All people, employers, and metrics are invented.
 */

let seq = 0;
const id = () => `persona-${seq++}`;

function persona(partial: Partial<Profile> & Pick<Profile, 'personal' | 'summary'>): Profile {
  return { ...emptyProfile(), ...partial };
}

function personal(fields: Partial<Profile['personal']>): Profile['personal'] {
  return { ...emptyProfile().personal, ...fields };
}

const engineer = persona({
  personal: personal({
    firstName: 'Arslan', lastName: 'Mehdi', headline: 'Software Engineer · fictional sample',
    email: 'arslan.mehdi@example.com', phone: '300 555 0142', phoneCountryCode: '+92',
    city: 'Lahore', country: 'Pakistan',
    website: 'github.com/arslan-mehdi-example', linkedin: 'linkedin.com/in/arslan-mehdi-example',
  }),
  summary: 'Software engineer with six years building web products in TypeScript and React. I focus on fast, accessible interfaces and measurable performance work, and I mentor junior developers through code review and pairing.',
  workExperience: [
    {
      id: id(), order: 0, title: 'Senior Software Engineer', employer: 'Northbeam Labs · fictional', location: 'Lahore, Pakistan',
      startDate: { month: 3, year: 2022 }, endDate: null, current: true,
      description: 'Lead frontend engineer for a B2B analytics dashboard used by 40,000 monthly users.\nCut median page load from 3.8s to 1.4s by code-splitting routes and deferring heavy charts.\nIntroduced typed API contracts that reduced integration bugs by roughly a third.',
      achievements: 'Shipped a design-system component library now used by three product teams.', links: [],
    },
    {
      id: id(), order: 1, title: 'Software Engineer', employer: 'Cartwheel Systems · fictional', location: 'Remote',
      startDate: { month: 7, year: 2019 }, endDate: { month: 2, year: 2022 }, current: false,
      description: 'Built checkout and order-tracking flows for an e-commerce platform.\nRaised automated test coverage from 41% to 78% across the storefront.',
      achievements: '', links: [],
    },
  ],
  education: [{
    id: id(), order: 0, qualification: 'BS Computer Science', institution: 'Riverbend University · fictional',
    location: 'Lahore, Pakistan', startDate: { month: 9, year: 2015 }, endDate: { month: 6, year: 2019 },
    currentlyStudying: false, fieldOfStudy: 'Computer science', grade: '', coursework: 'Algorithms, databases, human-computer interaction', credentialLink: '',
  }],
  skills: [
    { id: id(), order: 0, category: 'Technical', customCategory: '', name: 'TypeScript', proficiency: '' },
    { id: id(), order: 1, category: 'Technical', customCategory: '', name: 'React', proficiency: '' },
    { id: id(), order: 2, category: 'Technical', customCategory: '', name: 'Node.js', proficiency: '' },
    { id: id(), order: 3, category: 'Technical', customCategory: '', name: 'PostgreSQL', proficiency: '' },
    { id: id(), order: 4, category: 'Professional', customCategory: '', name: 'Performance optimisation', proficiency: '' },
    { id: id(), order: 5, category: 'Professional', customCategory: '', name: 'Accessibility (WCAG)', proficiency: '' },
  ],
  languages: [
    { id: id(), order: 0, language: 'Urdu', proficiency: 'Native', cefr: '' },
    { id: id(), order: 1, language: 'English', proficiency: 'Fluent', cefr: '' },
  ],
  optionalSections: [{
    id: id(), order: 0, sectionKey: 'projects', customTitle: '', title: 'Open-source form library',
    organization: 'Independent project', location: '', startDate: { month: 1, year: 2023 }, endDate: null,
    description: 'Accessible React form components with 2,300 GitHub stars and full keyboard support.',
    link: 'github.com/arslan-mehdi-example/forms',
  }],
});

const designer = persona({
  personal: personal({
    firstName: 'Maya', lastName: 'Rahman', headline: 'Product Designer · fictional sample',
    email: 'maya.rahman@example.com', phone: '555 014 8821', phoneCountryCode: '+1',
    city: 'Brooklyn', region: 'New York', country: 'United States',
    website: 'maya-rahman.example', linkedin: 'linkedin.com/in/maya-rahman-example',
  }),
  summary: 'Product designer who turns complex workflows into calm, useful experiences. I partner with research, engineering, and content teams from first sketch to launch, and I care about typography, systems, and honest metrics.',
  workExperience: [
    {
      id: id(), order: 0, title: 'Senior Product Designer', employer: 'Northstar Studio · fictional', location: 'New York, NY',
      startDate: { month: 4, year: 2022 }, endDate: null, current: true,
      description: 'Lead designer for a small-business planning tool used by 65,000 teams.\nRedesigned onboarding from eight steps to five; activation rose 18% in the following quarter.\nRun weekly usability sessions and share findings with product and engineering.',
      achievements: 'Built the studio design system: 90+ components, adopted by four product squads.', links: [],
    },
    {
      id: id(), order: 1, title: 'Product Designer', employer: 'Fieldnote Labs · fictional', location: 'Remote',
      startDate: { month: 8, year: 2019 }, endDate: { month: 3, year: 2022 }, current: false,
      description: 'Created research-ready prototypes for mobile and web.\nMaintained a shared component library and icon set.',
      achievements: '', links: [],
    },
  ],
  education: [{
    id: id(), order: 0, qualification: 'BDes, Communication Design', institution: 'Harbor School of Art · fictional',
    location: 'New York, NY', startDate: { month: 9, year: 2015 }, endDate: { month: 5, year: 2019 },
    currentlyStudying: false, fieldOfStudy: 'Communication design', grade: '', coursework: 'Information design, typography, prototyping', credentialLink: '',
  }],
  skills: [
    { id: id(), order: 0, category: 'Professional', customCategory: '', name: 'Product discovery', proficiency: '' },
    { id: id(), order: 1, category: 'Technical', customCategory: '', name: 'Figma', proficiency: '' },
    { id: id(), order: 2, category: 'Professional', customCategory: '', name: 'Design systems', proficiency: '' },
    { id: id(), order: 3, category: 'Professional', customCategory: '', name: 'Usability testing', proficiency: '' },
    { id: id(), order: 4, category: 'Interpersonal', customCategory: '', name: 'Workshop facilitation', proficiency: '' },
  ],
  languages: [
    { id: id(), order: 0, language: 'English', proficiency: 'Fluent', cefr: '' },
    { id: id(), order: 1, language: 'Bengali', proficiency: 'Native', cefr: '' },
  ],
  optionalSections: [{
    id: id(), order: 0, sectionKey: 'projects', customTitle: '', title: 'Neighbourhood atlas',
    organization: 'Independent project', location: '', startDate: { month: 2, year: 2023 }, endDate: { month: 5, year: 2023 },
    description: 'Mapped local services with community volunteers and published a small, accessible directory.',
    link: 'neighbourhood-atlas.example',
  }],
});

const student = persona({
  personal: personal({
    firstName: 'Zainab', lastName: 'Tariq', headline: 'Recent Graduate — Business Administration · fictional sample',
    email: 'zainab.tariq@example.com', phone: '321 555 0198', phoneCountryCode: '+92',
    city: 'Karachi', country: 'Pakistan', linkedin: 'linkedin.com/in/zainab-tariq-example',
  }),
  summary: 'Recent business administration graduate with internship experience in operations and customer support. Organised, quick to learn new tools, and looking for a first full-time role where careful follow-through matters.',
  workExperience: [
    {
      id: id(), order: 0, title: 'Operations Intern', employer: 'Harborline Logistics · fictional', location: 'Karachi, Pakistan',
      startDate: { month: 6, year: 2025 }, endDate: { month: 9, year: 2025 }, current: false,
      description: 'Tracked 120+ weekly shipments in spreadsheets and flagged delays to the operations lead.\nHelped digitise paper delivery notes, cutting daily filing time by about an hour.',
      achievements: '', links: [],
    },
    {
      id: id(), order: 1, title: 'Campus Ambassador', employer: 'Riverbend University · fictional', location: 'Karachi, Pakistan',
      startDate: { month: 9, year: 2023 }, endDate: { month: 5, year: 2025 }, current: false,
      description: 'Welcomed new students at orientation and answered questions for groups of 30+.\nCoordinated sign-ups for two career fairs with 400 attendees.',
      achievements: '', links: [],
    },
  ],
  education: [{
    id: id(), order: 0, qualification: 'BBA, Business Administration', institution: 'Riverbend University · fictional',
    location: 'Karachi, Pakistan', startDate: { month: 9, year: 2021 }, endDate: { month: 6, year: 2025 },
    currentlyStudying: false, fieldOfStudy: 'Marketing and operations', grade: 'CGPA 3.6 / 4.0', coursework: 'Business statistics, marketing research, supply chain basics', credentialLink: '',
  }],
  skills: [
    { id: id(), order: 0, category: 'Technical', customCategory: '', name: 'Microsoft Excel', proficiency: '' },
    { id: id(), order: 1, category: 'Technical', customCategory: '', name: 'Google Workspace', proficiency: '' },
    { id: id(), order: 2, category: 'Professional', customCategory: '', name: 'Data entry & reporting', proficiency: '' },
    { id: id(), order: 3, category: 'Interpersonal', customCategory: '', name: 'Customer communication', proficiency: '' },
  ],
  languages: [
    { id: id(), order: 0, language: 'Urdu', proficiency: 'Native', cefr: '' },
    { id: id(), order: 1, language: 'English', proficiency: 'Advanced', cefr: '' },
  ],
  optionalSections: [
    {
      id: id(), order: 0, sectionKey: 'projects', customTitle: '', title: 'Final-year market study',
      organization: 'Riverbend University · fictional', location: '', startDate: { month: 1, year: 2025 }, endDate: { month: 5, year: 2025 },
      description: 'Surveyed 210 shoppers on delivery preferences and presented findings to a faculty panel.',
      link: '',
    },
    {
      id: id(), order: 1, sectionKey: 'volunteering', customTitle: '', title: 'Literacy volunteer',
      organization: 'City Reading Circle · fictional', location: 'Karachi, Pakistan', startDate: { month: 2, year: 2023 }, endDate: null,
      description: 'Run a Saturday reading group for 12 primary-school children.',
      link: '',
    },
  ],
});

const corporate = persona({
  personal: personal({
    firstName: 'Sarah', lastName: 'Okafor', headline: 'Registered Nurse · fictional sample',
    email: 'sarah.okafor@example.com', phone: '20 7946 0318', phoneCountryCode: '+44',
    city: 'Manchester', country: 'United Kingdom', linkedin: 'linkedin.com/in/sarah-okafor-example',
  }),
  summary: 'Registered nurse with eight years across acute medical and community settings. Calm under pressure, meticulous with documentation, and experienced in mentoring newly qualified nurses and student placements.',
  workExperience: [
    {
      id: id(), order: 0, title: 'Senior Staff Nurse', employer: 'St. Aldhelm Hospital · fictional', location: 'Manchester, UK',
      startDate: { month: 5, year: 2021 }, endDate: null, current: true,
      description: 'Coordinate care for a 28-bed acute medical ward, including admissions and discharge planning.\nLead nurse for falls prevention; ward incidents fell 22% over two audit cycles.\nMentor four newly qualified nurses through their first year of practice.',
      achievements: 'Named nurse of the quarter twice for family communication during complex discharges.', links: [],
    },
    {
      id: id(), order: 1, title: 'Staff Nurse', employer: 'Northgate Community Trust · fictional', location: 'Salford, UK',
      startDate: { month: 9, year: 2017 }, endDate: { month: 4, year: 2021 }, current: false,
      description: 'Delivered district nursing visits for a caseload of 45 patients.\nRan wound-care and diabetes review clinics twice weekly.',
      achievements: '', links: [],
    },
  ],
  education: [{
    id: id(), order: 0, qualification: 'BSc Adult Nursing', institution: 'Millbrook University · fictional',
    location: 'Manchester, UK', startDate: { month: 9, year: 2014 }, endDate: { month: 7, year: 2017 },
    currentlyStudying: false, fieldOfStudy: 'Adult nursing', grade: 'First-class honours', coursework: '', credentialLink: '',
  }],
  skills: [
    { id: id(), order: 0, category: 'Professional', customCategory: '', name: 'Acute medical care', proficiency: '' },
    { id: id(), order: 1, category: 'Professional', customCategory: '', name: 'Care planning & discharge', proficiency: '' },
    { id: id(), order: 2, category: 'Professional', customCategory: '', name: 'Medicines management', proficiency: '' },
    { id: id(), order: 3, category: 'Interpersonal', customCategory: '', name: 'Mentoring & supervision', proficiency: '' },
  ],
  languages: [
    { id: id(), order: 0, language: 'English', proficiency: 'Native', cefr: '' },
    { id: id(), order: 1, language: 'Igbo', proficiency: 'Fluent', cefr: '' },
  ],
  optionalSections: [{
    id: id(), order: 0, sectionKey: 'certifications', customTitle: '', title: 'Registered Nurse (Adult)',
    organization: 'Nursing register · fictional entry', location: '', startDate: { month: 8, year: 2017 }, endDate: null,
    description: 'Current registration with annual appraisal and revalidation up to date.',
    link: '',
  }],
});

export const PREVIEW_PERSONAS: Record<PreviewPersonaId, Profile> = { engineer, designer, student, corporate };
