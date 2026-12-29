import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { ArrowDownRight, Camera, Image as ImageIcon, Link2, PencilLine, X } from 'lucide-react';
import { readAndCompressImage } from '../utils/imageUpload';
import { EditableText } from './EditableText';

interface HeroPhotoBannerProps {
  heroImage: string;
  roleLine: string;
  location: string;
  heroHeadline: string;
  heroLead: string;
  editing: boolean;
  locked?: boolean;
  onToggleEdit: () => void;
  onUpdateField: (
    field: 'heroImage' | 'roleLine' | 'location' | 'heroHeadline' | 'heroLead',
    value: string
  ) => void;
}

export function HeroPhotoBanner({
  heroImage,
  roleLine,
  location,
  heroHeadline,
  heroLead,
  editing,
  locked = false,
  onToggleEdit,
  onUpdateField,
}: HeroPhotoBannerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [urlOpen, setUrlOpen] = useState(false);
  const [urlInput, setUrlInput] = useState(heroImage);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    setImgFailed(false);
    setUrlInput(heroImage);
  }, [heroImage]);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      setUploadError(null);
      const dataUrl = await readAndCompressImage(file, 1920, 0.84);
      onUpdateField('heroImage', dataUrl);
      setImgFailed(false);
      setUrlOpen(false);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Could not load image.');
    }
  };

  const handleApplyUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    setUploadError(null);
    onUpdateField('heroImage', trimmed);
    setImgFailed(false);
    setUrlOpen(false);
  };

  return (
    <section className="relative w-full min-h-[82vh] bg-[#0C0D10] text-[#F7F7F5] overflow-hidden flex flex-col justify-between">
      {/* Full-bleed background photograph */}
      <div className="absolute inset-0 z-0">
        {!imgFailed && heroImage ? (
          <img
            src={heroImage}
            alt="Portfolio hero background"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-center"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#0C0D10] via-[#151821] to-[#0C0D10] text-[#A8A8A2]">
            <div className="flex flex-col items-center gap-3">
              <ImageIcon className="w-10 h-10 opacity-40" />
              <p className="text-sm">Choose a background photo using the button below.</p>
            </div>
          </div>
        )}
      </div>

      {/* Measured contrast scrims ensuring WCAG AA text contrast over any background photo */}
      <div
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-[#0C0D10]/90 via-[#0C0D10]/55 to-[#0C0D10]/20"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 z-10 bg-gradient-to-t from-[#0C0D10]/90 to-transparent"
        aria-hidden="true"
      />

      <div className="relative z-20 max-w-[1200px] w-full mx-auto px-6 md:px-10 pt-8 flex justify-end">
        {!locked && (
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="flex flex-col items-end gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#14161B]/85 hover:bg-[#1D4ED8] border border-white/20 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Change Background</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUrlOpen((prev) => !prev);
                    setUploadError(null);
                  }}
                  className="inline-flex items-center justify-center w-8 h-8 text-white bg-[#14161B]/85 hover:bg-[#1D4ED8] border border-white/20 rounded-lg transition-colors cursor-pointer"
                  aria-label="Paste background photo URL"
                  title="Paste photo URL"
                >
                  {urlOpen ? <X className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
                </button>
              </div>

              {urlOpen && (
                <div className="flex items-center gap-2 p-2.5 bg-[#14161B]/95 border border-white/15 rounded-xl w-[min(90vw,360px)]">
                  <input
                    type="url"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleApplyUrl();
                      if (e.key === 'Escape') setUrlOpen(false);
                    }}
                    placeholder="https://example.com/hero.jpg"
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
              )}

              {uploadError && (
                <p className="text-xs text-[#FCA5A5]" role="alert">
                  {uploadError}
                </p>
              )}
            </div>
          </>
        )}
      </div>

      {/* Main editorial overlay preserving user's saved Hero text */}
      <div className="relative z-20 max-w-[1200px] w-full mx-auto px-6 md:px-10 py-14 md:py-20 mt-auto">
        <div className="max-w-2xl space-y-5">
          <p className="text-sm text-[#D1D5DB]">
            <EditableText
              value={roleLine}
              onChange={(v) => onUpdateField('roleLine', v)}
              editing={editing}
              ariaLabel="Edit role"
            />
            <span className="mx-2 text-[#9CA3AF]" aria-hidden="true">·</span>
            <EditableText
              value={location}
              onChange={(v) => onUpdateField('location', v)}
              editing={editing}
              ariaLabel="Edit location"
            />
          </p>

          <EditableText
            as="h1"
            value={heroHeadline}
            onChange={(v) => onUpdateField('heroHeadline', v)}
            editing={editing}
            multiline
            ariaLabel="Edit hero headline"
            className="block font-display text-[clamp(2.4rem,4.6vw,4.25rem)] font-semibold tracking-tight leading-[1.05] text-white"
          />

          <EditableText
            as="p"
            value={heroLead}
            onChange={(v) => onUpdateField('heroLead', v)}
            editing={editing}
            multiline
            ariaLabel="Edit hero description"
            className="block text-[15px] md:text-[17px] leading-[1.65] text-[#D7DCE5] max-w-xl"
          />

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <a
              href="#karya"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>View Work</span>
              <ArrowDownRight className="w-4 h-4" />
            </a>

            {!locked && (
              <button
                type="button"
                onClick={onToggleEdit}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  editing
                    ? 'bg-white text-[#111110] border-white'
                    : 'bg-[#14161B]/80 text-[#E5E7EB] border-white/25 hover:border-white/60'
                }`}
              >
                <PencilLine className="w-4 h-4" />
                <span>{editing ? 'Done Editing' : 'Edit Page Text'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
