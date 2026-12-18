import { useEffect, useMemo, useState } from "react";
import { ScrollReveal } from "@/components/pack/shared/scrollMotion";
import { siteContent } from "@/data/siteContent";

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

type Phase = "before" | "today" | "after";

function getTargetDate() {
  const { year, month, day } = siteContent.birthday;
  return new Date(year, month - 1, day, 0, 0, 0, 0);
}

function getPhase(now: Date, target: Date): Phase {
  const endOfDay = new Date(target.getTime() + DAY);
  if (now >= endOfDay) return "after";
  if (now >= target) return "today";
  return "before";
}

export function CountdownSection() {
  const target = useMemo(() => getTargetDate(), []);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), SECOND);
    return () => window.clearInterval(timer);
  }, []);

  const phase = getPhase(now, target);
  const remaining = Math.max(0, target.getTime() - now.getTime());
  const units = [
    { label: "Days", value: Math.floor(remaining / DAY) },
    { label: "Hours", value: Math.floor((remaining % DAY) / HOUR) },
    { label: "Minutes", value: Math.floor((remaining % HOUR) / MINUTE) },
    { label: "Seconds", value: Math.floor((remaining % MINUTE) / SECOND) },
  ];

  const title =
    phase === "before"
      ? siteContent.countdownTitle
      : phase === "today"
        ? siteContent.countdownTodayTitle
        : siteContent.countdownAfterTitle;

  const note =
    phase === "before"
      ? siteContent.countdownNote
      : phase === "today"
        ? siteContent.countdownTodayNote
        : siteContent.countdownAfterNote;

  return (
    <section
      id="countdown"
      className="scroll-mt-20 border-y border-sand bg-parchment py-20 md:py-24"
    >
      <div className="mx-auto w-full max-w-4xl px-5 text-center md:px-8">
        <ScrollReveal>
          <p className="text-[0.7rem] font-medium uppercase tracking-[0.28em] text-gold-deep">
            {siteContent.birthday.label} {siteContent.birthday.year}
          </p>
          <h2 className="mt-4 text-balance font-script text-[2.9rem] leading-[1.12] text-wine sm:text-6xl">
            {title}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted-ink">
            {note}
          </p>
        </ScrollReveal>

        {phase === "before" ? (
          <ScrollReveal delay={0.1}>
            <div className="mt-10 grid grid-cols-2 divide-y divide-sand sm:grid-cols-4 sm:divide-x sm:divide-y-0">
              {units.map((unit) => (
                <div key={unit.label} className="px-3 py-6 sm:py-2">
                  <p className="font-sans text-5xl font-light leading-none tabular-nums text-wine md:text-7xl">
                    {String(unit.value).padStart(2, "0")}
                  </p>
                  <p className="mt-3 text-[0.65rem] font-medium uppercase tracking-[0.22em] text-muted-ink">
                    {unit.label}
                  </p>
                </div>
              ))}
            </div>
          </ScrollReveal>
        ) : null}
      </div>
    </section>
  );
}