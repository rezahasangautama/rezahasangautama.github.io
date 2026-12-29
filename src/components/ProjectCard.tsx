import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Camera, Image as ImageIcon, Link2, Trash2, X } from 'lucide-react';
import { ProjectItem } from '../types';
import { readAndCompressImage } from '../utils/imageUpload';
import { EditableText } from './EditableText';

interface ProjectCardProps {
  project: ProjectItem;
  isWide?: boolean;
  editing?: boolean;
  locked?: boolean;
  hasModel?: boolean;
  hasVideo?: boolean;
  docCount?: number;
  onSelect: (project: ProjectItem) => void;
  onUpdateProject?: (id: string, patch: Partial<ProjectItem>) => void;
  onDeleteProject?: (id: string) => void;
}

export function ProjectCard({
  project,
  isWide = false,
  editing = false,
  locked = false,
  hasModel = false,
  hasVideo = false,
  docCount = 0,
  onSelect,
  onUpdateProject,
  onDeleteProject,
}: ProjectCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [urlEditorOpen, setUrlEditorOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [urlInput, setUrlInput] = useState(project.image);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setImgFailed(false);
    setUrlInput(project.image);
  }, [project.image]);

  const handleFilePick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      setPhotoError(null);
      const dataUrl = await readAndCompressImage(file);
      onUpdateProject?.(project.id, { image: dataUrl });
      setImgFailed(false);
      setUrlEditorOpen(false);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Failed to upload image.');
    }
  };

  const handleApplyUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    setPhotoError(null);
    onUpdateProject?.(project.id, { image: trimmed });
    setImgFailed(false);
    setUrlEditorOpen(false);
  };

  return (
    <article
      className={`group flex flex-col ${isWide ? 'lg:col-span-2' : 'lg:col-span-1'}`}
    >
      <div className="flex flex-col h-full">
        <div
          className={`relative w-full overflow-hidden rounded-2xl bg-[#E8E8E3] ${
            isWide ? 'aspect-[16/9]' : 'aspect-[4/3]'
          }`}
        >
          <button
            type="button"
            onClick={() => onSelect(project)}
            className="w-full h-full block cursor-pointer focus-visible:outline-[#1D4ED8]"
            aria-label={`View case study ${project.title}`}
          >
            {!imgFailed && project.image ? (
              <img
                src={project.image}
                alt={project.title}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-6 bg-gradient-to-br from-[#ECECE7] to-[#DCDCD6] text-[#52524E]">
                <ImageIcon className="w-8 h-8 opacity-60" />
                <span className="font-display text-lg font-medium text-[#111110] text-center">
                  {project.title}
                </span>
              </div>
            )}
          </button>

          {!locked && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFilePick}
                className="hidden"
              />

              {/* Photo editing & delete controls: always visible in Edit Mode, revealed on hover otherwise */}
              <div
                className={`absolute top-3 right-3 z-10 flex items-center gap-1.5 transition-opacity ${
                  editing || urlEditorOpen || confirmDelete
                    ? 'opacity-100'
                    : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'
                }`}
              >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#111110]/85 hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              aria-label={`Upload new photo for ${project.title}`}
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Change Photo</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setConfirmDelete(false);
                setUrlEditorOpen((prev) => !prev);
                setPhotoError(null);
              }}
              className="inline-flex items-center justify-center w-8 h-8 text-white bg-[#111110]/85 hover:bg-[#1D4ED8] rounded-lg transition-colors cursor-pointer"
              aria-label={`Paste photo URL for ${project.title}`}
              title="Paste image URL"
            >
              {urlEditorOpen ? <X className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
            </button>
            {onDeleteProject && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setUrlEditorOpen(false);
                  setConfirmDelete((prev) => !prev);
                }}
                className="inline-flex items-center justify-center w-8 h-8 text-white bg-[#111110]/85 hover:bg-red-700 rounded-lg transition-colors cursor-pointer"
                aria-label={`Delete project ${project.title}`}
                title="Delete project"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {confirmDelete && onDeleteProject && (
            <div
              className="absolute inset-x-3 bottom-3 z-20 p-3 bg-[#111110]/95 rounded-xl border border-white/15 flex items-center justify-between gap-3"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="text-xs text-[#E5E7EB] truncate">Delete this project?</span>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-2.5 py-1.5 text-xs font-medium text-[#D1D5DB] hover:text-white hover:bg-white/10 rounded-lg whitespace-nowrap cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteProject(project.id)}
                  className="px-3 py-1.5 text-xs font-medium text-white bg-red-700 hover:bg-red-800 rounded-lg whitespace-nowrap cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          )}

          {urlEditorOpen && (
            <div
              className="absolute inset-x-3 bottom-3 z-20 p-3 bg-[#111110]/95 rounded-xl border border-white/15 space-y-2"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-2">
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleApplyUrl();
                    if (e.key === 'Escape') setUrlEditorOpen(false);
                  }}
                  placeholder="https://example.com/photo.jpg"
                  className="flex-1 min-w-0 px-3 py-1.5 text-xs text-white bg-white/10 border border-white/15 rounded-lg placeholder:text-[#A8A8A2]"
                />
                <button
                  type="button"
                  onClick={handleApplyUrl}
                  className="px-3 py-1.5 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg whitespace-nowrap cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {photoError && (
                <p className="text-[11px] text-[#FCA5A5]" role="alert">
                  {photoError}
                </p>
              )}
            </div>
          )}
            </>
          )}
        </div>

        <div className="pt-4 flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#52524E] tabular-nums mb-1.5">
              <span>{project.category}</span>
              <span aria-hidden="true">·</span>
              <EditableText
                value={project.year}
                onChange={(v) => onUpdateProject?.(project.id, { year: v })}
                editing={editing}
                ariaLabel={`Edit year for ${project.title}`}
              />
              <span aria-hidden="true">·</span>
              <EditableText
                value={project.client}
                onChange={(v) => onUpdateProject?.(project.id, { client: v })}
                editing={editing}
                className="truncate"
                ariaLabel={`Edit client for ${project.title}`}
              />
              {hasModel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#1D4ED8] font-medium whitespace-nowrap">3D Model</span>
                </>
              )}
              {hasVideo && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#1D4ED8] font-medium whitespace-nowrap">Video</span>
                </>
              )}
              {docCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#52524E] font-medium whitespace-nowrap tabular-nums">
                    {docCount} {docCount === 1 ? 'Doc' : 'Docs'}
                  </span>
                </>
              )}
            </div>

            {editing ? (
              <>
                <EditableText
                  as="h3"
                  value={project.title}
                  onChange={(v) => onUpdateProject?.(project.id, { title: v })}
                  editing={editing}
                  className="block font-display text-xl md:text-[22px] font-semibold tracking-tight text-[#111110]"
                  ariaLabel="Edit project title"
                />
                <EditableText
                  as="p"
                  value={project.summary || project.subtitle}
                  onChange={(v) =>
                    onUpdateProject?.(project.id, { summary: v, subtitle: v })
                  }
                  editing={editing}
                  multiline
                  className="block mt-1.5 text-sm leading-relaxed text-[#52524E] max-w-xl"
                  ariaLabel="Edit project overview"
                />
              </>
            ) : (
              <button
                type="button"
                onClick={() => onSelect(project)}
                className="text-left w-full cursor-pointer"
              >
                <h3 className="font-display text-xl md:text-[22px] font-semibold tracking-tight text-[#111110] group-hover:text-[#1D4ED8] transition-colors">
                  {project.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#52524E] max-w-xl line-clamp-3 whitespace-pre-line">
                  {project.summary || project.subtitle}
                </p>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => onSelect(project)}
            className="mt-1 inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#D4D4CE] text-[#111110] group-hover:bg-[#1D4ED8] group-hover:border-[#1D4ED8] group-hover:text-white transition-colors shrink-0 cursor-pointer"
            aria-label={`Open case study ${project.title}`}
          >
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
