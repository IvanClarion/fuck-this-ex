import { motion } from 'framer-motion';

export default function BookCover({ meta, isSealed, onOpen, onUnseal }) {
  const handleClick = () => {
    if (isSealed) {
      onUnseal();
    } else {
      onOpen();
    }
  };

  return (
    <div className="book-perspective flex flex-col items-center justify-center">
      <motion.button
        type="button"
        onClick={handleClick}
        initial={{ opacity: 0, y: 16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        whileHover={{ rotateY: isSealed ? -2 : -6, y: -2 }}
        whileTap={{ scale: 0.99 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: 'left center' }}
        className="preserve-3d group relative flex aspect-[3/4.15] h-[min(78vh,620px)] w-auto max-w-[88vw] cursor-pointer text-left focus:outline-none"
        aria-label={isSealed ? 'Unseal and reopen memory book' : 'Open memory book'}
      >
        {/* Cream paper block edge peeking from under the right fore-edge */}
        <div
          className="page-stack-right pointer-events-none absolute top-[6px] right-[-8px] bottom-[6px] w-[12px] rounded-r-[2px]"
          aria-hidden="true"
        />

        {/* Hardcover cloth board */}
        <div className="leather-cover relative flex h-full w-full overflow-hidden rounded-l-[3px] rounded-r-[7px]">
          {/* Bookbinder spine ridge & hinge groove on the left */}
          <div
            className="pointer-events-none relative h-full w-7 shrink-0 border-r border-black/45 bg-gradient-to-r from-[#180e0b] via-[#2f1d17] to-[#1b100d]"
            aria-hidden="true"
          >
            <div className="absolute inset-y-0 right-[3px] w-[1px] bg-[#bfa276]/10" />
          </div>

          {/* Debossed inner cover frame */}
          <div className="relative flex flex-1 flex-col items-center justify-between p-7 sm:p-10">
            <div className="pointer-events-none absolute inset-4 rounded-[2px] border border-[#bfa276]/28 shadow-[inset_0_1px_1px_rgba(0,0,0,0.65)] sm:inset-5" />
            <div className="pointer-events-none absolute inset-[21px] rounded-[1px] border border-[#bfa276]/12 sm:inset-[25px]" />

            {/* Top Roman Numeral Year */}
            <div className="foil-debossed z-10 mt-3 font-display text-xs tracking-[0.38em] uppercase opacity-80">
              {meta.subtitle}
            </div>

            {/* Center Title */}
            <div className="z-10 my-auto flex flex-col items-center px-3 text-center">
              <div className="mb-4 h-[1px] w-10 bg-[#bfa276]/35" />
              <h1 className="foil-debossed font-display text-3xl leading-[1.18] font-normal tracking-wide sm:text-4xl">
                {meta.title}
              </h1>
              <p className="mt-4 max-w-[210px] font-serif text-xs leading-relaxed italic text-[#bfa276]/65 sm:text-sm">
                {meta.coverNote}
              </p>
              <div className="mt-5 h-[1px] w-10 bg-[#bfa276]/35" />
            </div>

            {/* Bottom quiet prompt */}
            <div className="z-10 mb-2 font-serif text-[11px] tracking-[0.22em] uppercase text-[#bfa276]/45 transition-opacity duration-300 group-hover:text-[#bfa276]/80">
              {isSealed ? meta.sealedStamp : 'Open Book'}
            </div>
          </div>

          {/* Twine & Wax Seal overlay when closed for the year */}
          {isSealed && (
            <motion.div
              initial={{ opacity: 0, scale: 1.06 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
            >
              {/* Horizontal & vertical natural linen twine */}
              <div className="absolute inset-x-0 top-[70%] h-[3px] -translate-y-1/2 bg-gradient-to-r from-[#8d775f] via-[#bca487] to-[#7c6750] shadow-[0_2px_4px_rgba(0,0,0,0.65)]" />
              <div className="absolute inset-y-0 left-[53%] w-[3px] -translate-x-1/2 bg-gradient-to-b from-[#8d775f] via-[#bca487] to-[#7c6750] shadow-[2px_0_4px_rgba(0,0,0,0.65)]" />

              {/* Crimson Antique Wax Seal */}
              <div
                style={{ left: '53%', top: '70%' }}
                className="absolute flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-radial from-[#8d2f29] via-[#6b201b] to-[#46120f] shadow-[0_6px_16px_rgba(0,0,0,0.75),inset_0_2px_3px_rgba(255,185,170,0.25)]"
              >
                <div className="flex h-14 w-14 flex-col items-center justify-center rounded-full border border-[#3a0d0a]/70 shadow-[inset_0_2px_5px_rgba(0,0,0,0.55)]">
                  <span className="font-display text-[9px] tracking-[0.24em] text-[#e3b5a4]/85">
                    SEALED
                  </span>
                  <span className="mt-0.5 font-display text-xs tracking-[0.18em] text-[#f0cab9]">
                    2026
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </motion.button>

      {/* Whisper-faint note on the desk only after sealing */}
      {isSealed && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.45, duration: 0.8 }}
          className="mt-6 font-serif text-xs tracking-[0.16em] italic text-[#bfa276]/40"
        >
          Kept and closed for 2026 · touch seal to reopen
        </motion.p>
      )}
    </div>
  );
}
