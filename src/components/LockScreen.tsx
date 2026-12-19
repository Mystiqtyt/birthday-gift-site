import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { HelpCircle, X } from 'lucide-react';
import { SITE_CONFIG } from '../data/presentation';
import { playDrumTick, playErrorThud, playUnlockClick } from '../utils/sound';
import { MOTION_SPRING_PANEL, PRESS_SCALE_CLASS } from './MotionPrimitives';

interface LockScreenProps {
  onUnlock: () => void;
}

const mod10 = (n: number) => ((n % 10) + 10) % 10;

interface DrumProps {
  value: number;
  index: number;
  isFocused: boolean;
  onStep: (delta: number) => void;
  onFocus: () => void;
}

const CombinationDrum: React.FC<DrumProps> = ({
  value,
  index,
  isFocused,
  onStep,
  onFocus,
}) => {
  const dragStartY = useRef<number | null>(null);
  const wheelStamp = useRef(0);
  const reduce = useReducedMotion();

  const handleWheel = (e: React.WheelEvent) => {
    e.stopPropagation();
    const now = Date.now();
    if (now - wheelStamp.current < 130) return;
    if (Math.abs(e.deltaY) < 12) return;
    wheelStamp.current = now;
    onFocus();
    onStep(e.deltaY > 0 ? 1 : -1);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    onFocus();
    dragStartY.current = e.clientY;
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (dragStartY.current === null) return;
    const dy = dragStartY.current - e.clientY;
    dragStartY.current = null;
    if (Math.abs(dy) >= 24) {
      onStep(dy > 0 ? 1 : -1);
    }
  };

  const prevVal = mod10(value - 1);
  const nextVal = mod10(value + 1);

  return (
    <div
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      role="spinbutton"
      tabIndex={0}
      aria-label={`Цифра ${index + 1}`}
      aria-valuemin={0}
      aria-valuemax={9}
      aria-valuenow={value}
      onFocus={onFocus}
      onKeyDown={(e) => {
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          onStep(-1);
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          onStep(1);
        }
      }}
      className={`glass-drum relative flex h-[208px] select-none flex-col items-center justify-between overflow-hidden rounded-[16px] border transition-colors duration-150 ease-out ${
        isFocused
          ? 'border-[#F43F5E]/65 ring-2 ring-[#A855F7]/25'
          : 'border-white/12'
      }`}
    >
      {/* Top clickable digit (-1) */}
      <button
        type="button"
        tabIndex={-1}
        aria-label={`Уменьшить цифру ${index + 1}`}
        onClick={(e) => {
          e.stopPropagation();
          onFocus();
          onStep(-1);
        }}
        className="font-display tabular-nums flex h-[62px] w-full items-center justify-center text-[19px] font-medium text-[#9B89B5] transition-colors duration-150 ease-out hover:text-[#F8F4FC]"
      >
        {prevVal}
      </button>

      {/* Active center digit — exact 4px text swap */}
      <motion.span
        key={value}
        initial={reduce ? { opacity: 0.4 } : { y: -4, opacity: 0.35 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.15, ease: 'easeOut' }}
        className="font-display tabular-nums pointer-events-none text-[40px] font-extrabold leading-none tracking-[-0.03em] text-[#F8F4FC]"
      >
        {value}
      </motion.span>

      {/* Bottom clickable digit (+1) */}
      <button
        type="button"
        tabIndex={-1}
        aria-label={`Увеличить цифру ${index + 1}`}
        onClick={(e) => {
          e.stopPropagation();
          onFocus();
          onStep(1);
        }}
        className="font-display tabular-nums flex h-[62px] w-full items-center justify-center text-[19px] font-medium text-[#9B89B5] transition-colors duration-150 ease-out hover:text-[#F8F4FC]"
      >
        {nextVal}
      </button>
    </div>
  );
};

export const LockScreen: React.FC<LockScreenProps> = ({ onUnlock }) => {
  const [digits, setDigits] = useState<number[]>([0, 0, 0, 0]);
  const [activeCol, setActiveCol] = useState<number>(0);
  const [status, setStatus] = useState<'idle' | 'error' | 'unlocked'>('idle');
  const [errorCount, setErrorCount] = useState(0);
  const [showHints, setShowHints] = useState(false);

  const reduce = useReducedMotion();
  const typedCount = useRef(0);
  const errorTimerRef = useRef<number | null>(null);
  const hintsTriggerRef = useRef<HTMLButtonElement>(null);
  const hintsCloseRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (showHints) {
      hintsCloseRef.current?.focus();
    }
  }, [showHints]);

  const closeHints = useCallback(() => {
    setShowHints(false);
    window.requestAnimationFrame(() => hintsTriggerRef.current?.focus());
  }, []);

  useEffect(() => {
    return () => {
      if (errorTimerRef.current !== null) {
        window.clearTimeout(errorTimerRef.current);
      }
    };
  }, []);

  const attemptUnlock = useCallback(
    (candidate: number[]) => {
      if (candidate.join('') === SITE_CONFIG.accessCode) {
        if (errorTimerRef.current !== null) {
          window.clearTimeout(errorTimerRef.current);
        }
        setStatus('unlocked');
        playUnlockClick();
        navigator.vibrate?.(24);
        window.setTimeout(() => onUnlock(), 340);
      } else {
        setStatus('error');
        setErrorCount((c) => c + 1);
        playErrorThud();
        navigator.vibrate?.([20, 40, 20]);
        if (errorTimerRef.current !== null) {
          window.clearTimeout(errorTimerRef.current);
        }
        errorTimerRef.current = window.setTimeout(() => setStatus('idle'), 1500);
      }
    },
    [onUnlock]
  );

  const stepDrum = useCallback((idx: number, delta: number) => {
    setStatus('idle');
    playDrumTick();
    setDigits((prev) => {
      const next = [...prev];
      next[idx] = mod10(next[idx] + delta);
      return next;
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showHints) {
        if (e.key === 'Escape') {
          e.preventDefault();
          closeHints();
        }
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey || status === 'unlocked') return;
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        const num = Number(e.key);
        const col = activeCol;
        playDrumTick();
        setDigits((prev) => {
          const next = [...prev];
          next[col] = num;
          typedCount.current += 1;
          if (col === 3 && typedCount.current >= 4) {
            window.setTimeout(() => attemptUnlock(next), 150);
          }
          return next;
        });
        setActiveCol((c) => (c + 1) % 4);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        const prevCol = (activeCol + 3) % 4;
        setActiveCol(prevCol);
        typedCount.current = Math.max(0, typedCount.current - 1);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        attemptUnlock(digits);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setActiveCol((c) => (c + 1) % 4);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setActiveCol((c) => (c + 3) % 4);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeCol, attemptUnlock, closeHints, digits, showHints, status]);

  const errorMessage =
    SITE_CONFIG.wrongCodeMessages.length > 0
      ? SITE_CONFIG.wrongCodeMessages[
          (Math.max(1, errorCount) - 1) % SITE_CONFIG.wrongCodeMessages.length
        ]
      : 'Неверно';

  const hasHints = SITE_CONFIG.lockHints.length > 0;

  return (
    <motion.section
      aria-label="Кодовый замок"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.25, ease: 'easeOut' } }}
      exit={
        reduce
          ? { opacity: 0, transition: { duration: 0.15, ease: 'easeOut' } }
          : { opacity: 0, scale: 0.99, transition: { duration: 0.15, ease: 'easeOut' } }
      }
      className="relative flex h-full w-full flex-col items-center justify-between px-5 pt-[max(18px,env(safe-area-inset-top))] pb-[max(26px,env(safe-area-inset-bottom))]"
    >
      {/* Top Floating Optical Glass Pill Bar */}
      <div className="glass-pill flex min-h-[48px] w-full max-w-[348px] items-center justify-between rounded-full py-1 pr-1.5 pl-4">
        <div role="status" aria-live="polite" className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden="true"
            className={`h-2 w-2 shrink-0 rounded-full transition-colors duration-150 ease-out ${
              status === 'unlocked'
                ? 'bg-[#34D399]'
                : status === 'error'
                  ? 'bg-[#FF4D6A]'
                  : 'bg-[#E11D48]'
            }`}
          />
          <span
            className={`truncate text-xs font-semibold tracking-[0.06em] uppercase transition-colors duration-150 ease-out ${
              status === 'error' ? 'text-[#FF4D6A]' : 'text-[#F8F4FC]'
            }`}
          >
            {status === 'error' ? errorMessage : 'Код доступа'}
          </span>
        </div>

        {hasHints && (
          <button
            ref={hintsTriggerRef}
            type="button"
            onClick={() => setShowHints((prev) => !prev)}
            aria-label={showHints ? 'Закрыть подсказки' : 'Подсказки к коду'}
            aria-expanded={showHints}
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#CFC3E0] hover:bg-white/10 hover:text-[#F8F4FC] ${PRESS_SCALE_CLASS}`}
          >
            <HelpCircle className="h-4 w-4" strokeWidth={1.75} />
          </button>
        )}
      </div>

      {/* Centerpiece: Refractive Caustic Core + Layered Optical Glass Plates + 4 Cylindrical Drums */}
      <div className="relative flex w-full max-w-[348px] flex-col items-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-6 rounded-[40px] bg-[radial-gradient(60%_55%_at_24%_40%,rgba(147,51,234,0.42),transparent_70%),radial-gradient(60%_55%_at_78%_60%,rgba(225,29,72,0.42),transparent_70%)] blur-xl"
        />
        <div
          aria-hidden="true"
          className="glass-pane-echo pointer-events-none absolute -top-4 -right-2.5 -left-2.5 bottom-4 rounded-[32px]"
        />

        <motion.div
          animate={
            status === 'error' && !reduce ? { x: [0, -8, 8, -4, 4, 0] } : { x: 0 }
          }
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="glass-panel relative z-10 w-full rounded-[28px] p-3"
        >
          {/* Optical horizontal lens alignment rail across center digits */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-1.5 top-1/2 z-20 flex -translate-y-1/2 items-center justify-between"
          >
            <span
              className={`h-3 w-1 rounded-full transition-colors duration-150 ease-out ${
                status === 'error'
                  ? 'bg-[#FF4D6A]'
                  : status === 'unlocked'
                    ? 'bg-[#34D399]'
                    : 'bg-[#A855F7]'
              }`}
            />
            <span
              className={`h-[1px] flex-1 transition-colors duration-150 ease-out ${
                status === 'error'
                  ? 'bg-[#FF4D6A]/45'
                  : status === 'unlocked'
                    ? 'bg-[#34D399]/45'
                    : 'bg-gradient-to-r from-[#A855F7]/50 via-[#F43F5E]/40 to-[#E11D48]/50'
              }`}
            />
            <span
              className={`h-3 w-1 rounded-full transition-colors duration-150 ease-out ${
                status === 'error'
                  ? 'bg-[#FF4D6A]'
                  : status === 'unlocked'
                    ? 'bg-[#34D399]'
                    : 'bg-[#E11D48]'
              }`}
            />
          </div>

          <div className="glass-well relative z-10 grid grid-cols-4 gap-2 rounded-[20px] p-1.5">
            {digits.map((digit, idx) => (
              <CombinationDrum
                key={idx}
                index={idx}
                value={digit}
                isFocused={activeCol === idx}
                onStep={(delta) => stepDrum(idx, delta)}
                onFocus={() => setActiveCol(idx)}
              />
            ))}
          </div>
        </motion.div>
      </div>

      {/* Bottom Action Pill */}
      <div className="flex w-full max-w-[348px] flex-col items-center gap-3">
        <button
          type="button"
          onClick={() => attemptUnlock(digits)}
          className={`glass-btn-primary font-display min-h-[54px] w-full rounded-full text-sm font-bold tracking-[0.06em] uppercase ${PRESS_SCALE_CLASS}`}
        >
          Открыть
        </button>

        {SITE_CONFIG.previewMode && (
          <span className="glass-pill tabular-nums inline-flex items-center rounded-full px-3.5 py-1 text-xs font-medium text-[#CFC3E0]">
            {SITE_CONFIG.accessCode}
          </span>
        )}
      </div>

      {/* Frosted Optical Glass Hints Sheet — anchored origin-top-right toward '?' trigger */}
      <AnimatePresence>
        {showHints && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Подсказки к коду"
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
                    transition: MOTION_SPRING_PANEL,
                  }
            }
            exit={
              reduce
                ? { opacity: 0, transition: { duration: 0.15, ease: 'easeOut' } }
                : {
                    opacity: 0,
                    y: -12,
                    scale: 0.99,
                    filter: 'blur(4px)',
                    transition: { duration: 0.15, ease: 'easeOut' },
                  }
            }
            className="absolute inset-0 z-30 flex origin-top-right flex-col justify-between overflow-y-auto overscroll-contain bg-[#09060E]/92 px-5 pt-[max(18px,env(safe-area-inset-top))] pb-[max(26px,env(safe-area-inset-bottom))] backdrop-blur-2xl"
          >
            <div className="glass-pill flex min-h-[48px] items-center justify-between rounded-full py-1 pr-1.5 pl-4">
              <span className="font-display text-xs font-bold tracking-[0.08em] text-[#F8F4FC] uppercase">
                Подсказки к коду
              </span>
              <button
                ref={hintsCloseRef}
                type="button"
                onClick={closeHints}
                aria-label="Закрыть подсказки"
                className={`flex h-10 w-10 items-center justify-center rounded-full text-[#CFC3E0] hover:bg-white/10 hover:text-[#F8F4FC] ${PRESS_SCALE_CLASS}`}
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            <ol className="glass-panel my-5 flex flex-col divide-y divide-white/10 rounded-[24px] px-5 py-2">
              {SITE_CONFIG.lockHints.map((hint, idx) => (
                <li key={idx} className="flex items-start gap-3.5 py-4">
                  <span className="glass-well font-display tabular-nums mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-[#FF4D6A]">
                    {idx + 1}
                  </span>
                  <span className="text-pretty text-sm leading-relaxed text-[#F8F4FC]">
                    {hint}
                  </span>
                </li>
              ))}
            </ol>

            <button
              type="button"
              onClick={closeHints}
              className={`glass-btn-soft font-display min-h-[50px] w-full rounded-full text-xs font-bold tracking-[0.08em] uppercase ${PRESS_SCALE_CLASS}`}
            >
              К замку
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
};
