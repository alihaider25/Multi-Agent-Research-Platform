"use client";

import { useEffect, useRef } from "react";
import { LogEntry } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const LEVEL_DOT: Record<LogEntry["level"], string> = {
  info: "bg-status-active",
  success: "bg-status-completed",
  warn: "bg-status-waiting",
  error: "bg-status-error",
};

const AGENT_LABEL: Record<string, string> = {
  system: "System",
  supervisor: "Supervisor",
  researcher: "Researcher",
  analyst: "Analyst",
  critic: "Critic",
  "report-writer": "Report Writer",
};

export function LiveExecutionLog({ logs }: { logs: LogEntry[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs.length]);

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>Live State &amp; Execution Logs</CardTitle>
        <span className="flex items-center gap-1.5 text-[11px] text-status-completed">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-status-completed" />
          Live
        </span>
      </CardHeader>
      <CardContent className="p-0">
        <div ref={scrollRef} className="max-h-72 space-y-2.5 overflow-y-auto px-4 py-3">
          {logs.length === 0 && (
            <p className="py-6 text-center text-xs text-text-muted">Waiting for run to start…</p>
          )}
          {logs.map((log) => (
            <div key={log.id} className="flex gap-2.5 text-xs">
              <span className="mt-1 shrink-0 text-[10px] tabular-nums text-text-muted">{log.timestamp}</span>
              <span className={cn("mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full", LEVEL_DOT[log.level])} />
              <p className="text-text-secondary">
                <span className="font-medium text-text-primary">{AGENT_LABEL[log.agentId]}</span>{" "}
                {log.message}
              </p>
            </div>
          ))}
        </div>
      </CardContent>
      <div className="border-t border-border-subtle px-4 py-2.5">
        <button className="text-xs text-accent-solid hover:underline">View Full Logs</button>
      </div>
    </Card>
  );
}
