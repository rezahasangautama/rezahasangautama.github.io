import { useEffect, useState } from 'react';
import { ArrowDownRight, Image as ImageIcon } from 'lucide-react';
import { EditableText } from './EditableText';

interface HeroPhotoBannerProps {
  heroImage: string;
  roleLine: string;
  location: string;
  heroHeadline: string;
  heroLead: string;
  editing: boolean;
  locked?: boolean;
  onToggleEdit?: () => void;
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
  onUpdateField,
}: HeroPhotoBannerProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [heroImage]);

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

      {/* Main editorial overlay */}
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
              href="#work"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>View Work</span>
              <ArrowDownRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
