import { ArrowUpRight, Lock, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { isSafeApplyUrl, relativeTime, type Gig } from "@/lib/gigs";
import { cn } from "@/lib/utils";

type Props = {
  gig: Gig;
  now: number;
  currency: "USD" | "NGN";
  onUnlock: () => void;
  onSelect: () => void;
};

// Stand-in text shown blurred for locked gigs. The real description never reaches the browser.
const LOCKED_FILLER =
  "Full project brief, scope, timeline and client contact details are available to Pro members the moment this gig is posted. Upgrade to read the brief and apply first.";
function displayBudget(gig: Gig, currency: "USD" | "NGN") {
  if (currency === "USD") return gig.budgetDisplay;
  const converted = gig.budgetDisplay.replace(
    /\$([\d,]+(?:\.\d+)?)/g,
    (_match, value: string) =>
      `₦${Math.round(Number(value.replace(/,/g, "")) * 1500).toLocaleString("en-NG")}`,
  );
  return converted === gig.budgetDisplay ? gig.budgetDisplay : `≈ ${converted}`;
}

export function GigCard({ gig, now, currency, onUnlock, onSelect }: Props) {
  const canApply = !gig.isLocked && gig.applyUrl !== null && isSafeApplyUrl(gig.applyUrl);
  const viewDetails = () => {
    if (!gig.isLocked) onSelect();
  };

  return (
    <article
      onClick={(event) => {
        if (!(event.target as HTMLElement).closest("button, a")) viewDetails();
      }}
      className={cn(
        "rounded-xl border bg-card p-5 transition-all",
        !gig.isLocked &&
          "cursor-pointer hover:-translate-y-0.5 hover:border-success/30 hover:shadow-[0_12px_32px_-24px_rgba(52,211,153,.35)]",
        gig.isFeatured ? "border-warning/50 shadow-featured" : "border-border",
      )}
    >
      <div className="flex flex-wrap items-center gap-2 text-xs">
        {gig.isFeatured && (
          <span className="inline-flex items-center gap-1 rounded bg-warning px-2 py-0.5 font-semibold text-warning-foreground">
            <Star className="size-3 fill-current" /> Featured
          </span>
        )}
        <span className="rounded border border-border px-2 py-0.5 text-muted-foreground">
          {gig.source}
        </span>
        <span className="font-mono text-muted-foreground">
          Posted {relativeTime(gig.postedAt, now)}
        </span>
        {!gig.isLocked && (
          <span className="ml-auto hidden items-center gap-1 text-[10px] text-muted-foreground sm:flex">
            View details <ArrowUpRight className="size-3" />
          </span>
        )}
      </div>
      <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <h3 className="min-w-0 text-[17px] leading-snug font-semibold text-pretty">{gig.title}</h3>
        <span className="shrink-0 rounded-md border border-success/40 bg-success/10 px-2.5 py-1 font-mono text-sm font-medium text-success">
          {displayBudget(gig, currency)}
        </span>
      </div>
      {gig.isLocked ? (
        <p
          aria-hidden="true"
          className="mt-2 line-clamp-2 select-none text-sm leading-relaxed text-muted-foreground blur-[5px]"
        >
          {LOCKED_FILLER}
        </p>
      ) : (
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {gig.description}
        </p>
      )}
      {gig.isLocked && <p className="sr-only">Description is available to Pro members.</p>}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <ul className="flex flex-wrap gap-1.5">
          {gig.techStack.map((t) => (
            <li
              key={t}
              className="rounded border border-cyan-300/10 bg-cyan-300/[.06] px-2 py-0.5 text-xs text-cyan-100/90"
            >
              {t}
            </li>
          ))}
        </ul>
        {gig.isLocked ? (
          <Button
            size="sm"
            variant="outline"
            onClick={onUnlock}
            className="border-warning/60 text-warning hover:bg-warning/10 hover:text-warning"
          >
            <Lock /> Unlock Real-Time Access (Pro)
          </Button>
        ) : canApply && gig.applyUrl ? (
          <Button size="sm" onClick={viewDetails}>
            Details &amp; Apply <ArrowUpRight />
          </Button>
        ) : (
          <Button size="sm" variant="outline" onClick={viewDetails}>
            View details <ArrowUpRight />
          </Button>
        )}
      </div>
    </article>
  );
}
