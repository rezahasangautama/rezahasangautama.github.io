import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Box,
  Camera,
  Check,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Film,
  Image as ImageIcon,
  Link2,
  PencilLine,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ProjectDocument, ProjectItem, ProjectMediaPatch } from '../types';
import { readAndCompressImage } from '../utils/imageUpload';
import { EditableText } from './EditableText';
import { ModelViewer3D } from './ModelViewer3D';
import { PdfPreviewModal } from './PdfPreviewModal';
import { VideoViewer } from './VideoViewer';

interface ProjectLightboxProps {
  project: ProjectItem | null;
  initialEditing?: boolean;
  locked?: boolean;
  modelUrl?: string;
  modelName?: string;
  videoUrl?: string;
  videoName?: string;
  sessionDocuments?: ProjectDocument[];
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  hasMultiple: boolean;
  onContactForProject: (projectTitle: string) => void;
  onUpdateProject: (id: string, patch: Partial<ProjectItem>) => void;
  onUpdateProjectMedia: (id: string, patch: ProjectMediaPatch) => void;
  onDeleteProject: (id: string) => void;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function isPdfDocument(doc: ProjectDocument): boolean {
  return /\.pdf(\?|#|$)/i.test(doc.name) || /\.pdf(\?|#|$)/i.test(doc.url);
}

export function ProjectLightbox({
  project,
  initialEditing = false,
  locked = false,
  modelUrl,
  modelName,
  videoUrl,
  videoName,
  sessionDocuments = [],
  onClose,
  onPrev,
  onNext,
  hasMultiple,
  onContactForProject,
  onUpdateProject,
  onUpdateProjectMedia,
  onDeleteProject,
}: ProjectLightboxProps) {
  const [editingState, setEditingState] = useState(initialEditing && !locked);
  const editing = !locked && editingState;
  const [imgFailed, setImgFailed] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Cover photo URL popover
  const [coverUrlOpen, setCoverUrlOpen] = useState(false);
  const [coverUrlInput, setCoverUrlInput] = useState('');
  const [photoError, setPhotoError] = useState<string | null>(null);

  // Gallery photo URL input
  const [galleryUrlInput, setGalleryUrlInput] = useState('');

  // 3D Model external URL editor
  const [modelUrlOpen, setModelUrlOpen] = useState(false);
  const [modelUrlInput, setModelUrlInput] = useState('');

  // Deliverable add input
  const [newDeliverable, setNewDeliverable] = useState('');

  // Document link editor & PDF preview
  const [docLinkOpen, setDocLinkOpen] = useState(false);
  const [docNameInput, setDocNameInput] = useState('');
  const [docUrlInput, setDocUrlInput] = useState('');
  const [previewDoc, setPreviewDoc] = useState<ProjectDocument | null>(null);

  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const docFileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setImgFailed(false);
    setCoverUrlInput(project?.image || '');
  }, [project?.id, project?.image]);

  useEffect(() => {
    setEditingState(initialEditing && !locked);
    setConfirmDelete(false);
    setCoverUrlOpen(false);
    setModelUrlOpen(false);
    setDocLinkOpen(false);
    setPreviewDoc(null);
    setPhotoError(null);
  }, [project?.id, initialEditing, locked]);

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (!editing) {
        if (e.key === 'ArrowLeft' && hasMultiple) onPrev();
        if (e.key === 'ArrowRight' && hasMultiple) onNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose, onPrev, onNext, hasMultiple, editing]);

  if (!project) return null;

  const gallery = Array.isArray(project.gallery) ? project.gallery : [];
  const savedDocuments = Array.isArray(project.documents) ? project.documents : [];
  const allDocuments = [...sessionDocuments, ...savedDocuments];

  const handleCoverUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      setPhotoError(null);
      const dataUrl = await readAndCompressImage(file);
      onUpdateProject(project.id, { image: dataUrl });
      setImgFailed(false);
      setCoverUrlOpen(false);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Could not load image.');
    }
  };

  const handleApplyCoverUrl = () => {
    const trimmed = coverUrlInput.trim();
    if (!trimmed) return;
    setPhotoError(null);
    onUpdateProject(project.id, { image: trimmed });
    setImgFailed(false);
    setCoverUrlOpen(false);
  };

  const handleGalleryUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;
    try {
      setPhotoError(null);
      const encoded = await Promise.all(
        files.map((file) => readAndCompressImage(file, 1100, 0.78))
      );
      onUpdateProject(project.id, { gallery: [...gallery, ...encoded] });
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Could not load gallery photo.');
    }
  };

  const handleAddGalleryUrl = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = galleryUrlInput.trim();
    if (!trimmed) return;
    onUpdateProject(project.id, { gallery: [...gallery, trimmed] });
    setGalleryUrlInput('');
  };

  const handleRemoveGalleryPhoto = (idx: number) => {
    onUpdateProject(project.id, {
      gallery: gallery.filter((_, i) => i !== idx),
    });
  };

  const handleMakeCover = (url: string, idx: number) => {
    const previousCover = project.image;
    const nextGallery = gallery.filter((_, i) => i !== idx);
    if (previousCover) nextGallery.unshift(previousCover);
    onUpdateProject(project.id, { image: url, gallery: nextGallery });
  };

  const handleApplyModelUrl = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = modelUrlInput.trim();
    if (!trimmed) return;
    const label = trimmed.split('/').pop()?.split('?')[0] || 'External 3D Model';
    onUpdateProjectMedia(project.id, { modelUrl: trimmed, modelName: label });
    setModelUrlInput('');
    setModelUrlOpen(false);
  };

  const handleAddDeliverable = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newDeliverable.trim();
    if (!trimmed) return;
    onUpdateProject(project.id, { deliverables: [...project.deliverables, trimmed] });
    setNewDeliverable('');
  };

  const handleUpdateDeliverable = (idx: number, value: string) => {
    onUpdateProject(project.id, {
      deliverables: project.deliverables.map((item, i) => (i === idx ? value : item)),
    });
  };

  const handleRemoveDeliverable = (idx: number) => {
    onUpdateProject(project.id, {
      deliverables: project.deliverables.filter((_, i) => i !== idx),
    });
  };

  const handleDocumentFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const blobUrl = URL.createObjectURL(file);
    const nextDoc: ProjectDocument = {
      id: `doc-file-${Date.now()}`,
      name: file.name,
      url: blobUrl,
      kind: 'file',
      sizeLabel: formatFileSize(file.size),
    };
    onUpdateProjectMedia(project.id, {
      sessionDocuments: [nextDoc, ...sessionDocuments],
    });
  };

  const handleAddDocumentLink = (e: FormEvent) => {
    e.preventDefault();
    const url = docUrlInput.trim();
    if (!url) return;
    const name = docNameInput.trim() || url.replace(/^https?:\/\//, '').slice(0, 42);
    const nextDoc: ProjectDocument = {
      id: `doc-link-${Date.now()}`,
      name,
      url,
      kind: 'link',
    };
    onUpdateProject(project.id, { documents: [nextDoc, ...savedDocuments] });
    setDocNameInput('');
    setDocUrlInput('');
    setDocLinkOpen(false);
  };

  const handleRemoveDocument = (doc: ProjectDocument) => {
    if (doc.url.startsWith('blob:')) {
      onUpdateProjectMedia(project.id, {
        sessionDocuments: sessionDocuments.filter((d) => d.id !== doc.id),
      });
    } else {
      onUpdateProject(project.id, {
        documents: savedDocuments.filter((d) => d.id !== doc.id),
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111110]/85 backdrop-blur-sm p-3 sm:p-6 md:p-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-[#F7F7F5] text-[#111110] rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header */}
        <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 px-5 md:px-10 py-4 bg-[#F7F7F5]/95 backdrop-blur-sm border-b border-[#E2E2DE]">
          {editing ? (
            <div className="flex flex-wrap items-center gap-2 text-xs min-w-0">
              <select
                value={project.category}
                onChange={(e) =>
                  onUpdateProject(project.id, {
                    category: e.target.value as ProjectItem['category'],
                  })
                }
                aria-label="Project category"
                className="px-2.5 py-1.5 bg-white border border-[#D4D4CE] rounded-lg text-xs font-medium text-[#111110]"
              >
                <option value="All">All</option>
                <option value="CAD Design">CAD Design</option>
                <option value="Electronics">Electronics</option>
                <option value="Integration">Integration</option>
              </select>
              <input
                type="text"
                value={project.year}
                onChange={(e) => onUpdateProject(project.id, { year: e.target.value })}
                aria-label="Project year"
                placeholder="Year"
                className="w-20 px-2.5 py-1.5 bg-white border border-[#D4D4CE] rounded-lg text-xs tabular-nums"
              />
              <input
                type="text"
                value={project.client}
                onChange={(e) => onUpdateProject(project.id, { client: e.target.value })}
                aria-label="Client name"
                placeholder="Client"
                className="w-36 px-2.5 py-1.5 bg-white border border-[#D4D4CE] rounded-lg text-xs"
              />
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs text-[#52524E] tabular-nums min-w-0">
              <span className="whitespace-nowrap">{project.category}</span>
              <span aria-hidden="true">·</span>
              <span className="whitespace-nowrap">{project.year}</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{project.client}</span>
            </div>
          )}

          <div className="flex items-center gap-2 shrink-0">
            {!locked && (
              <button
                type="button"
                onClick={() => {
                  setEditingState((prev) => !prev);
                  setConfirmDelete(false);
                }}
                className={`inline-flex items-center gap-1.5 px-3 h-9 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  editing
                    ? 'bg-[#1D4ED8] text-white hover:bg-[#1E40AF]'
                    : 'border border-[#D4D4CE] text-[#111110] hover:bg-[#EAEAE5]'
                }`}
              >
                {editing ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Done Editing</span>
                  </>
                ) : (
                  <>
                    <PencilLine className="w-3.5 h-3.5" />
                    <span>Edit Project</span>
                  </>
                )}
              </button>
            )}

            {hasMultiple && !editing && (
              <>
                <button
                  type="button"
                  onClick={onPrev}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#D4D4CE] text-[#111110] hover:bg-[#EAEAE5] transition-colors cursor-pointer"
                  aria-label="Previous project"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#D4D4CE] text-[#111110] hover:bg-[#EAEAE5] transition-colors cursor-pointer"
                  aria-label="Next project"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#111110] text-white hover:bg-[#2A2A27] transition-colors cursor-pointer"
              aria-label="Close project details"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5 md:p-10 space-y-10">
          {/* Title */}
          <div>
            <EditableText
              as="h2"
              value={project.title}
              onChange={(v) => onUpdateProject(project.id, { title: v })}
              editing={editing}
              ariaLabel="Edit project title"
              className="block font-display text-3xl md:text-4xl font-semibold tracking-tight text-[#111110]"
            />
          </div>

          {/* Primary Cover Photo & Gallery */}
          <div className="space-y-4">
            <div className="group relative w-full overflow-hidden rounded-xl bg-[#E8E8E3] aspect-[16/9]">
              {!imgFailed && project.image ? (
                <img
                  src={project.image}
                  alt={project.title}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#ECECE7] to-[#DCDCD6] text-[#52524E]">
                  <ImageIcon className="w-10 h-10 opacity-60" />
                  <span className="font-display text-lg font-medium text-[#111110]">
                    {project.title}
                  </span>
                </div>
              )}

              {!locked && (
                <>
                  <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleCoverUpload}
                    className="hidden"
                  />

                  <div
                    className={`absolute top-3 right-3 z-10 flex items-center gap-1.5 transition-opacity ${
                      editing || coverUrlOpen
                        ? 'opacity-100'
                        : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => coverInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#111110]/85 hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>Change Photo</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCoverUrlOpen((prev) => !prev);
                        setPhotoError(null);
                      }}
                      className="inline-flex items-center justify-center w-8 h-8 text-white bg-[#111110]/85 hover:bg-[#1D4ED8] rounded-lg transition-colors cursor-pointer"
                      aria-label="Paste cover photo URL"
                      title="Paste photo URL"
                    >
                      {coverUrlOpen ? <X className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  {coverUrlOpen && (
                    <div className="absolute inset-x-3 bottom-3 z-10 p-3 bg-[#111110]/95 rounded-xl border border-white/15 flex items-center gap-2">
                      <input
                        type="url"
                        value={coverUrlInput}
                        onChange={(e) => setCoverUrlInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleApplyCoverUrl();
                          if (e.key === 'Escape') setCoverUrlOpen(false);
                        }}
                        placeholder="https://example.com/photo.jpg"
                        className="flex-1 min-w-0 px-3 py-1.5 text-xs text-white bg-white/10 border border-white/15 rounded-lg placeholder:text-[#A8A8A2]"
                      />
                      <button
                        type="button"
                        onClick={handleApplyCoverUrl}
                        className="px-3 py-1.5 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg whitespace-nowrap cursor-pointer"
                      >
                        Apply
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>

            {photoError && (
              <p className="text-xs text-red-700" role="alert">
                {photoError}
              </p>
            )}

            {/* Additional Project Photos (Gallery) */}
            {(gallery.length > 0 || editing) && (
              <div className="space-y-3 pt-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-medium text-[#52524E]">
                    Additional Photos ({gallery.length})
                  </p>
                  {editing && (
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        ref={galleryInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleGalleryUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => galleryInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#111110] bg-white border border-[#D4D4CE] hover:bg-[#EAEAE5] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Photos</span>
                      </button>
                      <form onSubmit={handleAddGalleryUrl} className="flex items-center gap-1.5">
                        <input
                          type="url"
                          value={galleryUrlInput}
                          onChange={(e) => setGalleryUrlInput(e.target.value)}
                          placeholder="or paste image URL..."
                          className="w-44 sm:w-52 px-2.5 py-1.5 text-xs bg-white border border-[#D4D4CE] rounded-lg"
                        />
                        <button
                          type="submit"
                          className="px-2.5 py-1.5 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg whitespace-nowrap cursor-pointer"
                        >
                          Add
                        </button>
                      </form>
                    </div>
                  )}
                </div>

                {gallery.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {gallery.map((photoUrl, idx) => (
                      <div
                        key={`${idx}-${photoUrl.slice(0, 24)}`}
                        className="group relative aspect-[4/3] rounded-lg overflow-hidden bg-[#E8E8E3] border border-[#E2E2DE]"
                      >
                        <img
                          src={photoUrl}
                          alt={`${project.title} detail ${idx + 1}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        {editing && (
                          <div className="absolute inset-x-1.5 bottom-1.5 flex items-center justify-between gap-1">
                            <button
                              type="button"
                              onClick={() => handleMakeCover(photoUrl, idx)}
                              className="px-2 py-1 text-[11px] font-medium text-white bg-[#111110]/85 hover:bg-[#1D4ED8] rounded transition-colors whitespace-nowrap cursor-pointer"
                            >
                              Set Cover
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveGalleryPhoto(idx)}
                              className="inline-flex items-center justify-center w-6 h-6 text-white bg-[#111110]/85 hover:bg-red-700 rounded transition-colors cursor-pointer"
                              aria-label={`Remove gallery photo ${idx + 1}`}
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Dedicated Interactive 3D Model Space (Available on ALL Selected Work projects) */}
          <div className="space-y-3 pt-2 border-t border-[#E2E2DE]">
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
              <div className="flex items-center gap-2">
                <Box className="w-4 h-4 text-[#1D4ED8] shrink-0" />
                <h3 className="font-display text-lg font-semibold text-[#111110]">
                  3D Model Space
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs text-[#52524E]">
                  {locked
                    ? 'Interactive 3D view · Drag to orbit, scroll to zoom.'
                    : 'Uploaded .GLB / .GLTF files and external URLs save automatically in this browser.'}
                </p>
                {!locked && (
                  <button
                    type="button"
                    onClick={() => setModelUrlOpen((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#111110] bg-white border border-[#D4D4CE] hover:bg-[#EAEAE5] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {modelUrlOpen ? <X className="w-3 h-3" /> : <Link2 className="w-3 h-3" />}
                    <span>Paste .GLB URL</span>
                  </button>
                )}
              </div>
            </div>

            {!locked && modelUrlOpen && (
              <form onSubmit={handleApplyModelUrl} className="flex items-center gap-2">
                <input
                  type="url"
                  value={modelUrlInput}
                  onChange={(e) => setModelUrlInput(e.target.value)}
                  placeholder="https://example.com/model.glb"
                  className="flex-1 min-w-0 px-3 py-2 text-xs bg-white border border-[#D4D4CE] rounded-lg"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg whitespace-nowrap cursor-pointer"
                >
                  Load URL
                </button>
              </form>
            )}

            <ModelViewer3D
              key={project.id}
              title={project.title}
              modelUrl={modelUrl}
              modelName={modelName}
              locked={locked}
              showProceduralFallback={true}
              onModelFileSelected={(url, fileName, file) =>
                onUpdateProjectMedia(project.id, {
                  modelUrl: url,
                  modelName: fileName,
                  modelFile: file,
                })
              }
              onResetModel={() =>
                onUpdateProjectMedia(project.id, { modelUrl: undefined, modelName: undefined })
              }
              className="h-[360px] md:h-[440px]"
            />
          </div>

          {/* Metadata Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-6 border-y border-[#E2E2DE]">
            <div>
              <p className="text-xs text-[#52524E] mb-1">Client</p>
              <EditableText
                as="p"
                value={project.client}
                onChange={(v) => onUpdateProject(project.id, { client: v })}
                editing={editing}
                ariaLabel="Edit client"
                className="block text-sm font-semibold text-[#111110]"
              />
            </div>
            <div>
              <p className="text-xs text-[#52524E] mb-1">Role</p>
              <EditableText
                as="p"
                value={project.role}
                onChange={(v) => onUpdateProject(project.id, { role: v })}
                editing={editing}
                ariaLabel="Edit role"
                className="block text-sm font-semibold text-[#111110]"
              />
            </div>
            <div>
              <p className="text-xs text-[#52524E] mb-1">Key Outcome</p>
              <EditableText
                as="p"
                value={project.outcome}
                onChange={(v) => onUpdateProject(project.id, { outcome: v })}
                editing={editing}
                ariaLabel="Edit key outcome"
                className="block text-sm font-semibold text-[#1D4ED8]"
              />
            </div>
          </div>

          {/* Narrative & Sidebar */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-6">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#111110] mb-2">
                  Overview
                </h3>
                <EditableText
                  as="p"
                  value={project.summary}
                  onChange={(v) => onUpdateProject(project.id, { summary: v })}
                  editing={editing}
                  multiline
                  ariaLabel="Edit project overview"
                  className="block text-[15px] leading-relaxed text-[#3F3F3C] whitespace-pre-line"
                />
              </div>
              <div>
                <h3 className="font-display text-lg font-semibold text-[#111110] mb-2">
                  Challenge
                </h3>
                <EditableText
                  as="p"
                  value={project.challenge}
                  onChange={(v) => onUpdateProject(project.id, { challenge: v })}
                  editing={editing}
                  multiline
                  ariaLabel="Edit project challenge"
                  className="block text-[15px] leading-relaxed text-[#3F3F3C] whitespace-pre-line"
                />
              </div>
              <div>
                <h3 className="font-display text-lg font-semibold text-[#111110] mb-2">
                  Approach & Solution
                </h3>
                <EditableText
                  as="p"
                  value={project.solution}
                  onChange={(v) => onUpdateProject(project.id, { solution: v })}
                  editing={editing}
                  multiline
                  ariaLabel="Edit project solution"
                  className="block text-[15px] leading-relaxed text-[#3F3F3C] whitespace-pre-line"
                />
              </div>
            </div>

            <div className="space-y-8 md:pl-6 md:border-l md:border-[#E2E2DE]">
              {/* Deliverables */}
              <div>
                <h3 className="font-display text-lg font-semibold text-[#111110] mb-3">
                  Deliverables
                </h3>
                {editing ? (
                  <div className="space-y-2">
                    {project.deliverables.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={item}
                          onChange={(e) => handleUpdateDeliverable(idx, e.target.value)}
                          className="flex-1 min-w-0 px-2.5 py-1.5 text-xs bg-white border border-[#D4D4CE] rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveDeliverable(idx)}
                          className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-[#52524E] hover:text-red-700 hover:bg-red-50 transition-colors shrink-0 cursor-pointer"
                          aria-label={`Remove deliverable ${idx + 1}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                    <form onSubmit={handleAddDeliverable} className="flex items-center gap-1.5 pt-1">
                      <input
                        type="text"
                        value={newDeliverable}
                        onChange={(e) => setNewDeliverable(e.target.value)}
                        placeholder="Add deliverable..."
                        className="flex-1 min-w-0 px-2.5 py-1.5 text-xs bg-white border border-[#D4D4CE] rounded-lg"
                      />
                      <button
                        type="submit"
                        className="px-2.5 py-1.5 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg shrink-0 cursor-pointer"
                      >
                        Add
                      </button>
                    </form>
                  </div>
                ) : project.deliverables.length === 0 ? (
                  <p className="text-xs text-[#52524E]">No deliverables listed.</p>
                ) : (
                  <ul className="space-y-2 text-sm text-[#3F3F3C]">
                    {project.deliverables.map((item, idx) => (
                      <li key={idx} className="pb-2 border-b border-[#E2E2DE]/80 last:border-b-0">
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Documents & Attachments */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h3 className="font-display text-lg font-semibold text-[#111110]">
                    Documents
                  </h3>
                  {!locked && (
                    <div className="flex items-center gap-1">
                      <input
                        ref={docFileInputRef}
                        type="file"
                        accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.zip,.txt,.step,.stp,.iges,.igs,.stl,.dxf,.dwg,.glb,.gltf,.csv,.png,.jpg,.jpeg,model/gltf-binary,model/gltf+json,*/*"
                        onChange={handleDocumentFileUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => docFileInputRef.current?.click()}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-[#111110] bg-white border border-[#D4D4CE] hover:bg-[#EAEAE5] rounded-md whitespace-nowrap cursor-pointer"
                        title="Upload document (session preview)"
                      >
                        <Upload className="w-3 h-3" />
                        <span>File</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDocLinkOpen((prev) => !prev)}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-[#111110] bg-white border border-[#D4D4CE] hover:bg-[#EAEAE5] rounded-md whitespace-nowrap cursor-pointer"
                        title="Add document link"
                      >
                        <Link2 className="w-3 h-3" />
                        <span>Link</span>
                      </button>
                    </div>
                  )}
                </div>

                {!locked && docLinkOpen && (
                  <form
                    onSubmit={handleAddDocumentLink}
                    className="mb-3 p-2.5 bg-white border border-[#E2E2DE] rounded-lg space-y-2"
                  >
                    <input
                      type="text"
                      value={docNameInput}
                      onChange={(e) => setDocNameInput(e.target.value)}
                      placeholder="Label (e.g. Schematic PDF)"
                      className="w-full px-2.5 py-1.5 text-xs bg-[#F7F7F5] border border-[#D4D4CE] rounded-md"
                    />
                    <input
                      type="url"
                      required
                      value={docUrlInput}
                      onChange={(e) => setDocUrlInput(e.target.value)}
                      placeholder="https://drive.google.com/..."
                      className="w-full px-2.5 py-1.5 text-xs bg-[#F7F7F5] border border-[#D4D4CE] rounded-md"
                    />
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setDocLinkOpen(false)}
                        className="px-2.5 py-1 text-[11px] text-[#52524E] hover:text-[#111110] cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-2.5 py-1 text-[11px] font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md cursor-pointer"
                      >
                        Save Link
                      </button>
                    </div>
                  </form>
                )}

                {allDocuments.length === 0 ? (
                  <p className="text-xs text-[#52524E]">
                    {locked
                      ? 'No documents attached.'
                      : 'No documents attached yet. Add PDFs, datasheets, CAD files, or Drive links.'}
                  </p>
                ) : (
                  <ul className="divide-y divide-[#E2E2DE]">
                    {allDocuments.map((doc) => {
                      const canPreviewPdf = isPdfDocument(doc);
                      return (
                        <li key={doc.id} className="py-2.5 flex items-center justify-between gap-2">
                          {canPreviewPdf ? (
                            <button
                              type="button"
                              onClick={() => setPreviewDoc(doc)}
                              className="flex items-center gap-2 min-w-0 flex-1 text-left text-xs font-medium text-[#111110] hover:text-[#1D4ED8] transition-colors cursor-pointer"
                            >
                              <FileText className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                              <span className="truncate">{doc.name}</span>
                              {doc.sizeLabel && (
                                <span className="text-[11px] font-normal text-[#52524E] tabular-nums shrink-0">
                                  {doc.sizeLabel}
                                </span>
                              )}
                            </button>
                          ) : (
                            <a
                              href={doc.url}
                              target={doc.kind === 'link' ? '_blank' : undefined}
                              rel={doc.kind === 'link' ? 'noopener noreferrer' : undefined}
                              download={doc.kind === 'file' ? doc.name : undefined}
                              className="flex items-center gap-2 min-w-0 flex-1 text-xs font-medium text-[#111110] hover:text-[#1D4ED8] transition-colors"
                            >
                              {doc.kind === 'file' ? (
                                <FileText className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                              ) : (
                                <ExternalLink className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                              )}
                              <span className="truncate">{doc.name}</span>
                              {doc.sizeLabel && (
                                <span className="text-[11px] font-normal text-[#52524E] tabular-nums shrink-0">
                                  {doc.sizeLabel}
                                </span>
                              )}
                            </a>
                          )}
                          <div className="flex items-center gap-1 shrink-0">
                            {canPreviewPdf && (
                              <button
                                type="button"
                                onClick={() => setPreviewDoc(doc)}
                                className="inline-flex items-center justify-center w-6 h-6 text-[#52524E] hover:text-[#1D4ED8] rounded cursor-pointer"
                                aria-label={`Preview ${doc.name}`}
                                title="Preview PDF"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {doc.kind === 'file' && (
                              <a
                                href={doc.url}
                                download={doc.name}
                                className="inline-flex items-center justify-center w-6 h-6 text-[#52524E] hover:text-[#1D4ED8] rounded"
                                aria-label={`Download ${doc.name}`}
                                title="Download file"
                              >
                                <Download className="w-3 h-3" />
                              </a>
                            )}
                            {!locked && (
                              <button
                                type="button"
                                onClick={() => handleRemoveDocument(doc)}
                                className="inline-flex items-center justify-center w-6 h-6 text-[#52524E] hover:text-red-700 hover:bg-red-50 rounded transition-colors cursor-pointer"
                                aria-label={`Remove ${doc.name}`}
                                title="Remove attachment"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {/* External Project Link */}
              {(editing || project.liveUrl) && (
                <div>
                  <h3 className="font-display text-sm font-semibold text-[#111110] mb-2">
                    External Link
                  </h3>
                  {editing ? (
                    <input
                      type="url"
                      value={project.liveUrl || ''}
                      onChange={(e) => onUpdateProject(project.id, { liveUrl: e.target.value })}
                      placeholder="https://github.com/..."
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#D4D4CE] rounded-lg"
                    />
                  ) : (
                    project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D4ED8] hover:underline break-all"
                      >
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        <span>{project.liveUrl.replace(/^https?:\/\//, '')}</span>
                      </a>
                    )
                  )}
                </div>
              )}

              {/* Bottom Action / Delete */}
              {editing ? (
                <div className="pt-4 border-t border-[#E2E2DE]">
                  {confirmDelete ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteProject(project.id);
                          onClose();
                        }}
                        className="flex-1 py-2 px-3 text-xs font-medium text-white bg-red-700 hover:bg-red-800 rounded-lg transition-colors cursor-pointer"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="py-2 px-3 text-xs font-medium text-[#52524E] border border-[#D4D4CE] hover:bg-[#EAEAE5] rounded-lg transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium text-red-700 border border-red-200 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Project</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="pt-2">
                  <p className="text-xs text-[#52524E] mb-3">
                    Interested in building something similar for your team?
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onContactForProject(project.title);
                    }}
                    className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
                  >
                    Discuss Similar Project
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Optional Application Video — compact window at the very bottom */}
          {(videoUrl || editing) && (
            <div className="space-y-3 pt-8 border-t border-[#E2E2DE]">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Film className="w-4 h-4 text-[#1D4ED8] shrink-0" />
                  <h3 className="font-display text-lg font-semibold text-[#111110]">
                    Application Video
                  </h3>
                </div>
                {!locked && (
                  <p className="text-xs text-[#52524E]">
                    Local videos preview this session; YouTube, Vimeo, and direct URLs persist.
                  </p>
                )}
              </div>
              <div className="max-w-md">
                <VideoViewer
                  key={project.id}
                  title={project.title}
                  videoUrl={videoUrl}
                  videoName={videoName}
                  locked={locked}
                  onVideoSelected={(url, name) =>
                    onUpdateProjectMedia(project.id, { videoUrl: url, videoName: name })
                  }
                  onClearVideo={() =>
                    onUpdateProjectMedia(project.id, { videoUrl: undefined, videoName: undefined })
                  }
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <PdfPreviewModal
        url={previewDoc?.url || null}
        name={previewDoc?.name || 'Document.pdf'}
        onClose={() => setPreviewDoc(null)}
      />
    </div>
  );
}
