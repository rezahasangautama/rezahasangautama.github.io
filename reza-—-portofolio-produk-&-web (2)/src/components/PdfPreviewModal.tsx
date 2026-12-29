import { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface PdfPreviewModalProps {
  url: string | null;
  name: string;
  onClose: () => void;
}

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.25;

export function PdfPreviewModal({ url, name, onClose }: PdfPreviewModalProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pdfDocRef = useRef<pdfjsLib.PDFDocumentProxy | null>(null);

  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [loading, setLoading] = useState(false);
  const [rendering, setRendering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [containerWidth, setContainerWidth] = useState(840);

  useEffect(() => {
    if (!url) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [url, onClose]);

  useEffect(() => {
    if (!url) return;

    const measure = () => {
      if (scrollContainerRef.current) {
        const available = scrollContainerRef.current.clientWidth - 48;
        if (available > 200) setContainerWidth(available);
      }
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [url]);

  useEffect(() => {
    if (!url) {
      pdfDocRef.current = null;
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);
    setNumPages(0);
    setPageNumber(1);
    setZoom(1);

    const loadingTask = pdfjsLib.getDocument({ url });

    loadingTask.promise
      .then((doc) => {
        if (cancelled) return;
        pdfDocRef.current = doc;
        setNumPages(doc.numPages);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error('PDF preview failed:', err);
        setError('Could not render preview in this browser. You can open or download the PDF directly.');
        setLoading(false);
      });

    return () => {
      cancelled = true;
      pdfDocRef.current = null;
      loadingTask.destroy().catch(() => undefined);
    };
  }, [url]);

  useEffect(() => {
    const doc = pdfDocRef.current;
    const canvas = canvasRef.current;
    if (!doc || !canvas || numPages === 0) return;

    let cancelled = false;
    let renderTask: pdfjsLib.RenderTask | null = null;
    setRendering(true);

    doc
      .getPage(pageNumber)
      .then((page) => {
        if (cancelled) return;
        const baseViewport = page.getViewport({ scale: 1 });
        const fitScale = containerWidth / baseViewport.width;
        const targetScale = Math.max(0.25, fitScale * zoom);
        const outputScale = Math.min(window.devicePixelRatio || 1, 2);
        const displayViewport = page.getViewport({ scale: targetScale });
        const renderViewport = page.getViewport({ scale: targetScale * outputScale });

        canvas.width = Math.floor(renderViewport.width);
        canvas.height = Math.floor(renderViewport.height);
        canvas.style.width = `${Math.floor(displayViewport.width)}px`;
        canvas.style.height = `${Math.floor(displayViewport.height)}px`;

        renderTask = page.render({
          canvas,
          viewport: renderViewport,
        });

        return renderTask.promise;
      })
      .then(() => {
        if (!cancelled) setRendering(false);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err && (err as { name?: string }).name === 'RenderingCancelledException') {
          return;
        }
        setError('Failed to render this PDF page.');
        setRendering(false);
      });

    return () => {
      cancelled = true;
      renderTask?.cancel();
    };
  }, [numPages, pageNumber, zoom, containerWidth]);

  if (!url) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#111110]/85 backdrop-blur-sm p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Preview ${name}`}
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
    >
      <div
        className="relative flex flex-col w-full max-w-5xl h-[90vh] bg-[#F7F7F5] text-[#111110] rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 md:px-6 py-3.5 bg-white border-b border-[#E2E2DE] shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <FileText className="w-4 h-4 text-[#1D4ED8] shrink-0" />
            <span className="font-display text-sm md:text-base font-semibold truncate">
              {name}
            </span>
            {numPages > 1 && (
              <span className="text-xs text-[#52524E] tabular-nums whitespace-nowrap shrink-0">
                Page {pageNumber} / {numPages}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            {numPages > 1 && (
              <div className="inline-flex items-center gap-1 mr-1">
                <button
                  type="button"
                  onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
                  disabled={pageNumber <= 1}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#D4D4CE] text-[#111110] hover:bg-[#EAEAE5] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPageNumber((p) => Math.min(numPages, p + 1))}
                  disabled={pageNumber >= numPages}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#D4D4CE] text-[#111110] hover:bg-[#EAEAE5] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  aria-label="Next page"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(MIN_ZOOM, +(z - ZOOM_STEP).toFixed(2)))}
              disabled={zoom <= MIN_ZOOM || loading || Boolean(error)}
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#D4D4CE] text-[#111110] hover:bg-[#EAEAE5] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              aria-label="Zoom out"
              title="Zoom out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              className="px-2 h-8 text-xs font-medium tabular-nums text-[#52524E] hover:text-[#111110] rounded-lg hover:bg-[#EAEAE5] cursor-pointer"
              title="Reset zoom to fit width"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(MAX_ZOOM, +(z + ZOOM_STEP).toFixed(2)))}
              disabled={zoom >= MAX_ZOOM || loading || Boolean(error)}
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#D4D4CE] text-[#111110] hover:bg-[#EAEAE5] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              aria-label="Zoom in"
              title="Zoom in"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>

            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 h-8 text-xs font-medium text-[#111110] border border-[#D4D4CE] hover:bg-[#EAEAE5] rounded-lg transition-colors whitespace-nowrap"
              title="Open PDF in new tab"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Open</span>
            </a>

            <a
              href={url}
              download={name}
              className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </a>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#111110] text-white hover:bg-[#2A2A27] transition-colors cursor-pointer"
              aria-label="Close PDF preview"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Canvas Viewport */}
        <div
          ref={scrollContainerRef}
          className="relative flex-1 overflow-auto bg-[#E8E8E3] p-4 sm:p-6 flex items-start justify-center"
        >
          {loading ? (
            <div className="my-auto flex flex-col items-center gap-3 text-sm text-[#52524E]">
              <Loader2 className="w-6 h-6 animate-spin text-[#1D4ED8]" />
              <span>Loading PDF preview...</span>
            </div>
          ) : error ? (
            <div className="my-auto max-w-md text-center space-y-4 bg-white border border-[#E2E2DE] rounded-xl p-6">
              <p className="text-sm text-[#3F3F3C] leading-relaxed">{error}</p>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#111110] border border-[#D4D4CE] hover:bg-[#EAEAE5] rounded-lg"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open in New Tab</span>
                </a>
                <a
                  href={url}
                  download={name}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </a>
              </div>
            </div>
          ) : (
            <div className="relative bg-white shadow-lg border border-[#D4D4CE]">
              <canvas ref={canvasRef} className="block" />
              {rendering && (
                <div className="absolute inset-0 bg-white/60 flex items-center justify-center pointer-events-none">
                  <Loader2 className="w-5 h-5 animate-spin text-[#1D4ED8]" />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
