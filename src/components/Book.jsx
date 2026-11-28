import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { buildBookLayout, memoriesData } from '../data/memories.js';
import { soundEngine } from '../utils/soundEngine.js';
import BookCover from './BookCover.jsx';
import PageRenderer from './PageRenderer.jsx';

export default function Book({ onSealedChange }) {
  const layout = useMemo(() => buildBookLayout(memoriesData), []);
  const { pages, spreads, chapters } = layout;

  // 'closed-front' | 'open' | 'closed-sealed'
  const [bookState, setBookState] = useState('closed-front');
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 860 : false
  );

  // Index tracks spreadIndex on desktop, or single pageIndex on mobile
  const [spreadIndex, setSpreadIndex] = useState(0);
  const [mobilePageIndex, setMobilePageIndex] = useState(0);

  // Active 3D page-turn & auto-tear animation states
  const [turnAnim, setTurnAnim] = useState(null);
  const [isAutoTearing, setIsAutoTearing] = useState(false);
  const tearTimersRef = useRef([]);

  // Interactive memory states inside the book
  const [fadedMap, setFadedMap] = useState({});
  const [tornMap, setTornMap] = useState({});

  useEffect(() => {
    return () => {
      tearTimersRef.current.forEach(clearTimeout);
    };
  }, []);

  useEffect(() => {
    const onResize = () => {
      const mobile = window.innerWidth < 860;
      setIsMobile((prev) => {
        if (prev !== mobile) {
          if (mobile) {
            setMobilePageIndex(spreadIndex * 2);
          } else {
            setSpreadIndex(Math.floor(mobilePageIndex / 2));
          }
        }
        return mobile;
      });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [spreadIndex, mobilePageIndex]);

  const totals = useMemo(
    () => ({
      totalForgotten: memoriesData.forgotten.length,
      totalWords: memoriesData.words.length,
      totalBurdens: (memoriesData.burdens || []).length,
    }),
    []
  );

  const openBook = useCallback(() => {
    soundEngine.playBookOpen();
    setSpreadIndex(0);
    setMobilePageIndex(0);
    setBookState('open');
    onSealedChange?.(false);
  }, [onSealedChange]);

  const unsealBook = useCallback(() => {
    soundEngine.playBookOpen();
    setBookState('open');
    onSealedChange?.(false);
  }, [onSealedChange]);

  const closeToFrontCover = useCallback(() => {
    if (turnAnim || isAutoTearing) return;
    soundEngine.playPageTurn(-1);
    setBookState('closed-front');
  }, [turnAnim, isAutoTearing]);

  const sealBookForYear = useCallback(() => {
    if (turnAnim || isAutoTearing) return;
    soundEngine.playBookCloseAndSeal();
    setBookState('closed-sealed');
    onSealedChange?.(true);
  }, [turnAnim, isAutoTearing, onSealedChange]);

  // Turn spread on desktop with realistic 3D dual-sided sheet
  const goToSpread = useCallback(
    (targetSpread) => {
      if (turnAnim) return;
      if (targetSpread < 0) {
        closeToFrontCover();
        return;
      }
      if (targetSpread >= spreads.length || targetSpread === spreadIndex) return;

      const direction = targetSpread > spreadIndex ? 1 : -1;
      soundEngine.playPageTurn(direction);
      setTurnAnim({
        direction,
        from: spreadIndex,
        to: targetSpread,
      });
    },
    [turnAnim, spreads.length, spreadIndex, closeToFrontCover]
  );

  const goMobilePage = useCallback(
    (targetPage) => {
      if (turnAnim) return;
      if (targetPage < 0) {
        closeToFrontCover();
        return;
      }
      if (targetPage >= pages.length || targetPage === mobilePageIndex) return;

      const direction = targetPage > mobilePageIndex ? 1 : -1;
      soundEngine.playPageTurn(direction);
      setMobilePageIndex(targetPage);
    },
    [turnAnim, pages.length, mobilePageIndex, closeToFrontCover]
  );

  // Collects any still-intact quote slips on the currently visible page/spread
  const getUntornSlipsOnCurrentView = useCallback(() => {
    if (isMobile) {
      const page = pages[mobilePageIndex];
      if (page?.type !== 'words') return [];
      return page.slips.filter((s) => !tornMap[s.id]);
    }
    const spread = spreads[spreadIndex];
    if (!spread) return [];
    const visibleSlips = [
      ...(spread.left?.type === 'words' ? spread.left.slips : []),
      ...(spread.right?.type === 'words' ? spread.right.slips : []),
    ];
    return visibleSlips.filter((s) => !tornMap[s.id]);
  }, [isMobile, pages, mobilePageIndex, spreads, spreadIndex, tornMap]);

  const stepForward = useCallback(() => {
    if (turnAnim || isAutoTearing) return;

    const hasNext = isMobile
      ? mobilePageIndex + 1 < pages.length
      : spreadIndex + 1 < spreads.length;
    if (!hasNext) return;

    // In Chapter III ("What Was Said"), flipping forward automatically tears
    // any intact paper slips on the current view before turning the page.
    const untornSlips = getUntornSlipsOnCurrentView();
    if (untornSlips.length > 0) {
      setIsAutoTearing(true);
      const staggerMs = 120;

      untornSlips.forEach((slip, idx) => {
        const timer = setTimeout(() => {
          soundEngine.playPaperTear();
          setTornMap((prev) => ({ ...prev, [slip.id]: true }));
        }, idx * staggerMs);
        tearTimersRef.current.push(timer);
      });

      const flipDelay = (untornSlips.length - 1) * staggerMs + 540;
      const flipTimer = setTimeout(() => {
        setIsAutoTearing(false);
        if (isMobile) {
          goMobilePage(mobilePageIndex + 1);
        } else {
          goToSpread(spreadIndex + 1);
        }
      }, flipDelay);
      tearTimersRef.current.push(flipTimer);
      return;
    }

    if (isMobile) {
      goMobilePage(mobilePageIndex + 1);
    } else {
      goToSpread(spreadIndex + 1);
    }
  }, [
    turnAnim,
    isAutoTearing,
    isMobile,
    mobilePageIndex,
    pages.length,
    spreadIndex,
    spreads.length,
    getUntornSlipsOnCurrentView,
    goMobilePage,
    goToSpread,
  ]);

  const stepBackward = useCallback(() => {
    if (turnAnim || isAutoTearing) return;
    if (isMobile) {
      goMobilePage(mobilePageIndex - 1);
    } else {
      goToSpread(spreadIndex - 1);
    }
  }, [turnAnim, isAutoTearing, isMobile, mobilePageIndex, spreadIndex, goMobilePage, goToSpread]);

  const handleJumpToChapter = useCallback(
    (chapterEntry) => {
      if (!chapterEntry || turnAnim || isAutoTearing) return;
      if (isMobile) {
        goMobilePage(chapterEntry.pageIndex);
      } else {
        goToSpread(chapterEntry.spreadIndex);
      }
    },
    [turnAnim, isAutoTearing, isMobile, goMobilePage, goToSpread]
  );

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e) => {
      if (bookState !== 'open') {
        if (e.key === 'ArrowRight' || e.key === 'Enter') {
          if (bookState === 'closed-front') openBook();
        }
        return;
      }
      if (e.key === 'ArrowRight') {
        stepForward();
      } else if (e.key === 'ArrowLeft') {
        stepBackward();
      } else if (e.key === 'Escape') {
        closeToFrontCover();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [bookState, openBook, stepForward, stepBackward, closeToFrontCover]);

  const handleToggleFade = useCallback((id) => {
    soundEngine.playPageTurn(1);
    setFadedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const handleTearSlip = useCallback((id) => {
    soundEngine.playPaperTear();
    setTornMap((prev) => ({ ...prev, [id]: true }));
  }, []);

  // Preload adjacent spread images for zero-flicker high-res page turns
  useEffect(() => {
    if (bookState !== 'open') return;
    const preloadPage = (page) => {
      if (page?.type === 'photo' && page.item?.src) {
        const img = new Image();
        img.src = page.item.src;
      }
    };
    const nextSpread = spreads[spreadIndex + 1];
    const prevSpread = spreads[spreadIndex - 1];
    if (nextSpread) {
      preloadPage(nextSpread.left);
      preloadPage(nextSpread.right);
    }
    if (prevSpread) {
      preloadPage(prevSpread.left);
      preloadPage(prevSpread.right);
    }
  }, [bookState, spreadIndex, spreads]);

  if (bookState === 'closed-front' || bookState === 'closed-sealed') {
    return (
      <BookCover
        meta={memoriesData.bookMeta}
        isSealed={bookState === 'closed-sealed'}
        onOpen={openBook}
        onUnseal={unsealBook}
      />
    );
  }

  const sharedPageProps = {
    chapters,
    onJumpToChapter: handleJumpToChapter,
    fadedMap,
    onToggleFade: handleToggleFade,
    tornMap,
    onTearSlip: handleTearSlip,
    onSealBook: sealBookForYear,
    totals,
  };

  // Active chapter highlight for the subtle physical paper index tabs
  const activeChapterKey = isMobile
    ? pages[mobilePageIndex]?.chapterKey
    : spreads[spreadIndex]?.left?.chapterKey ||
      spreads[spreadIndex]?.right?.chapterKey;

  const indexTabs = [
    { key: 'toc', label: '0', title: 'Contents', entry: { pageIndex: 0, spreadIndex: 0 } },
    { key: 'forgotten', label: 'I', title: 'What Are Forgotten', entry: chapters.forgotten },
    { key: 'remains', label: 'II', title: 'What Still Remains', entry: chapters.remains },
    { key: 'words', label: 'III', title: 'What Was Said', entry: chapters.words },
    { key: 'burdens', label: 'IV', title: 'What Remained Unsaid', entry: chapters.burdens },
    { key: 'closure', label: 'V', title: 'Leave in 2026', entry: chapters.closure },
  ];

  // Mobile single-sheet journal view
  if (isMobile) {
    const currentPage = pages[mobilePageIndex];
    const hasNext = mobilePageIndex < pages.length - 1;

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="relative flex flex-col items-center"
      >
        <div className="leather-cover relative flex aspect-[3/4.2] h-[min(80vh,590px)] w-[min(90vw,410px)] rounded-[6px] p-2.5">
          <div className="relative h-full w-full overflow-hidden rounded-[2px] shadow-lg">
            <motion.div
              key={currentPage.id}
              initial={{ opacity: 0.45, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.28 }}
              className="h-full w-full"
            >
              <PageRenderer page={currentPage} side="right" {...sharedPageProps} />
            </motion.div>

            {/* Left / Right subtle margin tap zones */}
            <button
              type="button"
              onClick={stepBackward}
              aria-label="Previous page"
              className="absolute inset-y-0 left-0 z-20 w-9 cursor-pointer bg-transparent"
            />
            {hasNext && (
              <button
                type="button"
                onClick={stepForward}
                aria-label="Next page"
                className="absolute inset-y-0 right-0 z-20 w-9 cursor-pointer bg-transparent"
              />
            )}
          </div>
        </div>
      </motion.div>
    );
  }

  // Desktop Two-Page Open Hardcover Spread with 3D Page Turn
  const currentSpread = spreads[spreadIndex];
  const canTurnForward = spreadIndex < spreads.length - 1;

  // Determine base pages visible underneath while a 3D sheet is mid-turn
  const leftBasePage =
    turnAnim && turnAnim.direction === -1
      ? spreads[turnAnim.to].left
      : spreads[turnAnim ? turnAnim.from : spreadIndex].left;

  const rightBasePage =
    turnAnim && turnAnim.direction === 1
      ? spreads[turnAnim.to].right
      : spreads[turnAnim ? turnAnim.from : spreadIndex].right;

  // Determine front & back faces of the 3D turning leaf
  const flipFrontPage = turnAnim
    ? turnAnim.direction === 1
      ? spreads[turnAnim.from].right
      : spreads[turnAnim.to].right
    : null;

  const flipBackPage = turnAnim
    ? turnAnim.direction === 1
      ? spreads[turnAnim.to].left
      : spreads[turnAnim.from].left
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="book-perspective relative flex items-center justify-center"
    >
      {/* Hardcover Linen Board Overhang */}
      <div className="leather-cover relative flex h-[min(82vh,630px)] w-[min(92vw,960px)] rounded-[7px] p-3 sm:p-3.5">
        {/* Center leather spine ridge peeking top/bottom */}
        <div
          className="pointer-events-none absolute inset-y-0 left-1/2 z-0 w-8 -translate-x-1/2 bg-gradient-to-r from-black/45 via-[#180d0a] to-black/45"
          aria-hidden="true"
        />

        {/* Physical aged linen index tabs tucked along right fore-edge */}
        <div className=" absolute top-12 -right-[22px] z-0 flex flex-col gap-2">
          {indexTabs.map((tab) => {
            const isActive =
              (tab.key === 'toc' && spreadIndex === 0) ||
              (tab.key !== 'toc' && activeChapterKey === tab.key);
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleJumpToChapter(tab.entry)}
                title={tab.title}
                className={`cursor-pointer rounded-r-[3px] border border-l-0 border-[#b9a58b]/60 py-2 pr-2 pl-2.5 font-display text-[11px] tracking-wider shadow-[2px_2px_5px_rgba(0,0,0,0.45)] transition-all ${
                  isActive
                    ? 'translate-x-0.5 bg-[#efe4d2] text-ink'
                    : 'bg-[#d8c8b0] text-ink-soft hover:translate-x-0.5 hover:bg-[#e7dac6]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Stacked paper block edges on left & right */}
        <div className="page-stack-left my-1 w-[9px] shrink-0 rounded-l-[2px]" />

        {/* Inner Open Two-Page Spread */}
        <div className="preserve-3d relative my-0.5 flex flex-1 shadow-[0_10px_30px_rgba(0,0,0,0.55)]">
          {/* LEFT STATIC PAGE */}
          <div className="relative h-full w-1/2 overflow-hidden rounded-l-[2px]">
            <PageRenderer page={leftBasePage} side="left" {...sharedPageProps} />

            {/* Outer-left margin click zone to turn backward (or close cover on spread 0) */}
            <button
              type="button"
              onClick={stepBackward}
              title={spreadIndex === 0 ? 'Close cover' : 'Previous page'}
              aria-label={spreadIndex === 0 ? 'Close cover' : 'Previous page'}
              className="group absolute inset-y-0 left-0 z-20 w-12 cursor-pointer bg-gradient-to-r from-ink/0 to-transparent transition-colors hover:from-ink/[0.045] focus:outline-none"
            >
              <span className="pointer-events-none absolute bottom-4 left-3.5 font-display text-xs text-ink/0 transition-colors group-hover:text-ink/45">
                ‹
              </span>
            </button>
          </div>

          {/* RIGHT STATIC PAGE */}
          <div className="relative h-full w-1/2 overflow-hidden rounded-r-[2px]">
            <PageRenderer page={rightBasePage} side="right" {...sharedPageProps} />

            {/* Outer-right margin click zone to turn forward */}
            {canTurnForward && (
              <button
                type="button"
                onClick={stepForward}
                title="Next page"
                aria-label="Next page"
                className="group absolute inset-y-0 right-0 z-20 w-12 cursor-pointer bg-gradient-to-l from-ink/0 to-transparent transition-colors hover:from-ink/[0.045] focus:outline-none"
              >
                <span className="pointer-events-none absolute right-3.5 bottom-4 font-display text-xs text-ink/0 transition-colors group-hover:text-ink/45">
                  ›
                </span>
              </button>
            )}
          </div>

          {/* Center Spine Gutter Crease Line */}
          <div
            className="pointer-events-none absolute inset-y-0 left-1/2 z-30 w-[2px] -translate-x-1/2 bg-gradient-to-b from-[#2b1b14]/35 via-[#1f130d]/50 to-[#2b1b14]/35"
            aria-hidden="true"
          />

          {/* 3D DUAL-SIDED FLIPPING PAGE SHEET */}
          {turnAnim && (
            <motion.div
              key={`${turnAnim.from}-${turnAnim.to}`}
              initial={{
                rotateY: turnAnim.direction === 1 ? 0 : -180,
              }}
              animate={{
                rotateY: turnAnim.direction === 1 ? -180 : 0,
              }}
              transition={{
                duration: 0.72,
                ease: [0.645, 0.045, 0.355, 1],
              }}
              onAnimationComplete={() => {
                setSpreadIndex(turnAnim.to);
                setTurnAnim(null);
              }}
              style={{ transformOrigin: 'left center' }}
              className="preserve-3d pointer-events-none absolute inset-y-0 left-1/2 z-40 w-1/2 shadow-[-8px_0_24px_rgba(20,11,6,0.28)]"
            >
              {/* Front of turning sheet (Right-hand page) */}
              <div className="backface-hidden absolute inset-0 overflow-hidden rounded-r-[2px]">
                <PageRenderer
                  page={flipFrontPage}
                  side="right"
                  {...sharedPageProps}
                />
              </div>

              {/* Back of turning sheet (Left-hand page) */}
              <div
                style={{ transform: 'rotateY(180deg)' }}
                className="backface-hidden absolute inset-0 overflow-hidden rounded-l-[2px]"
              >
                <PageRenderer
                  page={flipBackPage}
                  side="left"
                  {...sharedPageProps}
                />
              </div>
            </motion.div>
          )}
        </div>

        <div className="page-stack-right my-1 w-[9px] shrink-0 rounded-r-[2px]" />
      </div>
    </motion.div>
  );
}
