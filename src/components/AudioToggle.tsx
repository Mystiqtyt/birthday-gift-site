import React, { useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { SITE_CONFIG } from '../data/presentation';
import { IconSwap, PRESS_SCALE_CLASS } from './MotionPrimitives';

interface AudioToggleProps {
  romantic?: boolean;
}

export const AudioToggle: React.FC<AudioToggleProps> = ({ romantic = false }) => {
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
        className={`relative flex h-9 w-9 items-center justify-center rounded-full ${PRESS_SCALE_CLASS} disabled:cursor-not-allowed disabled:opacity-40 ${
          playing
            ? romantic
              ? 'glass-btn-rose text-white'
              : 'glass-btn-primary text-white'
            : romantic
              ? 'text-[#E6C6D6] hover:bg-white/10 hover:text-[#FDF2F7]'
              : 'text-[#CFC3E0] hover:bg-white/10 hover:text-[#F8F4FC]'
        }`}
      >
        <IconSwap activeKey={playing ? 'on' : 'off'}>
          {playing ? (
            <Volume2 className="h-4 w-4" strokeWidth={1.75} />
          ) : (
            <VolumeX className="h-4 w-4" strokeWidth={1.75} />
          )}
        </IconSwap>
      </button>
    </>
  );
};
