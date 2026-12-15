import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { HelpCircle, X } from 'lucide-react';
import { SITE_CONFIG } from '../data/presentation';
import { playDrumTick, playErrorThud, playUnlockClick } from '../utils/sound';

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
      className={`drum-cylinder relative flex h-[220px] select-none flex-col items-center justify-between overflow-hidden rounded-[8px] border transition-colors ${
        isFocused
          ? 'border-[rgba(212,25,44,0.65)]'
          : 'border-[rgba(158,122,212,0.22)]'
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
        className="font-display tabular-nums flex h-[64px] w-full items-center justify-center text-xl font-light text-[#6E5C8A] transition-colors hover:text-[#B9A7D6]"
      >
        {prevVal}
      </button>

      {/* Active center digit */}
      <motion.span
        key={value}
        initial={{ y: -12, opacity: 0.35 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        className="font-display tabular-nums pointer-events-none text-[42px] font-medium leading-none text-[#F4EFF8]"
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
        className="font-display tabular-nums flex h-[64px] w-full items-center justify-center text-xl font-light text-[#6E5C8A] transition-colors hover:text-[#B9A7D6]"
      >
        {nextVal}
      </button>
    </div>
  );
};

export const LockScreen: React.FC<LockScreenProps> = ({ onUnlock }) => {
  // Start slightly offset from the code so the user can dial or type it
  const [digits, setDigits] = useState<number[]>([0, 0, 0, 0]);
  const [activeCol, setActiveCol] = useState<number>(0);
  const [status, setStatus] = useState<'idle' | 'error' | 'unlocked'>('idle');
  const [errorCount, setErrorCount] = useState(0);
  const [showHints, setShowHints] = useState(false);
  const typedCount = useRef(0);
  const errorTimerRef = useRef<number | null>(null);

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
        window.setTimeout(() => onUnlock(), 420);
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

  // Direct keyboard typing: typing 4 digits fills drums left-to-right
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showHints) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setShowHints(false);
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
  }, [activeCol, attemptUnlock, digits, showHints, status]);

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
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="relative flex h-full w-full flex-col items-center justify-between bg-[#09070C] px-6 py-10"
    >
      {/* Minimal top status indicator + discreet hints trigger */}
      <div className="relative flex min-h-[40px] w-full items-center justify-center">
        <div role="status" aria-live="polite" className="flex items-center gap-2.5">
          <span
            className={`h-2 w-2 rounded-full transition-colors duration-300 ${
              status === 'unlocked'
                ? 'bg-[#9E7AD4]'
                : status === 'error'
                  ? 'bg-[#D4192C]'
                  : 'bg-[#D4192C]/70'
            }`}
          />
          <span
            className={`font-display text-[11px] font-light tracking-[0.2em] uppercase transition-colors ${
              status === 'error' ? 'text-[#F4EFF8]' : 'text-[#A496B8]'
            }`}
          >
            {status === 'error' ? errorMessage : 'Код'}
          </span>
        </div>

        {hasHints && (
          <button
            type="button"
            onClick={() => setShowHints((prev) => !prev)}
            aria-label={showHints ? 'Закрыть подсказки' : 'Подсказки к коду'}
            aria-expanded={showHints}
            className="absolute right-0 flex h-10 w-10 items-center justify-center rounded-full bg-[#130B20] text-[#B9A7D6] transition-colors hover:bg-[#190D2B] hover:text-[#F4EFF8]"
          >
            <HelpCircle className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Centerpiece: 4 Mechanical Combination Drums */}
      <motion.div
        animate={status === 'error' ? { x: [0, -10, 10, -6, 6, 0] } : { x: 0 }}
        transition={{ duration: 0.38 }}
        className="relative w-full max-w-[330px]"
      >
        {/* Horizontal crimson alignment wire behind the active digit row */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[-14px] top-1/2 z-20 flex -translate-y-1/2 items-center justify-between"
        >
          <span className="h-2.5 w-1.5 bg-[#D4192C]" />
          <span className="h-[1px] flex-1 bg-[#D4192C]/45" />
          <span className="h-2.5 w-1.5 bg-[#D4192C]" />
        </div>

        <div className="relative z-10 grid grid-cols-4 gap-2.5">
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

      {/* Single Clean Action */}
      <div className="flex w-full max-w-[330px] flex-col items-center gap-3">
        <button
          type="button"
          onClick={() => attemptUnlock(digits)}
          className="font-display min-h-[52px] w-full rounded-[8px] bg-[#D4192C] text-xs font-medium tracking-[0.18em] text-white uppercase transition-colors hover:bg-[#E82035] active:scale-[0.98]"
        >
          Открыть
        </button>

        {SITE_CONFIG.previewMode && (
          <span className="tabular-nums text-[11px] text-[#A496B8]">
            {SITE_CONFIG.accessCode}
          </span>
        )}
      </div>

      {/* Discreet 4-Digit Clues Overlay */}
      <AnimatePresence>
        {showHints && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Подсказки к коду"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 z-30 flex flex-col justify-between bg-[#130B20]/98 px-7 py-10 backdrop-blur-sm"
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-xs font-medium tracking-[0.18em] text-[#F4EFF8] uppercase">
                Подсказки
              </span>
              <button
                type="button"
                onClick={() => setShowHints(false)}
                aria-label="Закрыть подсказки"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#190D2B] text-[#F4EFF8] transition-colors hover:bg-[#D4192C]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <ol className="flex flex-col gap-5">
              {SITE_CONFIG.lockHints.map((hint, idx) => (
                <li
                  key={idx}
                  className="flex items-baseline gap-4 border-b border-[rgba(158,122,212,0.16)] pb-4 last:border-b-0 last:pb-0"
                >
                  <span className="font-display tabular-nums text-base font-medium text-[#D4192C]">
                    {idx + 1}
                  </span>
                  <span className="text-sm leading-relaxed text-[#F4EFF8]">{hint}</span>
                </li>
              ))}
            </ol>

            <button
              type="button"
              onClick={() => setShowHints(false)}
              className="font-display min-h-[48px] w-full rounded-[8px] border border-[rgba(158,122,212,0.3)] text-xs font-medium tracking-[0.16em] text-[#F4EFF8] uppercase transition-colors hover:border-[#D4192C] hover:bg-[#D4192C]"
            >
              К замку
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
};
