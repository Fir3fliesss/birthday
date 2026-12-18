import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FaChevronLeft,
  FaChevronRight,
  FaPause,
  FaPlay,
  FaTimes,
} from "react-icons/fa";
import {
  ScrollImageReveal,
  ScrollParallaxImage,
  ScrollReveal,
} from "@/components/pack/shared/scrollMotion";
import { siteContent } from "@/data/siteContent";

const FRAME_LAYOUTS = [
  "col-span-2 md:col-span-7 h-[250px] sm:h-[320px] md:h-[420px]",
  "col-span-1 md:col-span-5 h-[250px] sm:h-[320px] md:h-[420px]",
  "col-span-1 md:col-span-4 h-[220px] sm:h-[280px] md:h-[300px]",
  "col-span-1 md:col-span-4 h-[220px] sm:h-[280px] md:h-[300px]",
  "col-span-1 md:col-span-4 h-[220px] sm:h-[280px] md:h-[300px]",
];

const DEFAULT_FRAME_LAYOUT =
  "col-span-1 md:col-span-4 h-[220px] sm:h-[280px] md:h-[300px]";

export function PhotoAlbum() {
  const photos = siteContent.photos;
  const total = photos.length;
  const [index, setIndex] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchStartRef = useRef<number | null>(null);
  const isOpen = index !== null;

  const close = useCallback(() => {
    setIndex(null);
    setPlaying(false);
  }, []);

  const show = useCallback((position: number) => {
    setIndex(position);
  }, []);

  const next = useCallback(() => {
    setIndex((current) =>
      current === null ? null : (current + 1) % Math.max(total, 1),
    );
  }, [total]);

  const previous = useCallback(() => {
    setIndex((current) =>
      current === null
        ? null
        : (current - 1 + Math.max(total, 1)) % Math.max(total, 1),
    );
  }, [total]);

  useEffect(() => {
    if (!isOpen) return;
    const opener = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") next();
      if (event.key === "ArrowLeft") previous();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      opener?.focus();
    };
  }, [isOpen, close, next, previous]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(next, 4200);
    return () => window.clearInterval(timer);
  }, [playing, next]);

  const active = index === null ? null : photos[index];
  const activePosition = index === null ? 0 : index + 1;

  return (
    <section
      id="memories"
      className="relative scroll-mt-20 overflow-x-clip bg-cream py-20 md:py-28"
    >
      <div className="mx-auto w-full max-w-6xl px-5 md:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <ScrollReveal className="max-w-2xl">
            <h2 className="text-balance font-script text-[2.9rem] leading-[1.12] text-wine sm:text-6xl">
              {siteContent.albumTitle}
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-ink">
              {siteContent.albumIntro}
            </p>
          </ScrollReveal>
          <ScrollReveal delay={0.08}>
            <button
              type="button"
              onClick={() => {
                if (playing) {
                  setPlaying(false);
                  return;
                }
                setIndex(0);
                setPlaying(true);
              }}
              aria-pressed={playing}
              aria-label={playing ? "Pause slideshow" : "Play slideshow"}
              className="inline-flex items-center gap-2 rounded-full border border-wine/25 bg-parchment/80 px-5 py-3 text-xs font-medium text-wine transition-colors hover:border-wine/50 hover:bg-petal/40 active:scale-[0.98]"
            >
              {playing ? (
                <FaPause aria-hidden="true" className="h-3 w-3" />
              ) : (
                <FaPlay aria-hidden="true" className="h-3 w-3" />
              )}
              {playing ? "Pause slideshow" : "Play slideshow"}
            </button>
          </ScrollReveal>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-12 md:gap-5">
          {photos.map((photo, position) => (
            <figure
              key={photo.id}
              className={FRAME_LAYOUTS[position] ?? DEFAULT_FRAME_LAYOUT}
            >
              <button
                type="button"
                onClick={() => show(position)}
                aria-label={`Open photo: ${photo.caption}`}
                className="group flex h-full w-full flex-col text-left"
              >
                <ScrollImageReveal className="h-full w-full">
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    loading={position === 0 ? "eager" : "lazy"}
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </ScrollImageReveal>
                <figcaption className="mt-2 text-xs leading-relaxed text-muted-ink">
                  {photo.caption}
                </figcaption>
              </button>
            </figure>
          ))}
        </div>

        <p className="mt-6 text-xs italic leading-relaxed text-muted-ink/80">
          {siteContent.albumNote}
        </p>

        {total > 0 ? (
          <div className="relative mt-16 overflow-x-clip md:mt-20">
            <ScrollParallaxImage
              src={(photos[photos.length - 1] ?? photos[0]).src}
              alt={(photos[photos.length - 1] ?? photos[0]).alt}
              className="h-[46vh] w-full md:h-[64vh]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/15 to-transparent"
            />
            <p className="pointer-events-none absolute inset-x-0 bottom-8 px-6 text-center font-script text-3xl text-cream sm:text-4xl md:bottom-12 md:text-5xl">
              {siteContent.albumQuote}
            </p>
          </div>
        ) : null}
      </div>

      <AnimatePresence>
        {isOpen && active ? (
          <motion.div
            key="lightbox"
            role="dialog"
            aria-modal="true"
            aria-label="Photo viewer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-[60] flex flex-col bg-ink/95 px-4 py-4 md:px-8 md:py-6"
            onTouchStart={(event) => {
              touchStartRef.current = event.changedTouches[0]?.clientX ?? null;
            }}
            onTouchEnd={(event) => {
              if (touchStartRef.current === null) return;
              const end = event.changedTouches[0]?.clientX ?? touchStartRef.current;
              const distance = end - touchStartRef.current;
              if (distance > 50) previous();
              if (distance < -50) next();
              touchStartRef.current = null;
            }}
          >
            <div className="flex items-center justify-between text-cream">
              <p className="text-sm tabular-nums text-cream/80">
                {activePosition} / {total}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPlaying((value) => !value)}
                  aria-label={playing ? "Pause slideshow" : "Play slideshow"}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-cream/25 bg-cream/10 text-cream transition-colors hover:bg-cream/20 active:scale-[0.96]"
                >
                  {playing ? (
                    <FaPause aria-hidden="true" className="h-3 w-3" />
                  ) : (
                    <FaPlay aria-hidden="true" className="h-3 w-3" />
                  )}
                </button>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={close}
                  aria-label="Close photo viewer"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-cream/25 bg-cream/10 text-cream transition-colors hover:bg-cream/20 active:scale-[0.96]"
                >
                  <FaTimes aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="relative flex flex-1 items-center justify-center py-3">
              <button
                type="button"
                onClick={previous}
                aria-label="Previous photo"
                className="absolute left-0 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-cream/25 bg-cream/10 text-cream transition-colors hover:bg-cream/20 active:scale-[0.96]"
              >
                <FaChevronLeft aria-hidden="true" className="h-4 w-4" />
              </button>
              <motion.img
                key={active.id}
                src={active.src}
                alt={active.alt}
                initial={{ opacity: 0.65, scale: 0.995 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="mx-auto max-h-[68vh] w-auto max-w-full rounded-2xl object-contain md:max-h-[72vh]"
              />
              <button
                type="button"
                onClick={next}
                aria-label="Next photo"
                className="absolute right-0 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-cream/25 bg-cream/10 text-cream transition-colors hover:bg-cream/20 active:scale-[0.96]"
              >
                <FaChevronRight aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            <div className="pb-1 text-center">
              <p className="font-script text-3xl text-cream md:text-4xl">
                {active.caption}
              </p>
              <p className="mt-1 text-[0.7rem] text-cream/60">
                Use the arrows, swipe, or the keyboard to move through the album
              </p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}