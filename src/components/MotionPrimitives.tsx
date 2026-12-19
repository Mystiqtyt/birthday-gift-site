import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

/**
 * Exact better-motion spring tokens (bounce is ALWAYS 0).
 */
export const MOTION_SPRING_SWAP = { type: 'spring' as const, duration: 0.3, bounce: 0 };
export const MOTION_SPRING_INDICATOR = { type: 'spring' as const, duration: 0.4, bounce: 0 };
export const MOTION_SPRING_PANEL = { type: 'spring' as const, duration: 0.38, bounce: 0 };

/**
 * Exact better-motion press class for Tailwind v4 (which maps scale-[...] to CSS `scale`).
 * Scales to 0.96 over 150ms ease-out, never scaling when disabled.
 */
export const PRESS_SCALE_CLASS =
  'transition-[scale,background-color,color,opacity,border-color] duration-150 ease-out enabled:active:scale-[0.96]';

/**
 * Suppresses every CSS transition for one frame during a theme/mood switch
 * so color changes commit cleanly without smearing.
 */
export function suppressThemeTransitions(): void {
  if (typeof document === 'undefined') return;
  const style = document.createElement('style');
  style.append(document.createTextNode('*,*::before,*::after{transition:none !important}'));
  document.head.append(style);
  void document.body.offsetHeight;
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => style.remove());
  });
}

/**
 * ResizeObserver layout-height hook (measures inner wrapper via offsetSize).
 */
export function useMeasure<T extends HTMLElement>({ offsetSize = true } = {}) {
  const [node, setNode] = useState<T | null>(null);
  const [bounds, setBounds] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (!node) return;

    const update = () => {
      if (offsetSize) {
        setBounds({ width: node.offsetWidth, height: node.offsetHeight });
        return;
      }
      const { width, height } = node.getBoundingClientRect();
      setBounds({ width, height });
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [node, offsetSize]);

  return [setNode, bounds] as const;
}

/**
 * Exact better-motion contextual icon cross-fade:
 * scale 0.25 -> 1, opacity 0 -> 1, blur 4px -> 0px, spring 0.3s bounce 0,
 * initial={false}, mode="popLayout", and useReducedMotion() opacity-only fallback.
 */
interface IconSwapProps {
  activeKey: string;
  children: React.ReactNode;
}

export const IconSwap: React.FC<IconSwapProps> = ({ activeKey, children }) => {
  const reduce = useReducedMotion();
  const hidden = reduce ? { opacity: 0 } : { opacity: 0, scale: 0.25, filter: 'blur(4px)' };
  const shown = reduce ? { opacity: 1 } : { opacity: 1, scale: 1, filter: 'blur(0px)' };

  return (
    <AnimatePresence initial={false} mode="popLayout">
      <motion.span
        key={activeKey}
        initial={hidden}
        animate={shown}
        exit={hidden}
        transition={reduce ? { duration: 0.15, ease: 'easeOut' } : MOTION_SPRING_SWAP}
        className="inline-flex items-center justify-center"
      >
        {children}
      </motion.span>
    </AnimatePresence>
  );
};

/**
 * Staged entrance item (100ms stagger, 12px translateY, 4px blur, 300ms ease-out).
 * Branches on useReducedMotion() so blur & travel are dropped under reduced motion.
 */
export function useStagedItemProps(index: number) {
  const reduce = useReducedMotion();
  return {
    initial: reduce ? { opacity: 0 } : { opacity: 0, y: 12, filter: 'blur(4px)' },
    animate: reduce
      ? { opacity: 1, transition: { duration: 0.15, ease: 'easeOut' as const } }
      : {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          transition: {
            duration: 0.3,
            ease: 'easeOut' as const,
            delay: index * 0.1,
          },
        },
    exit: reduce
      ? { opacity: 0, transition: { duration: 0.15, ease: 'easeOut' as const } }
      : {
          opacity: 0,
          y: -12,
          filter: 'blur(4px)',
          transition: { duration: 0.15, ease: 'easeOut' as const },
        },
  };
}
