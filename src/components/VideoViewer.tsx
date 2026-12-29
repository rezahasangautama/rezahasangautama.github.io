import { ChangeEvent, useRef, useState } from 'react';
import { Film, Link2, Upload, X } from 'lucide-react';

interface VideoViewerProps {
  title: string;
  videoUrl?: string;
  videoName?: string;
  locked?: boolean;
  onVideoSelected?: (url: string, name: string) => void;
  onClearVideo?: () => void;
}

function getEmbedUrl(url: string): string | null {
  try {
    const trimmed = url.trim();
    const ytMatch =
      trimmed.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{6,})/) ||
      trimmed.match(/youtube\.com\/shorts\/([A-Za-z0-9_-]{6,})/);
    if (ytMatch) {
      return `https://www.youtube.com/embed/${ytMatch[1]}`;
    }

    const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (vimeoMatch) {
      return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
    }
    return null;
  } catch {
    return null;
  }
}

export function VideoViewer({
  title,
  videoUrl,
  videoName,
  locked = false,
  onVideoSelected,
  onClearVideo,
}: VideoViewerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [urlOpen, setUrlOpen] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const embedUrl = videoUrl ? getEmbedUrl(videoUrl) : null;

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('video/')) {
      setError('Please select a valid video file (.mp4, .webm, or .mov).');
      return;
    }
    setError(null);
    const blobUrl = URL.createObjectURL(file);
    onVideoSelected?.(blobUrl, file.name);
  };

  const handleApplyUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    setError(null);
    onVideoSelected?.(trimmed, trimmed.replace(/^https?:\/\//, '').slice(0, 42));
    setUrlInput('');
    setUrlOpen(false);
  };

  return (
    <div className="rounded-2xl overflow-hidden bg-[#101216] border border-[#23262F] flex flex-col">
      <div className="relative w-full aspect-[16/9] bg-[#0C0D10] flex items-center justify-center">
        {videoUrl ? (
          embedUrl ? (
            <iframe
              src={embedUrl}
              title={`Application video for ${title}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full border-0"
            />
          ) : (
            <video
              src={videoUrl}
              controls
              playsInline
              className="w-full h-full object-contain bg-black"
            />
          )
        ) : (
          <div className="px-6 text-center space-y-3 max-w-md">
            <Film className="w-9 h-9 mx-auto text-[#6B7280]" />
            <div className="space-y-1">
              <p className="font-display text-lg font-medium text-white">
                App Demo Video
              </p>
              <p className="text-xs leading-relaxed text-[#A8A8A2]">
                Upload an .MP4 / .WebM recording of your Airsus application or paste a YouTube / Vimeo link below.
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="px-3.5 py-2.5 bg-[#14161B] border-t border-white/10 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 text-xs text-[#C8CDD8] min-w-0">
          <span className="truncate max-w-[170px]">
            {videoName ? `Video · ${videoName}` : `Integration Video · ${title}`}
          </span>
          {videoUrl && onClearVideo && !locked && (
            <button
              type="button"
              onClick={onClearVideo}
              className="text-[#93C5FD] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Remove
            </button>
          )}
        </div>

        {!locked && (
          <div className="flex items-center gap-2 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Video</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setUrlOpen((prev) => !prev);
                setError(null);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#E5E7EB] border border-white/15 hover:bg-white/10 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              {urlOpen ? <X className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
              <span>Paste URL</span>
            </button>
          </div>
        )}
      </div>

      {!locked && urlOpen && (
        <div className="px-4 py-3 bg-[#101216] border-t border-white/10 flex items-center gap-2">
          <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleApplyUrl();
              if (e.key === 'Escape') setUrlOpen(false);
            }}
            placeholder="https://youtube.com/watch?v=... or direct .mp4 URL"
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

      {error && (
        <p className="px-4 py-2 text-xs text-[#FCA5A5] bg-[#1A1315] border-t border-red-500/20" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
