import { useMemo, useRef } from 'react';
import { motion } from 'framer-motion';

// Deterministically computes a realistic jagged vertical tear seam from a string ID
function createTearPolygons(seedString) {
  let hash = 2166136261;
  for (let i = 0; i < seedString.length; i++) {
    hash ^= seedString.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const nextRand = () => {
    hash += hash << 13;
    hash ^= hash >>> 7;
    hash += hash << 3;
    hash ^= hash >>> 17;
    hash += hash << 5;
    return ((hash >>> 0) % 1000) / 1000;
  };

  const steps = 10;
  const seamPoints = [];
  for (let i = 0; i <= steps; i++) {
    const y = Math.round((i / steps) * 100);
    const jitter = (nextRand() - 0.5) * 9.5; // +/- ~4.75% jagged tear
    const x = Number((50 + jitter).toFixed(1));
    seamPoints.push({ x, y });
  }

  const forwardSeam = seamPoints.map((p) => `${p.x}% ${p.y}%`).join(', ');
  const reverseSeam = [...seamPoints]
    .reverse()
    .map((p) => `${p.x}% ${p.y}%`)
    .join(', ');

  // Slightly wider inner core to expose raw pale paper fibers along the rip
  const forwardFiber = seamPoints
    .map((p) => `${Math.min(99, p.x + 1.4).toFixed(1)}% ${p.y}%`)
    .join(', ');
  const reverseFiber = [...seamPoints]
    .reverse()
    .map((p) => `${Math.max(1, p.x - 1.4).toFixed(1)}% ${p.y}%`)
    .join(', ');

  const tiltDir = nextRand() > 0.5 ? 1 : -1;

  return {
    leftClip: `polygon(0% 0%, ${forwardSeam}, 0% 100%)`,
    rightClip: `polygon(${ seamPoints[0].x }% 0%, 100% 0%, 100% 100%, ${
      seamPoints[seamPoints.length - 1].x
    }% 100%, ${reverseSeam})`,
    leftFiberClip: `polygon(0% 0%, ${forwardFiber}, 0% 100%)`,
    rightFiberClip: `polygon(${Math.max(1, seamPoints[0].x - 1.4).toFixed(
      1
    )}% 0%, 100% 0%, 100% 100%, ${Math.max(
      1,
      seamPoints[seamPoints.length - 1].x - 1.4
    ).toFixed(1)}% 100%, ${reverseFiber})`,
    tiltDir,
  };
}

function SlipContent({ slip }) {
  return (
    <div className="quote-slip-paper relative flex min-h-[124px] w-full flex-col items-center justify-center border border-[#dfd1bc]/80 px-6 py-5 text-center">
      <p className="font-hand text-[24px] leading-[1.35] text-ink sm:text-[26px]">
        {slip.text}
      </p>
      {slip.context && (
        <span className="mt-2.5 font-typewriter text-[9.5px] tracking-[0.1em] uppercase text-ink-faint">
          {slip.context}
        </span>
      )}
    </div>
  );
}

export function TornQuoteSlip({ slip, isTorn, onTear }) {
  const dragStartRef = useRef(null);
  const geometry = useMemo(() => createTearPolygons(slip.id), [slip.id]);

  const triggerTear = () => {
    if (!isTorn) {
      onTear(slip.id);
    }
  };

  const handlePointerDown = (e) => {
    e.stopPropagation();
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e) => {
    if (!dragStartRef.current || isTorn) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    if (Math.hypot(dx, dy) > 16) {
      dragStartRef.current = null;
      triggerTear();
    }
  };

  const handlePointerUp = (e) => {
    e.stopPropagation();
    dragStartRef.current = null;
  };

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onClick={(e) => {
        e.stopPropagation();
        triggerTear();
      }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          triggerTear();
        }
      }}
      aria-label={isTorn ? `Torn quote: ${slip.text}` : `Tear apart quote: ${slip.text}`}
      className={`group relative w-full select-none focus:outline-none ${
        isTorn ? 'cursor-default' : 'cursor-pointer'
      }`}
    >
      {/* Subtle hover tear cue when still intact */}
      {!isTorn && (
        <div className="pointer-events-none absolute -top-2.5 right-2 z-20 rounded-sm bg-[#efe5d6] px-1.5 py-0.5 font-serif text-[10px] italic text-ink-faint opacity-0 shadow-xs transition-opacity duration-300 group-hover:opacity-100">
          touch or drag to tear
        </div>
      )}

      {/* Faint center stress line preview on hover before tearing */}
      {!isTorn && (
        <div
          className="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-[1px] -translate-x-1/2 border-l border-dashed border-ink/0 transition-colors duration-300 group-hover:border-ink/20"
          aria-hidden="true"
        />
      )}

      <div className="relative w-full">
        {/* LEFT HALF */}
        <motion.div
          initial={false}
          animate={
            isTorn
              ? {
                  x: -13,
                  y: 4 * geometry.tiltDir,
                  rotate: -4.2,
                }
              : { x: 0, y: 0, rotate: 0 }
          }
          transition={{ type: 'spring', stiffness: 210, damping: 20 }}
          style={{
            filter: isTorn
              ? 'drop-shadow(0 6px 8px rgba(34, 21, 12, 0.17))'
              : 'drop-shadow(0 2px 5px rgba(34, 21, 12, 0.09))',
          }}
          className="relative w-full"
        >
          {/* Raw fibrous white paper core exposed along the rip */}
          {isTorn && (
            <div
              style={{ clipPath: geometry.leftFiberClip }}
              className="pointer-events-none absolute inset-0 bg-[#fffdf9]"
              aria-hidden="true"
            />
          )}
          <div style={{ clipPath: geometry.leftClip }}>
            <SlipContent slip={slip} />
          </div>
        </motion.div>

        {/* RIGHT HALF (overlaid in exact alignment when intact, separates when torn) */}
        <motion.div
          initial={false}
          animate={
            isTorn
              ? {
                  x: 15,
                  y: 8,
                  rotate: 5.1,
                }
              : { x: 0, y: 0, rotate: 0 }
          }
          transition={{ type: 'spring', stiffness: 195, damping: 19 }}
          style={{
            filter: isTorn
              ? 'drop-shadow(0 7px 10px rgba(34, 21, 12, 0.18))'
              : 'none',
          }}
          className="pointer-events-none absolute inset-0 w-full"
        >
          {isTorn && (
            <div
              style={{ clipPath: geometry.rightFiberClip }}
              className="pointer-events-none absolute inset-0 bg-[#fffdf9]"
              aria-hidden="true"
            />
          )}
          <div style={{ clipPath: geometry.rightClip }}>
            <SlipContent slip={slip} />
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default function WordsPage({ slips, tornMap, onTearSlip }) {
  return (
    <div className="flex h-full flex-col justify-between px-6 py-7 sm:px-9 sm:py-9">
      <div className="flex items-center justify-between font-display text-[10px] tracking-[0.28em] uppercase text-ink-faint/75">
        <span>What Was Said</span>
        <span>Fragments</span>
      </div>

      <div className="my-auto flex flex-col gap-7 px-1">
        {slips.map((slip) => (
          <TornQuoteSlip
            key={slip.id}
            slip={slip}
            isTorn={Boolean(tornMap[slip.id])}
            onTear={onTearSlip}
          />
        ))}
      </div>

      <p className="text-center font-serif text-[11px] italic text-ink-faint/75">
        {slips.every((s) => tornMap[s.id])
          ? 'Torn apart, left where they fell'
          : 'Touch to tear — or turn the page and watch them break apart'}
      </p>
    </div>
  );
}
