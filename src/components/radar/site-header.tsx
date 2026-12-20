import { Menu } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/use-auth";

import { LiveDot, RadarMark } from "./radar-mark";

type Props = {
  onPostGig: () => void;
  onUpgrade: () => void;
  onAuth: (mode: "signin" | "signup") => void;
};

const AGENCY_URL = "https://agency.ndhnet.com";

export function SiteHeader({ onPostGig, onUpgrade, onAuth }: Props) {
  const { user, isPro, signOut } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <RadarMark className="size-7 shrink-0 text-primary" />
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <span className="text-[15px] font-semibold tracking-[0.14em] whitespace-nowrap">NDH RADAR</span>
              <span className="flex items-center gap-1.5 rounded-full border border-border px-2 py-0.5 font-mono text-[10px] tracking-wider whitespace-nowrap text-success">
                <LiveDot />
                LIVE FEED
              </span>
            </div>
            <a
              href="https://ndhnet.com"
              target="_blank"
              rel="noopener noreferrer"
              className="block truncate text-[11px] text-muted-foreground transition-colors hover:text-foreground"
            >
              by Najeeb Digital Hub
            </a>
          </div>
        </div>

        <nav className="hidden items-center gap-1.5 lg:flex" aria-label="Main">
          <Button variant="outline" size="sm" onClick={onPostGig}>
            Post a Gig ($29)
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <a href={AGENCY_URL} target="_blank" rel="noopener noreferrer">
              Need an Agency?
            </a>
          </Button>
          {isPro ? (
            <span className="rounded-md border border-warning/50 px-2.5 py-1 font-mono text-[11px] tracking-wider text-warning">
              PRO MEMBER
            </span>
          ) : (
            <Button size="sm" onClick={onUpgrade}>
              Upgrade to Pro
            </Button>
          )}
          <span className="mx-1 h-5 w-px bg-border" />
          {user ? (
            <Button variant="ghost" size="sm" onClick={() => void signOut()}>
              Sign out
            </Button>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={() => onAuth("signin")}>
                Login
              </Button>
              <Button variant="secondary" size="sm" onClick={() => onAuth("signup")}>
                Sign Up
              </Button>
            </>
          )}
        </nav>

        <div className="flex items-center gap-2 lg:hidden">
          {!isPro && (
            <Button size="sm" onClick={onUpgrade} className="hidden sm:inline-flex">
              Upgrade to Pro
            </Button>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon-sm" aria-label="Open menu">
                <Menu />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              {!isPro && (
                <DropdownMenuItem onSelect={onUpgrade} className="font-semibold text-primary sm:hidden">
                  Upgrade to Pro
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onSelect={onPostGig}>Post a Gig ($29)</DropdownMenuItem>
              <DropdownMenuItem asChild>
                <a href={AGENCY_URL} target="_blank" rel="noopener noreferrer">
                  Need an Agency?
                </a>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {user ? (
                <DropdownMenuItem onSelect={() => void signOut()}>Sign out</DropdownMenuItem>
              ) : (
                <>
                  <DropdownMenuItem onSelect={() => onAuth("signin")}>Login</DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => onAuth("signup")}>Sign Up</DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
