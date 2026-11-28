import { useState } from 'react';

export default function PhotoPage({
  mode,
  item,
  isFaded,
  onToggleFade,
  indexInChapter,
  totalInChapter,
}) {
  const isForgotten = mode === 'forgotten';
  const [isPortrait, setIsPortrait] = useState(() => Boolean(item.portrait));

  const handleImageLoad = (e) => {
    const { naturalWidth, naturalHeight } = e.currentTarget;
    if (naturalWidth && naturalHeight) {
      setIsPortrait(naturalHeight > naturalWidth);
    }
  };

  return (
    <div className="flex h-full flex-col justify-between px-6 py-7 sm:px-10 sm:py-8">
      {/* Subtle running header */}
      <div className="flex items-center justify-between font-display text-[10px] tracking-[0.28em] uppercase text-ink-faint/75">
        <span>{isForgotten ? 'What Are Forgotten' : 'What Still Remains'}</span>
        <span>
          {indexInChapter} / {totalInChapter}
        </span>
      </div>

      {/* Mounted Vintage Print — adapts naturally to Portrait (3:4) & Landscape (4:3) */}
      <div className="my-auto flex flex-col items-center py-2">
        <div
          style={{ transform: `rotate(${item.tilt || 0}deg)` }}
          onClick={(e) => {
            if (isForgotten && onToggleFade) {
              e.stopPropagation();
              onToggleFade(item.id);
            }
          }}
          className={`group relative transition-transform duration-500 ${
            isPortrait
              ? 'w-[min(220px,68%)] sm:w-[238px]'
              : 'w-[min(295px,84%)] sm:w-[318px]'
          } ${isForgotten ? 'cursor-pointer' : ''}`}
          title={
            isForgotten
              ? isFaded
                ? 'Click to recall faintly'
                : 'Click to let this memory fade further'
              : undefined
          }
        >
          {/* Four antique paper-corner mounts */}
          <span className="photo-corner -top-1 -left-1" />
          <span className="photo-corner -top-1 -right-1 rotate-90" />
          <span className="photo-corner -bottom-1 -right-1 rotate-180" />
          <span className="photo-corner -bottom-1 -left-1 -rotate-90" />

          {/* Backing cream photo border */}
          <div className="bg-[#faf6ee] p-2.5 shadow-[0_6px_18px_rgba(38,25,14,0.16),0_1px_3px_rgba(38,25,14,0.12)] sm:p-3">
            <div
              className={`relative w-full overflow-hidden bg-[#d8cbb8] ${
                isPortrait ? 'aspect-[3/3.95]' : 'aspect-[4/3.05]'
              }`}
            >
              <img
                src={item.src}
                alt={item.place || item.date || 'Vintage memory print'}
                decoding="async"
                draggable={false}
                onLoad={handleImageLoad}
                className={`h-full w-full object-cover ${
                  isForgotten
                    ? isFaded
                      ? 'photo-forgotten-faded'
                      : 'photo-forgotten'
                    : 'photo-remains'
                }`}
              />

              {/* Soft vignette & aged patina over print */}
              <div
                className="pointer-events-none absolute inset-0 shadow-[inset_0_0_28px_rgba(38,24,12,0.34)]"
                aria-hidden="true"
              />
            </div>

            {/* Bottom Polaroid / Film margin stamp */}
            <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 px-0.5">
              {isForgotten ? (
                <>
                  <span className="font-typewriter text-[9.5px] tracking-[0.08em] uppercase text-ink-faint">
                    {item.date}
                  </span>
                  <span className="font-serif text-[10px] italic text-ink-faint/70 transition-opacity group-hover:text-ink-soft">
                    {isFaded ? 'faded into paper' : 'touch to fade'}
                  </span>
                </>
              ) : (
                <>
                  <span className="font-typewriter text-[10px] tracking-[0.06em] text-ink">
                    {item.place}
                  </span>
                  <span className="font-typewriter text-[9.5px] text-ink-faint">
                    {item.date}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Optional Literary or Handwritten Caption beneath mount */}
        {item.caption && (
          <p
            className={`mt-5 max-w-[295px] text-center transition-opacity duration-700 ${
              isForgotten
                ? `font-hand text-xl leading-snug text-ink-soft ${
                    isFaded ? 'opacity-40' : 'opacity-90'
                  }`
                : 'font-serif text-[13.5px] leading-relaxed italic text-ink-soft'
            }`}
          >
            {item.caption}
          </p>
        )}
      </div>

      <div className="h-2" />
    </div>
  );
}
