import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Fingerprint, Pause, Play, RotateCw, Upload } from 'lucide-react';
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

/* -------------------------------------------------------------------------- */
/* 1. RUNAWAY BUTTON SLIDE                                                    */
/* -------------------------------------------------------------------------- */

const DODGE_POSITIONS: ReadonlyArray<{ x: number; y: number }> = [
  { x: 68, y: 12 },
  { x: -72, y: 54 },
  { x: 58, y: 86 },
  { x: -64, y: 8 },
  { x: 0, y: 92 },
  { x: -76, y: 74 },
];

export const RunawaySlide: React.FC<{
  title?: string;
  config: RunawayConfig;
}> = ({ title, config }) => {
  const [accepted, setAccepted] = useState(false);
  const [dodgeCount, setDodgeCount] = useState(0);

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
    <div className="flex h-full w-full flex-col justify-center bg-[#09070C] px-7 pt-16 pb-12">
      {title && (
        <h2 className="font-display text-balance mb-10 text-[24px] font-medium leading-[1.2] tracking-[-0.02em] text-[#F4EFF8]">
          {title}
        </h2>
      )}

      {!accepted ? (
        <div className="flex flex-col items-center gap-4">
          <button
            type="button"
            onClick={() => {
              playUnlockClick();
              navigator.vibrate?.(25);
              setAccepted(true);
            }}
            className="font-display min-h-[54px] w-full rounded-[8px] bg-[#D4192C] px-5 text-xs font-medium tracking-[0.16em] text-white uppercase transition-colors hover:bg-[#E82035] active:scale-[0.98]"
          >
            {config.acceptLabel}
          </button>

          <div className="relative flex h-[156px] w-full items-start justify-center pt-2">
            <motion.button
              type="button"
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') triggerDodge();
              }}
              onClick={triggerDodge}
              animate={{ x: pos.x, y: pos.y }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="min-h-[46px] rounded-[8px] border border-[rgba(158,122,212,0.3)] bg-[#130B20] px-5 text-sm text-[#F4EFF8] transition-colors hover:border-[#D4192C]"
            >
              {declineText}
            </motion.button>
          </div>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-[12px] bg-[#190D2B] p-6"
        >
          <span className="mb-4 block h-0.5 w-10 bg-[#D4192C]" aria-hidden="true" />
          <p className="font-display text-lg font-light leading-relaxed text-[#F4EFF8]">
            {config.acceptedMessage}
          </p>
        </motion.div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. LIE DETECTOR SLIDE                                                      */
/* -------------------------------------------------------------------------- */

const SCAN_DURATION_MS = 1600;
const SCAN_RADIUS = 88;
const SCAN_CIRCUMFERENCE = 2 * Math.PI * SCAN_RADIUS;

export const LieDetectorSlide: React.FC<{
  title?: string;
  config: LieDetectorConfig;
}> = ({ title, config }) => {
  const [phase, setPhase] = useState<'idle' | 'scanning' | 'done'>('idle');
  const [progress, setProgress] = useState(0);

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

  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-[#09070C] px-7 pt-16 pb-12 text-center">
      {title && (
        <h2 className="font-display text-balance mb-3 text-[24px] font-medium leading-[1.15] tracking-[-0.02em] text-[#F4EFF8]">
          {title}
        </h2>
      )}
      <p className="mb-10 max-w-[300px] text-sm leading-relaxed text-[#B9A7D6]">
        {config.prompt}
      </p>

      {phase !== 'done' ? (
        <div className="relative flex h-[196px] w-[196px] items-center justify-center">
          <svg
            aria-hidden="true"
            viewBox="0 0 196 196"
            className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
          >
            <circle
              cx="98"
              cy="98"
              r={SCAN_RADIUS}
              fill="none"
              stroke="rgba(158, 122, 212, 0.22)"
              strokeWidth="2"
            />
            <circle
              cx="98"
              cy="98"
              r={SCAN_RADIUS}
              fill="none"
              stroke="#D4192C"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={SCAN_CIRCUMFERENCE}
              strokeDashoffset={SCAN_CIRCUMFERENCE * (1 - progress)}
            />
          </svg>

          <button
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
            className={`relative flex h-[164px] w-[164px] select-none flex-col items-center justify-center gap-3 rounded-full border transition-colors ${
              phase === 'scanning'
                ? 'border-[#D4192C] bg-[#190D2B] text-[#F4EFF8]'
                : 'border-[rgba(158,122,212,0.28)] bg-[#130B20] text-[#F4EFF8] hover:border-[#D4192C]'
            }`}
          >
            <Fingerprint
              className={`h-11 w-11 transition-colors ${
                phase === 'scanning' ? 'text-[#D4192C]' : 'text-[#F4EFF8]'
              }`}
            />
            <span className="font-display text-[10px] font-medium tracking-[0.16em] uppercase">
              {phase === 'scanning' ? config.scanningLabel : config.holdLabel}
            </span>
          </button>
        </div>
      ) : (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="w-full rounded-[12px] bg-[#190D2B] p-6 text-center"
        >
          <p
            className={`font-display text-balance text-[25px] font-medium tracking-[-0.01em] ${
              isTruth ? 'text-[#9E7AD4]' : 'text-[#D4192C]'
            }`}
          >
            {config.verdict}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[#F4EFF8]">{config.subline}</p>
          <button
            type="button"
            onClick={() => {
              setPhase('idle');
              setProgress(0);
            }}
            className="mt-6 min-h-[40px] text-xs text-[#B9A7D6] transition-colors hover:text-[#F4EFF8]"
          >
            {config.retryLabel}
          </button>
        </motion.div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. EXCUSE WHEEL SLIDE                                                      */
/* -------------------------------------------------------------------------- */

export const ExcuseWheelSlide: React.FC<{
  title?: string;
  config: ExcuseWheelConfig;
}> = ({ title, config }) => {
  const [index, setIndex] = useState(0);
  const [spinning, setSpinning] = useState(false);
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
    <div className="flex h-full w-full flex-col justify-center bg-[#09070C] px-7 pt-16 pb-12">
      {title && (
        <h2 className="font-display mb-8 text-[24px] font-medium leading-[1.15] tracking-[-0.02em] text-[#F4EFF8]">
          {title}
        </h2>
      )}

      {/* Single mechanical darkroom drum matching the lock screen */}
      <div className="relative mb-8 w-full">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[-10px] top-1/2 z-20 flex -translate-y-1/2 items-center justify-between"
        >
          <span className="h-2.5 w-1.5 bg-[#D4192C]" />
          <span className="h-[1px] flex-1 bg-[#D4192C]/35" />
          <span className="h-2.5 w-1.5 bg-[#D4192C]" />
        </div>

        <div
          aria-live="polite"
          className="drum-cylinder relative z-10 flex h-[216px] flex-col items-center justify-between overflow-hidden rounded-[10px] border border-[rgba(158,122,212,0.24)] px-5 py-5 text-center"
        >
          <span className="line-clamp-1 text-xs text-[#A496B8]/60">{prevExcuse}</span>
          <motion.p
            key={currentExcuse}
            initial={{ y: -10, opacity: 0.4 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.14 }}
            className="font-display text-[17px] font-medium leading-snug text-[#F4EFF8]"
          >
            {currentExcuse}
          </motion.p>
          <span className="line-clamp-1 text-xs text-[#A496B8]/60">{nextExcuse}</span>
        </div>
      </div>

      <button
        type="button"
        onClick={spin}
        disabled={spinning}
        className="font-display inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-[8px] bg-[#D4192C] text-xs font-medium tracking-[0.16em] text-white uppercase transition-colors hover:bg-[#E82035] disabled:opacity-65"
      >
        <RotateCw className={`h-4 w-4 ${spinning ? 'animate-spin' : ''}`} />
        <span>{config.buttonLabel}</span>
      </button>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. VOICES FROM FRIENDS SLIDE                                               */
/* -------------------------------------------------------------------------- */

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
    <div className="flex h-full w-full flex-col justify-center bg-[#09070C] px-7 pt-16 pb-12">
      {title && (
        <h2 className="font-display mb-8 text-[24px] font-medium leading-[1.15] tracking-[-0.02em] text-[#F4EFF8]">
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
              className={`flex items-center justify-between gap-3 rounded-[10px] border px-4 py-3 transition-colors ${
                isPlaying
                  ? 'border-[#D4192C] bg-[#190D2B]'
                  : 'border-[rgba(158,122,212,0.2)] bg-[#130B20]'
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
                className="flex min-h-[44px] flex-1 items-center gap-3.5 text-left"
                aria-label={`${isPlaying ? 'Пауза' : 'Слушать'}: ${voice.name}`}
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors ${
                    isPlaying
                      ? 'bg-[#D4192C] text-white'
                      : 'bg-[#09070C] text-[#F4EFF8]'
                  }`}
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4 translate-x-0.5" />
                  )}
                </span>

                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-[#F4EFF8]">
                    {voice.name}
                  </span>
                  <span className="block truncate text-xs text-[#A496B8]">
                    {isMissing ? voice.slotLabel : voice.role}
                  </span>
                </span>
              </button>

              {SITE_CONFIG.previewMode && (
                <button
                  type="button"
                  onClick={() => fileInputRefs.current[idx]?.click()}
                  aria-label={`Выбрать аудио для ${voice.name}`}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] border border-[rgba(158,122,212,0.28)] text-[#B9A7D6] transition-colors hover:border-[#D4192C] hover:text-[#F4EFF8]"
                >
                  <Upload className="h-3.5 w-3.5" />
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
/* 5. LIVE TOGETHER COUNTER SLIDE                                             */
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
    <div
      className={`flex h-full w-full flex-col justify-center px-8 pt-16 pb-12 ${
        romantic ? 'romantic-surface' : 'bg-[#190D2B]'
      }`}
    >
      {title && (
        <h2
          className={
            romantic
              ? 'font-romantic italic mb-9 text-[26px] font-normal leading-snug text-[#F2B8C6]'
              : 'font-display mb-10 text-[20px] font-light leading-snug text-[#B9A7D6]'
          }
        >
          {title}
        </h2>
      )}

      <div className="flex items-baseline gap-3">
        <span
          className={
            romantic
              ? 'font-romantic tabular-nums text-[72px] font-medium leading-none tracking-[-0.02em] text-[#FDF2F6]'
              : 'font-display tabular-nums text-[56px] font-medium leading-none tracking-[-0.03em] text-[#F4EFF8]'
          }
        >
          {elapsed.days}
        </span>
        <span
          className={
            romantic
              ? 'font-romantic italic text-[28px] font-normal text-[#E4BAC9]'
              : 'font-display text-lg font-light text-[#B9A7D6]'
          }
        >
          {pluralDays(elapsed.days)}
        </span>
      </div>

      <p
        className={`tabular-nums mt-4 text-xl font-normal tracking-[0.12em] ${
          romantic ? 'text-[#F2B8C6]' : 'font-display font-light text-[#F4EFF8]'
        }`}
      >
        {pad2(elapsed.hours)}:{pad2(elapsed.minutes)}:{pad2(elapsed.seconds)}
      </p>

      <span
        className={`my-8 block h-0.5 w-10 ${romantic ? 'bg-[#E88CA5]' : 'bg-[#D4192C]'}`}
        aria-hidden="true"
      />

      <p
        className={
          romantic
            ? 'font-romantic italic text-[23px] leading-snug text-[#FDF2F6]'
            : 'text-sm leading-relaxed text-[#F4EFF8]'
        }
      >
        {config.subtitle}
      </p>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. WISH COUPONS SLIDE                                                      */
/* -------------------------------------------------------------------------- */

export const CouponsSlide: React.FC<{
  title?: string;
  coupons: CouponItem[];
  romantic?: boolean;
}> = ({ title, coupons, romantic = true }) => {
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <div
      className={`flex h-full w-full flex-col justify-center px-7 pt-16 pb-12 ${
        romantic ? 'romantic-surface-soft' : 'bg-[#09070C]'
      }`}
    >
      {title && (
        <h2
          className={
            romantic
              ? 'font-romantic text-balance mb-7 text-[34px] font-medium leading-[1.1] text-[#FDF2F6]'
              : 'font-display text-balance mb-7 text-[24px] font-medium leading-[1.15] tracking-[-0.02em] text-[#F4EFF8]'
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
              className={`w-full rounded-[12px] border p-4 text-left transition-colors ${
                romantic
                  ? isPicked
                    ? 'border-[#E88CA5] bg-[#3E142D]/90'
                    : 'romantic-card border-[rgba(242,184,198,0.24)] hover:border-[#E88CA5]'
                  : isPicked
                    ? 'border-[#D4192C] bg-[#190D2B]'
                    : 'border-[rgba(158,122,212,0.24)] bg-[#130B20] hover:border-[#D4192C]'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span
                  className={
                    romantic
                      ? 'font-romantic text-[22px] font-medium leading-tight text-[#FDF2F6]'
                      : 'font-display text-sm font-medium text-[#F4EFF8]'
                  }
                >
                  {coupon.title}
                </span>
                {isPicked && (
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-[4px] px-2 py-0.5 text-[10px] font-medium tracking-[0.12em] text-white uppercase ${
                      romantic ? 'bg-[#B8294D]' : 'bg-[#D4192C]'
                    }`}
                  >
                    <Check className="h-3 w-3" />
                    Твой
                  </span>
                )}
              </div>
              <p
                className={`mt-1.5 text-xs leading-relaxed ${
                  romantic ? 'text-[#E4BAC9]' : 'text-[#B9A7D6]'
                }`}
              >
                {coupon.description}
              </p>
              {isPicked && (
                <span
                  className={`tabular-nums mt-3 inline-block text-[11px] tracking-[0.14em] ${
                    romantic ? 'text-[#F2B8C6]' : 'text-[#F4EFF8]'
                  }`}
                >
                  {coupon.code}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <p
        aria-live="polite"
        className={`mt-5 min-h-[20px] text-xs ${romantic ? 'text-[#E4BAC9]' : 'text-[#A496B8]'}`}
      >
        {selected !== null ? 'Сделай скриншот — купон действует в любой день' : 'Выбери один из трёх'}
      </p>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 7. TIME CAPSULE FOR 19 SLIDE                                               */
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

  const handleSeal = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = text.trim();
    if (!cleaned) return;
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

  return (
    <div
      className={`flex h-full w-full flex-col justify-center px-7 pt-16 pb-12 ${
        romantic ? 'romantic-surface' : 'bg-[#190D2B]'
      }`}
    >
      {title && (
        <h2
          className={
            romantic
              ? 'font-romantic text-balance mb-7 text-[34px] font-medium leading-[1.1] text-[#FDF2F6]'
              : 'font-display text-balance mb-7 text-[24px] font-medium leading-[1.15] tracking-[-0.02em] text-[#F4EFF8]'
          }
        >
          {title}
        </h2>
      )}

      {!sealed ? (
        <form onSubmit={handleSeal} className="flex flex-col gap-4">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            maxLength={240}
            placeholder={config.placeholder}
            aria-label={title ?? 'Желание на год'}
            className={`w-full resize-none rounded-[12px] border p-4 text-sm leading-relaxed focus:outline-none ${
              romantic
                ? 'border-[rgba(242,184,198,0.28)] bg-[#160712]/65 text-[#FDF2F6] placeholder:text-[#E4BAC9]/80 focus:border-[#E88CA5]'
                : 'border-[rgba(158,122,212,0.28)] bg-[#09070C]/80 text-[#F4EFF8] placeholder:text-[#A496B8] focus:border-[#D4192C]'
            }`}
          />

          <button
            type="submit"
            disabled={!text.trim()}
            className={`min-h-[52px] w-full rounded-[10px] text-xs font-medium tracking-[0.16em] text-white uppercase transition-colors disabled:opacity-40 ${
              romantic
                ? 'bg-[#B8294D] hover:bg-[#CE345B]'
                : 'font-display bg-[#D4192C] hover:bg-[#E82035]'
            }`}
          >
            {config.buttonLabel}
          </button>
        </form>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className={`rounded-[14px] p-6 ${
            romantic
              ? 'romantic-card border border-[rgba(242,184,198,0.26)]'
              : 'bg-[#09070C]'
          }`}
        >
          <span
            className={`mb-5 block h-0.5 w-10 ${romantic ? 'bg-[#E88CA5]' : 'bg-[#D4192C]'}`}
            aria-hidden="true"
          />
          <p
            className={
              romantic
                ? 'font-romantic italic text-[25px] font-normal leading-[1.34] text-[#FDF2F6]'
                : 'font-display text-lg font-light leading-relaxed text-[#F4EFF8]'
            }
          >
            {text}
          </p>
          <div
            className={`mt-6 flex items-center justify-between text-xs ${
              romantic ? 'text-[#E4BAC9]' : 'text-[#A496B8]'
            }`}
          >
            <span>{config.sealedHeading}</span>
            <span className="tabular-nums">{todayFormatted}</span>
          </div>
          <p className={`mt-3 text-xs ${romantic ? 'text-[#F2B8C6]' : 'text-[#B9A7D6]'}`}>
            {config.sealedNote}
          </p>
          <button
            type="button"
            onClick={() => setSealed(false)}
            className={`mt-5 min-h-[40px] text-xs transition-colors ${
              romantic
                ? 'text-[#E4BAC9] hover:text-[#FDF2F6]'
                : 'text-[#A496B8] hover:text-[#F4EFF8]'
            }`}
          >
            {config.rewriteLabel}
          </button>
        </motion.div>
      )}
    </div>
  );
};
