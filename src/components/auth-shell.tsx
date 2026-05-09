import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { ZennMark } from "@/components/zenn-mark";

export function AuthLayout({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* LEFT */}
      <aside className="relative hidden w-[40%] overflow-hidden bg-foreground md:block">
        <img
          src="/atlas-campus.jpg"
          alt="Atlas building, TU/e campus"
          className="auth-image absolute inset-0 h-full w-full object-cover"
          style={{ filter: "grayscale(0.4) contrast(1.1) brightness(0.55)" }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-foreground/30 via-foreground/40 to-foreground/70" />

        <div className="relative z-10 flex h-full flex-col justify-between p-10 text-background">
          <Link to="/" className="flex items-center gap-2.5">
            <ZennMark size={36} className="text-background" />
            <span className="font-serif text-xl italic text-background">Zenn</span>
          </Link>

          <div className="space-y-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-background/60">
              // PLATE 01 — ATLAS, TU/E
            </p>
            <p className="max-w-sm font-serif text-2xl italic leading-snug text-background/90">
              "A fancier way to study."
            </p>
            <p className="text-sm text-background/60">Built for Dutch university life.</p>
          </div>
        </div>
      </aside>

      {/* RIGHT */}
      <main className="relative flex w-full flex-col px-6 py-10 md:w-[60%] md:px-12 md:py-16">
        <Link
          to="/"
          className="self-start font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground transition-colors hover:text-foreground"
        >
          ← Back to home
        </Link>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">
          <div className="auth-stagger space-y-6">
            <p className="auth-row font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground">
              {eyebrow}
            </p>
            <h1 className="auth-row font-serif text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
              {title}
            </h1>
            {subtitle && (
              <p className="auth-row max-w-sm text-base text-muted-foreground">{subtitle}</p>
            )}
            <div className="auth-row pt-2">{children}</div>
          </div>
        </div>
      </main>
    </div>
  );
}

export function FieldLabel({
  htmlFor,
  children,
  rightSlot,
}: {
  htmlFor: string;
  children: ReactNode;
  rightSlot?: ReactNode;
}) {
  return (
    <div className="mb-1.5 flex items-center justify-between">
      <label
        htmlFor={htmlFor}
        className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
      >
        {children}
      </label>
      {rightSlot}
    </div>
  );
}

export function LineInput({
  error,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { error?: string }) {
  return (
    <div>
      <input
        {...props}
        className={`block w-full rounded-none border-0 border-b ${
          error ? "border-destructive" : "border-border"
        } bg-transparent px-0 py-3 text-base text-foreground transition-colors placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none focus:ring-0`}
      />
      {error && (
        <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

export function PrimaryButton({
  loading,
  loadingLabel,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  loading?: boolean;
  loadingLabel?: string;
}) {
  return (
    <button
      {...props}
      disabled={loading || props.disabled}
      className="relative w-full overflow-hidden rounded-md bg-primary py-3 font-mono text-xs uppercase tracking-[0.2em] text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-70"
    >
      {loading ? (
        <>
          {loadingLabel ?? "Working…"}
          <span className="absolute bottom-0 left-0 h-px w-full overflow-hidden">
            <span className="block h-full w-1/3 animate-[auth-shimmer_1.2s_linear_infinite] bg-primary-foreground/70" />
          </span>
        </>
      ) : (
        <>
          {children} <span aria-hidden>→</span>
        </>
      )}
    </button>
  );
}
