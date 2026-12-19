import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, Check, Copy, Eye, Lock } from 'lucide-react';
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
import {
  IconSwap,
  MOTION_SPRING_INDICATOR,
  MOTION_SPRING_SWAP,
  PRESS_SCALE_CLASS,
  useMeasure,
} from './MotionPrimitives';
import { playDrumTick, playUnlockClick } from '../utils/sound';

const HOLD_DURATION_MS = 950;
const RING_RADIUS = 108;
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

  const reduce = useReducedMotion();
  const [reactionRef, reactionBounds] = useMeasure<HTMLDivElement>({ offsetSize: true });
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

  /* 01. COVER — Staged 100ms hero entrance */
  if (slide.type === 'cover') {
    return (
      <div className="relative flex h-full w-full flex-col px-3.5 pt-[calc(max(14px,env(safe-area-inset-top))+58px)] pb-[max(16px,env(safe-area-inset-bottom))]">
        <div className="glass-panel relative flex-1 overflow-hidden rounded-[28px] p-2">
          {slide.media && (
            <MediaSlot
              asset={slide.media}
              kind="image"
              className="h-full w-full rounded-[20px]"
            />
          )}

          <div className="glass-panel absolute inset-x-4 bottom-4 flex items-end justify-between gap-4 rounded-[22px] p-5">
            <motion.h1
              initial={stagedInitial}
              animate={stagedAnimate(0)}
              className="font-display text-balance whitespace-pre-line text-[33px] font-bold leading-[1.08] tracking-[-0.015em] text-[#F2E9E4]"
            >
              {slide.title}
            </motion.h1>
            <motion.button
              type="button"
              onClick={onNext}
              aria-label="Дальше"
              initial={stagedInitial}
              animate={stagedAnimate(1)}
              className={`glass-btn-primary flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${PRESS_SCALE_CLASS}`}
            >
              <ArrowDown className="h-5 w-5" strokeWidth={2} />
            </motion.button>
          </div>
        </div>
      </div>
    );
  }

  /* 02. PHOTO — Optical glass framed vertical shot + floating frosted caption pill */
  if (slide.type === 'photo') {
    return (
      <div className="relative flex h-full w-full flex-col px-3.5 pt-[calc(max(14px,env(safe-area-inset-top))+58px)] pb-[calc(max(16px,env(safe-area-inset-bottom))+64px)] md:pb-4">
        <div
          className={`${
            isRomantic ? 'glass-panel-rose' : 'glass-panel'
          } relative flex-1 overflow-hidden rounded-[28px] p-2`}
        >
          {slide.media && (
            <MediaSlot
              asset={slide.media}
              kind="image"
              romantic={isRomantic}
              className="h-full w-full rounded-[20px]"
            />
          )}

          {slide.caption && (
            <div
              className={`${
                isRomantic ? 'glass-panel-rose' : 'glass-panel'
              } absolute inset-x-4 bottom-4 rounded-[20px] px-4 py-3.5`}
            >
              <p
                className={
                  isRomantic
                    ? 'font-romantic italic text-pretty text-[22px] font-medium leading-[1.24] text-[#F2E9E4]'
                    : 'font-display text-pretty text-[19px] font-semibold leading-[1.28] text-[#F2E9E4]'
                }
              >
                {slide.caption}
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  /* 03. COLLAGE — Modular 2-panel bento glass diptych */
  if (slide.type === 'collage') {
    return (
      <div className="flex h-full w-full flex-col gap-2.5 px-3.5 pt-[calc(max(14px,env(safe-area-inset-top))+58px)] pb-[calc(max(16px,env(safe-area-inset-bottom))+64px)] md:pb-4">
        <div
          className={`${
            isRomantic ? 'glass-panel-rose' : 'glass-panel'
          } min-h-0 flex-1 overflow-hidden rounded-[24px] p-1.5`}
        >
          {slide.media && (
            <MediaSlot
              asset={slide.media}
              kind="image"
              romantic={isRomantic}
              compact
              className="h-full w-full rounded-[18px]"
            />
          )}
        </div>

        <div
          className={`${
            isRomantic ? 'glass-panel-rose' : 'glass-panel'
          } min-h-0 flex-1 overflow-hidden rounded-[24px] p-1.5`}
        >
          {slide.secondaryMedia && (
            <MediaSlot
              asset={slide.secondaryMedia}
              kind="image"
              romantic={isRomantic}
              compact
              className="h-full w-full rounded-[18px]"
            />
          )}
        </div>

        {slide.caption && (
          <div
            className={`${
              isRomantic ? 'glass-pill-rose' : 'glass-pill'
            } rounded-[18px] px-4 py-3`}
          >
            <p
              className={
                isRomantic
                  ? 'font-romantic italic text-pretty text-[19px] font-medium leading-[1.28] text-[#F2E9E4]'
                  : 'text-pretty text-[13px] font-medium leading-[1.45] text-[#DBC1BA]'
              }
            >
              {slide.caption}
            </p>
          </div>
        )}
      </div>
    );
  }

  /* 04. VIDEO — Framed optical glass vertical video player */
  if (slide.type === 'video') {
    return (
      <div className="flex h-full w-full flex-col px-3.5 pt-[calc(max(14px,env(safe-area-inset-top))+58px)] pb-[calc(max(16px,env(safe-area-inset-bottom))+64px)] md:pb-4">
        <div className="glass-panel relative flex-1 overflow-hidden rounded-[28px] p-2">
          {slide.media && (
            <MediaSlot
              asset={slide.media}
              kind="video"
              className="h-full w-full rounded-[20px]"
            />
          )}
        </div>
      </div>
    );
  }

  /* 05. DOSSIER — Precision Apple-glass hardware spec bento sheet */
  if (slide.type === 'dossier') {
    return (
      <div className="slide-scroll flex h-full w-full flex-col justify-center px-5 pt-[calc(max(14px,env(safe-area-inset-top))+68px)] pb-[calc(max(20px,env(safe-area-inset-bottom))+68px)] md:pb-8">
        {slide.title && (
          <h2 className="font-display text-balance mb-5 text-[28px] font-bold leading-[1.12] tracking-[-0.015em] text-[#F2E9E4]">
            {slide.title}
          </h2>
        )}

        <div className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-3 rounded-[30px] bg-[#E07A5F]/12 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="glass-pane-echo pointer-events-none absolute -top-2.5 right-3 left-3 bottom-3 rounded-[26px]"
          />
          <dl className="glass-panel relative z-10 flex flex-col divide-y divide-[#55423E]/35 rounded-[24px] px-5 py-1.5">
            {slide.items?.map((item, idx) => (
              <div key={idx} className="py-4">
                <dt className="text-[11px] font-semibold tracking-[0.06em] text-[#FFB4A1] uppercase">
                  {item.label}
                </dt>
                <dd className="text-pretty mt-1.5 text-[15px] font-normal leading-[1.45] text-[#E9E1DE]">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    );
  }

  /* 06. POLL — Shared layoutId active pill + ResizeObserver measured-height reaction */
  if (slide.type === 'poll') {
    const activeReaction =
      selectedOption !== null ? slide.options?.[selectedOption]?.reaction : null;

    return (
      <div className="slide-scroll flex h-full w-full flex-col justify-center px-5 pt-[calc(max(14px,env(safe-area-inset-top))+68px)] pb-[calc(max(20px,env(safe-area-inset-bottom))+68px)] md:pb-8">
        {slide.title && (
          <h2
            className={
              isRomantic
                ? 'font-romantic italic text-balance mb-6 text-[30px] font-semibold leading-[1.15] text-[#F2E9E4]'
                : 'font-display text-balance mb-6 text-[26px] font-bold leading-[1.15] tracking-[-0.015em] text-[#F2E9E4]'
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
                className={`relative flex min-h-[54px] w-full items-center justify-between gap-3 overflow-hidden rounded-[18px] px-4 py-3.5 text-left text-sm leading-[1.4] ${PRESS_SCALE_CLASS} ${
                  isRomantic
                    ? isSelected
                      ? 'font-semibold text-[#4B261C]'
                      : 'glass-panel-rose font-medium text-[#E9E1DE]'
                    : isSelected
                      ? 'font-semibold text-[#5D1805]'
                      : 'glass-panel font-medium text-[#E9E1DE]'
                }`}
              >
                {isSelected && (
                  <motion.div
                    layoutId={`poll-active-${slide.id}`}
                    transition={MOTION_SPRING_INDICATOR}
                    className={`pointer-events-none absolute inset-0 rounded-[18px] ${
                      isRomantic ? 'glass-btn-rose' : 'glass-btn-primary'
                    }`}
                  />
                )}
                <span className="text-pretty relative z-10">{option.label}</span>
                {isSelected && (
                  <span className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#5D1805]/15 text-[#5D1805]">
                    <Check className="h-3.5 w-3.5" strokeWidth={2.25} />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Measured-height animated container for reaction callout */}
        <motion.div
          role="status"
          aria-live="polite"
          animate={{ height: activeReaction ? Math.max(84, reactionBounds.height) : 84 }}
          transition={MOTION_SPRING_SWAP}
          className="mt-5 overflow-hidden"
        >
          <div ref={reactionRef}>
            <AnimatePresence mode="wait" initial={false}>
              {activeReaction && (
                <motion.div
                  key={selectedOption}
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
                    isRomantic ? 'glass-panel-rose' : 'glass-panel'
                  } rounded-[20px] p-4`}
                >
                  <span
                    className="mb-2.5 block h-[2px] w-8 rounded-full bg-[#FFB4A1]"
                    aria-hidden="true"
                  />
                  <p
                    className={
                      isRomantic
                        ? 'font-romantic italic text-pretty text-[20px] font-medium leading-[1.35] text-[#F2E9E4]'
                        : 'text-pretty text-[14px] font-normal leading-[1.52] text-[#DBC1BA]'
                    }
                  >
                    {activeReaction}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    );
  }

  /* 07. REDACTED — Frosted etched-glass privacy shutters revealed on tap */
  if (slide.type === 'redacted') {
    return (
      <div className="slide-scroll flex h-full w-full flex-col justify-center px-5 pt-[calc(max(14px,env(safe-area-inset-top))+68px)] pb-[calc(max(20px,env(safe-area-inset-bottom))+68px)] md:pb-8">
        {slide.title && (
          <h2
            className={
              isRomantic
                ? 'font-romantic italic text-balance mb-6 text-[31px] font-semibold leading-[1.12] text-[#F2E9E4]'
                : 'font-display text-balance mb-6 text-[28px] font-bold leading-[1.12] tracking-[-0.015em] text-[#F2E9E4]'
            }
          >
            {slide.title}
          </h2>
        )}

        <div className="flex flex-col gap-4">
          {slide.redacted?.map((entry, idx) => {
            const isRevealed = Boolean(revealedSecrets[idx]);
            return (
              <div key={idx} className="flex flex-col gap-1.5">
                <span className="px-1 text-xs font-medium tracking-[0.04em] text-[#DBC1BA]">
                  {entry.prompt}
                </span>
                <button
                  type="button"
                  aria-expanded={isRevealed}
                  onClick={() => {
                    playDrumTick();
                    setRevealedSecrets((prev) => ({ ...prev, [idx]: !prev[idx] }));
                  }}
                  className={`relative min-h-[56px] w-full overflow-hidden rounded-[18px] px-4 py-3.5 text-left ${PRESS_SCALE_CLASS} ${
                    isRomantic
                      ? isRevealed
                        ? 'glass-panel-rose font-romantic italic text-[20px] font-medium leading-[1.32] text-[#F2E9E4]'
                        : 'glass-shutter-rose text-[#FFB4A1]'
                      : isRevealed
                        ? 'glass-panel text-[15px] font-normal leading-[1.45] text-[#E9E1DE]'
                        : 'glass-shutter text-[#FFB4A1]'
                  }`}
                >
                  <AnimatePresence initial={false} mode="wait">
                    {isRevealed ? (
                      <motion.span
                        key="open"
                        initial={
                          reduce ? { opacity: 0 } : { opacity: 0, y: 4, filter: 'blur(4px)' }
                        }
                        animate={
                          reduce
                            ? { opacity: 1 }
                            : { opacity: 1, y: 0, filter: 'blur(0px)' }
                        }
                        exit={
                          reduce ? { opacity: 0 } : { opacity: 0, y: -4, filter: 'blur(4px)' }
                        }
                        transition={{ duration: 0.15, ease: 'easeOut' }}
                        className="text-pretty block"
                      >
                        {entry.secret}
                      </motion.span>
                    ) : (
                      <motion.span
                        key="locked"
                        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4 }}
                        transition={{ duration: 0.15, ease: 'easeOut' }}
                        className="flex items-center justify-between gap-3"
                      >
                        <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.06em] uppercase">
                          <Lock className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                          <span>{isRomantic ? 'Открыть признание' : 'Засекречено · нажми'}</span>
                        </span>
                        <Eye className="h-4 w-4 shrink-0 opacity-65" strokeWidth={1.75} />
                      </motion.span>
                    )}
                  </AnimatePresence>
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
    return (
      <CouponsSlide
        slideId={slide.id}
        title={slide.title}
        coupons={slide.coupons}
        romantic={isRomantic}
      />
    );
  }

  if (slide.type === 'capsule' && slide.capsule) {
    return <CapsuleSlide title={slide.title} config={slide.capsule} romantic={isRomantic} />;
  }

  /* 08. LETTER — Layered frosted glass editorial plate */
  if (slide.type === 'letter') {
    const isIntro = slide.id === 'love-intro';
    return (
      <div className="flex h-full w-full flex-col justify-center px-5 pt-[calc(max(14px,env(safe-area-inset-top))+68px)] pb-[calc(max(20px,env(safe-area-inset-bottom))+68px)] md:pb-8">
        <div className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-3 rounded-[32px] bg-[#E07A5F]/14 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="glass-pane-echo pointer-events-none absolute -top-3 right-3 left-3 bottom-3 rounded-[30px]"
          />
          <div
            className={`${
              isRomantic ? 'glass-panel-rose' : 'glass-panel'
            } relative z-10 rounded-[28px] p-7`}
          >
            <span
              className="mb-6 block h-[2px] w-10 rounded-full bg-[#FFB4A1]"
              aria-hidden="true"
            />
            <p
              className={
                isRomantic
                  ? `font-romantic text-pretty text-[24px] font-medium leading-[1.38] text-[#F2E9E4] ${
                      isIntro ? 'italic text-[26px]' : ''
                    }`
                  : 'font-display text-pretty text-[22px] font-semibold leading-[1.42] text-[#F2E9E4]'
              }
            >
              {slide.title}
            </p>
          </div>
        </div>
      </div>
    );
  }

  /* 09. GIFT — Circular Optical Hardware Seal + Staged Reveal */
  return (
    <div className="flex h-full w-full flex-col items-center justify-center px-5 pt-[calc(max(14px,env(safe-area-inset-top))+64px)] pb-[calc(max(20px,env(safe-area-inset-bottom))+68px)] md:pb-8">
      <AnimatePresence initial={false} mode="wait">
        {!giftOpened ? (
          <motion.div
            key="sealed-gift"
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
            className="relative flex flex-col items-center"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-6 rounded-full bg-[#E07A5F]/15 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="glass-pane-echo pointer-events-none absolute -inset-4 rounded-full"
            />

            <div className="glass-dial-housing relative flex h-[240px] w-[240px] items-center justify-center rounded-full">
              <svg
                aria-hidden="true"
                viewBox="0 0 240 240"
                className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
              >
                <defs>
                  <linearGradient id="gift-ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#E07A5F" />
                    <stop offset="100%" stopColor="#FFB4A1" />
                  </linearGradient>
                </defs>
                <circle
                  cx="120"
                  cy="120"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="rgba(85, 66, 62, 0.45)"
                  strokeWidth="3"
                />
                <circle
                  cx="120"
                  cy="120"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="url(#gift-ring-grad)"
                  strokeWidth="4"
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
                animate={{ scale: isHolding ? 0.96 : 1 }}
                transition={{ duration: 0.15, ease: 'easeOut' }}
                className={`relative flex h-[192px] w-[192px] select-none flex-col items-center justify-center gap-2 rounded-full transition-colors duration-150 ease-out ${
                  isHolding ? 'glass-btn-primary' : 'glass-dial-core text-[#F2E9E4]'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full transition-colors duration-150 ease-out ${
                    isHolding ? 'bg-[#5D1805]' : 'bg-[#FFB4A1]'
                  }`}
                  aria-hidden="true"
                />
                <span className="text-sm font-semibold tracking-[0.1em] uppercase">
                  {isHolding ? 'Вскрываем' : 'Зажми'}
                </span>
              </motion.button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="opened-gift"
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="relative w-full"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-3 rounded-[32px] bg-[#E07A5F]/15 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="glass-pane-echo pointer-events-none absolute -top-3 right-3 left-3 bottom-3 rounded-[30px]"
            />
            <div className="glass-panel relative z-10 w-full rounded-[28px] p-7 text-center">
              <span
                className="mx-auto mb-5 block h-[2px] w-10 rounded-full bg-[#FFB4A1]"
                aria-hidden="true"
              />
              <motion.h2
                initial={stagedInitial}
                animate={stagedAnimate(0)}
                className="font-display text-balance text-[28px] font-bold leading-[1.12] tracking-[-0.015em] text-[#F2E9E4]"
              >
                {slide.giftReveal?.title}
              </motion.h2>
              <motion.p
                initial={stagedInitial}
                animate={stagedAnimate(1)}
                className="text-pretty mt-3 text-[15px] leading-[1.52] text-[#DBC1BA]"
              >
                {slide.giftReveal?.details}
              </motion.p>

              <motion.div initial={stagedInitial} animate={stagedAnimate(2)}>
                {slide.giftReveal?.code && (
                  <button
                    type="button"
                    onClick={() => handleCopy(slide.giftReveal!.code!)}
                    className={`glass-btn-primary relative mt-6 inline-flex min-h-[46px] items-center gap-2.5 rounded-full px-6 py-2.5 text-xs font-semibold tracking-[0.08em] ${PRESS_SCALE_CLASS}`}
                  >
                    <span className="font-mono-code tabular-nums">{slide.giftReveal.code}</span>
                    <IconSwap activeKey={copied ? 'copied' : 'copy'}>
                      {copied ? (
                        <Check className="h-3.5 w-3.5 text-[#5D1805]" strokeWidth={2.25} />
                      ) : (
                        <Copy className="h-3.5 w-3.5 opacity-80" strokeWidth={1.75} />
                      )}
                    </IconSwap>
                  </button>
                )}

                <div className="mt-5">
                  <button
                    type="button"
                    onClick={onRestart}
                    className={`glass-btn-soft min-h-[42px] rounded-full px-5 text-xs font-semibold text-[#E9E1DE] ${PRESS_SCALE_CLASS}`}
                  >
                    Сначала
                  </button>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
