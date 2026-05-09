import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import {
  AuthLayout,
  FieldLabel,
  LineInput,
  PrimaryButton,
} from "@/components/auth-shell";
import { cn } from "@/lib/utils";

const searchSchema = z.object({
  role: z.enum(["student", "teacher"]).optional(),
});

export const Route = createFileRoute("/register")({
  validateSearch: searchSchema,
  component: RegisterPage,
});

function passwordStrength(pw: string): 0 | 1 | 2 | 3 {
  if (pw.length < 8) return 0;
  let score = 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score++;
  return Math.min(score, 3) as 0 | 1 | 2 | 3;
}

function RegisterPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const { user, profile, loading } = useAuth();
  const [role, setRole] = useState<"student" | "teacher">(search.role ?? "student");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (user && profile) {
      navigate({
        to: profile.role === "teacher" ? "/teacher/courses" : "/student/courses",
      });
    }
  }, [loading, user, profile, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setSubmitting(true);
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: window.location.origin,
        data: { role, full_name: fullName },
      },
    });
    if (signUpError || !data.user) {
      setError(signUpError?.message ?? "Could not create account.");
      setSubmitting(false);
      return;
    }
    // Email confirmation is disabled (see DB notes); session is created instantly.
    // Redirect by chosen role; AuthProvider will pick up the session via listener.
    navigate({ to: role === "teacher" ? "/teacher/courses" : "/student/courses" });
  };

  const strength = passwordStrength(password);

  return (
    <AuthLayout
      eyebrow="// 02 — CREATE ACCOUNT"
      title="Make an account."
      subtitle="Tell us who you are. We'll set up your dashboard accordingly."
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            I am a…
          </p>
          <div className="grid grid-cols-2 gap-3">
            {(["student", "teacher"] as const).map((r, i) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={cn(
                  "flex flex-col items-start gap-2 rounded-md border p-4 text-left transition-all",
                  role === r
                    ? "border-2 border-primary bg-primary/5"
                    : "border-border hover:border-foreground/30",
                )}
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                  0{i + 1}
                </span>
                <span className="font-serif text-xl font-semibold capitalize text-foreground">
                  {r}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <FieldLabel htmlFor="name">Full name</FieldLabel>
          <LineInput
            id="name"
            autoComplete="name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
        </div>

        <div>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <LineInput
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <LineInput
            id="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={error ?? undefined}
          />
          <div className="mt-2 flex gap-1">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className={cn(
                  "h-0.5 flex-1 transition-colors",
                  i < strength ? "bg-primary" : "bg-border",
                )}
              />
            ))}
          </div>
        </div>

        <PrimaryButton loading={submitting} loadingLabel="Creating…" type="submit">
          Create account
        </PrimaryButton>

        <p className="text-xs text-muted-foreground">
          By creating an account you agree to our{" "}
          <a href="#" className="underline">Terms</a> and{" "}
          <a href="#" className="underline">Privacy Policy</a>.
        </p>

        <p className="text-sm text-muted-foreground">
          Already registered?{" "}
          <Link to="/login" className="font-medium text-foreground underline">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
