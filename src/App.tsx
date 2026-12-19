import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, ChevronUp, Lock } from 'lucide-react';
import { SLIDES } from './data/presentation';
import { LockScreen } from './components/LockScreen';
import { SlideView } from './components/SlideView';
import { AudioToggle } from './components/AudioToggle';
import {
  MOTION_SPRING_INDICATOR,
  PRESS_SCALE_CLASS,
  suppressThemeTransitions,
} from './components/MotionPrimitives';

export const App: React.FC = () => {
  const [unlocked, setUnlocked] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [giftOpened, setGiftOpened] = useState(false);

  const reduce = useReducedMotion();
  const touchStartY = useRef<number | null>(null);
  const wheelLock = useRef<number>(0);

  const goTo = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(SLIDES.length - 1, nextIndex));
      if (clamped === currentIndex) return;
      setDirection(clamped > currentIndex ? 1 : -1);
      setCurrentIndex(clamped);
    },
    [currentIndex]
  );

  const goNext = useCallback(() => goTo(currentIndex + 1), [currentIndex, goTo]);
  const goPrev = useCallback(() => goTo(currentIndex - 1), [currentIndex, goTo]);

  useEffect(() => {
    if (!unlocked) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') {
        return;
      }
      if (e.key === ' ' && activeTag === 'BUTTON') {
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        goPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [unlocked, goNext, goPrev]);

  const handleWheel = (e: React.WheelEvent) => {
    if (!unlocked) return;
    const target = e.target as Element | null;
    if (target?.closest('input, textarea, select')) return;

    const scroller = target?.closest<HTMLElement>('.slide-scroll');
    if (scroller && scroller.scrollHeight > scroller.clientHeight + 2) {
      const canScroll =
        e.deltaY > 0
          ? scroller.scrollTop + scroller.clientHeight < scroller.scrollHeight - 2
          : scroller.scrollTop > 2;
      if (canScroll) return;
    }

    const now = Date.now();
    if (now - wheelLock.current < 480) return;
    if (Math.abs(e.deltaY) < 28) return;
    wheelLock.current = now;
    if (e.deltaY > 0) goNext();
    else goPrev();
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const target = e.target as Element | null;
    const scroller = target?.closest<HTMLElement>('.slide-scroll');
    const scrollable = scroller && scroller.scrollHeight > scroller.clientHeight + 2;
    if (
      target?.closest('input, textarea, select, button, video, [role="spinbutton"]') ||
      scrollable
    ) {
      touchStartY.current = null;
      return;
    }
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!unlocked || touchStartY.current === null) return;
    const delta = touchStartY.current - e.changedTouches[0].clientY;
    touchStartY.current = null;
    if (Math.abs(delta) < 48) return;
    if (delta > 0) goNext();
    else goPrev();
  };

  const activeSlide = SLIDES[currentIndex];
  const isRomantic = unlocked && activeSlide.mood === 'romantic';
  const prevMoodRef = useRef(isRomantic);

  // Suppress smeared color transitions across the theme/mood switch
  useEffect(() => {
    if (prevMoodRef.current !== isRomantic) {
      suppressThemeTransitions();
      prevMoodRef.current = isRomantic;
    }
  }, [isRomantic]);

  const progressPct = ((currentIndex + 1) / SLIDES.length) * 100;

  return (
    <main
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      data-mood={isRomantic ? 'romantic' : 'default'}
      className="glass-world relative flex h-[100dvh] w-full items-center justify-center overflow-hidden md:p-6"
    >
      {/* Portrait Optical Glass Frame — Full-screen on mobile, floating 9:16 glass slab on desktop */}
      <div
        data-mood={isRomantic ? 'romantic' : 'default'}
        className="glass-stage glass-stage-frame relative h-full w-full overflow-hidden md:h-[min(92dvh,860px)] md:w-auto md:aspect-[9/16] md:max-w-[430px] md:rounded-[34px]"
      >
        {/* Floating Optical Glass Top Pill Bar */}
        {unlocked && (
          <header className="pointer-events-none absolute inset-x-0 top-0 z-30 px-4 pt-[max(14px,env(safe-area-inset-top))]">
            <div
              className={`pointer-events-auto flex items-center justify-between gap-3 rounded-full py-1.5 pr-1.5 pl-4 ${
                isRomantic ? 'glass-pill-rose' : 'glass-pill'
              }`}
            >
              {SLIDES.length <= 14 ? (
                <div className="flex min-w-0 flex-1 items-center gap-1">
                  {SLIDES.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => goTo(idx)}
                      aria-label={`Слайд ${idx + 1}`}
                      className={`py-2.5 transition-[flex-grow] duration-250 ease-out ${
                        idx === currentIndex ? 'flex-[2]' : 'flex-1'
                      }`}
                    >
                      <span
                        className={`block h-[3px] w-full rounded-full transition-colors duration-150 ease-out ${
                          idx === currentIndex
                            ? 'bg-[#FFB4A1]'
                            : idx < currentIndex
                              ? 'bg-[#E07A5F]/65'
                              : 'bg-[#55423E]/50'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="h-[4px] flex-1 overflow-hidden rounded-full bg-[#55423E]/45">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-[#E07A5F] to-[#FFB4A1]"
                      initial={false}
                      animate={{ width: `${progressPct}%` }}
                      transition={MOTION_SPRING_INDICATOR}
                    />
                  </div>
                  <span
                    className="font-mono-code tabular-nums shrink-0 text-[11px] font-medium tracking-[0.04em] text-[#DBC1BA]"
                  >
                    {String(currentIndex + 1).padStart(2, '0')}/{SLIDES.length}
                  </span>
                </div>
              )}

              <div className="flex shrink-0 items-center gap-1">
                <AudioToggle romantic={isRomantic} />
                <button
                  type="button"
                  onClick={() => {
                    setUnlocked(false);
                    setCurrentIndex(0);
                  }}
                  aria-label="Заблокировать"
                  className={`flex h-9 w-9 items-center justify-center rounded-full text-[#DBC1BA] hover:bg-[#2D2928] hover:text-[#F2E9E4] ${PRESS_SCALE_CLASS}`}
                >
                  <Lock className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>
            </div>
          </header>
        )}

        {/* Active Stage Content — exact 8px page transition, 150ms asymmetric exit */}
        <AnimatePresence mode="wait" custom={direction}>
          {!unlocked ? (
            <LockScreen key="lock-screen" onUnlock={() => setUnlocked(true)} />
          ) : (
            <motion.div
              key={activeSlide.id}
              custom={direction}
              initial={
                reduce
                  ? { opacity: 0 }
                  : { opacity: 0, y: direction > 0 ? 8 : -8, scale: 0.99 }
              }
              animate={
                reduce
                  ? { opacity: 1, transition: { duration: 0.15, ease: 'easeOut' } }
                  : {
                      opacity: 1,
                      y: 0,
                      scale: 1,
                      transition: { duration: 0.25, ease: 'easeOut' },
                    }
              }
              exit={
                reduce
                  ? { opacity: 0, transition: { duration: 0.15, ease: 'easeOut' } }
                  : {
                      opacity: 0,
                      y: direction > 0 ? -8 : 8,
                      scale: 0.99,
                      transition: { duration: 0.15, ease: 'easeOut' },
                    }
              }
              className="h-full w-full"
            >
              <SlideView
                slide={activeSlide}
                giftOpened={giftOpened}
                onOpenGift={() => setGiftOpened(true)}
                onNext={goNext}
                onRestart={() => goTo(0)}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Centered Bottom Floating Glass Pill Dock */}
        {unlocked && currentIndex > 0 && (
          <nav
            aria-label="Навигация по слайдам"
            className="pointer-events-none absolute inset-x-0 bottom-[max(16px,env(safe-area-inset-bottom))] z-30 flex justify-center md:hidden"
          >
            <div
              className={`pointer-events-auto inline-flex items-center gap-1 rounded-full p-1 ${
                isRomantic ? 'glass-pill-rose' : 'glass-pill'
              }`}
            >
              <button
                type="button"
                onClick={goPrev}
                aria-label="Предыдущий слайд"
                className={`flex h-11 w-11 items-center justify-center rounded-full text-[#E9E1DE] hover:bg-[#2D2928] hover:text-[#F2E9E4] ${PRESS_SCALE_CLASS}`}
              >
                <ChevronUp className="h-4 w-4" strokeWidth={2} />
              </button>
              <span aria-hidden="true" className="h-4 w-[1px] bg-[#55423E]/55" />
              <button
                type="button"
                onClick={goNext}
                disabled={currentIndex >= SLIDES.length - 1}
                aria-label="Следующий слайд"
                className={`flex h-11 w-11 items-center justify-center rounded-full text-[#E9E1DE] hover:bg-[#2D2928] hover:text-[#F2E9E4] ${PRESS_SCALE_CLASS} disabled:cursor-not-allowed disabled:opacity-25`}
              >
                <ChevronDown className="h-4 w-4" strokeWidth={2} />
              </button>
            </div>
          </nav>
        )}
      </div>

      {/* Desktop Floating Glass Vertical Pill Navigator */}
      {unlocked && (
        <aside className="hidden md:ml-5 md:flex">
          <div
            className={`flex flex-col items-center gap-1.5 rounded-full p-1.5 ${
              isRomantic ? 'glass-pill-rose' : 'glass-pill'
            }`}
          >
            <button
              type="button"
              onClick={goPrev}
              disabled={currentIndex === 0}
              aria-label="Предыдущий слайд"
              className={`flex h-10 w-10 items-center justify-center rounded-full text-[#E9E1DE] hover:bg-[#2D2928] hover:text-[#F2E9E4] ${PRESS_SCALE_CLASS} disabled:cursor-not-allowed disabled:opacity-25`}
            >
              <ChevronUp className="h-4 w-4" strokeWidth={2} />
            </button>

            <span className="font-mono-code tabular-nums px-1 py-0.5 text-[11px] font-medium text-[#DBC1BA]">
              {currentIndex + 1}/{SLIDES.length}
            </span>

            <button
              type="button"
              onClick={goNext}
              disabled={currentIndex === SLIDES.length - 1}
              aria-label="Следующий слайд"
              className={`flex h-10 w-10 items-center justify-center rounded-full text-[#E9E1DE] hover:bg-[#2D2928] hover:text-[#F2E9E4] ${PRESS_SCALE_CLASS} disabled:cursor-not-allowed disabled:opacity-25`}
            >
              <ChevronDown className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>
        </aside>
      )}
    </main>
  );
};

export default App;
