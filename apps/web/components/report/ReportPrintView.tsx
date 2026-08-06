import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { FinalReport } from "@/lib/types";

// Rendered only for print/PDF output (`hidden print:block`) — deliberately
// uses fixed light colors rather than the app's dark theme tokens, since a
// printed/PDF'd page should never carry the app chrome or dark background.
export function ReportPrintView({ report }: { report: FinalReport }) {
  return (
    <div className="hidden bg-white p-10 text-black print:block">
      <h1 className="text-2xl font-bold">{report.title}</h1>
      {report.subtitle && <p className="mt-1 text-sm text-gray-600">{report.subtitle}</p>}
      <p className="mt-1 text-xs text-gray-400">Generated {new Date().toLocaleString()} by AI Research OS</p>

      {report.sections.map((section) => (
        <section key={section.id} className="mt-6 break-inside-avoid">
          <h2 className="text-lg font-semibold border-b border-gray-300 pb-1">{section.title}</h2>
          <div className="mt-2 text-[13px] leading-relaxed text-gray-800 [&_a]:text-blue-700 [&_strong]:text-black [&_p]:mb-2 [&_li]:mb-1 [&_ul]:list-disc [&_ul]:pl-5">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{section.markdown}</ReactMarkdown>
          </div>

          {section.id === "key-findings" && report.comparisonTable.rows.length > 0 && (
            <table className="mt-3 w-full border-collapse text-left text-[12px]">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-gray-300 px-2 py-1.5 font-semibold">Dimension</th>
                  {report.comparisonTable.columns.map((col) => (
                    <th key={col} className="border border-gray-300 px-2 py-1.5 font-semibold">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {report.comparisonTable.rows.map((row) => (
                  <tr key={row.dimension}>
                    <td className="border border-gray-300 px-2 py-1.5 font-medium">{row.dimension}</td>
                    {report.comparisonTable.columns.map((col) => (
                      <td key={col} className="border border-gray-300 px-2 py-1.5">
                        {row.values[col]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      ))}
    </div>
  );
}
