"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/api/authClient";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      await authClient.login(email, password);
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to sign in");
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-1 items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg accent-gradient-bg">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div>
            <div className="text-sm font-semibold text-text-primary">AI Research OS</div>
            <div className="text-[11px] text-text-muted">Multi-Agent Intelligence Platform</div>
          </div>
        </div>

        <Card>
          <CardContent className="space-y-4 p-6">
            <div>
              <h1 className="text-sm font-semibold text-text-primary">Sign in</h1>
              <p className="mt-0.5 text-[11px] text-text-secondary">Welcome back — enter your details to continue</p>
            </div>

            <form className="space-y-3" onSubmit={handleSubmit}>
              <Field label="Email" type="email" value={email} onChange={setEmail} autoFocus />
              <Field label="Password" type="password" value={password} onChange={setPassword} />

              {error && (
                <p className="rounded-lg border border-status-error/30 bg-status-error/10 px-3 py-2 text-xs text-status-error">
                  {error}
                </p>
              )}

              <Button type="submit" className="w-full" disabled={!email || !password || submitting}>
                {submitting ? "Signing in…" : "Sign In"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            <p className="text-center text-[11px] text-text-secondary">
              Don&apos;t have an account?{" "}
              <Link href="/register" className="text-accent-solid hover:underline">
                Create one
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Field({
  label,
  type,
  value,
  onChange,
  autoFocus,
}: {
  label: string;
  type: string;
  value: string;
  onChange: (v: string) => void;
  autoFocus?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] text-text-muted">{label}</span>
      <input
        type={type}
        value={value}
        autoFocus={autoFocus}
        onChange={(e) => onChange(e.target.value)}
        required
        className="w-full rounded-lg border border-border-subtle bg-surface-2 px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-accent-solid focus:outline-none"
      />
    </label>
  );
}
