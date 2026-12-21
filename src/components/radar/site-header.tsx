import { useState } from "react";
import { ChevronDown, Menu } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useAuth } from "@/hooks/use-auth";
import { LiveDot, NdhGatewayMark, SectorSignalMark } from "./radar-mark";

type Props = {
  onPostGig: () => void;
  onUpgrade: () => void;
  onAuth: (mode: "signin" | "signup") => void;
  currency: "USD" | "NGN";
  onCurrencyChange: (value: "USD" | "NGN") => void;
};
const AGENCY_URL = "https://agency.ndhnet.com";
const LANGUAGES = ["EN", "AR", "FR", "ES"];

export function SiteHeader({ onPostGig, onUpgrade, onAuth, currency, onCurrencyChange }: Props) {
  const { user, isPro, signOut } = useAuth();
  const [language, setLanguage] = useState("EN");
  const [menuOpen, setMenuOpen] = useState(false);
  const CurrencySelect = () => (
    <label className="relative inline-flex items-center">
      <span className="sr-only">Display currency</span>
      <select
        aria-label="Display currency"
        value={currency}
        onChange={(e) => onCurrencyChange(e.target.value as "USD" | "NGN")}
        className="h-8 appearance-none rounded-md border border-border bg-card py-1 pl-2.5 pr-7 font-mono text-[11px] font-medium text-foreground outline-none transition hover:border-success/50 focus:ring-2 focus:ring-ring"
      >
        <option value="NGN">NGN ₦ · est.</option>
        <option value="USD">USD $</option>
      </select>
      <ChevronDown className="pointer-events-none absolute right-2 size-3 text-muted-foreground" />
    </label>
  );
  const LanguageSelect = () => (
    <label className="relative inline-flex items-center">
      <span className="sr-only">Language</span>
      <select
        aria-label="Language"
        value={language}
        onChange={(e) => setLanguage(e.target.value)}
        className="h-8 appearance-none rounded-md border border-border bg-card py-1 pl-2.5 pr-7 font-mono text-[11px] font-medium text-foreground outline-none transition hover:border-input focus:ring-2 focus:ring-ring"
      >
        {LANGUAGES.map((item) => (
          <option key={item} value={item} disabled={item !== "EN"}>
            {item === "EN" ? "EN" : `${item} · coming soon`}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2 size-3 text-muted-foreground" />
    </label>
  );
  const runMenuAction = (action: () => void) => {
    setMenuOpen(false);
    action();
  };

  return (
    <>
      <div className="border-b border-border/70 bg-background px-4 py-1.5 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <a
            href="https://ndhnet.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[10px] tracking-wide text-muted-foreground transition hover:text-foreground"
          >
            <span className="text-success">←</span> Part of Najeeb Digital Hub{" "}
            <span className="text-foreground/65">(ndhnet.com)</span>
          </a>
        </div>
      </div>
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex min-h-[70px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <a
            href="/"
            className="flex min-w-0 items-center gap-2.5 sm:gap-3"
            aria-label="NDH Radar home"
          >
            <span className="relative grid size-[42px] shrink-0 place-items-center rounded-[9px] border border-tech/25 bg-brand-tile shadow-brand">
              <NdhGatewayMark className="size-[38px] object-contain" />
              <span className="absolute -right-[6px] -bottom-[5px] grid size-5 place-items-center rounded-md border-2 border-brand-tile bg-sector text-sector-foreground">
                <SectorSignalMark className="size-3" />
              </span>
            </span>
            <span className="min-w-0">
              <span className="flex items-center gap-2">
                <span className="truncate font-mono text-[8px] font-medium tracking-[.16em] text-muted-foreground sm:tracking-[.2em]">
                  NAJEEB DIGITAL HUB
                </span>
                <span className="shrink-0 rounded-full border border-tech/20 bg-tech/[.06] px-1.5 py-0.5 font-mono text-[8px] tracking-[.12em] text-tech">
                  LIVE GIGS
                </span>
              </span>
              <span className="mt-0.5 flex items-center gap-2">
                <strong className="text-[14px] font-extrabold tracking-[.1em] text-foreground">
                  NDH RADAR
                </strong>
                <span className="flex items-center gap-1.5 font-mono text-[9px] font-medium tracking-[.1em] text-success">
                  <LiveDot /> LIVE FEED
                </span>
              </span>
            </span>
          </a>
          <nav className="hidden items-center gap-2 xl:flex" aria-label="Main navigation">
            <CurrencySelect />
            <LanguageSelect />
            <span className="mx-1 h-5 w-px bg-border" />
            <Button variant="outline" size="sm" onClick={onPostGig}>
              Post a Gig ($29)
            </Button>
            <Button variant="ghost" size="sm" asChild>
              <a href={AGENCY_URL} target="_blank" rel="noopener noreferrer">
                Need an Agency?
              </a>
            </Button>
            {isPro ? (
              <span className="rounded-md border border-warning/50 px-2.5 py-1 font-mono text-[10px] tracking-wider text-warning">
                PRO MEMBER
              </span>
            ) : (
              <Button
                size="sm"
                onClick={onUpgrade}
                className="border border-warning/25 bg-warning/10 text-warning hover:bg-warning/15"
              >
                Upgrade to Pro
              </Button>
            )}
            <span className="mx-1 h-5 w-px bg-border" />
            {user ? (
              <Button variant="ghost" size="sm" onClick={() => void signOut()}>
                Account · Sign out
              </Button>
            ) : (
              <>
                <Button variant="ghost" size="sm" onClick={() => onAuth("signin")}>
                  Login
                </Button>
                <Button variant="secondary" size="sm" onClick={() => onAuth("signup")}>
                  Create account
                </Button>
              </>
            )}
          </nav>
          <div className="flex items-center gap-2 xl:hidden">
            <span className="hidden sm:inline-flex">
              <CurrencySelect />
            </span>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Open menu"
              onClick={() => setMenuOpen(true)}
            >
              <Menu />
            </Button>
          </div>
        </div>
      </header>
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent
          side="right"
          className="w-[min(88vw,380px)] border-l border-border bg-background p-0"
        >
          <SheetHeader className="border-b border-border px-6 py-6 pr-14 text-left">
            <SheetTitle className="text-base">NDH Radar menu</SheetTitle>
            <SheetDescription>Navigation and account settings</SheetDescription>
          </SheetHeader>
          <div className="space-y-2 p-5">
            <div className="mb-5 grid grid-cols-2 gap-2 rounded-lg border border-border bg-card p-3">
              <div>
                <p className="mb-2 font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
                  Currency
                </p>
                <CurrencySelect />
              </div>
              <div>
                <p className="mb-2 font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
                  Language
                </p>
                <LanguageSelect />
              </div>
            </div>
            {!isPro && (
              <Button
                className="w-full justify-start border border-warning/25 bg-warning/10 text-warning hover:bg-warning/15"
                onClick={() => runMenuAction(onUpgrade)}
              >
                Upgrade to Pro
              </Button>
            )}
            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={() => runMenuAction(onPostGig)}
            >
              Post a Gig ($29)
            </Button>
            <Button variant="ghost" className="w-full justify-start" asChild>
              <a href={AGENCY_URL} target="_blank" rel="noopener noreferrer">
                Need an Agency?
              </a>
            </Button>
            <div className="my-4 border-t border-border" />
            {user ? (
              <Button
                variant="ghost"
                className="w-full justify-start"
                onClick={() => runMenuAction(() => void signOut())}
              >
                Account · Sign out
              </Button>
            ) : (
              <>
                <Button
                  variant="ghost"
                  className="w-full justify-start"
                  onClick={() => runMenuAction(() => onAuth("signin"))}
                >
                  Login
                </Button>
                <Button
                  variant="secondary"
                  className="w-full justify-start"
                  onClick={() => runMenuAction(() => onAuth("signup"))}
                >
                  Create account
                </Button>
              </>
            )}
          </div>
          <div className="absolute inset-x-5 bottom-5 rounded-lg border border-success/15 bg-success/[.04] p-3">
            <p className="flex items-center gap-2 text-xs text-success">
              <LiveDot /> NDH Radar · Gig board
            </p>
            <p className="mt-1 text-[10px] text-muted-foreground">
              Part of the Najeeb Digital Hub ecosystem
            </p>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
