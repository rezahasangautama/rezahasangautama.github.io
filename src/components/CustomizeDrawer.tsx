import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import { Box, Camera, Download, Film, PencilLine, Plus, RotateCcw, Trash2, Upload, X } from 'lucide-react';
import { normalizeLoadedProfile } from '../data/defaultPortfolio';
import { ContactSubmission, ProfileData, ProjectItem, ProjectMediaPatch } from '../types';
import { readAndCompressImage } from '../utils/imageUpload';
import { loadAllModelRecords, StoredModelRecord } from '../utils/modelStorage';

interface CustomizeDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  profile: ProfileData;
  sessionProjectMedia?: Record<string, ProjectMediaPatch>;
  onUpdateProfile: (next: ProfileData) => void;
  onUpdateProjectMedia?: (id: string, patch: ProjectMediaPatch) => void;
  onOpenProjectEditor?: (projectId: string) => void;
  onResetProfile: () => void;
  messages: ContactSubmission[];
  onClearMessages: () => void;
}

type DrawerTab = 'profile' | 'projects' | 'messages';

const FALLBACK_IMAGES = [
  '/src/assets/images/project_fintech_dashboard_1798443486026.jpg',
  '/src/assets/images/project_architecture_site_1798443485845.jpg',
  '/src/assets/images/project_coffee_branding_1798443483620.jpg',
  '/src/assets/images/project_health_mobile_1798443487389.jpg',
  '/src/assets/images/project_design_system_1798443486330.jpg',
];

export function CustomizeDrawer({
  isOpen,
  onClose,
  profile,
  sessionProjectMedia = {},
  onUpdateProfile,
  onUpdateProjectMedia,
  onOpenProjectEditor,
  onResetProfile,
  messages,
  onClearMessages,
}: CustomizeDrawerProps) {
  const [tab, setTab] = useState<DrawerTab>('projects');
  const [draft, setDraft] = useState<ProfileData>(profile);
  const [newTitle, setNewTitle] = useState('');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [newCategory, setNewCategory] = useState<ProjectItem['category']>('CAD Design');
  const [newYear, setNewYear] = useState('2026');
  const [newClient, setNewClient] = useState('');
  const [newImage, setNewImage] = useState('');
  const [newModelUrl, setNewModelUrl] = useState('');
  const [newModelName, setNewModelName] = useState('');
  const [newModelFile, setNewModelFile] = useState<File | null>(null);
  const [newVideoUrl, setNewVideoUrl] = useState('');
  const [newVideoName, setNewVideoName] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const [savedModels, setSavedModels] = useState<StoredModelRecord[]>([]);

  const newPhotoInputRef = useRef<HTMLInputElement | null>(null);
  const newModelInputRef = useRef<HTMLInputElement | null>(null);
  const newVideoInputRef = useRef<HTMLInputElement | null>(null);
  const replacePhotoInputRef = useRef<HTMLInputElement | null>(null);
  const importJsonInputRef = useRef<HTMLInputElement | null>(null);
  const [replaceTargetId, setReplaceTargetId] = useState<string | null>(null);

  useEffect(() => {
    setDraft(profile);
  }, [profile, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    setBackupNotice(null);
    loadAllModelRecords()
      .then((records) => setSavedModels(records))
      .catch(() => setSavedModels([]));
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    onUpdateProfile(draft);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleNewPhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      setMediaError(null);
      const dataUrl = await readAndCompressImage(file);
      setNewImage(dataUrl);
    } catch (err) {
      setMediaError(err instanceof Error ? err.message : 'Failed to load photo.');
    }
  };

  const handleNewModelUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!/\.(glb|gltf)$/i.test(file.name)) {
      setMediaError('Please select a .glb or .gltf 3D model file.');
      return;
    }
    setMediaError(null);
    const blobUrl = URL.createObjectURL(file);
    setNewModelUrl(blobUrl);
    setNewModelName(file.name);
    setNewModelFile(file);
  };

  const handleNewVideoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('video/')) {
      setMediaError('Please select a valid video file (.mp4, .webm, or .mov).');
      return;
    }
    setMediaError(null);
    const blobUrl = URL.createObjectURL(file);
    setNewVideoUrl(blobUrl);
    setNewVideoName(file.name);
  };

  const handleReplacePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetId = replaceTargetId;
    e.target.value = '';
    setReplaceTargetId(null);
    if (!file || !targetId) return;
    try {
      setMediaError(null);
      const dataUrl = await readAndCompressImage(file);
      onUpdateProfile({
        ...profile,
        projects: profile.projects.map((p) =>
          p.id === targetId ? { ...p, image: dataUrl } : p
        ),
      });
    } catch (err) {
      setMediaError(err instanceof Error ? err.message : 'Failed to replace photo.');
    }
  };

  const handleAddProject = (e: FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newSubtitle.trim()) return;
    const chosenImage =
      newImage.trim() || FALLBACK_IMAGES[profile.projects.length % FALLBACK_IMAGES.length];

    const projectId = `proj-${Date.now()}`;
    const trimmedModelUrl = newModelUrl.trim();
    const trimmedVideoUrl = newVideoUrl.trim();
    const isModelBlob = trimmedModelUrl.startsWith('blob:');
    const isVideoBlob = trimmedVideoUrl.startsWith('blob:');

    const newProject: ProjectItem = {
      id: projectId,
      title: newTitle.trim(),
      subtitle: newSubtitle.trim(),
      category: newCategory,
      year: newYear.trim() || '2026',
      client: newClient.trim() || 'Independent',
      role: profile.roleLine,
      image: chosenImage,
      gallery: [],
      documents: [],
      modelUrl: trimmedModelUrl && !isModelBlob ? trimmedModelUrl : undefined,
      modelName:
        trimmedModelUrl && !isModelBlob ? newModelName || 'Custom 3D Model' : undefined,
      videoUrl: trimmedVideoUrl && !isVideoBlob ? trimmedVideoUrl : undefined,
      videoName:
        trimmedVideoUrl && !isVideoBlob ? newVideoName || 'App Demo Video' : undefined,
      summary: newSubtitle.trim(),
      challenge: 'Describe the core technical or design challenge you solved.',
      solution: 'Explain your engineering approach, tools, and validation process.',
      deliverables: ['Design Documentation', 'Prototype / Assembly', 'Testing & Validation'],
      outcome: 'Ready for the next iteration milestone.',
    };

    onUpdateProfile({
      ...profile,
      projects: [newProject, ...profile.projects],
    });

    if (isModelBlob || isVideoBlob) {
      onUpdateProjectMedia?.(projectId, {
        ...(isModelBlob
          ? {
              modelUrl: trimmedModelUrl,
              modelName: newModelName || 'Uploaded 3D Model',
              modelFile: newModelFile || undefined,
            }
          : {}),
        ...(isVideoBlob
          ? { videoUrl: trimmedVideoUrl, videoName: newVideoName || 'Uploaded App Video' }
          : {}),
      });
    }

    setNewTitle('');
    setNewSubtitle('');
    setNewClient('');
    setNewImage('');
    setNewModelUrl('');
    setNewModelName('');
    setNewModelFile(null);
    setNewVideoUrl('');
    setNewVideoName('');
    setMediaError(null);
  };

  const handleDeleteProject = (id: string) => {
    onUpdateProfile({
      ...profile,
      projects: profile.projects.filter((p) => p.id !== id),
    });
  };

  const triggerDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleExportJson = () => {
    const cleanProfile: ProfileData = {
      ...profile,
      projects: profile.projects.map((p) => {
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
    const payload = {
      exportedAt: new Date().toISOString(),
      profile: cleanProfile,
      savedModels: savedModels.map((m) => ({
        projectId: m.projectId,
        name: m.name,
        sizeBytes: m.blob.size,
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    triggerDownload(blob, 'reza-portfolio-backup.json');
    setBackupNotice('Exported reza-portfolio-backup.json');
    window.setTimeout(() => setBackupNotice(null), 3500);
  };

  const handleImportJson = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as { profile?: Partial<ProfileData> } & Partial<ProfileData>;
      const rawProfile = parsed.profile && typeof parsed.profile === 'object' ? parsed.profile : parsed;
      const normalized = normalizeLoadedProfile(rawProfile);
      onUpdateProfile(normalized);
      setBackupNotice('Portfolio data restored from JSON.');
      window.setTimeout(() => setBackupNotice(null), 3500);
    } catch {
      setBackupNotice('Invalid JSON backup file.');
    }
  };

  const handleDownloadModel = (record: StoredModelRecord) => {
    const filename = record.name || `${record.projectId}.glb`;
    triggerDownload(record.blob, filename);
    setBackupNotice(`Downloaded ${filename}`);
    window.setTimeout(() => setBackupNotice(null), 3500);
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#111110]/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Manage portfolio"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg h-full bg-[#F7F7F5] text-[#111110] shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-[#E2E2DE] flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold tracking-tight text-[#111110]">
              Manage Portfolio
            </h2>
            <p className="text-xs text-[#52524E] mt-0.5">
              Click Edit on any project to manage gallery photos, 3D model, video, documents, and details.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg hover:bg-[#EAEAE5] text-[#111110] transition-colors cursor-pointer"
            aria-label="Close panel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 pt-4">
          <div className="inline-flex items-center gap-1 p-1 bg-[#E8E8E3] rounded-lg w-full">
            {(
              [
                { key: 'projects', label: `Projects (${profile.projects.length})` },
                { key: 'profile', label: 'Profile' },
                { key: 'messages', label: `Messages (${messages.length})` },
              ] as const
            ).map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`flex-1 py-1.5 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  tab === item.key
                    ? 'bg-white text-[#111110] shadow-sm'
                    : 'text-[#52524E] hover:text-[#111110]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {tab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#52524E] mb-1.5">
                    Wordmark
                  </label>
                  <input
                    type="text"
                    value={draft.wordmark}
                    onChange={(e) => setDraft({ ...draft, wordmark: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#D4D4CE] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#52524E] mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={draft.fullName}
                    onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#D4D4CE] rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#52524E] mb-1.5">
                  Role / Title
                </label>
                <input
                  type="text"
                  value={draft.roleLine}
                  onChange={(e) => setDraft({ ...draft, roleLine: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#D4D4CE] rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#52524E] mb-1.5">
                    Location
                  </label>
                  <input
                    type="text"
                    value={draft.location}
                    onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#D4D4CE] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#52524E] mb-1.5">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    value={draft.email}
                    onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#D4D4CE] rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#52524E] mb-1.5">
                  Hero Headline
                </label>
                <textarea
                  rows={2}
                  value={draft.heroHeadline}
                  onChange={(e) => setDraft({ ...draft, heroHeadline: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#D4D4CE] rounded-lg resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#52524E] mb-1.5">
                  Hero Description
                </label>
                <textarea
                  rows={3}
                  value={draft.heroLead}
                  onChange={(e) => setDraft({ ...draft, heroLead: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#D4D4CE] rounded-lg resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#52524E] mb-1.5">
                  About Paragraph
                </label>
                <textarea
                  rows={4}
                  value={draft.aboutParagraph}
                  onChange={(e) => setDraft({ ...draft, aboutParagraph: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#D4D4CE] rounded-lg resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={onResetProfile}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#52524E] hover:text-[#111110] hover:bg-[#E8E8E3] rounded-lg transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Default</span>
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
                >
                  {savedNotice ? 'Saved' : 'Save Profile'}
                </button>
              </div>
            </form>
          )}

          {tab === 'projects' && (
            <div className="space-y-6">
              <input
                ref={replacePhotoInputRef}
                type="file"
                accept="image/*"
                onChange={handleReplacePhotoUpload}
                className="hidden"
              />

              <form onSubmit={handleAddProject} className="space-y-3 pb-6 border-b border-[#E2E2DE]">
                <h3 className="font-display text-base font-semibold text-[#111110]">
                  Add New Project
                </h3>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Project title"
                  className="w-full px-3 py-2 text-sm bg-white border border-[#D4D4CE] rounded-lg"
                />
                <input
                  type="text"
                  required
                  value={newSubtitle}
                  onChange={(e) => setNewSubtitle(e.target.value)}
                  placeholder="One-line summary"
                  className="w-full px-3 py-2 text-sm bg-white border border-[#D4D4CE] rounded-lg"
                />
                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={newCategory}
                    onChange={(e) => {
                      setNewCategory(e.target.value as ProjectItem['category']);
                      setMediaError(null);
                    }}
                    className="col-span-1 px-2.5 py-2 text-xs bg-white border border-[#D4D4CE] rounded-lg"
                  >
                    <option value="All">All</option>
                    <option value="CAD Design">CAD Design</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Integration">Integration</option>
                  </select>
                  <input
                    type="text"
                    value={newClient}
                    onChange={(e) => setNewClient(e.target.value)}
                    placeholder="Client name"
                    className="col-span-1 px-2.5 py-2 text-xs bg-white border border-[#D4D4CE] rounded-lg"
                  />
                  <input
                    type="text"
                    value={newYear}
                    onChange={(e) => setNewYear(e.target.value)}
                    placeholder="Year"
                    className="col-span-1 px-2.5 py-2 text-xs bg-white border border-[#D4D4CE] rounded-lg tabular-nums"
                  />
                </div>

                {/* Cover Photo */}
                <div className="flex items-center gap-2">
                  <input
                    ref={newPhotoInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleNewPhotoUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => newPhotoInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#111110] bg-white border border-[#D4D4CE] hover:bg-[#EAEAE5] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>{newImage ? 'Photo Ready' : 'Upload Photo'}</span>
                  </button>
                  <input
                    type="url"
                    value={newImage.startsWith('data:') ? '' : newImage}
                    onChange={(e) => setNewImage(e.target.value)}
                    placeholder="or paste image URL..."
                    className="flex-1 min-w-0 px-3 py-2 text-xs bg-white border border-[#D4D4CE] rounded-lg"
                  />
                </div>

                {/* Optional 3D Model (.GLB/.GLTF) for any project */}
                <div className="flex items-center gap-2">
                  <input
                    ref={newModelInputRef}
                    type="file"
                    accept=".glb,.gltf,model/gltf-binary,model/gltf+json,application/octet-stream,*/*"
                    onChange={handleNewModelUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => newModelInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#111110] bg-white border border-[#D4D4CE] hover:bg-[#EAEAE5] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Box className="w-3.5 h-3.5" />
                    <span>{newModelUrl ? '3D Ready' : 'Optional .GLB'}</span>
                  </button>
                  <input
                    type="url"
                    value={newModelUrl.startsWith('blob:') ? '' : newModelUrl}
                    onChange={(e) => {
                      setNewModelUrl(e.target.value);
                      setNewModelName(
                        e.target.value ? e.target.value.split('/').pop() || '3D Model' : ''
                      );
                    }}
                    placeholder="or paste .glb/.gltf URL..."
                    className="flex-1 min-w-0 px-3 py-2 text-xs bg-white border border-[#D4D4CE] rounded-lg"
                  />
                </div>

                {/* Optional Video for any project */}
                <div className="flex items-center gap-2">
                  <input
                    ref={newVideoInputRef}
                    type="file"
                    accept="video/*"
                    onChange={handleNewVideoUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => newVideoInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#111110] bg-white border border-[#D4D4CE] hover:bg-[#EAEAE5] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Film className="w-3.5 h-3.5" />
                    <span>{newVideoUrl ? 'Video Ready' : 'Optional Video'}</span>
                  </button>
                  <input
                    type="url"
                    value={newVideoUrl.startsWith('blob:') ? '' : newVideoUrl}
                    onChange={(e) => {
                      setNewVideoUrl(e.target.value);
                      setNewVideoName(
                        e.target.value
                          ? e.target.value.replace(/^https?:\/\//, '').slice(0, 36)
                          : ''
                      );
                    }}
                    placeholder="or YouTube / Vimeo / .mp4 URL..."
                    className="flex-1 min-w-0 px-3 py-2 text-xs bg-white border border-[#D4D4CE] rounded-lg"
                  />
                </div>

                <p className="text-[11px] text-[#52524E]">
                  Uploaded .GLB files save permanently in this browser. Videos preview during this session unless using a link.
                </p>

                {mediaError && (
                  <p className="text-xs text-red-700" role="alert">
                    {mediaError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add to Selected Work</span>
                </button>
              </form>

              <div className="space-y-3">
                <h3 className="font-display text-base font-semibold text-[#111110]">
                  Current Projects
                </h3>
                {profile.projects.length === 0 ? (
                  <p className="text-sm text-[#52524E]">No projects yet. Add one above.</p>
                ) : (
                  <ul className="divide-y divide-[#E2E2DE]">
                    {profile.projects.map((p) => {
                      const session = sessionProjectMedia[p.id];
                      const hasModel = Boolean(session?.modelUrl || p.modelUrl);
                      const hasVideo = Boolean(session?.videoUrl || p.videoUrl);
                      const docCount =
                        (session?.sessionDocuments?.length || 0) + (p.documents?.length || 0);

                      return (
                        <li key={p.id} className="py-3 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={p.image}
                              alt={p.title}
                              referrerPolicy="no-referrer"
                              className="w-14 h-10 rounded-md object-cover bg-[#E8E8E3] shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-[#111110] truncate">
                                {p.title}
                              </p>
                              <p className="text-xs text-[#52524E] tabular-nums">
                                {p.category} · {p.year}
                                {hasModel && (
                                  <span className="text-[#1D4ED8] font-medium"> · 3D</span>
                                )}
                                {hasVideo && (
                                  <span className="text-[#1D4ED8] font-medium"> · Video</span>
                                )}
                                {docCount > 0 && (
                                  <span>
                                    {' '}
                                    · {docCount} {docCount === 1 ? 'Doc' : 'Docs'}
                                  </span>
                                )}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {onOpenProjectEditor && (
                              <button
                                type="button"
                                onClick={() => {
                                  onClose();
                                  onOpenProjectEditor(p.id);
                                }}
                                className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-[#52524E] hover:text-[#1D4ED8] hover:bg-[#E8EEF9] transition-colors cursor-pointer"
                                aria-label={`Edit details for ${p.title}`}
                                title="Edit full project page"
                              >
                                <PencilLine className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setReplaceTargetId(p.id);
                                replacePhotoInputRef.current?.click();
                              }}
                              className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-[#52524E] hover:text-[#1D4ED8] hover:bg-[#E8EEF9] transition-colors cursor-pointer"
                              aria-label={`Replace photo for ${p.title}`}
                              title="Replace cover photo"
                            >
                              <Camera className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProject(p.id)}
                              className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-[#52524E] hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                              aria-label={`Delete ${p.title}`}
                              title="Delete project"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          )}

          {tab === 'messages' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-semibold text-[#111110]">
                  Inbox (Local)
                </h3>
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearMessages}
                    className="text-xs font-medium text-red-700 hover:underline cursor-pointer"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {messages.length === 0 ? (
                <p className="text-sm text-[#52524E] leading-relaxed">
                  No inquiries yet. Submit a test message in the Contact section below to see it saved here.
                </p>
              ) : (
                <ul className="space-y-4">
                  {messages.map((msg) => (
                    <li
                      key={msg.id}
                      className="p-4 bg-white rounded-xl border border-[#E2E2DE] space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-[#52524E]">
                        <span className="font-semibold text-[#111110]">{msg.name}</span>
                        <span className="tabular-nums">{msg.sentAt}</span>
                      </div>
                      <p className="text-xs text-[#1D4ED8]">{msg.topic} · {msg.email}</p>
                      <p className="text-sm text-[#3F3F3C] leading-relaxed">{msg.message}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Backup & Export Footer */}
        <div className="px-6 py-4 bg-white border-t border-[#E2E2DE] space-y-2.5 shrink-0">
          <input
            ref={importJsonInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportJson}
            className="hidden"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#111110]">Backup & Export</span>
            {backupNotice && (
              <span className="text-[11px] text-[#1D4ED8] font-medium truncate">
                {backupNotice}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-[#111110] hover:bg-[#2A2A27] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              onClick={() => importJsonInputRef.current?.click()}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-[#111110] bg-white border border-[#D4D4CE] hover:bg-[#EAEAE5] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Import JSON</span>
            </button>
          </div>
          {savedModels.length > 0 && (
            <div className="pt-1 space-y-1">
              <p className="text-[11px] text-[#52524E]">
                Saved 3D files in this browser:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {savedModels.map((rec) => (
                  <button
                    key={rec.projectId}
                    type="button"
                    onClick={() => handleDownloadModel(rec)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium text-[#111110] bg-[#F1F1ED] hover:bg-[#E2E2DE] rounded-md transition-colors cursor-pointer"
                  >
                    <Download className="w-3 h-3 text-[#1D4ED8]" />
                    <span className="max-w-[160px] truncate">{rec.name}</span>
                    <span className="text-[#52524E] tabular-nums">{formatBytes(rec.blob.size)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
