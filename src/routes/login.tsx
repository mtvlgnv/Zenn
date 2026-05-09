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

const searchSchema = z.object({
  redirect: z.string().optional(),
});

export const Route = createFileRoute("/login")({
  validateSearch: searchSchema,
  component: LoginPage,
});

const DEMO_PASSWORD = "demo1234";

function LoginPage() {
  const navigate = useNavigate();
  const { user, profile, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Redirect away if already authenticated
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
    setSubmitting(true);
    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (signInError || !data.user) {
      setError(signInError?.message ?? "Could not sign in.");
      setSubmitting(false);
      return;
    }
    // Fetch role to redirect
    const { data: prof } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", data.user.id)
      .maybeSingle();
    const role = (prof?.role as "student" | "teacher" | undefined) ?? "student";
    navigate({ to: role === "teacher" ? "/teacher/courses" : "/student/courses" });
  };

  const fillDemo = (role: "student" | "teacher") => {
    setEmail(`${role}@campster.dev`);
    setPassword(DEMO_PASSWORD);
  };

  return (
    <AuthLayout
      eyebrow="// 01 — SIGN IN"
      title="Welcome back."
      subtitle="Sign in to continue to your courses, deadlines, and team."
    >
      <form onSubmit={handleSubmit} className="space-y-6">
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
          <FieldLabel
            htmlFor="password"
            rightSlot={
              <Link
                to="/forgot"
                className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground"
              >
                Forgot?
              </Link>
            }
          >
            Password
          </FieldLabel>
          <LineInput
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={error ?? undefined}
          />
        </div>

        <PrimaryButton loading={submitting} loadingLabel="Signing in…" type="submit">
          Sign in
        </PrimaryButton>

        <p className="text-sm text-muted-foreground">
          No account yet?{" "}
          <Link to="/register" className="font-medium text-foreground underline">
            Create one
          </Link>
        </p>

        {import.meta.env.DEV && (
          <div className="border-t border-border pt-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              // DEMO — quick login
            </p>
            <div className="mt-2 flex gap-3 font-mono text-[11px] uppercase tracking-[0.18em]">
              <button
                type="button"
                onClick={() => fillDemo("student")}
                className="text-muted-foreground underline hover:text-foreground"
              >
                as student
              </button>
              <button
                type="button"
                onClick={() => fillDemo("teacher")}
                className="text-muted-foreground underline hover:text-foreground"
              >
                as teacher
              </button>
            </div>
          </div>
        )}
      </form>
    </AuthLayout>
  );
}
