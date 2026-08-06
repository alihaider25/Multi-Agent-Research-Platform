"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/lib/store/useAuthStore";

function initialsFor(value: string): string {
  const parts = value.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function SettingsPage() {
  const authUser = useAuthStore((s) => s.user);
  const [name, setName] = useState(authUser?.name ?? "");
  const [email, setEmail] = useState(authUser?.email ?? "");

  useEffect(() => {
    if (authUser) {
      setName(authUser.name);
      setEmail(authUser.email);
    }
  }, [authUser]);

  return (
    <div className="flex flex-1 flex-col">
      <PageHeader title="Settings" subtitle="Account, model provider, and workspace preferences" />
      <div className="mx-auto w-full max-w-2xl flex-1 space-y-6 overflow-y-auto p-6">
        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <Avatar className="h-14 w-14">
                <AvatarFallback className="text-base">{initialsFor(name || "?")}</AvatarFallback>
              </Avatar>
              <div>
                <div className="text-sm font-medium text-text-primary">{name}</div>
                <div className="text-[11px] text-text-muted">{email}</div>
              </div>
            </div>
            <Field label="Name" value={name} onChange={setName} />
            <Field label="Email" value={email} onChange={setEmail} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>AI Model Provider</CardTitle>
            <Badge variant="waiting">Phase 2</Badge>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs text-text-secondary">
              Agent orchestration will run on <span className="text-text-primary">LangGraph</span> via{" "}
              <span className="text-text-primary">OpenRouter</span> once the FastAPI backend is connected. Configure
              your key server-side in <code className="rounded bg-surface-2 px-1 py-0.5">.env</code> — it is never
              entered here.
            </p>
            <Field label="Default Model" value="openrouter/auto" onChange={() => {}} disabled />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Database</CardTitle>
            <Badge variant="waiting">Phase 2</Badge>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs text-text-secondary">
              Research runs, evidence, and reports will be persisted to MySQL (local port 3307) once the backend is
              connected.
            </p>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button>Save Changes</Button>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] text-text-muted">{label}</span>
      <input
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-border-subtle bg-surface-2 px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-accent-solid focus:outline-none disabled:opacity-60"
      />
    </label>
  );
}
