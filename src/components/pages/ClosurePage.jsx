import { motion } from 'framer-motion';

export function ReflectionPage({
  meta,
  tornCount,
  totalWords,
  fadedCount,
  totalForgotten,
  totalBurdens,
}) {
  return (
    <div className="flex h-full flex-col items-center justify-center px-8 text-center sm:px-12">
      <span className="font-display text-[11px] tracking-[0.34em] uppercase text-ink-faint">
        End of the Keeping
      </span>

      <div className="my-4 h-[1px] w-10 bg-ink/20" />

      <p className="max-w-[285px] font-serif text-[15px] leading-[1.85] italic text-ink-soft">
        {meta.closingReflection}
      </p>

      <div className="mt-8 space-y-1.5 font-typewriter text-[10.5px] tracking-[0.12em] uppercase text-ink-faint">
        <p>
          {fadedCount} of {totalForgotten} portraits faded further
        </p>
        <p>
          {tornCount} of {totalWords} spoken promises torn apart
        </p>
        <p>
          {totalBurdens} unsaid burdens already scorched
        </p>
      </div>
    </div>
  );
}

export function ClosurePage({ meta, onSealBook }) {
  return (
    <div className="flex h-full flex-col items-center justify-between px-8 py-10 text-center sm:px-12">
      <div className="mt-2 font-display text-[11px] tracking-[0.34em] uppercase text-ink-faint">
        {meta.subtitle}
      </div>

      <div className="my-auto flex flex-col items-center">
        <p className="max-w-[260px] font-display text-xl leading-relaxed italic text-ink">
          “Leave these pages in the year they belonged to.”
        </p>

        {/* Tactile Crimson Wax Seal Button */}
        <motion.button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSealBook();
          }}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          className="group mt-9 flex cursor-pointer flex-col items-center focus:outline-none"
        >
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-radial from-[#8d2f29] via-[#6b201b] to-[#471310] shadow-[0_6px_16px_rgba(44,18,12,0.35),inset_0_2px_3px_rgba(255,195,180,0.28)] transition-shadow duration-300 group-hover:shadow-[0_8px_22px_rgba(110,36,31,0.45),inset_0_2px_3px_rgba(255,195,180,0.35)]">
            <div className="flex h-14 w-14 flex-col items-center justify-center rounded-full border border-[#3a0d0a]/65 shadow-[inset_0_2px_4px_rgba(0,0,0,0.45)]">
              <span className="font-display text-[9px] tracking-[0.22em] uppercase text-[#edd0c4]/90">
                Seal
              </span>
              <span className="font-display text-xs tracking-[0.15em] text-[#f5dcd1]">
                2026
              </span>
            </div>
          </div>

          <span className="mt-4 font-display text-xs tracking-[0.24em] uppercase text-ink-soft transition-colors group-hover:text-[#6e241f]">
            {meta.closingActionLabel}
          </span>
        </motion.button>
      </div>

      <span className="font-serif text-[11px] italic text-ink-faint/75">
        Finis
      </span>
    </div>
  );
}
