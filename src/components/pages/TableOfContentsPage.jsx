export function EpigraphPage({ meta }) {
  return (
    <div className="flex h-full flex-col items-center justify-center px-8 text-center sm:px-12">
      <div className="mb-5 font-display text-sm text-ink-faint">❦</div>
      <blockquote className="max-w-[290px] font-display text-lg leading-[1.65] italic text-ink/90 sm:text-xl">
        “{meta.epigraph}”
      </blockquote>
      <div className="mt-6 h-[1px] w-8 bg-ink/20" />
      <p className="mt-3 font-typewriter text-[11px] tracking-[0.16em] uppercase text-ink-faint">
        {meta.epigraphAttribution}
      </p>
    </div>
  );
}

export function TableOfContentsPage({ chapters, onJumpToChapter }) {
  const entries = [
    chapters.forgotten,
    chapters.remains,
    chapters.words,
    chapters.burdens,
    chapters.closure,
  ].filter(Boolean);

  return (
    <div className="flex h-full flex-col justify-between px-7 py-8 sm:px-11 sm:py-9">
      <div className="text-center">
        <p className="font-display text-[11px] tracking-[0.34em] uppercase text-ink-faint">
          Contents
        </p>
        <div className="mx-auto mt-3 h-[1px] w-12 bg-ink/20" />
      </div>

      <div className="my-auto space-y-4.5">
        {entries.map((entry) => (
          <button
            key={entry.numeral}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onJumpToChapter(entry);
            }}
            className="group block w-full cursor-pointer text-left focus:outline-none"
          >
            <div className="flex items-baseline gap-2.5">
              <span className="w-6 shrink-0 font-display text-sm tracking-widest text-ink-soft">
                {entry.numeral}.
              </span>
              <span className="font-display text-lg text-ink transition-colors group-hover:text-[#6e241f] sm:text-[21px]">
                {entry.title}
              </span>
              <span className="flex-1 border-b border-dotted border-ink/25" />
              <span className="font-display text-sm text-ink-soft">
                {entry.pageIndex + 1}
              </span>
            </div>
            <p className="mt-0.5 pl-8 font-serif text-xs italic text-ink-faint transition-colors group-hover:text-ink-soft">
              {entry.subtitle}
            </p>
          </button>
        ))}
      </div>

      <p className="text-center font-serif text-[11px] italic text-ink-faint/80">
        Turn pages at the outer margin or with arrow keys
      </p>
    </div>
  );
}

export function FleuronPage() {
  return (
    <div className="flex h-full items-center justify-center">
      <span className="font-display text-base text-ink/25">~ ❦ ~</span>
    </div>
  );
}
