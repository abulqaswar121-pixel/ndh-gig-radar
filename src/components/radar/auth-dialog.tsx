import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { lovable } from "@/integrations/lovable/index";
import { supabase } from "@/integrations/supabase/client";

export type AuthMode = "signin" | "signup" | "forgot";
type Props = { open: boolean; mode: AuthMode; onModeChange: (mode: AuthMode) => void; onOpenChange: (open: boolean) => void };

const emailSchema = z.string().trim().email("Enter a valid email").max(255);
const passwordSchema = z.string().min(8, "Password needs at least 8 characters").max(72);
const nameSchema = z.string().trim().min(1, "Enter your name").max(100);

function GoogleLogo() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
    </svg>
  );
}

const TITLES: Record<AuthMode, { title: string; description: string }> = {
  signin: { title: "Log in to NDH Radar", description: "Welcome back." },
  signup: { title: "Create your free account", description: "Free accounts see every gig after 12 hours." },
  forgot: { title: "Reset your password", description: "We'll email you a link to set a new one." },
};

export function AuthDialog({ open, mode, onModeChange, onOpenChange }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    setNotice(null);
    setPassword("");
  }, [mode, open]);

  const oauth = async (provider: "google" | "lovable") => {
    setError(null);
    const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin });
    if (result.error) {
      setError("Sign-in didn't complete. Please try again.");
      return;
    }
    if (result.redirected) return;
    onOpenChange(false);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const parsedEmail = emailSchema.safeParse(email);
    if (!parsedEmail.success) return setError(parsedEmail.error.issues[0]?.message ?? "Enter a valid email");

    if (mode === "forgot") {
      setBusy(true);
      const { error: err } = await supabase.auth.resetPasswordForEmail(parsedEmail.data, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      setBusy(false);
      if (err) return setError("We couldn't send the email. Please try again in a minute.");
      return setNotice("If that email has an account, a reset link is on its way.");
    }

    const parsedPassword = passwordSchema.safeParse(password);
    if (!parsedPassword.success) return setError(parsedPassword.error.issues[0]?.message ?? "Check your password");

    setBusy(true);
    if (mode === "signup") {
      const parsedName = nameSchema.safeParse(fullName);
      if (!parsedName.success) {
        setBusy(false);
        return setError(parsedName.error.issues[0]?.message ?? "Enter your name");
      }
      const { data, error: err } = await supabase.auth.signUp({
        email: parsedEmail.data,
        password: parsedPassword.data,
        options: { emailRedirectTo: window.location.origin, data: { full_name: parsedName.data } },
      });
      setBusy(false);
      if (err) return setError(err.message);
      if (!data.session) return setNotice("Check your email and click the link to confirm your account.");
      toast.success("Account created.");
      return onOpenChange(false);
    }

    const { error: err } = await supabase.auth.signInWithPassword({
      email: parsedEmail.data,
      password: parsedPassword.data,
    });
    setBusy(false);
    if (err) return setError("Wrong email or password, or the email is not confirmed yet.");
    onOpenChange(false);
  };

  const copy = TITLES[mode];
  const providerClass = "h-10 w-full justify-center gap-2.5 px-3 text-sm font-medium [&_svg]:size-[18px]";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-xl">{copy.title}</DialogTitle>
          <DialogDescription>{copy.description}</DialogDescription>
        </DialogHeader>

        {mode !== "forgot" && (
          <>
            <div className="space-y-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => void oauth("google")}
                className={`${providerClass} border-[#8E918F] bg-[#131314] text-[#E3E3E3] hover:bg-[#1f1f20] hover:text-[#E3E3E3]`}
              >
                <GoogleLogo />
                Continue with Google
              </Button>
              <Button type="button" variant="outline" onClick={() => void oauth("lovable")} className={providerClass}>
                <LovableMark />
                Continue with Lovable
              </Button>
            </div>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="h-px flex-1 bg-border" />
              or with email
              <span className="h-px flex-1 bg-border" />
            </div>
          </>
        )}

        <form onSubmit={submit} className="space-y-3" noValidate>
          {mode === "signup" && (
            <div className="space-y-1.5">
              <Label htmlFor="auth-name">Full name</Label>
              <Input id="auth-name" autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} maxLength={100} />
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="auth-email">Email</Label>
            <Input id="auth-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={255} />
          </div>
          {mode !== "forgot" && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="auth-password">Password</Label>
                {mode === "signin" && (
                  <button type="button" onClick={() => onModeChange("forgot")} className="cursor-pointer text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                    Forgot password?
                  </button>
                )}
              </div>
              <Input
                id="auth-password"
                type="password"
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                maxLength={72}
              />
            </div>
          )}

          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          {notice && <p role="status" className="text-sm text-success">{notice}</p>}

          <Button type="submit" className="w-full" size="lg" disabled={busy}>
            {busy ? "Please wait…" : mode === "signin" ? "Log in" : mode === "signup" ? "Create account" : "Send reset link"}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          {mode === "signin" ? "New here? " : "Already have an account? "}
          <button
            type="button"
            onClick={() => onModeChange(mode === "signin" ? "signup" : "signin")}
            className="cursor-pointer font-medium text-foreground underline-offset-4 hover:underline"
          >
            {mode === "signin" ? "Sign up" : "Log in"}
          </button>
        </p>
      </DialogContent>
    </Dialog>
  );
}
