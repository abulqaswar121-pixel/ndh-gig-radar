import { relativeTime } from "@/lib/gigs";

type Props = {
  activeToday: number;
  averageBudget: number;
  fetchedAt: number;
  now: number;
  currency: "USD" | "NGN";
  feedError: boolean;
};

export function Hero({ activeToday, averageBudget, fetchedAt, now, currency, feedError }: Props) {
  const averageDisplay =
    currency === "NGN"
      ? `₦${Math.round(averageBudget * 1500).toLocaleString("en-NG")}`
      : `$${averageBudget.toLocaleString("en-US")}`;
  const stats = [
    { label: "Total Active Gigs Today", value: String(activeToday) },
    { label: "Average Budget", value: averageDisplay },
    {
      label: "Last Synced",
      value: feedError ? "Connection issue" : relativeTime(new Date(fetchedAt).toISOString(), now),
    },
  ];

  return (
    <section className="relative overflow-hidden border-b border-border bg-[radial-gradient(ellipse_at_20%_0%,rgba(16,185,129,.09),transparent_45%)]">
      <div className="mx-auto max-w-7xl px-4 pt-10 pb-8 sm:px-6 sm:pt-14">
        <h1 className="max-w-3xl text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-[2.6rem]">
          Real-Time Global Web Design &amp; AI-Builder Gigs.
        </h1>
        <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted-foreground sm:text-base">
          Aggregated every 10 minutes from Freelancer, Contra, Reddit, RemoteOK, and verified
          clients—so you apply before the crowd.
        </p>

        <dl className="mt-8 grid grid-cols-1 divide-y divide-border overflow-hidden rounded-lg border border-border bg-card sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {stats.map((s) => (
            <div key={s.label} className="px-5 py-4">
              <dt className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
                {s.label}
              </dt>
              <dd className="mt-1 font-mono text-2xl font-medium tabular-nums">{s.value}</dd>
            </div>
          ))}
        </dl>
        {currency === "NGN" && (
          <p className="mt-2 text-right font-mono text-[10px] text-muted-foreground">
            Approximate conversion · ₦1,500 per USD
          </p>
        )}
      </div>
    </section>
  );
}
