import { useRef, useSyncExternalStore, type ReactNode } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";

const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";
const DESKTOP_MOTION_QUERY = "(min-width: 768px) and (prefers-reduced-motion: no-preference)";
const DESKTOP_TALL_MOTION_QUERY =
  "(min-width: 768px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)";

function useMediaQuery(query: string, serverFallback: boolean): boolean {
  return useSyncExternalStore(
    (notify) => {
      if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
        return () => {};
      }
      const media = window.matchMedia(query);
      if (typeof media.addEventListener === "function") {
        media.addEventListener("change", notify);
        return () => media.removeEventListener("change", notify);
      }
      media.addListener(notify);
      return () => media.removeListener(notify);
    },
    () => {
      if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
        return serverFallback;
      }
      return window.matchMedia(query).matches;
    },
    () => serverFallback,
  );
}

/** Live subscription to OS prefers-reduced-motion setting. */
export function useMotionReduced(): boolean {
  return useMediaQuery(REDUCE_QUERY, false);
}

function normalizeDelaySeconds(delay: number): number {
  if (!Number.isFinite(delay) || delay <= 0) return 0;
  // Guard against accidental millisecond values (e.g. 120 -> 0.12s)
  const seconds = delay > 10 ? delay / 1000 : delay;
  return Math.min(seconds, 0.8);
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

export interface ScrollRevealProps {
  children: ReactNode;
  /** Delay in seconds (e.g. 0.08). Values > 10 are auto-converted from ms. */
  delay?: number;
  /** Initial vertical offset in px (default 18). */
  y?: number;
  className?: string;
}

/**
 * Auxiliary below-the-fold entrance (secondary support only — never sufficient alone
 * as a showcase page's primary scroll centerpiece).
 * NEVER wrap the primary Hero above the fold — keep Hero immediately visible at scrollY = 0.
 */
export function ScrollReveal({
  children,
  delay = 0,
  y = 18,
  className = "",
}: ScrollRevealProps) {
  const reduce = useMotionReduced();
  const safeDelay = normalizeDelaySeconds(delay);
  return (
    <motion.div
      data-linkraft-motion="reveal"
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: reduce ? 0 : 0.55, delay: reduce ? 0 : safeDelay, ease: EASE_OUT_EXPO }}
    >
      {children}
    </motion.div>
  );
}

export interface StaggerRevealProps {
  children: ReactNode;
  /** Stagger interval in seconds (default 0.07s). */
  stagger?: number;
  className?: string;
}

/** Auxiliary split-and-stagger entrance for below-the-fold cards/items. */
export function StaggerReveal({
  children,
  stagger = 0.07,
  className = "",
}: StaggerRevealProps) {
  const reduce = useMotionReduced();
  const step = Math.min(Math.max(stagger, 0.03), 0.14);
  return (
    <motion.div
      data-linkraft-motion="stagger"
      className={className}
      initial={reduce ? false : "hidden"}
      whileInView="visible"
      viewport={{ once: true, amount: 0.08 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: reduce ? 0 : step,
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

export interface StaggerItemProps {
  children: ReactNode;
  className?: string;
}

export function StaggerItem({ children, className = "" }: StaggerItemProps) {
  const reduce = useMotionReduced();
  return (
    <motion.div
      className={className}
      variants={{
        hidden: reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: reduce ? 0 : 0.48, ease: EASE_OUT_EXPO },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

export interface ScrollImageRevealProps {
  children: ReactNode;
  className?: string;
  /** Subtle pointer-fine hover scale on inner image (default true). */
  hoverZoom?: boolean;
  /** Pure neutral 1px inset image outline (rgba(0,0,0,0.1) light / rgba(255,255,255,0.1) dark). */
  outline?: boolean;
}

/** Below-the-fold restrained bottom-crop reveal + pointer-fine zoom + neutral 1px inset outline. */
export function ScrollImageReveal({
  children,
  className = "",
  hoverZoom = true,
  outline = true,
}: ScrollImageRevealProps) {
  const reduce = useMotionReduced();
  const hoverCls = hoverZoom
    ? "[&_img]:transition-transform [&_img]:duration-500 [&_img]:ease-[cubic-bezier(0.22,1,0.36,1)] hover:[&_img]:scale-[1.045]"
    : "";
  const outlineCls = outline ? "craft-img-outline" : "";
  return (
    <motion.div
      data-linkraft-motion="image-reveal"
      className={`relative overflow-hidden ${outlineCls} ${hoverCls} ${className}`.trim()}
      initial={reduce ? false : { clipPath: "inset(0% 0% 14% 0%)", opacity: 0.85 }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: reduce ? 0 : 0.72, ease: EASE_OUT_EXPO }}
    >
      {children}
    </motion.div>
  );
}

export interface ScrollParallaxImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  /** Vertical parallax shift percentage (default 12 -> -12% to +12% clearly visible depth). */
  range?: number;
}

/** Continuous GPU-composited scroll parallax frame for below-the-fold showcase photography. */
export function ScrollParallaxImage({
  src,
  alt,
  className = "",
  imgClassName = "",
  range = 12,
}: ScrollParallaxImageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const animated = useMediaQuery(DESKTOP_MOTION_QUERY, false);
  const clamped = Math.min(Math.max(range, 6), 16);
  const scaleFactor = 1 + (clamped * 2) / 100 + 0.04;
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [`-${clamped}%`, `${clamped}%`]);

  return (
    <div
      ref={ref}
      data-linkraft-motion="parallax"
      className={`relative overflow-hidden craft-img-outline ${className}`.trim()}
    >
      <motion.img
        src={src}
        alt={alt}
        loading="lazy"
        style={animated ? { y, scale: scaleFactor } : undefined}
        className={`h-full w-full object-cover ${imgClassName}`.trim()}
      />
    </div>
  );
}

export interface ScrollDriftBandProps {
  /** Short brand statement or domain phrase repeated across a horizontal scroll-driven band. */
  text: string;
  className?: string;
}

/** Continuous horizontal scroll-scrubbed typographic band (zero extra vertical scroll height). */
export function ScrollDriftBand({ text, className = "" }: ScrollDriftBandProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useMotionReduced();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], ["2%", "-18%"]);
  return (
    <div
      ref={ref}
      data-linkraft-motion="drift-band"
      className={`overflow-x-clip py-6 select-none ${className}`.trim()}
    >
      <span className="sr-only">{text}</span>
      <motion.div
        aria-hidden="true"
        className="flex w-max items-baseline gap-10 whitespace-nowrap font-display text-5xl font-semibold tracking-tight opacity-85 md:text-7xl"
        style={reduce ? undefined : { x }}
      >
        <span>{text}</span>
        <span style={{ WebkitTextStroke: "1px currentColor", WebkitTextFillColor: "transparent", opacity: 0.45 }}>
          {text}
        </span>
        <span>{text}</span>
      </motion.div>
    </div>
  );
}

export interface EditorialShowcaseProps {
  /** 1-2 short semantic lines for the centerpiece title. */
  titleLines: string[];
  description: string;
  image: { src: string; alt: string };
  /** Offset in px below fixed navigation (default 80). */
  stickyTop?: number;
  className?: string;
}

function AnimatedEditorialShowcase({
  titleLines,
  description,
  image,
  stickyTop = 80,
  className = "",
}: EditorialShowcaseProps) {
  const target = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target, offset: ["start start", "end end"] });
  const scale = useTransform(scrollYProgress, [0, 0.72, 1], [0.76, 1, 1]);
  const borderRadius = useTransform(scrollYProgress, [0, 0.72], [22, 0]);
  const titleY = useTransform(scrollYProgress, [0, 0.68], [0, -110]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.35, 0.68], [1, 1, 0]);
  const captionY = useTransform(scrollYProgress, [0.32, 0.76], [34, 0]);
  const captionOpacity = useTransform(scrollYProgress, [0.32, 0.76], [0, 1]);

  return (
    <div
      ref={target}
      data-linkraft-motion="editorial-showcase"
      className={`relative h-[165dvh] ${className}`.trim()}
    >
      <div
        className="sticky overflow-hidden"
        style={{ top: stickyTop, height: `calc(100dvh - ${stickyTop}px)` }}
      >
        <motion.div
          data-editorial-frame
          className="absolute inset-0 overflow-hidden craft-img-outline"
          style={{ scale, borderRadius }}
        >
          <img src={image.src} alt={image.alt} loading="lazy" className="h-full w-full object-cover" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/72 via-black/22 to-black/15" />
        </motion.div>
        <motion.h2
          aria-label={titleLines.join(" ")}
          className="pointer-events-none absolute inset-x-8 top-[30%] text-balance text-center font-display text-4xl font-semibold leading-tight text-white lg:text-6xl"
          style={{ y: titleY, opacity: titleOpacity }}
        >
          {titleLines.map((line, index) => (
            <span key={index} aria-hidden="true" className="block">
              {line}
            </span>
          ))}
        </motion.h2>
        <motion.p
          className="pointer-events-none absolute bottom-10 left-[8%] right-[8%] max-w-2xl text-pretty text-lg leading-relaxed text-white/90 lg:text-2xl"
          style={{ y: captionY, opacity: captionOpacity }}
        >
          {description}
        </motion.p>
      </div>
    </div>
  );
}

/**
 * Below-the-fold scroll-driven frame expansion centerpiece (NEVER replaces the top Hero).
 * Framed image smoothly expands to full width while title parts upward and caption glides in.
 * Ancestors MUST use overflow-x-clip (NEVER overflow-hidden).
 */
export function EditorialShowcase(props: EditorialShowcaseProps) {
  const animated = useMediaQuery(DESKTOP_TALL_MOTION_QUERY, false);
  if (!animated) {
    return (
      <div data-linkraft-motion="editorial-showcase-static" className={`space-y-5 py-8 ${props.className || ""}`.trim()}>
        <h2 className="text-balance font-display text-3xl font-semibold leading-tight">
          {props.titleLines.join(" ")}
        </h2>
        <div className="overflow-hidden craft-img-outline" style={{ borderRadius: "var(--radius, 0.75rem)" }}>
          <img src={props.image.src} alt={props.image.alt} loading="lazy" className="aspect-[16/10] w-full object-cover" />
        </div>
        <p className="max-w-prose text-pretty text-base leading-relaxed opacity-80">{props.description}</p>
      </div>
    );
  }
  return <AnimatedEditorialShowcase {...props} />;
}

export interface ScrollStoryStep {
  id: string;
  eyebrow?: string;
  title: string;
  description: string;
  image: { src: string; alt: string };
}

export interface ScrollStoryProps {
  steps: ScrollStoryStep[];
  /** Offset in px for sticky image frame below fixed header (default 96). */
  stickyTop?: number;
  className?: string;
  ariaLabel?: string;
}

function StoryChapterArticle({
  step,
  index,
  count,
  progress,
}: {
  step: ScrollStoryStep;
  index: number;
  count: number;
  progress: MotionValue<number>;
}) {
  const denom = Math.max(1, count - 1);
  const center = index / denom;
  const span = 0.75 / denom;
  const opacity = useTransform(
    progress,
    [center - span, center, center + span],
    [index === 0 ? 1 : 0.32, 1, index === count - 1 ? 1 : 0.32],
  );
  const x = useTransform(
    progress,
    [center - span, center, center + span],
    [index === 0 ? 0 : -8, 0, index === count - 1 ? 0 : -8],
  );
  const numLabel = String(index + 1).padStart(2, "0");

  return (
    <motion.article
      style={{ opacity, x }}
      className="flex min-h-[56dvh] flex-col justify-center py-8"
    >
      <div className="mb-3 flex items-center gap-3 text-xs font-medium uppercase tracking-[0.14em] opacity-70 tabular-nums">
        <span>{numLabel} / {String(count).padStart(2, "0")}</span>
        {step.eyebrow ? <span>{step.eyebrow}</span> : null}
      </div>
      <h3 className="text-balance font-display text-2xl font-semibold leading-snug lg:text-4xl">
        {step.title}
      </h3>
      <p className="mt-3 max-w-prose text-pretty text-base leading-relaxed opacity-80">
        {step.description}
      </p>
      <span className="sr-only">{step.image.alt}</span>
    </motion.article>
  );
}

function StoryImageLayer({
  image,
  progress,
  index,
  count,
}: {
  image: ScrollStoryStep["image"];
  progress: MotionValue<number>;
  index: number;
  count: number;
}) {
  const denom = Math.max(1, count - 1);
  const center = index / denom;
  const start = Math.max(0, center - 0.85 / denom);
  const opacity = useTransform(progress, [start, center], [0, 1]);
  const scale = useTransform(progress, [start, center], [1.08, 1]);
  return (
    <motion.img
      src={image.src}
      alt=""
      aria-hidden="true"
      loading="lazy"
      className="absolute inset-0 h-full w-full object-cover"
      style={{ opacity: index === 0 ? 1 : opacity, scale }}
    />
  );
}

function AnimatedScrollStory({ steps, stickyTop = 96, className = "", ariaLabel = "Story" }: ScrollStoryProps) {
  const target = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target, offset: ["start 0.22", "end 0.78"] });
  const barScaleY = useTransform(scrollYProgress, [0, 1], [0.06, 1]);

  return (
    <div
      ref={target}
      role="region"
      aria-label={ariaLabel}
      data-linkraft-motion="scroll-story"
      className={`relative grid grid-cols-12 items-start gap-8 lg:gap-14 ${className}`.trim()}
    >
      <div className="relative col-span-5 pl-6">
        <div
          aria-hidden="true"
          className="absolute bottom-8 left-0 top-8 w-[2px] rounded-full bg-current opacity-15"
        />
        <motion.div
          aria-hidden="true"
          className="absolute bottom-8 left-0 top-8 w-[2px] origin-top rounded-full bg-current opacity-85"
          style={{ scaleY: barScaleY }}
        />
        {steps.map((step, index) => (
          <StoryChapterArticle
            key={step.id}
            step={step}
            index={index}
            count={steps.length}
            progress={scrollYProgress}
          />
        ))}
      </div>
      <div className="sticky col-span-7 self-start" style={{ top: stickyTop }}>
        <div
          className="relative aspect-[4/3] overflow-hidden craft-img-outline"
          style={{ borderRadius: "var(--radius, 0.75rem)" }}
        >
          {steps.map((step, index) => (
            <StoryImageLayer
              key={step.id}
              image={step.image}
              progress={scrollYProgress}
              index={index}
              count={steps.length}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Signature below-the-fold scroll choreography: sticky companion visual cross-fades & scales
 * smoothly across 2-4 sequential story/process chapters while the left progress rail & active
 * chapter illuminate in lockstep with scroll.
 * Ancestors MUST NOT use overflow-hidden / overflow-x-hidden (use overflow-x-clip instead).
 */
export function ScrollStory(props: ScrollStoryProps) {
  const { steps, className = "", ariaLabel = "Story" } = props;
  const animated = useMediaQuery(DESKTOP_MOTION_QUERY, false);
  if (!steps.length) return null;
  if (!animated || steps.length < 2) {
    return (
      <div
        role="region"
        aria-label={ariaLabel}
        data-linkraft-motion="scroll-story-static"
        className={`space-y-10 ${className}`.trim()}
      >
        {steps.map((step, idx) => (
          <article key={step.id} className="grid items-center gap-6 md:grid-cols-2">
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-[0.14em] opacity-65 tabular-nums">
                {String(idx + 1).padStart(2, "0")} {step.eyebrow ? `· ${step.eyebrow}` : ""}
              </p>
              <h3 className="text-balance font-display text-2xl font-semibold leading-snug">{step.title}</h3>
              <p className="mt-3 max-w-prose text-pretty text-base leading-relaxed opacity-80">
                {step.description}
              </p>
            </div>
            <div
              className="overflow-hidden craft-img-outline"
              style={{ borderRadius: "var(--radius, 0.75rem)" }}
            >
              <img
                src={step.image.src}
                alt={step.image.alt}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </article>
        ))}
      </div>
    );
  }
  return <AnimatedScrollStory {...props} />;
}

export interface StackedChapterItem {
  id: string;
  eyebrow?: string;
  title: string;
  description: string;
  image?: { src: string; alt: string };
}

export interface StackedChaptersProps {
  chapters: StackedChapterItem[];
  stickyTop?: number;
  className?: string;
  cardClassName?: string;
}

function ChapterCardBody({ chapter, index, count }: { chapter: StackedChapterItem; index: number; count: number }) {
  return (
    <div className={chapter.image ? "grid items-center gap-8 md:grid-cols-2" : "max-w-3xl"}>
      <div>
        <p className="mb-3 text-xs font-medium uppercase tracking-[0.14em] opacity-65 tabular-nums">
          {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          {chapter.eyebrow ? `  ${chapter.eyebrow}` : ""}
        </p>
        <h3 className="text-balance font-display text-2xl font-semibold leading-snug lg:text-4xl">
          {chapter.title}
        </h3>
        <p className="mt-4 max-w-prose text-pretty text-base leading-relaxed opacity-80">
          {chapter.description}
        </p>
      </div>
      {chapter.image ? (
        <div
          className="overflow-hidden craft-img-outline"
          style={{ borderRadius: "calc(var(--radius, 0.75rem) * 0.75)" }}
        >
          <img
            src={chapter.image.src}
            alt={chapter.image.alt}
            loading="lazy"
            className="aspect-[4/3] w-full object-cover"
          />
        </div>
      ) : null}
    </div>
  );
}

function StackedChapterCard({
  chapter,
  index,
  count,
  stickyTop,
  progress,
  cardClassName,
}: {
  chapter: StackedChapterItem;
  index: number;
  count: number;
  stickyTop: number;
  progress: MotionValue<number>;
  cardClassName: string;
}) {
  const denom = Math.max(1, count - 1);
  const start = index / denom;
  const end = Math.min(1, (index + 1) / denom);
  const scale = useTransform(progress, [start, end], [1, index === count - 1 ? 1 : 0.91]);
  const opacity = useTransform(progress, [start, end], [1, index === count - 1 ? 1 : 0.72]);
  return (
    <article
      className="sticky pb-10"
      style={{
        top: stickyTop + index * 18,
        zIndex: index + 1,
      }}
    >
      <motion.div
        data-chapter-card
        className={`craft-surface-card w-full origin-top p-6 md:p-10 craft-shadow-border ${cardClassName}`.trim()}
        style={{
          scale,
          opacity,
          borderRadius: "var(--radius, 0.75rem)",
        }}
      >
        <ChapterCardBody chapter={chapter} index={index} count={count} />
      </motion.div>
    </article>
  );
}

function AnimatedStackedChapters({
  chapters,
  stickyTop = 88,
  className = "",
  cardClassName = "",
}: StackedChaptersProps) {
  const target = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target, offset: ["start start", "end end"] });
  return (
    <div
      ref={target}
      data-linkraft-motion="stacked-chapters"
      className={`relative ${className}`.trim()}
    >
      {chapters.map((chapter, index) => (
        <StackedChapterCard
          key={chapter.id}
          chapter={chapter}
          index={index}
          count={chapters.length}
          stickyTop={stickyTop}
          progress={scrollYProgress}
          cardClassName={cardClassName}
        />
      ))}
    </div>
  );
}

/**
 * Signature sticky overlapping chapter deck (2-4 ordered stages) with unmistakable
 * scale (1 -> 0.91) and opacity recession as each subsequent chapter glides over.
 * Ancestors MUST NOT use overflow-hidden / overflow-x-hidden (use overflow-x-clip instead).
 */
export function StackedChapters(props: StackedChaptersProps) {
  const { chapters, className = "", cardClassName = "" } = props;
  const animated = useMediaQuery(DESKTOP_TALL_MOTION_QUERY, false);
  if (!chapters.length) return null;
  if (!animated || chapters.length < 2) {
    return (
      <div
        data-linkraft-motion="stacked-chapters-static"
        className={`space-y-6 ${className}`.trim()}
      >
        {chapters.map((chapter, index) => (
          <article
            key={chapter.id}
            className={`craft-surface-card p-6 md:p-8 craft-shadow-border ${cardClassName}`.trim()}
            style={{
              borderRadius: "var(--radius, 0.75rem)",
            }}
          >
            <ChapterCardBody chapter={chapter} index={index} count={chapters.length} />
          </article>
        ))}
      </div>
    );
  }
  return <AnimatedStackedChapters {...props} />;
}

function ReadingPhrase({
  text,
  index,
  count,
  progress,
}: {
  text: string;
  index: number;
  count: number;
  progress: MotionValue<number>;
}) {
  const opacity = useTransform(progress, [index / count, (index + 1) / count], [0.24, 1]);
  return (
    <motion.span className="inline-block mr-[0.25em]" style={{ opacity }}>
      {text}
    </motion.span>
  );
}

export interface ScrollReadingTextProps {
  /** Pass complete semantic phrases (never split CJK characters one by one). */
  phrases: string[];
  className?: string;
}

/** Scroll-linked phrase illumination for a below-the-fold brand statement or pull-quote. */
export function ScrollReadingText({ phrases, className = "" }: ScrollReadingTextProps) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useMotionReduced();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.88", "end 0.45"],
  });
  const fullText = phrases.join(" ");
  if (reduce) {
    return (
      <p data-linkraft-motion="reading-text" className={`text-balance ${className}`.trim()}>
        {fullText}
      </p>
    );
  }
  return (
    <p
      ref={ref}
      data-linkraft-motion="reading-text"
      className={`text-balance ${className}`.trim()}
      aria-label={fullText}
    >
      <span aria-hidden="true">
        {phrases.map((phrase, index) => (
          <ReadingPhrase
            key={`${index}-${phrase}`}
            text={phrase}
            index={index}
            count={Math.max(1, phrases.length)}
            progress={scrollYProgress}
          />
        ))}
      </span>
    </p>
  );
}

export interface MotionTabPillProps {
  /** Unique layoutId per tab group instance so sibling groups never cross-animate. */
  layoutId: string;
  className?: string;
}

/** Shared-layout spring indicator for interruptible category tabs and billing/plan switches. */
export function MotionTabPill({ layoutId, className = "" }: MotionTabPillProps) {
  const reduce = useMotionReduced();
  if (reduce) {
    return (
      <span
        aria-hidden="true"
        data-linkraft-motion="layout-tabs"
        className={`absolute inset-0 -z-10 ${className}`.trim()}
      />
    );
  }
  return (
    <motion.span
      aria-hidden="true"
      data-linkraft-motion="layout-tabs"
      layoutId={layoutId}
      className={`absolute inset-0 -z-10 ${className}`.trim()}
      transition={{ type: "spring", duration: 0.3, bounce: 0 }}
    />
  );
}
