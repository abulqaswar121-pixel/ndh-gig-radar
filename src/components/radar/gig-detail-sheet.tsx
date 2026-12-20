import { useEffect, useState } from "react";
import { ArrowUpRight, Check, Copy, ExternalLink, GraduationCap, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { isSafeApplyUrl, relativeTime, type Gig } from "@/lib/gigs";

function budgetFor(gig: Gig, currency: "USD" | "NGN") {
  if (currency === "USD") return gig.budgetDisplay;
  const converted = gig.budgetDisplay.replace(
    /\$([\d,]+(?:\.\d+)?)/g,
    (_match, value: string) =>
      `₦${Math.round(Number(value.replace(/,/g, "")) * 1500).toLocaleString("en-NG")}`,
  );
  return converted === gig.budgetDisplay ? gig.budgetDisplay : `≈ ${converted}`;
}

export function GigDetailSheet({
  gig,
  currency,
  onOpenChange,
}: {
  gig: Gig | null;
  currency: "USD" | "NGN";
  onOpenChange: (open: boolean) => void;
}) {
  const [copied, setCopied] = useState(false);
  const [pageUrl, setPageUrl] = useState("https://radar.ndhnet.com");
  useEffect(() => setPageUrl(window.location.href), []);
  const open = Boolean(gig);
  if (!gig)
    return (
      <Sheet open={false} onOpenChange={onOpenChange}>
        <SheetContent />
      </Sheet>
    );

  const canApply = !gig.isLocked && Boolean(gig.applyUrl && isSafeApplyUrl(gig.applyUrl));
  const shareText = `${gig.title} — ${gig.budgetDisplay}\nFound on NDH Radar`;
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(pageUrl);
      setCopied(true);
      toast.success("Gig board link copied");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Couldn't copy the link on this device");
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-full flex-col overflow-y-auto border-l border-border bg-background p-0 sm:max-w-xl"
      >
        <div className="border-b border-border px-5 py-6 pr-14 sm:px-7 sm:py-8">
          <SheetHeader className="text-left">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded border border-border px-2 py-1 text-muted-foreground">
                {gig.source}
              </span>
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <span className="size-1.5 rounded-full bg-success" /> Posted{" "}
                {relativeTime(gig.postedAt, Date.now())}
              </span>
            </div>
            <SheetTitle className="mt-4 text-2xl leading-tight tracking-tight sm:text-[28px]">
              {gig.title}
            </SheetTitle>
            <SheetDescription className="sr-only">
              Gig details, requirements, budget and application link.
            </SheetDescription>
          </SheetHeader>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="rounded-lg border border-success/35 bg-success/10 px-3 py-1.5 font-mono text-sm font-semibold text-success">
              {budgetFor(gig, currency)}
            </span>
            <span className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground">
              {/\/\s*hr/i.test(gig.budgetDisplay) ? "Hourly" : "Fixed price"}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-success/20 bg-success/5 px-3 py-1.5 text-xs text-success">
              <ShieldCheck className="size-3.5" /> Verified listing · Direct client link
            </span>
          </div>
        </div>

        <div className="flex-1 space-y-7 px-5 py-6 sm:px-7">
          <section>
            <h3 className="text-sm font-semibold">Project overview</h3>
            <p className="mt-2 whitespace-pre-line text-sm leading-7 text-muted-foreground">
              {gig.description ||
                "The client has shared a project opportunity. Review the source listing for the complete brief and application details."}
            </p>
          </section>
          <section>
            <h3 className="text-sm font-semibold">Requirements & stack</h3>
            <ul className="mt-3 space-y-2">
              {(gig.techStack.length
                ? gig.techStack
                : ["Review requirements on the source listing"]
              ).map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                  <Check className="mt-0.5 size-4 shrink-0 text-success" />
                  {item}
                </li>
              ))}
            </ul>
          </section>
          <section className="rounded-lg border border-cyan-400/20 bg-cyan-400/[.04] p-4">
            <p className="flex items-center gap-2 text-sm font-medium">
              <GraduationCap className="size-4 text-cyan-300" /> Missing a tool for this job?
            </p>
            <a
              className="mt-2 inline-flex items-center gap-1 text-sm text-cyan-300 hover:text-cyan-200"
              href="https://academy.ndhnet.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              Learn Lovable &amp; Supabase at NDH Academy <ArrowUpRight className="size-3.5" />
            </a>
          </section>
        </div>

        <div className="sticky bottom-0 border-t border-border bg-background/95 p-5 backdrop-blur sm:px-7">
          <div className="grid grid-cols-2 gap-2">
            {canApply ? (
              <Button className="col-span-2 sm:col-span-1" asChild>
                <a href={gig.applyUrl!} target="_blank" rel="noopener noreferrer">
                  Apply Directly on {gig.source} <ExternalLink />
                </a>
              </Button>
            ) : (
              <Button className="col-span-2 sm:col-span-1" disabled>
                Application link unavailable
              </Button>
            )}
            <Button variant="outline" onClick={() => void copyLink()}>
              <Copy /> {copied ? "Copied" : "Copy Link"}
            </Button>
            <Button variant="outline" className="col-span-2 sm:col-span-1" asChild>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`${shareText}\n${pageUrl}`)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Share via WhatsApp <ArrowUpRight />
              </a>
            </Button>
          </div>
          <p className="mt-3 text-center text-[10px] text-muted-foreground">
            Always verify project details and payment terms with the client.
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
