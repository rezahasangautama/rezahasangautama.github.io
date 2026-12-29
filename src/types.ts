export type ProjectCategory = 'All' | 'CAD Design' | 'Electronics' | 'Integration';

export interface StatItem {
  id: string;
  value: string;
  label: string;
  detail: string;
}

export interface ProjectDocument {
  id: string;
  name: string;
  url: string;
  kind: 'link' | 'file';
  sizeLabel?: string;
}

export interface ProjectMediaPatch {
  modelUrl?: string;
  modelName?: string;
  modelFile?: File;
  videoUrl?: string;
  videoName?: string;
  sessionDocuments?: ProjectDocument[];
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  year: string;
  client: string;
  role: string;
  image: string;
  gallery?: string[];
  modelUrl?: string;
  modelName?: string;
  videoUrl?: string;
  videoName?: string;
  documents?: ProjectDocument[];
  featured?: boolean;
  summary: string;
  challenge: string;
  solution: string;
  deliverables: string[];
  outcome: string;
  liveUrl?: string;
}

export interface ExperienceItem {
  id: string;
  period: string;
  role: string;
  company: string;
  description: string;
}

export interface ServiceItem {
  id: string;
  index: string;
  title: string;
  description: string;
  capabilities: string[];
  image?: string;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  company: string;
  outcome: string;
}

export interface ProfileData {
  wordmark: string;
  fullName: string;
  roleLine: string;
  location: string;
  heroHeadline: string;
  heroLead: string;
  heroImage: string;
  availabilityText: string;
  email: string;
  phone: string;
  linkedinUrl: string;
  githubUrl: string;
  instagramUrl: string;
  aboutQuote: string;
  aboutParagraph: string;
  tools: string[];
  stats: StatItem[];
  experiences: ExperienceItem[];
  services: ServiceItem[];
  testimonials: TestimonialItem[];
  projects: ProjectItem[];
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  sentAt: string;
}
