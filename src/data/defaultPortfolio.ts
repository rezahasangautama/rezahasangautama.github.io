import { ProfileData, ProjectDocument, ProjectItem } from '../types';

export const PORTFOLIO_STORAGE_KEY = 'reza_portfolio_data_v1';
export const MESSAGES_STORAGE_KEY = 'reza_portfolio_messages_v1';
const MIGRATION_V2_KEY = 'reza_portfolio_migration_v2';
const MIGRATION_V3_KEY = 'reza_portfolio_migration_v3';
const MIGRATION_V4_KEY = 'reza_portfolio_migration_v4';

const MANIFOLD_2P_DOC: ProjectDocument = {
  id: 'doc-manifold-2p-pdf',
  name: 'Manifold 2P 3rd Gen.pdf',
  url: '/assets/aistudio/Manifold_2P_PDF_eddb3ba1.pdf',
  kind: 'file',
  sizeLabel: '112 KB',
};

const REMOTE_AIRSUS_2P_DOC: ProjectDocument = {
  id: 'doc-remote-airsus-2p-pdf',
  name: 'Remote AirSus 2P V2.pdf',
  url: '/assets/aistudio/Remote_Airsus_2P_PDF_f2069f92.pdf',
  kind: 'file',
  sizeLabel: '99 KB',
};

const OLD_STARTER_PROJECT_IDS = new Set([
  'proj-fintech',
  'proj-architecture',
  'proj-coffee',
  'proj-wellness',
  'proj-systema',
]);

export const DEFAULT_PORTFOLIO: ProfileData = {
  wordmark: 'Reza.',
  fullName: 'Reza Hidayat',
  roleLine: 'Product Designer & 3D Engineer',
  location: 'Jakarta, Indonesia',
  heroHeadline: 'Airsus — Precision at every ride height.',
  heroLead:
    'Interactive portfolio showcasing a custom 3D air suspension assembly. Orbit the model, inspect ride-height kinematics, or drop in your own .GLB file directly on stage.',
  heroImage: '/src/assets/images/hero_portfolio_studio_1798443481777.jpg',
  availabilityText: 'Open for select 3D, product, and web engineering collaborations next quarter.',
  email: 'rezahg61@gmail.com',
  phone: '+62-821-2014-2063',
  linkedinUrl: 'https://www.linkedin.com/in/rezahasangautama',
  githubUrl: 'https://github.com',
  instagramUrl: 'https://www.instagram.com/jonabsurd?avpt=MWw1MTB1ZmI2am9mbQ%3D%3D&utm_source=qr',
  aboutQuote:
    'Good design is rarely about adding another feature—it is about removing noise so every mechanical and digital detail feels deliberate from the first second.',
  aboutParagraph:
    'Over the past five years, I have worked at the intersection of 3D visualization, interface design, and frontend engineering. From CAD-inspired prototypes and modular design systems to production React applications, I focus on clarity, craft, and measurable speed.',
  tools: ['Three.js', 'Blender', 'React', 'TypeScript', 'Tailwind CSS', 'Figma', 'Framer', 'Node.js'],
  stats: [],
  experiences: [
    {
      id: 'exp-1',
      period: '2024 – Present',
      role: 'Senior Product Designer & Frontend Engineer',
      company: 'Karsa Digital Studio',
      description:
        'Leading interface architecture, interactive 3D showcases, and production web engineering for hardware, mobility, and B2B teams across Southeast Asia.',
    },
    {
      id: 'exp-2',
      period: '2021',
      role: 'Mechanical Support (internship)',
      company: 'Nara Labs Indonesia',
      description:
        'Supported mechanical assemblies, CAD documentation, and workshop testing alongside the core engineering team.',
    },
  ],
  services: [
    {
      id: 'srv-1',
      index: '01.',
      title: 'CAD Design',
      description:
        'Precision 3D mechanical modeling, parametric assemblies, and manufacturing-ready drawings tailored for automotive and hardware systems.',
      capabilities: ['3D Mechanical Modeling', 'Assembly & Tolerance', 'Technical Drawings'],
    },
    {
      id: 'srv-2',
      index: '02.',
      title: 'Electronics and Integration',
      description:
        'Wiring layouts, sensor and valve control integration, and embedded coordination bridging electrical hardware with mechanical assemblies.',
      capabilities: ['Sensor & Valve Control', 'Harness & Wiring Layout', 'System Integration'],
    },
    {
      id: 'srv-3',
      index: '03.',
      title: 'Prototyping',
      description:
        'Hands-on build iterations, fitment validation, and functional bench testing to turn digital designs into reliable physical parts.',
      capabilities: ['3D Printing & Fabrication', 'Fitment Validation', 'Bench & Field Testing'],
    },
  ],
  testimonials: [
    {
      id: 'test-1',
      quote:
        'Reza simplified our analytics dashboard so finance leads could act on cash-flow trends immediately. After relaunch, monthly reporting took half the time without extra onboarding.',
      author: 'Nadia Kusuma',
      role: 'Head of Product',
      company: 'SakuFinansial',
      outcome: 'Cut monthly reporting time by 48% within the first 2 months.',
    },
    {
      id: 'test-2',
      quote:
        'Working with Reza feels remarkably structured because he bridges visual craft and engineering. Our architectural monograph launched on schedule and loads effortlessly on mobile.',
      author: 'Bagas Mahendra',
      role: 'Principal Architect',
      company: 'Studio Rangka',
      outcome: 'Inbound project inquiries grew 2.4× in the first 6 months.',
    },
  ],
  projects: [],
};

const VALID_CATEGORIES = new Set<ProjectItem['category']>([
  'All',
  'CAD Design',
  'Electronics',
  'Integration',
]);

export function normalizeLoadedProfile(raw: Partial<ProfileData>): ProfileData {
  let alreadyMigratedV2 = false;
  let alreadyMigratedV3 = false;
  let alreadyMigratedV4 = false;
  try {
    alreadyMigratedV2 = window.localStorage.getItem(MIGRATION_V2_KEY) === '1';
    alreadyMigratedV3 = window.localStorage.getItem(MIGRATION_V3_KEY) === '1';
    alreadyMigratedV4 = window.localStorage.getItem(MIGRATION_V4_KEY) === '1';
  } catch {
    alreadyMigratedV2 = false;
    alreadyMigratedV3 = false;
    alreadyMigratedV4 = false;
  }

  let experiences = Array.isArray(raw.experiences)
    ? raw.experiences.map((exp) => ({ ...exp }))
    : DEFAULT_PORTFOLIO.experiences;

  let services = Array.isArray(raw.services)
    ? raw.services.map((srv) => ({ ...srv }))
    : DEFAULT_PORTFOLIO.services;

  let projects: ProjectItem[] = Array.isArray(raw.projects)
    ? raw.projects.map((p) => ({
        ...p,
        category: VALID_CATEGORIES.has(p.category) ? p.category : 'CAD Design',
        modelUrl: p.modelUrl?.startsWith('blob:') ? undefined : p.modelUrl,
        modelName: p.modelUrl?.startsWith('blob:') ? undefined : p.modelName,
        videoUrl: p.videoUrl?.startsWith('blob:') ? undefined : p.videoUrl,
        videoName: p.videoUrl?.startsWith('blob:') ? undefined : p.videoName,
        documents: Array.isArray(p.documents)
          ? p.documents.filter((doc) => doc && doc.url && !doc.url.startsWith('blob:'))
          : [],
        gallery: Array.isArray(p.gallery)
          ? p.gallery.filter((img) => typeof img === 'string' && !img.startsWith('blob:'))
          : [],
      }))
    : DEFAULT_PORTFOLIO.projects;

  if (!alreadyMigratedV2) {
    // 1. Update marked experience item #2 year to 2021, remove Junior Frontend Developer,
    //    and append (internship) beside Mechanical Support if not already present.
    experiences = experiences
      .filter(
        (exp) =>
          exp.id !== 'exp-3' &&
          !/junior\s+frontend\s+developer/i.test(exp.role)
      )
      .map((exp, idx) => {
        let nextPeriod = exp.period;
        let nextRole = exp.role;

        if (exp.id === 'exp-2' || idx === 1) {
          nextPeriod = '2021';
        }

        if (
          /mechanical\s+support/i.test(nextRole) &&
          !/\(\s*internship\s*\)/i.test(nextRole)
        ) {
          nextRole = nextRole.replace(
            /(mechanical\s+support)/i,
            '$1 (internship)'
          );
        }

        return { ...exp, period: nextPeriod, role: nextRole };
      });

    // 2. Replace Services items 1, 2, 3 headings cleanly with CAD Design,
    //    Electronics and Integration, and Prototyping.
    services = DEFAULT_PORTFOLIO.services.map((defSrv, idx) => {
      const existing = services[idx];
      return {
        ...defSrv,
        id: existing?.id || defSrv.id,
        index: existing?.index || defSrv.index,
      };
    });

    // 3. Remove all old starter projects from Selected Work.
    projects = projects.filter((p) => !OLD_STARTER_PROJECT_IDS.has(p.id));

    try {
      window.localStorage.setItem(MIGRATION_V2_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  }

  if (!alreadyMigratedV4 && projects.length > 0) {
    let attachedAny = false;
    projects = projects.map((p) => {
      const existingDocs = Array.isArray(p.documents) ? p.documents : [];
      let docToAdd: ProjectDocument | null = null;
      if (/remote/i.test(p.title)) {
        docToAdd = REMOTE_AIRSUS_2P_DOC;
      } else if (/manifold/i.test(p.title)) {
        docToAdd = MANIFOLD_2P_DOC;
      }
      if (!docToAdd) return p;

      attachedAny = true;
      const alreadyPresent = existingDocs.some(
        (d) => d.id === docToAdd!.id || d.url === docToAdd!.url
      );
      if (alreadyPresent) return p;

      return {
        ...p,
        documents: [...existingDocs, docToAdd],
      };
    });

    if (attachedAny) {
      try {
        window.localStorage.setItem(MIGRATION_V4_KEY, '1');
      } catch {
        // Ignore storage errors
      }
    }
  }

  let phone = raw.phone ?? DEFAULT_PORTFOLIO.phone;
  let linkedinUrl = raw.linkedinUrl ?? DEFAULT_PORTFOLIO.linkedinUrl;
  let instagramUrl = raw.instagramUrl ?? DEFAULT_PORTFOLIO.instagramUrl;

  if (!alreadyMigratedV3) {
    phone = DEFAULT_PORTFOLIO.phone;
    linkedinUrl = DEFAULT_PORTFOLIO.linkedinUrl;
    instagramUrl = DEFAULT_PORTFOLIO.instagramUrl;
    try {
      window.localStorage.setItem(MIGRATION_V3_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  }

  return {
    ...DEFAULT_PORTFOLIO,
    ...raw,
    wordmark: raw.wordmark ?? DEFAULT_PORTFOLIO.wordmark,
    fullName: raw.fullName ?? DEFAULT_PORTFOLIO.fullName,
    roleLine: raw.roleLine ?? DEFAULT_PORTFOLIO.roleLine,
    location: raw.location ?? DEFAULT_PORTFOLIO.location,
    phone,
    linkedinUrl,
    instagramUrl,
    heroHeadline: raw.heroHeadline ?? DEFAULT_PORTFOLIO.heroHeadline,
    heroLead: raw.heroLead ?? DEFAULT_PORTFOLIO.heroLead,
    aboutQuote: raw.aboutQuote ?? DEFAULT_PORTFOLIO.aboutQuote,
    aboutParagraph: raw.aboutParagraph ?? DEFAULT_PORTFOLIO.aboutParagraph,
    tools: Array.isArray(raw.tools) ? raw.tools : DEFAULT_PORTFOLIO.tools,
    stats: [],
    experiences,
    services,
    testimonials: Array.isArray(raw.testimonials)
      ? raw.testimonials
      : DEFAULT_PORTFOLIO.testimonials,
    projects,
  };
}
