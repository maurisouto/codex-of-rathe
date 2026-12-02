import type { Metadata } from "next";
import { FutureSightResultView } from "@/features/future-sight/result";
export const metadata: Metadata = { title: "Future Sight · Result" };
export default async function ResultPage({ params }: { params: Promise<{ runId: string }> }) {
  const { runId } = await params;
  return <FutureSightResultView runId={runId} />;
}
