"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/api/authClient";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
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
      await authClient.register(name, email, password);
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create account");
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
              <h1 className="text-sm font-semibold text-text-primary">Create an account</h1>
              <p className="mt-0.5 text-[11px] text-text-secondary">Start running multi-agent research in minutes</p>
            </div>

            <form className="space-y-3" onSubmit={handleSubmit}>
              <Field label="Name" type="text" value={name} onChange={setName} autoFocus />
              <Field label="Email" type="email" value={email} onChange={setEmail} />
              <Field label="Password" type="password" value={password} onChange={setPassword} minLength={8} />
              <p className="text-[10px] text-text-muted">Must be at least 8 characters.</p>

              {error && (
                <p className="rounded-lg border border-status-error/30 bg-status-error/10 px-3 py-2 text-xs text-status-error">
                  {error}
                </p>
              )}

              <Button type="submit" className="w-full" disabled={!name || !email || !password || submitting}>
                {submitting ? "Creating account…" : "Create Account"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            <p className="text-center text-[11px] text-text-secondary">
              Already have an account?{" "}
              <Link href="/login" className="text-accent-solid hover:underline">
                Sign in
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
  minLength,
}: {
  label: string;
  type: string;
  value: string;
  onChange: (v: string) => void;
  autoFocus?: boolean;
  minLength?: number;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] text-text-muted">{label}</span>
      <input
        type={type}
        value={value}
        autoFocus={autoFocus}
        minLength={minLength}
        onChange={(e) => onChange(e.target.value)}
        required
        className="w-full rounded-lg border border-border-subtle bg-surface-2 px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-accent-solid focus:outline-none"
      />
    </label>
  );
}
