import {
  EpigraphPage,
  FleuronPage,
  TableOfContentsPage,
} from './pages/TableOfContentsPage.jsx';
import ChapterIntroPage from './pages/ChapterIntroPage.jsx';
import PhotoPage from './pages/PhotoPage.jsx';
import WordsPage from './pages/TornQuoteSlip.jsx';
import BurnBurdenPage from './pages/BurnBurdenPage.jsx';
import { ClosurePage, ReflectionPage } from './pages/ClosurePage.jsx';

export default function PageRenderer({
  page,
  side = 'right',
  chapters,
  onJumpToChapter,
  fadedMap,
  onToggleFade,
  tornMap,
  onTearSlip,
  burnedMap,
  onBurnSlip,
  onSealBook,
  totals,
}) {
  if (!page) return null;

  const renderInner = () => {
    switch (page.type) {
      case 'epigraph':
        return <EpigraphPage meta={page.meta} />;
      case 'toc':
        return (
          <TableOfContentsPage
            chapters={chapters}
            onJumpToChapter={onJumpToChapter}
          />
        );
      case 'chapter-intro':
        return (
          <ChapterIntroPage
            numeral={page.numeral}
            title={page.title}
            subtitle={page.subtitle}
            note={page.note}
          />
        );
      case 'photo':
        return (
          <PhotoPage
            key={page.id}
            mode={page.mode}
            item={page.item}
            isFaded={Boolean(fadedMap[page.item.id])}
            onToggleFade={onToggleFade}
            indexInChapter={page.indexInChapter}
            totalInChapter={page.totalInChapter}
          />
        );
      case 'words':
        return (
          <WordsPage
            slips={page.slips}
            tornMap={tornMap}
            onTearSlip={onTearSlip}
          />
        );
      case 'burdens':
        return (
          <BurnBurdenPage
            key={page.id}
            slips={page.slips}
            startNumber={page.startNumber}
          />
        );
      case 'reflection':
        return (
          <ReflectionPage
            meta={page.meta}
            tornCount={Object.values(tornMap).filter(Boolean).length}
            totalWords={totals.totalWords}
            fadedCount={Object.values(fadedMap).filter(Boolean).length}
            totalForgotten={totals.totalForgotten}
            totalBurdens={totals.totalBurdens}
          />
        );
      case 'closure':
        return <ClosurePage meta={page.meta} onSealBook={onSealBook} />;
      case 'fleuron':
      default:
        return <FleuronPage />;
    }
  };

  return (
    <div
      className={`relative flex h-full w-full flex-col overflow-hidden ${
        side === 'left' ? 'parchment-page-left' : 'parchment-page-right'
      }`}
    >
      {/* Subtle organic grain layer */}
      <div className="paper-grain-overlay pointer-events-none absolute inset-0" />

      {/* Main page content */}
      <div className="relative z-10 flex-1 overflow-hidden">{renderInner()}</div>

      {/* Whisper-quiet bottom margin folio numeral */}
      <div
        className={`pointer-events-none relative z-10 px-8 pb-3.5 font-display text-[11px] tracking-widest text-ink-faint/65 ${
          side === 'left' ? 'text-left' : 'text-right'
        }`}
      >
        {page.pageNumber}
      </div>
    </div>
  );
}
