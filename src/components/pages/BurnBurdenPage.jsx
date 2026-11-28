import { useMemo } from 'react';

// Deterministically creates an organic singed / burnt-edge outer polygon per card ID
function createSingedPolygon(seedString) {
  let hash = 2166136261;
  for (let i = 0; i < seedString.length; i++) {
    hash ^= seedString.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const rand = () => {
    hash += hash << 13;
    hash ^= hash >>> 7;
    hash += hash << 3;
    hash ^= hash >>> 17;
    hash += hash << 5;
    return ((hash >>> 0) % 1000) / 1000;
  };

  const pts = [];
  // Top edge (left -> right) with singed notches
  const topSteps = 9;
  for (let i = 0; i <= topSteps; i++) {
    const x = i === 0 ? 1.2 + rand() * 2.2 : i === topSteps ? 96.6 + rand() * 2.2 : (i / topSteps) * 100;
    const y = i === 0 || i === topSteps ? 3.5 + rand() * 5.5 : rand() * 3.8;
    pts.push(`${x.toFixed(1)}% ${y.toFixed(1)}%`);
  }
  // Right edge (top -> bottom)
  for (let i = 1; i <= 3; i++) {
    const x = 97.2 + rand() * 2.6;
    const y = (i / 4) * 100;
    pts.push(`${x.toFixed(1)}% ${y.toFixed(1)}%`);
  }
  // Bottom edge (right -> left) with singed corners
  for (let i = topSteps; i >= 0; i--) {
    const x = i === 0 ? 1.4 + rand() * 2.4 : i === topSteps ? 96.4 + rand() * 2.4 : (i / topSteps) * 100;
    const y = i === 0 || i === topSteps ? 91.5 + rand() * 5.0 : 96.2 + rand() * 3.8;
    pts.push(`${x.toFixed(1)}% ${y.toFixed(1)}%`);
  }
  // Left edge (bottom -> top)
  for (let i = 3; i >= 1; i--) {
    const x = rand() * 2.8;
    const y = (i / 4) * 100;
    pts.push(`${x.toFixed(1)}% ${y.toFixed(1)}%`);
  }

  const tilt = Number(((rand() - 0.5) * 1.3).toFixed(2));
  return {
    clipPath: `polygon(${pts.join(', ')})`,
    charRimClip: `polygon(${pts.join(', ')})`,
    tilt,
  };
}

function getTextSizeClass(text = '') {
  const len = text.length;
  if (len <= 22) return 'text-[23px] sm:text-[25px] leading-[1.25]';
  if (len <= 68) return 'text-[18.5px] sm:text-[20px] leading-[1.28]';
  return 'text-[16px] sm:text-[17.5px] leading-[1.24]';
}

export function BurnBurdenSlip({ slip, numberLabel }) {
  const geometry = useMemo(() => createSingedPolygon(slip.id), [slip.id]);

  return (
    <div
      style={{
        transform: `rotate(${geometry.tilt}deg)`,
        filter: 'drop-shadow(0 4px 7px rgba(24, 13, 7, 0.22))',
      }}
      className="relative w-full select-none"
    >
      {/* Outer charred carbon rim peeking around singed edges */}
      <div
        style={{ clipPath: geometry.charRimClip }}
        className="bg-[#23140d] p-[2px]"
      >
        {/* Scorched aged paper interior — static, already burned */}
        <div
          style={{ clipPath: geometry.clipPath }}
          className="burden-scorched-card relative flex min-h-[92px] flex-col justify-between px-5 py-2.5 sm:px-6 sm:py-3"
        >
          <div className="flex items-center justify-between font-typewriter text-[8.5px] tracking-[0.14em] uppercase text-[#5e4636]/80">
            <span>#{numberLabel}</span>
            <span>unanswered</span>
          </div>

          <p
            className={`my-auto py-1 text-center font-hand text-[#221710] ${getTextSizeClass(
              slip.text
            )}`}
          >
            {slip.text}
          </p>

          <div className="h-1" />
        </div>
      </div>
    </div>
  );
}

export default function BurnBurdenPage({ slips, startNumber = 1 }) {
  return (
    <div className="flex h-full flex-col justify-between px-6 py-6 sm:px-9 sm:py-8">
      <div className="flex items-center justify-between font-display text-[10px] tracking-[0.26em] uppercase text-ink-faint/75">
        <span>What Remained Unsaid</span>
        <span>3 Years</span>
      </div>

      <div className="my-auto flex flex-col gap-3.5 px-0.5">
        {slips.map((slip, idx) => (
          <BurnBurdenSlip
            key={slip.id}
            slip={slip}
            numberLabel={String(startNumber + idx).padStart(2, '0')}
          />
        ))}
      </div>

      <p className="text-center font-serif text-[11px] italic text-ink-faint/75">
        Scorched and left unanswered after three years
      </p>
    </div>
  );
}
