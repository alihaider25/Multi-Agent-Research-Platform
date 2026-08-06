import { ComparisonRow, FinalReport } from "@/lib/types";

export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "report"
  );
}

function markdownTable(columns: string[], rows: ComparisonRow[]): string {
  const header = `| Dimension | ${columns.join(" | ")} |`;
  const divider = `| --- | ${columns.map(() => "---").join(" | ")} |`;
  const body = rows.map((r) => `| ${r.dimension} | ${columns.map((c) => (r.values[c] ?? "").replace(/\n/g, " ")).join(" | ")} |`);
  return [header, divider, ...body].join("\n");
}

export function buildMarkdownDocument(report: FinalReport): string {
  const lines: string[] = [`# ${report.title}`];
  if (report.subtitle) lines.push(`\n*${report.subtitle}*`);
  lines.push(`\nGenerated ${new Date().toLocaleString()} by AI Research OS\n`);

  for (const section of report.sections) {
    lines.push(`\n## ${section.title}\n`);
    lines.push(section.markdown);

    if (section.id === "key-findings" && report.comparisonTable.rows.length > 0) {
      lines.push(`\n${markdownTable(report.comparisonTable.columns, report.comparisonTable.rows)}`);
    }
  }

  return lines.join("\n").trim() + "\n";
}

export function downloadMarkdownReport(report: FinalReport): void {
  const markdown = buildMarkdownDocument(report);
  const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${slugify(report.title)}.md`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
