import { Search, X } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  BUDGET_OPTIONS,
  FRESHNESS_OPTIONS,
  SOURCES,
  TECH_STACKS,
  type BoardFilters,
} from "@/lib/gigs";
import { cn } from "@/lib/utils";

type Props = { filters: BoardFilters; onChange: (patch: Partial<BoardFilters>) => void };

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden",
        active
          ? "border-primary bg-primary/15 text-primary"
          : "border-border text-muted-foreground hover:border-input hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2 font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
        {label}
      </legend>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </fieldset>
  );
}

export function GigFilters({ filters, onChange }: Props) {
  const hasFilters =
    filters.q !== "" ||
    filters.stacks.length > 0 ||
    filters.source !== "" ||
    filters.budget > 0 ||
    filters.fresh > 0;

  const toggleStack = (stack: string) =>
    onChange({
      stacks: filters.stacks.includes(stack)
        ? filters.stacks.filter((s) => s !== stack)
        : [...filters.stacks, stack],
    });

  return (
    <div className="space-y-5 rounded-lg border border-border bg-card p-4">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="text"
          inputMode="search"
          value={filters.q}
          onChange={(e) => onChange({ q: e.target.value })}
          placeholder="Search keyword, client, or stack"
          aria-label="Search gigs"
          maxLength={80}
          className="pl-9"
        />
      </div>

      <Group label="Tech Stack">
        <Pill active={filters.stacks.length === 0} onClick={() => onChange({ stacks: [] })}>
          All
        </Pill>
        {TECH_STACKS.map((s) => (
          <Pill key={s} active={filters.stacks.includes(s)} onClick={() => toggleStack(s)}>
            {s}
          </Pill>
        ))}
      </Group>

      <Group label="Source Platform">
        <Pill active={filters.source === ""} onClick={() => onChange({ source: "" })}>
          All
        </Pill>
        {SOURCES.map((s) => (
          <Pill key={s} active={filters.source === s} onClick={() => onChange({ source: s })}>
            {s}
          </Pill>
        ))}
      </Group>

      <Group label="Budget">
        {BUDGET_OPTIONS.map((o) => (
          <Pill key={o.value} active={filters.budget === o.value} onClick={() => onChange({ budget: o.value })}>
            {o.label}
          </Pill>
        ))}
      </Group>

      <Group label="Freshness">
        {FRESHNESS_OPTIONS.map((o) => (
          <Pill key={o.value} active={filters.fresh === o.value} onClick={() => onChange({ fresh: o.value })}>
            {o.label}
          </Pill>
        ))}
      </Group>

      {hasFilters && (
        <Button
          variant="ghost"
          size="sm"
          className="w-full text-muted-foreground"
          onClick={() => onChange({ q: "", stacks: [], source: "", budget: 0, fresh: 0 })}
        >
          <X /> Clear filters
        </Button>
      )}
    </div>
  );
}
