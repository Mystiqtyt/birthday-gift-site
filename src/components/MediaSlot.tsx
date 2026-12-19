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
        romantic ? 'bg-[#181111]' : 'bg-[#161312]'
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
                className={`glass-btn-primary relative flex h-10 w-10 items-center justify-center rounded-full ${PRESS_SCALE_CLASS}`}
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
                className={`relative flex h-10 w-10 items-center justify-center rounded-full text-[#E9E1DE] hover:bg-[#2D2928] ${PRESS_SCALE_CLASS}`}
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
              ? 'bg-[radial-gradient(85%_70%_at_25%_22%,rgba(255,180,161,0.2),transparent_60%),radial-gradient(85%_70%_at_80%_78%,rgba(140,68,66,0.28),transparent_62%),#161111]'
              : 'bg-[radial-gradient(85%_70%_at_25%_22%,rgba(224,122,95,0.2),transparent_60%),radial-gradient(85%_70%_at_80%_78%,rgba(104,62,51,0.26),transparent_62%),#120F0E]'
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
                className="h-12 w-12 rounded-full bg-[radial-gradient(circle_at_35%_35%,rgba(255,219,210,0.85),rgba(224,122,95,0.58)_55%,rgba(28,23,21,0.9))] shadow-[inset_0_1px_2px_rgba(242,233,228,0.4),0_10px_22px_-8px_rgba(0,0,0,0.75)]"
              />
            </div>
          </div>

          <span className="font-mono-code tabular-nums text-xs font-medium tracking-[0.04em] text-[#DBC1BA]">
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
          className={`glass-pill absolute top-3 right-3 min-h-[36px] rounded-full px-3.5 py-1.5 text-xs font-medium text-[#E9E1DE] ${PRESS_SCALE_CLASS}`}
        >
          Заменить
        </button>
      )}
    </div>
  );
};
