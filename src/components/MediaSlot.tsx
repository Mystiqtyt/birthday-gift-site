import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, Volume2, VolumeX } from 'lucide-react';
import type { MediaAsset } from '../data/presentation';
import { SITE_CONFIG } from '../data/presentation';

interface MediaSlotProps {
  asset: MediaAsset;
  kind: 'image' | 'video';
  className?: string;
  romantic?: boolean;
}

export const MediaSlot: React.FC<MediaSlotProps> = ({
  asset,
  kind,
  className = '',
  romantic = false,
}) => {
  const [localUrl, setLocalUrl] = useState<string | null>(null);
  const [hasError, setHasError] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const activeSrc = localUrl ?? asset.src;

  useEffect(() => {
    return () => {
      if (localUrl) URL.revokeObjectURL(localUrl);
    };
  }, [localUrl]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (localUrl) URL.revokeObjectURL(localUrl);
    setLocalUrl(URL.createObjectURL(file));
    setHasError(false);
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
  };

  return (
    <div
      className={`relative overflow-hidden ${romantic ? 'romantic-surface-soft' : 'bg-[#130B20]'} ${className}`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept={kind === 'image' ? 'image/*' : 'video/*'}
        onChange={handleFileChange}
        className="sr-only"
        aria-label={`Загрузить ${asset.slotLabel}`}
      />

      {!hasError ? (
        kind === 'image' ? (
          <img
            src={activeSrc}
            alt={asset.alt}
            loading="lazy"
            onError={() => setHasError(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="relative h-full w-full">
            <video
              ref={videoRef}
              src={activeSrc}
              playsInline
              loop
              muted={isMuted}
              onClick={togglePlay}
              onError={() => setHasError(true)}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              className="h-full w-full cursor-pointer object-cover"
            />
            <div className="absolute right-4 bottom-20 flex items-center gap-2">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Пауза' : 'Воспроизвести'}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-[#09070C]/75 text-[#F4EFF8] backdrop-blur-sm transition-colors hover:bg-[#D4192C]"
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-0.5" />}
              </button>
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? 'Включить звук' : 'Выключить звук'}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-[#09070C]/75 text-[#F4EFF8] backdrop-blur-sm transition-colors hover:bg-[#5C249E]"
              >
                {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
            </div>
          </div>
        )
      ) : (
        /* Quiet darkroom / velvet placeholder — zero clutter */
        <div
          className={`flex h-full w-full flex-col items-center justify-center gap-3 p-6 ${
            romantic ? 'romantic-surface-soft' : 'bg-[#130B20]'
          }`}
        >
          <span className={`text-xs ${romantic ? 'text-[#E4BAC9]' : 'text-[#A496B8]'}`}>
            {asset.slotLabel}
          </span>
          {SITE_CONFIG.previewMode && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`min-h-[40px] rounded-[6px] border px-4 py-2 text-xs transition-colors ${
                romantic
                  ? 'border-[rgba(242,184,198,0.34)] text-[#FDF2F6] hover:border-[#B8294D] hover:bg-[#B8294D]'
                  : 'border-[rgba(158,122,212,0.3)] text-[#F4EFF8] hover:border-[#D4192C] hover:bg-[#D4192C]'
              }`}
            >
              {kind === 'image' ? 'Выбрать фото' : 'Выбрать видео'}
            </button>
          )}
        </div>
      )}

      {!hasError && SITE_CONFIG.previewMode && (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className={`absolute right-3 bottom-3 rounded-[6px] px-3 py-1.5 text-[11px] backdrop-blur-sm transition-colors ${
            romantic
              ? 'bg-[#1B0916]/75 text-[#FDF2F6] hover:bg-[#B8294D]'
              : 'bg-[#09070C]/70 text-[#F4EFF8] hover:bg-[#D4192C]'
          }`}
        >
          Заменить
        </button>
      )}
    </div>
  );
};
