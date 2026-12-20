import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { TECH_STACKS } from "@/lib/gigs";
import { cn } from "@/lib/utils";

type Props = { open: boolean; onOpenChange: (open: boolean) => void };

const applyTarget = z
  .string()
  .trim()
  .max(300, "Keep the link under 300 characters")
  .transform((value, ctx) => {
    if (z.email().safeParse(value).success) return `mailto:${value}`;
    if (/^https?:\/\/\S+\.\S+/i.test(value) && z.url().safeParse(value).success) return value;
    ctx.addIssue({ code: "custom", message: "Enter a link starting with https:// or an email address" });
    return z.NEVER;
  });

const schema = z.object({
  title: z.string().trim().min(5, "Title needs at least 5 characters").max(140, "Title is too long"),
  budget: z
    .string()
    .trim()
    .min(1, "Add a budget")
    .max(40, "Budget is too long")
    .regex(/\d/, "Budget needs a number, like $450 Fixed or $35/hr"),
  stacks: z.array(z.string()).min(1, "Pick at least one tech stack").max(6),
  description: z
    .string()
    .trim()
    .min(20, "Describe the job in at least 20 characters")
    .max(4000, "Description is too long"),
  apply: applyTarget,
});

const EMPTY = { title: "", budget: "", description: "", apply: "" };

export function PostGigDialog({ open, onOpenChange }: Props) {
  const [form, setForm] = useState(EMPTY);
  const [stacks, setStacks] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const set = (key: keyof typeof EMPTY) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse({ ...form, stacks });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        next[key] ??= issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    setSaving(true);
    const v = parsed.data;
    const firstNumber = Number((v.budget.replace(/,/g, "").match(/\d+/) ?? ["0"])[0]);
    // Saved hidden and not featured; it goes live after payment and review.
    const { error } = await supabase.from("gigs").insert({
      title: v.title,
      description: v.description,
      budget_display: v.budget,
      budget_min: Number.isFinite(firstNumber) ? Math.min(firstNumber, 1_000_000) : 0,
      tech_stack: v.stacks,
      apply_url: v.apply,
      source: "Direct Client",
      is_active: false,
      is_featured: false,
    });
    setSaving(false);
    if (error) {
      toast.error("We couldn't save your gig. Please try again.");
      return;
    }
    toast.success("Gig received. Payment is not connected yet, so nothing was charged.");
    setForm(EMPTY);
    setStacks([]);
    onOpenChange(false);
  };

  const fieldError = (key: string) =>
    errors[key] ? <p className="text-xs text-destructive">{errors[key]}</p> : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl">Post a Gig</DialogTitle>
          <DialogDescription>
            Reach web designers and AI-builder specialists. Featured gigs are pinned to the top.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="gig-title">Title</Label>
            <Input id="gig-title" value={form.title} onChange={set("title")} maxLength={140} placeholder="Webflow rebuild for a SaaS marketing site" />
            {fieldError("title")}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="gig-budget">Budget</Label>
            <Input id="gig-budget" value={form.budget} onChange={set("budget")} maxLength={40} placeholder="$450 Fixed or $35/hr" />
            {fieldError("budget")}
          </div>

          <fieldset className="space-y-1.5">
            <legend className="text-sm font-medium">Tech Stack</legend>
            <div className="flex flex-wrap gap-1.5">
              {TECH_STACKS.map((s) => {
                const active = stacks.includes(s);
                return (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStacks(active ? stacks.filter((x) => x !== s) : [...stacks, s])}
                    className={cn(
                      "cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden",
                      active
                        ? "border-primary bg-primary/15 text-primary"
                        : "border-border text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
            {fieldError("stacks")}
          </fieldset>

          <div className="space-y-1.5">
            <Label htmlFor="gig-description">Description</Label>
            <Textarea id="gig-description" value={form.description} onChange={set("description")} maxLength={4000} rows={4} placeholder="What needs building, timeline, and what you already have." />
            {fieldError("description")}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="gig-apply">Apply Link or Email</Label>
            <Input id="gig-apply" value={form.apply} onChange={set("apply")} maxLength={300} placeholder="https://yoursite.com/apply or you@company.com" />
            {fieldError("apply")}
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={saving}>
            {saving ? "Submitting…" : "Submit & Pay $29 to Feature"}
          </Button>
        </form>

        <div className="rounded-lg border border-warning/40 bg-warning/10 p-4 text-sm">
          Want our team to build it for you?{" "}
          <a
            href="https://agency.ndhnet.com"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-warning underline underline-offset-4"
          >
            Hire NDH Agency
          </a>
        </div>
      </DialogContent>
    </Dialog>
  );
}
