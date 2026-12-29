import { useEffect, useMemo, useState } from 'react';
import { Check, Download, Lock, Plus, Unlock } from 'lucide-react';
import { ContactSection } from './components/ContactSection';
import { CustomizeDrawer } from './components/CustomizeDrawer';
import { EditableText } from './components/EditableText';
import { Header } from './components/Header';
import { HeroPhotoBanner } from './components/HeroPhotoBanner';
import { ProjectCard } from './components/ProjectCard';
import { ProjectLightbox } from './components/ProjectLightbox';
import {
  DEFAULT_PORTFOLIO,
  MESSAGES_STORAGE_KEY,
  PORTFOLIO_STORAGE_KEY,
  normalizeLoadedProfile,
} from './data/defaultPortfolio';
import {
  ContactSubmission,
  ExperienceItem,
  ProfileData,
  ProjectCategory,
  ProjectItem,
  ProjectMediaPatch,
  ServiceItem,
} from './types';
import { deleteModelBlob, loadAllModelBlobs, saveModelBlob } from './utils/modelStorage';

const CATEGORIES: ProjectCategory[] = ['All', 'CAD Design', 'Electronics', 'Integration'];

const MARQUEE_ITEMS = [
  'airsus 3d',
  'cad design',
  'electronics',
  'integration',
  'prototyping',
  'selected works',
];

function loadStoredProfile(): ProfileData {
  try {
    const raw = window.localStorage.getItem(PORTFOLIO_STORAGE_KEY);
    if (!raw) return DEFAULT_PORTFOLIO;
    const parsed = JSON.parse(raw) as Partial<ProfileData>;
    return normalizeLoadedProfile(parsed);
  } catch {
    return DEFAULT_PORTFOLIO;
  }
}

function loadStoredMessages(): ContactSubmission[] {
  try {
    const raw = window.localStorage.getItem(MESSAGES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function parseBulletPoints(text: string): { isBulleted: boolean; items: string[] } {
  const trimmed = text.trim();
  if (!trimmed) return { isBulleted: false, items: [] };

  const hasBulletMarker =
    /[•●◦▪‣·]/.test(trimmed) ||
    /^\s*[.\-–—*]\s*/.test(trimmed) ||
    /\s\.\s*\S/.test(trimmed) ||
    /\n/.test(trimmed);

  if (!hasBulletMarker) {
    return { isBulleted: false, items: [trimmed] };
  }

  const rawParts = trimmed
    .split(/\n+|[•●◦▪‣·]|(?:^|\s)\.(?=\s*\S)/)
    .map((part) => part.replace(/^\s*[-–—*]\s*/, '').trim())
    .filter(Boolean);

  if (rawParts.length <= 1 && !/^\s*[•●◦▪‣·.\-–—*]/.test(trimmed)) {
    return { isBulleted: false, items: [trimmed] };
  }

  return { isBulleted: true, items: rawParts };
}

function stripBlobMedia(data: ProfileData): ProfileData {
  return {
    ...data,
    projects: data.projects.map((p) => {
      const next = { ...p };
      if (next.modelUrl?.startsWith('blob:')) {
        delete next.modelUrl;
        delete next.modelName;
      }
      if (next.videoUrl?.startsWith('blob:')) {
        delete next.videoUrl;
        delete next.videoName;
      }
      if (Array.isArray(next.documents)) {
        next.documents = next.documents.filter((d) => d.url && !d.url.startsWith('blob:'));
      }
      return next;
    }),
  };
}

const LOCK_STORAGE_KEY = 'reza_portfolio_lock_v1';

function loadStoredLockState(): boolean {
  try {
    const raw = window.localStorage.getItem(LOCK_STORAGE_KEY);
    if (raw === null) return true; // Locked by default to prevent accidental edits
    return raw === '1';
  } catch {
    return true;
  }
}

export default function App() {
  const [profile, setProfile] = useState<ProfileData>(() => loadStoredProfile());
  const [messages, setMessages] = useState<ContactSubmission[]>(() => loadStoredMessages());
  const [isLocked, setIsLocked] = useState<boolean>(() => loadStoredLockState());
  const [confirmUnlock, setConfirmUnlock] = useState(false);
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [openProjectInEditMode, setOpenProjectInEditMode] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingText, setEditingText] = useState(false);
  const [prefillTopic, setPrefillTopic] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(LOCK_STORAGE_KEY, isLocked ? '1' : '0');
    } catch {
      // Ignore storage errors
    }
    if (isLocked) {
      setEditingText(false);
      setDrawerOpen(false);
      setOpenProjectInEditMode(false);
    }
  }, [isLocked]);

  // Session media map hydrated from IndexedDB for persistent local .GLB/.GLTF models
  const [sessionProjectMedia, setSessionProjectMedia] = useState<
    Record<string, ProjectMediaPatch>
  >({});

  useEffect(() => {
    let cancelled = false;
    loadAllModelBlobs()
      .then((storedModels) => {
        if (cancelled) {
          Object.values(storedModels).forEach((entry) => URL.revokeObjectURL(entry.url));
          return;
        }
        if (Object.keys(storedModels).length === 0) return;
        setSessionProjectMedia((prev) => {
          const next = { ...prev };
          for (const [projectId, entry] of Object.entries(storedModels)) {
            next[projectId] = {
              ...(next[projectId] || {}),
              modelUrl: next[projectId]?.modelUrl || entry.url,
              modelName: next[projectId]?.modelName || entry.name,
            };
          }
          return next;
        });
      })
      .catch(() => {
        // Ignore IndexedDB unavailable errors
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(stripBlobMedia(profile)));
    } catch {
      // Ignore storage quota errors
    }
  }, [profile]);

  useEffect(() => {
    try {
      window.localStorage.setItem(MESSAGES_STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Ignore storage quota errors
    }
  }, [messages]);

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'All') return profile.projects;
    return profile.projects.filter(
      (item) => item.category === 'All' || item.category === activeCategory
    );
  }, [activeCategory, profile.projects]);

  const selectedIndex = useMemo(() => {
    if (!selectedProjectId) return -1;
    return filteredProjects.findIndex((p) => p.id === selectedProjectId);
  }, [selectedProjectId, filteredProjects]);

  const selectedProject: ProjectItem | null =
    selectedIndex >= 0 ? filteredProjects[selectedIndex] : null;

  const updateField = <K extends keyof ProfileData>(field: K, value: ProfileData[K]) => {
    if (isLocked) return;
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  const updateProject = (id: string, patch: Partial<ProjectItem>) => {
    if (isLocked) return;
    setProfile((prev) => ({
      ...prev,
      projects: prev.projects.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const deleteProject = (id: string) => {
    if (isLocked) return;
    setProfile((prev) => ({
      ...prev,
      projects: prev.projects.filter((item) => item.id !== id),
    }));
    setSessionProjectMedia((prev) => {
      if (!(id in prev)) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
    deleteModelBlob(id).catch(() => {
      // Ignore cleanup errors
    });
  };

  const updateProjectMedia = (id: string, patch: ProjectMediaPatch) => {
    if (isLocked) return;
    const isModelBlob = patch.modelUrl?.startsWith('blob:');
    const isVideoBlob = patch.videoUrl?.startsWith('blob:');

    // Persist uploaded .GLB/.GLTF binary bytes in IndexedDB so they survive reloads
    if (patch.modelFile) {
      saveModelBlob(id, patch.modelName || patch.modelFile.name, patch.modelFile).catch(() => {
        // Ignore quota / private-mode storage errors
      });
    } else if ('modelUrl' in patch && !isModelBlob) {
      // Clear IndexedDB binary when user resets to demo or switches to an external URL
      deleteModelBlob(id).catch(() => {
        // Ignore cleanup errors
      });
    }

    // Keep blob URLs and uploaded documents in state; persist external URLs in profile
    setSessionProjectMedia((prev) => {
      const current = { ...(prev[id] || {}) };
      if ('modelUrl' in patch) {
        if (isModelBlob && patch.modelUrl) {
          current.modelUrl = patch.modelUrl;
          current.modelName = patch.modelName;
        } else {
          delete current.modelUrl;
          delete current.modelName;
        }
      }
      if ('videoUrl' in patch) {
        if (isVideoBlob && patch.videoUrl) {
          current.videoUrl = patch.videoUrl;
          current.videoName = patch.videoName;
        } else {
          delete current.videoUrl;
          delete current.videoName;
        }
      }
      if ('sessionDocuments' in patch) {
        current.sessionDocuments = patch.sessionDocuments;
      }
      return { ...prev, [id]: current };
    });

    const persistPatch: Partial<ProjectItem> = {};
    if ('modelUrl' in patch && !isModelBlob) {
      persistPatch.modelUrl = patch.modelUrl;
      persistPatch.modelName = patch.modelName;
    }
    if ('videoUrl' in patch && !isVideoBlob) {
      persistPatch.videoUrl = patch.videoUrl;
      persistPatch.videoName = patch.videoName;
    }
    if (Object.keys(persistPatch).length > 0) {
      updateProject(id, persistPatch);
    }
  };

  const resolveProjectMedia = (project: ProjectItem | null): ProjectMediaPatch => {
    if (!project) return {};
    const session = sessionProjectMedia[project.id];
    return {
      modelUrl: session?.modelUrl || project.modelUrl,
      modelName: session?.modelName || project.modelName,
      videoUrl: session?.videoUrl || project.videoUrl,
      videoName: session?.videoName || project.videoName,
      sessionDocuments: session?.sessionDocuments || [],
    };
  };

  const updateExperience = (id: string, patch: Partial<ExperienceItem>) => {
    if (isLocked) return;
    setProfile((prev) => ({
      ...prev,
      experiences: prev.experiences.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));
  };

  const updateService = (id: string, patch: Partial<ServiceItem>) => {
    if (isLocked) return;
    setProfile((prev) => ({
      ...prev,
      services: prev.services.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const scrollToContact = (topic?: string) => {
    if (topic) setPrefillTopic(topic);
    const el = document.getElementById('contact');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmitMessage = (payload: Omit<ContactSubmission, 'id' | 'sentAt'>) => {
    const now = new Date();
    const formatted = now.toLocaleDateString('en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const entry: ContactSubmission = {
      id: `msg-${Date.now()}`,
      ...payload,
      sentAt: formatted,
    };
    setMessages((prev) => [entry, ...prev]);
  };

  const handleResetProfile = () => {
    setProfile(DEFAULT_PORTFOLIO);
    setActiveCategory('All');
    try {
      window.localStorage.removeItem(PORTFOLIO_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  return (
    <div id="top" className="min-h-screen bg-[#F7F7F5] text-[#111110]">
      <Header
        wordmark={profile.wordmark}
        onContactClick={() => scrollToContact()}
      />

      <main>
        {/* Full-bleed Photo Hero Banner with editable background photo and text */}
        <HeroPhotoBanner
          heroImage={profile.heroImage}
          roleLine={profile.roleLine}
          location={profile.location}
          heroHeadline={profile.heroHeadline}
          heroLead={profile.heroLead}
          editing={editingText && !isLocked}
          locked={isLocked}
          onToggleEdit={() => {
            if (!isLocked) setEditingText((prev) => !prev);
          }}
          onUpdateField={(field, value) => updateField(field, value)}
        />

        {/* Subtle Editorial Marquee Divider */}
        <div
          className="marquee-wrapper border-y border-[#E2E2DE] py-3.5 overflow-hidden select-none bg-[#F1F1ED]"
          aria-hidden="true"
        >
          <div className="marquee-track text-sm font-serif italic text-[#52524E]">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map(
              (item, idx) => (
                <span key={idx} className="inline-flex items-center whitespace-nowrap">
                  <span>{item}</span>
                  <span className="mx-6 text-[#A3A39C]">·</span>
                </span>
              )
            )}
          </div>
        </div>

        {/* Selected Work (Dynamic Bento Grid with Direct Photo Editing) */}
        <section id="work" className="max-w-[1200px] mx-auto px-6 md:px-10 py-20 md:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 md:mb-12">
            <div className="space-y-2 max-w-xl">
              <p className="text-sm text-[#52524E]">Project Archive (2024–2026)</p>
              <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-[#111110]">
                Selected Work
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div
                className="inline-flex items-center gap-1 p-1 bg-[#E8E8E3] rounded-lg overflow-x-auto max-w-full"
                role="tablist"
                aria-label="Filter projects by category"
              >
                {CATEGORIES.map((category) => {
                  const isActive = activeCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveCategory(category)}
                      className={`px-3.5 py-1.5 text-xs md:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-white text-[#111110] shadow-sm'
                          : 'text-[#52524E] hover:text-[#111110]'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>

              {!isLocked && (
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs md:text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Project</span>
                </button>
              )}
            </div>
          </div>

          {filteredProjects.length === 0 ? (
            <div className="py-16 px-6 text-center border border-[#E2E2DE] rounded-2xl bg-white space-y-4">
              <p className="text-sm text-[#52524E]">
                {activeCategory === 'All'
                  ? 'No projects published yet.'
                  : `No projects in the ${activeCategory} category yet.`}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                {!isLocked && (
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(true)}
                    className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
                  >
                    Add Project
                  </button>
                )}
                {activeCategory !== 'All' && (
                  <button
                    type="button"
                    onClick={() => setActiveCategory('All')}
                    className="px-4 py-2 text-sm font-medium text-[#111110] border border-[#D4D4CE] hover:bg-[#F1F1ED] rounded-lg transition-colors cursor-pointer"
                  >
                    Show All
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-x-8 gap-y-12">
              {filteredProjects.map((project) => {
                const resolved = resolveProjectMedia(project);
                const docCount =
                  (resolved.sessionDocuments?.length || 0) + (project.documents?.length || 0);
                return (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    isWide={false}
                    editing={editingText && !isLocked}
                    locked={isLocked}
                    hasModel={Boolean(resolved.modelUrl)}
                    hasVideo={Boolean(resolved.videoUrl)}
                    docCount={docCount}
                    onSelect={(item) => {
                      setOpenProjectInEditMode(false);
                      setSelectedProjectId(item.id);
                    }}
                    onUpdateProject={updateProject}
                    onDeleteProject={deleteProject}
                  />
                );
              })}
            </div>
          )}
        </section>

        {/* About & Experience — refined typographic hierarchy while preserving user text */}
        <section id="about" className="border-t border-[#E2E2DE] bg-white">
          <div className="max-w-[1200px] mx-auto px-6 md:px-10 py-24 md:py-28">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 items-start">
              {/* Left Narrative Column */}
              <div className="lg:col-span-5 flex flex-col gap-8">
                <div className="space-y-2">
                  <p className="text-xs font-medium tracking-wide text-[#52524E]">
                    About ·{' '}
                    <EditableText
                      value={profile.fullName}
                      onChange={(v) => updateField('fullName', v)}
                      editing={editingText}
                      className="text-[#111110]"
                      ariaLabel="Edit full name"
                    />
                  </p>
                  <div className="h-px w-12 bg-[#1D4ED8]" aria-hidden="true" />
                </div>

                <blockquote className="font-serif italic text-[23px] md:text-[26px] leading-[1.42] tracking-[-0.01em] text-[#111110] max-w-[34ch]">
                  “
                  <EditableText
                    value={profile.aboutQuote}
                    onChange={(v) => updateField('aboutQuote', v)}
                    editing={editingText}
                    multiline
                    ariaLabel="Edit about quote"
                  />
                  ”
                </blockquote>

                <EditableText
                  as="p"
                  value={profile.aboutParagraph}
                  onChange={(v) => updateField('aboutParagraph', v)}
                  editing={editingText}
                  multiline
                  className="block text-[15px] leading-[1.78] text-[#52524E] max-w-[52ch]"
                  ariaLabel="Edit about paragraph"
                />

                <div className="pt-6 border-t border-[#E2E2DE] space-y-2.5">
                  <p className="text-xs font-medium text-[#52524E]">Core Tools & Stack</p>
                  <EditableText
                    as="p"
                    value={profile.tools.join(' · ')}
                    onChange={(v) =>
                      updateField(
                        'tools',
                        v
                          .split('·')
                          .map((t) => t.trim())
                          .filter(Boolean)
                      )
                    }
                    editing={editingText}
                    className="block text-sm font-medium leading-[1.7] text-[#111110]"
                    ariaLabel="Edit core tools and stack"
                  />
                </div>
              </div>

              {/* Right Experience Timeline */}
              <div className="lg:col-span-7 lg:pl-6">
                <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#111110]">
                  <h2 className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-[#111110]">
                    Experience
                  </h2>
                  <a
                    href="/assets/aistudio/Reza_Hasan_Gautama-resume__1__86abb082.pdf"
                    download="Reza_Hasan_Gautama_Resume.pdf"
                    className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download my resume</span>
                  </a>
                </div>

                <div className="divide-y divide-[#E2E2DE]">
                  {profile.experiences.map((exp) => (
                    <div
                      key={exp.id}
                      className="py-7 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-8 items-baseline"
                    >
                      <div className="sm:col-span-4 text-xs md:text-sm font-medium text-[#52524E] tabular-nums">
                        <EditableText
                          value={exp.period}
                          onChange={(v) => updateExperience(exp.id, { period: v })}
                          editing={editingText}
                          ariaLabel={`Edit period for ${exp.company}`}
                        />
                      </div>
                      <div className="sm:col-span-8 space-y-2">
                        <div className="space-y-0.5">
                          <EditableText
                            as="h3"
                            value={exp.role}
                            onChange={(v) => updateExperience(exp.id, { role: v })}
                            editing={editingText}
                            className="block font-display text-lg font-semibold tracking-tight leading-snug text-[#111110]"
                            ariaLabel={`Edit role at ${exp.company}`}
                          />
                          <EditableText
                            as="p"
                            value={exp.company}
                            onChange={(v) => updateExperience(exp.id, { company: v })}
                            editing={editingText}
                            className="block text-sm font-medium text-[#1D4ED8]"
                            ariaLabel="Edit company name"
                          />
                        </div>
                        {editingText ? (
                          <EditableText
                            as="p"
                            value={exp.description}
                            onChange={(v) => updateExperience(exp.id, { description: v })}
                            editing={editingText}
                            multiline
                            className="block text-[14.5px] leading-[1.72] text-[#52524E] max-w-[54ch]"
                            ariaLabel={`Edit description for ${exp.company}`}
                          />
                        ) : (() => {
                          const { isBulleted, items } = parseBulletPoints(exp.description);
                          if (!isBulleted) {
                            return (
                              <p className="block text-[14.5px] leading-[1.72] text-[#52524E] max-w-[54ch] whitespace-pre-line">
                                {exp.description}
                              </p>
                            );
                          }
                          return (
                            <ul className="space-y-2 text-[14.5px] leading-[1.68] text-[#52524E] max-w-[54ch] pt-0.5">
                              {items.map((point, idx) => (
                                <li key={idx} className="flex items-start gap-2.5">
                                  <span
                                    aria-hidden="true"
                                    className="text-[#111110] shrink-0 select-none leading-[1.68]"
                                  >
                                    •
                                  </span>
                                  <span>{point}</span>
                                </li>
                              ))}
                            </ul>
                          );
                        })()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Services aligned with 3D Airsus & Product Engineering */}
        <section id="services" className="border-t border-[#E2E2DE]">
          <div className="max-w-[1200px] mx-auto px-6 md:px-10 py-20 md:py-24">
            <div className="max-w-xl space-y-2 mb-12 md:mb-14">
              <p className="text-sm text-[#52524E]">Capabilities</p>
              <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-[#111110]">
                How I Can Help
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12">
              {profile.services.map((service) => {
                const isPcbLayout =
                  /electronic|integrat/i.test(service.title) ||
                  Boolean(service.image?.includes('image_f42c5813'));
                return (
                  <div
                    key={service.id}
                    className="pt-6 border-t border-[#111110]/20 flex flex-col justify-between gap-6"
                  >
                    <div className="space-y-3">
                      <h3 className="font-display text-xl font-semibold tracking-tight text-[#111110]">
                        <span className="text-[#1D4ED8] tabular-nums mr-2">{service.index}</span>
                        <EditableText
                          value={service.title}
                          onChange={(v) => updateService(service.id, { title: v })}
                          editing={editingText}
                          ariaLabel={`Edit service ${service.title}`}
                        />
                      </h3>
                      <EditableText
                        as="p"
                        value={service.description}
                        onChange={(v) => updateService(service.id, { description: v })}
                        editing={editingText}
                        multiline
                        className="block text-[15px] leading-relaxed text-[#52524E]"
                        ariaLabel={`Edit description for ${service.title}`}
                      />
                    </div>

                    <div className="space-y-4">
                      <EditableText
                        as="p"
                        value={service.capabilities.join(' · ')}
                        onChange={(v) =>
                          updateService(service.id, {
                            capabilities: v
                              .split('·')
                              .map((c) => c.trim())
                              .filter(Boolean),
                          })
                        }
                        editing={editingText}
                        className="block text-xs leading-relaxed text-[#52524E]"
                        ariaLabel={`Edit capabilities for ${service.title}`}
                      />

                      {service.image && (
                        <div
                          className={`aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#E2E2DE] ${
                            isPcbLayout ? 'bg-[#041825]' : 'bg-[#EAEAE5]'
                          }`}
                        >
                          <img
                            src={service.image}
                            alt={service.title}
                            className={`w-full h-full ${
                              isPcbLayout ? 'object-contain' : 'object-cover object-center'
                            }`}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Contact Band */}
        <ContactSection
          profile={profile}
          prefillTopic={prefillTopic}
          editing={editingText}
          onUpdateField={(field, value) => updateField(field, value)}
          onSubmitMessage={handleSubmitMessage}
        />
      </main>

      <footer className="bg-[#111110] text-[#A8A8A2] border-t border-white/10">
        <div className="max-w-[1200px] mx-auto px-6 md:px-10 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
          <p className="tabular-nums">
            © 2026 {profile.fullName}. Crafted for clarity and performance.
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <a href="#work" className="hover:text-white transition-colors">
              Work
            </a>
            <a href="#about" className="hover:text-white transition-colors">
              About
            </a>
            <a href="#services" className="hover:text-white transition-colors">
              Services
            </a>
            {isLocked ? (
              confirmUnlock ? (
                <div className="inline-flex items-center gap-2 text-xs">
                  <span className="text-[#D4D4CE]">Unlock editing?</span>
                  <button
                    type="button"
                    onClick={() => {
                      setIsLocked(false);
                      setConfirmUnlock(false);
                    }}
                    className="text-white font-medium underline underline-offset-4 hover:text-[#93C5FD] cursor-pointer"
                  >
                    Unlock
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmUnlock(false)}
                    className="text-[#A8A8A2] hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmUnlock(true)}
                  className="inline-flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
                  title="Portfolio is locked to prevent accidental edits"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Locked</span>
                </button>
              )
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setEditingText((prev) => !prev)}
                  className="hover:text-white transition-colors underline underline-offset-4 cursor-pointer"
                >
                  {editingText ? 'Done Editing' : 'Edit Page Text'}
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  className="hover:text-white transition-colors underline underline-offset-4 cursor-pointer"
                >
                  Manage Portfolio
                </button>
                <button
                  type="button"
                  onClick={() => setIsLocked(true)}
                  className="inline-flex items-center gap-1.5 text-white font-medium hover:text-[#93C5FD] transition-colors cursor-pointer"
                >
                  <Unlock className="w-3.5 h-3.5" />
                  <span>Lock Portfolio</span>
                </button>
              </>
            )}
          </div>
        </div>
      </footer>

      {editingText && !isLocked && (
        <div className="no-print fixed bottom-5 right-5 z-40 flex items-center gap-3 px-4 py-2.5 bg-[#111110] text-white border border-white/20 rounded-xl shadow-xl">
          <span className="text-xs text-[#D4D4CE]">
            Edit mode active — click any text or photo to update
          </span>
          <button
            type="button"
            onClick={() => setEditingText(false)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#1D4ED8] hover:bg-[#1E40AF] text-white rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Done</span>
          </button>
        </div>
      )}

      <ProjectLightbox
        project={selectedProject}
        initialEditing={openProjectInEditMode && !isLocked}
        locked={isLocked}
        modelUrl={resolveProjectMedia(selectedProject).modelUrl}
        modelName={resolveProjectMedia(selectedProject).modelName}
        videoUrl={resolveProjectMedia(selectedProject).videoUrl}
        videoName={resolveProjectMedia(selectedProject).videoName}
        sessionDocuments={resolveProjectMedia(selectedProject).sessionDocuments}
        onClose={() => {
          setSelectedProjectId(null);
          setOpenProjectInEditMode(false);
        }}
        hasMultiple={filteredProjects.length > 1}
        onPrev={() => {
          if (filteredProjects.length === 0) return;
          const prevIdx =
            selectedIndex <= 0 ? filteredProjects.length - 1 : selectedIndex - 1;
          setOpenProjectInEditMode(false);
          setSelectedProjectId(filteredProjects[prevIdx].id);
        }}
        onNext={() => {
          if (filteredProjects.length === 0) return;
          const nextIdx = (selectedIndex + 1) % filteredProjects.length;
          setOpenProjectInEditMode(false);
          setSelectedProjectId(filteredProjects[nextIdx].id);
        }}
        onContactForProject={(title) => scrollToContact(`Similar project inquiry: ${title}`)}
        onUpdateProject={updateProject}
        onUpdateProjectMedia={updateProjectMedia}
        onDeleteProject={deleteProject}
      />

      {!isLocked && (
        <CustomizeDrawer
          isOpen={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          profile={profile}
          sessionProjectMedia={sessionProjectMedia}
          onUpdateProfile={(next) => {
            if (!isLocked) setProfile(next);
          }}
          onUpdateProjectMedia={updateProjectMedia}
          onOpenProjectEditor={(projectId) => {
            setActiveCategory('All');
            setOpenProjectInEditMode(true);
            setSelectedProjectId(projectId);
          }}
          onResetProfile={() => {
            if (!isLocked) handleResetProfile();
          }}
          messages={messages}
          onClearMessages={() => setMessages([])}
        />
      )}
    </div>
  );
}
