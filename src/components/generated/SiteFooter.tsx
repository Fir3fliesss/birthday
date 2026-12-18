import { siteContent } from "@/data/siteContent";

export function SiteFooter() {
  return (
    <footer className="border-t border-sand bg-cream py-10">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-3 px-5 text-center md:px-8">
        <p className="font-script text-2xl text-wine">
          Made with love for {siteContent.honoree}
        </p>
        <p className="max-w-xl text-xs leading-relaxed text-muted-ink">
          {siteContent.footerNote}
        </p>
      </div>
    </footer>
  );
}