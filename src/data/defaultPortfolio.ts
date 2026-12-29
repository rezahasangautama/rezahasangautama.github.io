import { ProfileData, ProjectDocument, ProjectItem } from '../types';

export const PORTFOLIO_STORAGE_KEY = 'reza_portfolio_data_v1';
export const MESSAGES_STORAGE_KEY = 'reza_portfolio_messages_v1';
const MIGRATION_V2_KEY = 'reza_portfolio_migration_v2';
const MIGRATION_V3_KEY = 'reza_portfolio_migration_v3';
const MIGRATION_V4_KEY = 'reza_portfolio_migration_v4';
const MIGRATION_V5_KEY = 'reza_portfolio_migration_v5';
const MIGRATION_V6_KEY = 'reza_portfolio_migration_v6';

const MANIFOLD_MODEL_URL =
  'https://cdn.jsdelivr.net/gh/rezahasangautama/rezahasangautama.github.io@main/Models/Manifold-2P-3rd-Gen.glb';
const MANIFOLD_MODEL_NAME = 'Manifold-2P-3rd-Gen.glb';

const REMOTE_MODEL_URL =
  'https://cdn.jsdelivr.net/gh/rezahasangautama/rezahasangautama.github.io@main/Models/Remote-AirSus-2P-V2.glb';
const REMOTE_MODEL_NAME = 'Remote-AirSus-2P-V2.glb';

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
  fullName: 'Reza Hasan Gautama',
  roleLine: 'Bussiness & Product Development',
  location: 'Bandung, Indonesia',
  heroHeadline: 'Innovation in Motion',
  heroLead: 'Ideas. Engineering. Realization.',
  heroImage: '/assets/portfolio/hero-banner.jpg',
  availabilityText: 'Open for select 3D, product, and web engineering collaborations next quarter.',
  email: 'rezahg61@gmail.com',
  phone: '+62-821-2014-2063',
  linkedinUrl: 'https://www.linkedin.com/in/rezahasangautama',
  githubUrl: 'https://github.com',
  instagramUrl: 'https://www.instagram.com/jonabsurd?avpt=MWw1MTB1ZmI2am9mbQ%3D%3D&utm_source=qr',
  aboutQuote: 'Curious by nature, engineer to design.',
  aboutParagraph:
    "The past three years have been quite a journey. From business to engineering, i have experienced different sides of turning ideas to reality. Product engineering has been a passion of mine since my teenage years. Over time, I've come to understand that an idea only becomes a product when every element comes together through thoughtful engineering, design, and prototyping. My work has extended beyond mechanical design. I've explored electronic control systems, PCB design, and software development, while also taking part in market research, competitor analysis, and identifying business opportunities. I enjoy working across disciplines, understanding how different elements connect, and bringing them together to create something tangible. To me, product development is not just about designing a component or making something work. It's about understanding the bigger picture and turning possibilities into reality.",
  tools: ['Fusion', 'Inventor', 'Solidworks', 'KiCad', 'Office', 'ArduinoIDE'],
  stats: [],
  experiences: [
    {
      id: 'exp-1',
      period: '2023 - 2026',
      role: 'Business & Product Development',
      company: 'Abimantrana Kenjana Jaya',
      description:
        '· Led product development initiatives, covering product research, conceptual design, engineering design, and prototyping. · Designed and developed mechanical components, including custom pneumatic manifolds for automotive air suspension systems. · Developed electronic control systems and custom PCB designs using KiCad and wiring harnesses. · Coordinated product manufacturing processes, including supplier sourcing, component procurement, and international importation from China. · Conducted market research and competitor analysis to identify product opportunities and determine technical requirements. · Performed cost analysis, production cost estimation, and product pricing strategies. · Managed operational activities, project coordination, and financial planning to support product development and business operations.',
    },
    {
      id: 'exp-2',
      period: '2021',
      role: 'Mechanical Support (internship)',
      company: 'Mahligai Puteri Berlian',
      description:
        '· Analyze problems that occur in consuments vehicle \n\n· Give maintenance or repair reccomendations based on analyzed problem that occur in consuments vehicle \n· Maintain and repairing consuments vehicle based on work order',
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
      image: '/assets/aistudio/8e4c1c55-a462-469b-a817-0eb290d1a4cb_ecb4704f.PNG',
    },
    {
      id: 'srv-2',
      index: '02.',
      title: 'Electronics and Integration',
      description:
        'Wiring layouts, sensor and valve control integration, and embedded coordination bridging electrical hardware with mechanical assemblies.',
      capabilities: ['Sensor & Valve Control', 'Harness & Wiring Layout', 'System Integration'],
      image: '/assets/aistudio/image_f42c5813.png',
    },
    {
      id: 'srv-3',
      index: '03.',
      title: 'Prototyping',
      description:
        'Hands-on build iterations, fitment validation, and functional bench testing to turn digital designs into reliable physical parts.',
      capabilities: ['3D Printing & Fabrication', 'Fitment Validation', 'Bench & Field Testing'],
      image: '/assets/aistudio/image_96df83a_e086877f.jpg',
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
  projects: [
    {
      id: 'proj-1798482249569',
      title: 'Air Suspension Remote Control',
      subtitle: 'asdasdasdasdasdasd',
      category: 'All',
      year: '2026',
      client: 'Independent',
      role: 'Bussiness & Product Development',
      image: '/assets/portfolio/air-suspension-remote.jpg',
      modelUrl: REMOTE_MODEL_URL,
      modelName: REMOTE_MODEL_NAME,
      gallery: [],
      documents: [REMOTE_AIRSUS_2P_DOC],
      summary:
        "The Wireless Air Suspension Remote Controller is a custom-designed handheld control device developed as part of an integrated automotive air suspension management system. The project focuses on developing a compact, dedicated wireless interface that allows users to operate their vehicle's air suspension system through physical buttons and a visual display. Unlike conventional off-the-shelf remote controls, this device was designed and developed from the ground up, covering electronic architecture, custom PCB design, component integration, and embedded firmware development.\n\nThe hardware is built around an ESP32-C3 microcontroller, featuring wireless communication, an external I/O expander for button inputs, and a TFT display for user interaction. The design also incorporates a rechargeable battery management system, regulated power supply, and dedicated LED backlight control. Particular attention was given to PCB layout optimization, component selection, compact packaging, and the integration of electronic components within a custom handheld enclosure.While the manifold",
      challenge:
        'GPIO expansion and peripheral integration, display and hardware configuration, portable power management, maintaining low cost production.',
      solution:
        "Using GPIO expander such as XL9575 to add more pins for buttons and any other peripherals, custom built footprints that not availabe for the LCD anywhere while also determining and executing fixes surrounds LCD's power system, The design incorporated a TP4056 charging circuit and AP2112K voltage regulator, with additional evaluation of the battery voltage range and regulator input requirements.",
      deliverables: ['Design Documentation', 'Prototype / Assembly', 'Testing & Validation'],
      outcome: 'Air Suspension Control, BLE Connection',
    },
    {
      id: 'proj-1798478722404',
      title: 'Air Suspension Manifold',
      subtitle: 'HOC',
      category: 'All',
      year: '2026',
      client: 'Independent',
      role: 'Bussiness & Product Development',
      image: '/assets/portfolio/air-suspension-manifold.jpg',
      modelUrl: MANIFOLD_MODEL_URL,
      modelName: MANIFOLD_MODEL_NAME,
      gallery: [],
      documents: [MANIFOLD_2P_DOC],
      summary:
        'The project started with the idea of developing a more accessible and customizable alternative to existing air suspension management systems. Rather than relying on off-the-shelf controllers, the goal was to engineer a complete system from the ground up, combining mechanical design, electronic hardware, and embedded software into a single integrated platform. The development covers the entire product engineering process, from system architecture and circuit design to PCB development, pneumatic component integration, firmware programming, and physical prototyping. The system is built around an ESP32-based controller, incorporating multiple pressure sensors and height sensors to monitor suspension conditions in real time. It also features a custom-designed pneumatic manifold and solenoid driver system to manage air distribution, filling, and exhaust operations. Beyond its core functionality, the project also explores product-level considerations such as hardware reliability, electrical protection, fail-safe mechanisms, wireless connectivity, manufacturing feasibility, and cost optimization.',
      challenge:
        'Pneumatic Leakage and Sealing Mechanism, Solenoid Valve Geometry and Internal Flow Path, Manufacturing Constraints and Design for Manufacturability, Pneumatic Flow Optimization, Structural Integrity and Pressure Resistance',
      solution:
        'The approach involved systematic pressure testing, dimensional inspection, and evaluation of different sealing configurations, including O-ring dimensions, groove geometry, valve seat profiles, and plunger contact surfaces. Different sealing concepts were evaluated to improve the contact between the plunger and valve seat, with the objective of minimizing internal leakage. Translating the CAD model into a CNC-machined aluminum component introduced several manufacturing constraints, sot the original geometry was adjusted to accommodate CNC tooling limitations, including modifying internal corner radii to improve manufacturing feasibility. The design process focused on maintaining structural integrity while minimizing unnecessary material and manufacturing complexity.',
      deliverables: ['CAD / Schematic', '3D Assembly Preview', 'Documentation'],
      outcome: 'High Air Pressure Control, Bluetooth Connection',
    },
  ],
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
  let alreadyMigratedV5 = false;
  let alreadyMigratedV6 = false;
  try {
    alreadyMigratedV2 = window.localStorage.getItem(MIGRATION_V2_KEY) === '1';
    alreadyMigratedV3 = window.localStorage.getItem(MIGRATION_V3_KEY) === '1';
    alreadyMigratedV4 = window.localStorage.getItem(MIGRATION_V4_KEY) === '1';
    alreadyMigratedV5 = window.localStorage.getItem(MIGRATION_V5_KEY) === '1';
    alreadyMigratedV6 = window.localStorage.getItem(MIGRATION_V6_KEY) === '1';
  } catch {
    alreadyMigratedV2 = false;
    alreadyMigratedV3 = false;
    alreadyMigratedV4 = false;
    alreadyMigratedV5 = false;
    alreadyMigratedV6 = false;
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

  if (!alreadyMigratedV5) {
    try {
      window.localStorage.setItem(MIGRATION_V5_KEY, '1');
    } catch {
      // Ignore storage errors
    }
    if (projects.length === 0) {
      return DEFAULT_PORTFOLIO;
    }
  }

  services = services.map((srv, idx) => {
    if (srv.image) return srv;
    let fallbackImage: string | undefined;
    if (/cad/i.test(srv.title)) {
      fallbackImage = DEFAULT_PORTFOLIO.services[0].image;
    } else if (/electronic|integrat/i.test(srv.title)) {
      fallbackImage = DEFAULT_PORTFOLIO.services[1].image;
    } else if (/prototyp/i.test(srv.title)) {
      fallbackImage = DEFAULT_PORTFOLIO.services[2].image;
    } else {
      fallbackImage = DEFAULT_PORTFOLIO.services[idx]?.image;
    }
    return fallbackImage ? { ...srv, image: fallbackImage } : srv;
  });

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

  if (!alreadyMigratedV6 && projects.length > 0) {
    projects = projects.map((p) => {
      if (p.modelUrl) return p;
      if (p.id === 'proj-1798482249569' || /remote/i.test(p.title)) {
        return { ...p, modelUrl: REMOTE_MODEL_URL, modelName: REMOTE_MODEL_NAME };
      }
      if (p.id === 'proj-1798478722404' || /manifold/i.test(p.title)) {
        return { ...p, modelUrl: MANIFOLD_MODEL_URL, modelName: MANIFOLD_MODEL_NAME };
      }
      return p;
    });
    try {
      window.localStorage.setItem(MIGRATION_V6_KEY, '1');
    } catch {
      // Ignore storage errors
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
