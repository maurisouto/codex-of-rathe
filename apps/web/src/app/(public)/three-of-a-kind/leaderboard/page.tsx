import type { Metadata } from "next";
import { ThreeOfAKindRecords } from "@/features/three-of-a-kind/records";
export const metadata: Metadata = { title: "Three of a Kind · Leaderboard" };
export default function LeaderboardPage() { return <ThreeOfAKindRecords />; }
