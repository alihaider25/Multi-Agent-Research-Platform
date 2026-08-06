import { ResearchRunView } from "@/components/pages/ResearchRunView";

export default async function ResearchRunPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ResearchRunView runId={id} />;
}
