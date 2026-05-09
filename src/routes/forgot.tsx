import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  AuthLayout,
  FieldLabel,
  LineInput,
  PrimaryButton,
} from "@/components/auth-shell";

export const Route = createFileRoute("/forgot")({
  component: ForgotPage,
});

function ForgotPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    });
    setSubmitting(false);
    if (resetError) {
      setError(resetError.message);
      return;
    }
    setSent(email);
  };

  if (sent) {
    return (
      <AuthLayout eyebrow="// 03 — RESET LINK SENT" title="Check your inbox.">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
          // sent to {sent}
        </p>
        <p className="mt-6 text-sm text-muted-foreground">
          We've emailed you a link to reset your password. It may take a minute to arrive.
        </p>
        <Link
          to="/login"
          className="mt-8 inline-block font-mono text-xs uppercase tracking-[0.2em] text-foreground underline"
        >
          ← Back to sign in
        </Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      eyebrow="// 03 — RESET PASSWORD"
      title="Forgot your password?"
      subtitle="Enter your email and we'll send you a link to reset it."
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
            error={error ?? undefined}
          />
        </div>
        <PrimaryButton loading={submitting} loadingLabel="Sending…" type="submit">
          Send reset link
        </PrimaryButton>
        <p className="text-sm text-muted-foreground">
          Remembered it?{" "}
          <Link to="/login" className="font-medium text-foreground underline">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
