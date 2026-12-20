import { ArrowRight } from "lucide-react";

const LINKS = [
  { label: "Najeeb Digital Hub", href: "https://ndhnet.com" },
  { label: "NDH Agency", href: "https://agency.ndhnet.com" },
  { label: "NDH Academy", href: "https://academy.ndhnet.com" },
];

export function SiteFooter() {
  return (
    <>
      <section className="border-t border-border bg-card">
        <a
          href="https://academy.ndhnet.com"
          target="_blank"
          rel="noopener noreferrer"
          className="group mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6"
        >
          <p className="text-[15px] leading-relaxed">
            <span className="text-muted-foreground">Missing a skill required for these gigs?</span>{" "}
            <span className="font-medium">
              Learn Lovable, Supabase, and Full-Stack Web Engineering at NDH Academy
            </span>
          </p>
          <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-primary">
            Visit NDH Academy
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </a>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© 2026 Najeeb Digital Hub · radar.ndhnet.com</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-foreground">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </footer>
    </>
  );
}
