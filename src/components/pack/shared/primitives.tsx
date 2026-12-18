import { createElement, type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('mx-auto w-full max-w-[1320px] px-5 md:px-10', className)}>{children}</div>;
}

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
};

const REVEAL_CHECKS = new Set<() => void>();
let revealRafId: number | null = null;

function flushRevealChecks() {
  revealRafId = null;
  for (const check of Array.from(REVEAL_CHECKS)) {
    check();
  }
}

function scheduleRevealChecks() {
  if (revealRafId !== null || typeof window === 'undefined') return;
  revealRafId = window.requestAnimationFrame(flushRevealChecks);
}

function subscribeRevealCheck(fn: () => void): () => void {
  if (REVEAL_CHECKS.size === 0 && typeof window !== 'undefined') {
    window.addEventListener('scroll', scheduleRevealChecks, { passive: true });
    window.addEventListener('resize', scheduleRevealChecks, { passive: true });
  }
  REVEAL_CHECKS.add(fn);
  return () => {
    REVEAL_CHECKS.delete(fn);
    if (REVEAL_CHECKS.size === 0 && typeof window !== 'undefined') {
      window.removeEventListener('scroll', scheduleRevealChecks);
      window.removeEventListener('resize', scheduleRevealChecks);
      if (revealRafId !== null) {
        window.cancelAnimationFrame(revealRafId);
        revealRafId = null;
      }
    }
  };
}

const REVEAL_MAX_DELAY_SECONDS = 0.35;
const REVEAL_FAILSAFE_MIN_MS = 900;
const REVEAL_FAILSAFE_MAX_MS = 1400;

/**
 * Normalizes Reveal/Enter delay props to seconds so accidental ms values
 * like delay={index * 40} never stall cards at opacity: 0 for 40-320s.
 */
export function normalizeMotionDelay(delay = 0): number {
  if (typeof delay !== 'number' || !Number.isFinite(delay) || delay <= 0) {
    return 0;
  }
  const inSeconds = delay >= 2 ? delay / 1000 : delay;
  return Math.min(REVEAL_MAX_DELAY_SECONDS, Math.round(inSeconds * 1000) / 1000);
}

export function Reveal({ children, className, delay = 0 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const safeDelay = normalizeMotionDelay(delay);
  const [revealed, setRevealed] = useState(() => {
    if (typeof window === 'undefined') return true;
    return (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !('IntersectionObserver' in window)
    );
  });

  useEffect(() => {
    if (revealed) return;
    const el = ref.current;
    if (!el) return;

    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !('IntersectionObserver' in window)
    ) {
      setRevealed(true);
      return;
    }

    const isVerticallyReached = (marginFactor: number) => {
      const rect = el.getBoundingClientRect();
      return rect.top <= window.innerHeight * marginFactor || rect.bottom <= window.innerHeight;
    };

    if (isVerticallyReached(1.15)) {
      setRevealed(true);
      return;
    }

    let unsubScroll = () => {};
    let failsafeTimer: number | null = null;
    const revealNow = () => {
      setRevealed(true);
      observer.disconnect();
      unsubScroll();
      if (failsafeTimer !== null) {
        window.clearTimeout(failsafeTimer);
        failsafeTimer = null;
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight * 1.15) {
            revealNow();
            break;
          }
        }
      },
      { threshold: 0, rootMargin: '120px 0px 120px 0px' },
    );
    observer.observe(el);

    unsubScroll = subscribeRevealCheck(() => {
      if (isVerticallyReached(1.15)) {
        revealNow();
      }
    });

    const failsafeMs = Math.min(
      REVEAL_FAILSAFE_MAX_MS,
      Math.max(REVEAL_FAILSAFE_MIN_MS, Math.round(safeDelay * 1000) + REVEAL_FAILSAFE_MIN_MS),
    );
    failsafeTimer = window.setTimeout(revealNow, failsafeMs);

    return () => {
      observer.disconnect();
      unsubScroll();
      if (failsafeTimer !== null) {
        window.clearTimeout(failsafeTimer);
      }
    };
  }, [revealed, safeDelay]);

  return (
    <div
      ref={ref}
      data-mwg-reveal={revealed ? 'shown' : 'pending'}
      className={cn('mwg-reveal', className)}
      style={safeDelay ? ({ '--mwg-delay': `${safeDelay}s` } as CSSProperties) : undefined}
    >
      {children}
    </div>
  );
}

export function Enter({ children, className, delay = 0 }: RevealProps) {
  const safeDelay = normalizeMotionDelay(delay);
  return (
    <div
      className={cn('mwg-enter', className)}
      style={safeDelay ? ({ '--mwg-delay': `${safeDelay}s` } as CSSProperties) : undefined}
    >
      {children}
    </div>
  );
}

type MediaProps = {
  src: string;
  alt: string;
  className?: string;
  position?: string;
  priority?: boolean;
  [key: `data-${string}`]: unknown;
  [key: `aria-${string}`]: unknown;
};

function pickPassthroughProps(rest: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(rest)) {
    if (key.startsWith('data-') || key.startsWith('aria-')) {
      out[key] = value;
    }
  }
  return out;
}

/**
 * Backward-compatibility media shim. Pack blocks and templates emit native image elements
 * directly so visual editor selection/deletion/replacement targets each call site
 * instead of mutating this shared file. Using createElement here ensures even
 * manual Media/HeroMedia callers forward their own data-md-id without
 * jsx-inspector tagging an internal image element inside primitives.tsx.
 * Loading shimmer and silent retries are provided globally by MediaSkeletonRuntime.
 */
export function Media({ src, alt, className, position = 'center', priority = false, ...rest }: MediaProps) {
  const trimmedSrc = typeof src === 'string' ? src.trim() : '';
  const passthrough = pickPassthroughProps(rest);
  if (!trimmedSrc) {
    return createElement('div', {
      ...passthrough,
      className: cn('relative h-full w-full overflow-hidden bg-muted', className),
      role: 'img',
      'aria-label': alt,
    });
  }
  return createElement('img', {
    ...passthrough,
    src: trimmedSrc,
    alt,
    loading: priority ? 'eager' : 'lazy',
    decoding: 'async',
    fetchPriority: priority ? 'high' : undefined,
    className: cn('block h-full w-full bg-muted object-cover', className),
    style: { objectPosition: position },
  });
}

export function HeroMedia({ src, alt, className, position = 'center', ...rest }: Omit<MediaProps, 'priority'>) {
  const trimmedSrc = typeof src === 'string' ? src.trim() : '';
  const passthrough = pickPassthroughProps(rest);
  if (!trimmedSrc) {
    return createElement('div', {
      ...passthrough,
      className: cn('relative h-full w-full overflow-hidden bg-muted', className),
      role: 'img',
      'aria-label': alt,
    });
  }
  return createElement('img', {
    ...passthrough,
    src: trimmedSrc,
    alt,
    loading: 'eager',
    decoding: 'async',
    fetchPriority: 'high',
    className: cn('mwg-hero-img block h-full w-full bg-muted object-cover', className),
    style: { objectPosition: position },
  });
}

export type NavLink = { label: string; href: string };
export type Action = { label: string; href: string };
