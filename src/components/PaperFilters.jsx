export default function PaperFilters() {
  return (
    <svg className="pointer-events-none fixed h-0 w-0 opacity-0" aria-hidden="true">
      <defs>
        {/* Subtle organic deckle / rough paper edge filter */}
        <filter id="rough-paper-edge" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.04"
            numOctaves="3"
            seed="7"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="2.2"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>

        {/* Analog film grain filter for vintage prints */}
        <filter id="vintage-film-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.75"
            numOctaves="2"
            stitchTiles="stitch"
            result="grain"
          />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.18
                    0 0 0 0 0.14
                    0 0 0 0 0.10
                    0 0 0 0.08 0"
            in="grain"
            result="tintedGrain"
          />
          <feComposite in="tintedGrain" in2="SourceGraphic" operator="over" />
        </filter>
      </defs>
    </svg>
  );
}
