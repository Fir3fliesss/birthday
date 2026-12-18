import { FaHeart } from "react-icons/fa";
import { PageMeta } from "@/components/common/PageMeta";
import { CountdownSection } from "@/components/generated/CountdownSection";
import { PhotoAlbum } from "@/components/generated/PhotoAlbum";
import { WishWall } from "@/components/generated/WishWall";
import { ScrollReveal } from "@/components/pack/shared/scrollMotion";
import { siteContent } from "@/data/siteContent";

const pageTitle = "Happy Birthday, My Love | A Keepsake for Vellina Adhisty";
const pageDescription =
  "A birthday keepsake for Vellina Adhisty: a heartfelt greeting, shared photo memories, a countdown to 20 December, and a wall of wishes from the people who love her.";

export default function Home() {
  return (
    <>
      <PageMeta
        title={pageTitle}
        description={pageDescription}
        keywords={[
          "birthday keepsake",
          "birthday wishes",
          "Vellina Adhisty",
          "photo memories",
        ]}
      />

      <section id="top" className="relative overflow-hidden bg-cream">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -right-24 top-10 h-72 w-72 rounded-full bg-petal/40 blur-3xl" />
          <div className="absolute -left-24 bottom-0 h-64 w-64 rounded-full bg-sand/70 blur-3xl" />
        </div>

        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-5 pb-20 pt-12 md:min-h-[calc(100dvh-4rem)] md:grid-cols-12 md:gap-10 md:px-8 md:py-16">
          <div className="md:col-span-6">
            <h1 className="text-balance font-script text-[clamp(2.9rem,6.6vw,5rem)] leading-[1.12] text-wine">
              <span className="block">{siteContent.headlineFirst}</span>
              <span className="block text-rose">{siteContent.headlineSecond}</span>
            </h1>
            <p className="mt-6 text-sm font-medium uppercase tracking-[0.26em] text-gold-deep">
              For {siteContent.honoree}
            </p>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-muted-ink">
              {siteContent.welcome}
            </p>
            <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center">
              <a
                href="#memories"
                className="inline-flex items-center justify-center rounded-full bg-wine px-7 py-3.5 text-sm font-medium text-cream transition-colors hover:bg-ink active:scale-[0.98]"
              >
                Walk through our memories
              </a>
              <a
                href="#wishes"
                className="text-sm text-wine underline decoration-rose/40 underline-offset-4 transition-colors hover:text-rose"
              >
                Leave a birthday wish
              </a>
            </div>
          </div>

          <div className="md:col-span-6">
            <div className="relative mx-auto w-full max-w-[300px] sm:max-w-[360px] md:max-w-[420px]">
              <div className="rounded-[999px_999px_2.4rem_2.4rem] border border-gold/40 p-2.5">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[999px_999px_2rem_2rem] craft-img-outline">
                  <img
                    src={siteContent.heroImage}
                    alt={siteContent.heroImageAlt}
                    fetchPriority="high"
                    loading="eager"
                    decoding="async"
                    className="mwg-hero-img h-full w-full object-cover"
                  />
                </div>
              </div>
              <div className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-cream px-5 py-2 text-center text-[0.65rem] font-medium uppercase tracking-[0.22em] text-wine shadow-md">
                {siteContent.birthday.label}
              </div>
            </div>
          </div>
        </div>
      </section>

      <PhotoAlbum />
      <CountdownSection />
      <WishWall />

      <section
        id="closing"
        className="relative scroll-mt-20 overflow-hidden bg-parchment py-24 md:py-32"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-1/3 h-72 w-72 rounded-full bg-blush blur-3xl"
        />
        <div className="relative mx-auto max-w-3xl px-5 text-center md:px-8">
          <ScrollReveal>
            <div
              aria-hidden="true"
              className="mb-8 flex items-center justify-center gap-3 text-gold"
            >
              <span className="h-px w-12 bg-gold/50" />
              <FaHeart className="h-3 w-3 text-rose" />
              <span className="h-px w-12 bg-gold/50" />
            </div>
            <h2 className="text-balance font-script text-[3rem] leading-[1.12] text-wine sm:text-6xl">
              {siteContent.closingTitle}
            </h2>
            <div className="mt-7 space-y-5">
              {siteContent.closingLines.map((line) => (
                <p
                  key={line}
                  className="text-base leading-relaxed text-muted-ink md:text-lg"
                >
                  {line}
                </p>
              ))}
            </div>
            <p className="mt-10 font-script text-4xl text-rose">
              {siteContent.closingSignature}
            </p>
            <p className="mt-2 text-xs uppercase tracking-[0.24em] text-gold-deep">
              {siteContent.birthday.label} {siteContent.birthday.year}
            </p>
            <a
              href="#top"
              className="mt-10 inline-flex text-xs text-muted-ink underline decoration-sand underline-offset-4 transition-colors hover:text-wine"
            >
              Back to the top
            </a>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}