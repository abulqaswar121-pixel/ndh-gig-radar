import { Check } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

type Props = { open: boolean; onOpenChange: (open: boolean) => void; onNeedAccount: () => void };

const PLANS = {
  ngn: { toggle: "₦5,000 / month (Paystack)", price: "₦5,000", cta: "Pay ₦5,000 with Paystack" },
  usd: { toggle: "$7 / month (International)", price: "$7", cta: "Pay $7 with card" },
} as const;
type Currency = keyof typeof PLANS;

const BENEFITS = [
  "Instant access to 0–12hr gigs",
  "Email & WhatsApp instant job alerts",
  "Unlimited filters",
];

export function UpgradeDialog({ open, onOpenChange, onNeedAccount }: Props) {
  const { user } = useAuth();
  const [currency, setCurrency] = useState<Currency>("ngn");
  const plan = PLANS[currency];

  // Placeholder: swap this for the Paystack checkout call once payments are connected.
  const startCheckout = () => {
    if (!user) {
      toast.info("Create a free account first, then upgrade.");
      onNeedAccount();
      return;
    }
    toast.info("Checkout is not connected yet. No payment was taken.");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl">NDH Radar Pro</DialogTitle>
          <DialogDescription>See every gig the minute it lands, not 12 hours later.</DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" role="group" aria-label="Currency">
          {(Object.keys(PLANS) as Currency[]).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={currency === key}
              onClick={() => setCurrency(key)}
              className={cn(
                "cursor-pointer rounded-md border px-3 py-2 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden",
                currency === key
                  ? "border-primary bg-primary/15 text-primary"
                  : "border-border text-muted-foreground hover:text-foreground",
              )}
            >
              {PLANS[key].toggle}
            </button>
          ))}
        </div>

        <div className="rounded-lg border border-border bg-card p-5">
          <p className="font-mono text-4xl font-medium tabular-nums">
            {plan.price}
            <span className="ml-1.5 font-sans text-sm text-muted-foreground">/ month</span>
          </p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {BENEFITS.map((b) => (
              <li key={b} className="flex items-start gap-2.5">
                <Check className="mt-0.5 size-4 shrink-0 text-success" />
                {b}
              </li>
            ))}
          </ul>
          <Button className="mt-5 w-full" size="lg" onClick={startCheckout}>
            {plan.cta}
          </Button>
          <p className="mt-2 text-center text-xs text-muted-foreground">Cancel any time.</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
