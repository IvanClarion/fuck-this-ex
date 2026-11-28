import { useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import PaperFilters from './components/PaperFilters.jsx';
import Book from './components/Book.jsx';
import { soundEngine } from './utils/soundEngine.js';

export default function App() {
  const [muted, setMuted] = useState(() => soundEngine.isMuted());
  const [isBookSealed, setIsBookSealed] = useState(false);

  const handleToggleMute = () => {
    const nextMuted = soundEngine.toggleMute();
    setMuted(nextMuted);
  };

  return (
    <main
      className={`relative flex h-screen w-screen items-center justify-center overflow-hidden transition-colors duration-1000 ${
        isBookSealed ? 'desk-surface-dimmed' : 'desk-surface'
      }`}
    >
      <PaperFilters />

      <Book onSealedChange={setIsBookSealed} />

      {/* Single whisper-quiet sound toggle in far corner — zero banners or chrome */}
      <button
        type="button"
        onClick={handleToggleMute}
        title={muted ? 'Unmute paper sound' : 'Mute paper sound'}
        aria-label={muted ? 'Unmute paper sound' : 'Mute paper sound'}
        className="fixed right-5 bottom-4 z-50 cursor-pointer p-2 text-[#bfa276]/30 transition-colors hover:text-[#bfa276]/75 focus:outline-none"
      >
        {muted ? <VolumeX size={15} strokeWidth={1.5} /> : <Volume2 size={15} strokeWidth={1.5} />}
      </button>
    </main>
  );
}
