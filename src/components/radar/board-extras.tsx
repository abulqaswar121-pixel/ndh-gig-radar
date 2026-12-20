import { useState } from "react";
import { ArrowRight, Bell, Radio, ShieldCheck, Zap } from "lucide-react";

import { LiveDot } from "./radar-mark";
import { relativeTime, type Gig } from "@/lib/gigs";

const SOURCES = ["Reddit · r/forhire", "RemoteOK", "Contra", "Freelancer", "Webflow Experts"];
const ECOSYSTEM = [
  { name: "NDH Agency", href: "https://agency.ndhnet.com", mark: "A" },
  { name: "NDH Academy", href: "https://academy.ndhnet.com", mark: "↗" },
  { name: "ShopOS", href: "https://ndhnet.com", mark: "S" },
  { name: "SchoolOS", href: "https://ndhnet.com", mark: "E" },
  { name: "FarmFund", href: "https://ndhnet.com", mark: "F" },
];
const STACKS = ["Lovable", "Webflow", "React"];

export function LiveSources({
  feedError,
  fetchedAt,
  now,
}: {
  feedError: boolean;
  fetchedAt: number;
  now: number;
}) {
  const syncLabel = feedError
    ? "Sync paused"
    : `Synced ${relativeTime(new Date(fetchedAt).toISOString(), now)}`;
  return (
    <div className="border-b border-border bg-[#0d131d]">
      <div className="mx-auto flex max-w-7xl items-center gap-4 overflow-hidden px-4 py-3 sm:px-6">
        <span className="flex shrink-0 items-center gap-2 font-mono text-[10px] font-semibold tracking-[.16em] text-success uppercase">
          <Radio className="size-3.5" /> Live feed sources
        </span>
        <div className="source-marquee min-w-0 flex-1 overflow-hidden">
          <div className="source-track flex w-max items-center gap-3">
            {[...SOURCES, ...SOURCES].map((source, i) => (
              <span
                key={`${source}-${i}`}
                className="flex items-center gap-2 whitespace-nowrap rounded-full border border-border/80 bg-card/70 px-3 py-1.5 text-xs text-foreground/85"
              >
                <span>{source}</span>
                <span
                  className={`flex items-center gap-1.5 text-[10px] ${feedError ? "text-warning" : "text-success"}`}
                >
                  {feedError ? <span className="size-1.5 rounded-full bg-warning" /> : <LiveDot />}{" "}
                  {syncLabel}
                </span>
              </span>
            ))}
          </div>
        </div>
        <span
          className={`hidden shrink-0 items-center gap-1.5 font-mono text-[10px] md:flex ${feedError ? "text-warning" : "text-muted-foreground"}`}
        >
          <span className={`size-1.5 rounded-full ${feedError ? "bg-warning" : "bg-success"}`} />{" "}
          {feedError ? "FEED OFFLINE" : "5 SOURCES ONLINE"}
        </span>
      </div>
    </div>
  );
}

export function EcosystemStrip() {
  return (
    <section className="border-b border-border/80 bg-background">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-3 sm:px-6">
        <span className="mr-1 font-mono text-[10px] tracking-[.13em] text-muted-foreground uppercase">
          The NDH ecosystem
        </span>
        {ECOSYSTEM.map((item) => (
          <a
            key={item.name}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-[11px] text-foreground/80 transition hover:border-success/40 hover:text-foreground"
          >
            <span className="grid size-4 place-items-center rounded bg-muted font-mono text-[9px] text-success">
              {item.mark}
            </span>
            {item.name}
            <span className="size-1 rounded-full bg-success" />
          </a>
        ))}
      </div>
    </section>
  );
}

export function ProProof({
  gigs,
  now,
  feedError,
}: {
  gigs: Gig[];
  now: number;
  feedError: boolean;
}) {
  const [stack, setStack] = useState("Lovable");
  const latest = [...gigs].sort(
    (a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime(),
  )[0];
  const recent = feedError
    ? "Feed connection unavailable · retrying automatically"
    : latest
      ? `${latest.title} · ${latest.budgetDisplay} · ${relativeTime(latest.postedAt, now)}`
      : "Monitoring new opportunities across 5 sources";

  return (
    <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
      <div className="mb-4 flex items-center gap-2 text-xs text-muted-foreground">
        <span
          className={`size-1.5 rounded-full ${feedError ? "bg-warning" : "animate-pulse bg-success"}`}
        />
        <span
          className={`font-mono text-[10px] tracking-widest uppercase ${feedError ? "text-warning" : "text-success"}`}
        >
          {feedError ? "Feed status" : "Live board pulse"}
        </span>
        <span className="text-border">/</span>
        <span className="truncate">{recent}</span>
      </div>
      <div className="grid gap-4 lg:grid-cols-[1fr_1.15fr]">
        <article className="relative overflow-hidden rounded-xl border border-warning/25 bg-[linear-gradient(135deg,rgba(245,158,11,.08),transparent_70%)] p-5 sm:p-6">
          <div className="absolute -right-8 -top-10 size-40 rounded-full border border-warning/10" />
          <div className="absolute -right-1 -top-3 size-24 rounded-full border border-warning/10" />
          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[.16em] text-warning uppercase">
                <Zap className="size-3.5" /> Why Pro?
              </p>
              <h2 className="mt-3 max-w-md text-lg font-semibold leading-snug">
                Speed is your unfair advantage.
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                Applying within the first 12 hours yields a{" "}
                <strong className="text-foreground">4.2× higher client response rate.</strong>
              </p>
            </div>
            <div className="relative grid size-[86px] shrink-0 place-items-center rounded-full border-[5px] border-warning/15 border-t-warning text-center sm:size-24">
              <span className="font-mono text-2xl font-semibold text-warning">4.2×</span>
            </div>
          </div>
          <div className="mt-5 space-y-2">
            <div className="flex justify-between text-[10px] text-muted-foreground">
              <span>Within 12 hours</span>
              <span>After 12 hours</span>
            </div>
            <div className="flex h-2 overflow-hidden rounded-full bg-muted">
              <span className="w-[82%] rounded-full bg-gradient-to-r from-warning/70 to-warning" />
            </div>
          </div>
          <p className="mt-3 text-[10px] text-muted-foreground">
            Earlier applications get seen first. Upgrade for instant alerts.
          </p>
        </article>

        <article className="rounded-xl border border-border bg-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[.16em] text-success uppercase">
                <Bell className="size-3.5" /> Instant WhatsApp alerts
              </p>
              <h2 className="mt-2 text-lg font-semibold">Your next gig, straight to WhatsApp.</h2>
            </div>
            <span className="rounded-full border border-success/25 bg-success/5 px-2.5 py-1 text-[10px] text-success">
              PRO FEATURE
            </span>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs text-muted-foreground">Choose your stack</span>
            {STACKS.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={stack === item}
                onClick={() => setStack(item)}
                className={`rounded-full border px-3 py-1.5 text-xs transition ${stack === item ? "border-success/50 bg-success/10 text-success" : "border-border text-muted-foreground hover:text-foreground"}`}
              >
                {item}
              </button>
            ))}
          </div>
          <div className="mt-4 rounded-lg border border-[#17372e] bg-[#07140f] p-3.5">
            <div className="mb-2 flex items-center gap-2 text-[10px] text-[#7f9a8e]">
              <span className="grid size-5 place-items-center rounded-full bg-success/15 text-success">
                N
              </span>{" "}
              NDH Radar Alerts <span className="ml-auto">now</span>
            </div>
            <div className="max-w-[390px] rounded-lg rounded-tl-sm bg-[#10271e] px-3 py-2.5 text-xs leading-relaxed text-[#e1f2e8]">
              <p className="mb-1 font-semibold text-success">⚡ New {stack} opportunity</p>
              <p>
                Landing page redesign for a growing SaaS team. Clear scope, direct client, flexible
                start.
              </p>
              <div className="mt-2 flex items-center justify-between gap-3 text-[10px] text-[#9db9a8]">
                <span>Budget · $1,200 fixed</span>
                <span>Contra · 2m ago</span>
              </div>
            </div>
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <ShieldCheck className="size-3 text-success" /> Example alert preview · Pro members
            receive matching opportunities instantly
          </p>
        </article>
      </div>
    </section>
  );
}

export function AgencyBanner() {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
      <a
        href="https://agency.ndhnet.com"
        target="_blank"
        rel="noopener noreferrer"
        className="group flex flex-col gap-4 rounded-xl border border-cyan-400/20 bg-[linear-gradient(100deg,rgba(34,211,238,.07),rgba(15,23,42,.18))] p-5 transition hover:border-cyan-300/40 sm:flex-row sm:items-center sm:justify-between sm:p-6"
      >
        <div>
          <p className="font-mono text-[10px] tracking-[.15em] text-cyan-300 uppercase">
            For teams & founders
          </p>
          <h2 className="mt-2 text-base font-semibold sm:text-lg">
            Don't want to manage freelancers yourself?
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Have NDH Agency engineer your website with dedicated project management and milestone
            payments.
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-cyan-300">
          Explore NDH Agency{" "}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </span>
      </a>
    </section>
  );
}
