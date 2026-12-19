import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Fingerprint,
  Pause,
  Play,
  RotateCw,
  Upload,
} from 'lucide-react';
import type {
  CapsuleConfig,
  CounterConfig,
  CouponItem,
  ExcuseWheelConfig,
  LieDetectorConfig,
  RunawayConfig,
  VoiceNoteItem,
} from '../data/presentation';
import { SITE_CONFIG } from '../data/presentation';
import { playDrumTick, playErrorThud, playUnlockClick } from '../utils/sound';
import {
  IconSwap,
  MOTION_SPRING_INDICATOR,
  MOTION_SPRING_SWAP,
  PRESS_SCALE_CLASS,
} from './MotionPrimitives';

/* -------------------------------------------------------------------------- */
/* 1. RUNAWAY BUTTON SLIDE                                                    */
/* -------------------------------------------------------------------------- */

const DODGE_POSITIONS: ReadonlyArray<{ x: number; y: number }> = [
  { x: 64, y: 10 },
  { x: -66, y: 52 },
  { x: 54, y: 86 },
  { x: -58, y: 10 },
  { x: 0, y: 92 },
  { x: -68, y: 72 },
];

export const RunawaySlide: React.FC<{
  title?: string;
  config: RunawayConfig;
}> = ({ title, config }) => {
  const [accepted, setAccepted] = useState(false);
  const [dodgeCount, setDodgeCount] = useState(0);
  const reduce = useReducedMotion();

  const pos =
    dodgeCount === 0
      ? { x: 0, y: 0 }
      : DODGE_POSITIONS[(dodgeCount - 1) % DODGE_POSITIONS.length];

  const declineText =
    dodgeCount === 0
      ? config.declineLabel
      : config.declineTaunts[(dodgeCount - 1) % config.declineTaunts.length];

  const triggerDodge = () => {
    if (accepted) return;
    playDrumTick();
    setDodgeCount((c) => c + 1);
  };

  return (
    <div className="flex h-full w-full flex-col justify-center px-5 pt-[calc(max(14px,env(safe-area-inset-top))+68px)] pb-[calc(max(20px,env(safe-area-inset-bottom))+68px)] md:pb-8">
      {title && (
        <h2 className="font-display text-balance mb-7 text-[27px] font-extrabold leading-[1.1] tracking-[-0.03em] text-[#F8F4FC]">
          {title}
        </h2>
      )}

      <AnimatePresence initial={false} mode="wait">
        {!accepted ? (
          <motion.div
            key="choices"
            exit={
              reduce
                ? { opacity: 0, transition: { duration: 0.15, ease: 'easeOut' } }
                : {
                    opacity: 0,
                    y: -12,
                    filter: 'blur(4px)',
                    transition: { duration: 0.15, ease: 'easeOut' },
                  }
            }
            className="glass-panel flex flex-col items-center gap-4 rounded-[26px] p-5"
          >
            <button
              type="button"
              onClick={() => {
                playUnlockClick();
                navigator.vibrate?.(25);
                setAccepted(true);
              }}
              className={`glass-btn-primary font-display min-h-[54px] w-full rounded-full px-5 text-xs font-bold tracking-[0.08em] uppercase ${PRESS_SCALE_CLASS}`}
            >
              {config.acceptLabel}
            </button>

            <div className="glass-well relative flex h-[156px] w-full items-start justify-center overflow-hidden rounded-[18px] pt-3">
              <motion.button
                type="button"
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') triggerDodge();
                }}
                onClick={triggerDodge}
                animate={reduce ? { x: 0, y: 0 } : { x: pos.x, y: pos.y }}
                transition={MOTION_SPRING_SWAP}
                className={`glass-btn-soft min-h-[46px] rounded-full px-5 text-sm font-semibold text-[#F8F4FC] ${PRESS_SCALE_CLASS}`}
              >
                {declineText}
              </motion.button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="accepted"
            role="status"
            aria-live="polite"
            initial={
              reduce
                ? { opacity: 0 }
                : { opacity: 0, y: 12, scale: 0.98, filter: 'blur(4px)' }
            }
            animate={
              reduce
                ? { opacity: 1, transition: { duration: 0.15, ease: 'easeOut' } }
                : {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    filter: 'blur(0px)',
                    transition: { duration: 0.3, ease: 'easeOut' },
                  }
            }
            className="glass-panel rounded-[26px] p-6"
          >
            <span
              className="mb-4 block h-[3px] w-10 rounded-full bg-gradient-to-r from-[#A855F7] to-[#F43F5E]"
              aria-hidden="true"
            />
            <p className="font-display text-pretty text-[19px] font-bold leading-[1.4] tracking-[-0.015em] text-[#F8F4FC]">
              {config.acceptedMessage}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. LIE DETECTOR SLIDE — Optical Hardware Rotary Dial + Staged Verdict      */
/* -------------------------------------------------------------------------- */

const SCAN_DURATION_MS = 1600;
const SCAN_RADIUS = 92;
const SCAN_CIRCUMFERENCE = 2 * Math.PI * SCAN_RADIUS;

export const LieDetectorSlide: React.FC<{
  title?: string;
  config: LieDetectorConfig;
}> = ({ title, config }) => {
  const [phase, setPhase] = useState<'idle' | 'scanning' | 'done'>('idle');
  const [progress, setProgress] = useState(0);

  const reduce = useReducedMotion();
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);
  const lastTickRef = useRef<number>(0);

  const stopScan = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    startRef.current = null;
  }, []);

  useEffect(() => stopScan, [stopScan]);

  const isTruth = config.verdictTone === 'truth';

  const finishScan = useCallback(() => {
    stopScan();
    setProgress(1);
    setPhase('done');
    if (isTruth) {
      playUnlockClick();
      navigator.vibrate?.(25);
    } else {
      playErrorThud();
      navigator.vibrate?.([35, 50, 35]);
    }
  }, [isTruth, stopScan]);

  const startScan = useCallback(() => {
    if (phase === 'done') return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      finishScan();
      return;
    }

    setPhase('scanning');
    startRef.current = performance.now();
    lastTickRef.current = 0;

    const frame = (now: number) => {
      if (startRef.current === null) return;
      const elapsed = now - startRef.current;
      const p = Math.min(1, elapsed / SCAN_DURATION_MS);
      setProgress(p);

      if (elapsed - lastTickRef.current >= 220) {
        lastTickRef.current = elapsed;
        playDrumTick();
      }

      if (p >= 1) {
        finishScan();
        return;
      }
      rafRef.current = window.requestAnimationFrame(frame);
    };

    rafRef.current = window.requestAnimationFrame(frame);
  }, [finishScan, phase]);

  const cancelScan = useCallback(() => {
    if (phase !== 'scanning') return;
    stopScan();
    setPhase('idle');
    setProgress(0);
  }, [phase, stopScan]);

  const stagedInitial = reduce ? { opacity: 0 } : { opacity: 0, y: 12, filter: 'blur(4px)' };
  const stagedAnimate = (step: number) =>
    reduce
      ? { opacity: 1, transition: { duration: 0.15, ease: 'easeOut' as const } }
      : {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          transition: { duration: 0.3, ease: 'easeOut' as const, delay: step * 0.1 },
        };

  return (
    <div className="flex h-full w-full flex-col items-center justify-center px-5 pt-[calc(max(14px,env(safe-area-inset-top))+68px)] pb-[calc(max(20px,env(safe-area-inset-bottom))+68px)] text-center md:pb-8">
      {title && (
        <h2 className="font-display text-balance mb-3 text-[27px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#F8F4FC]">
          {title}
        </h2>
      )}
      <p className="text-pretty mb-8 max-w-[316px] text-[14px] font-medium leading-[1.5] text-[#CFC3E0]">
        {config.prompt}
      </p>

      <AnimatePresence initial={false} mode="wait">
        {phase !== 'done' ? (
          <motion.div
            key="scanner"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.2, ease: 'easeOut' } }}
            exit={
              reduce
                ? { opacity: 0, transition: { duration: 0.15, ease: 'easeOut' } }
                : {
                    opacity: 0,
                    scale: 0.99,
                    y: -12,
                    filter: 'blur(4px)',
                    transition: { duration: 0.15, ease: 'easeOut' },
                  }
            }
            className="relative flex items-center justify-center"
          >
            <div
              aria-hidden="true"
              className="glass-pane-echo pointer-events-none absolute -inset-3 rounded-full"
            />
            <div className="glass-dial-housing relative flex h-[206px] w-[206px] items-center justify-center rounded-full">
              <svg
                aria-hidden="true"
                viewBox="0 0 206 206"
                className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
              >
                <defs>
                  <linearGradient id="scan-ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#A855F7" />
                    <stop offset="100%" stopColor="#F43F5E" />
                  </linearGradient>
                </defs>
                <circle
                  cx="103"
                  cy="103"
                  r={SCAN_RADIUS}
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.12)"
                  strokeWidth="3"
                />
                <circle
                  cx="103"
                  cy="103"
                  r={SCAN_RADIUS}
                  fill="none"
                  stroke="url(#scan-ring-grad)"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={SCAN_CIRCUMFERENCE}
                  strokeDashoffset={SCAN_CIRCUMFERENCE * (1 - progress)}
                />
              </svg>

              <motion.button
                type="button"
                aria-label={config.holdLabel}
                onPointerDown={(e) => {
                  if (e.button !== 0 && e.pointerType === 'mouse') return;
                  startScan();
                }}
                onPointerUp={cancelScan}
                onPointerLeave={cancelScan}
                onPointerCancel={cancelScan}
                onContextMenu={(e) => e.preventDefault()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    e.stopPropagation();
                    finishScan();
                  }
                }}
                animate={{ scale: phase === 'scanning' ? 0.96 : 1 }}
                transition={{ duration: 0.15, ease: 'easeOut' }}
                className={`relative flex h-[164px] w-[164px] select-none flex-col items-center justify-center gap-2.5 rounded-full transition-colors duration-150 ease-out ${
                  phase === 'scanning'
                    ? 'glass-btn-primary text-white'
                    : 'glass-dial-core text-[#F8F4FC]'
                }`}
              >
                <Fingerprint
                  className={`h-10 w-10 transition-colors duration-150 ease-out ${
                    phase === 'scanning' ? 'text-white' : 'text-[#F43F5E]'
                  }`}
                  strokeWidth={1.6}
                />
                <span className="font-display text-[11px] font-bold tracking-[0.08em] uppercase">
                  {phase === 'scanning' ? config.scanningLabel : config.holdLabel}
                </span>
              </motion.button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="verdict"
            role="status"
            aria-live="polite"
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={
              reduce
                ? { opacity: 0, transition: { duration: 0.15, ease: 'easeOut' } }
                : {
                    opacity: 0,
                    y: -12,
                    filter: 'blur(4px)',
                    transition: { duration: 0.15, ease: 'easeOut' },
                  }
            }
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="glass-panel w-full rounded-[26px] p-6 text-center"
          >
            <motion.div initial={stagedInitial} animate={stagedAnimate(0)}>
              <div className="mb-3 flex justify-center">
                <span
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-full ${
                    isTruth
                      ? 'bg-[#34D399]/15 text-[#34D399]'
                      : 'bg-[#FF4D6A]/15 text-[#FF4D6A]'
                  }`}
                >
                  {isTruth ? (
                    <CheckCircle2 className="h-5 w-5" strokeWidth={2} />
                  ) : (
                    <AlertCircle className="h-5 w-5" strokeWidth={2} />
                  )}
                </span>
              </div>
              <p
                className={`font-display text-balance text-[24px] font-extrabold tracking-[-0.02em] ${
                  isTruth ? 'text-[#34D399]' : 'text-[#FF4D6A]'
                }`}
              >
                {config.verdict}
              </p>
            </motion.div>

            <motion.p
              initial={stagedInitial}
              animate={stagedAnimate(1)}
              className="text-pretty mt-2.5 text-[14px] leading-[1.5] text-[#CFC3E0]"
            >
              {config.subline}
            </motion.p>

            <motion.div initial={stagedInitial} animate={stagedAnimate(2)}>
              <button
                type="button"
                onClick={() => {
                  setPhase('idle');
                  setProgress(0);
                }}
                className={`glass-btn-soft mt-5 min-h-[42px] rounded-full px-5 text-xs font-semibold text-[#F8F4FC] ${PRESS_SCALE_CLASS}`}
              >
                {config.retryLabel}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. EXCUSE WHEEL SLIDE — Optical Glass Single-Drum Instrument               */
/* -------------------------------------------------------------------------- */

export const ExcuseWheelSlide: React.FC<{
  title?: string;
  config: ExcuseWheelConfig;
}> = ({ title, config }) => {
  const [index, setIndex] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const reduce = useReducedMotion();
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const spin = () => {
    if (spinning || config.excuses.length < 2) return;

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let target = Math.floor(Math.random() * config.excuses.length);
    if (target === index) {
      target = (target + 1) % config.excuses.length;
    }

    if (reduced) {
      playUnlockClick();
      setIndex(target);
      return;
    }

    setSpinning(true);
    clearTimers();

    const totalSteps = 12;
    let elapsed = 0;

    for (let step = 1; step <= totalSteps; step++) {
      const delay = 48 + step * 16;
      elapsed += delay;
      const isLast = step === totalSteps;
      const id = window.setTimeout(() => {
        if (isLast) {
          setIndex(target);
          setSpinning(false);
          playUnlockClick();
          navigator.vibrate?.(20);
        } else {
          setIndex((prev) => (prev + 1) % config.excuses.length);
          playDrumTick();
        }
      }, elapsed);
      timersRef.current.push(id);
    }
  };

  const prevExcuse =
    config.excuses[(index - 1 + config.excuses.length) % config.excuses.length];
  const currentExcuse = config.excuses[index];
  const nextExcuse = config.excuses[(index + 1) % config.excuses.length];

  return (
    <div className="flex h-full w-full flex-col justify-center px-5 pt-[calc(max(14px,env(safe-area-inset-top))+68px)] pb-[calc(max(20px,env(safe-area-inset-bottom))+68px)] md:pb-8">
      {title && (
        <h2 className="font-display text-balance mb-7 text-[27px] font-extrabold leading-[1.1] tracking-[-0.03em] text-[#F8F4FC]">
          {title}
        </h2>
      )}

      <div className="relative mb-7 w-full">
        <div
          aria-hidden="true"
          className="glass-pane-echo pointer-events-none absolute -top-3 right-3 left-3 bottom-3 rounded-[28px]"
        />

        <div className="glass-panel relative z-10 rounded-[26px] p-3">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-1.5 top-1/2 z-20 flex -translate-y-1/2 items-center justify-between"
          >
            <span className="h-3 w-1 rounded-full bg-[#A855F7]" />
            <span className="h-[1px] flex-1 bg-gradient-to-r from-[#A855F7]/50 via-[#F43F5E]/40 to-[#E11D48]/50" />
            <span className="h-3 w-1 rounded-full bg-[#E11D48]" />
          </div>

          <div className="glass-well rounded-[18px] p-1.5">
            <div
              role="status"
              aria-live="polite"
              className="glass-drum relative z-10 flex h-[204px] flex-col items-center justify-between overflow-hidden rounded-[14px] border border-white/12 px-5 py-5 text-center"
            >
              <span className="line-clamp-1 text-xs font-medium text-[#9B89B5]">
                {prevExcuse}
              </span>
              {/* Exact 4px text swap */}
              <motion.p
                key={currentExcuse}
                initial={reduce ? { opacity: 0.45 } : { y: -4, opacity: 0.4 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.15, ease: 'easeOut' }}
                className="font-display text-balance text-[19px] font-extrabold leading-[1.25] tracking-[-0.02em] text-[#F8F4FC]"
              >
                {currentExcuse}
              </motion.p>
              <span className="line-clamp-1 text-xs font-medium text-[#9B89B5]">
                {nextExcuse}
              </span>
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={spin}
        disabled={spinning}
        className={`glass-btn-primary font-display inline-flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-full text-xs font-bold tracking-[0.08em] uppercase ${PRESS_SCALE_CLASS} disabled:cursor-not-allowed disabled:opacity-65`}
      >
        <RotateCw
          className={`h-4 w-4 ${spinning ? 'motion-safe:animate-spin' : ''}`}
          strokeWidth={2}
        />
        <span>{config.buttonLabel}</span>
      </button>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. VOICES FROM FRIENDS SLIDE — Spatial Optical Audio Modules               */
/* -------------------------------------------------------------------------- */

const WAVE_HEIGHTS = [38, 72, 54, 92, 48, 82, 34];

export const VoicesSlide: React.FC<{
  title?: string;
  voices: VoiceNoteItem[];
}> = ({ title, voices }) => {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [localUrls, setLocalUrls] = useState<Record<number, string>>({});
  const [missingMap, setMissingMap] = useState<Record<number, boolean>>({});

  const audioRefs = useRef<Record<number, HTMLAudioElement | null>>({});
  const fileInputRefs = useRef<Record<number, HTMLInputElement | null>>({});
  const urlsRef = useRef<Record<number, string>>({});

  useEffect(() => {
    urlsRef.current = localUrls;
  }, [localUrls]);

  useEffect(() => {
    return () => {
      Object.values(audioRefs.current).forEach((el) => el?.pause());
      Object.values(urlsRef.current).forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const toggleVoice = (idx: number) => {
    const currentAudio = audioRefs.current[idx];
    if (!currentAudio) return;

    if (activeIdx === idx && !currentAudio.paused) {
      currentAudio.pause();
      setActiveIdx(null);
      return;
    }

    Object.entries(audioRefs.current).forEach(([key, el]) => {
      if (Number(key) !== idx && el) {
        el.pause();
        el.currentTime = 0;
      }
    });

    currentAudio
      .play()
      .then(() => {
        setMissingMap((prev) => ({ ...prev, [idx]: false }));
        setActiveIdx(idx);
      })
      .catch(() => {
        setMissingMap((prev) => ({ ...prev, [idx]: true }));
        setActiveIdx(null);
      });
  };

  const handleFilePick = (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (localUrls[idx]) URL.revokeObjectURL(localUrls[idx]);
    const url = URL.createObjectURL(file);
    setLocalUrls((prev) => ({ ...prev, [idx]: url }));
    setMissingMap((prev) => ({ ...prev, [idx]: false }));
  };

  return (
    <div className="slide-scroll flex h-full w-full flex-col justify-center px-5 pt-[calc(max(14px,env(safe-area-inset-top))+68px)] pb-[calc(max(20px,env(safe-area-inset-bottom))+68px)] md:pb-8">
      {title && (
        <h2 className="font-display text-balance mb-6 text-[27px] font-extrabold leading-[1.1] tracking-[-0.03em] text-[#F8F4FC]">
          {title}
        </h2>
      )}

      <div className="flex flex-col gap-3">
        {voices.map((voice, idx) => {
          const isPlaying = activeIdx === idx;
          const isMissing = Boolean(missingMap[idx]);
          const src = localUrls[idx] ?? voice.src;

          return (
            <div
              key={idx}
              className={`glass-panel flex items-center justify-between gap-3 rounded-[20px] px-3.5 py-3 transition-[border-color,box-shadow] duration-150 ease-out ${
                isPlaying ? 'ring-2 ring-[#F43F5E]/45' : ''
              }`}
            >
              <audio
                ref={(el) => {
                  audioRefs.current[idx] = el;
                }}
                src={src}
                preload="none"
                onEnded={() => setActiveIdx(null)}
                onError={() => setMissingMap((prev) => ({ ...prev, [idx]: true }))}
              />

              <input
                ref={(el) => {
                  fileInputRefs.current[idx] = el;
                }}
                type="file"
                accept="audio/*"
                onChange={(e) => handleFilePick(idx, e)}
                className="sr-only"
                aria-label={`Загрузить ${voice.slotLabel}`}
              />

              <button
                type="button"
                onClick={() => toggleVoice(idx)}
                className="group flex min-h-[44px] min-w-0 flex-1 items-center gap-3.5 text-left"
                aria-label={`${isPlaying ? 'Пауза' : 'Слушать'}: ${voice.name}`}
              >
                <span
                  className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-[scale,background-color,color] duration-150 ease-out group-active:scale-[0.96] ${
                    isPlaying
                      ? 'glass-btn-primary text-white'
                      : 'glass-well text-[#F8F4FC]'
                  }`}
                >
                  <IconSwap activeKey={isPlaying ? 'pause' : 'play'}>
                    {isPlaying ? (
                      <Pause className="h-4 w-4" strokeWidth={2} />
                    ) : (
                      <Play className="h-4 w-4 translate-x-0.5" strokeWidth={2} />
                    )}
                  </IconSwap>
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-[#F8F4FC]">
                    {voice.name}
                  </span>
                  <span className="block truncate text-xs font-medium text-[#B09EC8]">
                    {isMissing ? voice.slotLabel : voice.role}
                  </span>
                </span>

                <span aria-hidden="true" className="flex h-6 shrink-0 items-center gap-[3px] pr-1">
                  {WAVE_HEIGHTS.map((h, barIdx) => (
                    <span
                      key={barIdx}
                      style={{
                        height: `${h}%`,
                        animationDelay: `${barIdx * 90}ms`,
                      }}
                      className={`w-[2.5px] rounded-full transition-colors duration-150 ease-out ${
                        isPlaying
                          ? 'voice-bar-active bg-gradient-to-t from-[#A855F7] to-[#F43F5E]'
                          : 'bg-white/20'
                      }`}
                    />
                  ))}
                </span>
              </button>

              {SITE_CONFIG.previewMode && (
                <button
                  type="button"
                  onClick={() => fileInputRefs.current[idx]?.click()}
                  aria-label={`Выбрать аудио для ${voice.name}`}
                  className={`glass-btn-soft flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#CFC3E0] hover:text-[#F8F4FC] ${PRESS_SCALE_CLASS}`}
                >
                  <Upload className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. LIVE TOGETHER COUNTER SLIDE — Rose-Quartz Optical Specimen              */
/* -------------------------------------------------------------------------- */

function pluralDays(n: number): string {
  const mod100 = n % 100;
  const mod10 = n % 10;
  if (mod100 >= 11 && mod100 <= 14) return 'дней';
  if (mod10 === 1) return 'день';
  if (mod10 >= 2 && mod10 <= 4) return 'дня';
  return 'дней';
}

const pad2 = (n: number) => String(n).padStart(2, '0');

export const CounterSlide: React.FC<{
  title?: string;
  config: CounterConfig;
  romantic?: boolean;
}> = ({ title, config, romantic = true }) => {
  const computeElapsed = useCallback(() => {
    const startMs = new Date(config.sinceIso).getTime();
    const diffSec = Math.max(0, Math.floor((Date.now() - startMs) / 1000));
    const days = Math.floor(diffSec / 86400);
    const hours = Math.floor((diffSec % 86400) / 3600);
    const minutes = Math.floor((diffSec % 3600) / 60);
    const seconds = diffSec % 60;
    return { days, hours, minutes, seconds };
  }, [config.sinceIso]);

  const [elapsed, setElapsed] = useState(computeElapsed);

  useEffect(() => {
    const id = window.setInterval(() => setElapsed(computeElapsed()), 1000);
    return () => window.clearInterval(id);
  }, [computeElapsed]);

  return (
    <div className="flex h-full w-full flex-col justify-center px-5 pt-[calc(max(14px,env(safe-area-inset-top))+68px)] pb-[calc(max(20px,env(safe-area-inset-bottom))+68px)] md:pb-8">
      <div className="relative">
        <div
          aria-hidden="true"
          className="glass-pane-echo pointer-events-none absolute -top-3 right-3 left-3 bottom-3 rounded-[30px]"
        />
        <div
          className={`${
            romantic ? 'glass-panel-rose' : 'glass-panel'
          } relative z-10 rounded-[28px] p-7`}
        >
          {title && (
            <h2
              className={
                romantic
                  ? 'font-romantic italic mb-6 text-[26px] font-medium leading-[1.2] text-[#E6C6D6]'
                  : 'font-display mb-6 text-[18px] font-bold leading-[1.2] text-[#CFC3E0]'
              }
            >
              {title}
            </h2>
          )}

          <div className="flex items-baseline gap-3">
            <span
              className={
                romantic
                  ? 'font-romantic tabular-nums text-[70px] font-semibold leading-none tracking-[-0.02em] text-[#FDF2F7]'
                  : 'font-display tabular-nums text-[58px] font-extrabold leading-none tracking-[-0.035em] text-[#F8F4FC]'
              }
            >
              {elapsed.days}
            </span>
            <span
              className={
                romantic
                  ? 'font-romantic italic text-[28px] font-medium text-[#E6C6D6]'
                  : 'font-display text-xl font-bold text-[#B09EC8]'
              }
            >
              {pluralDays(elapsed.days)}
            </span>
          </div>

          <div className="mt-5">
            <span
              className={`${
                romantic ? 'glass-well-rose text-[#FF6B8B]' : 'glass-well text-[#F8F4FC]'
              } tabular-nums inline-flex items-center rounded-full px-4 py-1.5 text-base font-semibold tracking-[0.12em]`}
            >
              {pad2(elapsed.hours)}:{pad2(elapsed.minutes)}:{pad2(elapsed.seconds)}
            </span>
          </div>

          <span
            className="my-6 block h-[3px] w-10 rounded-full bg-gradient-to-r from-[#A855F7] to-[#F43F5E]"
            aria-hidden="true"
          />

          <p
            className={
              romantic
                ? 'font-romantic italic text-pretty text-[23px] font-medium leading-[1.3] text-[#FDF2F7]'
                : 'text-pretty text-sm font-medium leading-relaxed text-[#CFC3E0]'
            }
          >
            {config.subtitle}
          </p>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. WISH COUPONS SLIDE — Shared layoutId Active Frame                       */
/* -------------------------------------------------------------------------- */

export const CouponsSlide: React.FC<{
  slideId: string;
  title?: string;
  coupons: CouponItem[];
  romantic?: boolean;
}> = ({ slideId, title, coupons, romantic = true }) => {
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <div className="slide-scroll flex h-full w-full flex-col justify-center px-5 pt-[calc(max(14px,env(safe-area-inset-top))+68px)] pb-[calc(max(20px,env(safe-area-inset-bottom))+68px)] md:pb-8">
      {title && (
        <h2
          className={
            romantic
              ? 'font-romantic text-balance mb-5 text-[35px] font-semibold leading-[1.08] text-[#FDF2F7]'
              : 'font-display text-balance mb-5 text-[27px] font-extrabold leading-[1.1] tracking-[-0.03em] text-[#F8F4FC]'
          }
        >
          {title}
        </h2>
      )}

      <div className="flex flex-col gap-3">
        {coupons.map((coupon, idx) => {
          const isPicked = selected === idx;
          return (
            <button
              key={idx}
              type="button"
              aria-pressed={isPicked}
              onClick={() => {
                playUnlockClick();
                navigator.vibrate?.(20);
                setSelected(idx);
              }}
              className={`relative w-full rounded-[22px] p-4 text-left ${PRESS_SCALE_CLASS} ${
                romantic ? 'glass-panel-rose' : 'glass-panel'
              }`}
            >
              {isPicked && (
                <motion.div
                  layoutId={`coupon-ring-${slideId}`}
                  transition={MOTION_SPRING_INDICATOR}
                  className="pointer-events-none absolute inset-0 rounded-[22px] border-2 border-[#F43F5E]/80"
                />
              )}

              <div className="relative z-10 flex items-center justify-between gap-3">
                <span
                  className={
                    romantic
                      ? 'font-romantic text-[22px] font-semibold leading-tight text-[#FDF2F7]'
                      : 'font-display text-sm font-bold text-[#F8F4FC]'
                  }
                >
                  {coupon.title}
                </span>
                {isPicked && (
                  <motion.span
                    layoutId={`coupon-badge-${slideId}`}
                    transition={MOTION_SPRING_INDICATOR}
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-[0.06em] text-white uppercase ${
                      romantic ? 'glass-btn-rose' : 'glass-btn-primary'
                    }`}
                  >
                    <Check className="h-3 w-3" strokeWidth={2.5} />
                    Твой
                  </motion.span>
                )}
              </div>
              <p
                className={`text-pretty relative z-10 mt-1.5 text-[13px] leading-[1.45] ${
                  romantic ? 'text-[#E6C6D6]' : 'text-[#CFC3E0]'
                }`}
              >
                {coupon.description}
              </p>
              {isPicked && (
                <span
                  className={`${
                    romantic ? 'glass-well-rose text-[#FF6B8B]' : 'glass-well text-[#F8F4FC]'
                  } tabular-nums relative z-10 mt-3 inline-flex rounded-full px-3 py-1 text-[11px] font-bold tracking-[0.12em]`}
                >
                  {coupon.code}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <p
        role="status"
        aria-live="polite"
        className={`mt-4 min-h-[20px] px-1 text-xs font-medium ${
          romantic ? 'text-[#C99FB5]' : 'text-[#B09EC8]'
        }`}
      >
        {selected !== null
          ? 'Сделай скриншот — купон действует в любой день'
          : 'Выбери один из трёх'}
      </p>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 7. TIME CAPSULE FOR 19 SLIDE — Staged Keepsake Reveal                      */
/* -------------------------------------------------------------------------- */

const CAPSULE_STORAGE_KEY = 'birthday-capsule-18';

export const CapsuleSlide: React.FC<{
  title?: string;
  config: CapsuleConfig;
  romantic?: boolean;
}> = ({ title, config, romantic = true }) => {
  const [text, setText] = useState<string>(() => {
    try {
      return window.localStorage.getItem(CAPSULE_STORAGE_KEY) ?? '';
    } catch {
      return '';
    }
  });
  const [sealed, setSealed] = useState<boolean>(() => {
    try {
      return Boolean(window.localStorage.getItem(CAPSULE_STORAGE_KEY));
    } catch {
      return false;
    }
  });
  const [emptyError, setEmptyError] = useState(false);
  const reduce = useReducedMotion();

  const handleSeal = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = text.trim();
    if (!cleaned) {
      setEmptyError(true);
      playErrorThud();
      return;
    }
    setEmptyError(false);
    try {
      window.localStorage.setItem(CAPSULE_STORAGE_KEY, cleaned);
    } catch {
      // Ignore storage errors
    }
    playUnlockClick();
    navigator.vibrate?.(25);
    setText(cleaned);
    setSealed(true);
  };

  const todayFormatted = new Intl.DateTimeFormat('ru-RU').format(new Date());

  const stagedInitial = reduce ? { opacity: 0 } : { opacity: 0, y: 12, filter: 'blur(4px)' };
  const stagedAnimate = (step: number) =>
    reduce
      ? { opacity: 1, transition: { duration: 0.15, ease: 'easeOut' as const } }
      : {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          transition: { duration: 0.3, ease: 'easeOut' as const, delay: step * 0.1 },
        };

  return (
    <div className="slide-scroll flex h-full w-full flex-col justify-center px-5 pt-[calc(max(14px,env(safe-area-inset-top))+68px)] pb-[calc(max(20px,env(safe-area-inset-bottom))+68px)] md:pb-8">
      {title && (
        <h2
          className={
            romantic
              ? 'font-romantic text-balance mb-6 text-[35px] font-semibold leading-[1.08] text-[#FDF2F7]'
              : 'font-display text-balance mb-6 text-[27px] font-extrabold leading-[1.1] tracking-[-0.03em] text-[#F8F4FC]'
          }
        >
          {title}
        </h2>
      )}

      <AnimatePresence initial={false} mode="wait">
        {!sealed ? (
          <motion.form
            key="capsule-form"
            onSubmit={handleSeal}
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1, transition: { duration: 0.25, ease: 'easeOut' } }}
            exit={
              reduce
                ? { opacity: 0, transition: { duration: 0.15, ease: 'easeOut' } }
                : {
                    opacity: 0,
                    y: -12,
                    filter: 'blur(4px)',
                    transition: { duration: 0.15, ease: 'easeOut' },
                  }
            }
            className={`${
              romantic ? 'glass-panel-rose' : 'glass-panel'
            } flex flex-col gap-4 rounded-[26px] p-4`}
          >
            <textarea
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (emptyError && e.target.value.trim()) setEmptyError(false);
              }}
              rows={4}
              maxLength={240}
              placeholder={config.placeholder}
              aria-label={title ?? 'Желание на год'}
              aria-invalid={emptyError}
              className={`${
                romantic
                  ? 'glass-well-rose text-[#FDF2F7] placeholder:text-[#C99FB5]'
                  : 'glass-well text-[#F8F4FC] placeholder:text-[#B09EC8]'
              } w-full resize-none rounded-[18px] p-4 text-base leading-relaxed focus-visible:outline-2 focus-visible:outline-offset-2`}
            />

            <div role="status" aria-live="polite" className="min-h-[18px] px-1">
              {emptyError && (
                <p className="text-xs font-medium text-[#FF4D6A]">
                  Сначала напиши хотя бы пару слов, чтобы запечатать капсулу.
                </p>
              )}
            </div>

            <button
              type="submit"
              className={`min-h-[52px] w-full rounded-full text-xs font-bold tracking-[0.08em] uppercase ${PRESS_SCALE_CLASS} ${
                romantic ? 'glass-btn-rose' : 'glass-btn-primary font-display'
              }`}
            >
              {config.buttonLabel}
            </button>
          </motion.form>
        ) : (
          <motion.div
            key="capsule-sealed"
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1, transition: { duration: 0.3, ease: 'easeOut' } }}
            exit={
              reduce
                ? { opacity: 0, transition: { duration: 0.15, ease: 'easeOut' } }
                : {
                    opacity: 0,
                    y: -12,
                    filter: 'blur(4px)',
                    transition: { duration: 0.15, ease: 'easeOut' },
                  }
            }
            className={`${
              romantic ? 'glass-panel-rose' : 'glass-panel'
            } rounded-[26px] p-6`}
          >
            <span
              className="mb-5 block h-[3px] w-10 rounded-full bg-gradient-to-r from-[#A855F7] to-[#F43F5E]"
              aria-hidden="true"
            />
            <motion.p
              initial={stagedInitial}
              animate={stagedAnimate(0)}
              className={
                romantic
                  ? 'font-romantic italic text-pretty text-[25px] font-medium leading-[1.34] text-[#FDF2F7]'
                  : 'font-display text-pretty text-[18px] font-bold leading-relaxed text-[#F8F4FC]'
              }
            >
              {text}
            </motion.p>
            <motion.div initial={stagedInitial} animate={stagedAnimate(1)}>
              <div
                className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs font-medium text-[#CFC3E0]"
              >
                <span>{config.sealedHeading}</span>
                <span className="tabular-nums">{todayFormatted}</span>
              </div>
              <p
                className={`mt-2.5 text-xs font-medium ${
                  romantic ? 'text-[#FF6B8B]' : 'text-[#C084FC]'
                }`}
              >
                {config.sealedNote}
              </p>
              <button
                type="button"
                onClick={() => setSealed(false)}
                className={`glass-btn-soft mt-5 min-h-[42px] rounded-full px-5 text-xs font-semibold text-[#F8F4FC] ${PRESS_SCALE_CLASS}`}
              >
                {config.rewriteLabel}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
