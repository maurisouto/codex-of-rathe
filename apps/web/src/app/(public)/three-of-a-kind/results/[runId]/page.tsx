import type { Metadata } from "next";
import { ThreeOfAKindPlay } from "@/features/three-of-a-kind/play";
export const metadata: Metadata = { title: "Three of a Kind · Result" };
export default async function ResultPage({ params }: { params: Promise<{ runId: string }> }) {
  const { runId } = await params;
  return <ThreeOfAKindPlay initialRunId={runId} />;
}
