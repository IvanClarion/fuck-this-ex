export default function ChapterIntroPage({ numeral, title, subtitle, note }) {
  return (
    <div className="flex h-full flex-col items-center justify-center px-8 text-center sm:px-12">
      <span className="font-display text-xs tracking-[0.36em] uppercase text-ink-faint">
        Chapter {numeral}
      </span>

      <div className="my-4 h-[1px] w-10 bg-ink/25" />

      <h2 className="font-display text-3xl leading-tight font-normal text-ink sm:text-[34px]">
        {title}
      </h2>

      <p className="mt-2 font-typewriter text-[11px] tracking-[0.18em] uppercase text-ink-soft">
        {subtitle}
      </p>

      <p className="mt-7 max-w-[270px] font-serif text-sm leading-[1.75] italic text-ink-soft/90">
        {note}
      </p>
    </div>
  );
}
