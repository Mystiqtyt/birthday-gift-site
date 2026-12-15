import React, { useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { SITE_CONFIG } from '../data/presentation';

export const AudioToggle: React.FC = () => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [missing, setMissing] = useState(false);

  const toggle = () => {
    const el = audioRef.current;
    if (!el || missing) return;
    if (el.paused) {
      el.play()
        .then(() => setPlaying(true))
        .catch(() => setMissing(true));
    } else {
      el.pause();
      setPlaying(false);
    }
  };

  return (
    <>
      <audio
        ref={audioRef}
        src={SITE_CONFIG.soundtrackSrc}
        loop
        preload="none"
        onError={() => setMissing(true)}
      />
      <button
        type="button"
        onClick={toggle}
        disabled={missing}
        aria-label={playing ? 'Выключить звук' : 'Включить звук'}
        title={missing ? 'Добавьте public/media/audio/theme.mp3' : undefined}
        className={`flex h-10 w-10 items-center justify-center rounded-full backdrop-blur-sm transition-colors ${
          playing
            ? 'bg-[#D4192C] text-white'
            : 'bg-[#09070C]/55 text-[#F4EFF8]/85 hover:bg-[#1D1033]'
        } disabled:opacity-35`}
      >
        {playing ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
      </button>
    </>
  );
};
