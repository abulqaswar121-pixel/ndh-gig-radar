import { describe, expect, it } from "vitest";

import { boardStats, filterGigs, relativeTime, type BoardFilters, type Gig } from "@/lib/gigs";

const NOW = Date.UTC(2026, 11, 20, 12, 0, 0);
const minsAgo = (m: number) => new Date(NOW - m * 60_000).toISOString();

function gig(over: Partial<Gig>): Gig {
  return {
    id: "1",
    title: "Gig",
    description: "desc",
    budgetDisplay: "$450 Fixed",
    budgetMin: 450,
    source: "Contra",
    techStack: ["Webflow"],
    applyUrl: "https://example.com",
    postedAt: minsAgo(6),
    isFeatured: false,
    isLocked: false,
    ...over,
  };
}

const none: BoardFilters = { q: "", stacks: [], source: "", budget: 0, fresh: 0 };

describe("gig board filters", () => {
  const gigs = [
    gig({ id: "a", budgetMin: 450, postedAt: minsAgo(30), techStack: ["Webflow"] }),
    gig({ id: "b", budgetMin: 1200, postedAt: minsAgo(15 * 60), techStack: ["Shopify"], source: "Reddit" }),
    gig({ id: "c", budgetMin: 90, postedAt: minsAgo(30 * 60), techStack: ["WordPress", "Shopify"] }),
  ];
  const ids = (f: Partial<BoardFilters>) => filterGigs(gigs, { ...none, ...f }, NOW).map((g) => g.id);

  it("keeps gigs at or above the chosen budget", () => {
    expect(ids({ budget: 100 })).toEqual(["a", "b"]);
    expect(ids({ budget: 500 })).toEqual(["b"]);
    expect(ids({ budget: 1000 })).toEqual(["b"]);
  });

  it("keeps gigs inside the freshness window", () => {
    expect(ids({ fresh: 1 })).toEqual(["a"]);
    expect(ids({ fresh: 12 })).toEqual(["a"]);
    expect(ids({ fresh: 24 })).toEqual(["a", "b"]);
  });

  it("matches any of the selected stacks and one source", () => {
    expect(ids({ stacks: ["Shopify", "Webflow"] })).toEqual(["a", "b", "c"]);
    expect(ids({ stacks: ["Shopify"], source: "Reddit" })).toEqual(["b"]);
  });

  it("searches title, source and stack", () => {
    expect(ids({ q: "reddit" })).toEqual(["b"]);
    expect(ids({ q: "wordpress" })).toEqual(["c"]);
  });
});

describe("relative time", () => {
  it("formats minutes, hours and days", () => {
    expect(relativeTime(minsAgo(6), NOW)).toBe("6 mins ago");
    expect(relativeTime(minsAgo(14 * 60), NOW)).toBe("14 hrs ago");
    expect(relativeTime(minsAgo(49 * 60), NOW)).toBe("2 days ago");
  });
});

describe("board stats", () => {
  it("counts gigs from the last 24 hours and averages fixed budgets only", () => {
    const stats = boardStats(
      [
        gig({ budgetMin: 400, postedAt: minsAgo(10) }),
        gig({ budgetMin: 600, postedAt: minsAgo(30 * 60) }),
        gig({ budgetMin: 45, budgetDisplay: "$45/hr", postedAt: minsAgo(20) }),
      ],
      NOW,
    );
    expect(stats).toEqual({ activeToday: 2, averageBudget: 500 });
  });
});
