import { useEffect, useState, type FormEvent } from "react";
import { FaHeart, FaRegPaperPlane } from "react-icons/fa";
import { ScrollReveal } from "@/components/pack/shared/scrollMotion";
import { siteContent } from "@/data/siteContent";
import { createWish, listVisibleWishes, type Wish } from "@/data/wishes";

const NAME_LIMIT = 40;
const MESSAGE_LIMIT = 280;
const RELATIONSHIP_LIMIT = 40;

function formatWishDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
  }).format(date);
}

export function WishWall() {
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [showAll, setShowAll] = useState(false);

  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [relationship, setRelationship] = useState("");
  const [errors, setErrors] = useState<{ name?: string; message?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(false);
    listVisibleWishes(60)
      .then((rows) => {
        if (!active) return;
        setWishes(rows);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setLoadError(true);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const trimmedName = name.trim();
    const trimmedMessage = message.trim();
    const nextErrors: { name?: string; message?: string } = {};
    if (!trimmedName) nextErrors.name = "Please add your name.";
    if (!trimmedMessage) nextErrors.message = "Please write a short wish.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    setSubmitError(null);
    setSuccess(false);
    try {
      const wish = await createWish({
        display_name: trimmedName,
        message: trimmedMessage,
        relationship: relationship.trim() || null,
      });
      setWishes((current) => [wish, ...current]);
      setName("");
      setMessage("");
      setRelationship("");
      setSuccess(true);
      setShowAll(false);
    } catch {
      setSubmitError(
        "Your wish could not be saved just now. Please check your connection and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const visibleWishes = showAll ? wishes : wishes.slice(0, 6);
  const hasMore = wishes.length > visibleWishes.length;
  const canSubmit = name.trim().length > 0 && message.trim().length > 0;

  return (
    <section id="wishes" className="scroll-mt-20 bg-blush/70 py-20 md:py-28">
      <div className="mx-auto grid w-full max-w-6xl gap-12 px-5 md:px-8 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16">
        <ScrollReveal>
          <h2 className="text-balance font-script text-[2.9rem] leading-[1.12] text-wine sm:text-6xl">
            {siteContent.wishesTitle}
          </h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-muted-ink">
            {siteContent.wishesIntro}
          </p>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-8 rounded-[1.75rem] border border-rose/20 bg-parchment p-6 shadow-sm md:p-7"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="mwg-field">
                <label
                  htmlFor="wish-name"
                  className="mb-2 block text-xs font-medium uppercase tracking-[0.14em] text-wine"
                >
                  Your name
                </label>
                <input
                  id="wish-name"
                  name="name"
                  type="text"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    setSuccess(false);
                    setErrors((current) => ({ ...current, name: undefined }));
                  }}
                  maxLength={NAME_LIMIT}
                  autoComplete="name"
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "wish-name-error" : undefined}
                  className="w-full rounded-xl border border-sand bg-cream/60 px-4 py-3 text-sm text-ink placeholder:text-muted-ink/60 focus:border-rose focus:outline-none focus:ring-2 focus:ring-rose/30"
                  placeholder="Your first name"
                />
                {errors.name ? (
                  <p id="wish-name-error" className="mt-2 text-xs text-destructive">
                    {errors.name}
                  </p>
                ) : null}
              </div>

              <div className="mwg-field">
                <label
                  htmlFor="wish-relationship"
                  className="mb-2 block text-xs font-medium uppercase tracking-[0.14em] text-wine"
                >
                  How you know Vellina <span className="normal-case tracking-normal text-muted-ink">(optional)</span>
                </label>
                <input
                  id="wish-relationship"
                  name="relationship"
                  type="text"
                  value={relationship}
                  onChange={(event) => setRelationship(event.target.value)}
                  maxLength={RELATIONSHIP_LIMIT}
                  className="w-full rounded-xl border border-sand bg-cream/60 px-4 py-3 text-sm text-ink placeholder:text-muted-ink/60 focus:border-rose focus:outline-none focus:ring-2 focus:ring-rose/30"
                  placeholder="Friend, sister, colleague"
                />
              </div>
            </div>

            <div className="mwg-field mt-5">
              <div className="mb-2 flex items-baseline justify-between gap-3">
                <label
                  htmlFor="wish-message"
                  className="block text-xs font-medium uppercase tracking-[0.14em] text-wine"
                >
                  Your wish
                </label>
                <span className="text-[0.7rem] tabular-nums text-muted-ink">
                  {message.length}/{MESSAGE_LIMIT}
                </span>
              </div>
              <textarea
                id="wish-message"
                name="message"
                value={message}
                onChange={(event) => {
                  setMessage(event.target.value);
                  setSuccess(false);
                  setErrors((current) => ({ ...current, message: undefined }));
                }}
                rows={4}
                maxLength={MESSAGE_LIMIT}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={
                  errors.message ? "wish-message-error" : "wish-privacy-note"
                }
                className="w-full resize-none rounded-xl border border-sand bg-cream/60 px-4 py-3 text-sm leading-relaxed text-ink placeholder:text-muted-ink/60 focus:border-rose focus:outline-none focus:ring-2 focus:ring-rose/30"
                placeholder="A birthday wish, a favourite memory, or a few kind words"
              />
              {errors.message ? (
                <p id="wish-message-error" className="mt-2 text-xs text-destructive">
                  {errors.message}
                </p>
              ) : null}
            </div>

            <p
              id="wish-privacy-note"
              className="mt-4 text-[0.7rem] leading-relaxed text-muted-ink"
            >
              {siteContent.wishesPrivacyNote}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-4">
              <button
                type="submit"
                disabled={submitting || !canSubmit}
                aria-label={submitting ? "Sending your wish" : "Send your wish"}
                className="inline-flex items-center gap-2 rounded-full bg-wine px-6 py-3 text-sm font-medium text-cream transition-colors hover:bg-ink disabled:cursor-not-allowed disabled:opacity-50 active:scale-[0.98]"
              >
                <FaRegPaperPlane aria-hidden="true" className="h-3 w-3" />
                {submitting ? "Sending your wish" : "Send your wish"}
              </button>
              {success ? (
                <p
                  role="status"
                  aria-live="polite"
                  className="text-xs font-medium text-wine"
                >
                  Your wish is on the wall. Thank you.
                </p>
              ) : null}
            </div>

            {submitError ? (
              <p role="alert" className="mt-4 text-xs text-destructive">
                {submitError}
              </p>
            ) : null}
          </form>
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="font-script text-3xl text-wine md:text-4xl">
              Wishes so far
            </h3>
            {wishes.length > 0 ? (
              <p className="text-xs tabular-nums text-muted-ink">
                {wishes.length} {wishes.length === 1 ? "wish" : "wishes"}
              </p>
            ) : null}
          </div>

          {loading ? (
            <div className="mt-6 space-y-4" aria-live="polite">
              <p className="text-sm text-muted-ink">Gathering the wishes...</p>
              <div className="space-y-4">
                <div className="h-28 animate-pulse rounded-2xl border border-rose/10 bg-parchment/70" />
                <div className="h-28 animate-pulse rounded-2xl border border-rose/10 bg-parchment/70" />
              </div>
            </div>
          ) : wishes.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-rose/30 bg-parchment/60 p-8 text-center">
              <FaHeart aria-hidden="true" className="mx-auto h-5 w-5 text-rose" />
              <p className="mt-4 font-script text-2xl text-wine">
                The wall is waiting for its first wish
              </p>
              <p className="mt-2 text-sm text-muted-ink">
                Yours could be the first message Vellina reads.
              </p>
              {loadError ? (
                <button
                  type="button"
                  onClick={() => setReloadKey((value) => value + 1)}
                  className="mt-2 inline-flex min-h-[40px] items-center px-2 text-xs text-muted-ink underline decoration-rose/40 underline-offset-4 transition-colors hover:text-wine"
                >
                  Refresh wishes
                </button>
              ) : null}
            </div>
          ) : (
            <>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {visibleWishes.map((wish) => (
                  <article
                    key={wish.id}
                    className="rounded-2xl border border-rose/15 bg-parchment p-5 shadow-sm"
                  >
                    <span
                      aria-hidden="true"
                      className="block font-script text-4xl leading-none text-rose"
                    >
                      &ldquo;
                    </span>
                    <blockquote className="mt-1 text-sm leading-relaxed text-ink">
                      {wish.message}
                    </blockquote>
                    <footer className="mt-4 border-t border-sand pt-3">
                      <p className="text-sm font-medium text-wine">
                        {wish.display_name}
                      </p>
                      <p className="mt-1 text-[0.7rem] text-muted-ink">
                        {[wish.relationship, formatWishDate(wish.created_at)]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </footer>
                  </article>
                ))}
              </div>
              {hasMore ? (
                <button
                  type="button"
                  onClick={() => setShowAll(true)}
                  className="mt-6 inline-flex rounded-full border border-wine/25 px-5 py-2.5 text-xs font-medium text-wine transition-colors hover:bg-petal/40"
                >
                  Show more wishes
                </button>
              ) : null}
            </>
          )}
        </ScrollReveal>
      </div>
    </section>
  );
}