import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ChevronUp, Lock } from 'lucide-react';
import { SLIDES } from './data/presentation';
import { LockScreen } from './components/LockScreen';
import { SlideView } from './components/SlideView';
import { AudioToggle } from './components/AudioToggle';

export const App: React.FC = () => {
  const [unlocked, setUnlocked] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [giftOpened, setGiftOpened] = useState(false);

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
    const now = Date.now();
    if (now - wheelLock.current < 520) return;
    if (Math.abs(e.deltaY) < 28) return;
    wheelLock.current = now;
    if (e.deltaY > 0) goNext();
    else goPrev();
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const targetTag = (e.target as HTMLElement | null)?.tagName;
    if (targetTag === 'INPUT' || targetTag === 'TEXTAREA') {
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

  return (
    <main
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className={`relative flex h-[100dvh] w-full items-center justify-center overflow-hidden transition-colors duration-500 md:p-6 ${
        isRomantic ? 'bg-[#0F050B]' : 'bg-[#050408]'
      }`}
    >
      {/* Portrait Presentation Frame (Full screen on mobile, centered 9:16 stage on desktop) */}
      <div className="relative h-full w-full overflow-hidden bg-[#09070C] md:h-[min(92dvh,860px)] md:w-auto md:aspect-[9/16] md:max-w-[440px] md:rounded-[14px] md:shadow-[0_32px_100px_rgba(0,0,0,0.85)]">
        {/* Whisper-quiet floating top bar when unlocked */}
        {unlocked && (
          <header className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-3 px-4 pt-4">
            {/* Clean progress indicator: segmented for short decks, continuous rail for long decks */}
            {SLIDES.length <= 14 ? (
              <div className="pointer-events-auto flex min-w-0 flex-1 max-w-[240px] items-center gap-1">
                {SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => goTo(idx)}
                    aria-label={`Слайд ${idx + 1}`}
                    className={`py-3 transition-all duration-300 ${
                      idx === currentIndex ? 'flex-[2]' : 'flex-1'
                    }`}
                  >
                    <span
                      className={`block h-[2px] w-full transition-colors duration-300 ${
                        idx === currentIndex
                          ? 'bg-[#D4192C]'
                          : idx < currentIndex
                            ? 'bg-[#9E7AD4]'
                            : 'bg-white/25'
                      }`}
                    />
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex min-w-0 flex-1 max-w-[220px] items-center gap-3">
                <div className="h-[2px] flex-1 overflow-hidden rounded-full bg-white/20">
                  <div
                    className={`h-full transition-all duration-300 ${
                      isRomantic ? 'bg-[#E88CA5]' : 'bg-[#D4192C]'
                    }`}
                    style={{ width: `${((currentIndex + 1) / SLIDES.length) * 100}%` }}
                  />
                </div>
                <span
                  className={`tabular-nums shrink-0 text-[11px] transition-colors ${
                    isRomantic ? 'text-[#F2B8C6]' : 'text-[#B9A7D6]'
                  }`}
                >
                  {currentIndex + 1}/{SLIDES.length}
                </span>
              </div>
            )}

            <div className="pointer-events-auto flex items-center gap-1.5">
              <AudioToggle />
              <button
                type="button"
                onClick={() => {
                  setUnlocked(false);
                  setCurrentIndex(0);
                }}
                aria-label="Заблокировать"
                className={`flex h-10 w-10 items-center justify-center rounded-full backdrop-blur-sm transition-colors ${
                  isRomantic
                    ? 'bg-[#1B0916]/70 text-[#FDF2F6] hover:bg-[#B8294D]'
                    : 'bg-[#09070C]/55 text-[#F4EFF8]/85 hover:bg-[#1D1033]'
                }`}
              >
                <Lock className="h-4 w-4" />
              </button>
            </div>
          </header>
        )}

        {/* Active Stage Content */}
        <AnimatePresence mode="wait" custom={direction}>
          {!unlocked ? (
            <LockScreen key="lock-screen" onUnlock={() => setUnlocked(true)} />
          ) : (
            <motion.div
              key={activeSlide.id}
              custom={direction}
              initial={{ opacity: 0, y: direction > 0 ? 32 : -32 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: direction > 0 ? -24 : 24 }}
              transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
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

        {/* Minimal mobile prev/next corner taps (only after cover) */}
        {unlocked && currentIndex > 0 && (
          <div className="pointer-events-none absolute right-4 bottom-4 z-30 flex flex-col gap-1.5 md:hidden">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Назад"
              className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#09070C]/65 text-[#F4EFF8] backdrop-blur-sm"
            >
              <ChevronUp className="h-4 w-4" />
            </button>
            {currentIndex < SLIDES.length - 1 && (
              <button
                type="button"
                onClick={goNext}
                aria-label="Дальше"
                className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#09070C]/65 text-[#F4EFF8] backdrop-blur-sm"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Desktop quiet side controls — zero text clutter */}
      {unlocked && (
        <div className="hidden md:flex md:flex-col md:items-center md:gap-2 md:pl-5">
          <button
            type="button"
            onClick={goPrev}
            disabled={currentIndex === 0}
            aria-label="Предыдущий слайд"
            className={`flex h-11 w-11 items-center justify-center rounded-full border text-[#F4EFF8] transition-colors disabled:opacity-20 ${
              isRomantic
                ? 'border-[rgba(242,184,198,0.28)] hover:border-[#B8294D] hover:bg-[#B8294D]'
                : 'border-[rgba(158,122,212,0.2)] hover:border-[#D4192C] hover:bg-[#D4192C]'
            }`}
          >
            <ChevronUp className="h-4 w-4" />
          </button>
          <span
            className={`tabular-nums py-1 text-[11px] transition-colors ${
              isRomantic ? 'text-[#E4BAC9]' : 'text-[#8D7BA8]'
            }`}
          >
            {currentIndex + 1}/{SLIDES.length}
          </span>
          <button
            type="button"
            onClick={goNext}
            disabled={currentIndex === SLIDES.length - 1}
            aria-label="Следующий слайд"
            className={`flex h-11 w-11 items-center justify-center rounded-full border text-[#F4EFF8] transition-colors disabled:opacity-20 ${
              isRomantic
                ? 'border-[rgba(242,184,198,0.28)] hover:border-[#B8294D] hover:bg-[#B8294D]'
                : 'border-[rgba(158,122,212,0.2)] hover:border-[#D4192C] hover:bg-[#D4192C]'
            }`}
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
      )}
    </main>
  );
};

export default App;
