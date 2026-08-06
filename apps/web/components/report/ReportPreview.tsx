"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Download, ExternalLink, FileText, Maximize2 } from "lucide-react";
import { FinalReport } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { downloadMarkdownReport } from "@/lib/reportExport";

export function ReportPreview({ report }: { report: FinalReport | null }) {
  const [activeSection, setActiveSection] = useState(0);

  if (!report) {
    return (
      <Card className="flex h-full flex-col">
        <CardHeader>
          <CardTitle>Final Report (Preview)</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-1 items-center justify-center">
          <div className="text-center text-xs text-text-muted">
            <FileText className="mx-auto mb-2 h-6 w-6" />
            Report will appear here once the Report Writer completes.
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="flex h-full flex-col overflow-hidden print:hidden">
      <CardHeader>
        <div className="min-w-0">
          <CardTitle className="truncate">{report.title}</CardTitle>
          <p className="truncate text-[11px] text-text-secondary">{report.subtitle}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button size="icon" variant="ghost" title="Expand">
            <Maximize2 className="h-4 w-4" />
          </Button>
          <Button size="sm" variant="secondary" onClick={() => window.print()} title="Opens your browser's print dialog — choose “Save as PDF”">
            <FileText className="h-3.5 w-3.5" />
            PDF
          </Button>
          <Button size="sm" onClick={() => downloadMarkdownReport(report)} title="Download the full report as a Markdown file">
            <Download className="h-3.5 w-3.5" />
            Export
          </Button>
        </div>
      </CardHeader>

      <div className="flex min-h-0 flex-1">
        <nav className="w-40 shrink-0 border-r border-border-subtle p-2">
          {report.sections.map((section, idx) => (
            <button
              key={section.id}
              onClick={() => setActiveSection(idx)}
              className={cn(
                "block w-full truncate rounded-md px-2.5 py-1.5 text-left text-[11px] transition-colors",
                idx === activeSection
                  ? "bg-surface-2 text-text-primary"
                  : "text-text-secondary hover:bg-surface-hover"
              )}
            >
              {idx + 1}. {section.title}
            </button>
          ))}
        </nav>

        <div className="min-w-0 flex-1 overflow-y-auto p-4">
          <article className="prose-report">
            <h4 className="mb-2 text-sm font-semibold text-text-primary">{report.sections[activeSection].title}</h4>
            <div className="text-xs leading-relaxed text-text-secondary [&_strong]:text-text-primary [&_p]:mb-2 [&_li]:mb-1">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  a: ({ href, children, ...props }) => (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-accent-solid underline decoration-accent-solid/40 underline-offset-2 hover:decoration-accent-solid"
                      {...props}
                    >
                      {children}
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  ),
                }}
              >
                {report.sections[activeSection].markdown}
              </ReactMarkdown>
            </div>

            {report.sections[activeSection].id === "key-findings" && (
              <div className="mt-4 overflow-x-auto rounded-lg border border-border-subtle">
                <table className="w-full text-left text-[11px]">
                  <thead className="bg-surface-2 text-text-muted">
                    <tr>
                      <th className="px-2.5 py-2 font-medium">Dimension</th>
                      {report.comparisonTable.columns.map((col) => (
                        <th key={col} className="px-2.5 py-2 font-medium">{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {report.comparisonTable.rows.map((row) => (
                      <tr key={row.dimension} className="border-t border-border-subtle">
                        <td className="px-2.5 py-2 text-text-secondary">{row.dimension}</td>
                        {report.comparisonTable.columns.map((col) => (
                          <td key={col} className="px-2.5 py-2 text-text-primary">{row.values[col]}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </article>
        </div>
      </div>
    </Card>
  );
}
