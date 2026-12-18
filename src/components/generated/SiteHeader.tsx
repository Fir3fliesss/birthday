import { MusicToggle } from "./MusicToggle";

const links = [
  { href: "#memories", label: "Memories" },
  { href: "#countdown", label: "Countdown" },
  { href: "#wishes", label: "Wishes" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-sand/80 bg-cream/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5 md:px-8">
        <a
          href="#top"
          className="font-script text-[1.7rem] leading-none text-wine transition-colors hover:text-rose"
        >
          For Vellina
        </a>
        <nav aria-label="Page sections" className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap text-sm text-muted-ink transition-colors hover:text-wine"
            >
              {link.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <a
            href="#wishes"
            className="hidden whitespace-nowrap rounded-full border border-wine/25 px-4 py-2 text-xs font-medium text-wine transition-colors hover:border-wine/50 hover:bg-petal/40 sm:inline-flex"
          >
            Leave a wish
          </a>
          <MusicToggle />
        </div>
      </div>
    </header>
  );
}