import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";

export const TECH_STACKS = [
  "Lovable / AI Builder",
  "Webflow",
  "WordPress",
  "React / Next.js",
  "UI/UX & Figma",
  "Shopify",
] as const;

export const SOURCES = ["Freelancer.com", "Contra", "Reddit", "RemoteOK", "Direct Client"] as const;

export const BUDGET_OPTIONS = [
  { value: 0, label: "All" },
  { value: 100, label: "$100+" },
  { value: 500, label: "$500+" },
  { value: 1000, label: "$1,000+" },
] as const;

export const FRESHNESS_OPTIONS = [
  { value: 0, label: "All" },
  { value: 1, label: "Last 1 Hour" },
  { value: 12, label: "Last 12 Hours" },
  { value: 24, label: "Last 24 Hours" },
] as const;

export type Gig = {
  id: string;
  title: string;
  /** null while the gig is locked for this visitor */
  description: string | null;
  budgetDisplay: string;
  budgetMin: number;
  source: string;
  techStack: string[];
  /** null while the gig is locked for this visitor */
  applyUrl: string | null;
  postedAt: string;
  isFeatured: boolean;
  isLocked: boolean;
};

export type BoardFilters = {
  q: string;
  stacks: string[];
  source: string;
  budget: number;
  fresh: number;
};

export type BoardSearch = {
  q?: string;
  stack?: string[];
  source?: string;
  budget?: number;
  fresh?: number;
};

const HOUR = 3_600_000;

export function parseBoardSearch(search: Record<string, unknown>): BoardSearch {
  const out: BoardSearch = {};
  const q = search["q"];
  if (typeof q === "string" && q.trim() !== "") out.q = q.slice(0, 80);
  const stack = search["stack"];
  if (Array.isArray(stack)) {
    const valid = stack.filter(
      (s): s is string => typeof s === "string" && (TECH_STACKS as readonly string[]).includes(s),
    );
    if (valid.length > 0) out.stack = valid;
  }
  const source = search["source"];
  if (typeof source === "string" && (SOURCES as readonly string[]).includes(source)) {
    out.source = source;
  }
  const budget = Number(search["budget"]);
  if (BUDGET_OPTIONS.some((o) => o.value === budget) && budget > 0) out.budget = budget;
  const fresh = Number(search["fresh"]);
  if (FRESHNESS_OPTIONS.some((o) => o.value === fresh) && fresh > 0) out.fresh = fresh;
  return out;
}

export function searchToFilters(search: BoardSearch): BoardFilters {
  return {
    q: search.q ?? "",
    stacks: search.stack ?? [],
    source: search.source ?? "",
    budget: search.budget ?? 0,
    fresh: search.fresh ?? 0,
  };
}

export function filtersToSearch(f: BoardFilters): BoardSearch {
  const out: BoardSearch = {};
  if (f.q !== "") out.q = f.q;
  if (f.stacks.length > 0) out.stack = f.stacks;
  if (f.source !== "") out.source = f.source;
  if (f.budget > 0) out.budget = f.budget;
  if (f.fresh > 0) out.fresh = f.fresh;
  return out;
}

export function filterGigs(gigs: Gig[], f: BoardFilters, now: number): Gig[] {
  const q = f.q.trim().toLowerCase();
  return gigs.filter((g) => {
    if (f.stacks.length > 0 && !g.techStack.some((s) => f.stacks.includes(s))) return false;
    if (f.source !== "" && g.source !== f.source) return false;
    if (f.budget > 0 && g.budgetMin < f.budget) return false;
    if (f.fresh > 0 && now - new Date(g.postedAt).getTime() > f.fresh * HOUR) return false;
    if (q !== "") {
      const haystack = [g.title, g.source, g.techStack.join(" "), g.description ?? ""]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export function relativeTime(iso: string, now: number): string {
  const mins = Math.max(0, Math.floor((now - new Date(iso).getTime()) / 60_000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} ${mins === 1 ? "min" : "mins"} ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} ${hrs === 1 ? "hr" : "hrs"} ago`;
  const days = Math.floor(hrs / 24);
  return `${days} ${days === 1 ? "day" : "days"} ago`;
}

export function boardStats(gigs: Gig[], now: number) {
  const today = gigs.filter((g) => now - new Date(g.postedAt).getTime() <= 24 * HOUR);
  // Hourly rates would drag a project-budget average down, so only fixed budgets count.
  const fixed = gigs.filter((g) => !/\/\s*hr/i.test(g.budgetDisplay) && g.budgetMin > 0);
  const average =
    fixed.length === 0
      ? 0
      : Math.round(fixed.reduce((sum, g) => sum + g.budgetMin, 0) / fixed.length);
  return { activeToday: today.length, averageBudget: average };
}

export function isSafeApplyUrl(url: string): boolean {
  return /^(https?:\/\/|mailto:)/i.test(url);
}

export const gigsQueryOptions = queryOptions({
  queryKey: ["gigs"],
  queryFn: async () => {
    // The database decides what is locked: description and apply link come back empty for locked gigs.
    const { data, error } = await supabase.rpc("list_gigs");
    if (error) {
      // Preserve the board shell and communicate an honest degraded state if the feed is offline.
      return { gigs: [] as Gig[], fetchedAt: Date.now(), feedError: true };
    }
    const gigs: Gig[] = (data ?? []).map((row) => ({
      id: row.id,
      title: row.title,
      description: row.description ?? null,
      budgetDisplay: row.budget_display,
      budgetMin: row.budget_min,
      source: row.source,
      techStack: row.tech_stack ?? [],
      applyUrl: row.apply_url ?? null,
      postedAt: row.posted_at,
      isFeatured: row.is_featured,
      isLocked: row.is_locked,
    }));
    return { gigs, fetchedAt: Date.now(), feedError: false };
  },
  staleTime: 30_000,
});
