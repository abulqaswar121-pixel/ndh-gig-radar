import { useQuery } from "@tanstack/react-query";
import { createFileRoute, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";

import { AuthDialog, type AuthMode } from "@/components/radar/auth-dialog";
import {
  AgencyBanner,
  EcosystemStrip,
  LiveSources,
  ProProof,
} from "@/components/radar/board-extras";
import { GigDetailSheet } from "@/components/radar/gig-detail-sheet";
import { GigCard } from "@/components/radar/gig-card";
import { GigFilters } from "@/components/radar/gig-filters";
import { Hero } from "@/components/radar/hero";
import { PostGigDialog } from "@/components/radar/post-gig-dialog";
import { SiteFooter } from "@/components/radar/site-footer";
import { SiteHeader } from "@/components/radar/site-header";
import { UpgradeDialog } from "@/components/radar/upgrade-dialog";
import { Button } from "@/components/ui/button";
import {
  boardStats,
  filterGigs,
  filtersToSearch,
  gigsQueryOptions,
  parseBoardSearch,
  searchToFilters,
  type BoardFilters,
} from "@/lib/gigs";

const TITLE = "NDH Radar — Real-Time Web Design & AI-Builder Gigs";
const DESCRIPTION =
  "Live freelance gigs for Lovable, Webflow, WordPress, React and Shopify, gathered from Freelancer, Contra, Reddit, RemoteOK and direct clients.";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>) => parseBoardSearch(search),
  loader: ({ context }) => context.queryClient.ensureQueryData(gigsQueryOptions),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
  errorComponent: BoardError,
  notFoundComponent: () => (
    <p className="p-10 text-center text-muted-foreground">Page not found.</p>
  ),
});

function BoardError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-xl font-semibold">The gig feed didn't load</h1>
      <p className="text-sm text-muted-foreground">Please try again in a moment.</p>
      <Button
        onClick={() => {
          void router.invalidate();
          reset();
        }}
      >
        Try again
      </Button>
    </div>
  );
}

type OpenDialog = "auth" | "upgrade" | "post" | null;

function Index() {
  const initial = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data } = useQuery({
    ...gigsQueryOptions,
    initialData: initial,
    initialDataUpdatedAt: initial.fetchedAt,
    refetchInterval: 60_000,
  });

  // Starts at the fetch time so the first paint matches the server, then follows the clock.
  const [now, setNow] = useState(initial.fetchedAt);
  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const [dialog, setDialog] = useState<OpenDialog>(null);
  const [currency, setCurrency] = useState<"USD" | "NGN">("USD");
  const [selectedGig, setSelectedGig] = useState<(typeof data.gigs)[number] | null>(null);
  const [authMode, setAuthMode] = useState<AuthMode>("signin");
  const openAuth = (mode: AuthMode) => {
    setAuthMode(mode);
    setDialog("auth");
  };
  const closeOn = (name: OpenDialog) => (open: boolean) => setDialog(open ? name : null);

  const filters = useMemo(() => searchToFilters(search), [search]);
  const setFilters = (patch: Partial<BoardFilters>) =>
    void navigate({
      to: ".",
      search: filtersToSearch({ ...filters, ...patch }),
      replace: true,
      resetScroll: false,
    });

  const stats = useMemo(() => boardStats(data.gigs, now), [data.gigs, now]);
  const visible = useMemo(() => filterGigs(data.gigs, filters, now), [data.gigs, filters, now]);
  const lockedCount = visible.filter((g) => g.isLocked).length;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader
        onPostGig={() => setDialog("post")}
        onUpgrade={() => setDialog("upgrade")}
        onAuth={openAuth}
        currency={currency}
        onCurrencyChange={setCurrency}
      />

      <main className="flex-1">
        <Hero
          activeToday={stats.activeToday}
          averageBudget={stats.averageBudget}
          fetchedAt={data.fetchedAt}
          now={now}
          currency={currency}
          feedError={data.feedError}
        />
        <LiveSources feedError={data.feedError} fetchedAt={data.fetchedAt} now={now} />
        <EcosystemStrip />

        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[300px_minmax(0,1fr)]">
          <aside className="lg:sticky lg:top-20 lg:self-start">
            <GigFilters filters={filters} onChange={setFilters} />
          </aside>

          <section aria-label="Gig board" className="min-w-0">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-lg font-semibold">
                {visible.length} {visible.length === 1 ? "gig" : "gigs"}
              </h2>
              {lockedCount > 0 && (
                <p className="font-mono text-xs text-warning">
                  {lockedCount} posted in the last 12 hrs · Pro only
                </p>
              )}
            </div>

            {visible.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-10 text-center">
                <p className="font-medium">
                  {data.feedError
                    ? "Live gigs are temporarily unavailable."
                    : "No gigs match these filters."}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {data.feedError
                    ? "The feed connection is retrying automatically. Please check back shortly."
                    : "Try a wider budget or a longer time window."}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {visible.map((gig) => (
                  <GigCard
                    key={gig.id}
                    gig={gig}
                    now={now}
                    currency={currency}
                    onUnlock={() => setDialog("upgrade")}
                    onSelect={() => setSelectedGig(gig)}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
        <ProProof gigs={data.gigs} now={now} feedError={data.feedError} />
        <AgencyBanner />
      </main>

      <SiteFooter />
      <GigDetailSheet
        gig={selectedGig}
        currency={currency}
        onOpenChange={(open) => {
          if (!open) setSelectedGig(null);
        }}
      />

      <UpgradeDialog
        open={dialog === "upgrade"}
        onOpenChange={closeOn("upgrade")}
        onNeedAccount={() => openAuth("signup")}
      />
      <PostGigDialog open={dialog === "post"} onOpenChange={closeOn("post")} />
      <AuthDialog
        open={dialog === "auth"}
        mode={authMode}
        onModeChange={setAuthMode}
        onOpenChange={closeOn("auth")}
      />
    </div>
  );
}
