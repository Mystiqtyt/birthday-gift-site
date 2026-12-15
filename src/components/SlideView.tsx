import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, Check, Copy } from 'lucide-react';
import type { PresentationSlide } from '../data/presentation';
import { MediaSlot } from './MediaSlot';
import {
  CapsuleSlide,
  CounterSlide,
  CouponsSlide,
  ExcuseWheelSlide,
  LieDetectorSlide,
  RunawaySlide,
  VoicesSlide,
} from './InteractiveSlides';
import { playDrumTick, playUnlockClick } from '../utils/sound';

const HOLD_DURATION_MS = 950;
const RING_RADIUS = 114;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

interface SlideViewProps {
  slide: PresentationSlide;
  giftOpened: boolean;
  onOpenGift: () => void;
  onNext: () => void;
  onRestart: () => void;
}

export const SlideView: React.FC<SlideViewProps> = ({
  slide,
  giftOpened,
  onOpenGift,
  onNext,
  onRestart,
}) => {
  const [copied, setCopied] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [revealedSecrets, setRevealedSecrets] = useState<Record<number, boolean>>({});

  const rafRef = useRef<number | null>(null);
  const holdStartRef = useRef<number | null>(null);

  const cancelHold = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    holdStartRef.current = null;
    setIsHolding(false);
    setHoldProgress(0);
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const triggerReveal = useCallback(() => {
    cancelHold();
    playUnlockClick();
    navigator.vibrate?.(30);
    onOpenGift();
  }, [cancelHold, onOpenGift]);

  const startHold = useCallback(() => {
    if (giftOpened) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      triggerReveal();
      return;
    }

    setIsHolding(true);
    holdStartRef.current = performance.now();

    const tick = (now: number) => {
      if (holdStartRef.current === null) return;
      const elapsed = now - holdStartRef.current;
      const progress = Math.min(1, elapsed / HOLD_DURATION_MS);
      setHoldProgress(progress);
      if (progress >= 1) {
        triggerReveal();
        return;
      }
      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [giftOpened, triggerReveal]);

  const handleCopy = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const isRomantic = slide.mood === 'romantic';

  /* 01. COVER — Full-bleed portrait photo + sculptural 2-line title */
  if (slide.type === 'cover') {
    return (
      <div className="relative h-full w-full bg-[#09070C]">
        {slide.media && (
          <MediaSlot asset={slide.media} kind="image" className="h-full w-full" />
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#09070C] via-[#09070C]/70 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between px-6 pb-8">
          <h1 className="font-display whitespace-pre-line text-[34px] font-medium leading-[1.06] tracking-[-0.02em] text-[#F4EFF8]">
            {slide.title}
          </h1>
          <button
            type="button"
            onClick={onNext}
            aria-label="Дальше"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#D4192C] text-white transition-transform hover:scale-105 active:scale-95"
          >
            <ArrowDown className="h-5 w-5" />
          </button>
        </div>
      </div>
    );
  }

  /* 02. PHOTO — Full-bleed vertical frame + single quiet caption */
  if (slide.type === 'photo') {
    return (
      <div
        className={`relative h-full w-full ${isRomantic ? 'romantic-surface-soft' : 'bg-[#09070C]'}`}
      >
        {slide.media && (
          <MediaSlot
            asset={slide.media}
            kind="image"
            romantic={isRomantic}
            className="h-full w-full"
          />
        )}
        {isRomantic && (
          <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#1D0A17]/45 to-transparent" />
        )}
        {slide.caption && (
          <>
            <div
              className={`pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t to-transparent ${
                isRomantic ? 'from-[#1D0A17]/95 via-[#1D0A17]/55' : 'from-[#09070C]/90'
              }`}
            />
            <p
              className={
                isRomantic
                  ? 'font-romantic italic text-balance absolute bottom-8 left-6 right-6 text-[25px] font-normal leading-[1.22] text-[#FDF2F6]'
                  : 'font-display text-balance absolute bottom-8 left-6 right-6 text-lg font-light leading-snug text-[#F4EFF8]'
              }
            >
              {slide.caption}
            </p>
          </>
        )}
      </div>
    );
  }

  /* 03. COLLAGE — Clean 2-frame vertical diptych */
  if (slide.type === 'collage') {
    return (
      <div
        className={`flex h-full w-full flex-col gap-2 p-2 pt-14 pb-16 ${
          isRomantic ? 'romantic-surface-soft' : 'bg-[#09070C]'
        }`}
      >
        <div className="flex-1 min-h-0">
          {slide.media && (
            <MediaSlot
              asset={slide.media}
              kind="image"
              romantic={isRomantic}
              className={`h-full w-full ${isRomantic ? 'rounded-[10px]' : 'rounded-[6px]'}`}
            />
          )}
        </div>
        <div className="flex-1 min-h-0">
          {slide.secondaryMedia && (
            <MediaSlot
              asset={slide.secondaryMedia}
              kind="image"
              romantic={isRomantic}
              className={`h-full w-full ${isRomantic ? 'rounded-[10px]' : 'rounded-[6px]'}`}
            />
          )}
        </div>
        {slide.caption && (
          <p
            className={
              isRomantic
                ? 'font-romantic italic px-3 pt-2 text-[20px] leading-snug text-[#F2B8C6]'
                : 'px-3 pt-2 text-xs text-[#A496B8]'
            }
          >
            {slide.caption}
          </p>
        )}
      </div>
    );
  }

  /* 04. VIDEO — Pure full-bleed 9:16 video */
  if (slide.type === 'video') {
    return (
      <div className="relative h-full w-full bg-[#09070C]">
        {slide.media && (
          <MediaSlot asset={slide.media} kind="video" className="h-full w-full" />
        )}
      </div>
    );
  }

  /* 05. DOSSIER — Deadpan brutal-honest spec sheet */
  if (slide.type === 'dossier') {
    return (
      <div className="flex h-full w-full flex-col justify-center bg-[#09070C] px-7 pt-16 pb-12">
        {slide.title && (
          <h2 className="font-display text-balance mb-8 text-[24px] font-medium leading-[1.15] tracking-[-0.02em] text-[#F4EFF8]">
            {slide.title}
          </h2>
        )}
        <dl className="flex flex-col">
          {slide.items?.map((item, idx) => (
            <div
              key={idx}
              className="border-t border-[rgba(158,122,212,0.18)] py-4 last:border-b"
            >
              <dt className="text-[11px] font-medium tracking-[0.14em] text-[#A496B8] uppercase">
                {item.label}
              </dt>
              <dd className="mt-1.5 text-[15px] leading-snug text-[#F4EFF8]">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    );
  }

  /* 06. POLL — Interactive quiz with mood-tailored tones & typography */
  if (slide.type === 'poll') {
    const activeReaction =
      selectedOption !== null ? slide.options?.[selectedOption]?.reaction : null;

    return (
      <div
        className={`flex h-full w-full flex-col justify-center px-7 pt-16 pb-12 ${
          isRomantic ? 'romantic-surface' : 'bg-[#190D2B]'
        }`}
      >
        {slide.title && (
          <h2
            className={
              isRomantic
                ? 'font-romantic text-balance mb-7 text-[31px] font-medium leading-[1.16] text-[#FDF2F6]'
                : 'font-display text-balance mb-7 text-[22px] font-light leading-[1.35] tracking-[-0.01em] text-[#F4EFF8]'
            }
          >
            {slide.title}
          </h2>
        )}

        <div className="flex flex-col gap-2.5">
          {slide.options?.map((option, idx) => {
            const isSelected = selectedOption === idx;
            return (
              <button
                key={idx}
                type="button"
                aria-pressed={isSelected}
                onClick={() => {
                  playDrumTick();
                  setSelectedOption(idx);
                }}
                className={`min-h-[52px] w-full rounded-[10px] border px-4 py-3 text-left text-sm leading-snug transition-colors ${
                  isRomantic
                    ? isSelected
                      ? 'border-[#B8294D] bg-[#B8294D] font-medium text-white'
                      : 'border-[rgba(242,184,198,0.26)] bg-[#160712]/55 text-[#FDF2F6] hover:border-[#E88CA5]'
                    : isSelected
                      ? 'border-[#D4192C] bg-[#D4192C] font-medium text-white'
                      : 'border-[rgba(158,122,212,0.26)] bg-[#09070C]/65 text-[#F4EFF8] hover:border-[#D4192C]'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <div aria-live="polite" className="mt-7 min-h-[76px]">
          {activeReaction && (
            <motion.div
              key={selectedOption}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            >
              <span
                className={`mb-3 block h-0.5 w-8 ${isRomantic ? 'bg-[#E88CA5]' : 'bg-[#D4192C]'}`}
                aria-hidden="true"
              />
              <p
                className={
                  isRomantic
                    ? 'font-romantic italic text-[22px] leading-[1.32] text-[#FDF2F6]'
                    : 'text-[15px] leading-relaxed text-[#F4EFF8]'
                }
              >
                {activeReaction}
              </p>
            </motion.div>
          )}
        </div>
      </div>
    );
  }

  /* 07. REDACTED — Tap reveal bars */
  if (slide.type === 'redacted') {
    return (
      <div
        className={`flex h-full w-full flex-col justify-center px-7 pt-16 pb-12 ${
          isRomantic ? 'romantic-surface-soft' : 'bg-[#09070C]'
        }`}
      >
        {slide.title && (
          <h2
            className={
              isRomantic
                ? 'font-romantic text-balance mb-8 text-[33px] font-medium leading-[1.12] text-[#FDF2F6]'
                : 'font-display text-balance mb-8 text-[24px] font-medium leading-[1.15] tracking-[-0.02em] text-[#F4EFF8]'
            }
          >
            {slide.title}
          </h2>
        )}

        <div className="flex flex-col gap-5">
          {slide.redacted?.map((entry, idx) => {
            const isRevealed = Boolean(revealedSecrets[idx]);
            return (
              <div key={idx} className="flex flex-col gap-2">
                <span className={`text-xs ${isRomantic ? 'text-[#E4BAC9]' : 'text-[#A496B8]'}`}>
                  {entry.prompt}
                </span>
                <button
                  type="button"
                  aria-expanded={isRevealed}
                  onClick={() => {
                    playDrumTick();
                    setRevealedSecrets((prev) => ({ ...prev, [idx]: !prev[idx] }));
                  }}
                  className={`min-h-[52px] w-full rounded-[10px] px-4 py-3 text-left transition-colors ${
                    isRomantic
                      ? isRevealed
                        ? 'romantic-card border border-[rgba(242,184,198,0.24)] font-romantic italic text-[21px] leading-snug text-[#FDF2F6]'
                        : 'bg-[#B8294D] text-white hover:bg-[#CE345B]'
                      : isRevealed
                        ? 'bg-[#190D2B] text-[15px] leading-snug text-[#F4EFF8]'
                        : 'bg-[#D4192C] text-white hover:bg-[#E82035]'
                  }`}
                >
                  {isRevealed ? (
                    entry.secret
                  ) : (
                    <span
                      className={
                        isRomantic
                          ? 'text-xs font-medium tracking-[0.12em] uppercase'
                          : 'font-display text-[11px] font-medium tracking-[0.16em] uppercase'
                      }
                    >
                      {isRomantic ? 'Нажми, чтобы открыть' : 'Засекречено · нажми'}
                    </span>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  /* 07.5. INTERACTIVE SPECIAL SLIDES */
  if (slide.type === 'runaway' && slide.runaway) {
    return <RunawaySlide title={slide.title} config={slide.runaway} />;
  }

  if (slide.type === 'lie-detector' && slide.lieDetector) {
    return <LieDetectorSlide title={slide.title} config={slide.lieDetector} />;
  }

  if (slide.type === 'excuse-wheel' && slide.excuseWheel) {
    return <ExcuseWheelSlide title={slide.title} config={slide.excuseWheel} />;
  }

  if (slide.type === 'voices' && slide.voices) {
    return <VoicesSlide title={slide.title} voices={slide.voices} />;
  }

  if (slide.type === 'counter' && slide.counter) {
    return <CounterSlide title={slide.title} config={slide.counter} romantic={isRomantic} />;
  }

  if (slide.type === 'coupons' && slide.coupons) {
    return <CouponsSlide title={slide.title} coupons={slide.coupons} romantic={isRomantic} />;
  }

  if (slide.type === 'capsule' && slide.capsule) {
    return <CapsuleSlide title={slide.title} config={slide.capsule} romantic={isRomantic} />;
  }

  /* 08. LETTER — Deep velvet space, poetic serif when romantic */
  if (slide.type === 'letter') {
    const isIntro = slide.id === 'love-intro';
    return (
      <div
        className={`flex h-full w-full flex-col justify-center px-8 ${
          isRomantic ? 'romantic-surface' : 'bg-[#190D2B]'
        }`}
      >
        <span
          className={`mb-8 block h-0.5 w-10 ${isRomantic ? 'bg-[#E88CA5]' : 'bg-[#D4192C]'}`}
          aria-hidden="true"
        />
        <p
          className={
            isRomantic
              ? `font-romantic text-balance text-[28px] font-normal leading-[1.34] text-[#FDF2F6] ${
                  isIntro ? 'italic text-[30px]' : ''
                }`
              : 'font-display text-balance text-[21px] font-light leading-[1.48] tracking-[-0.01em] text-[#F4EFF8]'
          }
        >
          {slide.title}
        </p>
      </div>
    );
  }

  /* 06. GIFT — Tactile Hold-to-Break Crimson Seal Reveal */
  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-[#09070C] px-7">
      {!giftOpened ? (
        <div className="relative flex h-[244px] w-[244px] items-center justify-center">
          <svg
            aria-hidden="true"
            viewBox="0 0 244 244"
            className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
          >
            <circle
              cx="122"
              cy="122"
              r={RING_RADIUS}
              fill="none"
              stroke="rgba(158, 122, 212, 0.2)"
              strokeWidth="2"
            />
            <circle
              cx="122"
              cy="122"
              r={RING_RADIUS}
              fill="none"
              stroke="#F4EFF8"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={RING_CIRCUMFERENCE * (1 - holdProgress)}
            />
          </svg>

          <motion.button
            type="button"
            aria-label="Удерживайте, чтобы открыть подарок"
            onPointerDown={(e) => {
              if (e.button !== 0 && e.pointerType === 'mouse') return;
              startHold();
            }}
            onPointerUp={cancelHold}
            onPointerLeave={cancelHold}
            onPointerCancel={cancelHold}
            onContextMenu={(e) => e.preventDefault()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                triggerReveal();
              }
            }}
            animate={{ scale: isHolding ? 0.94 : 1 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex h-[212px] w-[212px] select-none flex-col items-center justify-center rounded-full bg-[#D4192C] text-white transition-colors hover:bg-[#E82035]"
          >
            <span className="font-display text-sm font-medium tracking-[0.16em] uppercase">
              {isHolding ? 'Вскрываем' : 'Зажми'}
            </span>
          </motion.button>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="w-full rounded-[12px] bg-[#190D2B] p-7 text-center"
        >
          <h2 className="font-display text-2xl font-medium text-[#F4EFF8]">
            {slide.giftReveal?.title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#B9A7D6]">
            {slide.giftReveal?.details}
          </p>

          {slide.giftReveal?.code && (
            <button
              type="button"
              onClick={() => handleCopy(slide.giftReveal!.code!)}
              className="mt-6 inline-flex min-h-[44px] items-center gap-2.5 rounded-[8px] bg-[#09070C] px-5 py-2.5 text-xs tracking-[0.14em] text-[#F4EFF8] transition-colors hover:bg-[#D4192C]"
            >
              <span className="tabular-nums">{slide.giftReveal.code}</span>
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5 opacity-70" />}
            </button>
          )}

          <div className="mt-6">
            <button
              type="button"
              onClick={onRestart}
              className="min-h-[40px] text-xs text-[#A496B8] transition-colors hover:text-[#F4EFF8]"
            >
              Сначала
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
};
