// Central memory configuration for your Vintage Memory Book.
// Automatically configured with your 36 photos in public/memories/forgotten/
// and 11 place photos in public/memories/remains/.
// You can add optional `caption` or `place` text to any entry below,
// and edit the `words` array for Chapter III.

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function parseTimestampFromFilename(filename) {
  const match = filename.match(/(\d{4})(\d{2})(\d{2})_(\d{2})(\d{2})/);
  if (!match) return '';
  const [, year, monthStr, dayStr, hourStr, minStr] = match;
  const month = MONTHS[parseInt(monthStr, 10) - 1] || monthStr;
  const day = parseInt(dayStr, 10);
  const hour24 = parseInt(hourStr, 10);
  const period = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${month} ${day}, ${year} · ${hour12}:${minStr} ${period}`;
}

const TILTS = [-1.3, 1.0, -0.7, 1.2, -1.0, 0.8, -0.5, 1.1];

const FORGOTTEN_FILES = [
  { file: 'IMG_20240516_172557_101.jpg', portrait: true },
  { file: 'IMG_20240516_172611_524.jpg', portrait: false },
  { file: 'IMG_20240518_180847_564.jpg', portrait: false },
  { file: 'IMG_20240603_153721_088.jpg', portrait: true },
  { file: 'IMG_20240603_181732_043.jpg', portrait: true },
  { file: 'IMG_20240603_181739_934.jpg', portrait: true },
  { file: 'IMG_20240826_173723_118.jpg', portrait: true },
  { file: 'IMG_20240914_153004_101.jpg', portrait: false },
  { file: 'IMG_20241109_162818_472.jpg', portrait: false },
  { file: 'IMG_20241223_174514_432.jpg', portrait: false },
  { file: 'IMG_20241223_174621_853.jpg', portrait: true },
  { file: 'IMG_20241223_175704_298.jpg', portrait: true },
  { file: 'IMG_20241226_164808_572.jpg', portrait: true },
  { file: 'IMG_20250119_115800_668.jpg', portrait: true },
  { file: 'IMG_20250119_135258_371.jpg', portrait: false },
  { file: 'IMG_20250330_110224_387.jpg', portrait: true },
  { file: 'IMG_20250330_134526_906.jpg', portrait: true },
  { file: 'IMG_20250330_173716_717.jpg', portrait: true },
  { file: 'IMG_20250330_173732_295.jpg', portrait: true },
  { file: 'IMG_20250330_173808_465.jpg', portrait: true },
  { file: 'IMG_20250330_174137_167.jpg', portrait: true },
  { file: 'IMG_20250330_174138_523.jpg', portrait: true },
  { file: 'IMG_20250331_171230_856.jpg', portrait: false },
  { file: 'IMG_20250404_185533_046.jpg', portrait: true },
  { file: 'IMG_20250404_195906_617.jpg', portrait: true },
  { file: 'IMG_20250420_174937_751.jpg', portrait: true },
  { file: 'IMG_20250420_174950_288.jpg', portrait: true },
  { file: 'IMG_20250420_174959_376.jpg', portrait: true },
  { file: 'IMG_20250420_175009_723.jpg', portrait: true },
  { file: 'IMG_20250420_180016_200.jpg', portrait: false },
  { file: 'IMG_20250420_180022_745.jpg', portrait: false },
  { file: 'IMG_20250420_180737_280.jpg', portrait: false },
  { file: 'IMG_20250420_180752_813.jpg', portrait: false },
  { file: 'IMG_20250420_180757_078.jpg', portrait: false },
  { file: 'IMG_20250420_180944_732.jpg', portrait: true },
  { file: 'IMG_20250420_180948_696.jpg', portrait: true },
];

const REMAINS_FILES = [
  { file: 'IMG_20240518_180532_262.jpg', portrait: false },
  { file: 'IMG_20241223_175704_298.jpg', portrait: true },
  { file: 'IMG_20241223_180404_068.jpg', portrait: false },
  { file: 'IMG_20241223_180458_433.jpg', portrait: true },
  { file: 'IMG_20241223_180515_833.jpg', portrait: true },
  { file: 'IMG_20241223_180525_748.jpg', portrait: true },
  { file: 'IMG_20241223_180543_476.jpg', portrait: true },
  { file: 'IMG_20241223_180714_221.jpg', portrait: true },
  { file: 'IMG_20241223_180737_440.jpg', portrait: false },
  { file: 'IMG_20241223_180750_103.jpg', portrait: false },
  { file: 'IMG_20250420_180516_078.jpg', portrait: true },
];

export const memoriesData = {
  bookMeta: {
    title: 'What Was, What Remains',
    subtitle: 'MMXXVI',
    coverNote: 'A final keeping before the year closes',
    epigraph:
      'Some things are remembered only once more—just clearly enough to set them down and walk into the next year unburdened.',
    epigraphAttribution: 'End of the Year, 2026',
    closingReflection:
      'What needed to fade has faded. The places may keep their streets and windows, and the words may stay where they fell apart.',
    closingActionLabel: 'Close & Leave in 2026',
    sealedStamp: 'LEFT IN MMXXVI',
  },

  // CHAPTER I — What Are Forgotten: 36 Pictures of Us (May 2024 – Apr 2025)
  forgotten: FORGOTTEN_FILES.map((entry, idx) => ({
    id: `forgotten-${idx + 1}`,
    src: `/memories/forgotten/${entry.file}`,
    portrait: entry.portrait,
    date: parseTimestampFromFilename(entry.file),
    caption: entry.caption || '',
    tilt: TILTS[idx % TILTS.length],
  })),

  // CHAPTER II — What Still Remains: 11 Places We've Been Together
  remains: REMAINS_FILES.map((entry, idx) => ({
    id: `remains-${idx + 1}`,
    src: `/memories/remains/${entry.file}`,
    portrait: entry.portrait,
    place: entry.place || `Still Standing · ${String(idx + 1).padStart(2, '0')}`,
    date: parseTimestampFromFilename(entry.file),
    caption: entry.caption || '',
    tilt: TILTS[(idx + 3) % TILTS.length],
  })),

  // CHAPTER III — Words Torn Apart: Things said together that broke apart after
  words: [
    {
      id: 'word-1',
      text: '“Lonely man lage ka”',
      context: '',
    },
    {
      id: 'word-2',
      text: '“next time breakup is not the answer ah”',
      context: '',
    },
    {
      id: 'word-3',
      text: '“To Infinity and beyond”',
      context: '',
    },
    {
      id: 'word-4',
      text: '“Hugs bhep”',
      context: '',
    },
    {
      id: 'word-5',
      text: '“I’m Proud of you”',
      context: '',
    },
    {
      id: 'word-6',
      text: '“No worries bawi rata”',
      context: '',
    },
  ],

  // CHAPTER IV — What Remained Unsaid: 21 unanswered burdens after 3 years
  burdens: [
    {
      id: 'burden-1',
      text: '“Why?”',
    },
    {
      id: 'burden-2',
      text: '“Does making me jealous rajud para maka feel ka I’m still love you”',
    },
    {
      id: 'burden-3',
      text: '“I hate you!”',
    },
    {
      id: 'burden-4',
      text: '“kabaw ka lami kaayu ka pamalikasan sa imong ge buhat”',
    },
    {
      id: 'burden-5',
      text: '“I thought kasabot ka nako?”',
    },
    {
      id: 'burden-6',
      text: '“Nganu ika daghan man buhaton?”',
    },
    {
      id: 'burden-7',
      text: '“Really Brother treatment?!”',
    },
    {
      id: 'burden-8',
      text: '“Diba enough nga ge balhin kog section para ma comfortable nakas taw dito?!”',
    },
    {
      id: 'burden-9',
      text: '“Really defending him over me?”',
    },
    {
      id: 'burden-10',
      text: '“Nganu need pag rp account tas single posting ka dito and you just said lahi ka ditu?!”',
    },
    {
      id: 'burden-11',
      text: '“I need you when I can’t sleep, instead ge kasaban ko nimo, can you ask if okay ko?”',
    },
    {
      id: 'burden-12',
      text: '“I did everything and why naka feel ko its still minimum”',
    },
    {
      id: 'burden-13',
      text: '“why everytime mo lakaw ta sge kag talk niya and look sa iya house?”',
    },
    {
      id: 'burden-14',
      text: '“If ma ignore nako tanang uncomfortable nga taw para nimo, why can’t you?”',
    },
    {
      id: 'burden-15',
      text: '“Nganu karon paka naka realize?”',
    },
    {
      id: 'burden-16',
      text: '“Pa abton paba dre tanan para usa ka makabaw?”',
    },
    {
      id: 'burden-17',
      text: '“I always hear you para ma improve ko and our relationship, kadungog baka nako?”',
    },
    {
      id: 'burden-18',
      text: '“did you know I did this achievement not for me para ma naasad kay ikapakita about nako if naay mag ask about nako?”',
    },
    {
      id: 'burden-19',
      text: '“I am selfish, but with you? when?”',
    },
    {
      id: 'burden-20',
      text: '“Nganu maka feel ko wakoi space if mo open up ko?”',
    },
    {
      id: 'burden-21',
      text: '“Fuck you!”',
    },
  ],
};

/**
 * Builds an ordered array of single pages (always an even count) so that:
 * - Desktop renders balanced 2-page spreads (pages[2*i], pages[2*i + 1])
 * - Every chapter divider opens cleanly on a Left (even-indexed) page
 * - Mobile flips cleanly page-by-page
 */
export function buildBookLayout(data = memoriesData) {
  const pages = [];

  const ensureEvenPageIndex = (chapterKey) => {
    if (pages.length % 2 !== 0) {
      pages.push({
        id: `fleuron-${chapterKey}-${pages.length}`,
        type: 'fleuron',
        chapterKey,
      });
    }
  };

  // Spread 0: Epigraph (Left) + Table of Contents (Right)
  pages.push({
    id: 'epigraph',
    type: 'epigraph',
    meta: data.bookMeta,
  });

  const tocPage = {
    id: 'toc',
    type: 'toc',
    chapters: {},
  };
  pages.push(tocPage);

  // CHAPTER I: What Are Forgotten
  ensureEvenPageIndex('forgotten');
  const ch1PageIndex = pages.length;
  pages.push({
    id: 'chapter-1-intro',
    type: 'chapter-intro',
    numeral: 'I',
    title: 'What Are Forgotten',
    subtitle: 'Pictures of us',
    note: 'Faces and moments that belong to yesterday—already softening into grain and paper.',
    chapterKey: 'forgotten',
  });

  data.forgotten.forEach((item, idx) => {
    pages.push({
      id: item.id || `forgotten-${idx}`,
      type: 'photo',
      mode: 'forgotten',
      item,
      indexInChapter: idx + 1,
      totalInChapter: data.forgotten.length,
      chapterKey: 'forgotten',
    });
  });

  // CHAPTER II: What Still Remains
  ensureEvenPageIndex('remains');
  const ch2PageIndex = pages.length;
  pages.push({
    id: 'chapter-2-intro',
    type: 'chapter-intro',
    numeral: 'II',
    title: 'What Still Remains',
    subtitle: 'Places we have been together',
    note: 'Streets, windows, and coastlines do not grieve; they simply remain as they were.',
    chapterKey: 'remains',
  });

  data.remains.forEach((item, idx) => {
    pages.push({
      id: item.id || `remains-${idx}`,
      type: 'photo',
      mode: 'remains',
      item,
      indexInChapter: idx + 1,
      totalInChapter: data.remains.length,
      chapterKey: 'remains',
    });
  });

  // CHAPTER III: Words Torn Apart (grouped up to 2 slips per page)
  ensureEvenPageIndex('words');
  const ch3PageIndex = pages.length;
  pages.push({
    id: 'chapter-3-intro',
    type: 'chapter-intro',
    numeral: 'III',
    title: 'What Was Said',
    subtitle: 'Words torn apart after the end',
    note: 'Sentences spoken in certainty that could not survive the parting. Touch a slip—or turn the page—to let them tear apart.',
    chapterKey: 'words',
  });

  for (let i = 0; i < data.words.length; i += 2) {
    const pair = data.words.slice(i, i + 2);
    pages.push({
      id: `words-page-${i}`,
      type: 'words',
      slips: pair,
      chapterKey: 'words',
    });
  }

  // CHAPTER IV: What Remained Unsaid (grouped up to 3 notes per page)
  ensureEvenPageIndex('burdens');
  const ch4PageIndex = pages.length;
  pages.push({
    id: 'chapter-4-intro',
    type: 'chapter-intro',
    numeral: 'IV',
    title: 'What Remained Unsaid',
    subtitle: 'Three years, no answers',
    note: 'Questions and heavy thoughts carried on my end without an answer—already burned at the edges before these pages were ever closed.',
    chapterKey: 'burdens',
  });

  const burdensList = data.burdens || [];
  for (let i = 0; i < burdensList.length; i += 3) {
    const group = burdensList.slice(i, i + 3);
    pages.push({
      id: `burdens-page-${i}`,
      type: 'burdens',
      slips: group,
      startNumber: i + 1,
      chapterKey: 'burdens',
    });
  }

  // FINAL SPREAD: Reflection (Left) + Closure Ritual (Right)
  ensureEvenPageIndex('closure');
  const closurePageIndex = pages.length;
  pages.push({
    id: 'colophon-reflection',
    type: 'reflection',
    meta: data.bookMeta,
    chapterKey: 'closure',
  });

  pages.push({
    id: 'closure-ritual',
    type: 'closure',
    meta: data.bookMeta,
    totalWords: data.words.length,
    chapterKey: 'closure',
  });

  tocPage.chapters = {
    forgotten: {
      numeral: 'I',
      title: 'What Are Forgotten',
      subtitle: `${data.forgotten.length} pictures of us`,
      pageIndex: ch1PageIndex,
      spreadIndex: Math.floor(ch1PageIndex / 2),
    },
    remains: {
      numeral: 'II',
      title: 'What Still Remains',
      subtitle: `${data.remains.length} places we have been`,
      pageIndex: ch2PageIndex,
      spreadIndex: Math.floor(ch2PageIndex / 2),
    },
    words: {
      numeral: 'III',
      title: 'What Was Said',
      subtitle: 'Words torn apart',
      pageIndex: ch3PageIndex,
      spreadIndex: Math.floor(ch3PageIndex / 2),
    },
    burdens: {
      numeral: 'IV',
      title: 'What Remained Unsaid',
      subtitle: 'Three years, no answers',
      pageIndex: ch4PageIndex,
      spreadIndex: Math.floor(ch4PageIndex / 2),
    },
    closure: {
      numeral: 'V',
      title: 'Leaving It Here',
      subtitle: 'Before the year ends',
      pageIndex: closurePageIndex,
      spreadIndex: Math.floor(closurePageIndex / 2),
    },
  };

  pages.forEach((p, idx) => {
    p.pageNumber = idx + 1;
  });

  const spreads = [];
  for (let i = 0; i < pages.length; i += 2) {
    spreads.push({
      index: i / 2,
      left: pages[i],
      right: pages[i + 1],
    });
  }

  return {
    pages,
    spreads,
    chapters: tocPage.chapters,
  };
}
