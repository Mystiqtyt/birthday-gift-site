import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, Volume2, VolumeX, Upload } from 'lucide-react';
import type { MediaAsset } from '../data/presentation';
import { SITE_CONFIG } from '../data/presentation';
import { IconSwap, PRESS_SCALE_CLASS } from './MotionPrimitives';

interface MediaSlotProps {
  asset: MediaAsset;
  kind: 'image' | 'video';
  className?: string;
  romantic?: boolean;
  compact?: boolean;
}

export const MediaSlot: React.FC<MediaSlotProps> = ({
  asset,
  kind,
  className = '',
  romantic = false,
  compact = false,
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
      className={`relative overflow-hidden ${
        romantic ? 'bg-[#120714]' : 'bg-[#0C0714]'
      } ${className}`}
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
            className="h-full w-full object-cover outline outline-1 -outline-offset-1 outline-white/10"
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
            <div className="glass-pill absolute right-4 bottom-4 flex items-center gap-1.5 rounded-full p-1.5">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Пауза' : 'Воспроизвести'}
                className={`glass-btn-primary relative flex h-10 w-10 items-center justify-center rounded-full text-white ${PRESS_SCALE_CLASS}`}
              >
                <IconSwap activeKey={isPlaying ? 'pause' : 'play'}>
                  {isPlaying ? (
                    <Pause className="h-4 w-4" strokeWidth={1.75} />
                  ) : (
                    <Play className="h-4 w-4 translate-x-0.5" strokeWidth={1.75} />
                  )}
                </IconSwap>
              </button>
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? 'Включить звук' : 'Выключить звук'}
                className={`relative flex h-10 w-10 items-center justify-center rounded-full text-[#F8F4FC] hover:bg-white/10 ${PRESS_SCALE_CLASS}`}
              >
                <IconSwap activeKey={isMuted ? 'muted' : 'unmuted'}>
                  {isMuted ? (
                    <VolumeX className="h-4 w-4" strokeWidth={1.75} />
                  ) : (
                    <Volume2 className="h-4 w-4" strokeWidth={1.75} />
                  )}
                </IconSwap>
              </button>
            </div>
          </div>
        )
      ) : (
        <div
          className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden p-6 ${
            romantic
              ? 'bg-[radial-gradient(85%_70%_at_25%_22%,rgba(168,56,224,0.34),transparent_60%),radial-gradient(85%_70%_at_80%_78%,rgba(225,29,72,0.38),transparent_62%),linear-gradient(155deg,#0B0611_0%,#250A2E_52%,#420A21_100%)]'
              : 'bg-[radial-gradient(85%_70%_at_25%_22%,rgba(124,42,232,0.38),transparent_60%),radial-gradient(85%_70%_at_80%_78%,rgba(212,25,44,0.36),transparent_62%),linear-gradient(155deg,#09060E_0%,#1C0A33_52%,#3A091B_100%)]'
          }`}
        >
          <div
            aria-hidden="true"
            className={`pointer-events-none relative flex items-center justify-center ${
              compact ? 'mb-3 h-24 w-28' : 'mb-5 h-36 w-40'
            }`}
          >
            <div className="glass-pane-echo absolute h-full w-full -translate-x-3 -translate-y-2.5 rotate-[-5deg] rounded-[20px]" />
            <div className="glass-pane-echo absolute h-full w-full translate-x-3 translate-y-2.5 rotate-[4deg] rounded-[20px]" />
            <div
              className={`${
                romantic ? 'glass-panel-rose' : 'glass-panel'
              } relative flex h-full w-full items-center justify-center rounded-[20px]`}
            >
              <div
                className={`h-12 w-12 rounded-full ${
                  romantic
                    ? 'bg-[radial-gradient(circle_at_35%_35%,rgba(255,190,214,0.8),rgba(190,24,93,0.65)_55%,rgba(30,8,28,0.9))]'
                    : 'bg-[radial-gradient(circle_at_35%_35%,rgba(216,180,254,0.75),rgba(200,22,50,0.6)_55%,rgba(18,8,30,0.9))]'
                } shadow-[inset_0_1px_2px_rgba(255,255,255,0.45),0_10px_22px_-8px_rgba(0,0,0,0.75)]`}
              />
            </div>
          </div>

          <span
            className={`tabular-nums text-xs font-medium tracking-[0.04em] ${
              romantic ? 'text-[#E6C6D6]' : 'text-[#CFC3E0]'
            }`}
          >
            {asset.slotLabel}
          </span>

          {SITE_CONFIG.previewMode && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`glass-btn-soft mt-3 inline-flex min-h-[42px] items-center gap-2 rounded-full px-4 py-2 text-xs font-medium ${PRESS_SCALE_CLASS}`}
            >
              <Upload className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{kind === 'image' ? 'Выбрать фото' : 'Выбрать видео'}</span>
            </button>
          )}
        </div>
      )}

      {!hasError && SITE_CONFIG.previewMode && (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className={`glass-pill absolute top-3 right-3 min-h-[36px] rounded-full px-3.5 py-1.5 text-xs font-medium text-[#F8F4FC] ${PRESS_SCALE_CLASS}`}
        >
          Заменить
        </button>
      )}
    </div>
  );
};
